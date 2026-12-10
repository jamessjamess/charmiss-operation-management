/* ops-r4ui.js — v1.11.0 · the screens of R4 (rules in ops-r4.js)
   · คิวตรวจ / อนุมัติ: tabs "รอตรวจออเดอร์ (A1)" · "รออนุมัติเอกสาร (A2)" first — multi-select batch approve · time left before the lock runs out · send back / reject
     (the old Account / consignment / non-sale tabs are these two now)
   · order drawer: who approves next + time left · ตีกลับ / ปฏิเสธ for the approver · demo "จำลองเลยเวลา" · stage 4 sub-step
   · Submit short: ① ขอยืม Quota · ② ลด QTY · รอของ (no Director Override) · Quota page: borrow requests + ยืมค้าง chip
   · create page: free-line type per SKU (Tester · ของแถม · ตัวอย่าง) · PO Ticket: Approve PO → Approved · เปิดออเดอร์จาก PO
   · Role Matrix: Approve 1 / Approve 2 per flow + proxy for Sales MT + lock days + loan limit · Home inbox counts A1 / A2 / loans · the word "จอง" (quota) is gone */
Object.assign(dict.th,{
 cr7Rq_a1:'รอตรวจออเดอร์ (A1)',cr7Rq_a2:'รออนุมัติเอกสาร (A2)',cr7RqCheck_a1:'ตรวจลูกค้า · ราคา · จำนวน · ที่อยู่ · ของแถม (MT: เทียบ PO · ฝากขาย: เพดาน WOS) → ตรวจแล้ว · สร้าง Draft (ระบบสร้าง Draft ใน OMS) · ตีกลับ = ล็อกค้าง นับเวลาต่อ · ปฏิเสธ = คืน Quota ทันที',
 cr7RqCheck_a2:'บัญชี (Case 1 ขาย + แถม): ราคา · ส่วนลด · ภาษี · PO Ref · ของแถมราคา 0 · เจ้าของงบ (Case 2 แถมอย่างเดียว): งบ · วัตถุประสงค์ · จำนวน → อนุมัติ · สร้างเอกสาร (ระบบเรียก TRCLOUD) · เลือกหลายรายการอนุมัติเป็นชุดได้',
 r4QFlow:'Flow',r4QCase:'Case',r4QLeft:'เหลือเวลา',r4QDraft:'Draft',r4QWho:'ผู้อนุมัติ',r4QNone:'ไม่มีออเดอร์รอขั้นนี้',r4ApproveSel:'อนุมัติที่เลือก',r4Done:'อนุมัติแล้ว {n} รายการ',r4Errs:' · ทำไม่ได้ {n}',
 r4AskBack:'เหตุผลที่ตีกลับ (เจ้าของออเดอร์แก้แล้ว Submit ใหม่ · Quota ยังล็อก)',r4AskReject:'เหตุผลที่ปฏิเสธ (ปิดออเดอร์ · คืน Quota ทันที)',r4BackDone:'ตีกลับแล้ว · Quota ยังล็อก',r4RejectDone:'ปฏิเสธแล้ว · คืน Quota {n} บรรทัด',
 r4NowA1:'Approve 1 · {w}',r4NowA2:'Approve 2 · {w}',r4NowDraft:'Draft',r4SimBtn:'⏱ จำลองเลยเวลา (Demo)',r4SimDone:'จำลองเลย 2 วันทำการแล้ว · คืน Quota',r4BackNote:'ตีกลับโดย {by}: {why}',r4Sub4:'สถานะย่อย',
 r4OptBorrow:'① ขอยืม Quota (รอบหน้า)',r4OptAdjust:'② ลด QTY แล้ว Submit ใหม่',r4OptWait:'รอของ (ไม่ล็อก · แจ้งเมื่อของเข้า)',r4OptNote:'ขาดแค่ Quota (ของพร้อมขายพอ) → ① ขอยืม · ของไม่พอ → ② ลด QTY หรือ รอของ · ไม่มี Director Override แล้ว',
 r4BrTitle:'คำขอยืม Quota (รอบหน้า)',r4BrNote:'ยืมจาก Quota รอบถัดไปของช่องทาง / Account เดิม · วงเงิน ≤ {p}% ของรอบหน้า · Sales Manager อนุมัติ (หัวหน้า Marcom สำหรับ KOL) · อนุมัติแล้วระบบเพิ่ม Quota ว่างแล้ว Submit ออเดอร์ให้ · ยอดยืมหักจากรอบหน้าอัตโนมัติ',
 r4BrPending:'ยืมค้าง (รออนุมัติ)',r4BrApproved:'ยืมแล้วรอบนี้',r4BrNext:'รอบหน้า',r4BrNone:'ยังไม่มีคำขอยืม Quota',r4BrOk:'อนุมัติยืม',r4BrNo:'ไม่อนุมัติ',r4BrAskNo:'เหตุผลที่ไม่อนุมัติ',r4Br_pending:'รออนุมัติ',r4Br_approved:'อนุมัติแล้ว',r4Br_rejected:'ไม่อนุมัติ',r4Br_replaced:'แทนที่แล้ว',
 r4FtLbl:'ประเภทบรรทัดแถม',jeTester:'แถม / Tester',
 r4PoOpen:'เปิดออเดอร์จาก PO',r4PoApproved:'Approved · กด เปิดออเดอร์จาก PO เพื่อสร้างออเดอร์',jpoT_opened:'เปิดออเดอร์แล้ว',cr7PoSt_opened:'เปิดออเดอร์แล้ว',jePoMake:'Approve PO + เปิดออเดอร์',jePoSplit:'เปิดออเดอร์จาก PO',
 r4RmTitle:'Approve 1 / Approve 2 ต่อ Flow (Concept Flow R4)',r4RmFlow:'Flow',r4RmSub:'Submit',r4RmA1:'Approve 1 (ระบบสร้าง Draft)',r4RmA2c1:'Approve 2 · Case 1 ขาย + แถม',r4RmA2c2:'Approve 2 · Case 2 แถมอย่างเดียว',r4RmDoc:'เอกสาร (Case 1 / 2)',
 r4RmProxy:'ผู้แทน Approve 1 MT = Admin MT (Sales MT ว่าง) · เปิด = ปุ่มเดียว Submit + ตรวจแทน · บันทึกว่า อนุมัติแทน',r4RmDays:'ล็อกหมดอายุ (วันทำการ)',r4RmPct:'วงเงินยืม Quota (% ของรอบหน้า)',r4RmSave:'บันทึก',r4RmSaved:'บันทึกค่า R4 แล้ว',r4RmSelf:'ผู้สร้าง / ผู้ทำขั้นก่อนอนุมัติขั้นถัดไปของตัวเองไม่ได้ (ยกเว้นผู้แทน MT · Root Admin ทดสอบ)',
 r4HmA1:'รอตรวจออเดอร์ (A1)',r4HmA2:'รออนุมัติเอกสาร (A2)',r4HmBr:'คำขอยืม Quota',r4MinLbl:'ราคาอ้างอิงของแถม (ราคาขายต่ำสุด)',r4MinCalc:'ระบบคำนวณ',r4MinSet:'ตั้งราคา',r4MinAsk:'ราคาอ้างอิงของแถมของ {sku} (เว้นว่าง = ใช้ค่าที่ระบบคำนวณ {c})',r4MinBad:'ราคาไม่ถูกต้อง',r4MinDone:'บันทึกราคาอ้างอิงของแถมแล้ว',
 e25Confirm:'ยืนยันออเดอร์',e25ConfirmRep:'ยืนยัน · Submit',e25ConfirmTip:'สร้างออเดอร์แล้ว Submit ทันที: ตรวจและล็อก Quota + ของ · ผ่าน → รอตรวจออเดอร์ (Approve 1) · ไม่พอ → ① ขอยืม Quota หรือ ② ลด QTY',
 e25Locked:'สร้างออเดอร์ {id} · Submit ผ่าน · ล็อก Quota แล้ว → รอตรวจออเดอร์',e25Short:'สร้างออเดอร์ {id} — Quota / ของพร้อมขายไม่พอ ยังไม่ล็อก · เลือก ① ขอยืม Quota หรือ ② ลด QTY',e25DraftBtn:'Submit · ตรวจ + ล็อก Quota',
 jeSub:'เลือกวิธีเปิดออเดอร์ → ลูกค้า → สินค้า · บันทึกร่างเก็บไว้ก่อนได้ · ยืนยันออเดอร์ = Submit: ตรวจ + ล็อก Quota ทันที → รอตรวจออเดอร์ → Approve 1 สร้าง Draft → Approve 2 สร้างเอกสาร',jeCreateRep:'สร้างแล้ว Submit',
 r4ProxyBtn:'ยืนยัน · Submit + ตรวจแทน Sales MT'});
