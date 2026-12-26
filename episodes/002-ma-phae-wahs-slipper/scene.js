// EP002 — Ma Phae Wah's Slipper
const LN=window.LINES,B=Object.fromEntries(LN.map(l=>[l.id,l])),S_=id=>B[id].s,E_=id=>B[id].e;
const talk=(v,t)=>{for(const l of LN)if(l.v===v&&t>=l.s&&t<=l.e){const k=(t-l.s)*30,i=Math.floor(k);return clamp(lerp(l.env[i]||0,l.env[i+1]||0,k-i))}return 0};
const DUR=E_('n12')+B.n12.gap,YEL='#ffd21f',GY=1500,PY=1230;
const T={pan:E_('n01')+.05,near:S_('n03')-.2,go:S_('n04')-.45,arr:E_('n04')+.15,foot:S_('w01')-.35,put:S_('n05')+.5,shoes:S_('n06')+.55,dad:S_('w02')-.45,kick:E_('w02')+.1,door:S_('n07')+.35,out:S_('n07')+1.2,offer:S_('p01')-.35,
 still:S_('n08')-.7,kneel:S_('w03')-.75,fold:S_('w03')+.35,leave:S_('n09')-.35,gone:E_('n09')+.4,lapse:S_('n10')-.5,place:lerp(S_('n10'),E_('n10'),.62),ret:E_('g01')+.15,take:E_('g01')+1.35,walk:E_('g01')+2.1,dawn:S_('n11')-.35,night:S_('n12')-.7};
const SH=[0,1,2].map(i=>T.shoes+i*.62), HOPS=[];for(let i=0;i<7;i++)HOPS.push(T.leave+.25+i*(T.gone-T.leave)/7);
window.SFX=[[0,'cricket'],[4.5,'cricket'],[.25,'squeak'],[T.pan,'whoosh2'],[S_('n02')+.6,'wind'],[S_('n03')+1.2,'thud'],[T.go,'whoosh2'],[E_('n04')-.6,'cough'],[T.foot,'boing'],[T.put+.35,'thud'],[T.put+.55,'boing'],[T.put+1.35,'boing'],
 ...SH.map(t=>[t,'squeak']),...SH.map(t=>[t+.42,'pop']),[T.dad,'thud'],[T.kick,'whoosh'],[T.kick+.75,'clatter'],[T.door,'creak'],[T.offer,'clink'],[T.still,'swell'],[T.fold,'chime'],...HOPS.map(t=>[t+.45,'hop']),[T.lapse+.2,'wind'],[T.lapse+.4,'whoosh2'],[T.lapse+1.9,'birds'],
 [T.place,'clink'],[T.ret,'cricket'],[T.take,'chime'],[T.walk+.2,'chime'],[T.dawn+.6,'birds'],[T.night+.1,'whoosh2'],[DUR-2.2,'cricket'],[DUR-.9,'squeak']];
window.CUES={dread:[[0,.8],[T.pan,1],[T.foot,0]],silly:[[T.foot+.25,1],[T.door,0]],sad:[[T.offer,.6],[T.still,.95],[DUR-2,.4]],end:DUR};window.DUR=DUR;

function slipper(x,y,s,col,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);el(0,13,74,17,'rgba(8,6,24,.35)');blob([[-72,2],[-40,-16],[10,-14],[62,-17],[76,0],[58,17],[8,12],[-42,17]],mix(col,'#000000',.38));blob([[-72,-4],[-40,-21],[10,-19],[62,-22],[76,-5],[58,11],[8,6],[-42,11]],col);
 el(-34,-5,22,9,'rgba(255,255,255,.18)');ln([[48,-7],[14,-42],[-14,-17]],10,mix(col,'#3a1420',.55));ln([[48,-7],[20,-22],[-10,7]],10,mix(col,'#3a1420',.45));el(48,-8,6,5,mix(col,'#3a1420',.6));c.restore()}
function coffin(x,y,rot,s,bow,open=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);blob([[-285,-44],[-270,-62],[210,-70],[282,-46],[284,48],[212,66],[-270,60],[-286,42]],lin(0,-70,0,66,[0,'#9a4a35'],[.5,'#74302b'],[1,'#451b24']));
 ln([[-276,-24],[0,-31],[276,-22]],8,'#e0a83c');for(let i=0;i<5;i++){const a=-220+i*108;blob([[a,18],[a+22,4],[a+44,18],[a+22,33]],'rgba(240,190,80,.75)')}
 if(bow>0){c.globalAlpha=bow;c.save();c.translate(205,-50);for(const d of[-1,1])blob([[0,0],[d*44,-30],[d*58,0],[d*42,24]],'#ff8fb1');el(0,0,13,12,'#ffc0d4');c.restore();c.globalAlpha=1}c.restore()}
