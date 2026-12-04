/* ops-o2c.js — v1.9.4 · Order to Cash menu (asked 4 Dec 2026)
   1. "＋ สร้างออเดอร์" is the first entry of Order to Cash (the order entry page: PO · TT · proof · non-sale), so anyone who may open an order sees it at once.
   2. The free-goods page ("ส่งของไม่คิดเงิน") leaves the app; each of its parts moves to where the same work already lives:
      request a Tester / KOL / Affiliate shipment → ＋ สร้างออเดอร์ (mode "ไม่คิดเงิน") · the request list → คำสั่งซื้อ, filter "ประเภทออเดอร์ = ไม่คิดเงิน"
      (roles without the orders page see "รายการที่คุณสร้างล่าสุด" under the entry page) · approve a shipment → คิวตรวจสอบ tab "ไม่คิดเงิน" (as before) ·
      set / approve the monthly non-sale quota → Quota page tab "Quota ไม่คิดเงิน" (Marcom lead, who has no Quota page, approves KOL quota in คิวตรวจสอบ).
      Old links (#nonsale, navigate('nonsale')) land on the right one of these for the role.
   3. Data management: "ทบทวนสถานะสินค้า" (sqReview) and "ข้อมูลไม่ครบ" (sqData) leave งาน Supply and sit next to the product master. */
Object.assign(dict.th,{o2cNew:'สร้างออเดอร์',o2cMine:'รายการที่คุณสร้างล่าสุด',o2cMineNone:'ยังไม่มีรายการที่คุณสร้าง',o2cMineAll:'ดูทั้งหมดในคำสั่งซื้อ →',
 o2cNsQPend:'Quota ไม่คิดเงิน · รออนุมัติ',o2cNsQNote:'ตั้ง Quota ไม่คิดเงินรายเดือนที่นี่ (Admin · Sales Director · Sales Admin) · Tester อนุมัติโดย Sales Director · KOL / Affiliate อนุมัติโดยหัวหน้า Marcom · ใช้ตัวเลขชุดเดียวกับตอนสร้างออเดอร์ไม่คิดเงิน',
 o2cNsQRead:'ดูอย่างเดียว · ตั้งและอนุมัติโดย Sales Director / หัวหน้า Marcom',o2cWhen:'สร้างเมื่อ',o2cWhat:'รายการ'});
Object.assign(dict.en,{o2cNew:'Create order',o2cMine:'Your latest orders',o2cMineNone:'Nothing created by you yet',o2cMineAll:'See all in Orders →',
 o2cNsQPend:'Non-sale quota · waiting for approval',o2cNsQNote:'Set the monthly non-sale quota here (Admin · Sales Director · Sales Admin) · Tester is approved by the Sales Director · KOL / Affiliate by the Marcom lead · the same numbers the non-sale order uses',
 o2cNsQRead:'Read-only · set and approved by the Sales Director / Marcom lead',o2cWhen:'Created',o2cWhat:'Items'});

/* ---------------------------------------------------------------- 1 · menu: ＋ สร้างออเดอร์ first · no free-goods page */
/* v1.9.6 · OMS order: คำสั่งซื้อ · ＋ สร้างออเดอร์ · PO Ticket · Shipping, then the rest as before */
const O2C_HEAD=['orders','orderEntry','poTicket','workQueue'];
(()=>{const g=CR4_NAV.find(x=>x[0]==='o2c');if(g)g[2].splice(0,g[2].length,...O2C_HEAD,...g[2].filter(v=>v!=='nonsale'&&!O2C_HEAD.includes(v)))})();
/* v1.9.6 · "จัดส่งและส่งมอบ" / "Fulfilment & handover" is called Shipping everywhere (menu · H1 · breadcrumb · "→ page" buttons · tooltips) */
cr6RenameAll(dict.th,[['จัดส่งและส่งมอบ','Shipping']]);cr6RenameAll(dict.en,[['Fulfilment & handover','Shipping'],['Fulfilment &amp; handover','Shipping']]);
if(window.I18N&&I18N.dicts){const D=I18N.dicts();cr6RenameAll(D.TH,[['จัดส่งและส่งมอบ','Shipping']]);cr6RenameAll(D.EN,[['Fulfilment & handover','Shipping']])}
{const i=OPS_VIEWS_CR6.indexOf('nonsale');if(i>=0)OPS_VIEWS_CR6.splice(i,1);if(!OPS_VIEWS_CR6.includes('orderEntry'))OPS_VIEWS_CR6.push('orderEntry')}
const o2cWsNav=workspaceNav;workspaceNav=function(){let h=o2cWsNav();if(session&&workCanVisit('orderEntry')&&!h.includes('data-view="orderEntry"'))h=`<button data-view="orderEntry"><span>＋</span>${esc(t('o2cNew'))}</button>`+h;return h};
const o2cVisit=workCanVisit;workCanVisit=function(v){if(v==='nonsale')return false;return o2cVisit(v)};   // the page is gone — every "go to free goods" button disappears with it
function o2cNsHome(){
 if(workCanVisit('orders')){ofbState('orders').kind='nonsale';if(typeof cr4SetOrderTab==='function')cr4SetOrderTab('all');return'orders'}
 if(workCanVisit('orderEntry')&&jeModes().includes('ns')){jeFresh('ns');return'orderEntry'}
 if(workCanVisit('reviewQueue')&&cr7RqTabs().includes('nonsale')){cr7RqTab='nonsale';return'reviewQueue'}
 return'overview'}
