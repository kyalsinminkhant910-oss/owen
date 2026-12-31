"""ideas.txt -> what-if-30-days.xlsx + .csv, one post a day. usage: build.py [start YYYY-MM-DD]"""
import sys,csv,datetime as D,pathlib
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.worksheet.datavalidation import DataValidation
p=pathlib.Path(__file__).parent; d0=D.date.fromisoformat(sys.argv[1] if len(sys.argv)>1 else "2027-01-02")
H=[("Date",13),("Time (Myanmar)",12),("Status",12),("Ep",5),("Title",30),("English title",28),("When",11),("Label on screen",20),("Hook (first line spoken)",46),("Character",22),("What if...",42),("The real ending",42),("Be careful",40),("Facts checked?",16),("Link",20)]
ck={"yes":"Searched","part":"Partly","no":"Check first"}; R=[]
for i,l in enumerate(x for x in (p/"ideas.txt").read_text().splitlines() if x.strip()):
    f=l.split("|"); assert len(f)==10,(i+1,len(f)); R.append([d0+D.timedelta(i),D.time(18,45),"Rendered" if i==0 else "Idea",i+1,*f[:9],ck[f[9]],None])
assert len(R)==30 and len({r[4] for r in R})==30
w=csv.writer(open(p/"what-if-30-days.csv","w",encoding="utf-8-sig",newline="")); w.writerow([h for h,_ in H]); w.writerows(R)
wb=Workbook(); s=wb.active; s.title="What if"; s.append([h for h,_ in H]); [s.append(r) for r in R]
for i,(h,wd) in enumerate(H): s.column_dimensions[chr(65+i)].width=wd; c=s.cell(1,i+1); c.font=Font(bold=True,color="FFF4DC"); c.fill=PatternFill("solid",fgColor="1F5F6B")
for r in s.iter_rows(min_row=1):
    for c in r: c.alignment=Alignment(vertical="top",wrap_text=True)
for r in s.iter_rows(min_row=2):
    r[0].number_format="ddd d mmm"; r[1].number_format="h:mm AM/PM"; r[13].fill=PatternFill("solid",fgColor={"Searched":"CFE8D5","Partly":"FBE7B2"}.get(r[13].value,"F6CFC2"))
v=DataValidation(type="list",formula1='"Idea,Script,Rendered,Posted"'); s.add_data_validation(v); v.add("C2:C31"); s.freeze_panes="E2"; wb.save(p/"what-if-30-days.xlsx"); print(len(R),R[-1][0])
