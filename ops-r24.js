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
   · v1.11.31 · สินค้า (view 'qProd') is the only product page: the old catalog page is out of the menu and every link to it (a SKU included) opens the
     new page with that SKU in its search box (R24.find). Its code stays for R24.old. ทบทวนสถานะสินค้า is a menu entry of its own (planning group).
   · v1.11.32 · ลูกค้าและช่องทาง (view 'qMap') draws its own head and tabs (คู่ค้า · กลุ่มลูกค้า), so it is not under the head of the Prototype any more. ลูกค้า and
     คู่ค้าและช่องทางขาย of the Prototype are out of the menu, every link to them opens it. ร้านค้าออนไลน์ = an entry of the order group with its queue count.
   · v1.11.33 · one identity on the whole screen: the frames work as the person signed in here (r24As: session.role → Role of the Quota app, sent as ?as=…&lk=<sign-in>).
     Which pages the menu shows = what the app reported for that identity (kept in localStorage); before the first report = R33_PAGES. บัญชีผู้ใช้และสิทธิ์ (view 'access')
     = the page of the Quota app with its own 3 tabs, only for a Role with the right admin; สิทธิ์ของ OMS (Phase 2) = the old page behind the 4th tab.
   · v1.11.34 · แก้เกณฑ์ → on the ⓘ of a channel name opens ข้อมูล Quota > เกณฑ์อายุ at that channel: R24.ch, sent as &ch=… or in the tab message.
   · v1.11.35 · ข้อมูล Quota has no Sync tab any more: a link to it opens the box ข้อมูลล่าสุด on การจัดการ Quota. R24.ch also carries the Quota channel to คู่ค้า and
     the topic to ประวัติการใช้งาน.
   · v1.11.36 · quota sets and sales plans are approved on their own pages: การจัดการ Quota > ชุดจัดสรร and Sales Planning. The queue page is Phase 2 (OMS only); the page
     of the Quota app for it comes back when the app reports the right 'appr' (cfg.queue). pages.quota / pages.plan = what waits for this person → the menu counts.
   · v1.11.41 · full screen of a table page ({ql:'full',on}): html.r24full hides the menu and the head, the frame takes the whole window (r24Fit). It ends when another
     page is shown (r24Show tells the frame), when the frame loads again, or with Esc.
   · R24.old = true brings the old page back (tools/uat-run.js sets it, so the older suites still run). */
/* Back of the browser after เปิดใน Sales Planning (the plan panel of step ①, m.back) = the page it came from; its frame still holds that step */
addEventListener('popstate',e=>{const v=e.state&&e.state.r24v;if(v&&session&&v!==view&&navigate(v)!==false&&view===v)render()});
/** the person signed in → Role of the Quota app · '-' = no match: the frame shows ยังไม่มีสิทธิ์ */
function r24As(){if(!session)return'-';const r=session.role,g=({MT:0,TT:1,Ecom:2})[typeof orgSessionGroup==='function'&&orgSessionGroup()||''],team=L=>g==null?'-':L[g];
 return({root:'Root Admin',admin:'Root Admin',ceo:'CEO',director:'Sales Director',planner:'Admin Officer',finance:'Account',warehouse:'Warehouse',marcomLead:'Marcom',marcom:'KOL'})[r]||(r==='manager'?team(['Sales MT Manager','Sales TT Manager','ECOM Manager']):r==='salesAdmin'?team(['Admin MT','Admin TT','Admin ECOM']):['salesRep','mtSales','ttSales','ecom'].includes(r)?team(['Sales MT','Sales TT','Sales ECOM']):'-')}
/* the pages each Role opens with the rights it starts with */
const R33_PAGES=(()=>{const o={'Root Admin':'plan data prod map role',CEO:'plan prod map','Sales Director':'plan data prod map','Admin Officer':'plan data prod map',Account:'data prod map',Warehouse:'data prod map'};for(const k of['Sales MT Manager','Sales TT Manager','ECOM Manager','KOL','Marcom'])o[k]='plan prod map';for(const k of['Admin MT','Admin TT','Admin ECOM','Sales MT','Sales TT','Sales ECOM'])o[k]='prod map';for(const k in o)o[k]=Object.fromEntries(o[k].split(' ').map(p=>[p,0]));return o})();
const R24={old:false,req:false,sku:'',find:'',src:'',fresh:false,tab:'',set:'',full:'',rep:null,   // rep = {as, p: {page: count}} the app reported in this visit
 get URL(){return'quota-live/index.html?v='+APP_VERSION.number+(session?'&as='+encodeURIComponent(r24As())+'&lk='+(session.started||0):'')},
 get pages(){const a=r24As();if(this.rep&&this.rep.as===a)return this.rep.p;try{const l=JSON.parse(localStorage.getItem('r33.pages'))||{};if(l[a])return l[a]}catch(e){}return R33_PAGES[a]||{}}};
