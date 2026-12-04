/* ops-ship.js — v1.9.4 · จัดส่งและส่งมอบ: the warehouse shipping desk (asked 4 Dec 2026 · concept: SLA-tracking "Sales Order" list + "Invoice" print)
   A new first tab "รายการจัดส่ง" on the workQueue page (the old tabs งานค้าง · ส่งมอบ · WMS · รายงาน and the 4 KPI tiles stay as they were).
   One row = one order the warehouse has to move (stage 3 ยืนยันแล้ว → 6 ส่งถึงแล้ว):
     tabs  ต้องส่ง · มีปัญหา  |  รอจัดสินค้า › รอจองรถ › กำลังส่ง › ส่งถึงแล้ว      chips  ช่องทาง (MT · TT · Online · ไม่คิดเงิน · Direct) · กำหนดส่ง (เกิน · วันนี้ · พรุ่งนี้)
     columns  ☐ · ออเดอร์ / ลูกค้า / เลขเอกสาร · กำหนดส่ง · สินค้า · สถานะ · เอกสาร (ใบจัดของ · ใบส่งของ · ใบปะหน้า · ✓ = พิมพ์แล้ว) · ติดตามพัสดุ · ถัดไป
   Print: tick rows → ใบจัดของ (one picking list for all ticked orders, SKU totals + FEFO lots) · ใบส่งของ · ใบปะหน้า · สำเนา IV / TS → preview → print
   (a hidden frame, A4 · labels 2 × 2) — every print is logged on the order (o.printLog + an event), so the row shows what was printed and when.
   Track: courier · tracking no. · last courier event; the tracking drawer = 5 steps (เอกสาร → จัดของ → จองรถ → Courier รับ → ส่งถึง) + the shipping history.
   Bulk: จองรถ (Shippop, the ready rows) · Excel. Numbers come from the same order model (cr7Stage · fuWMS · o.shippop · cr7Hooks) — nothing new to key in. */
Object.assign(dict.th,{shipTab:'รายการจัดส่ง',shipHead:'รายการจัดส่ง',shipT_open:'ต้องส่ง',shipT_issue:'มีปัญหา',shipT_pick:'รอจัดสินค้า',shipT_book:'รอจองรถ',shipT_ship:'กำลังส่ง',shipT_done:'ส่งถึงแล้ว',
 shipCh:'ช่องทาง',shipCh_all:'ทั้งหมด',shipCh_MT:'MT',shipCh_TT:'TT',shipCh_ON:'Online',shipCh_NS:'ไม่คิดเงิน',shipCh_DI:'Direct',
 shipDue:'กำหนดส่ง',shipDue_all:'ทั้งหมด',shipDue_over:'เกินกำหนด',shipDue_today:'วันนี้',shipDue_soon:'พรุ่งนี้',shipQ:'ค้นหา ออเดอร์ / ลูกค้า / เลขพัสดุ / SKU',shipSort:'เรียง',shipS_due:'กำหนดส่งก่อน',shipS_new:'ล่าสุดก่อน',
 shipC_order:'ออเดอร์ / ลูกค้า',shipC_due:'กำหนดส่ง',shipC_items:'สินค้า',shipC_st:'สถานะ',shipC_print:'เอกสาร',shipC_track:'ติดตามพัสดุ',shipC_next:'ถัดไป',
 shipD_pick:'ใบจัดของ',shipD_dn:'ใบส่งของ',shipD_label:'ใบปะหน้า',shipD_doc:'สำเนา IV / TS',shipSelN:'เลือก {n} รายการ',shipSelHint:'ติ๊กเลือกรายการเพื่อพิมพ์เอกสารหรือจองรถพร้อมกัน',shipClear:'ล้าง',
 shipBook:'จองรถ',shipBookNone:'ไม่มีรายการที่พร้อมจองรถ',shipBooked:'จองรถแล้ว {n} รายการ',shipBookFail:'จองไม่สำเร็จ {n} รายการ — ดูที่แถว',shipXls:'Excel',shipRefresh:'รีเฟรช',
 shipPv:'ตัวอย่างก่อนพิมพ์',shipPrintBtn:'พิมพ์',shipPrinted:'พิมพ์แล้ว {t}',shipNotPrinted:'ยังไม่พิมพ์',shipEvPrint:'พิมพ์เอกสาร',shipPvPages:'{n} หน้า',shipSkip:'ข้าม {n} รายการที่ยังไม่มีเลขพัสดุ (จองรถก่อน)',shipSkipDoc:'ข้าม {n} รายการที่ยังไม่มีเลขเอกสาร',
 shipNoTrack:'ยังไม่มีเลขพัสดุ',shipTrkNo:'เลขพัสดุ',shipTrackT:'ติดตามการจัดส่ง',shipTrackOpen:'ดูการติดตาม',shipLog:'ประวัติการจัดส่ง',shipHookNext:'จำลอง Courier ›',shipHookNextL:'จำลองสถานะถัดไปจาก Courier (ทดสอบ)',
 shipSt_doc:'ออกเอกสาร',shipSt_wms:'จัดของเสร็จ',shipSt_book:'จองรถ',shipSt_pick:'Courier รับของ',shipSt_pod:'ส่งถึง (POD)',
 shipWaitDoc:'รอเลขเอกสาร IV / SO / TS',shipWaitWms:'รอ WMS จัดของ',shipWmsIssue:'WMS แจ้งปัญหา',shipReadyAt:'จัดเสร็จ {t}',shipPlatform:'จัดส่งผ่าน Platform',shipBookedWait:'จองแล้ว · รับของ {d}',shipLast:'ล่าสุด',
 shipNone:'ไม่มีรายการในมุมมองนี้',shipPcs:'{n} ชิ้น',shipSkus:'{n} SKU',shipOpenOrder:'เปิดออเดอร์',
 shipSender:'CHARMISS · คลังสินค้า',shipSenderAddr:'ที่อยู่คลังสินค้า (ตัวอย่าง)',shipFrom:'ผู้ส่ง',shipTo:'ผู้รับ',shipPhone:'โทร',shipAddr:'ที่อยู่จัดส่ง',shipRef:'อ้างอิงออเดอร์',shipPoRef:'เลขที่ PO',shipDocNo:'เลขที่เอกสาร',
 shipCarrier:'ขนส่ง',shipDate:'วันที่',shipNo:'เลขที่',shipItem:'รายการ',shipLot:'Lot / หมดอายุ',shipQty:'จำนวน',shipUnit:'หน่วย',shipPiece:'ชิ้น',shipTotal:'รวม',shipOrdersOf:'ออเดอร์',shipCheck:'✓',
 shipWeight:'น้ำหนัก / ขนาด',shipCod:'เก็บเงินปลายทาง',shipNoCod:'ไม่เก็บเงินปลายทาง',shipSignSend:'ผู้ส่งของ',shipSignRecv:'ผู้รับของ / วันที่',shipSignPick:'ผู้จัดของ',shipSignCheck:'ผู้ตรวจนับ',
 shipRecvNote:'ได้รับสินค้าตามรายการข้างต้นครบถ้วนและอยู่ในสภาพเรียบร้อย',shipMock:'เอกสารตัวอย่าง (Mock) · ข้อมูลจากออเดอร์ในระบบ',shipPickTitle:'ใบจัดของ · PICKING LIST',shipDnTitle:'ใบส่งของ · DELIVERY NOTE',
 shipDocTitle:'สำเนาใบกำกับสินค้า · COPY',shipTsTitle:'ใบส่งสินค้าไม่คิดเงิน (TS) · COPY',shipPrice:'ราคา / หน่วย',shipAmount:'จำนวนเงิน',shipVat:'VAT',shipGrand:'รวมทั้งสิ้น',shipBy:'พิมพ์โดย',shipOrdersN:'{n} ออเดอร์',shipLabelOf:'กล่อง 1 / 1'});
