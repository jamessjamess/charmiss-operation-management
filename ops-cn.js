/* ops-cn.js — v1.9.11 · PO Supplier และ CN = one page, 2 tabs · Quota → จัดการ Quota (asked 4 Dec 2026)
   · Tab 1 "PO ขาเข้า" (supCalendar · supply/pages/calendar.js): Supplier POs only — calendar by ETA, timeline, PO list.
   · Tab 2 "CN" (returns): every CN that happens. "＋ สร้าง CN" → pick the order (IV + shipped) → the CN type:
       คืนสินค้า (RMA)      goods come back — the RMA form (lot + expiry), the warehouse inspects, then the CN;
       ลดหนี้ (ไม่รับของคืน) price fix · retro discount · short · damaged kept by the customer — per line qty × credit per unit.
     Sales fills the details and sends for approval (the RMA approvers: Manager · above the limit + Sales Director · never the requester),
     then Account presses "ออก CN (TRCLOUD)" on the original IV. 4 KPIs on top (click = the list); the partner CNs of the Supply data
     (they were on the PO calendar) are under รายการ CN.
   Users who may open only one of the two pages keep it on its own (Sales: คืนสินค้าและ CN · Planner: PO ขาเข้า). */
Object.assign(dict.th,{allocation:'จัดการ Quota',supCalendar:'PO ขาเข้า (Supplier)',
 hubPoCn:'PO Supplier และ CN',hubM_supCalendar:'PO Supplier และ CN',hubT_supCalendar:'PO ขาเข้า',hubT_returns:'CN',
 cr7RtTab_credit:'ขอลดหนี้ (ไม่รับของคืน)',cr7CnT_credit:'ลดหนี้ (ไม่รับของคืน)',xReturns:'CN / ของคืน อยู่ที่',
 cnNew:'＋ สร้าง CN',cnNewTitle:'สร้าง CN',cnFlow:'Sales กรอกรายละเอียด → ขออนุมัติ → Account ออก CN (TRCLOUD)',cnNewOff:'สร้าง CN ได้เฉพาะผู้เปิดออเดอร์ของช่องทางนั้น (Sales / Admin) · ออเดอร์ต้องมี IV และส่งของแล้ว',
 cnNoOrder:'ไม่มีออเดอร์ที่สร้าง CN ได้ (ต้องมี IV และส่งของแล้ว)',cnPickOrder:'ออเดอร์ (มี IV และส่งของแล้ว)',cnPickPh:'พิมพ์เลขออเดอร์ หรือเลข IV',cnNoMatch:'ไม่พบออเดอร์นี้ หรือออเดอร์นี้สร้าง CN ไม่ได้',
 cnKind:'ชนิด CN',cnK_rma:'คืนสินค้า (RMA)',cnK_rmaTip:'มีของส่งคืนคลัง · กรอกล็อต + วันหมดอายุ · คลังตรวจรับก่อนออก CN',cnK_credit:'ลดหนี้ (ไม่รับของคืน)',cnK_creditTip:'ปรับราคา · ส่วนลดย้อนหลัง · ของขาด · เสียหายแต่ไม่ต้องส่งคืน',cnNext:'ถัดไป',
 cnCreditTitle:'ขอ CN ลดหนี้',cnIvTotal:'ยอด IV',cnLeft:'ออก CN ได้อีก',cnW_price:'ราคาผิด / ปรับราคา',cnW_promo:'ส่วนลด / โปรโมชันย้อนหลัง',cnW_short:'ของขาด (ลูกค้าได้รับไม่ครบ)',cnW_kept:'สินค้าเสีย ลูกค้าไม่ต้องส่งคืน',cnW_other:'อื่น ๆ',
 cnFile:'ไฟล์แนบ (ชื่อไฟล์)',cnShippedQty:'ส่งแล้ว',cnUnitPrice:'ราคา/หน่วย',cnUnitOff:'ลดหนี้/หน่วย',cnLineTotal:'รวม (ก่อน VAT)',cnSumTxt:'ก่อน VAT {a} · VAT {p}% {b} · รวม CN {c}',
 cnNeedNote:'อนุมัติโดย Manager · เกิน {v} บาท ต้องมี Sales Director อนุมัติต่อ · ผู้ขออนุมัติเองไม่ได้',cnSend:'ส่งขออนุมัติ CN',
 cnNoLine:'ใส่จำนวนอย่างน้อย 1 บรรทัด',cnQtyOver:'จำนวนเกินที่ส่งไป',cnUnitOver:'ลดหนี้/หน่วย ต้องมากกว่า 0 และไม่เกินราคาขาย',cnOver:'ยอด CN เกินยอด IV ที่ยังออก CN ได้',cnSelf:'ผู้ขอ CN อนุมัติเองไม่ได้',cnNeedOk:'ต้องอนุมัติก่อนออก CN',cnOk:'อนุมัติ CN',
 cnSt_approval:'รออนุมัติ',cnSt_approved:'อนุมัติแล้ว · รอ Account ออก CN',cnSt_credited:'ออก CN แล้ว',cnSt_rejected:'ไม่อนุมัติ',cnWaitStep_manager:'รอ Manager',cnWaitStep_director:'รอ Sales Director',
 cnCreditNote:'ลดหนี้โดยไม่มีของคืนคลัง — ไม่ส่ง Feed (ของไม่ได้เคลื่อน) · ไม่คืน Quota',cnLinesH:'รายการ',cnAmount:'มูลค่า (รวม VAT)',
 cnEvReq:'ขอ CN ลดหนี้',cnEvOk:'อนุมัติ CN ลดหนี้',cnEvNo:'ไม่อนุมัติ CN ลดหนี้',cnAudit:'CN ลดหนี้',
 cnK1:'รออนุมัติ',cnK2:'รอคลังตรวจรับ',cnK3:'รอ Account ออก CN',cnK4:'ออก CN แล้ว · 30 วัน',
 cnSupTitle:'CN คืนจากคู่ค้า — ตามแผน Supply',cnSupOpen:'ยังไม่เข้าคลัง',cnSupNote:'ของคืนจากร้าน / ฝากขาย ที่จะเข้าคลัง (ข้อมูล Supply ณ {d}) · ยังไม่เข้า {q} ชิ้น (Bad {b}) · {v}',cnSupDay:'วันที่',cnAll:'ดูทั้งหมด ({n})',cnLess:'ย่อ',
 cnSmp1:'ปรับราคาตามโปรฯ เดือนนี้ (ตัวอย่าง)',cnSmp2:'ลูกค้าได้รับไม่ครบ (ตัวอย่าง)',cnSmpBy:'Sales (ตัวอย่าง)'});
