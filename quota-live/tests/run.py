#!/usr/bin/env python3
"""รันข้อเทสต์ quota-live บน Chrome แบบไม่เปิดหน้าต่าง (1440) — ใช้ตัวขับเบราว์เซอร์เดียวกับ tools/uat-headless.py

  python quota-live/tests/run.py ql1,ql2,ql4,ql5,ql7 [--real "../Prep_Stock.xlsx"] [--clock 2026-12-23T10:00:00]
  python quota-live/tests/run.py --shots quota-live/tests/shots.json
ql4 = ข้อ 1 (เริ่มจากเมนูของ Prototype) + ql4a + ql4b · ql5 = ql5a + ql5b · ql7 = ข้อ 1 (Prototype) + ql7a + ql7b · รันพร้อมกันทุกชุด แล้วจึงรัน ql5c (จับเวลา 300 SKU) เดี่ยว ๆ
ผลอยู่ในหน้าจอเท่านั้น (ผลของไฟล์จริงไม่เขียนลงโฟลเดอร์นี้)"""
import argparse, importlib.util, json, os, re, sys, threading, time, functools
HERE = os.path.dirname(os.path.abspath(__file__)); LIVE = os.path.dirname(HERE); ROOT = os.path.dirname(LIVE)
spec = importlib.util.spec_from_file_location('uh', os.path.join(ROOT, 'tools', 'uat-headless.py')); uh = importlib.util.module_from_spec(spec); sys.argv, keep = sys.argv[:1], sys.argv; spec.loader.exec_module(uh); sys.argv = keep
ap = argparse.ArgumentParser(); ap.add_argument('suites', nargs='?', default=''); ap.add_argument('--real', default=os.path.join(ROOT, '..', 'Prep_Stock.xlsx')); ap.add_argument('--clock', default='2026-12-23T10:00:00'); ap.add_argument('--shots'); ap.add_argument('--sample', action='store_true', help='ใช้เกณฑ์สมมติ แม้มี local/defaults.js'); ap.add_argument('--out'); ap.add_argument('--timeout', type=int, default=170); a = ap.parse_args()


class H(uh.Quiet):
    def do_GET(self):
        m = {'/__real__/stock': a.real, '/__real__/expected': os.path.join(LIVE, 'local', 'expected.json')}.get(self.path.split('?')[0])
        if m is None:
            if (a.shots or a.sample) and '/local/' in self.path:   # ภาพใช้เกณฑ์สมมติเสมอ ไม่ให้เกณฑ์จริงติดไปกับภาพ
                self.send_response(200); self.send_header('Content-Type', 'text/javascript'); self.send_header('Content-Length', '0'); self.end_headers(); return
            return super().do_GET()
        ok = os.path.isfile(m); body = open(m, 'rb').read() if ok else b''; self.send_response(200 if ok else 204); self.send_header('Content-Length', str(len(body))); self.end_headers(); self.wfile.write(body)


