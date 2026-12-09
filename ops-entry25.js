/* ops-entry25.js — v1.10.25 · Draft = Quota check + lock · the create page saves drafts and tracks what you made (asked 9 Dec 2026:
   "เมื่อ User สร้าง Draft IV หรือ SO อยากให้ตรวจ Quota และ ล็อค Quota เลย ถ้า Quota ไม่พอให้ย้อนกลับไปเป็น Draft ก่อน" ·
   "Page สร้างคำสั่งซื้อ ควรจะมี สร้าง Draft คำสั่งซื้อ ไม่ใช่ Submit สร้างเพียงอย่างเดียว … เพิ่ม Tab … แยก สร้าง Order กับ Tracking Order ที่สร้าง").
   Decisions (James 9 Dec): a saved draft is private — not an order yet (no order no. · no stage · Admin does not see it) · "ยืนยันออเดอร์"
   makes the order + its Draft IV / SO and checks + locks Quota in one click (when the user may make Drafts; Sales TT still hands over to Admin TT).
   1 · Draft IV / SO dialog: one action "สร้าง Draft + ล็อค Quota" (no plain save) — enough → locked → รอตรวจ · short → stays Draft, nothing locked,
       the result opens with the ways out (cut to what is free · move Quota · wait for stock · override). A short order = "รอแก้ไข".
   2 · Create page: tabs "สร้างคำสั่งซื้อ" | "ติดตามคำสั่งซื้อที่สร้าง" (drafts + your orders · status · date · search) · bottom bar "บันทึกร่าง" + "ยืนยันออเดอร์".
   The domain functions (cr7DraftSave · cr7SubmitDomain · cr7PoApprove …) are unchanged — the one-click lives in the page, so test anchors hold.
   Loaded after ops-save24.js. */