Object.assign(dict.en,{allocation:'Quota management',supCalendar:'Incoming supplier POs',
 hubPoCn:'Supplier POs & CN',hubM_supCalendar:'Supplier POs & CN',hubT_supCalendar:'Incoming POs',hubT_returns:'CN',
 cr7RtTab_credit:'Credit requests (no goods back)',cr7CnT_credit:'Credit (no goods back)',xReturns:'CNs / returns are in',
 cnNew:'＋ Create CN',cnNewTitle:'Create a CN',cnFlow:'Sales fills in the details → approval → Account issues the CN (TRCLOUD)',cnNewOff:'Only who drafts the channel\'s orders (Sales / Admin) can create a CN · the order needs an IV and a shipment',
 cnNoOrder:'No order can take a CN (it needs an IV and a shipment)',cnPickOrder:'Order (invoiced and shipped)',cnPickPh:'Type the order or IV number',cnNoMatch:'Order not found, or it cannot take a CN',
 cnKind:'CN type',cnK_rma:'Customer return (RMA)',cnK_rmaTip:'Goods come back · lot + expiry · the warehouse inspects before the CN',cnK_credit:'Credit (no goods back)',cnK_creditTip:'Price fix · retro discount · short delivery · damaged, kept by the customer',cnNext:'Next',
 cnCreditTitle:'Credit CN request',cnIvTotal:'IV total',cnLeft:'Still creditable',cnW_price:'Wrong price / price fix',cnW_promo:'Retro discount / promotion',cnW_short:'Short delivery',cnW_kept:'Damaged, kept by the customer',cnW_other:'Other',
 cnFile:'Attachment (file name)',cnShippedQty:'Shipped',cnUnitPrice:'Unit price',cnUnitOff:'Credit / unit',cnLineTotal:'Total (ex VAT)',cnSumTxt:'Ex VAT {a} · VAT {p}% {b} · CN total {c}',
 cnNeedNote:'Approved by a Manager · above {v} THB the Sales Director approves next · never the requester',cnSend:'Send for CN approval',
 cnNoLine:'Enter a quantity on at least one line',cnQtyOver:'Quantity exceeds what was shipped',cnUnitOver:'Credit per unit must be above 0 and at most the selling price',cnOver:'The CN exceeds what the IV can still credit',cnSelf:'The requester cannot approve the CN',cnNeedOk:'Approve before issuing the CN',cnOk:'Approve CN',
 cnSt_approval:'Waiting for approval',cnSt_approved:'Approved · Account to issue',cnSt_credited:'CN issued',cnSt_rejected:'Rejected',cnWaitStep_manager:'Manager next',cnWaitStep_director:'Sales Director next',
 cnCreditNote:'Credit without goods coming back — not sent to the feed (no goods moved) · no quota back',cnLinesH:'Lines',cnAmount:'Amount (incl. VAT)',
 cnEvReq:'Credit CN requested',cnEvOk:'Credit CN approved',cnEvNo:'Credit CN rejected',cnAudit:'Credit CN',
 cnK1:'Waiting for approval',cnK2:'Waiting for the warehouse',cnK3:'Account to issue the CN',cnK4:'CNs issued · 30 days',
 cnSupTitle:'Partner CNs coming back — Supply plan',cnSupOpen:'not yet in',cnSupNote:'Returns from stores / consignment coming to the warehouse (Supply data as of {d}) · not yet in {q} pcs (Bad {b}) · {v}',cnSupDay:'Date',cnAll:'Show all ({n})',cnLess:'Show less',
 cnSmp1:'Price adjusted to this month\'s promo (example)',cnSmp2:'Customer received short (example)',cnSmpBy:'Sales (example)'});
