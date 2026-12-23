/* ops-r10e.js — v1.11.10 · part E of the CR "Online ข้อยกเว้น · ชื่อ Tester · จัดการ Stock เป็น Phase 2 · ชุดจัดสรร Quota · ขอยืม Stock":
   ขอยืม Stock for an order whose Quota is short while the stock is there.
   E1 · the line status says "① ขอยืม Stock" (stock short → no ①, "② ลดเป็น n" · รอของ) · several short lines → one button, one request.
        While a request waits: the order stays at Stage 1, nothing locked, one flag "⚑ รอยืม Stock · REQ-…", Submit dimmed, "ยกเลิกคำขอยืม".
        Approved → the order is submitted by the system (Stage 2 · Q-ล็อก) · rejected → back to "ไม่พอ" with the reason · a deleted / cancelled order
        cancels its request.
   E2 · one dialog: qty per SKU (default = the shortage) and the source — ① ส่วนกลาง (ยังไม่จัดสรร) · ② ช่องทางอื่น (its free Quota only) · ③ รอบถัดไปของช่องทางเดิม
        (the v1.11.0 loan, approved by the channel's Sales Manager). ① ② are approved by the Sales Director; the source is checked again at approval.
   E3 · the requests: Quota page tab "คำขอและการโยก" (type ขอยืม Stock (ออเดอร์) · filters · multi-line rows expand) and the approval inbox tab
        "คำขอยืม Quota" (① ② for the Director, ③ for the channel's Sales Manager · จาก → ไป · ก่อน → หลัง · bulk approve where the source is still enough).
        Approving ① / ② moves approved Quota this month (central → channel, or channel free → channel) and writes an audit line; it is not a loan,
        so nothing is taken back next round.
   E4 · seed: Stage 1 quota-short MT (61002) and TT · one waiting request (①) · one stock-short · requests pending 1 · approved 1 (② TT) · rejected 1;
        plus the Online exception reasons of part A. Every stage keeps 10 orders.
   E5 · words: "ขอโยก Quota" → "① ขอยืม Stock / ② ลดจำนวน" · history / toast "ส่งคำขอยืม Stock n จาก … แล้ว · รอ …".
   Loaded after ops-r10d.js. */
Object.assign(dict.th,{r10Ask:'① ขอยืม Stock',r10AskAll:'ขอยืม Stock ทุกบรรทัดที่ขาด ({n} SKU)',r10WaitLine:'⏳ รอยืม Stock · {id}',cr7Fl_r10wait:'รอยืม Stock',cr7Who_r10wait:'รออนุมัติขอยืม Stock',
 cr7Who_short:'① ขอยืม Stock / ② ลดจำนวน',r4Fl_borrow:'รอยืม Stock',r7pBorrow:'① ขอยืม Stock',
 r10DlgT:'ขอยืม Stock · {o} · {ch}',r10DlgSend:'ส่งคำขอ',r10H_sku:'SKU',r10H_need:'ต้องการ',r10H_free:'Quota ว่าง',r10H_short:'ขาด',r10H_stk:'ของพร้อมขาย',r10H_qty:'ขอยืม',
 r10SrcH:'ยืมจาก',r10Src_central:'① ส่วนกลาง (ยังไม่จัดสรร)',r10Src_channel:'② ช่องทางอื่น',r10Src_next:'③ รอบถัดไปของ {ch}',
 r10SrcSub_central:'Sales Director อนุมัติ · ส่วนกลาง −n · {ch} +n · ถาวรในรอบนี้',r10SrcSub_channel:'Sales Director อนุมัติ · แจ้ง Sales Manager ช่องทางต้นทาง · ใช้เฉพาะ Quota ว่าง (ไม่แตะที่ล็อก / ใช้แล้ว)',
 r10SrcSub_next:'Sales Manager {ch} อนุมัติ · หักจาก Quota รอบถัดไป',r10Has:'มี {n}',r10NotEnough:'ไม่พอ · มี {n}',r10PickCh:'— เลือกช่องทาง —',r10ChFree:'{ch} · ว่าง {n}',
 r10Appr:'ผู้อนุมัติ: {w}',r10Why:'เหตุผล',r10WhyPick:'— เลือกเหตุผล —',r10Note:'หมายเหตุ (ไม่บังคับ)',r10W_more:'ลูกค้าสั่งเพิ่ม',r10W_promo:'โปรโมชัน',r10W_big:'ออเดอร์ใหญ่ไม่ได้วางแผน',r10W_other:'อื่น ๆ',
 r10Asked:'ส่งคำขอยืม Stock {n} จาก {s} แล้ว · รอ {w}',r10SrcShort:'แหล่งเหลือ {x} · ให้ผู้ขอเปลี่ยนแหล่ง',r10Dup:'ออเดอร์นี้มีคำขอยืม Stock รออยู่แล้ว',r10NoShort:'ไม่มีบรรทัดที่ Quota ขาดแต่ของพอ',
 r10NoCh:'ออเดอร์ช่องทางอื่น (Other) ไม่ใช้ Quota',r10Passed:'ออเดอร์ผ่านการตรวจแล้ว ไม่ต้องยืม',r10L2:'○ รอ {w} อนุมัติขอยืม Stock ({id}) · ส่งเมื่อ {t}',r10SubWait:'รออนุมัติขอยืม Stock',
 r10Cx:'ยกเลิกคำขอยืม',r10Cxd:'ยกเลิกคำขอยืม {id} แล้ว',r10M_wait:'Submit ได้เมื่อคำขอยืม Stock ได้รับอนุมัติ · ระบบ Submit ให้อัตโนมัติเมื่ออนุมัติ',r10M_cx:'ยกเลิกคำขอยืม = ถอนคำขอ แล้วเลือกแหล่งใหม่หรือลดจำนวนได้',
 r10EvAsk:'ส่งคำขอยืม Stock',r10EvOk:'ยืม Stock',r10EvNo:'ปฏิเสธขอยืม Stock',r10EvCx:'ยกเลิกคำขอยืม Stock',r10Audit:'ขอยืม Stock',r10RejTip:'ปฏิเสธขอยืม Stock ({id}): {r}',
 r10Who_dir:'Sales Director',r10Who_sm:'Sales Manager {ch}',r10Central:'ส่วนกลาง',r10Next:'รอบถัดไป {ch}',
 r10T_order:'ขอยืม Stock (ออเดอร์)',r10T_next:'ยืม Quota รอบถัดไป',r10PanelH:'ขอยืม Stock (ออเดอร์)',r10PanelSub:'คำขอยืมจากหน้าออเดอร์ · ① ส่วนกลาง · ② ช่องทางอื่น · ③ รอบถัดไปของช่องทางเดิม',
 r10C_id:'เลขที่',r10C_type:'ประเภท',r10C_order:'ออเดอร์',r10C_ch:'ช่องทาง',r10C_sku:'SKU',r10C_qty:'จำนวน',r10C_ft:'จาก → ไป',r10C_by:'ผู้ขอ',r10C_byat:'ผู้ขอ · เวลา',r10C_at:'เวลา',r10C_st:'สถานะ',r10C_ap:'ผู้อนุมัติ',r10C_act:'ดำเนินการ',
 r10C_ba:'ก่อน → หลัง',r10C_wait:'รอ',r10S_pending:'รออนุมัติ',r10S_approved:'อนุมัติแล้ว',r10S_rejected:'ปฏิเสธ',r10S_cancelled:'ยกเลิก',r10All:'ทั้งหมด',r10HasOrder:'มีออเดอร์ผูก',
 r10Ok:'อนุมัติ',r10No:'ปฏิเสธ',r10Bulk:'อนุมัติที่เลือก ({n})',r10BulkTip:'ติ๊กได้เฉพาะคำขอที่แหล่งยังพอ',r10Got:'{ch} ได้รับจากการยืม +{n}',r10Lent:'{ch} ให้ยืม −{n}',r10NoReq:'ยังไม่มีคำขอยืม Stock',
 r10SkuN:'{n} SKU',r10Done:'{a} {id} แล้ว',cr6In_r10req:'คำขอยืม Stock รออนุมัติ',cr6K_r10req:'คำขอยืม Stock',cr6In_r10lend:'ช่องทางของคุณให้ยืม Quota',cr6K_r10lend:'ให้ยืม Quota',
 cr6In_r10done:'ผลคำขอยืม Stock',cr6K_r10done:'ผลคำขอยืม Stock',r10Tab:'คำขอยืม Quota'});
