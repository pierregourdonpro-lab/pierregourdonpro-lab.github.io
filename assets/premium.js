/* Couche premium : films chargés au bon format, cadre qui s'ouvre, lumière au défilement, étapes, carrousel */
(function(){var d=document,R=matchMedia('(prefers-reduced-motion: reduce)').matches,IO='IntersectionObserver' in window;
var port=matchMedia('(max-width: 700px)'),films=[].slice.call(d.querySelectorAll('.cine'));
films.forEach(function(f){var v=f.querySelector('video'),b=f.querySelector('button'),user=R,vis=false;
  function pick(){var k=port.matches?'P':'L';if(f.dataset.k===k)return;f.dataset.k=k;v.poster=v.dataset['poster'+k];if(v.getAttribute('src')){v.src=v.dataset['src'+k];sync()}}
  function sync(){if(vis&&!user){if(!v.getAttribute('src'))v.src=v.dataset['src'+f.dataset.k];var p=v.play();if(p)p.catch(function(){f.classList.add('stop')})}else v.pause()}
  function lab(){var s=v.paused;f.classList.toggle('stop',s);b.setAttribute('aria-label',s?'Lire la vidéo':'Mettre la vidéo en pause')}
  v.muted=true;v.addEventListener('play',lab);v.addEventListener('pause',lab);b.addEventListener('click',function(){user=!v.paused;vis=true;sync()});
  pick();lab();port.addEventListener('change',pick);
  if(IO)new IntersectionObserver(function(e){vis=e[e.length-1].isIntersecting;sync()},{threshold:.3}).observe(f);else{vis=true;sync()}});
if(IO){var act=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('act',e.isIntersecting)})},{rootMargin:'-42% 0px -48% 0px'});
  d.querySelectorAll('.steps>li').forEach(function(l){act.observe(l)})}
/* carrousel des résultats */
d.querySelectorAll('.results').forEach(function(r){var n=d.createElement('div');n.className='gliss';n.innerHTML='<span aria-live="polite"></span><div><button type="button" aria-label="Résultat précédent">←</button><button type="button" aria-label="Résultat suivant">→</button></div>';r.after(n);
  var s=n.querySelector('span'),b=n.querySelectorAll('button'),i=0,q=false;
  function cards(){return [].filter.call(r.children,function(c){return c.offsetParent})}
  function up(){q=false;var c=cards(),m=r.getBoundingClientRect(),x=m.left+m.width/2,best=1e9;n.hidden=r.scrollWidth<=r.clientWidth+4;if(n.hidden)return;
    c.forEach(function(e,k){var t=e.getBoundingClientRect(),g=Math.abs(t.left+t.width/2-x);if(g<best){best=g;i=k}});
    if(r.scrollLeft<4)i=0;s.textContent=(i+1)+' / '+c.length;b[0].disabled=i===0;b[1].disabled=i===c.length-1}
  function go(k){var c=cards()[k];if(c)r.scrollTo({left:c.offsetLeft-r.offsetLeft-(r.clientWidth-c.offsetWidth)/2,behavior:R?'auto':'smooth'})}
  b[0].onclick=function(){go(i-1)};b[1].onclick=function(){go(i+1)};
  function ask(){if(!q){q=true;requestAnimationFrame(up)}}
  r.addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);new MutationObserver(ask).observe(r,{attributes:true,attributeFilter:['class']});up()});
if(R)return;
var g=d.createElement('div');g.className='lueur';g.setAttribute('aria-hidden','true');d.body.appendChild(g);
var w=false;function draw(){w=false;var h=innerHeight,p=scrollY/Math.max(1,d.documentElement.scrollHeight-h);
  g.style.transform='translate3d('+(Math.sin(p*Math.PI*5)*38).toFixed(2)+'vw,'+(Math.cos(p*Math.PI*4)*26).toFixed(2)+'vh,0)';
  films.forEach(function(f){var t=f.parentNode.getBoundingClientRect().top;f.style.setProperty('--g',Math.max(0,Math.min(1,(h-t)/(h*.75))).toFixed(3))})}
addEventListener('scroll',function(){if(!w){w=true;requestAnimationFrame(draw)}},{passive:true});draw();
/* boutons légèrement aimantés (souris) */
if(matchMedia('(hover: hover) and (pointer: fine)').matches)d.querySelectorAll('.btn').forEach(function(b){b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.14).toFixed(1)+'px '+((e.clientY-r.top-r.height/2)*.2).toFixed(1)+'px'});b.addEventListener('pointerleave',function(){b.style.translate=''})});
})();
