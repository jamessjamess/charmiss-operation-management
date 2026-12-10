/* ops-r4e.js — v1.11.1 · CR R4 part A: the create-order page (สร้างออเดอร์) — loaded after ops-r4b.js
   · words: "ออเดอร์" everywhere (menu · heads · buttons) — the dict / titles / a text sweep after render
   · stepper ① วิธีเปิด → ② ลูกค้า → ③ รายการ → ④ ตรวจ + Submit (back clicks only) · auto-save after ② (MT: the PO opens a Stage 1 order · others: a draft)
   · 5 cards by role (MT ขายขาด · MT ฝากขาย · TT · ส่งของไม่คิดเงิน · Other Channel) — one card = step ① skipped · the 2 old top-right buttons are gone
   · ② MT = PO table (Approved + ใหม่ · ตรวจไฟล์ → Approve PO / Ignore) · ③ one row per line (type · + ของแถม · price by the system · Quota ว่าง → หลัง Submit ·
     stock · ① ขอยืม Quota / ② ลดเป็น n / รอของ) · sticky summary (Case · document · approval chain · pools after Submit · lock age · Submit reason)
   · tab ติดตามร่างของฉัน = my Stage 1 orders + ตีกลับ + my drafts (chips ทั้งหมด · ร่าง · ตีกลับ) · footer link → orders page "สร้างโดยฉัน" */
Object.assign(dict.th,{orderEntry:'สร้างออเดอร์',e25TabNew:'สร้างออเดอร์',e25TabTrack:'ติดตามร่างของฉัน',jeSub:'① วิธีเปิด → ② ลูกค้า → ③ รายการ → ④ ตรวจ + Submit · บันทึกร่างอัตโนมัติหลังขั้น ②',
 r4eS1:'วิธีเปิด',r4eS2:'ลูกค้า',r4eS3:'รายการ',r4eS4:'ตรวจ + Submit',r4eNext:'ถัดไป →',r4eBack:'← ย้อนกลับ',r4eSubmit:'Submit ออเดอร์',r4eSave:'บันทึกร่าง',
 r4eC_mtOut:'MT ขายขาด · เปิดจาก PO',r4eC_mtCon:'MT ฝากขาย · เปิดจาก PO',r4eC_tt:'TT',r4eC_ns:'ส่งของไม่คิดเงิน (Tester · KOL · PR Box)',r4eC_other:'Other Channel',
 r4eCd_mtOut:'IV / TS · A1 Sales MT* → A2 บัญชี / Sales Manager',r4eCd_mtCon:'SO ฝากขาย / ST → TS · A1 Sales MT* (ขั้นเดียว) / A2 Sales Manager',r4eCd_tt:'IV / TS · A1 Admin TT → A2 บัญชี / Sales Manager',
 r4eCd_ns:'TS · ราคาขายต่ำสุด (ไม่ใช่ยอดขาย) · A1 Admin → A2 Sales Manager / หัวหน้า Marcom',r4eCd_other:'IV / TS · A1 Admin สิทธิ์ Direct → A2 บัญชี / Sales Director',
 r4eT_sale:'ของขาย',r4eT_gift:'ของแถม',r4eT_tester:'Tester',r4eT_kol:'KOL รีวิว',r4eT_sample:'ตัวอย่าง',r4eAddGift:'+ เพิ่มของแถมให้บรรทัดนี้',r4eAddLine:'+ เพิ่มรายการ',r4eDel:'ลบบรรทัด',
 r4ePoNo:'เลขที่ PO',r4ePoCust:'ลูกค้า / สาขา',r4ePoGot:'รับเมื่อ',r4ePoLines:'จำนวนบรรทัด',r4ePoOpen:'ค้างส่งตาม PO',r4ePoNew:'ใหม่',r4ePoOk:'Approved',r4ePoChk:'ตรวจไฟล์',r4ePoApprove:'Approve PO',r4ePoIgnore:'Ignore',
 r4ePoPick:'เลือก PO นี้',r4ePoNone:'ไม่มี PO ที่รอเปิดออเดอร์',r4ePoFile:'ไฟล์ PO',r4ePoIgnWhy:'เหตุผลที่ Ignore PO',r4ePoApproved:'Approve PO แล้ว — เลือกได้ทันที',
 r4eCustQ:'ค้นหาลูกค้า (รหัส · ชื่อ · พื้นที่)',r4eSku:'SKU / สินค้า',r4eType:'ประเภท',r4eQty:'จำนวน',r4ePrice:'ราคา (ระบบตั้ง)',r4eQuota:'Quota ว่าง',r4eStock:'สต็อกพร้อมขาย',r4eStatus:'สถานะ',
 r4eOk:'พอ',r4eShort:'ไม่พอ',r4eBorrow:'① ขอยืม Quota',r4eCut:'② ลดเป็น {n}',r4eWait:'รอของ',r4eWaiting:'รอของ',r4eAfter:'หลัง Submit',r4eRef:'อ้างอิง',r4eMin:'ราคาขายต่ำสุด',
 r4eSum:'สรุปออเดอร์',r4eCase:'Case',r4eDoc:'เอกสาร',r4eChain:'สายอนุมัติ',r4eAfterSub:'หลัง Submit',r4ePoolCh:'Quota ช่องทาง',r4ePoolNs:'Quota ไม่ขาย',r4eStockLock:'สต็อกที่จะล็อก',r4eLockAge:'อายุการล็อก',
 r4eBizDays:'{n} วันทำการ',r4eProxyNote:'*Admin MT อนุมัติแทน',r4eDocIvFree:'IV (บรรทัดแถมราคา 0)',r4eDocTs:'TS ราคาขายต่ำสุด',r4eDocSo:'SO ฝากขาย',r4eDocSt:'ST → TS',
 r4eWhy_cust:'ยังไม่เลือกลูกค้า',r4eWhy_po:'ยังไม่เลือก PO',r4eWhy_lines:'ยังไม่มีรายการ',r4eWhy_qty:'บรรทัด {i} ยังไม่ใส่จำนวน',r4eWhy_short:'บรรทัด {i} ไม่พอ — เลือก ① หรือ ②',r4eWhy_wait:'บรรทัด {i} รอของ',r4eWhy_ns:'ใส่ผู้รับ ที่อยู่ และแคมเปญก่อน',r4eWhy_sale:'การ์ดนี้ไม่มีของขาย',
 r4eSaved:'บันทึกร่างแล้ว · {id}',r4eSent:'Submit แล้ว · {id} · {st}',r4eBorrowSent:'Submit แล้ว Quota ไม่พอ — ส่งคำขอยืม Quota ให้ Sales Manager แล้ว · {id}',r4eNsType:'ประเภทของไม่คิดเงิน',r4eNsName:'ชื่อผู้รับ (KOL)',r4eNsStore:'ร้าน / สาขา',
 r4eNsAddr:'ที่อยู่จัดส่ง',r4eNsCamp:'แคมเปญ / วัตถุประสงค์',r4eNsPr:'PR Box',r4eOpenMode:'วิธีเปิด',r4ePcs:'ชิ้น',r4eWho:'รอใคร',r4eLeft:'เหลือเวลา',r4eEdit:'แก้ต่อ',r4eAllMine:'ดูออเดอร์ทั้งหมดที่ฉันสร้าง →',
 r4eF_all:'ทั้งหมด',r4eF_draft:'ร่าง',r4eF_back:'ตีกลับ',r4eTrackNone:'ไม่มีร่างหรือออเดอร์ที่ตีกลับ',r4eWhoMe:'ฉัน · ยังไม่ Submit',r4eWhoFix:'ฉัน · แก้ให้พอแล้ว Submit',r4eWhoBack:'ฉัน · แก้ตามที่ตีกลับ',r4eWhoBr:'Sales Manager · ยืม Quota',
 r4eMine:'สร้างโดยฉัน',r4eMineX:'ล้างตัวกรอง',r4eOneCard:'บัญชีนี้เปิดได้วิธีเดียว',r4eNoCard:'บัญชีนี้ไม่มีสิทธิ์สร้างออเดอร์',r4eDraftNo:'ร่าง',r4eNoExp:'ไม่หมดอายุ',r4eSo:'SO'});
