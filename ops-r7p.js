/* ops-r7p.js — v1.11.7 · one order panel · ERP-neutral documents · seed 10 per stage (asked 10 Dec 2026) — loaded after ops-r6i.js
   A · every way into an order (order no. · งานถัดไป · queue row · Home card · ?order=ID · old #o/ID) opens the one side panel; the Draft IV
       pop-up is gone. Stage 1–2 = มุมมองออเดอร์ (1 row per SKU: ขาย · ของแถม · Tester · Quota · ของพร้อมขาย · สถานะ) · Stage ≥ 3 = มุมมองเอกสาร
       (ERP layout) · one table at a time. Head (order · Flow · Case · customer · ฿ · stage) → stepper → ตอนนี้ → table → totals → document
       chain on one line → buttons in the bottom bar (A5). Width 50 % at Stage 1–2 · 65 % from Stage 3 · เปิดหน้ารายละเอียดเต็ม = the same
       panel at full width · ถัดไป › = the next order of the list / queue the panel was opened from. Overrides v1.11.1 A5 for the panel.
   B · no provider name in the UI: words go through r7pNeutral (dictionary · help · Excel export · a DOM safety net). The provider is named
       once, in ระบบที่เชื่อมต่อ (ERP_CONFIG). The panel calls erpDocument / createErpDocument; book · formula · prefix sit in ERP_ADAPTER.
       Document titles by type: SO · IV · ST · TS (R7P_DT).
   C · UAT seed: 10 orders in each of Stage 1–6 (60) + 2 cancelled, mixed as asked; quota holds follow the stage (locked 2–3 · used 4–6).
   D · orders page footer: ร่างออเดอร์ → รอตรวจออเดอร์ → รออนุมัติเอกสาร → รอจัดส่ง → กำลังจัดส่ง → ส่งถึงแล้ว
   Stage / lock / Quota cut / approve / price rules are not changed here: the panel calls the same domain functions the old buttons did. */
Object.assign(dict.th,{
 r7pF_mto:'MT ขายขาด',r7pF_mtc:'MT ฝากขาย',r7pF_tt:'TT',r7pF_on:'Online',r7pF_ns:'ไม่ขาย (Tester / KOL)',r7pF_ot:'Other',r7pF_mk:'Marketplace',r7pCase:'Case {n}',
 r7pSku:'SKU · ชื่อ',r7pC_sale:'ขาย',r7pC_gift:'ของแถม',r7pC_tester:'Tester',r7pC_kol:'KOL รีวิว',r7pC_sample:'ตัวอย่าง',r7pTotQ:'รวมชิ้น',r7pPrice:'ราคา/หน่วย',r7pValue:'มูลค่า ฿',
 r7pQuota:'Quota ช่องทาง',r7pAtp:'ของพร้อมขาย',r7pStatus:'สถานะ',r7pCheck:'เช็ก',r7pQ1:'ว่าง {f} →<br>หลัง Submit {a}',r7pQ2:'ล็อกแล้ว {n}',r7pQ4:'ใช้แล้ว {n}',r7pNoQ:'ไม่ใช้ Quota',
 r7pShort:'Quota ขาด {n}',r7pBorrow:'① ยืม',r7pCut:'② ลดเป็น {n}',r7pWaitS:'รอของ {n}',r7pOk:'พอ',r7pRef:'มูลค่าอ้างอิง ฿{v}',r7pLocked:'ราคาตาม Price List (แก้ไม่ได้)',
 r7pAdd:'เพิ่ม SKU / ชื่อ / Barcode',r7pAddBtn:'+ เพิ่ม',r7pRm:'ลบแถว',r7pHave:'มี SKU นี้ในออเดอร์แล้ว — ไปที่แถวเดิม',r7pNoSku:'ไม่พบ SKU นี้',
 r7pI_p:'คู่ค้า',r7pI_ref:'เอกสารอ้างอิง (PO)',r7pI_due:'กำหนดส่ง',r7pI_addr:'ที่อยู่จัดส่ง',r7pI_sales:'พนักงานขาย',r7pI_pool:'Quota ช่องทาง',
 r7pDisc:'ส่วนลด',r7pSum:'รวม',r7pVat:'VAT 7%',r7pNet:'สุทธิ',r7pChain:'ชุดเอกสาร',r7pChDraft:'ร่าง',
 r7pDd_SO:'ร่างเอกสาร Sales Order',r7pDc_SO:'เอกสาร Sales Order',r7pDd_IV:'ร่างเอกสาร Invoice',r7pDc_IV:'เอกสาร Invoice',
 r7pDd_ST:'ร่างเอกสาร Sales Order · สินค้าตัวอย่าง',r7pDc_ST:'เอกสาร Sales Order · สินค้าตัวอย่าง',r7pDd_TS:'ร่างเอกสาร Invoice · สินค้าตัวอย่าง',r7pDc_TS:'เอกสาร Invoice · สินค้าตัวอย่าง',
 r7pSub_SO:'ใบสั่งขาย',r7pSub_IV:'ใบแจ้งหนี้ / ใบกำกับภาษี',r7pOneDoc:'1 ออเดอร์ = 1 เอกสาร',r7pNotMade:'ยังไม่สร้างเอกสาร',r7pMade:'สร้างแล้ว {no}',r7pStuck:'ค้างสร้างเอกสาร',
 r7pType:'Type: {t}',r7pDocNoNote:'เลขเอกสารจริงออกเมื่ออนุมัติผ่าน',
 r7pC_salesP:'พนักงานขาย',r7pC_book:'สมุดเอกสาร',r7pC_proj:'โครงการ',r7pC_wh:'คลัง',
 r7pG_code:'รหัสคู่ค้า',r7pG_name:'ชื่อ',r7pG_ref:'เอกสารอ้างอิง',r7pG_org:'องค์กร',r7pG_branch:'สาขา',r7pG_formula:'สูตร',r7pG_issue:'วันที่ออกเอกสาร',r7pG_addr:'ที่อยู่',
 r7pG_days:'#จำนวนวัน',r7pG_due:'วันครบกำหนด',r7pG_email:'อีเมล',r7pG_phone:'โทรศัพท์',r7pG_tax:'เลขผู้เสียภาษี',r7pG_no:'เลขที่เอกสาร',
 r7pL_code:'รหัส',r7pL_item:'สินค้า',r7pL_qty:'จำนวน',r7pL_price:'ราคา',r7pL_disc:'ส่วนลด',r7pL_vat:'VAT',r7pL_amt:'มูลค่าก่อนภาษี',
 r7pFt_gift:'(ของแถม)',r7pFt_tester:'(Tester)',r7pFt_kol:'(KOL รีวิว)',r7pFt_affiliate:'(Affiliate)',r7pFt_sample:'(ตัวอย่าง)',
 r7pNote:'หมายเหตุ',r7pTerms:'เงื่อนไขการชำระเงิน',r7pFiles:'ไฟล์แนบ',r7pNoFiles:'ไม่มีไฟล์แนบ',
 r7pShip:'การจัดส่ง',r7pShipSub:'สถานะย่อย',r7pSs_pick:'รอหยิบ',r7pSs_packed:'แพ็กแล้ว · รอจองรถ',r7pSs_booked:'จองรถแล้ว · รอรับของ',r7pSs_transit:'กำลังจัดส่ง',r7pSs_done:'ส่งถึงแล้ว',
 r7pBookFail:'จองรถไม่สำเร็จ',r7pDelFail:'ส่งไม่สำเร็จ',r7pViewOrder:'ดูแบบออเดอร์ (รวมตาม SKU)',r7pViewDoc:'ดูแบบเอกสาร',
 r7pSubmit:'Submit · ตรวจ + ล็อก Quota',r7pSave:'บันทึกร่าง',r7pDel:'ลบร่าง',r7pDelSure:'ยืนยันลบร่าง?',r7pA1:'ตรวจแล้ว · สร้าง Draft',r7pA1So:'ตรวจแล้ว · สร้าง SO',
 r7pA2:'อนุมัติ · สร้างเอกสาร',r7pResend:'ส่งสร้างเอกสารใหม่',r7pBack:'ตีกลับ',r7pRej:'ปฏิเสธ',r7pNext:'ถัดไป ›',r7pFull:'เปิดหน้ารายละเอียดเต็ม',r7pFullOff:'กลับเป็นแผงข้าง',
 r7pWaitWho:'รอ {w}',r7pSaved:'บันทึกร่างแล้ว',r7pSubOk:'Submit ผ่าน · ล็อก Quota แล้ว → รอตรวจออเดอร์',r7pSubShort:'Quota / ของไม่พอ — เลือก ① ยืม หรือ ② ลด ในคอลัมน์สถานะ',
 r7pDeleted:'ลบร่างแล้ว',r7pNoNext:'ไม่มีออเดอร์ถัดไปในรายการนี้',r7pNoEdit:'ไม่มีรายการ — เพิ่ม SKU ก่อน',r7pErpProv:'ผู้ให้บริการ ERP: {p}',
 r7pSeedOk:'จัดออเดอร์ตัวอย่างใหม่แล้ว: Stage ละ 10 รายการ (60) + ยกเลิก 2',r7pSeedShort:'จัดออเดอร์ตัวอย่างได้ไม่ครบ — ลองอีกครั้งด้วยปุ่มสร้างตัวอย่างใหม่',
 orderPolicy:'ร่างออเดอร์ → รอตรวจออเดอร์ → รออนุมัติเอกสาร → รอจัดส่ง → กำลังจัดส่ง → ส่งถึงแล้ว',
 ol22Fixed:'จัดออเดอร์ตัวอย่างเดือนนี้ครบแล้ว: Stage ละ 10 รายการ (60) + ยกเลิก 2'});
