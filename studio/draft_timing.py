"""Rough timing.json before voices exist, so the picture can be checked early. usage: draft_timing.py <episode_dir>"""
import json,math,sys
d=json.load(open(sys.argv[1]+'/script.json'));t=d.get("lead",1.05);o=[]
for l in d['lines']:
    n=.7+len(l['text'])*.055; o.append({**l,'s':t,'e':t+n,'env':[abs(math.sin(i*.7)) for i in range(int(n*30))]}); t+=n+l['gap']
json.dump(o,open(sys.argv[1]+'/timing.json','w'),ensure_ascii=False); print([(l['id'],round(l['s'],1),round(l['e'],1)) for l in o],round(t,1))
