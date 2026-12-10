/* Pages d'offre pour appel (privees, noindex). Audit du 10/12 (livrables/101 du depot pierre).
   - Ecran 1 « Ta situation » rempli par l'URL : ?p=Prenom&now=92 kg&goal=84 kg&date=juin&bloc=... (touche E : modifier a la main, Echap pour finir).
   - Ecran prix masque jusqu'a la touche P (ou double-clic sur « Ton investissement. »).
   - Boutons de paiement : un clic copie le lien (a coller sur WhatsApp) ; Cmd/Ctrl + clic l'ouvre.
   - Touches 1 / 2 : Accompagnement / Pilotage, en gardant les parametres. Fleches : ecran suivant / precedent.
   - Preuves (Accompagnement) : ?t=edgar,jf (edgar, jonathan, jf, thomas, kevin, gary), 2 par defaut. */
(function(){
  var d=document,q=new URLSearchParams(location.search),p=q.get('p')||'';
  var w=d.getElementById('who');if(w&&p)w.textContent='Pour '+p;

  // Ecran 1
  var rc=d.querySelector('[data-recap]');
  function recap(){
    if(!rc)return;
    var v=function(k){var e=rc.querySelector('[data-q="'+k+'"]');return e?e.textContent.trim():''};
    rc.querySelector('.rq-on').hidden=!(v('now')&&v('goal'));
    rc.querySelector('.rq-date').hidden=!v('date');
    rc.querySelector('.rq-bloc').hidden=!v('bloc');
    var full=!!(v('p')&&v('now')&&v('goal'));
    rc.hidden=!full&&!rc.isContentEditable&&!d.body.classList.contains('edit');
    var em=d.querySelector('.recap-empty');if(em)em.hidden=!rc.hidden;
  }
  if(rc){rc.querySelectorAll('[data-q]').forEach(function(e){e.textContent=q.get(e.dataset.q)||''});recap()}

  // Preuves
  var pr=d.querySelectorAll('.proof');
  if(pr.length){var t=(q.get('t')||'').split(',').filter(Boolean);
    pr.forEach(function(c){c.hidden=t.length?t.indexOf(c.dataset.t)<0:!c.hasAttribute('data-default')})}

  // Prix masque
  function gate(){d.body.classList.toggle('show-price')}
  d.querySelectorAll('.gate').forEach(function(g){var h=g.parentNode.querySelector('h2');if(h)h.addEventListener('dblclick',gate)});

  // Copier le lien de paiement
  var toast=d.getElementById('toast'),tt;
  function say(m){if(!toast)return;toast.textContent=m;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('on')},2600)}
  d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-pay]');if(!a||e.metaKey||e.ctrlKey)return;
    e.preventDefault();var u=a.href;
    (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){say('Lien copié : colle-le sur WhatsApp')},function(){prompt('Lien à envoyer :',u)})});

  // Ecrans
  var slides=[].slice.call(d.querySelectorAll('.slide')),dots=d.querySelector('.dots');
  function cur(){var m=innerHeight/2,k=0;slides.forEach(function(s,i){if(s.getBoundingClientRect().top<=m)k=i});return k}
  if(dots&&slides.length){
    slides.forEach(function(s,i){var a=d.createElement('a');a.href='#'+s.id;a.setAttribute('aria-label','Ecran '+(i+1));dots.appendChild(a)});
    var de=dots.querySelectorAll('a');
    var paint=function(){var k=cur();de.forEach(function(x,j){x.classList.toggle('on',k===j)})};
    addEventListener('scroll',paint,{passive:true});paint();
  }
  function go(n){var i=Math.max(0,Math.min(slides.length-1,cur()+n));slides[i].scrollIntoView({behavior:'smooth',block:'start'})}
  var PAGES={'1':'/appel-accompagnement-k4m8/','2':'/appel-pilotage-q7x2/'};
  d.addEventListener('keydown',function(e){
    var tg=e.target;
    if(e.key==='Escape'&&d.body.classList.contains('edit')){e.preventDefault();d.body.classList.remove('edit');rc.querySelectorAll('[data-q]').forEach(function(x){x.contentEditable=false});tg.blur&&tg.blur();recap();return}
    if(tg.isContentEditable||/INPUT|TEXTAREA|SUMMARY/.test(tg.tagName)||e.metaKey||e.ctrlKey||e.altKey)return;
    var k=e.key;
    if(k==='ArrowRight'||k==='ArrowDown'||k==='PageDown'||k===' '){e.preventDefault();go(1)}
    else if(k==='ArrowLeft'||k==='ArrowUp'||k==='PageUp'){e.preventDefault();go(-1)}
    else if(k==='p'||k==='P'){gate()}
    else if((k==='e'||k==='E')&&rc){e.preventDefault();var on=!d.body.classList.contains('edit');d.body.classList.toggle('edit',on);
      rc.hidden=false;var em=d.querySelector('.recap-empty');if(em)em.hidden=true;
      rc.querySelectorAll('[data-q]').forEach(function(x){x.contentEditable=on;x.spellcheck=false});
      if(on){rc.querySelector('[data-q]').focus()}else{recap()}}
    else if(PAGES[k]&&location.pathname!==PAGES[k]){location.href=PAGES[k]+location.search}
  });
})();