/* slot → its frame · bare = under the head and tabs of the Prototype */
const R24_F={allocation:{id:'r24f',page:''},salesPlan:{id:'r28plan',page:'plan'},quotaData:{id:'r27f',page:'data'},qProd:{id:'r28prod',page:'prod'},qMap:{id:'r28map',page:'map'},access:{id:'r28role',page:'role'},reviewQueue:{id:'r28appr',page:'appr',bare:1}};
dict.th.allocation=PT.th.allocation=window.QL_NAME||'การจัดการ Quota';
dict.th.quotaData=PT.th.quotaData=window.QL_NAME_DATA||'ข้อมูล Quota';dict.en.quotaData=PT.en.quotaData='Quota Data';dict.th.salesPlan=dict.en.salesPlan=PT.th.salesPlan=PT.en.salesPlan='Sales Planning';
Object.assign(dict.th,{r24Req:'คำขอยืม Stock',r24Note:'ตัวเลขชุดเดิมของ Prototype · แก้ Quota ที่หน้า '+dict.th.allocation});
Object.assign(dict.en,{r24Req:'Stock borrow requests',r24Note:'Old Prototype figures · change quota on the '+PT.en.allocation+' page'});

/* ---------- every way in → the new page ---------- */
/** the frame of the page on screen · null = a page of the Prototype */
function r24Slot(){if(!session||R24.old)return null;if(view==='allocation')return!R24.req&&workCanVisit('allocation')?R24_F.allocation:null;if(['salesPlan','quotaData','qProd','qMap'].includes(view))return workCanVisit(view)?R24_F[view]:null;
 if(view==='access'){if(!r28Can('role'))return null;r5uPickTab();return r5uTab==='quota'?R24_F.access:null}if(view==='reviewQueue')return r28RqOn()?R24_F.reviewQueue:null;return null}
const r24On=()=>{const s=r24Slot();return!!s&&!s.bare};
const r28Can=p=>!!session&&workIdentityValid()&&!R24.old&&p in R24.pages;   // the Quota app decides who opens which page
const R28_VIEW={salesPlan:'plan',quotaData:'data',qProd:'prod',qMap:'map'};
{const B=workCanVisit;workCanVisit=function(v){return R28_VIEW[v]?r28Can(R28_VIEW[v]):v==='access'&&!R24.old?r28Can('role'):B.apply(this,arguments)||(v==='reviewQueue'&&r28Can('appr'))||(v==='allocation'&&!R24.old&&!!session&&workIdentityValid())}}
{const put=(id,l)=>{const g=CR4_NAV.find(x=>x[0]===id);if(g)g[2]=l.concat(g[2].filter(v=>!l.includes(v)))};put('data',['quotaData','qProd','catalog','qMap','customers','partners','sqData','supSetup','erp']);
 CR4_NAV.forEach(x=>{const i=x[2].indexOf('ecommerce');if(i>=0)x[2].splice(i,1)});const o=CR4_NAV.find(x=>x[0]==='o2c');if(o)o[2].splice(o[2].indexOf('poTicket')+1,0,'ecommerce');
 const g=CR4_NAV.find(x=>x[2].includes('allocation'));if(g&&!g[2].includes('salesPlan'))g[2].splice(g[2].indexOf('allocation')+1,0,'salesPlan');
 CR4_NAV.forEach(x=>{const i=x[2].indexOf('sqReview');if(i>=0)x[2].splice(i,1)});const p=CR4_NAV.find(x=>x[0]==='supply');if(p)p[2].push('sqReview')}
