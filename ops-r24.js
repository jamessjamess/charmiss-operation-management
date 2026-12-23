/* ops-r24.js — v1.11.24 · CR "Quota เหลือหน้าเดียว" part A · v1.11.25 the menu stays (23 Dec 2026)
   · เมนู การจัดการ Quota and every link to the old Quota page show quota-live/index.html[?sku=…] beside the menu. The page sits in an <iframe>
     outside #app: the two programs share no code, and a redraw of the Prototype never resets what is being typed there.
   · The page name comes from quota-live/name.js (QL_NAME) — the one place to change it.
   · The old Quota page (view 'allocation') is out of the menu and the links. Its code stays: Submit, ขอยืม Stock and the approval queue use
     the old quota data. One thing is still read there: the list of borrow requests, opened from the request number on an order (R24.req).
   · v1.11.27 · the second menu entry ข้อมูล Quota (view 'quotaData', group จัดการข้อมูล) = the same page with ?page=data in its own <iframe>, so a set
     being made in the Quota page stays as it is. Over file:// the frames cannot read each other: everything goes through postMessage {ql:…}.
   · R24.old = true brings the old page back (tools/uat-run.js sets it, so the older suites still run). */
const R24={old:false,req:false,sku:'',src:'',fresh:false,URL:'quota-live/index.html?v='+APP_VERSION.number,data:true,n:+localStorage.getItem('r27.n')||0,tab:'',F:{allocation:'r24f',quotaData:'r27f'}};
dict.th.allocation=PT.th.allocation=window.QL_NAME||'การจัดการ Quota';
dict.th.quotaData=PT.th.quotaData=window.QL_NAME_DATA||'ข้อมูล Quota';dict.en.quotaData=PT.en.quotaData='Quota Data';
Object.assign(dict.th,{r24Req:'คำขอยืม Stock',r24Note:'ตัวเลขชุดเดิมของ Prototype · แก้ Quota ที่หน้า '+dict.th.allocation});
Object.assign(dict.en,{r24Req:'Stock borrow requests',r24Note:'Old Prototype figures · change quota on the '+PT.en.allocation+' page'});

/* ---------- every way in → the new page ---------- */
const r24On=()=>!!session&&!R24.old&&((view==='allocation'&&!R24.req&&workCanVisit('allocation'))||(view==='quotaData'&&workCanVisit('quotaData')));
/* ข้อมูล Quota: the roles that can manage at least one kind of data (roles in quota-live/api.js) · R24.data = what the page itself says about the role picked there */
const R27_ROLES=['root','admin','director','planner','finance','warehouse'],r27Can=()=>!!session&&workIdentityValid()&&!R24.old&&R24.data&&R27_ROLES.includes(session.role);
{const B=workCanVisit;workCanVisit=function(v){return v==='quotaData'?r27Can():B.apply(this,arguments)}}
{const g=CR4_NAV.find(x=>x[0]==='data');if(g&&!g[2].includes('quotaData'))g[2].unshift('quotaData')}
if(!OPS_VIEWS_CR6.includes('quotaData'))OPS_VIEWS_CR6.push('quotaData');
{const B=workspaceNav;workspaceNav=function(){const h=B.apply(this,arguments);return r27Can()&&!h.includes('data-view="quotaData"')?h+`<button data-view="quotaData"><span>⇅</span>${esc(t('quotaData'))}${R24.n?`<b class="sq-badge hot" data-sq-badge="${R24.n}">${R24.n}</b>`:''}</button>`:h}}
function r27Open(tab){R24.tab=tab||'';if(navigate('quotaData')!==false&&view==='quotaData')render();R24.tab=''}
addEventListener('message',e=>{const m=e.data,f=m&&m.ql&&Object.values(R24.F).map(i=>document.getElementById(i)).find(x=>x&&x.contentWindow===e.source);if(!f||!session)return;
 if(m.ql==='data')r27Open(/^[a-z]+$/.test(m.tab)?m.tab:'');
 if(m.ql==='quota')navigate('allocation');
 if(m.ql==='me'){const n=m.data?+m.data.n||0:0,d=!!m.data;if(d===R24.data&&n===R24.n)return;R24.data=d;R24.n=n;try{localStorage.setItem('r27.n',n)}catch(x){}if(!d&&view==='quotaData')navigate('allocation');else render()}});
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
/* the menu: the tag goes under the name so the name is not cut */
{const B=supNavGroups;supNavGroups=function(){const T=document.createElement('template');T.innerHTML=B.apply(this,arguments);const b=T.content.querySelector('nav button[data-view="allocation"]'),g=b&&b.querySelector('.ph2-tag');if(g){b.classList.add('ph2-2l');b.append(g)}return T.innerHTML}}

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
document.head.insertAdjacentHTML('beforeend','<style>#r24f,#r27f{position:fixed;z-index:0;border:0;background:#f6f8fc}#r24f[hidden],#r27f[hidden]{display:none}.r24n{overflow:hidden}.r24n main>.content{display:none}</style>');
{const B=page;page=function(){return r24On()?'':B.apply(this,arguments)}}
const r24Now=()=>document.getElementById(R24.F[view]);
const r24Fit=()=>{const f=r24Now(),h=document.querySelector('.shell>main>header');if(!f||f.hidden||!h)return;const r=h.getBoundingClientRect();Object.assign(f.style,{left:r.left+'px',top:r.bottom+'px',width:r.width+'px',height:Math.max(0,innerHeight-r.bottom)+'px'})};
const r24RO=new ResizeObserver(r24Fit);addEventListener('resize',r24Fit);
function r24Show(){const on=r24On(),id=R24.F[view];document.documentElement.classList.toggle('r24n',on);r24RO.disconnect();
 for(const i of Object.values(R24.F)){const f=document.getElementById(i);if(f)if(!session)f.remove();else if(!on||i!==id)f.hidden=true}   // kept, so a half-typed set is still there on the way back · the next user starts with a fresh page
 if(!session){R24.data=true;return}if(!on)return;
 let f=document.getElementById(id);const was=f&&!f.hidden;if(!f){f=document.createElement('iframe');f.id=id;document.body.append(f)}
 f.title=t(view);f.hidden=false;const tell=m=>f.contentWindow&&f.contentWindow.postMessage(m,'*');
 if(view==='quotaData'){if(!f.dataset.u){f.dataset.u=1;f.src=R24.URL+'&page=data'+(R24.tab?'&tab='+R24.tab:'')}else if(R24.tab)tell({ql:'tab',tab:R24.tab})}
 else{const u=R24.src||R24.URL;if(R24.fresh||f.dataset.u!==u){R24.fresh=false;f.dataset.u=u;f.src=u}}
 if(!was)tell({ql:'show'});const b=document.querySelector(`nav button[data-view="${view}"].active`);if(b)b.scrollIntoView({block:'nearest'});r24Fit();const h=document.querySelector('.shell>main>header');if(h)r24RO.observe(h)}
{const B=render;render=function(){const r=B.apply(this,arguments);r24Show();return r}}
/* a click inside the page does not reach this document: close the user menu here */
addEventListener('blur',()=>{const a=document.activeElement;if(a&&/^r2[47]f$/.test(a.id)&&document.querySelector('.c5-umenu:not([hidden])'))document.body.click()});