Object.assign(dict.en,{
 cr7Rq_a1:'Order review (A1)',cr7Rq_a2:'Document approval (A2)',cr7RqCheck_a1:'Check customer · price · qty · address · free goods (MT: against the PO · consignment: WOS ceiling) → Reviewed · make Draft · send back = lock stays, time runs on · reject = quota back at once',
 cr7RqCheck_a2:'Account (Case 1 sale + free): price · discount · tax · PO ref · free lines at 0 · budget owner (Case 2 free only): budget · purpose · qty → Approve · make document (TRCLOUD) · select several to approve in one go',
 r4QFlow:'Flow',r4QCase:'Case',r4QLeft:'Time left',r4QDraft:'Draft',r4QWho:'Approver',r4QNone:'No order waits for this step',r4ApproveSel:'Approve selected',r4Done:'{n} approved',r4Errs:' · {n} not possible',
 r4AskBack:'Why send it back (the owner fixes and submits again · quota stays locked)',r4AskReject:'Why reject (closes the order · quota back at once)',r4BackDone:'Sent back · quota stays locked',r4RejectDone:'Rejected · {n} lines of quota released',
 r4NowA1:'Approve 1 · {w}',r4NowA2:'Approve 2 · {w}',r4NowDraft:'Draft',r4SimBtn:'⏱ Simulate time out (Demo)',r4SimDone:'2 business days simulated · quota released',r4BackNote:'Sent back by {by}: {why}',r4Sub4:'Sub-step',
 r4OptBorrow:'① Borrow quota (next round)',r4OptAdjust:'② Lower QTY and submit again',r4OptWait:'Wait for stock (no lock · told when stock arrives)',r4OptNote:'Short of quota only (stock is enough) → ① borrow · short of stock → ② lower QTY or wait · no Director Override any more',
 r4BrTitle:'Quota loans (next round)',r4BrNote:'Borrowed from the next round of the same channel / account · at most {p}% of next round · the Sales Manager approves (Marcom Lead for KOL) · approved = free quota added and the order submitted · taken off next round automatically',
 r4BrPending:'Loans pending',r4BrApproved:'Borrowed this round',r4BrNext:'Next round',r4BrNone:'No quota loan yet',r4BrOk:'Approve loan',r4BrNo:'Decline',r4BrAskNo:'Why decline',r4Br_pending:'Pending',r4Br_approved:'Approved',r4Br_rejected:'Declined',r4Br_replaced:'Replaced',
 r4FtLbl:'Free line type',jeTester:'Free / Tester',
 r4PoOpen:'Open order from PO',r4PoApproved:'Approved · use Open order from PO to make the order',jpoT_opened:'Order opened',cr7PoSt_opened:'Order opened',jePoMake:'Approve PO + open order',jePoSplit:'Open order from PO',
 r4RmTitle:'Approve 1 / Approve 2 per flow (Concept Flow R4)',r4RmFlow:'Flow',r4RmSub:'Submit',r4RmA1:'Approve 1 (system makes the Draft)',r4RmA2c1:'Approve 2 · Case 1 sale + free',r4RmA2c2:'Approve 2 · Case 2 free only',r4RmDoc:'Document (Case 1 / 2)',
 r4RmProxy:'Approve 1 MT by Admin MT (Sales MT vacant) · on = one button Submit + review · logged as approved for Sales MT',r4RmDays:'Lock expires after (business days)',r4RmPct:'Quota loan limit (% of next round)',r4RmSave:'Save',r4RmSaved:'R4 settings saved',r4RmSelf:'Whoever did the step before cannot approve the next one (except the MT proxy · Root Admin for tests)',
 r4HmA1:'Order review (A1)',r4HmA2:'Document approval (A2)',r4HmBr:'Quota loans',r4MinLbl:'Free-goods reference price (lowest sale price)',r4MinCalc:'Computed',r4MinSet:'Set price',r4MinAsk:'Free-goods reference price of {sku} (empty = the computed {c})',r4MinBad:'Invalid price',r4MinDone:'Reference price saved',
 e25ConfirmRep:'Confirm · Submit',e25ConfirmTip:'Makes the order and submits it: checks and locks quota + stock · pass → order review (Approve 1) · short → ① borrow quota or ② lower QTY',
 e25Locked:'Order {id} made · Submit passed · quota locked → order review',e25Short:'Order {id} made — not enough quota / stock, nothing locked · choose ① borrow quota or ② lower QTY',e25DraftBtn:'Submit · check + lock quota',
 jeSub:'Pick how to open the order → customer → items · save a draft for later · Confirm order = Submit: check + lock quota at once → order review → Approve 1 makes the Draft → Approve 2 makes the document',jeCreateRep:'Create and submit',
 r4ProxyBtn:'Confirm · Submit + review for Sales MT'});

