/* CR-07c · Quota 3 states (Q-reserved → Q-locked → Q-used) + fixed cut points + expiry — loaded after cr07-core.js
   One hold row per order × line in db.quotaHolds. Old documents keep the v1.6 deduction (quotaStage SO / IV · Appendix A):
   holds are made only for orders submitted from 07c on, so a fresh demo (no holds) gives the same numbers as before (HC-1).
   approved = free + reserved + locked + used, where used / locked also hold the v1.6 deductions and SLA holds. */
Object.assign(dict.th,{
 cr7Q_reserved:'Q-จอง',cr7Q_locked:'Q-ล็อก',cr7Q_used:'Q-ใช้แล้ว',cr7Q_released:'คืนแล้ว',cr7QFree:'ว่าง',cr7QApproved:'อนุมัติ',
 cr7QTitle:'Quota ของออเดอร์นี้',cr7QNone:'ยังไม่จอง Quota (จองเมื่อ Submit ผ่าน)',cr7QExpire:'หมดอายุ',cr7QSku:'SKU',cr7QQty:'จำนวน',cr7QState:'สถานะ',cr7QPair:'คู่ค้า × SKU',
 cr7HoldExpired:'จองหมดอายุ',cr7HoldSoon:'จอง Quota ใกล้หมดอายุ',cr7HoldSoonSub:'หมดอายุ {t} · Submit ใหม่หรือให้ตรวจก่อนหมด',
 cr7EvHold:'จอง Quota (Q-จอง)',cr7EvLock:'ล็อก Quota (Q-ล็อก)',cr7EvUse:'ตัด Quota (Q-ใช้แล้ว)',cr7EvRelease:'คืน Quota',cr7EvExpire:'จองหมดอายุ · คืน Quota · กลับขั้นที่ 1',cr7EvUnlock:'ยกเลิกคำขอ SO · Quota กลับเป็น Q-จอง',
 cr7Rel_cancel:'ยกเลิกออเดอร์',cr7Rel_changed:'ออเดอร์ถูกแก้หลัง Submit',cr7Rel_diff:'ส่วนต่างจากเอกสารจริง',
 cr7QPolicyRO:'จุดตัดโควตาตามประเภทเอกสาร',cr7QPolicyNote:'Quota เปลี่ยนสถานะตามเหตุการณ์: Submit ผ่าน = Q-จอง · ตรวจ / อนุมัติผ่าน = Q-ล็อก · จุดตัดด้านล่าง = Q-ใช้แล้ว · เอกสารเดิมก่อน v1.7.3 หักตามนโยบาย SO / IV ที่บันทึกไว้',
 cr7QKind:'ประเภทออเดอร์',cr7QDoc:'เอกสาร',cr7QCut:'จุดตัด (Q-ใช้แล้ว)',cr7CutIV:'TRCLOUD ตอบเลข IV',cr7CutOut:'WMS ยืนยันของออกคลัง',cr7QDays:'Q-จอง หมดอายุ (วัน)',cr7QDaysOnline:'Online',cr7QDaysOther:'ช่องทางอื่น',cr7QDaysSave:'บันทึกวันหมดอายุ',cr7QDaysAudit:'ตั้งวันหมดอายุ Q-จอง',
 cr7DocN_IV:'IV','cr7DocN_SO-consign':'SO ฝากขาย',cr7DocN_SO:'SO',cr7DocN_TS:'TS',cr7DocN_none:'ไม่มี (ข้อมูลจาก Platform)',
 cr7QLbl_reserved:'Q-จอง',cr7QLbl_locked:'Q-ล็อก',cr7QLbl_used:'Q-ใช้แล้ว',cr7QS_reserved:'จอง',cr7QS_locked:'ล็อก',cr7QS_used:'ใช้',cr7QS_free:'ว่าง'});