const o2cNav=navigate;navigate=function(v,...rest){if(v==='nonsale'&&session)v=o2cNsHome();return o2cNav(v,...rest)};
window.addEventListener('hashchange',()=>{if(/^#nonsale(\?.*)?$/.test(location.hash)&&session){navigate('nonsale');try{history.replaceState(null,'',location.pathname+location.search+'#'+view)}catch{}}});
/* after "create": back to the orders list — a role without it (Marcom) stays on the entry page, the new order opens in the drawer and heads "your latest orders" */
jeDone=function(r){if(!r.ok)return toast(t(r.error));const id=r.order.id,mode=JE.mode;jeFresh(mode);const to=workCanVisit('orders')?'orders':'orderEntry';
 navigate(to);toast(tp('jeDone',{id})+(r.warn?' · ⚠ '+t(r.warn):''));if(typeof cr6OrderDrawer==='function')cr6OrderDrawer(id)};

/* 2a · the request list = คำสั่งซื้อ with the existing filter "ประเภทออเดอร์ = ไม่คิดเงิน" (cr7KindF, CR-07) */
if(OFB_DEF.orders.kind==null)OFB_DEF.orders.kind='all';if(OFB.orders&&OFB.orders.kind==null)OFB.orders.kind='all';

/* ---------------------------------------------------------------- 2b · order entry: "your latest orders" (the request list Marcom had on the free-goods page) */
function o2cMadeByMe(o){const e=(o.events||[]).find(x=>x.key==='cr7EvCreated')||(o.events||[])[0];if(!e||!session)return false;return e.actorId?e.actorId===cr7Uid():e.actor===session.role}
function o2cMine(){return db.orders.filter(o=>canAccessOrder(o)&&o2cMadeByMe(o)).sort((a,b)=>(b.time||0)-(a.time||0))}
function o2cMinePanel(){const all=o2cMine(),rows=all.slice(0,8);
 const next=o=>{const p=orderActionPlan(o);return p.action&&p.allowed?`<button type="button" class="primary" data-cr7-next="${esc(o.id)}" data-act="${p.action}">${t(p.label)}</button>`:p.label?`<span class="c5-wait">${t(p.label)}</span>`:''};
 const what=o=>{const ls=getOrderLines(o);return ls.slice(0,2).map(l=>`${esc(l.sku)} × ${n(l.qty)}`).join('<br>')+(ls.length>2?`<br><small>+${ls.length-2}</small>`:'')};
 return`<section class="panel o2c-mine" data-o2c-mine><div class="panelhead"><h2>${t('o2cMine')}${all.length?` <span class="pill">${n(all.length)}</span>`:''}</h2>${all.length&&workCanVisit('orders')?`<button type="button" class="quiet" data-o2c-mine-all="1">${t('o2cMineAll')}</button>`:''}</div>
  ${rows.length?opsTable([t('orderNo'),t('customer'),t('o2cWhat'),t('o2cWhen'),t('ordNext')],rows.map(o=>`<tr data-o2c-mine-row="${esc(o.id)}"><td><button type="button" class="linkish" data-hm-order="${esc(o.id)}">${esc(o.id)}</button><br>${cr7StageChip(o)} ${cr7IsNs(o)?`<span class="pill" data-cr7-ns="${esc(o.nsType||'')}">🎁 ${esc(t('cr7Ns_'+o.nsType))}</span>${o.prBox?' <span class="pill warn" data-cr7-prbox>📦 PR Box</span>':''}`:''} ${cr7FlagChips(o)}</td><td>${esc(o.customer||'')}<small>${esc((partner(o.partner)||{}).name||'')}</small></td><td>${what(o)}</td><td>${fmtDate(o.time)}</td><td>${next(o)}</td></tr>`)):`<div class="panelbody"><div class="empty">${t('o2cMineNone')}</div></div>`}</section>`}
const o2cPage=page;page=function(){const h=o2cPage();if(view==='orderEntry'&&session&&workCanVisit('orderEntry'))return h+o2cMinePanel();
 if(view==='reviewQueue'&&session&&workCanVisit('reviewQueue')&&cr7RqTab==='nonsale')return o2cNsQPendPanel()+h;return h};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-o2c-mine-all]');if(!b)return;e.preventDefault();ofbState('orders').kind='all';if(typeof cr4SetOrderTab==='function')cr4SetOrderTab('all');if(navigate('orders')!==false)render()});

/* ---------------------------------------------------------------- 2c · non-sale quota: set + approve on the Quota page (tab) · KOL approval for the Marcom lead in คิวตรวจสอบ */
function o2cNsQuotaSection(){const tpl=document.createElement('template');tpl.innerHTML=cr7NsPage();const s=tpl.content.querySelector('[data-cr7-ns-quota]');if(!s)return'';
 const p=s.querySelector('.panelbody p.small');if(p)p.textContent=t(cr7NsCanSet()?'o2cNsQNote':'o2cNsQRead');s.setAttribute('data-cr7-nstab','');return s.outerHTML}
const o2cNsTab=cr7NsTabPage;cr7NsTabPage=function(){if(!cr7NsCanSee())return o2cNsTab().replace(/<p class="small">[\s\S]*?<\/p>/,`<p class="small">${esc(t('o2cNsQRead'))}</p>`);return o2cNsQuotaSection()||o2cNsTab()};
function o2cNsQPendPanel(){const P=cr7NsQuota().filter(q=>q.status==='pending'&&cr7NsCanOkQuota(q.type));if(!P.length)return'';
 return`<section class="panel" data-o2c-nsq-pend><div class="panelhead"><h2>${t('o2cNsQPend')} <span class="pill warn">${n(P.length)}</span></h2></div>${opsTable([t('cr7NsType'),'SKU',t('cr7NsQty'),L('เดือน','Month'),t('actions')],P.map(q=>`<tr data-cr7-ns-q="${esc(q.type+'|'+q.sku)}"><td>${t('cr7Ns_'+q.type)}</td><td><b>${esc(q.sku)}</b></td><td class="num">${n(q.qty)}</td><td>${esc(q.month||'')}</td><td>${q.by!==cr7Uid()?`<button type="button" class="primary" data-cr7-ns-qok="${esc(q.id)}">${t('cr7NsApproveQ')}</button> <button type="button" data-cr7-ns-qno="${esc(q.id)}">${t('cr7NsRejectQ')}</button>`:`<span class="c5-wait">${t('cr7NsSelf')}</span>`}</td></tr>`))}</section>`}

/* ---------------------------------------------------------------- 3 · Data management: product status review + incomplete data next to the product master */
(()=>{const sw=CR4_NAV.find(x=>x[0]==='swork'),dg=CR4_NAV.find(x=>x[0]==='data');if(!dg)return;
 if(sw)sw[2].splice(0,sw[2].length,...sw[2].filter(v=>v!=='sqReview'&&v!=='sqData'));
 const v=dg[2].filter(x=>x!=='sqReview'&&x!=='sqData'),i=v.indexOf('catalog');v.splice(i<0?0:i+1,0,'sqReview','sqData');dg[2].splice(0,dg[2].length,...v)})();
SQ_GROUPS.splice(0,SQ_GROUPS.length);   // งาน Supply is 3 pages now (stock · count · expiry) — no sub-labels
