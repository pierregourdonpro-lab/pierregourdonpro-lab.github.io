/* Ambre feu : particules + courbes du hero, halo souris, barre de lecture, cartes 3D */
(function(){var R=matchMedia('(prefers-reduced-motion: reduce)').matches,d=document,root=d.documentElement;
var pb=d.createElement('div');pb.className='pbar';d.body.appendChild(pb);
addEventListener('scroll',function(){var h=root;pb.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%'},{passive:true});
root.classList.add('ambre-js');
if(!d.querySelector('.rv')&&!root.hasAttribute('data-noreveal')&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
d.querySelectorAll('section h2, .card, .box, .faq details, .steps > li, .check, .alert, .links > a, .results > *, blockquote').forEach(function(el,k){if(el.getBoundingClientRect().top<innerHeight)return;el.classList.add('arv');el.style.setProperty('--ad',(k%5)*.07+'s');io.observe(el)})}
if(R)return;
var cg=d.createElement('div');cg.className='cursor-glow';d.body.appendChild(cg);
addEventListener('pointermove',function(e){cg.style.setProperty('--mx',e.clientX+'px');cg.style.setProperty('--my',e.clientY+'px')},{passive:true});
d.querySelectorAll('.card').forEach(function(t){t.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;var r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;t.style.setProperty('--x',x*100+'%');t.style.setProperty('--y',y*100+'%');t.style.transform='perspective(900px) rotateX('+((.5-y)*5)+'deg) rotateY('+((x-.5)*6)+'deg)'});t.addEventListener('pointerleave',function(){t.style.transform=''})});
var svg=d.querySelector('.evo svg');if(svg){var ns='http://www.w3.org/2000/svg',df=svg.querySelector('defs')||svg.insertBefore(d.createElementNS(ns,'defs'),svg.firstChild);df.insertAdjacentHTML('beforeend','<linearGradient id="ambreLine" x1="0" x2="1"><stop offset="0" stop-color="#E9C97A"/><stop offset="1" stop-color="#B9BFC9"/></linearGradient>')}
var hero=d.querySelector('header.hero, .slide.first, header.wrap, header, main > .wrap, body > .wrap');if(!hero)return;hero.classList.add('fxhost');var c=d.createElement('canvas');c.id='fx';c.setAttribute('aria-hidden','true');hero.prepend(c);
var x=c.getContext('2d'),W,H,mx=.5,my=.5,P=[],run=true;
function rs(){var k=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*k;c.height=H*k;x.setTransform(k,0,0,k,0,0);P=Array.from({length:Math.min(70,Math.round(W/14))},function(){return{x:Math.random()*W,y:Math.random()*H,v:.15+Math.random()*.5,r:Math.random()*1.5+.3}})}
rs();addEventListener('resize',rs);
hero.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();mx=(e.clientX-r.left)/W;my=(e.clientY-r.top)/H});
new IntersectionObserver(function(es){run=es[0].isIntersecting;if(run)requestAnimationFrame(draw)}).observe(hero);
function draw(t){if(!run)return;x.clearRect(0,0,W,H);
for(var k=0;k<6;k++){x.beginPath();var base=H*(.42+k*.08),amp=14+k*6+my*24;for(var i=0;i<=W;i+=8){var y=base+Math.sin(i*.004+t*.0004*(1+k*.15)+k)*amp+Math.sin(i*.011-t*.0007+k*2)*amp*.35;i?x.lineTo(i,y):x.moveTo(i,y)}
var lg=x.createLinearGradient(0,0,W,0);lg.addColorStop(0,'rgba(233,201,122,0)');lg.addColorStop(.5,k%2?'#B9BFC9':'#E9C97A');lg.addColorStop(1,'rgba(233,201,122,0)');x.strokeStyle=lg;x.globalAlpha=.08+k*.03;x.lineWidth=1.2;x.stroke()}
x.globalAlpha=1;P.forEach(function(p){p.y-=p.v;p.x+=Math.sin((t*.001)+p.y*.02)*.2+(mx-.5)*.3;if(p.y<-5){p.y=H+5;p.x=Math.random()*W}x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fillStyle='rgba(235,'+(205+Math.round(p.r*15))+',150,'+(.25+p.r*.25)+')';x.fill()});
requestAnimationFrame(draw)}
requestAnimationFrame(draw)})();
