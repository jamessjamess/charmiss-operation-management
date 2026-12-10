/* ops-r8p.js — v1.11.8 · CR "แผงออเดอร์: หัวสถานะรวม · Quota เป็นป้ายในบรรทัด · ปุ่มอันตรายแยกสี / ระยะ · หน้าเต็มกดอนุมัติได้ · ตัวอย่าง Stage 3".
   Loaded after ops-r7p.js. Page layout · text · button colour / place · confirm dialogs · Stage 3 seed — the Stage / lock / Quota cut / approve / cancel
   logic is not touched: every button still calls the action it called before (r4Back · r4Reject · cr7CxAsk · cr7DraftDelete · cr7RqApprove · the old A1 / A2 buttons).
   A  head (ออเดอร์ {id} · ถัดไป › · ⤢ เปิดเต็มหน้า · ×) + summary line · short stepper · one status card (stage · time · due · flags / whose turn / documents)
   B  Quota as a tag on each line (ยังไม่ล็อก · Q-ล็อก · Q-ใช้แล้ว · คืนแล้ว · ไม่ใช้ Quota) + tooltip ช่องทาง × SKU
   C  bottom bar: red buttons left · ตีกลับ ┊ main right · meaning line · confirm dialog with reason + Quota to give back
   D  the full page (#order/{id}) = the same panel at full width (its own bottom bar) · history folds at the end
   E  orders page: document no. / shipping / next step columns · ไป Shipping → (Shipping opens on that row + its Timeline) · bulk button by tab · Stage 3 seed 9 ready + 1 stuck */

/* ----------------- words */
Object.assign(dict.th,{
 r8pFull:'⤢ เปิดเต็มหน้า',r8pPanel:'⤡ เปิดในแผง',r8pBackList:'← กลับรายการออเดอร์',r8pNext:'ถัดไป ›',
 r8pInStage:'อยู่ขั้นนี้ {a}',r8pAge:'อายุออเดอร์ {a}',r8pMine:'● ถึงคิวคุณ',r8pWait:'○ รอ {w}',r8pClosedAt:'ปิดงานแล้ว {d}',r8pCancelled:'ปิดแล้ว · {r}',
 r8pStep1:'ร่างออเดอร์',r8pStepA1:'Approve 1',r8pStepA2:'Approve 2',r8pStepWh:'คลัง',r8pStepShip:'ขนส่ง',
 r8pCase1:'Case 1 ขาย + แถม',r8pCase1s:'Case 1 ขาย',r8pCase2:'Case 2 แถมอย่างเดียว',
 r8pDo1:'ตรวจรายการ แล้วกด "{b}"',r8pDo3:'ตรวจร่างเอกสาร แล้วกด "{b}"',r8pDo4:'บันทึกงานคลังที่ Shipping',r8pDo5:'ติดตามการจัดส่งที่ Shipping',
 r8pDocs:'เอกสาร',r8pDraftN:'Draft {t} · {n} รายการ',r8pPoFile:'มีไฟล์ PO',r8pOwner:'ผู้เปิดออเดอร์',
 r8pQ1:'ยังไม่ล็อก · ว่าง {n}',r8pQShort:'ไม่พอ · ว่าง {n}',r8pQL:'Q-ล็อก {n}',r8pQU:'Q-ใช้แล้ว {n}',r8pQBack:'คืนแล้ว {n}',r8pQNone:'ไม่ใช้ Quota',
 r8pQTip:'{ch} × {sku} · อนุมัติ {a} · ล็อก {l} · ใช้แล้ว {u} · ว่าง {f}',
 r8pDel:'ลบร่าง',r8pSave:'บันทึกร่าง',r8pSubmit:'Submit · ตรวจ + ล็อก Quota',r8pRej:'ปฏิเสธ',r8pBack:'ตีกลับ',r8pCx:'ขอยกเลิก',r8pA1:'ตรวจแล้ว · สร้าง Draft',r8pA1So:'ตรวจแล้ว · สร้าง SO',
 r8pA2:'อนุมัติ · สร้างเอกสาร',r8pResend:'สร้างเอกสารอีกครั้ง',r8pShip:'ไป Shipping →',r8pRet:'แจ้งคืนสินค้า',r8pPod:'ดู POD',r8pWaitWh:'รอคลัง',r8pWaitWho:'รอ {w}',
 r8pM_submit:'Submit · ตรวจ + ล็อก Quota = ระบบตรวจราคา · Quota · ของพร้อมขาย แล้วล็อก Quota และส่งให้ผู้ตรวจ',r8pM_save:'บันทึกร่าง = เก็บการแก้ไขไว้ · ยังไม่ล็อก Quota',
 r8pM_a1:'ตรวจแล้ว · สร้าง Draft = ระบบสร้าง Draft แล้วส่งต่อให้บัญชีอนุมัติ',r8pM_a1so:'ตรวจแล้ว · สร้าง SO = ระบบสร้าง Sales Order แล้วส่งให้คลังจัดส่ง',
 r8pM_a2:'อนุมัติ · สร้างเอกสาร = ระบบสร้างเอกสารจริงใน ERP แล้วส่งให้คลังจัดส่ง',r8pM_resend:'สร้างเอกสารอีกครั้ง = ส่งคำขอสร้างเอกสารไปที่ ERP อีกครั้ง',
 r8pM_other:'{b} = ทำขั้นนี้ของออเดอร์ให้เสร็จ',r8pM_back:'ตีกลับ = ส่งกลับให้ {w} แก้ไข แล้ว Submit ใหม่ · ออเดอร์ค้างใน Stage เดิมพร้อมป้าย ตีกลับ',
 r8pM_rej:'ปฏิเสธ = ไม่อนุมัติ และปิดออเดอร์นี้ · ย้อนกลับไม่ได้',r8pM_cx:'ขอยกเลิก = ขอยกเลิกออเดอร์ (เช่น ลูกค้ายกเลิก) · ส่งเข้าคิว ขอยกเลิก ให้ผู้มีสิทธิ์อนุมัติ',
 r8pM_del:'ลบร่าง = ลบร่างออเดอร์ที่ยังไม่ Submit',r8pM_ship:'ไป Shipping → = เปิดหน้า Shipping ที่แถวของออเดอร์นี้',r8pM_ret:'แจ้งคืนสินค้า = เปิดคำขอคืนสินค้าของออเดอร์นี้',
 r8pM_wait:'ออเดอร์นี้อยู่ในมือของผู้อื่น',
 r8pT_back:'ส่งกลับให้ {w} แก้ไข แล้ว Submit ใหม่',r8pT_rej:'ไม่อนุมัติ และปิดออเดอร์นี้',r8pT_cx:'ขอยกเลิกออเดอร์',r8pT_del:'ลบร่างออเดอร์ที่ยังไม่ Submit',
 r8pD_back:'ออเดอร์ค้างใน Stage เดิมพร้อมป้าย ตีกลับ',r8pD_rej:'ย้อนกลับไม่ได้',r8pD_cx:'ส่งเข้าคิว ขอยกเลิก ให้ผู้มีสิทธิ์อนุมัติ',r8pD_del:'ลบแล้วกู้คืนไม่ได้',
 r8pE_back:'Quota / ของ: ยังล็อกไว้',r8pE_rej:'Quota / ของ: คืนทันที',r8pE_cx:'Quota / ของ: ระหว่างรอยังล็อก · อนุมัติแล้วคืน (มีเอกสารแล้วต้องยกเลิกเอกสาร / CN ก่อน)',r8pE_del:'Quota / ของ: ไม่มีผล (ยังไม่ล็อก)',
 r8pWillFree:'จะคืน Quota: {l}',r8pReason:'เหตุผล',r8pReasonPick:'— เลือกเหตุผล —',r8pReasonMore:'รายละเอียดเพิ่ม',r8pReasonNeed:'เลือกเหตุผลก่อนยืนยัน',r8pOtherNeed:'พิมพ์รายละเอียดเมื่อเลือก อื่น ๆ',
 r8pOk_back:'ยืนยันตีกลับ',r8pOk_rej:'ยืนยันปฏิเสธ',r8pOk_cx:'ส่งคำขอยกเลิก',r8pOk_del:'ลบร่าง',r8pCancel:'ยกเลิก',r8pCxSent:'ส่งคำขอยกเลิกแล้ว',
 r8pRB_po:'จำนวนไม่ตรง PO',r8pRB_price:'ราคาไม่ตรง',r8pRB_cust:'ข้อมูลลูกค้าไม่ครบ',r8pRB_gift:'ของแถมไม่ถูกต้อง',r8pRB_other:'อื่น ๆ',
 r8pRR_cust:'ลูกค้ายกเลิก',r8pRR_dup:'ออเดอร์ซ้ำ',r8pRR_cond:'ไม่ผ่านเงื่อนไข',r8pRR_other:'อื่น ๆ',
 r8pHist:'ประวัติ',r8pHistN:'{n} เหตุการณ์',
 r8pBulk1:'Submit ที่เลือก',r8pBulk2:'ตรวจแล้วที่เลือก',r8pBulk3:'อนุมัติที่เลือก',r8pBulkNone:'เลือกออเดอร์ที่ผ่านเช็กก่อน',r8pBulkDone:'ทำแล้ว {n} รายการ',r8pBulkNo:'เลือกไม่ได้: เช็กยังไม่ผ่าน หรือไม่ใช่คิวของคุณ',
 r8pNoShip:'ยังไม่จัดส่ง',r8pWaitDoc:'รอ {t}',r8pStuckTip:'เอกสารติด: {e}',
 r7pQuota:'Quota',cr7QPair:'ช่องทาง × SKU'});
