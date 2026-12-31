// The people: what they wear, their hair and the ink on their faces.
import * as THREE from 'three';import {ink,rgb} from 'look';import {loadHuman,V} from './human.js';
const n3=(x,y,z)=>Math.sin(x*2.1+y*1.3)*Math.cos(z*2.4-x)+.5*Math.sin(y*4.1+z*3.3);
const face=(o)=>E=>({id:3,c:o.skin,lit:1,paint:`lit=lit*.86+.16;
 vec3 eL=vec3(${E.L.toArray().map(q=>q.toFixed(3))}),eR=vec3(${E.R.toArray().map(q=>q.toFixed(3))});vec3 e=rp.x>0.?eL:eR;float sx=(rp.x-e.x)*sign(rp.x);
 if(rp.z>.55){float bx=(sx+.21)/${o.bl.toFixed(2)};float by=rp.y-e.y-${o.by.toFixed(3)}-.075*sin(clamp(bx,0.,1.)*2.5)+.05*bx;float th=${o.bw.toFixed(3)}*smoothstep(-.02,.14,bx)*(1.-smoothstep(.55,1.02,bx)*.85);if(bx>0.&&bx<1.02&&abs(by)<th)tone=0.;}
 {float ck=length((vec3(abs(rp.x),rp.yz)-vec3(eL.x+.16,eL.y-.55,eL.z+.12))*vec3(1.,1.25,.7));col=mix(col,vec3(${rgb(o.blush)}),${o.ba??.4}*(1.-smoothstep(.12,.38,ck)));vec2 m=vec2(rp.x/${o.lw},(rp.y-eL.y+${o.ly})/.105);if(rp.z>eL.z&&length(m)<1.)col=mix(col,vec3(${rgb(o.lip)}),${o.la??.7}*(1.-smoothstep(.6,1.,length(m))));}`});
const eyeball=E=>({id:5,lit:1.05,c:'#fffdf6',paint:`vec3 c=rp.x>0.?vec3(${E.L.toArray().map(q=>q.toFixed(3))}):vec3(${E.R.toArray().map(q=>q.toFixed(3))});vec3 d=normalize(rp-c);float r=length(d.xy);lit=max(lit,.93);if(d.z>0.){if(r<.50)tone=0.;if(r<.44&&r>.24)col=vec3(.50,.26,.12),tone=1.;if(length(d.xy-vec2(-.14,.16))<.12){tone=1.;lit=1.4;}}`});
/* a cut-and-sewn shirt: smooth hem, sleeves and collar trimmed in the shader */
const shirt=(o)=>(E,J)=>({...o,two:1,paint:`vec3 q=vec3(abs(rp.x),rp.yz),e=vec3(${J.el.join(',')}),h=vec3(${J.sh.join(',')});float a=dot(q-h,e-h)/dot(e-h,e-h);if(length(q-h-a*(e-h))>.98)a=q.x<h.x+.2?0.:9.;vec2 n=vec2(rp.x/.78,(rp.y-${J.neck01[1].toFixed(2)}-.42-.30*(1.-smoothstep(-.6,.9,rp.z)))/${(o.nk||.62).toFixed(2)});float cl=length(n);if(a>${J.cut.toFixed(2)}||rp.y<${(J.hem+.95).toFixed(2)}||(cl<1.&&rp.y>${(J.neck01[1]-.9).toFixed(2)}))discard;${o.paint||''}if(cl<1.13&&rp.y>${(J.neck01[1]-1).toFixed(2)}){tone=min(tone,.2);red=0.;}if(a>${(J.cut-.045).toFixed(3)})tone*=.25;`});
/* locks of hair: tapered curved clumps */
export function lock(p,dir,len,r,bend=V(0,-1,0),m){const a=p.clone(),d=dir.clone().normalize(),b=a.clone().addScaledVector(d,len*.5),c=a.clone().addScaledVector(d,len).addScaledVector(bend,len*.35),cu=new THREE.QuadraticBezierCurve3(a,b,c),g=new THREE.TubeGeometry(cu,10,r,7),P=g.attributes.position;for(let i=0;i<=10;i++){const u=i/10,q=cu.getPoint(u),k=Math.sin(Math.PI*Math.min(1,.28+u*.72))*(1-u*.35);for(let j=0;j<=7;j++){const n=i*8+j;P.setXYZ(n,q.x+(P.getX(n)-q.x)*k,q.y+(P.getY(n)-q.y)*k,q.z+(P.getZ(n)-q.z)*k)}}g.computeVertexNormals();const e=new THREE.Mesh(g,m);e.castShadow=true;return e}
const cap=(H,c,s,m,cut)=>{const g=new THREE.SphereGeometry(1,40,28),P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(cut)[x,y,z]=cut(x,y,z);P.setXYZ(i,c.x+x*s[0],c.y+y*s[1],c.z+z*s[2])}g.computeVertexNormals();const e=new THREE.Mesh(g,m);e.castShadow=e.receiveShadow=true;return H.wear(e,'head')};
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
export async function PHYO(){const H=await loadHuman('phyo',{
 fit:{shirt:(x,y,z,a,b,c)=>{const l=.09+.1*Math.max(0,Math.min(1,(4-y)/4));const k=Math.max(.15,Math.min(1,(y-.9)/1.4));return[x+a*l*k,y+b*.05*k,z+c*l*k+.02*n3(x*2,y*2,z)]},skirt:(x,y,z,a,b,c)=>[x+a*.2,y+.6,z+c*.2]},
 mat:{skin:face({bl:.52,by:.27,bw:.066,skin:'#d48a58',blush:'#e0603f',ba:.22,la:.5,lip:'#b0523f',lw:'.27',ly:'.82'}),eyes:eyeball,teeth:{id:7,lit:1.2,c:'#fffdf2'},tongue:{id:8,red:1},lashes:null,
  shirt:shirt({id:11,c:'#ff4338'}),skirt:{id:13,c:'#1f8f6a',paint:'float q=step(.5,fract(rp.x*1.1+.1))*.5+step(.5,fract(rp.y*1.1))*.5;tone=1.;col=q>.9?vec3(.06,.27,.36):q>.4?vec3(.12,.56,.50):vec3(.98,.84,.36);'}}});
 const m=ink({id:4,c:'#241a2c',lit:1.1,gloss:1}),h=V(0,(H.E.L.y+.55),H.E.L.z-1.0);cap(H,h,[.86,.86,1.0],m,(x,y,z)=>{if(z>.2&&y<.25){const k=(.25-y);z=Math.max(.02,z-k*1.5)}if(y<-.35)y=-.35+(y+.35)*.55;return[x,y,z]});
 for(let i=0;i<64;i++){const a=i*2.4,r=Math.sqrt((i+.5)/64),x=Math.cos(a)*r*.84,z=Math.sin(a)*r*.94,y=Math.sqrt(Math.max(0,1-r*r*.94))*.82;const o=V(x,y,z),p=h.clone().add(o.clone().multiplyScalar(.9));const fr=z>.55;H.wear(lock(p,o.clone().normalize().add(V(.25+rnd()*.5,fr?.3:.5,fr?.55:.05)),.42+rnd()*.3,.13+rnd()*.05,V(.2,fr?-1.0:-.4,.2),m),'head')}
 return H}
