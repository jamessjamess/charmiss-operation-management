/* ops-move.js — v1.10.2 · sample orders you can move through the stages (asked 4 Dec 2026: "ยังไม่มี ตัวอย่าง Order ในทุก Stage เลยนะ แล้ว
   อยากให้ Mock up กดแล้วมีการขยับ Stage ได้")
   · every sample order (o.sample · built by ops-samples.js) that is not delivered / cancelled gets "▶ <next step> → <next stage>" — in the order
     drawer ("now" card) and on its row in the orders list. One click = the next real CR-07 step, run as Admin: submit (short of quota →
     Director override "(จำลอง)") · SO / IV at the TRCLOUD mock (a stuck job is sent again) · WMS packed · goods out (consignment) + Shippop booking
     + picked up · POD. Real orders keep their rights and buttons — only sample orders move this way.
   · sidebar: once samples exist, "＋ ออเดอร์ตัวอย่างทุก Stage" becomes "↻ สร้างออเดอร์ตัวอย่างใหม่ (n)" — removes the sample orders with their
     documents, queue jobs, WMS / Shippop records, quota holds, returns and CN requests, then builds them again.
   · once per data set (db.smpFix1102): samples that are all still in stage 1 (an older data set), or no samples at all, are rebuilt at the
     first real click after this version loads — never in the test runs (UAT_HEADLESS / SupUAT · they send no trusted clicks). */
Object.assign(dict.th,{smvAct1:'ส่งตรวจ (Submit)',smvActIV:'ออก IV',smvActSO:'ออก SO',smvActTS:'ออก TS',smvActDoc:'ออกเอกสาร',smvActResend:'ส่ง TRCLOUD ใหม่',smvAct3:'WMS แพ็กเสร็จ',smvAct4:'จองขนส่ง + รถรับของ',smvAct5:'ลูกค้าได้รับ (POD)',
 smvMock:'จำลอง',smvTip:'ออเดอร์ตัวอย่าง · กดเพื่อทำขั้นถัดไปของระบบจริง (ในสิทธิ์ Admin) — ใช้สาธิตเท่านั้น',smvBoxH:'ออเดอร์ตัวอย่าง · ขยับ Stage',smvDone:'{id} → {s}',smvOv:' · ผ่าน Quota ด้วย Override (จำลอง)',smvStay:'{id} ยังอยู่ “{s}” · {e}',
 smvWhy:'ตัวอย่าง · ขยับ Stage (จำลอง)',smvTag:'ตัวอย่าง',smvRebuild:'↻ สร้างออเดอร์ตัวอย่างใหม่ ({n})',smvRebuildTip:'ลบออเดอร์ตัวอย่างเดิม แล้วสร้างใหม่ครบทุก Stage',smvAskH:'สร้างออเดอร์ตัวอย่างใหม่',
 smvAsk:'ลบออเดอร์ตัวอย่าง {n} รายการ (พร้อมเอกสาร · การจอง Quota · คืนสินค้า · คำขอ CN ของตัวอย่าง) แล้วสร้างใหม่ครบทุก Stage — ออเดอร์จริงไม่เปลี่ยน',smvAskGo:'สร้างใหม่',smvRebuilt:'สร้างออเดอร์ตัวอย่างใหม่แล้ว ({n} รายการ)',
 smvFixed:'ออเดอร์ตัวอย่างเดิมค้างที่ “รับออเดอร์” — สร้างใหม่ครบทุก Stage แล้ว ({n} รายการ)'});
Object.assign(dict.en,{smvAct1:'Submit',smvActIV:'Issue IV',smvActSO:'Issue SO',smvActTS:'Issue TS',smvActDoc:'Issue the document',smvActResend:'Send to TRCLOUD again',smvAct3:'WMS packed',smvAct4:'Book + picked up',smvAct5:'Delivered (POD)',
 smvMock:'mock',smvTip:'Sample order · click to run the next real step of the system (as Admin) — demo only',smvBoxH:'Sample order · move the stage',smvDone:'{id} → {s}',smvOv:' · quota passed by override (mock)',smvStay:'{id} still in "{s}" · {e}',
 smvWhy:'Sample · stage move (mock)',smvTag:'Sample',smvRebuild:'↻ Build the sample orders again ({n})',smvRebuildTip:'Remove the sample orders and build them again in every stage',smvAskH:'Build the sample orders again',
 smvAsk:'Remove {n} sample orders (with their documents · quota holds · returns · CN requests) and build them again in every stage — real orders do not change',smvAskGo:'Build again',smvRebuilt:'Sample orders built again ({n})',
 smvFixed:'The old sample orders were stuck in "Order received" — built again in every stage ({n})'});

