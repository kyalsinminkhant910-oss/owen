import json,sys,torch,soundfile as sf,librosa,re,difflib,glob,os
torch.set_num_threads(4)
from transformers import Wav2Vec2ForCTC,AutoProcessor
p=AutoProcessor.from_pretrained('asr',target_lang='mya');m=Wav2Vec2ForCTC.from_pretrained('asr',target_lang='mya',ignore_mismatched_sizes=True)
s=json.load(open('vid/segs.json'));n=lambda x:re.sub(r'[\s၊။]','',x)
for i in ([int(a) for a in sys.argv[1:]] or range(len(s))):
    f=f'voice/{i:02d}.wav'
    if not os.path.exists(f):continue
    w,_=librosa.load(f,sr=16000);
    with torch.no_grad():o=m(**p(w,sampling_rate=16000,return_tensors='pt')).logits
    h=p.decode(o.argmax(-1)[0]);print(i,s[i][0],round(len(w)/16000,1),round(difflib.SequenceMatcher(None,n(s[i][3]),n(h)).ratio(),2),'\n  want',s[i][3],'\n  got ',h,flush=True)