srv = uh.Server(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start()
base = 'http://127.0.0.1:%d/quota-live/' % srv.server_address[1]; uh.set_clock(a.clock); exe = uh.find_browser(None); bad = 0
LOAD = """(async()=>{for(const f of %s)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='tests/'+f+'?t='+Date.now();s.onload=ok;s.onerror=no;document.head.appendChild(s)});return 1})()"""


def load(pg, q=''):
    pg.goto(base + 'index.html' + q, "document.readyState==='complete'&&!!(window.QL&&%s)" % ('QL.S.me' if q else 'QL.S.q')); pg.eval(LOAD % json.dumps([f for f in ('ql-tests.js', 'ql-tests2.js', 'ql-tests4.js', 'ql-tests5.js', 'ql-tests7.js', 'ql-tests8.js', 'ql-tests8c.js', 'ql-tests9.js', 'ql-tests10.js', 'ql-tests11.js', 'ql-tests12.js', 'ql-tests13.js', 'ql-tests14.js', 'ql-tests15.js', 'ql-tests16.js', 'ql-tests17.js', 'ql-tests18.js', 'ql-tests19.js', 'ql-tests20.js') if os.path.isfile(os.path.join(HERE, f))]), wait=True)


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
                print('%s %-9s %5d ms  %s' % ('PASS' if r['ok'] else 'FAIL', r['id'], r['ms'], json.dumps(r['info'], ensure_ascii=False)[:700 if r['ok'] else 3000]))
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
    pg.goto(home, "document.readyState==='complete'&&!!document.querySelector('#loginRole option[value=root]')"); pg.eval("try{localStorage.setItem('ops.phase','3')}catch(e){};PH.n=3"); pg.eval("document.getElementById('login').click()"); wait("session&&document.querySelector('nav button[data-view=allocation]')"); time.sleep(.5)
    r = {'menu': js("[...document.querySelectorAll('nav button[data-view=allocation]')].map(b=>b.innerText.replace(/\\s+/g,' '))"), 'cut': js("(()=>{const b=document.querySelector('nav button[data-view=allocation]');return b.scrollWidth>b.clientWidth})()"), 'cycle': js("[...document.querySelectorAll('[data-cr7-rq-home=cycle]')].length")}
    pg.eval(MENU); wait(UP); time.sleep(.3); r['new'] = js("[%s.querySelector('h1').textContent,document.querySelector('.c5-crumb b').textContent,!!document.querySelector('nav button[data-view=allocation].active'),!!%s.querySelector('#backm')]" % (D, D)); r['open'] = js(BOX)
    pg.eval("document.querySelector('[data-cr6-side]').click()"); time.sleep(.6); r['fold'] = js(BOX); pg.eval("document.querySelector('[data-cr6-side]').click()"); time.sleep(.6)
    pg.eval("(()=>{const i=%s.querySelector('#find');i.value='Lip';i.dispatchEvent(new Event('input',{bubbles:true}));render()})()" % D); pg.eval("navigate('orders')"); time.sleep(.5); r['away'] = js("[view,document.querySelector('#r24f').hidden,document.querySelector('main>.content').offsetHeight>200]"); pg.eval(MENU); time.sleep(.5); r['kept'] = js("%s.querySelector('#find').value" % D)
    for k, go in (('home', "navigate('overview');render();const h=document.querySelector('#page [data-hm-go=allocation]:not([data-cr6-inbox])');h?h.click():navigate('allocation')"), ('stock', "navigate('sqStock');sqqGoQuota('91001')"), ('search', "cr6Go('allocation',{sku:'71001'})"), ('hash', "navigate('overview');location.hash='#allocation'")):
        pg.eval('(()=>{%s})()' % go); time.sleep(.4); wait(UP); time.sleep(.6); r[k] = js("[view,(%s.querySelector('#side:not([hidden]) h2')||{}).textContent||'',(%s.querySelector('#toast')||{}).textContent||'',!document.querySelector('#cr6Drawer:not([hidden])')]" % (D, D))
    pg.eval("(()=>{document.body.insertAdjacentHTML('beforeend','<button id=zz data-r10-req=\"-\">x</button>');document.querySelector('#zz').click()})()"); time.sleep(1); r['borrow'] = js("[document.querySelector('#r24f').hidden,document.querySelector('h1').innerText,[...document.querySelectorAll('.q8-tabs,.q8-kpis,.q8-top,.q8-req,#new')].filter(x=>x.offsetParent).length]")   # เลขคำขอยืม = รายการคำขอยืมของชุดเดิม ไม่มีแท็บ Quota เดิม
    pg.eval(MENU); time.sleep(.5); r['again'] = js("[!document.querySelector('#r24f').hidden,document.querySelector('.c5-crumb b').textContent]"); pg.eval("document.querySelector('#globalLogout').click()"); time.sleep(.5); r['out'] = js("[!!session,!!document.querySelector('#r24f')]")
    fit = lambda b, m: b['gap'] == [0, 0, 0, 0] and b['menu'] == m   # จอไม่พอ = ตารางเลื่อนซ้ายขวาในตัวเอง
    ok = len(r['menu']) == 1 and r['menu'][0].startswith('▦' + nm) and not r['cut'] and r['cycle'] == 0 and r['new'] == [nm, nm, True, False] and fit(r['open'], 228) and fit(r['fold'], 64) and r['away'] == ['orders', True, True] and r['kept'] == 'Lip' and r['home'][0] == 'allocation' and r['stock'] == ['allocation', '91001', '', True] and r['search'][1] == '' and 'ไม่พบ SKU 71001' in r['search'][2] and r['hash'][0] == 'allocation' and r['borrow'] == [True, 'คำขอยืม Stock', 0] and r['again'] == [True, nm] and r['out'] == [False, False]
    with lock:
        print('%s ql4-1     %5d ms  %s' % ('PASS' if ok else 'FAIL', (time.time() - t) * 1000, json.dumps(r, ensure_ascii=False)))
    bad += not ok


def proto7(pg):
    """ql7-1 · หน้า Quota มี 2 แท็บ (แท็บ Stock ซ่อนใน Phase 1) · เมนู จัดการข้อมูล > ข้อมูล Quota เปิดในกรอบเดียวกัน · ร่างที่ทำค้างไม่หายเมื่อสลับเมนู · ลิงก์เปิดแท็บที่ถูก · Sales TT ไม่เห็นเมนูนี้"""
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
    MENU = "document.querySelector('nav button[data-view=quotaData]')"; UP = "(()=>{const f=document.querySelector('#r24f');return f&&!f.hidden&&f.contentWindow.QL&&f.contentWindow.QL.S.q&&f.contentDocument.querySelector('#view table')})()"; UP7 = "(()=>{const f=document.querySelector('#r27f');return f&&!f.hidden&&f.contentWindow.QL&&f.contentWindow.QL.S.me&&f.contentDocument.querySelector('#crit,#parts')})()"
    pg.goto(home, "document.readyState==='complete'&&!!document.querySelector('#loginRole option[value=root]')"); pg.eval("try{localStorage.setItem('ops.phase','3')}catch(e){};PH.n=3"); pg.eval("document.getElementById('login').click()"); wait("session&&" + MENU); time.sleep(.4)
    r['menu'] = js("[%s.innerText.replace(/\\s+/g,' '),%s.closest('.navgroup').dataset.group,%s.scrollWidth>%s.clientWidth,!!document.querySelector('nav button[data-view=supIntake]')]" % (MENU, MENU, MENU, MENU)); r['other'] = js("['salesRep','salesAdmin','manager','marcom'].map(x=>{const k=session.role;session.role=x;try{return workCanVisit('quotaData')}finally{session.role=k}})")
    pg.eval("document.querySelector('nav button[data-view=allocation]').click()"); wait(UP); time.sleep(.3); r['tabs'] = run("return[...a.querySelectorAll('.tabs [data-a=tab]')].map(b=>b.childNodes[0].textContent)"); r['link'] = run("return!!a.querySelector('.pgs')")
    r['draft'] = run("const s=await q.api.post('/alloc-sets',{as_of:q.QL.S.me.today,replace:true});await q.QL.openSet(s.id);a.querySelector('[data-m=sys]').click();for(let i=0;i<60&&!a.querySelector('#set');i++)await W(50);for(const[k,v]of[['91001|TT','321'],['91006|Shopee','555']]){const i=a.querySelector('#set input[data-k=\"'+k+'\"]');i.value=v;i.dispatchEvent(new q.Event('change',{bubbles:true}));await q.QL.idle()}return q.QL.S.set.count.act")
    pg.eval(MENU + '.click()'); wait(UP7); time.sleep(.3); r['data'] = run("return[b.querySelector('h1').textContent,document.querySelector('.c5-crumb').innerText.replace(/\\s+/g,' ').trim(),%s.className.includes('active'),A.hidden,b.querySelector('[aria-selected=true]').childNodes[0].textContent,!!b.querySelector('.pgs')]" % MENU)
    r['sync'] = run("await d.api.setPortal('zone');await d.QL.refresh('all');await W(200);return document.querySelector('nav button[data-view=quotaData] .sq-badge').textContent*1>0")
    pg.eval("document.querySelector('nav button[data-view=allocation]').click()"); wait(UP); wait("document.querySelector('#r24f').contentDocument.querySelector('#upd')"); r['back'] = run("return['91001|TT','91006|Shopee'].map(k=>a.querySelector('#set input[data-k=\"'+k+'\"]').value).concat(/ผลเปลี่ยน|ผลไม่เปลี่ยน/.test(a.querySelector('#upd').textContent),q.QL.S.set.step)")
    pg.eval("document.querySelector('#r24f').contentDocument.querySelector('#sy').click()"); wait("document.querySelector('#r24f').contentDocument.querySelector('#syncs')"); r['time'] = run("return[view,a.querySelectorAll('#syncs tbody tr').length,!!a.querySelector('#syncnow')]"); pg.eval("r28Go('data',{tab:'sync'})"); time.sleep(.6); r['old'] = run("return[view,!a.querySelector('#pop').hidden]")
    pg.eval("r28Go('data',{tab:'crit'})"); wait("document.querySelector('#r27f').contentDocument.querySelector('#crit')"); r['docs'] = run("return b.querySelector('[aria-selected=true]').dataset.v")
    run("await d.QL.viewAs('Sales TT')"); wait("view==='allocation'&&!" + MENU); time.sleep(.6); r['tt'] = run("return[view,!!document.querySelector('nav button[data-view=quotaData]'),a.querySelector('#who small').textContent,!!a.querySelector('#sy')]")
    run("await q.QL.viewAs('Admin Officer')"); wait(MENU); r['admin'] = True; pg.eval("document.querySelector('#globalLogout').click()"); time.sleep(.4); r['out'] = js("[!!document.querySelector('#r24f'),!!document.querySelector('#r27f')]")
    nm = 'ข้อมูล Quota'; ok = ('⇅' + nm) in r['menu'][0] and 'Phase 1' in r['menu'][0] and r['menu'][1:] == ['data', False, True] and r['other'] == [False] * 4 and r['tabs'] == ['ภาพรวม', 'รายการจัดสรร'] and not r['link'] and r['draft'] == 2 and r['data'] == [nm, 'จัดการข้อมูล / ' + nm, True, True, 'เกณฑ์อายุสินค้าและ Tier', False] and r['sync'] and r['back'] == ['321', '555', True, 3] and r['time'] == ['allocation', 5, True] and r['old'] == ['allocation', True] and r['docs'] == 'crit' and r['tt'] == ['allocation', False, 'Sales TT', True] and r['out'] == [False, False]
    with lock:
        print('%s ql7-1     %5d ms  %s' % ('PASS' if ok else 'FAIL', (time.time() - t) * 1000, json.dumps(r, ensure_ascii=False)))
    bad += not ok


def tools(pg, phase=3):
    """phase = Phase ที่เลือกก่อนเข้าระบบ (3 = เห็นทุกหน้า · None = ตามที่ Browser จำไว้) · ตัวช่วยของ ql8 ที่เริ่มจาก Prototype: เข้าระบบ · รอ · รันคำสั่งในหน้า (F(id) = เอกสารในกรอบ · Q(id) = หน้าต่างในกรอบ)"""
    def wait(x, s=30):
        e = time.time() + s
        while time.time() < e:
            try:
                if pg.eval('!!(%s)' % x): return
            except Exception:
                pass
            time.sleep(.1)
        raise RuntimeError('รอไม่เจอ: ' + x[:160])
    run = lambda x, t=50: json.loads(pg.eval("(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),U=async(f,s=15)=>{for(let i=0;i<s*20;i++){try{const v=f();if(v)return v}catch(e){}await W(50)}throw Error('รอไม่เจอ '+f)},$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],F=i=>$('#'+i).contentDocument,Q=i=>$('#'+i).contentWindow,AS=async(i,u)=>{await Q(i).QL.viewAs(u);await U(()=>Q(i).QL.S.me&&Q(i).QL.S.me.role===u);await W(150)};%s})().then(r=>JSON.stringify(r===undefined?null:r))" % x, wait=True, timeout=t))
    pg.goto(base.replace('/quota-live/', '/index.html'), "document.readyState==='complete'&&!!document.querySelector('#loginRole option[value=root]')"); phase and pg.eval("try{localStorage.setItem('ops.phase','%d')}catch(e){};PH.n=%d" % (phase, phase)); pg.eval("document.getElementById('login').click()"); wait("session&&document.querySelector('nav button[data-view=allocation]')"); time.sleep(.4)
    return wait, run


def report(name, ok, t, r):
    global bad
    with lock:
        print('%s %-9s %5d ms  %s' % ('PASS' if ok else 'FAIL', name, (time.time() - t) * 1000, json.dumps(r, ensure_ascii=False)[:3500]))
    bad += not ok


SLOT = {'allocation': 'r24f', 'salesPlan': 'r28plan', 'quotaData': 'r27f', 'qProd': 'r28prod', 'qMap': 'r28map', 'access': 'r28role'}


def proto8a(pg):
    """ql8-2 · ป้าย Phase ครบทุกเมนูของ OMS · Phase 1 มี 6 เมนู (คิวตรวจ / อนุมัติ = Phase 2 ตั้งแต่ v1.11.36) เปิดได้ทุกหน้า หัวไม่ซ้ำ · หน้า Quota 2 แท็บ  —  ql8-7 · แผงข้างในเมนู 1920 = 576 · 1440 = 480 · ตัวเลขแถวรวมไม่ถูกตัด"""
    t = time.time(); wait, run = tools(pg); r = {}
    run("$('nav button[data-view=allocation]').click();return 1"); wait("document.querySelector('#r24f').contentWindow.QL.S.q"); run("await AS('r24f','Root Admin');await U(()=>R24.pages.role!=null);await W(200)")   # Root Admin เห็นครบทุกหน้า
    r['oms'] = run("return $$('.navgroup[data-group=o2c] nav button,.navgroup[data-group=o2c] button[data-view]').filter((b,i,l)=>l.indexOf(b)===i&&b.dataset.view).map(b=>b.dataset.view+':'+((b.querySelector('[data-phase]')||{dataset:{}}).dataset.phase||''))")
    r['p1'] = run("return $$('nav button[data-view]').filter(b=>b.querySelector('[data-phase=\"1\"]')).map(b=>b.dataset.view)"); r['open'] = {}
    for v, f in SLOT.items():
        if v not in r['p1']: continue
        run("const g=$('nav button[data-view=%s]').closest('.navgroup');$('nav button[data-view=%s]').click();return 1" % (v, v)); wait("view==='%s'" % v)
        if f: wait("(()=>{const f=document.querySelector('#%s');return f&&!f.hidden&&f.contentWindow.QL&&f.contentWindow.QL.S.me&&f.contentDocument.querySelector('#view table,#view .empty')})()" % f)
        r['open'][v] = run("const h=$$('h1').concat(%s).filter(x=>x.offsetParent&&x.getBoundingClientRect().height).map(x=>x.innerText.replace(/[ⓘ\\n]/g,'').trim());return[h,document.documentElement.scrollWidth>innerWidth]" % ("[...F('%s').querySelectorAll('h1')]" % f if f else '[]'))
    run("$('nav button[data-view=allocation]').click();await W(200)"); r['tabs'] = run("return[...F('r24f').querySelectorAll('.tabs [data-a=tab]')].map(b=>b.dataset.v)")
    ok = r['oms'] and all(x.endswith((':1', ':2')) for x in r['oms']) and sorted(r['p1']) == sorted(SLOT) and all(len(v[0]) == 1 and not v[1] for v in r['open'].values()) and len({v[0][0] for v in r['open'].values()}) == 6 and 'reviewQueue:2' in r['oms'] and r['tabs'] == ['ov', 'al']
    report('ql8-2', ok, t, r); t = time.time(); r = {}
    for w, h in ((1440, 900), (1920, 1080)):
        pg.s('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': 1, 'mobile': False}); time.sleep(.6)
        r[w] = run("const o=F('r24f'),q=Q('r24f'),out=[];await q.api._write(s=>{s.cfg.stockTab=true});await q.QL.refresh('all');for(const[tab,s]of[['ov','#side'],['st','#side']]){await q.QL.go(tab);await W(150);o.querySelector('#view tbody [data-a=sku],#view tbody .skul').click();await U(()=>{const a=o.querySelector('aside:not([hidden])');return a&&a.getBoundingClientRect().width>100});await W(250);out.push(Math.round(o.querySelector('aside:not([hidden])').getBoundingClientRect().width))}await q.QL.go('ov');q.QL.S.sku=null;await q.QL.refresh('all');await W(200);const cut=[...o.querySelectorAll('#ov tfoot td')].filter(d=>d.scrollWidth>d.clientWidth+1||[...d.children].some(c=>c.getBoundingClientRect().right>d.getBoundingClientRect().right+1)).length;const f=o.querySelector('#ov tfoot td.num'),was=f.innerHTML;return[out,cut]")
    report('ql8-7', r[1440][0][0] == 480 and r[1920][0][0] == 576 and r[1440][0][1] == 560 and r[1920][0][1] == 576 and r[1440][1] == 0 and r[1920][1] == 0, t, r)   # ตัวเลข 7 หลักขึ้นไปไม่ถูกตัด = ql4-3


