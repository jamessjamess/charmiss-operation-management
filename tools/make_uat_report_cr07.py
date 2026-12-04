#!/usr/bin/env python3
"""CR-07 · builds the UAT report for the whole CR-07 set (07-0 … 07k) from headless runs.
    python tools/make_uat_report_cr07.py <T2 run dir> [<only-failed run dir> …] [--out uat/CR-07-UAT-2026-12-04]
Later run dirs replace whole suites of the earlier ones (an only-failed rerun after a fix).
Reads <run>/raw-results.txt ('#suite|width|at|build' then 'id|P/F|detail') · <run>/raw/cr07-access-table.txt (17 accounts × page: v1.6 / v1.7.11)
· tools/cr07_summary.json (sub-CRs · 07k decisions · open issues) · screenshots in uat/CR-07x/shots/shots/."""
import csv, html, io, json, os, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..'))
args = [a for a in sys.argv[1:]]
OUT = os.path.join(ROOT, 'uat', 'CR-07-UAT-2026-12-04')
if '--out' in args:
    i = args.index('--out'); OUT = os.path.join(ROOT, args[i + 1]); del args[i:i + 2]
RUNS = [a if os.path.isabs(a) else os.path.join(ROOT, a) for a in args]
DATE = '4 ธ.ค. 2026'
os.makedirs(os.path.join(OUT, 'raw'), exist_ok=True)


def load(path):
    out, cur = {}, None
    for line in io.open(path, encoding='utf-8').read().splitlines():
        if not line.strip() or line.startswith('//'):
            continue
        if line.startswith('#'):
            k, w, at, build = (line[1:].split('|') + ['', '', ''])[:4]
            cur = out[k] = {'width': int(w) if w.isdigit() else w, 'at': at, 'build': build, 'results': []}
        elif cur is not None:
            rid, st, info = (line.split('|', 2) + ['', ''])[:3]
            cur['results'].append({'id': rid, 'pass': st == 'P', 'info': info})
    return out


data, used = {}, []
for r in RUNS:
    p = os.path.join(r, 'raw-results.txt')
    if os.path.exists(p):
        d = load(p); data.update(d); used.append((os.path.relpath(r, ROOT).replace('\\', '/'), sorted(d)))
        for fn in os.listdir(os.path.join(r, 'raw')):
            shutil.copy(os.path.join(r, 'raw', fn), os.path.join(OUT, 'raw', fn))
with io.open(os.path.join(OUT, 'raw-results.txt'), 'w', encoding='utf-8') as f:
    for k, s in data.items():
        f.write('#%s|%s|%s|%s\n' % (k, s['width'], s['at'], s['build']))
        for x in s['results']:
            f.write('%s|%s|%s\n' % (x['id'], 'P' if x['pass'] else 'F', x['info']))

NAMES07 = {'a': 'บทบาทและสิทธิ์', 'b': 'ออเดอร์ใหม่ · Stage', 'c': 'Quota 3 สถานะ', 'd': 'MT · TT · Direct', 'e': 'Online · Marketplace', 'f': 'ส่งของไม่คิดเงิน',
           'g': 'จัดส่ง Shippop', 'h': 'ยกเลิกออเดอร์', 'i': 'CN + คืนสินค้า', 'j': 'Quota Management', 'k': 'เมนู · ระบบเชื่อมต่อ · กระทบยอด'}
SUITES = []
for c in 'kjihgfedcba':
    for w in ('1440', '390'):
        SUITES.append(('cr07%s-%s' % (c, w), 'CR-07%s %s ที่ %spx' % (c, NAMES07[c], w)))
