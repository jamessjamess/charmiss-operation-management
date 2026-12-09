/* v1.10.19 — CR จัดการ Stock ↔ Concept R3 (James 9 ธ.ค. 2026: "หน้า จัดการ Stock ให้ตรง Concept R3 + Side panel เรียงตามงาน").
   Display, order, words and links only — no change to the Quota submit rule, the allocation set (CR-08) or Run Rate / DOC / ROP / Projection.
   A · table: คลัง + พร้อมขาย · "Quota <รอบ>" = ว่าง + ล็อก · ใช้แล้ว / อนุมัติ · ตั้ง Quota · Stock-out reads the next PO (line + order + gap less PO in 30 days)
       · stale-data bar · definitions: Planner / Sales Director edit, others read · last edit
   B · SKU panel: sticky head (6 numbers + ควรทำ) · sections งาน → Quota → Stock & PO → Lot → Movement → SKU 360 · opens at the card's section
       · work of the same SKU + action + destination merged · ดำเนินการ by work type · Quota table อนุมัติ · ล็อก · ใช้แล้ว · ว่าง · ปรับเป็น (min = ล็อก + ใช้แล้ว)
       · proposal: "ไม่ต้องสั่งเพิ่ม · PO ค้างรับ … พอถึง …"
   C · the Quota work item reads the same pools as the table and the panel (q8Model) · UAT seed: the round = this month + orders that lock / use quota
   ล็อก = จอง + ล็อก of the current engine until the R3 two-state quota lands (next CR). Loaded last (after ops-stkd.js). */
Object.assign(dict.th,{stkReady:'พร้อมขาย',stkReadyN:'พร้อมขาย {n}',stkReadyTip:'พร้อมขาย = สต็อกคลังที่ใช้ได้ (ไม่รวมรอ QC / ของเสีย) − Safety − เอกสารที่รอตัดสต็อก · ตัวเลขเดียวกับ "ของรองรับ" ในหน้าต่าง SKU และหน้า Quota',
 stkQ_col:'Quota {r}',stkQ_sub:'ว่าง · ล็อก · ใช้แล้ว / อนุมัติ',stkQ_tip:'Quota รอบปัจจุบัน รวมทุกช่องทาง · ว่าง = อนุมัติ − ล็อก − ใช้แล้ว · ล็อก = จอง + ล็อก (ชั่วคราว จนกว่าจะเปลี่ยนเป็น 2 สถานะตาม Concept R3)',
 stkQ_line:'ล็อก {l} · ใช้แล้ว {u} / อนุมัติ {q}',stkQ_over:'Quota เกินของรองรับ {n}',stkQ_overTip:'Quota ว่าง รวมทุกช่องทาง ({f}) − ของรองรับ ({s}) = {n} ชิ้น',stkQ_set:'ตั้ง Quota',stkQ_setTip:'ยังไม่ตั้ง Quota แต่มียอดขาย · กดเพื่อเปิดส่วน Quota ของ SKU นี้',
 stkQ_h:'Quota · รอบ {r}',stkQ_appr:'อนุมัติ',stkQ_lock:'ล็อก',stkQ_used:'ใช้แล้ว',stkQ_free:'ว่าง',stkQ_sup:'ของรองรับ',stkQ_supTip:'ของรองรับ = พร้อมขาย (สต็อกคลังที่ใช้ได้ − Safety − เอกสารที่รอตัดสต็อก) · ยังไม่รวมของเข้าในรอบ (CR ถัดไป)',
 stkQ_freeAll:'Quota ว่างรวม',stkQ_min:'{ch}: ปรับเป็นต้องไม่ต่ำกว่า ล็อก + ใช้แล้ว ({n})',
 stkPoNone:'ไม่มี PO',stkPoOk:'PO เข้าก่อนหมด ✓',stkPoGap:'PO {q} · ETA {d} · ขาดช่วง {g} วัน',stkPoNoEta:'PO {q} · ยังไม่มี ETA',stkGapTip:'หักของจาก PO ที่ ETA ภายใน {d} วันแล้ว',
 stkStale:'ข้อมูลคลังเก่า {n} วัน · ตัวเลข DOC / ของหมด อาจคลาด',
 stkDefView:'ดูนิยาม',stkDefLast:'แก้ล่าสุด: {by} · {d}',stkDefRO:'ดูได้อย่างเดียว · แก้ได้เฉพาะ Planner / Sales Director',stkDefStale:'แจ้งข้อมูลคลังเก่า',stkDefStaleL:'เมื่อวันที่โหลดห่างจากวันที่ข้อมูลเกิน (วัน)',stkDefShared:'นิยามใช้ร่วมทั้งระบบ (ไม่ใช่ต่อผู้ใช้)',
 stkNextPo:'PO ถัดไป',stkNoEta:'ไม่มี ETA',stkTodo:'ควรทำ',stkTodoNone:'ไม่มีงานค้าง',stkTodoExp:'เร่งขายล็อต {lot} {q} ชิ้น',stkIn:'ภายใน {n} วัน',stkLate:'เลยกำหนด {n} วัน',
 stkN_work:'งานที่ต้องทำ',stkN_quota:'Quota รอบนี้',stkN_stock:'Stock & PO',stkN_lots:'Lot',stkN_move:'Movement',stkN_s360:'SKU 360',
 stkWorkT:'งานที่ต้องทำ',stkMerged:'รวม {n} งาน',stkPh2Do:'ทำในหน้า ฝากขาย (Phase 2)',stkExpTitle:'เร่งขายล็อต {lot} · {q} ชิ้น · หมดอายุ {d}',stkStockT:'Stock & PO',
 stkRecNoNeed:'ไม่ต้องสั่งเพิ่ม',stkRecNoNeedL:'ไม่ต้องสั่งเพิ่ม · PO ค้างรับ {q} พอถึง {d}',stkRecBy:'ต้องออก PO ถัดไปภายใน',
 stkRecSrc:'ที่มา: คลัง {wh} + ฝากขาย {c}{it} + PO ค้างรับ {po} − ROP {rop} = {net} · Lead Time {lt} วัน · Safety {s} วัน · MOQ {m}',stkRecIt:' + ระหว่างส่ง {n}',
 stkTrClear:'แนวโน้มชัด',stkTrWeak:'แนวโน้มไม่ชัด',stkQuotaWhat:'Quota {ch} {q} · ยอดขายคาด {e} (Quota = {p}% ของยอดขาย)'});