BADGE = "+(($('nav button[data-view=%s] .sq-badge')||{}).textContent||0)"


def proto8b(pg):
    """ql8-4 · ส่งชุดจัดสรร → ตัวเลขที่เมนู การจัดการ Quota ของผู้อนุมัติ +1 · อนุมัติในแท็บ ชุดจัดสรร แล้ว Quota เปลี่ยน ตัวเลขลด · เมนู คิวตรวจ / อนุมัติ มีแค่ 6 แท็บของ OMS ตัวเลขเท่าเดิม"""
    t = time.time(); wait, run = tools(pg); r = {}; OMS = "$$('[data-r6i-tab]').map(b=>b.dataset.r6iTab+(b.innerText.match(/\\d+/)||[''])[0])"; N = BADGE % 'allocation'; QN = BADGE % 'reviewQueue'
    run("navigate('allocation')"); wait("document.querySelector('#r24f').contentWindow.QL.S.q&&document.querySelector('#r24f').contentDocument.querySelector('#ov tbody tr')"); run("await AS('r24f','Sales Director');await W(200)"); r['n0'] = run('return ' + N); run("navigate('reviewQueue');await W(400)"); r['oms0'] = run('return ' + OMS); r['rq'] = run("return[$$('[data-r28-rq]').length,!!$('#r28appr'),%s]" % QN)
    r['set'] = run("navigate('allocation');await W(200);await AS('r24f','Sales TT Manager');const q=Q('r24f'),a=F('r24f'),s=await q.api.post('/alloc-sets',{as_of:q.QL.S.me.today,replace:true});await q.QL.openSet(s.id);a.querySelector('[data-m=sys]').click();await U(()=>a.querySelector('#set'));const i=a.querySelector('#set input[data-k=\"91001|TT\"]');i.value='77';i.dispatchEvent(new q.Event('change',{bubbles:true}));await q.QL.idle();a.querySelector('#bar .pri').click();await W(300);await q.QL.idle();a.querySelector('#bar .pri').click();await U(()=>a.querySelector('[data-a=submit]'));a.querySelector('[data-a=submit]').click();await U(()=>!q.QL.S.set&&a.querySelector('#sets'));return s.id")
    r['me'] = run("await AS('r24f','Sales Director');await W(200);const q=Q('r24f'),a=F('r24f');await q.QL.go('al');await U(()=>a.querySelector('#sets'));return[a.querySelector('#lschips [aria-pressed=true]').dataset.v,!!a.querySelector('#sets tr[data-id=\"%s\"]'),!!a.querySelector('[data-a=toappr]'),q.QL.S.q.rows.find(r=>r.sku==='91001').pools.TT.rem]" % r['set']); r['n1'] = run('return ' + N)
    run("const a=F('r24f');a.querySelector('#sets tr[data-id=\"%s\"] [data-a=open]').click();(await U(()=>a.querySelector('[data-a=approve]'))).click();(await U(()=>a.querySelector('[data-a=approve2]'))).click();await U(()=>!Q('r24f').QL.S.set&&a.querySelector('#lschips'));await W(300)" % r['set']); r['n2'] = run('return ' + N); r['rem'] = run("return[view,Q('r24f').QL.S.q.rows.find(r=>r.sku==='91001').pools.TT.rem]")
    run("navigate('reviewQueue');await W(400)"); r['oms2'] = run('return ' + OMS); r['rq2'] = run('return ' + QN)
    ok = r['n1'] == r['n0'] + 1 and r['n2'] == r['n0'] and r['me'][:3] == ['wait', True, False] and r['me'][3] != 77 and r['rem'] == ['allocation', 77] and len(r['oms0']) == 6 and r['oms0'] == r['oms2'] and r['rq'][:2] == [0, False] and r['rq'][2] == r['rq2']
    report('ql8-4', ok, t, r)


