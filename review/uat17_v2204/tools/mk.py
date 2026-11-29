#!/usr/bin/env python3
"""22.04 の組み立て：HEAD の index.html の末尾に v104/ の層の読み込みを足し、版・build・CSP のハッシュ・version.json を更新する。
使い方： python3 mk.py <刷新版のリポジトリ> <ver>"""
import sys, os, re, json, hashlib, base64, subprocess
repo, ver = sys.argv[1], sys.argv[2]
note = sys.argv[3] if len(sys.argv) > 3 else ''
OLD_VER, OLD_BUILD = '22.03.3', '3e0da234739f'
base = subprocess.run(['git', '-C', repo, 'show', 'HEAD:index.html'], capture_output=True, check=True).stdout.decode('utf-8')
AREAS = ['ver', 'item', 'prog', 'buy', 'deal', 'fwd', 'adm', 'zz']
files = []
for a in AREAS:
    for f in ('logic_v2204%s.js' % a, 'rd_v104%s.css' % a, 'rd_v104%s.js' % a):
        p = os.path.join(repo, 'v104', f)
        if os.path.exists(p):
            files.append(f)
tags, cat = '', ''
for f in files:
    b = open(os.path.join(repo, 'v104', f), 'rb').read()
    h = hashlib.sha256(b).hexdigest()[:10]
    cat += b.decode('utf-8')
    tags += ('<link rel="stylesheet" href="v104/%s?v=%s">\n' if f.endswith('.css') else '<script src="v104/%s?v=%s"></script>\n') % (f, h)
build = hashlib.sha256((OLD_BUILD + '\n' + cat).encode('utf-8')).hexdigest()[:12]
s = base
assert s.count('const BC20_VER = "%s";' % OLD_VER) == 1 and s.count('const BC20_BUILD="%s";' % OLD_BUILD) == 1
s = s.replace('const BC20_VER = "%s";' % OLD_VER, 'const BC20_VER = "%s";' % ver).replace('const BC20_BUILD="%s";' % OLD_BUILD, 'const BC20_BUILD="%s";' % build)
if not s.endswith('\n'):
    s += '\n'
s += '\n\n<!-- 22.04（第17回 UAT〔11/29・22.03.2／22.03.3〕の直し No.609〜683） -->\n' + tags
# CSP：中身の変わったインラインの script のハッシュを差し替える
ob = [m.group(1) for m in re.finditer(r'<script>(.*?)</script>', base, flags=re.S)]
nb = [m.group(1) for m in re.finditer(r'<script>(.*?)</script>', s, flags=re.S)]
assert len(ob) == len(nb)
H = lambda t: base64.b64encode(hashlib.sha256(t.encode('utf-8')).digest()).decode()
for o, n in zip(ob, nb):
    if o != n:
        assert s.count("'sha256-%s'" % H(o)) == 1, 'CSP に前のハッシュがない'
        s = s.replace("'sha256-%s'" % H(o), "'sha256-%s'" % H(n))
open(os.path.join(repo, 'index.html'), 'w', encoding='utf-8', newline='').write(s)
open(os.path.join(repo, 'version.json'), 'w', encoding='utf-8', newline='').write(json.dumps(dict({"build": build, "ver": ver}, **({"note": note} if note else {})), ensure_ascii=False))
print('ver', ver, 'build', build, 'files', len(files))
