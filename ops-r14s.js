/* ops-r14s.js — v1.11.14 · CR "การจัดส่งสินค้า: สถานะตามข้อมูลจริง (WMS 2 สถานะ + Courier Tracking) · เอกสาร PO / SO / Invoice / อื่น ๆ พิมพ์หลายแบบ + Upload ตามหลัง"
   (named v1.11.12 in the CR; 1.11.12 and 1.11.13 were already taken, so it ships as 1.11.14) — parts A–E: Shipping page + Stage 4–6 sub-statuses + document set. Loaded after ops-r12.js. */
/* A  Stage 4 รอจัดส่ง = รอจองรถ → จองรถแล้ว · รอ Courier รับ (OMS / Shippop) · Marketplace = จัดส่งผ่าน Platform
      Stage 5 = WMS "จัดส่งแล้ว" or the first Courier scan → รับพัสดุแล้ว · อยู่ระหว่างขนส่ง · ออกนำส่ง (Courier raw value + mapped value; unmapped = raw text + ไม่รู้จักสถานะ)
      Stage 6 = Courier ส่งสำเร็จ (POD) · รอหยิบ / แพ็กแล้ว are gone · flags: จองรถไม่สำเร็จ · เลยรอบรับ · ส่งไม่สำเร็จ · ตีกลับ · ไม่มีเลขพัสดุ · เกินกำหนดส่ง · เอกสารขาด
      Stage 5 keeps the 1.11.12 name "จัดส่งแล้ว" (the CR says กำลังจัดส่ง — one key: r14G_ship)
   B  Shipping table (Stage 4–6 only, same set as the orders page) · 9 columns, no sideways scroll at 1440 · one next button per row
   C  document set per order: PO · SO · Invoice / TS · ใบปะหน้า · เอกสารอื่น ๆ — chips, preview, print one set / by filter / selected rows into one PDF
   D  upload later (one chip · many files matched by name) · replace keeps history · delete = uploader / system admin with a reason
   E  seed shaping (counts per sub-status, couriers, documents) + wording */
Object.assign(dict.th,{
 r14S_tobook:'รอจองรถ',r14S_platform:'จัดส่งผ่าน Platform',r14S_booked:'จองรถแล้ว · รอ Courier รับ',r14S_bookfail:'จองรถไม่สำเร็จ',r14S_picked:'รับพัสดุแล้ว',r14S_transit:'อยู่ระหว่างขนส่ง',
 r14S_out:'ออกนำส่ง',r14S_fail:'ส่งไม่สำเร็จ',r14S_ret:'ตีกลับ',r14S_unknown:'ไม่รู้จักสถานะ',r14S_done:'ส่งถึงแล้ว',
 r14G_todo:'ต้องส่ง',r14G_tobook:'รอจองรถ',r14G_booked:'จองรถแล้ว',r14G_ship:'จัดส่งแล้ว',r14G_done:'ส่งถึงแล้ว',r14G_problem:'⚑ มีปัญหา',r14G_docmiss:'เอกสารขาด',r14G_unprinted:'ยังไม่พิมพ์',
 r14W_bookfail:'จองรถไม่สำเร็จ',r14W_late:'เลยรอบรับ',r14W_fail:'ส่งไม่สำเร็จ',r14W_ret:'ตีกลับ',r14W_notrk:'ไม่มีเลขพัสดุ',r14W_over:'เกินกำหนดส่ง',r14W_docs:'เอกสารขาด',r14W_unknown:'ไม่รู้จักสถานะ',
 r14Wms_not:'ยังไม่ได้จัดส่ง',r14Wms_shipped:'จัดส่งแล้ว',r14Sp_booked:'จองแล้ว',r14Sp_fail:'จองไม่สำเร็จ',r14Sp_manual:'กรอกเลขพัสดุเอง',
 r14N_book:'จองรถ',r14N_label:'พิมพ์ใบปะหน้า',r14N_waitPick:'รอ Courier รับ',r14N_track:'ติดตาม',r14N_pod:'ดู POD',r14N_rebook:'จองใหม่',r14N_trk:'กรอกเลขพัสดุ',r14N_mock:'จำลอง Courier ›',
 r14N_plat:'Platform จัดส่ง',r14N_waitWh:'รอคลัง / Admin จองรถ',r14BookAll:'จองรถทั้งหมดที่รอจองรถ',r14WhyBookAll:'ไม่มีออเดอร์รอจองรถที่จองได้ในตัวกรองนี้',
 r14EvWms:'WMS',r14EvCour:'Courier',r14EvTrk:'กรอกเลขพัสดุ',r14MockH:'จำลองเหตุการณ์ (ข้อมูลจำลอง)',r14MockWms:'WMS · จัดส่งแล้ว',r14MockRaw:'สถานะที่ Map ไม่ได้',
 r14TrkH:'กรอกเลขพัสดุ',r14TrkCour:'Courier',r14TrkNo:'เลขพัสดุ',r14TrkOk:'บันทึก',r14TrkNeed:'กรอก Courier และเลขพัสดุ',r14Cancel:'ยกเลิก',r14Close:'ปิด',
 r14TlH:'Timeline · WMS + Shippop + Courier',r14TlNone:'ยังไม่มีเหตุการณ์',r14Raw:'ค่าดิบ',r14LateCfg:'เลยรอบรับ เมื่อจองแล้วเกิน (ชม.)',r14CfgH:'ตั้งค่าการจัดส่ง',r14CfgMap:'Mapping สถานะ Courier (ค่าดิบ → มาตรฐาน)',
 r14CfgBtn:'⚙ ตั้งค่า',r14Saved:'บันทึกแล้ว',fuSubtitle:'ติดตามงานรายออเดอร์ • จองรถ • สถานะจาก WMS และ Courier • เอกสาร'});
Object.assign(dict.en,{
 r14S_tobook:'To book',r14S_platform:'Shipped via platform',r14S_booked:'Booked · awaiting pickup',r14S_bookfail:'Booking failed',r14S_picked:'Picked up',r14S_transit:'In transit',
 r14S_out:'Out for delivery',r14S_fail:'Delivery failed',r14S_ret:'Returned',r14S_unknown:'Unknown status',r14S_done:'Delivered',
 r14G_todo:'To ship',r14G_tobook:'To book',r14G_booked:'Booked',r14G_ship:'Shipped',r14G_done:'Delivered',r14G_problem:'⚑ Problems',r14G_docmiss:'Missing documents',r14G_unprinted:'Not printed',
 r14W_bookfail:'Booking failed',r14W_late:'Pickup missed',r14W_fail:'Delivery failed',r14W_ret:'Returned',r14W_notrk:'No tracking no.',r14W_over:'Overdue',r14W_docs:'Missing documents',r14W_unknown:'Unknown status',
 r14Wms_not:'Not shipped',r14Wms_shipped:'Shipped',r14Sp_booked:'Booked',r14Sp_fail:'Booking failed',r14Sp_manual:'Entered by hand',
 r14N_book:'Book',r14N_label:'Print label',r14N_waitPick:'Awaiting pickup',r14N_track:'Track',r14N_pod:'View POD',r14N_rebook:'Book again',r14N_trk:'Enter tracking no.',r14N_mock:'Simulate courier ›',
 r14N_plat:'Platform ships',r14N_waitWh:'Waits for warehouse / admin to book',r14BookAll:'Book every order waiting',r14WhyBookAll:'No order to book in this filter',
 r14EvWms:'WMS',r14EvCour:'Courier',r14EvTrk:'Tracking no. entered',r14MockH:'Simulate an event (mock data)',r14MockWms:'WMS · Shipped',r14MockRaw:'Unmapped status',
 r14TrkH:'Enter tracking no.',r14TrkCour:'Courier',r14TrkNo:'Tracking no.',r14TrkOk:'Save',r14TrkNeed:'Enter the courier and tracking no.',r14Cancel:'Cancel',r14Close:'Close',
 r14TlH:'Timeline · WMS + Shippop + Courier',r14TlNone:'No events yet',r14Raw:'raw',r14LateCfg:'Pickup missed after booking (hours)',r14CfgH:'Shipping settings',r14CfgMap:'Courier status mapping (raw → standard)',
 r14CfgBtn:'⚙ Settings',r14Saved:'Saved',fuSubtitle:'Track each order • book trucks • status from WMS and courier • documents'});

/* ---------------------------------------------------------------- A · the model */
const R14_GRP={tobook:'tobook',platform:'tobook',booked:'booked',bookfail:'booked',picked:'ship',transit:'ship',out:'ship',fail:'ship',ret:'ship',unknown:'ship',done:'done'};
const R14_CMAP={'*':{picked_up:'picked',in_transit:'transit',out_for_delivery:'out',delivered:'done',failed:'fail',returned:'ret'},
 'Flash Express':{'Picked up':'picked','Arrived at hub':'transit','In transit':'transit','Out for delivery':'out','Delivered':'done','Delivery failed':'fail','Returned to sender':'ret'},
 'Kerry Express':{PUP:'picked',HUB:'transit',TRN:'transit',OFD:'out',POD:'done',FAIL:'fail',RTS:'ret'},
 'J&T Express':{'Pick up scan':'picked','Departure scan':'transit','Arrival scan':'transit','Delivery scan':'out','Signed':'done','Problem shipment':'fail','Return':'ret'}};
const R14_STD={picked:'picked_up',transit:'in_transit',out:'out_for_delivery',done:'delivered',fail:'failed',ret:'returned'};
if(typeof CR7_HOOK!=='undefined'&&!CR7_HOOK.includes('out_for_delivery'))CR7_HOOK.push('out_for_delivery');
function r14O(id){return(db.orders||[]).find(x=>x.id===id)||null}
function r14Cfg(){db.r14cfg||={};const c=db.r14cfg;if(!(+c.lateH>0))c.lateH=24;c.cmap||={};return c}
function r14Map(cour,raw){const c=r14Cfg().cmap,M=Object.assign({},R14_CMAP['*'],R14_CMAP[cour]||{},c[cour]||{});return Object.prototype.hasOwnProperty.call(M,raw)?M[raw]:null}
function r14RawOf(cour,std){const M=R14_CMAP[cour]||{},k=Object.keys(M).find(x=>M[x]===std);return k||R14_STD[std]||std}
function r14Cour(o){const sp=o.shippop||{};return sp.courier||o.carrier||''}
function r14InP(o){return typeof r7pInP==='function'?r7pInP(o):true}
/** courier events: our own log (raw + mapped) · older data: the Shippop hooks */
function r14Trk(o){if(Array.isArray(o.r14trk))return o.r14trk.slice().sort((a,b)=>(a.at||0)-(b.at||0));const c=r14Cour(o);
 return(db.cr7Hooks||[]).filter(h=>h.orderId===o.id).map(h=>({at:h.at,courier:c,raw:h.status,map:r14Map('*',h.status),reason:h.reason||''})).sort((a,b)=>(a.at||0)-(b.at||0))}
/** WMS has two values only: not shipped / shipped */
function r14Wms(o){const w=o.r14wms;if(w&&w.st)return w;if(['shipped','delivered','returned'].includes(o.ship))return{st:'shipped',at:o.shippedAt||0,der:1};
 const d=orderDoc(o)||{};return{st:'not',at:(fuWMS(o)||{}).asOf||d.time||d.at||o.time||0,der:1}}
function r14Sub(o){if(!o||o.status==='cancelled')return null;const s=cr7Stage(o);
 if(s===4){if(cr7Kind(o)==='marketplace')return'platform';const sp=o.shippop||{};return sp.no?'booked':o.bookFail?'bookfail':'tobook'}
 if(s===5){const T=r14Trk(o).filter(e=>e.map!=='done'),L=T[T.length-1];if(L)return L.map||'unknown';if(o.deliveryFail&&!o.deliveredAt)return o.deliveryFail.status==='returned'?'ret':'fail';return'picked'}
 if(s===6)return'done';return null}
function r14Flags(o,sub,dd){const F=[],s=cr7Stage(o),sp=o.shippop||{};
 if(sub==='bookfail')F.push('bookfail');
 if(sub==='booked'&&r14Wms(o).st!=='shipped'&&sp.at&&Date.now()-sp.at>r14Cfg().lateH*36e5)F.push('late');
 if(sub==='fail')F.push('fail');if(sub==='ret'||(s===6&&o.deliveryFail&&o.deliveryFail.status==='returned'&&!o.deliveredAt))F.push('ret');
 if(s===5&&!(sp.no||o.tracking))F.push('notrk');if(s!==6&&dd!=null&&dd<0)F.push('over');
 try{if(r14Miss(o).length)F.push('docs')}catch(e){}if(sub==='unknown')F.push('unknown');return F}
function r14At(ts){if(!ts)return'';try{return fmtDate(ts,'dm')+' '+(typeof fmtTime==='function'?fmtTime(ts):new Date(ts).toTimeString().slice(0,5))}catch(e){return fmtDateTime(ts)}}
/** A3 · the line under the status = source · status · time */
function r14Src(o,sub){const sp=o.shippop||{},w=r14Wms(o),c=r14Cour(o)||'Courier',T=r14Trk(o),L=T[T.length-1];
 if(sub==='bookfail')return['Shippop',t('r14Sp_fail')+(o.bookFail&&o.bookFail.code?' ('+o.bookFail.code+')':''),(o.bookFail||{}).at];
 if(sub==='booked')return['Shippop',t('r14Sp_booked'),sp.at];
 if(sub==='tobook'||sub==='platform')return['WMS',t('r14Wms_not'),w.at];
 if(sub==='done')return[c,t('r14S_done'),o.deliveredAt||(o.pod&&o.pod.at)||(L&&L.at)];
 if(L)return[L.courier||c,L.map?t('r14S_'+L.map):L.raw,L.at];return['WMS',t('r14Wms_shipped'),w.at||o.shippedAt]}
function r14SrcTxt(o,sub){const[a,b,at]=r14Src(o,sub);return[a,b,r14At(at)].filter(Boolean).join(' · ')}
function r14DocNo(o){return(typeof cr7ShipNo==='function'&&cr7ShipNo(o))||((orderDoc(o)||{}).so)||''}

/* the order sets: Shipping = Stage 4–6 of the orders page (same period) · the old helpers answer with the new statuses */
shipAll=function(){if(!session||!fuCan('operations.view'))return[];return scopedOrders().filter(o=>{if(o.status==='cancelled')return false;const s=cr7Stage(o);return(s===4||s===5||s===6)&&r14InP(o)})};
shipDocNo=function(o){return r14DocNo(o)};
r4sSt=function(o){const s=r14Sub(o);return s?R14_GRP[s]:null};
r4Sub4=function(o){if(cr7Stage(o)!==4)return'';return r14Sub(o)||''};
r7pShipSub=function(o){const s=cr7Stage(o);return s===4||s===5||s===6?r14Sub(o)||'':''};
olShipState=function(o){const s=cr7Stage(o);if(s==='closed')return o.ship==='delivered'||o.deliveredAt?'done':'cancel';if(s===4||s===5||s===6)return r14Sub(o)||'none';return'none'};
Object.assign(OL_SH_PILL,{tobook:'ship-st-book',platform:'ship-st-ship',bookfail:'bad',booked:'ship-st-ship',picked:'ship-st-ship',transit:'ship-st-ship',out:'ship-st-ship',ret:'bad',unknown:'bad',fail:'bad'});
['tobook','platform','booked','bookfail','picked','transit','out','fail','ret','unknown','done'].forEach(k=>{dict.th['olSh_'+k]=dict.th['r7pSs_'+k]=dict.th['r4Sub_'+k]=dict.th['r14S_'+k];dict.en['olSh_'+k]=dict.en['r7pSs_'+k]=dict.en['r4Sub_'+k]=dict.en['r14S_'+k]});
olShipCell=function(o){const k=olShipState(o),no=olTrackNo(o),cr=r14Cour(o),du=jnDue(o),sub=[],s=cr7Stage(o);
 if(s===4||s===5||s===6)sub.push(`<small class="r14-src" data-r14-src>${esc(r14SrcTxt(o,k))}</small>`);
 if(du&&!['done','cancel'].includes(k))sub.push(`<small class="jn-due ${du.k}" data-jn-due="${du.k}">${esc(du.text)}</small>`);
 const trk=no?`<span class="ol-trk"><button type="button" class="linkish" data-ol-track="${esc(o.id)}" title="${esc(t('olTrackTip'))}">${esc(no)}</button>${cr?`<small>${esc(cr)}</small>`:''}</span>`:'';
 return`<td class="ol-ship"><span class="pill ship-st ${OL_SH_PILL[k]||''}" data-ol-ship="${k}">${esc(t('olSh_'+k))}</span>${sub.join('')}${trk}</td>`};

