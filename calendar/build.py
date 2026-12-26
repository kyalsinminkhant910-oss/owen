"""stories.txt -> schedule.json + schedule.csv. usage: build.py [start YYYY-MM-DD]"""
import sys,csv,json,datetime,pathlib
p=pathlib.Path(__file__).parent; d0=datetime.date.fromisoformat(sys.argv[1] if len(sys.argv)>1 else "2026-12-28")
K="title_my title_en era hook_my scare silly sad".split(); rows=[]
for i,l in enumerate(x for x in (p/"stories.txt").read_text().splitlines() if x.strip()):
    f=l.split("|"); assert len(f)==7,(i,len(f),l); r=dict(zip(K,f)); rows.append({"ep":i+1,"date":str(d0+datetime.timedelta(i//2)),"time_mmt":["12:15","20:45"][i%2],**r})
assert len(rows)==60 and all(len({r[k] for r in rows})==60 for k in("title_my","title_en","hook_my","scare","silly","sad"))
json.dump(rows,open(p/"schedule.json","w"),ensure_ascii=False,indent=1)
w=csv.DictWriter(open(p/"schedule.csv","w",encoding="utf-8-sig",newline=""),rows[0].keys()); w.writeheader(); w.writerows(rows)
import collections; print(len(rows),"unique",collections.Counter(r["era"] for r in rows),rows[-1]["date"])
