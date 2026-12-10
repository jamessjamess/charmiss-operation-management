/* tools/uat-r4b.js — T0 suite of v1.11.1 (CR create-order page R4 + latest Quota / Approve decisions). Loaded by tools/uat-run.js after tools/uat-r4.js; adds SupUAT.r4b().
   Integrated fixture · 1440 · the 10 checks at the end of the CR + smoke (create order · orders · review queue · Quota · Setting open with no console error ·
   approved = free + locked + used on every pair after the migration). Pages are driven by clicks where the CR names a button. */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const login = (r, u) => S.login(r, u), tx = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '', Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
  const clk = async (el, ms) => { if (typeof el === 'string') el = Q(el); if (!el) return false; el.click(); await wait(ms || 250); return true; };
  const go = async v => { global.navigate(v); global.render(); await wait(300); };
  const used = new Set();
  /** a TT partner × SKU (pool TT) where the pool has room and the stock is over the need */
  function pick(f, test) { for (const p of db.partners.filter(f).filter(p => visiblePartner(p)))
      for (const m of (db.productMaster || []).filter(m => m.active !== false)) { const k = p.id + '|' + m.sku; if (used.has(k)) continue; const ch = qpCh(p.id); if (!ch) continue;
        const free = qpState(ch, m.sku).free - qpLegacy(ch, m.sku, null), atp = cr7Atp(m.sku, null); if (test(free, atp, m.sku)) { used.add(k); return { p, sku: m.sku, free, atp, ch }; } }
    return null; }
  const isTT = p => p.type === 'TT' && !cr7IsDirect(p), isMT = p => p.type === 'MT' && !cr7IsDirect(p);
  /** open the create page on a card with a customer and lines (the page state is the one the user fills in) */
  async function fill(card, pid, lines) { r4eTab = 'new'; await go('orderEntry'); if (!R4E || R4E.card !== card) { const b = Q(`[data-r4e-card="${card}"]`); if (b) await clk(b); }
    R4E.pid = pid; R4E.step = 3; R4E.mode = 'grid'; R4E.cat = 'sel'; R4E.gq = ''; R4E.lines = lines.map(l => r4eNewLine(l.sku, l.ty, l.qty)); global.render(); await wait(250); }
  const own = (o, st) => cr7OrderHolds(o.id).filter(h => !st || h.state === st).reduce((s, h) => s + h.qty, 0);

  async function r4b() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;
    const keep = { lock: r4Set().lockDays, proxy: r4Set().proxyMT };

    // 1 · "ออเดอร์" in menu / head / buttons · no old top-right buttons · Admin MT sees the 2 MT cards · Sales TT sees one card and skips ①
    await login('root'); await go('orderEntry'); let f1 = {};
    f1.menu = QA('a, button').map(tx).some(x => x === 'สร้างออเดอร์'); f1.head = tx(Q('.pagehead h1')) === 'สร้างออเดอร์'; f1.tabs = QA('[data-r4e-tab]').map(tx).join(' | ');
    f1.tabsOk = /^สร้างออเดอร์/.test(f1.tabs) && f1.tabs.includes('ติดตามร่างของฉัน'); f1.noOld = !Q('.je-old') && !Q('.je-polink') && !Q('.je-topr button');
    f1.rootCards = QA('[data-r4e-card]').length === 5; await go('orders'); const bodyO = document.body.innerText; await go('orderEntry'); const bodyE = document.body.innerText;
    f1.noOldWord = !/คำสั่งซื้อ/.test(bodyO + bodyE);
    await login('salesAdmin', 'sa-mt'); await go('orderEntry'); f1.saMt = QA('[data-r4e-card]').map(b => b.dataset.r4eCard); f1.mt2 = f1.saMt.includes('mtOut') && f1.saMt.includes('mtCon');
    await login('salesRep', 'sales-tt'); await go('orderEntry'); f1.stt = r4eCards(); f1.skip = R4E.card === 'tt' && R4E.step === 2 && !Q('[data-r4e-card]') && !!Q('[data-r4e-steps] li.skip') && !!Q('[data-r4e-one]');
    step('R4B-1 WORDS-CARDS ("ออเดอร์" ในเมนู / หัว / ปุ่ม · ไม่มี 2 ปุ่มมุมขวาเดิม · Admin MT เห็น 2 การ์ด MT · Sales TT เห็นการ์ดเดียวและข้าม ①)',
      f1.menu && f1.head && f1.tabsOk && f1.noOld && f1.rootCards && f1.noOldWord && f1.mt2 && f1.stt.length === 1 && f1.skip, f1);

    // 2 · PO table: no Ignored · a "ใหม่" row → ตรวจไฟล์ → Approve PO → selectable · lines pulled by open qty
    await login('salesAdmin', 'sa-mt'); await go('orderEntry'); let f2 = {}; r4eFresh('mtOut'); global.render(); await wait(200);
    const tk = cr7PoTickets().filter(k => k.status === 'new' && visiblePartner(partner(k.partner)) && k.files.some(f => f.kind === 'po') && cr7MtModes(partner(k.partner)).includes('outright'));
    if (tk.length > 1) { const ig = tk[tk.length - 1]; f2.ignored = cr7PoIgnore(ig.id, 'UAT r4b').ok; global.render(); await wait(200); f2.noIgnored = !Q(`[data-r4e-po="${ig.id}"]`); }
    const row = QA('[data-r4e-po]').find(r => r.dataset.st === 'new'); f2.cols = QA('[data-r4e-potable] th').map(tx).filter(Boolean).length;
    if (row) { const id = row.dataset.r4ePo; await clk(row.querySelector('[data-r4e-pochk]')); f2.side = !!Q(`[data-r4e-poside="${id}"]`); await clk('[data-r4e-poapp]', 350);
      const r2 = Q(`[data-r4e-po="${id}"]`); f2.approved = !!r2 && r2.dataset.st === 'approved' && !!r2.querySelector('[data-r4e-popick]');
      const k = cr7PoTickets().find(x => x.id === id), open = cr7PoOpen(k); await clk(r2.querySelector('[data-r4e-popick]'), 400);
      f2.step3 = R4E.step === 3 && !!R4E.orderId && cr7Stage(r4eOrder()) === 1 && R4E.pid === k.partner; f2.lines = R4E.lines.map(l => l.sku + ':' + l.qty).sort().join(',');
      f2.open = Object.entries(open).filter(([, q]) => q > 0).map(([s, q]) => s + ':' + q).sort().join(','); }
    step('R4B-2 PO-TABLE (ไม่มี Ignored · แถว ใหม่ → ตรวจไฟล์ → Approve PO → เลือกได้ · ดึงบรรทัดตามยอดค้าง)',
      f2.noIgnored !== false && f2.cols === 7 && f2.side && f2.approved && f2.step3 && f2.lines && f2.lines === f2.open, f2);

    // 3 · (v1.11.3) the แถม column of the same row → still 1 row per SKU · the document gets "[ของแถม] name" price 0 right under the sale line · Case 1 · IV
    let f3 = {}; const r0 = R4E.lines[0];
    if (r0) { await clk('[data-r4g-fty="gift"]'); const inp = Q(`[data-r4g-n="${r0.sku}|f"]`); if (inp) { inp.value = '2'; inp.dispatchEvent(new Event('change', { bubbles: true })); await wait(250); }
      const OL = r4eOrderLines(), i = OL.findIndex(l => l.sku === r0.sku && l.lineType === 'sale'), fl = OL[i + 1], M = jdModel(Object.assign({}, r4eOrder(), { lines: OL }));
      f3 = { one: QA(`[data-r4g-sku="${r0.sku}"]`).length === 1 && R4E.lines.filter(l => l.sku === r0.sku).length === 1, split: !!fl && fl.sku === r0.sku && fl.lineType === 'tester' && fl.freeType === 'gift' && fl.qty === 2,
        names: M.lines.slice(i, i + 2).map(l => l.name + ' @' + l.price), case1: (Q('[data-r4e-case]') || {}).dataset?.r4eCase === '1', doc: tx(Q('[data-r4e-doc]')) };
      f3.name = !!M.lines[i + 1] && /^\[ของแถม\] \S/.test(M.lines[i + 1].name) && !/^\[/.test(M.lines[i].name) && M.lines[i + 1].price === 0; f3.iv = /^IV/.test(f3.doc); }
    step('R4B-3 FREE-COLUMN (ช่อง แถม ในแถวเดียวกัน → 1 แถวต่อ SKU · เอกสารมีบรรทัด [ของแถม] ชื่อสินค้า ราคา 0 ใต้บรรทัดขาย · สรุป Case 1 · IV)', f3.one && f3.split && f3.name && f3.case1 && f3.iv, f3);

    // 4 · remove every sale line → Case 2 · TS lowest price · A2 = Sales Manager
    let f4 = {}; for (const l of R4E.lines.slice()) { const el = Q(`[data-r4g-n="${l.sku}|s"]`); if (el) { el.value = '0'; el.dispatchEvent(new Event('change', { bubbles: true })); await wait(150); } }
    if (!R4E.lines.length) { R4E.lines.push(r4eNewLine(f2.lines.split(',')[0].split(':')[0], 0, 1)); global.render(); await wait(150); }
    f4 = { case2: (Q('[data-r4e-case]') || {}).dataset?.r4eCase === '2', doc: tx(Q('[data-r4e-doc]')), chain: tx(Q('[data-r4e-chain]')), left: R4E.lines.map(l => l.sku + ':' + l.qty + '/' + l.fq).join(',') };
    step('R4B-4 CASE-2 (ขายเป็น 0 ทุกแถว เหลือแต่แถม → Case 2 · TS ราคาขายต่ำสุด · A2 = Sales Manager)', f4.case2 && f4.doc === 'TS ราคาขายต่ำสุด' && /A2 Sales Manager/.test(f4.chain) && R4E.lines.length > 0 && R4E.lines.every(l => !(+l.qty > 0)), f4);
    const mtDraft = R4E.orderId;

    // 5 · Tester line in TT: the Quota column = TT quota · after Submit TT locked rises, the non-sale pool does not
    await login('salesRep', 'sales-tt'); let f5 = {}; const c5 = pick(isTT, (free, atp) => free >= 25 && atp >= 25);
    if (c5) { await fill('tt', c5.p.id, [{ sku: c5.sku, ty: 'sale', qty: 10 }, { sku: c5.sku, ty: 'tester', qty: 5 }]);
      const tl = R4E.lines[0], qc = Q(`[data-r4e-q="${tl.k}"]`), pool = tx(Q(`[data-r4e-line="${tl.k}"] .r4e-pool`));
      const t0 = qpState('TT', c5.sku), n0 = qpState(QP_MKT, c5.sku); f5 = { row: tl.qty + '/' + tl.fq + ' ' + R4E.fty, one: QA(`[data-r4g-sku="${c5.sku}"]`).length === 1, pool, free: qc && +qc.dataset.free, ttFree: t0.free - qpLegacy('TT', c5.sku, null), after: qc && +qc.dataset.after };
      await clk('[data-r4e-submit]', 500); const o = db.orders.find(x => x.partner === c5.p.id && x.entryMode === 'r4:tt' && getOrderLines(x).some(l => l.freeType === 'tester'));
      const t1 = qpState('TT', c5.sku), n1 = qpState(QP_MKT, c5.sku); Object.assign(f5, { id: o && o.id, stage: o && cr7Stage(o), ttLock: t1.locked - t0.locked, nsLock: n1.locked - n0.locked }); }
    step('R4B-5 TESTER-TT (บรรทัด Tester ใน TT: คอลัมน์ Quota ใช้ Quota TT · หลัง Submit ล็อก TT เพิ่ม · Quota ไม่ขายไม่เปลี่ยน)',
      c5 && f5.one && f5.row === '10/5 tester' && f5.pool === 'TT' && f5.free === f5.ttFree && f5.after === f5.ttFree - 15 && f5.stage === 2 && f5.ttLock === 15 && f5.nsLock === 0, f5);

    // 6 · over quota with stock ok → ① / ② in the row · Submit off with a reason before · ② sets the qty to what is free
    let f6 = {}; const c6 = pick(isTT, (free, atp) => free >= 3 && free <= 400 && atp >= free + 8);
    if (c6) { await fill('tt', c6.p.id, [{ sku: c6.sku, ty: 'sale', qty: c6.free + 5 }]); const l = R4E.lines[0], tr = Q(`[data-r4e-line="${l.k}"]`);
      const fx = Q(`[data-r4g-fixrow="${l.k}"]`); f6 = { short: !!fx && !!fx.querySelector('[data-r4e-st="short"]'), b1: !!fx && !!fx.querySelector('[data-r4e-br]'), b2: tx(fx && fx.querySelector('[data-r4g-cut]')), off: Q('[data-r4e-submit]').disabled, why: tx(Q('[data-r4e-why]')) };
      await clk(fx && fx.querySelector('[data-r4g-cut]')); f6.qty = R4E.lines[0].qty; f6.free = c6.free; f6.on = !Q('[data-r4e-submit]').disabled && !!Q(`[data-r4e-line="${l.k}"] [data-r4e-st="ok"]`); }
    step('R4B-6 SHORT-ROW (เกิน Quota แต่สต็อกพอ → ① / ② ในแถว · ② ตั้งจำนวนเท่าที่มี · Submit ปิดพร้อมเหตุผลก่อน)',
      c6 && f6.short && f6.b1 && f6.b2 === `② ลดขายเป็น ${n(c6.free)}` && f6.off && f6.why === `SKU ${c6.sku} ไม่พอ — เลือก ① หรือ ②` && f6.qty === c6.free && f6.on, f6);

    // 7 · MT consignment Case 1: Approve 1 "ตรวจแล้ว · สร้าง SO" → Stage 4 at once · used · not in the A2 tab
    let f7 = {}; await login('salesAdmin', 'sa-mt'); r4Set().proxyMT = false; cr7Mock().trcloud = 'ok';
    const c7 = pick(p => isMT(p) && cr7MtModes(p).includes('consign'), (free, atp) => free >= 6 && atp >= 6);
    if (c7) { const o = cr7NewOrder(c7.p.id, [{ sku: c7.sku, qty: 4, price: jeRefPrice(c7.sku, c7.p) }], { mtMode: 'consign' }); o.entryMode = 'r4:mtCon'; const x = e25DraftLock(o); f7 = { id: o.id, kind: cr7Kind(o), sub: x && x.result, s2: cr7Stage(o) };
      await login('salesRep', 'sales-mt'); cr7RqTab = 'a1'; await go('reviewQueue'); const b = Q(`[data-r4-q="a1|${o.id}"]`); f7.btn = tx(b); await clk(b, 500);
      f7.stage = cr7Stage(o); f7.inA2 = r4InA2(o); cr7RqTab = 'a2'; await go('reviewQueue'); f7.a2Row = !!Q(`[data-r4-queue="a2"] [data-r4-q="a2|${o.id}"]`); cr7QuotaSweep(); f7.used = own(o, 'used'); f7.locked = own(o, 'locked'); f7.doc = (orderDoc(o) || {}).type || ''; }
    r4Set().proxyMT = keep.proxy;
    step('R4B-7 CONSIGN-ONE-STEP (ฝากขาย Case 1: A1 ตรวจแล้ว · สร้าง SO → Stage 4 ทันที · ใช้แล้ว · ไม่อยู่แท็บ A2)', c7 && f7.s2 === 2 && f7.btn === 'ตรวจแล้ว · สร้าง SO' && f7.stage === 4 && f7.used === 4 && f7.locked === 0 && !f7.inA2 && !f7.a2Row, f7);

    // 8 · lock setting empty → no expiry · set 2 on Setting → the next order shows a countdown in the tracking tab
    let f8 = {}; await login('root'); r4Set().lockDays = null; await login('salesRep', 'sales-tt'); const c8 = pick(isTT, (free, atp) => free >= 6 && atp >= 6);
    if (c8) { await fill('tt', c8.p.id, [{ sku: c8.sku, ty: 'sale', qty: 2 }]); await clk('[data-r4e-submit]', 400); const oa = db.orders.find(x => x.partner === c8.p.id && x.entryMode === 'r4:tt' && cr7Stage(x) === 2);
      f8.a = { id: oa && oa.id, exp: oa && r4Exp(oa), hold: oa && cr7OrderHolds(oa.id).every(h => !h.expiresAt) };
      await login('root'); cr7AccessTab = 'limits'; await go('access'); const inp = Q('[data-r4-set="lockDays"]'); f8.emptyBox = !!inp && inp.value === ''; if (inp) inp.value = '2'; await clk('[data-r4b-set-save]', 350); f8.set = r4Set().lockDays; f8.hist = !!Q('[data-r4b-hist]');
      await login('salesRep', 'sales-tt'); await fill('tt', c8.p.id, [{ sku: c8.sku, ty: 'sale', qty: 2 }]); await clk('[data-r4e-submit]', 400);
      const ob = db.orders.find(x => x.partner === c8.p.id && x.entryMode === 'r4:tt' && cr7Stage(x) === 2 && x.id !== (oa && oa.id)); f8.b = { id: ob && ob.id, exp: !!(ob && r4Exp(ob)) };
      await login('salesAdmin', 'sa-tt'); f8.back = ob ? r4Back(ob, 'UAT r4b · แก้จำนวน').ok : false; await login('salesRep', 'sales-tt'); await go('orderEntry'); await clk('[data-r4e-tab="track"]', 300);
      const tr = ob && Q(`[data-r4e-trow="${ob.id}"]`); f8.row = !!tr; f8.left = tr ? tx(tr.querySelector('[data-r4e-left]')) : ''; f8.cols = QA('[data-r4e-tracktable] th').map(tx).join('|'); }
    r4Set().lockDays = keep.lock;
    step('R4B-8 LOCK-AGE (ตั้งค่าว่าง → ออเดอร์ใหม่ไม่มีวันหมดอายุ · ตั้ง 2 → ออเดอร์ถัดไปมีนับถอยหลังในแท็บติดตาม)',
      c8 && f8.a.id && !f8.a.exp && f8.a.hold && f8.emptyBox && f8.set === 2 && f8.b.exp && f8.back && f8.row && /วัน|ชม/.test(f8.left), f8);

    // 9 · monthly round: Sales Manager not confirmed → the Director's approve is off · จำลองปิดรอบ → free of MT shows "ว่างยกมา" in the new MT round
    let f9 = {}; await login('planner'); const next = cr7MonthAdd(cr7HoldMonth(), 1); let cy = cr7Cycles().find(c => c.month === next && c.status !== 'rejected');
    if (!cy) { const r = cr7CyNew(next, 'r4'); cy = r && r.cycle; } if (cy && cy.status === 'draft') { if (cr7CyOver(cy).length) cr7CyPrio(cy.id); f9.submit = cr7CySubmit(cy.id).ok; }
    f9.status = cy && cy.status; f9.chs = cy ? r4bCyChs(cy).join(',') : '';
    await login('director'); f9.can = cy ? cr7CyCanApprove(cy) : null; const ap = cy ? cr7CyApprove(cy.id) : {}; f9.blocked = !ap.ok && ap.error === 'r4bWaitSm';
    Q8.tab = 'cyc'; await go('allocation'); const dw = Q('[data-r4b-dirwait]'); f9.btn = !!dw && dw.disabled; f9.btnTxt = tx(dw);
    await login('root'); const mtSku = ((db.allocations || []).find(a => a.status === 'approved' && qpCh(a.partner) === 'MT' && qpState('MT', a.sku).free > 0) || {}).sku;
    const fr = mtSku ? qpState('MT', mtSku).free : 0; Q8.tab = 'cyc'; await go('allocation'); const cb = Q('[data-r4b-close]'); f9.closeBtn = !!cb; await clk(cb, 500);
    f9.sku = mtSku; f9.free = fr; f9.carry = mtSku ? r4bCarryOf('MT', mtSku, next) : 0; f9.chip = tx(Q('[data-r4b-carrych="MT"]'));
    step('R4B-9 MONTH-ROUND (SM ยังไม่ยืนยัน → ปุ่มอนุมัติของ Director ปิด · จำลองปิดรอบ → ว่างของ MT แสดง "ว่างยกมา" ในรอบใหม่ MT)',
      cy && f9.status === 'review' && f9.can === false && f9.blocked && f9.btn && /MT/.test(f9.btnTxt) && f9.closeBtn && f9.free > 0 && f9.carry === f9.free && /ว่างยกมา/.test(f9.chip), f9);

    // 10 · borrow 50 % of next round → not blocked · the after-loan balance shows · no limit text
    let f10 = {}; await login('salesRep', 'sales-tt'); const c10 = pick(isTT, (free, atp, sku) => { const nq = r4bNextQ('TT', sku); return free >= 1 && nq.base >= 10 && atp >= free + Math.ceil(nq.base * 0.5) + 2; });
    if (c10) { const nq = r4bNextQ('TT', c10.sku), short = Math.ceil(nq.base * 0.5); await fill('tt', c10.p.id, [{ sku: c10.sku, ty: 'sale', qty: c10.free + short }]); const l = R4E.lines[0];
      await clk(Q(`[data-r4g-fixrow="${l.k}"] [data-r4e-br]`), 500); const o = db.orders.find(x => x.partner === c10.p.id && x.entryMode === 'r4:tt' && x.r4 && x.r4.borrowWait && x.r4.borrowWait.length);
      const b = o && r4Borrows().find(x => x.orderId === o.id && x.status === 'pending'); f10 = { base: nq.base, short, id: o && o.id, borrow: b && b.qty, pool: b && b.pool };
      await login('manager', 'mgr-tt'); Q8.tab = 'req'; await go('allocation'); const tr = b && Q(`[data-r4-borrow="${b.id}"]`); f10.row = !!tr; f10.after = tr ? +tr.querySelector('[data-r4b-after]').dataset.r4bAfter : null;
      f10.expect = r4bNextQ('TT', c10.sku).base - r4bNextQ('TT', c10.sku).loans; const panel = tx(Q('[data-r4-borrows]')); f10.noLimit = !/วงเงิน|≤|%/.test(panel); }
    step('R4B-10 BORROW-UNLIMITED (ยืม 50% ของรอบหน้า → ไม่ถูกบล็อก · แสดงยอดหลังยืม · ไม่มีข้อความวงเงิน)', c10 && f10.borrow === f10.short && f10.pool === 'TT' && f10.row && f10.after === f10.expect && f10.noLimit, f10);

    // smoke · pages open · approved = free + locked + used · no console error
    await login('root'); const pages = {}; for (const v of ['orderEntry', 'orders', 'reviewQueue', 'allocation', 'access']) { await go(v); pages[v] = !!document.querySelector('main') && (document.querySelector('main').innerText || '').length > 50; }
    const qc = cr7QuotaCheck(), pc = typeof qpCheck === 'function' ? qpCheck() : { ok: true }, errs = S.errors.slice(before);
    step('R4B-SMOKE (สร้างออเดอร์ · ออเดอร์ · คิวอนุมัติ · Quota · Setting เปิดได้ · อนุมัติ = ว่าง + ล็อก + ใช้แล้ว ทุกคู่ · ไม่มี Console error)', Object.values(pages).every(Boolean) && qc.ok && pc.ok !== false && !errs.length,
      { pages, quota: qc, pools: pc, errors: errs.slice(0, 5), mtDraft });
    return res;
  }
  S.r4b = r4b;

  /* ---------------------------------------------------------------- v1.11.3 · SupUAT.r4g() — step ③ as a product grid · paste from Excel · 1 SKU = 1 row · the document splits sale / free · light theme summary */
  async function r4g() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;
    const chg = async (el, v) => { if (!el) return; el.value = String(v); el.dispatchEvent(new Event('change', { bubbles: true })); await wait(200); };
    await login('salesRep', 'sales-tt'); const c = pick(isTT, (free, atp) => free >= 40 && atp >= 40); const pid = c ? c.p.id : (db.partners.find(isTT) || {}).id;

    // G1 · every product in the grid · category chip · search looks in every category · + / − and typing keep 1 row per SKU
    let g1 = {}; await fill('tt', pid, []); R4E.cat = 'all'; global.render(); await wait(250);
    g1.rows = QA('[data-r4g-sku]').length; g1.all = r4gProducts().length; const cats = [...new Set(r4gProducts().map(m => m.category || 'Others'))]; g1.chips = QA('[data-r4g-cat]').length === cats.length + 2;
    const cat = cats.find(x => x !== ((opsMaster(c.sku) || {}).category)) || cats[0]; await clk(`[data-r4g-cat="${CSS.escape(cat)}"]`);
    g1.catOk = QA('[data-r4g-sku]').length > 0 && QA('[data-r4g-sku]').every(r => (opsMaster(r.dataset.r4gSku) || {}).category === cat);
    const sq = Q('[data-r4g-q]'); sq.value = c.sku; sq.dispatchEvent(new Event('input', { bubbles: true })); await wait(450); g1.search = QA('[data-r4g-sku]').map(r => r.dataset.r4gSku).join(','); g1.catAfter = R4E.cat;
    await clk(`[data-r4g-inc="${c.sku}|s|1"]`, 150); await clk(`[data-r4g-inc="${c.sku}|s|1"]`, 150); await clk(`[data-r4g-inc="${c.sku}|f|1"]`, 150); g1.plus = R4E.lines.map(l => l.sku + ':' + l.qty + '/' + l.fq).join(',');
    await chg(Q(`[data-r4g-n="${c.sku}|s"]`), 24); g1.typed = R4E.lines.map(l => l.sku + ':' + l.qty + '/' + l.fq).join(','); g1.selChip = tx(Q('[data-r4g-cat="sel"]'));
    step('R4G-1 GRID-PICK (สินค้าทุกรายการในตาราง · ชิปหมวดกรองได้ · ค้นหาข้ามหมวด · ปุ่ม +/− และพิมพ์จำนวน = 1 แถวต่อ SKU)',
      c && g1.rows === g1.all && g1.chips && g1.catOk && g1.search === c.sku && g1.catAfter === 'all' && g1.plus === `${c.sku}:2/1` && g1.typed === `${c.sku}:24/1` && /1$/.test(g1.selChip), g1);

    // G2 · paste from Excel: a header row is read by column · SKU / ERP code found · an unknown code flagged · the same SKU twice merged · a row with spaces takes the numbers at its end
    let g2 = {}; await clk('[data-r4g-mode="paste"]'); const act = (db.productMaster || []).filter(m => m.active !== false && m.sku !== c.sku), m2 = act[0], m3 = act.find(m => m.sku !== m2.sku && /\d/.test(m.name)) || act[1];
    const text = ['รหัส\tชื่อสินค้า\tแถม\tจำนวนขาย', `${c.sku}\tx\t2\t12`, `${m2.erpSku}\t${m2.name}\t\t5`, 'XYZ-999\tไม่มีในระบบ\t1\t3', `${c.sku}\t\t0\t3`, '', `${m3.sku} ${m3.name} 4 1`].join('\n');
    const ta = Q('[data-r4g-ptext]'); ta.value = text; ta.dispatchEvent(new Event('input', { bubbles: true })); await clk('[data-r4g-parse]');
    g2.res = QA('[data-r4g-prow]').map(r => r.dataset.res).join(','); g2.sum = tx(Q('[data-r4g-psum]')); g2.items = (R4E.paste.items || []).map(i => i.sku + ':' + i.s + '/' + i.f).join(',');
    await clk('[data-r4g-apply]', 300); g2.rows = R4E.lines.map(l => l.sku + ':' + l.qty + '/' + l.fq).join(','); g2.mode = R4E.mode + '/' + R4E.cat;
    const want = `${c.sku}:15/2,${m2.sku}:5/0,${m3.sku}:4/1`;
    step('R4G-2 PASTE-EXCEL (หัวตาราง ขาย/แถม อ่านตามคอลัมน์ · หา SKU / รหัส ERP · รหัสที่ไม่มีแจ้ง ไม่พบ · SKU ซ้ำรวมกัน · แถวคั่นด้วยช่องว่างใช้ตัวเลขท้ายแถว → ใส่ลงออเดอร์)',
      g2.res === 'skip,ok,ok,nf,dup,ok' && g2.items === want && g2.rows === want && g2.mode === 'grid/sel' && /พบ 3 รายการ/.test(g2.sum), g2);

    // G3 · Enter in a qty box moves to the same box of the next row
    let g3 = {}; const A = QA('[data-r4g-n$="|s"]'); if (A.length > 1) { A[0].focus(); A[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await wait(80);
      g3.from = A[0].dataset.r4gN; g3.to = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.r4gN; g3.want = A[1].dataset.r4gN; }
    step('R4G-3 ENTER-NEXT (กด Enter ในช่องจำนวน → ไปช่องเดียวกันของแถวถัดไป)', g3.to && g3.to === g3.want, g3);

    // G4 · 1 row (ขาย 24 · แถม 2) → the order has a sale line + "[Tester] name" right under it · แถมเป็น ของแถม → the non-sale pool · ④ shows 1 row + the document with 2 lines
    let g4 = {}; await fill('tt', pid, []); R4E.lines = [r4eNewLine(c.sku, 24, 2)]; R4E.fty = 'tester'; global.render(); await wait(250);
    g4.pnsT = +Q('[data-r4e-pns]').dataset.r4ePns; await clk('[data-r4e-save]', 350); let o = r4eOrder(); const nm = (opsMaster(c.sku) || {}).name;
    g4.lines = o ? o.lines.map(l => l.sku + ':' + (l.lineType || 'sale') + (l.freeType ? '(' + l.freeType + ')' : '') + ':' + l.qty).join(',') : ''; g4.names = o ? jdModel(o).lines.map(l => l.name) : [];
    g4.oneRow = QA(`[data-r4g-sku="${c.sku}"]`).length === 1; await clk('[data-r4g-fty="gift"]'); g4.pnsG = +Q('[data-r4e-pns]').dataset.r4ePns; await clk('[data-r4e-save]', 350); o = r4eOrder();
    g4.gift = o ? o.lines.map(l => (l.lineType || 'sale') + (l.freeType ? '(' + l.freeType + ')' : '')).join(',') : ''; g4.giftName = o ? (jdModel(o).lines[1] || {}).name : '';
    await clk('[data-r4e-next]', 400); g4.step = R4E.step; g4.review = QA('[data-r4e-pane="4"] tbody [data-r4g-sku]').length; g4.doc = tx(Q('[data-r4g-doc]'));
    step('R4G-4 SPLIT-DOC (แถวเดียว ขาย 24 + แถม 2 → ออเดอร์มีบรรทัดขาย + [Tester] ชื่อสินค้า ใต้กัน · แถมเป็น ของแถม → ใช้ Quota ไม่ขาย · ④ เห็น 1 แถว + เอกสาร 2 บรรทัด)',
      g4.lines === `${c.sku}:sale:24,${c.sku}:tester(tester):2` && g4.names[0] === nm && g4.names[1] === `[Tester] ${nm}` && g4.oneRow && g4.pnsT === 0 && g4.pnsG === 2 && g4.gift === 'sale,tester(gift)' && g4.giftName === `[ของแถม] ${nm}` && g4.step === 4 && g4.review === 1 && g4.doc.includes(`[ของแถม] ${nm}`), g4);

    // G5 · light theme: the summary is a plain box (not the sidebar style) — its text is readable and it is not screen-tall
    let g5 = {}; const keepT = storage.getItem('ops.theme'); storage.setItem('ops.theme', 'light'); global.render(); await wait(250); const sm = Q('[data-r4e-sum]'), dd = sm && sm.querySelector('dd');
    g5 = { theme: document.documentElement.getAttribute('data-theme'), tag: sm && sm.tagName, color: dd && getComputedStyle(dd).color, bg: sm && getComputedStyle(sm).backgroundColor, h: sm && sm.offsetHeight, vh: innerHeight };
    storage.setItem('ops.theme', keepT == null ? 'system' : keepT); global.render(); await wait(150);
    step('R4G-5 LIGHT-SUMMARY (ธีมสว่าง: แผงสรุปอ่านได้ — สีตัวอักษรไม่ใช่สีพื้น · ไม่สูงเต็มจอ)', g5.theme === 'light' && g5.tag === 'DIV' && g5.color && g5.color !== g5.bg && g5.color !== 'rgb(255, 255, 255)' && g5.h < g5.vh - 100, g5);

    const errs = S.errors.slice(before); step('R4G-SMOKE (ไม่มี Console error)', !errs.length, { errors: errs.slice(0, 5) });
    return res;
  }
  S.r4g = r4g;
})(window);
