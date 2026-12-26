// Recurring cast + captions + film finish, shared by every episode.
const SKIN='#e2a878',SKIN2='#b9744f',HAIR='#1c1830',GH='#cfeee6',GH2='#7fc4c0';
const blink=(t,s=0)=>{const p=(t+s)%3.7;return p<.16?Math.abs(p-.08)/.08:1};

/* BOY: o={x,y,look,lookY,eye,brow,open,smile,shake,tears,lean,sq,hl:[x,y],hr:[x,y],pout,t} seated on the floor at (x,y) */
function boy(o){const t=o.t,sh=(o.shake||0),jx=ns(t*22,3)*7*sh,br=Math.sin(t*2.1)*4,lean=o.lean||0,x=o.x+jx*.4,y=o.y;
  const hx=x+lean*90+jx,hy=y-438+br+Math.abs(lean)*14+(o.drop||0),lk=(o.look||0)*30,ly=(o.lookY||0)*18;
  el(x,y+8,250,30,'rgba(8,6,24,.45)');
  // longyi, cross-legged
  c.save();blob([[x-205,y-18],[x-190,y-88],[x-95,y-158],[x+95,y-158],[x+190,y-88],[x+205,y-18],[x+90,y+12],[x-90,y+12]],lin(x,y-160,x,y+10,[0,'#8e3a4f'],[1,'#4d1f3d']));c.clip();
  c.globalAlpha=.28;for(let i=-5;i<6;i++){ln([[x+i*44,y-170],[x+i*52+10,y-70],[x+i*62,y+20]],5,'#ffc9a0');}for(let j=0;j<4;j++)ln([[x-220,y-20-j*40],[x,y-52-j*40],[x+220,y-20-j*40]],5,'#2a1030');c.restore();
  el(x-120,y-8,44,20,SKIN,.1);el(x+120,y-8,44,20,SKIN,-.1);
  // torso
  blob([[x-88,y-140],[x-96+lean*30,y-235],[x-74+lean*60,y-318+br],[x+lean*70,y-332+br],[x+74+lean*60,y-318+br],[x+96+lean*30,y-235],[x+88,y-140]],lin(x-90,y,x+90,y,[0,'#dcd6e4'],[1,'#a9a3c4']));
  ln([[x+lean*82,y-300],[hx,hy+90]],44,SKIN2);
  const shL=[x-80+lean*60,y-292+br],shR=[x+80+lean*60,y-292+br],hl=o.hl||[x-120,y-120],hr=o.hr||[x+120,y-120];
  const arm=(s,h,d)=>{limb(s,[s[0]+d*62,s[1]+70],[h[0]+d*52,h[1]+42],h,46,30,SKIN);el(h[0],h[1],24,22,SKIN)};
  if(!o.armsFront)arm(shL,hl,-1),arm(shR,hr,1);
  // head
  c.save();c.translate(hx,hy+100);c.rotate(lean*.18+(o.tilt||0));c.scale(1+(o.sq||0)*.12,1-(o.sq||0)*.12);c.translate(0,-100);
  blob([[-150,-20],[-140,-120],[-60,-178],[50,-182],[138,-124],[152,-20],[120,60],[-118,60]],HAIR);
  el(-128+lk*.2,12,24,32,SKIN2);el(128+lk*.2,12,24,32,SKIN2);
  blob([[-126,-30],[-112,58],[-56,112],[0,124],[56,112],[112,58],[126,-30],[80,-116],[-80,-116]],rad(-20+lk,-10,190,[0,'#f0bd8d'],[.7,SKIN],[1,'#c98a63']));
  const p=(i,a,b)=>{const sw=ns(t*1.3,i+9)*7+jx*.8;blob([[a-34,-122],[a+34,-126],[a+20+b+sw,-70],[a+b+sw,-34+Math.abs(b)],[a-20+b*.4+sw*.6,-74]],HAIR)};
  c.save();c.translate(lk*.3,0);p(1,-92,-14);p(2,-45,-8);p(3,6,10);p(4,56,6);p(5,96,16);c.restore();
  ln([[-10,-172],[4+ns(t*1.5,2)*8,-214],[34+ns(t*1.5,2)*14,-206]],13,HAIR);
  const E=(o.eye??1)*(((o.eye??1)>.3&&(o.eye??1)<1.25)?blink(t,1.1):1);
  for(const s of[-1,1]){const ex=s*54+lk,ey=8+ly;
    if(E<.18||o.squeeze>.15){const q=o.squeeze||0;ln([[ex-24,ey+(s<0?-12:0)*q],[ex,ey+12*(1-q)],[ex+24,ey+(s>0?-12:0)*q]],7,HAIR);if(q>.5)ln([[ex-24,ey+(s<0?12:0)],[ex+24,ey+(s>0?12:0)]],7,HAIR)}
    else{el(ex,ey,25+3*(E-1),30*E,'#fffaf0');const pu=E>1.2?.62:1;el(ex+lk*.22,ey+ly*.3,18*pu,22*Math.min(E,1.1)*pu,'#2a1c38');
      el(ex+lk*.22-6,ey-9*Math.min(1,E),6*pu,7*Math.min(1,E)*pu,'#fff');el(ex+lk*.22+6,ey+8,3.5,3.5,'rgba(255,240,220,.8)');
      if(o.tears>0)el(ex,ey+24*E,20,6*o.tears,'rgba(170,220,255,.85)');}
    const bw=o.brow||0;ln([[ex-26,ey-46-(E-1)*16+s*bw*14],[ex,ey-55-(E-1)*18],[ex+26,ey-46-(E-1)*16+s*bw*-14]],8,HAIR);
    el(s*82+lk*.8,56+ly,22,13,'rgba(226,92,86,.32)');}
  ln([[lk*1.15-4,38+ly],[lk*1.3+5,46+ly],[lk*1.15-5,50+ly]],4.5,SKIN2);
  const mo=o.open||0,mx=lk*1.05,my=76+ly*.8;if(mo>.06){el(mx,my,17+8*mo-(o.pout||0)*6,5+22*mo,'#5b1f33');el(mx,my+10*mo,11,8*mo,'#d9626c')}
  else{const m=(o.smile||0)*13;ln([[mx-19,my-m*.5],[mx-6,my+m+(o.wave||0)*ns(t*9,4)*7],[mx+19,my-m*.5]],6,'#6d2f3a')}
  if(o.tears>0)for(const s of[-1,1])for(let i=0;i<2;i++){const k=(t*.55+i*.5+s*.13+2)%1,a=o.tears*Math.sin(k*Math.PI);el(s*60+lk+s*k*13,38+k*82,6+3*k,9+5*k,`rgba(185,228,255,${.9*a})`)}
  if(o.sweat>0)for(let i=0;i<3;i++){const k=(t*.7+i*.37)%1;el(-118+i*112,-66+k*66,6,10,`rgba(180,225,255,${o.sweat*(1-k)*.8})`)}
  c.restore();
  if(o.armsFront)arm(shL,hl,-1),arm(shR,hr,1);
  return{hx,hy,mx:hx+lk,my:hy+76};}