Object.assign(dict.en,{orderEntry:'Create order',e25TabNew:'Create order',e25TabTrack:'My drafts',jeSub:'① How → ② Customer → ③ Lines → ④ Check + Submit · saved as a draft after step ②',
 r4eS1:'How',r4eS2:'Customer',r4eS3:'Lines',r4eS4:'Check + Submit',r4eNext:'Next →',r4eBack:'← Back',r4eSubmit:'Submit order',r4eSave:'Save draft',
 r4eC_mtOut:'MT outright · from PO',r4eC_mtCon:'MT consignment · from PO',r4eC_tt:'TT',r4eC_ns:'Free goods (Tester · KOL · PR Box)',r4eC_other:'Other Channel',
 r4eCd_mtOut:'IV / TS · A1 Sales MT* → A2 Account / Sales Manager',r4eCd_mtCon:'Consignment SO / ST → TS · A1 Sales MT* (one step) / A2 Sales Manager',r4eCd_tt:'IV / TS · A1 Admin TT → A2 Account / Sales Manager',
 r4eCd_ns:'TS · lowest sale price (not a sale) · A1 Admin → A2 Sales Manager / Marcom Lead',r4eCd_other:'IV / TS · A1 Admin with Direct right → A2 Account / Sales Director',
 r4eT_sale:'Sale',r4eT_gift:'Free gift',r4eT_tester:'Tester',r4eT_kol:'KOL review',r4eT_sample:'Sample',r4eAddGift:'+ Add a free gift to this line',r4eAddLine:'+ Add a line',r4eDel:'Remove line',
 r4ePoNo:'PO no.',r4ePoCust:'Customer / branch',r4ePoGot:'Received',r4ePoLines:'Lines',r4ePoOpen:'Open on the PO',r4ePoNew:'New',r4ePoOk:'Approved',r4ePoChk:'Check file',r4ePoApprove:'Approve PO',r4ePoIgnore:'Ignore',
 r4ePoPick:'Use this PO',r4ePoNone:'No PO waiting for an order',r4ePoFile:'PO file',r4ePoIgnWhy:'Why ignore this PO',r4ePoApproved:'PO approved — you can pick it now',
 r4eCustQ:'Find a customer (code · name · area)',r4eSku:'SKU / product',r4eType:'Type',r4eQty:'Qty',r4ePrice:'Price (by the system)',r4eQuota:'Quota free',r4eStock:'Stock to sell',r4eStatus:'Status',
 r4eOk:'Enough',r4eShort:'Short',r4eBorrow:'① Borrow quota',r4eCut:'② Cut to {n}',r4eWait:'Wait for stock',r4eWaiting:'Waiting for stock',r4eAfter:'after Submit',r4eRef:'ref.',r4eMin:'lowest sale price',
 r4eSum:'Order summary',r4eCase:'Case',r4eDoc:'Document',r4eChain:'Approval',r4eAfterSub:'After Submit',r4ePoolCh:'Channel quota',r4ePoolNs:'Non-sale quota',r4eStockLock:'Stock to lock',r4eLockAge:'Lock age',
 r4eBizDays:'{n} business days',r4eProxyNote:'*Admin MT approves for Sales MT',r4eDocIvFree:'IV (free lines at 0)',r4eDocTs:'TS at the lowest sale price',r4eDocSo:'Consignment SO',r4eDocSt:'ST → TS',
 r4eWhy_cust:'No customer yet',r4eWhy_po:'No PO picked yet',r4eWhy_lines:'No lines yet',r4eWhy_qty:'Line {i} has no quantity',r4eWhy_short:'Line {i} is short — pick ① or ②',r4eWhy_wait:'Line {i} waits for stock',r4eWhy_ns:'Fill in the recipient, address and campaign first',r4eWhy_sale:'This card has no sale lines',
 r4eSaved:'Draft saved · {id}',r4eSent:'Submitted · {id} · {st}',r4eBorrowSent:'Submitted, quota short — a quota loan request went to the Sales Manager · {id}',r4eNsType:'Free-goods type',r4eNsName:'Recipient (KOL)',r4eNsStore:'Store / branch',
 r4eNsAddr:'Delivery address',r4eNsCamp:'Campaign / purpose',r4eNsPr:'PR Box',r4eOpenMode:'How',r4ePcs:'pcs',r4eWho:'Waiting for',r4eLeft:'Time left',r4eEdit:'Continue',r4eAllMine:'See every order I made →',
 r4eF_all:'All',r4eF_draft:'Draft',r4eF_back:'Sent back',r4eTrackNone:'No drafts or sent-back orders',r4eWhoMe:'Me · not submitted',r4eWhoFix:'Me · fix the short lines, then Submit',r4eWhoBack:'Me · fix what was sent back',r4eWhoBr:'Sales Manager · quota loan',
 r4eMine:'Made by me',r4eMineX:'Clear the filter',r4eOneCard:'This account has one way to open orders',r4eNoCard:'This account cannot create orders',r4eDraftNo:'Draft',r4eNoExp:'No expiry',r4eSo:'SO'});
/* ---------------------------------------------------------------- words: คำสั่งซื้อ → ออเดอร์ (UI text only) */
(function(){const f=v=>typeof v==='string'&&v.indexOf('คำสั่งซื้อ')>=0?v.replace(/คำสั่งซื้อ/g,'ออเดอร์'):v;Object.keys(dict.th).forEach(k=>{dict.th[k]=f(dict.th[k])});
 if(typeof PT!=='undefined'&&PT.th){Object.keys(PT.th).forEach(k=>{PT.th[k]=f(PT.th[k])});PT.th.orderEntry='สร้างออเดอร์'}
 if(typeof PT!=='undefined'&&PT.en)PT.en.orderEntry='Create order'})();
function r4eWords(root){if(!root||!root.querySelectorAll)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let x;while((x=w.nextNode())){const v=x.nodeValue;if(v&&v.indexOf('คำสั่งซื้อ')>=0)x.nodeValue=v.replace(/คำสั่งซื้อ/g,'ออเดอร์')}
 root.querySelectorAll('[title*="คำสั่งซื้อ"],[aria-label*="คำสั่งซื้อ"],[placeholder*="คำสั่งซื้อ"]').forEach(el=>['title','aria-label','placeholder'].forEach(a=>{const v=el.getAttribute(a);if(v&&v.indexOf('คำสั่งซื้อ')>=0)el.setAttribute(a,v.replace(/คำสั่งซื้อ/g,'ออเดอร์'))}));
 if(document.title.indexOf('คำสั่งซื้อ')>=0)document.title=document.title.replace(/คำสั่งซื้อ/g,'ออเดอร์')}

/* ---------------------------------------------------------------- cards by role */
const R4E_CARDS=['mtOut','mtCon','tt','ns','other'],R4E_IC={mtOut:'📄',mtCon:'📦',tt:'🏪',ns:'🎁',other:'🧾'},R4E_FT=['sale','gift','tester','kol','sample'];
function r4eAll(){return r4Root()||(session&&['admin','director'].includes(session.role))}
function r4eCards(){if(!session||!workIdentityValid())return[];const M=jeModes(),r=session.role,g=jeGroup(),all=r4eAll(),C=[];
 if(M.includes('po')&&(all||(r==='salesAdmin'&&g==='MT')))C.push('mtOut','mtCon');
 if(M.includes('tt')&&(all||g==='TT'))C.push('tt');
 if(M.includes('ns')&&(all||['marcom','marcomLead'].includes(r)||(['salesRep','salesAdmin'].includes(r)&&g!=='TT'&&g!=='Direct')))C.push('ns');   // Sales TT puts Tester lines in the TT card
 if(M.includes('proof')&&(all||g==='Direct'))C.push('other');return C}
let R4E=null,r4eTab='new',r4eF='all',r4eMine=false;
function r4eFresh(card){const C=r4eCards();card=C.includes(card)?card:(C.length===1?C[0]:'');const nsT=typeof CR7_NS_TYPES!=='undefined'?CR7_NS_TYPES.filter(cr7NsCanRequest):[];
 R4E={uid:typeof e25Me==='function'?e25Me():'',card,step:card?2:1,pid:'',po:'',poView:'',cq:'',lines:[],seq:0,orderId:'',draftId:'',note:'',due:'',ns:{type:nsT[0]||'',name:'',phone:'',address:'',campaign:'',prBox:false}};return R4E}
function r4eCust(){return R4E&&R4E.pid?partner(R4E.pid):null}
function r4eOrder(){return R4E&&R4E.orderId?db.orders.find(o=>o.id===R4E.orderId)||null:null}
function r4eNewLine(sku,ty,qty,extra){R4E.seq++;return Object.assign({k:'L'+R4E.seq,sku:sku||'',ty:ty||(R4E.card==='ns'?r4eNsLineType():'sale'),qty:qty==null?1:qty},extra||{})}
function r4eNsLineType(){const ty=R4E&&R4E.ns.type;return ty&&cr7NsIsKol(ty)?'kol':'tester'}
function r4eTypes(){return R4E.card==='ns'?[r4eNsLineType()]:R4E_FT}
/* ---------------------------------------------------------------- which pool a line takes · free · stock · price */
function r4ePool(l){if(l.ty==='gift'||l.ty==='sample'||l.ty==='kol')return QP_MKT;if(R4E.card==='ns'){const ty=R4E.ns.type;return ty==='testerTT'?'TT':'MT'}
 const p=r4eCust();if(!p)return null;return qpCh(p.id)||('own:'+p.id)}