Object.assign(dict.en,{r10Ask:'① Borrow stock',r10AskAll:'Borrow stock for every short line ({n} SKU)',r10WaitLine:'⏳ Borrow pending · {id}',cr7Fl_r10wait:'Borrow pending',cr7Who_r10wait:'Waiting for the borrow approval',
 cr7Who_short:'① borrow stock / ② cut the quantity',r4Fl_borrow:'Borrow pending',r7pBorrow:'① Borrow stock',
 r10DlgT:'Borrow stock · {o} · {ch}',r10DlgSend:'Send the request',r10H_sku:'SKU',r10H_need:'Needed',r10H_free:'Quota free',r10H_short:'Short',r10H_stk:'Sellable stock',r10H_qty:'Borrow',
 r10SrcH:'Borrow from',r10Src_central:'① Central (not allocated)',r10Src_channel:'② Another channel',r10Src_next:'③ Next round of {ch}',
 r10SrcSub_central:'Sales Director approves · central −n · {ch} +n · stays for this round',r10SrcSub_channel:'Sales Director approves · the source Sales Manager is told · free quota only (locked / used untouched)',
 r10SrcSub_next:'Sales Manager {ch} approves · taken from next round',r10Has:'has {n}',r10NotEnough:'not enough · has {n}',r10PickCh:'— pick a channel —',r10ChFree:'{ch} · free {n}',
 r10Appr:'Approver: {w}',r10Why:'Reason',r10WhyPick:'— choose a reason —',r10Note:'Note (optional)',r10W_more:'Customer ordered more',r10W_promo:'Promotion',r10W_big:'Large unplanned order',r10W_other:'Other',
 r10Asked:'Asked to borrow {n} from {s} · waiting for {w}',r10SrcShort:'The source has {x} left · the requester must pick another source',r10Dup:'This order already has a borrow request waiting',r10NoShort:'No line is short on quota with stock available',
 r10NoCh:'Other orders do not use quota',r10Passed:'The order passed the check · nothing to borrow',r10L2:'○ Waiting for {w} to approve the borrow ({id}) · sent {t}',r10SubWait:'Waiting for the borrow approval',
 r10Cx:'Cancel the borrow request',r10Cxd:'Borrow request {id} cancelled',r10M_wait:'Submit opens when the borrow is approved · the system submits on approval',r10M_cx:'Cancel the borrow request = withdraw it, then pick another source or cut the quantity',
 r10EvAsk:'Borrow stock asked',r10EvOk:'Stock borrowed',r10EvNo:'Borrow rejected',r10EvCx:'Borrow request cancelled',r10Audit:'Borrow stock',r10RejTip:'Borrow rejected ({id}): {r}',
 r10Who_dir:'Sales Director',r10Who_sm:'Sales Manager {ch}',r10Central:'Central',r10Next:'next round {ch}',
 r10T_order:'Borrow stock (order)',r10T_next:'Next-round quota loan',r10PanelH:'Borrow stock (orders)',r10PanelSub:'Requests from the order page · ① central · ② another channel · ③ next round of the same channel',
 r10C_id:'No.',r10C_type:'Type',r10C_order:'Order',r10C_ch:'Channel',r10C_sku:'SKU',r10C_qty:'Qty',r10C_ft:'From → to',r10C_by:'Requested by',r10C_byat:'Requested by · time',r10C_at:'Time',r10C_st:'Status',r10C_ap:'Approver',r10C_act:'Actions',
 r10C_ba:'Before → after',r10C_wait:'Waiting',r10S_pending:'Waiting',r10S_approved:'Approved',r10S_rejected:'Rejected',r10S_cancelled:'Cancelled',r10All:'All',r10HasOrder:'Linked to an order',
 r10Ok:'Approve',r10No:'Reject',r10Bulk:'Approve the ticked ({n})',r10BulkTip:'Only requests whose source is still enough can be ticked',r10Got:'{ch} received by borrowing +{n}',r10Lent:'{ch} lent −{n}',r10NoReq:'No borrow request yet',
 r10SkuN:'{n} SKU',r10Done:'{a} {id}',cr6In_r10req:'Borrow request waiting',cr6K_r10req:'Borrow request',cr6In_r10lend:'Your channel lent quota',cr6K_r10lend:'Quota lent',
 cr6In_r10done:'Borrow request result',cr6K_r10done:'Borrow result',r10Tab:'Quota borrow requests'});

/* ---------------------------------------------------------------- store · helpers */
const R10={f:{type:'all',st:'all',ch:'all',ord:false},exp:new Set(),hl:null};
const r10ChLbl=c=>c==='MARCOM/KOL'?'KOL & Affiliate':c||'—';
function r10Ch(o){try{const c=typeof qpChOf==='function'?qpChOf(o):null;return c&&QP_ALL.includes(c)?c:null}catch(e){return null}}
let r10Busy=false;
/** the requests · a waiting request of a deleted / cancelled order is cancelled here */
function r10R(){if(!db)return[];const A=db.r10Reqs||(db.r10Reqs=[]);if(r10Busy)return A;let ch=false;
 A.forEach(q=>{if(q.status!=='pending')return;const o=cr7OrderById(q.orderId),gone=!o||cr7Stage(o)==='closed'||o.status==='cancelled'||(cr7Stage(o)===1&&!o.draft&&!R7P_SEEDING);if(!gone)return;
  q.status='cancelled';q.cancelNote=!o?'order deleted':o.draft?'order cancelled':'draft deleted';q.decidedAt=Date.now();ch=true;
  (q.br||[]).forEach(id=>{const b=typeof r4Borrows==='function'&&r4Borrows().find(x=>x.id===id);if(b&&b.status==='pending')b.status='closed'})});
 if(ch){r10Busy=true;try{persist()}finally{r10Busy=false}}return A}
const r10Of=o=>o?r10R().find(q=>q.orderId===o.id&&q.status==='pending')||null:null;
const r10Last=o=>o?r10R().filter(q=>q.orderId===o.id).sort((a,b)=>(b.at||0)-(a.at||0))[0]||null:null;
const r10Qty=q=>(q.lines||[]).reduce((a,l)=>a+(+l.qty||0),0);
function r10CenOf(sku){let stk=0;try{stk=Math.round(+workPhysicalAvailable(sku)||0)}catch(e){}return Math.max(0,stk-QP_ALL.reduce((a,c)=>a+Math.max(0,qpState(c,sku).free),0))}
const r10Free=(ch,sku)=>qpState(ch,sku).free;
function r10Who(q){return q.src==='next'?tp('r10Who_sm',{ch:r10ChLbl(q.ch)}):t('r10Who_dir')}
function r10SrcTxt(q){return q.src==='central'?t('r10Central'):q.src==='channel'?r10ChLbl(q.from):tp('r10Next',{ch:r10ChLbl(q.ch)})}
/** the borrowable lines of an order at Stage 1: Quota short, stock there */
function r10Lines(o){if(!o||cr7Stage(o)!==1||!r10Ch(o))return[];let R=[];try{R=r7pCalc(o,r7pRows(o),1)}catch(e){return[]}
 return R.filter(r=>r.short>0&&!r.stock).map(r=>{let stk=0;try{stk=Math.round(+workPhysicalAvailable(r.sku)||0)}catch(e){}return{sku:r.sku,need:r.tot,free:Math.max(0,r.free||0),short:r.short,stk}})}
