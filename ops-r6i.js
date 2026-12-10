/* ops-r6i.js — v1.11.6 CR "หน้ารายการรอตรวจสอบและอนุมัติ → กล่องงานรออนุมัติของฉัน". Loaded after ops-r5u.js.
   Page reviewQueue (menu คิวตรวจ / อนุมัติ) = a role inbox in the Shipping layout (tabs · filter card · head + sort · table · pager).
   A tabs by permission (review · approve-doc · borrow · other-price · online · cancel · Quota round link) · one tab = no tab bar · counts = this user's work
   B filters (channel · Case · due · ⚑ · search, every chip counted) · head "{tab} (n) · ผ่านเช็กครบ m" · sort · long help → ⓘ
   C columns (no stage chip · ฿ and pieces apart · waited + lock age only when set · checks · one main button + ⋯) · bulk only for rows that pass every check
   D side panel (chain · lines with Quota · checks · history · full buttons · ถัดไป ›) · E menu badge + Home = the same counter · F ?tab= (old a1 / a2 / direct redirect)
   Approve / lock / Quota / document logic untouched: every button calls the old action (cr7RqApprove · r4DoBack · r4DoReject · cr7RqReject · r4BorrowDecide). */

const R6I_URL={a1:'review',a2:'approve-doc',borrow:'borrow',price:'other-price',online:'online',cancel:'cancel',cycle:'cycle'};
const R6I_ALIAS={review:'a1','approve-doc':'a2','other-price':'price',direct:'price',a1:'a1',a2:'a2',price:'price',online:'online',cancel:'cancel',borrow:'borrow',cycle:'cycle'};
const R6I_ORDER=['a1','a2','borrow','price','online','cancel','cycle'];
const R6I_CHS=['mto','mtc','tt','on','ns','ot'];
const R6I={ch:'all',cs:'all',due:'all',flag:false,q:'',sort:'due',per:50,page:1,sel:new Set(),open:null,urlSeen:null,tabSeen:null,chosen:false};

Object.assign(dict.th,{
 cr7Rq_a1:'รอตรวจออเดอร์',cr7Rq_a2:'รออนุมัติเอกสาร',cr7Rq_price:'อนุมัติราคา Other',cr7Rq_borrow:'คำขอยืม Quota',cr7Rq_cycle:'รอบ Quota',
 cr7RqSub:'งานที่รอคุณตรวจหรืออนุมัติ · เลือกหลายรายการได้เฉพาะรายการที่ผ่านเช็กครบ',
 r6iCycleTab:'รอบ Quota →',r6iCycleTip:'มีรอบ Quota รอคุณทำ — ไปหน้า จัดการ Quota',r6iRefresh:'Refresh',r6iXls:'Excel',
 r6iChL:'ช่องทาง',r6iCsL:'Case',r6iDueL:'กำหนดส่ง',r6iAll:'ทั้งหมด',r6iCh_mto:'MT ขายขาด',r6iCh_mtc:'MT ฝากขาย',r6iCh_tt:'TT',r6iCh_on:'Online',r6iCh_ns:'ไม่คิดเงิน',r6iCh_ot:'Other',
 r6iCs_1:'Case 1 ขาย + แถม',r6iCs_2:'Case 2 แถมอย่างเดียว',r6iCase_1:'Case 1 · ขาย + แถม',r6iCase_2:'Case 2 · แถมอย่างเดียว',
 r6iDue_over:'เกินกำหนด',r6iDue_today:'วันนี้',r6iDue_tmr:'พรุ่งนี้',r6iFlag:'⚑ มีข้อสังเกต',r6iQ:'ค้นหาเลขออเดอร์ / ลูกค้า / PO',r6iQb:'ค้นหาเลขคำขอ / ออเดอร์ / SKU',
 r6iHead:'{tab} ({n}) · ผ่านเช็กครบ {m}',r6iHeadB:'{tab} ({n})',r6iSortL:'เรียงตาม',r6iSort_due:'กำหนดส่งใกล้สุด',r6iSort_wait:'รอนานสุด',r6iSort_value:'มูลค่าสูงสุด',
 r6iBulk:'✓ อนุมัติที่เลือก ({n})',r6iBulkQ:'อนุมัติ {n} รายการ · มูลค่ารวม ฿{v}',r6iBulkOk:'อนุมัติ {n} รายการ',r6iCancel:'ยกเลิก',r6iPer:'จำนวนต่อหน้า',r6iRange:'{a}–{b} จาก {n}',
 r6iC_sel:'เลือกทั้งหน้า (เฉพาะที่ผ่านเช็กครบ)',r6iC_order:'ออเดอร์',r6iC_cust:'ลูกค้า',r6iC_flow:'Flow · Case',r6iC_due:'กำหนดส่ง',r6iC_val:'มูลค่า ฿',r6iC_pcs:'ชิ้น',r6iC_by:'ผู้ Submit',r6iC_wait:'รอมาแล้ว',r6iC_chk:'เช็ก',r6iC_act:'การทำงาน',
 r6iW_over:'เกินกำหนดส่ง',r6iW_back:'ตีกลับมาแล้ว',r6iW_borrow:'ใช้ Quota ที่ยืม',r6iW_proxy:'อนุมัติแทน Sales MT',r6iMinTip:'มูลค่าราคาขายต่ำสุด · ไม่ใช่ยอดขาย',
 r6iSku:'{n} SKU',r6iPcs:'{n} ชิ้น',r6iHrs:'{n} ชม.',r6iBiz:'{n} วันทำการ',r6iLeft:'เหลือ {n} วัน',r6iLeftOver:'เกินอายุล็อกแล้ว',r6iSlaTip:'รอเกิน {n} วันทำการ',
 r6iOkAll:'ผ่านเช็กครบ',r6iBadN:'⚠ {n}',r6iOneByOne:'เปิดดูทีละรายการ',r6iMore:'เพิ่มเติม',r6iOpen:'เปิดออเดอร์',r6iPriceOk:'อนุมัติราคา',r6iNone:'ไม่มีงานรอในแท็บนี้',
 r6iK_price:'ราคา',r6iK_gift:'ของแถม',r6iK_po:'จำนวนเทียบ PO',r6iK_wos:'WOS',r6iK_lock:'ล็อกครบ',r6iK_due:'กำหนดส่ง',r6iK_cust:'ข้อมูลลูกค้า',
 r6iSt_ok:'ผ่าน',r6iSt_bad:'ไม่ผ่าน',r6iSt_na:'ไม่มีข้อมูล',r6iWhyPrice:'{sku} ราคา {a} ≠ Price List {b}',r6iWhyPriceOt:'ราคายังรอ Sales Director อนุมัติ',r6iWhyGift1:'{sku} แถมราคา {a} (Case 1 ต้องเป็น 0)',r6iWhyGift2:'{sku} แถมราคา {a} (ต้องเป็น 0 หรือราคาขายต่ำสุด {b})',
 r6iWhyPo:'{sku} {a} ชิ้น > ค้างส่งตาม PO {b}',r6iNoPo:'ไม่มี PO Ticket',r6iNoWos:'ไม่มีข้อมูล WOS ของ Account',r6iWhyLock:'{sku} ล็อก {a}/{b}',r6iWhyDue:'เกินกำหนด {n} วัน',r6iWhyAddr:'ไม่มีที่อยู่ส่ง',r6iWhyTax:'ไม่มีเลขผู้เสียภาษี',
 r6iSideChain:'สายอนุมัติ',r6iSideLines:'บรรทัดสินค้า',r6iSideChecks:'รายการเช็ก',r6iSideHist:'ประวัติ',r6iNext:'ถัดไป ›',r6iClose:'ปิด',r6iStepSub:'Submit',r6iStepA1:'ตรวจออเดอร์',r6iStepA2:'อนุมัติเอกสาร',
 r6iL_sku:'SKU',r6iL_name:'ชื่อ',r6iL_type:'ประเภท',r6iL_qty:'จำนวน',r6iL_price:'ราคา',r6iL_quota:'Quota ช่องทาง',r6iPL:'Price List {p}',r6iQFree:'ว่าง {a} → {b}',r6iNoQuota:'ไม่ใช้ Quota',r6iNoHist:'ยังไม่มีประวัติ',
 r6iB_id:'เลขคำขอ',r6iB_order:'ออเดอร์',r6iB_ch:'ช่องทาง',r6iB_qty:'ขอยืม (ชิ้น)',r6iB_next:'Quota รอบหน้า',r6iB_loans:'ยืมค้างรวม',r6iB_after:'หลังยืมรอบหน้าเหลือ',r6iB_by:'ผู้ขอ',r6iBrOk:'อนุมัติยืม',r6iBrNo:'ปฏิเสธ'});
