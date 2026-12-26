// EP001 — Have You Eaten Yet?  window.LINES = script lines with s/e timings + env (loudness) from the recorded voice
const LN=window.LINES, B=Object.fromEntries(LN.map(l=>[l.id,l])), S_=id=>B[id].s, E_=id=>B[id].e;
const talk=(v,t)=>{for(const l of LN)if(l.v===v&&t>=l.s&&t<=l.e){const k=(t-l.s)*30,i=Math.floor(k);return clamp(lerp(l.env[i]||0,l.env[i+1]||0,k-i))}return 0};
const DUR=E_('n14')+B.n14.gap;
const K0=[.12,.46,.80], K1=[.35,.72,1.09].map(x=>E_('n04')+x), KEND=DUR-.02;
const T={dive:E_('n02')+.12, sky:E_('n02')+1.5, room:E_('n02')+3.95, pan:E_('n04')+1.15, arm:S_('n05')+.55, grab:S_('n06')+.35, fling:S_('n06')+1.15,
  pop:E_('n06')+.12, kit:S_('n07')-.1, serve:E_('n07')+.15, bite:E_('n08')-.35, know:S_('n09'), turn:S_('b03')-.45, phone:S_('n10')+.7, mem:S_('n10')+1.7, back:E_('g04')+.55, hug:S_('b04')+.4,
  gone:S_('n12')+.75, night:S_('n13')-.75, end:DUR-1.7};
window.SFX=[...K0.map(t=>[t,'knock']),...K1.map(t=>[t,'knock']),[S_('g01')-.35,'creak'],[T.dive,'whoosh'],[T.sky+1.0,'whoosh2'],[E_('n04')+.2,'flicker'],[S_('g02')-.3,'creak'],[T.arm,'slither'],
  [T.grab,'thud'],[T.fling,'whoosh'],[T.fling+.62,'clatter'],[T.pop,'pop'],[T.kit+.35,'sizzle'],[S_('n07')+1.2,'salt'],[S_('n07')+2.0,'salt'],[T.serve+.25,'clink'],[S_('b02')-.25,'boing'],[T.turn,'swell'],
  [T.phone,'whoosh2'],[S_('n10')+.25,'buzz'],[S_('n10')+.95,'buzz'],[T.back,'whoosh2'],[T.gone,'chime'],[T.gone+1.1,'chime'],[T.night,'wind']];
window.CUES={dread:[[0,1],[T.sky,.25],[E_('n04'),1],[T.grab,.8],[T.fling,0]],silly:[[T.fling+.3,1],[E_('b02')+.3,0]],sad:[[T.know,.55],[T.turn,.9],[T.mem,1],[DUR-1.8,.35]],end:DUR};
window.DUR=DUR;
const FL=1290, SEAT=1500, BX=1130, TBL=1390;

function sky(x,y,w,h){c.fillStyle=lin(0,y,0,y+h,[0,'#141a4a'],[.55,'#34357c'],[1,'#8a5a93']);c.fillRect(x,y,w,h)}
function door(t){const x=90,w=420,y=470,h=FL-y;
  const op=sp(t,[[0,0],[S_('g01')-.35,.17],[T.dive-.15,0],[S_('g02')-.3,.13],[E_('g02')+.3,0],[T.night+.2,0]],5,.7);
  let j=0;for(const k of[...K0,...K1,KEND])if(t>k)j+=Math.exp(-(t-k)*13)*Math.sin((t-k)*75)*8;
  c.save();c.translate(j,0);rr(x-34,y-34,w+68,h+34,[18,18,0,0],'#3a2238');
  c.fillStyle='#050914';c.fillRect(x,y,w,h);
  const g=Math.max(ss(S_('g01')-.3,S_('g01'),t)*(1-ss(T.dive-.2,T.dive,t)),ss(S_('g02')-.3,S_('g02'),t)*(1-ss(E_('g02')+.1,E_('g02')+.5,t)));
  c.fillStyle=lin(x+w-150,0,x+w,0,[0,'rgba(60,190,180,0)'],[1,`rgba(70,190,185,${.3*g})`]);c.fillRect(x,y,w,h);
  // the thing in the gap
  if(g>0){const ey=y+290+Math.sin(t*1.4)*6,ex=x+w-34;c.save();c.globalAlpha=g;for(let i=0;i<6;i++)ln([[ex-34+i*13,y+140],[ex-40+i*14+ns(t,i)*9,ey+80],[ex-36+i*12+ns(t*.9,i+3)*15,ey+300]],6,'rgba(200,240,235,.28)');el(ex-6,ey,28,33,'#02080e');c.restore();}
  // leaf (hinged left)
  const lw=w*(1-op*1.05),sk=op*46;c.beginPath();c.moveTo(x,y);c.lineTo(x+lw,y+sk);c.lineTo(x+lw,y+h+sk*.25);c.lineTo(x,y+h);c.closePath();c.fillStyle=lin(x,0,x+lw,0,[0,'#6d3b3f'],[.6,'#84494a'],[1,'#5a2e3b']);c.fill();
  c.save();c.clip();for(let i=1;i<5;i++)ln([[x+lw*i/5,y],[x+lw*i/5,y+h+40]],4,'rgba(45,18,34,.6)');
  for(const[a,b]of[[.1,.42],[.52,.9]]){c.strokeStyle='rgba(38,14,30,.65)';c.lineWidth=9;c.beginPath();c.roundRect(x+lw*.13,y+h*a,lw*.74,h*(b-a),14);c.stroke();ln([[x+lw*.15,y+h*b+8],[x+lw*.86,y+h*b+8]],4,'rgba(255,190,150,.18)')}
  c.restore();
  if(g>0){const ey=y+290+Math.sin(t*1.4)*6,ex=x+w-34;const b=blink(t,2.2);el(ex-8,ey,12,13*b,'#f2fff9');glow(ex-8,ey,170,'#8ffff0',.95*g*b);
    for(let i=0;i<4;i++){const fy=y+430+i*25,q=step(t-S_('g01')-.15-i*.07,9,.6)*(t<T.dive+1?1:step(t-S_('g02')-i*.07,9,.6));ln([[x+lw+16,fy],[x+lw-14*q,fy-7],[x+lw-44*q,fy+5]],15,rgba('#bfe9e2',g))}}
  // knob + keyhole
  const kx=x+lw-50,ky=y+h*.5;el(kx,ky,21,21,'#d9a441');el(kx-6,ky-6,7,7,'#ffe9ad');rr(kx-13,ky+34,26,48,12,'#c08f3b');el(kx,ky+52,7,7,'#07060f');rr(kx-3,ky+53,6,18,2,'#07060f');
  c.restore();return{kx,ky:ky+52}}

