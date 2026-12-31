import json
H="home";D="den";A="alley"
def L(k,w,my,en,st,stage,**o):return dict(k=k,w=w,my=my,en=en,st=st,stage=stage,**o)
def S(k,d,sfx,stage):return dict(k=k,w="",d=d,sfx=sfx,stage=stage)
def g(bg,cast,**o):return dict(bg=bg,cast=cast.split(),**o)
low="low, tough, dead serious, slow threatening pauses";yell="tough man suddenly shouting, voice cracking upward"
E=[dict(id="power",my="မီး ၃ မိနစ်",en="Three minutes of power",lines=[
L(1,"dad","ဟေ့ကောင်တွေ။ ငါ တစ်ခါပဲ ပြောမယ်။","Listen up. I'm only saying this once.",low,g(H,"dad:pot",z=1.9,dark=1),gap=.7,sfx="boom"),
L(2,"dad","မီးက သုံးမိနစ်ပဲ လာမယ်။ မှားရင်၊ ထမင်းမစားရဘူး။","Power comes for three minutes. Mess up, and nobody eats.",low,g(H,"dad:pot",z=1.6,dark=1),gap=.6),
L(3,"mom","ထမင်းအိုး။ အဆင်သင့်။","Rice cooker. Ready.","deadly serious soldier, curt",g(H,"mom:cool",z=1.7,dark=1),sfx="hit"),
L(4,"son","ဖုန်း ဆယ့်လေးလုံး။ အဆင်သင့်။","Fourteen phones. Ready.","serious soldier, curt",g(H,"son:cool+phone",z=1.7,dark=1),sfx="hit",gap=.9),
L(5,"dad","ဆယ့်လေးလုံး? မင်း ဖုန်းဆိုင် ဖွင့်ထားတာလား!","Fourteen?! You running a phone shop, you ▇▇▇?!",yell,g(H,"son:shock+phone dad:pot",dark=1,shake=1),bleep=1),
L(6,"gran","ငါ့ပန်ကာကို ထိရင်၊ သေမယ်။","Touch my fan and you die.","cold, slow, menacing old mafia boss",g(H,"gran:cool",z=1.9,dark=1),gap=.8,sfx="boom"),
L(7,"dad","မီးလာပြီဟေ့! လုပ်! လုပ်! လုပ်!","POWER'S ON! GO! GO! GO!",yell,g(H,"girl son:phone+shock dad:pot mom:shock gran:cool",shake=2),sfx="on",gap=.1),
L(8,"mom","နှိပ်လိုက်ပြီ! နှိပ်လိုက်ပြီ!","I PRESSED IT! I PRESSED IT!","screaming in panic, very fast",g(H,"mom:shock",z=1.4,shake=2,fx="cooker"),sfx="boing",gap=.1),
L(9,"dad","ငါတို့ နိုင်ပြီကွ!","WE WON!","tough man screaming with joy, nearly crying",g(H,"dad:pot mom",shake=1,fx="confetti"),gap=.1),
S("s1",1.2,"off",g(H,"dad:pot mom:shock",dark=2)),
L(10,"son","အဖေ။ ကျွန်တော့်ဖုန်းတွေ ဘယ်မှာလဲ။","Dad. Where are my phones?","quiet, nervous",g(H,"son dad:pot",dark=1),gap=1.1),
L(11,"mom","ထမင်းအိုးထဲမှာ။ ကျက်နေပြီ။","In the rice cooker. They're done.","flat, horrified whisper",g(H,"mom:shock",z=1.4,dark=1,fx="cooked"),sfx="boom",gap=.7),
L(12,"dad","ဒါဆို၊ ဆန်က ဘယ်မှာလဲ။","So... where's the rice?",low,g(H,"dad:pot",z=1.9,dark=1),gap=.8),
L(13,"girl","အားသွင်းထားတယ်။ အားပြည့်နေပြီ။","Charging. It's at 100 percent.","bored, flat, unimpressed",g(H,"girl",z=1.4,dark=1,fx="ricebag"),sfx="ding",gap=.5),
S("s2",1.6,"ring",g(H,"son:shock dad:pot mom:shock",dark=1,fx="cookring")),
L(14,"dad","မကိုင်နဲ့။ ငါ့အကြွေးရှင် ဖြစ်မယ်။","Don't answer it. It might be the guy I owe money.",low,g(H,"dad:pot",z=1.8,dark=1),gap=.9)]),
dict(id="scam",my="လူလိမ် vs ဘွားဘွား",en="Scammer vs Grandma",lines=[
L(1,"scam","အဘွား။ ဒါ ဘဏ်ကနော်။ မလှုပ်နဲ့။","Grandma. This is the bank. Don't move.","fake tough, serious, threatening",g(D,"scam:phone+cool",z=1.5),sfx="boom",gap=.6),
L(2,"gran","သားရယ်၊ အဘွားမှာ သိန်းတစ်ထောင်ပဲ ရှိတာ။","Oh dear. I only have one hundred million kyats.","sweet frail innocent old lady",g(H,"gran:phone",z=1.5),gap=.1),
S("s1",1.3,"scratch",g(D,"scam:phone+shock",z=1.9)),
L(3,"scam","အဘွား။ ကျွန်တော် အဘွားကို ချစ်တယ်။","Grandma. I love you.","dead serious, deep emotion, slow",g(D,"scam:phone",z=1.8,fx="cash"),gap=.7),
L(4,"gran","ချစ်ရင်၊ ဖုန်းဘေလ် တစ်သောင်း ဖြည့်ပေး။","If you love me, top up my phone. Ten thousand.","sweet old lady",g(H,"gran:phone",z=1.5)),
L(5,"scam","ဖြည့်ပြီးပြီ။ အိုတီပီပေး။","Done. Now the OTP.","fast, businesslike",g(D,"scam:phone+cool",z=1.5,fx="m1"),sfx="coin"),
L(6,"gran","မီတာခလည်း ကျန်သေးတယ်။","There's still the electric bill.","sweet innocent old lady",g(H,"gran:phone",z=1.6)),
L(7,"scam","ဆောင်ပြီးပြီ! အိုတီပီပေးတော့!","PAID! Give me the OTP!","losing patience, shouting",g(D,"scam:phone+shock",z=1.6,shake=1,fx="m2"),sfx="coin",gap=.6),
L(8,"gran","ဆန်တစ်အိတ်။","One sack of rice.","flat, calm, demanding",g(H,"gran:phone",z=1.9)),
L(9,"scam","အဘွား! ကျွန်တော် ထမင်းဖိုးတောင် မကျန်တော့ဘူး!","GRANDMA! I can't even afford LUNCH now, ▇▇▇!","sobbing, screaming, voice breaking",g(D,"scam:phone",z=1.6,shake=2,fx="m3 tears"),bleep=1,sfx="coin"),
S("s2",1.2,"tick",g(D,"scam:phone",z=1.9,fx="zero0")),
L(10,"scam","နေဦး။ လူလိမ်က ကျွန်တော်လေ။","Wait. I'M the scammer.","slow realisation, quiet, confused",g(D,"scam:phone+shock",z=1.9),gap=.8),
L(11,"gran","သား။ မင်းက ဒီနေ့ ငါးယောက်မြောက်ပဲ ရှိသေးတယ်။","Son. You're only number five today.","cold, slow, low, menacing mafia boss",g(H,"gran:cool+phone",z=1.9,dark=1),sfx="boom",gap=.7),
L(12,"gran","နောက်တစ်ယောက် ခေါ်လိုက်။","Bring me the next one.","cold mafia boss giving an order",g(H,"girl:phone son:phone dad:pot+phone mom:phone gran:cool+phone",fx="callsign"),sfx="hit",gap=.9),
L(13,"scam","အဘွား။ အလုပ်ခေါ်သေးလား။","Grandma. Are you hiring?","small, humble, sincere",g(D,"scam:phone",z=1.9),gap=.9)]),
dict(id="price",my="ဈေးမေးမိတဲ့ည",en="Never ask the price",lines=[
L(1,"cc","အရင် ဈေးမေးတဲ့ကောင်။ ပြန်မလာတော့ဘူး။","The last guy who asked the price. He never came back.","slow terrified whisper, horror story",g(A,"cc:cool",z=1.5),sfx="drone",gap=.7),
L(2,"mom","ငါ အင်္ကျီဈေး မေးနေတာ!","I'M ASKING ABOUT A SHIRT, ▇▇▇!","furious, shouting",g(A,"mom cc:cool",fx="shirt"),sfx="scratch",bleep=1),
L(3,"cc","ရှူး! သူတို့ ကြားသွားမယ်!","SHHH! They'll hear you!","panicked loud whisper",g(A,"mom cc:shock",z=1.3,shake=1)),
L(4,"mom","ဘယ်သူတွေလဲ!","WHO?!","angry shout",g(A,"mom",z=1.8),gap=.4),
S("s1",1.4,"boom",g(A,"mom:shock cc:shock",fx="eyes")),
L(5,"star","ဈေးလေး၊ သိချင်လို့ပါ။","Price... pleeease...","creepy slow zombie moan",g(A,"son:zom star:zom man:zom",z=1.2,fx="pm"),gap=.3),
L(6,"dad","နောက်ဆုတ်! အားလုံး အင်ဘောက်ထဲ ဝင်!","GET BACK! EVERYBODY INTO THE INBOX!",yell,g(A,"dad:pot",z=1.6,shake=2,fx="speed"),sfx="siren",gap=.5),
L(7,"cc","ကောင်းပြီ။ သုံးထောင်။ ဘယ်သူ့မှ မပြောနဲ့။","Fine. Three thousand. Tell no one.","slow trembling whisper, revealing a deadly secret",g(A,"cc:cool",z=1.9),gap=.3),
S("s2",1.2,"boom",g(A,"mom:shock cc:shock",fx="flash")),
L(8,"mom","သုံးထောင်? ဈေးကြီးလိုက်တာ။ မဝယ်တော့ဘူး။","Three thousand? Too expensive. Never mind.","casual, breezy, dismissive",g(A,"mom cc:shock"),sfx="scratch",gap=.9),
L(9,"cc","ငါ ဒီဈေးကို အသက်နဲ့ ကာကွယ်ထားတာ!","I GUARDED THAT PRICE WITH MY LIFE!","screaming, sobbing, heartbroken",g(A,"cc",z=1.7,shake=2,fx="tears"),gap=1.0),
L(10,"dad","အစ်မ။ ငါ့ဆိုဒ် ရှိလား။","Sister. You got that in my size?",low,g(A,"dad:pot cc:shock",fx="shirt"),gap=.4),
S("s3",1.3,"boom",g(A,"cc:shock",z=2.1))])]
json.dump(E,open('script.json','w'),ensure_ascii=False,indent=0)
