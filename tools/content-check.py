#!/usr/bin/env python3
"""미리 만든 설명·카드가 앱 형식과 과학고양 규칙에 맞는지 검사한다.

    python3 -I tools/content-check.py f-measure      # 한 단원
    python3 -I tools/content-check.py --all          # content/ 아래 전부
    python3 -I tools/content-check.py f-method --related   # [[id]]로 쓸 수 있는 단원 보기
    python3 -I tools/content-check.py --upload f-method --out <폴더>   # Artifact 저장소에 올릴 JSON 만들기

규칙은 content/README.md. 오류가 있으면 1로 끝난다. 경고는 사람이 보고 판단한다.
"""
import argparse
import ast
import json
import os
import re
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
APP = os.path.join(REPO, 'app', 'naturegoyang.html')
CONTENT = os.path.join(REPO, 'content')

SECTIONS = ['핵심 질문', '원리', '예제', '흔한 오개념', '연결', '요약']  # 옛 꼴
SECTIONS_NEW = ['핵심 질문', '원리', '흔한 오개념', '연결', '요약']  # 새 꼴(26.11.28 PRINCIPLES 2-0): 예제는 목표 안
QUOTE = re.compile(r'^\s*>', re.M)


def is_new(md):
    """새 꼴: 줄 첫머리에 > 가 하나라도 있다(content/README)."""
    return bool(QUOTE.search(FENCE.sub('', md)))


def fn_check(md, errs):
    """각주 ^[…] 짝: 수식·그림 블록 밖에서 열고 같은 줄에서 닫는다."""
    for k, l in enumerate(FENCE.sub(lambda m: '\n' * m.group(0).count('\n'), md).split('\n'), 1):
        t = re.sub(r'\$[^$\n]+\$', '', l)
        i = t.find('^[')
        while i >= 0:
            d, j = 0, i + 1
            while j < len(t):
                if t[j] == '[':
                    d += 1
                elif t[j] == ']':
                    d -= 1
                    if not d:
                        break
                j += 1
            if j >= len(t):
                errs.append(f'{k}줄: 각주 ^[ 가 같은 줄에서 닫히지 않는다')
                break
            i = t.find('^[', j)
LAYERS = {'직관', '통상', '엄밀', '직관·통상', '통상·엄밀', '직관·엄밀', '직관·통상·엄밀'}
KINDS = ['정의', '기호', '법칙', '상수', '분류', '사실', '용어']
LINK = re.compile(r'\[\[([a-z]+-[a-z]+)(?:\|[^\]]*)?\]\]')
# 단원 번호처럼 보이는 "45번", "35·36번" (횟수·염색체·원자 번호 같은 것도 걸리므로 경고로만)
NUMREF = re.compile(r'(?<![\d.])\d{1,3}(?:[·~]\d{1,3})*번(?!째)')
ids_all = set()
titles = {}


CF_RE = re.compile(r'\$\$[\s\S]*?\$\$|\$[^$\n]+\$|\{\{((?:\$[^$\n]+\$|[^$\n{}])*?)\}\}')


CF_PMAX = 6  # 앱 CF_PMAX와 같게: 표시 가운데 수식 밖 한글이 이만큼 이하인 것만 빈칸(26.11.27 회의)
TERM1 = re.compile(r'\*\*([^*\n]+)\*\*\(([^)\n]+)\)')
FORM1 = re.compile(r'^[ \t]*\$\$([\s\S]+?)\$\$[ \t]*$')
SPLIT_AT = re.compile(r',?\s*\\qquad(?![a-zA-Z])|,\s*\\quad(?![a-zA-Z])')


def cf_split(t):
    """앱 cfSplit과 같게: 줄 식을 바깥 , \\quad·\\qquad에서 식마다 나눈다."""
    out, d, cur, i = [], 0, '', 0
    while i < len(t):
        ch = t[i]
        if ch == '{':
            d += 1
        elif ch == '}':
            d -= 1
        if d == 0:
            m = SPLIT_AT.match(t, i)
            if m:
                out.append(cur)
                cur = ''
                i = m.end()
                continue
        cur += ch
        i += 1
    out.append(cur)
    return [x for x in (re.sub(r',\s*$', '', x.strip()).strip() for x in out) if x]


def cf_short(x):
    """표시 {{x}}가 앱에서 빈칸이 되는가(수식만이거나 수식 밖 한글 CF_PMAX자 이하)."""
    return len(re.findall('[가-힣]', re.sub(r'\$[^$\n]+\$', '', x))) <= CF_PMAX


def cf_strip(s):
    """따라 쓸 자리 표시 {{…}}의 괄호만 지운다(수식 안의 }}는 그대로)."""
    return CF_RE.sub(lambda m: m.group(0) if m.group(1) is None else m.group(1), s)


def shown(s):
    """화면에 보이는 글: [[id|#]]는 "45번", [[id|이름]]은 이름, [[id]]는 단원 제목."""
    s = cf_strip(s)
    s = re.sub(r'\[\[([a-z]+-[a-z]+)\|#\]\]', '00번', s)
    s = re.sub(r'\[\[([a-z]+-[a-z]+)\|([^\]]*)\]\]', r'\2', s)
    return re.sub(r'\[\[([a-z]+-[a-z]+)\]\]', lambda m: titles.get(m.group(1), m.group(1)), s)


