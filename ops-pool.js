/* ops-pool.js — v1.10.6 (asked 8 Dec 2026: "อยากปรับ Core Concept ของ Quota Management อยากให้แยก 1. MT 2. TT 3. ECOM 4. MARCOM / KOL
   เพื่อให้สามารถย้ายได้ แล้วก็เปิดใน Quota ที่ตัวเองมี")
   Decisions (8 Dec): Quota per channel only — one pool per channel × SKU, any account of the channel opens orders from it (account figures = reports) ·
   testers draw from their channel's pool · moves between the 4 pools = allocation set (Planner) → Sales Director approves · MARCOM/KOL = KOL + Affiliate.
   · Data stays where it was (nothing to migrate):
       pool MT / TT / ECOM = every account allocation of the channel (db.allocations) + the Tester MT / Tester TT non-sale quota of the month
       pool MARCOM/KOL     = the KOL + Affiliate non-sale quota of the month (db.nonsaleQuota)
     used / reserved / locked = the sale holds and documents of every account of the channel + the non-sale holds (testers) made on those accounts
     (KOL / Affiliate holds sit on the KOL partner → MARCOM/KOL).
   · What changes is the rule: Submit (sale + tester lines) · SO request checks · Order Entry · single Tester / KOL / Affiliate requests use the free
     quota of the pool, not of the account. A Direct account keeps its own quota as before.
   · Marcom / Marcom Lead open the Quota page (their pool only) and can ask for more. */
const QP_MKT='MARCOM/KOL',QP_ALL=['MT','TT','ECOM',QP_MKT],QP_NS={MT:['testerMT'],TT:['testerTT'],ECOM:[],[QP_MKT]:['kol','affiliate']};
const qpSub=ch=>({MT:L('รวม Tester MT','incl. Tester MT'),TT:L('รวม Tester TT','incl. Tester TT'),ECOM:'',[QP_MKT]:'KOL · Affiliate'})[ch]||'';
function qpCh(pid){if(!pid)return null;if(typeof CR7_NS_KOL!=='undefined'&&pid===CR7_NS_KOL)return QP_MKT;const c=cr7Ch(pid);return['MT','TT','ECOM'].includes(c)?c:null}
/** the pool an order draws from: KOL / Affiliate requests → MARCOM/KOL · a single Tester → the store's channel · any other order → its account's channel */
function qpChOf(o){if(!o)return null;if(cr7IsNs(o)&&cr7NsIsKol(o.nsType))return QP_MKT;return qpCh(o.partner)}
/** the pool name of an end of a move: an account, or a non-sale row 'NS:type' */
function qpEnd(id){id=String(id||'');if(id.startsWith('NS:'))return({testerMT:'MT',testerTT:'TT'})[id.slice(3)]||QP_MKT;return qpCh(id)||cr7Ch(id)||id}
function qpNsCh(h){return h.nonsaleType==='kol'||h.nonsaleType==='affiliate'?QP_MKT:qpCh(h.partner)}
let qpIdx=null;
function qpPartners(ch){const P=db.partners||[],k=P.length+':'+((P[P.length-1]||{}).id||'');
 if(!qpIdx||qpIdx.k!==k||qpIdx.P!==P){qpIdx={k,P,m:{}};P.forEach(p=>{const c=qpCh(p.id);if(c&&c!==QP_MKT)(qpIdx.m[c]||(qpIdx.m[c]=[])).push(p.id)})}return qpIdx.m[ch]||[]}