Object.assign(dict.en,{
 cr7Q_reserved:'Q-reserved',cr7Q_locked:'Q-locked',cr7Q_used:'Q-used',cr7Q_released:'Released',cr7QFree:'Free',cr7QApproved:'Approved',
 cr7QTitle:'Quota of this order',cr7QNone:'No quota held yet (held when Submit passes)',cr7QExpire:'Expires',cr7QSku:'SKU',cr7QQty:'Qty',cr7QState:'State',cr7QPair:'Partner × SKU',
 cr7HoldExpired:'hold expired',cr7HoldSoon:'Quota hold expires soon',cr7HoldSoonSub:'Expires {t} · resubmit or get it reviewed first',
 cr7EvHold:'Quota held (Q-reserved)',cr7EvLock:'Quota locked (Q-locked)',cr7EvUse:'Quota used (Q-used)',cr7EvRelease:'Quota released',cr7EvExpire:'Hold expired · quota released · back to stage 1',cr7EvUnlock:'SO request cancelled · quota back to Q-reserved',
 cr7Rel_cancel:'order cancelled',cr7Rel_changed:'order changed after Submit',cr7Rel_diff:'difference to the real document',
 cr7QPolicyRO:'Quota cut point by document type',cr7QPolicyNote:'Quota moves with events: Submit passes = Q-reserved · review / approval = Q-locked · the cut point below = Q-used · documents made before v1.7.3 keep the SO / IV policy they were saved with',
 cr7QKind:'Order type',cr7QDoc:'Document',cr7QCut:'Cut point (Q-used)',cr7CutIV:'TRCLOUD returns the IV number',cr7CutOut:'WMS confirms goods out',cr7QDays:'Q-reserved expires after (days)',cr7QDaysOnline:'Online',cr7QDaysOther:'Other channels',cr7QDaysSave:'Save expiry days',cr7QDaysAudit:'Set Q-reserved expiry',
 cr7DocN_IV:'IV','cr7DocN_SO-consign':'Consignment SO',cr7DocN_SO:'SO',cr7DocN_TS:'TS',cr7DocN_none:'None (platform data)',
 cr7QLbl_reserved:'Q-reserved',cr7QLbl_locked:'Q-locked',cr7QLbl_used:'Q-used',cr7QS_reserved:'Res.',cr7QS_locked:'Lock',cr7QS_used:'Used',cr7QS_free:'Free'});

/* ---------------------------------------------------------------- C1 · the hold table */
const CR7_CUT={'mt-outright':'IV',tt:'IV',online:'IV',direct:'IV','mt-consign':'out',nonsale:'out',marketplace:'out'},CR7_LIVE=['reserved','locked','used'];
function cr7Holds(){if(!db)return[];if(!Array.isArray(db.quotaHolds))db.quotaHolds=[];return db.quotaHolds}
function cr7HoldBump(){db.cr7HoldRev=(db.cr7HoldRev||0)+1}
function cr7HoldMonth(){return typeof FEED_MONTH!=='undefined'?FEED_MONTH:dateKey(Date.now()).slice(0,7)}
function cr7HoldDays(kind){const s=db.cr7Settings&&db.cr7Settings.holdDays;return kind==='online'?(s&&s.online)||2:(s&&s.other)||7}   // G1
function cr7OrderHolds(id,live){return cr7Holds().filter(h=>h.orderId===id&&(!live||h.state!=='released'))}
let cr7HeldIdx=null;
/* orders whose quota is carried by holds (any state but released) — their documents are not deducted the v1.6 way */
function cr7HeldOrders(){const H=cr7Holds(),k=(db.cr7HoldRev||0)+':'+H.length;if(cr7HeldIdx&&cr7HeldIdx.k===k&&cr7HeldIdx.arr===H)return cr7HeldIdx.set;const set=new Set();H.forEach(h=>{if(h.state!=='released')set.add(h.orderId)});cr7HeldIdx={k,arr:H,set};return set}
function cr7HoldSum(pid,sku,states,kind){kind=kind||'sale';let s=0;for(const h of cr7Holds())if(h.sku===sku&&h.kind===kind&&(!pid||h.partner===pid)&&states.includes(h.state))s+=h.qty;return s}
function cr7HoldEvent(h,state,note){h.events=h.events||[];h.events.push({at:Date.now(),from:h.state,to:state,by:(session&&session.role)||'system',note:note||''});h.state=state;if(state!=='reserved')h.expiresAt=null;cr7HoldBump()}
function cr7OrderById(id){return db.orders.find(o=>o.id===id)}
/* goods have left the warehouse (or never will) */
function cr7OutOfWh(o){return!!o.inventoryShipment||['shipped','delivered','returned'].includes(o.ship)||['completed','returned','cancelled'].includes(o.status)}
/* stock held by holds: reserved / locked, and used but not yet out of the warehouse */
function cr7PhysHold(sku,exceptId){let s=0;for(const h of cr7Holds()){if(h.sku!==sku||h.orderId===exceptId)continue;if(h.state==='reserved'||h.state==='locked')s+=h.qty;else if(h.state==='used'){const o=cr7OrderById(h.orderId);if(o&&!cr7OutOfWh(o))s+=h.qty}}return s}
/* v1.6 orders already confirmed (stage 2–4) that hold nothing yet: keep them protected (not counted in consumedFor, no SLA hold, no deducted document) */
function cr7LegacyOpen(pid,sku,exceptId,saleOnly){const H=cr7HeldOrders();let s=0;
 for(const o of db.orders){if(o.id===exceptId||(pid&&o.partner!==pid)||!liveOrder(o)||H.has(o.id))continue;const r=typeof soActiveForOrder==='function'?soActiveForOrder(o.id):null;if(r&&r.holdActive)continue;
  const d=orderDoc(o);if(d&&quotaDeducted(d))continue;if(cr7OutOfWh(o))continue;const st=cr7Stage(o);if(![2,3,4].includes(st))continue;
  s+=getOrderLines(o).filter(l=>l.sku===sku&&(!saleOnly||(l.lineType||'sale')==='sale')).reduce((a,l)=>a+(+l.qty||0),0)}
 return s}

