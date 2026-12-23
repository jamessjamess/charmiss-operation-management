/* ops-r16.js — v1.11.16 · CR "การจัดส่งสินค้า: สถานะ 3 ค่า · เวลาสร้างเอกสาร · ลูกค้า / คู่ค้ามารับเอง · ตัดการจองรถ (จองใน WMS) · เอกสารส่งของจาก Template ล็อกตาม Flow"
   Loaded after ops-r14f.js — replaces the Shipping parts of ops-r14s.js (same names, reassigned).
   A  3 statuses: รอจัดส่ง (Stage 4) · จัดส่งแล้ว (5) · ส่งถึงแล้ว (6) — the courier detail is the line under the badge · default chip รอจัดส่ง
   B  document-created time (ERP number = Stage 4 entry) · shipped time · delivered / received time · ⏱ age vs SLA · date filter by document date · sorts · วิธีส่ง filter · Excel columns
   C  customer pickup (มารับเอง): method per order · partner default + pickup rounds · create-order step ② · นัดรับ · ยืนยันรับของ · ใบรับสินค้า PDF · Stage 5 skipped
   D  seed: pickup orders · partner defaults · document times
   E  no truck booking in OMS (WMS books) · delivery document from a Template, one type per flow, locked · docs column [PO] [IV|SO|ST|TS] [ปะหน้า] [อื่น ๆ] [⎙] · print status
   F  ชิ้น column = pieces only */
Object.assign(dict.th,{
 r16G_all:'ทั้งหมด',r16G_wait:'รอจัดส่ง',r16G_ship:'จัดส่งแล้ว',r16G_done:'ส่งถึงแล้ว',r16G_reprint:'พิมพ์ซ้ำ',
 r14S_wait:'รอ WMS จัดส่ง',r14S_platform:'Platform จัดส่ง',r14S_pickup:'มารับเอง · ยังไม่นัด',r14S_picksched:'มารับเอง · นัดแล้ว',r14S_pickwait:'รอยืนยันผู้รับ',
 r14W_pickover:'เลยนัดรับ',r14W_pickwait:'รอยืนยันผู้รับ',r14W_short:'รับไม่ครบ',r14W_norcpt:'ขาดใบรับสินค้า',
 r16NoTrk:'ยังไม่มีเลขพัสดุ',r16TrkPick:'มารับเอง · นัด {d}',r16TrkPickNo:'มารับเอง · ยังไม่นัด',r16TrkPickDone:'มารับเอง · รับแล้ว {d}',r16TrkPlat:'Platform จัดส่ง',r16Pick:'มารับเอง',
 r16DocAt:'สร้างเอกสาร {d}',r16Age:'⏱ {x} นับจากสร้างเอกสาร',r16H:'{n} ชม.',r16D:'{n} วัน',r16DH:'{d} วัน {h} ชม.',r16AgeTip:'SLA {n} วันทำการนับจากสร้างเอกสาร · ครบ {d}',
 r16DateK_doc:'วันที่สร้างเอกสาร',r16DateK_order:'วันที่สั่ง',r16Sort_docOld:'สร้างเอกสารก่อน',r16Sort_docNew:'สร้างเอกสารล่าสุด',
 r16ML:'วิธีส่ง',r16M_all:'ทุกวิธี',r16M_courier:'Courier (ทุกเจ้า)',r16M_c:'Courier: {c}',r16M_notrk:'ยังไม่มีเลขพัสดุ',r16M_pickup:'ลูกค้ามารับเอง',r16M_platform:'Platform จัดส่ง',
 r16N_waitWms:'รอ WMS จัดส่ง',r16N_sched:'นัดรับ',r16N_conf:'ยืนยันรับของ',r16N_resched:'เลื่อนนัด',r16N_rcptPrint:'🖨 พิมพ์ใบรับสินค้า',r16N_rcptView:'ดูใบรับสินค้า',r16N_rcptUp:'แนบใบรับสินค้า',
 r16Meth_courier:'ส่งโดย Courier',r16Meth_pickup:'ลูกค้ามารับเอง',r16Meth_platform:'Platform จัดส่ง',r16MethL:'วิธีรับสินค้า',r16MethChange:'เปลี่ยน',
 r16Times:'เวลา',r16T_doc:'สร้างเอกสาร',r16T_ship:'จัดส่ง',r16T_recv:'ส่งถึง / รับของ',r16Skip5:'ข้าม · มารับเอง',r16TNone:'—',
 r16PsNo:'ยังไม่พิมพ์',r16PsOk:'พิมพ์แล้ว',r16PsTip:'ครั้งที่ {i} · {by} · {at}',r16Copy:'สำเนา · พิมพ์ครั้งที่ {n}',r16Orig:'ต้นฉบับ',r16Prev:'ตัวอย่าง · ยังไม่นับการพิมพ์',
 r16NoPoTk:'ไม่ได้เปิดจาก PO Ticket',r16NoPoTip:'ออเดอร์ MT นี้ไม่ได้เปิดจาก PO Ticket — ไม่มีไฟล์ PO ในชุดเอกสาร (อัปโหลด PO ภายหลังไม่ได้)',r16NoDocNo:'ยังไม่มีเลขเอกสารจาก ERP',
 r16UpLabel:'อัปโหลด / แทนที่ใบปะหน้า (จาก WMS)',r16NoUp:'เอกสารนี้มาจากระบบ — อัปโหลดไม่ได้',r16Rcpt:'ใบรับสินค้า (มารับเอง)',
 r14D_dl:'เอกสารส่งของ',r14DN_dl:'เอกสารส่งของ',r14DN_other:'อื่น ๆ',r14DN_label:'ใบปะหน้า',r14O_rcpt:'ใบรับสินค้า (มารับเอง)',r14O_rcptform:'ใบรับสินค้า (แบบพิมพ์)',r14Src_wms:'WMS',r14Src_tpl:'Template ระบบ',
 r14SetTip:'พิมพ์ทุกเอกสารของออเดอร์นี้ในไฟล์เดียว (PO → เอกสารส่งของ → ใบปะหน้า → อื่น ๆ)',r14Lack:'ขาด{list}',
 r16Dl_iv:'ใบกำกับภาษี / ใบแจ้งหนี้',r16Dl_so:'ใบสั่งขาย / ใบส่งสินค้า',r16Dl_st:'ใบโอนสินค้าฝากขาย',r16Dl_ts:'ใบเบิกสินค้า',
 r16SchedH:'นัดรับสินค้า · {c}',r16SchedOrders:'ออเดอร์ (ลูกค้าเดียวกัน)',r16SchedDate:'วันที่',r16SchedTime:'เวลา',r16SchedNext:'รอบถัดไป: {d}',r16SchedTmr:'พรุ่งนี้ {d}',r16SchedContact:'ผู้ติดต่อ',r16SchedPhone:'โทร',r16SchedNote:'หมายเหตุ',
 r16SchedOk:'บันทึกนัดรับ',r16SchedDone:'นัดรับแล้ว {n} ออเดอร์ · {d}',r16NeedDate:'เลือกวันที่นัดรับ',r16NeedOne:'เลือกอย่างน้อย 1 ออเดอร์',r16SameCust:'เลือกได้เฉพาะออเดอร์ของลูกค้าเดียวกัน',r16NotPick:'ออเดอร์นี้ไม่ได้รับสินค้าแบบมารับเอง',r16BadStage:'ทำได้เฉพาะออเดอร์ Stage 4–5',
 r16Rounds:'รอบมารับ',r16NoRound:'ไม่มีรอบประจำ',
 r16ConfH:'ยืนยันรับของ · {c}',r16ConfAt:'เวลารับของ',r16ConfBy:'ชื่อผู้รับ',r16ConfPlate:'ทะเบียนรถ',r16ConfFile:'ใบรับสินค้าที่เซ็นแล้ว',r16ConfFileReq:'(จำเป็น)',r16ConfQty:'จำนวนที่รับ',r16ConfFull:'รับครบ',r16ConfPart:'รับไม่ครบ',
 r16ConfOk:'ยืนยันรับของ ({n})',r16ConfDone:'ยืนยันรับของแล้ว {n} ออเดอร์ → ส่งถึงแล้ว',r16NeedBy:'ใส่ชื่อผู้รับ',r16NeedRcpt:'แนบใบรับสินค้าก่อน (ตั้งค่า: บังคับแนบ)',r16ConfSku:'SKU',r16ConfOrd:'สั่ง',r16ConfGot:'รับ',
 r16MethH:'เปลี่ยนวิธีรับสินค้า · {id}',r16MethWarn:'มีเลขพัสดุจาก WMS แล้ว · แจ้งคลังยกเลิกใน WMS',r16MethWhy:'เหตุผล',r16MethOk:'บันทึก',r16MethDone:'เปลี่ยนเป็น {m}',r16MethHist:'ประวัติ',r16MethStage:'เปลี่ยนได้เฉพาะก่อนจัดส่ง (Stage 4)',
 r16EvSched:'นัดรับสินค้า',r16EvConf:'ยืนยันรับของ (มารับเอง)',r16EvMeth:'เปลี่ยนวิธีรับสินค้า',r16EvRcpt:'แนบใบรับสินค้า',
 r16CfgSla:'SLA จัดส่ง (วันทำการ นับจากสร้างเอกสาร)',r16CfgRcpt:'บังคับแนบใบรับสินค้าเมื่อยืนยันรับของ',
 r16BkWhy:'ไม่มีออเดอร์มารับเองในที่เลือก',r16B_sched:'📅 นัดรับ',r16B_conf:'✓ ยืนยันรับของ',
 r16PmH:'วิธีรับสินค้าเริ่มต้น · รอบมารับ',r16PmHint:'ใช้เป็นค่าเริ่มต้นตอนสร้างออเดอร์ (เปลี่ยนได้ที่ขั้น ②) · มารับเอง = แนะนำวันนัดรับตามรอบถัดไป',r16PmTab:'วิธีรับสินค้า',r16PmCust:'ลูกค้า / คู่ค้า',r16PmGroup:'กลุ่ม',r16PmSaved:'บันทึกแล้ว · {c}',
 r16Wd:'อา,จ,อ,พ,พฤ,ศ,ส',r16EPick:'วันนัดรับ',r16EPickHint:'แนะนำรอบถัดไปของลูกค้า · บันทึกเป็นนัดรับของออเดอร์',
 r16HdrRcpt:'ใบรับสินค้า (ลูกค้ามารับเอง)',r16Sign_recv:'ผู้รับสินค้า',r16Sign_send:'ผู้ส่งสินค้า',r16Sign_auth:'ผู้มีอำนาจลงนาม',r16Sign_wh:'ผู้ส่งมอบ (คลัง)',r16Plate:'ทะเบียนรถ',r16DateBox:'วันที่ / เวลา',
 fuSubtitle:'ติดตามงานรายออเดอร์ • จองรถ / นัดรับ • สถานะจาก WMS และ Courier • เอกสาร',r14N_mock:'จำลอง WMS ›',r14N_waitWh:'รอคลัง / Admin',r14TlH:'Timeline · ERP + WMS + Courier',r14CfgH:'ตั้งค่าการจัดส่ง'});
Object.assign(dict.en,{
 r16G_all:'All',r16G_wait:'To ship',r16G_ship:'Shipped',r16G_done:'Delivered',r16G_reprint:'Reprinted',
 r14S_wait:'Waits for WMS to ship',r14S_platform:'Platform ships',r14S_pickup:'Customer pickup · not booked',r14S_picksched:'Customer pickup · booked',r14S_pickwait:'Awaiting receiver confirmation',
 r14W_pickover:'Pickup date passed',r14W_pickwait:'Awaiting receiver confirmation',r14W_short:'Received short',r14W_norcpt:'Missing goods receipt',
 r16NoTrk:'No tracking no. yet',r16TrkPick:'Pickup · {d}',r16TrkPickNo:'Pickup · not booked',r16TrkPickDone:'Pickup · received {d}',r16TrkPlat:'Platform ships',r16Pick:'Pickup',
 r16DocAt:'Document {d}',r16Age:'⏱ {x} since the document',r16H:'{n} h',r16D:'{n} d',r16DH:'{d} d {h} h',r16AgeTip:'SLA {n} working days from the document · due {d}',
 r16DateK_doc:'Document date',r16DateK_order:'Order date',r16Sort_docOld:'Oldest document first',r16Sort_docNew:'Newest document first',
 r16ML:'Method',r16M_all:'All methods',r16M_courier:'Courier (any)',r16M_c:'Courier: {c}',r16M_notrk:'No tracking no. yet',r16M_pickup:'Customer pickup',r16M_platform:'Platform ships',
 r16N_waitWms:'Waits for WMS',r16N_sched:'Book pickup',r16N_conf:'Confirm receipt',r16N_resched:'Reschedule',r16N_rcptPrint:'🖨 Print goods receipt',r16N_rcptView:'View receipt',r16N_rcptUp:'Attach receipt',
 r16Meth_courier:'Courier',r16Meth_pickup:'Customer pickup',r16Meth_platform:'Platform ships',r16MethL:'Receipt method',r16MethChange:'Change',
 r16Times:'Times',r16T_doc:'Document',r16T_ship:'Shipped',r16T_recv:'Delivered / received',r16Skip5:'Skipped · pickup',r16TNone:'—',
 r16PsNo:'Not printed',r16PsOk:'Printed',r16PsTip:'Time {i} · {by} · {at}',r16Copy:'Copy · print no. {n}',r16Orig:'Original',r16Prev:'Preview · not counted as a print',
 r16NoPoTk:'Not opened from PO Ticket',r16NoPoTip:'This MT order was not opened from a PO Ticket — no PO file in the set (a PO cannot be uploaded later)',r16NoDocNo:'No ERP document number yet',
 r16UpLabel:'Upload / replace the label (from WMS)',r16NoUp:'This document comes from the system — it cannot be uploaded',r16Rcpt:'Goods receipt (pickup)',
 r14D_dl:'Delivery doc',r14DN_dl:'Delivery documents',r14DN_other:'Other',r14DN_label:'Labels',r14O_rcpt:'Goods receipt (pickup)',r14O_rcptform:'Goods receipt (form)',r14Src_wms:'WMS',r14Src_tpl:'System template',
 r14SetTip:'Print every document of this order in one file (PO → delivery document → label → other)',r14Lack:'Missing {list}',
 r16Dl_iv:'Tax invoice / invoice',r16Dl_so:'Sales order / delivery note',r16Dl_st:'Consignment transfer',r16Dl_ts:'Stock requisition',
 r16SchedH:'Book pickup · {c}',r16SchedOrders:'Orders (same customer)',r16SchedDate:'Date',r16SchedTime:'Time',r16SchedNext:'Next round: {d}',r16SchedTmr:'Tomorrow {d}',r16SchedContact:'Contact',r16SchedPhone:'Phone',r16SchedNote:'Note',
 r16SchedOk:'Save pickup',r16SchedDone:'Pickup booked for {n} orders · {d}',r16NeedDate:'Choose the pickup date',r16NeedOne:'Choose at least 1 order',r16SameCust:'Orders of one customer only',r16NotPick:'This order is not a customer pickup',r16BadStage:'Stage 4–5 orders only',
 r16Rounds:'Pickup rounds',r16NoRound:'No fixed round',
 r16ConfH:'Confirm receipt · {c}',r16ConfAt:'Received at',r16ConfBy:'Receiver name',r16ConfPlate:'Plate no.',r16ConfFile:'Signed goods receipt',r16ConfFileReq:'(required)',r16ConfQty:'Quantity received',r16ConfFull:'All received',r16ConfPart:'Received short',
 r16ConfOk:'Confirm receipt ({n})',r16ConfDone:'{n} orders received → delivered',r16NeedBy:'Enter the receiver name',r16NeedRcpt:'Attach the goods receipt first (setting: required)',r16ConfSku:'SKU',r16ConfOrd:'Ordered',r16ConfGot:'Received',
 r16MethH:'Change the receipt method · {id}',r16MethWarn:'WMS already sent a tracking no. · ask the warehouse to cancel it in WMS',r16MethWhy:'Reason',r16MethOk:'Save',r16MethDone:'Changed to {m}',r16MethHist:'History',r16MethStage:'Only before shipping (Stage 4)',
 r16EvSched:'Pickup booked',r16EvConf:'Receipt confirmed (pickup)',r16EvMeth:'Receipt method changed',r16EvRcpt:'Goods receipt attached',
 r16CfgSla:'Shipping SLA (working days from the document)',r16CfgRcpt:'Goods receipt required when confirming a pickup',
 r16BkWhy:'No pickup order in the selection',r16B_sched:'📅 Book pickup',r16B_conf:'✓ Confirm receipt',
 r16PmH:'Default receipt method · pickup rounds',r16PmHint:'Used as the default when an order is created (can be changed at step ②) · pickup = suggests the next round',r16PmTab:'Receipt method',r16PmCust:'Customer / partner',r16PmGroup:'Group',r16PmSaved:'Saved · {c}',
 r16Wd:'Sun,Mon,Tue,Wed,Thu,Fri,Sat',r16EPick:'Pickup date',r16EPickHint:'The customer’s next round is suggested · saved as the order’s pickup',
 r16HdrRcpt:'Goods receipt (customer pickup)',r16Sign_recv:'Received by',r16Sign_send:'Delivered by',r16Sign_auth:'Authorised signature',r16Sign_wh:'Handed over by (warehouse)',r16Plate:'Plate no.',r16DateBox:'Date / time',
 fuSubtitle:'Track each order • booking / pickup • status from WMS and courier • documents',r14N_mock:'Simulate WMS ›',r14N_waitWh:'Waits for warehouse / admin',r14TlH:'Timeline · ERP + WMS + courier',r14CfgH:'Shipping settings'});

