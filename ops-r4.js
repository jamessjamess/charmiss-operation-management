/* ops-r4.js — v1.11.0 · Align OMS to Concept Flow R4 (CR 10 Dec 2026 · Document/Supply Chain x Operations - Concept Flow R4.drawio pages 1.1–1.7 · 4.1 · 5 · 8)
   A · Quota 2 states: ว่าง · ล็อก · ใช้แล้ว (approved = free + locked + used) — locked when Submit passes (Quota + stock) · expires after 2 business days
       without a document number · used when TRCLOUD makes the document (IV · SO · ST · TS, every flow) · old data migrated (A6) on every sweep, idempotent
   B · Submit → Approve 1 (the system makes the Draft D-…) → Approve 2 (the system makes the document) · send back (lock stays) / reject (quota back at once)
       · Admin MT may approve for Sales MT (setting, on by default) · Online: Submit + A1 automatic → SO at once, Account approves the IV later in batches
   C · Quota short: ① borrow from the next round (stock must be enough · ≤ 20 % of next round · Sales Manager approves) · ② lower QTY · wait for stock · no Director Override
   D · line types on the same SKU: ของขาย · ของแถม · Tester · KOL รีวิว · ตัวอย่าง · Case 1 (sale + free = one document, free at 0) / Case 2 (free only = TS / ST at the lowest sale price)
       · lowest sale price = Master field "ราคาอ้างอิงของแถม" (computed · Account may set it, with history) · codes OR-{ch}-YYMM-#### · D-{IV|SO|ST|TS}-YYMM-####
   E · Stages: 1 ร่างออเดอร์ · 2 รอตรวจออเดอร์ · 3 รออนุมัติเอกสาร · 4 รอจัดส่ง · 5 กำลังจัดส่ง · 6 ส่งถึงแล้ว · flags of R4 page 8
   The screens (queue tabs A1 / A2, drawer buttons, borrow, Quota page, PO Ticket, Role Matrix, Home) are in ops-r4ui.js. Loaded after ops-odraw28.js. */
Object.assign(dict.th,{r4K_tester:'Tester · ราคา 0',r4K_gift:'ของแถม · ราคา 0',r4K_kol:'KOL รีวิว · ราคา 0',r4K_sample:'ตัวอย่าง · ราคา 0',
 r4St1:'ร่างออเดอร์',r4St2:'รอตรวจออเดอร์',r4St3:'รออนุมัติเอกสาร',r4St4:'รอจัดส่ง',r4St5:'กำลังจัดส่ง',r4St6:'ส่งถึงแล้ว',
 r4Sub_pick:'รอหยิบ',r4Sub_packed:'แพ็กแล้ว',r4Sub_booked:'จองรถแล้ว',
 r4Submit:'Submit',r4SubmitProxy:'Submit + ตรวจแทน Sales MT',r4A1:'ตรวจแล้ว · สร้าง Draft',r4A2:'อนุมัติ · สร้างเอกสาร',r4A2Iv:'อนุมัติ · ออก IV',r4Back:'ตีกลับ',r4Reject:'ปฏิเสธ',r4Fix:'แก้แล้ว Submit ใหม่',
 r4WaitA1:'รอตรวจออเดอร์ · {w}',r4WaitA2:'รออนุมัติเอกสาร · {w}',r4WaitOwner:'ตีกลับ · รอเจ้าของออเดอร์แก้',r4Proxy:'อนุมัติแทน Sales MT',
 r4EvA1:'Approve 1 · ตรวจแล้ว · สร้าง Draft',r4EvA2:'Approve 2 · อนุมัติ · สร้างเอกสาร',r4EvBack:'ตีกลับ',r4EvReject:'ปฏิเสธ · คืน Quota ทันที',r4EvExpired:'ล็อกเกิน {d} วันทำการ · คืน Quota + ของ · กลับไป ร่างออเดอร์ · แจ้ง {who}',
 r4EvMigrate:'ปรับข้อมูลตาม R4',r4EvBorrowReq:'ขอยืม Quota รอบหน้า',r4EvBorrowOk:'อนุมัติยืม Quota · Submit อัตโนมัติ',r4EvBorrowNo:'ไม่อนุมัติยืม Quota',r4EvPo:'เปิดออเดอร์จาก PO',
 r4NotS2:'ออเดอร์ไม่ได้อยู่ขั้น รอตรวจออเดอร์',r4NotS3:'ออเดอร์ไม่ได้อยู่ขั้น รออนุมัติเอกสาร',r4Self:'ผู้ทำขั้นก่อนหน้าอนุมัติขั้นถัดไปของตัวเองไม่ได้',r4NeedReason:'ใส่เหตุผล',
 r4Fl_back:'ตีกลับ',r4Fl_a1Late:'รอตรวจเกินกำหนด',r4Fl_a2Late:'รออนุมัติเกินกำหนด',r4Fl_lockExpired:'หมดเวลาล็อก',r4Fl_borrow:'รอยืม Quota',
 cr7Who_back:'เจ้าของออเดอร์แก้แล้ว Submit ใหม่ · Quota ยังล็อก (นับเวลาต่อ)',cr7Who_a1Late:'ผู้ตรวจ (Approve 1) · ครบ 2 วันทำการคืน Quota อัตโนมัติ',cr7Who_a2Late:'ผู้อนุมัติเอกสาร (Approve 2) · ครบ 2 วันทำการคืน Quota อัตโนมัติ',cr7Who_lockExpired:'เจ้าของออเดอร์ Submit ใหม่ · Quota คืนแล้ว',cr7Who_borrow:'Sales Manager อนุมัติคำขอยืม Quota · อนุมัติแล้วระบบ Submit ให้',
 r4Left:'เหลือ {t}',r4Over:'เกินเวลา',r4D:'{d} วัน',r4H:'{h} ชม.',r4Case1:'Case 1 · ขาย + แถม',r4Case2:'Case 2 · แถมอย่างเดียว',
 r4Who_salesMT:'Sales MT',r4Who_adminMT:'Admin MT (แทน Sales MT)',r4Who_adminTT:'Admin TT',r4Who_adminEcom:'Admin Ecom',r4Who_adminDirect:'Admin สิทธิ์ Direct',r4Who_admin:'Admin',r4Who_auto:'อัตโนมัติ',
 r4Who_acct:'บัญชี',r4Who_mgr:'Sales Manager',r4Who_mgrEcom:'Sales Manager ECOM',r4Who_lead:'หัวหน้า Marcom',r4Who_dir:'Sales Director',
 r4LT_sale:'ของขาย',r4LT_gift:'ของแถม',r4LT_tester:'Tester',r4LT_kol:'KOL รีวิว',r4LT_affiliate:'Affiliate',r4LT_sample:'ตัวอย่าง',
 r4BorrowLimit:'ยืมได้ไม่เกิน {p}% ของ Quota รอบหน้า ({n} ชิ้น)',r4BorrowNoStock:'ของพร้อมขายไม่พอ — ยืม Quota ไม่ได้ (เลือก ② ลด QTY หรือ รอของ)',r4BorrowNone:'ไม่มีบรรทัดที่ขาดแค่ Quota',r4BorrowSent:'ส่งคำขอยืม Quota แล้ว · รอ Sales Manager อนุมัติ',r4BorrowDone:'อนุมัติยืม Quota แล้ว · ระบบ Submit ให้ · ',
 jdST:'ใบโอนสินค้า (ST) → TS'});
