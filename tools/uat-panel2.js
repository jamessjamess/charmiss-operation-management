/* tools/uat-panel2.js — T0 suite of v1.11.8 (+ PANEL2-11: v1.11.9 the รอฉันทำ notice → v1.11.11 the button hidden · PANEL2-12: v1.11.12 list without Quota reads + ↻ ตรวจ Quota) (CR "แผงออเดอร์: หัวสถานะรวม · Quota เป็นป้ายในบรรทัด · ปุ่มอันตรายแยกสี / ระยะ · หน้าเต็มกดอนุมัติได้ · ตัวอย่าง Stage 3").
   Loaded by tools/uat-run.js after tools/uat-panel.js; adds SupUAT.panel2(). Integrated fixture · 1440 · the 10 checks of the CR + smoke.
   The counting checks (9 · 7 · 8) run first on the untouched seed; 1–5 use an own TT order; 6 moves one seed order last. */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const login = (r, u) => S.login(r, u), Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
  const vis = el => el ? (el.innerText || '').replace(/\s+/g, ' ').trim() : '';
  const clk = async (el, ms) => { if (typeof el === 'string') el = Q(el); if (!el) return false; el.click(); await wait(ms || 300); return true; };
  const go = async v => { if (typeof cr6DwClose === 'function') cr6DwClose(); global.navigate(v); global.render(); await wait(350); };
  const tab = async k => { await clk(`[data-cr4-tab="${k}"]`, 400); };
  const cur = () => ((Q('#cr6Drawer [data-r7p]') || { dataset: {} }).dataset.r7p) || '';
  const seed = (st, f) => (db.orders || []).filter(o => o.sample && r7pInP(o) && cr7Stage(o) === st && (!f || f(o)));
  const rowId = tr => { const a = tr.querySelector('[data-cr6-order],.order-id-link[data-order]'); return a ? (a.dataset.cr6Order || a.dataset.order) : ''; };
  const RED = 'rgb(220, 38, 38)';
  function makeTT() { // an own TT order at Stage 2 (Case 1 · address + phone) — made as the TT sales rep
    for (const p of db.partners.filter(p => p.type === 'TT' && !cr7IsDirect(p) && visiblePartner(p)))
      for (const m of (db.productMaster || []).filter(m => m.active !== false && cr7ListPrice(m.sku) > 0)) {
        if (qpFreeOf(p.id, m.sku) < 12 || cr7Atp(m.sku, null) < 40) continue;
        const pr = typeof jeRefPrice === 'function' ? jeRefPrice(m.sku, p) : cr7ListPrice(m.sku);
        const o = cr7NewOrder(p.id, [{ sku: m.sku, qty: 6, price: pr }], { address: 'UAT 8 ถนนทดสอบ กรุงเทพฯ 10110', phone: '02-000-0008' });
        const d = cr7DraftSave(o, cr7DraftNew(o)); if (d && d.ok) cr7SubmitDomain(o); if (cr7Stage(o) === 2) return o;
      }
    return null;
  }

  async function panel2() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;
    await login('root'); global.SHIP_NO_PRINT = true;
    if (typeof r7pOff === 'function' && r7pOff()) smpRebuild();

    // 9 · orders tabs 10 each (60) · menu / Shipping badges · Quota equation
    await go('orders'); const f9 = { tabs: {} };
    ['all', 's1', 's2', 's3', 's4', 's5', 's6', 'closed'].forEach(k => { const b = Q(`[data-cr4-tab="${k}"] b`); f9.tabs[k] = b ? +vis(b).replace(/,/g, '') : -1; });
    f9.sum = ['s1', 's2', 's3', 's4', 's5', 's6'].reduce((s, k) => s + f9.tabs[k], 0); f9.bad = [];
    (typeof QP_ALL !== 'undefined' ? QP_ALL : []).forEach(ch => (db.productMaster || []).forEach(m => { const q = qpState(ch, m.sku); if ((q.approved || q.locked || q.used || q.reserved) && q.approved !== q.free + q.locked + q.used + q.reserved) f9.bad.push(ch + ':' + m.sku); }));
    const navN = v => { const el = Q(`[data-view="${v}"]`); const m = el && /(\d[\d,]*)\s*$/.exec(vis(el)); return m ? +m[1].replace(/,/g, '') : 0; };
    f9.navS = navN('workQueue'); f9.todo = r4sCounts().todo;
    await go('reviewQueue'); f9.navQ = navN('reviewQueue'); f9.qSum = QA('[data-r6i-tab]').reduce((s, b) => s + (+b.dataset.n || 0), 0);
    step('PANEL2-9 SEED (แท็บ ร่าง · รอตรวจ · รออนุมัติเอกสาร · รอจัดส่ง · กำลังจัดส่ง · ส่งถึงแล้ว = 10 ทุกแท็บ รวม 60 · Badge คิว / Shipping ตรง · สมการ Quota ถูกทุกแถว)',
      ['s1', 's2', 's3', 's4', 's5', 's6'].every(k => f9.tabs[k] === 10) && f9.sum === 60 && !f9.bad.length && f9.navS === f9.todo && f9.navQ === f9.qSum, f9);

    // 7 · รออนุมัติเอกสาร: 10 · 9 อนุมัติ · สร้างเอกสาร + 1 สร้างเอกสารอีกครั้ง · จัดส่ง = ยังไม่จัดส่ง · เลขที่เอกสาร = เลข Draft
    await go('orders'); await tab('s3'); const rows7 = QA('#page tbody tr').filter(tr => rowId(tr)), f7 = { rows: rows7.length, btn: {}, ship: [], doc: [] };
    rows7.forEach(tr => { const id = rowId(tr), o = r7pO(id), b = vis(tr.querySelector('td.ol-next button')); f7.btn[b] = (f7.btn[b] || 0) + 1;
      const sh = vis(tr.querySelector('td.ol-ship [data-ol-ship]')); if (sh !== 'ยังไม่จัดส่ง') f7.ship.push(id + ':' + sh);
      const d = vis(tr.querySelector('td.tr-doc')); if (!o || !r7pDraftNo(o) || !d.startsWith(r7pDraftNo(o)) || !/รอ (Invoice|Sales Order)/.test(d)) f7.doc.push(id + ':' + d); });
    f7.stuckFlag = (seed(3, r7pStuck)[0] || {}).id; f7.noTrc = !/ส่งใหม่ \(TRCLOUD\)/.test(document.body.innerText);
    step('PANEL2-7 STAGE3 (แท็บ รออนุมัติเอกสาร 10 รายการ · 9 ปุ่ม อนุมัติ · สร้างเอกสาร · 1 ปุ่ม สร้างเอกสารอีกครั้ง · จัดส่ง = ยังไม่จัดส่ง · เลขที่เอกสาร = เลข Draft + รอ Invoice)',
      f7.rows === 10 && f7.btn['อนุมัติ · สร้างเอกสาร'] === 9 && f7.btn['สร้างเอกสารอีกครั้ง'] === 1 && !f7.ship.length && !f7.doc.length && f7.noTrc, f7);

    // 8 · bulk button by tab · no "ส่งใหม่ (TRCLOUD)" anywhere
    const f8 = { bulk: {} };
    for (const k of ['s1', 's2', 's3', 's4', 'all']) { await tab(k); const b = Q('#bulkConfirmV3'); f8.bulk[k] = b && !b.hidden ? vis(b) : '(hidden)'; }
    f8.dict = Object.keys(dict.th).filter(k => typeof dict.th[k] === 'string' && /TRCLOUD/i.test(dict.th[k])).slice(0, 4); f8.pages = [];
    for (const v of ['orders', 'reviewQueue', 'workQueue', 'overview']) { await go(v); if (/ส่งใหม่ \(TRCLOUD\)|TRCLOUD/i.test(document.body.innerText)) f8.pages.push(v); }
    step('PANEL2-8 BULK (ปุ่มเลือกหลายรายการ: ร่าง = Submit ที่เลือก · รอตรวจ = ตรวจแล้วที่เลือก · รออนุมัติเอกสาร = อนุมัติที่เลือก · แท็บอื่นซ่อน · ไม่พบ ส่งใหม่ (TRCLOUD))',
      f8.bulk.s1 === 'Submit ที่เลือก' && f8.bulk.s2 === 'ตรวจแล้วที่เลือก' && f8.bulk.s3 === 'อนุมัติที่เลือก' && f8.bulk.s4 === '(hidden)' && f8.bulk.all === '(hidden)' && !f8.dict.length && !f8.pages.length, f8);

    // 11 (1.11.11) · "👤 รอฉันทำ" hidden for now: no button · a saved / linked mine=true opens the full list (no notice, every tab = the unfiltered count) and is cleared
    await go('orders'); const f11 = {}, tabsN = () => { const o = {}; QA('[data-cr4-tab]').forEach(b => { const bb = b.querySelector('b'); o[b.dataset.cr4Tab] = bb ? +vis(bb).replace(/,/g, '') : -1; }); return o; };
    f11.off = tabsN(); f11.btn = !!Q('[data-jn-mine]'); ofbState('orders').mine = true; render(); await wait(400);
    f11.on = tabsN(); f11.note = !!Q('[data-r9m-note]') || QA('[data-r9m-of]').length > 0; f11.mine = !!ofbState('orders').mine; f11.btn2 = !!Q('[data-jn-mine]');
    f11.hash = /mine=true/.test(location.hash); f11.saved = /"mine":true/.test(sessionStorage.getItem('ofb.orders') || '');
    f11.help = typeof HP !== 'undefined' && JSON.stringify(HP.orders).includes('รอฉันทำ'); const tb = Q('.cr4-tabs'); f11.fit = tb ? tb.scrollWidth - tb.clientWidth : -1;
    step('PANEL2-11 MINE-OFF (ปุ่ม 👤 รอฉันทำ ซ่อนไว้ก่อน: ไม่มีปุ่ม · สถานะเก่า mine=true เปิดรายการเต็ม ไม่มีแถบแจ้ง · ตัวเลขแท็บเท่าเดิม · ล้างค่าใน URL / แท็บเบราว์เซอร์ · คำอธิบายหน้าไม่พูดถึง · แท็บไม่ล้น)',
      !f11.btn && !f11.btn2 && !f11.note && !f11.mine && !f11.hash && !f11.saved && !f11.help && f11.fit <= 1 && f11.off.all > 0 && JSON.stringify(f11.on) === JSON.stringify(f11.off), f11);

    // 12 (1.11.12) · list: customer = name only · Stage 1 next = Submit, no Quota flags in the list or ⚑ count · filter "ช่องทางขาย" · จัดส่งแล้ว · panel ↻ ตรวจ Quota before Submit
    await go('orders'); const f12 = {}; f12.phone = QA('#page tbody tr[data-ol-row]').some(tr => /\d{2,3}-\d{3}-\d{4}/.test(vis(tr)));
    f12.filt = QA('#page select option').some(o => o.value === 'all' && o.textContent.trim() === 'ช่องทางขาย'); f12.s5 = vis(Q('[data-cr4-tab="s5"]')); f12.old = /กำลังจัดส่ง/.test(document.body.innerText);
    await clk('[data-cr4-tab="s1"]', 400); f12.next = [...new Set(QA('#page tbody td.ol-next').map(vis))]; f12.flags = QA('#page tbody [data-cr7-flag]').map(b => b.dataset.cr7Flag);
    await clk('[data-cr4-tab="flag"]', 400); f12.flagS1 = QA('#page tbody tr[data-ol-row]').filter(tr => cr7Stage(cr7OrderById(tr.dataset.olRow)) === 1).length;
    const q12 = seed(1, o => !r7pIsOther(o) && r7pCalc(o, r7pRows(o), 1).some(r => r.short > 0 && !r.stock) && !(typeof r10Of === 'function' && r10Of(o)))[0];
    if (q12) { f12.id = q12.id; r7pOpen(q12.id); await wait(450); const fb = QA('#cr6Drawer [data-r8p-foot] button'); f12.order = fb.map(b => b.dataset.r12Check ? 'check' : b.hasAttribute('data-r7p-submit') ? 'submit' : '').filter(Boolean).join(',');
      f12.pflag = QA('#cr6Drawer [data-r8p-card] [data-cr7-flag]').map(vis); await clk('#cr6Drawer [data-r12-check]', 500); f12.chk = q12.r12chk; f12.locked = typeof r7pHeld === 'function' ? getOrderLines(q12).reduce((a, l) => a + r7pHeld(q12, l.sku, ['locked']), 0) : -1; f12.stage = cr7Stage(q12); cr6DwClose(); }
    step('PANEL2-12 LIST-LIGHT (ลูกค้าแสดงชื่ออย่างเดียว · Stage 1 งานถัดไป = Submit ไม่มีป้าย Quota ในรายการ / แท็บ มีป้าย · ตัวกรอง ช่องทางขาย · แท็บ จัดส่งแล้ว · แผงมี ↻ ตรวจ Quota ก่อน Submit กดแล้วบอกผล ไม่ล็อก)',
      !f12.phone && f12.filt && /^จัดส่งแล้ว/.test(f12.s5) && !f12.old && f12.next.every(x => /^Submit/.test(x)) && !f12.flags.some(k => ['short', 'waitStock', 'borrow', 'r10wait'].includes(k)) && f12.flagS1 === 0
      && !!q12 && f12.order === 'check,submit' && f12.pflag.some(x => /ไม่พอ/.test(x)) && !!f12.chk && f12.chk.short > 0 && f12.locked === 0 && f12.stage === 1, f12);

    // own TT order at Stage 2 (made by the TT sales rep — its owner)
    await login('salesRep', 'sales-tt'); const own = makeTT(); persist(); const oid = own && own.id;
    const f3 = { id: oid };
    if (own) { await go('orders'); r7pOpen(oid); await wait(450); f3.ownerLeft = QA('#cr6Drawer [data-r8p-left] button').map(vis); f3.ownerRight = QA('#cr6Drawer [data-r8p-right] button').map(vis);
      const cx = Q('#cr6Drawer [data-r8p-left] [data-r8p-m="cx"]'); f3.ownerCxRed = cx ? getComputedStyle(cx).color : ''; f3.ownerWait = vis(Q('#cr6Drawer [data-r7p-wait]')); cr6DwClose(); await wait(150); }

    // 1 · Stage 2 panel: status card (3 lines) under the stepper · documents in it · no chain / Quota table below · no ไม่มีป้าย / pass
    await login('root'); await go('orders'); const f1 = {};
    if (own) { r7pOpen(oid); await wait(450); const kids = [...Q('#cr6Drawer [data-r7p]').children].filter(c => !c.hidden).map(c => c.matches('ol[data-cr7-tl]') ? 'tl' : c.matches('[data-r8p-card]') ? 'card' : c.matches('.tablewrap') ? 'table' : c.matches('[data-r8p-hist]') ? 'hist' : c.className.split(' ')[0]);
      f1.kids = kids.join(' '); f1.cardAfterTl = kids.indexOf('card') === kids.indexOf('tl') + 1; f1.lines = ['l1', 'l2', 'l3'].map(k => !!Q(`#cr6Drawer [data-r8p-card] [data-r8p-${k}]`));
      f1.l2 = vis(Q('#cr6Drawer [data-r8p-l2]')); f1.l3 = vis(Q('#cr6Drawer [data-r8p-l3]')); f1.chain = !!Q('#cr6Drawer [data-r7p-chain]'); f1.quota = !!Q('#cr6Drawer [data-cr7-quota]') || /Quota ของออเดอร์นี้/.test(vis(Q('#cr6Drawer')));
      f1.words = (vis(Q('#cr6Drawer')).match(/ไม่มีป้าย|\bpass\b|ชุดเอกสาร/g) || []); }
    step('PANEL2-1 STATUS-CARD (Stage 2: การ์ดสถานะ 3 บรรทัดใต้ Stepper · ชุดเอกสารอยู่ในการ์ดบนสุด · ไม่มีส่วน ชุดเอกสาร / Quota ของออเดอร์นี้ ท้ายแผง · ไม่มีคำ ไม่มีป้าย / pass)',
      !!own && f1.cardAfterTl && f1.lines.every(Boolean) && /ถึงคิวคุณ — Approve 1/.test(f1.l2) && /PO .*Draft .*Invoice .*Tracking/.test(f1.l3) && !f1.chain && !f1.quota && !f1.words.length, f1);

    // 2 · Quota tag: Stage 2 Q-ล็อก n + tooltip ช่องทาง × SKU · Stage 4 Q-ใช้แล้ว
    const f2 = {}; if (own) { const tg = Q('#cr6Drawer [data-r8p-qt]'), l = getOrderLines(own)[0]; f2.tag = vis(tg); f2.tip = tg && tg.title; f2.want = 'Q-ล็อก ' + n(l.qty); }
    const o4 = seed(4, o => !r7pIsOther(o))[0]; if (o4) { r7pOpen(o4.id); await wait(400); f2.s4 = vis(Q('#cr6Drawer [data-r8p-qt]')); f2.s4doc = vis(Q('#cr6Drawer [data-r7p-dl] [data-r8p-qt]')); }
    if (own) { r7pOpen(oid); await wait(400); }
    step('PANEL2-2 QUOTA-TAG (บรรทัด Stage 2 ป้าย Q-ล็อก n · Hover = TT × SKU · อนุมัติ · ล็อก · ใช้แล้ว · ว่าง (ไม่มีคำ คู่ค้า × SKU) · Stage 4 ป้าย Q-ใช้แล้ว)',
      f2.tag === f2.want && /^TT × \d+ · อนุมัติ [\d,]+ · ล็อก [\d,]+ · ใช้แล้ว [\d,]+ · ว่าง [\d,]+$/.test(f2.tip || '') && /^Q-ใช้แล้ว \d/.test(f2.s4 || '') && /^Q-ใช้แล้ว/.test(f2.s4doc || ''), f2);

    // 3 · A1 approver: left ปฏิเสธ (red) · right ตีกลับ + ตรวจแล้ว · สร้าง Draft · no ขอยกเลิก — the owner sees ขอยกเลิก (red) instead
    if (own) { f3.left = QA('#cr6Drawer [data-r8p-left] button').map(vis); f3.right = QA('#cr6Drawer [data-r8p-right] button').map(vis); const rj = Q('#cr6Drawer [data-r8p-m="rej"]'); f3.rejRed = rj ? getComputedStyle(rj).color : '';
      f3.cx = !!Q('#cr6Drawer [data-r8p-foot] [data-r8p-m="cx"]'); const fr = Q('#cr6Drawer [data-r8p-foot]').getBoundingClientRect(), b = Q('#cr6Drawer [data-r8p-m="back"]').getBoundingClientRect(), m = Q('#cr6Drawer [data-r7p-main]').getBoundingClientRect();
      f3.gap = Math.round(m.left - b.right); f3.leftEdge = Math.round(rj.getBoundingClientRect().left - fr.left); f3.rightEdge = Math.round(fr.right - m.right); }
    step('PANEL2-3 BUTTONS (ผู้อนุมัติ A1: ซ้าย ปฏิเสธ สีแดง · ขวา ตีกลับ ┊ ตรวจแล้ว · สร้าง Draft เว้น ≥ 24px · ไม่มี ขอยกเลิก · เจ้าของออเดอร์เห็น ขอยกเลิก สีแดง)',
      !!own && f3.left.join('|') === 'ปฏิเสธ' && f3.right.join('|') === 'ตีกลับ|ตรวจแล้ว · สร้าง Draft' && f3.rejRed === RED && !f3.cx && f3.gap >= 24 && f3.leftEdge < 40 && f3.rightEdge < 40 &&
      f3.ownerLeft.join('|') === 'ขอยกเลิก' && f3.ownerCxRed === RED && !f3.ownerRight.includes('ปฏิเสธ') && !!f3.ownerWait, f3);

    // 4 · meaning line follows hover · ปฏิเสธ → dialog: meaning + Quota to give back · no reason = cannot confirm
    const f4 = {}; if (own) { f4.def = vis(Q('#cr6Drawer [data-r8p-desc]')); Q('#cr6Drawer [data-r8p-m="back"]').dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); f4.hover = vis(Q('#cr6Drawer [data-r8p-desc]'));
      Q('#cr6Drawer [data-r8p-m="back"]').dispatchEvent(new MouseEvent('mouseout', { bubbles: true, relatedTarget: Q('#cr6Drawer .cr6-dw-body') })); f4.back = vis(Q('#cr6Drawer [data-r8p-desc]'));
      await clk('#cr6Drawer [data-r8p-act="rej"]', 300); const d = Q('#r8pDlg'); f4.open = !!(d && d.open); f4.title = vis(d.querySelector('h3')); f4.effect = vis(d.querySelector('[data-r8p-effect]')); f4.free = vis(d.querySelector('[data-r8p-free]'));
      const ok = d.querySelector('[data-r8p-ok]'); f4.disabled = ok.disabled; ok.click(); await wait(200); f4.stillOpen = d.open; f4.stage = cr7Stage(own);
      const sel = d.querySelector('[data-r8p-why]'); sel.value = 'cust'; sel.dispatchEvent(new Event('change', { bubbles: true })); f4.enabled = !ok.disabled; await clk(d.querySelector('[data-r8p-no]'), 200); f4.closed = !d.open; f4.stage2 = cr7Stage(own); }
    const ln = own && getOrderLines(own)[0];
    step('PANEL2-4 DIALOG (Hover ตีกลับ → บรรทัดคำอธิบายเปลี่ยน · กด ปฏิเสธ → Dialog ความหมาย + จะคืน Quota · ไม่ใส่เหตุผลกดยืนยันไม่ได้)',
      !!own && /ตรวจแล้ว · สร้าง Draft =/.test(f4.def) && /ส่งกลับให้/.test(f4.hover) && f4.back === f4.def && f4.open && f4.title === 'ไม่อนุมัติ และปิดออเดอร์นี้' && /คืนทันที/.test(f4.effect) &&
      f4.free === 'จะคืน Quota: ' + ln.sku + ' ' + n(ln.qty) && f4.disabled && f4.stillOpen && f4.stage === 2 && f4.enabled && f4.closed && f4.stage2 === 2, f4);

    // 5 · ⤢ เปิดเต็มหน้า sits next to × · not in the bottom bar
    const f5 = {}; if (own) { const fb = Q('#cr6Drawer [data-r8p-full]'), x = Q('#cr6Drawer .cr6-dw-head [data-cr6-dw-close]'); f5.full = vis(fb); f5.inHead = !!(fb && fb.closest('.cr6-dw-head'));
      const a = fb.getBoundingClientRect(), b = x ? x.getBoundingClientRect() : { left: 0 }; f5.dx = Math.round(b.left - a.right); f5.footFull = !!Q('#cr6Drawer [data-r8p-foot] [data-cr6-full]'); f5.dy = Math.round(Math.abs(a.top - b.top)); }
    step('PANEL2-5 FULL-BTN (ปุ่ม ⤢ เปิดเต็มหน้า อยู่ในหัวแผงข้าง × · ท้ายแผงไม่มีปุ่มนี้)', f5.full === '⤢ เปิดเต็มหน้า' && f5.inHead && f5.dx >= 0 && f5.dx <= 60 && f5.dy <= 24 && !f5.footFull, f5);
    cr6DwClose(); await wait(150);

    // 10 · กำลังจัดส่ง / รอจัดส่ง: one button ไป Shipping → · Shipping lights the row + opens its Timeline · no Timeline / บันทึกผล / จองรอบรถ on the orders page
    await go('orders'); const f10 = { cells: {} };
    for (const k of ['s4', 's5']) { await tab(k); f10.cells[k] = QA('#page tbody tr').filter(tr => rowId(tr)).map(tr => [...tr.querySelectorAll('td.ol-next button')].map(vis).join('+')); }
    f10.bad = QA('#page button').filter(b => !b.hidden && b.offsetParent && /Timeline จัดส่ง|บันทึกผล \/ ส่งมอบ|จองรอบรถ/.test(b.textContent)).map(vis);
    const g = Q('#page tbody [data-r8p-ship]'), gid = g && g.dataset.r8pShip; if (g) { await clk(g, 900); }
    const hl = Q('#page tr.r8p-hl'); f10.view = view; f10.hash = location.hash; f10.hl = hl && hl.dataset.r8pHl; f10.want = gid; f10.tl = !!Q('#cr6Drawer:not([hidden])') && vis(Q('#cr6DwTitle')).includes(gid || '#');
    step('PANEL2-10 SHIPPING (แท็บ รอจัดส่ง / กำลังจัดส่ง: งานถัดไปปุ่มเดียว ไป Shipping → · กดแล้ว Shipping ไฮไลต์ออเดอร์ + เปิด Timeline · ไม่มีปุ่ม Timeline จัดส่ง / บันทึกผล / ส่งมอบ / จองรอบรถ)',
      ['s4', 's5'].every(k => f10.cells[k].length === 10 && f10.cells[k].every(c => c === 'ไป Shipping →')) && !f10.bad.length && f10.view === 'workQueue' && f10.hl === gid && !!gid && f10.hash === '#workQueue?order=' + encodeURIComponent(gid) && f10.tl, f10);
    if (typeof cr6DwClose === 'function') cr6DwClose();

    // 6 · full page of a Stage 2 order: ตรวจแล้ว · สร้าง Draft works there → Stage 3 · stays on the full page · no ทำงานต่อในแผงออเดอร์
    const f6 = {}, o6 = seed(2, o => !r7pIsOther(o) && cr7Kind(o) !== 'online' && !(o.r4 && o.r4.back) && r4CanA1(o) && !(typeof r4bOneStep === 'function' && r4bOneStep(o)))[0];
    if (o6) { f6.id = o6.id; await go('orders'); openOrderWorkspace(o6.id); await wait(500); f6.full = Q('#cr6Drawer').classList.contains('r7p-full'); f6.w = Math.round(Q('#cr6Drawer .cr6-dw-panel').getBoundingClientRect().width);
      f6.head = vis(Q('#cr6DwTitle')); f6.old = /ทำงานต่อในแผงออเดอร์/.test(document.body.innerText); await clk('#cr6Drawer [data-r7p-main]', 800); f6.stage = cr7Stage(o6); f6.still = cur() === o6.id && Q('#cr6Drawer').classList.contains('r7p-full') && !Q('#cr6Drawer').hidden;
      f6.title = vis(Q('#cr6Drawer [data-r7p-title]')); f6.old2 = /ทำงานต่อในแผงออเดอร์/.test(document.body.innerText); }
    step('PANEL2-6 FULL-PAGE (หน้าเต็ม = แผงเต็มความกว้าง · หัว ← กลับรายการออเดอร์ / ⤡ เปิดในแผง · กด ตรวจแล้ว · สร้าง Draft → Stage 3 อยู่หน้าเดิม · ไม่มีปุ่ม ทำงานต่อในแผงออเดอร์)',
      !!o6 && f6.full && f6.w >= 1400 && /← กลับรายการออเดอร์/.test(f6.head) && /⤡ เปิดในแผง/.test(f6.head) && !f6.old && f6.stage === 3 && f6.still && /^ร่างเอกสาร/.test(f6.title || '') && !f6.old2, f6);
    if (typeof r8pToList === 'function') r8pToList(); await wait(200);

    // smoke · panel + full page at every stage · queue · Shipping · no console error
    const sm = {};
    for (const st of [1, 2, 3, 4, 5, 6]) { const o = seed(st)[0]; if (!o) { sm['s' + st] = false; continue; }
      r7pOpen(o.id); await wait(300); const p = cur() === o.id && !!Q('#cr6Drawer [data-r8p-card]') && !!Q('#cr6Drawer [data-r8p-foot]');
      cr6DwClose(); await wait(100); openOrderWorkspace(o.id); await wait(350); sm['s' + st] = p && cur() === o.id && Q('#cr6Drawer').classList.contains('r7p-full'); r8pToList(); await wait(150); }
    for (const v of ['reviewQueue', 'workQueue', 'orders']) { await go(v); sm[v] = view === v && !!Q('#page').children.length; }
    const errs = S.errors.slice(before); step('PANEL2-SMOKE (แผง + หน้าเต็มทุก Stage · คิวตรวจ / อนุมัติ · Shipping · ไม่มี Console error)', Object.values(sm).every(Boolean) && !errs.length, { sm, errors: errs.slice(0, 5) });
    return res;
  }
  S.panel2 = panel2;
})(window);
