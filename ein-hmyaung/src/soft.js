// Normal 3D animated-film look: real materials, soft light, contact shadows, smooth edges. Same interface as ink.js.
import * as THREE from 'three';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export const rgb=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255).toFixed(3)).join(',');
/* roughness by outline group: skin, hair, eyes, teeth, cloth, lizard ... */
const R={3:.52,4:.42,5:.08,7:.2,8:.3,11:.88,13:.85,21:.5,22:.5,23:.5,24:.3,26:.07,27:.18,28:.45,41:.95,42:.95,43:.38,44:.95,45:.45,52:.9,53:.9,54:.9,61:.25};
export function ink(o={}){const id=o.id??0,m=new THREE.MeshPhysicalMaterial({color:'#fff',roughness:R[id]??.7,side:o.two?2:0,envMapIntensity:1});if([5,26].includes(id)){m.clearcoat=1;m.clearcoatRoughness=.03}if([11,13,54].includes(id)){m.sheen=.5;m.sheenRoughness=.6}
 const skin=id===3;m.onBeforeCompile=s=>{s.vertexShader='varying vec3 rp;varying float vd;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrp=position;').replace('#include <project_vertex>','#include <project_vertex>\nvd=-mvPosition.z;');
  s.fragmentShader='layout(location=1) out highp vec4 gN;varying vec3 rp;varying float vd;'+(o.decl||'')+'\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 col=vec3(${rgb(o.c||(o.red?'#ff3b4e':'#fff4dc'))});float tone=${(o.c||o.red?1:(o.tone??1)).toFixed(3)},red=0.,lit=1.;{${o.paint||''}}col=mix(vec3(.07,.04,.06),col,clamp(tone,0.,1.));col=pow(col,vec3(2.2));diffuseColor.rgb=col;`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  ${o.flat?'totalEmissiveRadiance+=col*.75;':''}${skin?'{float fr=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.5);totalEmissiveRadiance+=col*vec3(.10,.035,.02)+vec3(.30,.07,.03)*fr*.35;}':''}`)
  .replace('#include <opaque_fragment>','#include <opaque_fragment>\ngN=vec4(normal*.5+.5,vd);').replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','')};
 m.customProgramCacheKey=()=>'s'+JSON.stringify([o.c,o.red,o.tone,id,o.paint,o.flat]);return m}
export function printer(W,H){const r=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.NoToneMapping;r.setClearColor(0x9fdcff,1);
 const rt=new THREE.WebGLRenderTarget(W,H,{count:2,type:THREE.HalfFloatType,samples:4}),ao=new THREE.WebGLRenderTarget(W>>1,H>>1);const pm=new THREE.PMREMGenerator(r),env=pm.fromScene(new RoomEnvironment(),.04).texture;
 const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),pass=(U,f)=>{const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:f,depthTest:false,toneMapped:false})));return s};
 const UA={b:{value:rt.textures[1]},T:{value:new THREE.Vector2()}},A=pass(UA,`varying vec2 u;uniform sampler2D b;uniform vec2 T;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
 void main(){vec4 g=texture2D(b,u);vec3 n=normalize(g.xyz*2.-1.);float z=g.a;vec3 P=vec3((u*2.-1.)*T*z,-z);float o=0.,a0=h(gl_FragCoord.xy)*6.283;for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,a=a0+float(i)*2.4;vec2 q=u+vec2(cos(a),sin(a))*sqrt(f)*1.5/(z*T*2.);float zz=texture2D(b,q).a;vec3 Q=vec3((q*2.-1.)*T*zz,-zz)-P;float l=length(Q);o+=max(0.,dot(Q,n)/(l+1e-3)-.12)*(1.-smoothstep(1.2,2.6,l));}gl_FragColor=vec4(vec3(clamp(1.-o/14.*2.1,0.,1.)),1.);}`);
 const UC={a:{value:rt.textures[0]},b:{value:rt.textures[1]},o:{value:ao.texture},px:{value:new THREE.Vector2(1/W,1/H)}},C=pass(UC,`varying vec2 u;uniform sampler2D a,b,o;uniform vec2 px;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec3 c=texture2D(a,u).rgb;float z=texture2D(b,u).a,s=0.,w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 q=u+vec2(i,j)*px*2.;float k=1.-smoothstep(.1,.5,abs(texture2D(b,q).a-z));s+=texture2D(o,q).r*k;w+=k;}s/=max(w,.01);
 c*=mix(vec3(.42,.28,.40),vec3(1.),s);/* soft glow */vec3 g=vec3(0.);for(int i=0;i<12;i++){float f=float(i),q=f*2.4;g+=max(vec3(0.),texture2D(a,u+vec2(cos(q),sin(q))*sqrt(f+.5)*6.*px*(1./(px.x*1080.))).rgb-1.1);}c+=g/12.*.35;
 c=aces(c*.78);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.14);vec2 v=u-.5;c*=1.-dot(v,v)*.28;gl_FragColor=vec4(c,1.);}`);
 return{el:r.domElement,r,soft:true,env,draw(s,cam){if(!s.environment){s.environment=env;s.environmentIntensity=.38}const t=Math.tan(cam.fov*Math.PI/360);UA.T.value.set(t*cam.aspect,t);r.setRenderTarget(rt);r.clear();r.render(s,cam);r.setRenderTarget(ao);r.render(A,oc);r.setRenderTarget(null);r.render(C,oc)}}}
