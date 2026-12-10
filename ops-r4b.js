/* ops-r4b.js — v1.11.1 · CR R4 decisions, part B (rules) — loaded after ops-r4ui.js
   B1 · a Tester line takes the CHANNEL quota (same pool as the sale lines) · ของแถม / ตัวอย่าง take the non-sale quota "ของแถม" · KOL รีวิว takes "KOL"
        (non-sale quota types left: KOL · Affiliate · ของแถม — Tester MT / TT are gone; their quota moved into the MT / TT pools, B8)
   B2 · quota = channel × SKU × round only: loans and carried-over free quota sit on the pool (not on an account) · the Excel template is per channel
   B3 · MT consignment Case 1 = one step: Approve 1 "ตรวจแล้ว · สร้าง SO" makes the consignment SO at once → Stage 4 (no Stage 3, no Approve 2)
   B4 · a quota loan has no limit — the approver sees next round · loans pending · what is left after the loan (below 0 = red, not blocked)
   B5 · lock age = a setting in business days · empty (the default) = no expiry · only orders submitted after a change use it · history kept
   B6 · monthly round (R4 page 5): 20 system draft → 21–22 Planner → 23 Sales Manager confirms each channel → 24–25 Sales Director (only once every
        channel is confirmed) → 1st new round · days are settings · not approved by the 1st → the system proposal (capped at last round) + Director told
   B7 · close of a round: free → carried to the same channel next round ("ว่างยกมา") · locked goes on with its orders · used = Actual · loans come off ·
        demo button "จำลองปิดรอบ"
   B8 · migration (once): Tester MT / TT quota rows → MT / TT pool · lock times cleared (setting empty) · loans → their pool */
Object.assign(dict.th,{
 cr7Ns_gift:'ของแถม',r4bNoTesterQ:'Tester ใช้ Quota ช่องทาง (MT / TT) แล้ว — ตั้ง Quota ไม่ขายได้เฉพาะ KOL · Affiliate · ของแถม',r4bEvOneStep:'ฝากขาย Case 1 ขั้นเดียว · ระบบสร้าง SO',
 r4bA1So:'ตรวจแล้ว · สร้าง SO',r4bProxySo:'Submit + ตรวจแทน · สร้าง SO',r4bNoLock:'ไม่หมดอายุ',r4bLockOff:'ยังไม่ได้ตั้งอายุการล็อก (ว่าง = ไม่หมดอายุ)',
 r4bSm:'Sales Manager ยืนยันช่องทาง',r4bSmOk:'ยืนยันช่องทาง {c}',r4bSmDone:'ยืนยันแล้ว',r4bSmWait:'รอยืนยัน',r4bSmNote:'ขอเพิ่ม / ลด (ถ้ามี)',r4bSmAsk:'ขอเพิ่ม / ลดรายบรรทัด (เว้นว่างได้) — เช่น SKU 71004 +20',
 r4bWaitSm:'รอ Sales Manager ยืนยัน: {c}',r4bDirWait:'อนุมัติทั้งชุด (รอ SM: {c})',r4bSmTip:'Sales Manager ทุกช่องทางต้องยืนยันก่อน Sales Director อนุมัติ · ไม่มี "ไม่ตอบ = ยอมรับ" · เตือนทุกวัน',
 r4bClose:'⏱ จำลองปิดรอบ (Demo)',r4bClosed:'ปิดรอบ {m} แล้ว · ว่างยกไปช่องทางเดิม {q} ชิ้น',r4bCarry:'ว่างยกมา',r4bCarryT:'รอบใหม่ {m} — ว่างยกมาจากรอบ {p}',r4bLockCarry:'ล็อกยกไปตามออเดอร์',r4bLoanOff:'ยืมค้าง (หักรอบใหม่)',
 r4bUsedAct:'ใช้แล้ว = Actual',r4bTemp:'ใช้ข้อเสนอระบบชั่วคราว (ไม่เกินรอบก่อน) — รออนุมัติ',r4bTempMsg:'รอบ {m} ยังไม่อนุมัติ — ใช้ข้อเสนอระบบชั่วคราวแล้ว',r4bDays:'ปฏิทินรอบรายเดือน',
 r4bD_draft:'ระบบสร้างร่าง (วันที่)',r4bD_plan:'Planner ตรวจ (วันที่)',r4bD_sm:'Sales Manager ยืนยัน (วันที่)',r4bD_dir:'Sales Director อนุมัติ (วันที่)',r4bStep_draft:'ระบบร่าง',r4bStep_plan:'Planner ตรวจ → ส่งยืนยัน',r4bStep_sm:'Sales Manager ยืนยัน',r4bStep_dir:'Sales Director อนุมัติ',r4bStep_open:'เปิดรอบใหม่ = ว่าง',
 r4bEom:'สิ้นเดือน',r4bDay1:'วันที่ 1',r4bPropose:'ร่างจากข้อเสนอระบบ',r4bProposeNote:'ข้อเสนอ = min(ความต้องการ, ส่วนแบ่งของรองรับ) − ยืมค้าง − ว่างยกมา (คาด)',r4bInSm:'ยืนยันรอบ Quota',r4bInTemp:'รอบ Quota ใช้ข้อเสนอชั่วคราว',
 r4bNext:'รอบถัดไป',r4bPend:'ยืมค้างรวม',r4bAfter:'หลังยืมเหลือ',r4bLockAudit:'ค่า R4: อายุล็อก / รอบเดือน',r4bXlsCh:'Template ระดับช่องทาง (ไม่มี Account)',r4bXlsCur:'เดือนนี้ใช้ชุดจัดสรร (โยกระหว่างช่องทาง) — Import แก้ได้เฉพาะร่างรอบหน้า',
 r4bUseRO:'ยอดใช้ราย Account (อ่านอย่างเดียว)'});
Object.assign(dict.en,{
 cr7Ns_gift:'Free gift',r4bNoTesterQ:'Testers use the channel quota (MT / TT) now — non-sale quota is KOL · Affiliate · free gift only',r4bEvOneStep:'Consignment Case 1 in one step · SO made by the system',
 r4bA1So:'Reviewed · make SO',r4bProxySo:'Submit + review · make SO',r4bNoLock:'No expiry',r4bLockOff:'Lock age not set (empty = no expiry)',
 r4bSm:'Sales Manager confirms the channel',r4bSmOk:'Confirm {c}',r4bSmDone:'Confirmed',r4bSmWait:'Waiting',r4bSmNote:'More / less (if any)',r4bSmAsk:'Ask for more / less per line (may be empty) — e.g. SKU 71004 +20',
 r4bWaitSm:'Waiting for the Sales Managers: {c}',r4bDirWait:'Approve the set (waiting for SM: {c})',r4bSmTip:'Every channel\'s Sales Manager confirms before the Sales Director approves · no "no answer = yes" · reminded daily',
 r4bClose:'⏱ Simulate round close (Demo)',r4bClosed:'Round {m} closed · {q} free carried to the same channels',r4bCarry:'Carried over',r4bCarryT:'New round {m} — free quota carried from {p}',r4bLockCarry:'Locked goes on with its orders',r4bLoanOff:'Loans (off the new round)',
 r4bUsedAct:'Used = Actual',r4bTemp:'System proposal in use for now (not above last round) — waiting for approval',r4bTempMsg:'Round {m} not approved — the system proposal is in use for now',r4bDays:'Monthly round calendar',
 r4bD_draft:'System draft (day)',r4bD_plan:'Planner review (days)',r4bD_sm:'Sales Manager confirms (day)',r4bD_dir:'Sales Director approves (days)',r4bStep_draft:'System drafts',r4bStep_plan:'Planner reviews → sends',r4bStep_sm:'Sales Managers confirm',r4bStep_dir:'Sales Director approves',r4bStep_open:'New round opens = free',
 r4bEom:'month end',r4bDay1:'the 1st',r4bPropose:'Draft from the system proposal',r4bProposeNote:'Proposal = min(demand, share of what we can supply) − loans − expected carry-over',r4bInSm:'Confirm the quota round',r4bInTemp:'Quota round on the temporary proposal',
 r4bNext:'Next round',r4bPend:'Loans pending',r4bAfter:'Left after the loan',r4bLockAudit:'R4 settings: lock age / monthly round',r4bXlsCh:'Channel-level template (no accounts)',r4bXlsCur:'This month: use an allocation set (moves between channels) — Import edits next round\'s draft only',
 r4bUseRO:'Use by account (read only)'});

