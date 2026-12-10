/* tools/uat-r4c.js — T0 suite of v1.11.4 (CR "Quota กองเดียว (ขาย + แถม + Tester) · หน้าการจัดส่งสินค้า Layout แบบ Sales Order"). Loaded by tools/uat-run.js after tools/uat-r4b.js;
   adds SupUAT.r4c(). Integrated fixture · 1440 · the 10 checks of the CR + smoke (Shipping channel tabs · handover · report · Quota · create order · no console error). */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const login = (r, u) => S.login(r, u), tx = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '', Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
  const clk = async (el, ms) => { if (typeof el === 'string') el = Q(el); if (!el) return false; el.click(); await wait(ms || 250); return true; };
  const go = async v => { global.navigate(v); global.render(); await wait(300); };
  const used = new Set(), month = () => cr7HoldMonth();
  const freeOf = (ch, sku) => qpState(ch, sku).free - (ch === QP_MKT ? 0 : qpLegacy(ch, sku, null));
  /** a SKU with stock ≥ atp whose pool free is ≤ cap, then topped up to exactly `want` (a UAT allocation / KOL row) */
  function poolAt(ch, want, atpMin) {
    for (const m of (db.productMaster || []).filter(m => m.active !== false)) { const k = ch + '|' + m.sku; if (used.has(k)) continue; const f = freeOf(ch, m.sku), a = cr7Atp(m.sku, null);
      if (f > want || a < atpMin) continue; used.add(k); const add = want - f;
      if (add > 0) { if (ch === QP_MKT) { db.cr7NsSeq = (db.cr7NsSeq || 0) + 1; cr7NsQuota().push({ id: 'NQ-' + String(db.cr7NsSeq).padStart(4, '0'), type: 'kol', sku: m.sku, qty: add, month: month(), status: 'approved', by: 'uat', byRole: 'system', at: Date.now(), note: 'UAT r4c' }); }
        else db.allocations.push({ id: 'AL-UAT-' + ch + '-' + m.sku + '-' + Date.now(), partner: r4bPoolPid(ch), sku: m.sku, qty: add, status: 'approved', month: month(), erp: 'synced', note: 'UAT r4c' }); }
      return { sku: m.sku, free: freeOf(ch, m.sku) }; }
    return null; }
  const isTT = p => p.type === 'TT' && !cr7IsDirect(p) && visiblePartner(p), isMT = p => p.type === 'MT' && !cr7IsDirect(p) && visiblePartner(p);
  async function fill(card, pid, rows, ns) { r4eTab = 'new'; await go('orderEntry'); if (!R4E || R4E.card !== card) { r4eFresh(card); global.render(); await wait(150); }
    R4E.pid = pid || ''; R4E.step = 3; R4E.mode = 'grid'; R4E.cat = 'sel'; R4E.gq = ''; if (ns) Object.assign(R4E.ns, ns); R4E.lines = rows.map(r => r4eNewLine(r.sku, r.s, r.f)); global.render(); await wait(250); }
  const newest = f => (db.orders || []).filter(f).sort((a, b) => String(b.id).localeCompare(String(a.id)))[0];

  async function r4c() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;

    // 1 · no "Quota ไม่ขาย" on Quota · create order · review queue · the export template
    await login('root'); const f1 = {}; for (const v of ['allocation', 'orderEntry', 'reviewQueue']) { await go(v); f1[v] = !/Quota ไม่ขาย|MARCOM\/KOL/.test(document.body.innerText); }
    Q8.tab = 'ns'; await go('allocation'); f1.nsTab = !/Quota ไม่ขาย/.test(document.body.innerText); Q8.tab = 'ov'; await go('allocation');
    const X = typeof qmXlsRows === 'function' ? qmXlsRows() : { A: [], B: [] }; f1.xls = JSON.stringify(X.A.concat(X.B)); f1.tpl = !/ไม่ขาย|MARCOM|non-sale/i.test(f1.xls); f1.tplKA = X.A.some(r => r.Channel === 'KOL & Affiliate') || !X.A.length; delete f1.xls;
    step('R4C-1 NO-NONSALE-QUOTA (ไม่มีคำว่า "Quota ไม่ขาย" ในหน้า Quota · สร้างออเดอร์ · คิวอนุมัติ · Template Export)', f1.allocation && f1.orderEntry && f1.reviewQueue && f1.nsTab && f1.tpl, f1);

    // 2 · TT sale 30 + free 10 with TT free 100 → after Submit TT free 60 · locked 40
    await login('salesRep', 'sales-tt'); const p2 = db.partners.find(isTT), c2 = poolAt('TT', 100, 60); let f2 = {};
    if (p2 && c2) { await fill('tt', p2.id, [{ sku: c2.sku, s: 30, f: 10 }]); const l0 = qpState('TT', c2.sku); f2 = { sku: c2.sku, free0: c2.free, sum: tx(Q('[data-r4c-pool]')), one: QA(`[data-r4g-sku="${c2.sku}"]`).length === 1 };
      await clk('[data-r4e-submit]', 500); const l1 = qpState('TT', c2.sku); Object.assign(f2, { free1: freeOf('TT', c2.sku), lock: (l1.locked + l1.reserved) - (l0.locked + l0.reserved), ka: qpState(QP_MKT, c2.sku).locked });
      const o = newest(x => x.partner === p2.id && x.entryMode === 'r4:tt'); f2.order = o && o.id; f2.pools = o ? [...new Set(cr7OrderHolds(o.id).map(r4eHoldPool))].join(',') : ''; }
    step('R4C-2 ONE-POOL-SUBMIT (TT ขาย 30 + แถม 10 · Quota TT ว่าง 100 → หลัง Submit ว่าง 60 · ล็อก 40)', c2 && f2.free0 === 100 && /Quota TT: ว่าง 100 → ล็อก 40/.test(f2.sum) && f2.free1 === 60 && f2.lock === 40 && f2.pools === 'TT', f2);

    // 3 · same order with TT free 35 → Submit off · ① / ② at the line
    const c3 = poolAt('TT', 35, 60); let f3 = {};
    if (p2 && c3) { await fill('tt', p2.id, [{ sku: c3.sku, s: 30, f: 10 }]); const l = R4E.lines[0], fx = Q(`[data-r4g-fixrow="${l.k}"]`);
      f3 = { sku: c3.sku, free: c3.free, off: Q('[data-r4e-submit]').disabled, b1: !!(fx && fx.querySelector('[data-r4e-br]')), b2: tx(fx && fx.querySelector('[data-r4g-cut]')), why: tx(Q('[data-r4e-why]')) }; }
    step('R4C-3 ONE-POOL-SHORT (ขาย 30 + แถม 10 · Quota TT ว่าง 35 → Submit ปิด · ① / ② ที่บรรทัด)', c3 && f3.free === 35 && f3.off && f3.b1 && /^②/.test(f3.b2) && /ไม่พอ/.test(f3.why), f3);

    // 4 · KOL 20 → KOL & Affiliate · Tester MT 5 → MT · the Quota page has only the 4 channels · an Other order submits without a quota check
    let f4 = {}; await login('root'); const c4 = poolAt(QP_MKT, 40, 40);
    if (c4) { const k0 = qpState(QP_MKT, c4.sku), m0 = qpState('MT', c4.sku); await fill('ns', '', [{ sku: c4.sku, s: 0, f: 20 }], { type: 'kol', name: 'UAT KOL r4c', phone: '0800000000', address: 'Bangkok', campaign: 'UAT r4c' });
      f4.pool = tx(Q('[data-r4c-pool]')); await clk('[data-r4e-submit]', 500); const k1 = qpState(QP_MKT, c4.sku), m1 = qpState('MT', c4.sku);
      f4.kol = (k1.locked + k1.reserved + k1.used) - (k0.locked + k0.reserved + k0.used); f4.kolMt = (m1.locked + m1.reserved) - (m0.locked + m0.reserved); }
    await login('root'); const pm = db.partners.find(p => isMT(p)), c4b = poolAt('MT', 30, 20);
    if (pm && c4b) { const m0 = qpState('MT', c4b.sku); await fill('ns', pm.id, [{ sku: c4b.sku, s: 0, f: 5 }], { type: 'testerMT', name: '', address: 'Store', campaign: 'UAT r4c tester' });
      f4.tPool = tx(Q('[data-r4c-pool]')); await clk('[data-r4e-submit]', 500); const m1 = qpState('MT', c4b.sku); f4.tester = (m1.locked + m1.reserved + m1.used) - (m0.locked + m0.reserved + m0.used); }
    Q8.tab = 'ov'; await go('allocation'); f4.chs = [...new Set(QA('[data-q8-ch]').map(e => e.dataset.q8Ch))].join(','); f4.heads = QA('thead th').map(tx).filter(x => /^(MT|TT|ECOM|KOL & Affiliate|Other|Direct)$/.test(x)).join(',');
    const po = db.partners.find(p => !qpCh(p.id) && visiblePartner(p) && p.status !== 'inactive'), c4c = (db.productMaster || []).find(m => m.active !== false && cr7Atp(m.sku, null) >= 20);
    if (po && c4c) { f4.otherQ = (db.allocations || []).filter(a => a.partner === po.id && a.status === 'approved').length; await fill('other', po.id, [{ sku: c4c.sku, s: 3, f: 1 }]); f4.noq = !!Q('[data-r4c-noq]'); f4.noBr = !Q('[data-r4e-br]');
      await clk('[data-r4e-submit]', 500); const o = newest(x => x.partner === po.id); f4.other = o && { id: o.id, stage: cr7Stage(o), res: o.submit && o.submit.result, q: o.submit && (o.submit.rows || []).every(r => r.quota == null) }; }
    step('R4C-4 CHANNEL-MAP (KOL 20 → ตัด KOL & Affiliate · Tester MT 5 → ตัด MT · หน้า Quota มีแค่ 4 ช่องทาง · Other Submit ได้โดยไม่เช็ก Quota)',
      c4 && f4.kol === 20 && f4.kolMt === 0 && f4.tester === 5 && f4.heads === 'MT,TT,ECOM,KOL & Affiliate' && f4.other && f4.other.res === 'pass' && f4.other.q && f4.noq && f4.noBr && f4.otherQ === 0, f4);

    // 5 · after the migration: approved = free + locked + used on every row · the old non-sale amounts moved
    cr7QuotaSweep(); const M = db.r4cMig || {}; let rows = 0, bad = 0; const skus = new Set((db.productMaster || []).map(m => m.sku));
    skus.forEach(s => R4C_CH.forEach(ch => { const x = qpState(ch, s); if (!x.approved && !x.locked && !x.used && !x.reserved) return; rows++; if (x.approved !== x.free + x.reserved + x.locked + x.used || x.reserved < 0 || x.locked < 0 || x.used < 0) bad++; }));
    const acc = cr7QuotaCheck(), gifts = cr7NsQuota().filter(q => q.type === 'gift'), moved = gifts.filter(q => q.status === 'migrated').every(q => M.fresh || (db.allocations || []).filter(a => String(a.id).startsWith('AL-' + q.id + '-')).reduce((s, a) => s + a.qty, 0) === q.qty);
    const f5 = { mig: !!M.at, log: (M.log || []).length, rows, bad, acc: acc.ok, giftLeft: gifts.filter(q => q.status === 'approved').length, gifts: gifts.length, moved,
      saleKol: cr7Holds().filter(h => h.r4cSale && h.state !== 'released' && qpNsCh(h) === QP_MKT).length, otherOpen: (db.allocations || []).filter(a => a.status === 'approved' && !qpCh(a.partner)).length };
    step('R4C-5 MIGRATION (หลัง Migrate: อนุมัติ = ว่าง + ล็อก + ใช้แล้ว ทุกแถว · Quota ไม่ขายเดิมย้ายเข้าช่องทาง · Other ปิด Quota)', f5.mig && rows > 0 && !bad && f5.acc && !f5.giftLeft && f5.moved && !f5.saleKol && !f5.otherOpen, f5);

    // 6–10 · Shipping (ops-r4s.js)
    if (typeof S.r4cShip === 'function') (await S.r4cShip()).forEach(r => res.push(r));

    // smoke · every Shipping channel tab · handover · report · Quota · create order · no console error
    await login('root'); const pages = {};
    if (typeof r4sTabs === 'function') for (const c of r4sTabs()) { r4sGo({ ch: c.k }); await wait(200); pages['ship:' + c.k] = !!Q('[data-r4s-table]'); }
    if (typeof r4sOpenHandover === 'function') { r4sOpenHandover(); await wait(250); pages.handover = !!Q('[data-r4s-handover]'); r4sCloseSide(); }
    if (typeof r4sOpenReport === 'function') { r4sOpenReport(); await wait(250); pages.report = !!Q('[data-r4s-report]'); r4sCloseSide(); }
    for (const v of ['allocation', 'orderEntry']) { await go(v); pages[v] = !!document.querySelector('main') && (document.querySelector('main').innerText || '').length > 50; }
    const errs = S.errors.slice(before); step('R4C-SMOKE (การจัดส่งทุกแท็บช่องทาง · ใบส่งมอบ · รายงาน · Quota · สร้างออเดอร์ เปิดได้ · ไม่มี Console error)', Object.values(pages).every(Boolean) && !errs.length, { pages, errors: errs.slice(0, 5) });
    return res;
  }

  /* 6–10 · the Shipping page (ops-r4s.js) */
  async function r4cShip() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info }));
    await login('root'); global.SHIP_NO_PRINT = true; cr7Mock().shippop = 'ok'; r4sReset();
    if (typeof smpBuild === 'function' && !smpOrders().length) smpBuild();   // the UAT data set has 2 shipments: the sample orders give every status
    // packed rows in two channels at least (WMS ready on orders waiting to be picked, as the warehouse would)
    const pickRows = r4sAll().filter(r => r.st === 'pick' && r.doc && fuCan('wms.receive', r.o.partner)), chs = new Set();
    for (const r of pickRows) { if (r4sAll().filter(x => x.st === 'packed').length >= 4 && chs.size >= 2) break; fuMockWMS(r.id, 'ready'); chs.add(r.ch); }
    await go('workQueue');

    // 6 · no KPI cards · 7 channel tabs · tab / chip / head numbers = the rows
    const f6 = { kpi: QA('.fu-kpis,.fu-tabs').length, tabs: QA('.r4s-tab').map(b => b.dataset.r4sCh).join(','), bad: [] };
    const check = where => { const head = +Q('[data-r4s-count]').dataset.r4sCount, rows = r4sRows().length, onTab = +Q('.r4s-tab.on').dataset.n, onChip = +Q('[data-r4s-chips] .r4s-chip.on').dataset.n,
      shown = QA('[data-r4s-row]').length, exp = Math.min(rows, 50); if (!(head === rows && onTab === rows && onChip === rows && shown === exp)) f6.bad.push(`${where} head ${head} tab ${onTab} chip ${onChip} rows ${rows} shown ${shown}`); };
    for (const k of R4S_CHS) { await clk(`.r4s-tab[data-r4s-ch="${k}"]`, 150); check('ch:' + k); }
    await clk('.r4s-tab[data-r4s-ch="all"]', 150);
    for (const k of R4S_CHIPS) { await clk(`[data-r4s-chips] [data-r4s-st="${k}"]`, 150); check('st:' + k); }
    await clk('[data-r4s-chips] [data-r4s-st="todo"]', 150); f6.sum = r4sTabs().slice(1).reduce((s, x) => s + x.n, 0) === r4sTabs()[0].n;
    step('R4C-6 SHIP-LAYOUT (ไม่มีการ์ด KPI · แท็บช่องทาง 7 แท็บ · ตัวเลขแท็บ / ชิป / หัวตาราง = จำนวนแถว)', !f6.kpi && f6.tabs === 'all,MTO,MTC,TT,ON,NS,OT' && !f6.bad.length && f6.sum, f6);

    // 7 · chip names · default ต้องส่ง (after signing in again) · date ทั้งหมด · sort กำหนดส่งก่อน
    await login('warehouse'); await go('workQueue'); const f7 = { chips: QA('[data-r4s-chips] .r4s-chip').map(b => tx(b).replace(/\s*[\d,]+$/, '')).join('|'), on: tx(Q('[data-r4s-chips] .r4s-chip.on')).replace(/\s*[\d,]+$/, ''),
      date: tx(Q('[data-r4s-date].on')), sort: (Q('[data-r4s-sort]') || {}).value, head: QA('.r4s-table thead th').map(tx).slice(1).join('|') };
    step('R4C-7 STATUS-CHIPS (ชิป ต้องส่ง · รอหยิบ · แพ็กแล้ว · จองรถแล้ว · กำลังจัดส่ง · ส่งถึงแล้ว · ⚑ มีปัญหา · ค่าเริ่มต้น ต้องส่ง · วันที่ ทั้งหมด · เรียงกำหนดส่งก่อน)',
      f7.chips === 'ต้องส่ง|รอหยิบ|แพ็กแล้ว|จองรถแล้ว|กำลังจัดส่ง|ส่งถึงแล้ว|⚑ มีปัญหา' && f7.on === 'ต้องส่ง' && f7.date === 'ทั้งหมด' && f7.sort === 'due', f7);

    // 8 · a แพ็กแล้ว row: จองรถ → จองรถแล้ว · ใบปะหน้า column has the print button · no "สถานะจาก WMS"
    await login('root'); await go('workQueue'); const f8 = { wms: /สถานะจาก WMS/.test(document.body.innerText) }; await clk('[data-r4s-chips] [data-r4s-st="packed"]', 200);
    const pr = QA('[data-r4s-row][data-st="packed"]').find(x => x.querySelector('[data-r4s-nx="book"]')); if (pr) { const id = pr.dataset.r4sRow; f8.id = id; f8.btn = tx(pr.querySelector('[data-r4s-nx]')); f8.labelBefore = !!pr.querySelector('[data-r4s-labelbtn]');
      await clk(pr.querySelector('[data-r4s-nx="book"]'), 500); const r = r4sRow(db.orders.find(o => o.id === id)); f8.st = r && r.st; await clk('[data-r4s-chips] [data-r4s-st="booked"]', 200);
      const tr = Q(`[data-r4s-row="${id}"]`); f8.labelAfter = !!(tr && tr.querySelector('[data-r4s-labelbtn]')); f8.next = tr ? tx(tr.querySelector('[data-r4s-nx]')) : ''; }
    step('R4C-8 PACKED-BOOK (แถวแพ็กแล้วมีปุ่ม จองรถ · กดแล้วเป็น จองรถแล้ว · คอลัมน์ใบปะหน้ามีปุ่มพิมพ์ · ไม่มีปุ่ม สถานะจาก WMS)',
      pr && f8.btn === 'จองรถ' && !f8.labelBefore && f8.st === 'booked' && f8.labelAfter && f8.next === 'พิมพ์ใบปะหน้า' && !f8.wms, f8);

    // 9 · two rows ticked → the bulk bar · "จองรถทั้งหมดที่พร้อม" books only the packed rows of the filter
    await clk('[data-r4s-chips] [data-r4s-st="todo"]', 200); await clk('.r4s-tab[data-r4s-ch="all"]', 150); const f9 = {};
    R4S.sel.clear(); global.render(); await wait(150);
    for (let i = 0; i < 2; i++) { const c = QA('[data-r4s-sel]').filter(x => !x.checked)[0]; if (c) await clk(c, 150); }
    f9.bar = tx(Q('[data-r4s-seln]')); f9.btns = QA('[data-r4s-bulkbar] [data-r4s-bulk]').map(b => b.dataset.r4sBulk).join(','); await clk('[data-r4s-bulk="clear"]', 150); f9.cleared = !Q('[data-r4s-bulkbar]');
    const packed = r4sAll().filter(r => r.st === 'packed' && cr7Bookable(r.o)), byCh = {}; packed.forEach(r => (byCh[r.ch] = byCh[r.ch] || []).push(r.id));
    const ch = Object.keys(byCh).sort((a, b) => byCh[b].length - byCh[a].length)[0];
    if (ch) { await clk(`.r4s-tab[data-r4s-ch="${ch}"]`, 200); const inF = byCh[ch], outF = packed.filter(r => r.ch !== ch).map(r => r.id), ba = Q('[data-r4s-bookall]'); f9.ch = ch; f9.n = +ba.dataset.n; f9.inF = inF.length; f9.outF = outF.length;
      await clk(ba, 250); f9.ask = tx(Q('[data-r4s-confirm] p')); await clk('[data-r4s-bookall-ok]', 600); const st = id => r4sRow(db.orders.find(o => o.id === id)).st;
      f9.inAfter = inF.map(st).join(','); f9.outAfter = outF.map(st).join(','); f9.fade = Q('[data-r4s-bookall]').disabled; }
    step('R4C-9 BULK (ติ๊ก 2 แถว → แถบคำสั่ง · จองรถทั้งหมดที่พร้อม จองเฉพาะแถวแพ็กแล้วในตัวกรอง · ยืนยันพร้อมจำนวน · ปุ่มจางเมื่อไม่เหลือ)',
      f9.bar === 'เลือก 2' && f9.btns === 'book,dn,label,hand,clear' && f9.cleared && ch && f9.n === f9.inF && /\d/.test(f9.ask) && f9.inAfter.split(',').every(x => x === 'booked') && (!f9.outF || f9.outAfter.split(',').every(x => x === 'packed')) && f9.fade, f9);

    // 10 · the status badge opens the timeline side panel · ?tab=queue opens with ⚑ มีปัญหา
    await clk('.r4s-tab[data-r4s-ch="all"]', 150); const f10 = {}; const bd = Q('[data-r4s-badge]'); f10.id = bd && bd.dataset.r4sTl; await clk(bd, 350);
    const dw = Q('#cr6Drawer'); f10.panel = !!dw && !dw.hidden && !!dw.querySelector(`[data-r4s-timeline="${f10.id}"]`) && !!dw.querySelector('[data-r4s-tlwms]') && !!dw.querySelector('[data-r4s-tlsp]');
    if (typeof cr6DwClose === 'function') cr6DwClose(); else if (dw) dw.hidden = true;
    await go('orders'); location.hash = '#workQueue?tab=queue'; await wait(500); f10.view = view; f10.chip = tx(Q('[data-r4s-chips] .r4s-chip.on')); f10.hash = location.hash;
    location.hash = '#workQueue?channel=Direct'; await wait(400); f10.direct = tx(Q('.r4s-tab.on')); f10.hash2 = location.hash; r4sGo({ ch: 'all', st: 'todo' }); await wait(200);
    step('R4C-10 TIMELINE-URL (กดป้ายสถานะ → แผง Timeline WMS + Shippop · ?tab=queue เปิดชิป ⚑ มีปัญหา · ?channel=Direct → Other)',
      f10.panel && f10.view === 'workQueue' && /^⚑ มีปัญหา/.test(f10.chip) && /status=problem/.test(f10.hash) && /^Other/.test(f10.direct) && /channel=Other/.test(f10.hash2), f10);
    return res;
  }
  S.r4cShip = r4cShip;
  S.r4c = r4c;
})(window);