/* ---------------------------------------------------------------- C7 · one source for every quota number of Ops */
const cr7QDeductedV16=quotaDeducted;quotaDeducted=function(d){if(d&&(d.cr7Hold||(d.orderId&&cr7HeldOrders().has(d.orderId))))return false;return cr7QDeductedV16(d)};
if(typeof soHold==='function'){const cr7QSoHoldV16=soHold;soHold=function(pid,sku){const H=cr7HeldOrders();if(!H.size)return cr7QSoHoldV16(pid,sku);return(db.soRequests||[]).filter(r=>r.holdActive&&(!pid||r.partner===pid)&&!H.has(r.orderId)).reduce((s,r)=>s+r.lines.filter(l=>l.sku===sku).reduce((n,l)=>n+l.qty,0),0)}}
const cr7QConsumedV16=consumedFor;consumedFor=function(pid,sku){const v=cr7QConsumedV16(pid,sku);if(typeof cr4Viewing==='function'&&cr4Viewing())return v;return v+cr7HoldSum(pid,sku,CR7_LIVE)};
const cr7QDemandV16=pendingChannelDemand;pendingChannelDemand=function(pid,sku){const v=cr7QDemandV16(pid,sku),H=cr7HeldOrders();if(!H.size)return v;
 const held=db.orders.filter(o=>o.partner===pid&&H.has(o.id)&&liveOrder(o)&&(!orderDoc(o)||!quotaDeducted(orderDoc(o)))&&!(typeof soActiveForOrder==='function'&&soActiveForOrder(o.id)?.holdActive)).reduce((s,o)=>s+getOrderLines(o).filter(l=>l.sku===sku).reduce((n,l)=>n+l.qty,0),0);
 return Math.max(0,v-held)};
const cr7QPhysV16=workPhysicalAvailable;workPhysicalAvailable=function(sku){const v=cr7QPhysV16(sku);return cr7Holds().length?Math.max(0,v-cr7PhysHold(sku,null)):v};
/* an order's own holds do not count against itself (SO request · v1.6 checks) */
const cr7QOrderQuotaV16=orderQuota;orderQuota=function(o){const rows=cr7QOrderQuotaV16(o);if(!o||!cr7HeldOrders().has(o.id))return rows;
 const own=cr7OrderHolds(o.id,true);return rows.map(r=>{const sale=own.filter(h=>h.sku===r.sku&&h.kind==='sale').reduce((s,h)=>s+h.qty,0),phys=own.filter(h=>h.sku===r.sku&&h.state!=='used').reduce((s,h)=>s+h.qty,0);
  const used=r.used-sale,left=r.quota-used,qp=r.quota>0&&Number.isSafeInteger(r.need)&&r.need>0&&left>=r.need,ap=r.actualPass===undefined?true:r.need<=workPhysicalAvailable(r.sku)+phys;
  return{...r,used,left,short:Math.max(0,r.need-left),actualPass:ap,pass:qp&&ap}})};
