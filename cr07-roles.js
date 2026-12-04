/* cr07-roles.js — CR-07a · roles and rights by the Role Matrix (Concept Flow R2). Loaded after cr06-flow.js.
   A1 17 test accounts (+ ceo · salesRep · marcom · marcomLead · Admin Direct) · A2 role names (Sales Director · Admin · Account)
   A3 new function rights on the same fuActions / fuCeiling / fuDefault / audit mechanism (payment.confirm hidden, saved values kept)
   A4 who sees what: Sales TT = own customers (partner.sales) · Direct customers (partner.group 'Direct', made in 07d) only with direct.view
   A5 page gate of the new accounts = CR7_PAGES (07b–07j add their new pages there) · A6 approval limits (db.cr7Approval · G5)
   A7 home cards of the new roles · A8 the 17 × page access table is built by the test (SupUAT.cr07Access) from cr7VisitV16 / workCanVisit.
   The 11 accounts of v1.6 keep every page and right (HC-2) — only Direct customers are hidden from those without direct.view. */

/* ---------------------------------------------------------------- A1 · roles and accounts */
const CR7_REPS=[{id:'sales-mt',group:'MT',name:'Sales MT'},{id:'sales-tt',group:'TT',name:'Sales TT (Sales A)',sales:'Sales A'}];   // 5.3: Sales TT test = "Sales A" (A08 Dealer)
const CR7_NEW=[{id:'ceo',role:'ceo',name:'CEO'},{id:'sales-mt',role:'salesRep',group:'MT',name:'Sales MT'},{id:'sales-tt',role:'salesRep',group:'TT',name:'Sales TT (Sales A)'},
 {id:'sa-direct',role:'salesAdmin',group:'Direct',name:'Admin · Direct'},{id:'marcom',role:'marcom',name:'Marcom'},{id:'marcom-lead',role:'marcomLead',name:'หัวหน้า Marcom'}];
roles.splice(roles.indexOf('director')+1,0,'ceo');roles.splice(roles.indexOf('salesAdmin'),0,'salesRep');roles.splice(roles.indexOf('salesAdmin')+1,0,'marcom','marcomLead');
CR7_NEW.forEach(p=>{if(!fuProfiles.some(x=>x.id===p.id))fuProfiles.push(Object.assign({},p))});
function cr7Rep(){return session?.role==='salesRep'?CR7_REPS.find(u=>u.id===session.userId)||null:null}
function cr7IsDirect(p){return !!p&&p.group==='Direct'}
function cr7As(role,f){const s=session;session=Object.assign({},s,{role,userId:'role-'+role});try{return f()}finally{session=s}}   // CEO = the Sales Director's pages (read + approve)

const cr7SalesProfilesBefore=orgSalesProfiles;orgSalesProfiles=function(){return cr7SalesProfilesBefore().map(u=>Object.assign({},u,{name:String(u.name).replace('Sales Admin','Admin')})).concat([{id:'sa-direct',name:'Admin · Direct',managerId:null,group:'Direct'}])};
const cr7GroupBefore=orgSessionGroup;orgSessionGroup=function(){return session?.role==='salesRep'?(cr7Rep()?.group||null):cr7GroupBefore()};
const cr7PartnerGroupBefore=orgPartnerGroup;orgPartnerGroup=function(p){return cr7IsDirect(p)?'Direct':cr7PartnerGroupBefore(p)};
const cr7FuKeyBefore=fuKey;fuKey=function(){return session?.role==='salesRep'?session.userId:session?.role==='marcomLead'?'marcom-lead':cr7FuKeyBefore()};
const cr7ActorBefore=stockActorName;stockActorName=function(){return cr7Rep()?.name||(session?.role==='marcomLead'?t('marcomLead'):cr7ActorBefore())};