Object.assign(dict.en,{
 cr7Rq_a1:'Order review',cr7Rq_a2:'Document approval',cr7Rq_price:'Other price approval',cr7Rq_borrow:'Quota borrow requests',cr7Rq_cycle:'Quota round',
 cr7RqSub:'Work waiting for your review or approval · multi-select only for items that pass every check',
 r6iCycleTab:'Quota round →',r6iCycleTip:'A Quota round waits for you — go to the Quota page',r6iRefresh:'Refresh',r6iXls:'Excel',
 r6iChL:'Channel',r6iCsL:'Case',r6iDueL:'Due',r6iAll:'All',r6iCh_mto:'MT outright',r6iCh_mtc:'MT consignment',r6iCh_tt:'TT',r6iCh_on:'Online',r6iCh_ns:'Non-sale',r6iCh_ot:'Other',
 r6iCs_1:'Case 1 sale + free',r6iCs_2:'Case 2 free only',r6iCase_1:'Case 1 · sale + free',r6iCase_2:'Case 2 · free only',
 r6iDue_over:'Overdue',r6iDue_today:'Today',r6iDue_tmr:'Tomorrow',r6iFlag:'⚑ Has notes',r6iQ:'Search order no. / customer / PO',r6iQb:'Search request / order / SKU',
 r6iHead:'{tab} ({n}) · all checks passed {m}',r6iHeadB:'{tab} ({n})',r6iSortL:'Sort by',r6iSort_due:'Nearest due',r6iSort_wait:'Waiting longest',r6iSort_value:'Highest value',
 r6iBulk:'✓ Approve selected ({n})',r6iBulkQ:'Approve {n} items · total ฿{v}',r6iBulkOk:'Approve {n} items',r6iCancel:'Cancel',r6iPer:'Rows per page',r6iRange:'{a}–{b} of {n}',
 r6iC_sel:'Select page (passed checks only)',r6iC_order:'Order',r6iC_cust:'Customer',r6iC_flow:'Flow · Case',r6iC_due:'Due',r6iC_val:'Value ฿',r6iC_pcs:'Pieces',r6iC_by:'Submitted by',r6iC_wait:'Waiting',r6iC_chk:'Checks',r6iC_act:'Action',
 r6iW_over:'Past due',r6iW_back:'Sent back before',r6iW_borrow:'Uses borrowed Quota',r6iW_proxy:'Approving for Sales MT',r6iMinTip:'Minimum-price value · not a sale amount',
 r6iSku:'{n} SKU',r6iPcs:'{n} pcs',r6iHrs:'{n} h',r6iBiz:'{n} working days',r6iLeft:'{n} days left',r6iLeftOver:'Lock age passed',r6iSlaTip:'Waiting over {n} working day(s)',
 r6iOkAll:'All checks passed',r6iBadN:'⚠ {n}',r6iOneByOne:'Open one at a time',r6iMore:'More',r6iOpen:'Open order',r6iPriceOk:'Approve price',r6iNone:'No work waiting in this tab',
 r6iK_price:'Price',r6iK_gift:'Free items',r6iK_po:'Qty vs PO',r6iK_wos:'WOS',r6iK_lock:'Fully locked',r6iK_due:'Due date',r6iK_cust:'Customer data',
 r6iSt_ok:'Pass',r6iSt_bad:'Fail',r6iSt_na:'No data',r6iWhyPrice:'{sku} price {a} ≠ price list {b}',r6iWhyPriceOt:'Price still waits for the Sales Director',r6iWhyGift1:'{sku} free price {a} (Case 1 must be 0)',r6iWhyGift2:'{sku} free price {a} (must be 0 or minimum price {b})',
 r6iWhyPo:'{sku} {a} pcs > PO open qty {b}',r6iNoPo:'No PO Ticket',r6iNoWos:'No WOS data for the account',r6iWhyLock:'{sku} locked {a}/{b}',r6iWhyDue:'{n} days past due',r6iWhyAddr:'No delivery address',r6iWhyTax:'No tax ID',
 r6iSideChain:'Approval chain',r6iSideLines:'Lines',r6iSideChecks:'Checks',r6iSideHist:'History',r6iNext:'Next ›',r6iClose:'Close',r6iStepSub:'Submit',r6iStepA1:'Order review',r6iStepA2:'Document approval',
 r6iL_sku:'SKU',r6iL_name:'Name',r6iL_type:'Type',r6iL_qty:'Qty',r6iL_price:'Price',r6iL_quota:'Channel Quota',r6iPL:'Price list {p}',r6iQFree:'Free {a} → {b}',r6iNoQuota:'No Quota',r6iNoHist:'No history yet',
 r6iB_id:'Request',r6iB_order:'Order',r6iB_ch:'Channel',r6iB_qty:'Borrow (pcs)',r6iB_next:'Next-round Quota',r6iB_loans:'Open loans',r6iB_after:'Next round left after',r6iB_by:'Requested by',r6iBrOk:'Approve loan',r6iBrNo:'Reject'});
if(typeof HP!=='undefined')HP.reviewQueue=[[
 'แท็บแสดงเฉพาะงานของบทบาทคุณ: รอตรวจออเดอร์ · รออนุมัติเอกสาร · คำขอยืม Quota · อนุมัติราคา Other · ข้อยกเว้น Online · ขอยกเลิก · รอบ Quota',
 'รอตรวจออเดอร์: ตรวจลูกค้า · ราคา · จำนวน · ที่อยู่ · ของแถม แล้วกด ตรวจแล้ว · สร้าง Draft (ฝากขาย Case 1 = สร้าง SO ทันที)',
 'รออนุมัติเอกสาร: ตรวจร่างเอกสารก่อนสร้างเอกสารจริง · Case 1 = บัญชี · Case 2 = Sales Manager / หัวหน้า Marcom / Sales Director',
 'คอลัมน์ เช็ก: ราคา · ของแถม · จำนวนเทียบ PO · WOS · ล็อกครบ · กำหนดส่ง · ข้อมูลลูกค้า — ⚠ ไม่บล็อกการอนุมัติรายแถว แต่เลือกหลายรายการไม่ได้',
 'ตีกลับ / ปฏิเสธ ต้องใส่เหตุผลเสมอ · คนขอกับคนอนุมัติต้องเป็นคนละคน'],[
 'Tabs show only your role\'s work: order review · document approval · Quota borrow requests · Other price approval · Online exceptions · cancel requests · Quota round',
 'Order review: check customer · price · qty · address · free items, then Reviewed · make Draft (consignment Case 1 = make the SO at once)',
 'Document approval: check the draft before the real document · Case 1 = accounting · Case 2 = Sales Manager / Marcom lead / Sales Director',
 'Checks column: price · free items · qty vs PO · WOS · fully locked · due · customer data — ⚠ never blocks a single approval, only multi-select',
 'Send back / reject always need a reason · the requester never approves their own item']];

