// usage: node render.cjs <episode_dir> <out.mp4|out_dir> [--stills t1,t2,...] [--fps 30] [--workers 4] [--from s --to s]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const [ep,out,...r]=process.argv.slice(2),opt=(k,d)=>{const i=r.indexOf(k);return i<0?d:r[i+1]};
const fps=+opt('--fps',30),nW=+opt('--workers',4),stills=opt('--stills','');
const d3=JSON.parse(fs.readFileSync(path.join(ep,'script.json'),'utf8')).studio==='3d',PAGE=d3?'../studio3d/page.html':'page.html';
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files',...(d3?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']:[])]});
const tim=fs.readFileSync(path.join(ep,'timing.json'),'utf8');
const mk=async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error('PAGE',e.message);process.exitCode=1});await p.goto('file://'+path.resolve(__dirname,PAGE));
 await p.evaluate(async t=>{window.LINES=JSON.parse(t);await Promise.all([document.fonts.load('700 40px Pd','ထ'),document.fonts.load('400 40px Pd','ထ')])},tim);
 await p.addScriptTag({path:path.join(ep,'scene.js')});await p.evaluate(()=>{window.X=document.getElementById('k').getContext('2d',{willReadFrequently:true});window.shot=(t,q)=>{draw(X,t);return k.toDataURL('image/jpeg',q).slice(23)}});return p};
const p0=await mk();const {DUR,SFX,CUES}=await p0.evaluate(()=>({DUR,SFX,CUES}));fs.writeFileSync(path.join(ep,'cues.json'),JSON.stringify({DUR,SFX,CUES}));
if(stills){fs.mkdirSync(out,{recursive:true});for(const t of stills.split(',')){fs.writeFileSync(path.join(out,`${(+t).toFixed(2).padStart(6,'0')}.jpg`),Buffer.from(await p0.evaluate(t=>shot(t,.85),+t),'base64'))}await b.close();return}
const A=Math.round(+opt('--from',0)*fps),N=Math.min(Math.round(DUR*fps),Math.round(+opt('--to',DUR)*fps)),per=Math.ceil((N-A)/nW);await Promise.all([...Array(nW).keys()].map(async w=>{const p=w?await mk():p0,f=`${out}.${w}.mp4`;
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-threads','1',f],{stdio:['pipe','inherit','inherit']});
 for(let i=A+w*per;i<Math.min(N,A+(w+1)*per);i++){const d=Buffer.from(await p.evaluate(t=>shot(t,.93),i/fps),'base64');if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}
 ff.stdin.end();await new Promise(r=>ff.on('close',r))}));
fs.writeFileSync(out+'.txt',[...Array(nW).keys()].map(w=>`file '${path.resolve(out)}.${w}.mp4'`).join('\n'));
await new Promise(r=>spawn('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',out+'.txt','-c','copy',out],{stdio:'inherit'}).on('close',r));
for(let w=0;w<nW;w++)fs.unlinkSync(`${out}.${w}.mp4`);fs.unlinkSync(out+'.txt');await b.close();console.log('frames',N-A)})().catch(e=>{console.error(e);process.exit(1)});