/* ---------------------------------------------------------------- the next step */
/** where one click takes the order (1 → 2 · 2 → 3 for an SO, 4 for an IV · 3 → 4 · 4 → 5 · 5 → 6) and what it does */
function smvPlan(o){const s=cr7Stage(o);if(!o||!o.sample||s==='closed'||s===6||!liveOrder(o))return null;const ty=cr7DocType(o)||'';
 if(s===1)return{from:1,to:2,act:'smvAct1'};
 if(s===2)return{from:2,to:ty==='IV'?4:3,act:ty==='IV'?'smvActIV':/^SO/.test(ty)?'smvActSO':ty==='TS'?'smvActTS':'smvActDoc'};
 if(s===3)return{from:3,to:4,act:!orderDoc(o)&&cr7Jobs(o).some(j=>j.status==='stuck')?'smvActResend':!orderDoc(o)?(ty==='IV'?'smvActIV':'smvActDoc'):'smvAct3'};
 return{from:s,to:s+1,act:s===4?'smvAct4':'smvAct5'}}
/** one real step for the order's stage (session = Admin) · {ok, how?} or the error of the step */
function smvStep(o){const s=cr7Stage(o),ok=r=>r&&r.ok?{ok:true}:(r||{ok:false,error:'required'});
 if(s===1){if(!o.draft){const d=cr7DraftSave(o,cr7DraftNew(o));if(!d.ok)return d}
  const r=cr7SubmitDomain(o);if(!r.ok)return r;if(r.result==='pass')return{ok:true};
  const v=dmoAs('director',()=>cr7Override(o,t('smvWhy')));return v.ok?{ok:true,how:'override'}:v}
 if(s===2)return ok(cr7Issue(o));
 if(s===3){if(!orderDoc(o))return ok(cr7Jobs(o).some(j=>j.status==='stuck')?cr7Resend(o):cr7Issue(o));return ok(fuMockWMS(o.id,'ready'))}
 if(s===4){if(!fuReady(o)){const w=fuMockWMS(o.id,'ready');if(!w||!w.ok)return ok(w)}   // a WMS record counts as ready for 24 h only
  if(CR7_CUT[cr7Kind(o)]==='out'&&!o.goodsOutAt){const g=cr7GoodsOut(o);if(!g.ok)return g}
  if(!o.shippop){cr7Book([o.id]);if(!o.shippop){const m=cr7BookManual(o.id,'Flash Express','SMP'+String(Date.now()).slice(-9));if(!m.ok)return m}}
  return ok(cr7Hook({trackingNo:o.shippop.no,status:'picked_up'}))}
 if(s===5){if(!o.shippop)return{ok:false,error:'required'};return ok(cr7Hook({trackingNo:o.shippop.no,status:'delivered',podAt:Date.now()}))}
 return{ok:false,error:'required'}}
/** move a sample order to its next stage · up to 3 steps (a stuck SO is sent again, then packed) · {ok, from, to, how, error} */
function smpNext(id){const o=(db.orders||[]).find(x=>x.id===id);const p=smvPlan(o);if(!p)return{ok:false,error:o&&o.sample?'required':'denied'};
 let r={ok:true},how='';
 for(let i=0;i<3&&cr7Stage(o)===p.from;i++){r=dmoAs('admin',()=>{try{return smvStep(o)}catch(e){console.warn('smpNext',e);return{ok:false,error:String(e&&e.message||e)}}});if(r.how)how=r.how;if(!r.ok)break}
 const to=cr7Stage(o);persist();return to!==p.from?{ok:true,from:p.from,to,how}:{ok:false,from:p.from,to,error:r.error||'required',code:r.code}}

/* ---------------------------------------------------------------- buttons: drawer "now" card · list row */
function smvLabel(p){return`▶ ${esc(t(p.act))} → ${esc(t('st_s'+p.to))}`}
function smvBtn(o,cls){const p=smvPlan(o);if(!p)return'';return`<button type="button" class="${cls}" data-smp-next="${esc(o.id)}" title="${esc(t('smvTip'))}">${smvLabel(p)} <em>${esc(t('smvMock'))}</em></button>`}
const smvDrawerBefore=cr6OrderHTML;
cr6OrderHTML=function(o,back){const h=smvDrawerBefore(o,back);if(!o||!o.sample)return h;const b=smvBtn(o,'smv-btn');if(!b)return h;
 const box=`<div class="smv-box" data-smv-box><span class="smv-h">🧪 ${esc(t('smvBoxH'))}</span>${b}</div>`;
 const tpl=document.createElement('template');tpl.innerHTML=h;const card=tpl.content.querySelector('section.jn-now')||tpl.content.querySelector('ol[data-cr7-tl]');if(!card)return box+h;
 card.insertAdjacentHTML(card.tagName==='SECTION'?'beforeend':'afterend',box);return tpl.innerHTML};