/* ---------------------------------------------------------------- A · tabs (borrow + Quota round join the shared counter: menu badge · Home) */
function r6iBorrows(){if(!session||typeof r4Borrows!=='function')return[];return r4Borrows().filter(b=>b.status==='pending'&&r4CanBorrowDecide(b)&&(r4Root()||visiblePartner(partner(b.partner))))}
function r6iCycle(){if(!session||typeof cr7Cycles!=='function')return null;const r=session.role,root=r4Root();
 for(const c of cr7Cycles()){if(c.status==='draft'&&(root||r==='planner'))return{c,step:'draft'};
  if(c.status==='review'){const miss=typeof r4bSmMissing==='function'?r4bSmMissing(c):[];if(miss.length&&miss.some(ch=>typeof r4bSmCan==='function'&&r4bSmCan(ch))&&(root||r==='manager'))return{c,step:'sm'};if(!miss.length&&(root||r==='director'))return{c,step:'dir'}}}
 return null}
{const B=cr7RqTabs;cr7RqTabs=function(){const T=B.apply(this,arguments);if(!session)return T;if(fuCan('r5.borrow')&&!T.includes('borrow'))T.push('borrow');if(r6iCycle()&&!T.includes('cycle'))T.push('cycle');
 return R6I_ORDER.filter(k=>T.includes(k)).concat(T.filter(k=>!R6I_ORDER.includes(k)))}}
{const B=cr7RqRows;cr7RqRows=function(tab){if(tab==='borrow')return r6iBorrows();if(tab==='cycle'){const c=r6iCycle();return c?[c.c]:[]}return B.apply(this,arguments)}}
function r6iParam(){const h=location.hash||'',i=h.indexOf('?');if(h&&!h.startsWith('#reviewQueue'))return null;const q=new URLSearchParams(i>=0?h.slice(i+1):(location.search||'').slice(1)),v=q.get('tab');return v?(R6I_ALIAS[v]||'?'):null}
function r6iPick(T){const want=r6iParam();if(want&&want!==R6I.urlSeen){R6I.urlSeen=want;if(T.includes(want)&&want!=='cycle'){cr7RqTab=want;R6I.chosen=true}}
 if(cr7RqTab&&cr7RqTab!==R6I.tabSeen&&T.includes(cr7RqTab))R6I.chosen=true;
 const work=T.filter(k=>k!=='cycle');if(!R6I.chosen||!work.includes(cr7RqTab))cr7RqTab=work.find(k=>cr7RqRows(k).length)||work[0]||'';
 if(cr7RqTab!==R6I.tabSeen){R6I.tabSeen=cr7RqTab;R6I.sel.clear();R6I.page=1;R6I.open=null}return cr7RqTab}

/* ---------------------------------------------------------------- row facts + D2 checks (data already in the app · no new call) */
function r6iChOf(o){const p=partner(o&&o.partner);if(p&&typeof cr7IsDirect==='function'&&cr7IsDirect(p))return'ot';const k=cr7Kind(o);return k==='mt-outright'?'mto':k==='mt-consign'?'mtc':k==='tt'?'tt':k==='online'||k==='marketplace'?'on':k==='nonsale'?'ns':'ot'}
function r6iList(sku,p){try{return p&&typeof jeRefPrice==='function'?+jeRefPrice(sku,p)||0:cr7ListPrice(sku)}catch(e){return cr7ListPrice(sku)}}
function r6iTicket(o){if(typeof cr7PoTickets!=='function')return null;const ref=shipPoRef(o);return cr7PoTickets().find(k=>k.orderId===o.id||(k.orders||[]).includes(o.id)||(ref&&k.poRef===ref))||null}
function r6iHeld(o){const m={};(typeof cr7OrderHolds==='function'?cr7OrderHolds(o.id,true):[]).forEach(h=>{m[h.sku]=(m[h.sku]||0)+(+h.qty||0)});return m}
function r6iChecks(o){const out=[],add=(k,st,why)=>out.push({k,st,why:why||''}),ch=r6iChOf(o),cs=r4Case(o),L=getOrderLines(o),p=partner(o.partner)||null;
 const sale=L.filter(l=>r4Sale(l)&&+l.qty>0),free=L.filter(l=>!r4Sale(l)&&+l.qty>0);
 if(sale.length){if(ch==='ot'){const pend=!!(o.cr7Approval&&o.cr7Approval.pending);add('price',pend?'bad':'ok',pend?t('r6iWhyPriceOt'):'')}
  else{const bad=sale.filter(l=>Math.abs((+l.price||0)-r6iList(l.sku,p))>0.005);add('price',bad.length?'bad':'ok',bad.map(l=>tp('r6iWhyPrice',{sku:l.sku,a:n(+l.price||0),b:n(r6iList(l.sku,p))})).join(' · '))}}
 {const bad=free.filter(l=>{const pr=+l.price||0;return cs===1?pr>0:!(pr===0||Math.abs(pr-trMinPrice(l.sku))<0.005)});add('gift',bad.length?'bad':'ok',bad.map(l=>cs===1?tp('r6iWhyGift1',{sku:l.sku,a:n(+l.price||0)}):tp('r6iWhyGift2',{sku:l.sku,a:n(+l.price||0),b:n(trMinPrice(l.sku))})).join(' · '))}
 if(ch==='mto'||ch==='mtc'){const k=r6iTicket(o);if(!k)add('po','na',t('r6iNoPo'));else{const ref=k.poRef,others=(db.orders||[]).filter(x=>x.id!==o.id&&liveOrder(x)&&(x.id===k.orderId||(k.orders||[]).includes(x.id)||(ref&&shipPoRef(x)===ref))),why=[];
  const by={};sale.forEach(l=>by[l.sku]=(by[l.sku]||0)+(+l.qty||0));Object.entries(by).forEach(([sku,q])=>{const tq=(k.lines||[]).filter(x=>x.sku===sku).reduce((s,x)=>s+(+x.qty||0),0),oq=others.reduce((s,x)=>s+getOrderLines(x).filter(l=>l.sku===sku&&r4Sale(l)).reduce((a,l)=>a+(+l.qty||0),0),0),open=Math.max(0,tq-oq);if(q>open)why.push(tp('r6iWhyPo',{sku,a:n(q),b:n(open)}))});
  add('po',why.length?'bad':'ok',why.join(' · '))}}
 if(ch==='mtc'){const cap=p&&(p.wosCap||p.wos);add('wos','na',cap?'':t('r6iNoWos'))}
 {const H=r6iHeld(o),need={};L.forEach(l=>{if(+l.qty>0)need[l.sku]=(need[l.sku]||0)+(+l.qty||0)});const why=Object.entries(need).filter(([s,q])=>(H[s]||0)<q).map(([s,q])=>tp('r6iWhyLock',{sku:s,a:n(H[s]||0),b:n(q)}));add('lock',why.length?'bad':'ok',why.join(' · '))}
 {const due=cr7Due(o),dd=due?opsDays(due):null;add('due',dd!=null&&dd<0?'bad':'ok',dd!=null&&dd<0?tp('r6iWhyDue',{n:-dd}):'')}
 if(cs===1){const why=[];if(!String(o.address||o.billingAddress||'').trim())why.push(t('r6iWhyAddr'));const taxKnown=(db.partners||[]).some(x=>'taxId' in x);if(taxKnown&&!(o.taxId||(p&&p.taxId)))why.push(t('r6iWhyTax'));add('cust',why.length?'bad':'ok',why.join(' · '))}
 return out}