Object.assign(dict.en,{stkReady:'Ready to sell',stkReadyN:'ready {n}',stkReadyTip:'Ready to sell = usable warehouse stock (no QC hold / damaged) − safety − documents not yet deducted · the same number as "supply" in the SKU panel and on the Quota page',
 stkQ_col:'Quota {r}',stkQ_sub:'free · locked · used / approved',stkQ_tip:'Quota of the current cycle, all channels · free = approved − locked − used · locked = reserved + locked (until the R3 two-state quota)',
 stkQ_line:'locked {l} · used {u} / approved {q}',stkQ_over:'Quota above supply {n}',stkQ_overTip:'Free quota, all channels ({f}) − supply ({s}) = {n} units',stkQ_set:'Set quota',stkQ_setTip:'No quota yet but it sells · open the Quota section of this SKU',
 stkQ_h:'Quota · cycle {r}',stkQ_appr:'Approved',stkQ_lock:'Locked',stkQ_used:'Used',stkQ_free:'Free',stkQ_sup:'Supply',stkQ_supTip:'Supply = ready to sell (usable stock − safety − documents not yet deducted) · inbound in the cycle not added yet (next CR)',
 stkQ_freeAll:'Free quota',stkQ_min:'{ch}: the new number cannot be below locked + used ({n})',
 stkPoNone:'No PO',stkPoOk:'PO arrives in time ✓',stkPoGap:'PO {q} · ETA {d} · {g}-day gap',stkPoNoEta:'PO {q} · no ETA yet',stkGapTip:'Less POs with an ETA within {d} days',
 stkStale:'Warehouse data is {n} days old · DOC / stock-out dates may be off',
 stkDefView:'See definitions',stkDefLast:'Last change: {by} · {d}',stkDefRO:'Read only · Planner / Sales Director can change them',stkDefStale:'Old-data warning',stkDefStaleL:'when the load date is more than … days after the data date',stkDefShared:'One set of definitions for everyone',
 stkNextPo:'Next PO',stkNoEta:'no ETA',stkTodo:'To do',stkTodoNone:'No open work',stkTodoExp:'Sell lot {lot} · {q} units',stkIn:'within {n} days',stkLate:'{n} days late',
 stkN_work:'Work',stkN_quota:'Quota',stkN_stock:'Stock & PO',stkN_lots:'Lots',stkN_move:'Movement',stkN_s360:'SKU 360',
 stkWorkT:'Work to do',stkMerged:'{n} items',stkPh2Do:'Done on the consignment page (Phase 2)',stkExpTitle:'Sell lot {lot} · {q} units · expires {d}',stkStockT:'Stock & PO',
 stkRecNoNeed:'No order needed',stkRecNoNeedL:'No order needed · open PO {q} lasts until {d}',stkRecBy:'Next PO due by',
 stkRecSrc:'From: warehouse {wh} + consignment {c}{it} + open PO {po} − ROP {rop} = {net} · lead time {lt} days · safety {s} days · MOQ {m}',stkRecIt:' + in transit {n}',
 stkTrClear:'clear trend',stkTrWeak:'weak trend',stkQuotaWhat:'Quota {ch} {q} · expected sales {e} (quota = {p}% of sales)'});

/* ---------------------------------------------------------------- small pieces */
const STK={po:new WeakMap(),grp:null};
const stkRound=()=>{try{return q8Mn(cr7CurMonth())}catch(e){return''}};   // monthly; a weekly cycle comes with the R3 quota CR
function stkReady(sku){try{return Math.round(Number(workPhysicalAvailable(sku))||0)}catch(e){return null}}
const stkRow=sku=>(STW.R||[]).find(z=>z.sku===sku)||null;
const stkCanDef=()=>!!session&&['planner','director'].includes(session.role);
function stkDueTxt(due){if(!due)return'';const d=Math.ceil((due-Date.now())/864e5);return d>=0?tp('stkIn',{n:n(d)}):tp('stkLate',{n:n(-d)})}
/** the next open PO and where it lands against the stock-out day: rank 0 no PO · 1 a gap · 2 arrives in time */
function stkPo(x,X){let M=STK.po.get(X);if(!M){M=new Map();STK.po.set(X,M)}if(M.has(x.sku))return M.get(x.sku);
 const pos=stdOpenPos(X,x.sku).slice().sort((a,b)=>(a.eta??1e9)-(b.eta??1e9)),p=pos[0]||null,outDn=x.wh<=0?X.as:x.out;let o;
 if(!p)o={rank:0,gap:1e9,p,html:`<div class="sq-sub stk-po sqs-red">${t('stkPoNone')}</div>`};
 else if(p.eta==null)o={rank:0,gap:1e8,p,html:`<div class="sq-sub stk-po sqs-red">${tp('stkPoNoEta',{q:n(p.qty)})}</div>`};
 else if(outDn==null||p.eta<=outDn)o={rank:2,gap:-1,p,html:`<div class="sq-sub stk-po stk-ok">${t('stkPoOk')}</div>`};
 else{const g=p.eta-outDn;o={rank:1,gap:g,p,html:`<div class="sq-sub stk-po sqs-amb">${tp('stkPoGap',{q:n(p.qty),d:actDate(p.eta),g:n(g)})}</div>`}}
 M.set(x.sku,o);return o}
function stkShortSort(X,docK){return(a,b)=>{const p=stkPo(a,X),q=stkPo(b,X);return p.rank-q.rank||q.gap-p.gap||docK(a)-docK(b)||b.rr-a.rr}}
function stkGap(x,X){if(!x.gap)return 0;const D=stwDef(),inb=stdOpenPos(X,x.sku).filter(p=>p.eta!=null&&p.eta<=X.as+D.out).reduce((s,p)=>s+(+p.qty||0),0);return Math.max(0,x.gap-inb)}
const stkGapTip=()=>tp('stkGapTip',{d:n(stwDef().out)});

/* ---------------------------------------------------------------- A1 · คลัง + พร้อมขาย */
const stkWhHead=()=>`<span title="${esc(t('stkReadyTip'))}">${t('stwC_wh')}</span><div class="sq-sub">${t('stkReady')}</div>`;
function stkReadyCell(x){const v=stkReady(x.sku);return v==null?'':`<div class="sq-sub stk-ready">${tp('stkReadyN',{n:n(v)})}</div>`}
function stkReadyFoot(list){return`<div class="sq-sub">${tp('stkReadyN',{n:n(list.reduce((s,x)=>s+(stkReady(x.sku)||0),0))})}</div>`}

