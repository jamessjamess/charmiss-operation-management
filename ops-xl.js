/* ops-xl.js — v1.9.7 · Excel from every page that has a table (asked 4 Dec 2026, e.g. จัดการสต็อก)
   · each panel that holds a data table and has no export of its own gets one "⤓ Excel" button (in its header, or above the table);
     it downloads every table of the panel — one sheet each — with all the rows the filters keep: the rows on the other pages of the
     pager and the rows behind "แสดงอีก" too;
   · a cell's grey sub-line goes to its own column "<header> · รายละเอียด", numbers stay numbers (฿ 1,234 → 1234);
   · the old CSV exports (คำสั่งซื้อ · รายงาน · ประวัติการทำงาน · Ledger · Pipeline) now write .xlsx — the orders file carries
     เลข Order (ระบบ) · เลขช่องทาง / PO · SO · IV · TS · CN;
   · panels that already export (PO Ticket · Shipping · Quota · Supply analysis pages) keep their own button. */
Object.assign(dict.th,{xlBtn:'Excel',xlTip:'ดาวน์โหลดตารางนี้เป็น Excel — ทุกแถวตามตัวกรอง',xlDone:'ดาวน์โหลด Excel แล้ว · {n} แถว',xlDetail:'รายละเอียด',xlNone:'ไม่มีแถวให้ดาวน์โหลด',
 export:'Export Excel',orderExport:'Export Excel',xlExtNo:'เลขช่องทาง / PO ลูกค้า'});
Object.assign(dict.en,{xlBtn:'Excel',xlTip:'Download this table as Excel — every row the filters keep',xlDone:'Excel downloaded · {n} rows',xlDetail:'detail',xlNone:'No rows to download',
 export:'Export Excel',orderExport:'Export Excel',xlExtNo:'Channel no. / customer PO'});
if(window.I18N&&I18N.dicts){const D=I18N.dicts();['TH','EN'].forEach(k=>{if(D[k]){D[k].export='Export Excel';D[k].orderExport='Export Excel'}})}

/* ---------------------------------------------------------------- writer */
const xlSafe=s=>String(s||'').replace(/[\\/?*:|"<>\[\]]/g,' ').replace(/\s+/g,' ').trim();
function xlNum(v){if(typeof v!=='string')return v;const s=v.trim();   // 1,234 · ฿1,234.50 · 12 → numbers; ids (0012 · 10+ digits · PO / channel numbers) stay text
 if(/^[-−]?\s?฿?\s?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)||/^[-−]?\s?฿\s?\d+(\.\d+)?$/.test(s)||/^[-−]?(0|[1-9]\d{0,8})(\.\d+)?$/.test(s)){const x=+s.replace(/[฿,\s]/g,'').replace('−','-');return isFinite(x)?x:v}return v}
/** sheets: [{name, headers, rows}] → <name>.xlsx (CSV of the first sheet when the Excel library is offline) · returns the row count */
function xlWrite(file,sheets){const base=xlSafe(String(file||'export').replace(/\.(csv|xlsx)$/i,''))||'export',total=sheets.reduce((s,x)=>s+x.rows.length,0);
 if(window.XLSX&&XLSX.utils){const wb=XLSX.utils.book_new(),used=new Set();
  sheets.forEach((sh,i)=>{const aoa=[sh.headers.map(String),...sh.rows.map(r=>r.map(v=>v==null?'':xlNum(v)))],ws=XLSX.utils.aoa_to_sheet(aoa);
   ws['!cols']=sh.headers.map((h,k)=>({wch:Math.min(48,Math.max(8,...aoa.slice(0,200).map(r=>String(r[k]==null?'':r[k]).length+2)))}));
   let nm=xlSafe(sh.name||('Sheet '+(i+1))).slice(0,31)||'Sheet '+(i+1);while(used.has(nm))nm=nm.slice(0,28)+' '+(i+1);used.add(nm);XLSX.utils.book_append_sheet(wb,ws,nm)});
  XLSX.writeFile(wb,base+'.xlsx');return total}
 const sh=sheets[0]||{headers:[],rows:[]},q=v=>'"'+String(v==null?'':v).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+[sh.headers,...sh.rows].map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=base+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);return total}
