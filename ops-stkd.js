/* ops-stkd.js — v1.10.17 · จัดการ Stock (asked 9 Dec 2026)
   · สต็อกรวม & Projection leaves จัดการ Stock (its tab is gone). What its SKU drawer showed moves into the two tabs that are left:
       สต็อกคลังสินค้า — row click → KPIs → Projection รายสัปดาห์ of the warehouse (8 weeks back · 13 ahead · PO / CN in · the tab's own
         risk lines) → Insight Movement (in / out of the warehouse per week + sell-out + what the numbers say + run rate by method) →
         จัดการ Stock (the system's reorder proposal · ROP · order-by · suggested qty · open PO · open work with its buttons · a new
         follow-up · Quota) → warehouse lots (FEFO)
       สต็อกฝากขาย (Phase 2) — the work-item drawer of a partner adds Movement at that partner (sell-in / sell-out / stock per week ·
         8 weeks ahead without refill · the same SKU at the other consignment partners)
     The page stays a Planner analysis page (การวิเคราะห์ · Phase 2) for the whole-network view; links from work items open the warehouse drawer.
   · columns: the ABC-XYZ group sits under the status (+ a group filter) and the sales trend under Run Rate (|trend| ≥ 5 %/month) on the
     warehouse table · Proj 1/3/6M · consignment · in transit · total · OOS · lost sales · action stay out of the tables (they are in the drawer)
   · สต็อกฝากขาย: a partner filter (a list with the open items per partner · or click a partner name in the table) */

Object.assign(dict.th,{
 stdGrpSub:'กลุ่มสินค้า',stdTrTip:'แนวโน้มยอดขาย 26 สัปดาห์ · {r}',stdPerM:'/ด.',stdNav:'ไปที่ส่วน',stdN_proj:'Projection',stdN_move:'Movement',stdN_mg:'จัดการ Stock',stdN_lots:'Lot',
 stdProjT:'Projection รายสัปดาห์ (คลังสินค้า)',stdProjTip:'เส้นทึบ = สต็อกในคลังจริง 8 สัปดาห์ย้อนหลัง · เส้นประ = คาดการณ์ 13 สัปดาห์ (ส่งให้คู่ค้าตาม Run Rate / Quota · รับ PO และ CN ที่จะเข้า) · เส้นเสี่ยงขาด = Run Rate × {d} วัน ตามนิยามของการ์ด',
 stdL_wh:'คลังสินค้า',stdL_po:'PO เข้า',stdL_cn:'CN รับคืน',stdL_out:'เสี่ยงขาด ({d} วัน)',stdL_over:'สต็อกเกิน ({d} วัน)',stdL_est:'เส้นประ = คาดการณ์',stdWk:'สัปดาห์ {d}',
 stdFootOut:'ตามคาดการณ์ (รวม PO) คลังจะหมด {d}',stdFootOk:'ตามคาดการณ์ (รวม PO) คลังไม่หมดใน {w} สัปดาห์',stdFootRaw:'ถ้าไม่มีของเข้า หมด {d}',stdFootNone:'Run Rate = 0 · ไม่มีวันหมด',
 stdMoveT:'Insight Movement · 13 สัปดาห์ล่าสุด',stdMoveTip:'แท่งเขียว = รับเข้าคลัง (PO + CN สภาพดี) · แท่งแดง = จ่ายออกจากคลัง (ส่งให้คู่ค้า + เบิกใช้) · เส้นประ = ยอดขายจริงที่ปลายทาง (Sell-out)',
 stdL_in:'รับเข้า',stdL_outW:'จ่ายออก',stdL_so:'ขายจริง (Sell-out)',stdC_wk:'สัปดาห์',stdC_po:'PO รับเข้า',stdC_cn:'CN สภาพดี',stdC_si:'ส่งให้คู่ค้า',stdC_oo:'เบิกใช้',
 stdI_out:'จ่ายออกเฉลี่ย {a} ชิ้น/สัปดาห์ ใน 4 สัปดาห์ล่าสุด · เทียบ {b} ชิ้น/สัปดาห์ ใน 13 สัปดาห์',stdI_outNone:'ไม่มีการจ่ายออกจากคลังใน 13 สัปดาห์',
 stdI_gapUp:'ส่งให้คู่ค้า {si} ชิ้น · ขายจริง {so} ชิ้น → ของไปค้างที่คู่ค้าเพิ่ม {d} ชิ้น',stdI_gapDn:'ส่งให้คู่ค้า {si} ชิ้น · ขายจริง {so} ชิ้น → สต็อกที่คู่ค้าลดลง {d} ชิ้น',
 stdI_in:'รับเข้า PO {n} ครั้ง · {q} ชิ้น · ล่าสุด {d}',stdI_inNone:'ไม่มี PO รับเข้าใน 13 สัปดาห์',stdI_next:'PO ถัดไป {no} · {q} ชิ้น · ETA {d}{s}',stdI_nextNone:'ไม่มี PO ค้างรับ',
 stdI_short:'คลังจะหมด {o} — ก่อน PO ถัดไปเข้า {n} วัน',stdI_shortNo:'คลังจะหมด {o} และยังไม่มี PO ค้างรับ',stdI_trend:'แนวโน้มยอดขาย {p}/เดือน · {r}',stdI_trendDn:'ขาลงต่อเนื่อง',
 stdI_oos:'ของขาดที่คู่ค้า {n} จาก 13 สัปดาห์ · เสียโอกาส {q} ชิ้น{v}',stdI_top:'ส่งไปมากสุด: {l}',stdMeth:'Run Rate ตามแต่ละวิธี',
 stdMgT:'จัดการ Stock',stdRecT:'ข้อเสนอเติมสต็อก (ทั้งระบบ)',stdRecSub:'คิดจากสต็อกรวม {tot} ชิ้น = คลัง {wh} + ฝากขาย {c}{it} · Lead Time {lt} วัน · Safety {s} วัน · MOQ {m}',stdRecIt:' + ระหว่างส่ง {n}',
 stdK_rop:'ROP',stdK_by:'สั่งภายใน',stdK_sug:'แนะนำสั่ง',stdK_po:'PO ค้างรับ',
 stdWorkT:'งานที่เปิดอยู่ของ SKU นี้',stdWorkNone:'ยังไม่มีงานเปิดของ SKU นี้',stdWorkAdd:'+ สร้างงานติดตาม',stdWorkOpen:'รายละเอียด',
 stdLotsT:'Lot ในคลัง (FEFO)',stdPh2:'สต็อกที่คู่ค้าแต่ละราย ดูได้ในแท็บ สต็อกฝากขาย',stdGo:'ดู SKU นี้ในสต็อกคลังสินค้า ↗',
 skcAll:'ทุกคู่ค้า (ฝากขาย)',skcLbl:'คู่ค้า (ฝากขาย)',skcTip:'เลือกคู่ค้า หรือกดชื่อคู่ค้าในตาราง เพื่อดูเฉพาะคู่ค้านั้น',skcClear:'ล้างตัวกรองคู่ค้า',skcPick:'กดเพื่อดูเฉพาะคู่ค้านี้ (กดซ้ำเพื่อล้าง)',
 skcMoveT:'Movement ที่ {a} · 13 สัปดาห์ล่าสุด',skcMoveTip:'แท่ง = ส่งเข้า (Sales In) และขายออก (Sell-out) รายสัปดาห์ · เส้น = คงเหลือที่คู่ค้า · เส้นประ = คาดการณ์ 8 สัปดาห์ถ้าไม่เติม',
 skcL_si:'ส่งเข้า',skcL_so:'ขายออก',skcL_rem:'คงเหลือที่คู่ค้า',skcK_rem:'คงเหลือที่คู่ค้า',skcK_so:'ขายออก {u}',skcK_wos:'WOS (สัปดาห์)',skcK_st:'Sell-through 13 สัปดาห์',skcK_wh:'คลังพร้อมเติม',
 skcI_sum:'13 สัปดาห์: ส่งเข้า {si} · ขายออก {so} ชิ้น',skcI_out:'ถ้าไม่เติม จะหมดที่คู่ค้า {d}',skcI_noSale:'ไม่มียอดขายที่คู่ค้านี้ใน 4 สัปดาห์ล่าสุด',skcI_wh:'คลังมีพร้อมเติม {n} ชิ้น',skcI_whNone:'คลังไม่มีของพร้อมเติม',
 skcI_best:'ขายเร็วกว่าที่ {a} ({r} ชิ้น/สัปดาห์) — พิจารณาย้ายของไปคู่ค้าที่ขายได้',skcOther:'SKU นี้ที่คู่ค้าฝากขายรายอื่น',skcC_acc:'คู่ค้า',skcC_rem:'คงเหลือ',skcC_so:'ขาย {u}',skcC_wos:'WOS'});