function skyline(t,k){ // city; k 0..1 = travel from moon to window
  c.fillStyle=lin(0,0,0,1920,[0,'#0b1038'],[.5,'#2a2a6c'],[.82,'#7b4f8e'],[1,'#c07a86']);c.fillRect(0,0,1080,1920);
  for(let i=0;i<90;i++){const a=.3+.6*Math.abs(Math.sin(t*1.3+i));el(h1(i)*1080,h1(i+200)*1300-k*300,1.4+2.2*h1(i+9),1.4+2.2*h1(i+9),`rgba(255,247,220,${a*.8})`)}}
function cityScene(t){const u=t-T.sky, z0=Math.exp(lerp(2.45,0,ss(0,1.25,u))), dn=ss(.55,2.0,u), z=Math.exp(lerp(0,2.75,ss(1.25,2.55,u)));
  skyline(t,dn);
  c.save();c.translate(540,660-dn*420);c.scale(z0,z0);glow(0,0,520,'#ffe9b8',.5);el(0,0,152,152,'#fdf0c8');el(-46,-30,28,24,'rgba(222,196,150,.5)');el(40,38,38,32,'rgba(222,196,150,.4)');el(34,-62,17,15,'rgba(222,196,150,.4)');c.restore();
  const win=[560,1080+(1-dn)*900]; c.save();c.translate(win[0],win[1]);c.scale(z,z);c.translate(-win[0],-win[1]);c.translate(lerp(0,-20,ss(1.25,2.5,u)),0);
  const lay=(oy,col,sd,par,mh)=>{for(let i=0;i<11;i++){const w=120+h1(i+sd)*70,x=-120+i*122,h=mh*(.55+h1(i+sd+3)*.7),y=1920-h+(1-dn)*par+oy;rr(x,y,w,2400,6,col);if(h1(i+sd+7)>.55)rr(x+22,y-46,42,48,5,col);ln([[x+w*.7,y],[x+w*.7,y-60]],3,col);
    for(let r=0;r<9;r++)for(let q=0;q<3;q++)if(h1(i*31+r*7+q+sd)>.7)rr(x+16+q*36,y+30+r*58,18,26,3,`rgba(255,205,130,${.28+.25*h1(r+q+i)})`)}};
  lay(0,'#3f3577',1,500,900);lay(80,'#2a2560',5,700,820);
  for(let i=0;i<4;i++){const px=[-10,1010,890,160][i],py=1560+(i%2)*90+(1-dn)*900;ln([[px,py+500],[px+18,py+200],[px+8+ns(t*.6,i)*8,py]],15,'#17143f');for(let k=0;k<8;k++){const a=k*TAU/8+ns(t*.7,k+i)*.12;ln([[px+8,py],[px+8+Math.cos(a)*75,py+Math.sin(a)*42-32],[px+8+Math.cos(a)*130,py+Math.sin(a)*60+26]],11,'#17143f')}}
  // hero building
  const by=820+(1-dn)*900;rr(300,by,520,3000,8,lin(300,0,820,0,[0,'#40315f'],[1,'#2b2148']));rr(280,by-22,560,34,8,'#523f74');rr(350,by-100,90,80,8,'#362a58');
  for(let r=0;r<7;r++)for(let q=0;q<3;q++){const x=350+q*150,y=by+110+r*210,me=r===0&&q===1;if(me)continue;rr(x,y,120,140,6,'#1a1538');rr(x-10,y+140,140,12,4,'#5a467c');if((r+q)%2)for(let l=0;l<4;l++)ln([[x+18+l*28,y+150],[x+18+l*28+ns(t+l,r)*5,y+190]],15,['#7a5a8f','#4f6d94','#9a5b74','#58567f'][l])}
  const wx=win[0],wy=win[1];rr(wx-60,wy-150+0,120,150,6,'#ffc772');glow(wx,wy-75,330,'#ffb65c',.6);rr(wx-60,wy-150,120,150,6,lin(0,wy-150,0,wy,[0,'#ffdf9c'],[1,'#f39a4d']));
  if(z<6){el(wx-6,wy-38,17,19,'#5a2b3b');blob([[wx-34,wy],[wx-26,wy-18],[wx+14,wy-18],[wx+22,wy]],'#5a2b3b');}ln([[wx,wy-150],[wx,wy-110]],2.5,'#7a3b3b');rr(wx-70,wy,140,12,4,'#6a5290');
  c.restore();
  const f=ss(1.75,2.42,u);if(f>0){c.fillStyle=`rgba(247,172,92,${f})`;c.fillRect(0,0,1080,1920)}}

function tiffin(x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);for(let i=0;i<3;i++){rr(-46,-40-i*38,92,37,8,lin(-46,0,46,0,[0,'#9db7c9'],[.35,'#eef7fb'],[1,'#7189a3']));ln([[-44,-8-i*38],[44,-8-i*38]],3,'rgba(50,60,90,.4)')}rr(-48,-128,96,14,7,'#c6d8e3');ln([[-52,-6],[-60,-150],[60,-150],[52,-6]],7,'#7d95ab');c.restore()}
function plate(x,y,food,t,s=1){c.save();c.translate(x,y);c.scale(s,s);el(0,12,100,20,'rgba(10,5,25,.35)');el(0,0,98,26,'#d8e4ee');el(0,-4,82,19,'#f8fbff');if(food>0){c.save();c.translate(0,-6);c.scale(food,food);blob([[-58,2],[-46,-30],[0,-52],[46,-30],[58,2],[0,12]],'#fffaf0');blob([[8,-30],[40,-34],[62,-8],[42,8],[10,0]],'#a63d2a');el(36,-18,11,7,'#e0713c');el(20,-10,7,5,'#5f8f3b');c.restore()}c.restore()}
function noodles(x,y,rot,t,hang){c.save();c.translate(x,y);c.rotate(rot);if(hang)for(let i=0;i<5;i++)ln([[-12+i*7,-26],[-16+i*8+ns(t*3,i)*4,-60],[-6+i*4,-hang]],5,'#ffd98c');blob([[-62,-28],[62,-28],[46,26],[24,40],[-24,40],[-46,26]],lin(-60,0,60,0,[0,'#e8574d'],[1,'#a32f45']));el(0,-28,62,15,'#ffe3a8');for(let i=0;i<6;i++)ln([[-46+i*17,-28],[-36+i*16,-36],[-26+i*16,-27]],5,'#f2bd5f');ln([[-50,-4],[0,6],[50,-4]],5,'#ffd9a0');c.restore()}

