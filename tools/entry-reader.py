"""입문부 원고를 그림까지 포함한 오프라인 열람본으로 묶는다."""
from base64 import b64encode
from html import escape
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / 'book'
PILOT = ROOT / 'design/entry-pilot'
LESSONS = [
    (PILOT / 'measuring-length.md', 'length', '01 길이'),
    (PILOT / 'reading-centimetres-and-millimetres.md', 'units', '02 단위'),
    (BOOK / 'cube.md', 'cube', '03 블록'),
    (BOOK / 'missing-frame.md', 'research', '04 사진'),
    (BOOK / 'sugar.md', 'sugar', '05 각설탕'),
    (BOOK / 'count.md', 'count', '06 경우의 수'),
    (BOOK / 'averages.md', 'averages', '07 평균'),
    (BOOK / 'cone.md', 'cone', '08 원뿔 컵'),
    (BOOK / 'distance-and-displacement.md', 'motion', '09 변위'),
    (BOOK / 'photo-time.md', 'time', '10 시간'),
    (BOOK / 'space.md', 'space', '11 벡터곱'),
    (BOOK / 'sections.md', 'slices', '12 단면'),
    (BOOK / 'growth.md', 'growth', '13 변화율'),
    (BOOK / 'cooling.md', 'cooling', '14 냉각'),
    (BOOK / 'zoom.md', 'zoom', '15 확대'),
    (BOOK / 'angle.md', 'angle', '16 각'),
    (BOOK / 'hyperbola.md', 'hyperbola', '17 쌍곡선'),
]

STYLE = """
*{box-sizing:border-box}
body{margin:0;background:#f7f8f4;color:#1c3032;font:17px/1.85 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",sans-serif;word-break:keep-all;overflow-wrap:anywhere}
main{width:min(100% - 36px,660px);margin:auto;padding:24px 0 64px}
header{font-weight:700;letter-spacing:.04em}
header a{margin-left:auto;font-size:14px;font-weight:500;letter-spacing:0}
header{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
header span{font-size:.8em;font-weight:500;color:#546b69;margin-left:12px}
nav{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:16px 0 30px;border-block:1px solid #cedbd5}
a{color:#14685f;text-underline-offset:4px}
nav a{flex:1;text-align:center;padding:12px 0;font-size:15px;text-decoration:none}
nav a:hover,summary:hover{background:#e6f0eb}
main:not(:has(article:target)) nav a:first-child,
main:has(#averages:target) nav a[href="#averages"],
main:has(#count:target) nav a[href="#count"],
main:has(#space:target) nav a[href="#space"],
main:has(#zoom:target) nav a[href="#zoom"],
main:has(#angle:target) nav a[href="#angle"],
main:has(#hyperbola:target) nav a[href="#hyperbola"],
main:has(#growth:target) nav a[href="#growth"],
main:has(#cooling:target) nav a[href="#cooling"],
main:has(#slices:target) nav a[href="#slices"],
main:has(#cone:target) nav a[href="#cone"],
main:has(#sugar:target) nav a[href="#sugar"],
main:has(#time:target) nav a[href="#time"],
main:has(#length:target) a[href="#length"]:is(nav a),
main:has(#units:target) a[href="#units"]:is(nav a),
main:has(#motion:target) a[href="#motion"]:is(nav a),
main:has(#research:target) nav a[href="#research"],
main:has(#cube:target) nav a[href="#cube"]{background:#145d55;color:white}
article{display:none;scroll-margin-top:128px}
article:target,main:not(:has(article:target)) #length{display:block}
@media(max-width:600px){nav{display:grid;grid-template-columns:repeat(3,1fr);margin-bottom:16px}article{scroll-margin-top:180px}}
h1{font-size:clamp(1.55rem,4vw,2rem);line-height:1.42;letter-spacing:-.04em;margin:0 0 24px}
h2{font-size:1.28em;margin:36px 0 12px}
p{margin:1em 0}
figure{margin:24px auto}
img{display:block;width:100%;max-width:560px;margin:auto;height:auto;border-radius:10px}
details{margin:12px 0;background:white;border:1px solid #d6e1db;border-radius:12px;padding:0 18px}
summary{padding:14px 0;cursor:pointer;color:#126359;font-weight:600}
summary::marker{color:#278279}
blockquote{border-left:3px solid #248076;padding-left:18px;margin:20px 0}
footer{margin-top:40px;border-top:1px solid #cedbd5;padding-top:16px;display:flex;justify-content:space-between;gap:16px}
.formula{display:flex;flex-wrap:wrap;gap:.6em;align-items:center;padding:16px;background:#e8f1ec;border-radius:10px}
.frac{display:inline-flex;vertical-align:middle;flex-direction:column;text-align:center;line-height:1.45}
.frac span:first-child{border-bottom:1px solid}
.term{white-space:nowrap}
@media(max-width:480px){nav a{font-size:13px}details{padding:0 12px}body{font-size:16px}nav{gap:0}}
"""


def math(text):
    text = re.sub(r'\\mathrm\{(\w+)\}', r'\1', text.replace(r'\,', ' ').replace(r'\times', ' × '))
    text = re.sub(r'\\frac\{([^{}]+)\}\{([^{}]+)\}',
                  r'<span class="frac"><span>\1</span><span>\2</span></span>', text)
    if '\\' in text:
        raise ValueError('미지원 수식 ' + text)
    return text