function cr7QuotaState(pid,sku,month,kind){kind=kind||'sale';
 if(kind!=='sale'){const r=cr7HoldSum(pid,sku,['reserved'],kind),l=cr7HoldSum(pid,sku,['locked'],kind),u=cr7HoldSum(pid,sku,['used'],kind);return{approved:null,reserved:r,locked:l,used:u,free:null,kind}}   // non-sale approved quota = 07j
 const approved=quotaFor(pid,sku),all=consumedFor(pid,sku),reserved=cr7HoldSum(pid,sku,['reserved']),locked=cr7HoldSum(pid,sku,['locked'])+(typeof soHold==='function'?soHold(pid,sku):0);
 return{approved,reserved,locked,used:all-reserved-locked,free:approved-all,kind}}
/* selfCheck: approved = free + reserved + locked + used for every partner × SKU · no negative part · every hold valid */
function cr7QuotaCheck(){let pairs=0,bad=0,worst='';const keys=new Set();(db.allocations||[]).forEach(a=>{if(a.status==='approved')keys.add(a.partner+'|'+a.sku)});cr7Holds().forEach(h=>{if(h.kind==='sale')keys.add(h.partner+'|'+h.sku)});
 keys.forEach(k=>{const[p,s]=k.split('|'),q=cr7QuotaState(p,s);pairs++;if(q.approved!==q.free+q.reserved+q.locked+q.used||q.reserved<0||q.locked<0||q.used<0){bad++;if(!worst)worst=k}});
 const holdBad=cr7Holds().filter(h=>!['reserved','locked','used','released'].includes(h.state)||!Number.isSafeInteger(h.qty)||h.qty<=0||!cr7OrderById(h.orderId)).length;
 return{id:'cr7Quota',ok:!bad&&!holdBad,pairs,bad,holdBad,worst}}

/* ---------------------------------------------------------------- C2 · Submit passes → Q-reserved */
function cr7Hold(o,why){const old=cr7OrderHolds(o.id,true).filter(h=>h.state==='reserved');old.forEach(h=>cr7HoldEvent(h,'released','resubmit'));
 const now=Date.now(),exp=now+cr7HoldDays(cr7Kind(o))*864e5,p=partner(o.partner),made=[];
 getOrderLines(o).forEach((l,i)=>{const q=+l.qty||0;if(q<=0)return;const tester=l.lineType==='tester';db.cr7HoldSeq=(db.cr7HoldSeq||0)+1;
  const h={id:'QH-'+String(db.cr7HoldSeq).padStart(5,'0'),orderId:o.id,line:i,partner:o.partner,sku:l.sku,month:cr7HoldMonth(),kind:tester?'nonsale':'sale',nonsaleType:tester?(p&&p.type==='TT'?'testerTT':'testerMT'):null,qty:q,state:'reserved',expiresAt:exp,time:now,events:[{at:now,from:null,to:'reserved',by:(session&&session.role)||'system',note:why||''}]};
  cr7Holds().push(h);made.push(h)});
 cr7HoldBump();orderEvent(o,'cr7EvHold',made.map(h=>`${h.sku}${h.kind==='nonsale'?' (T)':''} ${h.qty}`).join(', '));return made}
const cr7QAcceptV16=cr7Accept;cr7Accept=function(o,rows,extra){cr7QAcceptV16(o,rows,extra);delete o.cr7Expired;cr7Hold(o,extra&&extra.override?'override':'submit')};
/* G2 · stock free to promise = WMS usable − safety − what other orders hold (reserved / locked / used not yet out) − v1.6 orders still open */
cr7Atp=function(sku,exceptId){const own=exceptId?cr7PhysHold(sku,null)-cr7PhysHold(sku,exceptId):0;return Math.max(0,workPhysicalAvailable(sku)+own-cr7LegacyOpen(null,sku,exceptId,false))};
/* quota free for this order = free of the pair (+ its own live holds) − v1.6 orders still open */
cr7QuotaFree=function(o,sku){const own=cr7OrderHolds(o.id,true).filter(h=>h.sku===sku&&h.kind==='sale').reduce((s,h)=>s+h.qty,0);return Math.max(0,cr7QuotaState(o.partner,sku).free+own-cr7LegacyOpen(o.partner,sku,o.id,true))};