Object.assign(dict.th,{jeSub:'เลือกวิธีเปิดออเดอร์ → ลูกค้า → สินค้า · บันทึกร่างเก็บไว้ก่อนได้ · ยืนยันออเดอร์ = ได้ออเดอร์ + Draft IV / SO + ล็อค Quota ในคลิกเดียว',e25TabNew:'สร้างคำสั่งซื้อ',e25TabTrack:'ติดตามคำสั่งซื้อที่สร้าง',e25Save:'บันทึกร่าง',e25Confirm:'ยืนยันออเดอร์',e25ConfirmRep:'ยืนยัน · ส่งให้ Admin TT',
 e25ConfirmTip:'สร้างออเดอร์ + Draft IV / SO แล้วตรวจและล็อค Quota ทันที · Quota ไม่พอ → ค้างเป็น Draft ไม่ล็อค',
 e25Saved:'บันทึกร่าง {id} แล้ว — ยังไม่เป็นออเดอร์ · แก้ต่อ / ยืนยันได้ในแท็บนี้',e25Editing:'กำลังแก้ร่าง {id} — กด ยืนยันออเดอร์ เพื่อสร้างออเดอร์ หรือ บันทึกร่าง เพื่อเก็บต่อ',
 e25NeedSome:'เลือกลูกค้าหรือสินค้าอย่างน้อย 1 รายการก่อนบันทึกร่าง',e25Locked:'สร้างออเดอร์ {id} · {doc} · ล็อค Quota แล้ว → รอตรวจ',
 e25Short:'สร้างออเดอร์ {id} · {doc} — Quota / ของพร้อมขายไม่พอ: ค้างเป็น Draft ยังไม่ล็อค Quota',
 e25St_draft:'แบบร่าง',e25St_fix:'รอแก้ไข',e25FixTip:'Quota ไม่พอ — ค้างเป็น Draft ยังไม่ล็อค Quota',e25St_closed:'ยกเลิก',e25D_all:'ทุกวัน',e25D_today:'วันนี้',e25D_7:'7 วัน',e25D_14:'14 วัน',e25D_30:'30 วัน',
 e25Search:'ค้นหาเลขออเดอร์ / ร่าง · ลูกค้า · SKU…',e25Sum:'{n} รายการ · ฿{v} · {q} ชิ้น',e25No:'เลขที่',e25Total:'ยอดรวม',e25When:'สร้าง / แก้ล่าสุด',
 e25Open:'แก้ต่อ',e25Del:'ลบร่าง',e25DelQ:'ลบร่าง {id}?',e25DelNote:'ร่างนี้ยังไม่เป็นออเดอร์ — ลบแล้วกู้คืนไม่ได้',e25Deleted:'ลบร่าง {id} แล้ว',
 e25None:'ไม่มีรายการตามตัวกรองนี้',e25More:'แสดงเพิ่ม',e25Gone:'เปิดร่างนี้ไม่ได้ (สิทธิ์ / ประเภทออเดอร์เปลี่ยน)',e25DraftPill:'แบบร่าง · ยังไม่เป็นออเดอร์',
 e25DraftBtn:'สร้าง Draft + ล็อค Quota',
 e25DraftNote:'กดแล้วระบบตรวจ Quota + ของพร้อมขายต่อบรรทัดทันที — พอ: ล็อค Quota ส่งตรวจ · ไม่พอ: ค้างเป็น Draft ไม่ล็อค · Draft อยู่ใน OMS เท่านั้น ยังไม่ส่งไป TRCLOUD',
 cr7DraftWhy:'สร้าง Draft แล้วระบบตรวจ Quota + ของพร้อมขาย และล็อค Quota ทันที · ไม่พอ → ค้างเป็น Draft ไม่ล็อค',cr7Submit:'ตรวจและล็อค Quota',cr7SubmitAgain:'ตรวจ Quota อีกครั้ง',
 cr7SubmitWhy:'ตรวจ Quota + ของพร้อมขายต่อบรรทัด · พอ → ล็อค Quota ส่งตรวจ · ไม่พอ → ค้างเป็น Draft',cr7SubPass:'สร้าง Draft แล้ว · ล็อค Quota แล้ว → รอตรวจ',
 cr7SubShort:'Quota / ของพร้อมขายไม่พอ — ออเดอร์กลับเป็น Draft (ยังไม่ล็อค Quota) · เลือกทางแก้ด้านล่าง',jeFree0:'Quota ไม่พอ — ยืนยันแล้วจะค้างเป็น Draft (ไม่ล็อค)',
 cr7SubTitle:'ผลตรวจ Quota',cr7HmS1:'รอ Draft / ตรวจ Quota (Stage 1)',cr7Who_waitStock:'Admin ติดตาม · ของเข้าแล้ว ตรวจ Quota อีกครั้ง',cr7NotStage1:'ออเดอร์นี้ตรวจและล็อค Quota แล้ว',
 cr7G6_short:'Quota ไม่พอ',cr7NotPass:'Quota ยังไม่พอ — แก้ Draft แล้วตรวจ Quota อีกครั้ง',cr7QNone:'ยังไม่ล็อค Quota (ล็อคเมื่อสร้าง Draft แล้ว Quota พอ)',cr7BaWhy_submit:'Quota ไม่พอตอนสร้าง Draft',
 cr7EvSubmit:'ตรวจ / ล็อค Quota',cr7OverrideAudit:'Override ผลตรวจ Quota'});