const smvBadgesBefore=cr4StateBadges;
cr4StateBadges=function(o){const h=smvBadgesBefore(o);if(!jnInList||!o||!o.sample)return h;return h+`<span class="smv-row"><span class="pill smv-tag">${esc(t('smvTag'))}</span>${smvBtn(o,'smv-mini')}</span>`};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-smp-next]');if(!b)return;e.preventDefault();e.stopPropagation();if(!session)return;
 const id=b.dataset.smpNext,r=smpNext(id);render();if(typeof cr7Refresh==='function')cr7Refresh(id);
 if(r.ok)return toast(tp('smvDone',{id,s:t('st_s'+r.to)})+(r.how==='override'?t('smvOv'):''));
 const st=r.from?t('st_s'+r.from):'';toast(r.error==='denied'?t('denied'):tp('smvStay',{id,s:st,e:r.code?tp('cr7DocStuckMsg',{c:r.code}):t(r.error)||r.error}))},true);

/* ---------------------------------------------------------------- remove the samples · build them again */
function smpClear(){const os=smpOrders(),ids=new Set(os.map(o=>o.id));if(!ids.size)return 0;
 const docs=new Set(os.map(o=>o.document).filter(Boolean)),rets=new Set((db.returns||[]).filter(r=>ids.has(r.orderId)).map(r=>r.id)),
  wmsEv=x=>{const m=/^WMS-WORK-(.+)-\d+$/.exec(x&&x.id||'');return!!m&&ids.has(m[1])},
  drop=(k,x)=>!!x&&typeof x==='object'&&(ids.has(x.orderId)||(k==='documents'&&docs.has(x.id))||rets.has(x.returnId)||rets.has(x.rmaId)||(k==='wmsWorkEvents'&&wmsEv(x)));
 Object.keys(db).forEach(k=>{const a=db[k];if(!Array.isArray(a)||k==='orders'||k==='logs'||/audit/i.test(k))return;if(a.some(x=>drop(k,x)))db[k]=a.filter(x=>!drop(k,x))});
 (db.handoverManifests||[]).forEach(m=>{if(Array.isArray(m.items))m.items=m.items.filter(i=>!ids.has(i.orderId))});
 db.orders=db.orders.filter(o=>!o.sample);if(typeof orderSelection!=='undefined'&&orderSelection.clear)orderSelection.clear();return ids.size}
function smpRebuild(){const had=smpClear();const r=smpBuild();persist();return Object.assign({had},r)}
/* sidebar: the add button turns into "build again" once samples exist */
const smvBind=bind;bind=function(){smvBind();if(!session||!db)return;const b=document.querySelector('[data-smp-add]'),n=smpOrders().length;if(!b||!n)return;
 b.disabled=false;b.dataset.smpRebuild='';b.textContent=tp('smvRebuild',{n});b.title=t('smvRebuildTip')};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-smp-rebuild]');if(!b||!session)return;e.preventDefault();e.stopPropagation();
 const f=opsModal(t('smvAskH'),`<p>${esc(tp('smvAsk',{n:smpOrders().length}))}</p>`,t('smvAskGo'),'smv-ask');if(!f)return;
 f.onsubmit=ev=>{ev.preventDefault();const r=smpRebuild();const m=$('#modal');if(m&&m.open)m.close();render();toast(r.ok?tp('smvRebuilt',{n:r.n}):t(r.error||'required'))}},true);

/* ---------------------------------------------------------------- once per data set: samples stuck in stage 1 (or none) → build again */
function smvNeedsFix(){const os=smpOrders();return!os.length||!os.some(o=>[2,3,4,5].includes(cr7Stage(o)))}
let smvBusy=false;
function smvAutoFix(){if(smvBusy||!session||!db||window.UAT_HEADLESS||window.SupUAT||db.smpFix1102)return;smvBusy=true;
 Promise.resolve(window.Supply&&Supply.ensureData?Supply.ensureData():null).then(()=>{if(!session||!db||db.smpFix1102||window.UAT_HEADLESS||window.SupUAT)return;db.smpFix1102=true;
  if(!smvNeedsFix()){persist();return}const r=smpRebuild();if(r&&r.ok){render();toast(tp(r.had?'smvFixed':'dmoAuto',{n:r.n}))}}).catch(e=>console.warn('smv fix',e)).finally(()=>{smvBusy=false})}
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,e=>{if(e.isTrusted&&session&&db&&!db.smpFix1102)setTimeout(()=>{try{smvAutoFix()}catch(x){}},150)},true));