/* ---------------------------------------------------------------- 1 · review queue: A1 / A2 tabs (batch · time left · send back / reject) */
function r4HasA1(){if(!session)return false;if(r4Root())return true;const r=session.role,g=r4Grp();return(r==='salesRep'&&g==='MT')||r==='salesAdmin'||r==='admin'}
function r4HasA2(){if(!session)return false;if(r4Root())return true;return['finance','manager','marcomLead','director'].includes(session.role)}
function r4InA1(o){return!!o&&liveOrder(o)&&canAccessOrder(o)&&cr7Kind(o)!=='online'&&cr7Kind(o)!=='marketplace'&&cr7Stage(o)===2&&!(o.r4&&o.r4.back)&&r4CanA1(o)}
function r4InA2(o){if(!o||!liveOrder(o)||!canAccessOrder(o)||cr7Jobs(o).some(j=>j.status==='stuck'))return false;if(typeof cr7OnlineIvReady==='function'&&cr7OnlineIvReady(o))return r4CanA2(o);return cr7Stage(o)===3&&!(o.r4&&o.r4.back)&&r4CanA2(o)}
const r4RqTabsB=cr7RqTabs;cr7RqTabs=function(){const T=r4RqTabsB().filter(k=>!['acct','consign','nonsale'].includes(k)),pre=[];if(r4HasA1())pre.push('a1');if(r4HasA2())pre.push('a2');return pre.concat(T.filter(k=>!pre.includes(k)))};
const r4RqInB=cr7RqIn;cr7RqIn=function(o,tab){if(tab==='a1')return r4InA1(o);if(tab==='a2')return r4InA2(o);return r4RqInB(o,tab)};
const r4RqApproveB=cr7RqApprove;cr7RqApprove=function(ids,tab){if(tab!=='a1'&&tab!=='a2')return r4RqApproveB(ids,tab);let count=0;const errors=[];
 (ids||[]).forEach(id=>{const o=db.orders.find(x=>x.id===id);if(!cr7RqIn(o,tab))return errors.push(id);const r=tab==='a1'?r4A1(o):r4A2(o);if(r.ok||r.error==='cr7Stuck')count++;else errors.push(id)});persist();return{ok:!errors.length,count,errors}};
function r4FlowLbl(o){return t('cr7K_'+cr7Kind(o))}
function r4QueueHTML(tab){const tabs=cr7RqTabs(),rows=cr7RqRows(tab),now=Date.now();
 const bar=`<div class="work-family-tabs cr7-rq-tabs" role="tablist">${tabs.map(k=>`<button type="button" role="tab" class="${k===tab?'active selected':''}" data-cr7-rq-tab="${k}">${t('cr7Rq_'+k)} <b>${cr7RqRows(k).length}</b></button>`).join('')}</div>`;
 const body=rows.length?opsTable(['',t('orderNo'),t('cr7Customer'),t('r4QFlow'),t('cr7RqAmount'),t('r4QLeft'),t('actions')],rows.map(o=>{const exp=r4Exp(o),left=exp?exp-now:null,ivOnly=tab==='a2'&&typeof cr7OnlineIvReady==='function'&&cr7OnlineIvReady(o);
  const sub=tab==='a1'?`<small>${t('r4Case'+r4Case(o))}</small>`:`<small>${ivOnly?'SO '+esc((orderDoc(o)||{}).so||'')+' → IV':esc((o.draft&&o.draft.no)||'')} · ${t('r4Case'+r4Case(o))}</small>`;
  return `<tr data-cr7-rq-row="${esc(o.id)}" data-r4-row="${esc(o.id)}"><td><input type="checkbox" data-r4-sel="${esc(o.id)}" aria-label="${esc(o.id)}"></td><td><button type="button" class="linkish" data-hm-order="${esc(o.id)}">${esc(o.id)}</button><br>${cr7StageChip(o)} ${cr7FlagChips(o)}</td><td>${esc(o.customer||'')}</td><td>${esc(r4FlowLbl(o))}<br>${sub}</td><td class="num">${n(r4Case(o)===2?getOrderLines(o).reduce((s,l)=>s+(+l.qty||0)*trMinPrice(l.sku),0):cr7Amount(o))}</td>
<td data-r4-left="${left==null?'':Math.round(left/36e5)}">${left==null?'—':`<span class="pill ${left<864e5?'warn':''}">${esc(r4LeftTxt(left))}</span>`}</td>
<td class="r4-qacts"><button type="button" class="primary" data-r4-q="${tab}|${esc(o.id)}">${t(tab==='a1'?'r4A1':ivOnly?'r4A2Iv':'r4A2')}</button>${ivOnly?'':` <button type="button" data-r4-back="${esc(o.id)}">${t('r4Back')}</button> <button type="button" data-r4-rej="${esc(o.id)}">${t('r4Reject')}</button>`}</td></tr>`})):`<div class="empty">${t('r4QNone')}</div>`;
 return `${bar}<section class="panel" data-cr7-rq="${tab}" data-r4-queue="${tab}"><div class="panelhead"><h2>${t('cr7Rq_'+tab)}</h2><button type="button" class="primary" id="r4ApproveSel" ${rows.length?'':'disabled'}>${t('r4ApproveSel')}</button></div><div class="panelbody"><p class="small">${t('cr7RqCheck_'+tab)}</p></div>${body}</section>`}
