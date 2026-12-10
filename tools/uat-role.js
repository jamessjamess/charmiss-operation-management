/* tools/uat-role.js — T0 suite of v1.11.5 (CR "หน้าบัญชีผู้ใช้และสิทธิ์การใช้งาน ให้ตรงกับ R4"). Loaded by tools/uat-run.js after tools/uat-r4c.js;
   adds SupUAT.role(). Integrated fixture · 1440 · the 8 checks of the CR + smoke (3 tabs + ดูรายบทบาท · orders · Shipping · Quota · no console error). */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const login = (r, u) => S.login(r, u), tx = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '', Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
  const clk = async (el, ms) => { if (typeof el === 'string') el = Q(el); if (!el) return false; el.click(); await wait(ms || 250); return true; };
  const go = async v => { global.navigate(v); global.render(); await wait(300); };
  const tab = async k => { await go('access'); await clk(`[data-r5u-tab="${k}"]`, 300); };
  const words = () => { const s = Q('#page').innerText; return ['Override', 'Direct', '2 วันทำการ'].filter(w => w === 'Direct' ? /\bDirect\b|\bDIRECT\b/.test(s) : s.includes(w)); };
  const cell = (r, c) => (Q(`[data-r5u-cell="${r}|${c}"]`) || { dataset: {} }).dataset.st;

  async function role() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;
    await login('root'); const S0 = r4Set(), keep = { lockDays: S0.lockDays, proxyMT: S0.proxyMT };

    // 1 · no Override / Direct / 2 วันทำการ on any tab · the role cards once (roles tab only) · no Director / Manager cards
    const f1 = { bad: {}, cards: 0, old: 0 };
    for (const k of ['users', 'roles', 'channels', 'rights', 'limits']) { await tab(k); const b = words(); if (b.length) f1.bad[k] = b; f1.cards += QA('[data-r5u-role="dir"]').length; f1.old += QA('.allocation-level-cards').length; }
    await tab('rights'); await clk('[data-r5u-rview="role"]', 300); const b1 = words(); if (b1.length) f1.bad.byRole = b1; await clk('[data-r5u-rview="matrix"]', 200);
    step('ROLE-1 WORDS (ไม่มีคำ Override · Direct · 2 วันทำการ ทุกแท็บ · การ์ดบทบาทไม่ซ้ำ · ไม่มีการ์ด Director / Manager เดิม)', !Object.keys(f1.bad).length && f1.cards === 1 && !f1.old, f1);

    // 2 · users tab: team table 5 rows · Other = ไม่มี Quota
    await tab('users'); const f2 = { rows: QA('[data-r5u-team-row]').map(r => r.dataset.r5uTeamRow).join(','), other: tx(Q('[data-r5u-team-row="OT"]')), me: tx(Q('[data-r5u-meline]')), head: tx(Q('[data-r5u-team] h2')) };
    step('ROLE-2 TEAM (โครงสร้างทีม 5 แถว MT · TT · ECOM · KOL & Affiliate · Other · Other เขียน ไม่มี Quota)', f2.rows === 'MT,TT,ECOM,KA,OT' && /ไม่มี Quota/.test(f2.other) && f2.head === 'โครงสร้างทีม', f2);

    // 3 · roles tab: approval chain 8 rows · MT ฝากขาย A2 Case 1 = — · Other quota = ไม่มี
    await tab('roles'); const c = (f, k) => tx(Q(`[data-r5u-flow="${f}"] [data-r5u-c="${k}"]`));
    const f3 = { rows: QA('[data-r5u-flow]').length, mtc: c('mtc', 'a2c1'), otQ: c('ot', 'q'), mtcA1: c('mtc', 'a1'), xl: QA('[data-r5u-chain] .panelhead button').map(tx).join(',') };
    step('ROLE-3 CHAIN (ตาราง สายอนุมัติต่อ Flow 8 แถว · MT ฝากขาย A2 Case 1 = — · Other Quota = ไม่มี · ปุ่ม Excel)', f3.rows === 8 && f3.mtc === '—' && /^ไม่มี/.test(f3.otQ) && /สร้าง SO ทันที/.test(f3.mtcA1) && /Excel/.test(f3.xl), f3);

    // 4 · lock age 3 → "3 วันทำการ" · cleared → ไม่หมดอายุ (saved through the Setting fields of วงเงินอนุมัติ)
    const setLock = async v => { await tab('limits'); const i = Q('[data-r4-set="lockDays"]'); if (!i) return false; i.value = v; await clk('[data-r4b-set-save]', 300); return true; };
    const f4 = {}; f4.set3 = await setLock('3'); await tab('roles'); f4.n3 = tx(Q('[data-r5u-note="lock"]')); f4.clr = await setLock(''); await tab('roles'); f4.n0 = tx(Q('[data-r5u-note="lock"]'));
    step('ROLE-4 LOCK-AGE (อายุล็อก 3 → 3 วันทำการ · ล้างค่า → ไม่หมดอายุ · ไม่ Hardcode)', f4.set3 && f4.n3 === 'อายุล็อก: 3 วันทำการ' && f4.clr && f4.n0 === 'อายุล็อก: ไม่หมดอายุ', f4);
    r4Set().lockDays = keep.lockDays;

    // 5 · matrix: 9 role columns · no Override / Draft / งานค้าง rows · บัญชี ✓ Approve 2 Case 1 · Sales Director no ✓ at Approve 1 / Approve 2 Case 1
    await tab('rights'); const f5 = { cols: QA('[data-r5u-matrix] thead th[data-r5u-col]').map(th => th.dataset.r5uCol).join(','), bad: QA('[data-r5u-row] th').map(tx).filter(x => /Override|สร้าง Draft IV \/ SO \/ TS|งานค้าง/.test(x)),
      acct: cell('a.a2c1', 'acct'), sdA1: cell('a.a1', 'dir'), sdC1: cell('a.a2c1', 'dir'), sdC2: cell('a.a2c2', 'dir'), back: cell('a.back', 'acct'), sticky: getComputedStyle(Q('[data-r5u-matrix] thead th')).position };
    step('ROLE-5 MATRIX (9 คอลัมน์บทบาท · ไม่มีแถว Override / สร้าง Draft / งานค้าง · บัญชี ✓ A2 Case 1 · Sales Director ไม่มี ✓ ที่ A1 / A2 Case 1 · หัวตรึง)',
      f5.cols === 'dir,sm,sales,adm,acct,mk,plan,wh,sys' && !f5.bad.length && f5.acct === 'on' && !/on/.test(f5.sdA1) && !/on/.test(f5.sdC1) && f5.sdC2 === 'on' && f5.back === 'fix-on' && f5.sticky === 'sticky', f5);

    // 6 · warehouse จองรถ / จองใหม่ off → no จองรถ button on Shipping for that role (the key keeps working)
    global.SHIP_NO_PRINT = true; cr7Mock().shippop = 'ok'; if (typeof smpBuild === 'function' && !smpOrders().length) smpBuild();
    let made = 0; for (const r of r4sAll().filter(r => r.st === 'pick' && r.doc)) { if (made >= 3) break; fuMockWMS(r.id, 'ready'); made++; }
    const whBook = async () => { await login('warehouse'); r4sReset(); await go('workQueue'); await clk('[data-r4s-chips] [data-r4s-st="packed"]', 250);
      return { btn: QA('[data-r4s-nx="book"],[data-r4s-nx="rebook"]').length, can: r4sAll().filter(r => r.st === 'packed').some(r => r4sCanBook(r.o)), right: fuCan('ship.book'), packed: r4sAll().filter(r => r.st === 'packed').length }; };
    const f6 = { before: await whBook() }; await login('root'); await tab('rights'); await clk('[data-r5u-tog="s.book|wh"]', 300); f6.cell = cell('s.book', 'wh');
    f6.after = await whBook(); f6.key = !!fuActions['ship.book']; await login('root'); await tab('rights'); if (cell('s.book', 'wh') !== 'on') await clk('[data-r5u-tog="s.book|wh"]', 300); f6.restored = cell('s.book', 'wh');
    step('ROLE-6 BOOK-RIGHT (ปิด จองรถ / จองใหม่ ของคลัง → หน้า Shipping ไม่มีปุ่ม จองรถ ให้คลัง · เปิดคืนได้)',
      (f6.before.btn > 0 || f6.before.can) && f6.before.right && f6.cell === 'off' && f6.after.btn === 0 && !f6.after.can && !f6.after.right && f6.key && f6.restored === 'on', f6);

    // 7 · channels tab: หัวหน้า Marcom → KOL & Affiliate only · proxy off → no ผู้แทน tag (users) and no * note (roles)
    await tab('channels'); const sel = Q('[data-r5u-pos]'); sel.value = 'marcom-lead'; sel.dispatchEvent(new Event('change', { bubbles: true })); await wait(300);
    const f7 = { legends: QA('[data-r5u-box] legend').map(tx).join(','), boxes: QA('[data-r5u-box]').map(b => b.dataset.r5uBox).join(','), accs: QA('[data-r5u-acc]').map(i => r5uPT(partner(i.dataset.r5uAcc))).filter(x => x !== 'KA').length };
    const sel2 = Q('[data-r5u-pos]'); sel2.value = 'sa-tt'; sel2.dispatchEvent(new Event('change', { bubbles: true })); await wait(300); f7.saTT = QA('[data-r5u-box] legend').map(tx).join(',');
    const px = Q('[data-r5u-proxy-on]'); px.checked = false; await clk('[data-r5u-proxy-save]', 300); f7.proxy = r4Set().proxyMT;
    await tab('users'); f7.tag = !!Q('[data-r5u-proxytag]'); await tab('roles'); f7.note = !!Q('[data-r5u-note="proxy"]'); f7.star = /\*/.test(tx(Q('[data-r5u-flow="mto"] [data-r5u-c="a1"]')));
    await tab('channels'); Q('[data-r5u-proxy-on]').checked = true; await clk('[data-r5u-proxy-save]', 300); f7.back = r4Set().proxyMT; await tab('users'); f7.tagOn = !!Q('[data-r5u-proxytag]');
    step('ROLE-7 CHANNELS-PROXY (หัวหน้า Marcom เห็นเฉพาะ KOL & Affiliate · ปิดผู้แทน → ไม่มีป้ายผู้แทน / หมายเหตุ * · เปิดคืน = มีป้าย)',
      f7.legends === 'KOL & Affiliate' && f7.boxes === 'KA' && !f7.accs && f7.saTT === 'TT' && f7.proxy === false && !f7.tag && !f7.note && !f7.star && f7.back === true && f7.tagOn, f7);

    // 8 · ?tab=scope opens ช่องทางและผู้แทน
    await go('orders'); location.hash = '#access?tab=scope'; await wait(600); const f8 = { view, tab: tx(Q('[data-r5u-tab].selected')), hash: location.hash, panel: !!Q('[data-r5u-proxy]') };
    step('ROLE-8 URL (?tab=scope เปิดแท็บ ช่องทางและผู้แทน · เขียนเป็น ?tab=channels)', f8.view === 'access' && /^ช่องทางและผู้แทน/.test(f8.tab) && /tab=channels/.test(f8.hash) && f8.panel, f8);
    r4Set().proxyMT = keep.proxyMT;

    // smoke · Sales Director: users / roles / channels + ดูรายบทบาท · orders · Shipping · Quota · no console error
    await login('director'); const pages = {};
    for (const k of ['users', 'roles', 'channels']) { await tab(k); pages[k] = !!Q(`[data-r5u-page="${k}"]`); }
    await tab('rights'); await clk('[data-r5u-rview="role"]', 250); pages.byRole = !!Q('[data-r5u-byrole] #fuProfile'); await clk('[data-r5u-rview="matrix"]', 200);
    for (const v of ['orders', 'workQueue', 'allocation']) { await go(v); pages[v] = view === v && !!Q('#page').children.length; }
    const errs = S.errors.slice(before); step('ROLE-SMOKE (Sales Director เปิด 3 แท็บ + ดูรายบทบาท · ออเดอร์ · Shipping · Quota · ไม่มี Console error)', Object.values(pages).every(Boolean) && !errs.length, { pages, errors: errs.slice(0, 5) });
    return res;
  }
  S.role = role;
})(window);