/* the PO page (Supply translator) — supply/pages/calendar.js */
if(window.I18N)I18N.add({nav_calendar:'PO ขาเข้า (Supplier)',q_calendar:'PO Supplier จะเข้าคลังเมื่อไร — ETA · รับแล้ว · ล่าช้า',k_po_soon:'PO เข้าใน 14 วัน',k_po_soon_tip:'PO ที่ยังไม่รับเข้า และ ETA อยู่ใน 14 วันนับจากวันที่ดูข้อมูล (AS OF)',k_sub_po_soon:'{q} ชิ้น · {v}',c_potable:'รายการ PO',
  c_cal:'ปฏิทิน PO ขาเข้า',c_cal_tip:'วันที่ PO จะเข้า (ETA) / รับจริง · คลิกวันเพื่อดูรายการ',po_doc_note:'PO แสดงเต็มจำนวนตามเอกสาร (ไม่ปันส่วนตามช่องทาง) · CN / ของคืน อยู่ที่ Tab CN'},
 {nav_calendar:'Incoming supplier POs',q_calendar:'When supplier POs reach the warehouse — ETA · received · late',k_po_soon:'POs due in 14 days',k_po_soon_tip:'Open POs with an ETA within 14 days of the as-of date',k_sub_po_soon:'{q} pcs · {v}',c_potable:'PO list',
  c_cal:'Incoming PO calendar',c_cal_tip:'Days POs arrive (ETA) / were received · click a day for its list',po_doc_note:'POs show whole documents (not allocated by channel) · CNs / returns are on the CN tab'});
/* ⓘ how-to */
if(typeof HP!=='undefined'){
 HP.returns=[['กด "＋ สร้าง CN" → เลือกออเดอร์ (มี IV และส่งของแล้ว) → คืนสินค้า (RMA) หรือ ลดหนี้ (ไม่รับของคืน)','Sales กรอกรายละเอียด → ขออนุมัติ (Manager · เกินวงเงิน + Sales Director) · คืนสินค้า: คลังตรวจรับก่อน','Account กด "ออก CN (TRCLOUD)" อ้างอิง IV เดิม · ดูทุกใบที่ รายการ CN'],
  ['Press "＋ Create CN" → pick the order (invoiced and shipped) → customer return (RMA) or credit (no goods back)','Sales fills in the details → approval (Manager · above the limit + Sales Director) · a return is inspected by the warehouse first','Account presses "Issue CN (TRCLOUD)" on the original IV · every CN is under Credit notes']];
 HP.supCalendar=[['PO Supplier ที่จะเข้าคลัง: ปฏิทินตาม ETA · Timeline สั่ง → ETA · รายการ PO','กดวันที่เพื่อดู PO ของวันนั้น · PO ที่เลยกำหนดเป็นสีแดง (ของเข้าล่าช้า)','CN / ของคืน อยู่ที่ Tab CN'],
  ['Supplier POs coming to the warehouse: calendar by ETA · order → ETA timeline · PO list','Pick a day to see its POs · late POs are red','CNs / returns are on the CN tab']]}

/* ---------------------------------------------------------------- the group: PO ขาเข้า + CN */
HUB_DEF.push(['supCalendar','hubPoCn',['supCalendar','sqsLate','returns']]);HUB_OF.supCalendar='supCalendar';HUB_OF.sqsLate='supCalendar';HUB_OF.returns='supCalendar';   // v1.10.14: ของเข้าล่าช้า moved here from จัดการ Stock (Phase 2)

/* ---------------------------------------------------------------- credit CN requests (db.cnReqs) */
const CN_WHY=['price','promo','short','kept','other'];
let cnSupAll=false;
const cnReq=id=>(db.cnReqs||[]).find(x=>x.id===id);
const cnOrder=r=>r&&db.orders.find(x=>x.id===r.orderId);
function cnVisible(){return(db.cnReqs||[]).filter(r=>{const o=cnOrder(r);return!!o&&canAccessOrder(o)})}
const cnOpenReqs=()=>cnVisible().filter(r=>['approval','approved'].includes(r.status));
/** who may ask for a CN on o = who may open its RMA (IV + shipped · drafts the channel or Admin · not consignment) */
function cnCanReq(o){try{return!!cr7RmaCan(o)}catch(e){return false}}
function cnOrders(){return(db.orders||[]).filter(cnCanReq).sort((a,b)=>String(b.id).localeCompare(String(a.id)))}
/** sale lines (price > 0) by SKU */
function cnShipped(o){const g={};getOrderLines(o).filter(l=>+l.price>0).forEach(l=>g[l.sku]=(g[l.sku]||0)+l.qty);return g}
/** what the IV can still credit: total − CNs of returns − credit requests not rejected */
function cnLeft(o,except){const tot=orderTotals(o).total,rt=(db.returns||[]).filter(x=>x.orderId===o.id&&x.status==='credited').reduce((s,x)=>s+(x.creditAmount||0),0);
 const cr=(db.cnReqs||[]).filter(x=>x.orderId===o.id&&x.id!==except&&x.status!=='rejected').reduce((s,x)=>s+((x.creditAmount!=null?x.creditAmount:x.amount)||0),0);return Math.max(0,Math.round((tot-rt-cr)*100)/100)}
