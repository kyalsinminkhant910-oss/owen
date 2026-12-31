# "Who pays?" : two friends fight to pay the bill, until somebody says yes. One scene, acted, no explaining.
import json,os
L=[]
def a(w,my,en,st,gap=.1,cap=None):L.append(dict(k=len(L)+1,w=w,my=my,en=en,st=st,gap=gap,**({'cap':cap} if cap else {})))
def q(k,d):L.append(dict(k=k,w='',d=d))
a('htoo','ဟေ့! ငါ ရှင်းမယ်!',"Hey! I'M paying!",'loud, generous, laughing, very natural',.0)
a('phyo','ဟာ! မဟုတ်တာ အစ်ကို! ကျွန်တော် ရှင်းမယ်!',"No way, brother! I'M paying!",'loud, friendly, insisting, natural',-.05)
a('htoo','ငါက အကြီးကွ! ငါ ရှင်းမယ်!',"I'm OLDER! I'M paying!",'louder, insisting, pulling hard, out of breath',-.05)
a('phyo','မရဘူး! မရဘူး! ကျွန်တော် ရှင်းမယ်!',"No! NO! I'M PAYING!",'shouting, straining, pulling hard',.05)
a('aun','ကဲ! ဘယ်သူ ရှင်းမှာလဲ!',"RIGHT! So WHO is paying?!",'loud, sharp, impatient shop owner',.0)
q('s1',2.6)
a('htoo','မင်း... အရမ်း ရှင်းချင်နေတာ မဟုတ်လား။','You... really wanted to pay, right?','very quiet, sweet, awkward, sheepish',.35)
a('phyo','အကြီးကို... လေးစားရမယ်လေ။','One must... respect elders.','very quiet, polite, awkward, sheepish',1.0)
a('gek','ခုနကတော့ နှစ်ယောက်လုံး သူဌေး။','A minute ago, both were millionaires.','dry, flat, deadpan',.35)
q('s2',2.0)
for i,l in enumerate([l for l in L if l['w']]):l['k']=i+1
json.dump(dict(id='bill',tail=0,my='ဘယ်သူ ရှင်းမှာလဲ',en='Who is paying?',lines=L),open(os.path.dirname(os.path.abspath(__file__))+'/script.json','w'),ensure_ascii=False,indent=1)
