/* ops-r24.js — v1.11.24 · CR "Quota เหลือหน้าเดียว" part A · v1.11.25 the menu stays (23 Dec 2026)
   · เมนู การจัดการ Quota and every link to the old Quota page show quota-live/index.html[?sku=…] beside the menu. The page sits in an <iframe>
     outside #app: the two programs share no code, and a redraw of the Prototype never resets what is being typed there.
   · The page name comes from quota-live/name.js (QL_NAME) — the one place to change it.
   · The old Quota page (view 'allocation') is out of the menu and the links. Its code stays: Submit, ขอยืม Stock and the approval queue use
     the old quota data. One thing is still read there: the list of borrow requests, opened from the request number on an order (R24.req).
   · v1.11.27 · the second menu entry ข้อมูล Quota (view 'quotaData', group จัดการข้อมูล) = the same page with ?page=data in its own <iframe>, so a set
     being made in the Quota page stays as it is. Over file:// the frames cannot read each other: everything goes through postMessage {ql:…}.
   · v1.11.28 · one <iframe> per page (R24_F). Sales Planning = its own menu entry; สินค้า · จับคู่ช่องทาง · สิทธิ์ Quota · the approval queue sit under the
     page head and tabs of the Prototype (?bare=1), see ops-r28.js. The page tells which pages the user picked there may open ({ql:'me',pages}) → menu + counts.
   · R24.old = true brings the old page back (tools/uat-run.js sets it, so the older suites still run). */
const R24={old:false,req:false,sku:'',src:'',fresh:false,URL:'quota-live/index.html?v='+APP_VERSION.number,tab:'',set:'',
 pages:(()=>{try{return JSON.parse(localStorage.getItem('r28.pages'))||null}catch(e){return null}})()||{plan:0,data:0,prod:0,map:0}};   // pages = {page: count} the user picked in the Quota page may open (first start = Admin Officer)
/* slot → its frame · bare = under the head and tabs of the Prototype */
const R24_F={allocation:{id:'r24f',page:''},salesPlan:{id:'r28plan',page:'plan'},quotaData:{id:'r27f',page:'data'},qProd:{id:'r28prod',page:'prod',bare:1},qMap:{id:'r28map',page:'map',bare:1},access:{id:'r28role',page:'role',bare:1},reviewQueue:{id:'r28appr',page:'appr',bare:1}};
dict.th.allocation=PT.th.allocation=window.QL_NAME||'การจัดการ Quota';
dict.th.quotaData=PT.th.quotaData=window.QL_NAME_DATA||'ข้อมูล Quota';dict.en.quotaData=PT.en.quotaData='Quota Data';dict.th.salesPlan=dict.en.salesPlan=PT.th.salesPlan=PT.en.salesPlan='Sales Planning';
Object.assign(dict.th,{r24Req:'คำขอยืม Stock',r24Note:'ตัวเลขชุดเดิมของ Prototype · แก้ Quota ที่หน้า '+dict.th.allocation});
Object.assign(dict.en,{r24Req:'Stock borrow requests',r24Note:'Old Prototype figures · change quota on the '+PT.en.allocation+' page'});

/* ---------- every way in → the new page ---------- */
/** the frame of the page on screen · null = a page of the Prototype */
function r24Slot(){if(!session||R24.old)return null;if(view==='allocation')return!R24.req&&workCanVisit('allocation')?R24_F.allocation:null;if(['salesPlan','quotaData','qProd','qMap'].includes(view))return workCanVisit(view)?R24_F[view]:null;
 if(view==='access')return r5uTab==='quota'&&r28Can('role')?R24_F.access:null;if(view==='reviewQueue')return r28RqOn()?R24_F.reviewQueue:null;return null}
const r24On=()=>{const s=r24Slot();return!!s&&!s.bare};
/* who sees which page: the role in the Prototype AND the user picked in the Quota page (R24.pages) */
const R27_ROLES=['root','admin','director','planner','finance','warehouse'],R28_ROLES={data:R27_ROLES,prod:R27_ROLES,map:R27_ROLES,role:['root','admin'],appr:['root','admin','director','ceo']};
const r28Can=p=>!!session&&workIdentityValid()&&!R24.old&&p in R24.pages&&(p==='plan'?workCanVisit('allocation'):R28_ROLES[p].includes(session.role));
const R28_VIEW={salesPlan:'plan',quotaData:'data',qProd:'prod',qMap:'map'};
{const B=workCanVisit;workCanVisit=function(v){return R28_VIEW[v]?r28Can(R28_VIEW[v]):B.apply(this,arguments)||(v==='reviewQueue'&&r28Can('appr'))||(v==='access'&&r28Can('role'))}}
{const put=(id,l)=>{const g=CR4_NAV.find(x=>x[0]===id);if(g)g[2]=l.concat(g[2].filter(v=>!l.includes(v)))};put('data',['quotaData','qProd','catalog','sqReview','qMap','customers','partners','ecommerce','sqData','supSetup','erp']);
 const g=CR4_NAV.find(x=>x[2].includes('allocation'));if(g&&!g[2].includes('salesPlan'))g[2].splice(g[2].indexOf('allocation')+1,0,'salesPlan')}