/* ---------------------------------------------------------------- B5 · lock age = setting (empty = no expiry) · B4 · no loan limit · B6 · round days */
const R4B_CY={draft:20,planFrom:21,planTo:22,sm:23,dirFrom:24,dirTo:25};
r4Set=function(){db.r4Settings||={};const s=db.r4Settings;if(!s.r4b){s.lockDays=null;delete s.borrowPct;s.r4b=true}   // B8: the lock age starts empty · the loan cap is gone
 if(!(s.lockDays>=1))s.lockDays=null;if(s.proxyMT==null)s.proxyMT=true;s.cycle=Object.assign({},R4B_CY,s.cycle||{});return s};
const r4bAddBizB=r4AddBiz;r4AddBiz=function(t,days){return days>=1?r4bAddBizB(t,days):null};   // no age → no expiry time
const r4bSimB=r4SimExpire;r4SimExpire=function(o){if(!r4Set().lockDays)return{ok:false,error:'r4bLockOff'};return r4bSimB.apply(this,arguments)};

/* ---------------------------------------------------------------- B1 · which pool a line takes */
const R4B_NSQ=['kol','affiliate','gift'];
function r4bQType(ft){return ft==='kol'?'kol':ft==='gift'||ft==='sample'?'gift':null}   // null = the channel pool (sale · Tester)
qpNsCh=function(h){return R4B_NSQ.includes(h.nonsaleType)?QP_MKT:qpCh(h.partner)};
QP_NS.MT=[];QP_NS.TT=[];QP_NS[QP_MKT]=R4B_NSQ.slice();
/* holds: a Tester line stays in the channel pool · ของแถม / ตัวอย่าง → "gift" · KOL รีวิว → "kol" */
const r4bHoldB=cr7Hold;cr7Hold=function(o,why){const made=r4bHoldB.apply(this,arguments)||[];if(o&&cr7Kind(o)!=='nonsale')made.forEach(h=>{const q=h.kind==='nonsale'?r4bQType(h.freeType):null;if(q)h.nonsaleType=q});
 if(o&&o.r4&&!o.r4.lockExp){made.forEach(h=>{h.expiresAt=null})}return made};
/* the Submit check: sale + Tester lines against the channel pool (ops-pool.js) · ของแถม / ตัวอย่าง / KOL lines against the non-sale pool, after them */
const r4bCheckB=cr7CheckRows;cr7CheckRows=function(o,lines){if(!o||cr7Kind(o)==='nonsale'||!qpChOf(o))return r4bCheckB(o,lines);
 const ft=l=>(l.lineType||'sale')==='sale'?'sale':r4FreeType(o,l),ch=[],ns=[];(lines||[]).forEach(l=>(r4bQType(ft(l))?ns:ch).push(l));if(!ns.length)return r4bCheckB(o,lines);
 const rows=ch.length?r4bCheckB(o,ch):[],atp={};rows.forEach(r=>{if(atp[r.sku]==null)atp[r.sku]=r.atp;atp[r.sku]=Math.max(0,atp[r.sku]-r.avail)});
 const g={};ns.forEach(l=>{const k=l.sku;g[k]=g[k]||{sku:l.sku,lineType:'tester',ft:ft(l),need:0};g[k].need+=+l.qty||0});
 return rows.concat(Object.values(g).map(r=>{const m=opsMaster(r.sku),active=!m||m.active!==false,own=o.id?cr7OrderHolds(o.id,true).filter(h=>h.sku===r.sku&&R4B_NSQ.includes(h.nonsaleType)).reduce((s,h)=>s+h.qty,0):0;
  const q=Math.max(0,qpState(QP_MKT,r.sku).free+own),a=atp[r.sku]!=null?atp[r.sku]:cr7Atp(r.sku,o.id),avail=active?Math.max(0,Math.min(q,a,r.need)):0;
  return Object.assign({},r,{quota:q,atp:a,avail,active,pool:QP_MKT,res:!active?'fail':avail>=r.need?'pass':avail>0?'partial':'fail'})}))};
/* non-sale quota rows: KOL · Affiliate · ของแถม (Tester rows are refused) */
const r4bNsSetB=cr7NsQuotaSet;cr7NsQuotaSet=function(type,sku,qty,note){if(type==='testerMT'||type==='testerTT')return{ok:false,error:'r4bNoTesterQ'};
 if(type!=='gift')return r4bNsSetB.apply(this,arguments);CR7_NS_TYPES.push('gift');try{return r4bNsSetB.apply(this,arguments)}finally{CR7_NS_TYPES.pop()}};
if(typeof cr7NsQuotaModal==='function'){const r4bNsModalB=cr7NsQuotaModal;cr7NsQuotaModal=function(){const r=r4bNsModalB.apply(this,arguments);const s=document.querySelector('#cr7NsQForm select[name="type"]');
 if(s)s.innerHTML=R4B_NSQ.filter(k=>k!=='affiliate'||cr7NsCanSet()).map(k=>`<option value="${k}">${t('cr7Ns_'+k)}</option>`).join('');return r}}
/* the line type is kept per line (one SKU may have a Tester line and a ของแถม line) */
const r4bNewB=cr7NewOrder;cr7NewOrder=function(pid,lines,extra){const o=r4bNewB.apply(this,arguments);if(o&&Array.isArray(lines))(o.lines||[]).forEach((l,i)=>{const s=lines[i];if(s&&s.sku===l.sku&&s.freeType&&(s.lineType||'sale')!=='sale')l.freeType=s.freeType});return o};

/* each line keeps its own type through Draft / Submit (the Draft line has it): a Tester line and a ของแถม line of one SKU take different pools */
const r4bLinesB=getOrderLines;getOrderLines=function(o){const L=r4bLinesB.apply(this,arguments);const D=o&&o.draft&&o.draft.lines;if(D&&L&&L.length===D.length)L.forEach((l,i)=>{const d=D[i];if(!l.freeType&&d&&d.freeType&&d.sku===l.sku&&(l.lineType||'sale')==='tester'&&(d.lineType||'sale')==='tester')l.freeType=d.freeType});return L};