Object.assign(dict.en,{r4K_tester:'Tester · price 0',r4K_gift:'Free gift · price 0',r4K_kol:'KOL review · price 0',r4K_sample:'Sample · price 0',
 r4St1:'Draft order',r4St2:'Order review',r4St3:'Document approval',r4St4:'To ship',r4St5:'In transit',r4St6:'Delivered',
 r4Sub_pick:'To pick',r4Sub_packed:'Packed',r4Sub_booked:'Truck booked',
 r4Submit:'Submit',r4SubmitProxy:'Submit + review for Sales MT',r4A1:'Reviewed · make Draft',r4A2:'Approve · make document',r4A2Iv:'Approve · issue IV',r4Back:'Send back',r4Reject:'Reject',r4Fix:'Fix and submit again',
 r4WaitA1:'Waiting for order review · {w}',r4WaitA2:'Waiting for document approval · {w}',r4WaitOwner:'Sent back · waiting for the order owner',r4Proxy:'Approved for Sales MT',
 r4EvA1:'Approve 1 · reviewed · Draft made',r4EvA2:'Approve 2 · approved · document made',r4EvBack:'Sent back',r4EvReject:'Rejected · quota back at once',r4EvExpired:'Locked over {d} business days · quota + stock back · back to Draft order · told {who}',
 r4EvMigrate:'Data moved to R4',r4EvBorrowReq:'Asked to borrow next-round quota',r4EvBorrowOk:'Quota loan approved · submitted automatically',r4EvBorrowNo:'Quota loan not approved',r4EvPo:'Order opened from PO',
 r4NotS2:'The order is not waiting for review',r4NotS3:'The order is not waiting for document approval',r4Self:'You cannot approve the step after your own',r4NeedReason:'Give a reason',
 r4Fl_back:'Sent back',r4Fl_a1Late:'Review overdue',r4Fl_a2Late:'Approval overdue',r4Fl_lockExpired:'Lock expired',r4Fl_borrow:'Quota loan pending',
 cr7Who_back:'The order owner fixes and submits again · quota stays locked (time runs on)',cr7Who_a1Late:'Reviewer (Approve 1) · quota is released after 2 business days',cr7Who_a2Late:'Document approver (Approve 2) · quota is released after 2 business days',cr7Who_lockExpired:'The owner submits again · quota already released',cr7Who_borrow:'Sales Manager approves the loan · the system then submits',
 r4Left:'{t} left',r4Over:'Overdue',r4D:'{d} d',r4H:'{h} h',r4Case1:'Case 1 · sale + free',r4Case2:'Case 2 · free only',
 r4Who_salesMT:'Sales MT',r4Who_adminMT:'Admin MT (for Sales MT)',r4Who_adminTT:'Admin TT',r4Who_adminEcom:'Admin Ecom',r4Who_adminDirect:'Admin (Direct right)',r4Who_admin:'Admin',r4Who_auto:'Automatic',
 r4Who_acct:'Account',r4Who_mgr:'Sales Manager',r4Who_mgrEcom:'Sales Manager ECOM',r4Who_lead:'Marcom Lead',r4Who_dir:'Sales Director',
 r4LT_sale:'Sale',r4LT_gift:'Free gift',r4LT_tester:'Tester',r4LT_kol:'KOL review',r4LT_affiliate:'Affiliate',r4LT_sample:'Sample',
 r4BorrowLimit:'A loan may be at most {p}% of next round ({n} pcs)',r4BorrowNoStock:'Not enough stock — no loan (choose ② lower QTY or wait for stock)',r4BorrowNone:'No line is short of quota only',r4BorrowSent:'Loan request sent · waiting for the Sales Manager',r4BorrowDone:'Loan approved · submitted for you · ',
 jdST:'Stock transfer (ST) → TS'});
['th','en'].forEach(L=>{for(let i=1;i<=6;i++){dict[L]['st_s'+i]=dict[L]['r4St'+i];dict[L]['hmF_s'+i]=dict[L]['r4St'+i]}
 Object.assign(dict[L],L==='th'?{cr7Fl_overdue:'เกินกำหนดส่ง',cr7Fl_cancelPending:'รอยกเลิก',cr7Fl_returning:'คืนสินค้า',cr7Fl_short:'ไม่พอ / พอบางส่วน',cr7Fl_waitStock:'รอของ',cr7HmS2:'รอตรวจออเดอร์ (Stage 2)',cr7WaitReview:'รอตรวจออเดอร์',cr7SubPass:'Submit ผ่าน · ล็อก Quota + ของแล้ว → รอตรวจออเดอร์',cr7NotStage2:'ออเดอร์ไม่ได้อยู่ขั้นรอตรวจ / อนุมัติ',
  cr7CutIV:'TRCLOUD ออกเลขเอกสาร (IV / SO / ST / TS)',cr7CutOut:'ของออกคลัง (Marketplace)',cr7QPolicyNote:'Quota 2 สถานะ: Submit ผ่าน = Q-ล็อก (Quota + ของ) · หมดอายุ 2 วันทำการถ้ายังไม่มีเลขเอกสาร · ระบบสร้างเอกสารใน TRCLOUD = Q-ใช้แล้ว · อนุมัติ = ว่าง + ล็อก + ใช้แล้ว',
  lkNoExpiry:'Q-ล็อก หมดอายุ 2 วันทำการนับจาก Submit ถ้ายังไม่ได้เลขเอกสาร (คืน Quota + ของ · แจ้งเจ้าของออเดอร์)',cr7QNone:'ยังไม่ล็อก Quota (ล็อกเมื่อ Submit ผ่าน)'}
  :{cr7HmS2:'Order review (stage 2)',cr7WaitReview:'Order review',cr7SubPass:'Submit passed · quota + stock locked → order review',cr7CutIV:'TRCLOUD gives the document number (IV / SO / ST / TS)',cr7CutOut:'Goods out (Marketplace)',
  cr7QPolicyNote:'Quota has 2 states: Submit passes = Q-locked (quota + stock) · expires after 2 business days without a document number · TRCLOUD makes the document = Q-used · approved = free + locked + used',
  lkNoExpiry:'Q-locked expires 2 business days after Submit when there is no document number (quota + stock back · the owner is told)'})});
Object.keys(CR7_CUT).forEach(k=>{CR7_CUT[k]=k==='marketplace'?'out':'IV'});
CR7_PREFIX['st.create']='ST';