Object.assign(dict.en,{
 r8pFull:'⤢ Full page',r8pPanel:'⤡ Open in panel',r8pBackList:'← Back to orders',r8pNext:'Next ›',
 r8pInStage:'In this stage {a}',r8pAge:'Order age {a}',r8pMine:'● Your turn',r8pWait:'○ Waiting for {w}',r8pClosedAt:'Closed {d}',r8pCancelled:'Closed · {r}',
 r8pStep1:'Draft order',r8pStepA1:'Approve 1',r8pStepA2:'Approve 2',r8pStepWh:'Warehouse',r8pStepShip:'Delivery',
 r8pCase1:'Case 1 sale + free',r8pCase1s:'Case 1 sale',r8pCase2:'Case 2 free only',
 r8pDo1:'check the lines, then press "{b}"',r8pDo3:'check the draft document, then press "{b}"',r8pDo4:'record the warehouse work on Shipping',r8pDo5:'follow the delivery on Shipping',
 r8pDocs:'Documents',r8pDraftN:'Draft {t} · {n} lines',r8pPoFile:'PO file attached',r8pOwner:'the order owner',
 r8pQ1:'Not locked · free {n}',r8pQShort:'Short · free {n}',r8pQL:'Q-locked {n}',r8pQU:'Q-used {n}',r8pQBack:'Returned {n}',r8pQNone:'No Quota',
 r8pQTip:'{ch} × {sku} · approved {a} · locked {l} · used {u} · free {f}',
 r8pDel:'Delete draft',r8pSave:'Save draft',r8pSubmit:'Submit · check + lock Quota',r8pRej:'Reject',r8pBack:'Send back',r8pCx:'Ask to cancel',r8pA1:'Checked · create Draft',r8pA1So:'Checked · create SO',
 r8pA2:'Approve · create document',r8pResend:'Create document again',r8pShip:'Go to Shipping →',r8pRet:'Report a return',r8pPod:'View POD',r8pWaitWh:'Waiting for warehouse',r8pWaitWho:'Waiting for {w}',
 r8pM_submit:'Submit · check + lock Quota = the system checks price · Quota · sellable stock, locks the Quota and sends the order for review',r8pM_save:'Save draft = keeps your changes · no Quota locked yet',
 r8pM_a1:'Checked · create Draft = the system creates the Draft and passes it to Accounting',r8pM_a1so:'Checked · create SO = the system creates the Sales Order and sends it to the warehouse',
 r8pM_a2:'Approve · create document = the system creates the real document in the ERP and sends it to the warehouse',r8pM_resend:'Create document again = sends the document request to the ERP again',
 r8pM_other:'{b} = finishes this step of the order',r8pM_back:'Send back = returns the order to {w} to fix and Submit again · it stays in this stage with a Sent back tag',
 r8pM_rej:'Reject = not approved, and this order is closed · cannot be undone',r8pM_cx:'Ask to cancel = asks to cancel the order (e.g. the customer cancelled) · goes to the cancel queue for approval',
 r8pM_del:'Delete draft = deletes an order not yet submitted',r8pM_ship:'Go to Shipping → = opens Shipping on this order’s row',r8pM_ret:'Report a return = opens a return request for this order',
 r8pM_wait:'This order is with someone else',
 r8pT_back:'Send back to {w} to fix and Submit again',r8pT_rej:'Not approved — close this order',r8pT_cx:'Ask to cancel the order',r8pT_del:'Delete an order not yet submitted',
 r8pD_back:'The order stays in this stage with a Sent back tag',r8pD_rej:'Cannot be undone',r8pD_cx:'Goes to the cancel queue for approval',r8pD_del:'Cannot be restored',
 r8pE_back:'Quota / stock: stays locked',r8pE_rej:'Quota / stock: given back now',r8pE_cx:'Quota / stock: locked while waiting · given back when approved (a made document needs its cancel / CN first)',r8pE_del:'Quota / stock: no effect (not locked)',
 r8pWillFree:'Quota to give back: {l}',r8pReason:'Reason',r8pReasonPick:'— pick a reason —',r8pReasonMore:'More detail',r8pReasonNeed:'Pick a reason first',r8pOtherNeed:'Type the detail for Other',
 r8pOk_back:'Confirm send back',r8pOk_rej:'Confirm reject',r8pOk_cx:'Send cancel request',r8pOk_del:'Delete draft',r8pCancel:'Cancel',r8pCxSent:'Cancel request sent',
 r8pRB_po:'Quantity differs from the PO',r8pRB_price:'Price differs',r8pRB_cust:'Customer details missing',r8pRB_gift:'Free items wrong',r8pRB_other:'Other',
 r8pRR_cust:'Customer cancelled',r8pRR_dup:'Duplicate order',r8pRR_cond:'Does not meet the terms',r8pRR_other:'Other',
 r8pHist:'History',r8pHistN:'{n} events',
 r8pBulk1:'Submit selected',r8pBulk2:'Mark selected as checked',r8pBulk3:'Approve selected',r8pBulkNone:'Select orders that pass the checks first',r8pBulkDone:'Done {n}',r8pBulkNo:'Cannot select: checks not passed or not your turn',
 r8pNoShip:'Not shipped',r8pWaitDoc:'Waiting for {t}',r8pStuckTip:'Document stuck: {e}',
 r7pQuota:'Quota',cr7QPair:'Channel × SKU'});
