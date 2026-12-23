/* ops-r12.js — v1.11.12 · orders list + order panel clean-up (asked 10 Dec 2026, 5 points)
   1 ลูกค้า column = the customer name only (no phone).
   2 The list never says "ตรวจ Quota อีกครั้ง": the Stage 1 next step is always Submit (it opens the panel, as before), and the list shows no Quota flags
     (ไม่พอ / พอบางส่วน · รอของ · รอยืม Quota · รอยืม Stock) and does not count them in ⚑ มีป้าย — the list no longer reads Quota for every order of every user.
     Quota is read only for the order that is open; the panel still shows these flags.
   3 The channel filter's "all" option reads ช่องทางขาย (was ทั้งหมดในสิทธิ์ของคุณ).
   4 Panel, Stage 1: a "↻ ตรวจ Quota" button before Submit — reloads Quota free + sellable stock for that order only, says the result and updates the
     panel's flags (nothing is locked; Submit still checks + locks).
   5 Stage 5 and the shipping status กำลังจัดส่ง → จัดส่งแล้ว everywhere (tabs, stepper, Shipping, help). Stage 6 stays ส่งถึงแล้ว.
   Loaded after ops-r11m.js. */
Object.assign(dict.th, { ofbTypeAll: 'ช่องทางขาย', r12Chk: 'ตรวจ Quota', r12ChkTip: 'โหลด Quota ว่าง + ของพร้อมขาย ของออเดอร์นี้ใหม่ก่อน Submit (ยังไม่ล็อก)',
  r12Ok: 'ตรวจ Quota แล้ว · พอทุกบรรทัด', r12Short: 'ตรวจ Quota แล้ว · Quota ขาด {n} บรรทัด → ① ขอยืม Stock / ② ลดจำนวน', r12Wait: 'ตรวจ Quota แล้ว · ของขาด {n} บรรทัด → ② ลดจำนวน หรือรอของ',
  r12At: 'ตรวจล่าสุด {t}' });
Object.assign(dict.en, { ofbTypeAll: 'Channel', r12Chk: 'Check Quota', r12ChkTip: 'Reload free Quota + sellable stock for this order before Submit (nothing is locked)',
  r12Ok: 'Quota checked · every line is covered', r12Short: 'Quota checked · {n} line(s) short of Quota → ① borrow stock / ② reduce', r12Wait: 'Quota checked · {n} line(s) short of stock → ② reduce or wait',
  r12At: 'Last checked {t}' });

/* 5 · กำลังจัดส่ง → จัดส่งแล้ว (every Thai label and the page help) · In transit → Shipped */
(function () {
  const TH = dict.th, EN = dict.en, rx = /กำลังจัดส่ง/g;
  Object.keys(TH).forEach(k => { if (typeof TH[k] === 'string' && rx.test(TH[k])) TH[k] = TH[k].replace(rx, 'จัดส่งแล้ว'); rx.lastIndex = 0; });
  ['hmF_s5', 'shipT_ship'].forEach(k => { if (typeof TH[k] === 'string') TH[k] = TH[k].replace('กำลังส่ง', 'จัดส่งแล้ว'); });
  ['r4St5', 'r4sS_transit', 'shipT_ship', 'olSh_ship', 'r7pSs_transit'].forEach(k => { if (EN[k] === 'In transit') EN[k] = 'Shipped'; });
  ['st_s5', 'hmF_s5'].forEach(k => { if (EN[k] === '5 In transit') EN[k] = '5 Shipped'; });
  const deep = x => Array.isArray(x) ? x.map(deep) : typeof x === 'string' ? x.replace(rx, 'จัดส่งแล้ว') : x;
  if (typeof HP !== 'undefined') Object.keys(HP).forEach(k => { HP[k] = deep(HP[k]); });
})();

/* 1 · ลูกค้า = name only */
{ const B = olCell; olCell = function (k, o) { return k === 'customer' ? `<td><b>${esc(o.customer || '')}</b></td>` : B.apply(this, arguments); }; }

/* 2 · Stage 1 next step = Submit (never "ตรวจ Quota อีกครั้ง") */
{ const B = orderActionPlan; orderActionPlan = function (o) { const p = B.apply(this, arguments);
  if (p && p.label === 'cr7SubmitAgain') p.label = typeof r4ProxyNow === 'function' && r4ProxyNow(o) ? 'r4SubmitProxy' : 'r4Submit'; return p; }; }

