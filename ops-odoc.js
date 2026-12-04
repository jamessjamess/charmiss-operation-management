/* ops-odoc.js — v1.9.6 · คำสั่งซื้อ: "เอกสารค้าง" for every stage (asked 4 Dec 2026)
   One strip above the stage tabs: 6 columns (รับออเดอร์ → ส่งถึง), each lists the documents still missing for the orders in that stage, counted over the
   orders the filter bar shows (search · date · channel · type). A click filters the list to those orders (and picks the stage tab); ✕ clears it.
   The documents are the order's document set (cr7DocSet · CR7_DS_NEED per order type, the same rule that closes an order at POD) plus the warehouse
   papers printed from Shipping (pick list · DN · label, o.printLog) and the CN of an inspected return (same rule as the home "CN รอออก"). Read-only. */
Object.assign(dict.th,{odTitle:'เอกสารค้าง',odNote:'{n} รายการ · ตามตัวกรองด้านบน',odAll:'ครบ',odClear:'ล้างตัวกรองเอกสาร',odOn:'กรอง: {d}',odToShip:'พิมพ์ที่ Shipping →',
 od_po:'PO ลูกค้า',od_draft:'Draft SO / IV',od_req:'SO / IV รอเปิด',od_so:'รอเลข SO',od_iv:'รอ Invoice (IV)',od_ts:'รอใบเบิก TS',od_pick:'ใบหยิบสินค้า',od_dn:'ใบส่งของ (DN)',od_label:'Label พัสดุ',
 od_track:'เลขพัสดุ',od_pod:'POD หลักฐานส่งถึง',od_cn:'CN รอออก',od_close:'เอกสารไม่ครบ · ปิดงานไม่ได้'});
Object.assign(dict.en,{odTitle:'Pending documents',odNote:'{n} items · for the filters above',odAll:'Complete',odClear:'Clear the document filter',odOn:'Filter: {d}',odToShip:'Print in Shipping →',
 od_po:'Customer PO',od_draft:'Draft SO / IV',od_req:'SO / IV not opened',od_so:'SO number',od_iv:'Invoice (IV)',od_ts:'TS issue note',od_pick:'Pick list',od_dn:'Delivery note (DN)',od_label:'Parcel label',
 od_track:'Tracking number',od_pod:'POD (proof of delivery)',od_cn:'CN to issue',od_close:'Documents missing · cannot close'});

const OD={f:'',open:null};   // open: the strip folds on a phone (one line) until tapped
const OD_ORDER={1:['po','draft'],2:['req'],3:['so','iv','ts'],4:['iv','ts','pick','dn','label'],5:['track','iv','ts','so'],6:['pod','cn','close']};
/** the missing documents of one order, as 's<stage>:<doc>' keys */
function odMiss(o){const s=cr7Stage(o);if(!s||s==='closed'||o.status==='cancelled')return[];let ds;try{ds=cr7DocSet(o)}catch(e){return[]}
 const need=ds.need||[],has=k=>!!(ds.items.find(x=>x.type===k)||{}).no,kind=ds.kind,miss=[],add=k=>miss.push('s'+s+':'+k),pl=o.printLog||{};
 const docT=['SO','IV','TS'].filter(k=>need.includes(k)),noDoc=k=>need.includes(k)&&!has(k);
 if(s===1){if(need.includes('PO')&&!has('PO'))add('po');if(!o.draft&&kind!=='marketplace'&&typeof cr7DocType==='function'&&cr7DocType(o))add('draft')}
 if(s===2&&docT.length)add('req');
 if(s===3){if(noDoc('SO'))add('so');if(noDoc('IV'))add('iv');if(noDoc('TS'))add('ts')}
 if(s===4){if(noDoc('IV'))add('iv');if(noDoc('TS'))add('ts');if(!pl.pick)add('pick');if(kind!=='marketplace'&&!pl.dn)add('dn');if(!pl.label&&!(o.shippop&&o.shippop.label))add('label')}
 if(s===5){if(!has('Tracking'))add('track');if(noDoc('IV'))add('iv');if(noDoc('TS'))add('ts');if(noDoc('SO'))add('so')}
 if(s===6){if(o.ship==='delivered'&&!o.pod&&o.status!=='completed')add('pod');
  if((db.returns||[]).some(r=>r.orderId===o.id&&r.status==='inspected'&&!r.creditNo))add('cn');
  if(o.status!=='completed'&&o.ship==='delivered'&&(ds.missing||[]).length)add('close')}
 return miss}
