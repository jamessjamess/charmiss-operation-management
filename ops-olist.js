/* ops-olist.js — v1.10.16 · รายการคำสั่งซื้อ clean-up (asked 8 Dec 2026)
   · stage names everywhere: ทั้งหมด / รับออเดอร์ / รอตรวจ / ยืนยันแล้ว / รอจัดส่ง / ส่งแล้ว / ส่งสำเร็จ (tabs · chips · drawer · home · Shipping page · help);
     ยกเลิก and ⚑ มีป้าย stay as filters after a divider (they are not stages).
   · the list: the one "ชำระ · จัดส่ง · เอกสาร" column is split — Stage (latest stage + flags + time in stage + who it waits for) · ชำระ ·
     จัดส่ง (warehouse step / shipped / delivered + due + tracking no. → the tracking drawer) · เลขที่เอกสาร. Every column but the order no. can be
     hidden from "คอลัมน์" (saved per account in this browser · reset to the default). Excel gets the same Stage · payment · shipping columns.
   · samples: each sample is driven to its stage while it is built (a step that fails is retried the robust way — ops-move.js smpNext), gets a due date
     ahead (two kept late on purpose: MT-201 in review, MT-502 shipped), and a packed sample stays "รอจองรถ" after 24 h — so every stage and every
     Shipping tab (รอจัดสินค้า · รอจองรถ · ส่งแล้ว · ส่งสำเร็จ · มีปัญหา) has work to show. Older sample sets are built again once (db.smpFix11016)
     at the first real click — never in the test runs (UAT_HEADLESS / SupUAT). */
(function(){
 const ST={th:['รับออเดอร์','รอตรวจ','ยืนยันแล้ว','รอจัดส่ง','ส่งแล้ว','ส่งสำเร็จ'],en:['Order received','To review','Confirmed','To ship','Shipped','Delivered']};
 ['th','en'].forEach(L=>ST[L].forEach((v,i)=>{dict[L]['st_s'+(i+1)]=v;dict[L]['hmF_s'+(i+1)]=v}));
})();
Object.assign(dict.th,{
 cr7HmS2:'รอตรวจ (Stage 2)',cr7WaitReview:'รอตรวจ',cr7SubPass:'Submit ผ่าน → รอตรวจ',cr7NotStage2:'ออเดอร์ไม่ได้อยู่ขั้นรอตรวจ',
 jnDoneAt:'ส่งสำเร็จ',cr6TL_done:'ส่งสำเร็จ',shipT_ship:'ส่งแล้ว',shipT_done:'ส่งสำเร็จ',shipSt_pod:'ส่งสำเร็จ (POD)',cr7WaitPod:'รอยืนยันส่งสำเร็จ (POD)',
 cr7NotClosed:'ส่งสำเร็จแล้วแต่ยังปิดไม่ได้ — เอกสารขาด',od_pod:'POD หลักฐานส่งสำเร็จ',hmF_delivered:'ส่งสำเร็จวันนี้',shipped:'ส่งแล้ว',delivered:'ส่งสำเร็จ',
 olC_stage:'Stage',olC_pay:'ชำระ',olC_ship:'จัดส่ง',olG_status:'สถานะ',olG_order:'ออเดอร์',olG_partner:'คู่ค้า / ฝ่ายขาย',
 olColsFixed:'เลข Order แสดงเสมอ · จำไว้ในเบราว์เซอร์นี้',olColsReset:'คืนค่าเริ่มต้น',
 olPay_unpaid:'รอชำระเงิน',olPay_paid:'ชำระเงินแล้ว',olPay_confirmed:'ยืนยันยอดแล้ว',olCod:'COD · เก็บเงินปลายทาง',
 olSh_none:'ยังไม่จัดส่ง',olSh_pick:'รอจัดสินค้า',olSh_book:'รอจองรถ',olSh_booked:'จองรถแล้ว · รอรับของ',olSh_platform:'จัดส่งผ่าน Platform',olSh_ship:'ส่งแล้ว',
 olSh_fail:'ส่งไม่สำเร็จ',olSh_done:'ส่งสำเร็จ',olSh_returned:'ตีกลับ / คืนสินค้า',olSh_cancel:'ยกเลิก',olShippedAt:'ส่งออก {d}',olDoneAt:'ส่งสำเร็จ {d}',
 olTrackTip:'ดูการติดตามพัสดุ',olDelivered:'วันที่ส่งสำเร็จ',
 olSmpFixed:'สร้างออเดอร์ตัวอย่างใหม่ครบทุก Stage แล้ว ({n} รายการ) — มีงานค้างให้สาธิตทุกขั้นและทุกช่วงของหน้าจัดส่ง'});
