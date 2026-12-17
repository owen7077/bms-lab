"""Create static chart data from the four supplied CSVs, preserving the recorded time axis."""
from pathlib import Path
import csv,json,math
folder=Path(__file__).resolve().parent/'dist/data'
def load(file):
    with (folder/(file+'.csv')).open(encoding='utf-8-sig') as f:
        return list(csv.reader(f))[1:]
cycle=load('gia_dinh')
assert len(cycle)==3301
assert all(i==int(float(r[0])) for i,r in enumerate(cycle))
cycle=[[round(float(r[k]),10) for k in (1,2,5)] for r in cycle]
z=.8
v=0
for i,(amp,soc,voltage) in enumerate(cycle):
    assert abs(z-soc)<1e-9 and abs(3.2+z-amp*.012-v-voltage)<1e-9
    z-=(.95 if amp<0 else 1)*amp/(3600*4.2)
    v=math.exp(-.1)*v+(1-math.exp(-.1))*.010*amp
pulse=[]
for index,(name,expected) in enumerate([('kiem_tra_cheo',216),('doi_chieu_12_cell',108),('xung_va_du_doan',18)]):
    rows=load(name);assert len(rows)==expected
    group={}
    for row in rows:
        cell='A'+row[0].lstrip('A')
        if index==2: row.insert(1,'3.7')
        voltage=row[1]
        numbers=[round(float(v)*1000,8) for v in row[5:]]
        group.setdefault(voltage,{}).setdefault(cell,[]).append([round(float(row[3]),7)]+numbers)
    for key,table in group.items():
        assert all(len(r)==6 for r in table.values())
        points=sum(table.values(),[])
        errors=[round(math.sqrt(sum((r[j]-r[1])**2 for r in points)/len(points)),2) for j in range(2,len(points[0]))]
        if index==0:assert errors=={'4.0':[4.96,1.64,.98],'3.7':[4.39,1.36,.53],'3.4':[4.77,1.73,1.23]}[key]
        if index==1:assert errors=={'4.0':[4.89,.49,.74],'3.7':[4.39,.58,.58],'3.4':[4.63,.58,.88]}[key]
        print(name,key,'mV:',errors, 'tmax',max(p[0] for p in points), 'range',min(min(p[1:]) for p in points),max(max(p[1:]) for p in points))
    pulse.append(group)
(folder/'lab.js').write_text('// V3. Each synthetic row is [current in A, SoC, terminal voltage in V]. Pulse rows use seconds and mV.\nconst cyclic='+json.dumps(cycle,separators=(',',':'))+';\nconst pulses='+json.dumps(pulse,separators=(',',':'))+';\n')