// one face for everybody new: skin, thanaka, expressive eyes
function face(o,R,skin,skin2,line){const lk=(o.look||0)*R*.23,ly=(o.lookY||0)*R*.13,k=R/120,E=(o.eye??1)*(((o.eye??1)>.3&&(o.eye??1)<1.25)?blink(o.t,o.bs||0):1),t=o.t;
 blob([[-104,-26],[-98,44],[-54,96],[0,112],[54,96],[98,44],[104,-26],[66,-100],[-66,-100]].map(p=>[p[0]*k,p[1]*k]),rad(-16*k+lk,-10*k,170*k,[0,skin],[.7,mix(skin,skin2,.35)],[1,skin2]));
 for(const s of[-1,1]){const ex=s*46*k+lk,ey=6*k+ly;c.save();c.globalAlpha*=.75;el(s*68*k+lk*.7,48*k+ly,26*k,21*k,'#fbe7a6');c.restore();el(s*72*k+lk*.7,50*k+ly,18*k,10*k,'rgba(232,90,100,.28)');
  if(o.dizzy>.4){c.beginPath();for(let i=0;i<46;i++){const a=i*.36+t*7*s,r=i*.52*k;c.lineTo(ex+Math.cos(a)*r,ey+Math.sin(a)*r)}c.strokeStyle=line;c.lineWidth=5*k;c.stroke()}
  else if(E<.2)ln([[ex-22*k,ey],[ex,ey+(o.happy?-15:12)*k],[ex+22*k,ey]],6.5*k,line);
  else{el(ex,ey,23*k,28*k*E,'#fffaf2');const pu=E>1.2?.6:1;el(ex+lk*.2,ey+ly*.3,17*k*pu,21*k*Math.min(E,1.1)*pu,o.iris||'#2a1c38');el(ex+lk*.2-5*k,ey-8*k*Math.min(1,E),5.5*k*pu,6.5*k*pu,'#fff');el(ex+lk*.2+5*k,ey+8*k,3*k,3*k,'rgba(255,240,220,.8)');
   ln([[ex-24*k,ey-19*k*E],[ex,ey-33*k*E],[ex+25*k,ey-17*k*E]],5.5*k,line);if(o.lash)ln([[ex+s*22*k,ey-19*k*E],[ex+s*34*k,ey-27*k*E]],5*k,line);if(o.tears>0)el(ex,ey+23*k*E,17*k,5.5*k*o.tears,'rgba(175,225,255,.9)')}
  const b=-(o.brow||0);ln([[ex-23*k,ey-(47+(E-1)*14+s*b*12)*k*1],[ex,ey-(55+(E-1)*16)*k],[ex+23*k,ey-(47+(E-1)*14-s*b*12)*k]],6*k,line);
  if(o.tears>0)for(let i=0;i<2;i++){const q=(t*.5+i*.5+s*.13+2)%1;el(s*54*k+lk+s*q*12*k,(34+q*78)*k,5.5*k,8.5*k,`rgba(190,230,255,${.9*o.tears*Math.sin(q*Math.PI)})`)}}
 ln([[lk-3*k,34*k+ly],[lk+5*k,41*k+ly],[lk-4*k,45*k+ly]],4*k,mix(skin2,'#40202a',.35));
 const m=o.open||0;if(m>.06){el(lk,70*k+ly,(14+8*m)*k,(4+19*m)*k,'#5b1f33');el(lk,(70+9*m)*k+ly,9*k,7*m*k,'#dd6a74')}else{const q=(o.smile||0)*14;ln([[lk-17*k,(70-q*.4)*k+ly],[lk,(70+q)*k+ly],[lk+17*k,(70-q*.4)*k+ly]],5.5*k,o.lip||'#7a3040')}}

/* MA PHAE WAH (x,y)=standing foot */
function maph(o){const t=o.t,K=o.kneel||0,x=o.x,y=o.y-(o.hop||0),v=o.v||0,sq=o.sq||0;if(o.a<=.01)return;
 c.save();c.globalAlpha=o.a??1;el(o.x,o.y+6,120-(o.hop||0)*.5,17,'rgba(6,6,24,.4)');glow(x,y-430,560,'#ffe58a',.15);
 c.translate(x,y);c.scale(1+sq*.08,1-sq*.08);c.translate(-x,-y);
 const by=y+K*225,hy=by-690+Math.sin(t*1.9)*5,hx=x+(o.lean||0)*120-v*10,sw=i=>Math.sin(t*1.8-i*.9)*7*i-v*17*i+ns(t*.8+i,7)*8*i;
 // back hair
 blob([[hx-112,hy-20],[hx-118+sw(1),hy+150],[hx-104+sw(2),hy+310],[hx-60+sw(3),hy+440],[hx-8+sw(3.4),hy+486],[hx+50+sw(3),hy+436],[hx+100+sw(2),hy+300],[hx+116+sw(1),hy+140],[hx+112,hy-20],[hx+60,hy-108],[hx-60,hy-108]],lin(0,hy-100,0,hy+480,[0,'#191430'],[1,'#2b2352']));
 // legs
 const F=o.foot||[x+74,y-78];if(K<.5){limb([x+4,y-190],[x+2,y-120],[x-2,y-70],[x-4,y-10],46,30,'#f0cdb0');el(x+4,y-6,40,15,'#f0cdb0');slipper(x+6,y+4,.72,YEL);if(!o.both){limb([x+22,y-200],[x+70,y-150],[F[0]-10,F[1]-70],F,46,28,'#f0cdb0');el(F[0]+14,F[1]+2,38,15,'#f0cdb0',.12);if(o.wear)slipper(F[0]+16,F[1]+10,o.wear[1],o.wear[0],.1)}else{limb([x+44,y-190],[x+46,y-120],[x+50,y-70],[x+52,y-12],46,30,'#f0cdb0');slipper(x+64,y+4,.72,YEL)}}
 // longyi
 const hem=K>.5?y+8:y-128;blob([[x-70+(o.lean||0)*60,by-400],[x-100,by-300],[x-(98+K*90)+sw(.7),lerp(by-190,hem-60,K)],[x-(86+K*110)+sw(1.1),hem],[x+sw(1),hem+16],[x+(96+K*110)+sw(1.1),hem],[x+(104+K*80)+sw(.7),lerp(by-190,hem-60,K)],[x+100,by-300],[x+70+(o.lean||0)*60,by-400]],lin(0,by-400,0,hem,[0,'#ffd94a'],[1,'#d98d1f']));
 c.save();c.globalAlpha*=.4;for(let i=0;i<3;i++)ln([[x-96+sw(.8),hem-26-i*24],[x+sw(.9),hem-12-i*24],[x+100+sw(.8),hem-26-i*24]],4,'#8a4a1a');c.restore();
 const tx=x+(o.lean||0)*80;blob([[tx-72,by-390],[tx-84,by-480],[tx-70,by-566],[tx,by-584],[tx+70,by-566],[tx+84,by-480],[tx+72,by-390]],lin(tx-80,0,tx+80,0,[0,'#fffaf0'],[1,'#cfc6e6']));ln([[tx,by-572],[tx+6,by-480],[tx,by-392]],3.5,'#a79cc8');for(let i=0;i<4;i++)el(tx+4,by-548+i*42,5,5,YEL);
 ln([[tx,by-572],[hx,hy+80]],36,'#d8ab8e');
 // coffin arm
 if(o.coffin){const q=o.coffin;coffin(tx-46+(q.dx||0),by-640+(q.dy||0),-.05+(q.rot||0)-(o.lean||0)*.1,.86,q.bow||0)}
 const arm=(s,h)=>{const a=[tx+s*68,by-552];limb(a,[a[0]+s*66,a[1]+84],[h[0]+s*44,h[1]+46],h,48,32,'#f4eefb');hand(h[0],h[1],o.ha?.[s<0?0:1]??(s<0?Math.PI-.5:.4),.58,.35,'#f0cdb0')};
 arm(1,o.hr||[tx+118,by-370+Math.sin(t*1.4)*6]);
 // head
 c.save();c.translate(hx,hy);c.rotate((o.lean||0)*.25+(o.tilt||0)+Math.sin(t*1.2)*.02);
 face({...o,lash:1,bs:.7},104,'#fbdcc2','#d9a78c','#241a3a');
 blob([[-98,-6],[-104,-70],[-52,-112],[6,-108],[-24,-70],[-70,-40]],'#191430');blob([[98,-6],[104,-70],[52,-112],[-12,-108],[24,-66],[72,-38]],'#1e1838');
 for(const s of[-1,1])ln([[s*94,-20],[s*106+sw(.3),60],[s*98+sw(.7),150]],17,'#191430');
 // the yellow ribbon
 c.save();c.translate(62,-94);c.rotate(.25);for(const d of[-1,1])blob([[0,0],[d*36,-32+ns(t*1.5,d+5)*3],[d*64,-12],[d*56,18],[d*28,14]],YEL);limb([4,4],[44-v*12,50],[36-v*22+sw(.5),110],[62-v*34+sw(1),190],15,7,'#f4b80f',3,t);limb([4,4],[60-v*12,30],[70-v*20+sw(.5),84],[96-v*30+sw(.9),140],14,6,YEL,3,t+1);el(0,0,13,14,'#e6a800');c.restore();
 if(o.scary>0){for(const s of[-1,1])glow(s*40+(o.look||0)*24,5,46,'#fff3a0',o.scary*.6)}
 c.restore();if(o.coffin)arm(-1,[tx-84,by-592+(o.coffin.dy||0)*.9]);else arm(-1,o.hl||[tx-118,by-370]);c.restore();return{hx,hy}}