Object.assign(dict.en,{
 stdGrpSub:'Product group',stdTrTip:'26-week sales trend · {r}',stdPerM:'/mo',stdNav:'Jump to',stdN_proj:'Projection',stdN_move:'Movement',stdN_mg:'Manage stock',stdN_lots:'Lots',
 stdProjT:'Weekly projection (warehouse)',stdProjTip:'Solid = actual warehouse stock for the last 8 weeks · dashed = forecast for 13 weeks (shipments to partners at the run rate / quota · inbound POs and CNs) · stock-out line = run rate × {d} days, the card definition',
 stdL_wh:'Warehouse',stdL_po:'PO in',stdL_cn:'CN returned',stdL_out:'Stock-out risk ({d} days)',stdL_over:'Over stock ({d} days)',stdL_est:'dashed = forecast',stdWk:'Week of {d}',
 stdFootOut:'Projected (with POs): warehouse runs out {d}',stdFootOk:'Projected (with POs): warehouse lasts {w}+ weeks',stdFootRaw:'without inbound: {d}',stdFootNone:'Run rate 0 · no stock-out date',
 stdMoveT:'Insight movement · last 13 weeks',stdMoveTip:'Green = into the warehouse (POs + good CNs) · red = out of the warehouse (to partners + issues) · dashed = real sales at the end (sell-out)',
 stdL_in:'In',stdL_outW:'Out',stdL_so:'Sell-out',stdC_wk:'Week',stdC_po:'PO received',stdC_cn:'Good CN',stdC_si:'To partners',stdC_oo:'Issued',
 stdI_out:'Out {a} units/week over the last 4 weeks · vs {b} units/week over 13 weeks',stdI_outNone:'Nothing left the warehouse in 13 weeks',
 stdI_gapUp:'Sent to partners {si} · sold {so} → {d} more units waiting at partners',stdI_gapDn:'Sent to partners {si} · sold {so} → partner stock down {d}',
 stdI_in:'{n} PO receipts · {q} units · last {d}',stdI_inNone:'No PO received in 13 weeks',stdI_next:'Next PO {no} · {q} units · ETA {d}{s}',stdI_nextNone:'No open PO',
 stdI_short:'Warehouse runs out {o} — {n} days before the next PO',stdI_shortNo:'Warehouse runs out {o} and there is no open PO',stdI_trend:'Sales trend {p}/month · {r}',stdI_trendDn:'steady decline',
 stdI_oos:'Out of stock at partners {n} of 13 weeks · lost {q} units{v}',stdI_top:'Most goes to: {l}',stdMeth:'Run rate by method',
 stdMgT:'Manage stock',stdRecT:'Reorder proposal (whole network)',stdRecSub:'From total stock {tot} = warehouse {wh} + consignment {c}{it} · lead time {lt} days · safety {s} days · MOQ {m}',stdRecIt:' + in transit {n}',
 stdK_rop:'ROP',stdK_by:'Order by',stdK_sug:'Suggested',stdK_po:'Open PO',
 stdWorkT:'Open work for this SKU',stdWorkNone:'No open work for this SKU',stdWorkAdd:'+ New follow-up',stdWorkOpen:'Details',
 stdLotsT:'Warehouse lots (FEFO)',stdPh2:'Stock at each partner is on the Consignment stock tab',stdGo:'Open this SKU in warehouse stock ↗',
 skcAll:'All partners (consignment)',skcLbl:'Partner (consignment)',skcTip:'Pick a partner, or click a partner name in the table, to see only that partner',skcClear:'Clear the partner filter',skcPick:'Click to see only this partner (click again to clear)',
 skcMoveT:'Movement at {a} · last 13 weeks',skcMoveTip:'Bars = sell-in and sell-out per week · line = stock at the partner · dashed = next 8 weeks without a refill',
 skcL_si:'Sell-in',skcL_so:'Sell-out',skcL_rem:'Stock at partner',skcK_rem:'Stock at partner',skcK_so:'Sell-out {u}',skcK_wos:'WOS (weeks)',skcK_st:'Sell-through 13 weeks',skcK_wh:'Warehouse ready',
 skcI_sum:'13 weeks: sell-in {si} · sell-out {so} units',skcI_out:'Without a refill it runs out at this partner {d}',skcI_noSale:'No sales at this partner in the last 4 weeks',skcI_wh:'{n} units ready in the warehouse',skcI_whNone:'Nothing ready in the warehouse',
 skcI_best:'Sells faster at {a} ({r} units/week) — consider moving stock there',skcOther:'This SKU at other consignment partners',skcC_acc:'Partner',skcC_rem:'Stock',skcC_so:'Sales {u}',skcC_wos:'WOS'});