const cr7LoginBefore=login;login=function(){cr7LoginBefore();const role=$('#loginRole'),row=$('#managerLoginRow'),btn=$('#login');if(!role||!row||!btn)return;
 const change=role.onchange;role.onchange=()=>{change&&change();if(role.value==='salesRep'){row.style.display='block';row.innerHTML=`<label>${t('orgProfile')}<select id="managerLoginUser">${CR7_REPS.map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join('')}</select></label>`}};role.onchange();
 const click=btn.onclick;btn.onclick=()=>{if(role.value!=='salesRep')return click();const uid=$('#managerLoginUser')?.value;if(!CR7_REPS.some(u=>u.id===uid))return;session={role:'salesRep',userId:uid,started:Date.now()};stockAudit('demoSso',stockActorName());selectedOrderId=null;view='overview';render();window.scrollTo(0,0)}};

/* ---------------------------------------------------------------- A2 · role names (Director → Sales Director · Sales Admin → Admin · ERP → Account) */
(function(){const rn=(s,L)=>typeof s!=='string'?s:s.replace(/Sales Admins/g,'Admins').replace(/Sales Admin/g,'Admin').replace(/ทีม ERP/g,'Account (บัญชี)').replace(/ERP team/g,'Account').replace(/(?<!Sales )\bDirector\b(?!s)/g,'Sales Director');
 ['th','en'].forEach(L=>Object.keys(dict[L]).forEach(k=>{dict[L][k]=rn(dict[L][k],L)}));
 const nm={director:'Sales Director',finance:'Account (บัญชี)'};fuProfiles.forEach(p=>{if(nm[p.id])p.name=nm[p.id];if(p.role==='salesAdmin')p.name=String(p.name).replace('Sales Admin','Admin')})})();
Object.assign(dict.th,{director:'Sales Director · ย้ายสต็อกทันที',ceo:'CEO · อ่าน + อนุมัติเกินวงเงิน',salesRep:'Sales · พนักงานขาย',marcom:'Marcom',marcomLead:'หัวหน้า Marcom',
 cr7Rights:'สิทธิ์รายฟังก์ชัน',cr7Limits:'วงเงินอนุมัติ',cr7G_order:'ออเดอร์',cr7G_review:'ตรวจ / อนุมัติ',cr7G_quota:'Quota',cr7G_ship:'จัดส่ง',cr7G_return:'คืนสินค้า',cr7G_system:'ระบบ',cr7G_supply:'Supply Planning',
 cr7LimitCancel:'ยกเลิก IV / CN / RMA: Sales Manager อนุมัติได้ไม่เกิน (บาท) · เกินต้องมี Sales Director',cr7LimitDirect:'ราคา Direct ต่ำกว่า Price List เกิน (%) ต้องมี Sales Director',cr7LimitOverride:'Override Quota อนุมัติโดย',
 cr7LimitOvDir:'Sales Director',cr7LimitOvCeo:'Sales Director หรือ CEO',cr7LimitSave:'บันทึกวงเงิน',cr7LimitSaved:'บันทึกวงเงินอนุมัติแล้ว',cr7LimitNote:'มีผลกับคำขอใหม่ · คำขอที่ส่งแล้วใช้วงเงิน ณ ตอนส่ง',cr7LimitEvent:'แก้วงเงินอนุมัติ',cr7LimitBad:'วงเงินไม่ถูกต้อง',
 cr7NoAccess:'ไม่มีสิทธิ์แก้วงเงินอนุมัติ',cr7H_myOrders:'ออเดอร์ของฉัน',cr7H_myReturns:'คืนสินค้า',cr7H_consign:'รอตรวจฝากขาย',cr7H_consignSub:'คิวตรวจเริ่มใช้ใน 07d',cr7H_nonsale:'คำขอไม่คิดเงิน',cr7H_nonsaleSub:'ส่งของไม่คิดเงินเริ่มใช้ใน 07f',
 cr7H_nsQuota:'Quota ไม่ขาย',cr7H_nsQuotaSub:'เริ่มใช้ใน 07j',cr7H_direct:'ออเดอร์ Direct',cr7DirectHidden:'Direct (ซ่อนรายละเอียด)'});
