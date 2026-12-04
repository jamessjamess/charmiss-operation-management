/* ops-trno.js — v1.9.7 · numbers in the TRCLOUD format + "เลขที่เอกสาร" on the orders list (asked 4 Dec 2026)
   TRCLOUD numbers each document as prefix + YYMM + a 5-digit running number that starts again every month, per prefix:
   ใบสั่งขาย SO261200029 · ใบกำกับภาษี IV261200035 (Ref SO…) · ใบเบิกสินค้าตัวอย่าง TS261200025 · ใบลดหนี้ CN… .
   The system order number uses the same pattern with OR (OR261200007). The channel's own number — the customer's PO for Modern Trade,
   the Shopee / Lazada / TikTok order number — stays on the order (externalId) and shows under the system number.
   · trNo(prefix, time) gives the next number; trNoFor(key, prefix) gives one number per key (same key = same number, for repeat syncs);
   · trMigrate() renames numbers saved in the old formats (OR-261113-001 · SO-261204-0001 · INV-… · CN-…) once, everywhere in the data,
     and gives the demo orders channel-style numbers in place of the "SRC-…" placeholders;
   · the orders list gets a "เลขที่เอกสาร" column (the latest SO / IV / TS + Ref) next to "เลข Order (ระบบ)". */
Object.assign(dict.th,{trOrderSys:'เลข Order (ระบบ)',trDocNo:'เลขที่เอกสาร',trRef:'Ref',trWait:'รอ {d}',trNoDoc:'ไม่ต้องออก',trPO:'PO'});
Object.assign(dict.en,{trOrderSys:'Order no. (system)',trDocNo:'Document no.',trRef:'Ref',trWait:'{d} pending',trNoDoc:'Not needed',trPO:'PO'});
const TR_RE=/^(OR|SO|ST|IV|TS|CN)\d{9}$/;
function trYYMM(time){const k=dateKey(time||Date.now());return k.slice(2,4)+k.slice(5,7)}
/** every number of the new format in the data (to start a month's counter after the highest one) */
function trAllNos(){const out=[],add=v=>{if(typeof v==='string'&&TR_RE.test(v))out.push(v)};
 (db.orders||[]).forEach(o=>add(o.id));(db.documents||[]).forEach(d=>{add(d.so);add(d.soNo);add(d.invoice);add(d.tsNo)});
 (db.returns||[]).forEach(r=>add(r.creditNo));(db.cr7Queue||[]).forEach(j=>add(j.result&&j.result.no));Object.values(db.trKeyed||{}).forEach(add);return out}
function trNo(prefix,time){const key=String(prefix||'DOC')+trYYMM(time);db.trSeq||={};
 if(db.trSeq[key]==null){let m=0;trAllNos().forEach(x=>{if(x.startsWith(key))m=Math.max(m,+x.slice(-5))});db.trSeq[key]=m}
 db.trSeq[key]++;return key+String(db.trSeq[key]).padStart(5,'0')}
function trNoFor(key,prefix,time){db.trKeyed||={};return db.trKeyed[key]||(db.trKeyed[key]=trNo(prefix,time))}
/* the ERP mock answers in the TRCLOUD format (same queue key = same job = same number) */
const trMockBefore=cr7Trcloud;cr7Trcloud=function(cmd,payload,tryNo){const r=trMockBefore(cmd,payload,tryNo);if(r&&r.ok&&r.no)r.no=trNo(CR7_PREFIX[cmd]||'DOC');return r};

/* ---------------------------------------------------------------- one-time rename of the old formats */
const TR_OLD=[['OR',/^(OR-\d{6}-N?\d{3}|OR-\d{9,13}|OR-DEMO-QUOTA|EC-[A-Z]+-[A-Z0-9-]+)$/],['SO',/^(SO-\d{6}-\d{4}|SO-\d{9,13}|SO-EXT-.+)$/],
 ['IV',/^(IV-\d{6}-\d{4}|INV-\d{6}-\d{4}|INV-\d{9,13}|IV-EXT-.+)$/],['TS',/^TS-\d{6}-\d{4}$/],['CN',/^(CN-\d{6}-\d{4}|CN-EXT-RMA-.+|CN-\d{13}-[a-z0-9]{5})$/]];
