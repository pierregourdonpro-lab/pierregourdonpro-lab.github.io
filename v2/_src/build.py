#!/usr/bin/env python3
"""Refonte Ambre feu : copie chaque page dans /v2/ (aperçu noindex) et ajoute la couche design.
Contenu inchangé. Usage : python3 v2/_src/build.py   (depuis la racine du dépôt)
Pour remplacer une page en ligne plus tard : ambrify(src, src, preview=False)."""
import re, os, sys, posixpath
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SKIP=('http:','https:','//','/','#','data:','mailto:','tel:','javascript:','?','{','$')
def absol(base, u):
    if not u or u.startswith(SKIP): return u
    return posixpath.normpath(posixpath.join(base, u)) + ('/' if u.endswith('/') else '')
def ambrify(rel, light=False, noreveal=False, preview=True, asset='/v2/assets', dest=None):
    src=os.path.join(ROOT, rel); s=open(src, encoding='utf-8').read()
    if 'ambre.css' in s: s=re.sub(r'<link rel="stylesheet" href="[^"]*ambre.css">\n','',s); s=re.sub(r'<script src="[^"]*ambre.js" defer></script>\n','',s); s=s.replace(' class="ambre-light"','').replace(' data-noreveal','')
    base='/'+posixpath.dirname(rel)
    if preview:
        s=re.sub(r'(\s(?:src|href|poster|action)=")([^"]*)"', lambda m: m.group(1)+absol(base, m.group(2))+'"', s)
        s=re.sub(r"(url\(['\"]?)([^'\")]+)", lambda m: m.group(1)+absol(base, m.group(2)), s)
        s=re.sub(r'<link rel="canonical"[^>]*>\s*', '', s)
        s=re.sub(r'<meta name="robots"[^>]*>\s*', '', s)
        s=s.replace('</title>', '</title>\n<meta name="robots" content="noindex,nofollow">', 1)
    # vidéos animées : version Ambre feu (nouveaux noms de fichiers)
    s=re.sub(r'motion/(pg-(?:motion|visite)-(?:9x16|16x9)-web)-v\d+\.mp4', r'motion/\1-ambre1.mp4', s)
    s=re.sub(r'motion/poster-((?:visite-)?(?:9x16|16x9))-v\d+\.jpg', r'motion/poster-\1-ambre1.jpg', s)
    cls=[c for c,on in (('ambre-light',light),) if on]
    attrs=(' class="%s"'%' '.join(cls) if cls else '')+(' data-noreveal' if noreveal else '')
    s=re.sub(r'<html([^>]*)>', lambda m: '<html'+m.group(1)+attrs+'>', s, count=1)
    s=s.replace('</head>', '<link rel="stylesheet" href="%s/ambre.css">\n</head>'%asset, 1)
    i=s.rfind('</body>'); s=s[:i]+'<script src="%s/ambre.js" defer></script>\n'%asset+s[i:]
    dest=dest or os.path.join(ROOT, 'v2', rel); os.makedirs(os.path.dirname(dest), exist_ok=True)
    open(dest,'w',encoding='utf-8').write(s); return dest
PAGES={'index.html':{}, 'merci/index.html':{}, 'avant-appel/index.html':{}, 'offre/index.html':{'noreveal':True},
 'presentation/index.html':{'noreveal':True}, 'audit/index.html':{'light':True}, 'bienvenue/index.html':{}, 'bienvenue/merci/index.html':{},
 'suivi/index.html':{}, 'cgv/index.html':{}, 'molecules/index.html':{}, 'molecules/merci/index.html':{}, 'thomas/index.html':{},
 'thomas/checklist/index.html':{}, 'bilan/index.html':{}, 'bilan/checklist/index.html':{}, 'outils/reconstitution/index.html':{}}  # protocole/ = thème rouge (assets/rouge.css), hors build
def live():
    import shutil; os.makedirs(os.path.join(ROOT,'assets'),exist_ok=True)
    for f in ('ambre.css','ambre.js'): shutil.copy(os.path.join(ROOT,'v2/assets',f), os.path.join(ROOT,'assets',f))
    for p,o in PAGES.items():
        if p=='avant-appel/index.html': continue
        ambrify(p, preview=False, asset='/assets', dest=os.path.join(ROOT,p), **o)
if __name__=='__main__' and len(sys.argv)>1 and sys.argv[1]=='--live': live(); sys.exit()
if __name__=='__main__':
    for p,o in PAGES.items():
        if len(sys.argv)>1 and p not in sys.argv[1:]: continue
        print(ambrify(p, **o))