Object.assign(dict.en,{director:'Sales Director · Immediate stock override',ceo:'CEO · read + approve over limits',salesRep:'Sales · sales rep',marcom:'Marcom',marcomLead:'Marcom lead',
 cr7Rights:'Function rights',cr7Limits:'Approval limits',cr7G_order:'Orders',cr7G_review:'Review / approve',cr7G_quota:'Quota',cr7G_ship:'Delivery',cr7G_return:'Returns',cr7G_system:'System',cr7G_supply:'Supply Planning',
 cr7LimitCancel:'Cancel IV / CN / RMA: Sales Manager may approve up to (THB) · above needs the Sales Director',cr7LimitDirect:'Direct price below the price list by more than (%) needs the Sales Director',cr7LimitOverride:'Quota override approved by',
 cr7LimitOvDir:'Sales Director',cr7LimitOvCeo:'Sales Director or CEO',cr7LimitSave:'Save limits',cr7LimitSaved:'Approval limits saved',cr7LimitNote:'Applies to new requests · sent requests keep the limit of their time',cr7LimitEvent:'Approval limits changed',cr7LimitBad:'Invalid limit',
 cr7NoAccess:'No right to change approval limits',cr7H_myOrders:'My orders',cr7H_myReturns:'Returns',cr7H_consign:'Consignment to review',cr7H_consignSub:'Review queue starts in 07d',cr7H_nonsale:'Non-sale requests',cr7H_nonsaleSub:'Non-sale shipments start in 07f',
 cr7H_nsQuota:'Non-sale quota',cr7H_nsQuotaSub:'Starts in 07j',cr7H_direct:'Direct orders',cr7DirectHidden:'Direct (details hidden)'});