export async function NINI(){const H=await loadHuman('nini',{
 fit:{shirt:(x,y,z,a,b,c)=>[x+a*.06,y+b*.03,z+c*.06],skirt:(x,y,z,a,b,c)=>[x+a*.07,y+.75,z+c*.07]},
 mat:{skin:face({bl:.48,by:.26,bw:.03,skin:'#f6bd92',blush:'#ff7f7a',lip:'#e0304f',lw:'.24',ly:'.80'}),eyes:eyeball,teeth:{id:7,lit:1.2,c:'#fffdf2'},tongue:{id:8,red:1},lashes:{id:3,tone:0},
  shirt:shirt({id:11,c:'#ffd23c',paint:'vec2 g=fract(rp.xy*vec2(1.7)+vec2(step(1.,mod(rp.y*1.7,2.))*.5,0.))-.5;if(length(g)<.17)col=vec3(1.,.36,.55);'}),skirt:{id:13,c:'#7a3df0'}}});
 const m=ink({id:4,c:'#5a2340',lit:1.1,gloss:1}),h=V(0,(H.E.L.y+.48),H.E.L.z-.98);cap(H,h,[.9,.88,1.02],m,(x,y,z)=>{if(z>.25&&y<.35){const k=.35-y;z=Math.max(.02,z-k*1.6)}return[x,y,z]});
 for(let i=0;i<38;i++){const u=i/37*2-1,a=u*2.25,x=Math.sin(a)*.86,z=-Math.cos(a)*.92,p=h.clone().add(V(x,.05+rnd()*.25,z));H.wear(lock(p,V(x*.35,-1,z*.25+(-.12)),1.9+rnd()*.5,.2,V(-x*.25,0,.1),m),'head')}
 for(let i=0;i<14;i++){const u=i/13*2-1,p=h.clone().add(V(u*.3,.84-.1*u*u,.18));H.wear(lock(p,V(u*.55+.1,-.25,1),.5+.1*Math.abs(u),.13,V(u*.35,-2.1,.1),m),'head')}
 return H}