def load_nodes():
    src = open(APP, encoding='utf-8').read()
    nodes = []
    for m in re.finditer(r"^N\((.*)\);\s*$", src, re.M):
        a = ast.literal_eval('(' + m.group(1) + ')')
        nodes.append(dict(id=a[0], sym=a[1], d=a[2], tier=a[3], t=a[4], s=a[5], q=a[6], pre=a[7], ideas=a[8], obj=a[9]))
    by = {n['id']: n for n in nodes}
    ids_all.update(by)
    titles.update({k: v['t'] for k, v in by.items()})
    unlocks = {n['id']: [m['id'] for m in nodes if n['id'] in m['pre']] for n in nodes}
    # 번호: CURRICULUM.md 표(앱이 열 때 계산한 것을 뽑아 둔 것)
    num = {}
    cur = open(os.path.join(REPO, 'CURRICULUM.md'), encoding='utf-8').read()
    title2id = {n['t']: n['id'] for n in nodes}
    for row in re.finditer(r'^\|\s*(\d+)\s*\|\s*\w+\s*\|\s*([^|]+?)\s*\|', cur, re.M):
        t = row.group(2)
        if t in title2id:
            num[title2id[t]] = int(row.group(1))
    return nodes, by, unlocks, num


def related(nid, nodes, by, unlocks):
    """앱 related()와 같은 계산."""
    n = by[nid]
    s = []
    def add(x):
        if x not in s:
            s.append(x)
    for p in n['pre']:
        add(p)
        for q in by[p]['pre']:
            add(q)
    for u in unlocks[nid]:
        add(u)
    extra = [m['id'] for m in nodes if m['id'] != nid and m['d'] != n['d']
             and any(i in n['ideas'] for i in m['ideas']) and m['id'] not in s][:8]
    for x in extra:
        add(x)
    return [x for x in s if x != nid]