const trOldPrefix=v=>{if(typeof v!=='string'||v.length>60)return'';const m=TR_OLD.find(([,re])=>re.test(v));return m?m[0]:''};
/* where an old number sits (field name → prefix it must have) — a match elsewhere is left alone */
const TR_FIELDS={id:'OR',orderId:'OR',so:'SO',soNo:'SO',invoice:'IV',tsNo:'TS',creditNo:'CN',no:'*'};
function trHash(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h}
function trDigits(seed,len){let s='',h=trHash(seed);while(s.length<len){h=Math.imul(h^(h>>>13),1103515245)>>>0;s+=String(h%10)}return s}
/** a channel-style number for a demo order that only had the "SRC-…" placeholder */
function trChannelNo(o){const k=o.kind||(typeof cr7Kind==='function'?cr7Kind(o):''),ch=o.channel||'',seed=o.id+'|'+ch;
 if(/^mt/.test(k))return'45'+trDigits(seed,8);
 if(ch==='originShopee'){const A='ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';let s='',h=trHash(seed);for(let i=0;i<8;i++){h=Math.imul(h^(h>>>11),1664525)+1013904223>>>0;s+=A[h%A.length]}return dateKey(o.time||Date.now()).replaceAll('-','').slice(2)+s}
 if(ch==='originLazada')return'8'+trDigits(seed,14);
 if(ch==='originTiktok')return'57'+trDigits(seed,16);
 return''}
function trMigrate(){if(!db||!Array.isArray(db.orders))return 0;
 const found=new Map();   // old → {p, time}
 const walk=(x,depth,holder)=>{if(!x||depth>7)return;if(Array.isArray(x)){x.forEach(v=>walk(v,depth+1,holder));return}if(typeof x!=='object')return;
  const time=+(x.time||x.invoiceTime||x.creditTime||x.at||x.createdAt||(holder&&holder.time)||0)||Date.now();
  Object.keys(x).forEach(k=>{const v=x[k];if(typeof v==='string'&&TR_FIELDS[k]){const p=trOldPrefix(v);if(p&&(TR_FIELDS[k]==='*'||TR_FIELDS[k]===p)&&!found.has(v))found.set(v,{p,time})}else if(v&&typeof v==='object')walk(v,depth+1,x)})};
 db.orders.forEach(o=>{if(o.id==='OR-DEMO-QUOTA')o.demoQuota=true});
 ['orders','documents','returns','cr7Queue','soRequests','handoverManifests','workCases','stockIssues'].forEach(k=>walk(db[k],0,null));
 db.orders.forEach(o=>{if(/^SRC-/.test(o.externalId||'')&&trOldPrefix(o.id)){const no=trChannelNo(o);if(no)o.externalId=no}});
 if(!found.size)return 0;
 const map=[...found.entries()].sort((a,b)=>a[1].time-b[1].time||(a[0]<b[0]?-1:1)).map(([old,{p,time}])=>[old,trNo(p,time)]);
 let s=JSON.stringify(db);map.slice().sort((a,b)=>b[0].length-a[0].length).forEach(([a,b])=>{s=s.split(a).join(b)});
 const nd=JSON.parse(s);Object.keys(db).forEach(k=>{if(!(k in nd))delete db[k]});Object.assign(db,nd);
 db.trMigrated=(db.trMigrated||0)+map.length;try{persist()}catch(e){}return map.length}