def inline(text):
    text = escape(text)
    text = re.sub(r'\$([^$]+)\$', lambda m: math(m[1]), text)
    text = re.sub(r'\*\*(.*?)\*\*', r'<strong>\1</strong>', text)
    return re.sub(r'\[([^]]+)\]\((https://[^)]+)\)', r'<a href="\2">\1</a>', text)


def lesson(path, *, for_app=False):
    # 입문 원고에서 쓰는 문단만 처리한다. 차례와 앞뒤 이동은 아래에서 생성한다.
    src = path.read_text(encoding='utf-8').split('### 집필 기록')[0]
    for block in re.split(r'\n\s*\n', src.strip()):
        image = re.fullmatch(r'!\[(.*?)\]\(([^)]+\.(?:svg|jpg))\)', block)
        marker = re.fullmatch(r'<!-- (zoom|angle|hyperbola|growth|cooling|space|slices|paper|averages|cone|count|cube|layers|time|sugar|frames)-lab -->', block)
        if marker:
            widget = (BOOK / f'figures/{marker[1]}-lab.html').read_text(encoding='utf-8')
            if '/* hyper-labs */' in widget:
                common = BOOK / 'figures'
                style = (common / 'hyper-labs.css').read_text(encoding='utf-8')
                helpers = (common / 'hyper-labs.js').read_text(encoding='utf-8')
                widget = '<style>' + style + '</style>' + widget.replace('/* hyper-labs */', helpers)
            yield widget
        elif image:
            asset = (path.parent / image[2]).resolve(strict=True)
            if for_app and asset.parent == ROOT / 'app' / 'img':
                src = 'img/' + asset.name
            else:
                data = b64encode(asset.read_bytes()).decode()
                mime = 'image/jpeg' if asset.suffix == '.jpg' else 'image/svg+xml'
                src = f'data:{mime};base64,{data}'
            yield f'<figure><img alt="{escape(image[1])}" src="{escape(src)}"></figure>'
            if image[2] == 'ruler-shift.svg':
                yield (BOOK / 'figures/ruler-lab.html').read_text(encoding='utf-8')
            elif image[2] == 'centimetre-detail.svg':
                yield (BOOK / 'figures/units-lab.html').read_text(encoding='utf-8')
            elif image[2] == 'figures/distance-and-displacement.svg':
                yield (BOOK / 'figures/motion-lab.html').read_text(encoding='utf-8')
        elif block.startswith(('[앞 수업 ·', '[첫 모의 연구 ·')):
            continue
        elif block.startswith('[앞 수업]'):
            yield '<p><a href="#motion">앞 수업</a>' + inline(block.split(')', 1)[1]) + '</p>'
        elif block.startswith(('<details><summary>', '</details>')):
            yield block
        elif block.startswith('$$'):
            parts = ''.join(f'<span class="term">{math(escape(s))}</span>' for s in block.splitlines()[1:-1])
            yield f'<div class="formula">{parts}</div>'
        elif block.startswith('- '):
            yield '<ul>' + ''.join('<li>'+inline(s[2:])+'</li>' for s in block.splitlines()) + '</ul>'
        else:
            for prefix, tag in [('# ', 'h1'), ('## ', 'h2'), ('> ', 'blockquote'), ('', 'p')]:
                if block.startswith(prefix):
                    yield f'<{tag}>{inline(block[len(prefix):])}</{tag}>'
                    break


def build():
    yield '<!doctype html><html lang="ko"><meta charset="utf-8">'
    yield '<meta name="viewport" content="width=device-width, initial-scale=1">'
    yield '<title>과학고양 · 입문부</title><style>' + STYLE + '</style>'
    yield '<main id="top"><header>과학고양<span>입문부</span><a href="https://claude.ai/artifact/F41365G2ctAVkpdP9qnscp" target="_blank" rel="noopener noreferrer">기존 앱 · 질문과 메모 ↗</a></header><nav>'
    for _, key, name in LESSONS:
        yield f'<a href="#{key}">{name}</a>'
    yield '</nav>'
    for i, (path, key, name) in enumerate(LESSONS):
        yield f'<article id="{key}">'
        yield from lesson(path)
        yield f'<footer><a href="#{key}">맨 위로</a>'
        _, dest, label = LESSONS[(i+1) % len(LESSONS)]
        yield f'<a href="#{dest}">{label} →</a></footer></article>'
    yield '</main></html>'


if __name__ == '__main__':
    html = '\n'.join(build()) + '\n'
    if (html.count('<img ') != 8 or any(html.count(f'id="{k}-lab"')!=1 for k in ('units','motion','cube','sugar','time','frames','count','averages','cone','space','slices','growth','cooling','zoom','angle','hyperbola')) or html.count('id="rulelab"') != 1
            or html.count('id="paper"') != 1 or '](' in html or html.count('<details>') != html.count('</details>')):
        raise ValueError('입문부 그림·링크·접기 확인 필요')
    (BOOK / 'reader.html').write_text(html, encoding='utf-8')
