/* ops-r28.js — v1.11.28 · CR "เมนู Phase 1 · อนุมัติที่เดียว" (23 Dec 2026) · the Prototype side
   · Pages of the Quota app (quota-live/) that belong with a page of the Prototype are its first tab (Phase 1); the older tabs carry their own Phase tag:
     สินค้า = one page without tabs (v1.11.31)                 ลูกค้าและช่องทาง = one page, its own 2 tabs (v1.11.32)
     บัญชีผู้ใช้และสิทธิ์ = its own 3 tabs + สิทธิ์ของ OMS (v1.11.33)   คิวตรวจ / อนุมัติ = the OMS queues only, Phase 2 (v1.11.36);
     [จัดสรร Quota · Sales Planning] come back as its first tabs when the Quota app reports the right 'appr' (cfg.queue)
   · The Prototype draws the head and the tab bar; the frame (ops-r24.js R24_F) sits on [data-r28-slot] below them. */
const R28={rq:null};   // only with cfg.queue · the queue tab: 'alloc' · 'plan' = Quota app · '' = an OMS tab · null = not chosen yet
const r28SlotHTML='<div data-r28-slot></div>';
Object.assign(dict.th,{qProd:'สินค้า',qMap:'ลูกค้าและช่องทาง',r33_user:'ผู้ใช้',r33_role:'Role และสิทธิ์',r33_log:'ประวัติการใช้งาน',r33_oms:'สิทธิ์ของ OMS',r28Rq_alloc:'จัดสรร Quota',r28Rq_plan:'Sales Planning'});
Object.assign(dict.en,{qProd:'Products',qMap:'Customers & channels',r33_user:'Users',r33_role:'Roles and rights',r33_log:'History',r33_oms:'OMS rights',r28Rq_alloc:'Quota allocation',r28Rq_plan:'Sales Planning'});
PT.th.qProd=PT.th.catalog;PT.en.qProd=PT.en.catalog;PT.th.qMap=PT.th.customers;PT.en.qMap=PT.en.customers;

/* ---------- pages of the Prototype that a Quota page took over: รายการสินค้า (v1.11.31) · ลูกค้า · คู่ค้าและช่องทางขาย (v1.11.32) → no tab, no menu entry;
   the one page left of the old customer group, ร้านค้าออนไลน์, stands alone in the order group ---------- */
{const B=hubCan;hubCan=function(v){return['catalog','customers','partners'].includes(v)&&!R24.old?false:B.apply(this,arguments)}}
/* the settings of an online store were a tab of คู่ค้าและช่องทางขาย: they open on the store page itself (window: before the handler in cr06-pages.js) */
window.addEventListener('click',e=>{const b=!R24.old&&session&&view==='ecommerce'&&e.target.closest&&e.target.closest('#page [data-ecom-settings]');if(!b)return;e.preventDefault();e.stopPropagation();ecomSettings(b.dataset.ecomSettings)},true);
dict.th.cr6SettingsAt='ตั้งค่าร้าน / SKU';dict.en.cr6SettingsAt='Store / SKU settings';

/* a page of the Quota app has no sub-title of its own (the one of the queue is about the OMS lists) */
{const B=bind;bind=function(){B.apply(this,arguments);if(r24Slot())document.querySelectorAll('.pagehead .heading .muted,.pagehead p.muted').forEach(x=>x.remove())}}

/* ---------- บัญชีและสิทธิ์ ---------- */
/* v1.11.33 · the page = the frame ('quota': ผู้ใช้ · Role และสิทธิ์ · ประวัติการใช้งาน) · สิทธิ์ของ OMS = the 4 older tabs + the current user, content untouched.
   โครงสร้างทีม (r5uTeamHTML) is old data and out of the page; its code stays. */
{const B=r5uTabs;r5uTabs=function(){const T=B.apply(this,arguments);return r28Can('role')?['quota',...T.filter(k=>k!=='users')]:T}}
{const B=governanceAccessPage;governanceAccessPage=function(){const h=B.apply(this,arguments);if(!r28Can('role')||r5uTab==='quota')return h;const T=document.createElement('template');T.innerHTML=h;const c=T.content,q=c.querySelector('[data-r5u-tab="quota"]'),bar=q&&q.parentElement;if(!bar)return h;q.remove();
 bar.insertAdjacentHTML('beforebegin',`<div class="orderTabs c5-acctabs r5u-tabs" role="tablist" data-r33-tabs>${['user','role','log'].map(k=>`<button type="button" role="tab" data-r33-go="${k}" aria-selected="false">${t('r33_'+k)}</button>`).join('')}<button type="button" role="tab" class="selected" aria-selected="true">${t('r33_oms')}${phTag(2)}</button></div>${r5uMeHTML()}`);return T.innerHTML}}
document.addEventListener('click',e=>{const b=session&&view==='access'&&e.target.closest&&e.target.closest('[data-r33-go]');if(b){e.preventDefault();r28Go('role',{tab:b.dataset.r33Go})}});