Object.keys(R28_VIEW).forEach(v=>{if(!OPS_VIEWS_CR6.includes(v))OPS_VIEWS_CR6.push(v)});
const r28Count=n=>n?`<b class="sq-badge hot" data-sq-badge="${n}">${n}</b>`:'';
{const B=workspaceNav,I={salesPlan:'◫',quotaData:'⇅',qProd:'▣',qMap:'⇆'};workspaceNav=function(){let h=B.apply(this,arguments);if(!R24.old){h=h.replace(/<button(?=[^>]*data-view="(?:catalog|customers|partners)")[\s\S]*?<\/button>/g,'');const q=hubBadge('ecommerce');if(q)h=h.replace(/(<button(?=[^>]*data-view="ecommerce")[\s\S]*?)<\/button>/,(m,a)=>`${a}<b class="sq-badge" data-sq-badge="${q}">${n(q)}</b></button>`)}if(!R24.old){h=h.replace(/<button(?=[^>]*data-view="access")[\s\S]*?<\/button>/g,r28Can('role')?m=>R24.pages.role?m.replace('</button>',r28Count(R24.pages.role)+'</button>'):m:'');if(!h.includes('data-view="allocation"')&&workCanVisit('allocation'))h+=`<button data-view="allocation"><span>▤</span>${esc(t('allocation'))}</button>`}for(const v in R28_VIEW)if(r28Can(R28_VIEW[v])&&!h.includes(`data-view="${v}"`))h+=`<button data-view="${v}"><span>${I[v]}</span>${esc(t(v))}${r28Count(R24.pages[R28_VIEW[v]])}</button>`;return h}}
/** open a page of the Quota app at its tab / set */
function r28Go(page,o){if(page==='appr'&&!r28Can('appr')){const p=o&&(o.tab==='plan'||/^p\d/.test(o.set||''));page=p?'plan':'';o={set:o&&o.set||'',tab:p?o&&o.set?'':'pls':'al'}}const oms=page==='oms';if(oms)page='role';if(page==='data'&&o&&o.tab==='sync')page='';R24.tab=o&&o.tab||'';R24.set=o&&o.set||'';R24.find=o&&o.find||'';R24.ch=o&&o.ch||'';const v={plan:'salesPlan',data:'quotaData',prod:'qProd',map:'qMap',role:'access',appr:'reviewQueue'}[page]||'allocation';try{if(v==='access'){R24.acc=true;r5uTab=oms?'roles':'quota'}if(v==='reviewQueue')R28.rq=R24.tab==='plan'?'plan':'alloc';if(navigate(v)!==false&&view===v)render()}finally{R24.acc=false;R24.tab='';R24.set='';R24.find='';R24.ch=''}}
const r24Frames=()=>Object.values(R24_F).map(s=>document.getElementById(s.id)).filter(Boolean),r24Win=f=>f.contentWindow&&f.contentWindow.postMessage({ql:'win',w:innerWidth},'*');
addEventListener('message',e=>{const m=e.data,f=m&&m.ql&&r24Frames().find(x=>x.contentWindow===e.source);if(!f||!session)return;
 if(m.ql==='win?'){if(R24.full===f.id)r24Full('');r24Win(f)}
 if(m.ql==='full')r24Full(m.on&&!f.hidden?f.id:'');
 if(m.ql==='dirty')R24.dirty=m.on?f.id:'';
 if(m.ql==='left'&&R24.go){const g=R24.go;R24.go=null;R24.dirty='';Object.assign(R24,g.o);try{navigate(...g.a)}finally{R24.tab='';R24.set='';R24.sku='';if(view!=='qProd')R24.find=''}}
 if(m.ql==='go'){const ok=x=>/^[\w-]{1,40}$/.test(x||'')?x:'';if(m.back)try{history.replaceState({r24v:view},'');history.pushState(null,'')}catch(x){}r28Go(ok(m.page),{tab:ok(m.tab),set:ok(m.set),ch:String(m.ch||'').slice(0,400)})}
 if(m.ql==='me'&&m.pages){const P={};for(const k of['quota','plan','data','prod','map','role','appr'])if(k in m.pages)P[k]=+m.pages[k]||0;if('appr'in P)P.apprPlan=+m.pages.apprPlan||0;const was=JSON.stringify(R24.pages),as=r24As();R24.rep={as,p:P};if(!m.view&&!m.gate)try{const l=JSON.parse(localStorage.getItem('r33.pages'))||{};l[as]=P;localStorage.setItem('r33.pages',JSON.stringify(l))}catch(x){}
  if(JSON.stringify(P)===was)return;if(!workCanVisit(view))navigate('allocation');else render()}});