Object.assign(dict.en,{shipTab:'Shipments',shipHead:'Shipments',shipT_open:'To ship',shipT_issue:'Problems',shipT_pick:'To pick & pack',shipT_book:'To book',shipT_ship:'In transit',shipT_done:'Delivered',
 shipCh:'Channel',shipCh_all:'All',shipCh_MT:'MT',shipCh_TT:'TT',shipCh_ON:'Online',shipCh_NS:'Non-sale',shipCh_DI:'Direct',
 shipDue:'Due',shipDue_all:'All',shipDue_over:'Overdue',shipDue_today:'Today',shipDue_soon:'Tomorrow',shipQ:'Search order / customer / tracking / SKU',shipSort:'Sort',shipS_due:'Due first',shipS_new:'Newest first',
 shipC_order:'Order / customer',shipC_due:'Due',shipC_items:'Items',shipC_st:'Status',shipC_print:'Documents',shipC_track:'Tracking',shipC_next:'Next',
 shipD_pick:'Picking list',shipD_dn:'Delivery note',shipD_label:'Shipping label',shipD_doc:'IV / TS copy',shipSelN:'{n} selected',shipSelHint:'Tick rows to print documents or book couriers together',shipClear:'Clear',
 shipBook:'Book courier',shipBookNone:'Nothing ready to book',shipBooked:'Booked {n}',shipBookFail:'{n} not booked — see the rows',shipXls:'Excel',shipRefresh:'Refresh',
 shipPv:'Print preview',shipPrintBtn:'Print',shipPrinted:'Printed {t}',shipNotPrinted:'Not printed',shipEvPrint:'Printed',shipPvPages:'{n} pages',shipSkip:'{n} skipped — no tracking no. yet (book first)',shipSkipDoc:'{n} skipped — no document no. yet',
 shipNoTrack:'No tracking no. yet',shipTrkNo:'Tracking no.',shipTrackT:'Shipment tracking',shipTrackOpen:'Track',shipLog:'Shipping history',shipHookNext:'Simulate courier ›',shipHookNextL:'Simulate the next courier status (test)',
 shipSt_doc:'Document',shipSt_wms:'Packed',shipSt_book:'Booked',shipSt_pick:'Picked up',shipSt_pod:'Delivered (POD)',
 shipWaitDoc:'Waiting for the IV / SO / TS no.',shipWaitWms:'Waiting for WMS pick & pack',shipWmsIssue:'WMS reports a problem',shipReadyAt:'Packed {t}',shipPlatform:'Shipped by the platform',shipBookedWait:'Booked · pickup {d}',shipLast:'Last',
 shipNone:'Nothing in this view',shipPcs:'{n} pcs',shipSkus:'{n} SKU',shipOpenOrder:'Open order',
 shipSender:'CHARMISS · Warehouse',shipSenderAddr:'Warehouse address (sample)',shipFrom:'From',shipTo:'To',shipPhone:'Phone',shipAddr:'Delivery address',shipRef:'Order ref.',shipPoRef:'PO no.',shipDocNo:'Document no.',
 shipCarrier:'Carrier',shipDate:'Date',shipNo:'No.',shipItem:'Item',shipLot:'Lot / expiry',shipQty:'Qty',shipUnit:'Unit',shipPiece:'pcs',shipTotal:'Total',shipOrdersOf:'Orders',shipCheck:'✓',
 shipWeight:'Weight / size',shipCod:'COD',shipNoCod:'No COD',shipSignSend:'Delivered by',shipSignRecv:'Received by / date',shipSignPick:'Picked by',shipSignCheck:'Checked by',
 shipRecvNote:'Goods received complete and in good condition',shipMock:'Sample document (mock) · data from the order',shipPickTitle:'PICKING LIST',shipDnTitle:'DELIVERY NOTE',
 shipDocTitle:'TAX INVOICE · COPY',shipTsTitle:'NON-SALE TRANSFER (TS) · COPY',shipPrice:'Unit price',shipAmount:'Amount',shipVat:'VAT',shipGrand:'Grand total',shipBy:'Printed by',shipOrdersN:'{n} orders',shipLabelOf:'Box 1 / 1'});

/* ---------------------------------------------------------------- model */
const SHIP_CH={'mt-outright':'MT','mt-consign':'MT',tt:'TT',online:'ON',marketplace:'ON',nonsale:'NS',direct:'DI'},SHIP_CHS=['MT','TT','ON','NS','DI'];
const SHIP_FLOW=['pick','book','ship','done'],SHIP_DOCS=['pick','dn','label','doc'],SHIP_IC={pick:'📋',dn:'📄',label:'🏷',doc:'🧾'};
const SHIP_EVK=['cr7EvDoc','fuWMSEvent','cr7EvGoodsOut','cr7EvBook','cr7EvBookManual','cr7EvBookFail','cr7EvHook','shipEvPrint','cr7EvClosed'];
const SHIP={tab:'open',ch:'all',due:'all',q:'',sort:'due',sel:new Set(),per:50,page:1};
function shipReset(){Object.assign(SHIP,{tab:'open',ch:'all',due:'all',q:'',sort:'due',page:1});SHIP.sel.clear()}
function shipStage(o){if(!o||o.status==='cancelled')return null;const s=cr7Stage(o);
 if(s==='closed')return(o.ship==='delivered'||o.deliveredAt)?'done':null;if(s===6)return'done';if(s===5)return'ship';
 if(s===4){if(o.shippop)return'ship';if(cr7Kind(o)==='marketplace')return fuReady(o)?'ship':'pick';return fuReady(o)?'book':'pick'}
 if(s===3)return'pick';return null}
function shipIssue(o){return(typeof cr7Flags==='function'&&cr7Flags(o).length>0)||!!o.bookFail||!!o.deliveryFail||(fuWMS(o)||{}).status==='exception'}
function shipAll(){if(!session||!fuCan('operations.view'))return[];return scopedOrders().filter(o=>shipStage(o))}
function shipDueOf(o){return typeof jnDue==='function'?jnDue(o):null}
function shipIn(o,tab){const s=shipStage(o);return tab==='open'?s!=='done':tab==='issue'?shipIssue(o)&&s!=='done':s===tab}
function shipMatch(o,skip){if(skip!=='ch'&&SHIP.ch!=='all'&&SHIP_CH[cr7Kind(o)]!==SHIP.ch)return false;
 if(skip!=='due'&&SHIP.due!=='all'){const d=shipDueOf(o);if(!d||d.k!==SHIP.due)return false}
 const q=(SHIP.q||'').trim().toLowerCase();if(!q)return true;const p=partner(o.partner)||{},d=orderDoc(o)||{};
 return[o.id,o.externalId,o.customer,o.phone,o.tracking,o.shippop&&o.shippop.no,p.name,d.invoice,d.so,d.tsNo,...getOrderLines(o).map(l=>l.sku)].filter(Boolean).join(' ').toLowerCase().includes(q)}
