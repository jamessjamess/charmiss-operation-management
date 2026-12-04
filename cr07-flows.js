/* CR-07d · MT · TT · Direct — PO Ticket · account review before IV · Sales MT reviews consignment SO · tester lines in the sale document
   loaded after cr07-quota.js · pages poTicket + reviewQueue (reached from the orders page, home and drawer · menu entries in 07k) */
Object.assign(dict.th,{
 poTicket:'PO Ticket',reviewQueue:'คิวตรวจ / อนุมัติ',cr7PoSub:'PO จากระบบ PO Ticket เดิม (จำลอง) · Approve PO แล้วเกิดออเดอร์ MT ผูก PO Ref + SLA Ref',cr7RqSub:'ตรวจก่อนออกเอกสาร · เลือกหลายรายการแล้วอนุมัติได้ · ไม่ผ่านต้องใส่เหตุผล',
 cr7PoTk:'Ticket',cr7PoRef:'PO Ref',cr7PoDue:'กำหนดส่ง',cr7PoFiles:'ไฟล์แนบ',cr7PoSla:'SLA Ref',cr7PoMode:'โหมดขาย',cr7ModeOut:'ขายขาด',cr7ModeCon:'ฝากขาย',cr7PoOpen:'ค้างส่งตาม PO',cr7PoLines:'รายการใน PO',
 cr7PoSt_new:'ใหม่',cr7PoSt_approved:'Approved',cr7PoSt_ignored:'Ignored',cr7PoSt_closed:'ปิด',cr7PoApprove:'Approve PO',cr7PoIgnore:'ไม่ใช่ PO',cr7PoSplit:'Draft ส่วนค้าง',cr7PoOrder:'ดูออเดอร์',cr7PoWhy:'เหตุผล',
 cr7PoNote:'ไฟล์ที่ไม่ใช่ PO → Ignored · 1 PO แยกได้หลาย Draft (ค้างส่ง = PO − ที่ออกเอกสารแล้ว)',cr7PoEvent:'Approve PO',cr7PoIgnoreEv:'Ignore PO Ticket',cr7PoBad:'ข้อมูล PO ไม่ครบ (PO Ref · กำหนดส่ง · โหมด · ไฟล์ PO)',cr7PoNoOpen:'ไม่มียอดค้างส่ง',cr7PoPending:'มีออเดอร์ของ PO นี้ที่ยังไม่ออกเอกสาร',
 cr7Rq_acct:'บัญชีตรวจก่อนออก IV',cr7Rq_consign:'ตรวจ SO ฝากขาย',cr7Rq_price:'อนุมัติราคา Direct',cr7RqAge:'อายุในคิว',cr7RqAmount:'ยอด',cr7RqSel:'เลือก',cr7RqApproveSel:'อนุมัติที่เลือก',cr7RqOk:'ผ่าน',cr7RqNo:'ไม่ผ่าน',cr7RqReason:'เหตุผลที่ไม่ผ่าน (บังคับ)',cr7RqNone:'ไม่มีงานในคิวนี้',cr7RqDone:'อนุมัติแล้ว {n} รายการ',
 cr7RqStock:'สต็อกที่คู่ค้า',cr7RqWos:'WOS หลังส่ง',cr7RqCheck_acct:'ตรวจ: ราคา / ส่วนลด · ข้อมูลภาษี · PO Ref → ผ่าน = ล็อก Quota + สั่ง TRCLOUD ออก IV',cr7RqCheck_consign:'ตรวจ: จำนวน · สต็อกที่คู่ค้า · WOS หลังส่ง (ข้อมูลฝากขายของ Supply อ่านอย่างเดียว · เกินเพดานสีส้ม) → ผ่าน = ล็อก Quota + SO ฝากขาย',cr7RqCheck_price:'ราคาต่ำกว่า Price List → Sales Director อนุมัติก่อนสร้าง Draft',
 cr7AcctBtn:'ตรวจและออก IV',cr7ConsignBtn:'ตรวจและออก SO ฝากขาย',cr7WaitAcct:'รอบัญชีตรวจ',cr7WaitConsign:'รอ Sales MT ตรวจ',cr7ReReview:'ส่งตรวจใหม่',cr7EditDraft:'แก้ Draft',cr7WaitAdminFix:'รอ Admin แก้ตามที่ตีกลับ',cr7WaitPrice:'รออนุมัติราคา',cr7PriceNo:'ราคาไม่อนุมัติ',
 cr7EvReturned:'ตีกลับ',cr7EvReReview:'ส่งตรวจใหม่',cr7EvPriceReq:'ขออนุมัติราคา Direct',cr7EvPriceOk:'อนุมัติราคา Direct',cr7EvPriceNo:'ไม่อนุมัติราคา Direct',cr7EvHandoff:'Sales TT ส่งให้ Admin TT',cr7EvCreated:'สร้างออเดอร์',cr7PriceAudit:'อนุมัติราคา Direct',cr7ReturnedWhy:'เหตุผลที่ตีกลับ',
 cr7NewTT:'ออเดอร์ TT',cr7NewDirect:'ออเดอร์ Direct',cr7NewTitle_tt:'ออเดอร์ TT ใหม่',cr7NewTitle_direct:'ออเดอร์ Direct ใหม่ (จาก PO ลูกค้า)',cr7Customer:'ลูกค้า',cr7ListPrice:'Price List',cr7FreeQ:'Quota ว่าง',cr7SendAdminTT:'ส่งให้ Admin TT',cr7SaveDirect:'บันทึกออเดอร์',cr7AddLine:'＋ บรรทัด',cr7BelowList:'มีราคาต่ำกว่า Price List → ส่ง Sales Director อนุมัติก่อนสร้าง Draft',cr7CustPo:'PO Ref ลูกค้า',
 cr7SoRetired:'คำขอ SO ใหม่ปิดแล้ว — ใช้ Draft / Submit แทน (รายการเดิมยังทำต่อได้)',cr7WaitPriceErr:'ราคายังไม่อนุมัติ — สร้าง Draft ไม่ได้',cr7NotReturned:'ออเดอร์นี้ไม่ได้ถูกตีกลับ',cr7NewBad:'ข้อมูลออเดอร์ไม่ครบ',cr7Handoff:'ส่งให้ Admin TT แล้ว',cr7QuickPo:'PO Ticket',cr7QuickRq:'คิวตรวจ / อนุมัติ',cr7HmRq:'งานในคิวตรวจ',cr7HmPo:'PO Ticket ใหม่',cr7ReasonOk:'ยืนยัน'});
Object.assign(dict.en,{
 poTicket:'PO Ticket',reviewQueue:'Review / approval queue',cr7PoSub:'POs from the existing PO Ticket system (mock) · Approve PO creates an MT order linked to the PO Ref + SLA Ref',cr7RqSub:'Check before a document is issued · select several and approve · a rejection needs a reason',
 cr7PoTk:'Ticket',cr7PoRef:'PO Ref',cr7PoDue:'Due',cr7PoFiles:'Attachments',cr7PoSla:'SLA Ref',cr7PoMode:'Sale mode',cr7ModeOut:'Outright',cr7ModeCon:'Consignment',cr7PoOpen:'Open on PO',cr7PoLines:'PO lines',
 cr7PoSt_new:'New',cr7PoSt_approved:'Approved',cr7PoSt_ignored:'Ignored',cr7PoSt_closed:'Closed',cr7PoApprove:'Approve PO',cr7PoIgnore:'Not a PO',cr7PoSplit:'Draft the open part',cr7PoOrder:'Open order',cr7PoWhy:'Reason',
 cr7PoNote:'A file that is not a PO → Ignored · one PO can be split into several drafts (open = PO − already issued)',cr7PoEvent:'PO approved',cr7PoIgnoreEv:'PO Ticket ignored',cr7PoBad:'PO data incomplete (PO Ref · due · mode · PO file)',cr7PoNoOpen:'Nothing open on this PO',cr7PoPending:'An order of this PO has no document yet',
 cr7Rq_acct:'Account check before IV',cr7Rq_consign:'Consignment SO review',cr7Rq_price:'Direct price approval',cr7RqAge:'Age in queue',cr7RqAmount:'Amount',cr7RqSel:'Select',cr7RqApproveSel:'Approve selected',cr7RqOk:'Pass',cr7RqNo:'Reject',cr7RqReason:'Reason for rejecting (required)',cr7RqNone:'Nothing in this queue',cr7RqDone:'{n} approved',
 cr7RqStock:'Stock at partner',cr7RqWos:'WOS after delivery',cr7RqCheck_acct:'Check: price / discount · tax data · PO Ref → pass = quota locked + TRCLOUD issues the IV',cr7RqCheck_consign:'Check: quantity · stock at partner · WOS after delivery (Supply consignment data, read-only · over the ceiling in orange) → pass = quota locked + consignment SO',cr7RqCheck_price:'Price below the price list → Sales Director approves before a draft',
 cr7AcctBtn:'Check & issue IV',cr7ConsignBtn:'Check & issue consignment SO',cr7WaitAcct:'Waiting for Account',cr7WaitConsign:'Waiting for Sales MT',cr7ReReview:'Send for review again',cr7EditDraft:'Edit draft',cr7WaitAdminFix:'Waiting for Admin to fix',cr7WaitPrice:'Waiting for price approval',cr7PriceNo:'Price not approved',
 cr7EvReturned:'Returned',cr7EvReReview:'Sent for review again',cr7EvPriceReq:'Direct price approval requested',cr7EvPriceOk:'Direct price approved',cr7EvPriceNo:'Direct price rejected',cr7EvHandoff:'Sales TT handed over to Admin TT',cr7EvCreated:'Order created',cr7PriceAudit:'Direct price decision',cr7ReturnedWhy:'Returned because',
 cr7NewTT:'TT order',cr7NewDirect:'Direct order',cr7NewTitle_tt:'New TT order',cr7NewTitle_direct:'New Direct order (customer PO)',cr7Customer:'Customer',cr7ListPrice:'Price list',cr7FreeQ:'Free quota',cr7SendAdminTT:'Send to Admin TT',cr7SaveDirect:'Save order',cr7AddLine:'＋ Line',cr7BelowList:'A price is below the price list → Sales Director approves before a draft',cr7CustPo:'Customer PO Ref',
 cr7SoRetired:'New SO requests are closed — use Draft / Submit (old requests continue)',cr7WaitPriceErr:'Price not approved yet — no draft',cr7NotReturned:'This order was not returned',cr7NewBad:'Order data incomplete',cr7Handoff:'Handed over to Admin TT',cr7QuickPo:'PO Ticket',cr7QuickRq:'Review queue',cr7HmRq:'Review queue',cr7HmPo:'New PO Tickets',cr7ReasonOk:'Confirm'});

