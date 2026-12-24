/* ops-hub.js — v1.9.8 · pages that belong together become one page with tabs (asked 4 Dec 2026)
   · จัดการสต็อก (คลัง + ฝากขาย) = งานสต็อก + สต็อกรวม & Projection (supStock leaves the Planning menu: Planning keeps the big picture)
   · สินค้า = รายการสินค้า + ทบทวนสถานะสินค้า
   · ลูกค้า = ลูกค้า + คู่ค้าและช่องทางขาย + ร้านค้าออนไลน์
   · นำเข้าข้อมูล (Import data) = Sales Out + สต็อกฝากขาย
   Each tab is still its own page (same address, same rights, same links from other pages): the menu shows one entry per group — the first
   tab the user may open — the page title is the group's, and a tab bar under the title moves between them. A tab the user may not open is
   not shown; a group with one tab left shows no tab bar. */
Object.assign(dict.th,{hubStock:'จัดการ Stock',hubCatalog:'สินค้า',hubCustomers:'ลูกค้า',hubImport:'นำเข้าข้อมูล (Import data)',hubM_sqStock:'จัดการ Stock',hubM_catalog:'สินค้า',hubM_customers:'ลูกค้า',hubM_supIntake:'นำเข้าข้อมูล',
 hubT_sqStock:'สต็อกคลังสินค้า',hubT_sqsCons:'สต็อกฝากขาย',hubT_supStock:'สต็อกรวม & Projection',hubT_sqsLate:'ของเข้าล่าช้า',hubT_catalog:'รายการสินค้า',hubT_sqReview:'ทบทวนสถานะสินค้า',
 hubT_customers:'ลูกค้า',hubT_partners:'คู่ค้าและช่องทางขาย',hubT_ecommerce:'ร้านค้าออนไลน์',hubT_supIntake:'Sales Out',hubT_ccImport:'สต็อกฝากขาย'});
Object.assign(dict.en,{hubStock:'Stock management',hubCatalog:'Products',hubCustomers:'Customers',hubImport:'Import data',hubM_sqStock:'Stock management',hubM_catalog:'Products',hubM_customers:'Customers',hubM_supIntake:'Import data',
 hubT_sqStock:'Warehouse stock',hubT_sqsCons:'Consignment stock',hubT_supStock:'Total stock & projection',hubT_sqsLate:'Late inbound',hubT_catalog:'Product list',hubT_sqReview:'Product status review',
 hubT_customers:'Customers',hubT_partners:'Partners & channels',hubT_ecommerce:'Online stores',hubT_supIntake:'Sales Out',hubT_ccImport:'Consignment stock'});
// v1.10.14: จัดการ Stock = สต็อกคลังสินค้า · สต็อกฝากขาย (Phase 2) · สต็อกรวม & Projection
const HUB_DEF=[['sqStock','hubStock',['sqStock','sqsCons','supStock']],['catalog','hubCatalog',['catalog','sqReview']],
 ['customers','hubCustomers',['customers','partners','ecommerce']],['supIntake','hubImport',['supIntake','ccImport']]];
const HUB_PH2=['sqsCons'];   // v1.10.14: a Phase 2 tab inside a Phase 1 page carries the tag on its tab
const HUB_OF={};HUB_DEF.forEach(([h,,vs])=>vs.forEach(v=>{HUB_OF[v]=h}));
const hubDef=v=>HUB_DEF.find(d=>d[0]===HUB_OF[v]);
function hubTitleOf(v){const d=hubDef(v);return d&&hubTabsOf(v).length>1?t(d[1]):t(v)}
function hubMenuOf(v){const d=hubDef(v);return d&&hubTabsOf(v).length>1?t('hubM_'+d[0]):t(cr6MenuView(v))}
function hubCan(v){try{if(typeof SQS_TAB!=='undefined'&&SQS_TAB[v])return!!sqsCan(v);if(typeof SQ_VIEWS!=='undefined'&&SQ_VIEWS.includes(v))return!!sqCan(v);
 if(v==='ccImport')return typeof ccCanSee==='function'?!!ccCanSee():true;if(/^sup/.test(v)&&typeof supCanVisit==='function')return!!supCanVisit(v);return!!workCanVisit(v)}catch(e){return false}}