/* ---------------------------------------------------------------- A2 · Quota <รอบ> (the same q8Model as the Quota page and the panel) */
sqqHead=function(){return`<th class="num sqq-c"><span title="${esc(t('stkQ_tip'))}">${tp('stkQ_col',{r:esc(stkRound())})}</span><div class="sq-sub">${t('stkQ_sub')}</div></th>`};
sqqCell=function(sku){const k=sqqK(sku),x=stkRow(sku);
 if(!k||k.noq||(!k.q&&!(k.r+k.l+k.u)))return`<td class="num sqq-c"><span class="muted">—</span><div class="sq-sub">${x&&x.rr>0?`<button type="button" class="stk-setq" data-stk-setq="${esc(sku)}" title="${esc(t('stkQ_setTip'))}">${t('stkQ_set')}</button>`:(k?`<span class="sqq-tag b">${t('sqqNone')}</span>`:'')}</div></td>`;
 return`<td class="num sqq-c" data-stk-q="${k.fo}"><b>${n(k.fo)}</b><div class="sq-sub">${tp('stkQ_line',{l:n(k.r+k.l),u:n(k.u),q:n(k.q)})}</div>${k.over?`<div class="sq-sub"><span class="sqq-tag o" title="${esc(tp('stkQ_overTip',{f:n(k.fo),s:n(k.stk),n:n(-k.d)}))}">${tp('stkQ_over',{n:n(-k.d)})}</span></div>`:''}</td>`};
sqqFoot=function(list){let f=0,l=0,u=0,q=0;list.forEach(r=>{const k=sqqK(r.sku);if(k&&!k.noq){f+=k.fo;l+=k.r+k.l;u+=k.u;q+=k.q}});return`<td class="num sqq-c">${n(f)}<div class="sq-sub">${tp('stkQ_line',{l:n(l),u:n(u),q:n(q)})}</div></td>`};

/* ---------------------------------------------------------------- A3 · ของหมด + the next PO (Stock-out rows) */
const stkOutBase=stwOutCell;stwOutCell=function(x,X){const h=stkOutBase(x,X);if(!x.f.out)return h;return h.replace(/<\/td>$/,stkPo(x,X).html+'</td>')};

/* ---------------------------------------------------------------- A4 · old data */
const stkStaleLim=()=>{const v=db&&db.stockDef&&+db.stockDef.stale;return v>0?v:2};
function stkLoadedTs(){const A=(window.Supply&&Supply.App)||{},fm=A.feedMeta;return fm&&fm.cut?+new Date(fm.cut):(A.loadedAt||Date.now())}
function stkStale(X){const d=Math.floor((stkLoadedTs()+7*36e5)/864e5)-X.as;return d>stkStaleLim()?d:0}
const stkAsOfBase=stwAsOfHTML;stwAsOfHTML=function(X){const h=stkAsOfBase(X),d=stkStale(X);return d?h+`<div class="stk-stale" role="status" data-stk-stale="${d}">⚠ ${esc(tp('stkStale',{n:n(d)}))}</div>`:h};

/* ---------------------------------------------------------------- A5 · definitions: Planner / Sales Director change · others read · last change · one set for everyone */
function stkDefBlock(){const s=db.stockDef,last=s&&s.at?`<small class="muted">${esc(tp('stkDefLast',{by:s.by||'—',d:typeof fmtDate==='function'?fmtDate(String(s.at).slice(0,10)):String(s.at).slice(0,10)}))}</small>`:'';
 return`<div class="stk-def">${stkCanDef()?`<button type="button" class="quiet stw-edit" data-stw-edit>⚙ ${t('stwEdit')}</button>`:`<button type="button" class="quiet stw-edit" data-stk-defv>ⓘ ${t('stkDefView')}</button>`}${last}</div>`}
const stkPageBase=sqsPage;sqsPage=function(){let h=stkPageBase.apply(this,arguments);if(view!=='sqStock'||sqsLens()==='all')return h;
 h=h.replace(/<button type="button" class="quiet stw-edit" data-stw-edit>[^<]*<\/button>/,'');const i=h.indexOf('<div class="stw-ht">');if(i<0)return h;const j=h.indexOf('</div>',i);if(j<0)return h;
 return h.slice(0,j+6)+stkDefBlock()+h.slice(j+6)};
function stkDefModal(ro){const D=stwDef(),dis=ro?' disabled':'';
 const row=(k,lbl,unit,min,max,v,tl)=>`<label class="stw-mrow"><span class="stw-ml"><b>${tl}</b><small>${esc(lbl)}</small></span><span class="stw-mi"><input type="number" name="${k}" min="${min}" max="${max}" step="1" value="${v}" required${dis}> <span>${esc(unit)}</span></span>${k!=='stale'?`<small class="muted">${esc(tp('stwM_def',{v:STW_DEF0[k]+(k==='exp'?'%':' '+t('stwM_days'))}))}</small>`:`<small class="muted">${esc(tp('stwM_def',{v:'2 '+t('stwM_days')}))}</small>`}</label>`;
 const tl=l=>`${stwIcon(l)} ${esc(stwTitle(l))}`;
 showModal(`<form class="dialogbody sq-form stw-form" id="stwDefForm"><div class="between"><h2>${t('stwM_t')}</h2><button type="button" data-close>×</button></div>
  ${ro?`<p class="stk-ro">${t('stkDefRO')}</p>`:''}
  ${row('out',t('stwM_out'),t('stwM_days'),1,365,D.out,tl('short'))}${row('over',t('stwM_over'),t('stwM_days'),2,1095,D.over,tl('excess'))}${row('exp',t('stwM_exp'),t('stwM_pct'),1,99,D.exp,tl('expiry'))}
  ${row('stale',t('stkDefStaleL'),t('stwM_days'),1,60,stkStaleLim(),'⚠ '+esc(t('stkDefStale')))}
  <p class="sq-sub">${t('stwM_note')} · ${t('stkDefShared')}</p><p class="stw-err" hidden>${t('stwM_bad')}</p>
  <div class="tools">${ro?'':`<button type="button" data-stw-reset>${t('stwM_reset')}</button>`}<span class="spacer"></span><button type="button" data-close>${t(ro?'close':'stwM_cancel')}</button>${ro?'':`<button type="submit" class="primary">${t('stwM_save')}</button>`}</div></form>`);bindClose();
 if(ro)return;const f=$('#stwDefForm');f.querySelector('[data-stw-reset]').onclick=()=>{f.out.value=STW_DEF0.out;f.over.value=STW_DEF0.over;f.exp.value=STW_DEF0.exp;f.stale.value=2};
 f.onsubmit=e=>{e.preventDefault();const o={out:Math.round(+f.out.value),over:Math.round(+f.over.value),exp:Math.round(+f.exp.value),stale:Math.round(+f.stale.value)};
  const ok=o.out>=1&&o.out<=365&&o.over>o.out&&o.over<=1095&&o.exp>=1&&o.exp<=99&&o.stale>=1&&o.stale<=60;f.querySelector('.stw-err').hidden=ok;if(!ok)return;
  const before=Object.assign({},db.stockDef||{});db.stockDef={...o,at:new Date().toISOString(),by:typeof stockActorName==='function'?stockActorName():(typeof sopName==='function'&&session?sopName(session.userId||session.role):'')};
  try{opsAudit('stock.definitions','stockDef',[],before,o)}catch(x){console.warn(x)}persist();$('#modal').close();STW.X=null;render();toast(t('stwSaved'))}}
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-stw-edit],[data-stk-defv]');if(!b)return;e.preventDefault();e.stopPropagation();stkDefModal(!(b.hasAttribute('data-stw-edit')&&stkCanDef()))},true);