const r4RqPageB=cr7RqPage;cr7RqPage=function(){const tabs=cr7RqTabs();if(tabs.length&&!tabs.includes(cr7RqTab))cr7RqTab=tabs[0];if(cr7RqTab==='a1'||cr7RqTab==='a2')return r4QueueHTML(cr7RqTab);return r4RqPageB.apply(this,arguments)};
function r4Ask(msg){const v=window.prompt(msg,'');return v==null?null:String(v).trim()}
function r4AfterAct(id,msg){persist();render();if(typeof cr7Refresh==='function')cr7Refresh(id);if(msg)toast(msg)}
function r4DoBack(id){const o=db.orders.find(x=>x.id===id);if(!o)return;const why=r4Ask(t('r4AskBack'));if(why==null)return;const r=r4Back(o,why);r4AfterAct(id,r.ok?t('r4BackDone'):t(r.error))}
function r4DoReject(id){const o=db.orders.find(x=>x.id===id);if(!o)return;const why=r4Ask(t('r4AskReject'));if(why==null)return;const r=r4Reject(o,why);r4AfterAct(id,r.ok?tp('r4RejectDone',{n:r.released}):t(r.error))}
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-r4-q],[data-r4-back],[data-r4-rej],#r4ApproveSel,[data-r4-sim],[data-r4-br],[data-r4-po-open],[data-r4-min],[data-r4-set-save]');if(!el||!session)return;const d=el.dataset;
 if(d.r4Q){e.preventDefault();e.stopPropagation();const[tab,id]=d.r4Q.split('|');const r=cr7RqApprove([id],tab);return r4AfterAct(id,r.count?tp('r4Done',{n:r.count}):t('denied'))}
 if(d.r4Back){e.preventDefault();e.stopPropagation();return r4DoBack(d.r4Back)}
 if(d.r4Rej){e.preventDefault();e.stopPropagation();return r4DoReject(d.r4Rej)}
 if(el.id==='r4ApproveSel'){const tab=(el.closest('[data-r4-queue]')||{}).dataset?.r4Queue,ids=[...document.querySelectorAll('[data-r4-sel]:checked')].map(x=>x.dataset.r4Sel);if(!tab||!ids.length)return toast(t('cr7RqPick')!=='cr7RqPick'?t('cr7RqPick'):t('noResults'));const r=cr7RqApprove(ids,tab);persist();render();return toast(tp('r4Done',{n:r.count})+(r.errors.length?tp('r4Errs',{n:r.errors.length}):''))}
 if(d.r4Sim){e.preventDefault();e.stopPropagation();const o=db.orders.find(x=>x.id===d.r4Sim);const r=r4SimExpire(o);return r4AfterAct(d.r4Sim,r.ok?t('r4SimDone'):t(r.error))}
 if(d.r4Br){e.preventDefault();const[k,id]=d.r4Br.split('|');if(k==='ask'){const o=db.orders.find(x=>x.id===id),r=r4BorrowAsk(o);if(!r.ok){const er=document.querySelector('#cr7SubErr');const m=r.msg||t(r.error);if(er)er.textContent=m;return toast(m)}const m=document.getElementById('modal');if(m&&m.open)m.close();return r4AfterAct(id,t('r4BorrowSent'))}
  if(k==='ok'||k==='no'){let why='';if(k==='no'){why=r4Ask(t('r4BrAskNo'));if(why==null)return}const r=r4BorrowDecide(id,k==='ok',why);persist();render();return toast(r.ok?(k==='ok'?t('r4BorrowDone')+(r.stage?t('st_s'+r.stage):''):t('r4Br_rejected')):t(r.error))}}
 if(d.r4PoOpen){e.preventDefault();e.stopPropagation();const r=r4PoOpen(d.r4PoOpen);if(!r.ok)return toast(t(r.error||'required'));const m=document.getElementById('modal');if(m&&m.open)m.close();persist();render();toast(t('r4EvPo')+' · '+r.order.id);return typeof cr6OrderDrawer==='function'?cr6OrderDrawer(r.order.id):null}
 if(d.r4Min){const sku=d.r4Min,c=r4MinCalc(sku),v=window.prompt(tp('r4MinAsk',{sku,c:n(c)}),r4MinBase(sku)==null?'':String(r4MinBase(sku)));if(v==null)return;const r=r4SetMin(sku,String(v).trim()===''?null:String(v).trim());if(!r.ok)return toast(t(r.error));render();return toast(t('r4MinDone')+' · ฿'+n(r.price))}
 if(el.hasAttribute('data-r4-set-save')){const S=r4Set(),g=k=>document.querySelector(`[data-r4-set="${k}"]`);if(!(r4Root()||fuCan('approval.settings')))return toast(t('cr7NoAccess'));const days=+g('lockDays').value,pct=+g('borrowPct').value;
  if(!Number.isSafeInteger(days)||days<1||days>10||!(pct>=0&&pct<=100))return toast(t('cr7LimitBad'));const before={...S};Object.assign(S,{lockDays:days,borrowPct:pct,proxyMT:!!g('proxyMT').checked});opsAudit('r4SetAudit','R4',[],before,{...S});persist();render();return toast(t('r4RmSaved'))}},true);

