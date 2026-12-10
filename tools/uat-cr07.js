/* tools/uat-cr07.js — CR-07 test suites (loaded by tools/uat-run.js after tools/uat-supply.js; adds to SupUAT).
   Every suite starts from the fixture (tools/uat-headless.py) and does not depend on another suite (HC-11).
   cr07a() — roles and rights by the Role Matrix (07a): LOGIN · GATE · SUPMENU · ACCESS (A8 table) · NAMES · PERM · SCOPE-TT · DIRECT-HIDE · HOME · APPROVAL-LIMIT · console */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const login = (r, u) => S.login(r, u);
  /* the 17 accounts of 5.2 — [role, user id or null, profile id] */
  const P17 = [['director', null, 'director'], ['ceo', null, 'ceo'], ['manager', 'mgr-mt', 'mgr-mt'], ['manager', 'mgr-tt', 'mgr-tt'], ['manager', 'mgr-ecom', 'mgr-ecom'],
    ['salesRep', 'sales-mt', 'sales-mt'], ['salesRep', 'sales-tt', 'sales-tt'], ['salesAdmin', 'sa-mt', 'sa-mt'], ['salesAdmin', 'sa-tt', 'sa-tt'], ['salesAdmin', 'sa-ecom', 'sa-ecom'], ['salesAdmin', 'sa-direct', 'sa-direct'],
    ['marcom', null, 'marcom'], ['marcomLead', null, 'marcom-lead'], ['finance', null, 'finance'], ['warehouse', null, 'warehouse'], ['planner', null, 'planner'], ['admin', null, 'admin']];
  const NEW = ['ceo', 'sales-mt', 'sales-tt', 'sa-direct', 'marcom', 'marcom-lead'];
  /* table 07a-1 written out here (the expectation — not read from CR7_PAGES) */
  const PAGES_07A = {
    'sales-mt': 'overview orders payments shipping returns customers allocation access', 'sales-tt': 'overview orders payments shipping returns customers access',
    'sa-direct': 'overview orders payments shipping workQueue returns customers documents access', marcom: 'overview access allocation', 'marcom-lead': 'overview access allocation'   // v1.10.6: Marcom opens the Quota page for the MARCOM/KOL pool
  };
  /* table of new rights (07a): ceiling and default per profile id — written out here */
  const RIGHTS = {
    'order.create': { ceil: 'director mgr-mt mgr-tt mgr-ecom sales-mt sales-tt sa-mt sa-tt sa-ecom sa-direct marcom admin' },
    'draft.submit': { ceil: 'director sa-mt sa-tt sa-ecom sa-direct admin' },
    'po.approve': { ceil: 'director mgr-mt sa-mt admin', def: 'sa-mt admin' },   // doc: on out of the box for Admin MT only
    'iv.review': { ceil: 'finance admin' },
    'consign.review': { ceil: 'director mgr-mt sales-mt admin', def: 'sales-mt admin' },
    'direct.view': { ceil: 'director ceo finance sa-direct admin' },
    'direct.price': { ceil: 'director ceo admin', def: 'director admin' },
    'nonsale.approve.tester': { ceil: 'director mgr-mt mgr-tt mgr-ecom admin', def: 'mgr-mt mgr-tt mgr-ecom admin' },
    'nonsale.approve.kol': { ceil: 'director marcom-lead admin', def: 'marcom-lead admin' },
    'cancel.approve': { ceil: 'director ceo mgr-mt mgr-tt mgr-ecom admin', def: 'director mgr-mt mgr-tt mgr-ecom admin' },
    'rma.approve': { ceil: 'director ceo mgr-mt mgr-tt mgr-ecom admin', def: 'director mgr-mt mgr-tt mgr-ecom admin' },
    'quota.allocate': { ceil: 'director ceo planner admin' },
    'quota.batch': { ceil: 'director mgr-mt mgr-tt mgr-ecom admin' },
    'quota.batch.cross': { ceil: 'director admin' },
    'approval.settings': { ceil: 'director admin' }
  };
  const ids = s => s.split(' ');
  const pageText = () => (document.querySelector('#page') || document.querySelector('main') || document.body).innerText;

  async function cr07a() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length, W = innerWidth;
    const views = S.views(), prof = id => fuProfiles.find(p => p.id === id);

    // CR7A-LOGIN — 17 accounts sign in from the login page (role + profile select) · the 11 accounts of v1.6 keep their id
    const lg = [];
    for (const [r, u, id] of P17) {
      await login(r, u);
      const ok = !!session && session.role === r && (!u || session.userId === u) && workIdentityValid() && fuKey() === id && !!prof(id) && !!document.querySelector('aside nav');
      lg.push({ id, ok, key: typeof fuKey === 'function' ? fuKey() : null });
    }
    if (typeof global.logoutForUserSwitch === 'function') { global.logoutForUserSwitch(); global.render(); await wait(80); }
    const roleOpts = [...document.querySelectorAll('#loginRole option')].map(o => o.value);
    step('CR7A-LOGIN (17 accounts · old ids kept)', lg.every(x => x.ok) && lg.length === 17 && ['ceo', 'salesRep', 'marcom', 'marcomLead'].every(r => roleOpts.includes(r)), { bad: lg.filter(x => !x.ok), roleOpts });

    // CR7A-GATE — new accounts open exactly the pages of table 07a-1 (CEO = the Sales Director's) · a direct link to any other page is refused
    await login('director'); const dirGate = Object.fromEntries(views.map(v => [v, workCanVisit(v)]));
    const gt = [];
    for (const [r, u, id] of P17.filter(p => NEW.includes(p[2]))) {
      await login(r, u); global.navigate('overview'); await wait(80);
      const want = v => id === 'ceo' ? dirGate[v] : ids(PAGES_07A[id]).includes(v), bad = [];
      for (const v of views) { const now = workCanVisit(v); if (now !== want(v)) bad.push(v + ':' + now); if (!want(v) && global.navigate(v) !== false && v !== 'supProposals') bad.push(v + ':opened'); }
      gt.push({ id, bad });
    }
    step('CR7A-GATE (table 07a-1 · direct links refused)', gt.every(x => !x.bad.length), { bad: gt.filter(x => x.bad.length) });

    // CR7A-SUPMENU — no Supply menu for the new accounts except CEO (= the Sales Director's Supply menu)
    const supMenu = () => [...document.querySelectorAll('aside nav button[data-view]')].map(b => b.dataset.view).filter(v => v.startsWith('sup')).join(',');
    await login('director'); global.navigate('overview'); await wait(80); const dirSup = supMenu(); const sm = [];
    for (const [r, u, id] of P17.filter(p => NEW.includes(p[2]))) { await login(r, u); global.navigate('overview'); await wait(80); const m = supMenu(); sm.push({ id, m, ok: id === 'ceo' ? m === dirSup && m.length > 0 : m === '' }); }
    step('SUP-MENU-NEW (6 accounts · CEO = Sales Director)', sm.every(x => x.ok), { menus: sm, director: dirSup });

    // CR7A-ACCESS (A8) — 17 accounts × every page: before (v1.6 = uat/CR-06-UAT-2026-11-26 access table) / after · the 11 old accounts: every cell as v1.6
    let v16 = {};
    try { (await fetch('uat/CR-06-UAT-2026-11-26/raw/access-table.txt?x=' + Date.now()).then(r => r.text())).split('\n').forEach(l => { const c = l.split('|'); if (c.length === 5) v16[c[0] + '|' + c[1]] = c[3]; }); } catch (e) { v16 = {}; }
    const table = [], diff = [];
    for (const [r, u, id] of P17) {
      await login(r, u); global.navigate('overview'); await wait(80);
      const menu = new Set([...document.querySelectorAll('aside nav button[data-view]')].map(b => b.dataset.view));
      for (const v of views) {
        const was = v16[(u || r) + '|' + v] || (NEW.includes(id) ? '-' : '?'), now = workCanVisit(v) ? 'Y' : '-';
        if (!NEW.includes(id) && was !== now) diff.push(id + ':' + v + ':' + was + '→' + now);
        table.push([id, v, was, now, menu.has(v) ? 'menu' : '-']);
      }
    }
    S.cr07Access = table;
    step('CR7A-ACCESS (A8 · 11 old accounts = v1.6 · 6 new per 07a-1)', Object.keys(v16).length > 100 && !diff.length, { diff: diff.slice(0, 12), rows: table.length, v16: Object.keys(v16).length });

    // CR7A-NAMES (A2) — Sales Director · Admin · Account on login / header / rights page / home · no "Sales Admin" / "ทีม ERP" on any page (Audit history excluded) · TH + EN
    const old = [], keepLang = lang, nmOk = [];
    for (const L of ['th', 'en']) {
      global.setLang(L); await wait(60);
      nmOk.push(t('director').startsWith('Sales Director') && String(t('salesAdmin')).startsWith('Admin') && /^Account/.test(t('finance')));
      for (const [r, u] of [['director'], ['salesAdmin', 'sa-mt'], ['finance'], ['ceo']]) {
        await login(r, u);
        for (const v of views.filter(v => !v.startsWith('sup') && v !== 'audit' && workCanVisit(v))) { if (global.navigate(v) === false) continue; await wait(90); const tx = document.body.innerText; ['Sales Admin', 'ทีม ERP', 'ERP team'].forEach(o => { if (tx.includes(o)) old.push(L + ':' + (u || r) + ':' + v + ':' + o); }); }
      }
      if (typeof global.logoutForUserSwitch === 'function') { global.logoutForUserSwitch(); global.render(); await wait(60); const tx = document.body.innerText; ['Sales Admin', 'ทีม ERP', 'ERP team'].forEach(o => { if (tx.includes(o)) old.push(L + ':login:' + o); }); }
    }
    global.setLang(keepLang); await wait(60);
    await login('director'); global.navigate('overview'); await wait(150); const hello = (document.querySelector('.hm-head h2') || {}).textContent || '';
    step('CR7A-NAMES (Sales Director · Admin · Account · TH / EN)', nmOk.every(Boolean) && !old.length && hello.includes('Sales Director') && prof('director').name === 'Sales Director' && /^Admin/.test(prof('sa-mt').name) && /^Account/.test(prof('finance').name), { oldOnScreen: [...new Set(old)].slice(0, 8), hello, nmOk });

    // CR7A-PERM (A3) — new rights: ceiling + default per profile (17) · rights page in groups · payment.confirm hidden but its saved value kept · Director sets within the ceiling only · audit
    const pm = [];
    Object.entries(RIGHTS).forEach(([a, x]) => P17.forEach(([, , id]) => { const p = prof(id), c = fuCeiling(p, a), d = fuDefault(p, a), wc = ids(x.ceil).includes(id), wd = ids(x.def || x.ceil).includes(id); if (c !== wc || d !== wd) pm.push(a + ':' + id + ':' + c + '/' + d); }));
    await login('director'); db.functionPermissions['finance'] = Object.assign({}, db.functionPermissions['finance'], { 'payment.confirm': true }); global.navigate('access'); await wait(200);
    const page = document.querySelector('#page'), groups = [...page.querySelectorAll('[data-cr7-group]')].map(h => h.dataset.cr7Group), payBox = page.querySelector('[data-fu-permission="payment.confirm"]');
    const newBoxes = Object.keys(RIGHTS).every(a => page.querySelector(`[data-fu-permission="${a}"]`));
    const logs0 = db.logs.length, inCeil = fuSetPermission('sa-mt', 'po.approve', false), outCeil = fuSetPermission('sa-tt', 'po.approve', true), audited = db.logs.length === logs0 + 1 && db.logs[0].event === 'fuPermissionEvent';
    const kept = db.functionPermissions['finance']['payment.confirm'] === true;
    await login('salesAdmin', 'sa-mt'); const selfSet = fuSetPermission('sa-mt', 'po.approve', true);
    await login('director'); fuSetPermission('sa-mt', 'po.approve', true);
    step('CR7A-PERM (ceiling / default × 17 · groups · payment.confirm hidden · audit)', !pm.length && ['order', 'review', 'quota', 'ship', 'return', 'system'].every(g => groups.includes(g)) && !payBox && newBoxes && inCeil.ok && !outCeil.ok && audited && kept && !selfSet.ok,
      { mismatch: pm.slice(0, 10), groups, payBox: !!payBox, newBoxes, inCeil, outCeil, audited, kept, selfSet });

    // CR7A-SCOPE-TT (A4) — Sales TT (Sales A) sees only customers whose partner.sales = Sales A: orders · customers · returns · quota · Sales MT = MT only
    await login('salesRep', 'sales-tt');
    const vis = db.partners.filter(p => visiblePartner(p)), ordIds = scopedOrders().map(o => o.partner), foreign = db.partners.filter(p => p.type === 'TT' && p.sales !== 'Sales A');
    global.navigate('customers'); await wait(150); const custTxt = pageText(); global.navigate('orders'); await wait(150); const ordTxt = pageText();
    const retOk = (db.returns || []).filter(x => visiblePartner(partner(x.partner))).every(x => partner(x.partner)?.sales === 'Sales A');
    const fo = db.orders.filter(o => foreign.some(p => p.id === o.partner)), cust = o => typeof o.customer === 'string' ? o.customer : '';   // the other salesperson's orders and their end customers
    const ttOk = vis.length > 0 && vis.every(p => p.sales === 'Sales A' && orgPartnerGroup(p) === 'TT') && ordIds.every(id => partner(id)?.sales === 'Sales A') && fo.length > 0 && fo.every(o => !ordTxt.includes(o.id) && (!cust(o) || !custTxt.includes(cust(o)))) && retOk;
    await login('salesRep', 'sales-mt'); const mtVis = db.partners.filter(p => visiblePartner(p)), mtOk = mtVis.length > 0 && mtVis.every(p => orgPartnerGroup(p) === 'MT');
    step('CR7A-SCOPE-TT (Sales TT = own customers · Sales MT = MT)', ttOk && mtOk, { tt: vis.map(p => p.id), ttOrders: [...new Set(ordIds)], hiddenOrders: fo.map(o => o.id + ':' + cust(o)), mt: mtVis.length });

    // CR7A-DIRECT-HIDE (A4) — a Direct customer (group Direct, as 07d makes them) + order: seen only with direct.view (Sales Director · CEO · Account · Admin Direct · Admin) + Warehouse (no prices) — pages + export
    await login('director');
    const DX = { id: 'cr7-direct-test', type: 'DIRECT', group: 'Direct', name: 'CR7 Direct Test Co', channel: 'Direct', area: 'National', sales: 'Direct', shelf: 180 };
    if (!db.partners.some(p => p.id === DX.id)) db.partners.push(DX);
    const src = db.orders.find(o => o.lines && o.lines.length) || db.orders[0], DO = Object.assign(JSON.parse(JSON.stringify(src)), { id: 'OR-CR7-DIRECT', partner: DX.id, time: Date.now() });
    if (!db.orders.some(o => o.id === DO.id)) db.orders.push(DO); persist();
    const seeDX = 'director ceo finance sa-direct admin warehouse', dh = [];
    for (const [r, u, id] of P17) {
      await login(r, u);
      const inScope = scopedOrders().some(o => o.id === DO.id), pv = visiblePartner(DX), txt = [];
      for (const v of ['orders', 'customers', 'reports', 'documents']) { if (!workCanVisit(v) || global.navigate(v) === false) continue; await wait(120); txt.push(pageText()); }
      const shown = txt.some(x => x.includes(DX.name) || x.includes(DO.id)), want = ids(seeDX).includes(id);
      if (inScope !== want || pv !== want || (!want && shown)) dh.push({ id, inScope, pv, shown });
    }
    // the Sales report: Planner (all customers, no direct.view) sees one line "Direct (details hidden)" · a department account sees no Direct line
    const line = async (r, u) => { await login(r, u); if (!workCanVisit('reports') || global.navigate('reports') === false) return null; await wait(150); const el = document.querySelector('#page [data-cr7-direct-line]'); return { line: !!el, name: pageText().includes(DX.name) || pageText().includes(DO.id) }; };
    const lp = await line('planner'), lt = await line('manager', 'mgr-tt'), ld = await line('director');
    const repOk = !!lp && lp.line && !lp.name && !!lt && !lt.line && !lt.name && !!ld && !ld.line;
    step('CR7A-DIRECT-HIDE (direct.view only · pages · export scope · report line)', !dh.length && repOk, { bad: dh, report: { planner: lp, mgrTT: lt, director: ld } });

    // CR7A-HOME (A7) — the 6 new accounts have their own home: cards · no error · no "undefined" / NaN
    const hm = [];
    for (const [r, u, id] of P17.filter(p => NEW.includes(p[2]))) {
      await login(r, u); global.navigate('overview'); await wait(300);
      const root = document.querySelector('#page .hm'), cards = root ? [...root.querySelectorAll('[data-hm-card]')].map(c => c.dataset.hmCard) : [], tx = root ? root.innerText : '';
      hm.push({ id, ok: !!root && cards.length >= 2 && !/undefined|NaN|\[object/.test(tx) && tx.includes(prof(id).name), cards });
    }
    step('CR7A-HOME (6 new accounts)', hm.every(x => x.ok), { homes: hm });

    // CR7A-APPROVAL-LIMIT (A6) — G5 defaults · the limits tab saves → new requests use the new limit · audit before / after · only approval.settings may change it
    await login('director'); global.navigate('access'); await wait(150);
    const n0 = [cr7ApprovalNeed('cancel', 40000).join('+'), cr7ApprovalNeed('cancel', 60000).join('+'), cr7ApprovalNeed('directPrice', 1).join('+'), cr7ApprovalNeed('quotaOverride').join('+')];
    document.querySelector('[data-cr7-acctab="limits"]')?.click(); await wait(150);
    const inp = document.querySelector('[data-cr7-limit="cancelMgrMax"]'); if (inp) inp.value = '30000';
    const lg0 = db.logs.length; document.querySelector('[data-cr7-limit-save]')?.click(); await wait(150);
    const n1 = cr7ApprovalNeed('cancel', 40000).join('+'), ev = db.logs.length === lg0 + 1 ? db.logs[0] : null, evOk = !!ev && ev.event === 'cr7LimitEvent' && /50000/.test(ev.before || '') && /30000/.test(ev.after || '');
    await login('salesAdmin', 'sa-mt'); const denied = cr7SetLimits({ cancelMgrMax: 1, directDiscMax: 0, overrideBy: 'director' });
    await login('manager', 'mgr-mt'); global.navigate('access'); await wait(120); const noTab = !document.querySelector('[data-cr7-acctab="limits"]');
    await login('director'); cr7SetLimits({ cancelMgrMax: 50000, directDiscMax: 0, overrideBy: 'director' });
    step('CR7A-APPROVAL-LIMIT (G5 · tab · audit · approval.settings only)', n0.join('|') === 'manager|manager+director|director|director' && n1 === 'manager+director' && evOk && !denied.ok && noTab, { before: n0, after: n1, audit: ev && [ev.before, ev.after], denied, noTab });

    if (W < 768) {   // 390: the rights page and the new homes do not scroll sideways
      const ov = [];
      for (const [r, u, v] of [['director', null, 'access'], ['salesRep', 'sales-tt', 'overview'], ['marcom', null, 'overview'], ['salesAdmin', 'sa-direct', 'overview']]) { await login(r, u); global.navigate(v); await wait(250); if (document.documentElement.scrollWidth > innerWidth + 1) ov.push((u || r) + ':' + v + ':' + document.documentElement.scrollWidth); }
      step('CR7A-MOBILE (390 · no sideways scroll)', !ov.length, { overflow: ov });
    }
    step('CR7A-CONSOLE', S.errors.length === before, { errors: S.errors.slice(before) });
    await login('director');
    return res.map(x => Object.assign({ width: W }, x));
  }

  /* cr07b() — new orders (07b): KIND · NOPAY · DRAFT · SUBMIT · STAGE-TABS · DRAWER · QUEUE · HOME-STRIP · console (+ mobile at 390) */
  async function cr07b() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length, W = innerWidth;
    const num = s => Number(String(s || '').replace(/[^\d.-]/g, '')) || 0, closeModal = () => { const d = document.getElementById('modal'); if (d && d.open) { d.dataset.c5Dirty = ''; d.close(); } };
    const base = db.orders.find(o => partner(o.partner)?.type === 'MT' && o.status !== 'cancelled'), P = base.partner, SKU = getOrderLines(base)[0].sku;
    let seq = 0;
    const mk = (lines, extra) => { const o = JSON.parse(JSON.stringify(base)); seq++; Object.assign(o, { id: 'OR-UAT-7B-' + seq, externalId: 'SRC-7B-' + seq, lines, sku: lines[0].sku, qty: lines[0].qty, price: lines[0].price, status: 'orderPending', confirmed: false, pay: 'unpaid', payment: 'transfer', ship: 'toShip', tracking: '', document: null, events: [], time: Date.now() - seq * 1000 }, extra || {}); delete o.quotaCheck; delete o.submit; delete o.draft; delete o.kind; db.orders.unshift(o); persist(); return o; };

    // CR7B-KIND — every order (old ones too) has a kind and a stage · migration keeps the counts · Appendix A mapping
    const mg = global.cr7Migrate(), K = CR7_KINDS;
    const map = db.orders.map(o => ({ id: o.id, kind: o.kind, st: global.cr7Stage(o) }));
    const appA = db.orders.every(o => (o.status === 'cancelled' ? global.cr7Stage(o) === 'closed' : (['delivered'].includes(o.ship) || o.status === 'completed') ? global.cr7Stage(o) === 6 : o.ship === 'shipped' ? global.cr7Stage(o) === 5 : true));
    step('CR7B-KIND (every order: kind + stage · counts kept · Appendix A)', mg.ok && db.cr07Version === 1 && map.every(x => K.includes(x.kind) && x.st != null) && appA, { before: mg.before, after: mg.after, map });

    // CR7B-NOPAY — no payment gate · no "confirm payment" anywhere · #payments → the "all" tab · legacy column in the export
    await login('salesAdmin', 'sa-mt');
    const un = mk([{ sku: SKU, qty: 5, price: 199 }]);
    const np = { unpaidOK: global.paymentOK(un) === true, draft: global.cr7DraftSave(un, global.cr7DraftNew(un)).ok, submit: global.cr7SubmitDomain(un).result, stage: global.cr7Stage(un) };
    const payText = t('confirmPayment'), noPayUI = () => !document.querySelector('[data-flow="pay"], [data-order-action="pay"], #paymentRefV3') && ![...document.querySelectorAll('button')].some(b => (b.textContent || '').trim() === payText);   // the legacy "paid at" line may stay (data kept)
    global.navigate('orders'); await wait(200); np.list = noPayUI(); np.noPayTab = !CR4_TABS.includes('pay');
    global.openOrderWorkspace(un.id); await wait(250); np.page = noPayUI(); global.backToOrderList(); await wait(150);
    global.cr6OrderDrawer(un.id); await wait(200); np.drawer = noPayUI(); global.cr6DwClose();
    global.navigate('payments'); await wait(150); np.payTab = document.querySelector('[data-cr4-tab].selected')?.dataset.cr4Tab;
    np.legacyCol = t('paymentStatus') !== 'paymentStatus' && /เดิม|legacy/i.test(t('paymentStatus'));
    step('CR7B-NOPAY (unpaid order drafts + submits · no pay button on list / page / drawer · #payments → all)', np.unpaidOK && np.draft && np.submit === 'pass' && np.stage === 2 && np.list && np.page && np.drawer && np.noPayTab && np.payTab === 'all' && np.legacyCol, np);

    // CR7B-DRAFT — the row button opens the draft · tester line at price 0 · save / edit / delete · nothing goes to TRCLOUD · only draft.submit may
    const dr = mk([{ sku: SKU, qty: 12, price: 199 }]), dq0 = (db.cr7Queue || []).length, dt = {};
    global.navigate('orders'); global.ofbState('orders').d = 'all'; global.ofbApply('orders'); await wait(200);
    const rb = document.querySelector(`[data-cr6-stage="cr7"][data-id="${dr.id}"]`); dt.rowBtn = !!rb && rb.dataset.act === 'cr7Draft' && rb.textContent.includes(t('cr7D_IV'));
    rb?.click(); await wait(250); const f = document.getElementById('cr7DraftForm'); dt.modal = !!f;
    // v1.10.25: the dialog has one action — make the Draft + check + lock Quota (no plain save). The check runs for real, then the order and the
    // Quota holds go back to how they were (Draft kept, not submitted), so the steps below and the later anchors see the same Quota as before.
    const k25 = { o: JSON.stringify(dr), h: JSON.stringify(db.quotaHolds || []), r: db.cr7HoldRev, b: JSON.stringify(db.allocationBatches || []) };
    if (f) { f.querySelector('[data-cr7-add="tester"]').click(); await wait(120); const f2 = document.getElementById('cr7DraftForm'); f2.querySelector('#cr7Ref').value = 'PO-UAT-7B';
      dt.oneAction = !f2.querySelector('[data-cr7-save]') && (f2.querySelector('[data-cr7-submit]')?.textContent || '') === t('e25DraftBtn'); f2.querySelector('[data-cr7-submit]').click(); await wait(300); }
    dt.saved = !!dr.draft && dr.draft.lines.length === 2 && dr.draft.lines[1].lineType === 'tester' && dr.draft.lines[1].price === 0 && dr.draft.ref === 'PO-UAT-7B' && dr.draft.docType === 'IV';
    { const held = global.cr7Holds().filter(h => h.orderId === dr.id && h.state !== 'released').length, res = dr.submit && dr.submit.result;
      dt.checkLock = !!res && (res === 'pass' ? global.cr7Stage(dr) === 2 && held > 0 : global.cr7Stage(dr) === 1 && held === 0); dt.lockRes = res || null;
      const m = document.getElementById('modal'); if (m && m.open) m.close();
      const keep = JSON.parse(JSON.stringify(dr.draft)); Object.keys(dr).forEach(k => { delete dr[k]; }); Object.assign(dr, JSON.parse(k25.o), { draft: keep });
      db.quotaHolds = JSON.parse(k25.h); db.cr7HoldRev = k25.r; db.allocationBatches = JSON.parse(k25.b); global.persist(); }
    dt.edit = global.cr7DraftSave(dr, Object.assign({}, dr.draft, { lines: [Object.assign({}, dr.draft.lines[0], { qty: 9 }), dr.draft.lines[1]] })).ok && dr.draft.lines[0].qty === 9;
    dt.badTester = global.cr7DraftSave(dr, Object.assign({}, dr.draft, { lines: [dr.draft.lines[0], Object.assign({}, dr.draft.lines[1], { price: 5 })] })).error === 'cr7DraftBad';
    dt.stage = global.cr7Stage(dr) === 1; dt.noQueue = (db.cr7Queue || []).length === dq0;
    dt.del = global.cr7DraftDelete(dr).ok && !dr.draft;
    await login('finance'); dt.financeDenied = global.cr7DraftSave(dr, global.cr7DraftNew(dr)).error === 'denied'; await login('salesAdmin', 'sa-mt');
    step('CR7B-DRAFT (row button · tester price 0 · one action = Draft + check + lock (1.10.25) · edit / delete · no TRCLOUD command · rights)', Object.entries(dt).every(([k, v]) => k === 'lockRes' || Boolean(v)), dt);

    // CR7B-SUBMIT — pass · partly · short · adjust then pass · the modal numbers = quota free (v1.6 way) + stock available
    const qf = global.cr7QuotaFree(base, SKU), noQ = (typeof masterSkus === 'function' ? masterSkus() : []).map(s => s.sku || s.id).concat(seedProducts.map(p => p[0])).find(s => s && s !== SKU && quotaFor(P, s) === 0 && wmsRow(s).usable > 0);
    const sp = mk([{ sku: SKU, qty: 3, price: 199 }]); global.cr7DraftSave(sp, global.cr7DraftNew(sp)); const rp = global.cr7SubmitDomain(sp);
    const pa = mk([{ sku: SKU, qty: 10, price: 199 }]); global.cr7DraftSave(pa, global.cr7DraftNew(pa)); const freeNow = global.cr7QuotaFree(pa, SKU);
    global.cr7DraftSave(pa, { ...pa.draft, lines: [{ sku: SKU, qty: freeNow + 25, price: 199, lineType: 'sale' }] }); const rpa = global.cr7SubmitDomain(pa);
    const sh = noQ ? mk([{ sku: noQ, qty: 4, price: 99 }]) : null; let rsh = null; if (sh) { global.cr7DraftSave(sh, global.cr7DraftNew(sh)); rsh = global.cr7SubmitDomain(sh); }
    const su = { qf, freeNow, noQ, pass: rp.result === 'pass' && global.cr7Stage(sp) === 2, partial: rpa.result === 'partial' && global.cr7Stage(pa) === 1 && global.cr7Flags(pa).includes('short') && rpa.rows[0].avail === freeNow && rpa.rows[0].need === freeNow + 25, fail: !!rsh && rsh.result === 'fail' && global.cr7Flags(sh).includes('short') };
    // the formula (07c → v1.10.6): free of the channel pool (every account of the channel + its Tester rows) − v1.6 orders still open in the pool · never below the account's own free
    su.formula = rpa.rows[0].quota === global.qpFree(pa, SKU) && rpa.rows[0].quota >= Math.max(0, global.cr7QuotaState(P, SKU).free - global.cr7LegacyOpen(P, SKU, pa.id, true)) && rpa.rows[0].atp === global.cr7Atp(SKU, pa.id);
    global.cr7SubmitModal(pa.id); await wait(200); const mrow = document.querySelector('#cr7SubmitResult [data-res="partial"]');
    su.modal = !!mrow && (mrow.innerText || '').includes(tp('cr7Part', { a: n(freeNow), b: n(freeNow + 25) })) && !!document.querySelector('#cr7SubmitResult [data-cr7-opt="adjust"]') && !!document.querySelector('#cr7SubmitResult [data-cr7-opt="wait"]') && !(document.querySelector('#cr7SubmitResult')?.innerText || '').includes('ATP');
    document.querySelector('#cr7SubmitResult [data-cr7-opt="adjust"]')?.click(); await wait(250); su.adjustOpens = !!document.getElementById('cr7DraftForm') && pa.draft.lines[0].qty === freeNow; closeModal();
    const ra = global.cr7SubmitDomain(pa); su.adjustPass = ra.result === 'pass' && global.cr7Stage(pa) === 2 && !global.cr7Flags(pa).length;
    if (sh) { su.wait = global.cr7WaitStock(sh).ok && global.cr7Flags(sh).includes('waitStock'); }
    pa.status = 'cancelled'; persist();   // frees the quota this test took (the queue test needs some)
    step('CR7B-SUBMIT (pass · partly · short · adjust → pass · modal numbers)', su.pass && su.partial && su.fail && su.formula && su.modal && su.adjustOpens && su.adjustPass && su.wait, su);

    // CR7B-STAGE-TABS — 9 tabs · the stage tabs add up to all · each tab lists exactly its orders
    await login('director'); global.navigate('orders'); await wait(150); global.ofbState('orders').d = 'all'; global.ofbApply('orders'); await wait(150);
    const tabs = [...document.querySelectorAll('[data-cr4-tab]')], cnt = Object.fromEntries(tabs.map(b => [b.dataset.cr4Tab, num(b.querySelector('b').innerText)])), ot = [];
    for (const k of CR4_TABS) { document.querySelector(`[data-cr4-tab="${k}"]`).click(); await wait(80); const rows = global.filteredDetailedOrders(); ot.push({ k, ok: rows.length === cnt[k] && rows.every(o => k === 'all' || (k === 'flag' ? global.cr7Flags(o).length > 0 : global.cr7StageKey(o) === k)) }); }
    const sum = CR4_STAGES.reduce((x, k) => x + cnt[k], 0);
    document.querySelector('[data-cr4-tab="all"]')?.click(); await wait(80);
    const kindSel = (() => { const s = global.ofbState('orders'); s.kind = 'tt'; global.ofbApply('orders'); const r = global.filteredDetailedOrders(); s.kind = 'all'; global.ofbApply('orders'); return r.length > 0 && r.every(o => global.cr7Kind(o) === 'tt'); })();
    const chips = document.querySelectorAll('#page [data-cr7-stage-chip]').length > 0;
    step('CR7B-STAGE-TABS (9 tabs · stages add up to all · each tab = its orders · 7-kind filter · stage chip)', tabs.length === 9 && sum === cnt.all && ot.every(x => x.ok) && cnt.flag >= 1 && kindSel && chips, { n: tabs.length, sum, all: cnt.all, flag: cnt.flag, bad: ot.filter(x => !x.ok).map(x => x.k), kindSel });

    // CR7B-DRAWER — every order opens the drawer · 6 stages · document set · flags · next step
    const dw = [];
    for (const o of db.orders.filter(o => canAccessOrder(o))) {
      global.cr6OrderDrawer(o.id, { noHash: true }); await wait(30); const d = document.getElementById('cr6Drawer');
      const steps = d.querySelectorAll('[data-cr7-tl] .cr6-tl').length, ds = d.querySelectorAll('[data-cr7-ds]').length, fl = d.querySelector('[data-cr7-flags]');
      const now = d.querySelector('[data-cr7-step].now')?.dataset.cr7Step, st = global.cr7Stage(o);
      dw.push({ id: o.id, ok: steps === 6 && ds === 5 && !!fl && (fl.dataset.cr7Flags || '') === global.cr7Flags(o).join(' ') && (st === 'closed' || st === 6 || String(st) === now) && !/undefined|NaN/.test(d.innerText) });
    }
    global.cr6DwClose(); const s1 = db.orders.find(o => global.cr7Stage(o) === 1 && !o.draft && CR7_DOCTYPE[global.cr7Kind(o)]);
    let nextOk = true; if (s1) { await login('salesAdmin', partner(s1.partner)?.type === 'TT' ? 'sa-tt' : 'sa-mt'); global.cr6OrderDrawer(s1.id, { noHash: true }); await wait(60); const b = document.querySelector('#cr6Drawer [data-cr7-next]'); nextOk = !!b && b.dataset.act === 'cr7Draft'; global.cr6DwClose(); }
    step('CR7B-DRAWER (every order · 6 stages · document set · flags · next step)', dw.length >= 7 && dw.every(x => x.ok) && nextOk, { n: dw.length, bad: dw.filter(x => !x.ok).map(x => x.id), nextOk });

    // CR7B-QUEUE — numbers only from TRCLOUD · same key = same number · temporary errors retried 3× · stuck → ⚑ docStuck → resend
    await login('salesAdmin', 'sa-mt'); const qs = [1, 2, 3, 4].map(i => { const o = mk([{ sku: SKU, qty: 1, price: 199 }]); global.cr7DraftSave(o, global.cr7DraftNew(o)); global.cr7SubmitDomain(o); return o; });
    await login('finance'); const qu = { stage2: qs.every(o => global.cr7Stage(o) === 2), plan: global.orderActionPlan(qs[0]).action };
    const r1 = global.cr7Issue(qs[0]), d1 = orderDoc(qs[0]); qu.ok = r1.ok && /^IV\d{9}$/.test(r1.no) && d1 && d1.invoice === r1.no && d1.externalSource === 'TRCLOUD' && global.cr7Stage(qs[0]) === 4;
    const j1 = r1.job, again = global.cr7Send(j1.cmd, j1.payload, j1.key, j1.orderId); qu.idem = again.ok && again.already && again.no === r1.no && db.cr7Queue.filter(j => j.key === j1.key).length === 1;
    global.cr7SetMode('transient'); const r2 = global.cr7Issue(qs[1]); qu.transient = r2.ok && r2.job.tries === 3 && r2.job.log.filter(x => !x.ok).length === 2;
    global.cr7SetMode('down'); const r3 = global.cr7Issue(qs[2]); qu.down = !r3.ok && r3.job.status === 'stuck' && r3.job.tries === 3 && global.cr7Flags(qs[2]).includes('docStuck') && global.orderActionPlan(qs[2]).action === 'cr7Resend';
    global.cr7SetMode('permanent'); const r4 = global.cr7Issue(qs[3]); qu.permanent = !r4.ok && r4.job.tries === 1 && r4.code === 'PARTNER_NOT_FOUND' && global.cr7Flags(qs[3]).includes('docStuck');
    global.cr7SetMode('ok'); global.navigate('erp'); await wait(200); const rb3 = document.querySelector(`#cr7Queue [data-cr7-next="${qs[2].id}"]`); qu.panel = !!document.getElementById('cr7Mode') && !!rb3; rb3?.click(); await wait(200);
    qu.resent = !!orderDoc(qs[2])?.invoice && !global.cr7Flags(qs[2]).includes('docStuck');
    qu.audit = (db.logs || []).some(l => l.event === 'cr7ModeAudit'); await login('salesAdmin', 'sa-mt'); qu.modeDenied = global.cr7SetMode('down').error === 'denied';
    step('CR7B-QUEUE (TRCLOUD numbers · idempotency · 3 retries · stuck → ⚑ → resend · mode audited)', Object.values(qu).every(x => x === true || x === 'cr7Issue') && qu.plan === 'cr7Issue', qu);

    // CR7B-HOME-STRIP — boxes = stage 1–6 + ⚑ · each number = the tab it opens · My work = the flags this role fixes
    const fl = [];
    for (const k of ['s1', 's2', 's3', 's4', 's5', 's6', 'flag']) {
      await login('director'); global.navigate('overview'); await wait(500); const b = document.querySelector(`[data-flow="order"] [data-flow-step="${k}"]`), v = num(b?.querySelector('b')?.innerText); b?.click(); await wait(150);
      const sel = document.querySelector('[data-cr4-tab].selected'); fl.push({ k, home: v, ok: !!b && view === 'orders' && sel?.dataset.cr4Tab === k && num(sel?.querySelector('b')?.innerText) === v });
    }
    await login('salesAdmin', 'sa-mt'); global.navigate('overview'); await wait(500); const mine = [...document.querySelectorAll('[data-cr7-work]')].map(x => x.dataset.cr7Work);
    await login('warehouse'); global.navigate('overview'); await wait(400); const whMine = [...document.querySelectorAll('[data-cr7-work="waitStock"], [data-cr7-work="docStuck"]')].length;
    step('CR7B-HOME-STRIP (stage 1–6 + ⚑ = the tab · My work = my flags)', fl.length === 7 && fl.every(x => x.ok) && mine.includes('waitStock') && mine.includes('docStuck') && whMine === 0, { bad: fl.filter(x => !x.ok), mine, whMine });

    if (W < 768) {
      const ov = []; await login('salesAdmin', 'sa-mt');
      for (const [v, fn] of [['orders', null], ['orders', () => global.cr6OrderDrawer(pa.id, { noHash: true })], ['orders', () => global.cr7DraftModal(dr.id)], ['orders', () => global.cr7SubmitModal(sh ? sh.id : pa.id)]]) { global.navigate(v); await wait(200); if (fn) { fn(); await wait(250); } if (document.documentElement.scrollWidth > innerWidth + 1) ov.push(v + (fn ? '+' + fn.toString().slice(14, 40) : '')); closeModal(); global.cr6DwClose(); }
      step('CR7B-MOBILE (390 · orders · drawer · draft · submit result: no sideways scroll)', !ov.length, { overflow: ov });
    }
    step('CR7B-CONSOLE', S.errors.length === before, { errors: S.errors.slice(before) });
    await login('director');
    return res.map(x => Object.assign({ width: W }, x));
  }

  /* ------------------------------------------------------------------ CR-07c · quota 3 states (changes data · starts from the fixture) */
  async function cr07c() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length, W = innerWidth;
    const closeModal = () => { const d = document.getElementById('modal'); if (d && d.open) { d.dataset.c5Dirty = ''; d.close(); } };
    await login('salesAdmin', 'sa-mt');
    const base = db.orders.find(o => partner(o.partner)?.type === 'MT' && o.status !== 'cancelled' && canAccessOrder(o)), P = base.partner;
    const skus = [...new Set(db.allocations.filter(a => a.partner === P && a.status === 'approved').map(a => a.sku))];
    const SKU = skus.find(s => quotaFor(P, s) - consumedFor(P, s) > 40 && wmsRow(s).usable > 100) || getOrderLines(base)[0].sku;
    let seq = 0;
    const mk = (lines, extra) => { const o = JSON.parse(JSON.stringify(base)); seq++; Object.assign(o, { id: 'OR-UAT-7C-' + seq, externalId: 'SRC-7C-' + seq, lines, sku: lines[0].sku, qty: lines[0].qty, price: lines[0].price, status: 'orderPending', confirmed: false, pay: 'unpaid', payment: 'transfer', ship: 'toShip', tracking: '', document: null, events: [], time: Date.now() - seq * 1000 }, extra || {}); delete o.quotaCheck; delete o.submit; delete o.draft; delete o.kind; delete o.mtMode; if (extra && extra.mtMode) o.mtMode = extra.mtMode; db.orders.unshift(o); persist(); return o; };
    const sub = o => { global.cr7DraftSave(o, global.cr7DraftNew(o)); return global.cr7SubmitDomain(o); };
    const st = () => global.cr7QuotaState(P, SKU), held = (o, s) => global.cr7OrderHolds(o.id).filter(h => h.state === s).reduce((a, h) => a + h.qty, 0);
    const inv = () => { const c = global.cr7QuotaCheck(); return c.ok && c.pairs > 0 ? true : c; };

    // CR7C-INVARIANT (start) — fresh demo: no holds · approved = free + reserved + locked + used for every pair
    const inv0 = inv(), h0 = (db.quotaHolds || []).length, q0 = st();

    // CR7C-RACE — two orders, same pair: the first Submit holds the quota → the second gets "short"
    const A = mk([{ sku: SKU, qty: 1, price: 199 }]), B = mk([{ sku: SKU, qty: 1, price: 199 }]);
    const need = Math.max(1, Math.min(global.cr7QuotaFree(A, SKU), global.cr7Atp(SKU, A.id)));
    global.cr7DraftSave(A, Object.assign(global.cr7DraftNew(A), { lines: [{ sku: SKU, qty: need, price: 199, lineType: 'sale' }] })); global.cr7DraftSave(B, global.cr7DraftNew(B));
    const rA = global.cr7SubmitDomain(A), rB = global.cr7SubmitDomain(B), qA = st(), hA = global.cr7OrderHolds(A.id)[0];
    const ra = { need, a: rA.result, b: rB.result, bAvail: rB.rows && rB.rows[0].avail, heldA: held(A, 'reserved'), free: [q0.free, qA.free], reserved: [q0.reserved, qA.reserved], noExp: !!hA && hA.expiresAt == null };
    A.status = 'cancelled'; persist(); const qAc = st();   // cancelling A gives the quota back
    step('CR7C-RACE (2nd Submit of the same quota = short · lock with no expiry (v1.10.8) · cancel releases)', ra.a === 'pass' && ra.b !== 'pass' && ra.bAvail === 0 && ra.heldA === need && qA.reserved === q0.reserved + need && qA.free === q0.free - need && ra.noExp && held(A, 'released') === need && qAc.free === q0.free && qAc.reserved === q0.reserved, Object.assign(ra, { afterCancel: qAc.free }));
    B.status = 'cancelled'; persist();

    // CR7C-LOCK — review passes → every hold locked · stage 3 · free unchanged · drawer shows it
    const C = mk([{ sku: SKU, qty: 5, price: 199 }]); const rC = sub(C), s1 = st(); global.cr7Lock(C.id); const s2 = st();
    global.cr6OrderDrawer(C.id, { noHash: true }); await wait(250); const dq = document.querySelector('[data-cr7-quota]'), lk = { drawer: !!dq && dq.querySelectorAll('[data-cr7-hold="locked"]').length === 1, pairFree: Number(dq?.querySelector(`[data-cr7-qpair="${SKU}"]`)?.dataset.free) === s2.free };
    if (W < 768) lk.noScroll = document.documentElement.scrollWidth <= innerWidth + 1;
    global.cr6DwClose();
    step('CR7C-LOCK (locked · stage 3 · free unchanged · drawer quota section)', rC.result === 'pass' && held(C, 'locked') === 5 && !held(C, 'reserved') && global.cr7OrderHolds(C.id).every(h => h.expiresAt == null) && global.cr7Stage(C) === 3 && s2.locked === s1.locked + 5 && s2.reserved === s1.reserved - 5 && s2.free === s1.free && Object.values(lk).every(Boolean), Object.assign(lk, { s1, s2 }));

    // CR7C-USE-IV — TRCLOUD IV number = cut point · used once (the document is not deducted again) · a smaller IV releases the difference
    const D = mk([{ sku: SKU, qty: 6, price: 199 }]), c0 = consumedFor(P, SKU), f0 = st().free; sub(D);
    await login('finance'); const rD = global.cr7Issue(D), dD = orderDoc(D); await login('salesAdmin', 'sa-mt');
    const u = { issued: !!rD.ok, used: held(D, 'used') === 6, once: consumedFor(P, SKU) === c0 + 6, free: st().free === f0 - 6, docHeld: !!dD && dD.cr7Hold === true && !quotaDeducted(dD), stage4: global.cr7Stage(D) === 4 };
    const E = mk([{ sku: SKU, qty: 10, price: 199 }]), f1 = st().free; sub(E); global.cr7Lock(E.id); const rE = global.cr7Use(E.id, [{ sku: SKU, qty: 7 }], 'IV test');
    u.partial = rE.used === 7 && rE.released === 3 && held(E, 'used') === 7 && held(E, 'released') === 3 && st().free === f1 - 7;
    step('CR7C-USE-IV (IV = Q-used · counted once · smaller IV → difference free)', Object.values(u).every(Boolean), u);

    // CR7C-USE-OUT — consignment SO: locked at the SO · used when goods leave the warehouse
    const G = mk([{ sku: SKU, qty: 4, price: 199 }], { mtMode: 'consign' }); const kindG = global.cr7Kind(G); sub(G);
    await login('admin'); const rG = global.cr7Issue(G); await login('salesAdmin', 'sa-mt');
    const og = { kind: kindG, issued: !!rG.ok, doc: orderDoc(G)?.docType, lockedAtSO: held(G, 'locked') === 4 && !held(G, 'used') };
    G.ship = 'shipped'; G.shippedAt = Date.now(); persist(); og.usedOut = held(G, 'used') === 4 && !held(G, 'locked');
    step('CR7C-USE-OUT (consignment: locked at SO · used at goods out)', og.kind === 'mt-consign' && og.issued && og.doc === 'SO-consign' && og.lockedAtSO && og.usedOut, og);

    // CR7C-NO-EXPIRE (v1.10.8 replaces CR7C-EXPIRE) — Submit locks the quota with no expiry date · an old-style date is cleared · a sweep 30 days on releases nothing
    // · no My-work warning · stage stays 2 · no ⚑ / timeline expiry · the drawer and labels say ล็อก (never จอง) · resubmit still works
    const H = mk([{ sku: SKU, qty: 3, price: 199 }]), fH = st().free; sub(H); const ex = { noDate: global.cr7OrderHolds(H.id).length > 0 && global.cr7OrderHolds(H.id).every(h => h.expiresAt == null) };
    global.cr7OrderHolds(H.id).forEach(h => { h.expiresAt = Date.now() + 12 * 3600e3; }); persist(); ex.cleared = global.cr7OrderHolds(H.id).every(h => h.expiresAt == null);
    global.navigate('overview'); await wait(500); ex.noSoon = !document.querySelector(`[data-cr7-work="holdSoon"][data-hm-order="${H.id}"]`);
    global.cr7OrderHolds(H.id).forEach(h => { h.expiresAt = Date.now() - 1000; }); const nSw = global.cr7QuotaSweep(Date.now() + 30 * 864e5);
    const dr = global.cr7QuotaHTML(H);
    Object.assign(ex, { kept: held(H, 'reserved') === 3 && !held(H, 'released'), stage2: global.cr7Stage(H) === 2, noFlag: !global.cr7FlagChips(H).includes(t('cr7HoldExpired')), noEvent: !(H.events || []).some(e => e.key === 'cr7EvExpire'), free: st().free === fH - 3,
      label: t('cr7Q_reserved') === t('cr7Q_locked'), drawer: !/จอง|reserved/i.test(dr.replace(/data-cr7-hold="[a-z]+"/g, '').replace(/cr7-q-[a-z]+/g, '')) && !dr.includes(t('cr7QExpire')) });
    const rH = global.cr7SubmitDomain(H); ex.noDouble = held(H, 'reserved') + held(H, 'locked') === 3 && global.cr7Stage(H) >= 2;
    step('CR7C-NO-EXPIRE (Submit = ล็อก no expiry · sweep +30 days keeps it · stage 2 · no warning / ⚑ · drawer says ล็อก · resubmit never locks twice)', Object.values(ex).every(Boolean), Object.assign(ex, { nSw, re: rH.result }));

    // CR7C-LEGACY — documents made before 07c keep the v1.6 deduction (quotaStage SO = at SO · IV = at IV) · the policy page is read-only by document type
    const L = mk([{ sku: SKU, qty: 2, price: 199 }]), cl0 = consumedFor(P, SKU);
    const d1 = { id: 'DOC-UAT-7C-1', orderId: L.id, partner: P, ref: L.id, so: 'SO-OLD-1', invoice: null, lines: [{ sku: SKU, qty: 2, price: 199 }], vat: L.vat, quotaStage: 'SO', time: Date.now() };
    db.documents.push(d1); L.document = d1.id; persist(); const cl1 = consumedFor(P, SKU);
    d1.quotaStage = 'IV'; persist(); const cl2 = consumedFor(P, SKU); d1.invoice = 'IV-OLD-1'; persist(); const cl3 = consumedFor(P, SKU);
    const box = document.createElement('div'); box.innerHTML = global.quotaPolicyPanel();
    const lg = { so: cl1 === cl0 + 2, ivWait: cl2 === cl0, ivDone: cl3 === cl0 + 2, noHold: !global.cr7OrderHolds(L.id).length, panel: !!box.querySelector('[data-cr7-cutpoint]') && box.querySelectorAll('[data-cr7-cut]').length === CR7_KINDS.length && !box.querySelector('[data-quota-stage]'), cutIV: box.querySelector('[data-cr7-cut="tt"]')?.innerText.includes(t('cr7CutIV')) || box.querySelector('[data-cr7-cut="tt"]')?.textContent.includes(t('cr7CutIV')) };
    step('CR7C-LEGACY (old documents deduct as before · cut point table read-only)', Object.values(lg).every(Boolean), lg);

    // CR7C-SAME — the same pair shows the same numbers: sales quota table · drawer · order check (v1.6) · state
    global.navigate('allocation'); await wait(400);
    const row = document.querySelector(`[data-stock-receive="${P}"][data-stock-sku="${SKU}"]`)?.closest('tr'), qs = st();
    const sm = { cols: document.querySelectorAll('#page th [data-cr7-qcol]').length === 4, row: !!row, table: !!row && ['reserved', 'locked', 'used', 'free'].every(k => Number(row.querySelector(`[data-cr7-q="${k}"] b`)?.textContent.replace(/[^\d-]/g, '')) === qs[k]) };
    if (W < 768) sm.noScroll = document.documentElement.scrollWidth <= innerWidth + 1;
    const M = mk([{ sku: SKU, qty: 1, price: 199 }]); sm.check = orderQuota(M).find(r => r.sku === SKU)?.left === global.qpFreeOf(P, SKU);   // v1.10.6: an order checks the channel pool
    step('CR7C-SAME (quota table columns · drawer · order check = channel pool)', Object.values(sm).every(Boolean), Object.assign(sm, { qs }));

    // CR7C-FEED — Supply quota: reserved = reserved + locked · committed = used · selfCheck 9 (quota_ops) still passes
    const fr = global.feedReserved(P, SKU), qf = st(), fd = { reserved: fr === qf.reserved + qf.locked, committed: Math.max(0, consumedFor(P, SKU) - fr) === qf.used };
    await global.Supply.ensureData(); const App = global.App, chk = App.sc && App.sc.checks.find(x => x.id === 'quota_ops'); fd.selfCheck9 = !!chk && chk.ok;
    const i = App.DB.skuIdx.get(SKU), j = App.DB.accIdx.get(P), m = db.feedBase && db.feedBase.month, rq = i != null && j != null && m ? App.DB.quotaRes[i].get(m) : null; fd.supplyRes = !!rq && Math.abs(rq[j] - fr) < 0.5;
    step('CR7C-FEED (Supply reserved = reserved + locked · committed = used · selfCheck 9)', Object.values(fd).every(Boolean), Object.assign(fd, { fr, qf }));

    step('CR7C-INVARIANT (start: no holds · end: approved = free + reserved + locked + used for every pair)', inv0 === true && h0 === 0 && inv() === true, { inv0, h0, end: inv() });
    step('CR7C-CONSOLE', S.errors.length === before, { errors: S.errors.slice(before) });
    await login('director');
    return res.map(x => Object.assign({ width: W }, x));
  }

  async function cr07d() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length, W = innerWidth;
    const closeModal = () => { const d = document.getElementById('modal'); if (d && d.open) { d.dataset.c5Dirty = ''; d.close(); } };
    const noIso = () => !/20\d\d-\d\d-\d\d/.test(pageText()), noScroll = () => document.documentElement.scrollWidth <= innerWidth + 1;
    const fit = () => [...document.querySelectorAll('#page .tablewrap')].every(x => x.scrollWidth <= x.clientWidth + 4);
    const held = (o, s, kind) => global.cr7OrderHolds(o.id).filter(h => h.state === s && (!kind || h.kind === kind)).reduce((a, h) => a + h.qty, 0);
    const sub = (o, lines) => { const d = global.cr7DraftNew(o); if (lines) d.lines = lines; const r = global.cr7DraftSave(o, d); return r.ok ? global.cr7SubmitDomain(o) : r; };
    const sum = ls => ls.reduce((s, l) => s + (+l.qty || 0), 0);

    // CR7D-PO-TICKET — 6 mock tickets · non-PO file → Ignored (reason) · Approve = MT order + PO Ref + SLA Ref (outright / consignment) · open = PO − issued · split the open part
    await login('salesAdmin', 'sa-mt');
    const T = global.cr7PoTickets(), np = T.find(k => !k.files.some(f => f.kind === 'po')), k1 = T[0], k2 = T[1];
    const po = { n: T.length === 6, allNew: T.every(k => k.status === 'new'), twoFiles: T.some(k => k.files.length === 2), nonPo: !!np };
    po.ignoreNoReason = global.cr7PoIgnore(np.id, '').error === 'cr7NoReason'; po.ignored = global.cr7PoIgnore(np.id, 'UAT: delivery note scan').ok && np.status === 'ignored'; po.notAgain = global.cr7PoApprove(np.id).ok === false;
    po.bad = global.cr7PoApprove(k1.id, { poRef: '' }).error === 'cr7PoBad';
    const o1 = global.cr7PoApprove(k1.id, { mode: 'outright' }).order, o2 = global.cr7PoApprove(k2.id, { mode: 'consign' }).order;
    po.out = !!o1 && global.cr7Kind(o1) === 'mt-outright' && o1.externalId === k1.poRef && o1.slaRef === k1.slaRef && o1.poTicket === k1.id && o1.dueDate === k1.due && !global.cr7SoActive(o1);
    po.con = !!o2 && global.cr7Kind(o2) === 'mt-consign' && o2.slaRef === k2.slaRef;
    po.once = global.cr7PoApprove(k1.id).already === true && db.orders.filter(o => o.poTicket === k1.id).length === 1;
    const L1 = getOrderLines(o1), poQty = sum(L1), part = L1[0].qty - 18; po.open0 = global.cr7PoOpenQty(k1) === poQty;
    const s1 = sub(o1, [{ sku: L1[0].sku, qty: part, price: L1[0].price, lineType: 'sale' }]);

    // CR7D-MT-OUT — outright: Draft IV · Submit · no SO step anywhere · Account passes → IV from TRCLOUD · quota used once
    const mo = { submit: s1.result === 'pass', stage2: global.cr7Stage(o1) === 2, wait: orderActionPlan(o1).label === 'cr7WaitAcct' && !orderActionPlan(o1).action, retired: global.soSubmit({ orderId: o1.id }).error === 'cr7SoRetired' };
    global.navigate('orders'); await wait(250); mo.noSoRow = !document.querySelector('[data-cr6-stage="so"]');
    await login('finance'); mo.inQueue = global.cr7RqRows('acct').some(o => o.id === o1.id);
    const r1 = global.cr7RqApprove([o1.id], 'acct'), d1 = orderDoc(o1);
    mo.iv = r1.ok && r1.count === 1 && !!d1 && !!d1.invoice && !d1.so && d1.docType === 'IV' && !(db.soRequests || []).some(r => r.orderId === o1.id);
    mo.used = held(o1, 'used') === part && !held(o1, 'reserved') && !held(o1, 'locked'); mo.left = !global.cr7RqRows('acct').some(o => o.id === o1.id);
    step('CR7D-MT-OUT (Draft IV → Submit → Account → IV · no SO request · quota used at IV)', Object.values(mo).every(Boolean), mo);

    await login('salesAdmin', 'sa-mt');
    po.open = global.cr7PoOpenQty(k1) === poQty - part;
    const sp = global.cr7PoSplit(k1.id), o1b = sp.order;
    po.split = sp.ok && sum(getOrderLines(o1b)) === poQty - part && o1b.poTicket === k1.id && o1b.externalId === k1.poRef && global.cr7Stage(o1b) === 1;
    po.oneOpenDraft = global.cr7PoSplit(k1.id).error === 'cr7PoPending';
    global.navigate('poTicket'); await wait(300);
    po.page = view === 'poTicket' && document.querySelectorAll('[data-cr7-tk]').length === T.length && document.querySelector(`[data-cr7-tk="${np.id}"]`)?.dataset.st === 'ignored' && Number(document.querySelector(`[data-cr7-tk="${k1.id}"] [data-cr7-open]`)?.textContent.replace(/[^\d]/g, '')) === poQty - part && noIso();
    po.layout = W < 768 ? noScroll() : fit();
    global.cr6OrderDrawer(o1.id, { noHash: true }); await wait(250); po.drawer = Number(document.querySelector('[data-cr7-po-open]')?.dataset.cr7PoOpen) === poQty - part; global.cr6DwClose();
    await login('salesRep', 'sales-tt'); po.deny = !global.workCanVisit('poTicket') && global.cr7PoApprove(T[2].id).error === 'denied';
    step('CR7D-PO-TICKET (6 tickets · Ignored needs a reason · Approve → MT order + PO Ref + SLA Ref · open = PO − issued · split)', Object.values(po).every(Boolean), po);

    // CR7D-CONSIGN — consignment: Draft SO · Sales MT reviews (stock / WOS read-only) → SO from TRCLOUD · locked at SO · used when goods leave · delivered → Supply Sales In without an IV
    await login('salesAdmin', 'sa-mt');
    const L2 = getOrderLines(o2), q2 = sum(L2), s2 = sub(o2);
    const cn = { submit: s2.result === 'pass', type: global.cr7DocType(o2) === 'SO-consign', wait: orderActionPlan(o2).label === 'cr7WaitConsign' };
    await login('finance'); cn.notAcct = !global.cr7RqRows('acct').some(o => o.id === o2.id) && !global.cr7RqTabs().includes('consign');
    await login('salesRep', 'sales-mt'); cn.tabs = global.cr7RqTabs().join(',') === 'consign'; cn.inQueue = global.cr7RqRows('consign').some(o => o.id === o2.id);
    global.navigate('reviewQueue'); await wait(350);
    cn.row = !!document.querySelector(`[data-cr7-rq-row="${o2.id}"]`); cn.tabCount = Number(document.querySelector('[data-cr7-rq-tab="consign"] b')?.textContent) === global.cr7RqRows('consign').length;
    cn.layout = W < 768 ? noScroll() : fit();
    const rc = global.cr7RqApprove([o2.id], 'consign'), d2 = orderDoc(o2);
    cn.so = rc.ok && !!d2 && !!d2.so && !d2.invoice && d2.docType === 'SO-consign'; cn.lockedAtSO = held(o2, 'locked') === q2 && !held(o2, 'used');
    await global.Supply.ensureData(); const App = global.App, sku2 = L2[0].sku;
    const siOf = () => (global.supplyFeed(App.base).raw.sales_in || []).filter(r => r.account_id === o2.partner && r.sku === sku2).reduce((s, r) => s + (+r.qty || 0), 0);
    const si0 = siOf(); o2.ship = 'delivered'; o2.shippedAt = Date.now(); o2.deliveredAt = Date.now() + 1; persist();
    cn.usedOut = held(o2, 'used') === q2 && !held(o2, 'locked');
    await login('warehouse'); global.wmsRefreshMock(); await login('salesAdmin', 'sa-mt');
    const si1 = siOf(), want = L2.filter(l => l.sku === sku2).reduce((s, l) => s + l.qty, 0);
    cn.salesIn = si1 - si0 === want && !!global.feedSaleDoc(o2);
    if (!cn.salesIn) cn.dbg = { si0, si1, want, doc: !!global.feedSaleDoc(o2), shipped: global.feedShipped(o2), built: db.feedBase.builtAt, cut: db.wmsSnapshot.asOf, at: o2.shippedAt, acc: !!App.base.account_master.find(a => a.account_id === o2.partner) };
    step('CR7D-CONSIGN (Sales MT reviews · SO number · locked at SO · used at goods out · Supply Sales In without IV)', Object.values(cn).every(Boolean), cn);

    // CR7D-TT — Sales TT creates for own customer (price list · free quota in the form) → Admin TT drafts IV + submits · no SO · Sales TT follows it
    await login('salesRep', 'sales-tt');
    const ttP = global.cr7CreatePartners('tt'), tp0 = ttP[0], other = db.partners.find(p => p.type === 'TT' && !ttP.includes(p));
    const ttSku = db.allocations.filter(a => a.partner === tp0?.id && a.status === 'approved').map(a => a.sku).find(s => global.cr7QuotaState(tp0.id, s).free >= 5 && global.cr7Atp(s) >= 5);
    const tt = { can: global.cr7CanCreate('tt'), own: ttP.length > 0 && ttP.every(p => p.type === 'TT' && p.sales === 'Sales A'), sku: !!ttSku };
    const rt = global.cr7CreateOrder('tt', tp0.id, [{ sku: ttSku, qty: 5, price: 1 }]), ot = rt.order;
    tt.created = rt.ok && global.cr7Kind(ot) === 'tt' && getOrderLines(ot)[0].price === global.cr7ListPrice(ttSku) && ot.handoff?.to === 'sa-tt' && (ot.events || []).some(e => e.key === 'cr7EvHandoff');
    tt.repSees = canAccessOrder(ot) && !global.cr7CanDraft(ot); tt.notOthers = !other || global.cr7CreateOrder('tt', other.id, [{ sku: ttSku, qty: 1 }]).ok === false;
    global.navigate('orders'); await wait(250); tt.quick = !!document.querySelector('[data-cr7-new="tt"]');
    global.cr7NewOrderModal('tt'); await wait(250); const fm = document.getElementById('cr7NewForm');
    tt.form = !!fm && !!fm.querySelector('[data-cr7-free]') && !fm.querySelector('[data-f="price"]'); if (W < 768) tt.formFit = noScroll() && fm.scrollWidth <= fm.clientWidth + 4; closeModal();
    await login('salesAdmin', 'sa-tt'); const st2 = sub(ot);
    tt.admin = st2.result === 'pass' && global.cr7DocType(ot) === 'IV' && orderActionPlan(ot).label === 'cr7WaitAcct' && !global.cr7SoActive(ot);
    await login('finance'); const rtt = global.cr7RqApprove([ot.id], 'acct'); tt.iv = rtt.ok && !!orderDoc(ot)?.invoice;
    await login('salesRep', 'sales-tt'); tt.follow = canAccessOrder(ot) && global.cr7Stage(ot) === 4;
    step('CR7D-TT (Sales TT → Admin TT · price list · free quota in the form · IV · no SO)', Object.values(tt).every(Boolean), tt);

    // CR7D-DIRECT — Admin Direct keys the customer PO · below the price list → Sales Director first (no draft before) · reject needs a reason · hidden from other departments
    await login('salesAdmin', 'sa-direct');
    const dp = global.cr7CreatePartners('direct'), dsku = db.allocations.filter(a => a.partner === dp[0]?.id && a.status === 'approved').map(a => a.sku).find(s => global.cr7Atp(s) >= 10), lp = global.cr7ListPrice(dsku);
    const dr = { two: dp.length === 2 && dp.every(p => p.group === 'Direct'), noPo: global.cr7CreateOrder('direct', dp[0].id, [{ sku: dsku, qty: 2, price: lp }], {}).ok === false };
    const ok1 = global.cr7CreateOrder('direct', dp[0].id, [{ sku: dsku, qty: 2, price: lp }], { poRef: 'CUST-PO-1' }).order;
    const low = global.cr7CreateOrder('direct', dp[1].id, [{ sku: dsku, qty: 3, price: Math.round(lp * 0.8) }], { poRef: 'CUST-PO-2' }).order;
    const rej = global.cr7CreateOrder('direct', dp[1].id, [{ sku: dsku, qty: 1, price: Math.round(lp * 0.5) }], { poRef: 'CUST-PO-3' }).order;
    dr.atList = !!ok1 && !ok1.cr7Approval && global.cr7Kind(ok1) === 'direct' && ok1.externalId === 'CUST-PO-1' && sub(ok1).result === 'pass' && orderActionPlan(ok1).label === 'cr7WaitAcct';
    dr.below = !!low?.cr7Approval?.pending && Math.abs(low.cr7Approval.disc - 20) < 1 && global.cr7DraftSave(low, global.cr7DraftNew(low)).error === 'cr7WaitPriceErr' && orderActionPlan(low).label === 'cr7WaitPrice';
    dr.selfNo = global.cr7DirectPriceDecide(low, true).error === 'denied';
    await login('director'); dr.queue = global.cr7RqRows('price').some(o => o.id === low.id) && global.cr7RqRows('price').some(o => o.id === rej.id);
    dr.reason = global.cr7RqReject(rej.id, 'price', '').error === 'cr7NoReason'; dr.rejected = global.cr7RqReject(rej.id, 'price', 'UAT: too low').ok && rej.cr7Approval.rejected;
    dr.approved = global.cr7RqApprove([low.id], 'price').count === 1 && low.cr7Approval.approved && db.logs.some(l => l.ref === low.id);
    await login('salesAdmin', 'sa-direct'); dr.after = sub(low).result === 'pass' && global.cr7DraftSave(rej, global.cr7DraftNew(rej)).error === 'cr7WaitPriceErr';
    await login('salesAdmin', 'sa-mt'); dr.hiddenMT = !canAccessOrder(low) && !db.partners.filter(p => p.group === 'Direct').some(p => global.visiblePartner(p));
    await login('manager', 'mgr-tt'); dr.hiddenMgr = !canAccessOrder(low);
    await login('finance'); dr.acct = global.cr7RqRows('acct').some(o => o.id === low.id);
    step('CR7D-DIRECT (customer PO Ref · price below list → Sales Director first · reason to reject · hidden from MT / TT)', Object.values(dr).every(Boolean), dr);

    // CR7D-ACCT — Account: pass · return with a reason (hold stays) · Admin sends again (same lines: no new Submit · changed: Submit again) · batch approve · tab = home number
    await login('salesAdmin', 'sa-mt');
    const base = db.orders.find(o => o.id === o1b.id), P = base.partner;
    const skus = [...new Set(db.allocations.filter(a => a.partner === P && a.status === 'approved').map(a => a.sku))].filter(s => global.cr7QuotaState(P, s).free >= 20 && global.cr7Atp(s) >= 20);
    const A = base, sA = sub(A, [{ sku: skus[0], qty: 4, price: global.cr7ListPrice(skus[0]), lineType: 'sale' }]);
    const B = global.cr7PoApprove(T[2].id, { mode: 'outright' }).order, lB = getOrderLines(B)[0], sB = sub(B, [{ sku: lB.sku, qty: 3, price: lB.price, lineType: 'sale' }]);
    const ac = { submitted: sA.result === 'pass' && sB.result === 'pass' };
    await login('finance');
    ac.reason = global.cr7RqReject(A.id, 'acct', '').error === 'cr7NoReason'; const subT = A.submit.time;
    ac.returned = global.cr7RqReject(A.id, 'acct', 'UAT: wrong tax id').ok && !!A.acctReturned && held(A, 'reserved') === 4 && !global.cr7RqRows('acct').some(o => o.id === A.id);
    await login('salesAdmin', 'sa-mt');
    ac.plan = orderActionPlan(A).action === 'cr7ReReview'; global.cr6OrderDrawer(A.id, { noHash: true }); await wait(250);
    ac.drawer = !!document.querySelector('[data-cr7-returned]') && !!document.querySelector('[data-cr7-next][data-act="cr7Draft"]'); global.cr6DwClose();
    const rr = global.cr7ReReview(A); ac.same = rr.ok && rr.resubmit === false && A.submit.time === subT && !A.acctReturned;
    await login('finance'); global.cr7RqReject(A.id, 'acct', 'UAT: price list check');
    await login('salesAdmin', 'sa-mt'); const ed = global.cr7DraftSave(A, Object.assign(global.cr7DraftNew(A), { lines: [{ sku: skus[0], qty: 6, price: global.cr7ListPrice(skus[0]), lineType: 'sale' }] }));
    const rr2 = global.cr7ReReview(A); ac.changed = ed.ok && rr2.resubmit === true && rr2.result === 'pass' && held(A, 'reserved') === 6 && held(A, 'released') === 4;
    await login('finance'); try { hmShowAll = true; } catch (e) { } global.navigate('overview'); await wait(500);
    const hm = document.querySelector('[data-cr7-rq-home="acct"]'), nQ = global.cr7RqRows('acct').length; ac.home = !!hm && Number(hm.dataset.n) === nQ;
    global.navigate('reviewQueue'); await wait(350); ac.tab = Number(document.querySelector('[data-cr7-rq-tab="acct"] b')?.textContent) === nQ && document.querySelectorAll('[data-cr7-rq-row]').length === nQ;
    [A.id, B.id].forEach(id => { const c = document.querySelector(`[data-cr7-rq-sel="${id}"]`); if (c) c.checked = true; }); document.getElementById('cr7RqApproveSel')?.click(); await wait(300);
    ac.batch = !!orderDoc(A)?.invoice && !!orderDoc(B)?.invoice && global.cr7RqRows('acct').length === nQ - 2 && A.cr7Review?.tab === 'acct';
    ac.noIso = noIso(); ac.layout = W < 768 ? noScroll() : fit();
    step('CR7D-ACCT (pass · return with reason · send again · batch · tab = home)', Object.values(ac).every(Boolean), ac);

    // CR7D-TESTER-LINE — a tester line (price 0) on the sale draft: held from the non-sale quota · sale quota untouched · same IV with a 0-price line
    await login('salesAdmin', 'sa-mt');
    const kT = T[3], oT = global.cr7PoApprove(kT.id, { mode: 'outright' }).order, lT = getOrderLines(oT)[0], q0 = global.cr7QuotaState(oT.partner, lT.sku);
    const sT = sub(oT, [{ sku: lT.sku, qty: 4, price: lT.price, lineType: 'sale' }, { sku: lT.sku, qty: 2, price: 0, lineType: 'tester' }]), q1 = global.cr7QuotaState(oT.partner, lT.sku);
    const te = { submit: sT.result === 'pass', saleHold: held(oT, 'reserved', 'sale') === 4, testerHold: held(oT, 'reserved', 'nonsale') === 2, saleQuota: q1.reserved === q0.reserved + 4 && q1.free === q0.free - 4 };
    await login('finance'); global.cr7RqApprove([oT.id], 'acct'); const dT = orderDoc(oT);
    te.oneDoc = !!dT?.invoice && (dT.lines || []).some(l => l.lineType === 'tester' && l.price === 0 && l.qty === 2) && (dT.lines || []).some(l => (l.lineType || 'sale') === 'sale' && l.qty === 4);
    te.noTs = !dT.tsNo && (db.documents || []).filter(d => d.orderId === oT.id).length === 1;
    step('CR7D-TESTER-LINE (tester on the sale document · non-sale hold · sale quota −sale qty only · one IV)', Object.values(te).every(Boolean), te);

    // CR7D-LEGACY-SO — an old SO request keeps working (SO / IV read) · no new request can be made · the page says so
    await login('salesAdmin', 'sa-mt');
    const now = Date.now(), lid = 'OR-UAT-7D-LEGACY', lsku = skus[1] || skus[0];
    db.orders.unshift({ id: lid, customer: 'UAT legacy SO', phone: '080-000-0000', address: 'Demo', billingAddress: 'Demo', partner: P, channel: 'originManual', payment: 'transfer', pay: 'unpaid', lines: [{ sku: lsku, qty: 2, price: 199 }], sku: lsku, qty: 2, price: 199, vat: 7, confirmed: false, status: 'orderPending', ship: 'toShip', tracking: '', salesOwner: partner(P).sales, externalId: 'UAT-' + lid, tags: ['MT'], internalNote: '', events: [], packed: {}, time: now });
    const lg0 = db.orders.find(o => o.id === lid); persist();
    const c1 = global.orderTransition(lg0, 'confirm'), c2 = global.orderTransition(lg0, 'quota'), prev = global.soPrepare(lid);
    const lg = { prep: !!c1.ok && !!c2.ok && !!prev.ok, newRefused: global.soSubmit(prev).error === 'cr7SoRetired' };
    const made = typeof cr7SoSubmitV16 === 'function' ? cr7SoSubmitV16(prev) : { ok: false };   // an "old" request, made the v1.6 way
    lg.old = !!made.ok && !!global.soActiveForOrder(lid) && !global.cr7RqRows('acct').some(o => o.id === lid);
    await login('finance'); const so = global.soActiveForOrder(lid);
    lg.reads = !!so && !!global.soReadResult(so.id, 'SO').ok && !!global.soReadResult(so.id, 'IV').ok && !!orderDoc(lg0)?.invoice;
    await login('salesAdmin', 'sa-mt');
    global.navigate('soRequests'); await wait(300); lg.banner = !!document.querySelector('[data-cr7-so-retired]');
    step('CR7D-LEGACY-SO (old request still gets SO / IV · new request refused · banner)', Object.values(lg).every(Boolean), lg);

    step('CR7D-INVARIANT (approved = free + reserved + locked + used)', global.cr7QuotaCheck().ok, { check: global.cr7QuotaCheck().bad?.slice?.(0, 3) });
    step('CR7D-CONSOLE', S.errors.length === before, { errors: S.errors.slice(before) });
    await login('director');
    return res.map(x => Object.assign({ width: W }, x));
  }

  async function cr07e() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length, W = innerWidth;
    const noScroll = () => document.documentElement.scrollWidth <= innerWidth + 1, fit = () => [...document.querySelectorAll('#page .tablewrap')].every(x => x.scrollWidth <= x.clientWidth + 4);
    const held = (o, s) => global.cr7OrderHolds(o.id).filter(h => h.state === s).reduce((a, h) => a + h.qty, 0);
    await login('salesAdmin', 'sa-ecom');
    const web = db.ecomConnections.find(c => c.id === 'web'), shp = db.ecomConnections.find(c => c.id === 'shopee');
    const wKey = Object.keys(web.mapping).find(k => web.mapping[k]), sku = web.mapping[wKey];
    let seq = 0;
    const CH = 'social-facebook', csku = (db.allocations.find(a => a.partner === CH && a.status === 'approved') || {}).sku;   // chat orders (Facebook · IG · Call) have their own partners with quota
    const q = (ch, extra) => { seq++; const it = Object.assign({ id: 'IN-UAT7E-' + seq, channel: ch.id, sourceId: 'UAT7E-' + ch.id.toUpperCase() + '-' + seq, sourceSKU: Object.keys(ch.mapping).find(k => ch.mapping[k]), qty: 2, price: 199, customer: 'UAT 7E ' + seq, phone: '081-700-' + String(seq).padStart(4, '0'), address: '99/1 ถนนสุขุมวิท แขวงคลองเตย กรุงเทพฯ 10110', createdAt: Date.now(), internalOrder: null }, extra || {}); db.ecomQueue.push(it); return it; };
    const byQ = it => db.orders.find(o => o.sourceKey === it.channel + ':' + it.sourceId);
    const chat = (lines, extra) => { seq++; const o = Object.assign({ id: 'OR-UAT-7E-' + seq, customer: 'UAT chat ' + seq, phone: '082-700-' + String(seq).padStart(4, '0'), address: '12 ถนนพระราม 9 ห้วยขวาง กรุงเทพฯ 10310', billingAddress: '', partner: CH, channel: 'originFacebook', payment: 'transfer', pay: 'unpaid', lines, sku: lines[0].sku, qty: lines[0].qty, price: lines[0].price, vat: 7, confirmed: false, status: 'orderPending', ship: 'toShip', tracking: '', salesOwner: 'E-commerce', externalId: '', tags: ['EC'], internalNote: '', events: [], packed: {}, time: Date.now() + seq }, extra || {}); db.orders.unshift(o); persist(); global.cr7DraftSave(o, global.cr7DraftNew(o)); return { o, r: global.cr7SubmitDomain(o) }; };

    // CR7E-AUTO — a synced web order: Draft SO + Submit + approval by the system → SO · quota locked · stage 3 · nobody clicked
    const a1 = q(web), sy = global.syncEcomOrders('web'), o1 = byQ(a1);
    const au = { sync: !!sy.ok, kind: !!o1 && global.cr7Kind(o1) === 'online', so: !!orderDoc(o1)?.so && !orderDoc(o1).invoice, stage3: global.cr7Stage(o1) === 3, locked: held(o1, 'locked') === 2, auto: (o1.events || []).some(e => e.key === 'cr7EvAuto'), system: o1.submit?.actor === 'system' && o1.draft?.actor === 'system' };
    step('CR7E-AUTO (synced order → Draft SO + Submit + approved by the system · SO · locked · stage 3)', Object.values(au).every(Boolean), au);

    // CR7E-CHAT — a chat order keyed by Admin Ecom: Submit → the same automatic approval
    const c1 = chat([{ sku: csku, qty: 3, price: 199 }]);
    const ch = { submit: c1.r.result === 'pass', auto: c1.r.auto === true, so: !!orderDoc(c1.o)?.so, stage3: global.cr7Stage(c1.o) === 3, locked: held(c1.o, 'locked') === 3 };
    step('CR7E-CHAT (Admin Ecom Submit → approved automatically like the web)', Object.values(ch).every(Boolean), ch);

    // CR7E-EXCEPTION — every G6 condition goes to the "Online exceptions" tab with its reason · approve after fixing · a short order is fixed by a new Submit
    const eAddr = chat([{ sku: csku, qty: 1, price: 199 }], { address: '' });
    const eBig = chat([{ sku: csku, qty: 21, price: 1000 }], { phone: c1.o.phone });
    const eNew = chat([{ sku: csku, qty: 6, price: 1000 }]);
    const eShort = chat([{ sku: csku, qty: 999999, price: 0 }]);
    const ex = { addr: JSON.stringify(eAddr.o.cr7Exception?.reasons) === '["addr"]', big: JSON.stringify(eBig.o.cr7Exception?.reasons) === '["big"]', new: JSON.stringify(eNew.o.cr7Exception?.reasons) === '["new"]', short: (eShort.o.cr7Exception?.reasons || []).includes('short') && eShort.r.result !== 'pass' };
    ex.noDoc = [eAddr, eBig, eNew, eShort].every(x => !orderDoc(x.o)); ex.tab = global.cr7RqTabs().includes('online');
    const rows = global.cr7RqRows('online').map(o => o.id); ex.inQueue = [eAddr, eBig, eNew, eShort].every(x => rows.includes(x.o.id));
    global.cr7RqTab = 'online'; try { cr7RqTab = 'online'; } catch (e) { } global.navigate('reviewQueue'); await wait(350);
    ex.reasonUI = !!document.querySelector(`[data-cr7-rq-row="${eBig.o.id}"] [data-cr7-g6="big"]`) && !!document.querySelector(`[data-cr7-rq-row="${eShort.o.id}"] [data-cr7-next][data-act="cr7Draft"]`) && !document.querySelector('[data-cr7-rq="online"] [data-cr7-rq-no]');
    ex.layout = W < 768 ? noScroll() : fit();
    const ra = global.cr7RqApprove([eAddr.o.id, eShort.o.id], 'online'); ex.approve = ra.count === 1 && !!orderDoc(eAddr.o)?.so && !orderDoc(eShort.o) && ra.errors.includes(eShort.o.id);
    global.cr7DraftSave(eShort.o, Object.assign(global.cr7DraftNew(eShort.o), { lines: [{ sku: csku, qty: 1, price: 0, lineType: 'sale' }] })); const rs = global.cr7SubmitDomain(eShort.o);
    ex.fixed = rs.result === 'pass' && rs.auto === true && !eShort.o.cr7Exception && !global.cr7RqRows('online').some(o => o.id === eShort.o.id);
    ex.noReject = global.cr7RqReject(eNew.o.id, 'online', 'x').error === 'cr7UseCancel';
    step('CR7E-EXCEPTION (address · > 20,000 · new customer > 5,000 · Submit short → exceptions tab with the reason · approve · fix)', Object.values(ex).every(Boolean), ex);

    // CR7E-IV — Account issues the IV for Online orders that have their SO (multi-select) → quota used
    await login('finance');
    const ivIds = [o1.id, c1.o.id], inQ = ivIds.every(id => global.cr7RqRows('acct').some(o => o.id === id)), ri = global.cr7RqApprove(ivIds, 'acct');
    const iv = { inQ, count: ri.count === 2, invoice: [o1, c1.o].every(o => !!orderDoc(o)?.invoice), used: held(o1, 'used') === 2 && held(c1.o, 'used') === 3 && !held(o1, 'locked'), stage4: global.cr7Stage(o1) === 4, left: !global.cr7RqRows('acct').some(o => ivIds.includes(o.id)) };
    step('CR7E-IV (Account IV after SO · batch · quota used at IV)', Object.values(iv).every(Boolean), iv);

    // CR7E-MARKETPLACE — Shopee: no Draft / Submit / review · held for picking at once · never refused for quota (over quota shown) · used when goods leave
    await login('salesAdmin', 'sa-ecom');
    const mKey = Object.keys(shp.mapping).find(k => shp.mapping[k]), msku = shp.mapping[mKey], mq0 = global.cr7QuotaState(shp.partner, msku), atp0 = global.cr7Atp(msku);
    const big = Math.max(1, mq0.free) + 5, m1q = q(shp, { qty: big, sourceSKU: mKey }), sm = global.syncEcomOrders('shopee'), m1 = byQ(m1q);
    const newMk = db.orders.filter(o => o.partner === shp.partner && global.cr7Kind(o) === 'marketplace' && global.cr7OrderHolds(o.id).length);
    const heldNew = newMk.reduce((s, o) => s + global.cr7OrderHolds(o.id).filter(h => h.sku === msku && h.state === 'locked').reduce((a, h) => a + h.qty, 0), 0);
    const mk = { sync: !!sm.ok, kind: !!m1 && global.cr7Kind(m1) === 'marketplace', noDraft: !m1.draft && !m1.submit, held: held(m1, 'locked') === big, over: global.cr7QuotaState(shp.partner, msku).free < 0, atp: global.cr7Atp(msku) === Math.max(0, atp0 - heldNew), label: orderActionPlan(m1).label === 'cr7Platform' && !orderActionPlan(m1).action };
    mk.overRow = global.ecomStockRows('shopee').some(r => r.sku === msku && r.over === true);
    global.navigate('orders'); await wait(150); const fs = ofbState('orders'); fs.d = 'all'; fs.src = 'shopee'; ofbApply('orders'); await wait(250);
    const shown = [...document.querySelectorAll('#page tbody .order-id-link[data-order]')].map(e => db.orders.find(o => o.id === e.dataset.order)).filter(Boolean);
    mk.filter = shown.length > 0 && shown.every(o => global.cr7Source(o) === 'shopee') && shown.some(o => o.id === m1.id);
    mk.grey = !!document.querySelector('#page tr.cr7-mk') && !document.querySelector('#page tr.cr7-mk [data-cr6-stage="cr7"]') && !document.querySelector('#page tr.cr7-mk [data-cr7-next][data-act="cr7Draft"]');
    fs.src = 'all'; ofbApply('orders'); await wait(150);
    try { cr6EcomStore = 'shopee'; } catch (e) { } global.navigate('allocation'); await wait(350); mk.overUI = !!document.querySelector(`[data-cr7-over="shopee|${msku}"]`); try { cr6EcomStore = ''; } catch (e) { }
    m1.ship = 'shipped'; m1.shippedAt = Date.now(); persist(); mk.used = held(m1, 'used') === big && !held(m1, 'locked');
    step('CR7E-MARKETPLACE (no Draft · held at once · over quota allowed and shown · grey row · source filter · used at goods out)', Object.values(mk).every(Boolean), mk);

    // CR7E-PUBLISH — stock published per store = free quota (07c) · Marketplace = min(free quota, stock available)
    const wr = global.ecomStockRows('web'), sr = global.ecomStockRows('shopee'), ps = global.syncEcomStock('web');
    const pb = { web: wr.length > 0 && wr.every(r => r.saleable === Math.max(0, global.cr7QuotaState(web.partner, r.sku).free)), shopee: sr.every(r => r.saleable === Math.max(0, Math.min(global.cr7QuotaState(shp.partner, r.sku).free, global.cr7Atp(r.sku)))), published: !!ps.ok && wr.every(r => web.published[r.sku] === r.saleable) };
    global.navigate('ecommerce'); await wait(300); pb.page = !!document.querySelector('#page') && (W < 768 ? noScroll() : true);
    step('CR7E-PUBLISH (published = free quota · Marketplace = min(free, stock))', Object.values(pb).every(Boolean), pb);

    step('CR7E-INVARIANT (approved = free + reserved + locked + used)', global.cr7QuotaCheck().ok, { bad: (global.cr7QuotaCheck().bad || []).slice(0, 3) });
    step('CR7E-CONSOLE', S.errors.length === before, { errors: S.errors.slice(before) });
    await login('director');
    return res.map(x => Object.assign({ width: W }, x));
  }

  /* cr07f() — free goods (Diagram 1.5): QUOTA-NONSALE · REQUEST · SUBMIT · APPROVE · TS · SHIP-USE · ISSUE-LEGACY · PAGE · INVARIANT · console */
  async function cr07f() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length, W = innerWidth;
    const noScroll = () => document.documentElement.scrollWidth <= innerWidth + 1, fit = () => [...document.querySelectorAll('#page .tablewrap')].every(x => x.scrollWidth <= x.clientWidth + 4);
    const held = (o, s) => global.cr7OrderHolds(o.id).filter(h => h.state === s).reduce((a, h) => a + h.qty, 0);
    const addr = '88/8 ถนนรัชดาภิเษก แขวงดินแดง กรุงเทพฯ 10400';
    const sku = ((db.productMaster || []).find(m => m.active !== false && global.cr7Atp(m.sku) >= 40 && global.cr7ListPrice(m.sku) > 0) || {}).sku;

    // CR7F-QUOTA-NONSALE — a pool apart from the sales quota (type × SKU × month) · Admin sets → Sales Director (Tester) / Marcom Lead (KOL) approves · no self-approval
    await login('admin');
    const anyMt = db.partners.find(p => p.type === 'MT' && (db.allocations || []).some(a => a.partner === p.id && a.sku === sku && a.status === 'approved'));
    const sale0 = anyMt ? global.cr7QuotaState(anyMt.id, sku).free : null;
    const qT = global.cr7NsQuotaSet('testerMT', sku, 20).quota, qK = global.cr7NsQuotaSet('kol', sku, 10).quota;
    const qs = { sku: !!sku, pending: !!qT && !!qK && qT.status === 'pending' && qK.status === 'pending', zero: global.cr7NsState('testerMT', sku).free === 0, self: global.cr7NsQuotaDecide(qT.id, true).error === 'cr7NsSelf' };
    await login('director'); qs.dirKol = global.cr7NsQuotaDecide(qK.id, true).error === 'denied'; qs.dirOk = global.cr7NsQuotaDecide(qT.id, true).ok === true;
    await login('marcomLead'); qs.leadTester = !global.cr7NsCanOkQuota('testerMT'); qs.leadOk = global.cr7NsQuotaDecide(qK.id, true).ok === true;
    qs.free = global.cr7NsState('testerMT', sku).free === 20 && global.cr7NsState('kol', sku).free === 10 && global.cr7NsState('affiliate', sku).free === 0;
    qs.apart = anyMt ? global.cr7QuotaState(anyMt.id, sku).free === sale0 : true;
    step('CR7F-QUOTA-NONSALE (own pool · Admin sets · Director approves Tester · Marcom Lead approves KOL · no self-approval · sales quota untouched)', Object.values(qs).every(Boolean), qs);

    // CR7F-REQUEST — Sales MT asks a single Tester for an own store · Marcom asks KOL (PR Box) · each only their own types
    await login('salesRep', 'sales-mt');
    const store = global.cr7NsStores('testerMT')[0];
    const rT = global.cr7NsRequest({ type: 'testerMT', partner: store && store.id, address: addr, campaign: 'เปิดสาขาใหม่ UAT', lines: [{ sku, qty: 4 }] }), oT = rT.order;
    const rq = { tester: !!rT.ok && global.cr7Kind(oT) === 'nonsale' && oT.nsType === 'testerMT', free: !!oT && getOrderLines(oT).every(l => l.price === 0 && l.lineType === 'tester'), warn: !!rT.ok && (rT.warn === 'cr7NsUseLine') === (rT.open.length > 0), noKol: global.cr7NsRequest({ type: 'kol', name: 'x', address: addr, campaign: 'x', lines: [{ sku, qty: 1 }] }).error === 'denied', noTT: !global.cr7NsCanRequest('testerTT') };
    // v1.9.4: no free-goods page — request = ＋ สร้างออเดอร์ (mode ไม่คิดเงิน) · list = คำสั่งซื้อ filtered "ไม่คิดเงิน" (old links land there)
    global.navigate('orders'); await wait(250); rq.quick = !!document.querySelector('aside nav button[data-view="orderEntry"]') && global.jeModes().includes('ns') && !document.querySelector('[data-cr7-go="nonsale"]');
    global.navigate('nonsale'); await wait(250); rq.ui = view === 'orders' && global.ofbState('orders').kind === 'nonsale' && !!document.querySelector(`#page .order-id-link[data-order="${oT && oT.id}"]`) && !!document.querySelector(`#page [data-cr7-ns="testerMT"]`);
    await login('marcom');
    const rK = global.cr7NsRequest({ type: 'kol', name: 'คุณเอ (KOL UAT)', phone: '081-777-0001', address: addr, campaign: 'PR Box ธ.ค. UAT', prBox: true, lines: [{ sku, qty: 3 }] }), oK = rK.order;
    rq.kol = !!rK.ok && oK.partner === 'ns-kol' && oK.prBox === true && global.canAccessOrder(oK); rq.noTester = !global.cr7NsCanRequest('testerMT');
    global.navigate('overview'); await wait(250); rq.marcomQuick = !!document.querySelector('aside nav button[data-view="orderEntry"]') && !global.workCanVisit('nonsale');
    global.navigate('nonsale'); await wait(250); const onEntry = view === 'orderEntry' && !!JE && JE.mode === 'ns'; if (typeof global.jeSetTab === 'function') { global.jeSetTab('track'); global.render(); await wait(200); }   // 1.10.25: your orders are in the tab "ติดตามคำสั่งซื้อที่สร้าง"
    rq.marcomUi = onEntry && !!document.querySelector(`[data-o2c-mine-row="${oK && oK.id}"] [data-cr7-prbox]`) && (W < 768 ? noScroll() : fit());
    if (typeof global.jeSetTab === 'function') global.jeSetTab('new');
    step('CR7F-REQUEST (Sales MT → single Tester · Marcom → KOL + PR Box · own types only · quick link · page)', Object.values(rq).every(Boolean), rq);

    // CR7F-SUBMIT — Admin makes the Draft TS (address + purpose · free lines) · Submit checks the non-sale pool → Q-reserved (non-sale · type) · short → not passed
    await login('salesAdmin', 'sa-mt');
    const d1 = global.cr7DraftSave(oT, global.cr7DraftNew(oT)), s1 = global.cr7SubmitDomain(oT);
    const sb = { draft: !!d1.ok && oT.draft.docType === 'TS', pass: s1.result === 'pass', reserved: held(oT, 'reserved') === 4, kind: global.cr7OrderHolds(oT.id).every(h => h.kind === 'nonsale' && h.nonsaleType === 'testerMT'), pool: global.cr7NsState('testerMT', sku).reserved === 4 && global.cr7NsState('testerMT', sku).free === 16 };
    const mtFree = global.qpFreeOf(store.id, sku);   // v1.10.6: a Tester MT order draws from the MT pool (MT accounts + Tester MT rows) — short = over the pool
    const rS = global.cr7NsRequest({ type: 'testerMT', partner: store.id, address: addr, campaign: 'เกิน Quota UAT', lines: [{ sku, qty: mtFree + 1 }] }), oS = rS.order;
    global.cr7DraftSave(oS, global.cr7DraftNew(oS)); const s2 = global.cr7SubmitDomain(oS);
    sb.short = s2.result !== 'pass' && !held(oS, 'reserved') && (s2.rows || []).some(r => r.quota === mtFree);
    sb.noIssue = global.cr7Issue(oT).error === 'cr7NsNeedOk' && !global.cr7NsCanApprove(oT);
    await login('salesAdmin', 'sa-ecom');
    const dK = global.cr7DraftSave(oK, global.cr7DraftNew(oK)), sK = global.cr7SubmitDomain(oK);
    sb.kol = !!dK.ok && sK.result === 'pass' && global.cr7OrderHolds(oK.id).every(h => h.nonsaleType === 'kol') && global.cr7NsState('kol', sku).free === 7;
    await login('admin');
    const rA = global.cr7NsRequest({ type: 'kol', name: 'Affiliate UAT', campaign: 'ไม่มีที่อยู่', lines: [{ sku, qty: 1 }] }), oA = rA.order;
    sb.needAddr = global.cr7DraftSave(oA, global.cr7DraftNew(oA)).error === 'cr7NsNeedAddr';
    oA.address = addr; persist(); global.cr7DraftSave(oA, global.cr7DraftNew(oA)); const sA = global.cr7SubmitDomain(oA);
    sb.selfBlock = sA.result === 'pass' && global.cr7NsApprove(oA).error === 'cr7NsSelf' && !orderDoc(oA);
    step('CR7F-SUBMIT (Draft TS: address + purpose · free lines · non-sale pool checked → Q-reserved · short not passed · no TS before approval)', Object.values(sb).every(Boolean), sb);

    // CR7F-APPROVE — Tester → Sales Manager (tab "Free goods") · KOL → Marcom Lead · pass = locked + TS (G10: not the requester)
    await login('manager', 'mgr-mt');
    const ap = { tab: global.cr7RqTabs().includes('nonsale'), inQ: global.cr7RqRows('nonsale').some(o => o.id === oT.id), noKol: !global.cr7RqRows('nonsale').some(o => o.id === oK.id) };
    global.cr7RqTab = 'nonsale'; try { cr7RqTab = 'nonsale'; } catch (e) { } global.navigate('reviewQueue'); await wait(300);
    ap.ui = !!document.querySelector(`[data-cr7-rq="nonsale"] [data-cr7-rq-row="${oT.id}"]`) && (W < 768 ? noScroll() : fit());
    const ra = global.cr7RqApprove([oT.id], 'nonsale');
    ap.ok = ra.count === 1 && held(oT, 'locked') === 4 && global.cr7Stage(oT) === 3 && orderDoc(oT)?.docType === 'TS';
    await login('marcomLead');
    ap.leadQ = global.cr7RqRows('nonsale').some(o => o.id === oK.id) && !global.cr7RqRows('nonsale').some(o => o.id === oT.id);
    const rk = global.cr7NsApprove(oK); ap.kol = !!rk.ok && orderDoc(oK)?.docType === 'TS' && held(oK, 'locked') === 3;
    step('CR7F-APPROVE (Tester → Sales Manager · KOL → Marcom Lead · locked + TS)', Object.values(ap).every(Boolean), ap);

    // CR7F-TS — the TS from TRCLOUD: no. TS… · value at the lowest sale price (R3 1.7 · 1.10.26; was the price list) · reviewed by the approver · drawer shows type / purpose / PR Box
    const dT = orderDoc(oT), job = (db.cr7Queue || []).filter(j => j.orderId === oT.id && j.cmd === 'ts.create').pop();
    const ts = { no: /^TS/.test(dT.tsNo || ''), value: dT.tsValue === 4 * global.trMinPrice(sku), payload: !!job && job.payload.lines.every(l => l.price === global.trMinPrice(sku)) && job.payload.priceBasis === 'minSale' && !!job.payload.doc && job.payload.doc.type === 'TS' && job.payload.doc.lines.every(l => l.price === global.trMinPrice(sku) && /\(Tester\)$/.test(l.name)) && job.payload.reviewedBy === 'manager' && job.payload.nonsaleType === 'testerMT', lines0: dT.lines.every(l => l.price === 0) };
    global.navigate('orders'); await wait(200);
    if (typeof cr6OrderDrawer === 'function') { cr6OrderDrawer(oK.id, { noHash: true }); await wait(300); }
    ts.drawer = !!document.querySelector('#cr6Drawer [data-cr7-ns-info="kol"] [data-cr7-prbox]');
    try { const w = document.getElementById('cr6Drawer'); if (w) { w.hidden = true; } } catch (e) { }
    step('CR7F-TS (TS no. · value at price list · reviewer · drawer info + PR Box)', Object.values(ts).every(Boolean), ts);

    // CR7F-SHIP-USE — shipped like a sale order → Q-used when goods leave · WMS out + other_out (Tester = sample · KOL = pr)
    oT.ship = 'shipped'; oT.shippedAt = Date.now(); oK.ship = 'shipped'; oK.shippedAt = Date.now(); persist();
    const fo = global.feedTsOut(Date.now() + 1000);
    const su = { used: held(oT, 'used') === 4 && held(oK, 'used') === 3, pool: global.cr7NsState('testerMT', sku).used === 4 && global.cr7NsState('kol', sku).used === 3, sample: fo.some(x => x.id === dT.tsNo && x.type === 'sample' && x.qty === 4), pr: fo.some(x => x.id === orderDoc(oK).tsNo && x.type === 'pr' && x.qty === 3), wms: (global.feedWmsMoves(Date.now() + 1000).out[sku] || 0) >= 7, notSale: !global.feedSaleDoc(oT) };
    step('CR7F-SHIP-USE (goods out → used · WMS out · other_out sample / pr · not a sale)', Object.values(su).every(Boolean), su);

    // CR7F-ISSUE-LEGACY — the old stock issue no longer offers PR / sample (link to Free goods) · old records / calls still work
    await login('admin');
    global.issueForm(); await wait(150);
    const sel = document.querySelector('#opsForm select[name="type"]'), opts = sel ? [...sel.options].map(o => o.value) : [];
    const il = { form: !!sel, noPr: !opts.includes('pr') && !opts.includes('sample'), others: opts.length > 0, link: !!document.querySelector('#opsForm [data-cr7-issue-ns]') };
    const m = document.getElementById('modal'); if (m && m.open) m.close();
    const ir = global.issueRequest({ type: 'pr', sku, qty: 1, ref: 'PR-UAT-7F', reason: 'เดิม' }); il.api = !!ir.ok;
    step('CR7F-ISSUE-LEGACY (PR / sample not offered · link to Free goods · old API kept)', Object.values(il).every(Boolean), il);

    step('CR7F-INVARIANT (sales quota: approved = free + reserved + locked + used)', global.cr7QuotaCheck().ok, { bad: (global.cr7QuotaCheck().bad || []).slice(0, 3) });
    step('CR7F-CONSOLE', S.errors.length === before, { errors: S.errors.slice(before) });
    await login('director');
    return res.map(x => Object.assign({ width: W }, x));
  }

  /* cr07g() — shipping (Stage 4–6): QUEUE · USE-OUT · BOOK (ok · retry · error · manual) · WEBHOOK · OVERDUE · SLA-CLOSE (complete / missing · PO Ticket) · DOCSET · INVARIANT · console */
  async function cr07g() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length, W = innerWidth;
    const noScroll = () => document.documentElement.scrollWidth <= innerWidth + 1, fit = () => [...document.querySelectorAll('#page .tablewrap')].every(x => x.scrollWidth <= x.clientWidth + 4);
    const held = (o, s) => global.cr7OrderHolds(o.id).filter(h => h.state === s).reduce((a, h) => a + h.qty, 0);
    const addr = '77/7 ถนนเพชรบุรี แขวงมักกะสัน เขตราชเทวี กรุงเทพฯ 10400';
    await login('admin');
    const pair = (type, used) => { for (const a of db.allocations) { const p = partner(a.partner); if (a.status !== 'approved' || !p || p.type !== type || global.cr7IsDirect(p) || (used || []).includes(a.sku)) continue; if (global.cr7QuotaState(a.partner, a.sku).free >= 4 && global.cr7Atp(a.sku) >= 12 && global.cr7ListPrice(a.sku) > 0) return { pid: a.partner, sku: a.sku }; } return null; };
    const ivOrder = (pr, extra) => { const o = global.cr7NewOrder(pr.pid, [{ sku: pr.sku, qty: 2, price: global.cr7ListPrice(pr.sku) }], Object.assign({ address: addr, phone: '081-555-0101' }, extra || {})); global.cr7DraftSave(o, global.cr7DraftNew(o)); const s = global.cr7SubmitDomain(o); const r = global.cr7Issue(o); return { o, s, r }; };
    const tt = pair('TT'), mt = pair('MT', [tt && tt.sku]), tk = global.cr7PoTickets()[0];
    const A = ivOrder(tt), B = ivOrder(mt, { externalId: 'PO-UAT-7G-1', poTicket: tk && tk.id }), C = ivOrder(mt);
    global.cr7NsQuota(); db.nonsaleQuota.push({ id: 'NQ-UAT7G', type: 'testerMT', sku: tt.sku, qty: 10, month: global.cr7HoldMonth(), status: 'approved', by: 'director', byRole: 'director', at: Date.now() });
    const T = global.cr7NsRequest({ type: 'testerMT', partner: global.cr7NsStores('testerMT')[0].id, address: addr, campaign: 'UAT 7G', lines: [{ sku: tt.sku, qty: 2 }] }).order; T.cr7By = 'sales-mt';
    global.cr7DraftSave(T, global.cr7DraftNew(T)); global.cr7SubmitDomain(T); const tr = global.cr7NsApprove(T);
    const N = global.cr7NewOrder(tt.pid, [{ sku: tt.sku, qty: 1, price: global.cr7ListPrice(tt.sku) }], { address: addr }); global.cr7DraftSave(N, global.cr7DraftNew(N)); global.cr7SubmitDomain(N);
    const shp = db.ecomConnections.find(c => c.id === 'shopee'), mKey = Object.keys(shp.mapping).find(x => shp.mapping[x]);
    db.ecomQueue.push({ id: 'IN-UAT7G-1', channel: 'shopee', sourceId: 'UAT7G-SHP-1', sourceSKU: mKey, qty: 1, price: 199, customer: 'UAT 7G Shopee', phone: '080-000-7001', address: 'Shopee · Bangkok', createdAt: Date.now(), internalOrder: null });
    global.syncEcomOrders('shopee'); const M = db.orders.find(o => o.sourceKey === 'shopee:UAT7G-SHP-1');

    // CR7G-QUEUE — documents that ship (IV · TS · Marketplace) join "waiting for pick / pack" · no document = not in the queue · FEFO lots + weight on the pick record
    await login('warehouse');
    const rows = global.fuQueueRows(), why = id => (rows.find(x => x.o.id === id) || {}).reason;
    const qu = { docs: !!A.r.ok && !!B.r.ok && !!C.r.ok && !!tr.ok, iv: why(A.o.id) === 'wmsWait', ts: why(T.id) === 'wmsWait', market: !!M && why(M.id) === 'wmsWait', noDoc: why(N.id) !== 'wmsWait' && global.cr7ShipNo(N) === null, no: global.cr7ShipNo(T) === orderDoc(T).tsNo };
    [A.o, B.o, C.o, T].forEach(o => global.fuMockWMS(o.id, 'ready'));
    const wT = global.fuWMS(T); qu.packed = global.fuReady(T) && global.fuReady(A.o) && !!wT.lots && wT.lots[0].lots.length > 0 && wT.weightGrams > 0 && !!wT.dims;
    step('CR7G-QUEUE (IV · TS · Marketplace in the pick queue · no document = not · FEFO lots + weight)', Object.values(qu).every(Boolean), qu);

    // CR7G-USE-OUT — consignment / free goods: goods out confirmed → Q-used here · IV kinds were used at the IV and go straight to booking
    const uo = { plan: orderActionPlan(T).action === 'cr7GoodsOut', locked: held(T, 'locked') === 2, ivPlan: orderActionPlan(A.o).action === 'cr7Book', ivUsed: held(A.o, 'used') === 2 };
    const g = global.cr7GoodsOut(T); uo.used = !!g.ok && held(T, 'used') === 2 && !held(T, 'locked'); uo.next = orderActionPlan(T).action === 'cr7Book';
    step('CR7G-USE-OUT (goods out → Q-used for consignment / free goods)', Object.values(uo).every(Boolean), uo);

    // CR7G-BOOK — booking several at once · temporary error retried · permanent error → bookFail + "Book manually"
    global.navigate('shipping'); await wait(250);
    const bk = { quick: !!document.querySelector('#cr7ShipQuick [data-cr7-book-sel]'), layout: noScroll() };   // the 13-column shipping table is wider than 1154 px with any Stage 4 row (before 07g too) — Open issue OI-3 of 07g
    const b1 = global.cr7Book([A.o.id, T.id]);
    bk.multi = b1.count === 2 && /^SP/.test(A.o.tracking) && !!A.o.shippop.label && A.o.shippop.courier === 'Flash Express' && global.fuWMS(A.o).tracking === A.o.tracking && /^SP/.test(T.tracking);
    global.cr7SetShipMode('transient'); const b2 = global.cr7Book([B.o.id]); bk.retry = b2.count === 1 && (db.cr7ShipQueue.find(j => j.orderId === B.o.id) || {}).tries === 3;
    global.cr7SetShipMode('permanent'); const b3 = global.cr7Book([C.o.id]);
    bk.fail = b3.failed.includes(C.o.id) && global.cr7Flags(C.o).includes('bookFail') && orderActionPlan(C.o).action === 'cr7BookManual' && C.o.bookFail.code === 'ADDRESS_INVALID';
    const m1 = global.cr7BookManual(C.o.id, 'KEX', 'KEX-UAT-7G-001'); bk.manual = !!m1.ok && C.o.tracking === 'KEX-UAT-7G-001' && !global.cr7Flags(C.o).includes('bookFail') && orderActionPlan(C.o).label === 'cr7WaitPickup';
    global.cr7SetShipMode('ok');
    bk.stage4 = [A.o, B.o, C.o, T].every(o => global.cr7Stage(o) === 4 && !!o.tracking);
    step('CR7G-BOOK (multi-select · retry on a temporary error · bookFail + manual booking)', Object.values(bk).every(Boolean), bk);

    // CR7G-WEBHOOK — picked up → 5 · delivered (POD) → 6 · nobody clicks · duplicate ignored · failed → deliveryFail + a return opened
    const h1 = global.cr7Hook({ trackingNo: A.o.shippop.no, status: 'picked_up' });
    const wh = { s5: !!h1.ok && global.cr7Stage(A.o) === 5 && A.o.ship === 'shipped' };
    global.cr7Hook({ trackingNo: A.o.shippop.no, status: 'in_transit' }); global.cr7Hook({ trackingNo: A.o.shippop.no, status: 'delivered', podAt: Date.now() });
    wh.s6 = global.cr7Stage(A.o) === 6 && !!A.o.pod && !!A.o.deliveredAt; wh.system = (A.o.events || []).filter(e => e.key === 'cr7EvHook').length === 3 && (A.o.events || []).filter(e => e.key === 'cr7EvHook').every(e => e.actor === 'system');
    wh.dup = global.cr7Hook({ trackingNo: A.o.shippop.no, status: 'delivered' }).already === true;
    global.cr7HookNext(T.id); global.cr7Hook({ trackingNo: T.shippop.no, status: 'failed', reason: 'ไม่มีผู้รับ' });
    wh.fail = global.cr7Flags(T).includes('deliveryFail') && (db.returns || []).some(r => r.orderId === T.id && r.auto === 'deliveryFail') && global.cr7Flags(T).includes('returning') && T.status !== 'completed';
    step('CR7G-WEBHOOK (picked up → 5 · POD → 6 · by the system · duplicate ignored · failed → deliveryFail + return)', Object.values(wh).every(Boolean), wh);

    // CR7G-OVERDUE — due = agreed date (or order date + lead days) · past and not Stage 6 → flag to the stage owner + the manager · gone when the date moves / delivered
    const day = opsDay(), back = Date.parse(day + 'T09:00:00+07:00') - 10 * 864e5;
    N.time = back; const od = { on: global.cr7Flags(N).includes('overdue'), lead: global.cr7FlagRoles('overdue', N).includes('manager') };
    N.dueDate = dateKey(Date.parse(day + 'T09:00:00+07:00') + 5 * 864e5); od.off = !global.cr7Flags(N).includes('overdue');
    A.o.time = back; od.done = !global.cr7Flags(A.o).includes('overdue');
    step('CR7G-OVERDUE (flag on / off by date · stage owner + manager · not after POD)', Object.values(od).every(Boolean), od);

    // CR7G-SLA-CLOSE — POD + complete set closes the order (MT: numbers + SLA closed to PO Ticket) · a missing document keeps it open and says what
    ['picked_up', 'delivered'].forEach(s => { global.cr7Hook({ trackingNo: B.o.shippop.no, status: s }); global.cr7Hook({ trackingNo: C.o.shippop.no, status: s }); });
    const sc = { tt: A.o.status === 'completed' && !!A.o.cr7Closed, mt: B.o.status === 'completed' && !!B.o.cr7Closed };
    sc.ticket = !tk || (!!tk.slaClosed && (tk.out || []).some(x => x.event === 'ticket.docLinked' && x.docType === 'IV') && (tk.out || []).some(x => x.event === 'ticket.docLinked' && x.docType === 'Tracking') && (tk.out || []).some(x => x.event === 'ticket.slaClosed'));
    sc.missing = C.o.status !== 'completed' && JSON.stringify(C.o.cr7Missing) === '["PO"]' && global.cr7Stage(C.o) === 6;
    C.o.externalId = 'PO-UAT-7G-2'; persist(); sc.later = C.o.status === 'completed' && !C.o.cr7Missing;
    step('CR7G-SLA-CLOSE (complete set → closed · PO Ticket gets numbers + SLA closed · missing PO → open with the reason · closes when fixed)', Object.values(sc).every(Boolean), sc);

    // CR7G-DOCSET — drawer rows of the set · find the set by any number (tracking → IV / PO)
    await login('admin');
    global.navigate('orders'); await wait(200);
    if (typeof cr6OrderDrawer === 'function') { cr6OrderDrawer(B.o.id, { noHash: true }); await wait(300); }
    const dz = document.querySelector('#cr6Drawer [data-cr7-docset]');
    const ds = { drawer: !!dz && ['PO', 'IV', 'Tracking'].every(x => !!dz.querySelector(`[data-cr7-ds-type="${x}"]`)) };
    try { const w = document.getElementById('cr6Drawer'); if (w) w.hidden = true; } catch (e) { }
    const hits = global.cr7DsFind(B.o.tracking); ds.find = hits.length === 1 && hits[0].id === B.o.id && global.cr7DocSet(hits[0]).items.some(x => x.type === 'IV' && x.no === orderDoc(B.o).invoice);
    ds.byIv = global.cr7DsFind(orderDoc(B.o).invoice).some(o => o.id === B.o.id) && global.cr7DsFind('PO-UAT-7G-1').some(o => o.id === B.o.id);
    // v1.9.9: the document page is gone — a number in the drawer's set opens คำสั่งซื้อ searched by that number (every date)
    global.navigate('orders'); await wait(200); cr6OrderDrawer(B.o.id); await wait(200);
    document.querySelector('#cr6Drawer:not([hidden]) [data-cr7-ds-go][data-cr7-ds-type="IV"]')?.click(); await wait(300);
    ds.page = view === 'orders' && ofbState('orders').q === orderDoc(B.o).invoice && global.filteredDetailedOrders().some(o => o.id === B.o.id) && (W < 768 ? noScroll() : true);
    ofbReset('orders'); global.render();
    step('CR7G-DOCSET (drawer set · find by tracking / IV / PO Ref)', Object.values(ds).every(Boolean), ds);

    step('CR7G-INVARIANT (approved = free + reserved + locked + used)', global.cr7QuotaCheck().ok, { bad: (global.cr7QuotaCheck().bad || []).slice(0, 3) });
    step('CR7G-CONSOLE', S.errors.length === before, { errors: S.errors.slice(before) });
    await login('director');
    return res.map(x => Object.assign({ width: W }, x));
  }

  /* cr07h() — cancel before goods leave (Diagram 4.1): STAGE-1..4 · PENDING (down / refused) · PARTIAL · APPROVER · NOT-AFTER-PICKUP · MARKETPLACE · INVARIANT · console */
  async function cr07h() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length, W = innerWidth;
    const held = (o, s) => global.cr7OrderHolds(o.id).filter(h => !s || h.state === s).filter(h => h.state !== 'released').reduce((a, h) => a + h.qty, 0);
    const addr = '15 ถนนสีลม แขวงสุริยวงศ์ เขตบางรัก กรุงเทพฯ 10500', why = { code: 'customer' };
    await login('salesAdmin', 'sa-tt');
    const tt = (() => { for (const a of db.allocations) { const p = partner(a.partner); if (a.status !== 'approved' || !p || p.type !== 'TT' || !global.visiblePartner(p)) continue; if (global.cr7QuotaState(a.partner, a.sku).free >= 10 && global.cr7Atp(a.sku) >= 12 && global.cr7ListPrice(a.sku) > 0) return { pid: a.partner, sku: a.sku }; } return null; })();
    const mk = (qty, stage) => { const o = global.cr7NewOrder(tt.pid, [{ sku: tt.sku, qty, price: global.cr7ListPrice(tt.sku) }], { address: addr, phone: '081-222-0101' }); if (stage >= 1) global.cr7DraftSave(o, global.cr7DraftNew(o)); if (stage >= 2) global.cr7SubmitDomain(o); return o; };
    const free0 = global.cr7QuotaState(tt.pid, tt.sku).free, atp0 = global.cr7Atp(tt.sku);

    // CR7H-STAGE-1 / 2 — no TRCLOUD document: Admin cancels at once · Stage 1 = draft removed · Stage 2 = Q-reserved released at once
    const o1 = mk(2, 1), r1 = global.cr7CxAsk(o1, why);
    const o2 = mk(3, 2), q2 = held(o2, 'reserved'), r2 = global.cr7CxAsk(o2, why);
    const s12 = { s1: !!r1.done && o1.status === 'cancelled' && !o1.draft, s2: q2 === 3 && !!r2.done && o2.status === 'cancelled' && held(o2) === 0, free: global.cr7QuotaState(tt.pid, tt.sku).free === free0, noReturn: !(db.returns || []).some(r => [o1.id, o2.id].includes(r.orderId)), audit: db.logs.some(l => l.event === 'cr7EvCxDone' && l.ref.startsWith(o2.id)) };
    step('CR7H-STAGE-1-2 (no document: Admin cancels at once · draft removed · Q-reserved released · not a return)', Object.values(s12).every(Boolean), s12);

    // CR7H-STAGE-3 — IV issued, goods still in the warehouse: approval (Sales Manager) → CN cancelling the IV → Q-used released
    const o3 = mk(2, 2); await login('admin'); global.cr7Issue(o3); await login('salesAdmin', 'sa-tt');
    const u3 = held(o3, 'used'), r3 = global.cr7CxAsk(o3, why);
    const s3 = { used: u3 === 2, waits: r3.status === 'approval' && o3.status !== 'cancelled' && orderActionPlan(o3).label === 'cr7CxWait', self: global.cr7CxApprove(o3).error === 'cr7CxSelf' };
    await login('manager', 'mgr-tt'); s3.queue = global.cr7RqRows('cancel').some(o => o.id === o3.id);
    const a3 = global.cr7RqApprove([o3.id], 'cancel'); s3.done = a3.count === 1 && o3.status === 'cancelled' && /^CN/.test(o3.cancelReq.cn || '') && held(o3) === 0;
    step('CR7H-STAGE-3 (IV: Sales Manager approves · CN cancels the IV · Q-used back)', Object.values(s3).every(Boolean), s3);

    // CR7H-STAGE-4 — packed + booked: WMS pick cancelled + Shippop round cancelled + CN → back
    await login('salesAdmin', 'sa-tt'); const o4 = mk(2, 2); await login('admin'); global.cr7Issue(o4); await login('warehouse'); global.fuMockWMS(o4.id, 'ready'); global.cr7Book([o4.id]);
    await login('salesAdmin', 'sa-tt'); const r4 = global.cr7CxAsk(o4, { code: 'wrong' }); await login('manager', 'mgr-tt'); const a4 = global.cr7CxApprove(o4);
    const st4 = (o4.cancelReq.steps || []).map(s => s.k + ':' + s.status).join(',');   // booking first (most likely to refuse) · WMS · CN
    const s4 = { stage4: o4.cancelReq.stage === 4, steps: st4 === 'book:done,wms:done,cn:done', done: !!a4.done && o4.status === 'cancelled' && held(o4) === 0, wms: global.fuWMS(o4).status === 'cancelled' };
    step('CR7H-STAGE-4 (packed + booked: WMS + Shippop + CN all confirmed → back)', Object.values(s4).every(Boolean), Object.assign(s4, { st4 }));

    // CR7H-PENDING — TRCLOUD down: cancelPending · quota stays · resend after it is back → done · Shippop refuses → flag off, the order continues
    await login('salesAdmin', 'sa-tt'); const o5 = mk(2, 2); await login('admin'); global.cr7Issue(o5);
    await login('salesAdmin', 'sa-tt'); global.cr7CxAsk(o5, why); await login('admin'); global.cr7SetMode('down'); await login('manager', 'mgr-tt'); const a5 = global.cr7CxApprove(o5);
    const pd = { pending: !!a5.pending && global.cr7Flags(o5).includes('cancelPending') && held(o5, 'used') === 2 && o5.status !== 'cancelled' };
    await login('admin'); global.cr7SetMode('ok'); const rr = global.cr7CxRetry(o5); pd.retry = !!rr.done && o5.status === 'cancelled' && !global.cr7Flags(o5).includes('cancelPending') && held(o5) === 0;
    await login('salesAdmin', 'sa-tt'); const o6 = mk(2, 2); await login('admin'); global.cr7Issue(o6); await login('warehouse'); global.fuMockWMS(o6.id, 'ready'); global.cr7Book([o6.id]); global.cr7SetShipMode('permanent');
    await login('salesAdmin', 'sa-tt'); global.cr7CxAsk(o6, why); await login('manager', 'mgr-tt'); const a6 = global.cr7CxApprove(o6);
    pd.refused = !!a6.refused && o6.cancelReq.status === 'refused' && !global.cr7Flags(o6).includes('cancelPending') && o6.status !== 'cancelled' && held(o6, 'used') === 2 && global.cr7Stage(o6) === 4 && (o6.events || []).some(e => e.key === 'cr7EvCxRefused');
    await login('warehouse'); global.cr7SetShipMode('ok');
    step('CR7H-PENDING (system down → cancelPending, nothing back · resend → done · Shippop refuses → continues)', Object.values(pd).every(Boolean), pd);

    // CR7H-PARTIAL — reduce a line: only the difference comes back (reserved before a document · CN part for an IV)
    await login('salesAdmin', 'sa-tt'); const o7 = mk(3, 2), r7 = global.cr7CxAsk(o7, { mode: 'part', code: 'wrong', qty: { 0: 1 } });
    const pt = { pre: !!r7.done && o7.status !== 'cancelled' && getOrderLines(o7)[0].qty === 1 && held(o7, 'reserved') === 1 && global.cr7Stage(o7) === 2 };
    const o8 = mk(3, 2); await login('admin'); global.cr7Issue(o8); await login('salesAdmin', 'sa-tt'); global.cr7CxAsk(o8, { mode: 'part', code: 'short', qty: { 0: 1 } }); await login('manager', 'mgr-tt'); const a8 = global.cr7CxApprove(o8);
    pt.iv = !!a8.done && held(o8, 'used') === 1 && getOrderLines(o8)[0].qty === 1 && /^CN/.test(o8.cancelReq.cn || '') && o8.status !== 'cancelled';
    step('CR7H-PARTIAL (difference only · reserved / CN part)', Object.values(pt).every(Boolean), pt);

    // CR7H-APPROVER — over the limit: Sales Manager then Sales Director · Direct: Sales Director only · requester never
    await login('admin'); const lim = global.cr7Limits().cancelMgrMax; await login('salesAdmin', 'sa-tt');
    const big = global.cr7NewOrder(tt.pid, [{ sku: tt.sku, qty: 1, price: lim + 100 }], { address: addr }); global.cr7DraftSave(big, global.cr7DraftNew(big)); global.cr7SubmitDomain(big); await login('admin'); global.cr7Issue(big);
    await login('salesAdmin', 'sa-tt'); global.cr7CxAsk(big, why);
    const ap = { need: JSON.stringify(big.cancelReq.need) === '["manager","director"]' };
    await login('director'); ap.dirFirst = !global.cr7CxCanApprove(big);
    await login('manager', 'mgr-tt'); const b1 = global.cr7CxApprove(big); ap.mgr = b1.next === 'director' && big.status !== 'cancelled'; ap.twice = !global.cr7CxCanApprove(big);
    await login('director'); const b2 = global.cr7CxApprove(big); ap.dir = !!b2.done && big.status === 'cancelled';
    const dp = db.partners.find(p => p.group === 'Direct'); let dOk = true;
    if (dp) { await login('admin'); const da = db.allocations.find(a => a.partner === dp.id && a.status === 'approved' && global.cr7QuotaState(dp.id, a.sku).free >= 1);
      if (da) { const od = global.cr7NewOrder(dp.id, [{ sku: da.sku, qty: 1, price: global.cr7ListPrice(da.sku) }], { address: addr }); global.cr7DraftSave(od, global.cr7DraftNew(od)); global.cr7SubmitDomain(od); global.cr7Issue(od);
        if (orderDoc(od)) { global.cr7CxAsk(od, why); dOk = JSON.stringify(od.cancelReq.need) === '["director"]'; await login('manager', 'mgr-mt'); dOk = dOk && !global.cr7CxCanApprove(od); await login('director'); dOk = dOk && global.cr7CxCanApprove(od); } } }
    ap.direct = dOk;
    step('CR7H-APPROVER (over limit: Manager → Director · Direct: Director · no self / double approval)', Object.values(ap).every(Boolean), ap);

    // CR7H-NOT-AFTER-PICKUP — Courier has the goods: no cancel button · message + link to returns
    await login('salesAdmin', 'sa-tt'); const o9 = mk(1, 2); await login('admin'); global.cr7Issue(o9); await login('warehouse'); global.fuMockWMS(o9.id, 'ready'); global.cr7Book([o9.id]); global.cr7Hook({ trackingNo: o9.shippop.no, status: 'picked_up' });
    await login('salesAdmin', 'sa-tt'); const np = { stage5: global.cr7Stage(o9) === 5, none: !global.cr7CxCanAsk(o9), api: global.cr7CxAsk(o9, why).error === 'denied' };
    global.navigate('orders'); await wait(200); if (typeof cr6OrderDrawer === 'function') { cr6OrderDrawer(o9.id, { noHash: true }); await wait(300); }
    np.ui = !!document.querySelector('#cr6Drawer [data-cr7-cx-out]') && !document.querySelector('#cr6Drawer [data-cr7-cx-ask]');
    if (typeof cr6OrderDrawer === 'function') { cr6OrderDrawer(o7.id, { noHash: true }); await wait(300); } np.btn = !!document.querySelector('#cr6Drawer [data-cr7-cx-ask]');
    try { const w = document.getElementById('cr6Drawer'); if (w) w.hidden = true; } catch (e) { }
    step('CR7H-NOT-AFTER-PICKUP (no cancel after the courier · message + returns link · button before)', Object.values(np).every(Boolean), np);

    // CR7H-MARKETPLACE — no OMS cancel · cancelled at the Platform → sync gives quota / stock back
    await login('salesAdmin', 'sa-ecom'); const shp = db.ecomConnections.find(c => c.id === 'shopee'), mKey = Object.keys(shp.mapping).find(x => shp.mapping[x]);
    db.ecomQueue.push({ id: 'IN-UAT7H-1', channel: 'shopee', sourceId: 'UAT7H-SHP-1', sourceSKU: mKey, qty: 2, price: 199, customer: 'UAT 7H Shopee', phone: '080-000-7101', address: 'Shopee · Bangkok', createdAt: Date.now(), internalOrder: null });
    global.syncEcomOrders('shopee'); const m = db.orders.find(o => o.sourceKey === 'shopee:UAT7H-SHP-1');
    const mp = { noBtn: !!m && !global.cr7CxCanAsk(m), held: !!m && held(m, 'locked') === 2 }; const pc = global.cr7PlatformCancel('shopee:UAT7H-SHP-1'); mp.back = !!pc.ok && m.status === 'cancelled' && held(m) === 0;
    step('CR7H-MARKETPLACE (no OMS button · Platform cancel → back)', Object.values(mp).every(Boolean), mp);

    step('CR7H-INVARIANT (approved = free + reserved + locked + used)', global.cr7QuotaCheck().ok, { bad: (global.cr7QuotaCheck().bad || []).slice(0, 3) });
    step('CR7H-CONSOLE', S.errors.length === before, { errors: S.errors.slice(before) });
    await login('director');
    return res.map(x => Object.assign({ width: W }, x));
  }

  /* cr07i() — CN + returns (Diagram 4.2): RMA-REQUIRED · INSPECT-SHELF · CN-ACTUAL · AUTO-RETURN · IV-FIX · CN-TYPES · CONSIGN-NOCN · PIPELINE · FEED · INVARIANT · console */
  async function cr07i() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length, W = innerWidth;
    const noScroll = () => document.documentElement.scrollWidth <= innerWidth + 1, fit = () => [...document.querySelectorAll('#page .tablewrap')].every(x => x.scrollWidth <= x.clientWidth + 4);
    const held = (o, s) => global.cr7OrderHolds(o.id).filter(h => !s || h.state === s).filter(h => h.state !== 'released').reduce((a, h) => a + h.qty, 0);
    const addr = '15 ถนนสีลม แขวงสุริยวงศ์ เขตบางรัก กรุงเทพฯ 10500', plus = d => global.cr7AddDays(opsDay(), d), all = o => Object.values(o).every(Boolean);
    const pair = (type, min) => { for (const a of db.allocations) { const p = partner(a.partner); if (a.status !== 'approved' || !p || p.type !== type || !global.visiblePartner(p) || global.cr7IsDirect(p)) continue; if (global.cr7QuotaState(a.partner, a.sku).free >= min && global.cr7Atp(a.sku) >= min + 5 && global.cr7ListPrice(a.sku) > 0) return { pid: a.partner, sku: a.sku }; } return null; };
    await login('salesAdmin', 'sa-tt'); const tt = pair('TT', 25);
    const mk = (qty, x) => { const o = global.cr7NewOrder(tt.pid, [{ sku: tt.sku, qty, price: global.cr7ListPrice(tt.sku) }], Object.assign({ address: addr, phone: '081-222-0101' }, x || {})); global.cr7DraftSave(o, global.cr7DraftNew(o)); global.cr7SubmitDomain(o); return o; };
    const ship = async (o, end) => { await login('admin'); global.cr7Issue(o); await login('warehouse'); global.fuMockWMS(o.id, 'ready'); if (global.cr7Kind(o) === 'mt-consign') global.cr7GoodsOut(o); global.cr7Book([o.id]); global.cr7Hook({ trackingNo: o.shippop.no, status: 'picked_up' }); if (end) global.cr7Hook({ trackingNo: o.shippop.no, status: end, podAt: Date.now() }); };
    const lotOf = o => global.cr7ShippedLots(o, tt.sku).find(x => x.lot) || { lot: 'L-UAT7I', exp: plus(400) };

    // CR7I-RMA-REQUIRED — RMA needs lot + expiry (+ reason · ≤ shipped) · waits for Sales Manager · requester never approves · new form
    const A = mk(6); await ship(A, 'delivered'); await login('salesAdmin', 'sa-tt'); const lt = lotOf(A);
    const rq = { noLot: global.cr7RmaOpen(A, { why: 'damaged', lines: [{ sku: tt.sku, qty: 4 }] }).error === 'cr7RmaNeedLot',
      noWhy: global.cr7RmaOpen(A, { lines: [{ sku: tt.sku, qty: 4, lot: lt.lot, expiry: lt.exp }] }).error === 'cr7NoReason',
      over: global.cr7RmaOpen(A, { why: 'damaged', lines: [{ sku: tt.sku, qty: 7, lot: lt.lot, expiry: lt.exp }] }).error === 'cr7RmaOver' };
    const oA = global.cr7RmaOpen(A, { why: 'damaged', note: 'UAT', lines: [{ sku: tt.sku, qty: 4, lot: lt.lot, expiry: plus(400) }] }), rA = oA.return;
    rq.saved = !!oA.ok && rA.status === 'approval' && rA.cnType === 'rma' && rA.lines[0].lot === lt.lot && rA.ivNo === orderDoc(A).invoice && global.cr7Flags(A).includes('returning');
    rq.self = global.cr7RmaApprove(rA.id).error === 'cr7RmaSelf';
    await login('warehouse'); rq.notYet = global.cr7Inspect(rA.id, [{ actual: 4, lot: lt.lot, expiry: plus(400), good: 4, bad: 0 }], '').error === 'required';
    await login('manager', 'mgr-tt'); const apA = global.cr7RmaApprove(rA.id); rq.approved = !!apA.ok && rA.status === 'requested';
    await login('salesAdmin', 'sa-tt'); global.navigate('orders'); await wait(200); global.opsReturnForm(A.id); await wait(150);
    rq.form = !!document.querySelector('#modal [data-cr7-rma-line] [data-k="lot"]') && !!document.querySelector('#modal [data-cr7-rma-line] [data-k="expiry"]'); const md = document.getElementById('modal'); if (md && md.open) { md.dataset.c5Dirty = ''; md.close(); }
    step('CR7I-RMA-REQUIRED (lot + expiry + reason · ≤ shipped · Sales Manager approves · not the requester)', all(rq), rq);

    // CR7I-INSPECT-SHELF — counted · Good / Bad · Good split by G7 (enough life / short → sell fast) · sums
    await login('warehouse'); const g7 = global.cr7G7(A.partner), far = plus(g7 + 30), near = plus(Math.max(1, Math.floor(g7 / 2)));
    const ins = { sum: global.cr7Inspect(rA.id, [{ actual: 3, lot: lt.lot, expiry: far, good: 3, bad: 1 }], 'x').error === 'cr7InspSum',
      reason: global.cr7Inspect(rA.id, [{ actual: 3, lot: lt.lot, expiry: far, good: 2, bad: 1 }], '').error === 'f6ReasonNeed',
      noLot: global.cr7Inspect(rA.id, [{ actual: 3, lot: '', expiry: far, good: 2, bad: 1 }], 'x').error === 'cr7RmaNeedLot' };
    const free0 = global.cr7QuotaState(A.partner, tt.sku).free, iA = global.cr7Inspect(rA.id, [{ actual: 3, lot: lt.lot, expiry: far, good: 2, bad: 1 }], 'UAT dented box'), la = rA.lines[0];
    ins.normal = !!iA.ok && la.qty === 3 && la.reqQty === 4 && la.good === 2 && la.goodShort === 0 && la.damaged === 1 && !!rA.wmsReceiptRef;
    await login('salesAdmin', 'sa-tt'); const rB = global.cr7RmaOpen(A, { why: 'nearExpiry', lines: [{ sku: tt.sku, qty: 2, lot: lt.lot, expiry: near }] }).return;
    await login('manager', 'mgr-tt'); global.cr7RmaApprove(rB.id); await login('warehouse'); global.cr7Inspect(rB.id, [{ actual: 2, lot: lt.lot, expiry: near, good: 2, bad: 0 }], ''); const lb = rB.lines[0];
    ins.short = lb.goodShort === 2 && lb.good === 2 && (lb.good - lb.goodShort) + lb.goodShort + lb.damaged === lb.qty;
    ins.noQuotaYet = global.cr7QuotaState(A.partner, tt.sku).free === free0 && global.cr7Flags(A).includes('returning');
    step('CR7I-INSPECT-SHELF (Good ≥ G7 / short → sell fast · Good + Bad = counted · nothing back before the CN)', all(ins), Object.assign(ins, { g7 }));

    // CR7I-CN-ACTUAL — Account: CN on the counted quantity (3, not 4) · Good (enough life) → free · short → central · Bad not back
    await login('finance'); const f1 = global.cr7QuotaState(A.partner, tt.sku).free, price = global.cr7AvgPrice(A, tt.sku), cA = global.cr7CnIssue(rA.id), job = (db.cr7Queue || []).find(j => j.key === 'cn.create:' + rA.id);
    const ca = { cn: !!cA.ok && /^CN/.test(rA.creditNo || '') && rA.status === 'credited', qty: !!job && job.payload.lines[0].qty === 3,
      amount: Math.abs(rA.creditAmount - Math.round(3 * price * (1 + A.vat / 100) * 100) / 100) < 0.01, free: global.cr7QuotaState(A.partner, tt.sku).free === f1 + 2, back: !!rA.quotaBack && rA.quotaBack.free === 2 && rA.quotaBack.bad === 1 };
    const cB = global.cr7CnIssue(rB.id); ca.central = !!cB.ok && rB.quotaBack.central === 2 && rB.quotaBack.free === 0 && global.cr7QuotaState(A.partner, tt.sku).free === f1 + 2;
    ca.flagOff = !global.cr7Flags(A).includes('returning'); ca.once = global.cr7CnIssue(rA.id).already === true;
    step('CR7I-CN-ACTUAL (CN = counted qty · quota back only after receipt + CN · Good → free · short → central · Bad no)', all(ca), ca);

    // CR7I-AUTO-RETURN — webhook failed: the system opens the return (bounce · no approval · picked lots) → inspect → CN type bounce
    await login('salesAdmin', 'sa-tt'); const B = mk(3); await ship(B, 'failed'); const rb = (db.returns || []).find(r => r.orderId === B.id);
    const au = { auto: !!rb && rb.auto === 'deliveryFail' && rb.cnType === 'bounce' && rb.status === 'requested' && !(rb.need || []).length, flag: global.cr7Flags(B).includes('deliveryFail'), qty: !!rb && rb.lines.reduce((s, l) => s + l.qty, 0) === 3 && rb.lines.every(l => l.lot) };
    await login('warehouse'); const ib = rb ? global.cr7Inspect(rb.id, rb.lines.map(l => ({ actual: l.qty, lot: l.lot || 'L-UAT7I', expiry: l.expiry || plus(400), good: l.qty, bad: 0 })), '') : {};
    await login('finance'); const cb = rb ? global.cr7CnIssue(rb.id) : {}; au.cn = !!ib.ok && !!cb.ok && global.cr7CnRows().some(x => x.no === rb.creditNo && x.type === 'bounce');
    step('CR7I-AUTO-RETURN (bounce opened by the system · no approval · lots from picking · CN type bounce)', all(au), au);

    // CR7I-IV-FIX — goods still in: full CN → Q-used back to Q-locked (held) → new IV → Q-used · reduction free
    await login('salesAdmin', 'sa-tt'); const C = mk(5); await login('admin'); global.cr7Issue(C); const iv0 = orderDoc(C).invoice;
    await login('finance'); const f2 = global.cr7QuotaState(C.partner, tt.sku).free;
    const fx = { used: held(C, 'used') === 5, noChange: global.cr7IvFix(C, { lines: [{ qty: 5 }] }).error === 'cr7IvFixNoChange', more: global.cr7IvFix(C, { lines: [{ qty: 6 }] }).error === 'cr7IvFixMore', out: global.cr7IvFix(A, { lines: [{ qty: 1 }] }).error === 'cr7IvFixOut' };
    const T = global.cr7Trcloud; global.cr7Trcloud = (cmd, p, i) => cmd === 'iv.create' ? { ok: false, code: 'TIMEOUT', transient: true } : T(cmd, p, i); let f1r;
    try { f1r = global.cr7IvFix(C, { lines: [{ qty: 3 }] }); } finally { global.cr7Trcloud = T; }
    fx.held = !!f1r.pending && held(C, 'locked') === 5 && !held(C, 'used') && !orderDoc(C).invoice && !!C.ivFix && /^CN/.test(C.ivFix.cn) && global.cr7QuotaState(C.partner, tt.sku).free === f2;
    persist(); fx.sweepKeeps = held(C, 'locked') === 5;
    const f2r = global.cr7IvFixRetry(C); fx.done = !!f2r.done && !!orderDoc(C).invoice && orderDoc(C).invoice !== iv0 && held(C, 'used') === 3 && getOrderLines(C)[0].qty === 3 && global.cr7QuotaState(C.partner, tt.sku).free === f2 + 2;
    step('CR7I-IV-FIX (CN → held as Q-locked → new IV → Q-used · difference free · not after goods out)', all(fx), Object.assign(fx, { iv: [iv0, orderDoc(C).invoice] }));

    // CR7I-CN-TYPES — every CN has a type: rma · bounce · cancel / fix IV (07h cancel + IV fix: no inspection · not a return)
    await login('salesAdmin', 'sa-tt'); const D = mk(2); await login('admin'); global.cr7Issue(D); await login('salesAdmin', 'sa-tt'); global.cr7CxAsk(D, { code: 'customer' }); await login('manager', 'mgr-tt'); global.cr7CxApprove(D);
    await login('admin'); const rows = global.cr7CnRows(), K = ['cancel-iv', 'bounce', 'rma'];
    const ty = { typed: rows.length > 0 && rows.every(x => K.includes(x.type)), three: K.every(k => rows.some(x => x.type === k)), cancel: !!D.cancelReq && !!D.cancelReq.cn && rows.some(x => x.no === D.cancelReq.cn && x.type === 'cancel-iv' && !x.fed) && !(db.returns || []).some(r => r.orderId === D.id),
      fix: rows.some(x => x.no === (C.ivFixes || [])[0]?.cn && x.type === 'cancel-iv'), noInspect: !(db.returns || []).some(r => r.orderId === C.id) };
    global.navigate('returns'); cr7RtTab = 'cn'; render(); await wait(250);
    ty.page = document.querySelectorAll('[data-cr7-cn-row]').length === global.cr7CnRows().length && !!document.querySelector('[data-cr7-cntype="cancel-iv"]') && !!document.querySelector('[data-cr7-rt-tab="pipe"]'); ty.layout = W < 768 ? noScroll() : fit();
    step('CR7I-CN-TYPES (3 types · cancel / fix IV not inspected and not a return · CN list tab)', all(ty), ty);

    // CR7I-CONSIGN-NOCN — consignment: no RMA / CN (recall flow) · a bounce is received but never credited · read-only row
    await login('salesAdmin', 'sa-mt'); const mt = pair('MT', 6); let cg = { pair: !!mt };
    if (mt) { const G = global.cr7NewOrder(mt.pid, [{ sku: mt.sku, qty: 2, price: global.cr7ListPrice(mt.sku) }], { address: addr, phone: '081-222-0101', mtMode: 'consign' }); global.cr7DraftSave(G, global.cr7DraftNew(G)); global.cr7SubmitDomain(G);
      cg.kind = global.cr7Kind(G) === 'mt-consign'; await ship(G, 'failed'); const rg = (db.returns || []).find(r => r.orderId === G.id);
      await login('salesAdmin', 'sa-mt'); cg.noRma = !global.cr7RmaCan(G) && global.cr7RmaOpen(G, { why: 'damaged', lines: [{ sku: mt.sku, qty: 1, lot: 'L', expiry: plus(300) }] }).error === 'cr7CnConsign';
      await login('warehouse'); const ig = rg ? global.cr7Inspect(rg.id, rg.lines.map(l => ({ actual: l.qty, lot: l.lot || 'L-UAT7I', expiry: l.expiry || plus(400), good: l.qty, bad: 0 })), '') : {};
      cg.received = !!ig.ok && rg.noCn === true && rg.status === 'inspected';
      await login('finance'); cg.refused = !!rg && global.cr7CnIssue(rg.id).error === 'cr7CnConsign' && !global.cr7CnCan(rg);
      await login('admin'); global.navigate('returns'); cr7RtTab = 'rma'; render(); await wait(250); const row = rg && document.querySelector(`[data-cr7-rma="${rg.id}"]`);
      cg.ui = !!row && !row.querySelector('[data-cr7-cn]') && !!row.querySelector('[data-cr7-consign-ro]'); }
    step('CR7I-CONSIGN-NOCN (no RMA / CN for consignment · bounce received, never credited · read-only row)', all(cg), cg);

    // CR7I-PIPELINE — RMA not yet in + bounce in transit + received Good with short life · sell by = expiry − ECOM shelf · total = sum of sources · export
    await login('salesAdmin', 'sa-tt'); const E = mk(3); await ship(E, 'delivered'); await login('salesAdmin', 'sa-tt');
    const rE = global.cr7RmaOpen(E, { why: 'wrongItem', eta: plus(3), lines: [{ sku: tt.sku, qty: 2, lot: 'L-UAT7I-E', expiry: plus(200) }] }).return; await login('manager', 'mgr-tt'); global.cr7RmaApprove(rE.id);
    await login('salesAdmin', 'sa-tt'); const F = mk(1); await ship(F, 'failed');
    await login('admin'); const P = global.cr7PipeRows(), ecom = global.cr7EcomShelf(), src = k => P.filter(x => x.src === k);
    const pp = { rma: src('rma').some(x => x.ref === rE.id && x.qty === 2 && x.eta === plus(3) && x.sellBy === global.cr7AddDays(plus(200), -ecom)), bounce: src('bounce').some(x => x.orderId === F.id), short: src('short').some(x => x.ref === rB.id && x.qty === 2), notCredited: !P.some(x => x.ref === rA.id) };
    const sum = (db.returns || []).filter(r => global.cr7RtModel(r) && global.visiblePartner(partner(r.partner))).reduce((s, r) => s + (['approval', 'requested'].includes(r.status) ? r.lines.reduce((n, l) => n + l.qty, 0) : ['inspected', 'credited'].includes(r.status) ? r.lines.reduce((n, l) => n + (l.goodShort || 0), 0) : 0), 0);
    pp.total = P.reduce((s, x) => s + x.qty, 0) === sum;
    global.navigate('returns'); cr7RtTab = 'pipe'; render(); await wait(250); const tot = document.querySelector('[data-cr7-pipe-total] td:nth-child(2)');
    pp.page = !!tot && tot.textContent.replace(/[^0-9]/g, '') === String(sum) && document.querySelectorAll('[data-cr7-pipe-row]').length === P.length && !!document.querySelector('[data-cr7-pipe-export]'); pp.layout = W < 768 ? noScroll() : fit();
    cr7RtTab = 'rma'; render();
    step('CR7I-PIPELINE (RMA not in + bounce in transit + short Good · sell-by · total = sources · export)', all(pp), Object.assign(pp, { rows: P.length, sum }));

    // CR7I-FEED — supply-feed cn: + cn_type / lot / expiry · CN of a cancel / IV fix not sent (no goods moved) · short Good sent as Good
    await login('warehouse'); global.wmsRefreshMock(); await login('admin'); await global.Supply.ensureData(); const cnF = global.supplyFeed(global.App.base).raw.cn || [];
    const fd = { rma: cnF.some(c => c.cn_no === rA.creditNo && c.cn_type === 'rma' && c.lot === lt.lot && c.expiry === far), bounce: !!rb && cnF.some(c => c.cn_no === rb.creditNo && c.cn_type === 'bounce'),
      noCancel: !cnF.some(c => c.cn_no === (D.cancelReq || {}).cn || c.cn_no === (C.ivFixes || [])[0]?.cn), shortGood: cnF.filter(c => c.cn_no === rB.creditNo).length > 0 && cnF.filter(c => c.cn_no === rB.creditNo).every(c => c.condition === 'Good') };
    step('CR7I-FEED (cn_type · lot · expiry · cancel / fix-IV CN not sent · short Good = Good)', all(fd), fd);

    step('CR7I-INVARIANT (approved = free + reserved + locked + used)', global.cr7QuotaCheck().ok, { bad: (global.cr7QuotaCheck().bad || []).slice(0, 3) });
    step('CR7I-CONSOLE', S.errors.length === before, { errors: S.errors.slice(before) });
    await login('director');
    return res.map(x => Object.assign({ width: W }, x));
  }

  /* cr07j() — Quota management (Diagram 5): CYCLE · CAP · BATCH · BATCH-FREEONLY · AUTO-DRAFT · NONSALE · STATUS-RULES · STAGE · INVARIANT · console (changes data: run late) */
  async function cr07j() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length, W = innerWidth;
    const noScroll = () => document.documentElement.scrollWidth <= innerWidth + 1, fit = () => [...document.querySelectorAll('#page .tablewrap')].every(x => x.scrollWidth <= x.clientWidth + 4), all = o => Object.values(o).every(Boolean);
    const addr = '15 ถนนสีลม แขวงสุริยวงศ์ เขตบางรัก กรุงเทพฯ 10500', st = (p, s) => global.cr7QuotaState(p, s);
    const cur = global.cr7CurMonth(), M1 = global.cr7MonthAdd(cur, 1), M2 = global.cr7MonthAdd(cur, 2), M3 = global.cr7MonthAdd(cur, 3), M4 = global.cr7MonthAdd(cur, 4);
    await login('salesAdmin', 'sa-tt');
    // a TT SKU held by two TT partners (one with room to give) · stock well above the quota
    const two = (() => { const by = {}; for (const a of db.allocations) { const p = partner(a.partner); if (a.status !== 'approved' || !p || p.type !== 'TT' || !global.visiblePartner(p)) continue; (by[a.sku] ||= new Set()).add(a.partner); }
      for (const [sku, ps] of Object.entries(by)) { const L = [...ps].map(pid => ({ pid, free: st(pid, sku).free })).sort((a, b) => b.free - a.free); if (L.length >= 2 && L[0].free >= 20 && L[1].free >= 3 && global.cr7Atp(sku) >= L[1].free + 40 && global.cr7ListPrice(sku) > 0 && global.cr7SkuStatus(sku) === 'Active') return { sku, rich: L[0].pid, poor: L[1].pid }; } return null; })();
    const mk = (pid, sku, qty) => { const o = global.cr7NewOrder(pid, [{ sku, qty, price: global.cr7ListPrice(sku) }], { address: addr, phone: '081-222-0101' }); global.cr7DraftSave(o, global.cr7DraftNew(o)); return o; };

    // CR7J-CYCLE — draft 3 ways (S&OP · copy · upload) → review → approve (Sales Director · not the drafter · + CEO over 110%) → active · edit until G8
    await login('admin'); const cy = { pair: !!two };
    cy.noSop = global.cr7CyNew(M2, 'sop').error === 'cr7CyNoSop';
    db.allocations.push({ id: 'AL-UAT7J-SOP', partner: two.rich, sku: two.sku, qty: 12, status: 'draft', month: M2, note: 'S&OP proposal (UAT)' });
    const cS = global.cr7CyNew(M2, 'sop'), cC = global.cr7CyNew(M1, 'copy'), cU0 = global.cr7CyNew(M3, 'upload', 'partner,sku,qty\nNOPE,XX,1'), cU = global.cr7CyNew(M3, 'upload', `partner,sku,qty\n${two.rich},${two.sku},15\n${two.poor},${two.sku},5`);
    cy.three = !!cS.ok && cS.cycle.rows.length === 1 && cS.cycle.rows[0].qty === 12 && !!cC.ok && cC.cycle.rows.length > 10 && cU0.ok === false && !!cU.ok && cU.cycle.rows.length === 2;
    cy.dup = global.cr7CyNew(M2, 'copy').error === 'cr7CyExists';
    cy.cutoff = global.cr7CyEdit(cC.cycle.id, two.rich, two.sku, 1).error === 'cr7CyCutoff' && !!global.cr7CyEdit(cS.cycle.id, two.rich, two.sku, 14).ok && cS.cycle.rows[0].qty === 14;
    cy.review = !!global.cr7CySubmit(cS.cycle.id).ok && cS.cycle.status === 'review' && JSON.stringify(cS.cycle.need) === '["director"]';
    cy.self = global.cr7CyApprove(cS.cycle.id).error === 'cr7CySelf';
    await login('director'); const aS = global.cr7CyApprove(cS.cycle.id); cy.approved = !!aS.ok && cS.cycle.status === 'approved';
    cy.notYet = global.cr7CyActivate(cS.cycle.id).error === 'cr7CyNotYet';
    const big = global.cr7CyNeed({ month: M1, rows: [{ qty: 1e9 }] }); cy.ceo = JSON.stringify(big) === '["director","ceo"]';
    // the current month: activation = the approved quota of the month (other pairs untouched)
    await login('admin'); const q0 = global.quotaFor(two.poor, two.sku), other0 = global.quotaFor(two.rich, two.sku), cN = global.cr7CyNew(cur, 'upload', `${two.poor},${two.sku},${q0 + 5}`);
    global.cr7CySubmit(cN.cycle.id); await login('director'); global.cr7CyApprove(cN.cycle.id); const act = global.cr7CyActivate(cN.cycle.id);
    cy.active = !!act.ok && cN.cycle.status === 'active' && global.quotaFor(two.poor, two.sku) === q0 + 5 && global.quotaFor(two.rich, two.sku) === other0;
    global.navigate('allocation'); cr7QmTab = 'cycle'; render(); await wait(250);
    cy.page = !!document.querySelector(`[data-cr7-cy-row="${cS.cycle.id}"]`) && !!document.querySelector('[data-cr7-qm-tab="batch"]'); cy.layout = W < 768 ? noScroll() : fit();
    step('CR7J-CYCLE (S&OP · copy · upload → review → approve (not the drafter · CEO over 110%) → active · edit until G8)', all(cy), cy);

    // CR7J-CAP — ΣQuota over capacity: red · cannot be sent until the channel priority cuts it (MT → TT → ECOM → Direct)
    await login('admin'); const cap = global.cr7CyCap(two.sku, M4), cO = global.cr7CyNew(M4, 'upload', `${two.rich},${two.sku},${cap + 50}\n${two.poor},${two.sku},20`);
    const ca = { over: !!cO.ok && global.cr7CyOver(cO.cycle).length === 1, blocked: global.cr7CySubmit(cO.cycle.id).error === 'cr7CyNeedPrio' };
    global.navigate('allocation'); cr7QmTab = 'cycle'; render(); await wait(200); ca.red = !!document.querySelector(`[data-cr7-cy-row="${cO.cycle.id}"] [data-cr7-cy-over]`);
    const pr = global.cr7CyPrio(cO.cycle.id); ca.cut = !!pr.ok && global.cr7CyOver(cO.cycle).length === 0 && cO.cycle.rows.reduce((s, r) => s + r.qty, 0) <= cap; ca.sent = !!global.cr7CySubmit(cO.cycle.id).ok;
    step('CR7J-CAP (over capacity = red · priority before approval)', all(ca), Object.assign(ca, { cap }));

    // CR7J-BATCH — within TT: Sales Manager · not the creator · all or nothing (1 bad line = none) · revert while still free · across channels = Sales Director
    await login('admin'); const r0 = st(two.rich, two.sku), p0 = st(two.poor, two.sku);
    const b1 = global.cr7BaNew([{ sku: two.sku, from: two.rich, to: two.poor, qty: 5 }], 'UAT move').batch; global.cr7BaSend(b1.id);
    const ba = { need: JSON.stringify(b1.need) === '["manager"]', self: global.cr7BaApply(b1.id).error === 'cr7BaSelf', preview: global.cr7BaPreview(b1).some(x => x.pid === two.poor && x.freeAfter === p0.free + 5) };
    await login('manager', 'mgr-tt'); const ap1 = global.cr7BaApply(b1.id);
    ba.applied = !!ap1.ok && b1.status === 'applied' && st(two.rich, two.sku).free === r0.free - 5 && st(two.poor, two.sku).free === p0.free + 5 && st(two.rich, two.sku).approved === r0.approved - 5;
    await login('admin'); const b2 = global.cr7BaNew([{ sku: two.sku, from: two.rich, to: two.poor, qty: 1 }, { sku: two.sku, from: two.poor, to: two.rich, qty: 999999 }], 'UAT bad').batch; global.cr7BaSend(b2.id);
    await login('manager', 'mgr-tt'); const r1 = st(two.rich, two.sku).free, ap2 = global.cr7BaApply(b2.id);
    ba.none = ap2.error === 'cr7BaBad' && ap2.errors.length === 1 && ap2.errors[0].line === 1 && b2.status === 'approval' && st(two.rich, two.sku).free === r1;
    const mtP = db.partners.find(p => p.type === 'MT'); await login('admin'); const b3 = global.cr7BaNew([{ sku: two.sku, from: two.rich, to: mtP.id, qty: 1 }], 'UAT cross').batch; global.cr7BaSend(b3.id);
    await login('manager', 'mgr-tt'); ba.cross = JSON.stringify(b3.need) === '["director"]' && !global.cr7BaCanApprove(b3);
    await login('director'); const rv = global.cr7BaRevert(b1.id); ba.revert = !!rv.ok && b1.status === 'reverted' && st(two.rich, two.sku).free === r0.free && st(two.poor, two.sku).free === p0.free;
    global.navigate('allocation'); cr7QmTab = 'batch'; render(); await wait(250); ba.page = !!document.querySelector(`[data-cr7-ba-row="${b1.id}"]`) && !!document.querySelector(`[data-cr7-ba-row="${b2.id}"] [data-cr7-ba-bad]`); ba.layout = W < 768 ? noScroll() : fit();
    step('CR7J-BATCH (Sales Manager in channel · Director across · all or nothing · revert)', all(ba), ba);

    // CR7J-BATCH-FREEONLY — reserved / locked / used never move: only the free part
    await login('salesAdmin', 'sa-tt'); const H = mk(two.rich, two.sku, 4); global.cr7SubmitDomain(H); const fr = st(two.rich, two.sku);
    await login('admin'); const fo = { held: global.cr7OrderHolds(H.id).some(h => h.state === 'reserved'),
      over: global.cr7BaCheck({ lines: [{ sku: two.sku, from: two.rich, to: two.poor, qty: fr.free + 1 }] }).errors.some(e => e.errors.includes('cr7BaFree')),
      exact: global.cr7BaCheck({ lines: [{ sku: two.sku, from: two.rich, to: two.poor, qty: fr.free }] }).ok };
    const b4 = global.cr7BaNew([{ sku: two.sku, from: two.rich, to: two.poor, qty: 2 }], 'UAT free').batch; global.cr7BaSend(b4.id); await login('manager', 'mgr-tt'); global.cr7BaApply(b4.id);
    fo.keep = st(two.rich, two.sku).reserved === fr.reserved && st(two.rich, two.sku).locked === fr.locked && st(two.rich, two.sku).used === fr.used && st(two.rich, two.sku).free === fr.free - 2;
    step('CR7J-BATCH-FREEONLY (only free moves · reserved / locked / used untouched)', all(fo), fo);

    // CR7J-AUTO-DRAFT — v1.10.6 pools: an account short of its OWN quota orders from the channel pool → passes · no draft batch (a move inside one pool adds nothing) · the scan still runs once
    await login('salesAdmin', 'sa-tt'); const need = Math.max(0, st(two.poor, two.sku).free) + 3, poolFree = global.qpFreeOf(two.poor, two.sku), A = mk(two.poor, two.sku, need), sA = global.cr7SubmitDomain(A), sA2 = global.cr7SubmitDomain(A);
    const bA = global.cr7Batches().filter(b => b.autoKey === 'submit:' + A.id);
    const ad = { roomy: poolFree >= need, pass: sA.result === 'pass', noDraft: bA.length === 0 && !sA2.batch, noSuggest: global.cr7BaSuggestFrom(two.poor, two.sku, 5) === null };
    await login('admin'); const sc1 = global.cr7BaScan(), sc2 = global.cr7BaScan(); ad.scanOnce = !!sc1.ok && sc2.made === 0;
    step('CR7J-AUTO-DRAFT (pool: short of own quota → pass · no draft batch · scan once)', all(ad), Object.assign(ad, { need, poolFree, scan: sc1.made }));

    // CR7J-NONSALE — the non-sale tab shows the same numbers as the free-goods page (3 states) · v1.9.4: the tab IS that table (approved · reserved + locked · used · free)
    await login('admin'); const qn = global.cr7NsQuotaSet('testerTT', two.sku, 20, 'UAT 7J').quota; await login('director'); global.cr7NsQuotaDecide(qn.id, true);
    await login('admin'); global.navigate('allocation'); cr7QmTab = 'ns'; render(); await wait(250); const s7 = global.cr7NsState('testerTT', two.sku), row = document.querySelector(`[data-cr7-ns-q="testerTT|${two.sku}"]`);
    const ns = { approved: qn.status === 'approved', row: !!row && [...row.querySelectorAll('td.num')].map(x => x.textContent.replace(/[^0-9]/g, '')).join(',') === [s7.approved, s7.reserved + s7.locked, s7.used, s7.free].join(','), layout: W < 768 ? noScroll() : fit() };
    step('CR7J-NONSALE (tab = free-goods page numbers · 3 states)', all(ns), ns);

    // CR7J-STATUS-RULES — Hold: no new Submit (with reason) · existing holds stay · not movable · Discontinued closes the cycle quota
    await login('admin'); global.cr7SetSkuStatus(two.sku, 'Hold'); await login('salesAdmin', 'sa-tt'); const Hd = mk(two.rich, two.sku, 1), sH = global.cr7SubmitDomain(Hd);
    const sr = { blocked: sH.result === 'fail' && sH.rows[0].hold === 'Hold' && sH.rows[0].why === 'cr7StHold', keep: global.cr7OrderHolds(H.id).some(h => h.state === 'reserved'), noMove: global.cr7BaCheck({ lines: [{ sku: two.sku, from: two.rich, to: two.poor, qty: 1 }] }).errors.some(e => e.errors.includes('cr7BaStatusBad')) };
    await login('admin'); global.cr7SetSkuStatus(two.sku, 'Discontinued'); sr.disc = global.cr7CyOver(cU.cycle).some(x => x.sku === two.sku); sr.denied = (await login('salesAdmin', 'sa-tt'), global.cr7SetSkuStatus(two.sku, 'Active').error === 'denied');
    await login('admin'); global.cr7SetSkuStatus(two.sku, 'Active'); sr.back = global.cr7SkuStatus(two.sku) === 'Active';
    step('CR7J-STATUS-RULES (Hold stops Submit · holds stay · not movable · Discontinued closes quota)', all(sr), sr);

    // CR7J-STAGE — quota by order stage (read-only) = the holds of the orders in each stage · every row opens its orders
    const Q = global.cr7QsRows(), sumH = s => db.orders.filter(o => (liveOrder(o) || o.status === 'completed') && canAccessOrder(o) && global.cr7Stage(o) === s).reduce((a, o) => a + global.cr7OrderHolds(o.id, true).filter(h => h.state === 'reserved').reduce((x, h) => x + h.qty, 0), 0);
    global.navigate('allocation'); cr7QmTab = 'stage'; render(); await wait(250);
    const sg = { six: Q.length === 6 && document.querySelectorAll('[data-cr7-qs]').length === 6, reserved: Q.every(r => r.reserved === sumH(r.stage)), links: Q.filter(r => r.orders.length).every(r => !!document.querySelector(`[data-cr7-qs="${r.stage}"] [data-cr7-qs-order]`)), layout: W < 768 ? noScroll() : fit() };
    cr7QmTab = 'base'; render();
    step('CR7J-STAGE (quota per stage = holds · rows open the orders)', all(sg), sg);

    step('CR7J-INVARIANT (approved = free + reserved + locked + used)', global.cr7QuotaCheck().ok, { bad: (global.cr7QuotaCheck().bad || []).slice(0, 3) });
    step('CR7J-CONSOLE', S.errors.length === before, { errors: S.errors.slice(before) });
    await login('director');
    return res.map(x => Object.assign({ width: W }, x));
  }

  async function cr07k() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length, W = innerWidth;
    const noScroll = () => document.documentElement.scrollWidth <= innerWidth + 1, fit = () => [...document.querySelectorAll('#page .tablewrap')].every(x => x.scrollWidth <= x.clientWidth + 4), all = o => Object.values(o).every(Boolean);
    const addr = '88 ถนนพระราม 4 แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110', st = (p, s) => global.cr7QuotaState(p, s), setM = (s, m) => !!global.cr7SetSysMode(s, m).ok;
    const K1 = ['orders', 'orderEntry', 'poTicket', 'workQueue', 'reviewQueue', 'returns'];   // v1.9.9: เอกสาร SO / IV / CN is gone (คำสั่งซื้อ carries the documents)
      // v1.8.3 OMS order · v1.8.6 customers + online stores live in Data management · v1.9.4 ＋ สร้างออเดอร์ first · the free-goods page is gone · v1.9.6 orders first

    // CR7K-MENU-ORDER — 17 accounts: Order to Cash in the K1 order (only pages the account may open) · Quota group between O2C and Supply · WMS stock stays in Supply · no old SO / payment / shipping item
    const mo = [];
    for (const [r, u, id] of P17) {
      await login(r, u); global.navigate('overview'); await wait(80);
      const groups = [...document.querySelectorAll('aside .navgroup')].map(g => ({ id: g.dataset.group, views: [...g.querySelectorAll('nav button[data-view]')].map(b => b.dataset.view) }));
      const gv = k => (groups.find(g => g.id === k) || { views: [] }).views, gi = k => groups.findIndex(g => g.id === k), o2c = gv('o2c'), flat = groups.flatMap(g => g.views);
      const order = o2c.every((v, k) => K1.includes(v) && (k === 0 || K1.indexOf(o2c[k - 1]) < K1.indexOf(v))), seen = K1.every(v => o2c.includes(v) === (!!global.workCanVisit(v) && (v !== 'ecommerce' || canViewEcom()) && !(global.hubIsTab && global.hubIsTab(v))));   // v1.9.11: คืนสินค้าและ CN is the CN tab of PO Supplier และ CN (Supply group) for whoever may open both   // the online-store page also needs canViewEcom (organization.js) — CEO passes the gate but the page refuses (OI)
      const old = !['soRequests', 'payments', 'shipping', 'supProposals'].some(v => flat.includes(v));
      const sw = gv('swork'), SQ3 = ['sqStock', 'allocation', 'sqCount'].filter(v => sw.includes(v));   // v1.9.9: one group สต็อกและ Quota = จัดการสต็อก → Quota → ตรวจนับไม่ตรง
      const quota = !gv('quota').length && (!global.workCanVisit('allocation') ? !flat.includes('allocation') : sw.includes('allocation') && SQ3.join() === sw.filter(v => SQ3.includes(v)).join() && (gi('o2c') < 0 || gi('o2c') < gi('swork')) && (gi('supply') < 0 || gi('swork') < gi('supply')));
      const wms = !global.workCanVisit('stockoverview') || gv('supply').includes('stockoverview');
      mo.push({ id, ok: order && seen && old && quota && wms, o2c: o2c.join(' '), quota: gv('swork').join(), flags: { order, seen, old, quota, wms } });
    }
    step('CR7K-MENU-ORDER (17 accounts · K1 order · only pages with the right · สต็อกและ Quota group · WMS stock in Supply)', mo.length === 17 && mo.every(x => x.ok), { bad: mo.filter(x => !x.ok), director: mo.find(x => x.id === 'director') });

    // CR7K-REDIRECT — #payments → orders · #shipping → orders Stage 4 · #soRequests → review queue tab "old SO requests" (read-only) · the old ids still open
    await login('director'); global.navigate('overview'); await wait(150); const rd = {};
    const go = async (h, v) => { location.hash = h; for (let k = 0; k < 25 && view !== v; k++) await wait(100); await wait(300); };
    await go('#payments', 'orders'); rd.pay = view === 'orders' && location.hash === '#orders';
    await go('#shipping', 'orders'); rd.ship = view === 'orders' && document.querySelector('#page [data-cr4-tab].selected')?.dataset.cr4Tab === 's4';
    await go('#soRequests', 'reviewQueue'); const legN = (db.soRequests || []).filter(r => global.visiblePartner(partner(r.partner))).length;
    rd.so = view === 'reviewQueue' && cr7RqTab === 'legacySo' && (legN === 0 || document.querySelectorAll('#page [data-cr7-legacy-row]').length > 0) && !!document.querySelector('#page [data-cr7-legacy-so]') && !document.querySelector('#page [data-cr7-legacy-so] tbody button') && document.querySelector('aside nav button.active')?.dataset.view === 'reviewQueue';
    rd.legN = legN; rd.ids = global.navigate('soRequests') !== false && view === 'soRequests' && global.navigate('payments') !== false;
    global.navigate('overview'); cr7RqTab = 'acct';
    step('CR7K-REDIRECT (#payments · #shipping → Stage 4 · #soRequests → old SO tab · old ids open)', rd.pay && rd.ship && rd.so && rd.ids, rd);

    // CR7K-CONNECTIONS — 6 systems · every mode of every system · a mode change shows on the order at once · stuck → resend
    await login('admin'); global.navigate('erp'); await wait(250);
    const cn = { six: [...document.querySelectorAll('#page [data-cr6-sys]')].map(r => r.dataset.cr6Sys).join() === 'ticket,trcloud,wms,shippop,platform,sso', selects: [...document.querySelectorAll('#page select[data-cr7k-mode]')].every(s => [...s.options].map(o => o.value).slice(0, 4).join() === 'ok,transient,permanent,slow'), layout: W < 768 ? noScroll() : fit() };
    // the mode matrix (outbox of PO Ticket / WMS / Platform / SSO · TRCLOUD and Shippop through their own queues)
    const md = {};
    for (const s of ['ticket', 'wms', 'platform', 'sso']) for (const m of ['ok', 'transient', 'permanent', 'slow']) { setM(s, m); const r = global.cr7Ext(s, 'uat.ping', { s, m }, 'uat7k:' + s + ':' + m, ''), j = r.job; md[s + ':' + m] = m === 'permanent' ? !r.ok && j.status === 'stuck' && j.tries === 1 : m === 'transient' ? r.ok && j.tries === 3 : m === 'slow' ? r.ok && j.slow === 8000 : r.ok && j.tries === 1; }
    for (const m of ['ok', 'transient', 'permanent', 'slow']) { setM('trcloud', m); const r = global.cr7Send('iv.create', { lines: [] }, 'uat7k:tr:' + m, ''); md['trcloud:' + m] = m === 'permanent' ? !r.ok && r.job.status === 'stuck' : m === 'transient' ? r.ok && r.job.tries === 3 : m === 'slow' ? r.ok && r.job.slow === 8000 : r.ok && r.job.tries === 1; }
    for (const m of ['ok', 'transient', 'permanent', 'slow']) { setM('shippop', m); const r = global.cr7SpSend('booking.create', { orderId: '' }, 'uat7k:sp:' + m, ''); md['shippop:' + m] = m === 'permanent' ? !r.ok && r.job.status === 'stuck' : m === 'transient' ? r.ok && r.job.tries === 3 : m === 'slow' ? r.ok && r.job.slow === 8000 : r.ok && r.job.tries === 1; }
    ['ticket', 'wms', 'platform', 'sso', 'trcloud', 'shippop'].forEach(s => setM(s, 'ok'));
    db.cr7ExtQueue = (db.cr7ExtQueue || []).filter(j => !j.key.startsWith('uat7k:')); db.cr7Queue = (db.cr7Queue || []).filter(j => !j.key.startsWith('uat7k:')); db.cr7ShipQueue = (db.cr7ShipQueue || []).filter(j => !j.key.startsWith('uat7k:')); global.persist();
    cn.matrix = Object.values(md).length === 24 && Object.values(md).every(Boolean);
    // real orders: a TT pair with room · 5 orders to Stage 2
    const two = (() => { const by = {}; for (const a of db.allocations) { const p = partner(a.partner); if (a.status !== 'approved' || !p || p.type !== 'TT' || !global.visiblePartner(p)) continue; (by[a.sku] ||= new Set()).add(a.partner); }
      for (const [sku, ps] of Object.entries(by)) { const pid = [...ps].sort((a, b) => st(b, sku).free - st(a, sku).free)[0]; if (st(pid, sku).free >= 12 && global.cr7Atp(sku) >= 20 && global.cr7ListPrice(sku) > 0 && global.cr7SkuStatus(sku) === 'Active') return { sku, pid }; } return null; })();
    await login('salesAdmin', 'sa-tt');
    const mk = () => { const o = global.cr7NewOrder(two.pid, [{ sku: two.sku, qty: 2, price: global.cr7ListPrice(two.sku) }], { address: addr, phone: '081-333-0707' }); global.cr7DraftSave(o, global.cr7DraftNew(o)); global.cr7SubmitDomain(o); return o; };
    const [o1, o2, o3, o4, o5] = [mk(), mk(), mk(), mk(), mk()];
    await login('finance'); global.cr7RqApprove([o4.id, o5.id], 'acct');
    // TRCLOUD: permanent → "Document stuck" on the order · normal + resend → IV · temporary → IV after 3 tries · slow → IV (marked slow)
    await login('admin'); setM('trcloud', 'permanent'); await login('finance'); global.cr7RqApprove([o1.id], 'acct');
    const tr = { stuck: !orderDoc(o1)?.invoice && global.cr7Flags(o1).includes('docStuck') };
    await login('admin'); global.navigate('erp'); await wait(250); tr.row = +(document.querySelector('[data-cr7k-backlog="trcloud"]')?.textContent || 0) >= 1 && /PARTNER_NOT_FOUND/.test(document.querySelector('[data-cr6-sys="trcloud"]')?.textContent || '');
    setM('trcloud', 'ok'); await login('finance'); const rs1 = global.cr7KResend('trcloud'); tr.resend = !!rs1.ok && rs1.done >= 1 && !!orderDoc(o1)?.invoice && !global.cr7Flags(o1).includes('docStuck');
    await login('admin'); setM('trcloud', 'transient'); await login('finance'); global.cr7RqApprove([o2.id], 'acct'); const j2 = (db.cr7Queue || []).filter(j => j.orderId === o2.id).pop(); tr.transient = !!orderDoc(o2)?.invoice && j2?.tries === 3;
    await login('admin'); setM('trcloud', 'slow'); await login('finance'); global.cr7RqApprove([o3.id], 'acct'); const j3 = (db.cr7Queue || []).filter(j => j.orderId === o3.id).pop(); tr.slow = !!orderDoc(o3)?.invoice && j3?.slow === 8000;
    await login('admin'); setM('trcloud', 'ok');
    // WMS: permanent → pick status not received · flag "Sync to another system failed" · normal + resend → WMS ready
    setM('wms', 'permanent'); const w1 = global.fuMockWMS(o5.id, 'ready');
    const wm = { stuck: !w1.ok && !global.fuReady(o5) && global.cr7Flags(o5).includes('syncStuck') };
    setM('wms', 'ok'); global.cr7KResend('wms'); wm.resend = !!global.fuReady(o5) && !global.cr7Flags(o5).includes('syncStuck');
    // Shippop: permanent → "Booking failed" · normal + resend → booked
    global.fuMockWMS(o4.id, 'ready'); setM('shippop', 'permanent'); global.cr7Book([o4.id]);
    const sp = { stuck: !!o4.bookFail && global.cr7Flags(o4).includes('bookFail') };
    setM('shippop', 'ok'); global.cr7KResend('shippop'); sp.resend = !!o4.shippop?.no && !o4.bookFail;
    // PO Ticket: an outbound event (as raised at SLA close) while permanent → stuck on the ticket's order · resend
    await login('salesAdmin', 'sa-mt'); const kt = global.cr7PoTickets().find(k => k.status === 'new' && global.visiblePartner(partner(k.partner))), ot = kt && global.cr7PoApprove(kt.id, { mode: 'outright' }).order;
    await login('admin'); setM('ticket', 'permanent'); kt.out ||= []; kt.out.push({ event: 'ticket.docLinked', ticketId: kt.id, docType: 'IV', docNo: 'IV-UAT7K', at: Date.now() }); global.persist();
    const tk = { stuck: !!ot && (db.cr7ExtQueue || []).some(j => j.sys === 'ticket' && j.orderId === ot.id && j.status === 'stuck') && global.cr7Flags(ot).includes('syncStuck') };
    setM('ticket', 'ok'); global.cr7KResend('ticket'); tk.resend = !global.cr7Flags(ot).includes('syncStuck');
    // Platform: a marketplace order ships while permanent → status push stuck · flag on the order list (flag tab) · resend
    await login('salesAdmin', 'sa-ecom'); const shp = db.ecomConnections.find(c => c.id === 'shopee'), mKey = Object.keys(shp.mapping).find(x => shp.mapping[x]);
    db.ecomQueue.push({ id: 'IN-UAT7K-1', channel: 'shopee', sourceId: 'UAT7K-SHP-1', sourceSKU: mKey, qty: 1, price: 199, customer: 'UAT 7K Shopee', phone: '080-000-7201', address: 'Shopee · Bangkok', createdAt: Date.now(), internalOrder: null });
    global.syncEcomOrders('shopee'); const mo1 = db.orders.find(o => o.sourceKey === 'shopee:UAT7K-SHP-1');
    await login('admin'); setM('platform', 'permanent'); mo1.ship = 'shipped'; global.persist();
    const pf = { stuck: (db.cr7ExtQueue || []).some(j => j.sys === 'platform' && j.orderId === mo1.id && j.status === 'stuck') && global.cr7Flags(mo1).includes('syncStuck') };
    global.cr4SetOrderTab('flag'); global.navigate('orders'); await wait(300); pf.list = pageText().includes(mo1.id) || pageText().includes(mo1.sourceKey.split(':')[1]);
    setM('platform', 'ok'); global.cr7KResend('platform'); pf.resend = !global.cr7Flags(mo1).includes('syncStuck');
    // SSO: permanent → only the system administrator signs in · back to normal
    setM('sso', 'permanent'); global.logoutForUserSwitch(); global.render(); await wait(100);
    const pick = async role => { const sel = document.querySelector('#loginRole'); sel.value = role; sel.dispatchEvent(new Event('change')); document.querySelector('#login').click(); await wait(200); };
    await pick('finance'); const so = { refused: !session }; if (session) { global.logoutForUserSwitch(); global.render(); await wait(80); }
    await pick('admin'); so.admin = session?.role === 'admin'; if (!session) await login('admin'); setM('sso', 'ok');
    global.navigate('erp'); await wait(250); cn.ssoRow = /IDP_UNAVAILABLE/.test(document.querySelector('[data-cr6-sys="sso"]')?.textContent || '');
    step('CR7K-CONNECTIONS (6 systems × 4 modes · flag on the order at once · resend)', all(cn) && all(tr) && all(wm) && all(sp) && all(tk) && all(pf) && all(so), { cn, md: Object.entries(md).filter(([, v]) => !v).map(([k]) => k), tr, wm, sp, tk, pf, so });

    // CR7K-RECON — OMS ↔ TRCLOUD: clean = no difference · an OMS quantity changed → 1 difference (quantity) · Admin / Account records the fix · others refused
    await login('finance'); const rc0 = global.cr7KRecon(), d1 = orderDoc(o2), no1 = d1 && (d1.ivNo || d1.invoice);
    const rc = { clean: !!rc0.ok && rc0.diffs.length === 0 };
    d1.lines[0].qty += 1; const rc1 = global.cr7KRecon(), df = rc1.diffs.find(x => x.no === no1);
    rc.found = rc1.diffs.length === 1 && !!df && df.kind === 'qty' && df.erp + 1 === df.oms;
    global.navigate('erp'); await wait(250); rc.ui = !!df && !!document.querySelector(`#page [data-cr7k-diff="${df.id}"]`) && (W < 768 ? noScroll() : fit());
    rc.noNote = global.cr7KReconFix(df?.id, '').error === 'cr7NoReason'; rc.fix = !!global.cr7KReconFix(df?.id, 'UAT แก้จำนวนใน OMS').ok && !!df?.fixed; d1.lines[0].qty -= 1; global.persist();
    await login('salesAdmin', 'sa-tt'); rc.denied = global.cr7KRecon().error === 'denied';
    step('CR7K-RECON (clean = 0 · OMS change → quantity difference · fix recorded · Admin / Account only)', all(rc), Object.assign(rc, { first: rc0.diffs?.slice(0, 3), second: rc1.diffs?.slice(0, 3) }));

    step('CR7K-INVARIANT (approved = free + reserved + locked + used)', global.cr7QuotaCheck().ok, { bad: (global.cr7QuotaCheck().bad || []).slice(0, 3) });
    step('CR7K-CONSOLE', S.errors.length === before, { errors: S.errors.slice(before) });
    await login('director');
    return res.map(x => Object.assign({ width: W }, x));
  }

  Object.assign(S, { cr07a, cr07b, cr07c, cr07d, cr07e, cr07f, cr07g, cr07h, cr07i, cr07j, cr07k, P17 });
  global.SupUAT_CR07 = true;
})(window);