function lampPos(t){const a=Math.sin(t*1.25)*.05+sp(t,[[0,0],[E_('n04')+.2,.12],[E_('n04')+.4,0],[T.pop,-.22],[T.pop+.2,0],[T.fling+.2,.1],[T.fling+.35,0]],3.1,.08);return[1240+Math.sin(a)*330,180+Math.cos(a)*330,a]}
function lampOn(t){let v=sp(t,[[0,.42],[T.dive+.5,1],[T.arm,.62],[T.fling,.85],[T.kit,1],[T.know,.92],[T.mem,.85],[T.gone,.75],[T.night,.40]],3.2,1);const f=E_('n04')+.2;if(t>f&&t<T.fling)v*=1-.55*Math.max(0,ns(t*11,2))*(t<f+1?1.5:.6);return clamp(v,0,1.1)}

function room(t){
  // wall + floor
  c.fillStyle=lin(0,0,0,FL,[0,'#5c5b86'],[.7,'#8d749b'],[1,'#a37f97']);c.fillRect(-700,-400,4200,FL+400);
  for(let i=0;i<26;i++){c.fillStyle=`rgba(255,235,230,${.025+.03*h1(i)})`;c.fillRect(-700+i*160,-400,80,FL+400)}
  for(let i=0;i<16;i++)blob([0,1,2,3,4,5].map(k=>{const a=k*TAU/6,r=30+60*h1(i*7+k);return[-300+i*215+Math.cos(a)*r*1.3,h1(i+70)*1000+Math.sin(a)*r]}),'rgba(60,40,80,.07)');
  c.fillStyle=lin(0,FL,0,2300,[0,'#8a5a5c'],[.4,'#6b4052'],[1,'#2d1a38']);c.fillRect(-700,FL,4200,1500);for(let i=0;i<8;i++)ln([[-700,FL+30+i*i*13+i*24],[3500,FL+30+i*i*13+i*24]],3,'rgba(40,16,40,.4)');for(let i=0;i<30;i++){const r=i%7;ln([[-600+i*140,FL+30+r*r*13+r*24],[-600+i*140-14,FL+30+(r+1)*(r+1)*13+(r+1)*24]],3,'rgba(40,16,40,.35)')}
  c.fillStyle='#57385a';c.fillRect(-700,FL-26,4200,30);
  const d=door(t);
  // calendar + framed photo of grandma (seeded early)
  rr(640,560,150,200,8,'#f3e6cd');rr(640,560,150,46,[8,8,0,0],'#c2464d');for(let r=0;r<5;r++)for(let q=0;q<5;q++)el(664+q*25,632+r*25,5,5,r===2&&q===3?'#c2464d':'#9a8a92');
  c.save();c.translate(1660,610);c.rotate(.02+ns(t*.4,1)*.008+sp(t,[[0,0],[T.pop,.1],[T.pop+.2,0]],8,.18));rr(-84,-104,168,208,10,'#7a4a33');rr(-68,-88,136,176,4,'#e9d6b4');el(0,-34,16,14,'#efeaf0');el(0,-2,38,40,'#efeaf0');el(0,6,31,34,'#dba783');el(-14,16,8,7,'#fbe7a6');el(14,16,8,7,'#fbe7a6');ln([[-15,3],[-10,-1],[-5,3]],3,'#4b2c3a');ln([[5,3],[10,-1],[15,3]],3,'#4b2c3a');ln([[-9,22],[0,28],[9,22]],3,'#8a4a50');blob([[-44,88],[-34,50],[34,50],[44,88]],'#c58d9a');c.restore();
  // window
  c.save();c.beginPath();c.roundRect(960,520,480,440,12);c.clip();sky(960,520,480,440);for(let i=0;i<26;i++)el(960+h1(i)*480,520+h1(i+40)*300,1.5+h1(i),1.5+h1(i),`rgba(255,250,225,${.3+.5*Math.abs(Math.sin(t+i))})`);glow(1335,620,190,'#ffeec0',.55);el(1335,620,46,46,'#fdf0c8');for(let i=0;i<8;i++){const h=60+h1(i+4)*130;c.fillStyle='#2a2560';c.fillRect(960+i*64,960-h,60,h);if(i%2)rr(980+i*64,985-h,12,16,2,'#ffca80')}c.restore();
  c.strokeStyle='#6d4358';c.lineWidth=22;c.beginPath();c.roundRect(960,520,480,440,12);c.stroke();rr(935,955,530,26,8,'#7d4e60');
  for(const s of[-1,1]){const cx=1200+s*262,bl=sp(t,[[0,0],[T.fling+.45,1],[T.fling+.7,0],[T.gone+.5,.8],[T.night,.1]],3,.4)*70;blob([[cx-46,490],[cx+46,490],[cx+40-s*bl*.4+ns(t*.8,s+3)*10,760],[cx+46-s*bl+ns(t*.7,s+6)*16,1010],[cx-46-s*bl+ns(t*.7,s+6)*16,1010],[cx-40-s*bl*.4,760]],lin(0,490,0,1010,[0,'#d98b6a'],[1,'#a4526b']))}
  rr(890,476,620,18,9,'#57385a');
  // kitchen
  c.fillStyle='#4c7f86';c.fillRect(1850,440,1100,FL-440);for(let r=0;r<11;r++)for(let q=0;q<14;q++)if((r+q)%2)rr(1852+q*79,442+r*78,75,74,6,'rgba(170,225,215,.17)');
  rr(1900,585,880,20,6,'#6b4433');for(let i=0;i<7;i++){const x=1945+i*118,h=70+h1(i+3)*38;rr(x,585-h,72,h,12,['#e0a34a','#b14b47','#7fa86a','#e9d9b8','#8a5a8f','#d47a4a','#6d9ab0'][i]);rr(x+6,575-h,60,14,5,'#4e3145');rr(x+12,585-h*.62,48,24,4,'#fff3dc')}
  for(let i=0;i<4;i++){const x=2010+i*170,a=ns(t*.9,i)*.05+sp(t,[[0,0],[T.kit+.5,.3],[T.kit+.8,0]],6,.12);c.save();c.translate(x,606);c.rotate(a);ln([[0,0],[0,86]],6,'#cfd8e2');el(0,104,24,20,'#a8b6c6');c.restore()}
  rr(1880,1150,980,300,10,'#6a4050');rr(1860,1126,1020,36,8,'#a87860');for(let i=0;i<4;i++){rr(1905+i*240,1190,205,220,8,'#7d5060');el(2085+i*240,1300,8,8,'#e8bd72')}
  return d}

