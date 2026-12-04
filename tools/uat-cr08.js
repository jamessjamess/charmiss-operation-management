/* tools/uat-cr08.js — CR-08 T0 suite (v1.10.1 · Quota page + allocation set). Loaded by tools/uat-run.js after tools/uat-cr07.js; adds SupUAT.cr08().
   Starts from the fixture; 10 checks: tabs / columns · ไม่พอขาย card · ว่าง formula · set from the proposal · minimum + keep the total ·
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
    const cols = ['Actual Balance', 'คาดทั้ง', 'ขายแล้ว', 'MT', 'TT', 'ECOM', 'Marcom', 'รวม', 'จอง', 'ล็อก', 'ว่าง', 'ควรทำ', 'จัดการ'].every(c => th.includes(c));
    const noCard = !/ตรวจ Quota กับ Actual WMS/.test(document.querySelector('#page').textContent) && !document.querySelector('#page .work-family-tabs');
    step('CR8-1 TABS-COLUMNS (ภาพรวม · คำขอและการโยก · รอบจัดสรร · Quota ไม่ขาย · columns · no WMS card)', tabs.join(',') === 'ov,req,cyc,ns' && cols && noCard, { tabs, cols, noCard });

    // CR8-2 · the ไม่พอขาย card filters the table: rows = card number · the definition box follows
    const defA = (document.querySelector('[data-q8-def]') || {}).dataset || {}; await click('[data-q8="kpi"][data-x="short"]');
    const card = num(document.querySelector('[data-q8-kpi="short"]')), rowsN = document.querySelectorAll('tr[data-q8-sku]').length, defB = (document.querySelector('[data-q8-def]') || {}).dataset || {};
    step('CR8-2 SHORT-CARD (rows = card · definition box changes)', card > 0 && rowsN === card && defA.q8Def === 'all' && defB.q8Def === 'short' && /ไม่พอขาย/.test(tx(document.querySelector('[data-q8-def]'))), { card, rowsN, def: [defA.q8Def, defB.q8Def] });

    // CR8-3 · ว่าง = Quota − จอง − ล็อก − ใช้แล้ว (3 random SKUs, read from the table)
    await click('[data-q8="f"][data-x="all"]'); Q8.gb = 'none'; global.render(); await wait(120);
    const trs = [...document.querySelectorAll('tr[data-q8-sku]')], pick = [0, Math.floor(trs.length / 2), trs.length - 1].map(i => trs[i]).filter(Boolean);
    const f3 = pick.map(r => { const c = k => num(r.querySelector(`[data-q8-c="${k}"]`)); return { sku: r.dataset.q8Sku, q: c('q'), r: c('r'), l: c('l'), u: Number(r.querySelector('[data-q8-c="u"]').textContent), free: c('free') }; });
    step('CR8-3 FREE-FORMULA (ว่าง = Q − จอง − ล็อก − ใช้ · 3 SKUs)', f3.length === 3 && f3.every(x => x.free === x.q - x.r - x.l - x.u), f3);

    // CR8-4 · set from the system proposal: SKUs = short SKUs · every same-total row keeps its sum
    await page('req'); await click('[data-q8="suggest"]', 250);
    let M = global.q8Model(), b = global.q8Draft(); const shortN = M.rows.filter(k => k.short && q8Cs(k).length).length;
    const os = b ? b.ids.map(s => global.q8Info(b, s, M)).filter(Boolean) : [];
    step('CR8-4 SET-PROPOSAL (SKUs = short · same-total rows keep the sum)', !!b && b.ids.length === shortN && shortN > 0 && os.filter(o => !o.pool).every(o => o.tot === o.base) && !!document.querySelector('[data-q8-settable]'),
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
    step('CR8-9 OLD-TABS (gap → ภาพรวม + ไม่พอขาย · batch → คำขอและการโยก)', gap.view === 'allocation' && gap.tab === 'ov' && gap.f === 'short' && ba.view === 'allocation' && ba.tab === 'req' && gap2.tab === 'ov' && gap2.f === 'short', { gap, ba, gap2 });

    // CR8-10 · console
    const errs = S.errors.slice(before);
    step('CR8-10 CONSOLE (0 errors)', errs.length === 0, errs.slice(0, 5));
    return res;
  }

  Object.assign(S, { cr08 });
  global.SupUAT_CR08 = true;
})(window);