/* ---------------------------------------------------------------- C1 · the Quota work item reads the same pools (q8Model) and names its channel */
const stkInfoBase=sqInfo;sqInfo=function(a,X){const I=stkInfoBase(a,X);if(a.type!=='quota'||!X||!a.sku||!a.ch)return I;
 try{const k=typeof sqqK==='function'&&sqqOn()?sqqK(a.sku):null,c=k?q8Cs(k).find(z=>z.ch===a.ch):null,q=c?c.q:0;let e=0;
  ((X.Q&&X.Q.pairs)||[]).forEach(p=>{if(p.sku!==a.sku)return;const ch=(typeof qpCh==='function'&&qpCh(p.accId))||(['MT','TT','ECOM'].includes(p.channel)?p.channel:null);if(ch===a.ch)e+=+p.expected||0});   // the same channel mapping as q8Model
  const fit=e>0?Math.round(q/e*100):null,gap=Math.round(Math.abs(e-q)),over=e>0?q>e:q>0;
  I.what=tp('stkQuotaWhat',{ch:a.ch,q:n(q),e:n(Math.round(e)),p:fit==null?'—':n(fit)});I.qty=(over?'−':'+')+n(gap);
  I.act=over?sqL(`ลด Quota ${a.ch} / โยกไปช่องทางที่ Quota ไม่พอ`,`Lower the ${a.ch} quota / move it to a short channel`):sqL(`เพิ่ม Quota ${a.ch} / โยกจากช่องทางที่ใช้ไม่ทัน`,`Raise the ${a.ch} quota / move it from an underusing channel`);
  if(fit!=null)I.meters=[[sqL('Quota / ยอดขายคาด (%)','Quota / expected sales (%)'),fit,Math.max(150,fit*1.2),true]]}catch(x){console.warn(x)}
 return I};

/* ---------------------------------------------------------------- B3 · work of the SKU: same SKU + action + destination = one card */
function stkWorkGroups(X,sku){const DB=X.DB,acc=id=>{if(!id||!DB)return'';const j=DB.accIdx.get(id);return j==null?id:DB.accounts[j].name},G=new Map();
 stdWorkOf(sku).forEach(([v,a])=>{const byCh=v==='sqQuota',key=v+'|'+(byCh?'':a.acc||'')+'|'+(a.ch||'');let g=G.get(key);if(!g){g={v,items:[],dest:byCh?a.ch||'':acc(a.acc)||a.ch||''};G.set(key,g)}g.items.push(a)});   // Quota work is per channel (the pools)
 return[...G.values()].map(g=>{g.lead=g.items[0];g.due=Math.min(...g.items.map(a=>a.due||Infinity));if(!isFinite(g.due))g.due=0;g.I=sqInfo(g.lead,X);return g})}
function stkBtns(g){const a=g.lead;if(!sopCanWork(a))return`<span class="sq-sub">${tp('sqRO',{o:esc(sopName(a.owner)||'—')})}</span>`;
 const rest=`<button type="button" data-sq-no="${a.id}">${t('sqNo')}</button><button type="button" class="quiet" data-sq-as="${a.id}">${t('sqAssign')}</button>`;let d;
 if(g.v==='sqQuota')d=`<button type="button" class="primary" data-stk-goq="${esc(a.sku)}">${t('sqDo')}</button>`;
 else if(g.v==='sqConsAged')d=`<button type="button" class="primary" disabled aria-disabled="true" title="${esc(t('stkPh2Do'))}">${t('sqDo')}</button>`;
 else if(g.items.some(z=>z.type==='expiry'))d=`<button type="button" class="primary" data-stk-exp="${esc(a.sku)}">${t('sqDo')}</button>`;
 else d=`<button type="button" class="primary" data-sq-do="${a.id}">${t('sqDo')}</button>`;
 return`<div class="sq-btns">${d}${rest}</div>${g.v==='sqConsAged'?`<span class="sq-sub stk-ph2">${t('stkPh2Do')}</span>`:''}`}
function stkWorkHTML(G,X){if(!G.length)return`<p class="sq-sub">${t('stdWorkNone')}</p>`;
 return`<ul class="std-work">${G.map(g=>{const a=g.lead,I=g.I,why=g.items.length>1?`<ul class="stk-why">${g.items.map(z=>`<li>${esc(sqInfo(z,X).what)}</li>`).join('')}</ul>`:`<div class="stk-what">${esc(I.what)}</div>`;
  return`<li class="sqs-sev-${a.sev}" data-std-work="${esc(a.id)}" data-stk-ids="${esc(g.items.map(z=>z.id).join(','))}"><div class="std-wt">${sqUrg(a.sev)} <b>${esc(t(g.v))}</b>${g.dest?' · '+esc(g.dest):''}${g.items.length>1?` <span class="stk-n">${tp('stkMerged',{n:g.items.length})}</span>`:''}</div>${why}
   <div class="sq-sub">→ ${esc(I.act)}${I.qty?' · '+tp('sqQty',{n:esc(I.qty)}):''} · ${sqDueTxt(Object.assign({},a,{due:g.due}))}</div>
   <div class="std-wb">${stkBtns(g)}<button type="button" class="linkish" data-sqs-open="${esc(a.id)}">${t('stdWorkOpen')} ↗</button></div></li>`}).join('')}</ul>`}
function stkTodo(G,x){if(!G.length)return`<span class="muted">${t('stkTodoNone')}</span>`;const g=G[0],a=g.lead,I=g.I,l=x.expL&&x.expL[0];
 const txt=g.items.some(z=>z.type==='expiry')&&l?tp('stkTodoExp',{lot:l.no,q:n(l.qty)}):I.act+(I.qty?' '+I.qty:'');
 return`${sqUrg(a.sev)} <button type="button" class="linkish" data-std-go="work">${esc(txt)}</button>${g.due?` <span class="muted">· ${esc(stkDueTxt(g.due))}</span>`:''}`}