FENCE = re.compile(r'```[\s\S]*?```')
GFN = {'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sqrt', 'cbrt', 'abs', 'exp', 'ln', 'log', 'floor', 'ceil', 'sign', 'min', 'max'}
GSTYLE = {'c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'dash', 'dot', 'thin', 'bold', 'open', 'fill'}
GARGS = {'x': 2, 'y': 2, 'h': 1, 'equal': 0, 'nogrid': 0, 'numline': 0, 'cap': None, 'slider': None, 'f': 1, 'par': 4,
         'pt': 1, 'text': 2, 'seg': 4, 'vec': 4, 'area': 3, 'bars': 4, 'iv': 2, 'hline': 1, 'vline': 1,
         'fn': None, 'dots': 3, 'hband': 2, 'vband': 2, 'noaxes': 0, 'xticks': 0, 'yticks': 0}
IMAGES = os.path.join(REPO, 'sources', 'images.json')
IMG_LICENSES = re.compile(r'^(public domain|CC0 1\.0|CC BY(-SA)? \d\.\d)$')


def check_img(body, where, errs):
    """```img 블록(앱 17판): 자유 이용 사진·그림. src는 app/img/ 안, sources/images.json에 출처·저작자·이용 허락이 있어야 한다."""
    o = {}
    for l in body.split('\n'):
        m = re.match(r'^(\w+)\s+(.*)$', l.strip())
        if m:
            o[m.group(1)] = m.group(2).strip()
    for k in ('src', 'alt', 'cap', 'credit', 'url'):
        if not o.get(k):
            errs.append(f'{where}: {k} 줄이 없다')
    src = o.get('src', '')
    if src and not re.match(r'^img/[\w./-]+\.(jpg|jpeg|png|webp|svg)$', src, re.I):
        errs.append(f'{where}: src는 img/… 그림 파일')
        return
    if src and not os.path.exists(os.path.join(REPO, 'app', src)):
        errs.append(f'{where}: app/{src} 파일이 없다')
    reg = json.load(open(IMAGES, encoding='utf-8')).get('images', {}) if os.path.exists(IMAGES) else {}
    r = reg.get(src)
    if src and not r:
        errs.append(f'{where}: sources/images.json에 {src}가 없다')
    elif r:
        if not IMG_LICENSES.match(r.get('license', '')):
            errs.append(f'{where}: 이용 허락 "{r.get("license")}"(공유 저작물·CC0·CC BY·CC BY-SA만)')
        if r.get('source') != o.get('url'):
            errs.append(f'{where}: url이 sources/images.json의 source와 다르다')


LINK_KINDS = {'영상', '글', '시뮬레이션', '자료'}
VIDEOS = os.path.join(REPO, 'sources', 'videos-3b1b.json')


def check_link(body, where, errs):
    """```link 블록(앱 18판): 설명 흐름 안의 영상·글·시뮬레이션 링크 카드. 새 창으로 연다."""
    o = {}
    for l in body.split('\n'):
        m = re.match(r'^(\w+)\s+(.*)$', l.strip())
        if m:
            o[m.group(1)] = m.group(2).strip()
    for k in ('url', 'title', 'kind', 'why'):
        if not o.get(k):
            errs.append(f'{where}: {k} 줄이 없다')
    if o.get('url') and not re.match(r'^https://[^\s"<>]+$', o['url']):
        errs.append(f'{where}: url은 https://…')
    if o.get('kind') and o['kind'] not in LINK_KINDS:
        errs.append(f'{where}: kind는 {"·".join(sorted(LINK_KINDS))} 가운데 하나')
    if o.get('min') and not re.match(r'^\d+$', o['min']):
        errs.append(f'{where}: min은 분(정수)')
    yt = re.search(r'youtube\.com/watch\?v=([\w-]{11})|youtu\.be/([\w-]{11})', o.get('url', ''))
    if yt and os.path.exists(VIDEOS):
        vid = yt.group(1) or yt.group(2)
        cat = {v['id'] for vs in json.load(open(VIDEOS, encoding='utf-8'))['units'].values() for v in vs}
        if vid not in cat:
            errs.append(f'{where}: YouTube {vid}가 sources/videos-3b1b.json 목록에 없다(목록에 먼저 더한다)')


def check_expr(e, names, fns=frozenset()):
    """앱 gExpr()와 같은 문법: 수, 이름, + - * / ^, 괄호, 함수(인자는 쉼표)."""
    depth = 0
    for ch in e:
        depth += ch == '('
        depth -= ch == ')'
        if depth < 0:
            return '괄호'
    if depth:
        return '괄호'
    if re.search(r'[^0-9A-Za-z_.+\-*/^(),]', e):
        return '쓸 수 없는 글자(식에는 띄어쓰기도 없다)'
    for m in re.finditer(r'[A-Za-z_]\w*', e):
        w, nxt = m.group(0), e[m.end():m.end() + 1]
        if nxt == '(':
            if w not in GFN and w not in fns:
                return f'모르는 함수 {w}'
        elif w not in names and w not in ('pi', 'e') and not re.match(r'^\d', w):
            if not (m.start() > 0 and re.match(r'[\d.]', e[m.start() - 1])):  # 1e-3
                return f'모르는 이름 {w}'
    return ''


def check_graphs(md, errs):
    """```graph 블록(앱 gParse와 같은 문법). 그림은 앱이 식으로 계산해 그린다(26.11.16)."""
    for m in re.finditer(r'^```(\w*)\n([\s\S]*?)^```', md, re.M):
        kind, body = m.group(1), m.group(2)
        at = md[:m.start()].count('\n') + 1
        if kind not in ('graph', 'img', 'link'):
            errs.append(f'{at}줄: ```{kind} 블록은 앱이 그리지 않는다(graph, img, link만)')
            continue
        lines = body.split('\n')
        if any(not l.strip() for l in lines[:-1]):
            errs.append(f'{at}줄 그림: 빈 줄을 두지 않는다(장 나누기가 그림을 자른다)')
        if kind == 'img':
            check_img(body, f'{at}줄 사진', errs)
            continue
        if kind == 'link':
            check_link(body, f'{at}줄 링크', errs)
            continue
        if re.search(r'^\s*equal\s*$', body, re.M) and re.search(r'^\s*h\s+\S', body, re.M):
            errs.append(f'{at}줄 그림: 높이 h가 equal을 무시한다. 좌우와 위아래의 눈금을 맞출 때는 h를 지운다.')
        # gSVG는 축의 범위를 유지하면서 그림 높이를 140~520으로 제한한다.
        # 두 축의 한계가 숫자로 주어진 경우에만 미리 확인한다. 식은 화면에서 검사한다.
        if 'equal' in lines and 'numline' not in lines:
            spans = {}
            for line in lines:
                args = line.split()
                if len(args) == 3 and args[0] in ('x', 'y'):
                    try:
                        spans[args[0]] = float(args[2]) - float(args[1])
                    except ValueError:
                        spans.pop(args[0], None)
            if spans.get('x', 0) > 0 and spans.get('y', 0) > 0:
                width = 532 if 'noaxes' in lines else 508
                height = width * spans['y'] / spans['x']
                if not 140 - 1e-7 <= height <= 520 + 1e-7:
                    errs.append(f'{at}줄 그림: equal에 필요한 높이 {height:.2f}가 140~520을 벗어난다. 가로 또는 세로 범위를 넓혀 두 축의 한 칸 길이를 맞춘다.')
        names = {'x', 't'}
        for l in lines:
            tk = l.split('|')[0].split()
            if tk and tk[0] == 'slider':
                names.add(tk[1] if len(tk) > 1 else '')
        fns = set()
        for k, l in enumerate(lines):
            tk = l.split('|')[0].split()
            if not tk or tk[0] != 'fn':
                continue
            where = f'{at + k + 1}줄 그림'
            if len(tk) < 3 or not re.match(r'^[A-Za-z_]\w*$', tk[1]) or tk[1] in GFN | names | fns | {'pi', 'e'}:
                errs.append(f'{where}: fn 이름 식 (이름은 슬라이더·함수와 겹치지 않게)')
                continue
            if (bad := check_expr(tk[2], names, fns)):
                errs.append(f'{where}: "{tk[2]}" {bad}')
            fns.add(tk[1])
        has = set()
        for k, l in enumerate(lines):
            l = l.strip()
            if not l:
                continue
            b = l.split('|', 1)[0].strip()
            tk = b.split()
            cmd, args = tk[0], [t for t in tk[1:] if t not in GSTYLE]
            has.add(cmd)
            where = f'{at + k + 1}줄 그림'
            if cmd not in GARGS:
                errs.append(f'{where}: 모르는 줄 "{cmd}"')
                continue
            if cmd in ('cap', 'fn'):
                continue
            if cmd == 'slider':
                if len(args) < 4 or not re.match(r'^[A-Za-z_]\w*$', args[0]) or args[0] in GFN | {'x', 't', 'pi', 'e'}:
                    errs.append(f'{where}: slider 이름 최소 최대 처음값 [간격] [play]')
                    continue
                for a in args[1:]:
                    if a != 'play' and (bad := check_expr(a, set())):
                        errs.append(f'{where}: "{a}" {bad}')
                continue
            if cmd == 'f':
                exprs = [args[0]] if args else []
                for w in ('from', 'to', 'at'):
                    if w in args and args.index(w) + 1 < len(args):
                        exprs.append(args[args.index(w) + 1])
            elif cmd == 'iv':
                exprs = [a for a in args[:2] if a not in ('-inf', 'inf')]
                if len(args) > 2 and not re.match(r'^[\[(][\])]$', args[2]):
                    errs.append(f'{where}: 구간 끝 "{args[2]}"')
            else:
                exprs = args
            if len(args) < GARGS[cmd]:
                errs.append(f'{where}: {cmd}에 값이 모자란다')
            for a in exprs:
                if (bad := check_expr(a, names, fns) if cmd not in ('h', 'xticks', 'yticks') else check_expr(a, set())):
                    errs.append(f'{where}: "{a}" {bad}')
        if not has & {'f', 'par', 'pt', 'seg', 'vec', 'area', 'bars', 'iv', 'text', 'dots', 'hband', 'vband'}:
            errs.append(f'{at}줄 그림: 그릴 것이 없다')


def plain_len(s):
    s = FENCE.sub('', s)
    s = shown(s)
    s = re.sub(r'\$\$[\s\S]*?\$\$', '수식수식수식', s)
    s = re.sub(r'\$[^$\n]+\$', '수식', s)
    s = re.sub(r'[#*>|`\-:]', '', s)
    return len(re.sub(r'\s+', '', s))


def check_lesson(md, n, rel, num, errs, warns, info):
    lines = md.replace('\r', '').split('\n')
    for k, l in enumerate(lines):  # 셸 here-doc이 \t·\a·\v를 제어 문자로 바꾼 일이 있었다(26.11.18, $\tfrac$ → TAB)
        if re.search(r'[\x00-\x08\x09\x0b-\x1f\x7f]', l):
            errs.append(f'{k + 1}줄: 제어 문자(TAB 등)가 있다. 수식의 \\t·\\a·\\v가 바뀐 것인지 본다')
    new = is_new(md)
    h2 = [(i, l[3:].strip()) for i, l in enumerate(lines) if re.match(r'^## ', l)]
    names = [t for _, t in h2]
    if names != (SECTIONS_NEW if new else SECTIONS):
        errs.append(f'큰 제목 순서가 다르다: {names}' + (' (새 꼴: 예제는 목표 안)' if new else ''))
    info.append('새 꼴' if new else '옛 꼴')
    fn_check(md, errs)
    if new:
        for k, l in enumerate(lines, 1):
            if re.search(r'\{목표\s*\d+\}', l):
                errs.append(f'{k}줄: 새 꼴에서는 {{목표 k}}를 쓰지 않는다(예제는 그 화제 뒤에)')
            if not l.lstrip().startswith('>') and TERM1.search(l) and not l.lstrip().startswith('- **오해'):
                warns.append(f'{k}줄: 굵은 용어가 > 정의 줄 밖에 있다 ({TERM1.search(l).group(1)})')
    check_graphs(md, errs)
    body = FENCE.sub('', md)
    for k, l in enumerate(body.split('\n')):
        rest = CF_RE.sub(lambda m: m.group(0) if m.group(1) is None else '', l)
        if '{{' in rest or '}}' in re.sub(r'\$[^$\n]+\$', '', rest):
            errs.append(f'{k + 1}줄(그림 밖 기준): 따라 쓸 자리 {{{{ }}}}가 짝이 안 맞거나, 수식 중간에서 열리고 닫힌다')
        for m in CF_RE.finditer(l):
            x = m.group(1)
            if x is None:
                continue
            if '**' in x or '[[' in x:
                errs.append(f'따라 쓸 자리 {{{{{x}}}}}: 굵은 글씨·단원 가리킴을 안에 두지 않는다')
            if len(shown(x)) > 70:
                warns.append(f'따라 쓸 자리 {{{{{x[:30]}…}}}}: {len(shown(x))}자 (70자 안으로)')
    # 층(### 또는 ####)마다 앱이 내는 빈칸: 굵은 용어(처음 한 번), 줄 식 조각, 짧은 표시. 어림 8 안(26.11.27 회의)
    seen, cnt, head, dropped = set(), {}, '', 0
    for k, l in enumerate(FENCE.sub(lambda m: '\n' * m.group(0).count('\n'), md).split('\n'), 1):
        if re.match(r'^#{2,4} ', l):
            head = f'{k}줄 ' + l.lstrip('#').strip()
            continue
        if new and not l.lstrip().startswith('>'):
            for m in CF_RE.finditer(l):
                if m.group(1) is not None and cf_short(m.group(1)):
                    cnt[head] = cnt.get(head, 0) + 1
                elif m.group(1) is not None:
                    dropped += 1
            continue
        if new:
            l = re.sub(r'^\s*>\s?', '', l)
        fm = FORM1.match(l)
        if fm:
            cnt[head] = cnt.get(head, 0) + len(cf_split(fm.group(1).strip()))
            continue
        for m in CF_RE.finditer(l):
            if m.group(1) is not None:
                if cf_short(m.group(1)):
                    cnt[head] = cnt.get(head, 0) + 1
                else:
                    dropped += 1
        for m in TERM1.finditer(l):
            if m.group(1) not in seen:
                seen.add(m.group(1))
                cnt[head] = cnt.get(head, 0) + 1
    for h, c in cnt.items():
        if c > 8:
            warns.append(f'{h} 층 빈칸 {c} (어림 8 안. 용어·식이 많은 층이면 둔다)')
    if dropped:
        info.append(f'치지 않는 표시 {dropped}(--cf-cards로 카드 대조)')
    nfig = len(re.findall(r'^```graph', md, re.M))
    total = len(shown(FENCE.sub('', md)))
    info.append(f'설명 {total}자' + (f', 그림 {nfig}' if nfig else ''))
    # 원리 블록
    try:
        a = next(i for i, t in h2 if t == '원리')
        b = next(i for i, t in h2 if t == ('흔한 오개념' if new else '예제'))
    except StopIteration:
        return
    body = lines[a + 1:b]
    h3 = [i for i, l in enumerate(body) if l.startswith('### ')]
    if len(h3) != len(n['obj']):
        errs.append(f'원리의 ### 수 {len(h3)} ≠ 학습 목표 수 {len(n["obj"])}')
    # 예전 설명도 쪽 제목으로 검색한다. 층 이름만 쓴 과거 판과 섞이면 잡는다.
    classic = not new and any(l[5:].strip() in LAYERS for l in body if l.startswith('#### '))
    for k, s in enumerate(h3):
        e = h3[k + 1] if k + 1 < len(h3) else len(body)
        blk = body[s:e]
        title = blk[0][4:].strip()
        h4 = [(j, l[5:].strip()) for j, l in enumerate(blk) if l.startswith('#### ')]
        lay = [t for _, t in h4 if not t.startswith('점검')]
        if not classic:
            if any(not t or t in LAYERS or t.startswith('#') for t in lay):
                errs.append(f'"{title}": #### 뒤에 화제 이름이 필요하다')
            if len(set(lay)) != len(lay):
                errs.append(f'"{title}": 한 목표 안에서 화제 이름이 겹친다')
        if new:
            if not any(l.lstrip().startswith('>') for l in blk):
                warns.append(f'"{title}": 외울 > 줄이 없다')
            for j, (pos, t) in enumerate(h4):
                if not t.startswith('점검'):
                    continue
                end = h4[j + 1][0] if j + 1 < len(h4) else len(blk)
                chk = '\n'.join(blk[pos + 1:end])
                if not re.search(r'^\*\*Q\.\*\*\s*\S', chk, re.M) or not re.search(r'^\*\*A\.\*\*\s*\S', chk, re.M):
                    errs.append(f'"{title}" 점검: **Q.**/**A.** 줄이 없다')
            if not h4 or not h4[-1][1].startswith('점검'):
                errs.append(f'"{title}": 목표의 마지막이 점검이 아니다')
            continue
        bad = [t for t in lay if classic and t not in LAYERS]
        if bad:
            errs.append(f'"{title}": 층 제목이 규칙 밖이다 {bad}')
        if not lay:
            errs.append(f'"{title}": 층(####)이 없다')
        if not h4 or not h4[-1][1].startswith('점검'):
            errs.append(f'"{title}": 마지막이 점검 블록이 아니다')
        else:
            chk = '\n'.join(blk[h4[-1][0] + 1:])
            if not re.search(r'^\*\*Q\.\*\*\s*\S', chk, re.M) or not re.search(r'^\*\*A\.\*\*\s*\S', chk, re.M):
                errs.append(f'"{title}": 점검에 **Q.**/**A.** 줄이 없다')
    # [[id]], [[id|#]], [[id|이름]]: '연결'에서는 related()만, 본문에서는 있는 단원이면 된다(26.11.14, 순서 통제 없음)
    c0 = next((i for i, t in h2 if t == '연결'), len(lines))
    c1 = next((i for i, t in h2 if t == '요약'), len(lines))
    link_part = '\n'.join(lines[c0:c1])
    for x in re.findall(r'\[\[([a-z]+-[a-z]+)\]\]', link_part):
        if x not in rel:
            warns.append(f'연결의 [[{x}]]는 related() 밖이다(지도가 바뀌어 선수가 달라졌는지 본다)')
    for x in LINK.findall(md):
        if x not in ids_all:
            errs.append(f'[[{x}]]는 앱에 없는 단원 id다')
    # 번호로 단원을 가리키면 지도가 바뀔 때 틀린다. [[id|#]]로 쓴다(앱이 지금 번호를 보인다)
    for i, l in enumerate(lines, 1):
        for m in NUMREF.finditer(l):
            warns.append(f'{i}줄: "{m.group(0)}" — 단원이면 [[id|#]]로')
    # 수식 짝
    for i, l in enumerate(lines, 1):
        t = l.replace('\\$', '')
        if t.strip().startswith('$$'):
            if not (t.strip().endswith('$$') and len(t.strip()) > 4):
                errs.append(f'{i}줄: $$는 한 줄에 열고 닫는다')
            continue
        if t.count('$') % 2:
            errs.append(f'{i}줄: $ 짝이 안 맞는다')
    # 굵은 용어
    terms = re.findall(r'\*\*([^*]+?)\*\*\(([^)]*)\)', md)
    return terms


def check_cards(cards, terms, errs, warns, info):
    if not isinstance(cards, list) or not cards:
        errs.append('cards.json은 비어 있지 않은 배열이어야 한다')
        return
    ids = []
    for i, c in enumerate(cards, 1):
        cid = c.get('id')
        if cid != f'c{i:02d}':
            errs.append(f'{i}번째 카드 id가 {cid} (c{i:02d}이어야 한다)')
        ids.append(cid)
        if c.get('k') not in KINDS:
            errs.append(f'{cid}: k "{c.get("k")}"는 {KINDS} 밖이다')
        for f in ('q', 'a'):
            if not isinstance(c.get(f), str) or not c[f].strip():
                errs.append(f'{cid}: {f}가 비었다')
        if not isinstance(c.get('h', ''), str):
            errs.append(f'{cid}: h는 문자열')
        for f in ('q', 'a', 'h'):
            if isinstance(c.get(f), str) and c[f].replace('\\$', '').count('$') % 2:
                errs.append(f'{cid}: {f}의 $ 짝이 안 맞는다')
            if isinstance(c.get(f), str):
                for x in LINK.findall(c[f]):
                    if x not in ids_all:
                        errs.append(f'{cid}: [[{x}]]는 앱에 없는 단원 id다')
                for m in NUMREF.finditer(c[f]):
                    warns.append(f'{cid}: {f}의 "{m.group(0)}" — 단원이면 [[id|#]]로')
        if c.get('k') == '용어' and not re.search(r'[A-Za-z]', c.get('a', '')):
            warns.append(f'{cid}: 용어 카드 뒷면에 영어가 없다')
    live = [c for c in cards if not c.get('x')]
    nterm = sum(1 for c in live if c.get('k') == '용어')
    rest = len(live) - nterm
    info.append(f'카드 {rest}장 + 용어 {nterm}장')
    if not 12 <= rest <= 25:
        warns.append(f'용어 카드 뺀 카드 {rest}장 (12~25)')
    have = {c['q'].strip() for c in live if c.get('k') == '용어'}
    miss = [t for t, _ in terms or [] if t.strip() not in have]
    if miss:
        warns.append(f'굵게 병기한 용어 가운데 용어 카드가 없는 것: {miss}')


QUIZ_SLOTS = {'def': 2, 'app': 3, 'calc': 2, 'explain': 1}  # 앱이 한 회차에 뽑는 수


def check_quiz(items, nobj, errs, warns, info):
    """확인 문제 은행(quiz.json, 26.11.25 영신 '미리 만들어 검산'): 앱 확인 문제와 같은 꼴에 id·slot을 더한 배열."""
    if not isinstance(items, list) or not items:
        errs.append('quiz.json은 비어 있지 않은 배열이어야 한다')
        return
    ids, slots, objs = set(), {}, {}
    for i, x in enumerate(items):
        w = f'quiz {x.get("id", i)}'
        if not isinstance(x, dict):
            errs.append(f'{w}: 객체가 아니다')
            continue
        if not re.fullmatch(r'q\d{2,3}', str(x.get('id', ''))):
            errs.append(f'{w}: id는 q01 꼴')
        if x.get('id') in ids:
            errs.append(f'{w}: id가 겹친다')
        ids.add(x.get('id'))
        if x.get('x'):
            continue
        s = x.get('slot')
        if s not in QUIZ_SLOTS:
            errs.append(f'{w}: slot은 {"/".join(QUIZ_SLOTS)}')
        slots[s] = slots.get(s, 0) + 1
        o = x.get('obj')
        if not isinstance(o, int) or not 0 <= o < nobj:
            errs.append(f'{w}: obj는 0~{nobj - 1}')
        else:
            objs[o] = objs.get(o, 0) + 1
        if not str(x.get('q', '')).strip():
            errs.append(f'{w}: q가 비었다')
        t = x.get('type')
        if t == 'mcq':
            ch = x.get('choices')
            if not isinstance(ch, list) or not 2 <= len(ch) <= 6 or not all(str(c).strip() for c in ch):
                errs.append(f'{w}: choices는 2~6개')
            elif not isinstance(x.get('answer'), int) or not 0 <= x['answer'] < len(ch):
                errs.append(f'{w}: answer는 choices 번호(0부터)')
            elif len(set(map(str, ch))) != len(ch):
                errs.append(f'{w}: 보기가 겹친다')
            if any(re.search(r'위의 모두|모두 옳|모두 틀|①|②|보기 [가-힣0-9]', str(c)) for c in (ch or [])):
                errs.append(f'{w}: 앱이 보기 순서를 섞으므로 자리에 기대는 보기는 쓰지 않는다')
        elif t == 'num':
            a = x.get('answer')
            if not isinstance(a, (int, float)) or isinstance(a, bool):
                errs.append(f'{w}: num의 answer는 수')
            tol = x.get('tol', 0.02)
            if type(tol) not in (int, float) or not (tol == 0 or 0.001 <= tol <= 0.2):
                errs.append(f'{w}: tol은 0(정확한 값) 또는 0.001~0.2')
        elif t == 'short':
            if not isinstance(x.get('rubric'), list) or len(x['rubric']) < 2:
                errs.append(f'{w}: short는 채점 요소(rubric)가 둘 이상')
            if not str(x.get('model', '')).strip():
                errs.append(f'{w}: short는 모범 답안(model)')
        else:
            errs.append(f'{w}: type은 mcq/num/short')
        k = str(x.get('key', ''))
        if not k.strip():
            warns.append(f'{w}: key(따라 쓸 핵심)가 없다')
        elif '$' in k or '\\' in k or len(k) > 120:
            warns.append(f'{w}: key는 평문 한 줄(LaTeX 없이, 120자 안)')
    for s, need in QUIZ_SLOTS.items():
        if slots.get(s, 0) < need * 3:
            warns.append(f'quiz slot {s} {slots.get(s, 0)}개 (회차마다 {need}개씩 뽑으려면 {need * 3}개 이상)')
    for o in range(nobj):
        if objs.get(o, 0) < 6:
            warns.append(f'quiz 목표 {o + 1}이 {objs.get(o, 0)}문제')
    info.append(f'확인 문제 은행 {sum(slots.values())}개')


def check_unit(uid, ctx):
    nodes, by, unlocks, num = ctx
    errs, warns, info = [], [], []
    if uid not in by:
        print(f'{uid}: 앱에 없는 단원 id')
        return 1
    d = os.path.join(CONTENT, uid)
    rel = related(uid, nodes, by, unlocks)
    terms = None
    lp = os.path.join(d, 'lesson.md')
    if os.path.exists(lp):
        terms = check_lesson(open(lp, encoding='utf-8').read(), by[uid], rel, num, errs, warns, info)
    else:
        errs.append('lesson.md 없음')
    cp = os.path.join(d, 'cards.json')
    if os.path.exists(cp):
        try:
            check_cards(json.load(open(cp, encoding='utf-8')), terms, errs, warns, info)
        except json.JSONDecodeError as e:
            errs.append(f'cards.json JSON 오류: {e}')
    else:
        errs.append('cards.json 없음')
    # 예제 제목 끝의 {목표 k}: 앱이 그 예제를 목표 k 절 끝으로 옮겨 읽는다(26.11.26). k는 이 단원의 목표 번호여야 한다.
    if os.path.exists(lp):
        nobj = len(by[uid]['obj'])
        for ln, line in enumerate(open(lp, encoding='utf-8').read().split('\n'), 1):
            m = re.match(r'^\*\*예제\s*\d+[^\n]*\*\*\s*\{목표\s*(\d+)\}\s*$', line.strip())
            if m and not 1 <= int(m.group(1)) <= nobj:
                errs.append(f'{ln}줄: 예제의 {{목표 {m.group(1)}}}가 목표 수({nobj})를 넘는다')
            elif re.search(r'\{목표\s*\d+\}', line) and not m:
                errs.append(f'{ln}줄: {{목표 k}}는 예제 제목 줄(**예제 n. …**) 끝에만 쓴다')
    qp = os.path.join(d, 'quiz.json')
    if os.path.exists(qp):
        try:
            check_quiz(json.load(open(qp, encoding='utf-8')), len(by[uid]['obj']), errs, warns, info)
        except json.JSONDecodeError as e:
            errs.append(f'quiz.json JSON 오류: {e}')
    kp = os.path.join(d, 'check.md')
    if not os.path.exists(kp) or not re.search(r'^상태:', open(kp, encoding='utf-8').read(), re.M):
        errs.append('check.md에 "상태:" 줄이 없다')
    print(f'## {num.get(uid, "?")} {by[uid]["t"]} ({uid}) · ' + ', '.join(info))
    for e in errs:
        print('  오류:', e)
    for w in warns:
        print('  경고:', w)
    if not errs and not warns:
        print('  통과')
    return 1 if errs else 0


def cf_norm(x):
    x = re.sub(r'\$[^$\n]+\$', '', x)
    return re.sub(r'[^가-힣A-Za-z0-9]', '', x)


def cf_cards(uid):
    """빈칸에서 빠진 표시(수식 밖 한글이 CF_PMAX자 넘는 구)마다 그 글이 카드에 있는지 본다(26.11.27 회의).
    '있음'은 카드 글에 그대로 들어 있는 것, '비슷'은 두 글자 묶음이 반 넘게 겹치는 카드. 나머지는 이솝이 판정해 check.md에 적는다."""
    d = os.path.join(CONTENT, uid)
    md = FENCE.sub('', open(os.path.join(d, 'lesson.md'), encoding='utf-8').read())
    cards = [c for c in json.load(open(os.path.join(d, 'cards.json'), encoding='utf-8')) if not c.get('x')]
    ctext = {c['id']: cf_norm(' '.join(str(c.get(f, '')) for f in ('q', 'a', 't', 'h'))) for c in cards}
    grams = lambda t: {t[i:i + 2] for i in range(len(t) - 1)}
    cg = {k: grams(v) for k, v in ctext.items()}
    n = {'있음': 0, '비슷': 0, '없음': 0}
    if is_new(md):  # 새 꼴: > 묶음 하나가 외울 것 하나
        blocks, cur = [], None
        for ln, l in enumerate(md.split('\n'), 1):
            if l.lstrip().startswith('>'):
                if cur is None:
                    cur = [ln, []]
                cur[1].append(re.sub(r'^\s*>\s?', '', l))
            elif cur is not None:
                blocks.append(cur)
                cur = None
        if cur is not None:
            blocks.append(cur)
        targets = [(ln, ' '.join(b).strip()) for ln, b in blocks if ' '.join(b).strip()]
    else:
        targets = [(ln, m.group(1)) for ln, l in enumerate(md.split('\n'), 1) for m in CF_RE.finditer(l)
                   if m.group(1) is not None and not cf_short(m.group(1))]
    for ln, x in targets:
        if True:
            t = cf_norm(x)
            hit = next((k for k, v in ctext.items() if t and t in v), None)
            if hit:
                kind, ref = '있음', hit
            else:
                g = grams(t)
                best = max(cg, key=lambda k: len(g & cg[k]) / (len(g) or 1)) if cg else None
                r = len(g & cg[best]) / (len(g) or 1) if best else 0
                kind, ref = ('비슷', f'{best} {r:.0%}') if r >= 0.5 else ('없음', '')
            n[kind] += 1
            print(f'{kind}\t{ln}줄\t{ref}\t{x}')
    print(f'# {uid}: 있음 {n["있음"]}, 비슷 {n["비슷"]}, 없음 {n["없음"]}')
    return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('unit', nargs='?')
    ap.add_argument('--all', action='store_true')
    ap.add_argument('--related', action='store_true')
    ap.add_argument('--upload', metavar='ID')
    ap.add_argument('--out')
    ap.add_argument('--cf-cards', metavar='ID', help='치지 않는 표시(정의·규칙 구)를 카드와 대조해 목록으로')
    o = ap.parse_args()
    ctx = load_nodes()
    nodes, by, unlocks, num = ctx
    if o.related and o.unit:
        for x in related(o.unit, nodes, by, unlocks):
            print(f'{x} = {num.get(x, "?")} {by[x]["t"]}')
        return 0
    if o.cf_cards:
        return cf_cards(o.cf_cards)
    if o.upload:
        if not o.out:
            print('--out 폴더를 준다', file=sys.stderr)
            return 2
        if check_unit(o.upload, ctx):
            print('오류가 있어 올릴 파일을 만들지 않는다')
            return 1
        os.makedirs(o.out, exist_ok=True)
        d = os.path.join(CONTENT, o.upload)
        now = int(time.time() * 1000)
        md = open(os.path.join(d, 'lesson.md'), encoding='utf-8').read()
        items = json.load(open(os.path.join(d, 'cards.json'), encoding='utf-8'))
        lp = os.path.join(o.out, f'{o.upload}--v3.lesson.json')
        cp = os.path.join(o.out, f'{o.upload}.cards.json')
        json.dump({'md': md, 'node': o.upload, 'at': now, 'src': 'content'}, open(lp, 'w', encoding='utf-8'), ensure_ascii=False)
        json.dump({'items': items, 'node': o.upload, 'at': now, 'src': 'content'}, open(cp, 'w', encoding='utf-8'), ensure_ascii=False)
        print(f'→ {lp}\n→ {cp}')
        qs = os.path.join(d, 'quiz.json')
        if os.path.exists(qs):  # 확인 문제 은행 → quiz/<id>
            qo = os.path.join(o.out, f'{o.upload}.quiz.json')
            json.dump({'items': json.load(open(qs, encoding='utf-8')), 'node': o.upload, 'at': now, 'src': 'content'}, open(qo, 'w', encoding='utf-8'), ensure_ascii=False)
            print(f'→ {qo}')
        return 0
    ids = sorted((x for x in os.listdir(CONTENT) if os.path.isdir(os.path.join(CONTENT, x))), key=lambda x: num.get(x, 999)) if o.all else [o.unit]
    if not ids or ids == [None]:
        ap.print_help()
        return 2
    return max(check_unit(u, ctx) for u in ids)


if __name__ == '__main__':
    sys.exit(main())