/* ---------------------------------------------------------------- small helpers */
const stdSU=()=>window.U;
/* Supply colour tokens live on .sup — an Ops page has none until a chart card is in the drawer, so keep one hidden holder */
function stdCol(){if(!document.querySelector('.sup')){const d=document.createElement('div');d.className='sup std-tok';d.hidden=true;d.setAttribute('aria-hidden','true');document.body.appendChild(d)}return Charts.col()}
/* the Chart.js defaults Supply sets when its own page opens (no legend box · fill the card · theme colours) */
function stdChartsReady(){stdCol();try{Charts.applyTheme()}catch(e){}}
const stdR=v=>n(Math.round(+v||0));
function stdTrOf(x,X){if(x.tr===undefined){try{x.tr=Calc.skuTrend(X.DB,x.r.i,X.as,null)}catch(e){x.tr=null}}return x.tr}
const stdPct=p=>`${p>=0?'▲':'▼'} ${n(Math.round(Math.abs(p)*10)/10)}%`;
/* the warehouse table (ops-stkw.js calls these): the group under the status · the sales trend under Run Rate */
function stdGrpHead(){return`${t('sqsC_stS')}<div class="sq-sub">${t('stdGrpSub')}</div>`}
function stdGrpCell(x){try{const b=Pages.grpBadge(x.r);return b?`<div class="std-grp">${b}</div>`:''}catch(e){return''}}
function stdTrendCell(x,X){const T=stdTrOf(x,X);if(!T||!T.ok||Math.abs(T.pctM)<5)return'';
 return`<div class="sq-sub std-tr${T.pctM<0?' dn':''}" title="${esc(tp('stdTrTip',{r:t(T.r2>=.3?'stkTrClear':'stkTrWeak')}))}">${stdPct(T.pctM)}${t('stdPerM')}</div>`}

