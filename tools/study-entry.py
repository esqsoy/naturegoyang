"""Rebuild the first-page activities inside the original Claude app."""
from pathlib import Path
import json
import re
import runpy

root = Path(__file__).resolve().parents[1]
reader = runpy.run_path(str(root / 'tools/entry-reader.py'))
app = root / 'app/naturegoyang.html'
src = app.read_text(encoding='utf8')
parts = {}
init = []
for path, key, _ in reader['LESSONS']:
    html = '\n'.join(reader['lesson'](path, for_app=True))
    # Only the maintained local widgets have executable source.
    codes = re.findall(r'<script>(.*?)</script>', html, re.S)
    assert len(codes) == (2 if key in ('length','cube') else 1), key
    if codes:
        init.append("if(key==" + json.dumps(key) + "){\n" + "\n".join(codes) + "\n}")
    html = re.sub(r'<script>.*?</script>', '', html, flags=re.S)
    html = html.replace('<h1>', '<h3 class="rd-sub">').replace('</h1>', '</h3>')
    parts[key] = html
data = json.dumps(parts,ensure_ascii=False,indent=1).replace('</','<\\/')
start, end = '/* STUDY EXAMPLES BEGIN */', '/* STUDY EXAMPLES END */'
assert src.count(start)==src.count(end)==1
payload = '\nconst exampleHTML = '+data+';\nfunction startExample(key){\n'+'\n'.join(init)+'\n}\n'
app.write_text(src.split(start)[0]+start+payload+end+src.split(end)[1], encoding='utf8')
