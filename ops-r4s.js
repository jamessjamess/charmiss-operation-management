/* ops-r4s.js — v1.11.4 · CR "Quota กองเดียว · หน้าการจัดส่งสินค้า Layout แบบ Sales Order" — part B (Shipping page) + part C (Home / menu / order stage names) — loaded after ops-r4c.js
   B1 one page, top to bottom: channel tabs (ทั้งหมด · MT ขายขาด · MT ฝากขาย · TT · Online · ไม่คิดเงิน · Other) + top-right buttons (↻ · ใบส่งมอบขนส่ง · รายงาน · 🚚 จองรถทั้งหมดที่พร้อม)
      · filter card 1 (order date · status chips · search · Excel) · filter card 2 (due · Courier) · list head (count · print all by filter · sort) · table · 50 a page
   B2 no KPI cards · the old tabs: คิวงานค้าง → ⚑ มีปัญหา + เกินกำหนด · ใบส่งมอบขนส่ง / รายงาน → buttons (sub-pages) · สถานะจาก WMS → the status badge opens the WMS + Shippop timeline
      · statuses รอหยิบ · แพ็กแล้ว · จองรถแล้ว · กำลังจัดส่ง · ส่งถึงแล้ว (ต้องส่ง = the first four) · defaults ต้องส่ง · date ทั้งหมด · sort กำหนดส่งก่อน
   B3 / B4 the columns and one next-step per row by status (roles that cannot act see who it waits for · จำลอง Courier / WMS only with mock data)
   B5 floating bulk bar · print-all buttons with counts · B6 tab / chip / head numbers come from the same rows · B8 old addresses (?tab= · ?channel=Direct) land on the new page
   C  Home card + menu badge use ต้องส่ง / มีปัญหา · order list shipping names = the B2 names · menu group "Order Management System" · orders list: the stage head bar is cut */
Object.assign(dict.th,{r4sT_all:'ทั้งหมด',r4sT_MTO:'MT ขายขาด',r4sT_MTC:'MT ฝากขาย',r4sT_TT:'TT',r4sT_ON:'Online',r4sT_NS:'ไม่คิดเงิน',r4sT_OT:'Other',
 r4sS_todo:'ต้องส่ง',r4sS_pick:'รอหยิบ',r4sS_packed:'แพ็กแล้ว',r4sS_booked:'จองรถแล้ว',r4sS_transit:'กำลังจัดส่ง',r4sS_done:'ส่งถึงแล้ว',r4sS_problem:'⚑ มีปัญหา',
 r4sW_over:'เกินกำหนด',r4sW_doc:'เอกสารติด',r4sW_book:'จองรถไม่สำเร็จ',r4sW_fail:'ส่งไม่สำเร็จ',r4sW_ret:'คืนสินค้า',r4sW_wms:'WMS แจ้งปัญหา',
 r4sRefresh:'Refresh',r4sHandover:'ใบส่งมอบขนส่ง',r4sReport:'รายงาน',r4sBookAll:'จองรถทั้งหมดที่พร้อม',r4sDateL:'วันที่สั่ง',r4sStL:'สถานะ',r4sDueL:'กำหนดส่ง',r4sCourierL:'Courier',
 r4sD_all:'ทั้งหมด',r4sD_today:'วันนี้',r4sD_7:'7 วัน',r4sD_14:'14 วัน',r4sD_30:'30 วัน',r4sD_custom:'ระบุช่วง',r4sFrom:'ตั้งแต่',r4sTo:'ถึง',
 r4sQ:'ค้นหา ออเดอร์ · ลูกค้า · เลขเอกสาร · PO · เลขพัสดุ · SKU',r4sXls:'Excel',r4sDue_all:'ทั้งหมด',r4sDue_today:'ส่งวันนี้',r4sDue_tmr:'ส่งพรุ่งนี้',r4sDue_over:'เกินกำหนด',r4sDue_none:'ยังไม่ระบุวันที่',
 r4sCourierAll:'ทุก Courier',r4sCourierNone:'ยังไม่มี Courier',r4sListH:'รายการจัดส่ง',r4sPrintAll:'PRINT ทั้งหมดตาม FILTER',r4sP_pick:'ใบหยิบ',r4sP_dn:'ใบส่งของ',r4sP_doc:'เอกสาร',r4sP_label:'ใบปะหน้า',
 r4sSortL:'เรียง',r4sSort_due:'กำหนดส่งก่อน',r4sSort_new:'สั่งล่าสุดก่อน',r4sC_st:'สถานะ',r4sC_cust:'Customer name',r4sC_order:'Order',r4sC_doc:'Document number',r4sC_ref:'Reference',r4sC_due:'Due date',r4sC_qty:'Qty (pcs)',
 r4sC_print:'ใบส่งของ / เอกสาร',r4sC_label:'ใบปะหน้า',r4sC_track:'Tracking',r4sC_next:'ถัดไป',r4sWaitDoc:'รอเลขเอกสาร',r4sSkus:'{n} SKU',r4sPrinted:'✓ พิมพ์แล้ว',r4sNoTrack:'ยังไม่มีเลขพัสดุ',
 r4sDueB_over:'เกินกำหนด',r4sDueB_today:'วันนี้',r4sDueB_tmr:'พรุ่งนี้',r4sDueEst:'ประมาณจากระยะส่ง',
 r4sN_waitWms:'รอ WMS หยิบ',r4sN_waitDocNo:'รอบัญชีออกเลขเอกสาร',r4sN_book:'จองรถ',r4sN_label:'พิมพ์ใบปะหน้า',r4sN_track:'ติดตาม',r4sN_pod:'ดู POD',r4sN_resend:'ส่งใหม่ (TRCLOUD)',r4sN_rebook:'จองใหม่',
 r4sN_waitWh:'รอคลังสินค้าจองรถ',r4sN_waitWhL:'รอคลังสินค้าพิมพ์ใบปะหน้า',r4sN_waitWhR:'รอคลังสินค้าจองใหม่',r4sN_waitAcc:'รอบัญชีส่งเอกสารใหม่',r4sN_waitPf:'รอ Platform จัดส่ง',r4sN_mockC:'จำลอง Courier ›',r4sN_mockW:'จำลอง WMS แพ็กเสร็จ ›',
 r4sSel:'เลือก {n}',r4sB_book:'จองรถ',r4sB_dn:'พิมพ์ใบส่งของ',r4sB_label:'พิมพ์ใบปะหน้า',r4sB_hand:'สร้างใบส่งมอบขนส่ง',r4sB_clear:'ล้าง',
 r4sWhy_book:'ไม่มีรายการที่แพ็กแล้วและจองได้ในที่เลือก',r4sWhy_right:'บทบาทนี้ไม่มีสิทธิ์',r4sWhy_label:'ยังไม่มีรายการที่จองรถแล้ว (มีเลขพัสดุ)',r4sWhy_hand:'ยังไม่มีรายการที่แพ็กแล้วและยังไม่อยู่ในใบส่งมอบ',r4sWhy_doc:'ยังไม่มีเลขเอกสาร',
 r4sWhy_all:'ไม่มีรายการแพ็กแล้วที่จองได้ในตัวกรองนี้',r4sBookQ:'จองรถ {n} รายการที่แพ็กแล้วในตัวกรองนี้?',r4sBookOk:'จองรถ {n} รายการ',r4sCancel:'ยกเลิก',r4sBooked:'จองรถแล้ว {n} รายการ',r4sBookFailN:'จองไม่สำเร็จ {n}',
 r4sNone:'ไม่มีรายการตามตัวกรองนี้',r4sBack:'← รายการจัดส่ง',r4sRepH:'รายงานจัดส่ง · สถานะ × ช่องทาง',r4sRepNote:'นับด้วยกติกาเดียวกับแท็บและชิปของหน้ารายการจัดส่ง',r4sRepOld:'รายงานงานค้างเดิม',
 r4sTl:'ดู Timeline WMS + Shippop',r4sTlWms:'WMS',r4sTlSp:'Shippop / Courier',r4sTlNone:'ยังไม่มีข้อมูล',r4sRO:'บทบาทนี้ดูได้อย่างเดียว — ปุ่มที่ทำไม่ได้แสดงเป็นข้อความว่ารอใคร',
 r4sRange:'{a}–{b} จาก {n}',r4sHomeL:'ต้องส่ง',r4sHomeSub:'มีปัญหา {n}',r4sBadgeTip:'ต้องส่ง {a} · มีปัญหา {b}',fuWMS:'Timeline จัดส่ง',
 shipT_pick:'รอหยิบ',shipT_book:'แพ็กแล้ว',shipT_ship:'กำลังจัดส่ง',shipT_done:'ส่งถึงแล้ว',shipSt_pod:'ส่งถึงแล้ว (POD)',jnDoneAt:'ส่งถึงแล้ว',cr6TL_done:'ส่งถึงแล้ว',
 olSh_pick:'รอหยิบ',olSh_book:'แพ็กแล้ว',olSh_booked:'จองรถแล้ว',olSh_ship:'กำลังจัดส่ง',olSh_done:'ส่งถึงแล้ว',olDoneAt:'ส่งถึงแล้ว {d}',olSh_returned:'คืนสินค้า'});