/* ---------------------------------------------------------------- filters: ABC-XYZ group (warehouse) · partner (consignment) */
SQS.grp=SQS.grp||'';SQS.acc=SQS.acc||'';
const stdMatchBase=sqsMatch;sqsMatch=function(X,r){if(SQS.grp&&view==='sqStock'&&!(r&&Pages.grpMatch(r,SQS.grp)))return false;return stdMatchBase.apply(this,arguments)};
const STD_CONS_Q=['sqConsLow','sqConsAged'],STD_CONS_L=['clow','caged'];
const stdItemsBase=sqsItems;sqsItems=function(lens){const L=stdItemsBase.apply(this,arguments);return SQS.acc&&STD_CONS_L.includes(lens)?L.filter(a=>a.acc===SQS.acc):L};
function skcAccOpts(X){const cnt=new Map();STD_CONS_Q.filter(v=>sqCan(v)).forEach(v=>sqRows(v).filter(SQ_OPEN).forEach(a=>{if(a.acc)cnt.set(a.acc,(cnt.get(a.acc)||0)+1)}));
 const by={};X.DB.accounts.forEach(a=>{if(!a.is_consignment)return;const c=cnt.get(a.account_id)||0;if(!c&&a.account_id!==SQS.acc)return;(by[a.channel||'—']=by[a.channel||'—']||[]).push([a,c])});
 return Object.keys(by).sort().map(ch=>`<optgroup label="${esc(ch)}">${by[ch].sort((p,q)=>q[1]-p[1]||String(p[0].name).localeCompare(String(q[0].name))).map(([a,c])=>`<option value="${esc(a.account_id)}" ${a.account_id===SQS.acc?'selected':''}>${esc(a.name)} · ${n(c)}</option>`).join('')}</optgroup>`).join('')}
function skcAccSel(X){return`<span class="skc-acc"><select id="sqsAcc" aria-label="${esc(t('skcLbl'))}" title="${esc(t('skcTip'))}"><option value="">${esc(t('skcAll'))}</option>${skcAccOpts(X)}</select>${SQS.acc?`<button type="button" class="quiet skc-x" data-skc-clear aria-label="${esc(t('skcClear'))}" title="${esc(t('skcClear'))}">×</button>`:''}</span>`}
function stdGrpSel(){try{return Pages.grpSelect('sqsGrp',SQS.grp).replace('class="ctl grp-sel"','class="std-grp-sel"')}catch(e){return''}}
const stdPageBase=sqsPage;
sqsPage=function(){const cons=view==='sqsCons',W=view==='sqStock';let cBase=null;
 if(cons&&SQS.acc){cBase=sqCount;sqCount=function(v){if(!STD_CONS_Q.includes(v))return cBase.apply(this,arguments);const o=sqRows(v).filter(SQ_OPEN).filter(a=>a.acc===SQS.acc);return{n:o.length,hot:o.filter(a=>a.sev==='high').length}}}
 let h;try{h=stdPageBase.apply(this,arguments)}finally{if(cBase)sqCount=cBase}
 try{const X=sqCtx();if(X&&cons)h=h.replace('<div class="sqs-tools">','<div class="sqs-tools">'+skcAccSel(X)).replace(/<td class="sqs-acc"><b>/g,`<td class="sqs-acc"><b class="skc-pick" role="button" tabindex="0" title="${esc(t('skcPick'))}">`);
  if(X&&W)h=h.replace(/(<select id="sqsSe"[\s\S]*?<\/select>)/,'$1'+stdGrpSel());
  if((W&&SQS.grp)||(cons&&SQS.acc))h=h.replace(t('stwNone'),t('sqsNoMatch')).replace(t('sqsNone'),t('sqsNoMatch'))}catch(e){console.warn(e)}
 return h};
document.addEventListener('change',e=>{const id=e.target&&e.target.id;if(id==='sqsAcc'&&view==='sqsCons'){SQS.acc=e.target.value;SQS.more={};render()}else if(id==='sqsGrp'&&view==='sqStock'){SQS.grp=e.target.value;SQS.more={};render()}});
function skcPickRow(el){const tr=el.closest('tr[data-sq-row]'),a=tr&&sopActs().find(x=>x.id===tr.dataset.sqRow);if(!a||!a.acc)return false;SQS.acc=SQS.acc===a.acc?'':a.acc;SQS.more={};render();return true}
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('[data-skc-clear]');if(c){e.preventDefault();SQS.acc='';SQS.more={};return render()}
 if(view!=='sqsCons')return;const b=e.target.closest&&e.target.closest('td.sqs-acc b.skc-pick');if(!b)return;e.preventDefault();e.stopPropagation();skcPickRow(b)},true);
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.matches&&e.target.matches('b.skc-pick')&&view==='sqsCons'){e.preventDefault();e.stopPropagation();skcPickRow(e.target)}},true);

/* ---------------------------------------------------------------- the warehouse drawer: data */
/** weekly warehouse stock: 8 weeks back (stock at the start of each Monday) · AS OF · 13 weeks ahead (the projection the risk cards use) */
function stdProjWeeks(X,x){const DB=X.DB,as=X.as,r=x.r,P=r._p||{},H=P.whA?P.whA.length:0,KF=Math.min(13,Math.floor(H/7)),W=[];
 for(let k=-8;k<=KF;k++){const d=as+7*k;if(d<DB.startDn)continue;let wh;try{wh=k<0?Calc.stockAt(DB,r.i,d).wh:k===0?x.wh:P.whA[7*k-1]}catch(e){wh=0}
  W.push({k,dn:d,wh:Math.max(0,+wh||0),po:0,cn:0,est:k>0})}
 const idx=new Map(W.map((w,i)=>[w.k,i]));   // a movement on day d shows on the point at the end of its week
 for(const p of DB.po[r.i]||[]){if(p.status==='Cancelled')continue;const d=(p.rec!=null&&p.rec<as)?p.rec:Math.max(p.eta??as,as),k=Math.floor((d-as)/7)+1;if(idx.has(k))W[idx.get(k)].po+=+p.qty||0}
 for(const c of DB.cn[r.i]||[]){if(!c.good||/cancel|reject/i.test(c.status||''))continue;const d=(c.status==='Received'&&c.dn<as)?c.dn:Math.max(c.dn,as),k=Math.floor((d-as)/7)+1;if(idx.has(k))W[idx.get(k)].cn+=+c.qty||0}
 return W}
