/* v1.11.5 · users and permissions page per R4 + v1.11.0–v1.11.4 (Document: CR หน้าบัญชีผู้ใช้และสิทธิ์การใช้งาน v1.11.5)
   One page, tabs: ผู้ใช้ · บทบาท · ช่องทางและผู้แทน · สิทธิ์รายฟังก์ชัน · วงเงินอนุมัติ (the last one as before: approval.settings / permissions.manage only).
   This file changes wording, page structure and the permission table only. Quota / order / shipping rules are untouched;
   the one new real check is the right "จองรถ / จองใหม่" (ship.book) behind r4sCanBook (Shipping page buttons).
   Old keys are never deleted: hidden keys keep their saved values (OI-R5u-1). */

const r5L=(th,en)=>lang==='en'?en:th;
Object.assign(dict.th,{c5TabScope:'ช่องทางและผู้แทน',r5uT_users:'ผู้ใช้',r5uT_roles:'บทบาท',r5uT_channels:'ช่องทางและผู้แทน',r5uT_rights:'สิทธิ์รายฟังก์ชัน',r5uT_limits:'วงเงินอนุมัติ',
 r5uTeam:'โครงสร้างทีม',r5uTeamTop:'Sales Director → Sales Manager (MT / TT / ECOM) → Sales · Admin ของช่องทาง',r5uSupport:'ฝ่ายสนับสนุน: บัญชี · Planner · Marcom (KOL & Affiliate) · คลัง · ผู้ดูแลระบบ',
 r5uColCh:'ช่องทาง Quota',r5uColMgr:'Manager',r5uColSales:'Sales',r5uColAdmin:'Admin',r5uColNote:'หมายเหตุ',r5uProxyTag:'ว่าง · ผู้แทน: Admin MT',
 r5uMe:'ผู้ใช้ปัจจุบัน',r5uMeProxy:'อนุมัติแทน Sales MT',r5uMeAll:'ทุกช่องทาง',r5uMeNone:'ยังไม่มี Account ในความดูแล',r5uMeInfo:'ข้อมูลผู้ใช้',
 r5uCards:'บทบาทในระบบ',r5uChain:'สายอนุมัติต่อ Flow',r5uFlow:'Flow',r5uSubmit:'Submit',r5uA1:'Approve 1',r5uA2c1:'Approve 2 · Case 1 ขาย + แถม',r5uA2c2:'Approve 2 · Case 2 แถมอย่างเดียว',r5uDoc:'เอกสาร (C1 / C2)',r5uQuota:'Quota ที่ตัด',
 r5uNoteProxy:'* Sales MT ว่าง — Admin MT อนุมัติแทน (ตั้งที่แท็บ ช่องทางและผู้แทน)',r5uNoteQuota:'Quota: Submit ผ่าน = ล็อก (Quota + ของ) · ได้เลขเอกสารจาก TRCLOUD = ใช้แล้ว · Marketplace = ของออกคลัง · อนุมัติ = ว่าง + ล็อก + ใช้แล้ว',
 r5uLock:'อายุล็อก: {n} วันทำการ',r5uLockNone:'อายุล็อก: ไม่หมดอายุ',
 r5uScope:'สิทธิ์และขอบเขต',r5uPos:'ตำแหน่ง',r5uAccs:'Account ในความดูแล',r5uBorrow:'อนุมัติยืม Quota',r5uCycle:'ยืนยันรอบรายเดือน',r5uAllAcc:'ทุก Account',r5uCross:'ข้ามช่องทาง',r5uWhole:'อนุมัติทั้งชุด',r5uKaAcc:'ส่งตามรายชื่อ KOL / Affiliate',
 r5uDaily:'งานประจำวันตามตำแหน่ง',
 r5uChScope:'กำหนดช่องทางที่ดูแล',r5uChScopeNote:'Sales Director กำหนด Account ในความดูแลของแต่ละตำแหน่ง',r5uPickPos:'เลือกตำแหน่ง',r5uKaEmpty:'ช่องทาง KOL & Affiliate ไม่มี Account ลูกค้า — ส่งตามรายชื่อ KOL / Affiliate · ไม่ต้องเลือก Account',r5uSaved:'บันทึกช่องทางของตำแหน่งแล้ว',
 r5uProxy:'ผู้แทนชั่วคราว',r5uProxyOn:'Admin MT อนุมัติแทน Sales MT (Approve 1)',r5uFrom:'วันที่เริ่ม',r5uTo:'วันที่สิ้นสุด',r5uOpenEnd:'ว่าง = จนกว่าจะปิด',r5uSetBy:'ตั้งโดย {by} · {at}',r5uProxySame:'ค่าเดียวกับ วงเงินอนุมัติ › ผู้แทน Approve 1',r5uProxySave:'บันทึกผู้แทน',r5uProxySaved:'บันทึกผู้แทนแล้ว',r5uDateBad:'วันที่สิ้นสุดต้องไม่ก่อนวันที่เริ่ม',
 r5uMatrix:'ตาราง (Matrix)',r5uByRole:'ดูรายบทบาท',r5uAction:'การทำงาน',r5uLegend:'✓ มีสิทธิ์ · ว่าง = ไม่มี · จาง = ระบบกำหนด แก้ไม่ได้ · ◐ = บางตำแหน่งในบทบาท (ชี้เพื่อดู)',r5uFixed:'ระบบกำหนด แก้ไม่ได้',r5uScopeFrom:'ขอบเขตช่องทางมาจากแท็บ ช่องทางและผู้แทน',
 r5uConn:'ระบบที่เชื่อมต่อ',r5uTrc:'เลขเอกสาร IV / SO / TS / CN จาก TRCLOUD',r5uWms:'หยิบ · แพ็ก · พร้อมส่ง จากคลัง',r5uShp:'จองรถ · เลขพัสดุ · สถานะขนส่ง',
 orgHierarchy:'โครงสร้างทีม',stockPermissionMatrix:'สิทธิ์และขอบเขต'});
