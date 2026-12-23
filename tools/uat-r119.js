/* tools/uat-r119.js — T0 suite of v1.11.10 (CR "Online ข้อยกเว้น · ชื่อ Tester · จัดการ Stock เป็น Phase 2 · ชุดจัดสรร Quota: สถานะแทน ผิดเงื่อนไข + ส่งทั้งชุด ·
   ขอยืม Stock จากส่วนกลาง / ช่องทางอื่น"). Loaded by tools/uat-run.js after tools/uat-panel2.js; adds SupUAT.r119(). Integrated fixture · 1440 · the 18 checks + smoke.
   The counting checks (2 · 5) run first on the untouched seed; the Quota set checks (6–10) run as Root Admin (sender) and Sales Director (approver);
   the borrow checks (11–18) use the seed 61002 order, then own MT orders. */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const login = (r, u) => S.login(r, u), Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
  const vis = el => el ? (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim() : '';
  const clk = async (el, ms) => { if (typeof el === 'string') el = Q(el); if (!el) return false; el.click(); await wait(ms || 300); return true; };
  const go = async v => { if (typeof cr6DwClose === 'function') cr6DwClose(); global.navigate(v); global.render(); await wait(350); };
  const seed = (st, f) => (db.orders || []).filter(o => o.sample && r7pInP(o) && cr7Stage(o) === st && (!f || f(o)));
  const open = async id => { r7pOpen(id); await wait(450); };
  const cur = () => ((Q('#cr6Drawer [data-r7p]') || { dataset: {} }).dataset.r7p) || '';
  const setNum = async (sel, v) => { const i = Q(sel); if (!i) return false; i.value = String(v); i.dispatchEvent(new Event('change', { bubbles: true })); await wait(250); return true; };
  const held = (o, sku) => r7pHeld(o, sku, ['locked']);
  const eq = (ch, sku) => { const q = qpState(ch, sku); return q.approved === q.free + q.locked + q.used + q.reserved; };
  const closeModal = () => { const m = document.getElementById('modal'); if (m && m.open) m.close(); };
  /** an own MT order (Stage 1, draft saved) that is short on Quota by `short` for a SKU with stock, optionally with `ttMin` free in TT */
  function makeShort(short, ttMin) {
    for (const p of db.partners.filter(p => p.type === 'MT' && !cr7IsDirect(p) && visiblePartner(p)))
      for (const m of (db.productMaster || []).filter(m => m.active !== false && cr7ListPrice(m.sku) > 0)) {
        const fr = qpFreeOf(p.id, m.sku); if (!(fr > 0) || fr > 400) continue;
        if (cr7Atp(m.sku, null) < fr + short + 20 || (ttMin && qpState('TT', m.sku).free < ttMin) || r10CenOf(m.sku) < short + 2) continue;
        const pr = typeof jeRefPrice === 'function' ? jeRefPrice(m.sku, p) : cr7ListPrice(m.sku);
        const o = cr7NewOrder(p.id, [{ sku: m.sku, qty: fr + short, price: pr }], { address: 'UAT 119 ถนนทดสอบ กรุงเทพฯ 10110', phone: '02-000-0119' });
        cr7DraftSave(o, cr7DraftNew(o)); const ls = r10Lines(o); if (ls.length && ls[0].short === short) return o;
        db.orders = db.orders.filter(x => x !== o);
      }
    return null;
  }
  async function askVia(o, src, from) { // the dialog: pick the source, a reason, send
    await open(o.id); const b = Q(`#cr6Drawer [data-r10-ask^="${o.id}|"]`); if (!b) return { ok: false, why: 'no ① button' };
    await clk(b, 400); const f = Q('#opsForm'); if (!f) return { ok: false, why: 'no dialog' };
    const r = f.querySelector(`input[name="src"][value="${src}"]`); if (!r || r.disabled) return { ok: false, why: 'source off' };
    r.checked = true; if (from) { f.elements.from.value = from; } f.dispatchEvent(new Event('change', { bubbles: true })); await wait(100);
    f.elements.why.value = f.elements.why.options[1].value; f.querySelector('button[type="submit"]').click(); await wait(400);
    return { ok: !!r10Of(o), req: (r10Of(o) || {}).id, err: vis(f.querySelector('#opsError')) };
  }

  async function r119() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;
    await login('root'); global.SHIP_NO_PRINT = true;
    if (typeof r7pOff === 'function' && r7pOff()) smpRebuild();

    // 2 · รออนุมัติเอกสาร: 10 · no Online / consignment Case 1 there · every Online exception reason in the seed · the Online queue tab has เหตุผล
    await go('orders'); const f2 = {};
    const tabN = k => { const b = Q(`[data-cr4-tab="${k}"] b`); return b ? +vis(b).replace(/,/g, '') : -1; };
    f2.s3 = tabN('s3'); f2.s3bad = seed(3).filter(o => r10Skip3(o)).map(o => o.id);
    f2.reasons = [...new Set((db.orders || []).filter(o => o.sample && o.cr7Exception).flatMap(o => o.cr7Exception.reasons.map(k => t('cr7G6_' + k))))];
    await go('reviewQueue'); const ot = Q('[data-r6i-tab="online"]'); if (ot) await clk(ot, 400);
    f2.why = !!Q('#page th[data-r10-why]'); f2.whyCells = QA('#page td[data-r10-whyc]').map(vis);
    step('R119-2 STAGE3 (แท็บ รออนุมัติเอกสาร = 10 · ไม่มี Online / ฝากขาย Case 1 · seed มีเหตุผลข้อยกเว้นครบ 5 แบบ · แท็บ ข้อยกเว้น Online มีคอลัมน์ เหตุผล)',
      f2.s3 === 10 && !f2.s3bad.length && ['ที่อยู่ไม่ครบ', 'ราคาไม่ตรง Platform', 'SKU จับคู่ไม่ได้', 'ยอดเกินเกณฑ์', 'Quota ECOM ไม่พอ'].every(x => f2.reasons.includes(x)) && f2.why && f2.whyCells.length > 0, f2);

    // 5 · จัดการ Stock: Phase 2 tag · under จัดการ Quota · the page opens with the tag · Home งานของฉัน counts no stock item
    await go('home'); const f5 = {}, nb = Q('nav button[data-view="sqStock"]');
    f5.tag = !!(nb && nb.querySelector('[data-ph2]')); f5.prev = nb && nb.previousElementSibling ? nb.previousElementSibling.dataset.view : '';
    f5.homeStock = QA('#page .hm-witem').filter(b => /sqStock|sqsCons|supStock|stockoverview/.test(b.outerHTML)).length;
    await go('sqStock'); f5.view = view; f5.title = !!Q('[data-r10-ph2]'); f5.tip = (Q('[data-r10-ph2]') || {}).title || '';
    step('R119-5 STOCK-PH2 (เมนู จัดการ Stock มีป้าย Phase 2 · อยู่ใต้ จัดการ Quota · เปิดหน้าได้ + ป้าย Phase 2 ที่หัว · งานของฉัน ไม่นับงาน Stock)',
      f5.tag && f5.prev === 'allocation' && f5.view === 'sqStock' && f5.title && /รอบขึ้นระบบแรก/.test(f5.tip) && f5.homeStock === 0, f5);

    // 1 · Online Stage 2 exception: flag + highlight · button ตรวจแล้ว · สร้าง SO + its line · role in line 2 · Stage 3 ข้าม · click → Stage 4 with SO
    const f1 = {}, on = seed(2, o => r10Online(o) && r10Exc(o).length && cr7SubmitOk(o))[0];
    if (on) { f1.id = on.id; await go('orders'); await open(on.id); f1.flag = vis(Q('#cr6Drawer [data-r10-exc]')); f1.hl = QA('#cr6Drawer [data-r10-hl]').length;
      f1.main = vis(Q('#cr6Drawer [data-r7p-main]')); f1.desc = vis(Q('#cr6Drawer [data-r8p-desc]')); f1.l2 = vis(Q('#cr6Drawer [data-r8p-l2]')); f1.skip = vis(Q('#cr6Drawer [data-r10-skip]'));
      await clk('#cr6Drawer [data-r7p-main]', 900); f1.stage = cr7Stage(on); f1.so = ((orderDoc(on) || {}).so) || ((orderDoc(on) || {}).no) || ''; f1.skip4 = vis(Q('#cr6Drawer [data-r10-skip]')); }
    step('R119-1 ONLINE (Stage 2 ข้อยกเว้น: ⚑ ข้อยกเว้น + ไฮไลต์ · ปุ่ม ตรวจแล้ว · สร้าง SO + คำอธิบาย · บรรทัด 2 มี Admin ECOM · Stage 3 = ข้าม · กดแล้ว → Stage 4 มี SO)',
      !!on && /^⚑ ข้อยกเว้น: /.test(f1.flag) && f1.hl > 0 && f1.main === 'ตรวจแล้ว · สร้าง SO' && /Invoice บัญชีออกภายหลังเป็นชุด/.test(f1.desc) && /Admin ECOM/.test(f1.l2) && /ข้าม/.test(f1.skip)
      && f1.stage === 4 && !!f1.so && /ข้าม/.test(f1.skip4), f1);
    if (typeof cr6DwClose === 'function') cr6DwClose();

    // 3 · Tester (Case 2): "(Tester)" once in the panel, the full page and the document / Export model · head มูลค่าเอกสาร ฿… · ไม่ใช่ยอดขาย · VAT label = the lines' rate
    const f3 = {}, ns = seed(2, o => cr7Kind(o) === 'nonsale' && r10Case2(o))[0] || seed(3, o => cr7Kind(o) === 'nonsale' && r10Case2(o))[0];
    const once = s => (String(s).match(/\(Tester\)/g) || []).length === 1 && !/\[Tester\]/.test(s);
    if (ns) { f3.id = ns.id; await go('orders'); await open(ns.id); f3.row = vis(Q('#cr6Drawer tr[data-r7p-row] td.r7p-csku small')); f3.head = vis(Q('#cr6Drawer [data-r7p-head]'));
      f3.docval = vis(Q('#cr6Drawer [data-r10-docval]')); f3.notsale = !!Q('#cr6Drawer [data-r10-notsale]'); f3.flow = vis(Q('#cr6Drawer [data-r7p-flow]'));
      let M = {}; try { M = jdModel(ns) } catch (e) { } f3.net = M.net; f3.export = ((M.lines || [])[0] || {}).name || '';
      R7P.mode[ns.id] = 'doc'; r7pRefresh(ns.id); await wait(400); f3.docName = vis(Q('#cr6Drawer tr[data-r7p-dl] td.r7p-ditem span')); f3.vat = (Q('#cr6Drawer [data-r10-vat]') || { dataset: {} }).dataset.r10Vat;
      f3.lineVat = [...new Set((M.lines || []).map(l => String(+l.vat || 0)))]; R7P.mode[ns.id] = 'order';
      cr6DwClose(); await wait(100); openOrderWorkspace(ns.id); await wait(450); f3.full = vis(Q('#cr6Drawer tr[data-r7p-row] td.r7p-csku small')); if (typeof r8pToList === 'function') r8pToList(); await wait(150); }
    step('R119-3 TESTER (ชื่อ "… (Tester)" ครั้งเดียว ในแผง · หน้าเต็ม · เอกสาร / Export · หัว มูลค่าเอกสาร ฿… + ไม่ใช่ยอดขาย · Flow ไม่คิดเงิน · Tester · ป้าย VAT ตรงอัตราในบรรทัด)',
      !!ns && once(f3.row) && once(f3.full) && once(f3.export) && once(f3.docName) && f3.docval === 'มูลค่าเอกสาร ฿' + r7pM(f3.net) && f3.notsale && /^ไม่คิดเงิน · (Tester|KOL)$/.test(f3.flow)
      && f3.lineVat.length === 1 && f3.vat === f3.lineVat[0], f3);

    // 4 · document view (MT, Stage 4): code = SKU link · no ERP-SKU- · Quota tag on its own line, clear of the unit · no "ไม่ขาย" flow chip anywhere
    const f4 = {}, mt4 = seed(4, o => cr7Kind(o) === 'mt-outright')[0];
    if (mt4) { await go('orders'); await open(mt4.id); R7P.mode[mt4.id] = 'doc'; r7pRefresh(mt4.id); await wait(450);
      const tr = Q('#cr6Drawer tr[data-r7p-dl]'), code = tr && tr.children[1].querySelector('[data-sku360]'), tag = tr && tr.querySelector('[data-r8p-qt]'), nm = tr && tr.querySelector('td.r7p-ditem > span'), unit = tr && tr.children[3].querySelector('small');
      f4.code = code ? vis(code) : ''; f4.sku = (getOrderLines(mt4)[0] || {}).sku; f4.erp = /ERP-SKU-/.test(vis(Q('#cr6Drawer [data-r7p-doc]')));
      if (tag && nm && unit) { const a = tag.getBoundingClientRect(), b = nm.getBoundingClientRect(), c = unit.getBoundingClientRect(); f4.below = a.top >= b.bottom - 1; f4.clear = a.right <= c.left || a.left >= c.right || a.bottom <= c.top || a.top >= c.bottom; }
      R7P.mode[mt4.id] = 'order'; cr6DwClose(); }
    await go('orders'); f4.ns = QA('#page, #cr6Drawer').some(el => /ไม่ขาย \(Tester/.test(vis(el)));
    step('R119-4 DOC-VIEW (มุมมองเอกสาร: รหัส = ลิงก์ SKU · ไม่มี ERP-SKU- · ป้าย Quota ขึ้นบรรทัดใหม่ใต้ชื่อ ไม่ทับหน่วย · ไม่มีชิป ไม่ขาย)',
      !!mt4 && f4.code === f4.sku && !f4.erp && f4.below && f4.clear && !f4.ns, f4);

    // 6 · Quota page: grouping ไม่จัดกลุ่ม · column ของพร้อมขาย · no "Actual" (overview + set)
    const f6 = {}; await login('root'); await go('allocation'); f6.gb = Q8.gb; f6.gbOn = vis(Q('.q8 [data-q8="gb"].on, .q8 [data-q8="gb"][aria-pressed="true"]'));
    f6.actual = /Actual/.test(vis(Q('#page'))); f6.col = QA('#page th').some(th => /ของพร้อมขาย/.test(vis(th)));
    // 62002 when it is above stock (3,900 vs 3,400 at the 10 Dec clock), otherwise the first SKU above stock that can be cut to ≤ stock without going below locked + used
    const M0 = q8Model(), fits = k => q8Cs(k).length && q8Base(k) > k.stk && q8Cs(k).reduce((a, x) => a + q8Min(x), 0) <= k.stk && q8Cs(k).every(x => x.q >= q8Min(x));
    const k62 = M0.by.get('62002') && fits(M0.by.get('62002')) ? M0.by.get('62002') : M0.rows.filter(fits)[0];
    const d0 = q8Draft(); if (d0) { const i = cr7Batches().indexOf(d0); if (i >= 0) cr7Batches().splice(i, 1); }
    q8Add([k62.sku], { exp: k62.sku }); await wait(300); f6.setActual = /\bActual\b/.test(vis(Q('#page'))); f6.setCol = !!Q('#page th[data-r10-avail]'); f6.mode = !!Q('#page [data-q8="rbPm"]');
    step('R119-6 QUOTA-PAGE (เปิดมา ไม่จัดกลุ่ม · คอลัมน์ ของพร้อมขาย · ไม่มีคำว่า Actual · ชุดจัดสรรไม่มีสวิตช์ ยอดเดิม / +ส่วนกลาง)',
      f6.gb === 'none' && f6.col && !f6.actual && !f6.setActual && f6.setCol && !f6.mode, f6);

    // 7 · 62002 (or the first SKU above stock): 3,900 → 3,000 style cut ≤ stock → tags ✓ + คืนส่วนกลาง · ticked · sendable · no "ผลรวมต้องเท่ายอดเดิม"
    const f7 = { sku: k62.sku, base: q8Base(k62), stk: k62.stk }; const cs = q8Cs(k62), tgt = k62.stk;
    let left = f7.base - tgt; const nv = {}; cs.slice().sort((a, b) => (b.q - q8Min(b)) - (a.q - q8Min(a))).forEach(x => { const c = Math.max(0, Math.min(left, x.q - q8Min(x))); nv[x.ch] = x.q - c; left -= c; });
    if (k62.sku === '62002' && f7.base === 3900 && k62.c.MT && k62.c.TT && k62.c.ECOM) { nv.MT = k62.c.MT.q - 784; nv.TT = k62.c.TT.q - 63; nv.ECOM = k62.c.ECOM.q - 53; if (k62.c['MARCOM/KOL']) nv['MARCOM/KOL'] = k62.c['MARCOM/KOL'].q; }
    for (const x of cs) { if (nv[x.ch] !== x.q) await setNum(`#q8nv-${CSS.escape(k62.sku)}-${CSS.escape(x.ch)}`, nv[x.ch]); }
    const row7 = Q(`#page tr[data-q8-sku="${k62.sku}"]`); f7.on = row7 && row7.dataset.r10On; f7.st = row7 && row7.dataset.r10St; f7.tags = vis(row7 && row7.querySelector('[data-r10-tags]'));
    f7.sum = vis(Q('#page [data-r10-sum]')); f7.pool = vis(Q('#page [data-r10-net="POOL"] b')); f7.send = Q('#page [data-q8="rbSend"]'); f7.dis = f7.send ? f7.send.disabled : null; f7.sendT = vis(f7.send); delete f7.send;
    f7.old = /ผลรวมต้องเท่ายอดเดิม/.test(vis(Q('#page'))); f7.tot = cs.reduce((a, x) => a + nv[x.ch], 0);
    step('R119-7 SET-OK (ลด Quota ให้ ≤ ของพร้อมขาย: ป้าย Quota ≤ ของ ✓ + คืนส่วนกลาง · ติ๊กอัตโนมัติ + แก้แล้ว · สรุปในแถว · ส่วนกลาง + · ส่งได้ · ไม่มี ผลรวมต้องเท่ายอดเดิม)',
      f7.on === '1' && f7.st === 'ok' && /Quota ≤ ของ ✓/.test(f7.tags) && new RegExp('คืนส่วนกลาง ' + n(f7.base - f7.tot)).test(f7.tags) && /แก้แล้ว/.test(vis(row7))
      && new RegExp('^รวม ' + n(f7.base) + ' → ' + n(f7.tot) + ' · คืนส่วนกลาง ' + n(f7.base - f7.tot) + ' · ของพร้อมขาย ' + n(f7.stk) + ' → Quota ≤ ของ ✓').test(f7.sum)
      && f7.pool === '+' + n(f7.base - f7.tot) && f7.dis === false && /ส่งขออนุมัติทั้งชุด \(1 SKU\)/.test(f7.sendT) && !f7.old, f7);

    // 8 · MT below locked + used → ⛔ ต่ำกว่าที่ใช้ไป · MT · button dimmed + ต้องแก้ 1 SKU ก่อนส่ง · remove that SKU → sendable again
    const f8 = {}, kb = q8Model().rows.find(k => k.sku !== k62.sku && k.c.MT && q8Min(k.c.MT) > 0 && k.c.MT.q > 0);
    if (kb) { f8.sku = kb.sku; q8Add([kb.sku], { exp: kb.sku }); await wait(300); await setNum(`#q8nv-${CSS.escape(kb.sku)}-MT`, q8Min(kb.c.MT) - 1);
      const r = Q(`#page tr[data-q8-sku="${kb.sku}"]`); f8.st = r && r.dataset.r10St; f8.on = r && r.dataset.r10On; f8.tags = vis(r && r.querySelector('[data-r10-tags]'));
      f8.dis = (Q('#page [data-q8="rbSend"]') || {}).disabled; f8.block = vis(Q('#page [data-r10-block]'));
      await clk(`#page [data-q8="rbDrop"][data-x="${kb.sku}"]`, 400); f8.after = (Q('#page [data-q8="rbSend"]') || {}).disabled; f8.left = !!Q(`#page tr[data-q8-sku="${kb.sku}"]`); }
    step('R119-8 SET-BLOCK (MT ต่ำกว่า ล็อก + ใช้แล้ว → ⛔ ต่ำกว่าที่ใช้ไป · MT · ปุ่มส่งจาง + ต้องแก้ 1 SKU ก่อนส่ง · เอาออกจากชุดแล้วส่งได้)',
      !!kb && f8.st === 'fix' && f8.on === '1' && /⛔ ต่ำกว่าที่ใช้ไป · MT/.test(f8.tags) && f8.dis === true && /ต้องแก้ 1 SKU ก่อนส่ง/.test(f8.block) && f8.after === false && !f8.left, f8);

    // 9 · three edited SKUs → ส่งขออนุมัติทั้งชุด (3 SKU) · the Director sees one set in คำขอและการโยก
    const f9 = {}, more = q8Model().rows.filter(k => k.sku !== k62.sku && k.c.MT && k.c.MT.free > 2 && q8Base(k) - 1 <= k.stk).slice(0, 2);
    for (const k of more) { q8Add([k.sku], { exp: k.sku }); await wait(250); await setNum(`#q8nv-${CSS.escape(k.sku)}-MT`, k.c.MT.q - 1); }
    f9.btn = vis(Q('#page [data-q8="rbSend"]')); f9.foot = vis(Q('#page [data-r10-footsum]')); const bid = Q8.pg && Q8.pg.id; f9.id = bid;
    await clk('#page [data-q8="rbSend"]', 500); const B9 = q8Get(bid); f9.status = B9 && B9.status; f9.ids = B9 && B9.ids.length;
    await login('director'); await go('allocation'); Q8.tab = 'req'; Q8.rf = 'all'; render(); await wait(300);
    f9.rows = QA('#page [data-q8-req]').filter(r => vis(r).includes(bid)).length;
    step('R119-9 SET-SEND (แก้ 3 SKU → ปุ่ม ส่งขออนุมัติทั้งชุด (3 SKU) · แถบล่าง ชุดร่าง · 3 SKU แก้แล้ว · ส่งแล้วรออนุมัติ · Sales Director เห็น 1 ชุด)',
      more.length === 2 && /ส่งขออนุมัติทั้งชุด \(3 SKU\)/.test(f9.btn) && /^ชุดร่าง · 3 SKU แก้แล้ว · ย้ายรวม/.test(f9.foot) && f9.status === 'approval' && f9.ids === 3 && f9.rows === 1, f9);

    // 10 · + ทุก SKU ที่เกินสต็อก (n) → n rows, all Quota ≤ ของ ✓ and ticked
    const f10 = {}; await login('root'); await go('allocation'); const nb10 = q8NewSet(); q8Open(nb10); render(); await wait(300);
    const ab = Q('#page [data-r10-addover]'); f10.label = vis(ab); f10.n = +((/\((\d+)\)/.exec(f10.label) || [0, -1])[1]); await clk(ab, 600);
    const rows10 = QA('#page tr[data-q8-sku]'), M10 = q8Model(); f10.rows = rows10.length; f10.on = rows10.filter(r => r.dataset.r10On === '1').length;
    // ✓ for every SKU that can go ≤ stock without cutting below locked + used; the rest (locked + used > stock) stay "Quota เกินของ"
    f10.fit = rows10.filter(r => { const k = M10.by.get(r.dataset.q8Sku); return k && q8Cs(k).reduce((a, x) => a + q8Min(x), 0) <= k.stk; }).map(r => r.dataset.q8Sku);
    f10.ok = rows10.filter(r => r.dataset.r10St === 'ok').length; f10.unfit = rows10.filter(r => !f10.fit.includes(r.dataset.q8Sku)).map(r => [r.dataset.q8Sku, r.dataset.r10St]);
    f10.send = vis(Q('#page [data-q8="rbSend"]'));
    step('R119-10 ADD-OVER (+ ทุก SKU ที่เกินสต็อก (n) → n แถว ติ๊กแล้ว · ทุกแถวที่ลดได้ = Quota ≤ ของ ✓ · แถวที่ ล็อก + ใช้แล้ว > ของ = Quota เกินของ · ปุ่มส่ง n SKU)',
      f10.n > 0 && f10.rows === f10.n && f10.ok === f10.fit.length && f10.unfit.every(x => x[1] === 'over') && f10.on === f10.n && f10.send.includes('(' + n(f10.n) + ' SKU)'), f10);
    { const d = q8Draft(); if (d) { const i = cr7Batches().indexOf(d); if (i >= 0) cr7Batches().splice(i, 1); } Q8.pg = null; persist(); }

    // 11 · seed MT order, line 61002: ① ขอยืม Stock + ② ลดเป็น <free> · a stock-short order has no ①
    const f11 = {}, o61 = seed(1, o => !!o.r10sku && !r10Of(o))[0] || seed(1, o => cr7Kind(o) === 'mt-outright' && r10Lines(o).length && !r10Of(o))[0];
    if (o61) { const L = r10Lines(o61)[0]; f11.id = o61.id; f11.sku = L.sku; f11.short = L.short; f11.free = L.free; await go('orders'); await open(o61.id);
      const tr = Q(`#cr6Drawer tr[data-r7p-row="${L.sku}"]`); f11.cell = vis(tr && tr.querySelector('td.r7p-cst')); f11.ask = !!(tr && tr.querySelector('[data-r10-ask]')); f11.old = !!Q('#cr6Drawer [data-r7p-borrow]'); }
    const os = seed(1, o => r7pCalc(o, r7pRows(o), 1).some(r => r.stock > 0))[0];
    if (os) { await open(os.id); f11.stockId = os.id; f11.stockAsk = !!Q('#cr6Drawer [data-r10-ask]'); f11.stockCell = QA('#cr6Drawer td.r7p-cst').map(vis).join(' | '); }
    step('R119-11 LINE-STATUS (บรรทัด Quota ขาดแต่ของพอ: ① ขอยืม Stock + ② ลดเป็น <ว่าง> · ไม่มีปุ่ม ① ยืม เดิม · ออเดอร์ที่ของขาดไม่มี ①)',
      !!o61 && f11.ask && new RegExp('② ลดเป็น ' + n(f11.free)).test(f11.cell) && /① ขอยืม Stock/.test(f11.cell) && !f11.old && !!os && !f11.stockAsk, f11);

    // 12 · the dialog: shortage · ① ② ③ · no Other · channels without free quota disabled · approver follows the source
    const f12 = {};
    if (o61) { await open(o61.id); await clk(`#cr6Drawer [data-r10-ask^="${o61.id}|"]`, 400); const f = Q('#opsForm');
      if (f) { f12.short = +((f.querySelector('[data-r10-short]') || { dataset: {} }).dataset.r10Short); f12.srcs = [...f.querySelectorAll('input[name="src"]')].map(i => i.value);
        f12.opts = [...f.elements.from.options].filter(o => o.value).map(o => [o.value, o.disabled, Math.min(...r10Lines(o61).map(l => r10Free(o.value, l.sku)))]);
        f12.apC = vis(f.querySelector('[data-r10-appr]')); const nx = f.querySelector('input[name="src"][value="next"]'); nx.checked = true; nx.dispatchEvent(new Event('change', { bubbles: true })); await wait(80); f12.apN = vis(f.querySelector('[data-r10-appr]')); }
      closeModal(); }
    step('R119-12 DIALOG (ขาด = ยอดขาด · แหล่ง ① ② ③ · ② ไม่มี Other และช่องทางว่างไม่พอเลือกไม่ได้ · ผู้อนุมัติเปลี่ยนตามแหล่ง)',
      !!o61 && f12.short === f11.short && f12.srcs.join() === 'central,channel,next' && f12.opts.every(([c, d, fr]) => QP_ALL.includes(c) && c !== r10Ch(o61) && d === (fr < f11.short))
      && /Sales Director/.test(f12.apC) && /Sales Manager/.test(f12.apN), f12);

    // 13 · send ① → one flag รอยืม Stock · REQ-… · Submit dimmed · nothing locked
    const f13 = {}; let rq = null;
    if (o61) { f13.cen0 = r10CenOf(f11.sku); f13.mt0 = qpState(r10Ch(o61), f11.sku).approved; const a = await askVia(o61, 'central'); f13.ask = a; rq = a.req;
      await open(o61.id); f13.flags = QA('#cr6Drawer [data-r8p-card] [data-cr7-flag]').map(vis); f13.sub = (Q('#cr6Drawer [data-r7p-submit]') || {}).disabled; f13.l2 = vis(Q('#cr6Drawer [data-r10-l2w]'));
      f13.cx = !!Q('#cr6Drawer [data-r10-cx]'); f13.locked = held(o61, f11.sku); f13.stage = cr7Stage(o61); }
    step('R119-13 ASK-CENTRAL (ส่ง ① → ป้ายเดียว ⚑ รอยืม Stock · REQ-… · บรรทัด 2 รอ Sales Director · Submit จาง + ยกเลิกคำขอยืม · ยังไม่ล็อก · Stage 1)',
      !!rq && f13.flags.length === 1 && new RegExp('^⚑ รอยืม Stock · ' + rq + '$').test(f13.flags[0]) && f13.sub === true && /รอ Sales Director อนุมัติขอยืม Stock/.test(f13.l2) && f13.cx && f13.locked === 0 && f13.stage === 1, f13);

    // 14 · requests tab: the row of the request links to its order (click → the order panel)
    const f14 = {}; if (rq) { await go('allocation'); Q8.tab = 'req'; render(); await wait(300); const tr = Q(`#page tr[data-r10-req="${rq}"]`);
      f14.row = vis(tr); f14.type = tr && tr.dataset.r10Type; await clk(tr && tr.querySelector('[data-r10-open]'), 600); f14.open = cur(); cr6DwClose && cr6DwClose(); }
    step('R119-14 REQ-TAB (แท็บ คำขอและการโยก มีแถว ขอยืม Stock (ออเดอร์) · ส่วนกลาง → MT · กดเลขออเดอร์เปิดแผงออเดอร์)',
      !!rq && f14.type === 'order' && /ขอยืม Stock \(ออเดอร์\)/.test(f14.row) && /ส่วนกลาง → MT/.test(f14.row) && f14.open === (o61 && o61.id), f14);

    // 15 · the Director approves in คำขอยืม Quota → central −n · MT +n · Stage 2 · Q-ล็อก = qty · approved = free + locked + used
    const f15 = {}; if (rq) { await login('director'); await go('reviewQueue'); const bt = Q('[data-r6i-tab="borrow"]'); if (bt) await clk(bt, 400);
      f15.row = !!Q(`#page tr[data-r10-qrow="${rq}"]`); f15.head = QA('#page table[data-r6i-table="borrow"] th').map(vis).join('|');
      await clk(Q(`#page tr[data-r10-qrow="${rq}"] [data-r10-dec^="ok|"]`), 700); const q = r10R().find(x => x.id === rq); f15.status = q && q.status;
      f15.cen = f13.cen0 - r10CenOf(f11.sku); f15.mt = qpState(r10Ch(o61), f11.sku).approved - f13.mt0; f15.stage = cr7Stage(o61); f15.locked = held(o61, f11.sku);
      f15.qty = getOrderLines(o61).filter(l => l.sku === f11.sku).reduce((a, l) => a + (+l.qty || 0), 0); f15.eq = eq(r10Ch(o61), f11.sku); }
    step('R119-15 APPROVE-CENTRAL (Sales Director อนุมัติในแท็บ คำขอยืม Quota → ส่วนกลาง −ขาด · MT +ขาด · ออเดอร์ Stage 2 · Q-ล็อก = จำนวนสั่ง · อนุมัติ = ว่าง + ล็อก + ใช้แล้ว)',
      f15.row && /จาก → ไป/.test(f15.head) && f15.status === 'approved' && f15.cen === f11.short && f15.mt === f11.short && f15.stage === 2 && f15.locked === f15.qty && f15.eq, f15);

    // 16 · source ② TT → TT approved −n (locked / used unchanged) · MT +n · the TT Sales Manager is told
    const f16 = {}; await login('root'); const o16 = makeShort(6, 12);
    if (o16) { const sku = getOrderLines(o16)[0].sku, tt0 = qpState('TT', sku), mt0 = qpState('MT', sku).approved; f16.id = o16.id; f16.sku = sku;
      const a = await askVia(o16, 'channel', 'TT'); f16.ask = a; await login('director'); const r = a.req ? r10Decide(a.req, true) : { ok: false }; f16.dec = r.ok;
      const tt1 = qpState('TT', sku); f16.tt = tt0.approved - tt1.approved; f16.ttLU = tt1.locked === tt0.locked && tt1.used === tt0.used; f16.mt = qpState('MT', sku).approved - mt0; f16.stage = cr7Stage(o16);
      for (const p of (typeof fuProfiles !== 'undefined' ? fuProfiles : []).filter(p => p.role === 'manager')) { await login('manager', p.id); if (typeof r4Grp === 'function' && r4Grp() === 'TT') { f16.mgr = p.id; break; } }
      f16.told = f16.mgr ? cr6Inbox().some(x => x.kind === 'r10lend' && x.id === a.req) : false; }
    step('R119-16 SOURCE-TT (② TT 6 → TT อนุมัติ −6 · TT ล็อก / ใช้แล้วไม่เปลี่ยน · MT +6 · ออเดอร์ Stage 2 · Sales Manager TT ได้รับแจ้ง)',
      !!o16 && f16.dec && f16.tt === 6 && f16.ttLU && f16.mt === 6 && f16.stage === 2 && f16.told, f16);

    // 17 · cancel → ยกเลิก and ① ② usable again · deleting the draft cancels a waiting request
    const f17 = {}; await login('root'); const o17 = makeShort(4);
    if (o17) { const a = await askVia(o17, 'central'); f17.req = a.req; await open(o17.id); await clk('#cr6Drawer [data-r10-cx]', 500);
      f17.st = (r10R().find(x => x.id === a.req) || {}).status; await open(o17.id); f17.again = !!Q('#cr6Drawer [data-r10-ask]') && !!Q('#cr6Drawer [data-r7p-cut]');
      const b = await askVia(o17, 'central'); f17.req2 = b.req; cr7DraftDelete(o17); render(); await wait(200); f17.st2 = (r10R().find(x => x.id === b.req) || {}).status; }
    step('R119-17 CANCEL (ยกเลิกคำขอยืม → สถานะ ยกเลิก · ① ② ใช้ได้อีก · ลบร่างที่มีคำขอรอ → คำขอถูกยกเลิกอัตโนมัติ)',
      !!o17 && f17.st === 'cancelled' && f17.again && !!f17.req2 && f17.st2 === 'cancelled', f17);

    // 18 · the source runs short before approval → not approved · "แหล่งเหลือ x"
    const f18 = {}; const o18 = makeShort(5);
    if (o18) { const sku = getOrderLines(o18)[0].sku, a = await askVia(o18, 'central'); f18.req = a.req;
      const c = r10CenOf(sku), acc = qpPartners('TT')[0]; db.allocations.push({ id: 'AL-UAT119-' + sku, partner: acc, sku, qty: c - 2, status: 'approved', month: cr7CurMonth(), erp: 'synced', note: 'UAT 119', time: Date.now() }); persist();
      f18.left = r10CenOf(sku); await login('director'); await go('reviewQueue'); const bt = Q('[data-r6i-tab="borrow"]'); if (bt) await clk(bt, 400);
      f18.box = (Q(`#page [data-r10-bsel="${a.req}"]`) || {}).disabled; const r = r10Decide(a.req, true); f18.err = r.error || ''; f18.st = (r10R().find(x => x.id === a.req) || {}).status; }
    step('R119-18 SOURCE-SHORT (แหล่งไม่พอตอนอนุมัติ → อนุมัติไม่ได้ · แหล่งเหลือ x · ให้ผู้ขอเปลี่ยนแหล่ง · ติ๊กอนุมัติหลายรายการไม่ได้)',
      !!o18 && f18.st === 'pending' && /^แหล่งเหลือ \d/.test(f18.err) && /ให้ผู้ขอเปลี่ยนแหล่ง/.test(f18.err) && f18.box === true, f18);

    // smoke · a panel of every flow · Quota page + requests tab + a set · Stock page · approval queue · no console error
    await login('root'); const sm = {};
    for (const k of ['mt-outright', 'mt-consign', 'tt', 'online', 'nonsale', 'direct']) { const o = (db.orders || []).find(x => x.sample && cr7Kind(x) === k && cr7Stage(x) !== 'closed'); if (!o) { sm[k] = false; continue; }
      await open(o.id); sm[k] = cur() === o.id && !!Q('#cr6Drawer [data-r8p-card]') && !!Q('#cr6Drawer [data-r8p-foot]'); cr6DwClose(); await wait(80); }
    await go('allocation'); sm.quota = !!Q('#page .q8'); Q8.tab = 'req'; render(); await wait(250); sm.req = !!Q('#page [data-r10-reqs]');
    const sb = q8NewSet(); q8Open(sb); render(); await wait(250); sm.set = !!Q('#page [data-q8-settable]'); { const i = cr7Batches().indexOf(sb); if (i >= 0) cr7Batches().splice(i, 1); Q8.pg = null; }
    await go('sqStock'); sm.stock = view === 'sqStock' && !!Q('#page').children.length; await go('reviewQueue'); sm.queue = view === 'reviewQueue' && !!Q('#page').children.length;
    const errs = S.errors.slice(before); step('R119-SMOKE (แผงทุก Flow · หน้า Quota + แท็บคำขอ + ชุดจัดสรร · หน้า จัดการ Stock · คิวอนุมัติ · ไม่มี Console error)', Object.values(sm).every(Boolean) && !errs.length, { sm, errors: errs.slice(0, 5) });
    return res;
  }
  S.r119 = r119;
})(window);
