"""Placeholder timing (no voices yet) so scenes can be previewed. usage: draft_timing.py <episode_dir>"""
import json,sys,pathlib
ep=pathlib.Path(sys.argv[1]); d=json.load(open(ep/"script.json")); t=d["lead"]; o=[]
for l in d["lines"]:
    n=max(1.6,len(l["text"])*.062); o.append({**l,"s":round(t,3),"e":round(t+n,3),"env":[.7*(i//4%2) for i in range(int(n*30)+1)]}); t+=n+l["gap"]
json.dump(o,open(ep/"timing.json","w"),ensure_ascii=False); print(round(t,1)); print([(x["id"],x["s"],x["e"]) for x in o])