Object.assign(dict.en,{c5TabScope:'Channels and proxy',r5uT_users:'Users',r5uT_roles:'Roles',r5uT_channels:'Channels and proxy',r5uT_rights:'Permissions by function',r5uT_limits:'Approval limits',
 r5uTeam:'Team structure',r5uTeamTop:'Sales Director → Sales Manager (MT / TT / ECOM) → Sales · Admin of the channel',r5uSupport:'Support: Accounting · Planner · Marcom (KOL & Affiliate) · Warehouse · System admin',
 r5uColCh:'Quota channel',r5uColMgr:'Manager',r5uColSales:'Sales',r5uColAdmin:'Admin',r5uColNote:'Note',r5uProxyTag:'Vacant · proxy: Admin MT',
 r5uMe:'Current user',r5uMeProxy:'Approves for Sales MT',r5uMeAll:'All channels',r5uMeNone:'No accounts yet',r5uMeInfo:'User info',
 r5uCards:'Roles',r5uChain:'Approval chain per flow',r5uFlow:'Flow',r5uSubmit:'Submit',r5uA1:'Approve 1',r5uA2c1:'Approve 2 · Case 1 sale + free',r5uA2c2:'Approve 2 · Case 2 free only',r5uDoc:'Document (C1 / C2)',r5uQuota:'Quota used',
 r5uNoteProxy:'* Sales MT vacant — Admin MT approves instead (set in Channels and proxy)',r5uNoteQuota:'Quota: Submit passed = locked (quota + stock) · TRCLOUD document number = used · Marketplace = stock out · approved = free + locked + used',
 r5uLock:'Lock age: {n} business days',r5uLockNone:'Lock age: no expiry',
 r5uScope:'Rights and scope',r5uPos:'Position',r5uAccs:'Accounts in charge',r5uBorrow:'Approve quota loans',r5uCycle:'Confirm monthly round',r5uAllAcc:'All accounts',r5uCross:'Across channels',r5uWhole:'Approves the whole set',r5uKaAcc:'By KOL / Affiliate name list',
 r5uDaily:'Daily tasks by position',
 r5uChScope:'Channels in charge',r5uChScopeNote:'The Sales Director sets the accounts of each position',r5uPickPos:'Choose a position',r5uKaEmpty:'KOL & Affiliate has no customer accounts — shipped by KOL / Affiliate name · nothing to choose',r5uSaved:'Channels of the position saved',
 r5uProxy:'Temporary proxy',r5uProxyOn:'Admin MT approves for Sales MT (Approve 1)',r5uFrom:'From',r5uTo:'Until',r5uOpenEnd:'Empty = until switched off',r5uSetBy:'Set by {by} · {at}',r5uProxySame:'Same setting as Approval limits › Approve 1 proxy',r5uProxySave:'Save proxy',r5uProxySaved:'Proxy saved',r5uDateBad:'The end date cannot be before the start date',
 r5uMatrix:'Matrix',r5uByRole:'By role',r5uAction:'Action',r5uLegend:'✓ allowed · empty = not allowed · faded = set by the system · ◐ = some positions of the role (hover)',r5uFixed:'Set by the system',r5uScopeFrom:'The channel scope comes from the Channels and proxy tab',
 r5uConn:'Connected systems',r5uTrc:'IV / SO / TS / CN numbers from TRCLOUD',r5uWms:'Pick · pack · ready from the warehouse',r5uShp:'Courier booking · tracking · delivery status',
 orgHierarchy:'Team structure',stockPermissionMatrix:'Rights and scope'});

/* ---------------------------------------------------------------- C2 · new keys (labels + ceilings) · ship.book is a real check (r4sCanBook) */
{const isMT=p=>p.group==='MT',R=(g,ceil)=>({g,ceil}),A={
 'r5.a1':[R('review',p=>(p.role==='salesRep'&&isMT(p))||p.role==='salesAdmin'),'Approve 1 · ตรวจแล้ว · สร้าง Draft (ฝากขาย: สร้าง SO)','Approve 1 · checked · make Draft (consignment: SO)'],
 'r5.a2c2':[R('review',p=>['manager','director'].includes(p.role)),'Approve 2 · Case 2 · แถมอย่างเดียว / Tester','Approve 2 · Case 2 · free only / Tester'],
 'r5.proxy':[R('review',p=>p.role==='salesAdmin'&&isMT(p)),'อนุมัติแทน (ผู้แทน Approve 1)','Approve on behalf (Approve 1 proxy)'],
 'r5.back':[R('review',()=>false),'ตีกลับ / ปฏิเสธ','Send back / reject'],
 'r5.ivcn':[R('review',p=>p.role==='finance'),'ออก IV ฝากขายตอนวางบิล · ออก CN','Consignment IV at billing · CN'],
 'r5.borrow':[R('quota',p=>['manager','marcomLead','director'].includes(p.role)),'อนุมัติยืม Quota ในช่องทาง','Approve quota loans in the channel'],
 'r5.cycle.confirm':[R('quota',p=>['manager','marcomLead'].includes(p.role)),'ยืนยันรอบรายเดือนของช่องทาง (Sales Manager)','Confirm the channel monthly round (Sales Manager)'],
 'ship.book':[R('ship',p=>p.role==='warehouse'),'จองรถ / จองใหม่','Book / rebook courier'],
 'ship.print':[R('ship',p=>p.role==='warehouse'),'พิมพ์ใบหยิบ / ใบส่งของ / ใบปะหน้า','Print pick list / delivery note / label'],
 'r5.set.lock':[R('system',p=>p.role==='director'),'ตั้งค่าอายุล็อก','Set the lock age'],
 'r5.set.cycle':[R('system',p=>p.role==='director'),'ตั้งค่ารอบ Quota (วันที่)','Set the quota round days'],
 'r5.set.proxy':[R('system',p=>p.role==='director'),'ตั้งค่าผู้แทน Approve 1','Set the Approve 1 proxy'],
 'r5.set.map':[R('system',p=>p.role==='director'),'Mapping ประเภทบรรทัด → ช่องทาง Quota','Line type → quota channel mapping'],
 'r5.minprice':[R('system',p=>p.role==='finance'),'แก้ราคาขายต่ำสุด','Edit the minimum selling price']};
 Object.entries(A).forEach(([k,[r,th,en]])=>{CR7_RIGHTS[k]=r;fuActions[k]=[th,en]})}
/* the Shipping page: จองรถ / จองใหม่ follow the right · ใบปะหน้า stays with the shipping check (its own right ship.print is shown only · OI-R5u-1) */
r4sCanBook=function(o){return typeof cr7ShipCan==='function'&&cr7ShipCan(o)&&fuCan('ship.book')};

/* ---------------------------------------------------------------- the 9 roles (B1) · their profiles (columns of the matrix) */
const R5U_ROLES=[['dir','Sales Director','',['director']],['sm','Sales Manager','MT · TT · ECOM',['mgr-mt','mgr-tt','mgr-ecom']],['sales','Sales','MT · TT',['sales-mt','sales-tt']],
 ['adm','Admin','MT · TT · ECOM · Other',['sa-mt','sa-tt','sa-ecom','sa-direct']],['acct',['บัญชี','Accounting'],'',['finance']],['mk',['หัวหน้า Marcom','Marcom lead'],'',['marcom-lead']],
 ['plan','Planner','',['planner']],['wh',['คลัง','Warehouse'],'',['warehouse']],['sys',['ผู้ดูแลระบบ','System admin'],'',['admin']]];
