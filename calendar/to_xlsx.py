"""schedule.json -> schedule.xlsx"""
import json,datetime,pathlib
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.worksheet.datavalidation import DataValidation
p=pathlib.Path(__file__).parent; R=json.load(open(p/"schedule.json")); wb=Workbook(); w=wb.active; w.title="Schedule"
H=[("Date",13),("Time (Myanmar)",14),("Status",13),("Ep",6),("Title",26),("English title",28),("Hook (first line spoken)",52),("Era",10),("Scary beat",40),("Silly beat",40),("Sad ending",44),("TikTok link",24)]
w.append([h for h,_ in H])
for r in R: w.append([datetime.date.fromisoformat(r["date"]),datetime.time.fromisoformat(r["time_mmt"]),"Idea",r["ep"],r["title_my"],r["title_en"],r["hook_my"],r["era"],r["scare"],r["silly"],r["sad"],None])
for i,(h,wd) in enumerate(H): w.column_dimensions[chr(65+i)].width=wd; c=w.cell(1,i+1); c.font=Font(bold=True,color="FFF6DF"); c.fill=PatternFill("solid",fgColor="30326C"); c.alignment=Alignment(vertical="center",wrap_text=True)
for row in w.iter_rows(min_row=2):
    row[0].number_format="ddd d mmm"; row[1].number_format="h:mm AM/PM"
    for c in row: c.alignment=Alignment(vertical="top",wrap_text=True)
dv=DataValidation(type="list",formula1='"Idea,Script,Rendered,Posted"'); w.add_data_validation(dv); dv.add("C2:C61"); w.freeze_panes="A2"
wb.save(p/"schedule.xlsx")