function cnReqOpen(o,v){if(!cnCanReq(o))return{ok:false,error:o&&cr7IsConsign(o)?'cr7CnConsign':'denied'};if(typeof opsCheck==='function'&&opsCheck())return{ok:false,error:opsCheck()};v=v||{};
 const why=CN_WHY.includes(v.why)?v.why:'',note=String(v.note||'').trim().slice(0,200);if(!why||(why==='other'&&!note))return{ok:false,error:'cr7NoReason'};
 const g=cnShipped(o),lines=(v.lines||[]).map(l=>({sku:String(l.sku||''),qty:+l.qty,unit:Math.round(+l.unit*100)/100})).filter(l=>l.qty>0);if(!lines.length)return{ok:false,error:'cnNoLine'};
 for(const l of lines){if(!Number.isSafeInteger(l.qty)||!g[l.sku]||l.qty>g[l.sku])return{ok:false,error:'cnQtyOver'};if(!(l.unit>0)||l.unit>cr7AvgPrice(o,l.sku)+0.005)return{ok:false,error:'cnUnitOver'}}
 const vat=+o.vat||0,value=Math.round(lines.reduce((s,l)=>s+l.qty*l.unit,0)*100)/100,amount=Math.round(value*(1+vat/100)*100)/100;if(amount>cnLeft(o)+0.005)return{ok:false,error:'cnOver'};
 const d=orderDoc(o),now=Date.now();db.cnReqs=db.cnReqs||[];
 const r={id:opsId('CNR'),orderId:o.id,partner:o.partner,ivNo:d.invoice,poRef:(o.draft&&o.draft.ref)||o.externalId||'',cnType:'credit',why,note,reason:t('cnW_'+why)+(note?' · '+note:''),file:String(v.file||'').trim().slice(0,120),
  lines,value,vat,amount,need:cr7ApprovalNeed('cn',value),oks:[],status:'approval',time:now,actorId:stockActorId(),actorName:stockActorName(),by:cr7Uid()};
 db.cnReqs.push(r);orderEvent(o,'cnEvReq',r.id+' · '+r.reason+' · '+money(amount));opsAudit('cnAudit',r.id+' · '+o.id,[o.partner],null,{req:r.id,amount,need:r.need});persist();return{ok:true,req:r}}
/* approve / reject: the RMA approvers (cr7RmaCanApprove reads status · by · oks · need · orderId · partner) */
function cnApprove(id){const r=cnReq(id);if(!r||r.status!=='approval')return{ok:false,error:'required'};if(r.by===cr7Uid())return{ok:false,error:'cnSelf'};if(!cr7RmaCanApprove(r))return{ok:false,error:'denied'};
 const step=cr7RmaNextStep(r);r.oks.push({step,by:cr7Uid(),role:session.role,at:Date.now()});
 if(r.need.every(x=>r.oks.some(k=>k.step===x))){r.status='approved';r.approvedAt=Date.now();orderEvent(cnOrder(r),'cnEvOk',r.id)}
 opsAudit('cnAudit',r.id,[r.partner],{status:'approval'},{ok:step,by:session.role});persist();return{ok:true,status:r.status,next:r.status==='approval'?cr7RmaNextStep(r):null}}
function cnReject(id,reason){const r=cnReq(id);if(!r||r.status!=='approval'||!cr7RmaCanApprove(r))return{ok:false,error:'denied'};reason=String(reason||'').trim();if(!reason)return{ok:false,error:'cr7NoReason'};
 r.status='rejected';r.rejectReason=reason.slice(0,200);r.rejectedAt=Date.now();orderEvent(cnOrder(r),'cnEvNo',r.id+' · '+reason);opsAudit('cnAudit',r.id,[r.partner],{status:'approval'},{status:'rejected'});persist();return{ok:true}}
/* issue: Account · TRCLOUD cn.create on the original IV · capped at what the IV can still credit */
function cnIssueCan(r){if(!r||r.status!=='approved'||!session||!cr7Acct())return false;const o=cnOrder(r);return!!o&&canAccessOrder(o)&&!!(orderDoc(o)||{}).invoice}
function cnIssue(id){const r=cnReq(id),o=cnOrder(r);if(!r||!o)return{ok:false,error:'required'};if(r.status==='credited')return{ok:true,already:true,req:r,no:r.creditNo};if(r.status!=='approved')return{ok:false,error:'cnNeedOk'};
 if(!cnIssueCan(r))return{ok:false,error:'denied'};const d=orderDoc(o);
 const res=cr7Send('cn.create',{refIv:d.invoice,poRef:r.poRef||'',cnType:'credit',req:r.id,reason:r.why,lines:r.lines.map(l=>({sku:l.sku,qty:l.qty,price:l.unit}))},'cn.create:'+r.id,o.id);
 if(!res.ok){orderEvent(o,'cr7EvStuck',res.error);persist();return{ok:false,error:'cr7Stuck',code:res.error}}
 r.creditAmount=Math.min(r.amount,cnLeft(o,r.id));r.creditNo=res.no;r.creditTime=Date.now();r.creditActor=stockActorName();r.externalSource='TRCLOUD';r.status='credited';
 orderEvent(o,'cr7EvCn',res.no+' · '+t('cr7CnT_credit'));opsAudit('cnAudit',res.no+' · '+o.id,[o.partner],null,{cn:res.no,type:'credit',amount:r.creditAmount});persist();return{ok:true,req:r,no:res.no}}
