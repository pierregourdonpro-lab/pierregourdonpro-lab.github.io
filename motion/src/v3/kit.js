/* Moteur v3 : window.render(t) dessine l'image exacte à l'instant t. Boucle sans coupure (fond périodique). */
const PORT=new URLSearchParams(location.search).get('fmt')==='9x16';document.documentElement.className=PORT?'port':'land';
const W=PORT?720:1280,H=PORT?1280:720,pick=(l,p)=>PORT?p:l;
const c01=x=>x<0?0:x>1?1:x,lerp=(a,b,k)=>a+(b-a)*k;
const E={io:x=>x<.5?8*x**4:1-(-2*x+2)**4/2,out:x=>1-(1-x)**4,in:x=>x**3,lin:x=>x,sp:x=>x<=0?0:x>=1?1:1-Math.exp(-6.5*x)*Math.cos(9*x)};
const seg=(t,a,b,e='io')=>E[e](c01((t-a)/(b-a)));
const DEF={x:0,y:0,z:0,rx:0,ry:0,rz:0,s:1,o:1,b:0};
const T=[];                                                     // pistes
function at(k,t){let i=0;while(i<k.length-1&&t>=k[i+1][0])i++;const A=k[i],B=k[i+1];const p={};for(const q in DEF){const a=A[1][q]??DEF[q];p[q]=B?lerp(a,B[1][q]??DEF[q],E[B[2]||'io'](c01((t-A[0])/(B[0]-A[0])))):a}return p}
function full(k){for(let i=1;i<k.length;i++)k[i][1]={...k[i-1][1],...k[i][1]};return k}
function track(el,k,extra){k=full(k);T.push(t=>{const p=at(k,t);if(extra)extra(p,t);const on=p.o>.004;el.style.visibility=on?'visible':'hidden';if(!on)return;
 el.style.opacity=p.o.toFixed(3);el.style.filter=p.b>.15?`blur(${p.b.toFixed(1)}px)`:'none';
 el.style.transform=`translate(-50%,-50%) translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,${p.z.toFixed(2)}px) rotateX(${p.rx.toFixed(3)}deg) rotateY(${p.ry.toFixed(3)}deg) rotateZ(${p.rz.toFixed(3)}deg) scale(${p.s.toFixed(4)})`})}
const world=document.getElementById('world'),stage=document.getElementById('stage');
function add(cls,html,par=stage){const d=document.createElement('div');d.className='o '+cls;d.innerHTML=html;par.appendChild(d);return d}
/* titre : mots qui montent derrière un masque ; *mot* = dégradé ambre ; | = retour à la ligne */
function title(txt,x,y,a,b,cls='',size){const h=txt.split('|').map(l=>l.split(' ').map(w=>{const g=/^\*/.test(w);return `<span class="w ${g?'a':''}"><i>${w.replace(/\*/g,'').replace(/_/g,'\u00a0')}</i></span>`}).join(' ')).join('<br>');
 const d=add('t '+cls,h);if(size)d.style.fontSize=size+'px';const ws=[...d.querySelectorAll('i')];
 T.push(t=>{const on=t>a-.05&&t<b+.8;d.style.visibility=on?'visible':'hidden';if(!on)return;
  d.style.transform=(cls.includes('left')&&!PORT?`translate(0,-50%)`:`translate(-50%,-50%)`)+` translate(${x}px,${y}px)`;
  ws.forEach((w,i)=>{const p=seg(t,a+i*.055,a+i*.055+.75,'out'),q=seg(t,b+i*.025,b+i*.025+.42,'in');w.style.transform=`translateY(${((1-p)*115-q*118).toFixed(2)}%) rotate(${((1-p)*7).toFixed(2)}deg)`})});return d}
