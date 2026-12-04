/* ops-entry.js — v1.8.2 · Order Entry (สร้างออเดอร์) — one page, 4 ways to open an order (button "+ เพิ่มคำสั่งซื้อ" on the orders page)
   po    : from a PO Ticket (MT) — pick the ticket · check PO Ref / due / mode → Approve PO = the order (07d cr7PoApprove) · an approved PO with an open part → Draft of that part (cr7PoSplit)
   tt    : Sales TT / Admin TT — customer list (code · store type · price type · credit) → product list (search · category chips · quota free ·
           price tier D / WS matched to the store's price type · qty · tester · note). Sales TT hands the order to Admin TT (07d).
   proof : an order backed by the customer's own PO or a proof of order (LINE chat · e-mail · other): reference + attached file(s) · the price is typed by Sales / Admin
   ns    : goods sent free — Tester for a store · KOL / Affiliate (the 07f request · price 0 · non-sale quota)
   A price under the store's tier (or under the list price when the store has no tier) → price approval in the review queue (tab "price", like Direct · 07d D4).
   Every way ends in a CR-07 order at stage 1 (Draft next) and opens its drawer with the journey (1.8.1). Loaded after ops-journey.js. */
Object.assign(dict.th,{
 orderEntry:'สร้างออเดอร์',jeSub:'เลือกวิธีเปิดออเดอร์ → ลูกค้า → สินค้า · ได้ออเดอร์ Stage 1 แล้วทำ Draft ต่อ',
 jeMode_po:'จาก PO Ticket',jeModeSub_po:'PO ของห้าง (MT) ที่เข้ามาในระบบ PO Ticket',jeMode_tt:'ร้านค้า TT',jeModeSub_tt:'Sales TT / Admin TT · ใส่ราคาตาม Tier ของร้านให้เอง',
 jeMode_proof:'มี PO / หลักฐานการสั่ง',jeModeSub_proof:'แนบ PO ของลูกค้า แชต LINE หรืออีเมล · กรอกราคาเองได้',jeMode_ns:'ส่งของไม่คิดเงิน',jeModeSub_ns:'Tester ให้ร้าน · KOL / Affiliate · ราคา 0',
 jeStepPo:'① เลือก PO',jeStepCust:'① ลูกค้า',jeStepItems:'② สินค้า',jeStepProof:'③ หลักฐานการสั่งซื้อ',jeStepNs:'① ผู้รับและวัตถุประสงค์',jeStepPoChk:'② ตรวจ PO แล้วสร้างออเดอร์',
 jeCustSearch:'ค้นหาชื่อร้าน / รหัส…',jeSkuSearch:'ชื่อสินค้า · SKU · บาร์โค้ด…',jeCode:'รหัส',jeCustName:'ชื่อร้าน / ลูกค้า',jeStore:'ประเภทร้าน',jePriceType:'ประเภทราคา',jeCredit:'เงื่อนไขชำระ',
 jeQuotaFree:'Quota ว่าง',jeTier:'ราคา (Tier)',jeQty:'จำนวน',jeLineTotal:'รวม',jeTester:'Tester / ของแถม',jeNote:'หมายเหตุ',jeNotePh:'หมายเหตุ SKU…',jeRefPrice:'ราคาอ้างอิง',jePriceIn:'ราคา / ชิ้น',
 jeTierSp:'ราคาพิเศษ',jePT_D:'Dealer (D)',jePT_WS:'Wholesale (WS)',jePT_list:'ราคาตั้ง',jeCr_30:'เครดิต 30 วัน',jeCr_pre:'โอนก่อนส่งของ',jeCr_7:'7 วัน ส่วนลด 2%',
 jeAll:'ทั้งหมด',jeChosenOnly:'เฉพาะที่เลือก ({n})',jeSum:'{n} SKU · {q} ชิ้น',jeTesterN:'Tester {q} ชิ้น',jeTotal:'ยอดก่อน VAT',jeOrderNote:'หมายเหตุออเดอร์',jeDue:'กำหนดส่ง',
 jeCreate:'สร้างออเดอร์',jeCreateRep:'สร้างแล้วส่งให้ Admin TT',jeNeedPrice:'มีราคาต่ำกว่า Tier / ราคาตั้ง → ต้องอนุมัติราคาก่อนทำ Draft',jePickCust:'เลือกลูกค้าก่อน',jePickItem:'ใส่จำนวนอย่างน้อย 1 SKU',
 jeProofType:'หลักฐาน',jePf_po:'PO ของลูกค้า',jePf_line:'แชต LINE',jePf_email:'อีเมล',jePf_other:'อื่น ๆ',jeProofRef:'เลขที่ PO / อ้างอิง',jeProofFile:'ไฟล์แนบ (PDF / รูป)',jeProofNeed:'ใส่เลขอ้างอิงและแนบไฟล์อย่างน้อย 1 ไฟล์',
 jeNsType:'ประเภท',jeNsNeed:'ใส่ผู้รับ ที่อยู่ และวัตถุประสงค์ให้ครบ',jePoNone:'ไม่มี PO รอสร้างออเดอร์',jePoMake:'Approve PO → สร้างออเดอร์',jePoSplit:'สร้าง Draft ส่วนค้าง',jePoPickOne:'เลือก PO จากรายการด้านบน',
 jeDone:'สร้างออเดอร์ {id} แล้ว',jeOldForm:'ฟอร์มเดิม (Online / Marketplace)',jeNoMode:'บัญชีนี้ไม่มีสิทธิ์สร้างออเดอร์',jeFree0:'Quota ไม่พอ — Submit จะติดป้าย "ไม่พอ"',jeEvProof:'แนบหลักฐานการสั่งซื้อ',jeBack:'← คำสั่งซื้อ',
 jeOpenQty:'ค้างส่ง',jeLines:'รายการ',jeCat:'หมวด'});