try{if(typeof r7pNeutralDict==='function')r7pNeutralDict()}catch(e){}

const R8P={ship:null,shipDone:null};
const r8pE=id=>document.getElementById(id);
function r8pTypeName(o){const ty=r7pDocType(o);return ty==='SO'||ty==='ST'?'Sales Order':'Invoice'}
function r8pCaseTxt(o){return r4Case(o)===2?t('r8pCase2'):getOrderLines(o).some(l=>!r4Sale(l)&&+l.qty>0)?t('r8pCase1'):t('r8pCase1s')}
function r8pCanShip(){return typeof workCanVisit!=='function'||workCanVisit('workQueue')}
function r8pOwnerName(o){return o.salesOwner?t('r8pOwner')+' ('+o.salesOwner+')':t('r8pOwner')}
function r8pDay(x){try{return x?fmtDate(x):''}catch(e){return''}}

/* ----------------- A · head (sticky) */
r7pHead=function(o){const p=partner(o.partner)||{},sl=r7pSlot(o),id=esc(o.id),full=!!R7P.full,nx=r7pNextId(o.id);let tot=0;try{tot=orderTotals(o).total||0}catch(e){}
 const cust=o.customer||p.name||'',ph=o.phone||p.phone||'',key=cr7StageKey(o);
 return`<span class="r8p-h" data-r7p-head data-r8p-head><span class="r8p-h1">${full?`<button type="button" class="quiet r8p-hb" data-r8p-list>${esc(t('r8pBackList'))}</button>`:''}<span class="r7p-hid">${esc(t('cr6Orders'))} <span class="cr6-oid-t">${id}</span></span>`+
  `<span class="r8p-hr">${nx?`<button type="button" class="quiet r8p-hb" data-r7p-next="${id}">${esc(t('r8pNext'))}</button>`:''}<button type="button" class="quiet r8p-hb" data-cr6-full="${id}" data-r8p-full>${esc(full?t('r8pPanel'):t('r8pFull'))}</button></span></span>`+
  `<span class="r8p-h2"><button type="button" class="text-link cr6-cust r7p-cust" data-cr6-cust="${esc(cust+'|'+ph)}" data-r8p-cust>${esc(cust)}</button>${ph?`<span class="muted" data-r8p-phone>· ${esc(ph)}</span>`:''}<b class="r7p-tot">฿${r7pM(tot)}</b><span class="pill r7p-flow" data-r7p-flow="${sl}">${esc(t('r7pF_'+sl))}</span><span class="pill r7p-stb" data-r7p-stage="${esc(String(cr7Stage(o)))}">${esc(t('st_'+key))}</span></span></span>`};

/* ----------------- A · the status card: stage · time · due · flags / whose turn / documents */
function r8pDocs(o){const nm=r8pTypeName(o),no=r7pDocNo(o),dn=r7pDraftNo(o),d=orderDoc(o)||{},iv=d.invoice||d.ivNo||'',tr=(o.shippop&&o.shippop.no)||o.tracking||'';
 let k=null;try{k=typeof r6iTicket==='function'?r6iTicket(o):null}catch(e){}const po=o.externalId||(k&&k.poRef)||'',file=!!(k&&(k.file||k.fileName||(k.files&&k.files.length)||k.attach));
 const nL=((o.draft&&o.draft.lines)||getOrderLines(o)).filter(l=>+l.qty>0).length,rets=(db.returns||[]).filter(r=>r.orderId===o.id),cn=rets.map(r=>r.creditNo||r.cn).filter(Boolean).join(', ');
 const chip=(key,lbl,val,attr,tip)=>val?`<button type="button" class="r8p-chip on" data-r8p-doc="${key}" ${attr||''}${tip?` title="${esc(tip)}"`:''}>${esc(lbl)} ${esc(val)}</button>`:`<span class="r8p-chip" data-r8p-doc="${key}">${esc(lbl)} —</span>`;
 const it=[chip('po','PO',po?po+(file?' 📎':''):'','data-r7p-go="poTicket"',file?t('r8pPoFile'):''),
  dn?`<button type="button" class="r8p-chip on" data-r8p-doc="draft" data-r7p-mode="doc" title="${esc(dn)}">${esc(tp('r8pDraftN',{t:nm,n:n(nL)}))}</button>`:`<span class="r8p-chip" data-r8p-doc="draft">Draft —</span>`,
  chip('doc',nm,no,'data-r7p-mode="doc"')];
 if(nm==='Sales Order'&&iv&&iv!==no)it.push(chip('iv','Invoice',iv,'data-r7p-mode="doc"'));
 it.push(chip('trk','Tracking',tr,'data-r7p-go="workQueue"'));if(cn||rets.length)it.push(chip('cn','CN',cn,'data-r7p-go="opsReturns"'));
 return`<div class="r8p-l3" data-r8p-l3><b>${esc(t('r8pDocs'))}</b>${it.join('<i class="r8p-ar" aria-hidden="true">→</i>')}</div>`}
