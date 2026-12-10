/* Pages d'offre pour appel : prenom (?p=) conserve entre les pages, points de repere, fleches clavier. */
(function(){
  var d=document,q=new URLSearchParams(location.search),p=q.get('p')||'';
  var w=d.getElementById('who');if(w&&p)w.textContent='Pour '+p;
  if(p){d.querySelectorAll('[data-keep]').forEach(function(a){a.href=a.getAttribute('href').split('?')[0]+'?p='+encodeURIComponent(p)})}
  var slides=[].slice.call(d.querySelectorAll('.slide')),dots=d.querySelector('.dots');
  if(!dots||!slides.length)return;
  slides.forEach(function(s,i){var a=d.createElement('a');a.href='#'+s.id;a.setAttribute('aria-label','Ecran '+(i+1));dots.appendChild(a)});
  var de=dots.querySelectorAll('a');
  function cur(){var m=innerHeight/2,k=0;slides.forEach(function(s,i){if(s.getBoundingClientRect().top<=m)k=i});return k}
  function paint(){var k=cur();de.forEach(function(x,j){x.classList.toggle('on',k===j)})}
  addEventListener('scroll',paint,{passive:true});paint();
  function go(n){var i=Math.max(0,Math.min(slides.length-1,cur()+n));slides[i].scrollIntoView({behavior:'smooth',block:'start'})}
  d.addEventListener('keydown',function(e){
    if(e.target.tagName==='INPUT'||e.target.tagName==='SUMMARY')return;
    if(e.key==='ArrowRight'||e.key==='ArrowDown'||e.key==='PageDown'){e.preventDefault();go(1)}
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp'||e.key==='PageUp'){e.preventDefault();go(-1)}
  });
})();