Object.assign(dict.en,{jeSub:'Pick how the order comes in → customer → products · Save draft keeps it for later · Confirm order = order + Draft IV / SO + Quota lock in one click',e25TabNew:'Create order',e25TabTrack:'Orders you made',e25Save:'Save draft',e25Confirm:'Confirm order',e25ConfirmRep:'Confirm · hand to Admin TT',
 e25ConfirmTip:'Makes the order + its Draft IV / SO, then checks and locks Quota at once · not enough Quota → stays a Draft, nothing locked',
 e25Saved:'Draft {id} saved — not an order yet · continue or confirm it in this tab',e25Editing:'Editing draft {id} — Confirm order makes the order · Save draft keeps it',
 e25NeedSome:'Pick a customer or at least one product before saving a draft',e25Locked:'Order {id} made · {doc} · Quota locked → to review',
 e25Short:'Order {id} made · {doc} — not enough Quota / stock: it stays a Draft, no Quota locked',
 e25St_draft:'Draft',e25St_fix:'To fix',e25FixTip:'Quota short — still a Draft, no Quota locked',e25St_closed:'Cancelled',e25D_all:'Any day',e25D_today:'Today',e25D_7:'7 days',e25D_14:'14 days',e25D_30:'30 days',
 e25Search:'Search order / draft no. · customer · SKU…',e25Sum:'{n} items · ฿{v} · {q} pcs',e25No:'No.',e25Total:'Total',e25When:'Made / last edit',
 e25Open:'Continue',e25Del:'Delete draft',e25DelQ:'Delete draft {id}?',e25DelNote:'This draft is not an order yet — it cannot be brought back',e25Deleted:'Draft {id} deleted',
 e25None:'Nothing matches these filters',e25More:'Show more',e25Gone:'This draft cannot be opened (rights / order type changed)',e25DraftPill:'Draft · not an order yet',
 e25DraftBtn:'Create Draft + lock Quota',
 e25DraftNote:'The system checks Quota + sellable stock per line at once — enough: Quota locked, to review · short: stays a Draft, nothing locked · the Draft stays in OMS (not sent to TRCLOUD)',
 cr7DraftWhy:'Making the Draft checks Quota + sellable stock and locks Quota at once · short → stays a Draft, nothing locked',cr7Submit:'Check and lock Quota',cr7SubmitAgain:'Check Quota again',
 cr7SubmitWhy:'Checks Quota + sellable stock per line · enough → Quota locked, to review · short → stays a Draft',cr7SubPass:'Draft made · Quota locked → to review',
 cr7SubShort:'Not enough Quota / stock — the order is back to Draft (no Quota locked) · pick a way out below',jeFree0:'Quota short — after Confirm it stays a Draft (not locked)',
 cr7SubTitle:'Quota check result',cr7HmS1:'Waiting for Draft / Quota check (Stage 1)',cr7Who_waitStock:'Admin follows up · stock in → check Quota again',cr7NotStage1:'Quota for this order is already checked and locked',
 cr7G6_short:'Quota short',cr7NotPass:'Quota still short — fix the Draft and check Quota again',cr7QNone:'No Quota locked yet (locked when the Draft is made and Quota is enough)',cr7BaWhy_submit:'Quota short when the Draft was made',
 cr7EvSubmit:'Quota check / lock',cr7OverrideAudit:'Quota check override'});

/* ---------------------------------------------------------------- 1 · the Draft dialog: one action = make the Draft + check + lock */
const e25Paint=cr7DraftPaint;cr7DraftPaint=function(){const r=e25Paint.apply(this,arguments);const f=document.getElementById('cr7DraftForm');if(f){
 const sv=f.querySelector('[data-cr7-save]');if(sv)sv.remove();const sb=f.querySelector('[data-cr7-submit]');if(sb)sb.textContent=t('e25DraftBtn');
 const p=f.querySelector('p.small');if(p)p.textContent=t('e25DraftNote')}return r};
/* a short order (Submit did not pass) is "รอแก้ไข" — it is still a Draft at stage 1 and holds nothing */
function e25Fix(o){return!!o&&cr7Stage(o)===1&&!!o.draft&&!!o.submit&&o.submit.result!=='pass'}

/* ---------------------------------------------------------------- 2 · create page: one click = order + Draft + check + lock (when you may make Drafts) */
function e25LockNow(o){return!!o&&!o.handoff&&!!CR7_DOCTYPE[cr7Kind(o)]&&cr7LiveStage1(o)&&!o.draft&&cr7CanDraft(o)}
function e25DraftLock(o){const meta=getOrderLines(o).map(l=>({sku:l.sku,lineType:l.lineType||'sale',tier:l.tier,note:l.note}));
 const d=cr7DraftSave(o,cr7DraftNew(o));if(!d.ok)return null;const s=cr7SubmitDomain(o);if(!s||!s.ok)return null;
 (o.lines||[]).forEach((l,i)=>{const m=meta[i];if(m&&m.sku===l.sku&&m.lineType===(l.lineType||'sale')){if(m.tier)l.tier=m.tier;if(m.note)l.note=m.note}});   // keep the price tier / line note through the Draft
 persist();return{result:s.result,doc:t('cr7D_'+o.draft.docType)}}
