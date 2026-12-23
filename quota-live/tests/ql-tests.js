/* ql-tests.js — ข้อเทสต์ ql1 + ตัวช่วยของ ql2 / ql4 / ql5 / ql7 · รันด้วย python quota-live/tests/run.py
   ตัวเลขของไฟล์จริงอยู่ใน local/expected.json (ไม่ขึ้น Repo) · ข้อที่ใช้ไฟล์จริงข้ามเมื่อไม่มีไฟล์ */
window.QLT = (() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], W = ms => new Promise(r => setTimeout(r, ms)), S = () => QL.S, num = s => +String(s).replace(/[^\d-]/g, '');
  window.QL_NO_DOWNLOAD = true; let out = [], EXP = null, REAL = null;
  const until = async (f, ms = 8000) => { const e = Date.now() + ms; for (;;) { const v = f(); if (v) return v; if (Date.now() > e) throw new Error('รอไม่เจอ: ' + String(f).slice(0, 120)); await W(25); } };
  const T = async (id, fn) => { const t = performance.now(); let ok = false, info; try { info = await fn(); ok = info.ok; } catch (e) { info = { error: String(e.stack || e).slice(0, 400) }; } out.push({ id, ok: !!ok, ms: Math.round(performance.now() - t), info }); if ($('#dlg').open) $('#dlg').close(); };
  const act = a => { const b = $(a.startsWith('[') || a.startsWith('#') ? a : `[data-a="${a}"]`); if (!b) throw new Error('ไม่มีปุ่ม ' + a); b.click(); return b; };
  const user = async r => { api.setUser(r); Object.assign(S(), { set: null, wz: null, sku: null, asOf: 'latest', ship: '', shipOwn: false, back: {}, chip: 'all', find: '', setChip: null, setFind: '', rvPool: null, upd: null, ser: { ov: [], set: [], rev: [], st: [] } }); for (const k in QL.TAB) if (QL.TAB[k].drop) QL.TAB[k].drop(); await QL.go('ov'); }, ship = async d => { S().ship = d; S().shipOwn = true; await QL.refresh(); };
  const csv = (name, rows) => new File([rows.map(r => r.map(c => { const s = String(c ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\n')], name, { lastModified: Date.now() - 36e5 });
  const HD = ['Item', 'Item Description', 'Zone', 'Location', 'Manufacturing Date', 'Expiry Date', 'Available MU', 'On Hold Qty', 'Hold Indicator'], lot = (sku, zone, m, e, q) => [sku, 'ทดสอบ ' + sku, zone, zone + '-1', m, e, q, 0, 'OK'], UH = ['เลขเอกสาร', 'บรรทัด', 'วันที่', 'ประเภท', 'ช่องทาง', 'SKU', 'จำนวน', 'สถานะ', 'เอกสารอ้างอิง'];
  const saveBtn = async a => { act(a); await until(() => !$('#dlg').open); await W(30); }, err = async p => { try { await p; return null; } catch (e) { return e; } }, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), toastText = () => $('#toast').textContent;
  const type = async (sku, pool, v) => { const i = $(`#set input[data-k="${sku}|${pool}"]`); i.focus(); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); await QL.idle(); return S().set.rows.find(r => r.sku === sku); };
  const check = QL.check;   // ของจริงถามข้อมูลใหม่ทุก 60 วิ · ในเทสต์เรียกเองเฉพาะข้อที่ตรวจเรื่องนี้
  async function boot() { out = []; await until(() => S().me && S().q); QL.check = () => {}; if (!EXP) { const r = await fetch('/__real__/expected'); EXP = r.ok && r.status === 200 ? await r.json() : null; const f = await fetch('/__real__/stock'); REAL = f.ok && f.status === 200 ? new File([await f.arrayBuffer()], 'WMS.xlsx', { lastModified: Date.now() - 15 * 36e5 }) : null; } await api.reset(); await user('Admin Officer'); }
  const importReal = async () => { const s = await QL.stockFile(REAL, EXP.sheet); if (!s) throw new Error(toastText()); await saveBtn('stockok'); return s; };
  const small = async (rows, zones) => { const s = await QL.stockFile(csv('small.csv', [HD, ...rows])); if (!s) throw new Error(toastText()); if (zones) { for (const z in zones) { act(`[data-a="zone"][data-z="${z}"][data-v="${zones[z] ? 1 : 0}"]`); await W(40); } } await until(() => !$('[data-a=stockok]').disabled); await saveBtn('stockok'); return s; };
  /** เปิดหน้า ข้อมูล Quota (?page=data) ที่แท็บนั้นในกรอบแยก (ข้อมูลชุดเดียวกัน) แล้วทำ fn({w, d, $, $$, act, save, toast}) · กลับมาแล้วอ่านข้อมูลใหม่ (keep = ไม่อ่าน) */
  const onData = async (tab, fn, keep) => {
    const f = document.createElement('iframe'), ready = () => { const w = f.contentWindow, d = f.contentDocument; return w.QL && w.QL.S.me && w.QL.S.tab === tab && d.querySelector('#view') && d.querySelector('#view').textContent.length > 40 && !/กำลังโหลด/.test(d.querySelector('#view').textContent); };
    f.style.cssText = 'position:fixed;left:0;top:0;width:1440px;height:900px;border:0;z-index:99;background:#fff'; f.src = 'index.html?page=data&tab=' + tab; document.body.appendChild(f);
    try {
      await until(ready, 15000); const w = f.contentWindow, d = f.contentDocument, q = s => d.querySelector(s), clk = a => { const b = q(a.startsWith('[') || a.startsWith('#') ? a : `[data-a="${a}"]`); if (!b) throw new Error('ไม่มีปุ่ม ' + a + ' ในหน้าข้อมูล'); b.click(); return b; }; w.QL.check = () => {}; w.Date.now = () => Date.now(); await W(60);
      return await fn({ w, d, $: q, $$: s => [...d.querySelectorAll(s)], act: clk, save: async a => { clk(a); await until(() => !q('#dlg').open); await W(60); }, toast: () => q('#toast').textContent });
    } finally { document.body.removeChild(f); if (!keep) await QL.refresh('all'); }
  };
  const D = k => QRules.iso(QRules.dn(S().me.today) + k);

  /** เริ่มข้อมูลตัวอย่างใหม่ ณ วันที่ทดสอบ แล้วเข้าเป็น Role นั้น ('' = วันนี้ของเครื่อง) */
  const at = async (day, role = 'Admin Officer') => { await api.setToday(day); await api.reset(); await user(role); };
  const stepAt = k => until(() => { const e = $('.steps li.now'); return e && +e.querySelector('i').textContent === k; }), next = async k => { $('#bar .pri').click(); await stepAt(k); await QL.idle(); };
  /** สร้างชุดผ่าน API (ทิ้งร่างเดิมของคนนี้) แล้วเปิดที่ Step ③ แก้ในระบบ */
  const newSet = async (asOf, start) => { const r = await api.post('/alloc-sets', { as_of: asOf || S().me.today, replace: true, ...start }); await QL.openSet(r.id); act('[data-m=sys]'); await stepAt(3); await until(() => $('#set')); return r.id; };
  const row = k => S().set.rows.find(r => r.sku === k);
  /** Step ③ → ④ → ⑤ → ส่ง · คืนรหัสชุด */
  const send = async () => { const id = S().set.id; if (S().set.step === 3) await next(4); await next(5); act('submit'); await until(() => (!S().set && $('#sets')) || $('#dlg').open); if ($('#dlg').open) { $('#dlg .pri').click(); await until(() => !S().set && $('#sets')); } return id; };
  const approve = async (id, role = 'Sales Director') => { await user(role); await QL.openSet(id); act('approve'); await until(() => (!S().set && $('#sets')) || $('#dlg').open); if ($('#dlg').open) { $('#dlg .pri').click(); await until(() => !S().set && $('#sets')); } };   // ผลเปลี่ยนหลังส่ง = ยืนยันอนุมัติต่อ
  /** ตั้ง Quota คงเหลือตรง ๆ โดยไม่มีเอกสารใช้ไป */
  const rem = (sku, p) => S().q.rows.find(r => r.sku === sku).pools[p].rem, quotaTo = o => api._write(st => { st.quota = {}; for (const p in o) st.quota[p] = { ...o[p] }; st.base = {}; st.usage = []; });

  async function ql1() {
    await boot(); const x = EXP;
    if (REAL) {
      await T('ql1-1', async () => { const t = performance.now(), s = await QL.stockFile(REAL, x.sheet), ms = Math.round(performance.now() - t), dd = $$('#sums dd').map(e => num(e.textContent)); return { ok: s && s.sum.all === x.sum.all && s.sum.blocked === x.sum.blocked && s.sum.all - s.sum.blocked === x.sum.sell && s.sum.noexp === x.sum.noexp && s.sum.ok === x.sum.ok && [x.sum.all, x.sum.blocked, x.sum.sell, x.sum.noexp, x.sum.ok].every(v => dd.includes(v)) && !s.zones.length, ms, unknownZones: s.zones.map(z => z.zone), sheets: S().im.sheets, pre: S().im.sheets[0] }; });
      await T('ql1-2', async () => { await importReal(); const g = Object.fromEntries(Object.keys(x.ch).map(k => [k, S().q.ch[k].avail])), diff = Object.keys(x.ch).filter(k => g[k] !== x.ch[k]); return { ok: !diff.length && S().q.ship === x.ship, diff, unpaired: (await api.get('/products')).count.un }; });
      await T('ql1-3', async () => { await QL.go('ov'); const i = 3 + 2 * S().me.pools.findIndex(p => p.id === 'MT'), td = $$('#ov tfoot td')[i], e = td.querySelector('[title]'), foot = num(e ? e.title : td.textContent); await QL.openSku(S().q.rows[0].sku); const w = ['Multy', 'DIY'].map(c => $(`#sideq tr.sub[data-ch="${c}"]`).textContent); return { ok: foot === x.mt && S().q.tot.MT.avail === x.mt && w.every(t => /รอเกณฑ์/.test(t)) && S().q.ch.Multy.avail === null, foot, w }; });
    }
    await T('ql1-4', async () => { const b = S().q.bal, k = HD.filter(h => h !== 'Expiry Date'), r = await QL.stockFile(csv('noexp.csv', [k, ['91001', 'a', 'Z01', 'x', D(-10), 5, 0, 'OK']])); const m = toastText(); await QL.refresh(); return { ok: r === undefined && /Expiry Date/.test(m) && !/Item Description/.test(m) && S().q.bal === b, m }; });
    await T('ql1-5', async () => { const s = await QL.stockFile(csv('zone.csv', [HD, lot('91001', 'Z01', D(-10), D(1000), 100), lot('91001', 'ZZ-', D(-10), D(1000), 40)])), dis = $('[data-a=stockok]').disabled, e = await err(api.post(`/imports/${s.id}/confirm`, { zones: {} })), before = s.sum.ok; act('[data-a="zone"][data-z="ZZ-"][data-v="1"]'); await until(() => !$('[data-a=stockok]').disabled); const on = S().im.s.sum.ok; act('[data-a="zone"][data-z="ZZ-"][data-v="0"]'); await until(() => S().im.s.sum.ok === 100); const off = S().im.s.sum; return { ok: eq(s.zones.map(z => z.zone), ['ZZ-']) && dis && e && e.code === 'zones' && before === 100 && on === 140 && off.blocked === 40, dis, e: e && e.message, on, off }; });
    await T('ql1-6', async () => {
      const again = async () => REAL ? importReal() : small([lot('91001', 'Z01', D(-10), D(1000), 500)]); await again(); const a = S().q.bal; await again(); const b = S().q.bal; await small([lot('91001', 'Z01', D(-10), D(1000), 70)]); const c = S().q.bal, warn = S().im.s.diff; const h = await onData('sync', async p => { p.act('sback'); await p.save('sback2'); return p.$('#hist tbody tr').dataset.res; }), d = S().q.bal; return { ok: a === b && c === 70 && d === b && Math.abs(warn) > 20 && h === 'back', a, b, c, back: d, h };
    });
    await T('ql1-7', async () => {
      await api.reset(); await user('Admin Officer'); const cy = S().me.today.slice(0, 8), use = () => S().q.rows.find(r => r.sku === '91002').pools, u0 = Object.fromEntries(Object.entries(use()).map(e => [e[0], e[1].used])), d1 = cy + '01';
      const rows = [UH, ['SO9001', 1, d1, 'SO', 'TT', '91002', 100, 'เปิด', ''], ['IV9001', 1, d1, 'IV', 'TT', '91002', 60, 'สำเร็จ', 'SO9001'], ['IV9002', 1, d1, 'IV', 'Shopee', '91002', 30, 'ยกเลิก', ''], ['CN9001', 1, d1, 'CN', 'TT', '91002', 10, 'สำเร็จ', ''], ['IV9003', 1, d1, 'IV', '7-11', '91002', 25, 'สำเร็จ', ''], ['IV9004', 1, d1, 'IV', 'ห้างใหม่', '91002', 77, 'สำเร็จ', '']];
      const imp = async () => { const s = await QL.usageFile(csv('tr.csv', rows)); await saveBtn('useok'); await QL.go('ov'); return s; }, s1 = await imp(), a = use(), s2 = await imp(), b = use(), g = k => a[k].used - u0[k]; const parked = ((await api.get('/settings/usage-map')).parked.find(l => l.ch === 'ห้างใหม่') || {}).lines;
      await api.put('/settings/usage-map', { map: [{ ch: 'ห้างใหม่', pool: 'MT' }] }); await QL.refresh(); const mt = use().MT.used - u0.MT;
      return { ok: g('TT') === 90 && g('ECOM') === 0 && g('7-11') === 25 && g('MT') === 0 && eq(a, b) && s1.add === 6 && s2.same === 6 && s2.add === 0 && parked === 1 && mt === 77, tt: g('TT'), ecom: g('ECOM'), mt, s2: { add: s2.add, same: s2.same }, parked };
    });
    await T('ql1-8', async () => { const bad = performance.getEntriesByType('resource').map(e => new URL(e.name).pathname).filter(p => !p.startsWith('/quota-live/') && !p.startsWith('/__real__/')); return { ok: !bad.length, bad }; });
    await T('ql1-perf', async () => { await api.reset(); await user('Admin Officer'); const rows = []; for (let i = 0; i < 400; i++) for (let j = 0; j < (i < 200 ? 3 : 2); j++) rows.push(lot(String(50000 + i), 'Z01', D(-30 - (i * 37 + j * 211) % 800), D(1065 - (i * 37 + j * 211) % 800), 100 + i)); const s = await QL.stockFile(csv('big.csv', [HD, ...rows])); await saveBtn('stockok'); await QL.go('ov'); const ts = []; for (const d of [40, 80, 0]) { act('#more'); const i = $('#ship'); i.value = D(d); const t = performance.now(); i.dispatchEvent(new Event('change', { bubbles: true })); await until(() => S().q.ship === D(d) && !!$('#shipchip') === (d > 0)); await new Promise(r => requestAnimationFrame(() => setTimeout(r))); ts.push(Math.round(performance.now() - t)); } return { ok: s.lots === 1000 && Math.max(...ts) < 1000, lots: s.lots, skus: S().q.rows.length, ts }; });
    await api.reset(); return out;
  }
  return { ql1, _: { $, $$, W, S, T, act, user, ship, csv, HD, lot, saveBtn, err, eq, type, boot, importReal, small, D, until, num, toastText, at, stepAt, next, newSet, row, send, approve, rem, quotaTo, UH, onData, check, get out() { return out; }, get EXP() { return EXP; }, get REAL() { return REAL; } } };
})();