Object.assign(dict.en,{
 orderEntry:'Order entry',jeSub:'Pick how the order comes in → customer → products · you get a stage-1 order, then make its Draft',
 jeMode_po:'From a PO Ticket',jeModeSub_po:'A chain store (MT) PO from the PO Ticket system',jeMode_tt:'TT store',jeModeSub_tt:'Sales TT / Admin TT · the store\'s price tier is filled in',
 jeMode_proof:'With a PO / proof',jeModeSub_proof:'Attach the customer\'s PO, a LINE chat or an e-mail · type the price',jeMode_ns:'Ship free of charge',jeModeSub_ns:'Tester for a store · KOL / Affiliate · price 0',
 jeStepPo:'① Pick a PO',jeStepCust:'① Customer',jeStepItems:'② Products',jeStepProof:'③ Proof of order',jeStepNs:'① Recipient and purpose',jeStepPoChk:'② Check the PO and create the order',
 jeCustSearch:'Search store name / code…',jeSkuSearch:'Product name · SKU · barcode…',jeCode:'Code',jeCustName:'Store / customer',jeStore:'Store type',jePriceType:'Price type',jeCredit:'Payment terms',
 jeQuotaFree:'Quota free',jeTier:'Price (tier)',jeQty:'Qty',jeLineTotal:'Total',jeTester:'Tester / free',jeNote:'Note',jeNotePh:'SKU note…',jeRefPrice:'Reference price',jePriceIn:'Price / unit',
 jeTierSp:'Special',jePT_D:'Dealer (D)',jePT_WS:'Wholesale (WS)',jePT_list:'List price',jeCr_30:'30 days credit',jeCr_pre:'Pay before delivery',jeCr_7:'7 days · 2% off',
 jeAll:'All',jeChosenOnly:'Chosen only ({n})',jeSum:'{n} SKU · {q} pcs',jeTesterN:'Tester {q} pcs',jeTotal:'Total before VAT',jeOrderNote:'Order note',jeDue:'Due date',
 jeCreate:'Create order',jeCreateRep:'Create and hand to Admin TT',jeNeedPrice:'A price is under the tier / list price → price approval before the Draft',jePickCust:'Pick a customer first',jePickItem:'Enter a quantity for at least 1 SKU',
 jeProofType:'Proof',jePf_po:'Customer PO',jePf_line:'LINE chat',jePf_email:'E-mail',jePf_other:'Other',jeProofRef:'PO no. / reference',jeProofFile:'Attachment (PDF / image)',jeProofNeed:'Enter the reference and attach at least 1 file',
 jeNsType:'Type',jeNsNeed:'Enter the recipient, address and purpose',jePoNone:'No PO waiting for an order',jePoMake:'Approve PO → create order',jePoSplit:'Draft the open part',jePoPickOne:'Pick a PO from the list above',
 jeDone:'Order {id} created',jeOldForm:'Old form (Online / Marketplace)',jeNoMode:'This account cannot create orders',jeFree0:'Not enough quota — Submit will flag it "short"',jeEvProof:'Proof of order attached',jeBack:'← Orders',
 jeOpenQty:'Open',jeLines:'Lines',jeCat:'Category'});

/* ---------------------------------------------------------------- rules */
const JE_TIER={D:0.50,WS:0.58};   // mock tier prices = share of the list price (Dealer buys more → lower price)
function jeGroup(){return(typeof orgSessionGroup==='function'&&orgSessionGroup())||((typeof cr7Rep==='function'&&cr7Rep())||{}).group||null}
function jeKindOf(p){return!p?'':p.group==='Direct'||p.type==='DIRECT'?'Direct':p.type}
function jePT(p){if(!p)return'list';if(p.priceType)return p.priceType;if(p.type!=='TT')return'list';return/wholesale|ขายส่ง/i.test((p.channel||'')+' '+(p.name||''))?'WS':'D'}
function jeCredit(p){return p.credit||(jePT(p)==='WS'?'pre':jePT(p)==='D'?'30':p.type==='MT'?'30':'7')}
function jeTierPrice(sku,tier){const lp=cr7ListPrice(sku);return JE_TIER[tier]?Math.round(lp*JE_TIER[tier]):lp}
function jeRefPrice(sku,p){const pt=jePT(p);return JE_TIER[pt]?jeTierPrice(sku,pt):cr7ListPrice(sku)}
function jeProofCan(){if(!session||!workIdentityValid()||typeof fuCan!=='function'||!fuCan('order.create'))return false;const r=session.role;
 return['admin','director'].includes(r)||(['salesRep','salesAdmin'].includes(r)&&['MT','TT','Direct'].includes(jeGroup()))}
function jeTTCan(){return!!session&&workIdentityValid()&&(cr7CanCreate('tt')||(['admin','director'].includes(session.role)&&typeof fuCan==='function'&&fuCan('order.create')))}
function jeModes(){if(!session||!workIdentityValid())return[];const M=[];if(typeof cr7PoCan==='function'&&cr7PoCan())M.push('po');if(jeTTCan())M.push('tt');if(jeProofCan())M.push('proof');
 if(typeof CR7_NS_TYPES!=='undefined'&&CR7_NS_TYPES.some(cr7NsCanRequest))M.push('ns');return M}
function jeCustomers(mode){if(mode==='tt')return['admin','director'].includes(session.role)?db.partners.filter(p=>p.type==='TT'&&visiblePartner(p)):cr7CreatePartners('tt');
 if(mode==='proof'){const g=jeGroup();if(g==='Direct'||['admin','director'].includes(session.role))cr7DirectSeed();
  return db.partners.filter(p=>visiblePartner(p)&&['MT','TT','Direct'].includes(jeKindOf(p))&&(['admin','director'].includes(session.role)||jeKindOf(p)===g))}
 if(mode==='ns'){const ty=JE.ns.type;return ty&&!cr7NsIsKol(ty)?cr7NsStores(ty):[]}return[]}