/* GRANDMA GHOST: o={x,y,s,a,scary,look,open,smile,arms:[{to,ang,curl,side,bend}],eye,t,lean} (x,y)=head centre */
function gran(o){if(o.a<=.003)return;const t=o.t,S=o.scary,x=o.x+ns(t*.6,21)*9,y=o.y+Math.sin(t*1.7)*13,lean=o.lean||0;
  c.save();c.globalAlpha=o.a;c.translate(x,y);c.scale(o.s,o.s);
  const inv=p=>[(p[0]-x)/o.s,(p[1]-y)/o.s];
  if(!o.bodyless)glow(0,130,560,S>.5?'#3fb7b0':'#ffd9a0',(.12+.18*S)*o.a);
  const w=(k,a)=>Math.sin(t*2.2-k*1.1)*a*k*.5+ns(t*.8+k,5)*a*.4*k-lean*k*k*16; // follow-through: tail lags the head
  const body=lin(0,60,0,680,[0,rgba(mix('#e9d3bd','#bfe5df',S),.97)],[.42,rgba(mix('#c58d9a','#7dbcbc',S),.86)],[.75,rgba('#5fa2ad',.42)],[1,rgba('#5fa2ad',0)]);
  const L=[],R=[];[[.4,58,86],[1,128,150],[1.8,146,260],[2.6,152,380],[3.4,122,500],[4.2,66,600]].forEach(([k,wd,yy])=>{L.push([-wd+w(k,16),yy]);R.unshift([wd+w(k,16),yy])});
  if(!o.bodyless){blob([...L,[w(5,18),690],...R],body);
  // blouse front + buttons, jasmine garland
  c.globalAlpha=o.a*.55;ln([[0,110],[8+w(1,10),190],[w(2,14),300]],4,'#4d7f88');for(let i=0;i<4;i++)el(4+w(.8+i*.3,12),142+i*42,6,6,'#fff2cf');c.globalAlpha=o.a;}
  for(const a of(o.arms||[])){const d=a.side,sx=d*112,sy=150,h=inv(a.to),dx=h[0]-sx,b=a.bend??.35;
    const p1=[sx+d*90*(1-b)+dx*.15,sy+130*b+60],p2=[h[0]-Math.cos(a.ang||0)*120,h[1]-Math.sin(a.ang||0)*120+50*b];
    const g=mix('#e5c3a6',GH,.25+.75*S);limb([sx,sy],p1,p2,h,58,26,g,3,t);hand(h[0],h[1],a.ang||0,.92*(a.hs||1),a.curl??.3,g,S);}
  // head
  c.rotate(lean*.1+Math.sin(t*1.1)*.03);
  const hair=mix('#e9e4e6','#d8f3ee',S);
  el(ns(t,8)*4,-150,62,54,hair);ln([[-40,-168],[0,-140],[42,-168]],4,'rgba(120,130,160,.45)');
  for(let i=0;i<7;i++){const a=-2.8+i*.38;const fx=Math.cos(a)*62,fy=-138+Math.sin(a)*44;for(let k=0;k<5;k++)el(fx+Math.cos(k*TAU/5+i)*8,fy+Math.sin(k*TAU/5+i)*8,6.5,6.5,'#fffdf2');el(fx,fy,4.5,4.5,'#f5c95a')}
  blob([[-132,-10],[-118,-92],[-52,-132],[52,-132],[118,-92],[132,-10],[108,50],[-108,50]],hair);
  for(let i=0;i<8*S;i++){const a=(i-3.5)/3.5,sx=a*122;ln([[sx,-20],[sx+a*30+ns(t*1.2,i)*16,90],[sx+a*22+ns(t*1.1,i+4)*30,190+30*h1(i)]],7*S,rgba('#d8f3ee',.6*S))}
  blob([[-112,-24],[-108,48],[-62,104],[0,120],[62,104],[108,48],[112,-24],[66,-92],[-66,-92]],rad(-16,0,170,[0,mix('#f3cfae','#e6f9f3',S)],[1,mix('#d79d7c','#8fcac7',S)]));
  c.strokeStyle=hair;ln([[-96,-72],[-30,-112],[0,-86]],26,hair);ln([[96,-72],[30,-112],[0,-86]],26,hair);
  const lk=(o.look||0)*22,ly=(o.lookY||0)*14;
  // thanaka
  for(const s of[-1,1]){c.save();c.globalAlpha=o.a*(.55+.3*(1-S));el(s*66+lk*.6,40+ly,31,27,'#fbe7a6');c.globalAlpha=o.a*.35;for(let i=-2;i<3;i++)ln([[s*66+lk*.6-22,40+i*9+ly],[s*66+lk*.6+22,36+i*9+ly]],2.5,'#d8ae55');c.restore();}
  c.globalAlpha=o.a;const wr='rgba(110,70,80,.35)';ln([[-34+lk,-62],[0+lk,-68],[34+lk,-62]],3.5,wr);ln([[-26+lk,-50],[lk,-55],[26+lk,-50]],3.5,wr);
  for(const s of[-1,1]){const ex=s*46+lk,ey=-4+ly,e=(o.eye??1)*blink(t,.4);
    if(S>.02){c.globalAlpha=o.a*S;el(ex,ey,30,33,rad(ex,ey,33,[0,'#04121c'],[.7,'#0b2b38'],[1,'rgba(11,43,56,.2)']));el(ex+lk*.25,ey+ly*.3,8,8*e,'#eafff4');c.restore&&glow(ex+lk*.25,ey,46,'#8ffff0',.75*S*o.a);}
    if(S<.98){c.globalAlpha=o.a*(1-S);if((o.smile||0)>.55)ln([[ex-23,ey+7],[ex,ey-15],[ex+23,ey+7]],7,'#4b2c3a');else{el(ex,ey,17,19*e,'#3b2433');el(ex-5,ey-6,5.5,6*e,'#fff')}
      ln([[ex+s*26,ey-4],[ex+s*38,ey-10]],3,wr);ln([[ex+s*27,ey+5],[ex+s*39,ey+7]],3,wr);}
    c.globalAlpha=o.a;ln([[ex-26,ey-34-s*(o.brow||0)*12],[ex,ey-42],[ex+26,ey-34+s*(o.brow||0)*12]],7,mix('#cfc3c6','#9fd3cf',S));}
  ln([[lk-7,22+ly],[lk+8,34+ly],[lk-6,38+ly]],4.5,'rgba(120,70,70,.5)');
  const mo=o.open||0,m=(o.smile||0)*20;if(mo>.06){el(lk,70+ly,20+12*mo,6+26*mo,'#4a1c30');el(lk-7,60+ly-8*mo,6,6*Math.min(1,mo*2),'#fff7e0')}
  else ln([[lk-30,68+ly-m*.4],[lk,68+ly+m],[lk+30,68+ly-m*.4]],6,'#8a4a50');
  c.restore();}