/* ---------------------------------------------------------------- B3 · MT consignment Case 1: Approve 1 makes the SO */
function r4bOneStep(o){return!!o&&cr7Kind(o)==='mt-consign'&&r4Case(o)===1}
const r4bA1B=r4A1;r4A1=function(o,opt){const one=r4bOneStep(o);const r=r4bA1B.apply(this,arguments);if(!r||!r.ok||!one)return r;
 const x=r4Issue(o,(o.draft&&o.draft.docType)||r4DocType(o)||'SO-consign');if(x&&x.ok){o.r4=Object.assign({},o.r4,{a2:{by:'system',role:'system',at:Date.now(),oneStep:true}});orderEvent(o,'r4bEvOneStep',x.no);persist();return Object.assign(r,{so:x.no,stage:cr7Stage(o)})}
 return Object.assign(r,{stuck:true,error2:x&&x.error,stage:cr7Stage(o)})};
const r4bA2WhoB=r4A2Who;r4A2Who=function(o){return r4bOneStep(o)&&!(o.draft&&o.draft.a1&&o.draft.a1.at<(db.r4bAt||0))?'none':r4bA2WhoB(o)};   // older ones at Stage 3: Account finishes them as before (B8)
dict.th.r4Who_none='—';dict.en.r4Who_none='—';
const r4bCanA2B=r4CanA2;r4CanA2=function(o){if(r4A2Who(o)==='none')return!!o&&!orderDoc(o)&&cr7Jobs(o).some(j=>j.status==='stuck')&&(r4CanA1(o)||(session&&session.role==='finance'));return r4bCanA2B(o)};

/* ---------------------------------------------------------------- B2 · B4 · loans + carry-over sit on the pool · no limit */
function r4bPoolOf(b){return b.pool||(b.partner?qpCh(b.partner):null)}
const r4bLoanAdjB=r4LoanAdj;r4LoanAdj=function(pid,sku,month){return qpCh(pid)?0:r4bLoanAdjB(pid,sku,month)};   // a pooled account: the loan is on the pool (below) · Direct keeps its own
function r4bCarries(){db.r4Carry||=[];return db.r4Carry}
function r4bCarryOf(ch,sku,m){let s=0;for(const c of r4bCarries())if(c.ch===ch&&c.sku===sku&&c.month===m)s+=c.qty;return s}
const r4bQpB=qpState;qpState=function(ch,sku,parts){const r=r4bQpB.apply(this,arguments);if(!QP_ALL.includes(ch)||(typeof cr4Viewing==='function'&&cr4Viewing()))return r;const m=cr7HoldMonth();let loan=0;
 for(const b of r4Borrows()){if(b.status!=='approved'||b.sku!==sku||r4bPoolOf(b)!==ch)continue;if(b.month===m)loan+=b.qty;if(b.next===m)loan-=b.qty}
 const carry=r4bCarryOf(ch,sku,m),add=loan+carry;if(add){r.approved+=add;r.free+=add}r.loan=loan;r.carry=carry;return r};
/** next round of a pool: next month's quota of the pool (or this round when not set yet) · loans taken from it · pending */
function r4bNextQ(ch,sku){const nx=r4NextMonth(cr7HoldMonth());let set=0;
 if(ch===QP_MKT)set=cr7NsQuota().filter(q=>R4B_NSQ.includes(q.type)&&q.sku===sku&&q.month===nx&&q.status==='approved').reduce((s,q)=>s+q.qty,0);
 else set=(db.allocations||[]).filter(a=>a.sku===sku&&a.status==='approved'&&a.month===nx&&qpCh(a.partner)===ch).reduce((s,a)=>s+a.qty,0);
 const base=set>0?set:Math.max(0,r4bQpB(ch,sku).approved),L=r4Borrows().filter(b=>b.sku===sku&&r4bPoolOf(b)===ch&&b.next===nx),loans=L.filter(b=>['approved','pending'].includes(b.status)).reduce((s,b)=>s+b.qty,0);
 return{month:nx,set:set>0,base,loans,pending:L.filter(b=>b.status==='pending').reduce((s,b)=>s+b.qty,0),after:base-loans}}
r4NextQuota=function(pid,sku){const ch=qpCh(pid);if(!ch)return Object.assign({pending:0},{month:r4NextMonth(cr7HoldMonth()),set:false,base:quotaFor(pid,sku),loans:0});return r4bNextQ(ch,sku)};
r4BorrowAsk=function(o){if(!o||cr7Stage(o)!==1||!o.submit||o.submit.result==='pass')return{ok:false,error:'required'};if(!cr7CanDraft(o))return{ok:false,error:'denied'};
 const rows=r4BorrowRows(o).filter(r=>r.short>0);if(!rows.length)return{ok:false,error:'r4BorrowNone'};if(rows.some(r=>!r.stockOk))return{ok:false,error:'r4BorrowNoStock'};
 r4Borrows().filter(b=>b.orderId===o.id&&b.status==='pending').forEach(b=>{b.status='replaced'});
 const src=(o.submit.rows||[]),ch=r4ChOf(o),cur=cr7HoldMonth(),made=rows.map(r=>{const sr=src.find(x=>x.sku===r.sku&&x.lineType===r.lineType&&x.res!=='pass')||{},pool=sr.pool||qpChOf(o)||null,kol=sr.ft==='kol';
  db.r4BorrowSeq=(db.r4BorrowSeq||0)+1;const b={id:'BR-'+String(db.r4BorrowSeq).padStart(4,'0'),orderId:o.id,partner:o.partner,ch,pool,sku:r.sku,qty:r.short,month:cur,next:r4NextMonth(cur),status:'pending',by:cr7Uid(),role:session.role,at:Date.now(),approver:ch==='Marcom'||kol?'lead':'mgr'};r4Borrows().push(b);return b});
 o.r4=Object.assign({},o.r4,{borrowWait:made.map(b=>b.id)});orderEvent(o,'r4EvBorrowReq',made.map(b=>`${b.sku} ${b.qty}`).join(', '));persist();return{ok:true,borrows:made}};

/* ---------------------------------------------------------------- B6 · monthly round: Sales Manager confirms every channel before the Director · system proposal */
const R4B_SMCH=['MT','TT','ECOM'];
function r4bCyChs(c){const s=new Set();(c&&c.rows||[]).forEach(r=>{const ch=qpCh(r.partner);if(R4B_SMCH.includes(ch)&&r.qty>0)s.add(ch)});return R4B_SMCH.filter(x=>s.has(x))}
function r4bSmMissing(c){if(!c)return[];const ok=c.r4sm||{};return r4bCyChs(c).filter(ch=>!ok[ch])}
function r4bSmCan(ch){if(!session)return false;if(r4Root())return true;const g=r4Grp();return session.role==='manager'&&(g===ch||(ch==='ECOM'&&g==='Ecom'))}
function r4bSmConfirm(id,ch,note){const c=cr7Cycles().find(x=>x.id===id);if(!c||c.status!=='review')return{ok:false,error:'required'};if(!r4bCyChs(c).includes(ch))return{ok:false,error:'required'};if(!r4bSmCan(ch))return{ok:false,error:'denied'};
 c.r4sm=Object.assign({},c.r4sm,{[ch]:{by:cr7Uid(),role:session.role,at:Date.now(),note:String(note||'').trim().slice(0,200)}});c.events.push({at:Date.now(),to:'sm',by:session.role,note:ch+(note?' · '+String(note).slice(0,80):'')});
 opsAudit('cr7QmAudit','cycle '+c.month+' · SM '+ch,[],null,{note:c.r4sm[ch].note});persist();return{ok:true,missing:r4bSmMissing(c)}}