/** the last 13 weeks: into the warehouse (PO received · good CN) · out (sell-in to every partner · issues) · sell-out at the end */
function stdMoveWeeks(X,x){const DB=X.DB,i=x.r.i,nA=DB.accounts.length,wE=Math.max(0,Math.min(DB.wk(X.as),DB.nWeeks)),w0=Math.max(0,wE-13),W=[],acc=new Float64Array(nA);
 for(let w=w0;w<wE;w++){const d0=DB.startDn+7*w,d1=d0+7;let si=0,so=0,po=0,cn=0,oo=0,np=0;
  for(let j=0;j<nA;j++){const a=+DB.si[i][j][w]||0;si+=a;acc[j]+=a;so+=+DB.so[i][j][w]||0}
  for(const p of DB.po[i]||[])if(p.status!=='Cancelled'&&p.rec!=null&&p.rec>=d0&&p.rec<d1){po+=+p.qty||0;np++}
  for(const c of DB.cn[i]||[])if(c.status==='Received'&&c.good&&c.dn>=d0&&c.dn<d1)cn+=+c.qty||0;
  for(const o of (DB.oo&&DB.oo[i])||[])if(o.j<0&&o.dn>=d0&&o.dn<d1)oo+=+o.qty||0;
  W.push({dn:d0,si,so,po,cn,oo,np,inQ:po+cn,outQ:si+oo})}
 return{W,acc}}
const stdOpenPos=(X,sku)=>X.I.po.filter(p=>p.type==='po'&&p.open&&p.sku===sku).sort((a,b)=>(a.eta??1e9)-(b.eta??1e9));
function stdInsights(X,x,MV,pos){const r=x.r,W=MV.W,L=[],sum=f=>W.reduce((s,w)=>s+f(w),0),SU=stdSU();
 const a4=W.slice(-4).reduce((s,w)=>s+w.outQ,0)/Math.max(1,Math.min(4,W.length)),a13=sum(w=>w.outQ)/Math.max(1,W.length);
 if(a13>0){const ch=a4/a13*100-100;L.push(['out','⇣',tp('stdI_out',{a:stdR(a4),b:stdR(a13)})+(Math.abs(ch)>=1?` <span class="std-chg${ch<0?' dn':''}">${stdPct(ch)}</span>`:'')])}else L.push(['out','⇣',t('stdI_outNone')]);
 const si=sum(w=>w.si),so=sum(w=>w.so),d=si-so;if(si>0||so>0)L.push(['gap','⇄',tp(d>=0?'stdI_gapUp':'stdI_gapDn',{si:stdR(si),so:stdR(so),d:stdR(Math.abs(d))})]);
 const rec=W.filter(w=>w.po>0);L.push(['in','⇡',rec.length?tp('stdI_in',{n:n(sum(w=>w.np)),q:stdR(sum(w=>w.po)),d:actDate(rec[rec.length-1].dn)}):t('stdI_inNone')]);
 const np=pos[0];L.push(['po','▭',np?tp('stdI_next',{no:esc(np.no),q:stdR(np.qty),d:np.eta!=null?actDate(np.eta):'—',s:np.supplier?' · '+esc(np.supplier):''})+(np.late>0?` <span class="sq-late">${tp('sqOver',{n:np.late})}</span>`:''):t('stdI_nextNone')]);
 if(x.rr>0&&x.out!=null&&x.out-X.as<=120){if(np&&np.eta!=null&&x.out<np.eta)L.push(['short','⚠',`<b class="sqs-red">${tp('stdI_short',{o:actDate(x.out),n:n(np.eta-x.out)})}</b>`]);else if(!np)L.push(['short','⚠',`<b class="sqs-red">${tp('stdI_shortNo',{o:actDate(x.out)})}</b>`])}
 const T=stdTrOf(x,X);if(T&&T.ok)L.push(['trend',T.pctM>=0?'↗':'↘',tp('stdI_trend',{p:stdPct(T.pctM),r:t(T.r2>=.3?'stkTrClear':'stkTrWeak')})+(T.down?` · <b class="sqs-amb">${t('stdI_trendDn')}</b>`:'')]);
 if(r.oosW13)L.push(['oos','○',tp('stdI_oos',{n:n(r.oosW13),q:stdR(r.lost13Q),v:sqMoneyOk()&&r.lost13V?' ('+sqBaht(r.lost13V)+')':''})]);
 const tot=MV.acc.reduce((s,v)=>s+v,0);if(tot>0){const top=Array.from(MV.acc,(q,j)=>[q,j]).filter(z=>z[0]>0).sort((p,q)=>q[0]-p[0]).slice(0,3);
  L.push(['top','➜',tp('stdI_top',{l:top.map(([q,j])=>`${esc(X.DB.accounts[j].name)} ${n(Math.round(q/tot*100))}%`).join(' · ')})])}
 return`<ul class="std-ins">${L.map(([k,i,h])=>`<li data-std-i="${k}"><span aria-hidden="true">${i}</span><div>${h}</div></li>`).join('')}</ul>`}

