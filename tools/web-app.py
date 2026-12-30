"""Build the independent reader in a separate directory. Only registered material is included."""
import argparse
import json
import re
import shutil
from pathlib import Path

root = Path(__file__).resolve().parents[1]
p = argparse.ArgumentParser()
p.add_argument('output', type=Path)
p.add_argument('--assets', type=Path, help='Directory with math/ and pdfjs/ browser libraries')
args = p.parse_args()
out = args.output.resolve()
if out == root or out in root.parents or (root / 'content') in out.parents:
    raise SystemExit('원본 밖의 출력 폴더를 골라 줘.')
out.mkdir(exist_ok=True, parents=True)
if args.assets:
    for name in ('math', 'pdfjs'):
        shutil.copytree(args.assets / name, out / name, dirs_exist_ok=True)
for name in ('math/katex.min.js', 'pdfjs/pdf.min.mjs', 'pdfjs/pdf.worker.min.mjs'):
    if not (out / name).is_file():
        raise SystemExit('수식·PDF 도구 폴더를 --assets로 지정해 줘. ' + name)

def read(f):
    return (root/f).read_text(encoding='utf-8')

def write(f, s):
    (out/f).write_text(s, encoding='utf-8')

def load(f):
    return json.loads(read(f))

def dump(d):
    return json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')

app = read('app/naturegoyang.html')
order = json.loads(re.search(r'^const PATH=(\[.*?\]);', app, re.M)[1])
ids = {f.parent.name for f in (root/'content').glob('*/lesson.md')}
assert ids <= set(order) and len(set(order)) == len(order)
units = [u for u in order if u in ids]
# 전체 순서를 따라가는 글은 지도와 따로 바뀔 수 있으므로 빌드할 때 확인한다.
trail = {}
for file in sorted((root/'web').glob('road-*.json')):
    data = load(file)
    assert not trail.keys() & data.keys(), file
    trail.update(data)
primers = load('web/primers.json')
parallel = load('web/parallel.json')
bilingual_body = load('web/parallel-body.json')
for u, paragraphs in bilingual_body.items():
    source = read(Path('content')/u/'lesson.md')
    # The last page and the spaced review come from the reading path, not the manuscript.
    i_unit = units.index(u)
    extra = {trail[u][key] for key in ('q', 'a', 'lead')}
    if i_unit >= 3:
        previous = trail[units[i_unit-3]]
        extra.update(previous[key] for key in ('q', 'a'))
        if 'apply' in previous:
            for key in ('q', 'a'):
                changed = previous['apply'][key]
                assert changed.strip() and changed != previous[key], (u, key)
                extra.add(changed)
    # Each paragraph with footnotes is followed by its translated notes in reading order.
    texts = [' '.join(ko for en, ko in paragraph) for paragraph in paragraphs]
    marker = r'\[\^(\d+)\]'
    for i, paragraph in enumerate(paragraphs):
        ko_text = texts[i]
        assert re.findall(marker, ko_text) == re.findall(marker, ' '.join(en for en, ko in paragraph)), u
        if re.match(marker, ko_text):
            assert '^[' + re.sub('^' + marker + ' ', '', ko_text) + ']' in source, (u, ko_text)
        else:
            for j, number in enumerate(re.findall(marker, ko_text), 1):
                prefix = '[^' + number + '] '
                assert texts[i+j].startswith(prefix), (u, prefix)
                ko_text = ko_text.replace(prefix.strip(), '^[' + texts[i+j][len(prefix):] + ']', 1)
            assert ko_text in source or ko_text in source.replace('\n> ', ' ') or ko_text in extra, ('본문 번역 확인', u, ko_text[:24])
        assert all(en and ko and en.count('$')%2 == ko.count('$')%2 == 0 for en,ko in paragraph), u
for u, pairs in parallel.items():
    source = read(Path('content')/u/'lesson.md').split('## 핵심 질문',1)[1].split('## 원리',1)[0]
    assert ' '.join(source.split()) == ' '.join(ko for en, ko in pairs), ('첫 질문 번역 확인', u)
    assert all(en.strip() and en.count('$')%2 == 0 for en, ko in pairs), u