function shipRows(){const A=shipAll().filter(o=>shipIn(o,SHIP.tab)&&shipMatch(o)),due=o=>cr7Due(o)||'9999';
 if(SHIP.tab==='done')return A.sort((a,b)=>(b.deliveredAt||b.time||0)-(a.deliveredAt||a.time||0));
 return A.sort(SHIP.sort==='new'?(a,b)=>(b.time||0)-(a.time||0):(a,b)=>due(a).localeCompare(due(b))||(a.time||0)-(b.time||0))}
function shipCount(tab){return shipAll().filter(o=>shipIn(o,tab)&&shipMatch(o)).length}
function shipName(sku){try{const m=typeof product==='function'?product(sku):null;if(m&&m.name)return m.name}catch{}const m=(db.productMaster||[]).find(p=>p.sku===sku);return(m&&m.name)||sku}
function shipUnitOf(sku){const m=(db.productMaster||[]).find(p=>p.sku===sku);return(m&&m.unit)||t('shipPiece')}
function shipDocNo(o){return(typeof cr7ShipNo==='function'?cr7ShipNo(o):null)||''}
function shipPoRef(o){return(o.draft&&o.draft.ref)||o.poRef||o.externalId||''}
function shipPcs(o){return getOrderLines(o).reduce((s,l)=>s+(+l.qty||0),0)}
function shipEvTime(o,keys,test){const e=(o.events||[]).filter(x=>keys.includes(x.key)&&(!test||test(x))).pop();return e?e.time:0}
function shipHook(o,st){const h=(db.cr7Hooks||[]).filter(x=>x.orderId===o.id&&x.status===st).pop();return h?h.at:0}
function shipLastCourier(o){const e=(o.events||[]).filter(x=>['cr7EvBook','cr7EvBookManual','cr7EvBookFail','cr7EvHook'].includes(x.key)).pop();return e||null}
function shipPrintOf(o,k){return(o.printLog||{})[k]||null}

/* ---------------------------------------------------------------- the list */
function shipStCell(o){const s=shipStage(o),w=fuWMS(o),d=shipDocNo(o);let sub='';
 if(s==='pick')sub=!d?t('shipWaitDoc'):w&&w.status==='exception'?t('shipWmsIssue'):t('shipWaitWms');
 else if(s==='book')sub=w&&w.asOf?tp('shipReadyAt',{t:fmtDateTime(w.asOf)}):'';
 else if(s==='ship')sub=cr7Kind(o)==='marketplace'&&!o.shippop?t('shipPlatform'):o.shippop&&!shipHook(o,'picked_up')&&!o.shippedAt?tp('shipBookedWait',{d:fmtDate(o.shippop.pickup||'')}):o.deliveryFail?t('cr7Hook_'+o.deliveryFail.status):'';
 else if(s==='done')sub=o.deliveredAt?fmtDateTime(o.deliveredAt):'';
 const fl=typeof cr7FlagChips==='function'?cr7FlagChips(o):'';
 return`<td class="ship-stc"><span class="pill ship-st ship-st-${s}" data-ship-st="${s}">${t('shipT_'+s)}</span>${sub?`<small>${esc(sub)}</small>`:''}${fl?`<div class="ship-fl">${fl}</div>`:''}</td>`}
function shipPrCell(o){return`<td class="ship-prc"><div class="ship-pr">${['pick','dn','label'].map(k=>{const p=shipPrintOf(o,k),off=k==='label'&&!o.shippop;
  return`<button type="button" class="ship-prb${p?' on':''}" data-ship-print="${k}" data-id="${esc(o.id)}" ${off?'disabled':''} title="${esc(t('shipD_'+k)+' · '+(p?tp('shipPrinted',{t:fmtDateTime(p.at)}):t('shipNotPrinted')))}" aria-label="${esc(t('shipD_'+k))}">${SHIP_IC[k]}${p?'<i>✓</i>':''}</button>`}).join('')}</div></td>`}
function shipTrCell(o){const c=shipLastCourier(o);
 if(!o.shippop&&!o.tracking)return`<td class="ship-trc"><span class="muted">${t('shipNoTrack')}</span>${o.bookFail?`<small class="bad">${t('cr7EvBookFail')} · ${esc(o.bookFail.code||'')}</small>`:''}</td>`;
 const no=(o.shippop&&o.shippop.no)||o.tracking,cr=(o.shippop&&o.shippop.courier)||o.carrier||'';
 return`<td class="ship-trc"><button type="button" class="linkish ship-trk" data-ship-track="${esc(o.id)}">${esc(no)}</button><small>${esc(cr)}</small>${c?`<small class="ship-last">${esc(t(c.key)===c.key?c.key:(c.key==='cr7EvHook'?String(c.detail||'').split(' · ')[0]:t(c.key)))} · ${esc(fmtDateTime(c.time))}</small>`:''}</td>`}
function shipNextCell(o){const p=orderActionPlan(o),s=shipStage(o);let h='';
 if(p&&p.action&&p.allowed)h=`<button type="button" class="primary" data-cr7-next="${esc(o.id)}" data-act="${esc(p.action)}">${t(p.label)}</button>`;else if(p&&p.label)h=`<span class="c5-wait">${t(p.label)}</span>`;
 if(s==='ship'&&o.shippop&&typeof cr7HookCan==='function'&&cr7HookCan()&&!o.deliveryFail)h+=`<button type="button" class="quiet ship-hook" data-ship-hook="${esc(o.id)}" title="${esc(t('shipHookNextL'))}">${t('shipHookNext')}</button>`;
 return`<td class="ship-nx">${h}</td>`}
