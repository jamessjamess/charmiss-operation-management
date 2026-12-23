/* ops-r18.js — v1.11.18 (11 Dec 2026) · loaded after ops-r16.js
   A  Shipping: one tool row (search · status 4 · ⚑ ต้องดูแล ▾ · ☰ ตัวกรอง ▾ · Excel) + "ใช้อยู่:" chips · 🖨 พิมพ์ ▾ · filters kept in the URL · จำลอง WMS only in ข้อมูลจำลอง mode
   B  Online → ECOM everywhere · ECOM issues the Invoice at once (no SO · no Stage 3 · no Account batch) · Invoice book per sub-channel (Website CMW · LINE MyShop LMS · LINE LNE)
   C  New channel Export (works like TT · no Quota like Other · price via Sales Director) · Forwarder ต่างประเทศ · B/L / AWB · ยืนยันถึงปลายทาง
   D  Samples: ECOM (LINE · LINE MyShop · Website · Shopee) + Export Stage 1–6 · still 10 per Stage
   Old keys / functions are kept (hidden, not deleted): Account "IV Online เป็นชุด" tab rows, cr7OnlineIV, the old filter cards. */

/* ================================================================ wording */
Object.assign(dict.th,{r4sT_EX:'Export',r6iCh_ex:'Export',cr7K_export:'Export',r4eC_export:'Export',r4eCd_export:'ส่งต่างประเทศ · ราคาพิเศษผ่าน Sales Director · ไม่มี Quota',
 r4WaitA1_adminExport:'รอ Admin Export',cr7OnlineOkBtn:'ตรวจแล้ว · สร้าง Invoice',r8pA1So:'ตรวจแล้ว · สร้าง Invoice',
 r10M_onso:'ตรวจแล้ว · สร้าง Invoice = ยืนยันข้อยกเว้นแล้ว ระบบสร้าง Invoice ทันทีและส่งให้คลังจัดส่ง',r8pM_a1so:'ตรวจแล้ว · สร้าง Invoice = ระบบสร้าง Invoice ทันทีและส่งให้คลังจัดส่ง',
 r18A_problem:'มีปัญหา',r18A_over:'เกินกำหนดส่ง',r18A_today:'ส่งวันนี้',r18A_docmiss:'เอกสารขาด',r18A_unprinted:'ยังไม่พิมพ์',r18A_reprint:'พิมพ์ซ้ำ',
 r18Att:'ต้องดูแล',r18Flt:'ตัวกรอง',r18Act:'ใช้อยู่:',r18Clear:'ล้างทั้งหมด',r18Print:'พิมพ์',r18PrAll:'พิมพ์ทั้งหมดตามตัวกรอง',r18PrSel:'พิมพ์ที่เลือก…',r18PrSelWhy:'เลือกแถวในตารางก่อน',
 r18FDate:'วันที่',r18FDue:'กำหนดส่ง',r18FM:'วิธีส่ง',r18Q:'ค้นหา',r16M_forwarder:'Forwarder ต่างประเทศ',r16Meth_forwarder:'Forwarder ต่างประเทศ',
 r18Awb:'กรอกเลข B/L / AWB',r18AwbH:'เลข B/L / AWB · {o}',r18AwbNo:'เลข B/L / AWB',r18AwbFw:'Forwarder',r18AwbEdit:'แก้',r18AwbNeed:'กรอกเลข B/L / AWB',r18Saved:'บันทึกแล้ว',
 r18Arr:'ยืนยันถึงปลายทาง',r18ArrH:'ยืนยันถึงปลายทาง · {o}',r18ArrAt:'วันที่ถึง',r18ArrFile:'แนบหลักฐาน (ไม่บังคับ)',r18ArrDone:'ถึงปลายทาง {d}',r18ArrOk:'ยืนยันถึงปลายทางแล้ว',r18ArrBy:'ผู้ยืนยัน',
 r18Fwd:'ส่งมอบ Forwarder แล้ว',r18WaitFw:'รอส่งมอบ Forwarder',r18Skip3:'ข้าม',r18IvDoc:'เอกสาร Invoice {no}',r18SimTip:'ข้อมูลจำลอง · กดเพื่อเปิด / ปิดเครื่องมือจำลอง (จำลอง WMS)',
 r14O_pl:'Packing List',r14O_ci:'Commercial Invoice',r14O_bl:'B/L / AWB',r14O_co:'Certificate of Origin',r14Lack_bl:'B/L / AWB',r18EvAwb:'B/L / AWB',r18EvArr:'ถึงปลายทาง',
 r5uRowEx:'Export',r18OnlyEx:'ลูกค้า Export'});
Object.assign(dict.en,{r4sT_EX:'Export',r6iCh_ex:'Export',cr7K_export:'Export',r4eC_export:'Export',r4eCd_export:'Overseas · special price via the Sales Director · no quota',
 r4WaitA1_adminExport:'Waiting for Admin Export',cr7OnlineOkBtn:'Checked · create the Invoice',r8pA1So:'Checked · create the Invoice',
 r10M_onso:'Checked · create the Invoice = exception confirmed; the system issues the Invoice at once and sends it to the warehouse',r8pM_a1so:'Checked · create the Invoice = the system issues the Invoice and sends it to the warehouse',
 r18A_problem:'Problems',r18A_over:'Overdue',r18A_today:'Due today',r18A_docmiss:'Documents missing',r18A_unprinted:'Not printed',r18A_reprint:'Reprinted',
 r18Att:'Needs attention',r18Flt:'Filters',r18Act:'Active:',r18Clear:'Clear all',r18Print:'Print',r18PrAll:'Print all by the filters',r18PrSel:'Print selected…',r18PrSelWhy:'Select rows first',
 r18FDate:'Date',r18FDue:'Due',r18FM:'Method',r18Q:'Search',r16M_forwarder:'Overseas forwarder',r16Meth_forwarder:'Overseas forwarder',
 r18Awb:'Enter B/L / AWB no.',r18AwbH:'B/L / AWB no. · {o}',r18AwbNo:'B/L / AWB no.',r18AwbFw:'Forwarder',r18AwbEdit:'Edit',r18AwbNeed:'Enter the B/L / AWB no.',r18Saved:'Saved',
 r18Arr:'Confirm arrival',r18ArrH:'Confirm arrival · {o}',r18ArrAt:'Arrival date',r18ArrFile:'Proof (optional)',r18ArrDone:'Arrived {d}',r18ArrOk:'Arrival confirmed',r18ArrBy:'Confirmed by',
 r18Fwd:'Handed to the forwarder',r18WaitFw:'Waiting for the forwarder',r18Skip3:'Skipped',r18IvDoc:'Invoice {no}',r18SimTip:'Simulated data · click to show / hide the simulation tools (WMS)',
 r14O_pl:'Packing List',r14O_ci:'Commercial Invoice',r14O_bl:'B/L / AWB',r14O_co:'Certificate of Origin',r14Lack_bl:'B/L / AWB',r18EvAwb:'B/L / AWB',r18EvArr:'Arrived',
 r5uRowEx:'Export',r18OnlyEx:'Export customers'});
/* B1 · "Online" as a channel name → ECOM (every label) */
['th','en'].forEach(L=>{const D=dict[L];Object.keys(D).forEach(k=>{const v=D[k];if(typeof v==='string'&&/\bOnline\b/.test(v))D[k]=v.replace(/\bOnline\b/g,'ECOM')})});
(function(){const fix=v=>typeof v==='string'?v.replace(/\bOnline\b/g,'ECOM'):Array.isArray(v)?v.map(fix):v;
 if(typeof R5U_CARDS!=='undefined')Object.keys(R5U_CARDS).forEach(k=>{R5U_CARDS[k]=fix(R5U_CARDS[k])});
 if(typeof HP!=='undefined')Object.keys(HP).forEach(k=>{HP[k]=fix(HP[k])})})();
