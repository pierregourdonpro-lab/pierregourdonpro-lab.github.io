"""Copie les inscrits des formulaires Tally (Molécules décodées, Checklist Thomas) dans une liste Brevo."""
import json, os, re, subprocess, sys, urllib.request, urllib.error
from datetime import datetime, timedelta, timezone

FORMS = ["QooEAY", "OQlrZ8", "PRzEv0"]  # Molécules décodées, Checklist Thomas, Checklist bilan sanguin
if not all(os.environ.get(k) for k in ("TALLY_API_KEY", "BREVO_API_KEY", "BREVO_LIST_ID")):
    print("Secrets manquants : rien à faire.")
    sys.exit(0)
# roadmap du quiz par e-mail ; un problème ici ne bloque jamais la synchro
try:
    subprocess.run(["node", "scripts/roadmap_email.mjs"], timeout=240)
except (OSError, subprocess.TimeoutExpired) as e:
    print("Roadmap par e-mail :", type(e).__name__, file=sys.stderr)
TALLY = os.environ["TALLY_API_KEY"]
BREVO = os.environ["BREVO_API_KEY"]
LIST_RAW = os.environ["BREVO_LIST_ID"].strip()
ATTR = os.environ.get("BREVO_FIRSTNAME_ATTR") or "PRENOM"
SINCE = datetime.now(timezone.utc) - timedelta(hours=int(os.environ.get("HOURS", "2")))

def call(url, headers, data=None):
    headers = {"User-Agent": "pg-protocol-sync/1.0", **headers}
    req = urllib.request.Request(url, data=json.dumps(data).encode() if data else None, headers=headers, method="POST" if data else "GET")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            body = r.read()
            return json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        print(f"Erreur {e.code} sur {url.split('?')[0]} : {e.read().decode(errors='replace')[:300]}", file=sys.stderr)
        raise

def submissions(form):
    page = 1
    while True:
        d = call(f"https://api.tally.so/forms/{form}/submissions?filter=completed&page={page}",
                 {"Authorization": f"Bearer {TALLY}"})
        qs = {q["id"]: (q.get("title") or "").lower() for q in d.get("questions", [])}
        for s in d.get("submissions", []):
            s["_titles"] = qs
            yield s
        if not d.get("hasMore"):
            return
        page += 1

def list_id():
    """Accepte « 3 », « #3 » ou le nom de la liste (ex. « Molécules décodées »)."""
    if re.fullmatch(r"#?\s*\d+", LIST_RAW):
        return int(re.sub(r"\D", "", LIST_RAW))
    offset = 0
    while True:
        d = call(f"https://api.brevo.com/v3/contacts/lists?limit=50&offset={offset}", {"api-key": BREVO, "accept": "application/json"})
        for l in d.get("lists", []):
            if l["name"].strip().lower() == LIST_RAW.lower():
                return l["id"]
        if len(d.get("lists", [])) < 50:
            sys.exit(f"Liste Brevo introuvable : vérifie le secret BREVO_LIST_ID (n° ou nom exact de la liste).")
        offset += 50

LIST_ID = list_id()
print(f"Liste Brevo n° {LIST_ID}")
added = errors = 0
def all_submissions():
    for f in FORMS:
        yield from submissions(f)

for s in all_submissions():
    if datetime.fromisoformat(s["submittedAt"].replace("Z", "+00:00")) < SINCE:
        continue
    ans = {s["_titles"].get(r["questionId"], r["questionId"]): r.get("answer") for r in s["responses"]}
    email = str(ans.get("ton e-mail") or "").strip().lower()
    if not email:
        continue
    contact = {"email": email, "listIds": [LIST_ID], "updateEnabled": True,
               "attributes": {ATTR: str(ans.get("ton prénom") or "").strip()}}
    try:
        call("https://api.brevo.com/v3/contacts", {"api-key": BREVO, "Content-Type": "application/json", "accept": "application/json"}, contact)
        added += 1
    except urllib.error.HTTPError as e:
        errors += 1
        print(f"Contact non envoyé : {email}", file=sys.stderr)
print(f"{added} contact(s) envoyé(s) à Brevo, {errors} erreur(s)")
sys.exit(1 if errors and not added else 0)