const e25Create=jeCreate;jeCreate=function(){const did=JE&&JE.draftId;const r=e25Create.apply(this,arguments);
 if(r&&r.ok&&did){db.jeDrafts=(db.jeDrafts||[]).filter(d=>d.id!==did);persist()}return r};
const e25Done=jeDone;jeDone=function(r){if(r&&r.ok&&r.order&&JE&&JE.mode!=='ns'&&e25LockNow(r.order)){const x=e25DraftLock(r.order);if(x)r.e25=x}
 const out=e25Done.apply(this,arguments);
 if(r&&r.ok&&r.e25){const id=r.order.id;toast(tp(r.e25.result==='pass'?'e25Locked':'e25Short',{id,doc:r.e25.doc}));if(r.e25.result!=='pass')setTimeout(()=>{try{cr7SubmitModal(id)}catch(e){}},300)}
 return out};

/* ---------------------------------------------------------------- 3 · drafts (private · not orders) */
function e25Me(){return typeof cr7Uid==='function'?cr7Uid():session&&session.role}
function e25Drafts(){const me=e25Me();return(db.jeDrafts||[]).filter(d=>d.by===me).sort((a,b)=>(b.upd||0)-(a.upd||0))}
function e25NewId(){const k=new Date(),ymd=String(k.getFullYear()%100).padStart(2,'0')+String(k.getMonth()+1).padStart(2,'0')+String(k.getDate()).padStart(2,'0'),pre='DR'+ymd+'-';let m=0;
 (db.jeDrafts||[]).forEach(d=>{if(String(d.id).startsWith(pre))m=Math.max(m,+String(d.id).slice(pre.length)||0)});return pre+String(m+1).padStart(3,'0')}
function e25SaveDraft(){if(!JE||!session||JE.mode==='po')return{ok:false,error:'denied'};const p=jeCust(),ch=jeChosen();
 if(!p&&!ch.length&&!(JE.mode==='ns'&&String(JE.ns.name||'').trim()))return{ok:false,error:'e25NeedSome'};
 db.jeDrafts=db.jeDrafts||[];const me=e25Me(),now=Date.now();let d=JE.draftId?db.jeDrafts.find(x=>x.id===JE.draftId&&x.by===me):null;
 if(!d){d={id:e25NewId(),by:me,role:session.role,at:now};db.jeDrafts.push(d)}
 let tot=0,q=0;ch.forEach(([sku,l])=>{q+=(+l.qty||0)+(+l.tester||0);if(p&&JE.mode!=='ns')tot+=(+l.qty||0)*jeLinePrice(sku,l,p)});
 Object.assign(d,{mode:JE.mode,pid:JE.pid,cust:p?p.name:(JE.mode==='ns'?String(JE.ns.name||'').trim():''),lines:ch.map(([sku,l])=>({sku,qty:+l.qty||0,tester:+l.tester||0})),
  total:Math.round(tot*100)/100,qty:q,upd:now,je:{mode:JE.mode,pid:JE.pid,lines:JSON.parse(JSON.stringify(Object.fromEntries(ch))),note:JE.note,due:JE.due,po:JE.po,
   proof:{type:JE.proof.type,ref:JE.proof.ref,files:JE.proof.files.map(f=>({name:f.name,size:f.size,type:f.type}))},ns:Object.assign({},JE.ns)}});
 persist();return{ok:true,draft:d}}