/* ---------------------------------------------------------------- A3 · new rights — the same ceiling / default / audit mechanism */
const CR7_RIGHTS={   // ceil = the most a Sales Director may grant · def = on out of the box (table of 07a) · admin keeps every right (as before)
 'order.create':{l:['สร้างออเดอร์ / คำขอ','Create orders / requests'],g:'order',ceil:p=>['salesRep','salesAdmin','manager','director','marcom'].includes(p.role)},
 'draft.submit':{l:['สร้าง Draft IV / SO / TS + Submit','Create Draft IV / SO / TS and submit'],g:'order',ceil:p=>['salesAdmin','director'].includes(p.role)},
 'po.approve':{l:['Approve PO ใน PO Ticket','Approve PO in PO Ticket'],g:'review',ceil:p=>p.role==='director'||(['salesAdmin','manager'].includes(p.role)&&p.group==='MT'),def:p=>p.role==='salesAdmin'&&p.group==='MT'},
 'iv.review':{l:['บัญชีตรวจก่อนออก IV · ออก IV · ออก CN','Account review before IV · issue IV · issue CN'],g:'review',ceil:p=>p.role==='finance'},
 'consign.review':{l:['ตรวจ / Approve Draft SO ฝากขาย','Review / approve consignment Draft SO'],g:'review',ceil:p=>p.role==='director'||(['salesRep','manager'].includes(p.role)&&p.group==='MT'),def:p=>p.role==='salesRep'&&p.group==='MT'},
 'direct.view':{l:['เห็นออเดอร์ / ลูกค้า / ราคา Direct','See Direct orders / customers / prices'],g:'review',ceil:p=>['director','ceo','finance'].includes(p.role)||(p.role==='salesAdmin'&&p.group==='Direct')},
 'direct.price':{l:['อนุมัติราคา Direct','Approve Direct prices'],g:'review',ceil:p=>['director','ceo'].includes(p.role),def:p=>p.role==='director'},
 'nonsale.approve.tester':{l:['อนุมัติ Tester (ไม่คิดเงิน)','Approve testers (non-sale)'],g:'review',ceil:p=>['manager','director'].includes(p.role),def:p=>p.role==='manager'},
 'nonsale.approve.kol':{l:['อนุมัติ KOL / Affiliate (ไม่คิดเงิน)','Approve KOL / affiliate (non-sale)'],g:'review',ceil:p=>['marcomLead','director'].includes(p.role),def:p=>p.role==='marcomLead'},
 'cancel.approve':{l:['อนุมัติยกเลิกหลังมีเอกสาร','Approve cancellation after documents'],g:'return',ceil:p=>['manager','director','ceo'].includes(p.role),def:p=>['manager','director'].includes(p.role)},
 'rma.approve':{l:['อนุมัติ RMA (คืนสินค้า)','Approve RMA (returns)'],g:'return',ceil:p=>['manager','director','ceo'].includes(p.role),def:p=>['manager','director'].includes(p.role)},
 'quota.allocate':{l:['ร่าง / อนุมัติ Quota รายเดือน','Draft / approve monthly quota'],g:'quota',ceil:p=>['planner','director','ceo'].includes(p.role)},
 'quota.batch':{l:['โยก Quota ในช่องทาง (Batch)','Move quota within a channel (batch)'],g:'quota',ceil:p=>['manager','director'].includes(p.role)},
 'quota.batch.cross':{l:['โยก Quota ข้ามช่องทาง','Move quota across channels'],g:'quota',ceil:p=>p.role==='director'},
 'approval.settings':{l:['ตั้งวงเงินอนุมัติ (G5) และเงื่อนไข Online (G6)','Set approval limits (G5) and Online rules (G6)'],g:'system',ceil:p=>p.role==='director',def:p=>p.role==='director'}
};
Object.entries(CR7_RIGHTS).forEach(([a,r])=>{fuActions[a]=r.l});
const CR7_HIDDEN_RIGHTS=['payment.confirm'];   // 07a: no payment step any more — not shown on the rights page, saved values kept
const cr7CeilBefore=fuCeiling;fuCeiling=function(p,a){if(!p)return false;const R=CR7_RIGHTS[a];if(R)return p.role==='admin'||R.ceil(p);
 if(p.role==='ceo')return String(a).startsWith('supply.')?['supply.view','supply.export','supply.approve.quota','supply.approve.po'].includes(a):['orders.view','operations.view','reports.view','reports.export','orders.export','operations.export','audit.export'].includes(a);
 if(['salesRep','marcom','marcomLead'].includes(p.role))return ['orders.view','reports.view'].includes(a)||(p.role==='salesRep'&&['quota.check','quota.request'].includes(a));
 return cr7CeilBefore(p,a)};
const cr7DefBefore=fuDefault;fuDefault=function(p,a){if(!p)return false;const R=CR7_RIGHTS[a];if(R)return fuCeiling(p,a)&&(p.role==='admin'||!R.def||R.def(p));
 if(['ceo','salesRep','marcom','marcomLead'].includes(p.role))return fuCeiling(p,a)&&!(String(a).startsWith('supply.approve'));
 return cr7DefBefore(p,a)};

/* ---------------------------------------------------------------- A4 · who sees which customer */
const cr7VisibleBefore=visiblePartner;visiblePartner=function(p){if(!p||!session)return false;const r=session.role;
 if(r==='salesRep'){const me=cr7Rep();return !!me&&workIdentityValid()&&orgPartnerGroup(p)===me.group&&(!me.sales||p.sales===me.sales)}
 if(r==='marcom'||r==='marcomLead')return false;   // no customer data · their pages come in 07f / 07j
 if(r==='salesAdmin'&&orgSessionGroup()==='Direct')return workIdentityValid()&&cr7IsDirect(p);
 if(r==='ceo')return workIdentityValid()&&(!cr7IsDirect(p)||fuCan('direct.view'));
 if(cr7IsDirect(p)&&r!=='warehouse'&&!fuCan('direct.view'))return false;   // warehouse still picks / packs Direct orders (money is hidden for warehouse already)
 return cr7VisibleBefore(p)};