function shipRowHTML(o){const p=partner(o.partner)||{},d=shipDocNo(o),due=shipDueOf(o),pcs=shipPcs(o),ls=getOrderLines(o),po=shipPoRef(o),on=SHIP.sel.has(o.id),k=cr7Kind(o);
 return`<tr data-ship-row="${esc(o.id)}" data-stage="${shipStage(o)}" class="ship-row${on?' sel':''}"><td><label class="ship-ck"><input type="checkbox" data-ship-sel="${esc(o.id)}" ${on?'checked':''} aria-label="${esc(o.id)}"></label></td>
<td class="ship-oc"><b>${esc(o.id)}</b> <span class="pill ship-ch ship-ch-${SHIP_CH[k]||'DI'}">${esc(t('cr7K_'+k))}</span><small>${esc(o.customer||'')}${p.name&&p.name!==o.customer?' · '+esc(p.name):''}</small><small class="ship-docs">${d?`<span data-ship-doc>${esc(d)}</span>`:`<span class="muted">${t('shipWaitDoc')}</span>`}${po?` · PO ${esc(po)}`:''}</small></td>
<td class="ship-due">${cr7Due(o)?`<b>${esc(fmtDate(cr7Due(o)))}</b>`:'<span class="muted">—</span>'}${due&&due.k!=='ok'?`<small><span class="pill ship-due-${due.k}">${t('shipDue_'+due.k)}</span></small>`:''}</td>
<td class="num"><b>${n(pcs)}</b><small>${tp('shipSkus',{n:ls.length})}</small></td>${shipStCell(o)}${shipPrCell(o)}${shipTrCell(o)}${shipNextCell(o)}</tr>`}
function shipPage(){if(!session||!fuCan('operations.view'))return`<div class="empty">${t('workDenied')}</div>`;
 const all=shipRows(),pages=Math.max(1,Math.ceil(all.length/SHIP.per));if(SHIP.page>pages)SHIP.page=pages;const a=(SHIP.page-1)*SHIP.per,R=all.slice(a,a+SHIP.per);
 const tab=k=>`<button type="button" role="tab" aria-selected="${SHIP.tab===k}" class="jpo-tab${SHIP.tab===k?' on':''} ship-tab-${k}" data-ship-tab="${k}">${t('shipT_'+k)} <b>${n(shipCount(k))}</b></button>`;
 const chip=(attr,v,cur,lab,cnt)=>`<button type="button" class="jpo-chip${cur===v?' on':''}" data-${attr}="${v}" aria-pressed="${cur===v}">${lab}${cnt!=null?` <small>${n(cnt)}</small>`:''}</button>`;
 const base=shipAll().filter(o=>shipIn(o,SHIP.tab)),chN=c=>base.filter(o=>shipMatch(o,'ch')&&(c==='all'||SHIP_CH[cr7Kind(o)]===c)).length,dueN=k=>base.filter(o=>shipMatch(o,'due')&&(k==='all'||(shipDueOf(o)||{}).k===k)).length;
 const sel=[...SHIP.sel].filter(id=>shipAll().some(o=>o.id===id)),bookable=sel.filter(id=>{const o=db.orders.find(x=>x.id===id);return o&&typeof cr7Bookable==='function'&&cr7Bookable(o)&&cr7ShipCan(o)}).length;
 const dis=sel.length?'':'disabled';
 const selbar=`<div class="ship-selbar${sel.length?' on':''}" data-ship-selbar><span class="ship-seln">${sel.length?tp('shipSelN',{n:n(sel.length)}):t('shipSelHint')}</span>
<span class="ship-selacts">${SHIP_DOCS.map(k=>`<button type="button" data-ship-bulk="${k}" ${dis}>${SHIP_IC[k]} ${t('shipD_'+k)}</button>`).join('')}<button type="button" class="primary" data-ship-bookall ${bookable?'':'disabled'}>🚚 ${t('shipBook')} (${n(bookable)})</button>${sel.length?`<button type="button" class="quiet" data-ship-clear>${t('shipClear')}</button>`:''}</span></div>`;
 const pager=`<div class="jpo-pager"><label>${t('jpoPerPage')} <select data-ship-per>${[20,50,100].map(x=>`<option ${SHIP.per===x?'selected':''}>${x}</option>`).join('')}</select></label><span class="jpo-range">${tp('jpoRange',{a:all.length?a+1:0,b:a+R.length,n:all.length})}</span><span class="jpo-pages"><button type="button" data-ship-page="${SHIP.page-1}" ${SHIP.page<=1?'disabled':''} aria-label="‹">‹</button>${Array.from({length:pages},(_,i)=>`<button type="button" class="${SHIP.page===i+1?'on':''}" data-ship-page="${i+1}">${i+1}</button>`).join('')}<button type="button" data-ship-page="${SHIP.page+1}" ${SHIP.page>=pages?'disabled':''} aria-label="›">›</button></span></div>`;
 return`<section class="panel jpo ship" data-ship><div class="jpo-head"><h2>🚚 ${t('shipHead')}</h2><div class="jpo-tabs" role="tablist"><span class="jpo-grp">${tab('open')}${tab('issue')}</span><span class="jpo-flow">${SHIP_FLOW.map(tab).join('<i>›</i>')}</span></div>
<div class="jpo-tools"><button type="button" data-ship-refresh>⟳ ${t('shipRefresh')}</button><button type="button" data-ship-xls>⤓ ${t('shipXls')}</button></div></div>
<div class="jpo-bar"><div class="jpo-chips"><span class="muted">${t('shipCh')}</span>${['all',...SHIP_CHS].map(c=>chip('ship-ch',c,SHIP.ch,t('shipCh_'+c),chN(c))).join('')}</div>
<div class="jpo-right"><span class="jpo-chips"><span class="muted">${t('shipDue')}</span>${['all','over','today','soon'].map(k=>chip('ship-due',k,SHIP.due,t('shipDue_'+k),k==='all'?null:dueN(k))).join('')}</span>
<input type="search" class="ship-q" id="shipQ" value="${esc(SHIP.q)}" placeholder="${esc(t('shipQ'))}" aria-label="${esc(t('shipQ'))}"><label>${t('shipSort')} <select data-ship-sort><option value="due" ${SHIP.sort==='due'?'selected':''}>${t('shipS_due')}</option><option value="new" ${SHIP.sort==='new'?'selected':''}>${t('shipS_new')}</option></select></label></div></div>
${selbar}<div class="tablewrap"><table class="jpo-table ship-table"><thead><tr><th><label class="ship-ck"><input type="checkbox" data-ship-all ${R.length&&R.every(o=>SHIP.sel.has(o.id))?'checked':''} aria-label="${t('shipT_open')}"></label></th><th>${t('shipC_order')}</th><th>${t('shipC_due')}</th><th class="num">${t('shipC_items')}</th><th>${t('shipC_st')}</th><th>${t('shipC_print')}</th><th>${t('shipC_track')}</th><th>${t('shipC_next')}</th></tr></thead>
<tbody>${R.map(shipRowHTML).join('')||`<tr><td colspan="8"><div class="empty">${t('shipNone')}</div></td></tr>`}</tbody></table></div>${pager}</section>`}

/* ---------------------------------------------------------------- tracking drawer */
function shipSteps(o){const d=orderDoc(o),w=fuWMS(o),T=[shipEvTime(o,['cr7EvDoc'])||(d&&d.ts)||0,w&&w.status==='ready'?(shipEvTime(o,['fuWMSEvent'],e=>/ready/.test(e.detail||''))||w.asOf):0,(o.shippop&&o.shippop.at)||0,shipHook(o,'picked_up')||o.shippedAt||0,o.deliveredAt||shipHook(o,'delivered')||0];
 const now=T.findIndex(x=>!x);return['doc','wms','book','pick','pod'].map((k,i)=>{const c=T[i]?'done':i===now?(o.deliveryFail&&i>=3?'stop':'now'):'next';
  return`<li class="jpo-step ${c}" data-ship-step="${k}"><span>${c==='done'?'✓':c==='stop'?'✕':c==='now'?'⌛':'○'}</span><b>${t('shipSt_'+k)}</b>${T[i]?`<small>${esc(fmtDateTime(T[i]))}</small>`:''}</li>`}).join('')}