/* ---------------------------------------------------------------- helpers */
function cr7MtModes(p){return p&&Array.isArray(p.mtModes)&&p.mtModes.length?p.mtModes:['outright','consign']}
function cr7ListPrice(sku){return+((typeof opsMaster==='function'&&opsMaster(sku))||{}).price||0}
function cr7Day(d){if(!d)return'—';const x=new Date(d+'T00:00:00+07:00');return isNaN(x)?esc(d):x.toLocaleDateString(lang==='th'?'th-TH':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Bangkok'})}
function cr7Amount(o){return getOrderLines(o).reduce((s,l)=>s+(+l.qty||0)*(+l.price||0),0)}
function cr7Uid(){return(session&&(session.userId||session.role))||''}
function cr7NewOrder(pid,lines,extra){const p=partner(pid),now=Date.now();db.cr7OrderSeq=(db.cr7OrderSeq||0)+1;
 const ls=lines.map(l=>Object.assign({sku:l.sku,qty:+l.qty,price:+l.price},l.lineType==='tester'?{lineType:'tester'}:{}));
 const o={id:window.trNo?trNo('OR',now):'OR-'+dateKey(now).replaceAll('-','').slice(2)+'-N'+String(db.cr7OrderSeq).padStart(3,'0'),customer:(p&&p.name)||pid,phone:'',address:(p&&p.address)||'',billingAddress:(p&&p.address)||'',partner:pid,channel:'originManual',payment:'transfer',pay:'unpaid',
  lines:ls,sku:ls[0].sku,qty:ls.reduce((s,l)=>s+l.qty,0),price:ls[0].price,vat:7,confirmed:false,status:'orderPending',ship:'toShip',tracking:'',salesOwner:(p&&p.sales)||'',externalId:'',tags:[(p&&p.type)||''],internalNote:'',events:[],packed:{},time:now,cr7By:cr7Uid()};
 Object.keys(extra||{}).forEach(k=>{if(extra[k]!==undefined)o[k]=extra[k]});o.kind=cr7Kind(o);db.orders.unshift(o);orderEvent(o,'cr7EvCreated',(p&&p.name)||pid);return o}

/* ---------------------------------------------------------------- D1 · PO Ticket (mock of the existing system · Appendix B-1) */
function cr7PoSeed(){const mts=db.partners.filter(p=>p.type==='MT'),now=Date.now(),due=d=>dateKey(now+d*864e5),T=[];
 const skus=p=>[...new Set(db.allocations.filter(a=>a.partner===p.id&&a.status==='approved').map(a=>a.sku))].slice(0,2);
 const add=(i,p,files,lines)=>T.push({id:'TK-'+String(i).padStart(4,'0'),partner:p.id,poRef:'PO-'+p.id+'-'+(2600+i),due:due(5+i),files,slaRef:'SLA-'+(70100+i),status:'new',lines,time:now-i*3600e3});
 const fit=(p,sku,q)=>{const f=cr7QuotaState(p.id,sku).free;return Math.max(6,Math.min(q,Math.floor(f*0.6/6)*6))};   // a sample PO within the partner's free quota
 mts.slice(0,4).forEach((p,i)=>{const s=skus(p);if(s.length)add(i+1,p,[{name:'PO-'+p.id+'-'+(2601+i)+'.pdf',kind:'po'}],s.map((sku,k)=>({sku,qty:fit(p,sku,k?24:48),price:cr7ListPrice(sku)})))});
 if(mts[4])add(5,mts[4],[{name:'delivery-note-scan.jpg',kind:'other'}],[]);
 if(mts[5]){const s=skus(mts[5]);if(s.length)add(6,mts[5],[{name:'PO-'+mts[5].id+'-2606.pdf',kind:'po'},{name:'PO-'+mts[5].id+'-2606-p2.pdf',kind:'po'}],s.map(sku=>({sku,qty:fit(mts[5],sku,36),price:cr7ListPrice(sku)})))}
 db.cr7PoTickets=T}
/* seeded from the approved quota of the data set · made again when the Integrated demo is rebuilt while no ticket has been processed yet */
function cr7PoTickets(){if(!db)return[];const key=String((db.feedBase&&db.feedBase.builtAt)||'base');if(!Array.isArray(db.cr7PoTickets)||(db.cr7PoSeedKey!==key&&db.cr7PoTickets.every(k=>k.status==='new'))){cr7PoSeed();db.cr7PoSeedKey=key}return db.cr7PoTickets}
function cr7PoCan(){return!!session&&typeof fuCan==='function'&&fuCan('po.approve')}
function cr7PoOrders(k){return db.orders.filter(o=>o.poTicket===k.id)}
/* open on PO = PO − what was issued (sale lines of the documents of its live orders) */
function cr7PoOpen(k){const out={};k.lines.forEach(l=>out[l.sku]=(out[l.sku]||0)+l.qty);cr7PoOrders(k).forEach(o=>{const d=orderDoc(o);if(!d||o.status==='cancelled')return;(d.lines||[]).forEach(l=>{if(l.lineType!=='tester')out[l.sku]=(out[l.sku]||0)-l.qty})});return out}
function cr7PoOpenQty(k){return Object.values(cr7PoOpen(k)).reduce((s,q)=>s+Math.max(0,q),0)}
function cr7PoStatus(k){return k.status==='approved'&&cr7PoOpenQty(k)===0&&cr7PoOrders(k).some(o=>orderDoc(o))?'closed':k.status}
function cr7PoApprove(id,v){const k=cr7PoTickets().find(x=>x.id===id),p=k&&partner(k.partner);if(!k)return{ok:false,error:'required'};if(!cr7PoCan()||!visiblePartner(p))return{ok:false,error:'denied'};
 if(k.status==='approved')return{ok:true,already:true,order:db.orders.find(o=>o.id===k.orderId)};if(k.status!=='new')return{ok:false,error:'stockAlreadyProcessed'};
 v=v||{};const poRef=String(v.poRef!=null?v.poRef:k.poRef).trim(),due=String(v.due!=null?v.due:k.due).trim(),mode=v.mode||cr7MtModes(p)[0];
 if(!poRef||!/^\d{4}-\d\d-\d\d$/.test(due)||!cr7MtModes(p).includes(mode)||!k.lines.length||!k.files.some(f=>f.kind==='po'))return{ok:false,error:'cr7PoBad'};
 const o=cr7NewOrder(k.partner,k.lines,{externalId:poRef,slaRef:k.slaRef,poTicket:k.id,dueDate:due,mtMode:mode==='consign'?'consign':undefined});
 Object.assign(k,{status:'approved',poRef,due,mode,orderId:o.id,approvedBy:cr7Uid(),approvedAt:Date.now()});opsAudit('cr7PoEvent',k.id,[k.partner],{status:'new'},{status:'approved',order:o.id,mode});persist();return{ok:true,order:o}}
function cr7PoIgnore(id,reason){const k=cr7PoTickets().find(x=>x.id===id);if(!k)return{ok:false,error:'required'};if(!cr7PoCan()||!visiblePartner(partner(k.partner)))return{ok:false,error:'denied'};if(k.status!=='new')return{ok:false,error:'stockAlreadyProcessed'};
 reason=String(reason||'').trim();if(!reason)return{ok:false,error:'cr7NoReason'};Object.assign(k,{status:'ignored',reason:reason.slice(0,200),ignoredBy:cr7Uid(),ignoredAt:Date.now()});opsAudit('cr7PoIgnoreEv',k.id,[k.partner],{status:'new'},{status:'ignored',reason});persist();return{ok:true}}
/* D2 · a new order (draft) from the open part of the PO */
function cr7PoSplit(id){const k=cr7PoTickets().find(x=>x.id===id);if(!k||k.status!=='approved')return{ok:false,error:'required'};const first=db.orders.find(o=>o.id===k.orderId);if(!(cr7PoCan()||(first&&cr7CanDraft(first))))return{ok:false,error:'denied'};
 if(cr7PoOrders(k).some(o=>liveOrder(o)&&!orderDoc(o)))return{ok:false,error:'cr7PoPending'};const open=cr7PoOpen(k),lines=Object.entries(open).filter(([,q])=>q>0).map(([sku,qty])=>({sku,qty,price:(k.lines.find(l=>l.sku===sku)||{}).price||cr7ListPrice(sku)}));
 if(!lines.length)return{ok:false,error:'cr7PoNoOpen'};const o=cr7NewOrder(k.partner,lines,{externalId:k.poRef,slaRef:k.slaRef,poTicket:k.id,dueDate:k.due,mtMode:k.mode==='consign'?'consign':undefined});persist();return{ok:true,order:o}}
function cr7PoPage(){const T=cr7PoTickets().filter(k=>visiblePartner(partner(k.partner))),can=cr7PoCan();
 return `<section class="panel" data-cr7-po><div class="panelhead"><h2>${t('poTicket')}</h2><span class="pill">${T.length}</span></div><div class="panelbody"><p class="small">${t('cr7PoNote')}</p></div>${opsTable([t('cr7PoTk'),t('partner'),t('cr7PoRef'),t('cr7PoDue'),t('cr7PoFiles'),t('cr7PoSla'),t('status'),t('cr7PoOpen'),t('actions')],T.slice().reverse().map(k=>{const st=cr7PoStatus(k),open=['approved','closed'].includes(st)?cr7PoOpenQty(k):null,pend=cr7PoOrders(k).some(o=>liveOrder(o)&&!orderDoc(o));
  const act=st==='new'&&can?`<button type="button" class="primary" data-cr7-po-ok="${k.id}">${t('cr7PoApprove')}</button> <button type="button" data-cr7-po-ign="${k.id}">${t('cr7PoIgnore')}</button>`:k.orderId?`<button type="button" data-cr7-po-order="${esc(k.orderId)}">${t('cr7PoOrder')}</button>${open>0&&!pend&&can?` <button type="button" data-cr7-po-split="${k.id}">${t('cr7PoSplit')}</button>`:''}`:(k.reason?`<small>${esc(k.reason)}</small>`:'—');
  return `<tr data-cr7-tk="${k.id}" data-st="${st}"><td>${k.id}</td><td>${esc((partner(k.partner)||{}).name||k.partner)}</td><td>${esc(k.poRef)}</td><td>${cr7Day(k.due)}</td><td>${k.files.map(f=>`<small class="cr7-file" data-kind="${f.kind}">${f.kind==='po'?'📄':'⚠'} ${esc(f.name)}</small>`).join('<br>')}</td><td>${esc(k.slaRef)}</td><td><span class="pill ${st==='new'?'warn':st==='ignored'?'':'good'}">${t('cr7PoSt_'+st)}</span>${k.mode?` <small>${t(k.mode==='consign'?'cr7ModeCon':'cr7ModeOut')}</small>`:''}</td><td data-cr7-open>${open==null?'—':n(open)}</td><td>${act}</td></tr>`}))}</section>`}
function cr7PoApproveModal(id){const k=cr7PoTickets().find(x=>x.id===id);if(!k)return;const p=partner(k.partner),modes=cr7MtModes(p);
 showModal(`<form class="dialogbody" id="cr7PoForm"><div class="between"><div><div class="eyebrow">${esc(k.id)} · ${esc(p?p.name:k.partner)}</div><h2>${t('cr7PoApprove')}</h2></div><button type="button" data-close>×</button></div>
  <div class="formgrid"><label>${t('cr7PoRef')}<input name="poRef" required maxlength="60" value="${esc(k.poRef)}"></label><label>${t('cr7PoDue')}<input name="due" type="date" required value="${esc(k.due)}"></label>
  <label>${t('cr7PoMode')}<select name="mode">${modes.map(m=>`<option value="${m}">${t(m==='consign'?'cr7ModeCon':'cr7ModeOut')}</option>`).join('')}</select></label></div>
  <h3>${t('cr7PoLines')}</h3>${opsTable(['SKU',t('cr7QQty'),t('cr7ListPrice')],k.lines.map(l=>`<tr><td>${esc(l.sku)}</td><td>${n(l.qty)}</td><td>${n(l.price)}</td></tr>`))}
  <div class="tools"><button type="submit" class="primary">${t('cr7PoApprove')}</button></div></form>`);
 const f=document.getElementById('cr7PoForm');f.onsubmit=e=>{e.preventDefault();const r=cr7PoApprove(id,{poRef:f.poRef.value,due:f.due.value,mode:f.mode.value});if(!r.ok)return toast(t(r.error));closeCr7Modal();render();toast(t('success'));if(typeof cr6OrderDrawer==='function')cr6OrderDrawer(r.order.id)}}
function closeCr7Modal(){const d=document.getElementById('modal');if(d&&d.open){d.dataset.c5Dirty='';d.close()}}
function cr7ReasonModal(title,cb){showModal(`<form class="dialogbody" id="cr7ReasonForm"><div class="between"><h2>${esc(title)}</h2><button type="button" data-close>×</button></div><label>${t('cr7RqReason')}<textarea name="why" required maxlength="300"></textarea></label><div class="tools"><button type="submit" class="primary">${t('cr7ReasonOk')}</button></div></form>`);
 const f=document.getElementById('cr7ReasonForm');f.onsubmit=e=>{e.preventDefault();const r=cb(f.why.value);if(!r.ok)return toast(t(r.error));closeCr7Modal();render();toast(t('success'))}}

/* ---------------------------------------------------------------- D3 / D4 · TT order by Sales TT · Direct order by Admin Direct (+ price approval) */
/* the 2 test Direct customers (not in Supply · anchors untouched) + a test Direct quota (Direct cuts quota at the IV like MT / TT · 6 SKUs × 300 · this month) */
function cr7DirectSeed(){let made=0;const add=(id,name,area)=>{if(!db.partners.some(p=>p.id===id)){db.partners.push({id,name,type:'DIRECT',group:'Direct',channel:'Direct',area,sales:'Direct',shelf:180});made++}};add('direct-export','Export Co. (ทดสอบ)','Export');add('direct-tofu','Tofu (ทดสอบ)','Bangkok');
 if(!made)return;const month=typeof FEED_MONTH!=='undefined'?FEED_MONTH:undefined,skus=(db.productMaster||[]).filter(m=>m.active!==false&&cr7ListPrice(m.sku)>0).map(m=>m.sku).sort((a,b)=>((wmsRow(b)||{}).usable||0)-((wmsRow(a)||{}).usable||0)).slice(0,6);
 ['direct-export','direct-tofu'].forEach(pid=>skus.forEach(sku=>{const id='AL-D-'+pid.slice(7)+'-'+sku;if(!db.allocations.some(a=>a.id===id))db.allocations.push({id,sku,partner:pid,qty:300,status:'approved',erp:'synced',note:'Quota Direct (ทดสอบ)',time:Date.now(),month})}));persist()}
function cr7CanCreate(kind){if(!session||typeof fuCan!=='function'||!fuCan('order.create'))return false;
 if(kind==='tt')return(session.role==='salesRep'&&typeof cr7Rep==='function'&&(cr7Rep()||{}).group==='TT')||(session.role==='salesAdmin'&&orgSessionGroup()==='TT');
 if(kind==='direct')return session.role==='salesAdmin'&&orgSessionGroup()==='Direct';return false}
function cr7CreatePartners(kind){if(kind==='direct'){cr7DirectSeed();return db.partners.filter(p=>p.group==='Direct'&&visiblePartner(p))}return db.partners.filter(p=>p.type==='TT'&&visiblePartner(p))}
function cr7CreateOrder(kind,pid,lines,extra){if(!cr7CanCreate(kind))return{ok:false,error:'denied'};const p=cr7CreatePartners(kind).find(x=>x.id===pid);if(!p)return{ok:false,error:'denied'};extra=extra||{};
 const ls=(lines||[]).filter(l=>l&&l.sku).map(l=>({sku:l.sku,qty:+l.qty,price:kind==='tt'?cr7ListPrice(l.sku):+l.price,lineType:l.lineType==='tester'?'tester':'sale'})).map(l=>l.lineType==='tester'?Object.assign(l,{price:0}):l);
 if(!ls.length||ls.some(l=>!(typeof opsMaster!=='function'||opsMaster(l.sku))||!Number.isSafeInteger(l.qty)||l.qty<=0||!Number.isFinite(l.price)||l.price<0)||!ls.some(l=>l.lineType==='sale'))return{ok:false,error:'cr7NewBad'};
 if(kind==='direct'&&!String(extra.poRef||'').trim())return{ok:false,error:'cr7NewBad'};
 const o=cr7NewOrder(pid,ls,{externalId:kind==='direct'?String(extra.poRef).trim().slice(0,60):'',dueDate:extra.due||undefined,salesOwner:kind==='tt'?(p.sales||''):undefined});
 if(kind==='tt'&&session.role==='salesRep'){o.handoff={to:'sa-tt',by:cr7Uid(),at:Date.now()};orderEvent(o,'cr7EvHandoff')}
 if(kind==='direct'){const disc=Math.max(0,...ls.filter(l=>l.lineType==='sale').map(l=>{const lp=cr7ListPrice(l.sku);return lp>0?Math.round((lp-l.price)/lp*1000)/10:0}));
  if(disc>(typeof cr7Limits==='function'?cr7Limits().directDiscMax:0)){o.cr7Approval={pending:true,kind:'directPrice',disc,by:cr7Uid(),at:Date.now(),roles:typeof cr7ApprovalNeed==='function'?cr7ApprovalNeed('directPrice',disc):['director']};orderEvent(o,'cr7EvPriceReq','−'+disc+'%')}}
 persist();return{ok:true,order:o}}
function cr7DirectPriceDecide(o,ok,reason){if(!o||!o.cr7Approval||!o.cr7Approval.pending)return{ok:false,error:'required'};if(typeof fuCan!=='function'||!fuCan('direct.price'))return{ok:false,error:'denied'};if(o.cr7Approval.by===cr7Uid())return{ok:false,error:'denied'};
 reason=String(reason||'').trim();if(!ok&&!reason)return{ok:false,error:'cr7NoReason'};const before={pending:true,disc:o.cr7Approval.disc};
 Object.assign(o.cr7Approval,{pending:false,approved:!!ok,rejected:!ok,reason:reason.slice(0,300),decidedBy:cr7Uid(),decidedAt:Date.now()});orderEvent(o,ok?'cr7EvPriceOk':'cr7EvPriceNo',reason);opsAudit('cr7PriceAudit',o.id,[o.partner],before,{approved:!!ok,reason});persist();return{ok:true}}
let cr7NewEd=null;
function cr7NewOrderModal(kind){if(!cr7CanCreate(kind))return toast(t('denied'));const ps=cr7CreatePartners(kind);if(!ps.length)return toast(t('noResults'));const sk=(db.productMaster||[]).filter(m=>m.active!==false).map(m=>m.sku);
 cr7NewEd={kind,pid:ps[0].id,lines:[{sku:sk[0],qty:1,price:cr7ListPrice(sk[0]),lineType:'sale'}],poRef:'',due:''};cr7NewPaint()}
function cr7NewRead(){const f=document.getElementById('cr7NewForm');if(!f||!cr7NewEd)return;cr7NewEd.pid=f.querySelector('[name=pid]').value;cr7NewEd.poRef=(f.querySelector('[name=poRef]')||{}).value||'';cr7NewEd.due=(f.querySelector('[name=due]')||{}).value||'';
 cr7NewEd.lines=[...f.querySelectorAll('[data-cr7-nl]')].map(r=>({sku:r.querySelector('[data-f=sku]').value,qty:+r.querySelector('[data-f=qty]').value,price:+(r.querySelector('[data-f=price]')||{}).value||cr7ListPrice(r.querySelector('[data-f=sku]').value),lineType:r.querySelector('[data-f=lt]').value}))}
function cr7NewPaint(){const E=cr7NewEd,kind=E.kind,ps=cr7CreatePartners(kind),sk=(db.productMaster||[]).filter(m=>m.active!==false).map(m=>m.sku),tt=kind==='tt';
 const below=!tt&&E.lines.some(l=>l.lineType==='sale'&&l.price<cr7ListPrice(l.sku));
 showModal(`<form class="dialogbody cr7-draft" id="cr7NewForm"><div class="between"><div><div class="eyebrow">${t('cr7K_'+(tt?'tt':'direct'))}</div><h2>${t('cr7NewTitle_'+kind)}</h2></div><button type="button" data-close>×</button></div>
  <div class="formgrid"><label>${t('cr7Customer')}<select name="pid">${ps.map(p=>`<option value="${p.id}" ${p.id===E.pid?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>${tt?'':`<label>${t('cr7CustPo')}<input name="poRef" required maxlength="60" value="${esc(E.poRef)}"></label><label>${t('cr7PoDue')}<input name="due" type="date" value="${esc(E.due)}"></label>`}</div>
  <div class="tablewrap"><table><thead><tr><th>SKU</th><th>${t('cr7QQty')}</th><th>${tt?t('cr7ListPrice'):t('price')}</th><th>${t('cr7FreeQ')}</th><th></th></tr></thead><tbody>${E.lines.map((l,i)=>`<tr data-cr7-nl="${i}"><td><select data-f="sku">${sk.map(s=>`<option ${s===l.sku?'selected':''}>${s}</option>`).join('')}</select><input type="hidden" data-f="lt" value="${l.lineType}">${l.lineType==='tester'?'<small>Tester</small>':''}</td><td><input type="number" min="1" data-f="qty" value="${l.qty}"></td><td>${tt||l.lineType==='tester'?n(tt&&l.lineType!=='tester'?cr7ListPrice(l.sku):0):`<input type="number" min="0" step="0.01" data-f="price" value="${l.price}"><small>${t('cr7ListPrice')} ${n(cr7ListPrice(l.sku))}</small>`}</td><td data-cr7-free>${l.lineType==='tester'?'—':n(cr7QuotaState(E.pid,l.sku).free)}</td><td>${i?`<button type="button" data-cr7-nrm="${i}">×</button>`:''}</td></tr>`).join('')}</tbody></table></div>
  <div class="tools"><button type="button" data-cr7-nadd="sale">${t('cr7AddLine')}</button><button type="button" data-cr7-nadd="tester">＋ Tester</button></div>${below?`<p class="pill warn" data-cr7-below>${t('cr7BelowList')}</p>`:''}
  <div class="tools"><button type="submit" class="primary" data-cr7-ncreate>${t(tt&&session.role==='salesRep'?'cr7SendAdminTT':'cr7SaveDirect')}</button></div></form>`);
 const f=document.getElementById('cr7NewForm');f.onchange=()=>{cr7NewRead();cr7NewPaint()};
 f.querySelectorAll('[data-cr7-nadd]').forEach(b=>b.onclick=()=>{cr7NewRead();const s=sk[0],te=b.dataset.cr7Nadd==='tester';cr7NewEd.lines.push({sku:s,qty:1,price:te?0:cr7ListPrice(s),lineType:te?'tester':'sale'});cr7NewPaint()});
 f.querySelectorAll('[data-cr7-nrm]').forEach(b=>b.onclick=()=>{cr7NewRead();cr7NewEd.lines.splice(+b.dataset.cr7Nrm,1);cr7NewPaint()});
 f.onsubmit=e=>{e.preventDefault();cr7NewRead();const r=cr7CreateOrder(kind,cr7NewEd.pid,cr7NewEd.lines,{poRef:cr7NewEd.poRef,due:cr7NewEd.due});if(!r.ok)return toast(t(r.error));cr7NewEd=null;closeCr7Modal();render();toast(t(kind==='tt'&&session.role==='salesRep'?'cr7Handoff':'success'));if(typeof cr6OrderDrawer==='function')cr6OrderDrawer(r.order.id)}}

/* price not approved → no draft · a returned order may edit its draft again */
let cr7DraftUnlock='';
const cr7FDraftSaveV17=cr7DraftSave;cr7DraftSave=function(o,d){if(o&&o.cr7Approval&&(o.cr7Approval.pending||o.cr7Approval.rejected))return{ok:false,error:'cr7WaitPriceErr'};if(o&&o.acctReturned&&!orderDoc(o)){cr7DraftUnlock=o.id;try{return cr7FDraftSaveV17(o,d)}finally{cr7DraftUnlock=''}}return cr7FDraftSaveV17(o,d)};
const cr7FLive1V17=cr7LiveStage1;cr7LiveStage1=function(o){return(!!cr7DraftUnlock&&o&&o.id===cr7DraftUnlock&&liveOrder(o)&&!orderDoc(o))||cr7FLive1V17(o)};
const cr7FDraftModalV17=cr7DraftModal;cr7DraftModal=function(id){const o=db.orders.find(x=>x.id===id);if(o&&o.cr7Approval&&(o.cr7Approval.pending||o.cr7Approval.rejected))return toast(t('cr7WaitPriceErr'));if(o&&o.acctReturned&&!orderDoc(o)){cr7DraftUnlock=o.id;try{return cr7FDraftModalV17(id)}finally{cr7DraftUnlock=''}}return cr7FDraftModalV17(id)};

/* ---------------------------------------------------------------- D5 – D7 · review queue (Account before IV · Sales MT consignment SO · Direct price) */
let cr7RqTab='';
function cr7RqTabs(){if(!session||typeof fuCan!=='function')return[];const T=[];if(fuCan('iv.review'))T.push('acct');if(fuCan('consign.review'))T.push('consign');if(fuCan('direct.price'))T.push('price');return T}
function cr7RqIn(o,tab){if(!o||!liveOrder(o)||!canAccessOrder(o))return false;const k=cr7Kind(o);
 if(tab==='price')return k==='direct'&&!!(o.cr7Approval&&o.cr7Approval.pending&&o.cr7Approval.kind==='directPrice');
 if(o.acctReturned||cr7Jobs(o).some(j=>j.status==='stuck')||!cr7IssueReady(o)||cr7SoActive(o))return false;
 const ty=cr7DocType(o);return tab==='acct'?ty==='IV':tab==='consign'?ty==='SO-consign':false}
function cr7RqRows(tab){return db.orders.filter(o=>cr7RqIn(o,tab))}
function cr7RqApprove(ids,tab){if(!cr7RqTabs().includes(tab))return{ok:false,error:'denied'};let count=0;const errors=[];
 (ids||[]).forEach(id=>{const o=db.orders.find(x=>x.id===id);if(!cr7RqIn(o,tab))return errors.push(id);
  if(tab==='price'){const r=cr7DirectPriceDecide(o,true);return r.ok?count++:errors.push(id)}
  if(o.cr7By&&o.cr7By===cr7Uid())return errors.push(id);   // G10
  const r=cr7Issue(o);if(r.ok||r.error==='cr7Stuck'){o.cr7Review={tab,by:cr7Uid(),at:Date.now()};count++}else errors.push(id)});
 persist();return{ok:!errors.length,count,errors}}
function cr7RqReject(id,tab,reason){if(!cr7RqTabs().includes(tab))return{ok:false,error:'denied'};const o=db.orders.find(x=>x.id===id);if(!cr7RqIn(o,tab))return{ok:false,error:'required'};reason=String(reason||'').trim();if(!reason)return{ok:false,error:'cr7NoReason'};
 if(tab==='price')return cr7DirectPriceDecide(o,false,reason);
 o.acctReturned={reason:reason.slice(0,300),by:cr7Uid(),tab,at:Date.now()};orderEvent(o,'cr7EvReturned',(tab==='consign'?'Sales MT':tab==='nonsale'?t('cr7Rq_nonsale'):'Account')+' · '+reason);persist();return{ok:true}}
/* D6 · Admin fixes and sends again: same lines = back to the queue (no new Submit) · changed lines = Submit again */
function cr7ReReview(o){if(!o||!o.acctReturned)return{ok:false,error:'cr7NotReturned'};if(!cr7CanDraft(o))return{ok:false,error:'denied'};
 const key=ls=>JSON.stringify((ls||[]).map(l=>[l.sku,+l.qty,+l.price,l.lineType||'sale']));
 if(!o.draft||key(o.draft.lines)===key(getOrderLines(o))){delete o.acctReturned;orderEvent(o,'cr7EvReReview');persist();return{ok:true,resubmit:false,stage:cr7Stage(o)}}
 cr7Release(o.id,'changed');delete o.submit;delete o.quotaCheck;delete o.acctReturned;o.confirmed=false;orderEvent(o,'cr7EvReReview');return Object.assign({resubmit:true},cr7SubmitDomain(o))}
/* D7 · consignment numbers from Supply (read-only · only when the Supply model is loaded) */
let cr7EwMap=null,cr7EwKey='',cr7SupAsk=false;
function cr7ConsignInfo(o,sku,qty){try{const A=window.App,C=window.Calc;if(!A||!A.DB||!A.F||typeof A.model!=='function'||!C||!C.earlyWarnOf)return null;const M=A.model(),k=A._modelKey+'|'+(db.opsRevision||0);
 if(k!==cr7EwKey){cr7EwMap=new Map(C.earlyWarnOf(A.DB,M.rows,M.asDn,M.mask,A.S).pairs.map(p=>[p.sku+'|'+p.accId,p]));cr7EwKey=k}
 const p=cr7EwMap.get(sku+'|'+o.partner);if(!p)return null;return{stock:Math.round(p.rem),wos:p.so4>0?Math.round((p.rem+qty)/p.so4*10)/10:null,max:p.cycle*(+A.S.wosRedX||2)}}catch(e){return null}}
function cr7SupplyLoad(){if(cr7SupAsk||(window.App&&window.App.DB&&window.App.F)||!window.Supply||typeof window.Supply.ensureData!=='function')return;cr7SupAsk=true;Promise.resolve(window.Supply.ensureData()).then(()=>{if(view==='reviewQueue')render()}).catch(()=>{})}
function cr7RqPage(){const tabs=cr7RqTabs();if(!tabs.length)return `<section class="panel"><div class="empty">${t('workDenied')}</div></section>`;if(!tabs.includes(cr7RqTab))cr7RqTab=tabs[0];const tab=cr7RqTab,rows=cr7RqRows(tab),now=Date.now();if(tab==='consign')cr7SupplyLoad();
 const tabBar=`<div class="work-family-tabs cr7-rq-tabs" role="tablist">${tabs.map(k=>`<button type="button" role="tab" class="${k===tab?'active selected':''}" data-cr7-rq-tab="${k}">${t('cr7Rq_'+k)} <b>${cr7RqRows(k).length}</b></button>`).join('')}</div>`;
 const body=rows.length?opsTable(['',t('orderNo'),t('cr7Customer'),t('cr7RqAmount'),t('cr7RqAge'),tab==='consign'?t('cr7RqStock')+' / '+t('cr7RqWos'):tab==='price'?'%':tab==='online'?t('cr7RqWhy'):tab==='nonsale'?t('cr7NsType'):tab==='cancel'?t('cr7CxReason'):t('cr7PoRef'),t('actions')],rows.map(o=>{const age=Math.max(0,now-((o.submit&&o.submit.time)||(o.cr7Approval&&o.cr7Approval.at)||o.time)),h=Math.floor(age/3600e3);
  const extra=tab==='cancel'?cr7CxCell(o):tab==='nonsale'?cr7NsCell(o):tab==='online'?((o.cr7Exception&&o.cr7Exception.reasons)||[]).map(k=>`<span class="pill warn" data-cr7-g6="${k}">${t('cr7G6_'+k)}</span>`).join(' '):tab==='price'?'−'+n(o.cr7Approval.disc)+'%':tab==='consign'?getOrderLines(o).map(l=>{const c=cr7ConsignInfo(o,l.sku,l.qty);return `<small${c&&c.max&&c.wos>c.max?' class="pill warn"':''}>${esc(l.sku)} ${n(l.qty)} · ${c?n(c.stock)+' · '+(c.wos==null?'—':c.wos):'—'}</small>`}).join('<br>'):esc(o.externalId||'—');
  return `<tr data-cr7-rq-row="${esc(o.id)}"><td><input type="checkbox" data-cr7-rq-sel="${esc(o.id)}" aria-label="${t('cr7RqSel')} ${esc(o.id)}"></td><td><button type="button" class="linkish" data-hm-order="${esc(o.id)}">${esc(o.id)}</button><br>${cr7StageChip(o)} ${cr7FlagChips(o)}</td><td>${esc(o.customer||'')}</td><td>${n(tab==='nonsale'?cr7NsValue(o):cr7Amount(o))}</td><td>${h<24?h+' h':Math.floor(h/24)+' d'}</td><td>${extra}</td><td>${tab==='online'&&!cr7SubmitOk(o)?`<button type="button" data-cr7-next="${esc(o.id)}" data-act="cr7Draft">${t('cr7FixDraft')}</button>`:`<button type="button" class="primary" data-cr7-rq-ok="${esc(o.id)}">${t('cr7RqOk')}</button>`}${tab==='online'?'':` <button type="button" data-cr7-rq-no="${esc(o.id)}">${t('cr7RqNo')}</button>`}</td></tr>`})):`<div class="empty">${t('cr7RqNone')}</div>`;
 return `${tabBar}<section class="panel" data-cr7-rq="${tab}"><div class="panelhead"><h2>${t('cr7Rq_'+tab)}</h2><button type="button" class="primary" id="cr7RqApproveSel" ${rows.length?'':'disabled'}>${t('cr7RqApproveSel')}</button></div><div class="panelbody"><p class="small">${t('cr7RqCheck_'+tab)}</p></div>${body}</section>`}

/* ---------------------------------------------------------------- the issue step = the review (lock first, then TRCLOUD) · next step per stage */
const cr7FIssueV17=cr7Issue;cr7Issue=function(o){if(o&&cr7IssueReady(o)&&canAccessOrder(o)&&cr7CanIssue(o)&&cr7HeldOrders().has(o.id))cr7Lock(o.id,'review');return cr7FIssueV17(o)};
const cr7FPlanV17=orderActionPlan;orderActionPlan=function(o){if(!o||!liveOrder(o))return cr7FPlanV17(o);const s=cr7Stage(o);
 if(cr7Jobs(o).some(j=>j.status==='stuck')&&!orderDoc(o))return cr7FPlanV17(o);
 if(s===1&&o.cr7Approval&&o.cr7Approval.pending)return fuCan('direct.price')&&o.cr7Approval.by!==cr7Uid()?{action:'cr7Price',label:'cr7Rq_price',reason:'cr7IssueWhy',allowed:true}:{action:null,label:'cr7WaitPrice',reason:'cr7IssueWhy'};
 if(s===1&&o.cr7Approval&&o.cr7Approval.rejected)return{action:null,label:'cr7PriceNo',reason:'cr7IssueWhy'};
 if(cr7IssueReady(o)&&!cr7SoActive(o)){
  if(o.acctReturned)return cr7CanDraft(o)?{action:'cr7ReReview',label:'cr7ReReview',reason:'cr7IssueWhy',allowed:true}:{action:null,label:'cr7WaitAdminFix',reason:'cr7IssueWhy'};
  const ty=cr7DocType(o);if(ty==='IV'||ty==='SO-consign')return cr7CanIssue(o)?{action:'cr7Issue',label:ty==='IV'?'cr7AcctBtn':'cr7ConsignBtn',reason:'cr7IssueWhy',allowed:true}:{action:null,label:ty==='IV'?'cr7WaitAcct':'cr7WaitConsign',reason:'cr7IssueWhy'}}
 return cr7FPlanV17(o)};
const cr7FTransV17=orderTransition;orderTransition=function(o,action,payload={}){if(action==='cr7ReReview')return cr7ReReview(o);if(action==='cr7Price')return cr7DirectPriceDecide(o,true);return cr7FTransV17(o,action,payload)};
const cr7FDoV17=cr7Do;cr7Do=function(id,action){const o=db.orders.find(x=>x.id===id);
 if(action==='cr7ReReview'&&o){const r=cr7ReReview(o);render();cr7Refresh(id);if(r.resubmit&&r.result&&r.result!=='pass')return cr7SubmitModal(id);return toast(r.ok?t('success'):t(r.error))}
 if(action==='cr7Price'&&o){cr7RqTab='price';return navigate('reviewQueue')}
 return cr7FDoV17(id,action)};

/* D9 · no new SO requests (old ones still receive SO / IV) */
let cr7SoSubmitV16=null;   // kept for reading back / UAT (an "old" request made the v1.6 way)
if(typeof soSubmit==='function'){cr7SoSubmitV16=soSubmit;soSubmit=function(p){const o=p&&db.orders.find(x=>x.id===p.orderId);if(o&&!(db.soRequests||[]).some(r=>r.orderId===o.id&&r.status!=='cancelled'))return{ok:false,error:'cr7SoRetired'};return cr7SoSubmitV16(p)}}

/* ---------------------------------------------------------------- pages · gate · titles · quick links · drawer · home */
const cr7FVisitV17=workCanVisit;workCanVisit=function(v){if(v==='poTicket')return!!session&&workIdentityValid()&&(cr7PoCan()||['director','ceo','admin'].includes(session.role));if(v==='reviewQueue')return!!session&&workIdentityValid()&&cr7RqTabs().length>0;return cr7FVisitV17(v)};
const cr7FPageV17=page;page=function(){if(view==='poTicket'||view==='reviewQueue'){if(!workCanVisit(view))return `<section class="panel"><div class="empty">${t('workDenied')}</div></section>`;return view==='poTicket'?cr7PoPage():cr7RqPage()}
 return cr7FPageV17()};
function cr7Quick(){if(view!=='orders'||document.getElementById('cr7Quick'))return;const b=[];
 if(workCanVisit('poTicket'))b.push(`<button type="button" data-cr7-go="poTicket">📄 ${t('cr7QuickPo')} <b>${cr7PoTickets().filter(k=>k.status==='new'&&visiblePartner(partner(k.partner))).length}</b></button>`);
 if(workCanVisit('reviewQueue'))b.push(`<button type="button" data-cr7-go="reviewQueue">✓ ${t('cr7QuickRq')} <b>${cr7RqTabs().reduce((s,k)=>s+cr7RqRows(k).length,0)}</b></button>`);
 if(cr7CanCreate('tt'))b.push(`<button type="button" class="primary" data-cr7-new="tt">＋ ${t('cr7NewTT')}</button>`);if(cr7CanCreate('direct'))b.push(`<button type="button" class="primary" data-cr7-new="direct">＋ ${t('cr7NewDirect')}</button>`);
 if(!b.length)return;const host=document.querySelector('.content > .pagehead')||document.querySelector('#page');if(host)host.insertAdjacentHTML(host.id==='page'?'afterbegin':'beforeend',`<div class="cr7-quick" id="cr7Quick">${b.join('')}</div>`)}   // in the page head (no extra bar above the content)
const cr7FBindV17=bind;bind=function(){if(session&&session.role==='salesAdmin'&&orgSessionGroup()==='Direct'&&db&&!db.partners.some(p=>p.id==='direct-export')){cr7DirectSeed();return render()}   // Admin Direct sees the 2 test customers from the first page
 cr7FBindV17();try{cr7Quick()}catch(e){console.error(e)}
 if(['poTicket','reviewQueue'].includes(view)){const m=document.querySelector('.pagehead .heading .muted');if(m)m.textContent=t(view==='poTicket'?'cr7PoSub':'cr7RqSub')}
 if(view==='soRequests'&&workCanVisit('soRequests')){const hd=document.querySelector('.pagehead .heading');let m=hd&&hd.querySelector('.muted');if(hd&&!m){hd.insertAdjacentHTML('beforeend','<p class="muted"></p>');m=hd.querySelector('.muted')}if(m){m.textContent='⚠ '+t('cr7SoRetired');m.dataset.cr7SoRetired='1';m.classList.add('cr7-so-retired')}}};   // in the page head, not a bar above the content (CR5-HEADER)
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-cr7-go],[data-cr7-new],[data-cr7-po-ok],[data-cr7-po-ign],[data-cr7-po-order],[data-cr7-po-split],[data-cr7-rq-tab],[data-cr7-rq-ok],[data-cr7-rq-no],#cr7RqApproveSel,[data-hm-go^="reviewQueue"],[data-hm-go^="poTicket"]');if(!el)return;const d=el.dataset;
 if(d.hmGo){e.preventDefault();e.stopPropagation();const[v,tb]=d.hmGo.split('|');if(tb)cr7RqTab=tb;return navigate(v)}
 e.preventDefault();e.stopPropagation();
 if(d.cr7Go)return navigate(d.cr7Go);if(d.cr7New)return cr7NewOrderModal(d.cr7New);
 if(d.cr7PoOk)return cr7PoApproveModal(d.cr7PoOk);if(d.cr7PoIgn)return cr7ReasonModal(t('cr7PoIgnore'),why=>cr7PoIgnore(d.cr7PoIgn,why));
 if(d.cr7PoOrder)return cr6OrderDrawer(d.cr7PoOrder);if(d.cr7PoSplit){const r=cr7PoSplit(d.cr7PoSplit);if(!r.ok)return toast(t(r.error));render();return cr6OrderDrawer(r.order.id)}
 if(d.cr7RqTab){cr7RqTab=d.cr7RqTab;return render()}
 if(d.cr7RqOk){const r=cr7RqApprove([d.cr7RqOk],cr7RqTab);render();return toast(r.count?tp('cr7RqDone',{n:r.count}):t('denied'))}
 if(d.cr7RqNo)return cr7ReasonModal(t('cr7RqNo')+' · '+d.cr7RqNo,why=>cr7RqReject(d.cr7RqNo,cr7RqTab,why));
 if(el.id==='cr7RqApproveSel'){const ids=[...document.querySelectorAll('[data-cr7-rq-sel]:checked')].map(x=>x.dataset.cr7RqSel);if(!ids.length)return toast(t('noResults'));const r=cr7RqApprove(ids,cr7RqTab);render();return toast(tp('cr7RqDone',{n:r.count}))}},true);
/* drawer: PO link + open on PO · why it was returned · edit draft while returned */
const cr7FDrawerV17=cr6OrderHTML;cr6OrderHTML=function(o,back){let h=cr7FDrawerV17(o,back);if(!o)return h;const add=[];
 if(o.poTicket){const k=cr7PoTickets().find(x=>x.id===o.poTicket);if(k)add.push(`<div class="cr7-po-info" data-cr7-po-open="${cr7PoOpenQty(k)}"><small>${t('poTicket')} ${esc(k.id)} · ${t('cr7PoRef')} ${esc(k.poRef)} · ${t('cr7PoSla')} ${esc(k.slaRef||'—')} · ${t('cr7PoOpen')} <b>${n(cr7PoOpenQty(k))}</b></small></div>`)}
 if(o.acctReturned)add.push(`<p class="pill warn" data-cr7-returned>${t('cr7ReturnedWhy')}: ${esc(o.acctReturned.reason)}</p>`);
 if(o.cr7Approval&&o.cr7Approval.kind==='directPrice')add.push(`<p class="pill ${o.cr7Approval.pending||o.cr7Approval.rejected?'warn':'good'}" data-cr7-price="${o.cr7Approval.pending?'pending':o.cr7Approval.approved?'ok':'no'}">${t(o.cr7Approval.pending?'cr7WaitPrice':o.cr7Approval.approved?'cr7EvPriceOk':'cr7PriceNo')} · −${n(o.cr7Approval.disc)}%${o.cr7Approval.reason?' · '+esc(o.cr7Approval.reason):''}</p>`);
 const mark=`<h3>${t('cr7Next')}</h3>`;if(add.length)h=h.includes(mark)?h.replace(mark,add.join('')+mark):h+add.join('');
 if(o.acctReturned&&cr7CanDraft(o)&&!orderDoc(o))h=h.replace('<div class="cr6-acts">',`<div class="cr6-acts"><button type="button" data-cr7-next="${esc(o.id)}" data-act="cr7Draft">${t('cr7EditDraft')}</button>`);
 return h};
const cr7FHomeV17=homeData;homeData=function(profile){const D=cr7FHomeV17(profile);if(!session||!D)return D;
 const tabs=cr7RqTabs(),cnt={};tabs.forEach(k=>cnt[k]=cr7RqRows(k).length);
 (D.pulse||[]).forEach(x=>{if(x.id==='consign'&&cnt.consign!=null){x.value=n(cnt.consign);x.go='reviewQueue|consign'}});
 if(Array.isArray(D.work)){tabs.forEach(k=>{if(!cnt[k])return;const rows=cr7RqRows(k),old=Math.min(...rows.map(o=>(o.submit&&o.submit.time)||o.time));D.work.push({src:'sales',sev:1,due:old+864e5,title:`✓ ${t('cr7Rq_'+k)} · ${n(cnt[k])}`,sub:t('cr7HmRq'),go:`data-hm-go="reviewQueue|${k}" data-cr7-rq-home="${k}" data-n="${cnt[k]}"`})});
  if(cr7PoCan()){const nw=cr7PoTickets().filter(k=>k.status==='new'&&visiblePartner(partner(k.partner))).length;if(nw)D.work.push({src:'sales',sev:1,due:Date.now()+864e5,title:`📄 ${t('cr7HmPo')} · ${n(nw)}`,sub:t('cr7PoNote'),go:`data-hm-go="poTicket" data-cr7-po-home="${nw}"`})}
  D.work.sort((a,b)=>a.sev-b.sev||(a.due??9e15)-(b.due??9e15))}   // same order as the CR-04 list
 return D};

/* ================================================================ CR-07e · Online + Marketplace (Diagram 1.4)
   Online (web · LINE · chat): Draft SO + Submit by the system (synced) or by Admin Ecom (chat) → G6 passes → approved automatically (lock + SO from TRCLOUD)
   otherwise → "Online exceptions" tab of the review queue · IV by Account after the SO (multi-select) = quota used
   Marketplace (Shopee · Lazada · TikTok): no Draft / Submit / review · goods held for picking at once (locked) · quota used when goods leave · never blocked */
Object.assign(dict.th,{cr7Rq_online:'ข้อยกเว้น Online',cr7RqCheck_online:'ออเดอร์ Online ที่ไม่ผ่านอนุมัติอัตโนมัติ (G6): ที่อยู่ไม่ครบ · ยอดเกิน 20,000 บาท · ลูกค้าใหม่ยอดเกิน 5,000 บาท · Submit ไม่ผ่าน → แก้แล้วอนุมัติ · ติดต่อลูกค้าปรับจำนวน · ยกเลิก (07h)',
 cr7G6_addr:'ที่อยู่ไม่ครบ',cr7G6_big:'ยอดเกิน 20,000 บาท',cr7G6_new:'ลูกค้าใหม่ยอดเกิน 5,000 บาท',cr7G6_short:'Submit ไม่ผ่าน',cr7EvAuto:'อนุมัติอัตโนมัติ (Online)',cr7EvException:'ข้อยกเว้น Online',cr7EvOnlineOk:'Admin Ecom อนุมัติ',cr7EvPlatform:'นำเข้าจาก Platform · กันของสำหรับหยิบ',
 cr7OnlineOkBtn:'อนุมัติ (ข้อยกเว้น)',cr7WaitEcom:'รอ Admin Ecom (ข้อยกเว้น)',cr7IvBtn:'ออก IV',cr7WaitIv:'รอบัญชีออก IV',cr7NotPass:'Submit ยังไม่ผ่าน — แก้ Draft แล้ว Submit ใหม่',cr7FixDraft:'แก้ Draft',cr7Platform:'จัดการที่ Platform',cr7QuotaOver:'ใช้เกิน Quota',cr7RqWhy:'เหตุผล',cr7RqIvSub:'IV ของ Online (มี SO แล้ว)',cr7UseCancel:'ยกเลิกออเดอร์ทำใน 07h'});
Object.assign(dict.en,{cr7Rq_online:'Online exceptions',cr7RqCheck_online:'Online orders that were not approved automatically (G6): incomplete address · over THB 20,000 · new customer over THB 5,000 · Submit not passed → fix and approve · ask the customer to change the quantity · cancel (07h)',
 cr7G6_addr:'Incomplete address',cr7G6_big:'Over THB 20,000',cr7G6_new:'New customer over THB 5,000',cr7G6_short:'Submit not passed',cr7EvAuto:'Approved automatically (Online)',cr7EvException:'Online exception',cr7EvOnlineOk:'Approved by Admin Ecom',cr7EvPlatform:'Imported from the platform · held for picking',
 cr7OnlineOkBtn:'Approve (exception)',cr7WaitEcom:'Waiting for Admin Ecom (exception)',cr7IvBtn:'Issue IV',cr7WaitIv:'Waiting for Account (IV)',cr7NotPass:'Submit has not passed — fix the draft and submit again',cr7FixDraft:'Edit draft',cr7Platform:'Handled on the platform',cr7QuotaOver:'Over quota',cr7RqWhy:'Reason',cr7RqIvSub:'IV for Online (SO issued)',cr7UseCancel:'Cancelling orders comes in 07h'});

const CR7_G6={orderMax:20000,newMax:5000};
function cr7IsOnline(o){return cr7Kind(o)==='online'}
function cr7IsMarket(o){return cr7Kind(o)==='marketplace'}
/* G6 · reasons an Online order goes to Admin Ecom instead of being approved automatically */
function cr7G6(o){const why=[],amt=cr7Amount(o),addr=String(o.address||'').trim();
 if(addr.length<10||!String(o.phone||'').trim())why.push('addr');if(amt>CR7_G6.orderMax)why.push('big');
 const known=db.orders.some(x=>x.id!==o.id&&x.status!=='cancelled'&&x.phone&&x.phone===o.phone&&(x.time||0)<(o.time||0));if(!known&&amt>CR7_G6.newMax)why.push('new');
 if(!cr7SubmitOk(o))why.push('short');return why}
/* the system issues a document without a user's review right (auto-approved Online) — same queue / idempotency key as cr7Issue */
function cr7SysIssue(o,type,by){const cmd=type==='IV'?'iv.create':type==='TS'?'ts.create':'so.create',payload={orderId:o.id,partnerCode:o.partner,poRef:o.externalId||'',lines:getOrderLines(o).map(l=>({sku:l.sku,qty:l.qty,price:type==='TS'?cr7ListPrice(l.sku):l.price,lineType:l.lineType||'sale'})),vat:o.vat,reviewedBy:by||'system',...(type==='SO'?{soType:'online'}:{}),...(type==='TS'?{nonsaleType:o.nsType,campaign:o.campaign||'',priceBasis:'list'}:{})};   // 07f: TS valued at the price list
 const r=cr7Send(cmd,payload,cmd+':'+o.id,o.id);if(r.ok){const d=cr7ApplyDoc(o,type,r.no);persist();return{ok:true,no:r.no,doc:d}}orderEvent(o,'cr7EvStuck',r.error);persist();return{ok:false,error:'cr7Stuck',code:r.error}}
function cr7OnlineApprove(o,how){if(!o||!cr7IsOnline(o)||orderDoc(o)||!cr7SubmitOk(o))return{ok:false,error:'cr7NotPass'};cr7Lock(o.id,how);delete o.cr7Exception;orderEvent(o,how==='auto'?'cr7EvAuto':'cr7EvOnlineOk');return cr7SysIssue(o,'SO')}
/* after every Submit of an Online order (system or Admin Ecom): G6 → approve now, or the exception queue */
function cr7OnlineDecide(o){if(!o||!cr7IsOnline(o)||orderDoc(o)||!liveOrder(o))return null;const why=cr7G6(o);
 if(!why.length)return cr7OnlineApprove(o,'auto');o.cr7Exception={reasons:why,at:Date.now()};orderEvent(o,'cr7EvException',why.map(k=>t('cr7G6_'+k)).join(' · '));persist();return{ok:true,exception:why}}
/* E1 · a synced Online order: Draft SO + Submit by the system */
function cr7OnlineAuto(o){if(!o||!cr7IsOnline(o)||!cr7LiveStage1(o))return null;
 o.draft={docType:'SO',lines:getOrderLines(o).map(l=>({sku:l.sku,qty:+l.qty,price:+l.price,lineType:l.lineType||'sale'})),ref:o.externalId||'',dueDate:'',time:Date.now(),actor:'system'};orderEvent(o,'cr7EvDraft','SO · auto');
 const rows=cr7CheckRows(o,o.draft.lines),result=cr7Result(rows);if(result==='pass')cr7Accept(o,rows,{auto:true,actor:'system'});else o.submit={result,rows,time:Date.now(),actor:'system',fp:orderFingerprint(o)};
 orderEvent(o,'cr7EvSubmit','auto · '+result);return cr7OnlineDecide(o)}
/* E5 · Marketplace: hold for picking at once (locked · no expiry) · never refused for quota */
function cr7MarketHold(o){if(!o||!cr7IsMarket(o)||!liveOrder(o)||cr7OrderHolds(o.id,true).length)return null;o.kind='marketplace';const busy=cr7SweepBusy;cr7SweepBusy=true;try{cr7Hold(o,'platform');cr7Lock(o.id,'platform')}finally{cr7SweepBusy=busy}orderEvent(o,'cr7EvPlatform');persist();return{ok:true}}   // no Submit: the sweep would release a reserved hold that has no passed Submit — hold and lock in one step
const cr7ESubmitV17=cr7SubmitDomain;cr7SubmitDomain=function(o){const r=cr7ESubmitV17(o);if(r&&r.ok&&o&&cr7IsOnline(o)){const d=cr7OnlineDecide(o);if(d)Object.assign(r,{auto:!!(d.ok&&!d.exception),exception:d.exception||null,stage:cr7Stage(o)})}return r};
/* E-D7 · the Integrated demo has no quota for the synced Online stores (Web · LINE OA · LINE Commerce) → a test quota (mapped SKUs × 100 · planning month) on the first sync — not at demo start (anchors) */
function cr7OnlineSeed(id){const c=ecomConnection(id),def=ecomDefinition(id);if(!c||!def||CR7_MARKET.includes(def.origin)||db.allocations.some(a=>a.partner===c.partner&&a.status==='approved'))return 0;let n=0;
 [...new Set(Object.values(c.mapping||{}).filter(Boolean))].forEach(sku=>{const aid='AL-EC-'+id+'-'+sku;if(db.allocations.some(a=>a.id===aid))return;db.allocations.push({id:aid,sku,partner:c.partner,qty:100,status:'approved',erp:'synced',note:'Quota Online ทดสอบ (CR-07e)',time:Date.now(),month:cr7HoldMonth()});n++});return n}
if(typeof syncEcomOrders==='function'){const cr7ESyncV17=syncEcomOrders;syncEcomOrders=function(id){if(canManageEcom())cr7OnlineSeed(id);const before=new Set(db.orders.map(o=>o.id)),r=cr7ESyncV17(id);
 if(r&&r.ok){db.orders.filter(o=>!before.has(o.id)).forEach(o=>{o.kind=cr7Kind(o);if(cr7IsMarket(o))cr7MarketHold(o);else if(cr7IsOnline(o))cr7OnlineAuto(o)});persist()}return r}}
/* E4 · IV for an Online order that has its SO (Account · multi-select) → quota used */
function cr7OnlineIV(o){if(!o||!canAccessOrder(o)||!(fuCan('iv.review',o.partner)||session?.role==='admin'))return{ok:false,error:'denied'};const d=orderDoc(o);if(!d||!d.so||d.invoice||!liveOrder(o))return{ok:false,error:'required'};
 const r=cr7Send('iv.create',{orderId:o.id,partnerCode:o.partner,soRef:d.so,lines:d.lines,vat:o.vat,reviewedBy:session.role},'iv.create:'+o.id,o.id);if(!r.ok){orderEvent(o,'cr7EvStuck',r.error);persist();return{ok:false,error:'cr7Stuck',code:r.error}}
 Object.assign(d,{invoice:r.no,ivNo:r.no,invoiceTime:Date.now(),invoiceActor:session.role,cr7Hold:true});orderEvent(o,'cr7EvDoc','IV '+r.no);cr7Use(o.id,d.lines,'IV '+r.no);persist();return{ok:true,no:r.no}}
function cr7OnlineIvReady(o){const d=orderDoc(o);return!!o&&cr7IsOnline(o)&&liveOrder(o)&&!!d&&!!d.so&&!d.invoice}
/* review queue: + "Online exceptions" (Admin Ecom) · Account tab also lists Online orders waiting for their IV */
function cr7EcomAdmin(){return!!session&&(['director','admin'].includes(session.role)||(session.role==='salesAdmin'&&orgSessionGroup()==='Ecom'))&&fuCan('draft.submit')}
const cr7ERqTabsV17=cr7RqTabs;cr7RqTabs=function(){const T=cr7ERqTabsV17();if(cr7EcomAdmin()&&!T.includes('online'))T.push('online');return T};
const cr7ERqInV17=cr7RqIn;cr7RqIn=function(o,tab){if(tab==='online')return!!o&&liveOrder(o)&&canAccessOrder(o)&&cr7IsOnline(o)&&!orderDoc(o)&&!!o.cr7Exception;
 if(tab==='acct'&&o&&cr7IsOnline(o))return canAccessOrder(o)&&cr7OnlineIvReady(o)&&!cr7Jobs(o).some(j=>j.status==='stuck');return cr7ERqInV17(o,tab)};
const cr7ERqApproveV17=cr7RqApprove;cr7RqApprove=function(ids,tab){if(tab!=='online'&&tab!=='acct')return cr7ERqApproveV17(ids,tab);if(!cr7RqTabs().includes(tab))return{ok:false,error:'denied'};
 const mine=(ids||[]).filter(id=>{const o=db.orders.find(x=>x.id===id);return o&&cr7IsOnline(o)}),rest=(ids||[]).filter(id=>!mine.includes(id));let count=0;const errors=[];
 mine.forEach(id=>{const o=db.orders.find(x=>x.id===id);if(!cr7RqIn(o,tab))return errors.push(id);const r=tab==='online'?cr7OnlineApprove(o,'manual'):cr7OnlineIV(o);if(r.ok||r.error==='cr7Stuck'){o.cr7Review={tab,by:cr7Uid(),at:Date.now()};count++}else errors.push(id)});
 const r2=rest.length?cr7ERqApproveV17(rest,tab):{count:0,errors:[]};persist();return{ok:!errors.length&&!(r2.errors||[]).length,count:count+(r2.count||0),errors:errors.concat(r2.errors||[])}};
const cr7ERqRejectV17=cr7RqReject;cr7RqReject=function(id,tab,reason){if(tab==='online')return{ok:false,error:'cr7UseCancel'};return cr7ERqRejectV17(id,tab,reason)};
/* next step per stage for Online */
const cr7EPlanV17=orderActionPlan;orderActionPlan=function(o){if(!o||!liveOrder(o))return cr7EPlanV17(o);
 if(cr7IsMarket(o)&&!orderDoc(o)&&cr7Stage(o)===1)return{action:null,label:'cr7Platform',reason:'cr7IssueWhy'};
 if(cr7IsOnline(o)){if(cr7OnlineIvReady(o))return(fuCan('iv.review',o.partner)||session?.role==='admin')?{action:'cr7OnlineIV',label:'cr7IvBtn',reason:'cr7IssueWhy',allowed:true}:{action:null,label:'cr7WaitIv',reason:'cr7IssueWhy'};
  if(!orderDoc(o)&&o.cr7Exception&&cr7SubmitOk(o))return cr7EcomAdmin()?{action:'cr7OnlineOk',label:'cr7OnlineOkBtn',reason:'cr7IssueWhy',allowed:true}:{action:null,label:'cr7WaitEcom',reason:'cr7IssueWhy'}}
 return cr7EPlanV17(o)};
const cr7EDoV17=cr7Do;cr7Do=function(id,action){const o=db.orders.find(x=>x.id===id);
 if(o&&(action==='cr7OnlineIV'||action==='cr7OnlineOk')){const r=action==='cr7OnlineIV'?cr7OnlineIV(o):cr7EcomAdmin()?cr7OnlineApprove(o,'manual'):{ok:false,error:'denied'};render();cr7Refresh(id);return toast(r.ok?tp('cr7DocIssued',{no:r.no}):r.error==='cr7Stuck'?tp('cr7DocStuckMsg',{c:r.code}):t(r.error))}
 return cr7EDoV17(id,action)};
/* E6 · stock published per store = free quota (07c) · Marketplace = min(free quota, stock available) · over quota shown */
if(typeof ecomStockRows==='function'){const cr7EStockV17=ecomStockRows;ecomStockRows=function(id){const c=ecomConnection(id),def=ecomDefinition(id),mk=!!def&&CR7_MARKET.includes(def.origin);
 return cr7EStockV17(id).map(r=>{const q=cr7QuotaState(c.partner,r.sku);return Object.assign(r,{used:q.used,demand:q.reserved+q.locked,saleable:Math.max(0,mk?Math.min(q.free,cr7Atp(r.sku)):q.free),over:q.free<0,free:q.free})})}}
/* E7 · Marketplace rows look different and carry no Draft step */
const cr7EBindV17=bind;bind=function(){cr7EBindV17();if(!['orders','payments','shipping'].includes(view))return;document.querySelectorAll('#page tr').forEach(tr=>{const e=tr.querySelector('[data-cr6-order],[data-order],[data-open-order],[data-id]'),id=e&&(e.dataset.cr6Order||e.dataset.order||e.dataset.openOrder||e.dataset.id),o=id&&db.orders.find(x=>x.id===id);if(o&&cr7IsMarket(o)){tr.classList.add('cr7-mk');tr.dataset.cr7Platform='1'}})};
/* E7 · order list: source filter (web · LINE MyShop · chat · Shopee · Lazada · TikTok) */
const CR7_SRC=['web','lineshop','chat','shopee','lazada','tiktok'],CR7_SRC_OF={originWeb:'web',originLineCommerce:'lineshop',originLine:'chat',originFacebook:'chat',originInstagram:'chat',originCall:'chat',originShopee:'shopee',originLazada:'lazada',originTiktok:'tiktok'};
function cr7Source(o){const k=cr7Kind(o);return k==='online'||k==='marketplace'?(CR7_SRC_OF[o.channel]||'chat'):''}
Object.assign(dict.th,{cr7SrcF:'แหล่งออเดอร์',cr7Src_web:'เว็บไซต์',cr7Src_lineshop:'LINE MyShop',cr7Src_chat:'แชท (LINE · Facebook · IG · โทร)',cr7Src_shopee:'Shopee',cr7Src_lazada:'Lazada',cr7Src_tiktok:'TikTok'});
Object.assign(dict.en,{cr7SrcF:'Order source',cr7Src_web:'Website',cr7Src_lineshop:'LINE MyShop',cr7Src_chat:'Chat (LINE · Facebook · IG · phone)',cr7Src_shopee:'Shopee',cr7Src_lazada:'Lazada',cr7Src_tiktok:'TikTok'});
/* E5 · over quota (Marketplace is never blocked) shows in the store quota table (Stock & quota page since CR-06) */
if(typeof cr6EcomQuotaPanel==='function'){const cr7EQPanelV17=cr6EcomQuotaPanel;cr6EcomQuotaPanel=function(){let h=cr7EQPanelV17();if(!h)return h;
 (db.ecomConnections||[]).forEach(c=>{const d=ecomDefinition(c.id);if(!d)return;ecomStockRows(c.id).filter(r=>r.over).forEach(r=>{const a=`<tr data-cr6-store="${c.id}"><td>${esc(d.name)}<small>${esc(c.storeName)}</small></td><td><b>${esc(r.sku)}</b>`;h=h.split(a).join(`${a} <span class="pill warn cr7-over" data-cr7-over="${esc(c.id)}|${esc(r.sku)}">${t('cr7QuotaOver')} ${n(-r.free)}</span>`)})});return h}}

/* ================================================================ CR-07f · free goods: single Tester · KOL / Affiliate on a Draft TS (Diagram 1.5)
   request (Sales MT / TT · Marcom) → Admin Draft TS → Submit (non-sale quota + stock → Q-reserved) → approval in rounds (Tester: Sales Manager · KOL / Affiliate: Marcom Lead)
   → locked + TS from TRCLOUD (value at Price List) → shipping like a sale order → Q-used when goods leave · the old stock issue PR / sample takes no new requests */
Object.assign(dict.th,{nonsale:'ส่งของไม่คิดเงิน',cr7NsSub:'Tester เดี่ยว (ร้าน / สาขา) · KOL / Affiliate → Draft TS → Submit (Quota ไม่ขาย) → อนุมัติเป็นรอบ → TS จาก TRCLOUD → จัดส่ง',
 cr7Ns_testerMT:'Tester MT',cr7Ns_testerTT:'Tester TT',cr7Ns_kol:'KOL',cr7Ns_affiliate:'Affiliate',cr7NsNewTester:'ขอ Tester เดี่ยว',cr7NsNewKol:'ขอส่งของ KOL / Affiliate',cr7NsType:'ประเภท',cr7NsTo:'ผู้รับ',cr7NsItems:'สินค้า',cr7NsValue:'มูลค่าตาม Price List',
 cr7NsCampaign:'แคมเปญ / วัตถุประสงค์',cr7NsPrBox:'ประกอบ PR Box',cr7NsReqs:'คำขอส่งของไม่คิดเงิน',cr7NsQuota:'Quota ไม่ขาย',cr7NsQuotaNote:'แยกจาก Quota ขาย · ต่อประเภท × SKU × เดือน · Admin ตั้ง → Sales Director (Tester) / หัวหน้า Marcom (KOL · Affiliate) อนุมัติ · หน้าเต็มใน 07j',
 cr7NsSet:'ตั้ง Quota ไม่ขาย',cr7NsPending:'รออนุมัติ',cr7NsApproveQ:'อนุมัติ',cr7NsUseLine:'ร้านนี้มีออเดอร์ขายเปิดอยู่ — ใส่เป็นบรรทัด Tester ในใบขายแทน (ไม่ต้องส่งแยก)',cr7NsNeedAddr:'ใส่ที่อยู่ผู้รับและวัตถุประสงค์ก่อนทำ Draft TS',
 cr7NsOkBtn:'อนุมัติ (ไม่คิดเงิน)',cr7WaitNs:'รออนุมัติส่งของไม่คิดเงิน',cr7NsNeedOk:'TS ออกได้หลังอนุมัติในคิวตรวจ',cr7NsSelf:'ผู้ขออนุมัติเองไม่ได้',cr7EvNsOk:'อนุมัติส่งของไม่คิดเงิน',cr7EvNsReq:'คำขอส่งของไม่คิดเงิน',
 cr7Rq_nonsale:'ไม่คิดเงิน',cr7RqCheck_nonsale:'ตรวจ: ผู้รับ · ที่อยู่ · วัตถุประสงค์ · Quota ไม่ขายที่จองไว้ · Tester → Sales Manager · KOL / Affiliate → หัวหน้า Marcom · ผ่าน = ล็อก Quota ไม่ขาย + TS จาก TRCLOUD (มูลค่าตาม Price List)',
 cr7NsQuick:'ส่งของไม่คิดเงิน',cr7NsRecipient:'ชื่อผู้รับ',cr7NsStore:'ร้าน / สาขา',cr7NsAddr:'ที่อยู่จัดส่ง',cr7NsPhone:'เบอร์ผู้รับ',cr7IssueUseNs:'ส่งของให้ร้าน / KOL ใช้หน้าส่งของไม่คิดเงิน →',cr7NsSent:'บันทึกคำขอแล้ว',cr7NsNone:'ยังไม่มี Quota ไม่ขายเดือนนี้ (ค่าเริ่มต้น 0 ทุกประเภท)',
 cr7NsShort:'Quota ไม่ขายไม่พอ → ปรับจำนวน · ขอเพิ่ม / โยก Quota ไม่ขาย (หน้าส่งของไม่คิดเงิน) · เลื่อนรอบ',cr7NsQAppr:'อนุมัติ',cr7NsQHeld:'จอง / ล็อก',cr7NsQUsed:'ใช้แล้ว',cr7NsQFree:'ว่าง',cr7NsQuotaAudit:'Quota ไม่ขาย',cr7NsQty:'จำนวน',cr7NsRejectQ:'ไม่อนุมัติ',cr7NsMonth:'เดือน'});
Object.assign(dict.en,{nonsale:'Free goods (non-sale)',cr7NsSub:'Single Tester (store / branch) · KOL / Affiliate → Draft TS → Submit (non-sale quota) → approval in rounds → TS from TRCLOUD → shipping',
 cr7Ns_testerMT:'Tester MT',cr7Ns_testerTT:'Tester TT',cr7Ns_kol:'KOL',cr7Ns_affiliate:'Affiliate',cr7NsNewTester:'Request a single Tester',cr7NsNewKol:'Send to KOL / Affiliate',cr7NsType:'Type',cr7NsTo:'Recipient',cr7NsItems:'Items',cr7NsValue:'Value at price list',
 cr7NsCampaign:'Campaign / purpose',cr7NsPrBox:'Assemble a PR Box',cr7NsReqs:'Free goods requests',cr7NsQuota:'Non-sale quota',cr7NsQuotaNote:'Separate from the sales quota · per type × SKU × month · Admin sets → Sales Director (Tester) / Marcom Lead (KOL · Affiliate) approves · full page in 07j',
 cr7NsSet:'Set non-sale quota',cr7NsPending:'Waiting',cr7NsApproveQ:'Approve',cr7NsUseLine:'This store has an open sales order — add a Tester line to that order instead (no separate shipment)',cr7NsNeedAddr:'Add the recipient address and the purpose before the Draft TS',
 cr7NsOkBtn:'Approve (free goods)',cr7WaitNs:'Waiting for free-goods approval',cr7NsNeedOk:'The TS is issued after approval in the review queue',cr7NsSelf:'You cannot approve your own request',cr7EvNsOk:'Free goods approved',cr7EvNsReq:'Free goods request',
 cr7Rq_nonsale:'Free goods',cr7RqCheck_nonsale:'Check: recipient · address · purpose · non-sale quota held · Tester → Sales Manager · KOL / Affiliate → Marcom Lead · pass = non-sale quota locked + TS from TRCLOUD (value at price list)',
 cr7NsQuick:'Free goods',cr7NsRecipient:'Recipient name',cr7NsStore:'Store / branch',cr7NsAddr:'Delivery address',cr7NsPhone:'Recipient phone',cr7IssueUseNs:'Goods for a store / KOL go through Free goods →',cr7NsSent:'Request saved',cr7NsNone:'No non-sale quota this month yet (0 for every type to start)',
 cr7NsShort:'Not enough non-sale quota → change the quantity · ask for more / move non-sale quota (Free goods page) · next round',cr7NsQAppr:'Approved',cr7NsQHeld:'Reserved / locked',cr7NsQUsed:'Used',cr7NsQFree:'Free',cr7NsQuotaAudit:'Non-sale quota',cr7NsQty:'Quantity',cr7NsRejectQ:'Reject',cr7NsMonth:'Month'});

const CR7_NS_TYPES=['testerMT','testerTT','kol','affiliate'],CR7_NS_KOL='ns-kol';
function cr7NsIsKol(type){return type==='kol'||type==='affiliate'}
function cr7IsNs(o){return!!o&&cr7Kind(o)==='nonsale'}
/* F1 · non-sale quota pool (type × SKU × month) — kept in db.nonsaleQuota, not db.allocations (every allocation screen / feed reads a partner) */
function cr7NsQuota(){if(!db)return[];if(!Array.isArray(db.nonsaleQuota))db.nonsaleQuota=[];return db.nonsaleQuota}
function cr7NsHeld(type,sku,states){let s=0;for(const h of cr7Holds())if(h.kind==='nonsale'&&h.nonsaleType===type&&h.sku===sku&&states.includes(h.state))s+=h.qty;return s}
function cr7NsState(type,sku,month){month=month||cr7HoldMonth();const approved=cr7NsQuota().filter(q=>q.type===type&&q.sku===sku&&q.month===month&&q.status==='approved').reduce((s,q)=>s+q.qty,0),reserved=cr7NsHeld(type,sku,['reserved']),locked=cr7NsHeld(type,sku,['locked']),used=cr7NsHeld(type,sku,['used']);
 return{approved,reserved,locked,used,free:approved-reserved-locked-used,kind:'nonsale',type}}
function cr7NsFree(o,sku){const own=cr7OrderHolds(o.id,true).filter(h=>h.sku===sku&&h.kind==='nonsale').reduce((s,h)=>s+h.qty,0);return Math.max(0,cr7NsState(o.nsType,sku).free+own)}
function cr7NsCanSet(){return!!session&&workIdentityValid()&&['admin','director','salesAdmin'].includes(session.role)}
function cr7NsCanOkQuota(type){if(!session||!workIdentityValid())return false;const r=session.role;return r==='admin'||(cr7NsIsKol(type)?r==='marcomLead':r==='director')}
function cr7NsQuotaSet(type,sku,qty,note){if(!cr7NsCanSet())return{ok:false,error:'denied'};qty=Number(qty);if(!CR7_NS_TYPES.includes(type)||!opsMaster(sku)||!Number.isSafeInteger(qty)||qty<1||qty>1e6)return{ok:false,error:'required'};
 db.cr7NsSeq=(db.cr7NsSeq||0)+1;const q={id:'NQ-'+String(db.cr7NsSeq).padStart(4,'0'),type,sku,qty,month:cr7HoldMonth(),status:'pending',by:cr7Uid(),byRole:session.role,at:Date.now(),note:String(note||'').slice(0,200)};
 cr7NsQuota().push(q);opsAudit('cr7NsQuotaAudit',q.id,[],null,{type,sku,qty,status:'pending'});persist();return{ok:true,quota:q}}
function cr7NsQuotaDecide(id,ok){const q=cr7NsQuota().find(x=>x.id===id);if(!q||q.status!=='pending')return{ok:false,error:'required'};if(!cr7NsCanOkQuota(q.type))return{ok:false,error:'denied'};if(q.by===cr7Uid())return{ok:false,error:'cr7NsSelf'};
 q.status=ok?'approved':'rejected';q.decidedBy=cr7Uid();q.decidedAt=Date.now();opsAudit('cr7NsQuotaAudit',q.id,[],{status:'pending'},{status:q.status});persist();return{ok:true}}
/* KOL / Affiliate recipients sit on one non-sale partner (made on the first request — not at demo start) */
function cr7NsPartner(){let p=db.partners.find(x=>x.id===CR7_NS_KOL);if(!p){p={id:CR7_NS_KOL,type:'NS',group:'Marcom',name:'KOL / Affiliate',channel:'Marcom',area:'Online',sales:'Marcom',shelf:0};db.partners.push(p)}return p}
function cr7NsKolSees(){return!!session&&workIdentityValid()&&(['marcom','marcomLead','director','ceo','admin','finance','warehouse'].includes(session.role)||(session.role==='salesAdmin'&&orgSessionGroup()==='Ecom'))}
const cr7NsBVis=visiblePartner;visiblePartner=function(p){if(p&&p.id===CR7_NS_KOL)return cr7NsKolSees();return cr7NsBVis(p)};
const cr7NsBGroup=orgPartnerGroup;orgPartnerGroup=function(p){return p&&p.id===CR7_NS_KOL?'Ecom':cr7NsBGroup(p)};   // the KOL TS is drafted and followed up by Admin Ecom (ops owner sa-ecom)
/* F2 · who asks: Tester = Sales / Admin / Manager of MT or TT (own stores) · KOL / Affiliate = Marcom */
function cr7NsGroup(){return orgSessionGroup()||((typeof cr7Rep==='function'&&cr7Rep())||{}).group||null}
function cr7NsCanRequest(type){if(!session||!workIdentityValid()||!fuCan('order.create'))return false;const r=session.role;
 if(cr7NsIsKol(type))return['marcom','director','admin'].includes(r);if(['director','admin'].includes(r))return true;
 return['salesRep','salesAdmin','manager'].includes(r)&&cr7NsGroup()===(type==='testerTT'?'TT':'MT')}
function cr7NsStores(type){const ty=type==='testerTT'?'TT':'MT';return db.partners.filter(p=>p.type===ty&&visiblePartner(p)&&!(typeof cr7IsDirect==='function'&&cr7IsDirect(p)))}
function cr7NsOpenSale(pid){return db.orders.filter(o=>o.partner===pid&&liveOrder(o)&&!cr7IsNs(o)&&!cr7OutOfWh(o)&&[1,2,3].includes(cr7Stage(o)))}
function cr7NsRequest(v){v=v||{};const type=v.type;if(!CR7_NS_TYPES.includes(type)||!cr7NsCanRequest(type))return{ok:false,error:'denied'};
 const lines=(v.lines||[]).map(l=>({sku:String(l.sku||''),qty:Number(l.qty),price:0,lineType:'tester'})).filter(l=>l.sku&&l.qty>0);
 if(!lines.length||lines.some(l=>!opsMaster(l.sku)||!Number.isSafeInteger(l.qty)||l.qty>1e5))return{ok:false,error:'cr7DraftBad'};
 const campaign=String(v.campaign||'').trim().slice(0,120);if(!campaign)return{ok:false,error:'required'};
 const extra={kind:'nonsale',nsType:type,campaign,prBox:!!v.prBox,tags:['NS']};let pid;
 if(cr7NsIsKol(type)){const name=String(v.name||'').trim();if(!name)return{ok:false,error:'required'};pid=cr7NsPartner().id;Object.assign(extra,{customer:name.slice(0,80),salesOwner:'Marcom'})}
 else{pid=v.partner;if(!cr7NsStores(type).some(p=>p.id===pid))return{ok:false,error:'denied'}}
 if(v.phone)extra.phone=String(v.phone).trim().slice(0,30);if(v.address){extra.address=String(v.address).trim().slice(0,240);extra.billingAddress=extra.address}
 const open=cr7NsIsKol(type)?[]:cr7NsOpenSale(pid),o=cr7NewOrder(pid,lines,extra);orderEvent(o,'cr7EvNsReq',t('cr7Ns_'+type)+' · '+campaign+(open.length?' · ⚠ '+open.map(x=>x.id).join(', '):''));persist();
 return{ok:true,order:o,warn:open.length?'cr7NsUseLine':null,open:open.map(x=>x.id)}}
/* F3 · Draft TS: recipient address + purpose · every line is free (price 0) · Submit checks the non-sale pool + stock */
const cr7NsBDraftSave=cr7DraftSave;cr7DraftSave=function(o,draft){if(cr7IsNs(o)){if(!String(o.address||'').trim()||!String(o.campaign||'').trim())return{ok:false,error:'cr7NsNeedAddr'};
 if(draft&&Array.isArray(draft.lines))draft=Object.assign({},draft,{lines:draft.lines.map(l=>Object.assign({},l,{price:0,lineType:'tester'}))})}return cr7NsBDraftSave(o,draft)};
const cr7NsBCheck=cr7CheckRows;cr7CheckRows=function(o,lines){const rows=cr7NsBCheck(o,lines);if(!cr7IsNs(o))return rows;
 return rows.map(r=>{const q=cr7NsFree(o,r.sku),avail=Math.min(r.avail,q);return Object.assign({},r,{quota:q,avail,res:!r.active?'fail':avail>=r.need?'pass':avail>0?'partial':'fail'})})};
const cr7NsBHold=cr7Hold;cr7Hold=function(o,why){const made=cr7NsBHold(o,why);if(cr7IsNs(o)&&o.nsType)(made||[]).forEach(h=>{h.kind='nonsale';h.nonsaleType=o.nsType});return made};
/* F4 · approval in rounds: Tester → Sales Manager (nonsale.approve.tester) · KOL / Affiliate → Marcom Lead (nonsale.approve.kol) · pass = locked + TS */
function cr7NsCanApprove(o){return!!o&&!!session&&fuCan(cr7NsIsKol(o.nsType)?'nonsale.approve.kol':'nonsale.approve.tester',o.partner)}
function cr7NsValue(o){return getOrderLines(o).reduce((s,l)=>s+(+l.qty||0)*cr7ListPrice(l.sku),0)}
function cr7NsCell(o){return `${t('cr7Ns_'+o.nsType)}${o.prBox?' <span class="pill warn" data-cr7-prbox>📦 PR Box</span>':''}<br><small>${esc(o.campaign||'')}</small>`}
function cr7NsReady(o){return cr7IsNs(o)&&liveOrder(o)&&!orderDoc(o)&&cr7SubmitOk(o)&&!o.acctReturned&&cr7Stage(o)===2}
function cr7NsApprove(o){if(!cr7IsNs(o)||!canAccessOrder(o)||!cr7NsCanApprove(o))return{ok:false,error:'denied'};if(o.cr7By&&o.cr7By===cr7Uid())return{ok:false,error:'cr7NsSelf'};if(!cr7NsReady(o))return{ok:false,error:'cr7NotStage2'};
 cr7Lock(o.id,'nonsale');o.cr7NsOk={by:cr7Uid(),role:session.role,at:Date.now()};orderEvent(o,'cr7EvNsOk',t('cr7Ns_'+o.nsType));const r=cr7SysIssue(o,'TS',session.role);if(r.ok&&r.doc)r.doc.tsValue=cr7NsValue(o);persist();return r}
const cr7NsBIssue=cr7Issue;cr7Issue=function(o){if(cr7IsNs(o))return{ok:false,error:'cr7NsNeedOk'};return cr7NsBIssue(o)};
const cr7NsBRqTabs=cr7RqTabs;cr7RqTabs=function(){const T=cr7NsBRqTabs();if(session&&(fuCan('nonsale.approve.tester')||fuCan('nonsale.approve.kol'))&&!T.includes('nonsale'))T.push('nonsale');return T};
const cr7NsBRqIn=cr7RqIn;cr7RqIn=function(o,tab){if(tab==='nonsale')return!!o&&canAccessOrder(o)&&cr7NsReady(o)&&cr7NsCanApprove(o)&&!cr7Jobs(o).some(j=>j.status==='stuck');if(cr7IsNs(o))return false;return cr7NsBRqIn(o,tab)};
const cr7NsBRqApprove=cr7RqApprove;cr7RqApprove=function(ids,tab){if(tab!=='nonsale')return cr7NsBRqApprove(ids,tab);if(!cr7RqTabs().includes(tab))return{ok:false,error:'denied'};let count=0;const errors=[];
 (ids||[]).forEach(id=>{const o=db.orders.find(x=>x.id===id);if(!cr7RqIn(o,tab))return errors.push(id);const r=cr7NsApprove(o);if(r.ok||r.error==='cr7Stuck'){o.cr7Review={tab,by:cr7Uid(),at:Date.now()};count++}else errors.push(id)});
 persist();return{ok:!errors.length,count,errors}};
const cr7NsBPlan=orderActionPlan;orderActionPlan=function(o){if(cr7NsReady(o))return cr7NsCanApprove(o)&&!(o.cr7By&&o.cr7By===cr7Uid())?{action:'cr7NsOk',label:'cr7NsOkBtn',reason:'cr7IssueWhy',allowed:true}:{action:null,label:'cr7WaitNs',reason:'cr7IssueWhy'};return cr7NsBPlan(o)};
const cr7NsBDo=cr7Do;cr7Do=function(id,action){if(action==='cr7NsOk'){const o=db.orders.find(x=>x.id===id),r=cr7NsApprove(o);render();cr7Refresh(id);return toast(r.ok?tp('cr7DocIssued',{no:r.no}):r.error==='cr7Stuck'?tp('cr7DocStuckMsg',{c:r.code}):t(r.error))}return cr7NsBDo(id,action)};
/* page · nonsale: requests (Tester · KOL / Affiliate) + the non-sale quota of this month */
function cr7NsCanSee(){return!!session&&workIdentityValid()&&(CR7_NS_TYPES.some(cr7NsCanRequest)||cr7NsCanSet()||CR7_NS_TYPES.some(cr7NsCanOkQuota)||fuCan('nonsale.approve.tester')||fuCan('nonsale.approve.kol')||['ceo','warehouse','finance'].includes(session.role))}
function cr7NsTypesShown(){if(!session)return[];const r=session.role;if(['marcom','marcomLead'].includes(r))return['kol','affiliate'];if(['director','admin','ceo','finance','warehouse'].includes(r))return CR7_NS_TYPES;const g=cr7NsGroup();return g==='TT'?['testerTT']:g==='MT'?['testerMT']:g==='Ecom'?['kol','affiliate']:[]}
function cr7NsPage(){if(!cr7NsCanSee())return `<section class="panel"><div class="empty">${t('workDenied')}</div></section>`;
 const tester=['testerMT','testerTT'].some(cr7NsCanRequest),kol=cr7NsCanRequest('kol'),rows=db.orders.filter(o=>cr7IsNs(o)&&canAccessOrder(o));
 const next=o=>{const p=orderActionPlan(o);return p.action&&p.allowed?`<button type="button" class="primary" data-cr7-next="${esc(o.id)}" data-act="${p.action}">${t(p.label)}</button>`:p.label?`<span class="c5-wait">${t(p.label)}</span>`:''};
 const req=`<section class="panel" data-cr7-ns-list><div class="panelhead"><h2>${t('cr7NsReqs')}</h2><div class="tools">${tester?`<button type="button" class="primary" data-cr7-ns-new="tester">＋ ${t('cr7NsNewTester')}</button>`:''}${kol?`<button type="button" class="primary" data-cr7-ns-new="kol">＋ ${t('cr7NsNewKol')}</button>`:''}</div></div>
  ${opsTable([t('orderNo'),t('cr7NsType'),t('cr7NsTo'),t('cr7NsItems'),t('cr7NsValue'),t('actions')],rows.map(o=>`<tr data-cr7-ns-row="${esc(o.id)}"><td><button type="button" class="linkish" data-hm-order="${esc(o.id)}">${esc(o.id)}</button><br>${cr7StageChip(o)} ${cr7FlagChips(o)}</td><td>${cr7NsCell(o)}</td><td>${esc(o.customer||'')}<small>${esc(o.address||'—')}</small></td><td>${getOrderLines(o).map(l=>`${esc(l.sku)} × ${n(l.qty)}`).join('<br>')}</td><td class="num">${n(cr7NsValue(o))}</td><td>${next(o)}</td></tr>`))}</section>`;
 const types=cr7NsTypesShown(),skus=[...new Set(cr7NsQuota().filter(q=>types.includes(q.type)&&q.month===cr7HoldMonth()).map(q=>q.type+'|'+q.sku).concat(cr7Holds().filter(h=>h.kind==='nonsale'&&types.includes(h.nonsaleType)&&h.state!=='released').map(h=>h.nonsaleType+'|'+h.sku)))];
 const pend=cr7NsQuota().filter(q=>q.status==='pending'&&types.includes(q.type));
 const qt=`<section class="panel" data-cr7-ns-quota><div class="panelhead"><h2>${t('cr7NsQuota')} · ${esc(cr7HoldMonth())}</h2>${cr7NsCanSet()?`<button type="button" data-cr7-ns-set="1">＋ ${t('cr7NsSet')}</button>`:''}</div><div class="panelbody"><p class="small">${t('cr7NsQuotaNote')}</p></div>
  ${skus.length||pend.length?opsTable([t('cr7NsType'),'SKU',t('cr7NsQAppr'),t('cr7NsQHeld'),t('cr7NsQUsed'),t('cr7NsQFree'),t('cr7NsPending')],skus.map(k=>{const[ty,sku]=k.split('|'),q=cr7NsState(ty,sku),pq=pend.filter(x=>x.type===ty&&x.sku===sku);
   return `<tr data-cr7-ns-q="${esc(k)}"><td>${t('cr7Ns_'+ty)}</td><td><b>${esc(sku)}</b></td><td class="num">${n(q.approved)}</td><td class="num">${n(q.reserved+q.locked)}</td><td class="num">${n(q.used)}</td><td class="num"><b${q.free<0?' class="cr7-over"':''}>${n(q.free)}</b></td><td>${pq.map(x=>`<span class="pill warn">${n(x.qty)}</span>${cr7NsCanOkQuota(x.type)&&x.by!==cr7Uid()?` <button type="button" class="primary" data-cr7-ns-qok="${esc(x.id)}">${t('cr7NsApproveQ')}</button> <button type="button" data-cr7-ns-qno="${esc(x.id)}">${t('cr7NsRejectQ')}</button>`:''}`).join('<br>')||'—'}</td></tr>`}).concat(pend.filter(x=>!skus.includes(x.type+'|'+x.sku)).map(x=>`<tr data-cr7-ns-q="${esc(x.type+'|'+x.sku)}"><td>${t('cr7Ns_'+x.type)}</td><td><b>${esc(x.sku)}</b></td><td class="num">0</td><td class="num">0</td><td class="num">0</td><td class="num">0</td><td><span class="pill warn">${n(x.qty)}</span>${cr7NsCanOkQuota(x.type)&&x.by!==cr7Uid()?` <button type="button" class="primary" data-cr7-ns-qok="${esc(x.id)}">${t('cr7NsApproveQ')}</button> <button type="button" data-cr7-ns-qno="${esc(x.id)}">${t('cr7NsRejectQ')}</button>`:''}</td></tr>`))):`<div class="empty">${t('cr7NsNone')}</div>`}</section>`;
 return req+qt}
function cr7NsModal(kind){const types=kind==='kol'?['kol','affiliate'].filter(cr7NsCanRequest):['testerMT','testerTT'].filter(cr7NsCanRequest);if(!types.length)return toast(t('denied'));
 const sk=(db.productMaster||[]).filter(m=>m.active!==false).map(m=>m.sku),stores=types.flatMap(ty=>cr7NsStores(ty).map(p=>[ty,p]));
 showModal(`<form class="dialogbody" id="cr7NsForm"><div class="between"><h2>${t(kind==='kol'?'cr7NsNewKol':'cr7NsNewTester')}</h2><button type="button" data-close>×</button></div><div class="formgrid">
  ${kind==='kol'?`<label>${t('cr7NsType')}<select name="type">${types.map(ty=>`<option value="${ty}">${t('cr7Ns_'+ty)}</option>`).join('')}</select></label><label>${t('cr7NsRecipient')}<input name="name" required maxlength="80"></label><label>${t('cr7NsPhone')}<input name="phone" maxlength="30"></label>`
   :`<label>${t('cr7NsStore')}<select name="partner" data-cr7-ns-store>${stores.map(([ty,p])=>`<option value="${esc(p.id)}" data-type="${ty}">${esc(p.name)} · ${t('cr7Ns_'+ty)}</option>`).join('')}</select></label>`}
  <label class="full">${t('cr7NsAddr')}<input name="address" maxlength="240" required></label><label class="full">${t('cr7NsCampaign')}<input name="campaign" maxlength="120" required></label>
  <label>SKU<select name="sku">${sk.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('')}</select></label><label>${t('cr7NsQty')}<input type="number" name="qty" min="1" step="1" value="1" required></label>
  ${kind==='kol'?`<label class="full"><input type="checkbox" name="prBox"> ${t('cr7NsPrBox')}</label>`:''}</div><p class="err" data-cr7-ns-warn></p><p class="err" id="cr7NsErr"></p>
  <div class="dialogactions"><button type="button" data-close>${t('cancel')}</button><button type="submit" class="primary">${t('save')}</button></div></form>`);bindClose();
 const f=document.getElementById('cr7NsForm'),warn=()=>{const s=f.querySelector('[data-cr7-ns-store]');f.querySelector('[data-cr7-ns-warn]').textContent=s&&cr7NsOpenSale(s.value).length?'⚠ '+t('cr7NsUseLine'):''};
 const st=f.querySelector('[data-cr7-ns-store]');if(st){st.onchange=warn;warn()}
 f.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f)),type=kind==='kol'?v.type:(st.selectedOptions[0]||{}).dataset?.type;
  const r=cr7NsRequest({type,partner:v.partner,name:v.name,phone:v.phone,address:v.address,campaign:v.campaign,prBox:!!v.prBox,lines:[{sku:v.sku,qty:+v.qty}]});
  if(!r.ok){document.getElementById('cr7NsErr').textContent=t(r.error);return}closeCr7Modal();render();toast(t('cr7NsSent')+(r.warn?' · '+t(r.warn):''))}}
function cr7NsQuotaModal(){if(!cr7NsCanSet())return toast(t('denied'));const sk=(db.productMaster||[]).filter(m=>m.active!==false).map(m=>m.sku),types=cr7NsTypesShown().length?cr7NsTypesShown():CR7_NS_TYPES;
 showModal(`<form class="dialogbody" id="cr7NsQForm"><div class="between"><h2>${t('cr7NsSet')} · ${esc(cr7HoldMonth())}</h2><button type="button" data-close>×</button></div><div class="formgrid"><label>${t('cr7NsType')}<select name="type">${types.map(ty=>`<option value="${ty}">${t('cr7Ns_'+ty)}</option>`).join('')}</select></label>
  <label>SKU<select name="sku">${sk.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('')}</select></label><label>${t('cr7NsQty')}<input type="number" name="qty" min="1" step="1" required></label></div><p class="err" id="cr7NsQErr"></p>
  <div class="dialogactions"><button type="button" data-close>${t('cancel')}</button><button type="submit" class="primary">${t('save')}</button></div></form>`);bindClose();
 const f=document.getElementById('cr7NsQForm');f.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f)),r=cr7NsQuotaSet(v.type,v.sku,+v.qty);if(!r.ok){document.getElementById('cr7NsQErr').textContent=t(r.error);return}closeCr7Modal();render()}}
const cr7NsBVisit=workCanVisit;workCanVisit=function(v){if(v==='nonsale')return cr7NsCanSee();return cr7NsBVisit(v)};
const cr7NsBPageNs=page;page=function(){if(view==='nonsale')return cr7NsPage();return cr7NsBPageNs()};
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-cr7-ns-new],[data-cr7-ns-set],[data-cr7-ns-qok],[data-cr7-ns-qno],[data-cr7-ns-go]');if(!el)return;e.preventDefault();e.stopPropagation();const d=el.dataset;
 if(d.cr7NsGo){closeCr7Modal();return navigate('nonsale')}if(d.cr7NsNew)return cr7NsModal(d.cr7NsNew);if(d.cr7NsSet)return cr7NsQuotaModal();const r=cr7NsQuotaDecide(d.cr7NsQok||d.cr7NsQno,!!d.cr7NsQok);if(!r.ok)toast(t(r.error));render()},true);
/* quick link (orders page head · home for roles without the orders page) · PR Box / free-goods marks on rows and in the drawer */
const cr7NsBBindNs=bind;bind=function(){cr7NsBBindNs();if(!session)return;
 if(view==='nonsale'){const m=document.querySelector('.pagehead .heading .muted');if(m)m.textContent=t('cr7NsSub')}
 if((view==='orders'||(view==='overview'&&!workCanVisit('orders')))&&workCanVisit('nonsale')&&!document.querySelector('[data-cr7-go="nonsale"]')){const q=document.getElementById('cr7Quick'),b=`<button type="button" data-cr7-go="nonsale">🎁 ${t('cr7NsQuick')}</button>`;
  if(q)q.insertAdjacentHTML('beforeend',b);else{const host=document.querySelector('.content > .pagehead');if(host)host.insertAdjacentHTML('beforeend',`<div class="cr7-quick" id="cr7Quick">${b}</div>`)}}
 if(['orders','shipping','payments'].includes(view))document.querySelectorAll('#page tbody .order-id-link[data-order]').forEach(a=>{const o=db.orders.find(x=>x.id===a.dataset.order);if(!cr7IsNs(o)||a.parentElement.querySelector('[data-cr7-ns]'))return;
  a.insertAdjacentHTML('afterend',` <span class="pill" data-cr7-ns="${o.nsType}">🎁 ${t('cr7Ns_'+o.nsType)}</span>${o.prBox?` <span class="pill warn" data-cr7-prbox>📦 PR Box</span>`:''}`)})};
if(typeof cr6OrderHTML==='function'){const cr7NsBOrderHTML=cr6OrderHTML;cr6OrderHTML=function(o,back){let h=cr7NsBOrderHTML(o,back);if(!cr7IsNs(o))return h;
 const info=`<div class="cr7-po-info" data-cr7-ns-info="${esc(o.nsType)}"><small>🎁 ${t('nonsale')} · ${t('cr7Ns_'+o.nsType)} · ${esc(o.campaign||'')} · ${t('cr7NsValue')} <b>${n(cr7NsValue(o))}</b>${o.prBox?` · <span class="pill warn" data-cr7-prbox>📦 ${t('cr7NsPrBox')}</span>`:''}</small></div>`;
 return h.includes('<div class="cr6-acts">')?h.replace('<div class="cr6-acts">',info+'<div class="cr6-acts">'):info+h}}
/* F6 · the old stock issue: PR / sample are not offered for new requests (existing ones stay readable / approvable) */
if(typeof issueForm==='function'){const cr7NsBIssueForm=issueForm;issueForm=function(){cr7NsBIssueForm();const s=document.querySelector('#opsForm select[name="type"]');if(!s)return;
 [...s.options].forEach(op=>{if(['pr','sample'].includes(op.value))op.remove()});s.closest('label')?.insertAdjacentHTML('afterend',`<p class="small full" data-cr7-issue-ns><button type="button" class="text-link" data-cr7-ns-go="1">${t('cr7IssueUseNs')}</button></p>`)}}
/* ================================================================ CR-07g · shipping (Stage 4–6): pick / pack per document · Shippop booking (mock B-3) · webhook · POD · overdue · SLA close + PO Ticket · document set
   documents that ship: IV · SO consignment · TS · Marketplace (imported) → WMS pick / pack (FEFO lots + weight) → consign / free goods: goods out = Q-used → booking → webhook picked up (5) → POD (6) → close when the document set is complete */
Object.assign(dict.th,{cr7BookBtn:'จองรอบรถ',cr7BookSel:'จองรอบรถ',cr7BookManual:'จองเอง',cr7BookDone:'จองรถแล้ว {n} รายการ',cr7BookFailMsg:'จองไม่สำเร็จ {n} รายการ — จองใหม่ หรือ "จองเอง"',cr7BookNone:'ไม่มีออเดอร์ที่แพ็กแล้วรอจองรถ',
 cr7Courier:'Courier',cr7Label:'ใบปะหน้า',cr7Pickup:'วันรับของ',cr7GoodsOut:'ยืนยันของออกคลัง',cr7EvGoodsOut:'ของออกคลัง',cr7EvBook:'จองรถ Shippop',cr7EvBookFail:'จองรถไม่สำเร็จ',cr7EvBookManual:'จองเอง (กรอก Tracking)',
 cr7EvHook:'Shippop',cr7Hook_picked_up:'Courier รับของแล้ว',cr7Hook_in_transit:'ระหว่างทาง',cr7Hook_delivered:'ส่งสำเร็จ (POD)',cr7Hook_failed:'ส่งไม่สำเร็จ',cr7Hook_returned:'ตีกลับ',cr7HookNext:'จำลองสถานะขนส่ง',cr7HookDone:'ส่งสถานะขนส่งแล้ว {n} รายการ',
 cr7WaitPickup:'รอ Courier รับของ',cr7WaitPod:'รอส่งถึง (POD)',cr7DocSet:'ชุดเอกสาร',cr7DocMissing:'ยังขาด',cr7DsFind:'ค้นชุดเอกสาร',cr7DsFindPh:'PO Ref · SO · IV · TS · Tracking · CN',cr7DsNone:'ไม่พบชุดเอกสารของเลขนี้',
 cr7Ds_PO:'PO',cr7Ds_Order:'ออเดอร์',cr7Ds_Request:'คำขอ',cr7Ds_SO:'SO',cr7Ds_IV:'IV',cr7Ds_TS:'TS',cr7Ds_Tracking:'Tracking',cr7Ds_CN:'CN',cr7EvClosed:'ปิดออเดอร์ / SLA (POD + เอกสารครบ)',cr7EvTicket:'ส่งเลขเอกสาร + ปิด SLA กลับ PO Ticket',
 cr7NotClosed:'ส่งถึงแล้วแต่ยังปิดไม่ได้ — เอกสารขาด',cr7TrackNo:'เลข Tracking',cr7Lots:'ล็อต (FEFO)',cr7EvReturnAuto:'เปิดรายการรับคืนอัตโนมัติ (ส่งไม่สำเร็จ)',cr7ShipQuick:'รอจองรถ',cr7Weight:'น้ำหนัก (กก.)',cr7Fl_closedOk:'ปิด SLA แล้ว'});
Object.assign(dict.en,{cr7BookBtn:'Book pickup',cr7BookSel:'Book pickup',cr7BookManual:'Book manually',cr7BookDone:'{n} booked',cr7BookFailMsg:'{n} not booked — try again or "Book manually"',cr7BookNone:'No packed orders waiting for a booking',
 cr7Courier:'Courier',cr7Label:'Label',cr7Pickup:'Pickup date',cr7GoodsOut:'Confirm goods out',cr7EvGoodsOut:'Goods out',cr7EvBook:'Shippop booking',cr7EvBookFail:'Booking failed',cr7EvBookManual:'Booked manually (tracking entered)',
 cr7EvHook:'Shippop',cr7Hook_picked_up:'Picked up by the courier',cr7Hook_in_transit:'In transit',cr7Hook_delivered:'Delivered (POD)',cr7Hook_failed:'Delivery failed',cr7Hook_returned:'Returned to sender',cr7HookNext:'Simulate carrier status',cr7HookDone:'Carrier status sent for {n}',
 cr7WaitPickup:'Waiting for the courier',cr7WaitPod:'Waiting for delivery (POD)',cr7DocSet:'Document set',cr7DocMissing:'Missing',cr7DsFind:'Find a document set',cr7DsFindPh:'PO Ref · SO · IV · TS · Tracking · CN',cr7DsNone:'No document set has this number',
 cr7Ds_PO:'PO',cr7Ds_Order:'Order',cr7Ds_Request:'Request',cr7Ds_SO:'SO',cr7Ds_IV:'IV',cr7Ds_TS:'TS',cr7Ds_Tracking:'Tracking',cr7Ds_CN:'CN',cr7EvClosed:'Order / SLA closed (POD + documents complete)',cr7EvTicket:'Document numbers + SLA closed sent to PO Ticket',
 cr7NotClosed:'Delivered but not closed — documents missing',cr7TrackNo:'Tracking no.',cr7Lots:'Lots (FEFO)',cr7EvReturnAuto:'Return opened automatically (delivery failed)',cr7ShipQuick:'Waiting for booking',cr7Weight:'Weight (kg)',cr7Fl_closedOk:'SLA closed'});

/* SH1 · the document a shipment runs on (none = not in the pick queue) */
function cr7ShipNo(o){if(!o)return null;const d=orderDoc(o);if(d){if(d.invoice)return d.invoice;if(d.docType==='SO-consign'&&d.so)return d.so;if(d.docType==='TS')return d.tsNo||d.so||null;return null}
 return typeof cr7IsMarket==='function'&&cr7IsMarket(o)&&liveOrder(o)&&cr7OrderHolds(o.id,true).length?(o.externalId||o.sourceKey||o.id):null}
function cr7ShipModel(o){return!!o&&cr7Kind(o)!=='marketplace'&&(!!o.draft||cr7Kind(o)==='nonsale')}   // Marketplace: picked / packed here · booking + tracking stay with the Platform (07e label)
function cr7ShipCan(o){return!!session&&!!o&&canAccessOrder(o)&&fuCan('handover.create',o.partner)}
/* pick / pack: SO consign · TS · Marketplace follow the WMS queue like an IV (no IV needed) */
const cr7GReason=fuReason;fuReason=function(o){if(!o||['cancelled','returned'].includes(o.status))return cr7GReason(o);const no=cr7ShipNo(o),d=orderDoc(o);if(!no||(d&&d.invoice))return cr7GReason(o);
 const c=fuCarrier(o);if(c&&c.status!=='delivered')return'carrierIssue';if(o.ship==='delivered'||o.status==='completed')return null;if(o.ship==='shipped')return'trackingWait';
 const w=fuWMS(o);if(w&&w.status==='exception')return'wmsIssue';if(!fuReady(o))return'wmsWait';return fuManifestFor(o.id)&&fuManifestFor(o.id).status==='draft'?'draftHandover':'handoverWait'};
/* SH2 · FEFO lots + weight / size on the WMS record (pick.confirmed) */
function cr7Fefo(sku,qty){const out=[];let left=qty;(db.lots||[]).filter(l=>l.sku===sku&&l.qty>0).sort((a,b)=>String(a.expiry).localeCompare(String(b.expiry))).forEach(l=>{if(left<=0)return;const q=Math.min(left,l.qty);out.push({lot:l.lot,exp:l.expiry,qty:q});left-=q});if(left>0)out.push({lot:'',exp:'',qty:left});return out}
const cr7GWmsIn=fuWMSReceive;fuWMSReceive=function(v){const r=cr7GWmsIn(v),o=r&&r.ok&&v&&db.orders.find(x=>x.id===v.orderId);if(o&&cr7ShipModel(o)&&!o.shippop&&/^WMS-TRACK-/.test(o.tracking||''))o.tracking='';   // CR-07: the tracking no. comes from the booking (the WMS placeholder stays on the pick record only)
const cr7GCarrier=fuReceiveCarrier;fuReceiveCarrier=function(v){const o=v&&db.orders.find(x=>x.id===v.orderId);if(o&&!o.tracking&&!o.shippop&&cr7ShipModel(o)&&v.tracking&&v.tracking===(fuWMS(o)||{}).tracking&&fuManifestFor(o.id)?.status==='confirmed')o.tracking=v.tracking;return cr7GCarrier(v)};   // the v1.6 handover → carrier path still works for a CR-07 order (it then keeps the WMS tracking no.)
 if(r&&r.ok&&r.record&&v&&v.status==='ready'){r.record.lots=r.record.items.map(l=>({sku:l.sku,lots:cr7Fefo(l.sku,l.qty)}));r.record.dims=r.record.dims||'30×20×'+Math.min(60,10+r.record.items.reduce((s,l)=>s+l.qty,0))+' cm'}return r};
/* consignment / free goods: goods out of the warehouse = Q-used (cut "out") */
const cr7GOut=cr7OutOfWh;cr7OutOfWh=function(o){return!!(o&&o.goodsOutAt)||cr7GOut(o)};
function cr7GoodsOut(o){if(!cr7ShipCan(o))return{ok:false,error:'denied'};if(!liveOrder(o)||!cr7ShipNo(o)||!fuReady(o)||o.goodsOutAt||['shipped','delivered'].includes(o.ship))return{ok:false,error:'fuWMSRequired'};
 o.goodsOutAt=Date.now();orderEvent(o,'cr7EvGoodsOut',cr7ShipNo(o));if(CR7_CUT[cr7Kind(o)]==='out')cr7Use(o.id,getOrderLines(o),'goods out');persist();return{ok:true}}
/* SH3 · Shippop mock (Appendix B-3): ADDRESS_INVALID (permanent) · NO_COURIER (temporary) · own queue (a stuck booking is bookFail, not docStuck) */
const CR7_SP_MODES=['ok','transient','down','permanent'];
function cr7SpMode(){const m=cr7Mock();if(!CR7_SP_MODES.includes(m.shippop))m.shippop='ok';return m.shippop}
function cr7SetShipMode(m){if(!session||!['admin','warehouse','director'].includes(session.role))return{ok:false,error:'denied'};if(!CR7_SP_MODES.includes(m))return{ok:false,error:'required'};const b=cr7SpMode();db.cr7Mock.shippop=m;opsAudit('cr7ModeAudit','Shippop',[],{mode:b},{mode:m});persist();return{ok:true}}
function cr7Shippop(cmd,p,tryNo){const m=cr7SpMode();if(m==='permanent')return{ok:false,code:'ADDRESS_INVALID',transient:false};if(m==='down'||(m==='transient'&&tryNo<3))return{ok:false,code:'NO_COURIER',transient:true};
 db.cr7SpSeq=(db.cr7SpSeq||0)+1;const no='SP'+dateKey(Date.now()).replaceAll('-','').slice(2)+String(db.cr7SpSeq).padStart(5,'0');return{ok:true,no,courier:'Flash Express',label:'shippop-label-'+no+'.pdf',pickup:dateKey(Date.now()+864e5)}}
function cr7SpSend(cmd,payload,key,orderId){db.cr7ShipQueue||=[];let j=db.cr7ShipQueue.find(x=>x.key===key);if(j&&j.status==='done')return{ok:true,job:j,res:j.result,already:true};
 if(!j){j={id:'SQ-'+String(db.cr7ShipQueue.length+1).padStart(4,'0'),key,cmd,orderId:orderId||'',payload:structuredClone(payload),status:'queued',tries:0,log:[],time:Date.now(),actor:session?.role||''};db.cr7ShipQueue.push(j)}
 for(let i=1;i<=3;i++){j.tries++;const r=cr7Shippop(cmd,payload,i);j.log.push({at:Date.now(),try:j.tries,ok:r.ok,code:r.code||'',no:r.no||''});if(r.ok){j.status='done';j.result=r;j.error='';return{ok:true,job:j,res:r}}j.error=r.code;if(!r.transient)break}
 j.status='stuck';return{ok:false,job:j,error:j.error}}
function cr7Bookable(o){return!!o&&cr7ShipModel(o)&&liveOrder(o)&&!!cr7ShipNo(o)&&fuReady(o)&&!o.shippop&&!['shipped','delivered'].includes(o.ship)&&!(CR7_CUT[cr7Kind(o)]==='out'&&!o.goodsOutAt)}
function cr7SetTracking(o,no,courier){o.tracking=no;o.carrier=courier;const w=fuWMS(o);if(w){w.tracking=no;w.carrier=courier}}
function cr7Book(ids){let count=0;const failed=[],errors=[];
 (ids||[]).forEach(id=>{const o=db.orders.find(x=>x.id===id);if(!cr7ShipCan(o)||!cr7Bookable(o))return errors.push(id);const w=fuWMS(o),n=o.cr7BookTry||1;
  const r=cr7SpSend('booking.create',{orderId:o.id,dest:o.address||'',weightGrams:w.weightGrams,dims:w.dims||'',cod:false,courierPref:'cheapest'},'booking.create:'+o.id+':'+n,o.id);
  if(r.ok){o.shippop={no:r.res.no,courier:r.res.courier,label:r.res.label,pickup:r.res.pickup,at:Date.now(),job:r.job.id};cr7SetTracking(o,r.res.no,r.res.courier);delete o.bookFail;orderEvent(o,'cr7EvBook',r.res.courier+' · '+r.res.no);count++}
  else{o.bookFail={code:r.error,at:Date.now(),try:n};o.cr7BookTry=n+1;orderEvent(o,'cr7EvBookFail',r.error);failed.push(id)}});
 persist();return{ok:!failed.length&&!errors.length,count,failed,errors}}
function cr7BookManual(id,courier,no){const o=db.orders.find(x=>x.id===id);if(!cr7ShipCan(o))return{ok:false,error:'denied'};courier=String(courier||'').trim();no=String(no||'').trim();
 if(!liveOrder(o)||!cr7ShipNo(o)||!fuReady(o)||['shipped','delivered'].includes(o.ship)||!opsSafeText(courier,80)||!opsSafeText(no,80))return{ok:false,error:'required'};
 if(db.orders.some(x=>x.id!==o.id&&liveOrder(x)&&x.tracking===no))return{ok:false,error:'fuSourceConflict'};
 o.shippop={no,courier,manual:true,at:Date.now()};cr7SetTracking(o,no,courier);delete o.bookFail;orderEvent(o,'cr7EvBookManual',courier+' · '+no);persist();return{ok:true}}
/* SH4 · Shippop webhook: picked_up → 5 · in_transit · delivered (POD) → 6 · failed / returned → deliveryFail + a return opened (07i inspects) */
const CR7_HOOK=['picked_up','in_transit','delivered','failed','returned'];
function cr7Hook(v){v=v||{};const o=db.orders.find(x=>x.shippop&&x.shippop.no===v.trackingNo);if(!o||!CR7_HOOK.includes(v.status))return{ok:false,error:'fuBadSource'};
 db.cr7Hooks||=[];const id=v.trackingNo+':'+v.status;if(db.cr7Hooks.some(h=>h.id===id))return{ok:true,already:true};const at=Date.now();db.cr7Hooks.push({id,orderId:o.id,status:v.status,at,podAt:v.podAt||null,reason:v.reason||''});
 if(!liveOrder(o)&&o.status!=='completed')return{ok:true,ignored:true};
 if(['picked_up','in_transit','delivered'].includes(v.status)&&!['shipped','delivered'].includes(o.ship)){o.ship='shipped';o.status='processing';o.shippedAt=at}
 if(v.status==='in_transit')o.transitAt=at;
 if(v.status==='delivered'&&o.ship!=='delivered'){o.ship='delivered';o.deliveredAt=v.podAt||at;o.pod={at:o.deliveredAt,by:'shippop',no:v.trackingNo};delete o.deliveryFail}
 if(['failed','returned'].includes(v.status)&&o.ship!=='delivered'){o.deliveryFail={status:v.status,reason:String(v.reason||'').slice(0,200),at};
  if(!(db.returns||[]).some(r=>r.orderId===o.id&&r.status!=='rejected')){db.returns||=[];const r={id:opsId('RMA'),orderId:o.id,partner:o.partner,reason:'deliveryFail · '+(v.reason||t('cr7Hook_'+v.status)),status:'requested',lines:fuItems(o).map(l=>({sku:l.sku,qty:l.qty,good:null,damaged:null})),time:at,actorId:'shippop',actorName:'Shippop webhook',auto:'deliveryFail'};db.returns.push(r);orderEvent(o,'cr7EvReturnAuto',r.id)}}
 const ev={key:'cr7EvHook',detail:t('cr7Hook_'+v.status)+' · '+v.trackingNo};o.events||=[];o.events.push({id:'EV-'+at+'-'+o.events.length,key:ev.key,detail:ev.detail,actor:'system',time:at});db.logs.unshift({event:ev.key,ref:o.id+' · '+ev.detail,actor:'system',time:at});
 o.cr7HookLast=v.status;if(v.status==='delivered')cr7TryClose(o);persist();return{ok:true,stage:cr7Stage(o)}}
function cr7HookCan(){return!!session&&['admin','warehouse','director'].includes(session.role)}
function cr7HookNext(id){if(!cr7HookCan())return{ok:false,error:'denied'};const o=db.orders.find(x=>x.id===id);if(!o||!o.shippop)return{ok:false,error:'required'};const seq=['picked_up','in_transit','delivered'],i=seq.indexOf(o.cr7HookLast);if(i>=2||o.deliveryFail)return{ok:false,error:'required'};
 return cr7Hook({trackingNo:o.shippop.no,status:seq[i+1],podAt:seq[i+1]==='delivered'?Date.now():null})}
/* SH5 · due date: PO due (MT) / agreed date · others = order date + delivery lead days of the partner (3) — orders of the CR-07 model */
const cr7GDue=cr7Due;cr7Due=function(o){const d=cr7GDue(o);if(d||!o||!(o.draft||o.submit||o.cr7By||cr7Kind(o)==='marketplace'))return d;const p=partner(o.partner)||{},lead=+(p.delivery_lead_days||p.leadDays)||3;return dateKey((o.time||Date.now())+lead*864e5)};
const cr7GFlagRoles=cr7FlagRoles;cr7FlagRoles=function(k,o){const r=cr7GFlagRoles(k,o);return k==='overdue'?[...new Set(r.concat(['manager','director']))]:r};
/* SH6 · document set per kind · close at POD when complete · MT: numbers + SLA closed back to PO Ticket (B-1) */
const CR7_DS_NEED={'mt-outright':['PO','IV','Tracking'],'mt-consign':['PO','SO','Tracking'],tt:['Order','IV','Tracking'],direct:['Order','IV','Tracking'],online:['Order','SO','IV','Tracking'],nonsale:['Request','TS','Tracking'],marketplace:['Order','Tracking']};
function cr7DocSet(o){const d=orderDoc(o)||{},k=cr7Kind(o),cn=(db.returns||[]).filter(r=>r.orderId===o.id&&r.creditNo).map(r=>r.creditNo);
 const has={PO:o.externalId||(o.draft&&o.draft.ref)||'',Order:o.id,Request:o.id,SO:d.docType==='TS'?'':(d.soNo||d.so||''),IV:d.invoice||'',TS:d.tsNo||'',Tracking:(o.shippop&&o.shippop.no)||o.tracking||'',CN:cn.join(', ')};
 const need=CR7_DS_NEED[k]||['Order','Tracking'],order=['PO','Request','Order','SO','IV','TS','Tracking','CN'],types=order.filter(x=>need.includes(x)||(has[x]&&!['Order','Request'].includes(x)));
 return{kind:k,need,items:types.map(x=>({type:x,no:has[x]||'',need:need.includes(x)})),missing:need.filter(x=>!has[x])}}
let cr7GClosing=false;
function cr7TryClose(o){if(!o||['completed','cancelled','returned'].includes(o.status)||o.ship!=='delivered')return{ok:false};const ds=cr7DocSet(o);
 if(ds.missing.length){const was=(o.cr7Missing||[]).join();o.cr7Missing=ds.missing;if(was!==ds.missing.join())orderEvent(o,'cr7NotClosed',ds.missing.map(x=>t('cr7Ds_'+x)).join(', '));return{ok:false,missing:ds.missing}}
 delete o.cr7Missing;o.status='completed';o.cr7Closed={at:Date.now(),by:'pod'};orderEvent(o,'cr7EvClosed',ds.items.filter(x=>x.no).map(x=>x.type+' '+x.no).join(' · '));
 if(o.poTicket){const k=cr7PoTickets().find(x=>x.id===o.poTicket);if(k){k.out||=[];ds.items.filter(x=>['SO','IV','Tracking','CN'].includes(x.type)&&x.no).forEach(x=>k.out.push({event:'ticket.docLinked',ticketId:k.id,docType:x.type,docNo:x.no,at:Date.now()}));
  k.out.push({event:'ticket.slaClosed',ticketId:k.id,closedBy:'pod',closedAt:Date.now(),docs:ds.items.filter(x=>x.no)});k.slaClosed={by:'pod',at:Date.now(),orderId:o.id};orderEvent(o,'cr7EvTicket',k.id)}}
 return{ok:true}}
const cr7GPersist=persist;persist=function(...a){if(!cr7GClosing&&typeof db!=='undefined'&&db&&Array.isArray(db.orders)){cr7GClosing=true;try{db.orders.forEach(o=>{if(o.cr7Missing&&o.ship==='delivered'&&o.status!=='completed'&&!cr7DocSet(o).missing.length)cr7TryClose(o)})}catch(e){console.error(e)}finally{cr7GClosing=false}}return cr7GPersist(...a)};
/* SH7 · find a set by any number in it */
function cr7DsFind(q){q=String(q||'').trim().toLowerCase();if(q.length<3)return[];return db.orders.filter(o=>canAccessOrder(o)&&(orderDoc(o)||o.tracking||o.externalId)&&cr7DocSet(o).items.some(x=>x.no&&String(x.no).toLowerCase().split(', ').includes(q)))}
function cr7DsHTML(o,big){const ds=cr7DocSet(o);return `<div class="cr7-docset" data-cr7-docset="${esc(o.id)}"><small><b>${t('cr7DocSet')}</b>${o.cr7Closed?` · <span class="pill good" data-cr7-closed>✓ ${t('cr7Fl_closedOk')}</span>`:''}</small><div class="cr7-ds-items">${ds.items.map(x=>x.no?`<button type="button" class="pill${x.need?'':' muted'}" data-cr7-ds-go="${esc(String(x.no).split(', ')[0])}" data-cr7-ds-type="${x.type}">${t('cr7Ds_'+x.type)} ${esc(x.no)}</button>`:`<span class="pill warn" data-cr7-ds-miss="${x.type}">${t('cr7DocMissing')} ${t('cr7Ds_'+x.type)}</span>`).join(' ')}</div>${o.shippop?`<small>${t('cr7Courier')} ${esc(o.shippop.courier)}${o.shippop.label?` · ${t('cr7Label')} ${esc(o.shippop.label)}`:''}${o.shippop.pickup?` · ${t('cr7Pickup')} ${esc(o.shippop.pickup)}`:''}</small>`:''}${big&&fuWMS(o)&&fuWMS(o).lots?`<small>${t('cr7Lots')}: ${fuWMS(o).lots.map(l=>esc(l.sku)+' '+l.lots.map(x=>esc(x.lot||'—')+'×'+n(x.qty)).join(', ')).join(' · ')}</small>`:''}</div>`}
let cr7DsQ='';
/* next step for the CR-07 model at Stage 3–5 */
const cr7GPlan=orderActionPlan;orderActionPlan=function(o){if(!o||!liveOrder(o)||!cr7ShipModel(o)||!cr7ShipNo(o))return cr7GPlan(o);
 if(o.ship==='shipped')return{action:null,label:o.deliveryFail?'cr7Fl_deliveryFail':'cr7WaitPod',reason:'cr7IssueWhy'};if(o.ship==='delivered')return cr7GPlan(o);
 if(!fuReady(o))return{action:'fuWMS',label:'fuWMS',reason:'fuWMSOnly',allowed:fuCan('operations.view')};
 if(CR7_CUT[cr7Kind(o)]==='out'&&!o.goodsOutAt)return{action:'cr7GoodsOut',label:'cr7GoodsOut',reason:'cr7IssueWhy',allowed:cr7ShipCan(o)};
 if(!o.shippop)return o.bookFail?{action:'cr7BookManual',label:'cr7BookManual',reason:'cr7IssueWhy',allowed:cr7ShipCan(o)}:{action:'cr7Book',label:'cr7BookBtn',reason:'cr7IssueWhy',allowed:cr7ShipCan(o)};
 return{action:null,label:'cr7WaitPickup',reason:'cr7IssueWhy'}};
function cr7BookManualModal(id){const o=db.orders.find(x=>x.id===id);if(!cr7ShipCan(o))return toast(t('denied'));
 showModal(`<form class="dialogbody" id="cr7BmForm"><div class="between"><h2>${t('cr7BookManual')} · ${esc(id)}</h2><button type="button" data-close>×</button></div>${o.bookFail?`<p class="pill warn">${t('cr7Fl_bookFail')} · ${esc(o.bookFail.code)}</p>`:''}<div class="formgrid"><label>${t('cr7Courier')}<select name="courier">${['Flash Express','J&T Express','KEX','Thailand Post'].map(c=>`<option>${c}</option>`).join('')}</select></label><label>${t('cr7TrackNo')}<input name="no" maxlength="80" required></label></div><p class="err" id="cr7BmErr"></p>
  <div class="dialogactions"><button type="button" id="cr7BmRetry">${t('cr7BookBtn')}</button><button type="button" data-close>${t('cancel')}</button><button type="submit" class="primary">${t('save')}</button></div></form>`);bindClose();
 const f=document.getElementById('cr7BmForm');document.getElementById('cr7BmRetry').onclick=()=>{const r=cr7Book([id]);closeCr7Modal();render();cr7Refresh(id);toast(r.count?tp('cr7BookDone',{n:r.count}):tp('cr7BookFailMsg',{n:1}))};
 f.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f)),r=cr7BookManual(id,v.courier,v.no);if(!r.ok){document.getElementById('cr7BmErr').textContent=t(r.error);return}closeCr7Modal();render();cr7Refresh(id)}}
function cr7BookModal(){const os=scopedOrders().filter(o=>cr7Bookable(o)&&cr7ShipCan(o));if(!os.length)return toast(t('cr7BookNone'));
 showModal(`<form class="dialogbody" id="cr7BkForm"><div class="between"><h2>${t('cr7BookSel')} · Shippop</h2><button type="button" data-close>×</button></div><div class="tablewrap"><table><thead><tr><th></th><th>${t('orderNo')}</th><th>${t('customer')}</th><th>${t('cr7Weight')}</th></tr></thead><tbody>${os.map(o=>`<tr><td><input type="checkbox" checked data-cr7-bk="${esc(o.id)}" aria-label="${esc(o.id)}"></td><td>${esc(o.id)}<small>${esc(cr7ShipNo(o))}</small></td><td>${esc(o.customer||'')}</td><td class="num">${n(Math.round((fuWMS(o).weightGrams||0)/100)/10)}</td></tr>`).join('')}</tbody></table></div>
  <div class="dialogactions"><button type="button" data-close>${t('cancel')}</button><button type="submit" class="primary">${t('cr7BookSel')}</button></div></form>`);bindClose();
 const f=document.getElementById('cr7BkForm');f.onsubmit=e=>{e.preventDefault();const ids=[...f.querySelectorAll('[data-cr7-bk]:checked')].map(x=>x.dataset.cr7Bk);const r=cr7Book(ids);closeCr7Modal();render();toast(tp('cr7BookDone',{n:r.count})+(r.failed.length?' · '+tp('cr7BookFailMsg',{n:r.failed.length}):''))}}
const cr7GDo=cr7Do;cr7Do=function(id,action){const o=db.orders.find(x=>x.id===id);
 if(action==='cr7GoodsOut'&&o){const r=cr7GoodsOut(o);render();cr7Refresh(id);return toast(r.ok?t('success'):t(r.error))}
 if(action==='cr7Book'&&o){const r=cr7Book([id]);render();cr7Refresh(id);return toast(r.count?tp('cr7BookDone',{n:r.count}):tp('cr7BookFailMsg',{n:1}))}
 if(action==='cr7BookManual'&&o)return cr7BookManualModal(id);
 return cr7GDo(id,action)};
/* row step: at Stage 4 the booking step replaces the CR-06 "record / hand over" button for the CR-07 model */
if(typeof cr6RowSteps==='function'){const cr7GRow=cr6RowSteps;cr6RowSteps=function(...a){const r=cr7GRow(...a);document.querySelectorAll('#page tr [data-cr6-stage="ship"]').forEach(b=>{const o=db.orders.find(x=>x.id===b.dataset.id);if(o&&cr7ShipModel(o)&&cr7ShipNo(o)&&/^cr7/.test(orderActionPlan(o).action||''))b.remove()});return r}}
/* drawer: document set (+ lots · courier) · simulate carrier status (admin / warehouse) */
if(typeof cr6OrderHTML==='function'){const cr7GOrderHTML=cr6OrderHTML;cr6OrderHTML=function(o,back){let h=cr7GOrderHTML(o,back);if(!o||!(orderDoc(o)||o.shippop||o.tracking))return h;
 const add=cr7DsHTML(o,true)+(o.shippop&&cr7HookCan()&&liveOrder(o)&&o.cr7HookLast!=='delivered'&&!o.deliveryFail?`<p><button type="button" data-cr7-hook="${esc(o.id)}">🚚 ${t('cr7HookNext')}</button></p>`:'');
 return h.includes('<div class="cr6-acts">')?h.replace('<div class="cr6-acts">',add+'<div class="cr6-acts">'):h+add}}
/* shipping page head: book pickup (multi-select) · simulate carrier status · documents page: find a set */
const cr7GBind=bind;bind=function(){cr7GBind();if(!session)return;
 if(view==='shipping'&&!document.getElementById('cr7ShipQuick')&&fuCan('handover.create')){const k=scopedOrders().filter(o=>cr7Bookable(o)&&cr7ShipCan(o)).length,live=scopedOrders().filter(o=>o.shippop&&liveOrder(o)&&o.cr7HookLast!=='delivered'&&!o.deliveryFail).length;
  const host=document.querySelector('.content > .pagehead');if(host)host.insertAdjacentHTML('beforeend',`<div class="cr7-quick" id="cr7ShipQuick"><button type="button" data-cr7-book-sel="1">🚚 ${t('cr7BookSel')} <b>${n(k)}</b></button>${cr7HookCan()?`<button type="button" data-cr7-hook-all="1">📡 ${t('cr7HookNext')} <b>${n(live)}</b></button>`:''}</div>`)}
 if(view==='documents'&&!document.querySelector('[data-cr7-dsfind]')){const pg=document.getElementById('page');if(pg){const hits=cr7DsFind(cr7DsQ);
  pg.insertAdjacentHTML('beforeend',`<section class="panel" data-cr7-dsfind><div class="panelhead"><h2>${t('cr7DsFind')}</h2></div><div class="panelbody"><input type="search" data-cr7-dsq value="${esc(cr7DsQ)}" placeholder="${t('cr7DsFindPh')}" aria-label="${t('cr7DsFind')}">${cr7DsQ?(hits.length?hits.map(o=>`<div class="cr7-ds-hit" data-cr7-ds-hit="${esc(o.id)}"><button type="button" class="linkish" data-hm-order="${esc(o.id)}">${esc(o.id)}</button> · ${esc(o.customer||'')}${cr7DsHTML(o)}</div>`).join(''):`<p class="small">${t('cr7DsNone')}</p>`):''}</div></section>`);
  const i=pg.querySelector('[data-cr7-dsq]');if(i)i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();cr7DsQ=i.value;render();setTimeout(()=>document.querySelector('[data-cr7-dsfind]')?.scrollIntoView({block:'start'}),50)}}}}};
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-cr7-book-sel],[data-cr7-hook],[data-cr7-hook-all],[data-cr7-ds-go]');if(!el)return;e.preventDefault();e.stopPropagation();const d=el.dataset;
 if(d.cr7BookSel)return cr7BookModal();
 if(d.cr7Hook){const r=cr7HookNext(d.cr7Hook);render();cr7Refresh(d.cr7Hook);return toast(r.ok?t('cr7Hook_'+(db.orders.find(x=>x.id===d.cr7Hook)||{}).cr7HookLast):t(r.error))}
 if(d.cr7HookAll){let c=0;scopedOrders().filter(o=>o.shippop&&liveOrder(o)&&o.cr7HookLast!=='delivered'&&!o.deliveryFail).forEach(o=>{if(cr7HookNext(o.id).ok)c++});render();return toast(tp('cr7HookDone',{n:c}))}
 if(d.cr7DsGo){cr7DsQ=d.cr7DsGo;const w=document.getElementById('cr6Drawer');if(w)w.hidden=true;if(workCanVisit('documents'))return navigate('documents');return toast(d.cr7DsGo)}},true);
/* ================================================================ CR-07h · Cancel (goods not out of the warehouse) · Diagram 4.1
   ask (whole / reduce lines + reason) → approval (no TRCLOUD document = Admin at once · document = cancel.approve: Sales Manager · Direct: Sales Director · over G5: + Sales Director)
   → step back by stage (WMS pick · Shippop round · SO / TS cancel or update · IV → CN) → quota / stock back only when every system confirmed → closed as cancelled (+ PO Ticket) · never a Return */
Object.assign(dict.th,{cr7CxAsk:'ขอยกเลิก',cr7CxTitle:'ขอยกเลิกออเดอร์',cr7CxAll:'ยกเลิกทั้งใบ',cr7CxPart:'ลดจำนวนบางรายการ',cr7CxNewQty:'จำนวนใหม่',cr7CxReason:'เหตุผล',cr7CxNote:'รายละเอียด',
 cr7CxR_customer:'ลูกค้ายกเลิก',cr7CxR_wrong:'ราคา / จำนวนผิด',cr7CxR_short:'ของไม่พอ',cr7CxR_dup:'ซ้ำ',cr7CxR_other:'อื่น ๆ',cr7CxOut:'ของออกจากคลังแล้ว → ตีกลับ / คืนสินค้า',cr7CxGoReturn:'ไปหน้าคืนสินค้า →',
 cr7Rq_cancel:'ขอยกเลิก',cr7RqCheck_cancel:'ตรวจ: เหตุผล · Stage · เอกสารที่ต้องถอย (SO / TS ยกเลิก · IV → CN · รอบรถ · งานแพ็ก) → ผ่าน = สั่งระบบปลายทาง · คืน Quota / สต็อกเมื่อยืนยันครบ · ผู้ขออนุมัติเองไม่ได้ · เกินวงเงินต้องมี Sales Director เพิ่ม',
 cr7CxWait:'รออนุมัติยกเลิก',cr7CxOkBtn:'อนุมัติยกเลิก',cr7CxSelf:'ผู้ขออนุมัติเองไม่ได้',cr7CxDone:'ยกเลิกแล้ว',cr7CxPending:'รอระบบปลายทางยืนยันการยกเลิก',cr7CxRetry:'ส่งคำสั่งยกเลิกใหม่',cr7CxRefused:'ระบบปลายทางปฏิเสธการยกเลิก — ออเดอร์เดินต่อ',cr7CxRejected:'ไม่อนุมัติยกเลิก',
 cr7EvCxAsk:'ขอยกเลิก',cr7EvCxOk:'อนุมัติยกเลิก',cr7EvCxNo:'ไม่อนุมัติยกเลิก',cr7EvCxStep:'ถอยขั้น',cr7EvCxDone:'ยกเลิกครบ · คืน Quota / สต็อก',cr7EvCxPart:'ลดจำนวนแล้ว · คืนส่วนต่าง',cr7EvCxRefused:'ปลายทางปฏิเสธการยกเลิก',cr7EvCxPend:'รอปลายทางยืนยัน',
 cr7CxStep_wms:'ยกเลิกงานแพ็ก (WMS)',cr7CxStep_book:'ยกเลิกรอบรถ (Shippop)',cr7CxStep_doc:'ยกเลิก / แก้เอกสาร (TRCLOUD)',cr7CxStep_cn:'CN ยกเลิก IV (TRCLOUD)',cr7CxNeedDir:'ต้องมี Sales Director อนุมัติต่อ',cr7CxNoChange:'จำนวนไม่เปลี่ยน',cr7CxSent:'ส่งคำขอยกเลิกแล้ว',cr7CxAudit:'ยกเลิกออเดอร์'});
Object.assign(dict.en,{cr7CxAsk:'Ask to cancel',cr7CxTitle:'Ask to cancel the order',cr7CxAll:'Cancel the whole order',cr7CxPart:'Reduce some lines',cr7CxNewQty:'New quantity',cr7CxReason:'Reason',cr7CxNote:'Details',
 cr7CxR_customer:'Customer cancelled',cr7CxR_wrong:'Wrong price / quantity',cr7CxR_short:'Not enough stock',cr7CxR_dup:'Duplicate',cr7CxR_other:'Other',cr7CxOut:'Goods have left the warehouse → refused delivery / return',cr7CxGoReturn:'Go to returns →',
 cr7Rq_cancel:'Cancel requests',cr7RqCheck_cancel:'Check: reason · stage · documents to step back (SO / TS cancel · IV → CN · pickup round · packing job) → pass = the systems are told · quota / stock back once all confirm · no self-approval · over the limit needs the Sales Director too',
 cr7CxWait:'Waiting for cancel approval',cr7CxOkBtn:'Approve cancel',cr7CxSelf:'You cannot approve your own request',cr7CxDone:'Cancelled',cr7CxPending:'Waiting for the systems to confirm the cancel',cr7CxRetry:'Send the cancel again',cr7CxRefused:'A system refused the cancel — the order continues',cr7CxRejected:'Cancel not approved',
 cr7EvCxAsk:'Cancel asked',cr7EvCxOk:'Cancel approved',cr7EvCxNo:'Cancel not approved',cr7EvCxStep:'Step back',cr7EvCxDone:'Cancelled · quota / stock back',cr7EvCxPart:'Quantity reduced · difference back',cr7EvCxRefused:'Cancel refused by a system',cr7EvCxPend:'Waiting for confirmation',
 cr7CxStep_wms:'Cancel the packing job (WMS)',cr7CxStep_book:'Cancel the pickup (Shippop)',cr7CxStep_doc:'Cancel / update the document (TRCLOUD)',cr7CxStep_cn:'CN cancelling the IV (TRCLOUD)',cr7CxNeedDir:'The Sales Director approves next',cr7CxNoChange:'No quantity changed',cr7CxSent:'Cancel request sent',cr7CxAudit:'Order cancel'});
const CR7_CX_REASONS=['customer','wrong','short','dup','other'];
function cr7CxLive(o){return!!(o&&o.cancelReq&&['approval','system'].includes(o.cancelReq.status))}
/* H1 · who may ask: Stage 1–4 · goods not out · not Marketplace (cancelled at the Platform) */
function cr7CxCanAsk(o){if(!o||!session||!canAccessOrder(o)||!liveOrder(o)||cr7CxLive(o))return false;if(typeof cr7IsMarket==='function'&&cr7IsMarket(o))return false;const s=cr7Stage(o);
 if(!(s>=1&&s<=4)||cr7OutOfWh(o)||['shipped','delivered','returned'].includes(o.ship))return false;return cr7CanDraft(o)||fuCan('order.create',o.partner)||session.role==='admin'}
function cr7CxNeed(o){if(cr7Kind(o)==='direct')return['director'];return cr7ApprovalNeed('cancel',cr7Amount(o))}
function cr7CxCanApprove(o){const q=o&&o.cancelReq;if(!q||q.status!=='approval'||!session||!canAccessOrder(o)||q.by===cr7Uid()||q.oks.some(x=>x.by===cr7Uid()))return false;const next=q.need.find(r=>!q.oks.some(x=>x.step===r));if(!next)return false;const r=session.role;
 if(next==='admin')return cr7CanDraft(o)||r==='admin';if(next==='director')return r==='director'||(r==='admin'&&cr7Kind(o)!=='direct');return(r!=='director'&&fuCan('cancel.approve',o.partner))||r==='admin'}
function cr7CxCell(o){const q=o.cancelReq;return `${esc(q.reason)}<br><small>${t(q.mode==='all'?'cr7CxAll':'cr7CxPart')} · Stage ${q.stage}${q.need.length>1?' · '+q.oks.length+' / '+q.need.length:''}</small>`}
function cr7CxAsk(o,v){if(!cr7CxCanAsk(o))return{ok:false,error:'denied'};v=v||{};const code=CR7_CX_REASONS.includes(v.code)?v.code:'';const note=String(v.note||'').trim().slice(0,300);if(!code||(code==='other'&&!note))return{ok:false,error:'cr7NoReason'};
 const cur=getOrderLines(o);let lines=null;if(v.mode==='part'){lines=cur.map((l,i)=>({sku:l.sku,lineType:l.lineType||'sale',qty:Math.max(0,Math.min(l.qty,Number((v.qty||{})[i]??l.qty)))}));
  if(lines.some(l=>!Number.isSafeInteger(l.qty)))return{ok:false,error:'required'};if(lines.every((l,i)=>l.qty===cur[i].qty))return{ok:false,error:'cr7CxNoChange'};if(lines.every(l=>l.qty===0))lines=null}
 const doc=!!orderDoc(o),q={id:'CX-'+o.id,mode:lines?'part':'all',lines,code,note,reason:t('cr7CxR_'+code)+(note?' · '+note:''),by:cr7Uid(),byRole:session.role,at:Date.now(),stage:cr7Stage(o),doc,need:doc?cr7CxNeed(o):[],oks:[],steps:[],status:'approval'};
 o.cancelReq=q;orderEvent(o,'cr7EvCxAsk',q.reason+(lines?' · '+lines.map(l=>l.sku+' → '+l.qty).join(', '):''));opsAudit('cr7CxAudit',o.id,[o.partner],null,{mode:q.mode,reason:q.reason,stage:q.stage});
 if(!doc&&(cr7CanDraft(o)||session.role==='admin')){q.oks.push({step:'admin',by:cr7Uid(),role:session.role,at:Date.now()});return cr7CxRun(o)}   // H3: nothing in TRCLOUD yet = Admin cancels at once
 if(!doc)q.need=['admin'];persist();return{ok:true,status:q.status}}
function cr7CxApprove(o){const q=o&&o.cancelReq;if(!q||q.status!=='approval')return{ok:false,error:'required'};if(q.by===cr7Uid())return{ok:false,error:'cr7CxSelf'};if(!cr7CxCanApprove(o))return{ok:false,error:'denied'};
 const step=q.need.find(r=>!q.oks.some(x=>x.step===r));q.oks.push({step,by:cr7Uid(),role:session.role,at:Date.now()});orderEvent(o,'cr7EvCxOk',session.role);
 opsAudit('cr7CxAudit',o.id,[o.partner],{status:'approval'},{ok:step,by:session.role});if(q.need.every(r=>q.oks.some(x=>x.step===r)))return cr7CxRun(o);persist();return{ok:true,status:'approval',next:'director'}}
function cr7CxReject(o,reason){const q=o&&o.cancelReq;if(!q||q.status!=='approval')return{ok:false,error:'required'};if(q.by===cr7Uid())return{ok:false,error:'cr7CxSelf'};if(!cr7CxCanApprove(o))return{ok:false,error:'denied'};
 reason=String(reason||'').trim();if(!reason)return{ok:false,error:'cr7NoReason'};q.status='rejected';q.rejected={by:cr7Uid(),reason:reason.slice(0,300),at:Date.now()};orderEvent(o,'cr7EvCxNo',reason);persist();return{ok:true}}
/* H2 · the steps back for the stage (computed when approved) */
function cr7CxPlan(o){const q=o.cancelReq,d=orderDoc(o),w=fuWMS(o),st=[];if(o.shippop&&q.mode==='all')st.push({k:'book'});if(w&&w.status!=='cancelled'&&q.mode==='all')st.push({k:'wms'});   // booking first: the step most likely to refuse (the courier already has it)
 if(d){if(d.invoice)st.push({k:'cn'});else st.push({k:'doc',cmd:(d.docType==='TS'?'ts.':'so.')+(q.mode==='all'?'cancel':'update')})}return st.map(s=>Object.assign(s,{status:'todo'}))}
function cr7CxLines(o){const q=o.cancelReq,cur=getOrderLines(o);return q.mode==='all'?cur.map(l=>({sku:l.sku,qty:l.qty,lineType:l.lineType||'sale'})):cur.map((l,i)=>({sku:l.sku,qty:l.qty-q.lines[i].qty,lineType:l.lineType||'sale'})).filter(l=>l.qty>0)}
function cr7CxStep(o,s){const q=o.cancelReq,d=orderDoc(o),key=(x)=>x+':'+o.id+':'+(q.at);
 if(s.k==='wms'){const w=fuWMS(o);if(w){w.status='cancelled';w.cancelledAt=Date.now()}o.ship='toShip';o.packVerified=false;return{ok:true,ref:'WMS pick.cancel'}}
 if(s.k==='book'){const r=cr7SpSend('booking.cancel',{trackingNo:o.shippop.no},key('booking.cancel'),o.id);if(r.ok)return{ok:true,ref:o.shippop.no};return{ok:false,code:r.error,refused:r.error==='ADDRESS_INVALID'||r.error==='PICKED_UP'}}
 if(s.k==='cn'){const r=cr7Send('cn.create',{refIv:d.invoice,cnType:'cancel-iv',lines:cr7CxLines(o),reason:q.reason},key('cn.create'),o.id);if(r.ok){q.cn=r.no;return{ok:true,ref:r.no}}return{ok:false,code:r.error||r.code,refused:(r.code||r.error)==='PARTNER_NOT_FOUND'||(r.code||r.error)==='PRICE_MISMATCH'}}
 const no=d.tsNo||d.soNo||d.so;const r=cr7Send(s.cmd,{docNo:no,reason:q.reason,...(q.mode==='part'?{lines:q.lines}:{})},key(s.cmd),o.id);if(r.ok)return{ok:true,ref:no};return{ok:false,code:r.error||r.code,refused:['PARTNER_NOT_FOUND','PRICE_MISMATCH'].includes(r.code||r.error)}}
/* run every open step · stuck = cancelPending (quota stays) · refused = flag off, the order continues · all done = quota / stock back */
function cr7CxRun(o){const q=o.cancelReq;if(!q)return{ok:false,error:'required'};if(!q.steps.length&&q.status==='approval')q.steps=cr7CxPlan(o);q.status='system';delete q.refused;
 for(const s of q.steps){if(s.status==='done')continue;const r=cr7CxStep(o,s);if(r.ok){s.status='done';s.ref=r.ref;s.at=Date.now();orderEvent(o,'cr7EvCxStep',t('cr7CxStep_'+s.k)+' · '+(r.ref||''));continue}
  if(r.refused){s.status='refused';s.code=r.code;q.status='refused';q.refused={code:r.code,at:Date.now(),step:s.k};delete o.cancelPending;orderEvent(o,'cr7EvCxRefused',t('cr7CxStep_'+s.k)+' · '+r.code+' → '+q.by);persist();return{ok:false,error:'cr7CxRefused',refused:true}}
  s.status='stuck';s.code=r.code;o.cancelPending={at:Date.now(),step:s.k,code:r.code};orderEvent(o,'cr7EvCxPend',t('cr7CxStep_'+s.k)+' · '+r.code);persist();return{ok:true,pending:true,status:'system'}}
 return cr7CxFinish(o)}
function cr7CxRetry(o){if(!o||!o.cancelPending||!o.cancelReq||o.cancelReq.status!=='system')return{ok:false,error:'required'};if(!(cr7CanDraft(o)||['admin','finance','warehouse'].includes(session?.role)||cr7CxCanApprove(o)))return{ok:false,error:'denied'};
 o.cancelReq.steps.forEach(s=>{if(s.status==='stuck')s.status='todo'});return cr7CxRun(o)}
/* quota back: reserved / locked released · used (IV cut) released by the CN · partial = only the difference */
function cr7CxQuota(o,diff){const agg={};(diff||[]).forEach(l=>{const k=l.sku+'|'+(l.lineType==='tester'?'nonsale':'sale');agg[k]=(agg[k]||0)+l.qty});let back=0;
 cr7OrderHolds(o.id).filter(h=>['reserved','locked','used'].includes(h.state)).forEach(h=>{const k=h.sku+'|'+h.kind,take=Math.min(h.qty,Math.max(0,agg[k]||0));if(take<=0)return;agg[k]-=take;const rest=h.qty-take;
  if(rest>0){db.cr7HoldSeq=(db.cr7HoldSeq||0)+1;cr7Holds().push({...h,id:'QH-'+String(db.cr7HoldSeq).padStart(5,'0'),qty:take,state:'released',expiresAt:null,splitFrom:h.id,events:[...(h.events||[]),{at:Date.now(),from:h.state,to:'released',by:(session&&session.role)||'system',note:'cancel'}]});h.qty=rest;cr7HoldBump()}
  else cr7HoldEvent(h,'released','cancel');back+=take});return back}
function cr7CxFinish(o){const q=o.cancelReq,diff=cr7CxLines(o),back=cr7CxQuota(o,diff);delete o.cancelPending;q.status='done';q.doneAt=Date.now();q.back=back;
 if(q.mode==='all'){if(o.draft&&cr7Stage(o)===1)delete o.draft;o.status='cancelled';o.cr7Closed={at:Date.now(),by:'cancel'};orderEvent(o,'cr7EvCxDone',n(back));
  if(o.poTicket){const k=cr7PoTickets().find(x=>x.id===o.poTicket);if(k){k.out||=[];k.out.push({event:'ticket.slaClosed',ticketId:k.id,closedBy:'cancel',closedAt:Date.now(),docs:cr7DocSet(o).items.filter(x=>x.no)});k.slaClosed={by:'cancel',at:Date.now(),orderId:o.id}}}}
 else{const ls=getOrderLines(o).map((l,i)=>Object.assign({},l,{qty:q.lines[i].qty})).filter(l=>l.qty>0);o.lines=ls;o.sku=ls[0].sku;o.qty=ls.reduce((s,l)=>s+l.qty,0);o.price=ls[0].price;
  if(o.draft)o.draft.lines=ls.map(l=>({sku:l.sku,qty:l.qty,price:l.price,lineType:l.lineType||'sale'}));const d=orderDoc(o);if(d)d.lines=ls.map(l=>({sku:l.sku,qty:l.qty,price:l.price,...(l.lineType==='tester'?{lineType:'tester'}:{})}));
  if(o.submit)o.submit.fp=orderFingerprint(o);if(o.quotaCheck){o.quotaCheck.orderFingerprint=orderFingerprint(o);o.quotaCheck.rows=orderQuota(o)}const w=fuWMS(o);if(w&&w.status!=='cancelled'){w.items=fuItems(o);w.orderFingerprint=orderFingerprint(o)}
  orderEvent(o,'cr7EvCxPart',n(back))}
 opsAudit('cr7CxAudit',o.id,[o.partner],{status:'system'},{status:'done',mode:q.mode,back});persist();return{ok:true,done:true,back}}
/* H7 · Marketplace: cancelled at the Platform → sync gives the stock back (no OMS button) */
function cr7PlatformCancel(sourceKey){const o=db.orders.find(x=>x.sourceKey===sourceKey);if(!o||!cr7IsMarket(o)||!liveOrder(o)||cr7OutOfWh(o))return{ok:false,error:'required'};const back=cr7OrderHolds(o.id,true).filter(h=>h.state!=='used').reduce((s,h)=>s+h.qty,0);
 cr7Release(o.id,'cancel');o.status='cancelled';o.cr7Closed={at:Date.now(),by:'platform'};const w=fuWMS(o);if(w)w.status='cancelled';orderEvent(o,'cr7EvCxDone','Platform · '+n(back));persist();return{ok:true,back}}
/* the review queue: tab "cancel requests" (cancel.approve) */
const cr7HRqTabs=cr7RqTabs;cr7RqTabs=function(){const T=cr7HRqTabs();if(session&&(fuCan('cancel.approve')||session.role==='director')&&!T.includes('cancel'))T.push('cancel');return T};
const cr7HRqIn=cr7RqIn;cr7RqIn=function(o,tab){if(tab==='cancel')return!!o&&liveOrder(o)&&canAccessOrder(o)&&!!o.cancelReq&&o.cancelReq.status==='approval'&&cr7CxCanApprove(o);return cr7HRqIn(o,tab)};
const cr7HRqApprove=cr7RqApprove;cr7RqApprove=function(ids,tab){if(tab!=='cancel')return cr7HRqApprove(ids,tab);if(!cr7RqTabs().includes(tab))return{ok:false,error:'denied'};let count=0;const errors=[];
 (ids||[]).forEach(id=>{const o=db.orders.find(x=>x.id===id);if(!cr7RqIn(o,tab))return errors.push(id);const r=cr7CxApprove(o);r.ok||r.pending?count++:errors.push(id)});persist();return{ok:!errors.length,count,errors}};
const cr7HRqReject=cr7RqReject;cr7RqReject=function(id,tab,reason){if(tab!=='cancel')return cr7HRqReject(id,tab,reason);const o=db.orders.find(x=>x.id===id);if(!cr7RqIn(o,tab))return{ok:false,error:'required'};return cr7CxReject(o,reason)};
/* next step while a cancel is open */
const cr7HPlan=orderActionPlan;orderActionPlan=function(o){if(o&&o.cancelReq&&liveOrder(o)){const q=o.cancelReq;
 if(q.status==='approval')return cr7CxCanApprove(o)?{action:'cr7CxOk',label:'cr7CxOkBtn',reason:'cr7IssueWhy',allowed:true}:{action:null,label:'cr7CxWait',reason:'cr7IssueWhy'};
 if(q.status==='system')return{action:'cr7CxRetry',label:'cr7CxRetry',reason:'cr7IssueWhy',allowed:cr7CanDraft(o)||['admin','finance','warehouse'].includes(session?.role)}}return cr7HPlan(o)};
const cr7HDo=cr7Do;cr7Do=function(id,action){const o=db.orders.find(x=>x.id===id);
 if(action==='cr7CxOk'&&o){const r=cr7CxApprove(o);render();cr7Refresh(id);return toast(r.done?t('cr7CxDone'):r.pending?t('cr7CxPending'):r.refused?t('cr7CxRefused'):r.next?t('cr7CxNeedDir'):r.ok?t('success'):t(r.error))}
 if(action==='cr7CxRetry'&&o){const r=cr7CxRetry(o);render();cr7Refresh(id);return toast(r.done?t('cr7CxDone'):r.pending?t('cr7CxPending'):r.refused?t('cr7CxRefused'):t(r.error||'success'))}
 return cr7HDo(id,action)};
function cr7CxModal(id){const o=db.orders.find(x=>x.id===id);if(!cr7CxCanAsk(o))return toast(t('denied'));const ls=getOrderLines(o);
 showModal(`<form class="dialogbody" id="cr7CxForm"><div class="between"><h2>${t('cr7CxTitle')} · ${esc(o.id)}</h2><button type="button" data-close>×</button></div>
  <div class="formgrid cr7-cx-mode"><label class="full"><input type="radio" name="mode" value="all" checked> ${t('cr7CxAll')}</label><label class="full"><input type="radio" name="mode" value="part"> ${t('cr7CxPart')}</label></div>
  <div class="tablewrap"><table><thead><tr><th>SKU</th><th class="num">${t('orderQty')}</th><th class="num">${t('cr7CxNewQty')}</th></tr></thead><tbody>${ls.map((l,i)=>`<tr><td>${esc(l.sku)}${l.lineType==='tester'?' (T)':''}</td><td class="num">${n(l.qty)}</td><td class="num"><input type="number" min="0" max="${l.qty}" step="1" value="${l.qty}" name="q${i}" data-cr7-cx-q="${i}" aria-label="${t('cr7CxNewQty')} ${esc(l.sku)}"></td></tr>`).join('')}</tbody></table></div>
  <div class="formgrid"><label>${t('cr7CxReason')}<select name="code" required>${CR7_CX_REASONS.map(k=>`<option value="${k}">${t('cr7CxR_'+k)}</option>`).join('')}</select></label><label>${t('cr7CxNote')}<input name="note" maxlength="300"></label></div>
  <p class="small">${t(orderDoc(o)?'cr7RqCheck_cancel':'cr7CxAll')}</p><p class="err" id="cr7CxErr"></p><div class="dialogactions"><button type="button" data-close>${t('cancel')}</button><button type="submit" class="primary">${t('cr7CxAsk')}</button></div></form>`);bindClose();
 const f=document.getElementById('cr7CxForm');f.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f)),qty={};ls.forEach((l,i)=>qty[i]=Number(v['q'+i]));const r=cr7CxAsk(o,{mode:v.mode,code:v.code,note:v.note,qty});
  if(!r.ok&&!r.pending&&!r.refused){document.getElementById('cr7CxErr').textContent=t(r.error);return}closeCr7Modal();render();cr7Refresh(id);toast(r.done?t('cr7CxDone'):r.pending?t('cr7CxPending'):t('cr7CxSent'))}}
/* drawer: ask button (Stage 1–4) · the state of an open request · after pickup: refused delivery / return */
if(typeof cr6OrderHTML==='function'){const cr7HOrderHTML=cr6OrderHTML;cr6OrderHTML=function(o,back){let h=cr7HOrderHTML(o,back);if(!o)return h;let add='';const q=o.cancelReq;
 if(q&&['approval','system','refused','rejected'].includes(q.status))add+=`<p class="pill ${q.status==='refused'||q.status==='rejected'?'warn':'warn'}" data-cr7-cx="${q.status}">${t(q.status==='approval'?'cr7CxWait':q.status==='system'?'cr7CxPending':q.status==='refused'?'cr7CxRefused':'cr7CxRejected')} · ${esc(q.reason)}${q.status==='approval'&&q.need.length>1?' · '+q.oks.length+' / '+q.need.length:''}</p>`;
 if(cr7CxCanAsk(o))add+=`<p><button type="button" class="quiet" data-cr7-cx-ask="${esc(o.id)}">✕ ${t('cr7CxAsk')}</button></p>`;
 else if(liveOrder(o)&&(cr7OutOfWh(o)||['shipped','delivered'].includes(o.ship))&&!(typeof cr7IsMarket==='function'&&cr7IsMarket(o)))add+=`<p class="small" data-cr7-cx-out>${t('cr7CxOut')} ${workCanVisit('returns')?`<button type="button" class="text-link" data-cr7-cx-ret="1">${t('cr7CxGoReturn')}</button>`:''}</p>`;
 if(!add)return h;return h.includes('<div class="cr6-acts">')?h.replace('<div class="cr6-acts">',add+'<div class="cr6-acts">'):h+add}}
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-cr7-cx-ask],[data-cr7-cx-ret]');if(!el)return;e.preventDefault();e.stopPropagation();
 if(el.dataset.cr7CxAsk)return cr7CxModal(el.dataset.cr7CxAsk);const w=document.getElementById('cr6Drawer');if(w)w.hidden=true;navigate('returns')},true);
/* ================================================================ CR-07i · CN + returns (Diagram 4.2): CN types · IV fix · RMA with lot / expiry · inspection by shelf life (G7) · CN on the actual quantity · Return Pipeline */
Object.assign(dict.th,{cr7CnT_cancelIv:'ยกเลิก / แก้ไข IV',cr7CnT_bounce:'ตีกลับ / ปฏิเสธรับ',cr7CnT_rma:'คืนสินค้า (RMA)',cr7CnType:'ชนิด CN',cr7RtTab_rma:'คำขอคืน (RMA)',cr7RtTab_cn:'รายการ CN',cr7RtTab_pipe:'Return เร่งขาย',
 cr7RmaNew:'เปิด RMA',cr7RmaLot:'ล็อต',cr7RmaExp:'วันหมดอายุ',cr7RmaWhy:'เหตุผล',cr7RmaW_damaged:'สินค้าเสีย',cr7RmaW_nearExpiry:'ใกล้หมดอายุ',cr7RmaW_wrongItem:'ส่งผิด',cr7RmaW_other:'อื่น ๆ',cr7RmaPhoto:'รูป (ชื่อไฟล์)',cr7RmaEta:'วันคาดว่าของถึงคลัง',
 cr7RmaNeedLot:'ต้องกรอกล็อตและวันหมดอายุทุกบรรทัด',cr7RmaOver:'จำนวนคืนเกินยอดที่ส่ง หรือมีคำขอคืนอยู่แล้ว',cr7RmaNoIv:'ต้องมี IV และส่งของแล้ว',cr7RmaWait:'รออนุมัติ RMA',cr7RmaOk:'อนุมัติ RMA',cr7RmaSelf:'ผู้เปิด RMA อนุมัติเองไม่ได้',cr7RmaNext:'ต้องมี Sales Director อนุมัติต่อ',
 cr7InspTitle:'ตรวจรับคืน',cr7InspActual:'นับได้จริง',cr7InspGood:'Good',cr7InspBad:'Bad',cr7InspSum:'Good + Bad ต้องเท่ากับจำนวนที่นับได้',cr7InspShort:'Good อายุเหลือน้อย → เร่งขาย',cr7InspNormal:'Good อายุเหลือพอ',cr7InspOver:'นับได้เกินจำนวนที่ส่ง',
 cr7CnIssue:'ออก CN (TRCLOUD)',cr7CnNeedInsp:'ต้องตรวจรับก่อนออก CN',cr7CnConsign:'ฝากขายไม่มี CN (ยังไม่เคยออก IV) — ใช้ Flow Recall',cr7CnDone:'ออก CN แล้ว',cr7CnNotFed:'ไม่ส่ง Feed (ของไม่ได้เคลื่อน)',cr7CnFed:'ส่ง Feed',
 cr7IvFix:'แก้ไข IV',cr7IvFixNew:'IV ใหม่',cr7IvFixLocked:'กัน Quota ไว้ระหว่างแก้ IV',cr7IvFixNoChange:'ยังไม่ได้แก้จำนวนหรือราคา',cr7IvFixMore:'จำนวนใหม่ต้องไม่เกินจำนวนเดิม',cr7IvFixDone:'แก้ไข IV แล้ว',cr7IvFixOut:'ของออกคลังแล้ว แก้ IV ไม่ได้ (ใช้ RMA / CN)',
 cr7PipeSrc_rma:'RMA ยังไม่ถึงคลัง',cr7PipeSrc_bounce:'ตีกลับระหว่างขนส่ง',cr7PipeSrc_short:'รับแล้ว · Good อายุน้อย',cr7PipeEta:'วันคาดเข้า',cr7PipeSellBy:'ต้องขายภายใน',cr7PipeValue:'มูลค่า (ราคาตั้ง)',cr7PipeTotal:'รวม',cr7PipeNote:'ของคืนที่ต้องเร่งขายก่อนหมดอายุ · ต้องขายภายใน = วันหมดอายุ − อายุขั้นต่ำของช่องทาง ECOM',
 cr7EvRma:'เปิด RMA',cr7EvRmaOk:'อนุมัติ RMA',cr7EvRmaNo:'ปฏิเสธ RMA',cr7EvInsp:'ตรวจรับคืน',cr7EvCn:'ออก CN',cr7EvIvFix:'แก้ไข IV',cr7RtAudit:'คืนสินค้า / CN',cr7ConsignRO:'อ่านอย่างเดียว · ฝากขาย'});
Object.assign(dict.en,{cr7CnT_cancelIv:'Cancel / fix IV',cr7CnT_bounce:'Bounced / refused',cr7CnT_rma:'Customer return (RMA)',cr7CnType:'CN type',cr7RtTab_rma:'Return requests (RMA)',cr7RtTab_cn:'Credit notes',cr7RtTab_pipe:'Returns to sell fast',
 cr7RmaNew:'Open RMA',cr7RmaLot:'Lot',cr7RmaExp:'Expiry date',cr7RmaWhy:'Reason',cr7RmaW_damaged:'Damaged',cr7RmaW_nearExpiry:'Near expiry',cr7RmaW_wrongItem:'Wrong item',cr7RmaW_other:'Other',cr7RmaPhoto:'Photo (file name)',cr7RmaEta:'Expected at the warehouse',
 cr7RmaNeedLot:'Every line needs a lot and an expiry date',cr7RmaOver:'Return exceeds the shipped quantity or an open request',cr7RmaNoIv:'An IV and a shipment are required',cr7RmaWait:'Waiting for RMA approval',cr7RmaOk:'Approve RMA',cr7RmaSelf:'The requester cannot approve the RMA',cr7RmaNext:'The Sales Director approves next',
 cr7InspTitle:'Inspect the return',cr7InspActual:'Counted',cr7InspGood:'Good',cr7InspBad:'Bad',cr7InspSum:'Good + Bad must equal the counted quantity',cr7InspShort:'Good, short shelf life → sell fast',cr7InspNormal:'Good, enough shelf life',cr7InspOver:'Counted more than was shipped',
 cr7CnIssue:'Issue CN (TRCLOUD)',cr7CnNeedInsp:'Inspect the return before the CN',cr7CnConsign:'Consignment has no CN (no IV was issued) — use the recall flow',cr7CnDone:'CN issued',cr7CnNotFed:'Not sent to the feed (no goods moved)',cr7CnFed:'Sent to the feed',
 cr7IvFix:'Fix IV',cr7IvFixNew:'New IV',cr7IvFixLocked:'Quota held while the IV is fixed',cr7IvFixNoChange:'No quantity or price changed',cr7IvFixMore:'The new quantity cannot exceed the old one',cr7IvFixDone:'IV fixed',cr7IvFixOut:'Goods have left the warehouse — use an RMA / CN',
 cr7PipeSrc_rma:'RMA not yet at the warehouse',cr7PipeSrc_bounce:'Bounced, in transit',cr7PipeSrc_short:'Received · Good, short shelf life',cr7PipeEta:'Expected in',cr7PipeSellBy:'Sell by',cr7PipeValue:'Value (list price)',cr7PipeTotal:'Total',cr7PipeNote:'Returned goods to sell before they expire · sell by = expiry − the ECOM channel minimum shelf life',
 cr7EvRma:'RMA opened',cr7EvRmaOk:'RMA approved',cr7EvRmaNo:'RMA rejected',cr7EvInsp:'Return inspected',cr7EvCn:'CN issued',cr7EvIvFix:'IV fixed',cr7RtAudit:'Returns / CN',cr7ConsignRO:'Read only · consignment'});
const CR7_RMA_WHY=['damaged','nearExpiry','wrongItem','other'];
let cr7RtTab='rma';
/* G7 · minimum remaining shelf life of a returned good = partner.shelf of the origin partner (else 90 days) */
/* Account (TRCLOUD documents) — canInvoice() is off since documents come only from external systems */
function cr7Acct(){return!!session&&['admin','finance'].includes(session.role)}
function cr7G7(pid){const p=partner(pid);return+(p&&p.shelf)||90}
function cr7EcomShelf(){const v=db.partners.filter(p=>typeof orgPartnerGroup==='function'&&String(orgPartnerGroup(p)||'').toLowerCase()==='ecom'&&+p.shelf>0).map(p=>+p.shelf);return v.length?Math.min(...v):30}
function cr7AddDays(day,n){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function cr7CnType(r){return r.cnType||(r.auto==='deliveryFail'?'bounce':'rma')}
function cr7RtModel(r){const o=db.orders.find(x=>x.id===r.orderId);return!!(r.cr7||(o&&cr7ShipModel(o)))}
function cr7IsConsign(o){return!!o&&cr7Kind(o)==='mt-consign'}
function cr7AvgPrice(o,sku){const ls=getOrderLines(o).filter(x=>x.sku===sku),q=ls.reduce((n,x)=>n+x.qty,0);return q?ls.reduce((n,x)=>n+x.qty*x.price,0)/q:0}
function cr7ShippedLots(o,sku){const w=fuWMS(o),g=w&&(w.lots||[]).find(x=>x.sku===sku);return g?g.lots:[]}

/* ---------------------------------------------------------------- I3 · open an RMA (Admin MT / Sales TT / Admin Ecom / Admin Direct = who may draft the channel) · lot + expiry required */
function cr7RmaCan(o){if(!o||!session||!canAccessOrder(o)||!cr7ShipModel(o)||cr7IsConsign(o)||cr7IsNs(o))return false;const d=orderDoc(o);if(!d||!d.invoice||!['shipped','delivered'].includes(o.ship))return false;return cr7CanDraft(o)||session.role==='admin'}
function cr7RmaClaimed(o,sku,exceptId){return(db.returns||[]).filter(r=>r.orderId===o.id&&r.id!==exceptId&&r.status!=='rejected').reduce((s,r)=>s+r.lines.filter(l=>l.sku===sku).reduce((n,l)=>n+(l.reqQty??l.qty),0),0)}
function cr7RmaOpen(o,v){if(!cr7RmaCan(o))return{ok:false,error:o&&cr7IsConsign(o)?'cr7CnConsign':'denied'};if(typeof opsCheck==='function'&&opsCheck())return{ok:false,error:opsCheck()};v=v||{};
 const why=CR7_RMA_WHY.includes(v.why)?v.why:'',note=String(v.note||'').trim().slice(0,200);if(!why||(why==='other'&&!note))return{ok:false,error:'cr7NoReason'};
 const lines=(v.lines||[]).filter(l=>+l.qty>0);if(!lines.length)return{ok:false,error:'required'};
 if(lines.some(l=>!String(l.lot||'').trim()||!/^\d{4}-\d{2}-\d{2}$/.test(String(l.expiry||''))))return{ok:false,error:'cr7RmaNeedLot'};
 const shipped={};getOrderLines(o).forEach(l=>shipped[l.sku]=(shipped[l.sku]||0)+l.qty);const agg={};lines.forEach(l=>agg[l.sku]=(agg[l.sku]||0)+(+l.qty));
 for(const[sku,q]of Object.entries(agg))if(!Number.isSafeInteger(q)||!shipped[sku]||q+cr7RmaClaimed(o,sku)>shipped[sku])return{ok:false,error:'cr7RmaOver'};
 const value=lines.reduce((s,l)=>s+l.qty*cr7AvgPrice(o,l.sku),0),d=orderDoc(o),now=Date.now();
 const r={id:opsId('RMA'),orderId:o.id,partner:o.partner,reason:t('cr7RmaW_'+why)+(note?' · '+note:''),why,note,photo:String(v.photo||'').trim().slice(0,120),status:'approval',cr7:true,cnType:'rma',ivNo:d.invoice,poRef:(o.draft&&o.draft.ref)||o.externalId||'',
  eta:/^\d{4}-\d{2}-\d{2}$/.test(String(v.eta||''))?v.eta:cr7AddDays(dateKey(now),7),need:cr7ApprovalNeed('rma',value),oks:[],value:Math.round(value*100)/100,
  lines:lines.map(l=>({sku:l.sku,qty:+l.qty,reqQty:+l.qty,lot:String(l.lot).trim(),expiry:l.expiry,good:null,damaged:null})),time:now,actorId:stockActorId(),actorName:stockActorName(),by:cr7Uid()};
 db.returns.push(r);orderEvent(o,'cr7EvRma',r.id+' · '+r.reason);opsAudit('cr7RtAudit',r.id+' · '+o.id,[o.partner],null,{rma:r.id,need:r.need});persist();return{ok:true,return:r}}
function cr7RmaNextStep(r){return(r.need||[]).find(x=>!(r.oks||[]).some(k=>k.step===x))}
function cr7RmaCanApprove(r){if(!r||r.status!=='approval'||!session||r.by===cr7Uid()||(r.oks||[]).some(k=>k.by===cr7Uid()))return false;const o=db.orders.find(x=>x.id===r.orderId);if(!o||!canAccessOrder(o))return false;const next=cr7RmaNextStep(r),role=session.role;
 if(next==='director')return role==='director'||role==='admin';return(role!=='director'&&fuCan('rma.approve',r.partner))||role==='admin'}
function cr7RmaApprove(id){const r=(db.returns||[]).find(x=>x.id===id);if(!r||r.status!=='approval')return{ok:false,error:'required'};if(r.by===cr7Uid())return{ok:false,error:'cr7RmaSelf'};if(!cr7RmaCanApprove(r))return{ok:false,error:'denied'};
 const step=cr7RmaNextStep(r);r.oks.push({step,by:cr7Uid(),role:session.role,at:Date.now()});const o=db.orders.find(x=>x.id===r.orderId);
 if(r.need.every(x=>r.oks.some(k=>k.step===x))){r.status='requested';r.approvedAt=Date.now();orderEvent(o,'cr7EvRmaOk',r.id)}opsAudit('cr7RtAudit',r.id,[r.partner],{status:'approval'},{ok:step,by:session.role});persist();return{ok:true,status:r.status,next:r.status==='approval'?cr7RmaNextStep(r):null}}
function cr7RmaReject(id,reason){const r=(db.returns||[]).find(x=>x.id===id);if(!r||r.status!=='approval'||!cr7RmaCanApprove(r))return{ok:false,error:'denied'};reason=String(reason||'').trim();if(!reason)return{ok:false,error:'cr7NoReason'};
 r.status='rejected';r.rejectReason=reason.slice(0,200);orderEvent(db.orders.find(x=>x.id===r.orderId),'cr7EvRmaNo',r.id+' · '+reason);persist();return{ok:true}}
/* I4 · bounced (webhook 07g) = opened by the system, no approval · lots = what was picked (FEFO) */
const cr7IHook=cr7Hook;cr7Hook=function(v){const res=cr7IHook(v);(db.returns||[]).forEach(r=>{if(r.auto!=='deliveryFail'||r.cnType)return;const o=db.orders.find(x=>x.id===r.orderId);r.cr7=true;r.cnType='bounce';r.eta=cr7AddDays(dateKey(Date.now()),Math.max(1,+(partner(r.partner)||{}).delivery_lead_days||3));
 r.lines=r.lines.flatMap(l=>{const lots=o?cr7ShippedLots(o,l.sku).filter(x=>x.lot):[];if(!lots.length)return[Object.assign({},l,{reqQty:l.qty})];let left=l.qty;return lots.map(x=>{const q=Math.min(left,x.qty);left-=q;return{sku:l.sku,qty:q,reqQty:q,lot:x.lot,expiry:x.exp,good:null,damaged:null}}).filter(x=>x.qty>0)})});return res};

/* ---------------------------------------------------------------- I5 · inspection (Warehouse): counted · lot · expiry · Good / Bad · the system splits Good by shelf life (G7) · = the WMS receipt */
function cr7Inspect(id,lines,reason){if(!opsWarehouse())return{ok:false,error:'denied'};if(typeof opsCheck==='function'&&opsCheck())return{ok:false,error:opsCheck()};const r=(db.returns||[]).find(x=>x.id===id);
 if(!r||!cr7RtModel(r)||!['requested','inspected'].includes(r.status)||!Array.isArray(lines)||lines.length!==r.lines.length)return{ok:false,error:'required'};const o=db.orders.find(x=>x.id===r.orderId),g7=cr7G7(r.partner),out=[];
 for(let i=0;i<lines.length;i++){const a=lines[i],b=r.lines[i],act=+a.actual,good=+a.good,bad=+a.bad;
  if(!String(a.lot||'').trim()||!/^\d{4}-\d{2}-\d{2}$/.test(String(a.expiry||'')))return{ok:false,error:'cr7RmaNeedLot'};
  if(![act,good,bad].every(x=>Number.isSafeInteger(x)&&x>=0))return{ok:false,error:'required'};if(good+bad!==act)return{ok:false,error:'cr7InspSum'};if(act>(b.reqQty??b.qty))return{ok:false,error:'cr7InspOver'};
  const short=opsDays(a.expiry)<g7?good:0;out.push({sku:b.sku,qty:act,reqQty:b.reqQty??b.qty,lot:String(a.lot).trim(),expiry:a.expiry,good,goodShort:short,damaged:bad,daysLeft:opsDays(a.expiry)})}
 if(out.some(l=>l.damaged>0)&&!String(reason||'').trim())return{ok:false,error:'f6ReasonNeed'};
 r.lines=out;r.status='inspected';r.inspectedAt=Date.now();r.inspector=stockActorName();r.g7=g7;r.badReason=out.some(l=>l.damaged>0)?String(reason).trim().slice(0,200):'';r.condition=out.map(l=>l.sku+': Good '+l.good+(l.goodShort?' ('+t('cr7InspShort')+' '+l.goodShort+')':'')+' / Bad '+l.damaged).join(' · ');
 r.wmsReceiptRef=r.wmsReceiptRef||'WMS-RET-'+r.id;r.wmsReceiptAt=r.wmsReceiptAt||Date.now();   // the inspection is the WMS receipt (WMS DEMO)
 if(o){orderEvent(o,'cr7EvInsp',r.id+' · '+r.condition);if(cr7IsConsign(o)){r.noCn=true;cr7RtQuota(r)}}opsAudit('cr7RtAudit',r.id+' · inspect',[r.partner],null,out);persist();return{ok:true,return:r}}

/* ---------------------------------------------------------------- I6 · CN through TRCLOUD on the counted quantity · quota back only when received AND credited: Good (enough life) → free · Good (short) → central pool · Bad → not back */
function cr7RtQuota(r){if(r.quotaBack)return r.quotaBack;const back={free:0,central:0,bad:0};const agg={};r.lines.forEach(l=>{back.central+=l.goodShort||0;back.bad+=l.damaged||0;const q=(l.good||0)-(l.goodShort||0);if(q>0)agg[l.sku]=(agg[l.sku]||0)+q});
 cr7OrderHolds(r.orderId).filter(h=>h.state==='used'&&h.kind==='sale').forEach(h=>{const take=Math.min(h.qty,agg[h.sku]||0);if(take<=0)return;agg[h.sku]-=take;const rest=h.qty-take;
  if(rest>0){db.cr7HoldSeq=(db.cr7HoldSeq||0)+1;cr7Holds().push({...h,id:'QH-'+String(db.cr7HoldSeq).padStart(5,'0'),qty:take,state:'released',expiresAt:null,splitFrom:h.id,events:[...(h.events||[]),{at:Date.now(),from:'used',to:'released',by:(session&&session.role)||'system',note:'return '+r.id}]});h.qty=rest;cr7HoldBump()}
  else cr7HoldEvent(h,'released','return '+r.id);back.free+=take});
 r.quotaBack=back;r.cr7Q=true;return back}
function cr7CnCan(r){if(!r||!session||!cr7Acct())return false;const o=db.orders.find(x=>x.id===r.orderId);return!!o&&canAccessOrder(o)&&cr7RtModel(r)&&!cr7IsConsign(o)&&!!(orderDoc(o)||{}).invoice&&r.status==='inspected'}
function cr7CnIssue(id){const r=(db.returns||[]).find(x=>x.id===id),o=r&&db.orders.find(x=>x.id===r.orderId);if(!r||!o)return{ok:false,error:'required'};if(r.status==='credited')return{ok:true,already:true,return:r};
 if(cr7IsConsign(o))return{ok:false,error:'cr7CnConsign'};if(r.status!=='inspected')return{ok:false,error:'cr7CnNeedInsp'};if(!cr7CnCan(r))return{ok:false,error:'denied'};const d=orderDoc(o);if(!d||!d.invoice)return{ok:false,error:'cr7RmaNoIv'};
 const lines=r.lines.filter(l=>l.qty>0).map(l=>({sku:l.sku,qty:l.qty,lot:l.lot,price:Math.round(cr7AvgPrice(o,l.sku)*100)/100}));
 const res=cr7Send('cn.create',{refIv:d.invoice,poRef:r.poRef||(o.draft&&o.draft.ref)||'',cnType:cr7CnType(r),rma:r.id,lines},'cn.create:'+r.id,o.id);if(!res.ok){orderEvent(o,'cr7EvStuck',res.error);persist();return{ok:false,error:'cr7Stuck',code:res.error}}
 const remaining=Math.max(0,orderTotals(o).total-(db.returns||[]).filter(x=>x.id!==r.id&&x.orderId===o.id&&x.status==='credited').reduce((s,x)=>s+(x.creditAmount||0),0));
 r.creditAmount=Math.min(remaining,Math.round(lines.reduce((s,l)=>s+l.qty*cr7AvgPrice(o,l.sku)*(1+o.vat/100),0)*100)/100);r.creditNo=res.no;r.creditTime=Date.now();r.creditActor=stockActorName();r.externalSource='TRCLOUD';r.status='credited';
 const back=cr7RtQuota(r);if((db.returns||[]).filter(x=>x.orderId===o.id&&x.status==='credited').reduce((s,x)=>s+x.lines.reduce((n,l)=>n+l.qty,0),0)>=getOrderLines(o).reduce((s,l)=>s+l.qty,0))o.status='returned';
 orderEvent(o,'cr7EvCn',res.no+' · '+t('cr7CnT_'+(cr7CnType(r)==='cancel-iv'?'cancelIv':cr7CnType(r))));opsAudit('cr7RtAudit',res.no+' · '+o.id,[o.partner],null,{cn:res.no,type:cr7CnType(r),amount:r.creditAmount,back});persist();return{ok:true,return:r,no:res.no,back}}
/* CR-07 returns carry their quota on the holds — the v1.6 restore (consumedFor − good of credited returns) skips them */
const cr7IRestocked=opsRestocked;opsRestocked=function(sku,pid=null){if(!pid)return cr7IRestocked(sku,pid);return(db.returns||[]).filter(r=>r.status==='credited'&&r.partner===pid&&!r.cr7Q).reduce((s,r)=>s+r.lines.filter(l=>l.sku===sku).reduce((n,l)=>n+(l.good||0),0),0)};

/* ---------------------------------------------------------------- I2 · fix an IV (goods still in the warehouse): full CN → Q-used back to Q-locked (held) → new IV → Q-used · the reduced part → free */
function cr7IvFixCan(o){if(!o||!session||!cr7Acct()||!canAccessOrder(o)||!cr7ShipModel(o)||!liveOrder(o))return false;const d=orderDoc(o);return!!d&&(!!d.invoice||!!(o.ivFix&&o.ivFix.status==='cn'))&&!cr7OutOfWh(o)&&!['shipped','delivered'].includes(o.ship)}
function cr7IvFix(o,v){if(!cr7IvFixCan(o))return{ok:false,error:o&&cr7OutOfWh(o)?'cr7IvFixOut':'denied'};if(o.ivFix&&o.ivFix.status==='cn')return cr7IvFixRetry(o);const cur=getOrderLines(o),d=orderDoc(o);
 const nl=cur.map((l,i)=>{const x=(v&&v.lines&&v.lines[i])||{};return{sku:l.sku,qty:x.qty==null?l.qty:+x.qty,price:x.price==null?l.price:+x.price,lineType:l.lineType||'sale'}});
 if(nl.some((l,i)=>!Number.isSafeInteger(l.qty)||l.qty<0||!(l.price>=0)))return{ok:false,error:'required'};if(nl.some((l,i)=>l.qty>cur[i].qty))return{ok:false,error:'cr7IvFixMore'};if(nl.every((l,i)=>l.qty===cur[i].qty&&l.price===cur[i].price))return{ok:false,error:'cr7IvFixNoChange'};if(nl.every(l=>l.qty===0))return{ok:false,error:'cr7IvFixMore'};
 const n=((o.ivFixes||[]).length)+1,oldIv=d.invoice;const res=cr7Send('cn.create',{refIv:oldIv,cnType:'cancel-iv',reason:'iv-fix',lines:cur.map(l=>({sku:l.sku,qty:l.qty,price:l.price}))},'cn.create:'+o.id+':fix'+n,o.id);
 if(!res.ok){orderEvent(o,'cr7EvStuck',res.error);persist();return{ok:false,error:'cr7Stuck',code:res.error}}
 o.ivFix={n,cn:res.no,oldIv,lines:nl.filter(l=>l.qty>0),status:'cn',at:Date.now(),by:session.role};d.ivVoid=(d.ivVoid||[]).concat(oldIv);d.invoice=null;d.ivNo=null;
 cr7OrderHolds(o.id).filter(h=>h.state==='used').forEach(h=>cr7HoldEvent(h,'locked','IV fix '+res.no));orderEvent(o,'cr7EvIvFix','CN '+res.no+' · '+t('cr7IvFixLocked'));return cr7IvFixRetry(o)}
function cr7IvFixRetry(o){const f=o&&o.ivFix;if(!f||f.status!=='cn')return{ok:false,error:'required'};const d=orderDoc(o);
 const res=cr7Send('iv.create',{orderId:o.id,partnerCode:o.partner,poRef:(o.draft&&o.draft.ref)||o.externalId||'',lines:f.lines.map(l=>({sku:l.sku,qty:l.qty,price:l.price,lineType:l.lineType})),vat:o.vat,fixOf:f.oldIv,reviewedBy:session.role},'iv.create:'+o.id+':fix'+f.n,o.id);
 if(!res.ok){orderEvent(o,'cr7EvStuck',res.error);persist();return{ok:true,pending:true,error:'cr7Stuck',code:res.error}}   // quota stays Q-locked (held) until the new IV is out
 const ls=f.lines.map(l=>({sku:l.sku,qty:l.qty,price:l.price,...(l.lineType==='tester'?{lineType:'tester'}:{})}));o.lines=ls.map(l=>Object.assign({},l));o.sku=ls[0].sku;o.qty=ls.reduce((s,l)=>s+l.qty,0);o.price=ls[0].price;
 if(o.draft)o.draft.lines=ls.map(l=>({sku:l.sku,qty:l.qty,price:l.price,lineType:l.lineType||'sale'}));if(o.submit)o.submit.fp=orderFingerprint(o);if(o.quotaCheck){o.quotaCheck.orderFingerprint=orderFingerprint(o);o.quotaCheck.rows=orderQuota(o)}
 d.lines=ls;d.invoice=res.no;d.ivNo=res.no;d.invoiceTime=Date.now();d.invoiceActor=session.role;const w=fuWMS(o);if(w&&w.status!=='cancelled'){w.items=fuItems(o);w.orderFingerprint=orderFingerprint(o)}
 const u=cr7Use(o.id,ls,'IV '+res.no);f.status='done';f.newIv=res.no;f.doneAt=Date.now();f.released=u.released;o.ivFixes=(o.ivFixes||[]).concat([f]);delete o.ivFix;
 orderEvent(o,'cr7EvIvFix',f.oldIv+' → '+res.no);opsAudit('cr7RtAudit',o.id+' · IV fix',[o.partner],{iv:f.oldIv},{iv:res.no,cn:f.cn,released:u.released});persist();return{ok:true,done:true,cn:f.cn,iv:res.no,released:u.released}}

/* ---------------------------------------------------------------- I1 · every CN with its type (returns · cancel 07h · IV fix) */
function cr7CnRows(){const rows=[];(db.returns||[]).filter(r=>r.creditNo&&visiblePartner(partner(r.partner))).forEach(r=>rows.push({no:r.creditNo,type:cr7CnType(r),orderId:r.orderId,partner:r.partner,ref:r.id,at:r.creditTime||r.time,qty:r.lines.reduce((s,l)=>s+l.qty,0),amount:r.creditAmount||0,fed:true}));
 db.orders.filter(o=>visiblePartner(partner(o.partner))).forEach(o=>{const q=o.cancelReq;if(q&&q.cn)rows.push({no:q.cn,type:'cancel-iv',orderId:o.id,partner:o.partner,ref:(orderDoc(o)||{}).ivVoid?.[0]||(orderDoc(o)||{}).invoice||'',at:q.doneAt||q.at,qty:cr7CxLines(o).reduce((s,l)=>s+l.qty,0),amount:0,fed:false});
  (o.ivFixes||[]).concat(o.ivFix?[o.ivFix]:[]).forEach(f=>rows.push({no:f.cn,type:'cancel-iv',orderId:o.id,partner:o.partner,ref:f.oldIv+(f.newIv?' → '+f.newIv:''),at:f.at,qty:0,amount:0,fed:false}))});
 return rows.sort((a,b)=>(b.at||0)-(a.at||0))}
function cr7CnPill(type){return `<span class="pill ${type==='rma'?'ok':type==='bounce'?'warn':''}" data-cr7-cntype="${type}">${t('cr7CnT_'+(type==='cancel-iv'?'cancelIv':type))}</span>`}

/* ---------------------------------------------------------------- I8 · Return Pipeline: RMA not yet received + bounced in transit + received Good with short shelf life */
function cr7PipeRows(){const rows=[],ecom=cr7EcomShelf();(db.returns||[]).filter(r=>cr7RtModel(r)&&visiblePartner(partner(r.partner))).forEach(r=>{
  if(['approval','requested'].includes(r.status))r.lines.forEach(l=>rows.push({src:r.auto==='deliveryFail'||r.cnType==='bounce'?'bounce':'rma',ref:r.id,orderId:r.orderId,sku:l.sku,lot:l.lot||'',qty:l.qty,eta:r.eta||cr7AddDays(dateKey(r.time),7),expiry:l.expiry||''}));
  else if(['inspected','credited'].includes(r.status))r.lines.filter(l=>l.goodShort>0).forEach(l=>rows.push({src:'short',ref:r.id,orderId:r.orderId,sku:l.sku,lot:l.lot||'',qty:l.goodShort,eta:dateKey(r.wmsReceiptAt||r.inspectedAt||r.time),expiry:l.expiry||''}))});
 rows.forEach(x=>{x.sellBy=x.expiry?cr7AddDays(x.expiry,-ecom):'';x.value=Math.round(x.qty*cr7ListPrice(x.sku)*100)/100});return rows.sort((a,b)=>String(a.sellBy||'9').localeCompare(String(b.sellBy||'9')))}
function cr7PipeExport(){const rows=cr7PipeRows();opsCSV('return-pipeline-'+opsDay()+'.csv',['SKU',t('cr7RmaLot'),t('qty'),t('cr7PipeEta'),t('cr7RmaExp'),t('cr7PipeSellBy'),t('cr7PipeValue'),'Source','Ref',t('orderNo')],rows.map(x=>[x.sku,x.lot,x.qty,x.eta,x.expiry,x.sellBy,x.value,x.src,x.ref,x.orderId]))}

/* ---------------------------------------------------------------- UI · returns page tabs · RMA rows (approve / inspect / CN) · CN list · pipeline */
function cr7RtTabs(){return `<div class="work-family-tabs cr7-rt-tabs" role="tablist">${['rma','cn','pipe'].map(k=>`<button type="button" role="tab" class="${k===cr7RtTab?'active selected':''}" aria-selected="${k===cr7RtTab}" data-cr7-rt-tab="${k}">${t('cr7RtTab_'+k)}</button>`).join('')}</div>`}
function cr7CnPage(){const rows=cr7CnRows();return `<section class="panel" data-cr7-cnlist><div class="panelhead"><h2>${t('cr7RtTab_cn')}</h2><span class="pill">${n(rows.length)}</span></div>${opsTable(['CN',t('cr7CnType'),t('orderNo'),'Ref',t('qty'),L('มูลค่า','Amount')],rows.map(x=>`<tr data-cr7-cn-row="${esc(x.no)}"><td>${esc(x.no)}<small>${x.at?fmtDateTime(x.at):''}</small></td><td>${cr7CnPill(x.type)}<small>${t(x.fed?'cr7CnFed':'cr7CnNotFed')}</small></td><td>${esc(x.orderId)}<small>${esc((partner(x.partner)||{}).name||'')}</small></td><td>${esc(x.ref)}</td><td class="num">${x.qty?n(x.qty):'—'}</td><td class="num">${x.amount?money(x.amount):'—'}</td></tr>`))}</section>`}
function cr7PipePage(){const rows=cr7PipeRows(),tq=rows.reduce((s,x)=>s+x.qty,0),tv=rows.reduce((s,x)=>s+x.value,0);
 return `<section class="panel" data-cr7-pipe><div class="panelhead"><h2>${t('cr7RtTab_pipe')}</h2><button type="button" data-cr7-pipe-export>${t('export')}</button></div><div class="panelbody"><p class="small">${t('cr7PipeNote')}</p></div>${opsTable(['SKU · '+t('cr7RmaLot'),t('qty'),t('cr7PipeEta'),t('cr7RmaExp'),t('cr7PipeSellBy'),t('cr7PipeValue')],rows.map(x=>`<tr data-cr7-pipe-row="${esc(x.src)}"><td>${esc(x.sku)}<small>${esc(x.lot||'—')} · ${t('cr7PipeSrc_'+x.src)} · ${esc(x.ref)}</small></td><td class="num">${n(x.qty)}</td><td>${esc(x.eta)}</td><td>${esc(x.expiry||'—')}</td><td><b>${esc(x.sellBy||'—')}</b>${x.sellBy&&x.sellBy<opsDay()?` <span class="pill bad" data-cr7-pipe-past>${L('เลยกำหนด','Past due')}</span>`:''}</td><td class="num">${money(x.value)}</td></tr>`).concat(rows.length?[`<tr data-cr7-pipe-total><td><b>${t('cr7PipeTotal')}</b></td><td class="num"><b>${n(tq)}</b></td><td></td><td></td><td></td><td class="num"><b>${money(tv)}</b></td></tr>`]:[]))}</section>`}
const cr7IRetPage=opsReturnsPage;opsReturnsPage=function(){const h=cr7IRetPage();return cr7RtTab==='cn'?cr7RtTabs()+cr7CnPage():cr7RtTab==='pipe'?cr7RtTabs()+cr7PipePage():cr7RtTabs()+h};
const cr7IRmaState=opsRmaState;opsRmaState=function(s){return s==='approval'?t('cr7RmaWait'):cr7IRmaState(s)};
/* the RMA table: CR-07 rows get the CN type, the approval and the new inspect / CN buttons (v1.6 rows unchanged) */
const cr7IRetTable=opsReturnTable;
function cr7RtRow(r){const o=db.orders.find(x=>x.id===r.orderId),con=cr7IsConsign(o),q=r.lines.reduce((s,l)=>s+l.qty,0),gs=r.lines.reduce((s,l)=>s+(l.goodShort||0),0);
 const acts=(r.status==='approval'&&cr7RmaCanApprove(r)?`<button data-cr7-rma-ok="${r.id}">${t('cr7RmaOk')}</button><button data-cr7-rma-no="${r.id}">${t('reject')}</button>`:'')+(['requested','inspected'].includes(r.status)&&opsWarehouse()?`<button data-cr7-insp="${r.id}">${t('opsInspectReturn')}</button>`:'')+(!con&&cr7CnCan(r)?`<button data-cr7-cn="${r.id}">${t('cr7CnIssue')}</button>`:'')+(con?`<small data-cr7-consign-ro>${t('cr7CnConsign')}</small>`:'');
 return `<tr data-cr7-rma="${esc(r.id)}"><td>${esc(r.id)}<small>${esc(r.reason)}</small></td><td>${esc(r.orderId)}</td><td>${n(q)}<small>${L('ดี / เสีย','Good / damaged')}: ${n(r.lines.reduce((s,l)=>s+(l.good||0),0))}${gs?' ('+n(gs)+' ⏳)':''} / ${n(r.lines.reduce((s,l)=>s+(l.damaged||0),0))}</small></td><td>${esc(opsRmaState(r.status))}</td><td>${esc(r.creditNo||'—')} ${con?`<span class="pill">${t('cr7ConsignRO')}</span>`:cr7CnPill(cr7CnType(r))}<small>${r.creditAmount?money(r.creditAmount):''}</small></td><td>${acts}</td></tr>`}
opsReturnTable=function(rs){if(!rs.some(r=>cr7RtModel(r)))return cr7IRetTable(rs);return opsTable([t('ref'),t('orderNo'),t('qty'),t('status'),'Credit Note',t('actions')],rs.slice().reverse().map(r=>cr7RtModel(r)?cr7RtRow(r):(cr7IRetTable([r]).match(/<tbody>([\s\S]*)<\/tbody>/)||['',''])[1]))};
/* RMA form for CR-07 orders (lot + expiry per line) · inspect form · approve / reject */
const cr7IRetForm=opsReturnForm;opsReturnForm=function(orderId){const o=db.orders.find(x=>x.id===orderId);if(o&&cr7ShipModel(o))return cr7RmaModal(orderId);return cr7IRetForm(orderId)};
function cr7RmaModal(id){const o=db.orders.find(x=>x.id===id);if(!cr7RmaCan(o))return toast(t(o&&cr7IsConsign(o)?'cr7CnConsign':'denied'));const g={};getOrderLines(o).forEach(l=>g[l.sku]=(g[l.sku]||0)+l.qty);
 const f=opsModal(t('cr7RmaNew')+' · '+o.id,`<p class="small">IV ${esc(orderDoc(o).invoice)}${o.draft&&o.draft.ref?' · PO '+esc(o.draft.ref):''}</p><div class="formgrid"><label>${t('cr7RmaWhy')}<select name="why" required>${CR7_RMA_WHY.map(k=>`<option value="${k}">${t('cr7RmaW_'+k)}</option>`).join('')}</select></label><label>${t('note')}<input name="note" maxlength="200"></label><label>${t('cr7RmaPhoto')}<input name="photo" maxlength="120" placeholder="IMG_0001.jpg"></label><label>${t('cr7RmaEta')}<input type="date" name="eta" value="${cr7AddDays(opsDay(),7)}"></label></div>
  ${Object.entries(g).map(([sku,q],i)=>{const lot=(cr7ShippedLots(o,sku)[0])||{};return `<h3>${esc(sku)} · ${n(q-cr7RmaClaimed(o,sku))} ${t('pcs')}</h3><div class="formgrid" data-cr7-rma-line="${esc(sku)}"><label>${t('qty')}<input type="number" data-k="qty" min="0" max="${q-cr7RmaClaimed(o,sku)}" step="1" value="0"></label><label>${t('cr7RmaLot')}<input data-k="lot" maxlength="40" value="${esc(lot.lot||'')}"></label><label>${t('cr7RmaExp')}<input type="date" data-k="expiry" value="${esc(lot.exp||'')}"></label></div>`}).join('')}`,t('cr7RmaNew'),'cr7-rma');
 f.onsubmit=e=>{e.preventDefault();const lines=[...f.querySelectorAll('[data-cr7-rma-line]')].map(x=>({sku:x.dataset.cr7RmaLine,qty:+x.querySelector('[data-k=qty]').value,lot:x.querySelector('[data-k=lot]').value,expiry:x.querySelector('[data-k=expiry]').value})).filter(l=>l.qty>0);
  opsFeedback(cr7RmaOpen(o,{why:f.elements.why.value,note:f.elements.note.value,photo:f.elements.photo.value,eta:f.elements.eta.value,lines}))}}
function cr7InspectModal(id){const r=(db.returns||[]).find(x=>x.id===id);if(!r||!opsWarehouse())return;const g7=cr7G7(r.partner);
 const f=opsModal(t('cr7InspTitle')+' · '+id,`<p class="small">G7 ${n(g7)} ${L('วัน','days')} · ${t('cr7InspShort')}</p>`+r.lines.map((l,i)=>`<h3>${esc(l.sku)} · ${n(l.reqQty??l.qty)} ${t('pcs')}</h3><div class="formgrid" data-cr7-insp-line="${i}"><label>${t('cr7InspActual')}<input type="number" data-k="actual" min="0" max="${l.reqQty??l.qty}" value="${l.reqQty??l.qty}"></label><label>${t('cr7RmaLot')}<input data-k="lot" maxlength="40" value="${esc(l.lot||'')}"></label><label>${t('cr7RmaExp')}<input type="date" data-k="expiry" value="${esc(l.expiry||'')}"></label><label>${t('cr7InspGood')}<input type="number" data-k="good" min="0" value="${l.good??(l.reqQty??l.qty)}"></label><label>${t('cr7InspBad')}<input type="number" data-k="bad" min="0" value="${l.damaged??0}"></label></div>`).join('')+`<label class="full">${t('f6Reason')}<input name="reason" maxlength="200" value="${esc(r.badReason||'')}"></label>`,L('บันทึก','Save'),'cr7-inspect');
 f.onsubmit=e=>{e.preventDefault();const v=(x,k)=>x.querySelector(`[data-k=${k}]`).value;opsFeedback(cr7Inspect(id,[...f.querySelectorAll('[data-cr7-insp-line]')].map(x=>({actual:+v(x,'actual'),lot:v(x,'lot'),expiry:v(x,'expiry'),good:+v(x,'good'),bad:+v(x,'bad')})),f.elements.reason.value))}}
const cr7IInspForm=opsInspectForm;opsInspectForm=function(id){const r=(db.returns||[]).find(x=>x.id===id);if(r&&cr7RtModel(r))return cr7InspectModal(id);return cr7IInspForm(id)};
function cr7IvFixModal(id){const o=db.orders.find(x=>x.id===id);if(!cr7IvFixCan(o))return toast(t(o&&cr7OutOfWh(o)?'cr7IvFixOut':'denied'));const ls=getOrderLines(o);
 const f=opsModal(t('cr7IvFix')+' · '+(orderDoc(o).invoice||''),`<p class="small">${t('cr7IvFixLocked')}</p><div class="tablewrap"><table><thead><tr><th>SKU</th><th class="num">${t('qty')}</th><th class="num">${t('price')}</th></tr></thead><tbody>${ls.map((l,i)=>`<tr data-cr7-fix-line="${i}"><td>${esc(l.sku)}</td><td class="num"><input type="number" data-k="qty" min="0" max="${l.qty}" value="${l.qty}"></td><td class="num"><input type="number" data-k="price" min="0" step="0.01" value="${l.price}"></td></tr>`).join('')}</tbody></table></div>`,t('cr7IvFix'),'cr7-ivfix');
 f.onsubmit=e=>{e.preventDefault();const r=cr7IvFix(o,{lines:[...f.querySelectorAll('[data-cr7-fix-line]')].map(x=>({qty:+x.querySelector('[data-k=qty]').value,price:+x.querySelector('[data-k=price]').value}))});if(r.ok&&!r.pending){$('#modal').close();render();cr7Refresh(id);toast(t('cr7IvFixDone'))}else if(r.pending){$('#modal').close();render();toast(t('cr7Stuck'))}else $('#opsError').textContent=t(r.error)}}
/* drawer: fix-IV button (Account · goods still in) · RMA of the order with its CN type */
const cr7IOrderHTML=cr6OrderHTML;cr6OrderHTML=function(o,back){let h=cr7IOrderHTML(o,back);if(!o)return h;let add='';
 if(cr7IvFixCan(o))add+=`<p><button type="button" class="quiet" data-cr7-ivfix="${esc(o.id)}">✎ ${t('cr7IvFix')}</button>${o.ivFix?` <span class="pill warn">${t('cr7IvFixLocked')}</span>`:''}</p>`;
 const cns=cr7CnRows().filter(x=>x.orderId===o.id);if(cns.length)add+=`<p class="small" data-cr7-order-cn>${cns.map(x=>esc(x.no)+' '+cr7CnPill(x.type)).join(' · ')}</p>`;
 if(!add)return h;return h.includes('<div class="cr6-acts">')?h.replace('<div class="cr6-acts">',add+'<div class="cr6-acts">'):h+add};
/* ⚑ returning also while the RMA waits for approval */
const cr7IFlags=cr7Flags;cr7Flags=function(o){const f=cr7IFlags(o);if(o&&!f.includes('returning')&&(db.returns||[]).some(x=>x.orderId===o.id&&x.status==='approval'))f.push('returning');return f};
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-cr7-rt-tab],[data-cr7-rma-ok],[data-cr7-rma-no],[data-cr7-insp],[data-cr7-cn],[data-cr7-pipe-export],[data-cr7-ivfix]');if(!el)return;e.preventDefault();e.stopPropagation();const d=el.dataset;
 if(d.cr7RtTab){cr7RtTab=d.cr7RtTab;return render()}
 if(d.cr7RmaOk){const r=cr7RmaApprove(d.cr7RmaOk);render();return toast(r.ok?(r.next?t('cr7RmaNext'):t('success')):t(r.error))}
 if(d.cr7RmaNo){const f=opsModal(t('reject')+' · '+d.cr7RmaNo,`<label>${t('reason')}<input name="reason" required maxlength="200"></label>`,t('reject'),'cr7-rma-no');f.onsubmit=ev=>{ev.preventDefault();opsFeedback(cr7RmaReject(d.cr7RmaNo,f.elements.reason.value))};return}
 if(d.cr7Insp)return cr7InspectModal(d.cr7Insp);
 if(d.cr7Cn){const r=cr7CnIssue(d.cr7Cn);render();return toast(r.ok?t('cr7CnDone')+' · '+(r.no||''):t(r.error))}
 if(d.cr7PipeExport!==undefined&&el.matches('[data-cr7-pipe-export]'))return cr7PipeExport();
 if(d.cr7Ivfix)return cr7IvFixModal(d.cr7Ivfix)},true);
/* ================================================================ CR-07j · Quota Management (Diagram 5): monthly cycle · capacity check · batch move · auto drafts · non-sale tab · quota per stage · SKU status rules */
Object.assign(dict.th,{cr7QmTab_base:'โควตาและคำขอ',cr7QmTab_cycle:'รอบจัดสรรรายเดือน',cr7QmTab_batch:'โยก Quota',cr7QmTab_ns:'Quota ไม่ขาย',cr7QmTab_stage:'Quota ในแต่ละขั้น',
 cr7CySt_draft:'ร่าง',cr7CySt_review:'ตรวจ',cr7CySt_approved:'อนุมัติ',cr7CySt_active:'เปิดใช้',cr7CySrc_sop:'ข้อเสนอ S&OP',cr7CySrc_copy:'คัดลอกเดือนก่อน',cr7CySrc_upload:'อัปโหลด Excel / CSV',cr7CyNew:'สร้างร่าง',cr7CyMonth:'เดือน',cr7CyCap:'ของรองรับ',cr7CySum:'ΣQuota',cr7CyOver:'เกินของรองรับ',
 cr7CyNoSop:'ยังไม่มีข้อเสนอ Quota จาก S&OP ของเดือนนี้',cr7CyCutoff:'เลยวันปิดรับแก้ (วันที่ 20 ของเดือนก่อน)',cr7CyNeedPrio:'ΣQuota เกินของรองรับ — จัดลำดับช่องทางก่อนส่งอนุมัติ',cr7CyPrio:'จัดลำดับช่องทาง (MT → TT → ECOM → Direct)',cr7CySubmit:'ส่งอนุมัติ',cr7CyApprove:'อนุมัติรอบ',cr7CyActivate:'เปิดใช้',cr7CyNotYet:'ยังไม่ถึงวันที่ 1 ของเดือน',cr7CySelf:'ผู้ร่างอนุมัติเองไม่ได้',cr7CyNeedCeo:'เกิน 110% ของเดือนก่อน — CEO อนุมัติต่อ',cr7CyExists:'มีรอบของเดือนนี้แล้ว',
 cr7BaFrom:'ต้นทาง',cr7BaTo:'ปลายทาง',cr7BaNew:'สร้าง Batch',cr7BaCheck:'ตรวจทุกบรรทัด',cr7BaBad:'มีบรรทัดไม่ผ่าน — ไม่ใช้ทั้ง Batch',cr7BaFree:'ย้ายได้เฉพาะส่วนว่าง',cr7BaStatusBad:'สถานะสินค้าไม่อนุญาต',cr7BaApply:'อนุมัติและใช้ทั้ง Batch',cr7BaRevert:'ย้อนกลับทั้ง Batch',cr7BaRevertBad:'ส่วนที่ย้ายไปถูกใช้แล้ว ย้อนกลับไม่ได้',cr7BaSelf:'ผู้สร้างอนุมัติเองไม่ได้',cr7BaPreview:'ก่อน → หลัง',cr7BaAuto:'ระบบเสนอ',cr7BaWhy_submit:'Submit ไม่ผ่านเพราะ Quota',cr7BaWhy_low:'ผ่าน 60% ของเดือนแต่ใช้ < 40%',cr7BaWhy_manual:'สร้างเอง',cr7BaScan:'หาข้อเสนอโยก',
 cr7BaSt_draft:'ร่าง',cr7BaSt_approval:'รออนุมัติ',cr7BaSt_applied:'ใช้แล้ว',cr7BaSt_reverted:'ย้อนกลับแล้ว',cr7BaSt_rejected:'ไม่อนุมัติ',cr7BaSend:'ส่งอนุมัติ',
 cr7StHold:'สินค้าสถานะ Hold — หยุดรับ Submit ใหม่',cr7StDisc:'สินค้า Discontinued — ปิด Quota',cr7SkuStatus:'สถานะสินค้า',cr7QsStage:'ขั้น',cr7QsOrders:'ออเดอร์',cr7QmAudit:'Quota Management'});
Object.assign(dict.en,{cr7QmTab_base:'Quota & requests',cr7QmTab_cycle:'Monthly cycle',cr7QmTab_batch:'Move quota',cr7QmTab_ns:'Non-sale quota',cr7QmTab_stage:'Quota by stage',
 cr7CySt_draft:'Draft',cr7CySt_review:'Review',cr7CySt_approved:'Approved',cr7CySt_active:'Active',cr7CySrc_sop:'S&OP proposal',cr7CySrc_copy:'Copy last month',cr7CySrc_upload:'Upload Excel / CSV',cr7CyNew:'Create draft',cr7CyMonth:'Month',cr7CyCap:'Capacity',cr7CySum:'ΣQuota',cr7CyOver:'Over capacity',
 cr7CyNoSop:'No S&OP quota proposal for this month yet',cr7CyCutoff:'Past the edit cut-off (20th of the month before)',cr7CyNeedPrio:'ΣQuota exceeds capacity — set the channel priority before approval',cr7CyPrio:'Apply channel priority (MT → TT → ECOM → Direct)',cr7CySubmit:'Send for approval',cr7CyApprove:'Approve cycle',cr7CyActivate:'Activate',cr7CyNotYet:'Not the 1st of the month yet',cr7CySelf:'The drafter cannot approve',cr7CyNeedCeo:'Over 110% of last month — the CEO approves next',cr7CyExists:'A cycle for this month already exists',
 cr7BaFrom:'From',cr7BaTo:'To',cr7BaNew:'New batch',cr7BaCheck:'Check every line',cr7BaBad:'A line fails — the batch is not applied',cr7BaFree:'Only the free part can move',cr7BaStatusBad:'Product status does not allow it',cr7BaApply:'Approve and apply the whole batch',cr7BaRevert:'Revert the whole batch',cr7BaRevertBad:'The moved quota is already in use — cannot revert',cr7BaSelf:'The creator cannot approve',cr7BaPreview:'Before → after',cr7BaAuto:'System proposal',cr7BaWhy_submit:'Submit short of quota',cr7BaWhy_low:'60% of the month gone, < 40% used',cr7BaWhy_manual:'Manual',cr7BaScan:'Find move proposals',
 cr7BaSt_draft:'Draft',cr7BaSt_approval:'Waiting for approval',cr7BaSt_applied:'Applied',cr7BaSt_reverted:'Reverted',cr7BaSt_rejected:'Rejected',cr7BaSend:'Send for approval',
 cr7StHold:'SKU on Hold — no new Submit',cr7StDisc:'SKU discontinued — quota closed',cr7SkuStatus:'Product status',cr7QsStage:'Stage',cr7QsOrders:'Orders',cr7QmAudit:'Quota management'});
const CR7_CH_ORDER_DEF=['MT','TT','ECOM','Direct'],CR7_SKU_ST=['NPD','Active','Phase-out','Clearance','Hold','Discontinued'];
let cr7QmTab='base';
function cr7Ch(pid){const p=partner(pid);if(!p)return'';if(cr7IsDirect(p)||p.type==='DIRECT')return'Direct';const g=String((typeof orgPartnerGroup==='function'&&orgPartnerGroup(p))||p.type||'').toUpperCase();return g==='ECOM'||p.type==='ECOM'||p.type==='O'?'ECOM':p.type==='TT'?'TT':p.type==='MT'?'MT':g}
function cr7ChOrder(){return(db.cr7Settings&&db.cr7Settings.chOrder)||CR7_CH_ORDER_DEF}
function cr7MonthAdd(m,n){const[y,mo]=m.split('-').map(Number),d=new Date(Date.UTC(y,mo-1+n,1));return d.toISOString().slice(0,7)}
function cr7CurMonth(){return cr7HoldMonth()}

/* ---------------------------------------------------------------- J9 · product status rules */
function cr7SkuStatus(sku){const m=typeof opsMaster==='function'?opsMaster(sku):null;if(!m)return'Active';if(m.cr7Status)return m.cr7Status;const lc=m.lifecycle||m.status;return lc==='New'||lc==='NPD'?'NPD':lc==='Discontinue'||lc==='Discontinued'?'Discontinued':lc==='Clearance'?'Clearance':'Active'}
function cr7SetSkuStatus(sku,st){if(!session||!['admin','director'].includes(session.role))return{ok:false,error:'denied'};const m=opsMaster(sku);if(!m||!CR7_SKU_ST.includes(st))return{ok:false,error:'required'};const before=cr7SkuStatus(sku);m.cr7Status=st;opsAudit('cr7QmAudit',sku+' · '+st,[],{status:before},{status:st});persist();return{ok:true}}
const cr7JCheckRows=cr7CheckRows;cr7CheckRows=function(o,lines){return cr7JCheckRows(o,lines).map(r=>{const st=cr7SkuStatus(r.sku);return st==='Hold'||st==='Discontinued'?{...r,avail:0,res:'fail',hold:st,why:st==='Hold'?'cr7StHold':'cr7StDisc'}:r})};

/* ---------------------------------------------------------------- J1–J3 · monthly cycle: draft (S&OP · copy · upload) → review (≤ capacity) → approve → active */
function cr7Cycles(){if(!Array.isArray(db.cr7Cycles))db.cr7Cycles=[];return db.cr7Cycles}
function cr7CyCanDraft(){return!!session&&['admin','planner'].includes(session.role)}
function cr7CyCutoff(month){return cr7MonthAdd(month,-1)+'-20'}   // G8
function cr7CyEditable(c){return!!c&&c.status==='draft'&&opsDay()<=cr7CyCutoff(c.month)}
function cr7CyApprovedQty(month,pid,sku){return(db.allocations||[]).filter(a=>a.partner===pid&&a.sku===sku&&a.status==='approved'&&(a.month||cr7CurMonth())===month).reduce((s,a)=>s+a.qty,0)}
function cr7CyNew(month,source,text){if(!cr7CyCanDraft())return{ok:false,error:'denied'};if(!/^\d{4}-\d{2}$/.test(String(month||'')))return{ok:false,error:'required'};if(cr7Cycles().some(c=>c.month===month&&c.status!=='rejected'))return{ok:false,error:'cr7CyExists'};let rows=[];
 if(source==='copy'){const prev=cr7MonthAdd(month,-1),agg={};(db.allocations||[]).filter(a=>a.status==='approved'&&(a.month||cr7CurMonth())===prev).forEach(a=>{const k=a.partner+'|'+a.sku;agg[k]=(agg[k]||0)+a.qty});rows=Object.entries(agg).filter(([,q])=>q>0).map(([k,q])=>{const[partner,sku]=k.split('|');return{partner,sku,qty:q}})}
 else if(source==='sop'){const agg={};(db.allocations||[]).filter(a=>a.status==='draft'&&a.month===month).forEach(a=>{const k=a.partner+'|'+a.sku;agg[k]=(agg[k]||0)+a.qty});rows=Object.entries(agg).map(([k,q])=>{const[partner,sku]=k.split('|');return{partner,sku,qty:q}});if(!rows.length)return{ok:false,error:'cr7CyNoSop'}}
 else if(source==='upload'){const bad=[];String(text||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean).forEach((ln,i)=>{const[p,s,q]=ln.split(/[,\t;]/).map(x=>x.trim());if(i===0&&/partner|account/i.test(p))return;const qty=Number(q);if(!partner(p)||!opsMaster(s)||!Number.isSafeInteger(qty)||qty<0)bad.push(i+1);else rows.push({partner:p,sku:s,qty})});if(bad.length||!rows.length)return{ok:false,error:'required',lines:bad}}
 else return{ok:false,error:'required'};
 const c={id:'QC-'+month,month,source,status:'draft',rows,by:cr7Uid(),byRole:session.role,at:Date.now(),oks:[],events:[{at:Date.now(),to:'draft',by:session.role,note:source}]};cr7Cycles().push(c);opsAudit('cr7QmAudit','cycle '+month,[],null,{source,rows:rows.length});persist();return{ok:true,cycle:c}}
function cr7CyEdit(id,pid,sku,qty){const c=cr7Cycles().find(x=>x.id===id);if(!cr7CyCanDraft()||!c)return{ok:false,error:'denied'};if(!cr7CyEditable(c))return{ok:false,error:c.status==='draft'?'cr7CyCutoff':'denied'};qty=Number(qty);if(!Number.isSafeInteger(qty)||qty<0||!partner(pid)||!opsMaster(sku))return{ok:false,error:'required'};
 const r=c.rows.find(x=>x.partner===pid&&x.sku===sku);if(r)r.qty=qty;else c.rows.push({partner:pid,sku,qty});delete c.prio;persist();return{ok:true}}
/* J2 · capacity per SKU for the month = WMS usable (− held) + incoming of the month · read-only from Supply */
function cr7CyIncoming(sku,month){const P=db.poPlan;if(!P)return 0;return Object.values(P.edits||{}).concat(P.added||[]).filter(e=>e&&e.sku===sku&&String(e.eta||e.etaDate||'').slice(0,7)===month&&e.status!=='Received'&&e.status!=='Cancelled').reduce((s,e)=>s+(+e.qty||0),0)}
function cr7CyCap(sku,month){return Math.max(0,(typeof workPhysicalAvailable==='function'?workPhysicalAvailable(sku):0)+cr7CyIncoming(sku,month))}
function cr7CyOver(c){const sum={};c.rows.forEach(r=>sum[r.sku]=(sum[r.sku]||0)+r.qty);return Object.entries(sum).map(([sku,s])=>({sku,sum:s,cap:cr7CyCap(sku,c.month),st:cr7SkuStatus(sku)})).filter(x=>x.sum>x.cap||(x.st==='Discontinued'&&x.sum>0))}
/* channel priority: cut the lower channels first until ΣQuota ≤ capacity (Discontinued → 0) */
function cr7CyPrio(id,order){const c=cr7Cycles().find(x=>x.id===id);if(!c||!cr7CyCanDraft()||c.status!=='draft')return{ok:false,error:'denied'};order=Array.isArray(order)&&order.length?order:cr7ChOrder();const cut=[];
 cr7CyOver(c).forEach(x=>{let left=x.st==='Discontinued'?0:x.cap;const rows=c.rows.filter(r=>r.sku===x.sku).sort((a,b)=>{const ia=order.indexOf(cr7Ch(a.partner)),ib=order.indexOf(cr7Ch(b.partner));return(ia<0?99:ia)-(ib<0?99:ib)});
  rows.forEach(r=>{const q=Math.min(r.qty,Math.max(0,left));if(q<r.qty)cut.push({partner:r.partner,sku:r.sku,from:r.qty,to:q});left-=q;r.qty=q})});
 c.prio={order,at:Date.now(),by:session.role,cut};c.events.push({at:Date.now(),to:'prio',by:session.role,note:cut.length+' cut'});persist();return{ok:true,cut}}
function cr7CyTotal(rows){return rows.reduce((s,r)=>s+r.qty,0)}
function cr7CyNeed(c){const prev=cr7MonthAdd(c.month,-1),pt=(db.allocations||[]).filter(a=>a.status==='approved'&&(a.month||cr7CurMonth())===prev).reduce((s,a)=>s+a.qty,0);return pt>0&&cr7CyTotal(c.rows)>pt*1.1?['director','ceo']:['director']}
function cr7CySubmit(id){const c=cr7Cycles().find(x=>x.id===id);if(!c||!cr7CyCanDraft()||c.status!=='draft')return{ok:false,error:'denied'};if(cr7CyOver(c).length)return{ok:false,error:'cr7CyNeedPrio',over:cr7CyOver(c)};
 c.status='review';c.need=cr7CyNeed(c);c.events.push({at:Date.now(),to:'review',by:session.role});persist();return{ok:true,need:c.need}}
function cr7CyCanApprove(c){if(!c||c.status!=='review'||!session||c.by===cr7Uid()||(c.oks||[]).some(k=>k.by===cr7Uid()))return false;const next=(c.need||['director']).find(r=>!c.oks.some(k=>k.step===r));return next==='ceo'?session.role==='ceo':session.role==='director'}
function cr7CyApprove(id){const c=cr7Cycles().find(x=>x.id===id);if(!c||c.status!=='review')return{ok:false,error:'required'};if(c.by===cr7Uid())return{ok:false,error:'cr7CySelf'};if(!cr7CyCanApprove(c))return{ok:false,error:'denied'};
 const step=c.need.find(r=>!c.oks.some(k=>k.step===r));c.oks.push({step,by:cr7Uid(),role:session.role,at:Date.now()});if(c.need.every(r=>c.oks.some(k=>k.step===r))){c.status='approved';c.events.push({at:Date.now(),to:'approved',by:session.role})}
 opsAudit('cr7QmAudit','cycle '+c.month+' · '+step,[],null,{status:c.status});persist();return{ok:true,status:c.status,next:c.status==='review'?'ceo':null}}
/* 1st of the month: the approved cycle becomes the month's approved quota (free = quota − what is already held / used) */
function cr7CyActivate(id,force){const c=cr7Cycles().find(x=>x.id===id);if(!c||c.status!=='approved')return{ok:false,error:'required'};if(!force&&c.month>cr7CurMonth())return{ok:false,error:'cr7CyNotYet'};if(!session||!['admin','director','planner'].includes(session.role))return{ok:false,error:'denied'};
 let n=0;c.rows.forEach(r=>{const cur=cr7CyApprovedQty(c.month,r.partner,r.sku),d=r.qty-cur;if(!d)return;const own=(db.allocations||[]).filter(a=>a.partner===r.partner&&a.sku===r.sku&&a.status==='approved'&&(a.month||cr7CurMonth())===c.month);
  if(own.length){own[0].qty=Math.max(0,own[0].qty+d);own[0].cycle=c.id}else db.allocations.push({id:'AL-'+c.id+'-'+r.partner+'-'+r.sku,partner:r.partner,sku:r.sku,qty:r.qty,status:'approved',month:c.month,erp:'synced',note:'cycle '+c.id,time:Date.now(),cycle:c.id});n++});
 c.status='active';c.activatedAt=Date.now();c.events.push({at:Date.now(),to:'active',by:session.role,note:n+' pairs'});opsAudit('cr7QmAudit','cycle '+c.month+' active',[],null,{pairs:n});persist();return{ok:true,changed:n}}

/* ---------------------------------------------------------------- J4–J6 · batch move: lines SKU × from → to · check every line · preview · approve = all or nothing · revert */
function cr7Batches(){if(!Array.isArray(db.cr7Batches))db.cr7Batches=[];return db.cr7Batches}
function cr7BaCanMake(){return!!session&&(session.role==='admin'||fuCan('quota.batch')||fuCan('quota.request'))}
function cr7BaNew(lines,reason,auto){if(!auto&&!cr7BaCanMake())return{ok:false,error:'denied'};const ls=(lines||[]).map(l=>({sku:l.sku,from:l.from,to:l.to,qty:Number(l.qty)})).filter(l=>l.sku&&l.from&&l.to);if(!ls.length)return{ok:false,error:'required'};
 if(auto&&cr7Batches().some(b=>b.autoKey===auto.key&&['draft','approval','applied'].includes(b.status)))return{ok:true,already:true,batch:cr7Batches().find(b=>b.autoKey===auto.key)};
 db.cr7BatchSeq=(db.cr7BatchSeq||0)+1;const b={id:'QB-'+String(db.cr7BatchSeq).padStart(4,'0'),lines:ls,reason:String(reason||'').trim().slice(0,200),why:auto?auto.why:'manual',autoKey:auto?auto.key:null,status:'draft',by:auto?'system':cr7Uid(),byRole:auto?'system':session.role,at:Date.now(),month:cr7CurMonth(),oks:[]};
 cr7Batches().push(b);if(!auto)opsAudit('cr7QmAudit','batch '+b.id,[...new Set(ls.flatMap(l=>[l.from,l.to]))],null,{lines:ls.length});persist();return{ok:true,batch:b}}
function cr7BaCheck(b){const take={},errs=[];b.lines.forEach((l,i)=>{const e=[];if(!Number.isSafeInteger(l.qty)||l.qty<=0)e.push('required');if(!partner(l.from)||!partner(l.to)||l.from===l.to)e.push('required');const st=cr7SkuStatus(l.sku);if(['Hold','Discontinued'].includes(st))e.push('cr7BaStatusBad');
  const k=l.from+'|'+l.sku;take[k]=(take[k]||0)+(l.qty||0);const free=partner(l.from)?cr7QuotaState(l.from,l.sku).free:0;if(take[k]>free)e.push('cr7BaFree');if(e.length)errs.push({line:i,errors:[...new Set(e)]})});
 const capOk=true;return{ok:!errs.length&&capOk,errors:errs}}
function cr7BaPreview(b){const keys=new Set();b.lines.forEach(l=>{keys.add(l.from+'|'+l.sku);keys.add(l.to+'|'+l.sku)});return[...keys].map(k=>{const[pid,sku]=k.split('|'),st=partner(pid)?cr7QuotaState(pid,sku):{approved:0,free:0},d=b.lines.reduce((s,l)=>s+(l.sku===sku?(l.to===pid?l.qty:0)-(l.from===pid?l.qty:0):0),0);return{pid,sku,before:st.approved,after:st.approved+d,freeBefore:st.free,freeAfter:st.free+d}})}
function cr7BaNeed(b){const chs=new Set(b.lines.flatMap(l=>[cr7Ch(l.from),cr7Ch(l.to)]));return chs.size>1?['director']:['manager']}
function cr7BaSend(id){const b=cr7Batches().find(x=>x.id===id);if(!b||b.status!=='draft'||!cr7BaCanMake())return{ok:false,error:'denied'};if(b.by==='system'){b.by=cr7Uid();b.byRole=session.role}b.status='approval';b.need=cr7BaNeed(b);persist();return{ok:true,need:b.need}}
function cr7BaCanApprove(b){if(!b||b.status!=='approval'||!session||b.by===cr7Uid())return false;const need=b.need||cr7BaNeed(b);if(need[0]==='director')return session.role==='director';return(session.role==='manager'&&b.lines.every(l=>visiblePartner(partner(l.from))&&visiblePartner(partner(l.to))))||session.role==='director'}
function cr7BaApply(id){const b=cr7Batches().find(x=>x.id===id);if(!b||b.status!=='approval')return{ok:false,error:'required'};if(b.by===cr7Uid())return{ok:false,error:'cr7BaSelf'};if(!cr7BaCanApprove(b))return{ok:false,error:'denied'};
 const chk=cr7BaCheck(b);if(!chk.ok){b.lastCheck={at:Date.now(),errors:chk.errors};persist();return{ok:false,error:'cr7BaBad',errors:chk.errors}}
 const m=cr7CurMonth(),log=[];b.lines.forEach(l=>{let left=l.qty;(db.allocations||[]).filter(a=>a.partner===l.from&&a.sku===l.sku&&a.status==='approved'&&(a.month||m)===m).forEach(a=>{if(left<=0)return;const q=Math.min(a.qty,left);if(!q)return;log.push({id:a.id,d:-q});a.qty-=q;left-=q});
  let to=(db.allocations||[]).find(a=>a.partner===l.to&&a.sku===l.sku&&a.status==='approved'&&(a.month||m)===m);if(!to){to={id:'AL-'+b.id+'-'+l.to+'-'+l.sku,partner:l.to,sku:l.sku,qty:0,status:'approved',month:m,erp:'synced',note:'batch '+b.id,time:Date.now()};db.allocations.push(to);log.push({id:to.id,created:true,d:0})}to.qty+=l.qty;log.push({id:to.id,d:l.qty})});
 b.applied=log;b.status='applied';b.appliedAt=Date.now();b.oks.push({by:cr7Uid(),role:session.role,at:Date.now()});opsAudit('cr7QmAudit','batch '+b.id+' applied',[...new Set(b.lines.flatMap(l=>[l.from,l.to]))],null,{lines:b.lines});persist();return{ok:true,batch:b}}
function cr7BaReject(id,reason){const b=cr7Batches().find(x=>x.id===id);if(!b||b.status!=='approval'||!cr7BaCanApprove(b))return{ok:false,error:'denied'};b.status='rejected';b.rejectReason=String(reason||'').slice(0,200);persist();return{ok:true}}
function cr7BaRevert(id){const b=cr7Batches().find(x=>x.id===id);if(!b||b.status!=='applied')return{ok:false,error:'required'};if(!session||!(['director','admin'].includes(session.role)||cr7BaCanApprove(Object.assign({},b,{status:'approval'}))))return{ok:false,error:'denied'};
 const need={};b.lines.forEach(l=>{const k=l.to+'|'+l.sku;need[k]=(need[k]||0)+l.qty});if(Object.entries(need).some(([k,q])=>{const[p,s]=k.split('|');return cr7QuotaState(p,s).free<q}))return{ok:false,error:'cr7BaRevertBad'};
 b.applied.slice().reverse().forEach(x=>{const a=db.allocations.find(y=>y.id===x.id);if(a)a.qty-=x.d});db.allocations=db.allocations.filter(a=>!(b.applied.some(x=>x.created&&x.id===a.id)&&a.qty===0));b.status='reverted';b.revertedAt=Date.now();opsAudit('cr7QmAudit','batch '+b.id+' reverted',[],null,{});persist();return{ok:true}}
/* J6 · proposals: a Submit short of quota → draft batch from the channel's partner with the most free quota (once per order × SKU) · low usage after 60% of the month */
function cr7BaSuggestFrom(pid,sku,need){const ch=cr7Ch(pid);let best=null;(db.allocations||[]).filter(a=>a.status==='approved'&&a.sku===sku&&a.partner!==pid&&cr7Ch(a.partner)===ch).forEach(a=>{const f=cr7QuotaState(a.partner,sku).free;if(f>0&&(!best||f>best.free))best={pid:a.partner,free:f}});return best?{from:best.pid,qty:Math.min(need,best.free)}:null}
const cr7JSubmit=cr7SubmitDomain;cr7SubmitDomain=function(o){const r=cr7JSubmit(o);if(r&&r.ok&&r.result!=='pass'&&Array.isArray(r.rows)){const lines=[];r.rows.forEach(x=>{if(x.lineType!=='sale'||x.hold||x.quota==null||x.quota>=x.need)return;const s=cr7BaSuggestFrom(o.partner,x.sku,x.need-x.quota);if(s)lines.push({sku:x.sku,from:s.from,to:o.partner,qty:s.qty})});
  if(lines.length){const k='submit:'+o.id,made=cr7BaNew(lines,o.id,{why:'submit',key:k});if(made.ok){r.batch=made.batch.id;if(!made.already)orderEvent(o,'cr7EvBatch',made.batch.id)}}}return r};
function cr7BaScan(){if(!cr7BaCanMake())return{ok:false,error:'denied'};const day=+opsDay().slice(8,10),dim=new Date(Date.UTC(+opsDay().slice(0,4),+opsDay().slice(5,7),0)).getUTCDate();if(day/dim<0.6)return{ok:true,made:0,early:true};
 const m=cr7CurMonth(),bySku={};(db.allocations||[]).filter(a=>a.status==='approved'&&(a.month||m)===m&&visiblePartner(partner(a.partner))).forEach(a=>{(bySku[a.sku]||=new Set()).add(a.partner)});let made=0;
 Object.entries(bySku).forEach(([sku,ps])=>{const st=[...ps].map(pid=>({pid,ch:cr7Ch(pid),...cr7QuotaState(pid,sku)})).filter(x=>x.approved>0);const low=st.filter(x=>(x.approved-x.free)/x.approved<0.4&&x.free>0).sort((a,b)=>b.free-a.free)[0];if(!low)return;
  const hi=st.filter(x=>x.pid!==low.pid&&x.ch===low.ch&&(x.approved-x.free)/x.approved>=0.8).sort((a,b)=>(b.approved-b.free)/b.approved-(a.approved-a.free)/a.approved)[0];if(!hi)return;
  const q=Math.max(1,Math.floor(low.free/2)),r=cr7BaNew([{sku,from:low.pid,to:hi.pid,qty:q}],'',{why:'low',key:'low:'+m+':'+low.pid+':'+sku});if(r.ok&&!r.already)made++});return{ok:true,made}}
Object.assign(dict.th,{cr7EvBatch:'ระบบร่าง Batch โยก Quota'});Object.assign(dict.en,{cr7EvBatch:'System drafted a quota move batch'});

/* ---------------------------------------------------------------- J8 · quota by order stage (read-only · Diagram page 5) */
function cr7QsRows(){const S={};[1,2,3,4,5,6].forEach(s=>S[s]={stage:s,orders:[],reserved:0,locked:0,used:0});db.orders.filter(o=>liveOrder(o)||o.status==='completed').filter(o=>canAccessOrder(o)).forEach(o=>{const s=cr7Stage(o);if(!S[s])return;const hs=cr7OrderHolds(o.id,true);if(!hs.length)return;S[s].orders.push(o.id);hs.forEach(h=>{if(S[s][h.state]!=null)S[s][h.state]+=h.qty})});return Object.values(S)}

/* ---------------------------------------------------------------- UI · tabs on the quota page */
function cr7QmTabs(){const tabs=['base','cycle','batch','ns','stage'];return `<div class="work-family-tabs cr4-tabs cr7-qm-tabs" role="tablist">${tabs.map(k=>`<button type="button" role="tab" class="${k===cr7QmTab?'active selected':''}" aria-selected="${k===cr7QmTab}" data-cr7-qm-tab="${k}">${t('cr7QmTab_'+k)}</button>`).join('')}${workCanVisit('supQuota')?`<button type="button" class="cr7-qm-link" data-cr6-go="supQuota" data-cr7k-qva>${t('supQuota')} →</button>`:''}</div>`}
function cr7CyPage(){const cs=cr7Cycles().slice().sort((a,b)=>b.month.localeCompare(a.month)),can=cr7CyCanDraft(),next=cr7MonthAdd(cr7CurMonth(),1);
 let h=`<section class="panel" data-cr7-cycle><div class="panelhead"><h2>${t('cr7QmTab_cycle')}</h2>${can?`<div class="tools"><select id="cr7CySrc" aria-label="${t('cr7CyNew')}">${['sop','copy','upload'].map(s=>`<option value="${s}">${t('cr7CySrc_'+s)}</option>`).join('')}</select><input type="month" id="cr7CyMonth" value="${next}" aria-label="${t('cr7CyMonth')}"><button type="button" data-cr7-cy-new>${t('cr7CyNew')}</button></div>`:''}</div><div class="panelbody"><p class="small">G8 · ${t('cr7CyCutoff')} · ${t('cr7CyPrio')}</p></div>`;
 h+=opsTable([t('cr7CyMonth'),t('status'),t('cr7CySum'),t('cr7CyOver'),t('actions')],cs.map(c=>{const over=cr7CyOver(c);return `<tr data-cr7-cy-row="${esc(c.id)}"><td>${esc(c.month)}<small>${t('cr7CySrc_'+c.source)} · ${n(c.rows.length)} ${L('คู่','pairs')}</small></td><td><span class="pill ${c.status==='active'?'ok':''}">${t('cr7CySt_'+c.status)}</span>${c.need&&c.need.length>1?`<small>${n(c.oks.length)} / ${n(c.need.length)}</small>`:''}</td><td class="num">${n(cr7CyTotal(c.rows))}</td><td>${over.length?`<span class="pill bad" data-cr7-cy-over>${over.map(x=>esc(x.sku)+' '+n(x.sum)+' / '+n(x.cap)).slice(0,2).join(' · ')}${over.length>2?' …':''}</span>`:'—'}</td><td>${c.status==='draft'&&can&&over.length?`<button data-cr7-cy-prio="${esc(c.id)}">${t('cr7CyPrio')}</button>`:''}${c.status==='draft'&&can&&!over.length?`<button data-cr7-cy-submit="${esc(c.id)}">${t('cr7CySubmit')}</button>`:''}${cr7CyCanApprove(c)?`<button data-cr7-cy-ok="${esc(c.id)}">${t('cr7CyApprove')}</button>`:''}${c.status==='approved'&&c.month<=cr7CurMonth()&&session&&['admin','director','planner'].includes(session.role)?`<button data-cr7-cy-act="${esc(c.id)}">${t('cr7CyActivate')}</button>`:''}</td></tr>`}));return h+'</section>'}
function cr7BaPage(){const bs=cr7Batches().slice().reverse();let h=`<section class="panel" data-cr7-batch><div class="panelhead"><h2>${t('cr7QmTab_batch')}</h2>${cr7BaCanMake()?`<div class="tools"><button type="button" data-cr7-ba-scan>${t('cr7BaScan')}</button><button type="button" data-cr7-ba-new>${t('cr7BaNew')}</button></div>`:''}</div><div class="panelbody"><p class="small">${t('cr7BaFree')} · ${L('ในช่องทางเดียว = Sales Manager · ข้ามช่องทาง = Sales Director · ใช้ทั้ง Batch หรือไม่ใช้เลย','Within a channel = Sales Manager · across channels = Sales Director · all or nothing')}</p></div>`;
 h+=opsTable(['Batch',t('status'),'SKU · '+t('cr7BaFrom')+' → '+t('cr7BaTo'),t('actions')],bs.map(b=>`<tr data-cr7-ba-row="${esc(b.id)}"><td>${esc(b.id)}<small>${t('cr7BaWhy_'+(b.why||'manual'))}${b.reason?' · '+esc(b.reason):''}</small></td><td><span class="pill ${b.status==='applied'?'ok':b.status==='rejected'?'bad':''}">${t('cr7BaSt_'+b.status)}</span>${b.lastCheck?`<small class="bad" data-cr7-ba-bad>${t('cr7BaBad')}</small>`:''}</td><td>${b.lines.slice(0,3).map(l=>`${esc(l.sku)} · ${esc((partner(l.from)||{}).name||l.from)} → ${esc((partner(l.to)||{}).name||l.to)} <b>${n(l.qty)}</b>`).join('<br>')}${b.lines.length>3?'<br>…':''}</td><td>${b.status==='draft'&&cr7BaCanMake()?`<button data-cr7-ba-send="${esc(b.id)}">${t('cr7BaSend')}</button>`:''}${cr7BaCanApprove(b)?`<button data-cr7-ba-ok="${esc(b.id)}">${t('cr7BaApply')}</button><button data-cr7-ba-no="${esc(b.id)}">${t('reject')}</button>`:''}${b.status==='applied'&&session&&['director','admin'].includes(session.role)?`<button data-cr7-ba-rev="${esc(b.id)}">${t('cr7BaRevert')}</button>`:''}</td></tr>`));return h+'</section>'}
function cr7NsTabPage(){const m=cr7CurMonth(),rows=[];cr7NsQuota().filter(q=>q.month===m&&q.status==='approved').forEach(q=>{if(!rows.some(r=>r.type===q.type&&r.sku===q.sku))rows.push({type:q.type,sku:q.sku})});
 return `<section class="panel" data-cr7-nstab><div class="panelhead"><h2>${t('cr7QmTab_ns')} · ${esc(m)}</h2>${workCanVisit('nonsale')?`<button type="button" data-cr7-go="nonsale">${t('cr7NsQuick')}</button>`:''}</div><div class="panelbody"><p class="small">${L('ตั้งและอนุมัติในหน้าส่งของไม่คิดเงิน (Tester = Sales Director · KOL / Affiliate = หัวหน้า Marcom) · ตัวเลขชุดเดียวกัน','Set and approved on the free-goods page (Tester = Sales Director · KOL / Affiliate = Marcom lead) · same numbers')}</p></div>${opsTable([L('ประเภท','Type'),'SKU',t('quota'),'Q-'+L('จอง','reserved'),'Q-'+L('ล็อก','locked'),'Q-'+L('ใช้แล้ว','used'),L('ว่าง','Free')],rows.map(r=>{const s=cr7NsState(r.type,r.sku,m);return `<tr data-cr7-ns-q="${r.type}|${esc(r.sku)}"><td>${t('cr7Ns_'+r.type)!=='cr7Ns_'+r.type?t('cr7Ns_'+r.type):esc(r.type)}</td><td>${esc(r.sku)}</td><td class="num">${n(s.approved)}</td><td class="num">${n(s.reserved)}</td><td class="num">${n(s.locked)}</td><td class="num">${n(s.used)}</td><td class="num"><b>${n(s.free)}</b></td></tr>`}))}</section>`}
function cr7QsPage(){const rows=cr7QsRows();return `<section class="panel" data-cr7-qstage><div class="panelhead"><h2>${t('cr7QmTab_stage')}</h2><span class="pill">${t('readOnly')}</span></div>${opsTable([t('cr7QsStage'),t('cr7QsOrders'),'Q-'+L('จอง','reserved'),'Q-'+L('ล็อก','locked'),'Q-'+L('ใช้แล้ว','used')],rows.map(r=>`<tr data-cr7-qs="${r.stage}"><td>Stage ${r.stage}<small>${esc(t('cr7Stage'+r.stage)!=='cr7Stage'+r.stage?t('cr7Stage'+r.stage):'')}</small></td><td>${r.orders.length?`<details><summary>${n(r.orders.length)}</summary><small>${r.orders.slice(0,30).map(id=>`<a href="#" data-cr7-qs-order="${esc(id)}">${esc(id)}</a>`).join(' · ')}</small></details>`:'0'}</td><td class="num">${n(r.reserved)}</td><td class="num">${n(r.locked)}</td><td class="num">${n(r.used)}</td></tr>`))}</section>`}
/* the stock-governance binder expects the 'Quota & requests' controls — skip that part on the other tabs */
const cr7JBindSG=bindStockGovernance;bindStockGovernance=function(){if(view==='allocation'&&!$('#governanceGroup')){view='cr7-qm';try{return cr7JBindSG()}finally{view='allocation'}}return cr7JBindSG()};
const cr7JAllocPage=opsAllocationPage;opsAllocationPage=function(){if(cr7QmTab==='base')return cr7QmTabs()+cr7JAllocPage();return cr7QmTabs()+(cr7QmTab==='cycle'?cr7CyPage():cr7QmTab==='batch'?cr7BaPage():cr7QmTab==='ns'?cr7NsTabPage():cr7QsPage())};
function cr7BaModal(){if(!cr7BaCanMake())return toast(t('denied'));const ps=db.partners.filter(visiblePartner),skus=(db.productMaster||[]).map(m=>m.sku);const opt=a=>a.map(p=>`<option value="${esc(p.id)}">${esc(p.name)} · ${esc(cr7Ch(p.id))}</option>`).join('');
 const row=i=>`<div class="formgrid" data-cr7-ba-line="${i}"><label>SKU<select data-k="sku">${skus.map(s=>`<option>${esc(s)}</option>`).join('')}</select></label><label>${t('cr7BaFrom')}<select data-k="from">${opt(ps)}</select></label><label>${t('cr7BaTo')}<select data-k="to">${opt(ps)}</select></label><label>${t('qty')}<input type="number" data-k="qty" min="0" value="0"></label></div>`;
 const f=opsModal(t('cr7BaNew'),`${row(0)}${row(1)}${row(2)}<label class="full">${t('reason')}<input name="reason" maxlength="200"></label><div id="cr7BaPrev" class="small"></div>`,t('cr7BaNew'),'cr7-batch');
 const read=()=>[...f.querySelectorAll('[data-cr7-ba-line]')].map(x=>({sku:x.querySelector('[data-k=sku]').value,from:x.querySelector('[data-k=from]').value,to:x.querySelector('[data-k=to]').value,qty:+x.querySelector('[data-k=qty]').value})).filter(l=>l.qty>0);
 f.oninput=()=>{const b={lines:read()},c=cr7BaCheck(b);$('#cr7BaPrev').innerHTML=b.lines.length?`<b>${t('cr7BaPreview')}</b> `+cr7BaPreview(b).map(x=>`${esc(x.sku)} · ${esc((partner(x.pid)||{}).name||x.pid)} ${n(x.freeBefore)} → ${n(x.freeAfter)}`).join(' · ')+(c.ok?'':` <span class="bad">${t('cr7BaBad')}</span>`):''};
 f.onsubmit=e=>{e.preventDefault();opsFeedback(cr7BaNew(read(),f.elements.reason.value))}}
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-cr7-qm-tab],[data-cr7-cy-new],[data-cr7-cy-prio],[data-cr7-cy-submit],[data-cr7-cy-ok],[data-cr7-cy-act],[data-cr7-ba-new],[data-cr7-ba-scan],[data-cr7-ba-send],[data-cr7-ba-ok],[data-cr7-ba-no],[data-cr7-ba-rev],[data-cr7-qs-order]');if(!el)return;e.preventDefault();e.stopPropagation();const d=el.dataset,fb=r=>{render();toast(r.ok?t('success'):t(r.error))};
 if(d.cr7QmTab){cr7QmTab=d.cr7QmTab;return render()}
 if(el.matches('[data-cr7-cy-new]')){const src=$('#cr7CySrc').value,m=$('#cr7CyMonth').value;if(src==='upload'){const f=opsModal(t('cr7CySrc_upload'),`<label class="full">partner,sku,qty<textarea name="csv" rows="8" required placeholder="A01,CM-CH-001,120"></textarea></label>`,t('cr7CyNew'),'cr7-cy-up');f.onsubmit=ev=>{ev.preventDefault();opsFeedback(cr7CyNew(m,'upload',f.elements.csv.value))};return}return fb(cr7CyNew(m,src))}
 if(d.cr7CyPrio)return fb(cr7CyPrio(d.cr7CyPrio));if(d.cr7CySubmit)return fb(cr7CySubmit(d.cr7CySubmit));if(d.cr7CyOk)return fb(cr7CyApprove(d.cr7CyOk));if(d.cr7CyAct)return fb(cr7CyActivate(d.cr7CyAct));
 if(el.matches('[data-cr7-ba-new]'))return cr7BaModal();if(el.matches('[data-cr7-ba-scan]'))return fb(cr7BaScan());if(d.cr7BaSend)return fb(cr7BaSend(d.cr7BaSend));if(d.cr7BaOk)return fb(cr7BaApply(d.cr7BaOk));if(d.cr7BaRev)return fb(cr7BaRevert(d.cr7BaRev));
 if(d.cr7BaNo){const f=opsModal(t('reject')+' · '+d.cr7BaNo,`<label>${t('reason')}<input name="reason" required maxlength="200"></label>`,t('reject'),'cr7-ba-no');f.onsubmit=ev=>{ev.preventDefault();opsFeedback(cr7BaReject(d.cr7BaNo,f.elements.reason.value))};return}
 if(d.cr7QsOrder&&typeof cr6OrderDrawer==='function')return cr6OrderDrawer(d.cr7QsOrder)},true);
/* ================================================================ CR-07k · menu by journey (Diagram p.7) · Quota group · old ids → new homes · connections: 6 systems × mock modes · resend · OMS ↔ TRCLOUD reconciliation */
Object.assign(dict.th,{navQuota:'Quota',allocation:'Quota',stockoverview:'สต็อกคลังและเบิกสินค้า',
 cr7KSys_ticket:'PO Ticket',cr7KSys_trcloud:'TRCLOUD (ERP)',cr7KSys_wms:'WMS',cr7KSys_shippop:'Shippop',cr7KSys_platform:'Platform',cr7KSys_sso:'SSO',
 cr7KSysSub_ticket:'อีเมล PO → Ticket · ส่งเลขเอกสาร / ปิด SLA กลับ',cr7KSysSub_trcloud:'IV · SO · TS · CN',cr7KSysSub_wms:'งานหยิบ / แพ็ก · สต็อกคลัง',cr7KSysSub_shippop:'จองรถ · Webhook สถานะ',cr7KSysSub_platform:'Shopee · Lazada · TikTok · Website · LINE',cr7KSysSub_platformAll:'Marketplace · เว็บไซต์ · LINE',cr7KSysSub_sso:'เข้าระบบ · บทบาท',
 cr7KM_ok:'ปกติ',cr7KM_transient:'Error ชั่วคราว',cr7KM_permanent:'Error ถาวร',cr7KM_slow:'ช้า',cr7KM_down:'ล่ม',
 cr7KSys:'ระบบ',cr7KState:'สถานะ',cr7KBacklog:'คิวค้าง',cr7KLastErr:'Error ล่าสุด',cr7KSim:'จำลอง',cr7KResendAll:'ส่งใหม่',cr7KOpen:'เปิด',cr7KConnNote:'Mock ทุกระบบคุมที่หน้านี้ · สลับโหมดแล้วผลขึ้นในหน้าออเดอร์ทันที (ป้าย "เอกสารติด" · "จองรถไม่สำเร็จ" · "ส่งข้อมูลระบบอื่นไม่สำเร็จ") · รายการติดกด "ส่งใหม่"',
 cr7KQSys:'ระบบ',cr7KQAll:'คิวคำสั่งทุกระบบ (ล่าสุด 15 รายการ)',cr7KSlow:'ช้า',cr7KPfCancel:'จำลองลูกค้ายกเลิกใน Platform',cr7KPfNone:'ไม่มีออเดอร์ Marketplace ที่ยกเลิกได้',
 cr7KRecon:'กระทบยอด OMS ↔ TRCLOUD',cr7KReconRun:'กระทบยอด',cr7KReconNote:'เทียบเลขเอกสารและจำนวน · ไม่ตรง → Admin / Account แก้ใน OMS แล้วบันทึกว่าแก้แล้ว (ห้ามแก้ใน TRCLOUD ตรง)',cr7KReconNone:'ยังไม่เคยกระทบยอด',cr7KReconOk:'ตรงกันทั้งหมด',cr7KReconSum:'ตรวจ {n} เอกสาร · ไม่ตรง {d} · {t}',
 cr7KD_qty:'จำนวนไม่ตรง',cr7KD_noOms:'มีใน TRCLOUD ไม่มีใน OMS',cr7KD_noErp:'มีใน OMS ไม่มีใน TRCLOUD',cr7KFixed:'แก้ใน OMS แล้ว',cr7KFixNote:'แก้อะไรใน OMS',cr7KReconAudit:'กระทบยอด TRCLOUD',
 cr7KSsoDown:'SSO ไม่ตอบ (Mock) — ตอนนี้เข้าได้เฉพาะผู้ดูแลระบบ',cr7Fl_syncStuck:'ส่งข้อมูลระบบอื่นไม่สำเร็จ',cr7Who_syncStuck:'Admin กด "ส่งใหม่" ที่หน้าระบบเชื่อมต่อ',cr7Rq_legacySo:'คำขอ SO เดิม',cr7KLegacyNote:'อ่านอย่างเดียว · คำขอเปิด SO ก่อน CR-07 (หน้าเดิม "คำขอเปิด SO (MT/TT)" ย้ายมาเป็นแท็บนี้)',cr7KNewTickets:'Ticket ใหม่ {n}',cr7KDocs:'เอกสาร {n}',cr7KBooked:'จองแล้ว {n}',cr7KRole:'บทบาท {r}',cr7KWmsAt:'อ่านล่าสุด {t}',cr7KStores:'ร้านเชื่อมแล้ว {c} / {n}'});
Object.assign(dict.en,{navQuota:'Quota',allocation:'Quota',stockoverview:'Warehouse stock & issue',
 cr7KSys_ticket:'PO Ticket',cr7KSys_trcloud:'TRCLOUD (ERP)',cr7KSys_wms:'WMS',cr7KSys_shippop:'Shippop',cr7KSys_platform:'Platform',cr7KSys_sso:'SSO',
 cr7KSysSub_ticket:'PO e-mail → ticket · document numbers / SLA close back',cr7KSysSub_trcloud:'IV · SO · TS · CN',cr7KSysSub_wms:'Pick / pack jobs · warehouse stock',cr7KSysSub_shippop:'Booking · status webhook',cr7KSysSub_platform:'Shopee · Lazada · TikTok · Website · LINE',cr7KSysSub_platformAll:'Marketplace · Website · LINE',cr7KSysSub_sso:'Sign-in · roles',
 cr7KM_ok:'Normal',cr7KM_transient:'Temporary error',cr7KM_permanent:'Permanent error',cr7KM_slow:'Slow',cr7KM_down:'Down',
 cr7KSys:'System',cr7KState:'Status',cr7KBacklog:'Stuck',cr7KLastErr:'Last error',cr7KSim:'Simulate',cr7KResendAll:'Resend',cr7KOpen:'Open',cr7KConnNote:'Every mock is controlled here · a mode change shows on the orders at once ("Document stuck" · "Booking failed" · "Sync to another system failed") · stuck items: press "Resend"',
 cr7KQSys:'System',cr7KQAll:'Command queue, all systems (latest 15)',cr7KSlow:'slow',cr7KPfCancel:'Simulate a customer cancel on the platform',cr7KPfNone:'No marketplace order can be cancelled',
 cr7KRecon:'Reconcile OMS ↔ TRCLOUD',cr7KReconRun:'Reconcile',cr7KReconNote:'Compares document numbers and quantities · a difference → Admin / Account fixes it in OMS and records the fix (never edit TRCLOUD directly)',cr7KReconNone:'Not reconciled yet',cr7KReconOk:'Everything matches',cr7KReconSum:'{n} documents checked · {d} differences · {t}',
 cr7KD_qty:'Quantity differs',cr7KD_noOms:'In TRCLOUD, not in OMS',cr7KD_noErp:'In OMS, not in TRCLOUD',cr7KFixed:'Fixed in OMS',cr7KFixNote:'What was fixed in OMS',cr7KReconAudit:'TRCLOUD reconciliation',
 cr7KSsoDown:'SSO is not answering (mock) — only the system administrator can sign in now',cr7Fl_syncStuck:'Sync to another system failed',cr7Who_syncStuck:'Admin presses "Resend" on the connections page',cr7Rq_legacySo:'Old SO requests',cr7KLegacyNote:'Read-only · SO requests from before CR-07 (the old "Open SO (MT/TT)" page is now this tab)',cr7KNewTickets:'{n} new tickets',cr7KDocs:'{n} documents',cr7KBooked:'{n} booked',cr7KRole:'role {r}',cr7KWmsAt:'last read {t}',cr7KStores:'{c} / {n} stores connected'});

/* ---------------------------------------------------------------- K1 · K2 · menu: Order to Cash by journey · new Quota group · WMS stock stays in Supply chain */
CR4_NAV.splice(0,CR4_NAV.length,
 ['home',null,['overview']],
 ['o2c','navO2C',['orders','poTicket','nonsale','workQueue','reviewQueue','returns','documents']],   // v1.8.3: OMS order asked 4 Dec 2026 · v1.8.6: customers + online stores → Data management
 ['quota','navQuota',['allocation']],
 ['supply','navSupply',['supOverview','supStock','supConsign','supExpiry','supCalendar','supReplen','supQuota','supSop','stockoverview']],
 ['reports','navReports',['reports','supReview']],
 ['data','navData',['catalog','partners','customers','supIntake','supSetup','ecommerce','erp']],
 ['admin','navAdmin',['access','audit']]);
CR6_GROUP_EN.quota='QUOTA';
delete CR6_HOME.stockoverview;CR6_HOME.soRequests='reviewQueue';CR6_HOME.payments='orders';CR6_HOME.shipping='orders';
if(typeof C5_FAMILY!=='undefined'){delete C5_FAMILY.stockoverview;C5_FAMILY.soRequests='reviewQueue'}
const CR7_K_ICON={poTicket:'✉',reviewQueue:'✔',nonsale:'◇',stockoverview:'▦'};
supNavGroups=function(){
 const btn={};workspaceNav().replace(/<button data-view="([^"]+)"[\s\S]*?<\/button>/g,(m,v)=>{btn[v]=m;return m});
 [...SUP_PLAN,'supSetup','supIntake','supSop'].filter((v,i,a)=>a.indexOf(v)===i&&supCanVisit(v)).forEach(v=>{btn[v]=`<button data-view="${v}"><span>${SUP_ICON[v]||'◈'}</span>${t(v)}</button>`});
 if(!btn.supSop&&workCanVisit('supSop'))btn.supSop=`<button data-view="supSop"><span>⚑</span>${t('supSop')}</button>`;
 if(workCanVisit('erp'))btn.erp=`<button data-view="erp"><span>⇄</span>${t('erp')}</button>`;
 ['poTicket','reviewQueue','nonsale','stockoverview'].forEach(v=>{if(!btn[v]&&workCanVisit(v))btn[v]=`<button data-view="${v}"><span>${CR7_K_ICON[v]}</span>${t(v)}</button>`});
 delete btn.supProposals;delete btn.soRequests;delete btn.payments;delete btn.shipping;   // merged into a tab (CR-06 M1 · M2 · CR-07k K3)
 const act=cr6MenuView(view);
 Object.keys(btn).forEach(v=>{btn[v]=btn[v].replace(/^<button data-view="([^"]+)"(?: class="[^"]*")?/,`<button data-view="$1" class="${v===act?'active':''}" title="${esc(t(v))}"`)});
 const known=new Set(CR4_NAV.flatMap(g=>g[2])),st=cr4NavState(),en=lang==='en';
 const groups=CR4_NAV.concat([['other','OTHER',Object.keys(btn).filter(v=>!known.has(v))]]);
 return groups.map(([id,label,views])=>{const items=views.filter(v=>btn[v]);if(!items.length)return'';
  if(!label)return `<div class="navgroup navhome" data-group="${id}"><nav>${items.map(v=>btn[v]).join('')}</nav></div>`;
  const active=items.includes(act),closed=st.closed.has(id)||(CR4_NAV_CLOSED.includes(id)&&!st.opened.has(id)),open=active||!closed;
  return `<div class="navgroup${open?'':' collapsed'}" data-group="${id}"><button type="button" class="navhead" data-navgroup="${id}" aria-expanded="${open}"><span class="cr6-gname"${!en&&CR6_GROUP_EN[id]?` data-en="${CR6_GROUP_EN[id]}"`:''}>${label==='OTHER'?'OTHER':t(label)}</span><i aria-hidden="true">⌃</i></button><nav>${items.map(v=>btn[v]).join('')}</nav></div>`}).join('')};

/* ---------------------------------------------------------------- K3 · old links: #payments → orders · #shipping → orders Stage 4 · #soRequests → review queue tab "old SO requests" (the ids still open) */
['payments','shipping','soRequests'].forEach(v=>{const i=OPS_VIEWS_CR6.indexOf(v);if(i>=0)OPS_VIEWS_CR6.splice(i,1)});['poTicket','reviewQueue','nonsale'].forEach(v=>{if(!OPS_VIEWS_CR6.includes(v))OPS_VIEWS_CR6.push(v)});
const CR7_K_REDIRECT={payments:['orders','all'],shipping:['orders','s4'],soRequests:['reviewQueue','legacySo']};
function cr7KRedirect(v){const r=CR7_K_REDIRECT[v];if(!r||!session)return false;const[to,tab]=r;if(!workCanVisit(to))return false;
 if(to==='orders'&&typeof cr4SetOrderTab==='function')cr4SetOrderTab(tab);if(to==='reviewQueue')cr7RqTab=tab;
 if(navigate(to)!==false)render();try{history.replaceState(null,'',location.pathname+location.search+'#'+to)}catch{}return true}
window.addEventListener('hashchange',()=>{const m=/^#([a-zA-Z]+)(?:\?.*)?$/.exec(location.hash);if(m&&CR7_K_REDIRECT[m[1]])cr7KRedirect(m[1])});
/* the old SO request list = a read-only tab of the review queue (kept out of cr7RqTabs, so the queue counts stay order-only) */
function cr7KLegacyCan(){return!!session&&workIdentityValid()&&cr7FVisitV17('soRequests')}
function cr7KLegacyRows(){return(db.soRequests||[]).filter(r=>visiblePartner(partner(r.partner))).slice().sort((a,b)=>(b.time||0)-(a.time||0))}
const cr7KVisit=workCanVisit;workCanVisit=function(v){if(v==='reviewQueue')return cr7KVisit(v)||cr7KLegacyCan();return cr7KVisit(v)};
const cr7KRqPage=cr7RqPage;cr7RqPage=function(){const tabs=cr7RqTabs(),leg=cr7KLegacyCan();if(!leg)return cr7KRqPage();if(!tabs.length)cr7RqTab='legacySo';
 if(cr7RqTab!=='legacySo'){const h=cr7KRqPage();return h.replace(/(<div class="work-family-tabs cr7-rq-tabs" role="tablist">[\s\S]*?)(<\/div>)/,`$1<button type="button" role="tab" class="" data-cr7-rq-tab="legacySo">${t('cr7Rq_legacySo')} <b>${cr7KLegacyRows().length}</b></button>$2`)}
 const rows=cr7KLegacyRows(),bar=`<div class="work-family-tabs cr7-rq-tabs" role="tablist">${tabs.map(k=>`<button type="button" role="tab" class="" data-cr7-rq-tab="${k}">${t('cr7Rq_'+k)} <b>${cr7RqRows(k).length}</b></button>`).join('')}<button type="button" role="tab" class="active selected" data-cr7-rq-tab="legacySo">${t('cr7Rq_legacySo')} <b>${rows.length}</b></button></div>`;
 return bar+`<section class="panel" data-cr7-legacy-so><div class="panelhead"><h2>${t('cr7Rq_legacySo')}</h2><span class="pill">${L('อ่านอย่างเดียว','Read-only')}</span></div><div class="panelbody"><p class="small">${t('cr7KLegacyNote')}</p></div>${opsTable([t('ref'),t('orderNo'),t('partner'),t('qty'),t('status'),t('time')],rows.map(r=>`<tr data-cr7-legacy-row="${esc(r.id)}"><td>${esc(r.id)}</td><td>${esc(r.orderId||'—')}</td><td>${esc((partner(r.partner)||{}).name||r.partner||'—')}</td><td class="num">${n((r.lines||[]).reduce((s,l)=>s+(+l.qty||0),0))}</td><td>${esc(t(r.status)!==r.status?t(r.status):r.status||'—')}</td><td>${r.time?fmtDateTime(r.time):'—'}</td></tr>`))}</section>`};

/* ---------------------------------------------------------------- K4 · connections: 6 systems · mode per system (ok · temporary · permanent · slow) · stuck → resend */
const CR7_K_SYS=['ticket','trcloud','wms','shippop','platform','sso'],CR7_K_MODES=['ok','transient','permanent','slow'];
const CR7_K_ERR={ticket:['TIMEOUT','TICKET_NOT_FOUND'],wms:['TIMEOUT','ORDER_NOT_FOUND'],platform:['RATE_LIMIT','ORDER_STATUS_INVALID'],sso:['TIMEOUT','IDP_UNAVAILABLE']};
if(!CR7_MODES.includes('slow'))CR7_MODES.push('slow');if(!CR7_SP_MODES.includes('slow'))CR7_SP_MODES.push('slow');
function cr7SysMode(s){if(s==='trcloud')return cr7Mock().trcloud;if(s==='shippop')return cr7SpMode();const m=cr7Mock();if(!CR7_MODES.includes(m[s]))m[s]='ok';return m[s]}
function cr7KModeCan(s){if(!session)return false;const r=session.role;return r==='admin'||r==='director'||(s==='trcloud'&&r==='finance')||(['shippop','wms'].includes(s)&&r==='warehouse')}
function cr7SetSysMode(s,m){if(!CR7_K_SYS.includes(s)||!CR7_MODES.includes(m))return{ok:false,error:'required'};if(!cr7KModeCan(s))return{ok:false,error:'denied'};if(s==='trcloud')return cr7SetMode(m);if(s==='shippop')return cr7SetShipMode(m);
 const b=cr7SysMode(s);cr7Mock()[s]=m;opsAudit('cr7ModeAudit',t('cr7KSys_'+s),[],{mode:b},{mode:m});persist();return{ok:true}}
/* slow = success after a long wait (recorded, not waited) */
const cr7KSend=cr7Send;cr7Send=function(cmd,payload,key,orderId){const r=cr7KSend(cmd,payload,key,orderId);if(r&&r.job){if(!r.job.sys)r.job.sys='trcloud';if(r.ok&&!r.already&&cr7Mock().trcloud==='slow'){r.job.slow=8000;const l=r.job.log[r.job.log.length-1];if(l)l.ms=8000}}return r};
const cr7KSpSend=cr7SpSend;cr7SpSend=function(cmd,payload,key,orderId){const r=cr7KSpSend(cmd,payload,key,orderId);if(r&&r.job&&r.ok&&!r.already&&cr7SpMode()==='slow'){r.job.slow=8000;const l=(r.job.log||[])[(r.job.log||[]).length-1];if(l)l.ms=8000}return r};
/* PO Ticket · WMS · Platform · SSO: one outbox (db.cr7ExtQueue) · same key = same answer · temporary errors retried 3 times */
function cr7Ext(sys,cmd,payload,key,orderId){db.cr7ExtQueue||=[];let j=db.cr7ExtQueue.find(x=>x.key===key);if(j&&j.status==='done')return{ok:true,job:j,already:true};
 if(!j){j={id:'X-'+String(db.cr7ExtQueue.length+1).padStart(4,'0'),sys,key,cmd,orderId:orderId||'',payload:JSON.parse(JSON.stringify(payload||{})),status:'queued',tries:0,log:[],time:Date.now(),actor:(session&&session.role)||'system'};db.cr7ExtQueue.push(j)}
 const m=cr7SysMode(sys),E=CR7_K_ERR[sys]||['TIMEOUT','REJECTED'];
 for(let i=1;i<=3;i++){j.tries++;const bad=m==='permanent'?{code:E[1],transient:false}:(m==='down'||(m==='transient'&&i<3))?{code:E[0],transient:true}:null;
  j.log.push({at:Date.now(),try:j.tries,ok:!bad,code:bad?bad.code:'',ms:m==='slow'?8000:0});
  if(!bad){j.status='done';j.result={at:Date.now()};j.error='';if(m==='slow')j.slow=8000;return{ok:true,job:j}}
  j.error=bad.code;if(!bad.transient)break}
 j.status='stuck';return{ok:false,job:j,error:j.error}}
/* outbound events are sent when the change is saved: PO Ticket events (docLinked · slaClosed) · marketplace status (shipped / delivered) */
let cr7KBusy=false;
function cr7KFlush(){if(cr7KBusy||!db)return;cr7KBusy=true;try{
 (db.cr7PoTickets||[]).forEach(k=>(k.out||[]).forEach((ev,i)=>{if(ev.job)return;const o=db.orders.find(x=>x.poTicket===k.id),r=cr7Ext('ticket',ev.event,ev,'ticket:'+k.id+':'+i,ev.orderId||(k.slaClosed&&k.slaClosed.orderId)||(o&&o.id)||'');ev.job=r.job.id}));
 const mk=o=>!!o.sourceKey&&cr7IsMarket(o)&&['shipped','delivered'].includes(o.ship);if(!Array.isArray(db.cr7PfBase))db.cr7PfBase=(db.orders||[]).filter(mk).map(o=>'pf:'+o.id+':'+o.ship);   // orders shipped before CR-07k are not pushed again
 const base=new Set(db.cr7PfBase);(db.orders||[]).forEach(o=>{if(!mk(o))return;const key='pf:'+o.id+':'+o.ship;if(base.has(key)||(db.cr7ExtQueue||[]).some(j=>j.key===key))return;cr7Ext('platform','order.status',{sourceKey:o.sourceKey,status:o.ship,tracking:o.tracking||(o.shippop&&o.shippop.no)||''},key,o.id)});
}finally{cr7KBusy=false}}
const cr7KPersist=persist;persist=function(){cr7KFlush();return cr7KPersist()};
/* WMS: the pick / pack status from the WMS mock and the stock read follow the WMS mode */
const cr7KWms=fuMockWMS;fuMockWMS=function(id,status='ready'){const o=db.orders.find(x=>x.id===id);if(!o||!fuCan('wms.receive',o.partner)||cr7SysMode('wms')==='ok')return cr7KWms(id,status);
 const r=cr7Ext('wms','pick.status',{orderId:id,status},'wms:'+id+':'+status,id);if(!r.ok){persist();return{ok:false,error:'cr7SysStuck'}}return cr7KWms(id,status)};
const cr7KWmsRead=wmsRefreshMock;wmsRefreshMock=function(outage){if(!outage&&cr7SysMode('wms')==='permanent'&&wmsCanRead()){cr7Mock().wmsReadErr={code:CR7_K_ERR.wms[1],at:Date.now()};persist();return{ok:false,error:'wmsUnavailable'}}return cr7KWmsRead(outage)};
/* SSO: in a non-normal mode every sign-in goes through the outbox · permanent → only the system administrator gets in (break-glass) */
const cr7KLogin=login;login=function(){cr7KLogin();const b=$('#login');if(!b)return;const h=b.onclick;b.onclick=e=>{const m=cr7SysMode('sso'),role=($('#loginRole')||{}).value||'';
 if(m!=='ok'){db.cr7SsoSeq=(db.cr7SsoSeq||0)+1;const r=cr7Ext('sso','sso.login',{role},'sso:'+db.cr7SsoSeq,'');if(!r.ok&&role!=='admin'){persist();toast(t('cr7KSsoDown'));return}}return h&&h.call(b,e)}};
/* the order shows it at once: a stuck PO Ticket / WMS / Platform item → flag "Sync to another system failed" (TRCLOUD keeps "Document stuck") */
function cr7KStuck(o){return(db.cr7ExtQueue||[]).filter(j=>j.orderId===o.id&&j.status==='stuck')}
const cr7KFlags=cr7Flags;cr7Flags=function(o){const f=cr7KFlags(o);if(o&&cr7KStuck(o).length&&!f.includes('syncStuck'))f.push('syncStuck');return f};
const cr7KFlagRoles=cr7FlagRoles;cr7FlagRoles=function(k,o){return k==='syncStuck'?['admin']:cr7KFlagRoles(k,o)};
/* resend everything stuck for one system — business follow-up runs the same way as from the order (issue · CN · booking · WMS status) */
function cr7KResend(sys){if(!CR7_K_SYS.includes(sys))return{ok:false,error:'required'};if(!cr7KModeCan(sys)&&!(sys==='trcloud'&&cr7Acct()))return{ok:false,error:'denied'};let n=0,done=0;
 if(sys==='trcloud')(db.cr7Queue||[]).filter(j=>j.status==='stuck').forEach(j=>{const o=db.orders.find(x=>x.id===j.orderId);let r=null;
  if(/^(iv|so|ts)\.create$/.test(j.cmd)&&!/:fix\d+$/.test(j.key)&&o&&!orderDoc(o)&&cr7CanIssue(o))r=cr7Issue(o);
  else if(j.cmd==='cn.create'){const rt=(db.returns||[]).find(x=>j.key==='cn.create:'+x.id);if(rt&&cr7CnCan(rt))r=cr7CnIssue(rt.id)}
  if(r){n++;if(r.ok)done++}});
 else if(sys==='shippop'){const ids=db.orders.filter(o=>o.bookFail&&liveOrder(o)&&cr7ShipCan(o)&&cr7Bookable(o)).map(o=>o.id);n=ids.length;if(ids.length)done=cr7Book(ids).count||0}
 else(db.cr7ExtQueue||[]).filter(j=>j.sys===sys&&j.status==='stuck').forEach(j=>{n++;const r=cr7Ext(sys,j.cmd,j.payload,j.key,j.orderId);if(r.ok){done++;if(sys==='wms'&&j.payload&&j.payload.orderId)cr7KWms(j.payload.orderId,j.payload.status)}});
 persist();return{ok:true,n,done}}
function cr7KJobs(s){return s==='trcloud'?(db.cr7Queue||[]):s==='shippop'?(db.cr7ShipQueue||[]):(db.cr7ExtQueue||[]).filter(j=>j.sys===s)}
function cr7KLastErr(s){let best=null;cr7KJobs(s).forEach(j=>(j.log||[]).forEach(l=>{if(!l.ok&&l.code&&(!best||l.at>best.at))best={code:l.code,at:l.at,ref:j.orderId||j.key}}));const w=s==='wms'&&cr7Mock().wmsReadErr;if(w&&(!best||w.at>best.at))best={code:w.code,at:w.at,ref:'stock.read'};return best}
function cr7KDetail(s){const a=db.ecomConnections||[],w=db.wmsSnapshot||{};
 return s==='ticket'?tp('cr7KNewTickets',{n:n((db.cr7PoTickets||[]).filter(k=>k.status==='new').length)}):s==='trcloud'?tp('cr7KDocs',{n:n((db.documents||[]).filter(d=>d.externalSource==='TRCLOUD'&&d.docType).length)}):s==='wms'?tp('cr7KWmsAt',{t:w.readAt?fmtDateTime(w.readAt):(w.asOf?fmtDate(w.asOf):'—')}):s==='shippop'?tp('cr7KBooked',{n:n(db.orders.filter(o=>o.shippop&&o.shippop.no).length)}):s==='platform'?tp('cr7KStores',{c:n(a.filter(c=>c.status==='connected').length),n:n(a.length)}):tp('cr7KRole',{r:session?t(session.role):'—'})}
const CR7_K_GO={ticket:'poTicket',trcloud:'documents',wms:'stockoverview',shippop:'workQueue',platform:'ecommerce',sso:'access'};
function cr7KConnPanel(){return `<section class="panel" id="cr6Conn" data-cr7-conn><div class="panelhead"><h2>${t('cr6ConnTitle')}</h2><span class="pill warn">MOCK</span></div><div class="panelbody"><p class="small">${t('cr7KConnNote')}</p></div>
 ${opsTable([t('cr7KSys'),t('cr7KState'),t('cr7KBacklog'),t('cr7KLastErr'),t('cr7KSim'),t('actions')],CR7_K_SYS.map(s=>{const m=cr7SysMode(s),stuck=cr7KJobs(s).filter(j=>j.status==='stuck').length,e=cr7KLastErr(s),can=cr7KModeCan(s),go=CR7_K_GO[s];
  const resend=stuck&&s!=='sso'&&(can||(s==='trcloud'&&cr7Acct()))?`<button type="button" data-cr7k-resend="${s}">${t('cr7KResendAll')}</button>`:'';
  const pf=s==='platform'&&can?`<button type="button" data-cr7k-pfcancel>${t('cr7KPfCancel')}</button>`:'';
  return `<tr data-cr6-sys="${s}" data-cr7k-mode-now="${m}"><td><b>${t('cr7KSys_'+s)}</b><small>${t(s==='platform'&&!canViewEcom()?'cr7KSysSub_platformAll':'cr7KSysSub_'+s)} · ${cr7KDetail(s)}</small></td><td><span class="pill ${m==='ok'?'ok':m==='slow'||m==='transient'?'warn':'bad'}">${t('cr7KM_'+m)}</span></td><td class="num" data-cr7k-backlog="${s}">${n(stuck)}</td><td>${e?`<b>${esc(e.code)}</b><small>${fmtDateTime(e.at)} · ${esc(e.ref)}</small>`:'—'}</td><td><select data-cr7k-mode="${s}"${s==='trcloud'?' id="cr7Mode"':''} aria-label="${t('cr7KSim')} ${t('cr7KSys_'+s)}" ${can?'':'disabled'}>${CR7_K_MODES.concat(m==='down'?['down']:[]).map(k=>`<option value="${k}" ${k===m?'selected':''}>${t('cr7KM_'+k)}</option>`).join('')}</select></td><td>${resend}${pf}${go&&workCanVisit(go)?`<button type="button" data-cr6-go="${go}">${t('cr7KOpen')}</button>`:''}</td></tr>`}))}</section>`}
function cr7KQueuePanel(){const all=[...(db.cr7Queue||[]).map(j=>({j,s:'trcloud'})),...(db.cr7ShipQueue||[]).map(j=>({j,s:'shippop'})),...(db.cr7ExtQueue||[]).map(j=>({j,s:j.sys}))].sort((a,b)=>(b.j.time||0)-(a.j.time||0)).slice(0,15);
 return `<section class="panel" id="cr7Queue"><div class="panelhead"><h2>${t('cr7KQAll')}</h2></div>${opsTable([t('cr7KQSys'),t('cr7QCmd'),t('cr7QKey'),t('cr7QTries'),t('cr7QState'),''],all.map(({j,s})=>{const o=db.orders.find(x=>x.id===j.orderId);return `<tr data-cr7-job="${esc(j.id)}"><td>${t('cr7KSys_'+s)}</td><td>${esc(j.cmd)}</td><td><small>${esc(j.key)}</small></td><td class="num">${n(j.tries||0)}</td><td><span class="pill ${j.status==='done'?'ok':j.status==='stuck'?'bad':'warn'}">${t('cr7QS_'+j.status)!=='cr7QS_'+j.status?t('cr7QS_'+j.status):esc(j.status)}</span>${j.result&&j.result.no?' '+esc(j.result.no):j.error?' '+esc(j.error):''}${j.slow?` <small>${t('cr7KSlow')} ${n(j.slow/1000)} s</small>`:''}</td><td>${s==='trcloud'&&j.status==='stuck'&&o&&cr7CanIssue(o)?`<button type="button" data-cr7-next="${esc(o.id)}" data-act="cr7Resend">${t('cr7Resend')}</button>`:''}</td></tr>`}))}</section>`}

/* ---------------------------------------------------------------- K5 · OMS ↔ TRCLOUD reconciliation (mock ledger = the documents TRCLOUD answered) */
function cr7KLedger(){const led=new Map();(db.cr7Queue||[]).filter(j=>j.status==='done'&&j.result&&j.result.no).forEach(j=>led.set(j.result.no,{no:j.result.no,cmd:j.cmd,qty:((j.payload&&j.payload.lines)||[]).reduce((s,l)=>s+(+l.qty||0),0),orderId:j.orderId,refIv:j.payload&&j.payload.refIv}));return led}
function cr7KOmsDocs(){const m=new Map();(db.documents||[]).filter(d=>d.externalSource==='TRCLOUD'&&d.docType).forEach(d=>{const q=(d.lines||[]).reduce((s,l)=>s+(+l.qty||0),0);[d.ivNo,d.soNo,d.tsNo].filter(Boolean).forEach(no=>m.set(no,{no,qty:q,orderId:d.orderId}))});
 (typeof cr7CnRows==='function'?cr7CnRows():[]).forEach(c=>{if(c.no)m.set(c.no,{no:c.no,qty:+c.qty||0,orderId:c.orderId,cn:true})});return m}
function cr7KRecon(){if(!cr7Acct())return{ok:false,error:'denied'};const led=cr7KLedger(),oms=cr7KOmsDocs(),off=new Set();
 led.forEach(e=>{if(e.cmd==='cn.create'&&e.refIv)off.add(e.refIv)});(db.orders||[]).forEach(o=>[...(o.ivFixes||[]),...(o.ivFix?[o.ivFix]:[])].forEach(f=>f&&f.oldIv&&off.add(f.oldIv)));
 const diffs=[];led.forEach((e,no)=>{const m=oms.get(no);if(!m){if(!off.has(no))diffs.push({no,kind:'noOms',erp:e.qty,oms:null,orderId:e.orderId})}else if(!m.cn&&m.qty!==e.qty)diffs.push({no,kind:'qty',erp:e.qty,oms:m.qty,orderId:m.orderId})});
 oms.forEach((m,no)=>{if(!led.has(no))diffs.push({no,kind:'noErp',erp:null,oms:m.qty,orderId:m.orderId})});
 db.cr7Recon={at:Date.now(),by:session.role,checked:led.size,diffs:diffs.map(d=>({...d,id:'RC-'+d.no}))};opsAudit('cr7KReconAudit',n(led.size)+' · '+n(diffs.length),[],null,{diffs:diffs.length});persist();return{ok:true,checked:led.size,diffs:db.cr7Recon.diffs}}
function cr7KReconFix(id,note){if(!cr7Acct())return{ok:false,error:'denied'};const d=db.cr7Recon&&db.cr7Recon.diffs.find(x=>x.id===id);if(!d)return{ok:false,error:'required'};if(!String(note||'').trim())return{ok:false,error:'cr7NoReason'};
 d.fixed={by:session.role,at:Date.now(),note:String(note).trim().slice(0,200)};opsAudit('cr7KReconAudit',d.no,[],{kind:d.kind},{fixed:d.fixed.note});persist();return{ok:true}}
function cr7KReconPanel(){const R=db.cr7Recon,can=cr7Acct(),open=R?R.diffs.filter(d=>!d.fixed).length:0;
 return `<section class="panel" id="cr7Recon" data-cr7-recon><div class="panelhead"><h2>${t('cr7KRecon')}</h2>${can?`<button type="button" data-cr7k-recon>${t('cr7KReconRun')}</button>`:''}</div><div class="panelbody"><p class="small">${t('cr7KReconNote')}</p><p data-cr7k-recon-sum>${R?tp('cr7KReconSum',{n:n(R.checked),d:n(open),t:fmtDateTime(R.at)})+(R.diffs.length?'':' · '+t('cr7KReconOk')):t('cr7KReconNone')}</p></div>
 ${R&&R.diffs.length?opsTable([t('cr7KDoc'),t('status'),'TRCLOUD','OMS',t('orderNo'),t('actions')],R.diffs.map(d=>`<tr data-cr7k-diff="${esc(d.id)}"><td>${esc(d.no)}</td><td><span class="pill ${d.fixed?'ok':'bad'}">${t('cr7KD_'+d.kind)}</span>${d.fixed?`<small>${t('cr7KFixed')} · ${esc(d.fixed.note)}</small>`:''}</td><td class="num">${d.erp==null?'—':n(d.erp)}</td><td class="num">${d.oms==null?'—':n(d.oms)}</td><td>${d.orderId?`<a href="#" data-hm-order="${esc(d.orderId)}">${esc(d.orderId)}</a>`:'—'}</td><td>${!d.fixed&&can?`<button type="button" data-cr7k-fix="${esc(d.id)}">${t('cr7KFixed')}</button>`:''}</td></tr>`)):''}</section>`}
Object.assign(dict.th,{cr7KDoc:'เลขเอกสาร'});Object.assign(dict.en,{cr7KDoc:'Document no.'});
cr6ConnectionsPage=function(){return cr7KConnPanel()+cr7KReconPanel()+cr7KQueuePanel()};
document.addEventListener('change',e=>{const s=e.target&&e.target.dataset&&e.target.dataset.cr7kMode;if(!s||e.target.id==='cr7Mode')return;const r=cr7SetSysMode(s,e.target.value);toast(r.ok?t('cr7ModeSaved'):t(r.error));render()});
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-cr7k-resend],[data-cr7k-pfcancel],[data-cr7k-recon],[data-cr7k-fix]');if(!el)return;e.preventDefault();const d=el.dataset,fb=r=>{render();toast(r.ok?t('success'):t(r.error))};
 if(d.cr7kResend)return fb(cr7KResend(d.cr7kResend));
 if(el.matches('[data-cr7k-pfcancel]')){if(!cr7KModeCan('platform'))return fb({ok:false,error:'denied'});const o=db.orders.filter(x=>x.sourceKey&&cr7IsMarket(x)&&liveOrder(x)&&!cr7OutOfWh(x)).sort((a,b)=>(b.time||0)-(a.time||0))[0];if(!o)return toast(t('cr7KPfNone'));return fb(cr7PlatformCancel(o.sourceKey))}
 if(el.matches('[data-cr7k-recon]'))return fb(cr7KRecon());
 if(d.cr7kFix){const f=opsModal(t('cr7KFixed')+' · '+d.cr7kFix.replace(/^RC-/,''),`<label class="full">${t('cr7KFixNote')}<input name="note" required maxlength="200"></label>`,L('บันทึก','Save'),'cr7k-fix');f.onsubmit=ev=>{ev.preventDefault();opsFeedback(cr7KReconFix(d.cr7kFix,f.elements.note.value))}}});
render();
