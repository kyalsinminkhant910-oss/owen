import json,sys,torch,soundfile as sf,librosa,re,difflib,glob,os
torch.set_num_threads(4)
from transformers import Wav2Vec2ForCTC,AutoProcessor
p=AutoProcessor.from_pretrained('asr',target_lang='mya');m=Wav2Vec2ForCTC.from_pretrained('asr',target_lang='mya',ignore_mismatched_sizes=True)
s=json.load(open('ep2/segs.json'));n=lambda x:re.sub(r'[\s၊။]','',x)

for x in s:
    if len(sys.argv)>1 and x[0] not in sys.argv[1:]: continue
    w,_=librosa.load(f'ep2/voice/{x[0]}.wav',sr=16000)
    with torch.no_grad():o=m(**p(w,sampling_rate=16000,return_tensors='pt')).logits
    h=p.decode(o.argmax(-1)[0]);print('R',x[0],round(len(w)/16000,1),round(difflib.SequenceMatcher(None,n(x[3]),n(h)).ratio(),2),'\n  ',n(x[3]),'\n  ',h)