SUITES += [
    ('all', 'all(): Anchor CR-01 · เมนูตามสิทธิ์ · NOLEAK ×3 · ธีม · OPS-GATE + cr04() + cr05() + cr06() (1440px)'),
    ('cr06-1440', 'CR-06 (ทดสอบย้อนหลัง) ที่ 1440px'), ('cr06-390', 'CR-06 (ทดสอบย้อนหลัง) ที่ 390px'),
    ('cr05-1440', 'CR-05 (ทดสอบย้อนหลัง) ที่ 1440px'), ('cr05-390', 'CR-05 (ทดสอบย้อนหลัง) ที่ 390px'),
    ('cr04-1440', 'CR-04 (ทดสอบย้อนหลัง) ที่ 1440px'), ('cr04-390', 'CR-04 (ทดสอบย้อนหลัง) ที่ 390px'),
    ('cr04data', 'CR-04 ชุดที่เปลี่ยนข้อมูล (ทดสอบย้อนหลัง)'),
    ('phase3D', 'CR-03 3D · รอบ S&OP (ทดสอบย้อนหลัง)'), ('phase3C', 'CR-03 3C · Early warning · FVA (ทดสอบย้อนหลัง)'),
    ('phase3B', 'CR-03 3B · Run Rate OOS · ABC-XYZ · Safety Stock (ทดสอบย้อนหลัง)'), ('phase3A', 'CR-03 3A · Sales Out intake · เบิกออก (ทดสอบย้อนหลัง)'),
    ('phaseD-desktop', 'CR-01 Phase D · F1–F4 / F8 (Desktop)'), ('phaseD-390', 'CR-01 Phase D · F1–F4 / F8 (มือถือ 390px)'),
    ('mobile-390', 'มือถือ 390px ไม่ล้นแนวนอน (ทุกบัญชี · ทุกหน้า)'), ('flow', 'CR-01 Phase B · Data Adapter (Flow)'),
    ('phaseC', 'CR-01 Phase C · B1–B5 / F7 + NOLEAK ×3 หลังมีข้อเสนอ'),
    ('smoke', 'Smoke: Anchor + OPS-GATE'), ('anchors-new', 'Anchor วิธีใหม่ (CR-03)'),
]
known = {k for k, _ in SUITES}
SUITES += [(k, k) for k in data if k not in known]
rows = []
for key, title in SUITES:
    s = data.get(key)
    if not s:
        continue
    for r in s['results']:
        rows.append({'suite': title, 'key': key, 'id': r['id'], 'status': 'PASS' if r['pass'] else 'FAIL', 'detail': r.get('info', ''), 'width': s.get('width'), 'at': s.get('at'), 'build': s.get('build')})
total, passed = len(rows), sum(1 for r in rows if r['status'] == 'PASS')
suites = [(title, sum(1 for r in rows if r['key'] == key and r['status'] == 'PASS'), sum(1 for r in rows if r['key'] == key)) for key, title in SUITES if data.get(key)]
build = next((data[k].get('build') for k, _ in SUITES if data.get(k) and data[k].get('build')), '')
cons = 0
for r in RUNS:
    p = os.path.join(r, 'console-errors.txt')
    if os.path.exists(p):
        cons += len([l for l in io.open(p, encoding='utf-8').read().splitlines() if l.strip()])

ANCHORS = [   # CR-07 changes the order flow, not the Supply figures — SUP-ANCHOR · CR3-ANCHOR-NEW · CR4-ANCHOR-STAY in all() / smoke
    ('มูลค่า Stock', '฿50,091,183', '฿50,091,183'), ('DOC', '73 วัน', '70 วัน'),
    ('สถานะ เสี่ยงขาด / สั่งผลิต / ค้าง / ปกติ / NPD (+ หมดอายุ)', '7 / 2 / 9 / 98 / 4 (+7)', '6 / 4 / 7 / 99 / 4 (+7)'),
    ('At-risk 3M', '฿547,597 (4,489 ชิ้น)', '฿726,866 (7,265 ชิ้น)'), ('Quota Fit', '92% (107/116)', '95% (110/116)'),
    ('Achievement MTD', '94.1%', '94.1%'),
]
SUM = json.load(io.open(os.path.join(HERE, 'cr07_summary.json'), encoding='utf-8'))
SUB, DEC, OPEN, CLOSED = SUM['subcrs'], SUM['decisions07k'], SUM['open'], SUM['closed']