Object.assign(dict.en,{
 cr7HmS2:'To review (stage 2)',cr7WaitReview:'Waiting for review',cr7SubPass:'Submit passed → to review',cr7NotStage2:'The order is not waiting for review',
 jnDoneAt:'Delivered',cr6TL_done:'Delivered',shipT_ship:'Shipped',shipT_done:'Delivered',shipSt_pod:'Delivered (POD)',cr7WaitPod:'Waiting for the POD',
 hmF_delivered:'Delivered today',shipped:'Shipped',delivered:'Delivered',
 olC_stage:'Stage',olC_pay:'Payment',olC_ship:'Shipping',olG_status:'Status',olG_order:'Order',olG_partner:'Partner / sales',
 olColsFixed:'The order no. always shows · saved in this browser',olColsReset:'Reset to default',
 olPay_unpaid:'Unpaid',olPay_paid:'Paid',olPay_confirmed:'Payment confirmed',olCod:'COD · cash on delivery',
 olSh_none:'Not shipped yet',olSh_pick:'To pick & pack',olSh_book:'To book',olSh_booked:'Booked · awaiting pickup',olSh_platform:'Shipped by the platform',olSh_ship:'Shipped',
 olSh_fail:'Delivery failed',olSh_done:'Delivered',olSh_returned:'Returned',olSh_cancel:'Cancelled',olShippedAt:'Out {d}',olDoneAt:'Delivered {d}',
 olTrackTip:'Track the parcel',olDelivered:'Delivered on',
 olSmpFixed:'Sample orders built again in every stage ({n}) — work to show in every stage and every Shipping tab'});
/* help: the same stage words + the new columns */
if(typeof HP!=='undefined'){
 const swap=(a,from,to)=>Array.isArray(a)?a.map(s=>String(s).split(from).join(to)):a;
 if(HP.orders){HP.orders[0]=swap(HP.orders[0],'รับออเดอร์ → ส่งถึง','รับออเดอร์ → รอตรวจ → ยืนยันแล้ว → รอจัดส่ง → ส่งแล้ว → ส่งสำเร็จ');
  HP.orders[0].splice(3,0,'ตาราง: Stage ล่าสุด · ชำระ · จัดส่ง (เลขพัสดุ กดเพื่อติดตาม) · เลขที่เอกสาร แยกคอลัมน์ · ปุ่ม "คอลัมน์" เลือกคอลัมน์ที่ต้องการ');
  HP.orders[1]=swap(HP.orders[1],'Stage tabs from received to delivered','Stage tabs: received → to review → confirmed → to ship → shipped → delivered');
  HP.orders[1].splice(3,0,'Table: latest stage · payment · shipping (click the tracking no. to track) · document no. in their own columns · "Columns" picks what you see')}
 if(HP.poTicket){HP.poTicket[0]=swap(HP.poTicket[0],'ส่งถึง','ส่งสำเร็จ')}
 if(HP.workQueue){HP.workQueue[0]=swap(HP.workQueue[0],'หยิบ › จองขนส่ง › กำลังส่ง › ส่งแล้ว','รอจัดสินค้า › รอจองรถ › ส่งแล้ว › ส่งสำเร็จ');
  HP.workQueue[1]=swap(HP.workQueue[1],'pick › book › in transit › delivered','to pick › to book › shipped › delivered')}}