/* ---------------------------------------------------------------- A · the model: 3 groups · details under the badge */
['tobook','booked','bookfail'].forEach(k=>{delete R14_GRP[k]});
Object.assign(R14_GRP,{wait:'wait',platform:'wait',pickup:'wait',picksched:'wait',pickwait:'ship'});
const R16_SUBS=['wait','platform','pickup','picksched','pickwait','picked','transit','out','fail','ret','unknown','done'];
const R16={pv:0,xls:null};
/** receipt method: Marketplace = the platform ships · else the order's choice (default Courier) */
function r16Method(o){if(!o)return'courier';if(cr7Kind(o)==='marketplace')return'platform';return o.r16m==='pickup'?'pickup':'courier'}
function r16Trk(o){const sp=o.shippop||{};return sp.no||o.tracking||''}
r14Sub=function(o){if(!o||o.status==='cancelled')return null;const s=cr7Stage(o),m=r16Method(o);
 if(s===4){if(m==='platform')return'platform';if(m==='pickup')return o.r16pick&&o.r16pick.at?'picksched':'pickup';return'wait'}
 if(s===5){if(m==='pickup')return'pickwait';const T=r14Trk(o).filter(e=>e.map!=='done'),L=T[T.length-1];if(L)return L.map||'unknown';if(o.deliveryFail&&!o.deliveredAt)return o.deliveryFail.status==='returned'?'ret':'fail';return'picked'}
 if(s===6)return'done';return null};
/* B · times: document created (= Stage 4 entry) · shipped · delivered / received */
function r16DocAt(o){if(o.r16docAt)return o.r16docAt;const d=orderDoc(o)||{};return d.time||d.at||0}
function r16ShipAt(o){const s=cr7Stage(o);if(s!==5&&s!==6)return 0;if(o.r16skip5)return 0;const w=o.r14wms;return o.shippedAt||(w&&w.st==='shipped'&&w.at)||0}
function r16RecvAt(o){if(cr7Stage(o)!==6)return 0;return(o.r16rcv&&o.r16rcv.at)||o.deliveredAt||(o.pod&&o.pod.at)||0}
function r16Cfg(){const c=r14Cfg();if(!(+c.slaD>0))c.slaD=1;if(c.rcptReq==null)c.rcptReq=true;return c}
function r16Wday(ts){return new Date(dateKey(ts)+'T00:00:00Z').getUTCDay()}
function r16AddWork(ts,days){let t0=ts,k=0;while(k<days){t0+=864e5;const w=r16Wday(t0);if(w!==0&&w!==6)k++}return t0}
function r16Dur(h){h=Math.floor(h);if(h<24)return tp('r16H',{n:h});const d=Math.floor(h/24),r=h%24;return r?tp('r16DH',{d,h:r}):tp('r16D',{n:d})}
/** ⏱ age from the document: until shipped (or now) · over = past the SLA in working days */
function r16Age(o){const a=r16DocAt(o);if(!a)return null;const end=r16ShipAt(o)||r16RecvAt(o)||Date.now(),lim=r16AddWork(a,r16Cfg().slaD);return{h:Math.max(0,(end-a)/36e5),over:end>lim,lim,txt:r16Dur(Math.max(0,(end-a)/36e5))}}
function r16Bk(d,tm){return Date.parse(`${d}T${tm||'10:00'}:00+07:00`)}
function r16HM(ts){const x=new Date(ts+7*36e5);return String(x.getUTCHours()).padStart(2,'0')+':'+String(x.getUTCMinutes()).padStart(2,'0')}
/* C · partner defaults: method + pickup rounds (weekdays + time) */
function r16Pms(){return db.r16pm||(db.r16pm={})}
function r16Pm(pid){const x=r16Pms()[pid]||{};return{method:x.method==='pickup'?'pickup':'courier',days:Array.isArray(x.days)?x.days.slice():[],time:x.time||''}}
function r16NextRound(pid,from){const P=r16Pm(pid);from=from||Date.now();if(!P.days.length)return 0;for(let i=0;i<15;i++){const day=dateKey(from+i*864e5),w=new Date(day+'T00:00:00Z').getUTCDay();if(!P.days.includes(w))continue;const at=r16Bk(day,P.time||'10:00');if(at>from+18e5)return at}return 0}
function r16Suggest(pid){const nx=r16NextRound(pid);if(nx)return{at:nx,k:'next'};return{at:r16Bk(dateKey(Date.now()+864e5),'10:00'),k:'tmr'}}
function r16WdName(w){return t('r16Wd').split(',')[w]||w}
function r16RoundTxt(pid){const P=r16Pm(pid);return P.days.length?P.days.map(r16WdName).join(' · ')+(P.time?' '+P.time:''):t('r16NoRound')}
function r16PartnerB(){const P=db.partners||[];return(P.find(p=>p.id==='p2')||P.find(p=>/partner b/i.test(p.name||''))||P.filter(p=>p.type==='MT').sort((a,b)=>String(a.id).localeCompare(String(b.id)))[1]||P.find(p=>p.type==='MT')||{}).id||''}
function r16PartnerTofu(){const P=db.partners||[];return(P.find(p=>p.id==='direct-tofu')||P.find(p=>/tofu/i.test(p.name||'')&&p.type!=='EC')||{}).id||''}
function r16PmSeed(force){const M=r16Pms(),b=r16PartnerB(),tf=r16PartnerTofu();if(b&&(force||!M[b]))M[b]={method:'pickup',days:[2,4],time:'10:00'};if(tf&&(force||!M[tf]))M[tf]={method:'pickup',days:[],time:''}}

/* flags: booking flags are gone · pickup: เลยนัดรับ · รอยืนยันผู้รับ · รับไม่ครบ · ขาดใบรับสินค้า */
r14Flags=function(o,sub,dd){const F=[],s=cr7Stage(o),m=r16Method(o);
 if(sub==='fail')F.push('fail');if(sub==='ret'||(s===6&&o.deliveryFail&&o.deliveryFail.status==='returned'&&!o.deliveredAt))F.push('ret');
 if(s===5&&m==='courier'&&!r16Trk(o))F.push('notrk');
 if(sub==='picksched'&&dateKey(o.r16pick.at)<dateKey(Date.now()))F.push('pickover');
 if(sub==='pickwait')F.push('pickwait');
 if(s!==6&&dd!=null&&dd<0&&!F.includes('pickover'))F.push('over');
 if(s===6&&o.r16rcv&&o.r16rcv.short)F.push('short');
 try{const M=r14Miss(o);if(M.includes('rcpt'))F.push('norcpt');if(M.some(k=>k!=='rcpt'))F.push('docs')}catch(e){}
 if(sub==='unknown')F.push('unknown');return F};
/** the line under the badge = detail · source · time */
r14Src=function(o,sub){const w=r14Wms(o),c=r14Cour(o)||'Courier',T=r14Trk(o),L=T[T.length-1],pk=o.r16pick||{},rv=o.r16rcv;
 if(sub==='platform')return[t('r16TrkPlat'),'',0];
 if(sub==='pickup')return[t('r16Pick'),t('r14S_pickup').split(' · ').pop(),0];
 if(sub==='picksched')return[t('r16Pick'),tp('r16TrkPick',{d:r14At(pk.at)}).split(' · ').pop(),0];
 if(sub==='pickwait')return['WMS',t('r14Wms_shipped'),w.at||o.shippedAt];
 if(sub==='wait')return['WMS',t('r14Wms_not'),w.at];
 if(sub==='done'){if(rv)return[t('r16Pick'),rv.by,rv.at];return[t('r14S_done'),c,o.deliveredAt||(o.pod&&o.pod.at)||(L&&L.at)]}
 if(L)return[L.map?t('r14S_'+L.map):L.raw,L.courier||c,L.at];return['WMS',t('r14Wms_shipped'),w.at||o.shippedAt]};
['th','en'].forEach(L=>{const D=dict[L];R16_SUBS.forEach(k=>{const v=D['r16G_'+R14_GRP[k]];D['olSh_'+k]=D['r7pSs_'+k]=D['r4Sub_'+k]=v});
 ['tobook','booked','bookfail','pick','packed','book'].forEach(k=>{D['olSh_'+k]=D['r7pSs_'+k]=D['r4Sub_'+k]=D['r4sS_'+k]=D['shipT_'+k]=D['r16G_wait']});
 ['wait','ship','done','all','reprint'].forEach(k=>{D['r14G_'+k]=D['r4sS_'+k]=D['r16G_'+k]});
 ['pickover','pickwait','short','norcpt'].forEach(k=>{D['r4sW_'+k]=D['r14W_'+k]})});
Object.assign(OL_SH_PILL,{wait:'ship-st-book',platform:'ship-st-book',pickup:'ship-st-book',picksched:'ship-st-book',pickwait:'ship-st-ship'});

/* E1 · no truck booking in OMS — WMS books · the tracking no. / courier / label come from WMS */
cr7Bookable=function(){return false};
r4sBookIds=function(){return[]};
/** mock WMS "shipped": a courier order gets its tracking no. + courier + label from WMS (pickup: none) */
{const B=r14WmsSet;r14WmsSet=function(id,st){const o=r14O(id);if(o&&st==='shipped'&&cr7Stage(o)===4&&r16Method(o)==='courier'&&!r16Trk(o)){const C=['Flash Express','Kerry Express','J&T Express'],c=C[(o.id.length+(o.id.charCodeAt(o.id.length-1)||0))%3],no='TH'+String(Date.now()).slice(-9)+(o.id.charCodeAt(o.id.length-1)%10);
  o.shippop={no,courier:c,at:Date.now(),wms:true};o.tracking=no;o.carrier=c}return B.apply(this,arguments)}}
r14MockOpts=function(o){const s=cr7Stage(o),m=r16Method(o),c=r14Cour(o)||'Flash Express',ev=std=>({k:'c:'+std,label:`${c} · ${t('r14S_'+std)}`,raw:r14RawOf(c,std)}),out=[];
 if(s===4&&m!=='platform')out.push({k:'wms',label:t('r14MockWms')});
 if(s===5&&m==='courier'){['picked','transit','out','done','fail','ret'].forEach(x=>out.push(ev(x)));out.push({k:'c:raw',label:`${c} · ${t('r14MockRaw')} (EXC-99)`,raw:'EXC-99 พัสดุตกค้าง'})}return out};

/* ---------------------------------------------------------------- E2 · delivery document: one type per flow, from a Template, no upload */
function r16DlType(o){if(!o||cr7Kind(o)==='marketplace')return null;const ch=r4sChOf(o),c=typeof r4Case==='function'?r4Case(o):1;
 if(ch==='NS')return'ts';if(ch==='MTC')return c===1?'so':'st';if(ch==='ON')return'so';return c===1?'iv':'ts'}
function r16DlNo(o){const ty=r16DlType(o);if(!ty)return'';const d=orderDoc(o)||{};return({iv:d.invoice,so:d.so,st:d.stNo,ts:d.tsNo}[ty])||r14DocNo(o)||''}
R14_DT.splice(0,R14_DT.length,'po','dl','label','other');
if(!R14_OSUB.includes('rcpt'))R14_OSUB.splice(1,0,'rcpt');
const R16_UPT=['label','other'];
{const B=r14Sys;r14Sys=function(o,ty){
 if(ty==='dl'){const T=r16DlType(o),no=r16DlNo(o);if(!T||!no||(o.r14nofile||{}).dl)return[];return[{id:'sys:'+o.id+':dl',oid:o.id,type:'dl',dl:T,name:no+'.pdf',no,src:'tpl',sys:true,mime:'application/pdf',at:r16DocAt(o)||o.time||0}]}
 if(ty==='label'){if(r16Method(o)!=='courier')return[];return B.call(this,o,'label').map(f=>Object.assign(f,{src:'wms'}))}
 if(ty==='other'){const out=B.call(this,o,'other');if(r16Method(o)==='pickup')out.push({id:'sys:'+o.id+':rcptform',oid:o.id,type:'other',sub:'rcptform',name:t('r14O_rcptform')+' · '+o.id+'.pdf',no:o.id,src:'tpl',sys:true,mime:'application/pdf',at:r16DocAt(o)||o.time||0});return out}
 return B.apply(this,arguments)}}
r14Use=function(o,ty){if(ty==='po')return r14Sys(o,'po').length>0;if(ty==='dl')return!!r16DlType(o);if(ty==='label')return r16Method(o)==='courier';return ty==='other'};
r14Need=function(o){const s=cr7Stage(o),m=r16Method(o),N=[];if(r16DlType(o))N.push('dl');if(s===6){if(m==='pickup')N.push('rcpt');else if(['MTO','MTC'].includes(r4sChOf(o)))N.push('pod')}return N};
r14Miss=function(o){const O=r14Files(o,'other');return r14Need(o).filter(k=>k==='pod'?!O.some(f=>f.sub==='pod'):k==='rcpt'?!O.some(f=>f.sub==='rcpt'):!r14Files(o,k).length)};
r14LackTxt=function(o){return r14Miss(o).map(k=>k==='pod'?t('r14DN_pod'):k==='rcpt'?t('r16Rcpt'):t('r14DN_'+k)).join(' · ')};
r14DocSet=function(o){const miss=r14Miss(o);return R14_DT.map(ty=>{const use=r14Use(o,ty),files=use?r14Files(o,ty):[],req=ty==='dl'||ty==='label'||(ty==='other'&&(miss.includes('pod')||miss.includes('rcpt')));
 const state=!use?'na':!files.length?'miss':files.every(f=>r14Prt(f))?'printed':'file';return{ty,use,files,req,state}})};