json.dump(rows, io.open(os.path.join(OUT, 'results.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
summary = {'cr': 'CR-07 (07-0 … 07k) + CR-01 / CR-03 / CR-04 / CR-05 / CR-06 regression', 'app': 'Charmiss Operations Management v' + build, 'build': build,
           'dataset': 'Integrated demo · AS OF 2026-11-23 · นาฬิกาทดสอบ 26 พ.ย. 2026 10:00', 'runs': used, 'consoleErrors': cons,
           'total': total, 'pass': passed, 'fail': total - passed, 'suites': suites, 'anchors': ANCHORS, 'subcrs': SUB, 'decisions07k': DEC, 'openIssues': OPEN, 'closedIssues': CLOSED}
json.dump(summary, io.open(os.path.join(OUT, 'summary.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
with io.open(os.path.join(OUT, 'UAT-all-cases.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f); w.writerow(['suite', 'id', 'status', 'viewport', 'run_at', 'detail'])
    for r in rows: w.writerow([r['suite'], r['id'], r['status'], r['width'], r['at'], r['detail']])
with io.open(os.path.join(OUT, 'open-issues.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f); w.writerow(['id', 'from', 'item', 'next']); [w.writerow(x) for x in OPEN]
with io.open(os.path.join(OUT, 'sub-crs.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f); w.writerow(['sub-CR', 'version', 'scope', 'budget min', 'actual min', 'acceptance']); [w.writerow(x) for x in SUB]

# access table: <run>/raw/cr07-access-table.txt — id|view|v1.6|v1.7.11|menu
acc_rows = []
for r in RUNS[::-1]:
    ap = os.path.join(r, 'raw', 'cr07-access-table.txt')
    if os.path.exists(ap):
        acc_rows = [l.split('|') for l in io.open(ap, encoding='utf-8').read().splitlines() if l.count('|') == 4]
        break
if acc_rows:
    with io.open(os.path.join(OUT, 'access-before-after.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f); w.writerow(['account', 'view', 'v1.6 access', 'v' + build + ' access', 'in menu']); [w.writerow(r) for r in acc_rows]

# screenshots: every uat/CR-07x/shots/shots/*.png (menu-* of 07k in their own gallery)
shots = []
for d in sorted(os.listdir(os.path.join(ROOT, 'uat'))):
    if not d.startswith('CR-07') or d.startswith('CR-07-UAT'):
        continue
    sd = os.path.join(ROOT, 'uat', d, 'shots', 'shots')
    if os.path.isdir(sd):
        for fn in sorted(os.listdir(sd)):
            if fn.lower().endswith(('.png', '.jpg')):
                shots.append({'cr': d[3:], 'src': '../%s/shots/shots/%s' % (d, fn), 'label': d[3:] + ' · ' + os.path.splitext(fn)[0]})
e = html.escape
css = """body{font:15px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI","Tahoma",sans-serif;color:#23334a;background:#f3f6fb;margin:0}main{max-width:1200px;margin:auto;padding:32px 20px}
h1{font-size:30px;line-height:1.25;margin:0 0 6px}h2{margin:32px 0 10px;font-size:21px}section{background:#fff;border:1px solid #dce4ef;border-radius:12px;padding:18px 20px;margin:14px 0;overflow-x:auto}
.kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.kpis div{background:#fff;border:1px solid #dce4ef;border-radius:12px;padding:14px 16px}.kpis small{display:block;color:#5b6b82}.kpis b{font-size:26px}
table{border-collapse:collapse;width:100%;font-size:13.5px}th,td{border-bottom:1px solid #e6ecf4;padding:7px 8px;text-align:left;vertical-align:top}th{background:#f6f8fb;color:#5b6b82;font-weight:600}
.pass{color:#067647;font-weight:700}.fail{color:#b42318;font-weight:700}.muted{color:#5b6b82}code{background:#f2f4f7;padding:1px 5px;border-radius:4px;font-size:12.5px}
td.d{font-family:ui-monospace,Consolas,monospace;font-size:11.5px;color:#475467;word-break:break-all;max-width:560px}td.n{text-align:right;font-variant-numeric:tabular-nums}
.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin:10px 0 18px}.gal figure{margin:0;background:#fff;border:1px solid #dce4ef;border-radius:10px;padding:8px}.gal img{width:100%;border-radius:6px;display:block}.gal figcaption{font-size:12px;color:#5b6b82;margin-top:4px}
.acc td,.acc th{font-size:12px;padding:4px 5px;white-space:nowrap}.chg{background:#fff7e6}
details summary{cursor:pointer;font-weight:600;margin:6px 0}
@media(max-width:720px){.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}"""
h = ['<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CR-07 UAT · Charmiss Operations Management v%s</title><style>%s</style></head><body><main>' % (e(build), css)]
h.append('<h1>CR-07 UAT — Charmiss Operations Management v%s</h1><p class="muted">ปรับ OMS ให้ตรง Concept Flow R2 · CR ย่อย 07-0 – 07k · %s · build <code>%s</code> · %s · ตัวรัน Headless T2 (ทุกชุด · 1440 + 390)</p>' % (e(build), e(summary['dataset']), e(build), DATE))
h.append('<div class="kpis"><div><small>ทั้งหมด</small><b>%d</b></div><div><small>ผ่าน</small><b class="pass">%d</b></div><div><small>ไม่ผ่าน</small><b class="%s">%d</b></div><div><small>ชุดทดสอบ · Console error</small><b>%d · %d</b></div></div>' % (total, passed, 'fail' if total - passed else 'pass', total - passed, len(suites), cons))
h.append('<h2>CR ย่อย</h2><section><table><thead><tr><th>CR ย่อย</th><th>Version</th><th>ขอบเขต</th><th>งบ (นาที)</th><th>ใช้จริง</th><th>รับงานด้วย</th></tr></thead><tbody>%s</tbody></table><p class="muted">เวลาใช้จริง = นาทีทำงาน (ไม่นับเวลาที่เครื่องพัก) · รายละเอียดแต่ละตัวอยู่ใน README และ uat/CR-07x/STATUS.md</p></section>' % ''.join(
    '<tr><td>%s</td><td>%s</td><td>%s</td><td class="n">%s</td><td class="n">%s</td><td>%s</td></tr>' % tuple(e(str(v if v is not None else '—')) for v in x) for x in SUB))
h.append('<h2>ผลแต่ละชุด</h2><section><table><thead><tr><th>ชุด</th><th>ผ่าน / ทั้งหมด</th></tr></thead><tbody>%s</tbody></table><p class="muted">รอบที่ใช้: %s</p></section>' % (
    ''.join('<tr><td>%s</td><td class="%s">%d / %d</td></tr>' % (e(t), 'pass' if p == n else 'fail', p, n) for t, p, n in suites),
    ' · '.join('<code>%s</code> (%d ชุด)' % (e(u), len(k)) for u, k in used)))
h.append('<h2>Anchor (AS OF 23 พ.ย. 2026 · Weekly · L4W · 3M · ไม่กรอง)</h2><section><table><thead><tr><th>ตัวเลข</th><th>วิธีเดิม (= CR-01)</th><th>วิธีใหม่ CR-03 (ค่าเริ่มต้น)</th></tr></thead><tbody>%s</tbody></table><p class="muted">CR-07 เปลี่ยน Flow ออเดอร์ / Quota / เอกสาร — ไม่เปลี่ยนตัวเลข Supply — SUP-ANCHOR · CR3-ANCHOR-NEW · CR4-ANCHOR-STAY ใน all() ตรงทุกค่า</p></section>' % ''.join('<tr><td>%s</td><td>%s</td><td>%s</td></tr>' % tuple(map(e, a)) for a in ANCHORS))
h.append('<h2>CR-07k Decisions</h2><section><table><thead><tr><th>#</th><th>ตัดสินใจ</th></tr></thead><tbody>%s</tbody></table><p class="muted">Decisions ของ 07-0 – 07j อยู่ใน README หัวข้อของแต่ละ CR ย่อย</p></section>' % ''.join('<tr><td>%s</td><td>%s</td></tr>' % tuple(map(e, x)) for x in DEC))
h.append('<h2>Open issues หลังปิด CR-07</h2><section><table><thead><tr><th>#</th><th>มาจาก</th><th>เรื่อง</th><th>ต่อไป</th></tr></thead><tbody>%s</tbody></table><p class="muted">ปิดแล้วระหว่างชุด: %s</p></section>' % (
    ''.join('<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>' % tuple(map(e, x)) for x in OPEN), e(' · '.join(CLOSED))))
if acc_rows:
    NEW = {'ceo', 'sales-mt', 'sales-tt', 'sa-direct', 'marcom', 'marcom-lead'}   # 07a: no v1.6 value
    profs = list(dict.fromkeys(r[0] for r in acc_rows)); views = list(dict.fromkeys(r[1] for r in acc_rows)); cell = {(r[0], r[1]): r for r in acc_rows}
    changed = lambda r: bool(r) and r[0] not in NEW and r[2] in ('Y', '-') and r[2] != r[3]
    def mark(r):
        if not r: return ''
        return ('✓' if r[3] == 'Y' else '—') + (' (เดิม ' + ('✓' if r[2] == 'Y' else '—') + ')' if changed(r) else '') + (' ·M' if r[4] == 'menu' else '')
    ch = sum(1 for r in acc_rows if changed(r))
    h.append('<h2>ตารางเทียบสิทธิ์ก่อน (v1.6) / หลัง (v%s) · 17 บัญชี</h2><section><p class="muted">✓ เข้าได้ · — เข้าไม่ได้ · ·M = อยู่ในเมนู · (เดิม …) = ต่างจาก v1.6 — บัญชีเดิม 11 บัญชีต่าง <b>%d</b> ช่อง · 6 บัญชีที่มีดาว (*) เป็นบัญชีใหม่ของ 07a ไม่มีค่าเดิม · หน้าใหม่ของ CR-07 (PO Ticket · คิวตรวจ · ส่งของไม่คิดเงิน) อยู่ในภาพเมนู · ไฟล์ access-before-after.csv</p><table class="acc"><thead><tr><th>หน้า</th>%s</tr></thead><tbody>%s</tbody></table></section>' % (
        e(build), ch, ''.join('<th>%s%s</th>' % (e(p), '*' if p in NEW else '') for p in profs),
        ''.join('<tr><td>%s</td>%s</tr>' % (e(v), ''.join('<td class="%s">%s</td>' % ('chg' if changed(cell.get((p, v))) else '', e(mark(cell.get((p, v))))) for p in profs)) for v in views)))
if shots:
    fig = lambda s: '<figure><a href="%s"><img src="%s" alt="%s" loading="lazy"></a><figcaption>%s</figcaption></figure>' % (e(s['src']), e(s['src']), e(s['label']), e(s['label']))
    menu = [s for s in shots if s['cr'] == '07k' and '/menu-' in s['src']]
    h.append('<h2>ภาพเมนู 17 บัญชี (v%s)</h2><section><p class="muted">ถ่ายที่ 800px (แถบเมนูเดียวกับ 1440px) · กางทุกกลุ่ม · กดภาพเพื่อดูขนาดเต็ม</p><div class="gal">%s</div></section>' % (e(build), ''.join(fig(s) for s in menu)))
    h.append('<h2>ภาพหน้าจอของแต่ละ CR ย่อย</h2><section><p class="muted">ไฟล์อยู่ใน uat/CR-07x/shots/shots/ · 1440px และ 390px</p>')
    for c in dict.fromkeys(s['cr'] for s in shots):
        rest = [s for s in shots if s['cr'] == c and s not in menu]
        if rest:
            h.append('<details%s><summary>CR-%s (%d ภาพ)</summary><div class="gal">%s</div></details>' % (' open' if c == '07k' else '', e(c), len(rest), ''.join(fig(s) for s in rest)))
    h.append('</section>')
for key, title in SUITES:
    rs = [r for r in rows if r['key'] == key]
    if not rs: continue
    s = data[key]
    h.append('<h2>%s</h2><section><p class="muted">รันเมื่อ %s · Viewport %spx</p><table><thead><tr><th style="width:34%%">Case</th><th>ผล</th><th>รายละเอียด</th></tr></thead><tbody>%s</tbody></table></section>' % (
        e(title), e(str(s.get('at', ''))[:19].replace('T', ' ')), e(str(s.get('width', ''))),
        ''.join('<tr><td>%s</td><td class="%s">%s</td><td class="d">%s</td></tr>' % (e(r['id']), r['status'].lower(), r['status'], e(r['detail'][:1500])) for r in rs)))
h.append('<p class="muted">ไฟล์ในโฟลเดอร์นี้: raw/ · raw-results.txt · results.json · UAT-all-cases.csv · summary.json · sub-crs.csv · open-issues.csv · access-before-after.csv · สร้างโดย tools/make_uat_report_cr07.py</p></main></body></html>')
io.open(os.path.join(OUT, 'CR-07-UAT-2026-12-04.html'), 'w', encoding='utf-8').write(''.join(h))
print('report:', OUT, '·', passed, '/', total, '·', len(suites), 'suites · console', cons, '· access rows', len(acc_rows), '· shots', len(shots))