/* ---------------------------------------------------------------- the warehouse drawer: charts */
function stdProjCfg(W,D,rr,big,over){const c=stdCol(),SU=stdSU(),i0=W.findIndex(w=>w.k===0),fut=ctx=>ctx.p1DataIndex>i0,lo=rr*D.out,hi=rr*D.over;
 const ds=[{type:'line',label:t('stdL_wh'),data:W.map(w=>w.wh),borderColor:c.wh,backgroundColor:Charts.alpha(c.wh,.12),fill:'origin',borderWidth:2,tension:.2,order:1,
   pointRadius:big?3:2,pointBackgroundColor:W.map(w=>w.est?c.surface:c.wh),pointBorderColor:c.wh,segment:{borderDash:ctx=>fut(ctx)?[5,4]:undefined}},
  {label:t('stdL_po'),data:W.map(w=>w.po||null),backgroundColor:Charts.alpha(c.po,.75),barPercentage:.6,order:2},
  {label:t('stdL_cn'),data:W.map(w=>w.cn||null),backgroundColor:Charts.alpha(c.cn,.8),barPercentage:.6,order:2}];
 if(rr>0)ds.push({type:'line',label:tp('stdL_out',{d:D.out}),data:W.map(()=>lo),borderColor:c.warn,borderDash:[6,4],borderWidth:1.5,pointRadius:0,fill:false,order:0});
 if(over)ds.push({type:'line',label:tp('stdL_over',{d:D.over}),data:W.map(()=>hi),borderColor:c.status.overstock||c.muted,borderDash:[2,3],borderWidth:1.5,pointRadius:0,fill:false,order:0});
 return{type:'bar',data:{labels:W.map(w=>SU.dateShort(w.dn)),datasets:ds},options:{interaction:{mode:'index',intersect:false},
  scales:{x:{grid:{display:false},ticks:{maxRotation:0,autoSkip:true,maxTicksLimit:big?18:8}},y:{beginAtZero:true,grid:{color:c.grid},ticks:{callback:Charts.tickQty,maxTicksLimit:6}}},
  plugins:{legend:{display:false},tooltip:{filter:it=>it.raw!=null,callbacks:{title:it=>SU.date(W[it[0].dataIndex].dn)+(W[it[0].dataIndex].est?' · Est.':''),label:it=>' '+it.dataset.label+': '+SU.n(it.raw)}},
   vLines:{lines:[{index:i0,label:'AS OF',color:c.muted}]}}}}}
function stdMoveCfg(W,big){const c=stdCol(),SU=stdSU();
 return{type:'bar',data:{labels:W.map(w=>SU.dateShort(w.dn)),datasets:[
  {label:t('stdL_in'),data:W.map(w=>w.inQ),backgroundColor:Charts.alpha(c.up||c.po,.78),stack:'m',barPercentage:.75,order:2},
  {label:t('stdL_outW'),data:W.map(w=>-w.outQ),backgroundColor:Charts.alpha(c.down||c.err,.7),stack:'m',barPercentage:.75,order:2},
  {type:'line',label:t('stdL_so'),data:W.map(w=>-w.so),borderColor:c.line||c.muted,borderDash:[5,4],borderWidth:1.5,pointRadius:big?2:0,fill:false,order:1,stack:'so'}]},
  options:{interaction:{mode:'index',intersect:false},scales:{x:{stacked:true,grid:{display:false},ticks:{maxRotation:0,autoSkip:true,maxTicksLimit:big?14:7}},
   y:{stacked:true,grid:{color:c.grid},ticks:{callback:v=>Charts.tickQty(Math.abs(v)),maxTicksLimit:6}}},
   plugins:{legend:{display:false},tooltip:{callbacks:{title:it=>tp('stdWk',{d:SU.date(W[it[0].dataIndex].dn)}),label:it=>' '+it.dataset.label+': '+SU.n(Math.abs(it.raw))}}}}}}
const stdLeg=(c,items)=>items.map(([k,lbl,col])=>k==='dash'?`<span style="color:${col}"><i class="dash"></i>${esc(lbl)}</span>`:`<span><i${k==='line'?' class="line"':''} style="background:${col}"></i>${esc(lbl)}</span>`).join('');

/* ---------------------------------------------------------------- the warehouse drawer: จัดการ Stock */
function stdWorkOf(sku){const L=[],seen=new Set(),sev={high:0,medium:1,low:2};
 SQ_VIEWS.filter(v=>sqCan(v)).forEach(v=>sqRows(v).filter(SQ_OPEN).forEach(a=>{if(a.sku===sku&&!seen.has(a.id)){seen.add(a.id);L.push([v,a])}}));
 return L.sort((p,q)=>(sev[p[1].sev]??3)-(sev[q[1].sev]??3)||(p[1].due||0)-(q[1].due||0))}
/* v1.10.19: the proposal / work / Quota blocks are built in ops-stk19.js (stkRec · stkWorkHTML · sqqDrawer) */
/* ---------------------------------------------------------------- the warehouse drawer (row click on สต็อกคลังสินค้า) */
/* v1.10.19: the drawer itself (sections ordered by task) is in ops-stk19.js */
function stdRefresh(){const w=document.getElementById('cr6Drawer');if(!w||w.hidden||!/^sqs:/.test(w.dataset.key||''))return;const b=w.querySelector('.cr6-dw-body'),top=b?b.scrollTop:0;
 sqsSkuDrawer(w.dataset.key.slice(4));const b2=w.querySelector('.cr6-dw-body');if(b2)b2.scrollTop=top}