function r24Open(sku){R24.sku=sku||'';try{if(typeof cr6DwClose==='function')cr6DwClose();return navigate('allocation')}finally{R24.sku=''}}
/* the click being handled is on a borrow-request number → the old page (its handler in ops-r10e.js runs first, so ask the event itself) */
const r24Borrow=()=>{const e=window.event;return!!(e&&e.type==='click'&&e.target.closest&&e.target.closest('[data-r10-req]:not(tr)'))};
/* the old product page → สินค้า, with the SKU of the link in its search box · the old customer pages → ลูกค้าและช่องทาง */
const r24Moved=v=>!R24.old&&(v==='customers'||v==='partners')?'qMap':v;
const r24CatSku=()=>{const h=/^#catalog\b.*[?&]sku=([\w-]{1,40})/.exec(location.hash);return h?h[1]:''};
{const B=navigate;navigate=function(v){if(session&&v!==r24Moved(v))arguments[0]=v=r24Moved(v);if(v==='catalog'&&session&&!R24.old){R24.find=R24.find||R24.sku||r24CatSku();arguments[0]=v='qProd'}if((v==='allocation'||v==='sqQuota')&&session&&!R24.old){R24.req=r24Borrow();if(!R24.req){R24.src=R24.URL+(R24.sku?'&sku='+encodeURIComponent(R24.sku):'');R24.fresh=!!R24.sku}}return B.apply(this,arguments)}}
/* บัญชีผู้ใช้และสิทธิ์ opens on ผู้ใช้; a link of the Prototype to the approval limits opens that tab */
{const B=navigate;navigate=function(v){if(session&&!R24.old&&v==='access'&&view!=='access'&&!R24.acc)r5uTab=typeof cr7AccessTab!=='undefined'&&cr7AccessTab==='limits'&&cr7AccessTab!==r5uCr7Seen?'limits':'quota';return B.apply(this,arguments)}}
/* leaving a page of the Quota app with unsaved edits → that page asks first (its own dialog), and answers {ql:'left'} when the user drops them */
{const B=navigate;navigate=function(v){const s=session&&!R24.old&&R24.dirty&&v!==view&&R24_F[view],f=s&&s.id===R24.dirty&&document.getElementById(s.id);if(f&&f.contentWindow){R24.go={a:[...arguments],o:{tab:R24.tab,set:R24.set,find:R24.find,sku:R24.sku}};f.contentWindow.postMessage({ql:'leave'},'*');return false}return B.apply(this,arguments)}}
{const B=cr6Go;cr6Go=function(v,ctx){R24.sku=(ctx&&ctx.sku)||'';if(v==='catalog'&&!R24.old){arguments[0]='qProd';R24.find=R24.sku}else arguments[0]=r24Moved(v);try{return B.apply(this,arguments)}finally{R24.sku='';R24.find=''}}}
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
{const B=render;render=function(){const c=document.documentElement.classList;if(session&&view==='catalog'&&!R24.old){R24.find=R24.find||r24CatSku();view='qProd'}if(session)view=r24Moved(view);c.toggle('r24',!R24.old);c.toggle('r24q',!R24.old&&view==='allocation');return B.apply(this,arguments)}}

/* ---------- the new page beside the menu ---------- */
document.head.insertAdjacentHTML('beforeend','<style>.r24fr{position:fixed;z-index:0;border:0;background:#f6f8fc}.r24fr[hidden]{display:none}.r24n{overflow:hidden}.r24n:not(.r24b) main>.content{display:none}.r24b [data-r28-slot]{height:10px}.r24b main>.content{padding-bottom:0}.r24full .shell>aside,.r24full .shell>main>header{display:none}.r24full,.r24full body{overflow:hidden}</style>');
/* the old bind (stock-governance.js) wires these ids whenever บัญชีผู้ใช้และสิทธิ์ is open */
const R33_IDS='<div hidden><select id="permissionManager"></select><div id="managerChannelCheckboxes"></div>'+['selectManagerAll','clearManagerAll','saveManagerScope'].map(i=>`<button type="button" id="${i}"></button>`).join('')+'<i class="hm-conn"></i></div>';
{const B=page;page=function(){return r24On()?view==='access'?R33_IDS:'':B.apply(this,arguments)}}
const r24Ph=()=>R24.old?'':'&phase='+PH.n;   // the Phase chosen in the top bar (ops-phase.js); a change is sent by {ql:'phase'}
const r24Now=()=>{const s=r24Slot();return s&&document.getElementById(s.id)};
const r24Fit=()=>{const s=r24Slot(),f=r24Now(),h=document.querySelector('.shell>main>header');if(!f||f.hidden||!h)return;if(R24.full===f.id)return Object.assign(f.style,{left:'0px',top:'0px',width:innerWidth+'px',height:innerHeight+'px'});const r=h.getBoundingClientRect(),p=s.bare&&document.querySelector('[data-r28-slot]'),top=p?p.getBoundingClientRect().top:r.bottom;Object.assign(f.style,{left:r.left+'px',top:top+'px',width:r.width+'px',height:Math.max(0,innerHeight-top)+'px'})};
/** id = the frame that asked for the whole window · '' = back to normal · tell = the frame does not know yet */
function r24Full(id,tell){const f=tell&&R24.full&&document.getElementById(R24.full);R24.full=id;document.documentElement.classList.toggle('r24full',!!id);if(f&&f.contentWindow)f.contentWindow.postMessage({ql:'full',on:false},'*');r24Fit()}
document.addEventListener('keydown',e=>{const f=e.key==='Escape'&&R24.full&&document.getElementById(R24.full);if(f&&f.contentWindow){f.contentWindow.postMessage({ql:'esc'},'*');f.focus()}});
const r24RO=new ResizeObserver(r24Fit);addEventListener('resize',()=>{r24Fit();r24Frames().forEach(r24Win)});
function r24Show(){const s=r24Slot(),id=s&&s.id,c=document.documentElement.classList;c.toggle('r24n',!!s);c.toggle('r24b',!!(s&&s.bare));r24RO.disconnect();if(R24.full&&R24.full!==id)r24Full('',1);
 for(const f of r24Frames())if(!session)f.remove();else if(f.id!==id)f.hidden=true;   // kept, so a half-typed set is still there on the way back · the next user starts with a fresh page
 if(!session){R28.rq=null;return}if(!s)return;
 let f=document.getElementById(id);const was=f&&!f.hidden;if(!f){f=document.createElement('iframe');f.id=id;f.className='r24fr';document.body.append(f)}
 f.title=t(view);f.hidden=false;const tell=m=>f.contentWindow&&f.contentWindow.postMessage(m,'*'),tab=view==='reviewQueue'?R28.rq:R24.tab,k=[tab,R24.set].join(),find=view==='qProd'?R24.find:'',ch=['quotaData','qMap','access','salesPlan'].includes(view)&&R24.ch||'';R24.find='';
 if(s.page){if(!f.dataset.u){f.dataset.u=1;f.src=R24.URL+r24Ph()+'&page='+s.page+(s.bare?'&bare=1':'')+(tab?'&tab='+tab:'')+(R24.set?'&set='+encodeURIComponent(R24.set):'')+(find?'&find='+encodeURIComponent(find):'')+(ch?'&ch='+encodeURIComponent(ch):'')}else if(find)tell({ql:'tab',find});else if(ch&&view==='salesPlan')tell({ql:'tab',ch});else if((tab||R24.set)&&(ch||f.dataset.k!==k||!was))tell({ql:'tab',tab,set:R24.set,ch});f.dataset.k=k}
 else{const u=R24.src||R24.URL;if(R24.fresh||f.dataset.u!==u){R24.fresh=false;f.dataset.u=u;f.src=u+r24Ph()+(R24.set?'&set='+encodeURIComponent(R24.set):['sync','al'].includes(R24.tab)?'&tab='+R24.tab:'')}else if(R24.set||['sync','al'].includes(R24.tab))tell({ql:'tab',tab:R24.tab,set:R24.set})}
 if(!was)tell({ql:'show'});const b=document.querySelector(`nav button[data-view="${view}"].active`);if(b)b.scrollIntoView({block:'nearest'});r24Fit();const h=document.querySelector('.shell>main>header');if(h)r24RO.observe(h)}
{const B=render;render=function(){const r=B.apply(this,arguments);r24Show();return r}}
/* a click inside the page does not reach this document: close the user menu here */
addEventListener('blur',()=>{const a=document.activeElement;if(a&&a.classList.contains('r24fr')&&document.querySelector('.c5-umenu:not([hidden])'))document.body.click()});
