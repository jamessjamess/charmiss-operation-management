/* tools/uat-panel.js — T0 suite of v1.11.7 (CR "แผงออเดอร์: พื้นที่เดียว ตารางเดียว · ร่างเอกสารตามประเภท (ไม่ผูกชื่อ ERP) · Seed 10 รายการต่อ Stage").
   Loaded by tools/uat-run.js after tools/uat-inbox.js; adds SupUAT.panel(). Integrated fixture · 1440 · the 10 checks of the CR + smoke.
   8 and 9 run first (they read the untouched seed); the others make their own orders when they need one. */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const login = (r, u) => S.login(r, u), tx = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '', Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
  const clk = async (el, ms) => { if (typeof el === 'string') el = Q(el); if (!el) return false; el.click(); await wait(ms || 300); return true; };
  const go = async v => { if (typeof cr6DwClose === 'function') cr6DwClose(); global.navigate(v); global.render(); await wait(350); };
  const D = () => Q('#cr6Drawer'), open = () => { const w = D(); return w && !w.hidden ? w : null; }, cur = () => ((Q('#cr6Drawer [data-r7p]') || { dataset: {} }).dataset.r7p) || '';
  const body = () => Q('#cr6Drawer .cr6-dw-body'), navN = v => { const el = Q(`#sidebar [data-view="${v}"], nav [data-view="${v}"], [data-view="${v}"]`); const m = el && /(\d[\d,]*)\s*$/.exec(tx(el)); return m ? +m[1].replace(/,/g, '') : 0; };
  const seed = (st, f) => (db.orders || []).filter(o => o.sample && r7pInP(o) && cr7Stage(o) === st && (!f || f(o)));
  const MIX = { s1: { mto: 3, mtc: 2, tt: 2, ns: 2, ot: 1 }, s2: { mto: 3, mtc: 2, tt: 2, on: 1, ns: 1, ot: 1 }, s3: { mto: 3, mtc: 1, tt: 3, ns: 2, ot: 1 }, s4: { mto: 3, mtc: 2, tt: 2, on: 2, ns: 1 }, s5: { mto: 3, mtc: 2, tt: 2, on: 2, ot: 1 }, s6: { mto: 3, mtc: 2, tt: 2, on: 2, ns: 1 } };
  const ERP = /tr\s?cloud/i, visText = root => { const c = root.cloneNode(true); c.querySelectorAll('[data-erp-provider],script,style,[hidden],template').forEach(x => x.remove()); return c.textContent || ''; };

  async function panel() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;
    await login('root'); global.SHIP_NO_PRINT = true;
    if (typeof r7pOff === 'function' && r7pOff()) smpRebuild();
    await go('orders');

    // 8 · seed: Stage 1–6 = 10 each (60) · cancelled 2 · the mix of the CR
    const f8 = { tabs: {} }; ['all', 's1', 's2', 's3', 's4', 's5', 's6', 'closed'].forEach(k => { const b = Q(`[data-cr4-tab="${k}"] b`); f8.tabs[k] = b ? +tx(b).replace(/,/g, '') : -1; });
    f8.sum = ['s1', 's2', 's3', 's4', 's5', 's6'].reduce((s, k) => s + f8.tabs[k], 0); f8.mixBad = [];
    Object.entries(MIX).forEach(([k, m]) => { const st = +k.slice(1), got = {}; (db.orders || []).filter(o => r7pInP(o) && cr7Stage(o) === st).forEach(o => { const s = r7pSlot(o); got[s] = (got[s] || 0) + 1; });
      Object.keys(Object.assign({}, m, got)).forEach(s => { if ((m[s] || 0) !== (got[s] || 0)) f8.mixBad.push(k + ':' + s + ' ' + (got[s] || 0) + '/' + (m[s] || 0)); }); });
    f8.must = { s1Free: seed(1, o => getOrderLines(o).some(l => !r4Sale(l)) && cr7Kind(o) !== 'nonsale').length, s1Short: seed(1, o => o.submit && o.submit.result !== 'pass' && !o.waitStock).length, s1Wait: seed(1, o => !!o.waitStock).length,
      s1Po: seed(1, o => /^PO-/.test(o.externalId || '')).length, s2Back: seed(2, o => o.r4 && o.r4.back).length, s2Over: seed(2, o => cr7Due(o) && opsDays(cr7Due(o)) < 0).length, s2Case2: seed(2, o => r4Case(o) === 2).length,
      s3Draft: seed(3, o => !!r7pDraftNo(o)).length, s3Stuck: seed(3, o => r7pStuck(o)).length, s3Case2: seed(3, o => r4Case(o) === 2).length, s5Cour: new Set(seed(5, o => !!o.shippop).map(o => o.shippop.courier)).size,
      s6Pod: seed(6, o => !!o.pod).length, same: (db.orders || []).filter(o => o.sample && r7pInP(o) && getOrderLines(o).some(l => r4Sale(l) && getOrderLines(o).some(x => !r4Sale(x) && x.sku === l.sku))).length };
    const M = f8.must;
    step('PANEL-8 SEED (แท็บ Stage 1–6 = 10 ทุกแท็บ รวม 60 · ยกเลิก 2 · ส่วนผสมตาม CR · มีของแถม / Quota ขาด / รอของ / PO / ตีกลับ / เกินกำหนด / Case 2 / ร่างทุกใบ / ค้างส่ง / ขนส่ง 2 เจ้า / POD)',
      ['s1', 's2', 's3', 's4', 's5', 's6'].every(k => f8.tabs[k] === 10) && f8.sum === 60 && f8.tabs.closed === 2 && !f8.mixBad.length && M.s1Free >= 2 && M.s1Short >= 1 && M.s1Wait >= 1 && M.s1Po >= 4 && M.s2Back >= 1 && M.s2Over === 1 &&
      M.s2Case2 >= 2 && M.s3Draft === 10 && M.s3Stuck >= 1 && M.s3Case2 >= 3 && M.s5Cour >= 2 && M.s6Pod === 10 && M.same >= 2, f8);

    // 9 · quota: อนุมัติ = ว่าง + ล็อก + ใช้แล้ว (nothing reserved) · holds follow the stage · menu / queue / Shipping counts agree
    const f9 = { bad: [], holdBad: [] }; let rows = 0;
    (typeof QP_ALL !== 'undefined' ? QP_ALL : []).forEach(ch => (db.productMaster || []).forEach(m => { const q = qpState(ch, m.sku); if (!(q.approved || q.locked || q.used || q.reserved)) return; rows++;
      if (q.approved !== q.free + q.locked + q.used + q.reserved || q.reserved) f9.bad.push(ch + ':' + m.sku + ' ' + [q.approved, q.free, q.locked, q.used, q.reserved].join('/')); }));
    f9.rows = rows; (cr7Holds() || []).forEach(h => { const o = r7pO(h.orderId); if (!o || !o.sample || !r7pInP(o) || h.state === 'released') return; const s = cr7Stage(o), want = s === 2 || s === 3 ? 'locked' : s >= 4 ? 'used' : 'released'; if (h.state !== want) f9.holdBad.push(o.id + ':' + s + ':' + h.state); });
    await go('reviewQueue'); const tabs = QA('[data-r6i-tab]'); /* the badge counts every tab of the user, รอบ Quota included (v1.11.6) */ f9.tabs = tabs.map(b => b.dataset.r6iTab + '=' + b.dataset.n); f9.tabSum = tabs.reduce((s, b) => s + (+b.dataset.n || 0), 0);
    f9.navQ = navN('reviewQueue'); f9.count = typeof dmoReviewCount === 'function' ? dmoReviewCount() : null;
    const inQ = new Set(); cr7RqTabs().forEach(k => (cr7RqRows(k) || []).forEach(r => inQ.add(r.id || (r.o && r.o.id) || r.orderId)));
    f9.missQ = [...seed(2), ...seed(3)].filter(o => !inQ.has(o.id) && !(o.r4 && o.r4.back) && !r7pStuck(o)).map(o => o.id);   // sent back = with its owner · stuck = waits for a resend, not an approval
    f9.navS = navN('workQueue'); f9.todo = r4sCounts().todo; const shipIds = new Set(r4sAll().filter(r => r.st !== 'done').map(r => r.o.id)); f9.missS = [...seed(4), ...seed(5)].filter(o => !shipIds.has(o.id)).map(o => o.id);
    step('PANEL-9 QUOTA + BADGES (อนุมัติ = ว่าง + ล็อก + ใช้แล้ว ทุกช่องทาง × SKU · Stage 2–3 ล็อก · 4–6 ใช้แล้ว · ตัวเลขเมนูคิว = แถวในคิว · Shipping = งานค้าง · ออเดอร์ seed อยู่ครบ)',
      rows > 0 && !f9.bad.length && !f9.holdBad.length && f9.navQ === f9.tabSum && f9.count === f9.tabSum && !f9.missQ.length && f9.navS === f9.todo && !f9.missS.length, f9);

    // 1 · order no. and งานถัดไป open the same panel · the Draft IV pop-up is gone
    await go('orders'); await clk('[data-cr4-tab="s1"]', 350);
    const f1 = {}, rw = QA('#page tbody tr').find(tr => { const id = (tr.querySelector('[data-cr6-order],.order-id-link[data-order]') || { dataset: {} }); const oid = id.dataset.cr6Order || id.dataset.order; const o = oid && r7pO(oid); return o && cr7Stage(o) === 1 && r7pCanEdit(o) && tr.querySelector('td.ol-next button'); });
    if (rw) { const a = rw.querySelector('[data-cr6-order],.order-id-link[data-order]'); f1.id = a.dataset.cr6Order || a.dataset.order; await clk(a, 450); f1.byNo = cur(); f1.panels = QA('#cr6Drawer .cr6-dw-panel').length; cr6DwClose(); await wait(200);
      const nb = Q(`#page tr [data-cr6-order="${CSS.escape(f1.id)}"]`)?.closest('tr')?.querySelector('td.ol-next button') || rw.querySelector('td.ol-next button'); f1.btn = tx(nb); await clk(nb, 500);
      f1.byNext = cur(); f1.stage = cr7Stage(r7pO(f1.id)); f1.foot = tx(Q('#cr6Drawer [data-r7p-foot] button.primary')); f1.modal = !!Q('#cr7DraftForm') || !!(Q('#modal') && Q('#modal').open);
      cr7Do(f1.id, 'cr7Draft'); await wait(300); f1.viaDo = cur(); f1.modal2 = !!Q('#cr7DraftForm') || !!(Q('#modal') && Q('#modal').open); }
    step('PANEL-1 ONE-DOOR (คลิกเลขออเดอร์ และปุ่มงานถัดไป Submit เปิดแผงเดียวกัน · ปุ่มไม่ทำงานเอง · ไม่มีหน้าต่าง Draft IV)',
      !!rw && f1.byNo === f1.id && f1.byNext === f1.id && f1.viaDo === f1.id && f1.stage === 1 && /Submit/.test(f1.foot) && !f1.modal && !f1.modal2 && f1.panels === 1, f1);

    // 2 · another order replaces the content · one panel · ?order= follows · deep link + old #o/ link open it
    const f2 = {}; const ids = QA('#page tbody tr [data-cr6-order],#page tbody tr .order-id-link[data-order]').map(a => a.dataset.cr6Order || a.dataset.order).filter((x, i, A) => x && A.indexOf(x) === i);
    f2.a = ids[0]; f2.b = ids[1]; await clk(Q(`#page [data-cr6-order="${CSS.escape(f2.a)}"],#page .order-id-link[data-order="${CSS.escape(f2.a)}"]`), 400); f2.first = cur();
    await clk(Q(`#page [data-cr6-order="${CSS.escape(f2.b)}"],#page .order-id-link[data-order="${CSS.escape(f2.b)}"]`), 400); f2.second = cur(); f2.drawers = QA('#cr6Drawer').length; f2.panels = QA('#cr6Drawer .cr6-dw-panel').length;
    f2.url = location.search; f2.side = !!Q('[data-r6i-side]'); cr6DwClose(); await wait(150); f2.closed = location.search;
    const c2 = seed(3)[0]; R7P.booted = false; history.replaceState(null, '', location.pathname + '?order=' + encodeURIComponent(c2.id) + '#orders'); global.render(); await wait(400); f2.deep = cur(); f2.deepWant = c2.id; cr6DwClose(); await wait(150);
    const d2 = seed(4)[0]; location.hash = '#o/' + encodeURIComponent(d2.id); await wait(500); f2.old = cur(); f2.oldUrl = location.search; f2.oldWant = d2.id; cr6DwClose(); await wait(150);
    step('PANEL-2 SWITCH (คลิกออเดอร์อื่นแทนเนื้อหาเดิม · มีแผงเดียว · URL ?order= ตาม · ลิงก์ ?order= และ #o/ เดิมเปิดได้)',
      f2.first === f2.a && f2.second === f2.b && f2.drawers === 1 && f2.panels === 1 && f2.url === '?order=' + encodeURIComponent(f2.b) && !f2.side && !/order=/.test(f2.closed) && f2.deep === f2.deepWant && f2.old === f2.oldWant && /order=/.test(f2.oldUrl), f2);

    // 3 · Stage 1 editing: 72004 again = no new row · ขาย 120 + แถม 10 = one row of 130 · free 80 → ⚠ with ① / ② · price locked
    const f3 = {}; const p3 = db.partners.find(p => p.type === 'MT' && !cr7IsDirect(p) && (db.allocations || []).some(a => a.partner === p.id && a.sku === '72004' && a.status === 'approved')) || db.partners.find(p => p.type === 'MT' && !cr7IsDirect(p));
    const sku3 = '72004', o3 = cr7NewOrder(p3.id, [{ sku: sku3, qty: 6, price: r7pListPrice({ partner: p3.id }, sku3) }], { address: 'UAT 3 ถนนทดสอบ กรุงเทพฯ 10110', phone: '02-000-0003' }); cr7DraftSave(o3, cr7DraftNew(o3)); persist();
    const keepFree = global.r7pFree; global.r7pFree = () => 80;
    try { r7pOpen(o3.id); await wait(350); f3.rows0 = QA('#cr6Drawer [data-r7p-row]').length; const inp = Q('#cr6Drawer [data-r7p-add]'); if (inp) { inp.value = sku3; await clk('#cr6Drawer [data-r7p-addgo]', 350); } f3.rows1 = QA('#cr6Drawer [data-r7p-row]').length;
      const setQ = async (c, v) => { const el = Q(`#cr6Drawer [data-r7p-q="${sku3}|${c}"]`); if (!el) return false; el.value = String(v); el.dispatchEvent(new Event('change', { bubbles: true })); await wait(300); return true; };
      f3.setS = await setQ('sale', 120); f3.setG = await setQ('gift', 10); const r = Q(`#cr6Drawer [data-r7p-row="${sku3}"]`); f3.rows2 = QA('#cr6Drawer [data-r7p-row]').length; f3.tot = tx(r && r.querySelector('[data-r7p-tot]'));
      f3.short = tx(r && r.querySelector('[data-r7p-short]')); f3.borrow = tx(r && r.querySelector('[data-r7p-borrow]')); f3.cut = tx(r && r.querySelector('[data-r7p-cut]')); f3.priceInput = !!Q('#cr6Drawer [data-r7p-pr]'); f3.priceCell = tx(r && r.querySelector('[data-r7p-price]'));
      f3.quota = tx(r && r.querySelector('.r7p-cq')); }
    finally { global.r7pFree = keepFree; }
    step('PANEL-3 STAGE1 (เพิ่ม 72004 ซ้ำไม่เพิ่มแถว · ขาย 120 + แถม 10 = 1 แถว 130 · Quota ว่าง 80 → ⚠ พร้อม ① ยืม / ② ลด · ราคาแก้ไม่ได้)',
      f3.rows0 === 1 && f3.rows1 === 1 && f3.rows2 === 1 && f3.tot === '130' && /50/.test(f3.short) && /①/.test(f3.borrow) && /②.*80/.test(f3.cut) && !f3.priceInput && !!f3.priceCell && /80/.test(f3.quota), f3);

    // 4 · one table · no "Quota ของออเดอร์นี้" · the document chain on one line (Stage 1 here · Stage 3 below)
    const f4 = { s1Tables: QA('#cr6Drawer .cr6-dw-body table').length, quota: !!Q('#cr6Drawer [data-cr7-quota]') || /Quota ของออเดอร์นี้/.test(tx(body())) }; const ch = Q('#cr6Drawer [data-r7p-chain]');
    f4.chainH = ch ? Math.round(ch.getBoundingClientRect().height) : 0; f4.chain = tx(ch); delete R7P.edit[o3.id]; cr6DwClose(); await wait(150);
    r7pOpen(seed(3)[0].id); await wait(350); f4.s3Tables = QA('#cr6Drawer .cr6-dw-body table').length; const ch3 = Q('#cr6Drawer [data-r7p-chain]'); f4.chain3H = ch3 ? Math.round(ch3.getBoundingClientRect().height) : 0; f4.docset = !!Q('#cr6Drawer [data-cr7-docset]');
    step('PANEL-4 ONE-TABLE (ตารางเดียว · ไม่มีตาราง Quota ของออเดอร์นี้ · ชุดเอกสารเป็นบรรทัดเดียว PO → ร่าง → … → CN)',
      f4.s1Tables === 1 && f4.s3Tables === 1 && !f4.quota && !f4.docset && f4.chainH > 0 && f4.chainH <= 44 && f4.chain3H <= 44 && /PO.*ร่าง.*Tracking.*CN/.test(f4.chain), f4);

    // 5 · Stage 3 Case 1 with a gift: ร่างเอกสาร Invoice · header grid 4 columns · the gift on its own line at 0 named (ของแถม) · ดูแบบออเดอร์ = still one table
    const f5 = {}, o5 = seed(3, o => r4Case(o) === 1 && r7pDocType(o) === 'IV' && getOrderLines(o).some(l => !r4Sale(l)))[0];
    if (o5) { f5.id = o5.id; r7pOpen(o5.id); await wait(350); f5.title = tx(Q('#cr6Drawer [data-r7p-title]')); const g = Q('#cr6Drawer [data-r7p-grid]'); f5.cols = g ? getComputedStyle(g).gridTemplateColumns.split(' ').length : 0;
      const fr = Q('#cr6Drawer tr[data-r7p-dl="free"]'); f5.free = tx(fr); f5.freePrice = tx(fr && fr.querySelector('[data-r7p-dprice]')); f5.sale = QA('#cr6Drawer tr[data-r7p-dl="sale"]').length; f5.state = tx(Q('#cr6Drawer [data-r7p-state]'));
      await clk('#cr6Drawer [data-r7p-mode="order"]', 350); f5.tables = QA('#cr6Drawer .cr6-dw-body table').length; f5.orderView = !!Q('#cr6Drawer [data-r7p-table="order"]'); f5.docGone = !Q('#cr6Drawer [data-r7p-doc]');
      await clk('#cr6Drawer [data-r7p-mode="doc"]', 300); f5.back = !!Q('#cr6Drawer [data-r7p-doc]'); }
    step('PANEL-5 DOC-VIEW (Stage 3 Case 1 มีของแถม: หัว ร่างเอกสาร Invoice · ตารางหัวเอกสาร 4 คอลัมน์ · ของแถมแยกบรรทัดราคา 0 ชื่อ (ของแถม) · สลับดูแบบออเดอร์ยังเป็นตารางเดียว)',
      !!o5 && f5.title === 'ร่างเอกสาร Invoice' && f5.cols === 4 && /\(ของแถม\)/.test(f5.free) && f5.freePrice === '0.00' && f5.sale >= 1 && /ยังไม่สร้างเอกสาร|ค้างสร้างเอกสาร/.test(f5.state) && f5.tables === 1 && f5.orderView && f5.docGone && f5.back, f5);

    // 6 · titles by type: MT consignment Case 2 = ร่างเอกสาร Sales Order · สินค้าตัวอย่าง · Online Stage 4 = เอกสาร Sales Order {no}
    const f6 = {}, o6 = seed(3, o => cr7Kind(o) === 'mt-consign' && r4Case(o) === 2)[0], o6b = seed(4, o => cr7Kind(o) === 'online')[0];
    if (o6) { r7pOpen(o6.id); await wait(350); f6.st = tx(Q('#cr6Drawer [data-r7p-title]')); }
    if (o6b) { r7pOpen(o6b.id); await wait(350); f6.on = tx(Q('#cr6Drawer [data-r7p-title]')); f6.onNo = r7pDocNo(o6b); f6.w = Math.round(Q('#cr6Drawer .cr6-dw-panel').getBoundingClientRect().width); }
    const o6c = seed(2)[0]; r7pOpen(o6c.id); await wait(300); f6.w2 = Math.round(Q('#cr6Drawer .cr6-dw-panel').getBoundingClientRect().width); cr6DwClose(); await wait(150);
    step('PANEL-6 TITLES (MT ฝากขาย Case 2 = ร่างเอกสาร Sales Order · สินค้าตัวอย่าง · Online Stage 4 = เอกสาร Sales Order {เลข} · กว้าง 50% / 65%)',
      f6.st === 'ร่างเอกสาร Sales Order · สินค้าตัวอย่าง' && !!f6.onNo && f6.on === 'เอกสาร Sales Order ' + f6.onNo && f6.w >= 900 && f6.w <= 960 && f6.w2 >= 700 && f6.w2 <= 740, f6);

    // 7 · no provider name in the UI or an export · ระบบที่เชื่อมต่อ shows the ERP provider from the config
    const f7 = { hits: {} }; const look = k => { const s = visText(document.body); if (ERP.test(s)) f7.hits[k] = (s.match(/.{0,30}tr\s?cloud.{0,30}/i) || [''])[0]; };
    for (const v of ['overview', 'orders', 'reviewQueue', 'workQueue', 'poTicket', 'orderEntry', 'nonsale', 'access', 'erp']) { if (typeof workCanVisit === 'function' && !workCanVisit(v)) continue; await go(v); await wait(150); look(v); }
    for (const o of [seed(3, r7pStuck)[0], seed(4)[0], seed(1)[0], seed(6)[0]].filter(Boolean)) { r7pOpen(o.id); await wait(300); look('panel:' + o.id); await clk('#cr6Drawer [data-r7p-mode="order"]', 250); look('panel-order:' + o.id); }
    cr6DwClose(); await wait(150);
    const XL = global.XLSX, cap = []; const keepW = XL && XL.writeFile; if (XL) XL.writeFile = wb => { cap.push(wb); };
    try { for (const v of ['orders', 'reviewQueue']) { await go(v); const b = QA('#page button').find(x => /Excel/i.test(tx(x)) || x.matches('[data-xl],[data-r6i-xls]')); if (b) await clk(b, 400); } }
    finally { if (XL) XL.writeFile = keepW; }
    f7.files = cap.length; cap.forEach(wb => Object.values(wb.Sheets || {}).forEach(ws => Object.keys(ws).forEach(k => { const c = ws[k]; if (c && typeof c.v === 'string' && ERP.test(c.v)) f7.hits['xl:' + k] = c.v; })));
    f7.dict = Object.keys(dict.th).filter(k => typeof dict.th[k] === 'string' && ERP.test(dict.th[k])).slice(0, 5);
    await go('erp'); const pv = Q('[data-erp-provider]'); f7.prov = tx(pv); f7.sys = tx(Q('[data-r7p-erp] b'));
    step('PANEL-7 NO-ERP-NAME (ไม่มีคำ TRCLOUD ในทุกหน้า · แผง · Excel · คำแปล · ระบบที่เชื่อมต่อแสดง ผู้ให้บริการ ERP จาก config)',
      !Object.keys(f7.hits).length && !f7.dict.length && f7.files >= 1 && f7.prov === 'ผู้ให้บริการ ERP: ' + ERP_CONFIG.provider && f7.sys === 'ERP (API เอกสาร)', f7);

    // 10 · ถัดไป › at Stage 2 = the next order of the queue, in the same panel
    const f10 = {}; await go('reviewQueue'); cr7RqTab = 'a1'; R6I.chosen = true; await go('reviewQueue');
    const qrows = QA('#page tr[data-r6i-row]').map(r => r.dataset.r6iRow); f10.rows = qrows.length;
    if (qrows.length >= 2) { await clk(Q(`#page tr[data-r6i-row="${CSS.escape(qrows[0])}"] td:last-child`) || Q(`#page tr[data-r6i-row="${CSS.escape(qrows[0])}"]`), 450); f10.first = cur(); f10.stage = cr7Stage(r7pO(f10.first));
      f10.side = !!Q('[data-r6i-side]'); await clk('#cr6Drawer [data-r7p-next]', 450); f10.second = cur(); f10.want = qrows[1]; f10.panels = QA('#cr6Drawer .cr6-dw-panel').length; f10.url = location.search; }
    cr6DwClose(); await wait(150);
    step('PANEL-10 NEXT (คลิกแถวในคิว = แผงออเดอร์ · ถัดไป › ที่ Stage 2 เปิดออเดอร์ถัดไปของคิวในแผงเดิม)',
      f10.rows >= 2 && f10.first === qrows[0] && f10.stage === 2 && !f10.side && f10.second === f10.want && f10.panels === 1 && f10.url === '?order=' + encodeURIComponent(f10.want), f10);

    // smoke · the panel at every stage · full page · create order · Shipping · queue · no console error
    await login('director'); const sm = {};
    for (const st of [1, 2, 3, 4, 5, 6]) { const o = seed(st)[0]; if (!o) { sm['s' + st] = false; continue; } r7pOpen(o.id); await wait(300); sm['s' + st] = cur() === o.id && QA('#cr6Drawer .cr6-dw-body table').length === 1 && !!Q('#cr6Drawer [data-r7p-foot]'); }
    await clk('#cr6Drawer [data-cr6-full]', 400); sm.full = !!(open() && open().classList.contains('r7p-full')) && Math.round(Q('#cr6Drawer .cr6-dw-panel').getBoundingClientRect().width) >= 1400; cr6DwClose(); await wait(150);
    for (const v of ['orderEntry', 'workQueue', 'reviewQueue', 'orders']) { if (typeof workCanVisit === 'function' && !workCanVisit(v)) continue; await go(v); sm[v] = view === v && !!Q('#page').children.length; }
    const errs = S.errors.slice(before); step('PANEL-SMOKE (แผงเปิดได้ทุก Stage · หน้าเต็ม · สร้างออเดอร์ · Shipping · คิว · ไม่มี Console error)', Object.values(sm).every(Boolean) && !errs.length, { sm, errors: errs.slice(0, 5) });
    return res;
  }
  S.panel = panel;
})(window);