/* ---------------------------------------------------------------- columns: which ones show (per account · this browser) */
const OL_COLS=[{k:'customer',g:'order',on:1},{k:'stage',g:'status',on:1},{k:'pay',g:'status',on:1},{k:'ship',g:'status',on:1},{k:'doc',g:'status',on:1},
 {k:'total',g:'order',on:1},{k:'qty',g:'order',on:0},{k:'date',g:'order',on:1},{k:'channel',g:'partner',on:0},{k:'partner',g:'partner',on:0},{k:'sales',g:'partner',on:0},{k:'quota',g:'partner',on:0},{k:'next',g:'order',on:1}];
const OL_GROUPS=['status','order','partner'];
function olKey(){return'olCols.'+(typeof fuKey==='function'?fuKey():'all')}
function olDefault(){return OL_COLS.filter(c=>c.on).map(c=>c.k)}
function olCols(){const v=c5Store.get(olKey(),null);return Array.isArray(v)?v.filter(k=>OL_COLS.some(c=>c.k===k)):olDefault()}
function olSave(list){c5Store.set(olKey(),list?OL_COLS.map(c=>c.k).filter(k=>list.includes(k)):null)}
function olLabel(k){return k==='stage'?t('olC_stage'):k==='pay'?t('olC_pay'):k==='ship'?t('olC_ship'):k==='doc'?t('trDocNo'):k==='date'?t('orderDate'):k==='customer'?t('customer'):
 k==='qty'?t('orderQty'):k==='total'?t('orderTotal'):k==='next'?t('ordNext'):t(orderColumnKeys[k])}
CR4_ORDER_SORT.stage=o=>{const s=cr7Stage(o);return s==='closed'?7:+s||0};

/* ---------------------------------------------------------------- cells */
function olStageCell(o){const s=cr7Stage(o),bits=[];
 if(s!=='closed'&&s!==6){const T=jnTimes(o);if(T[s])bits.push(`<span data-jn-age="stage" title="${esc(t('jnInStage'))}">⏱ ${esc(jnDur(Date.now()-T[s]))}</span>`);
  const w=jnWho(o);if(w&&w.mine)bits.push(`<span class="jn-you" data-jn-who="me">● ${esc(t('jnYourTurn'))}</span>`);else if(w&&w.act)bits.push(`<span data-jn-who>${esc(t('jnWait'))} ${esc(w.label)}</span>`)}
 const fl=cr7FlagChips(o),smp=o.sample?`<span class="smv-row"><span class="pill smv-tag">${esc(t('smvTag'))}</span>${olSmvBtn(o)}</span>`:'';
 return`<td class="ol-stage">${cr7StageChip(o)}${fl?`<span class="ol-flags">${fl}</span>`:''}${bits.length?`<span class="jn-row" data-jn-row="${cr7StageKey(o)}">${bits.join('<i> · </i>')}</span>`:''}${smp}</td>`}
/* the sample's move button, short in the list: the step · the stage it goes to is in the tooltip (ops-move.js handles [data-smp-next]) */
function olSmvBtn(o){const p=typeof smvPlan==='function'?smvPlan(o):null;if(!p)return'';
 return`<button type="button" class="smv-mini" data-smp-next="${esc(o.id)}" title="${esc(t(p.act)+' → '+t('st_s'+p.to)+' · '+t('smvTip'))}">▶ ${esc(t(p.act))} <em>${esc(t('smvMock'))}</em></button>`}
function olPayCell(o){const k=['paid','confirmed'].includes(o.pay)?o.pay:'unpaid';
 return`<td class="ol-pay"><span class="pill ${k==='confirmed'?'ok':k==='paid'?'ol-paid':''}" data-ol-pay="${k}">${esc(t('olPay_'+k))}</span><small>${esc(o.payment==='cod'?t('olCod'):t('transfer'))}</small></td>`}