function table(t){el(TBL,1622,235,34,'rgba(10,6,28,.4)');for(const s of[-1,1])ln([[TBL+s*130,1530],[TBL+s*155,1616]],24,'#5b3036');el(TBL,1532,215,46,'#6e3a3c');el(TBL,1518,215,46,'#a5604c');el(TBL-20,1512,160,28,'rgba(255,200,140,.13)')}
function phoneObj(x,y,t){const b=[S_('n10')+.25,S_('n10')+.95].reduce((a,k)=>a+(t>k&&t<k+.5?1:0),0),j=b*Math.sin(t*160)*3;const on=ss(S_('n10')+.1,S_('n10')+.4,t);c.save();c.translate(x+j,y);c.transform(1,0,-.32,.42,0,0);rr(-52,-88,104,176,16,'#15121f');rr(-45,-80,90,160,11,on>0?mix('#1c1a2c','#bfe6ff',on):'#1c1a2c');if(on>0){c.globalAlpha=on;c.fillStyle='#c2313c';c.font='700 46px "DejaVu Sans"';c.textAlign='center';c.fillText('17',0,2);c.fillStyle='#32466b';c.font='700 19px Pd';c.fillText('အဘွား',0,36)}c.restore();glow(x,y,240,'#a8dcff',.55*on)}

function kitchenStuff(t,armPts){const u=t-T.kit,f=ss(.25,.7,u)*(1-ss(T.serve-.2,T.serve+.2,t));
  rr(2090,1088,240,42,8,'#3d3a52');if(f>0){for(let i=0;i<7;i++){const h=(26+12*ns(t*9,i))*f;blob([[2130+i*26-10,1090],[2130+i*26,1090-h],[2130+i*26+10,1090]],i%2?'#6fd0ff':'#ffb24d')}glow(2210,1070,300,'#ff9a45',.5*f)}
  const j=ns(t*13,3)*5*f;blob([[2078,985+j],[2342,985+j],[2318,1066+j],[2262,1088+j],[2158,1088+j],[2102,1066+j]],lin(2078,0,2342,0,[0,'#35334d'],[.4,'#6e6d8e'],[1,'#29263f']));el(2210,985+j,132,26,'#4b4968');el(2210,988+j,116,20,'#b4472c');for(let i=0;i<6;i++){const k=(t*1.7+i*.37)%1;el(2125+i*34,986+j,13*k,7*k*f,`rgba(255,190,110,${1-k})`)}
  if(f>0)steam(2210,960,t,1.5*f,6,330);return f}

function flyBowl(t){const u=clamp((t-T.fling)/.62);return u}
// memory: grandma alone in the village hut, one candle, one phone
function memory(t){const u=t-T.mem,z=1.16-.12*ss(0,6,u);c.fillStyle=lin(0,0,0,1920,[0,'#101a3c'],[1,'#2a1c3c']);c.fillRect(0,0,1080,1920);
  c.save();c.translate(540,1040);c.scale(z,z);c.translate(-540,-1040);
  for(let i=0;i<20;i++){c.fillStyle=i%2?'#4a3550':'#413049';c.fillRect(-120+i*68,0,68,1330);for(let j=0;j<16;j++)ln([[-120+i*68+(j%2?0:34),j*86],[-120+i*68+(j%2?34:68),j*86+42]],3,'rgba(255,210,170,.05)')}
  c.save();c.beginPath();c.roundRect(130,640,250,300,8);c.clip();sky(130,640,250,300);for(let i=0;i<40;i++){const k=(t*1.6+h1(i))%1,x=130+h1(i+50)*270;ln([[x,640+k*320],[x-6,664+k*320]],2.5,'rgba(190,215,255,.5)')}c.restore();c.strokeStyle='#5b3b45';c.lineWidth=16;c.strokeRect(130,640,250,300);
  c.fillStyle=lin(0,1330,0,1920,[0,'#6b4650'],[1,'#241830']);c.fillRect(-120,1330,1400,800);for(let i=0;i<9;i++)ln([[-100,1350+i*54],[1200,1350+i*54]],4,'rgba(30,14,34,.45)');
  const dim=1-ss(E_('g04')+.1,E_('g04')+.7,t),fl=dim*(1+.1*ns(t*7,1));
  tiffin(830,1500,1.15);rr(268,1440,34,70,6,'#f5ead0');if(dim>.02){const h=34*fl;blob([[276,1442],[285+ns(t*5,2)*5,1436-h],[294,1442],[285,1448]],'#ffd070');glow(285,1420,620*fl,'#ffb258',.75*dim)}
  const by=1500,br=Math.sin(t*1.5)*4,lk=ss(E_('n10'),S_('n11')+.6,t);
  el(560,by+14,270,34,'rgba(6,4,20,.5)');blob([[330,by],[352,by-130],[450,by-300+br],[560,by-340+br],[670,by-300+br],[768,by-130],[790,by],[560,by+26]],lin(0,by-340,0,by,[0,'#c58d9a'],[.5,'#a06a86'],[1,'#54405f']));
  gran({t:t*.6,x:560,y:by-440+br,s:1,a:1,scary:0,look:.35,lookY:.9,smile:.15+.3*lk,open:talk('gran',t)*.7,eye:.75,brow:-.7,bodyless:1,arms:[]});
  limb([460,by-240],[420,by-120],[500,by-90],[600,by-150],56,30,'#c98d9c');hand(600,by-150,-.4,.8,.7,'#e5c3a6');
  c.save();c.translate(655,by-178);c.rotate(.25);rr(-34,-62,68,124,12,'#1c1a2c');rr(-27,-52,54,72,6,mix('#22304a','#c9ecff',dim));c.restore();glow(650,by-196,260,'#a8dcff',.5*dim);
  c.restore();
  c.fillStyle=`rgba(6,5,22,${.35+.45*(1-dim)})`;c.globalCompositeOperation='multiply';c.fillRect(0,0,1080,1920);c.globalCompositeOperation='source-over';}