/* ---------------------------------------------------------------- C3 · review / approval passes → Q-locked (07d–07f queues call this · Online auto-approval too) */
function cr7Lock(orderId,why){const o=cr7OrderById(orderId),hs=cr7OrderHolds(orderId).filter(h=>h.state==='reserved');hs.forEach(h=>cr7HoldEvent(h,'locked',why||''));
 if(hs.length&&o)orderEvent(o,'cr7EvLock',hs.map(h=>`${h.sku} ${h.qty}`).join(', '));return{ok:!!o,count:hs.length}}
const cr7QStageV16=cr7Stage;cr7Stage=function(o){const s=cr7QStageV16(o);return s===2&&cr7HeldOrders().has(o.id)&&cr7OrderHolds(o.id).some(h=>h.state==='locked')?3:s};

/* ---------------------------------------------------------------- C4 · cut point → Q-used (real document quantity · a smaller quantity is released) */
function cr7Use(orderId,lines,why){const o=cr7OrderById(orderId),agg={};(lines||[]).forEach(l=>{const k=l.sku+'|'+(l.lineType==='tester'?'nonsale':'sale');agg[k]=(agg[k]||0)+(+l.qty||0)});
 const hs=cr7OrderHolds(orderId).filter(h=>h.state==='reserved'||h.state==='locked');let used=0,rel=0;
 hs.forEach(h=>{const k=h.sku+'|'+h.kind,take=Math.min(h.qty,Math.max(0,agg[k]||0));agg[k]=(agg[k]||0)-take;const rest=h.qty-take;
  if(take>0&&rest>0){db.cr7HoldSeq=(db.cr7HoldSeq||0)+1;cr7Holds().push({...h,id:'QH-'+String(db.cr7HoldSeq).padStart(5,'0'),qty:rest,state:'released',expiresAt:null,splitFrom:h.id,events:[...(h.events||[]),{at:Date.now(),from:h.state,to:'released',by:(session&&session.role)||'system',note:'diff'}]});h.qty=take;rel+=rest}
  if(take>0){cr7HoldEvent(h,'used',why||'');h.usedAt=Date.now();used+=take}else{cr7HoldEvent(h,'released','diff');rel+=h.qty}});
 if(hs.length&&o)orderEvent(o,'cr7EvUse',(why||'')+' · '+used+(rel?' · '+t('cr7EvRelease')+' '+rel+' ('+t('cr7Rel_diff')+')':''));return{ok:!!o,used,released:rel}}
function cr7Release(orderId,reason){const o=cr7OrderById(orderId),hs=cr7OrderHolds(orderId).filter(h=>h.state==='reserved'||h.state==='locked');hs.forEach(h=>cr7HoldEvent(h,'released',reason||''));
 if(hs.length&&o)orderEvent(o,'cr7EvRelease',t('cr7Rel_'+reason)!=='cr7Rel_'+reason?t('cr7Rel_'+reason):(reason||''));return{ok:true,count:hs.length}}
/* a document from TRCLOUD: the holds carry it (not the v1.6 SO / IV policy) · IV = cut point, SO / TS = locked until goods are out */
const cr7QApplyV16=cr7ApplyDoc;cr7ApplyDoc=function(o,type,no){const had=orderDoc(o),d=cr7QApplyV16(o,type,no);if(had)return d;
 if(cr7OrderHolds(o.id,true).length){d.cr7Hold=true;cr7Lock(o.id,type+' '+no);if(type==='IV'&&CR7_CUT[cr7Kind(o)]==='IV')cr7Use(o.id,d.lines,'IV '+no)}return d};