const odBaseBefore=cr4OrderBase;
cr4OrderBase=function(){const os=odBaseBefore();return view==='orders'&&OD.f?os.filter(o=>odMiss(o).includes(OD.f)):os};
function odLabel(key){const[s,k]=key.split(':');return`${t('st_'+s)} · ${t('od_'+k)}`}
function odStrip(){let os;try{os=odBaseBefore()}catch(e){return''}const cnt={};let total=0;
 os.forEach(o=>odMiss(o).forEach(k=>{cnt[k]=(cnt[k]||0)+1;total++}));
 const col=s=>{const items=OD_ORDER[s].map(k=>'s'+s+':'+k).filter(k=>cnt[k]);
  return`<div class="od-col${items.length?'':' od-ok'}" data-od-stage="s${s}"><div class="od-st"><span class="od-sn">${s}</span>${esc(t('st_s'+s))}</div>
  ${items.length?items.map(k=>`<button type="button" class="od-it${OD.f===k?' on':''}" data-od-f="${k}" aria-pressed="${OD.f===k}"><span>${esc(t('od_'+k.split(':')[1]))}</span><b>${n(cnt[k])}</b></button>`).join(''):`<span class="od-none">✓ ${t('odAll')}</span>`}
  ${s===4&&items.some(k=>/:(pick|dn|label)$/.test(k))&&workCanVisit('workQueue')?`<button type="button" class="linkish od-go" data-od-ship="1">${t('odToShip')}</button>`:''}</div>`};
 const open=OD.open??(typeof c5Mobile==='function'?!c5Mobile():innerWidth>768);
 return`<details class="od-strip" data-od aria-label="${esc(t('odTitle'))}" ${open||OD.f?'open':''}><summary class="od-head"><b>📎 ${t('odTitle')}</b><span class="muted">${tp('odNote',{n:n(total)})}</span><span class="od-chev" aria-hidden="true">▾</span>
  ${OD.f?`<span class="od-active">${esc(tp('odOn',{d:odLabel(OD.f)}))}</span><button type="button" class="quiet od-x" data-od-f="" title="${esc(t('odClear'))}" aria-label="${esc(t('odClear'))}">✕</button>`:''}</summary>
  <div class="od-grid">${[1,2,3,4,5,6].map(col).join('')}</div></details>`}
document.addEventListener('toggle',e=>{if(e.target&&e.target.matches&&e.target.matches('[data-od]'))OD.open=e.target.open},true);
Object.assign(dict.th,{addOrder:'สร้างออเดอร์'});Object.assign(dict.en,{addOrder:'Create order'});   // the header button = the menu entry ＋ สร้างออเดอร์
const odPage=page;page=function(){const h=odPage();if(view!=='orders'||!session||!workCanVisit('orders'))return h;const s=odStrip();if(!s)return h;
 const i=h.indexOf('<div class="jn-bar">');return i>=0?h.slice(0,i)+s+h.slice(i):s+h};
document.addEventListener('click',e=>{if(view!=='orders'||!session)return;const b=e.target.closest&&e.target.closest('[data-od-f],[data-od-ship]');if(!b)return;e.preventDefault();
 if(b.dataset.odShip){if(typeof fuTab!=='undefined')fuTab='ship';if(navigate('workQueue')!==false)render();return}
 const k=b.dataset.odF;OD.f=OD.f===k?'':k;const st=ofbState('orders');if(OD.f&&CR4_TABS.includes(OD.f.split(':')[0]))st.tab=OD.f.split(':')[0];if(typeof ofbSave==='function')ofbSave('orders');render()});
const odLogout=logoutForUserSwitch;logoutForUserSwitch=function(){odLogout();OD.f='';OD.open=null};
const odNav=navigate;navigate=function(v,...rest){if(v!=='orders'&&view==='orders')OD.f='';return odNav(v,...rest)};