const hubTabsOf=v=>{const d=hubDef(v);return d?d[2].filter(hubCan):[]};
/** the menu entry that stands for v's group: the group's own page, else its first page the user may open (null: v is not in a group of 2+) */
function hubEntryOf(v){const h=HUB_OF[v],tabs=hubTabsOf(v);if(!h||tabs.length<2)return null;return hubCan(h)?h:tabs[0]}
/** v opens only from its group's tab bar (no menu entry of its own) */
function hubIsTab(v){const e=hubEntryOf(v);return!!e&&e!==v&&hubCan(v)}
/* v1.9.9 · the breadcrumb names the menu group of the entry that is lit (สต็อกรวม & Projection sits under สต็อก, not การวางแผน) */
const hubGroupBefore=c5GroupOf;c5GroupOf=function(v){const e=hubEntryOf(v);return hubGroupBefore(e&&e!==v?e:v)};
/* the menu lights the group's entry */
const hubMenuBefore=cr6MenuView;cr6MenuView=function(v){const h=HUB_OF[v];return h&&h!==v&&hubCan(h)?h:hubMenuBefore(v)};   // lights the group entry (or the page itself when it stands alone)
/* the menu: one entry per group */
const hubNavBefore=supNavGroups;supNavGroups=function(){const h=hubNavBefore();if(!session)return h;const tpl=document.createElement('template');tpl.innerHTML=h;
 HUB_DEF.forEach(([hub,title,vs])=>{const bs=vs.map(v=>tpl.content.querySelector(`button[data-view="${v}"]`)).filter(Boolean);if(!bs.length)return;
  const keep=tpl.content.querySelector(`button[data-view="${hub}"]`)||bs[0];let add=0,hot=false;
  bs.forEach(b=>{if(b===keep)return;const g=b.querySelector('.sq-badge');if(g){add+=+(g.dataset.sqBadge||0);hot=hot||g.classList.contains('hot')}b.remove()});
  if(add){const g=keep.querySelector('.sq-badge');if(g){const v=+(g.dataset.sqBadge||0)+add;g.dataset.sqBadge=v;g.textContent=n(v);if(hot)g.classList.add('hot')}else keep.insertAdjacentHTML('beforeend',`<b class="sq-badge${hot?' hot':''}" data-sq-badge="${add}">${n(add)}</b>`)}   // the work count of a tab moves onto the group entry
  if(bs.length<2)return;   // one page of the group only: it keeps its own name
  const tn=[...keep.childNodes].reverse().find(n=>n.nodeType===3&&n.textContent.trim());if(tn)tn.textContent=t('hubM_'+hub);keep.title=t(title);
  if(HUB_OF[view]===hub)keep.classList.add('active');
  const gid=(CR4_NAV.find(g=>g[2].includes(hub))||[])[0],home=gid&&tpl.content.querySelector(`.navgroup[data-group="${gid}"] nav`);if(home&&keep.parentElement!==home)home.appendChild(keep)});   // a stand-in entry moves to the group's own menu group
 tpl.content.querySelectorAll('.navgroup').forEach(g=>{if(!g.querySelector('nav button'))g.remove()});
 return tpl.innerHTML};
/* the page: group title + tab bar */
function hubBadge(v){try{if(v==='sqReview')return sqRows('sqReview').filter(SQ_OPEN).length;if(v==='ecommerce')return(db.ecomQueue||[]).filter(q=>!q.internalOrder&&(typeof canUseEcomChannel!=='function'||canUseEcomChannel(q.channel))).length}catch(e){}return 0}
function hubTabsHTML(v){const tabs=hubTabsOf(v);if(tabs.length<2)return'';
 return`<div class="hub-tabs orderTabs" role="tablist" aria-label="${esc(t(hubDef(v)[1]))}">${tabs.map(x=>{const c=hubBadge(x);return`<button type="button" role="tab" data-hub-tab="${x}" class="${x===v?'selected':''}" aria-selected="${x===v}">${esc(t('hubT_'+x))}${c?` <b>${n(c)}</b>`:''}${HUB_PH2.includes(x)?phTag(3):phaseOf(tabs[0])===1&&phaseOf(x)>1?phTag(phaseOf(x)):''}</button>`}).join('')}</div>`}
function hubDecorate(){const d=hubDef(view);if(!d||!session||hubTabsOf(view).length<2)return;const title=t(d[1]);
 const h1=document.querySelector('.content .pagehead h1, .sup .pagehead h1, main h1');if(h1&&!h1.dataset.hub){const tn=[...h1.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(tn)tn.textContent=title;else h1.insertAdjacentText('afterbegin',title);h1.dataset.hub='1'}
 document.querySelectorAll('.c5-crumb b, main header > .muted b').forEach(cb=>{cb.textContent=title});
 if(document.querySelector('[data-hub-tab]'))return;const html=hubTabsHTML(view);if(!html)return;
 const head=document.querySelector('.content > .pagehead')||(h1&&h1.closest('.pagehead,.sup-head,header'));if(head)head.insertAdjacentHTML('afterend',html)}
const hubRender=render;render=function(){const r=hubRender.apply(this,arguments);try{hubDecorate()}catch(e){console.warn('hub',e)}return r};
if(window.Supply){const hubAr=Supply.afterRender;Supply.afterRender=function(){const r=hubAr?hubAr.apply(this,arguments):undefined;try{hubDecorate()}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-hub-tab]');if(!b)return;e.preventDefault();const v=b.dataset.hubTab;if(v===view)return;if(navigate(v)!==false)render()});
/* ⓘ: the how-to of a grouped page names its tabs first */
Object.assign(dict.th,{hubHelp:'หน้านี้รวม {t} — สลับด้วย Tab ใต้ชื่อหน้า'});Object.assign(dict.en,{hubHelp:'This page holds {t} — switch with the tabs under the title'});
if(typeof hpHTML==='function'){const hubHp=hpHTML;hpHTML=function(v){const h=hubHp(v),tabs=hubTabsOf(v);if(!h||tabs.length<2)return h;return h.replace('<ol>',`<ol><li>${esc(tp('hubHelp',{t:tabs.map(x=>t('hubT_'+x)).join(' · ')}))}</li>`)}}