const r5uRName=r=>Array.isArray(r[1])?r5L(r[1][0],r[1][1]):r[1];
const R5U_CARDS={dir:['อนุมัติ Quota รายเดือนทั้งชุด (24–25) · อนุมัติโยก / ยืมข้ามช่องทาง · อนุมัติราคา Other Channel · Approve 2 Case 2 ของ Other','Approves the whole monthly quota (24–25) · approves moves / loans across channels · approves Other Channel prices · Approve 2 Case 2 of Other'],
 sm:['ยืนยัน Quota รอบใหม่ของช่องทางตัวเอง (ต้องยืนยันก่อน Director อนุมัติ) · อนุมัติคำขอยืม Quota ในช่องทาง · Approve 2 Case 2 (แถมอย่างเดียว / Tester)','Confirms the new round of the own channel (before the Director approves) · approves quota loans in the channel · Approve 2 Case 2 (free only / Tester)'],
 sales:['Sales MT = Approve 1 ออเดอร์ MT (ตอนนี้ว่าง → Admin MT แทน) · Sales TT = เปิดออเดอร์ TT + Submit','Sales MT = Approve 1 of MT orders (vacant now → Admin MT instead) · Sales TT = opens TT orders + Submit'],
 adm:['เปิดออเดอร์ + Submit · Approve 1 ตามช่องทาง (TT · Online ที่ติดเงื่อนไข · ไม่คิดเงิน · Other) · ขอยืม Quota ① / ลด QTY ②','Opens orders + Submit · Approve 1 by channel (TT · Online exceptions · free · Other) · asks to borrow ① / lowers QTY ②'],
 acct:['Approve 2 Case 1 (ขาย + แถม) → สร้าง IV · ออก IV ฝากขายตอนวางบิล · IV Online เป็นชุด · CN · แก้ราคาขายต่ำสุด','Approve 2 Case 1 (sale + free) → IV · consignment IV at billing · Online IV in batches · CN · minimum selling price'],
 mk:['เจ้าของ Quota KOL & Affiliate · Approve 2 KOL / Affiliate / PR Box · อนุมัติยืม Quota KOL & Affiliate','Owns the KOL & Affiliate quota · Approve 2 KOL / Affiliate / PR Box · approves KOL & Affiliate loans'],
 plan:['ตรวจร่าง Quota รอบใหม่ (21–22) · ส่งยืนยัน · Supply Planning','Checks the new round draft (21–22) · sends for confirmation · Supply Planning'],
 wh:['Shipping: จองรถ · พิมพ์ใบหยิบ / ใบส่งของ / ใบปะหน้า · ใบส่งมอบขนส่ง','Shipping: courier booking · pick list / delivery note / label · carrier handover'],
 sys:['ผู้ใช้ · สิทธิ์ · ค่าตั้ง (อายุล็อก · รอบ Quota · ผู้แทน · Mapping บรรทัด → ช่องทาง)','Users · rights · settings (lock age · quota round · proxy · line → channel mapping)']};

/* ---------------------------------------------------------------- C2 · the permission rows (display → old keys · first key = the one shown) */
const R5U_G=[['order','ออเดอร์','Orders'],['review','ตรวจ / อนุมัติ','Review / approve'],['quota','Quota','Quota'],['ship','จัดส่ง','Shipping'],['return','คืนสินค้า','Returns'],['sync','ระบบเชื่อมต่อ','Connected systems'],['system','ระบบ','System'],['supply','Supply Planning','Supply Planning']];
const R5U_HIDE=['quota.override','quota.batch','case.manage','payment.confirm'];   // hidden, never deleted (still checked on old paths · OI-R5u-1)
function r5uRows(){const fa=k=>fuActions[k]?r5L(fuActions[k][0],fuActions[k][1]):k,R=(id,g,th,en,keys,o={})=>Object.assign({id,g,label:r5L(th,en),keys},o),K=(g,k)=>R('k:'+k,g,fa(k),fa(k),[k]);
 const rows=[R('o.view','order','ดูออเดอร์','View orders',['orders.view']),R('o.open','order','เปิดออเดอร์ + Submit','Open order + Submit',['order.create','order.edit','draft.submit']),
  R('o.export','order','ส่งออกออเดอร์','Export orders',['orders.export']),R('o.ecom','order','จัดการร้านและซิงค์ออเดอร์ (Marketplace)','Shops and order sync (Marketplace)',['ecom.manage']),
  R('a.po','review','Approve PO (PO Ticket)','Approve PO (PO Ticket)',['po.approve']),R('a.a1','review',fuActions['r5.a1'][0],fuActions['r5.a1'][1],['r5.a1','consign.review'],{apr:1}),
  R('a.a2c1','review','Approve 2 · Case 1 · อนุมัติ · สร้างเอกสาร','Approve 2 · Case 1 · approve · make document',['iv.review'],{apr:1}),
  R('a.a2c2','review',fuActions['r5.a2c2'][0],fuActions['r5.a2c2'][1],['r5.a2c2','nonsale.approve.tester','stock.issue.approve'],{apr:1}),
  R('a.kol','review','Approve 2 · KOL / Affiliate / PR Box','Approve 2 · KOL / Affiliate / PR Box',['nonsale.approve.kol'],{apr:1}),
  R('a.proxy','review',fuActions['r5.proxy'][0],fuActions['r5.proxy'][1],['r5.proxy']),R('a.back','review',fuActions['r5.back'][0],fuActions['r5.back'][1],['r5.back'],{auto:1}),
  R('a.ivcn','review',fuActions['r5.ivcn'][0],fuActions['r5.ivcn'][1],['r5.ivcn']),R('a.resend','review','ส่งใหม่ (TRCLOUD) เมื่อเอกสารติด','Resend to TRCLOUD when a document is stuck',['erp.receive']),
  R('a.other','review','ดู / อนุมัติราคา Other Channel','View / approve Other Channel prices',['direct.price','direct.view']),
  R('q.view','quota','ดู Quota','View quota',['quota.check']),R('q.ask','quota','ขอยืม Quota (①)','Ask to borrow quota (①)',['quota.request']),R('q.borrow','quota',fuActions['r5.borrow'][0],fuActions['r5.borrow'][1],['r5.borrow','quota.send']),
  R('q.draft','quota','ร่าง / ตรวจรอบรายเดือน (Planner)','Draft / check the monthly round (Planner)',['quota.allocate'],{only:['plan','sys']}),
  R('q.confirm','quota',fuActions['r5.cycle.confirm'][0],fuActions['r5.cycle.confirm'][1],['r5.cycle.confirm']),
  R('q.approve','quota','อนุมัติรอบรายเดือนทั้งชุด (Sales Director)','Approve the whole monthly round (Sales Director)',['quota.allocate','supply.approve.quota'],{only:['dir','sys']}),
  R('q.cross','quota','โยก / ยืม Quota ข้ามช่องทาง','Move / lend quota across channels',['quota.batch.cross']),
  R('s.view','ship','ดูหน้า Shipping + Timeline WMS','Shipping page + WMS timeline',['operations.view']),R('s.book','ship',fuActions['ship.book'][0],fuActions['ship.book'][1],['ship.book']),
  R('s.print','ship',fuActions['ship.print'][0],fuActions['ship.print'][1],['ship.print']),R('s.hand','ship','สร้าง / ยกเลิกใบส่งมอบขนส่ง','Create / cancel carrier handover',['handover.create','handover.confirm']),
  R('s.mock','ship','จำลอง Courier / WMS (Demo)','Simulate courier / WMS (demo)',['wms.receive']),R('s.export','ship','ส่งออกรายงานปฏิบัติการ','Export operations report',['operations.export']),
  K('return','cancel.approve'),K('return','rma.approve'),K('sync','so.submit'),K('sync','so.retry'),K('sync','so.cancel'),
  K('system','reports.view'),K('system','reports.export'),K('system','audit.export'),K('system','product.write'),K('system','permissions.manage'),
  R('k:approval.settings','system','ตั้งวงเงินอนุมัติ และเงื่อนไข Online','Approval limits and Online conditions',['approval.settings']),
  K('system','r5.set.lock'),K('system','r5.set.cycle'),K('system','r5.set.proxy'),K('system','r5.set.map'),K('system','r5.minprice')];
 const used=new Set(rows.flatMap(r=>r.keys).concat(R5U_HIDE));
 Object.keys(fuActions).filter(k=>k.startsWith('supply.')&&!used.has(k)).forEach(k=>{rows.push(K('supply',k));used.add(k)});
 Object.keys(fuActions).filter(k=>!used.has(k)).forEach(k=>rows.push(K('system',k)));   // nothing silently drops out of the table
 return rows.filter(r=>r.keys.every(k=>fuActions[k]))}
