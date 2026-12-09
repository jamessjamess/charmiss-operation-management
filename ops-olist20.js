/* ops-olist20.js — v1.10.20 · รายการคำสั่งซื้อ (asked 9 Dec 2026)
   · no "ตัวอย่าง" tag on the list (the samples look like real work)
   · samples: รับออเดอร์ 26 · รอตรวจ · ยืนยันแล้ว · รอจัดส่ง · ส่งแล้ว · ส่งสำเร็จ · ยกเลิก 10 each — counted in the default view (this plan period, every order),
     so the 1.10.16 examples stay and the rest is topped up with the same real flows (Draft → Submit → SO / IV → WMS → Shippop → POD · cancel by H3)
   · เลขที่เอกสาร sits right after เลข Order (ระบบ) · ชำระ and ยอดรวมสุทธิ hidden by default (the column chooser still has them)
   · "ถึงคิวคุณ / รอใคร" and the sample's "▶ ส่งตรวจ (Submit) จำลอง" leave the Stage cell: งานถัดไป holds the one button that does the work
     (the real action · or the sample's step when this account cannot do it) and, when it is someone else's turn, who it waits for.
   One rebuild per browser data set at the first real click (db.smpFix11020 · never in the test runs). The UAT seed moves its plan period first (stkSeedFix of
   1.10.19), so the samples are dated inside the round the page shows. Loaded last. */
Object.assign(dict.th,{ol20Mock:'ออเดอร์ตัวอย่าง: ทำขั้นนี้แบบจำลอง',ol20Fixed:'จัดออเดอร์ตัวอย่างใหม่: รับออเดอร์ 26 · รอตรวจ · ยืนยันแล้ว · รอจัดส่ง · ส่งแล้ว · ส่งสำเร็จ · ยกเลิก อย่างละ 10'});
Object.assign(dict.en,{ol20Mock:'Sample order: do this step as a mock',ol20Fixed:'Sample orders rebuilt: 26 received · 10 each to review · confirmed · to ship · shipped · delivered · cancelled'});
if(typeof HP!=='undefined'&&HP.orders){
 HP.orders[0]=HP.orders[0].map(s=>/^ตาราง: Stage ล่าสุด/.test(s)?'ตาราง: เลข Order · เลขที่เอกสาร · Stage ล่าสุด · จัดส่ง (เลขพัสดุ กดเพื่อติดตาม) · งานถัดไป (ปุ่มทำงานขั้นนี้ หรือรอใคร) · ชำระ และยอดรวมสุทธิ เปิดได้จากปุ่ม "คอลัมน์"':s);
 HP.orders[1]=HP.orders[1].map(s=>/^Table: latest stage/.test(s)?'Table: order no. · document no. · latest stage · shipping (click the tracking no. to track) · next step (the button for this step, or who it waits for) · payment and net total from "Columns"':s)}

/* ---------------------------------------------------------------- columns: เลขที่เอกสาร next to the order no. · ชำระ · ยอดรวมสุทธิ off by default */
(()=>{const i=OL_COLS.findIndex(c=>c.k==='doc');if(i>0)OL_COLS.unshift(OL_COLS.splice(i,1)[0]);OL_COLS.forEach(c=>{if(c.k==='pay'||c.k==='total')c.on=0})})();

/* ---------------------------------------------------------------- Stage cell: chip · flags · time in stage (who / the sample step moved to งานถัดไป) */
olStageCell=function(o){const s=cr7Stage(o),T=s!=='closed'&&s!==6?jnTimes(o):null,age=T&&T[s]?`<span class="jn-row" data-jn-row="${cr7StageKey(o)}"><span data-jn-age="stage" title="${esc(t('jnInStage'))}">⏱ ${esc(jnDur(Date.now()-T[s]))}</span></span>`:'',fl=cr7FlagChips(o);
 return`<td class="ol-stage">${cr7StageChip(o)}${fl?`<span class="ol-flags">${fl}</span>`:''}${age}</td>`};