function r6iSubAt(o){return(o.r4&&o.r4.subAt)||(o.submit&&o.submit.time)||o.time||0}
function r6iSubBy(o){const e=[...(o.events||[])].reverse().find(x=>x.key==='cr7EvSubmit');if(e)return e.actorName||e.actor||'';const r=o.r4&&o.r4.subBy;return r?(t('role_'+r)!=='role_'+r?t('role_'+r):r):''}
function r6iBiz(a,b){let d=new Date(a),k=0;const e=new Date(b);d.setHours(0,0,0,0);while(true){d.setDate(d.getDate()+1);if(d>e)break;const w=d.getDay();if(w!==0&&w!==6)k++}return k}
function r6iInfo(o){const L=getOrderLines(o),cs=r4Case(o),due=cr7Due(o)||'',dd=due?opsDays(due):null,ck=r6iChecks(o);
 return{o,id:o.id,ch:r6iChOf(o),cs,due,dd,ck,bad:ck.filter(c=>c.st==='bad'),pcs:L.reduce((s,l)=>s+(+l.qty||0),0),skus:new Set(L.map(l=>l.sku)).size,
  val:cs===2?L.reduce((s,l)=>s+(+l.qty||0)*trMinPrice(l.sku),0):cr7Amount(o),sub:r6iSubAt(o),po:shipPoRef(o)}}
function r6iDueK(dd){return dd==null?'none':dd<0?'over':dd===0?'today':dd===1?'tmr':'later'}
function r6iMatch(x,skip){if(skip!=='ch'&&R6I.ch!=='all'&&x.ch!==R6I.ch)return false;if(x.b)return r6iQ(x);
 if(skip!=='cs'&&R6I.cs!=='all'&&String(x.cs)!==R6I.cs)return false;if(skip!=='due'&&R6I.due!=='all'&&r6iDueK(x.dd)!==R6I.due)return false;if(skip!=='flag'&&R6I.flag&&!x.bad.length)return false;return r6iQ(x)}
function r6iQ(x){if(!R6I.q)return true;const q=R6I.q.toLowerCase();return(x.b?[x.b.id,x.b.orderId,x.b.sku]:[x.id,x.o.customer,x.po]).some(s=>String(s||'').toLowerCase().includes(q))}
function r6iSort(A){const s=R6I.sort;return A.sort((a,b)=>s==='value'?b.val-a.val:s==='wait'?a.sub-b.sub:((a.dd==null?1e9:a.dd)-(b.dd==null?1e9:b.dd))||a.sub-b.sub)}
function r6iItems(tab){if(tab==='borrow')return r6iBorrows().map(b=>{const o=cr7OrderById(b.orderId);return{b,o,id:b.id,ch:o?r6iChOf(o):'ot',sub:b.at||0,val:b.qty,dd:null,bad:[]}});return cr7RqRows(tab).map(r6iInfo)}
function r6iView(tab){const A=r6iItems(tab);return{A,rows:r6iSort(A.filter(x=>r6iMatch(x)))}}
function r6iWasBack(o){return(o.events||[]).some(e=>e.key==='r4EvBack')}
function r6iBorrowed(o){return typeof r4Borrows==='function'&&r4Borrows().some(b=>b.orderId===o.id&&b.status==='approved')}
function r6iProxy(o,tab){if(tab==='a1')return typeof r4ProxyNow==='function'&&r4ProxyNow(o);return!!(o.draft&&o.draft.a1&&o.draft.a1.proxy)}

/* ---------------------------------------------------------------- C · one row · main button + ⋯ */
function r6iIvOnly(o,tab){return tab==='a2'&&typeof cr7OnlineIvReady==='function'&&cr7OnlineIvReady(o)}
function r6iMainLbl(o,tab){return tab==='a1'?(typeof r4bOneStep==='function'&&r4bOneStep(o)?t('r4bA1So'):t('r4A1')):tab==='a2'?(r6iIvOnly(o,tab)?t('r4A2Iv'):t('r4A2')):tab==='price'?t('r6iPriceOk'):t('cr7RqOk')}
function r6iMain(o,tab){const id=esc(o.id),one=tab==='a1'&&typeof r4bOneStep==='function'&&r4bOneStep(o);return`<button type="button" class="primary r6i-go" data-r6i-ok="${id}"${one?' data-r4b-onestep':''}>${esc(r6iMainLbl(o,tab))}</button>`}
function r6iSecond(o,tab){const id=esc(o.id);if(tab==='a1'||tab==='a2')return r6iIvOnly(o,tab)?[]:[`<button type="button" data-r6i-back="${id}">${t('r4Back')}</button>`,`<button type="button" data-r6i-rej="${id}">${t('r4Reject')}</button>`];return[`<button type="button" data-r6i-no="${id}">${t('cr7RqNo')}</button>`]}
function r6iWaitHTML(x){const ms=Date.now()-(x.sub||Date.now()),h=Math.floor(ms/36e5),bz=r6iBiz(x.sub||Date.now(),Date.now()),sla=1,late=bz>=sla;
 const main=h<24?tp('r6iHrs',{n:Math.max(0,h)}):tp('r6iBiz',{n:bz});let left='';const days=r4Set().lockDays;
 if(days&&x.o){const st=x.o.r4&&x.o.r4.lockStart,exp=r4Exp(x.o)||(st?r4AddBiz(st,days):null);if(exp){const d=Math.ceil((exp-Date.now())/864e5);left=`<small class="r6i-left" data-r6i-left="${d}">${d>=0?tp('r6iLeft',{n:d}):t('r6iLeftOver')}</small>`}}
 return`<span class="${late?'r6i-late':''}" title="${late?esc(tp('r6iSlaTip',{n:sla})):''}">${esc(main)}</span>${left}`}