['th','en'].forEach(L=>{const D=dict[L];D.r4sT_ON=D.r6iCh_on=D.cr7K_online='ECOM';['olSh_','r7pSs_','r4Sub_','r14S_'].forEach(p=>{D[p+'fwd']=D.r18Fwd})});

/* ================================================================ helpers */
const R18_V=1,R18={open:null,ex:false,asOther:false};
const R18_SUBP={'ec-web':'web','ec-lineoa':'line','ec-linecommerce':'lms','ec-shopee':'shopee','ec-lazada':'lazada','ec-tiktok':'tiktok',p5:'web',
 A15:'web',A14:'line',A13:'lms',A10:'shopee',A11:'lazada',A12:'tiktok'};   // A10–A15 = the Integrated dataset
/* the customer of one ECOM sub-channel in this dataset (demo ec-* · Integrated A10–A15) */
function r18EcPid(sub){const L=(db.partners||[]).filter(p=>p.type==='EC'||/^ec-/.test(p.id));const f=L.find(p=>R18_SUBP[p.id]===sub);return f?f.id:null}
const R18_SUBN={web:'Website',line:'LINE',lms:'LINE MyShop',shopee:'Shopee',lazada:'Lazada',tiktok:'TikTok'},R18_BOOK={web:'CMW',lms:'LMS',line:'LNE'};
const R18_ATT=['problem','over','today','docmiss','unprinted','reprint'];
function r18ExP(p){return!!p&&(p.ex===true||p.chType==='Export')}
function r18Ex(o){if(!o)return false;const p=partner(o.partner);return r18ExP(p)&&cr7Kind(o)==='direct'}
function r18Ec(o){const k=cr7Kind(o);return k==='online'||k==='marketplace'}
function r18Sub(o){if(!o)return'';const p=partner(o.partner)||{};if(cr7Kind(o)==='marketplace'){const c=String(o.channel||'')+' '+(p.name||'');return/lazada/i.test(c)?'lazada':/tiktok/i.test(c)?'tiktok':'shopee'}
 return R18_SUBP[p.id]||(/myshop|line comm/i.test(p.name||'')?'lms':/line/i.test(p.name||'')?'line':/shopee/i.test(p.name||'')?'shopee':/lazada/i.test(p.name||'')?'lazada':/tiktok/i.test(p.name||'')?'tiktok':'web')}
function r18BookNo(pre,time){const yymm=trYYMM(time||Date.now()),key=pre+yymm;db.r18Seq=db.r18Seq||{};db.r18Seq[key]=(db.r18Seq[key]||0)+1;return key+String(db.r18Seq[key]).padStart(4,'0')}
function r18Sim(){try{return localStorage.getItem('ops.r18sim')==='1'}catch(e){return false}}
function r18SetSim(on){try{localStorage.setItem('ops.r18sim',on?'1':'0')}catch(e){}}
const r18L=(th,en)=>lang==='en'?en:th;
function r18Close(){const m=document.getElementById('modal');if(m&&m.open)m.close()}

/* ================================================================ partners: ECOM sub-channels · Export customers (idempotent) */
function r18Partners(){if(!db||!Array.isArray(db.partners))return 0;let n=0;const P=id=>db.partners.find(p=>p.id===id);
 [['web','Charmiss · Website','Website'],['line','Charmiss · LINE','LINE'],['lms','Charmiss · LINE MyShop','LINE MyShop']].forEach(([sub,name,ch])=>{const p=P(r18EcPid(sub));if(p&&(p.name!==name||p.channel!==ch)){p.name=name;p.channel=ch;n++}});
 if(typeof cr7DirectSeed==='function'&&!P('direct-export'))cr7DirectSeed();
 const ex=P('direct-export');if(ex&&!ex.ex){Object.assign(ex,{ex:true,chType:'Export',channel:'Export',area:ex.area||'Export'});n++}
 if(!P('direct-gbt')){const at=db.partners.findIndex(p=>p.id==='direct-export');db.partners.splice(at>=0?at+1:db.partners.length,0,{id:'direct-gbt',name:'Global Beauty Trading (VN)',type:'DIRECT',group:'Direct',channel:'Export',chType:'Export',ex:true,area:'Vietnam',sales:'Direct',shelf:180});n++}
 const tf=P('direct-tofu');if(tf&&db.partners.indexOf(tf)<db.partners.findIndex(r18ExP)){db.partners.splice(db.partners.indexOf(tf),1);db.partners.push(tf)}
 return n}
const r18SeedB=cr7DirectSeed;cr7DirectSeed=function(){if(typeof r18Hidden!=='undefined'&&r18Hidden)return 0;const r=r18SeedB.apply(this,arguments);try{const ex=(db.partners||[]).find(p=>p.id==='direct-export');if(ex&&!ex.ex)Object.assign(ex,{ex:true,chType:'Export',channel:'Export'})}catch(e){}return r};

/* ================================================================ B · ECOM: Invoice at once (no SO) */
cr7OnlineApprove=function(o,how){if(!o||!cr7IsOnline(o)||orderDoc(o)||!cr7SubmitOk(o))return{ok:false,error:'cr7NotPass'};cr7Lock(o.id,how);delete o.cr7Exception;orderEvent(o,how==='auto'?'cr7EvAuto':'cr7EvOnlineOk');return cr7SysIssue(o,'IV')};
{const B=cr7Trcloud;cr7Trcloud=function(cmd,payload,tryNo){const r=B.apply(this,arguments);try{if(r&&r.ok&&cmd==='iv.create'&&payload&&payload.orderId){const o=db.orders.find(x=>x.id===payload.orderId);const pre=o&&cr7IsOnline(o)?R18_BOOK[r18Sub(o)]:null;if(pre)r.no=r18BookNo(pre)}}catch(e){}return r}}
/* Account no longer gets an "IV Online เป็นชุด" job (hidden · cr7OnlineIV kept for old data) */
{const B=cr7RqIn;cr7RqIn=function(o,tab){if(tab==='acct'&&o&&cr7IsOnline(o))return false;return B.apply(this,arguments)}}
cr7OnlineIvReady=function(){return false};
r7pDocType=(B=>function(o){if(cr7Kind(o)==='online')return'IV';return B.apply(this,arguments)})(r7pDocType);
r16DlType=(B=>function(o){if(o&&cr7Kind(o)==='online')return r4Case(o)===2?'ts':'iv';return B.apply(this,arguments)})(r16DlType);
/* stepper: ECOM Stage 3 = ข้าม */
function r18Skip3(h){return String(h).replace(/(<li class="cr6-tl )([a-z]*)(" data-cr7-step="3"><b>[^<]*<\/b><div>)([\s\S]*?)(<\/div><\/li>)/,(m,a,b,c,d,e)=>a+'skip'+c+esc(t('r18Skip3'))+e)}
{const B=cr7Timeline;cr7Timeline=function(o){const h=B.apply(this,arguments);return o&&r18Ec(o)?r18Skip3(h):h}}
if(typeof jnDecorate==='function'){const B=jnDecorate;jnDecorate=function(h,o){const x=B.apply(this,arguments);if(!(o&&r18Ec(o)))return x;return String(x).replace(/(data-cr7-step="3"[^>]*>[\s\S]*?<time class="jn-t">)([^<]*)(<\/time>)/,(m,a,b,c)=>a+esc(t('r18Skip3'))+c)}}
/* the old data: an ECOM order with an SO → Invoice (new no. from the sub-channel book) · SO kept as soOld */
function r18EcomIv(o,opt){const d=orderDoc(o);if(!d||!cr7IsOnline(o))return false;if(!d.so&&d.invoice&&!(opt&&opt.renumber))return false;const pre=R18_BOOK[r18Sub(o)];
 const no=pre?r18BookNo(pre,o.time):(d.invoice||trNo('IV'));const had=!!d.invoice;if(d.so){d.soOld=d.so;d.so=null}
 Object.assign(d,{invoice:no,ivNo:no,docType:'IV',quotaStage:'IV'});delete d.soNo;if(!d.invoiceTime)d.invoiceTime=d.time||Date.now();
 if(!had&&typeof cr7Use==='function'&&cr7OrderHolds(o.id,true).some(h=>h.state!=='used')){try{cr7Use(o.id,d.lines,'IV '+no)}catch(e){}}
 const j=(db.cr7Queue||[]).filter(x=>x.orderId===o.id&&/^(so|iv)\.create$/.test(x.cmd));j.forEach(x=>{if(x.cmd==='so.create'){x.cmd='iv.create';x.key='iv.create:'+o.id}if(x.result)x.result.no=no});return true}
