#!/usr/bin/env python3
"""모션엠텍 홈페이지 생성기.  실행: python3 _src/build.py
- _src/layout.html : 모든 페이지 공통 상단, 하단
- _src/pages/*.html: 페이지별 내용 (첫 주석의 JSON이 제목과 설명)
- _src/parts/*.html: 여러 페이지에서 함께 쓰는 조각, {{part:이름}}으로 불러옴
"""
import hashlib, json, re, datetime
from pathlib import Path
S = Path(__file__).resolve().parent; OUT = S.parent; URL = 'https://motionmtec.github.io/'
part = lambda n: (S/'parts'/f'{n}.html').read_text().rstrip('\n')
NAV = [('회사소개', 'about.html', []),
       ('서비스', 'cmm.html', [('3차원 측정', 'cmm.html'), ('표면조도 측정', 'roughness.html'), ('3D 프린팅', '3d-printing.html'), ('지그, 치구 제작', 'jig.html')]),
       ('부품별 측정', 'cases.html', []), ('보유 장비', 'equipment.html', []), ('이용 안내', 'guide.html', [])]

def cur(h, f): return ' aria-current="page"' if h == f else ''
def nav(f):
    o = []
    for n, h, sub in NAV:
        if sub:
            on = ' class="on"' if any(x == f for _, x in sub) else ''
            o.append(f'<li class="has"><a href="{h}"{on}>{n}</a><ul>' + ''.join(f'<li><a href="{x}"{cur(x, f)}>{m}</a></li>' for m, x in sub) + '</ul></li>')
        else: o.append(f'<li><a href="{h}"{cur(h, f)}>{n}</a></li>')
    return '\n        '.join(o)
def tabs(f): return '<nav class="tabs" aria-label="서비스 종류"><div class="wrap">' + ''.join(f'<a href="{x}"{cur(x, f)}>{m}</a>' for m, x in NAV[1][2]) + '</div></nav>'

names = []
for p in sorted((S/'pages').glob('*.html')):
    m, body = re.match(r'<!--(.*?)-->\n(.*)', p.read_text(), re.S).groups()
    m = json.loads(m); f = p.name; home = f == 'index.html'; url = URL + ('' if home else f)
    ld = part('company-ld') if home else '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "홈", "item": URL}, {"@type": "ListItem", "position": 2, "name": m['name'], "item": url}]}, ensure_ascii=False) + '</script>'
    v = dict(title=m['title'], desc=m['desc'], url=url, nav=nav(f), tabs=tabs(f), name=m.get('name', ''), ld=ld,
             extra=(part('verify') + '\n' + part('keywords')) if home else '', script=m.get('script', ''), body=body.strip())
    t = (S/'layout.html').read_text()
    for _ in range(3):
        t = re.sub(r'\{\{part:([\w-]+)\}\}', lambda x: part(x[1]), t)
        t = re.sub(r'\{\{(\w+)\}\}', lambda x: v[x[1]], t)
    assert '{{' not in t, f
    # 파일 내용이 바뀌면 주소도 바뀌게 해서, 방문자 브라우저에 남은 옛 스타일이 섞이지 않게 함
    t = re.sub(r'"(assets/[\w.]+)"', lambda x: f'"{x[1]}?v={hashlib.md5((OUT/x[1]).read_bytes()).hexdigest()[:8]}"', t)
    (OUT/f).write_text(t); names.append((f, url))
today = datetime.date.today().isoformat()
(OUT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
    f'  <url><loc>{u}</loc><lastmod>{today}</lastmod></url>\n' for f, u in sorted(names, key=lambda x: x[0] != 'index.html')) + '</urlset>\n')
print(len(names), '페이지 생성')
