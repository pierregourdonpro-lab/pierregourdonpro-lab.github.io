# Crée (une fois) le formulaire Tally « Résultat du test des formules » utilisé par /offres/.
# Lancé par .github/workflows/tally-build-test.yml ; l'id du formulaire s'affiche dans le journal.
# La notification va à l'adresse du compte Tally (aucune adresse écrite ici).
import json, os, sys, uuid, urllib.request
U = lambda: str(uuid.uuid4())
T = lambda s: [[s]]
B = []
def add(t, gt, p, g=None):
    b = {"uuid": U(), "type": t, "groupUuid": g or U(), "groupType": gt, "payload": p}; B.append(b); return b
add("FORM_TITLE", "TEXT", {"title": "Ton résultat", "safeHTMLSchema": T("Ton résultat"), "button": {"label": "Voir mon résultat"}})
add("TEXT", "TEXT", {"safeHTMLSchema": T("On va te donner la formule qui correspond exactement à ta situation. Dis-nous où t'envoyer ça.")})
add("HIDDEN_FIELDS", "HIDDEN_FIELDS", {"hiddenFields": [{"uuid": U(), "name": n} for n in ("resultat", "reponses", "source")]})
F = {}
def q(key, title, typ, req=True, ph=""):
    add("TITLE", "QUESTION", {"safeHTMLSchema": T(title)})
    p = {"isRequired": req, "placeholder": ph}
    if typ == "INPUT_PHONE_NUMBER": p["internationalFormat"] = True
    b = add(typ, typ, p); F[key] = (b["uuid"], b["groupUuid"], typ, title)
q("prenom", "Ton prénom", "INPUT_TEXT", ph="Alex")
q("email", "Ton e-mail", "INPUT_EMAIL", ph="toi@email.com")
q("wa", "Ton numéro WhatsApp (facultatif)", "INPUT_PHONE_NUMBER", req=False)
add("CHECKBOX", "CHECKBOXES", {"isRequired": True, "index": 0, "isFirst": True, "isLast": True,
    "text": "J'ai 18 ans ou plus et j'accepte que Pierre me recontacte au sujet de mon résultat, par e-mail ou WhatsApp (désinscription à tout moment)."})
S = {"language": "fr",
     "hasSelfEmailNotifications": True,
     "selfEmailSubject": {"safeHTMLSchema": T("🎯 Lead Test formules"), "mentions": []},
     "saveForLater": False, "metaTitle": "Ton résultat · PG Protocol",
     "styles": {"direction": "ltr", "theme": "CUSTOM", "color": {"background": "#0E0D0B", "text": "#EFE8DC", "accent": "#C9A45C", "buttonBackground": "#C9A45C", "buttonText": "#0B0B0B"}}}
req = urllib.request.Request("https://api.tally.so/forms", data=json.dumps({"status": "PUBLISHED", "blocks": B, "settings": S}).encode(),
    headers={"Authorization": "Bearer " + os.environ["TALLY_API_KEY"], "Content-Type": "application/json", "User-Agent": "pg-protocol/1.0"}, method="POST")
try:
    d = json.loads(urllib.request.urlopen(req, timeout=60).read()); print("FORM_ID=" + d["id"], d.get("status"))
except urllib.error.HTTPError as e:
    print(e.code, e.read()[:800]); sys.exit(1)