/** is the source still enough for every line? → {ok} or {ok:false,error,left} */
function r10Check(src,from,lines,ch){for(const l of lines){const q=+l.qty||0;if(!(q>0))return{ok:false,error:'required'};
  if(src==='central'){const c=r10CenOf(l.sku);if(c<q)return{ok:false,error:tp('r10SrcShort',{x:n(c)}),left:c,sku:l.sku}}
  else if(src==='channel'){if(!from||from===ch||!QP_ALL.includes(from))return{ok:false,error:'required'};const f=r10Free(from,l.sku);if(f<q)return{ok:false,error:tp('r10SrcShort',{x:n(Math.max(0,f))}),left:Math.max(0,f),sku:l.sku}}
  else if(src!=='next')return{ok:false,error:'required'}}return{ok:true}}
function r10CanDecide(q){if(!session||!q||q.status!=='pending')return false;if(q.by===cr7Uid()&&!r4Root())return false;
 if(q.src==='next')return(q.br||[]).some(id=>{const b=r4Borrows().find(x=>x.id===id);return b&&b.status==='pending'&&r4CanBorrowDecide(b)});
 return r4Root()||['director','admin'].includes(session.role)}

/* ---------------------------------------------------------------- ask · decide · cancel */
function r10Ask(o,a){if(!o||cr7Stage(o)!==1)return{ok:false,error:'required'};if(typeof cr7CanDraft==='function'&&!cr7CanDraft(o)&&!r4Root())return{ok:false,error:'denied'};
 if(r10Of(o))return{ok:false,error:t('r10Dup')};const ch=r10Ch(o);if(!ch)return{ok:false,error:t('r10NoCh')};
 const lines=(a.lines||[]).map(l=>({sku:l.sku,qty:Math.floor(+l.qty||0),need:l.need,free:l.free,short:l.short})).filter(l=>l.qty>0);if(!lines.length)return{ok:false,error:t('r10NoShort')};
 const c=r10Check(a.src,a.from,lines,ch);if(!c.ok)return c;let br=[];
 if(a.src==='next'){if(!o.draft)cr7DraftSave(o,cr7DraftNew(o));if(!o.submit||o.submit.result==='pass'||o.submit.fp!==orderFingerprint(o))cr7SubmitDomain(o);if(cr7Stage(o)!==1)return{ok:false,error:t('r10Passed')};
  const r=r4BorrowAsk(o);if(!r||!r.ok)return{ok:false,error:t((r&&r.error)||'required')};br=r.borrows.map(b=>b.id)}
 db.r10ReqSeq=(db.r10ReqSeq||0)+1;const q={id:'REQ-'+String(db.r10ReqSeq).padStart(4,'0'),type:'order',orderId:o.id,partner:o.partner,ch,src:a.src,from:a.src==='central'?'POOL':a.src==='channel'?a.from:ch,to:ch,
  lines,why:String(a.why||'').slice(0,80),note:String(a.note||'').slice(0,200),status:'pending',by:cr7Uid(),byRole:session.role,at:Date.now(),month:cr7CurMonth(),br};
 r10R().push(q);orderEvent(o,'r10EvAsk',`${n(r10Qty(q))} ${L('จาก','from')} ${r10SrcTxt(q)} · ${q.id}`);opsAudit('r10Audit',q.id+' asked',[o.partner],null,{src:q.src,from:q.from,to:q.to,qty:r10Qty(q)});persist();return{ok:true,req:q}}
/** ① / ② on approve: approved Quota of this month moves (cut free quota of the source accounts · add to the order's account) */
function r10Move(q,o){const m=cr7CurMonth(),hm=cr7HoldMonth(),al=db.allocations||(db.allocations=[]),log=[];
 for(const l of q.lines){let left=l.qty;
  if(q.from!=='POOL'){if(q.from===QP_MKT){qpNsRows(QP_MKT,l.sku).sort((a,b)=>b.qty-a.qty).forEach(r=>{if(left<=0)return;const d=Math.min(r.qty,left);if(!d)return;r.qty-=d;left-=d;log.push({id:r.id,ns:true,d:-d})})}
   else qpPartners(q.from).map(pid=>({pid,f:cr7QuotaState(pid,l.sku).free})).filter(x=>x.f>0).sort((a,b)=>b.f-a.f).forEach(x=>{let take=Math.min(left,x.f);
    al.filter(a=>a.partner===x.pid&&a.sku===l.sku&&a.status==='approved'&&(a.month||m)===m).forEach(a=>{if(take<=0)return;const d=Math.min(a.qty,take);if(!d)return;a.qty-=d;take-=d;left-=d;log.push({id:a.id,d:-d})})})}
  if(q.to===QP_MKT){db.cr7NsSeq=(db.cr7NsSeq||0)+1;const r={id:'NQ-'+String(db.cr7NsSeq).padStart(4,'0'),type:o&&o.nsType==='affiliate'?'affiliate':'kol',sku:l.sku,qty:l.qty,month:hm,status:'approved',by:q.by,byRole:q.byRole,at:Date.now(),decidedBy:cr7Uid(),decidedAt:Date.now(),note:'borrow '+q.id};cr7NsQuota().push(r);log.push({id:r.id,ns:true,created:true,d:l.qty})}
  else{let to=al.find(a=>a.partner===q.partner&&a.sku===l.sku&&a.status==='approved'&&(a.month||m)===m);if(!to){to={id:'AL-'+q.id+'-'+l.sku,partner:q.partner,sku:l.sku,qty:0,status:'approved',month:m,erp:'synced',note:'borrow '+q.id,time:Date.now()};al.push(to);log.push({id:to.id,created:true,d:0})}to.qty+=l.qty;log.push({id:to.id,d:l.qty})}}
 return{ok:true,log}}
function r10Decide(id,ok,why){const q=r10R().find(x=>x.id===id);if(!q||q.status!=='pending')return{ok:false,error:t('required')};if(!r10CanDecide(q))return{ok:false,error:q.by===cr7Uid()?t('r4Self'):t('denied')};
 const o=cr7OrderById(q.orderId);
 if(!ok){why=String(why||'').trim();if(!why)return{ok:false,error:t('r4NeedReason')};(q.br||[]).forEach(b=>{const B=r4Borrows().find(x=>x.id===b);if(B&&B.status==='pending')r4BorrowDecide(b,false,why)});
  Object.assign(q,{status:'rejected',decidedBy:cr7Uid(),decidedRole:session.role,decidedAt:Date.now(),reason:why.slice(0,200)});if(o)orderEvent(o,'r10EvNo',q.id+' · '+why);
  opsAudit('r10Audit',q.id+' rejected',[q.partner],{status:'pending'},{status:'rejected',reason:q.reason});persist();return{ok:true}}
 const c=r10Check(q.src,q.from,q.lines,q.ch);if(!c.ok)return c;let sub=null;
 if(q.src==='next'){for(const b of q.br||[]){const B=r4Borrows().find(x=>x.id===b);if(B&&B.status==='pending'){const r=r4BorrowDecide(b,true);if(r&&!r.ok)return{ok:false,error:t(r.error)};if(r&&r.submit)sub=r.submit}}}
 else{const mv=r10Move(q,o);q.applied=mv.log}
 Object.assign(q,{status:'approved',decidedBy:cr7Uid(),decidedRole:session.role,decidedAt:Date.now()});
 opsAudit('r10Audit',q.id+' approved',[q.partner],{status:'pending'},{status:'approved',src:q.src,from:q.from,to:q.to,qty:r10Qty(q)});
 if(o&&q.src!=='next'&&cr7Stage(o)===1){if(!o.draft)cr7DraftSave(o,cr7DraftNew(o));r4Sys=true;try{sub=cr7SubmitDomain(o)}finally{r4Sys=false}}
 if(o)orderEvent(o,'r10EvOk',`${n(r10Qty(q))} ${L('จาก','from')} ${r10SrcTxt(q)} · ${q.id}`);if(typeof q8M!=='undefined')q8M=null;persist();return{ok:true,submit:sub,stage:o?cr7Stage(o):null}}
