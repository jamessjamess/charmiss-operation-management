/* tools/uat-stk19.js — T0 suite of v1.10.19 (CR จัดการ Stock ↔ Concept R3 + Side panel เรียงตามงาน). Loaded by tools/uat-run.js after tools/uat-cr08.js; adds SupUAT.stk19().
   Starts from the Integrated fixture · 1440 · the 8 checks of the CR + smoke (open / close the panel on 3 SKUs · no console error). SKU 94002 when the fixture has the case, else the first SKU that has it. */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const login = (r, u) => S.login(r, u), tx = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  async function ready() { for (let k = 0; k < 80 && !(typeof global.supReady !== 'function' || global.supReady()); k++) await wait(100); }
  async function lens(l) { global.navigate('sqStock'); Object.assign(SQS, { lens: l, q: '', st: '', se: '', grp: '', more: {} }); global.render(); await wait(250); }
  const body = () => document.querySelector('#cr6Drawer .cr6-dw-body');
  const close = async () => { if (typeof cr6DwClose === 'function') cr6DwClose(); await wait(80); };
  /** where a section sits against the bottom of the sticky head (px) · which chip is lit */
  const at = sec => { const b = body(), top = b && b.querySelector('.stk-top'), s = b && b.querySelector(`[data-std-sec="${sec}"]`); return top && s ? { d: Math.round(s.getBoundingClientRect().top - top.getBoundingClientRect().bottom), on: (top.querySelector('.std-nav [data-std-go].on') || {}).dataset?.stdGo } : null; };
  const pref = (list, f) => list.find(x => x.sku === '94002' && f(x)) || list.find(f);

  async function stk19() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;
    await login('planner'); await ready(); await lens('all');
    const X = sqCtx(), R = stwModel(X), rnd = stkRound();

    // STK19-1 · คลัง + พร้อมขาย · Quota <รอบ> = ว่าง + ล็อก · ใช้แล้ว / อนุมัติ (q8Model numbers)
    const H = [...document.querySelectorAll('.stw-table thead th')].map(tx), rows = [...document.querySelectorAll('.stw-table tbody tr[data-sqs-row]')];
    const whH = H.find(h => h.startsWith(t('stwC_wh'))) || '', qH = H.find(h => h.startsWith('Quota')) || '';
    const qRows = rows.filter(tr => tr.querySelector('td.sqq-c[data-stk-q]')).slice(0, 8), qOk = qRows.length > 0 && qRows.every(tr => { const k = sqqK(tr.dataset.sqsRow), td = tr.querySelector('td.sqq-c');
      return k && +td.dataset.stkQ === k.fo && tx(td).includes(tp('stkQ_line', { l: n(k.r + k.l), u: n(k.u), q: n(k.q) })); });
    const f1 = { ready: whH.includes(t('stkReady')) && rows.length > 0 && rows.every(tr => tr.querySelector('.stk-ready')), head: qH.startsWith(tp('stkQ_col', { r: rnd })) && qH.includes(t('stkQ_sub')), cells: qOk };
    step('STK19-1 TABLE (คลัง + พร้อมขาย · Quota <รอบ>: ว่าง + ล็อก · ใช้แล้ว / อนุมัติ)', Object.values(f1).every(Boolean), Object.assign(f1, { qH, n: qRows.length }));

    // STK19-2 · Stock-out: no PO / longest gap first · PO before stock-out at the end (still in the card)
    await lens('short'); const outs = R.filter(x => x.f.out), P = x => stkPo(x, X), exp = outs.slice().sort(stkShortSort(X, x => x.doc == null ? 1e12 : isFinite(x.doc) ? x.doc : 1e11));
    const shown = [...document.querySelectorAll('.stw-table tbody tr[data-sqs-row]')].map(tr => tr.dataset.sqsRow), ranks = exp.map(x => P(x).rank);
    const mono = ranks.every((r, i) => i === 0 || ranks[i - 1] <= r) && exp.every((x, i) => i === 0 || P(exp[i - 1]).rank !== P(x).rank || P(x).rank !== 1 || P(exp[i - 1]).gap >= P(x).gap);
    const okN = exp.filter(x => P(x).rank === 2).length, lastTxt = tx(document.querySelector(`.stw-table tr[data-sqs-row="${exp[exp.length - 1] && exp[exp.length - 1].sku}"] .stk-po`));
    const f2 = { order: shown.length > 0 && shown.every((s, i) => s === exp[i].sku), mono, first: ranks[0] === Math.min(...ranks), okAtEnd: okN > 0 && ranks.slice(-okN).every(r => r === 2) && (shown.length < exp.length || lastTxt === t('stkPoOk')), count: outs.length === exp.length };
    step('STK19-2 STOCKOUT-PO (ไม่มี PO / ขาดช่วงมากสุด ก่อน · PO เข้าก่อนหมด ✓ ท้าย)', Object.values(f2).every(Boolean), Object.assign(f2, { n: outs.length, okN, first: exp[0] && tx(document.querySelector(`.stw-table tr[data-sqs-row="${exp[0].sku}"] .stk-po`)) }));

    // STK19-3 · ยังไม่ตั้ง Quota + Run Rate > 0 → ตั้ง Quota → the panel at Quota
    await lens('all'); let f3 = { button: false }, s3 = null;
    let want = R.filter(x => { const k = sqqK(x.sku); return x.rr > 0 && (!k || k.noq || (!k.q && !(k.r + k.l + k.u))); }).map(x => x.sku), qm0 = null;
    if (!want.length) {   // the fixture sets a Quota on every selling SKU — this check makes one selling SKU "no Quota yet" for its own run (the model only; restored below)
      const one = R.find(x => x.rr > 0 && sqqK(x.sku)); if (one) { qm0 = q8Model; want = [one.sku]; q8Model = function () { const M = qm0.apply(this, arguments), k = M && M.by.get(one.sku); if (k) k.noq = true; return M; }; global.render(); await wait(150); } }
    if (want.length) { SQS.q = want[0]; global.render(); await wait(200); const b = document.querySelector(`[data-stk-setq="${want[0]}"]`); s3 = want[0];
      if (b) { b.click(); await wait(500); const a = at('quota'), w = document.getElementById('cr6Drawer'); f3 = { button: true, open: !w.hidden && w.dataset.key === 'sqs:' + s3, atQuota: !!a && Math.abs(a.d) <= 14 && a.on === 'quota' }; } await close(); SQS.q = ''; if (qm0) q8Model = qm0; global.render(); }
    step('STK19-3 SET-QUOTA (ตั้ง Quota → Panel เปิดที่ Section Quota)', Object.values(f3).every(Boolean), Object.assign(f3, { sku: s3, made: !!qm0 }));

    // STK19-4 · the data date 3 days before the load date → the yellow bar (1 day → none)
    const A = Supply.App, fm0 = A.feedMeta, la0 = A.loadedAt, setLoad = d => { A.feedMeta = Object.assign({}, fm0 || {}, { cut: new Date((X.as + d) * 864e5 + 3 * 36e5).toISOString() }); };
    setLoad(3); global.render(); await wait(150); const bar3 = document.querySelector('[data-stk-stale]'); setLoad(1); global.render(); await wait(150); const bar1 = document.querySelector('[data-stk-stale]');
    A.feedMeta = fm0; A.loadedAt = la0; global.render(); await wait(100);
    step('STK19-4 STALE-BAR (ข้อมูลเก่ากว่าวันโหลด 3 วัน → แถบเหลือง · 1 วัน → ไม่มี)', !!bar3 && +bar3.dataset.stkStale === 3 && !bar1, { bar3: tx(bar3) });

    // STK19-5 · from the Near Expiry card → the panel sits at Lot · 6 numbers + ควรทำ in the head
    await lens('expiry'); const ex = pref(R, x => x.f.exp), tr5 = ex && document.querySelector(`.stw-table tr[data-sqs-row="${ex.sku}"]`) || document.querySelector('.stw-table tbody tr[data-sqs-row]'); let f5 = { row: !!tr5 };
    if (tr5) { tr5.click(); await wait(500); const b = body(), a = at('lots'); f5 = { row: true, atLots: !!a && Math.abs(a.d) <= 14 && a.on === 'lots', six: b.querySelectorAll('.stk-top .stk-dk6 > div').length === 6, todo: tx(b.querySelector('[data-stk-todo]')).length > t('stkTodo').length + 2,
      po: tx(b.querySelectorAll('.stk-top .stk-dk6 > div')[5]).startsWith(t('stkNextPo')), order: [...b.querySelectorAll('[data-std-sec]')].map(s => s.dataset.stdSec).join().replace(',quota', '') === 'work,stock,lots,move,s360' }; await close(); }
    step('STK19-5 PANEL-HEAD (จาก Near Expiry → Lot · หัว 6 ช่อง + ควรทำ · ลำดับ งาน → Quota → Stock & PO → Lot → Movement → SKU 360)', Object.values(f5).every(Boolean), Object.assign(f5, { sku: tr5 && tr5.dataset.sqsRow }));

    // STK19-6 · consignment ฝากขายค้างนาน: one card per SKU + partner with its reasons · no "CN"
    const dup = sku => { const m = new Map(); stdWorkOf(sku).forEach(([v, a]) => { if (v === 'sqConsAged') { const k = a.acc || ''; m.set(k, (m.get(k) || 0) + 1); } }); return [...m.values()].some(c => c > 1); };
    const s6 = (R.find(x => x.sku === '94002' && dup('94002')) || R.find(x => dup(x.sku)) || {}).sku; let f6 = { found: !!s6 };
    if (s6) { await lens('all'); sqsSkuDrawer(s6, null); await wait(450); const li = [...body().querySelectorAll('.std-work > li')].filter(l => (l.dataset.stkIds || '').split(',').some(id => { const a = sopActs().find(z => z.id === id); return a && ['ew_wos', 'ew_accum', 'ew_swing'].includes(a.type); }));
      const ids = li.map(l => l.dataset.stkIds.split(',').length), accs = li.map(l => sopActs().find(z => z.id === l.dataset.stkIds.split(',')[0]).acc);
      f6 = { found: true, merged: ids.some(k => k > 1) && new Set(accs).size === accs.length, reasons: li.every(l => l.dataset.stkIds.split(',').length < 2 || l.querySelectorAll('.stk-why li').length === l.dataset.stkIds.split(',').length), noCN: li.length > 0 && li.every(l => !/\bCN\b/.test(tx(l))), ph2: li.every(l => { const d = l.querySelector('.sq-btns .primary'); return !d || d.disabled; }) }; await close(); }
    step('STK19-6 MERGED-WORK (ฝากขายค้างนาน 1 ใบต่อคู่ค้า · เหตุผลเป็นรายการ · ไม่มีคำ CN · ดำเนินการ = Phase 2)', Object.values(f6).every(Boolean), Object.assign(f6, { sku: s6 }));

    // STK19-7 · Quota section: ปรับเป็น below ล็อก + ใช้แล้ว → red box · add disabled
    const s7 = (R.find(x => { const k = sqqK(x.sku); return k && !k.noq && q8Cs(k).some(c => q8Min(c) > 0); }) || R.find(x => { const k = sqqK(x.sku); return k && !k.noq; }) || {}).sku; let f7 = { found: !!s7 };
    if (s7) { sqsSkuDrawer(s7, 'quota'); await wait(450); const q = body().querySelector('[data-std-sec="quota"]'), ins = [...q.querySelectorAll('[data-stk-min]')], i = ins.find(z => +z.dataset.stkMin > 0) || ins[0];
      const ok0 = !q.querySelector('.stk-bad') && !q.querySelector('[data-sqq="add"]').disabled; i.value = String(Math.max(0, +i.dataset.stkMin) - 10); i.dispatchEvent(new Event('input', { bubbles: true })); await wait(80);
      f7 = { found: true, ok0, red: i.classList.contains('stk-bad'), off: q.querySelector('[data-sqq="add"]').disabled, msg: tx(q.querySelector('[data-sqq-err]')).length > 0, cols: [...q.querySelectorAll('.sqq-t thead th')].map(tx).join('|') === [t('sqqCh'), t('stkQ_appr'), t('stkQ_lock'), t('stkQ_used'), t('stkQ_free'), t('sqqNew')].join('|') };
      i.value = i.dataset.stkMin; i.dispatchEvent(new Event('input', { bubbles: true })); await wait(50); f7.back = !q.querySelector('[data-sqq="add"]').disabled; await close(); }
    step('STK19-7 QUOTA-MIN (ปรับเป็น < ล็อก + ใช้แล้ว → ขอบแดง · เพิ่มเข้าชุดจัดสรร กดไม่ได้)', Object.values(f7).every(Boolean), Object.assign(f7, { sku: s7 }));

    // STK19-8 · one Quota number: table = Section Quota total (· the Quota work item names its pool) · ไม่ต้องสั่งเพิ่ม · PO ค้างรับ …
    const s8 = (R.find(x => x.sku === '94002' && sqqK('94002') && !sqqK('94002').noq) || R.find(x => { const k = sqqK(x.sku); return k && !k.noq && stdWorkOf(x.sku).some(([v]) => v === 'sqQuota'); }) || R.find(x => { const k = sqqK(x.sku); return k && !k.noq; }) || {}).sku;
    let f8 = { found: !!s8 };
    if (s8) { await lens('all'); SQS.q = s8; global.render(); await wait(200); const cell = document.querySelector(`.stw-table tr[data-sqs-row="${s8}"] td.sqq-c`); sqsSkuDrawer(s8, null); await wait(450);
      const b = body(), sum = b.querySelector('[data-stk-qsum]'), k = sqqK(s8), qw = [...b.querySelectorAll('.std-work > li[data-stk-ids]')].map(l => [l, sopActs().find(z => z.id === l.dataset.stkIds.split(',')[0])]).filter(([, a]) => a && a.type === 'quota' && a.ch);
      f8 = { found: true, same: !!cell && !!sum && cell.dataset.stkQ === sum.dataset.stkQsum, work: qw.every(([l, a]) => { const c = q8Cs(k).find(z => z.ch === a.ch); return !!c && tx(l).includes(`Quota ${a.ch} ${n(c.q)}`); }), nWork: qw.length };
      await close(); SQS.q = ''; global.render(); }
    const nn = R.find(x => x.sku === '94002' && (x.r.suggestedQty || 0) <= 0 && (x.r.openPO || 0) > 0) || R.find(x => (x.r.suggestedQty || 0) <= 0 && (x.r.openPO || 0) > 0 && x.rr > 0);
    if (nn) { sqsSkuDrawer(nn.sku, null); await wait(400); const nt = tx(body().querySelector('[data-stk-nn]')); f8.noNeed = nt.includes(t('stkRecNoNeed')) && nt.includes(stdR(nn.r.openPO)); f8.nnTxt = nt; await close(); } else f8.noNeed = false;
    step('STK19-8 ONE-QUOTA (ตาราง = ผลรวม Section Quota · งาน Quota บอกช่องทาง · ไม่ต้องสั่งเพิ่ม · PO ค้างรับ)', f8.found && f8.same && f8.work && f8.noNeed, Object.assign(f8, { sku: s8, nn: nn && nn.sku }));

    // STK19-S · smoke: open / close the panel on 3 SKUs · no console error
    let opened = 0; for (const x of R.filter(z => z.rr > 0).slice(0, 3)) { sqsSkuDrawer(x.sku); await wait(300); if (body() && body().querySelector('.stk-top')) opened++; await close(); }
    const errs = S.errors.slice(before);
    step('STK19-S SMOKE (Panel 3 SKU · 0 console error)', opened === 3 && errs.length === 0, { opened, errs: errs.slice(0, 5) });
    return res;
  }
  global.SupUAT = Object.assign(global.SupUAT || {}, { stk19 });
})(window);
