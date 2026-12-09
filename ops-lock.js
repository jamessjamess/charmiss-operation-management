/* v1.10.8 — Quota is locked from Submit · no "reserved" step on screen · a lock never expires
   James (8 ธ.ค. 2026): "ใช้ไป … ให้มีแค่ ล็อก + ใช้แล้ว จะไม่มี จองอีกแล้ว เมื่อ User เปิด Order ก็จะมีการ Lock Stock ไว้ก่อน"
   Decision: Lock at Submit · it holds until the goods ship (ใช้แล้ว) or the order is cancelled — no auto-release.
   The hold records keep their internal states (reserved → locked → used) so order stages 2 → 3 still move as before;
   every screen shows both 'reserved' and 'locked' as ล็อก, and no hold carries an expiry date any more.
   Loaded after ops-pool.js. */

/* 1 · no expiry: a new hold has none · the sweep clears old dates first (old data + SO cancel), so it never releases for time */
const lkHoldV18=cr7Hold;cr7Hold=function(o,why){const m=lkHoldV18(o,why);(m||[]).forEach(h=>{h.expiresAt=null});return m};
function lkNoExpiry(){let n=0;if(db&&Array.isArray(db.quotaHolds))db.quotaHolds.forEach(h=>{if(h.expiresAt!=null&&h.state!=='released'){h.expiresAt=null;n++}});return n}
const lkSweepV18=cr7QuotaSweep;cr7QuotaSweep=function(now){lkNoExpiry();return lkSweepV18(now)};
try{lkNoExpiry()}catch(e){}

/* 2 · words: Q-จอง → Q-ล็อก everywhere in the quota flow (truck booking "จองรถ" is a different thing and stays) */
Object.assign(dict.th,{
 cr7Q_reserved:'Q-ล็อก',cr7QLbl_reserved:'Q-ล็อก',cr7QS_reserved:'ล็อก',
 cr7QNone:'ยังไม่ล็อก Quota (ล็อกเมื่อ Submit ผ่าน)',
 cr7EvHold:'ล็อก Quota (Q-ล็อก) เมื่อ Submit ผ่าน',cr7EvLock:'ยืนยันแล้ว · Quota ยังล็อก (Q-ล็อก)',cr7EvUnlock:'ยกเลิกคำขอ SO · Quota ยังล็อกไว้กับออเดอร์',
 cr7QPolicyNote:'Quota เปลี่ยนสถานะตามเหตุการณ์: Submit ผ่าน = Q-ล็อก ทันที (ไม่หมดอายุ · ล็อกจนส่งของหรือยกเลิกออเดอร์) · จุดตัดด้านล่าง = Q-ใช้แล้ว · ใช้ไป = ล็อก + ใช้แล้ว · เอกสารเดิมก่อน v1.7.3 หักตามนโยบาย SO / IV ที่บันทึกไว้',
 lkNoExpiry:'Q-ล็อก ไม่หมดอายุ — ล็อกตั้งแต่ Submit ผ่าน จนส่งของ (ใช้แล้ว) หรือยกเลิกออเดอร์ (คืน Quota)',
 cr7RqCheck_nonsale:'ตรวจ: ผู้รับ · ที่อยู่ · วัตถุประสงค์ · Quota ไม่ขายที่ล็อกไว้ · Tester → Sales Manager · KOL / Affiliate → หัวหน้า Marcom · ผ่าน = ล็อก Quota ไม่ขาย + TS จาก TRCLOUD (มูลค่าตาม Price list)',
 qmNoFree:'ใช้ / ล็อกแล้ว ให้ไม่ได้',
 smvAsk:'ลบออเดอร์ตัวอย่าง {n} รายการ (พร้อมเอกสาร · Quota ที่ล็อก · คืนสินค้า · คำขอ CN ของตัวอย่าง) แล้วสร้างใหม่ครบทุก Stage — ออเดอร์จริงไม่เปลี่ยน',
 soConfirmSend:'ยืนยัน ล็อกโควตา และส่งไป SLA',soReserved:'ล็อกโควตารอ SLA',soFailed:'SLA ขัดข้อง · โควตายังล็อกอยู่',soHeld:'ยอดล็อกของคำขอนี้',
 soCancel:'ยกเลิกคำขอ SO',soEventCancel:'ยกเลิกคำขอ SO',soNext:'เลือกออเดอร์ → ตรวจยอด → ยืนยัน/ล็อก → SLA → รับ SO/IV',quotaReserved:'ล็อกโควต้าแล้ว'});
