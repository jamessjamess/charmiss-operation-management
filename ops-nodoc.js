/* ops-nodoc.js — v1.9.9 · the "เอกสาร SO / IV / CN" page is gone (asked 4 Dec 2026)
   Since 1.9.6–1.9.7 คำสั่งซื้อ carries every document of an order (column เลขที่เอกสาร · the "เอกสารค้าง" strip · Excel with SO / IV / TS / CN),
   so the separate document page leaves the app. Every old way in lands on คำสั่งซื้อ:
   · the menu entry is gone (the page id and rights stay, like payments / shipping); #documents · navigate('documents') · TRCLOUD "เปิด" on ระบบเชื่อมต่อ → คำสั่งซื้อ;
   · a document number in an order's document set (drawer) → คำสั่งซื้อ searched by that number, every date, no other filter
     (the search finds an order by SO · IV · TS · CN · tracking · PO number). */
/* the page id stays (rights unchanged, like payments / shipping inside คำสั่งซื้อ): only its menu entry goes and the page itself is never drawn.
   Older modules put their own entries next to the document button (Shipping · old SO requests), so it is taken out last, after them. */
const ndWsNav=workspaceNav;workspaceNav=function(){return ndWsNav().replace(/<button data-view="documents"[\s\S]*?<\/button>/,'')};
if(typeof CR6_HOME!=='undefined')CR6_HOME.documents='orders';
(()=>{const g=CR4_NAV.find(x=>x[0]==='o2c');if(g){const i=g[2].indexOf('documents');if(i>=0)g[2].splice(i,1)}})();
if(typeof CR7_K_GO!=='undefined')CR7_K_GO.trcloud='orders';
/** คำสั่งซื้อ showing the orders that carry a document number (every date · all tabs · no other filter) */
function ndFind(no){const s=ofbState('orders');ofbReset('orders');Object.assign(s,{q:String(no||'').trim(),d:'all',from:'',to:'',tab:'all'});if(s.kind!=null)s.kind='all';if(s.mine)s.mine=false;
 if(typeof OD!=='undefined')OD.f='';if(typeof cr4SetOrderTab==='function')cr4SetOrderTab('all');try{ofbSave('orders')}catch(e){}}
const ndNav=navigate;navigate=function(v,...rest){if(v==='documents'&&session){let q='';try{q=cr7DsQ;cr7DsQ=''}catch(e){}if(q)ndFind(q);v='orders'}return ndNav(v,...rest)};
const ndRender=render;render=function(){if(view==='documents'&&session)view='orders';return ndRender.apply(this,arguments)};
/* the search also matches TS · CN · every number of the document set (the base search knows SO · IV · tracking · PO) */
const ndBase=cr4OrderBase;cr4OrderBase=function(){const s=ofbState('orders'),q=String(s.q||'').trim();if(q.length<3||typeof cr7DsFind!=='function')return ndBase();
 const hit=ndBase(),ids=new Set(hit.map(o=>o.id)),more=new Set(cr7DsFind(q).filter(o=>!ids.has(o.id)).map(o=>o.id));if(!more.size)return hit;
 s.q='';let all;try{all=ndBase()}finally{s.q=q}return all.filter(o=>ids.has(o.id)||more.has(o.id))};
/* a number in the drawer's document set → คำสั่งซื้อ with that number (runs before the CR-07g handler, which opened the document page) */
window.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-cr7-ds-go]');if(!el||!session)return;e.preventDefault();e.stopImmediatePropagation();
 const no=el.dataset.cr7DsGo;try{cr7DsQ=''}catch(x){}const w=document.getElementById('cr6Drawer');if(w)w.hidden=true;if(typeof cr6DwClose==='function')try{cr6DwClose()}catch(x){}
 if(!workCanVisit('orders'))return toast(no);ndFind(no);if(view==='orders')render();else if(navigate('orders')!==false)render()},true);