/* งานถัดไป: one button that does the step · who it waits for when it is not this account's turn */
olNextCell=function(o){const plan=orderActionPlan(o)||{},w=jnWho(o),mine=!!(w&&w.mine),p=o.sample&&typeof smvPlan==='function'?smvPlan(o):null;let b;
 if(plan.action&&plan.allowed)b=`<button class="cr4-next" data-order="${o.id}">${t(plan.label)}</button>`;
 else if(p)b=`<button type="button" class="cr4-next ol-smv" data-smp-next="${esc(o.id)}" title="${esc(t(p.act)+' → '+t('st_s'+p.to)+' · '+t('ol20Mock'))}">${esc(t(p.act))}</button>`;
 else b=`<span class="c5-wait">${plan.action?'⏳ ':''}${plan.label?t(plan.label):''}</span>`;
 const who=w&&w.act&&!mine?`<small class="ol-who" data-jn-who>${esc(t('jnWait'))} ${esc(w.label)}</small>`:'';
 return`<td class="ol-next"${mine?' data-jn-who="me"':''}>${b}${who}</td>`};
/* the compact order tables on other pages: no sample tag either */
if(typeof cr4StateBadges==='function'){const ol20Badges=cr4StateBadges;cr4StateBadges=function(o){return String(ol20Badges(o)).replace(/<span class="pill smv-tag">[^<]*<\/span>/g,'')}}

/* ---------------------------------------------------------------- samples: 26 · 10 · 10 · 10 · 10 · 10 · 10 in the default view */
const OL20_T={s1:26,s2:10,s3:10,s4:10,s5:10,s6:10,closed:10},OL20_CX=['customer','wrong','short','dup'];
function ol20InPeriod(o){if(typeof cr4PlanPeriod!=='function')return true;const p=cr4PlanPeriod(),d=dateKey(o.time);return d>=p+'-01'&&d<=cr4MonthEnd(p)}
function ol20Counts(){const c={};Object.keys(OL20_T).forEach(k=>c[k]=0);(db.orders||[]).forEach(o=>{if(!ol20InPeriod(o))return;const k=cr7StageKey(o);if(k in c)c[k]++});return c}
/** samples of a stage above its number go (newest first) — the base examples and the real orders stay */
function ol20Drop(ids){if(!ids.size)return;const keep=smpOrders().filter(o=>!ids.has(o.id));keep.forEach(o=>{o.sample=false});try{smpClear()}finally{keep.forEach(o=>{o.sample=true})}}
function ol20TopUp(){const keep=session,made=[];session={role:'admin',userId:'admin',started:Date.now()};
 try{const end=smpAnchor(),addr={address:'99/9 ถนนสุขุมวิท แขวงคลองเตย กรุงเทพฯ 10110',phone:'02-555-0199'};
  const ps=db.partners.filter(p=>(p.type==='MT'||p.type==='TT')&&!(typeof cr7IsDirect==='function'&&cr7IsDirect(p)));let i=0,k=0;
  const mk=(qty,cons)=>{for(let j=0;j<ps.length;j++){const p=ps[(i+j)%ps.length];if(cons&&p.type!=='MT')continue;const s=smpSkus(p.id,qty+2);if(!s.length)continue;i+=j+1;const sku=s[(i*7)%s.length];
    const o=cr7NewOrder(p.id,[{sku,qty,price:typeof jeRefPrice==='function'?jeRefPrice(sku,p):cr7ListPrice(sku)}],Object.assign({},addr,{externalId:'PO-SMP-'+p.type+'-'+String(900+(++k))},cons?{mtMode:'consign'}:{}));
    o.sample=true;o.tags=[...(o.tags||[]),'SAMPLE'];cr7DraftSave(o,cr7DraftNew(o));return o}return null};
  const go=(o,stage)=>{if(stage>=2)cr7SubmitDomain(o);if(stage>=3)cr7Issue(o);if(stage>=4&&typeof fuMockWMS==='function')fuMockWMS(o.id,'ready');
   if(stage>=5&&typeof cr7Book==='function'){cr7Book([o.id]);if(o.shippop&&o.shippop.no)cr7Hook({trackingNo:o.shippop.no,status:'picked_up'})}
   if(stage>=6&&o.shippop&&o.shippop.no)cr7Hook({trackingNo:o.shippop.no,status:'delivered',podAt:Date.now()});
   smpRetime(o,smpTimes(stage,made.length%6,end));made.push(o)};
  let fails=0;   // v1.10.22: a Submit refused again and again (e.g. another tab saved after this one loaded) stops the top-up instead of filling รับออเดอร์
  top:for(const key of ['s6','s5','s4','s3','s2','s1','closed']){const st=key==='closed'?1:+key.slice(1);let tries=0;
   while(OL20_T[key]-ol20Counts()[key]>0&&tries++<OL20_T[key]+8){const o=mk(2+(made.length%5),st===3);if(!o)break;   // ยืนยันแล้ว = an MT consignment SO waiting for the shipment (an IV goes on to รอจัดส่ง)
    try{go(o,st);if(key==='closed')cr7CxAsk(o,{code:OL20_CX[made.length%OL20_CX.length]})}catch(e){console.warn('ol20',e)}
    if(st>=2&&cr7Stage(o)===1&&++fails>=3)break top}}
  // a stage that ended above its number (a step that stayed behind) gives back its newest samples
  const c=ol20Counts(),drop=new Set();Object.keys(OL20_T).forEach(key=>{let over=c[key]-OL20_T[key];if(over<=0)return;
   smpOrders().filter(o=>cr7StageKey(o)===key&&ol20InPeriod(o)&&!/^PO-SMP-MT-[1-6]0[12]$|^LINE-SMP|^PO-EXP-SMP/.test(o.externalId||'')).reverse().forEach(o=>{if(over-->0)drop.add(o.id)})});ol20Drop(drop)}
 finally{session=keep}return made.length}
