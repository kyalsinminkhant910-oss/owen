// Motion + drawing toolkit. Everything is a pure function of time, so frames can render in parallel.
const TAU=Math.PI*2, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,k)=>a+(b-a)*k;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};
// spring step response: the source of all overshoot / settle in the films
function step(t,w,z){ if(t<=0)return 0; if(z>=1)return 1-Math.exp(-w*t)*(1+w*t);
  const d=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*t)*(Math.cos(d*t)+z*w/d*Math.sin(d*t)); }
// sp: a value that chases a list of [time,target] with spring dynamics (w=speed, z=damping; 1 = no overshoot)
function sp(t,keys,w=7,z=.62){let v=keys[0][1];for(let i=1;i<keys.length;i++)v+=(keys[i][1]-keys[i-1][1])*step(t-keys[i][0],w,z);return v;}
const h1=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
function ns(x,seed=0){const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(h1(i+seed*57),h1(i+1+seed*57),u)*2-1;}
let c; const setCtx=x=>c=x;
function rgba(h,a){const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`}
function mix(a,b,k){k=clamp(k);const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16),f=s=>Math.round(lerp(p>>s&255,q>>s&255,k));return '#'+((1<<24)+(f(16)<<16)+(f(8)<<8)+f(0)).toString(16).slice(1)}
function glow(x,y,r,col,a,op='lighter'){if(a<=0||r<=0)return;c.save();c.globalCompositeOperation=op;const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,rgba(col,a));g.addColorStop(.25,rgba(col,a*.55));g.addColorStop(.55,rgba(col,a*.17));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();}
function lin(x0,y0,x1,y1,...s){const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach(([o,k])=>g.addColorStop(o,k));return g}
function rad(x,y,r,...s){const g=c.createRadialGradient(x,y,0,x,y,r);s.forEach(([o,k])=>g.addColorStop(o,k));return g}
// smooth closed shape through points
function blob(p,fill){const n=p.length;c.beginPath();for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],d=p[(i+1)%n],e=p[(i+2)%n];
  if(!i)c.moveTo(b[0],b[1]);c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1]);}
  c.closePath();if(fill){c.fillStyle=fill;c.fill();}}
function el(x,y,rx,ry,fill,rot=0){c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,TAU);c.fillStyle=fill;c.fill();}
function rr(x,y,w,h,r,fill){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();}
function ln(pts,w,col,cap='round'){c.beginPath();c.moveTo(...pts[0]);if(pts.length===2)c.lineTo(...pts[1]);else if(pts.length===3)c.quadraticCurveTo(...pts[1],...pts[2]);else c.bezierCurveTo(...pts[1],...pts[2],...pts[3]);c.lineWidth=w;c.strokeStyle=col;c.lineCap=cap;c.lineJoin='round';c.stroke();}
const bez=(a,b,d,e,k)=>{const m=1-k;return[0,1].map(i=>m*m*m*a[i]+3*m*m*k*b[i]+3*m*k*k*d[i]+k*k*k*e[i])};
// tapered, boneless limb along a bezier
function limb(a,b,d,e,w0,w1,fill,wob=0,t=0){const L=[],R=[],N=26;for(let i=0;i<=N;i++){const k=i/N,p=bez(a,b,d,e,k),q=bez(a,b,d,e,Math.min(1,k+.01)),q0=bez(a,b,d,e,Math.max(0,k-.01));
  let dx=q[0]-q0[0],dy=q[1]-q0[1],l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const w=lerp(w0,w1,k)/2,o=Math.sin(k*9-t*4)*wob*Math.sin(k*Math.PI);
  L.push([p[0]-dy*(w+o),p[1]+dx*(w+o)]);R.unshift([p[0]+dy*(w-o),p[1]-dx*(w-o)]);}
  c.beginPath();[...L,...R].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=fill;c.fill();}
function hand(x,y,ang,s,curl,fill,claw=0){c.save();c.translate(x,y);c.rotate(ang);c.scale(s,s);
  for(let i=0;i<4;i++){const a=(i-1.5)*.27*(1-curl*.5),l=(i===1||i===2?56:47)*(1+claw*.45),bx=20*Math.cos(a),by=(i-1.5)*12,k=curl*1.7;
    ln([[bx,by],[bx+l*.55*Math.cos(a),by+l*.55*Math.sin(a)],[bx+l*(.55*Math.cos(a)+.5*Math.cos(a+k)),by+l*(.55*Math.sin(a)+.5*Math.sin(a+k))]],13-claw*3,fill);}
  ln([[0,-14],[18,-36],[36,-36+curl*16]],14,fill);el(8,0,27,25,fill);c.restore();}
