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
    html = '\n'.join(reader['lesson'](path))
    # Only the maintained local widgets have executable source.
    codes = re.findall(r'<script>(.*?)</script>', html, re.S)
    assert len(codes) == {'length':2, 'cube':1}.get(key,0)
    if codes:
        init.append("if(key==" + json.dumps(key) + "){\n" + "\n".join(codes) + "\n}")
    html = re.sub(r'<script>.*?</script>', '', html, flags=re.S)
    html = html.replace('<h1>', '<h3 class="rd-sub">').replace('</h1>', '</h3>')
    html = html.replace('<a href="#motion">앞 수업</a>에서는', '구슬의 이동 경로를 화살표로 그린 예에서는')
    if key == 'motion':
        html = html.replace('앞 수업에서는 같은 순간에 막대의 왼쪽 끝과 오른쪽 끝을 읽었어. 이번에는', '막대의 길이를 잴 때는 양쪽 끝을 동시에 봤지. 이제')
    if key == 'research':
        html = html.replace('먼저 두 줄을 적어 봐.', '출발점에서 어느 쪽으로 얼마나 떨어졌는지가 변위야. 오른쪽은 +, 왼쪽은 −로 적어. 실제로 지나온 길의 길이가 이동 거리야. 먼저 두 줄을 적어 봐.')
    parts[key] = html
data = json.dumps(parts,ensure_ascii=False,indent=1).replace('</','<\\/')
start, end = '/* STUDY EXAMPLES BEGIN */', '/* STUDY EXAMPLES END */'
assert src.count(start)==src.count(end)==1
payload = '\nconst exampleHTML = '+data+';\nfunction startExample(key){\n'+'\n'.join(init)+'\n}\n'
app.write_text(src.split(start)[0]+start+payload+end+src.split(end)[1], encoding='utf8')