const r4bCyCanB=cr7CyCanApprove;cr7CyCanApprove=function(c){return r4bCyCanB(c)&&!r4bSmMissing(c).length};
const r4bCyOkB=cr7CyApprove;cr7CyApprove=function(id){const c=cr7Cycles().find(x=>x.id===id),miss=r4bSmMissing(c);if(c&&c.status==='review'&&miss.length)return{ok:false,error:'r4bWaitSm',msg:tp('r4bWaitSm',{c:miss.join(', ')}),missing:miss};return r4bCyOkB.apply(this,arguments)};
/** the system draft of next round: per channel × SKU = min(demand, share of supply) − loans of that round − expected carry-over (free now) · on the pool account */
function r4bPoolPid(ch){return qpPartners(ch)[0]||null}
function r4bPropose(month){const cur=cr7HoldMonth(),skus=new Set(),rows=[];(db.allocations||[]).forEach(a=>{if(a.status==='approved'&&(a.month||cur)===cur)skus.add(a.sku)});
 skus.forEach(sku=>{const dem={};let tot=0;R4B_SMCH.forEach(ch=>{const S=r4bQpB(ch,sku);const d=Math.max(0,S.approved);if(d>0){dem[ch]=d;tot+=d}});if(!tot)return;const cap=cr7CyCap(sku,month);
  Object.entries(dem).forEach(([ch,d])=>{const share=Math.floor(cap*d/tot),loans=r4Borrows().filter(b=>b.sku===sku&&r4bPoolOf(b)===ch&&b.next===month&&['approved','pending'].includes(b.status)).reduce((s,b)=>s+b.qty,0),
   carry=Math.max(0,qpState(ch,sku).free),q=Math.max(0,Math.min(d,share)-loans-carry),pid=r4bPoolPid(ch);if(pid)rows.push({partner:pid,sku,qty:q,r4:{demand:d,share,loans,carry}})})});
 return rows}
const r4bCyNewB=cr7CyNew;cr7CyNew=function(month,source,text){if(source!=='r4')return r4bCyNewB.apply(this,arguments);if(!cr7CyCanDraft())return{ok:false,error:'denied'};
 const r=r4bCyNewB.call(this,month,'copy');if(!r||!r.ok)return r;r.cycle.source='r4';r.cycle.rows=r4bPropose(month);r.cycle.events.push({at:Date.now(),to:'draft',by:'system',note:'r4 proposal'});persist();return r};
dict.th.cr7CySrc_r4='ข้อเสนอระบบ (R4)';dict.en.cr7CySrc_r4='System proposal (R4)';
/* day ≥ the draft day and no draft for next month → the system drafts it (no session needed) */
function r4bCyAuto(){if(!db||!session)return;const cfg=r4Set().cycle,day=+String(opsDay()).slice(8,10),next=cr7MonthAdd(cr7HoldMonth(),1);if(day<cfg.draft||cr7Cycles().some(c=>c.month===next&&c.status!=='rejected'))return;
 const keep=session;session=Object.assign({},keep,{role:'planner',userId:'system'});try{cr7CyNew(next,'r4')}catch(e){}finally{session=keep}}

/* ---------------------------------------------------------------- B7 · close the round: free → same channel next round · demo button · not approved by the 1st → temporary proposal */
function r4bClose(opt){opt=opt||{};if(!session||!(r4Root()||['admin','director','planner'].includes(session.role)))return{ok:false,error:'denied'};const cur=cr7HoldMonth(),next=cr7MonthAdd(cur,1);
 const skus=new Set();(db.allocations||[]).forEach(a=>{if(a.status==='approved'&&(a.month||cur)===cur)skus.add(a.sku)});cr7NsQuota().forEach(q=>{if(q.month===cur&&q.status==='approved')skus.add(q.sku)});cr7Holds().forEach(h=>skus.add(h.sku));
 db.r4Carry=r4bCarries().filter(c=>c.month!==next);let tot=0,lockN=0,usedN=0;const per={};
 skus.forEach(sku=>QP_ALL.forEach(ch=>{const S=qpState(ch,sku),f=Math.max(0,S.free);lockN+=S.locked+S.reserved;usedN+=S.used;if(f>0){r4bCarries().push({ch,sku,month:next,qty:f,from:cur,at:Date.now()});tot+=f;per[ch]=(per[ch]||0)+f}}));
 const loans=r4Borrows().filter(b=>b.next===next&&b.status==='approved').reduce((s,b)=>s+b.qty,0);
 db.r4Rounds||={};db.r4Rounds[cur]={closedAt:Date.now(),by:cr7Uid(),carry:per,carryTotal:tot,locked:lockN,used:usedN,loans,next};
 const c=cr7Cycles().find(x=>x.month===next&&x.status!=='rejected');if(c&&c.status!=='approved'&&c.status!=='active'){c.r4temp={at:Date.now(),note:'not approved by the 1st'};c.events.push({at:Date.now(),to:'temp',by:'system'})}
 opsAudit('cr7QmAudit','round '+cur+' closed',[],null,{carry:tot,locked:lockN,used:usedN});persist();return{ok:true,month:cur,next,carry:tot,per,temp:!!(c&&c.r4temp)}}
/** the 1st with no approved round: the system proposal is used for now (capped at last round per pair) */
const r4bActB=cr7CyActivate;cr7CyActivate=function(id,force){const c=cr7Cycles().find(x=>x.id===id);if(c&&c.r4temp&&c.status!=='approved'&&c.status!=='active'){const prev=cr7MonthAdd(c.month,-1);
  c.rows.forEach(r=>{const last=cr7CyApprovedQty(prev,r.partner,r.sku);if(last>0&&r.qty>last)r.qty=last});const st=c.status;c.status='approved';const r=r4bActB.call(this,id,true);if(!r.ok)c.status=st;else c.r4temp.active=true;return r}
 return r4bActB.apply(this,arguments)};

/* ---------------------------------------------------------------- B2 · Excel template per channel (no account) · this month = allocation set · next month → cycle draft (pool account) */
if(typeof qmXlsRows==='function'){qmXlsRows=function(){const cur=cr7HoldMonth(),next=cr7MonthAdd(cur,1),nm=s=>{try{return sqSkuName(s)||s}catch{return s}},skus=new Set();
  (db.allocations||[]).forEach(a=>{if(a.status==='approved')skus.add(a.sku)});const A=[],B=[];
  [...skus].sort().forEach(sku=>QP_ALL.filter(c=>c!==QP_MKT).forEach(ch=>{const S=qpState(ch,sku);if(!S.approved&&!S.used&&!S.locked)return;A.push({Month:cur,Channel:ch,SKU:sku,Product:nm(sku),Quota:S.approved,Used:S.used,Locked:S.locked+S.reserved,Free:S.free,'New Quota':S.approved})}));
  if(cr7CyCanDraft()){const c=cr7Cycles().find(x=>x.month===next&&x.status!=='rejected'),agg={};(c?c.rows:[]).forEach(r=>{const ch=qpCh(r.partner);if(!ch)return;const k=ch+'|'+r.sku;agg[k]=(agg[k]||0)+r.qty});
   Object.entries(agg).sort().forEach(([k,q])=>{const[ch,sku]=k.split('|');B.push({Month:next,Channel:ch,SKU:sku,Product:nm(sku),Quota:q,Used:'',Locked:'',Free:'','New Quota':q})})}
  return{cur,next,A,B}}}
