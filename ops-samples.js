/* ops-samples.js — v1.8.3 · sample orders in every stage (asked 4 Dec 2026: "2–3 orders per stage")
   v1.9.10 (asked 4 Dec 2026: "รอตรวจ · ยืนยันแล้ว · เตรียมส่ง อย่างละ 3 order"): stage 2 = MT (account review, overdue) · MT consignment SO
   (Sales MT review) · TT · stage 3 = MT consignment ×2 · TT stuck at TRCLOUD · stage 4 = MT WMS ready · TT waiting for WMS · Direct.
   MT 2 per stage (stage 3 = consignment SO) · TT 2 per stage (stage 3 = 1 · a document stuck at TRCLOUD) · Direct 2 (stage 1 with a LINE proof · stage 4)
   Made with the real CR-07 flows (Draft → Submit → SO / IV → WMS → Shippop → POD) so quota, documents, flags and the journey times are real.
   Dated inside the plan period (the orders page shows "this plan period" by default) · added once from the sidebar button (all accounts) —
   never at demo start, so the demo anchors and the test suites do not change. "Start a new demo set" removes them. */
Object.assign(dict.th,{smpAdd:'＋ ออเดอร์ตัวอย่างทุก Stage',smpTip:'เพิ่มออเดอร์ตัวอย่าง Stage 1–6 (MT · TT · Direct) ลงชุดสาธิตในเบราว์เซอร์นี้',smpDone:'เพิ่มออเดอร์ตัวอย่าง {n} รายการแล้ว',smpHave:'มีออเดอร์ตัวอย่างแล้ว ({n} รายการ)',smpTag:'ตัวอย่าง',smpNone:'ไม่พบคู่ค้า / Quota พอสำหรับสร้างตัวอย่าง'});
Object.assign(dict.en,{smpAdd:'＋ Sample orders in every stage',smpTip:'Add sample orders in stages 1–6 (MT · TT · Direct) to the demo data in this browser',smpDone:'{n} sample orders added',smpHave:'Sample orders already added ({n})',smpTag:'Sample',smpNone:'No partner / quota to build samples'});

function smpOrders(){return(db.orders||[]).filter(o=>o.sample)}
/* the end of the sample timeline: now when today is in the plan period, else the last day of the period 16:00 */
function smpAnchor(){const now=Date.now();if(typeof cr4PlanPeriod!=='function')return now;const p=cr4PlanPeriod(),a=p+'-01',b=cr4MonthEnd(p),d=dateKey(now);
 return d>=a&&d<=b?now:d>b?Date.parse(b+'T16:00:00+07:00'):Date.parse(a+'T10:00:00+07:00')}
/* SKUs of a partner with enough free quota and stock */
function smpSkus(pid,need){return(db.allocations||[]).filter(a=>a.partner===pid&&a.status==='approved').map(a=>a.sku).filter((s,i,A)=>A.indexOf(s)===i)
 .filter(s=>cr7ListPrice(s)>0&&(typeof cr7SkuStatus!=='function'||cr7SkuStatus(s)==='Active')&&cr7QuotaState(pid,s).free>=need&&(typeof cr7Atp!=='function'||cr7Atp(s)>=need+20))}