/* a return's CN counts the credit CNs of the same IV too (never above the IV total) */
const cnIssueRt=cr7CnIssue;cr7CnIssue=function(id){const res=cnIssueRt(id);try{if(res&&res.ok&&!res.already&&res.return){const r=res.return,o=db.orders.find(x=>x.id===r.orderId);
 const cr=(db.cnReqs||[]).filter(x=>x.orderId===r.orderId&&x.status==='credited').reduce((s,x)=>s+(x.creditAmount||0),0),rt=(db.returns||[]).filter(x=>x.orderId===r.orderId&&x.status==='credited').reduce((s,x)=>s+(x.creditAmount||0),0);
 const over=Math.round((cr+rt-orderTotals(o).total)*100)/100;if(over>0){r.creditAmount=Math.max(0,Math.round((r.creditAmount-over)*100)/100);persist()}}}catch(e){}return res};
/* every CN: the credit CNs join the list (no goods moved → not sent to the feed) */
const cnRowsBefore=cr7CnRows;cr7CnRows=function(){const rows=cnRowsBefore();(db.cnReqs||[]).filter(r=>r.creditNo&&visiblePartner(partner(r.partner))).forEach(r=>rows.push({no:r.creditNo,type:'credit',orderId:r.orderId,partner:r.partner,ref:r.id+' · IV '+(r.ivNo||''),at:r.creditTime||r.time,qty:r.lines.reduce((s,l)=>s+l.qty,0),amount:r.creditAmount||0,fed:false}));
 return rows.sort((a,b)=>(b.at||0)-(a.at||0))};
/* the order drawer / flags: a credit request waiting for approval */
if(typeof cr7Flags==='function'){const cnFlags=cr7Flags;cr7Flags=function(o){const f=cnFlags(o);if(o&&!f.includes('returning')&&(db.cnReqs||[]).some(x=>x.orderId===o.id&&x.status==='approval'))f.push('returning');return f}}

/* ---------------------------------------------------------------- the CN page: KPIs + ＋ สร้าง CN · tab ขอลดหนี้ · Supply partner CNs under รายการ CN */
function cnStats(){const vis=r=>{const o=db.orders.find(x=>x.id===r.orderId);return!o||canAccessOrder(o)};const rts=(db.returns||[]).filter(r=>vis(r)&&visiblePartner(partner(r.partner))),crs=cnVisible(),since=Date.now()-30*864e5;
 const sum=(l,f)=>l.reduce((s,x)=>s+(+f(x)||0),0);
 const wR=rts.filter(r=>r.status==='approval'),wC=crs.filter(r=>r.status==='approval'),wh=rts.filter(r=>r.status==='requested'),
  iR=rts.filter(r=>r.status==='inspected'&&!r.creditNo&&!r.noCn),iC=crs.filter(r=>r.status==='approved'),done=cr7CnRows().filter(x=>(x.at||0)>=since);
 return{wait:{n:wR.length+wC.length,v:sum(wR,r=>r.value)+sum(wC,r=>r.amount),tab:wR.length?'rma':'credit'},wh:{n:wh.length,q:sum(wh,r=>r.lines.reduce((s,l)=>s+(l.reqQty??l.qty),0)),tab:'rma'},
  issue:{n:iR.length+iC.length,v:sum(iC,r=>r.amount),tab:iR.length?'rma':'credit'},done:{n:done.length,v:sum(done,x=>x.amount),tab:'cn'}}}
function cnTop(){const s=cnStats(),can=cnOrders().length>0;const k=(key,x,sub)=>`<button type="button" class="kpi" data-cr7-rt-tab="${x.tab}" data-cn-k="${key}"><small>${t('cnK'+key)}</small><strong>${n(x.n)}</strong><small>${sub}</small></button>`;
 return `<section class="cn-top" data-cn-top><div class="kpis cn-kpis">${k(1,s.wait,s.wait.v?money(s.wait.v):'—')}${k(2,s.wh,s.wh.q?n(s.wh.q)+' '+t('pcs'):'—')}${k(3,s.issue,s.issue.v?money(s.issue.v):'—')}${k(4,s.done,s.done.v?money(s.done.v):'—')}</div>
  <div class="cn-new"><button type="button" class="primary" data-cn-new ${can?'':`disabled title="${esc(t('cnNewOff'))}"`}>${t('cnNew')}</button><small>${t(can?'cnFlow':'cnNewOff')}</small></div></section>`}