r14SubName=function(f){return f.sub==='misc'&&f.subName?f.subName:t('r14O_'+(f.sub||'misc'))};
r14DocName=function(f){if(f.type==='other')return r14SubName(f);if(f.type==='dl')return String(f.dl||'').toUpperCase()||t('r14D_dl');return t('r14DN_'+f.type)};
function r16Lbl(o,ty){return ty==='dl'?String(r16DlType(o)||'').toUpperCase():t('r14D_'+ty)}
/* E4 · print status under each chip · every print is logged (who · when) · reprints are copies */
r14LogPrint=function(parts){const L=r14Prts(),by=r14Me(),at=Date.now();parts.forEach(({o,f})=>{const x=L[f.id]||{},h=(x.h||(x.n?[{by:x.by,at:x.at}]:[])).slice(-19);h.push({by,at});const n0=x.n||0;L[f.id]={n:n0+1,by,at,h};
  orderEvent(o,'r14EvPrint',r14DocName(f)+' · '+(f.no||f.name)+(n0>0?' · '+tp('r16Copy',{n:n0+1}):''))});persist()};
function r16PrHist(f){const p=r14Prt(f);if(!p)return[];const H=p.h&&p.h.length?p.h:[{by:p.by,at:p.at}];return H.map((h,i)=>tp('r16PsTip',{i:i+1,by:h.by||'—',at:r14At(h.at)}))}
function r16PsHTML(x){if(!x.files.length)return'';const P=x.files.map(f=>({f,p:r14Prt(f)}));
 if(P.some(y=>!y.p))return x.ty==='dl'||x.ty==='label'?`<small class="r16-ps r16-ps-no" data-r16-ps="no">${t('r16PsNo')}</small>`:'';
 const n=Math.max(...P.map(y=>y.p.n||1)),tip=P.map(y=>r16PrHist(y.f)).flat().join('\n');
 return`<small class="r16-ps ${n>1?'r16-ps-rep':'r16-ps-ok'}" data-r16-ps="${n>1?'rep':'ok'}" data-n="${n}" title="${esc(tip)}">✓ ${t('r16PsOk')}${n>1?' ×'+n:''}</small>`}
/** E3 · [PO 🖨] [IV|SO|ST|TS 🖨] [ปะหน้า ↑] [+ อื่น ๆ] [⎙ พิมพ์ชุด] — no chip for what the flow does not use */
r14Chips=function(o,D){D=D||r14DocSet(o);const id=esc(o.id),any=D.some(x=>x.use&&x.files.length),up=r14CanUp();
 const c=D.filter(x=>x.use).map(x=>{const lab=r16Lbl(o,x.ty),at=`data-r14-dc="${x.ty}" data-id="${id}" data-st="${x.state}"`;let chip;
  if(x.state==='miss'&&x.ty==='label')chip=`<button type="button" class="r14-dc r14-dc-miss r16-dc-up" ${at} title="${esc(t('r16UpLabel'))}" data-c5-keep${up?'':' disabled'}>${lab} <i>↑</i></button>`;
  else if(x.state==='miss'&&x.ty==='other')chip=`<button type="button" class="r14-dc r14-dc-miss${x.req?' req':''}" ${at} title="${esc(t(x.req?'r14Ds_miss':'r14Ds_opt'))}" data-c5-keep${up?'':' disabled'}>+ ${lab}</button>`;
  else if(x.state==='miss')chip=`<span class="r14-dc r14-dc-na" ${at} title="${esc(t('r16NoDocNo'))}">${lab} —</span>`;
  else{const tip=x.state==='printed'?r16PrHist(x.files[0]).join('\n'):t('r14Ds_file');chip=`<button type="button" class="r14-dc r14-dc-${x.state}${x.ty==='other'&&x.req?' req':''}" ${at} title="${esc(tip)}" data-c5-keep>${lab}${x.ty==='other'?' '+x.files.length:''} <i>🖨</i></button>`}
  return`<span class="r16-dw" data-r16-dw="${x.ty}">${chip}${r16PsHTML(x)}</span>`});
 c.push(`<span class="r16-dw"><button type="button" class="r14-dc r14-set" data-r14-set="${id}" title="${esc(t('r14SetTip'))}" data-c5-keep${any?'':' disabled'}>${t('r14Set')}</button></span>`);
 const nopo=['MTO','MTC'].includes(r4sChOf(o))&&!D.find(x=>x.ty==='po').use?`<small class="r16-nopo" data-r16-nopo title="${esc(t('r16NoPoTip'))}">${t('r16NoPoTk')}</small>`:'';
 const s6=cr7Stage(o)===6?(r14Miss(o).length?`<small class="r14-lack" data-r14-lack>${esc(tp('r14Lack',{list:r14LackTxt(o)}))}</small>`:`<small class="r14-ok" data-r14-complete>${t('r14Complete')}</small>`):'';
 return`<span class="r14-chips r16-chips" data-r14-chips="${id}">${c.join('')}</span>${nopo}${s6}`};
/* uploads: label + other only (PO = PO Ticket · delivery document = system) */
{const B=r14Upload;r14Upload=function(oid,ty){if(!R16_UPT.includes(ty))return{ok:false,error:'r16NoUp'};return B.apply(this,arguments)}}
{const B=r14AskUp;r14AskUp=function(oid,ty,rep,sub){if(!R16_UPT.includes(ty))return toast(t('r16NoUp'));B.call(this,oid,ty,rep);const s=document.querySelector('#modal [data-r14-upsub]');if(s&&sub){s.value=sub;s.dispatchEvent(new Event('change',{bubbles:true}))}}}
{const B=r14Preview;r14Preview=function(oid,ty,fid){const o=r14O(oid);if(o&&!R16_UPT.includes(ty)&&!r14Files(o,ty).length)return toast(t(ty==='dl'?'r16NoDocNo':'r16NoUp'));B.apply(this,arguments);
 if(!R16_UPT.includes(ty))document.querySelectorAll('#modal [data-r14-pvrep],#modal [data-r14-pvadd]').forEach(b=>b.remove());
 if(ty==='other'){const f=o&&r14Files(o,'other').find(x=>x.id===(R14.pv||{}).fid);if(f&&f.sys)document.querySelectorAll('#modal [data-r14-pvrep]').forEach(b=>b.remove())}}}
