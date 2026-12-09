/* ops-smp22.js — v1.10.22 · the December sample set always ends at รับออเดอร์ 26 · รอตรวจ · ยืนยันแล้ว · รอจัดส่ง · ส่งแล้ว · ส่งสำเร็จ · ยกเลิก 10
   (asked 9 Dec 2026: "ทำไม ยังมีรายการไม่ครบ … อยากได้เท่านี้เลย ในเดือน ธันวาคม").
   Why it broke: with the app open in two tabs, the tab that saves second leaves the other one "out of date" (ข้อมูลเปลี่ยนจากอีกแท็บ — opsCheck refuses every
   Submit there). The 1.10.20 rebuild still ran in that tab: its orders stayed at รับออเดอร์, the cancels went through, and it saved that over the good set.
   Now: nothing is built in an out-of-date tab (it asks to reload) · the top-up stops when Submit keeps failing (ops-olist20.js) · once per data set, at the first
   real click in an up-to-date tab, a set whose counts are off is built again — with the 1.10.19 quota orders (PO-UATQ-…) that never left รับออเดอร์.
   Done only when the numbers match (two tries at most). Never in the test runs. Loaded last. */
Object.assign(dict.th,{ol22Stale:'เปิดระบบอยู่หลายแท็บ และอีกแท็บบันทึกข้อมูลไปแล้ว — โหลดหน้านี้ใหม่ ระบบจะจัดออเดอร์ตัวอย่างให้ครบตามจำนวน',
 ol22Fixed:'จัดออเดอร์ตัวอย่างเดือนนี้ครบแล้ว: รับออเดอร์ 26 · รอตรวจ · ยืนยันแล้ว · รอจัดส่ง · ส่งแล้ว · ส่งสำเร็จ · ยกเลิก อย่างละ 10',ol22Short:'จัดออเดอร์ตัวอย่างได้ไม่ครบ — ลองอีกครั้งเมื่อคลิกครั้งถัดไป'});
Object.assign(dict.en,{ol22Stale:'The app is open in more than one tab and another tab saved first — reload this page and the sample orders will be completed',
 ol22Fixed:'This month\'s sample orders are complete: 26 received · 10 each to review · confirmed · to ship · shipped · delivered · cancelled',ol22Short:'The sample orders are not complete yet — it tries again at the next click'});
const ol22Fresh=()=>typeof opsCheck!=='function'||!opsCheck();
const ol22Tests=()=>!!(window.UAT_HEADLESS||window.SupUAT);
/* 1 · an out-of-date tab builds nothing (it would save a half-built set over the other tab's) */
const ol22Build=smpBuild;smpBuild=function(){if(!ol22Fresh())return{ok:false,error:'ol22Stale'};return ol22Build.apply(this,arguments)};
if(typeof ol20Fix==='function'){const ol22F20=ol20Fix;ol20Fix=function(){if(!ol22Fresh())return;return ol22F20.apply(this,arguments)}}
if(typeof stkSeedFix==='function'){const ol22Stk=stkSeedFix;stkSeedFix=function(){if(!ol22Fresh())return false;return ol22Stk.apply(this,arguments)}}
/* 2 · the counts of the plan period (the default view) */
function ol22Off(){const c=ol20Counts();return Object.keys(OL20_T).some(k=>c[k]!==OL20_T[k])}
let ol22Busy=false,ol22Told=false;
function ol22Fix(tries){if(ol22Busy||!session||!db||ol22Tests()||db.smpFix11022)return;
 if(!ol22Fresh()){if(!ol22Told){ol22Told=true;toast(t('ol22Stale'))}return}
 if((typeof ol20Busy!=='undefined'&&ol20Busy)||(typeof smvBusy!=='undefined'&&smvBusy)||(typeof dmoAutoBusy!=='undefined'&&dmoAutoBusy)){if((tries||0)<20)setTimeout(()=>ol22Fix((tries||0)+1),500);return}
 if(!smpOrders().length&&!db.uatSku){db.smpFix11022=true;return}   // a demo without samples: the sidebar button / sign-in builds the full set
 ol22Busy=true;
 Promise.resolve(window.Supply&&Supply.ensureData?Supply.ensureData():null).then(()=>{if(!session||!db||db.smpFix11022||ol22Tests()||!ol22Fresh())return;
  db.smpFix11020=db.smpFix11016=db.smpFix1102=true;
  if(!ol22Off()){db.smpFix11022=true;persist();return}
  // the 1.10.19 quota orders that never got past รับออเดอร์ are made again with the set
  const uq=db.orders.filter(o=>/^PO-UATQ-/.test(o.externalId||''));if(uq.some(o=>cr7Stage(o)===1)){uq.forEach(o=>{o.sample=true});db.stk19Seed=false}
  const r=smpRebuild(),ok=!!(r&&r.ok)&&!ol22Off();db.ol22Tries=(db.ol22Tries||0)+1;if(ok||db.ol22Tries>=2)db.smpFix11022=true;persist();render();toast(t(ok?'ol22Fixed':'ol22Short'))})
  .catch(e=>console.warn('ol22 fix',e)).finally(()=>{ol22Busy=false})}
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,e=>{if(e.isTrusted&&session&&db&&!db.smpFix11022&&!ol22Tests())setTimeout(()=>{try{ol22Fix(0)}catch(x){console.warn(x)}},500)},true));
