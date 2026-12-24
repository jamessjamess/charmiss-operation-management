/* ops-title.js — v1.10.4 (asked 5 Dec 2026: "อยากให้ปรับให้ title มีความเป็นทางการขึ้น" · "Phase 1 จะตัดงานที่ คำสั่งซื้อ · สร้างออเดอร์ · PO Ticket ·
   Shipping · คิวตรวจ / อนุมัติ · จัดการสต็อก · จัดการ Quota — ที่เหลือให้ติด Tag Phase 2 ทิ้งไว้")
   · Formal page titles: the page heading (H1) and the breadcrumb use PT below; the menu keeps its short names. hubTitleOf() returns the same
     title, so the CR-06 name check (H1 = breadcrumb = hubTitleOf) still holds. Pages not in PT keep their title.
   · Phase tags on the menu (v1.11.23, 23 Dec 2026: "จัดการ Quota Phase 1 · Tab อื่นที่ไม่มี Tag → Phase 2 · ที่มี Tag Phase 2 → Phase 3"):
     PH1_VIEWS = Phase 1 · PH2_VIEWS = Phase 2 · every other entry = Phase 3. A group whose entries share one phase gets one tag on its header.
     Tagged pages still open as before — the tag only says when the page goes live. */
// v1.10.5 (5 Dec): "การจัดการข้อมูล ควรอยู่ใน Phase 1 ยกเว้น การนำเข้าข้อมูล" — the Data management group joins Phase 1 (with the tabs of its
// grouped pages: สินค้า = catalog + sqReview · ลูกค้า = customers + partners + ecommerce); นำเข้าข้อมูล (supIntake + ccImport) stays Phase 2.
/* v1.11.28 (CR 23 Dec): Phase 1 = what the Quota needs to work · tabs inside a Phase 1 page carry their own tag */
const PH1_VIEWS=['allocation','salesPlan','reviewQueue','quotaData','qProd','qMap','access'];
const PH2_VIEWS=['orders','orderEntry','poTicket','workQueue','sqStock',   // sqStock leaves this list in ops-r10a.js → Phase 3
 'catalog','sqReview','sqData','customers','partners','ecommerce','supSetup','erp'];
const PT={
 th:{orders:'รายการคำสั่งซื้อ',orderEntry:'สร้างคำสั่งซื้อ',poTicket:'ใบสั่งซื้อจากลูกค้า (PO Ticket)',workQueue:'การจัดส่งสินค้า',reviewQueue:'รายการรอตรวจสอบและอนุมัติ',
  sqStock:'จัดการ Stock',sqsCons:'จัดการ Stock',supStock:'จัดการ Stock',sqsLate:'ใบสั่งซื้อ Supplier และใบลดหนี้ (CN)',allocation:'การจัดการ Quota',
  sqCount:'ผลต่างจากการตรวจนับสต็อก',supAnalysis:'การวิเคราะห์เพื่อการวางแผน',supConsign:'สต็อกฝากขาย',supExpiry:'สินค้าเสี่ยงหมดอายุ',supReplen:'การวางแผนการสั่งผลิต',
  supQuota:'Quota เทียบยอดขายจริง',stockoverview:'การเบิกสินค้า',supCalendar:'ใบสั่งซื้อ Supplier และใบลดหนี้ (CN)',supSop:'รอบ S&OP และบันทึกการดำเนินงาน',
  reports:'รายงานยอดขายและคำสั่งซื้อ',supReview:'การทบทวน Supply ประจำเดือน',catalog:'ข้อมูลสินค้า',sqReview:'ข้อมูลสินค้า',sqData:'ข้อมูลหลักที่ไม่ครบถ้วน',
  customers:'ข้อมูลลูกค้าและช่องทางขาย',partners:'ข้อมูลลูกค้าและช่องทางขาย',ecommerce:'ข้อมูลลูกค้าและช่องทางขาย',supIntake:'การนำเข้าข้อมูล',ccImport:'การนำเข้าข้อมูล',
  supSetup:'ข้อมูลและพารามิเตอร์ด้าน Supply',erp:'การเชื่อมต่อระบบ',access:'บัญชีผู้ใช้และสิทธิ์การใช้งาน',audit:'ประวัติการใช้งานระบบ'},
 en:{orders:'Sales Orders',orderEntry:'New Sales Order',poTicket:'Customer Purchase Orders (PO Ticket)',workQueue:'Shipping and Delivery',reviewQueue:'Review and Approval Queue',
  sqStock:'Stock Management',sqsCons:'Stock Management',supStock:'Stock Management',sqsLate:'Supplier Purchase Orders and Credit Notes',allocation:'Quota Management',
  sqCount:'Stock Count Variances',supAnalysis:'Planning Analysis',supConsign:'Consignment Stock',supExpiry:'Expiry Risk',supReplen:'Production Replenishment Planning',
  supQuota:'Quota vs Actual Sales',stockoverview:'Stock Issues',supCalendar:'Supplier Purchase Orders and Credit Notes',supSop:'S&OP Cycle and Action Log',
  reports:'Sales and Order Reports',supReview:'Monthly Supply Review',catalog:'Product Master Data',sqReview:'Product Master Data',sqData:'Incomplete Master Data',
  customers:'Customers and Sales Channels',partners:'Customers and Sales Channels',ecommerce:'Customers and Sales Channels',supIntake:'Data Import',ccImport:'Data Import',
  supSetup:'Supply Data and Parameters',erp:'System Integrations',access:'Users and Permissions',audit:'Audit Log'}};