function r18Mig(){if(!db||!Array.isArray(db.orders))return 0;let n=r18Partners();if(db.r18mig===R18_V)return n;
 db.orders.forEach(o=>{try{if(cr7IsOnline(o)&&r18EcomIv(o,{renumber:true}))n++;if(r18Ex(o)&&!String(o.entryMode||'').startsWith('r4:export'))o.entryMode='r4:export'}catch(e){}});db.r18mig=R18_V;return n+1}

/* ================================================================ C · Export: order kind stays 'direct' (no Quota · price via Sales Director) · shown as Export */
CR7_REPS.push({id:'sales-ex',group:'Export',name:'Sales Export (ผู้ดูแล Export)'});
[{id:'sales-ex',role:'salesRep',group:'Export',name:'Sales Export (ผู้ดูแล Export)'},{id:'sa-export',role:'salesAdmin',group:'Export',name:'Admin · Export'}].forEach(p=>{if(!fuProfiles.some(x=>x.id===p.id))fuProfiles.push(Object.assign({},p))});
CR7_PAGES['sales-ex']=CR7_PAGES['sales-tt'].slice();CR7_PAGES['sa-export']=CR7_PAGES['sa-direct'].slice();
{const B=orgSalesProfiles;orgSalesProfiles=function(){const L=B.apply(this,arguments);return L.some(u=>u.id==='sa-export')?L:L.concat([{id:'sa-export',name:'Admin · Export',managerId:null,group:'Export'}])}}
{const B=orgPartnerGroup;orgPartnerGroup=function(p){return r18ExP(p)?'Export':B.apply(this,arguments)}}
function r18SaEx(){return!!session&&session.role==='salesAdmin'&&orgSessionGroup()==='Export'}
{const B=visiblePartner;visiblePartner=function(p){if(!p||!session)return false;const r=session.role;
 if(r18SaEx())return workIdentityValid()&&r18ExP(p);
 if(r==='salesAdmin'&&orgSessionGroup()==='Direct'&&r18ExP(p))return false;
 return B.apply(this,arguments)}}
{const B=workCanVisit;workCanVisit=function(v){if(r18SaEx())return workIdentityValid()&&CR7_PAGES['sa-export'].includes(v);return B.apply(this,arguments)}}
r4ChOf=(B=>function(o){return r18Ex(o)?'Export':B.apply(this,arguments)})(r4ChOf);
r4A1Who=(B=>function(o){return r18Ex(o)?'adminExport':B.apply(this,arguments)})(r4A1Who);
r4CanA1=(B=>function(o){if(o&&r18Ex(o)&&session&&!r4Root()&&canAccessOrder(o))return session.role==='salesAdmin'&&r4Grp()==='Export';return B.apply(this,arguments)})(r4CanA1);
r4CanSubmit=(B=>function(o){if(o&&r18Ex(o)&&session&&canAccessOrder(o)&&['salesRep','salesAdmin'].includes(session.role)&&r4Grp()==='Export')return true;return B.apply(this,arguments)})(r4CanSubmit);
{const B=cr7CanDraft;cr7CanDraft=function(o){if(o&&r18Ex(o)&&session&&canAccessOrder(o)&&['salesRep','salesAdmin'].includes(session.role)&&r4Grp()==='Export')return true;return B.apply(this,arguments)}}
if(typeof cr7CanCreate==='function'){const B=cr7CanCreate;cr7CanCreate=function(kind){if(kind==='direct'&&r18SaEx())return workIdentityValid();return B.apply(this,arguments)}}
/* order no. OR-EX-YYMM-#### */
{const B=cr7NewOrder;cr7NewOrder=function(pid){R18.ex=r18ExP(partner(pid));try{const o=B.apply(this,arguments);if(o&&R18.ex){o.kind='direct';if(!String(o.entryMode||'').startsWith('r4:'))o.entryMode='r4:export'}return o}finally{R18.ex=false}}}
{const B=trNo;trNo=function(prefix,time){if(prefix==='OR'&&R18.ex)return r4Code('OR-EX',time);return B.apply(this,arguments)}}
/* channel slots: Shipping tab EX · review queue ex · orders kind filter */
R4S_CHS.splice(R4S_CHS.indexOf('TT')+1,0,'EX');Object.assign(R4S_CHP,{EX:'export',ON:'ecom'});
r4sChOf=(B=>function(o){return r18Ex(o)?'EX':B.apply(this,arguments)})(r4sChOf);
r4sChParam=(B=>function(v){const s=String(v||'').toLowerCase();if(s==='ex'||s==='export')return'EX';if(s==='ecom'||s==='ec')return'ON';return B.apply(this,arguments)})(r4sChParam);
R6I_CHS.splice(R6I_CHS.indexOf('tt')+1,0,'ex');
r6iChOf=(B=>function(o){return r18Ex(o)?'ex':B.apply(this,arguments)})(r6iChOf);
r6iScopeChs=(B=>function(){if(session&&r4Grp()==='Export')return['ex'];return B.apply(this,arguments)})(r6iScopeChs);
{const B=ofbBar;ofbBar=function(cfg){if(cfg&&cfg.id==='orders'&&Array.isArray(cfg.more)){const K=CR7_KINDS.map(k=>[k,t('cr7K_'+k)]);K.splice(K.findIndex(x=>x[0]==='tt')+1,0,['export',t('cr7K_export')]);
 const kind={key:'kind',label:t('cr7KindF'),opts:[['all',t('all')],...K]};cfg=Object.assign({},cfg,{more:cfg.more.some(m=>m.key==='kind')?cfg.more.map(m=>m.key==='kind'?kind:m):[kind,...cfg.more]})}return B.call(this,cfg)}}
{const B=cr4OrderBase;cr4OrderBase=function(){const s=ofbState('orders')||{};if(s.kind==='export'){s.kind='all';try{return B.apply(this,arguments).filter(r18Ex)}finally{s.kind='export'}}const L=B.apply(this,arguments);return s.kind==='direct'?L.filter(o=>!r18Ex(o)):L}}
/* create-order card Export (Other card rules: editable price · no Quota column) */
R4E_CARDS.push('export');R4E_IC.export='🌏';
r4eCards=(B=>function(){const C=B.apply(this,arguments);if(!session||!workIdentityValid())return C;const g=jeGroup(),all=r4eAll(),M=jeModes();
 if(r18SaEx()||(session.role==='salesRep'&&g==='Export'))return['export'];
 if(M.includes('proof')&&all&&!C.includes('export'))C.push('export');return C})(r4eCards);
function r18Card(){return R18.asOther?'export':R4E&&R4E.card}
function r18AsOther(B){return function(){if(!R4E||R4E.card!=='export')return B.apply(this,arguments);R4E.card='other';R18.asOther=true;try{return B.apply(this,arguments)}finally{R4E.card='export';R18.asOther=false}}}
['r4ePrice','r4eLinesPane','r4gGrid','r4eSubmit'].forEach(k=>{if(typeof window[k]==='function')window[k]=r18AsOther(window[k])});
{const B=r4eSave;r4eSave=function(){if(!R4E||R4E.card!=='export')return B.apply(this,arguments);const f=r18AsOther(B),r=f.apply(this,arguments);const o=r4eOrder();if(o&&r18ExP(partner(o.partner))){o.kind='direct';o.entryMode='r4:export'}return r}}
if(typeof r4gFromOrder==='function'){const B=r4gFromOrder;r4gFromOrder=function(o,card){return B.call(this,o,card==='export'?'other':card)}}
{const B=r4eOpenOrder;r4eOpenOrder=function(id){const o=db.orders.find(x=>x.id===id);if(o&&r18Ex(o)&&!String(o.entryMode||'').startsWith('r4:export'))o.entryMode='r4:export';const r=B.apply(this,arguments);
 if(o&&R4E&&R4E.card==='export'&&R4E.orderId===o.id){const S=getOrderLines(o);R4E.lines.forEach(l=>{if(l.ty==='sale'){const x=S.find(y=>y.sku===l.sku&&(y.lineType||'sale')==='sale');if(x)l.price=x.price}})}return r}}
