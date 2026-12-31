import json,sys,time,os,torch,numpy as np,soundfile as sf
torch.set_num_threads(4)
if not hasattr(torch.jit,'script'): torch.jit.script=lambda f=None,*a,**k:f
from voxcpm import VoxCPM
m=VoxCPM.from_pretrained(os.path.abspath('model'),load_denoiser=False,optimize=False)
sr=m.tts_model.sample_rate;segs=json.load(open('vid/segs.json'));os.makedirs('voice',exist_ok=True)
STY="(A Burmese man in his forties, deep low voice, slow, quiet and ominous horror storyteller)"
ref='voice/ref.wav';torch.manual_seed(7)
t=time.time()
if not os.path.exists(ref):
    txt=segs[2][3]+' '+segs[6][3]
    w=m.generate(text=STY+txt,cfg_value=2.0,inference_timesteps=10);sf.write(ref,w,sr);print('ref',len(w)/sr,time.time()-t,flush=True)
k=int(sys.argv[1]);torch.manual_seed(100+k)
for i,s in enumerate(segs):
    f=f'voice/{i:02d}.wav'
    if os.path.exists(f): continue
    t=time.time();w=m.generate(text=s[3],reference_wav_path=ref,cfg_value=2.0,inference_timesteps=10);sf.write(f,w,sr);print(s[0],round(len(w)/sr,2),round(time.time()-t),flush=True)