/* ---------------------------------------------------------------- settings · time */
function r4Set(){db.r4Settings||={lockDays:2,borrowPct:20,proxyMT:true};const s=db.r4Settings;if(!(s.lockDays>=1))s.lockDays=2;if(!(s.borrowPct>=0))s.borrowPct=20;if(s.proxyMT==null)s.proxyMT=true;return s}
function r4AddBiz(t,days){const d=new Date(t);let k=0;while(k<days){d.setDate(d.getDate()+1);const w=d.getDay();if(w!==0&&w!==6)k++}return d.getTime()}
function r4LeftTxt(ms){if(ms<=0)return t('r4Over');const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);return tp('r4Left',{t:(d?tp('r4D',{d})+' ':'')+tp('r4H',{h})})}
function r4Exp(o){return o&&o.r4&&o.r4.lockExp||null}
function r4Root(){return typeof isRoot==='function'&&isRoot()}
function r4Grp(){if(!session)return null;const r=session.role;if(r==='salesRep'){const me=typeof cr7Rep==='function'?cr7Rep():null;return me&&me.group||null}return['manager','salesAdmin'].includes(r)&&typeof orgSessionGroup==='function'?orgSessionGroup():null}
function r4SubBy(o){return(o&&o.r4&&o.r4.subBy)||(o&&o.cr7By)||''}
let r4Sys=false;   // the system acts (borrow approved → auto Submit · migration)

/* ---------------------------------------------------------------- D · lines · case · document type · lowest sale price */
const R4_FT=['tester','gift','sample','kol','affiliate'];
function r4Sale(l){return(l.lineType||'sale')==='sale'}
function r4FreeType(o,l){if(r4Sale(l))return'sale';if(l.freeType&&R4_FT.includes(l.freeType))return l.freeType;const m=o&&o.r4ft&&o.r4ft[l.sku];if(m&&R4_FT.includes(m))return m;return cr7Kind(o)==='nonsale'&&R4_FT.includes(o.nsType)?o.nsType:'tester'}
function r4Case(o){return cr7Kind(o)!=='nonsale'&&getOrderLines(o).some(l=>r4Sale(l)&&+l.qty>0)?1:2}
function r4DocType(o){const k=cr7Kind(o);if(k==='nonsale')return'TS';if(k==='marketplace')return null;if(r4Case(o)===2)return k==='mt-consign'?'ST':'TS';return CR7_DOCTYPE[k]||null}
function r4MinBase(sku){const m=db.r4MinPrice&&db.r4MinPrice[sku];return m&&m.price>0?m.price:null}
const r4MinB=trMinPrice;trMinPrice=function(sku){const v=r4MinBase(sku);return v!=null?v:r4MinB(sku)};
function r4MinCalc(sku){return r4MinB(sku)}
function r4SetMin(sku,price,why){if(!session||!(['finance','admin'].includes(session.role)||r4Root()))return{ok:false,error:'denied'};if(!opsMaster(sku))return{ok:false,error:'required'};
 const v=price===''||price==null?null:Number(price);if(v!=null&&!(Number.isFinite(v)&&v>0))return{ok:false,error:'r4MinBad'};db.r4MinPrice||={};const old=db.r4MinPrice[sku]||{price:null,hist:[]};
 const hist=(old.hist||[]).concat([{at:Date.now(),by:cr7Uid(),from:old.price,to:v,calc:r4MinCalc(sku),why:String(why||'').slice(0,120)}]);db.r4MinPrice[sku]={price:v,by:cr7Uid(),at:Date.now(),hist};
 opsAudit('r4MinAudit',sku,[],{price:old.price},{price:v});persist();return{ok:true,price:trMinPrice(sku)}}
const R4_SFX={tester:'(Tester)',gift:'(ของแถม)',sample:'(ตัวอย่าง)',kol:'(KOL รีวิว)',affiliate:'(Affiliate)'};   // goes to TRCLOUD as text
trSuffix=function(o,l){return r4Sale(l)?'':' '+(R4_SFX[r4FreeType(o,l)]||R4_SFX.tester)};
const r4TrDocB=trDocType;trDocType=function(o){if(o&&o.draft&&o.draft.a1&&o.draft.docType)return o.draft.docType;const ty=r4DocType(o);return ty||r4TrDocB(o)};
const r4TrApplyB=trApply;trApply=function(M,o){const ty=M.d?(M.docType||trDocType(o)):trDocType(o);
 if(ty==='ST'){const o2=Object.assign({},o,{draft:Object.assign({},o.draft||{},{docType:'TS',a1:(o.draft||{}).a1||{}})});r4TrApplyB(M,o2);if(!M.d){M.title='jdST';M.book=String(M.book||'').split('_')[0]+'_ST'}M.r4ST=true}else r4TrApplyB(M,o);
 const src=getOrderLines(o);M.lines.forEach((l,i)=>{const s=src[i];if(s&&!r4Sale(s)){l.freeType=r4FreeType(o,s);l.refValue=Math.round((l.refPrice||l.price||0)*l.qty*100)/100;if(l.kindKey==='trK_free')l.kindKey='r4K_'+l.freeType}});M.r4Case=r4Case(o);return M};
/* line type through Draft / Submit / document: free lines stay lineType 'tester' inside (every old check treats them as free) · the type rides on freeType / o.r4ft */
const r4DraftNewB=cr7DraftNew;cr7DraftNew=function(o){const d=r4DraftNewB(o),src=getOrderLines(o);d.lines.forEach((l,i)=>{const s=src[i];if(s&&!r4Sale(s)){l.freeType=r4FreeType(o,s)}});return d};
function r4KeepFt(o){if(!o)return;const ft=Object.assign({},o.r4ft||{});[...getOrderLines(o),...((o.draft&&o.draft.lines)||[])].forEach(l=>{if(!r4Sale(l)&&l.freeType&&l.freeType!=='tester')ft[l.sku]=l.freeType});if(Object.keys(ft).length)o.r4ft=ft}
const r4DraftSaveB=cr7DraftSave;cr7DraftSave=function(o,d){if(o&&d&&Array.isArray(d.lines))d.lines.forEach(l=>{if(l.freeType&&l.freeType!=='tester'&&!r4Sale(l)){o.r4ft=Object.assign({},o.r4ft,{[l.sku]:l.freeType})}});
 if(o&&d&&Array.isArray(d.lines)&&d.lines.length&&cr7Kind(o)!=='nonsale'&&!d.lines.some(r4Sale))return r4DraftFree(o,d);   // D4 · free lines only on a sale flow = Case 2 (TS / ST)
 const r=r4DraftSaveB.apply(this,arguments);r4KeepFt(o);return r};
function r4DraftFree(o,d){if(!cr7CanDraft(o))return{ok:false,error:'denied'};if(!r4DocType(o))return{ok:false,error:'cr7NoKind'};if(!cr7LiveStage1(o))return{ok:false,error:'cr7NotStage1'};
 const lines=d.lines.map(l=>Object.assign({sku:String(l.sku||'').trim(),qty:Number(l.qty),price:0,lineType:'tester'},l.freeType?{freeType:l.freeType}:{}));
 if(!lines.every(l=>!!opsMaster(l.sku)&&Number.isSafeInteger(l.qty)&&l.qty>=1&&l.qty<=1e5))return{ok:false,error:'cr7DraftBad'};const due=String(d.dueDate||'');if(due&&!/^\d{4}-\d{2}-\d{2}$/.test(due))return{ok:false,error:'cr7DraftBad'};
 const had=!!o.draft;o.draft={docType:r4DocType(o),lines,ref:String(d.ref||'').slice(0,80),dueDate:due,time:Date.now(),actor:session?session.role:'system'};orderEvent(o,'cr7EvDraft',t('r4Case2')+' · '+lines.length+(had?' (edit)':''));r4KeepFt(o);persist();return{ok:true,draft:o.draft}}

