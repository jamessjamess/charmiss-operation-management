/* ops-r11m.js — v1.11.11 · "👤 รอฉันทำ" off the orders page for now (asked 10 Dec 2026: "ตัด Function ปุ่ม 👤 รอฉันทำ ออกไปก่อนดีกว่า").
   Hidden, not deleted: the button + filter (ops-journey.js) and its notice (ops-r9m.js) stay in the code — set JN_MINE_ON = true to bring them back.
   While off: no button next to the Stage tabs · the list and every tab count show all orders · a tab or an old link that had the filter on
   (sessionStorage ofb.orders · #orders?mine=true) opens the full list and the saved state is cleared · the page help drops the "รอฉันทำ" sentence.
   Not touched: "● ถึงคิวคุณ" / "รอ …" in the list and the panel (jnWho), Home "งานของฉัน", the approval inbox. Loaded after ops-r10e.js. */
const JN_MINE_ON = false;
function r11mOff() {
  if (JN_MINE_ON || typeof ofbState !== 'function') return;
  const s = ofbState('orders'); if (!s.mine) return;
  s.mine = false; if (typeof ofbSave === 'function') ofbSave('orders');   // sessionStorage + the #orders?… hash lose mine=true
}
{ const B = cr4OrderBase; cr4OrderBase = function () { r11mOff(); return B.apply(this, arguments); }; }
{ const B = cr4OrderPage; cr4OrderPage = function () { r11mOff(); const h = B.apply(this, arguments);
  return JN_MINE_ON ? h : h.replace(/<button type="button" class="jn-mine[^"]*" data-jn-mine[\s\S]*?<\/button>/, ''); }; }
/* page help (ⓘ): the Stage-tab line no longer mentions the hidden button */
if (!JN_MINE_ON && typeof HP !== 'undefined' && HP.orders) {
  const fix = (L, re) => Array.isArray(L) && L.forEach((x, i) => { if (typeof x === 'string' && re.test(x)) L[i] = x.replace(re, ''); });
  (Array.isArray(HP.orders[0]) ? HP.orders : [HP.orders]).forEach(L => { fix(L, / · "รอฉันทำ" = ออเดอร์ที่ถึงคิวคุณ/); fix(L, / · "Mine" = orders waiting for you/); });
}