const trNeeds=()=>!!(db&&Array.isArray(db.orders)&&(db.orders.some(o=>trOldPrefix(o.id))||(db.documents||[]).some(d=>trOldPrefix(d.so)||trOldPrefix(d.invoice))||(db.returns||[]).some(r=>trOldPrefix(r.creditNo))));
try{if(trNeeds())trMigrate()}catch(e){console.warn('trMigrate',e)}
if(typeof initCommerce==='function'){const trInitBefore=initCommerce;initCommerce=function(){const r=trInitBefore.apply(this,arguments);try{if(trNeeds())trMigrate()}catch(e){}return r}}
const trRenderBefore=render;render=function(){try{if(trNeeds())trMigrate()}catch(e){}return trRenderBefore.apply(this,arguments)};

/* ---------------------------------------------------------------- orders list: เลข Order (ระบบ) · เลขที่เอกสาร */
/** the order's documents: the latest one first (IV → TS → SO), then the ones it refers to */
function trDocsOf(o){let ds;try{ds=cr7DocSet(o)}catch(e){ds=null}const d=orderDoc(o)||{};
 const has={SO:(ds&&(ds.items.find(x=>x.type==='SO')||{}).no)||(d.docType==='TS'?'':(d.soNo||d.so||'')),IV:d.invoice||'',TS:d.tsNo||'',CN:(db.returns||[]).filter(r=>r.orderId===o.id&&r.creditNo).map(r=>r.creditNo).join(', ')};
 const main=['IV','TS','SO'].find(k=>has[k])||'',refs=['SO','IV','TS'].filter(k=>k!==main&&has[k]&&!(main==='IV'&&k==='TS')).map(k=>has[k]).concat(has.CN?[has.CN]:[]);
 const need=ds?ds.need.filter(k=>['SO','IV','TS'].includes(k)&&!has[k]):[];return{main:main?has[main]:'',refs,need,none:!!ds&&!ds.need.some(k=>['SO','IV','TS'].includes(k))}}
function trDocCell(o){const x=trDocsOf(o);
 if(x.main)return`<td class="tr-doc"><b>${esc(x.main)}</b>${x.refs.length?`<small>${t('trRef')} ${esc(x.refs.join(' · '))}</small>`:x.need.length?`<small>${esc(tp('trWait',{d:x.need.join(' / ')}))}</small>`:''}</td>`;
 return`<td class="tr-doc"><span class="muted">—</span><small>${x.none?t('trNoDoc'):x.need.length?esc(tp('trWait',{d:x.need.join(' / ')})):''}</small></td>`}
function trExtLine(o){const e=String(o.externalId||'');if(!e||/^SRC-|^MANUAL-/.test(e))return'';const k=o.kind||(typeof cr7Kind==='function'?cr7Kind(o):'');
 return(/^mt/.test(k)?t('trPO')+' ':(t(o.channel)||'')+' · ')+e}
const trTableBefore=orderTableV3;
orderTableV3=function(os,compact){const h=trTableBefore(os,compact);if(compact||!/cr4-orders/.test(h))return h;
 const tpl=document.createElement('template');tpl.innerHTML=h;const tb=tpl.content.querySelector('table.cr4-orders');if(!tb)return h;
 const hr=tb.tHead&&tb.tHead.rows[0];if(hr&&hr.cells[1]){const c=hr.cells[1],b=c.querySelector('button')||c;const tn=[...b.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(tn)tn.textContent=t('trOrderSys');else b.insertAdjacentText('afterbegin',t('trOrderSys'));
  const th=document.createElement('th');th.className='tr-doch';th.textContent=t('trDocNo');c.after(th)}
 const byId=new Map(os.map(o=>[o.id,o]));
 [...(tb.tBodies[0]||{rows:[]}).rows].forEach(tr=>{const ck=tr.querySelector('[data-order-select]'),o=ck&&byId.get(ck.dataset.orderSelect);if(!o||!tr.cells[1])return;
  const sm=tr.cells[1].querySelector('small');if(sm)sm.textContent=trExtLine(o);
  tr.cells[1].insertAdjacentHTML('afterend',trDocCell(o))});
 return tpl.innerHTML};