/* ---------------------------------------------------------------- D5 · codes: OR-{MT|MC|TT|EC|OC|NS}-YYMM-#### · D-{IV|SO|ST|TS}-YYMM-#### */
const R4_CH={'mt-outright':'MT','mt-consign':'MC',tt:'TT',online:'EC',marketplace:'EC',direct:'OC',nonsale:'NS'};
function r4Code(prefix,time){const yymm=trYYMM(time||Date.now()),key=prefix+'-'+yymm;db.r4Seq||={};
 if(db.r4Seq[key]==null){let m=0;const re=new RegExp('^'+key.replace(/[-]/g,'\\-')+'-(\\d{4})$');(db.orders||[]).forEach(o=>{const x=re.exec(o.id||'')||re.exec((o.draft&&o.draft.no)||'');if(x)m=Math.max(m,+x[1])});db.r4Seq[key]=m}
 db.r4Seq[key]++;return key+'-'+String(db.r4Seq[key]).padStart(4,'0')}
let r4OrHint=null;
const r4TrNoB=trNo;trNo=function(prefix,time){if(prefix==='OR'&&r4OrHint)return r4Code('OR-'+r4OrHint,time);return r4TrNoB(prefix,time)};
const r4NewOrderB=cr7NewOrder;cr7NewOrder=function(pid,lines,extra){const k=cr7Kind(Object.assign({partner:pid},extra||{}));r4OrHint=R4_CH[k]||null;try{const o=r4NewOrderB.apply(this,arguments);if(o){const ft={};(lines||[]).forEach(l=>{if(l.freeType&&l.freeType!=='tester'&&(l.lineType||'sale')!=='sale')ft[l.sku]=l.freeType});if(Object.keys(ft).length)o.r4ft=ft}return o}finally{r4OrHint=null}};
function r4DraftNo(o){if(!o||!o.draft)return'';if(!o.draft.no){const ty=String(o.draft.docType||r4DocType(o)||'IV').replace('-consign','');o.draft.no=(db.r4DraftKeyed&&db.r4DraftKeyed[o.id+'|'+ty])||r4Code('D-'+ty,Date.now());db.r4DraftKeyed||={};db.r4DraftKeyed[o.id+'|'+ty]=o.draft.no}return o.draft.no}
trDraftNo=function(o){return false};   // the Draft and its number come from Approve 1 (R4) — never from saving lines

/* ---------------------------------------------------------------- E · stage (R4 page 8) */
cr7Stage=function(o){if(!o)return null;
 if(o.status==='cancelled')return'closed';
 if(['completed','returned'].includes(o.status)||['delivered','returned'].includes(o.ship))return 6;
 if(o.ship==='shipped')return 5;
 if(orderDoc(o))return 4;
 if(cr7SoActive(o))return 3;   // v1.6 SO request still open
 if(cr7SubmitOk(o)||cr7LegacyChecked(o))return o.draft&&o.draft.a1?3:2;
 return 1};
function r4Sub4(o){if(cr7Stage(o)!==4)return'';if(o.shippop&&o.shippop.no)return'booked';if(o.ship==='ready')return'packed';return'pick'}   // WMS ready = packed · Shippop number = truck booked

/* ---------------------------------------------------------------- A · holds: lock at Submit · expiry · used at any document */
cr7Hold=function(o,why){const live=cr7OrderHolds(o.id,true).filter(h=>h.state==='reserved'||h.state==='locked'),keep=o.r4&&o.r4.back&&o.r4.lockStart&&live.length?o.r4.lockStart:null;
 live.forEach(h=>cr7HoldEvent(h,'released','resubmit'));
 const now=Date.now(),start=keep||now,exp=r4AddBiz(start,r4Set().lockDays),p=partner(o.partner),ns=cr7Kind(o)==='nonsale',made=[];
 o.r4=Object.assign({},o.r4,{lockStart:start,lockExp:exp});
 getOrderLines(o).forEach((l,i)=>{const q=+l.qty||0;if(q<=0)return;const free=ns||!r4Sale(l);db.cr7HoldSeq=(db.cr7HoldSeq||0)+1;
  const h={id:'QH-'+String(db.cr7HoldSeq).padStart(5,'0'),orderId:o.id,line:i,partner:o.partner,sku:l.sku,month:cr7HoldMonth(),kind:free?'nonsale':'sale',nonsaleType:ns?o.nsType:free?(p&&p.type==='TT'?'testerTT':'testerMT'):null,freeType:free?r4FreeType(o,l):null,qty:q,state:'locked',expiresAt:exp,time:now,events:[{at:now,from:null,to:'locked',by:(session&&session.role)||'system',note:why||'submit'}]};
  cr7Holds().push(h);made.push(h)});
 cr7HoldBump();orderEvent(o,'cr7EvHold',made.map(h=>`${h.sku}${h.kind==='nonsale'?' ('+t('r4LT_'+(h.freeType||'tester'))+')':''} ${h.qty}`).join(', '));return made};
/* any document made by TRCLOUD = Q-used (a smaller quantity goes back to free) · the next document of the same order cuts nothing again */
const r4ApplyB=cr7ApplyDoc;cr7ApplyDoc=function(o,type,no){const had=orderDoc(o),d=r4ApplyB.apply(this,arguments);if(had||!d)return d;
 const src=getOrderLines(o);(d.lines||[]).forEach((l,i)=>{const s=src[i];if(s&&!r4Sale(s)){l.lineType='tester';l.freeType=r4FreeType(o,s);l.refValue=Math.round(trMinPrice(l.sku)*l.qty*100)/100}});
 if(type==='TS'||type==='ST'){d.tsValue=src.reduce((s,l)=>s+(+l.qty||0)*trMinPrice(l.sku),0);d.priceBasis='minSale'}
 d.r4Case=r4Case(o);if(o.draft&&o.draft.no)d.draftNo=o.draft.no;
 if(cr7Kind(o)!=='marketplace'&&cr7OrderHolds(o.id).some(h=>h.state==='reserved'||h.state==='locked')){d.cr7Hold=true;cr7Use(o.id,d.lines,type+' '+no)}
 o.r4=Object.assign({},o.r4,{usedAt:Date.now()});return d};
function r4Release(o,reason){const hs=cr7OrderHolds(o.id).filter(h=>h.state==='reserved'||h.state==='locked');hs.forEach(h=>cr7HoldEvent(h,'released',reason));if(hs.length)orderEvent(o,'cr7EvRelease',reason);return hs.length}
function r4Expire(o,now){const st=cr7Stage(o),n=r4Release(o,'expired');o.submit=Object.assign({},o.submit,{result:'expired',expiredAt:now});o.confirmed=false;
 if(o.draft){delete o.draft.a1;delete o.draft.no}o.r4=Object.assign({},o.r4,{expired:{at:now,stage:st},back:null});
 orderEvent(o,'r4EvExpired',tp('r4EvExpired',{d:r4Set().lockDays,who:r4SubBy(o)||'—'}));return n}