r4eModeName=(B=>function(o){return r18Ex(o)?t('r4eC_export'):B.apply(this,arguments)})(r4eModeName);
{const B=jeCustomers;jeCustomers=function(mode){const L=B.apply(this,arguments);if(mode!=='proof')return L;let c=r18Card();if(!c&&(r18SaEx()||r4Grp()==='Export'))c='export';
 if(c==='export'){const S=new Set(L.map(p=>p.id));(db.partners||[]).forEach(p=>{if(r18ExP(p)&&!S.has(p.id)&&visiblePartner(p))L.push(p)});return L.filter(r18ExP)}if(c==='other')return L.filter(p=>!r18ExP(p));return L}}
/* users page: team row · flow chain row · ECOM flow per this CR */
{const B=r5uTeamHTML;r5uTeamHTML=function(){const h=B.apply(this,arguments),row=`<tr data-r5u-team-row="EX"><td><b>Export</b></td><td>${r18L('Sales Director (ราคา)','Sales Director (price)')}</td><td>${r18L('ผู้ดูแล Export','Export owner')}</td><td>Admin · Export</td><td><b>${r18L('ไม่มี Quota','No quota')}</b> · ${r18L('ล็อกแค่ของ · ส่งต่างประเทศ (Forwarder)','stock lock only · overseas (forwarder)')}</td></tr>`;
 return h.indexOf('data-r5u-team-row="OT"')>=0?h.replace('<tr data-r5u-team-row="OT">',row+'<tr data-r5u-team-row="OT">'):h.replace('</tbody>',row+'</tbody>')}}
{const B=r5uFlows;r5uFlows=function(){const F=B.apply(this,arguments),W=r18L,i=F.findIndex(f=>f[0]==='on');
 if(i>=0)F[i]=['on','ECOM',W('ระบบ (Website · LINE · LINE MyShop)','System (Website · LINE · LINE MyShop)'),W('อัตโนมัติ (ข้อยกเว้น → Admin ECOM) → ระบบสร้าง Invoice ทันที','Automatic (exceptions → Admin ECOM) → the system issues the Invoice'),'—','Sales Manager ECOM','IV / TS','ECOM'];
 const j=F.findIndex(f=>f[0]==='tt');F.splice(j+1,0,['ex','Export',W('ผู้ดูแล Export (ราคาผ่าน Sales Director)','Export owner (price via Sales Director)'),'Admin Export',W('บัญชี','Accounting'),'Sales Director','IV / TS',`<b>${W('ไม่มี','None')}</b> (${W('ล็อกแค่ของ','stock lock only')})`]);return F}}
if(typeof R5U_CHL!=='undefined')R5U_CHL.EX='Export';

/* ================================================================ C2 · Shipping: Forwarder ต่างประเทศ · B/L / AWB · ยืนยันถึงปลายทาง */
R14_OSUB.push('pl','ci','bl','co');R14_GRP.fwd='ship';if(typeof R16_SUBS!=='undefined')R16_SUBS.push('fwd');
r16Method=(B=>function(o){if(o&&r18Ex(o)&&o.r16m!=='pickup')return'forwarder';return B.apply(this,arguments)})(r16Method);
r14Sub=(B=>function(o){const s=B.apply(this,arguments);if(s&&o&&cr7Stage(o)===5&&r16Method(o)==='forwarder')return'fwd';return s})(r14Sub);
r14Src=(B=>function(o,sub){if(o&&r16Method(o)==='forwarder'){const a=o.r18awb||{};if(sub==='fwd')return['Forwarder',a.fw||'—',a.at||o.shippedAt];if(sub==='done'&&o.r18arr)return[t('r18EvArr'),a.fw||'Forwarder',o.r18arr.at];if(sub==='wait')return['WMS',t('r18WaitFw'),(r14Wms(o)||{}).at]}return B.apply(this,arguments)})(r14Src);
r16MPass=(B=>function(r,m){if(m==='forwarder')return r.m==='forwarder';if(r.m==='forwarder'&&(m==='courier'||m==='notrk'||m==='-'))return false;return B.apply(this,arguments)})(r16MPass);
r14Need=(B=>function(o){const N=B.apply(this,arguments);if(o&&r18Ex(o)&&cr7Stage(o)>=5&&!N.includes('bl'))N.push('bl');return N})(r14Need);
r14Miss=(B=>function(o){const M=B.apply(this,arguments);return M.filter(k=>k!=='bl'||!r14Files(o,'other').some(f=>f.sub==='bl'))})(r14Miss);
function r18AwbTxt(o){const a=o&&o.r18awb;return a&&a.no?a.no+(a.fw?' · '+a.fw:''):''}
r16TrkCell=(B=>function(r){if(r.m!=='forwarder')return B.apply(this,arguments);const o=r.o,id=esc(o.id),a=o.r18awb,s=cr7Stage(o),can=r16CanAct(o);
 if(a&&a.no)return`<span class="r16-trk r18-awb" data-r16-trk="awb">${esc(a.no)}${a.fw?` · ${esc(a.fw)}`:''}</span>${can&&s<6?`<button type="button" class="linkish" data-r18-awb="${id}" data-c5-keep>${t('r18AwbEdit')}</button>`:''}`;
 if(s===4)return`<span class="muted" data-r16-trk="fwwait">${t('r18WaitFw')}</span>`;
 return can?r4sB('r18-awbbtn',`data-r18-awb="${id}" data-r16-trk="awbnone"`,'✎ '+t('r18Awb')):`<span class="muted" data-r16-trk="awbnone">${t('r18AwbNeed')}</span>`})(r16TrkCell);
r4sNext=(B=>function(r){const h=B.apply(this,arguments);if(!r||r.m!=='forwarder')return r18NoMock(h);const o=r.o,id=esc(o.id),can=r16CanAct(o);let main='';
 if(r.st==='wait')main=`<span class="r4s-wait" data-r4s-wait data-r16-nx="waitwms">${t('r16N_waitWms')}</span>`;
 else if(r.st==='ship')main=can?r4sB('r4s-nx primary',`data-r18-arr="${id}" data-r4s-nx="arr"`,'✓ '+t('r18Arr')):`<span class="r4s-wait" data-r4s-wait>${t('r14N_waitWh')}</span>`;
 else main=`<span class="r18-arrd" data-r4s-nx="arrived">${esc(tp('r18ArrDone',{d:r14At((o.r18arr||{}).at||o.deliveredAt)}))}</span>`;
 const mock=r4sMock()&&r18Sim()&&r.st==='wait'&&typeof cr7HookCan==='function'&&cr7HookCan()?`<button type="button" class="r14-mock" data-r14-mock="${id}" data-c5-keep>${t('r14N_mock')}</button>`:'';return main+mock})(r4sNext);
