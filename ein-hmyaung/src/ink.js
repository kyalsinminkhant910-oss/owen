// Colour comic printer: draws colour, light, normals and depth, then prints flat colour, dotted shadows and black ink lines.
import * as THREE from 'three';
export const rgb=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255).toFixed(3)).join(',');
/* tone: 0 black .. 1 paper. red: 0/1. id: outline group. paint: GLSL run on the resting-pose position "rp" (used for brows, lips, patterns) */
let ID=1;
export function ink(o={}){const m=new THREE.MeshLambertMaterial({color:'#fff',side:o.two?2:0});const id=o.id??(ID=(ID+7)%97+1);
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,o.uniforms||{});
  s.vertexShader='varying vec3 rp;varying float vd;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrp=position;').replace('#include <project_vertex>','#include <project_vertex>\nvd=-mvPosition.z;');
  s.fragmentShader='layout(location=1) out highp vec4 gN;varying vec3 rp;varying float vd;'+(o.decl||'')+'\n'+s.fragmentShader.replace('#include <opaque_fragment>',`vec3 col=vec3(${rgb(o.c||(o.red?'#ff3b4e':'#fff4dc'))});float tone=${(o.c||o.red?1:(o.tone??1)).toFixed(3)},red=0.,gid=${id.toFixed(1)},lit=clamp(outgoingLight.r*${(o.lit??1).toFixed(2)},0.,2.);${o.flat?'lit=1.;':''}{${o.paint||''}}\ngl_FragColor=vec4(mix(vec3(.10,.06,.16),col,clamp(tone,0.,1.)),clamp(lit,.02,${o.gloss?'2.':'1.1'}));gN=vec4(normal*.5+.5,gid+min(vd/200.,.98));`).replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','')};
 m.customProgramCacheKey=()=>JSON.stringify([o.c,o.gloss,o.tone,o.red,id,o.paint,o.lit,o.flat]);return m}
export function printer(W,H){const r=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.NoToneMapping;
 const rt=new THREE.WebGLRenderTarget(W,H,{count:2,type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});r.setClearColor(0,0);
 const U={a:{value:rt.textures[0]},b:{value:rt.textures[1]},px:{value:new THREE.Vector2(1/W,1/H)},P:{value:W/108},t:{value:0},S:{value:W/1080},redc:{value:new THREE.Color().setRGB(.90,.13,.17)}};
 const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,depthTest:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D a,b;uniform vec2 px;uniform float P,t,S;uniform vec3 redc;
 float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 vec4 cell(vec2 c,out vec4 g){g=texture2D(b,c);return texture2D(a,c);}
 float edge(vec2 c,float w){vec4 g=texture2D(b,c);float e=0.;for(int i=0;i<8;i++){float k=float(i)*.7854;vec2 o=vec2(cos(k),sin(k))*w*px;vec4 q=texture2D(b,c+o);float d0=fract(g.a)*200.,d1=fract(q.a)*200.;float id=step(.5,abs(floor(g.a)-floor(q.a)));float dz=smoothstep(.012,.03,abs(d1-d0)*max(abs(g.z*2.-1.),.04)/max(min(d0,d1),.5));float dn=smoothstep(.55,.9,distance(g.xyz,q.xyz)*1.7);e=max(e,max(id,max(dz,dn*.9)));}return e;}
 void main(){vec2 p=u/px;/* hand wobble */vec2 w=(vec2(n(p/(26.*S)+t*7.),n(p/(26.*S)+50.+t*7.))-.5)*3.*S*px;vec4 g=texture2D(b,u+w*.6);vec4 c=texture2D(a,u+w*.6);if(c.a<.01)c=vec4(1.,.95,.8,1.);
 vec2 r=mat2(.7071,.7071,-.7071,.7071)*p/P;float d=length(fract(r)-.5),aa=1./P;
 float L=c.a+(n(p/(12.*S))-.5)*.03;vec3 base=c.rgb;float lum=dot(base,vec3(.3,.59,.11));
 /* shadow = same colour, richer and cooler; never grey */vec3 sh=mix(vec3(lum),base,1.25)*vec3(.62,.50,.78);vec3 deep=sh*vec3(.66,.60,.82);
 float k1=1.-smoothstep(.50,.98,L);float r1=sqrt(k1)*.72;float s1=max(1.-smoothstep(r1-aa,r1+aa,d),1.-smoothstep(.46,.52,L));if(k1<.03)s1=0.;
 float k2=1.-smoothstep(.10,.34,L);float r2=sqrt(k2)*.6;float s2=1.-smoothstep(r2-aa,r2+aa,d);if(k2<.03)s2=0.;
 vec3 o=mix(base,sh,clamp(s1,0.,1.));o=mix(o,deep,s2);float hi=smoothstep(1.16,1.20,L);o=mix(o,mix(o,vec3(1.,.98,.88),.5),hi);
 o*=1.-.025*n(p/(2.2*S));float th=mix(1.8,3.4,n(p/(70.*S)))*S;float e=edge(u+w,th);gl_FragColor=vec4(mix(o,vec3(.09,.04,.13),e),1.);}`}));const S2=new THREE.Scene();S2.add(q);const oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 return{el:r.domElement,r,U,draw(s,cam,t=0){U.t.value=t;r.setRenderTarget(rt);r.clear();r.render(s,cam);r.setRenderTarget(null);r.render(S2,oc)}}}