/** where the parcel is: none · pick · book · booked · platform · ship · fail · done · returned · cancel */
function olShipState(o){const s=cr7Stage(o);
 if(s==='closed')return o.ship==='delivered'||o.deliveredAt?'done':'cancel';
 if(s===6)return o.ship==='returned'||o.status==='returned'?'returned':'done';
 if(s===5)return o.deliveryFail?'fail':'ship';
 if(s===4){if(o.shippop)return'booked';if(cr7Kind(o)==='marketplace')return fuReady(o)?'platform':'pick';return fuReady(o)?'book':'pick'}
 return s===3?'pick':'none'}
const OL_SH_PILL={none:'ol-sh-none',pick:'ship-st-pick',book:'ship-st-book',booked:'ship-st-ship',platform:'ship-st-ship',ship:'ship-st-ship',fail:'bad',done:'ship-st-done',returned:'bad',cancel:'ol-sh-none'};
function olTrackNo(o){return(o.shippop&&o.shippop.no)||o.tracking||''}
function olShipCell(o){const k=olShipState(o),no=olTrackNo(o),cr=(o.shippop&&o.shippop.courier)||o.carrier||'',du=jnDue(o),sub=[];
 if(k==='done'&&(o.deliveredAt||o.completedAt))sub.push(`<small>${esc(tp('olDoneAt',{d:fmtDate(o.deliveredAt||o.completedAt,'dm')}))}</small>`);
 else if(k==='ship'&&o.shippedAt)sub.push(`<small>${esc(tp('olShippedAt',{d:fmtDate(o.shippedAt,'dm')}))}</small>`);
 else if(k==='fail'&&o.deliveryFail)sub.push(`<small class="bad">${esc(t('cr7Hook_'+o.deliveryFail.status))}</small>`);
 if(du&&!['done','returned','cancel'].includes(k))sub.push(`<small class="jn-due ${du.k}" data-jn-due="${du.k}">${esc(du.text)}</small>`);
 const trk=no?`<span class="ol-trk"><button type="button" class="linkish" data-ol-track="${esc(o.id)}" title="${esc(t('olTrackTip'))}">${esc(no)}</button>${cr?`<small>${esc(cr)}</small>`:''}</span>`:'';
 return`<td class="ol-ship"><span class="pill ship-st ${OL_SH_PILL[k]}" data-ol-ship="${k}">${esc(t('olSh_'+k))}</span>${sub.join('')}${trk}</td>`}
function olNextCell(o){const plan=orderActionPlan(o)||{};
 return`<td class="ol-next">${plan.action&&plan.allowed?`<button class="cr4-next" data-order="${o.id}">${t(plan.label)}</button>`:`<span class="c5-wait">${plan.action?'⏳ ':''}${plan.label?t(plan.label):''}</span>`}</td>`}
function olCell(k,o){const p=partner(o.partner)||{},qty=getOrderLines(o).reduce((s,l)=>s+(+l.qty||0),0);
 switch(k){
  case'date':return`<td class="ol-date">${fmtDate(o.time)}<small>${typeof fmtTime==='function'?fmtTime(o.time):''}</small></td>`;
  case'customer':return`<td><b>${esc(o.customer||'')}</b><small>${esc(o.phone||'')}</small></td>`;
  case'stage':return olStageCell(o);case'pay':return olPayCell(o);case'ship':return olShipCell(o);case'doc':return trDocCell(o);
  case'qty':return`<td class="num">${n(qty)}<small>${getOrderLines(o).length} ${t('skuCount')}</small></td>`;
  case'total':return`<td class="num"><b>${money(orderSum(o))}</b><small>VAT ${o.vat}%</small></td>`;
  case'channel':return`<td><span class="channelDot">${t(o.channel).slice(0,1)}</span>${t(o.channel)}</td>`;
  case'partner':return`<td><b>${esc(p.name||'')}</b><small>${esc(p.type||'')} · ${esc(p.channel||'')}</small></td>`;
  case'sales':return`<td>${esc(p.sales||'')}<small>${esc(p.area||'')}</small></td>`;
  case'quota':{const ql=orderQuotaLabel(o);return`<td><span class="pill ${ql==='quotaReserved'||ql==='quotaPassed'?'ok':ql==='quotaBlocked'?'bad':'warn'}">${t(ql)}</span></td>`}
  case'next':return olNextCell(o)}
 return'<td></td>'}