const xlStamp=()=>dateKey(Date.now()).replace(/-/g,'');
/* the CSV exports of the older pages write Excel now (same columns) */
if(typeof opsCSV==='function')opsCSV=function(name,headers,rows){return xlWrite(String(name||'export').replace(/\.csv$/i,''),[{name:String(name||'export').replace(/\.csv$/i,''),headers,rows}])};
if(typeof exportDetailedOrders==='function')exportDetailedOrders=function(){const os=filteredDetailedOrders();
 const rows=os.map(o=>{const p=partner(o.partner)||{},d=orderDoc(o)||{},cn=(db.returns||[]).filter(r=>r.orderId===o.id&&r.creditNo).map(r=>r.creditNo).join(', '),ext=String(o.externalId||'');
  return[o.id,/^SRC-|^MANUAL-/.test(ext)?'':ext,fmtDate(o.time),o.customer,t(o.channel),p.name||'',p.type||'',p.channel||'',p.sales||'',p.area||'',getOrderLines(o).map(l=>l.sku+' x '+l.qty).join(' / '),getOrderLines(o).reduce((s,l)=>s+(+l.qty||0),0),orderSum(o),
   t(o.status),o.payment==='cod'?'COD':t(o.pay),d.docType==='TS'?'':(d.soNo||d.so||''),d.invoice||'',d.tsNo||'',cn,t(o.ship),o.carrier||'',(o.shippop&&o.shippop.no)||o.tracking||'']});
 const H=[t('trOrderSys'),t('xlExtNo'),t('orderDate'),t('customer'),t('saleChannel'),t('partner'),t('tradeType'),t('channel'),t('sales'),t('area'),t('itemsInOrder'),t('orderQty'),t('orderTotal'),t('orderStatus'),t('paymentStatus'),'SO','IV','TS','CN',t('shipmentStatus'),t('carrier'),t('tracking')];
 const nRows=xlWrite('orders-'+xlStamp(),[{name:t('orders'),headers:H,rows}]);if(typeof toast==='function')toast(tp('xlDone',{n:n(nRows)}));return nRows};

/* ---------------------------------------------------------------- the button on every panel with a table */
const XL_SKIP_VIEWS=new Set(['overview','reports']);   // home: the 5 latest orders are a preview of คำสั่งซื้อ (which exports) · reports: its own Export Excel above
const XL_HAS=/excel|xlsx|csv|ส่งออก|ดาวน์โหลด/i;
function xlTableOk(tb){if(tb.closest('.invoice,.c5-skip,.drp,#modal,dialog,.drawer,.sup,.xl-skip,form')||tb.matches('.heat-tbl,.cr4-orders'))return false;   // คำสั่งซื้อ: its own Export Excel (exportDetailedOrders)
 const body=tb.tBodies[0];if(!body||!tb.tHead)return false;const rows=[...body.rows].filter(r=>!r.classList.contains('c5-sub'));
 const edit=body.querySelectorAll('input:not([type=checkbox]):not([type=radio]),select,textarea').length;if(edit&&edit>=Math.max(1,rows.length/2))return false;   // an editing grid, not a list
 return true}
