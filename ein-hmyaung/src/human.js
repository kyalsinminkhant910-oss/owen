// Loads a rigged human (163 bones + face muscles), dresses it, and plays motion-capture recordings on it.
import * as THREE from 'three';import {ink} from 'look';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion();
export async function loadHuman(name,look){const [J,B]=await Promise.all([fetch(`/src/../models/${name}.json`).then(r=>r.json()),fetch(`/src/../models/${name}.bin`).then(r=>r.arrayBuffer())]);
 const bones=J.bones.map(([n])=>{const b=new THREE.Bone();b.name=n;return b}),idx={},head={},tail={};
 J.bones.forEach(([n,p,...c],i)=>{idx[n]=i;head[n]=V(c[0],c[1],c[2]);tail[n]=V(c[3],c[4],c[5]);const o=p<0?V(0,0,0):V(...J.bones[p].slice(2,5));bones[i].position.copy(head[n]).sub(o);if(p>=0)bones[p].add(bones[i])});
 const G=new THREE.Group();J.bones.forEach(([n,p],i)=>p<0&&G.add(bones[i]));G.updateMatrixWorld(true);const skel=new THREE.Skeleton(bones);const parts={},E={L:V(...J.joints['eye.L']),R:V(...J.joints['eye.R'])};
 for(const k in J.parts){const p=J.parts[k],g=new THREE.BufferGeometry(),f=(o,T)=>new T(B,o[0],o[1]);
  const pos=f(p.pos,Float32Array).slice();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(f(p.idx,Uint32Array),1));g.setAttribute('skinIndex',new THREE.BufferAttribute(f(p.si,Uint8Array),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(f(p.sw,Float32Array),4));g.computeVertexNormals();
  if(look.fit&&look.fit[k]){const nn=g.attributes.normal;for(let i=0;i<pos.length;i+=3){const o=look.fit[k](pos[i],pos[i+1],pos[i+2],nn.array[i],nn.array[i+1],nn.array[i+2]);pos[i]=o[0];pos[i+1]=o[1];pos[i+2]=o[2]}g.computeVertexNormals()}
  /* mark the inside of the mouth: skin that has other skin in front of it */
  if(k==='skin'){const nv=pos.length/3,inn=new Float32Array(nv),ix=g.index.array,y0=E.L.y-1.0,y1=E.L.y-.46,ok=i=>Math.abs(pos[i*3])<.6&&pos[i*3+1]>y0-.15&&pos[i*3+1]<y1+.15&&pos[i*3+2]>.2,T=[];for(let i=0;i<ix.length;i+=3)if(ok(ix[i])&&ok(ix[i+1])&&ok(ix[i+2]))T.push([ix[i],ix[i+1],ix[i+2]]);
   for(let v=0;v<nv;v++){if(!ok(v)||Math.abs(pos[v*3])>.44||pos[v*3+2]<.78||pos[v*3+1]>y1||pos[v*3+1]<y0)continue;const x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2];for(const[a,b,c]of T){const ax=pos[a*3],ay=pos[a*3+1],bx=pos[b*3],by=pos[b*3+1],cx=pos[c*3],cy=pos[c*3+1],d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(d)<1e-9)continue;const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/d,w=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/d;if(u<0||w<0||u+w>1)continue;if(u*pos[a*3+2]+w*pos[b*3+2]+(1-u-w)*pos[c*3+2]>z+.012){inn[v]=1;break}}}for(let v=0;v<nv;v++)if(inn[v]){pos[v*3]*=.78;pos[v*3+2]-=.10}g.setAttribute('inn',new THREE.BufferAttribute(inn,1))}
  const names=Object.keys(p.morph);if(names.length){g.morphTargetsRelative=true;g.morphAttributes.position=names.map(m=>new THREE.BufferAttribute(f(p.morph[m],Float32Array),3))}
  const mt=look.mat[k];if(!mt)continue;const me=new THREE.SkinnedMesh(g,ink(typeof mt==='function'?mt(E,J.joints):mt));me.frustumCulled=false;me.castShadow=k!=='lashes';me.receiveShadow=k!=='eyes'&&k!=='teeth';me.names=names;G.add(me);me.bind(skel,new THREE.Matrix4());parts[k]=me}
 const b=n=>bones[idx[n]];const H={g:G,b,parts,J,E,head,tail,
  face(o){for(const k in parts){const m=parts[k];m.names.forEach((n,i)=>m.morphTargetInfluences[i]=o[n]||0)}},
  /* put on something rigid: worn on a bone, given in resting coordinates */
  wear(mesh,bone){const a=new THREE.Group();a.position.copy(head[bone]).negate();a.add(mesh);b(bone).add(a);return mesh},
  look(x,y){b('eye.L').rotation.set(-y,x,0);b('eye.R').rotation.set(-y,x,0)},
  rest(){bones.forEach(q=>q.quaternion.identity())}};return H}