/* a merged card: what is done to the first item is done to the others (status · owner · reason) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('li[data-stk-ids] [data-sq-do],li[data-stk-ids] [data-sq-no],li[data-stk-ids] [data-sq-as]');if(!b)return;
 const ids=b.closest('li').dataset.stkIds.split(','),lead=sopActs().find(a=>a.id===ids[0]);if(!lead||ids.length<2){STK.grp=null;return}STK.grp={id:lead.id,rest:ids.slice(1),st:lead.status,ow:lead.owner}},true);
function stkPropagate(){const g=STK.grp;if(!g)return;const L=sopActs().find(a=>a.id===g.id);if(!L||(L.status===g.st&&L.owner===g.ow))return;STK.grp=null;
 g.rest.forEach(id=>{const a=sopActs().find(z=>z.id===id);if(!a||!SQ_OPEN(a))return;['status','reason','closedAt','owner','coOwner'].forEach(f=>{if(L[f]!==undefined)a[f]=L[f]});a.updated=Date.now();(a.history||(a.history=[])).push({at:Date.now(),by:session&&session.userId||'',action:'merged:'+L.id})});try{persist()}catch(x){}}
const stkAfterBase=sqAfter;sqAfter=function(){try{stkPropagate()}catch(x){console.warn(x)}return stkAfterBase.apply(this,arguments)};

/* ---------------------------------------------------------------- B4 · Quota รอบนี้ (a shortcut into the CR-08 allocation set — no separate approval here) */
sqqDrawer=function(sku){if(!sqqOn())return'';const k=sqqK(sku),A=q8CanAlloc(),open=workCanVisit('allocation'),H=`<h4>${tp('stkQ_h',{r:esc(stkRound())})}</h4>`;
 const openBtn=open?`<button type="button" data-sqq="open" data-x="${esc(sku)}">${t('sqqOpen')} ↗</button>`:'';
 if(!k)return`<div class="sqq" data-sqq-blk="${esc(sku)}">${H}<p class="sq-sub">${t('sqqEmpty')}</p><div class="sq-links">${openBtn}</div></div>`;
 const cs=q8Cs(k),b=A?q8Draft():null,inSet=b&&b.ids.includes(sku)&&b.plan[sku]?b:null,v=inSet?inSet.plan[sku].v:{},sum=f=>cs.reduce((s,x)=>s+f(x),0),a=q8Act(k),cur={};cs.forEach(x=>{cur[x.ch]=v[x.ch]??x.q});
 const rows=cs.map(x=>`<tr><td>${esc(x.ch).replace('/','/<wbr>')}</td><td class="num">${n(x.q)}</td><td class="num">${n(x.r+x.l)}</td><td class="num">${n(x.u)}</td><td class="num"><b>${n(x.free)}</b></td>${A?`<td class="num"><input type="number" min="${q8Min(x)}" step="10" inputmode="numeric" data-sqq-v="${esc(x.ch)}" data-stk-min="${q8Min(x)}" value="${v[x.ch]??x.q}" aria-label="${esc(x.ch)} · ${esc(t('sqqNew'))}"></td>`:''}</tr>`).join('');
 const ask=!A&&typeof q8CanReq==='function'&&q8CanReq()&&cs.some(x=>q8MyChs().has(x.ch))?`<button type="button" data-sqq="ask" data-x="${esc(sku)}">${t('sqqAsk')}</button>`:'';
 const setLine=inSet?`<div class="sqq-set">${q8P('b',tp('sqqSet',{id:esc(inSet.id),s:t(inSet.status==='back'?'sqqBack':'sqqDraft')}))} <button type="button" class="linkish" data-sqq="set" data-x="${esc(sku)}">${t('sqqSetOpen')} ↗</button></div>`:'';
 return`<div class="sqq" data-sqq-blk="${esc(sku)}">${H}
  <div class="tablewrap"><table class="sqq-t"><thead><tr><th>${t('sqqCh')}</th><th class="num">${t('stkQ_appr')}</th><th class="num">${t('stkQ_lock')}</th><th class="num">${t('stkQ_used')}</th><th class="num">${t('stkQ_free')}</th>${A?`<th class="num">${t('sqqNew')}</th>`:''}</tr></thead>
  <tbody>${rows}</tbody><tfoot><tr><td>${t('sqqSum')}</td><td class="num">${n(sum(x=>x.q))}</td><td class="num">${n(sum(x=>x.r+x.l))}</td><td class="num">${n(sum(x=>x.u))}</td><td class="num" data-stk-qsum="${k.fo}"><b>${n(k.fo)}</b></td>${A?'<td></td>':''}</tr></tfoot></table></div>
  <div class="sqq-bal"><span title="${esc(t('stkQ_supTip'))}">${t('stkQ_sup')} <b>${n(k.stk)}</b> ⓘ</span><span>${t('stkQ_freeAll')} <b>${n(k.fo)}</b></span><span class="${k.d<0?'sqq-neg':''}">${t('sqqGap')} <b>${sqqSign(k.d)}</b></span>${q8P(a[0],a[1])}</div>
  ${A?`<div class="sqq-after" data-sqq-after>${sqqAfterTxt(k,cur)}</div><div class="sqq-err" data-sqq-err role="alert"></div>`:''}${setLine}
  <div class="sq-links">${A?`<button type="button" class="primary" data-sqq="add" data-x="${esc(sku)}">${t('sqqAdd')}</button>${k.over?`<button type="button" data-sqq="sug" data-x="${esc(sku)}">${t('sqqSug')}</button>`:''}`:''}${ask}${openBtn}</div>
  ${A?`<p class="sq-sub">${t('sqqRule')}</p>`:''}</div>`};
/** "ปรับเป็น" below ล็อก + ใช้แล้ว: red box · message · no add */
function stkQCheck(blk){if(!blk)return true;const bad=[];blk.querySelectorAll('[data-stk-min]').forEach(i=>{const v=i.value.trim(),mn=+i.dataset.stkMin,x=v===''?NaN:Number(v),no=!Number.isFinite(x)||x<mn;i.classList.toggle('stk-bad',no);i.setAttribute('aria-invalid',no?'true':'false');if(no)bad.push(tp('stkQ_min',{ch:i.dataset.sqqV,n:n(mn)}))});
 const er=blk.querySelector('[data-sqq-err]');if(er)er.innerHTML=bad.map(x=>`<div>⚠ ${esc(x)}</div>`).join('');const ad=blk.querySelector('[data-sqq="add"]');if(ad)ad.disabled=bad.length>0;return!bad.length}