function r8pCard(o,now){const s=cr7Stage(o),key=cr7StageKey(o),q=sel=>now?now.querySelector(sel):null,B=now?[...now.querySelectorAll('.jn-now-h b')]:[];
 const l1=[`<span class="pill cr7-stage cr7-s${esc(String(s))}" data-r8p-st>${esc(t('st_'+key))}</span>`];
 const ins=(q('[data-jn-instage]')||{}).textContent||'',age=B.length>1?B[B.length-1].textContent:'';
 if(ins&&s!==6&&s!=='closed')l1.push(`<span data-r8p-time>${esc(tp('r8pInStage',{a:ins.trim()}))}</span>`);if(age)l1.push(`<span class="muted" data-r8p-age>${esc(tp('r8pAge',{a:age.trim()}))}</span>`);
 const du=q('[data-jn-due]');if(du&&s!==6&&s!=='closed'){let over=false;try{const dd=cr7Due(o);over=!!dd&&opsDays(dd)<0}catch(e){}l1.push(`<span class="r8p-due${over?' r8p-over':''}" data-r8p-due="${over?'over':'ok'}">${esc(du.textContent.trim())}</span>`)}
 const sub=typeof r7pShipSub==='function'?r7pShipSub(o):'';if(sub&&(s===4||s===5))l1.push(`<span class="pill" data-r8p-sub="${sub}">${esc(t('r7pSs_'+sub))}</span>`);
 let fl=[];try{fl=cr7Flags(o)||[]}catch(e){}const fd=q('.cr7-flags');if(fl.length&&fd){fd.classList.remove('jn-noflag');l1.push(`<span class="r8p-flags" data-r8p-flags>${fd.innerHTML}</span>`)}
 let l2='';
 if(s===6){const d=o.deliveredAt||(o.pod&&o.pod.at)||o.closedAt||'';l2=`<span class="r8p-done" data-r8p-closed>✓ ${esc(tp('r8pClosedAt',{d:r8pDay(d)}))}</span>`}
 else if(s==='closed')l2=`<span class="muted" data-r8p-closed>${esc(tp('r8pCancelled',{r:o.cancelReason||t('st_closed')}))}</span>`;
 else{const step={1:'r8pStep1',2:'r8pStepA1',3:'r8pStepA2',4:'r8pStepWh',5:'r8pStepShip'}[s],stp=step?t(step):'',cs=r8pCaseTxt(o),mine=!!q('[data-jn-who="me"]');
  if(mine){const one=s===2&&typeof r4bOneStep==='function'&&r4bOneStep(o),todo=s===1?tp('r8pDo1',{b:t('r8pSubmit')}):s===2?tp('r8pDo1',{b:one?t('r8pA1So'):t('r8pA1')}):s===3?tp('r8pDo3',{b:r7pStuck(o)?t('r8pResend'):t('r8pA2')}):s===4?t('r8pDo4'):t('r8pDo5');
   const role=session&&session.role?t('role_'+session.role):'';l2=`<span class="r8p-me" data-r8p-me>${esc(t('r8pMine'))}</span><span>— ${esc([stp,role&&role!=='role_'+session.role?role:'',cs].filter(Boolean).join(' · '))}</span><span class="r8p-to" data-r8p-todo>→ ${esc(todo)}</span>`}
  else{const w=r7pWho(o)||'—';l2=`<span class="r8p-wt" data-r8p-wt>${esc(tp('r8pWait',{w}))}</span>${stp?`<span class="muted">(${esc(stp)})</span>`:''}<span class="muted">· ${esc(cs)}</span>`}}
 return`<section class="r8p-card" data-r8p-card><div class="r8p-l1" data-r8p-l1>${l1.join('')}</div><div class="r8p-l2" data-r8p-l2>${l2}</div>${r8pDocs(o)}</section>`}
function r8pEvTxt(e){const k=e.key?t(e.key):'';const s=(e.text||(k&&k!==e.key?k:e.key||e.type||''))+(e.detail?' · '+e.detail:'');return s.replace(/\bpass\b/g,L('ผ่าน','passed')).replace(/\bpartial\b/g,L('ไม่ครบ','partial')).replace(/\bfail\b/g,L('ไม่ผ่าน','failed'))}
function r8pHist(o){const E=(o.events||[]).filter(e=>e&&e.time).slice().sort((a,b)=>(b.time||0)-(a.time||0));if(!E.length)return'';
 return`<details class="r8p-hist" data-r8p-hist><summary><b>${esc(t('r8pHist'))}</b> <span class="muted" data-r8p-hlast>${esc(fmtDateTime(E[0].time))} · ${esc(r8pEvTxt(E[0]))}</span> <small class="muted">${esc(tp('r8pHistN',{n:n(E.length)}))}</small></summary><ol>${E.slice(0,40).map(e=>`<li><time>${esc(fmtDateTime(e.time))}</time> ${esc(r8pEvTxt(e))}</li>`).join('')}</ol></details>`}
/* the body: short stepper · status card · (sample mover) · (info + table + totals) or document · what older layers add · history */
r7pCompose=function(o,h){const tpl=document.createElement('template');tpl.innerHTML=h;const R=tpl.content,tl=R.querySelector('ol[data-cr7-tl]'),now=R.querySelector('section[data-jn-now]');
 const sn=r7pStageN(o),mode=R7P.mode[o.id]||(sn>=3?'doc':'order'),edit=mode==='order'&&r7pCanEdit(o);
 if(tl){tl.querySelectorAll('.jn-meta').forEach(x=>x.remove());tl.querySelectorAll('.jn-d:not(.now)').forEach(x=>x.remove())}   // under each dot: the time it came in · อยู่มา x on the current one
 const smv=now&&now.querySelector('.smv-box'),parts=[tl?tl.outerHTML:'',r8pCard(o,now),smv?smv.outerHTML:''];
 if(now){const acts=now.querySelector('.cr6-acts');now.innerHTML=acts?acts.outerHTML:'';now.setAttribute('hidden','');parts.push(now.outerHTML)}   // its buttons feed the bottom bar
 if(mode==='order'){parts.push(r7pInfo(o),r7pOrderTable(o,{edit}),r7pTotals(o));if(sn>=3)parts.push(`<p class="r7p-switch"><button type="button" class="text-link" data-r7p-mode="doc">${esc(t('r7pViewDoc'))}</button></p>`)}else parts.push(r7pDocView(o));
 [...R.children].forEach(el=>{if(el===tl||el===now)return;if(el.matches('.cr6-ohead,section.jd,[data-cr7-quota],dl.cr7-docset,.tablewrap,h3,.cr6-acts'))return;parts.push(el.outerHTML)});
 parts.push(r8pHist(o));
 return`<div class="r7p r8p" data-r7p="${esc(o.id)}" data-r7p-st="${esc(String(cr7Stage(o)))}" data-r7p-mode="${mode}">${parts.join('')}</div>`};