/* PHYU PHYU as a child, (x,y)=feet */
function girl(o){if((o.a??1)<=.01)return;const t=o.t,x=o.x,y=o.y-(o.hop||0),hx=x+(o.lean||0)*60,hy=y-318+Math.sin(t*2.2)*3;c.save();c.globalAlpha=o.a??1;const s0=o.s||1;c.translate(o.x,o.y);c.scale(s0,s0);c.translate(-o.x,-o.y);
 el(o.x,o.y+5,86,13,'rgba(6,6,24,.4)');for(const s of[-1,1]){ln([[x+s*26,y-80],[x+s*28,y-6]],25,'#eebb93');el(x+s*28+5,y-3,23,11,'#eebb93')}
 const w=ns(t,4)*7;blob([[x-44,y-222],[x-62,y-150],[x-86+w,y-54],[x+w,y-42],[x+86+w,y-54],[x+62,y-150],[x+44,y-222]],lin(0,y-222,0,y-44,[0,'#ff9fbc'],[1,'#c85c8c']));for(let i=0;i<7;i++)el(x-54+(i%4)*36+w*.6,y-82-(i%2)*42-(i>3?28:0),6,6,'#ffe6ee');
 const arm=(s,h)=>{const a=[x+s*42,y-206];limb(a,[a[0]+s*34,a[1]+36],[h[0]+s*22,h[1]+22],h,28,20,'#eebb93');el(h[0],h[1],15,14,'#eebb93')};
 for(const s of[-1,1]){const b=ns(t*1.4,s+4)*9-(o.v||0)*14;blob([[hx+s*92,hy-34],[hx+s*142+b,hy-6],[hx+s*146+b*1.6,hy+58],[hx+s*122+b*2,hy+104],[hx+s*104+b,hy+40]],HAIR);el(hx+s*98,hy-24,17,17,'#ff8fb1')}
 blob([[hx-112,hy-10],[hx-106,hy-84],[hx-46,hy-126],[hx+46,hy-126],[hx+106,hy-84],[hx+112,hy-10],[hx+86,hy+54],[hx-86,hy+54]],HAIR);
 c.save();c.translate(hx,hy);c.rotate((o.lean||0)*.2+(o.tilt||0));face({...o,bs:2.1},108,o.sick>0?mix('#ffd9b5','#e9dcd6',o.sick*.7):'#ffd9b5','#e0a077',HAIR);blob([[-96,-18],[-98,-74],[-40,-108],[44,-108],[98,-72],[96,-18],[66,-56],[34,-38],[4,-60],[-30,-38],[-64,-56]],HAIR);c.restore();
 arm(-1,o.hl||[x-64,y-130]);arm(1,o.hr||[x+64,y-130]);if(o.shoe){slipper(o.shoe[0],o.shoe[1],.62,YEL,o.shoe[2]||0);glow(o.shoe[0],o.shoe[1],130,'#ffe27a',.45)}c.restore()}

function oldPhyu(t,x,y,a,o){if(a<=.01)return;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(.8,.8);el(0,8,220,24,'rgba(6,4,20,.4)');blob([[-200,0],[-182,-120],[-98,-286],[0,-320],[98,-286],[182,-120],[200,0],[0,22]],lin(0,-320,0,0,[0,'#ffb3c8'],[.5,'#c56a92'],[1,'#7a3f68']));for(let i=0;i<9;i++)el(-110+(i%5)*55,-60-(i%3)*62,8,8,'rgba(255,230,238,.6)');
 gran({t:t*.6,x:0,y:-420,s:1,a:a,scary:0,bodyless:1,arms:[],...o});const h=o.h||[70,-110];limb([-84,-240],[-140,-150],[-80,-90],[-10,-96],54,28,'#e58fae');limb([88,-240],[142,-150],[h[0]+54,h[1]+20],h,54,28,'#e58fae');el(-6,-96,22,19,'#e5b690');el(h[0],h[1],22,19,'#e5b690');c.restore()}