const stdAfterBase=sqAfter;sqAfter=function(){const r=stdAfterBase.apply(this,arguments);try{stdRefresh()}catch(e){console.warn(e)}return r};
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[data-std-go]');
 if(g){e.preventDefault();const s=document.querySelector(`#cr6Drawer [data-std-sec="${g.dataset.stdGo}"]`);if(s)s.scrollIntoView({behavior:'smooth',block:'start'});return}
 const a=e.target.closest&&e.target.closest('[data-std-add]');
 if(a){e.preventDefault();const sku=a.dataset.stdAdd;sopAddForm();const f=document.getElementById('sopAddForm'),s=f&&f.querySelector('[name="sku"]');if(s){s.value=sku;s.dispatchEvent(new Event('change',{bubbles:true}))}return}
 if(e.target.closest&&e.target.closest('[data-sop-save]'))setTimeout(()=>{try{stdRefresh()}catch(x){}},30)});

/* ---------------------------------------------------------------- the work-item drawer: the old link to สต็อกรวม → the warehouse drawer · consignment items get Movement at the partner */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sq-go="sqStock"][data-sq-sku]');if(!b||!b.dataset.sqSku)return;e.preventDefault();e.stopPropagation();
 const sku=b.dataset.sqSku;if(typeof cr6DwClose==='function')cr6DwClose();if(navigate('sqStock')!==false)render();Object.assign(SQS,{q:'',more:{}});setTimeout(()=>sqsSkuDrawer(sku),0)},true);
function skcWeeks(X,r,j){const DB=X.DB,i=r.i,wE=Math.max(0,Math.min(DB.wk(X.as),DB.nWeeks)),w0=Math.max(0,wE-13),W=[];
 for(let w=w0;w<wE;w++){const d0=DB.startDn+7*w;let rem=0;try{rem=Calc.stockAt(DB,i,d0+7).cons[j]||0}catch(e){}W.push({dn:d0,si:+DB.si[i][j][w]||0,so:+DB.so[i][j][w]||0,rem:Math.max(0,rem),est:false})}
 const rem0=Math.max(0,+r.cons[j]||0),rr=Math.max(0,+r.rr[j]||0);for(let k=1;k<=8;k++)W.push({dn:X.as+7*(k-1),si:null,so:null,rem:Math.max(0,rem0-rr*7*k),est:true});
 let open=0;try{open=Math.max(0,Calc.stockAt(DB,i,DB.startDn+7*w0).cons[j]||0)}catch(e){}return{W,open,i0:wE-w0-1}}
function skcCfg(S,big){const c=stdCol(),SU=stdSU(),W=S.W,fut=ctx=>ctx.p1DataIndex>S.i0;
 return{type:'bar',data:{labels:W.map(w=>SU.dateShort(w.dn)),datasets:[
  {label:t('skcL_si'),data:W.map(w=>w.si),backgroundColor:Charts.alpha(c.wh,.7),barPercentage:.8,categoryPercentage:.7,order:2},
  {label:t('skcL_so'),data:W.map(w=>w.so),backgroundColor:Charts.alpha(c.cons||c.muted,.9),barPercentage:.8,categoryPercentage:.7,order:2},
  {type:'line',label:t('skcL_rem'),data:W.map(w=>w.rem),borderColor:c.line||c.text,borderWidth:2,tension:.2,pointRadius:big?3:2,pointBackgroundColor:W.map(w=>w.est?c.surface:(c.line||c.text)),pointBorderColor:c.line||c.text,fill:false,order:1,segment:{borderDash:ctx=>fut(ctx)?[5,4]:undefined}}]},
  options:{interaction:{mode:'index',intersect:false},scales:{x:{grid:{display:false},ticks:{maxRotation:0,autoSkip:true,maxTicksLimit:big?16:7}},y:{beginAtZero:true,grid:{color:c.grid},ticks:{callback:Charts.tickQty,maxTicksLimit:6}}},
   plugins:{legend:{display:false},tooltip:{filter:it=>it.raw!=null,callbacks:{title:it=>tp('stdWk',{d:SU.date(W[it[0].dataIndex].dn)})+(W[it[0].dataIndex].est?' · Est.':''),label:it=>' '+it.dataset.label+': '+SU.n(it.raw)}},
    vLines:{lines:[{index:S.i0,label:'AS OF',color:c.muted}]}}}}}