Object.assign(dict.en,{r4sT_all:'All',r4sT_MTO:'MT outright',r4sT_MTC:'MT consignment',r4sT_TT:'TT',r4sT_ON:'Online',r4sT_NS:'Free goods',r4sT_OT:'Other',
 r4sS_todo:'To ship',r4sS_pick:'To pick',r4sS_packed:'Packed',r4sS_booked:'Truck booked',r4sS_transit:'In transit',r4sS_done:'Delivered',r4sS_problem:'⚑ Problem',
 r4sW_over:'Overdue',r4sW_doc:'Document stuck',r4sW_book:'Booking failed',r4sW_fail:'Delivery failed',r4sW_ret:'Returned',r4sW_wms:'WMS issue',
 r4sRefresh:'Refresh',r4sHandover:'Handover sheet',r4sReport:'Report',r4sBookAll:'Book every packed order',r4sDateL:'Order date',r4sStL:'Status',r4sDueL:'Due',r4sCourierL:'Courier',
 r4sD_all:'All',r4sD_today:'Today',r4sD_7:'7 days',r4sD_14:'14 days',r4sD_30:'30 days',r4sD_custom:'Range',r4sFrom:'From',r4sTo:'To',
 r4sQ:'Search order · customer · document · PO · tracking · SKU',r4sXls:'Excel',r4sDue_all:'All',r4sDue_today:'Due today',r4sDue_tmr:'Due tomorrow',r4sDue_over:'Overdue',r4sDue_none:'No date set',
 r4sCourierAll:'Every courier',r4sCourierNone:'No courier yet',r4sListH:'Shipments',r4sPrintAll:'PRINT ALL BY FILTER',r4sP_pick:'Pick list',r4sP_dn:'Delivery note',r4sP_doc:'Document',r4sP_label:'Label',
 r4sSortL:'Sort',r4sSort_due:'Due first',r4sSort_new:'Newest order first',r4sC_st:'Status',r4sC_cust:'Customer name',r4sC_order:'Order',r4sC_doc:'Document number',r4sC_ref:'Reference',r4sC_due:'Due date',r4sC_qty:'Qty (pcs)',
 r4sC_print:'Delivery note / document',r4sC_label:'Label',r4sC_track:'Tracking',r4sC_next:'Next',r4sWaitDoc:'Waiting for the document no.',r4sSkus:'{n} SKU',r4sPrinted:'✓ printed',r4sNoTrack:'No tracking no. yet',
 r4sDueB_over:'Overdue',r4sDueB_today:'Today',r4sDueB_tmr:'Tomorrow',r4sDueEst:'estimated from lead time',
 r4sN_waitWms:'Waiting for WMS to pick',r4sN_waitDocNo:'Waiting for accounting (document no.)',r4sN_book:'Book truck',r4sN_label:'Print label',r4sN_track:'Track',r4sN_pod:'See POD',r4sN_resend:'Resend (TRCLOUD)',r4sN_rebook:'Book again',
 r4sN_waitWh:'Waiting for the warehouse to book',r4sN_waitWhL:'Waiting for the warehouse to print the label',r4sN_waitWhR:'Waiting for the warehouse to book again',r4sN_waitAcc:'Waiting for accounting to resend',r4sN_waitPf:'Waiting for the platform to ship',r4sN_mockC:'Simulate courier ›',r4sN_mockW:'Simulate WMS packed ›',
 r4sSel:'{n} selected',r4sB_book:'Book truck',r4sB_dn:'Print delivery notes',r4sB_label:'Print labels',r4sB_hand:'Create handover sheet',r4sB_clear:'Clear',
 r4sWhy_book:'Nothing packed and bookable in the selection',r4sWhy_right:'This role has no right for this',r4sWhy_label:'Nothing booked (with tracking no.) in the selection',r4sWhy_hand:'Nothing packed and not yet on a handover sheet',r4sWhy_doc:'No document number yet',
 r4sWhy_all:'Nothing packed and bookable in this filter',r4sBookQ:'Book a truck for the {n} packed orders in this filter?',r4sBookOk:'Book {n}',r4sCancel:'Cancel',r4sBooked:'{n} booked',r4sBookFailN:'{n} failed',
 r4sNone:'Nothing matches this filter',r4sBack:'← Shipments',r4sRepH:'Shipping report · status × channel',r4sRepNote:'Counted with the same rules as the tabs and chips of the list',r4sRepOld:'Earlier work-queue report',
 r4sTl:'See the WMS + Shippop timeline',r4sTlWms:'WMS',r4sTlSp:'Shippop / courier',r4sTlNone:'No data yet',r4sRO:'This role can only view — steps it cannot do show who they wait for',
 r4sRange:'{a}–{b} of {n}',r4sHomeL:'To ship',r4sHomeSub:'{n} with a problem',r4sBadgeTip:'To ship {a} · problem {b}',fuWMS:'Shipping timeline',
 shipT_pick:'To pick',shipT_book:'Packed',shipT_ship:'In transit',shipT_done:'Delivered',olSh_pick:'To pick',olSh_book:'Packed',olSh_booked:'Truck booked',olSh_ship:'In transit',olSh_returned:'Returned'});