/* ----------------- B · Quota as a tag on each line */
function r8pQTag(o,r,st){if(r7pIsOther(o))return`<span class="r8p-qt r8p-qt-none" data-r8p-qt="none" data-r7p-noq>${esc(t('r8pQNone'))}</span>`;
 let ch='',q=null;try{ch=typeof qpCh==='function'?qpCh(o.partner):'';q=ch&&typeof qpState==='function'?qpState(ch,r.sku):null}catch(e){}
 const tip=q?tp('r8pQTip',{ch,sku:r.sku,a:n(q.approved||0),l:n(q.locked||0),u:n(q.used||0),f:n(q.free||0)}):'';let k,x;
 if(cr7Stage(o)==='closed'){k='back';x=tp('r8pQBack',{n:n(r7pHeld(o,r.sku,['released'])||r.tot||0)})}
 else if(st===1){k=r.short?'short':'free';x=tp(r.short?'r8pQShort':'r8pQ1',{n:r.free==null?'—':n(r.free)})}
 else if(st===2||st===3){k='locked';x=tp('r8pQL',{n:n(r.locked)})}else{k='used';x=tp('r8pQU',{n:n(r.used)})}
 return`<span class="r8p-qt r8p-qt-${k}" data-r8p-qt="${k}" tabindex="0" title="${esc(tip)}">${esc(x)}</span>`}
{const B=r7pDocView;r7pDocView=function(o){const h=B.apply(this,arguments);try{const M=jdModel(o),L=(M&&M.lines)||[],tpl=document.createElement('template');tpl.innerHTML=h;const st=cr7Stage(o),R=r7pCalc(o,r7pRowsOf(o),st);
  tpl.content.querySelectorAll('tr[data-r7p-dl]').forEach((tr,i)=>{const l=L[i],r=l&&R.find(x=>x.sku===l.sku),c=tr.querySelector('.r7p-ditem');if(r&&c&&!c.querySelector('[data-r8p-qt]'))c.insertAdjacentHTML('beforeend',' '+r8pQTag(o,r,st))});
  const w=document.createElement('div');w.appendChild(tpl.content.cloneNode(true));return w.innerHTML}catch(e){console.warn('r8p doc tags',e);return h}}}

/* ----------------- C · the bottom bar */
r7pFoot=function(o){const w=r8pE('cr6Drawer'),panel=w&&w.querySelector('.cr6-dw-panel'),body=w&&w.querySelector('.cr6-dw-body');if(!panel||!body)return;
 panel.querySelectorAll(':scope > .od28-foot').forEach(x=>x.remove());body.querySelectorAll('[data-od28-hint]').forEach(x=>x.remove());
 const acts=body.querySelector('[data-jn-now] .cr6-acts'),old=acts?[...acts.querySelectorAll('button')]:[];if(acts)acts.remove();
 const by=sel=>old.find(b=>b.matches(sel)),st=cr7Stage(o),id=esc(o.id),L=[],R=[];let main='',mk='',wait='';
 const btn=(lbl,attrs,cls,m)=>`<button type="button" class="${cls||''}" ${attrs} data-r8p-m="${m}">${esc(lbl)}</button>`,keep=(b,m,lbl,cls)=>{const c=b.cloneNode(true);if(lbl)c.textContent=lbl;if(cls!=null)c.className=cls;c.setAttribute('data-r8p-m',m);return c.outerHTML};
 const cx=by('[data-cr7-cx-ask]'),cxB=()=>btn(t('r8pCx'),`data-r8p-act="cx" data-r8p-id="${id}"`,'r8p-danger','cx');
 if(st===1){if(r7pCanEdit(o)){L.push(btn(t('r8pDel'),`data-r8p-act="del" data-r8p-id="${id}"`,'r8p-danger','del'));R.push(btn(t('r8pSave'),`data-r7p-save="${id}"`,'','save'));main=btn(t('r8pSubmit'),`data-r7p-submit="${id}" data-r7p-main`,'primary','submit');mk='submit'}
  else if(cx)L.push(cxB())}
 else if(st===2||st===3){const a=by('[data-act="cr7R4A1"],[data-act="cr7R4A2"],[data-act="cr7Resend"]')||by('button.primary:not([data-cr6-full]):not([data-cr7-cx-ask])');
  if(a){const act=a.dataset.act||'',one=act==='cr7R4A1'&&typeof r4bOneStep==='function'&&r4bOneStep(o);mk=act==='cr7R4A1'?(one?'a1so':'a1'):act==='cr7R4A2'?(r7pStuck(o)?'resend':'a2'):act==='cr7Resend'?'resend':'other';
   const lbl=mk==='a1'?t('r8pA1'):mk==='a1so'?t('r8pA1So'):mk==='a2'?t('r8pA2'):mk==='resend'?t('r8pResend'):a.textContent.trim();R8P.mainLbl=lbl;
   const m=a.cloneNode(true);m.textContent=lbl;m.className='primary';m.setAttribute('data-r7p-main','');m.setAttribute('data-r8p-m',mk);main=m.outerHTML;
   if(by('[data-r4-rej]'))L.push(btn(t('r8pRej'),`data-r8p-act="rej" data-r8p-id="${id}"`,'r8p-danger','rej'));
   if(by('[data-r4-back]'))R.push(btn(t('r8pBack'),`data-r8p-act="back" data-r8p-id="${id}"`,'r8p-warn','back'))}
  else{if(cx)L.push(cxB());wait=r7pWho(o)}}   // the order's owner (not an approver): ask to cancel · waits
 else if(st===4||st===5||st===6){const iv=by('[data-act="cr7OnlineIV"]');if(iv){R8P.mainLbl=iv.textContent.trim();main=keep(iv,'other',null,'primary');mk='other'}
  if(st<=5){if(r8pCanShip())R.push(btn(t('r8pShip'),`data-r8p-ship="${id}"`,main?'':'primary','ship'));else wait=t('r8pStepWh')}
  old.filter(b=>!b.matches('[data-cr6-full],[data-cr7-cx-ask],[data-cr6-go],[data-cr6-ret],[data-act="cr7OnlineIV"]')).forEach(b=>R.push(keep(b,'other',null,(b.className||'').replace(/\bprimary\b/,'').trim())));
  const ret=by('[data-cr6-ret]');if(ret&&st>=5)R.push(keep(ret,'ret',t('r8pRet'),''));
  if(st===4&&cx)L.push(cxB())}
 if(!main&&!R.length&&!wait&&st!==6&&st!=='closed')wait=r7pWho(o);
 const def=mk?(mk==='other'?tp('r8pM_other',{b:R8P.mainLbl||''}):t('r8pM_'+mk)):R.length?t('r8pM_'+(R[0].match(/data-r8p-m="([a-z0-9]+)"/)||[0,'wait'])[1]):wait?t('r8pM_wait'):'';
 const foot=document.createElement('div');foot.className='od28-foot r7p-foot r8p-foot';foot.setAttribute('data-od28-foot','');foot.setAttribute('data-r7p-foot','');foot.setAttribute('data-r8p-foot','');foot.dataset.r8pDef=def;
 foot.innerHTML=`<div class="r8p-row"><span class="r8p-l" data-r8p-left>${L.join('')}</span><span class="r8p-sp"></span><span class="r8p-r" data-r8p-right>${wait?`<span class="r8p-wait" data-r7p-wait>${esc(tp('r8pWaitWho',{w:wait}))}</span>`:''}${R.join('')}${main?`${R.length?'<span class="r8p-sep" aria-hidden="true"></span>':''}${main}`:''}</span></div>${def?`<p class="r8p-desc" data-r8p-desc>ⓘ <span>${esc(def)}</span></p>`:''}`;
 panel.appendChild(foot)};