function e25OpenDraft(id){const d=e25Drafts().find(x=>x.id===id);if(!d)return toast(t('required'));if(!jeModes().includes(d.mode))return toast(t('e25Gone'));
 const s=d.je||{};jeFresh(d.mode);JE.pid=s.pid&&jeCustomers(d.mode).some(x=>x.id===s.pid)?s.pid:'';JE.lines=JSON.parse(JSON.stringify(s.lines||{}));JE.note=s.note||'';JE.due=s.due||'';JE.po=s.po||'';
 if(s.proof)JE.proof={type:s.proof.type||'po',ref:s.proof.ref||'',files:(s.proof.files||[]).map(f=>Object.assign({},f,{url:''}))};if(s.ns)Object.assign(JE.ns,s.ns);
 JE.draftId=d.id;JE.only=Object.keys(JE.lines).length>0;e25Tab='new';render();window.scrollTo(0,0)}
function e25DelAsk(id){const f=opsModal(tp('e25DelQ',{id}),`<p>${esc(t('e25DelNote'))}</p>`,t('e25Del'),'e25-del');if(!f)return;
 f.onsubmit=ev=>{ev.preventDefault();const me=e25Me();db.jeDrafts=(db.jeDrafts||[]).filter(x=>!(x.id===id&&x.by===me));if(JE&&JE.draftId===id)JE.draftId=null;persist();
  const m=$('#modal');if(m&&m.open)m.close();render();toast(tp('e25Deleted',{id}))}}

/* ---------------------------------------------------------------- 4 · the two tabs · the tracking list */
let e25Tab='new';const e25F={st:'all',d:'all',q:'',lim:50};
function jeSetTab(k){e25Tab=k==='track'?'track':'new'}
const E25_ST=['all','draft','fix','s1','s2','s3','s4','s5','s6','closed'];
function e25StLabel(k){return k==='draft'||k==='fix'?t('e25St_'+k):k==='closed'?t('e25St_closed'):String(t('st_'+k)).replace(/^\d+\s+/,'')}
function e25Items(){const ds=e25Drafts().map(d=>({kind:'draft',id:d.id,st:'draft',time:d.upd||d.at,cust:d.cust||'',sub:'',lines:d.lines.map(l=>({sku:l.sku,qty:l.qty||l.tester})),total:d.total||0,qty:d.qty||0,d}));
 const os=(typeof o2cMine==='function'?o2cMine():[]).map(o=>{const ls=getOrderLines(o);return{kind:'order',id:o.id,st:e25Fix(o)?'fix':cr7StageKey(o),time:o.time||0,cust:o.customer||'',sub:(partner(o.partner)||{}).name||'',
  lines:ls.map(l=>({sku:l.sku,qty:+l.qty||0})),total:typeof orderSum==='function'?orderSum(o):0,qty:ls.reduce((s,l)=>s+(+l.qty||0),0),o}});
 return ds.concat(os).sort((a,b)=>(b.time||0)-(a.time||0))}
function e25Match(x){const F=e25F;if(F.d!=='all'){const now=Date.now(),day=864e5;if(F.d==='today'){if(dateKey(x.time)!==dateKey(now))return false}else if(x.time<now-(+F.d)*day)return false}
 const q=F.q.trim().toLowerCase();if(!q)return true;return[x.id,x.cust,x.sub,...x.lines.map(l=>l.sku)].some(v=>String(v||'').toLowerCase().includes(q))}
function e25Tabs(){const nT=e25Drafts().length+(typeof o2cMine==='function'?o2cMine().length:0);
 return`<div class="orderTabs cr4-tabs e25-tabs" role="tablist" data-e25-tabs>${[['new','＋ '+t('e25TabNew'),''],['track',t('e25TabTrack'),` <b>${n(nT)}</b>`]].map(([k,l,c])=>`<button type="button" role="tab" data-e25-tab="${k}" class="${e25Tab===k?'selected':''}" aria-selected="${e25Tab===k}">${esc(l)}${c}</button>`).join('')}</div>`}
