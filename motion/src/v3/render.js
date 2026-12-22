// Fin de /merci/ : passer '9x16&fin=merci' comme format.
// node render.js <page.html> <16x9|9x16> <sortie.mp4> [stills=t1,t2,...] : 1080p, 30 i/s, H.264 sans audio.
const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path');
(async()=>{const[pg,fmt,out,st]=process.argv.slice(2),P=fmt.startsWith('9x16'),FPS=30,b=await chromium.launch();
const N=st?1:2,mk=async()=>{const p=await b.newPage({viewport:{width:P?720:1280,height:P?1280:720},deviceScaleFactor:st?1:1.5});p.on('pageerror',e=>console.log('ERREUR',e.message));await p.goto('file://'+path.resolve(pg)+'?fmt='+fmt);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);return p};
const ps=await Promise.all(Array.from({length:N},mk));
const shot=async(p,t,q)=>{await p.evaluate(t=>window.render(t),t);return p.screenshot({type:'jpeg',quality:q})};
if(st){const fs=require('fs');for(const t of st.replace('stills=','').split(','))fs.writeFileSync(`${out}_${t.padStart(5,'0')}.jpg`,await shot(ps[0],+t,85));await b.close();return}
const n=Math.round(await ps[0].evaluate(()=>window.DURATION)*FPS);
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-tune','animation','-profile:v','high','-crf','25','-maxrate','2200k','-bufsize','4400k','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-an','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<n;i+=N){const f=await Promise.all(ps.map((p,k)=>i+k<n?shot(p,(i+k)/FPS,95):null));for(const x of f)if(x&&!ff.stdin.write(x))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('OK',out,n)})();