/* booking: no pick / pack step any more — an order with its ERP document number in Stage 4 can be booked (Marketplace: the platform books) */
cr7Bookable=function(o){return!!o&&cr7ShipModel(o)&&liveOrder(o)&&cr7Stage(o)===4&&!!r14DocNo(o)&&!(o.shippop&&o.shippop.no)&&!['shipped','delivered'].includes(o.ship)&&!(typeof CR7_CUT!=='undefined'&&CR7_CUT[cr7Kind(o)]==='out'&&!o.goodsOutAt)};
cr7Book=function(ids){let count=0;const failed=[],errors=[];
 (ids||[]).forEach(id=>{const o=r14O(id);if(!cr7ShipCan(o)||!cr7Bookable(o))return errors.push(id);const w=fuWMS(o)||{},n=o.cr7BookTry||1,g=w.weightGrams||Math.max(300,shipPcs(o)*120);
  const r=cr7SpSend('booking.create',{orderId:o.id,dest:o.address||'',weightGrams:g,dims:w.dims||'',cod:false,courierPref:'cheapest'},'booking.create:'+o.id+':'+n,o.id);
  if(r.ok){o.shippop={no:r.res.no,courier:r.res.courier,label:r.res.label,pickup:r.res.pickup,at:Date.now(),job:r.job.id};cr7SetTracking(o,r.res.no,r.res.courier);delete o.bookFail;orderEvent(o,'cr7EvBook',r.res.courier+' · '+r.res.no);count++}
  else{o.bookFail={code:r.error,at:Date.now(),try:n};o.cr7BookTry=n+1;orderEvent(o,'cr7EvBookFail',r.error);failed.push(id)}});
 persist();return{ok:!failed.length&&!errors.length,count,failed,errors}};
/** WMS → OMS (2 values) · shipped moves Stage 4 → 5 */
function r14WmsSet(id,st){const o=r14O(id);if(!o)return{ok:false,error:'notFound'};const at=Date.now();o.r14wms={st,at};
 if(st==='shipped'&&!['shipped','delivered'].includes(o.ship)&&cr7Stage(o)===4){o.ship='shipped';o.status='processing';o.shippedAt=at}
 orderEvent(o,'r14EvWms',t('r14Wms_'+st));persist();return{ok:true}}
let R14_EV=0;
/** Courier → OMS: raw value + mapped value · the first scan moves Stage 4 → 5 · ส่งสำเร็จ = Stage 6 with POD */
function r14CourierEv(id,raw,opt){opt=opt||{};const o=r14O(id);if(!o)return{ok:false,error:'notFound'};const sp=o.shippop||{},c=opt.courier||r14Cour(o)||'Courier',map=r14Map(c,raw),at=opt.at||Date.now();
 if(!Array.isArray(o.r14trk))o.r14trk=r14Trk(o);R14_EV++;
 try{const code=R14_STD[map];if(code&&sp.no)cr7Hook({trackingNo:sp.no,status:code,reason:opt.reason||'',podAt:map==='done'?at:null});
  else if(map==='done'){o.ship='delivered';o.deliveredAt=at;o.pod={at,by:c,no:o.tracking||''};delete o.deliveryFail}}finally{R14_EV--}
 if(map!=='fail'&&map!=='ret'&&map!=='done'&&!['shipped','delivered'].includes(o.ship)&&liveOrder(o)){o.ship='shipped';o.status='processing';o.shippedAt=at}
 o.r14trk.push({at,courier:c,raw,map,reason:opt.reason||''});orderEvent(o,'r14EvCour',c+' · '+(map?t('r14S_'+map):raw));persist();return{ok:true,map}}
/* Shippop hooks from elsewhere (old mock buttons) land in the same log */
{const B=cr7Hook;cr7Hook=function(v){const r=B.apply(this,arguments);try{if(!R14_EV&&r&&r.ok&&!r.already&&v&&v.trackingNo){const o=(db.orders||[]).find(x=>x.shippop&&x.shippop.no===v.trackingNo);
  if(o){if(!Array.isArray(o.r14trk))o.r14trk=r14Trk(o).filter(e=>!(e.raw===v.status&&Math.abs((e.at||0)-Date.now())<5000));const c=r14Cour(o);o.r14trk.push({at:Date.now(),courier:c,raw:v.status,map:r14Map('*',v.status),reason:v.reason||''})}}}catch(e){console.warn('r14 hook',e)}return r}}
/** ไม่มีเลขพัสดุ (WMS shipped, no booking in OMS) → enter the courier + number by hand */
function r14SetTrack(id,courier,no){const o=r14O(id);courier=String(courier||'').trim();no=String(no||'').trim();if(!o)return{ok:false,error:'notFound'};if(!courier||!no)return{ok:false,error:'r14TrkNeed'};
 if(!cr7ShipCan(o))return{ok:false,error:'workDenied'};o.tracking=no;o.carrier=courier;o.shippop={no,courier,at:Date.now(),manual:true};orderEvent(o,'r14EvTrk',courier+' · '+no);persist();return{ok:true}}

/* ---------------------------------------------------------------- C · the document set (PO · SO · Invoice / TS · ใบปะหน้า · อื่น ๆ) */
Object.assign(dict.th,{r14D_po:'PO',r14D_so:'SO',r14D_iv:'IV',r14D_ts:'TS',r14D_label:'ปะหน้า',r14D_other:'อื่น ๆ',r14DN_po:'PO',r14DN_so:'SO',r14DN_iv:'Invoice / TS',r14DN_label:'ใบปะหน้า',r14DN_other:'เอกสารอื่น ๆ',r14DN_pod:'POD / ใบรับสินค้า',
 r14O_dn:'ใบส่งของชั่วคราว',r14O_pod:'ใบรับสินค้า / POD',r14O_req:'ใบขอเบิก',r14O_misc:'อื่น ๆ',r14Set:'⎙ พิมพ์ชุด',r14SetTip:'พิมพ์ทุกเอกสารของออเดอร์นี้ในไฟล์เดียว (PO → SO → Invoice / TS → ใบปะหน้า → อื่น ๆ)',
 r14Up:'+ Upload',r14Add:'+ เพิ่ม',r14Ds_file:'มีไฟล์ · ยังไม่พิมพ์',r14Ds_printed:'พิมพ์แล้ว ✓ · ครั้งที่ {n} · {by} · {at}',r14Ds_miss:'ต้องมีแต่ยังไม่มี — คลิกเพื่อ Upload',r14Ds_opt:'ยังไม่มีไฟล์ — คลิกเพื่อ Upload',r14Ds_na:'ไม่ใช้กับ Flow นี้',
 r14Complete:'ชุดเอกสารครบ ✓',r14Lack:'ขาด {list}',r14DocsH:'เอกสาร',r14Src_erp:'ERP',r14Src_shippop:'Shippop','r14Src_po-ticket':'PO Ticket',r14Src_upload:'อัปโหลด',r14EvPrint:'พิมพ์เอกสาร',r14EvUp:'อัปโหลดเอกสาร',r14EvDel:'ลบเอกสาร',
 r14Mock:'เอกสารจำลอง',r14PdfSep:'ไฟล์ PDF นี้รวมในเครื่องไม่ได้ — เปิดพิมพ์แยก'});
Object.assign(dict.en,{r14D_po:'PO',r14D_so:'SO',r14D_iv:'IV',r14D_ts:'TS',r14D_label:'Label',r14D_other:'Other',r14DN_po:'PO',r14DN_so:'SO',r14DN_iv:'Invoice / TS',r14DN_label:'Shipping label',r14DN_other:'Other documents',r14DN_pod:'POD / goods receipt',
 r14O_dn:'Temporary delivery note',r14O_pod:'Goods receipt / POD',r14O_req:'Requisition',r14O_misc:'Other',r14Set:'⎙ Print set',r14SetTip:'Print every document of this order in one file (PO → SO → Invoice / TS → label → other)',
 r14Up:'+ Upload',r14Add:'+ Add',r14Ds_file:'File ready · not printed',r14Ds_printed:'Printed ✓ · time {n} · {by} · {at}',r14Ds_miss:'Required but missing — click to upload',r14Ds_opt:'No file yet — click to upload',r14Ds_na:'Not used in this flow',
 r14Complete:'Document set complete ✓',r14Lack:'Missing {list}',r14DocsH:'Documents',r14Src_erp:'ERP',r14Src_shippop:'Shippop','r14Src_po-ticket':'PO Ticket',r14Src_upload:'Uploaded',r14EvPrint:'Document printed',r14EvUp:'Document uploaded',r14EvDel:'Document deleted',
 r14Mock:'Mock document',r14PdfSep:'This PDF cannot be merged here — print it on its own'});
const R14_DT=['po','so','iv','label','other'],R14_OSUB=['dn','pod','req','misc'];
const R14_REQ={MTO:['po','iv'],MTC:['po','so'],TT:['iv'],OT:['iv'],ON:['so'],NS:['iv']},R14_REQ6={MTO:['pod'],MTC:['pod'],ON:['iv']};
const R14={last:null,bu:[],pv:null,mem:new Map()};
function r14Up(){return db.r14docs||(db.r14docs=[])}
function r14Prts(){return db.r14prt||(db.r14prt={})}
function r14Use(o,ty){const ch=r4sChOf(o);if(ty==='po')return['MTO','MTC','OT'].includes(ch)||(ch==='TT'&&(!!shipPoRef(o)||r14Files(o,'po').length>0));
 if(ty==='so')return ch==='MTC'||ch==='ON';if(ty==='iv')return['MTO','TT','OT','ON','NS'].includes(ch);if(ty==='label')return!!(o.shippop&&o.shippop.no&&!o.shippop.manual);return true}
/** files that come from the systems (PO Ticket · ERP · Shippop) — no bytes in the prototype, a mock page is drawn when printed */
function r14Sys(o,ty){const d=orderDoc(o)||{},no=o.r14nofile||{},out=[],mk=(k,name,docNo,src,at,x)=>Object.assign({id:'sys:'+o.id+':'+ty+(k!=null?':'+k:''),oid:o.id,type:ty,name,no:docNo,src,sys:true,mime:'application/pdf',at:at||d.time||o.time||0},x||{});
 if(ty==='po'&&!no.po){(o.r14po||[]).forEach((f,i)=>out.push(mk(i,f.name,f.ref||shipPoRef(o),'po-ticket',f.at)));
  if(typeof r14fOrderPoFiles==='function')try{(r14fOrderPoFiles(o)||[]).forEach(f=>{if(f&&!out.some(x=>x.name===f.name))out.push(mk('tk'+(f.id||f.name),f.name,f.poRef||shipPoRef(o),'po-ticket',f.at,{ticket:f.ticket||'',url:f.url||'',ext:f.ext||''}))})}catch(e){console.warn('r14 po files',e)}}
 if(ty==='so'&&!no.so){const so=d.so||d.stNo;if(so)out.push(mk(null,so+'.pdf',so,'erp'))}
 if(ty==='iv'&&!no.iv){const v=d.invoice||d.tsNo;if(v)out.push(mk(null,v+'.pdf',v,'erp'))}
 if(ty==='label'&&o.shippop&&o.shippop.no&&!o.shippop.manual)out.push(mk(null,'label-'+o.shippop.no+'.pdf',o.shippop.no,'shippop',o.shippop.at));
 return out}
/** the current files of a type (a replaced file stays in the history only) */
function r14Files(o,ty){const U=r14Up().filter(f=>f.oid===o.id&&f.type===ty&&!f.deleted),gone=new Set(U.map(f=>f.replaces).filter(Boolean));
 return[...r14Sys(o,ty),...U].filter(f=>!gone.has(f.id))}
/** every version, oldest first: current · replaced · deleted */
function r14Hist(o,ty){const U=r14Up().filter(f=>f.oid===o.id&&f.type===ty),cur=new Set(r14Files(o,ty).map(f=>f.id));
 return[...r14Sys(o,ty),...U].map(f=>({f,state:f.deleted?'deleted':cur.has(f.id)?'current':'replaced'})).sort((a,b)=>(a.f.at||0)-(b.f.at||0))}
function r14Need(o){const ch=r4sChOf(o);return[...(R14_REQ[ch]||[]),...(cr7Stage(o)===6?(R14_REQ6[ch]||[]):[])]}
function r14Miss(o){return r14Need(o).filter(k=>k==='pod'?!r14Files(o,'other').some(f=>f.sub==='pod'):!r14Files(o,k).length)}
function r14Prt(f){const x=r14Prts()[f.id];if(x)return x;if(f.type==='label'&&f.sys){const o=r14O(f.oid),p=o&&(o.printLog||{}).label;if(p)return{n:p.n||1,by:p.by||'',at:p.at}}return null}
function r14SubName(f){return f.sub==='misc'&&f.subName?f.subName:t('r14O_'+(f.sub||'misc'))}
function r14DocName(f){if(f.type==='other')return r14SubName(f);if(f.type==='iv'){const o=r14O(f.oid);return o&&r4sChOf(o)==='NS'?'TS':'Invoice'}return t('r14DN_'+f.type)}
function r14DocSet(o){const need=r14Need(o);return R14_DT.map(ty=>{const use=r14Use(o,ty),files=use?r14Files(o,ty):[],req=need.includes(ty)||(ty==='other'&&need.includes('pod')&&!files.some(f=>f.sub==='pod'));
 const state=!use?'na':!files.length?'miss':files.every(f=>r14Prt(f))?'printed':'file';return{ty,use,files,req,state}})}