Object.keys(R28_VIEW).forEach(v=>{if(!OPS_VIEWS_CR6.includes(v))OPS_VIEWS_CR6.push(v)});
const r28Count=n=>n?`<b class="sq-badge hot" data-sq-badge="${n}">${n}</b>`:'';
{const B=workspaceNav,I={salesPlan:'◫',quotaData:'⇅',qProd:'▣',qMap:'⇆'};workspaceNav=function(){let h=B.apply(this,arguments);for(const v in R28_VIEW)if(r28Can(R28_VIEW[v])&&!h.includes(`data-view="${v}"`))h+=`<button data-view="${v}"><span>${I[v]}</span>${esc(t(v))}${r28Count(R24.pages[R28_VIEW[v]])}</button>`;return h}}
/** open a page of the Quota app at its tab / set */
function r28Go(page,o){R24.tab=o&&o.tab||'';R24.set=o&&o.set||'';const v={plan:'salesPlan',data:'quotaData',prod:'qProd',map:'qMap',role:'access',appr:'reviewQueue'}[page]||'allocation';try{if(v==='access')r5uTab='quota';if(v==='reviewQueue')R28.rq=R24.tab==='plan'?'plan':'alloc';if(navigate(v)!==false&&view===v)render()}finally{R24.tab='';R24.set=''}}
const r24Frames=()=>Object.values(R24_F).map(s=>document.getElementById(s.id)).filter(Boolean),r24Win=f=>f.contentWindow&&f.contentWindow.postMessage({ql:'win',w:innerWidth},'*');
addEventListener('message',e=>{const m=e.data,f=m&&m.ql&&r24Frames().find(x=>x.contentWindow===e.source);if(!f||!session)return;
 if(m.ql==='win?')r24Win(f);
 if(m.ql==='go'){const ok=x=>/^[\w-]{1,40}$/.test(x||'')?x:'';r28Go(ok(m.page),{tab:ok(m.tab),set:ok(m.set)})}
 if(m.ql==='me'&&m.pages){const P={};for(const k of['plan','data','prod','map','role','appr'])if(k in m.pages)P[k]=+m.pages[k]||0;if('appr'in P)P.apprPlan=+m.pages.apprPlan||0;const s=JSON.stringify(P);if(s===JSON.stringify(R24.pages))return;R24.pages=P;try{localStorage.setItem('r28.pages',s)}catch(x){}
  if(view==='access'&&r5uTab==='quota'&&!r28Can('role'))r5uTab='users';if(!workCanVisit(view))navigate({qProd:'catalog',qMap:'customers'}[view]&&workCanVisit({qProd:'catalog',qMap:'customers'}[view])?{qProd:'catalog',qMap:'customers'}[view]:'allocation');else render()}});
function r24Open(sku){R24.sku=sku||'';try{if(typeof cr6DwClose==='function')cr6DwClose();return navigate('allocation')}finally{R24.sku=''}}
/* the click being handled is on a borrow-request number → the old page (its handler in ops-r10e.js runs first, so ask the event itself) */
const r24Borrow=()=>{const e=window.event;return!!(e&&e.type==='click'&&e.target.closest&&e.target.closest('[data-r10-req]:not(tr)'))};
{const B=navigate;navigate=function(v){if((v==='allocation'||v==='sqQuota')&&session&&!R24.old){R24.req=r24Borrow();if(!R24.req){R24.src=R24.URL+(R24.sku?'&sku='+encodeURIComponent(R24.sku):'');R24.fresh=!!R24.sku}}return B.apply(this,arguments)}}
{const B=cr6Go;cr6Go=function(v,ctx){R24.sku=(ctx&&ctx.sku)||'';try{return B.apply(this,arguments)}finally{R24.sku=''}}}
{const B=sqqGoQuota;sqqGoQuota=function(sku){return R24.old?B.apply(this,arguments):r24Open(sku)}}
addEventListener('click',e=>{const g=!R24.old&&e.target.closest&&e.target.closest('[data-stk-goq]');if(g){e.preventDefault();e.stopPropagation();r24Open(g.dataset.stkGoq)}},true);
{const B=sqsSkuDrawer;sqsSkuDrawer=function(sku,sec){return sec==='quota'&&!R24.old&&workCanVisit('allocation')?r24Open(sku):B.apply(this,arguments)}}   // ตั้ง Quota in the stock table
/* the approval drawer: "view in" for an old quota request has nothing to show on the new page · a borrow request opens the borrow list */
{const B=cr6InboxDrawer;cr6InboxDrawer=function(it){const r=B.apply(this,arguments);if(!R24.old){const b=document.querySelector('#cr6Drawer [data-cr6-go="allocation"]');if(b){if(it.kind==='r10lend'){b.removeAttribute('data-cr6-go');b.dataset.r10Req=it.id;b.textContent=t('r24Req')+' →'}else b.remove()}}return r}}