/* ---------------------------------------------------------------- A5 · page gate — table 07a-1 (new accounts) · the 11 accounts of v1.6 unchanged */
const CR7_PAGES={
 'sales-mt':['overview','orders','payments','shipping','returns','customers','allocation','access'],
 'sales-tt':['overview','orders','payments','shipping','returns','customers','access'],
 'sa-direct':['overview','orders','payments','shipping','workQueue','returns','customers','documents','access'],
 marcom:['overview','access'],'marcom-lead':['overview','access']
};   // 'access' = own account + sign out · PO Ticket / review queue / non-sale / non-sale quota pages join here in 07d / 07f / 07j
const cr7VisitV16=workCanVisit;
workCanVisit=function(v){if(!session)return cr7VisitV16(v);const r=session.role;
 if(r==='ceo')return workIdentityValid()&&cr7As('director',()=>cr7VisitV16(v));
 const key=r==='salesRep'?session.userId:r==='marcomLead'?'marcom-lead':r==='marcom'?'marcom':(r==='salesAdmin'&&orgSessionGroup()==='Direct')?'sa-direct':null;
 if(key)return workIdentityValid()&&(CR7_PAGES[key]||[]).includes(v);
 return cr7VisitV16(v)};

/* ---------------------------------------------------------------- A6 · approval limits (G5) */
const CR7_LIMIT_DEF={cancelMgrMax:50000,directDiscMax:0,overrideBy:'director'};
function cr7Limits(){return Object.assign({},CR7_LIMIT_DEF,db.cr7Approval||{})}
/** who must approve: kind 'cancel' | 'cn' | 'rma' (amount THB) · 'directPrice' (discount % below the price list) · 'quotaOverride' → roles, read at request time */
function cr7ApprovalNeed(kind,value=0){const L=cr7Limits();if(['cancel','cn','rma'].includes(kind))return Number(value)<=L.cancelMgrMax?['manager']:['manager','director'];
 if(kind==='directPrice')return Number(value)>L.directDiscMax?['director']:[];if(kind==='quotaOverride')return L.overrideBy==='ceo'?['director','ceo']:['director'];return['director']}
function cr7SetLimits(next){if(!fuCan('approval.settings'))return{ok:false,error:'cr7NoAccess'};if(typeof opsCheck==='function'&&opsCheck())return opsResult(opsCheck());
 const before=cr7Limits(),after={cancelMgrMax:Math.round(Number(next.cancelMgrMax)),directDiscMax:Number(next.directDiscMax),overrideBy:next.overrideBy==='ceo'?'ceo':'director'};
 if(!Number.isFinite(after.cancelMgrMax)||after.cancelMgrMax<0||!Number.isFinite(after.directDiscMax)||after.directDiscMax<0||after.directDiscMax>100)return{ok:false,error:'cr7LimitBad'};
 if(JSON.stringify(before)===JSON.stringify(after))return{ok:true,already:true};db.cr7Approval=after;opsAudit('cr7LimitEvent','G5',[],JSON.stringify(before),JSON.stringify(after));persist();return{ok:true}}