function r18NoMock(h){return r18Sim()?h:String(h).replace(/<button type="button" class="r14-mock"[^>]*>[\s\S]*?<\/button>/g,'')}
function r18AskAwb(id){const o=db.orders.find(x=>x.id===id);if(!o)return;const a=o.r18awb||{};
 showModal(`<div class="dialogbody r14-dlg r18-dlg" data-r18-awbbox="${esc(id)}"><h2>✎ ${esc(tp('r18AwbH',{o:id}))}</h2>
 <label class="r14-fld">${t('r18AwbNo')} <input type="text" maxlength="40" data-r18-awbno value="${esc(a.no||'')}" placeholder="AWB 176-12345675"></label>
 <label class="r14-fld">${t('r18AwbFw')} <input type="text" maxlength="60" data-r18-awbfw value="${esc(a.fw||'')}" placeholder="DHL Global Forwarding"></label>
 <p class="bad small" data-r18-err></p><div class="r14-btns"><button type="button" data-close>${t('r14Cancel')}</button><button type="button" class="primary" data-r18-awbok>${r18L('บันทึก','Save')}</button></div></div>`);bindClose()}
function r18SetAwb(id,no,fw){const o=db.orders.find(x=>x.id===id);if(!o||!r18Ex(o))return{ok:false,error:'required'};no=String(no||'').trim().slice(0,40);if(!no)return{ok:false,error:'r18AwbNeed'};
 o.r18awb={no,fw:String(fw||'').trim().slice(0,60),at:Date.now(),by:typeof r14Me==='function'?r14Me():(session&&session.role)};orderEvent(o,'r18EvAwb',no);persist();return{ok:true}}
function r18AskArr(id){const o=db.orders.find(x=>x.id===id);if(!o)return;const d=new Date(Date.now()+7*36e5).toISOString().slice(0,10);
 showModal(`<div class="dialogbody r14-dlg r18-dlg" data-r18-arrbox="${esc(id)}"><h2>✓ ${esc(tp('r18ArrH',{o:id}))}</h2><p class="small muted">${esc(r18AwbTxt(o)||t('r18AwbNeed'))}</p>
 <label class="r14-fld">${t('r18ArrAt')} <input type="date" data-r18-arrat value="${d}"></label>
 <label class="r14-fld">${t('r18ArrFile')} <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" data-r18-arrf></label>
 <p class="bad small" data-r18-err></p><div class="r14-btns"><button type="button" data-close>${t('r14Cancel')}</button><button type="button" class="primary" data-r18-arrok>${t('r18Arr')}</button></div></div>`);bindClose()}
function r18Arrive(id,v){v=v||{};const o=db.orders.find(x=>x.id===id);if(!o||!r18Ex(o)||cr7Stage(o)!==5)return{ok:false,error:'required'};
 if(v.file){const e=r14Check(o,v.file);if(e)return{ok:false,error:e}}const at=v.at?new Date(v.at+'T12:00:00+07:00').getTime():Date.now();
 o.r18arr={at,by:typeof r14Me==='function'?r14Me():(session&&session.role),cat:Date.now()};if(v.file){const r=r14Upload(o.id,'other',v.file,{sub:'pod'});if(r.ok)o.r18arr.file=r.file.id}
 o.ship='delivered';o.deliveredAt=at;delete o.deliveryFail;orderEvent(o,'r18EvArr',fmtDate(dateKey(at)));persist();return{ok:true}}

/* ================================================================ A · the Shipping filter bar */
R4S.att=R4S.att||[];
function r18Norm(){if(!Array.isArray(R4S.att))R4S.att=[];if(['problem','docmiss','unprinted','reprint'].includes(R4S.st)){if(!R4S.att.includes(R4S.st))R4S.att.push(R4S.st);R4S.st='all'}if(!['wait','ship','done','all'].includes(R4S.st))R4S.st='wait'}
function r18AttOk(r,k){return k==='problem'?r.w.length>0:k==='over'?(r.w.includes('over')||r.w.includes('pickover')):k==='today'?r.st!=='done'&&r.dd===0:k==='docmiss'?r.miss.length>0:k==='unprinted'?!!r.unprinted:k==='reprint'?!!r.reprint:false}
r4sPass=(B=>function(r,skip){if(!B.apply(this,arguments))return false;if(skip!=='att'&&R4S.att&&R4S.att.length&&!R4S.att.some(k=>r18AttOk(r,k)))return false;return true})(r4sPass);
r4sReset=(B=>function(){B.apply(this,arguments);R4S.att=[];R4S.st='wait';R4S.dk='doc'})(r4sReset);
function r18FCount(){return(R4S.date!=='all'?1:0)+(R4S.due!=='all'?1:0)+(R4S.courier&&R4S.courier!=='all'?1:0)}
function r18MOpts(A){const cs=[...new Set(A.filter(r=>r.m==='courier').map(r=>r.courier).filter(Boolean))].sort();
 return[['all',t('r16M_all')],['courier',t('r16M_courier')],...cs.map(c=>['c:'+c,tp('r16M_c',{c})]),['notrk',t('r16M_notrk')],['pickup',t('r16M_pickup')],['platform',t('r16M_platform')],['forwarder',t('r16M_forwarder')]]}
function r18MCur(){const c=R4S.courier||'all';return c==='-'?'notrk':!/^(all|courier|pickup|platform|notrk|forwarder|c:)/.test(c)?'c:'+c:c}
function r18Active(A){const L=[],M=r18MOpts(A);
 if(R4S.date!=='all')L.push(['date',`${t('r16DateK_'+(R4S.dk||'doc'))}: ${R4S.date==='custom'?(R4S.from||'…')+' – '+(R4S.to||'…'):t('r4sD_'+R4S.date)}`]);
 if(R4S.due!=='all')L.push(['due',`${t('r18FDue')}: ${t('r4sDue_'+R4S.due)}`]);
 if(R4S.courier&&R4S.courier!=='all'){const c=r18MCur(),m=M.find(x=>x[0]===c);L.push(['m',`${t('r18FM')}: ${m?m[1]:c}`])}
 (R4S.att||[]).forEach(k=>L.push(['att:'+k,'⚑ '+t('r18A_'+k)]));
 if(String(R4S.q||'').trim())L.push(['q',`${t('r18Q')}: “${String(R4S.q).trim()}”`]);return L}
function r18Clear(k){if(!k||k==='all'){Object.assign(R4S,{st:'wait',date:'all',from:'',to:'',due:'all',courier:'all',q:'',dk:'doc',page:1});R4S.att=[];return}
 if(k==='date')Object.assign(R4S,{date:'all',from:'',to:''});else if(k==='due')R4S.due='all';else if(k==='m')R4S.courier='all';else if(k==='q')R4S.q='';else if(k.startsWith('att:'))R4S.att=R4S.att.filter(x=>x!==k.slice(4));R4S.page=1}