function olHead(k){const id='orders';
 if(k==='date')return ofbSortTh(id,'date',t('orderDate'));if(k==='customer')return ofbSortTh(id,'customer',t('customer'));if(k==='stage')return ofbSortTh(id,'stage',t('olC_stage'));
 if(k==='qty')return ofbSortTh(id,'qty',t('orderQty'),1);if(k==='total')return ofbSortTh(id,'total',t('orderTotal'),1);
 return`<th class="ol-h-${k}${k==='doc'?' tr-doch':''}">${esc(olLabel(k))}</th>`}

/* ---------------------------------------------------------------- the table (the compact one in other pages stays as it was) */
const olTableBefore=orderTableV3;
orderTableV3=function(os,compact){if(compact)return olTableBefore(os,compact);const on=olCols(),cols=OL_COLS.map(c=>c.k).filter(k=>on.includes(k));
 return`<div class="tablewrap order-table-scroll"><table class="detailed-order-table cr4-orders ol-table" data-ol-cols="${cols.join(' ')}"><thead><tr><th><input type="checkbox" id="selectVisibleOrders" aria-label="${t('selection')} ${t('all')}" ${os.length&&os.every(o=>orderSelection.has(o.id))?'checked':''}></th>${ofbSortTh('orders','id',t('trOrderSys'))}${cols.map(olHead).join('')}</tr></thead><tbody>${os.map(o=>{const sel=orderSelection.has(o.id);
  return`<tr data-ol-row="${esc(o.id)}" ${sel?'class="selected-row"':''}><td><input type="checkbox" data-order-select="${o.id}" aria-label="${t('selection')} ${o.id}" ${sel?'checked':''}></td><td class="ol-id"><button class="text-link order-id-link" data-order="${o.id}">${o.id}</button><small>${esc(trExtLine(o))}</small></td>${cols.map(k=>olCell(k,o)).join('')}</tr>`}).join('')}</tbody></table>${os.length?'':`<div class="empty">${t('noResults')}</div>`}</div>`};

/* ---------------------------------------------------------------- the column chooser */
function olColMenu(){const on=olCols();
 return`<details class="column-menu ol-cols" data-ol-menu><summary>${t('columns')} <b>${on.length + 1}/${OL_COLS.length + 1}</b> ▾</summary><div>${OL_GROUPS.map(g=>`<fieldset><legend>${esc(t('olG_'+g))}</legend>${OL_COLS.filter(c=>c.g===g).map(c=>`<label><input type="checkbox" data-ol-col="${c.k}" ${on.includes(c.k)?'checked':''}> ${esc(olLabel(c.k))}</label>`).join('')}</fieldset>`).join('')}
  <div class="ol-cols-foot"><small>${esc(t('olColsFixed'))}</small><button type="button" class="quiet" data-ol-cols-reset>${esc(t('olColsReset'))}</button></div></div></details>`}
const olPageBefore=cr4OrderPage;
cr4OrderPage=function(){return olPageBefore().replace(/<details class="column-menu">[\s\S]*?<\/details>/,olColMenu())};
function olRerender(focus){render();const m=document.querySelector('[data-ol-menu]');if(!m)return;m.open=true;const f=m.querySelector(focus?`[data-ol-col="${focus}"]`:'[data-ol-cols-reset]');if(f)f.focus()}
document.addEventListener('change',e=>{const el=e.target.closest&&e.target.closest('[data-ol-col]');if(!el)return;e.stopPropagation();const set=new Set(olCols());
 if(el.checked)set.add(el.dataset.olCol);else set.delete(el.dataset.olCol);olSave([...set]);olRerender(el.dataset.olCol)},true);
