/* tools/uat-q20.js — T0 suites of v1.11.20 (CR "จัดการ Quota: คอลัมน์ใหม่ + Export / Import Excel") and v1.11.21 (CR "เว้นว่าง = ใช้ Quota เดิม").
   Loaded by tools/uat-ship3.js; adds SupUAT.q20() → Q20-1 … Q20-10 + Q20-SMOKE and SupUAT.q21b() → Q21-1 … Q21-7 + Q21-SMOKE.
   Integrated fixture · 1440 · the Excel file is built by the app (r20Book), read back with the app's reader and its L / M formulas run by a small evaluator. */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
  const vis = el => el ? (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim() : '';
  const closeModal = () => { const m = document.getElementById('modal'); if (m && m.open) m.close(); };
  const login = async (role, user) => { closeModal(); await S.login(role, user); await wait(250); };
  const ready = async () => { for (let i = 0; i < 40; i++) { q8M = null; if (q8Model()) { await wait(200); q8M = null; if (q8Model()) return true; } try { if (window.Supply && Supply.ensureData) await Supply.ensureData(); } catch (e) { global.R20_ERR = String(e && e.stack || e).slice(0, 300); } await wait(120); } return false; };
  const quota = async () => { closeModal(); Q8.pg = null; Q8.tab = 'ov'; Q8.f = 'all'; Q8.q = ''; global.navigate('allocation'); global.render(); await wait(300); await ready(); global.render(); await wait(200); };
  const clean = () => { const B = cr7Batches(); for (let i = B.length - 1; i >= 0; i--) if (B[i].q8 && ['draft', 'back'].includes(B[i].status)) B.splice(i, 1); Q8.cur = null; Q8.pg = null; persist(); };
  const drafts = () => q8Sets().filter(b => ['draft', 'back'].includes(b.status)).length;
  const K = s => { q8M = null; R20.qp.clear(); return q8Model().by.get(s); };
  const X = (s, c) => { const k = K(s); return k ? r20X(k, c) : null; };
  const row = s => Q(`#page tr.r20-srow[data-q8-sku="${s}"]`);
  const rowTot = s => { const t = row(s) && row(s).querySelector('[data-r20-tot]'); return t ? +t.dataset.r20Tot : null; };
  const rowChk = s => vis(row(s) && row(s).querySelector('[data-r20-chk]'));
  const ticked = s => { const c = row(s) && row(s).querySelector('[data-q8="rbSel"]'); return !!(c && c.checked); };
  const typeNw = async (s, ch, v) => { const el = Q(`#page input[data-r20-nw="${s}"][data-c="${ch}"]`); if (!el) return false; el.focus(); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await wait(250); return true; };
  const openSet = async skus => { await ready(); const b = q8Add(skus); global.render(); await wait(350); return b; };
  const meta = () => ({ cycle: cr7CurMonth(), by: cr7Uid(), byName: r20Who(), at: Date.now() });
  const diag = () => { let c = ''; try { const X = sqCtx(); c = !!X + '/' + !!(X && X.Q); } catch (e) { c = String(e); } return { err: global.R20_ERR, sup: typeof supReady === 'function' ? supReady() : null, fk: [Supply.App.feedKey, Supply.feedKey()].map(x => String(x).slice(-60)), ctx: c, view }; };
  const rowsNow = async skus => { await ready(); R20.qp.clear(); q8M = null; const M = q8Model(); if (!M) throw new Error('model null ' + JSON.stringify(diag())); return skus.map(s => r20RowOf(M.by.get(s), {})); };
  const imp = async (blob, name) => r20ImportBuf(await blob.arrayBuffer(), name || 'Quota_Template_test.xlsx');
  const chip = f => { const b = Q(`#modal [data-r20-ichip="${f}"] b`); return b ? +b.textContent.replace(/,/g, '') : null; };
  const patch = async (blob, fn) => { const z = await r20Unzip(await blob.arrayBuffer()), files = []; for (const nm of z.names) files.push({ name: nm, data: fn(nm, await z.get(nm)) }); return r20Zip(files); };
  /* a new MT order (cloned from an MT order, like tools/uat-cr07.js) with one line <sku> × <qty> is submitted → the Quota lock is real */
  let seq = 0;
  const mkOrder = (sku, qty) => { const base = db.orders.find(o => cr7Kind(o) === 'mt-outright' && qpCh(o.partner) === 'MT'); if (!base) return null;
    const o = JSON.parse(JSON.stringify(base)); seq++; Object.assign(o, { id: 'OR-UAT-Q20-' + seq + '-' + Date.now() % 100000, externalId: 'SRC-Q20-' + seq, lines: [{ sku, qty, price: 199, lineType: 'sale' }], sku, qty, price: 199, status: 'orderPending', confirmed: false, pay: 'unpaid', payment: 'transfer', ship: 'toShip', tracking: '', document: null, events: [], time: Date.now(), sample: false });
    ['quotaCheck', 'submit', 'draft', 'kind', 'r10', 'r10sku', 'r4'].forEach(f => delete o[f]); db.orders.unshift(o); persist(); return o; };
  const lockMT = async (sku, qty) => { const o = mkOrder(sku, qty); if (!o) return { ok: false, why: 'no MT order' }; const before = qpState('MT', sku).free; let r = null;
    try { cr7DraftSave(o, cr7DraftNew(o)); r = cr7SubmitDomain(o); } catch (e) { return { ok: false, why: String(e) }; }
    persist(); q8M = null; R20.qp.clear(); const after = qpState('MT', sku).free; await ready(); return { ok: before - after === qty, id: o.id, before, after, res: r && (r.result || r.error), stage: cr7Stage(o) }; };
  /* a tiny evaluator for the template formulas (IF AND OR ISNUMBER INT TRIM TEXT LEFT · = <> < > + - &) — lazy IF like Excel */
  function xeval(f, get) {
    const T = []; let i = 0;
    while (i < f.length) { const ch = f[i]; if (ch === ' ') { i++; continue; }
      if (ch === '"') { let j = i + 1, s = ''; while (j < f.length) { if (f[j] === '"') { if (f[j + 1] === '"') { s += '"'; j += 2; continue; } break; } s += f[j++]; } T.push({ t: 's', v: s }); i = j + 1; continue; }
      if (/[0-9.]/.test(ch)) { let j = i; while (j < f.length && /[0-9.]/.test(f[j])) j++; T.push({ t: 'n', v: +f.slice(i, j) }); i = j; continue; }
      if (/[A-Z]/.test(ch)) { let j = i; while (j < f.length && /[A-Z0-9]/.test(f[j])) j++; const w = f.slice(i, j); T.push(/^[A-Z]+\d+$/.test(w) && f[j] !== '(' ? { t: 'r', v: w } : { t: 'f', v: w }); i = j; continue; }
      const two = f.slice(i, i + 2); if (['<>', '<=', '>='].includes(two)) { T.push({ t: 'o', v: two }); i += 2; continue; } T.push({ t: 'o', v: ch }); i++; }
    let p = 0; const pk = () => T[p] || {}, eat = v => { const t = T[p]; if (v && (!t || t.v !== v)) throw new Error('expect ' + v); p++; return t; }, is = a => pk().t === 'o' && a.includes(pk().v);
    const N = v => v == null ? 0 : typeof v === 'number' ? v : typeof v === 'boolean' ? +v : (() => { throw new Error('#VALUE!'); })(), Sx = v => v == null ? '' : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(v), B = v => v === true || (typeof v === 'number' && v !== 0);
    const cmp = (a, b, op) => { if (a == null) a = typeof b === 'number' ? 0 : ''; if (b == null) b = typeof a === 'number' ? 0 : ''; const c = typeof a === typeof b ? (a < b ? -1 : a > b ? 1 : 0) : (typeof a === 'string' ? 1 : -1); return { '=': c === 0, '<>': c !== 0, '<': c < 0, '>': c > 0, '<=': c <= 0, '>=': c >= 0 }[op]; };
    const FN = { IF: a => B(a[0]()) ? a[1]() : (a[2] ? a[2]() : false), AND: a => a.every(x => B(x())), OR: a => a.some(x => B(x())), ISNUMBER: a => typeof a[0]() === 'number', INT: a => Math.floor(N(a[0]())),
      TRIM: a => Sx(a[0]()).trim().replace(/ +/g, ' '), TEXT: a => Math.round(N(a[0]())).toLocaleString('en-US'), LEFT: a => Sx(a[0]()).slice(0, a[1] ? N(a[1]()) : 1) };
    function P0() { let a = P1(); while (is(['=', '<>', '<', '>', '<=', '>='])) { const op = eat().v, b = P1(), x = a; a = () => cmp(x(), b(), op); } return a; }
    function P1() { let a = P2(); while (is(['&'])) { eat(); const b = P2(), x = a; a = () => Sx(x()) + Sx(b()); } return a; }
    function P2() { let a = P3(); while (is(['+', '-'])) { const op = eat().v, b = P3(), x = a; a = () => op === '+' ? N(x()) + N(b()) : N(x()) - N(b()); } return a; }
    function P3() { const t = eat(); if (t.t === 'n' || t.t === 's') { const v = t.v; return () => v; } if (t.t === 'r') { const r = t.v; return () => get(r); } if (t.v === '(') { const v = P0(); eat(')'); return v; }
      if (t.v === '-') { const v = P3(); return () => -N(v()); }
      if (t.t === 'f') { eat('('); const args = []; if (!is([')'])) { args.push(P0()); while (is([','])) { eat(); args.push(P0()); } } eat(')'); const F = FN[t.v]; if (!F) throw new Error('fn ' + t.v); return () => F(args); } throw new Error('tok ' + t.v); }
    const e = P0(); try { return e(); } catch (x) { return x.message; }
  }
  /* run L and M of one data row of the parsed sheet with E/G/I/K replaced */
  const runRow = (sh, r, set) => { const get = ref => { const col = ref.replace(/\d+/, ''); if (set && col in set && +ref.replace(/\D+/, '') === r) return set[col] === '' ? null : set[col]; const c = sh.cells[ref]; return c ? (c.v === '' ? null : c.v) : null; };
    const Lv = xeval(sh.cells['L' + r].f, get); const getM = ref => ref === 'L' + r ? Lv : get(ref); return { L: Lv, M: xeval(sh.cells['M' + r].f, getM) }; };
  const findRow = (sh, sku) => { for (let r = 3; r < 3000; r++) { const c = sh.cells['A' + r]; if (!c) return 0; if (String(c.v) === sku) return r; } return 0; };

  /* ---------------------------------------------------------------- smoke */
  async function smoke(tag) {
    const out = {}, before = S.errors.length;
    await login('planner'); await quota(); out.tabs = [];
    for (const tb of ['ov', 'req', 'cyc', 'ns']) { Q8A.tab(tb); global.render(); await wait(300); out.tabs.push(tb + ':' + (!!Q('#page .q8') && (Q('#page .q8').dataset.q8Page || ''))); }
    // borrow request: an MT order 5 over the free MT Quota → ขอยืม Stock from central
    await login('root'); await ready(); const M = q8Model(), stkOf = s => { try { return Math.round(+workPhysicalAvailable(s) || 0) } catch (e) { return 0 } };
    const kb = M.rows.find(k => k.c.MT && r10CenOf(k.sku) >= 10 && stkOf(k.sku) >= qpState('MT', k.sku).free + 10);
    if (kb) { const ob = mkOrder(kb.sku, Math.max(0, qpState('MT', kb.sku).free) + 5), ls = r10Lines(ob); out.borrowLines = ls.length;
      const r = ls.length ? r10Ask(ob, { src: 'central', lines: ls.map(l => ({ sku: l.sku, qty: l.short, need: l.need, free: l.free, short: l.short })), why: 'smoke' }) : { error: 'no short line' }; out.borrow = r.ok ? r.req.id : r.error; } else out.borrow = 'no SKU';
    // MT Submit locks Quota
    const ks = M.rows.find(k => k !== kb && k.c.MT && qpState('MT', k.sku).free >= 20 && stkOf(k.sku) >= 20);
    if (ks) { const om = mkOrder(ks.sku, 7), q0 = qpState('MT', ks.sku).free; cr7DraftSave(om, cr7DraftNew(om)); const r = cr7SubmitDomain(om); persist(); q8M = null; const q1 = qpState('MT', ks.sku).free;
      const held = cr7OrderHolds(om.id, true).filter(h => h.sku === ks.sku && h.state === 'locked').reduce((a, h) => a + h.qty, 0); out.submit = { id: om.id, res: r && (r.result || r.error), stage: cr7Stage(om), free: [q0, q1], held }; await ready(); }
    // approval queue (tab ขอ / อนุมัติ) opens a set read only
    await login('planner'); clean(); await ready(); const M2 = q8Model(), ka = M2.rows.find(k => k.c.MT && r20Rem(k, 'MT') >= 2 && r20Tot(k) <= k.stk);
    if (ka) { const sb = q8Add([ka.sku], { open: false }); r20SetNw(sb.plan[ka.sku], ka, 'MT', r20Rem(ka, 'MT') - 1); persist(); const r = q8Send(sb.id); out.sent = r.ok ? q8Get(sb.id).status : r.error;
      await login('director'); await quota(); Q8A.tab('req'); global.render(); await wait(350); const bt = Q(`#page [data-q8="review"][data-x="${sb.id}"]`); out.queueBtn = !!bt;
      if (bt) { bt.click(); await wait(450); out.queue = { set: !!Q('#page [data-r20-set]'), inputs: QA('#page input.r20-nw').length, row: !!Q(`#page tr.r20-srow[data-q8-sku="${ka.sku}"]`), ent: QA('#page [data-r20-ent]').length }; } }
    out.errors = S.errors.slice(before).map(e => String(e).slice(0, 160));
    return { id: tag + '-SMOKE', pass: out.tabs.every(x => /^(\w+):\1$/.test(x)) && /^REQ-/.test(out.borrow || '') && !!out.submit && out.submit.held === 7 && out.submit.free[0] - out.submit.free[1] === 7 &&
      out.sent === 'approval' && !!out.queue && out.queue.set && out.queue.inputs === 0 && out.queue.row && out.queue.ent === 1 && !out.errors.length, info: out };
  }

  /* ---------------------------------------------------------------- v1.11.20 */
  async function q20() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;
    global.R20_NO_DL = true; await login('planner'); clean(); await quota();

    // 1 · overview columns · 62002 total 3,900 · ⚠ เกิน 500 · no Other / Export · frozen SKU + name · extra columns hidden · row opens อนุมัติ · ล็อก · ใช้แล้ว · คงเหลือ
    const f1 = {}; f1.head = QA('#page [data-r20-ov] thead th').map(vis); const r62 = Q('#page [data-r20-ov] tr[data-q8-sku="62002"]');
    f1.row = vis(r62); f1.tot = r62 && +r62.querySelector('[data-r20-tot]').dataset.r20Tot; f1.vs = vis(r62 && r62.querySelector('[data-r20-vs]'));
    f1.chips = QA('#page [data-r20-chips] button').map(vis); f1.top = vis(Q('#page [data-r20-top]')); f1.oldXls = !!Q('#page [data-qm-xls-out], #page [data-qm-xls-in]');
    f1.sticky = r62 ? [getComputedStyle(r62.querySelector('td.r20-sku')).position, getComputedStyle(r62.querySelector('td.r20-nm')).position] : [];
    f1.hidden = !Q('#page [data-r20-h="q"]'); R20.cols.add('q'); global.render(); await wait(250); f1.colOn = !!Q('#page [data-r20-h="q"]'); R20.cols.delete('q'); global.render(); await wait(200);
    Q8A.exp('62002'); global.render(); await wait(250); f1.det = vis(Q('#page tr.q8-det')).slice(0, 120); Q8A.exp('62002'); global.render(); await wait(150);
    const nAll = +(/(\d[\d,]*)$/.exec(f1.chips[0] || '') || [0, 0])[1].replace(/,/g, ''), nO = +(/(\d[\d,]*)$/.exec(f1.chips[1] || '') || [0, 0])[1].replace(/,/g, ''), nK = +(/(\d[\d,]*)$/.exec(f1.chips[2] || '') || [0, 0])[1].replace(/,/g, '');
    step('Q20-1 OVERVIEW (SKU | ชื่อสินค้า | Balance Stock รวม | Quota คงเหลือ MT TT ECOM KOL & Affiliate | รวมทุก Channel | เทียบ Balance · 62002 = 3,900 · ⚠ เกิน 500 · no Other / Export · SKU + name frozen · columns ▾ hidden · row → อนุมัติ ล็อก ใช้แล้ว คงเหลือ)',
      ['SKU', 'ชื่อสินค้า', 'Balance Stock รวม', 'Quota คงเหลือ', 'รวมทุก Channel', 'เทียบ Balance', 'MT', 'TT', 'ECOM', 'KOL & Affiliate'].every(h => f1.head.some(x => x.startsWith(h))) && !f1.head.some(x => /^(Other|Export|DIRECT)$/.test(x)) &&
      f1.tot === 3900 && /⚠ เกิน 500/.test(f1.vs) && /^ทั้งหมด/.test(f1.chips[0]) && /^Quota เกิน Balance/.test(f1.chips[1]) && /^ไม่เกิน/.test(f1.chips[2]) && nAll === nO + nK &&
      /Export Template/.test(f1.top) && /Import Quota/.test(f1.top) && /สร้างการจัดสรร/.test(f1.top) && !f1.oldXls && f1.sticky.every(p => p === 'sticky') && f1.hidden && f1.colOn && /อนุมัติ/.test(f1.det) && /ล็อก/.test(f1.det) && /ใช้แล้ว/.test(f1.det), f1);

    // 2 · allocation set columns · 62002 → 1,000 / 900 / 800 / 300 = 3,000 · ✓ ไม่เกิน · เหลือส่วนกลาง 400 · ticked
    const f2 = {}; const b = await openSet(['62002']); f2.set = b && b.id; f2.head = QA('#page [data-r20-set] thead th').map(vis);
    for (const [c, v] of [['MT', '1000'], ['TT', '900'], ['ECOM', '800'], ['MARCOM/KOL', '300']]) await typeNw('62002', c, v);
    f2.tot = rowTot('62002'); f2.chk = rowChk('62002'); f2.tick = ticked('62002');
    step('Q20-2 SET-EDIT (คงเหลือ (ยกยอดมา) + ใหม่ per channel · ใหม่รวมทุก Channel · ตรวจ · 62002 = 1,000 / 900 / 800 / 300 → 3,000 · ✓ ไม่เกิน · เหลือส่วนกลาง 400 · ticked)',
      f2.head.filter(h => /^คงเหลือ/.test(h)).length === 4 && f2.head.filter(h => h === 'ใหม่').length === 4 && f2.head.some(h => /^Quota ใหม่/.test(h)) && f2.head.includes('ตรวจ') && f2.tot === 3000 && /✓ ไม่เกิน/.test(f2.chk) && /เหลือส่วนกลาง 400/.test(f2.chk) && f2.tick, f2);

    // 3 · a SKU over Balance by 60 → ⚠ เกิน 60 · no send without a reason · send with one
    const f3 = {}; await ready(); const M3 = q8Model(), k3 = M3.rows.find(k => k.sku !== '62002' && k.c.MT && k.stk > 0 && k.stk + 60 - (r20Tot(k) - r20Rem(k, 'MT')) >= 0);
    if (k3) { f3.sku = k3.sku; f3.bal = k3.stk; const mt = k3.stk + 60 - (r20Tot(k3) - r20Rem(k3, 'MT')); f3.mt = mt; q8Add([k3.sku]); global.render(); await wait(300); await typeNw(k3.sku, 'MT', String(mt));
      f3.chk = rowChk(k3.sku); f3.btn0 = Q('#page [data-q8="rbSend"]').disabled; f3.err = q8Send(b.id).error; const sel = Q(`#page [data-r20-why="${k3.sku}"]`); f3.sel = !!sel;
      if (sel) { sel.value = 'promo'; sel.dispatchEvent(new Event('change', { bubbles: true })); await wait(300); } f3.btn1 = Q('#page [data-q8="rbSend"]').disabled; Q('#page [data-q8="rbSend"]').click(); await wait(400); f3.status = q8Get(b.id).status; f3.reason = q8Get(b.id).reason; }
    step('Q20-3 OVER-REASON (total = Balance + 60 → ⚠ เกิน 60 · send blocked without a reason · with โปรโมชัน → sent to the Sales Director)',
      !!k3 && /⚠ เกิน 60/.test(f3.chk) && f3.btn0 === true && /เหตุผล|reason/.test(f3.err || '') && f3.sel && f3.btn1 === false && f3.status === 'approval' && /โปรโมชัน/.test(f3.reason || ''), f3);

    // 4 · Sales Director approves (same columns, read only) → approved = locked + used + new · left = new · untouched channel kept
    const f4 = {}; await ready(); const x0 = Object.fromEntries(R20_CH.map(c => [c, X('62002', c)])); f4.self = q8CanReview(q8Get(b.id));
    await login('director'); await quota(); Q8A.review(b.id); global.render(); await wait(400); f4.ro = { inputs: QA('#page input.r20-nw').length, ent: QA('#page [data-r20-ent]').length, why: vis(Q('#page [data-r20-whyro]')) };
    f4.ok = q8Apply(b.id); f4.okv = f4.ok.ok; await ready(); const x1 = Object.fromEntries(R20_CH.map(c => [c, X('62002', c)]));
    f4.mt = { lu: x0.MT.lu, q1: x1.MT.q, free1: x1.MT.free }; f4.tt = { lu: x0.TT.lu, q1: x1.TT.q, free1: x1.TT.free }; f4.kol = [x0['MARCOM/KOL'].q, x1['MARCOM/KOL'].q];
    step('Q20-4 APPROVE (creator cannot approve · Sales Director sees the set read only · approved after = locked + used + new: MT ' + x0.MT.lu + ' + 1,000 · left = 1,000 · KOL 300 = คงเหลือ → unchanged)',
      f4.self === false && f4.ro.inputs === 0 && f4.ro.ent >= 3 && /โปรโมชัน/.test(f4.ro.why) && f4.okv && x1.MT.q === x0.MT.lu + 1000 && x1.MT.free === 1000 && x1.TT.q === x0.TT.lu + 900 && x1.TT.free === 900 && x1.ECOM.free === 800 && f4.kol[0] === f4.kol[1], f4);

    // 5 · Export: 13 columns in order · ใหม่ blank (v1.11.21) · only yellow cells unlocked · formulas = the app's check
    await login('planner'); clean(); await quota(); const f5 = {}; const ex = r20Export({ sku: 'all' }); f5.name = ex.name; const wb = await r20ReadXlsx(await ex.blob.arrayBuffer()), sh = wb.sheets.Quota;
    f5.sheets = Object.keys(wb.sheets).map(k => k + ':' + wb.sheets[k].state); f5.head = R20_HEAD.map((h, i) => (sh.cells[r20Col(i) + '2'] || {}).v); f5.n = sh.cells.N2 ? 'N!' : '';
    const r62x = findRow(sh, '62002'); f5.row = r62x; const lock = c => (wb.xfs[(sh.cells[c + r62x] || {}).s] || {}); f5.locks = 'ABCDEFGHIJKLM'.split('').map(c => c + (lock(c).locked ? 'L' : 'u') + (lock(c).fill === 'FFFFF2CC' ? 'Y' : '')).join(' ');
    f5.blank = ['E', 'G', 'I', 'K'].every(c => (sh.cells[c + r62x] || {}).v == null); f5.skuText = typeof sh.cells['A' + r62x].v === 'string'; f5.L = sh.cells['L' + r62x].f; f5.xml = { prot: /<sheetProtection /.test(sh.xml), dv: /type="whole"/.test(sh.xml), frz: /state="frozen"/.test(sh.xml), af: /<autoFilter /.test(sh.xml), total: Object.values(sh.cells).some(c => c.v === 'รวมทั้งหมด') };
    const e0 = runRow(sh, r62x, {}), e1 = runRow(sh, r62x, { E: 1500 }), e2 = runRow(sh, r62x, { E: -1 }), e3 = runRow(sh, r62x, { E: 0 }), e4 = runRow(sh, r62x, { E: 'abc' }); f5.eval = [e0, e1, e2, e3, e4];
    let same = 0, diff = []; for (let r = 3; r < 3 + ex.n; r++) { const ev = runRow(sh, r, {}); if (ev.L === sh.cells['L' + r].v && ev.M === sh.cells['M' + r].v) same++; else if (diff.length < 3) diff.push([r, ev, sh.cells['L' + r].v, sh.cells['M' + r].v]); } f5.cached = same + '/' + ex.n; f5.diff = diff;
    const k5 = K('62002'), t5 = r20Tot(k5), c1 = r20Chk(k5, { MT: 1500 });
    step('Q20-5 EXPORT (Quota_Template_{รอบ}_{YYYYMMDD-HHmm}.xlsx · sheets Quota / คำอธิบาย / _meta hidden · A–M in C2 order · ใหม่ blank · only E G I K unlocked + yellow · protect · whole ≥ 0 · freeze · filter · รวมทั้งหมด · L / M formulas = the app check)',
      /^Quota_Template_\d{4}-\d{2}_\d{8}-\d{4}\.xlsx$/.test(f5.name) && f5.sheets.join() === 'Quota:visible,คำอธิบาย:visible,_meta:hidden' && f5.head.join('|') === R20_HEAD.join('|') && f5.head.length === 13 && !f5.n && f5.blank && f5.skuText &&
      f5.locks === 'AL BL CL DL Eu' + 'Y FL Gu' + 'Y HL Iu' + 'Y JL Ku' + 'Y LL ML' && Object.values(f5.xml).every(Boolean) && f5.L === 'IF(E' + r62x + '="",D' + r62x + ',E' + r62x + ')+IF(G' + r62x + '="",F' + r62x + ',G' + r62x + ')+IF(I' + r62x + '="",H' + r62x + ',I' + r62x + ')+IF(K' + r62x + '="",J' + r62x + ',K' + r62x + ')' &&
      e0.L === t5 && e0.M === '— ไม่เปลี่ยน' && e1.L === c1.tot && e1.M === r20Txt(c1) && /^❌ MT ติดลบ/.test(e2.M) && /MT เป็น 0/.test(e3.M) && /^❌ MT ไม่ใช่ตัวเลข/.test(e4.M) && same === ex.n, f5);

    // 6 · edit 3 SKUs in the file (✓ · ⚠ · ❌ negative) → chips → draft with 2 SKUs tagged จาก Import
    const f6 = {}; clean(); await ready(); const M6 = q8Model(), cand = M6.rows.filter(k => k.c.MT && k.stk > 0);
    const kOk = cand.find(k => r20D(k) >= 1 && r20Rem(k, 'MT') >= 1), kOv = cand.find(k => k !== kOk && k.stk + 25 - (r20Tot(k) - r20Rem(k, 'MT')) >= 0), kBad = cand.find(k => k !== kOk && k !== kOv);
    const rows6 = M6.rows.map(k => r20RowOf(k, k === kOk ? { MT: r20Rem(k, 'MT') - 1 } : k === kOv ? { MT: k.stk + 25 - (r20Tot(k) - r20Rem(k, 'MT')) } : k === kBad ? { MT: -5 } : {}));
    f6.skus = [kOk && kOk.sku, kOv && kOv.sku, kBad && kBad.sku]; await imp(r20Book(rows6, meta(), false), 'Quota_Template_q20-6.xlsx'); await wait(300);
    f6.chips = { chg: chip('chg'), ok: chip('ok'), over: chip('over'), bad: chip('bad'), data: chip('data'), same: chip('same') }; f6.head = vis(Q('#modal [data-r20-review] h2')); f6.go = (Q('#modal [data-r20-i="go"]') || {}).dataset?.r20Go;
    Q('#modal [data-r20-i="go"]').click(); await wait(450); const d6 = q8Draft(); f6.draft = d6 && { id: d6.id, ids: d6.ids.slice(), imp: d6.ids.every(s => d6.plan[s].imp && d6.plan[s].on) }; f6.tags = QA('#page [data-r20-imp]').length; f6.page = !!Q('#page [data-r20-set]');
    step('Q20-6 IMPORT (3 SKUs edited: ✓ 1 · ⚠ 1 · ❌ ติดลบ 1 → chips เปลี่ยน 3 · ✓ 1 · ⚠ 1 · ❌ 1 · ไม่เปลี่ยน rest → นำเข้าเป็นชุดร่าง (2 SKU) → the set opens · both ticked + จาก Import)',
      f6.chips.chg === 3 && f6.chips.ok === 1 && f6.chips.over === 1 && f6.chips.bad === 1 && f6.chips.same === rows6.length - 3 && /ตรวจก่อนนำเข้า/.test(f6.head) && /Export โดย/.test(f6.head) && f6.go === '2' &&
      !!f6.draft && f6.draft.ids.length === 2 && f6.draft.ids.includes(kOk.sku) && f6.draft.ids.includes(kOv.sku) && f6.draft.imp && f6.tags === 2 && f6.page, f6);

    // 7 · export → an MT order locks 50 → import with TT edited (MT as in the file) → MT = today's คงเหลือ (no +50 back) · ข้อมูลเปลี่ยน
    const f7 = {}; clean(); await ready(); const M7 = q8Model(), k7 = M7.rows.find(k => k.sku !== '62002' && k.c.MT && k.c.TT && r20Rem(k, 'MT') >= 80 && r20Rem(k, 'TT') >= 10 && k.stk >= 60);
    if (k7) { f7.sku = k7.sku; const rows7 = M7.rows.filter(k => k === k7).map(k => r20RowOf(k, {})), m7 = meta(); f7.mt0 = rows7[0].rem.MT;
      await login('root'); f7.lock = await lockMT(k7.sku, 50); await login('planner'); clean(); await quota();
      rows7[0].nw = { MT: rows7[0].rem.MT, TT: rows7[0].rem.TT - 10 };   // v1.11.20 file: ใหม่ came filled with คงเหลือ · only TT was edited
      await imp(r20Book(rows7, m7, false), 'Quota_Template_q20-7.xlsx'); await wait(300); const ir = R20.imp && R20.imp.rows[0]; f7.use = ir && ir.c && ir.c.use; f7.mtNow = r20Rem(K(k7.sku), 'MT'); f7.chg = ir && ir.chg; f7.tip = ir && ir.tip;
      f7.tag = vis(Q(`#modal tr[data-r20-irow="${k7.sku}"] [data-r20-chg]`)); f7.title = (Q(`#modal tr[data-r20-irow="${k7.sku}"] [data-r20-chg]`) || {}).title; closeModal(); R20.imp = null; }
    step('Q20-7 DATA-CHANGED (export → MT order locks 50 → import with only TT edited → MT = today\'s คงเหลือ (' + (f7.mt0 || '?') + ' − 50) · tag ข้อมูลเปลี่ยน · tooltip ตอน Export → ตอนนี้)',
      !!k7 && f7.lock.ok && f7.use && f7.use.MT === f7.mt0 - 50 && f7.mtNow === f7.mt0 - 50 && f7.chg && /ข้อมูลเปลี่ยน/.test(f7.tag) && /ตอน Export → ตอนนี้/.test(f7.title || '') && new RegExp('MT ' + n(f7.mt0) + ' → ' + n(f7.mt0 - 50)).test(f7.tip || ''), f7);

    // 8 · a file with a deleted column / old version / closed cycle → stops with a clear reason · no draft
    const f8 = {}; clean(); await ready(); const base = r20Book((await rowsNow(['62002'])).map(r => Object.assign(r, { nw: { MT: r.rem.MT - 1 } })), meta(), false), d0 = drafts(), cur = cr7CurMonth(), prev = cr7MonthAdd(cur, -1);
    const vars = { col: await patch(base, (nm, x) => nm === 'xl/worksheets/sheet1.xml' ? x.replace(/<c r="G\d+"[^>]*\/>|<c r="G\d+"[^>]*>.*?<\/c>/g, '') : x),
      old: await patch(base, (nm, x) => nm === 'xl/worksheets/sheet3.xml' ? x.replace('quota-v3', 'quota-v2') : x), closed: await patch(base, (nm, x) => nm === 'xl/worksheets/sheet3.xml' ? x.replace('>' + cur + '<', '>' + prev + '<') : x) };
    f8.msg = {}; for (const [kk, bl] of Object.entries(vars)) { const r = await imp(bl, 'bad-' + kk + '.xlsx'); await wait(200); f8.msg[kk] = [r.code, vis(Q('#modal [data-r20-stopmsg]'))]; closeModal(); }
    f8.drafts = [d0, drafts()];
    step('Q20-8 FILE-CHECKS (deleted column → คอลัมน์ไม่ครบหรือถูกย้าย · old version → ไฟล์รุ่นเก่า กรุณา Export Template ใหม่ · closed cycle → รอบ … ปิดแล้ว · no draft created)',
      f8.msg.col[0] === 'cols' && /คอลัมน์ไม่ครบหรือถูกย้าย/.test(f8.msg.col[1]) && f8.msg.old[0] === 'old' && /ไฟล์รุ่นเก่า กรุณา Export Template ใหม่/.test(f8.msg.old[1]) && f8.msg.closed[0] === 'closed' && /ปิดแล้ว/.test(f8.msg.closed[1]) && f8.drafts[0] === f8.drafts[1], f8);

    // 9 · an existing draft: รวม (merge) and แทนที่ (replace)
    const f9 = {}; clean(); await ready(); const M9 = q8Model(), c9 = M9.rows.filter(k => k.c.MT && r20Rem(k, 'MT') >= 5 && r20D(k) >= 5).slice(0, 3);
    if (c9.length === 3) { const [kx, ky, kz] = c9; f9.skus = c9.map(k => k.sku); const bd = q8Add([kx.sku, kz.sku], { open: false }); r20SetNw(bd.plan[kx.sku], kx, 'MT', r20Rem(kx, 'MT') - 1); r20SetNw(bd.plan[kz.sku], kz, 'MT', r20Rem(kz, 'MT') - 2); persist();
      const file = r20Book((await rowsNow([kx.sku, ky.sku])).map(r => Object.assign(r, { nw: { MT: r.rem.MT - 3 } })), meta(), false);
      await imp(file, 'merge.xlsx'); await wait(250); f9.choice = !!Q('#modal [data-r20-mode]'); Q('#modal [data-r20-i="go"]').click(); await wait(350); let d = q8Draft(); f9.merge = { id: d.id, ids: d.ids.slice().sort(), x: d.plan[kx.sku].nw.MT, wantX: r20Rem(K(kx.sku), 'MT') - 3 };
      await imp(file, 'replace.xlsx'); await wait(250); const rr = Q('#modal input[name="r20mode"][value="replace"]'); rr.checked = true; rr.dispatchEvent(new Event('change', { bubbles: true })); Q('#modal [data-r20-i="go"]').click(); await wait(350); d = q8Draft(); f9.replace = { id: d.id, ids: d.ids.slice().sort() }; }
    step('Q20-9 EXISTING-DRAFT (รวมเข้าชุดเดิม: SKU ซ้ำใช้ค่าจากไฟล์ + เดิมคงอยู่ · แทนที่: เหลือเฉพาะ SKU จากไฟล์ · same set)',
      c9.length === 3 && f9.choice && f9.merge.ids.join() === [c9[0].sku, c9[1].sku, c9[2].sku].sort().join() && f9.merge.x === f9.merge.wantX && f9.replace.ids.join() === [c9[0].sku, c9[1].sku].sort().join() && f9.replace.id === f9.merge.id, f9);

    // 10 · Sales Manager TT imports a file that also edits MT → MT skipped with a warning · TT goes into the draft
    const f10 = {}; for (const p of (typeof fuProfiles !== 'undefined' ? fuProfiles : []).filter(p => p.role === 'manager')) { await login('manager', p.id); if (r4Grp() === 'TT') { f10.mgr = p.id; break; } }
    if (f10.mgr) { clean(); await ready(); const k10 = K('62002'); f10.has = !!k10; if (k10) { const rows10 = [r20RowOf(k10, { MT: r20Rem(k10, 'MT') - 100, TT: r20Rem(k10, 'TT') - 50 })];
      await imp(r20Book(rows10, meta(), false), 'mgr.xlsx'); await wait(300); f10.warn = vis(Q('#modal [data-r20-skipwarn]')); f10.tag = vis(Q('#modal [data-r20-skip]')); Q('#modal [data-r20-i="go"]') && Q('#modal [data-r20-i="go"]').click(); await wait(350);
      const d = q8Draft(); f10.draft = d && { by: d.by, nw: d.plan['62002'] && d.plan['62002'].nw }; f10.ed = r20MyEd(); } }
    step('Q20-10 MANAGER (Sales Manager TT: MT in the file skipped with a warning · TT goes into the draft)',
      !!f10.mgr && /ข้าม MT/.test(f10.warn || '') && /ข้าม MT/.test(f10.tag || '') && !!f10.draft && f10.draft.nw && Object.keys(f10.draft.nw).join() === 'TT' && f10.ed.join() === 'TT', f10);

    res.push(await smoke('Q20'));
    const errs = S.errors.slice(before); if (errs.length) res.push({ id: 'Q20-CONSOLE', pass: false, info: errs.slice(0, 5) });
    global.R20_NO_DL = false; return res;
  }

  /* ---------------------------------------------------------------- v1.11.21 · blank = keep */
  async function q21b() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;
    global.R20_NO_DL = true; await login('planner'); clean(); db.r20seed = 0; r20Seed(); persist(); await quota();

    // 1 · add 62002 → ใหม่ blank × 4 · placeholder = old · total 3,900 · — ไม่เปลี่ยน
    const f1 = {}; const b = await openSet(['62002']); const ins = QA('#page input[data-r20-nw="62002"]'); f1.vals = ins.map(i => i.value); f1.ph = ins.map(i => i.placeholder); f1.tot = rowTot('62002'); f1.chk = rowChk('62002'); f1.tick = ticked('62002');
    step('Q21-1 BLANK (เพิ่ม 62002 → ช่อง ใหม่ ว่างทั้ง 4 · placeholder = 1,784 / 963 / 853 / 300 · รวม 3,900 · — ไม่เปลี่ยน · not ticked)',
      f1.vals.length === 4 && f1.vals.every(v => v === '') && f1.ph.join('|') === '1,784|963|853|300' && f1.tot === 3900 && /— ไม่เปลี่ยน/.test(f1.chk) && !f1.tick, f1);

    // 2 · MT 1,000 → 3,116 · ✓ ไม่เกิน · clear → 3,900 · — ไม่เปลี่ยน · unticked
    const f2 = {}; await typeNw('62002', 'MT', '1000'); f2.tot = rowTot('62002'); f2.chk = rowChk('62002'); f2.tick = ticked('62002'); f2.bold = getComputedStyle(Q('#page input[data-r20-nw="62002"][data-c="MT"]')).fontWeight;
    await typeNw('62002', 'MT', ''); f2.tot2 = rowTot('62002'); f2.chk2 = rowChk('62002'); f2.tick2 = ticked('62002');
    step('Q21-2 ONE-CHANNEL (กรอก MT 1,000 → รวม 3,116 · ✓ ไม่เกิน · ticked · bold · ลบออก → 3,900 · — ไม่เปลี่ยน · not ticked)',
      f2.tot === 3116 && /✓ ไม่เกิน/.test(f2.chk) && f2.tick && +f2.bold >= 600 && f2.tot2 === 3900 && /— ไม่เปลี่ยน/.test(f2.chk2) && !f2.tick2, f2);

    // 3 · MT 1,000 + TT 0 → 2,153 · TT เป็น 0 · sendable
    const f3 = {}; await typeNw('62002', 'MT', '1000'); await typeNw('62002', 'TT', '0'); f3.tot = rowTot('62002'); f3.chk = rowChk('62002'); const z = Q('#page tr.r20-srow[data-q8-sku="62002"] [data-r10-st="zero"]'); f3.tip = z && z.title; f3.send = Q('#page [data-q8="rbSend"]').disabled;
    step('Q21-3 ZERO (MT 1,000 + TT 0 → รวม 2,153 · ✓ ไม่เกิน + TT เป็น 0 (tooltip: Submit ออเดอร์ไม่ได้) · ส่งขออนุมัติได้)',
      f3.tot === 2153 && /✓ ไม่เกิน/.test(f3.chk) && /TT เป็น 0/.test(f3.chk) && /Submit ออเดอร์ไม่ได้/.test(f3.tip || '') && f3.send === false, f3);
    await typeNw('62002', 'TT', '');   // back to "MT only" for 4

    // 5 · Export → yellow cells blank · MT 1,000 in Excel → L = 3,116 · M = ✓ ไม่เกิน
    const f5 = {}; await ready(); const ex = r20Export({ sku: 'all' }), wb = await r20ReadXlsx(await ex.blob.arrayBuffer()), sh = wb.sheets.Quota, r5 = findRow(sh, '62002'); f5.blank = ['E', 'G', 'I', 'K'].every(c => (sh.cells[c + r5] || {}).v == null);
    f5.L0 = sh.cells['L' + r5].v; f5.e = runRow(sh, r5, { E: 1000 }); f5.info = vis({ innerText: Object.values(wb.sheets['คำอธิบาย'].cells).map(c => c.v).join(' ') }).includes('เว้นว่าง = ใช้ Quota เดิม · อยากให้เป็น 0 ต้องพิมพ์ 0');
    step('Q21-5 EXPORT-BLANK (ช่องเหลือง E G I K ว่าง · L = IF(E="",D,E)+… · กรอก MT 1,000 → L = 3,116 · M = ✓ ไม่เกิน · คำอธิบาย: เว้นว่าง = ใช้ Quota เดิม)',
      f5.blank && f5.L0 === 3900 && f5.e.L === 3116 && f5.e.M === '✓ ไม่เกิน' && f5.info, f5);

    // 6 · import the file of 5 (MT 1,000) → draft has 1 SKU · TT / ECOM / KOL blank · no channel became 0
    const f6 = {}; await ready(); const rows6 = [r20RowOf(K('62002'), { MT: 1000 })]; await imp(r20Book(rows6, meta(), false), 'Quota_Template_q21-6.xlsx'); await wait(300);
    const rr = Q('#modal input[name="r20mode"][value="replace"]'); if (rr) { rr.checked = true; rr.dispatchEvent(new Event('change', { bubbles: true })); } f6.dim = QA('#modal tr[data-r20-irow="62002"] [data-r20-c] .r20-dim').length; Q('#modal [data-r20-i="go"]').click(); await wait(350);
    const d6 = q8Draft(); f6.ids = d6 && d6.ids.slice(); f6.nw = d6 && d6.plan['62002'].nw; f6.v = d6 && d6.plan['62002'].v; f6.inputs = QA('#page input[data-r20-nw="62002"]').map(i => i.dataset.c + '=' + i.value);
    step('Q21-6 IMPORT-BLANK (นำเข้าไฟล์ข้อ 5 → ชุดร่าง 1 SKU · TT / ECOM / KOL & Affiliate ว่าง (สีจางในหน้าตรวจ) · ไม่มี Channel ใดกลายเป็น 0)',
      f6.dim === 3 && f6.ids && f6.ids.length === 1 && Object.keys(f6.nw).join() === 'MT' && f6.nw.MT === 1000 && Object.keys(f6.v).join() === 'MT' && f6.inputs.join('|') === 'MT=1,000|TT=|ECOM=|MARCOM/KOL=', f6);

    // 4 · approve the "MT only" set → TT / ECOM / KOL approved unchanged
    const f4 = {}; await ready(); const s4 = q8Draft(); const x0 = Object.fromEntries(R20_CH.map(c => [c, X('62002', c)])); global.render(); await wait(200); Q('#page [data-q8="rbSend"]').click(); await wait(350); f4.st = q8Get(s4.id).status;
    await login('director'); await quota(); Q8A.review(s4.id); global.render(); await wait(350); f4.dim = QA('#page tr.r20-srow[data-q8-sku="62002"] [data-r20-blank]').length; f4.ok = q8Apply(s4.id).ok; await ready(); const x1 = Object.fromEntries(R20_CH.map(c => [c, X('62002', c)]));
    f4.q = R20_CH.map(c => c + ' ' + x0[c].q + '→' + x1[c].q).join(' · ');
    step('Q21-4 APPROVE-MT-ONLY (อนุมัติชุดที่กรอกแค่ MT → MT = ล็อก + ใช้แล้ว + 1,000 · TT / ECOM / KOL & Affiliate อนุมัติเท่าเดิม · ผู้อนุมัติเห็นช่องว่างเป็นยอดเดิมสีจาง)',
      f4.st === 'approval' && f4.dim === 3 && f4.ok && x1.MT.q === x0.MT.lu + 1000 && ['TT', 'ECOM', 'MARCOM/KOL'].every(c => x1[c].q === x0[c].q), f4);

    // 7 · export → MT order locks 50 → import with only TT → MT = today's คงเหลือ (no +50)
    const f7 = {}; await login('planner'); clean(); await ready(); const M7 = q8Model(), k7 = M7.rows.find(k => k.sku !== '62002' && k.c.MT && k.c.TT && r20Rem(k, 'MT') >= 80 && r20Rem(k, 'TT') >= 10 && k.stk >= 60);
    if (k7) { f7.sku = k7.sku; const rows7 = [r20RowOf(k7, {})], m7 = meta(); f7.mt0 = rows7[0].rem.MT; await login('root'); f7.lock = await lockMT(k7.sku, 50); await login('planner'); clean(); await quota();
      rows7[0].nw = { TT: rows7[0].rem.TT - 10 }; await imp(r20Book(rows7, m7, false), 'Quota_Template_q21-7.xlsx'); await wait(300); const ir = R20.imp && R20.imp.rows[0]; f7.use = ir && ir.c && ir.c.use; f7.chg = ir && ir.chg; f7.nw = ir && ir.nw; closeModal(); R20.imp = null; }
    step('Q21-7 LOCK-BETWEEN (Export → ล็อกออเดอร์ MT 50 → Import กรอกแค่ TT → MT ใช้คงเหลือปัจจุบัน (' + (f7.mt0 || '?') + ' − 50) ไม่เพิ่มกลับ · ข้อมูลเปลี่ยน)',
      !!k7 && f7.lock.ok && f7.use && f7.use.MT === f7.mt0 - 50 && f7.chg && Object.keys(f7.nw || {}).join() === 'TT', f7);

    // smoke + a file exported by v1.11.20 (ใหม่ filled with คงเหลือ) still imports: untouched = ไม่เปลี่ยน
    const sm = await smoke('Q21'); await login('planner'); clean(); await ready(); const M8 = q8Model(), ks = M8.rows.slice(0, 6);
    const old = ks.map((k, i) => r20RowOf(k, i === 0 && r20Rem(k, 'MT') > 0 ? Object.fromEntries(R20_CH.map(c => [c, c === 'MT' ? r20Rem(k, c) - 1 : r20Rem(k, c)])) : Object.fromEntries(R20_CH.map(c => [c, r20Rem(k, c)]))));
    await imp(r20Book(old, meta(), false), 'Quota_Template_v1120.xlsx'); await wait(250); sm.info.v1120 = { chg: chip('chg'), same: chip('same') }; closeModal(); R20.imp = null;
    sm.pass = sm.pass && sm.info.v1120.chg === 1 && sm.info.v1120.same === ks.length - 1; res.push(sm);
    const errs = S.errors.slice(before); if (errs.length) res.push({ id: 'Q21-CONSOLE', pass: false, info: errs.slice(0, 5) });
    global.R20_NO_DL = false; return res;
  }

  Object.assign(S, { q20, q21b, q20xeval: xeval });
})(window);