const ol20Build=smpBuild;smpBuild=function(){const tests=window.UAT_HEADLESS||window.SupUAT;
 // the UAT seed: its round moves to this month first (1.10.19 C2) so the samples are dated inside the round the page shows
 if(!tests&&db&&db.uatSku&&!db.stk19Seed&&session&&typeof ol20Stk==='function')try{ol20Stk(true)}catch(e){console.warn(e)}
 const r=ol20Build.apply(this,arguments);if(!r||!r.ok)return r;
 OL_SMP={cur:null};try{ol20TopUp()}catch(e){console.warn('ol20 top-up',e)}finally{OL_SMP=null}
 if(!tests)db.smpFix11020=true;persist();const os=smpOrders();return Object.assign(r,{n:os.length,ids:os.map(o=>o.id)})};

/* ---------------------------------------------------------------- once per browser data set: rebuild at the first real click (the older fixes stand down) */
const ol20Stk=typeof stkSeedFix==='function'?stkSeedFix:null;
if(ol20Stk)stkSeedFix=function(force){return force||(db&&db.smpFix11020)?ol20Stk(force):false};
olSmpFix=function(){};
let ol20Busy=false;
function ol20Fix(tries){if(ol20Busy||!session||!db||window.UAT_HEADLESS||window.SupUAT||db.smpFix11020)return;
 if((typeof smvBusy!=='undefined'&&smvBusy)||(typeof dmoAutoBusy!=='undefined'&&dmoAutoBusy)){if((tries||0)<15)setTimeout(()=>ol20Fix((tries||0)+1),400);return}
 ol20Busy=true;
 Promise.resolve(window.Supply&&Supply.ensureData?Supply.ensureData():null).then(()=>{if(!session||!db||db.smpFix11020||window.UAT_HEADLESS||window.SupUAT)return;
  db.smpFix11016=db.smpFix1102=true;const r=smpRebuild();db.smpFix11020=true;persist();if(r&&r.ok){render();toast(t('ol20Fixed'))}}).catch(e=>console.warn('ol20 fix',e)).finally(()=>{ol20Busy=false})}
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,e=>{if(!e.isTrusted||!session||!db||db.smpFix11020||window.UAT_HEADLESS||window.SupUAT)return;
 db.smpFix11016=db.smpFix1102=true;setTimeout(()=>{try{ol20Fix(0)}catch(x){console.warn(x)}},120)},true));