const r5uProf=id=>fuProfiles.find(p=>p.id===id);
const r5uHas=(p,k)=>!!p&&fuCeiling(p,k)&&(db.functionPermissions?.[p.id]?.[k]??fuDefault(p,k))===true;
function r5uRoleOf(pid){const r=R5U_ROLES.find(x=>x[3].includes(pid));return r?r[0]:null}
/** one cell: {st:'on'|'off'|'part'|'fix-on'|'fix-off', edit, title} */
function r5uCell(row,role,rows){const P=role[3].map(r5uProf).filter(Boolean),k=row.keys[0];
 if(row.auto){const on=P.some(p=>rows.filter(r=>r.apr).some(r=>r5uHas(p,r.keys[0])));return{st:on?'fix-on':'fix-off',edit:false,title:t('r5uFixed')}}
 if(row.only&&!row.only.includes(role[0]))return{st:'fix-off',edit:false,title:t('r5uFixed')};
 const C=P.filter(p=>fuCeiling(p,k));if(!C.length)return{st:'fix-off',edit:false,title:t('r5uFixed')};
 const on=C.filter(p=>r5uHas(p,k)),can=fuCan('permissions.manage')&&k!=='permissions.manage';
 const st=on.length===C.length?'on':on.length?'part':'off';return{st,edit:can,title:st==='part'?on.map(p=>p.name).join(' · '):''}}
function r5uSetRow(row,pids,val){let ok=0,err='';pids.forEach(pid=>{const p=r5uProf(pid);if(!p)return;if(row.only&&!row.only.includes(r5uRoleOf(pid)))return;
  row.keys.forEach(k=>{if(k==='permissions.manage'||!fuCeiling(p,k))return;if(r5uHas(p,k)===val&&db.functionPermissions?.[p.id]?.[k]!==undefined)return;const r=fuSetPermission(pid,k,val);if(r&&r.ok===false)err=r.error;else ok++})});
 if(typeof persist==='function')persist();return err?{ok:false,error:err}:{ok:true,n:ok}}

/* ---------------------------------------------------------------- channels of a partner · positions of the channel tab (D2) */
const r5uPT=p=>!p?'':(p.id===(typeof CR7_NS_KOL!=='undefined'?CR7_NS_KOL:'ns-kol')||['KOL','MARCOM','NS'].includes(p.type))?'KA':p.type;
const R5U_CHL={MT:'MT',TT:'TT',EC:'ECOM',DIRECT:'Other Channel',KA:'KOL & Affiliate'};
const R5U_POS=[['mgr-mt','Sales Manager · MT','MT'],['mgr-tt','Sales Manager · TT','TT'],['mgr-ecom','Sales Manager · ECOM','EC'],['marcom-lead',['หัวหน้า Marcom','Marcom lead'],'KA'],
 ['sa-mt','Admin · MT','MT'],['sa-tt','Admin · TT','TT'],['sa-ecom','Admin · ECOM','EC'],['sa-direct','Admin · Other','DIRECT'],['sales-tt','Sales · TT','TT']];
const r5uPosName=p=>Array.isArray(p[1])?r5L(p[1][0],p[1][1]):p[1];
const r5uMgrOf={mt:'mgr-mt',tt:'mgr-tt',ec:'mgr-ecom'};
function r5uPartnersOf(ty){return(db.partners||[]).filter(p=>r5uPT(p)===ty)}
function r5uScopeOf(pos){const P=R5U_POS.find(x=>x[0]===pos);if(!P)return[];const ty=P[2],inTy=id=>r5uPT(partner(id))===ty;
 const u=(db.channelUsers||[]).find(x=>x.id===pos);if(u)return(u.channelIds||[]).filter(inTy);
 const S=db.r5Scopes&&db.r5Scopes[pos];if(Array.isArray(S))return S.filter(inTy);
 const m=(db.channelUsers||[]).find(x=>x.id===({MT:'mgr-mt',TT:'mgr-tt',EC:'mgr-ecom'})[ty]);return m?(m.channelIds||[]).filter(inTy):r5uPartnersOf(ty).map(p=>p.id)}
function r5uSaveScope(pos,ids){if(!isStockDirector())return{ok:false,error:'permissionDirectorOnly'};const P=R5U_POS.find(x=>x[0]===pos);if(!P)return{ok:false,error:'required'};
 const ty=P[2];ids=[...new Set(ids)].filter(id=>r5uPT(partner(id))===ty);const u=(db.channelUsers||[]).find(x=>x.id===pos);
 if(u){const keep=(u.channelIds||[]).filter(id=>r5uPT(partner(id))!==ty);return assignManagerScope(pos,keep.concat(ids))}   // the real scope of a Sales Manager (keeps accounts outside the box)
 const before=r5uScopeOf(pos);db.r5Scopes=db.r5Scopes||{};db.r5Scopes[pos]=ids;opsAudit('r5uScope',pos,ids,JSON.stringify(before),JSON.stringify(ids));persist();return{ok:true}}
let r5uPos='mgr-mt',r5uTab=null,r5uUrlSeen=null,r5uCr7Seen=typeof cr7AccessTab!=='undefined'?cr7AccessTab:'rights',r5uRView='matrix';

