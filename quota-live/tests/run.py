#!/usr/bin/env python3
"""รันข้อเทสต์ quota-live บน Chrome แบบไม่เปิดหน้าต่าง (1440) — ใช้ตัวขับเบราว์เซอร์เดียวกับ tools/uat-headless.py

  python quota-live/tests/run.py ql1,ql2,ql4,ql5,ql7 [--real "../Prep_Stock.xlsx"] [--clock 2026-12-23T10:00:00]
  python quota-live/tests/run.py --shots quota-live/tests/shots.json
ql4 = ข้อ 1 (เริ่มจากเมนูของ Prototype) + ql4a + ql4b · ql5 = ql5a + ql5b · ql7 = ข้อ 1 (Prototype) + ql7a + ql7b · รันพร้อมกันทุกชุด แล้วจึงรัน ql5c (จับเวลา 300 SKU) เดี่ยว ๆ
ผลอยู่ในหน้าจอเท่านั้น (ผลของไฟล์จริงไม่เขียนลงโฟลเดอร์นี้)"""
import argparse, importlib.util, json, os, sys, threading, time, functools
HERE = os.path.dirname(os.path.abspath(__file__)); LIVE = os.path.dirname(HERE); ROOT = os.path.dirname(LIVE)
spec = importlib.util.spec_from_file_location('uh', os.path.join(ROOT, 'tools', 'uat-headless.py')); uh = importlib.util.module_from_spec(spec); sys.argv, keep = sys.argv[:1], sys.argv; spec.loader.exec_module(uh); sys.argv = keep
ap = argparse.ArgumentParser(); ap.add_argument('suites', nargs='?', default=''); ap.add_argument('--real', default=os.path.join(ROOT, '..', 'Prep_Stock.xlsx')); ap.add_argument('--clock', default='2026-12-23T10:00:00'); ap.add_argument('--shots'); ap.add_argument('--out'); ap.add_argument('--timeout', type=int, default=170); a = ap.parse_args()


class H(uh.Quiet):
    def do_GET(self):
        m = {'/__real__/stock': a.real, '/__real__/expected': os.path.join(LIVE, 'local', 'expected.json')}.get(self.path.split('?')[0])
        if m is None:
            if a.shots and '/local/' in self.path:   # ภาพใช้เกณฑ์สมมติเสมอ ไม่ให้เกณฑ์จริงติดไปกับภาพ
                self.send_response(200); self.send_header('Content-Type', 'text/javascript'); self.send_header('Content-Length', '0'); self.end_headers(); return
            return super().do_GET()
        ok = os.path.isfile(m); body = open(m, 'rb').read() if ok else b''; self.send_response(200 if ok else 204); self.send_header('Content-Length', str(len(body))); self.end_headers(); self.wfile.write(body)


