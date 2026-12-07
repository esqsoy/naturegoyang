"""Count local materials in actual reading order. Presence does not imply mastery."""
import json
from pathlib import Path
import re
import runpy

root = Path(__file__).resolve().parents[1]
nodes, by, _, num = runpy.run_path(str(root / 'tools/content-check.py'))['load_nodes']()
app = (root / 'app/naturegoyang.html').read_text(encoding='utf8')
order = json.loads(re.search(r'^const PATH=(.*?);', app, re.M)[1])
if len(set(order)) != len(order) or set(order) != set(by):
    raise ValueError('앱의 단원과 읽기 순서가 일치하지 않음')
needs = {}
for i, key in enumerate(order, 1):
    if num.get(key) != i:
        raise ValueError(f'단원 번호 확인 필요 {key} {i}')
    folder = root / 'content' / key
    needs[key] = []
    for file in ('lesson.md', 'cards.json', 'check.md', 'quiz.json'):
        path = folder / file
        value = path.read_text(encoding='utf8').strip() if path.is_file() else ''
        if not value or (file.endswith('.json') and not json.loads(value)):
            needs[key].append(file)
print('앱 단원', len(order), '· 파일 보유 수 기준, 검수와 배포는 별도')
for file in ('lesson.md', 'cards.json', 'check.md', 'quiz.json'):
    print(file, sum(file not in v for v in needs.values()))
print('원고를 채울 순서')
for key, missing in needs.items():
    if 'lesson.md' in missing:
        print(num[key], key, by[key]['t'])
