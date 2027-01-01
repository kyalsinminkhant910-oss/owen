// Clay kit: lumpy geometry, thumb-printed materials and the cast. Everything is built from code.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const ST={lump:1,eye:1,pupil:1};
let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
/* thumb prints and pits, used as a bump map; its offset jumps every frame so the surface "boils" like real stop motion */
export const prints=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,512,512);
 for(let i=0;i<900;i++){const x=rnd()*512,y=rnd()*512,r=6+rnd()*34,v=rnd()>.5?255:0,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${v},${v},${v},.16)`);q.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
 for(let i=0;i<16;i++){g.save();g.translate(rnd()*512,rnd()*512);g.rotate(rnd()*6);g.strokeStyle='rgba(20,20,20,.22)';g.lineWidth=1.6;for(let j=1;j<11;j++){g.beginPath();g.ellipse(0,0,j*3.6,j*5,0,0,6.3);g.stroke()}g.restore()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1.6,1.6);return t})();
const mats={};
export function clay(color,o={}){const k=color+JSON.stringify(o);return mats[k]||(mats[k]=new THREE.MeshStandardMaterial({color,roughness:o.r??.62,metalness:0,bumpMap:o.smooth?null:prints,bumpScale:o.b??1.6,emissive:o.e||0,emissiveIntensity:o.ei??1,side:o.two?2:0}))}
export function lump(g,a=.02,f=2.6){a*=ST.lump;const p=g.attributes.position,n=g.attributes.normal,s=rnd()*90;for(let i=0;i<p.count;i++){const x=p.getX(i)*f,y=p.getY(i)*f,z=p.getZ(i)*f,d=a*(Math.sin(x*1.7+s)*Math.cos(y*2.1-s)+Math.sin(z*2.3+s*2)*Math.cos(x*1.3+y)*.8);p.setXYZ(i,p.getX(i)+n.getX(i)*d,p.getY(i)+n.getY(i)*d,p.getZ(i)+n.getZ(i)*d)}g.computeVertexNormals();return g}
export function mesh(g,m,x=0,y=0,z=0){const q=new THREE.Mesh(g,typeof m==='object'?m:clay(m));q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;return q}
export const ball=(r,c,x=0,y=0,z=0,s=[1,1,1],a=.02)=>{const q=mesh(lump(new THREE.SphereGeometry(r,36,26),a*r*1.6,2.4/r*.5),c,x,y,z);q.scale.set(...s);return q};
export const box=(w,h,d,c,x=0,y=0,z=0,r=.06,a=.012)=>mesh(lump(new RoundedBoxGeometry(w,h,d,5,Math.min(r,w/2.01,h/2.01,d/2.01)),a),c,x,y,z);
export const pill=(r,l,c,x=0,y=0,z=0)=>mesh(lump(new THREE.CapsuleGeometry(r,l,8,18),r*.05,3),c,x,y,z);
export const tube=(pts,r,c)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),28,r,10),c);
export const cyl=(a,b,h,c,x=0,y=0,z=0)=>mesh(lump(new THREE.CylinderGeometry(a,b,h,32,3),.012),c,x,y,z);
export const group=(...k)=>{const g=new THREE.Group();g.add(...k);return g};
export function limb(r,c){const q=mesh(new THREE.CapsuleGeometry(r,1,8,14),c);q.set=(a,b)=>{const d=b.clone().sub(a),l=d.length();q.position.copy(a).addScaledVector(d,.5);q.scale.set(1,l/(1+r*.6),1);q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())};return q}
function eye(r,o){const g=group(ball(r,clay('#fffaf0',{smooth:1,r:.25}),0,0,0,[1,1,1],0)),pu=new THREE.Group();
 if(o.iris){pu.add(ball(r*.82,clay(o.iris,{smooth:1,r:.2}),0,0,r*.27,[1,1,.92],0),ball(r*.6,clay('#120a10',{smooth:1,r:.15}),0,0,r*.56,[.34,1,.9],0))}else pu.add(ball(r*.56,clay('#1a0e12',{smooth:1,r:.15}),0,0,r*.55,[1,1,.88],0));
 pu.add(ball(r*.15,clay('#ffffff',{smooth:1,e:'#ffffff',ei:.7}),r*.2,r*.26,r*1.02,[1,1,.5],0));
 const lid=mesh(new THREE.SphereGeometry(r*1.09,28,14,0,Math.PI*2,0,Math.PI/2),clay(o.lid,{two:1}));const low=mesh(new THREE.SphereGeometry(r*1.07,28,14,0,Math.PI*2,0,Math.PI/2),clay(o.lid,{two:1}));low.rotation.x=Math.PI+.62;
 g.add(pu,lid,low);g.look=(x,y)=>pu.rotation.set(-y*.5,x*.55,0);g.open=v=>{lid.rotation.x=1.25-v*1.95;low.rotation.x=Math.PI+.75-(1-v)*.25};g.open(1);return g}
function mouth(w,o){const g=new THREE.Group(),hole=ball(1,clay('#3a0a18',{r:.5}),0,0,0,[1,1,1],0),teeth=box(1,1,1,clay('#fffbee',{smooth:1,r:.3}),0,0,0,.3,0),tg=ball(1,clay('#f0707c',{r:.35}),0,0,0,[1,1,1],0),line=tube([[-w,.03,-.04],[-w*.5,-.02,.01],[0,-.035,.025],[w*.5,-.02,.01],[w,.03,-.04]],o.t||.018,o.c);
 const lip=mesh(new THREE.TorusGeometry(1,.13,12,36),o.c);g.add(hole,teeth,tg,line,lip);
 g.set=(v,wide=1,sad=0)=>{const on=v>.08,h=.03+v*(o.h||.2),W=w*(.62+.38*wide)*(1-.18*v);hole.visible=teeth.visible=tg.visible=lip.visible=on;line.visible=!on;line.scale.y=sad?-1.4:1;hole.scale.set(W,h,.07);lip.scale.set(W,h,.35);lip.position.z=.03;teeth.scale.set(W*1.15,.055,.05);teeth.position.set(0,h*.62,.05);tg.scale.set(W*.6,h*.42,.05);tg.position.set(0,-h*.5,.05)};g.set(0);return g}
/* ---- people ---- */
export function human(o){const g=new THREE.Group(),H=new THREE.Group(),sk=o.skin,R=.62;
 const torso=ball(.62,o.shirt,0,-.72,0,[1,1.12,.74],.03),neck=pill(.17,.2,sk,0,-.08,0);g.add(torso,neck,H);
 if(o.print)g.add(...o.print());
 H.position.y=.56;H.add(ball(R,sk,0,0,0,[1,1.06,.95],.012),ball(.13,sk,-.62,-.02,-.02,[.6,1,.9]),ball(.13,sk,.62,-.02,-.02,[.6,1,.9]),ball(.085,o.nose||sk,0,-.07,.6,[1.05,.9,.9]));
 [-1,1].forEach(q=>H.add(ball(.13,clay(o.blush,{r:.8}),q*.37,-.17,.445,[1,.7,.28],0)));
 const eyes=[-1,1].map(q=>{const e=eye((o.eye||.165)*ST.eye,{lid:sk,iris:ST.iris});e.position.set(q*.225,.1,.47);H.add(e);return e});
 const br=[-1,1].map(q=>{const b=pill(.032*(o.brow||1),.15,o.hair);b.rotation.z=Math.PI/2;const k=group(b);k.position.set(q*.235,.35,.53);H.add(k);return k});
 const mo=mouth(o.mw||.17,{c:o.lip,h:.2,t:.02});mo.position.set(0,-.32,.505);mo.rotation.x=.22;H.add(mo);o.locks(H);
 const arms=[-1,1].map(q=>{const u=limb(.135,o.shirt),l=limb(.095,sk),h=group(ball(.135,sk,0,0,0,[1,1.1,.8]),pill(.045,.09,sk,q*-.1,.07,.05),...[-.07,0,.07].map(x=>pill(.042,.1,sk,x,.15,0)));g.add(u,l,h);return{u,l,h,q}});
 g.head=H;g.eyes=eyes;g.mouth=mo;g.brows=br;
 g.hand=(i,x,y,z,rz=0,rx=0)=>{const a=arms[i],s=V(a.q*.5,-.42,0),h=V(x,y,z),m=s.clone().lerp(h,.5).add(V(a.q*.16,-.2,-.05));a.u.set(s,m);a.l.set(m,h);a.h.position.copy(h);a.h.rotation.set(rx,0,rz);return a.h};
 g.hand(0,-.6,-1.2,.3);g.hand(1,.6,-1.2,.3);
 g.face=(f)=>{eyes.forEach(e=>{e.open(f.open??1);e.look(f.lx||0,f.ly||0)});br.forEach((b,i)=>{const q=i?1:-1;b.position.y=.35+(f.up||0)*.1;b.rotation.z=q*(f.mad||0)*.45});mo.set(f.talk||0,f.wide??1,f.sad)};return g}
export const phone=(c='#23233a')=>group(box(.2,.4,.05,c,0,0,0,.04,.003),box(.165,.33,.01,clay('#9fe8ff',{e:'#7fd8ff',ei:.9,smooth:1}),0,0,.026,.02,0),ball(.03,'#0c0c18',-.05,.13,-.03,[1,1,.5],0));
export const PHYO=()=>human({skin:'#d9935f',nose:'#d08552',shirt:'#f2c230',hair:'#2a1c22',lip:'#8a3a30',blush:'#e0775a',brow:1.35,mw:.2,
 locks:H=>{H.add(ball(.63,'#2a1c22',0,.13,-.09,[1.04,1,.97],.05));[[-.42,.52,.2,.7],[-.15,.66,.26,.25],[.14,.7,.22,-.15],[.42,.55,.18,-.6],[-.56,.3,.1,1.2],[.57,.3,.08,-1.2],[-.28,.72,-.12,.5],[.3,.74,-.14,-.5],[0,.8,-.05,.1],[.1,.55,.42,-.5],[-.2,.52,.42,.7]].forEach(([x,y,z,a],i)=>{const c=ball(.2,'#2a1c22',x,y,z,[.62,1.45,.62],.015);c.rotation.set(z*1.1,0,a);H.add(c)})},
 print:()=>[ball(.15,'#e8503a',0,-.62,.44,[1,1,.2]),ball(.05,'#fff',-.05,-.6,.475,[1,1,.3]),ball(.05,'#fff',.05,-.6,.475,[1,1,.3])]});
export const NINI=()=>human({skin:'#eab083',nose:'#e2a274',shirt:'#e8486e',hair:'#4a2436',lip:'#c22a48',blush:'#f0806e',eye:.18,brow:.9,mw:.16,
 locks:H=>{const c='#4a2436';H.add(ball(.66,c,0,.1,-.13,[1.06,1.04,.98],.03),ball(.4,c,-.5,-.45,-.18,[.62,1.5,.7],.05),ball(.4,c,.5,-.45,-.18,[.62,1.5,.7],.05),ball(.3,c,-.28,.5,.32,[1.35,.62,.72],.04),ball(.26,c,.3,.52,.3,[1.25,.58,.72],.04));
  const b=group(ball(.13,'#ffd23f',-.13,0,0,[1.1,.8,.5]),ball(.13,'#ffd23f',.13,0,0,[1.1,.8,.5]),ball(.07,'#f0a020',0,0,.03));b.position.set(.42,.66,.22);b.rotation.z=-.5;H.add(b);
  [-1,1].forEach(q=>{H.add(ball(.05,'#ffd23f',q*.65,-.2,.04));for(let i=0;i<2;i++){const l=pill(.016,.06,'#2a1420',q*(.37+i*.045),.17-i*.06,.56-i*.05);l.rotation.z=-q*(.9+i*.3);H.add(l)}})}});
/* ---- the lizard: sits up like a person, big wet eyes, sticky toes ---- */
export function lizard(o){const g=new THREE.Group(),H=new THREE.Group(),c=o.skin,b=o.belly;
 g.add(ball(.42,c,0,.44,0,[.86,1.12,.8],.03),ball(.34,b,0,.42,.12,[.78,1.12,.74],.02));
 const tail=tube([[0,.18,-.2],[.25,.1,-.45],[.65,.09,-.42],[.85,.1,-.08],[.72,.12,.2],[.52,.2,.2],[.55,.34,.12]],.085,c);g.add(tail,ball(.05,c,.55,.35,.12));
 [-1,1].forEach(q=>{g.add(ball(.2,c,q*.34,.17,.08,[1,.8,1.25]));for(let i=-1;i<2;i++)g.add(pill(.036,.1,c,q*.4+i*.09,.05,.36).rotateX(1.45),ball(.055,c,q*.4+i*.115,.05,.46,[1,.7,1]))});
 H.position.set(0,1.02,.06);g.add(H);H.add(ball(.44,c,0,0,0,[1.16,.76,1],.02),ball(.36,c,0,-.08,.2,[1.08,.6,.82],.02),ball(.35,b,0,-.17,.17,[1.05,.42,.86],.01));
 [[-.2,.3,-.12],[.05,.34,-.18],[.24,.28,-.2],[-.05,.3,.08],[-.36,.1,-.2],[.38,.08,-.2]].forEach(([x,y,z],i)=>H.add(ball(.06+.02*(i%2),o.spot,x,y,z,[1.1,.4,1],0)));
 [-1,1].forEach(q=>H.add(ball(.018,'#7a3a2a',q*.07,.02,.5)));
 const eyes=[-1,1].map(q=>{const e=eye(.215,{lid:o.lid||c,iris:o.iris});e.position.set(q*.29,.24,.2);e.rotation.y=q*.16;H.add(e);return e});
 const mo=mouth(.27,{c:o.lip,h:.15,t:.017});mo.position.set(0,-.12,.475);mo.rotation.x=.12;H.add(mo);if(o.extra)o.extra(g,H);
 const arms=[-1,1].map(q=>{const u=limb(.07,c),l=limb(.058,c),h=group(ball(.08,c),...[-1,0,1].map(i=>group(pill(.028,.09,c,i*.06,.1,0),ball(.044,c,i*.075,.17,0))));g.add(u,l,h);return{u,l,h,q}});
 g.head=H;g.hand=(i,x,y,z,rz=0)=>{const a=arms[i],s=V(a.q*.3,.66,.08),h=V(x,y,z),m=s.clone().lerp(h,.5).add(V(a.q*.1,-.08,.02));a.u.set(s,m);a.l.set(m,h);a.h.position.copy(h);a.h.rotation.z=rz;return a.h};g.hand(0,-.4,.34,.36);g.hand(1,.4,.34,.36);
 g.face=f=>{eyes.forEach(e=>{e.open(f.open??.72);e.look(f.lx||0,f.ly||0)});mo.set(f.talk||0,f.wide??1,f.sad)};return g}
export const GEK=()=>lizard({skin:'#e3a878',belly:'#fbe3bf',spot:'#b8703f',iris:'#f5b21c',lip:'#8a4a34',extra:(g)=>{const t=group(ball(.055,'#d8263a',0,0,.02,[1,.8,.6]),mesh(lump(new THREE.ConeGeometry(.085,.3,4,2),.004),'#d8263a',0,-.17,.0));t.children[1].rotation.x=Math.PI;t.children[1].scale.z=.35;t.position.set(0,.74,.37);t.rotation.x=-.12;g.add(t)}});
export const SIS=()=>lizard({skin:'#e9a7a0',belly:'#ffe6d8',spot:'#c8646a',iris:'#58c878',lip:'#a02a4a',extra:(g,H)=>{const b=group(ball(.12,'#7a4ae0',-.12,0,0,[1.1,.85,.5]),ball(.12,'#7a4ae0',.12,0,0,[1.1,.85,.5]),ball(.06,'#5a2ac0',0,0,.03));b.position.set(0,.42,-.04);H.add(b);[-1,1].forEach(q=>{for(let i=0;i<3;i++){const l=pill(.012,.05,'#3a1420',q*(.4+i*.035),.4-i*.05,.3-i*.04);l.rotation.z=-q*(.7+i*.3);H.add(l)}})}});