function e25Inner(){const all=e25Items().filter(e25Match),cnt={all:all.length};E25_ST.forEach(k=>{if(k!=='all')cnt[k]=0});all.forEach(x=>{cnt[x.st]=(cnt[x.st]||0)+1});
 const rows=e25F.st==='all'?all:all.filter(x=>x.st===e25F.st),shown=rows.slice(0,e25F.lim),v=rows.reduce((s,x)=>s+(+x.total||0),0),q=rows.reduce((s,x)=>s+(+x.qty||0),0);
 const what=x=>x.lines.slice(0,2).map(l=>`${esc(l.sku)} × ${n(l.qty)}`).join('<br>')+(x.lines.length>2?`<br><small>+${x.lines.length-2}</small>`:'');
 const next=o=>{const p=orderActionPlan(o);return p.action&&p.allowed?`<button type="button" class="primary" data-cr7-next="${esc(o.id)}" data-act="${p.action}">${t(p.label)}</button>`:p.label?`<span class="c5-wait">${t(p.label)}</span>`:''};
 const tr=x=>x.kind==='draft'?`<tr data-e25-draft="${esc(x.id)}"><td><b>${esc(x.id)}</b><br><span class="pill e25-dpill">${t('e25DraftPill')}</span></td><td>${esc(x.cust||'—')}<small>${esc(t('jeMode_'+x.d.mode))}</small></td><td>${what(x)}</td><td class="num">${x.d.mode==='ns'?'—':'฿'+money(x.total)}</td><td>${fmtDate(x.time)}</td><td><button type="button" class="primary" data-e25-open="${esc(x.id)}">${t('e25Open')}</button> <button type="button" class="quiet" data-e25-del="${esc(x.id)}">${t('e25Del')}</button></td></tr>`
  :(o=>`<tr data-o2c-mine-row="${esc(o.id)}"${x.st==='fix'?' data-e25-fix="1"':''}><td><button type="button" class="linkish" data-hm-order="${esc(o.id)}">${esc(o.id)}</button><br>${cr7StageChip(o)} ${x.st==='fix'?`<span class="pill warn" data-e25-fixpill title="${esc(t('e25FixTip'))}">⚑ ${t('e25St_fix')} · Quota</span> `:''}${cr7IsNs(o)?`<span class="pill" data-cr7-ns="${esc(o.nsType||'')}">🎁 ${esc(t('cr7Ns_'+o.nsType))}</span>${o.prBox?' <span class="pill warn" data-cr7-prbox>📦 PR Box</span>':''}`:''} ${cr7FlagChips(o)}</td><td>${esc(x.cust)}<small>${esc(x.sub)}</small></td><td>${what(x)}</td><td class="num">${cr7IsNs(o)?'—':'฿'+money(x.total)}</td><td>${fmtDate(x.time)}</td><td>${next(o)}</td></tr>`)(x.o);
 return`<div class="orderTabs cr4-tabs e25-st" role="tablist">${E25_ST.map(k=>`<button type="button" role="tab" data-e25-st="${k}"${k==='fix'?` title="${esc(t('e25FixTip'))}"`:''} class="${e25F.st===k?'selected':''}" aria-selected="${e25F.st===k}">${esc(e25StLabel(k))} <b>${n(cnt[k]||0)}</b></button>`).join('')}</div>
  <div class="e25-sum" data-e25-sum>${tp('e25Sum',{n:n(rows.length),v:money(Math.round(v*100)/100),q:n(q)})}</div>
  ${shown.length?opsTable([t('e25No'),t('customer'),t('o2cWhat'),t('e25Total'),t('e25When'),t('ordNext')],shown.map(tr)):`<div class="panelbody"><div class="empty">${t('e25None')}</div></div>`}
  ${rows.length>shown.length?`<div class="e25-more"><button type="button" class="quiet" data-e25-more="1">${t('e25More')} (${n(rows.length-shown.length)})</button></div>`:''}`}