/* access page: rights in groups (payment.confirm hidden) + approval-limit tab */
let cr7AccessTab='rights';
const CR7_GROUP_OF=a=>CR7_RIGHTS[a]?.g||(a.startsWith('supply.')?'supply':['orders.view','order.edit','orders.export','ecom.manage'].includes(a)?'order':['erp.receive','so.submit','so.retry','so.cancel','stock.issue.approve'].includes(a)?'review':a.startsWith('quota.')?'quota':['operations.view','case.manage','handover.create','handover.confirm','wms.receive','operations.export'].includes(a)?'ship':'system');
function cr7RightsSection(){const can=fuCan('permissions.manage'),p=fuProfiles.find(x=>x.id===(can?fuProfile:fuKey()))||fuProfiles[0];
 const row=a=>{const label=fuActions[a];return`<tr><td>${esc(label[lang==='th'?0:1])}</td><td><input type="checkbox" aria-label="${esc(label[lang==='th'?0:1])}" data-fu-permission="${a}" data-profile="${p.id}" ${(db.functionPermissions?.[p.id]?.[a]??fuDefault(p,a))?'checked':''} ${can&&fuCeiling(p,a)&&a!=='permissions.manage'?'':'disabled'}></td></tr>`};
 const acts=Object.keys(fuActions).filter(a=>!CR7_HIDDEN_RIGHTS.includes(a));
 return`<section class="panel" data-cr7-rights><div class="panelhead"><h2>${t('fuPermissions')}</h2></div><div class="panelbody"><p>${t('fuCeiling')}</p><select id="fuProfile" aria-label="${t('fuPermissions')}">${(can?fuProfiles:[p]).map(x=>`<option value="${x.id}" ${x.id===p.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>`+
  ['order','review','quota','ship','return','system','supply'].map(g=>{const list=acts.filter(a=>CR7_GROUP_OF(a)===g);return list.length?`<h3 class="cr7-rgroup" data-cr7-group="${g}">${t('cr7G_'+g)}</h3>`+opsTable([t('actions'),t('scope')],list.map(row)):''}).join('')+`</section>`}
function cr7LimitsSection(){const L=cr7Limits(),can=fuCan('approval.settings'),dis=can?'':'disabled';
 return`<section class="panel" data-cr7-limits><div class="panelhead"><h2>${t('cr7Limits')}</h2></div><div class="panelbody"><p class="muted">${t('cr7LimitNote')}</p>
  <label>${t('cr7LimitCancel')}<input type="number" min="0" step="1000" data-cr7-limit="cancelMgrMax" value="${L.cancelMgrMax}" ${dis}></label>
  <label>${t('cr7LimitDirect')}<input type="number" min="0" max="100" step="0.5" data-cr7-limit="directDiscMax" value="${L.directDiscMax}" ${dis}></label>
  <label>${t('cr7LimitOverride')}<select data-cr7-limit="overrideBy" ${dis}><option value="director" ${L.overrideBy==='director'?'selected':''}>${t('cr7LimitOvDir')}</option><option value="ceo" ${L.overrideBy==='ceo'?'selected':''}>${t('cr7LimitOvCeo')}</option></select></label>
  ${can?`<div class="tools"><button type="button" class="primary" data-cr7-limit-save>${t('cr7LimitSave')}</button></div>`:`<p class="muted">${t('cr7NoAccess')}</p>`}</div></section>`}
const cr7AccessBefore=governanceAccessPage;governanceAccessPage=function(){let h=String(cr7AccessBefore()).replace(/Sales Admin/g,'Admin').replace(/(^|[^ ])Director →/g,'$1Sales Director →');
 const i=h.indexOf(`<h2>${t('fuPermissions')}</h2>`);if(i<0)return h;const a=h.lastIndexOf('<section',i),b=h.indexOf('</section>',i)+10;
 const showLimits=fuCan('approval.settings')||fuCan('permissions.manage');
 const tabs=showLimits?`<div class="work-family-tabs cr7-acctabs" role="tablist">${['rights','limits'].map(k=>`<button type="button" role="tab" data-cr7-acctab="${k}" class="${cr7AccessTab===k?'active':''}" aria-selected="${cr7AccessTab===k}">${t(k==='rights'?'cr7Rights':'cr7Limits')}</button>`).join('')}</div>`:'';
 const body=showLimits&&cr7AccessTab==='limits'?cr7LimitsSection():cr7RightsSection();
 return h.slice(0,a)+tabs+body+h.slice(b)};
document.addEventListener('click',e=>{const tb=e.target.closest?.('[data-cr7-acctab]');if(tb){cr7AccessTab=tb.dataset.cr7Acctab;render();return}
 if(e.target.closest?.('[data-cr7-limit-save]')){const v={};document.querySelectorAll('[data-cr7-limit]').forEach(x=>v[x.dataset.cr7Limit]=x.value);const r=cr7SetLimits(v);if(typeof toast==='function')toast(r.ok?t('cr7LimitSaved'):t(r.error||'cr7LimitBad'));render()}});

/* ---------------------------------------------------------------- A7 · home of the new roles (CR-04 home · same cards, own numbers) */
const cr7HomeBefore=homeData;homeData=function(profile){const P=profile||hmProfile();
 if(P.role==='ceo'){const D=cr7As('director',()=>cr7HomeBefore(Object.assign({},P,{role:'director'})));D.profile=P;return D}
 const D=cr7HomeBefore(P),C=(id,label,value,sub,go)=>D.pulse.push({id,label,value,sub,go,sup:false}),os=scopedOrders().filter(o=>typeof liveOrder!=='function'||liveOrder(o));
 const rets=(db.returns||[]).filter(x=>visiblePartner(partner(x.partner))&&!['credited','rejected'].includes(x.status)).length;
 if(P.role==='salesRep'&&P.group==='TT'){C('myOrders',t('cr7H_myOrders'),n(os.length),t('hmP_count'),'orders');C('myReturns',t('cr7H_myReturns'),n(rets),t('hmP_count'),'returns')}
 else if(P.role==='salesRep'){C('consign',t('cr7H_consign'),'—',t('cr7H_consignSub'),'');const ql=hmQuotaLeft();C('quotaLeft',t('hmP_quotaLeft'),n(ql.qty),tp('hmP_quotaLeftSub',{n:n(ql.skus)}),'allocation')}
 else if(P.role==='marcom'||P.role==='marcomLead'){C('nonsale',t('cr7H_nonsale'),'—',t('cr7H_nonsaleSub'),'');C('nsQuota',t('cr7H_nsQuota'),'—',t('cr7H_nsQuotaSub'),'')}
 else if(P.role==='salesAdmin'&&P.group==='Direct'){D.pulse.length=0;C('direct',t('cr7H_direct'),n(os.length),t('hmP_count'),'orders');C('myReturns',t('cr7H_myReturns'),n(rets),t('hmP_count'),'returns')}
 return D};

/* CEO opens every Supply page the Sales Director opens (table 07a-1) — Supply lists its pages per role */
if(typeof SUP_ROLE_PAGES!=='undefined'&&SUP_ROLE_PAGES.director&&!SUP_ROLE_PAGES.ceo)SUP_ROLE_PAGES.ceo=SUP_ROLE_PAGES.director.slice();

/* A4 · Sales report: someone whose scope covers Direct customers but who lacks direct.view sees Direct as ONE line "Direct (details hidden)"
   (no customer, order or price) · a department account never had Direct in its scope, so it gets no line at all */
let cr7DirectOpen=false;
const cr7VisibleRule=visiblePartner;visiblePartner=function(p){return cr7DirectOpen&&cr7IsDirect(p)?cr7VisibleBefore(p):cr7VisibleRule(p)};
function cr7DirectHiddenTotals(){if(!session||fuCan('direct.view')||session.role==='salesRep'||session.role==='marcom'||session.role==='marcomLead')return null;
 const dx=db.partners.filter(p=>cr7IsDirect(p)&&cr7VisibleBefore(p));if(!dx.length)return null;
 cr7DirectOpen=true;let rows;try{rows=opsReportData().rows.filter(r=>cr7IsDirect(partner(r.o.partner)))}finally{cr7DirectOpen=false}
 return{orders:rows.filter(r=>r.created&&!r.o.virtual).length,gross:rows.reduce((s,r)=>s+r.gross,0),credit:rows.reduce((s,r)=>s+r.credit,0),net:Math.round(rows.reduce((s,r)=>s+r.net,0)*100)/100}}
const cr7ReportBefore=opsReportPage;opsReportPage=function(){const h=cr7ReportBefore(),x=cr7DirectHiddenTotals();if(!x)return h;
 return h+`<section class="panel" data-cr7-direct-line><div class="panelbody"><b>${t('cr7DirectHidden')}</b> · ${t('orders')} ${n(x.orders)} · IV ฿${n(x.gross)} · CN ฿${n(x.credit)} · <b>${L('สุทธิ','Net')} ฿${n(x.net)}</b></div></section>`};