function petal(x,y,s,r,a,col='#fff8e6'){c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(r);c.scale(s,s*(.45+.55*Math.abs(Math.cos(r*1.7))));blob([[0,-14],[10,-3],[6,12],[0,15],[-6,12],[-10,-3]],col);c.restore();}
function steam(x,y,t,a,n=4,h=190){c.save();for(let i=0;i<n;i++){const k=(t*.32+i/n)%1,xx=x+Math.sin(k*5+i*2+t)*24*(k+.3)+(i-n/2)*16;const r=20+58*k;const al=a*Math.sin(k*Math.PI)*.30;c.fillStyle=rad(xx,y-k*h,r,[0,`rgba(255,244,226,${al})`],[1,'rgba(255,244,226,0)']);c.fillRect(xx-r,y-k*h-r,r*2,r*2)}c.restore();}

/* captions: Burmese word-by-word pop with small English line */
const CC={nar:'#fff6df',gran:'#a9fff0',boy:'#ffd27a',maph:'#ffe34d',phyu:'#ffb9cf'};
// Burmese has no spaces between words, so lines may only break at the phrase spaces written in the script. Lines are then balanced.
function wrap(text,maxW){const u=text.split(' '),sp_=c.measureText(' ').width;const lay=W=>{const L=[[]];let x=0;for(const s of u){const m=c.measureText(s).width;if(x+m>W&&x>0){L.push([]);x=0}L[L.length-1].push([s,x,m]);x+=m+sp_}return L};
  const n=lay(maxW).length;let W=maxW;while(W>200&&lay(W-20).length===n&&lay(W-20).every(r=>r[r.length-1][1]+r[r.length-1][2]<=maxW))W-=20;return lay(W)}
