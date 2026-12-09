#!/usr/bin/env python3
"""CR-07-0 · headless test runner for Charmiss Ops (Chrome / Edge headless driven over the DevTools Protocol).

Runs the SupUAT suites (tools/uat-supply.js) without the Claude Browser pane: its own HTTP server, one headless browser per
worker, a fresh browser context (own localStorage) per suite, the Integrated demo loaded from a fixture instead of a reset.
Needs only Python 3 + websocket-client (already on this machine) + Chrome or Edge — no Node / Playwright (CR-07 0.3 rule 9).

  python tools/uat-headless.py --level T2                  every suite · 1440 + 390 (07-0 · 07k · when James asks)
  python tools/uat-headless.py --level T1 --cr 07a         T0 (smoke + the CR suite) + the suites the changed files need
  python tools/uat-headless.py --level T1D --cr 07c        T1 + the data suites
  python tools/uat-headless.py --level T0 --cr 07b         while developing
  python tools/uat-headless.py --suite cr06-1440,flow      named suites only
  python tools/uat-headless.py --only-failed               the failed / timed-out suites of the last run (passed ones are copied over)
  python tools/uat-headless.py --build-fixture             rebuild tools/fixtures/integrated-<build>.json (also automatic when its sources change)
  python tools/uat-headless.py --shots tools/shots-cr06.json   screenshots from a list (name · role · user · view · width · height · js)
  python tools/uat-headless.py --list                      the suites, their tags and what --level would run now

Options: --workers N (default min(4, CPU/2)) · --timeout 600 (seconds per suite → TIMEOUT) · --stall 900 (seconds with no
progress → stop the run) · --out DIR · --browser PATH · --changed (print the changed files and stop) · --keep-going
Writes uat/headless/<stamp>-<level>/: raw/<suite>.txt · raw-results.txt (the tools/uat-run.js format; '//' lines = timing) ·
summary.json · progress.json (heartbeat every 30 s) · console-errors.txt · raw/access-table.txt (when cr06-1440 ran).
A run where every suite passes writes tools/.last-green.json (file hashes) — T1 compares against it."""
import argparse, datetime, functools, glob, hashlib, http.server, json, os, queue, re, shutil, subprocess, sys, tempfile, threading, time

try:
    import websocket  # websocket-client
except ImportError:
    sys.exit('uat-headless needs websocket-client:  python -m pip install websocket-client')

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..'))
MAP_PATH = os.path.join(HERE, 'test-map.json')
GREEN = os.path.join(HERE, '.last-green.json')
TIMINGS = os.path.join(HERE, '.timings.json')
FIXDIR = os.path.join(HERE, 'fixtures')
RUNS = os.path.join(ROOT, 'uat', 'headless')
ARCHIVE = os.path.normpath(os.path.join(ROOT, '..', 'Web Dev - Archive'))   # 4 Dec 2026: old runs / fixtures are moved here (same layout) — never deleted
KEEP_RUNS = 10


def archive_old():
    """Move run folders older than the newest KEEP_RUNS and the fixtures of other builds into the sibling 'Web Dev - Archive'."""
    try:
        runs = sorted(d for d in os.listdir(RUNS) if os.path.isdir(os.path.join(RUNS, d)))
        olds = [(os.path.join(RUNS, d), os.path.join(ARCHIVE, 'uat', 'headless')) for d in runs[:-KEEP_RUNS]]
        keep = os.path.basename(fixture_file())
        if os.path.isdir(FIXDIR):
            olds += [(os.path.join(FIXDIR, f), os.path.join(ARCHIVE, 'tools', 'fixtures')) for f in os.listdir(FIXDIR) if f.endswith('.json') and f != keep]
        for src, dst in olds:
            os.makedirs(dst, exist_ok=True)
            to = os.path.join(dst, os.path.basename(src))
            if not os.path.exists(to):
                shutil.move(src, to)
        if olds:
            log('archive: %d old runs / fixtures moved to %s' % (len(olds), os.path.relpath(ARCHIVE, ROOT)))
    except OSError as e:
        log('archive: skipped (%s)' % e)
ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
LEVELS = ('T0', 'T1', 'T1D', 'T2')
try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass


def log(*a):
    print(datetime.datetime.now().strftime('%H:%M:%S'), *a, flush=True)