assert set(trail) == ids, ('단원별 마무리', set(trail) ^ ids)
assert set(primers) == set(order)-ids, '미집필 단원의 짧은 설명을 확인한다'
for i, u in enumerate(units):
    item = trail[u]
    assert item['next'] == (units[i+1] if i+1<len(units) else None), ('다음 단원', u)
    assert all(item[k].strip() and item[k].count('$')%2 == 0 for k in ('q','a','lead')), u
pages, cards, quizzes = {}, {}, {}
for u in units:
    folder = Path('content')/u
    pages[u] = read(folder/'lesson.md')
    cards[u] = [c for c in load(folder/'cards.json') if not c.get('x')]
    if (root/folder/'quiz.json').exists():
        quizzes[u] = [q for q in load(folder/'quiz.json') if not q.get('x')]
    for group in (cards[u], quizzes.get(u, [])):
        assert len(group) == len({item['id'] for item in group}), u
(out/'img').mkdir(exist_ok=True)
paths = set(re.findall(r'\bimg/[\w-]+\.jpg', app + '\n'.join(pages.values())))
for name in paths:
    shutil.copyfile(root/'app'/name, out/name)
shutil.copyfile(root/'app/img/CREDITS.md', out/'img/CREDITS.md')
visuals = ['visual'] + sorted(p.stem for p in (root/'web').glob('visual-*.js'))
for name in ('library.js','library.css','study.css','study.js','reading.css','reading.js','practice.js','records.js','parallel.js','parallel-scenes.js','journey.js','journey.css','visual.css',*(v+'.js' for v in visuals)):
    shutil.copyfile(root/'web'/name, out/name)
app = re.sub(r'^<(?:link |script src=|meta name=).*$', '', app, flags=re.M)
def change(old, new):
    global app
    assert app.count(old) == 1, old
    app = app.replace(old, new)

change('READY=boot();', 'READY=Promise.resolve();')
change('const body=withBooks(sv.id,chunkLesson(sv.lesson.md));','const body=chunkLesson(sv.lesson.md);')
change('const done=R.passed[R.i]||!isNew;', 'const done=R.revealed;')
change('R.typed&&!done?', 'R.typed?')
change('이미 통과한 점검이야.', '내가 쓴 답과 풀이에서 같은 부분과 빠진 부분을 찾아봐.')
change('if(e.isComposing||e.keyCode===229)',"if(document.querySelector('dialog[open]')||e.isComposing||e.keyCode===229)")
head = """<!doctype html><html lang="ko"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#173e40"><link rel="icon" href="data:,">
<link rel="stylesheet" href="library.css"><script src="math/katex.min.js"></script>"""
write('course.js','const parallelBody='+dump(bilingual_body)+',parallelText='+dump(parallel)+';\nconst trail='+dump(trail)+',primers='+dump(primers)+';\nconst studyPages='+dump(pages)+';\nObject.assign(CARDS,'+dump(cards)+');\nObject.assign(QUIZ_BANK,'+dump(quizzes)+');\n')
scripts = ''.join('<script src="'+s+'.js"></script>' for s in ['course','library','records','practice',*visuals,'parallel','parallel-scenes','journey','reading','study'])
write('study.html',head+app+'<link rel="stylesheet" href="study.css"><link rel="stylesheet" href="visual.css"><link rel="stylesheet" href="journey.css"><link rel="stylesheet" href="reading.css">'+scripts+'</html>')
write('index.html','<!doctype html><html lang="ko"><meta charset="utf-8"><title>과학고양</title><script>location.replace("study.html"+location.search+location.hash)</script><a href="study.html">과학고양 열기</a></html>')
print(len(pages), '단원',sum(map(len,cards.values())), '장',len(quizzes),'개 은행',sum(map(len,quizzes.values())), '문제',len(paths),'개 그림')