/* ---------- the old monthly round is not work any more ---------- */
{const B=cr7RqTabs;cr7RqTabs=function(){const T=B.apply(this,arguments);return R24.old?T:T.filter(k=>k!=='cycle')}}
{const B=homeData;homeData=function(){const D=B.apply(this,arguments);if(!R24.old&&D&&Array.isArray(D.work))D.work=D.work.filter(w=>!String(w.go||'').includes('data-cr7-rq-home="cycle"'));return D}}
/* จัดการ Stock · the SKU panel shows Quota read-only + the link (a set made here would have no page to be sent from) */
{const B=sqqDrawer;sqqDrawer=function(){const h=B.apply(this,arguments);if(R24.old||!h)return h;const T=document.createElement('template');T.innerHTML=h;const q=T.content;
 if(q.querySelector('[data-sqq-v]'))q.querySelectorAll('.sqq-t tr').forEach(r=>r.lastElementChild.remove());
 q.querySelectorAll('[data-sqq="add"],[data-sqq="sug"],[data-sqq="ask"],[data-sqq-after],[data-sqq-err],.sqq-set,.sqq-bal .pill').forEach(x=>x.remove());
 const L=q.querySelector('.sq-links'),p=L&&L.nextElementSibling;if(p&&p.matches('p.sq-sub'))p.remove();if(L)L.insertAdjacentHTML('afterend',`<p class="sq-sub">${esc(t('r24Note'))}</p>`);return T.innerHTML}}

/* ---------- the old page = the borrow list only ---------- */
{const B=ptTitle;ptTitle=function(v){return v==='allocation'&&R24.req?t('r24Req'):B.apply(this,arguments)}}
document.head.insertAdjacentHTML('beforeend','<style>.r24 [data-c5-override],.r24 .q8-top,.r24 .q8-kpis,.r24 .q8-tabs,.r24q #new,.r24q .q8-req{display:none!important}</style>');
{const B=render;render=function(){const c=document.documentElement.classList;c.toggle('r24',!R24.old);c.toggle('r24q',!R24.old&&view==='allocation');return B.apply(this,arguments)}}

/* ---------- the new page beside the menu ---------- */
document.head.insertAdjacentHTML('beforeend','<style>.r24fr{position:fixed;z-index:0;border:0;background:#f6f8fc}.r24fr[hidden]{display:none}.r24n{overflow:hidden}.r24n:not(.r24b) main>.content{display:none}.r24b [data-r28-slot]{height:10px}.r24b main>.content{padding-bottom:0}</style>');
{const B=page;page=function(){return r24On()?'':B.apply(this,arguments)}}
const r24Now=()=>{const s=r24Slot();return s&&document.getElementById(s.id)};
const r24Fit=()=>{const s=r24Slot(),f=r24Now(),h=document.querySelector('.shell>main>header');if(!f||f.hidden||!h)return;const r=h.getBoundingClientRect(),p=s.bare&&document.querySelector('[data-r28-slot]'),top=p?p.getBoundingClientRect().top:r.bottom;Object.assign(f.style,{left:r.left+'px',top:top+'px',width:r.width+'px',height:Math.max(0,innerHeight-top)+'px'})};
const r24RO=new ResizeObserver(r24Fit);addEventListener('resize',()=>{r24Fit();r24Frames().forEach(r24Win)});
function r24Show(){const s=r24Slot(),id=s&&s.id,c=document.documentElement.classList;c.toggle('r24n',!!s);c.toggle('r24b',!!(s&&s.bare));r24RO.disconnect();
 for(const f of r24Frames())if(!session)f.remove();else if(f.id!==id)f.hidden=true;   // kept, so a half-typed set is still there on the way back · the next user starts with a fresh page
 if(!session){R28.rq=null;return}if(!s)return;
 let f=document.getElementById(id);const was=f&&!f.hidden;if(!f){f=document.createElement('iframe');f.id=id;f.className='r24fr';document.body.append(f)}
 f.title=t(view);f.hidden=false;const tell=m=>f.contentWindow&&f.contentWindow.postMessage(m,'*'),tab=view==='reviewQueue'?R28.rq:R24.tab,k=[tab,R24.set].join();
 if(s.page){if(!f.dataset.u){f.dataset.u=1;f.src=R24.URL+'&page='+s.page+(s.bare?'&bare=1':'')+(tab?'&tab='+tab:'')+(R24.set?'&set='+encodeURIComponent(R24.set):'')}else if((tab||R24.set)&&(f.dataset.k!==k||!was))tell({ql:'tab',tab,set:R24.set});f.dataset.k=k}
 else{const u=R24.src||R24.URL;if(R24.fresh||f.dataset.u!==u){R24.fresh=false;f.dataset.u=u;f.src=u}}
 if(!was)tell({ql:'show'});const b=document.querySelector(`nav button[data-view="${view}"].active`);if(b)b.scrollIntoView({block:'nearest'});r24Fit();const h=document.querySelector('.shell>main>header');if(h)r24RO.observe(h)}
{const B=render;render=function(){const r=B.apply(this,arguments);r24Show();return r}}
/* a click inside the page does not reach this document: close the user menu here */
addEventListener('blur',()=>{const a=document.activeElement;if(a&&a.classList.contains('r24fr')&&document.querySelector('.c5-umenu:not([hidden])'))document.body.click()});