/* ---- motion capture ---- */
export async function loadBVH(url){const t=(await (await fetch(url)).text()).split(/\r?\n/);const J=[];let st=[],i=0,cur=null,end=false;for(;i<t.length;i++){const p=t[i].trim().split(/\s+/);if(p[0]==='ROOT'||p[0]==='JOINT'){cur={n:p[1],p:st.length?st[st.length-1]:-1,off:null,ch:[],end:null};J.push(cur);st.push(J.length-1);end=false}else if(p[0]==='End'){end=true;st.push(st[st.length-1])}else if(p[0]==='OFFSET'){const o=V(+p[1],+p[2],+p[3]);if(end)J[st[st.length-1]].end=o;else cur.off=o}else if(p[0]==='CHANNELS')cur.ch=p.slice(2);else if(p[0]==='}'){st.pop();end=false}else if(p[0]==='MOTION')break}
 const n=+t[i+1].split(/\s+/)[1],F=t.slice(i+3,i+3+n).map(l=>l.trim().split(/\s+/).map(Number));const ix={};J.forEach((j,k)=>ix[j.n]=k);J.forEach((j,k)=>{j.dir=null});J.forEach(j=>{});
 return{J,ix,n,fps:120,at(f){const d=F[Math.max(1,Math.min(n-1,Math.round(f)))];let c=0;const W=[],pos=V(0,0,0);J.forEach((j,k)=>{const q=Q(),e=Math.PI/180;for(const h of j.ch){const v=d[c++];if(h==='Xposition')pos.x=v;else if(h==='Yposition')pos.y=v;else if(h==='Zposition')pos.z=v;else q.multiply(Q().setFromAxisAngle(h[0]==='X'?V(1,0,0):h[0]==='Y'?V(0,1,0):V(0,0,1),v*e))}W[k]=j.p<0?q:W[j.p].clone().multiply(q)});return{W,pos}}}}
const MAP=[['root','Hips'],['spine05','LowerBack'],['spine04','LowerBack'],['spine03','Spine'],['spine02','Spine1'],['spine01','Spine1'],['neck01','Neck','Neck1'],['neck02','Neck1','Head'],['head','Head'],
 ...['L','R'].flatMap(s=>{const S=s==='L'?'Left':'Right';return[['clavicle.'+s,S+'Shoulder',S+'Arm','shoulder01.'+s],['upperarm01.'+s,S+'Arm',S+'ForeArm','lowerarm01.'+s],['lowerarm01.'+s,S+'ForeArm',S+'Hand','wrist.'+s],['wrist.'+s,S+'Hand',S+'HandIndex1','finger3-1.'+s],['upperleg01.'+s,S+'UpLeg',S+'Leg','lowerleg01.'+s],['lowerleg01.'+s,S+'Leg',S+'Foot','foot.'+s],['foot.'+s,S+'Foot',S+'ToeBase','toe2-1.'+s]]})];
export function play(H,M,f){const s=M.at(f);H.rest();for(const [b,j,child,tb] of MAP){const D=s.W[M.ix[j]].clone();if(child&&tb){const c=M.J[M.ix[child]].off.clone();if(c.lengthSq()>1e-6){const a=H.head[tb].clone().sub(H.head[b]).normalize();if(!b.startsWith('clavicle')&&!b.startsWith('foot'))D.multiply(Q().setFromUnitVectors(a,c.normalize()))}}
  const k=H.b(b);let w=Q();const ch=[];for(let q=k.parent;q&&q.isBone;q=q.parent)ch.unshift(q);ch.forEach(q=>w.multiply(q.quaternion));k.quaternion.copy(w.invert().multiply(D))}return s.pos}
const worldQ=k=>{const w=Q(),c=[];for(let q=k;q&&q.isBone;q=q.parent)c.unshift(q);c.forEach(q=>w.multiply(q.quaternion));return w};
const worldP=(H,k)=>{const p=V(0,0,0);let q=k;while(q&&q.isBone){p.applyQuaternion(q.quaternion).add(q.position);q=q.parent}return p};
/* turn a bone so it points along dir (character space) */
export function setWorld(H,n,q){const k=H.b(n);k.quaternion.copy(worldQ(k.parent).invert().multiply(q))}
export {worldQ,worldP};
/* two-bone arm/leg reach: wrist goes to T, elbow bends toward pole */
export function reach(H,s,T,pole,arm=true){const [A,B,C]=arm?['upperarm01.'+s,'lowerarm01.'+s,'wrist.'+s]:['upperleg01.'+s,'lowerleg01.'+s,'foot.'+s];const a=worldP(H,H.b(A)),l1=H.head[B].distanceTo(H.head[A]),l2=H.head[C].distanceTo(H.head[B]);const d=T.clone().sub(a);const L=Math.min(d.length(),(l1+l2)*.995);d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),y=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),e=a.clone().addScaledVector(d,x).addScaledVector(p,y),w=a.clone().addScaledVector(d,L);
 const aim=(n,c,from,to)=>setWorld(H,n,Q().setFromUnitVectors(H.head[c].clone().sub(H.head[n]).normalize(),to.clone().sub(from).normalize()));aim(A,B,a,e);aim(B,C,e,w);return w}
/* orient the hand: fingers along f, palm facing p */
export function hand(H,s,f,p,curl=0,thumb=0){const F=H.head['finger3-1.'+s].clone().sub(H.head['wrist.'+s]).normalize(),ac=H.head['finger5-1.'+s].clone().sub(H.head['finger2-1.'+s]).normalize(),N=F.clone().cross(ac).normalize().multiplyScalar(s==='L'?1:-1),B0=new THREE.Matrix4().makeBasis(F,N,F.clone().cross(N)),f1=f.clone().normalize(),n1=p.clone().addScaledVector(f1,-p.dot(f1)).normalize(),B1=new THREE.Matrix4().makeBasis(f1,n1,f1.clone().cross(n1));const q=Q().setFromRotationMatrix(B1.multiply(B0.transpose()));setWorld(H,'wrist.'+s,q);
 const ax=F.clone().cross(N).normalize();for(let i=2;i<6;i++)for(let j=1;j<4;j++)H.b(`finger${i}-${j}.${s}`).quaternion.setFromAxisAngle(ax,(Array.isArray(curl)?curl[i-2]:curl)*[.9,1.1,.7][j-1]);for(let j=1;j<4;j++)H.b(`finger1-${j}.${s}`).quaternion.setFromAxisAngle(ax,thumb*.5)}
export {V,Q};