function r6iDueHTML(x){if(!x.due)return'<span class="muted">—</span>';const k=r6iDueK(x.dd);return`${esc(typeof fmtDate==='function'?fmtDate(x.due):x.due)}${['over','today','tmr'].includes(k)?`<small><span class="r6i-due r6i-due-${k}">${t('r6iDue_'+k)}</span></small>`:''}`}
function r6iChkHTML(x){if(!x.bad.length)return`<span class="r6i-ok" data-r6i-chk="0" title="${esc(t('r6iOkAll'))}">✓</span>`;return`<span class="r6i-bad" data-r6i-chk="${x.bad.length}" title="${esc(x.bad.map(c=>t('r6iK_'+c.k)+': '+c.why).join('\n'))}">${tp('r6iBadN',{n:x.bad.length})}</span>`}
function r6iRowHTML(x,tab){const o=x.o,id=esc(o.id),ok=!x.bad.length,p=partner(o.partner)||{};
 const W=[x.dd!=null&&x.dd<0?'over':null,r6iWasBack(o)?'back':null,r6iBorrowed(o)?'borrow':null,r6iProxy(o,tab)?'proxy':null].filter(Boolean);
 const draft=tab==='a2'?(r6iIvOnly(o,tab)?'SO '+((orderDoc(o)||{}).so||'')+' → IV':(o.draft&&o.draft.no)||''):'';
 return`<tr data-r6i-row="${id}" class="${R6I.open===o.id?'r6i-on':''}${ok?'':' r6i-warnrow'}">
<td class="r6i-c1"><input type="checkbox" data-r6i-sel="${id}" ${ok?'':`disabled title="${esc(t('r6iOneByOne'))}"`} ${ok&&R6I.sel.has(o.id)?'checked':''} aria-label="${id}"></td>
<td><button type="button" class="linkish r6i-no" data-hm-order="${id}">${id}</button>${W.length?`<span class="r6i-ws">${W.map(k=>`<span class="r6i-w r6i-w-${k}" data-r6i-w="${k}">${t('r6iW_'+k)}</span>`).join('')}</span>`:''}</td>
<td>${esc(o.customer||p.name||'')}${x.po?`<small>PO ${esc(x.po)}</small>`:''}</td>
<td>${t('r6iCh_'+x.ch)}<small>${t('r6iCase_'+x.cs)}</small>${draft?`<small>${esc(draft)}</small>`:''}</td>
<td>${r6iDueHTML(x)}</td>
<td class="num">${x.cs===2?`<span class="r6i-min" title="${esc(t('r6iMinTip'))}">${n(x.val)}</span>`:n(x.val)}</td>
<td class="num">${n(x.pcs)}<small>${tp('r6iSku',{n:x.skus})}</small></td>
<td>${esc(r6iSubBy(o))}<small>${x.sub?esc(fmtDateTime(x.sub)):''}</small></td>
<td>${r6iWaitHTML(x)}</td>
<td>${r6iChkHTML(x)}</td>
<td class="r6i-act">${r6iMain(o,tab)}<details class="r6i-more"><summary aria-label="${esc(t('r6iMore'))}" title="${esc(t('r6iMore'))}">⋯</summary><div class="r6i-menu">${r6iSecond(o,tab).join('')}<button type="button" data-hm-order="${id}">${t('r6iOpen')}</button></div></details></td></tr>`}

/* ---------------------------------------------------------------- C2 · borrow requests */
function r6iBorrowRow(x){const b=x.b,o=x.o,id=esc(b.id),nq=r4NextQuota(b.partner,b.sku),after=nq.base-nq.loans,ms=Date.now()-(b.at||Date.now()),h=Math.floor(ms/36e5),bz=r6iBiz(b.at||Date.now(),Date.now());
 const who=(fuProfiles||[]).find(p=>p.id===b.by),byN=who?who.name:(b.by||'');
 return`<tr data-r6i-brow="${id}" data-r6i-border="${esc(b.orderId)}"><td>${id}</td><td><button type="button" class="linkish" data-hm-order="${esc(b.orderId)}">${esc(b.orderId)}</button>${o?`<small>${esc(o.customer||'')}</small>`:''}</td>
<td>${t('r6iCh_'+x.ch)}<small>${esc(b.ch||'')}</small></td><td><b>${esc(b.sku)}</b><small>${esc((opsMaster(b.sku)||{}).name||'')}</small></td><td class="num">${n(b.qty)}</td>
<td class="num">${n(nq.base)}<small>${esc(nq.month)}</small></td><td class="num">${n(nq.loans)}</td><td class="num"><b class="${after<0?'r6i-neg':''}" data-r6i-after="${after}">${n(after)}</b></td>
<td>${esc(byN)}<small>${b.at?esc(fmtDateTime(b.at)):''}</small></td><td><span class="${bz>=1?'r6i-late':''}">${h<24?tp('r6iHrs',{n:Math.max(0,h)}):tp('r6iBiz',{n:bz})}</span></td>
<td class="r6i-act"><button type="button" class="primary r6i-go" data-r4-br="ok|${id}">${t('r6iBrOk')}</button><details class="r6i-more"><summary aria-label="${esc(t('r6iMore'))}">⋯</summary><div class="r6i-menu"><button type="button" data-r4-br="no|${id}">${t('r6iBrNo')}</button><button type="button" data-hm-order="${esc(b.orderId)}">${t('r6iOpen')}</button></div></details></td></tr>`}

/* ---------------------------------------------------------------- D · side panel */
function r6iFlowKey(o){const c=r6iChOf(o);if(c==='ns'){const p=partner(o.partner)||{};return typeof r5uPT==='function'&&r5uPT(p)==='KA'?'kol':'tester'}return c}
function r6iWho(o,step){try{const F=r5uFlows().find(r=>r[0]===r6iFlowKey(o));if(!F)return'';const v=step==='a1'?F[3]:(r4Case(o)===1?F[4]:F[5]);return String(v||'').replace(/\*/g,'').replace(/\s*→.*$/,'').trim()}catch(e){return''}}
function r6iChain(o){const s=cr7Stage(o),a1=o.draft&&o.draft.a1,one=typeof r4bOneStep==='function'&&r4bOneStep(o);
 const who=x=>{const p=(fuProfiles||[]).find(p=>p.id===x.by);return p?p.name:(x.role?t('role_'+x.role):x.by||'')};
 const st=[`<span class="r6i-step ok">${t('r6iStepSub')} ${esc(r6iSubBy(o))} ✓</span>`];
 st.push(s>=3||a1?`<span class="r6i-step ok">${t('r6iStepA1')} ${esc(a1?who(a1):r6iWho(o,'a1'))} ✓</span>`:`<span class="r6i-step now">${t('r6iStepA1')} ${esc(r6iWho(o,'a1'))} ⏳</span>`);
 const w2=r6iWho(o,'a2');if(!one&&w2&&w2!=='—')st.push(`<span class="r6i-step ${s===3?'now':s>3?'ok':''}">${t('r6iStepA2')} ${esc(w2)}${s===3?' ⏳':s>3?' ✓':''}</span>`);
 return st.join('<span class="r6i-arr">→</span>')}
function r6iLinesHTML(o){const ch=r6iChOf(o),p=partner(o.partner)||null,pool=ch==='ot'?null:(typeof qpCh==='function'?qpCh(o.partner):null),H=r6iHeld(o);
 return`<table class="c5-skip r6i-ltab" data-r6i-lines><thead><tr><th>${t('r6iL_sku')} · ${t('r6iL_name')}</th><th>${t('r6iL_type')}</th><th class="num">${t('r6iL_qty')}</th><th class="num">${t('r6iL_price')}</th><th>${t('r6iL_quota')}</th></tr></thead><tbody>${getOrderLines(o).map(l=>{const sale=r4Sale(l),lp=sale?r6iList(l.sku,p):null,ty=sale?'sale':(l.lineType||'gift');
  let q=`<span class="muted">${t('r6iNoQuota')}</span>`;if(pool){try{const S=qpState(pool,l.sku),mine=H[l.sku]||0;q=tp('r6iQFree',{a:n(S.free+mine),b:n(S.free)})}catch(e){}}
  return`<tr><td><b>${esc(l.sku)}</b><small>${esc((opsMaster(l.sku)||{}).name||'')}</small></td><td>${esc(t('r4LT_'+ty)!=='r4LT_'+ty?t('r4LT_'+ty):ty)}</td><td class="num">${n(+l.qty||0)}</td><td class="num">${n(+l.price||0)}${sale&&Math.abs((+l.price||0)-lp)>0.005?`<small class="r6i-neg">${tp('r6iPL',{p:n(lp)})}</small>`:''}</td><td>${q}</td></tr>`}).join('')}</tbody></table>`}