Object.assign(dict.en,{
 r7pF_mto:'MT outright',r7pF_mtc:'MT consignment',r7pF_tt:'TT',r7pF_on:'Online',r7pF_ns:'Non-sale (Tester / KOL)',r7pF_ot:'Other',r7pF_mk:'Marketplace',r7pCase:'Case {n}',
 r7pSku:'SKU · name',r7pC_sale:'Sale',r7pC_gift:'Gift',r7pC_tester:'Tester',r7pC_kol:'KOL review',r7pC_sample:'Sample',r7pTotQ:'Total pcs',r7pPrice:'Unit price',r7pValue:'Value ฿',
 r7pQuota:'Channel quota',r7pAtp:'Sellable stock',r7pStatus:'Status',r7pCheck:'Check',r7pQ1:'free {f} →<br>after Submit {a}',r7pQ2:'locked {n}',r7pQ4:'used {n}',r7pNoQ:'No quota',
 r7pShort:'Quota short {n}',r7pBorrow:'① Borrow',r7pCut:'② Cut to {n}',r7pWaitS:'Waiting stock {n}',r7pOk:'OK',r7pRef:'Reference value ฿{v}',r7pLocked:'Price List price (locked)',
 r7pAdd:'Add SKU / name / barcode',r7pAddBtn:'+ Add',r7pRm:'Remove row',r7pHave:'This SKU is already in the order — jumped to its row',r7pNoSku:'SKU not found',
 r7pI_p:'Partner',r7pI_ref:'Reference (PO)',r7pI_due:'Due',r7pI_addr:'Ship-to address',r7pI_sales:'Salesperson',r7pI_pool:'Channel quota',
 r7pDisc:'Discount',r7pSum:'Sum',r7pVat:'VAT 7%',r7pNet:'Net',r7pChain:'Documents',r7pChDraft:'Draft',
 r7pDd_SO:'Draft Sales Order',r7pDc_SO:'Sales Order',r7pDd_IV:'Draft Invoice',r7pDc_IV:'Invoice',r7pDd_ST:'Draft Sales Order · samples',r7pDc_ST:'Sales Order · samples',
 r7pDd_TS:'Draft Invoice · samples',r7pDc_TS:'Invoice · samples',r7pSub_SO:'Sales order',r7pSub_IV:'Invoice / tax invoice',r7pOneDoc:'1 order = 1 document',r7pNotMade:'No document yet',
 r7pMade:'Created {no}',r7pStuck:'Document pending',r7pType:'Type: {t}',r7pDocNoNote:'The real document number comes with the approval',
 r7pC_salesP:'Salesperson',r7pC_book:'Document book',r7pC_proj:'Project',r7pC_wh:'Warehouse',
 r7pG_code:'Partner code',r7pG_name:'Name',r7pG_ref:'Reference',r7pG_org:'Organisation',r7pG_branch:'Branch',r7pG_formula:'Formula',r7pG_issue:'Issue date',r7pG_addr:'Address',
 r7pG_days:'# days',r7pG_due:'Due date',r7pG_email:'Email',r7pG_phone:'Phone',r7pG_tax:'Tax ID',r7pG_no:'Document no.',
 r7pL_code:'Code',r7pL_item:'Item',r7pL_qty:'Qty',r7pL_price:'Price',r7pL_disc:'Discount',r7pL_vat:'VAT',r7pL_amt:'Amount before VAT',
 r7pFt_gift:'(gift)',r7pFt_tester:'(Tester)',r7pFt_kol:'(KOL review)',r7pFt_affiliate:'(Affiliate)',r7pFt_sample:'(sample)',
 r7pNote:'Note',r7pTerms:'Payment terms',r7pFiles:'Attachments',r7pNoFiles:'No attachments',
 r7pShip:'Shipping',r7pShipSub:'Sub-status',r7pSs_pick:'To pick',r7pSs_packed:'Packed · to book',r7pSs_booked:'Booked · to pick up',r7pSs_transit:'In transit',r7pSs_done:'Delivered',
 r7pBookFail:'Booking failed',r7pDelFail:'Delivery failed',r7pViewOrder:'Order view (by SKU)',r7pViewDoc:'Document view',
 r7pSubmit:'Submit · check + lock quota',r7pSave:'Save draft',r7pDel:'Delete draft',r7pDelSure:'Delete the draft?',r7pA1:'Checked · create Draft',r7pA1So:'Checked · create SO',
 r7pA2:'Approve · create document',r7pResend:'Create the document again',r7pBack:'Send back',r7pRej:'Reject',r7pNext:'Next ›',r7pFull:'Open full page',r7pFullOff:'Back to side panel',
 r7pWaitWho:'Waiting for {w}',r7pSaved:'Draft saved',r7pSubOk:'Submit passed · quota locked → order review',r7pSubShort:'Quota / stock short — pick ① borrow or ② cut in the status column',
 r7pDeleted:'Draft deleted',r7pNoNext:'No next order in this list',r7pNoEdit:'No lines — add a SKU first',r7pErpProv:'ERP provider: {p}',
 r7pSeedOk:'Sample orders rebuilt: 10 per stage (60) + 2 cancelled',r7pSeedShort:'The sample orders are not complete — rebuild them from the samples button',
 orderPolicy:'Draft order → order review → document approval → to ship → in transit → delivered',
 ol22Fixed:'This month\'s sample orders are complete: 10 per stage (60) + 2 cancelled'});

/* ================================================================ B · ERP-neutral words · the provider sits behind ERP_CONFIG / ERP_ADAPTER */
const ERP_CONFIG={provider:'TRCLOUD'};   // the only place the provider is named — shown in ระบบที่เชื่อมต่อ as "ผู้ให้บริการ ERP: …"
const ERP_ADAPTER={
 book:(M,ty)=>(M&&M.book)||'—',                      // provider document book (MODERNTRADE_INV …)
 formula:(M)=>(M&&M.formula)||'—',                   // provider formula name
 prefix:ty=>({IV:'IV',SO:'SO',ST:'ST',TS:'TS',CN:'CN'}[ty]||ty)};
function erpDocument(o){const d=o&&orderDoc(o);if(!d)return null;return{type:r7pDocType(o),no:r7pDocNo(o),time:d.invoiceTime||d.time||null,ref:o.externalId||'',raw:d}}
/** create the order's document = the approval step (A2) the panel's main button runs at Stage 3 */
function createErpDocument(o){if(!o)return{ok:false,error:'required'};if(typeof r4A2==='function')return r4A2(o);return typeof cr7Issue==='function'?cr7Issue(o):{ok:false,error:'required'}}
const R7P_RX=/tr\s?cloud/i;
const R7P_TH=[[/ร่างเอกสารแบบ\s*TR\s?CLOUD/gi,'ร่างเอกสาร'],[/ยังไม่ส่ง\s*TR\s?CLOUD/gi,'ยังไม่สร้างเอกสาร'],[/TR\s?CLOUD\s*ออกเลขจริง[^·\n<]*/gi,'เลขเอกสารจริงออกเมื่ออนุมัติผ่าน'],
 [/ส่งใหม่\s*\(TR\s?CLOUD\)/gi,'ส่งสร้างเอกสารใหม่'],[/ค้างส่ง\s*TR\s?CLOUD/gi,'ค้างสร้างเอกสาร'],[/บันทึกใน\s*TR\s?CLOUD\s*แล้ว/gi,'สร้างเอกสารแล้ว'],
 [/TR\s?CLOUD\s*\(API เอกสาร\)/gi,'ERP (API เอกสาร)'],[/TR\s?CLOUD\s*\(document API\)/gi,'ERP (document API)'],[/TR\s?CLOUD\s*API/gi,'ERP API'],[/ระบบ\s*TR\s?CLOUD/gi,'ระบบ ERP'],[/TR\s?CLOUD/gi,'ระบบ ERP']];
const R7P_EN=[[/Resend\s*\(TR\s?CLOUD\)/gi,'Create the document again'],[/not sent to TR\s?CLOUD/gi,'no document yet'],[/TR\s?CLOUD\s*\(document API\)/gi,'ERP (document API)'],
 [/TR\s?CLOUD\s*API/gi,'ERP API'],[/the TR\s?CLOUD/gi,'the ERP'],[/TR\s?CLOUD/gi,'ERP']];
function r7pNeutral(s){if(typeof s!=='string'||!R7P_RX.test(s))return s;(/[฀-๿]/.test(s)?R7P_TH:R7P_EN).forEach(([re,v])=>{s=s.replace(re,v)});return s.replace(/ระบบ ระบบ ERP/g,'ระบบ ERP')}
function r7pNeutralDeep(x,d){if(d>5||x==null)return x;if(typeof x==='string')return r7pNeutral(x);if(Array.isArray(x)){for(let i=0;i<x.length;i++)x[i]=r7pNeutralDeep(x[i],d+1);return x}
 if(typeof x==='object')Object.keys(x).forEach(k=>{x[k]=r7pNeutralDeep(x[k],d+1)});return x}
function r7pNeutralDict(){['th','en'].forEach(L=>{const D=dict[L];if(D)Object.keys(D).forEach(k=>{if(typeof D[k]==='string'&&R7P_RX.test(D[k]))D[k]=r7pNeutral(D[k])})});if(typeof HP==='object'&&HP)r7pNeutralDeep(HP,0)}
r7pNeutralDict();
/* safety net: text put on screen by older templates (hard-coded words) */
const r7pSkip=n=>{const p=n.nodeType===1?n:n.parentElement;return!!(p&&p.closest&&p.closest('[data-erp-provider],script,style'))};
function r7pScrub(root){if(!root)return;try{const W=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:x=>R7P_RX.test(x.nodeValue)&&!r7pSkip(x)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}),L=[];
 while(W.nextNode())L.push(W.currentNode);L.forEach(x=>{x.nodeValue=r7pNeutral(x.nodeValue)});
 if(root.querySelectorAll)[root,...root.querySelectorAll('[title],[placeholder],[aria-label],[data-tip]')].forEach(el=>{if(!el.getAttribute||r7pSkip(el))return;['title','placeholder','aria-label','data-tip'].forEach(a=>{const v=el.getAttribute(a);if(v&&R7P_RX.test(v))el.setAttribute(a,r7pNeutral(v))})})}catch(e){}}
const r7pMo=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'){const x=m.target;if(R7P_RX.test(x.nodeValue||'')&&!r7pSkip(x))x.nodeValue=r7pNeutral(x.nodeValue);continue}
 m.addedNodes.forEach(x=>{if(x.nodeType===3){if(R7P_RX.test(x.nodeValue)&&!r7pSkip(x))x.nodeValue=r7pNeutral(x.nodeValue)}else if(x.nodeType===1&&R7P_RX.test(x.outerHTML||''))r7pScrub(x)})}
 if(R7P_RX.test(document.title))document.title=r7pNeutral(document.title)});
function r7pMoStart(){if(!document.body)return;r7pScrub(document.body);r7pMo.observe(document.body,{childList:true,subtree:true,characterData:true})}
if(document.body)r7pMoStart();else document.addEventListener('DOMContentLoaded',r7pMoStart);
/* Excel export: column names and cells */
if(typeof xlWrite==='function'){const r7pXlB=xlWrite;xlWrite=function(file,sheets){try{(sheets||[]).forEach(s=>{if(Array.isArray(s.headers))s.headers=s.headers.map(r7pNeutral);
 if(Array.isArray(s.rows))s.rows=s.rows.map(r=>Array.isArray(r)?r.map(c=>typeof c==='string'?r7pNeutral(c):c):r);if(s.name)s.name=r7pNeutral(s.name)})}catch(e){}return r7pXlB.apply(this,arguments)}}
/* ระบบที่เชื่อมต่อ: ERP (API เอกสาร) + the provider from the config (the one place it is named) */
if(typeof r5uConnHTML==='function'){const r7pConnB=r5uConnHTML;r5uConnHTML=function(){const h=r7pConnB.apply(this,arguments),tpl=document.createElement('template');tpl.innerHTML=h;
 tpl.content.querySelectorAll('[data-r5u-sys]').forEach(el=>{const v=el.getAttribute('data-r5u-sys');if(!R7P_RX.test(v))return;const nm=r7pNeutral(v).replace(/^ระบบ ERP/,'ERP');el.setAttribute('data-r5u-sys',nm);el.setAttribute('data-r7p-erp','');
  el.querySelectorAll('b,small,button').forEach(x=>{if(x.tagName==='BUTTON'){const a=x.getAttribute('aria-label');if(a)x.setAttribute('aria-label',nm)}else if(R7P_RX.test(x.textContent))x.textContent=x.tagName==='B'?nm:r7pNeutral(x.textContent)});
  el.insertAdjacentHTML('beforeend',`<small class="r7p-prov" data-erp-provider>${esc(tp('r7pErpProv',{p:ERP_CONFIG.provider}))}</small>`)});return tpl.innerHTML}}

