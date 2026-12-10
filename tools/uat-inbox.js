/* tools/uat-inbox.js — T0 suite of v1.11.6 (CR "หน้ารายการรอตรวจสอบและอนุมัติ → กล่องงานรออนุมัติของฉัน"). Loaded by tools/uat-run.js after tools/uat-role.js;
   adds SupUAT.inbox(). Integrated fixture · 1440 · the 9 checks of the CR + smoke (Sales Director opens every tab · Home · orders · no console error). */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const login = (r, u) => S.login(r, u), tx = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '', Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
  const clk = async (el, ms) => { if (typeof el === 'string') el = Q(el); if (!el) return false; el.click(); await wait(ms || 250); return true; };
  const go = async v => { global.navigate(v); global.render(); await wait(300); };
  const used = new Set(), price = (pid, sku) => typeof jeRefPrice === 'function' ? jeRefPrice(sku, partner(pid)) : cr7ListPrice(sku);
  function pick(f, q, opt) { opt = opt || {};
    for (const p of db.partners.filter(f).filter(p => visiblePartner(p)))
      for (const m of (db.productMaster || []).filter(m => m.active !== false)) {
        const k = p.id + '|' + m.sku; if (used.has(k)) continue; const free = qpFreeOf(p.id, m.sku), atp = cr7Atp(m.sku, null);
        const pct = +r4Set().borrowPct; if (opt.short ? (free >= 1 && free <= 400 && atp >= free + opt.short + 2 && (!pct || r4QuotaForB(p.id, m.sku) * pct / 100 >= opt.short + r4NextQuota(p.id, m.sku).loans)) : (free >= q && atp >= q)) { used.add(k); return { p, sku: m.sku, free, atp }; } }
    return null; }
  function make(pid, lines, extra) { const o = cr7NewOrder(pid, lines, Object.assign({ address: 'UAT 1 ถนนทดสอบ กรุงเทพฯ' }, extra || {})); const d = cr7DraftSave(o, cr7DraftNew(o)); const s = d.ok ? cr7SubmitDomain(o) : d; return { o, d, s }; }
  const isTT = p => p.type === 'TT' && !cr7IsDirect(p);
  const tabN = k => +((Q(`[data-r6i-tab="${k}"]`) || { dataset: {} }).dataset.n || 0);
  const row = id => Q(`[data-r6i-row="${CSS.escape(id)}"]`);
  const ready = async () => { await go('reviewQueue'); await wait(100); };

  async function inbox() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length, keepLock = r4Set().lockDays;
    await login('root'); global.SHIP_NO_PRINT = true; if (typeof smpBuild === 'function' && !smpOrders().length) smpBuild();
    // own TT orders at Stage 2 (Case 1 · address set) so the checks below do not depend on the sample set
    await login('salesRep', 'sales-tt'); const mine = [];
    for (let i = 0; i < 7; i++) { const c = pick(isTT, 6); if (!c) break; const m = make(c.p.id, [{ sku: c.sku, qty: 6, price: price(c.p.id, c.sku) }]); if (cr7Stage(m.o) === 2) mine.push(m.o); }

    // 1 · บัญชี: one tab (no tab bar) · menu badge = rows
    await login('root'); mine.slice(0, 2).forEach(o => r4A1(o)); persist();
    await login('finance'); await ready(); const f1 = { bar: !!Q('.r6i-tabs'), one: tx(Q('.r6i-one')), now: Q('[data-r6i]').dataset.r6iTabNow, rows: QA('[data-r6i-row]').length, badge: tx(Q('button[data-view="reviewQueue"] .sq-badge')), stage3: mine.slice(0, 2).map(o => cr7Stage(o)).join(',') };
    step('INBOX-1 ACCOUNT (บัญชีเห็นแท็บเดียว รออนุมัติเอกสาร · ไม่มีแถบแท็บ · Badge เมนู = จำนวนแถว)', !f1.bar && f1.one === 'รออนุมัติเอกสาร' && f1.now === 'a2' && f1.rows >= 2 && f1.badge === String(f1.rows), f1);

    // 2 · Admin TT: only TT rows · no A1 / A2 / Direct on the page
    await login('salesAdmin', 'sa-tt'); await ready(); const pg = Q('#page');
    const f2 = { now: Q('[data-r6i]').dataset.r6iTabNow, rows: QA('[data-r6i-row]').length, flows: [...new Set(QA('[data-r6i-row] td:nth-child(4)').map(td => td.firstChild.textContent.trim()))].join(','), chips: QA('[data-r6i-ch]').map(b => b.dataset.r6iCh).join(','), words: ['A1', 'A2', 'Direct'].filter(w => new RegExp('\\b' + w + '\\b').test(pg.innerText)) };
    step('INBOX-2 ADMIN-TT (แท็บ รอตรวจออเดอร์ เฉพาะ TT · ไม่มีคำ A1 / A2 / Direct ในหน้า)', f2.now === 'a1' && f2.rows > 0 && f2.flows === 'TT' && !/mto|mtc|on|ot/.test(f2.chips) && !f2.words.length, f2);

    // 3 · no stage chip under the order no. · ฿ and pieces apart · no all-"—" column
    await login('root'); cr7RqTab = 'a1'; await ready();
    const heads = QA('[data-r6i-table] thead th').map(tx), R3 = QA('[data-r6i-row]'), dash = heads.map((h, i) => i && R3.length && R3.every(r => tx(r.children[i]) === '—') ? h : null).filter(Boolean);
    const f3 = { heads: heads.join('|'), chip: R3.some(r => /รอตรวจออเดอร์/.test(tx(r.children[1])) || r.children[1].querySelector('.cr7-stage,.stage-chip')), dash, rows: R3.length };
    step('INBOX-3 COLUMNS (ไม่มีป้าย รอตรวจออเดอร์ ใต้เลข · คอลัมน์ มูลค่า ฿ กับ ชิ้น แยกกัน · ไม่มีคอลัมน์ที่เป็น — ทุกแถว)', !f3.chip && heads.includes('มูลค่า ฿') && heads.includes('ชิ้น') && !heads.some(h => /เหลือเวลา/.test(h)) && !dash.length && f3.rows > 0, f3);

    // 4 · lock age empty → no "เหลือ" line · 2 → "เหลือ x วัน"
    r4Set().lockDays = null; await ready(); const f4 = { off: QA('[data-r6i-left]').length };
    r4Set().lockDays = 2; await ready(); f4.on = QA('[data-r6i-left]').length; f4.txt = tx(Q('[data-r6i-left]')); r4Set().lockDays = keepLock; await ready();
    step('INBOX-4 LOCK-AGE (อายุล็อกว่าง → ไม่มีบรรทัด เหลือ · ตั้ง 2 → มีบรรทัด เหลือ x วัน)', f4.off === 0 && f4.on > 0 && /^เหลือ \d+ วัน$/.test(f4.txt), f4);

    // 5 · price ≠ price list → ⚠ · faded checkbox · select-page skips it · its main button still works
    const o5 = mine[2], sku5 = getOrderLines(o5)[0].sku, RL = global.r6iList; global.r6iList = (sku, p) => sku === sku5 ? RL(sku, p) + 10 : RL(sku, p); await ready();   // the price list moves · the order line stays (editing the line would undo the Submit)
    const r5 = row(o5.id), f5 = { chk: r5 && r5.querySelector('[data-r6i-chk]').dataset.r6iChk, why: r5 && r5.querySelector('[data-r6i-chk]').title, dis: r5 && r5.querySelector('[data-r6i-sel]').disabled, main: !!(r5 && r5.querySelector('[data-r6i-ok]') && !r5.querySelector('[data-r6i-ok]').disabled) };
    const all = Q('[data-r6i-all]'); all.checked = true; all.dispatchEvent(new Event('change', { bubbles: true })); await wait(250);
    f5.sel = R6I.sel.size; f5.inSel = R6I.sel.has(o5.id); f5.okRows = QA('[data-r6i-row]').filter(r => !r.querySelector('[data-r6i-sel]').disabled).length;
    R6I.sel.clear(); global.r6iList = RL; await ready();
    step('INBOX-5 CHECK-PRICE (ราคาไม่ตรง Price List → ⚠ · Checkbox จาง · เลือกทั้งหน้าไม่เลือกแถวนี้ · ปุ่มหลักยังกดได้)', +f5.chk >= 1 && /Price List/.test(f5.why || '') && f5.dis && f5.main && !f5.inSel && f5.sel === f5.okRows - 0 && f5.sel > 0, f5);

    // 6 · pick 3 passing rows → "อนุมัติที่เลือก (3)" → all 3 move on · tab count −3
    await ready(); const ids6 = mine.slice(3, 6).map(o => o.id).filter(id => row(id) && !row(id).querySelector('[data-r6i-sel]').disabled), n0 = tabN('a1');
    for (const id of ids6) { const cb = row(id).querySelector('[data-r6i-sel]'); cb.checked = true; cb.dispatchEvent(new Event('change', { bubbles: true })); await wait(200); }
    const f6 = { ids: ids6.join(','), btn: tx(Q('[data-r6i-bulk]')) }; await clk('[data-r6i-bulk]', 300); f6.ask = tx(Q('[data-r6i-confirm] p')); await clk('[data-r6i-bulk-ok]', 400);
    f6.stages = ids6.map(id => cr7Stage(cr7OrderById(id))).join(','); f6.n0 = n0; f6.n1 = tabN('a1');
    step('INBOX-6 BULK (เลือก 3 แถว ✓ → อนุมัติที่เลือก (3) → ทั้ง 3 ไป Stage ถัดไป · ตัวเลขแท็บลด 3)', ids6.length === 3 && f6.btn === '✓ อนุมัติที่เลือก (3)' && /3 รายการ/.test(f6.ask) && f6.stages.split(',').every(s => +s > 2) && f6.n1 === f6.n0 - 3, f6);

    // 7 · row click → side panel (lines · checks · chain) · ถัดไป › → next row · ตีกลับ needs a reason
    R6I.sort = 'due'; await ready(); const first = QA('[data-r6i-row]')[0], id7 = first.dataset.r6iRow, nx7 = (QA('[data-r6i-row]')[1] || { dataset: {} }).dataset.r6iRow;
    await clk(first.querySelector('td:nth-child(3)'), 300); const sd = Q('[data-r6i-side]');
    const f7 = { open: sd && sd.dataset.r6iSide, lines: sd ? sd.querySelectorAll('[data-r6i-lines] tbody tr').length : 0, cks: sd ? sd.querySelectorAll('[data-r6i-ck]').length : 0, chain: tx(sd && sd.querySelector('[data-r6i-chain]')), hl: first.isConnected ? null : (row(id7) || {}).className, w: sd ? Math.round(sd.getBoundingClientRect().width) : 0 };
    await clk('[data-r6i-side] [data-r6i-next]', 300); f7.next = (Q('[data-r6i-side]') || { dataset: {} }).dataset.r6iSide; f7.want = nx7;
    const o7 = cr7OrderById(f7.next), P = global.prompt; global.prompt = () => ''; await clk('[data-r6i-side] [data-r6i-back]', 300); f7.noReason = !(o7.r4 && o7.r4.back) && cr7Stage(o7) === 2;
    global.prompt = () => 'UAT ตีกลับ ราคาไม่ชัด'; await clk('[data-r6i-side] [data-r6i-back]', 300); global.prompt = P; f7.back = !!(o7.r4 && o7.r4.back) && /UAT/.test(o7.r4.back.reason);
    step('INBOX-7 SIDE (คลิกแถว → แผงข้างแสดงบรรทัด + เช็ก + สายอนุมัติ · ถัดไป › ไปแถวถัดไป · ตีกลับต้องใส่เหตุผล)',
      f7.open === id7 && f7.lines > 0 && f7.cks >= 5 && /Submit/.test(f7.chain) && /ตรวจออเดอร์/.test(f7.chain) && f7.w >= 440 && f7.w <= 500 && f7.next === nx7 && f7.noReason && f7.back, f7);

    // 8 · borrow request → the channel Sales Manager's tab คำขอยืม Quota (1 row) · approve → order to รอตรวจออเดอร์
    await login('salesRep', 'sales-tt'); const c8 = pick(isTT, 0, { short: 5 }), f8 = { pick: !!c8 };
    if (c8) { const o8 = make(c8.p.id, [{ sku: c8.sku, qty: c8.free + 5, price: price(c8.p.id, c8.sku) }]).o; f8.short = cr7Stage(o8) === 1; const a = r4BorrowAsk(o8); f8.asked = a.ok;
      await login('manager', 'mgr-tt'); R6I.chosen = false; await ready(); f8.tab = tabN('borrow'); cr7RqTab = 'borrow'; await ready();
      f8.rows = QA(`[data-r6i-border="${CSS.escape(o8.id)}"]`).length; f8.all = QA('[data-r6i-brow]').length; f8.head = tx(Q('[data-r6i-count]'));
      await clk(`[data-r6i-border="${CSS.escape(o8.id)}"] [data-r4-br^="ok|"]`, 400); f8.stage = cr7Stage(o8); f8.inA1 = r4InA1 ? (await login('root'), r4InA1(o8)) : null; f8.id = o8.id; }
    step('INBOX-8 BORROW (ออเดอร์ขอยืม Quota → แท็บ คำขอยืม Quota ของ Sales Manager TT มี 1 แถว · อนุมัติแล้วไป รอตรวจออเดอร์)', f8.pick && f8.short && f8.asked && f8.tab >= 1 && f8.rows === 1 && f8.stage === 2 && f8.inA1, f8);

    // 9 · ?tab=a1 → รอตรวจออเดอร์ (written as ?tab=review) · MT consignment Case 1 = ตรวจแล้ว · สร้าง SO
    await login('root'); cr7RqTab = 'a2'; R6I.chosen = true; await go('orders'); location.hash = '#reviewQueue?tab=a1'; await wait(700); if (view !== 'reviewQueue') { await go('reviewQueue'); }
    const f9 = { view, now: (Q('[data-r6i]') || { dataset: {} }).dataset.r6iTabNow, hash: location.hash };
    const mtc = (db.orders || []).filter(o => r4InA1(o) && cr7Kind(o) === 'mt-consign' && r4Case(o) === 1 && r4bOneStep(o));
    f9.mtc = mtc.length; f9.btn = mtc.length ? tx(row(mtc[0].id) && row(mtc[0].id).querySelector('[data-r6i-ok]')) : '';
    location.hash = '#reviewQueue?tab=direct'; await wait(500); f9.direct = (Q('[data-r6i]') || { dataset: {} }).dataset.r6iTabNow;
    step('INBOX-9 URL (?tab=a1 เปิด รอตรวจออเดอร์ · เขียนเป็น ?tab=review · MT ฝากขาย Case 1 ปุ่ม ตรวจแล้ว · สร้าง SO)', f9.view === 'reviewQueue' && f9.now === 'a1' && /tab=review$/.test(f9.hash) && f9.mtc > 0 && f9.btn === 'ตรวจแล้ว · สร้าง SO' && f9.direct === 'price', f9);

    // smoke · Sales Director opens every tab · Home · orders · no console error
    await login('director'); R6I.chosen = false; await ready(); const pages = {};
    for (const k of QA('[data-r6i-tab]').map(b => b.dataset.r6iTab).filter(k => k !== 'cycle')) { cr7RqTab = k; R6I.chosen = true; await ready(); pages[k] = Q('[data-r6i]') && Q('[data-r6i]').dataset.r6iTabNow === k; }
    for (const v of ['overview', 'orders']) { await go(v); pages[v] = view === v && !!Q('#page').children.length; }
    const errs = S.errors.slice(before); step('INBOX-SMOKE (Sales Director เปิดทุกแท็บ · Home · ออเดอร์ · ไม่มี Console error)', Object.keys(pages).length >= 5 && Object.values(pages).every(Boolean) && !errs.length, { pages, errors: errs.slice(0, 5) });
    r4Set().lockDays = keepLock; return res;
  }
  S.inbox = inbox;
})(window);