function r10Cancel(id){const q=r10R().find(x=>x.id===id);if(!q||q.status!=='pending')return{ok:false,error:t('required')};if(q.by!==cr7Uid()&&!r4Root()){const o=cr7OrderById(q.orderId);if(!o||!(typeof cr7CanDraft==='function'&&cr7CanDraft(o)))return{ok:false,error:t('denied')}}
 (q.br||[]).forEach(b=>{const B=r4Borrows().find(x=>x.id===b);if(B&&B.status==='pending')B.status='closed'});const o=cr7OrderById(q.orderId);if(o&&o.r4)delete o.r4.borrowWait;
 Object.assign(q,{status:'cancelled',decidedBy:cr7Uid(),decidedAt:Date.now()});if(o)orderEvent(o,'r10EvCx',q.id);opsAudit('r10Audit',q.id+' cancelled',[q.partner]);persist();return{ok:true}}

/* ---------------------------------------------------------------- E2 · the dialog */
function r10Dlg(o,only){if(!o)return;const ch=r10Ch(o);if(!ch)return toast(t('r10NoCh'));const sv=typeof r7pSave==='function'?r7pSave(o,true):null;if(sv&&sv.ok===false)return toast(t(sv.error)||'');
 const L0=r10Lines(o).filter(l=>!only||only==='*'||l.sku===only);if(!L0.length)return toast(t('r10NoShort'));
 const others=QP_ALL.filter(c=>c!==ch),rows=L0.map(l=>`<tr data-r10-dl="${esc(l.sku)}"><td><b>${esc(l.sku)}</b><small>${esc((opsMaster(l.sku)||{}).name||'')}</small></td><td class="num">${n(l.need)}</td><td class="num">${n(l.free)}</td><td class="num r10-neg" data-r10-short="${l.short}">${n(l.short)}</td><td class="num">${n(l.stk)}</td>
  <td class="num"><input type="number" name="q_${esc(l.sku)}" data-r10-q="${esc(l.sku)}" min="${l.short}" max="${Math.max(l.short,l.stk)}" step="1" value="${l.short}" aria-label="${esc(t('r10H_qty')+' '+l.sku)}"></td></tr>`).join('');
 const radio=(v,lbl,sub,extra)=>`<label class="r10-src" data-r10-src="${v}"><input type="radio" name="src" value="${v}"><span><b>${lbl}</b>${extra||''} <small class="r10-has" data-r10-has="${v}"></small><small class="r10-sub">${esc(sub)}</small></span></label>`;
 const body=`<div class="r10-dlg" data-r10-dlg="${esc(o.id)}"><div class="tablewrap"><table class="r10-dtab"><thead><tr><th>${t('r10H_sku')}</th><th class="num">${t('r10H_need')}</th><th class="num">${t('r10H_free')}</th><th class="num">${t('r10H_short')}</th><th class="num">${t('r10H_stk')}</th><th class="num">${t('r10H_qty')}</th></tr></thead><tbody>${rows}</tbody></table></div>
  <fieldset class="r10-srcs"><legend>${t('r10SrcH')}</legend>${radio('central',t('r10Src_central'),tp('r10SrcSub_central',{ch:r10ChLbl(ch)}))}
  ${radio('channel',t('r10Src_channel'),t('r10SrcSub_channel'),` <select name="from" data-r10-from aria-label="${esc(t('r10Src_channel'))}"><option value="">${esc(t('r10PickCh'))}</option>${others.map(c=>`<option value="${esc(c)}">${esc(r10ChLbl(c))}</option>`).join('')}</select>`)}
  ${radio('next',tp('r10Src_next',{ch:r10ChLbl(ch)}),tp('r10SrcSub_next',{ch:r10ChLbl(ch)}))}</fieldset>
  <p class="r10-appr" data-r10-appr></p>
  <label class="full">${t('r10Why')}<select name="why" required data-r10-why><option value="">${esc(t('r10WhyPick'))}</option>${['more','promo','big','other'].map(k=>`<option value="${esc(t('r10W_'+k))}">${esc(t('r10W_'+k))}</option>`).join('')}</select></label>
  <label class="full">${t('r10Note')}<input name="note" maxlength="200"></label></div>`;
 const f=opsModal(esc(tp('r10DlgT',{o:o.id,ch:r10ChLbl(ch)})),body,t('r10DlgSend'),'r10-modal');if(!f)return;
 const lines=()=>L0.map(l=>{const i=f.querySelector(`[data-r10-q="${CSS.escape(l.sku)}"]`);return Object.assign({},l,{qty:Math.max(l.short,Math.floor(+(i&&i.value)||0))})});
 const upd=first=>{const ls=lines(),sel=f.querySelector('[data-r10-from]'),pick=f.querySelector('input[name="src"]:checked');
  const cen=Math.min(...ls.map(l=>r10CenOf(l.sku))),okC=ls.every(l=>r10CenOf(l.sku)>=l.qty);
  const fr=c=>Math.min(...ls.map(l=>Math.max(0,r10Free(c,l.sku)))),okCh=c=>ls.every(l=>r10Free(c,l.sku)>=l.qty);
  [...sel.options].forEach(op=>{if(!op.value)return;const c=op.value;op.textContent=tp('r10ChFree',{ch:r10ChLbl(c),n:n(fr(c))});op.disabled=!okCh(c)});
  if(sel.value&&sel.selectedOptions[0]&&sel.selectedOptions[0].disabled)sel.value='';
  const best=others.filter(okCh).sort((a,b)=>fr(b)-fr(a))[0]||'';if(!sel.value&&best)sel.value=best;
  const set=(v,ok,txt)=>{const lb=f.querySelector(`[data-r10-src="${v}"]`),i=lb.querySelector('input');i.disabled=!ok;lb.classList.toggle('r10-off',!ok);lb.querySelector('[data-r10-has]').textContent=txt;if(!ok&&i.checked)i.checked=false};
  set('central',okC,okC?tp('r10Has',{n:n(cen)}):tp('r10NotEnough',{n:n(cen)}));const anyCh=others.some(okCh);set('channel',anyCh,anyCh?'':tp('r10NotEnough',{n:n(Math.max(0,...others.map(fr)))}));set('next',true,'');
  if(first||!f.querySelector('input[name="src"]:checked')){const d=okC?'central':anyCh?'channel':'next';f.querySelector(`input[name="src"][value="${d}"]`).checked=true}
  const v=(f.querySelector('input[name="src"]:checked')||{}).value;f.querySelector('[data-r10-appr]').textContent=tp('r10Appr',{w:v==='next'?tp('r10Who_sm',{ch:r10ChLbl(ch)}):t('r10Who_dir')})};
 f.addEventListener('input',()=>upd(false));f.addEventListener('change',e=>{if(e.target&&e.target.matches('[data-r10-from]')&&e.target.value){const i=f.querySelector('input[name="src"][value="channel"]');if(!i.disabled)i.checked=true}upd(false)});upd(true);
 f.onsubmit=ev=>{ev.preventDefault();const v=(f.querySelector('input[name="src"]:checked')||{}).value,from=f.elements.from.value,why=f.elements.why.value;
  const er=f.querySelector('#opsError');if(!why){if(er)er.textContent=t('r10Why')+' · '+t('required');return}
  const r=r10Ask(o,{lines:lines(),src:v,from,why,note:f.elements.note.value});if(!r.ok){if(er)er.textContent=r.error;return}
  const m=document.getElementById('modal');if(m&&m.open)m.close();toast(tp('r10Asked',{n:n(r10Qty(r.req)),s:r10SrcTxt(r.req),w:r10Who(r.req)}));render();if(document.querySelector('#cr6Drawer [data-r7p]'))r7pRefresh(o.id)};
 return f}