function jePoList(){return cr7PoTickets().filter(k=>visiblePartner(partner(k.partner))&&(k.status==='new'||(cr7PoStatus(k)==='approved'&&cr7PoOpenQty(k)>0&&!cr7PoOrders(k).some(o=>liveOrder(o)&&!orderDoc(o)))))}

/* ---------------------------------------------------------------- state (memory only · reset after each order) */
let JE=null;
function jeFresh(mode){const M=jeModes();mode=M.includes(mode)?mode:M[0]||'';const nsT=typeof CR7_NS_TYPES!=='undefined'?CR7_NS_TYPES.filter(cr7NsCanRequest):[];
 JE={mode,pid:'',cq:'',q:'',cat:'all',only:false,lines:{},note:'',due:'',po:'',proof:{type:'po',ref:'',files:[]},ns:{type:nsT[0]||'',name:'',phone:'',address:'',campaign:'',prBox:false}};return JE}
function jeLine(sku){return JE.lines[sku]||(JE.lines[sku]={qty:0,tester:0,tier:'',price:null,note:''})}
function jeCust(){return JE.pid?partner(JE.pid):null}
function jeLinePrice(sku,l,p){if(JE.mode==='ns')return 0;if(JE.mode==='proof')return l.price!=null?+l.price:jeRefPrice(sku,p);const tier=l.tier||jePT(p);return tier==='SP'?(l.price!=null?+l.price:jeRefPrice(sku,p)):jeTierPrice(sku,JE_TIER[tier]?tier:jePT(p))}
function jeChosen(){return Object.entries(JE.lines).filter(([,l])=>l.qty>0||l.tester>0)}
function jeBelow(){const p=jeCust();if(!p||JE.mode==='ns')return false;return jeChosen().some(([sku,l])=>l.qty>0&&jeLinePrice(sku,l,p)<jeRefPrice(sku,p))}

/* ---------------------------------------------------------------- page */
function jeModeCards(M){const ic={po:'📄',tt:'🏪',proof:'📎',ns:'🎁'};return`<div class="je-modes" role="tablist">${M.map(m=>`<button type="button" role="tab" class="je-mode${JE.mode===m?' on':''}" data-je-mode="${m}" aria-selected="${JE.mode===m}"><span class="je-ic">${ic[m]}</span><span><b>${t('jeMode_'+m)}</b><small>${t('jeModeSub_'+m)}</small></span></button>`).join('')}${!M.includes('po')&&workCanVisit('poTicket')?`<button type="button" class="je-mode je-link" data-je-poticket="1"><span class="je-ic">📄</span><span><b>${t('jeMode_po')} ↗</b><small>${t('jePoLinkSub')}</small></span></button>`:''}</div>`}
function jeCustRows(mode){const q=JE.cq.toLowerCase(),ps=jeCustomers(mode).filter(p=>!q||[p.id,p.name,p.channel,p.area].join(' ').toLowerCase().includes(q));
 return ps.map(p=>{const pt=jePT(p);return`<tr data-je-cust="${esc(p.id)}" class="${JE.pid===p.id?'on':''}" tabindex="0"><td><input type="radio" name="jeCust" ${JE.pid===p.id?'checked':''} aria-label="${esc(p.name)}"></td><td><small>${esc(p.id)}</small></td><td><b>${esc(p.name)}</b><small>${esc(p.area||'')}${p.sales?' · '+esc(p.sales):''}</small></td><td><span class="pill">${esc(jeKindOf(p))}${p.channel&&p.channel!==p.type?' · '+esc(p.channel):''}</span></td><td><span class="pill ${pt==='list'?'':'warn'}">${t('jePT_'+pt)}</span></td><td>${t('jeCr_'+jeCredit(p))}</td></tr>`}).join('')||`<tr><td colspan="6" class="empty">${t('noResults')}</td></tr>`}
function jeCustPanel(mode){return`<section class="panel" data-je-step="cust"><div class="panelhead"><h2>${t('jeStepCust')}</h2>${JE.pid?`<span class="pill ok">✓ ${esc((jeCust()||{}).name||'')}</span>`:''}</div><div class="panelbody"><input type="search" data-je-cq value="${esc(JE.cq)}" placeholder="${esc(t('jeCustSearch'))}" aria-label="${esc(t('jeCustSearch'))}"></div>
 <div class="tablewrap je-scroll je-custs"><table><thead><tr><th></th><th>${t('jeCode')}</th><th>${t('jeCustName')}</th><th>${t('jeStore')}</th><th>${t('jePriceType')}</th><th>${t('jeCredit')}</th></tr></thead><tbody id="jeCustBody">${jeCustRows(mode)}</tbody></table></div></section>`}