function roomScene(t){
  const armU=t-T.arm; const face=[BX+20,1075];
  let cx=sp(t,[[0,318],[T.dive+.3,300],[T.room-.8,1210],[T.pan,340],[S_('b01')-.35,BX],[T.arm-.45,430],[T.arm+.55,900],[T.grab-.1,1180],[T.pop+.05,900],[T.kit,2170],[T.serve+.1,1300],[T.bite-.2,BX+30],[E_('b02')+.3,BX+15],[T.turn,1395],[T.phone-.3,1400],[T.back-.6,1240],[T.gone-.3,1290],[T.gone+1.5,1200],[T.night+.2,600],[T.end,318]],3.1,1);
  let cy=sp(t,[[0,985],[T.room-.8,1120],[T.pan,1000],[S_('b01')-.35,1075],[T.arm-.45,1230],[T.grab-.1,1130],[T.pop+.05,1040],[T.kit,1000],[T.serve+.1,1130],[T.bite-.2,1120],[E_('b02')+.3,1075],[T.turn,1060],[T.phone-.3,1300],[T.back-.6,1080],[T.gone+.4,960],[T.gone+1.5,860],[T.night+.2,1060],[T.end,985]],3.1,1);
  let z=Math.exp(sp(t,[[0,.16],[.9,.36],[T.room-.8,.08],[T.pan,.12],[S_('b01')-.35,.60],[T.arm-.45,.28],[T.grab-.1,.10],[T.pop+.05,.02],[T.kit,.08],[T.serve+.1,.1],[T.bite-.2,.42],[S_('b02')-.15,.68],[E_('b02')+.3,.5],[T.know+.6,.74],[T.turn,.12],[T.phone-.3,.4],[T.back-.6,.16],[T.gone+.4,.05],[T.night+.2,.04],[T.end,.36]],2.7,1));
  const p=t;let d0={kx:460,ky:470+(FL-470)*.5+52};
  if(t<T.sky+.2){const k=ss(T.dive,T.sky,t);cx=lerp(cx,d0.kx,clamp(k*2.2));cy=lerp(cy,d0.ky,clamp(k*2.2));z*=Math.exp(4.4*k*k)}
  if(t>=T.room-.3&&t<T.room+2){z*=1+.55*(1-ss(T.room-.3,T.room+1.3,t))*-.45}
  const PH=[TBL+70,1500];if(t>T.phone&&t<T.back+1.4){const k=ss(T.phone+.1,T.mem+.05,t)*(1-ss(T.back,T.back+1.15,t));cx=lerp(cx,PH[0],clamp(k*1.8));cy=lerp(cy,PH[1],clamp(k*1.8));z*=Math.exp(2.9*k*k)}
  cx+=ns(t*.35,31)*9/z/z;cy+=ns(t*.3,32)*9/z/z;let shk=0;for(const k of[...K0,...K1])if(t>k)shk+=Math.exp(-(t-k)*9);cx+=ns(t*24,1)*7*shk;cy+=ns(t*24,2)*7*shk;
  c.save();c.translate(540,960);c.scale(z,z);c.translate(-cx,-cy);
  const d=room(t);const cooking=kitchenStuff(t);
  // ---------- BOY
  const v=talk('boy',t),scare=ss(E_('n04')+.3,E_('n04')+.6,t)*(1-ss(T.fling+.3,T.fling+.9,t)),slurp=t<E_('n04')+.3;
  const eatC=sp(t,[[0,0],[S_('n08')+.9,1],[T.bite+.25,.45],[E_('b02')+.2,.12],[S_('b04')-1.3,1],[S_('b04')-.75,.1]],6,.75);
  const fin=t>T.night+.45,bx=fin?850:BX,by=fin?SEAT-10:SEAT;
  const fadeB=fin?ss(T.night+.5,T.night+1.4,t):1-ss(T.night-.25,T.night+.4,t);
  const sal=sp(t,[[0,0],[S_('b02')-.25,1],[E_('b02')+.35,0]],9,.35),cry=ss(S_('n10')+.1,S_('n10')+1,t);
  const bowlU=flyBowl(t),mouth=[BX+20,1140];
  const sl=slurp?.5+.5*Math.sin(t*5.2):0;
  let hl=[BX-52,1300+sp(t,[[0,0],[T.grab,-6]],8,.5)],hr=slurp?[BX+62,1190+sl*66]:[BX+80,1290];
  if(t>T.grab)hl=[BX-90+sp(t,[[0,0],[T.fling,-46],[T.pop+.2,0]],7,.4),1330];
  if(t>T.grab)hr=[lerp(BX+120,BX+62,eatC),lerp(1400,1172,eatC)];
  if(t>T.hug)hl=[BX-70,1370];
  const boyO={t,x:bx,y:by,
    look:fin?-.9:sp(t,[[0,.25],[E_('n04')+.45,-1],[T.arm+.6,-.7],[T.grab,-.35],[T.fling+.1,.9],[T.pop,-1],[T.kit,1],[S_('n08'),.35],[S_('b02'),0],[T.know+.5,.1],[T.turn,1],[S_('n10'),.7],[T.back+.4,.55]],9,.8),
    lookY:fin?.1:sp(t,[[0,.7],[E_('n04')+.45,0],[T.arm+.6,.9],[T.fling+.1,-.5],[T.pop,-.5],[T.kit,-.1],[S_('n08'),.9],[S_('b02'),0],[T.turn,-.45],[S_('n10'),.9],[T.back+.4,-.35]],9,.8),
    eye:sp(t,[[0,.85],[E_('n04')+.42,1.42],[T.fling+.9,1.05],[T.pop,1.45],[T.kit+.5,1.15],[S_('n08')+.5,1.05],[T.know,.8],[T.know+1.6,1.3],[S_('n10'),1.05],[T.back,.8],[S_('b04')+.3,.12],[E_('b04')+.4,.95],[T.night,.62]],10,.6),
    squeeze:clamp(sal),brow:sp(t,[[0,0],[E_('n04')+.42,-.9],[T.fling+.5,.3],[T.pop,-.9],[S_('n08'),-.8],[T.know,-.2],[T.turn,-1]],8,.6),
    open:Math.max(v*.9,slurp?.12+.2*sl:0,sp(t,[[0,0],[T.bite-.35,.9],[T.bite+.12,0]],14,.8),ss(T.fling+.5,T.fling+.7,t)*(1-ss(T.pop+1,T.pop+1.4,t))*.45),
    pout:sal,wave:scare+cry,smile:sp(t,[[0,.2],[E_('n04')+.4,-.6],[S_('b02'),-1.1],[T.know,-.3],[S_('n10'),-.9],[E_('b04'),.5],[T.night,-.15]],6,.8),
    shake:scare*(1-.6*ss(T.grab,T.fling,t))+.5*ss(T.pop,T.pop+.2,t)*(1-ss(T.bite,T.bite+.5,t))+.28*cry*(1-ss(E_('b04'),E_('b04')+.6,t)),sweat:scare+.6*ss(T.pop,T.pop+.3,t)*(1-ss(T.know,T.know+.4,t)),
    tears:Math.max(cry*(1-ss(T.night,T.night+.4,t)),fin?.35:0),lean:fin?-.12+Math.sin(t)*.02:sp(t,[[0,.05],[E_('n04')+.45,.22],[S_('b01'),.1],[T.arm+.7,.42],[T.fling+.5,.05],[T.pop,.55],[T.kit+.3,.12],[S_('n08')+.5,.06],[S_('b02')-.2,-.22],[T.know,0],[T.turn,.18],[T.gone,.1]],6,.5),
    sq:sp(t,[[0,0],[E_('n04')+.4,-1],[E_('n04')+.6,0],[T.fling+.2,.6],[T.fling+.35,0],[T.pop,1.2],[T.pop+.25,.2],[T.kit,0],[S_('b02')-.25,1.7],[S_('b02')+.15,.5],[T.know,0]],13,.32),drop:sal*14,armsFront:1,hl:fin?[770,1390]:hl,hr:fin?[930,1390]:hr};
  if(fadeB>0){c.save();c.globalAlpha=fadeB;
    if(t<T.fling+.05&&t>T.sky)noodles(BX-6+(t>T.grab?ns(t*16,4)*6:0),1302,0,t,0);
    let bo;if(fadeB<1){bo=boy(boyO)}else bo=boy(boyO);
    if(t<T.fling){const g=1-ss(T.grab-.1,T.grab+.2,t);c.globalAlpha=fadeB;noodles(BX-6,1318,0,t,0);el(BX-58,1322,24,20,SKIN);if(slurp||t<T.grab){const hx=hr[0],hy=hr[1];for(let i=0;i<4;i++)ln([[BX-14+i*7,1290],[BX+2+i*6+ns(t*3,i)*5,hy+60],[BX+16+i*4,hy-4]],5,'#ffd98c');if(slurp)for(let i=0;i<3;i++)ln([[BX+16+i*4,hy-4],[bo.mx+6,bo.my+30],[bo.mx-5+i*5,bo.my+4]],5,'#ffd98c');ln([[hx+44,hy+16],[hx-52,hy-10]],7,'#8a4b36');ln([[hx+46,hy+2],[hx-50,hy-22]],7,'#8a4b36');el(hx,hy,22,20,SKIN)}steam(BX-6,1270,t,.8*g,3,130)}
    if(eatC>.06&&t>S_('n08')&&!fin){const hx=hr[0],hy=hr[1];ln([[hx+26,hy+20],[hx-46,hy-16]],8,'#dfe9f2');el(hx-54,hy-20,20,11,'#eef5fa',.4);if(t<T.bite-.05||t>S_('b04')-1.3&&t<S_('b04')-.8){el(hx-54,hy-27,17,11,'#fffaf0');el(hx-49,hy-32,9,6,'#a63d2a')}el(hx,hy,22,20,SKIN)}
    c.restore()}
  // ---------- TABLE
  if(t>T.sky){c.save();table(t);phoneObj(TBL+110,1504,t);
    const pl=sp(t,[[0,0],[T.serve+.2,1]],8,.55);if(t>T.serve+.1&&!fin){const e=1-.75*ss(S_('b04')-1.3,E_('b04')+.4,t);plate(TBL-70+(1-pl)*500,1500-(1-pl)*160,Math.max(.3,e),t);if(pl>.8)steam(TBL-70,1470,t,.9*(1-ss(T.mem,T.back,t)*.5),4,190)}
    c.restore()}
  if(fin&&fadeB>0){c.save();c.globalAlpha=fadeB;plate(520,1570,1,t,1.05);c.restore();steam(520,1530,t,fadeB*1.6*(1-.8*ss(S_('n14'),DUR-1,t)),5,240)}
  // flying noodle bowl
  if(t>T.fling&&bowlU<1){const k=bowlU,x=lerp(BX-20,1270,k)+Math.sin(k*3)*60,y=1240-Math.sin(k*Math.PI*.62)*560;c.save();const sc=1-.55*k;c.translate(x,y);c.scale(sc,sc);noodles(0,0,k*9,t,0);for(let i=0;i<9;i++)ln([[ns(i,1)*30,-20],[-60-i*12*k,30+i*14*k],[-90-i*24*k-ns(i+t*3,2)*30,80*k+i*9]],5,'#ffd98c');c.restore()}

  // ---------- LIGHT
  const lp=lampPos(t),lo=lampOn(t);
  ln([[1240,-400],[1240,180],[lp[0],lp[1]-40]],5,'#2c1f3b');blob([[lp[0]-64,lp[1]+12],[lp[0]-24,lp[1]-46],[lp[0]+24,lp[1]-46],[lp[0]+64,lp[1]+12]],'#3f6b70');el(lp[0],lp[1]+14,22,20,mix('#5a4a58','#fff3c9',lo));
  const cold=ss(E_('n04')+.3,E_('n04')+1.2,t)*(1-ss(T.kit,T.kit+.8,t));const warmK=ss(T.kit,T.kit+.6,t)*(1-ss(T.serve,T.serve+.5,t));
  c.save();c.globalCompositeOperation='multiply';const dark=mix('#3d418c',mix('#2c5f80','#30326c',.4),cold);
  const g=c.createRadialGradient(lp[0],lp[1]+60,30,lp[0],lp[1]+500,1500),hot=mix(dark,mix('#fff0cf','#cfe9e2',cold*.7),lo);g.addColorStop(0,hot);g.addColorStop(.38,mix(dark,hot,.74));g.addColorStop(.75,mix(dark,hot,.22));g.addColorStop(1,dark);c.fillStyle=g;c.fillRect(-700,-400,4300,2700);c.restore();
  glow(lp[0],lp[1]+16,560,'#ffc46b',.55*lo);glow(lp[0],lp[1]+16,120,'#fff1c4',.8*lo);
  // moonlight shaft & candle-ish kitchen light
  c.save();c.globalCompositeOperation='lighter';c.beginPath();c.moveTo(980,540);c.lineTo(1420,540);c.lineTo(1120,1720);c.lineTo(420,1720);c.closePath();c.fillStyle=lin(1200,540,800,1720,[0,`rgba(130,150,255,${.10+.12*(1-lo)})`],[1,'rgba(130,150,255,0)']);c.fill();c.restore();
  if(warmK>0)glow(2210,900,1000,'#ffb060',.4*warmK);
  // light leaking under the door + shadow of fingers
  const leak=Math.max(ss(-1,0,t)*(1-ss(T.dive+.5,T.sky,t)),ss(K1[0]-.1,K1[0]+.3,t)*(1-ss(T.fling,T.fling+.5,t)),ss(T.end+.6,T.end+1.5,t));if(leak>0){glow(300,FL+6,430,'#5fe0d2',.42*leak*(1+.15*ns(t*3,3)));c.fillStyle=`rgba(190,255,244,${.85*leak})`;c.fillRect(92,FL-8,416,9);for(const[a,w]of[[205,46],[345,46]])rr(a+ns(t*.9,a)*7,FL-9,w,11,3,`rgba(4,14,24,${leak})`)}
  // ---------- ARM UNDER THE DOOR
  if(armU>0&&t<T.pop+.3){const r=sp(t,[[T.arm-1,0],[T.arm,.42],[T.arm+.75,.80],[T.arm+1.45,1],[T.fling+.35,.55],[T.pop,0]],4.6,.85);
    const tipT=[BX-215,1500],cr=Math.sin(t*7)*14*(t<T.grab?1:0);let hx=lerp(300,tipT[0],clamp(r)),hy=lerp(FL+18,tipT[1],Math.pow(clamp(r),.6))+cr*.5;
    const lift=sp(t,[[0,0],[S_('n06')-.35,.5],[T.grab,1],[T.fling-.2,1.12],[T.fling+.08,2.2],[T.fling+.5,1]],9,.62)*(r>.3?1:r/.3);hx=lerp(hx,BX-90,clamp(lift))+Math.max(0,lift-1)*170;hy=lerp(hy,1306,clamp(lift))-Math.max(0,lift-1)*330;
    const a=lerp(.05,-.35,clamp(lift))-Math.max(0,lift-1)*1.2,cu=t>T.grab&&t<T.fling+.02?.9:.15+.18*Math.sin(t*9);
    limb([300,FL+4],[430,FL+150+Math.sin(t*3)*46],[hx-260,hy+130+Math.sin(t*3+1.5)*60],[hx-18,hy+4],50,30,'rgba(178,232,224,.95)',7,t*1.6);hand(hx,hy,a,1.35,cu,'#d3f4ed',t<T.grab?1:.4);glow(hx,hy,230,'#5fe0d2',.33)}
  // ---------- GRANDMA
  if(t>T.pop&&t<T.night){const vg=talk('gran',t),sc=sp(t,[[0,1],[T.pop+.3,.75],[T.kit,.4],[T.serve,.5],[T.turn+.25,0]],2.6,1),out=ss(T.gone,T.gone+2.0,t);
    const pop=sp(t,[[T.pop,0],[T.pop+.02,1]],8.5,.42);
    const x=sp(t,[[0,300],[T.pop,700],[T.kit-.1,1985],[T.serve,1660],[T.back,1500],[T.gone+.3,1430]],3.6,.8),y=sp(t,[[0,900],[T.pop,790],[T.kit-.1,800],[T.serve,860],[T.turn,890],[T.back,880],[T.gone,760]],3.6,.7);
    const vx=(x-sp(t-.05,[[0,300],[T.pop,700],[T.kit-.1,1985],[T.serve,1660],[T.back,1500],[T.gone+.3,1430]],3.6,.8))/.05;
    const cook=t>T.kit+.45&&t<T.serve,arms=[];const scold=t<T.kit;
    if(scold){const w=S_('g03'),jab=Math.max(0,Math.sin((t-w)*8.5))*vg;arms.push({side:1,to:[x+230+jab*62,y+190-jab*22],ang:-.05,curl:.12,bend:.6},{side:-1,to:[x-150,y+330],ang:2.6,curl:.9,bend:.1})}
    else if(cook){const q=ss(T.kit+.45,T.kit+1,t),st=t*7;arms.push({side:1,to:[2250+Math.cos(st)*46,930+Math.sin(st)*13],ang:1.4,curl:.8,bend:.2,tool:'ladle'},{side:-1,to:[lerp(x-60,2235,q),lerp(y+260,770,q)+Math.sin(t*15)*22],ang:.6,curl:.7,bend:.5,tool:'salt'},{side:1,to:[lerp(x+60,2440,q),lerp(y+260,1050,q)-Math.abs(Math.sin(t*10))*58],ang:1.3,curl:.8,bend:.7,tool:'knife'},{side:-1,to:[lerp(x-60,1760,q),lerp(y+260,900,q)+Math.sin(t*4)*30],ang:-1.4,curl:.5,bend:.8,tool:'fan'})}
    else{const pat=sp(t,[[0,0],[T.hug,1],[T.gone+.8,0]],4,.7),bo=[BX+66,1000];const gv=sp(t,[[0,0],[T.serve,1],[T.serve+1.1,0]],6,.7);
      arms.push({side:-1,to:[lerp(x-120,lerp(TBL+40,bo[0]+Math.sin(t*4)*20*pat,pat),Math.max(gv,pat)),lerp(y+350,lerp(1450,bo[1]-20,pat),Math.max(gv,pat))],ang:Math.PI-.15-pat*.45,curl:.2+.2*pat,bend:.3},{side:1,to:[x+50,y+340+Math.sin(t*1.4)*6],ang:2.7,curl:.6,bend:.35})}
    c.save();if(pop<1.6){c.translate(x,y+300);c.scale(clamp(pop,.05,2),clamp(2-pop,.75,1.7)*clamp(pop*2));c.translate(-x,-y-300)}
    if(cook)for(const a of arms){const[X,Y]=a.to;if(a.tool==='ladle'){ln([[X,Y-46],[X-16,Y+66]],10,'#dbe5ee')}if(a.tool==='salt'){c.save();c.translate(X+30,Y+34);c.rotate(2.5);rr(-34,-52,68,100,12,'#f6fbff');rr(-34,-66,68,22,8,'#d25a55');c.fillStyle='#3b4a70';c.font='700 34px Pd';c.textAlign='center';c.rotate(Math.PI);c.fillText('ဆား',0,10);c.restore();for(let i=0;i<36;i++){const k=(t*1.9+h1(i))%1;el(X+66+ns(i,3)*32*(.4+k)+30*k,Y+88+k*100,3.6,3.6,`rgba(255,255,255,${.95*(1-k*.3)})`)}}if(a.tool==='knife'){rr(X-16,Y+18,110,40,6,'#d7e3ec');rr(2430,1112,170,18,5,'#c89262');for(let i=0;i<4;i++)el(2450+i*34,1106,13,10,'#d94f45')}if(a.tool==='fan'){c.save();c.translate(X,Y-30);c.rotate(Math.sin(t*9)*.3);blob([[-10,0],[-70,-90],[0,-130],[70,-90],[10,0]],'#e2b266');c.restore()}}
    gran({t,x,y,s:1.06,a:.96*(1-out)*clamp(pop*3),scary:sc,look:sp(t,[[0,.8],[T.kit,.1],[T.serve,-.9]],6,.8),lookY:sp(t,[[0,.7],[T.kit,.6],[T.serve,.5]],5,.9),open:vg*.95,smile:sp(t,[[0,-.6],[T.kit,.4],[S_('b02'),-.3],[T.turn,.5],[E_('b04')-.3,1]],5,.9),brow:sp(t,[[0,1],[T.kit,.3],[T.turn,-.5]],6,.8),eye:1,lean:clamp(vx/1300,-1,1),arms});c.restore();
    if(sc<.6)glow(x,y+60,640,'#ffc070',.12*(1-sc)*(1-out*.6));}
  // jasmine petals
  if(t>T.gone-.1){for(let i=0;i<110;i++){const st=T.gone+h1(i)*1.7,u=(t-st);if(u<0||u>4.6)continue;const k=u/4.6,sx=1430+(h1(i+300)-.5)*270,sy=700+h1(i+500)*560;const tx=1330,ty=620;const e=k*k*(3-2*k);const x=lerp(sx,tx,e)+Math.sin(u*2+i)*90*(1-k)+Math.sin(k*Math.PI)*(h1(i+7)-.7)*520,y=lerp(sy,ty,e)+Math.cos(u*1.7+i)*50*(1-k)-Math.sin(k*Math.PI)*120*h1(i+4);const a=Math.min(1,u*3)*(1-ss(.8,1,k));petal(x,y,1.35*(1-.65*k)+.2,u*2.2+i,a);if(i%3===0)glow(x,y,44,'#ffe9a8',.4*a)}
    for(let i=0;i<5;i++){const u=clamp((t-T.night-.2-i*.25)/3.2);if(u>0)petal([430,655,610,360,700][i]+Math.sin(u*7+i)*60*(1-u),600+u*([965,1010,920,1040,985][i]),1.1,u<1?u*6+i:6+i,ss(0,.1,u)*(1-ss(T.end+.2,T.end+1,t)))}
    if(t>T.night)glow(640,1330,760,'#9db4ff',.22*fadeB)}
  // dust in the light
  for(let i=0;i<46;i++){const x=600+h1(i)*1500+ns(t*.12,i)*120,y=450+((h1(i+80)*1000+t*14)%1000);glow(x,y,7+6*h1(i+2),'#ffe3b0',.32*(.5+.5*Math.sin(t*.9+i))*(.35+.65*lo))}
  c.restore();
  // moon-coloured light fills the keyhole => match cut to the moon
  if(t>T.dive){const k=clamp((t-T.dive-.2)/(T.sky-T.dive-.2)),q=k*k*(3-2*k);if(k>0&&t<T.sky+.1){const r=Math.exp(lerp(1.2,7.1,q))*clamp(k*5);glow(540,960,r*2.4,'#ffe9b8',.75);el(540,960,r,r,'#fdf0c8')}}
  return{cx,cy,z}}