/* ---------------------------------------------------------------- A · users tab */
const r5uProxyOn=()=>!!r4Set().proxyMT;
function r5uTeamHTML(){const px=r5uProxyOn(),rows=[['MT','Sales Manager · MT',`Sales · MT${px?` <span class="pill warn" data-r5u-proxytag>${t('r5uProxyTag')}</span>`:''}`,'Admin · MT',r5L('ขายขาด + ฝากขาย ใช้ Quota MT ก้อนเดียว','Outright + consignment share one MT quota')],
 ['TT','Sales Manager · TT','Sales · TT','Admin · TT',''],['ECOM','Sales Manager · ECOM','—','Admin · ECOM',r5L('รวม Marketplace · Social (Facebook · Instagram · Call · LINE)','Includes Marketplace · Social (Facebook · Instagram · Call · LINE)')],
 ['KA',r5L('หัวหน้า Marcom','Marcom lead'),r5L('ทีม KOL','KOL team'),'—',r5L('KOL รีวิว · Affiliate · PR Box','KOL review · Affiliate · PR Box')],
 ['OT',r5L('Sales Director (ราคา)','Sales Director (price)'),r5L('ผู้ดูแล Other','Other owner'),r5L('Admin สิทธิ์ Other','Admin with Other rights'),`<b>${r5L('ไม่มี Quota','No quota')}</b> · ${r5L('ล็อกแค่ของ','stock lock only')}`]];
 const nm={MT:'MT',TT:'TT',ECOM:'ECOM',KA:'KOL & Affiliate',OT:'Other Channel'};
 return`<section class="panel" data-r5u-team><div class="panelhead"><h2>${t('r5uTeam')}</h2></div><div class="panelbody"><h3>${t('r5uTeamTop')}</h3><p class="muted">${t('r5uSupport')}</p></div>
 <div class="tablewrap"><table class="r5u-team"><thead><tr><th>${t('r5uColCh')}</th><th>${t('r5uColMgr')}</th><th>${t('r5uColSales')}</th><th>${t('r5uColAdmin')}</th><th>${t('r5uColNote')}</th></tr></thead><tbody>${rows.map(r=>`<tr data-r5u-team-row="${r[0]}"><td><b>${nm[r[0]]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join('')}</tbody></table></div></section>`}
function r5uMeHTML(){const r=session.role,g=typeof r4Grp==='function'?r4Grp():null,RN={director:'Sales Director',manager:'Sales Manager',salesRep:'Sales',salesAdmin:'Admin',finance:r5L('บัญชี','Accounting'),marcomLead:r5L('หัวหน้า Marcom','Marcom lead'),marcom:r5L('ทีม KOL','KOL team'),planner:'Planner',warehouse:r5L('คลัง','Warehouse'),admin:r5L('ผู้ดูแลระบบ','System admin'),ceo:'CEO'};
 const ch=['marcom','marcomLead'].includes(r)?'KOL & Affiliate':g?({MT:'MT',TT:'TT',Ecom:'ECOM',Direct:'Other Channel'})[g]||g:t('r5uMeAll'),proxy=r==='salesAdmin'&&g==='MT'&&r5uProxyOn();
 const by={};(db.partners||[]).filter(p=>{try{return visiblePartner(p)}catch{return false}}).forEach(p=>{const k=r5uPT(p)||'DIRECT';(by[k]=by[k]||[]).push(p)});
 const grp=['MT','TT','EC','DIRECT','KA'].filter(k=>by[k]).map(k=>`<div class="r5u-accgrp" data-r5u-accgrp="${k}"><b>${R5U_CHL[k]}</b>${by[k].map(p=>`<span class="pill">${esc(p.name)}</span>`).join('')}</div>`).join('');
 return`<section class="panel" data-r5u-me><div class="panelhead"><h2>${t('r5uMe')} <span class="r5u-i" tabindex="0" role="img" aria-label="${esc(t('r5uMeInfo'))}" title="${esc(t('permissionMock')+' · '+t('ssoNotice'))}">ⓘ</span></h2><button id="logout">${t('logoutSwitch')}</button></div>
 <div class="panelbody"><h3>${esc(stockActorName())}</h3><p data-r5u-meline>${esc(isRoot&&isRoot()?'Root Admin':RN[r]||t(r))} · ${esc(ch)}${proxy?` <span class="pill warn" data-r5u-meproxy>${t('r5uMeProxy')}</span>`:''}</p>${grp||`<p class="muted">${t('r5uMeNone')}</p>`}</div></section>`}

/* ---------------------------------------------------------------- B · roles tab */
function r5uCardsHTML(){return`<section class="panel" data-r5u-cards><div class="panelhead"><h2>${t('r5uCards')}</h2><span class="pill">${R5U_ROLES.length}</span></div><div class="r5u-cards">${R5U_ROLES.map(r=>`<details class="r5u-card" open data-r5u-role="${r[0]}"><summary><b>${esc(r5uRName(r))}</b>${r[2]?` <small>(${r[2]})</small>`:''}</summary><p>${esc(r5L(R5U_CARDS[r[0]][0],R5U_CARDS[r[0]][1]))}</p></details>`).join('')}</div></section>`}
function r5uFlows(){const px=r5uProxyOn()?'*':'',W=(th,en)=>r5L(th,en);return[
 ['mto','MT ขายขาด','Admin MT',`Sales MT${px}`,W('บัญชี','Accounting'),'Sales Manager MT','IV / TS','MT'],
 ['mtc','MT ฝากขาย','Admin MT',`Sales MT${px} → <b>${W('สร้าง SO ทันที','makes the SO at once')}</b>`,'—','Sales Manager MT',W('SO ฝากขาย / ST → TS','Consignment SO / ST → TS'),'MT'],
 ['tt','TT','Sales TT','Admin TT',W('บัญชี','Accounting'),'Sales Manager TT','IV / TS','TT'],
 ['on','Online',W('ระบบ','System'),W('อัตโนมัติ (ติดเงื่อนไข → Admin ECOM)','Automatic (exceptions → Admin ECOM)'),W('บัญชี (เป็นชุด · หลังมี SO)','Accounting (batch · after the SO)'),'Sales Manager ECOM','SO → IV / TS','ECOM'],
 ['mp','Marketplace',W('ดึงจาก Platform','From the platform'),'—','—','—',W('ไม่มี (ข้อมูล Platform)','None (platform data)'),W('ECOM (นับ · ไม่บล็อก)','ECOM (counted · not blocked)')],
 ['tester',W('ไม่คิดเงิน · Tester','Free · Tester'),W('Sales / Admin ช่องทาง','Channel Sales / Admin'),'Admin','—',W('Sales Manager ช่องทาง','Channel Sales Manager'),'TS',W('MT / TT ตามช่องทาง','MT / TT by channel')],
 ['kol',W('ไม่คิดเงิน · KOL / Affiliate / PR Box','Free · KOL / Affiliate / PR Box'),W('ทีม KOL','KOL team'),'Admin','—',W('หัวหน้า Marcom','Marcom lead'),'TS','KOL & Affiliate'],
 ['ot','Other Channel',W('ผู้ดูแล Other (ราคาผ่าน Sales Director)','Other owner (price via Sales Director)'),W('Admin สิทธิ์ Other','Admin with Other rights'),W('บัญชี','Accounting'),'Sales Director','IV / TS',`<b>${W('ไม่มี','None')}</b> (${W('ล็อกแค่ของ','stock lock only')})`]]}
function r5uLockText(){const d=r4Set().lockDays;return d?tp('r5uLock',{n:d}):t('r5uLockNone')}
function r5uChainHTML(){const F=r5uFlows(),px=r5uProxyOn();
 return`<section class="panel" data-r5u-chain><div class="panelhead"><h2>${t('r5uChain')}</h2></div><div class="tablewrap"><table class="r5u-chain" data-r5u-chain-table><thead><tr><th>${t('r5uFlow')}</th><th>${t('r5uSubmit')}</th><th>${t('r5uA1')}</th><th>${t('r5uA2c1')}</th><th>${t('r5uA2c2')}</th><th>${t('r5uDoc')}</th><th>${t('r5uQuota')}</th></tr></thead>
 <tbody>${F.map(f=>`<tr data-r5u-flow="${f[0]}">${f.slice(1).map((c,i)=>i===0?`<td><b>${c}</b></td>`:`<td data-r5u-c="${['sub','a1','a2c1','a2c2','doc','q'][i-1]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
 <div class="panelbody r5u-notes">${px?`<p class="small" data-r5u-note="proxy">${t('r5uNoteProxy')}</p>`:''}<p class="small" data-r5u-note="quota">${t('r5uNoteQuota')}</p><p class="small" data-r5u-note="lock">${esc(r5uLockText())}</p></div></section>`}
function r5uAccList(ids){const N=ids.map(id=>esc(channelName(id)));if(!N.length)return'—';return N.slice(0,3).join(' · ')+(N.length>3?` <details class="r5u-more" data-r5u-more><summary>+${N.length-3}</summary>${N.slice(3).join(' · ')}</details>`:'')}
function r5uScopeHTML(){const me=typeof fuKey==='function'?fuKey():'',all=isStockDirector(),rows=[['director','Sales Director',t('r5uMeAll'),t('r5uAllAcc'),t('r5uCross'),t('r5uWhole')]];
 [['mgr-mt','Sales Manager · MT','MT'],['mgr-tt','Sales Manager · TT','TT'],['mgr-ecom','Sales Manager · ECOM','ECOM']].forEach(([id,nm,ch])=>rows.push([id,nm,ch,r5uAccList(r5uScopeOf(id)),'✓','✓']));
 const ka=r5uScopeOf('marcom-lead');rows.push(['marcom-lead',r5L('หัวหน้า Marcom','Marcom lead'),'KOL & Affiliate',ka.length?r5uAccList(ka):t('r5uKaAcc'),'✓','✓']);
 const show=rows.filter(r=>all||r[0]==='director'||r[0]===me);
 return`<section class="panel" data-r5u-scope><div class="panelhead"><h2>${t('r5uScope')}</h2></div><div class="tablewrap"><table><thead><tr><th>${t('r5uPos')}</th><th>${t('r5uColCh')}</th><th>${t('r5uAccs')}</th><th>${t('r5uBorrow')}</th><th>${t('r5uCycle')}</th></tr></thead>
 <tbody>${show.map(r=>`<tr data-r5u-scope-row="${r[0]}"><td><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td><td>${r[3]}</td><td>${esc(r[4])}</td><td>${esc(r[5])}</td></tr>`).join('')}</tbody></table></div></section>`}
function r5uDailyHTML(){const rows=typeof orgDailyRows==='function'?orgDailyRows():[];return`<section class="panel" data-r5u-daily><div class="panelhead"><h2>${t('r5uDaily')}</h2></div><div class="panelbody"><div class="r5u-daily">${rows.map(([dest,th,en])=>`<button type="button" data-view="${dest}">${esc(r5L(th,en))} →</button>`).join('')}</div><p class="small muted">${t('orgForecastGap')}</p></div></section>`}

/* ---------------------------------------------------------------- D · channels and proxy tab */
function r5uChannelsHTML(){const S=r4Set(),canPx=r4Root()||fuCan('r5.set.proxy')||fuCan('approval.settings'),dis=canPx?'':'disabled';let h='';
 if(isStockDirector()){if(!R5U_POS.some(p=>p[0]===r5uPos))r5uPos='mgr-mt';const P=R5U_POS.find(p=>p[0]===r5uPos),ty=P[2],cur=new Set(r5uScopeOf(r5uPos)),list=r5uPartnersOf(ty);
  h+=`<section class="panel" data-r5u-chscope><div class="panelhead"><h2>${t('r5uChScope')}</h2></div><div class="panelbody"><p class="small">${t('r5uChScopeNote')}</p>
  <label>${t('r5uPickPos')} <select id="r5uPos" data-r5u-pos>${R5U_POS.map(p=>`<option value="${p[0]}" ${p[0]===r5uPos?'selected':''}>${esc(r5uPosName(p))}</option>`).join('')}</select></label>
  <fieldset class="manager-channel-group" data-r5u-box="${ty}"><legend>${R5U_CHL[ty]}</legend>${list.length?list.map(p=>`<label><input type="checkbox" data-r5u-acc="${esc(p.id)}" ${cur.has(p.id)?'checked':''}><span>${esc(p.name)}<small>${esc(p.channel||'')} · ${esc(p.area||'')}</small></span></label>`).join(''):`<p class="muted" data-r5u-kaempty>${t('r5uKaEmpty')}</p>`}</fieldset>
  <div class="tools"><button type="button" data-r5u-accall ${list.length?'':'disabled'}>${t('selectAllManaged')}</button><button type="button" data-r5u-accclear ${list.length?'':'disabled'}>${t('clearAllManaged')}</button><button type="button" class="primary" data-r5u-accsave ${list.length?'':'disabled'}>${t('saveManagerPermissions')}</button></div><div class="err" role="alert" data-r5u-accerr></div></div></section>`}
 else h+=`<div class="banner">${t('permissionDirectorOnly')}</div>`;
 const at=S.proxyAt?new Date(S.proxyAt).toLocaleString(lang==='th'?'th-TH':'en-GB'):'';
 h+=`<section class="panel" data-r5u-proxy><div class="panelhead"><h2>${t('r5uProxy')}</h2></div><div class="panelbody"><label class="r4-chk"><input type="checkbox" data-r5u-proxy-on ${S.proxyMT?'checked':''} ${dis}> ${t('r5uProxyOn')}</label>
 <div class="r5u-dates"><label>${t('r5uFrom')} <input type="date" data-r5u-proxy-from value="${esc(S.proxyFrom||'')}" ${dis}></label><label>${t('r5uTo')} <input type="date" data-r5u-proxy-to value="${esc(S.proxyTo||'')}" ${dis}></label><small class="muted">${t('r5uOpenEnd')}</small></div>
 <p class="small muted">${at?esc(tp('r5uSetBy',{by:S.proxyBy||'—',at}))+' · ':''}${t('r5uProxySame')}</p>${canPx?`<div class="tools"><button type="button" class="primary" data-r5u-proxy-save>${t('r5uProxySave')}</button></div>`:''}</div></section>`;
 return h}
function r5uSaveProxy(on,from,to){if(!(r4Root()||fuCan('r5.set.proxy')||fuCan('approval.settings')))return{ok:false,error:'cr7NoAccess'};const ok=v=>!v||/^\d{4}-\d{2}-\d{2}$/.test(v);if(!ok(from)||!ok(to))return{ok:false,error:'required'};
 if(from&&to&&to<from)return{ok:false,error:'r5uDateBad'};const S=r4Set(),before={proxyMT:!!S.proxyMT,proxyFrom:S.proxyFrom||'',proxyTo:S.proxyTo||''};
 Object.assign(S,{proxyMT:!!on,proxyFrom:from||'',proxyTo:to||'',proxyBy:stockActorName(),proxyAt:Date.now()});opsAudit('r5uProxy','proxyMT',[],JSON.stringify(before),JSON.stringify({proxyMT:!!on,proxyFrom:from||'',proxyTo:to||''}));persist();return{ok:true}}

/* ---------------------------------------------------------------- C · permissions tab (matrix · by role) */
function r5uRightsHTML(){const rows=r5uRows(),can=fuCan('permissions.manage');
 const sw=`<div class="r5u-rview" role="tablist">${[['matrix','r5uMatrix'],['role','r5uByRole']].map(([k,l])=>`<button type="button" role="tab" data-r5u-rview="${k}" class="${r5uRView===k?'selected':''}" aria-selected="${r5uRView===k}">${t(l)}</button>`).join('')}</div>`;
 const grp=g=>R5U_G.find(x=>x[0]===g);
 if(r5uRView==='role'){const p=fuProfiles.find(x=>x.id===(can?fuProfile:fuKey()))||fuProfiles[0],role=r5uRoleOf(p.id);
  const body=R5U_G.map(([g])=>{const L=rows.filter(r=>r.g===g);if(!L.length)return'';return`<h3 class="cr7-rgroup" data-r5u-group="${g}">${esc(r5L(grp(g)[1],grp(g)[2]))}</h3><div class="tablewrap"><table><thead><tr><th>${t('actions')}</th><th>${t('scope')}</th></tr></thead><tbody>${L.map(r=>{const k=r.keys[0],fixed=r.auto||(r.only&&!r.only.includes(role))||!fuCeiling(p,k),on=r.auto?r5uCell(r,R5U_ROLES.find(x=>x[0]===role)||['x','',[],[p.id]],rows).st==='fix-on':r5uHas(p,k);
   return`<tr data-r5u-prow="${r.id}"><td>${esc(r.label)}</td><td><input type="checkbox" aria-label="${esc(r.label)}" data-r5u-perm="${r.id}" data-profile="${p.id}" ${on?'checked':''} ${can&&!fixed&&k!=='permissions.manage'?'':'disabled'}></td></tr>`}).join('')}</tbody></table></div>`}).join('');
  return`<section class="panel" data-r5u-rights data-r5u-byrole><div class="panelhead"><h2>${t('fuPermissions')}</h2>${sw}</div><div class="panelbody"><p class="small">${t('fuCeiling')} · ${t('r5uScopeFrom')}</p><select id="fuProfile" aria-label="${t('fuPermissions')}">${(can?fuProfiles:[p]).map(x=>`<option value="${x.id}" ${x.id===p.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>${body}</section>`}
 const head=`<tr><th class="r5u-act">${t('r5uAction')}</th>${R5U_ROLES.map(r=>`<th data-r5u-col="${r[0]}">${esc(r5uRName(r))}${r[2]?`<small>${r[2]}</small>`:''}</th>`).join('')}</tr>`;
 const sym={on:'✓',part:'◐',off:'','fix-on':'✓','fix-off':''};
 const body=R5U_G.map(([g,th,en])=>{const L=rows.filter(r=>r.g===g);if(!L.length)return'';return`<tr class="r5u-grp" data-r5u-grp="${g}"><th colspan="${R5U_ROLES.length+1}">${esc(r5L(th,en))}</th></tr>`+L.map(r=>`<tr data-r5u-row="${r.id}"><th class="r5u-act" scope="row">${esc(r.label)}</th>${R5U_ROLES.map(role=>{const c=r5uCell(r,role,rows),s=sym[c.st];
   return`<td class="r5u-c ${c.st}" data-r5u-cell="${r.id}|${role[0]}" data-st="${c.st}"${c.title?` title="${esc(c.title)}"`:''}>${c.edit?`<button type="button" class="r5u-tog" data-r5u-tog="${r.id}|${role[0]}" aria-pressed="${c.st==='on'}" aria-label="${esc(r.label+' · '+r5uRName(role))}">${s||'&nbsp;'}</button>`:s}</td>`}).join('')}</tr>`).join('')}).join('');
 return`<section class="panel" data-r5u-rights data-r5u-matrix-panel><div class="panelhead"><h2>${t('fuPermissions')}</h2>${sw}</div><div class="panelbody"><p class="small muted">${t('r5uLegend')} · ${t('r5uScopeFrom')}</p></div><div class="r5u-mwrap"><table class="r5u-matrix c5-skip" data-r5u-matrix><thead>${head}</thead><tbody>${body}</tbody></table></div></section>`}

/* ---------------------------------------------------------------- the page · tabs · URL (?tab=users|roles|channels|rights|limits · old ?tab=scope → channels) */
const R5U_ALIAS={scope:'channels',permissions:'rights'};
function r5uParam(){const h=location.hash||'',i=h.indexOf('?'),q=new URLSearchParams(i>=0?h.slice(i+1):(location.search||'').slice(1)),v=q.get('tab');return v?(R5U_ALIAS[v]||v):null}
function r5uTabs(){const showLimits=fuCan('approval.settings')||fuCan('permissions.manage');return['users','roles','channels','rights'].concat(showLimits?['limits']:[])}
function r5uPickTab(){const T=r5uTabs(),want=r5uParam();if(want&&want!==r5uUrlSeen){r5uUrlSeen=want;if(T.includes(want))r5uTab=want}
 if(typeof cr7AccessTab!=='undefined'&&cr7AccessTab!==r5uCr7Seen){r5uCr7Seen=cr7AccessTab;if(cr7AccessTab==='limits')r5uTab='limits'}
 if(!r5uTab){let s=null;try{s=sessionStorage.getItem('cr5.accTab')}catch{}r5uTab=R5U_ALIAS[s]||s||'users'}if(!T.includes(r5uTab))r5uTab=T[0];return T}
function r5uCount(k){if(k==='roles')return R5U_ROLES.length;if(k==='channels')return R5U_POS.filter(p=>r5uScopeOf(p[0]).length).length;return null}
governanceAccessPage=function(){const T=r5uPickTab(),k=r5uTab;
 const bar=`<div class="orderTabs c5-acctabs r5u-tabs" role="tablist">${T.map(x=>{const n=r5uCount(x);return`<button type="button" role="tab" data-r5u-tab="${x}" class="${x===k?'selected':''}" aria-selected="${x===k}">${t('r5uT_'+x)}${n!=null?` <b>${n}</b>`:''}</button>`}).join('')}</div>`;
 const body=k==='users'?r5uTeamHTML()+r5uMeHTML():k==='roles'?r5uCardsHTML()+r5uChainHTML()+r5uScopeHTML()+r5uDailyHTML():k==='channels'?r5uChannelsHTML():k==='rights'?r5uRightsHTML():String(cr7LimitsSection()).replace(/<label>[^<]*<input[^>]*data-r4-set="borrowPct"[^>]*><\/label>/g,'');
 return`<div class="banner">${t('workExternalOnly')}</div>${bar}<div data-r5u-page="${k}">${body}</div><i class="hm-conn" hidden></i><div hidden data-r5u-legacy><select id="permissionManager"></select><div id="managerChannelCheckboxes"></div><button type="button" id="selectManagerAll"></button><button type="button" id="clearManagerAll"></button><button type="button" id="saveManagerScope"></button><div id="managerScopeError"></div></div>`};   // the old bind (stock-governance) still wires these ids

/* E · wording of this page (old pieces kept inside: limits tab, profile names, Role Matrix) */
function r5uWords(root){if(!root)return;const lock=r5uLockText().replace(/^[^:]*:\s*/,''),W=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&!/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentElement.tagName)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});const L=[];while(W.nextNode())L.push(W.currentNode);
 L.forEach(n=>{const s=n.nodeValue;if(!/Override|Direct\b|DIRECT|โควตา|Manager|2 วันทำการ|Sales Admin/.test(s))return;let v=s.replace(/\s*[·/]?\s*Override(\s*โควตา)?/g,'').replace(/\bDirect\b|\bDIRECT\b/g,'Other Channel').replace(/โควตา/g,'Quota').replace(/(?<!Sales )\bManager\b/g,'Sales Manager').replace(/Sales Admin/g,'Admin').replace(/2 วันทำการ/g,lock);if(v!==s)n.nodeValue=v});
 root.querySelectorAll('[title]').forEach(e=>{const s=e.title,v=s.replace(/\bDirect\b/g,'Other Channel').replace(/โควตา/g,'Quota');if(v!==s)e.title=v})}
{const B=bind;bind=function(){B.apply(this,arguments);if(view==='access'&&session){const pg=document.getElementById('page');r5uWords(pg);
  if(r5uTab){const want='#access?tab='+r5uTab;if(location.hash!==want&&(location.hash===''||location.hash.startsWith('#access'))){try{history.replaceState(null,'',location.pathname+location.search.replace(/([?&])tab=[^&]*&?/,'$1').replace(/[?&]$/,'')+want)}catch{}r5uUrlSeen=r5uTab}}}
  if(view==='erp'&&session&&!document.querySelector('#page [data-r5u-conn]'))document.getElementById('page')?.insertAdjacentHTML('beforeend',r5uConnHTML())}}