function shipTrackHTML(o){const p=partner(o.partner)||{},sp=o.shippop||{},w=fuWMS(o)||{},ev=(o.events||[]).filter(e=>SHIP_EVK.includes(e.key)).slice().reverse();
 const f=(k,v)=>`<div><dt>${t(k)}</dt><dd>${v||'—'}</dd></div>`;
 return`<div class="ship-dw" data-ship-dw="${esc(o.id)}"><dl class="jpo-pgrid ship-dwgrid">${f('shipC_order',`<b>${esc(o.id)}</b> · ${esc(o.customer||p.name||'')}`)}${f('shipDocNo',esc(shipDocNo(o)))}${f('shipCarrier',esc(sp.courier||o.carrier||''))}
  ${f('shipTrkNo',esc(sp.no||o.tracking||''))}${f('cr7Pickup',sp.pickup?esc(fmtDate(sp.pickup)):'')}${f('shipC_due',cr7Due(o)?esc(fmtDate(cr7Due(o))):'')}${f('shipWeight',esc([w.weightGrams?n(w.weightGrams)+' g':'',w.dims||''].filter(Boolean).join(' · ')))}${f('shipAddr',esc(o.address||''))}${f('shipC_st',`<span class="pill ship-st ship-st-${shipStage(o)}">${t('shipT_'+shipStage(o))}</span>`)}</dl>
 <ol class="jpo-steps ship-steps">${shipSteps(o)}</ol>
 <div class="ship-dwacts">${(()=>{const pl=orderActionPlan(o);return pl&&pl.action&&pl.allowed?`<button type="button" class="primary" data-cr7-next="${esc(o.id)}" data-act="${esc(pl.action)}">${t(pl.label)}</button>`:''})()}${o.shippop&&!o.deliveryFail&&shipStage(o)==='ship'&&typeof cr7HookCan==='function'&&cr7HookCan()?`<button type="button" data-ship-hook="${esc(o.id)}">${t('shipHookNextL')}</button>`:''}
  ${['pick','dn','label','doc'].map(k=>`<button type="button" data-ship-print="${k}" data-id="${esc(o.id)}" ${(k==='label'&&!o.shippop)||(k==='doc'&&!shipDocNo(o))?'disabled':''}>${SHIP_IC[k]} ${t('shipD_'+k)}${shipPrintOf(o,k)?' ✓':''}</button>`).join('')}<button type="button" class="quiet" data-hm-order="${esc(o.id)}">${t('shipOpenOrder')} →</button></div>
 <h3 class="ship-h3">${t('shipLog')}</h3>${ev.length?`<ul class="ship-log">${ev.map(e=>`<li><time>${esc(fmtDateTime(e.time))}</time><b>${esc(t(e.key))}</b><span>${esc(e.detail||'')}</span><small>${esc(e.actorName||e.actor||'')}</small></li>`).join('')}</ul>`:`<div class="empty">${t('shipNone')}</div>`}</div>`}
function shipTrack(id){const o=db.orders.find(x=>x.id===id);if(!o||!canAccessOrder(o))return;cr6DwOpen({key:'ship:'+id,title:`🚚 ${esc(t('shipTrackT'))} · ${esc(id)}`,html:shipTrackHTML(o)})}
function shipDwRefresh(){const w=document.getElementById('cr6Drawer');if(!w||w.hidden||!/^ship:/.test(w.dataset.key||''))return;shipTrack(w.dataset.key.slice(5))}