function r4eHoldPool(h){return h.kind==='nonsale'?qpNsCh(h):(qpCh(h.partner)||'own:'+h.partner)}
function r4eFree(pool,sku){if(!pool)return null;const o=r4eOrder(),own=o?cr7OrderHolds(o.id,true).filter(h=>h.sku===sku&&r4eHoldPool(h)===pool).reduce((s,h)=>s+h.qty,0):0;
 if(pool.startsWith('own:'))return cr7QuotaState(pool.slice(4),sku).free+own;return qpState(pool,sku).free+own-(pool!==QP_MKT?qpLegacy(pool,sku,o&&o.id):0)}
function r4eCase(){return R4E.card!=='ns'&&R4E.lines.some(l=>l.ty==='sale'&&l.sku&&+l.qty>0)?1:2}
function r4ePrice(l){if(l.ty!=='sale')return 0;const p=r4eCust();if(R4E.card==='other'&&l.price!=null&&l.price!=='')return+l.price;return p?jeRefPrice(l.sku,p):cr7ListPrice(l.sku)}
function r4eCalc(){const L=R4E.lines,needQ={},needS={},freeQ={},atp={},useQ={},useS={},oid=R4E.orderId||null;
 L.forEach(l=>{if(!l.sku)return;const p=r4ePool(l),k=p+'|'+l.sku,q=Math.max(0,+l.qty||0);needQ[k]=(needQ[k]||0)+q;needS[l.sku]=(needS[l.sku]||0)+q;if(!(k in freeQ))freeQ[k]=p?r4eFree(p,l.sku):null;if(!(l.sku in atp))atp[l.sku]=cr7Atp(l.sku,oid)});
 const rows=L.map((l,i)=>{if(!l.sku)return{l,i,empty:true};const p=r4ePool(l),k=p+'|'+l.sku,q=Math.max(0,+l.qty||0),fq=freeQ[k],fs=atp[l.sku];
  const leftQ=fq==null?Infinity:Math.max(0,fq-(useQ[k]||0)),leftS=Math.max(0,fs-(useS[l.sku]||0));useQ[k]=(useQ[k]||0)+q;useS[l.sku]=(useS[l.sku]||0)+q;
  const okQ=q<=leftQ,okS=q<=leftS;return{l,i,pool:p,free:fq,after:fq==null?null:fq-needQ[k],stock:fs,okQ,okS,ok:q>0&&okQ&&okS&&!l.wait,max:Math.max(0,Math.min(leftQ,leftS))}});
 return{rows,needQ,freeQ,needS,atp}}
/* ---------------------------------------------------------------- document · approval chain · why Submit is off */
function r4eDoc(c){const k=R4E.card;if(k==='ns')return t('r4eDocTs');if(c===2)return k==='mtCon'?t('r4eDocSt'):t('r4eDocTs');if(k==='mtCon')return t('r4eDocSo');return R4E.lines.some(l=>l.ty!=='sale'&&l.sku)?t('r4eDocIvFree'):'IV'}
function r4eProxy(){return(R4E.card==='mtOut'||R4E.card==='mtCon')&&r4Set().proxyMT&&session&&session.role==='salesAdmin'&&r4Grp()==='MT'}
function r4eChain(c){const W=k=>t('r4Who_'+k),k=R4E.card,px=r4eProxy()?'*':'';let a1,a2;
 if(k==='mtOut'){a1=W('salesMT')+px;a2=c===1?W('acct'):W('mgr')}else if(k==='mtCon'){a1=W('salesMT')+px;a2=c===1?null:W('mgr')}else if(k==='tt'){a1=W('adminTT');a2=c===1?W('acct'):W('mgr')}
 else if(k==='ns'){a1=W('admin');a2=cr7NsIsKol(R4E.ns.type||'')?W('lead'):W('mgr')}else{a1=W('adminDirect');a2=c===1?W('acct'):W('dir')}
 return`Submit → A1 ${esc(a1)}${a2?' → A2 '+esc(a2):' → '+t('r4eSo')}`}
function r4eWhy(calc){const k=R4E.card;if(!k)return t('r4eWhy_cust');if(k==='mtOut'||k==='mtCon'){if(!R4E.orderId)return t('r4eWhy_po')}else if(k==='ns'){const N=R4E.ns,kol=cr7NsIsKol(N.type||'');if((kol?!String(N.name).trim():!R4E.pid)||!String(N.address).trim()||!String(N.campaign).trim())return kol?t('r4eWhy_ns'):(!R4E.pid?t('r4eWhy_cust'):t('r4eWhy_ns'))}else if(!R4E.pid)return t('r4eWhy_cust');
 const L=R4E.lines.filter(l=>l.sku);if(!L.length)return t('r4eWhy_lines');if(k==='ns'&&L.some(l=>l.ty==='sale'))return t('r4eWhy_sale');
 for(const r of calc.rows){if(r.empty)continue;const i=r.i+1;if(!(+r.l.qty>0))return tp('r4eWhy_qty',{i});if(r.l.wait)return tp('r4eWhy_wait',{i});if(!r.okQ||!r.okS)return tp('r4eWhy_short',{i})}return''}

/* ---------------------------------------------------------------- page parts */
function r4eStepper(){const S=[['1','r4eS1'],['2','r4eS2'],['3','r4eS3'],['4','r4eS4']],one=r4eCards().length===1;
 return`<ol class="r4e-steps" data-r4e-steps>${S.map(([n,k],i)=>{const s=i+1,on=R4E.step===s,done=R4E.step>s,skip=s===1&&one;return`<li class="${on?'on':''}${done?' done':''}${skip?' skip':''}"><button type="button" data-c5-keep data-r4e-step="${s}" ${s<R4E.step&&!skip?'':'disabled'} aria-current="${on?'step':'false'}"><b>${'①②③④'[i]}</b> ${t(k)}</button></li>`}).join('')}</ol>`}