const lapse=t=>clamp((t-T.lapse)/(T.place-T.lapse-.35));
const dayOf=t=>{const u=lapse(t);let d=u>0&&u<1?Math.pow(Math.max(0,Math.sin(u*Math.PI*5-.4)),1.2)*Math.min(1,(1-u)*5):0;return Math.max(d,ss(T.dawn,T.dawn+1.8,t)*(1-ss(T.night,T.night+1.3,t)))};
const age=t=>ss(T.lapse+.2,T.place-.5,t);
function skyBg(t,cx,cy,z){const d=dayOf(t),dw=t>T.dawn-.1?1:0;const A=mix('#0d1142',dw?'#7f86d8':'#5fb2ea',d),M=mix('#2f2f7c',dw?'#ffb38f':'#a9dcf2',d),Z=mix('#7a5597',dw?'#ffe2a0':'#fbeec4',d);c.fillStyle=lin(0,0,0,1920,[0,A],[.52,M],[.86,Z]);c.fillRect(0,0,1080,1920);
 for(let i=0;i<120;i++){const x=((h1(i)*1500-cx*.05)%1080+1080)%1080;el(x,h1(i+200)*1150-(cy-1100)*.06,1.3+2*h1(i+9),1.3+2*h1(i+9),`rgba(255,248,222,${(1-d)*(.25+.65*Math.abs(Math.sin(t*1.2+i)))})`)}
 const mx=540-(cx+520)*.16,my=600-(cy-1050)*.16+d*700,mr=lerp(128,190,ss(T.pan,T.near,t)*(1-ss(T.go,T.arr,t)))+70*ss(T.ret,T.walk+.6,t)*(1-ss(T.dawn,T.dawn+1,t));c.save();c.globalAlpha=Math.pow(1-d,2);glow(mx,my,mr*3.4,'#ffe9b8',.5*(1-d*.8));el(mx,my,mr,mr,'#fdf0c8');for(const[a,b,r]of[[-.3,-.2,.19],[.27,.25,.25],[.22,-.42,.1],[-.35,.35,.12]])el(mx+a*mr,my+b*mr,r*mr,r*mr*.9,'rgba(222,196,150,.42)');c.restore();
 if(d>0){const sx=t>T.dawn-.1?760:200+700*((lapse(t)*5)%2)/2,sy=t>T.dawn-.1?1120-260*ss(T.dawn,T.night,t):560;glow(sx,sy,520,'#fff0b8',.8*d);el(sx,sy,74,74,`rgba(255,250,220,${d})`)}
 for(let i=0;i<7;i++){const x=((i*330+t*(9+70*(lapse(t)>0&&lapse(t)<1?6:0))-cx*.1)%1900+1900)%1900-400,y=330+h1(i)*560-(cy-1100)*.1;for(let j=0;j<4;j++)el(x+j*62,y+Math.sin(j*2+i)*13,86,25,rgba(mix('#5b56a4','#ffffff',d*.8),.24))}
 const hill=(par,base,amp,col,sd)=>{c.beginPath();c.moveTo(0,1920);for(let x=0;x<=1080;x+=27){const u=(x+cx*par)/260;c.lineTo(x,base-(cy-1100)*par*1.3+ns(u,sd)*amp+ns(u*2.7,sd+3)*amp*.3)}c.lineTo(1080,1920);c.closePath();c.fillStyle=col;c.fill()};
 hill(.12,1180,90,mix('#3a357f','#9cc0cf',d*.8),3);hill(.24,1290,70,mix('#28275f','#6fa58c',d*.8),8)}
function palm(x,y,h,t,sd,col){ln([[x,y],[x+20,y-h*.5],[x+34+ns(t*.5,sd)*10,y-h]],22,col);const X=x+34+ns(t*.5,sd)*10,Y=y-h;for(let k=0;k<9;k++){const a=k*TAU/9+ns(t*.7,k+sd)*.12;limb([X,Y],[X+Math.cos(a)*70,Y+Math.sin(a)*40-50],[X+Math.cos(a)*130,Y+Math.sin(a)*60-30],[X+Math.cos(a)*185,Y+Math.sin(a)*70+50],24,3,col)}}
function padauk(x,y,s,bloom,t){c.save();c.translate(x,y);c.scale(s,s);limb([0,0],[-22,-150],[26,-280],[4,-430],84,44,'#4b3042');limb([4,-300],[60,-370],[110,-420],[150,-500],32,14,'#4b3042');limb([0,-330],[-60,-390],[-110,-430],[-150,-520],32,14,'#4b3042');
 const C=[[0,-560,170],[-150,-540,130],[150,-530,135],[-70,-660,130],[80,-665,135],[0,-740,105],[-215,-470,84],[220,-465,86]];C.forEach(([a,b,r],i)=>el(a+ns(t*.6,i)*8,b,r,r*.84,mix('#23494f','#2f5f55',h1(i))));C.forEach(([a,b,r],i)=>el(a-18+ns(t*.6,i)*8,b-24,r*.72,r*.56,mix('#33666a','#46836c',h1(i+3))));
 if(bloom>0)for(let i=0;i<190;i++){const q=C[i%8],a=h1(i)*TAU,r=Math.sqrt(h1(i+300))*q[2]*.96;if(h1(i+600)<bloom)el(q[0]+Math.cos(a)*r+ns(t*.6,i%8)*8,q[1]+Math.sin(a)*r*.84,8+7*h1(i+5),7+5*h1(i+6),['#ffcf2e','#ffe06a','#f7b51a'][i%3])}c.restore()}
