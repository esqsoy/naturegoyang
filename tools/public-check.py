#!/usr/bin/env python3
"""공개 저장소에 올리기 전 검사(COLLAB 3절).

    python3 -I tools/public-check.py            # 원격(@{u})에 없는 커밋 전부
    python3 -I tools/public-check.py <범위>     # 예: origin/main..HEAD

커밋마다 세 가지를 본다.
- 추가된 줄
- 커밋 메시지(Co-Authored-By 줄은 뺀다)
- 작성자·커미터 메일

걸리는 것:
- 모델·제품 이름
- 개인 사이트 주소
- 저장소 밖 개인 폴더 경로
- 개인 메일(GitHub noreply가 아닌 것)
- 위시리스트

영어 12낱말 넘게 이어진 줄은 교재 원문일 수 있어 '살펴볼 것'으로만 보인다.
걸린 것이 있으면 종료 코드 1. 이미 커밋한 줄이면 올리기 전에 그 커밋을 고친다(뒤에 고치는 커밋을 얹어도 기록에는 남는다).
"""
import re
import subprocess
import sys

SELF = 'tools/public-check.py'
BLOCK = [
    ('모델·제품 이름', re.compile(r'\b(fable|opus|sonnet|haiku|gpt-?\d*|chatgpt|codex|openai|gemini|copilot)\b', re.I)),
    ('개인 사이트 주소', re.compile(r'chatgpt\.site|airy-lemur', re.I)),
    ('저장소 밖 개인 폴더', re.compile(r'(~|/Users/[^/\s]+)/(Documents|Desktop|Downloads)\b|/AL/')),
    ('개인 메일', re.compile(r'[\w.+-]+@(?!users\.noreply\.github\.com\b)(?!anthropic\.com\b)[\w-]+(\.[\w-]+)+')),
    ('위시리스트', re.compile(r'위시리스트|wishlist', re.I)),
]
LONG_EN = re.compile(r"(?:[A-Za-z][A-Za-z'’,;:-]*\s+){12,}[A-Za-z]+")
CODEISH = re.compile(r'function|const |let |return|=>|class=|style=|var\(|document\.|https?://|viewBox|stroke|aria-|\{\{|\$\$')


def git(*a):
    return subprocess.run(['git', *a], capture_output=True, text=True, check=True).stdout


def main():
    rng = sys.argv[1] if len(sys.argv) > 1 else '@{u}..HEAD'
    shas = git('rev-list', '--reverse', rng).split()
    if not shas:
        print(f'{rng}: 올릴 커밋 없음')
        return 0
    hits, looks = [], []
    for sha in shas:
        short = sha[:7]
        ae, ce = git('show', '-s', '--format=%ae%n%ce', sha).split('\n')[:2]
        for who, mail in (('작성자', ae), ('커미터', ce)):
            if not mail.endswith('users.noreply.github.com'):
                hits.append((short, f'{who} 메일', mail))
        msg = git('show', '-s', '--format=%B', sha)
        for line in msg.splitlines():
            if line.lower().startswith('co-authored-by:'):
                continue
            for name, pat in BLOCK:
                if pat.search(line):
                    hits.append((short, f'커밋 메시지 · {name}', line.strip()[:120]))
        cur = None
        for line in git('show', '--format=', '--unified=0', '--no-color', sha).splitlines():
            if line.startswith('+++ '):
                cur = line[6:] if line.startswith('+++ b/') else None
                continue
            if not line.startswith('+') or cur is None or cur == SELF:
                continue
            body = line[1:]
            for name, pat in BLOCK:
                m = pat.search(body)
                if m:
                    s = max(0, m.start() - 40)
                    hits.append((short, f'{cur} · {name}', body[s:m.end() + 40].strip()))
            if not CODEISH.search(body):
                m = LONG_EN.search(body)
                if m:
                    looks.append((short, cur, m.group(0)[:120]))
    print(f'{rng}: 커밋 {len(shas)}개')
    for short, where, what in hits:
        print(f'  걸림  {short}  {where}: {what}')
    for short, where, what in looks:
        print(f'  살펴볼 것(영어 긴 줄)  {short}  {where}: {what}')
    if hits:
        print(f'걸린 것 {len(hits)}건. 고친 뒤 올린다(COLLAB 3절).')
        return 1
    print('걸린 것 없음' + (f' · 살펴볼 것 {len(looks)}건' if looks else ''))
    return 0


if __name__ == '__main__':
    sys.exit(main())
