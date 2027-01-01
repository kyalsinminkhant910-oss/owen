// Ink-and-gouache drawing kit. Every frame is a pure function of time, so frames can render in parallel.
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},out3=x=>1-(1-clamp(x))**3,in3=x=>clamp(x)**3;
const back=x=>{x=clamp(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2};
const h1=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const ns=(x,s=0)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(h1(i+s*57),h1(i+1+s*57),u)*2-1};
let c,Q=0;                       // c: context, Q: drawing number (12 per second) used for line boil
const INK='#1a1326';
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const mix=(a,b,k)=>{const p=hex(a),q=hex(b);return'#'+p.map((v,i)=>Math.round(lerp(v,q[i],clamp(k))).toString(16).padStart(2,'0')).join('')};
const rgba=(h,a)=>`rgba(${hex(h)},${a})`;
const lin=(x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach(([o,k])=>g.addColorStop(o,k));return g};
const at=(x,y,s,r,f)=>{c.save();c.translate(x,y);if(r)c.rotate(r);Array.isArray(s)?c.scale(...s):c.scale(s,s);f();c.restore()};
// Points are [x,y] (smooth) or [x,y,1] (hard corner).
function curve(p,closed=true,n=9){const L=p.length,o=[];for(let i=0;i<(closed?L:L-1);i++){const b=p[i],d=p[(i+1)%L],a=closed?p[(i+L-1)%L]:p[Math.max(0,i-1)],e=closed?p[(i+2)%L]:p[Math.min(L-1,i+2)],k1=b[2]?0:1/6,k2=d[2]?0:1/6;
  const q=[b[0]+(d[0]-a[0])*k1,b[1]+(d[1]-a[1])*k1],r=[d[0]-(e[0]-b[0])*k2,d[1]-(e[1]-b[1])*k2];
  for(let j=0;j<n;j++){const t=j/n,m=1-t;o.push([m*m*m*b[0]+3*m*m*t*q[0]+3*m*t*t*r[0]+t*t*t*d[0],m*m*m*b[1]+3*m*m*t*q[1]+3*m*t*t*r[1]+t*t*t*d[1]])}}
  if(!closed)o.push(p[L-1]);return o}
const trace=(o,cl=true)=>{c.beginPath();o.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));if(cl)c.closePath()};
// a brush line whose weight swells and thins
function nib(o,w,col=INK,seed=1,taper=1){const n=o.length;if(n<2)return;const A=[],B=[];for(let i=0;i<n;i++){const a=o[Math.max(0,i-1)],b=o[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
   const k=i/(n-1),z=w/2*(taper?lerp(1,Math.sin(Math.PI*clamp(k*.94+.03))**.6,taper):1)*(1+.38*ns(i*.21+seed*7,seed)+.12*ns(i*.6+Q*3.1,seed+3));A.push([o[i][0]-dy*z,o[i][1]+dx*z]);B.unshift([o[i][0]+dy*z,o[i][1]-dx*z])}
  trace([...A,...B]);c.fillStyle=col;c.fill()}
const ink=(p,w=6,col=INK,seed=1,taper=1)=>nib(curve(p,false),w,col,seed,taper);
// closed shape: flat fill, painted-in details clipped to it, ink outline
function shape(p,fill,o={}){const k=curve(p);trace(k);c.fillStyle=fill;c.fill();if(o.in){c.save();c.clip();o.in();c.restore()}if(o.w!==0){k.push(k[0],k[1]);nib(k,o.w||6,o.ink||INK,o.seed||p.length,0)}}
const flat=(p,fill)=>{trace(curve(p));c.fillStyle=fill;c.fill()};
const oval=(x,y,rx,ry,fill,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),r,0,TAU);c.fillStyle=fill;c.fill()};
const box=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
function hatch(x,y,w,h,gap,ang,lw,col){c.save();c.translate(x,y);c.rotate(ang);for(let i=-w;i<w;i+=gap)nib([[i,-h],[i+5*ns(i,3),-h*.3],[i+3,h*.4],[i,h]],lw,col,i,1);c.restore()}
function glow(x,y,r,col,a){if(a<=0||r<=0)return;c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(.35,rgba(col,a*.42));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
// flat, hard-edged cloud banks made of overlapping curls
function cloud(x,y,s,col,sh,seed=1,line=0){at(x,y,s,0,()=>{const n=6,p=[[-340,34,1]],e=k=>-110*Math.sin(Math.PI*k)**.8*(.8+.4*h1(seed+k*9)),N=[];for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,X=k=>-300+600*k,r=600/n*.62;p.push([X(a)+r*.02,e((a+b)/2)*.96-r*.5],[X((a+b)/2),e((a+b)/2)-r*.75],[X(b)-r*.02,e((a+b)/2)*.96-r*.5]);if(i<n-1){const q=[X(b),(e((a+b)/2)+e((b+b+1/n)/2))*.36,1];p.push(q);N.push(q)}}p.push([340,34,1],[170,52],[0,44],[-160,54]);
  shape(p,col,{w:line?6:0,ink:line||INK,seed,in(){flat([[-360,70],[-250,6],[-150,-22],[-60,10],[40,-34],[130,0],[230,-12],[360,20],[360,90],[-360,90]],sh)}});if(line)for(const[a,b]of N)ink([[a,b],[a+16,b+20],[a+44,b+26]],5,line,a)})}