document.addEventListener('click',e=>{const t0=e.target;if(!t0.closest)return;
 const r=t0.closest('[data-ol-cols-reset]');if(r){e.preventDefault();e.stopPropagation();olSave(null);return olRerender()}
 const tk=t0.closest('[data-ol-track]');if(tk){e.preventDefault();e.stopPropagation();return shipTrack(tk.dataset.olTrack)}
 const m=document.querySelector('[data-ol-menu][open]');if(m&&!m.contains(t0))m.open=false},true);
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const m=document.querySelector('[data-ol-menu][open]');if(m){m.open=false;const s=m.querySelector('summary');if(s)s.focus()}});

/* ---------------------------------------------------------------- Excel: the same Stage · payment · shipping words */
if(typeof xlWrite==='function')exportDetailedOrders=function(){const os=filteredDetailedOrders();
 const rows=os.map(o=>{const p=partner(o.partner)||{},d=orderDoc(o)||{},cn=(db.returns||[]).filter(r=>r.orderId===o.id&&r.creditNo).map(r=>r.creditNo).join(', '),ext=String(o.externalId||''),pk=['paid','confirmed'].includes(o.pay)?o.pay:'unpaid';
  return[o.id,/^SRC-|^MANUAL-/.test(ext)?'':ext,fmtDate(o.time),t('st_'+cr7StageKey(o)),o.customer,t(o.channel),p.name||'',p.type||'',p.channel||'',p.sales||'',p.area||'',getOrderLines(o).map(l=>l.sku+' x '+l.qty).join(' / '),
   getOrderLines(o).reduce((s,l)=>s+(+l.qty||0),0),orderSum(o),t('olPay_'+pk),o.payment==='cod'?'COD':t('transfer'),d.docType==='TS'?'':(d.soNo||d.so||''),d.invoice||'',d.tsNo||'',cn,
   t('olSh_'+olShipState(o)),cr7Due(o)||'',(o.shippop&&o.shippop.courier)||o.carrier||'',olTrackNo(o),o.deliveredAt?fmtDate(o.deliveredAt):'']});
 const H=[t('trOrderSys'),t('xlExtNo'),t('orderDate'),t('olC_stage'),t('customer'),t('saleChannel'),t('partner'),t('tradeType'),t('channel'),t('sales'),t('area'),t('itemsInOrder'),t('orderQty'),t('orderTotal'),
  t('olC_pay'),t('paymentMethod'),'SO','IV','TS','CN',t('olC_ship'),t('jnDueFull'),t('carrier'),t('tracking'),t('olDelivered')];
 const nRows=xlWrite('orders-'+xlStamp(),[{name:t('orders'),headers:H,rows}]);if(typeof toast==='function')toast(tp('xlDone',{n:n(nRows)}));return nRows};

/* ---------------------------------------------------------------- samples: every stage · every Shipping tab */
const OL_SMP_V=11016;let OL_SMP=null;
/** drive a sample to its stage with the robust single steps (a failed submit → Director override · stuck → sent again …) */
function olSmpDrive(o,target){const mode=(cr7Mock()||{}).trcloud||'ok';
 for(let g=0;g<8;g++){const s=cr7Stage(o);if(s==='closed'||s>=target)break;
  const hold=s===2&&target===3&&(cr7DocType(o)||'')==='IV';if(hold)cr7SetMode('permanent');   // an IV sample kept in stage 3 = its document waits at TRCLOUD
  let r;try{r=smpNext(o.id)}finally{if(hold)cr7SetMode(mode)}if(!r||!r.ok)break}}