/* rewrite the times so the journey reads like real work: T[i] = when stage i started */
const SMP_EV={eventCreated:1,cr7EvCreated:1,cr7EvDraft:1,cr7EvHandoff:1,jeEvProof:1,cr7EvPriceReq:1,cr7EvSubmit:2,cr7EvHold:2,cr7EvWait:1,cr7EvLock:3,cr7EvStuck:3,cr7EvUse:4,fuWMSEvent:4,cr7EvBook:4};
function smpRetime(o,T){const at=k=>T[Math.min(k,T.length-1)]||T[1];let n=0;
 o.time=T[1];if(o.submit&&o.submit.time)o.submit.time=T[2]||T[1];
 (o.events||[]).forEach(e=>{let s=SMP_EV[e.key];if(e.key==='cr7EvDoc')s=/^IV /.test(e.detail||'')?4:3;if(e.key==='cr7EvHook')s=String(e.detail||'').indexOf(t('cr7Hook_delivered'))===0?6:5;e.time=at(s||1)+(++n)*60e3});
 const d=orderDoc(o);if(d){if(d.time)d.time=T[3]||T[4]||d.time;if(d.invoiceTime)d.invoiceTime=T[4]||d.invoiceTime;if(d.soTime)d.soTime=T[3]||d.soTime}
 if(o.packedAt)o.packedAt=T[4]+3600e3;if(o.goodsOutAt)o.goodsOutAt=(T[5]||T[4])-1800e3;if(o.shippedAt)o.shippedAt=T[5];if(o.transitAt)o.transitAt=T[5]+3600e3;if(o.deliveredAt)o.deliveredAt=T[6];if(o.completedAt)o.completedAt=T[6];
 if(o.shippop&&o.shippop.at)o.shippop.at=T[4]+2*3600e3;
 (db.cr7Holds||[]).forEach(h=>{if(h.orderId===o.id&&h.time)h.time=T[2]||T[1]});
 (db.cr7Hooks||[]).forEach(h=>{if(h.orderId===o.id){h.at=h.status==='delivered'?T[6]:T[5];if(h.podAt)h.podAt=T[6]}});if(o.pod&&o.pod.at)o.pod.at=T[6]}
/* hours spent in each stage before the next (varied per sample) */
const SMP_DUR=[[0,2,5,0,8,20],[0,4,20,0,16,30],[0,1,9,0,26,44],[0,6,30,0,5,18]];
function smpTimes(stage,k,end){const d=SMP_DUR[k%SMP_DUR.length],stay=[0,3,7,12,5,9,0][stage]+k*2,T=[0,0,0,0,0,0,0];T[stage]=end-stay*3600e3;
 for(let i=stage-1;i>=1;i--){const step=i===3&&stage>3&&!T[3]?0:d[i]||1;T[i]=T[i+1]-Math.max(step,0.25)*3600e3}return T}