document.addEventListener('input',e=>{const i=e.target;if(i&&i.dataset&&i.dataset.stkMin!=null)stkQCheck(i.closest('[data-sqq-blk]'))});

/* ---------------------------------------------------------------- B5 · the proposal reads in one go */
function stkRec(X,x){const r=x.r,SU=stdSU(),po=+r.openPO||0,sug=+r.suggestedQty||0,net=(r.totalAll||0)+(r.itAll||0)+po-(r.rop||0);
 const none=sug<=0&&po>0,until=none&&r.rrTot>0?X.as+Math.floor(((r.totalAll||0)+(r.itAll||0)+po)/r.rrTot):null;
 const K=[[t('stdK_rop'),stdR(r.rop),''],[t('stkRecBy'),r.orderByDn!=null?actDate(r.orderByDn):'—',r.orderByDn!=null&&r.orderByDn<X.as?'neg':''],[t('stdK_sug'),sug>0?stdR(sug):none?t('stkRecNoNeed'):'—',none?'ok':''],[t('stdK_po'),po>0?stdR(po):'—','']];
 return`<div class="std-rec"><div class="std-rech"><b>${t('stdRecT')}</b>${r.action?`<span class="std-act">${esc(SU.actionText(r.action))}</span>`:''}</div>
  <div class="sqs-dk stw-dk4 std-dk">${K.map(([l,v,c])=>`<div class="${c}"><small>${esc(l)}</small><b>${v}</b></div>`).join('')}</div>
  ${none?`<p class="stk-nn" data-stk-nn>✓ ${esc(tp('stkRecNoNeedL',{q:stdR(po),d:until!=null?actDate(until):'—'}))}</p>`:''}
  <p class="sq-sub">${tp('stkRecSrc',{wh:stdR(r.wh),c:stdR(r.consAll),it:r.itAll>0?tp('stkRecIt',{n:stdR(r.itAll)}):'',po:stdR(po),rop:stdR(r.rop),net:(net<0?'−':'+')+stdR(Math.abs(net)),lt:n(Math.round(r.lt||0)),s:n(Math.round(r.safety||0)),m:stdR(r.moq)})}</p></div>`}

