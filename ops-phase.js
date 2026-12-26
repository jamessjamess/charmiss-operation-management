/* ops-phase.js — v1.11.41 · CR "ปุ่มเลือก Phase" (26 Dec 2026) · the buttons Phase [1] [2] [3] in the top bar (drawn by c5Shell in cr05-ui.js)
   · A choice of view for showing the Prototype, NOT a right: workCanVisit and the rights of the Quota app are not touched. The real system has no such buttons.
   · Which page is in which Phase = phaseOf() in ops-title.js, nothing else. Phase n shows the pages of Phase 1 … n; the menu is filtered last (this file is loaded last).
     In Phase 1 the menu has no Phase tags. A tab with a higher Phase is hidden too: สิทธิ์ของ OMS (the frame is told by &phase= and {ql:'phase', n}).
   · A link, a URL or a button to a page beyond the chosen Phase does not open it; it says which Phase the page is in.
   · Kept in this browser (localStorage ops.phase) · the first visit = Phase 1 · R24.old (the older test suites) is not filtered. */
Object.assign(dict.th,{phName:'Phase',phAria:'เลือก Phase ที่แสดง',phBtn:'แสดงเมนูถึง Phase {n}',phNo:'หน้านี้อยู่ใน Phase {n} · เลือก Phase ที่มุมขวาบน'});
Object.assign(dict.en,{phName:'Phase',phAria:'Choose the phase to show',phBtn:'Show the menu up to Phase {n}',phNo:'This page is in Phase {n} · choose the phase at the top right'});
const PH={n:(()=>{try{const v=+localStorage.getItem('ops.phase');return[1,2,3].includes(v)?v:1}catch(e){return 1}})(),at:null,last:'',say:0,in:0};   // in = the click that signs in is still being handled
/** the Phase of a page = the Phase of its menu entry (an old page that moved counts as the page it opens now) */
const phLink=()=>/^#reviewQueue\?tab=(quota|plan)/.test(location.hash)&&!r28Can('appr');   // the old approval links open การจัดการ Quota / Sales Planning (ops-r28.js) = Phase 1
const phOf=v=>{v=r24Moved(v);if(v==='reviewQueue'&&phLink())return 1;return phaseOf(v==='catalog'?'qProd':v==='sqQuota'?'allocation':cr6MenuView(v))};
const phOff=p=>!!session&&!R24.old&&p>PH.n;
/** the page named by the address (#orders · #workQueue?… · #/supply/… · #o/SO-1 · #order/SO-1) → its Phase · 0 = none */
function phHash(){const h=location.hash||'';if(/^#o(rder)?\//.test(h))return phOf('orders');const s=window.Supply&&Supply.parseHash?Supply.parseHash(h):null;if(s)return phOf(Supply.VIEW_OF[s.page]||'supOverview');const m=/^#([A-Za-z]+)(\?|$)/.exec(h);return m&&t(m[1])!==m[1]?phOf(m[1]):0}
function phSay(p){toast(tp('phNo',{n:p}));if(phHash()>PH.n)try{history.replaceState(history.state,'',location.pathname+location.search)}catch(e){}}
function phBar(){return`<div class="c5-phase" role="group" aria-label="${esc(t('phAria'))}"><span>${t('phName')}</span><div>${[1,2,3].map(x=>`<button type="button" data-phase-n="${x}" aria-pressed="${PH.n===x}" aria-label="Phase ${x}" title="${esc(tp('phBtn',{n:x}))}">${x}</button>`).join('')}</div></div>`}
function phApply(x){PH.n=x;try{localStorage.setItem('ops.phase',String(x))}catch(e){}r24Frames().forEach(f=>f.contentWindow&&f.contentWindow.postMessage({ql:'phase',n:x},'*'));render()}
/* pressed on a page that goes away → การจัดการ Quota first, through navigate: unsaved numbers are asked about by the page itself ({phase} travels with the answer) */
document.addEventListener('click',e=>{const b=session&&e.target.closest&&e.target.closest('[data-phase-n]');if(!b)return;const x=+b.dataset.phaseN;if(x===PH.n)return;if(!R24.old&&phOf(view)>x)navigate('allocation',{phase:x});else phApply(x)});
/* the sign-in button goes to the home page by itself (supply-planning.js): nobody asked for that page, so nothing is said */
{const B=navigate;navigate=function(v,o){const x=o&&o.phase;if(!x&&phOff(phOf(v))){if(!(PH.in&&v==='overview'))phSay(phOf(v));return false}const r=B.apply(this,arguments);if(x&&r!==false&&view==='allocation')phApply(x);return r}}
/* every other way in (a view set directly, the first page after signing in, an old address) · a page this person may not open falls back to การจัดการ Quota, not to the home page (Phase 3) ·
   the home page is only ever set directly as such a fallback, so that says nothing */
addEventListener('hashchange',e=>{const p=phHash();if(phOff(p)){e.stopImmediatePropagation();phSay(p)}},true);
{const B=cr6HashOrder;cr6HashOrder=function(){if(phOff(phHash()))return;return B.apply(this,arguments)}}
{const B=r5uPickTab;r5uPickTab=function(){const u=r5uUrlSeen,T=B.apply(this,arguments);if(phOff(2)&&r28Can('role')&&r5uTab!=='quota'){if(r5uUrlSeen!==u)PH.say=2;r5uTab='quota'}return T}}
{const B=render;render=function(){if(session&&!R24.old){const first=PH.at!==session;if(first){PH.at=session;PH.last='';PH.in=1;setTimeout(()=>{PH.in=0});if(phOff(phHash()))PH.say=phHash()}if(PH.n<3&&!workCanVisit(view)){view='allocation';selectedOrderId=null}if(phOff(phOf(view))){if(!first&&view!=='overview')PH.say=phOf(view);R24.req=false;view=PH.last&&!phOff(phOf(PH.last))?PH.last:'allocation'}PH.last=view}
 const r=B.apply(this,arguments);if(PH.say){const p=PH.say;PH.say=0;phSay(p)}return r}}
/* the last step of the menu */
{const B=supNavGroups;supNavGroups=function(){const h=B.apply(this,arguments);if(!session||R24.old||PH.n>2)return h;const T=document.createElement('template');T.innerHTML=h;const c=T.content;c.querySelectorAll('nav button[data-view]').forEach(b=>{if(phaseOf(b.dataset.view)>PH.n)b.remove()});c.querySelectorAll('.navgroup').forEach(g=>{if(!g.querySelector('nav button[data-view]'))g.remove()});
 if(PH.n===1){const shut=cr4NavState().closed;c.querySelectorAll('.navgroup.collapsed').forEach(g=>{if(shut.has(g.dataset.group))return;g.classList.remove('collapsed');const b=g.querySelector('.navhead');if(b)b.setAttribute('aria-expanded','true')});   // 6 pages: every group is open until the user closes it
  c.querySelectorAll('[data-ph2]').forEach(x=>x.remove());c.querySelectorAll('.ph2,.ph2-2l,.ph2-group').forEach(x=>x.classList.remove('ph2','ph2-2l','ph2-group'));c.querySelectorAll('nav button[title]').forEach(b=>{b.title=b.title.replace(/ · Phase \d$/,'')})}return T.innerHTML}}
