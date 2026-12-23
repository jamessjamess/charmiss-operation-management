/* tools/uat-cr08.js — CR-08 T0 suite (v1.10.1 · Quota page + allocation set). Loaded by tools/uat-run.js after tools/uat-cr07.js; adds SupUAT.cr08().
   Starts from the fixture; 27 checks (v1.10.6 adds QP1–QP6 · Quota in 4 pools · v1.10.8 adds L1–L5 · filters · stage names · ล็อก only · no expiry · seed 46 · v1.10.12 adds L6 · v1.10.13 adds L7 · v1.10.14 adds L8 · v1.10.15 adds L9 · v1.10.16 adds L10 · v1.10.17 adds L11 · stock tabs + Series · orders list): tabs / columns · ไม่พอขาย card · ว่าง formula · set from the proposal · minimum + keep the total ·
   send → flag → send back · resend (same id) → approve → overview changes · Sales request → Planner pull · old tab links · console errors. */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const login = (r, u) => S.login(r, u), tx = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  const num = el => { if (!el) return 0; const f = el.firstChild, t0 = f && f.nodeType === 3 ? f.textContent : (el.firstElementChild || el).textContent; return Number(String(t0).replace(/[^\d-]/g, '')) || 0; };
  async function ready() { for (let k = 0; k < 80 && !(typeof global.supReady !== 'function' || global.supReady()); k++) await wait(100); }
  async function page(tab, extra) { global.navigate('allocation'); Q8.tab = tab || 'ov'; Q8.pg = null; if (extra) extra(); global.render(); await wait(150); }
  const click = async (sel, ms) => { const el = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!el) return false; el.click(); await wait(ms || 150); return true; };

  async function cr08() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;

    // CR8-1 · one row of 4 tabs · the overview columns · no "ตรวจ Quota กับ Actual WMS" card
    await login('planner'); await ready(); await page('ov');
    const tabs = [...document.querySelectorAll('.q8-tabs [data-q8="tab"]')].map(b => b.dataset.x), th = [...document.querySelectorAll('[data-q8-table] thead th')].map(tx).join('|');
    // v1.10.7 Phase 1 (Q8_FC false): no sales forecast — Quota ตั้งต้น by pool → ใช้ไป → คงเหลือ → เทียบ Stock
    const cols = Q8_FC ? ['Actual Balance', 'คาดทั้ง', 'ขายแล้ว', 'MT', 'TT', 'ECOM', 'MARCOM/KOL', 'รวม', 'ล็อก', 'ว่าง', 'ควรทำ', 'จัดการ'].every(c => th.includes(c))
      : ['Actual Balance', 'Quota ตามกอง', 'คงเหลือ จาก ตั้งต้น', 'ตั้งต้นรวม', 'MT', 'TT', 'ECOM', 'MARCOM/KOL', 'รวม', 'ใช้ไป', 'คงเหลือ', 'เทียบ Stock', 'จัดการ'].every(c => th.includes(c)) && !['คาดทั้ง', 'ขายแล้ว', 'ควรทำ', 'จอง'].some(c => th.includes(c));
    const noCard = !/ตรวจ Quota กับ Actual WMS/.test(document.querySelector('#page').textContent) && !document.querySelector('#page .work-family-tabs');
    step('CR8-1 TABS-COLUMNS (ภาพรวม · คำขอและการโยก · รอบจัดสรร · Quota ไม่ขาย · columns · no WMS card)', tabs.join(',') === 'ov,req,cyc,ns' && cols && noCard, { tabs, cols, noCard });
    // v1.11.19: pool cells = "คงเหลือ จาก ตั้งต้น" · no "หรือเร่ง PO" · the table box keeps the header / footer / product column on screen
    { const box = document.querySelector('.q8-frz'), f = {};
      f.cells = [...document.querySelectorAll('[data-q8-table] tbody tr.q8-r td.num[data-q8-c]')].filter(td => q8Cols().includes(td.dataset.q8C)).map(tx);
      f.bad = Q8_FC ? [] : f.cells.filter(x => !/^-?[\d,]+ จาก [\d,]+$/.test(x) && x !== '—').slice(0, 5);
      f.po = /หรือเร่ง PO/.test(document.querySelector('#page').textContent);
      if (box) { box.scrollIntoView({ block: 'start' }); box.scrollTop = 600; box.scrollLeft = 300; await new Promise(r => setTimeout(r, 250));
        const b = box.getBoundingClientRect(), h = box.querySelector('thead').getBoundingClientRect(), ft = box.querySelector('tfoot').getBoundingClientRect(), w = box.querySelector('tbody td.q8-w').getBoundingClientRect(), pr = box.querySelector('thead th.q8-prod').getBoundingClientRect();
        f.head = Math.round(h.top - b.top); f.foot = Math.round(b.bottom - ft.bottom - (box.offsetHeight - box.clientHeight)); f.prod = Math.round(w.left - b.left); f.prodTh = Math.round(pr.left - b.left); f.sc = [box.scrollTop, box.scrollLeft];
        box.scrollTop = 0; box.scrollLeft = 0; window.scrollTo(0, 0); }
      step('CR8-1b QUOTA-LEFT-FREEZE (คงเหลือ จาก ตั้งต้น · ไม่มี หรือเร่ง PO · หัวตาราง / แถวรวม / คอลัมน์สินค้า ค้างเมื่อเลื่อน)',
        !!box && f.cells.length > 0 && !f.bad.length && !f.po && Math.abs(f.head) <= 2 && Math.abs(f.foot) <= 3 && f.sc[0] > 0 && f.sc[1] > 0 && Math.abs(f.prod - f.prodTh) <= 2 && f.prod <= 40, f); }

    // CR8-2 · the ไม่พอขาย card (Phase 1: Quota เกินสต็อก) filters the table: rows = card number · the definition box follows
    const kx = Q8_FC ? 'short' : 'over', kw = Q8_FC ? /ไม่พอขาย/ : /เกินสต็อก/;
    const defA = (document.querySelector('[data-q8-def]') || {}).dataset || {}; await click(`[data-q8="kpi"][data-x="${kx}"]`);
    const card = num(document.querySelector(`[data-q8-kpi="${kx}"]`)), rowsN = document.querySelectorAll('tr[data-q8-sku]').length, defB = (document.querySelector('[data-q8-def]') || {}).dataset || {};
    step('CR8-2 FILTER-CARD (rows = card · definition box changes)', card > 0 && rowsN === card && defA.q8Def === 'all' && defB.q8Def === kx && kw.test(tx(document.querySelector('[data-q8-def]'))), { kx, card, rowsN, def: [defA.q8Def, defB.q8Def] });

    // CR8-3 · ว่าง = Quota − จอง − ล็อก − ใช้แล้ว (3 random SKUs, read from the table)
    await click('[data-q8="f"][data-x="all"]'); Q8.gb = 'none'; global.render(); await wait(120);
    const trs = [...document.querySelectorAll('tr[data-q8-sku]')], pick = [0, Math.floor(trs.length / 2), trs.length - 1].map(i => trs[i]).filter(Boolean);
    const f3 = pick.map(r => { const c = k => num(r.querySelector(`[data-q8-c="${k}"]`)); return { sku: r.dataset.q8Sku, q: c('q'), r: c('r'), l: c('l'), u: Number(r.querySelector('[data-q8-c="u"]').textContent), used: Q8_FC ? null : c('used'), free: c('free') }; });
    step('CR8-3 FREE-FORMULA (คงเหลือ = ตั้งต้น − ใช้ไป · ใช้ไป = ล็อก + ใช้แล้ว · 3 SKUs)', f3.length === 3 && f3.every(x => x.free === x.q - x.r - x.l - x.u && (Q8_FC || x.used === x.r + x.l + x.u)), f3);

    // CR8-4 · set from the system proposal: SKUs = short SKUs · every same-total row keeps its sum
    await page('req'); await click('[data-q8="suggest"]', 250);
    // Phase 1: the proposal = SKUs above stock · cut (pool mode) until the quota left fits the stock · no check fails
    let M = global.q8Model(), b = global.q8Draft(); const shortN = M.rows.filter(k => (Q8_FC ? k.short : k.over) && q8Cs(k).length).length;
    const os = b ? b.ids.map(s => global.q8Info(b, s, M)).filter(Boolean) : [];
    step('CR8-4 SET-PROPOSAL (SKUs = short / above stock · same-total rows keep the sum · Phase 1 cuts fit the stock)', !!b && b.ids.length === shortN && shortN > 0 && os.filter(o => !o.pool).every(o => o.tot === o.base) && (Q8_FC || os.every(o => o.pool && o.left >= 0 && !o.er.length && o.tot < o.base)) && !!document.querySelector('[data-q8-settable]'),
      { id: b && b.id, skus: b && b.ids.length, shortN, pool: os.filter(o => o.pool).length, errors: os.filter(o => o.er.length).map(o => o.s) });

    // CR8-5 · a cut below the minimum disables send · "ให้ผลรวมเท่าเดิม" restores the sum
    let o5 = os.find(o => !o.pool && o.cs.some(c => q8Min(c) > 0 && q8Min(c) <= c.q));
    if (!o5) { const k = M.rows.find(k => !b.ids.includes(k.sku) && q8Cs(k).length > 1 && q8Cs(k).some(c => q8Min(c) > 0 && q8Min(c) <= c.q)); if (k) { global.q8Add([k.sku], { pool: false }); await wait(150); M = global.q8Model(); b = global.q8Draft(); o5 = global.q8Info(b, k.sku, M); } }
    let r5 = { found: !!o5 };
    if (o5) {
      const ch = o5.cs.find(c => q8Min(c) > 0 && q8Min(c) <= c.q); Q8.pg.exp = o5.s; Q8.pg.f = 'all'; global.render(); await wait(120);
      const inp = document.getElementById('q8nv-' + o5.s + '-' + ch.ch); inp.value = String(q8Min(ch) - 1); inp.dispatchEvent(new Event('change', { bubbles: true })); await wait(150);
      const dis = document.querySelector('[data-q8="rbSend"]').disabled; await click(`[data-q8="rbBal"][data-x="${o5.s}"]`);
      const after = global.q8Info(global.q8Draft(), o5.s, global.q8Model()); r5 = { sku: o5.s, ch: ch.ch, disabled: dis, tot: after.tot, base: after.base };
      await click(`[data-q8="rbSug"][data-x="${o5.s}"]`);
    }
    step('CR8-5 MINIMUM-KEEP-TOTAL (send disabled · keep the total restores the sum)', r5.disabled === true && r5.tot === r5.base, r5);

    // CR8-6 · send → รออนุมัติ · the Director flags 1 SKU → approve disabled → send back → ส่งกลับแก้ไข
    const why = document.getElementById('q8Why'); if (why) why.value = why.options[1].value;
    await click('[data-q8="rbSend"]', 200); const id = b.id; let set = global.cr7Batches().find(x => x.id === id); const sentRow = tx(document.querySelector(`tr[data-q8-req="${id}"]`));
    await login('director'); await ready(); await page('req', () => { Q8.rf = 'mine'; });
    await click(`[data-q8="review"][data-x="${id}"]`, 200); const okBefore = (document.querySelector('[data-q8="setOk"]') || {}).disabled;
    const fl = document.querySelector('[data-q8="rbFlag"]'); const flagged = fl && fl.dataset.x; if (fl) { fl.click(); await wait(150); }
    const cm = document.querySelector('[data-q8-cm]'); if (cm) { cm.value = 'UAT · ไม่เห็นด้วย'; cm.dispatchEvent(new Event('input', { bubbles: true })); }
    const okFlag = (document.querySelector('[data-q8="setOk"]') || {}).disabled; await click('[data-q8="rbBack"]', 200); set = global.cr7Batches().find(x => x.id === id);
    step('CR8-6 SEND-FLAG-BACK (รออนุมัติ → flag → approve off → ส่งกลับแก้ไข)', /รออนุมัติ/.test(sentRow) && okBefore === false && okFlag === true && set.status === 'back' && set.back && set.back[flagged] != null,
      { id, sentRow: sentRow.slice(0, 80), okBefore, okFlag, status: set.status, flagged });

    // CR8-7 · the sender: แก้ไขและส่งใหม่ (same id) → the Director approves all → the overview quota changes
    await login('planner'); await ready(); await page('req', () => { Q8.rf = 'mine'; });
    await click(`[data-q8="reopen"][data-x="${id}"]`, 200); const reopenF = Q8.pg && Q8.pg.f, badge = !!document.querySelector('.q8-bcm');
    const why2 = document.getElementById('q8Why'); if (why2) why2.value = why2.options[1].value; await click('[data-q8="rbSend"]', 200); set = global.cr7Batches().find(x => x.id === id);
    const resent = set.status === 'approval';
    await login('director'); await ready(); await page('req', () => { Q8.rf = 'mine'; });
    const Mb = global.q8Model(), sku7 = set.ids.find(s => { const o = global.q8Info(set, s, Mb); return o && o.changed; }), qb = q8Cs(Mb.by.get(sku7)).map(x => x.q).join('/');
    await click(`[data-q8="review"][data-x="${id}"]`, 200); await click('[data-q8="setOk"]', 300); set = global.cr7Batches().find(x => x.id === id);
    Q8.tab = 'ov'; Q8.f = 'all'; Q8.gb = 'none'; Q8.q = sku7; global.render(); await wait(150);
    const Ma = global.q8Model(), qa = q8Cs(Ma.by.get(sku7)).map(x => x.q).join('/'), plan = q8Cs(Ma.by.get(sku7)).map(x => set.plan[sku7].v[x.ch]).join('/');
    const cell = tx(document.querySelector(`tr[data-q8-sku="${sku7}"] [data-q8-c="q"]`));
    step('CR8-7 RESEND-APPROVE (same id · approved · overview quota changes)', reopenF === 'back' && badge && resent && set.status === 'applied' && qa !== qb && qa === plan && cell.length > 0,
      { id, reopenF, badge, resent, status: set.status, sku: sku7, before: qb, after: qa, plan });
    Q8.q = '';

    // CR8-8 · Sales: no allocate buttons · asks for more → the Planner pulls it → that channel = old + requested
    await login('salesRep', 'sales-mt'); await ready(); await page('ov');
    const noAlloc = !document.querySelector('[data-q8="sel"],[data-q8="move"],[data-q8="gset"],[data-q8="mkSet"],[data-q8-drbar],[data-q8="movePool"]');
    const Ms = global.q8Model(), ch8 = [...global.q8MyChs()][0], k8 = Ms.rows.find(k => k.c[ch8] && k.c[ch8].st === 'short') || Ms.rows.find(k => k.c[ch8]);
    let pulled = {}; const rq = k8 ? global.q8ReqNew(k8.sku, ch8, 40, 'UAT') : { ok: false };
    if (rq.ok) {
      await login('planner'); await ready(); await page('req', () => { Q8.rf = 'mine'; });
      const old = global.q8Model().by.get(k8.sku).c[ch8].q; await click(`[data-q8="pull"][data-x="${rq.req.id}"]`, 250); const d = global.q8Draft();
      pulled = { sku: k8.sku, ch: ch8, old, now: d && d.plan[k8.sku] && d.plan[k8.sku].v[ch8], status: (global.q8Reqs().find(r => r.id === rq.req.id) || {}).status };
    }
    step('CR8-8 SALES-REQUEST-PULL (no allocate UI · channel = old + requested)', noAlloc && rq.ok && pulled.now === pulled.old + 40 && pulled.status === 'pulled', Object.assign({ noAlloc, req: rq.ok && rq.req.id }, pulled));

    // CR8-9 · old tab links: gap → ภาพรวม + ไม่พอขาย · batch → คำขอและการโยก
    Q8.pg = null; global.navigate('sqQuota'); global.render(); await wait(150); const gap = { view: view, tab: Q8.tab, f: Q8.f };
    location.hash = '#allocation?tab=batch'; await wait(350); const ba = { view: view, tab: Q8.tab };
    cr7QmTab = 'gap'; Q8.tab = 'req'; global.render(); await wait(120); const gap2 = { tab: Q8.tab, f: Q8.f };
    const gf = Q8_FC ? 'short' : 'over';   // Phase 1: the old gap tab opens เกินสต็อก
    step('CR8-9 OLD-TABS (gap → ภาพรวม + ไม่พอขาย / เกินสต็อก · batch → คำขอและการโยก)', gap.view === 'allocation' && gap.tab === 'ov' && gap.f === gf && ba.view === 'allocation' && ba.tab === 'req' && gap2.tab === 'ov' && gap2.f === gf, { gap, ba, gap2 });

    // v1.10.6 · Quota in 4 pools (ops-pool.js) — MT · TT · ECOM · MARCOM/KOL
    await login('admin'); await ready(); q8M = null;
    // CR8-QP1 · a pool = every account of the channel + its Tester quota · every pool keeps approved = free + reserved + locked + used
    const qsku = db.allocations.find(a => a.status === 'approved' && qpCh(a.partner) === 'MT').sku, P1 = qpState('MT', qsku);
    const sum1 = qpPartners('MT').reduce((a, p) => a + cr7QuotaState(p, qsku).approved, 0) + qpNsRows('MT', qsku).reduce((a, q) => a + q.qty, 0), chk = qpCheck();
    step('CR8-QP1 POOL-SUM (pool MT = Σ MT accounts + Tester MT · selfcheck)', P1.approved === sum1 && chk.ok && chk.pools > 0, { sku: qsku, pool: P1.approved, sum: sum1, chk });
    // CR8-QP2 · an MT account without quota of its own opens an order from the MT pool · TT / ECOM pools untouched
    let pk = null;
    for (const a of db.allocations) { if (a.status !== 'approved' || qpCh(a.partner) !== 'MT') continue; const f = qpState('MT', a.sku).free; if (f < 6) continue; const b = qpPartners('MT').find(p => cr7QuotaState(p, a.sku).free <= 0 && !cr7IsDirect(partner(p))); if (b) { pk = { sku: a.sku, pid: b, free: f }; break; } }
    const qp2 = { pick: pk };
    if (pk) { const tt0 = qpState('TT', pk.sku).free, o = cr7NewOrder(pk.pid, [{ sku: pk.sku, qty: 3, price: 100 }], { customer: 'UAT pool' }); cr7DraftSave(o, cr7DraftNew(o)); const r = cr7SubmitDomain(o);
      Object.assign(qp2, { result: r.result, pool: (r.rows || [])[0] && r.rows[0].pool, after: qpState('MT', pk.sku).free, tt: qpState('TT', pk.sku).free === tt0, order: o.id }); }
    step('CR8-QP2 POOL-ORDER (account with 0 own quota · passes from the MT pool · pool −3 · TT untouched)', pk && qp2.result === 'pass' && qp2.pool === 'MT' && qp2.after === pk.free - 3 && qp2.tt, qp2);
    // CR8-QP3 · a tester line takes from the same pool (no longer unchecked)
    const qp3 = {};
    if (pk) { const f = qpState('MT', pk.sku).free, o = cr7NewOrder(pk.pid, [{ sku: pk.sku, qty: 1, price: 100 }], { customer: 'UAT pool tester' }), d = cr7DraftNew(o);
      d.lines = [{ sku: pk.sku, qty: 1, price: 100, lineType: 'sale' }, { sku: pk.sku, qty: f + 5, price: 0, lineType: 'tester' }]; cr7DraftSave(o, d); const r = cr7SubmitDomain(o), tr = (r.rows || []).find(x => x.lineType === 'tester') || {};
      Object.assign(qp3, { free: f, result: r.result, testerQuota: tr.quota, testerAvail: tr.avail }); if (r.result !== 'pass') { o.status = 'cancelled'; global.persist(); } }
    step('CR8-QP3 TESTER-POOL (sale 1 + tester free+5 → partial · tester gets free − 1)', qp3.result === 'partial' && qp3.testerQuota === qp3.free - 1 && qp3.testerAvail === qp3.free - 1, qp3);
    // CR8-QP4 · the Planner moves MT → MARCOM/KOL in a set · the Sales Director approves · a KOL row appears · totals kept
    await login('planner'); await ready(); q8M = null; const M4 = q8Model(), k4 = M4.rows.find(k => k.c.MT && k.c.MT.free >= 20 && k.c['MARCOM/KOL']), qp4 = { sku: k4 && k4.sku };
    if (k4) { const mt0 = qpState('MT', k4.sku).approved, mk0 = qpState('MARCOM/KOL', k4.sku).approved, b = q8Add([k4.sku], { open: false }), pl = b.plan[k4.sku]; pl.mode = 'same'; pl.v = {}; q8Cs(k4).forEach(x => { pl.v[x.ch] = x.q; }); pl.v.MT -= 10; pl.v['MARCOM/KOL'] += 10;
      const sd = q8Send(b.id, 'UAT pool move'); await login('director'); await ready(); const ap = q8Apply(b.id);
      Object.assign(qp4, { sent: sd.ok, applied: ap.ok, err: ap.error, mt: qpState('MT', k4.sku).approved - mt0, mk: qpState('MARCOM/KOL', k4.sku).approved - mk0, kolRow: cr7NsQuota().some(q => q.type === 'kol' && q.sku === k4.sku && q.note === 'set ' + b.id) }); }
    step('CR8-QP4 MOVE-MKT (MT −10 → MARCOM/KOL +10 · Director approves · KOL row)', qp4.sent && qp4.applied && qp4.mt === -10 && qp4.mk === 10 && qp4.kolRow, qp4);
    // CR8-QP5 · KOL + Affiliate share one pool: KOL 10 + Affiliate 5 → a KOL request of 12 passes
    const qp5 = {};
    if (k4) { cr7NsQuota().push({ id: 'NQ-UAT-AF', type: 'affiliate', sku: k4.sku, qty: 5, month: cr7HoldMonth(), status: 'approved', by: 'uat', at: Date.now() }); global.persist();
      const f0 = qpState('MARCOM/KOL', k4.sku).free; await login('marcom'); await ready(); const rq = cr7NsRequest({ type: 'kol', name: 'UAT KOL', campaign: 'UAT pool', phone: '0800000000', address: 'Bangkok', lines: [{ sku: k4.sku, qty: 12 }] });
      Object.assign(qp5, { free: f0, req: rq.ok });
      if (rq.ok) { await login('salesAdmin', 'sa-ecom'); await ready(); const o = db.orders.find(x => x.id === rq.order.id); cr7DraftSave(o, cr7DraftNew(o)); const r = cr7SubmitDomain(o); Object.assign(qp5, { result: r.result, after: qpState('MARCOM/KOL', k4.sku).free }); } }
    step('CR8-QP5 KOL-POOL (KOL 10 + Affiliate 5 = 15 · KOL request 12 passes · pool −12)', qp5.free >= 15 && qp5.req && qp5.result === 'pass' && qp5.after === qp5.free - 12, qp5);
    // CR8-QP6 · each team sees its own pool: Marcom → MARCOM/KOL only (and can ask) · Sales MT → MT only · Planner → all 4
    const colsOf = async () => { await page('ov'); return [...document.querySelectorAll('[data-q8-table] thead th')].map(tx).filter(x => ['MT', 'TT', 'ECOM', 'MARCOM/KOL'].includes(x)).join(','); };
    await login('marcom'); await ready(); const mc = await colsOf(), mAsk = q8CanReq() && [...q8MyChs()].join(',') === 'MARCOM/KOL';
    await login('salesAdmin', 'sa-mt'); await ready(); const sc = await colsOf();
    await login('planner'); await ready(); const pc = await colsOf();
    step('CR8-QP6 OWN-POOL (Marcom = MARCOM/KOL + can ask · Sales MT = MT · Planner = 4 pools)', mc === 'MARCOM/KOL' && mAsk && sc === 'MT' && pc === 'MT,TT,ECOM,MARCOM/KOL', { marcom: mc, mAsk, salesMT: sc, planner: pc });

    // ---- v1.10.8 · filters · stage names · ล็อก only · lock with no expiry · UAT seed 46 SKUs
    await login('planner'); await ready(); Q8.f = 'all'; Q8.ch = 'all'; Q8.q = ''; Q8.se = 'all'; Q8.ps = 'all'; Q8.gb = 'none'; await page('ov');
    const vis = () => [...document.querySelectorAll('tr[data-q8-sku]')].map(r => r.dataset.q8Sku), Mx = global.q8Model(), rowOf = s => Mx.rows.find(k => k.sku === s);
    const seSel = document.querySelector('.q8 [data-q8c="se"]'), psSel = document.querySelector('.q8 [data-q8c="ps"]');
    const seOpts = seSel ? [...seSel.options].map(o => o.value).filter(v => v !== 'all') : [], allSe = [...new Set(Mx.rows.map(k => k.series))].sort((a, b) => a.localeCompare(b));
    const pickSe = allSe.slice().sort((a, b) => Mx.rows.filter(k => k.series === b).length - Mx.rows.filter(k => k.series === a).length)[0], f1 = { opts: seOpts.join('|') === allSe.join('|'), status: !!psSel };
    if (seSel) { seSel.value = pickSe; seSel.dispatchEvent(new Event('change', { bubbles: true })); await wait(200); }
    const v1 = vis(), chipAll = num(document.querySelector('[data-q8="f"][data-x="all"] b'));
    Object.assign(f1, { series: pickSe, rows: v1.length, same: v1.length > 0 && v1.length === Mx.rows.filter(k => k.series === pickSe).length && v1.every(s => rowOf(s).series === pickSe), chip: chipAll === v1.length });
    const st1 = rowOf(v1[0]) && rowOf(v1[0]).ps; const psS = document.querySelector('.q8 [data-q8c="ps"]'); if (psS && st1) { psS.value = st1; psS.dispatchEvent(new Event('change', { bubbles: true })); await wait(200); }
    const v2 = vis(); Object.assign(f1, { ps: st1, both: v2.length > 0 && v2.every(s => rowOf(s).series === pickSe && rowOf(s).ps === st1 && global.cr7SkuStatus(s) === st1) });
    Q8.se = 'all'; Q8.ps = 'all'; global.render(); await wait(150); f1.reset = vis().length === Mx.rows.length;
    step('CR8-L1 FILTERS (Series + Product Status selects · rows and chip counts follow both · reset to all)', Object.values(f1).every(Boolean), f1);
    Q8.stOpen = true; global.render(); await wait(150);
    const sRows = [...document.querySelectorAll('[data-q8-stage] tbody tr')], sHead = [...document.querySelectorAll('[data-q8-stage] thead th')].map(tx);
    const f2 = { six: sRows.length === 6, names: sRows.every((r, i) => { const c = tx(r.querySelector('[data-q8-stname]')), w = String(t('hmF_s' + (i + 1))).replace(/^\d+\s*/, ''); return c.startsWith(String(i + 1)) && w && c.includes(w); }), head: sHead.join('|') === ['ขั้น', 'ออเดอร์', 'Q-ล็อก', 'Q-ใช้แล้ว'].join('|'),
      sums: (() => { const R = global.cr7QsRows(); return sRows.every((r, i) => num(r.children[2]) === R[i].reserved + R[i].locked && num(r.children[3]) === R[i].used); })(), first: tx(sRows[0] && sRows[0].querySelector('[data-q8-stname]')) };
    Q8.stOpen = false; global.render();
    step('CR8-L2 STAGE-NAMES (6 stages named 1 รับออเดอร์ … 6 ส่งสำเร็จ · columns ขั้น · ออเดอร์ · Q-ล็อก · Q-ใช้แล้ว · ล็อก = reserved + locked)', f2.six && f2.names && f2.head && f2.sums, f2);
    await page('ov'); const pg = document.querySelector('#page'), ptx = pg ? pg.textContent : '';
    const usedSub = [...document.querySelectorAll('[data-q8-table] thead th')].map(tx).find(x => x.startsWith('ใช้ไป')) || '';
    const f3l = { noJong: !/จอง/.test(ptx), usedSub: /ล็อก \+ ใช้แล้ว/.test(usedSub), legend: !document.querySelector('.q8-legend .q8-cr') && !document.querySelector('.q8-stack .q8-cr'),
      policy: (() => { const h = global.quotaPolicyPanel(); return !h.includes('cr7DaysOnline') && h.includes('data-lk-noexpiry') && !/จอง/.test(h); })(), dict: !/จอง/.test([t('cr7Q_reserved'), t('cr7QNone'), t('cr7EvHold'), t('cr7EvUnlock'), t('cr7QPolicyNote'), t('cr7NsQHeld'), t('qmNoFree')].join(' ')) };
    step('CR8-L3 LOCK-ONLY (no จอง on the Quota page · ใช้ไป = ล็อก + ใช้แล้ว · legend one ล็อก · policy: no expiry days · words say ล็อก)', Object.values(f3l).every(Boolean), Object.assign(f3l, { usedSub }));
    persist(); const H4 = global.cr7Holds(), f4 = { holds: H4.length, noDate: H4.every(h => h.expiresAt == null), sweep0: (() => { const live = H4.filter(h => h.state === 'reserved' || h.state === 'locked').length, n0 = global.cr7QuotaSweep(Date.now() + 90 * 864e5); return H4.filter(h => h.state === 'reserved' || h.state === 'locked').length === live && n0 >= 0; })() };
    step('CR8-L4 NO-EXPIRY (every hold has no expiry date · a sweep 90 days on keeps every live lock)', f4.noDate && f4.sweep0, f4);
    // v1.10.11: the UAT seed takes its SKUs from data/uat-sku.js (made from the Supply CSVs) — same codes · names · status · WH stock as the stock page
    const B = (global.Supply && Supply.App && Supply.App.base) || {}, U = typeof UAT_SKU !== 'undefined' ? UAT_SKU : { m: [], lots: [] }, sm = B.sku_master || [], whOf = L => L.reduce((o, [s, q]) => (o[s] = (o[s] || 0) + q, o), {});
    const whU = whOf(U.lots.map(l => [l[0], l[2]])), whB = whOf((B.stock_lot || []).filter(r => r.location === 'WH').map(r => [r.sku, +r.qty]));
    const f5 = { n: U.m.length === sm.length && U.m.length >= 100, same: sm.every((r, i) => U.m[i] && U.m[i][0] === r.sku && U.m[i][1] === r.name && U.m[i][8] === r.status), fiveDigit: U.m.every(r => /^\d{5}$/.test(r[0])),
      wh: Object.keys(whB).length === Object.keys(whU).length && Object.keys(whB).every(s => whB[s] === whU[s]), aliasIn: Object.values(SUP_SKU_ALIAS).every(s => U.m.some(r => r[0] === s)),
      integrated: global.supDataset() === 'integrated' && !db.uatSku && !db.seed46 && !(db.allocations || []).some(a => /^AL-(USK|S46)-/.test(String(a.id))) && !(db.nonsaleQuota || []).some(q => /^NQ-(USK|S46)-/.test(String(q.id))) && global.uskRun() === 0 };
    step('CR8-L5 UAT-SKU (the UAT seed SKUs = the Supply SKU master · same names / status / WH stock · 5-digit · never on the Integrated demo)', Object.values(f5).every(Boolean), f5);

    // v1.10.12: every stock tab has ≥5 SKUs · each row = name + SKU · brand, a status column and a Priority column · the Series filter narrows the list
    await login('planner'); if (global.Supply && Supply.ensureData) await Supply.ensureData();
    const stTabs = {}, lensRows = async (l, se) => { global.navigate(sqsTabOf(l)); Object.assign(SQS, { lens: l, q: '', st: '', se: se || '' }); global.render(); await wait(200);
      const tb = document.querySelector('.sqs-panel table'), rows = tb ? [...tb.tBodies[0].rows] : [], heads = tb ? [...tb.querySelectorAll('thead th')].map(tx) : [];
      const skus = new Set(rows.map(tr => (tx(tr.querySelector('td.sqs-sku .sq-sub')).match(/\b\d{5}\b/) || [])[0]).filter(Boolean));
      const wh = SQS_TAB.sqStock.includes(l);   // v1.10.15: สต็อกคลังสินค้า = a risk column, no Priority · the S&OP tabs keep Priority
      const full = rows.filter(tr => { const b = tx(tr.querySelector('td.sqs-sku b')); return b && !/^\d{5}$/.test(b) && tr.querySelector('td.sqs-stc .sqs-st') && tr.querySelector(wh ? 'td.stw-tags' : 'td.sqs-urc'); }).length;
      return { rows: rows.length, skus: skus.size, full, heads: heads.some(h => h.startsWith(t('sqsC_stS'))) && (wh ? heads.includes(t('stwC_risk')) && !heads.includes(t('sqsC_pri')) : heads.includes(t('sqsC_pri'))), names: rows.map(tr => tx(tr.querySelector('td.sqs-sku b'))) }; };
    for (const l of ['all', 'short', 'excess', 'late', 'clow', 'caged', 'expiry']) { const r = await lensRows(l); stTabs[l] = { skus: r.skus, rows: r.rows, ok: r.skus >= 5 && r.full === r.rows && r.heads }; }
    await lensRows('all'); const opt = [...document.querySelectorAll('#sqsSe option')].map(o => o.value).filter(Boolean), se0 = opt[0] || '';
    const base = await lensRows('all'), stSe = document.querySelector("#sqsSe"); stSe.value = se0; stSe.dispatchEvent(new Event('change', { bubbles: true })); await wait(250);
    const only = { rows: document.querySelector('.sqs-panel table').tBodies[0].rows.length, names: [...document.querySelectorAll('.sqs-panel table tbody td.sqs-sku b')].map(tx), kept: (document.querySelector('#sqsSe') || {}).value === se0 && SQS.se === se0 };
    const f6 = { tabs: Object.values(stTabs).every(x => x.ok), series: opt.length >= 10, filter: !!se0 && only.rows > 0 && only.rows <= base.rows && only.names.every(nm => q8Series(nm) === se0) && only.kept };
    SQS.se = ''; global.render();
    step('CR8-L6 STOCK-TABS (every stock tab ≥5 SKUs · each row: name + SKU · status + risk column (warehouse) / Priority (S&OP tabs) · Series filter)', f6.tabs && f6.series && f6.filter, Object.assign(f6, { stTabs, seOpts: opt.length, se0, seRows: only.rows }));

    // v1.10.13: every product name is unique (30 were copies of another SKU's name) · the file:// bundle has the same 5-digit list as data/sku_master.csv
    // · a demo saved before 1.10.13 gets the new name only where the saved name is still the old copy
    const nmU = a => new Set(a).size === a.length;
    let bun = global.SCM_BUNDLE; if (!bun) { try { const bt = await (await fetch('data/mock-bundle.js', { cache: 'no-cache' })).text(), b0 = bt.indexOf('window.SCM_BUNDLE = ') + 20; bun = JSON.parse(bt.slice(b0, bt.lastIndexOf('}') + 1)); } catch (e) { bun = null; } }
    const bunSm = bun && bun.sku_master ? Papa.parse(bun.sku_master.replace(/^\uFEFF/, ''), { header: true, skipEmptyLines: true }).data : [];
    const p71 = (db.productMaster || []).find(x => x.sku === '71005'), n71 = p71 && p71.name;
    const f7 = { supply: sm.length >= 100 && nmU(sm.map(r => r.name)), ops: (db.productMaster || []).length >= 100 && nmU(db.productMaster.map(p => p.name)),
      bundle: bunSm.length === sm.length && bunSm.every((r, i) => r.sku === sm[i].sku && r.name === sm[i].name),
      renamed: !!p71 && (() => { p71.name = USK_REN['71005']; const a = global.uskRename(), ok1 = a === 1 && p71.name === n71; p71.name = 'ชื่อที่ผู้ใช้ตั้งเอง'; const b = global.uskRename(), ok2 = b === 0 && p71.name === 'ชื่อที่ผู้ใช้ตั้งเอง'; p71.name = n71; return ok1 && ok2; })() };
    if (typeof opsSyncProducts === 'function') opsSyncProducts();
    step('CR8-L7 UNIQUE-NAMES (120 product names all differ · Supply list = Ops list = file:// bundle · a saved demo gets the new names, a typed name stays)', Object.values(f7).every(Boolean), Object.assign(f7, { n71, bundleRows: bunSm.length }));

    // v1.10.14: จัดการ Stock = 3 tabs (สต็อกคลังสินค้า · สต็อกฝากขาย Phase 2 · สต็อกรวม & Projection) · warehouse cards All SKUs · Stock-out Risk ·
    // Over Stock Risk · Near Expiry · ของเข้าล่าช้า = a tab of PO Supplier และ CN · an old queue id opens its tab · the menu count = the warehouse work only
    await login('planner'); const tabsOf = async v => { global.navigate(v); global.render(); await wait(250); return [...document.querySelectorAll('[data-hub-tab]')].map(b => b.dataset.hubTab); };
    const cardsOf = () => [...document.querySelectorAll('.sqs-lens')].map(b => b.dataset.sqsLens), h1 = () => tx(document.querySelector('.content .pagehead h1, .sup .pagehead h1, main h1'));
    const stk = await tabsOf('sqStock'), whCards = cardsOf(), whH1 = h1(), names = whCards.map(l => tx(document.querySelector(`.sqs-lens[data-sqs-lens="${l}"] .sqs-lt b`)));
    const consTabs = await tabsOf('sqsCons'), consCards = cardsOf(), consTag = !!document.querySelector('[data-hub-tab="sqsCons"] [data-ph2]') && !!document.querySelector('.sqs-ph2 [data-ph2]');
    const poTabs = await tabsOf('sqsLate'), lateCards = cardsOf();
    const old8 = {}; for (const [v, want] of [['sqLate', 'sqsLate'], ['sqConsLow', 'sqsCons'], ['sqShort', 'sqStock'], ['sqExpiry', 'sqStock']]) { global.navigate(v); global.render(); await wait(150); old8[v] = view === want && sqsTabOf(SQS.lens) === want && SQS.lens === SQS_OF[v]; }
    const badge8 = +((document.querySelector('aside nav button[data-view="sqStock"] .sq-badge') || {}).dataset || {}).sqBadge || 0;
    const f8 = { stockTabs: stk.join() === 'sqStock,sqsCons',   // v1.10.17: สต็อกรวม & Projection left จัดการ Stock
      title: whH1 === 'จัดการ Stock' && global.hubMenuOf('sqStock') === 'จัดการ Stock',
      whCards: whCards.join() === 'all,short,excess,expiry' && names.join('|') === 'All SKUs|Stock-out Risk|Over Stock Risk|Near Expiry',
      cons: consTabs.join() === stk.join() && consCards.join() === 'clow,caged' && consTag, late: poTabs.join() === 'supCalendar,sqsLate,returns' && lateCards.join() === 'late',
      oldIds: Object.values(old8).every(Boolean), badge: badge8 === global.sqsCount('sqStock').n && badge8 < global.sqsCount('sqStock').n + global.sqsCount('sqsCons').n + global.sqsCount('sqsLate').n };
    step('CR8-L8 STOCK-PAGE (จัดการ Stock: tabs คลังสินค้า · ฝากขาย Phase 2 · cards All SKUs · Stock-out Risk · Over Stock Risk · Near Expiry · ของเข้าล่าช้า on PO Supplier และ CN · old ids)', Object.values(f8).every(Boolean), Object.assign(f8, { stk, whCards, names, consCards, poTabs, old8, badge8 }));

    // v1.10.15: สต็อกคลังสินค้า = warehouse stock only · as-of line on every stock tab · same columns in every card (no consignment · total · inbound PO ·
    // Proj · Priority · recommendation) · ⓘ on every card + Run Rate + DOC · 3 definitions a planner changes (logged) · the drawer has no Phase 2 parts
    await login('planner'); global.navigate('sqStock'); Object.assign(SQS, { lens: 'all', q: '', st: '', se: '' }); global.render(); await wait(250);
    const X9 = sqCtx(), R9 = X9.M.rows, asTxt = actDate(X9.as);
    const cnt9 = d => ({ short: R9.filter(r => (r.rrTot || 0) > 0 && r.skuStatus !== 'Discontinue' && Math.max(0, r.wh || 0) / r.rrTot < d.out).length,
      excess: R9.filter(r => (r.skuStatus || 'Active') !== 'NPD' && (r.wh || 0) > 0 && ((r.rrTot || 0) > 0 ? r.wh / r.rrTot > d.over : true)).length,
      expiry: R9.filter(r => (r.lots || []).some(l => l.j < 0 && l.qty > 0 && l.exp != null && l.mfg != null && l.exp > l.mfg && (l.exp - X9.as) / (l.exp - l.mfg) * 100 < d.exp)).length });
    const cardN = l => +(tx(document.querySelector(`.sqs-lens[data-sqs-lens="${l}"] .sqs-ln strong`)).replace(/[^\d]/g, '')), want0 = cnt9({ out: 30, over: 180, exp: 50 });
    const asOf9 = {}; for (const v of ['sqStock', 'sqsCons', 'sqsLate']) { global.navigate(v); global.render(); await wait(200); asOf9[v] = tx(document.querySelector('.stw-asof')).includes(asTxt); }
    global.navigate('sqStock'); const heads9 = {}, sub9 = new Set(); let drop9 = true;
    for (const l of ['all', 'short', 'excess', 'expiry']) { SQS.lens = l; global.render(); await wait(200); const H = [...document.querySelectorAll('.stw-table thead th')].map(tx); heads9[l] = H.length;
      drop9 = drop9 && H[0] === t('sqsC_sku') && H[2] === t('stwC_risk') && H[3].startsWith(t('stwC_wh')) && H.some(h => h.startsWith(t('sqsC_rr'))) && H.some(h => h.startsWith(t('stwC_doc')))
        && ![t('sqsC_cons'), t('sqsC_tot'), t('sqsC_po'), t('sqsC_pri'), t('sqsC_act')].some(k => H.includes(k)) && !H.some(h => /^Proj/.test(h));
      sub9.add(tx(document.querySelector('.pagehead .heading .muted'))); }
    SQS.lens = 'short'; global.render(); await wait(200);
    const pop9 = async sel => { const b = document.querySelector(sel); if (!b) return false; b.click(); await wait(80); const p = document.getElementById('stwPop'), ok = !!p && tx(p).length > 30; document.body.click(); await wait(60); return ok && !document.getElementById('stwPop'); };
    const info9 = { cards: document.querySelectorAll('.sqs-lw [data-stw-i]').length === 4, card: await pop9('.sqs-lw [data-stw-i="lens:short"]'), rr: await pop9('th [data-stw-i="rr"]'), doc: await pop9('th [data-stw-i="doc"]') };
    const defsOk = ['short', 'excess', 'expiry'].every(l => cardN(l) === want0[l]);
    const ed = document.querySelector('[data-stw-edit]'); let edit9 = false, log9 = false, want45 = null;
    if (ed) { ed.click(); await wait(150); const f = document.querySelector('#stwDefForm'); f.out.value = 45; f.querySelector('[type=submit]').click(); await wait(300);
      want45 = cnt9({ out: 45, over: 180, exp: 50 }); edit9 = !!db.stockDef && db.stockDef.out === 45 && cardN('short') === want45.short && tx(document.querySelector('.stw-head')).includes('45');
      log9 = (db.logs[0] || {}).event === 'stock.definitions' && (db.logs[0].after || {}).out === 45; db.stockDef = null; global.render(); await wait(150); }
    document.querySelector('.stw-table tbody tr[data-sqs-row]').click(); await wait(300);
    const dw9 = document.querySelector('#cr6Drawer .stw-dw'), dwT = tx(dw9);
    const drawer9 = !!dw9 && !!dw9.querySelector('.sqs-dk') && dwT.includes(t('stdLotsT')) && !/Proj \dM/.test(dwT) && !dwT.includes(t('sqsWhere'));   // v1.10.17: + projection · movement · จัดการ Stock (L11)
    if (typeof cr6DwClose === 'function') cr6DwClose();
    await login('warehouse'); global.navigate('sqStock'); global.render(); await wait(200); const whNoEdit = !document.querySelector('[data-stw-edit]') && cardsOf().join() === 'expiry';
    await login('planner');
    const f9 = { asOf: Object.values(asOf9).every(Boolean), columns: drop9, subtitle: sub9.size === 1, info: Object.values(info9).every(Boolean), defs: defsOk, edit: edit9 && log9, drawer: drawer9, rights: whNoEdit };
    step('CR8-L9 WAREHOUSE-TAB (as-of on every stock tab · warehouse-only columns · ⓘ cards + Run Rate + DOC · definitions 30 / 180 / 50% match the data · planner edits → counts + log · drawer: warehouse figures, no consignment table)', Object.values(f9).every(Boolean), Object.assign(f9, { asOf9, heads9, info9, want0, want45, cards: { short: cardN('short') } }));

    // v1.10.16: orders list — Stage · ชำระ · จัดส่ง · เลขที่เอกสาร in their own columns (the combined column is gone) · the new stage names on every page ·
    // the column chooser (saved per account · reset) · a tracking no. opens the tracking drawer · samples in every stage and every Shipping tab
    await login('admin'); global.navigate('orders'); global.render(); await wait(250);
    const W10 = ['รับออเดอร์', 'รอตรวจ', 'ยืนยันแล้ว', 'รอจัดส่ง', 'ส่งแล้ว', 'ส่งสำเร็จ'], H10 = () => [...document.querySelectorAll('table.ol-table thead th')].map(e => tx(e).replace(/[↕↑↓]/g, '').trim());
    const tab10 = k => tx(document.querySelector(`[data-cr4-tab="${k}"]`)).replace(/\s*[\d,]+$/, '');
    const names10 = W10.every((w, i) => t('st_s' + (i + 1)) === w && t('hmF_s' + (i + 1)) === w && tab10('s' + (i + 1)) === w) && tab10('all') === 'ทั้งหมด' && t('shipT_ship') === 'ส่งแล้ว' && t('shipT_done') === 'ส่งสำเร็จ' && t('shipT_pick') === 'รอจัดสินค้า';
    // v1.10.20: เลขที่เอกสาร right after เลข Order · ชำระ and ยอดรวมสุทธิ off by default · no sample tag / ถึงคิวคุณ / sample step in the Stage cell
    const h10 = H10(), cols10 = [t('olC_stage'), t('olC_ship'), t('trDocNo'), t('trOrderSys'), t('ordNext')].every(k => h10.includes(k)) && !h10.includes(t('ordState')) && !h10.includes(t('olC_pay')) && !h10.includes(t('orderTotal')) && h10.indexOf(t('trDocNo')) === h10.indexOf(t('trOrderSys')) + 1 && h10.indexOf(t('olC_stage')) < h10.indexOf(t('olC_ship'));
    const bx = document.querySelector('[data-ol-col="pay"]'); let pick10 = false, reset10 = false;
    if (bx) { bx.checked = true; bx.dispatchEvent(new Event('change', { bubbles: true })); await wait(200);
      pick10 = H10().includes(t('olC_pay')) && global.olCols().includes('pay') && !!document.querySelector('[data-ol-menu]').open && (c5Store.get('olCols.' + fuKey(), []) || []).includes('pay');
      await login('planner'); global.navigate('orders'); global.render(); await wait(200); const other = !H10().includes(t('olC_pay'));   // another account keeps its own choice
      await login('admin'); global.navigate('orders'); global.render(); await wait(200); pick10 = pick10 && other && H10().includes(t('olC_pay'));
      const m = document.querySelector('[data-ol-menu]'); m.open = true; await click('[data-ol-cols-reset]', 200); reset10 = !H10().includes(t('olC_pay')) && global.olCols().join() === global.olDefault().join(); }
    const b10 = global.smpBuild(), S10 = global.smpOrders(), st10 = new Set(S10.map(o => global.cr7Stage(o)));
    const smp10 = { built: !!(b10 && b10.ok), stages: [1, 2, 3, 4, 5, 6].every(s => st10.has(s)), ship: ['issue', 'pick', 'book', 'ship', 'done'].every(k => S10.some(o => global.shipStage(o) && global.shipIn(o, k))), mark: S10.length > 0 && S10.every(o => o.smpV === 11016), counts: Object.entries(OL20_T).every(([k, v]) => ol20Counts()[k] === v) };
    global.navigate('orders'); global.render(); await wait(200);
    const cnt10 = Object.fromEntries([...document.querySelectorAll('[data-cr4-tab]')].map(b => [b.dataset.cr4Tab, num(b.querySelector('b'))]));
    smp10.tabs = ['s2', 's3', 's4', 's5', 's6', 'closed'].every(k => cnt10[k] === 10) && cnt10.s1 === 26;
    smp10.clean = !document.querySelector('table.ol-table .smv-tag') && ![...document.querySelectorAll('table.ol-table td.ol-stage')].some(td => td.querySelector('[data-jn-who],[data-smp-next]'));
    global.navigate('orders'); global.render(); await wait(200); await click('[data-cr4-tab="s5"]', 250);
    const tk = document.querySelector('[data-ol-track]'), tkId = tk && tk.dataset.olTrack, tkNo = tx(tk); let track10 = false;
    if (tk) { tk.click(); await wait(300); const dw = document.getElementById('cr6Drawer'), o = db.orders.find(x => x.id === tkId);
      track10 = !!dw && !dw.hidden && dw.dataset.key === 'ship:' + tkId && !!o && tkNo === ((o.shippop && o.shippop.no) || o.tracking) && tx(tk.closest('td').querySelector('[data-ol-ship]')) === t('olSh_ship'); if (typeof cr6DwClose === 'function') cr6DwClose(); }
    global.smpClear(); global.persist(); global.render(); await wait(150);
    const f10 = { names: names10, columns: cols10, pick: pick10, reset: reset10, samples: Object.values(smp10).every(Boolean), track: track10 };
    step('CR8-L10 ORDER-LIST (Stage · ชำระ · จัดส่ง · เลขที่เอกสาร columns · stage names รับออเดอร์ … ส่งสำเร็จ · column chooser per account + reset · tracking no. → drawer · samples in every stage + Shipping tab)', Object.values(f10).every(Boolean), Object.assign(f10, { h10, smp10, n: S10.length, tkId, cnt10 }));

    // v1.10.17: จัดการ Stock = 2 tabs (สต็อกรวม & Projection stays a Planner analysis page only) · warehouse table: group under the status + group filter +
    // trend · the warehouse drawer: Projection of the warehouse · Insight Movement · จัดการ Stock (proposal · open work + buttons · Quota) · lots ·
    // สต็อกฝากขาย: partner filter (list + name click · cards follow) · drawer Movement at the partner · a work item's stock link opens the warehouse drawer
    {   // own block: the names below are used earlier in this function
    await login('planner'); global.navigate('sqStock'); Object.assign(SQS, { lens: 'all', q: '', st: '', se: '', grp: '', acc: '', more: {} }); global.render(); await wait(250);
    const X11 = sqCtx(), R11 = global.stwModel(X11), tabs11 = [...document.querySelectorAll('[data-hub-tab]')].map(b => b.dataset.hubTab);
    const menu11 = !document.querySelector('aside nav button[data-view="supStock"]');
    global.navigate('supStock'); global.render(); await wait(400); const sup11 = view === 'supStock' && hubTabsOf('supStock').length === 0 && !document.querySelector('[data-hub-tab]') && ptTitle('supStock') === 'สต็อกรวม & Projection';
    global.navigate('sqStock'); global.render(); await wait(250);
    const H11 = [...document.querySelectorAll('.stw-table thead th')].map(tx), rows11 = [...document.querySelectorAll('.stw-table tbody tr[data-sqs-row]')].map(tr => X11.row.get(tr.dataset.sqsRow));
    const grp11 = H11[1].includes(t('stdGrpSub')) && document.querySelectorAll('.stw-table tbody .std-grp').length === rows11.filter(r => r.cls && r.cls.group).length && document.querySelectorAll('.stw-table tbody .std-tr').length > 0;
    const gs = document.querySelector('#sqsGrp'); let gf11 = false;
    if (gs) { gs.value = 'A'; gs.dispatchEvent(new Event('change', { bubbles: true })); await wait(250); const shown = [...document.querySelectorAll('.stw-table tbody tr[data-sqs-row]')].map(tr => X11.row.get(tr.dataset.sqsRow));
      const nA = R11.filter(x => Pages.grpMatch(x.r, 'A')).length, foot = num(document.querySelector('.stw-table tfoot td'));
      gf11 = shown.length > 0 && shown.every(r => Pages.grpMatch(r, 'A')) && foot === nA && nA < R11.length; const g2 = document.querySelector('#sqsGrp'); g2.value = ''; g2.dispatchEvent(new Event('change', { bubbles: true })); await wait(200); }
    const x11 = R11.find(z => z.f.out && z.wh > 0 && stdOpenPos(X11, z.sku).length) || R11.find(z => z.f.out && z.wh > 0) || R11[0];
    global.sqsSkuDrawer(x11.sku); await wait(500);
    const pw11 = Math.round(document.querySelector('#cr6Drawer .cr6-dw-panel').getBoundingClientRect().width), want11 = Math.round(Math.min(Math.max(innerWidth * .6, 720), innerWidth));   // v1.10.18: 60% of the page
    const dw11 = document.querySelector('#cr6Drawer .std-dw'), cp = Charts.reg.get('stdProj'), cm = Charts.reg.get('stdMove'), P11 = global.stdProjWeeks(X11, x11), i0 = P11.findIndex(w => w.k === 0);
    const k3 = P11.find(w => w.k === 3), np = stdOpenPos(X11, x11.sku)[0];
    const proj11 = !!cp && cp.data.labels.length === P11.length && cp.data.datasets[0].data[i0] === Math.max(0, x11.wh) && (!k3 || Math.abs(cp.data.datasets[0].data[P11.indexOf(k3)] - Math.max(0, x11.r._p.whA[20])) < 0.5)
      && P11.filter(w => w.k < 0).every(w => Math.abs(w.wh - Math.max(0, Calc.stockAt(X11.DB, x11.r.i, w.dn).wh)) < 0.5);
    const move11 = !!cm && cm.data.labels.length === 13 && tx(dw11.querySelector('[data-std-i="po"]')).includes(np ? np.no : t('stdI_nextNone')) && !!dw11.querySelector('.std-meth .fc-tbl');
    const W11 = global.stdWorkOf(x11.sku), can11 = W11.filter(([, a]) => sopCanWork(a)).length, rec11 = tx(dw11.querySelector('.std-rec')).includes(n(Math.round(x11.r.rop)));
    const mg11 = rec11 && dw11.querySelectorAll('.std-work li').length === W11.length && dw11.querySelectorAll('.std-work [data-sq-do]').length === can11 && !!dw11.querySelector('.sqq')
      && [...dw11.querySelectorAll('[data-std-sec]')].map(e => e.dataset.stdSec).join() === 'proj,move,mg,lots';
    let act11 = true; const doB = dw11.querySelector('.std-work [data-sq-do]');
    if (doB) { const id = doB.dataset.sqDo; doB.click(); await wait(400); const w = document.getElementById('cr6Drawer'); act11 = (sopActs().find(a => a.id === id) || {}).status === 'done' && !w.hidden && w.dataset.key === 'sqs:' + x11.sku && !w.querySelector(`.std-work [data-std-work="${id}"]`); }
    if (typeof cr6DwClose === 'function') cr6DwClose();
    global.navigate('sqsCons'); Object.assign(SQS, { acc: '', q: '', more: {} }); global.render(); await wait(250);
    const opt = [...((document.querySelector('#sqsAcc') || {}).options || [])].filter(o => o.value), acc = opt[0] && opt[0].value; let pf11 = false, nm11 = false, cd11 = false;
    if (acc) { const s1 = document.querySelector('#sqsAcc'); s1.value = acc; s1.dispatchEvent(new Event('change', { bubbles: true })); await wait(250);
      const ids = [...document.querySelectorAll('tr[data-sq-row]')].map(tr => sopActs().find(a => a.id === tr.dataset.sqRow)), openN = v => sqRows(v).filter(SQ_OPEN).filter(a => a.acc === acc).length;
      pf11 = ids.length > 0 && ids.every(a => a.acc === acc) && num(document.querySelector('.sqs-lens[data-sqs-lens="clow"] .sqs-ln strong')) === openN('sqConsLow') && num(document.querySelector('.sqs-lens[data-sqs-lens="caged"] .sqs-ln strong')) === openN('sqConsAged');
      const td = document.querySelector('tr[data-sq-row] td:nth-child(2)'), a1 = sopActs().find(a => a.id === td.closest('tr').dataset.sqRow); td.click(); await wait(500);
      const sec = document.querySelector('#cr6Drawer .skc-sec'), j = sqsAcc(X11, a1.acc), r1 = X11.row.get(a1.sku), cc = Charts.reg.get('skcMove');
      cd11 = !!sec && sec.querySelectorAll('.skc-dk > div').length === 5 && num(sec.querySelector('.skc-dk > div b')) === Math.round(Math.max(0, r1.cons[j])) && !!cc && cc.data.labels.length === 21;
      if (typeof cr6DwClose === 'function') cr6DwClose(); await click('[data-skc-clear]', 250);
      const b = document.querySelector('td.sqs-acc b.skc-pick'), a2 = b && sopActs().find(a => a.id === b.closest('tr').dataset.sqRow); if (b) { b.click(); await wait(250); }
      const on = !!a2 && SQS.acc === a2.acc && [...document.querySelectorAll('tr[data-sq-row]')].every(tr => sopActs().find(a => a.id === tr.dataset.sqRow).acc === a2.acc), dwShut = document.getElementById('cr6Drawer').hidden;
      const b2 = document.querySelector('td.sqs-acc b.skc-pick'); if (b2) { b2.click(); await wait(250); } nm11 = on && dwShut && SQS.acc === ''; }
    const it = sqRows('sqShort').find(a => a.sku && SQ_OPEN(a)); let ln11 = !it;
    if (it) { global.sqDrawer(it.id); await wait(250); const g = document.querySelector(`#cr6Drawer [data-sq-go="sqStock"][data-sq-sku="${it.sku}"]`);
      if (g) { g.click(); await wait(400); const w = document.getElementById('cr6Drawer'); ln11 = view === 'sqStock' && !w.hidden && w.dataset.key === 'sqs:' + it.sku && !!w.querySelector('.std-dw'); }
      if (typeof cr6DwClose === 'function') cr6DwClose(); }
    const f11 = { wide: Math.abs(pw11 - want11) <= 2, tabs: tabs11.join() === 'sqStock,sqsCons' && menu11 && sup11, group: grp11 && gf11, projection: proj11, movement: move11, manage: mg11, act: act11, partner: pf11, partnerName: nm11, consDrawer: cd11, link: ln11 };
    step('CR8-L11 STOCK-DRAWER (drawer 60% of the page · 2 tabs · สต็อกรวม = analysis page · group + filter + trend · warehouse drawer: projection = model · movement · proposal · work buttons refresh · Quota · lots · partner filter + name click · Movement at the partner · work link → warehouse drawer)', Object.values(f11).every(Boolean), Object.assign(f11, { pw11, want11, tabs11, x: x11.sku, work: W11.length, can11, acc }));
    }

    // CR8-10 · console
    const errs = S.errors.slice(before);
    step('CR8-10 CONSOLE (0 errors)', errs.length === 0, errs.slice(0, 5));
    return res;
  }

  /* v1.11.19 · suite q19-1440: Quota page — pool cells "คงเหลือ จาก ตั้งต้น" · no "หรือเร่ง PO" · header / total row / product column frozen in the table box */
  async function q19() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;
    for (const [role, user] of [['planner'], ['root']]) {
      await login(role, user); await ready(); await page('ov'); await wait(300);
      const th = [...document.querySelectorAll('[data-q8-table] thead th')].map(tx).join('|'), box = document.querySelector('.q8-frz'), f = { role };
      f.cols = ['Quota ตามกอง', 'คงเหลือ จาก ตั้งต้น', 'MT', 'TT', 'ECOM', 'ตั้งต้นรวม', 'ใช้ไป', 'คงเหลือ', 'เทียบ Stock'].filter(c => !th.includes(c));
      const cells = [...document.querySelectorAll('[data-q8-table] tbody tr.q8-r td.num[data-q8-c]')].filter(td => q8Cols().includes(td.dataset.q8C)).map(tx);
      f.cells = cells.length; f.sample = cells.filter(x => x !== '—').slice(0, 3); f.bad = Q8_FC ? [] : cells.filter(x => !/^-?[\d,]+ จาก [\d,]+$/.test(x) && x !== '—').slice(0, 5);
      f.foot = [...document.querySelectorAll('[data-q8-table] tfoot td.num')].map(tx).slice(1, 3);
      f.left = (() => { const k = q8M.rows.find(r => r.c.MT && r.c.MT.q > 0); if (!k) return null; const td = document.querySelector(`tr[data-q8-sku="${k.sku}"] td[data-q8-c="MT"]`); return { want: k.c.MT.free + ' จาก ' + k.c.MT.q, got: tx(td).replace(/,/g, '') }; })();
      f.po = /หรือเร่ง PO|or expedite the PO/.test(document.querySelector('#page').textContent);
      f.ck = !!document.querySelector('[data-q8-table] thead th.q8-ck');
      if (box) { box.scrollIntoView({ block: 'start' }); box.scrollTop = 600; box.scrollLeft = 300; await wait(250);
        const b = box.getBoundingClientRect(), h = box.querySelector('thead').getBoundingClientRect(), ft = box.querySelector('tfoot').getBoundingClientRect(), w = box.querySelector('tbody td.q8-w').getBoundingClientRect(), pr = box.querySelector('thead th.q8-prod').getBoundingClientRect();
        f.head = Math.round(h.top - b.top); f.footGap = Math.round(b.bottom - ft.bottom - (box.offsetHeight - box.clientHeight)); f.prod = Math.round(w.left - b.left); f.prodTh = Math.round(pr.left - b.left); f.sc = [box.scrollTop, box.scrollLeft];
        box.scrollTop = 0; box.scrollLeft = 0; window.scrollTo(0, 0); }
      step(`Q19-${role === 'root' ? 2 : 1} QUOTA-LEFT (${role} · คงเหลือ จาก ตั้งต้น · ไม่มี หรือเร่ง PO · หัวตาราง / แถวรวม / คอลัมน์สินค้า ค้างเมื่อเลื่อน)`,
        !!box && !f.cols.length && f.cells > 0 && !f.bad.length && f.left && f.left.got === f.left.want && f.foot.every(x => / จาก /.test(x)) && !f.po
        && Math.abs(f.head) <= 2 && Math.abs(f.footGap) <= 3 && f.sc[0] > 0 && f.sc[1] > 0 && Math.abs(f.prod - f.prodTh) <= 2 && f.prod <= (f.ck ? 40 : 2), f);
    }
    const errs = S.errors.slice(before); step('Q19-3 NO-ERRORS (console)', !errs.length, { errs });
    return res;
  }

  Object.assign(S, { cr08, q19 });
  global.SupUAT_CR08 = true;
})(window);