def proto16(pg):
    """ql16-1 · เมนู คิวตรวจ / อนุมัติ เป็น Phase 2 · ลิงก์เดิม 3 แบบเปิดชุดหรือแผนเดิมในที่ใหม่ อนุมัติได้ตรงนั้น ตัวเลขที่เมนูลด  —  ql16-18 · ดูแผน เต็มจอ เปิดใน Sales Planning แล้วย้อนกลับ = ขั้น ① แบบและเดือนเดิม"""
    t = time.time(); wait, run = tools(pg); r = {}; NQ = BADGE % 'allocation'; NP = BADGE % 'salesPlan'
    run("$('nav button[data-view=allocation]').click();await U(()=>Q('r24f').QL.S.q);await AS('r24f','Admin Officer')"); r['phase'] = run("return $('nav button[data-view=reviewQueue] [data-phase]').dataset.phase")
    r['ids'] = run("const x=Q('r24f'),q=x.api,a=await q.post('/alloc-sets',{as_of:x.QL.S.me.today,replace:true});await q.put('/alloc-sets/'+a.id,{rev:(await q.get('/alloc-sets/'+a.id)).rev,cells:[{sku:'91009',pool:'TT',val:21}]});await q.post('/alloc-sets/'+a.id+'/submit',{rev:(await q.get('/alloc-sets/'+a.id)).rev,confirmStale:true});const p=await q.post('/plan-sets',{year:2027,replace:true});await q.put('/plan-sets/'+p.id,{rev:(await q.get('/plan-sets/'+p.id)).rev,cells:[{shop:'Lotus',key:'91001',m:5,val:333}]});await q.post('/plan-sets/'+p.id+'/submit',{rev:(await q.get('/plan-sets/'+p.id)).rev});await AS('r24f','Sales Director');await W(300);return[a.id,p.id]"); r['n0'] = run('return[%s,%s]' % (NQ, NP))
    run("navigate('overview');await W(150);location.hash='#reviewQueue?tab=quota&set=%s';render()" % r['ids'][0]); wait("document.querySelector('#r24f').contentDocument.querySelector('[data-a=approve]')"); r['quota'] = run("return[view,Q('r24f').QL.S.set.id]"); run("F('r24f').querySelector('[data-a=approve]').click();(await U(()=>F('r24f').querySelector('[data-a=approve2]'))).click();await U(()=>!Q('r24f').QL.S.set&&F('r24f').querySelector('#lschips'));await W(300)"); r['n1'] = run('return[%s,%s]' % (NQ, NP))
    run("navigate('overview');await W(150);location.hash='#reviewQueue?tab=plan&set=%s';render()" % r['ids'][1]); wait("document.querySelector('#r28plan').contentDocument.querySelector('[data-a=approve]')"); r['plan'] = run("return[view,Q('r28plan').QL.TAB.plan.state().id]"); run("F('r28plan').querySelector('[data-a=approve]').click();(await U(()=>F('r28plan').querySelector('[data-a=approve2]'))).click();await U(()=>/^อนุมัติแล้ว/.test(F('r28plan').querySelector('#toast').textContent));await W(300)"); r['n2'] = run('return[%s,%s]' % (NQ, NP)); r['stay'] = run('return view')
    r['tabs'] = run("navigate('overview');await W(150);location.hash='#reviewQueue?tab=quota';render();await U(()=>view==='allocation'&&F('r24f').querySelector('#lschips'));const a=view;navigate('overview');await W(150);location.hash='#reviewQueue?tab=plan';render();await U(()=>view==='salesPlan'&&F('r28plan').querySelector('#lsbar'));return[a,view,Q('r28plan').QL.S.tab]")
    ok = r['phase'] == '2' and r['quota'] == ['allocation', r['ids'][0]] and r['plan'] == ['salesPlan', r['ids'][1]] and r['n1'] == [r['n0'][0] - 1, r['n0'][1]] and r['n2'] == [r['n1'][0], r['n1'][1] - 1] and r['stay'] == 'salesPlan' and r['tabs'] == ['allocation', 'salesPlan', 'pls']
    ids = r['ids']; report('ql16-1', ok, t, r); t = time.time(); r = {}
    r['side'] = run("navigate('allocation');await W(200);const x=Q('r24f'),d=F('r24f');await AS('r24f','Admin Officer');await x.QL.go('ov');d.querySelector('#main').click();await U(()=>d.querySelector('[data-a=wkind],[data-a=fresh]'));const f=d.querySelector('[data-a=fresh]');if(f){f.click();await U(()=>d.querySelector('[data-a=wkind]'))}d.querySelector('[data-a=wkind][data-v=month]').click();await W(150);d.querySelector('#vpbtn').click();await U(()=>d.querySelector('#vp'));d.querySelector('#vpfull').click();await W(300);return[d.querySelector('#wmo').value,Math.round(d.querySelector('#side').getBoundingClientRect().width)===$('#r24f').offsetWidth]")
    r['go'] = run("F('r24f').querySelector('[data-a=vpgo]').click();await U(()=>view==='salesPlan'&&F('r28plan').querySelector('#pl'));await W(300);return[view,F('r28plan').querySelector('#ply').value]"); run("history.back();await U(()=>view==='allocation');await W(500)"); r['back'] = run("const d=F('r24f');return[view,(d.querySelector('#wmo')||{}).value,!!d.querySelector('[data-a=wkind][data-v=month][aria-checked=true]'),d.querySelector('#side').hidden]")
    ok = r['side'][1] and r['go'] == ['salesPlan', r['side'][0][:4]] and r['back'] == ['allocation', r['side'][0], True, True]
    report('ql16-18', ok, t, r); t = time.time(); r = {}
    for k, i in zip(('quota', 'plan'), ids):   # เปิด quota-live เดี่ยว ๆ ด้วยลิงก์เดิม ?page=appr&set=
        pg.goto(base + 'index.html?page=appr&set=' + i, "document.readyState==='complete'&&!!(window.QL&&QL.S.me)&&!location.search.includes('appr')"); e = time.time() + 15
        while time.time() < e and not pg.eval("!!(QL.S.set||(QL.TAB.plan&&QL.TAB.plan.state().id))"): time.sleep(.1)
        r[k] = json.loads(pg.eval("JSON.stringify([new URLSearchParams(location.search).get('page')||'',(QL.S.set||{}).id||QL.TAB.plan.state().id])"))
    report('ql16-1b', r['quota'] == ['', ids[0]] and r['plan'] == ['plan', ids[1]], t, r)


