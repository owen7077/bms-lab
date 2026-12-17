from html.parser import HTMLParser
from pathlib import Path
from collections import Counter
import json, re
class Check(HTMLParser):
 def __init__(self):
  super().__init__(); self.ids=[];self.links=[];self.buttons=[]
 def handle_starttag(self,name,attributes):
  a=dict(attributes)
  if 'id' in a: self.ids.append(a['id'])
  for attr in ['src','href']:
   if attr in a:self.links.append(a[attr])
c=Check()
c.feed(Path('index.html').read_text())
assert len(c.ids)==len(set(c.ids))
for path in c.links:
 if path.startswith('#'):assert path[1:] in c.ids,path
 else:assert Path(path).is_file(),path
print(len(c.ids),'unique ids. All static asset and link targets found')
r=json.loads(Path('sources.js').read_text().split('const references = ')[1].strip().strip(';'))
assert len(set(x[4] for x in r))==len(r)
assert len([x for x in r if x[1].startswith('TL')])==32
assert all(x[4].startswith('https://') or Path(x[4]).is_file() for x in r)
print(len(r),'distinct sources.')
for css in Path('.').glob('*.css'):
 for file in re.findall(r'url\(([^)]+)\)',css.read_text()):
  assert Path(file).is_file()
for file in Path('.').rglob('*'):
 if file.is_file(): assert file.stat().st_size>0