function ptTitle(v){return(PT[lang]||PT.th)[v]||null}
const ptHubTitle=hubTitleOf;hubTitleOf=function(v){return ptTitle(v)||ptHubTitle(v)};
function ptDecorate(){if(!session)return;const ti=ptTitle(view);if(!ti)return;
 const h1=document.querySelector('.content .pagehead h1, .sup .pagehead h1, main h1');
 if(h1&&h1.textContent.trim()!==ti){const tn=[...h1.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(tn)tn.textContent=ti;else h1.insertAdjacentText('afterbegin',ti)}
 document.querySelectorAll('.c5-crumb b, main header > .muted b').forEach(b=>{if(b.textContent!==ti)b.textContent=ti})}
const ptRender=render;render=function(){const r=ptRender.apply(this,arguments);try{ptDecorate()}catch(e){console.warn('title',e)}return r};
if(window.Supply){const ptAr=Supply.afterRender;Supply.afterRender=function(){const r=ptAr?ptAr.apply(this,arguments):undefined;try{ptDecorate()}catch(e){}return r}}

/* ---------------------------------------------------------------- the phase tags on the menu */
// A group whose entries are all in one phase gets one tag on its header (the entry names keep their full width); in a mixed group
// each entry gets its own tag, and an entry with a count badge shows the tag on a second line so its name is not cut.
// (The CSS build keeps every font at 12 px or more, so the tag cannot be made smaller.)
const phaseOf=v=>PH1_VIEWS.includes(v)?1:PH2_VIEWS.includes(v)?2:3;
const phTag=p=>`<em class="ph2-tag${p===1?' ph1':''}" data-ph2 data-phase="${p}">Phase ${p}</em>`;
const ph2Nav=supNavGroups;supNavGroups=function(){const h=ph2Nav();if(!session)return h;const tpl=document.createElement('template');tpl.innerHTML=h;
 const ph=b=>phaseOf(b.dataset.view),mark=b=>{if(ph(b)>1)b.classList.add('ph2');b.title=(b.title||b.textContent.trim())+' · Phase '+ph(b)};
 tpl.content.querySelectorAll('.navgroup').forEach(g=>{const bs=[...g.querySelectorAll('nav button[data-view]')],head=g.querySelector('.navhead');if(!bs.length)return;
  if(head&&g.dataset.group!=='o2c'&&bs.every(b=>ph(b)===ph(bs[0]))){   // OMS: a tag on every entry, always
   const gn=head.querySelector('.cr6-gname')||head.firstElementChild;if(gn&&!gn.querySelector('[data-ph2]'))gn.insertAdjacentHTML('beforeend',phTag(ph(bs[0])));g.classList.add('ph2-group');bs.forEach(mark);return}
  bs.forEach(b=>{if(b.querySelector('[data-ph2]'))return;const tag=phTag(ph(b));mark(b);
   if(b.querySelector('.sq-badge')){b.classList.add('ph2-2l');b.insertAdjacentHTML('beforeend',tag)}
   else b.insertAdjacentHTML('afterbegin',tag)})});
 return tpl.innerHTML};
