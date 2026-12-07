"""입문 세 도판의 고정된 눈금·막대·화살표 검사를 같은 사본에 재실행한다."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
PILOT = 'design/entry-pilot/'
RULER = PILOT + 'ruler-shift.svg'
DETAIL = PILOT + 'centimetre-detail.svg'
MOTION = 'book/figures/distance-and-displacement.svg'


def normalize_path(path):
    """이 세 그림의 직선과 삼각형에 쓰인 좌표 표기를 맞춘다."""
    def vertical(m):
        x, y, end = map(float, m.groups())
        return f'M{x:g} {y:g}v{end-y:g}'

    def arrowhead(m):
        x, y, x2, y2, y3 = map(float, m.groups())
        return f'M{x:g} {y:g}l{x2-x:g} {y2-y:g}v{y3-y2:g}z'

    path = re.sub(r'M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)V([\d.]+)[zZ]', arrowhead, path)
    return re.sub(r'M([\d.]+) ([\d.]+)V([\d.]+)', vertical, path)


def horizontal(path):
    match = re.fullmatch(r'M([\d.]+) ([\d.]+)([Hh])(-?[\d.]+)', path)
    if not match:
        return path
    x, y, op, end = match.groups()
    x2 = float(end) + (float(x) if op == 'h' else 0)
    return f'M{float(x):g} {float(y):g}H{x2:g}'


def vertices(path, repeat=False):
    """한 개의 직선 경로에서 그리는 순서대로 점을 구한다."""
    tokens = iter(re.findall(r'[A-Za-z]|[-+]?(?:\d*\.)?\d+', path))
    points = []
    x = y = 0
    previous = ''
    for token in tokens:
        op = token if token.isalpha() or not repeat else previous
        if op in 'Zz':
            break
        if op not in 'MmLlHhVv':
            return []
        first = float(next(tokens) if token == op else token)
        if op not in 'Vv':
            x = first + (x if op.islower() else 0)
        if op not in 'Hh':
            y = (first if op in 'Vv' else float(next(tokens))) + (y if op.islower() else 0)
        points.append((x, y))
        previous = {'M': 'L', 'm': 'l'}.get(op, op)
    return points


def triangles(svg, paths, version):
    """입문 그림의 삼각형을 세 꼭짓점으로 비교한다. 단일 rotate만 지원한다."""
    result = []
    for node, path in zip(svg.findall('.//{*}path'), paths):
        m = re.fullmatch(r'M([\d.]+) ([\d.]+)l(-?[\d.]+) (-?[\d.]+)v(-?[\d.]+)z', path)
        if version >= 6 and path.endswith(('z', 'Z')):
            points = vertices(path, repeat=version >= 7)
            if len(points) != 3:
                return None
        elif m:
            x, y, dx, dy, height = map(float, m.groups())
            points = [(x, y), (x+dx, y+dy), (x+dx, y+dy+height)]
        else:
            continue
        if 'transform' in node.attrib:
            turn = re.fullmatch(r'rotate\(([^)]+)\)', node.get('transform'))
            if not turn:
                return None
            args = list(map(float, turn[1].replace(',', ' ').split()))
            if len(args) == 1:
                args.extend([0, 0])
            if len(args) != 3:
                return None
            angle, cx, cy = args
            c, s = math.cos(math.radians(angle)), math.sin(math.radians(angle))
            points = [(cx+c*(a-cx)-s*(b-cy), cy+s*(a-cx)+c*(b-cy)) for a, b in points]
        result.append(sorted((round(a, 6), round(b, 6)) for a, b in points))
    return sorted(result)


def inspect(name, source, version):
    svg = ET.fromstring(source)
    labels = svg.findall('.//{*}text')
    paths = [node.get('d', '') for node in svg.findall('.//{*}path')]
    if version >= 3:
        paths = [normalize_path(path) for path in paths]
    if version >= 4:
        paths = [horizontal(path) for path in paths]
    rects = svg.findall('.//{*}rect')[1:]  # 첫 사각형은 바탕
    issues = []

    def check(title, actual, expected):
        if actual != expected:
            issues.append(title)

    def row(y):
        return sorted((float(t.get('x')), (t.text or '').strip())
                      for t in labels if float(t.get('y')) == y)

    def scale(y, start, step, count, unit_x, unit, factor=1):
        ticks = [(start + i * step, str((i + 1) * factor)) for i in range(count)]
        values = row(y)
        check(f'눈금값 y={y}', [p for p in values if p[1].isdigit()], ticks)
        if version >= 4:
            check(f'단위 y={y}', [s for x, s in values if x > ticks[-1][0]], [unit])
        elif version >= 2:
            check(f'단위 y={y}', [p for p in values if not p[1].isdigit()], [(unit_x, unit)])

    def intervals():
        return sorted((float(r.get('x')), float(r.get('width'))) for r in rects)

    def ticks(y, length):
        if version >= 6:
            found = []
            for path in paths:
                for segment in re.findall(r'M[^M]+', path):
                    points = vertices(segment)
                    if len(points) == 2:
                        (x1, y1), (x2, y2) = points
                        if x1 == x2 and sorted([y1, y2]) == [y, y + length]:
                            found.append(x1)
            return sorted(found)
        pattern = rf'M([\d.]+)\s+{y}v{length}(?![\d.])'
        return sorted(float(x) for path in paths for x in re.findall(pattern, path))

    if name == RULER:
        for y in (68, 145):
            scale(y, 65, 43, 10, 487, 'cm')
        check('두 막대', intervals(), [(108, 215), (194, 215)])
        if version >= 2:
            for y in (39, 116):
                check(f'간격 y={y}', ticks(y, 12), [65 + 43*i for i in range(10)])
        if version >= 4:
            check('막대 순서', sorted((float(r.get('y')), float(r.get('x'))) for r in rects),
                  [(22, 108), (99, 194)])
    elif name == DETAIL:
        scale(94, 27, 48, 8, 385, 'cm')
        scale(119, 27, 48, 8, 385, 'mm', 10)
        check('막대와 확대칸', intervals(), sorted([(75, 240)] + [(32 + 35*i, 35) for i in range(10)]))
        check('확대 눈금', ticks(183, 26), [32 + 35*i for i in range(11)])
        if version >= 2:
            check('확대 양 끝', row(232), [(32, '20 mm'), (382, '30 mm')])
            caption = row(253)
            if version >= 3:
                caption = [(x, label.replace('한 칸의 길이는', '한 칸은')) for x, label in caption]
            check('한 칸', caption, [(207, '한 칸은 1 mm')])
            for length, indices in [(11, range(0, 71, 10)), (7, range(5, 71, 10)),
                                    (4, [i for i in range(71) if i % 5])]:
                check(f'원래 눈금 길이 {length}', ticks(64, length),
                      [round(27 + 4.8*i, 1) for i in indices])
    elif name == MOTION:
        # 단위가 숫자보다 한 픽셀 위에 있다.
        values = [(93 + 46*i, str(i + 1)) for i in range(8)]
        check('위치', row(158), values)
        starts = [(float(c.get('cx')), float(c.get('cy'))) for c in svg.findall('.//{*}circle')]
        check('경로 시작점', sorted(starts), [(139, 60), (139, 238), (369, 101)])
        heads = [re.fullmatch(r'M([\d.]+) ([\d.]+)l(-?[\d.]+) -7v14z', d) for d in paths]
        tips = {tuple(map(float, m.groups())) for m in heads if m}
        expected = {(369, 60, -12), (277, 101, 12), (277, 238, -12)}
        if version >= 5:
            shapes = [sorted([(x, y), (x+dx, y-7), (x+dx, y+7)]) for x, y, dx in expected]
            actual = triangles(svg, paths, version)
            if actual is None or svg.get('transform') or svg.findall('.//{*}g[@transform]'):
                issues.append('좌표 변환 수동 확인')
            else:
                check('화살촉 위치와 방향', actual, sorted(shapes))
        else:
            check('화살촉 위치', {t[:2] for t in tips}, {t[:2] for t in expected})
        if version >= 2:
            if version < 5:
                check('방향', tips, expected)
            if version >= 4:
                check('단위', [label for x, label in row(157) if x > values[-1][0]], ['cm'])
            else:
                check('단위', row(157), [(427, 'cm')])
            check('출발과 도착', row(267), [(139, '출발'), (277, '도착')])
            check('눈금', ticks(128, 10), [x for x, _ in values])
            shafts = sorted(d for d in paths if re.fullmatch(r'M[\d.]+ [\d.]+H[\d.]+', d))
            expected_shafts = sorted(['M88 132H420', 'M139 60H358', 'M369 101H288', 'M139 238H266'])
            if version >= 7:
                # 방향은 별도 삼각형이 결정한다.
                shafts = sorted(sorted(vertices(d)) for d in shafts)
                expected_shafts = sorted(sorted(vertices(d)) for d in expected_shafts)
            check('화살대와 자', shafts, expected_shafts)
    return issues


def compare(files, cases):
    results = []
    for name, before, after, defective, reason in cases:
        if files[name].count(before) != 1 or before == after:
            raise ValueError(f'치환 기준이 달라짐 · {name} · {reason}')
        sample = files[name].replace(before, after)
        results.append((defective, reason, [inspect(name, sample, v) for v in VERSIONS]))
    for defective, reason, runs in results:
        print('결함' if defective else '정상', reason, *(' / '.join(r) or '통과' for r in runs), sep=' | ')
    for i, version in enumerate(VERSIONS):
        manual = sum(r[i] == ['좌표 변환 수동 확인'] for bad, _, r in results if bad)
        hits = sum(bool(r[i]) for bad, _, r in results if bad) - manual
        false = sum(bool(r[i]) for bad, _, r in results if not bad)
        count = sum(bad for bad, _, _ in results)
        print(f'v{version} 검출 {hits}/{count} · 결함 중 수동 확인 {manual} · 헛경보 {false}/{len(results)-count}')
    return all(bool(r[-1]) == bad and '좌표 변환 수동 확인' not in r[-1] for bad, _, r in results)


VERSIONS = (1, 2, 3, 4, 5, 6, 7)
if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--compare', type=Path, nargs='+', help='사본 치환과 정답이 담긴 JSON')
    args = parser.parse_args()
    files = {name: (ROOT / name).read_text(encoding='utf-8') for name in (RULER, DETAIL, MOTION)}
    ok = True
    for lesson in (PILOT + 'measuring-length.md', PILOT + 'reading-centimetres-and-millimetres.md',
                   'book/distance-and-displacement.md'):
        print(lesson, hashlib.sha256((ROOT / lesson).read_bytes()).hexdigest()[:12], '원고 판별용')
    for name, source in files.items():
        errors = inspect(name, source, VERSIONS[-1])
        print(name, hashlib.sha256(source.encode()).hexdigest()[:12], errors or '통과')
        ok &= not errors
    for sample in args.compare or []:
        print(sample.name)
        ok &= compare(files, json.loads(sample.read_text(encoding='utf-8')))
    raise SystemExit(0 if ok else 1)