/* ---------------------------------------------------------------- the model: one row per order on the page */
const R4S_CHS=['all','MTO','MTC','TT','ON','NS','OT'],R4S_STS=['pick','packed','booked','transit','done'],R4S_CHIPS=['todo',...R4S_STS,'problem'],R4S_WARN=['over','doc','book','fail','ret','wms'];
const R4S_KIND={'mt-outright':'MTO','mt-consign':'MTC',tt:'TT',online:'ON',marketplace:'ON',nonsale:'NS',direct:'OT'};
const R4S_CHP={MTO:'MT-outright',MTC:'MT-consign',TT:'TT',ON:'Online',NS:'nonsale',OT:'Other'};   // the channel names in the address
const R4S={view:'list',ch:'all',st:'todo',date:'all',from:'',to:'',due:'all',courier:'all',q:'',sort:'due',page:1,per:50,sel:new Set(),url:null};
function r4sReset(){Object.assign(R4S,{view:'list',ch:'all',st:'todo',date:'all',from:'',to:'',due:'all',courier:'all',q:'',sort:'due',page:1,url:null});R4S.sel.clear()}
function r4sMock(){return!(db&&db.cr7Live)}   // mock-data mode: every connection is simulated until a live Shippop / WMS link is switched on
function r4sCanBook(o){return typeof cr7ShipCan==='function'&&cr7ShipCan(o)}   // the one check of the จองรถ / จองใหม่ buttons (v1.11.5 adds its own right)
function r4sChOf(o){return R4S_KIND[cr7Kind(o)]||'OT'}
/** รอหยิบ · แพ็กแล้ว · จองรถแล้ว · กำลังจัดส่ง · ส่งถึงแล้ว — from the order stage (R4) and the WMS / Shippop facts */
function r4sSt(o){const s=shipStage(o);if(!s)return null;const st=cr7Stage(o);
 if(s==='done')return(o.deliveryFail||o.ship==='returned'||o.status==='returned')&&!o.deliveredAt?'transit':'done';
 if(st===5)return'transit';if(o.shippop&&o.shippop.no)return'booked';
 if(s==='ship')return cr7Kind(o)==='marketplace'&&!o.shippop?'booked':'transit';if(s==='book')return'packed';return'pick'}
function r4sDueSet(o){return!!((o.draft&&o.draft.dueDate)||o.dueDate)}
function r4sWarn(o,st,dd){const F=typeof cr7Flags==='function'?cr7Flags(o):[],w=[],jobs=typeof cr7Jobs==='function'?cr7Jobs(o):[];
 if(st!=='done'&&dd!=null&&dd<0)w.push('over');
 if(F.includes('docStuck')||F.includes('syncStuck')||jobs.some(j=>j.status==='stuck'))w.push('doc');
 if(o.bookFail&&!(o.shippop&&o.shippop.no))w.push('book');
 const ret=(o.deliveryFail&&o.deliveryFail.status==='returned')||o.ship==='returned'||o.status==='returned'||F.includes('returning');
 if(o.deliveryFail&&!ret)w.push('fail');if(ret)w.push('ret');
 if((fuWMS(o)||{}).status==='exception')w.push('wms');return w}
function r4sRow(o){const st=r4sSt(o);if(!st)return null;const due=cr7Due(o)||'',dd=due?opsDays(due):null,sp=o.shippop||{};
 return{o,id:o.id,st,ch:r4sChOf(o),dd,due,dueSet:r4sDueSet(o),w:r4sWarn(o,st,dd),day:o.time?dateKey(o.time):'',courier:sp.courier||o.carrier||'',doc:shipDocNo(o),trk:sp.no||o.tracking||'',lab:!!(sp.no)}}
function r4sAll(){return shipAll().map(r4sRow).filter(Boolean)}
/** one filter for every number on the page: skip = the filter a count stands for (tabs skip 'ch' · chips skip 'st') */
function r4sPass(r,skip){
 if(skip!=='ch'&&R4S.ch!=='all'&&r.ch!==R4S.ch)return false;
 if(skip!=='st'){const s=R4S.st;if(s==='todo'?r.st==='done':s==='problem'?!r.w.length:r.st!==s)return false}
 if(R4S.date!=='all'){const d=r.day?opsDays(r.day):null;if(d==null)return false;
  if(R4S.date==='today'){if(d!==0)return false}else if(R4S.date==='custom'){if(R4S.from&&r.day<R4S.from)return false;if(R4S.to&&r.day>R4S.to)return false}else if(d<-(+R4S.date-1)||d>0)return false}
 if(R4S.due!=='all'){const k=R4S.due;if(k==='today'?r.dd!==0:k==='tmr'?r.dd!==1:k==='over'?!r.w.includes('over'):k==='none'?r.dueSet:false)return false}
 if(R4S.courier!=='all'&&(R4S.courier==='-'?!!r.courier:r.courier!==R4S.courier))return false;
 const q=String(R4S.q||'').trim().toLowerCase();if(!q)return true;const o=r.o,p=partner(o.partner)||{};
 return[o.id,o.customer,p.name,r.doc,shipPoRef(o),r.trk,r.courier,...getOrderLines(o).map(l=>l.sku)].filter(Boolean).join(' ').toLowerCase().includes(q)}
function r4sSort(R){const due=r=>r.due||'9999-99-99';return R.sort(R4S.sort==='new'?(a,b)=>(b.o.time||0)-(a.o.time||0):(a,b)=>due(a).localeCompare(due(b))||(a.o.time||0)-(b.o.time||0))}
function r4sRows(A){return r4sSort((A||r4sAll()).filter(r=>r4sPass(r)))}
function r4sTabs(A){A=A||r4sAll();return R4S_CHS.map(k=>({k,label:t('r4sT_'+k),n:A.filter(r=>r4sPass(r,'ch')&&(k==='all'||r.ch===k)).length}))}
function r4sChips(A){A=A||r4sAll();return R4S_CHIPS.map(k=>({k,label:t('r4sS_'+k),n:A.filter(r=>r4sPass(r,'st')&&(k==='todo'?r.st!=='done':k==='problem'?r.w.length>0:r.st===k)).length}))}
function r4sCounts(){const A=r4sAll();return{todo:A.filter(r=>r.st!=='done').length,problem:A.filter(r=>r.w.length).length}}
function r4sGo(p){Object.assign(R4S,{page:1},p||{});if(p&&p.view==null&&R4S.view!=='list')R4S.view='list';if(view!=='workQueue')navigate('workQueue');render()}
function r4sOpenHandover(){r4sGo({view:'handover'})}function r4sOpenReport(){r4sGo({view:'report'})}function r4sCloseSide(){r4sGo({view:'list'})}