r14PvShow=async function(o,f){const box=document.querySelector('#modal [data-r14-pvbox]');if(!box)return;const b=await r14Blob(f);if(!document.body.contains(box))return;
 if(b&&/^image\//.test(b.type)){box.innerHTML=`<img alt="${esc(f.name)}" src="${URL.createObjectURL(b)}">`;return}
 if(b&&/pdf/.test(b.type)){box.innerHTML=window.SupUAT||window.UAT_HEADLESS?`<p data-r14-pvpdf>${esc(f.name)}</p>`:`<iframe class="r14-frame" title="${esc(f.name)}" src="${URL.createObjectURL(b)}"></iframe>`;return}
 R16.pv++;let u;try{u=r14Draw(o,f).toDataURL('image/jpeg',0.8)}finally{R16.pv--}box.innerHTML=`${!f.sys?`<p class="muted small">${t('r14PvNoBytes')}</p>`:''}<img alt="${esc(f.name)}" data-r14-pvimg src="${u}">`};
/* bulk upload: label / other only — a PO / IV / SO / ST / TS number in the name means "other" (never PO) */
{const B=r14Guess;r14Guess=function(name){const g=B.apply(this,arguments),N=String(name||'').toUpperCase();g.ty=/LABEL|LBL|ปะหน้า|SHIPPING[-_ ]?LABEL/.test(N)?'label':'other';
 if(g.oid){const o=r14O(g.oid);if(o&&g.ty==='label'&&!r14Use(o,'label'))g.ty='other'}return g}}
r14BuPaint=function(){const box=document.querySelector('#modal [data-r14-bu]');if(!box)return;const A=r4sAll(),opt=(b)=>{const c=b.cands.length?b.cands:A.map(r=>r.id);return`<option value="">${t('r14BuPickO')}</option>${c.map(id=>`<option value="${esc(id)}" ${b.oid===id?'selected':''}>${esc(id)}${(()=>{const o=r14O(id);return o?' · '+esc((o.customer||(partner(o.partner)||{}).name||'').slice(0,24)):''})()}</option>`).join('')}${b.cands.length?`<option value="*">…</option>`:''}`};
 const ok=R14.bu.filter(b=>b.st!=='bad'&&b.oid&&R16_UPT.includes(b.ty));
 box.querySelector('[data-r14-butab]').innerHTML=R14.bu.length?`<table><thead><tr><th>${t('r14BuC_file')}</th><th>${t('r14BuC_order')}</th><th>${t('r14BuC_type')}</th><th>${t('r14BuC_st')}</th></tr></thead><tbody>${R14.bu.map((b,i)=>`<tr data-r14-bur="${i}" data-st="${b.st}">
  <td>${esc(b.file.name)}</td><td>${b.st==='bad'?'—':`<select data-r14-buo="${i}">${opt(b)}</select>`}</td><td>${b.st==='bad'?'—':`<select data-r14-buty="${i}">${R16_UPT.map(x=>`<option value="${x}" ${b.ty===x?'selected':''}>${esc(t('r14DN_'+x))}</option>`).join('')}</select>${b.ty==='other'?`<select data-r14-busub="${i}">${R14_OSUB.map(k=>`<option value="${k}" ${b.sub===k?'selected':''}>${esc(t('r14O_'+k))}</option>`).join('')}</select>`:''}`}</td>
  <td><span class="pill r14-bu-${b.st}" data-r14-bust="${b.st}">${esc(b.st==='bad'?t(b.why):t('r14Bu_'+b.st))}</span></td></tr>`).join('')}</tbody></table>`:'';
 const go=box.querySelector('[data-r14-buok]');go.textContent=tp('r14BuGo',{n:n(ok.length)});go.dataset.n=ok.length;go.disabled=!ok.length};
/* bulk print: skip printed ON · warn how many become copies */
r14AskBulk=function(){const S=r14BpRows();if(!S.length)return;const cnt=ty=>r14Order(S,[ty],'order',false).length,def=['po','dl','label'];
 showModal(`<div class="dialogbody r14-dlg r14-bp" data-r14-bp><h2>⎙ ${esc(tp('r14BpH',{n:S.length}))}</h2>
 <div class="r14-bpty">${R14_DT.map(ty=>`<label><input type="checkbox" data-r14-bpty="${ty}" ${def.includes(ty)?'checked':''}> ${esc(t('r14DN_'+ty))} (<b data-r14-bpn="${ty}">${n(cnt(ty))}</b>)</label>`).join('')}</div>
 <div class="r14-bpord"><b>${t('r14BpOrd')}:</b> <label><input type="radio" name="r14bpmode" value="order" checked> ${t('r14Bp_order')}</label><label><input type="radio" name="r14bpmode" value="type"> ${t('r14Bp_type')}</label></div>
 <label class="r14-bpskip"><input type="checkbox" data-r14-bpskip checked> ${t('r14BpSkip')}</label><p class="r16-copywarn" data-r16-copywarn hidden></p><div class="r14-bpmiss" data-r14-bpmiss></div>
 <div class="r14-btns"><button type="button" data-close>${t('r14Cancel')}</button><button type="button" class="primary" data-r14-bpok></button></div></div>`);bindClose();r14BpRefresh()};
{const B=r14BpRefresh;r14BpRefresh=function(){B.apply(this,arguments);const st=r14BpState(),box=document.querySelector('#modal [data-r16-copywarn]');if(!st||!box)return;
 const c=r14Order(r14BpRows(),st.types,st.mode,false).filter(x=>r14Prt(x.f)).length;box.hidden=st.skip||!c;box.dataset.n=c;box.textContent=tp('r16CopyWarn',{n:n(c)})}}
dict.th.r16CopyWarn='{n} ไฟล์เคยพิมพ์แล้ว · จะเป็นสำเนา';dict.en.r16CopyWarn='{n} files were printed before · they print as copies';
{const B=r14AskType;r14AskType=function(ty){B.apply(this,arguments);const P=r14Order(r4sRows(),[ty],'order',false),c=P.filter(x=>r14Prt(x.f)).length,s=document.querySelector('#modal [data-r14-sum]');
 if(s&&c)s.insertAdjacentHTML('afterend',`<p class="r16-copywarn" data-r16-copywarn data-n="${c}">${esc(tp('r16CopyWarn',{n:n(c)}))}</p>`)}}

/* ---------------------------------------------------------------- E2 · Template pages (A4 canvas): delivery document · goods receipt form */
const R16_CO={th:['บริษัท ชาร์มิส จำกัด (สำนักงานใหญ่)','99/9 อาคารตัวอย่าง ถนนตัวอย่าง แขวงตัวอย่าง เขตตัวอย่าง กรุงเทพฯ 10110','เลขประจำตัวผู้เสียภาษี 0-1055-60000-00-0 · โทร 02-000-0000'],en:['Charmiss Co., Ltd. (Head office)','99/9 Sample Building, Sample Road, Bangkok 10110','Tax ID 0-1055-60000-00-0 · Tel 02-000-0000']};
function r16Co(){return R16_CO.th.map((x,i)=>L(x,R16_CO.en[i]))}
function r16Mark(g,f){const p=r14Prt(f),n0=p?p.n:0;R16.mark=R16.pv?'preview':n0>1?tp('r16Copy',{n:n0}):t('r16Orig');if(R16.pv){r16Tag(g,t('r16Prev'),'#8a6d00');return}if(n0>1){g.save();g.translate(R14_W/2,R14_H/2);g.rotate(-Math.PI/6);g.font=`700 64px ${R14_FONT}`;g.fillStyle='rgba(200,40,60,0.16)';g.textAlign='center';g.fillText(tp('r16Copy',{n:n0}),0,0);g.restore();r16Tag(g,tp('r16Copy',{n:n0}),'#b3261e')}else r16Tag(g,t('r16Orig'),'#1f7a3a')}
function r16Tag(g,s,col){g.save();g.font=`700 15px ${R14_FONT}`;const w=g.measureText(s).width+24;g.strokeStyle=col;g.lineWidth=2;g.strokeRect(R14_W-56-w,118,w,30);g.fillStyle=col;g.textAlign='left';g.fillText(s,R14_W-56-w+12,139);g.restore()}
function r16Head(g,title,no,f){g.fillStyle='#1f2a44';g.fillRect(0,0,R14_W,10);const C=r16Co();r14Txt(g,'CHARMISS',56,64,30,700);r14Txt(g,C[0],56,88,14,600,'#333');r14Txt(g,C[1],56,108,12,400,'#667',470);r14Txt(g,C[2],56,126,12,400,'#667',470);
 g.textAlign='right';r14Txt(g,title,R14_W-56,64,22,700);r14Txt(g,no,R14_W-56,92,16,600,'#334');g.textAlign='left';r16Mark(g,f)}
function r16Box(g,x,y,w,h){g.strokeStyle='#c9cfdb';g.lineWidth=1;g.strokeRect(x,y,w,h)}
function r16Money(v){return(+v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function r16Lines(o,ty){const c=typeof r4Case==='function'?r4Case(o):1;return getOrderLines(o).filter(l=>+l.qty>0).map(l=>{const m=(typeof opsMaster==='function'&&opsMaster(l.sku))||{},sale=typeof r4Sale==='function'?r4Sale(l):!(l.lineType==='tester'||l.free||l.freeType),q=+l.qty||0;
 let unit=+l.price||0;if(!sale&&c===1)unit=0;else if(!unit&&c===2&&l.refValue)unit=(+l.refValue||0)/(q||1);const disc=+l.discount||0,suf=l.lineType==='tester'||l.freeType==='tester'?' (Tester)':!sale&&c===1?L(' (ของแถม)',' (free)'):'';
 return{sku:l.sku,name:(m.name||l.name||'')+suf,q,unit,disc,amt:Math.max(0,q*unit-disc)}})}
function r16DrawDl(o,f){const[c,g]=r14Cv(),p=partner(o.partner)||{},d=orderDoc(o)||{},T=f.dl||r16DlType(o)||'iv',cust=o.customer||p.name||'';
 r16Head(g,t('r16Dl_'+T)+' ('+T.toUpperCase()+')',L('เลขที่ ','No. ')+(f.no||''),f);
 r16Box(g,56,166,500,128);r14Txt(g,L('ลูกค้า','Customer'),70,190,13,700,'#667');r14Txt(g,cust,70,214,17,700,null,470);r14Txt(g,o.address||p.address||'—',70,238,13,400,null,470);r14Txt(g,L('เลขประจำตัวผู้เสียภาษี ','Tax ID ')+(p.taxId||p.tax_id||'—'),70,262,13,400,'#445',470);r14Txt(g,(p.id||'')+(o.phone?' · '+o.phone:''),70,284,12,400,'#667',470);
 r16Box(g,570,166,R14_W-626,128);[[L('วันที่','Date'),fmtDate(r16DocAt(o)||d.time||o.time||Date.now())],[L('ออเดอร์','Order'),o.id],['PO',shipPoRef(o)||'—'],[L('ครบกำหนด','Due'),cr7Due(o)?fmtDate(cr7Due(o)):'—']].forEach((r,i)=>{r14Txt(g,r[0],584,192+i*26,13,600,'#667');r14Txt(g,r[1],680,192+i*26,14,400,null,R14_W-56-690)});
 let y=330;const X=[66,104,214,560,640,736,R14_W-66];g.fillStyle='#eef1f7';g.fillRect(56,y-22,R14_W-112,32);
 const XR=[600,690,760];[['#',X[0]],[L('รหัสสินค้า','SKU'),X[1]],[L('รายการ','Description'),X[2]]].forEach(([h,x])=>r14Txt(g,h,x,y,13,700));g.textAlign='right';[[L('จำนวน','Qty'),XR[0]],[L('ราคา/หน่วย','Unit'),XR[1]],[L('ส่วนลด','Disc.'),XR[2]],[L('จำนวนเงิน','Amount'),X[6]]].forEach(([h,x])=>r14Txt(g,h,x,y,13,700));g.textAlign='left';
 const ls=r16Lines(o,T);ls.slice(0,22).forEach((l,i)=>{y+=30;r14Txt(g,i+1,X[0],y,13);r14Txt(g,l.sku,X[1],y,13);r14Txt(g,l.name,X[2],y,13,400,null,X[3]-X[2]-12);g.textAlign='right';r14Txt(g,n(l.q),XR[0],y,13);r14Txt(g,r16Money(l.unit),XR[1],y,13);r14Txt(g,l.disc?r16Money(l.disc):'-',XR[2],y,13);r14Txt(g,r16Money(l.amt),X[6],y,13);g.textAlign='left'});
 if(ls.length>22)r14Txt(g,'… +'+(ls.length-22),X[2],y+26,13,400,'#667');
 const sub=ls.reduce((s,l)=>s+l.amt,0),disc=+o.discount||0,vr=d.vat!=null?+d.vat:7,base=Math.max(0,sub-disc),vat=T==='iv'||T==='so'?base*vr/100:0,net=base+vat;y=Math.max(y+40,1000);
 [[L('รวมเป็นเงิน','Subtotal'),sub],[L('ส่วนลด','Discount'),disc],[L('ภาษีมูลค่าเพิ่ม ','VAT ')+(T==='iv'||T==='so'?vr+'%':'—'),vat],[L('จำนวนเงินสุทธิ','Net total'),net]].forEach((r,i)=>{r14Txt(g,r[0],560,y+i*26,14,i===3?700:400);g.textAlign='right';r14Txt(g,r16Money(r[1]),R14_W-66,y+i*26,14,i===3?700:400);g.textAlign='left'});
 [t('r16Sign_recv'),t('r16Sign_send'),t('r16Sign_auth')].forEach((s,i)=>{const x=56+i*268;r16Box(g,x,1130,250,90);g.strokeStyle='#999';g.beginPath();g.moveTo(x+20,1188);g.lineTo(x+230,1188);g.stroke();r14Txt(g,s,x+20,1208,13,400,'#445');r14Txt(g,L('วันที่ ____/____/______','Date ____/____/______'),x+20,1150,12,400,'#889')});
 r14Txt(g,t('r14Mock')+' · '+t('r14Src_tpl')+' · '+(f.no||''),56,R14_H-24,12,400,'#999',R14_W-112);return c}
function r16DrawRcpt(o,f){const[c,g]=r14Cv(),p=partner(o.partner)||{},cust=o.customer||p.name||'',pk=o.r16pick||{};
 r16Head(g,t('r16HdrRcpt'),L('ออเดอร์ ','Order ')+o.id,f);
 r16Box(g,56,166,R14_W-112,120);[[L('ลูกค้า','Customer'),cust],[L('เลขเอกสาร','Document no.'),r16DlNo(o)||r14DocNo(o)||'—'],['PO',shipPoRef(o)||'—'],[L('นัดรับ','Pickup'),pk.at?r14At(pk.at)+(pk.contact?' · '+pk.contact:''):'—']].forEach((r,i)=>{r14Txt(g,r[0],72,194+i*26,13,600,'#667');r14Txt(g,r[1],230,194+i*26,15,400,null,600)});
 let y=330;const X=[66,104,230,620,740];g.fillStyle='#eef1f7';g.fillRect(56,y-22,R14_W-112,32);[['#',X[0]],['SKU',X[1]],[L('รายการ','Item'),X[2]],[L('จำนวนสั่ง','Ordered'),X[3]],[L('รับจริง','Received'),X[4]]].forEach(([h,x])=>r14Txt(g,h,x,y,13,700));
 getOrderLines(o).filter(l=>+l.qty>0).slice(0,22).forEach((l,i)=>{y+=34;const m=(typeof opsMaster==='function'&&opsMaster(l.sku))||{};r14Txt(g,i+1,X[0],y,13);r14Txt(g,l.sku,X[1],y,13);r14Txt(g,(l.lineType==='tester'?'[Tester] ':'')+(m.name||''),X[2],y,13,400,null,X[3]-X[2]-12);r14Txt(g,n(l.qty),X[3],y,13);r16Box(g,X[4]-6,y-20,110,28)});
 const by=Math.max(y+60,1010);[[t('r16Sign_recv'),56],[t('r16Plate'),56+268],[t('r16DateBox'),56+536]].forEach(([s,x])=>{r16Box(g,x,by,250,110);g.strokeStyle='#999';g.beginPath();g.moveTo(x+20,by+70);g.lineTo(x+230,by+70);g.stroke();r14Txt(g,s,x+20,by+94,13,400,'#445')});
 r16Box(g,56,by+130,250,90);g.beginPath();g.moveTo(76,by+190);g.lineTo(286,by+190);g.stroke();r14Txt(g,t('r16Sign_wh'),76,by+210,13,400,'#445');
 r14Txt(g,t('r14Mock')+' · '+t('r14Src_tpl'),56,R14_H-24,12,400,'#999',R14_W-112);return c}
{const B=r14Draw;r14Draw=function(o,f){if(f&&f.type==='dl')return r16DrawDl(o,f);if(f&&f.sub==='rcptform')return r16DrawRcpt(o,f);return B.apply(this,arguments)}}

/* ---------------------------------------------------------------- C · pickup: method change · นัดรับ · ยืนยันรับของ */
function r16CanAct(o){return!!o&&typeof cr7ShipCan==='function'&&cr7ShipCan(o)}
function r16SetMethod(oid,m,why){const o=r14O(oid);if(!o)return{ok:false,error:'notFound'};m=m==='pickup'?'pickup':'courier';if(cr7Kind(o)==='marketplace')return{ok:false,error:'r16NotPick'};
 const s=cr7Stage(o);if(!(s===1||s===2||s===3||s===4)||!liveOrder(o))return{ok:false,error:'r16MethStage'};if(s===4&&!r16CanAct(o))return{ok:false,error:'workDenied'};
 const from=r16Method(o);if(from===m)return{ok:true,same:true};const warn=s===4&&!!r16Trk(o);o.r16m=m;if(m==='courier')delete o.r16pick;
 (o.r16mh||(o.r16mh=[])).push({from,to:m,at:Date.now(),by:r14Me(),why:String(why||'').trim().slice(0,200),wms:warn?r16Trk(o):''});orderEvent(o,'r16EvMeth',t('r16Meth_'+from)+' → '+t('r16Meth_'+m)+(warn?' · '+t('r16MethWarn'):''));persist();return{ok:true,warn}}
function r16PickRows(ids){return(ids||[]).map(r14O).filter(Boolean)}
function r16CheckSet(L,stages){if(!L.length)return'r16NeedOne';if(L.some(o=>r16Method(o)!=='pickup'))return'r16NotPick';if(L.some(o=>!stages.includes(cr7Stage(o))||!liveOrder(o)))return'r16BadStage';if(new Set(L.map(o=>o.partner)).size>1)return'r16SameCust';if(L.some(o=>!r16CanAct(o)))return'workDenied';return''}
function r16Sched(ids,v){v=v||{};const L=r16PickRows(ids),err=r16CheckSet(L,[4]);if(err)return{ok:false,error:err};const at=v.at||(v.date?r16Bk(v.date,v.time):0);if(!at)return{ok:false,error:'r16NeedDate'};
 L.forEach(o=>{const prev=o.r16pick||{};o.r16pick={at,contact:String(v.contact||'').trim().slice(0,60),phone:String(v.phone||'').trim().slice(0,30),note:String(v.note||'').trim().slice(0,200),by:r14Me(),set:Date.now(),n:(prev.n||0)+1};
  (o.r16ph||(o.r16ph=[])).push({at,by:r14Me(),set:Date.now(),prev:prev.at||0});orderEvent(o,'r16EvSched',r14At(at)+(o.r16pick.contact?' · '+o.r16pick.contact:''))});persist();return{ok:true,count:L.length,at}}
/** ยืนยันรับของ → Stage 6 now (Stage 5 skipped) · the signed receipt is filed under อื่น ๆ · partial quantities = รับไม่ครบ */
function r16Confirm(ids,v){v=v||{};const L=r16PickRows(ids),err=r16CheckSet(L,[4,5]);if(err)return{ok:false,error:err};const by=String(v.by||'').trim().slice(0,60);if(!by)return{ok:false,error:'r16NeedBy'};
 if(r16Cfg().rcptReq&&!v.file)return{ok:false,error:'r16NeedRcpt'};if(v.file){const e=r14Check(L[0],v.file);if(e)return{ok:false,error:e}}
 const at=+v.at||Date.now();L.forEach(o=>{const G=(v.got||{})[o.id]||{},lines=getOrderLines(o).filter(l=>+l.qty>0).map(l=>({sku:l.sku,qty:+l.qty,got:G[l.sku]!=null&&G[l.sku]!==''?Math.max(0,Math.min(+l.qty,Math.round(+G[l.sku]||0))):+l.qty})),short=lines.some(x=>x.got<x.qty);
  const was=cr7Stage(o);o.r16rcv={at,by,plate:String(v.plate||'').trim().slice(0,20),lines,short,cb:r14Me(),cat:Date.now()};if(was===4)o.r16skip5=true;
  if(v.file){const r=r14Upload(o.id,'other',v.file,{sub:'rcpt'});if(r.ok)o.r16rcv.file=r.file.id}
  o.ship='delivered';o.deliveredAt=at;delete o.deliveryFail;
  try{const k=(db.cr7PoTickets||[]).find(x=>x.id===o.poTicket||x.orderId===o.id);if(k&&!k.slaClosed&&o.r16rcv.file)k.slaClosed={by:'rcpt',at,orderId:o.id}}catch(e){}
  orderEvent(o,'r16EvConf',by+(o.r16rcv.plate?' · '+o.r16rcv.plate:'')+(short?' · '+t('r14W_short'):''))});persist();return{ok:true,count:L.length}}
/** attach the signed receipt later (Stage 6 pickup without one) */
function r16AskRcpt(oid){return r14AskUp(oid,'other','','rcpt')}
function r16Same(o,stages){return(db.orders||[]).filter(x=>x.partner===o.partner&&r16Method(x)==='pickup'&&stages.includes(cr7Stage(x))&&liveOrder(x)&&x.status!=='cancelled'&&r14InP(x)).sort((a,b)=>String(a.id).localeCompare(String(b.id)))}
function r16Cust(o){return o.customer||(partner(o.partner)||{}).name||'—'}
function r16AskSched(ids){const L=r16PickRows(ids);if(!L.length)return;const e=r16CheckSet(L,[4]);if(e)return toast(t(e));const o=L[0],S=r16Same(o,[4]),sel=new Set(L.map(x=>x.id)),pk=o.r16pick||{},sg=r16Suggest(o.partner),cur=pk.at||sg.at;
 const sgTxt=sg.k==='next'?tp('r16SchedNext',{d:r16WdName(r16Wday(sg.at))+' '+r14At(sg.at)}):tp('r16SchedTmr',{d:r14At(sg.at)});
 showModal(`<div class="dialogbody r14-dlg r16-dlg" data-r16-schedbox><h2>📅 ${esc(tp('r16SchedH',{c:r16Cust(o)}))}</h2>
 <p class="muted small">${t('r16Rounds')}: <b data-r16-rounds>${esc(r16RoundTxt(o.partner))}</b></p>
 <fieldset class="r16-ol"><legend>${t('r16SchedOrders')}</legend>${S.map(x=>`<label><input type="checkbox" data-r16-so="${esc(x.id)}" ${sel.has(x.id)?'checked':''}> ${esc(x.id)} · ${esc(r16DlNo(x)||r14DocNo(x)||'')}${x.r16pick&&x.r16pick.at?` · <small>${esc(r14At(x.r16pick.at))}</small>`:''}</label>`).join('')}</fieldset>
 <div class="r16-row"><label class="r14-fld">${t('r16SchedDate')} <input type="date" data-r16-sd value="${esc(dateKey(cur))}"></label><label class="r14-fld">${t('r16SchedTime')} <input type="time" data-r16-st value="${esc(r16HM(cur))}"></label>
 <button type="button" class="r16-sg" data-r16-sg="${sg.at}">${esc(sgTxt)}</button></div>
 <div class="r16-row"><label class="r14-fld">${t('r16SchedContact')} <input type="text" maxlength="60" data-r16-sc value="${esc(pk.contact||'')}"></label><label class="r14-fld">${t('r16SchedPhone')} <input type="text" maxlength="30" data-r16-sp value="${esc(pk.phone||'')}"></label></div>
 <label class="r14-fld">${t('r16SchedNote')} <input type="text" maxlength="200" data-r16-sn value="${esc(pk.note||'')}"></label><p class="bad small" data-r16-err></p>
 <div class="r14-btns"><button type="button" data-close>${t('r14Cancel')}</button><button type="button" class="primary" data-r16-schedok>${t('r16SchedOk')}</button></div></div>`);bindClose()}
function r16AskConf(ids){const L=r16PickRows(ids);if(!L.length)return;const e=r16CheckSet(L,[4,5]);if(e)return toast(t(e));const o=L[0],S=r16Same(o,[4,5]),sel=new Set(L.map(x=>x.id)),req=r16Cfg().rcptReq;
 const nowL=(()=>{const x=new Date(Date.now()+7*36e5);return x.toISOString().slice(0,16)})();
 showModal(`<div class="dialogbody r14-dlg r16-dlg r16-conf" data-r16-confbox><h2>✓ ${esc(tp('r16ConfH',{c:r16Cust(o)}))}</h2>
 <div class="r16-row"><label class="r14-fld">${t('r16ConfAt')} <input type="datetime-local" data-r16-ca value="${nowL}"></label><label class="r14-fld">${t('r16ConfBy')} <input type="text" maxlength="60" data-r16-cb value="${esc((o.r16pick||{}).contact||'')}"></label><label class="r14-fld">${t('r16ConfPlate')} <input type="text" maxlength="20" data-r16-cp></label></div>
 <label class="r14-fld">${t('r16ConfFile')} ${req?`<b class="bad">${t('r16ConfFileReq')}</b>`:''} <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" data-r16-cf></label>
 <div class="r16-cords">${S.map(x=>`<details class="r16-cord" ${sel.has(x.id)?'open':''}><summary><label><input type="checkbox" data-r16-co="${esc(x.id)}" ${sel.has(x.id)?'checked':''}> <b>${esc(x.id)}</b> · ${esc(r16DlNo(x)||'')} · ${esc(t('r14S_'+r14Sub(x)))}</label></summary>
  <table class="r16-qt"><thead><tr><th>${t('r16ConfSku')}</th><th class="num">${t('r16ConfOrd')}</th><th class="num">${t('r16ConfGot')}</th></tr></thead><tbody>${getOrderLines(x).filter(l=>+l.qty>0).map(l=>`<tr><td>${esc(l.sku)}</td><td class="num">${n(l.qty)}</td><td class="num"><input type="number" min="0" max="${+l.qty}" step="1" value="${+l.qty}" data-r16-q="${esc(x.id)}|${esc(l.sku)}"></td></tr>`).join('')}</tbody></table></details>`).join('')}</div>
 <p class="bad small" data-r16-err></p>
 <div class="r14-btns"><button type="button" data-close>${t('r14Cancel')}</button><button type="button" class="primary" data-r16-confok>${esc(tp('r16ConfOk',{n:L.length}))}</button></div></div>`);bindClose()}
function r16ConfCount(){const box=document.querySelector('#modal [data-r16-confbox]');if(!box)return;const k=box.querySelectorAll('[data-r16-co]:checked').length,b=box.querySelector('[data-r16-confok]');b.textContent=tp('r16ConfOk',{n:k});b.disabled=!k}
function r16AskMeth(oid){const o=r14O(oid);if(!o)return;const m=r16Method(o),w=cr7Stage(o)===4&&!!r16Trk(o),H=o.r16mh||[];
 showModal(`<div class="dialogbody r14-dlg r16-dlg" data-r16-methbox="${esc(oid)}"><h2>${esc(tp('r16MethH',{id:oid}))}</h2>
 <div class="r16-meths">${['courier','pickup'].map(k=>`<label><input type="radio" name="r16meth" value="${k}" ${m===k?'checked':''}> ${t('r16Meth_'+k)}</label>`).join('')}</div>
 ${w?`<p class="r16-warn" data-r16-methwarn>⚠ ${t('r16MethWarn')} (${esc(r16Trk(o))})</p>`:''}<label class="r14-fld">${t('r16MethWhy')} <input type="text" maxlength="200" data-r16-mw></label><p class="bad small" data-r16-err></p>
 ${H.length?`<details><summary>${t('r16MethHist')} (${H.length})</summary><ul class="small">${H.map(h=>`<li>${esc(r14At(h.at))} · ${esc(h.by)} · ${esc(t('r16Meth_'+h.from))} → ${esc(t('r16Meth_'+h.to))}${h.why?' · '+esc(h.why):''}</li>`).join('')}</ul></details>`:''}
 <div class="r14-btns"><button type="button" data-close>${t('r14Cancel')}</button><button type="button" class="primary" data-r16-methok>${t('r16MethOk')}</button></div></div>`);bindClose()}
function r16RcptForm(oid){const o=r14O(oid);if(!o)return null;const f=r14Files(o,'other').find(x=>x.sub==='rcptform');return f?r14PrintParts([{o,f}],t('r16HdrRcpt')+' · '+o.id):null}
/* due = the pickup date */
{const B=cr7Due;cr7Due=function(o){if(o&&o.r16pick&&o.r16pick.at&&r16Method(o)==='pickup')return dateKey(o.r16pick.at);return B.apply(this,arguments)}}
/* stepper: Stage 5 = ข้าม · มารับเอง */
{const B=cr7Timeline;cr7Timeline=function(o){const h=B.apply(this,arguments);if(!(o&&o.r16skip5&&cr7Stage(o)===6))return h;return h.replace(/(<li class="cr6-tl )([a-z]*)(" data-cr7-step="5"><b>[^<]*<\/b><div>)([\s\S]*?)(<\/div><\/li>)/,(m,a,b,c,d,e)=>a+'skip'+c+esc(t('r16Skip5'))+e)}}
if(typeof jnDecorate==='function'){const B=jnDecorate;jnDecorate=function(h,o){const x=B.apply(this,arguments);if(!(o&&o.r16skip5&&cr7Stage(o)===6))return x;
 return String(x).replace(/(data-cr7-step="5"[^>]*>[\s\S]*?<time class="jn-t">)([^<]*)(<\/time>)/,(m,a,b,c)=>a+esc(t('r16Skip5'))+c)}}

/* ---------------------------------------------------------------- the Shipping table */
R4S_STS.splice(0,R4S_STS.length,'wait','ship','done');R4S_CHIPS.splice(0,R4S_CHIPS.length,'all','wait','ship','done','problem','docmiss','unprinted','reprint');
if(R4S.st==='todo'||!R4S_CHIPS.includes(R4S.st))R4S.st='wait';R4S.dk=R4S.dk||'doc';
r4sRow=function(o){const sub=r14Sub(o);if(!sub)return null;const due=cr7Due(o)||'',dd=due?opsDays(due):null,docs=r14DocSet(o),m=r16Method(o),da=r16DocAt(o),st=R14_GRP[sub];
 return{o,id:o.id,st,sub,m,ch:r4sChOf(o),dd,due,dueSet:r4sDueSet(o)||!!(o.r16pick&&o.r16pick.at),w:r14Flags(o,sub,dd),day:o.time?dateKey(o.time):'',dday:da?dateKey(da):'',docAt:da,age:st==='wait'?r16Age(o):null,
  courier:m==='courier'?r14Cour(o):'',doc:r14DocNo(o),trk:m==='courier'?r16Trk(o):'',lab:false,docs,miss:r14Miss(o),
  unprinted:docs.some(x=>(x.ty==='dl'||x.ty==='label')&&x.files.some(f=>!r14Prt(f))),reprint:docs.some(x=>x.files.some(f=>{const p=r14Prt(f);return p&&p.n>1}))}};
r14StOk=function(r,k){return k==='all'?true:k==='problem'?r.w.length>0:k==='docmiss'?r.miss.length>0:k==='unprinted'?r.unprinted:k==='reprint'?r.reprint:r.st===k};
function r16MPass(r,m){if(!m||m==='all')return true;if(m==='courier')return r.m==='courier';if(m==='pickup'||m==='platform')return r.m===m;if(m==='notrk'||m==='-')return r.m==='courier'&&!r.trk;if(m.startsWith('c:'))return r.m==='courier'&&r.courier===m.slice(2);return r.courier===m}
r4sPass=function(r,skip){
 if(skip!=='ch'&&R4S.ch!=='all'&&r.ch!==R4S.ch)return false;if(skip!=='st'&&!r14StOk(r,R4S.st))return false;const day=R4S.dk==='order'?r.day:r.dday;
 if(R4S.date!=='all'){const d=day?opsDays(day):null;if(d==null)return false;
  if(R4S.date==='today'){if(d!==0)return false}else if(R4S.date==='custom'){if(R4S.from&&day<R4S.from)return false;if(R4S.to&&day>R4S.to)return false}else if(d<-(+R4S.date-1)||d>0)return false}
 if(R4S.due!=='all'){const k=R4S.due;if(k==='today'?r.dd!==0:k==='tmr'?r.dd!==1:k==='over'?!(r.w.includes('over')||r.w.includes('pickover')):k==='none'?r.dueSet:false)return false}
 if(!r16MPass(r,R4S.courier))return false;
 const q=String(R4S.q||'').trim().toLowerCase();if(!q)return true;const o=r.o,p=partner(o.partner)||{};
 return[o.id,o.customer,p.name,r.doc,r16DlNo(o),shipPoRef(o),r.trk,r.courier,(o.r16pick||{}).contact,...getOrderLines(o).map(l=>l.sku)].filter(Boolean).join(' ').toLowerCase().includes(q)};
r4sSort=function(R){const due=r=>r.due||'9999-99-99',s=R4S.sort;return R.sort(s==='new'?(a,b)=>(b.o.time||0)-(a.o.time||0):s==='docOld'?(a,b)=>(a.docAt||9e15)-(b.docAt||9e15)||String(a.id).localeCompare(String(b.id)):s==='docNew'?(a,b)=>(b.docAt||0)-(a.docAt||0)||String(a.id).localeCompare(String(b.id)):(a,b)=>due(a).localeCompare(due(b))||(a.o.time||0)-(b.o.time||0))};
r4sChips=function(A){A=A||r4sAll();return R4S_CHIPS.map(k=>({k,label:t('r14G_'+k),n:A.filter(r=>r4sPass(r,'st')&&r14StOk(r,k)).length}))};
function r16TrkCell(r){const o=r.o,id=esc(o.id),pk=o.r16pick||{},rv=o.r16rcv;
 if(r.m==='platform')return`<span class="r16-trk" data-r16-trk="platform">${t('r16TrkPlat')}</span>`;
 if(r.m==='pickup'){const txt=rv?tp('r16TrkPickDone',{d:r14At(rv.at)}):pk.at?tp('r16TrkPick',{d:r14At(pk.at)}):t('r16TrkPickNo');return`<span class="r16-trk${pk.at||rv?'':' muted'}" data-r16-trk="${rv?'picked':pk.at?'pickset':'picknone'}">${esc(txt)}</span>${pk.contact&&!rv?`<small>${esc(pk.contact)}${pk.phone?' · '+esc(pk.phone):''}</small>`:''}`}
 if(r.trk)return`<span class="r16-trk" data-r16-trk="no">${r4sB('linkish',`data-r4s-tl="${id}"`,esc(r.trk))} · ${esc(r.courier||'Courier')}</span>`;
 return`<span class="muted" data-r16-trk="none">${t('r16NoTrk')}</span>`}
r4sNext=function(r){const o=r.o,id=esc(o.id),wait=(k,x)=>`<span class="r4s-wait" data-r4s-wait data-r16-nx="${x}">${t(k)}</span>`,can=r16CanAct(o);let main='',sub='';
 if(r.sub==='platform')main=wait('r16TrkPlat','platform');
 else if(r.sub==='wait')main=wait('r16N_waitWms','waitwms');
 else if(r.sub==='pickup')main=can?r4sB('r4s-nx primary',`data-r16-sched="${id}" data-r4s-nx="sched"`,'📅 '+t('r16N_sched')):wait('r14N_waitWh','waitwh');
 else if(r.sub==='picksched'||r.sub==='pickwait')main=can?r4sB('r4s-nx primary',`data-r16-conf="${id}" data-r4s-nx="conf"`,'✓ '+t('r16N_conf'))+(r.sub==='picksched'?`<button type="button" class="linkish r16-resched" data-r16-sched="${id}" data-c5-keep>${t('r16N_resched')}</button>`:''):wait('r14N_waitWh','waitwh');
 else if(r.w.includes('notrk'))main=can?r4sB('r4s-nx primary',`data-r14-trk="${id}" data-r4s-nx="trk"`,t('r14N_trk')):wait('r14N_waitWh','waitwh');
 else if(r.st==='ship')main=r4sB('r4s-nx linkish',`data-r4s-tl="${id}" data-r4s-nx="track"`,t('r14N_track'));
 else if(r.m==='pickup'){const has=r14Files(o,'other').some(f=>f.sub==='rcpt');main=has?r4sB('r4s-nx linkish',`data-r16-rcptv="${id}" data-r4s-nx="rcpt"`,t('r16N_rcptView')):can&&r14CanUp()?r4sB('r4s-nx secondary',`data-r16-rcptup="${id}" data-r4s-nx="rcptup"`,'⤒ '+t('r16N_rcptUp')):wait('r14N_waitWh','waitwh')}
 else main=r4sB('r4s-nx linkish',`data-r4s-tl="${id}" data-r4s-nx="pod"`,t('r14N_pod'));
 if(r.m==='pickup'&&r.st!=='done')sub+=`<button type="button" class="linkish r16-rcpf" data-r16-rcpf="${id}" data-c5-keep>${t('r16N_rcptPrint')}</button>`;
 if(r4sMock()&&r.st!=='done'&&r.m!=='platform'&&typeof cr7HookCan==='function'&&cr7HookCan()&&r14MockOpts(o).length)sub+=`<button type="button" class="r14-mock" data-r14-mock="${id}" data-c5-keep>${t('r14N_mock')}</button>`;
 return main+sub};
r4sRowHTML=function(r){const o=r.o,id=esc(o.id),on=R4S.sel.has(o.id),p=partner(o.partner)||{},po=shipPoRef(o),T=r14Trk(o),L=T[T.length-1];
 const dueB=r.st==='done'||r.dd==null?'':r.dd<0?'over':r.dd===0?'today':r.dd===1?'tmr':'',src=r.sub==='unknown'&&L?L.raw+' · '+(L.courier||''):r14SrcTxt(o,r.sub);
 const age=r.age?`<small class="r16-age${r.age.over?' over':''}" data-r16-age="${r.age.over?'over':'ok'}" title="${esc(tp('r16AgeTip',{n:r16Cfg().slaD,d:r14At(r.age.lim)}))}">${esc(tp('r16Age',{x:r.age.txt}))}</small>`:'';
 return`<tr data-r4s-row="${id}" data-st="${r.st}" data-r14-sub="${r.sub}" data-r16-m="${r.m}" class="r4s-tr r14-tr${r.st==='done'?' r4s-ok':''}${r.w.length?' r4s-warn':''}${on?' sel':''}">
<td class="r4s-c1"><input type="checkbox" data-r4s-sel="${id}" ${on?'checked':''} aria-label="${id}"></td>
<td class="r14-cst">${r4sB('r4s-st r14-st r16-g r16-g-'+r.st,`data-r4s-tl="${id}" data-r4s-badge="${r.st}" data-r14-badge="${r.sub}"`,esc(t('r16G_'+r.st)),t('r4sTl'))}<small class="r14-src" data-r14-src>${esc(src)}</small>${r.w.length?`<span class="r4s-ws">${r.w.map(k=>`<span class="r4s-w r14-w-${k}" data-r4s-w="${k}">${t('r14W_'+k)}</span>`).join('')}</span>`:''}</td>
<td class="r14-ccu"><b class="r4s-cust">${esc(o.customer||p.name||'—')}</b><span class="r4s-ch r4s-ch-${r.ch}" data-r4s-rch="${r.ch}">${t('r4sT_'+r.ch)}</span></td>
<td class="r14-cod" data-r14-od>${r4sB('linkish r4s-oid',`data-r4s-order="${id}"`,id)}<span data-r4s-doc>${r.doc?esc(r.doc):`<i class="muted">${t('r14NoDoc')}</i>`}</span>${r.docAt?`<small class="r16-docat" data-r16-docat="${r.docAt}">${esc(tp('r16DocAt',{d:r14At(r.docAt)}))}</small>`:''}${age}<span data-r14-po>${po?(/^PO/i.test(po)?'':'PO ')+esc(po):`<i class="muted">${t('r14NoPo')}</i>`}</span></td>
<td class="r4s-due">${r.due?`<b title="${esc(fmtDate(r.due))}">${esc(fmtDate(r.due,'dm'))}</b>`:'<span class="muted">—</span>'}${dueB?` <span class="r4s-db r4s-db-${dueB}" data-r4s-due="${dueB}">${t('r4sDueB_'+dueB)}</span>`:''}${r.due&&!r.dueSet?`<small class="muted">${t('r4sDueEst')}</small>`:''}</td>
<td class="num r14-cq"><b data-r16-pcs>${n(shipPcs(o))}</b></td>
<td class="r14-cdocs" data-r14-docs="${id}">${r14Chips(o,r.docs)}</td>
<td class="r4s-trk">${r16TrkCell(r)}</td>
<td class="r4s-nx-c">${r4sNext(r)}</td></tr>`};
r4sBulk=function(A){const S=r4sSelRows(A);if(!S.length)return'';const pk=S.filter(r=>r.m==='pickup'&&['pickup','picksched','pickwait'].includes(r.sub)),one=new Set(pk.map(r=>r.o.partner)).size<=1,sch=pk.filter(r=>r.st==='wait');
 const ho=S.filter(r=>r.m==='courier'&&r.st==='wait'&&r.trk&&!fuManifestFor(r.o.id)),hc=fuCan('handover.create');
 const b=(k,cnt,why,attr)=>r4sB('',attr||`data-r4s-bulk="${k}"`,t('r4sB_'+k)+(cnt!=null?` (${n(cnt)})`:''),why||'',!!why);
 const pb=(k,L)=>r4sB(k==='conf'?'primary':'',`data-r16-bulk="${k}" data-ids="${esc(L.map(r=>r.id).join(','))}"`,t('r16B_'+k)+` (${n(L.length)})`,!L.length?t('r16BkWhy'):!one?t('r16SameCust'):'',!L.length||!one);
 return`<div class="r4s-bulkbar" data-r4s-bulkbar role="region" aria-label="${esc(tp('r4sSel',{n:S.length}))}"><b data-r4s-seln="${S.length}">${tp('r4sSel',{n:n(S.length)})}</b>
 ${r4sB('','data-r14-bulkprint',t('r14BulkPrint'))}${pb('sched',sch)}${pb('conf',pk)}${b('hand',ho.length,!hc?t('r4sWhy_right'):ho.length?'':t('r4sWhy_hand'))}
 ${r4sB('quiet','data-r4s-bulk="clear"',t('r4sB_clear'))}</div>`};
dict.th.r4sWhy_hand='ยังไม่มีรายการ Courier ที่มีเลขพัสดุและยังไม่อยู่ในใบส่งมอบ';dict.en.r4sWhy_hand='No courier order with a tracking no. that is not on a handover sheet';
r4sListPage=function(){const A=r4sAll(),all=r4sRows(A),pages=Math.max(1,Math.ceil(all.length/R4S.per));if(R4S.page>pages)R4S.page=pages;const a=(R4S.page-1)*R4S.per,R=all.slice(a,a+R4S.per);
 const tabs=r4sTabs(A),chips=r4sChips(A),couriers=[...new Set(A.filter(r=>r.m==='courier').map(r=>r.courier).filter(Boolean))].sort();
 const chip=(attr,k,cur,label,cnt)=>`<button type="button" class="r4s-chip${cur===k?' on':''}" data-${attr}="${k}" aria-pressed="${cur===k}">${label}${cnt!=null?` <i>${n(cnt)}</i>`:''}</button>`;
 const pc=Object.fromEntries(R14_DT.map(ty=>[ty,r14Order(all,[ty],'order',false).length]));
 const pager=pages>1||all.length?`<div class="r4s-pager c5-pager" data-r4s-pager><span>${tp('r4sRange',{a:all.length?a+1:0,b:a+R.length,n:n(all.length)})}</span><span class="r4s-pages">${r4sB('',`data-r4s-page="${R4S.page-1}" aria-label="‹"`,'‹','',R4S.page<=1)}${Array.from({length:pages},(_,i)=>r4sB(R4S.page===i+1?'on':'',`data-r4s-page="${i+1}"`,String(i+1))).join('')}${r4sB('',`data-r4s-page="${R4S.page+1}" aria-label="›"`,'›','',R4S.page>=pages)}</span></div>`:'';
 const DC=['docmiss','unprinted','reprint'],IC={docmiss:'📄 ',unprinted:'📄 ',reprint:'🖨 '},stc=chips.filter(x=>!DC.includes(x.k)),dcc=chips.filter(x=>DC.includes(x.k)),cw=[32,134,104,140,70,44,290,112,112];
 const mopt=[['all',t('r16M_all')],['courier',t('r16M_courier')],...couriers.map(c=>['c:'+c,tp('r16M_c',{c})]),['notrk',t('r16M_notrk')],['pickup',t('r16M_pickup')],['platform',t('r16M_platform')]],mc=R4S.courier==='-'?'notrk':R4S.courier&&!/^(all|courier|pickup|platform|notrk|c:)/.test(R4S.courier)?'c:'+R4S.courier:R4S.courier;
 return`<div class="r4s r14 r16" data-r4s data-r14>
<div class="r4s-top"><div class="r4s-tabs" role="tablist">${tabs.map(x=>`<button type="button" role="tab" class="r4s-tab${R4S.ch===x.k?' on':''}" aria-selected="${R4S.ch===x.k}" data-r4s-ch="${x.k}" data-n="${x.n}">${esc(x.label)} <b>${n(x.n)}</b></button>`).join('')}</div>
 <div class="r4s-tools">${r4sB('','data-r4s-refresh','↻ '+t('r4sRefresh'))}${r4sB('','data-r4s-go="handover"',t('r4sHandover'))}${r4sB('','data-r4s-go="report"',t('r4sReport'))}${r4sB('','data-r14-cfg',t('r14CfgBtn'))}</div></div>
<section class="r4s-card r4s-f1" data-r4s-f1><div class="r4s-frow"><select class="r16-dk" data-r16-dk aria-label="${esc(t('r16DateK_doc'))}">${['doc','order'].map(k=>`<option value="${k}" ${R4S.dk===k?'selected':''}>${t('r16DateK_'+k)}</option>`).join('')}</select>${['all','today','7','14','30','custom'].map(k=>chip('r4s-date',k,R4S.date,t('r4sD_'+k))).join('')}${R4S.date==='custom'?`<label class="r4s-rng">${t('r4sFrom')} <input type="date" data-r4s-from value="${esc(R4S.from)}"></label><label class="r4s-rng">${t('r4sTo')} <input type="date" data-r4s-to value="${esc(R4S.to)}"></label>`:''}</div>
 <div class="r4s-frow"><span class="r4s-fl">${t('r4sStL')}</span><span class="r4s-chips" data-r4s-chips>${stc.map(x=>chip('r4s-st',x.k,R4S.st,esc(x.label),x.n).replace('data-r4s-st=',`data-n="${x.n}" data-r4s-st=`)).join('')}<span class="r14-chsep" aria-hidden="true"></span>${dcc.map(x=>chip('r4s-st',x.k,R4S.st,IC[x.k]+esc(x.label),x.n).replace('data-r4s-st=',`data-n="${x.n}" data-r14-dchip data-r4s-st=`)).join('')}</span></div>
 <div class="r4s-frow r4s-frow-q"><input type="search" class="r4s-q" data-r4s-q value="${esc(R4S.q)}" placeholder="${esc(t('r4sQ'))}" aria-label="${esc(t('r4sQ'))}">${r4sB('','data-r4s-xls','⤓ '+t('r4sXls'))}</div></section>
<section class="r4s-card r4s-f2" data-r4s-f2><span class="r4s-fl">${t('r4sDueL')}</span>${['all','today','tmr','over','none'].map(k=>chip('r4s-due',k,R4S.due,t('r4sDue_'+k))).join('')}
 <label class="r4s-cour">${t('r16ML')} <select data-r4s-courier data-r16-msel>${mopt.map(([v,l])=>`<option value="${esc(v)}" ${mc===v?'selected':''}>${esc(l)}</option>`).join('')}</select></label></section>
<section class="r4s-card r4s-list"><div class="r4s-lhead"><h2 data-r4s-count="${all.length}">${t('r4sListH')} (${n(all.length)})</h2>
 <div class="r4s-pall r14-pall" data-r4s-pall><span>${t('r14PrAllL')}</span>${R14_DT.map(ty=>r4sB('',`data-r14-printty="${ty}" data-n="${pc[ty]}"`,`${esc(t('r14DN_'+ty))} (${n(pc[ty])})`,'',!pc[ty])).join('')}${r14CanUp()?r4sB('r14-bubtn','data-r14-bulkup',t('r14BuBtn')):''}</div>
 <label class="r4s-sort">${t('r4sSortL')} <select data-r4s-sort>${[['due',t('r4sSort_due')],['docOld',t('r16Sort_docOld')],['docNew',t('r16Sort_docNew')],['new',t('r4sSort_new')]].map(([v,l])=>`<option value="${v}" ${R4S.sort===v?'selected':''}>${l}</option>`).join('')}</select></label></div>
 <div class="r4s-scroll r14-scroll"><table class="r4s-table r14-table c5-skip" data-r4s-table data-r14-table><colgroup>${cw.map(w=>`<col style="width:${w}px">`).join('')}</colgroup><thead><tr><th class="r4s-c1"><input type="checkbox" data-r4s-all ${R.length&&R.every(r=>R4S.sel.has(r.id))?'checked':''} aria-label="${esc(t('r4sT_all'))}"></th>
 ${['st','cust','order','due','qty','docs','track','next'].map(k=>`<th class="r14-h-${k}${k==='qty'?' num':''}" data-r14-th="${k}">${t('r14C_'+k)}</th>`).join('')}</tr></thead>
 <tbody>${R.map(r4sRowHTML).join('')||`<tr><td colspan="9"><div class="empty">${t('r4sNone')}</div></td></tr>`}</tbody></table></div>${pager}</section>
${r4sBulk(A)}</div>`};
/* B · Excel: the three times · method · hours from the document to shipping */
r4sXls=function(){const A=r4sAll(),S=r4sSelRows(A),os=S.length?S:r4sRows(A),X=ts=>ts?fmtDate(ts)+' '+r16HM(ts):'';
 const rows=os.map(r=>{const o=r.o,p=partner(o.partner)||{},da=r16DocAt(o),sa=r16ShipAt(o),ra=r16RecvAt(o);return{Order:o.id,Channel:t('r4sT_'+r.ch),Customer:o.customer||p.name||'',Document:r.doc,PO:shipPoRef(o),Due:r.due,Status:t('r16G_'+r.st),Detail:r14SrcTxt(o,r.sub),Problems:r.w.map(k=>t('r14W_'+k)).join(', '),
  'สร้างเอกสาร':X(da),'จัดส่ง':o.r16skip5?t('r16Skip5'):X(sa),'ส่งถึง / รับของ':X(ra),'วิธีส่ง':t('r16Meth_'+r.m)+(r.courier?' · '+r.courier:''),'ชั่วโมงจากสร้างเอกสารถึงจัดส่ง':da&&sa?Math.round((sa-da)/36e5*10)/10:'',
  Pieces:shipPcs(o),SKUs:getOrderLines(o).map(l=>l.sku+' x'+l.qty).join(', '),Courier:r.courier,Tracking:r.trk,Pickup:o.r16pick&&o.r16pick.at?X(o.r16pick.at):'',Receiver:(o.r16rcv||{}).by||'',
  Documents:r.docs.filter(x=>x.use).map(x=>`${r16Lbl(o,x.ty)}:${x.state}`).join(' '),Missing:r14LackTxt(o),Address:o.address||'',Phone:o.phone||''}});R16.xls=rows;
 const name='shipments-'+dateKey(Date.now()).replace(/-/g,'');if(window.XLSX&&XLSX.utils&&!window.SHIP_NO_PRINT){const ws=XLSX.utils.json_to_sheet(rows),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Shipments');XLSX.writeFile(wb,name+'.xlsx')}return rows.length};
/* old addresses: ?status=to-book|booked|need|tobook → waiting · in-transit → shipped */
Object.keys(R14_URL).forEach(k=>delete R14_URL[k]);Object.assign(R14_URL,{wait:'waiting',ship:'shipped',done:'delivered',problem:'problem',docmiss:'docs-missing',unprinted:'not-printed',reprint:'reprinted',all:'all'});
r14StFromUrl=function(v){v=String(v||'').toLowerCase();if(!v)return null;if(['to-book','tobook','booked','need','todo','picking','packed','pick','waiting','wait','to-ship'].includes(v))return'wait';if(['transit','in-transit','shipping','shipped','ship'].includes(v))return'ship';
 if(['delivered','done'].includes(v))return'done';if(['docs-missing','docmiss'].includes(v))return'docmiss';if(['not-printed','unprinted'].includes(v))return'unprinted';if(['reprinted','reprint'].includes(v))return'reprint';return R4S_CHIPS.includes(v)?v:null};
{const B=r4sWriteUrl;r4sWriteUrl=function(){B.apply(this,arguments);if(view!=='workQueue'||R4S.st!=='wait')return;const h=location.hash.replace(/([?&])status=(waiting|wait)(&|$)/,(m,a,b,c)=>c?a:'').replace(/\?$/,'');
 if(h!==location.hash){history.replaceState(null,'',location.pathname+location.search+h);R4S.url=location.search+'|'+location.hash}}}

/* ---------------------------------------------------------------- order panel: status · method · pickup · 3 times · documents · timeline */
r7pShipBox=function(o){const sub=r14Sub(o)||'',g=R14_GRP[sub]||'',dd=(()=>{const d=cr7Due(o);return d?opsDays(d):null})(),F=r14Flags(o,sub,dd),m=r16Method(o),pk=o.r16pick||{},rv=o.r16rcv,id=esc(o.id),can=r16CanAct(o),s=cr7Stage(o);
 const tm=x=>x?esc(r14At(x)):`<span class="muted">${t('r16TNone')}</span>`,sa=o.r16skip5?`<span class="r16-skip">${t('r16Skip5')}</span>`:tm(r16ShipAt(o));
 const acts=m==='pickup'&&can&&(s===4||s===5)?`<div class="r16-pacts">${s===4?`<button type="button" class="${pk.at?'':'primary'}" data-r16-sched="${id}">📅 ${t(pk.at?'r16N_resched':'r16N_sched')}</button>`:''}<button type="button" class="${pk.at||s===5?'primary':''}" data-r16-conf="${id}">✓ ${t('r16N_conf')}</button><button type="button" data-r16-rcpf="${id}">${t('r16N_rcptPrint')}</button></div>`:'';
 return`<section class="r7p-ship" data-r7p-ship><h4>${t('r7pShip')}</h4><dl><div><dt>${t('r7pShipSub')}</dt><dd data-r7p-sub-st="${sub}"><span class="r14-st r16-g r16-g-${g}">${esc(t('r16G_'+g))}</span> <small class="r14-src">${esc(r14SrcTxt(o,sub))}</small>${F.map(k=>` <span class="pill bad">${t('r14W_'+k)}</span>`).join('')}</dd></div>
  <div><dt>${t('r16MethL')}</dt><dd data-r16-pmeth="${m}">${t('r16Meth_'+m)}${s===4&&can&&m!=='platform'&&liveOrder(o)?` <button type="button" class="linkish" data-r16-meth="${id}">${t('r16MethChange')}</button>`:''}</dd></div>
  ${m==='pickup'?`<div><dt>${t('r16N_sched')}</dt><dd data-r16-ppick>${pk.at?esc(r14At(pk.at))+(pk.contact?' · '+esc(pk.contact):'')+(pk.phone?' · '+esc(pk.phone):''):`<span class="muted">${t('r16TrkPickNo')}</span>`}${rv?`<br><small>${esc(t('r16ConfBy'))}: ${esc(rv.by)}${rv.plate?' · '+esc(rv.plate):''} · ${esc(r14At(rv.at))}${rv.short?' · '+t('r14W_short'):''}</small>`:''}${acts}</dd></div>`
  :`<div><dt>Tracking</dt><dd>${esc(r16Trk(o)||'—')}${r14Cour(o)&&r16Trk(o)?' · '+esc(r14Cour(o)):''}</dd></div>${o.pod&&(o.pod.no||o.pod.at)?`<div><dt>POD</dt><dd>${esc(o.pod.no||'')} ${esc(r14At(o.pod.at))}</dd></div>`:''}`}
  <div><dt>${t('r16Times')}</dt><dd class="r16-times" data-r16-times><span>${t('r16T_doc')} <b data-r16-t="doc">${tm(r16DocAt(o))}</b></span> → <span>${t('r16T_ship')} <b data-r16-t="ship">${sa}</b></span> → <span>${t('r16T_recv')} <b data-r16-t="recv">${tm(r16RecvAt(o))}</b></span></dd></div>
  <div><dt>${t('r14DocsH')}</dt><dd data-r14-pdocs="${id}">${r14Chips(o)}</dd></div></dl>${r14Tl(o)}</section>`};
function r16TimesHTML(o,attr){const tm=x=>x?esc(r14At(x)):`<span class="muted">${t('r16TNone')}</span>`,sa=o.r16skip5?`<span class="r16-skip">${t('r16Skip5')}</span>`:tm(r16ShipAt(o));
 return`<span class="r16-times" ${attr}><span>${t('r16T_doc')} <b data-r16-t="doc">${tm(r16DocAt(o))}</b></span> → <span>${t('r16T_ship')} <b data-r16-t="ship">${sa}</b></span> → <span>${t('r16T_recv')} <b data-r16-t="recv">${tm(r16RecvAt(o))}</b></span></span>`}
{const B=r8pCard;r8pCard=function(o){const h=B.apply(this,arguments);try{const s=cr7Stage(o);if(!(s===4||s===5||s===6)||(R7P.mode[o.id]||'doc')!=='order')return h;return String(h).replace(/<\/section>\s*$/,`<div class="r16-ptimes" data-r16-ptimes>${r16TimesHTML(o,'')}</div></section>`)}catch(e){console.warn('r16 card',e);return h}}}
/* the handover sheet (ใบส่งมอบขนส่ง) lists Courier orders only: pickups / Platform never go to a carrier */
{const B=fuManifestForm;fuManifestForm=function(){const S0=scopedOrders;scopedOrders=function(){return S0.apply(this,arguments).filter(o=>r16Method(o)==='courier')};try{return B.apply(this,arguments)}finally{scopedOrders=S0}}}
r14Tl=function(o){const E=[],w=o.r14wms,d=orderDoc(o)||{},da=r16DocAt(o);
 if(da)E.push({at:da,src:'ERP',txt:t('r16T_doc')+(r16DlNo(o)?' · '+r16DlType(o).toUpperCase()+' '+r16DlNo(o):'')});
 if(w&&w.st==='shipped')E.push({at:w.at,src:'WMS',txt:t('r14Wms_shipped')});else if(!w&&o.shippedAt&&!o.r16skip5)E.push({at:o.shippedAt,src:'WMS',txt:t('r14Wms_shipped')});
 const sp=o.shippop;if(sp&&sp.no)E.push({at:sp.at,src:sp.manual?'OMS':'WMS',txt:(sp.manual?t('r14Sp_manual'):t('r16TrkWms'))+' · '+[sp.courier,sp.no].filter(Boolean).join(' · ')});
 (o.r16mh||[]).forEach(h=>E.push({at:h.at,src:'OMS',txt:t('r16EvMeth')+' · '+t('r16Meth_'+h.from)+' → '+t('r16Meth_'+h.to)}));
 (o.r16ph||[]).forEach(h=>E.push({at:h.set,src:'OMS',txt:t('r16EvSched')+' · '+r14At(h.at)}));
 r14Trk(o).forEach(x=>E.push({at:x.at,src:x.courier||'Courier',txt:(x.map?t('r14S_'+x.map):t('r14S_unknown'))+` (${x.raw})`+(x.reason?' · '+x.reason:'')}));
 if(o.r16rcv)E.push({at:o.r16rcv.at,src:t('r16Pick'),txt:t('r16EvConf')+' · '+o.r16rcv.by+(o.r16rcv.plate?' · '+o.r16rcv.plate:'')});
 else if(o.pod&&o.pod.at&&!r14Trk(o).some(x=>x.map==='done'))E.push({at:o.pod.at,src:r14Cour(o)||'Courier',txt:t('r14S_done')+' · POD'});
 E.sort((a,b)=>(a.at||0)-(b.at||0));return`<div class="r14-tl" data-r14-tl><h4>${t('r14TlH')}</h4>${E.length?`<ol>${E.map(x=>`<li data-src="${esc(x.src)}"><time>${esc(r14At(x.at))}</time><b>${esc(x.src)}</b><span>${esc(x.txt)}</span></li>`).join('')}</ol>`:`<p class="muted small">${t('r14TlNone')}</p>`}</div>`};
dict.th.r16TrkWms='เลขพัสดุจาก WMS';dict.en.r16TrkWms='Tracking no. from WMS';

/* ---------------------------------------------------------------- settings: SLA in working days · receipt required · courier mapping */
r14AskCfg=function(){const c=r16Cfg(),M={};Object.keys(R14_CMAP).filter(k=>k!=='*').forEach(k=>{M[k]=Object.assign({},R14_CMAP[k],c.cmap[k]||{})});Object.keys(c.cmap).forEach(k=>{if(!M[k])M[k]=Object.assign({},c.cmap[k])});const std=['picked','transit','out','done','fail','ret'];
 showModal(`<div class="dialogbody r14-dlg r14-cfg" data-r16-cfgbox><h2>${t('r14CfgH')}</h2><label class="r14-fld">${t('r16CfgSla')} <input type="number" min="1" max="30" step="1" value="${esc(String(c.slaD))}" data-r16-sla></label>
 <label class="r16-chk"><input type="checkbox" data-r16-rreq ${c.rcptReq?'checked':''}> ${t('r16CfgRcpt')}</label>
 <h3>${t('r14CfgMap')}</h3><div class="r14-mapbox"><table class="r14-maptab"><tbody>${Object.keys(M).map(k=>Object.keys(M[k]).map(raw=>`<tr><td>${esc(k)}</td><td>${esc(raw)}</td><td>→ ${esc(t('r14S_'+M[k][raw]))}</td></tr>`).join('')).join('')}</tbody></table></div>
 <div class="r14-maprow"><input type="text" placeholder="Courier" data-r14-mc><input type="text" placeholder="${esc(t('r14Raw'))}" data-r14-mr><select data-r14-ms>${std.map(s=>`<option value="${s}">${esc(t('r14S_'+s))}</option>`).join('')}</select></div>
 <div class="r14-btns"><button type="button" data-close>${t('r14Cancel')}</button><button type="button" class="primary" data-r16-cfgok>${t('r14TrkOk')}</button></div></div>`);bindClose()};

/* ---------------------------------------------------------------- partner master: default receipt method + pickup rounds (tab วิธีรับสินค้า) */
function r16PmCan(){return!!session&&(!!session.root||['admin','director','salesAdmin'].includes(session.role)||(typeof canApprove==='function'&&canApprove()))}
function r16PmPanel(){const ps=(db.partners||[]).filter(p=>p.type!=='EC'&&(typeof visiblePartner!=='function'||visiblePartner(p))),ed=r16PmCan(),W=[1,2,3,4,5,6,0];
 return`<section class="panel r16-pm" data-r16-pm><div class="panelhead"><h2>${t('r16PmH')}</h2></div><div class="panelbody"><p class="small muted">${t('r16PmHint')}</p></div><div class="tablewrap"><table><thead><tr><th>${t('r16PmCust')}</th><th>${t('r16PmGroup')}</th><th>${t('r16MethL')}</th><th>${t('r16Rounds')}</th></tr></thead><tbody>
 ${ps.map(p=>{const P=r16Pm(p.id),dis=ed?'':' disabled';return`<tr data-r16-pmrow="${esc(p.id)}"><td><b>${esc((typeof masterPartner==='function'&&masterPartner(p.id)||p).name)}</b><small>${esc(p.id)}</small></td><td>${esc(p.type)}</td>
  <td><select data-r16-pmm="${esc(p.id)}"${dis}>${['courier','pickup'].map(k=>`<option value="${k}" ${P.method===k?'selected':''}>${t('r16Meth_'+k)}</option>`).join('')}</select></td>
  <td class="r16-pmr">${W.map(w=>`<label class="r16-wd"><input type="checkbox" data-r16-pmd="${esc(p.id)}|${w}" ${P.days.includes(w)?'checked':''}${dis}${P.method==='pickup'?'':' disabled'}> ${esc(r16WdName(w))}</label>`).join('')}<input type="time" data-r16-pmt="${esc(p.id)}" value="${esc(P.time)}"${dis}${P.method==='pickup'?'':' disabled'}></td></tr>`}).join('')}</tbody></table></div></section>`}
function r16PmSet(pid,patch){const P=r16Pm(pid),x=Object.assign(P,patch);if(x.method!=='pickup'){x.days=[];x.time=''}r16Pms()[pid]=x;if(typeof log==='function')log('cr6MasterEvent',pid+' · '+t('r16MethL'));persist();return r16Pm(pid)}
if(typeof partnersPage==='function'){const B=partnersPage;partnersPage=function(){const tab=`<button data-cr6-ptab="r16pm" class="${cr6PartnerTab==='r16pm'?'selected':''}">${t('r16PmTab')}</button>`,inj=h=>String(h).replace(/(<div class="orderTabs">[\s\S]*?)(<\/div>)/,(m,a,b)=>a+tab+b);
 if(cr6PartnerTab!=='r16pm')return inj(B.apply(this,arguments));cr6PartnerTab='MT';let h;try{h=B.apply(this,arguments)}finally{cr6PartnerTab='r16pm'}const i=String(h).indexOf('<section');return inj(i>0?String(h).slice(0,i):'')+r16PmPanel()}}

/* ---------------------------------------------------------------- create order step ②: receipt method (partner default, changeable) + วันนัดรับ */
function r16ES(){if(!R4E||!R4E.pid)return null;if(!R4E.r16||R4E.r16.pid!==R4E.pid){const P=r16Pm(R4E.pid),m=P.method,sg=m==='pickup'?r16Suggest(R4E.pid):null;R4E.r16={pid:R4E.pid,m,date:sg?dateKey(sg.at):'',time:sg?r16HM(sg.at):'',def:m}}return R4E.r16}
function r16EBox(){const S=r16ES();if(!S||R4E.card==='ns')return'';const sg=r16Suggest(R4E.pid);
 return`<section class="panel r16-ebox" data-r16-ebox="${S.m}"><div class="r16-erow"><b>${t('r16MethL')}</b>${['courier','pickup'].map(k=>`<label><input type="radio" name="r16em" value="${k}" data-r16-em ${S.m===k?'checked':''}> ${t('r16Meth_'+k)}${S.def===k?` <small class="muted">(${L('ค่าเริ่มต้นของลูกค้า','customer default')})</small>`:''}</label>`).join('')}</div>
 ${S.m==='pickup'?`<div class="r16-erow" data-r16-epick><b>${t('r16EPick')}</b><input type="date" data-r16-ed value="${esc(S.date)}"><input type="time" data-r16-et value="${esc(S.time)}"><button type="button" class="r16-sg" data-r16-esg="${sg.at}">${esc(sg.k==='next'?tp('r16SchedNext',{d:r16WdName(r16Wday(sg.at))+' '+r14At(sg.at)}):tp('r16SchedTmr',{d:r14At(sg.at)}))}</button><small class="muted">${t('r16Rounds')}: ${esc(r16RoundTxt(R4E.pid))} · ${t('r16EPickHint')}</small></div>`:''}</section>`}
if(typeof r4eNewTab==='function'){const B=r4eNewTab;r4eNewTab=function(){const h=B.apply(this,arguments);try{if(!R4E||!R4E.pid||R4E.step<2)return h;const box=r16EBox();if(!box)return h;const i=h.indexOf('<div class="tools r4e-nav">');return i>0?h.slice(0,i)+box+h.slice(i):h+box}catch(e){console.warn('r16 entry',e);return h}}}
function r16EApply(o){const S=R4E&&R4E.r16;if(!o||!S||S.pid!==o.partner||cr7Kind(o)==='marketplace')return;o.r16m=S.m;if(S.m==='pickup'&&S.date){const at=r16Bk(S.date,S.time||'10:00');o.r16pick=Object.assign({},o.r16pick||{},{at,by:r14Me(),set:Date.now()});o.dueDate=S.date}else if(S.m!=='pickup')delete o.r16pick}
if(typeof r4eSave==='function'){const B=r4eSave;r4eSave=function(){const r=B.apply(this,arguments);try{if(r&&r.ok&&r.order){r16EApply(r.order);persist()}}catch(e){console.warn('r16 save',e)}return r}}

/* ---------------------------------------------------------------- events */
document.addEventListener('click',e=>{if(!session)return;const el=e.target.closest&&e.target.closest('[data-r16-sched],[data-r16-conf],[data-r16-rcpf],[data-r16-rcptup],[data-r16-rcptv],[data-r16-meth],[data-r16-schedok],[data-r16-confok],[data-r16-methok],[data-r16-sg],[data-r16-bulk],[data-r16-cfgok],[data-r16-esg],[data-cr6-ptab="r16pm"]');
 if(!el||el.disabled)return;const d=el.dataset,close=()=>{const m=document.getElementById('modal');if(m&&m.open)m.close()},err=(box,k)=>{const x=box&&box.querySelector('[data-r16-err]');if(x)x.textContent=t(k)};
 if(el.matches('[data-cr6-ptab="r16pm"]')){e.preventDefault();e.stopPropagation();cr6PartnerTab='r16pm';return render()}
 e.preventDefault();e.stopPropagation();
 if(d.r16Sched!=null)return r16AskSched([d.r16Sched]);if(d.r16Conf!=null)return r16AskConf([d.r16Conf]);if(d.r16Rcpf!=null)return r16RcptForm(d.r16Rcpf);if(d.r16Rcptup!=null)return r16AskRcpt(d.r16Rcptup);if(d.r16Rcptv!=null){const o=r14O(d.r16Rcptv),f=o&&r14Files(o,'other').filter(x=>x.sub==='rcpt').pop();return f&&r14Preview(o.id,'other',f.id)}if(d.r16Meth!=null)return r16AskMeth(d.r16Meth);
 if(d.r16Bulk){const ids=String(d.ids||'').split(',').filter(Boolean);return d.r16Bulk==='sched'?r16AskSched(ids):r16AskConf(ids)}
 if(d.r16Sg!=null){const box=el.closest('[data-r16-schedbox]'),at=+d.r16Sg;box.querySelector('[data-r16-sd]').value=dateKey(at);box.querySelector('[data-r16-st]').value=r16HM(at);return}
 if(d.r16Esg!=null){const S=r16ES(),at=+d.r16Esg;if(S){S.date=dateKey(at);S.time=r16HM(at)}return render()}
 if(el.hasAttribute('data-r16-schedok')){const box=el.closest('[data-r16-schedbox]'),ids=[...box.querySelectorAll('[data-r16-so]:checked')].map(x=>x.dataset.r16So),v={date:box.querySelector('[data-r16-sd]').value,time:box.querySelector('[data-r16-st]').value,contact:box.querySelector('[data-r16-sc]').value,phone:box.querySelector('[data-r16-sp]').value,note:box.querySelector('[data-r16-sn]').value};
  const r=r16Sched(ids,v);if(!r.ok)return err(box,r.error);close();toast(tp('r16SchedDone',{n:r.count,d:r14At(r.at)}));return r14After()}
 if(el.hasAttribute('data-r16-confok')){const box=el.closest('[data-r16-confbox]'),ids=[...box.querySelectorAll('[data-r16-co]:checked')].map(x=>x.dataset.r16Co),got={};box.querySelectorAll('[data-r16-q]').forEach(x=>{const[oid,sku]=x.dataset.r16Q.split('|');(got[oid]||(got[oid]={}))[sku]=x.value});
  const ca=box.querySelector('[data-r16-ca]').value,fi=box.querySelector('[data-r16-cf]'),v={at:ca?Date.parse(ca+':00+07:00'):Date.now(),by:box.querySelector('[data-r16-cb]').value,plate:box.querySelector('[data-r16-cp]').value,file:fi&&fi.files&&fi.files[0],got};
  const r=r16Confirm(ids,v);if(!r.ok)return err(box,r.error);close();toast(tp('r16ConfDone',{n:r.count}));R4S.sel.clear();return r14After()}
 if(el.hasAttribute('data-r16-methok')){const box=el.closest('[data-r16-methbox]'),m=(box.querySelector('[name=r16meth]:checked')||{}).value,r=r16SetMethod(box.dataset.r16Methbox,m,box.querySelector('[data-r16-mw]').value);if(!r.ok)return err(box,r.error);close();if(!r.same)toast(tp('r16MethDone',{m:t('r16Meth_'+m)})+(r.warn?' · '+t('r16MethWarn'):''));return r14After()}
 if(el.hasAttribute('data-r16-cfgok')){const box=el.closest('[data-r16-cfgbox]'),c=r16Cfg(),dd=+box.querySelector('[data-r16-sla]').value;if(dd>0)c.slaD=Math.min(30,Math.round(dd));c.rcptReq=!!box.querySelector('[data-r16-rreq]').checked;
  const mc=String((box.querySelector('[data-r14-mc]')||{}).value||'').trim(),mr=String((box.querySelector('[data-r14-mr]')||{}).value||'').trim(),ms=(box.querySelector('[data-r14-ms]')||{}).value;if(mc&&mr&&ms){c.cmap[mc]=Object.assign({},c.cmap[mc]||{},{[mr]:ms})}
  persist();close();toast(t('r14Saved'));return r14After()}},true);
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.dataset||!session)return;const d=el.dataset;
 if(el.hasAttribute('data-r16-dk')){R4S.dk=el.value==='order'?'order':'doc';R4S.page=1;return render()}
 if(d.r16Co!=null)return r16ConfCount();
 if(el.hasAttribute('data-r16-em')){const S=r16ES();if(S){S.m=el.value==='pickup'?'pickup':'courier';if(S.m==='pickup'&&!S.date){const sg=r16Suggest(R4E.pid);S.date=dateKey(sg.at);S.time=r16HM(sg.at)}}return render()}
 if(el.hasAttribute('data-r16-ed')||el.hasAttribute('data-r16-et')){const S=r16ES();if(S){if(el.hasAttribute('data-r16-ed'))S.date=el.value;else S.time=el.value}return}
 if(d.r16Pmm!=null){r16PmSet(d.r16Pmm,{method:el.value});toast(tp('r16PmSaved',{c:(partner(d.r16Pmm)||{}).name||d.r16Pmm}));return render()}
 if(d.r16Pmd!=null){const[pid,w]=d.r16Pmd.split('|'),P=r16Pm(pid),k=+w,days=el.checked?[...new Set([...P.days,k])]:P.days.filter(x=>x!==k);r16PmSet(pid,{days:days.sort()});return toast(tp('r16PmSaved',{c:(partner(pid)||{}).name||pid}))}
 if(d.r16Pmt!=null){r16PmSet(d.r16Pmt,{time:el.value});return toast(tp('r16PmSaved',{c:(partner(d.r16Pmt)||{}).name||d.r16Pmt}))}});

/* ---------------------------------------------------------------- D · seed: pickup orders · partner defaults · document times · print history */
const R16_V=1;
function r16Shape(force){if(!db||!Array.isArray(db.orders))return 0;if(!force&&db.r16shape===R16_V)return 0;
 const S=st=>db.orders.filter(o=>o.sample&&o.status!=='cancelled'&&r14InP(o)&&cr7Stage(o)===st).sort((a,b)=>String(a.id).localeCompare(String(b.id)));
 const s4=S(4),s5=S(5),s6=S(6),ALL=[...s4,...s5,...s6];if(!ALL.length)return 0;const H=36e5,now=Date.now(),pB=r16PartnerB(),pN=(partner(pB)||{}).name||'';r16PmSeed(true);
 ALL.forEach(o=>{delete o.bookFail;['r16m','r16pick','r16rcv','r16skip5','r16ph','r16mh','r16docAt'].forEach(k=>delete o[k])});
 db.r14docs=(db.r14docs||[]).filter(f=>!f.r16seed);
 const isMt=o=>['mt-outright','mt-consign'].includes(cr7Kind(o)),free=o=>isMt(o)&&!o.deliveryFail&&!o.r14plat;
 const take=(L,k)=>{const P=L.filter(free).sort((a,b)=>(b.partner===pB?1:0)-(a.partner===pB?1:0)||String(a.id).localeCompare(String(b.id))).slice(0,k);P.forEach(o=>{if(pB&&o.partner!==pB){o.partner=pB;if(o.customer)o.customer=pN;const d=orderDoc(o);if(d&&d.partner)d.partner=pB}o.r16m='pickup'});return P};
 const p4=take(s4,2),p5=take(s5,1),p6=take(s6,2),clr=o=>{delete o.shippop;o.tracking='';o.carrier='';o.r14trk=[];delete o.pod};
 // document times 1–5 days back (Stage 4: some within the SLA, some over)
 const A4=[6,18,28,40,52,70,96,110,22,30];s4.forEach((o,i)=>{o.r16docAt=now-(A4[i%A4.length]+(i>=A4.length?i:0))*H});
 s5.forEach((o,i)=>{const sa=o.shippedAt||(o.r14wms&&o.r14wms.at)||now-30*H;o.r16docAt=Math.max(now-118*H,sa-(5+(i%5)*6)*H)});
 s6.forEach((o,i)=>{const ra=o.deliveredAt||now-24*H,sa=o.shippedAt&&o.shippedAt<ra?o.shippedAt:ra-30*H;o.r16docAt=Math.max(now-119*H,sa-(4+(i%4)*5)*H)});
 // pickup · Stage 4: one booked today 15:00 · one not booked
 p4.forEach((o,i)=>{clr(o);o.r14wms={st:'not',at:o.r16docAt+H};if(i===0){o.r16pick={at:r16Bk(dateKey(now),'15:00'),contact:'คุณสมชาย (จัดซื้อ)',phone:'081-000-0000',note:'',by:'Warehouse',set:now-2*H,n:1};o.r16ph=[{at:o.r16pick.at,by:'Warehouse',set:now-2*H,prev:0}]}});
 // pickup · Stage 5: WMS shipped before the receiver confirmed → รอยืนยันผู้รับ
 p5.forEach(o=>{clr(o);o.r14wms={st:'shipped',at:now-5*H};o.shippedAt=now-5*H;o.r16pick={at:now-6*H,contact:'คุณวิภา',phone:'',note:'',by:'Warehouse',set:now-30*H,n:1}});
 // pickup · Stage 6: one with the signed receipt · one without (ขาดใบรับสินค้า) · Stage 5 skipped
 p6.forEach((o,i)=>{clr(o);delete o.shippedAt;o.r14wms={st:'not',at:o.r16docAt+H};o.r16skip5=true;const at=o.deliveredAt||now-20*H;o.deliveredAt=at;o.r16pick={at:at-H,contact:'คุณสมชาย (จัดซื้อ)',phone:'',note:'',by:'Warehouse',set:at-26*H,n:1};
  o.r16rcv={at,by:i===0?'สมชาย ใจดี':'วิภา รักงาน',plate:i===0?'1กข-2345':'',lines:getOrderLines(o).filter(l=>+l.qty>0).map(l=>({sku:l.sku,qty:+l.qty,got:+l.qty})),short:false,cb:'Warehouse',cat:at};
  if(i===0){const f={id:'seed-'+o.id+'-rcpt',oid:o.id,type:'other',sub:'rcpt',subName:'',name:'ใบรับสินค้า-'+o.id+'.pdf',size:150000,mime:'application/pdf',src:'upload',by:'warehouse',byName:'Warehouse',at:at+H/2,replaces:'',seed:true,r16seed:true};r14Up().push(f);o.r16rcv.file=f.id}});
 // print history: Stage 5–6 delivery docs + labels printed once · one Stage 4 delivery doc printed twice · the rest not printed
 const P=r14Prts();ALL.forEach(o=>['dl','label','other','po'].forEach(ty=>r14Sys(o,ty).forEach(f=>{delete P[f.id]})));
 const pr=(f,hs)=>{if(f)P[f.id]={n:hs.length,by:'Warehouse',at:now-hs[hs.length-1]*H,h:hs.map(h=>({by:'Warehouse',at:now-h*H}))}};
 [...s5,...s6].forEach(o=>{pr(r14Sys(o,'dl')[0],[20]);pr(r14Sys(o,'label')[0],[20])});
 const c4=s4.filter(o=>r16Method(o)==='courier'&&r16DlType(o));if(c4[0])pr(r14Sys(c4[0],'dl')[0],[8,3]);if(c4[1])pr(r14Sys(c4[1],'dl')[0],[4]);
 db.r16shape=R16_V;return 1}
{const B=r14Shape;r14Shape=function(force){const r=B.apply(this,arguments);try{r16Shape(!!(force||r))}catch(e){console.warn('r16 shape',e)}return r}}
{const B=bind;bind=function(){B.apply(this,arguments);try{if(session&&db&&db.r16shape!==R16_V&&(db.orders||[]).some(o=>o.sample)&&r16Shape()){persist();setTimeout(()=>{try{render()}catch(e){}},0)}}catch(e){console.warn('r16 shape',e)}}}

/* ---------------------------------------------------------------- wording · help */
(function(){const fix=s=>typeof s==='string'?s.replace(/รอจองรถ/g,'รอจัดส่ง').replace(/จองรถแล้ว · รอ Courier รับ/g,'รอจัดส่ง').replace(/จองรถแล้ว/g,'รอจัดส่ง'):s,skip=new Set(['fuSubtitle']);
 Object.keys(dict.th).forEach(k=>{if(!skip.has(k)&&/^(r4Sub_|r4sS_|shipT_|olSh_|r7pSs_|r14S_|r14G_|r4sN_|cr7Book|r4sWhy_|r4sBook|r14Book|r14WhyBook)/.test(k))dict.th[k]=fix(dict.th[k])})})();
if(typeof HP!=='undefined')HP.workQueue=[['Stage 4–6 เท่านั้น (ชุดเดียวกับหน้า ออเดอร์) · สถานะ 3 ค่า: รอจัดส่ง → จัดส่งแล้ว → ส่งถึงแล้ว · ใต้ป้าย = รายละเอียด (Courier: รับพัสดุแล้ว · อยู่ระหว่างขนส่ง · ออกนำส่ง) + แหล่งข้อมูล + เวลา · ไม่มีการจองรถใน OMS (คลังจองใน WMS · เลขพัสดุ / ใบปะหน้ามาจาก WMS)',
 'คอลัมน์ออเดอร์: เลขเอกสาร + เวลาสร้างเอกสาร · รอจัดส่ง แสดง ⏱ นับจากสร้างเอกสาร (ส้ม = เกิน SLA · ⚙ ตั้งค่า) · ลูกค้ามารับเอง: นัดรับ → ยืนยันรับของ (ข้าม Stage 5) · พิมพ์ใบรับสินค้า',
 'คอลัมน์เอกสาร: PO (จาก PO Ticket) · เอกสารส่งของ 1 ชนิดตาม Flow (IV / SO / ST / TS จาก Template ระบบ) · ใบปะหน้า (Upload / แทนที่) · อื่น ๆ · ⎙ พิมพ์ชุด · ใต้ชิป = สถานะการพิมพ์ (ยังไม่พิมพ์ · ✓ พิมพ์แล้ว · ×n = สำเนา)',
 'ตัวกรอง: วันที่สร้างเอกสาร / วันที่สั่ง · วิธีส่ง (Courier · มารับเอง · Platform · ยังไม่มีเลขพัสดุ) · ติ๊กหลายแถว → พิมพ์เอกสาร… / นัดรับ / ยืนยันรับของ (ลูกค้าเดียวกัน) · ข้อมูล WMS / Courier ในต้นแบบเป็นข้อมูลจำลอง'],
 ['Stage 4–6 only (the same set as the orders page) · 3 statuses: to ship → shipped → delivered · under the badge = detail (courier: picked up · in transit · out for delivery) + source + time · no truck booking in OMS (the warehouse books in WMS · tracking no. / label come from WMS)',
 'Order column: document no. + document time · to-ship rows show ⏱ since the document (orange = over the SLA · ⚙ settings) · customer pickup: book pickup → confirm receipt (Stage 5 skipped) · print the goods receipt',
 'Documents column: PO (from PO Ticket) · one delivery document per flow (IV / SO / ST / TS from the system template) · label (upload / replace) · other · ⎙ print set · under the chips = print status (not printed · ✓ printed · ×n = copies)',
 'Filters: document date / order date · method (courier · pickup · platform · no tracking no.) · tick rows → print documents… / book pickup / confirm receipt (one customer) · WMS / courier data is simulated in the prototype']];