/* A6 · old data → R4 (runs on every sweep · touches only pre-R4 shapes, so it is safe to run again) */
function r4Migrate(now){let n=0;const H=cr7Holds(),by=new Map();H.forEach(h=>{if(h.state==='reserved'||h.state==='locked'){if(!by.has(h.orderId))by.set(h.orderId,[]);by.get(h.orderId).push(h)}});
 by.forEach((hs,id)=>{const o=cr7OrderById(id);if(!o)return;const k=cr7Kind(o);
  if(k==='marketplace'){hs.forEach(h=>{if(h.state==='reserved'){cr7HoldEvent(h,'locked','R4');n++}});return}
  const d=orderDoc(o);if(d){if(o.status!=='cancelled'){d.cr7Hold=true;cr7Use(id,d.lines,'R4 · '+(d.invoice||d.so||'doc'));orderEvent(o,'r4EvMigrate','Q-ใช้แล้ว');n++}return}
  if(o.r4&&o.r4.lockStart)return;   // already R4
  const wasLocked=hs.some(h=>h.state==='locked');hs.forEach(h=>{if(h.state==='reserved')cr7HoldEvent(h,'locked','R4')});
  const exp=r4AddBiz(now,r4Set().lockDays);hs.forEach(h=>{h.expiresAt=exp});o.r4=Object.assign({},o.r4,{lockStart:now,lockExp:exp,subBy:o.cr7By||'',migrated:true});
  if(wasLocked&&cr7SubmitOk(o)){if(!o.draft)o.draft=cr7DraftNew(o);o.draft.docType=r4DocType(o)||o.draft.docType;delete o.draft.no;o.draft.a1={by:'R4',role:'system',at:now,migrated:true};r4DraftNo(o)}
  else if(o.draft){delete o.draft.no;delete o.draft.a1}
  orderEvent(o,'r4EvMigrate',wasLocked?'Stage 3':'Stage 2');n++});
 (db.orders||[]).forEach(o=>{if(o.draft&&o.draft.no&&!o.draft.a1&&!orderDoc(o)){delete o.draft.no;n++}
  if(o.acctReturned&&!orderDoc(o)&&liveOrder(o)){o.r4=Object.assign({},o.r4,{back:{by:o.acctReturned.by||'',at:o.acctReturned.at||now,reason:o.acctReturned.reason||'',stage:cr7Stage(o)}});delete o.acctReturned;n++}
  if(o.handoff&&!o.submit&&cr7Kind(o)==='tt'){delete o.handoff;n++}});
 return n}
cr7QuotaSweep=function(now){if(cr7SweepBusy||!db||!Array.isArray(db.orders))return 0;cr7SweepBusy=true;let n=0;
 try{now=now||Date.now();n+=r4Migrate(now);const by=new Map();cr7Holds().forEach(h=>{if(h.state==='reserved'||h.state==='locked'){if(!by.has(h.orderId))by.set(h.orderId,[]);by.get(h.orderId).push(h)}});
  by.forEach((hs,id)=>{const o=cr7OrderById(id);
   if(!o||o.status==='cancelled'){if(o)cr7Release(id,'cancel');else hs.forEach(h=>cr7HoldEvent(h,'released','cancel'));n++;return}
   const k=cr7Kind(o),d=orderDoc(o);
   if(k==='marketplace'){if(cr7OutOfWh(o)){cr7Use(id,getOrderLines(o),'out');n++}return}
   if(d){d.cr7Hold=true;cr7Use(id,d.lines,'doc');n++;return}
   if(!liveOrder(o)){cr7Release(id,'cancel');n++;return}
   if(typeof soActiveForOrder==='function'&&soActiveForOrder(id))return;
   if(!cr7SubmitOk(o)){hs.forEach(h=>cr7HoldEvent(h,'released','changed'));orderEvent(o,'cr7EvRelease',t('cr7Rel_changed'));n++;return}
   const exp=r4Exp(o);if(exp&&exp<=now){r4Expire(o,now);n++}})}
 finally{cr7SweepBusy=false}
 return n};
lkNoExpiry=function(){return 0};

/* ---------------------------------------------------------------- B · who does Submit / Approve 1 / Approve 2 (R4 page 1.7 · 8) */
function r4ChOf(o){const k=cr7Kind(o);if(k==='mt-outright'||k==='mt-consign')return'MT';if(k==='tt')return'TT';if(k==='online'||k==='marketplace')return'Ecom';if(k==='direct')return'Direct';
 if(k==='nonsale'){if(typeof cr7NsIsKol==='function'&&cr7NsIsKol(o.nsType))return'Marcom';const g=typeof orgPartnerGroup==='function'?orgPartnerGroup(partner(o.partner)):null;return g||'MT'}return null}
function r4A1Who(o){const k=cr7Kind(o);if(k==='mt-outright'||k==='mt-consign')return r4Set().proxyMT?'adminMT':'salesMT';return{tt:'adminTT',online:'auto',direct:'adminDirect',nonsale:'admin'}[k]||'admin'}
function r4A2Who(o){const k=cr7Kind(o);if(r4Case(o)===1)return'acct';if(k==='direct')return'dir';if(k==='nonsale')return typeof cr7NsIsKol==='function'&&cr7NsIsKol(o.nsType)?'lead':'mgr';return k==='online'?'mgrEcom':'mgr'}
function r4CanSubmit(o){if(!o||!session||!canAccessOrder(o))return false;if(r4Root())return true;const r=session.role,k=cr7Kind(o);return(r==='salesRep'&&k==='tt'&&r4Grp()==='TT')}
const r4CanDraftB=cr7CanDraft;cr7CanDraft=function(o){if(r4Sys)return!!o;return r4CanDraftB(o)||r4CanSubmit(o)};
function r4CanA1(o){if(!o||!session||!canAccessOrder(o))return false;if(r4Root())return true;const r=session.role,g=r4Grp(),k=cr7Kind(o);
 if(k==='mt-outright'||k==='mt-consign')return(r==='salesRep'&&g==='MT')||(r4Set().proxyMT&&r==='salesAdmin'&&g==='MT');
 if(k==='tt')return r==='salesAdmin'&&g==='TT';if(k==='direct')return r==='salesAdmin'&&g==='Direct';if(k==='online')return r==='salesAdmin'&&g==='Ecom';
 if(k==='nonsale')return r==='salesAdmin'||r==='admin';return false}
function r4CanA2(o){if(!o||!session||!canAccessOrder(o))return false;if(r4Root())return true;const r=session.role,g=r4Grp(),w=r4A2Who(o),ch=r4ChOf(o);
 if(w==='acct')return r==='finance';if(w==='dir')return r==='director';if(w==='lead')return r==='marcomLead';if(w==='mgrEcom')return r==='manager'&&g==='Ecom';
 return r==='manager'&&(!g||g===ch||ch==='Marcom')}
function r4ProxyNow(o){return!!o&&r4Set().proxyMT&&!!session&&session.role==='salesAdmin'&&r4Grp()==='MT'&&['mt-outright','mt-consign'].includes(cr7Kind(o))}