/* ================================================================ A · the one order panel */
const R7P={edit:{},mode:{},list:null,full:false,cur:null,booted:false,del:null};
const R7P_SLOT={'mt-outright':'mto','mt-consign':'mtc',tt:'tt',online:'on',nonsale:'ns',direct:'ot',marketplace:'mk'};
const R7P_FT={sale:'sale',gift:'gift',tester:'tester',kol:'kol',affiliate:'kol',sample:'sample'};
const r7pM=v=>(Math.round((+v||0)*100)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const r7pO=id=>(db&&db.orders||[]).find(x=>x.id===id)||null;
function r7pSlot(o){return R7P_SLOT[cr7Kind(o)]||'mk'}
function r7pStageN(o){const s=cr7Stage(o);return s==='closed'?0:(+s||1)}
function r7pIsOther(o){return cr7Kind(o)==='direct'}
function r7pCaseN(o){return typeof r4Case==='function'?r4Case(o):1}
function r7pDocType(o){const k=cr7Kind(o),c=r7pCaseN(o);if(k==='mt-consign')return c===2?'ST':'SO';if(k==='online'||k==='marketplace')return'SO';if(k==='nonsale')return'TS';return c===2?'TS':'IV'}
function r7pDocNo(o){const d=orderDoc(o);if(!d)return'';const ty=r7pDocType(o);if(ty==='IV')return d.invoice||d.ivNo||'';if(ty==='TS')return d.tsNo||d.invoice||d.so||d.no||'';return d.so||d.stNo||d.tsNo||d.no||d.invoice||''}
function r7pDraftNo(o){return(o&&o.draft&&o.draft.no)||''}
function r7pStuck(o){try{return typeof cr7Jobs==='function'&&cr7Jobs(o).some(j=>j.status==='stuck')}catch(e){return false}}
function r7pCanEdit(o){return!!o&&cr7Stage(o)===1&&typeof cr7CanDraft==='function'&&cr7CanDraft(o)&&cr7LiveStage1(o)}
function r7pListPrice(o,sku){try{return typeof jeRefPrice==='function'?jeRefPrice(sku,partner(o.partner)):cr7ListPrice(sku)}catch(e){return cr7ListPrice(sku)}}
function r7pRefPrice(sku){try{return typeof trMinPrice==='function'?trMinPrice(sku):cr7ListPrice(sku)}catch(e){return 0}}
function r7pName(sku){const m=(typeof opsMaster==='function'?opsMaster(sku):null)||(typeof masterSku==='function'?masterSku(sku):null)||{};return m.name||''}
/** the free quota a Stage 1 order may take (its channel pool) — kept as a function so a test can set it */
function r7pFree(o,sku){try{if(typeof qpFreeOf==='function')return qpFreeOf(o.partner,sku);return cr7QuotaState(o.partner,sku).free}catch(e){return null}}
function r7pHeld(o,sku,states){try{return(cr7Holds()||[]).filter(h=>h.orderId===o.id&&h.sku===sku&&states.includes(h.state)).reduce((s,h)=>s+(+h.qty||0),0)}catch(e){return 0}}
function r7pSrcLines(o){return cr7Stage(o)===1&&o.draft&&Array.isArray(o.draft.lines)&&o.draft.lines.length?o.draft.lines:getOrderLines(o)}
function r7pLineType(o,l){if(r4Sale(l))return'sale';const ft=typeof r4FreeType==='function'?r4FreeType(o,l):(l.freeType||'tester');return R7P_FT[ft]||'tester'}
/** 1 row per SKU: ขาย · ของแถม · Tester · KOL · ตัวอย่าง (the stored lines stay 1 per SKU × type) */
function r7pRowsOf(o){const m=new Map();r7pSrcLines(o).forEach(l=>{const sku=String(l.sku||'');if(!sku)return;let r=m.get(sku);if(!r){r={sku,sale:0,gift:0,tester:0,kol:0,sample:0,price:null};m.set(sku,r)}
 const ty=r7pLineType(o,l);r[ty]+=(+l.qty||0);if(ty==='sale'&&r.price==null)r.price=+l.price||0});return[...m.values()].map(r=>Object.assign(r,{price:r.price==null?r7pListPrice(o,r.sku):r.price}))}
function r7pRows(o){const e=R7P.edit[o.id];return e&&r7pCanEdit(o)?e.rows:r7pRowsOf(o)}
function r7pEd(o){if(!R7P.edit[o.id])R7P.edit[o.id]={rows:r7pRowsOf(o).map(r=>Object.assign({},r))};return R7P.edit[o.id]}
function r7pCalc(o,rows,st0){const oth=r7pIsOther(o),st=st0||cr7Stage(o);return rows.map(r=>{const tot=r.sale+r.gift+r.tester+r.kol+r.sample,free=oth?null:r7pFree(o,r.sku),
 atp=typeof cr7Atp==='function'?cr7Atp(r.sku,o.id):null,after=free==null?null:free-tot,short=st===1&&after!=null&&after<0?-after:0,stock=st===1&&atp!=null&&atp<tot?tot-atp:0;
 const locked=r7pHeld(o,r.sku,['locked','reserved']),used=r7pHeld(o,r.sku,['used']);return Object.assign({},r,{tot,free,after,atp,short,stock,locked,used,val:r.sale*(+r.price||0)})})}
const R7P_COLS=['sale','gift','tester'],R7P_COLS_NS=['tester','kol','sample'];

/** A3 · มุมมองออเดอร์ — the same table for the panel (and the create page) */
function r7pOrderTable(o,opts){opts=opts||{};const st=opts.st||cr7Stage(o),edit=!!opts.edit,ns=opts.ns!=null?!!opts.ns:cr7Kind(o)==='nonsale',oth=r7pIsOther(o),R=r7pCalc(o,opts.rows||r7pRows(o),st);
 let cols=ns?R7P_COLS_NS.slice():R7P_COLS.slice();if(st!==1)cols=cols.filter(c=>R.some(r=>r[c]>0));   // Stage 2+: a column that is 0 in every row is hidden
 const last=st===1?'status':st===2?'check':'';
 const th=`<tr><th class="r7p-csku">${t('r7pSku')}</th>${cols.map(c=>`<th class="num" data-r7p-col="${c}">${t('r7pC_'+c)}</th>`).join('')}<th class="num">${t('r7pTotQ')}</th>${ns?'':`<th class="num">${t('r7pPrice')}${oth?'':' 🔒'}</th><th class="num">${t('r7pValue')}</th>`}<th class="r7p-cq">${t('r7pQuota')}</th><th class="num">${t('r7pAtp')}</th>${last?`<th class="r7p-cst" data-r7p-col="${last}">${t(last==='status'?'r7pStatus':'r7pCheck')}</th>`:''}</tr>`;
 const body=R.map(r=>{const nm=r7pName(r.sku),cell=c=>{const v=r[c];if(edit)return`<td class="num"><input type="number" min="0" step="1" inputmode="numeric" data-r7p-q="${esc(r.sku)}|${c}" value="${v}" aria-label="${esc(t('r7pC_'+c)+' '+r.sku)}"></td>`;
   const tip=c!=='sale'&&v>0?` title="${esc(tp('r7pRef',{v:r7pM(v*r7pRefPrice(r.sku))}))}"`:'';return`<td class="num"${tip} data-r7p-v="${c}">${v?n(v):'<span class="muted">0</span>'}</td>`};
  const price=ns?'':(edit&&oth?`<td class="num"><input type="number" min="0" step="0.01" data-r7p-pr="${esc(r.sku)}" value="${esc(String(r.price))}" aria-label="${esc(t('r7pPrice'))}"></td>`:`<td class="num" data-r7p-price title="${esc(oth?'':t('r7pLocked'))}">${r7pM(r.price)}</td>`)+`<td class="num" data-r7p-val>${r7pM(r.val)}</td>`;
  const q=typeof r8pQTag==='function'?r8pQTag(o,r,st):oth?`<span class="muted" data-r7p-noq>${t('r7pNoQ')}</span>`:st===1?`<span data-r7p-qf="${r.free==null?'':r.free}">${tp('r7pQ1',{f:r.free==null?'—':n(r.free),a:r.after==null?'—':`<b class="${r.after<0?'r7p-neg':''}">${n(r.after)}</b>`})}</span>`
   :st===2||st===3?`<span data-r7p-ql>${esc(tp('r7pQ2',{n:n(r.locked)}))}</span>`:`<span data-r7p-qu>${esc(tp('r7pQ4',{n:n(r.used)}))}</span>`;
  let last1='';if(last==='status'){const bits=[];if(r.short){bits.push(`<span class="r7p-warn" data-r7p-short="${r.short}">⚠ ${esc(tp('r7pShort',{n:n(r.short)}))}</span>`);
    if(edit)bits.push(`<span class="r7p-fix"><button type="button" class="r7p-mini" data-r7p-borrow="${esc(o.id)}">${t('r7pBorrow')}</button><button type="button" class="r7p-mini" data-r7p-cut="${esc(r.sku)}|${Math.max(0,r.tot-r.short)}">${esc(tp('r7pCut',{n:n(Math.max(0,r.tot-r.short))}))}</button></span>`)}
   if(r.stock)bits.push(`<span class="r7p-wait" data-r7p-stock="${r.stock}">⏳ ${esc(tp('r7pWaitS',{n:n(r.stock)}))}</span>`);if(!bits.length)bits.push(`<span class="r7p-okc" data-r7p-ok>✓ ${t('r7pOk')}</span>`);last1=`<td class="r7p-cst">${bits.join('')}</td>`}
  else if(last==='check'){const ok=oth||r.locked>=r.tot,atpOk=r.atp==null||r.atp>=0;last1=`<td class="r7p-cst" data-r7p-chk="${ok&&atpOk?'ok':'warn'}">${ok&&atpOk?'✓':`<span class="r7p-warn" title="${esc(tp('r7pQ2',{n:n(r.locked)}))}">⚠</span>`}</td>`}
  return`<tr data-r7p-row="${esc(r.sku)}"><td class="r7p-csku"><b>${esc(r.sku)}</b>${edit?`<button type="button" class="r7p-rm" data-r7p-rm="${esc(r.sku)}" aria-label="${esc(t('r7pRm'))}" title="${esc(t('r7pRm'))}">✕</button>`:''}<small>${esc(nm)}</small></td>${cols.map(cell).join('')}<td class="num" data-r7p-tot><b>${n(r.tot)}</b></td>${price}<td class="r7p-cq">${q}</td><td class="num${r.stock?' r7p-neg':''}" data-r7p-atp>${r.atp==null?'—':n(r.atp)}</td>${last1}</tr>`}).join('');
 const span=1+cols.length+1+(ns?0:2)+2+(last?1:0);
 const add=edit?`<tr class="r7p-addrow"><td colspan="${span}"><input type="text" list="r7pSkus" data-r7p-add placeholder="${esc(t('r7pAdd'))}" aria-label="${esc(t('r7pAdd'))}"><button type="button" data-r7p-addgo="${esc(o.id)}">${t('r7pAddBtn')}</button>${r7pSkuList()}</td></tr>`:'';
 return`<div class="tablewrap r7p-twrap"><table class="r7p-otable${edit?' r7p-edit':''}" data-r7p-table="order" data-r7p-cols="${cols.join(',')}"><thead>${th}</thead><tbody>${body||`<tr><td colspan="${span}" class="muted">${t('r7pNoEdit')}</td></tr>`}${add}</tbody></table></div>`}
let r7pSkuCache=null;
function r7pSkuList(){if(!r7pSkuCache){const L=(db.productMaster||[]).filter(m=>m&&m.sku&&m.active!==false).slice(0,600);r7pSkuCache=`<datalist id="r7pSkus">${L.map(m=>`<option value="${esc(m.sku)}">${esc((m.name||'')+(m.barcode?' · '+m.barcode:''))}</option>`).join('')}</datalist>`}return r7pSkuCache}
function r7pTotals(o){const ns=cr7Kind(o)==='nonsale';let sub=0,disc=0;if(R7P.edit[o.id]&&r7pCanEdit(o))sub=r7pCalc(o,r7pRows(o)).reduce((s,r)=>s+r.val,0);
 else{getOrderLines(o).forEach(l=>{disc+=+(l.disc||l.discount||0)});try{sub=orderTotals(o).sub}catch(e){sub=0}}
 const vat=ns?0:(+o.vat||0),tax=Math.round(sub*vat)/100;
 return`<dl class="r7p-tot" data-r7p-totals><div><dt>${t('r7pDisc')}</dt><dd>${r7pM(disc)}</dd></div><div><dt>${t('r7pSum')}</dt><dd data-r7p-sub>${r7pM(sub)}</dd></div><div><dt>${t('r7pVat')}</dt><dd>${r7pM(tax)}</dd></div><div class="r7p-net"><dt>${t('r7pNet')}</dt><dd data-r7p-net>฿${r7pM(sub+tax)}</dd></div></dl>`}
function r7pInfo(o){const p=partner(o.partner)||{};let M={};try{M=jdModel(o)}catch(e){}const due=cr7Due(o)||'',pool=r7pIsOther(o)?t('r7pNoQ'):(typeof qpCh==='function'?(qpCh(o.partner)||'—'):'—');
 const c=(k,v,cls)=>`<div${cls?` class="${cls}"`:''}><dt>${t(k)}</dt><dd>${v}</dd></div>`,dd=due?`${esc(typeof jdDate==='function'?jdDate(Date.parse(due+'T12:00:00+07:00')):due)}${typeof opsDays==='function'?(x=>` <small class="${x<0?'r7p-neg':'muted'}">(${x<0?L('เกิน '+(-x)+' วัน',(-x)+' d late'):x===0?L('วันนี้','today'):L('อีก '+x+' วัน','in '+x+' d')})</small>`)(opsDays(due)):''}`:'—';
 return`<dl class="r7p-info" data-r7p-info>${c('r7pI_p',`${esc(M.code||'')} · ${esc(p.name||o.customer||'—')}`)}${c('r7pI_ref',esc(o.externalId||'—'))}${c('r7pI_due',dd)}${c('r7pI_sales',esc(o.salesOwner||p.sales||'—'))}${c('r7pI_pool',esc(pool))}${c('r7pI_addr',esc(o.address||'—'),'r7p-span2')}</dl>`}

/** A4 · มุมมองเอกสาร — the ERP layout, read only */
function r7pDocView(o){let M={lines:[]};try{M=jdModel(o)}catch(e){}const ty=r7pDocType(o),no=r7pDocNo(o),made=!!no,stuck=r7pStuck(o),sn=r7pStageN(o),dno=r7pDraftNo(o);
 const title=made?`${t('r7pDc_'+ty)} ${no}`:t('r7pDd_'+ty),sub=t(/^(IV|TS)$/.test(ty)?'r7pSub_IV':'r7pSub_SO');
 const right=stuck&&!made?`<span class="pill bad" data-r7p-state="stuck">${esc(t('r7pStuck'))}</span>`:made?`<span class="pill good" data-r7p-state="made">${esc(tp('r7pMade',{no}))}</span>`:`<span class="pill warn" data-r7p-state="draft">${esc(t('r7pNotMade'))}</span>`;
 const chips=[['r7pC_salesP',M.sales],['r7pC_book',ERP_ADAPTER.book(M,ty)],['r7pC_proj',M.project],['r7pC_wh',M.wh]].map(([k,v])=>`<span><i>${esc(t(k))}</i>${esc(v||'—')}</span>`).join('');
 const c=(k,v,cls)=>`<div${cls?` class="${cls}"`:''}><dt>${esc(t(k))}</dt><dd>${esc(v==null||v===''?'—':String(v))}</dd></div>`,dt=x=>x&&typeof jdDate==='function'?jdDate(x):'—';
 const grid=[c('r7pG_code',M.code),c('r7pG_name',M.name,'r7p-span2'),c('r7pG_ref',M.refs),c('r7pG_org',M.org),c('r7pG_branch',M.branch),c('r7pG_formula',ERP_ADAPTER.formula(M,ty)),c('r7pG_issue',made?dt(M.issue):'—'),
  c('r7pG_addr',M.addr,'r7p-span2'),c('r7pG_days',M.days||'—'),c('r7pG_due',made?dt(M.due):'—'),c('r7pG_email',M.email),c('r7pG_phone',M.phone),c('r7pG_tax',M.taxId),c('r7pG_no',made?no:'—')].join('');
 const lines=(M.lines||[]).map((l,i)=>{const free=!!(l.tester||l.lineType==='tester'||(l.freeType&&l.freeType!=='sale')),ft=free?(R7P_FT[l.freeType]?(l.freeType==='affiliate'?'affiliate':R7P_FT[l.freeType]):'tester'):'';
  const tag=free?` <em class="r7p-ft" data-r7p-ft="${esc(ft)}">${esc(t('r7pFt_'+ft))}</em>`:'',ref=free&&l.refValue?` title="${esc(tp('r7pRef',{v:r7pM(l.refValue)}))}"`:'';
  return`<tr data-r7p-dl="${free?'free':'sale'}"${ref}><td>${i+1}</td><td>${esc(l.code||l.sku)}</td><td class="r7p-ditem"><small>${esc(l.barcode||'')}</small><span>${esc(l.name||'')}${tag}</span></td><td class="num">${n(l.qty)} <small>${esc(l.unit||'')}</small></td><td class="num" data-r7p-dprice>${r7pM(l.price)}</td><td class="num">${r7pM(l.disc||0)}</td><td class="num">${n(l.vat||0)}%</td><td class="num">${r7pM(l.amt)}</td></tr>`}).join('');
 const files=(M.files||[]).length?(M.files||[]).map(f=>`<span class="r7p-file">📎 ${esc(f.name)}</span>`).join(''):`<span class="muted">${t('r7pNoFiles')}</span>`;
 const tot=`<dl class="r7p-tot" data-r7p-totals><div><dt>${t('r7pDisc')}</dt><dd>${r7pM(M.disc)}</dd></div><div><dt>${t('r7pSum')}</dt><dd data-r7p-sub>${r7pM(M.sub)}</dd></div><div><dt>${t('r7pVat')}</dt><dd>${r7pM(M.tax)}</dd></div><div class="r7p-net"><dt>${t('r7pNet')}</dt><dd data-r7p-net>฿${r7pM(M.net)}</dd></div></dl>`;
 return`<section class="r7p-doc" data-r7p-doc data-r7p-dt="${ty}"><div class="r7p-dtop"><div class="r7p-dtl"><h3 data-r7p-title>${esc(title)}</h3>${made?'':`<span class="pill warn r7p-draft">Draft</span>`}<small class="r7p-dsub">${esc(sub)}</small>${!made&&dno?`<small class="r7p-dno" data-r7p-dno>${esc(dno)}</small>`:''}</div>${right}</div>
  <div class="r7p-drules"><span class="pill r7p-one">${esc(t('r7pOneDoc'))}</span><span class="r7p-dtype" data-r7p-dtype>${esc(tp('r7pType',{t:M.type||'—'}))}</span>${made?'':`<small class="muted">${esc(t('r7pDocNoNote'))}</small>`}</div>
  <div class="r7p-chips">${chips}</div><dl class="r7p-grid" data-r7p-grid>${grid}</dl>
  <div class="tablewrap r7p-twrap"><table class="r7p-dlines" data-r7p-table="doc"><thead><tr><th>#</th><th>${t('r7pL_code')}</th><th>${t('r7pL_item')}</th><th class="num">${t('r7pL_qty')}</th><th class="num">${t('r7pL_price')}</th><th class="num">${t('r7pL_disc')}</th><th class="num">${t('r7pL_vat')}</th><th class="num">${t('r7pL_amt')}</th></tr></thead><tbody>${lines}</tbody></table></div>
  <div class="r7p-dfoot"><div class="r7p-dnotes"><b>${t('r7pNote')}</b><p>${esc(o.internalNote||o.note||'—')}</p><b>${t('r7pTerms')}</b><p>${esc(M.terms||'—')}</p><b>${t('r7pFiles')}</b><div class="r7p-files">${files}</div></div>${tot}</div>
  ${sn>=4?r7pShipBox(o):''}<p class="r7p-switch"><button type="button" class="text-link" data-r7p-mode="order">${esc(t('r7pViewOrder'))}</button></p></section>`}
function r7pShipSub(o){const s=typeof r4sSt==='function'?r4sSt(o):null;if(!s)return'';return s==='packed'||s==='pick'||s==='booked'||s==='transit'||s==='done'?s:''}
function r7pShipBox(o){const sp=o.shippop||{},sub=r7pShipSub(o),keys=/^(cr7EvBook|cr7EvBookFail|cr7EvHook|fuEv|cr7EvPod|cr7EvClosed)/;
 const tl=(o.events||[]).filter(e=>keys.test(e.key||'')).slice(-6).map(e=>`<li><time>${esc(fmtDateTime(e.time))}</time> ${esc(t(e.key))}${e.detail?' · '+esc(e.detail):''}</li>`).join('');
 return`<section class="r7p-ship" data-r7p-ship><h4>${t('r7pShip')}</h4><dl><div><dt>${t('r7pShipSub')}</dt><dd data-r7p-sub-st="${sub}">${esc(sub?t('r7pSs_'+sub):'—')}${o.bookFail&&!sp.no?` <span class="pill bad">${t('r7pBookFail')}</span>`:''}${o.deliveryFail&&!o.deliveredAt?` <span class="pill bad">${t('r7pDelFail')}</span>`:''}</dd></div>
  <div><dt>Tracking</dt><dd>${esc(sp.no||o.tracking||'—')}${sp.courier||o.carrier?' · '+esc(sp.courier||o.carrier):''}</dd></div>${o.pod&&(o.pod.no||o.pod.at)?`<div><dt>POD</dt><dd>${esc(o.pod.no||fmtDateTime(o.pod.at))}</dd></div>`:''}</dl>${tl?`<ol class="r7p-stl">${tl}</ol>`:''}</section>`}
/** the document chain on one line: PO → ร่าง → Invoice / Sales Order → Tracking → CN */
function r7pChain(o){const d=orderDoc(o),ty=r7pDocType(o),no=r7pDocNo(o),iv=d&&(d.invoice||d.ivNo)||'',tr=(o.shippop&&o.shippop.no)||o.tracking||'',
 cn=(db.returns||[]).filter(r=>r.orderId===o.id&&(r.creditNo||r.cn)).map(r=>r.creditNo||r.cn).join(', '),lbl=/^(IV|TS)$/.test(ty)?'Invoice':'Sales Order';
 const it=[['PO',o.externalId,'data-r7p-go="poTicket"'],[t('r7pChDraft'),r7pDraftNo(o),'data-r7p-mode="doc"'],[lbl,no,'data-r7p-mode="doc"']];
 if(lbl==='Sales Order'&&iv&&iv!==no)it.push(['Invoice',iv,'data-r7p-mode="doc"']);it.push(['Tracking',tr,'data-r7p-go="workQueue"'],['CN',cn,'data-r7p-go="opsReturns"']);
 return`<div class="r7p-chain" data-r7p-chain><b>${t('r7pChain')}</b><span class="r7p-cl">${it.map(([k,v,a])=>v?`<button type="button" class="text-link" ${a} data-r7p-link="${esc(k)}">${esc(k)} ${esc(v)}</button>`:`<span class="muted" data-r7p-link="${esc(k)}">${esc(k)} —</span>`).join('<i>→</i>')}</span></div>`}
function r7pHead(o){const p=partner(o.partner)||{},sl=r7pSlot(o);let tot=0;try{tot=orderTotals(o).total||0}catch(e){}const key=cr7StageKey(o);
 return`<span class="r7p-h" data-r7p-head><span class="r7p-hid">${esc(t('cr6Orders'))} <span class="cr6-oid-t">${esc(o.id)}</span></span><span class="pill r7p-flow" data-r7p-flow="${sl}">${esc(t('r7pF_'+sl))}</span>${sl!=='mk'?`<span class="pill r7p-case" data-r7p-case="${r7pCaseN(o)}">${esc(tp('r7pCase',{n:r7pCaseN(o)}))}</span>`:''}<button type="button" class="text-link cr6-cust r7p-cust" data-cr6-cust="${esc((o.customer||'')+'|'+(o.phone||''))}">${esc(o.customer||p.name||'')}</button><b class="r7p-tot">฿${r7pM(tot)}</b><span class="pill r7p-stb" data-r7p-stage="${esc(String(cr7Stage(o)))}">${esc(t('st_'+key))}</span></span>`}
/** the body: stepper · ตอนนี้ · (info + order table + totals) or (document) · chain — what older layers add below stays */
function r7pCompose(o,h){const tpl=document.createElement('template');tpl.innerHTML=h;const R=tpl.content,tl=R.querySelector('ol[data-cr7-tl]'),now=R.querySelector('section[data-jn-now]');
 const sn=r7pStageN(o),mode=R7P.mode[o.id]||(sn>=3?'doc':'order'),edit=mode==='order'&&r7pCanEdit(o);
 const parts=[tl?tl.outerHTML:'',now?now.outerHTML:''];
 if(mode==='order'){parts.push(r7pInfo(o),r7pOrderTable(o,{edit}),r7pTotals(o));if(sn>=3)parts.push(`<p class="r7p-switch"><button type="button" class="text-link" data-r7p-mode="doc">${esc(t('r7pViewDoc'))}</button></p>`)}else parts.push(r7pDocView(o));
 parts.push(r7pChain(o));
 [...R.children].forEach(el=>{if(el===tl||el===now)return;if(el.matches('.cr6-ohead,section.jd,[data-cr7-quota],dl.cr7-docset,.tablewrap,h3,.cr6-acts'))return;parts.push(el.outerHTML)});
 return`<div class="r7p" data-r7p="${esc(o.id)}" data-r7p-st="${esc(String(cr7Stage(o)))}" data-r7p-mode="${mode}">${parts.join('')}</div>`}
const r7pHtmlB=cr6OrderHTML;cr6OrderHTML=function(o){const h=r7pHtmlB.apply(this,arguments);if(!o||!db)return h;try{return r7pCompose(o,h)}catch(e){console.warn('r7p panel',e);return h}};

/* A5 · the bottom bar */
function r7pWho(o){try{const w=typeof jnWho==='function'?jnWho(o):null;return w&&w.label?String(w.label):''}catch(e){return''}}
function r7pNextId(id){const L=R7P.list||[],i=L.indexOf(id);if(i<0)return null;for(let j=i+1;j<L.length;j++){const o=r7pO(L[j]);if(o&&(typeof canAccessOrder!=='function'||canAccessOrder(o)))return L[j]}return null}
function r7pFoot(o){const w=document.getElementById('cr6Drawer'),panel=w&&w.querySelector('.cr6-dw-panel'),body=w&&w.querySelector('.cr6-dw-body');if(!panel||!body)return;
 panel.querySelectorAll(':scope > .od28-foot').forEach(x=>x.remove());
 const acts=body.querySelector('[data-jn-now] .cr6-acts'),old=acts?[...acts.querySelectorAll('button')]:[];if(acts){const h=acts.previousElementSibling;if(h&&h.classList.contains('jn-h'))h.remove();acts.remove()}
 body.querySelectorAll('[data-od28-hint]').forEach(x=>x.remove());r7pTidyNow(body);
 const by=sel=>old.find(b=>b.matches(sel)),st=cr7Stage(o),id=esc(o.id),B=[],btn=(lbl,a,cls)=>`<button type="button" class="${cls||''}" ${a}>${esc(lbl)}</button>`;let main='';
 if(st===1){if(r7pCanEdit(o)){B.push(btn(R7P.del===o.id?t('r7pDelSure'):t('r7pDel'),`data-r7p-del="${id}"`,'quiet r7p-danger'),btn(t('r7pSave'),`data-r7p-save="${id}"`));main=btn(t('r7pSubmit'),`data-r7p-submit="${id}"`,'primary')}}
 else if(st===2||st===3){const a=by('[data-act="cr7R4A1"],[data-act="cr7R4A2"],[data-act="cr7Resend"],[data-act="cr7OnlineIV"]')||by('button.primary:not([data-cr6-full])');
  if(by('[data-r4-back]'))B.push(btn(t('r7pBack'),`data-r4-back="${id}"`));if(by('[data-r4-rej]'))B.push(btn(t('r7pRej'),`data-r4-rej="${id}"`));
  if(a){const act=a.dataset.act||'';a.textContent=act==='cr7R4A1'?(typeof r4bOneStep==='function'&&r4bOneStep(o)?t('r7pA1So'):t('r7pA1')):act==='cr7R4A2'?t('r7pA2'):act==='cr7Resend'?t('r7pResend'):a.textContent.trim();a.classList.add('primary');a.setAttribute('data-r7p-main','');main=a.outerHTML}
  if(r7pNextId(o.id))B.push(btn(t('r7pNext'),`data-r7p-next="${id}"`))}
 else old.filter(b=>!b.matches('[data-cr6-full],[data-cr7-cx-ask]')).sort((a1,b1)=>(a1.classList.contains('primary')?1:0)-(b1.classList.contains('primary')?1:0)).forEach(b=>B.push(b.outerHTML));
 const cx=by('[data-cr7-cx-ask]'),full=btn(R7P.full?t('r7pFullOff'):t('r7pFull'),`data-cr6-full="${id}"`,'quiet r7p-fullbtn'),who=!main&&!B.length&&st!==6&&st!=='closed'?r7pWho(o):'';
 const foot=document.createElement('div');foot.className='od28-foot r7p-foot';foot.setAttribute('data-od28-foot','');foot.setAttribute('data-r7p-foot','');
 foot.innerHTML=`<span class="od28-lbl">${who?`<span data-r7p-wait>${esc(tp('r7pWaitWho',{w:who}))}</span>`:esc(t('od28Next'))}</span>${full}${cx?cx.outerHTML:''}<span class="r7p-fsp"></span>${B.join('')}${main}`;panel.appendChild(foot)}
function r7pTidyNow(body){const now=body.querySelector('[data-jn-now]');if(!now)return;now.querySelectorAll('.jn-h').forEach(h=>{const tx=h.textContent.trim();const nx=h.nextElementSibling;
 if(tx===t('od28Next')||tx===t('jnNext')||!nx||nx.classList.contains('jn-h'))h.remove()});now.querySelectorAll('[data-cr7-docset],[data-jn-docs],.jn-docs').forEach(x=>{const h=x.previousElementSibling;if(h&&h.classList.contains('jn-h'))h.remove();x.remove()})}
function r7pFocusFoot(){const f=document.querySelector('#cr6Drawer [data-r7p-foot]');if(!f)return;f.classList.remove('r7p-flash');void f.offsetWidth;f.classList.add('r7p-flash');
 const b=f.querySelector('button.primary')||f.querySelector('button:not([data-cr6-full])');if(b)try{b.focus({preventScroll:true})}catch(e){}
 const body=document.querySelector('#cr6Drawer .cr6-dw-body');if(body)body.scrollTop=body.scrollHeight}

/* the drawer: rich head · width by stage · full page · URL ?order= */
const r7pDwB=cr6DwOpen;cr6DwOpen=function(opts){const key=String((opts&&opts.key)||''),o=key.startsWith('order:')?r7pO(key.slice(6)):null;if(o)opts=Object.assign({},opts,{title:r7pHead(o)});
 const r=r7pDwB.call(this,opts),w=document.getElementById('cr6Drawer');
 if(w){w.classList.toggle('r7p-on',!!o);w.classList.toggle('r7p-w65',!!o&&r7pStageN(o)>=3);w.classList.toggle('r7p-full',!!o&&R7P.full)}
 if(o)try{r7pFoot(o)}catch(e){console.warn('r7p foot',e)}return r};
function r7pPageIds(){const pg=document.getElementById('page'),out=[];if(!pg)return out;pg.querySelectorAll('[data-r6i-row],[data-r6i-border],[data-cr6-order],.order-id-link[data-order],[data-order]').forEach(el=>{const id=el.dataset.r6iRow||el.dataset.r6iBorder||el.dataset.cr6Order||el.dataset.order;if(id&&!out.includes(id))out.push(id)});return out}
function r7pUrl(id){try{const hash=/^#o\//.test(location.hash)||!location.hash?'#'+(typeof view==='string'&&view?view:'orders'):location.hash;history.replaceState(null,'',location.pathname+(id?'?order='+encodeURIComponent(id)+(R7P.full?'&full=1':''):'')+hash)}catch(e){}}
const r7pDrawerB=cr6OrderDrawer;cr6OrderDrawer=function(id,opts){opts=opts||{};
 if(!opts.r7pKeep){const ids=r7pPageIds();if(ids.includes(id))R7P.list=ids;else if(!(R7P.list||[]).includes(id))R7P.list=null}
 if(R7P.cur!==id){R7P.del=null}R7P.cur=id;const r=r7pDrawerB.call(this,id,Object.assign({},opts,{noHash:true}));const w=document.getElementById('cr6Drawer');if(w&&!w.hidden)r7pUrl(id);return r};
const r7pCloseB=cr6DwClose;cr6DwClose=function(){const w=document.getElementById('cr6Drawer'),was=w&&!w.hidden&&/^order:/.test(w.dataset.key||'');const r=r7pCloseB.apply(this,arguments);
 if(was){R7P.full=false;R7P.cur=null;if(w)w.classList.remove('r7p-full','r7p-on','r7p-w65');if(/[?&]order=/.test(location.search))try{history.replaceState(null,'',location.pathname+(/^#o\//.test(location.hash)?'#'+(view||'orders'):location.hash))}catch(e){}}return r};
function r7pOpen(id,opts){opts=opts||{};if(!r7pO(id))return;cr6OrderDrawer(id,opts.keep?{r7pKeep:true}:{});if(opts.foot)setTimeout(r7pFocusFoot,30)}
function r7pRefresh(id,focus){const b=document.querySelector('#cr6Drawer .cr6-dw-body'),top=b?b.scrollTop:0;cr6OrderDrawer(id,{r7pKeep:true});const b2=document.querySelector('#cr6Drawer .cr6-dw-body');if(b2)b2.scrollTop=top;
 if(focus){const el=document.querySelector('#cr6Drawer '+focus);if(el){try{el.focus();if(el.select)el.select()}catch(e){}}}}
/* deep link ?order=ID (and the old #o/ID) */
function r7pBoot(){if(R7P.booted||!session||!db)return;R7P.booted=true;const m=/[?&]order=([^&#]+)/.exec(location.search);if(!m)return;const id=decodeURIComponent(m[1]);if(!r7pO(id))return;
 R7P.full=/[?&]full=1/.test(location.search);setTimeout(()=>{try{cr6OrderDrawer(id)}catch(e){console.warn(e)}},0)}
const r7pRenderB=render;render=function(){const r=r7pRenderB.apply(this,arguments);try{r7pBoot()}catch(e){}return r};
{const B=typeof logout==='function'?logout:null;if(B)logout=function(){Object.assign(R7P,{edit:{},mode:{},list:null,full:false,cur:null,del:null});return B.apply(this,arguments)}}
/* the Draft IV pop-up is gone: its doors open the panel */
if(typeof cr7Do==='function'){const r7pDoB=cr7Do;cr7Do=function(id,action){if(action==='cr7Draft'){r7pOpen(typeof id==='object'&&id?id.id:id,{foot:true});return{ok:true}}return r7pDoB.apply(this,arguments)}}
if(typeof cr7DraftModal==='function')cr7DraftModal=function(x){r7pOpen(typeof x==='object'&&x?x.id:x,{foot:true})};

/* Stage 1 editing — 1 row per SKU; saved as 1 line per SKU × type */
function r7pLinesOf(o,rows){const ns=cr7Kind(o)==='nonsale',L=[];rows.forEach(r=>{if(!ns&&r.sale>0)L.push({sku:r.sku,qty:r.sale,price:+r.price||0,lineType:'sale'});
 [['gift','gift'],['tester','tester'],['kol','kol'],['sample','sample']].forEach(([c,ft])=>{if(r[c]>0)L.push({sku:r.sku,qty:r[c],price:0,lineType:'tester',freeType:ft})})});return L}
function r7pSave(o,quiet){const e=R7P.edit[o.id];if(!e)return{ok:true,same:true};const lines=r7pLinesOf(o,e.rows);if(!lines.length){if(!quiet)toast(t('r7pNoEdit'));return{ok:false,error:'r7pNoEdit'}}
 const d=o.draft||{},r=cr7DraftSave(o,{lines,ref:d.ref||o.externalId||'',dueDate:d.dueDate||o.dueDate||''});if(!r||!r.ok){if(!quiet)toast(t(r&&r.error)||String(r&&r.error));return r||{ok:false}}
 if(o.draft&&Array.isArray(o.draft.lines))o.draft.lines.forEach((l,i)=>{const s=lines[i];if(s&&s.freeType&&!r4Sale(l)&&l.sku===s.sku)l.freeType=s.freeType});
 o.lines=o.draft.lines.map(l=>Object.assign({},l));o.sku=o.lines[0].sku;o.qty=o.lines.reduce((s,l)=>s+(+l.qty||0),0);o.price=o.lines[0].price;
 delete R7P.edit[o.id];persist();if(!quiet)toast(t('r7pSaved'));return r}
function r7pSubmit(o){const s=r7pSave(o,true);if(s&&s.ok===false){toast(t(s.error)||String(s.error));return s}
 if(!o.draft){const r0=cr7DraftSave(o,cr7DraftNew(o));if(!r0||!r0.ok){toast(t(r0&&r0.error)||'');return r0}}
 const r=cr7SubmitDomain(o)||{};persist();const moved=cr7Stage(o)!==1;toast(moved?t('r7pSubOk'):r.ok===false&&r.error&&!/short|partial|fail/.test(r.error)?(t(r.error)||r.error):t('r7pSubShort'));render();r7pRefresh(o.id);return r}
function r7pFind(q){q=String(q||'').trim();if(!q)return null;const L=db.productMaster||[],lo=q.toLowerCase();
 const m=L.find(x=>x.sku===q)||L.find(x=>[x.barcode,x.erpSku,x.erp].some(v=>v&&String(v)===q))||L.find(x=>String(x.name||'').toLowerCase()===lo)||L.find(x=>String(x.name||'').toLowerCase().includes(lo));return m?m.sku:null}
function r7pAdd(o,q){const sku=r7pFind(q);if(!sku){toast(t('r7pNoSku'));return}const e=r7pEd(o);const ns=cr7Kind(o)==='nonsale',col=ns?'tester':'sale';
 if(e.rows.some(r=>r.sku===sku)){toast(t('r7pHave'));r7pRefresh(o.id,`[data-r7p-q="${CSS.escape(sku)}|${col}"]`);const tr=document.querySelector(`#cr6Drawer [data-r7p-row="${CSS.escape(sku)}"]`);if(tr){tr.classList.remove('r7p-flash');void tr.offsetWidth;tr.classList.add('r7p-flash')}return}
 e.rows.push({sku,sale:0,gift:0,tester:0,kol:0,sample:0,price:r7pListPrice(o,sku)});r7pRefresh(o.id,`[data-r7p-q="${CSS.escape(sku)}|${col}"]`)}

/* events — panel buttons, and the doors into it */
window.addEventListener('click',e=>{if(!session||!e.target.closest)return;const T=e.target,stop=()=>{e.preventDefault();e.stopPropagation();e.stopImmediatePropagation()};
 const nx=T.closest('#page td.ol-next button, #page .cr4-next');   // งานถัดไป: open the panel at its buttons — the work runs from there
 if(nx&&!nx.closest('#cr6Drawer')&&!nx.matches('[data-r8p-ship]')){const tr=nx.closest('tr'),id=nx.dataset.order||nx.dataset.id||(tr&&(tr.querySelector('[data-cr6-order]')||{dataset:{}}).dataset.cr6Order)||(tr&&(tr.querySelector('[data-order]')||{dataset:{}}).dataset.order);if(id&&r7pO(id)){stop();r7pOpen(id,{foot:true});return}}
 const row=T.closest('#page tr[data-r6i-row], #page tr[data-r6i-brow]');   // a queue row: the same panel (the queue keeps its own ✓ buttons)
 if(row&&!T.closest('button,a,input,select,summary,details,label')){const id=row.dataset.r6iRow||row.dataset.r6iBorder;if(id&&r7pO(id)){stop();r7pOpen(id,{foot:true});return}}
 const fb=T.closest('#cr6Drawer [data-cr6-full]');if(fb){stop();R7P.full=!R7P.full;const id=fb.dataset.cr6Full;r7pRefresh(id);r7pUrl(id);return}},true);
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('#cr6Drawer [data-r7p-save],#cr6Drawer [data-r7p-submit],#cr6Drawer [data-r7p-del],#cr6Drawer [data-r7p-next],#cr6Drawer [data-r7p-mode],#cr6Drawer [data-r7p-go],#cr6Drawer [data-r7p-rm],#cr6Drawer [data-r7p-cut],#cr6Drawer [data-r7p-borrow],#cr6Drawer [data-r7p-addgo]');
 if(!el||!session)return;e.preventDefault();e.stopPropagation();const d=el.dataset,o=r7pO(R7P.cur||(el.closest('[data-r7p]')||{dataset:{}}).dataset.r7p);if(!o)return;
 if(d.r7pSave!=null){r7pEd(o);r7pSave(o);render();return r7pRefresh(o.id)}
 if(d.r7pSubmit!=null)return r7pSubmit(o);
 if(d.r7pDel!=null){if(R7P.del!==o.id){R7P.del=o.id;return r7pFoot(o)}R7P.del=null;delete R7P.edit[o.id];const r=cr7DraftDelete(o);toast(r&&r.ok?t('r7pDeleted'):(t(r&&r.error)||''));render();return r7pRefresh(o.id)}
 if(d.r7pNext!=null){const nx=r7pNextId(o.id);if(!nx)return toast(t('r7pNoNext'));return r7pOpen(nx,{keep:true})}
 if(d.r7pMode){R7P.mode[o.id]=d.r7pMode;return r7pRefresh(o.id)}
 if(d.r7pGo){const v=d.r7pGo;if(typeof workCanVisit==='function'&&!workCanVisit(v))return;cr6DwClose();return navigate(v)}
 if(d.r7pRm!=null){const E=r7pEd(o);E.rows=E.rows.filter(r=>r.sku!==d.r7pRm);return r7pRefresh(o.id)}
 if(d.r7pCut){const[sku,nn]=d.r7pCut.split('|'),E=r7pEd(o),r=E.rows.find(x=>x.sku===sku);if(!r)return;let left=Math.max(0,+nn||0);const free=r.gift+r.tester+r.kol+r.sample;
  if(cr7Kind(o)==='nonsale'||free>left){let k=left;['tester','kol','sample','gift'].forEach(c=>{const v=Math.min(r[c],k);r[c]=v;k-=v});r.sale=0}else r.sale=left-free;return r7pRefresh(o.id)}
 if(d.r7pBorrow!=null){const s=r7pSave(o,true);if(s&&s.ok===false)return toast(t(s.error)||'');if(!o.submit||o.submit.fp!==orderFingerprint(o)||o.submit.result==='pass'){if(!o.draft)cr7DraftSave(o,cr7DraftNew(o));cr7SubmitDomain(o)}
  if(cr7Stage(o)!==1){render();return r7pRefresh(o.id)}const a=typeof r4BorrowAsk==='function'?r4BorrowAsk(o):{ok:false,error:'denied'};persist();toast(a&&a.ok?(t('r4BrAsked')==='r4BrAsked'?t('r7pSaved'):t('r4BrAsked')):(t(a&&a.error)||''));render();return r7pRefresh(o.id)}
 if(d.r7pAddgo!=null){const inp=el.parentElement.querySelector('[data-r7p-add]');return r7pAdd(o,inp&&inp.value)}});
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.closest||!el.closest('#cr6Drawer'))return;const o=r7pO(R7P.cur);if(!o||!r7pCanEdit(o))return;
 if(el.dataset.r7pQ){const[sku,c]=el.dataset.r7pQ.split('|'),E=r7pEd(o),r=E.rows.find(x=>x.sku===sku);if(!r)return;r[c]=Math.max(0,Math.floor(+el.value||0));return r7pRefresh(o.id)}
 if(el.dataset.r7pPr){const E=r7pEd(o),r=E.rows.find(x=>x.sku===el.dataset.r7pPr);if(!r)return;r.price=Math.max(0,+el.value||0);return r7pRefresh(o.id)}});
document.addEventListener('keydown',e=>{const el=e.target;if(e.key!=='Enter'||!el||!el.matches||!el.matches('#cr6Drawer [data-r7p-add]'))return;e.preventDefault();const o=r7pO(R7P.cur);if(o)r7pAdd(o,el.value)});

/* one-time tidy: Stage 1–2 lines of the same SKU × type become one line (a different price stays apart — OI) */
function r7pMergeLines(o){const ls=getOrderLines(o);if(!Array.isArray(o.lines)||ls!==o.lines)return false;const key=l=>l.sku+'|'+(r4Sale(l)?'sale':(l.freeType||(o.r4ft&&o.r4ft[l.sku])||'tester'))+'|'+(+l.price||0);
 const seen=new Map(),out=[],map=[];o.lines.forEach((l,i)=>{const k=key(l);if(seen.has(k)){const j=seen.get(k);out[j].qty=(+out[j].qty||0)+(+l.qty||0);map[i]=j}else{seen.set(k,out.length);map[i]=out.length;out.push(Object.assign({},l))}});
 if(out.length===o.lines.length)return false;const s=cr7Stage(o),fp=s===2&&o.submit&&o.submit.fp===orderFingerprint(o);o.lines=out;o.qty=out.reduce((a,l)=>a+(+l.qty||0),0);
 if(o.draft&&Array.isArray(o.draft.lines)&&s===1){const dm=new Map(),dl=[];o.draft.lines.forEach(l=>{const k=key(l);if(dm.has(k))dl[dm.get(k)].qty+=(+l.qty||0);else{dm.set(k,dl.length);dl.push(Object.assign({},l))}});o.draft.lines=dl}
 (db.cr7Holds||[]).forEach(h=>{if(h.orderId===o.id&&map[h.line]!=null)h.line=map[h.line]});
 if(fp){o.submit.fp=orderFingerprint(o);if(o.quotaCheck)o.quotaCheck.orderFingerprint=o.submit.fp}return true}
function r7pMergeAll(){if(!db||db.r7pMerged)return;db.r7pMerged=true;let k=0;(db.orders||[]).forEach(o=>{try{if(liveOrder(o)&&[1,2].includes(cr7Stage(o))&&r7pMergeLines(o))k++}catch(e){}});if(k)persist()}

/* ================================================================ C · UAT seed: 10 per stage (60) + 2 cancelled */
const R7P_PLAN=[
 // Stage 1 · ร่างออเดอร์ — MT outright 3 · MT consignment 2 · TT 2 · non-sale 2 (Tester · KOL) · Other 1
 [1,'mto',{po:1,gift:4,same:1,due:3}],[1,'mto',{po:1,short:1,due:5}],[1,'mto',{po:1,due:0}],[1,'mtc',{po:1,stock:1,due:4}],[1,'mtc',{due:6}],
 [1,'tt',{gift:3,due:1}],[1,'tt',{due:2}],[1,'ns',{ns:'testerMT'}],[1,'ns',{ns:'kol'}],[1,'ot',{due:3}],
 // Stage 2 · รอตรวจออเดอร์ — sent back once · borrowed quota · overdue · price ⚠ · Case 2 ×2
 [2,'mto',{back:1,due:2}],[2,'mto',{due:-1}],[2,'mto',{case2:1,due:4}],[2,'mtc',{gift:2,due:3}],[2,'mtc',{due:1}],[2,'tt',{borrow:1,due:2}],[2,'tt',{due:0}],
 [2,'on',{exc:1}],[2,'ns',{ns:'testerTT'}],[2,'ot',{low:1,due:5}],
 // Stage 3 · รออนุมัติเอกสาร — Case 1 with free items ×3 · Case 2 ×4 · 1 document stuck
 [3,'mto',{gift:5,same:1,due:2}],[3,'mto',{gift:2,due:1}],[3,'mto',{stuck:1,due:0}],[3,'mtc',{case2:1,due:3}],[3,'tt',{gift:3,due:4}],[3,'tt',{case2:1,due:1}],[3,'tt',{due:6}],
 [3,'ns',{ns:'testerMT'}],[3,'ns',{ns:'kol'}],[3,'ot',{due:2}],
 // Stage 4 · รอจัดส่ง — to pick 4 · packed 3 (1 booking failed) · booked 3
 [4,'mto',{ship:'booked',due:1}],[4,'mto',{ship:'packed',due:0}],[4,'mto',{ship:'fail',due:0}],[4,'mtc',{ship:'booked',due:2}],[4,'mtc',{ship:'packed',due:3}],
 [4,'tt',{ship:'booked',due:1}],[4,'tt',{ship:'pick',due:4}],[4,'on',{ship:'pick'}],[4,'on',{ship:'pick'}],[4,'ns',{ns:'testerMT',ship:'pick'}],
 // Stage 5 · กำลังจัดส่ง — 2+ couriers · 1 delivery failed · 1 overdue
 [5,'mto',{courier:'Kerry Express',due:1}],[5,'mto',{fail:1,due:2}],[5,'mto',{due:-1}],[5,'mtc',{courier:'Flash Express',due:3}],[5,'mtc',{due:2}],
 [5,'tt',{courier:'J&T Express',due:1}],[5,'tt',{due:3}],[5,'on',{}],[5,'on',{courier:'Flash Express'}],[5,'ot',{due:4}],
 // Stage 6 · ส่งถึงแล้ว — POD on every order · 1 return
 [6,'mto',{ret:1}],[6,'mto',{}],[6,'mto',{}],[6,'mtc',{}],[6,'mtc',{}],[6,'tt',{}],[6,'tt',{}],[6,'on',{}],[6,'on',{}],[6,'ns',{ns:'testerTT'}],
 // cancelled (not counted in the 60)
 [0,'mto',{cx:'customer'}],[0,'tt',{cx:'wrong'}]];
if(typeof OL20_T==='object'&&OL20_T)Object.assign(OL20_T,{s1:10,s2:10,s3:10,s4:10,s5:10,s6:10,closed:2});   // the 1.10.20 / 1.10.22 checks count the same set
let R7P_SEEDING=false;
if(typeof ol20TopUp==='function'){const r7pTopB=ol20TopUp;ol20TopUp=function(){if(R7P_SEEDING)return 0;return r7pTopB.apply(this,arguments)}}
function r7pPeriod(){if(typeof cr4PlanPeriod!=='function')return null;const p=cr4PlanPeriod();return{a:Date.parse(p+'-01T00:00:00+07:00'),b:Date.parse(cr4MonthEnd(p)+'T23:59:00+07:00')}}
function r7pInP(o){return typeof ol20InPeriod==='function'?ol20InPeriod(o):true}
/** an order that is not part of the seed leaves the plan period (it moves to the month before, nothing else changes) */
function r7pRedate(o,k){const P=r7pPeriod();if(!P)return;const to=P.a-(2+(k%20))*864e5-3*3600e3,dt=(o.time||to)-to;if(dt<=0)return;o.time-=dt;(o.events||[]).forEach(e=>{if(e.time)e.time-=dt});o.r7pMoved=true}
function r7pPartners(slot){const ps=db.partners||[],dir=p=>typeof cr7IsDirect==='function'&&cr7IsDirect(p);
 if(slot==='mto'||slot==='mtc')return ps.filter(p=>p.type==='MT'&&!dir(p));if(slot==='tt')return ps.filter(p=>p.type==='TT'&&!dir(p));if(slot==='ot')return ps.filter(p=>p.group==='Direct');
 if(slot==='on')return ps.filter(p=>p.type==='EC'&&!dir(p));return[]}
function r7pOtSkus(need){return(db.productMaster||[]).filter(m=>m&&m.sku&&m.active!==false&&cr7ListPrice(m.sku)>0&&(typeof cr7SkuStatus!=='function'||cr7SkuStatus(m.sku)==='Active')&&(typeof cr7Atp!=='function'||cr7Atp(m.sku)>=need+20)).map(m=>m.sku).slice(0,16)}
function r7pPick(slot,need,k){const ps=r7pPartners(slot);for(let j=0;j<ps.length;j++){const p=ps[(k+j)%ps.length],s=slot==='ot'?r7pOtSkus(need):smpSkus(p.id,need);if(s.length)return{p,s}}return null}
const r7pPool=(pid,sku)=>{const v=r7pFree({partner:pid},sku);return v==null?0:v};
const R7P_ADDR={address:'99/9 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110',phone:'02-555-0199'};
function r7pMake(slot,f,k){const day=d=>dateKey(Date.now()+d*864e5),qty=4+(k%5)*2;let o=null;
 if(slot==='ns'){let ty=f.ns||'testerMT',kol=ty==='kol'||ty==='affiliate',pidK=kol&&typeof cr7NsPartner==='function'?cr7NsPartner().id:null;const stores=r7pPartners(ty==='testerTT'?'tt':'mto');let p=null,sku=null;
  let q=qty;if(pidK){   // KOL / Affiliate: the MARCOM / KOL pool — SKUs with room there (the stores' SKUs may have none)
   const C=(db.productMaster||[]).filter(m=>m&&m.sku&&m.active!==false&&cr7ListPrice(m.sku)>0&&(typeof cr7Atp!=='function'||cr7Atp(m.sku)>=qty+20)).map(m=>({x:m.sku,f:r7pPool(pidK,m.sku)})).filter(c=>c.f>=3).sort((a1,b1)=>b1.f-a1.f).slice(0,8);
   if(C.length){const c=C[k%C.length];sku=c.x;q=Math.min(qty,c.f-2)}else{ty='testerMT';kol=false;pidK=null}}   // no room in that pool (test data) → a store Tester
  if(!pidK)for(let j=0;j<stores.length&&!sku;j++){const c=stores[(k+j)%stores.length],s=smpSkus(c.id,qty+2);if(s.length){p=c;sku=s[k%s.length]}}if(!sku)return null;
  const pid=pidK||p.id;
  o=cr7NewOrder(pid,[{sku,qty:q,price:0,lineType:'tester'}],Object.assign({},R7P_ADDR,{kind:'nonsale',nsType:ty,campaign:kol?'รีวิวสินค้าใหม่ ธ.ค. (UAT)':'Tester ชั้นวางใหม่ (UAT)',prBox:false,tags:['NS','SAMPLE']},kol?{customer:'KOL ทดสอบ '+(k%7+1),salesOwner:'Marcom'}:{}));
  o.sample=true;cr7DraftSave(o,cr7DraftNew(o));return o}
 const c=r7pPick(slot,(f.short?1:qty+(f.gift||0)+2),k);if(!c)return null;const p=c.p,s=c.s,sku=s[k%s.length],list=r7pListPrice({partner:p.id},sku);
 let lines;if(f.case2)lines=[{sku,qty,price:0,lineType:'tester'}];
 else{let q=qty;if(f.short){const sk=s.find(x=>(typeof cr7Atp!=='function'||cr7Atp(x)>=r7pPool(p.id,x)+6))||sku;lines=[{sku:sk,qty:Math.max(1,r7pPool(p.id,sk)+4),price:r7pListPrice({partner:p.id},sk)}]}
  if(f.stock){const all=(db.allocations||[]).filter(a=>a.partner===p.id&&a.status==='approved').map(a=>a.sku).filter((x,i,A)=>A.indexOf(x)===i&&cr7ListPrice(x)>0);
   const cand=all.map(x=>({x,a:typeof cr7Atp==='function'?cr7Atp(x):1e9,f:r7pPool(p.id,x)})).filter(y=>y.a>0&&y.f>y.a+3).sort((a1,b1)=>a1.a-b1.a)[0]||all.map(x=>({x,a:typeof cr7Atp==='function'?cr7Atp(x):1e9})).filter(y=>y.a>0).sort((a1,b1)=>a1.a-b1.a)[0];
   if(cand)lines=[{sku:cand.x,qty:cand.a+3,price:r7pListPrice({partner:p.id},cand.x)}]}
  if(!lines){lines=[{sku,qty:q,price:f.low?Math.max(1,Math.round(list*0.85)):list}]}
  if(f.gift){const g=f.same?lines[0].sku:(s.find(x=>x!==lines[0].sku)||lines[0].sku);lines.push({sku:g,qty:f.gift,price:0,lineType:'tester'})}}
 const ex=Object.assign({},R7P_ADDR,slot==='mtc'?{mtMode:'consign'}:{},f.po?{externalId:'PO-SMP-'+(slot==='tt'?'TT':'MT')+'-'+(1100+k)}:{},f.exc?{phone:''}:{});
 o=cr7NewOrder(p.id,lines,ex);o.sample=true;o.tags=[...(o.tags||[]),'SAMPLE'];
 if(f.gift||f.case2){const g=f.case2?lines[0].sku:lines[lines.length-1].sku;o.r4ft=Object.assign({},o.r4ft,{[g]:'gift'});(o.lines||[]).forEach(l=>{if(l.lineType==='tester')l.freeType='gift'})}
 if(f.due!=null)o.dueDate=day(f.due);const dn=cr7DraftNew(o);(dn.lines||[]).forEach(l=>{if(l.lineType==='tester')l.freeType='gift'});if(f.due!=null)dn.dueDate=o.dueDate;cr7DraftSave(o,dn);
 if(f.po)orderEvent(o,'r4EvPo','PO Ticket · '+o.externalId);return o}
function r7pStep(o){const r=smpNext(o.id);return!!(r&&r.ok)}
function r7pDrive(o,st,f){const day=d=>dateKey(Date.now()+d*864e5);
 if(st===0){if(typeof cr7CxAsk==='function')cr7CxAsk(o,{code:f.cx||'customer'});return}
 if(st===1){if(f.short||f.stock){cr7SubmitDomain(o);if(f.stock&&typeof cr7WaitStock==='function')cr7WaitStock(o)}return}
 if(f.borrow){const fr=r7pPool(o.partner,getOrderLines(o)[0].sku);if(fr>0&&getOrderLines(o)[0].qty<=fr){o.lines[0].qty=fr+3;if(o.draft)o.draft.lines[0].qty=fr+3}cr7SubmitDomain(o);
  const a=typeof r4BorrowAsk==='function'?r4BorrowAsk(o):null,b=a&&a.ok?(r4Borrows().find(x=>x.orderId===o.id&&x.status==='pending')):null;if(b)r4BorrowDecide(b.id,true,'UAT seed')}
 for(let g=0;g<10;g++){const s=cr7Stage(o);if(s==='closed'||s>=st)break;
  if(s===4&&cr7Kind(o)==='online'&&typeof cr7OnlineIvReady==='function'&&cr7OnlineIvReady(o)&&typeof cr7OnlineIV==='function')dmoAs('admin',()=>cr7OnlineIV(o));
  if(!r7pStep(o))break}
 if(f.back&&cr7Stage(o)===2&&typeof r4Back==='function')r4Back(o,'ขอแก้จำนวนให้ตรง PO ฉบับใหม่ (UAT)');   // sent back: waits at Stage 2 for the owner
 if(f.stuck&&cr7Stage(o)===3){const m=(cr7Mock()||{}).trcloud||'ok';cr7SetMode('permanent');try{r7pStep(o)}finally{cr7SetMode(m)}}
 if(st===4&&cr7Stage(o)===4){if(['packed','booked','fail'].includes(f.ship)&&typeof fuMockWMS==='function')fuMockWMS(o.id,'ready');if(f.ship==='booked'&&typeof cr7Book==='function')cr7Book([o.id]);
  if(f.ship==='fail'){o.bookFail={code:'SP_TIMEOUT',at:Date.now(),try:1};o.cr7BookTry=2;orderEvent(o,'cr7EvBookFail','SP_TIMEOUT')}}
 if(st===5&&cr7Stage(o)===5){if(f.courier&&o.shippop){o.shippop.courier=f.courier;o.carrier=f.courier}if(f.fail&&o.shippop&&o.shippop.no)cr7Hook({trackingNo:o.shippop.no,status:'failed',reason:'ผู้รับไม่อยู่ — นัดส่งใหม่'})}
 if(st===6&&f.ret&&typeof opsReturnRequest==='function'){try{const l=getOrderLines(o).find(r4Sale)||getOrderLines(o)[0];dmoAs('admin',()=>opsReturnRequest(o,[{sku:l.sku,qty:1}],'สินค้าเสียหายระหว่างขนส่ง (UAT)'))}catch(e){console.warn('r7p return',e)}}
 if(st>=1&&st<=5){const dd=f.due!=null?f.due:[1,2,3,4,5][(o.qty||0)%5];o.dueDate=day(dd);if(o.draft)o.draft.dueDate=o.dueDate}}
/** records left by removed orders (order numbers are used again after a rebuild — they must not attach to the new orders) */
function r7pDangling(){const ids=new Set((db.orders||[]).map(o=>o.id)),gone=r=>r&&typeof r==='object'&&typeof r.orderId==='string'&&/^OR/.test(r.orderId)&&!ids.has(r.orderId);
 Object.keys(db).forEach(k=>{const v=db[k];if(Array.isArray(v)&&v.length&&v.some(gone))db[k]=v.filter(r=>!gone(r))})}
/** quota holds follow the stage: Stage 2–3 locked · 4–6 used · Stage 1 / cancelled released (C3) */
function r7pQuotaFix(){const holds=db.cr7Holds||[];holds.forEach(h=>{if(!h.orderId)return;const o=r7pO(h.orderId);if(!o){if(h.state!=='released')h.state='released';return}
 const s=cr7Stage(o),want=o.status==='cancelled'||s==='closed'&&!o.deliveredAt||s===1?'released':s===2||s===3?'locked':'used';if(h.state!==want&&h.state!=='released')h.state=want})}
function r7pSeed(){const keep=session;session={role:'admin',userId:'admin',started:Date.now(),root:true};const mode=(typeof cr7Mock==='function'&&cr7Mock()||{}).trcloud||'ok';let made=0;
 try{if(typeof cr7DirectSeed==='function')cr7DirectSeed();
  // the plan period holds the seed only: older seed orders in the queue / shipping go with the samples · the rest moves to the month before
  let k=0;(db.orders||[]).filter(o=>!o.sample&&r7pInP(o)).forEach(o=>{const s=cr7Stage(o),kd=cr7Kind(o);if(/^PO-UATQ-/.test(o.externalId||'')||liveOrder(o)&&kd!=='marketplace'&&[2,3,4,5].includes(s))o.sample=true;else r7pRedate(o,k++)});
  smpClear();r7pDangling();
  const end=smpAnchor(),P=r7pPeriod();let i=0;
  const drop=o=>{db.orders=db.orders.filter(x=>x!==o);r7pDangling()};
  for(const[st,slot,f]of R7P_PLAN){try{let o=null;const at=i++;
    // up to 3 tries (another store / SKU each time): an order that cannot reach its stage is taken out again
    for(let tr=0;tr<3;tr++){o=r7pMake(slot,f,at+tr*7);if(!o)continue;r7pDrive(o,st,f);if(st===0||cr7Stage(o)===st)break;drop(o);o=null}
    if(!o)continue;smpRetime(o,smpTimes(Math.max(1,st),i%6,end));
    if(P&&o.time<P.a){const dt=P.a+3600e3-o.time;o.time+=dt;(o.events||[]).forEach(e=>{if(e.time)e.time+=dt})}o.smpV=typeof OL_SMP_V!=='undefined'?OL_SMP_V:1;o.r7pSeed=st;made++}
   catch(e){console.warn('r7p seed',st,slot,e)}}
  r7pQuotaFix()}
 finally{try{cr7SetMode(mode)}catch(e){}session=keep}return made}
const r7pBuildB=smpBuild;smpBuild=function(){R7P_SEEDING=true;let r;try{r=r7pBuildB.apply(this,arguments)}finally{R7P_SEEDING=false}if(!r||!r.ok)return r;
 try{r7pSeed()}catch(e){console.warn('r7p seed',e)}persist();const os=smpOrders();return Object.assign(r,{n:os.length,ids:os.map(o=>o.id)})};
function r7pCounts(){const c={s1:0,s2:0,s3:0,s4:0,s5:0,s6:0,closed:0};(db.orders||[]).forEach(o=>{if(!r7pInP(o))return;const k=cr7StageKey(o);if(k in c)c[k]++});return c}
function r7pOff(){const c=r7pCounts();return['s1','s2','s3','s4','s5','s6'].some(k=>c[k]!==10)||c.closed!==2}
/* once per browser data set (never in the test runs): a set built by an older version is built again at the first real click */
let r7pFixBusy=false;
function r7pFix(){if(r7pFixBusy||!session||!db||db.smpFix11107||window.UAT_HEADLESS||window.SupUAT)return;if(typeof opsCheck==='function'&&opsCheck())return;
 if(!smpOrders().length&&!db.uatSku){db.smpFix11107=true;return}r7pFixBusy=true;
 Promise.resolve(window.Supply&&Supply.ensureData?Supply.ensureData():null).then(()=>{if(!session||!db||db.smpFix11107)return;db.smpFix11022=db.smpFix11020=db.smpFix11016=db.smpFix1102=true;
  if(!r7pOff()){db.smpFix11107=true;persist();return}const r=smpRebuild();db.smpFix11107=true;persist();render();toast(t(r&&r.ok&&!r7pOff()?'r7pSeedOk':'r7pSeedShort'))})
  .catch(e=>console.warn('r7p fix',e)).finally(()=>{r7pFixBusy=false})}
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,e=>{if(!e.isTrusted||!session||!db)return;if(!db.r7pMerged)setTimeout(()=>{try{r7pMergeAll()}catch(x){}},200);
 if(!db.smpFix11107&&!window.UAT_HEADLESS&&!window.SupUAT)setTimeout(()=>{try{r7pFix()}catch(x){console.warn(x)}},900)},true));

/* ================================================================ D · orders page footer */
if(typeof HP==='object'&&HP&&Array.isArray(HP.orders))HP.orders=HP.orders.map(s=>typeof s==='string'?s.replace(/รับออเดอร์ → รอตรวจ → ยืนยันแล้ว → รอจัดส่ง → ส่งแล้ว → ส่งสำเร็จ/g,dict.th.orderPolicy):s);

/* ----------------- A3 on the create-order page: step ④ shows the lines in the panel's order table (one row per SKU · ขาย | ของแถม | Tester | … | สถานะ)
   step ③ keeps the product grid + paste from Excel (the way lines are entered) · the old ④ table stays in the page, hidden (its data-* are still read) */
function r7pCreateRows(){const m=new Map();(R4E.lines||[]).filter(l=>l.sku&&+l.qty>0).forEach(l=>{let r=m.get(l.sku);if(!r){r={sku:l.sku,sale:0,gift:0,tester:0,kol:0,sample:0,price:null};m.set(l.sku,r)}
 const ty=l.ty==='sale'?'sale':(R7P_FT[l.ty]||'tester');r[ty]+=(+l.qty||0);if(ty==='sale'&&r.price==null)r.price=+r4ePrice(l)||0});
 return[...m.values()].map(r=>Object.assign(r,{price:r.price==null?(typeof r4ePrice==='function'?+r4ePrice({sku:r.sku})||0:cr7ListPrice(r.sku)):r.price}))}
{const B=r4gReview;r4gReview=function(calc){const h=B.apply(this,arguments);try{const rows=r7pCreateRows();if(!rows.length)return h;const o=r4eOrder(),lines=r4eOrderLines(),ns=R4E.card==='ns';
  const v=o?Object.assign({},o,{lines,draft:Object.assign({},o.draft,{lines})}):{id:'__r4e',partner:R4E.pid||(typeof cr7NsPartner==='function'?(cr7NsPartner()||{}).id:''),lines,draft:{lines}};
  const tb=r7pOrderTable(v,{st:1,rows,ns}).replace('class="r7p-otable"','class="r7p-otable" data-r7p-create');const k='<div class="tablewrap"><table class="r4g-table r4g-ro" data-r4e-lines>';
  return h.includes(k)?h.replace(k,tb+'<div class="tablewrap" hidden data-r7p-old><table class="r4g-table r4g-ro" data-r4e-lines>'):h}catch(e){console.warn('r7p create',e);return h}}}