/* ---------------------------------------------------------------- paper documents (preview = print: the same HTML + CSS) */
const SHIP_PAPER_CSS=`.sp-page{background:#fff;color:#1f2a3a;border:1px solid #d9dee7;border-radius:6px;box-shadow:0 2px 10px rgba(16,24,40,.08);padding:22px 26px;margin:0 auto 16px;max-width:820px;font:12.5px/1.45 "Sarabun","Noto Sans Thai","Segoe UI",Tahoma,sans-serif;box-sizing:border-box}
.sp-top{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;border-bottom:2px solid #1f2a3a;padding-bottom:10px;margin-bottom:12px}.sp-logo{display:block;font-size:17px;font-weight:800;letter-spacing:.04em}.sp-top small{display:block;color:#6b7686}
.sp-title{text-align:right}.sp-title h4{margin:0 0 3px;font-size:15px;letter-spacing:.04em}.sp-title b{font-size:13px}
.sp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px 16px;margin:0 0 12px}.sp-grid div{min-width:0}.sp-grid dt{font-size:11px;color:#6b7686}.sp-grid dd{margin:0;overflow-wrap:anywhere}.sp-grid .sp-wide{grid-column:span 2}
.sp-table{width:100%;border-collapse:collapse;font-size:12px}.sp-table th{background:#f1f4f8;color:#45505f;font-weight:700;text-align:left;padding:6px 8px;border:1px solid #dfe4ec}.sp-table td{padding:6px 8px;border:1px solid #e6eaf0;vertical-align:top}
.sp-table .num{text-align:right;white-space:nowrap}.sp-table tfoot td{font-weight:700;background:#fafbfc}.sp-table small{display:block;color:#6b7686}.sp-box{display:inline-block;width:14px;height:14px;border:1.5px solid #45505f;border-radius:3px}
.sp-foot{display:flex;justify-content:space-between;gap:16px;margin-top:12px}.sp-note{max-width:60%;color:#45505f}.sp-tot{min-width:230px;margin:0}.sp-tot div{display:flex;justify-content:space-between;gap:12px;padding:2px 0}.sp-tot dt{color:#6b7686}.sp-tot dd{margin:0}.sp-tot .sp-grand{border-top:1.5px solid #1f2a3a;margin-top:3px;padding-top:4px;font-weight:800}
.sp-sign{display:flex;justify-content:space-around;gap:20px;margin-top:34px}.sp-sign span{border-top:1px dotted #8a94a3;padding-top:4px;min-width:170px;text-align:center;color:#6b7686}
.sp-mock{margin:14px 0 0;font-size:10.5px;color:#8a94a3;text-align:center}
.sp-labels{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;padding:14px}.sp-label{border:2px solid #1f2a3a;border-radius:6px;padding:10px 12px;display:flex;flex-direction:column;gap:7px;min-height:470px;box-sizing:border-box;break-inside:avoid}
.sp-lhead{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #1f2a3a;padding-bottom:6px}.sp-lhead b{font-size:16px}.sp-lhead span{font-size:11px;color:#45505f}
.sp-lto{font-size:14px;line-height:1.4}.sp-lto small,.sp-lfrom small{display:block;font-size:10.5px;color:#6b7686;letter-spacing:.06em}.sp-lto b{font-size:16px}.sp-lfrom{font-size:11.5px;border-top:1px dashed #8a94a3;padding-top:6px}
.sp-bars{display:flex;align-items:stretch;height:58px;gap:0;margin:4px auto 0;justify-content:center}.sp-bars i{display:block;background:#111}.sp-bars i.w{background:transparent}.sp-trk{text-align:center;font:700 15px/1.2 ui-monospace,Consolas,monospace;letter-spacing:.12em}
.sp-lfoot{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;font-size:11px;border-top:2px solid #1f2a3a;padding-top:6px;margin-top:auto}.sp-lfoot b{font-size:12px}.sp-cod{grid-column:span 2;text-align:center;font-weight:800;font-size:13px;border:1.5px solid #1f2a3a;border-radius:4px;padding:3px}`;
const SHIP_PRINT_CSS=`@page{size:A4;margin:10mm}html,body{margin:0;background:#fff}body.sp-print .sp-page{border:0;border-radius:0;box-shadow:none;margin:0;max-width:none;padding:0 2mm;page-break-after:always;break-after:page}body.sp-print .sp-page:last-child{page-break-after:auto;break-after:auto}
body.sp-print .sp-labels{padding:0;gap:6mm}body.sp-print .sp-label{min-height:132mm}`;
function shipCssOnce(){if(document.getElementById('shipPaperCss'))return;const s=document.createElement('style');s.id='shipPaperCss';s.textContent=SHIP_PAPER_CSS;document.head.appendChild(s)}
function shipTop(title,no,extra){return`<div class="sp-top"><div><b class="sp-logo">CHARMISS</b><small>${esc(t('shipSender'))}</small><small>${esc(t('shipSenderAddr'))}</small></div><div class="sp-title"><h4>${esc(title)}</h4><b>${esc(t('shipNo'))} ${esc(no)}</b><small>${esc(t('shipDate'))} ${esc(fmtDateTime(Date.now()))}</small>${extra||''}</div></div>`}
function shipLots(o,sku,qty){const w=fuWMS(o),r=w&&w.lots&&w.lots.find(x=>x.sku===sku);const L=r?r.lots:(typeof cr7Fefo==='function'?cr7Fefo(sku,qty):[]);return L.filter(x=>x.lot).map(x=>`${esc(x.lot)}${x.exp?' · '+esc(fmtDate(x.exp)):''} (${n(x.qty)})`).join('<br>')||'—'}
function shipPickDoc(os){const m=new Map();os.forEach(o=>fuItems(o).forEach(l=>{const r=m.get(l.sku)||{sku:l.sku,qty:0,orders:[]};r.qty+=l.qty;r.orders.push([o.id,l.qty]);m.set(l.sku,r)}));
 const R=[...m.values()].sort((a,b)=>a.sku.localeCompare(b.sku)),tot=R.reduce((s,r)=>s+r.qty,0),no='PK-'+dateKey(Date.now()).replace(/-/g,'').slice(2)+'-'+String(new Date().getHours()).padStart(2,'0')+String(new Date().getMinutes()).padStart(2,'0');
 const lots=r=>{const L=typeof cr7Fefo==='function'?cr7Fefo(r.sku,r.qty):[];return L.filter(x=>x.lot).map(x=>`${esc(x.lot)}${x.exp?' · '+esc(fmtDate(x.exp)):''} (${n(x.qty)})`).join('<br>')||'—'};
 return`<div class="sp-page" data-sp-doc="pick">${shipTop(t('shipPickTitle'),no,`<small>${esc(tp('shipOrdersN',{n:os.length}))} · ${esc(tp('shipSkus',{n:R.length}))} · ${esc(tp('shipPcs',{n:n(tot)}))}</small>`)}
 <dl class="sp-grid"><div class="sp-wide"><dt>${t('shipOrdersOf')}</dt><dd>${os.map(o=>esc(o.id)).join(', ')}</dd></div><div><dt>${t('shipBy')}</dt><dd>${esc((session&&(session.userName||session.role))||'')}</dd></div></dl>
 <table class="sp-table"><thead><tr><th>#</th><th>SKU</th><th>${t('shipItem')}</th><th>${t('shipLot')}</th><th class="num">${t('shipQty')}</th><th>${t('shipOrdersOf')}</th><th>${t('shipCheck')}</th></tr></thead>
 <tbody>${R.map((r,i)=>`<tr><td>${i+1}</td><td><b>${esc(r.sku)}</b></td><td>${esc(shipName(r.sku))}</td><td>${lots(r)}</td><td class="num"><b>${n(r.qty)}</b> ${esc(shipUnitOf(r.sku))}</td><td>${r.orders.map(([id,q])=>`${esc(id)} × ${n(q)}`).join('<br>')}</td><td><span class="sp-box"></span></td></tr>`).join('')}</tbody>
 <tfoot><tr><td colspan="4">${t('shipTotal')}</td><td class="num">${n(tot)}</td><td colspan="2"></td></tr></tfoot></table>
 <div class="sp-sign"><span>${t('shipSignPick')}</span><span>${t('shipSignCheck')}</span></div><p class="sp-mock">${t('shipMock')}</p></div>`}
function shipHead(o){const p=partner(o.partner)||{},sp=o.shippop||{},f=(k,v,w)=>`<div${w?' class="sp-wide"':''}><dt>${t(k)}</dt><dd>${v||'—'}</dd></div>`;
 return`<dl class="sp-grid">${f('shipTo',`<b>${esc(o.customer||p.name||'')}</b>${p.name&&p.name!==o.customer?'<br>'+esc(p.name):''}`)}${f('shipPhone',esc(o.phone||''))}${f('shipRef',esc(o.id))}${f('shipAddr',esc(o.address||''),1)}${f('shipPoRef',esc(shipPoRef(o)))}${f('shipDocNo',esc(shipDocNo(o)))}${f('shipCarrier',esc([sp.courier,sp.no].filter(Boolean).join(' · ')))}${f('shipC_due',cr7Due(o)?esc(fmtDate(cr7Due(o))):'')}</dl>`}
function shipDnDoc(o){const ls=fuItems(o),tot=ls.reduce((s,l)=>s+l.qty,0);
 return`<div class="sp-page" data-sp-doc="dn" data-sp-order="${esc(o.id)}">${shipTop(t('shipDnTitle'),'DN-'+String(shipDocNo(o)||o.id).replace(/^(OR|IV|SO|TS)-/,''))}${shipHead(o)}
 <table class="sp-table"><thead><tr><th>#</th><th>SKU</th><th>${t('shipItem')}</th><th>${t('shipLot')}</th><th class="num">${t('shipQty')}</th><th>${t('shipUnit')}</th></tr></thead><tbody>${ls.map((l,i)=>`<tr><td>${i+1}</td><td><b>${esc(l.sku)}</b></td><td>${esc(shipName(l.sku))}</td><td>${shipLots(o,l.sku,l.qty)}</td><td class="num"><b>${n(l.qty)}</b></td><td>${esc(shipUnitOf(l.sku))}</td></tr>`).join('')}</tbody>
 <tfoot><tr><td colspan="4">${t('shipTotal')}</td><td class="num">${n(tot)}</td><td></td></tr></tfoot></table>
 <div class="sp-foot"><div class="sp-note">${t('shipRecvNote')}</div></div><div class="sp-sign"><span>${t('shipSignSend')}</span><span>${t('shipSignRecv')}</span></div><p class="sp-mock">${t('shipMock')}</p></div>`}