def jload(path, default=None):
    try:
        with open(path, encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return default


def jsave(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
    os.replace(tmp, path)


MAP = jload(MAP_PATH)
if not MAP:
    sys.exit('cannot read ' + MAP_PATH)


# ------------------------------------------------------------------ files · hashes · build
def expand(patterns):
    out = set()
    for p in patterns:
        if p.startswith('@'):
            out |= expand(MAP['groups'][p[1:]])
            continue
        for f in glob.glob(os.path.join(glob.escape(ROOT), p), recursive=True):   # the folder name has [ ] — escape it or nothing matches
            if os.path.isfile(f):
                out.add(os.path.relpath(f, ROOT).replace('\\', '/'))
    return out


def hashes(patterns):
    out = {}
    for rel in sorted(expand(patterns)):
        with open(os.path.join(ROOT, rel), 'rb') as f:
            out[rel] = hashlib.sha1(f.read()).hexdigest()[:16]
    return out


def app_build():
    try:
        with open(os.path.join(ROOT, 'version.js'), encoding='utf-8') as f:
            m = re.search(r"number:'([^']+)'", f.read())
        return m.group(1) if m else 'dev'
    except Exception:
        return 'dev'


def changed_files():
    green = jload(GREEN, {}).get('files', {})
    now = hashes(MAP['tracked'])
    if not green:
        return sorted(now), False
    return sorted(k for k in set(now) | set(green) if now.get(k) != green.get(k)), True


# ------------------------------------------------------------------ HTTP server (the app folder)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 256   # 4 tabs × ~50 scripts at once: the default backlog (5) refused connections on Windows


def start_server():
    srv = Server(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, 'http://127.0.0.1:%d' % srv.server_address[1]


# ------------------------------------------------------------------ browser over the DevTools Protocol
def find_browser(arg):
    for p in [arg, os.environ.get('UAT_BROWSER'),
              r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
              r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Microsoft\Edge\Application\msedge.exe',
              shutil.which('chrome') or '', shutil.which('google-chrome') or '', shutil.which('chromium') or '', shutil.which('msedge') or '']:
        if p and os.path.isfile(p):
            return p
    sys.exit('no Chrome / Edge found — pass --browser PATH')


class CDPError(Exception):
    pass


class Browser:
    """One headless browser process + one WebSocket (browser target, flattened sessions)."""

    def __init__(self, exe):
        self.dir = tempfile.mkdtemp(prefix='uat-chrome-')
        self.proc = subprocess.Popen([exe, '--headless=new', '--remote-debugging-port=0', '--remote-allow-origins=*', '--user-data-dir=' + self.dir,
                                      '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--mute-audio',
                                      '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
                                      '--disable-features=Translate,MediaRouter,OptimizationHints', 'about:blank'],
                                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        port_file, end = os.path.join(self.dir, 'DevToolsActivePort'), time.time() + 30
        while not (os.path.exists(port_file) and os.path.getsize(port_file) > 0):
            if time.time() > end or self.proc.poll() is not None:
                self.close()
                raise CDPError('browser did not start')
            time.sleep(0.1)
        time.sleep(0.1)
        with open(port_file) as f:
            port, path = f.read().split()[:2]
        self.ws = websocket.create_connection('ws://127.0.0.1:%s%s' % (port, path), suppress_origin=True, timeout=60)
        self.mid, self.errors = 0, []   # errors: (sessionId, text)

    def call(self, method, params=None, session=None, timeout=60):
        self.mid += 1
        mid, msg = self.mid, {'id': self.mid, 'method': method, 'params': params or {}}
        if session:
            msg['sessionId'] = session
        self.ws.send(json.dumps(msg))
        end = time.time() + timeout
        while True:
            self.ws.settimeout(max(0.5, end - time.time()))
            m = json.loads(self.ws.recv())   # WebSocketTimeoutException when the browser stops answering
            if m.get('id') == mid:
                if 'error' in m:
                    raise CDPError('%s: %s' % (method, m['error'].get('message')))
                return m.get('result', {})
            if 'method' in m:
                self.event(m)

    def event(self, m):
        meth, p, sid = m['method'], m.get('params', {}), m.get('sessionId')
        if meth == 'Runtime.exceptionThrown':
            d = p.get('exceptionDetails', {})
            self.errors.append((sid, 'exception: ' + str((d.get('exception') or {}).get('description') or d.get('text'))[:400]))
        elif meth == 'Runtime.consoleAPICalled' and p.get('type') == 'error':
            self.errors.append((sid, 'console.error: ' + ' '.join(str(a.get('value', a.get('description', ''))) for a in p.get('args', []))[:400]))
        elif meth == 'Log.entryAdded' and p.get('entry', {}).get('level') == 'error' and not str(p['entry'].get('url', '')).endswith('/favicon.ico'):
            e = p['entry']
            self.errors.append((sid, 'log: ' + str(e.get('text'))[:300] + ' ' + str(e.get('url', ''))[:200]))

    def close(self):
        try:
            self.ws.close()
        except Exception:
            pass
        try:
            self.proc.kill()
            self.proc.wait(10)
        except Exception:
            pass
        shutil.rmtree(self.dir, ignore_errors=True)


# Test clock (test-map.json "clock" · --clock): the demo seeds its orders at "now" while the plan period stays November 2026, so the
# results depend on the day the tests run (on 3 Dec the order list starts empty). Every tab runs with Date shifted to the clock —
# time still moves, only the starting point is fixed. --clock now = the real date.
CLOCK = {'epoch': None, 'text': 'now', 'start': time.time()}
FIXTURE_LEAD = 3600   # the fixture is built 1 h before the test time, so nothing it saved is "newer" than a test tab (WMS snapshot rule)
CLOCK_JS = """(()=>{const OFF=%d,D=Date;function F(...a){if(!new.target)return new D(D.now()+OFF).toString();return a.length?new D(...a):new D(D.now()+OFF)}
F.prototype=D.prototype;Object.setPrototypeOf(F,D);F.now=()=>D.now()+OFF;F.parse=D.parse;F.UTC=D.UTC;window.Date=F})()"""


def set_clock(text):
    CLOCK['text'] = text or 'now'
    CLOCK['epoch'] = None if CLOCK['text'] == 'now' else datetime.datetime.fromisoformat(CLOCK['text']).timestamp()
    CLOCK['start'] = time.time()   # one moving clock for the whole run: test time = clock + (real time since the run started)


class Page:
    """A tab in its own browser context (separate localStorage / sessionStorage / IndexedDB)."""

    def __init__(self, br, width, height=None, lead=0):
        self.br = br
        self.ctx = br.call('Target.createBrowserContext', {'disposeOnDetach': True})['browserContextId']
        self.tid = br.call('Target.createTarget', {'url': 'about:blank', 'browserContextId': self.ctx})['targetId']
        self.sid = br.call('Target.attachToTarget', {'targetId': self.tid, 'flatten': True})['sessionId']
        for m in ('Page.enable', 'Runtime.enable', 'Log.enable'):
            self.s(m)
        mobile = width < 768   # same as the Browser pane: < 768 px = phone (touch · Android UA)
        self.s('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height or (844 if mobile else 900), 'deviceScaleFactor': 1, 'mobile': mobile})
        if mobile:
            self.s('Emulation.setTouchEmulationEnabled', {'enabled': True, 'maxTouchPoints': 5})
            self.s('Emulation.setUserAgentOverride', {'userAgent': ANDROID_UA, 'platform': 'Android'})
        self.s('Emulation.setFocusEmulationEnabled', {'enabled': True})
        self.s('Emulation.setTimezoneOverride', {'timezoneId': 'Asia/Bangkok'})
        if CLOCK['epoch'] is not None:   # test clock: every document of this tab sees the same moving "now", shifted to the test date
            off = int((CLOCK['epoch'] - lead - CLOCK['start']) * 1000)   # the same offset for every tab of the run → time never goes back between suites
            self.s('Page.addScriptToEvaluateOnNewDocument', {'source': CLOCK_JS % off})

    def s(self, method, params=None, timeout=60):
        return self.br.call(method, params, self.sid, timeout)

    def eval(self, expr, wait=False, timeout=60):
        r = self.s('Runtime.evaluate', {'expression': expr, 'returnByValue': True, 'awaitPromise': wait}, timeout=timeout)
        if r.get('exceptionDetails'):
            d = r['exceptionDetails']
            raise CDPError('JS: ' + str((d.get('exception') or {}).get('description') or d.get('text'))[:500])
        return r.get('result', {}).get('value')

    def goto(self, url, ready="document.readyState==='complete'", timeout=60):
        self.s('Page.navigate', {'url': url})
        end = time.time() + timeout
        while time.time() < end:
            time.sleep(0.25)
            try:
                if self.eval(ready, timeout=10):
                    return
            except CDPError:
                pass   # the old document is still going away
        raise CDPError('page not ready: ' + url)

    def errors(self):
        return [t for s, t in self.br.errors if s == self.sid]

    def shot(self, path):
        import base64
        data = self.s('Page.captureScreenshot', {'format': 'png', 'captureBeyondViewport': False}, timeout=60)['data']
        with open(path, 'wb') as f:
            f.write(base64.b64decode(data))

    def close(self):
        for m, p in (('Target.closeTarget', {'targetId': self.tid}), ('Target.disposeBrowserContext', {'browserContextId': self.ctx})):
            try:
                self.br.call(m, p, timeout=20)
            except Exception:
                pass


INJECT = """(async()=>{window.UAT_HEADLESS=true;
 if(!window.UatRun){await new Promise((ok,no)=>{const s=document.createElement('script');s.src='tools/uat-run.js?t='+Date.now();s.onload=ok;s.onerror=()=>no(new Error('uat-run.js'));document.head.appendChild(s)})}
 await UatRun.ready();for(let k=0;k<150&&!(window.SupUAT&&window.SupUAT_CR07&&window.SupUAT_CR08);k++)await new Promise(r=>setTimeout(r,100));
 if(!window.SupUAT)throw new Error('SupUAT did not load');return 'ok'})()"""
APP_READY = "document.readyState==='complete'&&typeof render==='function'&&typeof db!=='undefined'&&!!db"


# ------------------------------------------------------------------ fixture (CR-07-0 R0-2)
def fixture_file():
    return os.path.join(FIXDIR, 'integrated-%s.json' % app_build())


def fixture_hash():
    return hashlib.sha1(json.dumps([hashes(MAP['fixtureSources']), CLOCK['text'], 'lead%d' % FIXTURE_LEAD], sort_keys=True).encode()).hexdigest()[:16]


def build_fixture(exe, base):
    log('fixture: starting the Integrated demo …')
    br = Browser(exe)
    try:
        pg = Page(br, 1440, lead=FIXTURE_LEAD)
        pg.goto(base + '/index.html', APP_READY)
        pg.eval(INJECT, wait=True, timeout=90)
        pg.eval("SupUAT.login('director')", wait=True)          # the old runs reset while signed in (audit line · resume session)
        pg.eval("sessionStorage.setItem('uat.headless','1');'mark'")   # 1.10.23: the reloaded tab is a test tab (no sample build after the reset)
        pg.eval("setTimeout(()=>supResetDataset('integrated'),50);'reset'")
        time.sleep(2)
        end = time.time() + 180
        while time.time() < end:
            time.sleep(0.5)
            try:
                if pg.eval(APP_READY + "&&!!db.feedBase&&!sessionStorage.getItem(SUP_PENDING)&&!!localStorage.getItem('charmiss-stock-demo-v1')"):
                    break
            except CDPError:
                pass
        else:
            raise CDPError('the Integrated demo did not finish')
        time.sleep(3)   # let the resume finish its async writes (Supply settings · audit)
        dump = pg.eval("JSON.stringify({local:Object.fromEntries(Object.keys(localStorage).filter(k=>!k.startsWith('uat.')).map(k=>[k,localStorage.getItem(k)])),"
                       "session:Object.fromEntries(Object.keys(sessionStorage).map(k=>[k,sessionStorage.getItem(k)])),orders:db.orders.length,feed:!!db.feedBase})")
        d = json.loads(dump)
        fx = {'build': app_build(), 'hash': fixture_hash(), 'clock': CLOCK['text'], 'at': datetime.datetime.now().isoformat(timespec='seconds'), 'orders': d['orders'],
              'local': d['local'], 'session': d['session']}
        jsave(fixture_file(), fx)
        log('fixture: %s · %d keys · %d orders · %.1f MB' % (os.path.relpath(fixture_file(), ROOT), len(fx['local']), fx['orders'],
                                                           os.path.getsize(fixture_file()) / 1e6))
        pg.close()
        return fx
    finally:
        br.close()


def ensure_fixture(exe, base, force=False):
    fx = jload(fixture_file())
    if fx and fx.get('hash') == fixture_hash() and not force:
        return fx
    if fx and not force:
        log('fixture: sources changed → rebuild')
    return build_fixture(exe, base)


def open_app(br, base, width, fx, height=None):
    """New context → fixture into storage → index.html → tools/uat-run.js + SupUAT → signed in as Director (the state after a reset)."""
    pg = Page(br, width, height)
    pg.goto(base + '/tools/test-map.json')   # any page of the same origin, to fill its storage
    loader = ("(()=>{const d=JSON.parse(%s);localStorage.clear();sessionStorage.clear();"
              "for(const[k,v]of Object.entries(d.local))localStorage.setItem(k,v);for(const[k,v]of Object.entries(d.session))sessionStorage.setItem(k,v);"
              "return localStorage.length})()") % json.dumps(json.dumps({'local': fx['local'], 'session': fx['session']}))
    pg.eval(loader, timeout=60)
    for attempt in range(3):   # a script that failed to load leaves the app half-built — load again
        n0 = len(pg.errors())
        pg.goto(base + '/index.html', APP_READY)
        time.sleep(0.3)
        failed = [e for e in pg.errors()[n0:] if 'Failed to load resource' in e]
        if not failed:
            break
        if attempt == 2:
            raise CDPError('scripts did not load: ' + '; '.join(failed[:3]))
        br.errors[:] = [x for x in br.errors if not (x[0] == pg.sid and 'Failed to load resource' in x[1])]
    pg.eval(INJECT, wait=True, timeout=90)
    pg.eval("SupUAT.login('director')", wait=True)
    return pg


# ------------------------------------------------------------------ one suite
def run_suite(br, base, fx, name, spec, timeout, state):
    t0 = time.time()
    pg = open_app(br, base, spec['width'], fx)
    ready_s = time.time() - t0
    try:
        call = spec['call']
        fn = ('async()=>(' + call + ')') if 'await ' in call else ('()=>' + call)
        pg.eval("window.__uatErr=null;UatRun.run(%s,%s).catch(e=>{window.__uatErr=String(e&&e.stack||e)});'started'" % (json.dumps(name), fn))
        end = t0 + timeout
        txt = None
        while time.time() < end and not state['stop']:
            time.sleep(2)
            try:
                v = pg.eval("typeof UatRun==='undefined'?'!GONE':(UatRun.res?UatRun.txt:(window.__uatErr?'!ERR '+window.__uatErr:null))", timeout=30)
            except CDPError as e:
                v = '!ERR ' + str(e)
            if v == '!GONE':
                return {'status': 'ERROR', 'error': 'the page reloaded during the suite', 'sec': time.time() - t0}
            if v and v.startswith('!ERR'):
                return {'status': 'ERROR', 'error': v[5:][:800], 'sec': time.time() - t0}
            if v:
                txt = v
                break
        if txt is None:
            return {'status': 'TIMEOUT', 'sec': time.time() - t0, 'error': 'no result after %d s' % timeout}
        extra = {}
        if spec.get('after') == 'cr07access':   # CR-07a A8: 17 accounts × every page (before v1.6 / after)
            try:
                extra['access07'] = pg.eval("SupUAT.cr07Access?SupUAT.cr07Access.map(r=>r.join('|')).join('\\n'):''")
            except CDPError:
                pass
        if spec.get('after') == 'access':
            try:
                extra['access'] = pg.eval("SupUAT.cr06Access?SupUAT.cr06Access.map(r=>r.join('|')).join('\\n'):''")
            except CDPError:
                pass
        lines = [l for l in txt.splitlines()[1:] if l.strip()]
        passed = sum(1 for l in lines if l.split('|')[1:2] == ['P'])
        return dict({'status': 'PASS' if passed == len(lines) and lines else 'FAIL', 'pass': passed, 'of': len(lines), 'txt': txt,
                     'sec': time.time() - t0, 'ready': ready_s, 'console': pg.errors()}, **extra)
    finally:
        pg.close()


def run_shot(br, base, fx, item, outdir):
    pg = open_app(br, base, item.get('width', 1440), fx, item.get('height'))
    try:
        if item.get('role'):
            pg.eval('SupUAT.login(%s,%s)' % (json.dumps(item['role']), json.dumps(item.get('user'))), wait=True)
        if item.get('view'):
            pg.eval('navigate(%s);1' % json.dumps(item['view']))
        if item.get('js'):
            pg.eval('(async()=>{' + item['js'] + '})()', wait=True, timeout=120)
        time.sleep(item.get('wait', 1.5))
        pg.eval("document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}});1")
        path = os.path.join(outdir, item['name'] + '.png')
        pg.shot(path)
        return {'status': 'PASS', 'file': os.path.relpath(path, ROOT), 'console': pg.errors()}
    finally:
        pg.close()


# ------------------------------------------------------------------ run many (workers · watchdog · heartbeat)
def run_jobs(jobs, args, exe, base, fx, outdir):
    """jobs: [(name, kind, spec)] → {name: result}. Each worker owns one browser; a broken browser is replaced."""
    q, results, lock = queue.Queue(), {}, threading.Lock()
    for j in jobs:
        q.put(j)
    state = {'stop': False, 'last': time.time(), 'running': {}, 'started': time.time()}

    def worker(wid):
        br = None
        while not state['stop']:
            try:
                name, kind, spec = q.get_nowait()
            except queue.Empty:
                break
            with lock:
                state['running'][name] = time.time()
                state['last'] = time.time()
            t0 = time.time()
            try:
                if br is None:
                    br = Browser(exe)
                res = run_shot(br, base, fx, spec, outdir) if kind == 'shot' else run_suite(br, base, fx, name, spec, args.timeout, state)
            except Exception as e:   # the browser stopped answering / crashed → new browser for the next job
                res = {'status': 'ERROR', 'error': '%s: %s' % (type(e).__name__, str(e)[:600]), 'sec': time.time() - t0}
                if br:
                    br.close()
                br = None
            with lock:
                results[name] = res
                state['running'].pop(name, None)
                state['last'] = time.time()
            log('%-16s %-7s %s %5.1f min' % (name, res['status'], ('%d/%d' % (res['pass'], res['of'])) if 'of' in res else '',
                                              res.get('sec', 0) / 60) + (' · ' + res['error'][:160] if res.get('error') else ''))
        if br:
            br.close()

    def heartbeat():
        while not state['stop']:
            with lock:
                prog = {'at': datetime.datetime.now().isoformat(timespec='seconds'), 'elapsedMin': round((time.time() - state['started']) / 60, 1),
                        'done': {k: v['status'] for k, v in results.items()}, 'running': {k: round((time.time() - v) / 60, 1) for k, v in state['running'].items()},
                        'queued': q.qsize(), 'quietMin': round((time.time() - state['last']) / 60, 1)}
            jsave(os.path.join(outdir, 'progress.json'), prog)
            if time.time() - state['last'] > args.stall:
                log('WATCHDOG: no progress for %s → stopping this run' % ('%d min' % (args.stall // 60) if args.stall >= 120 else '%d s' % args.stall))
                state['stop'] = True
                break
            for _ in range(30):
                if state['stop']:
                    break
                time.sleep(1)

    hb = threading.Thread(target=heartbeat, daemon=True)
    hb.start()
    ws = [threading.Thread(target=worker, args=(i,), daemon=True) for i in range(max(1, min(args.workers, len(jobs))))]
    for w in ws:
        w.start()
    for w in ws:
        while w.is_alive() and not state['stop']:
            w.join(1)
    stalled = state['stop']
    state['stop'] = True
    for name, kind, spec in jobs:
        if name not in results:
            results[name] = {'status': 'TIMEOUT' if name in state['running'] else 'SKIPPED', 'error': 'run stopped by the watchdog' if stalled else 'not run'}
    return results, stalled


# ------------------------------------------------------------------ choose suites (CR-07 0.3)
def select(args):
    S = MAP['suites']
    if args.suite:
        names = [n.strip() for n in args.suite.split(',') if n.strip()]
        bad = [n for n in names if n not in S]
        if bad:
            sys.exit('unknown suite: ' + ', '.join(bad))
        return names, [], 'suites'
    level = args.level or 'T2'
    if level == 'T2':
        return [n for n in order(S) if not S[n].get('extra')], [], level
    names = ['smoke'] + [n for n in order(S) if args.cr and S[n].get('cr') == args.cr]
    changed = []
    if level in ('T1', 'T1D'):
        changed = [p.strip().replace('\\', '/') for p in args.pretend.split(',') if p.strip()] if args.pretend else changed_files()[0]
        ch = set(changed)
        for n in order(S):
            if n not in names and not S[n].get('extra') and ch & expand(S[n].get('watch', [])):
                names.append(n)
    if level == 'T1D':
        names += [n for n in order(S) if 'data' in S[n].get('tags', []) and n not in names]
    return names, changed, level


def order(S):
    o = MAP.get('order', [])
    rest = [n for n in S if n not in o]
    return [n for n in o if n in S] + rest


def by_length(names):
    t = jload(TIMINGS, {})
    return sorted(names, key=lambda n: -(t.get(n) or MAP['suites'].get(n, {}).get('est') or 2))


# ------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0], formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--level', choices=LEVELS)
    ap.add_argument('--cr', help='CR-07 sub-CR (07a …) — adds its suites')
    ap.add_argument('--suite', help='comma list of suite names (test-map.json)')
    ap.add_argument('--only-failed', action='store_true')
    ap.add_argument('--from', dest='from_run', help='with --only-failed: the run folder to repeat (default: uat/headless/last.json)')
    ap.add_argument('--build-fixture', action='store_true')
    ap.add_argument('--shots')
    ap.add_argument('--list', action='store_true')
    ap.add_argument('--changed', action='store_true')
    ap.add_argument('--pretend', help='with --list: treat these files (comma list) as the changed ones — checks test-map.json without editing the app')
    ap.add_argument('--workers', type=int, default=max(1, min(4, (os.cpu_count() or 2) // 2)))
    ap.add_argument('--timeout', type=int, default=600)
    ap.add_argument('--stall', type=int, default=900)
    ap.add_argument('--out')
    ap.add_argument('--browser')
    ap.add_argument('--clock', help="test date (ISO, e.g. 2026-11-26T10:00:00+07:00) · 'now' = real date · default test-map.json clock")
    args = ap.parse_args()
    set_clock(args.clock or MAP.get('clock'))

    if args.changed:
        ch, has = changed_files()
        print(('changed since the last green run:' if has else 'no .last-green.json yet — every tracked file counts as changed:'), len(ch))
        print('\n'.join(ch))
        return 0
    if args.list:
        for n in order(MAP['suites']):
            s = MAP['suites'][n]
            print('%-16s %4d px  %-10s %s' % (n, s['width'], ','.join(s.get('tags', [])) + (' extra' if s.get('extra') else ''), s['call'][:70]))
        names, ch, lv = select(args)
        print('\n%s would run %d suites: %s' % (lv, len(names), ', '.join(names)))
        return 0

    exe = find_browser(args.browser)
    srv, base = start_server()
    started = time.time()
    try:
        fx = ensure_fixture(exe, base, force=args.build_fixture)
        if args.build_fixture and not (args.level or args.suite or args.only_failed or args.shots):
            return 0
        prev = None
        if args.only_failed:
            last = {'dir': os.path.relpath(os.path.abspath(args.from_run), ROOT).replace(os.sep, '/')} if args.from_run else jload(os.path.join(RUNS, 'last.json'), {})
            prev = jload(os.path.join(ROOT, last.get('dir', ''), 'summary.json')) if last.get('dir') else None
            if not prev:
                sys.exit('no previous run (uat/headless/last.json)')
            names = [n for n, r in prev['suites'].items() if r['status'] != 'PASS']
            level, changed = prev.get('level', '?') + ' · only-failed', []
            if not names:
                log('the last run passed every suite — nothing to run')
                return 0
        elif args.shots:
            items = jload(args.shots)
            if not items:
                sys.exit('cannot read ' + args.shots)
            names, changed, level = [i['name'] for i in items], [], 'shots'
        else:
            names, changed, level = select(args)
        tag = re.sub(r'[^A-Za-z0-9.-]+', '-', level)
        outdir = args.out or os.path.join(RUNS, datetime.datetime.now().strftime('%Y%m%d-%H%M%S') + '-' + tag + (('-' + args.cr) if args.cr else ''))
        os.makedirs(os.path.join(outdir, 'raw'), exist_ok=True)
        if args.shots:
            os.makedirs(os.path.join(outdir, 'shots'), exist_ok=True)
            jobs = [(i['name'], 'shot', i) for i in items]
            outdir_shots = os.path.join(outdir, 'shots')
        else:
            jobs = [(n, 'suite', MAP['suites'][n]) for n in by_length(names)]
            outdir_shots = outdir
        log('%s · %d %s · %d workers · build %s · fixture %s · %s' % (level, len(jobs), 'shots' if args.shots else 'suites', min(args.workers, len(jobs)),
                                                                   app_build(), fx['at'], os.path.relpath(outdir, ROOT)))
        if changed:
            log('changed files (%d): %s' % (len(changed), ', '.join(changed[:12]) + (' …' if len(changed) > 12 else '')))
        results, stalled = run_jobs(jobs, args, exe, base, fx, outdir_shots)

        # carry over the suites that passed in the run being repeated (--only-failed)
        if prev:
            for n, r in prev['suites'].items():
                if n not in results and r['status'] == 'PASS':
                    src = os.path.join(ROOT, prev['dir'], 'raw', n + '.txt')
                    if os.path.exists(src):
                        results[n] = dict(r, txt=open(src, encoding='utf-8').read(), carried=prev['dir'])
            if os.path.exists(os.path.join(ROOT, prev['dir'], 'raw', 'access-table.txt')) and 'cr06-1440' not in names:
                shutil.copy(os.path.join(ROOT, prev['dir'], 'raw', 'access-table.txt'), os.path.join(outdir, 'raw', 'access-table.txt'))

        # write raw/<suite>.txt · raw-results.txt · console-errors.txt · summary.json
        sorder = [n for n in order(MAP['suites']) if n in results] + [n for n in results if n not in MAP['suites']]
        raw, cons, summ = [], [], {}
        for n in sorder:
            r = results[n]
            if r.get('txt'):
                with open(os.path.join(outdir, 'raw', n + '.txt'), 'w', encoding='utf-8') as f:
                    f.write(r['txt'])
                raw.append(r['txt'])
            if r.get('access'):
                with open(os.path.join(outdir, 'raw', 'access-table.txt'), 'w', encoding='utf-8') as f:
                    f.write(r['access'])
            if r.get('access07'):
                with open(os.path.join(outdir, 'raw', 'cr07-access-table.txt'), 'w', encoding='utf-8') as f:
                    f.write(r['access07'])
            for e in r.get('console', []):
                cons.append('%s\t%s' % (n, e))
            summ[n] = {k: (round(v, 1) if isinstance(v, float) else v) for k, v in r.items() if k not in ('txt', 'access', 'access07', 'console')}
            summ[n]['consoleErrors'] = len(r.get('console', []))
        timing = ['// time|%s|%.1f min|%s' % (n, results[n].get('sec', 0) / 60, results[n]['status']) for n in sorder if not results[n].get('carried')]
        with open(os.path.join(outdir, 'raw-results.txt'), 'w', encoding='utf-8') as f:
            f.write('\n'.join(raw) + '\n' + '\n'.join(timing) + '\n// total|%.1f min\n' % ((time.time() - started) / 60))
        with open(os.path.join(outdir, 'console-errors.txt'), 'w', encoding='utf-8') as f:
            f.write('\n'.join(cons) + ('\n' if cons else ''))
        tot_p = sum(r.get('pass', 0) for r in results.values())
        tot = sum(r.get('of', 0) for r in results.values())
        ok = all(r['status'] == 'PASS' for r in results.values())
        summary = {'level': level, 'cr': args.cr, 'build': app_build(), 'dir': os.path.relpath(outdir, ROOT).replace('\\', '/'),
                   'at': datetime.datetime.now().isoformat(timespec='seconds'), 'minutes': round((time.time() - started) / 60, 1),
                   'workers': args.workers, 'passed': tot_p, 'checks': tot, 'allPass': ok, 'stalled': stalled, 'consoleErrors': len(cons),
                   'changed': changed, 'suites': summ}
        jsave(os.path.join(outdir, 'summary.json'), summary)
        jsave(os.path.join(RUNS, 'last.json'), {'dir': summary['dir'], 'at': summary['at'], 'level': level})
        archive_old()
        if not args.shots:
            t = jload(TIMINGS, {})
            for n, r in results.items():
                if r.get('sec') and not r.get('carried') and r['status'] in ('PASS', 'FAIL'):
                    t[n] = round(r['sec'] / 60, 1)
            jsave(TIMINGS, t)
            if ok and level in ('T2',) or (ok and prev and prev.get('level') == 'T2'):
                jsave(GREEN, {'at': summary['at'], 'build': app_build(), 'run': summary['dir'], 'files': hashes(MAP['tracked'])})
            elif ok and level in ('T1', 'T1D'):
                g = jload(GREEN, {})   # a green T1 / T1D moves the baseline for the files it covered
                if g:
                    g['files'].update(hashes(MAP['tracked']))
                    g.update(at=summary['at'], build=app_build(), run=summary['dir'])
                    jsave(GREEN, g)
        bad = {n: r['status'] for n, r in results.items() if r['status'] != 'PASS'}
        log('DONE %s · %d / %d checks · %d suites · %s · console errors %d · %.1f min · %s' % (
            level, tot_p, tot, len(results), 'ALL PASS' if ok else 'NOT OK: ' + ', '.join('%s=%s' % kv for kv in bad.items()),
            len(cons), (time.time() - started) / 60, summary['dir']))
        return 0 if ok else 1
    finally:
        srv.shutdown()


if __name__ == '__main__':
    sys.exit(main())