function xlPanelOf(tb){return tb.closest('section.panel,.panel,section.card,.card,details,section')||tb.parentElement}
function xlHeads(tb){const r=tb.tHead.rows[tb.tHead.rows.length-1];const out=[];[...r.cells].forEach(c=>{const s=+c.colSpan||1;for(let i=0;i<s;i++)out.push(c)});return out}
const xlClean=s=>String(s||'').replace(/[↕↑↓▲▼▾⇅↗→›]/g,'').replace(/\s+/g,' ').trim();
const XL_SUB='small,.sq-sub,[class$="-sub"],.sqs-chips,.pill,.chip,.badge';   // grey sub-lines and status chips → the "· รายละเอียด" column
/** the text of a heading / header cell without its count chips, tips and sub-lines */
function xlLabel(el){if(!el)return'';const c=el.cloneNode(true);c.querySelectorAll('small,.pill,.badge,.count,.c5-tip,.c5-info,.c5-aboutbtn,[aria-hidden="true"],input,select').forEach(x=>x.remove());return xlClean(c.textContent)}
/** [main, sub] of one cell · ticks: a tick box reads ✓ / ✗ (a rights matrix) — a selection box is left out */
function xlCellParts(td,ticks){if(!td)return['',''];const c=td.cloneNode(true);
 c.querySelectorAll('input[type=checkbox],input[type=radio]').forEach(x=>{const on=td.querySelector(`[aria-label="${CSS.escape(x.getAttribute('aria-label')||'')}"]`);x.replaceWith(document.createTextNode(ticks&&!x.matches('[data-order-select],[data-ship-sel],[data-ship-all],#selectVisibleOrders')?((on||x).checked?' ✓ ':' ✗ '):''))});
 c.querySelectorAll('.c5-tip,.sr-only,script,style,svg,[aria-hidden="true"]').forEach(x=>x.remove());
 [...c.querySelectorAll('a,button')].forEach(x=>{if(!/[→↗]\s*$/.test(x.textContent||''))return;const rest=xlClean(c.textContent.replace(x.textContent,''));if(rest)x.remove()});   // an "open …  →" link beside the value goes · a value that is itself a link stays
 const src=[...td.querySelectorAll('input:not([type=checkbox]):not([type=radio]),select,textarea')];c.querySelectorAll('input:not([type=checkbox]):not([type=radio]),select,textarea').forEach((x,i)=>{const o=src[i];const v=o?(o.tagName==='SELECT'?(o.selectedOptions[0]||{}).textContent||'':o.value):'';x.replaceWith(document.createTextNode(' '+v+' '))});
 const subs=[...c.querySelectorAll(XL_SUB)].filter(x=>!x.parentElement.closest(XL_SUB));
 const sub=subs.map(x=>{x.querySelectorAll('button,.pill,.chip').forEach(b=>b.insertAdjacentText('afterend',' · '));return xlClean(x.textContent).replace(/^·\s*|\s*·$/g,'').replace(/·\s*·/g,'·')}).filter(Boolean).join(' · ');subs.forEach(x=>x.remove());
 c.querySelectorAll('br,div,p,li').forEach(x=>x.insertAdjacentText('beforebegin',' '));const main=xlClean(c.textContent);
 return main?[main,sub]:[sub,'']}
/** text that is not a button (an action column has only buttons) */
function xlPlainText(td){if(!td)return'';const c=td.cloneNode(true);c.querySelectorAll('button:not(.text-link):not(.order-id-link):not(.linkish),input,select,textarea,.c5-tip').forEach(x=>x.remove());return xlClean(c.textContent)}
const XL_ACTION_HEADS=()=>new Set(['การทำงาน','การดำเนินการ','Actions','Action',t('actions'),t('c5Actions')].filter(Boolean));
function xlTableData(tb){const heads=xlHeads(tb),acts=XL_ACTION_HEADS(),body=tb.tBodies[0];
 const rows=[...body.rows].filter(r=>!r.classList.contains('c5-sub')&&!r.hasAttribute('data-c5-out')&&!(r.cells.length===1&&heads.length>1));
 const names=heads.map(h=>xlLabel(h));
 const keep=heads.map((h,k)=>{const name=names[k],hasText=rows.some(r=>!!xlPlainText(r.cells[k]));
  if(!name||acts.has(name))return hasText||(!!name&&rows.some(r=>r.cells[k]&&r.cells[k].querySelector('input[type=checkbox]:not([data-order-select])')));   // a selection / action column goes · a named tick column stays
  return true});
 const cols=[];heads.forEach((h,k)=>{if(keep[k])cols.push(k)});
 const parts=rows.map(r=>cols.map(k=>xlCellParts(r.cells[k],!!names[k])));
 const withSub=cols.map((k,i)=>parts.some(p=>p[i]&&p[i][1]));
 const H=[];cols.forEach((k,i)=>{const nm=names[k]||'#'+(k+1);H.push(nm);if(withSub[i])H.push(nm+' · '+t('xlDetail'))});
 const R=parts.map(p=>{const o=[];p.forEach((c,i)=>{o.push(c[0]);if(withSub[i])o.push(c[1])});return o});
 return{headers:H,rows:R}}
function xlSheetName(tb,pan,i){let el=tb.closest('.tablewrap')||tb;for(let k=0;k<4&&el&&el!==pan;k++){let s=el.previousElementSibling;while(s){if(s.matches('h2,h3,h4'))return xlLabel(s);if(s.querySelector&&s.querySelector('table'))break;s=s.previousElementSibling}el=el.parentElement}
 const h=pan&&pan.querySelector('.panelhead h2,.panelhead h3,.card-head h3,.card-head h2,h2,h3');return h?xlLabel(h):((typeof t==='function'?t(view):view)+(i?' '+(i+1):''))}