/* ---------------------------------------------------------------- 2 · order drawer: next approver + time left · send back / reject · demo time-out · stage-4 sub-step */
const r4DrawerB=cr6OrderHTML;cr6OrderHTML=function(o,back){let h=r4DrawerB.apply(this,arguments);try{if(!o||!liveOrder(o))return h;const s=cr7Stage(o),exp=r4Exp(o),btn=[],info=[];
 if(s===2||s===3){const who=t('r4Who_'+(s===2?r4A1Who(o):r4A2Who(o)));info.push(`<b>${tp(s===2?'r4NowA1':'r4NowA2',{w:esc(who)})}</b>`);if(s===3&&o.draft&&o.draft.no)info.push(`${t('r4NowDraft')} <b>${esc(o.draft.no)}</b>`);info.push(t('r4Case'+r4Case(o)));
  if(exp)info.push(`<span class="pill ${exp-Date.now()<864e5?'warn':''}" data-r4-left>${esc(r4LeftTxt(exp-Date.now()))}</span>`);
  if(o.r4&&o.r4.back)info.push(`<span class="pill warn" data-r4-backnote>⚑ ${esc(tp('r4BackNote',{by:o.r4.back.by||'',why:o.r4.back.reason||''}))}</span>`);
  if(!(o.r4&&o.r4.back)&&(s===2?r4CanA1(o):r4CanA2(o)))btn.push(`<button type="button" data-r4-back="${esc(o.id)}">${t('r4Back')}</button>`,`<button type="button" data-r4-rej="${esc(o.id)}">${t('r4Reject')}</button>`);
  if(r4Root()||['director','admin'].includes(session&&session.role))btn.push(`<button type="button" class="ghost" data-r4-sim="${esc(o.id)}">${t('r4SimBtn')}</button>`)}
 if(s===4){const k=r4Sub4(o);if(k)info.push(`${t('r4Sub4')} <b data-r4-sub4="${k}">${t('r4Sub_'+k)}</b>`)}
 if(info.length){const line=`<p class="r4-now" data-r4-now>${info.join(' · ')}</p>`;const i=h.indexOf('</section>',h.indexOf('data-jn-now'));if(h.indexOf('data-jn-now')>=0&&i>0)h=h.slice(0,i)+line+h.slice(i);else h=line+h}
 if(btn.length){const m='<div class="cr6-acts">',i=h.indexOf(m);if(i>=0)h=h.slice(0,i+m.length)+btn.join('')+h.slice(i+m.length)}}catch(e){console.warn('r4 drawer',e)}return h};

/* ---------------------------------------------------------------- 3 · Submit short: ① borrow · ② lower QTY · wait · (no override, no "move quota") */
const r4SubModalB=cr7SubmitModal;cr7SubmitModal=function(id){const r=r4SubModalB.apply(this,arguments);try{const f=document.getElementById('cr7SubmitResult'),o=db.orders.find(x=>x.id===id);if(!f||!o||o.submit.result==='pass')return r;
 const rows=r4BorrowRows(o),quotaOnly=rows.some(x=>x.short>0)&&rows.every(x=>x.stockOk),stockShort=rows.some(x=>!x.stockOk);
 const box=f.querySelector('.cr7-opts');f.querySelectorAll('.cr7-ovr').forEach(x=>x.remove());
 if(box)box.outerHTML=`<p class="small muted" data-r4-optnote>${t('r4OptNote')}</p><div class="tools cr7-opts" data-r4-opts>${`<button type="button" class="primary" data-r4-br="ask|${esc(o.id)}" ${quotaOnly?'':'disabled'} title="${esc(quotaOnly?'':t('r4BorrowNoStock'))}">${t('r4OptBorrow')}</button>`}<button type="button" ${quotaOnly?'':'class="primary"'} data-cr7-opt="adjust">${t('r4OptAdjust')}</button>${stockShort?`<button type="button" data-cr7-opt="wait">${t('r4OptWait')}</button>`:''}</div>`}catch(e){console.warn('r4 short',e)}return r};