function fade(cls,html,x,y,a,b,anch){const d=add(cls,html);const L=anch&&!PORT;T.push(t=>{const p=seg(t,a,a+.6,'out'),q=seg(t,b,b+.35,'in'),o=p*(1-q);d.style.visibility=o>.004?'visible':'hidden';d.style.opacity=o.toFixed(3);d.style.transform=`translate(${L?0:-50}%,-50%) translate(${x}px,${(y+(1-p)*22-q*14).toFixed(2)}px)`});return d}
const fr=(n,d=0)=>n.toFixed(d).replace('.',',');
function count(el,f,to,d,a,b,pre=''){T.push(t=>{el.textContent=pre+fr(lerp(f,to,seg(t,a,b,'io')),d)})}
function phone(html){const d=add('ph','',world);let e='';for(let i=0;i<9;i++)e+=`<div class="ed" style="transform:translateZ(${-18+i*2}px)"></div>`;
 d.innerHTML=e+`<div class="bz" style="transform:translateZ(0)"></div><div class="sc" style="transform:translateZ(.6px)"><div class="isl"></div>${html}<div class="gl"></div></div>`;
 const g=d.querySelector('.gl');d.sheen=ry=>{g.style.background=`linear-gradient(112deg,transparent ${30+ry*1.3}%,rgba(255,255,255,.10) ${40+ry*1.3}%,rgba(255,255,255,.02) ${52+ry*1.3}%,transparent ${53+ry*1.3}%)`};return d}
function screen(el,a,b){T.push(t=>{const p=seg(t,a,a+.8),q=seg(t,b,b+.8);el.style.visibility=(p>.001&&q<.999)?'visible':'hidden';el.style.transform=`translateX(${((1-p)*104-q*40).toFixed(2)}%)`;el.style.opacity=(1-q*.8).toFixed(3)})}
/* fond : lumière, poussière, grain ; tout est périodique sur DUR */
const bg=document.getElementById('bg'),g=bg.getContext('2d'),K=1.5;bg.width=W*K;bg.height=H*K;
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const dust=Array.from({length:PORT?70:90},()=>({x:rnd(),y:rnd(),r:.5+rnd()*1.9,n:1+Math.floor(rnd()*2),p:rnd()*6.28,a:.1+rnd()*.45}));
const ns=document.createElement('canvas');ns.width=ns.height=256;{const q=ns.getContext('2d'),im=q.createImageData(256,256);for(let i=0;i<im.data.length;i+=4){const v=rnd()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=9}q.putImageData(im,0,0)}
function glow(x,y,r,a,c='255,120,35'){const q=g.createRadialGradient(x,y,0,x,y,r);for(let i=0;i<=8;i++){const k=i/8;q.addColorStop(k,`rgba(${c},${a*(1-k)**2.4})`)}g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
function drawBg(t,lights){g.setTransform(K,0,0,K,0,0);g.globalCompositeOperation='source-over';g.fillStyle='#09080A';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';
 const ph=t/DUR*6.2832;glow(W*(.5+.16*Math.sin(ph)),H*(.42+.06*Math.cos(ph)),Math.max(W,H)*.62,.15);glow(W*(.15+.06*Math.cos(ph)),H*1.02,Math.max(W,H)*.45,.11,'255,70,20');
 (lights||[]).forEach(l=>glow(...l));
 for(const d of dust){const y=((d.y-d.n*t/DUR)%1+1)%1,x=d.x+.012*Math.sin(ph*2+d.p);const f=Math.min(1,y*6,(1-y)*6);g.fillStyle=`rgba(255,${150+d.r*30|0},80,${d.a*f*(.6+.4*Math.sin(ph*5+d.p))})`;g.beginPath();g.arc(x*W,y*H,d.r,0,7);g.fill()}
 g.globalCompositeOperation='source-over'}
function grain(){g.fillStyle=g.createPattern(ns,'repeat');g.fillRect(0,0,W,H)}
let paint=t=>{drawBg(t);grain()};
function start(p){if(p)paint=p;window.DURATION=DUR;window.render=t=>{paint(t);for(const f of T)f(t)};document.fonts.ready.then(()=>render(parseFloat(new URLSearchParams(location.search).get('t')||0)))}