window.addEventListener('hashchange',()=>{if(view==='access'&&session&&r5uParam()&&r5uParam()!==r5uTab){r5uUrlSeen=null;render()}});
{const B=typeof logout==='function'?logout:null;if(B)logout=function(){r5uTab=null;r5uUrlSeen=null;r5uRView='matrix';r5uPos='mgr-mt';return B.apply(this,arguments)}}

/* A5 · connected systems now on the การเชื่อมต่อระบบ page (no separate Setting page in this app · OI-R5u-5) */
function r5uConnHTML(){const R=[['GoSaaS',t('ordersConnected'),'orders'],['Physical Stock',t('stockConnected'),'stockoverview'],['ERP SLA',t('erpConnected'),''],['Single Sign-On',t('ssoConnected'),'access'],
 [r5L('TRCLOUD (API เอกสาร)','TRCLOUD (document API)'),t('r5uTrc'),''],['WMS',t('r5uWms'),'workQueue'],['Shippop',t('r5uShp'),'workQueue']];
 return`<section class="panel hm-conn" data-r5u-conn><div class="panelhead"><h2>${t('r5uConn')}</h2><span class="pill warn">${t('simulate')}</span></div><div class="panelbody">${R.map(([nm,desc,dest])=>`<div class="activityrow" data-r5u-sys="${esc(nm)}"><div class="between"><b>${esc(nm)}</b>${dest&&workCanVisit(dest)?`<button type="button" data-hm-go="${dest}" aria-label="${esc(nm)}">↗</button>`:''}</div><small class="muted">${esc(desc)}</small></div>`).join('')}</div></section>`}