function r6iHist(o){const E=(o.events||[]).filter(e=>/Submit|Back|Borrow|Reject|A1|A2|Draft|Hold|Proxy/i.test(e.key||'')).slice(-8).reverse();
 if(!E.length)return`<p class="muted small">${t('r6iNoHist')}</p>`;
 const clean=s=>String(s||'').replace(/\bA1\b/g,t('r6iStepA1')).replace(/\bA2\b/g,t('r6iStepA2')).replace(/\bDirect\b/g,'Other');
 return`<ul class="r6i-hist">${E.map(e=>`<li><time>${esc(fmtDateTime(e.time))}</time><b>${esc(clean(t(e.key)))}</b><span>${esc(clean(e.detail))}</span><small>${esc(e.actorName||e.actor||'')}</small></li>`).join('')}</ul>`}
function r6iSideHTML(x,tab,rows){const o=x.o,id=esc(o.id),i=rows.findIndex(r=>r.id===o.id),nx=i>=0&&i<rows.length-1?rows[i+1].id:'';
 const ck=x.ck.map(c=>`<li class="r6i-ck-${c.st}" data-r6i-ck="${c.k}" data-st="${c.st}"><span>${c.st==='ok'?'✓':c.st==='bad'?'⚠':'–'}</span><b>${t('r6iK_'+c.k)}</b><em>${t('r6iSt_'+c.st)}</em>${c.why?`<small>${esc(c.why)}</small>`:''}</li>`).join('');
 return`<aside class="r6i-side" data-r6i-side="${id}" aria-label="${id}"><div class="r6i-shead"><div><b class="r6i-sid">${id}</b><span>${t('r6iCh_'+x.ch)} · ${t('r6iCase_'+x.cs)}</span><span>${esc(o.customer||'')}${x.po?` · PO ${esc(x.po)}`:''}</span></div><button type="button" class="quiet" data-r6i-close aria-label="${esc(t('r6iClose'))}">×</button></div>
<div class="r6i-sbody"><h3>${t('r6iSideChain')}</h3><p class="r6i-chain" data-r6i-chain>${r6iChain(o)}</p>
<h3>${t('r6iSideLines')}</h3>${r6iLinesHTML(o)}
<h3>${t('r6iSideChecks')}</h3><ul class="r6i-cks" data-r6i-cks>${ck}</ul>
<h3>${t('r6iSideHist')}</h3>${r6iHist(o)}</div>
<div class="r6i-sfoot">${r6iMain(o,tab)}${r6iSecond(o,tab).join('')}<button type="button" data-r6i-next="${esc(nx)}" ${nx?'':'disabled'}>${t('r6iNext')}</button></div></aside>`}

