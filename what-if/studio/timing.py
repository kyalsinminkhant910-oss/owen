"""Trim + level each voice line, lay them on the timeline, write timing.json and voice_track.wav. usage: timing.py <episode_dir>"""
import sys,json,pathlib,numpy as np,soundfile as sf
ep=pathlib.Path(sys.argv[1]); d=json.load(open(ep/"script.json")); SR=48000; t=d.get("lead",1.05); out=[]; clips=[]
for l in d["lines"]:
    a,sr=sf.read(ep/"voice"/f"{l['id']}.wav"); assert sr==SR; a=a if a.ndim==1 else a.mean(1)
    h=480; r=np.sqrt(np.convolve(a**2,np.ones(h)/h,'same')); on=np.where(r>r.max()*.035)[0]
    a=a[max(0,on[0]-1200):min(len(a),on[-1]+4000)]; f=min(len(a)//4,900); a[:f]*=np.linspace(0,1,f); a[-f:]*=np.linspace(1,0,f)
    r=np.sqrt(np.convolve(a**2,np.ones(h)/h,'same')); a=a*(l.get("level",.115)/np.sqrt(np.mean(a[r>r.max()*.15]**2)))
    n=int(len(a)/SR*30)+1; e=np.array([np.sqrt(np.mean(a[i*1600:(i+1)*1600]**2)) if len(a[i*1600:(i+1)*1600]) else 0 for i in range(n)]); e=np.clip(e/np.percentile(e,92),0,1)
    out.append({**l,"s":round(t,3),"e":round(t+len(a)/SR,3),"env":[round(float(x),3) for x in e]}); clips.append((t,a,l["v"])); t+=len(a)/SR+l["gap"]
json.dump(out,open(ep/"timing.json","w"),ensure_ascii=False)
w=np.zeros((int(t*SR)+SR,2)); rng=np.random.default_rng(1)
from scipy.signal import fftconvolve
def ir(T,seed):
    r=np.random.default_rng(seed); n=int(T*SR); x=r.standard_normal((n,2))*np.exp(-np.linspace(0,7,n))[:,None]; return x/np.sqrt((x**2).sum(0))
for s,a,v in clips:
    i=int(s*SR); wet={"nar":.03,"hero":.12,"brito":.10,"maph":.14,"gran":.14,"bat":.05,"hulk":.08,"bil":.08,"king":.10}.get(v,.05); st=np.stack([a,a],1); rv=fftconvolve(st,ir(1.6 if v=="hero" else .6,3),axes=0)
    w[i:i+len(st)]+=st; j=min(len(w),i+len(rv)); w[i:j]+=rv[:j-i]*wet
sf.write(ep/"voice_track.wav",w,SR); print("duration",round(t,2)); [print(o["id"],o["s"],o["e"]) for o in out]