function smpBuild(){if(!db||smpOrders().length)return{ok:false,error:'have',n:smpOrders().length};const keep=session;session={role:'admin',userId:'admin',started:Date.now()};const made=[];
 try{const end=smpAnchor(),today=dateKey(Date.now()),day=n=>dateKey(Date.now()+n*864e5),addr={address:'99/9 ถนนสุขุมวิท แขวงคลองเตย กรุงเทพฯ 10110',phone:'02-555-0199'};
  const mt=db.partners.filter(p=>p.type==='MT'&&!(typeof cr7IsDirect==='function'&&cr7IsDirect(p))),tt=db.partners.filter(p=>p.type==='TT');if(typeof cr7DirectSeed==='function')cr7DirectSeed();const dr=db.partners.filter(p=>p.group==='Direct');
  const pick=(ps,i,need)=>{for(let j=0;j<ps.length;j++){const p=ps[(i+j)%ps.length],s=smpSkus(p.id,need);if(s.length)return{p,sku:s[i%s.length]}}return null};
  const mk=(ps,i,qty,extra)=>{const c=pick(ps,i,qty+2);if(!c)return null;const o=cr7NewOrder(c.p.id,[{sku:c.sku,qty,price:typeof jeRefPrice==='function'?jeRefPrice(c.sku,c.p):cr7ListPrice(c.sku)}],Object.assign({},addr,extra||{}));o.sample=true;o.tags=[...(o.tags||[]),'SAMPLE'];
   cr7DraftSave(o,cr7DraftNew(o));return o};
  const go=(o,stage,opt)=>{if(!o)return;opt=opt||{};
   if(stage>=2||opt.short){cr7SubmitDomain(o)}
   if(stage>=3){if(opt.stuck)cr7SetMode('permanent');cr7Issue(o);if(opt.stuck)cr7SetMode('ok')}
   if(stage>=4&&opt.wms!==false&&typeof fuMockWMS==='function')fuMockWMS(o.id,'ready');
   if(stage>=5&&typeof cr7Book==='function'){cr7Book([o.id]);if(o.shippop&&o.shippop.no)cr7Hook({trackingNo:o.shippop.no,status:'picked_up'})}
   if(stage>=6&&o.shippop&&o.shippop.no)cr7Hook({trackingNo:o.shippop.no,status:'delivered',podAt:Date.now()});
   if(opt.due)o.dueDate=opt.due;smpRetime(o,smpTimes(stage,made.length,end));made.push(o)};
  // MT · 2 per stage (stage 3 = consignment SO waiting for the shipment)
  go(mk(mt,0,24,{externalId:'PO-SMP-MT-101',dueDate:day(6)}),1);go(mk(mt,1,12,{externalId:'PO-SMP-MT-102'}),1);
  go(mk(mt,2,36,{externalId:'PO-SMP-MT-201'}),2,{due:day(-1)});go(mk(mt,3,18,{externalId:'PO-SMP-MT-202',mtMode:'consign'}),2,{due:day(4)});   // v1.9.10: 202 = consignment SO in Sales MT review
  go(mk(mt,4,24,{externalId:'PO-SMP-MT-301',mtMode:'consign'}),3,{due:day(3)});go(mk(mt,5,12,{externalId:'PO-SMP-MT-302',mtMode:'consign'}),3);
  go(mk(mt,6,30,{externalId:'PO-SMP-MT-401'}),4,{due:today});
  go(mk(mt,1,24,{externalId:'PO-SMP-MT-501'}),5,{due:day(1)});go(mk(mt,2,18,{externalId:'PO-SMP-MT-502'}),5);
  go(mk(mt,3,12,{externalId:'PO-SMP-MT-601'}),6);go(mk(mt,4,24,{externalId:'PO-SMP-MT-602'}),6);
  // TT · 2 per stage (stage 1: one over quota · stage 3: one document stuck at TRCLOUD)
  go(mk(tt,0,6),1);{const c=pick(tt,1,1);if(c){const q=cr7QuotaState(c.p.id,c.sku).free+4,o=cr7NewOrder(c.p.id,[{sku:c.sku,qty:q,price:typeof jeRefPrice==='function'?jeRefPrice(c.sku,c.p):cr7ListPrice(c.sku)}],addr);o.sample=true;cr7DraftSave(o,cr7DraftNew(o));go(o,1,{short:true})}}
  go(mk(tt,0,8),2);
  go(mk(tt,0,4),3,{stuck:true});
  go(mk(tt,0,6),4,{wms:false});
  go(mk(tt,1,8),5);go(mk(tt,0,5),5);
  go(mk(tt,1,6),6);go(mk(tt,0,12),6);
  // Direct · stage 1 with a LINE proof · stage 4
  const d1=mk(dr,0,20,{externalId:'LINE-SMP-001',proof:{type:'line',ref:'LINE-SMP-001',files:[{name:'line-chat-order.png',size:182000,type:'image/png'}],by:'admin',at:Date.now()}});if(d1){orderEvent(d1,'jeEvProof','LINE · LINE-SMP-001');go(d1,1)}
  go(mk(dr,1,15,{externalId:'PO-EXP-SMP-02'}),4,{due:day(5)});
 }finally{session=keep}
 if(!made.length)return{ok:false,error:'smpNone'};persist();return{ok:true,n:made.length,ids:made.map(o=>o.id)}}

/* sidebar: one button under "start a new demo set" (every account · hidden once the samples exist) */
const smpBind=bind;bind=function(){smpBind();if(!session||!db)return;const r=document.getElementById('reset');if(!r||document.querySelector('[data-smp-add]'))return;const n=smpOrders().length;
 r.insertAdjacentHTML('afterend',`<button type="button" class="quiet smp-add" data-smp-add title="${esc(t('smpTip'))}" ${n?'disabled':''}>${n?esc(tp('smpHave',{n})):t('smpAdd')}</button>`)};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-smp-add]');if(!b||!session)return;const r=smpBuild();
 if(!r.ok)return toast(r.error==='have'?tp('smpHave',{n:r.n}):t(r.error));render();toast(tp('smpDone',{n:r.n}))});