/* ---------------------------------------------------------------- events */
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-r5u-tab],[data-r5u-rview],[data-r5u-tog],[data-r5u-accall],[data-r5u-accclear],[data-r5u-accsave],[data-r5u-proxy-save]');if(!el||!session)return;const d=el.dataset;
 if(d.r5uTab){e.preventDefault();r5uTab=d.r5uTab;try{sessionStorage.setItem('cr5.accTab',r5uTab==='channels'?'scope':r5uTab)}catch{}if(typeof cr7AccessTab!=='undefined'){cr7AccessTab=r5uTab==='limits'?'limits':'rights';r5uCr7Seen=cr7AccessTab}return render()}
 if(d.r5uRview){e.preventDefault();r5uRView=d.r5uRview;return render()}
 if(d.r5uTog){e.preventDefault();const[id,rk]=d.r5uTog.split('|'),rows=r5uRows(),row=rows.find(r=>r.id===id),role=R5U_ROLES.find(r=>r[0]===rk);if(!row||!role)return;const c=r5uCell(row,role,rows);if(!c.edit)return;
  const r=r5uSetRow(row,role[3],c.st!=='on');render();if(!r.ok)toast(t(r.error));return}
 if(el.hasAttribute('data-r5u-accall')||el.hasAttribute('data-r5u-accclear')){const v=el.hasAttribute('data-r5u-accall');document.querySelectorAll('[data-r5u-acc]').forEach(x=>x.checked=v);return}
 if(el.hasAttribute('data-r5u-accsave')){const ids=[...document.querySelectorAll('[data-r5u-acc]:checked')].map(x=>x.dataset.r5uAcc),r=r5uSaveScope(r5uPos,ids);if(!r.ok){const er=document.querySelector('[data-r5u-accerr]');if(er)er.textContent=t(r.error);return}render();return toast(t('r5uSaved'))}
 if(el.hasAttribute('data-r5u-proxy-save')){const g=s=>document.querySelector(s),r=r5uSaveProxy(g('[data-r5u-proxy-on]').checked,g('[data-r5u-proxy-from]').value,g('[data-r5u-proxy-to]').value);if(!r.ok)return toast(t(r.error));render();return toast(t('r5uProxySaved'))}},true);
document.addEventListener('change',e=>{const el=e.target;if(!session||!el||!el.dataset)return;
 if(el.matches('[data-r5u-pos]')){r5uPos=el.value;return render()}
 if(el.matches('[data-r5u-perm]')){const row=r5uRows().find(r=>r.id===el.dataset.r5uPerm);if(!row)return;const r=r5uSetRow(row,[el.dataset.profile],el.checked);render();if(!r.ok)toast(t(r.error))}});

/* Help ⓘ of the page */
if(typeof HP==='object'&&HP)HP.access=[['บัญชีผู้ใช้และสิทธิ์: ผู้ใช้ (โครงสร้างทีม + ผู้ใช้ปัจจุบัน) · บทบาท (9 บทบาท · สายอนุมัติต่อ Flow · สิทธิ์และขอบเขต · งานประจำวัน) · ช่องทางและผู้แทน · สิทธิ์รายฟังก์ชัน (ตาราง / รายบทบาท) · วงเงินอนุมัติ','Users and permissions: users (team + current user) · roles (9 roles · approval chain per flow · rights and scope · daily tasks) · channels and proxy · permissions (matrix / by role) · approval limits']].concat(Array.isArray(HP.access)?HP.access.slice(1):[]);
