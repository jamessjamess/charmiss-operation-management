/* tools/uat-run.js — test runner for the browser console (CR-04 · CR-05; not loaded by index.html).
   Loads tools/uat-supply.js, then UatRun.run(name, () => SupUAT.<suite>()) keeps the result in localStorage[UatRun.prefix + name]
   ('uat.cr06.' for CR-06 · CR-05 used 'uat.cr05.' · CR-04 'uat.cr04.') as compact text (#suite|width|at|build · id|P/F|detail) that
   tools/make_uat_report_cr06.py reads. UatRun.dump() = every suite kept under the prefix. */
(function (global) {
  'use strict';
  try { R24.old = true; } catch (e) { /* before v1.11.24 */ }   // the suites test the old Quota page
  const BUILD = (document.querySelector('script[src^="cr05-ui.js"]') || document.querySelector('script[src^="cr04-core.js"]') || {}).src?.split('v=')[1] || '';
  const compact = (name, r) => '#' + name + '|' + innerWidth + '|' + new Date().toISOString() + '|' + BUILD + '\n' +
    r.map(x => { const { id, pass, ...rest } = x; return String(id).replace(/\|/g, '/') + '|' + (pass ? 'P' : 'F') + '|' + JSON.stringify(rest).replace(/[\r\n|]/g, ' ').slice(0, 600); }).join('\n');
  const U = global.UatRun = {
    prefix: 'uat.cr06.', res: null, txt: '', t0: 0,
    // CR-07-0: `db` is a top-level `let` of app.js (not window.db) — read it by name, so this no longer waits the full 20 s every time
    async ready() { const fed = () => { try { return !!(db && db.feedBase); } catch (e) { return false; } }; for (let k = 0; k < 80 && !fed(); k++) await new Promise(r => setTimeout(r, 250)); await new Promise(r => setTimeout(r, 800)); },
    async run(name, fn) {
      U.res = null; U.txt = ''; U.t0 = Date.now(); let r;
      try { r = await fn(); } catch (e) { r = [{ id: 'CRASH', pass: false, info: String(e && e.stack || e) }]; }
      U.res = r; U.txt = compact(name, r);
      try { global.SupUAT.keep(name, r); localStorage.setItem(U.prefix + name, U.txt); } catch (e) { /* storage blocked */ }
      if (!global.UAT_HEADLESS) try { await fetch('http://127.0.0.1:8799/save?name=' + encodeURIComponent(name), { method: 'POST', body: U.txt }); } catch (e) { /* no local receiver: the text stays in localStorage */ }   // CR-07-0: the headless runner reads UatRun.txt itself
      return r;
    },
    show() { return U.res ? ((Date.now() - U.t0) / 1000 | 0) + 's ' + U.res.filter(r => r.pass).length + '/' + U.res.length + '\n' + U.res.filter(r => !r.pass).map(r => '✗ ' + r.id + ' ' + JSON.stringify(r).slice(0, 600)).join('\n') : 'running… ' + ((Date.now() - U.t0) / 1000 | 0) + 's'; },
    dump() { const out = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(U.prefix)) out.push(localStorage.getItem(k)); } return out.join('\n'); }
  };
  const s = document.createElement('script'); s.src = 'tools/uat-supply.js?v=' + Date.now();
  s.onload = () => { const c = document.createElement('script'); c.src = 'tools/uat-cr07.js?v=' + Date.now(); c.onload = () => { const d = document.createElement('script'); d.src = 'tools/uat-cr08.js?v=' + Date.now(); d.onload = () => { const e = document.createElement('script'); e.src = 'tools/uat-stk19.js?v=' + Date.now(); e.onload = () => { const f = document.createElement('script'); f.src = 'tools/uat-r4.js?v=' + Date.now(); f.onload = () => { const g = document.createElement('script'); g.src = 'tools/uat-r4b.js?v=' + Date.now(); g.onload = () => { const h = document.createElement('script'); h.src = 'tools/uat-r4c.js?v=' + Date.now(); h.onload = () => { const j = document.createElement('script'); j.src = 'tools/uat-role.js?v=' + Date.now(); j.onload = () => { const k = document.createElement('script'); k.src = 'tools/uat-inbox.js?v=' + Date.now(); k.onload = () => { const m = document.createElement('script'); m.src = 'tools/uat-panel.js?v=' + Date.now(); m.onload = () => { const q = document.createElement('script'); q.src = 'tools/uat-panel2.js?v=' + Date.now(); q.onload = () => { const r = document.createElement('script'); r.src = 'tools/uat-r119.js?v=' + Date.now(); r.onload = () => { const u = document.createElement('script'); u.src = 'tools/uat-ship3.js?v=' + Date.now(); document.head.appendChild(u); }; document.head.appendChild(r); }; document.head.appendChild(q); }; document.head.appendChild(m); }; document.head.appendChild(k); }; document.head.appendChild(j); }; document.head.appendChild(h); }; document.head.appendChild(g); }; document.head.appendChild(f); }; document.head.appendChild(e); }; document.head.appendChild(d); }; document.head.appendChild(c); };   // v1.10.1: CR-08 suite · v1.10.19: stk19 suite · v1.11.0: r4 suite · v1.11.1: r4b suite · v1.11.4: r4c suite · v1.11.5: role suite · v1.11.6: inbox suite   // CR-07 suites add to SupUAT
  document.head.appendChild(s);
})(window);