/* ---------------------------------------------------------------- B · Submit (check + lock) · Approve 1 · Approve 2 · send back · reject */
const r4SubB=cr7SubmitDomain;cr7SubmitDomain=function(o){const r=r4SubB.apply(this,arguments);
 if(r&&r.ok&&o){o.r4=Object.assign({},o.r4);
  if(r.result==='pass'){o.r4.subBy=r4Sys?(o.r4.subBy||o.cr7By||'system'):cr7Uid();o.r4.subAt=Date.now();delete o.r4.back;delete o.r4.expired;delete o.r4.borrowWait;
   if(o.draft&&!orderDoc(o)){delete o.draft.a1;delete o.draft.no}
   if(!r4Sys&&r4ProxyNow(o)&&cr7Stage(o)===2){const a=r4A1(o,{proxy:true});if(a.ok)r.proxy=true}
   r.stage=cr7Stage(o)}
  persist()}
 return r};
function r4A1(o,opt){opt=opt||{};if(!o||!liveOrder(o)||cr7Stage(o)!==2)return{ok:false,error:'r4NotS2'};
 if(!opt.proxy&&!opt.sys){if(!r4CanA1(o))return{ok:false,error:'denied'};if(!r4Root()&&r4SubBy(o)&&r4SubBy(o)===cr7Uid()&&!r4ProxyNow(o))return{ok:false,error:'r4Self'}}
 if(o.r4&&o.r4.back)return{ok:false,error:'r4WaitOwner'};
 if(!o.draft)o.draft=cr7DraftNew(o);o.draft.docType=r4DocType(o)||o.draft.docType;delete o.draft.no;
 o.draft.lines=(o.draft.lines||[]).map((l,i)=>{const s=getOrderLines(o)[i]||l;return r4Sale(l)?l:Object.assign({},l,{freeType:r4FreeType(o,s),refValue:Math.round(trMinPrice(l.sku)*(+l.qty||0)*100)/100})});
 o.draft.a1={by:opt.sys?'system':cr7Uid(),role:opt.sys?'system':session.role,at:Date.now(),proxy:!!opt.proxy};r4DraftNo(o);
 orderEvent(o,'r4EvA1',(opt.proxy?t('r4Proxy')+' · ':'')+o.draft.no+' · '+t(r4Case(o)===1?'r4Case1':'r4Case2'));persist();return{ok:true,no:o.draft.no,stage:cr7Stage(o)}}
function r4Issue(o,ty){const cmd={IV:'iv.create',TS:'ts.create',ST:'st.create'}[ty]||'so.create',free=ty==='TS'||ty==='ST';
 const payload={orderId:o.id,partnerCode:o.partner,poRef:(o.draft&&o.draft.ref)||o.externalId||'',draftNo:(o.draft&&o.draft.no)||'',docCase:r4Case(o),
  lines:getOrderLines(o).map(l=>{const sale=r4Sale(l)&&!free;return{sku:l.sku,qty:l.qty,price:free?trMinPrice(l.sku):sale?l.price:0,lineType:l.lineType||'sale',freeType:r4FreeType(o,l),...(sale||free?{}:{refValue:Math.round(trMinPrice(l.sku)*l.qty*100)/100})}}),
  vat:o.vat,reviewedBy:session?session.role:'system',...(cmd==='so.create'?{soType:ty==='SO-consign'?'consign':'online'}:{}),...(free?{priceBasis:'minSale',nonsaleType:o.nsType||'',campaign:o.campaign||''}:{})};
 const r=cr7Send(cmd,payload,cmd+':'+o.id,o.id);if(r.ok){const d=cr7ApplyDoc(o,ty,r.no);persist();return{ok:true,no:r.no,doc:d,already:!!r.already}}
 orderEvent(o,'cr7EvStuck',r.error);persist();return{ok:false,error:'cr7Stuck',code:r.error,job:r.job}}
function r4A2(o){if(!o||!liveOrder(o))return{ok:false,error:'required'};
 if(typeof cr7OnlineIvReady==='function'&&cr7OnlineIvReady(o)){if(!r4CanA2(o)&&!(session&&session.role==='finance'))return{ok:false,error:'denied'};const r=cr7OnlineIV(o);if(r.ok){o.r4=Object.assign({},o.r4,{a2:{by:cr7Uid(),role:session.role,at:Date.now()}});persist()}return r}
 if(cr7Stage(o)!==3||!o.draft||!o.draft.a1)return{ok:false,error:'r4NotS3'};if(!r4CanA2(o))return{ok:false,error:'denied'};
 if(!r4Root()&&o.draft.a1.by===cr7Uid())return{ok:false,error:'r4Self'};if(o.r4&&o.r4.back)return{ok:false,error:'r4WaitOwner'};
 const ty=o.draft.docType||r4DocType(o);if(!ty)return{ok:false,error:'cr7NoKind'};const r=r4Issue(o,ty);
 if(r.ok){o.r4=Object.assign({},o.r4,{a2:{by:cr7Uid(),role:session.role,at:Date.now()}});o.cr7Review={tab:'a2',by:cr7Uid(),at:Date.now()};orderEvent(o,'r4EvA2',String(ty).replace('-consign','')+' '+r.no);persist()}
 return r}
cr7Issue=function(o){return r4A2(o)};
cr7CanIssue=function(o){return r4CanA2(o)};
cr7IssueReady=function(o){return!!o&&liveOrder(o)&&!orderDoc(o)&&!cr7SoActive(o)&&cr7Stage(o)===3};
function r4Back(o,reason){reason=String(reason||'').trim();if(!reason)return{ok:false,error:'r4NeedReason'};const s=cr7Stage(o);if(s!==2&&s!==3)return{ok:false,error:'r4NotS2'};
 if(!(s===2?r4CanA1(o):r4CanA2(o)))return{ok:false,error:'denied'};o.r4=Object.assign({},o.r4,{back:{by:cr7Uid(),role:session.role,at:Date.now(),reason:reason.slice(0,300),stage:s}});
 orderEvent(o,'r4EvBack','A'+(s-1)+' · '+reason);persist();return{ok:true,stage:cr7Stage(o)}}
function r4Reject(o,reason){reason=String(reason||'').trim();if(!reason)return{ok:false,error:'r4NeedReason'};const s=cr7Stage(o);if(s!==2&&s!==3)return{ok:false,error:'r4NotS2'};
 if(!(s===2?r4CanA1(o):r4CanA2(o)))return{ok:false,error:'denied'};const n=r4Release(o,'reject');o.status='cancelled';o.cancelReason=reason.slice(0,300);o.r4=Object.assign({},o.r4,{rejected:{by:cr7Uid(),role:session.role,at:Date.now(),reason:reason.slice(0,300),stage:s,released:n}});
 if(o.draft){delete o.draft.a1}orderEvent(o,'r4EvReject','A'+(s-1)+' · '+reason);persist();return{ok:true,released:n}}
/* a sent-back order is edited at stage 2 / 3 (lock stays) — the Draft dialog opens for it */
const r4Live1B=cr7LiveStage1;cr7LiveStage1=function(o){return r4Live1B(o)||(!!o&&!!o.r4&&!!o.r4.back&&liveOrder(o)&&!orderDoc(o)&&[2,3].includes(cr7Stage(o)))};
/* demo: "จำลองเลยเวลา" — the lock runs out now */
function r4SimExpire(o){if(!o||!session||!(r4Root()||['director','admin'].includes(session.role)))return{ok:false,error:'denied'};const s=cr7Stage(o);if(s!==2&&s!==3)return{ok:false,error:'r4NotS2'};
 o.r4=Object.assign({},o.r4,{lockExp:Date.now()-1000});cr7QuotaSweep(Date.now());persist();return{ok:true,stage:cr7Stage(o)}}

