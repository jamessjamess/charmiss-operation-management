/* ops-r28.js — v1.11.28 · CR "เมนู Phase 1 · อนุมัติที่เดียว" (23 Dec 2026) · the Prototype side
   · Pages of the Quota app (quota-live/) that belong with a page of the Prototype are its first tab (Phase 1); the older tabs carry their own Phase tag:
     สินค้า = [สินค้า] + รายละเอียดสินค้า · ทบทวนสถานะสินค้า    ลูกค้าและช่องทาง = [จับคู่ช่องทาง] + ลูกค้า · คู่ค้า · ร้านค้าออนไลน์
     บัญชีและสิทธิ์ = [สิทธิ์ Quota] + ผู้ใช้ · บทบาท · …        คิวตรวจ / อนุมัติ = [จัดสรร Quota · Sales Planning] + the OMS queues
   · The Prototype draws the head and the tab bar; the frame (ops-r24.js R24_F) sits on [data-r28-slot] below them. */
const R28={rq:null};   // the queue tab: 'alloc' · 'plan' = Quota app · '' = an OMS tab · null = not chosen yet
const r28SlotHTML='<div data-r28-slot></div>';
Object.assign(dict.th,{qProd:'สินค้า',qMap:'จับคู่ช่องทาง',hubCustomers:'ลูกค้าและช่องทาง',hubM_qProd:'สินค้า',hubM_qMap:'ลูกค้าและช่องทาง',hubT_qProd:'สินค้า',hubT_qMap:'จับคู่ช่องทาง',hubT_catalog:'รายละเอียดสินค้า',r5uT_quota:'สิทธิ์ Quota',r28Rq_alloc:'จัดสรร Quota',r28Rq_plan:'Sales Planning'});
Object.assign(dict.en,{qProd:'Products',qMap:'Channel mapping',hubCustomers:'Customers & channels',hubM_qProd:'Products',hubM_qMap:'Customers & channels',hubT_qProd:'Products',hubT_qMap:'Channel mapping',hubT_catalog:'Product details',r5uT_quota:'Quota permissions',r28Rq_alloc:'Quota allocation',r28Rq_plan:'Sales Planning'});
PT.th.qProd=PT.th.catalog;PT.en.qProd=PT.en.catalog;PT.th.qMap=PT.th.customers;PT.en.qMap=PT.en.customers;

/* ---------- สินค้า · ลูกค้าและช่องทาง: the Quota page is the first tab of the group ---------- */
[['qProd','catalog'],['qMap','customers']].forEach(([v,hub])=>{const d=HUB_DEF.find(x=>x[0]===hub);if(!d)return;d[0]=v;d[2].unshift(v);d[2].forEach(x=>{HUB_OF[x]=v})});
{const B=hubBadge;hubBadge=function(v){return v==='qProd'?R24.pages.prod||0:v==='qMap'?R24.pages.map||0:B.apply(this,arguments)}}
{const B=page;page=function(){return!R24.old&&(view==='qProd'||view==='qMap')&&workCanVisit(view)?r28SlotHTML:B.apply(this,arguments)}}

/* a page of the Quota app has no sub-title of its own (the one of the queue is about the OMS lists) */
{const B=bind;bind=function(){B.apply(this,arguments);if(r24Slot()&&view!=='access')document.querySelectorAll('.pagehead .heading .muted,.pagehead p.muted').forEach(x=>x.remove())}}

/* ---------- บัญชีและสิทธิ์ ---------- */
{const B=r5uTabs;r5uTabs=function(){const T=B.apply(this,arguments);return r28Can('role')?['quota',...T]:T}}
{const B=governanceAccessPage;governanceAccessPage=function(){let s=null;try{s=sessionStorage.getItem('cr5.accTab')}catch(e){}if(!r5uTab&&!s&&!r5uParam()&&r28Can('role'))r5uTab='quota';
 const T=document.createElement('template');T.innerHTML=B.apply(this,arguments);const c=T.content;if(r28Can('role'))c.querySelectorAll('[data-r5u-tab]').forEach(b=>{if(b.dataset.r5uTab!=='quota')b.insertAdjacentHTML('beforeend',phTag(3))});
 if(r5uTab==='quota'){const p=c.querySelector('[data-r5u-page]');if(p)p.innerHTML=r28SlotHTML;c.querySelectorAll(':scope>.banner').forEach(x=>x.remove())}return T.innerHTML}}

