/* tools/uat-r4.js — T0 suite of v1.11.0 (CR Align OMS to Concept Flow R4). Loaded by tools/uat-run.js after tools/uat-stk19.js; adds SupUAT.r4().
   Integrated fixture · 1440 · the 12 checks of the CR + smoke (orders · review queue · Quota · จัดการ Stock open with no console error · approved = free + locked + used on every pair).
   Quantities follow the CR (30 · 10) on a pair that has the room; the CR's "Quota 100" is read as "the free quota before" (numbers are in the info). */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const login = (r, u) => S.login(r, u), tx = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  const pool = (pid, sku) => { const ch = qpCh(pid); return ch ? qpState(ch, sku) : cr7QuotaState(pid, sku); };
  const own = (o, st) => cr7OrderHolds(o.id).filter(h => !st || h.state === st).reduce((s, h) => s + h.qty, 0);
  const price = (pid, sku) => typeof jeRefPrice === 'function' ? jeRefPrice(sku, partner(pid)) : cr7ListPrice(sku);
  const used = new Set();
  /** a partner of the kind × SKU with room: free quota ≥ q and stock ≥ q (not used by an earlier check) */
  function pick(f, q, opt) { opt = opt || {};
    for (const p of db.partners.filter(f).filter(p => visiblePartner(p)))
      for (const m of (db.productMaster || []).filter(m => m.active !== false)) {
        const k = p.id + '|' + m.sku; if (used.has(k)) continue; const free = qpFreeOf(p.id, m.sku), atp = cr7Atp(m.sku, null);
        if (opt.short ? (free >= 1 && atp >= free + opt.short + 2 && r4QuotaForB(p.id, m.sku) * r4Set().borrowPct / 100 >= opt.short + r4NextQuota(p.id, m.sku).loans) : (free >= q && atp >= q)) { used.add(k); return { p, sku: m.sku, free, atp }; } }
    return null; }
  const isTT = p => p.type === 'TT' && !cr7IsDirect(p), isMT = p => p.type === 'MT' && !cr7IsDirect(p);
  function make(pid, lines, extra) { const o = cr7NewOrder(pid, lines, extra || {}); const d = cr7DraftSave(o, cr7DraftNew(o)); const s = d.ok ? cr7SubmitDomain(o) : d; return { o, d, s }; }

  async function r4() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;

    // R4-1 · Submit TT 30 → Stage 2 · free −30 · locked +30 · stock −30
    await login('salesRep', 'sales-tt'); let c = pick(isTT, 40), o1 = null, f1 = { pick: !!c };
    if (c) { const q0 = pool(c.p.id, c.sku), a0 = cr7Atp(c.sku, null); const r = make(c.p.id, [{ sku: c.sku, qty: 30, price: price(c.p.id, c.sku) }]); o1 = r.o; const q1 = pool(c.p.id, c.sku);
      Object.assign(f1, { stage: cr7Stage(o1) === 2, free: q1.free === q0.free - 30, locked: q1.locked === q0.locked + 30, stock: cr7Atp(c.sku, null) === a0 - 30, holds: own(o1, 'locked') === 30, id: /^OR-TT-\d{4}-\d{4}$/.test(o1.id), nums: `${o1.id} ${c.sku} free ${q0.free}→${q1.free} lock ${q0.locked}→${q1.locked} atp ${a0}→${cr7Atp(c.sku, null)}` }); }
    step('R4-1 SUBMIT-LOCK (TT 30 → Stage 2 · ว่าง −30 · ล็อก +30 · ของพร้อมขาย −30 · OR-TT-YYMM-####)', o1 && ['stage', 'free', 'locked', 'stock', 'holds', 'id'].every(k => f1[k]), f1);

    // R4-2 · Admin TT A1 → Stage 3 + D-IV-… · Account A2 → Stage 4 · locked 0 · used 30
    let f2 = {};
    if (o1) { await login('salesAdmin', 'sa-tt'); const a = r4A1(o1); f2.a1 = a.ok && cr7Stage(o1) === 3 && /^D-IV-\d{4}-\d{4}$/.test(o1.draft.no || ''); f2.no = o1.draft.no;
      await login('finance'); const b = r4A2(o1), d = orderDoc(o1); f2.a2 = b.ok && cr7Stage(o1) === 4 && !!(d && d.invoice); f2.used = own(o1, 'locked') === 0 && own(o1, 'used') === 30; f2.iv = d && d.invoice; }
    step('R4-2 A1-A2 (Admin TT ตรวจแล้ว · สร้าง Draft D-IV → Stage 3 · บัญชี อนุมัติ · สร้างเอกสาร → Stage 4 · ล็อก 0 ใช้แล้ว 30)', f2.a1 && f2.a2 && f2.used, f2);

    // R4-3 · no "จอง" (quota) on orders · Quota · จัดการ Stock (จองรถ = truck booking stays)
    await login('root'); const bad = {}; for (const v of ['orders', 'allocation', 'sqStock']) { global.navigate(v); global.render(); await wait(350); const txt = (document.querySelector('main') || document.body).innerText, m = txt.match(/.{0,12}จอง(?!รถ|รอบ|ขนส่ง).{0,12}/g); if (m) bad[v] = m.slice(0, 3); }
    const f3 = { pages: !Object.keys(bad).length, holds: !cr7Holds().some(h => h.state === 'reserved'), bad };
    step('R4-3 NO-RESERVED (ไม่มีคำ / สถานะ จอง ในหน้าออเดอร์ · Quota · จัดการ Stock)', f3.pages && f3.holds, f3);

    // R4-4 · lock runs out (demo button) at Stage 2 → quota back · Stage 1 + flag
    await login('salesRep', 'sales-tt'); c = pick(isTT, 40); let f4 = { pick: !!c };
    if (c) { const q0 = pool(c.p.id, c.sku), r = make(c.p.id, [{ sku: c.sku, qty: 30, price: price(c.p.id, c.sku) }]), o = r.o; f4.s2 = cr7Stage(o) === 2;
      await login('root'); cr6OrderDrawer(o.id); await wait(250); const b = document.querySelector(`#cr6Drawer [data-r4-sim="${o.id}"]`); f4.button = !!b; if (b) b.click(); else r4SimExpire(o); await wait(250);
      const q1 = pool(c.p.id, c.sku); Object.assign(f4, { back: q1.free === q0.free && own(o, 'locked') === 0, stage: cr7Stage(o) === 1, flag: cr7Flags(o).includes('lockExpired'), chip: tx(document.querySelector(`[data-cr6-dw-close]`) ? document.getElementById('cr6Drawer') : null).includes(t('r4Fl_lockExpired')), nums: `${o.id} free ${q0.free}→${q1.free}` }); if (typeof cr6DwClose === 'function') cr6DwClose(); }
    step('R4-4 EXPIRE (จำลองเลย 2 วันทำการที่ Stage 2 → คืนเป็นว่าง · กลับ ร่างออเดอร์ + ป้าย หมดเวลาล็อก)', f4.s2 && f4.button && f4.back && f4.stage && f4.flag, f4);

    // R4-5 · A2 send back → still locked 30 · reject → free at once
    await login('salesRep', 'sales-tt'); c = pick(isTT, 40); let f5 = { pick: !!c };
    if (c) { const q0 = pool(c.p.id, c.sku), o = make(c.p.id, [{ sku: c.sku, qty: 30, price: price(c.p.id, c.sku) }]).o; await login('salesAdmin', 'sa-tt'); r4A1(o); await login('finance');
      const b = r4Back(o, 'PO Ref ไม่ตรง'); f5.back = b.ok && cr7Stage(o) === 3 && own(o, 'locked') === 30 && cr7Flags(o).includes('back'); const x = r4Reject(o, 'ลูกค้ายกเลิก'), q1 = pool(c.p.id, c.sku);
      f5.reject = x.ok && cr7Stage(o) === 'closed' && own(o, 'locked') === 0 && q1.free === q0.free; f5.nums = `${o.id} free ${q0.free}→${q1.free}`; }
    step('R4-5 BACK-REJECT (A2 ตีกลับ → ยังล็อก 30 · ปฏิเสธ → ว่างคืนทันที)', f5.back && f5.reject, f5);

    // R4-6 · MT with the proxy on: Admin MT one click → Stage 3 · history "อนุมัติแทน Sales MT"
    await login('salesAdmin', 'sa-mt'); r4Set().proxyMT = true; c = pick(isMT, 20); let f6 = { pick: !!c };
    if (c) { const r = make(c.p.id, [{ sku: c.sku, qty: 10, price: price(c.p.id, c.sku) }], { externalId: 'PO-R4-006' }), o = r.o;
      f6.proxy = !!r.s.proxy && cr7Stage(o) === 3 && !!(o.draft.a1 && o.draft.a1.proxy); f6.log = (o.events || []).some(e => String(e.detail || '').includes(t('r4Proxy'))); f6.id = /^OR-MT-\d{4}-\d{4}$/.test(o.id) ? o.id : 'bad ' + o.id; }
    step('R4-6 PROXY-MT (เปิดค่าผู้แทน: Admin MT กดปุ่มเดียว → Stage 3 · ประวัติ อนุมัติแทน Sales MT)', f6.proxy && f6.log && /^OR-MT/.test(f6.id || ''), f6);

    // R4-7 · consignment SO → Q-used at once (goods still in the warehouse)
    await login('salesAdmin', 'sa-mt'); c = pick(p => isMT(p) && cr7MtModes(p).includes('consign'), 20); let f7 = { pick: !!c };
    if (c) { const o = make(c.p.id, [{ sku: c.sku, qty: 12, price: price(c.p.id, c.sku) }], { externalId: 'PO-R4-007', mtMode: 'consign' }).o; f7.kind = cr7Kind(o); f7.s3 = cr7Stage(o) === 3;
      await login('finance'); const r = r4A2(o), d = orderDoc(o); f7.so = r.ok && !!(d && d.so) && !d.invoice; f7.used = own(o, 'used') === 12 && own(o, 'locked') === 0 && !cr7OutOfWh(o); f7.no = d && d.so; }
    step('R4-7 CONSIGN-USED (สร้าง SO ฝากขาย → Q-ใช้แล้วทันที ไม่รอของออกคลัง)', f7.kind === 'mt-consign' && f7.s3 && f7.so && f7.used, f7);

    // R4-8 · over quota, stock enough → ① borrow (no override) · approved → submitted · next round lower
    await login('salesRep', 'sales-tt'); c = pick(isTT, 0, { short: 5 }); let f8 = { pick: !!c };
    if (c) { const q = c.free + 5, nq0 = r4NextQuota(c.p.id, c.sku), o = make(c.p.id, [{ sku: c.sku, qty: q, price: price(c.p.id, c.sku) }]).o; f8.short = cr7Stage(o) === 1 && o.submit.result !== 'pass';
      cr7SubmitModal(o.id); await wait(150); const bb = document.querySelector(`#cr7SubmitResult [data-r4-br="ask|${o.id}"]`); f8.button = !!bb && !bb.disabled; f8.noOverride = !document.querySelector('#cr7SubmitResult [data-cr7-opt="override"]');
      if (bb) bb.click(); else r4BorrowAsk(o); await wait(150); const b = r4Borrows().find(x => x.orderId === o.id && x.status === 'pending'); f8.asked = !!b && b.qty === 5;
      if (b) { await login('manager', 'mgr-tt'); const d = r4BorrowDecide(b.id, true); const nq1 = r4NextQuota(c.p.id, c.sku); f8.ok = d.ok && cr7Stage(o) === 2 && own(o, 'locked') === q; f8.next = nq1.loans === nq0.loans + 5; f8.nums = `${o.id} ${c.sku} need ${q} free ${c.free} · next ${nq1.month} ${nq1.base} − ${nq1.loans}`; }
      const m = document.getElementById('modal'); if (m && m.open) m.close(); }
    step('R4-8 BORROW (เกิน Quota ของพอ → ① ขอยืม · อนุมัติแล้ว Submit ผ่าน · รอบหน้าลด · ไม่มี Override)', f8.short && f8.button && f8.noOverride && f8.asked && f8.ok && f8.next, f8);

    // R4-9 · sale 30 + ของแถม 10 (same SKU) → Draft IV: free line 0 · name "(ของแถม)" · reference value kept
    await login('salesRep', 'sales-tt'); c = pick(isTT, 45); let f9 = { pick: !!c };
    if (c) { const o = make(c.p.id, [{ sku: c.sku, qty: 30, price: price(c.p.id, c.sku) }, { sku: c.sku, qty: 10, price: 0, lineType: 'tester', freeType: 'gift' }]).o; await login('salesAdmin', 'sa-tt'); const a = r4A1(o);
      const M = jdModel(o), g = M.lines.find(l => l.freeType === 'gift'), dl = o.draft.lines.find(l => l.freeType === 'gift');
      Object.assign(f9, { a1: a.ok && o.draft.docType === 'IV' && /^D-IV/.test(o.draft.no || ''), line: !!g && g.price === 0 && /\(ของแถม\)$/.test(g.name || ''), ref: !!dl && dl.refValue === Math.round(trMinPrice(c.sku) * 10 * 100) / 100 && dl.refValue > 0, case1: r4Case(o) === 1, name: g && g.name, refValue: dl && dl.refValue }); }
    step('R4-9 GIFT-LINE (ขาย 30 + ของแถม 10 SKU เดิม → Draft IV บรรทัดแถม ราคา 0 · ชื่อ (ของแถม) · เก็บมูลค่าอ้างอิง)', f9.a1 && f9.line && f9.ref && f9.case1, f9);

    // R4-10 · Tester only → Case 2: Draft TS at the lowest sale price · A2 = Sales Manager
    await login('salesRep', 'sales-tt'); c = pick(isTT, 10); let f10 = { pick: !!c };
    if (c) { const o = make(c.p.id, [{ sku: c.sku, qty: 4, price: 0, lineType: 'tester' }]).o; f10.s2 = cr7Stage(o) === 2; await login('salesAdmin', 'sa-tt'); const a = r4A1(o), M = jdModel(o);
      Object.assign(f10, { ts: a.ok && o.draft.docType === 'TS' && /^D-TS/.test(o.draft.no || ''), price: M.lines.every(l => l.price === trMinPrice(l.sku)) && M.lines[0].price > 0, who: r4A2Who(o) === 'mgr' });
      await login('finance'); f10.notAcct = !r4CanA2(o); await login('manager', 'mgr-tt'); const r = r4A2(o), d = orderDoc(o); f10.doc = r.ok && !!(d && d.tsNo); f10.min = trMinPrice(c.sku); }
    step('R4-10 CASE2 (มีแต่ Tester → Draft TS ราคา = ราคาขายต่ำสุด · A2 = Sales Manager ไม่ใช่บัญชี)', f10.s2 && f10.ts && f10.price && f10.who && f10.notAcct && f10.doc, f10);

    // R4-11 · Online: Submit → SO made automatically (Stage 4) · Account queue lists it for the IV
    await login('root'); c = pick(p => cr7Kind({ partner: p.id, channel: 'originWeb' }) === 'online' && !!qpCh(p.id), 4); let f11 = { pick: !!c };
    if (c) { const o = cr7NewOrder(c.p.id, [{ sku: c.sku, qty: 2, price: cr7ListPrice(c.sku) }], { channel: 'originWeb', address: '99/9 ถนนสุขุมวิท แขวงคลองเตย กรุงเทพฯ 10110', phone: '0812345678' }); cr7OnlineAuto(o); const d = orderDoc(o);
      f11.so = cr7Stage(o) === 4 && !!(d && d.so) && own(o, 'used') === 2; f11.id = o.id; await login('finance'); f11.queue = cr7RqIn(o, 'a2'); global.navigate('reviewQueue'); cr7RqTab = 'a2'; global.render(); await wait(300); f11.row = !!document.querySelector(`[data-r4-queue="a2"] [data-r4-row="${o.id}"]`); }
    step('R4-11 ONLINE (Submit → SO อัตโนมัติ Stage 4 · คิวบัญชีมีรายการรอออก IV)', f11.so && f11.queue && f11.row, f11);

    // R4-12 · order Stage filter = 1–6 (R4 names) · PO Ticket: Approve PO → เปิดออเดอร์จาก PO
    await login('salesAdmin', 'sa-mt'); global.navigate('orders'); global.render(); await wait(300);
    const want = [1, 2, 3, 4, 5, 6].map(i => t('r4St' + i)), tabs = [...document.querySelectorAll('main [role=tab], main button')].map(tx), f12 = { names: [1, 2, 3, 4, 5, 6].every(i => t('st_s' + i) === want[i - 1]), tabs: want.every(w => tabs.some(x => x.startsWith(w))) };
    const k = cr7PoTickets().find(x => x.status === 'new' && visiblePartner(partner(x.partner)) && x.files.some(f => f.kind === 'po'));
    if (k) { global.navigate('poTicket'); global.render(); await wait(250); jpoOpen(k.id); await wait(250); const ok = document.querySelector('#modal [data-jpo-ok]'); f12.approveBtn = !!ok; if (ok) ok.click(); await wait(300);
      f12.approved = k.status === 'approved' && !k.orderId; const op = document.querySelector(`#modal [data-r4-po-open="${k.id}"]`) || document.querySelector(`[data-r4-po-open="${k.id}"]`); f12.openBtn = !!op && tx(op) === t('r4PoOpen');
      if (op) op.click(); await wait(300); f12.opened = cr7PoStatus(k) === 'opened' && !!k.orderId && /^OR-M[TC]-\d{4}-\d{4}$/.test(k.orderId); f12.order = k.orderId; if (typeof cr6DwClose === 'function') cr6DwClose(); const m = document.getElementById('modal'); if (m && m.open) m.close(); }
    step('R4-12 STAGES-PO (ตัวกรอง Stage = 1–6 ชื่อ R4 · PO Ticket มี Approve PO และ เปิดออเดอร์จาก PO)', f12.names && f12.tabs && f12.approveBtn && f12.approved && f12.openBtn && f12.opened, f12);

    // smoke · pages open · approved = free + locked + used · no console error
    await login('root'); const pages = {}; for (const v of ['orders', 'reviewQueue', 'allocation', 'sqStock']) { global.navigate(v); global.render(); await wait(300); pages[v] = !!document.querySelector('main') && (document.querySelector('main').innerText || '').length > 50; }
    const qc = cr7QuotaCheck(), errs = S.errors.slice(before);
    step('R4-SMOKE (ออเดอร์ · คิวอนุมัติ · Quota · จัดการ Stock เปิดได้ · อนุมัติ = ว่าง + ล็อก + ใช้แล้ว ทุกคู่ · ไม่มี Console error)', Object.values(pages).every(Boolean) && qc.ok && !errs.length, { pages, quota: qc, errors: errs.slice(0, 3) });
    return res;
  }
  S.r4 = r4;
})(window);