function ground(t){c.fillStyle=lin(0,1400,0,2300,[0,'#66768a'],[.25,'#55607c'],[1,'#2a2a4e']);c.beginPath();c.moveTo(-2600,2400);for(let x=-2600;x<=2800;x+=70)c.lineTo(x,1432+ns(x/300,4)*16);c.lineTo(2800,2400);c.fill();
 blob([[-2600,1500],[-1000,1486],[300,1494],[1000,1500],[1300,1560],[700,1660],[-700,1650],[-2600,1660]],'#94879d');for(let i=0;i<60;i++)el(-2400+h1(i)*3500,1510+h1(i+70)*125,9+15*h1(i+3),4+4*h1(i+4),'rgba(60,50,86,.25)');
 for(let i=0;i<150;i++){const x=-2400+i*33+h1(i)*20,y=1452+h1(i+50)*22,g=ns(t*1.1+x*.01,2)*9;for(let k=-1;k<2;k++)ln([[x+k*6,y],[x+k*9+g*.4,y-18],[x+k*15+g,y-30-14*h1(i+k+9)]],5,'#3f5a6c')}}
function graveyard(t){for(let i=0;i<9;i++){const x=-1900+i*190,y=1470+(i%2)*14,h=100+h1(i)*90,k=(h1(i+5)-.5)*.16;c.save();c.translate(x,y);c.rotate(k);rr(-58,-26,116,30,6,'#67678f');if(i%3===1){blob([[-46,-24],[-40,-h*.6],[0,-h-50],[40,-h*.6],[46,-24]],'#8587ad');ln([[0,-h-46],[0,-h-86]],8,'#a5a6c6')}else{rr(-42,-h,84,h-20,[42,42,6,6],'#7f80a8');rr(-28,-h+20,56,h-60,[28,28,4,4],'rgba(50,48,90,.3)')}for(let j=0;j<3;j++)el(-30+j*28,-30-j*9,14,8,'rgba(86,130,110,.6)');c.restore()}
 const D=[-1560,1470];limb(D,[D[0]+30,1290],[D[0]-40,1130],[D[0]+20,930],70,26,'#342b52');for(const[a,b,x,y]of[[1190,1,150,900],[1120,-1,170,880],[1010,1,110,790],[1030,-1,120,840]])limb([D[0]-6,a],[D[0]+b*50,a-40],[D[0]+b*100,a-90],[D[0]+b*x,y],24,5,'#342b52');
 el(D[0]+76,972,20,28,'#241d40');el(D[0]+76,942,18,17,'#241d40');for(const s of[-1,1])el(D[0]+76+s*7,940,5,5*blink(t,1.7),'#ffdf6b')}
function house(t){const ag=age(t),w=mix('#a8744f','#8a6a62',ag);for(const x of[950,1250,1560,1860])rr(x,1180,30,330,6,'#543647');c.fillStyle='rgba(20,14,44,.45)';c.fillRect(960,PY,930,250);rr(990,640,890,PY-640,8,lin(0,640,0,PY,[0,w],[1,mix(w,'#3c2440',.35)]));for(let i=1;i<12;i++)ln([[990+i*74,650],[990+i*74,PY]],5,'rgba(60,30,40,.32)');for(let j=0;j<7;j++)ln([[990,700+j*80],[1880,700+j*80]],3,'rgba(255,220,170,.09)');
 const op=sp(t,[[0,0],[T.door,1],[T.gone+.2,0]],4,.8);c.save();rr(1062,752,236,PY-752,8,'#4b2c3a');rr(1076,766,208,PY-766,4,lin(0,766,0,PY,[0,'#ffcb73'],[1,'#e98f48']));c.beginPath();c.rect(1076,766,208,PY-766);c.clip();const dw=208*(1-op*.93);rr(1076+208-dw,766,dw,PY-766,2,'#7c4a3e');for(let i=1;i<4;i++)ln([[1284-dw+dw*i/4,766],[1284-dw+dw*i/4,PY]],4,'rgba(50,20,30,.5)');el(1284-dw+18,1010,9*(1-op),9,'#e0b052');c.restore();
 const lit=1-.85*ss(T.take,T.walk+.5,t);rr(1408,806,268,260,8,'#4b2c3a');rr(1422,820,240,232,4,mix('#2a2146','#ffc468',lit));if(t<T.out){const co=Math.max(0,Math.sin((t-E_('n04')+.6)*13))*ss(E_('n04')-.6,E_('n04')-.5,t)*(1-ss(E_('n04'),E_('n04')+.1,t));c.save();c.beginPath();c.rect(1422,820,240,232);c.clip();const X=1530+co*12,Y=966+co*10;el(X,Y,46,44,'#6a3040');for(const s of[-1,1])el(X+s*56,Y+16,14,25,'#6a3040');blob([[X-70,1070],[X-50,1008],[X+50,1008],[X+70,1070]],'#6a3040');c.restore()}ln([[1542,820],[1542,1052]],8,'#4b2c3a');ln([[1422,936],[1662,936]],8,'#4b2c3a');
 // thatch
 blob([[900,672],[960,560],[1190,330],[1430,290],[1690,330],[1920,560],[1990,672],[1430,700]],lin(0,290,0,700,[0,mix('#c39a5c','#93806e',ag)],[1,mix('#7c5440','#5d4a55',ag)]));for(let i=0;i<60;i++){const x=930+i*17.5,k=(x-1440)/540;ln([[1440+k*250,330+Math.abs(k)*60+(i%3)*50],[x,676+ns(i,3)*13]],4,'rgba(70,40,40,.25)')}
 rr(900,PY-6,1010,34,8,'#8a5a48');rr(900,PY+20,1010,16,6,'#573547');for(let i=0;i<3;i++){rr(800-i*0+i*34,PY+190-i*82,150,24,6,'#8a5a48');rr(806+i*34,PY+212-i*82,20,70,4,'#573547')}
 // water pots
 for(const[x,s]of[[1760,1],[1850,.8]]){blob([[x-50*s,PY-6],[x-62*s,PY-60*s],[x-34*s,PY-108*s],[x+34*s,PY-108*s],[x+62*s,PY-60*s],[x+50*s,PY-6]],'#b0603f');rr(x-38*s,PY-122*s,76*s,18*s,7,'#d08455')}}