// an English line written as "a|b" shows its two sentences one after the other
const cues=l=>{if(!l.en.includes('|'))return[l];const e=l.en.split('|'),m=(l.cap||l.text).split('။ ').map((x,i,a)=>i<a.length-1?x+'။':x),n=m.reduce((q,x)=>q+x.length,0);let s=l.s;return m.map((x,i)=>{const d=(l.e-l.s)*x.length/n,o={...l,cap:x,en:e[i],s,e:s+d-(i<m.length-1?.16:0),gap:i<m.length-1?.1:l.gap};s+=d;return o})};
function captions(t,lines,y=330){for(const l of lines.flatMap(cues)){const a=ss(l.s-.08,l.s+.12,t)*(1-ss(l.e+Math.min(.35,l.gap*.5),l.e+Math.min(.6,l.gap*.5+.25),t));if(a<=0)continue;
  c.save();c.textBaseline='alphabetic';c.font='700 66px Pd';const W=wrap(l.cap||l.text,880),n=W.flat().length;let i=0;
  W.forEach((row,j)=>{const w=row[row.length-1][1]+row[row.length-1][2];for(const[s,x,m]of row){const at=l.s+(l.e-l.s)*.86*i/n;i++;const p=step(t-at+.1,16,.6),q=clamp(p);c.save();c.globalAlpha=a*q;
    c.translate(540-w/2+x+m/2,y+j*96+(1-p)*22);c.scale(.86+.14*p,.86+.14*p);c.textAlign='center';c.lineWidth=13;c.lineJoin='round';c.strokeStyle='rgba(14,9,36,.92)';c.strokeText(s,0,0);c.fillStyle=CC[l.v];c.fillText(s,0,0);c.restore();}});
  c.globalAlpha=a*.92;c.font='600 32px "DejaVu Sans","Liberation Sans",sans-serif';c.textAlign='center';let size=32;while(c.measureText(l.en).width>880&&size>22){size--;c.font=`600 ${size}px "DejaVu Sans","Liberation Sans",sans-serif`}
  c.lineWidth=8;c.strokeStyle='rgba(14,9,36,.85)';c.strokeText(l.en,540,y+W.length*96-24);c.fillStyle='#e9e2f5';c.fillText(l.en,540,y+W.length*96-24);c.restore();}}

/* film finish */
let grain;function finish(t,vig=.46){if(!grain){grain=[0,1,2,3].map(q=>{const k=new OffscreenCanvas(270,480),x=k.getContext('2d'),d=x.createImageData(270,480);for(let i=0;i<d.data.length;i+=4){const v=h1(i*.37+q*991)*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return k})}
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.save();c.translate(540,960);c.scale(1,1.7);c.fillStyle=rad(0,0,690,[0,'rgba(6,4,22,0)'],[.55,'rgba(6,4,22,0)'],[1,`rgba(6,4,22,${vig})`]);c.fillRect(-540,-600,1080,1200);c.restore();
  c.globalCompositeOperation='overlay';c.globalAlpha=.05;c.drawImage(grain[Math.floor(t*12)%4],0,0,1080,1920);c.restore();}