function r4eCardsHTML(){const C=r4eCards();return`<section class="panel" data-r4e-pane="1"><div class="panelhead"><h2>① ${t('r4eS1')}</h2></div><div class="r4e-cards" role="list">${C.map(c=>`<button type="button" role="listitem" class="r4e-card${R4E.card===c?' on':''}" data-r4e-card="${c}"><span class="r4e-ic">${R4E_IC[c]}</span><b>${t('r4eC_'+c)}</b><small>${t('r4eCd_'+c)}</small></button>`).join('')}</div></section>`}
/* ② MT: PO table (Approved + ใหม่ · Ignored / opened hidden) */
function r4ePoRows(){const mode=R4E.card==='mtCon'?'consign':'outright';return cr7PoTickets().filter(k=>visiblePartner(partner(k.partner))&&cr7MtModes(partner(k.partner)).includes(mode)&&(k.status==='new'||(cr7PoStatus(k)==='approved'&&(k.mode||'outright')===mode&&cr7PoOpenQty(k)>0&&!cr7PoOrders(k).some(o=>liveOrder(o)&&!orderDoc(o)))))}
function r4ePoTable(){const R=r4ePoRows();const body=R.map(k=>{const p=partner(k.partner)||{},isNew=k.status==='new',open=isNew?k.lines.reduce((s,l)=>s+l.qty,0):cr7PoOpenQty(k);
  return`<tr data-r4e-po="${esc(k.id)}" data-st="${isNew?'new':'approved'}" class="${R4E.po===k.id?'on':''}"><td><b>${esc(k.poRef||k.id)}</b><small>${esc(k.id)}</small></td><td>${esc(p.name||k.partner)}<small>${esc(p.area||p.channel||'')}</small></td><td>${cr7Day(dateKey(k.time||Date.now()))}</td><td>${cr7Day(k.due)}</td><td class="num">${n(k.lines.length)}</td><td class="num">${n(open)}</td>
  <td>${isNew?`<span class="pill warn">${t('r4ePoNew')}</span>`:`<span class="pill good">${t('r4ePoOk')}</span>`}</td><td>${isNew?`<button type="button" data-r4e-pochk="${esc(k.id)}">${t('r4ePoChk')}</button>`:`<button type="button" class="primary" data-r4e-popick="${esc(k.id)}">${t('r4ePoPick')}</button>`}</td></tr>`}).join('');
 return`<section class="panel" data-r4e-pane="2"><div class="panelhead"><h2>② ${t('r4eS2')} · PO</h2><span class="pill">${n(R.length)}</span></div>${R.length?`<div class="tablewrap"><table class="r4e-po" data-r4e-potable><thead><tr><th>${t('r4ePoNo')}</th><th>${t('r4ePoCust')}</th><th>${t('r4ePoGot')}</th><th>Due</th><th class="num">${t('r4ePoLines')}</th><th class="num">${t('r4ePoOpen')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>${body}</tbody></table></div>`:`<div class="empty">${t('r4ePoNone')}</div>`}</section>`+r4ePoSide()}
function r4ePoSide(){const k=R4E.poView&&cr7PoTickets().find(x=>x.id===R4E.poView);if(!k||k.status!=='new')return'';const p=partner(k.partner)||{},f=(k.files||[]).find(x=>x.kind==='po')||(k.files||[])[0]||{name:k.poRef+'.pdf'};
 return`<div class="r4e-side" data-r4e-poside="${esc(k.id)}" role="dialog" aria-label="${esc(t('r4ePoFile'))}"><div class="panelhead"><h2>📄 ${esc(f.name||'PO.pdf')}</h2><button type="button" class="quiet" data-r4e-poclose aria-label="✕">✕</button></div>
 <div class="r4e-pdf"><div class="r4e-pdfpage"><b>PURCHASE ORDER</b><p>${esc(k.poRef)} · ${esc(p.name||k.partner)}</p><p>Due ${cr7Day(k.due)}</p><table><thead><tr><th>SKU</th><th class="num">${t('r4eQty')}</th><th class="num">${t('cr7ListPrice')}</th></tr></thead><tbody>${k.lines.map(l=>`<tr><td>${esc(l.sku)} <small>${esc((opsMaster(l.sku)||{}).name||'')}</small></td><td class="num">${n(l.qty)}</td><td class="num">${n(l.price)}</td></tr>`).join('')}</tbody></table></div></div>
 <div class="tools"><button type="button" class="primary" data-r4e-poapp="${esc(k.id)}">${t('r4ePoApprove')}</button><button type="button" data-r4e-poign="${esc(k.id)}">${t('r4ePoIgnore')}</button></div></div>`}
/* ② TT / Other: customers · ② free goods: type + recipient */
function r4eCustList(){const mode=R4E.card==='tt'?'tt':'proof',q=String(R4E.cq||'').toLowerCase(),ps=jeCustomers(mode).filter(p=>!q||[p.id,p.name,p.channel,p.area].join(' ').toLowerCase().includes(q)).slice(0,40);
 return`<section class="panel" data-r4e-pane="2"><div class="panelhead"><h2>② ${t('r4eS2')}</h2>${R4E.pid?`<span class="pill good">${esc((r4eCust()||{}).name||R4E.pid)}</span>`:''}</div><div class="panelbody"><input type="search" class="r4e-cq" data-r4e-cq value="${esc(R4E.cq)}" placeholder="${esc(t('r4eCustQ'))}" aria-label="${esc(t('r4eCustQ'))}"></div>
 <div class="r4e-custs">${ps.map(p=>`<button type="button" class="r4e-cust${R4E.pid===p.id?' on':''}" data-r4e-pid="${esc(p.id)}"><b>${esc(p.name)}</b><small>${esc(p.id)} · ${esc(p.type||'')} · ${esc(p.area||p.channel||'')}</small></button>`).join('')||`<div class="empty">${t('noResults')}</div>`}</div></section>`}
function r4eNsPane(){const N=R4E.ns,types=CR7_NS_TYPES.filter(cr7NsCanRequest),kol=cr7NsIsKol(N.type||''),stores=!kol&&N.type?cr7NsStores(N.type):[];
 return`<section class="panel" data-r4e-pane="2"><div class="panelhead"><h2>② ${t('r4eS2')} · ${t('r4eC_ns')}</h2></div><div class="panelbody formgrid">
 <label>${t('r4eNsType')}<select data-r4e-ns="type">${types.map(x=>`<option value="${x}" ${N.type===x?'selected':''}>${t('cr7Ns_'+x)}</option>`).join('')}</select></label>
 ${kol?`<label>${t('r4eNsName')}<input data-r4e-ns="name" maxlength="80" value="${esc(N.name)}"></label>`:`<label>${t('r4eNsStore')}<select data-r4e-nspid><option value="">—</option>${stores.map(p=>`<option value="${esc(p.id)}" ${R4E.pid===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>`}
 <label>${t('r4eNsAddr')}<input data-r4e-ns="address" maxlength="240" value="${esc(N.address)}"></label><label>${t('r4eNsCamp')}<input data-r4e-ns="campaign" maxlength="120" value="${esc(N.campaign)}"></label>
 <label class="r4-chk"><input type="checkbox" data-r4e-ns="prBox" ${N.prBox?'checked':''}> ${t('r4eNsPr')}</label></div></section>`}
/* ③ lines: one row per line */
function r4eSkuOpts(sel){return(db.productMaster||[]).filter(m=>m.active!==false).map(m=>`<option value="${esc(m.sku)}" ${m.sku===sel?'selected':''}>${esc(m.sku)} · ${esc(m.name||'')}</option>`).join('')}
function r4eLinesPane(calc,ro){const c=r4eCase(),T=r4eTypes();
 const rows=calc.rows.map(r=>{const l=r.l,m=opsMaster(l.sku)||{},nm=l.sku?r4nName(l.sku,l.ty):'',pr=r4ePrice(l),ref=l.sku?trMinPrice(l.sku):0;
  const price=l.ty==='sale'?(R4E.card==='other'&&!ro?`<input type="number" min="0" step="0.01" class="r4e-pr" data-r4e-lp="${l.k}" value="${esc(l.price!=null&&l.price!==''?l.price:pr)}">`:`<b>${n(pr)}</b>`):c===1?`<b>0</b> <small class="r4e-ref">${t('r4eRef')} ${n(Math.round(ref*(+l.qty||0)))}</small>`:`<b>${n(ref)}</b> <small class="r4e-ref">${t('r4eMin')}</small>`;
  const st=r.empty?'':!(+l.qty>0)?'<span class="pill">—</span>':l.wait?`<span class="pill warn" data-r4e-st="wait">${t('r4eWaiting')}</span>`:r.ok?`<span class="pill good" data-r4e-st="ok">${t('r4eOk')}</span>`:`<span class="pill bad" data-r4e-st="short">${t('r4eShort')}</span>${ro?'':`<span class="r4e-fix">${r.okS?`<button type="button" class="link" data-r4e-br="${l.k}">${t('r4eBorrow')}</button>`:''}<button type="button" class="link" data-r4e-cut="${l.k}|${r.max}">${tp('r4eCut',{n:n(r.max)})}</button>${r.okS?'':`<button type="button" class="link" data-r4e-wait="${l.k}">${t('r4eWait')}</button>`}</span>`}`;
  const q=r.empty||r.free==null?'—':`<span data-r4e-q="${l.k}" data-free="${r.free}" data-after="${r.after}">${L('ว่าง','free')} ${n(r.free)}<br>→ <b class="${r.after<0?'r4b-neg':''}">${t('r4eAfter')} ${n(r.after)}</b></span><small class="r4e-pool">${esc(r.pool&&r.pool.startsWith('own:')?'Account':r.pool===QP_MKT?t('r4ePoolNs'):r.pool)}</small>`;
  return`<tr data-r4e-line="${l.k}" data-ty="${l.ty}" data-sku="${esc(l.sku)}"><td>${ro?`<b>${esc(l.sku)}</b>`:`<select data-r4e-ls="${l.k}" aria-label="SKU"><option value="">—</option>${r4eSkuOpts(l.sku)}</select>`}<small class="r4e-nm" data-r4e-nm>${esc(nm)}</small>${!ro&&l.ty==='sale'&&l.sku?`<button type="button" class="link r4e-addgift" data-r4e-gift="${l.k}">${t('r4eAddGift')}</button>`:''}</td>
  <td>${ro||T.length<2?t('r4eT_'+l.ty):`<select data-r4e-lt="${l.k}" aria-label="${esc(t('r4eType'))}">${T.map(x=>`<option value="${x}" ${l.ty===x?'selected':''}>${t('r4eT_'+x)}</option>`).join('')}</select>`}</td>
  <td class="num">${ro?n(l.qty):`<input type="number" min="0" step="1" class="r4e-qty" data-r4e-lq="${l.k}" value="${esc(l.qty)}" aria-label="${esc(t('r4eQty'))}">`}</td><td class="num">${price}</td><td>${q}</td><td class="num" data-r4e-stock="${r.stock==null?'':r.stock}">${r.empty?'—':n(r.stock)}</td><td>${st}</td><td>${ro?'':`<button type="button" class="quiet" data-r4e-del="${l.k}" aria-label="${esc(t('r4eDel'))}">✕</button>`}</td></tr>`}).join('');
 return`<section class="panel" data-r4e-pane="${ro?4:3}"><div class="panelhead"><h2>${ro?'④ '+t('r4eS4'):'③ '+t('r4eS3')}</h2><span class="muted">${esc((r4eCust()||{}).name||R4E.ns.name||'')}</span></div><div class="tablewrap"><table class="r4e-lines" data-r4e-lines><thead><tr><th>${t('r4eSku')}</th><th>${t('r4eType')}</th><th class="num">${t('r4eQty')}</th><th class="num">${t('r4ePrice')}</th><th>${t('r4eQuota')}</th><th class="num">${t('r4eStock')}</th><th>${t('r4eStatus')}</th><th></th></tr></thead><tbody>${rows||`<tr><td colspan="8" class="empty">${t('r4eWhy_lines')}</td></tr>`}</tbody></table></div>${ro?'':`<div class="panelbody tools"><button type="button" data-r4e-add>${t('r4eAddLine')}</button></div>`}</section>`}
/* sticky summary (from ②) */
function r4eSumHTML(calc){const c=r4eCase(),why=r4eWhy(calc),S=r4Set(),pools={ch:{free:0,lock:0},ns:{free:0,lock:0}};let stock=0;
 Object.entries(calc.needQ).forEach(([k,q])=>{const p=k.split('|')[0],b=p===QP_MKT?pools.ns:pools.ch,f=calc.freeQ[k];if(f!=null)b.free+=f;b.lock+=q});Object.values(calc.needS).forEach(q=>{stock+=q});
 const px=r4eProxy(),one=R4E.card==='mtCon'&&c===1,lbl=px?(one?t('r4bProxySo'):t('r4ProxyBtn')):t('r4eSubmit');
 const pr=b=>`${L('ว่าง','free')} ${n(b.free)} → ${L('ล็อก','lock')} <b>${n(b.lock)}</b>`;
 return`<div class="r4e-sum" role="complementary" data-r4e-sum><h2>${t('r4eSum')}</h2><dl><dt>${t('r4eCase')}</dt><dd data-r4e-case="${c}"><b>Case ${c}</b> · ${c===1?L('ขาย + แถม','sale + free'):L('ไม่มีของขาย','no sale lines')}</dd>
 <dt>${t('r4eDoc')}</dt><dd data-r4e-doc>${esc(r4eDoc(c))}</dd><dt>${t('r4eChain')}</dt><dd data-r4e-chain>${r4eChain(c)}${px?`<small>${t('r4eProxyNote')}</small>`:''}</dd>
 <dt>${t('r4eAfterSub')}</dt><dd><span data-r4e-pch="${pools.ch.lock}">${t('r4ePoolCh')}: ${pr(pools.ch)}</span><br><span data-r4e-pns="${pools.ns.lock}">${t('r4ePoolNs')}: ${pr(pools.ns)}</span><br><span data-r4e-stk="${stock}">${t('r4eStockLock')}: <b>${n(stock)}</b></span><br><span data-r4e-age>${t('r4eLockAge')}: <b>${S.lockDays?tp('r4eBizDays',{n:S.lockDays}):t('r4eNoExp')}</b></span></dd></dl>
 ${why?`<p class="r4e-why" data-r4e-why>${esc(why)}</p>`:''}<div class="r4e-sumbtn"><button type="button" class="primary" data-c5-keep data-r4e-submit ${why?'disabled':''} title="${esc(why)}">${esc(lbl)}</button><button type="button" data-r4e-save>${t('r4eSave')}</button></div></div>`}
function r4eNewTab(){const C=r4eCards();if(!C.length)return`<section class="panel"><div class="empty">${t('r4eNoCard')}</div></section>`;if(!R4E||R4E.uid!==e25Me()||(R4E.card&&!C.includes(R4E.card))||(!R4E.card&&C.length===1))r4eFresh();
 if(R4E.step===1||!R4E.card)return r4eStepper()+r4eCardsHTML();const calc=r4eCalc(),k=R4E.card;let main='';
 if(R4E.step===2)main=k==='mtOut'||k==='mtCon'?r4ePoTable():k==='ns'?r4eNsPane():r4eCustList();
 else if(R4E.step===3)main=r4eLinesPane(calc,false);else main=r4eLinesPane(calc,true);
 const nav=`<div class="tools r4e-nav">${R4E.step>(C.length===1?2:1)?`<button type="button" data-r4e-step="${R4E.step-1}">${t('r4eBack')}</button>`:''}${R4E.step<4?`<button type="button" class="primary" data-c5-keep data-r4e-next ${r4eCanNext()?'':'disabled'}>${t('r4eNext')}</button>`:''}</div>`;
 return r4eStepper()+`<div class="r4e-grid"><div class="r4e-main">${C.length===1?`<p class="small muted" data-r4e-one>${t('r4eOneCard')}: <b>${t('r4eC_'+k)}</b></p>`:`<p class="small muted">${R4E_IC[k]} <b>${t('r4eC_'+k)}</b> · ${t('r4eCd_'+k)}</p>`}${main}${nav}</div>${r4eSumHTML(calc)}</div>`}
function r4eCanNext(){const k=R4E.card;if(R4E.step===2){if(k==='mtOut'||k==='mtCon')return!!R4E.orderId;if(k==='ns'){const N=R4E.ns,kol=cr7NsIsKol(N.type||'');return!!N.type&&(kol?!!String(N.name).trim():!!R4E.pid)}return!!R4E.pid}
 if(R4E.step===3)return R4E.lines.some(l=>l.sku&&+l.qty>0);return true}
/* ---------------------------------------------------------------- tab ติดตามร่างของฉัน */
function r4eModeName(o){const m=String(o.entryMode||'');if(m.startsWith('r4:'))return t('r4eC_'+m.slice(3));const k=cr7Kind(o);return k==='mt-consign'?t('r4eC_mtCon'):k==='mt-outright'?t('r4eC_mtOut'):k==='tt'?'TT':k==='nonsale'?t('r4eC_ns'):k==='direct'?t('r4eC_other'):esc(k)}
function r4eWhoOf(o){if(o.r4&&o.r4.back)return t('r4eWhoBack');if(o.r4&&o.r4.borrowWait&&o.r4.borrowWait.length)return t('r4eWhoBr');if(o.submit&&o.submit.result&&o.submit.result!=='pass')return t('r4eWhoFix');return t('r4eWhoMe')}
function r4eTrackItems(){const me=e25Me(),ds=(db.jeDrafts||[]).filter(d=>d.by===me).map(d=>({kind:'draft',id:d.id,st:'draft',time:d.upd||d.at||0,mode:d.card?t('r4eC_'+d.card):t('jeMode_'+d.mode)!=='jeMode_'+d.mode?t('jeMode_'+d.mode):d.mode,cust:d.cust||'',qty:d.qty||0,cs:d.card==='ns'?2:(d.lines||[]).some(l=>(l.ty||'sale')==='sale'&&(l.qty||0)>0)?1:2,who:t('r4eWhoMe'),left:null}));
 const os=(typeof o2cMine==='function'?o2cMine():[]).filter(o=>liveOrder(o)&&(cr7Stage(o)===1||(o.r4&&o.r4.back))).map(o=>({kind:'order',id:o.id,st:o.r4&&o.r4.back?'back':'draft',time:o.time||0,mode:r4eModeName(o),cust:o.customer||'',qty:getOrderLines(o).reduce((s,l)=>s+(+l.qty||0),0),cs:r4Case(o),who:r4eWhoOf(o),left:r4Exp(o)?r4Exp(o)-Date.now():null,o}));
 return ds.concat(os).sort((a,b)=>b.time-a.time)}
function r4eTrack(){const all=r4eTrackItems(),cnt={all:all.length,draft:all.filter(x=>x.st==='draft').length,back:all.filter(x=>x.st==='back').length},shown=all.filter(x=>r4eF==='all'||x.st===r4eF),lockOn=!!r4Set().lockDays||all.some(x=>x.left!=null);
 return`<section class="panel e25-track" data-r4e-track><div class="panelhead"><h2>${t('e25TabTrack')}</h2></div><div class="orderTabs cr4-tabs" role="tablist">${['all','draft','back'].map(k=>`<button type="button" role="tab" data-r4e-f="${k}" class="${r4eF===k?'selected':''}" aria-selected="${r4eF===k}">${t('r4eF_'+k)} <b>${n(cnt[k])}</b></button>`).join('')}</div>
 ${shown.length?`<div class="tablewrap"><table data-r4e-tracktable><thead><tr><th>${L('เลขที่','No.')}</th><th>${t('r4eOpenMode')}</th><th>${t('partner')}</th><th class="num">${t('r4ePcs')}</th><th>Case</th><th>${t('r4eWho')}</th>${lockOn?`<th>${t('r4eLeft')}</th>`:''}<th></th></tr></thead><tbody>${shown.map(x=>`<tr data-r4e-trow="${esc(x.id)}" data-st="${x.st}"><td><b>${esc(x.id)}</b>${x.st==='back'?` <span class="pill warn">${t('r4eF_back')}</span>`:x.kind==='draft'?` <span class="pill">${t('r4eDraftNo')}</span>`:''}</td><td>${esc(x.mode)}</td><td>${esc(x.cust)}</td><td class="num">${n(x.qty)}</td><td>${x.cs}</td><td>${esc(x.who)}</td>${lockOn?`<td data-r4e-left="${x.left==null?'':Math.round(x.left/36e5)}">${x.left==null?'—':`<span class="pill ${x.left<864e5?'warn':''}">${esc(r4LeftTxt(x.left))}</span>`}</td>`:''}<td><button type="button" class="primary" data-r4e-edit="${x.kind}|${esc(x.id)}">${t('r4eEdit')}</button></td></tr>`).join('')}</tbody></table></div>`:`<div class="empty">${t('r4eTrackNone')}</div>`}
 <div class="panelbody"><button type="button" class="link" data-r4e-allmine>${t('r4eAllMine')}</button></div></section>`}
function r4ePage(){const tabs=`<div class="orderTabs cr4-tabs e25-tabs" role="tablist" data-e25-tabs>${[['new',t('e25TabNew'),''],['track',t('e25TabTrack'),` <b>${n(r4eTrackItems().length)}</b>`]].map(([k,l,c])=>`<button type="button" role="tab" data-r4e-tab="${k}" class="${r4eTab===k?'selected':''}" aria-selected="${r4eTab===k}">${esc(l)}${c}</button>`).join('')}</div>`;
 return`<div class="je r4e" data-r4e="${R4E?R4E.card:''}"><div class="je-top"><button type="button" class="je-back" data-je-back="1">← ${t('jeBackTo')} ${esc(jeBackLabel())}</button></div>${tabs}${r4eTab==='track'?r4eTrack():r4eNewTab()}</div>`}

/* ---------------------------------------------------------------- actions */
function r4eFt(o){const ft={};(o.lines||[]).forEach(l=>{if((l.lineType||'sale')==='tester'&&l.freeType){if(ft[l.sku]&&ft[l.sku]!==l.freeType)ft[l.sku]='mix';else ft[l.sku]=l.freeType}});Object.keys(ft).forEach(k=>{if(ft[k]==='mix')delete ft[k]});o.r4ft=Object.keys(ft).length?ft:undefined;if(!o.r4ft)delete o.r4ft}
function r4eOrderLines(){return R4E.lines.filter(l=>l.sku&&+l.qty>0).map(l=>l.ty==='sale'?{sku:l.sku,qty:+l.qty,price:r4ePrice(l),lineType:'sale'}:{sku:l.sku,qty:+l.qty,price:0,lineType:'tester',freeType:l.ty})}
function r4eSave(){if(!R4E||!R4E.card)return{ok:false,error:'required'};const k=R4E.card,p=r4eCust(),lines=r4eOrderLines();
 if(k==='ns'||!p||!lines.length)return r4eSavePrivate();
 if(lines.some(l=>!opsMaster(l.sku)||!Number.isSafeInteger(l.qty)||l.qty>1e5||!Number.isFinite(l.price)||l.price<0))return{ok:false,error:'cr7NewBad'};
 let o=r4eOrder();if(o){if(cr7Stage(o)!==1||!liveOrder(o))return{ok:false,error:'r4NotS1'};o.lines=lines.map(l=>Object.assign({sku:l.sku,qty:l.qty,price:l.price},l.lineType==='tester'?{lineType:'tester',freeType:l.freeType}:{}));
  o.sku=o.lines[0].sku;o.qty=o.lines.reduce((s,l)=>s+l.qty,0);o.price=o.lines[0].price;if(o.draft&&!orderDoc(o))delete o.draft;r4eFt(o);orderEvent(o,'r4eEvEdit',n(o.lines.length)+' '+L('บรรทัด','lines'))}
 else{if(k==='tt'&&!jeTTCan()||k==='other'&&!jeProofCan())return{ok:false,error:'denied'};o=cr7NewOrder(p.id,lines,{dueDate:R4E.due||undefined,salesOwner:p.sales||undefined,internalNote:String(R4E.note||'').trim().slice(0,200)||undefined,priceTier:k==='tt'?jePT(p):undefined});
  o.entryMode='r4:'+k;R4E.orderId=o.id;r4eFt(o)}
 if(R4E.draftId){db.jeDrafts=(db.jeDrafts||[]).filter(d=>d.id!==R4E.draftId);R4E.draftId=''}persist();return{ok:true,order:o}}
function r4eSavePrivate(){if(!R4E.card)return{ok:false,error:'required'};db.jeDrafts=db.jeDrafts||[];const me=e25Me(),now=Date.now();let d=R4E.draftId?db.jeDrafts.find(x=>x.id===R4E.draftId&&x.by===me):null;
 if(!d){d={id:e25NewId(),by:me,role:session.role,at:now};db.jeDrafts.push(d);R4E.draftId=d.id}const p=r4eCust(),L=R4E.lines.filter(l=>l.sku);
 Object.assign(d,{mode:'r4e',card:R4E.card,pid:R4E.pid,cust:p?p.name:String(R4E.ns.name||'').trim(),lines:L.map(l=>({sku:l.sku,qty:+l.qty||0,ty:l.ty})),qty:L.reduce((s,l)=>s+(+l.qty||0),0),upd:now,r4e:JSON.parse(JSON.stringify(Object.assign({},R4E,{draftId:d.id})))});persist();return{ok:true,draft:d}}
function r4eOpenDraft(id){const d=(db.jeDrafts||[]).find(x=>x.id===id&&x.by===e25Me());if(!d)return toast(t('required'));if(d.r4e&&r4eCards().includes(d.r4e.card)){R4E=JSON.parse(JSON.stringify(d.r4e));R4E.draftId=d.id;R4E.step=Math.min(Math.max(2,R4E.step||2),3)}
 else if(typeof e25OpenDraft==='function'&&d.je){const m={po:'mtOut',tt:'tt',proof:'other',ns:'ns'}[d.mode]||'';r4eFresh(m);R4E.draftId=d.id;R4E.pid=(d.je||{}).pid||'';Object.entries((d.je||{}).lines||{}).forEach(([sku,l])=>{if(l.qty>0)R4E.lines.push(r4eNewLine(sku,'sale',l.qty));if(l.tester>0)R4E.lines.push(r4eNewLine(sku,l.ft&&R4E_FT.includes(l.ft)?l.ft:'tester',l.tester))});R4E.step=R4E.pid?3:2}
 else return toast(t('e25Gone'));r4eTab='new';render();window.scrollTo(0,0)}
function r4eOpenOrder(id){const o=db.orders.find(x=>x.id===id);if(!o)return;if(cr7Stage(o)!==1||!liveOrder(o)||!cr7CanDraft(o)){if(typeof cr6OrderDrawer==='function')cr6OrderDrawer(id);return}
 const k=cr7Kind(o),card=String(o.entryMode||'').startsWith('r4:')?o.entryMode.slice(3):k==='mt-consign'?'mtCon':k==='mt-outright'?'mtOut':k==='tt'?'tt':k==='nonsale'?'ns':'other';
 if(card==='ns'||!r4eCards().includes(card)){if(typeof cr6OrderDrawer==='function')cr6OrderDrawer(id);return}
 r4eFresh(card);R4E.orderId=o.id;R4E.pid=o.partner;R4E.po=o.poTicket||'';getOrderLines(o).forEach(l=>{const ft=(l.lineType||'sale')==='sale'?'sale':r4FreeType(o,l);R4E.lines.push(r4eNewLine(l.sku,R4E_FT.includes(ft)?ft:'tester',+l.qty,card==='other'&&ft==='sale'?{price:l.price}:{}))});
 R4E.step=3;r4eTab='new';render();window.scrollTo(0,0)}
function r4ePoPick(id){const k=cr7PoTickets().find(x=>x.id===id);if(!k)return{ok:false,error:'required'};const r=r4PoOpen(id);if(!r||!r.ok)return r||{ok:false,error:'required'};const o=r.order;o.entryMode='r4:'+R4E.card;
 const p=partner(o.partner);o.lines.forEach(l=>{if((l.lineType||'sale')==='sale'&&p)l.price=jeRefPrice(l.sku,p)});   // the price is the channel price list (set by the system)
 R4E.po=id;R4E.orderId=o.id;R4E.pid=o.partner;R4E.lines=[];getOrderLines(o).forEach(l=>R4E.lines.push(r4eNewLine(l.sku,(l.lineType||'sale')==='sale'?'sale':'tester',+l.qty)));persist();return{ok:true,order:o}}
function r4ePoApprove(id){const k=cr7PoTickets().find(x=>x.id===id);if(!k)return{ok:false,error:'required'};r4PoOnly=true;let r;try{r=cr7PoApprove(id,{mode:R4E.card==='mtCon'?'consign':'outright'})}finally{r4PoOnly=false}if(r&&r.ok)R4E.poView='';return r}
function r4eSubmit(){const calc=r4eCalc(),why=r4eWhy(calc);if(why)return{ok:false,msg:why};let o;
 if(R4E.card==='ns'){const N=R4E.ns,lines=r4eOrderLines().map(l=>({sku:l.sku,qty:l.qty}));const r=cr7NsRequest({type:N.type,partner:R4E.pid,name:N.name,phone:N.phone,address:N.address,campaign:N.campaign,prBox:N.prBox,lines});if(!r.ok)return r;o=r.order;o.entryMode='r4:ns'}
 else{const s=r4eSave();if(!s.ok)return s;o=s.order}
 if(R4E.draftId){db.jeDrafts=(db.jeDrafts||[]).filter(d=>d.id!==R4E.draftId);R4E.draftId=''}
 let x=null;if(cr7Stage(o)===1&&!o.draft&&cr7CanDraft(o))x=e25DraftLock(o);persist();return{ok:true,order:o,res:x&&x.result,stage:cr7Stage(o)}}
function r4eBorrow(lk){const s=r4eSave();if(!s.ok||!s.order)return s.ok?{ok:false,error:'required'}:s;const o=s.order;let x=null;if(cr7Stage(o)===1&&cr7CanDraft(o))x=e25DraftLock(o);
 if(cr7Stage(o)!==1)return{ok:true,order:o,passed:true};const b=r4BorrowAsk(o);persist();return b.ok?{ok:true,order:o,borrows:b.borrows}:b}
function r4eAfter(msg){render();if(msg)toast(msg)}

/* ---------------------------------------------------------------- wiring */
const r4ePageB=page;page=function(){if(view==='orderEntry'){if(!workCanVisit('orderEntry'))return`<section class="panel"><div class="empty">${t('workDenied')}</div></section>`;try{return r4ePage()}catch(e){console.error('r4e page',e);return jePage()}}return r4ePageB.apply(this,arguments)};
const r4eRenderB=render;render=function(){const r=r4eRenderB.apply(this,arguments);try{r4eWords(document.body);if(view==='orders'&&r4eMine){const host=document.querySelector('#page .ofb, #page .panel, #page');if(host&&!document.querySelector('[data-r4e-minechip]'))host.insertAdjacentHTML('beforebegin',`<div class="q8-chips r4e-minechip" data-r4e-minechip><span class="pill good">${t('r4eMine')} · ${n(o2cMine().length)}</span> <button type="button" class="link" data-r4e-minex>${t('r4eMineX')}</button></div>`)}}catch(e){}return r};
const r4eBaseB=cr4OrderBase;cr4OrderBase=function(){const os=r4eBaseB.apply(this,arguments);return r4eMine&&typeof o2cMadeByMe==='function'?os.filter(o2cMadeByMe):os};
const r4eDraftNewB=cr7DraftNew;cr7DraftNew=function(o){const d=r4eDraftNewB.apply(this,arguments);try{const L=getOrderLines(o);(d.lines||[]).forEach((l,i)=>{const s=L[i];if(s&&s.sku===l.sku&&s.freeType&&(l.lineType||'sale')==='tester')l.freeType=s.freeType})}catch(e){}return d};
/* "made by me" = the user who created the order (o.cr7By) — the old check compared a shared role id (role-salesRep) with the user id, so a named user saw none */
if(typeof o2cMadeByMe==='function'){const r4eMadeB=o2cMadeByMe;o2cMadeByMe=function(o){if(o&&o.cr7By&&session)return o.cr7By===cr7Uid();return r4eMadeB.apply(this,arguments)}}
/* the line type (ของแถม / Tester / KOL / ตัวอย่าง) stays on each line through the Draft */
const r4eDsB=cr7DraftSave;cr7DraftSave=function(o){const ft=(o&&o.lines||[]).map(l=>({sku:l.sku,lt:l.lineType||'sale',ft:l.freeType}));const r=r4eDsB.apply(this,arguments);
 try{if(r&&r.ok&&o&&ft.some(x=>x.ft)){const fix=L=>(L||[]).forEach((l,i)=>{const s=ft[i];if(s&&s.ft&&s.sku===l.sku&&(l.lineType||'sale')===s.lt)l.freeType=s.ft});fix(o.lines);fix(o.draft&&o.draft.lines)}}catch(e){}return r};
dict.th.r4eEvEdit='แก้รายการในหน้าสร้างออเดอร์';dict.en.r4eEvEdit='Lines edited on the create-order page';dict.th.r4NotS1='ออเดอร์นี้ไม่อยู่ที่ Stage 1 แล้ว';dict.en.r4NotS1='This order is no longer at Stage 1';
/* "+ ออเดอร์" buttons elsewhere open a fresh page */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cr7-new],[data-je-go]');if(!b||!session)return;const k=b.dataset.cr7New;r4eFresh(k==='tt'?'tt':k==='direct'?'other':'');r4eTab='new'},true);
document.addEventListener('input',e=>{const el=e.target;if(!el||!el.closest||view!=='orderEntry'||!R4E)return;
 if(el.matches('[data-r4e-cq]')){R4E.cq=el.value;const pos=el.selectionStart;render();const x=document.querySelector('[data-r4e-cq]');if(x){x.focus();try{x.setSelectionRange(pos,pos)}catch(_){}}return}
 if(el.matches('[data-r4e-ns]')&&el.type!=='checkbox'&&el.tagName!=='SELECT'){R4E.ns[el.dataset.r4eNs]=el.value;const nx=document.querySelector('[data-r4e-next]');if(nx)nx.disabled=!r4eCanNext();return}});
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.closest||view!=='orderEntry'||!R4E)return;const d=el.dataset,line=k=>R4E.lines.find(l=>l.k===k);
 if(d.r4eLs){const l=line(d.r4eLs);if(l){l.sku=el.value;l.wait=false}return render()}
 if(d.r4eLt){const l=line(d.r4eLt);if(l){l.ty=el.value;l.wait=false}return render()}
 if(d.r4eLq){const l=line(d.r4eLq);if(l){l.qty=Math.max(0,Math.floor(+el.value||0));l.wait=false}return render()}
 if(d.r4eLp){const l=line(d.r4eLp);if(l)l.price=el.value===''?null:Math.max(0,+el.value||0);return render()}
 if(d.r4eNs){const k=d.r4eNs;R4E.ns[k]=el.type==='checkbox'?el.checked:el.value;if(k==='type'){R4E.pid='';R4E.lines.forEach(l=>{l.ty=r4eNsLineType()})}return render()}
 if(el.hasAttribute('data-r4e-nspid')){R4E.pid=el.value;return render()}});
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-r4e-tab],[data-r4e-card],[data-r4e-step],[data-r4e-next],[data-r4e-pid],[data-r4e-pochk],[data-r4e-poclose],[data-r4e-poapp],[data-r4e-poign],[data-r4e-popick],[data-r4e-add],[data-r4e-gift],[data-r4e-del],[data-r4e-cut],[data-r4e-br],[data-r4e-wait],[data-r4e-submit],[data-r4e-save],[data-r4e-f],[data-r4e-edit],[data-r4e-allmine],[data-r4e-minex]');
 if(!el||!session)return;const d=el.dataset;if(el.hasAttribute('data-r4e-minex')){e.preventDefault();r4eMine=false;return render()}
 if(el.hasAttribute('data-r4e-allmine')){e.preventDefault();r4eMine=true;try{ofbState('orders').kind='all';if(typeof cr4SetOrderTab==='function')cr4SetOrderTab('all')}catch(_){}if(navigate('orders')!==false)render();return}
 if(view!=='orderEntry')return;e.preventDefault();if(!R4E)r4eFresh();const line=k=>R4E.lines.find(l=>l.k===k);
 if(d.r4eTab){r4eTab=d.r4eTab;return render()}if(d.r4eF){r4eF=d.r4eF;return render()}
 if(d.r4eEdit){const[k,id]=d.r4eEdit.split('|');return k==='draft'?r4eOpenDraft(id):r4eOpenOrder(id)}
 if(d.r4eCard){if(R4E.card!==d.r4eCard)r4eFresh(d.r4eCard);R4E.card=d.r4eCard;R4E.step=2;return render()}
 if(d.r4eStep){const s=+d.r4eStep;if(s<R4E.step&&s>=1)R4E.step=s;if(s===1&&r4eCards().length===1)R4E.step=2;return render()}
 if(el.hasAttribute('data-r4e-next')){if(!r4eCanNext())return;if(R4E.step===2&&!(R4E.card==='mtOut'||R4E.card==='mtCon'))r4eSavePrivate();   // auto-save after ②
  if(R4E.step===3&&R4E.card!=='ns'){const s=r4eSave();if(!s.ok)return toast(t(s.error))}if(R4E.step===2&&!R4E.lines.length)R4E.lines.push(r4eNewLine('',null,1));R4E.step=Math.min(4,R4E.step+1);render();return window.scrollTo(0,0)}
 if(d.r4ePid){R4E.pid=d.r4ePid;return render()}
 if(d.r4ePochk){R4E.poView=d.r4ePochk;return render()}if(el.hasAttribute('data-r4e-poclose')){R4E.poView='';return render()}
 if(d.r4ePoapp){const r=r4ePoApprove(d.r4ePoapp);return r4eAfter(r.ok?t('r4ePoApproved'):t(r.error||'cr7PoBad'))}
 if(d.r4ePoign){const why=window.prompt(t('r4ePoIgnWhy'),'');if(why==null)return;const r=cr7PoIgnore(d.r4ePoign,why);if(r.ok)R4E.poView='';return r4eAfter(r.ok?t('r4ePoIgnore')+' · '+d.r4ePoign:t(r.error))}
 if(d.r4ePopick){const r=r4ePoPick(d.r4ePopick);if(!r.ok)return toast(t(r.error||'required'));R4E.step=3;r4eAfter(tp('r4eSaved',{id:r.order.id}));return window.scrollTo(0,0)}
 if(el.hasAttribute('data-r4e-add')){R4E.lines.push(r4eNewLine('',null,1));return render()}
 if(d.r4eGift){const l=line(d.r4eGift);if(!l)return;const i=R4E.lines.indexOf(l);R4E.lines.splice(i+1,0,r4eNewLine(l.sku,'gift',1,{parent:l.k}));return render()}
 if(d.r4eDel){R4E.lines=R4E.lines.filter(l=>l.k!==d.r4eDel);R4E.lines.forEach(l=>{if(l.parent===d.r4eDel)delete l.parent});return render()}
 if(d.r4eCut){const[k,m]=d.r4eCut.split('|'),l=line(k);if(l){l.qty=Math.max(0,+m||0);l.wait=false}return render()}
 if(d.r4eWait){const l=line(d.r4eWait);if(l)l.wait=true;return render()}
 if(d.r4eBr){const r=r4eBorrow(d.r4eBr);if(!r.ok)return toast(r.msg||t(r.error));const id=r.order.id;r4eFresh(R4E.card);r4eTab='track';return r4eAfter(r.passed?tp('r4eSent',{id,st:t('st_s'+cr7Stage(r.order))}):tp('r4eBorrowSent',{id}))}
 if(el.hasAttribute('data-r4e-save')){const r=r4eSave();if(!r.ok)return toast(t(r.error));return r4eAfter(tp('r4eSaved',{id:r.order?r.order.id:r.draft.id}))}
 if(el.hasAttribute('data-r4e-submit')){const r=r4eSubmit();if(!r.ok)return toast(r.msg||t(r.error));const id=r.order.id,st=cr7Stage(r.order);const card=R4E.card;r4eFresh(card);r4eAfter(tp('r4eSent',{id,st:t('st_s'+st)}));if(typeof cr6OrderDrawer==='function')cr6OrderDrawer(id)}},true);

/* ---------------------------------------------------------------- v1.11.2 · every line shows the product name · a free line = "[Type] Name" (asked 10 Dec 2026:
   "ต้องมี ชื่อ Product ถ้าเป็นของแถมให้แก้ชื่อ Product ด้วย เช่น 1 ABCD · 2 [Tester] ABCD") — one rule for the Draft dialog, the document (TRCLOUD format),
   the order drawer and the create page; the old "(Tester)" suffix is gone */
const R4N_TAG={tester:'Tester',gift:'ของแถม',sample:'ตัวอย่าง',kol:'KOL รีวิว',affiliate:'Affiliate'};
function r4nTag(ft){return R4N_TAG[ft]||R4N_TAG.tester}
function r4nBase(name){return String(name||'').replace(/^\[[^\]]*\]\s*/,'').replace(/\s*\((?:Tester|ของแถม|ตัวอย่าง|KOL รีวิว|Affiliate)\)\s*$/,'')}
function r4nName(sku,ft,name){const nm=r4nBase(name||((opsMaster(sku)||{}).name)||sku||'');return!ft||ft==='sale'?nm:`[${r4nTag(ft)}] ${nm}`}
/** the type of a free line: its own freeType · a non-sale order's type · the order's per-SKU type · Tester */
function r4nFt(o,l){if(!l||(l.lineType||'sale')==='sale')return'sale';if(o&&cr7Kind(o)==='nonsale'&&!l.freeType)return o.nsType==='affiliate'?'affiliate':cr7NsIsKol(o.nsType||'')?'kol':'tester';
 if(l.freeType&&R4N_TAG[l.freeType])return l.freeType;const m=o&&o.r4ft&&o.r4ft[l.sku];return m&&R4N_TAG[m]?m:'tester'}
/* the document: no suffix · the prefix goes in front */
trSuffix=function(){return''};
const r4nApplyB=trApply;trApply=function(M,o){const r=r4nApplyB.apply(this,arguments);try{const src=getOrderLines(o);(M.lines||[]).forEach((l,i)=>{const s=src[i];l.name=s&&(s.lineType||'sale')!=='sale'?r4nName(l.sku,r4nFt(o,s),l.name):r4nBase(l.name)})}catch(e){console.warn('r4n doc',e)}return r};
/* the Draft dialog: line no. + the product name under the SKU (live) · a free line keeps its type when the dialog is read back */
function r4nDraftNames(){const f=document.getElementById('cr7DraftForm');if(!f||!cr7Ed)return;const o=db.orders.find(x=>x.id===cr7Ed.id),th=f.querySelector('table.cr7-draft thead tr');
 if(th&&!th.querySelector('[data-r4n-no]')){th.insertAdjacentHTML('afterbegin','<th class="num" data-r4n-no>#</th>');if(th.children[1])th.children[1].textContent=L('SKU / สินค้า','SKU / product')}
 f.querySelectorAll('[data-cr7-line]').forEach((tr,i)=>{if(!tr.querySelector('[data-r4n-no]'))tr.insertAdjacentHTML('afterbegin',`<td class="num r4n-no" data-r4n-no>${i+1}</td>`);
  const inp=tr.querySelector('[data-cr7-f="sku"]'),sel=tr.querySelector('[data-cr7-f="lineType"]');if(!inp)return;const td=inp.closest('td');let sm=td.querySelector('[data-r4n-nm]');
  if(!sm){td.insertAdjacentHTML('beforeend','<small class="r4n-nm" data-r4n-nm></small>');sm=td.querySelector('[data-r4n-nm]')}
  const sku=inp.value.trim(),dl=(cr7Ed.draft.lines||[])[i]||{},ft=r4nFt(o,{sku,lineType:sel?sel.value:'sale',freeType:dl.sku===sku?dl.freeType:undefined});
  sm.textContent=opsMaster(sku)?r4nName(sku,ft):(sku?L('ไม่พบ SKU นี้ในข้อมูลสินค้า','SKU not in the product master'):'');sm.classList.toggle('bad',!!sku&&!opsMaster(sku))})}
const r4nPaintB=cr7DraftPaint;cr7DraftPaint=function(){const r=r4nPaintB.apply(this,arguments);try{r4nDraftNames()}catch(e){console.warn('r4n dlg',e)}return r};
const r4nReadB=cr7DraftRead;cr7DraftRead=function(){const prev=cr7Ed&&cr7Ed.draft?(cr7Ed.draft.lines||[]).slice():[];const r=r4nReadB.apply(this,arguments);
 try{(cr7Ed.draft.lines||[]).forEach((l,i)=>{const p=prev[i];if(p&&p.freeType&&p.sku===l.sku&&l.lineType==='tester')l.freeType=p.freeType})}catch(e){}return r};
document.addEventListener('input',e=>{if(e.target&&e.target.closest&&e.target.closest('#cr7DraftForm [data-cr7-f="sku"]'))try{r4nDraftNames()}catch(_){}});