function cnStatePill(r){const c={approval:'warn',approved:'',credited:'ok',rejected:'bad'}[r.status]||'';return `<span class="pill ${c}" data-cn-st="${r.status}">${t('cnSt_'+r.status)}</span>`}
function cnRow(r){const nx=r.status==='approval'?cr7RmaNextStep(r):null;
 const acts=(r.status==='approval'&&cr7RmaCanApprove(r)?`<button data-cn-ok="${esc(r.id)}">${t('cnOk')}</button><button data-cn-no="${esc(r.id)}">${t('reject')}</button>`:'')+(cnIssueCan(r)?`<button class="primary" data-cn-issue="${esc(r.id)}">${t('cr7CnIssue')}</button>`:'');
 return `<tr data-cn-req="${esc(r.id)}"><td>${esc(r.id)}<small>${esc(r.reason)}${r.file?' · 📎 '+esc(r.file):''}</small></td><td>${esc(r.orderId)}<small>IV ${esc(r.ivNo||'')} · ${esc((partner(r.partner)||{}).name||'')}</small></td>
  <td>${r.lines.map(l=>esc(l.sku)+' × '+n(l.qty)+' @ '+money(l.unit)).join('<br>')}</td><td class="num">${money(r.creditAmount!=null?r.creditAmount:r.amount)}</td>
  <td>${cnStatePill(r)}${nx?`<small>${t('cnWaitStep_'+nx)}</small>`:''}${r.rejectReason?`<small>${esc(r.rejectReason)}</small>`:''}<small>${esc(r.actorName||'')} · ${fmtDateTime(r.time)}</small></td><td>${esc(r.creditNo||'—')}</td><td>${acts}</td></tr>`}
function cnCreditPage(){const rows=cnVisible().slice().sort((a,b)=>(b.time||0)-(a.time||0));
 return `<section class="panel" data-cn-credit><div class="panelhead"><h2>${t('cr7RtTab_credit')}</h2><span class="pill">${n(rows.length)}</span></div><div class="panelbody"><p class="small">${t('cnCreditNote')}</p></div>${opsTable([t('ref'),t('orderNo'),t('cnLinesH'),t('cnAmount'),t('status'),'Credit Note',t('actions')],rows.map(cnRow))}</section>`}
function cnSupplyPanel(){try{if(typeof supCanVisit!=='function'||!supCanVisit('supCalendar')||typeof sqCtx!=='function')return'';const X=sqCtx();if(!X||!X.I)return'';const as=X.as;
 const rows=X.I.cn.filter(c=>c.open||c.day>=as-30).sort((a,b)=>a.open!==b.open?(a.open?-1:1):a.open?a.day-b.day:b.day-a.day),   // not yet in (soonest first) · then in the last 30 days (latest first)
 open=rows.filter(c=>c.open),show=cnSupAll?rows:rows.slice(0,15);
 const q=open.reduce((s,c)=>s+c.qty,0),b=open.filter(c=>!c.good).reduce((s,c)=>s+c.qty,0),v=open.reduce((s,c)=>s+c.value,0);
 return `<section class="panel" data-cn-supply><div class="panelhead"><h2>${t('cnSupTitle')}</h2><span class="pill">${n(open.length)} ${t('cnSupOpen')}</span></div><div class="panelbody"><p class="small">${esc(tp('cnSupNote',{d:U.date(as),q:n(q),b:n(b),v:money(v)}))}</p></div>
  ${opsTable([t('cnSupDay'),'CN','SKU',L('ลูกค้า / ร้าน','Account'),L('จำนวน','Qty'),L('สภาพ','Condition'),t('status')],show.map(c=>`<tr data-cn-sup="${esc(c.no)}"><td>${esc(U.date(c.day))}</td><td>${esc(c.no)}</td><td>${esc(c.sku)}<small>${esc(c.name||'')}</small></td><td>${esc(c.acc||'')}${c.consignment?` <span class="pill">${L('ฝากขาย','Consignment')}</span>`:''}</td><td class="num">${n(c.qty)}<small>${money(c.value)}</small></td><td><span class="pill ${c.good?'ok':'bad'}">${c.good?'Good':'Bad'}</span>${c.reason?`<small>${esc(c.reason)}</small>`:''}</td><td>${esc(c.status)}</td></tr>`))}
  ${rows.length>15?`<div class="panelbody"><button type="button" class="quiet" data-cn-sup-all>${cnSupAll?t('cnLess'):esc(tp('cnAll',{n:n(rows.length)}))}</button></div>`:''}</section>`}catch(e){console.warn('cn supply',e);return''}}
const cnRetPage=opsReturnsPage;opsReturnsPage=function(){if(cr7RtTab==='credit')return cnTop()+cr7RtTabs()+cnCreditPage();const h=cnRetPage();return cnTop()+h+(cr7RtTab==='cn'?cnSupplyPanel():'')};
/* the tab ขอลดหนี้ sits after คำขอคืน (RMA) · its count = requests still open */
const cnRtTabs=cr7RtTabs;cr7RtTabs=function(){const h=cnRtTabs(),c=cnOpenReqs().length,sel=cr7RtTab==='credit';
 const b=`<button type="button" role="tab" class="${sel?'active selected':''}" aria-selected="${sel}" data-cr7-rt-tab="credit">${t('cr7RtTab_credit')}${c?` <b>${n(c)}</b>`:''}</button>`;
 return h.replace(/(<button[^>]*data-cr7-rt-tab="rma"[^>]*>[\s\S]*?<\/button>)/,m=>m+b)};