r4sListPage=function(){r18Norm();const A=r4sAll(),all=r4sRows(A),pages=Math.max(1,Math.ceil(all.length/R4S.per));if(R4S.page>pages)R4S.page=pages;const a=(R4S.page-1)*R4S.per,R=all.slice(a,a+R4S.per);
 const tabs=r4sTabs(A),chips=r4sChips(A),seg=['wait','ship','done','all'].map(k=>chips.find(x=>x.k===k)).filter(Boolean);
 const chip=(attr,k,cur,label,cnt)=>`<button type="button" class="r4s-chip${cur===k?' on':''}" data-${attr}="${k}" aria-pressed="${cur===k}">${label}${cnt!=null?` <i>${n(cnt)}</i>`:''}</button>`;
 const attN=k=>A.filter(r=>r4sPass(r,'att')&&r18AttOk(r,k)).length,attAll=A.filter(r=>r4sPass(r,'att')&&R18_ATT.some(k=>r18AttOk(r,k))).length,attC=R4S.att.length?all.length:attAll;
 const pc=Object.fromEntries(R14_DT.map(ty=>[ty,r14Order(all,[ty],'order',false).length])),fc=r18FCount(),act=r18Active(A),op=k=>R18.open===k?' open':'',M=r18MOpts(A),mc=r18MCur(),cw=[32,134,104,140,70,44,290,112,112];
 const pager=pages>1||all.length?`<div class="r4s-pager c5-pager" data-r4s-pager><span>${tp('r4sRange',{a:all.length?a+1:0,b:a+R.length,n:n(all.length)})}</span><span class="r4s-pages">${r4sB('',`data-r4s-page="${R4S.page-1}" aria-label="‹"`,'‹','',R4S.page<=1)}${Array.from({length:pages},(_,i)=>r4sB(R4S.page===i+1?'on':'',`data-r4s-page="${i+1}"`,String(i+1))).join('')}${r4sB('',`data-r4s-page="${R4S.page+1}" aria-label="›"`,'›','',R4S.page>=pages)}</span></div>`:'';
 const selN=r4sSelRows(A).length;
 return`<div class="r4s r14 r16 r18" data-r4s data-r14 data-r18>
<div class="r4s-top"><div class="r4s-tabs" role="tablist">${tabs.map(x=>`<button type="button" role="tab" class="r4s-tab${R4S.ch===x.k?' on':''}" aria-selected="${R4S.ch===x.k}" data-r4s-ch="${x.k}" data-n="${x.n}">${esc(x.label)} <b>${n(x.n)}</b></button>`).join('')}</div>
 <div class="r4s-tools">${r4sB('','data-r4s-refresh','↻ '+t('r4sRefresh'))}${r4sB('','data-r4s-go="handover"',t('r4sHandover'))}${r4sB('','data-r4s-go="report"',t('r4sReport'))}${r4sB('','data-r14-cfg',t('r14CfgBtn'))}</div></div>
<section class="r4s-card r18-bar" data-r18-bar>
 <div class="r18-qrow"><span class="r18-qic" aria-hidden="true">🔍</span><input type="search" class="r4s-q r18-q" data-r4s-q value="${esc(R4S.q)}" placeholder="${esc(t('r4sQ'))}" aria-label="${esc(t('r4sQ'))}"></div>
 <div class="r18-row">
  <div class="r18-seg" role="group" aria-label="${esc(t('r4sStL'))}" data-r18-seg>${seg.map(x=>`<button type="button" class="r18-sb${R4S.st===x.k?' on':''}" data-r4s-st="${x.k}" data-n="${x.n}" aria-pressed="${R4S.st===x.k}">${esc(x.label)} <i>${n(x.n)}</i></button>`).join('')}</div>
  <details class="r18-pop" data-r18-pop="att"${op('att')}><summary class="r18-btn r18-attb${R4S.att.length?' on':''}" data-r18-sum="att" data-n="${attC}">⚑ ${t('r18Att')}${R4S.att.length?` (${R4S.att.length})`:''} <i>${n(attC)}</i> ▾</summary>
   <div class="r18-menu" role="menu">${R18_ATT.map(k=>`<label class="r18-opt"><input type="checkbox" data-r18-att="${k}" ${R4S.att.includes(k)?'checked':''}> <span>${esc(t('r18A_'+k))}</span> <i data-n="${attN(k)}">${n(attN(k))}</i></label>`).join('')}</div></details>
  <details class="r18-pop" data-r18-pop="flt"${op('flt')}><summary class="r18-btn${fc?' on':''}" data-r18-sum="flt" data-n="${fc}">☰ ${t('r18Flt')}${fc?` (${fc})`:''} ▾</summary>
   <div class="r18-menu r18-fmenu">
    <div class="r18-fsec" data-r18-fsec="date"><b>${t('r18FDate')}</b><select class="r16-dk" data-r16-dk aria-label="${esc(t('r18FDate'))}">${['doc','order'].map(k=>`<option value="${k}" ${R4S.dk===k?'selected':''}>${t('r16DateK_'+k)}</option>`).join('')}</select>
     <div class="r18-chips">${['all','today','7','14','30','custom'].map(k=>chip('r4s-date',k,R4S.date,t('r4sD_'+k))).join('')}</div>${R4S.date==='custom'?`<div class="r18-rng"><label>${t('r4sFrom')} <input type="date" data-r4s-from value="${esc(R4S.from)}"></label><label>${t('r4sTo')} <input type="date" data-r4s-to value="${esc(R4S.to)}"></label></div>`:''}</div>
    <div class="r18-fsec" data-r18-fsec="due"><b>${t('r18FDue')}</b><div class="r18-chips">${['all','today','tmr','over','none'].map(k=>chip('r4s-due',k,R4S.due,t('r4sDue_'+k))).join('')}</div></div>
    <div class="r18-fsec" data-r18-fsec="m"><b>${t('r18FM')}</b><select data-r4s-courier data-r16-msel aria-label="${esc(t('r18FM'))}">${M.map(([v,l])=>`<option value="${esc(v)}" ${mc===v?'selected':''}>${esc(l)}</option>`).join('')}</select></div>
   </div></details>
  <span class="r18-sp"></span>${r4sB('','data-r4s-xls','⤓ '+t('r4sXls'))}</div>
 ${act.length?`<div class="r18-act" data-r18-act><span class="r18-actl">${t('r18Act')}</span>${act.map(([k,l])=>`<span class="r18-ac" data-r18-ac="${esc(k)}">${esc(l)} <button type="button" class="r18-x" data-r18-x="${esc(k)}" aria-label="×">×</button></span>`).join('')}<button type="button" class="linkish r18-clr" data-r18-clear>${t('r18Clear')}</button></div>`:''}
</section>
<section class="r4s-card r4s-list"><div class="r4s-lhead"><h2 data-r4s-count="${all.length}">${t('r4sListH')} (${n(all.length)})</h2>
 <div class="r18-ltools"><details class="r18-pop r18-prt" data-r18-pop="print"${op('print')}><summary class="r18-btn" data-r18-sum="print">🖨 ${t('r18Print')} ▾</summary><div class="r18-menu r18-pmenu" data-r4s-pall><small>${t('r18PrAll')}</small>${R14_DT.map(ty=>r4sB('r18-pi',`data-r14-printty="${ty}" data-n="${pc[ty]}"`,`${esc(t('r14DN_'+ty))} (${n(pc[ty])})`,'',!pc[ty])).join('')}<hr>${r4sB('r18-pi','data-r14-bulkprint data-r18-prsel',t('r18PrSel')+(selN?` (${n(selN)})`:''),selN?'':t('r18PrSelWhy'),!selN)}</div></details>
 ${r14CanUp()?r4sB('r14-bubtn','data-r14-bulkup',t('r14BuBtn')):''}
 <label class="r4s-sort">${t('r4sSortL')} <select data-r4s-sort>${[['due',t('r4sSort_due')],['docOld',t('r16Sort_docOld')],['docNew',t('r16Sort_docNew')],['new',t('r4sSort_new')]].map(([v,l])=>`<option value="${v}" ${R4S.sort===v?'selected':''}>${l}</option>`).join('')}</select></label></div></div>
 <div class="r4s-scroll r14-scroll"><table class="r4s-table r14-table c5-skip" data-r4s-table data-r14-table><colgroup>${cw.map(w=>`<col style="width:${w}px">`).join('')}</colgroup><thead><tr><th class="r4s-c1"><input type="checkbox" data-r4s-all ${R.length&&R.every(r=>R4S.sel.has(r.id))?'checked':''} aria-label="${esc(t('r4sT_all'))}"></th>
 ${['st','cust','order','due','qty','docs','track','next'].map(k=>`<th class="r14-h-${k}${k==='qty'?' num':''}" data-r14-th="${k}">${t('r14C_'+k)}</th>`).join('')}</tr></thead>
 <tbody>${R.map(r4sRowHTML).join('')||`<tr><td colspan="9"><div class="empty">${t('r4sNone')}</div></td></tr>`}</tbody></table></div>${pager}</section>
${r4sBulk(A)}</div>`};
/* ECOM sub-channel under the customer · Export country */
r4sRowHTML=(B=>function(r){const h=B.apply(this,arguments);if(!r||!r.o)return h;let add='';if(r.ch==='ON'){const s=r18Sub(r.o);add=`<small class="r18-sub" data-r18-sub="${s}">${esc(R18_SUBN[s]||s)}</small>`}
 return add?String(h).replace(/(<span class="r4s-ch r4s-ch-ON"[^>]*>[^<]*<\/span>)/,'$1'+add).replace(/<span data-r14-po><i class="muted">[^<]*<\/i><\/span>/,''):h})(r4sRowHTML);   // ECOM needs no PO
