#!/usr/bin/env python3
"""CR-07 · dev helper (T0 debugging, not a test): open the app from the fixture headless, sign in, evaluate JS, print the result.
    python tools/uat-eval.py "<js expression or async body with await>" [--width 1440] [--role director] [--user mgr-mt]
The expression runs inside an async function: `return …` gives the result (JSON)."""
import argparse, importlib.util, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('uat_headless', os.path.join(HERE, 'uat-headless.py'))
H = importlib.util.module_from_spec(spec)
sys.argv, argv = [sys.argv[0]], sys.argv[1:]
spec.loader.exec_module(H)


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    ap = argparse.ArgumentParser()
    ap.add_argument('js')
    ap.add_argument('--width', type=int, default=1440)
    ap.add_argument('--role', default='director')
    ap.add_argument('--user')
    a = ap.parse_args(argv)
    H.set_clock(H.MAP.get('clock'))
    exe = H.find_browser(None)
    srv, base = H.start_server()
    fx = H.ensure_fixture(exe, base)
    br = H.Browser(exe)
    try:
        pg = H.open_app(br, base, a.width, fx)
        pg.eval('SupUAT.login(%s,%s)' % (json.dumps(a.role), json.dumps(a.user)), wait=True)
        body = a.js if 'return' in a.js else 'return (' + a.js + ')'
        out = pg.eval('(async()=>{' + body + '})().then(x=>JSON.stringify(x))', wait=True, timeout=120)
        print(out)
        errs = pg.errors()
        if errs:
            print('console errors:', *errs[:10], sep='\n  ')
    finally:
        br.close()
        srv.shutdown()


if __name__ == '__main__':
    main()