/* ---------------------------------------------------------------- E1 · flags · card · footer · line table */
{const B=cr7Flags;cr7Flags=function(o){const f=B.apply(this,arguments);try{if(!o||cr7Stage(o)!==1)return f;const q=r10Of(o);
  if(q)return f.filter(k=>!['short','borrow','waitStock'].includes(k)).concat('r10wait');const l=r10Last(o);if(l&&l.status==='rejected'&&!f.includes('short')&&r10Lines(o).length)f.unshift('short')}catch(e){}return f}}
{const B=cr7FlagRoles;cr7FlagRoles=function(k,o){return k==='r10wait'?['director','manager']:B.apply(this,arguments)}}
function r10FlagFix(root,o){if(!root||!o)return;const q=r10Of(o),l=r10Last(o);
 root.querySelectorAll('[data-cr7-flag="r10wait"]').forEach(b=>{if(!q||b.hasAttribute('data-r10-wait'))return;const s=document.createElement('span');s.className=b.className;s.setAttribute('data-cr7-flag','r10wait');s.setAttribute('data-r10-wait',q.id);
  s.title=tp('r10L2',{w:r10Who(q),id:q.id,t:fmtDateTime(q.at)}).replace(/^○ /,'');s.innerHTML=`⚑ ${esc(t('cr7Fl_r10wait'))} · <button type="button" class="text-link r10-reqlink" data-r10-req="${esc(q.id)}">${esc(q.id)}</button>`;
  const row=b.closest('.cr7-flagrow'),sm=row&&row.querySelector('small');if(sm)sm.remove();b.replaceWith(s)});
 if(!q&&l&&l.status==='rejected')root.querySelectorAll('[data-cr7-flag="short"]').forEach(b=>{b.title=tp('r10RejTip',{id:l.id,r:l.reason||''});b.setAttribute('data-r10-rej',l.id)})}
{const B=cr7FlagChips;cr7FlagChips=function(o){const h=B.apply(this,arguments);if(!o||!/r10wait|short/.test(h))return h;try{const tpl=document.createElement('template');tpl.innerHTML=h;r10FlagFix(tpl.content,o);const w=document.createElement('div');w.appendChild(tpl.content.cloneNode(true));return w.innerHTML}catch(e){return h}}}
{const B=r8pCard;r8pCard=function(o,now){const h=B.apply(this,arguments);try{const q=r10Of(o),tpl=document.createElement('template');tpl.innerHTML=h;const C=tpl.content;r10FlagFix(C,o);
  if(q){const l2=C.querySelector('[data-r8p-l2]');if(l2)l2.innerHTML=`<span class="r10-l2w" data-r10-l2w="${esc(q.id)}">${esc(tp('r10L2',{w:r10Who(q),id:q.id,t:fmtDateTime(q.at)}))}</span>`}
  const w=document.createElement('div');w.appendChild(C.cloneNode(true));return w.innerHTML}catch(e){console.warn('r10e card',e);return h}}}
{const B=r7pCompose;r7pCompose=function(o,h){const x=B.apply(this,arguments);if(!o||cr7Stage(o)!==1)return x;try{const tpl=document.createElement('template');tpl.innerHTML=x;r10FlagFix(tpl.content,o);const w=document.createElement('div');w.appendChild(tpl.content.cloneNode(true));return w.innerHTML}catch(e){return x}}}
{const B=r7pFoot;r7pFoot=function(o){const r=B.apply(this,arguments);try{const q=r10Of(o),f=document.querySelector('#cr6Drawer [data-r8p-foot]');if(!q||!f)return r;
  const s=f.querySelector('[data-r7p-submit]');if(s){s.disabled=true;s.title=t('r10SubWait');s.setAttribute('data-r10-dim','');s.setAttribute('aria-disabled','true')}
  const left=f.querySelector('[data-r8p-left]');if(left&&!left.querySelector('[data-r10-cx]'))left.insertAdjacentHTML('afterbegin',`<button type="button" class="r8p-warn" data-r10-cx="${esc(q.id)}" data-r8p-m="r10cx">${esc(t('r10Cx'))}</button>`);
  f.dataset.r8pDef=t('r10M_wait');const d=f.querySelector('[data-r8p-desc] span');if(d)d.textContent=t('r10M_wait');else{const row=f.querySelector('.r8p-row');if(row)row.insertAdjacentHTML('afterend',`<p class="r8p-desc" data-r8p-desc>ⓘ <span>${esc(t('r10M_wait'))}</span></p>`)}}catch(e){console.warn('r10e foot',e)}return r}}
{const B=r8pMeaning;r8pMeaning=function(o,m){return m==='r10cx'?t('r10M_cx'):B.apply(this,arguments)}}
{const B=r7pOrderTable;r7pOrderTable=function(o,opts){const h=B.apply(this,arguments);opts=opts||{};const st=opts.st||cr7Stage(o);if(!o||st!==1)return h;try{
  const tpl=document.createElement('template');tpl.innerHTML=h;const C=tpl.content,q=r10Of(o),edit=!!opts.edit,R=r7pCalc(o,opts.rows||r7pRows(o),1),oth=!r10Ch(o);let nAsk=0;
  C.querySelectorAll('tr[data-r7p-row]').forEach(tr=>{const r=R.find(x=>x.sku===tr.dataset.r7pRow),cell=tr.querySelector('td.r7p-cst');if(!r||!cell)return;const fix=cell.querySelector('.r7p-fix'),bor=cell.querySelector('[data-r7p-borrow]');
   if(q&&q.lines.some(l=>l.sku===r.sku)){if(fix)fix.remove();if(!cell.querySelector('[data-r10-wl]'))cell.insertAdjacentHTML('beforeend',`<span class="r10-wl" data-r10-wl="${esc(q.id)}">${esc(tp('r10WaitLine',{id:q.id}))}</span>`);return}
   if(bor){if(r.stock||oth||q)bor.remove();else{bor.outerHTML=`<button type="button" class="r7p-mini r10-ask" data-r10-ask="${esc(o.id)}|${esc(r.sku)}">${esc(t('r10Ask'))}</button>`;nAsk++}}
   if(r.stock&&edit&&!q&&!cell.querySelector('[data-r7p-cut]')){const nn=Math.max(0,r.tot-Math.max(r.short||0,r.stock));cell.insertAdjacentHTML('beforeend',`<span class="r7p-fix"><button type="button" class="r7p-mini" data-r7p-cut="${esc(r.sku)}|${nn}">${esc(tp('r7pCut',{n:n(nn)}))}</button></span>`)}});
  if(edit&&!q&&nAsk>=2){const tw=C.querySelector('.r7p-twrap');if(tw)tw.insertAdjacentHTML('beforebegin',`<div class="r10-askall"><button type="button" class="r10-ask" data-r10-ask="${esc(o.id)}|*">${esc(tp('r10AskAll',{n:n(nAsk)}))}</button></div>`)}
  const w=document.createElement('div');w.appendChild(C.cloneNode(true));return w.innerHTML}catch(e){console.warn('r10e table',e);return h}}}

/* ---------------------------------------------------------------- E3 · requests on the Quota page (คำขอและการโยก) */
r4BorrowPanel=function(){return''};   // the v1.11.0 loan list now sits in the table below (type ยืม Quota รอบถัดไป)
function r10Entries(){const reqs=r10R(),linked=new Set(reqs.flatMap(q=>q.br||[])),vis=p=>r4Root()||visiblePartner(partner(p));
 const E=reqs.filter(q=>vis(q.partner)).map(q=>({k:'req',id:q.id,type:q.src==='next'?'next':'order',q,order:q.orderId,ch:q.ch,lines:q.lines,from:q.from==='POOL'?t('r10Central'):q.src==='next'?tp('r10Next',{ch:r10ChLbl(q.ch)}):r10ChLbl(q.from),to:r10ChLbl(q.to),
  by:q.by,at:q.at,st:q.status,ap:q.decidedBy||'',apRole:q.status==='pending'?r10Who(q):''}));
 (typeof r4Borrows==='function'?r4Borrows():[]).filter(b=>!linked.has(b.id)&&vis(b.partner)).forEach(b=>{const ch=b.pool||b.ch;E.push({k:'br',id:b.id,type:'next',b,order:b.orderId,ch,lines:[{sku:b.sku,qty:b.qty}],from:tp('r10Next',{ch:r10ChLbl(ch)}),to:r10ChLbl(ch),
  by:b.by,at:b.at,st:b.status==='pending'?'pending':b.status==='approved'?'approved':b.status==='rejected'?'rejected':'cancelled',ap:b.decidedBy||'',apRole:b.status==='pending'?tp('r10Who_sm',{ch:r10ChLbl(ch)}):''})});
 return E.sort((a,b)=>(a.st==='pending'?0:1)-(b.st==='pending'?0:1)||(b.at||0)-(a.at||0))}
