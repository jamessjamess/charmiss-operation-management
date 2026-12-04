/* ops-sqdata.js — v1.9.8 · ข้อมูลไม่ครบถ้วน: examples while the queue is empty (asked 4 Dec 2026)
   With no stale Sales Out and no supplier PO without an ETA the page was a blank "nothing to do". It now shows, under that line, three
   example rows of what lands here and what to do with each — marked "ตัวอย่าง", greyed, with no buttons, and never counted or exported. */
Object.assign(dict.th,{sdxTitle:'ตัวอย่างงานที่จะขึ้นในหน้านี้',sdxNote:'ตอนนี้ยังไม่มีงานจริง — ตัวอย่างด้านล่างไม่ใช่ข้อมูลจริง ไม่นับในตัวเลข และกดทำงานไม่ได้',sdxTag:'ตัวอย่าง',
 sdx1n:'ร้านค้าฝากขายตัวอย่าง A',sdx1l:'MT · บัญชีฝากขาย',sdx1w:'Sales Out ค้าง 3 สัปดาห์ (เกณฑ์ 2)',sdx1s:'ยอดขายที่ใช้คิด Run Rate / ฝากขายคงเหลือ ของคู่ค้านี้ยังเป็นของ 3 สัปดาห์ก่อน',sdx1a:'ขอไฟล์ Sales Out จากคู่ค้า แล้วนำเข้าที่ นำเข้าข้อมูล › Sales Out',
 sdx2n:'ร้านค้าฝากขายตัวอย่าง B',sdx2l:'MT · บัญชีฝากขาย',sdx2w:'Sales Out ค้าง 5 สัปดาห์ (เกณฑ์ 2)',sdx2s:'ตัวเลขฝากขายของคู่ค้านี้คลาดเคลื่อน — งาน "ฝากขายใกล้หมด" อาจไม่ขึ้น',sdx2a:'ติดตามคู่ค้า · ถ้าเปลี่ยนรูปแบบไฟล์ ให้แก้ตารางแปลงรหัสสินค้า',
 sdx3n:'PO Supplier ตัวอย่าง',sdx3l:'PO-EX-0001 · Supplier ตัวอย่าง',sdx3w:'PO ยังไม่มีวันเข้าคลัง (ETA)',sdx3s:'ของที่กำลังเข้าไม่ถูกนับในวันของหมด / Proj 1M–6M',sdx3a:'ใส่ ETA ใน PO Supplier'});
Object.assign(dict.en,{sdxTitle:'Examples of what lands on this page',sdxNote:'Nothing to do yet — the rows below are examples, not data: not counted and not workable',sdxTag:'Example',
 sdx1n:'Example consignment store A',sdx1l:'MT · consignment account',sdx1w:'Sales Out 3 weeks stale (limit 2)',sdx1s:'Run rate and consignment stock of this partner still use the sales of 3 weeks ago',sdx1a:'Ask the partner for the Sales Out file, then load it in Import data › Sales Out',
 sdx2n:'Example consignment store B',sdx2l:'MT · consignment account',sdx2w:'Sales Out 5 weeks stale (limit 2)',sdx2s:'Consignment figures of this partner are off — "low consignment stock" may not show',sdx2a:'Follow up with the partner · if the file layout changed, fix the product code map',
 sdx3n:'Example supplier PO',sdx3l:'PO-EX-0001 · example supplier',sdx3w:'PO has no ETA',sdx3s:'The incoming stock is left out of the stock-out date / Proj 1M–6M',sdx3a:'Enter the ETA on the supplier PO'});
function sdxHTML(){const rows=[['medium',1],['high',2],['medium',3]];
 return`<div class="sdx xl-skip" data-sdx><div class="sdx-head"><b>${t('sdxTitle')}</b><span class="muted">${t('sdxNote')}</span></div>
 <div class="tablewrap"><table class="sq-table sdx-table"><thead><tr><th>${t('sqC_urg')}</th><th>${t('sqC_item')}</th><th>${t('sqC_what')}</th><th>${t('sqC_act')}</th><th></th></tr></thead><tbody>
 ${rows.map(([sev,i])=>`<tr class="sdx-row"><td>${sqUrg(sev)}</td><td><b>${t('sdx'+i+'n')}</b><div class="sq-sub">${t('sdx'+i+'l')}</div></td><td>${t('sdx'+i+'w')}<div class="sq-sub">${t('sdx'+i+'s')}</div></td><td>${t('sdx'+i+'a')}</td><td><span class="pill sdx-tag">${t('sdxTag')}</span></td></tr>`).join('')}
 </tbody></table></div></div>`}
const sdxPage=sqPage;sqPage=function(v){const h=sdxPage(v);if(v!=='sqData')return h;const e=`<div class="empty">${t('sqEmpty')}</div>`,i=h.indexOf(e);return i<0?h:h.slice(0,i+e.length)+sdxHTML()+h.slice(i+e.length)};