Object.assign(dict.en,{
 cr7Q_reserved:'Q-locked',cr7QLbl_reserved:'Q-locked',cr7QS_reserved:'Lock',
 cr7QNone:'No quota locked yet (locked when Submit passes)',
 cr7EvHold:'Quota locked (Q-locked) at Submit',cr7EvLock:'Confirmed · quota stays locked (Q-locked)',cr7EvUnlock:'SO request cancelled · quota stays locked to the order',
 cr7QPolicyNote:'Quota moves with events: Submit passes = Q-locked at once (no expiry · locked until shipped or the order is cancelled) · the cut point below = Q-used · used = locked + used · documents made before v1.7.3 keep the SO / IV policy they were saved with',
 lkNoExpiry:'Q-locked never expires — locked from Submit until the goods ship (used) or the order is cancelled (quota back)',
 cr7RqCheck_nonsale:'Check: recipient · address · purpose · non-sale quota locked · Tester → Sales Manager · KOL / Affiliate → Marcom Lead · pass = non-sale quota locked + TS from TRCLOUD (value at price list)',
 qmNoFree:'Used / locked — nothing to give',
 soConfirmSend:'Confirm, lock quota and submit to SLA',soReserved:'Quota locked for SLA',soFailed:'SLA failed · quota remains locked',soHeld:'This request’s locked quantity',
 soCancel:'Cancel SO request',soEventCancel:'SO request cancelled',soNext:'Select order → Validate → Confirm/lock → SLA → Receive SO/IV',quotaReserved:'Quota locked'});

/* 3 · policy panel: the "Q-จอง expires after (days)" setting goes · a one-line rule takes its place */
const lkPolicyV18=quotaPolicyPanel;quotaPolicyPanel=function(){return lkPolicyV18().replace(/<div class="panelbody cr7-qdays" data-cr7-qdays>[\s\S]*?<\/div><\/section>$/,`<div class="panelbody" data-lk-noexpiry><b>${t('lkNoExpiry')}</b></div></section>`)};

/* 4 · order drawer: one ล็อก state · no expiry column · the pair line reads approved · locked · used · free */
cr7QuotaHTML=function(o){const H=cr7OrderHolds(o.id),skus=[...new Set(getOrderLines(o).filter(l=>(l.lineType||'sale')==='sale').map(l=>l.sku))],st=s=>s==='reserved'?'locked':s;
 const rows=H.length?H.map(h=>`<tr data-cr7-hold="${h.state}"><td>${esc(h.sku)}${h.kind==='nonsale'?' <small>Tester</small>':''}</td><td>${n(h.qty)}</td><td><span class="pill cr7-q cr7-q-${st(h.state)}">${t('cr7Q_'+st(h.state))}</span></td></tr>`).join(''):`<tr><td colspan="3"><small>${t('cr7QNone')}</small></td></tr>`;
 const pairs=skus.map(sku=>{const q=cr7QuotaState(o.partner,sku);return `<div class="cr7-qpair" data-cr7-qpair="${esc(sku)}" data-free="${q.free}"><b>${esc(sku)}</b> <small>${t('cr7QApproved')} ${n(q.approved)} · ${t('cr7Q_locked')} ${n(q.reserved+q.locked)} · ${t('cr7Q_used')} ${n(q.used)} · ${t('cr7QFree')} <b>${n(q.free)}</b></small></div>`}).join('');
 return `<h3>${t('cr7QTitle')}</h3><div class="cr7-quota" data-cr7-quota><div class="tablewrap"><table class="cr7-qtable"><thead><tr><th>${t('cr7QSku')}</th><th>${t('cr7QQty')}</th><th>${t('cr7QState')}</th></tr></thead><tbody>${rows}</tbody></table></div>${pairs?`<small>${t('cr7QPair')}</small>${pairs}`:''}</div>`};

/* 5 · help: the Quota page and Stock control say ล็อก, not จอง */
if(typeof HP!=='undefined'){
 if(HP.allocation&&HP.allocation[0]){HP.allocation[0].push('ใช้ไป = ล็อก + ใช้แล้ว · Submit ผ่าน = ล็อก Quota ทันที ไม่หมดอายุ จนส่งของหรือยกเลิกออเดอร์');if(HP.allocation[1])HP.allocation[1].push('Used = locked + used · Submit passes = quota locked at once, no expiry, until shipped or the order is cancelled')}
 Object.keys(HP).forEach(k=>(HP[k]||[]).forEach(a=>{if(Array.isArray(a))a.forEach((s,i)=>{if(typeof s==='string')a[i]=s.replace('(ATP) จอง และล็อก','(ATP) และยอดล็อก').replace('อนุมัติ · จอง · ล็อก · ใช้แล้ว','อนุมัติ · ล็อก · ใช้แล้ว').replace('ATP), reserved and locked','ATP) and locked').replace('approved · reserved · locked','approved · locked')})}));
}
