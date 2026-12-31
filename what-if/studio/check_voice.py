"""Transcribe wavs with a Burmese speech recogniser and report character match + pitch.
usage: check_voice.py <asr_dir> <json: [[wav,text],...]>"""
import sys,json,difflib,re,torch,numpy as np,librosa
from transformers import WhisperForConditionalGeneration as M, WhisperProcessor as P
p=P.from_pretrained(sys.argv[1]); m=M.from_pretrained(sys.argv[1],torch_dtype=torch.bfloat16).eval()
n=lambda s:re.sub(r"[\s၊။,.?!…/]","",s)
for f,t in json.load(open(sys.argv[2])):
    a,_=librosa.load(f,sr=16000); parts=[]   # phrase by phrase: the recogniser gives up at long pauses
    for b,e in librosa.effects.split(a,top_db=32):
        if parts and b-parts[-1][1]<2400: parts[-1][1]=e
        else: parts.append([b,e])
    h=""
    for b,e in parts:
        if e-b<2400: continue
        x=p(np.pad(a[b:e],3200),sampling_rate=16000,return_tensors="pt").input_features.to(torch.bfloat16)
        with torch.no_grad(): h+=p.batch_decode(m.generate(x,language="my",task="transcribe",max_new_tokens=200),skip_special_tokens=True)[0]+" / "
    f0=librosa.yin(a,fmin=65,fmax=500,sr=16000); r=librosa.feature.rms(y=a)[0]; k=min(len(r),len(f0))
    v=f0[:k][r[:k]>r.max()*.25]
    print(f.split('/')[-1], f"{len(a)/16000:.1f}s match={difflib.SequenceMatcher(None,n(t),n(h)).ratio():.2f} f0={np.median(v):.0f}±{v.std():.0f} | {h}",flush=True)