def proto13(pg):
    """ql13-1 · Login เป็น Root Admin → เมนูบัญชีผู้ใช้เปิดที่แท็บ ผู้ใช้ ทันที เป็นคนเดียวกับที่ Login · 4 แท็บ · สิทธิ์ของ OMS ยังครบ · Admin Officer ไม่เห็นเมนู และ GET /users = 403"""
    t = time.time(); wait, run = tools(pg); r = {}; UP = "(()=>{const f=document.querySelector('#r28role');return f&&!f.hidden&&f.contentDocument.querySelector('#users tr.r')})()"
    run("$('nav button[data-view=access]').click();return 1"); wait(UP); time.sleep(.3)
    r['tabs'] = run("return[...F('r28role').querySelectorAll('.tabs button')].map(b=>b.childNodes[0].textContent.trim()+(b.getAttribute('aria-selected')==='true'?'*':''))"); r['who'] = run("return[F('r28role').querySelector('#who').innerText.replace(/\\s+/g,' '),F('r28role').querySelectorAll('#view :is(td) input').length,!!$('nav button[data-view=access] .sq-badge')]")
    r['oms'] = run("F('r28role').querySelector('[data-a=uoms]').click();await U(()=>$('[data-r33-tabs]'));const o=[$$('#page [data-r5u-tab]').map(b=>b.dataset.r5uTab),!!$('#page [data-r5u-me]'),!!$('#page [data-r5u-team-row]'),$('#r28role').hidden];$('[data-r33-go=role]').click();await U(()=>F('r28role').querySelector('#rlist tr.r'));return o")
    run("$('#globalLogout').click();await U(()=>$('#loginRole'));const s=$('#loginRole');s.value='planner';s.dispatchEvent(new Event('change',{bubbles:true}));$('#login').click();await U(()=>session&&$('nav button[data-view=allocation]'));$('nav button[data-view=allocation]').click();await U(()=>Q('r24f').QL.S.q);await W(300);return 1")
    r['ao'] = run("const x=Q('r24f'),e=await x.api.get('/users').then(()=>null,e=>e);return[!!$('nav button[data-view=access]'),x.QL.S.me.role,e&&e.status,navigate('access')]"); r['say'] = run("return view")
    ok = r['tabs'] == ['ผู้ใช้*', 'Role และสิทธิ์', 'ประวัติการใช้งาน', 'สิทธิ์ของ OMS'] and r['who'][0].endswith('Root Admin') and r['who'][1:] == [0, True] and r['oms'][0][:3] == ['roles', 'channels', 'rights'] and r['oms'][1:] == [True, False, True] and r['ao'] == [False, 'Admin Officer', 403, False] and r['say'] == 'allocation'
    report('ql13-1', ok, t, r)