const r10Name=id=>{if(!id)return'';const k=String(id).replace(/^(role-|u-)/,''),R=typeof R5U_ROLES!=='undefined'?R5U_ROLES.find(x=>x[3].includes(k)):null;
 if(R){const c=/-(mt|tt|ecom)$/.exec(k);return(typeof r5uRName==='function'?r5uRName(R):String(R[1]))+(c&&R[3].length>1?' · '+c[1].toUpperCase():'')}
 const p=(typeof fuProfiles!=='undefined'?fuProfiles:[]).find(x=>x.id===id||x.id===k);return p?p.name:k==='root'?'Root Admin':id};
function r10EntryCan(e){return e.k==='req'?r10CanDecide(e.q):e.st==='pending'&&r4CanBorrowDecide(e.b)&&(e.b.by!==cr7Uid()||r4Root())}
function r10ReqPanel(){if(!session)return'';const F=R10.f,all=r10Entries(),E=all.filter(e=>(F.type==='all'||e.type===F.type)&&(F.st==='all'||e.st===F.st)&&(F.ch==='all'||e.ch===F.ch)&&(!F.ord||e.order));
 const m=cr7CurMonth(),got={},lent={};r10R().filter(q=>q.status==='approved'&&q.src!=='next'&&q.month===m).forEach(q=>{const x=r10Qty(q);got[q.to]=(got[q.to]||0)+x;if(q.from!=='POOL')lent[q.from]=(lent[q.from]||0)+x});
 const sum=QP_ALL.map(c=>(got[c]?`<span class="pill q8-g" data-r10-got="${esc(c)}">${esc(tp('r10Got',{ch:r10ChLbl(c),n:n(got[c])}))}</span>`:'')+(lent[c]?`<span class="pill q8-o" data-r10-lent="${esc(c)}">${esc(tp('r10Lent',{ch:r10ChLbl(c),n:n(lent[c])}))}</span>`:'')).join('');
 const sel=(k,opts)=>`<select data-r10-f="${k}" aria-label="${esc(t('r10C_'+(k==='st'?'st':k==='ch'?'ch':'type')))}">${opts.map(([v,l])=>`<option value="${esc(v)}" ${F[k]===v?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
 const bar=`<div class="r10-fbar">${sel('type',[['all',t('r10C_type')+': '+t('r10All')],['order',t('r10T_order')],['next',t('r10T_next')]])}${sel('st',[['all',t('r10C_st')+': '+t('r10All')],['pending',t('r10S_pending')],['approved',t('r10S_approved')],['rejected',t('r10S_rejected')],['cancelled',t('r10S_cancelled')]])}${sel('ch',[['all',t('r10C_ch')+': '+t('r10All')]].concat(QP_ALL.map(c=>[c,r10ChLbl(c)])))}<label class="r10-ord"><input type="checkbox" data-r10-f="ord" ${F.ord?'checked':''}> ${esc(t('r10HasOrder'))}</label></div>`;
 const row=e=>{const multi=e.lines.length>1,open=R10.exp.has(e.id),can=r10EntryCan(e),mine=e.st==='pending'&&e.k==='req'&&(e.q.by===cr7Uid()||r4Root());
  const act=can?(e.k==='req'?`<button type="button" class="primary" data-r10-dec="ok|${esc(e.id)}">${t('r10Ok')}</button><button type="button" data-r10-dec="no|${esc(e.id)}">${t('r10No')}</button>`:`<button type="button" class="primary" data-r4-br="ok|${esc(e.id)}">${t('r10Ok')}</button><button type="button" data-r4-br="no|${esc(e.id)}">${t('r10No')}</button>`):'';
  const cx=mine?`<button type="button" data-r10-cx="${esc(e.id)}">${t('r10Cx')}</button>`:'';
  return`<tr data-r10-req="${esc(e.id)}" data-r10-order="${esc(e.order||'')}" data-r10-st="${e.st}" data-r10-type="${e.type}" class="${R10.hl===e.id?'r10-hlrow':''}"><td><b>${esc(e.id)}</b></td><td>${esc(t(e.type==='order'?'r10T_order':'r10T_next'))}</td>
<td>${e.order?`<button type="button" class="linkish" data-hm-order="${esc(e.order)}" data-r10-open="${esc(e.order)}">${esc(e.order)}</button>`:'—'}</td><td>${esc(r10ChLbl(e.ch))}</td>
<td>${multi?`<button type="button" class="text-link" data-r10-rexp="${esc(e.id)}">${esc(tp('r10SkuN',{n:e.lines.length}))} ${open?'▾':'▸'}</button>`:`<b>${esc(e.lines[0].sku)}</b>`}</td><td class="num">${n(e.lines.reduce((a,l)=>a+l.qty,0))}</td>
<td data-r10-ft>${esc(e.from)} → ${esc(e.to)}</td><td>${esc(r10Name(e.by))}<small class="r10-at">${e.at?esc(fmtDateTime(e.at)):''}</small></td>
<td><span class="pill ${e.st==='approved'?'q8-g':e.st==='pending'?'q8-y':e.st==='rejected'?'q8-r':'q8-x'}" data-r10-stp="${e.st}">${esc(t('r10S_'+e.st))}</span>${e.k==='req'&&e.q.reason?`<small title="${esc(e.q.reason)}">${esc(e.q.reason)}</small>`:''}</td>
<td>${esc(e.ap?r10Name(e.ap):e.apRole||'—')}</td><td class="r10-acts">${act}${cx}</td></tr>`+(multi&&open?e.lines.map(l=>`<tr class="r10-sub" data-r10-sub="${esc(e.id)}"><td></td><td></td><td></td><td></td><td>${esc(l.sku)}<small>${esc((opsMaster(l.sku)||{}).name||'')}</small></td><td class="num">${n(l.qty)}</td><td colspan="5"></td></tr>`).join(''):'')};
 return`<section class="panel r10-reqs" data-r10-reqs><div class="panelhead"><h2>${esc(t('r10PanelH'))} <span class="pill">${n(all.filter(e=>e.st==='pending').length)} ${esc(t('r10S_pending'))}</span></h2><small class="muted">${esc(t('r10PanelSub'))}</small></div>
 <div class="panelbody">${sum?`<div class="r10-sumrow" data-r10-sum>${sum}</div>`:''}${bar}</div><div class="tablewrap"><table class="r10-rtab" data-r10-rtab><thead><tr>${['id','type','order','ch','sku','qty','ft','byat','st','ap','act'].map(k=>`<th class="${k==='qty'?'num':''}">${esc(t('r10C_'+k))}</th>`).join('')}</tr></thead>
 <tbody>${E.length?E.map(row).join(''):`<tr><td colspan="12" class="empty">${esc(t('r10NoReq'))}</td></tr>`}</tbody></table></div></section>`}
{const B=q8ReqPage;q8ReqPage=function(rows){const h=B.apply(this,arguments);return r10ReqPanel()+(R10.f.ord?`<div hidden data-r10-oldreq>${h}</div>`:h)}}

/* ---------------------------------------------------------------- E3 · the approval inbox tab "คำขอยืม Quota" */
{const B=r6iBorrows;r6iBorrows=function(){const old=B.apply(this,arguments),linked=new Set(r10R().flatMap(q=>q.br||[]));
  const mine=r10R().filter(q=>q.status==='pending'&&r10CanDecide(q)&&(r4Root()||visiblePartner(partner(q.partner)))).map(q=>({r10:q,id:q.id,orderId:q.orderId,at:q.at,qty:r10Qty(q),partner:q.partner,sku:q.lines[0].sku,ch:q.ch}));
  return mine.concat(old.filter(b=>!linked.has(b.id)))}}
function r10BA(q){const l=q.lines[0];if(!l)return'';const before=q.src==='central'?r10CenOf(l.sku):q.src==='channel'?Math.max(0,r10Free(q.from,l.sku)):null,tf=Math.max(0,r10Free(q.to,l.sku));
 return(before!=null?`${esc(q.src==='central'?t('r10Central'):r10ChLbl(q.from))} ${n(before)} → <b class="${before-l.qty<0?'r6i-neg':''}">${n(before-l.qty)}</b><br>`:'')+`${esc(r10ChLbl(q.to))} ${n(tf)} → <b>${n(tf+l.qty)}</b>`}
r6iBorrowRow=function(x){const b=x.b,o=x.o,q=b.r10,id=esc(b.id),ms=Date.now()-(b.at||Date.now()),h=Math.floor(ms/36e5),bz=r6iBiz(b.at||Date.now(),Date.now());
 const okSrc=q?r10Check(q.src,q.from,q.lines,q.ch).ok:true,ch=q?q.ch:(b.pool||b.ch),from=q?(q.src==='central'?t('r10Central'):q.src==='channel'?r10ChLbl(q.from):tp('r10Next',{ch:r10ChLbl(ch)})):tp('r10Next',{ch:r10ChLbl(ch)});
 let ba='';if(q)ba=r10BA(q);else{try{const nq=r4NextQuota(b.partner,b.sku);ba=`${esc(nq.month)} ${n(nq.base-nq.loans)} → <b>${n(nq.base-nq.loans-b.qty)}</b>`}catch(e){ba='—'}}
 const skus=q?q.lines.map(l=>`<b>${esc(l.sku)}</b> <small>${n(l.qty)}</small>`).join('<br>'):`<b>${esc(b.sku)}</b>`;
 const ok=q?`data-r10-dec="ok|${id}"`:`data-r4-br="ok|${id}"`,no=q?`data-r10-dec="no|${id}"`:`data-r4-br="no|${id}"`;
 return`<tr data-r6i-brow="${id}" data-r6i-border="${esc(b.orderId)}" data-r10-qrow="${id}" data-r10-src="${q?q.src:'next'}"><td class="r6i-c1"><input type="checkbox" data-r10-bsel="${id}" ${okSrc?'':`disabled title="${esc(t('r10BulkTip'))}"`} aria-label="${id}"></td><td>${id}</td>
<td><button type="button" class="linkish" data-hm-order="${esc(b.orderId)}">${esc(b.orderId)}</button>${o?`<small>${esc(o.customer||'')}</small>`:''}</td><td>${esc(r10ChLbl(ch))}</td><td>${skus}</td><td class="num">${n(b.qty)}</td>
<td data-r10-ft>${esc(from)} → ${esc(r10ChLbl(ch))}</td><td class="num r10-ba">${ba}</td><td>${esc(r10Name(b.by))}<small>${b.at?esc(fmtDateTime(b.at)):''}</small></td><td><span class="${bz>=1?'r6i-late':''}">${h<24?tp('r6iHrs',{n:Math.max(0,h)}):tp('r6iBiz',{n:bz})}</span></td>
<td class="r6i-act"><button type="button" class="primary r6i-go" ${ok} ${okSrc?'':`disabled title="${esc(t('r10BulkTip'))}"`}>${t('r6iBrOk')}</button><details class="r6i-more"><summary aria-label="${esc(t('r6iMore'))}">⋯</summary><div class="r6i-menu"><button type="button" ${no}>${t('r6iBrNo')}</button><button type="button" data-hm-order="${esc(b.orderId)}">${t('r6iOpen')}</button></div></details></td></tr>`};
function r10QueueHead(){if(typeof view==='undefined'||view!=='reviewQueue')return;const tb=document.querySelector('#page table[data-r6i-table="borrow"]');if(!tb||tb.hasAttribute('data-r10-head'))return;tb.setAttribute('data-r10-head','');
 const hr=tb.querySelector('thead tr');if(hr)hr.innerHTML=`<th class="r6i-c1"><input type="checkbox" data-r10-ball aria-label="${esc(t('r10C_id'))}"></th>`+['id','order','ch','sku','qty','ft','ba','by','wait'].map(k=>`<th class="${['qty','ba'].includes(k)?'num':''}">${esc(t('r10C_'+k))}</th>`).join('')+'<th></th>';
 const n0=tb.querySelectorAll('[data-r10-bsel]:not(:disabled)').length;tb.closest('.r4s-scroll,.tablewrap')?.insertAdjacentHTML('beforebegin',`<div class="r10-bulkbar" data-r10-bulkbar><button type="button" class="primary" data-r10-bulk disabled>${esc(tp('r10Bulk',{n:0}))}</button><small class="muted">${esc(t('r10BulkTip'))} · ${n(n0)}</small></div>`)}

/* ---------------------------------------------------------------- notifications (inbox) */
if(typeof cr6Inbox==='function'){const B=cr6Inbox;cr6Inbox=function(){const out=B.apply(this,arguments);try{if(!session)return out;const me=cr7Uid(),now=Date.now();
  r10R().forEach(q=>{if(q.status==='pending'&&r10CanDecide(q))out.push({kind:'r10req',id:q.id,page:'reviewQueue',sub:`${q.id} · ${q.orderId} · ${n(r10Qty(q))} · ${r10SrcTxt(q)}`});
   if(q.status==='approved'&&q.src==='channel'&&now-(q.decidedAt||0)<7*864e5&&typeof r4bSmCan==='function'&&session.role==='manager'&&r4bSmCan(q.from))out.push({kind:'r10lend',id:q.id,page:'allocation',sub:`${q.id} · ${r10ChLbl(q.from)} → ${r10ChLbl(q.to)} · ${n(r10Qty(q))}`});
   if(q.by===me&&['approved','rejected'].includes(q.status)&&now-(q.decidedAt||0)<3*864e5)out.push({kind:'r10done',id:q.id,page:'orders',sub:`${q.id} · ${q.orderId} · ${t('r10S_'+q.status)}`})})}catch(e){}return out}}

/* ---------------------------------------------------------------- clicks · changes */
window.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-r10-req]:not(tr),[data-r10-ask],[data-r10-cx],[data-r10-dec],[data-r10-rexp],[data-r10-bulk]');if(!el)return;
 const d=el.dataset;e.preventDefault();e.stopPropagation();
 if(d.r10Ask){const[id,sku]=d.r10Ask.split('|');r10Dlg(cr7OrderById(id),sku);return}
 if(d.r10Req){R10.hl=d.r10Req;R10.f={type:'all',st:'all',ch:'all',ord:false};if(typeof cr6DwClose==='function')cr6DwClose();Q8.tab='req';Q8.pg=null;navigate('allocation');render();setTimeout(()=>{const r=document.querySelector(`tr[data-r10-req="${CSS.escape(d.r10Req)}"]`);if(r)r.scrollIntoView({block:'center'})},50);return}
 if(d.r10Cx){const q=r10R().find(x=>x.id===d.r10Cx),r=r10Cancel(d.r10Cx);toast(r.ok?tp('r10Cxd',{id:d.r10Cx}):r.error);render();if(q&&document.querySelector('#cr6Drawer [data-r7p]'))r7pRefresh(q.orderId);return}
 if(d.r10Rexp){R10.exp.has(d.r10Rexp)?R10.exp.delete(d.r10Rexp):R10.exp.add(d.r10Rexp);render();return}
 if(d.r10Dec){const[a,id]=d.r10Dec.split('|');if(a==='ok'){const r=r10Decide(id,true);toast(r.ok?tp('r10Done',{a:t('r10S_approved'),id}):r.error);render();return}
  const f=opsModal(esc(t('r10No')+' · '+id),`<label class="full">${t('reason')}<input name="reason" required maxlength="200"></label>`,t('reject'),'r10-no');if(!f)return;
  f.onsubmit=ev=>{ev.preventDefault();const r=r10Decide(id,false,f.elements.reason.value);if(!r.ok){const er=f.querySelector('#opsError');if(er)er.textContent=r.error;return}const m=document.getElementById('modal');if(m&&m.open)m.close();toast(tp('r10Done',{a:t('r10S_rejected'),id}));render()};return}
 if(d.r10Bulk!=null){const ids=[...document.querySelectorAll('[data-r10-bsel]:checked')].map(i=>i.dataset.r10Bsel);let ok=0,bad=[];
  ids.forEach(id=>{const r=/^REQ-/.test(id)?r10Decide(id,true):r4BorrowDecide(id,true);if(r&&r.ok)ok++;else bad.push(id+': '+((r&&r.error)||''))});toast(tp('r10Done',{a:t('r10S_approved'),id:n(ok)})+(bad.length?' · '+bad[0]:''));render()}},true);
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.dataset)return;
 if(el.dataset.r10F){const k=el.dataset.r10F;R10.f[k]=k==='ord'?el.checked:el.value;render();return}
 if(el.matches&&el.matches('[data-r10-bsel],[data-r10-ball]')){if(el.dataset.r10Ball!=null)document.querySelectorAll('[data-r10-bsel]:not(:disabled)').forEach(i=>{i.checked=el.checked});
  const k=document.querySelectorAll('[data-r10-bsel]:checked').length,b=document.querySelector('[data-r10-bulk]');if(b){b.disabled=!k;b.textContent=tp('r10Bulk',{n:n(k)})}}});