/* ---------- คิวตรวจ / อนุมัติ: the Quota queues are the first tabs · the OMS queues and their counts stay as they are ---------- */
const r28RqTabs=()=>r28Can('appr')?['alloc','plan']:[],r28RqOn=()=>view==='reviewQueue'&&!!R28.rq&&r28RqTabs().includes(R28.rq);
const r28RqN=k=>k==='alloc'?(R24.pages.appr||0)-(R24.pages.apprPlan||0):R24.pages.apprPlan||0;
function r28RqPick(){const T=r28RqTabs(),h=/^#reviewQueue\?tab=(quota|plan)$/.exec(location.hash);if(h&&R28.url!==h[1]){R28.url=h[1];R28.rq=h[1]==='plan'?'plan':'alloc'}
 if(cr7RqTab&&cr7RqTab!==R6I.tabSeen&&R28.seen!==cr7RqTab&&cr7RqTabs().includes(cr7RqTab)){R28.seen=cr7RqTab;R28.rq=''}   // a link of the Prototype chose an OMS tab
 const w=r6iParam();if(R28.rq==null)R28.rq=w&&w!=='?'?'':T[0]||'';if(R28.rq&&!T.includes(R28.rq))R28.rq=T[0]||''}
{const B=cr7RqPage;cr7RqPage=function(){if(!session||R24.old)return B.apply(this,arguments);r28RqPick();const T=r28RqTabs(),x=document.createElement('template');if(cr7RqTabs().length)x.innerHTML=B.apply(this,arguments);const c=x.content;
 let bar=c.querySelector('.r6i-tabs');const one=c.querySelector('.r6i-one');if(!bar){bar=document.createElement('div');bar.className='r4s-tabs r6i-tabs';bar.setAttribute('role','tablist');if(one){const k=cr7RqTab;bar.innerHTML=`<button type="button" role="tab" class="r4s-tab on" aria-selected="true" data-r6i-tab="${k}" data-n="${cr7RqRows(k).length}">${t('cr7Rq_'+k)} <b>${n(cr7RqRows(k).length)}</b></button>`;if(T.length)one.replaceWith(bar)}}
 bar.querySelectorAll('[data-r6i-tab]').forEach(b=>{b.insertAdjacentHTML('beforeend',phTag(2));if(R28.rq){b.classList.remove('on');b.setAttribute('aria-selected','false')}});
 bar.insertAdjacentHTML('afterbegin',T.map(k=>{const q=r28RqN(k);return`<button type="button" role="tab" class="r4s-tab${R28.rq===k?' on':''}" aria-selected="${R28.rq===k}" data-r28-rq="${k}" data-n="${q}">${esc(t('r28Rq_'+k))}${q?` <b class="r28-hot">${n(q)}</b>`:''}</button>`}).join(''));
 if(R28.rq)return`<div class="r4s r6i" data-r6i data-r28-rq-now="${R28.rq}"><div class="r4s-top r6i-top">${bar.outerHTML}</div>${r28SlotHTML}</div>`;return x.innerHTML}}
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-r28-rq],[data-r6i-tab]');   // window: before the handler in ops-r6i.js
 if(!b||!session||view!=='reviewQueue')return;if(b.dataset.r28Rq){e.preventDefault();R28.rq=b.dataset.r28Rq;return render()}R28.rq='';R28.seen=cr7RqTab},true);
{const B=bind;bind=function(){B.apply(this,arguments);if(session&&!R24.old&&view==='reviewQueue'&&R28.rq){R28.url=R28.rq==='plan'?'plan':'quota';const w='#reviewQueue?tab='+R28.url;if(location.hash!==w)try{history.replaceState(null,'',location.pathname+location.search+w)}catch(e){}}}}
/* the count on the menu = what this user has to do in every tab */
{const B=supNavGroups;supNavGroups=function(){const h=B.apply(this,arguments);if(!session||R24.old)return h;const T=document.createElement('template');T.innerHTML=h;const q=T.content.querySelector('nav button[data-view="allocation"]'),s=T.content.querySelector('nav button[data-view="salesPlan"]');if(q&&s)q.after(s);const b=T.content.querySelector('button[data-view="reviewQueue"]'),add=r28Can('appr')?R24.pages.appr||0:0;
 if(b&&add){const g=b.querySelector('.sq-badge');if(g){const v=+(g.dataset.sqBadge||0)+add;g.dataset.sqBadge=v;g.textContent=n(v);g.classList.add('hot')}else{const tag=b.querySelector('.ph2-tag');b.insertAdjacentHTML('beforeend',r28Count(add));if(tag){b.classList.add('ph2-2l');b.append(tag)}}}
 T.content.querySelectorAll('nav button[data-view]').forEach(x=>{const g=x.querySelector('.ph2-tag');if(g&&!x.classList.contains('ph2-2l')&&r28Long(x.dataset.view)){x.classList.add('ph2-2l');x.append(g)}});return T.innerHTML}}
/** a name too long to share its line with the Phase tag → the tag goes under it */
const r28Long=v=>v==='allocation'||v==='reviewQueue'||String(hubMenuOf(v)||t(v)).replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g,'').length>11;
document.head.insertAdjacentHTML('beforeend','<style>.r6i-tabs .r28-hot{background:#b42335!important;color:#fff!important}.r6i-tabs .ph2-tag,.r5u-tabs .ph2-tag{float:none;display:inline-block;vertical-align:1px;margin:0 0 0 6px}</style>');