const PAIRS=[['#4fae7c',.66,520],['#ef7f92',.44,640],['#8d6b57',.62,770],['#6d4a3c',1.35,960]];
function hopPath(t,t0,t1,x0,x1,n){const u=clamp((t-t0)/(t1-t0))*n,i=Math.min(n-1,Math.floor(u)),f=u-i,g=ss(.12,.88,f);return{x:lerp(x0,x1,(i+g)/n),h:Math.sin(Math.PI*clamp((f-.12)/.76))*70,sq:u>0&&u<n?Math.exp(-f*9)*1.3-.5*Math.sin(Math.PI*f):0,v:u>0&&u<n?Math.sign(x1-x0)*Math.sin(Math.PI*f)*1.3:0}}

function world(t){
 const g0=[700,1590];
 let cx=sp(t,[[0,720],[T.pan,-860],[T.go,150],[T.arr-.7,720],[T.foot,620],[T.shoes-1.0,700],[T.dad,660],[T.door-.2,1000],[T.offer,870],[T.still,700],[S_('n08')+1.5,740],[T.kneel,800],[T.leave,540],[S_('n09')+1.0,60],[S_('n09')+2.3,-430],[T.lapse-.1,820],[T.place-.6,900],[S_('g01')-.3,980],[T.ret,720],[T.walk,380],[T.dawn,880],[T.night,720]],2.7,1);
 let cy=sp(t,[[0,1470],[T.pan,960],[T.near,850],[T.go,930],[T.foot,870],[T.put-.3,910],[T.shoes-1.0,1425],[T.dad,960],[T.door-.2,940],[T.still,850],[S_('n08')+1.5,870],[T.kneel,950],[T.leave,890],[T.lapse-.1,880],[T.place-.6,1055],[S_('g01')-.3,960],[T.ret,940],[T.walk,900],[T.dawn,960],[T.night,1470]],2.7,1);
 let z=Math.exp(sp(t,[[0,.62],[1.2,.78],[T.pan,.02],[T.near,.26],[T.go,.0],[T.foot,.2],[T.shoes-1.0,.5],[T.dad,.28],[T.door-.2,.1],[T.offer,.22],[T.still,.5],[S_('n08')+1.5,.36],[T.kneel,.36],[T.leave,.04],[T.lapse-.1,-.08],[T.place-.6,.18],[S_('g01')-.3,.5],[T.ret,.06],[T.walk,-.02],[T.dawn,.02],[T.night,.62]],2.4,1));
 cx+=ns(t*.35,31)*8;cy+=ns(t*.3,32)*8;
 skyBg(t,cx,cy,z);const d=dayOf(t),ag=age(t);
 c.save();c.translate(540,960);c.scale(z,z);c.translate(-cx,-cy);
 palm(-420,1470,520,t,3,'#2c3560');palm(2080,1480,640,t,5,'#2c3560');palm(-2050,1470,560,t,7,'#2c3560');
 ground(t);graveyard(t);padauk(330,1474,lerp(.34,1.12,ag),ss(.45,1,ag),t);house(t);
 // family slippers
 const fam=1-ss(T.lapse+.2,T.lapse+1.2,t);if(fam>0){c.save();c.globalAlpha=fam;PAIRS.forEach(([col,s,x],i)=>{for(const k of[0,1]){if(k===1&&i<3&&t>SH[i]-.05){const u=t-SH[i];if(u<.42)continue;const q=clamp((u-.42)/.6);const dx=[-230,260,-330][i]*q,dy=-Math.sin(q*Math.PI)*250;slipper(x+70*s+dx,1575+dy+q*20,s,col,q*[-7,8,-9][i]);continue}if(k===1&&i===3&&t>T.dad){if(t<T.kick)continue;const q=clamp((t-T.kick)/.75);if(q<1)slipper(700+q*760,1500-Math.sin(q*Math.PI*.8)*820,s,col,q*11);continue}slipper(x+k*90*s-10,1575+k*14,s,col,.06*(k?1:-1))}});c.restore()}
 // ---------- LIGHT
 const nt=1-d*.94;c.save();c.globalCompositeOperation='multiply';c.fillStyle=mix('#ffffff','#9296dc',nt);c.fillRect(-3200,-1600,7000,4400);c.restore();
 const dl=sp(t,[[0,0],[T.door,1],[T.gone+.2,0]],3,1),lit=(1-.85*ss(T.take,T.walk+.5,t))*(1-d);
 glow(1542,936,430,'#ffb455',.5*lit);if(dl>.01){c.save();c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(1076,766);c.lineTo(1284,766);c.lineTo(1130,PY+20);c.lineTo(880,1680);c.lineTo(420,1680);c.lineTo(960,PY);c.closePath();c.fillStyle=lin(1180,900,560,1650,[0,`rgba(255,180,90,${.36*dl})`],[1,'rgba(255,180,90,0)']);c.fill();c.restore();glow(1180,1000,560,'#ffb455',.42*dl)}
 const fin=ss(T.night+.75,T.night+1.6,t),YS=[790,1560];const sg=Math.max(1-ss(T.pan+.6,T.pan+1.4,t),fin);glow(g0[0]+20,g0[1]-10,330,'#ffe27a',.5*sg);if(t>T.place-.3&&t<T.take)glow(YS[0],YS[1]-10,280,'#ffe27a',.5*ss(T.place-.3,T.place+.4,t)*(1-ss(T.take-.6,T.take,t)));
 // falling padauk flowers
 const pf=ss(T.place-1.4,T.place,t);if(pf>0)for(let i=0;i<70;i++){const u=((t*.13*(1+h1(i)*.5)+h1(i+20))%1),x=-100+h1(i+40)*1500+Math.sin(t*1.1+i)*46-u*130,y=700+u*900;petal(x,y,.9+.5*h1(i),t*1.6+i,pf*Math.sin(u*Math.PI)*.95,['#ffd544','#ffe58c','#f7b51a'][i%3])}

 // fireflies + fog
 for(let i=0;i<44;i++){const x=-1900+h1(i)*3700+ns(t*.22,i)*150,y=1000+h1(i+30)*480+ns(t*.27,i+60)*90,a=Math.pow(.5+.5*Math.sin(t*1.8+i*2.3),2)*(1-d);glow(x,y,26,'#e6ff8a',.8*a);el(x,y,3.4,3.4,`rgba(250,255,200,${a})`)}
 // girl on the porch
 const vg=talk('phyu',t),gA=ss(T.out-.5,T.out-.1,t)*(1-ss(T.lapse+.1,T.lapse+.7,t));const gx=sp(t,[[0,1180],[T.out-.2,985],[T.offer,945]],4,.9);
 const of=sp(t,[[0,0],[T.offer,1],[T.fold+.2,.25]],6,.6),hug=sp(t,[[0,0],[T.fold,1]],5,.7),wave=ss(T.leave+.6,T.leave+1,t);
 const sh=[lerp(gx-52,gx-128,of)+hug*18,lerp(PY-128,PY-190,of),-.25+of*.2];
 if(gA>0)girl({t,x:gx,y:PY,a:gA,sick:1-.6*ss(T.fold,T.leave,t),look:sp(t,[[0,-.6],[T.leave+.4,-1]],6,.8),lookY:sp(t,[[0,-.4],[T.kneel,.35],[T.leave,-.1]],6,.8),eye:sp(t,[[0,.85],[T.kneel+.2,1.1],[T.leave+.5,.95]],8,.6),open:vg*.9,smile:sp(t,[[0,.3],[T.offer,.7],[T.still,.2],[T.leave+.4,.8]],5,.8),brow:-.5,lean:-.08-of*.12,hl:[sh[0]+6,sh[1]+16],hr:wave>.01?[lerp(gx+64,gx+96,wave),lerp(PY-130,PY-300+Math.sin(t*7)*18,wave)]:[lerp(gx+60,sh[0]+38,Math.max(of*.8,hug)),lerp(PY-130,sh[1]+20,Math.max(of*.8,hug))],shoe:sh,v:0});
 // grandma Phyu
 const oA=ss(T.place-1.5,T.place-.7,t)*(1-ss(T.dawn,T.dawn+1.1,t)),slp=ss(T.take-.6,T.take,t),pl=sp(t,[[0,0],[T.place-.6,1],[T.place+.25,0]],5,.8),ox=1010;
 oldPhyu(t,ox,PY,oA,{look:lerp(-.7,-.2,slp),lookY:.5-.3*slp+pl*.5,open:talk('gran',t)*.9,smile:lerp(.45,.9,slp),eye:.85,brow:-.4,lean:0,h:[lerp(70,-250,pl),lerp(-110,40,pl)]});
 // the slipper
 if(t<T.pan+1.6)slipper(g0[0]+20,g0[1],1.15,YEL,Math.sin(t*9)*.10*Math.exp(-Math.abs(t-.45)*2.2)+.04*Math.sin(t*3)*Math.exp(-t));
 if(t>T.place-.95&&t<=T.take&&oA>0){const k=ss(T.place-.7,T.place+.05,t),q=ss(T.take-.6,T.take,t);slipper(lerp(lerp(ox-190,YS[0],k),624,q),lerp(lerp(PY-10,YS[1],k),GY+4,q)-Math.sin(k*Math.PI)*70-Math.sin(q*Math.PI)*60,lerp(lerp(.7,1,k),.72,q),YEL,(1-k)*.4)}
 if(fin>0){c.save();c.globalAlpha=fin;slipper(g0[0]+20,g0[1],1.15,YEL,t>DUR-1?Math.sin((t-DUR+1)*14)*.09*Math.exp(-(t-DUR+1)*2.4):0);c.restore()}
 // child's hand reaching in the hook
 const hk=sp(t,[[0,0],[.5,.6],[lerp(S_('n01'),E_('n01'),.45),.97],[lerp(S_('n01'),E_('n01'),.7),-.3]],5,.6);if(t<T.pan+.6&&hk>-.25){const X=lerp(1190,850,hk),Y=lerp(1400,1555,hk);limb([1330,1330],[1230,1380],[X+130,Y-60],[X+16,Y-6],72,44,'#eebb93');hand(X,Y,Math.PI-.3,.95,.2+.2*Math.sin(t*4),'#eebb93')}

 // ---------- MA PHAE WAH
 const vm=talk('maph',t),L=hopPath(t,T.leave+.2,T.gone,640,-900,7),inR=t>T.ret-.2;let mx,h=0,sq=0,v=0;
 if(inR){mx=t<T.walk?lerp(60,560,ss(T.ret-.2,T.take-.05,t)):lerp(560,-560,Math.pow(clamp((t-T.walk)/3.2),1.35));v=t<T.take?.8*Math.sin(Math.PI*clamp((t-T.ret+.2)/1.5)):-.7*ss(T.walk,T.walk+.6,t)}
 else if(t>T.leave){mx=L.x;h=L.h;sq=L.sq;v=L.v}
 else{mx=sp(t,[[0,-1300],[T.pan+.3,-1010],[T.near+.6,-800],[T.go+.1,150],[T.arr-1.1,640]],2.0,1);v=clamp((mx-sp(t-.05,[[0,-1300],[T.pan+.3,-1010],[T.near+.6,-800],[T.go+.1,150],[T.arr-1.1,640]],2.0,1))/14,-1.5,1.5);h=Math.abs(Math.sin(t*3.2))*16*Math.min(1,Math.abs(v)*2)}
 SH.forEach((s,i)=>{h+=Math.max(0,Math.sin(clamp((t-s+.3)/.3)*Math.PI))*36});
 const mA=(inR?ss(T.ret-.2,T.ret+.4,t)*(1-ss(T.dawn-.1,T.dawn+.9,t)):t>T.leave?1-ss(T.gone-.5,T.gone,t):1),dz=ss(T.dad+.35,T.dad+.7,t)*(1-ss(T.kick+.15,T.kick+.4,t));
 const K=sp(t,[[0,0],[T.kneel,1],[T.leave-.15,0]],5,.75),kn=clamp(K),cr=ss(S_('n08')+.8,S_('n08')+1.8,t);
 let foot=null,wear=null;if(t>T.foot&&t<T.door){const X=mx+74,Y=GY-78+Math.sin(t*5)*4;foot=[X,Y];SH.forEach((s,i)=>{const q=ss(s-.28,s-.02,t)*(1-ss(s+.12,s+.36,t));const tx=PAIRS[i][2]+70*PAIRS[i][1];foot=[lerp(foot[0],tx,q),lerp(foot[1],1560,q)];if(t>=s-.05&&t<s+.42)wear=[PAIRS[i][0],PAIRS[i][1]]});const q=ss(T.dad-.3,T.dad,t);foot=[lerp(foot[0],mx+120,q*(1-ss(T.kick,T.kick+.4,t))),lerp(foot[1],GY-120+Math.sin(t*8)*12,q*(1-ss(T.kick,T.kick+.4,t)))];if(t>=T.dad&&t<T.kick)wear=[PAIRS[3][0],PAIRS[3][1]]}
 const pd=t0=>sp(t,[[0,0],[t0,120],[t0+.38,0]],15,.24),cof=inR?null:{dy:pd(T.put)+pd(T.put+.8)-kn*0,rot:.03*Math.sin(t*2.1)+v*.03+(pd(T.put)+pd(T.put+.8))*.0012+dz*.09*Math.sin(t*5),bow:ss(S_('n08')+.9,S_('n08')+1.5,t),dx:-kn*40};
 const hf=ss(T.kneel+.3,T.fold+.2,t)*(1-ss(T.leave-.4,T.leave,t)),byY=GY+kn*225,reach=ss(T.ret+.9,T.take,t);
 const gsA=ss(T.take-.55,T.take+.1,t)*(1-ss(T.dawn-.1,T.dawn+.9,t)),gsx=t<T.walk?lerp(1000,745,ss(T.take-.4,T.walk-.1,t)):mx+185,gsy=lerp(PY,GY,ss(T.take-.2,T.walk-.2,t)),skip=t>T.walk?Math.abs(Math.sin(t*5.2))*34:0;
 const hr=hf>0?[lerp(mx+118,sh[0]-26,hf),lerp(byY-370,sh[1]+34,hf)]:inR?[lerp(mx+118,t<T.walk?mx+150:mx+112,reach),lerp(byY-370,t<T.walk-.2?GY-330:GY-200-skip*.5,reach)]:null;
 c.save();if(dz>0){c.translate(mx,GY);c.rotate(Math.sin(t*5)*.07*dz);c.translate(-mx,-GY)}
 maph({t,x:mx,y:GY,a:mA,hop:h,sq,v,kneel:kn,foot,wear,both:t>T.take,coffin:cof,dizzy:dz,scary:ss(T.pan,T.near,t)*(1-ss(T.arr,T.foot,t))*.9,hr,ha:[Math.PI-.5,hf>.3?-.35:.5],
  look:sp(t,[[0,.4],[T.near,0],[T.go,.8],[T.foot,.5],[T.shoes-.3,.1],[T.door,1],[T.leave,-.6],[T.ret-.3,1],[T.walk,.7]],7,.8),lookY:sp(t,[[0,0],[T.foot,1],[S_('w01')+.7,.2],[T.shoes-.3,1],[T.dad,.8],[T.kick,0],[T.door,-.1],[T.leave,0],[T.ret,.4]],7,.8),
  eye:sp(t,[[0,.75],[T.foot,1.45],[S_('n05'),1],[T.door,1.4],[T.still,1.15],[S_('n08')+1.4,.9],[T.leave,.85],[T.ret,1]],9,.55),happy:0,brow:sp(t,[[0,.5],[T.foot,-.6],[S_('n05'),.5],[T.shoes,0],[T.door,-.5],[T.still,-1],[T.ret,-.3]],7,.7),
  open:Math.max(vm*.95,ss(T.foot,T.foot+.15,t)*(1-ss(S_('w01')-.1,S_('w01'),t))*.55,dz*.35),smile:sp(t,[[0,-.2],[T.near,.4],[T.foot,-.6],[T.still,-.8],[S_('w04')+.6,.3],[T.ret-.2,.8]],5,.8),tears:cr*(1-ss(T.gone-1,T.gone,t))+.5*ss(T.ret,T.ret+.5,t),lean:sp(t,[[0,.05],[T.foot,.1],[S_('n05'),0],[T.shoes-.2,.14],[T.dad,-.12],[T.door,.05],[T.kneel,.22],[T.leave,0],[T.ret+.4,.12],[T.walk,-.05]],5,.6),tilt:sp(t,[[0,0],[T.near,.16],[T.go,0]],3,.6)});c.restore();
 // little spirit walks off with her friend
 if(gsA>0){c.save();glow(gsx,gsy-220,340,'#ffe7a0',.5*gsA);girl({t,x:gsx,y:gsy,a:gsA*.95,hop:skip,look:-.8,lookY:-.6,eye:1,smile:1,brow:-.2,v:t>T.walk?-.6:0,hl:[t<T.walk?lerp(gsx-64,mx+160,reach):mx+122,t<T.walk-.2?gsy-190:GY-196-skip*.5]});c.restore()}
 // stink
 if(dz>0&&t<T.kick+.1)for(let i=0;i<4;i++){const u=(t*.8+i/4)%1,x=mx+90+i*34;limb([x,GY-130-u*60],[x+36,GY-200-u*60],[x-30,GY-260-u*80],[x+16,GY-330-u*110],11,4,`rgba(150,225,90,${.75*dz*Math.sin(u*Math.PI)})`,3,t)}
 for(let i=0;i<15;i++){const x=((i*330+t*26)%4600)-2500,y=1480+h1(i)*120,r=300+h1(i+4)*180;c.save();c.translate(x,y);c.scale(1,.24);c.fillStyle=rad(0,0,r,[0,`rgba(190,200,255,${(x<100?.30:.13)*(1-d*.7)})`],[1,'rgba(190,200,255,0)']);c.fillRect(-r,-r,2*r,2*r);c.restore()}
 c.restore()}

window.draw=function(cv,t){setCtx(cv);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';world(t);
 finish(t);captions(t,LN);c.save();c.globalAlpha=.6;c.font='700 30px Pd';c.fillStyle='#fff3dc';c.textAlign='center';c.shadowColor='#0a0820';c.shadowBlur=8;c.fillText('သရဲလေး ငိုတယ်',540,212);c.restore()};
