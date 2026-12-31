"""Comedy pacing: cut long pauses inside each voice line, then speed it up slightly without changing pitch. Run once on fresh takes.
usage: tighten.py <episode_dir> [max_pause_s] [tempo]"""
import sys,pathlib,subprocess,numpy as np,soundfile as sf
ep=pathlib.Path(sys.argv[1]);P=float((sys.argv+[0]*3)[2] or .15);T=float((sys.argv+[0]*4)[3] or 1.12)
for f in sorted((ep/'voice').glob('*.wav')):
    a,sr=sf.read(f);a=a if a.ndim==1 else a.mean(1);h=int(.02*sr);r=np.sqrt(np.convolve(a**2,np.ones(h)/h,'same'));q=r<r.max()*.045;out=[];i=0;n=len(a);k=int(P*sr)
    while i<n:
        j=i
        while j<n and q[j]==q[i]: j+=1
        s=a[i:j].copy()
        if q[i] and len(s)>k:
            x=k//2;s=np.concatenate([s[:x]*np.linspace(1,0,x),s[-x:]*np.linspace(0,1,x)])
        out.append(s);i=j
    b=np.concatenate(out);sf.write('/tmp/_tight.wav',b,sr);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/_tight.wav','-af',f'rubberband=tempo={T}','-ar','48000',str(f)],check=True);print(f.stem,round(n/sr,1),'->',round(len(b)/sr/T,1),end='; ')