/* ---------- คิวตรวจ / อนุมัติ = Phase 2 since v1.11.36: the 6 OMS queues only · the two Quota tabs come back when the Quota app reports the right 'appr' (cfg.queue) ---------- */
const r28RqTabs=()=>r28Can('appr')?['alloc','plan']:[],r28RqOn=()=>view==='reviewQueue'&&!!R28.rq&&r28RqTabs().includes(R28.rq);
const r28RqN=k=>k==='alloc'?(R24.pages.appr||0)-(R24.pages.apprPlan||0):R24.pages.apprPlan||0;
function r28RqPick(){const T=r28RqTabs(),h=/^#reviewQueue\?tab=(quota|plan)$/.exec(location.hash);if(h&&R28.url!==h[1]){R28.url=h[1];R28.rq=h[1]==='plan'?'plan':'alloc'}
 if(cr7RqTab&&cr7RqTab!==R6I.tabSeen&&R28.seen!==cr7RqTab&&cr7RqTabs().includes(cr7RqTab)){R28.seen=cr7RqTab;R28.rq=''}   // a link of the Prototype chose an OMS tab
 const w=r6iParam();if(R28.rq==null)R28.rq=w&&w!=='?'?'':T[0]||'';if(R28.rq&&!T.includes(R28.rq))R28.rq=T[0]||''}
{const B=cr7RqPage;cr7RqPage=function(){if(!session||R24.old)return B.apply(this,arguments);r28RqPick();const T=r28RqTabs(),x=document.createElement('template');if(cr7RqTabs().length)x.innerHTML=B.apply(this,arguments);const c=x.content;
 let bar=c.querySelector('.r6i-tabs');const one=c.querySelector('.r6i-one');if(!bar){bar=document.createElement('div');bar.className='r4s-tabs r6i-tabs';bar.setAttribute('role','tablist');if(one){const k=cr7RqTab;bar.innerHTML=`<button type="button" role="tab" class="r4s-tab on" aria-selected="true" data-r6i-tab="${k}" data-n="${cr7RqRows(k).length}">${t('cr7Rq_'+k)} <b>${n(cr7RqRows(k).length)}</b></button>`;if(T.length)one.replaceWith(bar)}}
 bar.querySelectorAll('[data-r6i-tab]').forEach(b=>{if(R28.rq){b.classList.remove('on');b.setAttribute('aria-selected','false')}});
 bar.insertAdjacentHTML('afterbegin',T.map(k=>{const q=r28RqN(k);return`<button type="button" role="tab" class="r4s-tab${R28.rq===k?' on':''}" aria-selected="${R28.rq===k}" data-r28-rq="${k}" data-n="${q}">${esc(t('r28Rq_'+k))}${q?` <b class="r28-hot">${n(q)}</b>`:''}</button>`}).join(''));
 if(R28.rq)return`<div class="r4s r6i" data-r6i data-r28-rq-now="${R28.rq}"><div class="r4s-top r6i-top">${bar.outerHTML}</div>${r28SlotHTML}</div>`;return x.innerHTML}}
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-r28-rq],[data-r6i-tab]');   // window: before the handler in ops-r6i.js
 if(!b||!session||view!=='reviewQueue')return;if(b.dataset.r28Rq){e.preventDefault();R28.rq=b.dataset.r28Rq;return render()}R28.rq='';R28.seen=cr7RqTab},true);
{const B=bind;bind=function(){B.apply(this,arguments);if(session&&!R24.old&&view==='reviewQueue'&&R28.rq){R28.url=R28.rq==='plan'?'plan':'quota';const w='#reviewQueue?tab='+R28.url;if(location.hash!==w)try{history.replaceState(null,'',location.pathname+location.search+w)}catch(e){}}}}
/* the count on the menu = what this user has to do in every tab */
{const B=supNavGroups;supNavGroups=function(){const h=B.apply(this,arguments);if(!session||R24.old)return h;const T=document.createElement('template');T.innerHTML=h;const q=T.content.querySelector('nav button[data-view="allocation"]'),s=T.content.querySelector('nav button[data-view="salesPlan"]');if(q&&s)q.after(s);if(q){const g=q.querySelector('.sq-badge'),x=q.querySelector('.ph2-tag');if(g)g.remove();if(R24.pages.quota){q.insertAdjacentHTML('beforeend',r28Count(R24.pages.quota));if(x)q.append(x)}}const b=T.content.querySelector('button[data-view="reviewQueue"]'),add=r28Can('appr')?R24.pages.appr||0:0;
 if(b&&add){const g=b.querySelector('.sq-badge');if(g){const v=+(g.dataset.sqBadge||0)+add;g.dataset.sqBadge=v;g.textContent=n(v);g.classList.add('hot')}else{const tag=b.querySelector('.ph2-tag');b.insertAdjacentHTML('beforeend',r28Count(add));if(tag){b.classList.add('ph2-2l');b.append(tag)}}}
 T.content.querySelectorAll('nav button[data-view]').forEach(x=>{const g=x.querySelector('.ph2-tag');if(g&&!x.classList.contains('ph2-2l')&&r28Long(x.dataset.view)){x.classList.add('ph2-2l');x.append(g)}});return T.innerHTML}}
/** a name too long to share its line with the Phase tag → the tag goes under it */
const r28Long=v=>v==='allocation'||v==='reviewQueue'||String(hubMenuOf(v)||t(v)).replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g,'').length>11;
document.head.insertAdjacentHTML('beforeend','<style>.r6i-tabs .r28-hot{background:#b42335!important;color:#fff!important}.r6i-tabs .ph2-tag,.r5u-tabs .ph2-tag{float:none;display:inline-block;vertical-align:1px;margin:0 0 0 6px}</style>');
/* the old links of the queue: #reviewQueue?tab=quota · ?tab=plan (with &set=) → the page where the work is now */
{const B=render;render=function(){const h=session&&!R24.old&&!r28Can('appr')&&/^#reviewQueue\?tab=(quota|plan)(?:&set=([\w-]{1,40}))?$/.exec(location.hash);if(!h)return B.apply(this,arguments);const p=h[1]==='plan';view=p?'salesPlan':'allocation';R24.tab=p?h[2]?'':'pls':'al';R24.set=h[2]||'';
 try{history.replaceState(null,'',location.pathname+location.search+'#'+view)}catch(e){}try{return B.apply(this,arguments)}finally{R24.tab='';R24.set=''}}}