function jeSkus(){const q=JE.q.toLowerCase();return(db.productMaster||[]).filter(m=>m.active!==false&&(JE.cat==='all'||m.category===JE.cat)&&(!q||[m.sku,m.name,m.barcode,m.erpSku].join(' ').toLowerCase().includes(q))&&(!JE.only||(JE.lines[m.sku]&&(JE.lines[m.sku].qty>0||JE.lines[m.sku].tester>0))))}
function jeStepper(sku,f,v){return`<span class="je-stp"><button type="button" data-je-dec="${esc(sku)}|${f}" aria-label="−">−</button><input type="number" min="0" step="1" inputmode="numeric" data-je-num="${esc(sku)}|${f}" value="${v||0}" aria-label="${esc(sku)} ${f}"><button type="button" data-je-inc="${esc(sku)}|${f}" aria-label="+">+</button></span>`}
function jeItemRow(m){const p=jeCust(),l=JE.lines[m.sku]||{qty:0,tester:0,tier:'',price:null,note:''},mode=JE.mode,on=l.qty>0||l.tester>0;
 const free=p&&mode!=='ns'?cr7QuotaState(p.id,m.sku).free:null,short=free!=null&&l.qty>0&&l.qty>free,price=p?jeLinePrice(m.sku,l,p):cr7ListPrice(m.sku);
 const name=`<td><b>${esc(m.sku)}</b><small>${esc(m.name||'')}</small></td>`;
 if(mode==='ns')return`<tr data-je-row="${esc(m.sku)}" class="${on?'je-on':''}">${name}<td><small>${esc(m.category||'')}</small></td><td>${jeStepper(m.sku,'qty',l.qty)}</td></tr>`;
 const freeC=`<td class="num${free!=null&&free<=0?' je-free0':''}" data-je-free="${free==null?'':free}">${free==null?'—':n(free)}${short?` <span class="pill bad" title="${esc(t('jeFree0'))}">!</span>`:''}</td>`;
 let priceC;if(mode==='tt'){const pt=jePT(p),cur=l.tier||pt;priceC=`<td><span class="je-tiers">${['D','WS'].map(k=>`<button type="button" class="je-tier${cur===k?' on':''}${pt===k?' match':''}" data-je-tier="${esc(m.sku)}|${k}" title="${esc(t('jePT_'+k))}">${k} ฿${n(jeTierPrice(m.sku,k))}</button>`).join('')}<button type="button" class="je-tier${cur==='SP'?' on':''}" data-je-tier="${esc(m.sku)}|SP">${t('jeTierSp')}</button></span>${cur==='SP'?`<input type="number" min="0" step="0.01" class="je-price" data-je-price="${esc(m.sku)}" value="${price}" aria-label="${esc(t('jePriceIn'))}">`:''}</td>`}
 else priceC=`<td class="num"><small>${p?n(jeRefPrice(m.sku,p)):n(cr7ListPrice(m.sku))}</small></td><td><input type="number" min="0" step="0.01" class="je-price" data-je-price="${esc(m.sku)}" value="${price}" aria-label="${esc(t('jePriceIn'))}"></td>`;
 const below=p&&l.qty>0&&price<jeRefPrice(m.sku,p);
 return`<tr data-je-row="${esc(m.sku)}" class="${on?'je-on':''}${below?' je-below':''}">${name}${freeC}${priceC}<td>${jeStepper(m.sku,'qty',l.qty)}</td><td class="num" data-je-tot>${l.qty?n(Math.round(l.qty*price*100)/100):'—'}</td><td>${jeStepper(m.sku,'tester',l.tester)}</td><td><input class="je-note" data-je-note="${esc(m.sku)}" value="${esc(l.note||'')}" maxlength="120" placeholder="${esc(t('jeNotePh'))}"></td></tr>`}
function jeItemHead(){const mode=JE.mode;if(mode==='ns')return`<th>SKU</th><th>${t('jeCat')}</th><th>${t('jeQty')}</th>`;
 return`<th>SKU</th><th class="num">${t('jeQuotaFree')}</th>${mode==='tt'?`<th>${t('jeTier')}</th>`:`<th class="num">${t('jeRefPrice')}</th><th>${t('jePriceIn')}</th>`}<th>${t('jeQty')}</th><th class="num">${t('jeLineTotal')}</th><th>${t('jeTester')}</th><th>${t('jeNote')}</th>`}
function jeItemsPanel(){const cats=[...new Set((db.productMaster||[]).filter(m=>m.active!==false).map(m=>m.category).filter(Boolean))],ch=jeChosen().length,rows=jeSkus();
 return`<section class="panel" data-je-step="items"><div class="panelhead"><h2>${t('jeStepItems')}</h2><span class="muted">${n(rows.length)} SKU</span></div><div class="panelbody"><input type="search" data-je-q value="${esc(JE.q)}" placeholder="${esc(t('jeSkuSearch'))}" aria-label="${esc(t('jeSkuSearch'))}">
 <div class="je-cats" id="jeCats"><button type="button" class="je-cat${JE.cat==='all'&&!JE.only?' on':''}" data-je-cat="all">${t('jeAll')}</button>${cats.map(c=>`<button type="button" class="je-cat${JE.cat===c&&!JE.only?' on':''}" data-je-cat="${esc(c)}">${esc(c)}</button>`).join('')}<button type="button" class="je-cat${JE.only?' on':''}" data-je-only>✓ ${tp('jeChosenOnly',{n:ch})}</button></div></div>
 <div class="tablewrap je-scroll je-items"><table><thead><tr>${jeItemHead()}</tr></thead><tbody id="jeItemBody">${rows.map(jeItemRow).join('')||`<tr><td colspan="8" class="empty">${t('noResults')}</td></tr>`}</tbody></table></div></section>`}