/* URL: ?att= · date · from · to · dk · due · m · q (the old ?status=problem etc. → ต้องดูแล) */
function r18Hp(){const m=/^#workQueue\?(.*)$/.exec(location.hash||'');return new URLSearchParams(m?m[1]:'')}
r4sFromUrl=(B=>function(){const fresh=(location.search+'|'+location.hash)!==R4S.url;B.apply(this,arguments);if(!fresh)return;const p=r4sParams();
 if(p.att)R4S.att=String(p.att).split(',').filter(k=>R18_ATT.includes(k));else R4S.att=[];
 if(['today','7','14','30','custom'].includes(p.date)){R4S.date=p.date;R4S.from=p.from||'';R4S.to=p.to||''}else if(p.date==null){R4S.date='all';R4S.from='';R4S.to=''}
 R4S.dk=p.dk==='order'?'order':'doc';if(p.due==null)R4S.due='all';if(p.m)R4S.courier=p.m;else R4S.courier='all';R4S.q=p.q||'';r18Norm()})(r4sFromUrl);
r4sWriteUrl=(B=>function(){B.apply(this,arguments);if(view!=='workQueue'||(typeof selectedOrderId!=='undefined'&&selectedOrderId))return;const p=r18Hp();['att','date','from','to','dk','due','m','q'].forEach(k=>p.delete(k));
 if(p.get('status')==='all'&&R4S.att.length)p.delete('status');
 if(R4S.att.length)p.set('att',R4S.att.join(','));if(R4S.date!=='all'){p.set('date',R4S.date);if(R4S.date==='custom'){if(R4S.from)p.set('from',R4S.from);if(R4S.to)p.set('to',R4S.to)}}
 if(R4S.dk==='order')p.set('dk','order');if(R4S.due!=='all')p.set('due',R4S.due);if(R4S.courier&&R4S.courier!=='all')p.set('m',R4S.courier);if(String(R4S.q||'').trim())p.set('q',String(R4S.q).trim());
 const h='#workQueue'+(String(p)?'?'+p:'');if(h!==location.hash){history.replaceState(null,'',location.pathname+location.search+h)}R4S.url=location.search+'|'+location.hash})(r4sWriteUrl);

/* ================================================================ events */
document.addEventListener('toggle',e=>{const d=e.target;if(!d||!d.matches||!d.matches('[data-r18-pop]'))return;const k=d.dataset.r18Pop;
 if(d.open){R18.open=k;document.querySelectorAll('[data-r18-pop][open]').forEach(x=>{if(x!==d)x.open=false})}else if(R18.open===k)R18.open=null},true);
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.closest)return;
 if(el.matches('[data-r18-att]')){const k=el.dataset.r18Att;R4S.att=(R4S.att||[]).filter(x=>x!==k);if(el.checked)R4S.att.push(k);R4S.att.sort((a,b)=>R18_ATT.indexOf(a)-R18_ATT.indexOf(b));R4S.page=1;render();return}});
document.addEventListener('click',e=>{const el=e.target&&e.target.closest?e.target:null;if(!el)return;
 if(!el.closest('[data-r18-pop]')&&R18.open){R18.open=null;document.querySelectorAll('[data-r18-pop][open]').forEach(x=>x.open=false)}
 const x=el.closest('[data-r18-x]');if(x){e.preventDefault();r18Clear(x.dataset.r18X);render();return}
 if(el.closest('[data-r18-clear]')){e.preventDefault();r18Clear('all');R18.open=null;render();return}
 const sim=el.closest('.c5-mock');if(sim){r18SetSim(!r18Sim());render();return}
 const aw=el.closest('[data-r18-awb]');if(aw){e.preventDefault();e.stopPropagation();r18AskAwb(aw.dataset.r18Awb);return}
 const ar=el.closest('[data-r18-arr]');if(ar){e.preventDefault();e.stopPropagation();r18AskArr(ar.dataset.r18Arr);return}
 if(el.closest('[data-r18-awbok]')){const box=el.closest('[data-r18-awbbox]'),r=r18SetAwb(box.dataset.r18Awbbox,box.querySelector('[data-r18-awbno]').value,box.querySelector('[data-r18-awbfw]').value);
  if(!r.ok){box.querySelector('[data-r18-err]').textContent=t(r.error);return}r18Close();toast(t('r18Saved'));render();return}
 if(el.closest('[data-r18-arrok]')){const box=el.closest('[data-r18-arrbox]'),f=box.querySelector('[data-r18-arrf]'),r=r18Arrive(box.dataset.r18Arrbox,{at:box.querySelector('[data-r18-arrat]').value,file:f&&f.files&&f.files[0]});
  if(!r.ok){box.querySelector('[data-r18-err]').textContent=t(r.error);return}r18Close();toast(t('r18ArrOk'));render();return}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&R18.open){R18.open=null;document.querySelectorAll('[data-r18-pop][open]').forEach(x=>x.open=false)}});
/* the ข้อมูลจำลอง pill = switch for the simulation tools */
{const B=render;render=function(){const r=B.apply(this,arguments);try{document.querySelectorAll('.c5-mock').forEach(p=>{const on=r18Sim();p.classList.toggle('on',on);p.setAttribute('role','button');p.setAttribute('tabindex','0');p.setAttribute('aria-pressed',String(on));p.title=t('r18SimTip');p.dataset.r18Sim=on?'1':'0'})}catch(e){}return r}}