srv = uh.Server(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start()
base = 'http://127.0.0.1:%d/quota-live/' % srv.server_address[1]; uh.set_clock(a.clock); exe = uh.find_browser(None); bad = 0
LOAD = """(async()=>{for(const f of %s)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='tests/'+f+'?t='+Date.now();s.onload=ok;s.onerror=no;document.head.appendChild(s)});return 1})()"""


def load(pg, q=''):
    pg.goto(base + 'index.html' + q, "document.readyState==='complete'&&!!(window.QL&&%s)" % ('QL.S.me' if q else 'QL.S.q')); pg.eval(LOAD % json.dumps([f for f in ('ql-tests.js', 'ql-tests2.js', 'ql-tests4.js', 'ql-tests5.js', 'ql-tests7.js') if os.path.isfile(os.path.join(HERE, f))]), wait=True)


def job(name, fn):
    global bad
    br = uh.Browser(exe)
    try:
        pg = uh.Page(br, 1440, 900)
        if name not in PROTO: load(pg)
        fn(pg); errs = pg.errors()
        with lock:
            print('%s · console errors: %d' % (name, len(errs)), *errs[:8], sep='\n   ' if errs else ' '); bad += len(errs)
    except Exception as e:
        with lock:
            print('%s · RUN ERROR %s' % (name, e)); bad += 1; print('  ', *pg.errors()[:5], sep='\n   ')
    finally:
        br.close()


def suite(name):
    def fn(pg):
        global bad
        t = time.time(); res = pg.eval('QLT.%s().then(r=>JSON.stringify(r))' % name, wait=True, timeout=a.timeout); res = json.loads(res); f = [r for r in res if not r['ok']]
        with lock:
            for r in res:
                print('%s %-9s %5d ms  %s' % ('PASS' if r['ok'] else 'FAIL', r['id'], r['ms'], json.dumps(r['info'], ensure_ascii=False)[:700]))
            print('%s: %d/%d ผ่าน · %.0f s' % (name, len(res) - len(f), len(res), time.time() - t))
        bad += len(f)
    return fn


def proto(pg):
    """ql4-1 · เมนูและลิงก์ของ Prototype → หน้าใหม่ข้างเมนู · เมนูไม่หาย · งานที่ทำค้างไม่หายเมื่อสลับหน้า · ไม่มีทางเข้าหน้าเดิมจากเมนู / Home"""
    global bad
    t = time.time(); home = base.replace('/quota-live/', '/index.html'); js = lambda x, **k: json.loads(pg.eval('JSON.stringify(%s)' % x, **k)); nm = 'การจัดการ Quota'

    def wait(x, s=60):
        e = time.time() + s
        while time.time() < e:
            try:
                if pg.eval('!!(%s)' % x): return
            except Exception:
                pass
            time.sleep(.2)
        raise RuntimeError('รอไม่เจอ: ' + x[:120])
    D = "document.querySelector('#r24f').contentDocument"; UP = "(()=>{const f=document.querySelector('#r24f');return f&&!f.hidden&&f.contentWindow.QL&&f.contentWindow.QL.S.q&&f.contentDocument.querySelector('#ov tbody tr')})()"; MENU = "document.querySelector('nav button[data-view=allocation]').click()"
    BOX = "(()=>{const f=document.querySelector('#r24f').getBoundingClientRect(),m=document.querySelector('.shell>aside').getBoundingClientRect(),h=document.querySelector('main>header').getBoundingClientRect(),o=%s.querySelector('#ov');return{gap:[f.left-m.right,f.top-h.bottom,innerWidth-f.right,innerHeight-f.bottom].map(Math.round),menu:Math.round(m.width),over:o.scrollWidth-o.clientWidth}})()" % D
    pg.goto(home, "document.readyState==='complete'&&!!document.querySelector('#loginRole option[value=root]')"); pg.eval("document.getElementById('login').click()"); wait("session&&document.querySelector('nav button[data-view=allocation]')"); time.sleep(.5)
    r = {'menu': js("[...document.querySelectorAll('nav button[data-view=allocation]')].map(b=>b.innerText.replace(/\\s+/g,' '))"), 'cut': js("(()=>{const b=document.querySelector('nav button[data-view=allocation]');return b.scrollWidth>b.clientWidth})()"), 'cycle': js("[...document.querySelectorAll('[data-cr7-rq-home=cycle]')].length")}
    pg.eval(MENU); wait(UP); time.sleep(.3); r['new'] = js("[%s.querySelector('h1').textContent,document.querySelector('.c5-crumb b').textContent,!!document.querySelector('nav button[data-view=allocation].active'),!!%s.querySelector('#backm')]" % (D, D)); r['open'] = js(BOX)
    pg.eval("document.querySelector('[data-cr6-side]').click()"); time.sleep(.6); r['fold'] = js(BOX); pg.eval("document.querySelector('[data-cr6-side]').click()"); time.sleep(.6)
    pg.eval("(()=>{const i=%s.querySelector('#find');i.value='Lip';i.dispatchEvent(new Event('input',{bubbles:true}));render()})()" % D); pg.eval("navigate('orders')"); time.sleep(.5); r['away'] = js("[view,document.querySelector('#r24f').hidden,document.querySelector('main>.content').offsetHeight>200]"); pg.eval(MENU); time.sleep(.5); r['kept'] = js("%s.querySelector('#find').value" % D)
    for k, go in (('home', "navigate('overview');render();const h=document.querySelector('#page [data-hm-go=allocation]:not([data-cr6-inbox])');h?h.click():navigate('allocation')"), ('stock', "navigate('sqStock');sqqGoQuota('91001')"), ('search', "cr6Go('allocation',{sku:'71001'})"), ('hash', "navigate('overview');location.hash='#allocation'")):
        pg.eval('(()=>{%s})()' % go); time.sleep(.4); wait(UP); time.sleep(.6); r[k] = js("[view,(%s.querySelector('#side:not([hidden]) h2')||{}).textContent||'',(%s.querySelector('#toast')||{}).textContent||'',!document.querySelector('#cr6Drawer:not([hidden])')]" % (D, D))
    pg.eval("(()=>{document.body.insertAdjacentHTML('beforeend','<button id=zz data-r10-req=\"-\">x</button>');document.querySelector('#zz').click()})()"); time.sleep(1); r['borrow'] = js("[document.querySelector('#r24f').hidden,document.querySelector('h1').innerText,[...document.querySelectorAll('.q8-tabs,.q8-kpis,.q8-top,.q8-req,#new')].filter(x=>x.offsetParent).length]")   # เลขคำขอยืม = รายการคำขอยืมของชุดเดิม ไม่มีแท็บ Quota เดิม
    pg.eval(MENU); time.sleep(.5); r['again'] = js("[!document.querySelector('#r24f').hidden,document.querySelector('.c5-crumb b').textContent]"); pg.eval("document.querySelector('#globalLogout').click()"); time.sleep(.5); r['out'] = js("[!!session,!!document.querySelector('#r24f')]")
    fit = lambda b, m: b['gap'] == [0, 0, 0, 0] and b['menu'] == m and (b['over'] == 0 or m > 64)   # กางเมนู = ตารางเลื่อนซ้ายขวาในตัวเองได้
    ok = len(r['menu']) == 1 and r['menu'][0].startswith('▦' + nm) and not r['cut'] and r['cycle'] == 0 and r['new'] == [nm, nm, True, False] and fit(r['open'], 228) and fit(r['fold'], 64) and r['away'] == ['orders', True, True] and r['kept'] == 'Lip' and r['home'][0] == 'allocation' and r['stock'] == ['allocation', '91001', '', True] and r['search'][1] == '' and 'ไม่พบ SKU 71001' in r['search'][2] and r['hash'][0] == 'allocation' and r['borrow'] == [True, 'คำขอยืม Stock', 0] and r['again'] == [True, nm] and r['out'] == [False, False]
    with lock:
        print('%s ql4-1     %5d ms  %s' % ('PASS' if ok else 'FAIL', (time.time() - t) * 1000, json.dumps(r, ensure_ascii=False)))
    bad += not ok


def proto7(pg):
    """ql7-1 · หน้า Quota มี 4 แท็บ · เมนู จัดการข้อมูล > ข้อมูล Quota เปิดในกรอบเดียวกัน · ร่างที่ทำค้างไม่หายเมื่อสลับเมนู · ลิงก์เปิดแท็บที่ถูก · Sales TT ไม่เห็นเมนูนี้"""
    global bad
    t = time.time(); home = base.replace('/quota-live/', '/index.html'); js = lambda x, **k: json.loads(pg.eval('JSON.stringify(%s)' % x, **k)); r = {}

    def wait(x, s=30):
        e = time.time() + s
        while time.time() < e:
            try:
                if pg.eval('!!(%s)' % x): return
            except Exception:
                pass
            time.sleep(.1)
        raise RuntimeError('รอไม่เจอ: ' + x[:140])
    run = lambda x: json.loads(pg.eval("(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),A=document.querySelector('#r24f'),B=document.querySelector('#r27f'),a=A&&A.contentDocument,b=B&&B.contentDocument,q=A&&A.contentWindow,d=B&&B.contentWindow;%s})().then(r=>JSON.stringify(r===undefined?null:r))" % x, wait=True, timeout=40))
    MENU = "document.querySelector('nav button[data-view=quotaData]')"; UP = "(()=>{const f=document.querySelector('#r24f');return f&&!f.hidden&&f.contentWindow.QL&&f.contentWindow.QL.S.q&&f.contentDocument.querySelector('#view table')})()"; UP7 = "(()=>{const f=document.querySelector('#r27f');return f&&!f.hidden&&f.contentWindow.QL&&f.contentWindow.QL.S.me&&f.contentDocument.querySelector('#syncs,#maps')})()"
    pg.goto(home, "document.readyState==='complete'&&!!document.querySelector('#loginRole option[value=root]')"); pg.eval("document.getElementById('login').click()"); wait("session&&" + MENU); time.sleep(.4)
    r['menu'] = js("[%s.innerText.replace(/\\s+/g,' '),%s.closest('.navgroup').dataset.group,%s.scrollWidth>%s.clientWidth,!!document.querySelector('nav button[data-view=supIntake]')]" % (MENU, MENU, MENU, MENU)); r['other'] = js("['salesRep','salesAdmin','manager','marcom'].map(x=>{const k=session.role;session.role=x;try{return workCanVisit('quotaData')}finally{session.role=k}})")
    pg.eval("document.querySelector('nav button[data-view=allocation]').click()"); wait(UP); time.sleep(.3); r['tabs'] = run("return[...a.querySelectorAll('.tabs [data-a=tab]')].map(b=>b.childNodes[0].textContent)"); r['link'] = run("return!!a.querySelector('#todata')")
    r['draft'] = run("const s=await q.api.post('/alloc-sets',{as_of:q.QL.S.me.today,replace:true});await q.QL.openSet(s.id);a.querySelector('[data-m=sys]').click();for(let i=0;i<60&&!a.querySelector('#set');i++)await W(50);for(const[k,v]of[['91001|TT','321'],['91006|ECOM','555']]){const i=a.querySelector('#set input[data-k=\"'+k+'\"]');i.value=v;i.dispatchEvent(new q.Event('change',{bubbles:true}));await q.QL.idle()}return q.QL.S.set.count.act")
    pg.eval(MENU + '.click()'); wait(UP7); time.sleep(.3); r['data'] = run("return[b.querySelector('h1').textContent,document.querySelector('.c5-crumb').innerText.replace(/\\s+/g,' ').trim(),%s.className.includes('active'),A.hidden,b.querySelector('[aria-selected=true]').childNodes[0].textContent,!!b.querySelector('#toquota')]" % MENU)
    r['sync'] = run("await d.api.setPortal('zone');await d.QL.refresh('all');await W(200);return document.querySelector('nav button[data-view=quotaData] .sq-badge').textContent*1>0")
    pg.eval("document.querySelector('nav button[data-view=allocation]').click()"); wait(UP); wait("document.querySelector('#r24f').contentDocument.querySelector('#upd')"); r['back'] = run("return['91001|TT','91006|ECOM'].map(k=>a.querySelector('#set input[data-k=\"'+k+'\"]').value).concat(/ผลเปลี่ยน|ผลไม่เปลี่ยน/.test(a.querySelector('#upd').textContent),q.QL.S.set.step)")
    pg.eval("document.querySelector('#r24f').contentDocument.querySelector('.tabs .src').click()"); wait("view==='quotaData'&&!document.querySelector('#r27f').hidden"); time.sleep(.5); r['time'] = run("return[b.querySelector('[aria-selected=true]').dataset.v,%s.className.includes('active')]" % MENU)
    pg.eval("navigate('allocation')"); time.sleep(.4); run("await q.QL.go('ov');a.querySelector('#menu').click();[...a.querySelectorAll('#pop [data-a=data]')].pop().click()"); wait("view==='quotaData'"); time.sleep(.6); r['docs'] = run("return b.querySelector('[aria-selected=true]').dataset.v")
    run("const u=b.querySelector('#user');u.value='Sales TT';u.dispatchEvent(new d.Event('change',{bubbles:true}))"); wait("view==='allocation'&&!" + MENU); time.sleep(.6); r['tt'] = run("return[view,!!document.querySelector('nav button[data-view=quotaData]'),a.querySelector('#user').value,!!a.querySelector('.tabs button.src')]")
    run("const u=a.querySelector('#user');u.value='Admin Officer';u.dispatchEvent(new q.Event('change',{bubbles:true}))"); wait(MENU); r['admin'] = True; pg.eval("document.querySelector('#globalLogout').click()"); time.sleep(.4); r['out'] = js("[!!document.querySelector('#r24f'),!!document.querySelector('#r27f')]")
    nm = 'ข้อมูล Quota'; ok = ('⇅' + nm) in r['menu'][0] and 'Phase 1' in r['menu'][0] and r['menu'][1:] == ['data', False, True] and r['other'] == [False] * 4 and r['tabs'] == ['ภาพรวม', 'Stock', 'ชุดจัดสรร', 'เกณฑ์อายุ'] and not r['link'] and r['draft'] == 2 and r['data'] == [nm, 'จัดการข้อมูล / ' + nm, True, True, 'Sync จาก Portal', False] and r['sync'] and r['back'] == ['321', '555', True, 3] and r['time'] == ['sync', True] and r['docs'] == 'map' and r['tt'] == ['allocation', False, 'Sales TT', False] and r['out'] == [False, False]
    with lock:
        print('%s ql7-1     %5d ms  %s' % ('PASS' if ok else 'FAIL', (time.time() - t) * 1000, json.dumps(r, ensure_ascii=False)))
    bad += not ok


def shots(pg):
    for s in json.load(open(a.shots, encoding='utf-8')):
        if s.get('q'): load(pg, s['q'])
        if s.get('w'): pg.s('Emulation.setDeviceMetricsOverride', {'width': s['w'], 'height': s['h'], 'deviceScaleFactor': 1, 'mobile': False})
        pg.eval('(async()=>{const{$,$$,W,S,act,user,until,type}=QLT._;%s;await W(300);return 1})()' % s['js'], wait=True, timeout=60); pg.shot(os.path.join(a.out or ROOT, s['out'])); print('shot', s['out'])


lock = threading.Lock(); names = [x for n in a.suites.split(',') if n for x in {'ql4': ('ql4-1', 'ql4a', 'ql4b'), 'ql5': ('ql5a', 'ql5b', 'ql5c'), 'ql7': ('ql7-1', 'ql7a', 'ql7b')}.get(n, (n,))]; PROTO = {'ql4-1': proto, 'ql7-1': proto7}; jobs = [(n, PROTO.get(n) or suite(n)) for n in names] + ([('shots', shots)] if a.shots else []); solo = [j for j in jobs if j[0] == 'ql5c']; th = [threading.Thread(target=job, args=j) for j in jobs if j not in solo]; [t.start() for t in th]; [t.join() for t in th]; [job(*j) for j in solo]
print('รวม: ' + ('ผ่านทั้งหมด' if not bad else 'ไม่ผ่าน %d' % bad)); sys.exit(1 if bad else 0)