/* ---------------------------------------------------------------- 4 · Quota page: borrow requests (tab คำขอและการโยก) + ยืมค้าง chip */
function r4BorrowPanel(){const B=r4Borrows().filter(b=>visiblePartner(partner(b.partner))||r4Root()),cur=cr7HoldMonth(),pend=B.filter(b=>b.status==='pending'),appr=B.filter(b=>b.status==='approved'&&b.month===cur);
 const chips=`<div class="q8-chips" data-r4-brchips><span class="pill ${pend.length?'warn':''}" data-r4-brpend="${pend.length}">${t('r4BrPending')} <b>${n(pend.length)}</b></span> <span class="pill" data-r4-brqty="${appr.reduce((s,b)=>s+b.qty,0)}">${t('r4BrApproved')} <b>${n(appr.reduce((s,b)=>s+b.qty,0))}</b></span></div>`;
 const rows=B.filter(b=>b.status!=='replaced').sort((a,b)=>(a.status==='pending'?0:1)-(b.status==='pending'?0:1)||(b.at||0)-(a.at||0)).slice(0,30).map(b=>{const nq=r4NextQuota(b.partner,b.sku),p=partner(b.partner)||{};
  return`<tr data-r4-borrow="${esc(b.id)}" data-st="${b.status}"><td>${esc(b.id)}<br><small>${esc(b.orderId)}</small></td><td>${esc(p.name||b.partner)}<br><small>${esc(b.ch||'')}</small></td><td><b>${esc(b.sku)}</b></td><td class="num">${n(b.qty)}</td><td><small>${t('r4BrNext')} ${esc(b.next)}: ${n(nq.base)} → <b data-r4-next="${esc(b.sku)}">${n(nq.base-nq.loans)}</b></small></td><td><span class="pill ${b.status==='pending'?'warn':b.status==='approved'?'good':''}">${t('r4Br_'+b.status)}</span></td>
<td>${b.status==='pending'&&r4CanBorrowDecide(b)?`<button type="button" class="primary" data-r4-br="ok|${esc(b.id)}">${t('r4BrOk')}</button> <button type="button" data-r4-br="no|${esc(b.id)}">${t('r4BrNo')}</button>`:''}</td></tr>`}).join('');
 return`<section class="panel r4-borrow" data-r4-borrows><div class="panelhead"><h2>${t('r4BrTitle')}</h2>${chips}</div><div class="panelbody"><p class="small muted">${tp('r4BrNote',{p:r4Set().borrowPct})}</p></div>${rows?`<div class="tablewrap"><table><thead><tr><th>ID</th><th>${t('partner')}</th><th>SKU</th><th class="num">${t('cr7QQty')}</th><th>${t('r4BrNext')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`:`<div class="empty">${t('r4BrNone')}</div>`}</section>`}
if(typeof q8ReqPage==='function'){const r4ReqPageB=q8ReqPage;q8ReqPage=function(rows){return r4BorrowPanel()+r4ReqPageB.apply(this,arguments)}}

/* ---------------------------------------------------------------- 5 · create page: free-line type (Tester · ของแถม · ตัวอย่าง) on the same SKU · proxy label */
if(typeof jeItemRow==='function'){const r4RowB=jeItemRow;jeItemRow=function(m){let h=r4RowB.apply(this,arguments);if(!JE||JE.mode==='ns')return h;const l=JE.lines[m.sku]||{},ft=l.ft||'tester',k='</td><td><input class="je-note"',i=h.lastIndexOf(k);
 if(i>0)h=h.slice(0,i)+`<select class="r4-ft" data-r4-ft="${esc(m.sku)}" aria-label="${esc(t('r4FtLbl'))}">${['tester','gift','sample'].map(x=>`<option value="${x}" ${ft===x?'selected':''}>${t('r4LT_'+x)}</option>`).join('')}</select>`+h.slice(i);return h}}
document.addEventListener('change',e=>{const el=e.target.closest&&e.target.closest('[data-r4-ft]');if(!el||!JE)return;const sku=el.dataset.r4Ft;JE.lines[sku]=JE.lines[sku]||{qty:0,tester:0,tier:'',price:null,note:''};JE.lines[sku].ft=el.value;if(typeof trPrevRefresh==='function')trPrevRefresh()});
if(typeof trJeOrder==='function'){const r4JeOrdB=trJeOrder;trJeOrder=function(){const o=r4JeOrdB.apply(this,arguments);if(o&&JE&&JE.mode!=='ns'){const ft={};Object.entries(JE.lines||{}).forEach(([sku,l])=>{if(l&&l.tester>0&&l.ft&&l.ft!=='tester')ft[sku]=l.ft});if(Object.keys(ft).length)o.r4ft=ft;if(o.draft)o.draft.docType=r4DocType(o)}return o}}
if(typeof jeSumBar==='function'){const r4SumB=jeSumBar;jeSumBar=function(){let h=r4SumB.apply(this,arguments);try{const p=jeCust();if(p&&p.type==='MT'&&r4Set().proxyMT&&session&&session.role==='salesAdmin'&&r4Grp()==='MT')h=h.replace(`>${t('e25Confirm')}<`,`>${t('r4ProxyBtn')}<`)}catch(e){}return h}}

/* ---------------------------------------------------------------- 6 · PO Ticket: Approve PO → Approved (no order yet) → เปิดออเดอร์จาก PO → เปิดออเดอร์แล้ว */
let r4PoOnly=false;
const r4PoApproveB=cr7PoApprove;cr7PoApprove=function(id,v){if(!r4PoOnly)return r4PoApproveB.apply(this,arguments);const k=cr7PoTickets().find(x=>x.id===id),p=k&&partner(k.partner);if(!k)return{ok:false,error:'required'};if(!cr7PoCan()||!visiblePartner(p))return{ok:false,error:'denied'};
 if(k.status==='approved')return{ok:true,already:true,ticket:k};if(k.status!=='new')return{ok:false,error:'stockAlreadyProcessed'};v=v||{};const poRef=String(v.poRef!=null?v.poRef:k.poRef).trim(),due=String(v.due!=null?v.due:k.due).trim(),mode=v.mode||cr7MtModes(p)[0];
 if(!poRef||!/^\d{4}-\d\d-\d\d$/.test(due)||!cr7MtModes(p).includes(mode)||!k.lines.length||!k.files.some(f=>f.kind==='po'))return{ok:false,error:'cr7PoBad'};
 Object.assign(k,{status:'approved',poRef,due,mode,approvedBy:cr7Uid(),approvedAt:Date.now()});opsAudit('cr7PoEvent',k.id,[k.partner],{status:'new'},{status:'approved',mode});persist();return{ok:true,ticket:k}};
function r4PoOpen(id){const k=cr7PoTickets().find(x=>x.id===id);if(!k||k.status!=='approved')return{ok:false,error:'required'};const r=cr7PoSplit(id);if(r&&r.ok&&r.order){if(!k.orderId)k.orderId=r.order.id;orderEvent(r.order,'r4EvPo',k.id+' · '+k.poRef)}return r}
const r4PoStB=cr7PoStatus;cr7PoStatus=function(k){const s=r4PoStB(k);return s==='approved'&&k.orderId&&cr7PoOrders(k).length?'opened':s};
if(typeof jpoSt==='function'){const r4JpoStB=jpoSt;jpoSt=function(k){return cr7PoStatus(k)==='opened'?'opened':r4JpoStB(k)}}
if(typeof jpoApprove==='function'){jpoApprove=function(k,i){jpoSync(k);const f=k.files[i]||jpoPoFiles(k)[0];if(!f)return;const modes=cr7MtModes(partner(k.partner)),mode=k.modePick||modes[0];r4PoOnly=true;let r;try{r=cr7PoApprove(k.id,{poRef:f.poRef!=null?f.poRef:k.poRef,due:f.due!=null?f.due:k.due,mode})}finally{r4PoOnly=false}
 if(!r.ok)return toast(t(r.error||'cr7PoBad'));toast(t('r4PoApproved'));render();jpoOpen(k.id,true)}}
if(typeof jpoDialog==='function'){const r4JpoDlgB=jpoDialog;jpoDialog=function(id){let h=r4JpoDlgB.apply(this,arguments);try{const k=cr7PoTickets().find(x=>x.id===id);if(k&&k.status==='approved'&&cr7PoOpenQty(k)>0&&!cr7PoOrders(k).some(o=>liveOrder(o)&&!orderDoc(o))){const m='<div class="jpo-frow">',i=h.indexOf(m);if(i>=0)h=h.slice(0,i+m.length)+`<button type="button" class="primary" data-r4-po-open="${esc(k.id)}">${t('r4PoOpen')}</button>`+h.slice(i+m.length)}}catch(e){}return h}}
if(typeof cr7PoPage==='function'){const r4PoPageB=cr7PoPage;cr7PoPage=function(){let h=r4PoPageB.apply(this,arguments);try{cr7PoTickets().forEach(k=>{if(k.status==='approved'&&cr7PoOpenQty(k)>0&&!cr7PoOrders(k).some(o=>liveOrder(o)&&!orderDoc(o))){const m=`data-jpo-row="${k.id}"`,i=h.indexOf(m);if(i<0)return;const j=h.indexOf('</td><td class="jpo-time">',i);if(j<0)return;h=h.slice(0,j)+` <button type="button" class="primary r4-po-open" data-r4-po-open="${esc(k.id)}">${t('r4PoOpen')}</button>`+h.slice(j)}})}catch(e){}return h}}

/* ---------------------------------------------------------------- 7 · Role Matrix: Approve 1 / Approve 2 per flow + proxy + lock days + loan limit (Director Override gone) */
const R4_RM=[['1.1 MT ขายขาด','Admin MT','salesMT*','acct','mgr','IV / TS'],['1.2 MT ฝากขาย','Admin MT','salesMT*','acct','mgr','SO ฝากขาย / ST → TS'],['1.3 TT','Sales TT','adminTT','acct','mgr','IV / TS'],
 ['1.4 Online','ระบบ','auto','acct','mgrEcom','SO → IV / TS'],['1.5 ไม่คิดเงิน','Sales / ทีม KOL','admin','—','mgr · lead','TS'],['1.6 Other Channel','ผู้ดูแล Direct','adminDirect','acct','dir','IV / TS']];
function r4RoleMatrix(){const S=r4Set(),can=r4Root()||fuCan('approval.settings'),dis=can?'':'disabled',w=k=>k.split(' · ').map(x=>x==='—'?'—':x.endsWith('*')?t('r4Who_'+x.slice(0,-1))+' *':t('r4Who_'+x)).join(' · ');
 return`<section class="panel" data-r4-rm><div class="panelhead"><h2>${t('r4RmTitle')}</h2></div><div class="tablewrap"><table><thead><tr><th>${t('r4RmFlow')}</th><th>${t('r4RmSub')}</th><th>${t('r4RmA1')}</th><th>${t('r4RmA2c1')}</th><th>${t('r4RmA2c2')}</th><th>${t('r4RmDoc')}</th></tr></thead><tbody>${R4_RM.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${w(r[2])}${r[2]==='auto'?' ('+t('r4Who_adminEcom')+')':''}</td><td>${w(r[3])}</td><td>${w(r[4])}</td><td>${esc(r[5])}</td></tr>`).join('')}</tbody></table></div>
 <div class="panelbody"><p class="small muted">* ${t('r4RmSelf')}</p><label class="r4-chk"><input type="checkbox" data-r4-set="proxyMT" ${S.proxyMT?'checked':''} ${dis}> ${t('r4RmProxy')}</label>
 <label>${t('r4RmDays')}<input type="number" min="1" max="10" step="1" data-r4-set="lockDays" value="${S.lockDays}" ${dis}></label><label>${t('r4RmPct')}<input type="number" min="0" max="100" step="1" data-r4-set="borrowPct" value="${S.borrowPct}" ${dis}></label>
 ${can?`<div class="tools"><button type="button" class="primary" data-r4-set-save>${t('r4RmSave')}</button></div>`:''}</div></section>`}
if(typeof cr7LimitsSection==='function'){const r4LimB=cr7LimitsSection;cr7LimitsSection=function(){return String(r4LimB.apply(this,arguments)).replace(/<label>[^<]*<select data-cr7-limit="overrideBy"[\s\S]*?<\/select><\/label>/,'')+r4RoleMatrix()}}

/* ---------------------------------------------------------------- 8 · Home inbox: A1 · A2 · loans for my role */
if(typeof cr6Inbox==='function'){const r4InboxB=cr6Inbox;cr6Inbox=function(){const out=r4InboxB.apply(this,arguments);try{
 if(r4HasA1())db.orders.filter(r4InA1).forEach(o=>out.push({kind:'r4a1',id:o.id,page:'reviewQueue',sub:`${o.id} · ${o.customer||''}`}));
 if(r4HasA2())db.orders.filter(r4InA2).forEach(o=>out.push({kind:'r4a2',id:o.id,page:'reviewQueue',sub:`${o.id} · ${o.customer||''}`}));
 r4Borrows().filter(b=>b.status==='pending'&&r4CanBorrowDecide(b)).forEach(b=>out.push({kind:'r4br',id:b.id,page:'quotaBorrow',sub:`${b.sku} · ${n(b.qty)}`}))}catch(e){}return out}}
['th','en'].forEach(L=>{const w=dict[L];w.cr6In_r4a1=w.r4HmA1;w.cr6In_r4a2=w.r4HmA2;w.cr6In_r4br=w.r4HmBr;w.cr6K_r4a1=w.r4HmA1;w.cr6K_r4a2=w.r4HmA2;w.cr6K_r4br=w.r4HmBr});

/* ---------------------------------------------------------------- 9 · Master: the lowest sale price (ราคาอ้างอิงของแถม) — computed, Account may set it (history kept) */
function r4MinCell(sku){const v=trMinPrice(sku),own=r4MinBase(sku)!=null,can=session&&(['finance','admin'].includes(session.role)||r4Root());
 return`<div class="r4-min" data-r4-minrow="${esc(sku)}"><small>${t('r4MinLbl')}</small> <b data-r4-minv>฿${n(v)}</b> <small class="muted">${own?'('+t('r4MinSet')+' · '+t('r4MinCalc')+' ฿'+n(r4MinCalc(sku))+')':'('+t('r4MinCalc')+')'}</small>${can?` <button type="button" class="ghost" data-r4-min="${esc(sku)}">${t('r4MinSet')}</button>`:''}</div>`}
/* shown at the top of the SKU panel (จัดการ Stock) — the master form is Admin-only */
const r4DwOpenB=cr6DwOpen;cr6DwOpen=function(o){if(o&&String(o.key||'').startsWith('sqs:')&&typeof o.html==='string'){try{o=Object.assign({},o,{html:r4MinCell(String(o.key).slice(4))+o.html})}catch(e){}}return r4DwOpenB.call(this,o)};

/* ---------------------------------------------------------------- 10 · the word จอง (quota) → ล็อก — truck booking (จองรถ / จองรอบ) stays */
(function(){const skip=/จองรถ|จองรอบ|จองขนส่ง|Shippop|รถ/;Object.keys(dict.th).forEach(k=>{const v=dict.th[k];if(typeof v!=='string'||v.indexOf('จอง')<0||skip.test(v))return;
 dict.th[k]=v.replace(/Q-จอง/g,'Q-ล็อก').replace(/ยอดจอง/g,'ยอดล็อก').replace(/จอง \+ ล็อก|จองและล็อก|จอง และล็อก/g,'ล็อก').replace(/จอง/g,'ล็อก')})})();
function r4NoJong(root){if(!root||!root.querySelectorAll)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let x;while((x=w.nextNode())){const v=x.nodeValue;if(v&&v.indexOf('จอง')>=0&&!/จองรถ|จองรอบ|จองขนส่ง/.test(v))x.nodeValue=v.replace(/Q-จอง/g,'Q-ล็อก').replace(/จอง/g,'ล็อก')}}
const r4RenderB=render;render=function(){const r=r4RenderB.apply(this,arguments);try{if(['orders','allocation','sqStock','stockoverview','supStock','reviewQueue','orderEntry','home','commandCenter'].includes(view))r4NoJong(document.querySelector('main')||document.body)}catch(e){}return r};

/* ---------------------------------------------------------------- 11 · "รอ <ผู้ทำ>" (journey · lists) = the R4 approver of Stage 2 / 3 · sample stage mover walks Approve 1 → Approve 2 */
const R4_JN={salesMT:'salesAdmin',adminMT:'salesAdmin',adminTT:'salesAdmin',adminEcom:'salesAdmin',adminDirect:'salesAdmin',admin:'salesAdmin',auto:'system',acct:'finance',mgr:'approver',mgrEcom:'approver',lead:'approver',dir:'approver'};
if(typeof jnWho==='function'){const r4JnWhoB=jnWho;jnWho=function(o){const w=r4JnWhoB.apply(this,arguments);try{if(!w||!o)return w;const s=cr7Stage(o),k=cr7Kind(o);
 if((s===2||s===3)&&!(o.r4&&o.r4.back)&&k!=='online'&&k!=='marketplace'){const who=s===2?r4A1Who(o):r4A2Who(o),plan=orderActionPlan(o)||{};
  return Object.assign({},w,{roles:[R4_JN[who]||'approver'],label:t('r4Who_'+who),mine:!!(plan.action&&plan.allowed)||cr7Flags(o).some(f=>typeof cr7FlagMine==='function'&&cr7FlagMine(f,o))})}}catch(e){}return w}}
Object.assign(dict.th,{smvActA1:'ตรวจแล้ว · สร้าง Draft (A1)',smvActA2:'อนุมัติ · สร้างเอกสาร (A2)',r4SmpShort:'Quota ไม่พอ — ใช้ ① ขอยืม Quota หรือ ② ลด QTY ในแผงออเดอร์'});
Object.assign(dict.en,{smvActA1:'Reviewed · make Draft (A1)',smvActA2:'Approve · make document (A2)',r4SmpShort:'Not enough quota — use ① borrow quota or ② lower QTY in the order panel'});
if(typeof smvPlan==='function'){const r4SmvPlanB=smvPlan;smvPlan=function(o){const p=r4SmvPlanB.apply(this,arguments);if(!p)return p;const s=cr7Stage(o);
 if(s===2)return{from:2,to:3,act:'smvActA1'};if(s===3&&!orderDoc(o)&&!cr7Jobs(o).some(j=>j.status==='stuck'))return{from:3,to:4,act:'smvActA2'};return p}}
if(typeof smvStep==='function'){const r4SmvStepB=smvStep;smvStep=function(o){const s=cr7Stage(o),done=r=>r&&r.ok?{ok:true}:(r||{ok:false,error:'required'});
 if(s===1){if(!o.draft){const d=cr7DraftSave(o,cr7DraftNew(o));if(!d.ok)return d}const r=cr7SubmitDomain(o);if(!r.ok)return r;return r.result==='pass'?{ok:true}:{ok:false,error:'r4SmpShort'}}
 if((s===2||s===3)&&o.r4&&o.r4.back)delete o.r4.back;
 if(s===2)return done(r4A1(o,{sys:true}));
 if(s===3&&!orderDoc(o)&&!cr7Jobs(o).some(j=>j.status==='stuck'))return done(r4Issue(o,(o.draft&&o.draft.docType)||r4DocType(o)));
 return r4SmvStepB.apply(this,arguments)}}

/* ---------------------------------------------------------------- 12 · channel group DIRECT is shown as "Other" (R4 flow 1.6 Other Channel) — the stored code stays DIRECT */
if(typeof ofbTypeLabel==='function'){const r4OfbB=ofbTypeLabel;ofbTypeLabel=function(v){return v==='DIRECT'?'Other':r4OfbB.apply(this,arguments)}}