def proto20(pg):
    """ql20-4 · หน้าต่าง 1431×686: ภาพรวม ≥ 9 แถว เต็มจอ ≥ 12 · 1024 / 1240 / 1920 ไม่มีแถบเลื่อนแนวนอนของทั้งหน้า · กางครบทุกช่องทาง เลขไม่ถูกตัด  —  ql20-5 · เต็มจอ: Esc ปิดทีละชั้น · เปลี่ยนแท็บหรือเมนู = เมนูด้านซ้ายกลับมา"""
    t = time.time(); wait, run = tools(pg); r = {}; size = lambda w, h: (pg.s('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': 1, 'mobile': False}), time.sleep(.5))
    esc = lambda: ([pg.s('Input.dispatchKeyEvent', {'type': k, 'key': 'Escape', 'code': 'Escape', 'windowsVirtualKeyCode': 27}) for k in ('keyDown', 'keyUp')], time.sleep(.3))
    SEE = "const o=F('r24f').querySelector('#ov'),T=o.querySelector('thead tr:nth-child(2) th').getBoundingClientRect().bottom,B=o.querySelector('tfoot td').getBoundingClientRect().top,n=[...o.querySelectorAll('tbody tr.r')].reduce((a,x)=>{const b=x.getBoundingClientRect();return a+Math.max(0,Math.min(b.bottom,B)-Math.max(b.top,T))/b.height},0);return[Math.round(n*10)/10,Math.round(o.getBoundingClientRect().width),[document,F('r24f')].map(d=>d.documentElement.scrollWidth-d.documentElement.clientWidth)]"
    ST = "const f=$('#r24f').getBoundingClientRect(),d=F('r24f'),h=e=>!!e&&e.getBoundingClientRect().height>0;return[h($('.shell>aside')),h($('.shell>main>header')),h(d.querySelector('#top')),Math.round(f.width)===innerWidth&&Math.round(f.height)===innerHeight,d.querySelector('#side').hidden,d.querySelector('#fs')?d.querySelector('#fs').textContent.trim():'']"
    size(1431, 686); run("$('nav button[data-view=allocation]').click();await U(()=>F('r24f').querySelector('#ov tbody tr'));await W(200)"); r['row'] = run(SEE); r['gap'] = run("const d=F('r24f'),a=d.querySelector('#ovbar').getBoundingClientRect(),o=d.querySelector('#ov').getBoundingClientRect(),h=d.querySelector('#top').getBoundingClientRect(),w=Q('r24f');return[a.top-h.bottom,o.top-a.bottom,o.left,w.innerWidth-o.right,w.innerHeight-o.bottom].map(Math.round)")
    run("F('r24f').querySelector('#fs').click();await W(300)"); r['full'] = run(SEE); r['at'] = run("return F('r24f').querySelector('#fsat').textContent"); r['wide'] = {}
    for w in (1024, 1240, 1920):
        size(w, 800); a = run(SEE)[2]; run("F('r24f').querySelector('#fs').click();await W(250)"); b = run(SEE)[2]; run("F('r24f').querySelector('#fs').click();await W(250)"); r['wide'][w] = a + b
    size(1431, 686); r['cut'] = run("const d=F('r24f'),q=s=>d.querySelector(s);q('#chf').click();q('#chall').click();await W(250);const n=d.querySelectorAll('#ov thead th.grp').length,c=[...d.querySelectorAll('#ov tbody tr.r td.num,#ov tfoot td.num')].filter(e=>e.scrollWidth>e.clientWidth+1).length;q('#chf').click();q('#chall').click();Q('r24f').QL.ui.closePop();return[n,c]")
    ok = r['row'][0] >= 9 and r['full'][0] >= 12 and r['gap'] == [8] * 5 and r['at'].endswith('· ล่าสุด') and all(x <= 0 for v in r['wide'].values() for x in v) and r['cut'][0] == 20 and r['cut'][1] == 0; report('ql20-4', ok, t, r); t = time.time(); r = {}
    ON = [False, False, False, True, True, '✕ ออกจากเต็มจอ']; OFF = [True, True, True, False, True]
    r['on'] = run(ST); run("const d=F('r24f'),o=d.querySelector('#ov');d.querySelector('[data-a=chip][data-v=bad]').click();await W(150);o&&(d.querySelector('#ov').scrollTop=80);d.querySelector('#ov tbody .skul,#ov tbody [data-a=sku]').click();await U(()=>!d.querySelector('#side').hidden);$('#r24f').focus();d.body.focus()"); r['panel'] = run(ST); esc(); r['esc1'] = run(ST); esc(); r['esc2'] = run(ST); r['keep'] = run("return F('r24f').querySelector('#ovbar [aria-pressed=true]').dataset.v")
    run("F('r24f').querySelector('#fs').click();await W(200);document.activeElement.blur()"); r['on2'] = run(ST); esc(); r['parent'] = run(ST); run("F('r24f').querySelector('#fs').click();await W(200);await Q('r24f').QL.go('al');await W(250)"); r['tab'] = run(ST)[:4]; run("await Q('r24f').QL.go('ov');await W(150)"); r['tab2'] = run(ST)
    run("F('r24f').querySelector('#fs').click();await W(200);navigate('salesPlan');await U(()=>F('r28plan')&&F('r28plan').querySelector('#pl'));await W(200)"); r['menu'] = run("const h=e=>!!e&&e.getBoundingClientRect().height>0;return[view,h($('.shell>aside')),h($('.shell>main>header')),h(F('r28plan').querySelector('#top'))]"); run("navigate('allocation');await W(400)"); r['back'] = run(ST); run("F('r24f').querySelector('#fs').click();await W(200);history.replaceState({r24v:'salesPlan'},'');history.pushState(null,'');history.back();await U(()=>view==='salesPlan');await W(300)"); r['hist'] = run("const h=e=>!!e&&e.getBoundingClientRect().height>0;return[h($('.shell>aside')),h($('.shell>main>header'))]")
    ok = r['on'] == ON and r['panel'] == ON[:4] + [False, ON[5]] and r['esc1'] == ON and r['esc2'][:5] == OFF and r['keep'] == 'bad' and r['on2'] == ON and r['parent'][:5] == OFF and r['tab'] == OFF[:4] and r['tab2'][:5] == OFF and r['menu'] == ['salesPlan', True, True, True] and r['back'][:5] == OFF and r['hist'] == [True, True]
    report('ql20-5', ok, t, r); t = time.time(); r = {}
    PLN = SEE.replace("F('r24f')", "F('r28plan')").replace("'#ov'", "'#pl'").replace("thead tr:nth-child(2) th", "thead th").replace("tbody tr.r", "tbody tr")
    run("navigate('salesPlan');await U(()=>F('r28plan').querySelector('#pl tbody tr'));await W(300)"); r['row'] = run(PLN); run("F('r28plan').querySelector('#fs').click();await W(300)"); r['full'] = run(PLN); r['at'] = run("return F('r28plan').querySelector('#fsat').textContent"); r['ui'] = run("return[F('r28plan').querySelector('#fs').textContent.trim(),$('.shell>aside').getBoundingClientRect().height>0]"); esc(); r['off'] = run("return[F('r28plan').querySelector('#top').getBoundingClientRect().height>0,$('.shell>aside').getBoundingClientRect().height>0]"); r['wide'] = {}
    for w in (1024, 1240, 1920): size(w, 800); r['wide'][w] = run(PLN)[2]
    size(1431, 686); r['url'] = run("Q('r28plan').postMessage({ql:'tab',tab:'pls'},'*');await U(()=>F('r28plan').querySelector('#lsbar'));return[Q('r28plan').QL.S.tab,F('r28plan').querySelectorAll('.tabs button').length]")
    ok = r['row'][0] >= 9 and r['full'][0] >= 12 and re.match(r'แผน ปี \d{4} · v\d+$', r['at']) and r['ui'] == ['✕ ออกจากเต็มจอ', False] and r['off'] == [True, True] and all(x <= 0 for v in r['wide'].values() for x in v) and r['url'] == ['pls', 2]; report('ql20-14', bool(ok), t, r)