/* the SLA route (MT / TT until 07d): sending the SO request = approved → locked · cancelling it = back to reserved */
if(typeof soSubmit==='function'){const cr7QSoSubmitV16=soSubmit;soSubmit=function(p){const r=cr7QSoSubmitV16(p);if(r&&r.ok&&!r.already&&p&&cr7HeldOrders().has(p.orderId)){cr7Lock(p.orderId,'SO request');persist()}return r}}
if(typeof soCancel==='function'){const cr7QSoCancelV16=soCancel;soCancel=function(id){const rq=(db.soRequests||[]).find(r=>r.id===id),r=cr7QSoCancelV16(id);
 if(r&&r.ok&&!r.already&&rq&&!orderDoc(cr7OrderById(rq.orderId)||{})){const o=cr7OrderById(rq.orderId),hs=cr7OrderHolds(rq.orderId).filter(h=>h.state==='locked'),exp=Date.now()+cr7HoldDays(o?cr7Kind(o):'')*864e5;hs.forEach(h=>{cr7HoldEvent(h,'reserved','SO cancelled');h.expiresAt=exp});if(hs.length&&o)orderEvent(o,'cr7EvUnlock')}return r}}

/* ---------------------------------------------------------------- C5 · sweep: expiry · cancelled / changed orders · cut points reached elsewhere (SLA IV · goods out) */
let cr7SweepBusy=false;
function cr7QuotaSweep(now){if(cr7SweepBusy||!db||!Array.isArray(db.quotaHolds)||!db.quotaHolds.length)return 0;cr7SweepBusy=true;let n=0;
 try{now=now||Date.now();const by=new Map();cr7Holds().forEach(h=>{if(h.state==='reserved'||h.state==='locked'){if(!by.has(h.orderId))by.set(h.orderId,[]);by.get(h.orderId).push(h)}});
  by.forEach((hs,id)=>{const o=cr7OrderById(id);
   if(!o||o.status==='cancelled'){if(o)cr7Release(id,'cancel');else hs.forEach(h=>cr7HoldEvent(h,'released','cancel'));n++;return}
   const k=cr7Kind(o),d=orderDoc(o);
   if(d&&d.invoice&&CR7_CUT[k]==='IV'){if(!d.cr7Hold)d.cr7Hold=true;cr7Use(id,d.lines,'IV '+d.invoice);n++;return}
   if(CR7_CUT[k]==='out'&&cr7OutOfWh(o)){cr7Use(id,getOrderLines(o),'out');n++;return}
   if(!liveOrder(o)){cr7Release(id,'cancel');n++;return}
   const res=hs.filter(h=>h.state==='reserved');if(!res.length||d||(typeof soActiveForOrder==='function'&&soActiveForOrder(id)))return;
   if(!cr7SubmitOk(o)){res.forEach(h=>cr7HoldEvent(h,'released','changed'));orderEvent(o,'cr7EvRelease',t('cr7Rel_changed'));n++;return}
   if(res.some(h=>h.expiresAt&&h.expiresAt<=now)){res.forEach(h=>cr7HoldEvent(h,'released','expired'));o.submit=Object.assign({},o.submit,{result:'expired',expiredAt:now});o.confirmed=false;o.cr7Expired=true;orderEvent(o,'cr7EvExpire');n++}})}
 finally{cr7SweepBusy=false}
 return n}
const cr7QPersistV16=persist;persist=function(){try{cr7QuotaSweep()}catch(e){console.error(e)}cr7QPersistV16()};
setInterval(()=>{try{if(!session||!db)return;if(cr7QuotaSweep()){cr7QPersistV16();if(!document.querySelector('dialog[open]'))render()}}catch(e){console.error(e)}},300000);
/* ⚑ short shows why when the hold expired */
const cr7QFlagChipsV16=cr7FlagChips;cr7FlagChips=function(o){const h=cr7QFlagChipsV16(o);return o&&o.submit&&o.submit.result==='expired'?h.replace('⚑ '+t('cr7Fl_short'),'⚑ '+t('cr7Fl_short')+' · '+t('cr7HoldExpired')):h};
const cr7QLabelV16=orderQuotaLabel;orderQuotaLabel=function(o){const hs=o?cr7OrderHolds(o.id,true):[];if(!hs.length)return cr7QLabelV16(o);return'cr7QLbl_'+(hs.some(h=>h.state==='reserved')?'reserved':hs.some(h=>h.state==='locked')?'locked':'used')};