function r8pMeaning(o,m){if(!m)return'';if(m==='back')return tp('r8pM_back',{w:r8pOwnerName(o)});if(m==='other')return tp('r8pM_other',{b:R8P.mainLbl||''});const s=t('r8pM_'+m);return s==='r8pM_'+m?'':s}
['mouseover','focusin'].forEach(ev=>document.addEventListener(ev,e=>{const b=e.target.closest&&e.target.closest('[data-r8p-foot] [data-r8p-m]');if(!b)return;const f=b.closest('[data-r8p-foot]'),d=f&&f.querySelector('[data-r8p-desc] span');const o=r7pO(R7P.cur);if(d&&o){const s=r8pMeaning(o,b.dataset.r8pM);if(s)d.textContent=s}}));
['mouseout','focusout'].forEach(ev=>document.addEventListener(ev,e=>{const b=e.target.closest&&e.target.closest('[data-r8p-foot] [data-r8p-m]');if(!b)return;const f=b.closest('[data-r8p-foot]');if(e.relatedTarget&&b.contains(e.relatedTarget))return;const d=f&&f.querySelector('[data-r8p-desc] span');if(d)d.textContent=f.dataset.r8pDef||''}));

/* ----------------- C3 · confirm dialog (ตีกลับ · ปฏิเสธ · ขอยกเลิก · ลบร่าง) */
function r8pWillFree(o){const m={};try{(cr7Holds()||[]).filter(h=>h.orderId===o.id&&['reserved','locked','used'].includes(h.state)).forEach(h=>{m[h.sku]=(m[h.sku]||0)+(+h.qty||0)})}catch(e){}
 const L=Object.entries(m).filter(([,q])=>q>0).map(([s,q])=>s+' '+n(q));return L.length?tp('r8pWillFree',{l:L.join(' · ')}):''}
function r8pDialog(o,act){let d=r8pE('r8pDlg');if(!d){d=document.createElement('dialog');d.id='r8pDlg';d.className='r8p-dlg';document.body.appendChild(d)}
 const rs=act==='back'?['po','price','cust','gift','other'].map(k=>['RB_'+k,k]):act==='del'?[]:['cust','dup','cond','other'].map(k=>['RR_'+k,k]),free=act==='rej'||act==='cx'?r8pWillFree(o):'',w=r8pOwnerName(o);
 d.dataset.act=act;d.dataset.id=o.id;
 d.innerHTML=`<form method="dialog" class="r8p-dlg-f" data-r8p-dlg="${act}"><h3 data-r8p-dlg-t>${esc(tp('r8pT_'+act,{w}))}</h3><p class="muted r8p-dlg-d">${esc(o.id)} · ${esc(t('r8pD_'+act))}</p>
  <p class="r8p-dlg-e r8p-dlg-e-${act}" data-r8p-effect>${esc(t('r8pE_'+act))}</p>${free?`<p class="r8p-dlg-q" data-r8p-free>${esc(free)}</p>`:''}
  ${rs.length?`<label class="r8p-dlg-l">${esc(t('r8pReason'))} <select data-r8p-why required><option value="">${esc(t('r8pReasonPick'))}</option>${rs.map(([k,v])=>`<option value="${v}">${esc(t('r8p'+k))}</option>`).join('')}</select></label>
  <label class="r8p-dlg-l">${esc(t('r8pReasonMore'))} <input type="text" maxlength="200" data-r8p-note></label><p class="r8p-dlg-h" data-r8p-hint></p>`:''}
  <div class="r8p-dlg-b"><button type="button" data-r8p-no>${esc(t('r8pCancel'))}</button><button type="button" class="r8p-ok r8p-ok-${act}" data-r8p-ok>${esc(t('r8pOk_'+act))}</button></div></form>`;
 const sel=d.querySelector('[data-r8p-why]'),note=d.querySelector('[data-r8p-note]'),ok=d.querySelector('[data-r8p-ok]'),hint=d.querySelector('[data-r8p-hint]');
 const upd=()=>{if(!sel){ok.disabled=false;return}const v=sel.value,need=v==='other'&&!note.value.trim();ok.disabled=!v||need;if(hint)hint.textContent=!v?t('r8pReasonNeed'):need?t('r8pOtherNeed'):''};
 if(sel){sel.addEventListener('change',upd);note.addEventListener('input',upd)}upd();
 d.querySelector('[data-r8p-no]').onclick=()=>d.close();
 ok.onclick=()=>{upd();if(ok.disabled)return;const code=sel?sel.value:'',nt=note?note.value.trim():'',why=sel?sel.selectedOptions[0].textContent+(nt?' · '+nt:''):'';d.close();r8pRun(o,act,code,nt,why)};
 try{d.showModal()}catch(e){d.setAttribute('open','')}(sel||ok).focus()}