/* ---------------------------------------------------------------- B1 · B2 · the SKU panel, sections in work order */
const STK_SECS=[['work','stkN_work'],['quota','stkN_quota'],['stock','stkN_stock'],['lots','stkN_lots'],['move','stkN_move'],['s360','stkN_s360']];
const stkSecOfLens=()=>({short:'stock',excess:'work',expiry:'lots'})[view==='sqStock'?sqsLens():'']||null;
sqsSkuDrawer=function(sku,sec){const X=sqCtx();if(!X)return;const x=stwModel(X).find(z=>z.sku===sku);if(!x)return;const r=x.r,D=stwDef(),U=sqsUnit(),L=sqsLenses('sqStock'),SU=stdSU();
 const pos=stdOpenPos(X,sku).slice().sort((a,b)=>(a.eta??1e9)-(b.eta??1e9)),np=pos[0],rd=stkReady(sku);
 const K=[[t('stwC_wh'),n(Math.round(x.wh)),''],[t('stkReady'),rd==null?'—':n(rd),''],[`${t('sqsC_rr')} ${U}`,sqsRr(x.rr),''],[t('stwC_doc'),x.doc==null?'—':isFinite(x.doc)?n(Math.floor(x.doc)):'∞',x.f.out?'neg':''],
  [t('stwC_out'),x.rr<=0?'—':x.wh<=0?t('stwOutNow'):actDate(x.out),x.f.out?'neg':''],[t('stkNextPo'),np?`${stdR(np.qty)}<small>${np.eta!=null?'ETA '+actDate(np.eta):t('stkNoEta')}</small>`:'—','']];
 const risk=['short','expiry','excess'].filter(l=>x.f[STW_F[l]]&&(L.includes(l)||!L.length));
 const chips=risk.map(l=>`<span class="sqs-chip ${l==='short'?'s0':'s1'}" title="${esc(stwDefTxt(l))}">${stwIcon(l)} ${esc(STW_TAG[l])}</span>`).join('')+(Pages.grpBadge(r)||'');
 const lots=x.lots.length?`<div class="tablewrap"><table class="sqs-loc stw-dlots"><thead><tr><th>${t('stwDw_lot')}</th><th class="num">${t('stwDw_qty')}</th><th>${t('stwDw_mfg')}</th><th>${t('stwDw_exp')}</th><th class="num">${t('stwDw_left')}</th></tr></thead><tbody>${x.lots.map(l=>{const hot=l.pct!=null&&l.pct<D.exp;
   return`<tr${hot?' class="stw-lhot"':''}><td><b>${esc(l.no)}</b></td><td class="num">${n(l.qty)}</td><td>${l.mfg!=null?actDate(l.mfg):'—'}</td><td>${l.exp!=null?actDate(l.exp):'—'}</td><td class="num${hot?' sqs-red':''}">${stwPct(l.pct)}</td></tr>`}).join('')}</tbody></table></div>`:`<p class="sq-sub">${t('stwDw_noLot')}</p>`;
 const PW=stdProjWeeks(X,x),MV=stdMoveWeeks(X,x),c=stdCol(),over=x.rr>0&&Math.max(0,...PW.map(w=>w.wh))>=x.rr*D.over*.5;
 const legP=stdLeg(c,[['line',t('stdL_wh'),c.wh],['bar',t('stdL_po'),Charts.alpha(c.po,.75)],['bar',t('stdL_cn'),Charts.alpha(c.cn,.8)],['dash',tp('stdL_out',{d:D.out}),c.warn]].concat(over?[['dash',tp('stdL_over',{d:D.over}),c.status.overstock||c.muted]]:[]))+`<span class="muted">${esc(t('stdL_est'))}</span>`;
 const legM=stdLeg(c,[['bar',t('stdL_in'),Charts.alpha(c.up||c.po,.78)],['bar',t('stdL_outW'),Charts.alpha(c.down||c.err,.7)],['dash',t('stdL_so'),c.line||c.muted]]);
 const wA=((r._p&&r._p.whA)||[]).slice(0,7*Math.min(13,Math.floor(((r._p&&r._p.whA)||[]).length/7))),t0=wA.findIndex(v=>v<=0),pOut=t0<0?null:X.as+t0+1;
 const foot=x.rr>0?(x.wh<=0?t('stwOutNow'):(pOut!=null?tp('stdFootOut',{d:actDate(pOut)}):tp('stdFootOk',{w:wA.length/7}))+(pos.length&&x.out!=null&&(pOut==null||x.out<pOut)?' ('+tp('stdFootRaw',{d:actDate(x.out)})+')':''))+' · '+(np?tp('stdI_next',{no:esc(np.no),q:stdR(np.qty),d:np.eta!=null?actDate(np.eta):'—',s:''}):t('stdI_nextNone')):t('stdFootNone');
 const meth=typeof window.cr4MethodsHTML==='function'?(()=>{try{const h=window.cr4MethodsHTML(X.M,r,X.S.rrBasis||'L4W');return h?`<details class="std-meth"><summary>${t('stdMeth')}</summary><p class="sq-sub">${esc(stwBasis())}</p><div class="sup std-cw">${h}</div></details>`:''}catch(e){return''}})():'';
 const G=stkWorkGroups(X,sku),q=typeof sqqDrawer==='function'?sqqDrawer(sku):'',secs=STK_SECS.filter(([s])=>s!=='quota'||q);
 const add=typeof fuCan==='function'&&fuCan('supply.action')&&typeof sopAddForm==='function'?`<div class="sq-links"><button type="button" data-std-add="${esc(sku)}">${t('stdWorkAdd')}</button></div>`:'';
 const links=[];if(workCanVisit('supOverview'))links.push(`<button type="button" data-s360="${esc(sku)}">${t('sqLink360')}</button>`);
 const html=`<div class="sq-dw sqs-dw stw-dw std-dw stk-dw" data-sqs-dw="${esc(sku)}"><div class="sq-sub">${esc([sku,r.brand,r.category].filter(Boolean).join(' · '))} · ${sqsStPill(x.st)}</div><h3>${esc(r.name)}</h3>
  ${chips?`<div class="std-chips">${chips}</div>`:''}<p class="sq-sub stw-dasof">📅 ${esc(tp('stwAsOf',{d:actDate(X.as)}))}</p>
  <div class="stk-top"><div class="sqs-dk stk-dk6">${K.map(([l,v,cl])=>`<div class="${cl}"><small>${esc(l)}</small><b>${v}</b></div>`).join('')}</div>
   <div class="stk-todo" data-stk-todo><b>${t('stkTodo')}</b> ${stkTodo(G,x)}</div>
   <div class="std-nav" role="navigation" aria-label="${esc(t('stdNav'))}">${secs.map(([s,l])=>`<button type="button" data-std-go="${s}">${t(l)}</button>`).join('')}</div></div>
  <section class="std-sec" data-std-sec="work"><h4>${t('stkWorkT')}</h4>${stkWorkHTML(G,X)}${add}</section>
  ${q?`<section class="std-sec" data-std-sec="quota">${q}</section>`:''}
  <section class="std-sec" data-std-sec="stock"><h4>${t('stkStockT')}</h4><div class="sup std-cw">${Charts.card({id:'stdProj',title:t('stdProjT'),tip:tp('stdProjTip',{d:D.out}),legend:legP,foot:esc(foot)})}</div>${stkRec(X,x)}${meth}</section>
  <section class="std-sec" data-std-sec="lots"><h4>${t('stdLotsT')}</h4>${lots}</section>
  <section class="std-sec" data-std-sec="move"><div class="sup std-cw">${Charts.card({id:'stdMove',title:t('stdMoveT'),tip:t('stdMoveTip'),legend:legM})}</div>${stdInsights(X,x,MV,pos)}</section>
  <section class="std-sec" data-std-sec="s360"><p class="sq-sub stw-dph2"><em class="ph2-tag" data-ph2>Phase 2</em> ${t('stdPh2')}</p>${links.length?`<div class="sq-links">${links.join('')}</div>`:''}</section></div>`;
 cr6DwOpen({key:'sqs:'+sku,title:esc(t('sqStock')),html});
 try{stdChartsReady();Charts.bind('stdProj',{title:sku+' · '+t('stdProjT'),filename:'projection-warehouse-'+sku,legendHTML:legP,build:big=>stdProjCfg(PW,D,x.rr,big,over),
   table:()=>({cols:[t('stdC_wk'),t('stdL_wh'),t('stdL_po'),t('stdL_cn'),tp('stdL_out',{d:D.out}),'Est.'],rows:PW.map(w=>[SU.date(w.dn),Math.round(w.wh),Math.round(w.po),Math.round(w.cn),Math.round(x.rr*D.out),w.est?'Est.':''])})});
  Charts.bind('stdMove',{title:sku+' · '+t('stdMoveT'),filename:'movement-warehouse-'+sku,legendHTML:legM,build:big=>stdMoveCfg(MV.W,big),
   table:()=>({cols:[t('stdC_wk'),t('stdC_po'),t('stdC_cn'),t('stdC_si'),t('stdC_oo'),t('stdL_so')],rows:MV.W.map(w=>[SU.date(w.dn),Math.round(w.po),Math.round(w.cn),Math.round(w.si),Math.round(w.oo),Math.round(w.so)])})})}catch(e){console.warn(e)}
 stkAfterOpen(sec===undefined?stkSecOfLens():sec)};
/** sticky height → scroll margin · open at a section · light the chip of the section in view */
function stkAfterOpen(sec){const w=document.getElementById('cr6Drawer'),b=w&&w.querySelector('.cr6-dw-body'),top=b&&b.querySelector('.stk-top');if(!b||!top)return;
 b.style.setProperty('--stk-h',top.offsetHeight+'px');if(sec){const s=b.querySelector(`[data-std-sec="${sec}"]`);if(s)for(let i=0;i<3;i++){const d=s.getBoundingClientRect().top-top.getBoundingClientRect().bottom-8;if(Math.abs(d)<2)break;b.scrollTop+=d}}stkSpy(b)}   // measured twice: the head only sticks once the body scrolls