/* counts: the tab CN of the group · the menu entry (คืนสินค้าและ CN alone, or PO Supplier และ CN) */
const cnOpenAll=()=>(typeof dmoReturnRows==='function'?dmoReturnRows().length:0)+cnOpenReqs().length;
const cnHubBadge=hubBadge;hubBadge=function(v){if(v==='returns'){try{return cnOpenAll()}catch(e){return 0}}return cnHubBadge(v)};
const cnNav=supNavGroups;supNavGroups=function(){const h=cnNav();if(!session)return h;let add=0,b=null;const tpl=document.createElement('template');tpl.innerHTML=h;
 try{b=tpl.content.querySelector('button[data-view="returns"]');if(b)add=cnOpenReqs().length;else if(hubIsTab('returns')){b=tpl.content.querySelector(`button[data-view="${hubEntryOf('returns')}"]`);add=cnOpenAll()}}catch(e){return h}
 if(!b||!add)return h;const g=b.querySelector('.sq-badge');if(g){const v=+(g.dataset.sqBadge||0)+add;g.dataset.sqBadge=v;g.textContent=n(v)}else b.insertAdjacentHTML('beforeend',`<b class="sq-badge" data-sq-badge="${add}">${n(add)}</b>`);return tpl.innerHTML};

/* ---------------------------------------------------------------- ＋ สร้าง CN: the order + the type → the RMA form or the credit form */
function cnNewModal(pre){const os=cnOrders();if(!os.length)return toast(t('cnNoOrder'));
 const f=opsModal(t('cnNewTitle'),`<p class="small">${t('cnFlow')}</p>
  <label>${t('cnPickOrder')}<input name="order" list="cnOrdList" required autocomplete="off" placeholder="${esc(t('cnPickPh'))}" value="${esc(pre||'')}"></label>
  <datalist id="cnOrdList">${os.slice(0,500).map(o=>`<option value="${esc(o.id)}">${esc((orderDoc(o)||{}).invoice||'')} · ${esc((partner(o.partner)||{}).name||o.partner)} · ${money(orderTotals(o).total)}</option>`).join('')}</datalist>
  <fieldset class="cn-kind"><legend>${t('cnKind')}</legend>
   <label class="cn-kopt"><input type="radio" name="kind" value="rma" checked><span><b>${t('cnK_rma')}</b><small>${t('cnK_rmaTip')}</small></span></label>
   <label class="cn-kopt"><input type="radio" name="kind" value="credit"><span><b>${t('cnK_credit')}</b><small>${t('cnK_creditTip')}</small></span></label></fieldset>`,t('cnNext'),'cn-new');
 f.onsubmit=e=>{e.preventDefault();const q=String(f.elements.order.value||'').trim().toLowerCase();
  const o=os.find(x=>String(x.id).toLowerCase()===q)||os.find(x=>String((orderDoc(x)||{}).invoice||'').toLowerCase()===q);if(!o){$('#opsError').textContent=t('cnNoMatch');return}
  if(f.elements.kind.value==='credit')return cnCreditModal(o.id);cr7RtTab='rma';cr7RmaModal(o.id)};
 return f}