/* ---------------------------------------------------------------- C6 · cut point by document type (read-only · replaces the SO / IV policy select) */
function cr7SetHoldDays(online,other){if(!session||!['director','admin'].includes(session.role))return{ok:false,error:'denied'};online=+online;other=+other;if(!Number.isSafeInteger(online)||!Number.isSafeInteger(other)||online<1||other<1||online>60||other>60)return{ok:false,error:'required'};
 const before={online:cr7HoldDays('online'),other:cr7HoldDays('mt-outright')};db.cr7Settings=db.cr7Settings||{};db.cr7Settings.holdDays={online,other};opsAudit('cr7QDaysAudit','G1',[],before,{online,other});persist();return{ok:true}}
quotaPolicyPanel=function(){const can=!!session&&['director','admin'].includes(session.role);
 return `<section class="panel" data-cr7-cutpoint><div class="panelhead"><h2>${t('cr7QPolicyRO')}</h2><span class="pill">${t('readOnly')}</span></div><div class="panelbody"><p>${t('cr7QPolicyNote')}</p></div>${opsTable([t('cr7QKind'),t('cr7QDoc'),t('cr7QCut')],CR7_KINDS.map(k=>`<tr data-cr7-cut="${k}"><td>${t('cr7K_'+k)}</td><td>${t('cr7DocN_'+(CR7_DOCTYPE[k]||'none'))}</td><td>${t(CR7_CUT[k]==='IV'?'cr7CutIV':'cr7CutOut')}</td></tr>`))}
 <div class="panelbody cr7-qdays" data-cr7-qdays><b>${t('cr7QDays')}</b> <label>${t('cr7QDaysOnline')} <input type="number" id="cr7DaysOnline" min="1" max="60" value="${cr7HoldDays('online')}" ${can?'':'disabled'}></label> <label>${t('cr7QDaysOther')} <input type="number" id="cr7DaysOther" min="1" max="60" value="${cr7HoldDays('mt-outright')}" ${can?'':'disabled'}></label> ${can?`<button type="button" id="cr7DaysSave">${t('cr7QDaysSave')}</button>`:''}</div></section>`};

/* ---------------------------------------------------------------- C7 UI · Drawer quota section · sales quota table columns · home warning */
function cr7QuotaHTML(o){const H=cr7OrderHolds(o.id),skus=[...new Set(getOrderLines(o).filter(l=>(l.lineType||'sale')==='sale').map(l=>l.sku))];
 const rows=H.length?H.map(h=>`<tr data-cr7-hold="${h.state}"><td>${esc(h.sku)}${h.kind==='nonsale'?' <small>Tester</small>':''}</td><td>${n(h.qty)}</td><td><span class="pill cr7-q cr7-q-${h.state}">${t('cr7Q_'+h.state)}</span></td><td>${h.state==='reserved'&&h.expiresAt?esc(ecomTime(h.expiresAt)):'—'}</td></tr>`).join(''):`<tr><td colspan="4"><small>${t('cr7QNone')}</small></td></tr>`;
 const pairs=skus.map(sku=>{const q=cr7QuotaState(o.partner,sku);return `<div class="cr7-qpair" data-cr7-qpair="${esc(sku)}" data-free="${q.free}"><b>${esc(sku)}</b> <small>${t('cr7QApproved')} ${n(q.approved)} · ${t('cr7Q_reserved')} ${n(q.reserved)} · ${t('cr7Q_locked')} ${n(q.locked)} · ${t('cr7Q_used')} ${n(q.used)} · ${t('cr7QFree')} <b>${n(q.free)}</b></small></div>`}).join('');
 return `<h3>${t('cr7QTitle')}</h3><div class="cr7-quota" data-cr7-quota><div class="tablewrap"><table class="cr7-qtable"><thead><tr><th>${t('cr7QSku')}</th><th>${t('cr7QQty')}</th><th>${t('cr7QState')}</th><th>${t('cr7QExpire')}</th></tr></thead><tbody>${rows}</tbody></table></div>${pairs?`<small>${t('cr7QPair')}</small>${pairs}`:''}</div>`}