if(typeof qmPlan==='function'){const r4bPlanB=qmPlan;qmPlan=function(objs){const key=(o,re)=>Object.keys(o).find(k=>re.test(String(k).trim()));const hasCh=(objs||[]).some(({o})=>key(o,/^channel$|^ช่องทาง$/i)&&!key(o,/^partner\s*id$|^account\s*id$|^รหัสคู่ค้า$/i));
 if(!hasCh)return r4bPlanB.apply(this,arguments);const cur=cr7HoldMonth(),next=cr7MonthAdd(cur,1),errors=[],seen=new Map();
 objs.forEach(({o,row,sheet})=>{const kM=key(o,/^month$|^เดือน$/i),kC=key(o,/^channel$|^ช่องทาง$/i),kS=key(o,/^sku$/i),kN=key(o,/^new\s*quota$|^quota\s*ใหม่$/i)||key(o,/^quota$/i);if(!kM||!kC||!kS||!kN)return;
  const mo=String(o[kM]||'').trim().slice(0,7),ch=String(o[kC]||'').trim().toUpperCase(),sku=String(o[kS]||'').trim(),qty=Number(o[kN]);if(!ch&&!sku)return;
  if(mo===cur)return;if(mo!==next)return errors.push({row,sheet,sku,msg:t('qmE_month')});if(!R4B_SMCH.includes(ch)||!r4bPoolPid(ch))return errors.push({row,sheet,sku,msg:t('qmE_partner')});if(!opsMaster(sku))return errors.push({row,sheet,sku,msg:t('qmE_sku')});
  if(!Number.isSafeInteger(qty)||qty<0)return errors.push({row,sheet,sku,msg:t('qmE_qty')});seen.set(ch+'|'+sku,qty)});
 const cy=cr7Cycles().find(x=>x.month===next&&x.status!=='rejected'),nch=[];seen.forEach((q,k)=>{const[ch,sku]=k.split('|'),pid=r4bPoolPid(ch),was=cy?cy.rows.filter(r=>qpCh(r.partner)===ch&&r.sku===sku).reduce((s,r)=>s+r.qty,0):null;if(cy?q!==was:true)nch.push({pid,sku,was,q,ch})});
 if(nch.length){if(!cr7CyCanDraft())errors.push({row:0,sheet:next,msg:tp('qmE_right',{w:t('cr7QmTab_cycle')})});else if(cy&&!cr7CyEditable(cy))errors.push({row:0,sheet:next,msg:tp('qmE_cy',{m:next})})}
 if(cy)nch.forEach(x=>{cy.rows.forEach(r=>{if(qpCh(r.partner)===x.ch&&r.sku===x.sku&&r.partner!==x.pid)r.qty=0})});   // one number per channel: it sits on the pool account
 return{errors,cur:{month:cur,lines:[],changes:[]},next:{month:next,cycle:cy||null,changes:nch,rows:nch.map(x=>[x.pid+'|'+x.sku,x.q])}}}}

/* ---------------------------------------------------------------- B8 · migration (once) */
function r4bMigrate(){if(!db||db.r4bMig)return;db.r4bAt=Date.now();r4Set();
 cr7NsQuota().forEach(q=>{if((q.type==='testerMT'||q.type==='testerTT')&&q.status==='approved'&&q.qty>0){const ch=q.type==='testerMT'?'MT':'TT',pid=r4bPoolPid(ch);if(!pid)return;
  db.allocations=db.allocations||[];db.allocations.push({id:'AL-'+q.id,partner:pid,sku:q.sku,qty:q.qty,status:'approved',month:q.month,erp:'synced',note:'R4b · Tester → '+ch,time:Date.now()});q.status='migrated';q.migratedTo=ch}});
 (db.orders||[]).forEach(o=>{if(o.r4&&o.r4.lockExp){o.r4.lockExp=null;cr7OrderHolds(o.id,true).forEach(h=>{h.expiresAt=null})}});
 r4Borrows().forEach(b=>{if(!b.pool)b.pool=b.partner?qpCh(b.partner):null});
 if(!cr7NsQuota().some(q=>q.type==='gift')){const cur=cr7HoldMonth(),next=cr7MonthAdd(cur,1),skus=new Set();(db.allocations||[]).forEach(a=>{if(a.status==='approved'&&(a.month||cur)===cur)skus.add(a.sku)});   // demo seed: the ของแถม budget
  [cur,next].forEach(m=>skus.forEach(sku=>{db.cr7NsSeq=(db.cr7NsSeq||0)+1;cr7NsQuota().push({id:'NQ-'+String(db.cr7NsSeq).padStart(4,'0'),type:'gift',sku,qty:50,month:m,status:'approved',by:'system',byRole:'system',at:Date.now(),decidedBy:'system',decidedAt:Date.now(),note:'R4b seed · ของแถม'})}))}
 db.r4bMig=Date.now();persist()}
let r4bBusy=false;
const r4bSweepB=cr7QuotaSweep;cr7QuotaSweep=function(){if(db&&!r4bBusy){r4bBusy=true;try{if(!db.r4bMig)r4bMigrate();r4bCyAuto()}catch(e){console.warn('r4b sweep',e)}finally{r4bBusy=false}}return r4bSweepB.apply(this,arguments)};
try{if(typeof db!=='undefined'&&db)cr7QuotaSweep()}catch(e){console.warn('r4b',e)}

/* ================================================================ screens for B + C */
Object.assign(dict.th,{r4BrNote:'ยืมจาก Quota รอบถัดไปของช่องทางเดิม · ไม่จำกัดจำนวน (ติดลบได้ — แสดงสีแดง) · Sales Manager อนุมัติ (หัวหน้า Marcom สำหรับ KOL) · อนุมัติแล้วระบบเพิ่ม Quota ว่างแล้ว Submit ออเดอร์ให้ · ยอดยืมหักจากรอบหน้าอัตโนมัติ',
 r4RmDays:'อายุการล็อก (วันทำการ)',r4bDaysPh:'ว่าง = ไม่หมดอายุ',r4bHist:'ประวัติการเปลี่ยนค่า',cr6K_r4sm:'ยืนยันรอบ Quota',cr6K_r4temp:'รอบ Quota ชั่วคราว',r4bSetAudit:'ตั้งค่า R4',r4bAcctUse:'ยอดใช้ราย Account (อ่านอย่างเดียว)',r4bPoolSale:'ขาย + Tester',r4bPoolNs:'KOL · Affiliate · ของแถม'});
Object.assign(dict.en,{r4BrNote:'Borrowed from the next round of the same channel · no limit (may go below 0 — shown red) · the Sales Manager approves (Marcom Lead for KOL) · approved = free quota added and the order submitted · taken off next round automatically',
 r4RmDays:'Lock age (business days)',r4bDaysPh:'empty = no expiry',r4bHist:'Change history',cr6K_r4sm:'Confirm quota round',cr6K_r4temp:'Temporary quota round',r4bSetAudit:'R4 settings',r4bAcctUse:'Use by account (read only)',r4bPoolSale:'sale + Tester',r4bPoolNs:'KOL · Affiliate · free gift'});