function e25Track(){const dates=['all','today','7','14','30'];
 return`<section class="panel o2c-mine e25-track" data-o2c-mine><div class="panelhead"><h2>${t('e25TabTrack')}</h2>${workCanVisit('orders')?`<button type="button" class="quiet" data-o2c-mine-all="1">${t('o2cMineAll')}</button>`:''}</div>
  <div class="e25-tools"><div class="e25-dates" role="group">${dates.map(k=>`<button type="button" data-e25-d="${k}" class="${e25F.d===k?'on':''}" aria-pressed="${e25F.d===k}">${t('e25D_'+k)}</button>`).join('')}</div>
  <input type="search" class="e25-q" data-e25-q value="${esc(e25F.q)}" placeholder="${esc(t('e25Search'))}" aria-label="${esc(t('e25Search'))}"></div>
  <div id="e25Inner">${e25Inner()}</div></section>`}
const e25PageV=jePage;jePage=function(){const h=e25PageV.apply(this,arguments);if(!JE)return h;const m=h.match(/^(<div class="je"[^>]*>)(<div class="je-top">[\s\S]*?<\/div>)/);if(!m)return h;
 if(e25Tab==='track')return m[1]+m[2]+e25Tabs()+e25Track()+'</div>';
 return h.replace(m[0],m[0]+e25Tabs()+(JE.draftId?`<div class="e25-editing" data-e25-editing>✎ ${esc(tp('e25Editing',{id:JE.draftId}))}</div>`:''))};
o2cMinePanel=function(){return''};
const e25Nav=navigate;navigate=function(v,...rest){const was=view;const r=e25Nav(v,...rest);if(v==='orderEntry'&&was!=='orderEntry'&&r!==false){e25Tab='new';e25F.st='all';e25F.lim=50}return r};   // every way in opens the form   // the list lives in the tab "ติดตามคำสั่งซื้อที่สร้าง" now
/* the bottom bar: "บันทึกร่าง" + "ยืนยันออเดอร์" */
const e25Sum=jeSumBar;jeSumBar=function(){const h=e25Sum.apply(this,arguments);if(!JE)return h;const rep=JE.mode==='tt'&&session.role==='salesRep',p=jeCust();
 const lockTip=JE.mode!=='ns'&&!rep&&p&&typeof fuCan==='function'&&fuCan('draft.submit',p.id)?t('e25ConfirmTip'):'';
 return h.replace(/<button type="button" class="primary" data-je-create>[\s\S]*?<\/button>/,`<button type="button" class="e25-save" data-e25-save="1">${t('e25Save')}</button><button type="button" class="primary" data-je-create${lockTip?` title="${esc(lockTip)}"`:''}>${t(rep?'e25ConfirmRep':'e25Confirm')}</button>`)};
document.addEventListener('click',e=>{if(view!=='orderEntry'||!session)return;const b=e.target.closest&&e.target.closest('[data-e25-tab],[data-e25-st],[data-e25-d],[data-e25-more],[data-e25-save],[data-e25-open],[data-e25-del]');if(!b)return;e.preventDefault();const d=b.dataset;
 if(d.e25Tab){e25Tab=d.e25Tab==='track'?'track':'new';return render()}
 if(d.e25St){e25F.st=d.e25St;e25F.lim=50;return render()}
 if(d.e25D){e25F.d=d.e25D;e25F.lim=50;return render()}
 if(d.e25More){e25F.lim+=50;return render()}
 if(d.e25Open)return e25OpenDraft(d.e25Open);
 if(d.e25Del)return e25DelAsk(d.e25Del);
 if(d.e25Save){const r=e25SaveDraft();if(!r.ok)return toast(t(r.error));const id=r.draft.id;jeFresh(JE.mode);e25Tab='track';e25F.st='draft';e25F.lim=50;render();window.scrollTo(0,0);return toast(tp('e25Saved',{id}))}});
document.addEventListener('input',e=>{if(view!=='orderEntry')return;const el=e.target;if(!el.dataset||el.dataset.e25Q==null)return;e25F.q=el.value;e25F.lim=50;const box=document.getElementById('e25Inner');if(box)box.innerHTML=e25Inner()});