const cr7QDrawerV16=cr6OrderHTML;cr6OrderHTML=function(o,back){const h=cr7QDrawerV16(o,back);if(!o)return h;const mark=`<h3>${t('cr7Next')}</h3>`;return h.includes(mark)?h.replace(mark,cr7QuotaHTML(o)+mark):h+cr7QuotaHTML(o)};
/* the 3 states go inside the existing "used" column (4 more columns would make the table scroll sideways at 1440 · CR5-TABLE-FIT) */
function cr7QuotaColumns(){if(view!=='allocation')return;document.querySelectorAll('#page table').forEach(tb=>{if(tb.dataset.cr7q)return;if(!tb.querySelector('[data-stock-receive][data-stock-sku]'))return;
 const ths=[...tb.querySelectorAll('thead th')],ui=ths.findIndex(th=>th.textContent.trim()===t('usedBySO'));if(ui<0)return;tb.dataset.cr7q='1';
 ths[ui].insertAdjacentHTML('beforeend',`<small class="cr7-qhead">Q: ${['reserved','locked','used','free'].map(k=>`<span data-cr7-qcol="${k}">${t('cr7QS_'+k)}</span>`).join(' · ')}</small>`);
 tb.querySelectorAll('tbody tr').forEach(tr=>{const b=tr.querySelector('[data-stock-receive][data-stock-sku]'),td=tr.children[ui];if(!td||!b||(typeof CENTRAL_STOCK!=='undefined'&&b.dataset.stockReceive===CENTRAL_STOCK))return;
  const q=cr7QuotaState(b.dataset.stockReceive,b.dataset.stockSku);td.insertAdjacentHTML('beforeend',`<small class="cr7-qmini" data-cr7-qmini>${['reserved','locked','used','free'].map(k=>`<span data-cr7-q="${k}" title="${t('cr7QS_'+k)}"><b>${n(q[k])}</b></span>`).join(' · ')}</small>`)})})}
const cr7QBindV16=bind;bind=function(){cr7QBindV16();try{cr7QuotaColumns()}catch(e){console.error(e)}const b=document.getElementById('cr7DaysSave');if(b)b.onclick=()=>{const r=cr7SetHoldDays(document.getElementById('cr7DaysOnline').value,document.getElementById('cr7DaysOther').value);if(r.ok){render();toast(t('success'))}else toast(t(r.error))}};
const cr7QHomeV16=homeData;homeData=function(profile){const D=cr7QHomeV16(profile);if(!session||!['salesAdmin','director'].includes(session.role)||!D||!Array.isArray(D.work))return D;const now=Date.now(),seen=new Set();
 cr7Holds().forEach(h=>{if(h.state!=='reserved'||!h.expiresAt||h.expiresAt-now>864e5||seen.has(h.orderId))return;const o=cr7OrderById(h.orderId);if(!o||!canAccessOrder(o))return;seen.add(h.orderId);
  D.work.push({src:'sales',sev:0,due:h.expiresAt,title:'⏳ '+t('cr7HoldSoon'),sub:`${o.id} · ${tp('cr7HoldSoonSub',{t:ecomTime(h.expiresAt)})}`,go:`data-hm-order="${esc(o.id)}" data-cr7-work="holdSoon"`})});return D};

/* ---------------------------------------------------------------- C8 · Supply feed: reserved_qty = reserved + locked · committed_qty = used (consumedFor − reserved_qty) */
if(typeof feedReserved==='function')feedReserved=function(pid,sku){return(typeof soHold==='function'?soHold(pid,sku):0)+cr7HoldSum(pid,sku,['reserved','locked'])};

/* open the app = run the sweep once (expired holds of a closed laptop) */
/* v1.10.8: after every script has loaded, so later rules (ops-lock.js: no expiry) apply to this first sweep too */
setTimeout(()=>{try{if(db&&Array.isArray(db.quotaHolds)&&db.quotaHolds.length&&cr7QuotaSweep()){cr7QPersistV16();if(session&&!document.querySelector('dialog[open]'))render()}}catch(e){console.error(e)}},0);
render();