R4_RM[1][3]='—';R4_RM[1][5]='SO ฝากขาย (A1 = สร้าง SO) / ST → TS';
/* Setting → Role Matrix: proxy · lock age (empty = none) · monthly round days · history (no loan limit) */
r4RoleMatrix=function(){const S=r4Set(),C=S.cycle,can=r4Root()||fuCan('approval.settings'),dis=can?'':'disabled',w=k=>k.split(' · ').map(x=>x==='—'?'—':x.endsWith('*')?t('r4Who_'+x.slice(0,-1))+' *':t('r4Who_'+x)).join(' · ');
 const hist=(db.logs||[]).filter(l=>l.event==='r4bSetAudit').slice(0,5).map(l=>`<li><small>${esc(new Date(l.time).toLocaleString('th-TH'))} · ${esc(l.actorName||l.actor||'')} · ${t('r4RmDays')}: ${l.before&&l.before.lockDays?n(l.before.lockDays):t('r4bNoLock')} → <b>${l.after&&l.after.lockDays?n(l.after.lockDays):t('r4bNoLock')}</b></small></li>`).join('');
 const day=(k,v)=>`<label>${t('r4bD_'+k)}<input type="text" inputmode="numeric" size="5" data-r4b-day="${k}" value="${esc(v)}" ${dis}></label>`;
 return`<section class="panel" data-r4-rm><div class="panelhead"><h2>${t('r4RmTitle')}</h2></div><div class="tablewrap"><table><thead><tr><th>${t('r4RmFlow')}</th><th>${t('r4RmSub')}</th><th>${t('r4RmA1')}</th><th>${t('r4RmA2c1')}</th><th>${t('r4RmA2c2')}</th><th>${t('r4RmDoc')}</th></tr></thead><tbody>${R4_RM.map(r=>`<tr${r[0].startsWith('1.2')?' data-r4b-rm-consign':''}><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${w(r[2])}${r[2]==='auto'?' ('+t('r4Who_adminEcom')+')':''}${r[0].startsWith('1.2')?` <small>(Case 1 = ${t('r4bA1So')})</small>`:''}</td><td>${w(r[3])}</td><td>${w(r[4])}</td><td>${esc(r[5])}</td></tr>`).join('')}</tbody></table></div>
 <div class="panelbody"><p class="small muted">* ${t('r4RmSelf')}</p><label class="r4-chk"><input type="checkbox" data-r4-set="proxyMT" ${S.proxyMT?'checked':''} ${dis}> ${t('r4RmProxy')}</label>
 <label>${t('r4RmDays')}<input type="number" min="1" max="10" step="1" data-r4-set="lockDays" value="${S.lockDays||''}" placeholder="${t('r4bDaysPh')}" ${dis}></label>
 <fieldset class="r4b-days" data-r4b-days><legend>${t('r4bDays')}</legend>${day('draft',C.draft)}${day('plan',C.planFrom+'–'+C.planTo)}${day('sm',C.sm)}${day('dir',C.dirFrom+'–'+C.dirTo)}<small class="muted">${t('r4bEom')} 24:00 = ${t('r4bClose').replace(/^⏱ /,'').replace(/ \(Demo\)$/,'')} · ${t('r4bDay1')} = ${t('r4bStep_open')}</small></fieldset>
 ${can?`<div class="tools"><button type="button" class="primary" data-r4b-set-save>${t('r4RmSave')}</button></div>`:''}${hist?`<details class="r4b-hist" data-r4b-hist><summary>${t('r4bHist')}</summary><ul>${hist}</ul></details>`:''}</div></section>`};
function r4bRange(v){const m=String(v||'').trim().match(/^(\d{1,2})(?:\s*[–-]\s*(\d{1,2}))?$/);if(!m)return null;const a=+m[1],b=m[2]?+m[2]:a;return a>=1&&b<=28&&a<=b?[a,b]:null}
function r4bSaveSet(){if(!(r4Root()||fuCan('approval.settings')))return{ok:false,error:'cr7NoAccess'};const S=r4Set(),g=k=>document.querySelector(`[data-r4-set="${k}"]`),gd=k=>{const x=document.querySelector(`[data-r4b-day="${k}"]`);return r4bRange(x&&x.value)};
 const raw=String(g('lockDays')&&g('lockDays').value||'').trim(),days=raw===''?null:+raw;if(days!==null&&(!Number.isSafeInteger(days)||days<1||days>10))return{ok:false,error:'cr7LimitBad'};
 const D={draft:gd('draft'),plan:gd('plan'),sm:gd('sm'),dir:gd('dir')};if(Object.values(D).some(x=>!x))return{ok:false,error:'cr7LimitBad'};
 const cy={draft:D.draft[0],planFrom:D.plan[0],planTo:D.plan[1],sm:D.sm[0],dirFrom:D.dir[0],dirTo:D.dir[1]};if(!(cy.draft<cy.planFrom&&cy.planTo<cy.sm&&cy.sm<cy.dirFrom))return{ok:false,error:'cr7LimitBad'};
 const before={lockDays:S.lockDays,proxyMT:S.proxyMT,cycle:{...S.cycle}};Object.assign(S,{lockDays:days,proxyMT:!!(g('proxyMT')&&g('proxyMT').checked),cycle:cy});
 opsAudit('r4bSetAudit','R4',[],before,{lockDays:S.lockDays,proxyMT:S.proxyMT,cycle:{...cy}});persist();return{ok:true}}