function r14LackTxt(o){return r14Miss(o).map(k=>k==='pod'?t('r14DN_pod'):k==='iv'&&r4sChOf(o)==='NS'?'TS':t('r14DN_'+k)).join(' · ')}
/** C2 · one row of small chips: [PO ✓] [SO —] [IV 🖨] [ปะหน้า 🖨] [อื่น ๆ 1] [⎙ พิมพ์ชุด] */
function r14Chips(o,D){D=D||r14DocSet(o);const id=esc(o.id),ns=r4sChOf(o)==='NS',any=D.some(x=>x.files.length);
 const c=D.map(x=>{const lab=x.ty==='iv'&&ns?t('r14D_ts'):t('r14D_'+x.ty),at=`data-r14-dc="${x.ty}" data-id="${id}" data-st="${x.state}"`;
  if(x.state==='na')return`<span class="r14-dc r14-dc-na" ${at} title="${esc(t('r14Ds_na'))}">${lab} —</span>`;
  if(x.state==='miss')return`<button type="button" class="r14-dc r14-dc-miss${x.req?' req':''}" ${at} title="${esc(t(x.req?'r14Ds_miss':'r14Ds_opt'))}" data-c5-keep>${x.ty==='other'?'+ '+lab:`${lab} <i>${t('r14Up')}</i>`}</button>`;
  const p=x.files.map(r14Prt).filter(Boolean).sort((a,b)=>(b.at||0)-(a.at||0))[0],tip=x.state==='printed'&&p?tp('r14Ds_printed',{n:p.n,by:p.by,at:r14At(p.at)}):t('r14Ds_file');
  const pod=x.ty==='other'&&x.req?' req':'';
  return`<button type="button" class="r14-dc r14-dc-${x.state}${pod}" ${at} title="${esc(tip)}" data-c5-keep>${lab}${x.ty==='other'?' '+x.files.length:''} <i>${x.state==='printed'?'✓':'🖨'}</i></button>`});
 c.push(`<button type="button" class="r14-dc r14-set" data-r14-set="${id}" title="${esc(t('r14SetTip'))}" data-c5-keep${any?'':' disabled'}>${t('r14Set')}</button>`);
 const s6=cr7Stage(o)===6?(r14Miss(o).length?`<small class="r14-lack" data-r14-lack>${esc(tp('r14Lack',{list:r14LackTxt(o)}))}</small>`:`<small class="r14-ok" data-r14-complete>${t('r14Complete')}</small>`):'';
 return`<span class="r14-chips" data-r14-chips="${id}">${c.join('')}</span>${s6}`}

/* ---------------------------------------------------------------- C3 · one PDF in the browser: system documents are drawn as A4 pages · images become pages · uploaded PDFs are merged with pdf-lib (loaded only then) */
const R14_FONT='"Noto Sans Thai","Leelawadee UI","Tahoma",sans-serif',R14_W=900,R14_H=1273;
function r14Cv(){const c=document.createElement('canvas');c.width=R14_W;c.height=R14_H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,R14_W,R14_H);g.textBaseline='alphabetic';return[c,g]}
function r14Txt(g,s,x,y,sz,w,col,max){g.font=`${w||400} ${sz}px ${R14_FONT}`;g.fillStyle=col||'#1f2433';g.fillText(String(s==null?'':s),x,y,max)}
function r14Draw(o,f){const[c,g]=r14Cv(),p=partner(o.partner)||{},ls=getOrderLines(o),cust=o.customer||p.name||'';
 if(f.type==='label'){const sp=o.shippop||{};g.strokeStyle='#1f2433';g.lineWidth=3;g.strokeRect(60,60,780,620);r14Txt(g,sp.courier||o.carrier||'Courier',90,120,34,700);r14Txt(g,'Shippop · '+t('r14DN_label'),90,156,16,400,'#667');
  let x=90;const code=String(sp.no||o.tracking||'');for(let i=0;i<code.length*4;i++){const w=1+((code.charCodeAt(i%code.length)+i)%4);g.fillStyle='#000';g.fillRect(x,190,w,110);x+=w+2;if(x>800)break}
  r14Txt(g,code,90,340,30,700);r14Txt(g,L('ผู้รับ','To'),90,400,16,600,'#667');r14Txt(g,cust,90,436,26,700,null,700);r14Txt(g,o.address||'',90,472,17,400,null,700);
  r14Txt(g,o.id+' · '+(r14DocNo(o)||''),90,530,18,400);r14Txt(g,L('ผู้ส่ง: CHARMISS · คลังสินค้า','From: CHARMISS · warehouse'),90,566,16,400,'#667');r14Txt(g,t('r14Mock'),90,650,14,400,'#999');return c}
 g.fillStyle='#1f2a44';g.fillRect(0,0,R14_W,10);r14Txt(g,'CHARMISS',56,72,30,700);r14Txt(g,L('บริษัท ชาร์มิส จำกัด','Charmiss Co., Ltd.'),56,98,14,400,'#667');
 const title={po:L('ใบสั่งซื้อจากลูกค้า','Customer purchase order'),so:L('ใบสั่งขาย','Sales order'),iv:r14DocName(f)==='TS'?L('ใบเบิกสินค้า (TS)','Stock transfer (TS)'):L('ใบกำกับภาษี / ใบแจ้งหนี้','Tax invoice'),other:r14SubName(f)}[f.type]||f.type;
 g.textAlign='right';r14Txt(g,title,R14_W-56,72,24,700);r14Txt(g,f.no||f.name||'',R14_W-56,100,16,400,'#667');g.textAlign='left';
 const rows=[[L('ออเดอร์','Order'),o.id],[L('ลูกค้า','Customer'),cust],[L('เลขเอกสาร','Document no.'),f.no||r14DocNo(o)||'—'],['PO',shipPoRef(o)||'—'],[L('วันที่','Date'),fmtDate(f.at||o.time||Date.now())]];
 rows.forEach((r,i)=>{r14Txt(g,r[0],56,160+i*30,15,600,'#667');r14Txt(g,r[1],230,160+i*30,16,400,null,600)});
 let y=340;g.fillStyle='#eef1f7';g.fillRect(56,y-24,R14_W-112,34);[['#',66],['SKU',110],[L('สินค้า','Item'),220],[L('จำนวน','Qty'),720]].forEach(([h,x])=>r14Txt(g,h,x,y,14,700));
 ls.slice(0,24).forEach((l,i)=>{y+=34;const m=(typeof opsMaster==='function'&&opsMaster(l.sku))||{};r14Txt(g,i+1,66,y,14);r14Txt(g,l.sku,110,y,14);r14Txt(g,(l.lineType==='tester'?'[Tester] ':'')+(m.name||''),220,y,14,400,null,480);r14Txt(g,n(l.qty),720,y,14)});
 r14Txt(g,t('r14Mock')+' · '+t('r14Src_'+(f.src||'upload'))+' · '+f.name,56,R14_H-50,13,400,'#999',R14_W-112);return c}