/* ---------------------------------------------------------------- E4 · flags (R4 page 8) */
const r4FlagsB=cr7Flags;cr7Flags=function(o){const s=cr7Stage(o);let f=r4FlagsB(o).filter(k=>k!=='waitApproval'&&k!=='acctReturned'&&k!=='overdue');if(s==='closed')return f;
 if(s===1&&o.r4&&o.r4.expired&&(!o.submit||o.submit.result==='expired')){f=f.filter(k=>k!=='short');f.unshift('lockExpired')}
 if(s===1&&o.r4&&o.r4.borrowWait&&(db.r4Borrows||[]).some(b=>b.orderId===o.id&&b.status==='pending'))f.unshift('borrow');
 if((s===2||s===3)&&o.r4&&o.r4.back)f.unshift('back');
 const exp=r4Exp(o);if((s===2||s===3)&&exp&&exp-Date.now()<864e5&&!(o.r4&&o.r4.back))f.push(s===2?'a1Late':'a2Late');
 const due=cr7Due(o);if(due&&typeof s==='number'&&s<=5&&opsDay()>due)f.push('overdue');
 return[...new Set(f)]};
['back','a1Late','a2Late','lockExpired','borrow'].forEach(k=>{dict.th['cr7Fl_'+k]=dict.th['r4Fl_'+k];dict.en['cr7Fl_'+k]=dict.en['r4Fl_'+k]});
const r4FlagRolesB=cr7FlagRoles;cr7FlagRoles=function(k,o){if(k==='back'||k==='lockExpired')return['salesAdmin','salesRep','marcom'];if(k==='a1Late')return['salesRep','salesAdmin'];if(k==='a2Late')return['finance','manager','marcomLead','director'];if(k==='borrow')return['manager','director'];return r4FlagRolesB(k,o)};

/* ---------------------------------------------------------------- C · Quota short: ① borrow from the next round · ② lower QTY · wait for stock · no Director Override */
cr7CanOverride=function(){return false};
cr7Override=function(){return{ok:false,error:'denied'}};
function r4NextMonth(m){const[y,mo]=String(m||cr7HoldMonth()).split('-').map(Number);const d=new Date(Date.UTC(y,mo,1));return d.toISOString().slice(0,7)}
function r4Borrows(){db.r4Borrows||=[];return db.r4Borrows}
/* the quota of a pair this round: + approved loans of this round · − loans taken from it the round before */
function r4LoanAdj(pid,sku,month){let v=0;for(const b of r4Borrows()){if(b.status!=='approved'||b.partner!==pid||b.sku!==sku)continue;if(b.month===month)v+=b.qty;if(b.next===month)v-=b.qty}return v}
const r4QuotaForB=quotaFor;quotaFor=function(pid,sku){const v=r4QuotaForB(pid,sku);if(typeof cr4Viewing==='function'&&cr4Viewing())return v;return v+r4LoanAdj(pid,sku,cr7HoldMonth())};
/* next round of a pair: approved allocations of next month − loans taken from it · if next month is not set yet, this round is the base (R4: "เช่น 20% ของ Quota เดือนหน้า") */
function r4NextQuota(pid,sku){const nx=r4NextMonth(cr7HoldMonth()),set=(db.allocations||[]).filter(a=>a.partner===pid&&a.sku===sku&&a.status==='approved'&&a.month===nx).reduce((s,a)=>s+a.qty,0);
 const base=set>0?set:r4QuotaForB(pid,sku);return{month:nx,set:set>0,base,loans:r4Borrows().filter(b=>b.partner===pid&&b.sku===sku&&b.next===nx&&b.status!=='rejected').reduce((s,b)=>s+b.qty,0)}}
function r4BorrowRows(o){const sub=o&&o.submit;if(!sub||sub.result==='pass')return[];return(sub.rows||[]).filter(r=>r.res!=='pass').map(r=>{const q=r.quota==null?0:r.quota,short=Math.max(0,r.need-q);return{sku:r.sku,lineType:r.lineType,need:r.need,quota:q,atp:r.atp,short,stockOk:r.atp>=r.need&&r.active!==false}})}
function r4BorrowAsk(o){if(!o||cr7Stage(o)!==1||!o.submit||o.submit.result==='pass')return{ok:false,error:'required'};if(!cr7CanDraft(o))return{ok:false,error:'denied'};
 const rows=r4BorrowRows(o).filter(r=>r.short>0);if(!rows.length)return{ok:false,error:'r4BorrowNone'};if(rows.some(r=>!r.stockOk))return{ok:false,error:'r4BorrowNoStock'};
 const pct=r4Set().borrowPct;for(const r of rows){const nq=r4NextQuota(o.partner,r.sku),cap=Math.floor(nq.base*pct/100);if(nq.loans+r.short>cap)return{ok:false,error:'r4BorrowLimit',msg:tp('r4BorrowLimit',{p:pct,n:n(cap)}),sku:r.sku}}
 r4Borrows().filter(b=>b.orderId===o.id&&b.status==='pending').forEach(b=>{b.status='replaced'});
 const ch=r4ChOf(o),cur=cr7HoldMonth(),made=rows.map(r=>{db.r4BorrowSeq=(db.r4BorrowSeq||0)+1;const b={id:'BR-'+String(db.r4BorrowSeq).padStart(4,'0'),orderId:o.id,partner:o.partner,ch,sku:r.sku,qty:r.short,month:cur,next:r4NextMonth(cur),status:'pending',by:cr7Uid(),role:session.role,at:Date.now(),approver:ch==='Marcom'?'lead':'mgr'};r4Borrows().push(b);return b});
 o.r4=Object.assign({},o.r4,{borrowWait:made.map(b=>b.id)});orderEvent(o,'r4EvBorrowReq',made.map(b=>`${b.sku} ${b.qty}`).join(', '));persist();return{ok:true,borrows:made}}
function r4CanBorrowDecide(b){if(!b||!session)return false;if(r4Root())return true;const r=session.role,g=r4Grp();if(b.approver==='lead')return r==='marcomLead'||r==='director';return r==='director'||(r==='manager'&&(!g||g===b.ch||(g==='Ecom'&&b.ch==='Ecom')))}
function r4BorrowDecide(id,ok,reason){const b=r4Borrows().find(x=>x.id===id);if(!b||b.status!=='pending')return{ok:false,error:'required'};if(!r4CanBorrowDecide(b))return{ok:false,error:'denied'};if(b.by===cr7Uid()&&!r4Root())return{ok:false,error:'r4Self'};
 const o=cr7OrderById(b.orderId);if(!ok){reason=String(reason||'').trim();if(!reason)return{ok:false,error:'r4NeedReason'};Object.assign(b,{status:'rejected',decidedBy:cr7Uid(),decidedAt:Date.now(),reason:reason.slice(0,200)});if(o){orderEvent(o,'r4EvBorrowNo',b.sku+' · '+reason);if(o.r4)delete o.r4.borrowWait}persist();return{ok:true}}
 Object.assign(b,{status:'approved',decidedBy:cr7Uid(),decidedAt:Date.now()});opsAudit('r4BorrowAudit',b.id,[b.partner],{status:'pending'},{status:'approved',qty:b.qty,next:b.next});
 let sub=null;if(o&&!r4Borrows().some(x=>x.orderId===o.id&&x.status==='pending')&&cr7Stage(o)===1&&o.draft){r4Sys=true;try{sub=cr7SubmitDomain(o)}finally{r4Sys=false}if(o.r4)delete o.r4.borrowWait;orderEvent(o,'r4EvBorrowOk',(sub&&sub.result)||'')}
 persist();return{ok:true,submit:sub,stage:o?cr7Stage(o):null}}

