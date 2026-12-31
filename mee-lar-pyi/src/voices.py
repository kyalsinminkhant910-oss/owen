"""Cast and record with VoxCPM2 (Apache-2.0). Voices are designed from text, never cloned from a person.
Every line gets several takes; Burmese speech recognition rejects unclear ones and the liveliest clear take wins.
usage: python voices.py OUTDIR refs|lines|pick [name ...]   (order: refs, pick, lines, pick)"""
import json,sys,os,re,glob,torch,torchaudio,numpy as np,soundfile as sf
torch.set_num_threads(4)
from voxcpm import VoxCPM
from transformers import Wav2Vec2ForCTC,AutoProcessor
D=os.path.dirname(os.path.abspath(__file__));O=sys.argv[1];MODE=sys.argv[2];only=sys.argv[3:];TAKES=int(os.environ.get('TAKES','3'));os.makedirs(O,exist_ok=True)
V={"gran":("An 80 year old Burmese grandmother, thin raspy cracking voice, very expressive cartoon acting","အမလေး သားရယ်! ဘာဖြစ်လို့လဲ! အဘွား မသိဘူးကွယ်။"),
"scam":("A nervous greedy young man, nasal high-pitched, frantic, over-the-top cartoon villain","ဟာ! တကယ်လား! မြန်မြန်လုပ်ပါ! ဘာလို့ ကြာနေတာလဲ!"),
"dad":("A gruff young man in his late twenties, deep rough street voice, dead serious, tough and threatening, sudden jumps from low growl to cracking shout, long pauses, unintentionally funny","ဟေ့ကောင်။ ငါပြောတာ နားထောင်။ ဘာလုပ်နေတာလဲ! ငါ စိတ်မရှည်တော့ဘူးနော်။"),
"mom":("A fiery loud woman, sharp piercing voice, dramatic comedy acting, big emotional swings","ဟာ! ဘာလုပ်တာလဲ! ကျွန်မ စိတ်ဆိုးပြီနော်! ကြားလား!"),
"son":("A squeaky energetic teenage boy, cracking voice, comedy cartoon","ဟာ အဖေရာ! ဘာကြီးလဲ! ကျွန်တော် မလုပ်ချင်ဘူး!"),
"girl":("A bored sarcastic teenage girl, flat drawling, high voice","အဖေရယ်၊ တော်ပါတော့။ ရှက်စရာကြီး။"),
"cc":("A shrill hysterical middle-aged gossip lady, wildly dramatic soap opera acting, screaming and whispering","အမလေး! ကြားပြီးပြီလား! ဖြစ်မှ ဖြစ်ရလေ! မယုံနိုင်ဘူး!"),
"uncle":("A shy polite soft-spoken man in his sixties, gentle slightly hoarse voice, hesitant","ဟို၊ အနှောင့်အယှက် ဖြစ်သွားရင် တောင်းပန်ပါတယ်ခင်ဗျာ။"),
"star":("A breathy exaggerated young woman, eerie sing-song voice","ချစ်တို့ရေ! ဒီမှာ ကြည့်ပါဦး! အရမ်း လှတယ်နော်!")}
if MODE!="pick":tts=VoxCPM.from_pretrained("openbmb/VoxCPM2",load_denoiser=False,optimize=False)
sr=48000
if MODE=='pick':d='facebook/mms-1b-all';pr=AutoProcessor.from_pretrained(d,target_lang='mya');asr=Wav2Vec2ForCTC.from_pretrained(d,target_lang='mya',ignore_mismatched_sizes=True).eval()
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
def rec(name,text,plan):  # stage 1: record takes only, so the two models never share memory
    for j,(p,ref,cfg,seed) in enumerate(plan):
        f=f'{O}/takes/{name}@{j}.wav'
        if os.path.exists(f):continue
        torch.manual_seed(seed);k=dict(reference_wav_path=ref) if ref else {}
        x=np.asarray(tts.generate(text=(f'({p})' if p else '')+text,cfg_value=cfg,inference_timesteps=8,max_len=170,**k),dtype=np.float32);sf.write(f,x,sr);print(name,j,round(len(x)/sr,2),flush=True)
def pick(name,text):  # stage 2: clearest lively take wins
    r=[]
    for f in sorted(glob.glob(f'{O}/takes/{name}@*.wav')):
        x,_=sf.read(f,dtype='float32');y=torchaudio.functional.resample(torch.tensor(x),sr,16000)
        with torch.no_grad():h=pr.decode(asr(**pr(y.numpy(),sampling_rate=16000,return_tensors='pt')).logits.argmax(-1)[0])
        r.append((x,cer(n(text),n(h)),lively(x),h))
    ok=[q for q in r if q[1]<=.33];b=max(ok,key=lambda q:min(q[2],18)-q[1]*20) if ok else min(r,key=lambda q:q[1])
    sf.write(f'{O}/{name}.wav',b[0],sr);print(name,len(r),'takes cer',round(b[1],2),'range',round(b[2],1),'st',round(len(b[0])/sr,2),'s',b[3],flush=True)
LN=[(f"{e['id']}-{l['k']}",l) for e in json.load(open(D+'/script.json')) for l in e['lines'] if l['w']]
os.makedirs(O+'/takes',exist_ok=True)
if MODE=='refs':
    for c,(p,t) in V.items():os.path.exists(f'{O}/ref-{c}.wav') or rec('ref-'+c,t,[(p,None,2.0,s) for s in(1,2,3)])
if MODE=='lines':
    for m,l in LN:
        R=f"{O}/ref-{l['w']}.wav";rec(m,l['my'],[(l['st'],R,2.0,11),(l['st'],R,2.6,12),('',R,2.0,13),('',R,2.6,14),(l['st'],R,1.6,15)][:5 if m in only else TAKES])
if MODE=='pick':
    for m,t in [('ref-'+c,V[c][1]) for c in V]+[(m,l['my']) for m,l in LN]:
        if glob.glob(f'{O}/takes/{m}@*.wav') and (not only or m in only):pick(m,t)
