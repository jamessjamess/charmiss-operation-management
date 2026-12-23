/* tools/uat-r118.js — T0 suite r118-1440 of v1.11.18 (CR "Filter Bar หน้าจัดส่งแบบ Clean · Online → ECOM (ออก Invoice ทันที ไม่มี SO) · เพิ่มช่องทาง Export ·
   ตัวอย่าง ECOM (LINE · LINE MyShop · Website)"). Loaded by tools/uat-ship3.js; adds SupUAT.r118() → R118-1 … R118-13 + R118-SMOKE.
   Root Admin · 1440 · the samples are reshaped once (r18Shape) and rebuilt at the end. */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
  const vis = el => el ? (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim() : '';
  const closeModal = () => { const m = document.getElementById('modal'); if (m && m.open) m.close(); };
  const go = async v => { if (typeof cr6DwClose === 'function') cr6DwClose(); closeModal(); global.navigate(v); global.render(); await wait(400); };
  const ship = async p => { await go('workQueue'); R4S.sel.clear(); R4S.att = []; R18.open = null; Object.assign(R4S, { view: 'list', ch: 'all', st: 'wait', date: 'all', from: '', to: '', due: 'all', courier: 'all', q: '', page: 1, per: 50, dk: 'doc', sort: 'due' }, p || {}); render(); await wait(350); };
  const change = async (el, v) => { el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); await wait(350); };
  const smp = () => db.orders.filter(o => o.sample && o.status !== 'cancelled');
  const ONLINE = /\bOnline\b/;
  const login = async (role, user) => { await S.login(role, user); await wait(250); };

  /* smoke: Shipping every tab · orders · ECOM / Export panel · create order · review queue · users · Quota */
  global.r18Smoke = async function () {
    const out = {};
    await ship({ st: 'all' }); out.tabs = [];
    for (const b of QA('#page [data-r4s-ch]').map(x => x.dataset.r4sCh)) { const t = Q(`#page [data-r4s-ch="${b}"]`); t.click(); await wait(300); out.tabs.push(b + ':' + QA('#page tr[data-r4s-row]').length + '/' + (Q('#page [data-r4s-ch].on') || {}).dataset?.n); }
    await go('orders'); out.orders = QA('#page [data-cr4-tab]').length;
    const ec = smp().find(o => cr7IsOnline(o) && cr7Stage(o) === 4), ex = smp().find(o => r18Ex(o) && cr7Stage(o) === 2);
    for (const o of [ec, ex]) { if (!o) continue; cr6OrderDrawer(o.id); await wait(450); out['panel_' + (r18Ex(o) ? 'ex' : 'ec')] = !!Q('.cr6-drawer.open, [data-r7p], .r7p'); if (typeof cr6DwClose === 'function') cr6DwClose(); await wait(150); }
    await go('orderEntry'); r4eFresh(''); r4eTab = 'new'; render(); await wait(300); out.create = QA('#page [data-r4e-card]').length;
    await go('reviewQueue'); out.review = QA('#page [data-r6i-ch]').length;
    await go('access'); out.access = !!Q('#page [data-r5u-team], #page [data-r5u-chain], #page .panel');
    await go('allocation'); out.quota = !!Q('#page');
    return out;
  };

  async function r118() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;
    await login('root'); global.SHIP_NO_PRINT = true; r18SetSim(false);
    if (typeof r7pOff === 'function' && r7pOff()) smpRebuild();
    if (!smp().some(r18Ex)) { r18Shape('again'); persist(); }
    await wait(300);

    // 1 · one tool row: search · status 4 · ⚑ ต้องดูแล ▾ · ☰ ตัวกรอง ▾ · Excel · no separate due card · 🖨 พิมพ์ ▾ one button on the table head
    const f1 = {}; await ship(); const bar = Q('#page [data-r18-bar]');
    f1.bar = !!bar; f1.old = QA('#page [data-r4s-f1], #page [data-r4s-f2]').length; f1.q = !!(bar && bar.querySelector('input[data-r4s-q]'));
    f1.seg = QA('#page [data-r18-seg] [data-r4s-st]').map(b => b.dataset.r4sSt).join(); f1.segOn = (Q('#page [data-r18-seg] .on') || {}).dataset?.r4sSt;
    f1.att = !!(bar && bar.querySelector('[data-r18-sum="att"]')); f1.flt = !!(bar && bar.querySelector('[data-r18-sum="flt"]')); f1.xls = !!(bar && bar.querySelector('[data-r4s-xls]'));
    f1.cards = QA('#page section.r4s-card').length; f1.print = QA('#page .r4s-lhead [data-r18-pop="print"]').length;
    f1.loosePrint = QA('#page [data-r14-printty]').filter(b => !b.closest('[data-r18-pop="print"]')).length;
    f1.mock = QA('#page .r14-mock').length; r18SetSim(true); render(); await wait(250); f1.mockOn = QA('#page .r14-mock').length; f1.pill = (Q('.c5-mock') || {}).dataset?.r18Sim; r18SetSim(false); render(); await wait(200);
    step('R118-1 BAR (1 tool row · status 4 · ⚑ ▾ · ☰ ▾ · Excel · no due card · 🖨 พิมพ์ ▾ only · จำลอง WMS only in ข้อมูลจำลอง)',
      f1.bar && !f1.old && f1.q && f1.seg === 'wait,ship,done,all' && f1.segOn === 'wait' && f1.att && f1.flt && f1.xls && f1.cards === 2 && f1.print === 1 && !f1.loosePrint && f1.mock === 0 && f1.mockOn > 0 && f1.pill === '1', f1);

    // 2 · ☰ ตัวกรอง → วิธีส่ง: มารับเอง → ตัวกรอง (1) · ใช้อยู่: chip × · ล้างทั้งหมด
    const f2 = {}; await ship({ st: 'all' }); Q('#page [data-r18-pop="flt"]').open = true; await wait(150);
    await change(Q('#page [data-r18-pop="flt"] select[data-r4s-courier]'), 'pickup'); f2.cur = R4S.courier; f2.btn = vis(Q('#page [data-r18-sum="flt"]'));
    f2.open = !!Q('#page [data-r18-pop="flt"][open]'); f2.chip = vis(Q('#page [data-r18-act] [data-r18-ac="m"]')); f2.x = !!Q('#page [data-r18-act] [data-r18-x="m"]');
    f2.rows = QA('#page tr[data-r4s-row]').map(tr => tr.dataset.r16M).filter((v, i, a) => a.indexOf(v) === i).join(); f2.url = /[?&]m=pickup/.test(location.hash);
    Q('#page [data-r18-clear]').click(); await wait(350); f2.after = { m: R4S.courier, st: R4S.st, act: !!Q('#page [data-r18-act]'), btn: vis(Q('#page [data-r18-sum="flt"]')), url: location.hash };
    // the × of one chip
    await change(Q('#page select[data-r4s-courier]'), 'forwarder'); Q('#page [data-r18-x="m"]').click(); await wait(300); f2.xOne = R4S.courier;
    step('R118-2 FILTER (วิธีส่ง มารับเอง → ตัวกรอง (1) · ใช้อยู่: × · ล้างทั้งหมด = ค่าเริ่มต้น · URL)',
      f2.cur === 'pickup' && /ตัวกรอง \(1\)/.test(f2.btn) && f2.open && /วิธีส่ง: (ลูกค้า)?มารับเอง/.test(f2.chip) && f2.x && f2.rows === 'pickup' && f2.url
      && f2.after.m === 'all' && f2.after.st === 'wait' && !f2.after.act && !/\(\d\)/.test(f2.after.btn) && !/[?&]m=/.test(f2.after.url) && f2.xOne === 'all', f2);

    // 3 · ⚑ ต้องดูแล: เกินกำหนดส่ง + ยังไม่พิมพ์ = OR · numbers right
    const f3 = {}; await ship({ st: 'all' }); Q('#page [data-r18-pop="att"]').open = true; await wait(150);
    const A = r4sAll(), exp = k => A.filter(r => r4sPass(r, 'att') && r18AttOk(r, k)).length;
    f3.optN = QA('#page [data-r18-att]').map(i => i.dataset.r18Att + ':' + i.closest('label').querySelector('i').dataset.n).join();
    f3.optExp = R18_ATT.map(k => k + ':' + exp(k)).join();
    for (const k of ['over', 'unprinted']) { const i = Q(`#page [data-r18-att="${k}"]`); i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); await wait(350); }
    f3.att = R4S.att.join(); f3.n = +(Q('#page [data-r4s-count]') || {}).dataset?.r4sCount; f3.over = exp('over'); f3.unp = exp('unprinted');
    f3.or = A.filter(r => r4sPass(r, 'att') && (r18AttOk(r, 'over') || r18AttOk(r, 'unprinted'))).length; f3.both = A.filter(r => r4sPass(r, 'att') && r18AttOk(r, 'over') && r18AttOk(r, 'unprinted')).length;
    f3.btn = vis(Q('#page [data-r18-sum="att"]')); f3.chips = QA('#page [data-r18-ac^="att:"]').length; f3.url = /att=over%2Cunprinted|att=over,unprinted/.test(location.hash); f3.open = !!Q('#page [data-r18-pop="att"][open]');
    step('R118-3 ATT (เกินกำหนดส่ง + ยังไม่พิมพ์ = ตรงข้อใดข้อหนึ่ง · ตัวเลขถูก)',
      f3.optN === f3.optExp && f3.att === 'over,unprinted' && f3.n === f3.or && f3.n === f3.over + f3.unp - f3.both && f3.n >= Math.max(f3.over, f3.unp) && /\(2\)/.test(f3.btn) && f3.chips === 2 && f3.url && f3.open, f3);

    // 4 · no "Online" as a channel name (tabs · tags · review queue · users page · orders filter · Excel)
    const f4 = { hits: [] }; const look = (k, s) => { const m = String(s).match(/.{0,25}\bOnline\b.{0,25}/); if (m) f4.hits.push(k + ': ' + m[0]); };
    await ship({ st: 'all' }); look('ship', vis(Q('#page'))); f4.tab = vis(Q('#page [data-r4s-ch="ON"]'));
    await go('reviewQueue'); look('review', vis(Q('#page'))); f4.rq = QA('#page [data-r6i-tab]').map(b => vis(b)).filter(x => /ECOM/.test(x)).join('|');
    await go('access'); cr7AccessTab = 'roles'; if (typeof r5uTab !== 'undefined') r5uTab = 'roles'; render(); await wait(350); look('access', vis(Q('#page'))); f4.chain = vis(Q('#page [data-r5u-flow="on"]'));
    await go('orders'); look('orders', vis(Q('#page'))); f4.kindOpt = ((OFB_CFG.orders.more || []).find(m => m.key === 'kind') || { opts: [] }).opts.map(o => o[1]).filter(x => /ECOM|Online/.test(x)).join('|');
    await go('overview'); look('home', vis(Q('#page')));
    R16.xls = null; await ship({ st: 'all' }); r4sXls(); f4.xls = (R16.xls || []).map(r => r.Channel).filter((v, i, a) => a.indexOf(v) === i).join();
    look('xls', f4.xls); look('dict', ['r4sT_ON', 'r6iCh_on', 'cr7K_online', 'cr7Rq_online'].map(k => t(k)).join(' '));
    step('R118-4 ECOM (no "Online" as a channel name — tabs · tags · review queue · users page · orders filter · Excel)',
      !f4.hits.length && /ECOM/.test(f4.tab) && /ข้อยกเว้น ECOM/.test(f4.rq) && /^ECOM/.test(f4.chain) && /ECOM/.test(f4.kindOpt) && /ECOM/.test(f4.xls), f4);

    // 5 · ECOM Website (normal): Submit → Invoice CMW… → Stage 4 at once · Stepper Stage 3 = ข้าม · no SO
    const f5 = {}; await login('root');
    const src = smp().find(o => cr7IsOnline(o) && cr7Stage(o) >= 4 && r18Sub(o) === 'web') || smp().find(o => cr7IsOnline(o));
    const sku = getOrderLines(src)[0].sku, known = smp().find(o => o.phone) || {};
    const o5 = cr7NewOrder(r18EcPid('web') || 'ec-web', [{ sku, qty: 1, price: cr7ListPrice(sku) || 100 }], { customer: 'UAT · Website', phone: known.phone || '0812345678', address: '99/1 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110', channel: 'originManual' });
    o5.phone = known.phone || '0812345678'; o5.address = '99/1 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110'; o5.time = Date.now(); o5.r18uat = true;
    f5.r = cr7OnlineAuto(o5); const d5 = orderDoc(o5) || {}; f5.id = o5.id; f5.stage = cr7Stage(o5); f5.iv = d5.invoice; f5.so = d5.so || null; f5.exc = o5.cr7Exception || null;
    f5.used = cr7OrderHolds(o5.id, true).map(h => h.state).join(); f5.job = ((db.cr7Queue || []).filter(j => j.orderId === o5.id).map(j => j.cmd)).join();
    f5.tl = String(cr7Timeline(o5)); f5.skip = /class="cr6-tl skip" data-cr7-step="3"><b>[^<]*<\/b><div>ข้าม/.test(f5.tl); f5.dl = r16DlType(o5); f5.doc = r7pDocType(o5);
    cr6OrderDrawer(o5.id); await wait(500); f5.panelSO = /Sales Order|\bSO\d|SO26/.test(vis(Q('.cr6-drawer.open') || Q('#page'))); if (typeof cr6DwClose === 'function') cr6DwClose();
    step('R118-5 ECOM-AUTO (Website · Submit → Invoice CMW… · Stage 4 at once · Stepper 3 = ข้าม · no SO)',
      f5.stage === 4 && /^CMW\d{8}$/.test(f5.iv || '') && !f5.so && !f5.exc && /used/.test(f5.used) && f5.job === 'iv.create' && f5.skip && f5.dl === 'iv' && f5.doc === 'IV' && !f5.panelSO, Object.assign({}, f5, { tl: undefined }));

    // 6 · ECOM exception: ตรวจแล้ว · สร้าง Invoice → Stage 4 with an IV · no Account "IV เป็นชุด" job
    const f6 = {}; const e6 = smp().find(o => cr7IsOnline(o) && cr7Stage(o) === 2 && o.cr7Exception);
    f6.id = e6 && e6.id; f6.in = e6 && cr7RqIn(e6, 'online'); f6.plan = e6 && (orderActionPlan(e6) || {}).label; f6.lbl = t(f6.plan || '');
    cr6OrderDrawer(e6.id); await wait(500); f6.btn = QA('button').filter(b => b.offsetParent).map(b => vis(b)).filter(x => /สร้าง Invoice|สร้าง SO/.test(x)).join('|'); if (typeof cr6DwClose === 'function') cr6DwClose();
    f6.r = cr7RqApprove([e6.id], 'online'); f6.stage = cr7Stage(e6); f6.iv = (orderDoc(e6) || {}).invoice; f6.so = (orderDoc(e6) || {}).so || null;
    f6.acct = cr7RqRows('acct').filter(o => cr7IsOnline(o)).length; f6.acctAll = smp().filter(o => cr7IsOnline(o) && cr7RqIn(o, 'acct')).length;
    step('R118-6 ECOM-EXC (ตรวจแล้ว · สร้าง Invoice → Stage 4 + IV · Account has no "IV เป็นชุด")',
      f6.in && /สร้าง Invoice/.test(f6.btn) && !/สร้าง SO/.test(f6.btn) && f6.r && f6.r.ok && f6.stage === 4 && /^(CMW|LMS|LNE)\d{8}$/.test(f6.iv || '') && !f6.so && f6.acct === 0 && f6.acctAll === 0, f6);

    // 7 · Shipping ECOM tab: LINE · LINE MyShop · Website (+ Shopee platform) · delivery doc chip = IV · Shopee no printed doc
    const f7 = {}; await ship({ ch: 'ON', st: 'all' });
    const R7 = QA('#page tr[data-r4s-row]'); f7.n = R7.length; f7.subs = [...new Set(R7.map(tr => (tr.querySelector('[data-r18-sub]') || {}).textContent))].sort().join();
    f7.dl = [...new Set(R7.filter(tr => tr.dataset.r16M !== 'platform').map(tr => vis(tr.querySelector('[data-r14-dc="dl"]')).split(' ')[0]))].join();
    const sh = R7.find(tr => tr.dataset.r16M === 'platform'); f7.shopee = sh ? { sub: vis(sh.querySelector('[data-r18-sub]')), dl: !!sh.querySelector('[data-r14-dc="dl"]'), label: !!sh.querySelector('[data-r14-dc="label"]') } : null;
    f7.so = R7.some(tr => /\bSO2\d/.test(vis(tr))); f7.tab = vis(Q('#page [data-r4s-ch="ON"]'));
    step('R118-7 SHIP-ECOM (LINE · LINE MyShop · Website + Shopee platform · chip IV · Shopee no printed doc)',
      f7.n >= 9 && ['LINE', 'LINE MyShop', 'Shopee', 'Website'].every(x => f7.subs.split(',').includes(x)) && f7.dl === 'IV' && f7.shopee && f7.shopee.sub === 'Shopee' && !f7.shopee.dl && !f7.so, f7);

    // 8 · Export tab in orders (filter) · Shipping · review queue filter · create-order card (no Quota column)
    const f8 = {}; await ship({ st: 'all' }); f8.ship = QA('#page [data-r4s-ch]').map(b => b.dataset.r4sCh).join();
    await go('orders'); f8.orders = (((OFB_CFG.orders.more || []).find(m => m.key === 'kind') || { opts: [] }).opts.map(o => o[0]).join()); ofbState('orders').kind = 'export'; f8.ordersN = cr4OrderBase().length; f8.ordersEx = cr4OrderBase().every(r18Ex); ofbState('orders').kind = 'all';
    await go('reviewQueue'); f8.review = QA('#page [data-r6i-ch]').map(b => b.dataset.r6iCh).join(); f8.order = R6I_CHS.join();
    await go('orderEntry'); r4eFresh(''); r4eTab = 'new'; render(); await wait(300); f8.cards = QA('#page [data-r4e-card]').map(b => b.dataset.r4eCard).join(); const cb = Q('#page [data-r4e-card="export"]'); if (cb) { cb.click(); await wait(400); }
    f8.custs = QA('#page [data-r4e-pid]').map(b => b.dataset.r4ePid).join(); const pc = Q('#page [data-r4e-pid="direct-export"]'); if (pc) { pc.click(); await wait(450); }
    if (R4E && R4E.card === 'export') { R4E.step = 3; render(); await wait(350); const qi = Q('#page input[data-r4g-n]'); if (qi) { qi.value = '2'; qi.dispatchEvent(new Event('input', { bubbles: true })); qi.dispatchEvent(new Event('change', { bubbles: true })); await wait(400); } } f8.ths = QA('#page thead th').map(th => vis(th)).join('|'); f8.step = R4E && R4E.card; f8.quotaCol = /Quota/i.test(QA('#page thead th').map(th => vis(th)).join('|')); f8.pr = !!Q('#page input.r4e-pr[data-r4g-pr], #page input.r4e-pr[data-r4e-lp]');
    step('R118-8 EXPORT-TABS (orders filter · Shipping tab · review chip · create card Export without Quota column)',
      f8.ship === 'all,MTO,MTC,TT,EX,ON,NS,OT' && /tt,export,online/.test(f8.orders) && f8.ordersN >= 6 && f8.ordersEx && /(^|,)ex(,|$)/.test(f8.review) && f8.order === 'mto,mtc,tt,ex,on,ns,ot' && /export/.test(f8.cards) && f8.custs && f8.custs.split(',').every(id => r18ExP(partner(id))) && f8.step === 'export' && !f8.quotaCol && /ราคา/.test(f8.ths), f8);

    // 9 · Export order: stock lock only (no Quota pool) · A1 Admin Export → Draft · A2 Account → Invoice · Quota page has no Export
    const f9 = {}; await login('root'); const x9 = smp().find(o => r18Ex(o) && cr7Stage(o) === 2);
    f9.id = x9.id; f9.a1 = r4A1Who(x9); f9.a2 = r4A2Who(x9); f9.pools = [...new Set(cr7OrderHolds(x9.id, true).map(h => r4eHoldPool(h)))].join();
    await login('salesAdmin', 'sa-export'); f9.saEx = { a1: r4CanA1(x9), see: canAccessOrder(x9), tofu: visiblePartner(partner('direct-tofu')) };
    await login('salesAdmin', 'sa-direct'); f9.saDir = { a1: r4CanA1(x9), see: canAccessOrder(x9) };
    await login('salesAdmin', 'sa-export'); f9.r1 = r4A1(x9); f9.stage3 = cr7Stage(x9); f9.draft = !!(x9.draft && x9.draft.a1);
    await login('finance'); f9.acctCan = r4CanA2(x9); f9.r2 = r4A2(x9); f9.stage4 = cr7Stage(x9); f9.iv = (orderDoc(x9) || {}).invoice || null;
    await login('root'); await go('allocation'); f9.quotaEx = /Export/.test(vis(Q('#page')));
    step('R118-9 EXPORT-FLOW (no Quota pool · A1 Admin Export → Draft · A2 Account → Invoice · Quota page no Export)',
      f9.a1 === 'adminExport' && f9.a2 === 'acct' && f9.pools && f9.pools.split(',').every(p => p.startsWith('own:')) && f9.saEx.a1 && f9.saEx.see && !f9.saEx.tofu && !f9.saDir.a1 && !f9.saDir.see
      && f9.r1 && f9.r1.ok && f9.stage3 === 3 && f9.draft && f9.acctCan && f9.r2 && f9.r2.ok && f9.stage4 === 4 && /^IV/.test(f9.iv || '') && !f9.quotaEx, f9);

    // 10 · price: editable · Submit blocked until the Sales Director approves · Sales TT sees no Export order / price
    const f10 = {}; await login('salesAdmin', 'sa-export'); const lp = cr7ListPrice(sku) || 100;
    const c10 = cr7CreateOrder('direct', 'direct-export', [{ sku, qty: 2, price: Math.round(lp * 0.8 * 100) / 100 }], { poRef: 'PO-EX-UAT-' + String(Date.now()).slice(-4) });
    const o10 = c10 && c10.order; f10.ok = !!o10; f10.id = o10 && o10.id; f10.pending = !!(o10 && o10.cr7Approval && o10.cr7Approval.pending); if (o10) o10.r18uat = true;
    f10.save = o10 ? cr7DraftSave(o10, { docType: 'IV', lines: getOrderLines(o10).map(l => ({ sku: l.sku, qty: l.qty, price: l.price, lineType: 'sale' })), ref: o10.externalId, dueDate: '' }) : null;
    await login('director'); f10.inPrice = o10 ? cr7RqIn(o10, 'price') : false; f10.dec = o10 ? cr7DirectPriceDecide(o10, true, 'UAT') : null; f10.after = !!(o10 && o10.cr7Approval && o10.cr7Approval.approved);
    await login('salesRep', 'sales-tt'); f10.tt = { order: o10 ? canAccessOrder(o10) : null, partner: visiblePartner(partner('direct-export')), any: db.orders.filter(o => r18Ex(o) && canAccessOrder(o)).length };
    await login('root');
    step('R118-10 EXPORT-PRICE (price editable · Submit blocked until Sales Director approves · Sales TT sees no Export)',
      f10.ok && /^OR-EX-\d{4}-\d{4}$/.test(f10.id) && f10.pending && f10.save && f10.save.ok === false && f10.save.error === 'cr7WaitPriceErr' && f10.inPrice && f10.dec && f10.dec.ok && f10.after
      && f10.tt.order === false && f10.tt.partner === false && f10.tt.any === 0 && f8.pr, f10);

    // 11 · Shipping Export: Stage 5 กรอกเลข B/L / AWB · Stage 5 → 6 by ยืนยันถึงปลายทาง · other docs Packing List / Commercial Invoice / B/L / AWB
    const f11 = {}; const x11 = smp().find(o => r18Ex(o) && cr7Stage(o) === 5); const keep = x11.r18awb; delete x11.r18awb;
    await ship({ ch: 'EX', st: 'ship' }); const tr = () => Q(`#page tr[data-r4s-row="${x11.id}"]`);
    f11.m = tr() && tr().dataset.r16M; f11.btn = vis(tr() && tr().querySelector('[data-r18-awb]')); tr().querySelector('[data-r18-awb]').click(); await wait(300);
    Q('#modal [data-r18-awbno]').value = 'AWB 176-9999 0001'; Q('#modal [data-r18-awbfw]').value = 'DHL Global Forwarding'; Q('#modal [data-r18-awbok]').click(); await wait(400);
    f11.awb = vis(tr() && tr().querySelector('[data-r16-trk="awb"]')); f11.arrBtn = vis(tr() && tr().querySelector('[data-r18-arr]'));
    tr().querySelector('[data-r18-arr]').click(); await wait(300); f11.modal = !!Q('#modal [data-r18-arrbox]'); Q('#modal [data-r18-arrok]').click(); await wait(400);
    f11.stage = cr7Stage(x11); f11.arr = !!x11.r18arr; f11.osub = ['pl', 'ci', 'bl', 'co'].map(k => R14_OSUB.includes(k) ? t('r14O_' + k) : '').join('|');
    f11.need = r14Need(x11).join(); f11.miss = r14Miss(x11).join(); f11.handover = typeof fuManifestFor === 'function';
    const x6 = smp().find(o => r18Ex(o) && cr7Stage(o) === 6 && o.id !== x11.id); f11.s6 = x6 ? { miss: r14Miss(x6).join(), awb: !!x6.r18awb, arr: !!x6.r18arr } : null;
    if (keep && !x11.r18awb) x11.r18awb = keep;
    step('R118-11 SHIP-EXPORT (Forwarder · กรอกเลข B/L / AWB · ยืนยันถึงปลายทาง 5 → 6 · Packing List / Commercial Invoice / B/L / AWB)',
      f11.m === 'forwarder' && /B\/L \/ AWB/.test(f11.btn) && /AWB 176-9999 0001/.test(f11.awb) && /ยืนยันถึงปลายทาง/.test(f11.arrBtn) && f11.modal && f11.stage === 6 && f11.arr
      && f11.osub === 'Packing List|Commercial Invoice|B/L / AWB|Certificate of Origin' && /bl/.test(f11.need) && /bl/.test(f11.miss) && f11.s6 && !/bl/.test(f11.s6.miss) && f11.s6.awb && f11.s6.arr, f11);

    // 12 · Master partners: Export Co. (ทดสอบ) on the Export channel · Tofu on Other
    const f12 = {}; const pe = partner('direct-export'), pt = partner('direct-tofu'), pg = partner('direct-gbt');
    f12.ex = { grp: orgPartnerGroup(pe), ch: pe.channel, kind: cr7Kind({ partner: pe.id }), ex: r18ExP(pe) }; f12.tofu = { grp: orgPartnerGroup(pt), ex: r18ExP(pt), kind: cr7Kind({ partner: pt.id }) };
    f12.gbt = pg && pg.name; await go('customers'); f12.page = (vis(Q('#page')).match(/Export Co\.[^\n]{0,60}/) || [''])[0];
    step('R118-12 PARTNER (Export Co. = channel Export · Tofu = Other · + Global Beauty Trading (VN))',
      f12.ex.grp === 'Export' && f12.ex.ch === 'Export' && f12.ex.ex && f12.tofu.grp !== 'Export' && !f12.tofu.ex && f12.tofu.kind === 'direct' && f12.gbt === 'Global Beauty Trading (VN)', f12);

    // 13 · still 10 per Stage on the seed · counts on the orders tabs = the data
    const f13 = {}; r18Rebuild(); await wait(300);
    const SM = smp(); f13.per = [1, 2, 3, 4, 5, 6].map(s => SM.filter(o => cr7Stage(o) === s).length).join();
    f13.ex = [1, 2, 3, 4, 5, 6].map(s => SM.filter(o => r18Ex(o) && cr7Stage(o) === s).length).join();
    f13.ec = [1, 2, 3, 4, 5, 6].map(s => SM.filter(o => r18Ec(o) && cr7Stage(o) === s).length).join();
    f13.ivs = SM.filter(o => cr7IsOnline(o) && cr7Stage(o) >= 4).map(o => (orderDoc(o) || {}).invoice || '-').every(x => /^(CMW|LMS|LNE)/.test(x)) && SM.filter(o => cr7IsOnline(o) && (orderDoc(o) || {}).so).length === 0;
    await go('orders'); f13.tabs = [1, 2, 3, 4, 5, 6].map(s => +((Q(`#page [data-cr4-tab="s${s}"]`) || {}).textContent || '').replace(/\D+/g, '') || 0);
    f13.orderTabsOk = f13.tabs.every((n, i) => n >= 10);
    await ship({ st: 'all' }); f13.shipAll = +((Q('#page [data-r4s-ch="all"]') || {}).dataset || {}).n; f13.ship456 = r4sAll().length;
    step('R118-13 COUNTS (10 per Stage · Export 1 per Stage · ECOM 0·2·0·4·2·2 · ECOM IV only · tabs = data)',
      f13.per === '10,10,10,10,10,10' && f13.ex === '1,1,1,1,1,1' && f13.ec === '0,2,0,4,2,2' && f13.ivs && f13.orderTabsOk && f13.shipAll === f13.ship456, f13);

    // smoke
    const sm = await global.r18Smoke(); const errs = S.errors.slice(before);
    step('R118-SMOKE (Shipping every tab · orders · ECOM / Export panel · create order · review · users · Quota · no console error)',
      sm.tabs.length === 8 && sm.tabs.every(x => { const [k, v] = x.split(':'); const [a, b] = v.split('/'); return +a === +b || +b > 50; }) && sm.orders >= 6 && sm.panel_ec && sm.panel_ex && sm.create >= 1 && sm.review >= 1 && sm.access && sm.quota && !errs.length, Object.assign(sm, { errs }));

    // clean up: drop the UAT orders · rebuild the samples
    db.orders = db.orders.filter(o => !o.r18uat); r18Rebuild(); persist(); await ship(); r18SetSim(false);
    return res;
  }
  function r18Rebuild() { if (typeof smpRebuild === 'function') { try { smpRebuild(); } catch (e) { console.warn(e); } } if (!smp().some(r18Ex)) r18Shape('again'); persist(); }
  S.r118 = r118;
})(window);
