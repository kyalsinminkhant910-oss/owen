"""Cast and record with VoxCPM2 (Apache-2.0). Voices are designed from text, never cloned from a person.
Every line gets several takes; Burmese speech recognition rejects unclear ones and the liveliest clear take wins.
usage: python voices.py OUTDIR [ep-line ...]"""
import json,sys,os,re,time,torch,torchaudio,numpy as np,soundfile as sf
torch.set_num_threads(4)
from voxcpm import VoxCPM
from transformers import Wav2Vec2ForCTC,AutoProcessor
D=os.path.dirname(os.path.abspath(__file__));O=sys.argv[1];only=sys.argv[2:];os.makedirs(O,exist_ok=True)
V={"gran":("An 80 year old Burmese grandmother, thin raspy cracking voice, very expressive cartoon acting","အမလေး သားရယ်! ဘာဖြစ်လို့လဲ! အဘွား မသိဘူးကွယ်။"),
"scam":("A nervous greedy young man, nasal high-pitched, frantic, over-the-top cartoon villain","ဟာ! တကယ်လား! မြန်မြန်လုပ်ပါ! ဘာလို့ ကြာနေတာလဲ!"),
"dad":("A big booming fat man, loud hoarse shouting, over-the-top comedy cartoon father","ဟေ့! ဘာဖြစ်တာလဲ! ငါ ပြောသားပဲ! မြန်မြန် လာကြ!"),
"mom":("A fiery loud woman, sharp piercing voice, dramatic comedy acting, big emotional swings","ဟာ! ဘာလုပ်တာလဲ! ကျွန်မ စိတ်ဆိုးပြီနော်! ကြားလား!"),
"son":("A squeaky energetic teenage boy, cracking voice, comedy cartoon","ဟာ အဖေရာ! ဘာကြီးလဲ! ကျွန်တော် မလုပ်ချင်ဘူး!"),
"girl":("A bored sarcastic teenage girl, flat drawling, high voice","အဖေရယ်၊ တော်ပါတော့။ ရှက်စရာကြီး။"),
"cc":("A shrill hysterical middle-aged gossip lady, wildly dramatic soap opera acting, screaming and whispering","အမလေး! ကြားပြီးပြီလား! ဖြစ်မှ ဖြစ်ရလေ! မယုံနိုင်ဘူး!"),
"star":("A breathy exaggerated young woman, eerie sing-song voice","ချစ်တို့ရေ! ဒီမှာ ကြည့်ပါဦး! အရမ်း လှတယ်နော်!")}
tts=VoxCPM.from_pretrained("openbmb/VoxCPM2",load_denoiser=False,optimize=False);sr=tts.tts_model.sample_rate
d='facebook/mms-1b-all';pr=AutoProcessor.from_pretrained(d,target_lang='mya');asr=Wav2Vec2ForCTC.from_pretrained(d,target_lang='mya',ignore_mismatched_sizes=True).eval()
n=lambda s:re.sub(r'[^\u1000-\u1049\u1050-\u109f]','',s)
def cer(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a):
        q=[i+1]
        for j,y in enumerate(b):q.append(min(q[-1]+1,p[j+1]+1,p[j]+(x!=y)))
        p=q
    return p[-1]/max(1,len(a))
def lively(x):  # spread of pitch (semitones) plus spread of loudness
    y=torchaudio.functional.resample(torch.tensor(x),sr,16000).numpy();f0=[];en=[]
    for i in range(0,len(y)-640,240):
        w=y[i:i+640]-y[i:i+640].mean();e=(w**2).mean()**.5;en.append(e)
        if e<.015:continue
        a=np.correlate(w,w,'full')[639:];k=32+np.argmax(a[32:230])
        if a[k]>.45*a[0]:f0.append(12*np.log2(16000/k/100))
    return float(np.subtract(*np.percentile(f0,[90,10]))) if len(f0)>8 else 0.
def take(text,prompt,ref,cfg,seed):
    torch.manual_seed(seed);k=dict(reference_wav_path=ref) if ref else {}
    x=np.asarray(tts.generate(text=(f'({prompt})' if prompt else '')+text,cfg_value=cfg,inference_timesteps=10,**k),dtype=np.float32)
    y=torchaudio.functional.resample(torch.tensor(x),sr,16000)
    with torch.no_grad():h=pr.decode(asr(**pr(y.numpy(),sampling_rate=16000,return_tensors='pt')).logits.argmax(-1)[0])
    return x,cer(n(text),n(h)),lively(x),h
def best(name,text,plan):
    r=[]
    for a in plan:
        r.append(take(text,*a));ok=[q for q in r if q[1]<=.33]
        if len(ok)>=3:break
    ok=[q for q in r if q[1]<=.33];b=max(ok,key=lambda q:min(q[2],18)-q[1]*20) if ok else min(r,key=lambda q:q[1])
    sf.write(f'{O}/{name}.wav',b[0],sr);print(name,len(r),'takes cer',round(b[1],2),'range',round(b[2],1),'st',round(len(b[0])/sr,2),'s',b[3],flush=True)
for c,(p,t) in V.items():
    if not os.path.exists(f'{O}/ref-{c}.wav') or f'ref-{c}' in only:best(f'ref-{c}',t,[(p,None,2.0,s) for s in(1,2,3,4)])
for e in json.load(open(D+'/script.json')):
    for l in e['lines']:
        m=f"{e['id']}-{l['k']}";R=f"{O}/ref-{l['w']}.wav"
        if l['w'] and (m in only or not os.path.exists(f'{O}/{m}.wav')):best(m,l['my'],[(l['st'],R,2.0,11),(l['st'],R,2.6,12),('',R,2.0,13),(l['st'],R,1.6,14),('',R,2.6,15)])