def proto21(pg):
    """ql20-15 · Phase 1 = 6 หน้า ไม่มีป้าย Phase · 2 = เพิ่มหน้า Phase 2 · 3 = เท่า v1.11.40 · โหลดใหม่ยังจำ · อยู่หน้าที่หายไปแล้วกด 1 → การจัดการ Quota ถามก่อนถ้ามีเลขยังไม่บันทึก · URL ของหน้าที่ไม่แสดง → ข้อความ ไม่เปิด · สิทธิ์ของ OMS ไม่แสดงใน Phase 1 · 2 ป้ายอยู่ในเมนูชื่อผู้ใช้เท่านั้น · 700 px เหลือแค่ปุ่ม 3 ปุ่ม"""
    t = time.time(); wait, run = tools(pg, None); r = {}; P1 = ['allocation', 'salesPlan', 'quotaData', 'qProd', 'qMap', 'access']; PH = "$('[data-phase-n=\"%d\"]').click();await W(300);"
    ST = "const nav=[...$$('nav button[data-view]')].map(b=>b.dataset.view),ph=v=>phaseOf(v);return[nav,$$('aside .ph2-tag,aside [data-ph2]').length,[...$$('.c5-phase button')].map(b=>b.getAttribute('aria-pressed')),view,$$('aside .navgroup').length,[...$$('aside .navgroup')].filter(g=>!g.querySelector('nav button')).length,nav.map(ph)]"
    r['p1'] = run(ST); r['oms1'] = run("navigate('access');await U(()=>F('r28role')&&F('r28role').querySelector('#users'));return[...F('r28role').querySelectorAll('.tabs button')].map(b=>b.childNodes[0].textContent.trim())")
    r['head'] = run("const h=$('.shell>main>header');$('[data-c5-user]').click();const m=$('.c5-umenu').innerText;$('[data-c5-user]').click();return[/ข้อมูลจำลอง|SSO DEMO/.test(h.innerText),/SSO DEMO/.test(m),/ข้อมูลจำลอง/.test(m)]")
    r['p2'] = run(PH % 2 + ST); r['oms2'] = run("await U(()=>F('r28role').querySelector('[data-a=uoms]'));return[...F('r28role').querySelectorAll('.tabs button')].map(b=>b.childNodes[0].textContent.trim())"); r['p3'] = run(PH % 3 + ST); r['all'] = run("return $$('nav button[data-view]').length===33")
    r['go1'] = run("navigate('overview');await W(300);const a=view;" + PH % 1 + "await U(()=>view==='allocation');return[a,view,PH.n]"); r['url'] = run("const o=[],T=()=>$('#toast').textContent;for(const h of['#orders','#/supply/stock','#access?tab=roles']){$('#toast').textContent='';location.hash=h;await W(350);o.push([view,T(),location.hash])}$('#toast').textContent='';o.push([navigate('reviewQueue'),view,T()]);$('#toast').textContent='';location.hash='#reviewQueue?tab=plan';await U(()=>view==='salesPlan');await W(300);o.push([view,T()]);navigate('allocation');await W(200);return o")
    r['fall'] = run("$('#toast').textContent='';const k=workCanVisit;workCanVisit=v=>v!=='qMap'&&k(v);view='qMap';render();const a=[view];workCanVisit=k;view='overview';render();a.push(view,$('#toast').textContent);view='orders';render();a.push(view,$('#toast').textContent);return a"); r['in'] = run("logoutForUserSwitch();const b=await U(()=>$('#login'));$('#toast').textContent='';b.click();await W(400);const a=[[view,$('#toast').textContent,location.hash]];navigate('overview');a.push([view,$('#toast').textContent]);return a"); r['ask'] = run(PH % 3 + "navigate('qProd');await U(()=>F('r28prod')&&F('r28prod').querySelector('#prod tr[data-sku=\"91001\"]'));const x=()=>F('r28prod'),d=()=>x().querySelector('#dlg');x().querySelector('#prod tr[data-sku=\"91001\"]').click();(await U(()=>x().querySelector('#side #pedit'))).click();const i=await U(()=>x().querySelector('#side [data-f=nick]'));i.value='ชื่อทดสอบ';i.dispatchEvent(new (Q('r28prod').Event)('input',{bubbles:true}));await W(200);" + PH % 2 + "const k=()=>x().querySelector('#side [data-f=nick]').value,a=[view,PH.n,k()];navigate('sqData');await U(()=>d().open);a.push(view,d().querySelector('h2').textContent);d().querySelector('.df [data-a=close]').click();await W(100);a.push(view,k());navigate('sqData');await U(()=>d().open);x().querySelector('#pdropb').click();await U(()=>view==='sqData');" + PH % 1 + "await U(()=>view==='allocation');return a.concat(view,PH.n)")
    pg.eval("localStorage.setItem('ops.phase','2')"); wait, run = tools(pg, None); r['keep'] = run("return[PH.n,view,$$('nav button[data-view]').length]"); pg.eval("localStorage.removeItem('ops.phase')")
    pg.s('Emulation.setDeviceMetricsOverride', {'width': 700, 'height': 686, 'deviceScaleFactor': 1, 'mobile': False}); time.sleep(.5); r['nar'] = run("return[$('.c5-phase>span').getBoundingClientRect().width,[...$$('.c5-phase button')].map(b=>b.getAttribute('aria-label')),document.documentElement.scrollWidth<=innerWidth]"); pg.s('Emulation.setDeviceMetricsOverride', {'width': 1431, 'height': 686, 'deviceScaleFactor': 1, 'mobile': False})
    say = lambda n: 'หน้านี้อยู่ใน Phase %d · เลือก Phase ที่มุมขวาบน' % n; p2 = r['p2'][0]
    r['why'] = {'p1': r['p1'][:4] == [P1, 0, ['true', 'false', 'false'], 'allocation'] and r['p1'][5] == 0, 'p2': set(P1) < set(p2) and max(r['p2'][6]) == 2 and r['p2'][1] > 0 and r['p2'][5] == 0 and 'orders' in p2 and 'overview' not in p2, 'p3': set(p2) < set(r['p3'][0]) and 'overview' in r['p3'][0] and r['all'] is True, 'oms': 'สิทธิ์ของ OMS' not in r['oms1'] and len(r['oms1']) == 3 and 'สิทธิ์ของ OMS' in r['oms2'], 'head': r['head'] == [False, True, True],
        'go': r['go1'] == ['overview', 'allocation', 1], 'url': [x[1] for x in r['url'][:3]] == [say(2), say(3), say(2)] and all(x[0] in ('allocation', 'access') and x[2] in ('', '#', '#access?tab=quota') for x in r['url'][:3]) and r['url'][3] == [False, r['url'][3][1], say(2)] and r['url'][4] == ['salesPlan', ''], 'in': r['in'] == [['allocation', '', ''], ['allocation', say(3)]], 'fall': r['fall'] == ['allocation', 'allocation', '', 'allocation', say(2)], 'ask': r['ask'] == ['qProd', 2, 'ชื่อทดสอบ', 'qProd', 'ทิ้งที่แก้ไว้ไหม', 'qProd', 'ชื่อทดสอบ', 'allocation', 1], 'keep': r['keep'][:2] == [2, 'allocation'] and r['keep'][2] == len(p2), 'nar': r['nar'][0] == 0 and r['nar'][1] == ['Phase 1', 'Phase 2', 'Phase 3'] and r['nar'][2]}
    report('ql20-15', all(r['why'].values()), t, r)


