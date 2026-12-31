"""Record every line with VoxCPM2 (Apache-2.0). Each voice is designed from a text description, not cloned from a person.
usage: python voices.py OUTDIR [ep-line ...]   e.g. fuel-3"""
import json,sys,os,time,torch,soundfile as sf
torch.set_num_threads(4)
from voxcpm import VoxCPM
D=os.path.dirname(os.path.abspath(__file__));O=sys.argv[1];only=sys.argv[2:];os.makedirs(O,exist_ok=True)
V={"dad":"A chubby middle-aged man, loud, overconfident, comedic cartoon voice","mom":"A woman in her forties, sharp, fast, sarcastic and lively",
"son":"A young man of twenty, bright, slightly lazy, cheerful","girl":"A teenage girl, high clear voice, unimpressed and sassy",
"gran":"A very old grandmother, slow, raspy, dry humour","cc":"A gossipy middle-aged woman, shrill, dramatic, very expressive, excited",
"gecko":"A deep-voiced male storyteller, calm, dry, deadpan narrator","man":"A tired adult man, nasal, bored official tone","star":"A glamorous young woman, sweet, bubbly, exaggerated advertising voice"}
REF="မင်္ဂလာပါ။ ဒီနေ့ ရာသီဥတု ကောင်းတယ်နော်။ အားလုံးပဲ နေကောင်းကြရဲ့လား။"
m=VoxCPM.from_pretrained("openbmb/VoxCPM2",load_denoiser=False,optimize=False);sr=m.tts_model.sample_rate
def go(p,**k):
    t=time.time();w=m.generate(cfg_value=2.0,inference_timesteps=10,**k);sf.write(p,w,sr);print(os.path.basename(p),round(len(w)/sr,2),'s in',round(time.time()-t),flush=True)
for c,d in V.items():
    p=f'{O}/ref-{c}.wav'
    if not os.path.exists(p) or f'ref-{c}' in only: torch.manual_seed(len(d)+len(only));go(p,text=f"({d}){REF}")
if only and all(o.startswith('ref-') for o in only): sys.exit()
for e in json.load(open(D+'/script.json')):
    for i,l in enumerate(e['lines']):
        n=f"{e['id']}-{i}";p=f'{O}/{n}.wav'
        if (only and n in only) or not os.path.exists(p): go(p,text=("(expressive, angry, shouting)" if len(l)>3 else "(expressive, comedic)")+l[1],reference_wav_path=f'{O}/ref-{l[0]}.wav')