/* ---------------------------------------------------------------- after every draw */
let r10EQ=false;const r10EQueue=()=>{if(r10EQ)return;r10EQ=true;setTimeout(()=>{r10EQ=false;try{r10QueueHead()}catch(e){console.warn('r10e',e)}},0)};
{const B=render;render=function(){const r=B.apply(this,arguments);r10EQueue();return r}}
try{new MutationObserver(r10EQueue).observe(document.getElementById('page')||document.body,{childList:true,subtree:true})}catch(e){}

/* ---------------------------------------------------------------- E4 · seed (and the Online reasons of part A) — every stage keeps 10 */
(function(){if(typeof R7P_PLAN==='undefined')return;const P=R7P_PLAN,at=(st,slot,f)=>P.findIndex(e=>e[0]===st&&e[1]===slot&&f(e[2]));let i;
 i=at(1,'mto',f=>f.po&&f.due===0&&!f.gift);if(i>=0)P[i]=[1,'mto',{po:1,short:1,r10ask:'central',due:0}];
 i=at(1,'mto',f=>f.short&&!f.r10ask);if(i>=0)P[i]=[1,'mto',Object.assign({},P[i][2],{r10sku:'61002'})];
 i=at(1,'tt',f=>f.due===2&&!f.gift);if(i>=0)P[i]=[1,'tt',{short:1,r10rej:1,due:2}];
 i=at(1,'mtc',f=>f.due===6&&!f.stock);if(i>=0)P[i]=[1,'on',{r10x:'short'}];
 i=at(2,'mto',f=>f.case2);if(i>=0)P[i]=[2,'on',{r10x:'price'}];
 i=at(2,'mtc',f=>f.due===1&&!f.gift);if(i>=0)P[i]=[2,'on',{r10x:'sku'}];
 i=at(2,'mto',f=>f.due===-1&&!f.back);if(i>=0)P[i]=[2,'mto',{r10b:'TT',due:-1}]})();
