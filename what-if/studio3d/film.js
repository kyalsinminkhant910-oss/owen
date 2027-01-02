// FILM: long continuous takes instead of one cut per line.
// Every actor parameter runs through a spring, so nothing ever snaps; actors breathe, blink, look at whoever is talking and gesture on their own.
// A take is simulated from its own first frame at a fixed step, so any frame can be rendered by any worker and still match its neighbours.
function FILM({K3,cam,C,st,put,LN,DUR,CAST,CREW,P,reset,takes}){
 const{lerp,cl,ss,rnd}=K3,DT=1/60,ease=x=>{x=cl(x);return x<.5?4*x*x*x:1-(-2*x+2)**3/2},B=Object.fromEntries(LN.map(l=>[l.id,l]));
 const env=l=>{const E=l.env,at=q=>{const i=Math.floor(q);return lerp(E[i]||0,E[i+1]||0,q-i)};return t=>{if(t<l.s-.1||t>l.e+.1)return 0;const q=(t-l.s)*30-.5;let v=0;for(const[d,w]of[[-1.3,.18],[-.5,.32],[.5,.32],[1.3,.18]])v+=w*Math.max(0,at(q+d));return v}};
 const V_=LN.map(l=>({l,f:env(l),who:CAST.find(a=>a.v===l.v)}));
 const now=t=>V_.find(x=>t>=x.l.s-.18&&t<=x.l.e+.10),next=t=>V_.find(x=>x.l.s>t);
 // parameter -> [frequency Hz, damping]
 const F={x:[2.6,1],y:[3,.8],z:[2.6,1],ry:[1.9,.8],s:[3,1],lid:[11,1],wide:[5,.7],brow:[5,.7],mouth:[15,1],lx:[6,1],ly:[6,1],hx:[2.9,.6],hy:[2.3,.75],hz:[2.3,.6],lean:[2,.55],tx:[2.4,.7],sq:[4.2,.35],happy:[8,1],cry:[6,1],walk:[3,1],La:[2.9,.58],Lb:[2.9,.58],Lc:[2.9,.6],Ra:[2.9,.58],Rb:[2.9,.58],Rc:[2.9,.6]},KEYS=Object.keys(F);
 const blink=(t,i)=>{const P_=2.7+rnd(i+3)*1.5,q=(t+rnd(i+11)*P_)%P_,two=rnd(i+Math.floor(t/P_)*7)>.75;const b=x=>Math.max(0,1-Math.abs(x-.075)/.085);return Math.max(b(q),two?b(q-.24):0)};
 const GEST=[[[-.56,.92,.34],[.56,.92,.34]],[[-.40,.52,.20],[.44,1.18,.46]],[[-.26,.82,.56],[.26,.82,.56]],[[-.58,1.12,.28],[.46,.60,.26]],[[-.60,1.02,.20],[.60,1.02,.20]],[[-.24,.88,.56],[.50,1.02,.44]]];
 const target=(tk,t)=>{const u=t-tk.a,W=now(t),A={};let sp=W&&W.who&&tk.pos[W.who.n]?W.who.n:null;
  Object.entries(tk.pos).forEach(([n,p],i)=>{const a=CAST.find(q=>q.n===n),r=a.rest,k=r[0]/.42,me=sp===n,v=me?W.f(t):0,sd=i*2.3+n.length,br=Math.sin(t*2.1+sd);
   const o={x:p[0],y:p[1],z:p[2],ry:p[3]||0,s:p[4]||1,lid:a.lid??.42,wide:0,brow:a.brow??-.1,mouth:0,lx:.25*Math.sin(t*.7+sd),ly:.08*Math.sin(t*.9+sd),hx:.025*br,hy:.06*Math.sin(t*.8+sd),hz:.035*Math.sin(t*1.1+sd*2),lean:.022*Math.sin(t*.95+sd),tx:0,sq:.012*br,happy:0,cry:0,walk:0,La:-r[0]-.02*br,Lb:r[1]+.025*br,Lc:r[2],Ra:r[0]+.02*br,Rb:r[1]+.025*Math.sin(t*2.1+sd+.5),Rc:r[2]};
   if(sp&&!me){const q=tk.pos[sp],yaw=Math.atan2(q[0]-p[0],Math.abs(q[2]-p[2])+2.2);o.hy+=cl(yaw*.75-o.ry,-.55,.55);o.lx=cl(yaw*1.1-o.ry,-.9,.9);o.hx+=.03}
   if(me){const g=GEST[Math.floor(rnd(Math.floor((t-W.l.s)/.85)+W.l.s*3.1)*GEST.length)];o.mouth=v;o.hx+=-.05-.10*v;o.hz+=.05*Math.sin(t*3.3);o.sq+=.02-.05*v;o.brow+=.15;o.wide+=.12*v;o.lid-=.08;[o.La,o.Lb,o.Lc]=[g[0][0]*k,g[0][1]+(r[1]-.46)*.6+.05*v,g[0][2]+(k-1)*.12];[o.Ra,o.Rb,o.Rc]=[g[1][0]*k,g[1][1]+(r[1]-.46)*.6+.05*v,g[1][2]+(k-1)*.12];o.hy+=.10*Math.sin(t*1.9+sd)}
   A[n]=o});
  tk.act&&tk.act(t,u,A,W&&W.l.id,W?cl((t-W.l.s)/(W.l.e-W.l.s)):0);
  Object.entries(A).forEach(([n,o],i)=>{const b=blink(t,i*5+n.charCodeAt(0));if(!o.happy&&o.wide<.6)o.lid=lerp(o.lid,1.12,b);if(o.L)[o.La,o.Lb,o.Lc]=o.L;if(o.R)[o.Ra,o.Rb,o.Rc]=o.R;if(o.look)[o.lx,o.ly]=o.look;if(o.hd)[o.hx,o.hy,o.hz]=o.hd});return A};
 const camT=(tk,t)=>{let j=0;tk.cam.forEach((k,i)=>{if(t>=k.at)j=i});const k=tk.cam[j],d=t-k.at,e=k.p2?ease(d/k.dur):0,p=k.p.map((v,i)=>k.p2?lerp(v,k.p2[i],e):v),l=k.l.map((v,i)=>k.l2?lerp(v,k.l2[i],e):v),q=.016*cl(d,0,6);return[...p.map((v,i)=>lerp(v,l[i],q)),...l,k.f||33,k.r||0]};
 const spr=(o,tg,f,z)=>{const w=6.2832*f;for(let i=0;i<4;i++){o.v+=(w*w*(tg-o.x)-2*z*w*o.v)*DT/4;o.x+=o.v*DT/4}};
 const sims=[];
 const sim=(i,t)=>{const tk=takes[i];let S=sims[i];const n=Math.round((t-tk.a)/DT);if(!S||n<S.n){S=sims[i]={n:-1,A:{},c:null,ph:{}}}
  while(S.n<n){S.n++;const q=tk.a+S.n*DT,T=target(tk,q),ct=camT(tk,q);
   for(const[m,o]of Object.entries(T)){const a=S.A[m]||(S.A[m]=Object.fromEntries(KEYS.map(k=>[k,{x:o[k],v:0}])));const px=a.x.x,pz=a.z.x;for(const k of KEYS){const[f,z]=F[k];spr(a[k],o[k],f,z)}
    const sp=Math.hypot(a.x.x-px,a.z.x-pz)/DT;if(o.snap)for(const k of['x','y','z','ry']){a[k].x=o[k];a[k].v=0}S.ph[m]=(S.ph[m]||0)+sp*DT*5.2+(o.walk>.5?DT*(o.pace||0):0);a._w=cl(Math.max(sp/.9,o.walk*(o.pace?1:0)));a._vx=a.x.v;a.ex=o}
   if(!S.c)S.c=ct.map(x=>({m:x,x,v:0}));else S.c.forEach((c,j)=>{c.m+=(ct[j]-c.m)*(1-Math.exp(-DT*7.5));spr(c,c.m,1.55,1)})}
  return S};
 const pose=(S,t)=>{for(const[n,a]of Object.entries(S.A)){const A=CAST.find(q=>q.n===n),o=A.o,g=k=>a[k].x,ph=S.ph[n]||0,w=a._w||0,hop=w*Math.abs(Math.sin(ph)),sw=w*Math.sin(ph),sq=g('sq'),s=g('s');
   put(o,g('x'),g('y')+(A.toy?.05:.10)*hop*s,g('z'),g('ry'),s);o.scale.set(s*(1+sq*.5),s*(1-sq),s*(1+sq*.5));o.rotation.x=0;o.rotation.z=(a.ex.rz||0)-(A.toy?.03:.07)*sw;
   const lean=g('lean')-cl(a._vx*.05,-.16,.16),hp=g('happy')>.5?1:0,hd=[g('hx'),g('hy'),g('hz')+.03*sw],L=[g('La'),g('Lb'),g('Lc')+.16*sw],R=[g('Ra'),g('Rb'),g('Rc')-.16*sw],mouth=Math.max(0,g('mouth'));
   const c={t,mouth,lid:g('lid'),wide:cl(g('wide')),brow:g('brow'),look:[g('lx'),g('ly')],hd,lean,happy:hp,L,R,...(a.ex.raw||{})};
   if(A.toy){const q=.20*w;c.fL=[-A.fx,Math.max(0,Math.sin(ph))*q,Math.cos(ph)*q*1.1];c.fR=[A.fx,Math.max(0,-Math.sin(ph))*q,-Math.cos(ph)*q*1.1];if(a.ex.fL)c.fL=a.ex.fL;if(a.ex.fR)c.fR=a.ex.fR;c.mw=1+.25*Math.sin(t*13)*mouth;c.tiltX=g('tx');c.sweat=a.ex.sweat?t:0;o.pose(c)}
   else if(A.lw){const N1=Math.sin(t*1.1);o.pose({t,mouth,wide:c.wide,look:c.look,lean,yaw:hd[1],pitch:hd[0],roll:hd[2],L,R,bob:0,head:[.10*N1+lean*.8,1.95+.07*Math.sin(t*1.7),.05*Math.sin(t*.9)],...(a.ex.raw||{})})}
   else if(A.hen){o.rotation.z=.06*Math.sin(t*5)+(a.ex.rz||0);o.rotation.x=a.ex.peck?.35*Math.max(0,Math.sin(t*7)):.05*Math.sin(t*3)}
   else{c.cry=g('cry')>.3?1:0;if(L[3])0;o.pose(c)}}};
 const c_=k=>k.getContext('2d'),mkC=()=>{const k=document.createElement('canvas');k.width=1080;k.height=1920;return k},KA=mkC(),KB=mkC();
 const shoot=(i,t,X)=>{const tk=takes[i],s=tk.set();reset(s);const S=sim(i,t);for(const o of CREW){const a=CAST.find(q=>q.o===o);if(a&&S.A[a.n]){if(o.parent!==s)s.add(o)}else o.visible=false}pose(S,t);const c=S.c.map(q=>q.x),h=.012;
  C([c[0]+h*Math.sin(t*.9)+h*.5*Math.sin(t*2.3),c[1]+h*Math.sin(t*1.2+1),c[2]],[c[3]+h*Math.sin(t*.7+2),c[4]+h*.7*Math.sin(t*1.1),c[5]],c[6],c[7]+.0025*Math.sin(t*.8)+(tk.shake?tk.shake(t):0));
  tk.post&&tk.post(s,t,t-tk.a,S.A);s.live&&s.live(t);st.r.render(s,cam);const d=st.r.domElement;X.save();X.globalAlpha=1;X.imageSmoothingQuality='high';X.filter=`saturate(${s.sat||1.14}) contrast(1.05)`;X.drawImage(d,0,0,1080,1920);X.globalCompositeOperation='screen';X.globalAlpha=s.glow??.16;X.filter='blur(24px) saturate(1.3)';X.drawImage(d,0,0,1080,1920);X.restore();tk.over&&tk.over(X,t,t-tk.a)};
 // ---- transitions: both takes keep moving underneath
 const TR={
  cut:(X,A,B_,p)=>X.drawImage(p<.5?A:B_,0,0),
  whip:(X,A,B_,p,d=1)=>{X.drawImage(p<.5?A:B_,0,0);const e=ease(p),v=Math.sin(Math.PI*p)**2,n=32;for(let i=0;i<n;i++){const o=(i/(n-1)-.5)*300*v;X.globalAlpha=1/(i+1);const x=-e*1080*d+o;X.drawImage(A,x,0);X.drawImage(B_,x+1080*d,0);if(x>0&&d>0)X.drawImage(A,x-1080,0)}X.globalAlpha=1},
  tilt:(X,A,B_,p,d=1)=>{X.drawImage(p<.5?A:B_,0,0);const e=ease(p),v=Math.sin(Math.PI*p)**2,n=32;for(let i=0;i<n;i++){const o=(i/(n-1)-.5)*360*v;X.globalAlpha=1/(i+1);const y=-e*1920*d+o;X.drawImage(A,0,y);X.drawImage(B_,0,y+1920*d)}X.globalAlpha=1},
  zoom:(X,A,B_,p)=>{const q=ease(p),n=9,dr=(I,z,a)=>{for(let i=0;i<n;i++){const k=z*(1+.10*Math.sin(Math.PI*p)*i/n);X.globalAlpha=a/(i+1);X.drawImage(I,540-540*k,860-860*k,1080*k,1920*k)}};X.fillStyle='#000';X.fillRect(0,0,1080,1920);dr(B_,1.35-.35*ease((p-.3)/.7),1);X.globalAlpha=1;const a=1-ss(.35,.65,p);if(a>0){KT.clearRect(0,0,1080,1920);KT.globalAlpha=1;const k=1+2.2*q*q;KT.drawImage(A,540-540*k,860-860*k,1080*k,1920*k);X.globalAlpha=a;X.drawImage(KT.canvas,0,0)}X.globalAlpha=1},
  iris:(X,A,B_,p,col='#ffd93d')=>{const r=1180*ease(p);X.drawImage(A,0,0);if(r<1)return;X.save();X.beginPath();X.arc(540,860,r+46,0,7);X.fillStyle=col;X.fill();X.beginPath();X.arc(540,860,r+20,0,7);X.fillStyle='#fff8ec';X.fill();X.beginPath();X.arc(540,860,r,0,7);X.clip();const k=1.25-.25*ease(p);X.drawImage(B_,540-540*k,860-860*k,1080*k,1920*k);X.restore()},
  smoke:(X,A,B_,p,col='#ffffff')=>{X.drawImage(p<.5?A:B_,0,0);const q=Math.pow(1-Math.abs(2*p-1),1.1);for(let j=0;j<3;j++)for(let i=0;i<34;i++){const x=(rnd(i+j*40)*1.3-.15)*1080+(p-.5)*420*(rnd(i+9)+.3),y=(rnd(i*3+j*17)*1.2-.1)*1920-(p-.5)*300,r=(250+170*rnd(i+5))*cl(q*1.45-.45*rnd(i+j*7))*(.55+.45*q);if(r<3)continue;X.fillStyle=['#dcd4f0','#efe9fb',col][j];X.beginPath();X.arc(x+(j-1)*-14,y-(j)*18,r*(1-.10*j),0,7);X.fill()}},
  fade:(X,A,B_,p)=>{X.drawImage(p<.5?A:B_,0,0);X.fillStyle=`rgba(8,6,18,${ss(0,.5,p)*(1-ss(.5,1,p))})`;X.fillRect(0,0,1080,1920)}};
 const KT=c_(mkC());
 const draw=(X,t)=>{X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.filter='none';let i=takes.length-1;while(i&&t<takes[i].a)i--;const tk=takes[i];
  if(i&&t<tk.a+tk.d){shoot(i-1,t,c_(KA));shoot(i,t,c_(KB));(TR[tk.tr]||TR.cut)(X,KA,KB,cl((t-tk.a)/tk.d),tk.arg)}else shoot(i,t,X);
  const g=X.createRadialGradient(540,960,700,540,960,1260);g.addColorStop(0,'rgba(16,6,30,0)');g.addColorStop(1,'rgba(16,6,30,.38)');X.fillStyle=g;X.fillRect(0,0,1080,1920)};
 return{draw,now,sim,ease}}
