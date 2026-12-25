/* ql-tests.js — ข้อเทสต์ ql1 + ตัวช่วยของ ql2 / ql4 / ql5 / ql7 · รันด้วย python quota-live/tests/run.py
   ตัวเลขของไฟล์จริงอยู่ใน local/expected.json (ไม่ขึ้น Repo) · ข้อที่ใช้ไฟล์จริงข้ามเมื่อไม่มีไฟล์ */
window.QLT = (() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], W = ms => new Promise(r => setTimeout(r, ms)), S = () => QL.S, num = s => +String(s).replace(/[^\d-]/g, '');
  window.QL_NO_DOWNLOAD = true; let out = [], EXP = null, REAL = null;
  const until = async (f, ms = 8000) => { const e = Date.now() + ms; for (;;) { const v = f(); if (v) return v; if (Date.now() > e) throw new Error('รอไม่เจอ: ' + String(f).slice(0, 120)); await W(25); } };
  const T = async (id, fn) => { const t = performance.now(); let ok = false, info; try { info = await fn(); ok = info.ok; } catch (e) { info = { error: String(e.stack || e).slice(0, 400) }; } out.push({ id, ok: !!ok, ms: Math.round(performance.now() - t), info }); if ($('#dlg').open) $('#dlg').close(); };
  const act = a => { const b = $(a.startsWith('[') || a.startsWith('#') ? a : `[data-a="${a}"]`); if (!b) throw new Error('ไม่มีปุ่ม ' + a); b.click(); return b; };
  const user = async r => { api.setUser(r); Object.assign(S(), { set: null, wz: null, sku: null, asOf: 'latest', back: {}, chip: 'all', chs: [], find: '', setChip: null, setFind: '', rvPool: null, upd: null, ser: { ov: [], set: [], rev: [], st: [] } }); for (const k in QL.TAB) if (QL.TAB[k].drop) QL.TAB[k].drop(); await QL.go('ov'); }, ship = async d => { await api.setToday(d); await QL.refresh('all'); };   // ภาพรวมคิดอายุ ณ วันนี้เสมอ (v1.11.34) · ship = เลื่อนวันทดสอบ ข้อมูลเดิมยังอยู่
  /** กาง / ย่อทุกกลุ่มในภาพรวม (ปุ่มอยู่ในตัวกรองช่องทาง) · คืนข้อความปุ่มหลังกด */
  const foldAll = () => { act('#chf'); act('#chall'); const t = $('#chall').textContent; QL.ui.closePop(); return t; };
  const csv = (name, rows) => new File([rows.map(r => r.map(c => { const s = String(c ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\n')], name, { lastModified: Date.now() - 36e5 });
  const HD = ['Item', 'Item Description', 'Zone', 'Location', 'Manufacturing Date', 'Expiry Date', 'Available MU', 'On Hold Qty', 'Hold Indicator'], lot = (sku, zone, m, e, q) => [sku, 'ทดสอบ ' + sku, zone, zone + '-1', m, e, q, 0, 'OK'], UH = ['เลขเอกสาร', 'บรรทัด', 'วันที่', 'ประเภท', 'ช่องทาง', 'SKU', 'จำนวน', 'สถานะ', 'เอกสารอ้างอิง'];
  const saveBtn = async a => { const t = $('#toast'); t.textContent = ''; act(a); await until(() => !$('#dlg').open); for (let i = 0; i < 100 && !t.textContent; i++) await W(20); await W(30); }, err = async p => { try { await p; return null; } catch (e) { return e; } }, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), toastText = () => $('#toast').textContent;
  const type = async (sku, pool, v) => { const mo = S().set.kind === 'month', K = `input[data-k="${sku}|${pool}"]`; if (mo && !$('#side ' + K)) { S().setChip = 'all'; await QL.refresh('all'); act(`#mon tr[data-sku="${sku}"] [data-a=msku]`); } const i = $((mo ? '#side ' : '#set ') + K); i.focus(); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); await QL.idle(); return S().set.rows.find(r => r.sku === sku); };
  const check = QL.check;   // ของจริงถามข้อมูลใหม่ทุก 60 วิ · ในเทสต์เรียกเองเฉพาะข้อที่ตรวจเรื่องนี้
  async function boot() { out = []; await until(() => S().me && S().q); QL.check = () => {}; if (!EXP) { const r = await fetch('/__real__/expected'); EXP = r.ok && r.status === 200 ? await r.json() : null; const f = await fetch('/__real__/stock'); REAL = f.ok && f.status === 200 ? new File([await f.arrayBuffer()], 'WMS.xlsx', { lastModified: Date.now() - 15 * 36e5 }) : null; } await api.reset(); await user('Admin Officer'); }
  /** SKU ของ Chayamiss นับเฉพาะช่องทางตัวเอง (v1.11.28) · ตัวเลขอ้างอิงในเครื่องนับทุก SKU จึงปิดกฎนี้ก่อนเทียบ */
  const noBrand = async () => { await api._write(st => { for (const r of st.batches[st.batches.length - 1].rows) if (/^CYM/.test(r[0])) st.only[r[0]] = ''; }); await QL.refresh('all'); };
  const importReal = async keep => { const s = await QL.stockFile(REAL, EXP.sheet); if (!s) throw new Error(toastText()); await saveBtn('stockok'); if (!keep) await noBrand(); return s; };
  const small = async (rows, zones) => { const s = await QL.stockFile(csv('small.csv', [HD, ...rows])); if (!s) throw new Error(toastText()); if (zones) { for (const z in zones) { act(`[data-a="zone"][data-z="${z}"][data-v="${zones[z] ? 1 : 0}"]`); await W(40); } } await until(() => !$('[data-a=stockok]').disabled); await saveBtn('stockok'); return s; };
  const PAGE_OF = { tier: 'data', zone: 'data', crit: 'data', prod: 'prod', part: 'map', grp: 'map', role: 'role', user: 'role', log: 'role', plan: 'plan' };
  /** เปิดหน้าของแท็บนั้น (?page=data · prod · map · role · plan · appr) ในกรอบแยก (ข้อมูลชุดเดียวกัน) แล้วทำ fn({w, d, $, $$, act, save, toast}) · กลับมาแล้วอ่านข้อมูลใหม่ (keep = ไม่อ่าน) */
  const onData = async (tab, fn, keep) => { const p = await openPage(tab); try { return await fn(p); } finally { p.close(); if (!keep) await QL.refresh('all'); } };
  const openPage = async (tab, more = '') => {
    const f = document.createElement('iframe'), ready = () => { const w = f.contentWindow, d = f.contentDocument; return w.QL && w.QL.S.me && (tab === 'sync' ? d.querySelector('#syncs') : w.QL.S.tab === tab) && d.querySelector('#view') && d.querySelector('#view').textContent.length > 15 && !/กำลังโหลด/.test(d.querySelector('#view').textContent); };
    f.style.cssText = 'position:fixed;left:0;top:0;width:1440px;height:900px;border:0;z-index:99;background:#fff'; f.src = `index.html?page=${PAGE_OF[tab] || ''}&tab=${tab}${more}`; document.body.appendChild(f);
    { await until(ready, 15000); const w = f.contentWindow, d = f.contentDocument, q = s => d.querySelector(s), clk = a => { const b = q(a.startsWith('[') || a.startsWith('#') ? a : `[data-a="${a}"]`); if (!b) throw new Error('ไม่มีปุ่ม ' + a + ' ในหน้าข้อมูล'); b.click(); return b; }; w.QL.check = () => {}; w.Date.now = () => Date.now(); await W(60);
      return { w, d, $: q, $$: s => [...d.querySelectorAll(s)], act: clk, save: async a => { clk(a); await until(() => !q('#dlg').open); await W(60); }, toast: () => q('#toast').textContent, close: () => f.remove() };
    }
  };
  /* ลูกค้าและช่องทาง (v1.11.32): กลุ่ม · แบบขายของ MT · เอกสารที่ยังไม่หัก · เพิ่มชื่อช่องทางในเอกสารให้กลุ่มของช่องทาง Quota นั้น */
  const grps = async () => (await api.get('/customer-groups')).groups, sales = async () => (await grps()).filter(g => g.mt), waitDocs = async () => (await api.get('/partners')).docs, named = async (n, pool) => { const g = (await grps()).find(x => x.pool === pool); return api.put('/customer-groups/' + g.id, { names: [...g.names, { n }], rev: g.rev }); };
  /** ในหน้าคู่ค้า: ดูรายการ → เลือกกลุ่มให้ชื่อในเอกสาร → ยืนยัน · คืนข้อความผลกับ Quota */
  const nameIn = async (p, n, group) => { p.act('cwait'); await until(() => p.$('#cwaits')); const s = p.$(`.cnm[data-n="${n}"]`); if (!s) throw new Error('ไม่มี ' + n + ' ในรายการที่รอ'); s.value = [...s.options].find(o => o.text === group).value; s.dispatchEvent(new p.w.Event('change', { bubbles: true })); await until(() => p.$('[data-a=cyes]')); const t = p.$('#eff').textContent; p.act('cyes'); await until(() => /^เพิ่ม .* แล้ว$/.test(p.toast())); return t; };
  /** รอบ Sync ล่าสุด (ประวัติอยู่ที่ ประวัติการใช้งาน ตั้งแต่ v1.11.35) */
  const lastRun = async () => (await api.get('/sync')).runs[0];
  const D = k => QRules.iso(QRules.dn(S().me.today) + k);

  /** เริ่มข้อมูลตัวอย่างใหม่ ณ วันที่ทดสอบ แล้วเข้าเป็น Role นั้น ('' = วันนี้ของเครื่อง) */
  const at = async (day, role = 'Admin Officer') => { await api.setToday(day); await api.reset(); await user(role); };
  const stepAt = k => until(() => { const e = $('.steps li.now'); return e && +e.querySelector('i').textContent === k; }), next = async k => { $('#bar .pri').click(); await stepAt(k); await QL.idle(); };
  /** สร้างชุดผ่าน API (ทิ้งร่างเดิมของคนนี้) แล้วเปิดที่ Step ③ แก้ในระบบ */
  const newSet = async (asOf, start) => { const r = await api.post('/alloc-sets', { as_of: asOf || S().me.today, replace: true, ...start }); await QL.openSet(r.id); act('[data-m=sys]'); await stepAt(3); await until(() => $('#set')); return r.id; };
  const row = k => S().set.rows.find(r => r.sku === k);
  /** Step ③ → ④ → ⑤ → ส่ง · คืนรหัสชุด */
  const send = async () => { const id = S().set.id; if (S().set.kind === 'month') await next(3); else { if (S().set.step === 3) await next(4); await next(5); } act('submit'); await until(() => (!S().set && $('#sets')) || $('#dlg').open); if ($('#dlg').open) { $('#dlg .pri').click(); await until(() => !S().set && $('#sets')); } return id; };
  /** อนุมัติในหน้า ชุดจัดสรร (ตั้งแต่ v1.11.36) · ผลเปลี่ยนหลังส่ง = ยืนยันอนุมัติต่อ */
  const approve = async (id, role = 'Sales Director') => { await user(role); await QL.openSet(id); await until(() => $('[data-a=approve]')); act('approve'); await until(() => !S().set || $('#dlg').open); if ($('#dlg').open) { $('#dlg .pri').click(); await until(() => !S().set); } await until(() => $('#lschips')); };
  /** สิ่งที่ซ่อนใน Phase 1: เป้า Sales Out · แท็บ Stock (เปิดหลัง at / api.reset ทุกครั้ง) */
  const cfgOn = async o => { await api._write(st => { Object.assign(st.cfg, o); }); await QL.refresh('all'); }, soOn = () => cfgOn({ salesOut: true }), stOn = () => cfgOn({ stockTab: true });
  /** เลือกช่องทางในปุ่ม ช่องทาง ของหน้า Sales Planning */
  const planShop = async (p, id) => { p.act('#chf'); await until(() => p.$('#pop [data-a=chc]')); for (const c of p.$$('#pop [data-a=chc]')) { const x = p.$$('#pop [data-a=chc]').find(y => y.value === c.value); if (x && x.checked !== (x.value === id)) { x.click(); await W(60); await p.w.QL.idle(); } } p.w.QL.ui.closePop(); await until(() => p.w.QL.TAB.plan.state().q.shop === id); await W(80); };
  /** ตั้ง Quota คงเหลือตรง ๆ โดยไม่มีเอกสารใช้ไป */
  const GRP = { MT: ['Eveandboy', 'Watsons', 'Beautrium', 'Multy', 'Konvy', 'Lotus', 'Tsuruha', 'DIY', 'Big C'], ECOM: ['Shopee', 'Lazada', 'TikTok', 'Website', 'LINE'] };
  /** ช่องของช่องทาง หรือยอดรวมของกลุ่ม MT อื่น ๆ (MT) · ECOM */
  const pl = (r, p) => r.pools[p] || GRP[p].map(x => r.pools[x]).filter(x => x && !x.na).reduce((o, x) => { for (const k of ['app', 'mid', 'used', 'rem', 'nw', 'given']) o[k] += x[k] || 0; return o; }, { avail: r.grp[p].avail, app: 0, mid: 0, used: 0, rem: 0, nw: 0, given: 0 });
  const rem = (sku, p) => pl(S().q.rows.find(r => r.sku === sku), p).rem, quotaTo = o => api._write(st => { st.quota = {}; for (const p in o) st.quota[p] = { ...o[p] }; st.base = {}; st.usage = []; });

  async function ql1() {
    await boot(); const x = EXP;
    if (REAL) {
      await T('ql1-1', async () => { const t = performance.now(), s = await QL.stockFile(REAL, x.sheet), ms = Math.round(performance.now() - t), dd = $$('#sums dd').map(e => num(e.textContent)); return { ok: s && s.sum.all === x.sum.all && s.sum.blocked === x.sum.blocked && s.sum.all - s.sum.blocked === x.sum.sell && s.sum.noexp === x.sum.noexp && s.sum.ok === x.sum.ok && [x.sum.all, x.sum.blocked, x.sum.sell, x.sum.noexp, x.sum.ok].every(v => dd.includes(v)) && !s.zones.length, ms, unknownZones: s.zones.map(z => z.zone), sheets: S().im.sheets, pre: S().im.sheets[0] }; });
      await T('ql1-2', async () => { await importReal(true); await QL.refresh('all'); const Q = k => S().q.ch[k === 'Ecom' ? 'Shopee' : k].avail, more = Object.keys(x.ch).filter(k => Q(k) > x.ch[k]), b0 = S().q.bal; await noBrand(); const g = Object.fromEntries(Object.keys(x.ch).map(k => [k, Q(k)])), diff = Object.keys(x.ch).filter(k => g[k] !== x.ch[k]); return { ok: !diff.length && !more.length && S().q.bal === b0 && S().q.ship === x.ship, diff, more, b0, bal: S().q.bal, ship: S().q.ship, unpaired: (await api.get('/products')).count.un }; });
      await T('ql1-3', async () => { await QL.go('ov'); const i = 4 + 2 * 2, td = $$('#ov tfoot td')[i], e = td.querySelector('[title]'), foot = num(e ? e.title : td.textContent); await QL.openSku(S().q.rows[0].sku); const w = ['Multy', 'DIY'].map(c => $(`#sideq tr[data-pool="${c}"]`).textContent); return { ok: foot === x.mt && S().q.tot['g:MT'].avail === x.mt && w.every(t => /รอเกณฑ์/.test(t)) && S().q.ch.Multy.avail === null, foot, w }; });
    }
    await T('ql1-4', async () => { const b = S().q.bal, k = HD.filter(h => h !== 'Expiry Date'), r = await QL.stockFile(csv('noexp.csv', [k, ['91001', 'a', 'Z01', 'x', D(-10), 5, 0, 'OK']])); const m = toastText(); await QL.refresh(); return { ok: r === undefined && /Expiry Date/.test(m) && !/Item Description/.test(m) && S().q.bal === b, m }; });
    await T('ql1-5', async () => { const s = await QL.stockFile(csv('zone.csv', [HD, lot('91001', 'Z01', D(-10), D(1000), 100), lot('91001', 'ZZ-', D(-10), D(1000), 40)])), dis = $('[data-a=stockok]').disabled, e = await err(api.post(`/imports/${s.id}/confirm`, { zones: {} })), before = s.sum.ok; act('[data-a="zone"][data-z="ZZ-"][data-v="1"]'); await until(() => !$('[data-a=stockok]').disabled); const on = S().im.s.sum.ok; act('[data-a="zone"][data-z="ZZ-"][data-v="0"]'); await until(() => S().im.s.sum.ok === 100); const off = S().im.s.sum; return { ok: eq(s.zones.map(z => z.zone), ['ZZ-']) && dis && e && e.code === 'zones' && before === 100 && on === 140 && off.blocked === 40, dis, e: e && e.message, on, off }; });
    await T('ql1-6', async () => {
      const again = async () => REAL ? importReal() : small([lot('91001', 'Z01', D(-10), D(1000), 500)]); await again(); const a = S().q.bal; await again(); const b = S().q.bal; await small([lot('91001', 'Z01', D(-10), D(1000), 70)]); const c = S().q.bal, warn = S().im.s.diff; const h = await onData('sync', async p => { p.act('sback'); await p.save('sback2'); return (await lastRun()).res; }), d = S().q.bal; return { ok: a === b && c === 70 && d === b && Math.abs(warn) > 20 && h === 'back', a, b, c, back: d, h };
    });
    await T('ql1-7', async () => {
      await api.reset(); await user('Admin Officer'); const cy = S().me.today.slice(0, 8), use = () => S().q.rows.find(r => r.sku === '91002').pools, u0 = Object.fromEntries(Object.entries(use()).map(e => [e[0], e[1].used])), d1 = cy + '01';
      const rows = [UH, ['SO9001', 1, d1, 'SO', 'TT', '91002', 100, 'เปิด', ''], ['IV9001', 1, d1, 'IV', 'TT', '91002', 60, 'สำเร็จ', 'SO9001'], ['IV9002', 1, d1, 'IV', 'Shopee', '91002', 30, 'ยกเลิก', ''], ['CN9001', 1, d1, 'CN', 'TT', '91002', 10, 'สำเร็จ', ''], ['SO9003', 1, d1, 'SO', '7-11', '91002', 25, 'สำเร็จ', ''], ['IV9004', 1, d1, 'IV', 'ห้างใหม่', '91002', 77, 'สำเร็จ', '']];
      const imp = async () => { const s = await QL.usageFile(csv('tr.csv', rows)); await saveBtn('useok'); await QL.go('ov'); return s; }, s1 = await imp(), a = use(), s2 = await imp(), b = use(), g = k => a[k].used - u0[k]; const parked = (await waitDocs()).filter(l => l.ch === 'ห้างใหม่').length;
      await named('ห้างใหม่', 'Lotus'); await QL.refresh(); const mt = use().Lotus.used - u0.Lotus;
      return { ok: g('TT') === 90 && g('Shopee') === 0 && g('7-11') === 25 && g('Lotus') === 0 && eq(a, b) && s1.add === 6 && s2.same === 6 && s2.add === 0 && parked === 1 && mt === 77, tt: g('TT'), ecom: g('Shopee'), mt, s2: { add: s2.add, same: s2.same }, parked };
    });
    await T('ql1-8', async () => { const bad = performance.getEntriesByType('resource').map(e => new URL(e.name).pathname).filter(p => !p.startsWith('/quota-live/') && !p.startsWith('/__real__/')); return { ok: !bad.length, bad }; });
    await T('ql1-perf', async () => { await api.reset(); await user('Admin Officer'); const rows = []; for (let i = 0; i < 400; i++) for (let j = 0; j < (i < 200 ? 3 : 2); j++) rows.push(lot(String(50000 + i), 'Z01', D(-30 - (i * 37 + j * 211) % 800), D(1065 - (i * 37 + j * 211) % 800), 100 + i)); const s = await QL.stockFile(csv('big.csv', [HD, ...rows])); await saveBtn('stockok'); await QL.go('ov'); const ts = [], paint = () => new Promise(r => requestAnimationFrame(() => setTimeout(r))), time = async f => { const t = performance.now(); await f(); await paint(); ts.push(Math.round(performance.now() - t)); }; for (const d of [D(40), D(80), D(0)]) await time(() => ship(d)); act('#chf'); for (const c of ['Watsons', 'TT']) await time(() => act(`#pop input[value=${c}]`)); QL.ui.closePop(); return { ok: s.lots === 1000 && ts.length === 5 && Math.max(...ts) < 1000, lots: s.lots, skus: S().q.rows.length, ts }; });
    await api.reset(); return out;
  }
  return { ql1, _: { $, $$, W, S, T, act, user, ship, foldAll, csv, HD, lot, saveBtn, err, eq, type, boot, importReal, small, D, until, num, toastText, at, stepAt, next, newSet, row, send, approve, cfgOn, soOn, stOn, planShop, rem, pl, quotaTo, UH, onData, openPage, lastRun, check, grps, sales, waitDocs, named, nameIn, get out() { return out; }, get EXP() { return EXP; }, get REAL() { return REAL; } } };
})();