/* ================================================================ D · samples: ECOM + Export (10 per Stage kept) */
const R18_NAMES={line:['คุณพิมพ์ชนก','คุณธีรา'],lms:['สุกัญญา บุญอ่ำ','วรรณา ศรีสุข'],web:['กันณพงศ์ ธนรัตน์ตระกูล','ณัฐธิดา มีสุข','ปวีณา ทองดี']};
const R18_PLAN={1:{ec:[],ex:'direct-export'},2:{ec:['web!','lms!'],ex:'direct-gbt'},3:{ec:[],ex:'direct-export'},4:{ec:['plat','line','lms','web'],ex:'direct-gbt'},5:{ec:['lms','web'],ex:'direct-export'},6:{ec:['line','web'],ex:'direct-gbt'}};
function r18Rename(map){const K=Object.keys(map);if(!K.length)return;let s=JSON.stringify(db);K.forEach(a=>{s=s.replace(new RegExp(a.replace(/[-]/g,'\\-')+'(?![0-9])','g'),map[a])});const nd=JSON.parse(s);Object.keys(nd).forEach(k=>{db[k]=nd[k]})}
function r18Swap(o,pid){const p=partner(pid),ok=!!o.submit&&cr7SubmitOk(o);o.partner=pid;o.customer=p?p.name:o.customer;const d=orderDoc(o);if(d)d.partner=pid;cr7OrderHolds(o.id).forEach(h=>{h.partner=pid});if(ok)o.submit.fp=orderFingerprint(o)}
function r18Shape(force){if(!db||!Array.isArray(db.orders))return 0;if(!force&&db.r18shape===R18_V)return 0;r18HideEx(false);if(db.r18shape===R18_V&&force!=='again'&&db.orders.some(o=>o.sample&&o.status!=='cancelled'&&r18Ex(o)))return 0;r18Partners();
 const S=st=>db.orders.filter(o=>o.sample&&o.status!=='cancelled'&&cr7Stage(o)===st).sort((a,b)=>String(a.id).localeCompare(String(b.id)));if(!S(4).length)return 0;
 const used=new Set(),ren={},seq={EC:0,EX:0},nm={line:0,lms:0,web:0},H=36e5,now=Date.now();
 const yymm=o=>(String(o.id).match(/-(\d{4})-\d+$/)||[])[1]||trYYMM(o.time||now);
 db.orders.forEach(o=>{const m=/^OR-(EC|EX)-\d{4}-(\d+)$/.exec(o.id);if(m)seq[m[1]]=Math.max(seq[m[1]],+m[2])});
 const newId=(o,c)=>{seq[c]++;return`OR-${c}-${yymm(o)}-${String(seq[c]).padStart(4,'0')}`};
 const toEc=(o,role,st)=>{const plat=role==='plat',sub=plat?'shopee':role.replace('!',''),pid=r18EcPid(sub)||(plat?'ec-shopee':({line:'ec-lineoa',lms:'ec-linecommerce',web:'ec-web'})[sub]),was=cr7Kind(o);
  if(!/^OR-EC-/.test(o.id))ren[o.id]=newId(o,'EC');r18Swap(o,pid);o.kind=plat?'marketplace':'online';delete o.mtMode;
  if(plat){o.channel='originShopee';o.r14plat=true;o.customer=(partner(pid)||{}).name}else{o.channel='originManual';delete o.r14plat;const L=R18_NAMES[sub];o.customer=L[nm[sub]++%L.length];o.phone=o.phone||'08'+String(10000000+o.id.length*7919%89999999).slice(0,8);o.address=o.address&&o.address.length>=10?o.address:'99/1 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110'}
  if(role.endsWith('!'))o.cr7Exception={reasons:['big'],at:now-5*H};else delete o.cr7Exception;
  if(st>=4&&!plat){const d=orderDoc(o);if(d){if(d.so||was!=='online'||String(d.invoice||'').slice(0,3)!==R18_BOOK[sub])r18EcomIv(o,{renumber:true})}}
  if(o.r16m==='pickup')delete o.r16m;delete o.r16pick;delete o.r16rcv;delete o.r16skip5;used.add(o.id)};
 const toEx=(o,pid,st)=>{if(!/^OR-EX-/.test(o.id))ren[o.id]=newId(o,'EX');r18Swap(o,pid);o.kind='direct';o.entryMode='r4:export';delete o.mtMode;delete o.cr7Exception;o.channel='originManual';delete o.r14plat;
  o.address='Lot 12, Tan Thuan EPZ, District 7, Ho Chi Minh City, Vietnam';if(o.r16m==='pickup')delete o.r16m;delete o.r16pick;delete o.r16rcv;delete o.r16skip5;
  if(st>=5)o.r18awb={no:st===5?'AWB 176-1234 5675':'B/L HCM2612-0081',fw:st===5?'DHL Global Forwarding':'Kuehne+Nagel',at:now-(st===5?20:70)*H,by:'Warehouse'};
  if(st===6){o.r18arr={at:o.deliveredAt||now-8*H,by:'Sales Export',cat:now-8*H};const up=r14Up();if(!up.some(f=>f.id==='seed-'+o.id+'-bl'))up.push({id:'seed-'+o.id+'-bl',oid:o.id,type:'other',sub:'bl',subName:'',name:'BL-HCM2612-0081.pdf',size:210000,mime:'application/pdf',src:'upload',by:'warehouse',byName:'Warehouse',at:now-60*H,replaces:'',seed:true,r18seed:true})}
  used.add(o.id)};
 [1,2,3,4,5,6].forEach(st=>{const plan=R18_PLAN[st],L=S(st),ec=L.filter(o=>r18Ec(o)&&!used.has(o.id)),roles=plan.ec.slice();
  // ECOM: existing ECOM orders first (the marketplace one takes 'plat'), then TT, then MT outright (courier)
  const pi=roles.indexOf('plat');if(pi>=0){const mk=ec.find(o=>cr7Kind(o)==='marketplace')||ec[0];if(mk){toEc(mk,'plat',st);roles.splice(pi,1)}}
  ec.filter(o=>!used.has(o.id)).forEach(o=>{if(roles.length)toEc(o,roles.shift(),st)});
  const pool=()=>L.filter(o=>!used.has(o.id)&&!o.r14plat&&(o.r16m!=='pickup')&&!o.deliveryFail&&((cr7Kind(o)==='tt'&&r4Case(o)===1)||cr7Kind(o)==='mt-outright'||(r18Ec(o))));
  // Export: an extra ECOM order first, else TT / MT outright
  const exFrom=pool().filter(o=>!['mt-outright','tt'].includes(cr7Kind(o)))[0]||pool().find(o=>cr7Kind(o)==='tt')||pool().find(o=>cr7Kind(o)==='mt-outright');
  if(exFrom&&!L.some(o=>r18Ex(o)&&used.has(o.id)))toEx(exFrom,plan.ex,st);
  while(roles.length){const o=pool().find(x=>cr7Kind(x)==='tt')||pool().find(x=>cr7Kind(x)==='mt-outright')||pool()[0];if(!o)break;toEc(o,roles.shift(),st)}
  L.filter(o=>r18Ec(o)&&!used.has(o.id)).forEach(o=>toEc(o,o.cr7Exception?'web!':'web',st))});
 r18Rename(ren);db.r4Seq=db.r4Seq||{};db.orders.forEach(o=>{const m=/^(OR-(?:EC|EX|TT|MT)-\d{4})-(\d+)$/.exec(o.id);if(m)db.r4Seq[m[1]]=Math.max(+db.r4Seq[m[1]]||0,+m[2])});db.r18shape=R18_V;db.r18mig=R18_V;return 1}
/* the sample builder must not pick an Export customer for its Other orders: hide them while it builds */
let r18Hidden=null;function r18HideEx(on){if(on){if(r18Hidden||!db||!Array.isArray(db.partners))return;r18Hidden=db.partners.filter(r18ExP);db.partners=db.partners.filter(p=>!r18ExP(p))}else if(r18Hidden){const ids=new Set(db.partners.map(p=>p.id));r18Hidden.forEach(p=>{if(!ids.has(p.id))db.partners.push(p)});r18Hidden=null}}
{const B=smpBuild;smpBuild=function(){r18HideEx(true);try{return B.apply(this,arguments)}finally{r18HideEx(false)}}}
{const B=r14Shape;r14Shape=function(force){const r=B.apply(this,arguments);try{r18Shape(!!(force||r))}catch(e){console.warn('r18 shape',e)}return r}}
{const B=bind;bind=function(){B.apply(this,arguments);try{if(!db)return;let ch=r18Mig();if(session&&db.r18shape!==R18_V&&(db.orders||[]).some(o=>o.sample)&&r18Shape())ch=1;if(ch){persist();setTimeout(()=>{try{render()}catch(e){}},0)}}catch(e){console.warn('r18',e)}}}

/* ================================================================ help (ⓘ) */
if(typeof HP!=='undefined'&&Array.isArray(HP.workQueue)){HP.workQueue[0]=HP.workQueue[0].slice();HP.workQueue[1]=HP.workQueue[1].slice();
 HP.workQueue[0][3]='ตัวกรอง: แถวเดียว = ค้นหา · สถานะ (รอจัดส่ง · จัดส่งแล้ว · ส่งถึงแล้ว · ทั้งหมด) · ⚑ ต้องดูแล (เลือกหลายข้อ = ตรงข้อใดข้อหนึ่ง) · ☰ ตัวกรอง (วันที่ · กำหนดส่ง · วิธีส่ง) · แถว ใช้อยู่: กด × เอาออก · 🖨 พิมพ์ ▾ ที่หัวตาราง · Export = Forwarder ต่างประเทศ (กรอกเลข B/L / AWB → ยืนยันถึงปลายทาง) · จำลอง WMS แสดงเมื่อกดป้าย ◈ ข้อมูลจำลอง';
 HP.workQueue[1][3]='Filters: one row = search · status (to ship · shipped · delivered · all) · ⚑ needs attention (several = any of them) · ☰ filters (date · due · method) · the Active row: × removes · 🖨 Print ▾ on the table head · Export = overseas forwarder (B/L / AWB no. → confirm arrival) · the WMS simulation shows after clicking the ◈ simulated-data pill'}