/** a due date ahead, so only the planned examples are late: MT-201 (review, set by ops-samples) · MT-502 (shipped → "มีปัญหา" on the Shipping page) */
function olSmpDue(o,stage,k){if(stage>=6)return;const day=x=>dateKey(Date.now()+x*864e5);
 if(o.externalId==='PO-SMP-MT-502'){o.dueDate=day(-1);if(o.draft)o.draft.dueDate='';return}
 if((o.draft&&o.draft.dueDate)||o.dueDate)return;o.dueDate=day(2+k%4)}
const olTimesBefore=smpTimes;smpTimes=function(stage,k,end){if(OL_SMP)OL_SMP.cur={stage,k,end};return olTimesBefore(stage,k,end)};
const olRetimeBefore=smpRetime;smpRetime=function(o,T){const c=OL_SMP&&OL_SMP.cur;if(!c||!o||!o.sample)return olRetimeBefore(o,T);OL_SMP.cur=null;
 try{olSmpDrive(o,c.stage)}catch(e){console.warn('olSmpDrive',e)}olSmpDue(o,c.stage,c.k);o.smpV=OL_SMP_V;const T2=olTimesBefore(c.stage,c.k,c.end),r=olRetimeBefore(o,T2);
 if(o.shippop&&o.shippop.pickup&&(T2[5]||T2[4]))o.shippop.pickup=dateKey(T2[5]||T2[4]);return r};   // the courier pickup day follows the sample's own timeline
if(typeof SMP_EV==='object')SMP_EV.cr7EvClosed=6;   // the order closes when it is delivered (it was dated at the order time)
const olBuildBefore=smpBuild;smpBuild=function(){OL_SMP={cur:null};try{return olBuildBefore.apply(this,arguments)}finally{OL_SMP=null}};
/* a packed sample stays packed (the WMS record of a real order counts as ready for 24 h) — so "รอจองรถ" has examples on any day */
const olReadyBefore=fuReady;
fuReady=function(o){if(olReadyBefore(o))return true;if(!o||!o.sample)return false;const r=fuWMS(o);
 return!!r&&r.status==='ready'&&!!fuDocNo(o)&&r.invoice===fuDocNo(o)&&r.orderFingerprint===orderFingerprint(o)&&(r.items||[]).every(l=>l.picked===l.qty&&l.packed===l.qty)&&r.weightGrams>0&&!!r.tracking&&!!r.carrier};
/** sample orders built before this version, or not in every stage */
function olSmpNeedsFix(){const os=smpOrders();if(!os.length)return false;if(os.some(o=>o.smpV!==OL_SMP_V))return true;const st=new Set(os.map(o=>cr7Stage(o)));return![1,2,3,4,5,6].every(s=>st.has(s))}
let olFixBusy=false;
function olSmpFix(tries){if(olFixBusy||!session||!db||window.UAT_HEADLESS||window.SupUAT||db.smpFix11016)return;
 if((typeof smvBusy!=='undefined'&&smvBusy)||(typeof dmoAutoBusy!=='undefined'&&dmoAutoBusy)){if((tries||0)<10)setTimeout(()=>olSmpFix((tries||0)+1),400);return}
 olFixBusy=true;
 Promise.resolve(window.Supply&&Supply.ensureData?Supply.ensureData():null).then(()=>{if(!session||!db||db.smpFix11016||window.UAT_HEADLESS||window.SupUAT)return;db.smpFix11016=true;db.smpFix1102=true;
  if(!olSmpNeedsFix()){persist();return}const r=smpRebuild();if(r&&r.ok){render();toast(tp('olSmpFixed',{n:smpOrders().length}))}}).catch(e=>console.warn('ol fix',e)).finally(()=>{olFixBusy=false})}
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,e=>{if(e.isTrusted&&session&&db&&!db.smpFix11016)setTimeout(()=>{try{olSmpFix(0)}catch(x){}},300)},true));