function skcHTML(X,r,j,S){const DB=X.DB,A=DB.accounts[j],U=sqsUnit(),c=stdCol(),rem0=Math.max(0,+r.cons[j]||0),rr=Math.max(0,+r.rr[j]||0),past=S.W.filter(w=>!w.est);
 const si=past.reduce((s,w)=>s+w.si,0),so=past.reduce((s,w)=>s+w.so,0),st=S.open+si>0?so/(S.open+si)*100:null,wos=rr>0?rem0/(rr*7):(rem0>0?Infinity:0);
 const k=[[t('skcK_rem'),stdR(rem0),''],[tp('skcK_so',{u:U}),sqsRr(rr),''],[t('skcK_wos'),isFinite(wos)?n(Math.round(wos*10)/10):'∞',wos<2?'neg':''],[t('skcK_st'),st==null?'—':n(Math.round(st))+'%',''],[t('skcK_wh'),stdR(r.wh),r.wh<=0?'neg':'']];
 const others=DB.accounts.map((a,jj)=>({a,jj,rem:Math.max(0,+r.cons[jj]||0),rr:Math.max(0,+r.rr[jj]||0)})).filter(z=>z.a.is_consignment&&(z.rem>0||z.rr>0)).sort((p,q)=>q.rr-p.rr);
 const best=others.find(z=>z.jj!==j&&z.rr>rr*1.2&&z.rr>0);
 const ins=[tp('skcI_sum',{si:stdR(si),so:stdR(so)}),rr>0?tp('skcI_out',{d:actDate(X.as+Math.floor(rem0/rr))}):t('skcI_noSale'),r.wh>0?tp('skcI_wh',{n:stdR(r.wh)}):t('skcI_whNone')];
 if(best)ins.push(tp('skcI_best',{a:esc(best.a.name),r:n(Math.round(best.rr*7*10)/10)}));
 const legC=stdLeg(c,[['bar',t('skcL_si'),Charts.alpha(c.wh,.7)],['bar',t('skcL_so'),Charts.alpha(c.cons||c.muted,.9)],['line',t('skcL_rem'),c.line||c.text]])+`<span class="muted">${esc(t('stdL_est'))}</span>`;
 const tbl=`<div class="tablewrap"><table class="sqs-loc skc-oth"><thead><tr><th>${t('skcC_acc')}</th><th class="num">${t('skcC_rem')}</th><th class="num">${tp('skcC_so',{u:U})}</th><th class="num">${t('skcC_wos')}</th></tr></thead><tbody>${others.slice(0,8).map(z=>{const w=z.rr>0?z.rem/(z.rr*7):(z.rem>0?Infinity:0);
   return`<tr${z.jj===j?' class="std-cur"':''}><td>${esc(z.a.name)}<div class="sq-sub">${esc(z.a.channel||'')}</div></td><td class="num">${stdR(z.rem)}</td><td class="num">${sqsRr(z.rr)}</td><td class="num">${isFinite(w)?n(Math.round(w*10)/10):'∞'}</td></tr>`}).join('')}</tbody></table></div>`;
 return{legC,html:`<section class="skc-sec" data-skc="${esc(A.account_id)}"><div class="sqs-dk skc-dk">${k.map(([l,v,cl])=>`<div class="${cl}"><small>${esc(l)}</small><b>${v}</b></div>`).join('')}</div>
  <div class="sup std-cw">${Charts.card({id:'skcMove',title:tp('skcMoveT',{a:A.name}),tip:t('skcMoveTip'),legend:legC})}</div>
  <ul class="std-ins">${ins.map(h=>`<li><span aria-hidden="true">•</span><div>${h}</div></li>`).join('')}</ul><h4>${t('skcOther')}</h4>${tbl}</section>`}}
const skcDwBase=sqDrawer;
sqDrawer=function(id){const out=skcDwBase.apply(this,arguments);try{skcDecorate(id)}catch(e){console.warn(e)}return out};
function skcDecorate(id){const box=document.querySelector(`#cr6Drawer [data-sq-dw="${CSS.escape(String(id))}"]`);if(!box)return;const a=sopActs().find(x=>x.id===id);if(!a)return;
 if(hubCan('sqStock'))box.querySelectorAll('[data-sq-go="supStock"]').forEach(b=>{b.dataset.sqGo='sqStock';b.textContent=t('stdGo')});
 if(!STD_CONS_Q.includes(sqQueueOf(a.type))||!a.sku||!a.acc)return;const X=sqCtx();if(!X)return;const r=X.row.get(a.sku),j=sqsAcc(X,a.acc);if(!r||j==null)return;
 const S=skcWeeks(X,r,j),H=skcHTML(X,r,j,S),SU=stdSU(),at=box.querySelector('.sq-links');(at||box).insertAdjacentHTML(at?'beforebegin':'beforeend',H.html);
 stdChartsReady();Charts.bind('skcMove',{title:a.sku+' · '+tp('skcMoveT',{a:X.DB.accounts[j].name}),filename:'movement-'+a.acc+'-'+a.sku,legendHTML:H.legC,build:big=>skcCfg(S,big),
  table:()=>({cols:[t('stdC_wk'),t('skcL_si'),t('skcL_so'),t('skcL_rem'),'Est.'],rows:S.W.map(w=>[SU.date(w.dn),w.si==null?'':Math.round(w.si),w.so==null?'':Math.round(w.so),Math.round(w.rem),w.est?'Est.':''])})})}

/* ---------------------------------------------------------------- สต็อกรวม & Projection leaves จัดการ Stock (it stays a Planner analysis page · Phase 2) */
(()=>{const d=HUB_DEF.find(x=>x[0]==='sqStock');if(d)d[2]=d[2].filter(v=>v!=='supStock');delete HUB_OF.supStock;if(!SQ_MENU_HIDE.includes('supStock'))SQ_MENU_HIDE.push('supStock');
 try{PT.th.supStock='สต็อกรวม & Projection';PT.en.supStock='Total stock & projection'}catch(e){}})();

/* v1.10.18 · drawers opened on จัดการ Stock (both tabs: SKU · work item · partner) and the SKU stock drawer from anywhere take 60% of the page (CSS .std-wide) */
(() => { const before = cr6DwOpen; cr6DwOpen = function (o) { before(o); const w = document.getElementById('cr6Drawer'); if (w) w.classList.toggle('std-wide', ['sqStock', 'sqsCons'].includes(view) || /\bstd-dw\b/.test((o && o.html) || '')); }; })();
