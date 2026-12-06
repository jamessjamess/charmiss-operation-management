#!/usr/bin/env python3
"""v1.8.x · one small release (no CR suite / test-map change): version.js number + label + date + a history line on top,
every ?v= in index.html, and optionally a new script tag after another one.
Run: python tools/release_fix.py 1.8.2 2026-12-04 "ข้อความไทย" "English text" [--add-script new.js --after cr07-flows.js]"""
import re, sys
args = sys.argv[1:]
add = after = None
if '--add-script' in args:
    i = args.index('--add-script'); add = args[i + 1]; del args[i:i + 2]
if '--after' in args:
    i = args.index('--after'); after = args[i + 1]; del args[i:i + 2]
ver, date, th, en = args
BS = chr(92)
q = lambda s: s.replace(BS, BS + BS).replace("'", BS + "'")
vj = open('version.js', encoding='utf-8').read()
vj = re.sub(r"number:'[^']*'", f"number:'{ver}'", vj, count=1)
lab = re.compile(r"label:\{th:'(?:[^'" + BS + BS + r"]|" + BS + BS + r".)*',en:'(?:[^'" + BS + BS + r"]|" + BS + BS + r".)*'\}")
vj = lab.sub(lambda m: f"label:{{th:'{q(th)}',en:'{q(en)}'}}", vj, count=1)
vj = re.sub(r"date:'[^']*'", f"date:'{date}'", vj, count=1)
line = f"  ['{ver}','{date}',{{th:'{q(th)}',en:'{q(en)}'}}],"
if f"['{ver}','" in vj:   # the same release again: replace its history line
    vj = re.sub(r"  \['" + re.escape(ver) + r"',[^\n]*\],", lambda m: line, vj, count=1)
else:
    vj = vj.replace(" history:[\n", " history:[\n" + line + "\n", 1)
open('version.js', 'w', encoding='utf-8').write(vj)
ix = open('index.html', encoding='utf-8').read()
if add and add not in ix:
    m = re.search(r'<script src="' + re.escape(after) + r'\?v=[^"]*"></script>\n', ix)
    if not m: sys.exit('anchor script not found: ' + str(after))
    ix = ix[:m.end()] + f'<script src="{add}?v={ver}"></script>\n' + ix[m.end():]
ix = re.sub(r'\?v=[0-9.]+', '?v=' + ver, ix)
open('index.html', 'w', encoding='utf-8').write(ix)
print('version', ver, '·', len(re.findall(r'\?v=' + re.escape(ver), ix)), '?v= tags', '· added ' + add if add else '')
