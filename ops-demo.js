/* ops-demo.js — v1.9.9 · examples in คิวตรวจ / อนุมัติ and คืนสินค้าและ CN · counts on the menu (asked 4 Dec 2026)
   · "＋ ออเดอร์ตัวอย่างทุก Stage" (ops-samples.js) now also makes returns on delivered sample orders — one return request waiting for the
     warehouse, one inspected and waiting for its CN — made with the real flows (v1.9.10: the consignment SO in review is part of ops-samples.js);
   · v1.9.10: every account (1.9.9: Root Admin only) gets the samples by itself when it signs in on a data set that never had them
     (once per data set · db.dmoAutoDone) — not in the test runs (UAT_HEADLESS / SupUAT), whose anchors stay as they are;
   · the menu shows how much work waits: คิวตรวจ / อนุมัติ (orders in every review tab you can work) · คืนสินค้าและ CN (returns not closed);
     the return page tabs (คำขอคืน · CN · Pipeline) show their counts too. */
Object.assign(dict.th,{dmoReason1:'สินค้าเสียหายจากการขนส่ง (ตัวอย่าง)',dmoReason2:'ลูกค้าส่งคืน สินค้าไม่ตรงสี (ตัวอย่าง)',dmoAuto:'เพิ่มออเดอร์ตัวอย่างทุก Stage + คิวตรวจ + คืนสินค้า ให้แล้ว ({n} รายการ) — ใช้สาธิตเท่านั้น'});
Object.assign(dict.en,{dmoReason1:'Damaged in transit (example)',dmoReason2:'Customer return, wrong shade (example)',dmoAuto:'Sample orders in every stage + review queue + returns added ({n}) — demo only'});
function dmoAs(role,fn){const keep=session;session={role,userId:role==='admin'?'admin':'role-'+role,started:Date.now()};try{return fn()}finally{session=keep}}
/** the extra samples · returns {n} */
function dmoExtras(){let n=0;
 // returns on delivered sample orders: one requested · one inspected (CN to issue)
 try{const done=smpOrders().filter(o=>o.ship==='delivered'&&(orderDoc(o)||{}).invoice&&!(db.returns||[]).some(r=>r.orderId===o.id)).slice(0,2);
  done.forEach((o,i)=>{const l=getOrderLines(o)[0];if(!l)return;const q=Math.max(1,Math.min(2,l.qty));
   const r=dmoAs('admin',()=>opsReturnRequest(o,[{sku:l.sku,qty:q}],t(i?'dmoReason2':'dmoReason1')));if(!r||!r.ok)return;r.return.sample=true;n++;
   if(i===1)dmoAs('warehouse',()=>opsInspectReturn(r.return.id,[{sku:l.sku,good:q,damaged:0}]))})}catch(e){console.warn('dmo returns',e)}
 if(n)persist();return n}
const dmoBuildBefore=smpBuild;smpBuild=function(){const r=dmoBuildBefore.apply(this,arguments);if(r&&r.ok){const x=dmoExtras();r.n+=x}return r};
/* every account: the samples come by themselves at sign-in (the sign-in button · not a resumed session) */
let dmoAutoBusy=false;
function dmoAuto(){if(dmoAutoBusy||!session||!db||window.UAT_HEADLESS||window.SupUAT||smpOrders().length||db.dmoAutoDone)return;dmoAutoBusy=true;
 Promise.resolve(window.Supply&&Supply.ensureData?Supply.ensureData():null).then(()=>{if(!session||smpOrders().length||db.dmoAutoDone)return;const r=smpBuild();db.dmoAutoDone=true;persist();if(r&&r.ok){render();if(typeof toast==='function')toast(tp('dmoAuto',{n:r.n}))}}).catch(()=>{}).finally(()=>{dmoAutoBusy=false})}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#login'))setTimeout(()=>{try{dmoAuto()}catch(x){}},0)});
/* counts: menu + return tabs */
function dmoReviewCount(){try{return cr7RqTabs().reduce((s,k)=>s+cr7RqRows(k).length,0)}catch(e){return 0}}
const DMO_RET_OPEN=r=>!r.creditNo&&!['credited','rejected','refused','closed','cancelled','completed'].includes(r.status);
function dmoReturnRows(){try{return(db.returns||[]).filter(r=>{const o=db.orders.find(x=>x.id===r.orderId);return DMO_RET_OPEN(r)&&(!o||canAccessOrder(o))})}catch(e){return[]}}
const dmoNav=supNavGroups;supNavGroups=function(){const h=dmoNav();if(!session)return h;const tpl=document.createElement('template');tpl.innerHTML=h;
 [['reviewQueue',dmoReviewCount()],['returns',dmoReturnRows().length]].forEach(([v,c])=>{const b=tpl.content.querySelector(`button[data-view="${v}"]`);if(!b||!c||b.querySelector('.sq-badge'))return;b.insertAdjacentHTML('beforeend',`<b class="sq-badge" data-sq-badge="${c}">${n(c)}</b>`)});
 return tpl.innerHTML};
if(typeof cr7RtTabs==='function'){const dmoRt=cr7RtTabs;cr7RtTabs=function(){const h=dmoRt();const cnt={rma:dmoReturnRows().length};   // returns still open (waiting for the warehouse or for their CN) · the CN tab is a ledger
 return h.replace(/(<button[^>]*data-cr7-rt-tab="(rma|cn)"[^>]*>)([^<]*)(<\/button>)/g,(m,a,k,txt,z)=>cnt[k]?`${a}${txt} <b>${n(cnt[k])}</b>${z}`:m)}}