/* 2 · the orders list reads no Quota: Stage 1 Quota flags are left out of the Stage cell, the ⚑ มีป้าย count and its tab */
const R12_QF = ['short', 'waitStock', 'borrow', 'r10wait'];
let R12_LIST = 0;
const r12List = fn => function () { R12_LIST++; try { return fn.apply(this, arguments); } finally { R12_LIST--; } };
{ const B = cr7Flags; cr7Flags = function (o) { let f = B.apply(this, arguments);
  try { if (!o || cr7Stage(o) !== 1) return f;
    if (R12_LIST) return f.filter(k => !R12_QF.includes(k));
    // 4 · in the panel: a "ตรวจ Quota" newer than the last Submit decides ไม่พอ / รอของ (a waiting borrow request keeps its own flag)
    const c = o.r12chk, sub = (o.submit && (o.submit.time || o.submit.at)) || 0;
    if (c && c.at > sub && !f.includes('r10wait')) { f = f.filter(k => k !== 'short' && k !== 'waitStock'); if (c.wait) f.push('waitStock'); else if (c.short) f.push('short'); }
  } catch (e) { } return f; }; }
olStageCell = r12List(olStageCell);
{ const B = cr4StageCounts; cr4StageCounts = function () { return (typeof view !== 'undefined' && view === 'orders' ? r12List(B) : B).apply(this, arguments); }; }
{ const B = filteredDetailedOrders; filteredDetailedOrders = function () { return (typeof view !== 'undefined' && view === 'orders' ? r12List(B) : B).apply(this, arguments); }; }

/* 4 · panel Stage 1: "↻ ตรวจ Quota" before Submit */
function r12Check(o) {
  let R = []; try { R = r7pCalc(o, r7pRows(o), 1); } catch (e) { }
  const wait = R.filter(r => r.stock > 0).length, short = R.filter(r => r.short > 0 && !r.stock).length;
  o.r12chk = { at: Date.now(), short, wait, by: typeof cr7Uid === 'function' ? cr7Uid() : '' }; persist();
  if (typeof r7pRefresh === 'function') r7pRefresh(o.id);
  toast(wait ? tp('r12Wait', { n: wait }) : short ? tp('r12Short', { n: short }) : t('r12Ok'));
  return o.r12chk;
}
function r12Foot(o) {
  if (!o || cr7Stage(o) !== 1) return;
  const f = document.querySelector('#cr6Drawer [data-r8p-foot]'), s = f && f.querySelector('[data-r7p-submit]');
  if (!s || f.querySelector('[data-r12-check]')) return;
  const c = o.r12chk, at = c ? tp('r12At', { t: fmtTime(c.at) }) : '';
  s.insertAdjacentHTML('beforebegin', `<button type="button" class="r12-chk" data-r12-check="${esc(o.id)}" data-r8p-m="check" title="${esc(t('r12ChkTip') + (at ? ' · ' + at : ''))}">↻ ${esc(t('r12Chk'))}${c ? ` <small data-r12-at>${esc(fmtTime(c.at))}</small>` : ''}</button>`);
}
{ const B = r7pFoot; r7pFoot = function (o) { const r = B.apply(this, arguments); try { r12Foot(o); } catch (e) { console.warn('r12', e); } return r; }; }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-r12-check]'); if (!b) return; e.preventDefault(); e.stopPropagation();
  const o = typeof cr7OrderById === 'function' ? cr7OrderById(b.dataset.r12Check) : null; if (o) r12Check(o); }, true);

/* v1.11.13 · the order panel / full-page head shows the customer name only (no phone) — same as the list (asked 10 Dec 2026) */
{ const B = r7pHead; r7pHead = function () { return String(B.apply(this, arguments)).replace(/<span[^>]*data-r8p-phone[^>]*>[\s\S]*?<\/span>/, ''); }; }
/* v1.11.13 · Tester / free-of-charge Case 2 after the TS is issued (Stage 4+): the TS lines carry price 0 + a reference price → "มูลค่าเอกสาร" used to read ฿0.00 */
r10DocNet = function (o) { try { const M = jdModel(o), net = +(M && M.net) || 0; if (net) return net;
  return Math.round((M.lines || []).reduce((a, l) => a + (+l.qty || 0) * (+l.refPrice || +l.price || 0), 0) * 100) / 100; } catch (e) { return 0; } };