function shipDocDoc(o){const ns=cr7Kind(o)==='nonsale',ls=getOrderLines(o),sub=ls.reduce((s,l)=>s+(+l.qty||0)*(+l.price||0),0),vat=ns?0:Math.round(sub*(+o.vat||0))/100;
 return`<div class="sp-page" data-sp-doc="doc" data-sp-order="${esc(o.id)}">${shipTop(t(ns?'shipTsTitle':'shipDocTitle'),shipDocNo(o)||'—')}${shipHead(o)}
 <table class="sp-table"><thead><tr><th>#</th><th>SKU</th><th>${t('shipItem')}</th><th class="num">${t('shipQty')}</th><th class="num">${t('shipPrice')}</th><th class="num">${t('shipAmount')}</th></tr></thead><tbody>${ls.map((l,i)=>`<tr><td>${i+1}</td><td><b>${esc(l.sku)}</b>${l.lineType&&l.lineType!=='sale'?`<small>${esc(l.lineType)}</small>`:''}</td><td>${esc(shipName(l.sku))}</td><td class="num">${n(l.qty)}</td><td class="num">${money(+l.price||0)}</td><td class="num">${money((+l.qty||0)*(+l.price||0))}</td></tr>`).join('')}</tbody></table>
 <div class="sp-foot"><div class="sp-note">${ns&&typeof cr7NsValue==='function'?`${esc(t('cr7NsValue'))} ${n(cr7NsValue(o))}`:''}</div><dl class="sp-tot"><div><dt>${t('shipTotal')}</dt><dd>${money(sub)}</dd></div><div><dt>${t('shipVat')} ${ns?0:n(+o.vat||0)}%</dt><dd>${money(vat)}</dd></div><div class="sp-grand"><dt>${t('shipGrand')}</dt><dd>${money(sub+vat)}</dd></div></dl></div>
 <p class="sp-mock">${t('shipMock')}</p></div>`}
function shipBars(s){return`<div class="sp-bars" aria-hidden="true">${[...String(s)].map(c=>{const v=c.charCodeAt(0);return[v%3+1,(v>>1)%2+1,(v>>2)%3+1,(v>>3)%2+1].map((w,i)=>`<i${i%2?' class="w"':''} style="width:${w*2}px"></i>`).join('')}).join('')}</div>`}
function shipLabel(o){const p=partner(o.partner)||{},sp=o.shippop||{},w=fuWMS(o)||{};
 return`<div class="sp-label" data-sp-label="${esc(o.id)}"><div class="sp-lhead"><b>${esc(sp.courier||'—')}</b><span>${esc(o.id)}</span></div>
 <div class="sp-lto"><small>${t('shipTo')}</small><b>${esc(o.customer||p.name||'')}</b>${p.name&&p.name!==o.customer?`<br>${esc(p.name)}`:''}<br>${esc(o.address||'')}<br>${t('shipPhone')} ${esc(o.phone||'—')}</div>
 ${shipBars(sp.no||'')}<div class="sp-trk">${esc(sp.no||'')}</div>
 <div class="sp-lfrom"><small>${t('shipFrom')}</small>${esc(t('shipSender'))} · ${esc(t('shipSenderAddr'))}</div>
 <div class="sp-lfoot"><span>${t('shipDocNo')}<br><b>${esc(shipDocNo(o)||'—')}</b></span><span>${t('shipQty')}<br><b>${esc(tp('shipPcs',{n:n(shipPcs(o))}))} · ${t('shipLabelOf')}</b></span><span>${t('shipWeight')}<br><b>${esc([w.weightGrams?n(w.weightGrams)+' g':'',w.dims||''].filter(Boolean).join(' · ')||'—')}</b></span><span>${t('cr7Pickup')}<br><b>${esc(sp.pickup?fmtDate(sp.pickup):'—')}</b></span><span class="sp-cod">${t('shipNoCod')}</span></div></div>`}
function shipLabelDoc(os){const pages=[];for(let i=0;i<os.length;i+=4)pages.push(`<div class="sp-page" data-sp-doc="label"><div class="sp-labels">${os.slice(i,i+4).map(shipLabel).join('')}</div></div>`);return pages.join('')}
/** build the documents of one kind for some orders → {html, used:[orders], skipped:n, why} */
function shipBuild(kind,ids){const os=ids.map(id=>db.orders.find(x=>x.id===id)).filter(o=>o&&canAccessOrder(o));
 if(kind==='pick')return{html:os.length?shipPickDoc(os):'',used:os,skipped:0};
 if(kind==='dn')return{html:os.map(shipDnDoc).join(''),used:os,skipped:0};
 if(kind==='label'){const ok=os.filter(o=>o.shippop&&o.shippop.no);return{html:shipLabelDoc(ok),used:ok,skipped:os.length-ok.length,why:'shipSkip'}}
 const ok=os.filter(o=>shipDocNo(o));return{html:ok.map(shipDocDoc).join(''),used:ok,skipped:os.length-ok.length,why:'shipSkipDoc'}}
let shipPv=null;   // {kind, ids}
function shipPreview(kind,ids){const b=shipBuild(kind,ids);if(!b.used.length)return toast(b.why?tp(b.why,{n:b.skipped}):t('shipNone'));shipCssOnce();shipPv={kind,ids:b.used.map(o=>o.id)};
 const pages=(b.html.match(/class="sp-page"/g)||[]).length;
 showModal(`<div class="dialogbody ship-pv" data-ship-pv="${kind}"><div class="between ship-pvhead"><h2>${SHIP_IC[kind]} ${t('shipD_'+kind)} · ${t('shipPv')}</h2><div class="ship-pvtools"><span class="muted">${tp('shipOrdersN',{n:b.used.length})} · ${tp('shipPvPages',{n:pages})}</span><button type="button" class="primary" data-ship-doprint>🖨 ${t('shipPrintBtn')}</button><button type="button" data-close aria-label="${t('close')}">×</button></div></div>
 ${b.skipped?`<p class="banner warn">${esc(tp(b.why,{n:b.skipped}))}</p>`:''}<div class="ship-pages">${b.html}</div></div>`,'docdetail');bindClose()}