function r14NoteCv(f,msg){const[c]=r14Cv(),g=c.getContext('2d');r14Txt(g,f.name,60,120,24,700,null,780);r14Txt(g,msg,60,170,18,400,'#a33',780);return c}
function r14Jpeg(c){const u=c.toDataURL('image/jpeg',0.82),b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return{jpg:a,w:c.width,h:c.height}}
function r14ImgCv(blob){return new Promise(res=>{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>{const[c,g]=r14Cv(),k=Math.min((R14_W-60)/im.width,(R14_H-60)/im.height),w=im.width*k,h=im.height*k;g.drawImage(im,(R14_W-w)/2,(R14_H-h)/2,w,h);URL.revokeObjectURL(u);res(c)};im.onerror=()=>{URL.revokeObjectURL(u);res(null)};im.src=u})}
/** a minimal PDF writer: one JPEG per A4 page (no library needed) */
function r14Pdf(P){const enc=new TextEncoder(),parts=[],offs=[];let len=0;const put=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length};
 const obj=(id,body)=>{offs[id]=len;put(id+' 0 obj\n'+body+'\nendobj\n')},W=595.28,H=841.89;put('%PDF-1.4\n%âãÏÓ\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Kids [${P.map((p,i)=>(3+3*i)+' 0 R').join(' ')}] /Count ${P.length} >>`);
 P.forEach((p,i)=>{const pid=3+3*i,cid=pid+1,iid=pid+2,cs=`q ${W} 0 0 ${H} 0 0 cm /Im${i} Do Q`;
  obj(pid,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im${i} ${iid} 0 R >> >> /Contents ${cid} 0 R >>`);obj(cid,`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
  offs[iid]=len;put(`${iid} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`);put(p.jpg);put('\nendstream\nendobj\n')});
 const xo=len,cnt=3+3*P.length;put(`xref\n0 ${cnt}\n0000000000 65535 f \n`);for(let i=1;i<cnt;i++)put(String(offs[i]).padStart(10,'0')+' 00000 n \n');put(`trailer\n<< /Size ${cnt} /Root 1 0 R >>\nstartxref\n${xo}\n%%EOF\n`);
 const out=new Uint8Array(len);let k=0;parts.forEach(b=>{out.set(b,k);k+=b.length});return out}
let r14LibP=null;
function r14PdfLib(){if(window.PDFLib)return Promise.resolve(window.PDFLib);if(r14LibP)return r14LibP;
 r14LibP=new Promise(res=>{const src=['https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js','https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js'];let i=0;
  const next=()=>{if(i>=src.length)return res(null);const s=document.createElement('script');s.src=src[i++];const to=setTimeout(()=>{s.onload=s.onerror=null;next()},8000);s.onload=()=>{clearTimeout(to);res(window.PDFLib||null)};s.onerror=()=>{clearTimeout(to);next()};document.head.appendChild(s)};next()}).then(L=>{if(!L)r14LibP=null;return L});return r14LibP}
/* uploaded bytes: this browser only (IndexedDB) — the prototype keeps the file record like the PO attachments, nothing leaves the machine */
let r14DbP=null;
function r14Idb(){if(r14DbP)return r14DbP;r14DbP=new Promise(res=>{try{const rq=indexedDB.open('charmiss-docs',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('files');rq.onsuccess=()=>res(rq.result);rq.onerror=()=>res(null)}catch(e){res(null)}});return r14DbP}
async function r14Put(id,blob){const d=await r14Idb();if(!d)return false;return new Promise(res=>{try{const tx=d.transaction('files','readwrite');tx.objectStore('files').put(blob,id);tx.oncomplete=()=>res(true);tx.onerror=()=>res(false)}catch(e){res(false)}})}
async function r14Get(id){if(R14.mem.has(id))return R14.mem.get(id);const d=await r14Idb();if(!d)return null;return new Promise(res=>{try{const rq=d.transaction('files').objectStore('files').get(id);rq.onsuccess=()=>res(rq.result||null);rq.onerror=()=>res(null)}catch(e){res(null)}})}
async function r14Blob(f){if(!f.sys)return r14Get(f.id);if(f.url&&/^(data:|blob:)/.test(f.url)){try{const b=await(await fetch(f.url)).blob();if(/pdf|image\//.test(b.type))return b}catch(e){}}return null}
async function r14Build(parts){const items=[];for(const p of parts){const b=await r14Blob(p.f);items.push({p,b,pdf:!!b&&(/pdf/.test(b.type)||/\.pdf$/i.test(p.f.name)),img:!!b&&/^image\//.test(b.type)})}
 const page=async x=>{if(x.img){const c=await r14ImgCv(x.b);if(c)return r14Jpeg(c)}if(x.pdf)return r14Jpeg(r14NoteCv(x.p.f,t('r14PdfSep')));return r14Jpeg(r14Draw(x.p.o,x.p.f))};
 const Lib=items.some(x=>x.pdf)?await r14PdfLib():null;
 if(Lib){const out=await Lib.PDFDocument.create();for(const x of items){if(x.pdf){try{const src=await Lib.PDFDocument.load(await x.b.arrayBuffer(),{ignoreEncryption:true}),cp=await out.copyPages(src,src.getPageIndices());cp.forEach(pg=>out.addPage(pg));continue}catch(e){console.warn('r14 merge',e)}}
   const j=await page(x),im=await out.embedJpg(j.jpg),pg=out.addPage([595.28,841.89]);pg.drawImage(im,{x:0,y:0,width:595.28,height:841.89})}
  return{blob:new Blob([await out.save()],{type:'application/pdf'}),pages:out.getPageCount(),lib:true,sep:0}}
 const P=[];for(const x of items)P.push(await page(x));return{blob:new Blob([r14Pdf(P)],{type:'application/pdf'}),pages:P.length,lib:false,sep:items.filter(x=>x.pdf).length}}

/* ---------------------------------------------------------------- C3 · print jobs (every print is logged per document: who · when · time no.) */
Object.assign(dict.th,{r14PrH:'พิมพ์เอกสาร',r14PrAllH:'พิมพ์ {d} ทั้งหมดตามตัวกรอง',r14PrSum:'รวม {n} ไฟล์ · ข้าม {m} ออเดอร์ที่ไม่มีไฟล์',r14PrGo:'พิมพ์ {n} ไฟล์',r14PrNone:'ไม่มีไฟล์ให้พิมพ์',r14PrErr:'สร้าง PDF ไม่สำเร็จ',
 r14PrDone:'PDF รวม {n} ไฟล์ · {p} หน้า',r14PrPrint:'🖨 พิมพ์',r14PrDl:'⤓ ดาวน์โหลด',r14PrBusy:'กำลังรวมไฟล์…',r14PrSep:'{n} ไฟล์ PDF ที่อัปโหลดรวมไม่ได้ (ออฟไลน์) — หน้าแทนบอกให้พิมพ์แยก',
 r14BpH:'พิมพ์เอกสาร · เลือก {n} ออเดอร์',r14BpOrd:'เรียง',r14Bp_order:'ตามออเดอร์ (ออเดอร์ 1 ครบทุกเอกสาร → ออเดอร์ 2 …)',r14Bp_type:'ตามประเภท (PO ทั้งหมด → SO ทั้งหมด → …)',r14BpSkip:'ข้ามเอกสารที่พิมพ์แล้ว',
 r14BpMiss:'ไม่มีไฟล์: {list}',r14BpMissN:'{n} ออเดอร์ขาด {d}',r14BpList:'ดูรายการ',r14BpNoMiss:'ทุกออเดอร์มีไฟล์ครบตามที่เลือก',r14BulkPrint:'⎙ พิมพ์เอกสาร…',r14PrAllL:'พิมพ์ทั้งหมดตามตัวกรอง',
 r14PvH:'{d} · {id}',r14PvHist:'🕘 ประวัติไฟล์',r14PvRep:'⇄ แทนที่ไฟล์',r14PvDel:'ลบ',r14PvNoBytes:'ไฟล์ต้นฉบับอยู่ในเครื่องที่อัปโหลด — แสดงหน้าจำลอง',r14Hs_current:'ใช้อยู่',r14Hs_replaced:'ถูกแทนที่',r14Hs_deleted:'ลบแล้ว',
 r14HsBy:'{by} · {at}',r14PvSrc:'ที่มา',r14PvVer:'เวอร์ชัน',r14PvPrinted:'พิมพ์แล้ว {n} ครั้ง'});
Object.assign(dict.en,{r14PrH:'Print documents',r14PrAllH:'Print every {d} in this filter',r14PrSum:'{n} files · {m} orders without a file are skipped',r14PrGo:'Print {n} files',r14PrNone:'No file to print',r14PrErr:'Could not build the PDF',
 r14PrDone:'One PDF · {n} files · {p} pages',r14PrPrint:'🖨 Print',r14PrDl:'⤓ Download',r14PrBusy:'Merging files…',r14PrSep:'{n} uploaded PDFs could not be merged (offline) — a page says to print them on their own',
 r14BpH:'Print documents · {n} orders selected',r14BpOrd:'Order',r14Bp_order:'By order (order 1 all documents → order 2 …)',r14Bp_type:'By type (all PO → all SO → …)',r14BpSkip:'Skip documents already printed',
 r14BpMiss:'No file: {list}',r14BpMissN:'{n} orders miss {d}',r14BpList:'Show',r14BpNoMiss:'Every order has the selected files',r14BulkPrint:'⎙ Print documents…',r14PrAllL:'Print all in this filter',
 r14PvH:'{d} · {id}',r14PvHist:'🕘 File history',r14PvRep:'⇄ Replace file',r14PvDel:'Delete',r14PvNoBytes:'The original file is on the computer that uploaded it — a mock page is shown',r14Hs_current:'In use',r14Hs_replaced:'Replaced',r14Hs_deleted:'Deleted',
 r14HsBy:'{by} · {at}',r14PvSrc:'Source',r14PvVer:'Version',r14PvPrinted:'Printed {n} times'});
function r14Me(){if(!session)return'';const P=typeof fuProfiles!=='undefined'?fuProfiles:[],p=P.find(x=>x.id===session.userId||x.id===session.profile);if(session.root)return t('r14Root');return(p&&p.name)||session.userId||session.role||''}
dict.th.r14Root='ผู้ดูแลระบบ';dict.en.r14Root='System admin';
/** the files of rows in print order: by order (each order PO → SO → IV/TS → label → other) or by type (all PO → all SO → …) */
function r14Order(rows,types,mode,skipPrinted){const T=R14_DT.filter(x=>types.includes(x)),out=[],of=(r,ty)=>{const D=(r.docs||r14DocSet(r.o)).find(x=>x.ty===ty);return D&&D.use?D.files.filter(f=>!(skipPrinted&&r14Prt(f))):[]};
 if(mode==='type')T.forEach(ty=>rows.forEach(r=>of(r,ty).forEach(f=>out.push({o:r.o,f}))));else rows.forEach(r=>T.forEach(ty=>of(r,ty).forEach(f=>out.push({o:r.o,f}))));return out}
function r14LogPrint(parts){const L=r14Prts(),by=r14Me(),at=Date.now();parts.forEach(({o,f})=>{const x=L[f.id];L[f.id]={n:((x&&x.n)||0)+1,by,at};
 if(f.type==='label'&&f.sys){o.printLog||={};const pr=o.printLog.label;o.printLog.label={at,by:(session&&session.role)||'',n:((pr&&pr.n)||0)+1}}orderEvent(o,'r14EvPrint',r14DocName(f)+' · '+(f.no||f.name))});persist()}
async function r14PrintParts(parts,title){if(!parts.length){toast(t('r14PrNone'));return null}r14LogPrint(parts);
 const job={at:Date.now(),title:title||t('r14PrH'),parts:parts.map(({o,f})=>({oid:o.id,type:f.type,fid:f.id,name:f.name})),busy:true};R14.last=job;
 showModal(`<div class="dialogbody r14-dlg r14-pdf" data-r14-pdf><h2>⎙ ${esc(job.title)}</h2><p class="muted" data-r14-pdfst>${t('r14PrBusy')}</p></div>`);bindClose();r14After();
 try{const b=await r14Build(parts);Object.assign(job,{pages:b.pages,size:b.blob.size,lib:b.lib,sep:b.sep,busy:false,url:URL.createObjectURL(b.blob)});job.head=new TextDecoder().decode(new Uint8Array(await b.blob.slice(0,5).arrayBuffer()));
  const box=document.querySelector('#modal [data-r14-pdf]');if(box)box.innerHTML=`<h2>⎙ ${esc(job.title)}</h2><p data-r14-pdfst="ok">${esc(tp('r14PrDone',{n:parts.length,p:job.pages}))}${job.sep?` · <span class="bad">${esc(tp('r14PrSep',{n:job.sep}))}</span>`:''}</p>
   <ol class="r14-plist" data-r14-plist>${parts.slice(0,60).map(({o,f})=>`<li data-fid="${esc(f.id)}" data-ty="${f.type}">${esc(o.id)} · <b>${esc(r14DocName(f))}</b> · ${esc(f.no||f.name)}</li>`).join('')}${parts.length>60?`<li>…</li>`:''}</ol>
   ${window.SupUAT||window.UAT_HEADLESS?'':`<iframe class="r14-frame" src="${job.url}" title="PDF" data-r14-frame></iframe>`}
   <div class="r14-btns"><button type="button" class="primary" data-r14-pdfprint>${t('r14PrPrint')}</button><a class="button" href="${job.url}" download="charmiss-docs-${dateKey(Date.now()).replace(/-/g,'')}.pdf" data-r14-pdfdl>${t('r14PrDl')}</a><button type="button" data-close>${t('r14Close')}</button></div>`;bindClose()}
 catch(e){console.warn('r14 print',e);Object.assign(job,{busy:false,error:String(e)});toast(t('r14PrErr'))}return job}
function r14PrintSet(oid){const o=r14O(oid);if(!o)return null;return r14PrintParts(r14Order([{o}],R14_DT,'order',false),tp('r14PvH',{d:t('r14Set').replace('⎙ ',''),id:oid}))}
/** C3.1 · header buttons PO (n) … print every file of one type in the filtered rows, after a confirm */
function r14AskType(ty){const rows=r4sRows(),P=r14Order(rows,[ty],'order',false),withF=new Set(P.map(x=>x.o.id)),m=rows.length-withF.size,d=t('r14DN_'+ty);
 showModal(`<div class="dialogbody r14-dlg" data-r14-ask="${ty}"><h2>⎙ ${esc(tp('r14PrAllH',{d}))}</h2><p data-r14-sum data-n="${P.length}" data-m="${m}">${esc(tp('r14PrSum',{n:n(P.length),m:n(m)}))}</p>
 <div class="r14-btns"><button type="button" data-close>${t('r14Cancel')}</button><button type="button" class="primary" data-r14-askok="${ty}" ${P.length?'':'disabled'}>${esc(tp('r14PrGo',{n:n(P.length)}))}</button></div></div>`);bindClose()}
/** C3.2 · selected rows → dialog: types · order · skip printed · what is missing */
function r14BpState(){const box=document.querySelector('#modal [data-r14-bp]');if(!box)return null;return{types:[...box.querySelectorAll('[data-r14-bpty]:checked')].map(x=>x.dataset.r14Bpty),mode:(box.querySelector('[name=r14bpmode]:checked')||{}).value||'order',skip:!!(box.querySelector('[data-r14-bpskip]')||{}).checked}}
function r14BpRows(){return r4sSelRows(r4sAll()).sort((a,b)=>r4sRows().indexOf(a)-r4sRows().indexOf(b))}
function r14AskBulk(){const S=r14BpRows();if(!S.length)return;const cnt=ty=>r14Order(S,[ty],'order',false).length,def=['po','so','iv'];
 showModal(`<div class="dialogbody r14-dlg r14-bp" data-r14-bp><h2>⎙ ${esc(tp('r14BpH',{n:S.length}))}</h2>
 <div class="r14-bpty">${R14_DT.map(ty=>`<label><input type="checkbox" data-r14-bpty="${ty}" ${def.includes(ty)?'checked':''}> ${esc(t('r14DN_'+ty))} (<b data-r14-bpn="${ty}">${n(cnt(ty))}</b>)</label>`).join('')}</div>
 <div class="r14-bpord"><b>${t('r14BpOrd')}:</b> <label><input type="radio" name="r14bpmode" value="order" checked> ${t('r14Bp_order')}</label><label><input type="radio" name="r14bpmode" value="type"> ${t('r14Bp_type')}</label></div>
 <label class="r14-bpskip"><input type="checkbox" data-r14-bpskip> ${t('r14BpSkip')}</label><div class="r14-bpmiss" data-r14-bpmiss></div>
 <div class="r14-btns"><button type="button" data-close>${t('r14Cancel')}</button><button type="button" class="primary" data-r14-bpok></button></div></div>`);bindClose();r14BpRefresh()}
function r14BpRefresh(){const st=r14BpState();if(!st)return;const S=r14BpRows(),P=r14Order(S,st.types,st.mode,st.skip),box=document.querySelector('#modal [data-r14-bp]');
 const miss=st.types.map(ty=>({ty,os:S.filter(r=>{const D=r.docs.find(x=>x.ty===ty);return D&&D.use&&!D.files.length})})).filter(x=>x.os.length);
 box.querySelector('[data-r14-bpmiss]').innerHTML=miss.length?`<p>${esc(tp('r14BpMiss',{list:miss.map(x=>tp('r14BpMissN',{n:x.os.length,d:t('r14DN_'+x.ty)})).join(' · ')}))} <details><summary>${t('r14BpList')}</summary><ul>${miss.map(x=>x.os.map(r=>`<li>${esc(r.id)} · ${esc(t('r14DN_'+x.ty))}</li>`).join('')).join('')}</ul></details></p>`:`<p class="muted">${t('r14BpNoMiss')}</p>`;
 const b=box.querySelector('[data-r14-bpok]');b.textContent=tp('r14PrGo',{n:n(P.length)});b.dataset.n=P.length;b.disabled=!P.length}

/* ---------------------------------------------------------------- D · upload later (PDF · JPG · PNG ≤ 10 MB · Stage 4–6) */
Object.assign(dict.th,{r14UpH:'อัปโหลด {d} · {id}',r14UpRepH:'แทนที่ไฟล์ {d} · {id}',r14UpFile:'ไฟล์',r14UpHint:'PDF · JPG · PNG · ไม่เกิน 10 MB',r14UpSub:'ชนิดเอกสาร',r14UpName:'ชื่อเอกสาร',r14UpGo:'อัปโหลด',r14UpOk:'อัปโหลดแล้ว: {name}',
 r14UpDenied:'อัปโหลดได้เฉพาะ Admin · คลัง · บัญชี',r14UpStage:'อัปโหลดได้เฉพาะ Stage 4–6',r14UpType:'รับเฉพาะ PDF · JPG · PNG',r14UpSize:'ไฟล์ใหญ่เกิน 10 MB',r14UpPick:'เลือกไฟล์ก่อน',
 r14DelH:'ลบไฟล์ {name}',r14DelWhy:'เหตุผล (จำเป็น)',r14DelGo:'ลบไฟล์',r14DelNeed:'ใส่เหตุผลก่อนลบ',r14DelDenied:'ลบได้เฉพาะผู้อัปโหลด / ผู้ดูแลระบบ · ไฟล์จากระบบลบไม่ได้ (แทนที่ได้)',r14DelOk:'ลบไฟล์แล้ว (เก็บในประวัติ)',
 r14BuH:'อัปโหลดเอกสาร',r14BuBtn:'⤒ อัปโหลดเอกสาร',r14BuHint:'ลากหลายไฟล์มาวาง — ระบบจับคู่จากชื่อไฟล์ที่มีเลขออเดอร์ / เลข PO / เลขเอกสาร (IV · SO · TS · ST) และเดาประเภทจากเลขที่พบ',r14BuDrop:'ลากไฟล์มาวาง หรือคลิกเพื่อเลือก',
 r14BuC_file:'ไฟล์',r14BuC_order:'ออเดอร์',r14BuC_type:'ประเภท',r14BuC_st:'สถานะจับคู่',r14Bu_ok:'จับคู่แล้ว',r14Bu_multi:'หลายออเดอร์ — เลือก',r14Bu_none:'ไม่พบ — เลือกเอง',r14Bu_set:'เลือกเองแล้ว',r14Bu_bad:'ไฟล์ใช้ไม่ได้',
 r14BuPickO:'— เลือกออเดอร์ —',r14BuGo:'ยืนยันอัปโหลด {n} ไฟล์',r14BuDone:'อัปโหลดแล้ว {n} ไฟล์'});
Object.assign(dict.en,{r14UpH:'Upload {d} · {id}',r14UpRepH:'Replace {d} · {id}',r14UpFile:'File',r14UpHint:'PDF · JPG · PNG · up to 10 MB',r14UpSub:'Document kind',r14UpName:'Document name',r14UpGo:'Upload',r14UpOk:'Uploaded: {name}',
 r14UpDenied:'Only Admin · Warehouse · Accounting can upload',r14UpStage:'Upload is for Stage 4–6',r14UpType:'PDF · JPG · PNG only',r14UpSize:'The file is over 10 MB',r14UpPick:'Choose a file first',
 r14DelH:'Delete {name}',r14DelWhy:'Reason (required)',r14DelGo:'Delete file',r14DelNeed:'Give a reason first',r14DelDenied:'Only the uploader / system admin can delete · system files cannot be deleted (replace them)',r14DelOk:'File deleted (kept in the history)',
 r14BuH:'Upload documents',r14BuBtn:'⤒ Upload documents',r14BuHint:'Drop many files — they are matched by the order no. / PO no. / document no. (IV · SO · TS · ST) in the file name, and the type is guessed from the number found',r14BuDrop:'Drop files here or click to choose',
 r14BuC_file:'File',r14BuC_order:'Order',r14BuC_type:'Type',r14BuC_st:'Match',r14Bu_ok:'Matched',r14Bu_multi:'Several orders — choose',r14Bu_none:'Not found — choose',r14Bu_set:'Chosen',r14Bu_bad:'File not accepted',
 r14BuPickO:'— choose an order —',r14BuGo:'Upload {n} files',r14BuDone:'{n} files uploaded'});
function r14CanUp(){return!!session&&(!!session.root||['admin','salesAdmin','warehouse','finance'].includes(session.role))}
function r14CanDel(f){return!!session&&!!f&&!f.sys&&!f.seedSys&&(!!session.root||session.role==='admin'||f.by===session.userId)}
function r14Check(o,file){if(!o)return'notFound';if(!r14CanUp())return'r14UpDenied';const s=cr7Stage(o);if(!(s===4||s===5||s===6))return'r14UpStage';
 const ext=(String(file&&file.name||'').match(/\.([a-z0-9]+)$/i)||[,''])[1].toLowerCase();if(!['pdf','jpg','jpeg','png'].includes(ext))return'r14UpType';if((file.size||0)>10*1024*1024)return'r14UpSize';return''}
function r14Upload(oid,ty,file,opt){opt=opt||{};const o=r14O(oid),err=!file?'r14UpPick':r14Check(o,file);if(err)return{ok:false,error:err};if(!R14_DT.includes(ty))return{ok:false,error:'r14UpType'};
 const name=String(file.name).slice(0,160),ext=(name.match(/\.([a-z0-9]+)$/i)||[,''])[1].toLowerCase(),id='doc-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
 const sub=ty==='other'?(R14_OSUB.includes(opt.sub)?opt.sub:'misc'):'';
 const f={id,oid,type:ty,sub,subName:sub==='misc'?String(opt.subName||'').trim().slice(0,60):'',name,size:file.size||0,mime:file.type||(ext==='pdf'?'application/pdf':'image/'+(ext==='png'?'png':'jpeg')),src:'upload',by:session.userId||session.role,byName:r14Me(),at:Date.now(),replaces:opt.replaces||''};
 R14.mem.set(id,file);r14Put(id,file);r14Up().push(f);orderEvent(o,'r14EvUp',r14DocName(f)+' · '+name);persist();return{ok:true,file:f}}
function r14Del(fid,why){const f=r14Up().find(x=>x.id===fid);why=String(why||'').trim();if(!f||!r14CanDel(f))return{ok:false,error:'r14DelDenied'};if(!why)return{ok:false,error:'r14DelNeed'};
 f.deleted={by:r14Me(),at:Date.now(),why:why.slice(0,200)};const o=r14O(f.oid);if(o)orderEvent(o,'r14EvDel',f.name+' · '+why);persist();return{ok:true}}
function r14AskUp(oid,ty,rep){const o=r14O(oid);if(!o)return;const err=r14Check(o,{name:'x.pdf',size:0});if(err)return toast(t(err));const d=ty==='iv'&&r4sChOf(o)==='NS'?'TS':t('r14DN_'+ty);
 showModal(`<div class="dialogbody r14-dlg" data-r14-up="${esc(oid)}|${ty}|${esc(rep||'')}"><h2>⤒ ${esc(tp(rep?'r14UpRepH':'r14UpH',{d,id:oid}))}</h2>
 ${ty==='other'?`<label class="r14-fld">${t('r14UpSub')} <select data-r14-upsub>${R14_OSUB.map(k=>`<option value="${k}" ${k===(rep?((r14Up().find(x=>x.id===rep)||{}).sub||'dn'):'dn')?'selected':''}>${esc(t('r14O_'+k))}</option>`).join('')}</select></label><label class="r14-fld" data-r14-upnamebox>${t('r14UpName')} <input type="text" data-r14-upname maxlength="60"></label>`:''}
 <label class="r14-fld">${t('r14UpFile')} <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" data-r14-upfile></label><p class="muted small">${t('r14UpHint')}</p><p class="bad small" data-r14-uperr></p>
 <div class="r14-btns"><button type="button" data-close>${t('r14Cancel')}</button><button type="button" class="primary" data-r14-upok>${t('r14UpGo')}</button></div></div>`);bindClose()}
function r14DoUp(box){const[oid,ty,rep]=String(box.dataset.r14Up).split('|'),inp=box.querySelector('[data-r14-upfile]'),file=inp&&inp.files&&inp.files[0];
 const r=r14Upload(oid,ty,file,{sub:(box.querySelector('[data-r14-upsub]')||{}).value,subName:(box.querySelector('[data-r14-upname]')||{}).value,replaces:rep||''});
 if(!r.ok){const e=box.querySelector('[data-r14-uperr]');if(e)e.textContent=t(r.error);return r}const m=document.getElementById('modal');if(m&&m.open)m.close();toast(tp('r14UpOk',{name:r.file.name}));r14After();return r}
/** after any change: repaint the page + the order panel */
function r14After(){try{render()}catch(e){}try{if(typeof r7pRefresh==='function')r7pRefresh()}catch(e){}try{if(typeof shipDwRefresh==='function')shipDwRefresh()}catch(e){}}

/* preview: one type of one order — file list · page · พิมพ์ · ดาวน์โหลด · แทนที่ไฟล์ · ประวัติไฟล์ */
function r14Preview(oid,ty,fid){const o=r14O(oid);if(!o)return;const F=r14Files(o,ty);if(!F.length)return r14AskUp(oid,ty);const f=F.find(x=>x.id===fid)||F[0],d=ty==='iv'&&r4sChOf(o)==='NS'?'TS':t('r14DN_'+ty);R14.pv={oid,ty,fid:f.id};
 const H=r14Hist(o,ty),row=x=>{const p=r14Prt(x);return`<li class="${x.id===f.id?'on':''}"><button type="button" class="linkish" data-r14-pvsel="${esc(x.id)}">${esc(x.type==='other'?r14SubName(x)+' · '+x.name:x.name)}</button><small>${esc(t('r14Src_'+(x.src||'upload')))}${x.byName?' · '+esc(x.byName):''} · ${esc(r14At(x.at))}${p?' · '+esc(tp('r14PvPrinted',{n:p.n})):''}</small>${r14CanDel(x)?`<button type="button" class="quiet r14-del" data-r14-del="${esc(x.id)}">${t('r14PvDel')}</button>`:''}</li>`};
 showModal(`<div class="dialogbody r14-dlg r14-pv" data-r14-pv="${esc(oid)}|${ty}"><h2>${esc(tp('r14PvH',{d,id:oid}))}</h2><ul class="r14-pvl">${F.map(row).join('')}</ul>
 <div class="r14-pvbox" data-r14-pvbox><p class="muted">${t('r14PrBusy')}</p></div>
 <div class="r14-btns"><button type="button" class="primary" data-r14-pvprint>${t('r14PrPrint')}</button><button type="button" data-r14-pvdl>${t('r14PrDl')}</button>${r14CanUp()?`<button type="button" data-r14-pvrep>${t('r14PvRep')}</button>`:''}<button type="button" data-r14-pvhist>${t('r14PvHist')}</button>${ty==='other'&&r14CanUp()?`<button type="button" data-r14-pvadd>${t('r14Add')}</button>`:''}<button type="button" data-close>${t('r14Close')}</button></div>
 <div class="r14-hist" data-r14-hist hidden><table><thead><tr><th>${t('r14PvVer')}</th><th>${t('r14UpFile')}</th><th>${t('r14PvSrc')}</th><th></th></tr></thead><tbody>${H.map((h,i)=>`<tr data-r14-hs="${h.state}"><td>v${i+1}</td><td>${esc(h.f.name)}</td><td>${esc(t('r14Src_'+(h.f.src||'upload')))} · ${esc(tp('r14HsBy',{by:h.f.byName||'—',at:r14At(h.f.at)}))}${h.f.deleted?` · ${esc(h.f.deleted.why)}`:''}</td><td><span class="pill">${t('r14Hs_'+h.state)}</span></td></tr>`).join('')}</tbody></table></div></div>`);bindClose();r14PvShow(o,f)}
async function r14PvShow(o,f){const box=document.querySelector('#modal [data-r14-pvbox]');if(!box)return;const b=await r14Blob(f);if(!document.body.contains(box))return;
 if(b&&/^image\//.test(b.type)){box.innerHTML=`<img alt="${esc(f.name)}" src="${URL.createObjectURL(b)}">`;return}
 if(b&&/pdf/.test(b.type)){box.innerHTML=window.SupUAT||window.UAT_HEADLESS?`<p data-r14-pvpdf>${esc(f.name)}</p>`:`<iframe class="r14-frame" title="${esc(f.name)}" src="${URL.createObjectURL(b)}"></iframe>`;return}
 box.innerHTML=`${!f.sys?`<p class="muted small">${t('r14PvNoBytes')}</p>`:''}<img alt="${esc(f.name)}" data-r14-pvimg src="${r14Draw(o,f).toDataURL('image/jpeg',0.8)}">`}
async function r14Download(o,f){const b=(await r14Blob(f))||(await r14Build([{o,f}])).blob,a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.sys?String(f.name).replace(/\.\w+$/,'')+'.pdf':f.name;if(!window.SupUAT&&!window.UAT_HEADLESS)a.click();return a.download}
function r14AskDel(fid){const f=r14Up().find(x=>x.id===fid);if(!f||!r14CanDel(f))return toast(t('r14DelDenied'));
 showModal(`<div class="dialogbody r14-dlg" data-r14-delbox="${esc(fid)}"><h2>${esc(tp('r14DelH',{name:f.name}))}</h2><label class="r14-fld">${t('r14DelWhy')} <input type="text" data-r14-delwhy maxlength="200"></label><p class="bad small" data-r14-delerr></p>
 <div class="r14-btns"><button type="button" data-close>${t('r14Cancel')}</button><button type="button" class="danger" data-r14-delok>${t('r14DelGo')}</button></div></div>`);bindClose()}

/* D2 · many files: match by order no. / PO no. / document no. in the file name */
function r14Guess(name){const N=String(name||'').toUpperCase(),hits=[];
 r4sAll().forEach(r=>{const o=r.o,d=orderDoc(o)||{};[[o.id,'other'],[shipPoRef(o),'po'],[d.invoice,'iv'],[d.tsNo,'iv'],[d.so,'so'],[d.stNo,'so']].forEach(([v,ty])=>{if(v&&String(v).length>=5&&N.includes(String(v).toUpperCase()))hits.push({oid:o.id,ty})})});
 const ids=[...new Set(hits.map(h=>h.oid))],tyOf=H=>(H.find(x=>x.ty!=='other')||H[0]||{}).ty;
 const guess=/(^|[^A-Z])(IV|INV|TS)[-_ ]?\d/.test(N)?'iv':/(^|[^A-Z])(SO|ST)[-_ ]?\d/.test(N)?'so':/(^|[^A-Z])PO[-_ ]?/.test(N)?'po':/POD|RECEIPT|ใบรับ/.test(N)?'other':'';
 if(ids.length===1)return{st:'ok',oid:ids[0],ty:tyOf(hits)||guess||'other',cands:ids};if(ids.length>1)return{st:'multi',oid:'',ty:tyOf(hits)||guess||'other',cands:ids};return{st:'none',oid:'',ty:guess||'other',cands:[]}}
function r14AskBulkUp(){if(!r14CanUp())return toast(t('r14UpDenied'));R14.bu=[];
 showModal(`<div class="dialogbody r14-dlg r14-bu" data-r14-bu><h2>${t('r14BuBtn')}</h2><p class="muted small">${t('r14BuHint')}</p>
 <label class="r14-drop" data-r14-drop><input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" data-r14-bufiles><span>${t('r14BuDrop')}</span><small>${t('r14UpHint')}</small></label>
 <div class="r14-butab" data-r14-butab></div><div class="r14-btns"><button type="button" data-close>${t('r14Cancel')}</button><button type="button" class="primary" data-r14-buok disabled>${esc(tp('r14BuGo',{n:0}))}</button></div></div>`);bindClose()}
function r14BuAdd(files){[...(files||[])].forEach(file=>{const g=r14Guess(file.name),bad=(()=>{const ext=(String(file.name).match(/\.([a-z0-9]+)$/i)||[,''])[1].toLowerCase();return!['pdf','jpg','jpeg','png'].includes(ext)?'r14UpType':(file.size||0)>10*1024*1024?'r14UpSize':''})();
  R14.bu.push({file,oid:g.oid,ty:g.ty,st:bad?'bad':g.st,why:bad,cands:g.cands,sub:'dn'})});r14BuPaint()}
function r14BuPaint(){const box=document.querySelector('#modal [data-r14-bu]');if(!box)return;const A=r4sAll(),opt=(b)=>{const c=b.cands.length?b.cands:A.map(r=>r.id);return`<option value="">${t('r14BuPickO')}</option>${c.map(id=>`<option value="${esc(id)}" ${b.oid===id?'selected':''}>${esc(id)}${(()=>{const o=r14O(id);return o?' · '+esc((o.customer||(partner(o.partner)||{}).name||'').slice(0,24)):''})()}</option>`).join('')}${b.cands.length?`<option value="*">…</option>`:''}`};
 const ok=R14.bu.filter(b=>b.st!=='bad'&&b.oid&&b.ty);
 box.querySelector('[data-r14-butab]').innerHTML=R14.bu.length?`<table><thead><tr><th>${t('r14BuC_file')}</th><th>${t('r14BuC_order')}</th><th>${t('r14BuC_type')}</th><th>${t('r14BuC_st')}</th></tr></thead><tbody>${R14.bu.map((b,i)=>`<tr data-r14-bur="${i}" data-st="${b.st}">
  <td>${esc(b.file.name)}</td><td>${b.st==='bad'?'—':`<select data-r14-buo="${i}">${opt(b)}</select>`}</td><td>${b.st==='bad'?'—':`<select data-r14-buty="${i}">${R14_DT.filter(x=>x!=='label').map(x=>`<option value="${x}" ${b.ty===x?'selected':''}>${esc(t('r14DN_'+x))}</option>`).join('')}</select>${b.ty==='other'?`<select data-r14-busub="${i}">${R14_OSUB.map(k=>`<option value="${k}" ${b.sub===k?'selected':''}>${esc(t('r14O_'+k))}</option>`).join('')}</select>`:''}`}</td>
  <td><span class="pill r14-bu-${b.st}" data-r14-bust="${b.st}">${esc(b.st==='bad'?t(b.why):t('r14Bu_'+b.st))}</span></td></tr>`).join('')}</tbody></table>`:'';
 const go=box.querySelector('[data-r14-buok]');go.textContent=tp('r14BuGo',{n:n(ok.length)});go.dataset.n=ok.length;go.disabled=!ok.length}
function r14BuGo(){let k=0;R14.bu.forEach(b=>{if(b.st==='bad'||!b.oid||!b.ty)return;const r=r14Upload(b.oid,b.ty,b.file,{sub:b.sub});if(r.ok){k++;b.done=r.file.id}else{b.st='bad';b.why=r.error}});
 if(R14.bu.every(b=>b.done||b.st==='bad')){const m=document.getElementById('modal');if(m&&m.open)m.close()}else r14BuPaint();toast(tp('r14BuDone',{n:k}));r14After();return k}

/* mock mode: simulate WMS / Courier events · ไม่มีเลขพัสดุ: enter the number by hand · settings: เลยรอบรับ hours + courier mapping */
function r14MockOpts(o){const s=cr7Stage(o),c=r14Cour(o)||'Flash Express',ev=std=>({k:'c:'+std,label:`${c} · ${t('r14S_'+std)}`,raw:r14RawOf(c,std)}),out=[];
 if(s===4){out.push({k:'wms',label:t('r14MockWms')});if(o.shippop&&o.shippop.no)out.push(ev('picked'))}
 if(s===5){['picked','transit','out','done','fail','ret'].forEach(x=>out.push(ev(x)));out.push({k:'c:raw',label:`${c} · ${t('r14MockRaw')} (EXC-99)`,raw:'EXC-99 พัสดุตกค้าง'})}return out}
function r14AskMock(oid){const o=r14O(oid);if(!o)return;const O=r14MockOpts(o);
 showModal(`<div class="dialogbody r14-dlg" data-r14-mockbox="${esc(oid)}"><h2>${t('r14MockH')} · ${esc(oid)}</h2><div class="r14-mockl">${O.map(x=>`<button type="button" data-r14-mockev="${esc(x.k)}" data-raw="${esc(x.raw||'')}">${esc(x.label)}${x.raw&&x.k!=='c:raw'?` <small>(${esc(t('r14Raw'))}: ${esc(x.raw)})</small>`:''}</button>`).join('')}</div>
 <div class="r14-btns"><button type="button" data-close>${t('r14Close')}</button></div></div>`);bindClose()}
function r14AskTrk(oid){const o=r14O(oid);if(!o)return;const C=['Flash Express','Kerry Express','J&T Express','Thailand Post','DHL eCommerce'];
 showModal(`<div class="dialogbody r14-dlg" data-r14-trkbox="${esc(oid)}"><h2>${t('r14TrkH')} · ${esc(oid)}</h2><label class="r14-fld">${t('r14TrkCour')} <select data-r14-trkc>${C.map(c=>`<option>${esc(c)}</option>`).join('')}</select></label>
 <label class="r14-fld">${t('r14TrkNo')} <input type="text" data-r14-trkno maxlength="40"></label><p class="bad small" data-r14-trkerr></p><div class="r14-btns"><button type="button" data-close>${t('r14Cancel')}</button><button type="button" class="primary" data-r14-trkok>${t('r14TrkOk')}</button></div></div>`);bindClose()}
function r14AskCfg(){const c=r14Cfg(),M={};Object.keys(R14_CMAP).filter(k=>k!=='*').forEach(k=>{M[k]=Object.assign({},R14_CMAP[k],c.cmap[k]||{})});Object.keys(c.cmap).forEach(k=>{if(!M[k])M[k]=Object.assign({},c.cmap[k])});
 const std=['picked','transit','out','done','fail','ret'];
 showModal(`<div class="dialogbody r14-dlg r14-cfg" data-r14-cfg><h2>${t('r14CfgH')}</h2><label class="r14-fld">${t('r14LateCfg')} <input type="number" min="1" max="240" step="1" value="${esc(String(c.lateH))}" data-r14-lateh></label>
 <h3>${t('r14CfgMap')}</h3><div class="r14-mapbox"><table class="r14-maptab"><tbody>${Object.keys(M).map(k=>Object.keys(M[k]).map(raw=>`<tr><td>${esc(k)}</td><td>${esc(raw)}</td><td>→ ${esc(t('r14S_'+M[k][raw]))}</td></tr>`).join('')).join('')}</tbody></table></div>
 <div class="r14-maprow"><input type="text" placeholder="Courier" data-r14-mc><input type="text" placeholder="${esc(t('r14Raw'))}" data-r14-mr><select data-r14-ms>${std.map(s=>`<option value="${s}">${esc(t('r14S_'+s))}</option>`).join('')}</select></div>
 <div class="r14-btns"><button type="button" data-close>${t('r14Cancel')}</button><button type="button" class="primary" data-r14-cfgok>${t('r14TrkOk')}</button></div></div>`);bindClose()}

/* ---------------------------------------------------------------- B · the Shipping table */
Object.assign(dict.th,{r14C_st:'สถานะ',r14C_cust:'ลูกค้า',r14C_order:'ออเดอร์ · เอกสาร',r14C_due:'กำหนดส่ง',r14C_qty:'ชิ้น',r14C_docs:'เอกสาร',r14C_track:'Tracking',r14C_next:'ถัดไป',r14NoPo:'ไม่มี PO',r14NoDoc:'ไม่มีเลขเอกสาร'});
Object.assign(dict.en,{r14C_st:'Status',r14C_cust:'Customer',r14C_order:'Order · documents',r14C_due:'Due',r14C_qty:'Pieces',r14C_docs:'Documents',r14C_track:'Tracking',r14C_next:'Next',r14NoPo:'No PO',r14NoDoc:'No document no.'});
R4S_STS.splice(0,R4S_STS.length,'tobook','booked','ship','done');R4S_CHIPS.splice(0,R4S_CHIPS.length,'todo','tobook','booked','ship','done','problem','docmiss','unprinted');
['tobook','booked','ship','done','todo','problem','docmiss','unprinted'].forEach(k=>{dict.th['r4sS_'+k]=dict.th['r14G_'+k];dict.en['r4sS_'+k]=dict.en['r14G_'+k]});
['bookfail','late','fail','ret','notrk','over','docs','unknown'].forEach(k=>{dict.th['r4sW_'+k]=dict.th['r14W_'+k];dict.en['r4sW_'+k]=dict.en['r14W_'+k]});
r4sRow=function(o){const sub=r14Sub(o);if(!sub)return null;const due=cr7Due(o)||'',dd=due?opsDays(due):null,sp=o.shippop||{},docs=r14DocSet(o);
 return{o,id:o.id,st:R14_GRP[sub],sub,ch:r4sChOf(o),dd,due,dueSet:r4sDueSet(o),w:r14Flags(o,sub,dd),day:o.time?dateKey(o.time):'',courier:r14Cour(o),doc:r14DocNo(o),trk:sp.no||o.tracking||'',lab:!!(sp.no&&!sp.manual),docs,miss:r14Miss(o),unprinted:docs.some(x=>x.state==='file')}};
function r14StOk(r,k){return k==='all'?true:k==='todo'?r.st!=='done':k==='problem'?r.w.length>0:k==='docmiss'?r.miss.length>0:k==='unprinted'?r.unprinted:r.st===k}
r4sPass=function(r,skip){
 if(skip!=='ch'&&R4S.ch!=='all'&&r.ch!==R4S.ch)return false;if(skip!=='st'&&!r14StOk(r,R4S.st))return false;
 if(R4S.date!=='all'){const d=r.day?opsDays(r.day):null;if(d==null)return false;
  if(R4S.date==='today'){if(d!==0)return false}else if(R4S.date==='custom'){if(R4S.from&&r.day<R4S.from)return false;if(R4S.to&&r.day>R4S.to)return false}else if(d<-(+R4S.date-1)||d>0)return false}
 if(R4S.due!=='all'){const k=R4S.due;if(k==='today'?r.dd!==0:k==='tmr'?r.dd!==1:k==='over'?!r.w.includes('over'):k==='none'?r.dueSet:false)return false}
 if(R4S.courier!=='all'&&(R4S.courier==='-'?!!r.courier:r.courier!==R4S.courier))return false;
 const q=String(R4S.q||'').trim().toLowerCase();if(!q)return true;const o=r.o,p=partner(o.partner)||{};
 return[o.id,o.customer,p.name,r.doc,shipPoRef(o),r.trk,r.courier,...getOrderLines(o).map(l=>l.sku)].filter(Boolean).join(' ').toLowerCase().includes(q)};
r4sChips=function(A){A=A||r4sAll();return R4S_CHIPS.map(k=>({k,label:t('r14G_'+k),n:A.filter(r=>r4sPass(r,'st')&&r14StOk(r,k)).length}))};
r4sBookIds=function(rows){return rows.filter(r=>r.sub==='tobook'&&cr7Bookable(r.o)&&r4sCanBook(r.o)).map(r=>r.id)};
r4sNext=function(r){const o=r.o,id=esc(o.id),wait=k=>`<span class="r4s-wait" data-r4s-wait>${t(k)}</span>`,can=r4sCanBook(o);let main='',sub='';
 if(r.sub==='bookfail')main=can?r4sB('r4s-nx danger',`data-r4s-act="book" data-id="${id}" data-r4s-nx="rebook"`,t('r14N_rebook')):wait('r14N_waitWh');
 else if(r.sub==='tobook')main=can&&cr7Bookable(o)?r4sB('r4s-nx primary',`data-r4s-act="book" data-id="${id}" data-r4s-nx="book"`,'🚚 '+t('r14N_book')):wait('r14N_waitWh');
 else if(r.sub==='platform')main=wait('r14N_plat');
 else if(r.sub==='booked'){const lf=r14Files(o,'label')[0];main=lf&&r14Prt(lf)?`<span class="r4s-wait r14-wp" data-r14-nx="waitpick">${t('r14N_waitPick')}</span>`:r4sB('r4s-nx secondary',`data-r14-label="${id}" data-r4s-nx="label"`,'🖨 '+t('r14N_label'))}
 else if(r.w.includes('notrk'))main=can?r4sB('r4s-nx primary',`data-r14-trk="${id}" data-r4s-nx="trk"`,t('r14N_trk')):wait('r14N_waitWh');
 else if(r.st==='ship')main=r4sB('r4s-nx linkish',`data-r4s-tl="${id}" data-r4s-nx="track"`,t('r14N_track'));
 else main=r4sB('r4s-nx linkish',`data-r4s-tl="${id}" data-r4s-nx="pod"`,t('r14N_pod'));
 if(r4sMock()&&r.st!=='done'&&r.sub!=='platform'&&typeof cr7HookCan==='function'&&cr7HookCan()&&r14MockOpts(o).length)sub=`<button type="button" class="r14-mock" data-r14-mock="${id}" data-c5-keep>${t('r14N_mock')}</button>`;
 return main+sub};
r4sRowHTML=function(r){const o=r.o,id=esc(o.id),on=R4S.sel.has(o.id),p=partner(o.partner)||{},ls=getOrderLines(o),po=shipPoRef(o),T=r14Trk(o),L=T[T.length-1];
 const dueB=r.st==='done'||r.dd==null?'':r.dd<0?'over':r.dd===0?'today':r.dd===1?'tmr':'',lab=r.sub==='unknown'&&L?L.raw:t('r14S_'+r.sub);
 return`<tr data-r4s-row="${id}" data-st="${r.st}" data-r14-sub="${r.sub}" class="r4s-tr r14-tr${r.st==='done'?' r4s-ok':''}${r.w.length?' r4s-warn':''}${on?' sel':''}">
<td class="r4s-c1"><input type="checkbox" data-r4s-sel="${id}" ${on?'checked':''} aria-label="${id}"></td>
<td class="r14-cst">${r4sB('r4s-st r14-st r14-st-'+r.sub,`data-r4s-tl="${id}" data-r4s-badge="${r.st}" data-r14-badge="${r.sub}"`,esc(lab),t('r4sTl'))}<small class="r14-src" data-r14-src>${esc(r14SrcTxt(o,r.sub))}</small>${r.w.length?`<span class="r4s-ws">${r.w.map(k=>`<span class="r4s-w r14-w-${k}" data-r4s-w="${k}">${t('r14W_'+k)}</span>`).join('')}</span>`:''}</td>
<td class="r14-ccu"><b class="r4s-cust">${esc(o.customer||p.name||'—')}</b><span class="r4s-ch r4s-ch-${r.ch}" data-r4s-rch="${r.ch}">${t('r4sT_'+r.ch)}</span></td>
<td class="r14-cod" data-r14-od>${r4sB('linkish r4s-oid',`data-r4s-order="${id}"`,id)}<span data-r4s-doc>${r.doc?esc(r.doc):`<i class="muted">${t('r14NoDoc')}</i>`}</span><span data-r14-po>${po?(/^PO/i.test(po)?'':'PO ')+esc(po):`<i class="muted">${t('r14NoPo')}</i>`}</span></td>
<td class="r4s-due">${r.due?`<b title="${esc(fmtDate(r.due))}">${esc(fmtDate(r.due,'dm'))}</b>`:'<span class="muted">—</span>'}${dueB?` <span class="r4s-db r4s-db-${dueB}" data-r4s-due="${dueB}">${t('r4sDueB_'+dueB)}</span>`:''}${r.due&&!r.dueSet?`<small class="muted">${t('r4sDueEst')}</small>`:''}</td>
<td class="num r14-cq"><b>${n(shipPcs(o))}</b><small>${tp('r4sSkus',{n:ls.length})}</small></td>
<td class="r14-cdocs" data-r14-docs="${id}">${r14Chips(o,r.docs)}</td>
<td class="r4s-trk">${r.trk?`${r4sB('linkish',`data-r4s-tl="${id}"`,esc(r.trk))}<small>${esc(r.courier)}</small>`:`<span class="muted">${t('r4sNoTrack')}</span>${r.courier?`<small>${esc(r.courier)}</small>`:''}`}</td>
<td class="r4s-nx-c">${r4sNext(r)}</td></tr>`};
r4sBulk=function(A){const S=r4sSelRows(A);if(!S.length)return'';const bk=S.filter(r=>(r.sub==='tobook'||r.sub==='bookfail')&&cr7Bookable(r.o)&&r4sCanBook(r.o)),ho=S.filter(r=>r.sub==='booked'&&!fuManifestFor(r.o.id)),hc=fuCan('handover.create');
 const b=(k,cnt,why,attr)=>r4sB(k==='book'?'primary':'',attr||`data-r4s-bulk="${k}"`,t('r4sB_'+k)+(cnt!=null?` (${n(cnt)})`:''),why||'',!!why);
 return`<div class="r4s-bulkbar" data-r4s-bulkbar role="region" aria-label="${esc(tp('r4sSel',{n:S.length}))}"><b data-r4s-seln="${S.length}">${tp('r4sSel',{n:n(S.length)})}</b>
 ${b('book',bk.length,!S.some(r=>r4sCanBook(r.o))?t('r4sWhy_right'):bk.length?'':t('r4sWhy_book'),`data-r14-bulkbook="${esc(bk.map(r=>r.id).join(','))}"`)}${r4sB('','data-r14-bulkprint',t('r14BulkPrint'))}${b('hand',ho.length,!hc?t('r4sWhy_right'):ho.length?'':t('r4sWhy_hand'))}
 ${r4sB('quiet','data-r4s-bulk="clear"',t('r4sB_clear'))}</div>`};
r4sListPage=function(){const A=r4sAll(),all=r4sRows(A),pages=Math.max(1,Math.ceil(all.length/R4S.per));if(R4S.page>pages)R4S.page=pages;const a=(R4S.page-1)*R4S.per,R=all.slice(a,a+R4S.per);
 const tabs=r4sTabs(A),chips=r4sChips(A),bookAll=r4sBookIds(all),couriers=[...new Set(A.map(r=>r.courier).filter(Boolean))].sort();
 const chip=(attr,k,cur,label,cnt)=>`<button type="button" class="r4s-chip${cur===k?' on':''}" data-${attr}="${k}" aria-pressed="${cur===k}">${label}${cnt!=null?` <i>${n(cnt)}</i>`:''}</button>`;
 const pc=Object.fromEntries(R14_DT.map(ty=>[ty,r14Order(all,[ty],'order',false).length]));
 const pager=pages>1||all.length?`<div class="r4s-pager c5-pager" data-r4s-pager><span>${tp('r4sRange',{a:all.length?a+1:0,b:a+R.length,n:n(all.length)})}</span><span class="r4s-pages">${r4sB('',`data-r4s-page="${R4S.page-1}" aria-label="‹"`,'‹','',R4S.page<=1)}${Array.from({length:pages},(_,i)=>r4sB(R4S.page===i+1?'on':'',`data-r4s-page="${i+1}"`,String(i+1))).join('')}${r4sB('',`data-r4s-page="${R4S.page+1}" aria-label="›"`,'›','',R4S.page>=pages)}</span></div>`:'';
 const stc=chips.filter(x=>!['docmiss','unprinted'].includes(x.k)),dcc=chips.filter(x=>['docmiss','unprinted'].includes(x.k)),cw=[32,134,104,132,70,48,284,112,112];
 return`<div class="r4s r14" data-r4s data-r14>
<div class="r4s-top"><div class="r4s-tabs" role="tablist">${tabs.map(x=>`<button type="button" role="tab" class="r4s-tab${R4S.ch===x.k?' on':''}" aria-selected="${R4S.ch===x.k}" data-r4s-ch="${x.k}" data-n="${x.n}">${esc(x.label)} <b>${n(x.n)}</b></button>`).join('')}</div>
 <div class="r4s-tools">${r4sB('','data-r4s-refresh','↻ '+t('r4sRefresh'))}${r4sB('','data-r4s-go="handover"',t('r4sHandover'))}${r4sB('','data-r4s-go="report"',t('r4sReport'))}${r4sB('','data-r14-cfg',t('r14CfgBtn'))}${r4sB('primary',`data-r4s-bookall data-n="${bookAll.length}"`,'🚚 '+t('r14BookAll')+` (${n(bookAll.length)})`,bookAll.length?'':t('r14WhyBookAll'),!bookAll.length)}</div></div>
<section class="r4s-card r4s-f1" data-r4s-f1><div class="r4s-frow"><span class="r4s-fl">${t('r4sDateL')}</span>${['all','today','7','14','30','custom'].map(k=>chip('r4s-date',k,R4S.date,t('r4sD_'+k))).join('')}${R4S.date==='custom'?`<label class="r4s-rng">${t('r4sFrom')} <input type="date" data-r4s-from value="${esc(R4S.from)}"></label><label class="r4s-rng">${t('r4sTo')} <input type="date" data-r4s-to value="${esc(R4S.to)}"></label>`:''}</div>
 <div class="r4s-frow"><span class="r4s-fl">${t('r4sStL')}</span><span class="r4s-chips" data-r4s-chips>${stc.map(x=>chip('r4s-st',x.k,R4S.st,esc(x.label),x.n).replace('data-r4s-st=',`data-n="${x.n}" data-r4s-st=`)).join('')}<span class="r14-chsep" aria-hidden="true"></span>${dcc.map(x=>chip('r4s-st',x.k,R4S.st,'📄 '+esc(x.label),x.n).replace('data-r4s-st=',`data-n="${x.n}" data-r14-dchip data-r4s-st=`)).join('')}</span></div>
 <div class="r4s-frow r4s-frow-q"><input type="search" class="r4s-q" data-r4s-q value="${esc(R4S.q)}" placeholder="${esc(t('r4sQ'))}" aria-label="${esc(t('r4sQ'))}">${r4sB('','data-r4s-xls','⤓ '+t('r4sXls'))}</div></section>
<section class="r4s-card r4s-f2" data-r4s-f2><span class="r4s-fl">${t('r4sDueL')}</span>${['all','today','tmr','over','none'].map(k=>chip('r4s-due',k,R4S.due,t('r4sDue_'+k))).join('')}
 <label class="r4s-cour">${t('r4sCourierL')} <select data-r4s-courier><option value="all">${t('r4sCourierAll')}</option>${couriers.map(c=>`<option value="${esc(c)}" ${R4S.courier===c?'selected':''}>${esc(c)}</option>`).join('')}<option value="-" ${R4S.courier==='-'?'selected':''}>${t('r4sCourierNone')}</option></select></label></section>
<section class="r4s-card r4s-list"><div class="r4s-lhead"><h2 data-r4s-count="${all.length}">${t('r4sListH')} (${n(all.length)})</h2>
 <div class="r4s-pall r14-pall" data-r4s-pall><span>${t('r14PrAllL')}</span>${R14_DT.map(ty=>r4sB('',`data-r14-printty="${ty}" data-n="${pc[ty]}"`,`${esc(t('r14DN_'+ty))} (${n(pc[ty])})`,'',!pc[ty])).join('')}${r14CanUp()?r4sB('r14-bubtn','data-r14-bulkup',t('r14BuBtn')):''}</div>
 <label class="r4s-sort">${t('r4sSortL')} <select data-r4s-sort><option value="due" ${R4S.sort==='due'?'selected':''}>${t('r4sSort_due')}</option><option value="new" ${R4S.sort==='new'?'selected':''}>${t('r4sSort_new')}</option></select></label></div>
 <div class="r4s-scroll r14-scroll"><table class="r4s-table r14-table c5-skip" data-r4s-table data-r14-table><colgroup>${cw.filter(x=>x!=='').map(w=>`<col style="width:${w}px">`).join('')}</colgroup><thead><tr><th class="r4s-c1"><input type="checkbox" data-r4s-all ${R.length&&R.every(r=>R4S.sel.has(r.id))?'checked':''} aria-label="${esc(t('r4sT_all'))}"></th>
 ${['st','cust','order','due','qty','docs','track','next'].map(k=>`<th class="r14-h-${k}${k==='qty'?' num':''}" data-r14-th="${k}">${t('r14C_'+k)}</th>`).join('')}</tr></thead>
 <tbody>${R.map(r4sRowHTML).join('')||`<tr><td colspan="9"><div class="empty">${t('r4sNone')}</div></td></tr>`}</tbody></table></div>${pager}</section>
${r4sBulk(A)}</div>`};
r4sXls=function(){const A=r4sAll(),S=r4sSelRows(A),os=S.length?S:r4sRows(A);
 const rows=os.map(r=>{const o=r.o,p=partner(o.partner)||{};return{Order:o.id,Channel:t('r4sT_'+r.ch),Customer:o.customer||p.name||'',Document:r.doc,PO:shipPoRef(o),Due:r.due,Status:t('r14S_'+r.sub),Source:r14SrcTxt(o,r.sub),Problems:r.w.map(k=>t('r14W_'+k)).join(', '),
  Pieces:shipPcs(o),SKUs:getOrderLines(o).map(l=>l.sku+' x'+l.qty).join(', '),Courier:r.courier,Tracking:r.trk,Documents:r.docs.map(x=>`${t('r14D_'+x.ty)}:${x.state}`).join(' '),Missing:r14LackTxt(o),Address:o.address||'',Phone:o.phone||''}});
 const name='shipments-'+dateKey(Date.now()).replace(/-/g,'');if(window.XLSX&&XLSX.utils&&!window.SHIP_NO_PRINT){const ws=XLSX.utils.json_to_sheet(rows),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Shipments');XLSX.writeFile(wb,name+'.xlsx')}return rows.length};

/* ---------------------------------------------------------------- events (Shipping page · order panel · dialogs) */
document.addEventListener('click',e=>{if(!session)return;const el=e.target.closest&&e.target.closest('[data-r14-dc],[data-r14-set],[data-r14-label],[data-r14-trk],[data-r14-mock],[data-r14-printty],[data-r14-bulkprint],[data-r14-bulkbook],[data-r14-bulkup],[data-r14-cfg],[data-r14-askok],[data-r14-bpok],[data-r14-upok],[data-r14-pvsel],[data-r14-pvprint],[data-r14-pvdl],[data-r14-pvrep],[data-r14-pvhist],[data-r14-pvadd],[data-r14-del],[data-r14-delok],[data-r14-buok],[data-r14-mockev],[data-r14-trkok],[data-r14-cfgok],[data-r14-pdfprint]');
 if(!el||el.disabled)return;const d=el.dataset,m=document.getElementById('modal'),close=()=>{if(m&&m.open)m.close()};e.preventDefault();e.stopPropagation();
 if(d.r14Dc){if(d.st==='na')return;return d.st==='miss'?r14AskUp(d.id,d.r14Dc):r14Preview(d.id,d.r14Dc)}
 if(d.r14Set)return r14PrintSet(d.r14Set);
 if(d.r14Label){const o=r14O(d.r14Label);return o&&r14PrintParts(r14Files(o,'label').map(f=>({o,f})),t('r14DN_label')+' · '+o.id)}
 if(d.r14Trk)return r14AskTrk(d.r14Trk);if(d.r14Mock)return r14AskMock(d.r14Mock);
 if(d.r14Printty)return r14AskType(d.r14Printty);if(el.hasAttribute('data-r14-bulkprint'))return r14AskBulk();if(el.hasAttribute('data-r14-bulkup'))return r14AskBulkUp();if(el.hasAttribute('data-r14-cfg'))return r14AskCfg();
 if(d.r14Bulkbook!=null){const ids=String(d.r14Bulkbook).split(',').filter(Boolean);return r4sBookNow(ids)}
 if(d.r14Askok){const ty=d.r14Askok;close();return r14PrintParts(r14Order(r4sRows(),[ty],'order',false),tp('r14PrAllH',{d:t('r14DN_'+ty)}))}
 if(el.hasAttribute('data-r14-bpok')){const st=r14BpState(),P=r14Order(r14BpRows(),st.types,st.mode,st.skip);close();return r14PrintParts(P,tp('r14BpH',{n:r14BpRows().length}))}
 if(el.hasAttribute('data-r14-upok'))return r14DoUp(el.closest('[data-r14-up]'));
 if(d.r14Pvsel){const p=R14.pv;return p&&r14Preview(p.oid,p.ty,d.r14Pvsel)}
 const pv=R14.pv,po=pv&&r14O(pv.oid),pf=po&&r14Files(po,pv.ty).find(x=>x.id===pv.fid);
 if(el.hasAttribute('data-r14-pvprint')&&po){close();return r14PrintParts(r14Files(po,pv.ty).map(f=>({o:po,f})),tp('r14PvH',{d:t('r14DN_'+pv.ty),id:po.id}))}
 if(el.hasAttribute('data-r14-pvdl')&&pf)return r14Download(po,pf).then(nm=>toast('⤓ '+nm));
 if(el.hasAttribute('data-r14-pvrep')&&pf)return r14AskUp(po.id,pv.ty,pf.id);if(el.hasAttribute('data-r14-pvadd')&&po)return r14AskUp(po.id,'other');
 if(el.hasAttribute('data-r14-pvhist')){const h=document.querySelector('#modal [data-r14-hist]');if(h)h.hidden=!h.hidden;return}
 if(d.r14Del)return r14AskDel(d.r14Del);
 if(el.hasAttribute('data-r14-delok')){const box=el.closest('[data-r14-delbox]'),r=r14Del(box.dataset.r14Delbox,(box.querySelector('[data-r14-delwhy]')||{}).value);if(!r.ok){box.querySelector('[data-r14-delerr]').textContent=t(r.error);return}close();toast(t('r14DelOk'));return r14After()}
 if(el.hasAttribute('data-r14-buok'))return r14BuGo();
 if(d.r14Mockev){const box=el.closest('[data-r14-mockbox]'),id=box.dataset.r14Mockbox,k=d.r14Mockev;const r=k==='wms'?r14WmsSet(id,'shipped'):r14CourierEv(id,d.raw);close();if(r&&r.ok===false)toast(t(r.error));else toast('✓ '+el.textContent.trim());return r14After()}
 if(el.hasAttribute('data-r14-trkok')){const box=el.closest('[data-r14-trkbox]'),r=r14SetTrack(box.dataset.r14Trkbox,(box.querySelector('[data-r14-trkc]')||{}).value,(box.querySelector('[data-r14-trkno]')||{}).value);if(!r.ok){box.querySelector('[data-r14-trkerr]').textContent=t(r.error);return}close();toast(t('r14Saved'));return r14After()}
 if(el.hasAttribute('data-r14-cfgok')){const box=el.closest('[data-r14-cfg]'),c=r14Cfg(),h=+(box.querySelector('[data-r14-lateh]')||{}).value;if(h>0)c.lateH=Math.min(240,Math.round(h));
  const mc=String((box.querySelector('[data-r14-mc]')||{}).value||'').trim(),mr=String((box.querySelector('[data-r14-mr]')||{}).value||'').trim(),ms=(box.querySelector('[data-r14-ms]')||{}).value;if(mc&&mr&&ms){c.cmap[mc]=Object.assign({},c.cmap[mc]||{},{[mr]:ms})}
  persist();close();toast(t('r14Saved'));return r14After()}
 if(el.hasAttribute('data-r14-pdfprint')){const f=document.querySelector('#modal [data-r14-frame]');try{if(f&&f.contentWindow)f.contentWindow.print();else if(R14.last&&R14.last.url&&!window.SupUAT)window.open(R14.last.url,'_blank')}catch(x){if(R14.last&&R14.last.url)window.open(R14.last.url,'_blank')}return}},true);
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.closest||!el.closest('#modal'))return;const d=el.dataset||{};
 if(d.r14Bpty!=null||el.name==='r14bpmode'||el.hasAttribute('data-r14-bpskip'))return r14BpRefresh();
 if(el.hasAttribute('data-r14-bufiles'))return r14BuAdd(el.files);
 if(d.r14Buo!=null){const b=R14.bu[+d.r14Buo];if(!b)return;if(el.value==='*'){b.cands=[];b.oid='';return r14BuPaint()}b.oid=el.value;if(b.oid&&b.st!=='ok')b.st='set';if(!b.oid&&b.st==='set')b.st='none';return r14BuPaint()}
 if(d.r14Buty!=null){const b=R14.bu[+d.r14Buty];if(b){b.ty=el.value;r14BuPaint()}return}if(d.r14Busub!=null){const b=R14.bu[+d.r14Busub];if(b)b.sub=el.value;return}
 if(el.hasAttribute('data-r14-upsub')){const nb=el.closest('[data-r14-up]').querySelector('[data-r14-upnamebox]');if(nb)nb.hidden=el.value!=='misc'}});
document.addEventListener('dragover',e=>{if(e.target.closest&&e.target.closest('[data-r14-drop]')){e.preventDefault();e.target.closest('[data-r14-drop]').classList.add('on')}});
document.addEventListener('dragleave',e=>{const z=e.target.closest&&e.target.closest('[data-r14-drop]');if(z)z.classList.remove('on')});
document.addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('[data-r14-drop]');if(!z)return;e.preventDefault();z.classList.remove('on');r14BuAdd(e.dataTransfer&&e.dataTransfer.files)});

/* ---------------------------------------------------------------- A4 · order panel / full page / timeline use the same sub-statuses + documents */
{const B=r8pCard;r8pCard=function(o,now){const h=B.apply(this,arguments);try{const s=cr7Stage(o);if(!(s===4||s===5||s===6))return h;const sub=r14Sub(o);
  let x=String(h).replace(/(<span class="pill" data-r8p-sub="[^"]*">[^<]*<\/span>)/,`$1<small class="r14-src" data-r14-psrc>${esc(r14SrcTxt(o,sub))}</small>`);
  if(s===6&&!/data-r8p-sub=/.test(x))x=x.replace(/(<span class="pill cr7-stage[^>]*>[^<]*<\/span>)/,`$1<small class="r14-src" data-r14-psrc>${esc(r14SrcTxt(o,sub))}</small>`);
  return x.replace(/<\/section>\s*$/,`<div class="r14-pdocs" data-r14-pdocs="${esc(o.id)}"><b>${t('r14DocsH')}</b>${r14Chips(o)}</div></section>`)}catch(e){console.warn('r14 card',e);return h}}}
r7pShipBox=function(o){const sp=o.shippop||{},sub=r14Sub(o)||'',F=r14Flags(o,sub,(()=>{const d=cr7Due(o);return d?opsDays(d):null})());
 return`<section class="r7p-ship" data-r7p-ship><h4>${t('r7pShip')}</h4><dl><div><dt>${t('r7pShipSub')}</dt><dd data-r7p-sub-st="${sub}"><span class="r14-st r14-st-${sub}">${esc(t('r14S_'+sub))}</span> <small class="r14-src">${esc(r14SrcTxt(o,sub))}</small>${F.map(k=>` <span class="pill bad">${t('r14W_'+k)}</span>`).join('')}</dd></div>
  <div><dt>Tracking</dt><dd>${esc(sp.no||o.tracking||'—')}${r14Cour(o)?' · '+esc(r14Cour(o)):''}</dd></div>${o.pod&&(o.pod.no||o.pod.at)?`<div><dt>POD</dt><dd>${esc(o.pod.no||'')} ${esc(r14At(o.pod.at))}</dd></div>`:''}
  <div><dt>${t('r14DocsH')}</dt><dd data-r14-pdocs="${esc(o.id)}">${r14Chips(o)}</dd></div></dl>${r14Tl(o)}</section>`};
/** one timeline: WMS + Shippop + Courier by time */
function r14Tl(o){const E=[],w=o.r14wms,sp=o.shippop,d=orderDoc(o)||{};
 if(d.time||d.at)E.push({at:d.time||d.at,src:'WMS',txt:t('r14Wms_not')});if(w&&w.st==='shipped')E.push({at:w.at,src:'WMS',txt:t('r14Wms_shipped')});else if(!w&&o.shippedAt)E.push({at:o.shippedAt,src:'WMS',txt:t('r14Wms_shipped')});
 (db.cr7ShipQueue||[]).filter(j=>j.orderId===o.id).forEach(j=>E.push({at:j.at||j.time||0,src:'Shippop',txt:[j.cmd,j.status].filter(Boolean).join(' · ')}));
 if(sp&&sp.no)E.push({at:sp.at,src:sp.manual?'OMS':'Shippop',txt:(sp.manual?t('r14Sp_manual'):t('r14Sp_booked'))+' · '+[sp.courier,sp.no].filter(Boolean).join(' · ')});if(o.bookFail)E.push({at:o.bookFail.at,src:'Shippop',txt:t('r14Sp_fail')+' · '+(o.bookFail.code||'')});
 r14Trk(o).forEach(x=>E.push({at:x.at,src:x.courier||'Courier',txt:(x.map?t('r14S_'+x.map):t('r14S_unknown'))+` (${x.raw})`+(x.reason?' · '+x.reason:'')}));
 if(o.pod&&o.pod.at&&!r14Trk(o).some(x=>x.map==='done'))E.push({at:o.pod.at,src:r14Cour(o)||'Courier',txt:t('r14S_done')+' · POD'});
 E.sort((a,b)=>(a.at||0)-(b.at||0));return`<div class="r14-tl" data-r14-tl><h4>${t('r14TlH')}</h4>${E.length?`<ol>${E.map(x=>`<li data-src="${esc(x.src)}"><time>${esc(r14At(x.at))}</time><b>${esc(x.src)}</b><span>${esc(x.txt)}</span></li>`).join('')}</ol>`:`<p class="muted small">${t('r14TlNone')}</p>`}</div>`}
r4sTlExtra=function(o){return r14Tl(o)};

/* ---------------------------------------------------------------- old addresses: ?status=picking|packed → ?status=to-book */
const R14_URL={tobook:'to-book',booked:'booked',ship:'shipped',done:'delivered',problem:'problem',docmiss:'docs-missing',unprinted:'not-printed'};
function r14StFromUrl(v){v=String(v||'').toLowerCase();if(!v)return null;if(['picking','packed','pick','to-book','tobook'].includes(v))return'tobook';if(['transit','in-transit','shipping','shipped','ship'].includes(v))return'ship';
 if(['delivered','done'].includes(v))return'done';if(['docs-missing','docmiss'].includes(v))return'docmiss';if(['not-printed','unprinted'].includes(v))return'unprinted';return R4S_CHIPS.includes(v)?v:null}
{const B=r4sFromUrl;r4sFromUrl=function(){const fresh=(location.search+'|'+location.hash)!==R4S.url;B.apply(this,arguments);if(!fresh)return;const st=r14StFromUrl(r4sParams().status);if(st)R4S.st=st}}
{const B=r4sWriteUrl;r4sWriteUrl=function(){B.apply(this,arguments);if(view!=='workQueue')return;const u=R14_URL[R4S.st];if(!u||u===R4S.st)return;const h=location.hash.replace('status='+R4S.st,'status='+u);
 if(h!==location.hash){history.replaceState(null,'',location.pathname+location.search+h);R4S.url=location.search+'|'+location.hash}}}

/* ---------------------------------------------------------------- E · seed: counts per sub-status · 3+ couriers · documents (runs after each demo build and once on older data) */
const R14_SHAPE_V=1,R14_COUR=['Flash Express','Kerry Express','J&T Express'];
function r14Shape(force){if(!db||!Array.isArray(db.orders))return 0;if(!force&&db.r14shape===R14_SHAPE_V)return 0;
 const S=st=>db.orders.filter(o=>o.sample&&o.status!=='cancelled'&&r14InP(o)&&cr7Stage(o)===st).sort((a,b)=>String(a.id).localeCompare(String(b.id)));
 const s4=S(4),s5=S(5),s6=S(6);if(!s4.length&&!s5.length&&!s6.length)return 0;const H=36e5,now=Date.now(),mt=o=>['mt-outright','mt-consign'].includes(cr7Kind(o));let seq=0,k=0;
 const setCour=(o,c)=>{if(o.shippop){o.shippop.courier=c}o.carrier=c};
 const ev=(o,c,list,t0)=>{o.r14trk=list.map((std,i)=>({at:Math.min(now-H,t0+i*7*H),courier:c,raw:r14RawOf(c,std),map:std,reason:std==='fail'?'ผู้รับไม่อยู่ — นัดส่งใหม่':''}))};
 const poOf=o=>{if(!shipPoRef(o))o.poRef='PO-'+(cr7Kind(o)==='mt-consign'?'MC':'MT')+'-2612-'+String(301+seq++);return shipPoRef(o)};
 const prt=(f,h)=>{if(f)r14Prts()[f.id]={n:1,by:'Warehouse',at:now-h*H}};
 db.r14docs=(db.r14docs||[]).filter(f=>!f.seed);
 const up=(o,sub,name,h)=>r14Up().push({id:'seed-'+o.id+'-'+sub,oid:o.id,type:'other',sub,subName:'',name,size:180000,mime:'application/pdf',src:'upload',by:'warehouse',byName:'Warehouse',at:now-h*H,replaces:'',seed:true});
 // Stage 4 · รอจองรถ 6 (1 Marketplace) · จองรถแล้ว 4 (1 จองรถไม่สำเร็จ · 1 เลยรอบรับ)
 const on4=s4.filter(o=>cr7Kind(o)==='online'&&!(o.shippop&&o.shippop.no)&&!o.bookFail),mk=s4.find(o=>cr7Kind(o)==='marketplace')||on4.find(o=>/shopee|lazada|tiktok/i.test((partner(o.partner)||{}).name||''))||on4[0];
 if(mk&&cr7Kind(mk)!=='marketplace'){mk.kind='marketplace';mk.channel=(typeof CR7_MARKET!=='undefined'&&CR7_MARKET[0])||'Shopee';mk.externalId=mk.externalId||'2612'+String(10000000+(k++)*7919);mk.r14plat=1}
 const booked=s4.filter(o=>o.shippop&&o.shippop.no);s4.forEach((o,i)=>{o.r14wms={st:'not',at:now-(6+i)*H};delete o.r14trk});
 booked.forEach((o,i)=>{setCour(o,R14_COUR[i%3]);o.shippop.at=now-(i===1?r14Cfg().lateH+6:3+i)*H});
 if(booked[1])prt(r14Sys(booked[1],'label')[0],r14Cfg().lateH+4);if(booked[0])prt(r14Sys(booked[0],'label')[0],2);
 // Stage 5 · รับพัสดุแล้ว 3 (1 ไม่มีเลขพัสดุ) · อยู่ระหว่างขนส่ง 4 · ออกนำส่ง 2 · ส่งไม่สำเร็จ 1
 const fail=s5.find(o=>o.deliveryFail)||s5[s5.length-1],rest=s5.filter(o=>o!==fail),plan=['picked','picked','picked','transit','transit','transit','transit','out','out'];
 const flow={picked:['picked'],transit:['picked','transit'],out:['picked','transit','out'],fail:['picked','transit','out','fail']};
 const nt=rest.find(o=>cr7Kind(o)==='direct')||rest[0];const order=[nt,...rest.filter(o=>o!==nt)];
 order.forEach((o,i)=>{const st=plan[i]||'transit',c=R14_COUR[i%3],t0=now-(30-(i%4)*3)*H;o.r14wms={st:'shipped',at:t0-H};if(!o.shippedAt)o.shippedAt=t0-H;
  if(o===nt){delete o.shippop;o.tracking='';o.carrier='';o.r14trk=[];return}setCour(o,c);ev(o,c,flow[st],t0);prt(r14Sys(o,'label')[0],30)});
 if(fail){const c='Flash Express';setCour(fail,c);fail.r14wms={st:'shipped',at:now-40*H};ev(fail,c,flow.fail,now-38*H);if(!fail.deliveryFail)fail.deliveryFail={status:'failed',reason:'ผู้รับไม่อยู่ — นัดส่งใหม่',at:now-3*H};prt(r14Sys(fail,'label')[0],40)}
 // Stage 6 · POD on all · documents complete 7 · missing POD / goods receipt 3
 s6.forEach((o,i)=>{const c=R14_COUR[i%3],t0=(o.deliveredAt||now-24*H)-30*H;setCour(o,c);o.r14wms={st:'shipped',at:t0-H};ev(o,c,['picked','transit','out','done'],t0);o.r14trk[3].at=o.deliveredAt||now-24*H;
  if(!o.pod)o.pod={at:o.r14trk[3].at,by:c,no:(o.shippop||{}).no||''};R14_DT.forEach(ty=>r14Sys(o,ty).forEach(f=>prt(f,20)))});
 // documents: PO files from the PO Ticket on MT orders (2 without a file) · 1 Invoice file missing · 3 orders with other documents · some printed
 const mts=[...s4,...s5,...s6].filter(mt);let skip=0;mts.forEach(o=>{poOf(o);const noFile=(skip<1&&s4.includes(o)&&!(o.shippop&&o.shippop.no)&&!o.bookFail)||(skip<2&&skip>=1&&s5.includes(o)&&o!==fail);
  if(noFile){skip++;o.r14po=[];return}o.r14po=[{name:shipPoRef(o)+'.pdf',ref:shipPoRef(o),at:(o.time||now)-H}]});
 const ivMiss=s5.find(o=>cr7Kind(o)==='tt'&&o!==fail);if(ivMiss)ivMiss.r14nofile={iv:1};
 const s6mt=s6.filter(mt);s6mt.slice(0,2).forEach((o,i)=>up(o,'pod','POD-'+o.id+'.pdf',10+i));
 const dn=booked[0]||s4[0];if(dn)up(dn,'dn','ใบส่งของชั่วคราว-'+dn.id+'.pdf',4);
 s4.filter(o=>o.shippop&&o.shippop.no).slice(0,1).forEach(o=>prt(r14Sys(o,'iv')[0],2));
 db.r14shape=R14_SHAPE_V;return 1}
if(typeof smpBuild==='function'){const B=smpBuild;smpBuild=function(){const r=B.apply(this,arguments);try{if(r&&r.ok){db.r14shape=0;r14Shape(true);persist()}}catch(e){console.warn('r14 shape',e)}return r}}
{const B=bind;bind=function(){B.apply(this,arguments);try{if(session&&db&&db.r14shape!==R14_SHAPE_V&&(db.orders||[]).some(o=>o.sample)&&r14Shape()){persist();setTimeout(()=>{try{render()}catch(e){}},0)}}catch(e){console.warn('r14 shape',e)}}}

/* ---------------------------------------------------------------- E · wording: no รอหยิบ / แพ็กแล้ว anywhere */
Object.assign(dict.th,{r4Sub_pick:'รอจองรถ',r4Sub_packed:'รอจองรถ',r4sS_pick:'รอจองรถ',r4sS_packed:'รอจองรถ',shipT_pick:'รอจองรถ',shipT_book:'รอจองรถ',olSh_pick:'รอจองรถ',olSh_book:'รอจองรถ',r7pSs_pick:'รอจองรถ',r7pSs_packed:'รอจองรถ',
 cr7BookNone:'ไม่มีออเดอร์ที่รอจองรถ',r4sWhy_book:'ไม่มีรายการรอจองรถที่จองได้ในที่เลือก',r4sWhy_hand:'ยังไม่มีรายการที่จองรถแล้วและยังไม่อยู่ในใบส่งมอบ',r4sWhy_all:'ไม่มีรายการรอจองรถที่จองได้ในตัวกรองนี้',r4sBookQ:'จองรถ {n} รายการที่รอจองรถในตัวกรองนี้?',
 r4sBookAll:'จองรถทั้งหมดที่รอจองรถ',r5uWms:'สถานะ ยังไม่ได้จัดส่ง / จัดส่งแล้ว จากคลัง',r4sN_waitWms:'รอจองรถ',r4sN_mockW:'จำลอง WMS ›',r4sN_mockC:'จำลอง Courier ›'});
Object.assign(dict.en,{r4Sub_pick:'To book',r4Sub_packed:'To book',r4sS_pick:'To book',r4sS_packed:'To book',shipT_pick:'To book',shipT_book:'To book',olSh_pick:'To book',olSh_book:'To book',r7pSs_pick:'To book',r7pSs_packed:'To book',r4sBookAll:'Book every order waiting'});
(function(){const fix=s=>typeof s==='string'?s.replace(/รอหยิบ \+ แพ็กแล้ว \+ จองรถแล้ว \+ (กำลังจัดส่ง|จัดส่งแล้ว)/g,'รอจองรถ + จองรถแล้ว + จัดส่งแล้ว').replace(/แพ็กแล้วรอจองรถ/g,'รอจองรถ').replace(/รอหยิบ/g,'รอจองรถ').replace(/แพ็กแล้ว/g,'จองรถแล้ว')
  .replace(/to pick \+ packed \+ truck booked/gi,'to book + booked').replace(/\bTo pick\b/g,'To book').replace(/\bPacked\b/g,'Booked'):s;
 Object.keys(dict.th).forEach(k=>{dict.th[k]=fix(dict.th[k])});Object.keys(dict.en).forEach(k=>{dict.en[k]=fix(dict.en[k])});
 const deep=x=>Array.isArray(x)?x.map(deep):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([a,b])=>[a,deep(b)])):fix(x);if(typeof HP!=='undefined')Object.keys(HP).forEach(k=>{HP[k]=deep(HP[k])})})();
if(typeof HP!=='undefined')HP.workQueue=[['Stage 4–6 เท่านั้น (ชุดเดียวกับหน้า ออเดอร์) · สถานะ: รอจองรถ → จองรถแล้ว · รอ Courier รับ (Shippop) → จัดส่งแล้ว (WMS จัดส่งแล้ว / Courier สแกนรับ: รับพัสดุแล้ว · อยู่ระหว่างขนส่ง · ออกนำส่ง) → ส่งถึงแล้ว (POD)',
 'ใต้ป้ายสถานะ = แหล่งข้อมูล + เวลา · กดป้าย / เลขพัสดุ → Timeline WMS + Shippop + Courier · ⚑ มีปัญหา: จองรถไม่สำเร็จ · เลยรอบรับ · ส่งไม่สำเร็จ · ตีกลับ · ไม่มีเลขพัสดุ · เกินกำหนดส่ง · เอกสารขาด',
 'คอลัมน์เอกสาร: PO · SO · Invoice / TS · ใบปะหน้า · อื่น ๆ (เทา — = ไม่ใช้ · เส้นประแดง = ต้องมีแต่ยังไม่มี) · คลิกชิปดู / พิมพ์ / แทนที่ไฟล์ · ⎙ พิมพ์ชุด = ทุกเอกสารของออเดอร์ในไฟล์เดียว',
 'หัวตาราง: พิมพ์ทั้งหมดตามตัวกรองทีละประเภท · อัปโหลดเอกสาร (หลายไฟล์ จับคู่จากชื่อไฟล์) · ติ๊กหลายแถว → พิมพ์เอกสาร… เลือกประเภท / ลำดับ · ข้อมูล WMS / Courier ในต้นแบบเป็นข้อมูลจำลอง'],
 ['Stage 4–6 only (the same set as the orders page) · to book → booked · awaiting pickup (Shippop) → shipped (WMS shipped / first courier scan: picked up · in transit · out for delivery) → delivered (POD)',
 'Under the badge = source + time · click the badge / tracking no. → WMS + Shippop + courier timeline · ⚑ problems: booking failed · pickup missed · delivery failed · returned · no tracking no. · overdue · missing documents',
 'Documents column: PO · SO · Invoice / TS · label · other (grey — = not used · red dashed = required but missing) · click a chip to view / print / replace · ⎙ print set = every document of the order in one file',
 'Table head: print all in the filter per type · upload documents (many files, matched by name) · tick rows → print documents… choose types / order · WMS / courier data is simulated in the prototype']];