/* ---------------------------------------------------------------- B · the next step of an order (one plan for list · page · drawer) */
const r4PlanB=orderActionPlan;orderActionPlan=function(o){if(!o||!liveOrder(o))return r4PlanB(o);const s=cr7Stage(o),k=cr7Kind(o);
 if(k==='marketplace'||(o.legacyShipment&&!orderDoc(o)&&s===1))return r4PlanB(o);
 if(cr7Jobs(o).some(j=>j.status==='stuck')&&!orderDoc(o))return{action:'cr7Resend',label:'cr7Resend',reason:'cr7IssueWhy',allowed:r4CanA2(o)};
 const back=o.r4&&o.r4.back;
 if(s===1){if(k==='online')return r4PlanB(o);return{action:'cr7Draft',label:o.submit&&o.submit.result!=='pass'?'cr7SubmitAgain':r4ProxyNow(o)?'r4SubmitProxy':'r4Submit',reason:'cr7SubmitWhy',allowed:cr7CanDraft(o)}}
 if((s===2||s===3)&&back)return cr7CanDraft(o)?{action:'cr7Draft',label:'r4Fix',reason:'cr7SubmitWhy',allowed:true}:{action:null,label:'r4WaitOwner',reason:'cr7SubmitWhy'};
 if(s===2){if(k==='online')return r4PlanB(o);return r4CanA1(o)?{action:'cr7R4A1',label:'r4A1',reason:'cr7IssueWhy',allowed:true}:{action:null,label:'r4WaitA1_'+r4A1Who(o),reason:'cr7IssueWhy'}}
 if(s===3)return r4CanA2(o)?{action:'cr7R4A2',label:'r4A2',reason:'cr7IssueWhy',allowed:true}:{action:null,label:'r4WaitA2_'+r4A2Who(o),reason:'cr7IssueWhy'};
 if(s===4&&k==='online'&&typeof cr7OnlineIvReady==='function'&&cr7OnlineIvReady(o)&&r4CanA2(o))return{action:'cr7R4A2',label:'r4A2Iv',reason:'cr7IssueWhy',allowed:true};
 return r4PlanB(o)};
['th','en'].forEach(L=>{const w=dict[L];['salesMT','adminMT','adminTT','adminEcom','adminDirect','admin','auto','acct','mgr','mgrEcom','lead','dir'].forEach(k=>{w['r4WaitA1_'+k]=String(w.r4WaitA1).replace('{w}',w['r4Who_'+k]);w['r4WaitA2_'+k]=String(w.r4WaitA2).replace('{w}',w['r4Who_'+k])})});
const r4TransB=orderTransition;orderTransition=function(o,action,payload){if(action==='cr7R4A1')return r4A1(o);if(action==='cr7R4A2')return r4A2(o);return r4TransB.apply(this,arguments)};
const r4DoB=cr7Do;cr7Do=function(id,action){const o=db.orders.find(x=>x.id===id);if(o&&(action==='cr7R4A1'||action==='cr7R4A2')){if(!canAccessOrder(o))return toast(t('noAccessOrder'));const r=action==='cr7R4A1'?r4A1(o):r4A2(o);render();cr7Refresh(id);
  return toast(r.ok?(action==='cr7R4A1'?t('r4EvA1')+' · '+r.no:tp('cr7DocIssued',{no:r.no})):r.error==='cr7Stuck'?tp('cr7DocStuckMsg',{c:r.code}):t(r.error))}
 return r4DoB.apply(this,arguments)};

/* ---------------------------------------------------------------- B · flows that start elsewhere */
/* TT: Sales TT submits (no hand-over to Admin TT any more) · the create page keeps one click = order + check + lock */
if(typeof jeCreate==='function'){const r4JeCreateB=jeCreate;jeCreate=function(){const ft={};try{Object.entries((JE&&JE.lines)||{}).forEach(([sku,l])=>{if(l&&l.tester>0&&l.ft&&l.ft!=='tester')ft[sku]=l.ft})}catch(e){}
 const r=r4JeCreateB.apply(this,arguments);if(r&&r.ok&&r.order){const o=r.order;if(Object.keys(ft).length)o.r4ft=Object.assign({},o.r4ft,ft);if(o.handoff){delete o.handoff;o.events=(o.events||[]).filter(e=>e.key!=='cr7EvHandoff')}}return r}}
/* non-sale (Tester · KOL · Affiliate): the requester's request = Submit at once (Draft TS lines · check + lock) → Approve 1 Admin → Approve 2 budget owner */
if(typeof cr7NsRequest==='function'){const r4NsReqB=cr7NsRequest;cr7NsRequest=function(v){const r=r4NsReqB.apply(this,arguments);if(r&&r.ok&&r.order){const o=r.order;r4Sys=true;try{const d=cr7DraftSave(o,cr7DraftNew(o));if(d&&d.ok){const s=cr7SubmitDomain(o);r.result=s&&s.result}}finally{r4Sys=false}o.r4=Object.assign({},o.r4,{subBy:o.cr7By||cr7Uid()});persist()}return r}}
/* a single non-sale approval of 07f goes through Approve 2 now */
if(typeof cr7NsApprove==='function'){cr7NsApprove=function(o){return cr7Stage(o)===2?r4A1(o):r4A2(o)}}


/* ---------------------------------------------------------------- sample orders (ops-samples.js) walk the R4 steps: "stage 3" = Approve 1 done · "stage 4" = Approve 2 made the document */
let r4Smp=false;
if(typeof smpBuild==='function'){const r4SmpB=smpBuild;smpBuild=function(){r4Smp=true;try{return r4SmpB.apply(this,arguments)}finally{r4Smp=false}}}
const r4IssueAll=cr7Issue;cr7Issue=function(o){if(!r4Smp)return r4IssueAll(o);if(cr7Stage(o)===2)r4A1(o,{sys:true});if(cr7Mock().trcloud!=='ok'){const ty=(o.draft&&o.draft.docType)||r4DocType(o);return r4Issue(o,ty)}o.r4SmpPend=true;return{ok:true,pending:true}};
if(typeof fuMockWMS==='function'){const r4WmsB=fuMockWMS;fuMockWMS=function(id){const o=db.orders.find(x=>x.id===id);if(r4Smp&&o&&o.r4SmpPend&&cr7Stage(o)===3){delete o.r4SmpPend;r4Issue(o,(o.draft&&o.draft.docType)||r4DocType(o))}return r4WmsB.apply(this,arguments)}}
/* ---------------------------------------------------------------- the sweep runs now (migration of the saved data) */
try{if(db&&Array.isArray(db.orders)&&cr7QuotaSweep(Date.now()))persist()}catch(e){console.error('r4',e)}