def shots(pg):
    for s in json.load(open(a.shots, encoding='utf-8')):
        if s.get('p'): wait, run = tools(pg, s.get('ph', 3)); pg.s('Emulation.setDeviceMetricsOverride', {'width': s['w'], 'height': s['h'], 'deviceScaleFactor': 1, 'mobile': False}); v = run(s['js']); time.sleep(.6); v is not None and print('  =', json.dumps(v, ensure_ascii=False)); pg.shot(os.path.join(a.out or ROOT, s['out'])); print('shot', s['out']); continue   # p = เริ่มจาก Prototype · ph = Phase ที่เลือก (ไม่ใส่ = 3)
        if s.get('q'): load(pg, s['q'])
        if s.get('w'): pg.s('Emulation.setDeviceMetricsOverride', {'width': s['w'], 'height': s['h'], 'deviceScaleFactor': 1, 'mobile': False})
        pg.eval('(async()=>{const{$,$$,W,S,act,user,until,type}=QLT._;%s;await W(300);return 1})()' % s['js'], wait=True, timeout=60); pg.shot(os.path.join(a.out or ROOT, s['out'])); print('shot', s['out'])


lock = threading.Lock(); names = [x for n in a.suites.split(',') if n for x in {'ql4': ('ql4-1', 'ql4a', 'ql4b'), 'ql5': ('ql5a', 'ql5b', 'ql5c'), 'ql7': ('ql7-1', 'ql7a', 'ql7b'), 'ql8': ('ql8-2', 'ql8-4', 'ql8a', 'ql8b', 'ql8c', 'ql8d', 'ql8e'), 'ql9': ('ql9a', 'ql9b', 'ql9c', 'ql9d', 'ql9e'), 'ql10': ('ql10a', 'ql10b', 'ql10c'), 'ql11': ('ql11a', 'ql11b', 'ql11c', 'ql11d'), 'ql12': ('ql12a', 'ql12b', 'ql12c', 'ql12d'), 'ql13': ('ql13-1', 'ql13a', 'ql13b', 'ql13c'), 'ql14': ('ql14a', 'ql14b'), 'ql15': ('ql15a', 'ql15b', 'ql15c', 'ql15d', 'ql15e'), 'ql16': ('ql16-1', 'ql16a', 'ql16b', 'ql16c', 'ql16d'), 'ql17': ('ql17a', 'ql17b', 'ql17c', 'ql17d'), 'ql18': ('ql18a', 'ql18b', 'ql18c'), 'ql19': ('ql19a', 'ql19b', 'ql19c', 'ql19d'), 'ql20': ('ql20-1', 'ql20-15', 'ql20a', 'ql20b', 'ql20c', 'ql20d')}.get(n, (n,))]; PROTO = {'ql4-1': proto, 'ql7-1': proto7, 'ql8-2': proto8a, 'ql8-4': proto8b, 'ql13-1': proto13, 'ql16-1': proto16, 'ql20-1': proto20, 'ql20-15': proto21}; jobs = [(n, PROTO.get(n) or suite(n)) for n in names] + ([('shots', shots)] if a.shots else []); solo = [j for j in jobs if j[0] in ('ql5c', 'ql9e')]; th = [threading.Thread(target=job, args=j) for j in jobs if j not in solo]; [t.start() for t in th]; [t.join() for t in th]; [job(*j) for j in solo]
print('รวม: ' + ('ผ่านทั้งหมด' if not bad else 'ไม่ผ่าน %d' % bad)); sys.exit(1 if bad else 0)