/* ---------------------------------------------------------------- the page */
function r6iChip(attr,k,cur,label,cnt){return`<button type="button" class="r4s-chip${String(cur)===String(k)?' on':''}" data-${attr}="${k}" aria-pressed="${String(cur)===String(k)}" data-n="${cnt}">${label} <i>${n(cnt)}</i></button>`}
function r6iScopeChs(){if(!session)return[];if(r4Root()||['director','finance','admin','ceo','marcomLead'].includes(session.role))return R6I_CHS;const g=r4Grp();return g==='MT'?['mto','mtc','ns']:g==='TT'?['tt','ns']:g==='Ecom'||g==='ECOM'?['on','ns']:session.role==='salesAdmin'&&!g?['ot']:R6I_CHS}
function r6iPage(){const T=cr7RqTabs(),tab=r6iPick(T),V=r6iView(tab),A=V.A,all=V.rows,isB=tab==='borrow';
 const pages=Math.max(1,Math.ceil(all.length/R6I.per));if(R6I.page>pages)R6I.page=pages;const a=(R6I.page-1)*R6I.per,R=all.slice(a,a+R6I.per);
 const okIds=new Set(all.filter(x=>!x.bad.length).map(x=>x.id));[...R6I.sel].forEach(id=>{if(!okIds.has(id))R6I.sel.delete(id)});
 if(R6I.open&&!A.some(x=>x.id===R6I.open))R6I.open=null;
 const cnt=(dim,f)=>A.filter(x=>r6iMatch(x,dim)&&f(x)).length;
 const chs=[...new Set(r6iScopeChs().concat(A.map(x=>x.ch)))].filter(c=>R6I_CHS.includes(c)).sort((x,y)=>R6I_CHS.indexOf(x)-R6I_CHS.indexOf(y));
 const tabsH=T.length>1?`<div class="r4s-tabs r6i-tabs" role="tablist">${T.map(k=>k==='cycle'?`<button type="button" role="tab" class="r4s-tab r6i-link" data-r6i-tab="cycle" data-n="1" title="${esc(t('r6iCycleTip'))}">${t('r6iCycleTab')} <b>1</b></button>`:`<button type="button" role="tab" class="r4s-tab${k===tab?' on':''}" aria-selected="${k===tab}" data-r6i-tab="${k}" data-n="${cr7RqRows(k).length}">${t('cr7Rq_'+k)} <b>${n(cr7RqRows(k).length)}</b></button>`).join('')}</div>`:`<div class="r6i-one"><b>${t('cr7Rq_'+tab)}</b></div>`;
 const top=`<div class="r4s-top r6i-top">${tabsH}<div class="r4s-tools"><button type="button" data-r6i-refresh>↻ ${t('r6iRefresh')}</button><button type="button" data-r6i-xls>⤓ ${t('r6iXls')}</button></div></div>`;
 const f1=`<div class="r4s-frow"><span class="r4s-fl">${t('r6iChL')}</span>${r6iChip('r6i-ch','all',R6I.ch,t('r6iAll'),cnt('ch',()=>true))}${chs.map(c=>r6iChip('r6i-ch',c,R6I.ch,t('r6iCh_'+c),cnt('ch',x=>x.ch===c))).join('')}</div>`;
 const f2=isB?'':`<div class="r4s-frow"><span class="r4s-fl">${t('r6iCsL')}</span>${r6iChip('r6i-cs','all',R6I.cs,t('r6iAll'),cnt('cs',()=>true))}${['1','2'].map(c=>r6iChip('r6i-cs',c,R6I.cs,t('r6iCs_'+c),cnt('cs',x=>String(x.cs)===c))).join('')}
 <span class="r4s-fl r6i-fl2">${t('r6iDueL')}</span>${r6iChip('r6i-due','all',R6I.due,t('r6iAll'),cnt('due',()=>true))}${['over','today','tmr'].map(c=>r6iChip('r6i-due',c,R6I.due,t('r6iDue_'+c),cnt('due',x=>r6iDueK(x.dd)===c))).join('')}
 <button type="button" class="r4s-chip r6i-flag${R6I.flag?' on':''}" data-r6i-flag aria-pressed="${R6I.flag}" data-n="${cnt('flag',x=>x.bad.length>0)}">${t('r6iFlag')} <i>${n(cnt('flag',x=>x.bad.length>0))}</i></button></div>`;
 const f3=`<div class="r4s-frow r4s-frow-q"><input type="search" class="r4s-q" data-r6i-q value="${esc(R6I.q)}" placeholder="${esc(t(isB?'r6iQb':'r6iQ'))}" aria-label="${esc(t(isB?'r6iQb':'r6iQ'))}"></div>`;
 const m=all.filter(x=>!x.bad.length).length,selN=R6I.sel.size,okR=R.filter(x=>!x.bad.length);
 const head=`<div class="r4s-lhead r6i-lhead"><h2 data-r6i-count="${all.length}" data-r6i-okn="${m}">${isB?tp('r6iHeadB',{tab:t('cr7Rq_'+tab),n:n(all.length)}):tp('r6iHead',{tab:t('cr7Rq_'+tab),n:n(all.length),m:n(m)})}</h2>
 ${isB?'':`<label class="r4s-sort">${t('r6iSortL')} <select data-r6i-sort>${['due','wait','value'].map(k=>`<option value="${k}" ${R6I.sort===k?'selected':''}>${t('r6iSort_'+k)}</option>`).join('')}</select></label>
 <button type="button" class="primary r6i-bulk${selN?'':' r6i-faded'}" data-r6i-bulk="${selN}" ${selN?'':'aria-disabled="true"'}>${tp('r6iBulk',{n:n(selN)})}</button>`}</div>`;
 const th=isB?['r6iB_id','r6iB_order','r6iB_ch','r6iL_sku','r6iB_qty','r6iB_next','r6iB_loans','r6iB_after','r6iB_by','r6iC_wait','r6iC_act'].map((k,i)=>`<th class="${[4,5,6,7].includes(i)?'num':''}">${t(k)}</th>`).join('')
  :`<th class="r6i-c1"><input type="checkbox" data-r6i-all ${okR.length&&okR.every(x=>R6I.sel.has(x.id))?'checked':''} ${okR.length?'':'disabled'} aria-label="${esc(t('r6iC_sel'))}" title="${esc(t('r6iC_sel'))}"></th>`+['order','cust','flow','due','val','pcs','by','wait','chk','act'].map(k=>`<th class="${['val','pcs'].includes(k)?'num':''}">${t('r6iC_'+k)}</th>`).join('');
 const body=R.map(x=>isB?r6iBorrowRow(x):r6iRowHTML(x,tab)).join('')||`<tr><td colspan="11"><div class="empty">${t('r6iNone')}</div></td></tr>`;
 const pager=`<div class="r4s-pager c5-pager r6i-pager" data-r6i-pager><label>${t('r6iPer')} <select data-r6i-per>${[25,50,100].map(v=>`<option value="${v}" ${R6I.per===v?'selected':''}>${v}</option>`).join('')}</select></label><span>${tp('r6iRange',{a:all.length?a+1:0,b:a+R.length,n:n(all.length)})}</span><span class="r4s-pages"><button type="button" data-r6i-page="${R6I.page-1}" ${R6I.page<=1?'disabled':''} aria-label="‹">‹</button>${Array.from({length:pages},(_,i)=>`<button type="button" class="${R6I.page===i+1?'on':''}" data-r6i-page="${i+1}">${i+1}</button>`).join('')}<button type="button" data-r6i-page="${R6I.page+1}" ${R6I.page>=pages?'disabled':''} aria-label="›">›</button></span></div>`;
 const open=!isB&&R6I.open?all.find(x=>x.id===R6I.open)||A.find(x=>x.id===R6I.open):null;
 return`<div class="r4s r6i" data-r6i data-r6i-tab-now="${tab}">${top}
<section class="r4s-card r6i-filters" data-r6i-f>${f1}${f2}${f3}</section>
<section class="r4s-card r4s-list r6i-list">${head}<div class="r6i-split${open?' open':''}"><div class="r6i-main"><div class="r4s-scroll"><table class="r4s-table r6i-table c5-skip" data-r6i-table="${tab}"><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table></div>${pager}</div>${open?r6iSideHTML(open,tab,all):''}</div></section></div>`}
{const B=cr7RqPage;cr7RqPage=function(){if(!session)return B.apply(this,arguments);const T=cr7RqTabs();if(!T.length)return B.apply(this,arguments);if(!T.filter(k=>k!=='cycle').length)return`<div class="r4s r6i" data-r6i><div class="r4s-top r6i-top"><div class="r4s-tabs r6i-tabs" role="tablist"><button type="button" role="tab" class="r4s-tab r6i-link" data-r6i-tab="cycle" data-n="1">${t('r6iCycleTab')} <b>1</b></button></div></div><section class="r4s-card"><div class="empty">${t('r6iCycleTip')}</div></section></div>`;return r6iPage()}}

/* ---------------------------------------------------------------- E · Home "คิวงานของฉัน": the borrow / round rows go to their own tab or page */
{const B=homeData;homeData=function(){const D=B.apply(this,arguments);try{if(D&&Array.isArray(D.work))D.work.forEach(w=>{const g=String(w.go||'');
 if(g.includes('data-cr7-rq-home="cycle"')){w.go='data-hm-go="allocation" data-cr7-rq-home="cycle" data-n="1"';w.due=Date.now()+864e5}
 else if(g.includes('data-cr7-rq-home="borrow"')){const B2=r6iBorrows();w.due=(B2.length?Math.min(...B2.map(b=>b.at||Date.now())):Date.now())+864e5}})}catch(e){console.warn('r6i home',e)}return D}}

/* ---------------------------------------------------------------- B3 · subtitle one line · URL ?tab= */
{const B=bind;bind=function(){B.apply(this,arguments);if(view!=='reviewQueue'||!session||!document.querySelector('#page [data-r6i]'))return;
 const m=document.querySelector('.pagehead .heading .muted');if(m)m.textContent=t('cr7RqSub');
 const k=R6I_URL[cr7RqTab];if(k){const want='#reviewQueue?tab='+k;if(location.hash!==want&&(location.hash===''||location.hash.startsWith('#reviewQueue'))){try{history.replaceState(null,'',location.pathname+location.search.replace(/([?&])tab=[^&]*&?/,'$1').replace(/[?&]$/,'')+want)}catch{}}R6I.urlSeen=cr7RqTab}
 if(R6I.open){const r=document.querySelector(`[data-r6i-row="${CSS.escape(R6I.open)}"]`);if(r&&r.scrollIntoViewIfNeeded)r.scrollIntoViewIfNeeded(false)}}}
window.addEventListener('hashchange',()=>{if(view==='reviewQueue'&&session){const w=r6iParam();if(w&&w!=='?'&&w!==cr7RqTab){R6I.urlSeen=null;render()}}});
{const B=typeof logout==='function'?logout:null;if(B)logout=function(){cr7RqTab='';Object.assign(R6I,{ch:'all',cs:'all',due:'all',flag:false,q:'',sort:'due',page:1,open:null,urlSeen:null,tabSeen:null,chosen:false});R6I.sel.clear();return B.apply(this,arguments)}}
{const B=logoutForUserSwitch;logoutForUserSwitch=function(){cr7RqTab='';Object.assign(R6I,{ch:'all',cs:'all',due:'all',flag:false,q:'',page:1,open:null,urlSeen:null,tabSeen:null,chosen:false});R6I.sel.clear();return B.apply(this,arguments)}}