function stkSpy(b){const top=b.querySelector('.stk-top');if(!top)return;const lim=top.getBoundingClientRect().bottom+12;let on=null;
 b.querySelectorAll('[data-std-sec]').forEach(s=>{if(s.getBoundingClientRect().top<=lim)on=s.dataset.stdSec});if(!on){const f=b.querySelector('[data-std-sec]');on=f&&f.dataset.stdSec}
 top.querySelectorAll('.std-nav [data-std-go]').forEach(x=>{const y=x.dataset.stdGo===on;x.classList.toggle('on',y);if(y)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current')})}
document.addEventListener('scroll',e=>{const b=e.target;if(b&&b.classList&&b.classList.contains('cr6-dw-body')&&b.querySelector('.stk-top'))stkSpy(b)},true);
addEventListener('resize',()=>{const b=document.querySelector('#cr6Drawer:not([hidden]) .cr6-dw-body'),top=b&&b.querySelector('.stk-top');if(top)b.style.setProperty('--stk-h',top.offsetHeight+'px')});

/* the panel's own buttons: ตั้ง Quota (table) · ดำเนินการ on Quota work · ดำเนินการ on Near Expiry work */
addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('[data-stk-setq]');if(!s)return;e.preventDefault();e.stopPropagation();sqsSkuDrawer(s.dataset.stkSetq,'quota')},true);
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[data-stk-goq]');
 if(g){e.preventDefault();const sku=g.dataset.stkGoq,b=document.querySelector('#cr6Drawer .cr6-dw-body'),s=b&&b.querySelector('[data-std-sec="quota"]');if(!s)return;
  s.scrollIntoView({block:'start'});const blk=s.querySelector('[data-sqq-blk]');if(typeof q8M!=='undefined')q8M=null;const k=sqqK(sku);
  if(blk&&k&&q8CanAlloc()){const v=q8Suggest(k,true)||{};blk.querySelectorAll('[data-sqq-v]').forEach(i=>{if(v[i.dataset.sqqV]!=null)i.value=v[i.dataset.sqqV]});const af=blk.querySelector('[data-sqq-after]');if(af)af.innerHTML=sqqAfterTxt(k,sqqVals(blk));stkQCheck(blk);const i=blk.querySelector('[data-sqq-v]');if(i)i.focus()}return}
 const x=e.target.closest&&e.target.closest('[data-stk-exp]');
 if(x){e.preventDefault();const sku=x.dataset.stkExp,X=sqCtx(),row=X&&stwModel(X).find(z=>z.sku===sku),l=row&&row.expL[0];sopAddForm();const f=document.getElementById('sopAddForm');if(!f)return;
  const set=(nm,v)=>{const el=f.querySelector(`[name="${nm}"]`);if(el&&v!=null){if(el.tagName==='SELECT'&&![...el.options].some(o=>o.value===v))return;el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))}};
  set('sku',sku);if(l)set('title',tp('stkExpTitle',{lot:l.no,q:n(l.qty),d:l.exp!=null?actDate(l.exp):'—'}));set('sev','high');set('owner','director');set('due',dateKey(Date.now()+7*864e5));return}});

/* ---------------------------------------------------------------- C2 · UAT seed: the round = this month · orders that lock / use quota on ≥ 30 % of selling SKUs */
function stkSeedFix(force){if(!session||!db||!db.uatSku||db.stk19Seed)return false;if(!force&&(window.UAT_HEADLESS||window.SupUAT))return false;
 if(!force&&!db.smpFix11016){setTimeout(()=>stkSeedFix(),1500);return false}
 db.stk19Seed=true;const cur=dateKey(Date.now()).slice(0,7),old=typeof FEED_MONTH!=='undefined'?FEED_MONTH:null;
 // 1 · the UAT seed never set a plan period, so the quota cycle stayed on the 2026-11 fallback — move it (and the seed's month-bound records) to this month
 if(old&&old<cur){db.planPeriod=cur;FEED_MONTH=cur;(db.nonsaleQuota||[]).forEach(q=>{if(q.month===old)q.month=cur});cr7Holds().forEach(h=>{if(h.month===old)h.month=cur})}
 // 2 · a few multi-line orders through the real flow: delivered (quota used) and submitted (quota locked)
 const keep=session,made={used:0,locked:0,skus:new Set()};session={role:'admin',userId:'admin',started:Date.now()};
 try{const X=sqCtx(),sells=new Set(X?X.M.rows.filter(r=>(r.rrTot||0)>0).map(r=>r.sku):[]),addr={address:'99/9 ถนนสุขุมวิท แขวงคลองเตย กรุงเทพฯ 10110',phone:'02-555-0199'};
  const ps=db.partners.filter(p=>['MT','TT'].includes(p.type)&&!(typeof cr7IsDirect==='function'&&cr7IsDirect(p)));
  const pick=(p,need)=>{const L=[];[...new Set((db.allocations||[]).filter(a=>a.partner===p.id&&a.status==='approved').map(a=>a.sku))].sort((a,b)=>made.skus.has(a)-made.skus.has(b)).forEach(sku=>{if(L.length>=need||!sells.has(sku))return;
    const free=quotaFor(p.id,sku)-consumedFor(p.id,sku),st=stkReady(sku)||0,q=Math.round(Math.min(free*.18,st*.05,80)/5)*5;if(q>=10)L.push({sku,qty:q,price:typeof jeRefPrice==='function'?jeRefPrice(sku,p):cr7ListPrice(sku)})});return L};
  const mk=(p,lines,stage)=>{if(!lines.length)return;const o=cr7NewOrder(p.id,lines,Object.assign({},addr,{externalId:'PO-UATQ-'+p.id+'-'+stage}));o.tags=[...(o.tags||[]),'UAT'];cr7DraftSave(o,cr7DraftNew(o));
   cr7SubmitDomain(o);if(stage>=3)cr7Issue(o);if(stage>=4&&typeof fuMockWMS==='function')fuMockWMS(o.id,'ready');
   if(stage>=5&&typeof cr7Book==='function'){cr7Book([o.id]);if(o.shippop&&o.shippop.no)cr7Hook({trackingNo:o.shippop.no,status:'picked_up'})}
   if(stage>=6&&o.shippop&&o.shippop.no)cr7Hook({trackingNo:o.shippop.no,status:'delivered',podAt:Date.now()});
   lines.forEach(l=>made.skus.add(l.sku));made[stage>=3?'used':'locked']++};
  ps.forEach(p=>{try{mk(p,pick(p,7),6)}catch(x){console.warn(x)}});ps.slice(0,3).forEach(p=>{try{mk(p,pick(p,4),2)}catch(x){console.warn(x)}})}
 finally{session=keep}
 db.stk19SeedInfo={at:Date.now(),month:cur,used:made.used,locked:made.locked,skus:made.skus.size};if(typeof q8M!=='undefined')q8M=null;STW.X=null;try{persist()}catch(x){}try{render()}catch(x){}return db.stk19SeedInfo}
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,e=>{if(e.isTrusted&&session&&db&&db.uatSku&&!db.stk19Seed)setTimeout(()=>{try{stkSeedFix()}catch(x){console.warn(x)}},600)},true));