/* ---------------------------------------------------------------- B8 · addresses: old ?tab= / ?channel= and the page state in #workQueue?… */
function r4sChParam(v){v=String(v||'');const m={all:'all',mt:'MTO','mt-outright':'MTO',mto:'MTO','mt-consign':'MTC',mtc:'MTC',tt:'TT',on:'ON',online:'ON',ns:'NS',nonsale:'NS',ot:'OT',other:'OT',direct:'OT',di:'OT'};return m[v.toLowerCase()]||null}
function r4sParams(){const o={};const add=s=>new URLSearchParams(s).forEach((v,k)=>{o[k]=v});if(location.search)add(location.search.slice(1));const m=/^#workQueue\?(.*)$/.exec(location.hash||'');if(m)add(m[1]);return o}
function r4sFromUrl(){const key=location.search+'|'+location.hash;if(key===R4S.url)return;R4S.url=key;const p=r4sParams();
 if(p.tab){const tb=p.tab;if(tb==='queue'){R4S.view='list';R4S.st='problem'}else if(tb==='handover')R4S.view='handover';else if(tb==='report')R4S.view='report';else R4S.view='list'}
 if(['list','handover','report'].includes(p.view))R4S.view=p.view;if(R4S_CHIPS.includes(p.status))R4S.st=p.status;
 const ch=r4sChParam(p.channel||p.ch);if(ch)R4S.ch=ch;if(['all','today','tmr','over','none'].includes(p.due))R4S.due=p.due;R4S.page=1}
function r4sWriteUrl(){if(view!=='workQueue'||typeof selectedOrderId!=='undefined'&&selectedOrderId)return;const p=new URLSearchParams();if(R4S.view!=='list')p.set('view',R4S.view);if(R4S.st!=='todo')p.set('status',R4S.st);if(R4S.ch!=='all')p.set('channel',R4S_CHP[R4S.ch]);
 const sp=new URLSearchParams(location.search.slice(1));['tab','channel','status'].forEach(k=>sp.delete(k));const s=String(sp)?'?'+sp:'',h='#workQueue'+(String(p)?'?'+p:'');
 if(location.hash!==h||location.search!==s)history.replaceState(null,'',location.pathname+s+h);R4S.url=location.search+'|'+location.hash}
window.addEventListener('hashchange',()=>{if(!session||view!=='workQueue'||!/^#workQueue(\?|$)/.test(location.hash))return;if(location.search+'|'+location.hash!==R4S.url)render()});

/* ---------------------------------------------------------------- B3 / B4 · the cells */
const r4sB=(cls,attrs,label,title,off)=>`<button type="button" class="${cls}" ${attrs} data-c5-keep${off?' disabled':''}${title?` title="${esc(title)}"`:''}>${label}</button>`;
function r4sWho(o,st){const w=fuWMS(o),sp=o.shippop||{};
 if(st==='pick')return shipDocNo(o)?['WMS',(w&&w.asOf)||0]:[L('บัญชี','Accounting'),0];
 if(st==='packed')return['WMS',(w&&w.asOf)||0];
 if(st==='booked')return[sp.no?'Shippop'+(sp.courier?' · '+sp.courier:''):t('shipPlatform'),sp.at||0];
 if(st==='transit')return[sp.courier||o.carrier||'Courier',shipHook(o,'picked_up')||o.shippedAt||0];
 return[sp.courier||o.carrier||'Courier',o.deliveredAt||shipHook(o,'delivered')||0]}
function r4sNext(r){const o=r.o,id=esc(o.id),wait=k=>`<span class="r4s-wait" data-r4s-wait>${t(k)}</span>`;let main='',sub='';const pl=orderActionPlan(o);
 if(r.w.includes('doc'))main=pl&&pl.action==='cr7Resend'&&pl.allowed?r4sB('r4s-nx danger',`data-cr7-next="${id}" data-act="cr7Resend" data-r4s-nx="resend"`,t('r4sN_resend')):wait('r4sN_waitAcc');
 else if(r.w.includes('book')&&r.st==='packed')main=r4sCanBook(o)?r4sB('r4s-nx danger',`data-r4s-act="book" data-id="${id}" data-r4s-nx="rebook"`,t('r4sN_rebook')):wait('r4sN_waitWhR');
 else if(r.st==='pick')main=wait(r.doc?'r4sN_waitWms':'r4sN_waitDocNo');
 else if(r.st==='packed'){if(r4sCanBook(o)&&cr7Bookable(o))main=r4sB('r4s-nx primary',`data-r4s-act="book" data-id="${id}" data-r4s-nx="book"`,t('r4sN_book'));
  else if(pl&&pl.action&&pl.allowed&&pl.action!=='fuWMS'&&pl.action!=='cr7Book')main=r4sB('r4s-nx primary',`data-cr7-next="${id}" data-act="${esc(pl.action)}" data-r4s-nx="plan"`,esc(t(pl.label)));
  else main=wait('r4sN_waitWh')}
 else if(r.st==='booked')main=r.lab?(cr7ShipCan(o)?r4sB('r4s-nx secondary',`data-r4s-act="label" data-id="${id}" data-r4s-nx="label"`,t('r4sN_label')):wait('r4sN_waitWhL')):wait('r4sN_waitPf');
 else if(r.st==='transit')main=r4sB('r4s-nx linkish',`data-r4s-tl="${id}" data-r4s-nx="track"`,t('r4sN_track'));
 else main=r4sB('r4s-nx linkish',`data-r4s-tl="${id}" data-r4s-nx="pod"`,t('r4sN_pod'));
 if(r4sMock()){if(r.st==='pick'&&r.doc&&fuCan('wms.receive',o.partner))sub=`<button type="button" class="r4s-mock" data-r4s-act="wms" data-id="${id}" data-c5-keep>${t('r4sN_mockW')}</button>`;
  else if((r.st==='booked'||r.st==='transit')&&o.shippop&&!o.deliveryFail&&cr7HookCan())sub=`<button type="button" class="r4s-mock" data-r4s-act="hook" data-id="${id}" data-c5-keep>${t('r4sN_mockC')}</button>`}
 return main+sub}
function r4sRowHTML(r){const o=r.o,id=esc(o.id),on=R4S.sel.has(o.id),p=partner(o.partner)||{},[who,at]=r4sWho(o,r.st),ls=getOrderLines(o),po=shipPoRef(o);
 const dueB=r.st==='done'||r.dd==null?'':r.dd<0?'over':r.dd===0?'today':r.dd===1?'tmr':'';
 const pr=k=>{const x=shipPrintOf(o,k);return`<span class="r4s-prw">${r4sB('r4s-prb',`data-r4s-print="${k}" data-id="${id}"`,t('r4sP_'+k),r.doc?'':t('r4sWhy_doc'),!r.doc)}${x?`<small class="r4s-done-p" title="${esc(fmtDateTime(x.at))}">${t('r4sPrinted')}</small>`:''}</span>`};
 const lx=shipPrintOf(o,'label');
 return`<tr data-r4s-row="${id}" data-st="${r.st}" class="r4s-tr${r.st==='done'?' r4s-ok':''}${r.w.length?' r4s-warn':''}${on?' sel':''}">
<td class="r4s-c1"><input type="checkbox" data-r4s-sel="${id}" ${on?'checked':''} aria-label="${id}"></td>
<td class="r4s-c2">${r4sB('r4s-st r4s-st-'+r.st,`data-r4s-tl="${id}" data-r4s-badge="${r.st}"`,t('r4sS_'+r.st),t('r4sTl'))}<small class="r4s-who">${esc(who)}${at?' · '+esc(fmtDateTime(at)):''}</small>${r.w.length?`<span class="r4s-ws">${r.w.map(k=>`<span class="r4s-w" data-r4s-w="${k}">${t('r4sW_'+k)}</span>`).join('')}</span>`:''}</td>
<td class="r4s-c3"><b class="r4s-cust">${esc(o.customer||p.name||'—')}</b><span class="r4s-ch r4s-ch-${r.ch}" data-r4s-rch="${r.ch}">${t('r4sT_'+r.ch)}</span></td>
<td>${r4sB('linkish r4s-oid',`data-r4s-order="${id}"`,id)}</td>
<td>${r.doc?`<b data-r4s-doc>${esc(r.doc)}</b>`:`<span class="muted" data-r4s-nodoc>${t('r4sWaitDoc')}</span>`}</td>
<td>${po?esc(po):'<span class="muted">–</span>'}</td>
<td class="r4s-due">${r.due?`<b>${esc(fmtDate(r.due))}</b>`:'<span class="muted">—</span>'}${dueB?` <span class="r4s-db r4s-db-${dueB}" data-r4s-due="${dueB}">${t('r4sDueB_'+dueB)}</span>`:''}${r.due&&!r.dueSet?`<small class="muted">${t('r4sDueEst')}</small>`:''}</td>
<td class="num"><b>${n(shipPcs(o))}</b><small>${tp('r4sSkus',{n:ls.length})}</small></td>
<td class="r4s-pr">${pr('dn')}${pr('doc')}</td>
<td class="r4s-lb">${r.lab?`<span class="r4s-prw">${r4sB('r4s-prb',`data-r4s-print="label" data-id="${id}" data-r4s-labelbtn`,t('r4sP_label'))}${lx?`<small class="r4s-done-p">${t('r4sPrinted')}</small>`:''}</span>`:'<span class="muted">–</span>'}</td>
<td class="r4s-trk">${r.trk?`${r4sB('linkish',`data-r4s-tl="${id}"`,esc(r.trk))}<small>${esc(r.courier)}</small>`:`<span class="muted">${t('r4sNoTrack')}</span>${r.courier?`<small>${esc(r.courier)}</small>`:''}`}</td>
<td class="r4s-nx-c">${r4sNext(r)}</td></tr>`}

/* ---------------------------------------------------------------- B1 · the page */
function r4sBookIds(rows){return rows.filter(r=>r.st==='packed'&&cr7Bookable(r.o)&&r4sCanBook(r.o)).map(r=>r.id)}
function r4sSelRows(A){return A.filter(r=>R4S.sel.has(r.id))}
function r4sBulk(A){const S=r4sSelRows(A);if(!S.length)return'';const bk=r4sBookIds(S),lb=S.filter(r=>r.lab),ho=S.filter(r=>fuReady(r.o)&&!fuManifestFor(r.o.id)&&!['shipped','delivered'].includes(r.o.ship)),hc=fuCan('handover.create');
 const b=(k,cnt,why)=>r4sB(k==='book'?'primary':'',`data-r4s-bulk="${k}"`,t('r4sB_'+k)+(cnt!=null?` (${n(cnt)})`:''),why||'',!!why);
 return`<div class="r4s-bulkbar" data-r4s-bulkbar role="region" aria-label="${esc(tp('r4sSel',{n:S.length}))}"><b data-r4s-seln="${S.length}">${tp('r4sSel',{n:n(S.length)})}</b>
 ${b('book',bk.length,!S.some(r=>r4sCanBook(r.o))?t('r4sWhy_right'):bk.length?'':t('r4sWhy_book'))}${b('dn',S.length)}${b('label',lb.length,lb.length?'':t('r4sWhy_label'))}${b('hand',ho.length,!hc?t('r4sWhy_right'):ho.length?'':t('r4sWhy_hand'))}
 ${r4sB('quiet','data-r4s-bulk="clear"',t('r4sB_clear'))}</div>`}
function r4sListPage(){const A=r4sAll(),all=r4sRows(A),pages=Math.max(1,Math.ceil(all.length/R4S.per));if(R4S.page>pages)R4S.page=pages;const a=(R4S.page-1)*R4S.per,R=all.slice(a,a+R4S.per);
 const tabs=r4sTabs(A),chips=r4sChips(A),bookAll=r4sBookIds(all),couriers=[...new Set(A.map(r=>r.courier).filter(Boolean))].sort(),ids=all.map(r=>r.id);
 const chip=(attr,k,cur,label,cnt)=>`<button type="button" class="r4s-chip${cur===k?' on':''}" data-${attr}="${k}" aria-pressed="${cur===k}">${label}${cnt!=null?` <i>${n(cnt)}</i>`:''}</button>`;
 const pc={pick:ids.length,dn:ids.length,doc:all.filter(r=>r.doc).length,label:all.filter(r=>r.lab).length};
 const pager=pages>1||all.length?`<div class="r4s-pager c5-pager" data-r4s-pager><span>${tp('r4sRange',{a:all.length?a+1:0,b:a+R.length,n:n(all.length)})}</span><span class="r4s-pages">${r4sB('',`data-r4s-page="${R4S.page-1}" aria-label="‹"`,'‹','',R4S.page<=1)}${Array.from({length:pages},(_,i)=>r4sB(R4S.page===i+1?'on':'',`data-r4s-page="${i+1}"`,String(i+1))).join('')}${r4sB('',`data-r4s-page="${R4S.page+1}" aria-label="›"`,'›','',R4S.page>=pages)}</span></div>`:'';
 return`<div class="r4s" data-r4s>
<div class="r4s-top"><div class="r4s-tabs" role="tablist">${tabs.map(x=>`<button type="button" role="tab" class="r4s-tab${R4S.ch===x.k?' on':''}" aria-selected="${R4S.ch===x.k}" data-r4s-ch="${x.k}" data-n="${x.n}">${esc(x.label)} <b>${n(x.n)}</b></button>`).join('')}</div>
 <div class="r4s-tools">${r4sB('','data-r4s-refresh','↻ '+t('r4sRefresh'))}${r4sB('','data-r4s-go="handover"',t('r4sHandover'))}${r4sB('','data-r4s-go="report"',t('r4sReport'))}${r4sB('primary',`data-r4s-bookall data-n="${bookAll.length}"`,'🚚 '+t('r4sBookAll')+` (${n(bookAll.length)})`,bookAll.length?'':t('r4sWhy_all'),!bookAll.length)}</div></div>
<section class="r4s-card r4s-f1" data-r4s-f1><div class="r4s-frow"><span class="r4s-fl">${t('r4sDateL')}</span>${['all','today','7','14','30','custom'].map(k=>chip('r4s-date',k,R4S.date,t('r4sD_'+k))).join('')}${R4S.date==='custom'?`<label class="r4s-rng">${t('r4sFrom')} <input type="date" data-r4s-from value="${esc(R4S.from)}"></label><label class="r4s-rng">${t('r4sTo')} <input type="date" data-r4s-to value="${esc(R4S.to)}"></label>`:''}</div>
 <div class="r4s-frow"><span class="r4s-fl">${t('r4sStL')}</span><span class="r4s-chips" data-r4s-chips>${chips.map(x=>chip('r4s-st',x.k,R4S.st,esc(x.label),x.n).replace('data-r4s-st=',`data-n="${x.n}" data-r4s-st=`)).join('')}</span></div>
 <div class="r4s-frow r4s-frow-q"><input type="search" class="r4s-q" data-r4s-q value="${esc(R4S.q)}" placeholder="${esc(t('r4sQ'))}" aria-label="${esc(t('r4sQ'))}">${r4sB('','data-r4s-xls','⤓ '+t('r4sXls'))}</div></section>
<section class="r4s-card r4s-f2" data-r4s-f2><span class="r4s-fl">${t('r4sDueL')}</span>${['all','today','tmr','over','none'].map(k=>chip('r4s-due',k,R4S.due,t('r4sDue_'+k))).join('')}
 <label class="r4s-cour">${t('r4sCourierL')} <select data-r4s-courier><option value="all">${t('r4sCourierAll')}</option>${couriers.map(c=>`<option value="${esc(c)}" ${R4S.courier===c?'selected':''}>${esc(c)}</option>`).join('')}<option value="-" ${R4S.courier==='-'?'selected':''}>${t('r4sCourierNone')}</option></select></label></section>
<section class="r4s-card r4s-list"><div class="r4s-lhead"><h2 data-r4s-count="${all.length}">${t('r4sListH')} (${n(all.length)})</h2>
 <div class="r4s-pall" data-r4s-pall><span>${t('r4sPrintAll')}</span>${['pick','dn','doc','label'].map(k=>r4sB('',`data-r4s-printall="${k}" data-n="${pc[k]}"`,`${t('r4sP_'+k)} (${n(pc[k])})`,'',!pc[k])).join('')}</div>
 <label class="r4s-sort">${t('r4sSortL')} <select data-r4s-sort><option value="due" ${R4S.sort==='due'?'selected':''}>${t('r4sSort_due')}</option><option value="new" ${R4S.sort==='new'?'selected':''}>${t('r4sSort_new')}</option></select></label></div>
 <div class="r4s-scroll"><table class="r4s-table c5-skip" data-r4s-table><thead><tr><th class="r4s-c1"><input type="checkbox" data-r4s-all ${R.length&&R.every(r=>R4S.sel.has(r.id))?'checked':''} aria-label="${esc(t('r4sT_all'))}"></th>
 ${['st','cust','order','doc','ref','due','qty','print','label','track','next'].map((k,i)=>`<th class="${i<2?'r4s-c'+(i+2):''}${k==='qty'?' num':''}">${t('r4sC_'+k)}</th>`).join('')}</tr></thead>
 <tbody>${R.map(r4sRowHTML).join('')||`<tr><td colspan="12"><div class="empty">${t('r4sNone')}</div></td></tr>`}</tbody></table></div>${pager}</section>
${r4sBulk(A)}</div>`}
function r4sSubHead(k){return`<div class="r4s-top r4s-subtop"><div>${r4sB('quiet','data-r4s-go="list"',t('r4sBack'))} <b class="r4s-subt">${t(k==='handover'?'r4sHandover':'r4sReport')}</b></div><div class="r4s-tools">${r4sB('','data-r4s-refresh','↻ '+t('r4sRefresh'))}</div></div>`}
function r4sReportHTML(){const A=r4sAll(),C=R4S_CHS.slice(1),cell=(f)=>A.filter(f).length;
 const rowsH=R4S_CHIPS.map(s=>{const f=r=>s==='todo'?r.st!=='done':s==='problem'?r.w.length>0:r.st===s;return`<tr data-r4s-rep="${s}"><td>${t('r4sS_'+s)}</td>${C.map(c=>`<td class="num">${n(cell(r=>r.ch===c&&f(r)))}</td>`).join('')}<td class="num"><b>${n(cell(f))}</b></td></tr>`}).join('');
 return`<section class="panel" data-r4s-repstat><div class="panelhead"><h2>${t('r4sRepH')}</h2></div><div class="tablewrap"><table class="c5-skip"><thead><tr><th>${t('r4sStL')}</th>${C.map(c=>`<th class="num">${t('r4sT_'+c)}</th>`).join('')}<th class="num">${t('r4sT_all')}</th></tr></thead><tbody>${rowsH}</tbody></table></div><p class="small muted">${t('r4sRepNote')}</p></section>`}
function r4sPage(){r4sFromUrl();if(R4S.view==='handover')return`<div class="r4s" data-r4s data-r4s-handover>${r4sSubHead('handover')}${fuHandoverPage()}</div>`;
 if(R4S.view==='report')return`<div class="r4s" data-r4s data-r4s-report>${r4sSubHead('report')}${r4sReportHTML()}<h3 class="r4s-h3">${t('r4sRepOld')}</h3>${fuReportPage(fuReportData())}</div>`;
 return r4sListPage()}
{const B=fuQueuePage;fuQueuePage=function(){if(!session||!fuCan('operations.view'))return B.apply(this,arguments);
 if(fuTab!=='ship'){const m=fuTab;fuTab='ship';R4S.view=m==='handover'?'handover':m==='report'?'report':'list';if(m==='queue')R4S.st='problem'}
 return r4sPage()}}
{const B=logoutForUserSwitch;logoutForUserSwitch=function(){r4sReset();return B.apply(this,arguments)}}

/* ---------------------------------------------------------------- the timeline panel (status badge · tracking · ติดตาม / ดู POD) = the tracking drawer with WMS + Shippop */
function r4sTlExtra(o){const w=fuWMS(o),H=(db.cr7Hooks||[]).filter(h=>h.orderId===o.id),sp=o.shippop,J=(db.cr7ShipQueue||[]).filter(j=>j.orderId===o.id);
 const wl=w?[`${L('สถานะ','Status')} <b>${esc(w.status||'')}</b>`,esc([w.sourceRef,'v'+(w.version||0)].filter(Boolean).join(' · ')),w.asOf?esc(fmtDateTime(w.asOf)):'',(w.items||[]).length?esc(`${L('หยิบ','picked')} ${n((w.items||[]).reduce((s,i)=>s+(+i.picked||0),0))} · ${L('แพ็ก','packed')} ${n((w.items||[]).reduce((s,i)=>s+(+i.packed||0),0))}`):'']:[];
 const sl=[...J.map(j=>({at:j.at||j.time||0,k:'Shippop '+(j.cmd||''),d:j.status||''})),...(sp?[{at:sp.at||0,k:t('r4sS_booked'),d:[sp.courier,sp.no].filter(Boolean).join(' · ')}]:[]),...H.map(h=>({at:h.at,k:h.status,d:h.reason||''}))].sort((a,b)=>(a.at||0)-(b.at||0));
 return`<div class="r4s-tlx"><section data-r4s-tlwms><h3 class="ship-h3">${t('r4sTlWms')}</h3>${w?`<p class="small">${wl.filter(Boolean).join(' · ')}</p>`:`<p class="muted small">${t('r4sTlNone')}</p>`}</section>
 <section data-r4s-tlsp><h3 class="ship-h3">${t('r4sTlSp')}</h3>${sl.length?`<ul class="ship-log">${sl.map(x=>`<li><time>${esc(x.at?fmtDateTime(x.at):'—')}</time><b>${esc(x.k)}</b><span>${esc(x.d)}</span></li>`).join('')}</ul>`:`<p class="muted small">${t('r4sTlNone')}</p>`}</section></div>`}
{const B=shipTrackHTML;shipTrackHTML=function(o){let h=B.apply(this,arguments);const r=r4sRow(o);
 h=h.replace(/<button type="button" class="primary" data-cr7-next="[^"]*" data-act="fuWMS">[^<]*<\/button>/,'');
 if(r)h=h.replace(/<span class="pill ship-st ship-st-[a-z]*">[^<]*<\/span>/,`<span class="r4s-st r4s-st-${r.st}">${t('r4sS_'+r.st)}</span>${r.w.map(k=>` <span class="r4s-w">${t('r4sW_'+k)}</span>`).join('')}`);
 return`<div data-r4s-timeline="${esc(o.id)}">${h}${r4sTlExtra(o)}</div>`}}
/* the old "สถานะจาก WMS" step (orders list · drawers) opens this timeline */
if(typeof cr7Do==='function'){const B=cr7Do;cr7Do=function(id,act){if(act==='fuWMS'){shipTrack(id);return{ok:true}}return B.apply(this,arguments)}}

/* ---------------------------------------------------------------- events */
function r4sXls(){const A=r4sAll(),S=r4sSelRows(A),os=S.length?S:r4sRows(A),pr=(o,k)=>{const p=shipPrintOf(o,k);return p?fmtDateTime(p.at):''};
 const rows=os.map(r=>{const o=r.o,p=partner(o.partner)||{};return{Order:o.id,Channel:t('r4sT_'+r.ch),Customer:o.customer||p.name||'',Document:r.doc,Reference:shipPoRef(o),Due:r.due,Status:t('r4sS_'+r.st),Problems:r.w.map(k=>t('r4sW_'+k)).join(', '),
  Pieces:shipPcs(o),SKUs:getOrderLines(o).map(l=>l.sku+' x'+l.qty).join(', '),Courier:r.courier,Tracking:r.trk,'Delivery note':pr(o,'dn'),Document_print:pr(o,'doc'),Label:pr(o,'label'),Address:o.address||'',Phone:o.phone||''}});
 const name='shipments-'+dateKey(Date.now()).replace(/-/g,'');
 if(window.XLSX&&XLSX.utils&&!window.SHIP_NO_PRINT){const ws=XLSX.utils.json_to_sheet(rows),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Shipments');XLSX.writeFile(wb,name+'.xlsx')}return rows.length}
function r4sBookNow(ids){if(!ids.length)return toast(t('r4sWhy_all'));const r=cr7Book(ids);toast(tp('r4sBooked',{n:n(r.count)})+(r.failed&&r.failed.length?' · '+tp('r4sBookFailN',{n:r.failed.length}):''));ids.forEach(id=>{if(!(r.failed||[]).includes(id))R4S.sel.delete(id)});render();shipDwRefresh();return r}
function r4sAskBookAll(){const ids=r4sBookIds(r4sRows());if(!ids.length)return toast(t('r4sWhy_all'));
 showModal(`<div class="dialogbody r4s-confirm" data-r4s-confirm data-ids="${esc(ids.join(','))}"><h2>🚚 ${t('r4sBookAll')}</h2><p>${tp('r4sBookQ',{n:n(ids.length)})}</p><div class="r4s-cbtn"><button type="button" class="primary" data-r4s-bookall-ok>${tp('r4sBookOk',{n:n(ids.length)})}</button><button type="button" data-close>${t('r4sCancel')}</button></div></div>`);bindClose()}
function r4sHandoverFor(ids){if(!fuCan('handover.create'))return toast(t('r4sWhy_right'));fuManifestForm();setTimeout(()=>{document.querySelectorAll('#modal input[name="orders"]').forEach(x=>{if(ids.includes(x.value)){x.checked=true;x.dispatchEvent(new Event('change',{bubbles:true}))}})},0)}
let r4sQT=null;
document.addEventListener('click',e=>{if(!session)return;const inDw=e.target.closest&&e.target.closest('#cr6Drawer,#modal');if(view!=='workQueue'&&!inDw)return;
 const el=e.target.closest&&e.target.closest('[data-r4s-ch],[data-r4s-st],[data-r4s-date],[data-r4s-due],[data-r4s-page],[data-r4s-refresh],[data-r4s-go],[data-r4s-bookall],[data-r4s-bookall-ok],[data-r4s-xls],[data-r4s-printall],[data-r4s-print],[data-r4s-bulk],[data-r4s-act],[data-r4s-tl],[data-r4s-order]');
 if(!el){const tr=e.target.closest&&e.target.closest('tr[data-r4s-row]');if(tr&&!e.target.closest('button,input,a,select,label')&&typeof cr6OrderDrawer==='function')cr6OrderDrawer(tr.dataset.r4sRow);return}
 if(el.disabled)return;const d=el.dataset;e.preventDefault();e.stopPropagation();const one=id=>db.orders.find(x=>x.id===id);
 if(d.r4sCh!=null&&el.matches('.r4s-tab'))return r4sGo({ch:d.r4sCh});if(d.r4sSt!=null&&el.matches('.r4s-chip'))return r4sGo({st:d.r4sSt});
 if(d.r4sDate!=null)return r4sGo({date:d.r4sDate});if(d.r4sDue!=null)return r4sGo({due:d.r4sDue});if(d.r4sPage!=null){R4S.page=Math.max(1,+d.r4sPage);return render()}
 if(el.hasAttribute('data-r4s-refresh')){if(typeof cr7QuotaSweep==='function')try{cr7QuotaSweep()}catch(x){}render();return toast(t('r4sRefresh')+' ✓')}
 if(d.r4sGo)return r4sGo({view:d.r4sGo});if(el.hasAttribute('data-r4s-bookall'))return r4sAskBookAll();
 if(el.hasAttribute('data-r4s-bookall-ok')){const box=el.closest('[data-r4s-confirm]'),ids=String(box&&box.dataset.ids||'').split(',').filter(Boolean),m=document.getElementById('modal');if(m&&m.open)m.close();return r4sBookNow(ids)}
 if(el.hasAttribute('data-r4s-xls')){const k=r4sXls();return toast(`⤓ ${t('r4sXls')} · ${n(k)}`)}
 if(d.r4sPrintall){const rows=r4sRows();return shipPreview(d.r4sPrintall,rows.map(r=>r.id))}
 if(d.r4sPrint)return shipPreview(d.r4sPrint,[d.id]);
 if(d.r4sBulk){const S=r4sSelRows(r4sAll());if(d.r4sBulk==='clear'){R4S.sel.clear();return render()}if(d.r4sBulk==='book')return r4sBookNow(r4sBookIds(S));
  if(d.r4sBulk==='dn')return shipPreview('dn',S.map(r=>r.id));if(d.r4sBulk==='label')return shipPreview('label',S.filter(r=>r.lab).map(r=>r.id));if(d.r4sBulk==='hand')return r4sHandoverFor(S.map(r=>r.id));return}
 if(d.r4sAct){const id=d.id,o=one(id);if(!o)return;if(d.r4sAct==='book')return r4sBookNow([id]);if(d.r4sAct==='label')return shipPreview('label',[id]);
  if(d.r4sAct==='wms'){const r=fuMockWMS(id,'ready');if(r&&r.ok===false)toast(t(r.error||'workDenied'));render();return shipDwRefresh()}
  if(d.r4sAct==='hook'){const r=cr7HookNext(id);if(r&&!r.ok)toast(t(r.error));render();return shipDwRefresh()}return}
 if(d.r4sTl)return shipTrack(d.r4sTl);if(d.r4sOrder&&typeof cr6OrderDrawer==='function')return cr6OrderDrawer(d.r4sOrder)},true);
document.addEventListener('change',e=>{if(view!=='workQueue'||!session)return;const el=e.target,d=el.dataset||{};
 if(d.r4sSel!=null){el.checked?R4S.sel.add(d.r4sSel):R4S.sel.delete(d.r4sSel);return render()}
 if(el.hasAttribute&&el.hasAttribute('data-r4s-all')){[...document.querySelectorAll('[data-r4s-sel]')].forEach(x=>el.checked?R4S.sel.add(x.dataset.r4sSel):R4S.sel.delete(x.dataset.r4sSel));return render()}
 if(el.hasAttribute&&el.hasAttribute('data-r4s-courier'))return r4sGo({courier:el.value});if(el.hasAttribute&&el.hasAttribute('data-r4s-sort')){R4S.sort=el.value;return render()}
 if(el.hasAttribute&&el.hasAttribute('data-r4s-from'))return r4sGo({from:el.value});if(el.hasAttribute&&el.hasAttribute('data-r4s-to'))return r4sGo({to:el.value})});
document.addEventListener('input',e=>{if(view!=='workQueue'||!e.target.matches||!e.target.matches('[data-r4s-q]'))return;const el=e.target;R4S.q=el.value;R4S.page=1;clearTimeout(r4sQT);
 r4sQT=setTimeout(()=>{const pos=el.selectionStart;render();const x=document.querySelector('[data-r4s-q]');if(x){x.focus();try{x.setSelectionRange(pos,pos)}catch{}}},250)});
/* after each paint: the address shows the state · the read-only note lives in the ⓘ tooltip */
{const B=bind;bind=function(){B.apply(this,arguments);if(!session||view!=='workQueue')return;try{r4sWriteUrl();const ro=!fuCan('handover.create');
 if(ro)document.querySelectorAll('[data-hp="workQueue"]').forEach(b=>{b.title=t('r4sRO');b.dataset.r4sRo='1'});document.querySelectorAll('#page .c5-ro').forEach(x=>x.remove())}catch(x){console.warn('r4s bind',x)}}}
if(typeof HP!=='undefined')HP.workQueue=[['หน้าเดียว: แท็บช่องทาง · ตัวกรองวันที่สั่ง · สถานะ (ต้องส่ง = รอหยิบ + แพ็กแล้ว + จองรถแล้ว + กำลังจัดส่ง) · กำหนดส่ง · Courier','กดป้ายสถานะ / เลขพัสดุ → Timeline WMS + Shippop · ปุ่ม "ถัดไป" หนึ่งปุ่มต่อแถวตามสถานะ',
 'ติ๊กหลายแถว → แถบด้านล่าง: จองรถ · พิมพ์ใบส่งของ / ใบปะหน้า · สร้างใบส่งมอบขนส่ง · PRINT ทั้งหมดตาม FILTER พิมพ์ทุกแถวที่กรองอยู่','บทบาทที่ทำไม่ได้เห็นข้อความว่ารอใคร · ข้อมูลสถานะมาจาก WMS / Shippop (ในต้นแบบเป็นข้อมูลจำลอง)'],
 ['One page: channel tabs · order date · status (to ship = to pick + packed + truck booked + in transit) · due · courier','Click a status badge / tracking no. → WMS + Shippop timeline · one "Next" button per row by status',
 'Tick rows → the bar at the bottom: book · print delivery notes / labels · create the handover sheet · PRINT ALL BY FILTER prints every filtered row','Roles that cannot act see who the step waits for · statuses come from WMS / Shippop (simulated in the prototype)']];

/* ---------------------------------------------------------------- C · Home card + menu badge (ต้องส่ง / มีปัญหา) · menu group name · orders list head bar cut */
{const B=homeData;homeData=function(){const D=B.apply(this,arguments);try{if(D&&D.pulse)D.pulse.forEach(p=>{if(p.id==='backlog'){const c=r4sCounts();p.label=t('r4sHomeL');p.value=n(c.todo);p.sub=tp('r4sHomeSub',{n:n(c.problem)});p.go='workQueue'}})}catch(x){console.warn('r4s home',x)}return D}}
{const B=supNavGroups;supNavGroups=function(){const h=B.apply(this,arguments);if(!session||typeof h!=='string'||!h.includes('data-view="workQueue"'))return h;try{const c=r4sCounts();if(!c.todo)return h;const tpl=document.createElement('template');tpl.innerHTML=h;
 const b=tpl.content.querySelector('button[data-view="workQueue"]');if(!b||b.querySelector('.sq-badge'))return h;b.insertAdjacentHTML('beforeend',`<b class="sq-badge${c.problem?' r4s-nb':''}" data-sq-badge="${c.todo}" data-r4s-nav="${c.todo}|${c.problem}" title="${esc(tp('r4sBadgeTip',{a:c.todo,b:c.problem}))}">${n(c.todo)}</b>`);return tpl.innerHTML}catch(x){return h}}}
if(typeof CR6_GROUP_EN!=='undefined')CR6_GROUP_EN.o2c='ORDER MANAGEMENT SYSTEM';dict.en.navO2C='OMS · ORDER MANAGEMENT SYSTEM';
{const B=page;page=function(){let h=B.apply(this,arguments);if(session&&view==='orders'&&typeof h==='string')h=h.replace(/<div class="panelhead"><h2 id="cr4StageHead">[\s\S]*?<\/div>/,'');return h}}