/* ---------------------------------------------------------------- events */
function r6iAfter(id,msg,nextId){persist();if(R6I.open===id)R6I.open=nextId||null;R6I.sel.delete(id);render();if(typeof cr7Refresh==='function')cr7Refresh(id);if(msg)toast(msg)}
function r6iNextOf(id){const V=r6iView(cr7RqTab),i=V.rows.findIndex(x=>x.id===id);return i>=0&&i<V.rows.length-1?V.rows[i+1].id:(i>0?V.rows[i-1].id:null)}
function r6iApprove(id){const tab=cr7RqTab,nx=r6iNextOf(id),r=cr7RqApprove([id],tab);r6iAfter(id,r.count?tp(tab==='a1'||tab==='a2'?'r4Done':'cr7RqDone',{n:r.count}):t(r.error||'denied'),R6I.open===id&&r.count?nx:id);return r}
function r6iXls(){const tab=cr7RqTab,V=r6iView(tab),isB=tab==='borrow';
 const rows=V.rows.map(x=>isB?{Request:x.b.id,Order:x.b.orderId,Channel:t('r6iCh_'+x.ch),SKU:x.b.sku,Qty:x.b.qty,Status:x.b.status}:{Order:x.id,Customer:x.o.customer||'',PO:x.po,Channel:t('r6iCh_'+x.ch),Case:x.cs,Due:x.due,Value:x.val,Pieces:x.pcs,SKUs:x.skus,'Submitted by':r6iSubBy(x.o),Checks:x.bad.length?x.bad.map(c=>t('r6iK_'+c.k)).join(', '):'OK'});
 if(window.XLSX&&XLSX.utils&&!window.SHIP_NO_PRINT){const ws=XLSX.utils.json_to_sheet(rows),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Queue');XLSX.writeFile(wb,'review-queue-'+(R6I_URL[tab]||tab)+'-'+dateKey(Date.now()).replace(/-/g,'')+'.xlsx')}return rows.length}
function r6iAskBulk(){const tab=cr7RqTab,V=r6iView(tab),S=V.rows.filter(x=>R6I.sel.has(x.id)&&!x.bad.length);if(!S.length)return toast(t('noResults'));const v=S.reduce((s,x)=>s+(+x.val||0),0);
 showModal(`<div class="dialogbody r6i-confirm" data-r6i-confirm data-ids="${esc(S.map(x=>x.id).join(','))}"><h2>${tp('r6iBulk',{n:n(S.length)})}</h2><p>${tp('r6iBulkQ',{n:n(S.length),v:n(v)})}</p><div class="r4s-cbtn"><button type="button" class="primary" data-r6i-bulk-ok>${tp('r6iBulkOk',{n:n(S.length)})}</button><button type="button" data-close>${t('r6iCancel')}</button></div></div>`);bindClose()}
document.addEventListener('click',e=>{if(!session||view!=='reviewQueue')return;const el=e.target.closest&&e.target.closest('[data-r6i-tab],[data-r6i-ch],[data-r6i-cs],[data-r6i-due],[data-r6i-flag],[data-r6i-page],[data-r6i-refresh],[data-r6i-xls],[data-r6i-ok],[data-r6i-back],[data-r6i-rej],[data-r6i-no],[data-r6i-bulk],[data-r6i-bulk-ok],[data-r6i-close],[data-r6i-next],[data-r6i-row]');if(!el)return;const d=el.dataset;
 if(d.r6iRow!=null){if(e.target.closest('button,a,input,select,summary,details,label'))return;R6I.open=R6I.open===d.r6iRow?null:d.r6iRow;return render()}
 e.preventDefault();e.stopPropagation();const det=el.closest('details');if(det)det.open=false;
 if(d.r6iTab){if(d.r6iTab==='cycle'){const c=r6iCycle();if(typeof Q8!=='undefined'&&Q8)Q8.tab='cyc';return navigate('allocation')}cr7RqTab=d.r6iTab;R6I.chosen=true;Object.assign(R6I,{ch:'all',cs:'all',due:'all',flag:false,q:'',page:1,open:null});R6I.sel.clear();return render()}
 if(d.r6iCh){R6I.ch=d.r6iCh;R6I.page=1;return render()}if(d.r6iCs){R6I.cs=d.r6iCs;R6I.page=1;return render()}if(d.r6iDue){R6I.due=d.r6iDue;R6I.page=1;return render()}if(d.r6iFlag!=null){R6I.flag=!R6I.flag;R6I.page=1;return render()}
 if(d.r6iPage){R6I.page=Math.max(1,+d.r6iPage);return render()}if(d.r6iRefresh!=null){render();return toast(t('r6iRefresh'))}if(d.r6iXls!=null){const k=r6iXls();return toast('Excel · '+n(k))}
 if(d.r6iOk)return r6iApprove(d.r6iOk);
 if(d.r6iBack)return r4DoBack(d.r6iBack);if(d.r6iRej)return r4DoReject(d.r6iRej);
 if(d.r6iNo){const id=d.r6iNo,tab=cr7RqTab;return cr7ReasonModal(t('cr7RqNo')+' · '+id,why=>cr7RqReject(id,tab,why))}
 if(d.r6iBulkOk!=null){const box=el.closest('[data-r6i-confirm]'),ids=String(box&&box.dataset.ids||'').split(',').filter(Boolean),m=document.getElementById('modal');if(m&&m.open)m.close();const r=cr7RqApprove(ids,cr7RqTab);ids.forEach(id=>R6I.sel.delete(id));persist();render();return toast(tp(cr7RqTab==='a1'||cr7RqTab==='a2'?'r4Done':'cr7RqDone',{n:r.count}))}
 if(d.r6iBulk!=null)return r6iAskBulk();
 if(d.r6iClose!=null){R6I.open=null;return render()}
 if(d.r6iNext!=null){if(d.r6iNext){R6I.open=d.r6iNext;render()}return}
},true);
document.addEventListener('change',e=>{if(!session||view!=='reviewQueue')return;const el=e.target;if(!el||!el.dataset)return;const d=el.dataset;
 if(d.r6iSel){if(el.checked)R6I.sel.add(d.r6iSel);else R6I.sel.delete(d.r6iSel);return render()}
 if(d.r6iAll!=null){const V=r6iView(cr7RqTab),a=(R6I.page-1)*R6I.per,R=V.rows.slice(a,a+R6I.per).filter(x=>!x.bad.length);R.forEach(x=>el.checked?R6I.sel.add(x.id):R6I.sel.delete(x.id));return render()}
 if(d.r6iSort!=null){R6I.sort=el.value;return render()}if(d.r6iPer!=null){R6I.per=+el.value||50;R6I.page=1;return render()}});
document.addEventListener('input',e=>{if(!session||view!=='reviewQueue')return;const el=e.target;if(!el||!el.matches||!el.matches('[data-r6i-q]'))return;R6I.q=el.value;R6I.page=1;const pos=el.selectionStart;render();const n2=document.querySelector('[data-r6i-q]');if(n2){n2.focus();try{n2.setSelectionRange(pos,pos)}catch{}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&view==='reviewQueue'&&R6I.open&&!document.querySelector('dialog[open]')){R6I.open=null;render()}});