/* the loan panel: next round · loans pending · left after the loan (red below 0) · no limit */
r4BorrowPanel=function(){const B=r4Borrows().filter(b=>visiblePartner(partner(b.partner))||r4Root()),cur=cr7HoldMonth(),pend=B.filter(b=>b.status==='pending'),appr=B.filter(b=>b.status==='approved'&&b.month===cur);
 const chips=`<div class="q8-chips" data-r4-brchips><span class="pill ${pend.length?'warn':''}" data-r4-brpend="${pend.length}">${t('r4BrPending')} <b>${n(pend.length)}</b></span> <span class="pill" data-r4-brqty="${appr.reduce((s,b)=>s+b.qty,0)}">${t('r4BrApproved')} <b>${n(appr.reduce((s,b)=>s+b.qty,0))}</b></span></div>`;
 const rows=B.filter(b=>b.status!=='replaced').sort((a,b)=>(a.status==='pending'?0:1)-(b.status==='pending'?0:1)||(b.at||0)-(a.at||0)).slice(0,30).map(b=>{const ch=r4bPoolOf(b),nq=ch?r4bNextQ(ch,b.sku):r4NextQuota(b.partner,b.sku),p=partner(b.partner)||{},after=nq.base-nq.loans;
  return`<tr data-r4-borrow="${esc(b.id)}" data-st="${b.status}"><td>${esc(b.id)}<br><small>${esc(b.orderId)}</small></td><td><b>${esc(ch||b.ch||'')}</b><br><small>${esc(p.name||b.partner)}</small></td><td><b>${esc(b.sku)}</b></td><td class="num">${n(b.qty)}</td>
  <td class="num" data-r4b-nextq="${nq.base}">${n(nq.base)}<br><small>${esc(nq.month)}</small></td><td class="num" data-r4b-pend="${nq.loans}">${n(nq.loans)}</td><td class="num"><b class="${after<0?'r4b-neg':''}" data-r4-next="${esc(b.sku)}" data-r4b-after="${after}">${n(after)}</b></td><td><span class="pill ${b.status==='pending'?'warn':b.status==='approved'?'good':''}">${t('r4Br_'+b.status)}</span></td>
  <td>${b.status==='pending'&&r4CanBorrowDecide(b)?`<button type="button" class="primary" data-r4-br="ok|${esc(b.id)}">${t('r4BrOk')}</button> <button type="button" data-r4-br="no|${esc(b.id)}">${t('r4BrNo')}</button>`:''}</td></tr>`}).join('');
 return`<section class="panel r4-borrow" data-r4-borrows><div class="panelhead"><h2>${t('r4BrTitle')}</h2>${chips}</div><div class="panelbody"><p class="small muted">${t('r4BrNote')}</p></div>${rows?`<div class="tablewrap"><table><thead><tr><th>ID</th><th>${L('ช่องทาง','Channel')}</th><th>SKU</th><th class="num">${t('cr7QQty')}</th><th class="num">${t('r4bNext')}</th><th class="num">${t('r4bPend')}</th><th class="num">${t('r4bAfter')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`:`<div class="empty">${t('r4BrNone')}</div>`}</section>`};
/* drawer: no "simulate expiry" when no lock age is set */
const r4bDwB=cr6OrderHTML;cr6OrderHTML=function(o){let h=r4bDwB.apply(this,arguments);if(!r4Set().lockDays)h=h.replace(/<button type="button" class="ghost" data-r4-sim="[^"]*">[^<]*<\/button>/,'');return h};
/* review queue: Approve 1 of MT consignment Case 1 = "ตรวจแล้ว · สร้าง SO" */
const r4bQB=r4QueueHTML;r4QueueHTML=function(tab){let h=r4bQB.apply(this,arguments);if(tab==='a1')(db.orders||[]).filter(o=>r4bOneStep(o)&&cr7Stage(o)===2).forEach(o=>{h=h.replace(`data-r4-q="a1|${esc(o.id)}">${t('r4A1')}<`,`data-r4-q="a1|${esc(o.id)}" data-r4b-onestep>${t('r4bA1So')}<`)});return h};
/* inbox: Sales Manager reminder (daily until confirmed) · Director told of a temporary round */
if(typeof cr6Inbox==='function'){const r4bInB=cr6Inbox;cr6Inbox=function(){const out=r4bInB.apply(this,arguments);try{cr7Cycles().forEach(c=>{if(c.status==='review')r4bSmMissing(c).filter(r4bSmCan).forEach(ch=>out.push({kind:'r4sm',id:c.id+'·'+ch,page:'allocation',sub:`${c.month} · ${ch}`}));
 if(c.r4temp&&!c.r4temp.active&&session&&['director','admin'].includes(session.role))out.push({kind:'r4temp',id:c.id,page:'allocation',sub:tp('r4bTempMsg',{m:c.month})})})}catch(e){}return out}}
/* Quota page: pool labels · account use read only · carried-over chip · non-sale types */
if(typeof q8Detail==='function'){const r4bDetB=q8Detail;q8Detail=function(k){let h=r4bDetB.apply(this,arguments);h=h.replace(new RegExp(L('รวม Tester MT','incl. Tester MT')+'|'+L('รวม Tester TT','incl. Tester TT'),'g'),t('r4bPoolSale')).replace('>KOL · Affiliate<','>'+t('r4bPoolNs')+'<');
 try{const rows=[];['MT','TT','ECOM'].forEach(ch=>{const S=qpState(ch,k.sku,true);(S.parts||[]).filter(x=>!String(x.id).startsWith('NS:')).forEach(x=>{const st=cr7QuotaState(x.id,k.sku);if(st.used||st.locked||st.reserved)rows.push(`<tr><td>${esc(ch)}</td><td>${esc((partner(x.id)||{}).name||x.id)}</td><td class="num">${n(st.locked+st.reserved)}</td><td class="num">${n(st.used)}</td></tr>`)})});
  const C=['MT','TT','ECOM',QP_MKT].map(ch=>[ch,r4bCarryOf(ch,k.sku,cr7HoldMonth())]).filter(x=>x[1]);
  const add=(C.length?`<p class="q8-ch" data-r4b-carryrow>${C.map(x=>`<span class="pill">${t('r4bCarry')} ${esc(x[0])} ${n(x[1])}</span>`).join(' ')}</p>`:'')+(rows.length?`<details class="q8-more" data-r4b-acctuse><summary>${t('r4bAcctUse')} · ${n(rows.length)}</summary><div class="q8-scroll"><table class="q8-in"><thead><tr><th>${L('ช่องทาง','Channel')}</th><th>Account</th><th class="num">${L('ล็อก','Locked')}</th><th class="num">${L('ใช้แล้ว','Used')}</th></tr></thead><tbody>${rows.join('')}</tbody></table></div></details>`:'');
  const i=h.lastIndexOf('<div class="q8-btns">');if(i>0)h=h.slice(0,i)+add+h.slice(i)}catch(e){console.warn('r4b detail',e)}return h}}
if(typeof q8Head==='function'){const r4bHeadB=q8Head;q8Head=function(){let h=r4bHeadB.apply(this,arguments);try{const nx=cr7MonthAdd(cr7HoldMonth(),1),cur=cr7HoldMonth(),sum=m=>r4bCarries().filter(c=>c.month===m).reduce((s,c)=>s+c.qty,0),a=sum(cur),b=sum(nx);
 if(a||b){const chip=`<div class="q8-chips r4b-carry" data-r4b-carry="${a||b}">${a?`<span class="pill good">${t('r4bCarry')} ${n(a)}</span>`:''}${b?`<span class="pill good" data-r4b-carrynext="${b}">${tp('r4bCarryT',{m:nx,p:cur})}: ${n(b)}</span>`:''}</div>`;const i=h.lastIndexOf('</section>');h=i>0?h.slice(0,i)+chip+h.slice(i):h+chip}}catch(e){}return h}}
if(typeof cr7NsTabPage==='function'){const r4bNsTabB=cr7NsTabPage;cr7NsTabPage=function(){return r4bNsTabB.apply(this,arguments).replace(L('(Tester = Sales Director · KOL / Affiliate = หัวหน้า Marcom)','(Tester = Sales Director · KOL / Affiliate = Marcom lead)'),L('(KOL · Affiliate · ของแถม — Tester ใช้ Quota ช่องทาง MT / TT)','(KOL · Affiliate · free gift — Testers use the MT / TT channel quota)'))}}
/* monthly round on the Quota page: R4 steps from the settings · Sales Manager confirms each channel · Director waits for all · close (demo) · carried over */
function r4bSteps(cy){const C=r4Set().cycle,day=+String(opsDay()).slice(8,10),at=cy?({draft:1,review:r4bSmMissing(cy).length?2:3,approved:4,active:4}[cy.status]??0):(day>=C.draft?1:0);
 const st=[[t('r4bStep_draft'),String(C.draft)],[t('r4bStep_plan'),C.planFrom+'–'+C.planTo],[t('r4bStep_sm'),String(C.sm)],[t('r4bStep_dir'),C.dirFrom+'–'+C.dirTo],[t('r4bStep_open'),t('r4bDay1')]];
 return`<div class="q8-steps" data-r4b-steps>${st.map((x,i)=>`<div class="q8-step${i<at?' done':i===at?' now':''}"><b>${i+1} ${x[0]}</b>${x[1]}</div>`).join('')}</div>`}
function r4bSmPanel(cy){if(!cy)return'';const chs=r4bCyChs(cy),ok=cy.r4sm||{},miss=r4bSmMissing(cy),dirCan=r4bCyCanB(cy);
 const rows=chs.map(ch=>{const x=ok[ch];return`<tr data-r4b-sm="${ch}"><td><b>${ch}</b></td><td class="num">${n(cy.rows.filter(r=>qpCh(r.partner)===ch).reduce((s,r)=>s+r.qty,0))}</td><td>${x?`<span class="pill good">${t('r4bSmDone')}</span> <small>${esc(x.note||'')}</small>`:`<span class="pill warn">${t('r4bSmWait')}</span>`}</td><td>${!x&&cy.status==='review'&&r4bSmCan(ch)?`<button type="button" class="primary" data-r4b-smok="${esc(cy.id)}|${ch}">${tp('r4bSmOk',{c:ch})}</button>`:''}</td></tr>`}).join('');
 const dir=cy.status==='review'&&dirCan?(miss.length?`<button type="button" disabled data-c5-keep data-r4b-dirwait title="${esc(tp('r4bWaitSm',{c:miss.join(', ')}))}">${tp('r4bDirWait',{c:miss.join(', ')})}</button>`:`<button type="button" class="primary" data-cr7-cy-ok="${esc(cy.id)}">${t('cr7CyApprove')}</button>`):'';
 return`<div class="r4b-sm" data-r4b-smpanel="${esc(cy.id)}"><h3 class="q8-h3">${t('r4bSm')}</h3><p class="q8-ch">${t('r4bSmTip')}</p>${cy.r4temp?`<p class="pill warn" data-r4b-temp>${t('r4bTemp')}</p>`:''}<div class="q8-scroll"><table class="q8-pv"><thead><tr><th>${L('ช่องทาง','Channel')}</th><th class="num">${L('Quota เสนอ','Proposed')}</th><th>${L('สถานะ','Status')}</th><th></th></tr></thead><tbody>${rows||`<tr><td colspan="4" class="empty">—</td></tr>`}</tbody></table></div><div class="q8-btns">${dir}</div></div>`}
if(typeof q8CyPage==='function'){const r4bCyPageB=q8CyPage;q8CyPage=function(M){let h=r4bCyPageB.apply(this,arguments);try{const next=cr7MonthAdd(cr7HoldMonth(),1),cy=cr7Cycles().find(c=>c.month===next&&c.status!=='rejected'),can=cr7CyCanDraft()||r4Root(),C=r4Set().cycle;
 h=h.replace(/<div class="q8-steps">(?:<div class="q8-step[^"]*"><b>[^<]*<\/b>[^<]*<\/div>)*<\/div>/,r4bSteps(cy));
 h=h.replace(/<select data-q8c="carry"[^>]*>[\s\S]*?<\/select>/,`<span class="pill" data-r4b-carryset>${L('ยกไปรอบถัดไป (ช่องทางเดิม)','Carried to the next round (same channel)')}</span>`);
 const carry=r4bCarries().filter(c=>c.month===next),byCh={};carry.forEach(c=>{byCh[c.ch]=(byCh[c.ch]||0)+c.qty});
 const close=`<div class="q8-btns r4b-close">${can?`<button type="button" data-r4b-close>${t('r4bClose')}</button>`:''}<small class="q8-ch">${t('r4bEom')} 24:00 · ${t('r4bUsedAct')} · ${t('r4bLockCarry')} · ${t('r4bLoanOff')}</small></div>${carry.length?`<div class="q8-chips" data-r4b-carrynew>${Object.entries(byCh).map(([ch,q])=>`<span class="pill good" data-r4b-carrych="${esc(ch)}">${esc(ch)} · ${t('r4bCarry')} ${n(q)}</span>`).join(' ')}<small class="q8-ch">${tp('r4bCarryT',{m:next,p:cr7HoldMonth()})}</small></div>`:''}`;
 const sm=r4bSmPanel(cy)+`<p class="q8-ch" data-r4b-propnote>${t('r4bProposeNote')} · ${t('r4bD_draft')} ${C.draft}</p>`;
 const i=h.indexOf('<h3 class="q8-h3">');if(i>=0)h=h.slice(0,i)+close+h.slice(i);else{const j=h.lastIndexOf('</section>');h=h.slice(0,j)+close+h.slice(j)}
 const k=h.indexOf('<section class="panel" data-cr7-cycle');if(k>=0)h=h.slice(0,k)+sm+h.slice(k);else{const j=h.lastIndexOf('</section>');h=h.slice(0,j)+sm+h.slice(j)}}catch(e){console.warn('r4b cycle',e)}return h}}
/* the cycles table: a Director waiting for the Sales Managers sees why */
const r4bCyTB=cr7CyPage;cr7CyPage=function(){let h=r4bCyTB.apply(this,arguments);try{cr7Cycles().filter(c=>c.status==='review'&&r4bCyCanB(c)&&r4bSmMissing(c).length).forEach(c=>{const tag=`<tr data-cr7-cy-row="${esc(c.id)}">`,i=h.indexOf(tag);if(i<0)return;const j=h.indexOf('</td></tr>',i);if(j<0)return;
 h=h.slice(0,j)+`<button type="button" disabled data-c5-keep data-r4b-dirwait>${tp('r4bDirWait',{c:r4bSmMissing(c).join(', ')})}</button>`+h.slice(j)})}catch(e){}return h};
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-r4b-set-save],[data-r4b-smok],[data-r4b-close],[data-q8="cyStart"],[data-cr7-cy-ok]');if(!el||!session)return;const d=el.dataset;
 if(el.hasAttribute('data-r4b-set-save')){e.preventDefault();e.stopPropagation();const r=r4bSaveSet();if(!r.ok)return toast(t(r.error));render();return toast(t('r4RmSaved'))}
 if(d.r4bSmok){e.preventDefault();e.stopPropagation();const[id,ch]=d.r4bSmok.split('|'),note=window.prompt(t('r4bSmAsk'),'');if(note==null)return;const r=r4bSmConfirm(id,ch,note);render();return toast(r.ok?t('r4bSmDone')+' · '+ch+(r.missing.length?' · '+tp('r4bWaitSm',{c:r.missing.join(', ')}):''):t(r.error))}
 if(el.hasAttribute('data-r4b-close')){e.preventDefault();e.stopPropagation();const r=r4bClose();render();return toast(r.ok?tp('r4bClosed',{m:r.month,q:n(r.carry)})+(r.temp?' · '+t('r4bTemp'):''):t(r.error))}
 if(d.q8==='cyStart'){e.preventDefault();e.stopPropagation();const next=cr7MonthAdd(cr7HoldMonth(),1),r=cr7CyNew(next,'r4');render();return toast(r&&r.ok?L('ร่างรอบ ','Drafted cycle ')+next+' · '+t('r4bPropose'):t((r&&r.error)||'required'))}
 if(d.cr7CyOk){const c=cr7Cycles().find(x=>x.id===d.cr7CyOk),miss=r4bSmMissing(c);if(c&&c.status==='review'&&miss.length){e.preventDefault();e.stopPropagation();return toast(tp('r4bWaitSm',{c:miss.join(', ')}))}}},true);
