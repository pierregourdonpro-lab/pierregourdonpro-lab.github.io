// Test du calculateur : node outils/reconstitution/test.js http://localhost:PORT
// Chiffres neutres, uniquement pour vérifier la formule.
const { chromium } = require('playwright');
const base = (process.argv[2] || 'http://localhost:8000') + '/outils/reconstitution/';
const cases = [
  { name: 'mg + mcg, seringue 1 mL', iu: false, poudre: '5', eau: '2', dose: '250', unite: 'mcg', cap: 100, want: '10' },
  { name: 'mg + mg, seringue 0,5 mL', iu: false, poudre: '15', eau: '3', dose: '1', unite: 'mg', cap: 50, want: '20' },
  { name: 'UI, seringue 0,3 mL', iu: true, poudre: '12', eau: '2', dose: '1.5', unite: null, cap: 30, want: '25' },
];
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  let fail = 0;
  const check = (name, got, want) => { const ok = got === want; if (!ok) fail++; console.log((ok ? 'OK  ' : 'FAIL') + ' ' + name + ' : ' + got + (ok ? '' : ' (attendu ' + want + ')')); };
  for (const c of cases) {
    await page.goto(base);
    if (c.iu) await page.click('#iuBtn');
    await page.fill('#powder', c.poudre);
    await page.fill('#water', c.eau);
    await page.fill('#dose', c.dose);
    if (c.unite) await page.click(`#doseToggle [data-u="${c.unite}"]`);
    await page.click(`#syrChips [data-cap="${c.cap}"]`);
    check(c.name, await page.textContent('#rUnits'), c.want);
  }
  if (process.argv[3] !== '--sans-url') {
    // Champs vides par défaut
    await page.goto(base);
    check('champs vides sans paramètre', String(await page.inputValue('#powder') + await page.inputValue('#water') + await page.inputValue('#dose')) + '|' + await page.isHidden('#out'), '|true');
    // Préremplissage par URL (même cas que le 2e calcul, avec une virgule décimale et un paramètre invalide ignoré)
    await page.goto(base + '?poudre=15&eau=3&dose=1&unite=mg&seringue=0,5&inconnu=x');
    check('préremplissage URL', await page.textContent('#rUnits'), '20');
    await page.goto(base + '?ui=1&poudre=12&eau=2&dose=1,5&seringue=0.3');
    check('préremplissage URL en UI', await page.textContent('#rUnits'), '25');
    await page.goto(base + '?poudre=abc&eau=-2&seringue=7');
    check('paramètres invalides ignorés', String(await page.inputValue('#powder') + await page.inputValue('#water')) + '|' + await page.isHidden('#out'), '|true');
  }
  await browser.close();
  console.log(fail ? fail + ' échec(s)' : 'Tous les tests passent');
  process.exit(fail ? 1 : 0);
})();
