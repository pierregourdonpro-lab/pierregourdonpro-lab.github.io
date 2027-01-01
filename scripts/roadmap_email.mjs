// Envoie la roadmap du quiz par e-mail : lit Tally, refait la roadmap avec le vrai code de la page, envoie avec Brevo.
// Va dans scripts/ du dépôt du site. Lancé toutes les 15 min par tally_to_brevo.py (tâche tally-brevo.yml, qui a déjà les clés). Aucune donnée personnelle dans le journal (dépôt public).
import fs from "node:fs"; import vm from "node:vm"; import { pathToFileURL } from "node:url";
const FORM = "X5DOYL", ATTR = "ROADMAP_ENVOYEE", SITE = "https://pierregourdonpro-lab.github.io";
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// charge le quiz sans navigateur ; null si la page en ligne n'est pas encore la V3
export function moteur(html) {
  const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(c => c.includes("window.__pgq={"));
  if (!code) return null;
  const el = () => ({ innerHTML: "", dataset: {}, style: {}, querySelectorAll: () => [], querySelector: () => null, scrollIntoView() {}, appendChild() {}, insertAdjacentHTML() {} });
  const box = el(), ctx = { URLSearchParams, location: { search: "" }, localStorage: { getItem: () => null, setItem() {} }, scrollY: 0, scrollTo() {}, document: { addEventListener() {}, getElementById: id => id === "quiz" ? box : el(), createElement: el, head: el(), body: el() } };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(code.replace("window.__pgq={", "window.__pgq={codes:codes,profil:profil,"), ctx);
  return { P: ctx.__pgq, box };
}
// codes « question-valeur » → réponses ; tout ce qui n'est pas une option du quiz est ignoré
export function decode(P, txt) {
  const a = {}, c = Object.fromEntries(txt.split(" || ")[0].split("_").map(x => [x.slice(0, x.indexOf("-")), x.slice(x.indexOf("-") + 1)]));
  const [t, p, tour] = (c.mes || "").split("x").map(Number);
  if (!(t >= 140 && t <= 220 && p >= 40 && p <= 250)) return null;
  a.mes = { taille: t, poids: p }; if (tour >= 50 && tour <= 200) a.mes.taille_tour = tour;
  for (const q of P.Q) {
    if (!c[q.k]) continue;
    const ok = q.type === "consent" ? ["oui", "non"] : q.type === "mols" ? P.MOL.map(m => m[1]) : q.type === "fam" ? [...Array(12).keys()].map(String) : (q.o || []).map(o => o[1]);
    const v = c[q.k].split(".").filter(x => ok.includes(x));
    if (v.length) a[q.k] = q.type === "one" || q.type === "consent" ? v[0] : v;
  }
  if (c.effets === "oui") a.det = { x: { effets: "signalés" } };
  return ["age", "sexe", "obj", "anc", "jours", "act", "repas", "som", "bilan"].every(k => a[k]) && a.age !== "m18" ? a : null;
}
export function email({ P, box }, a, prenom) {
  Object.keys(P.A).forEach(k => delete P.A[k]); Object.assign(P.A, a); P.result();
  const p = P.profil(), pg = `<a href="${SITE}/protocole/?utm_source=quiz&amp;utm_medium=email&amp;utm_campaign=roadmap-${p}">Découvrir le Protocole PG</a>`;
  const appel = `<a href="https://calendly.com/pgsarms/appel-de-protocole?utm_source=quiz&amp;utm_medium=email">Réserve ton appel</a>`;
  const suite = { a: `Tu veux qu'on l'applique ensemble ? ${appel}.`, e: `Tu te projettes sur un an. <a href="https://tally.so/r/Vp5rg6?source=quiz-email">Dépose ta candidature</a>, je la lis moi-même. Tu préfères d'abord en parler ? ${appel}.`, c: `Tu veux ton plan écrit sur mesure, à suivre de ton côté ? ${pg}. Il n'y a pas de suivi après.`, d: `Tu veux en parler ? Réponds à cet e-mail avec ta situation en deux phrases, je te dirai si un appel a du sens.` }[p] || `Commence par là, et reviens me voir quand tu veux.`;
  let h = box.innerHTML.replace(/<div class="noprint">[\s\S]*$/, "</div>")
    .replace(/<figure class="cine[\s\S]*?<\/figure>/, "")
    .replace(/<div class="cta-row noprint"[^>]*>[\s\S]*?<\/div>/g, "")
    .replace(/<p><b>Ce que tu as déjà utilisé<\/b><\/p><div class="tbl">[\s\S]*?<\/table><\/div>/, "")
    .replace(/<\/b> : (?:<a [^>]*>[^<]*<\/a>(?:, )?)+\.<br>(?=<span class="small muted">Bilan conseillé)/g, "</b><br>"); // aucun nom de molécule dans les pistes par e-mail (règle des e-mails, 22/12)
  h = h.replace("chaque fiche explique le mécanisme, les preuves et les risques.", `les fiches de chaque famille sont sur <a href="https://pgsarms.com/molecules-decodees/">Molécules décodées</a>.`)
    .replace(/<div class="kpi">([\s\S]*?)<\/div><\/div>/g, (_, x) => "<ul>" + [...x.matchAll(/<b>(.*?)<\/b><span>(.*?)<\/span>/g)].map(m => `<li><b>${m[1]}</b> ${m[2]}</li>`).join("") + "</ul>")
    .replace(/<div class="phase"><span>(.*?)<\/span>/g, "<div><p><b>$1</b></p>")
    .replace(/<div class="blk[^"]*">/g, '<div style="background:#f6efe3;border-left:4px solid #FF7A2A;padding:12px 14px;margin:12px 0">')
    .replace(/<a href/g, '<a style="color:#b8480f" href').replace(/ class="[^"]*"/g, "");
  return { subject: "Ta roadmap PG Protocol", htmlContent: `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#fff"><div style="max-width:600px;margin:0 auto;padding:24px 18px;font:16px/1.6 Arial,sans-serif;color:#1a1715"><p>Salut${prenom ? " " + esc(prenom) : ""},</p><p>Ta roadmap est là. Commence par les semaines 1 à 4, et seulement elles.</p>${h}<h4>La suite</h4><p>${suite}</p><p>Un point n'est pas clair ? Réponds à cet e-mail.</p><p>Pierre</p><p style="font-size:12px;color:#777">Tu reçois cet e-mail parce que tu as demandé ta roadmap à la fin du quiz. Pour faire supprimer tes réponses, réponds simplement à ce message.</p></div></body></html>` };
}
const textes = x => typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(textes) : [];

export async function envoyer({ html, env, fetch, now = Date.now() }) {
  const M = moteur(html); if (!M) return "Quiz V3 pas en ligne : rien à faire.";
  const call = async (url, method = "GET", body) => {
    const brevo = url.startsWith("https://api.brevo.com");
    const r = await fetch(url, { method, headers: { "User-Agent": "pg-protocol-sync/1.0", "Content-Type": "application/json", accept: "application/json", ...(brevo ? { "api-key": env.BREVO_API_KEY } : { Authorization: "Bearer " + env.TALLY_API_KEY }) }, body: body && JSON.stringify(body) });
    if (r.status === 404 && method === "GET") return null;
    if (!r.ok) throw new Error(`${method} ${new URL(url).hostname} : ${r.status}`);
    const t = await r.text(); return t ? JSON.parse(t) : {};
  };
  const B = "https://api.brevo.com/v3", depuis = now - 48 * 3600e3, L = [];
  for (let page = 1, d; page <= 20; page++) {
    d = await call(`https://api.tally.so/forms/${FORM}/submissions?filter=completed&page=${page}`);
    const T = Object.fromEntries((d.questions || []).map(q => [q.id, (q.title || "").toLowerCase()]));
    for (const s of d.submissions || []) {
      if (Date.parse(s.submittedAt) < depuis) continue;
      const rep = Object.fromEntries((s.responses || []).map(r => [T[r.questionId] || r.questionId, r.answer]));
      const codes = textes(s.responses).find(x => /^blocage-\d.*_mes-\d/.test(x)), a = codes && decode(M.P, codes), mail = String(rep["ton e-mail"] || "").trim().toLowerCase();
      if (a && /^\S+@\S+\.\S+$/.test(mail)) L.push({ a, mail, prenom: String(rep["ton prénom"] || "").trim().slice(0, 40), date: s.submittedAt });
    }
    if (!d.hasMore) break;
  }
  if (!L.length) return "Aucune roadmap à envoyer.";
  const attrs = await call(`${B}/contacts/attributes`);
  if (!(attrs.attributes || []).some(x => x.name === ATTR)) await call(`${B}/contacts/attributes/normal/${ATTR}`, "POST", { type: "text" });
  let ok = 0, ko = 0;
  for (const x of L.sort((u, v) => Date.parse(u.date) - Date.parse(v.date))) {
    try {
      const avant = (await call(`${B}/contacts/${encodeURIComponent(x.mail)}`))?.attributes?.[ATTR] || "";
      if (avant && Date.parse(avant) >= Date.parse(x.date)) continue; // déjà envoyée
      const marque = v => call(`${B}/contacts`, "POST", { email: x.mail, updateEnabled: true, attributes: { [ATTR]: v } });
      await marque(x.date); // noté avant l'envoi : jamais deux fois le même e-mail
      try { await call(`${B}/smtp/email`, "POST", { sender: { name: "PG SARMS", email: "contact@pgsarms.com" }, to: [{ email: x.mail }], tags: ["roadmap-quiz"], ...email(M, x.a, x.prenom) }); ok++; }
      catch (e) { await marque(avant); throw e; }
    } catch (e) { ko++; console.error("Envoi raté :", e.message); }
  }
  if (ko) process.exitCode = 1;
  return `${ok} roadmap(s) envoyée(s), ${ko} erreur(s).`;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.env.TALLY_API_KEY || !process.env.BREVO_API_KEY) console.log("Secrets manquants : rien à faire.");
  else console.log(await envoyer({ html: fs.readFileSync("roadmap/index.html", "utf8"), env: process.env, fetch }));
}