function qpNsRows(ch,sku){const m=cr7HoldMonth(),T=QP_NS[ch]||[];return(typeof cr7NsQuota==='function'?cr7NsQuota():[]).filter(q=>T.includes(q.type)&&q.sku===sku&&q.month===m&&q.status==='approved')}
/** pool numbers (approved = free + reserved + locked + used) · parts = where the quota sits: accounts (pid) and non-sale rows ('NS:type') */
function qpState(ch,sku,parts){const r={ch,sku,approved:0,reserved:0,locked:0,used:0,parts:parts?[]:null};if(!QP_ALL.includes(ch))return Object.assign(r,{free:0});
 const m=cr7CurMonth();
 if(ch!==QP_MKT)qpPartners(ch).forEach(pid=>{const st=cr7QuotaState(pid,sku);r.approved+=st.approved;r.reserved+=st.reserved;r.locked+=st.locked;r.used+=st.used;
  if(parts&&(st.approved||st.reserved||st.locked||st.used))r.parts.push({id:pid,q:st.approved,free:st.free,cap:(db.allocations||[]).filter(a=>a.partner===pid&&a.sku===sku&&a.status==='approved'&&(a.month||m)===m).reduce((s,a)=>s+a.qty,0)})});
 const ns={};qpNsRows(ch,sku).forEach(q=>{ns[q.type]=(ns[q.type]||0)+q.qty;r.approved+=q.qty});
 for(const h of cr7Holds()){if(h.kind!=='nonsale'||h.sku!==sku||h.state==='released'||qpNsCh(h)!==ch)continue;if(h.state==='reserved')r.reserved+=h.qty;else if(h.state==='locked')r.locked+=h.qty;else if(h.state==='used')r.used+=h.qty}
 if(parts)(QP_NS[ch]||[]).forEach(tp=>{if(ns[tp]||ch===QP_MKT&&tp==='kol')r.parts.push({id:'NS:'+tp,q:ns[tp]||0,free:ns[tp]||0,cap:ns[tp]||0,ns:tp})});
 r.free=r.approved-r.reserved-r.locked-r.used;return r}
/** v1.6 orders still open (no hold yet) on the accounts of the pool */
function qpLegacy(ch,sku,exceptId){if(ch===QP_MKT)return 0;let s=0;qpPartners(ch).forEach(pid=>{s+=cr7LegacyOpen(pid,sku,exceptId,false)});return s}
/** free quota for this order: the pool's free + what the order itself already holds − v1.6 orders still open in the pool */
function qpFree(o,sku){const ch=qpChOf(o);if(!ch)return null;const own=o.id?cr7OrderHolds(o.id,true).filter(h=>h.sku===sku).reduce((s,h)=>s+h.qty,0):0;
 return Math.max(0,qpState(ch,sku).free+own-qpLegacy(ch,sku,o.id))}
/** free quota of the pool an account draws from (Order Entry · PO Ticket) — a Direct account keeps its own */
function qpFreeOf(pid,sku){const ch=qpCh(pid);if(!ch)return cr7QuotaState(pid,sku).free;return qpState(ch,sku).free-qpLegacy(ch,sku,null)}

/* ---------------------------------------------------------------- the checks */
// Submit: sale lines first, then tester lines — both take from the same pool (testers no longer go unchecked)
const qpCheckB=cr7CheckRows;cr7CheckRows=function(o,lines){const rows=qpCheckB(o,lines);if(!o||cr7IsNs(o)||!qpChOf(o))return rows;
 const ch=qpChOf(o),left={},atp={},out=rows.slice();
 rows.map((r,i)=>[r,i]).sort((a,b)=>((a[0].lineType==='tester')-(b[0].lineType==='tester'))||a[1]-b[1]).forEach(([r,i])=>{
  if(left[r.sku]==null){left[r.sku]=qpFree(o,r.sku);atp[r.sku]=cr7Atp(r.sku,o.id)}
  const ok=r.active!==false&&!r.hold,q=left[r.sku],a=atp[r.sku],avail=ok?Math.max(0,Math.min(q,a,r.need)):0;left[r.sku]=Math.max(0,q-avail);atp[r.sku]=Math.max(0,a-avail);
  out[i]=Object.assign({},r,{quota:q,atp:a,avail,pool:ch,res:!ok?'fail':avail>=r.need?'pass':avail>0?'partial':'fail'})});
 return out};
const qpQuotaFreeB=cr7QuotaFree;cr7QuotaFree=function(o,sku){const f=qpFree(o,sku);return f==null?qpQuotaFreeB(o,sku):f};
// single Tester / KOL / Affiliate requests
const qpNsFreeB=cr7NsFree;cr7NsFree=function(o,sku){const f=qpFree(o,sku);return f==null?qpNsFreeB(o,sku):f};
// v1.6 quota rows (SO request · order workspace): the pool's numbers · the "check still current" stamp keeps the account's numbers, so nothing turns stale
const qpOQ=orderQuota;orderQuota=function(o){const rows=qpOQ(o),ch=qpChOf(o);if(!ch)return rows;
 return rows.map(r=>{const S=qpState(ch,r.sku),own=o.id?cr7OrderHolds(o.id,true).filter(h=>h.sku===r.sku).reduce((s,h)=>s+h.qty,0):0,used=S.reserved+S.locked+S.used-own+qpLegacy(ch,r.sku,o.id),left=S.approved-used,
  qp=S.approved>0&&Number.isSafeInteger(r.need)&&r.need>0&&left>=r.need;return Object.assign({},r,{quota:S.approved,used,left,short:Math.max(0,r.need-left),pass:qp&&r.actualPass!==false,pool:ch})})};