function jeProofPanel(){const P=JE.proof;return`<section class="panel" data-je-step="proof"><div class="panelhead"><h2>${t('jeStepProof')}</h2></div><div class="panelbody formgrid">
 <label>${t('jeProofType')}<select data-je-pf="type">${['po','line','email','other'].map(k=>`<option value="${k}" ${P.type===k?'selected':''}>${t('jePf_'+k)}</option>`).join('')}</select></label>
 <label>${t('jeProofRef')}<input data-je-pf="ref" maxlength="60" value="${esc(P.ref)}" required></label>
 <label class="full">${t('jeProofFile')}<input type="file" multiple accept=".pdf,image/*" data-je-file></label>
 <div class="full je-files" id="jeFiles">${P.files.map((f,i)=>`<span class="je-file" data-je-fileitem="${i}">${f.url&&/^image\//.test(f.type)?`<img src="${f.url}" alt="">`:'📄'} <small>${esc(f.name)} · ${n(Math.ceil(f.size/1024))} KB</small><button type="button" class="quiet" data-je-filerm="${i}" aria-label="×">×</button></span>`).join('')}</div></div></section>`}
function jeNsPanel(){const N=JE.ns,types=CR7_NS_TYPES.filter(cr7NsCanRequest),kol=N.type&&cr7NsIsKol(N.type);
 return`<section class="panel" data-je-step="ns"><div class="panelhead"><h2>${t('jeStepNs')}</h2></div><div class="panelbody formgrid">
 <label>${t('jeNsType')}<select data-je-ns="type">${types.map(k=>`<option value="${k}" ${N.type===k?'selected':''}>${t('cr7Ns_'+k)}</option>`).join('')}</select></label>
 ${kol?`<label>${t('cr7NsRecipient')}<input data-je-ns="name" maxlength="80" value="${esc(N.name)}"></label><label>${t('cr7NsPhone')}<input data-je-ns="phone" maxlength="30" value="${esc(N.phone)}"></label>`:''}
 <label class="full">${t('cr7NsAddr')}<input data-je-ns="address" maxlength="240" value="${esc(N.address)}"></label><label class="full">${t('cr7NsCampaign')}<input data-je-ns="campaign" maxlength="120" value="${esc(N.campaign)}"></label>
 ${kol?`<label class="full"><input type="checkbox" data-je-ns="prBox" ${N.prBox?'checked':''}> ${t('cr7NsPrBox')}</label>`:''}</div></section>`}
function jeSumBar(){const p=jeCust(),ch=jeChosen(),mode=JE.mode;let q=0,te=0,tot=0;ch.forEach(([sku,l])=>{q+=l.qty;te+=l.tester;if(p)tot+=l.qty*jeLinePrice(sku,l,p)});
 const shortN=p&&mode!=='ns'?ch.filter(([sku,l])=>l.qty>cr7QuotaState(p.id,sku).free).length:0,rep=mode==='tt'&&session.role==='salesRep';
 return`<div class="je-sum" id="jeSum"><div class="je-sum-l"><b>${tp('jeSum',{n:n(ch.length),q:n(q)})}</b>${te?` · ${tp('jeTesterN',{q:n(te)})}`:''}${mode!=='ns'?` · ${t('jeTotal')} <b data-je-total>฿${money(Math.round(tot*100)/100)}</b>`:''}
  ${jeBelow()?`<div class="pill warn" data-je-below>⚑ ${t('jeNeedPrice')}</div>`:''}${shortN?`<div class="pill warn" data-je-short>⚑ ${t('jeFree0')} (${n(shortN)})</div>`:''}</div>
  <div class="je-sum-r">${mode!=='ns'?`<label class="je-due">${t('jeDue')}<input type="date" data-je-due value="${esc(JE.due)}"></label>`:''}<input class="je-onote" data-je-onote maxlength="200" value="${esc(JE.note)}" placeholder="${esc(t('jeOrderNote'))}" aria-label="${esc(t('jeOrderNote'))}"><button type="button" class="primary" data-je-create>${t(rep?'jeCreateRep':'jeCreate')}</button></div></div>`}
function jePoPanel(){const L=jePoList(),k=L.find(x=>x.id===JE.po);
 const list=`<section class="panel" data-je-step="po"><div class="panelhead"><h2>${t('jeStepPo')}</h2><span class="pill">${n(L.length)}</span></div>${L.length?`<div class="tablewrap"><table><thead><tr><th></th><th>${t('cr7PoTk')}</th><th>${t('partner')}</th><th>${t('cr7PoRef')}</th><th>${t('cr7PoDue')}</th><th>${t('cr7PoFiles')}</th><th class="num">${t('jeLines')}</th><th>${t('status')}</th></tr></thead><tbody>${L.map(x=>{const st=cr7PoStatus(x);return`<tr data-je-po="${esc(x.id)}" class="${JE.po===x.id?'on':''}" tabindex="0"><td><input type="radio" name="jePo" ${JE.po===x.id?'checked':''} aria-label="${esc(x.id)}"></td><td>${esc(x.id)}</td><td>${esc((partner(x.partner)||{}).name||x.partner)}</td><td>${esc(x.poRef)}</td><td>${cr7Day(x.due)}</td><td>${x.files.map(f=>`<small class="cr7-file">${f.kind==='po'?'📄':'⚠'} ${esc(f.name)}</small>`).join('<br>')}</td><td class="num">${n(x.lines.length)}</td><td><span class="pill ${st==='new'?'warn':'good'}">${t('cr7PoSt_'+st)}</span>${st!=='new'?` <small>${t('jeOpenQty')} ${n(cr7PoOpenQty(x))}</small>`:''}</td></tr>`}).join('')}</tbody></table></div>`:`<div class="empty">${t('jePoNone')}</div>`}</section>`;
 if(!k)return list+(L.length?`<p class="small muted">${t('jePoPickOne')}</p>`:'');const p=partner(k.partner),isNew=k.status==='new',open=isNew?null:cr7PoOpen(k),modes=cr7MtModes(p);
 const lines=k.lines.map(l=>{const q=isNew?l.qty:Math.max(0,open[l.sku]||0),free=cr7QuotaState(k.partner,l.sku).free;return`<tr><td><b>${esc(l.sku)}</b><small>${esc((opsMaster(l.sku)||{}).name||'')}</small></td><td class="num">${n(l.qty)}</td><td class="num">${isNew?'—':n(q)}</td><td class="num${free<q?' je-free0':''}">${n(free)}</td><td class="num">${n(l.price)}</td></tr>`}).join('');
 return list+`<section class="panel" data-je-step="pochk"><div class="panelhead"><h2>${t('jeStepPoChk')}</h2><span class="muted">${esc(k.id)} · ${esc(p?p.name:k.partner)}</span></div>
 ${isNew?`<div class="panelbody formgrid"><label>${t('cr7PoRef')}<input data-je-pof="poRef" maxlength="60" value="${esc(k.poRef)}"></label><label>${t('cr7PoDue')}<input type="date" data-je-pof="due" value="${esc(k.due)}"></label><label>${t('cr7PoMode')}<select data-je-pof="mode">${modes.map(m=>`<option value="${m}">${t(m==='consign'?'cr7ModeCon':'cr7ModeOut')}</option>`).join('')}</select></label></div>`:''}
 <div class="tablewrap"><table><thead><tr><th>SKU</th><th class="num">${t('cr7QQty')}</th><th class="num">${t('jeOpenQty')}</th><th class="num">${t('jeQuotaFree')}</th><th class="num">${t('cr7ListPrice')}</th></tr></thead><tbody>${lines}</tbody></table></div>
 <div class="panelbody tools">${isNew?`<button type="button" class="primary" data-je-po-make="${esc(k.id)}">${t('jePoMake')}</button> <button type="button" data-cr7-po-ign="${esc(k.id)}">${t('cr7PoIgnore')}</button>`:`<button type="button" class="primary" data-je-po-split="${esc(k.id)}">${t('jePoSplit')}</button>`}</div></section>`}
function jePage(){const M=jeModes();if(!M.length)return`<section class="panel"><div class="empty">${t('jeNoMode')}</div></section>`;if(!JE||!M.includes(JE.mode))jeFresh(JE&&JE.mode);
 const mode=JE.mode,old=typeof orderForm==='function'&&typeof canOrder==='function'&&canOrder()?`<button type="button" class="quiet je-old" data-je-old>${t('jeOldForm')}</button>`:'';
 let body='';if(mode==='po')body=jePoPanel();else if(mode==='ns')body=jeNsPanel()+(JE.ns.type&&!cr7NsIsKol(JE.ns.type)?jeCustPanel('ns'):'')+jeItemsPanel()+jeSumBar();
 else body=jeCustPanel(mode)+jeItemsPanel()+(mode==='proof'?jeProofPanel():'')+jeSumBar();
 const po=workCanVisit('poTicket')?`<button type="button" class="je-polink" data-je-poticket="1">📄 ${t('jePoLink')} ↗</button>`:'';
 return`<div class="je" data-je="${mode}"><div class="je-top"><button type="button" class="je-back" data-je-back="1">← ${t('jeBackTo')} ${esc(jeBackLabel())}</button><span class="je-topr">${po}${old}</span></div>${jeModeCards(M)}${body}</div>`}

/* ---------------------------------------------------------------- create */
function jeCreate(){const mode=JE.mode,p=jeCust();
 if(mode==='ns'){const N=JE.ns,kol=cr7NsIsKol(N.type),lines=jeChosen().filter(([,l])=>l.qty>0).map(([sku,l])=>({sku,qty:l.qty}));
  if(!lines.length)return{ok:false,error:'jePickItem'};if(!N.address.trim()||!N.campaign.trim()||(kol?!N.name.trim():!JE.pid))return{ok:false,error:'jeNsNeed'};
  return cr7NsRequest({type:N.type,partner:JE.pid,name:N.name,phone:N.phone,address:N.address,campaign:N.campaign,prBox:N.prBox,lines})}
 if(!p)return{ok:false,error:'jePickCust'};if(mode==='tt'&&!jeTTCan()||mode==='proof'&&!jeProofCan()||!jeCustomers(mode).some(x=>x.id===p.id))return{ok:false,error:'denied'};
 const lines=[],meta=[];jeChosen().forEach(([sku,l])=>{const pr=jeLinePrice(sku,l,p);if(l.qty>0){lines.push({sku,qty:l.qty,price:pr,lineType:'sale'});meta.push({tier:mode==='tt'?(l.tier||jePT(p)):'',note:l.note})}if(l.tester>0){lines.push({sku,qty:l.tester,price:0,lineType:'tester'});meta.push({note:l.note})}});
 if(!lines.some(l=>l.lineType==='sale'))return{ok:false,error:'jePickItem'};
 if(lines.some(l=>!opsMaster(l.sku)||!Number.isSafeInteger(l.qty)||l.qty<=0||l.qty>1e5||!Number.isFinite(l.price)||l.price<0))return{ok:false,error:'cr7NewBad'};
 const P=JE.proof;if(mode==='proof'&&(!P.ref.trim()||!P.files.length))return{ok:false,error:'jeProofNeed'};
 const extra={dueDate:JE.due||undefined,salesOwner:p.sales||undefined,internalNote:JE.note.trim().slice(0,200)||undefined,priceTier:mode==='tt'?jePT(p):undefined};
 if(mode==='proof')Object.assign(extra,{externalId:P.ref.trim().slice(0,60),proof:{type:P.type,ref:P.ref.trim().slice(0,60),files:P.files.map(f=>({name:f.name,size:f.size,type:f.type})),by:cr7Uid(),at:Date.now()}});
 const o=cr7NewOrder(p.id,lines,extra);o.lines.forEach((l,i)=>{const m=meta[i]||{};if(m.tier)l.tier=m.tier;if(m.note)l.note=String(m.note).slice(0,120)});o.entryMode=mode;
 if(mode==='proof')orderEvent(o,'jeEvProof',t('jePf_'+P.type)+' · '+o.proof.ref+' · '+o.proof.files.map(f=>f.name).join(', '));
 if(mode==='tt'&&session.role==='salesRep'){o.handoff={to:'sa-tt',by:cr7Uid(),at:Date.now()};orderEvent(o,'cr7EvHandoff')}
 const disc=Math.max(0,...lines.filter(l=>l.lineType==='sale').map(l=>{const ref=jeRefPrice(l.sku,p);return ref>0?Math.round((ref-l.price)/ref*1000)/10:0}));
 if(disc>cr7Limits().directDiscMax){o.cr7Approval={pending:true,kind:'directPrice',disc,by:cr7Uid(),at:Date.now(),roles:typeof cr7ApprovalNeed==='function'?cr7ApprovalNeed('directPrice',disc):['director']};orderEvent(o,'cr7EvPriceReq','−'+disc+'%')}
 persist();return{ok:true,order:o}}
/* a price approval of any order kind sits in the review queue tab "price" (07d had Direct only) */
const jeRqIn=cr7RqIn;cr7RqIn=function(o,tab){if(tab==='price'&&o&&liveOrder(o)&&canAccessOrder(o)&&o.cr7Approval&&o.cr7Approval.pending&&o.cr7Approval.kind==='directPrice')return true;return jeRqIn(o,tab)};
function jeDone(r){if(!r.ok)return toast(t(r.error));const id=r.order.id,mode=JE.mode;jeFresh(mode);navigate(mode==='ns'&&jeFromView==='nonsale'&&workCanVisit('nonsale')?'nonsale':'orders');toast(tp('jeDone',{id})+(r.warn?' · ⚠ '+t(r.warn):''));if(typeof cr6OrderDrawer==='function')cr6OrderDrawer(id)}

/* ---------------------------------------------------------------- wiring: page · gate · title · "+ new order" · events (delegated) */
const jeVisit=workCanVisit;workCanVisit=function(v){if(v==='orderEntry')return jeModes().length>0;return jeVisit(v)};
const jePageFn=page;page=function(){if(view==='orderEntry'){if(!workCanVisit('orderEntry'))return`<section class="panel"><div class="empty">${t('workDenied')}</div></section>`;return jePage()}return jePageFn()};
if(typeof C5_FAMILY!=='undefined')C5_FAMILY.orderEntry='orders';
const jeBind=bind;bind=function(){jeBind();if(!session)return;
 if(view==='orderEntry'){const m=document.querySelector('.pagehead .heading .muted');if(m)m.textContent=t('jeSub')}
 if(view!=='orders'||!workCanVisit('orderEntry'))return;const nb=document.getElementById('newOrder');if(nb){nb.onclick=()=>{jeFresh(JE&&JE.mode);navigate('orderEntry')};return}
 if(document.querySelector('[data-cr7-new]')||document.querySelector('[data-je-go]'))return;   // accounts without "+ new order": one button into Order Entry
 const btn=`<button type="button" class="primary" data-je-go="1">＋ ${t('orderEntry')}</button>`,qk=document.getElementById('cr7Quick');if(qk){qk.insertAdjacentHTML('afterbegin',btn);return}
 const host=document.querySelector('.content > .pagehead')||document.querySelector('#page');if(host)host.insertAdjacentHTML(host.id==='page'?'afterbegin':'beforeend',`<div class="cr7-quick" id="cr7Quick">${btn}</div>`)};
/* "+ TT order" / "+ Direct order" (07d) open Order Entry on its way in (the 07d modal stays for direct calls) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cr7-new],[data-je-go]');if(!b||!session||!workCanVisit('orderEntry'))return;const k=b.dataset.cr7New,mode=k==='tt'?'tt':k==='direct'?'proof':'';
 if(mode&&!jeModes().includes(mode))return;e.preventDefault();e.stopImmediatePropagation();jeFresh(mode||(JE&&JE.mode));navigate('orderEntry')},true);
function jeRepaint(){const pg=document.getElementById('page');if(view!=='orderEntry'||!pg)return render();const y=window.scrollY,st=pg.querySelector('#jeItemBody')?.closest('.tablewrap')?.scrollTop||0;render();window.scrollTo(0,y);const tw=document.querySelector('#jeItemBody')?.closest('.tablewrap');if(tw)tw.scrollTop=st}
function jeRow(sku){const tr=document.querySelector(`[data-je-row="${CSS.escape(sku)}"]`),m=opsMaster(sku);if(tr&&m)tr.outerHTML=jeItemRow(m);const s=document.getElementById('jeSum');if(s)s.outerHTML=jeSumBar();const c=document.querySelector('[data-je-only]');if(c)c.textContent='✓ '+tp('jeChosenOnly',{n:jeChosen().length})}
document.addEventListener('click',e=>{if(view!=='orderEntry'||!JE)return;const el=e.target.closest&&e.target.closest('[data-je-mode],[data-je-cust],[data-je-po],[data-je-cat],[data-je-only],[data-je-inc],[data-je-dec],[data-je-tier],[data-je-create],[data-je-po-make],[data-je-po-split],[data-je-filerm],[data-je-old]');if(!el)return;const d=el.dataset;
 if(d.jeMode){jeFresh(d.jeMode);return jeRepaint()}
 if(d.jeCust!=null){if(JE.pid!==d.jeCust){JE.pid=d.jeCust;JE.lines=Object.fromEntries(Object.entries(JE.lines).map(([k,l])=>[k,Object.assign(l,{tier:''})]))}return jeRepaint()}
 if(d.jePo!=null){JE.po=d.jePo;return jeRepaint()}
 if(d.jeCat!=null){JE.cat=d.jeCat;JE.only=false;return jeRepaint()}
 if(d.jeOnly!=null){JE.only=!JE.only;return jeRepaint()}
 if(d.jeInc||d.jeDec){const[sku,f]=(d.jeInc||d.jeDec).split('|'),l=jeLine(sku);l[f]=Math.max(0,(+l[f]||0)+(d.jeInc?1:-1));return jeRow(sku)}
 if(d.jeTier){const[sku,k]=d.jeTier.split('|'),l=jeLine(sku);l.tier=k;if(k==='SP'&&l.price==null)l.price=jeRefPrice(sku,jeCust()||{});return jeRow(sku)}
 if(d.jeFilerm!=null){const f=JE.proof.files.splice(+d.jeFilerm,1)[0];if(f&&f.url)URL.revokeObjectURL(f.url);return jeRepaint()}
 if(d.jeOld!=null)return orderForm();
 if(d.jeCreate!=null)return jeDone(jeCreate());
 if(d.jePoMake){const g=k=>(document.querySelector(`[data-je-pof="${k}"]`)||{}).value;const r=cr7PoApprove(d.jePoMake,{poRef:g('poRef'),due:g('due'),mode:g('mode')});return jeDone(r)}
 if(d.jePoSplit)return jeDone(cr7PoSplit(d.jePoSplit))});
document.addEventListener('keydown',e=>{if(view!=='orderEntry'||e.key!=='Enter')return;const tr=e.target.closest&&e.target.closest('tr[data-je-cust],tr[data-je-po]');if(tr){e.preventDefault();tr.click()}});
document.addEventListener('input',e=>{if(view!=='orderEntry'||!JE)return;const el=e.target,d=el.dataset||{};
 if(d.jeCq!=null){JE.cq=el.value;const b=document.getElementById('jeCustBody');if(b)b.innerHTML=jeCustRows(JE.mode);return}
 if(d.jeQ!=null){JE.q=el.value;const b=document.getElementById('jeItemBody');if(b)b.innerHTML=jeSkus().map(jeItemRow).join('')||`<tr><td colspan="8" class="empty">${t('noResults')}</td></tr>`;return}
 if(d.jeNote){jeLine(d.jeNote).note=el.value;return}
 if(d.jeOnote!=null){JE.note=el.value;return}
 if(d.jePf){JE.proof[d.jePf]=el.value;return}
 if(d.jeNs&&el.type!=='checkbox'&&d.jeNs!=='type'){JE.ns[d.jeNs]=el.value;return}});
document.addEventListener('change',e=>{if(view!=='orderEntry'||!JE)return;const el=e.target,d=el.dataset||{};
 if(d.jeNum){const[sku,f]=d.jeNum.split('|'),v=Math.max(0,Math.floor(+el.value||0));jeLine(sku)[f]=Math.min(v,1e5);return jeRow(sku)}
 if(d.jePrice){const l=jeLine(d.jePrice);l.price=Math.max(0,+el.value||0);if(JE.mode==='tt')l.tier='SP';return jeRow(d.jePrice)}
 if(d.jeDue!=null){JE.due=el.value;return}
 if(d.jeNs==='type'){JE.ns.type=el.value;JE.pid='';return jeRepaint()}
 if(d.jeNs==='prBox'){JE.ns.prBox=el.checked;return}
 if(d.jeFile!=null){[...(el.files||[])].slice(0,5).forEach(f=>JE.proof.files.push({name:String(f.name).slice(0,120),size:f.size,type:f.type,url:/^image\//.test(f.type)?URL.createObjectURL(f):''}));return jeRepaint()}});

/* ---------------------------------------------------------------- v1.9.2 · Back · link to PO Ticket · the non-sale page asks through the same Create Order page
   Back returns to the page the user came from (orders · non-sale · home …). "Create an order from PO Ticket" opens the PO Ticket page (MT orders start
   from the customer's PO e-mail there). The non-sale page's "+ Tester for a store" / "+ KOL / Affiliate" open Create Order on "ส่งของไม่คิดเงิน" with
   the type picked (same customer · product · quota checks as the button on the orders page) instead of the old one-SKU form. */
Object.assign(dict.th,{jeBackTo:'ย้อนกลับ',jePoLink:'สร้าง Order จาก PO Ticket',jePoLinkSub:'PO ของห้าง (MT) เข้าทางอีเมล · เปิดหน้า PO Ticket'});
Object.assign(dict.en,{jeBackTo:'Back to',jePoLink:'Create an order from PO Ticket',jePoLinkSub:'MT POs arrive by e-mail · open the PO Ticket page'});
let jeFromView='orders';
function jeBackLabel(){return t(jeFromView||'orders')}
const jeNavFrom=navigate;navigate=function(v,...rest){const was=view;const r=jeNavFrom(v,...rest);if(v==='orderEntry'&&was&&was!=='orderEntry'&&r!==false&&view==='orderEntry')jeFromView=was;return r};
const cr7NsModalOld=cr7NsModal;
cr7NsModal=function(kind){const types=kind==='kol'?['kol','affiliate'].filter(cr7NsCanRequest):['testerMT','testerTT'].filter(cr7NsCanRequest);if(!types.length)return toast(t('denied'));
 if(!workCanVisit('orderEntry')||!jeModes().includes('ns'))return cr7NsModalOld(kind);
 jeFresh('ns');JE.ns.type=types[0];if(navigate('orderEntry')!==false)render()};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-je-back],[data-je-poticket]');if(!b||!session)return;e.preventDefault();
 if(b.dataset.jeBack){const to=jeFromView&&jeFromView!=='orderEntry'&&workCanVisit(jeFromView)?jeFromView:'orders';if(navigate(to)!==false)render();return}
 if(navigate('poTicket')!==false)render()});