let XL_SEQ=0;
function xlDecorate(root){if(!root||!session||XL_SKIP_VIEWS.has(view))return;const pans=new Map();
 [...root.querySelectorAll('table')].forEach(tb=>{if(!xlTableOk(tb))return;const pan=xlPanelOf(tb);if(!pan)return;(pans.get(pan)||pans.set(pan,[]).get(pan)).push(tb)});
 pans.forEach((tbs,pan)=>{if(pan.querySelector('[data-xl]'))return;
  if([...pan.querySelectorAll('button,a')].some(b=>!b.closest('table')&&XL_HAS.test(b.textContent||'')))return;   // it exports already
  if(!tbs.some(tb=>[...tb.tBodies[0].rows].some(r=>!r.classList.contains('c5-sub')&&!r.hasAttribute('data-c5-out')&&r.cells.length>1)))return;   // nothing to download
  const k='x'+(++XL_SEQ);pan.dataset.xlPan=k;
  const btn=`<button type="button" class="xl-btn" data-xl="${k}" title="${esc(t('xlTip'))}" aria-label="${esc(t('xlTip'))}">⤓ ${t('xlBtn')}</button>`;
  const head=[...pan.children].find(c=>c.matches('.panelhead,.card-head'));
  if(head){head.insertAdjacentHTML('beforeend',btn);head.classList.add('xl-has');return}
  const tools=[...pan.querySelectorAll('.sqs-tools,.jpo-bar,.toolbar,.ship-selbar')].find(x=>!x.closest('table'));
  if(tools){tools.insertAdjacentHTML('beforeend',btn);return}
  const first=tbs[0].closest('.tablewrap')||tbs[0];first.insertAdjacentHTML('beforebegin',`<div class="xl-bar">${btn}</div>`)})}
/* all rows: open "แสดงอีก" on the stock and queue pages for the moment of the download */
function xlOpenAll(){const saved={};
 if(typeof SQS!=='undefined'&&SQS.more){saved.sqs={...SQS.more};(typeof SQS_LENS!=='undefined'?SQS_LENS:[]).forEach(([k])=>{SQS.more[k]=true});SQS.more.expiry=true}
 if(typeof sqMore!=='undefined'&&sqMore){saved.sq={...sqMore};(typeof SQ_VIEWS!=='undefined'?SQ_VIEWS:[]).forEach(v=>{sqMore[v]=true})}
 return saved}
function xlRestore(saved){if(saved.sqs){Object.keys(SQS.more).forEach(k=>delete SQS.more[k]);Object.assign(SQS.more,saved.sqs)}if(saved.sq){Object.keys(sqMore).forEach(k=>delete sqMore[k]);Object.assign(sqMore,saved.sq)}}
function xlExport(key){const pan0=document.querySelector(`[data-xl-pan="${key}"]`);if(!pan0)return 0;
 const pans=[...document.querySelectorAll('[data-xl-pan]')],idx=pans.indexOf(pan0),scroll=window.scrollY;
 const hasMore=!!document.querySelector('.sq-more,[data-sqs-more],[data-sq-more]');let saved=null,pan=pan0;
 if(hasMore){saved=xlOpenAll();render();pan=[...document.querySelectorAll('[data-xl-pan]')][idx]||null}
 let nRows=0;try{if(!pan)return 0;const tbs=[...pan.querySelectorAll('table')].filter(xlTableOk);
  const sheets=tbs.map((tb,i)=>Object.assign({name:xlSheetName(tb,pan,i)},xlTableData(tb))).filter(s=>s.rows.length);
  if(!sheets.length){if(typeof toast==='function')toast(t('xlNone'));return 0}
  const title=xlClean(t(view))||view;nRows=xlWrite(title+(sheets.length===1&&sheets[0].name&&sheets[0].name!==title?' - '+sheets[0].name:'')+'-'+xlStamp(),sheets);
  if(typeof toast==='function')toast(tp('xlDone',{n:n(nRows)}))}
 finally{if(saved){xlRestore(saved);render();window.scrollTo(0,scroll)}}
 return nRows}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-xl]');if(!b)return;e.preventDefault();e.stopPropagation();xlExport(b.dataset.xl)},true);
/* after every table pass (page · Supply pages) */
const xlTablesBefore=c5Tables;c5Tables=function(root,scope){const r=xlTablesBefore.apply(this,arguments);if(!scope){try{xlDecorate(root)}catch(e){console.warn('xl',e)}}return r};