function knockText(t){[...K0.map((k,i)=>[k,i]),...K1.map((k,i)=>[k,i+3])].forEach(([k,i])=>{const u=t-k;if(u<-.02||u>1.1)return;const j=i%3,p=step(u+.05,20,.45),a=1-ss(.6,1.1,u);c.save();c.globalAlpha=a;
  c.translate([330,745,540][j]+(i>2?-20:0),[560,790,1010][j]-u*22);c.rotate([-.13,.11,-.05][j]+ns(t*9,j)*.02);c.scale(p*(1+.12*j),p*(1+.12*j));c.font='700 150px Pd';c.textAlign='center';c.lineJoin='round';c.lineWidth=26;c.strokeStyle='#160b2e';c.strokeText('ဒေါက်',0,0);c.fillStyle=j===2?'#ff7a6b':'#ffe6b0';c.fillText('ဒေါက်',0,0);c.restore()})}
window.draw=function(cv,t){setCtx(cv);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#0a0820';c.fillRect(0,0,1080,1920);
  const inMem=t>=T.mem&&t<T.back+.25;
  if(t>=T.sky&&t<T.room-.05)cityScene(t);
  else if(inMem){memory(t);}
  else roomScene(t);
  // dissolves that hide inside light
  if(t>=T.room-.9&&t<T.room+.9){const a=1-ss(T.room-.05,T.room+.8,t);if(t>=T.room-.05){c.fillStyle=`rgba(247,172,92,${a})`;c.fillRect(0,0,1080,1920)}}
  const w=Math.max(ss(T.mem-.42,T.mem,t)*(1-ss(T.mem,T.mem+.8,t)),ss(T.back-.45,T.back+.25,t)*(1-ss(T.back+.25,T.back+1.35,t)));if(w>0){c.fillStyle=`rgba(200,234,255,${w})`;c.fillRect(0,0,1080,1920)}
  if(t>=T.sky&&t<T.sky+.7){const a=1-ss(T.sky,T.sky+.7,t);c.fillStyle=`rgba(253,240,200,${a})`;c.fillRect(0,0,1080,1920)}
  finish(t);knockText(t);captions(t,LN);
  c.save();c.globalAlpha=.6;c.font='700 30px Pd';c.fillStyle='#fff3dc';c.textAlign='center';c.shadowColor='#0a0820';c.shadowBlur=8;c.fillText('သရဲလေး ငိုတယ်',540,212);c.restore();};