// gouache + paper, laid over the finished drawing
let TEX;function finish(){if(!TEX){TEX=[];for(let q=0;q<3;q++){const k=new OffscreenCanvas(1180,2020),x=k.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,1180,2020);
   for(let i=0;i<2600;i++){const r=h1(i*1.3),X=h1(i*2.1+4)*1180,Y=h1(i*3.7+9)*2020,l=60+220*h1(i*5.5),v=r>.5?255:0;x.save();x.translate(X,Y);x.rotate(-.5+.7*h1(i*7.7));x.fillStyle=`rgba(${v},${v},${v},${.018+.05*h1(i*9.1)})`;x.beginPath();x.ellipse(0,0,l,5+22*h1(i*4.4),0,0,TAU);x.fill();x.restore()}
   const d=x.getImageData(0,0,1180,2020);let s=q*7919+17;for(let i=0;i<d.data.length;i+=4){s=(s*1103515245+12345)&0x7fffffff;const v=((s>>16&255)-128)*.2;d.data[i]+=v;d.data[i+1]+=v;d.data[i+2]+=v}x.putImageData(d,0,0);TEX.push(k)}}
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=.55;c.globalCompositeOperation='overlay';const f=Math.floor(Q/2)%3;c.drawImage(TEX[f],-50+30*f-30,-50+20*f-20);c.restore()}
function grade(sat,bri=1){c.save();c.setTransform(1,0,0,1,0,0);c.filter=`saturate(${sat}) brightness(${bri})`;c.drawImage(c.canvas,0,0);c.restore()}

/* captions: Burmese has no spaces between words, so lines break only at the spaces written in the script */
const CC={nar:'#fff4dc',brito:'#ff9d7a',hero:'#ffc64a',bat:'#b9c4ff',boy:'#ff8f7a',hulk:'#a6e86a',maph:'#ffe34d',gran:'#9affa0'};
function wrap(text,maxW){const u=text.split(' '),sp=c.measureText(' ').width,lay=W=>{const L=[[]];let x=0;for(const s of u){const m=c.measureText(s).width;if(x+m>W&&x>0){L.push([]);x=0}L[L.length-1].push([s,x,m]);x+=m+sp}return L},wide=r=>r[r.length-1][1]+r[r.length-1][2];
  const n=lay(maxW).length;let W=maxW;while(W>200&&lay(W-20).length===n&&lay(W-20).every(r=>wide(r)<=maxW))W-=20;return lay(W)}
// one sentence at a time: "a|b" in the English pairs with the Burmese sentences
const cues=l=>{const e=l.en.split('|');if(e.length<2)return[l];const m=(l.cap||l.text).split('။ ').map((x,i,a)=>i<a.length-1?x+'။':x),n=m.reduce((q,x)=>q+x.length,0);if(m.length!==e.length)return[{...l,en:e.join(' ')}];let s=l.s;return m.map((x,i)=>{const d=(l.e-l.s)*x.length/n,o={...l,cap:x,en:e[i],s,e:s+d};s+=d;return o})};
function captions(t,L0,y=360){const lines=L0.flatMap(cues);lines.forEach((l,z)=>{const nx=lines[z+1]?lines[z+1].s-.06:1e9,end=Math.min(l.e+.55,nx),a=ss(l.s-.1,l.s+.05,t)*(1-ss(end-.12,end,t));if(a<=0)return;
  c.save();c.font='700 68px Pd';c.textBaseline='alphabetic';c.lineJoin='round';const W=wrap(l.cap||l.text,900),n=W.flat().length;let i=0;
  W.forEach((r,j)=>{const w=r[r.length-1][1]+r[r.length-1][2];for(const[s,x,m]of r){const q=clamp((t-(l.s+(l.e-l.s)*.86*i/n)+.1)/.16);i++;if(q<=0)continue;c.save();c.globalAlpha=a*q;c.translate(540-w/2+x+m/2,y+j*102+(1-back(q))*24);c.textAlign='center';c.lineWidth=18;c.strokeStyle='#160f22';c.strokeText(s,0,0);c.fillStyle=CC[l.v];c.fillText(s,0,0);c.restore()}});
  c.globalAlpha=a;c.textAlign='center';let z2=34;const F=()=>c.font=`600 ${z2}px "DejaVu Sans","Liberation Sans",sans-serif`;F();while(c.measureText(l.en).width>940){z2--;F()}
  c.lineWidth=11;c.strokeStyle='#160f22';const Y=y+W.length*102-28;c.strokeText(l.en,540,Y);c.fillStyle='#e8e0ee';c.fillText(l.en,540,Y);c.restore()})}
// the honesty tag: always says whether the picture is record, tradition, disputed or imagined
const TAGS={rec:['သမိုင်း','HISTORY','#2f7f86'],trad:['အဆိုအရ','TRADITION','#9a6a1e'],talk:['စကားပြောက စိတ်ကူး','LINE IS IMAGINED','#a23b2c'],if:['စိတ်ကူး','WHAT IF','#d9542b'],disp:['အငြင်းပွားဆဲ','DISPUTED','#6a4a8c'],joke:['ဟာသ','JUST A JOKE','#c2456a'],leg:['ဒဏ္ဍာရီ','LEGEND','#5a4a9a'],ask:['မင်းအလှည့်','YOUR TURN','#d9542b']};
function tag(k,a){const[m,e,col]=TAGS[k];if(a<=0)return;c.save();c.font='700 38px Pd';const w1=c.measureText(m).width;c.font='700 26px "DejaVu Sans","Liberation Sans",sans-serif';const w2=c.measureText(e).width,w=w1+w2+84,x=540-w/2,y=196;c.translate(540,y+30);c.scale(1,a);c.translate(-540,-y-30);
  flat([[x-6,y+4,1],[x+w+10,y-4,1],[x+w,y+62,1],[x+4,y+66,1]],INK);flat([[x,y+9,1],[x+w+3,y+2,1],[x+w-5,y+56,1],[x+9,y+60,1]],col);c.fillStyle='#fff6e4';c.textBaseline='alphabetic';c.fillText(e,x+w1+58,y+42);c.font='700 38px Pd';c.fillText(m,x+28,y+44);c.restore()}