orderQuotaStamp=function(o){return JSON.stringify(qpOQ(o).map(l=>[l.sku,l.quota,l.used]))};

/* ---------------------------------------------------------------- Marcom sees and asks for its own pool */
const qpVisit=workCanVisit;workCanVisit=function(v){if(v==='allocation'&&session&&['marcom','marcomLead'].includes(session.role)&&workIdentityValid())return true;return qpVisit(v)};
const qpCanReqB=q8CanReq;q8CanReq=function(){return qpCanReqB()||(!!session&&['marcom','marcomLead'].includes(session.role)&&workIdentityValid())};
/** CR-07j J6: a short Submit drafted a move from another account of the same channel — inside one pool that adds nothing, so pooled accounts get no draft (Direct accounts keep it) · the month-end scan skips them too (cr07-flows.js cr7BaScan) */
const qpSugB=cr7BaSuggestFrom;cr7BaSuggestFrom=function(pid,sku,need){return qpCh(pid)?null:qpSugB(pid,sku,need)};
/** the pools a user sees on the Quota page: every pool for the Planner / Sales Director / Admin / CEO · Marcom its own · others the channels of their accounts */
function q8Shown(){if(!session)return[];const r=session.role;if(q8CanAlloc()||q8CanApprove()||['ceo','finance','warehouse','planner'].includes(r))return QP_ALL.slice();
 if(['marcom','marcomLead'].includes(r))return[QP_MKT];const s=new Set((db.partners||[]).filter(p=>visiblePartner(p)).map(p=>qpCh(p.id)).filter(c=>c&&c!==QP_MKT));return QP_ALL.filter(c=>s.has(c))}

/* selfCheck: every pool keeps approved = free + reserved + locked + used, and no part below 0 */
function qpCheck(){let pools=0,bad=0,worst='';const skus=new Set();(db.allocations||[]).forEach(a=>{if(a.status==='approved')skus.add(a.sku)});cr7Holds().forEach(h=>skus.add(h.sku));
 skus.forEach(s=>QP_ALL.forEach(ch=>{const S=qpState(ch,s);if(!S.approved&&!S.reserved&&!S.locked&&!S.used)return;pools++;if(S.approved!==S.free+S.reserved+S.locked+S.used||S.reserved<0||S.locked<0||S.used<0){bad++;if(!worst)worst=ch+'|'+s}}));
 return{id:'qpPools',ok:!bad,pools,bad,worst}}

/* ⓘ of the Quota page */
if(typeof HP!=='undefined')HP.allocation=[['Quota แยก 4 กอง: MT · TT · ECOM · MARCOM/KOL — ทุกคู่ค้าในช่องทางเปิดออเดอร์จาก Quota กองเดียวกัน (Tester ใช้กองของช่องทาง · KOL + Affiliate ใช้กอง MARCOM/KOL)',
 'ภาพรวม (Phase 1): หนึ่งแถวต่อ SKU · Actual Balance → Quota ตั้งต้น ตามกอง → ใช้ไป → คงเหลือ → เทียบ Stock (คงเหลือเกิน Actual Balance = เกินสต็อก) · กดแถวเพื่อดูรายกอง','ย้าย Quota ระหว่างกอง: Planner ติ๊ก SKU → เพิ่มเข้าชุดจัดสรร → Sales Director อนุมัติทั้งชุด',
 'ทุกทีม (รวม Marcom): ขอ Quota เพิ่มให้กองของตัวเอง → Planner ดึงเข้าชุดจัดสรร'],
 ['Quota in 4 pools: MT · TT · ECOM · MARCOM/KOL — every account of a channel opens orders from the same pool (testers use their channel pool · KOL + Affiliate use MARCOM/KOL)',
 'Overview (Phase 1): one row per SKU · Actual Balance → starting quota by pool → used → left → vs stock (left above the Actual Balance = above stock) · click a row for its pools','Move quota between pools: the Planner ticks SKUs → adds them to the set → the Sales Director approves the set',
 'Every team (Marcom too): ask for more quota for your own pool → the Planner pulls it into a set']];
