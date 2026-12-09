/* ops-root.js — v1.9.6 · Root Admin (asked 4 Dec 2026): one sign-in that sees every page, for demos.
   Root Admin signs in as Admin (session.role 'admin', so every Admin rule holds — rights, channels, records) with session.root = true, and on top of Admin:
   · the 4 analysis pages behind "การวิเคราะห์" (ฝากขาย · เสี่ยงหมดอายุ · วางแผนสั่งผลิต · Quota vs Actual) are in the Supply menu too;
   · every action right of the rights table (Admin has none of the Supply actions) and every Supply work row (Admin sees them read-only).
   Separation of duties stays: an item Root Admin requested still waits for another approver. Demo only — not a production role. */
Object.assign(dict.th,{root:'Root Admin (Demo · ทุกหน้า)',rootName:'Root Admin',rootTip:'Root Admin · Demo — เห็นทุกหน้า ทำได้ทุกสิทธิ์'});
Object.assign(dict.en,{root:'Root Admin (demo · every page)',rootName:'Root Admin',rootTip:'Root Admin · demo — every page, every right'});
if(!roles.includes('root'))roles.unshift('root');
const isRoot=()=>!!(session&&session.root);
/* sign-in: "root" in the picker = Admin + the root flag */
const rootLogin=login;login=function(){rootLogin();const b=$('#login'),sel=$('#loginRole');if(!b||!sel)return;const h=b.onclick;
 /* v1.9.9 · the sign-in page opens on Root Admin (asked 4 Dec 2026) — the other roles stay in the list */
 sel.setAttribute('autocomplete','off');const ro=sel.querySelector('option[value="root"]');if(ro){ro.defaultSelected=true;if(sel.value!=='root'){sel.value='root';sel.dispatchEvent(new Event('change'))}}
 b.onclick=e=>{if(sel.value!=='root')return h&&h.call(b,e);sel.value='admin';try{h&&h.call(b,e)}finally{sel.value='root'}if(session&&session.role==='admin'){session.root=true;render()}}};
/* menu: the analysis pages are listed under the Supply planning group, right after การวิเคราะห์ */
(()=>{const g=CR4_NAV.find(x=>x[0]==='supply');if(!g)return;const i=g[2].indexOf('supAnalysis');const add=SQ_MENU_HIDE.filter(v=>!g[2].includes(v));g[2].splice(i<0?g[2].length:i+1,0,...add)})();
const rootSupVisit=supCanVisit;supCanVisit=function(v){if(isRoot()&&SQ_MENU_HIDE.includes(v))return sqSupVisitRaw(v);return rootSupVisit(v)};
const rootMenuView=cr6MenuView;cr6MenuView=function(v){return isRoot()&&SQ_MENU_HIDE.includes(v)?v:rootMenuView(v)};
/* rights: every action of the rights table (Admin has no Supply action rights) · a partner check still applies */
const rootFuCan=fuCan;fuCan=function(a,pid=null){if(isRoot()&&fuActions[a]&&workIdentityValid())return!pid||(!!partner(pid)&&visiblePartner(partner(pid)));return rootFuCan(a,pid)};
/* Supply work: every row can be worked */
const rootCanWork=sopCanWork;sopCanWork=function(a){if(isRoot())return!!a&&fuCan('supply.action');return rootCanWork(a)};   // the row is on screen already (Admin sees every row)
/* the name in the user menu / home */
if(typeof hmProfile==='function'){const rootProfile=hmProfile;hmProfile=function(){const p=rootProfile();return isRoot()?Object.assign({},p,{name:t('rootName')}):p}}
const rootRender=render;render=function(){rootRender();if(!isRoot())return;const s=document.querySelector('.c5-uhead small');if(s&&!s.dataset.root){s.dataset.root='1';s.textContent=t('rootTip')}};
/* v1.10.3 (asked 5 Dec 2026: "เมื่อเปิด Link ไป ยังไม่มี Root Admin เลย") · app.js draws the sign-in page while the page is still loading —
   before this file adds Root Admin — so a first visit showed no Root Admin and opened on Sales Director. Draw it again once every script is in. */
document.addEventListener('DOMContentLoaded',()=>{if(!session&&document.getElementById('loginRole'))render()});