function cnCreditModal(id){const o=db.orders.find(x=>x.id===id);if(!cnCanReq(o))return toast(t('denied'));const d=orderDoc(o),g=cnShipped(o),left=cnLeft(o),vat=+o.vat||0,lim=cr7Limits().cancelMgrMax;
 const f=opsModal(t('cnCreditTitle')+' · '+o.id,`<p class="small">IV ${esc(d.invoice)}${o.draft&&o.draft.ref?' · PO '+esc(o.draft.ref):''} · ${esc((partner(o.partner)||{}).name||'')} · ${t('cnIvTotal')} ${money(orderTotals(o).total)} · ${t('cnLeft')} <b data-cn-left>${money(left)}</b></p>
  <div class="formgrid"><label>${t('cr7RmaWhy')}<select name="why" required><option value="">—</option>${CN_WHY.map(k=>`<option value="${k}">${t('cnW_'+k)}</option>`).join('')}</select></label><label>${t('note')}<input name="note" maxlength="200"></label><label>${t('cnFile')}<input name="file" maxlength="120" placeholder="credit-request.pdf"></label></div>
  <div class="tablewrap"><table class="cn-lines"><thead><tr><th>SKU</th><th class="num">${t('cnShippedQty')}</th><th class="num">${t('cnUnitPrice')}</th><th class="num">${L('จำนวน','Qty')}</th><th class="num">${t('cnUnitOff')}</th><th class="num">${t('cnLineTotal')}</th></tr></thead><tbody>
  ${Object.entries(g).map(([sku,q])=>{const p=Math.round(cr7AvgPrice(o,sku)*100)/100;return `<tr data-cn-line="${esc(sku)}"><td>${esc(sku)}</td><td class="num">${n(q)}</td><td class="num">${money(p)}</td><td class="num"><input type="number" data-k="qty" min="0" max="${q}" step="1" value="0"></td><td class="num"><input type="number" data-k="unit" min="0" max="${p}" step="0.01" value="${p}"></td><td class="num" data-cn-lt>—</td></tr>`}).join('')}</tbody></table></div>
  <p class="cn-sum" data-cn-sum></p><p class="small">${esc(tp('cnNeedNote',{v:n(lim)}))}</p>`,t('cnSend'),'cn-credit');
 const lines=()=>[...f.querySelectorAll('[data-cn-line]')].map(x=>({sku:x.dataset.cnLine,qty:+x.querySelector('[data-k=qty]').value,unit:+x.querySelector('[data-k=unit]').value,el:x}));
 const sum=()=>{let a=0;lines().forEach(l=>{const v=l.qty>0?l.qty*l.unit:0;a+=v;l.el.querySelector('[data-cn-lt]').textContent=v?money(v):'—'});a=Math.round(a*100)/100;const b=Math.round(a*vat)/100,c=Math.round((a+b)*100)/100;
  const s=f.querySelector('[data-cn-sum]');s.textContent=tp('cnSumTxt',{a:money(a),p:n(vat),b:money(b),c:money(c)});s.classList.toggle('over',c>left+0.005)};
 f.addEventListener('input',sum);sum();
 f.onsubmit=e=>{e.preventDefault();const r=cnReqOpen(o,{why:f.elements.why.value,note:f.elements.note.value,file:f.elements.file.value,lines:lines().map(l=>({sku:l.sku,qty:l.qty,unit:l.unit}))});if(r.ok)cr7RtTab='credit';opsFeedback(r)};
 return f}
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-cn-new],[data-cn-ok],[data-cn-no],[data-cn-issue],[data-cn-sup-all]');if(!el)return;e.preventDefault();const d=el.dataset;
 if('cnNew' in d)return void cnNewModal();
 if(d.cnOk){const r=cnApprove(d.cnOk);render();return toast(r.ok?(r.next?t('cr7RmaNext'):t('success')):t(r.error))}
 if(d.cnNo){const f=opsModal(t('reject')+' · '+d.cnNo,`<label>${t('reason')}<input name="reason" required maxlength="200"></label>`,t('reject'),'cn-no');f.onsubmit=ev=>{ev.preventDefault();opsFeedback(cnReject(d.cnNo,f.elements.reason.value))};return}
 if(d.cnIssue){const r=cnIssue(d.cnIssue);render();return toast(r.ok?t('cr7CnDone')+' · '+(r.no||''):t(r.error))}
 if('cnSupAll' in d){cnSupAll=!cnSupAll;render()}});

/* ---------------------------------------------------------------- samples: 2 credit requests (one waiting for the Manager · one approved, waiting for Account) */
function cnSamples(){let k=0;const used=new Set((db.returns||[]).map(x=>x.orderId).concat((db.cnReqs||[]).map(x=>x.orderId)));
 const os=smpOrders().filter(o=>!used.has(o.id)&&(orderDoc(o)||{}).invoice&&['shipped','delivered'].includes(o.ship)&&!cr7IsConsign(o)).slice(0,2);
 os.forEach((o,i)=>{const l=getOrderLines(o).find(x=>+x.price>0);if(!l)return;const p=cr7AvgPrice(o,l.sku),qty=Math.max(1,Math.min(2,l.qty));
  const r=dmoAs('admin',()=>cnReqOpen(o,{why:i?'short':'price',note:t(i?'cnSmp2':'cnSmp1'),lines:[{sku:l.sku,qty,unit:i?Math.round(p*100)/100:Math.max(1,Math.round(p*10)/100)}]}));if(!r||!r.ok){console.warn('cn sample',o.id,r&&r.error);return}
  const q=r.req;q.sample=true;q.by='sample-sales';q.actorName=t('cnSmpBy');
  if(i===1){q.oks.push({step:'manager',by:'sample-mgr',role:'manager',at:Date.now()});if(q.need.every(x=>q.oks.some(z=>z.step===x))){q.status='approved';q.approvedAt=Date.now()}}k++});
 if(k)persist();return k}
if(typeof smpBuild==='function'&&typeof dmoAs==='function'){const cnBuild=smpBuild;smpBuild=function(){const r=cnBuild.apply(this,arguments);if(r&&r.ok){try{r.n+=cnSamples();db.cnSmpDone=true;persist()}catch(e){console.warn('cn samples',e)}}return r}}
/* a data set that got its samples before 1.9.11: the 2 credit requests come once at the next sign-in (not in the test runs) */
function cnAuto(){if(!session||!db||window.UAT_HEADLESS||window.SupUAT||db.cnSmpDone||!smpOrders().length)return;db.cnSmpDone=true;let k=0;try{if(!(db.cnReqs||[]).length)k=cnSamples()}catch(e){console.warn('cn auto',e)}persist();if(k)render()}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#login'))setTimeout(()=>{try{cnAuto()}catch(x){}},60)});