function shipLogPrint(kind,ids){const at=Date.now(),by=(session&&session.role)||'';ids.forEach(id=>{const o=db.orders.find(x=>x.id===id);if(!o)return;o.printLog||={};const pr=o.printLog[kind];o.printLog[kind]={at,by,n:((pr&&pr.n)||0)+1};orderEvent(o,'shipEvPrint',t('shipD_'+kind))});persist()}
function shipPrintFrame(html){let f=document.getElementById('shipPrintFrame');if(f)f.remove();f=document.createElement('iframe');f.id='shipPrintFrame';f.title='print';f.setAttribute('aria-hidden','true');f.tabIndex=-1;f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';document.body.appendChild(f);
 const d=f.contentDocument;d.open();d.write(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>Charmiss</title><style>${SHIP_PAPER_CSS}${SHIP_PRINT_CSS}</style></head><body class="sp-print">${html}</body></html>`);d.close();
 if(window.SHIP_NO_PRINT)return f;setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){console.warn('print',e)}},300);return f}
function shipDoPrint(){if(!shipPv)return;const b=shipBuild(shipPv.kind,shipPv.ids);if(!b.used.length)return;shipPrintFrame(b.html);shipLogPrint(shipPv.kind,b.used.map(o=>o.id));const m=document.getElementById('modal');if(m&&m.open)m.close();shipPv=null;render();shipDwRefresh()}

/* ---------------------------------------------------------------- Excel */
function shipXls(){const os=SHIP.sel.size?shipAll().filter(o=>SHIP.sel.has(o.id)):shipRows(),pr=(o,k)=>{const p=shipPrintOf(o,k);return p?fmtDateTime(p.at):''};
 const rows=os.map(o=>{const p=partner(o.partner)||{},c=shipLastCourier(o),d=shipDueOf(o);return{Order:o.id,Channel:t('cr7K_'+cr7Kind(o)),Customer:o.customer||'',Partner:p.name||'',Document:shipDocNo(o),'PO ref':shipPoRef(o),Due:cr7Due(o)||'','Due status':d?t('shipDue_'+(d.k==='ok'?'all':d.k)):'',Pieces:shipPcs(o),SKUs:getOrderLines(o).map(l=>l.sku+' x'+l.qty).join(', '),
  Status:t('shipT_'+shipStage(o)),Problem:shipIssue(o)?'Y':'',Courier:(o.shippop&&o.shippop.courier)||o.carrier||'',Tracking:(o.shippop&&o.shippop.no)||o.tracking||'','Last courier event':c?(c.detail||t(c.key)):'','Last event at':c?fmtDateTime(c.time):'',
  'Picking list':pr(o,'pick'),'Delivery note':pr(o,'dn'),Label:pr(o,'label'),Address:o.address||'',Phone:o.phone||''}});
 const name='shipments-'+dateKey(Date.now()).replace(/-/g,'');
 if(window.XLSX&&XLSX.utils){const ws=XLSX.utils.json_to_sheet(rows),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Shipments');XLSX.writeFile(wb,name+'.xlsx');return rows.length}
 const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"',H=Object.keys(rows[0]||{Order:''});const L=[H.map(q).join(',')].concat(rows.map(r=>H.map(k=>q(r[k])).join(',')));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+L.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=name+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);return rows.length}

/* ---------------------------------------------------------------- the tab on จัดส่งและส่งมอบ (default) */
fuTab='ship';
const shipLogout=logoutForUserSwitch;logoutForUserSwitch=function(){shipLogout();fuTab='ship';shipReset()};
const shipFuPage=fuQueuePage;fuQueuePage=function(){if(!session||!fuCan('operations.view'))return shipFuPage();const on=fuTab==='ship';let h;
 if(on){fuTab='handover';try{h=shipFuPage()}finally{fuTab='ship'}}else h=shipFuPage();
 const tpl=document.createElement('template');tpl.innerHTML=h;const tabs=tpl.content.querySelector('.fu-tabs');if(!tabs)return h;
 tabs.insertAdjacentHTML('afterbegin',`<button data-fu-tab="ship" class="${on?'primary':''}">🚚 ${esc(t('shipTab'))} <b class="ship-tabn">${n(shipAll().filter(o=>shipStage(o)!=='done').length)}</b></button>`);
 if(on){tabs.querySelectorAll('[data-fu-tab]').forEach(b=>{if(b.dataset.fuTab!=='ship')b.classList.remove('primary')});while(tabs.nextSibling)tabs.nextSibling.remove();tabs.insertAdjacentHTML('afterend',shipPage())}
 const box=document.createElement('div');box.appendChild(tpl.content);return box.innerHTML};

/* ---------------------------------------------------------------- events */
document.addEventListener('click',e=>{if(!session||view!=='workQueue'&&!e.target.closest?.('#cr6Drawer,#modal'))return;
 const el=e.target.closest&&e.target.closest('[data-ship-tab],[data-ship-ch],[data-ship-due],[data-ship-page],[data-ship-refresh],[data-ship-xls],[data-ship-print],[data-ship-bulk],[data-ship-bookall],[data-ship-clear],[data-ship-track],[data-ship-hook],[data-ship-doprint]');
 if(!el){const tr=e.target.closest&&e.target.closest('tr[data-ship-row]');if(tr&&!e.target.closest('button,input,a,select,label')&&typeof cr6OrderDrawer==='function')cr6OrderDrawer(tr.dataset.shipRow);return}
 const d=el.dataset;e.preventDefault();e.stopPropagation();
 if(d.shipTab){SHIP.tab=d.shipTab;SHIP.page=1;return render()}if(d.shipCh){SHIP.ch=d.shipCh;SHIP.page=1;return render()}if(d.shipDue){SHIP.due=d.shipDue;SHIP.page=1;return render()}
 if(d.shipPage){SHIP.page=Math.max(1,+d.shipPage);return render()}if(el.hasAttribute('data-ship-refresh')){render();return toast(t('shipRefresh')+' ✓')}
 if(el.hasAttribute('data-ship-xls')){const k=shipXls();return toast(`⤓ ${t('shipXls')} · ${n(k)}`)}
 if(d.shipPrint)return shipPreview(d.shipPrint,[d.id]);if(d.shipBulk)return shipPreview(d.shipBulk,[...SHIP.sel].filter(id=>shipAll().some(o=>o.id===id)));
 if(el.hasAttribute('data-ship-doprint'))return shipDoPrint();if(el.hasAttribute('data-ship-clear')){SHIP.sel.clear();return render()}
 if(el.hasAttribute('data-ship-bookall')){const ids=[...SHIP.sel].filter(id=>{const o=db.orders.find(x=>x.id===id);return o&&cr7Bookable(o)&&cr7ShipCan(o)});if(!ids.length)return toast(t('shipBookNone'));const r=cr7Book(ids);
  toast(tp('shipBooked',{n:n(r.count)})+(r.failed.length?' · '+tp('shipBookFail',{n:r.failed.length}):''));r.failed.forEach(id=>SHIP.sel.add(id));ids.filter(id=>!r.failed.includes(id)).forEach(id=>SHIP.sel.delete(id));return render()}
 if(d.shipTrack)return shipTrack(d.shipTrack);
 if(d.shipHook){const r=cr7HookNext(d.shipHook);if(!r.ok)toast(t(r.error));render();return shipDwRefresh()}},true);
document.addEventListener('change',e=>{if(view!=='workQueue'||!session)return;const el=e.target,d=el.dataset||{};
 if(d.shipSel!=null){el.checked?SHIP.sel.add(d.shipSel):SHIP.sel.delete(d.shipSel);return render()}
 if(el.hasAttribute&&el.hasAttribute('data-ship-all')){const ids=[...document.querySelectorAll('[data-ship-sel]')].map(x=>x.dataset.shipSel);ids.forEach(id=>el.checked?SHIP.sel.add(id):SHIP.sel.delete(id));return render()}
 if(el.hasAttribute&&el.hasAttribute('data-ship-per')){SHIP.per=+el.value||50;SHIP.page=1;return render()}if(el.hasAttribute&&el.hasAttribute('data-ship-sort')){SHIP.sort=el.value;return render()}});
document.addEventListener('input',e=>{if(view!=='workQueue'||e.target.id!=='shipQ')return;const el=e.target,pos=el.selectionStart;SHIP.q=el.value;SHIP.page=1;render();const x=document.getElementById('shipQ');if(x){x.focus();try{x.setSelectionRange(pos,pos)}catch{}}});
/* a booking / courier step from the drawer or the row re-paints the tracking drawer */
const shipCr7Do=typeof cr7Do==='function'?cr7Do:null;if(shipCr7Do)cr7Do=function(...a){const r=shipCr7Do(...a);setTimeout(shipDwRefresh,0);return r};