function r8pRun(o,act,code,note,why){let r={ok:false};
 if(act==='back'){r=r4Back(o,why)||{};toast(r.ok?t('r4BackDone'):(t(r.error)||String(r.error)))}
 else if(act==='rej'){r=r4Reject(o,why)||{};toast(r.ok?tp('r4RejectDone',{n:r.released}):(t(r.error)||String(r.error)))}
 else if(act==='cx'){const c={cust:'customer',dup:'dup'}[code]||'other',nt=c==='other'?why:note;r=cr7CxAsk(o,{code:c,note:nt})||{};toast(r.ok?t('r8pCxSent'):(t(r.error)||String(r.error)))}
 else if(act==='del'){delete R7P.edit[o.id];r=cr7DraftDelete(o)||{};toast(r.ok?t('r7pDeleted'):(t(r.error)||String(r.error)))}
 try{persist()}catch(e){}render();if(r7pO(o.id)&&R7P.cur===o.id)r7pRefresh(o.id);else if(!r7pO(o.id))cr6DwClose();return r}

/* ----------------- D · the full page = the panel at full width (#order/{id}) */
function r8pToList(){R7P.full=false;cr6DwClose();if(/^#order\//.test(location.hash))try{history.replaceState(null,'',location.pathname+'#orders')}catch(e){}if(typeof selectedOrderId!=='undefined')selectedOrderId=null;navigate('orders');render()}
if(typeof openOrderWorkspace==='function'){const B=openOrderWorkspace;openOrderWorkspace=function(id,changeHash=true){const o=r7pO(id);if(!o||!session||(typeof canAccessOrder==='function'&&!canAccessOrder(o)))return B.apply(this,arguments);
  try{if(typeof selectedOrderId!=='undefined')selectedOrderId=null;const h='#order/'+encodeURIComponent(id);if(changeHash!==false&&location.hash!==h)history.pushState(null,'',location.pathname+h);
   if(view!=='orders'){view='orders'}render();R7P.full=true;r7pOpen(id)}catch(e){console.warn('r8p full',e);return B.apply(this,arguments)}}}
{const B=r7pUrl;r7pUrl=function(id){if(id&&/^#order\//.test(location.hash)){if(R7P.full)try{history.replaceState(null,'',location.pathname+'?order='+encodeURIComponent(id)+'&full=1#order/'+encodeURIComponent(id));return}catch(e){}
  else try{history.replaceState(null,'',location.pathname+'#orders')}catch(e){}}return B.apply(this,arguments)}}
{const B=cr6DwClose;cr6DwClose=function(){const r=B.apply(this,arguments);if(/^#order\//.test(location.hash)&&!R7P.cur)try{history.replaceState(null,'',location.pathname+'#orders')}catch(e){}return r}}

/* ----------------- events */
window.addEventListener('click',e=>{if(!session||!e.target.closest)return;const T=e.target,stop=()=>{e.preventDefault();e.stopPropagation();e.stopImmediatePropagation()};
 const a=T.closest('#cr6Drawer [data-r8p-act]');if(a){stop();const o=r7pO(a.dataset.r8pId);if(o)r8pDialog(o,a.dataset.r8pAct);return}
 const sh=T.closest('[data-r8p-ship]');if(sh){stop();r8pGoShip(sh.dataset.r8pShip);return}
 if(T.closest('#cr6Drawer [data-r8p-list]')){stop();r8pToList();return}
 const qt=T.closest('[data-r8p-qt]');if(qt&&qt.title&&matchMedia('(hover: none)').matches){stop();toast(qt.title);return}
 const bk=T.closest('#page #bulkConfirmV3[data-r8p-bulk]');if(bk){stop();r8pBulkRun(bk.dataset.r8pBulk);return}},true);

/* ----------------- E · orders page: document no. · shipping · next step · bulk button */
function r8pTab(){const b=document.querySelector('#page [data-cr4-tab].selected,#page [data-cr4-tab][aria-selected="true"]');return b?b.dataset.cr4Tab:'all'}
function r8pChecksOk(o){try{return typeof r6iChecks!=='function'||r6iChecks(o).every(c=>c.st!=='bad'&&c.st!=='warn')}catch(e){return false}}
function r8pBulkOk(o,k){if(!o)return false;const s=cr7Stage(o);if(k==='s1')return s===1&&r7pCanEdit(o);
 if(k==='s2')return s===2&&typeof r4CanA1==='function'&&r4CanA1(o)&&!(o.r4&&o.r4.back)&&cr7Kind(o)!=='online'&&r8pChecksOk(o);
 if(k==='s3')return s===3&&typeof r4CanA2==='function'&&r4CanA2(o)&&!r7pStuck(o)&&!(o.r4&&o.r4.back)&&r8pChecksOk(o);return false}
function r8pBulkRun(k){const ids=[...(typeof orderSelection!=='undefined'?orderSelection:[])].filter(id=>r8pBulkOk(r7pO(id),k));if(!ids.length){toast(t('r8pBulkNone'));return}let n0=0;
 if(k==='s1')ids.forEach(id=>{const o=r7pO(id);if(!o.draft){const d=cr7DraftSave(o,cr7DraftNew(o));if(!d||!d.ok)return}const r=cr7SubmitDomain(o)||{};if(cr7Stage(o)!==1||r.ok)n0++});
 else{const r=cr7RqApprove(ids,k==='s2'?'a1':'a2')||{};n0=r.count||0}
 try{orderSelection.clear()}catch(e){}try{persist()}catch(e){}toast(tp('r8pBulkDone',{n:n(n0)}));render()}
function r8pNextCell(td,o,s){const id=esc(o.id),b=td.querySelector('button');
 if(s===4||s===5){const h=r8pCanShip()?`<button type="button" class="cr4-next r8p-goship" data-r8p-ship="${id}">${esc(t('r8pShip'))}</button>`:`<span class="muted" data-r8p-waitwh>${esc(t('r8pWaitWh'))}</span>`;if(td.innerHTML!==h)td.innerHTML=h;return}
 if(s===6){if(o.pod||o.deliveredAt){const h=`<button type="button" class="cr4-next" data-order="${id}" data-r8p-pod>${esc(t('r8pPod'))}</button>`;if(td.innerHTML!==h)td.innerHTML=h}return}
 if(!b||b.dataset.r8pLbl)return;const one=s===2&&typeof r4bOneStep==='function'&&r4bOneStep(o);
 const lbl=s===1&&/Submit/i.test(b.textContent)?'Submit':s===2&&cr7Kind(o)!=='online'&&r4CanA1(o)?(one?t('r8pA1So'):t('r8pA1')):s===3&&r4CanA2(o)?(r7pStuck(o)?t('r8pResend'):t('r8pA2')):'';
 if(lbl){b.textContent=lbl;b.dataset.r8pLbl='1'}if(s===3&&r7pStuck(o)){const f=td.closest('tr')&&td.closest('tr').querySelector('[data-cr7-flag]');const j=(typeof cr7Jobs==='function'?cr7Jobs(o):[]).find(x=>x.status==='stuck');if(f&&j)f.title=tp('r8pStuckTip',{e:j.error||j.err||j.msg||'ERP'})}}
function r8pOrdersPatch(){if(!session||typeof view==='undefined'||view!=='orders')return;const pg=r8pE('page');if(!pg)return;
 pg.querySelectorAll('tbody tr').forEach(tr=>{const a=tr.querySelector('[data-cr6-order],.order-id-link[data-order]');if(!a)return;const id=a.dataset.cr6Order||a.dataset.order,o=r7pO(id);if(!o)return;
  const s=cr7Stage(o),k=s+':'+(o.r4&&o.r4.back?1:0)+':'+r7pDraftNo(o);if(tr.dataset.r8p===k)return;tr.dataset.r8p=k;
  const doc=tr.querySelector('td.tr-doc'),sh=tr.querySelector('td.ol-ship'),nx=tr.querySelector('td.ol-next');
  if(doc){if(s===1||s===2)doc.innerHTML='<span class="muted" data-r8p-doc="none">—</span>';else if(s===3){const dn=r7pDraftNo(o);doc.innerHTML=`${dn?`<b data-r8p-draft>${esc(dn)}</b>`:'<span class="muted">—</span>'}<small data-r8p-wait>${esc(tp('r8pWaitDoc',{t:r8pTypeName(o)}))}</small>`}
   else doc.querySelectorAll('small').forEach(x=>{if(/\{v\}/.test(x.textContent))x.textContent=x.textContent.replace(/\s*฿?\{v\}/,'').replace(/\s+/g,' ').trim()})}
  if(sh&&(s===1||s===2||s===3)){const p=sh.querySelector('[data-ol-ship]');if(p&&p.textContent!==t('r8pNoShip')){p.textContent=t('r8pNoShip');p.dataset.olShip='none';p.className='pill ship-st'}}
  if(nx)r8pNextCell(nx,o,s)});
 pg.querySelectorAll('button').forEach(b=>{if(b.closest('#cr6Drawer'))return;const x=b.textContent.trim();if((x===t('fuWMS')||x==='บันทึกผล / ส่งมอบ'||x==='Record result / handover'||x===t('cr7BookBtn')||x===t('cr7BookSel'))&&!b.hidden)b.hidden=true});
 const bb=r8pE('bulkConfirmV3');if(bb){const k=r8pTab(),lab={s1:'r8pBulk1',s2:'r8pBulk2',s3:'r8pBulk3'}[k];if(bb.hidden!==!lab)bb.hidden=!lab;
  if(lab){if(bb.textContent!==t(lab))bb.textContent=t(lab);if(bb.dataset.r8pBulk!==k)bb.dataset.r8pBulk=k;
   pg.querySelectorAll('tbody tr').forEach(tr=>{const cb=tr.querySelector('input[type=checkbox]'),a=tr.querySelector('[data-cr6-order],.order-id-link[data-order]');if(!cb||!a)return;const id=a.dataset.cr6Order||a.dataset.order,ok=r8pBulkOk(r7pO(id),k);
    if(cb.disabled!==!ok)cb.disabled=!ok;if(!ok&&cb.checked){cb.checked=false;try{orderSelection.delete(id)}catch(e){}}const tt=ok?'':t('r8pBulkNo');if(cb.title!==tt)cb.title=tt})}}}
let r8pQueued=false;const r8pQueue=()=>{if(r8pQueued)return;r8pQueued=true;setTimeout(()=>{r8pQueued=false;try{r8pOrdersPatch();r8pShipDeep()}catch(e){console.warn('r8p orders',e)}},0)};
{const B=render;render=function(){const r=B.apply(this,arguments);r8pQueue();return r}}
try{new MutationObserver(r8pQueue).observe(document.getElementById('page')||document.body,{childList:true,subtree:true})}catch(e){}

/* ----------------- E4 · ไป Shipping → : Shipping on the order's channel + status · searched · row lit + its Timeline (#workQueue?order={id}) */
async function r8pShipFocus(id){const wt=ms=>new Promise(r=>setTimeout(r,ms));let rows=[];try{rows=r4sAll()}catch(e){}const r=rows.find(x=>x.o&&x.o.id===id);if(!r)return false;
 try{if(typeof r4sGo==='function')r4sGo({ch:r.ch,st:r.st});if(typeof R4S!=='undefined'){R4S.q=id;R4S.page=1}render()}catch(e){console.warn('r8p ship filters',e)}await wt(60);
 const tr=[...document.querySelectorAll('#page tr[data-r4s-row]')].find(x=>x.dataset.r4sRow===id||x.querySelector(`[data-r4s-sel="${CSS.escape(id)}"]`))||(document.querySelectorAll('#page tr[data-r4s-row]').length===1?document.querySelector('#page tr[data-r4s-row]'):null);
 if(!tr)return false;document.querySelectorAll('#page tr.r8p-hl').forEach(x=>x.classList.remove('r8p-hl'));tr.classList.add('r8p-hl');tr.dataset.r8pHl=id;try{tr.scrollIntoView({block:'center'})}catch(e){}
 const tl=tr.querySelector('[data-r4s-tl]');if(tl)tl.click();R8P.shipDone=id;try{history.replaceState(null,'',location.pathname+'#workQueue?order='+encodeURIComponent(id))}catch(e){}return true}
function r8pGoShip(id){if(!r7pO(id))return;R7P.full=false;cr6DwClose();R8P.ship=id;R8P.shipDone=null;navigate('workQueue');render();setTimeout(()=>{r8pShipFocus(id).catch(e=>console.warn('r8p ship',e))},40)}
function r8pShipDeep(){if(typeof view==='undefined'||view!=='workQueue')return;const m=/[#&?]order=([^&]+)/.exec(location.hash);if(!m)return;const id=decodeURIComponent(m[1]);if(R8P.shipDone===id||R8P.shipBusy)return;
 R8P.shipBusy=true;setTimeout(()=>{r8pShipFocus(id).catch(()=>{}).finally(()=>{R8P.shipBusy=false;R8P.shipDone=id})},40)}