const r10Atp=s=>{try{return typeof cr7Atp==='function'?cr7Atp(s):1e9}catch(e){return 0}};
function r10Redraft(o){const dn=cr7DraftNew(o);if(o.dueDate)dn.dueDate=o.dueDate;cr7DraftSave(o,dn)}
{const B=r7pMake;r7pMake=function(slot,f,k){const o=B.apply(this,arguments);if(!o||!f)return o;try{const l=getOrderLines(o)[0];
  if(f.r10sku&&l){const s=f.r10sku,fr=r7pPool(o.partner,s);if(fr>0&&r10Atp(s)>=fr+6+5){l.sku=s;l.qty=fr+6;l.price=r7pListPrice({partner:o.partner},s);o.qty=l.qty;r10Redraft(o)}}
  if(f.r10b&&l){const pick=smpSkus(o.partner,1).map(s=>({s,fr:r7pPool(o.partner,s),tt:Math.max(0,r10Free(f.r10b,s))})).filter(x=>x.fr>=0&&x.tt>=5&&r10Atp(x.s)>=x.fr+10).sort((a,b)=>a.fr-b.fr)[0];
   if(pick){l.sku=pick.s;l.qty=pick.fr+3;l.price=r7pListPrice({partner:o.partner},pick.s);o.qty=l.qty;r10Redraft(o)}}
  if(f.r10x==='price'&&l)o.r10plat={price:{[l.sku]:Math.round((+l.price||0)*1.1+10)}};
  if(f.r10x==='sku'&&l){o.r10plat={miss:[l.sku],names:{[l.sku]:(opsMaster(l.sku)||{}).name+' (ชื่อบน Platform ไม่ตรง)'}};const pr=+l.price||1,want=Math.ceil(20500/pr),fr=r7pPool(o.partner,l.sku);
   if(want<=fr&&r10Atp(l.sku)>=want+10){l.qty=want;o.qty=want;r10Redraft(o)}}
  if(f.r10sku)o.r10sku=f.r10sku;
  if(f.r10x==='short'&&l){const fr=r7pPool(o.partner,l.sku);if(r10Atp(l.sku)>=fr+10){l.qty=Math.max(1,fr+4);o.qty=l.qty;r10Redraft(o)}}}catch(e){console.warn('r10 make',e)}return o}}
{const B=r7pDrive;r7pDrive=function(o,st,f){f=f||{};
  if(f.r10b&&st===2){try{if(!o.draft)cr7DraftSave(o,cr7DraftNew(o));cr7SubmitDomain(o);if(cr7Stage(o)===1){const ls=r10Lines(o);if(ls.length){const r=r10Ask(o,{lines:ls.map(l=>Object.assign({},l,{qty:l.short})),src:'channel',from:f.r10b,why:t('r10W_more'),note:'UAT seed'});
     if(r.ok){r10R().find(x=>x.id===r.req.id).by='sales-mt';dmoAs('director',()=>r10Decide(r.req.id,true))}}}}catch(e){console.warn('r10 seed b',e)}}
  const r=B.apply(this,arguments);
  try{if(st===1&&(f.r10ask||f.r10rej)){const ls=r10Lines(o);if(ls.length){const q=r10Ask(o,{lines:ls.map(l=>Object.assign({},l,{qty:l.short})),src:'central',why:f.r10rej?t('r10W_promo'):t('r10W_big'),note:'UAT seed'});
     if(q.ok&&f.r10rej){q.req.by='sales-tt';dmoAs('director',()=>r10Decide(q.req.id,false,L('ส่วนกลางกันไว้ให้แคมเปญ 12.12 (UAT)','Central is kept for the 12.12 campaign (UAT)')))}}}
   if(st===1&&f.r10x==='short'){cr7SubmitDomain(o);if(cr7Stage(o)===1&&!o.cr7Exception)o.cr7Exception={reasons:['short'],at:Date.now()}}}catch(e){console.warn('r10 seed',e)}
  return r}}
/* after the seed: the 61002 order is short by exactly 6 (its free Quota moves while the other seed orders lock) */
{const B=r7pSeed;r7pSeed=function(){const r=B.apply(this,arguments);try{const keep=session;session={role:'admin',userId:'admin',started:Date.now(),root:true};try{(db.orders||[]).filter(o=>o.r10sku&&o.sample&&cr7Stage(o)===1&&!r10Of(o)).forEach(o=>{const l=getOrderLines(o).find(x=>x.sku===o.r10sku);if(!l)return;
   const fr=r7pPool(o.partner,l.sku);if(!(fr>0))return;l.qty=fr+6;o.qty=getOrderLines(o).reduce((a,x)=>a+(+x.qty||0),0);r10Redraft(o);cr7SubmitDomain(o)})}finally{session=keep}}catch(e){console.warn('r10 seed fix',e)}return r}}
