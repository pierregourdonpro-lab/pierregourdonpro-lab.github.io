# Sources des 2 vidéos animées de la page de vente
- `accroche.html` (29 s) et `visite.html` (38,5 s) : pages d'animation, `window.render(t)` dessine l'image à l'instant t ; format par `?fmt=16x9` ou `?fmt=9x16` (aperçu d'un instant : `&t=12.5`). Moteur commun `engine.js`, charte `base.css`, polices embarquées dans `fonts/`.
- Rendu (Node + Playwright + ffmpeg) : `node render.js accroche.html 9x16 pg-motion-9x16-web-vN.mp4` (idem `16x9`, idem `visite.html`) → 25 i/s, H.264 yuv420p, faststart, sans audio.
- Contrôle rapide : `node render.js visite.html 9x16 essai stills=5,16,30` crée des PNG ; `python3 sheet.py essai 3 planche.png` en fait une planche.
- Poster : `ffmpeg -ss 20.6 -i video.mp4 -frames:v 1 -q:v 3 poster-....jpg` (accroche 7,6 s = 1er résultat ; visite 16 s = documents).
- Règle anti-cache : toute nouvelle version prend un NOUVEAU nom de fichier (-v5, -v7…), jamais l'ancien.

## Version 3 (dossier `v3/`) : films de l'accueil et de `/merci/`
- `v3/accroche.html` (25 s) et `v3/visite.html` (32 s), moteur `v3/kit.js` + `v3/kit.css`, logo `v3/logo.js`. Même principe : `window.render(t)`, `?fmt=16x9|9x16`.
- Rendu, depuis `v3/` : `node render.js accroche.html 9x16 ../../pg-accroche-9x16-vN.mp4` → 1080p, 30 i/s, H.264 sans audio. Images de contrôle : `node render.js visite.html 16x9 essai stills=5,16,30`.
- Fin propre à `/merci/` (« On en parle à ton appel. », sans bouton) : format `'9x16&fin=merci'` ou `'16x9&fin=merci'`, fichier suffixé `-merci`.
- Posters : `poster-accroche-*-v3.jpg` (12,6 s) et `poster-visite-*-v3.jpg` (7 s), communs aux deux fins.
- Les anciennes vidéos restent en place : d'autres pages s'en servent.
