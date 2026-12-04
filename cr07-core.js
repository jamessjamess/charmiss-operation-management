/* cr07-core.js — CR-07b · the order core every CR-07 flow uses (loaded after cr07-roles.js)
   B1 o.kind (7 kinds) + o.draft + o.submit · migration (db.cr07Version)
   B2 no payment gate (old payment data kept · export column "Payment (legacy)")
   B3 Draft IV / SO / TS · B4 Submit + per-line check (G3) + options when short (G4)
   B5 cr7Stage(o) 1–6 / 'closed' · cr7Flags(o) (section 2.3) — the only status functions of the order pages
   B6 orders page: one tab row by stage + ⚑ · 7-kind filter · stage + flag chips
   B7 order drawer: 6-stage timeline · document set · flags · next step
   B8 cr7Queue (idempotency key · 3 retries · docStuck · resend) + TRCLOUD mock (mode on the connections page)
   B9 home: flow strip by stage + ⚑ · My work = flags this role fixes */
Object.assign(dict.th,{
 st_s1:'1 รับออเดอร์',st_s2:'2 รอตรวจ / อนุมัติ',st_s3:'3 ยืนยันแล้ว',st_s4:'4 เตรียมจัดส่ง',st_s5:'5 กำลังจัดส่ง',st_s6:'6 ส่งถึงแล้ว',st_closed:'ปิดแบบยกเลิก',st_flag:'⚑ มีป้าย',
 hmF_s1:'1 รับออเดอร์',hmF_s2:'2 รอตรวจ',hmF_s3:'3 ยืนยันแล้ว',hmF_s4:'4 เตรียมส่ง',hmF_s5:'5 กำลังส่ง',hmF_s6:'6 ส่งถึง',hmF_flag:'⚑ มีป้าย',cr7HmS2:'รอตรวจ / อนุมัติ (Stage 2)',cr7HmS1:'รอ Draft / Submit (Stage 1)',
 'cr7K_mt-outright':'MT ขายขาด','cr7K_mt-consign':'MT ฝากขาย',cr7K_tt:'TT',cr7K_online:'Online',cr7K_marketplace:'Marketplace',cr7K_nonsale:'ไม่คิดเงิน',cr7K_direct:'Direct',cr7KindF:'ประเภทออเดอร์',
 cr7D_IV:'Draft IV','cr7D_SO-consign':'Draft SO ฝากขาย',cr7D_SO:'Draft SO',cr7D_TS:'Draft TS',
 cr7Make_IV:'สร้าง Draft IV','cr7Make_SO-consign':'สร้าง Draft SO ฝากขาย',cr7Make_SO:'สร้าง Draft SO',cr7Make_TS:'สร้าง Draft TS',
 cr7Issue_IV:'ตรวจผ่าน · ออก IV','cr7Issue_SO-consign':'ตรวจผ่าน · ออก SO ฝากขาย',cr7Issue_SO:'ตรวจผ่าน · ออก SO',cr7Issue_TS:'ตรวจผ่าน · ออก TS',
 cr7Submit:'Submit',cr7SubmitAgain:'Submit ใหม่',cr7Resend:'ส่งใหม่ (TRCLOUD)',cr7WaitReview:'รอตรวจ / อนุมัติ',cr7MarketWait:'จัดการที่ Platform',cr7Next:'งานถัดไป',
 cr7DraftWhy:'สร้าง Draft จากออเดอร์ แก้จำนวน / ราคา / Tester ได้ก่อน Submit',cr7SubmitWhy:'Submit แล้วระบบตรวจ Quota + ของพร้อมขายต่อบรรทัด',cr7IssueWhy:'เลขเอกสารมาจาก TRCLOUD เท่านั้น',
 cr7Fl_short:'ไม่พอ / พอบางส่วน',cr7Fl_waitStock:'รอของ',cr7Fl_waitApproval:'รออนุมัติ',cr7Fl_acctReturned:'บัญชีตีกลับ',cr7Fl_docStuck:'เอกสารติด',cr7Fl_bookFail:'จองรถไม่สำเร็จ',cr7Fl_deliveryFail:'ส่งไม่สำเร็จ / ตีกลับ',cr7Fl_overdue:'เกินกำหนดส่ง',cr7Fl_cancelPending:'รอยกเลิก',cr7Fl_returning:'คืนสินค้า',
 cr7Who_short:'Admin ปรับ QTY / ขอโยก Quota',cr7Who_waitStock:'Admin ติดตาม · ของเข้าแล้ว Submit ใหม่',cr7Who_waitApproval:'ผู้อนุมัติตามเรื่อง',cr7Who_acctReturned:'Admin แก้แล้วส่งตรวจใหม่',cr7Who_docStuck:'Admin / Account กด "ส่งใหม่"',cr7Who_bookFail:'Warehouse จองใหม่ / จองเอง',cr7Who_deliveryFail:'Warehouse → รับคืน',cr7Who_overdue:'เจ้าของ Stage',cr7Who_cancelPending:'ผู้อนุมัติ + ระบบปลายทาง',cr7Who_returning:'Warehouse → Account',
 cr7FlagsH:'ป้าย',cr7NoFlag:'ไม่มีป้าย',cr7DocSet:'ชุดเอกสาร',cr7DS_po:'PO / Order',cr7DS_draft:'Draft',cr7DS_doc:'IV / SO / TS',cr7DS_track:'Tracking',cr7DS_cn:'CN',cr7None:'ยังไม่มี',cr7Closed:'ปิดแบบยกเลิก',
 cr7DraftTitle:'Draft',cr7Ref:'เลขอ้างอิง (PO / Order)',cr7Due:'วันส่งที่สัญญา',cr7LineType:'ประเภทบรรทัด',cr7Sale:'ขาย',cr7Tester:'Tester / ของแถม (ราคา 0)',cr7AddLine:'+ บรรทัดขาย',cr7AddTester:'+ Tester ราคา 0',cr7SaveDraft:'บันทึก Draft',cr7DelDraft:'ลบ Draft',cr7DraftSaved:'บันทึก Draft แล้ว (ยังไม่ส่งไปไหน)',cr7DraftBad:'ตรวจ SKU / จำนวน / ราคา (Tester ราคา 0)',cr7DraftDeleted:'ลบ Draft แล้ว',cr7DraftNote:'Draft อยู่ใน OMS เท่านั้น — ยังไม่ส่งไป TRCLOUD',
 cr7SubTitle:'ผลตรวจ Submit',cr7Need:'ต้องการ',cr7QFree:'Quota ว่าง',cr7Atp:'ของพร้อมขาย',cr7Res:'ผล',cr7Ok:'พอ',cr7Part:'พอ {a} จาก {b}',cr7No:'ไม่พอ',cr7Inactive:'สินค้าไม่เปิดขาย',cr7TesterQ:'— (Quota ไม่ขาย 07j)',
 cr7OptAdjust:'ปรับ QTY ตามที่มี',cr7OptMove:'ขอโยก Quota',cr7OptWait:'รอของ (ลูกค้ายอมรอ)',cr7OptOverride:'Override (Sales Director)',cr7OverrideReason:'เหตุผล Override (บังคับ)',cr7SubPass:'Submit ผ่าน → รอตรวจ / อนุมัติ',cr7SubShort:'Submit ไม่ผ่าน — ดูผลต่อบรรทัด',cr7WaitSet:'ติดป้าย "รอของ" แล้ว',
 cr7QTitle:'TRCLOUD (Mock) · คิวคำสั่งภายนอก',cr7QMode:'โหมด Mock',cr7M_ok:'ปกติ',cr7M_transient:'Error ชั่วคราว (สำเร็จเมื่อลองครั้งที่ 3)',cr7M_down:'ติดต่อไม่ได้ (ลองใหม่ 3 ครั้งแล้วติด)',cr7M_permanent:'Error ถาวร (PARTNER_NOT_FOUND)',cr7QCmd:'คำสั่ง',cr7QKey:'Idempotency key',cr7QTries:'ครั้งที่ลอง',cr7QState:'สถานะ',cr7QS_done:'สำเร็จ',cr7QS_stuck:'ติด',cr7QS_queued:'รอส่ง',cr7QEmpty:'ยังไม่มีคำสั่ง',
 cr7DocIssued:'ได้เลข {no} จาก TRCLOUD',cr7DocStuckMsg:'เอกสารติด ({c}) — กด "ส่งใหม่"',cr7ModeSaved:'ตั้งโหมด TRCLOUD Mock แล้ว',
 cr7EvDraft:'บันทึก Draft',cr7EvDraftDel:'ลบ Draft',cr7EvSubmit:'Submit',cr7EvWait:'ติดป้าย รอของ',cr7EvOverride:'Override ผลตรวจ',cr7EvDoc:'ได้เลขเอกสารจาก TRCLOUD',cr7EvStuck:'เอกสารติด (TRCLOUD)',cr7OverrideAudit:'Override ผล Submit',cr7ModeAudit:'ตั้งโหมด TRCLOUD Mock',
 cr7NotStage1:'ออเดอร์นี้ Submit แล้ว',cr7NoDraft:'ยังไม่มี Draft',cr7NotStage2:'ออเดอร์ไม่ได้อยู่ขั้นรอตรวจ / อนุมัติ',cr7NoReason:'ใส่เหตุผล',cr7NoKind:'ประเภทนี้ไม่มี Draft (จัดการที่ Platform)',
 paymentStatus:'ชำระเงิน (เดิม)'});
Object.assign(dict.en,{
 st_s1:'1 Order received',st_s2:'2 To review / approve',st_s3:'3 Confirmed',st_s4:'4 Preparing shipment',st_s5:'5 In transit',st_s6:'6 Delivered',st_closed:'Closed · cancelled',st_flag:'⚑ Flagged',
 hmF_s1:'1 Received',hmF_s2:'2 To review',hmF_s3:'3 Confirmed',hmF_s4:'4 Preparing',hmF_s5:'5 In transit',hmF_s6:'6 Delivered',hmF_flag:'⚑ Flagged',cr7HmS2:'To review / approve (stage 2)',cr7HmS1:'To draft / submit (stage 1)',
 'cr7K_mt-outright':'MT outright','cr7K_mt-consign':'MT consignment',cr7K_tt:'TT',cr7K_online:'Online',cr7K_marketplace:'Marketplace',cr7K_nonsale:'Non-sale',cr7K_direct:'Direct',cr7KindF:'Order type',
 cr7D_IV:'Draft IV','cr7D_SO-consign':'Draft consignment SO',cr7D_SO:'Draft SO',cr7D_TS:'Draft TS',
 cr7Make_IV:'Create Draft IV','cr7Make_SO-consign':'Create Draft consignment SO',cr7Make_SO:'Create Draft SO',cr7Make_TS:'Create Draft TS',
 cr7Issue_IV:'Reviewed · issue IV','cr7Issue_SO-consign':'Reviewed · issue consignment SO',cr7Issue_SO:'Reviewed · issue SO',cr7Issue_TS:'Reviewed · issue TS',
 cr7Submit:'Submit',cr7SubmitAgain:'Submit again',cr7Resend:'Resend (TRCLOUD)',cr7WaitReview:'Waiting for review / approval',cr7MarketWait:'Handled on the platform',cr7Next:'Next step',
 cr7DraftWhy:'Make a Draft from the order · edit qty / price / tester before Submit',cr7SubmitWhy:'Submit checks quota + stock available per line',cr7IssueWhy:'Document numbers come from TRCLOUD only',
 cr7Fl_short:'Short / partly available',cr7Fl_waitStock:'Waiting for stock',cr7Fl_waitApproval:'Waiting for approval',cr7Fl_acctReturned:'Returned by Account',cr7Fl_docStuck:'Document stuck',cr7Fl_bookFail:'Booking failed',cr7Fl_deliveryFail:'Delivery failed / returned',cr7Fl_overdue:'Overdue',cr7Fl_cancelPending:'Cancellation pending',cr7Fl_returning:'Return',
 cr7Who_short:'Admin adjusts qty / asks to move quota',cr7Who_waitStock:'Admin follows up · submit again when stock arrives',cr7Who_waitApproval:'The approver of the case',cr7Who_acctReturned:'Admin fixes and sends for review again',cr7Who_docStuck:'Admin / Account presses "Resend"',cr7Who_bookFail:'Warehouse books again / by hand',cr7Who_deliveryFail:'Warehouse → receive the return',cr7Who_overdue:'The owner of the stage',cr7Who_cancelPending:'Approver + the other system',cr7Who_returning:'Warehouse → Account',
 cr7FlagsH:'Flags',cr7NoFlag:'No flags',cr7DocSet:'Document set',cr7DS_po:'PO / Order',cr7DS_draft:'Draft',cr7DS_doc:'IV / SO / TS',cr7DS_track:'Tracking',cr7DS_cn:'CN',cr7None:'None yet',cr7Closed:'Closed · cancelled',
 cr7DraftTitle:'Draft',cr7Ref:'Reference (PO / order)',cr7Due:'Promised delivery date',cr7LineType:'Line type',cr7Sale:'Sale',cr7Tester:'Tester / free goods (price 0)',cr7AddLine:'+ Sale line',cr7AddTester:'+ Tester at price 0',cr7SaveDraft:'Save draft',cr7DelDraft:'Delete draft',cr7DraftSaved:'Draft saved (not sent anywhere)',cr7DraftBad:'Check SKU / qty / price (tester price 0)',cr7DraftDeleted:'Draft deleted',cr7DraftNote:'The draft stays in the OMS — nothing goes to TRCLOUD yet',
 cr7SubTitle:'Submit result',cr7Need:'Needed',cr7QFree:'Quota free',cr7Atp:'Stock available',cr7Res:'Result',cr7Ok:'Enough',cr7Part:'{a} of {b} available',cr7No:'Not enough',cr7Inactive:'Product not on sale',cr7TesterQ:'— (non-sale quota 07j)',
 cr7OptAdjust:'Adjust qty to what is available',cr7OptMove:'Ask to move quota',cr7OptWait:'Wait for stock (customer agrees)',cr7OptOverride:'Override (Sales Director)',cr7OverrideReason:'Override reason (required)',cr7SubPass:'Submit passed → to review / approve',cr7SubShort:'Submit did not pass — see each line',cr7WaitSet:'Flagged "waiting for stock"',
 cr7QTitle:'TRCLOUD (mock) · external command queue',cr7QMode:'Mock mode',cr7M_ok:'Normal',cr7M_transient:'Temporary error (succeeds on try 3)',cr7M_down:'Unreachable (3 retries, then stuck)',cr7M_permanent:'Permanent error (PARTNER_NOT_FOUND)',cr7QCmd:'Command',cr7QKey:'Idempotency key',cr7QTries:'Tries',cr7QState:'State',cr7QS_done:'Done',cr7QS_stuck:'Stuck',cr7QS_queued:'Queued',cr7QEmpty:'No commands yet',
 cr7DocIssued:'Got {no} from TRCLOUD',cr7DocStuckMsg:'Document stuck ({c}) — press "Resend"',cr7ModeSaved:'TRCLOUD mock mode saved',
 cr7EvDraft:'Draft saved',cr7EvDraftDel:'Draft deleted',cr7EvSubmit:'Submit',cr7EvWait:'Flagged waiting for stock',cr7EvOverride:'Submit result overridden',cr7EvDoc:'Document number from TRCLOUD',cr7EvStuck:'Document stuck (TRCLOUD)',cr7OverrideAudit:'Submit override',cr7ModeAudit:'TRCLOUD mock mode',
 cr7NotStage1:'This order was already submitted',cr7NoDraft:'No draft yet',cr7NotStage2:'The order is not waiting for review / approval',cr7NoReason:'Enter a reason',cr7NoKind:'No draft for this type (handled on the platform)',
 paymentStatus:'Payment (legacy)'});

/* ---------------------------------------------------------------- B1 · kinds · documents · migration */
const CR7_KINDS=['mt-outright','mt-consign','tt','online','marketplace','nonsale','direct'];
const CR7_DOCTYPE={'mt-outright':'IV','mt-consign':'SO-consign',tt:'IV',online:'SO',marketplace:null,nonsale:'TS',direct:'IV'};
const CR7_MARKET=['originShopee','originLazada','originTiktok'];
function cr7Kind(o){if(!o)return'';if(CR7_KINDS.includes(o.kind))return o.kind;const p=partner(o.partner)||{};if(p.group==='Direct')return'direct';if(p.type==='MT')return o.mtMode==='consign'?'mt-consign':'mt-outright';if(p.type==='TT')return'tt';return CR7_MARKET.includes(o.channel)?'marketplace':'online'}
function cr7DocType(o){return(o&&o.draft&&o.draft.docType)||CR7_DOCTYPE[cr7Kind(o)]||null}
/* Appendix A · once per data set (db.cr07Version = 1): every order gets its kind · nothing else is rewritten (old fields stay for reading back) */
function cr7Migrate(){if(!db||!Array.isArray(db.orders))return{ok:false};const before={orders:db.orders.length,docs:(db.documents||[]).length,returns:(db.returns||[]).length};
 db.orders.forEach(o=>{if(!CR7_KINDS.includes(o.kind))o.kind=cr7Kind(o)});db.cr07Version=1;
 const after={orders:db.orders.length,docs:(db.documents||[]).length,returns:(db.returns||[]).length};return{ok:JSON.stringify(before)===JSON.stringify(after)&&db.orders.every(o=>CR7_KINDS.includes(o.kind)&&cr7Stage(o)!=null),before,after}}
function cr7MigrateIfNeeded(){if(db&&Array.isArray(db.orders)&&(db.cr07Version!==1||db.orders.some(o=>!CR7_KINDS.includes(o.kind))))cr7Migrate()}

/* ---------------------------------------------------------------- B5 · stage + flags */
function cr7SoActive(o){const r=typeof soActiveForOrder==='function'?soActiveForOrder(o.id):null;return r&&!['rejected','cancelled'].includes(r.status)?r:null}
function cr7SubmitOk(o){return!!o.submit&&o.submit.result==='pass'&&o.submit.fp===orderFingerprint(o)}
/* a v1.6 order that was confirmed and passed a quota check that is still current = already "submitted" */
function cr7LegacyChecked(o){return!o.submit&&!!o.confirmed&&typeof orderCheckIsCurrent==='function'&&orderCheckIsCurrent(o)}
function cr7Stage(o){if(!o)return null;
 if(o.status==='cancelled')return'closed';
 if(['completed','returned'].includes(o.status)||['delivered','returned'].includes(o.ship))return 6;
 if(o.ship==='shipped')return 5;
 const d=orderDoc(o);if(d&&(d.invoice||['packing','ready'].includes(o.ship)))return 4;
 if(d||cr7SoActive(o))return 3;
 if(cr7SubmitOk(o)||cr7LegacyChecked(o))return 2;
 return 1}
function cr7StageKey(o){const s=cr7Stage(o);return s==='closed'?'closed':'s'+s}
function cr7Due(o){return(o.draft&&o.draft.dueDate)||o.dueDate||''}
function cr7Jobs(o){return(db.cr7Queue||[]).filter(j=>j.orderId===o.id)}
function cr7Flags(o){const f=[],s=cr7Stage(o);if(s==='closed')return f;
 if(s===1&&o.submit&&o.submit.result!=='pass')f.push(o.waitStock?'waitStock':'short');
 if(o.cr7Approval&&o.cr7Approval.pending&&(s===1||s===2))f.push('waitApproval');
 if(o.acctReturned&&s===2)f.push('acctReturned');
 const r=cr7SoActive(o);if(cr7Jobs(o).some(j=>j.status==='stuck')||(r&&r.status==='failed'))f.push('docStuck');
 if(o.bookFail&&s===4)f.push('bookFail');
 if(o.deliveryFail||o.ship==='returned')f.push('deliveryFail');
 const due=cr7Due(o);if(due&&s!==6&&opsDay()>due)f.push('overdue');
 if(o.cancelPending)f.push('cancelPending');
 if((db.returns||[]).some(x=>x.orderId===o.id&&['requested','inspected'].includes(x.status)))f.push('returning');
 return f}
/* who fixes a flag — section 2.3 (overdue = the owner of the stage) */
function cr7FlagRoles(k,o){const s=cr7Stage(o);return{short:['salesAdmin','director'],waitStock:['salesAdmin'],waitApproval:['manager','director','marcomLead','ceo'],acctReturned:['salesAdmin'],docStuck:['salesAdmin','finance'],bookFail:['warehouse'],deliveryFail:['warehouse'],cancelPending:['manager','director'],returning:['warehouse','finance'],
 overdue:s<=2?['salesAdmin']:s===3?['finance']:['warehouse']}[k]||[]}
function cr7FlagMine(k,o){return!!session&&cr7FlagRoles(k,o).includes(session.role)&&canAccessOrder(o)}
function cr7StageChip(o){const s=cr7StageKey(o);return`<span class="pill cr7-stage cr7-${s}" data-cr7-stage-chip="${s}">${t('st_'+s)}</span>`}
function cr7FlagChips(o){return cr7Flags(o).map(k=>`<button type="button" class="pill warn cr7-flag" data-cr7-flag="${k}" title="${esc(t('cr7Who_'+k))}">⚑ ${t('cr7Fl_'+k)}</button>`).join(' ')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cr7-flag]');if(!b)return;e.preventDefault();e.stopPropagation();toast('⚑ '+t('cr7Fl_'+b.dataset.cr7Flag)+' · '+t('cr7Who_'+b.dataset.cr7Flag))},true);

/* ---------------------------------------------------------------- B2 · no payment gate (old data stays · shown as "Payment (legacy)") */
const cr7PaidLegacy=paymentOK;
paymentOK=function(){return true};
const cr7BadgesV16=cr4StateBadges;
cr4StateBadges=function(o){return`${cr7StageChip(o)} ${cr7FlagChips(o)}`};

/* ---------------------------------------------------------------- rights */
function cr7CanDraft(o){return!!o&&canAccessOrder(o)&&typeof fuCan==='function'&&fuCan('draft.submit',o.partner)}
function cr7CanIssue(o){if(!o||!canAccessOrder(o))return false;const ty=cr7DocType(o);if(ty==='IV')return fuCan('iv.review',o.partner)||session?.role==='admin';if(ty==='SO-consign')return fuCan('consign.review',o.partner)||session?.role==='admin';return fuCan('iv.review',o.partner)||session?.role==='admin'||canCreateDoc()}   // 07c: SO-consign = consign.review (canCreateDoc is false for everyone since v1.6)
function cr7CanOverride(){return!!session&&(session.role==='director'||(typeof fuCan==='function'&&fuCan('quota.override')))&&session.role!=='admin'}

/* ---------------------------------------------------------------- B3 · draft */
function cr7DraftNew(o){return{docType:CR7_DOCTYPE[cr7Kind(o)],lines:getOrderLines(o).map(l=>({sku:l.sku,qty:+l.qty,price:+l.price,lineType:l.lineType||'sale'})),ref:o.externalId||'',dueDate:o.dueDate||''}}
function cr7LiveStage1(o){return liveOrder(o)&&cr7Stage(o)===1}
/* 07d: the document can be issued at stage 2 (submitted) or 3 (quota locked by the review) while there is no document and no v1.6 SO request */
function cr7IssueReady(o){if(!o||!liveOrder(o)||orderDoc(o)||cr7SoActive(o))return false;const s=cr7Stage(o);return s===2||s===3}
function cr7DraftSave(o,draft){if(!cr7CanDraft(o))return{ok:false,error:'denied'};if(!CR7_DOCTYPE[cr7Kind(o)])return{ok:false,error:'cr7NoKind'};if(!cr7LiveStage1(o))return{ok:false,error:'cr7NotStage1'};
 const lines=(draft?.lines||[]).map(l=>({sku:String(l.sku||'').trim(),qty:Number(l.qty),price:Number(l.price),lineType:l.lineType==='tester'?'tester':'sale'}));
 const okSku=s=>!!(typeof masterSku==='function'?masterSku(s):null)||seedProducts.some(p=>p[0]===s);
 if(!lines.length||!lines.every(l=>okSku(l.sku)&&Number.isSafeInteger(l.qty)&&l.qty>=1&&Number.isFinite(l.price)&&l.price>=0&&(l.lineType==='sale'||l.price===0))||(cr7Kind(o)!=='nonsale'&&!lines.some(l=>l.lineType==='sale')))return{ok:false,error:'cr7DraftBad'};   // 07f: a TS (free goods) has only free lines
 const due=String(draft.dueDate||'');if(due&&!/^\d{4}-\d{2}-\d{2}$/.test(due))return{ok:false,error:'cr7DraftBad'};
 const had=!!o.draft;o.draft={docType:CR7_DOCTYPE[cr7Kind(o)],lines,ref:String(draft.ref||'').slice(0,80),dueDate:due,time:Date.now(),actor:session.role};
 orderEvent(o,'cr7EvDraft',t('cr7D_'+o.draft.docType)+' · '+lines.length+(had?' (edit)':''));persist();return{ok:true,draft:o.draft}}
function cr7DraftDelete(o){if(!cr7CanDraft(o))return{ok:false,error:'denied'};if(!cr7LiveStage1(o))return{ok:false,error:'cr7NotStage1'};if(!o.draft)return{ok:false,error:'cr7NoDraft'};delete o.draft;orderEvent(o,'cr7EvDraftDel');persist();return{ok:true}}

/* ---------------------------------------------------------------- B4 · submit (quota free the v1.6 way + stock available) */
/* G2 (07b) · WMS usable − what other submitted / confirmed orders not yet shipped still need (07c replaces this with real holds) */
function cr7Atp(sku,exceptId){const used=db.orders.filter(x=>x.id!==exceptId&&liveOrder(x)&&[2,3,4].includes(cr7Stage(x))).reduce((s,x)=>s+getOrderLines(x).filter(l=>l.sku===sku).reduce((a,l)=>a+(+l.qty||0),0),0);return Math.max(0,(wmsRow(sku).usable||0)-used)}
function cr7QuotaFree(o,sku){const own=getOrderLines(o).filter(l=>l.sku===sku&&(l.lineType||'sale')==='sale').reduce((s,l)=>s+(+l.qty||0),0);return Math.max(0,quotaFor(o.partner,sku)-consumedFor(o.partner,sku)-Math.max(0,pendingChannelDemand(o.partner,sku)-own))}
function cr7CheckRows(o,lines){const g={};(lines||[]).forEach(l=>{const lt=l.lineType==='tester'?'tester':'sale',k=l.sku+'|'+lt;g[k]=g[k]||{sku:l.sku,lineType:lt,need:0};g[k].need+=+l.qty||0});
 const atpLeft={};return Object.values(g).map(r=>{const m=typeof opsMaster==='function'?opsMaster(r.sku):null,active=!m||m.active!==false;
  const quota=r.lineType==='sale'?cr7QuotaFree(o,r.sku):null;if(atpLeft[r.sku]==null)atpLeft[r.sku]=cr7Atp(r.sku,o.id);const atp=atpLeft[r.sku];
  const avail=active?Math.max(0,Math.min(quota==null?Infinity:quota,atp)):0,res=!active?'fail':avail>=r.need?'pass':avail>0?'partial':'fail';atpLeft[r.sku]=Math.max(0,atp-Math.min(avail,r.need));
  return{...r,quota,atp,avail:Math.min(avail,r.need),active,res}})}
function cr7Result(rows){return rows.length&&rows.every(r=>r.res==='pass')?'pass':rows.some(r=>r.avail>0)?'partial':'fail'}
function cr7Accept(o,rows,extra){const lines=o.draft.lines.map(l=>({sku:l.sku,qty:l.qty,price:l.price,lineType:l.lineType}));o.lines=lines;o.sku=lines[0].sku;o.qty=lines.reduce((s,l)=>s+l.qty,0);o.confirmed=true;delete o.waitStock;
 if(o.draft.dueDate)o.dueDate=o.draft.dueDate;
 o.quotaCheck={pass:true,rows:orderQuota(o),orderFingerprint:orderFingerprint(o),quotaStamp:orderQuotaStamp(o),time:Date.now(),actor:session.role};
 o.submit=Object.assign({result:'pass',rows,time:Date.now(),actor:session.role,fp:orderFingerprint(o)},extra||{})}
function cr7SubmitDomain(o){if(!cr7CanDraft(o))return{ok:false,error:'denied'};if(typeof opsCheck==='function'&&opsCheck())return{ok:false,error:opsCheck()};if(!cr7LiveStage1(o))return{ok:false,error:'cr7NotStage1'};if(!o.draft)return{ok:false,error:'cr7NoDraft'};
 const rows=cr7CheckRows(o,o.draft.lines),result=cr7Result(rows);
 if(result==='pass')cr7Accept(o,rows);else{o.submit={result,rows,time:Date.now(),actor:session.role,fp:orderFingerprint(o)};o.confirmed=o.confirmed||false}
 orderEvent(o,'cr7EvSubmit',result+' · '+rows.map(r=>`${r.sku}${r.lineType==='tester'?' (T)':''} ${r.avail}/${r.need}`).join(', '));persist();return{ok:true,result,rows,stage:cr7Stage(o)}}
/* G4 · options when short */
function cr7AdjustDraft(o){if(!cr7CanDraft(o)||!o.draft||!o.submit||o.submit.result==='pass')return{ok:false,error:'denied'};const rows=cr7CheckRows(o,o.draft.lines),left={};rows.forEach(r=>left[r.sku+'|'+r.lineType]=r.avail);
 const lines=[];o.draft.lines.forEach(l=>{const k=l.sku+'|'+(l.lineType||'sale'),q=Math.min(l.qty,left[k]||0);if(q>0){lines.push({...l,qty:q});left[k]-=q}});
 if(!lines.some(l=>l.lineType!=='tester'))return{ok:false,error:'cr7DraftBad'};return cr7DraftSave(o,{...o.draft,lines})}
function cr7WaitStock(o){if(!cr7CanDraft(o)||!o.submit||o.submit.result==='pass'||cr7Stage(o)!==1)return{ok:false,error:'denied'};o.waitStock=true;orderEvent(o,'cr7EvWait');persist();return{ok:true}}
function cr7Override(o,reason){if(!cr7CanOverride()||!canAccessOrder(o))return{ok:false,error:'denied'};if(!String(reason||'').trim())return{ok:false,error:'cr7NoReason'};if(!cr7LiveStage1(o)||!o.draft)return{ok:false,error:'cr7NotStage1'};
 const before=o.submit?{result:o.submit.result}:null,rows=cr7CheckRows(o,o.draft.lines);cr7Accept(o,rows,{override:{reason:String(reason).trim().slice(0,300),actor:session.role,time:Date.now()}});
 orderEvent(o,'cr7EvOverride',String(reason).trim());opsAudit('cr7OverrideAudit',o.id,[o.partner],before,{result:'pass',override:o.submit.override.reason});persist();return{ok:true,stage:cr7Stage(o)}}

/* ---------------------------------------------------------------- B8 · external command queue + TRCLOUD mock (Appendix B-2) */
const CR7_MODES=['ok','transient','down','permanent'],CR7_PREFIX={'iv.create':'IV','so.create':'SO','ts.create':'TS','cn.create':'CN'};
function cr7Mock(){db.cr7Mock||={trcloud:'ok'};if(!CR7_MODES.includes(db.cr7Mock.trcloud))db.cr7Mock.trcloud='ok';return db.cr7Mock}
function cr7SetMode(m){if(!session||!['admin','finance','director'].includes(session.role))return{ok:false,error:'denied'};if(!CR7_MODES.includes(m))return{ok:false,error:'required'};const before=cr7Mock().trcloud;db.cr7Mock.trcloud=m;opsAudit('cr7ModeAudit','TRCLOUD',[],{mode:before},{mode:m});persist();return{ok:true}}
/* one call to the mock · try = 1..3 inside one send */
function cr7Trcloud(cmd,payload,tryNo){const m=cr7Mock().trcloud;
 if(m==='permanent')return{ok:false,code:'PARTNER_NOT_FOUND',transient:false};
 if(m==='down'||(m==='transient'&&tryNo<3))return{ok:false,code:tryNo%2?'TIMEOUT':'RATE_LIMIT',transient:true};
 db.cr7DocSeq=(db.cr7DocSeq||0)+1;return{ok:true,no:(CR7_PREFIX[cmd]||'DOC')+'-'+dateKey(Date.now()).replaceAll('-','').slice(2)+'-'+String(db.cr7DocSeq).padStart(4,'0'),date:Date.now()}}
/* send through the queue: same key = same answer · temporary errors retried 3 times · then / on a permanent error the job is stuck (flag docStuck) */
function cr7Send(cmd,payload,key,orderId){db.cr7Queue||=[];let j=db.cr7Queue.find(x=>x.key===key);
 if(j&&j.status==='done')return{ok:true,job:j,no:j.result.no,already:true};
 if(!j){j={id:'Q-'+String(db.cr7Queue.length+1).padStart(4,'0'),key,cmd,orderId:orderId||'',payload:structuredClone(payload),status:'queued',tries:0,log:[],time:Date.now(),actor:session?.role||''};db.cr7Queue.push(j)}
 for(let i=1;i<=3;i++){j.tries++;const r=cr7Trcloud(cmd,payload,i);j.log.push({at:Date.now(),try:j.tries,ok:r.ok,code:r.code||'',no:r.no||''});
  if(r.ok){j.status='done';j.result={no:r.no,date:r.date};j.error='';return{ok:true,job:j,no:r.no}}
  j.error=r.code;if(!r.transient)break}
 j.status='stuck';return{ok:false,job:j,error:j.error}}
function cr7ApplyDoc(o,type,no){const ex=orderDoc(o);if(ex)return ex;const lines=getOrderLines(o).map(l=>({sku:l.sku,qty:l.qty,price:l.price,...(l.lineType==='tester'?{lineType:'tester'}:{})}));
 const d={id:(typeof opsId==='function'?opsId('EXT'):'EXT-'+Date.now()),orderId:o.id,partner:o.partner,ref:o.id,so:type==='IV'?null:no,invoice:type==='IV'?no:null,lines,vat:o.vat,quotaStage:type==='IV'?'IV':'SO',time:Date.now(),validation:orderQuota(o),externalSource:'TRCLOUD',docType:type,[type==='IV'?'ivNo':type==='TS'?'tsNo':'soNo']:no};
 if(type==='IV'){d.invoiceTime=Date.now();d.invoiceActor=session.role}
 db.documents.push(d);o.document=d.id;o.status='processing';orderEvent(o,'cr7EvDoc',(type==='IV'?'IV ':type==='TS'?'TS ':'SO ')+no);return d}
function cr7Issue(o){if(!canAccessOrder(o)||!cr7CanIssue(o))return{ok:false,error:'denied'};if(typeof opsCheck==='function'&&opsCheck())return{ok:false,error:opsCheck()};if(!cr7IssueReady(o))return{ok:false,error:'cr7NotStage2'};
 const type=cr7DocType(o);if(!type)return{ok:false,error:'cr7NoKind'};const cmd=type==='IV'?'iv.create':type==='TS'?'ts.create':'so.create';
 const payload={orderId:o.id,partnerCode:o.partner,poRef:(o.draft&&o.draft.ref)||o.externalId||'',lines:getOrderLines(o).map(l=>({sku:l.sku,qty:l.qty,price:l.price,lineType:l.lineType||'sale'})),vat:o.vat,reviewedBy:session.role,...(type!=='IV'&&type!=='TS'?{soType:type==='SO-consign'?'consign':'online'}:{})};
 const r=cr7Send(cmd,payload,cmd+':'+o.id,o.id);if(r.ok){const d=cr7ApplyDoc(o,type,r.no);persist();return{ok:true,no:r.no,doc:d,job:r.job,already:!!r.already}}
 orderEvent(o,'cr7EvStuck',r.error);persist();return{ok:false,error:'cr7Stuck',code:r.error,job:r.job}}
function cr7Resend(o){const j=cr7Jobs(o).find(x=>x.status==='stuck');if(!j)return{ok:false,error:'required'};if(!cr7CanIssue(o))return{ok:false,error:'denied'};
 const r=cr7Send(j.cmd,j.payload,j.key,j.orderId);if(r.ok){if(['iv.create','so.create','ts.create'].includes(j.cmd)){const ty=j.cmd==='iv.create'?'IV':j.cmd==='ts.create'?'TS':(cr7DocType(o)||'SO');cr7ApplyDoc(o,ty,r.no)}persist();return{ok:true,no:r.no}}
 orderEvent(o,'cr7EvStuck',r.error);persist();return{ok:false,error:'cr7Stuck',code:r.error}}

/* ---------------------------------------------------------------- the next step of an order (one plan for list row · page · drawer) */
const cr7PlanV16=orderActionPlan;
orderActionPlan=function(o){if(!liveOrder(o))return cr7PlanV16(o);const s=cr7Stage(o),k=cr7Kind(o),ty=CR7_DOCTYPE[k];
 if(cr7Jobs(o).some(j=>j.status==='stuck')&&!orderDoc(o))return{action:'cr7Resend',label:'cr7Resend',reason:'cr7IssueWhy',allowed:cr7CanIssue(o)};
 if(s===1){if(o.legacyShipment&&!orderDoc(o))return cr7PlanV16(o);if(!ty)return{action:null,label:'cr7MarketWait',reason:'cr7IssueWhy'};
  if(!o.draft)return{action:'cr7Draft',label:'cr7Make_'+ty,reason:'cr7DraftWhy',allowed:cr7CanDraft(o)};
  return{action:'cr7Submit',label:o.submit&&o.submit.result!=='pass'?'cr7SubmitAgain':'cr7Submit',reason:'cr7SubmitWhy',allowed:cr7CanDraft(o)}}
 if(s===2){const old=cr7PlanV16(o);if(old.action&&old.allowed&&!['confirm','pay','quota'].includes(old.action))return old;   // MT / TT: the SO request route stays until the review queues (07d)
  if(cr7CanIssue(o)&&ty)return{action:'cr7Issue',label:'cr7Issue_'+cr7DocType(o),reason:'cr7IssueWhy',allowed:true};
  return old.action&&!['confirm','pay','quota'].includes(old.action)?old:{action:null,label:'cr7WaitReview',reason:'cr7IssueWhy'}}
 return cr7PlanV16(o)};
const cr7TransV16=orderTransition;
orderTransition=function(o,action,payload={}){if(action==='cr7Submit')return cr7SubmitDomain(o);if(action==='cr7Issue')return cr7Issue(o);if(action==='cr7Resend')return cr7Resend(o);if(action==='cr7Draft')return o.draft?{ok:true,already:true}:cr7DraftSave(o,cr7DraftNew(o));return cr7TransV16(o,action,payload)};
/* UI: one entry for every cr7 step (order page button · list row · drawer) */
function cr7Do(id,action){const o=db.orders.find(x=>x.id===id);if(!o||!canAccessOrder(o))return toast(t('noAccessOrder'));
 if(action==='cr7Draft')return cr7DraftModal(id);
 if(action==='cr7Submit'){const r=cr7SubmitDomain(o);if(!r.ok)return toast(t(r.error));render();cr7Refresh(id);if(r.result==='pass')return toast(t('cr7SubPass'));return cr7SubmitModal(id)}
 if(action==='cr7Issue'||action==='cr7Resend'){const r=action==='cr7Issue'?cr7Issue(o):cr7Resend(o);render();cr7Refresh(id);return toast(r.ok?tp('cr7DocIssued',{no:r.no}):r.error==='cr7Stuck'?tp('cr7DocStuckMsg',{c:r.code}):t(r.error))}
 if(action==='fuSO'&&typeof soRequestForm==='function')return soRequestForm(id);
 return cr6OrderDrawer(id)}
function cr7Refresh(id){const w=document.getElementById('cr6Drawer');if(w&&!w.hidden&&typeof cr6OrderDrawer==='function'&&(w.querySelector('.cr6-oid-t')?.textContent||'')===id)cr6OrderDrawer(id,{noHash:true})}
const cr7RunV16=runOrderAction;
runOrderAction=function(id,action){if(/^cr7/.test(action)){cr7Do(id,action);return{ok:true}}return cr7RunV16(id,action)};

/* ---------------------------------------------------------------- B3 / B4 UI · draft editor · submit result */
let cr7Ed=null;
function cr7DraftModal(id){const o=db.orders.find(x=>x.id===id);if(!o||!cr7CanDraft(o))return toast(t('denied'));if(!CR7_DOCTYPE[cr7Kind(o)])return toast(t('cr7NoKind'));if(!cr7LiveStage1(o))return toast(t('cr7NotStage1'));
 cr7Ed={id,draft:structuredClone(o.draft||cr7DraftNew(o)),isNew:!o.draft};cr7DraftPaint()}
function cr7DraftPaint(){const o=db.orders.find(x=>x.id===cr7Ed.id),d=cr7Ed.draft,skus=(typeof masterSkus==='function'?masterSkus():[]).map(s=>s.sku||s.id||s[0]).filter(Boolean),opts=skus.length?skus:seedProducts.map(p=>p[0]);
 const row=(l,i)=>`<tr data-cr7-line="${i}"><td><input list="cr7SkuList" data-cr7-f="sku" value="${esc(l.sku)}" aria-label="SKU"></td><td><select data-cr7-f="lineType" aria-label="${t('cr7LineType')}"><option value="sale" ${l.lineType!=='tester'?'selected':''}>${t('cr7Sale')}</option><option value="tester" ${l.lineType==='tester'?'selected':''}>${t('cr7Tester')}</option></select></td><td><input type="number" min="1" step="1" data-cr7-f="qty" value="${esc(l.qty)}" aria-label="${t('cr7Need')}"></td><td><input type="number" min="0" step="0.01" data-cr7-f="price" value="${esc(l.price)}" ${l.lineType==='tester'?'readonly':''} aria-label="${t('price')}"></td><td><button type="button" class="quiet" data-cr7-rm="${i}" aria-label="×">×</button></td></tr>`;
 showModal(`<form class="dialogbody" id="cr7DraftForm"><div class="between"><div><div class="eyebrow">${t('cr7K_'+cr7Kind(o))} · ${esc(o.id)}</div><h2>${t('cr7D_'+d.docType)}</h2></div><button type="button" data-close>×</button></div>
 <p class="small">${t('cr7DraftNote')}</p><div class="formgrid"><label>${t('cr7Ref')}<input id="cr7Ref" maxlength="80" value="${esc(d.ref||'')}"></label><label>${t('cr7Due')}<input id="cr7DueIn" type="date" value="${esc(d.dueDate||'')}"></label></div>
 <div class="tablewrap"><table class="cr7-draft"><thead><tr><th>SKU</th><th>${t('cr7LineType')}</th><th class="num">${t('cr7Need')}</th><th class="num">${t('price')}</th><th></th></tr></thead><tbody>${d.lines.map(row).join('')}</tbody></table></div>
 <datalist id="cr7SkuList">${opts.map(s=>`<option value="${esc(s)}">`).join('')}</datalist>
 <div class="tools"><button type="button" data-cr7-add="sale">${t('cr7AddLine')}</button><button type="button" data-cr7-add="tester">${t('cr7AddTester')}</button></div>
 <div class="err" id="cr7DraftErr" role="alert"></div>
 <div class="dialogactions">${o.draft?`<button type="button" class="quiet" data-cr7-del>${t('cr7DelDraft')}</button>`:''}<button type="button" data-close>${t('cancel')}</button><button type="button" data-cr7-save>${t('cr7SaveDraft')}</button><button type="button" class="primary" data-cr7-submit>${t('cr7Submit')}</button></div></form>`,'cr7-draft');bindClose()}
function cr7DraftRead(){const f=document.getElementById('cr7DraftForm');if(!f||!cr7Ed)return;cr7Ed.draft.ref=f.querySelector('#cr7Ref').value;cr7Ed.draft.dueDate=f.querySelector('#cr7DueIn').value;
 cr7Ed.draft.lines=[...f.querySelectorAll('[data-cr7-line]')].map(tr=>{const v=k=>tr.querySelector(`[data-cr7-f="${k}"]`).value,lt=v('lineType');return{sku:v('sku').trim(),lineType:lt,qty:Number(v('qty')),price:lt==='tester'?0:Number(v('price'))}})}
document.addEventListener('click',e=>{const f=e.target.closest&&e.target.closest('#cr7DraftForm');if(!f||!cr7Ed)return;const b=e.target.closest('button');if(!b)return;
 if(b.dataset.cr7Add){cr7DraftRead();const last=cr7Ed.draft.lines[cr7Ed.draft.lines.length-1]||{sku:'',price:0};cr7Ed.draft.lines.push({sku:last.sku,qty:1,price:b.dataset.cr7Add==='tester'?0:last.price,lineType:b.dataset.cr7Add});cr7DraftPaint();return}
 if(b.dataset.cr7Rm!=null){cr7DraftRead();cr7Ed.draft.lines.splice(+b.dataset.cr7Rm,1);cr7DraftPaint();return}
 const o=db.orders.find(x=>x.id===cr7Ed.id);if(!o)return;
 if(b.hasAttribute('data-cr7-del')){const r=cr7DraftDelete(o);if(!r.ok)return f.querySelector('#cr7DraftErr').textContent=t(r.error);$('#modal').close();render();cr7Refresh(o.id);return toast(t('cr7DraftDeleted'))}
 if(b.hasAttribute('data-cr7-save')||b.hasAttribute('data-cr7-submit')){cr7DraftRead();const r=cr7DraftSave(o,cr7Ed.draft);if(!r.ok)return f.querySelector('#cr7DraftErr').textContent=t(r.error);$('#modal').close();render();cr7Refresh(o.id);
  if(b.hasAttribute('data-cr7-submit'))return cr7Do(o.id,'cr7Submit');return toast(t('cr7DraftSaved'))}});
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('#cr7DraftForm [data-cr7-f="lineType"]');if(!s||!cr7Ed)return;cr7DraftRead();cr7DraftPaint()});
function cr7ResCell(r){return r.res==='pass'?`<span class="pill ok">${t('cr7Ok')}</span>`:!r.active?`<span class="pill bad">${t('cr7Inactive')}</span>`:r.res==='partial'?`<span class="pill warn">${tp('cr7Part',{a:n(r.avail),b:n(r.need)})}</span>`:`<span class="pill bad">${t('cr7No')}</span>`}
function cr7SubmitModal(id){const o=db.orders.find(x=>x.id===id);if(!o||!o.submit)return;const rows=o.submit.rows||[];
 showModal(`<form class="dialogbody" id="cr7SubmitResult" data-result="${esc(o.submit.result)}"><div class="between"><div><div class="eyebrow">${esc(o.id)} · ${t('cr7K_'+cr7Kind(o))}</div><h2>${t('cr7SubTitle')}</h2></div><button type="button" data-close>×</button></div>
 <p>${t(o.submit.result==='pass'?'cr7SubPass':'cr7SubShort')}</p>
 <div class="tablewrap"><table class="cr7-subrows"><thead><tr><th>SKU</th><th class="num">${t('cr7Need')}</th><th class="num">${t('cr7QFree')}</th><th class="num">${t('cr7Atp')}</th><th>${t('cr7Res')}</th></tr></thead><tbody>${rows.map(r=>`<tr data-cr7-row="${esc(r.sku)}|${r.lineType}" data-res="${r.res}"><td><b>${esc(r.sku)}</b>${r.lineType==='tester'?`<small>${t('cr7Tester')}</small>`:''}</td><td class="num">${n(r.need)}</td><td class="num">${r.quota==null?t('cr7TesterQ'):n(r.quota)}</td><td class="num">${n(r.atp)}</td><td>${cr7ResCell(r)}</td></tr>`).join('')}</tbody></table></div>
 ${o.submit.result!=='pass'?`<div class="tools cr7-opts"><button type="button" class="primary" data-cr7-opt="adjust">${t('cr7OptAdjust')}</button><button type="button" data-cr7-opt="move">${t('cr7OptMove')}</button><button type="button" data-cr7-opt="wait">${t('cr7OptWait')}</button>${cr7CanOverride()?`<button type="button" data-cr7-opt="override">${t('cr7OptOverride')}</button>`:''}</div>${cr7CanOverride()?`<label class="cr7-ovr">${t('cr7OverrideReason')}<input id="cr7OvrReason" maxlength="300"></label>`:''}`:''}
 <div class="err" id="cr7SubErr" role="alert"></div><div class="dialogactions"><button type="button" data-close>${t('close')}</button></div></form>`,'cr7-submit');bindClose()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#cr7SubmitResult [data-cr7-opt]');if(!b)return;const f=b.closest('form'),id=(f.querySelector('.eyebrow')?.textContent||'').split(' · ')[0],o=db.orders.find(x=>x.id===id);if(!o)return;const err=m=>f.querySelector('#cr7SubErr').textContent=t(m),k=b.dataset.cr7Opt;
 if(k==='adjust'){const r=cr7AdjustDraft(o);if(!r.ok)return err(r.error);$('#modal').close();render();return cr7DraftModal(o.id)}
 if(k==='move'){$('#modal').close();return navigate(workCanVisit('allocation')?'allocation':'orders')}
 if(k==='wait'){const r=cr7WaitStock(o);if(!r.ok)return err(r.error);$('#modal').close();render();cr7Refresh(o.id);return toast(t('cr7WaitSet'))}
 if(k==='override'){const r=cr7Override(o,f.querySelector('#cr7OvrReason')?.value);if(!r.ok)return err(r.error);$('#modal').close();render();cr7Refresh(o.id);return toast(t('cr7SubPass'))}});

/* ---------------------------------------------------------------- B6 · orders page: stage tabs + ⚑ · 7-kind filter */
CR4_STAGES.splice(0,CR4_STAGES.length,'s1','s2','s3','s4','s5','s6','closed');
CR4_TABS.splice(0,CR4_TABS.length,'all',...CR4_STAGES,'flag');
cr4OrderStage=function(o){return cr7StageKey(o)};
cr4StageCounts=function(os){const c={all:os.length,flag:0};CR4_STAGES.forEach(s=>c[s]=0);os.forEach(o=>{c[cr7StageKey(o)]++;if(cr7Flags(o).length)c.flag++});return c};
cr4DeliveredToday=function(o){const ts=o.deliveredAt||o.completedAt;return cr7Stage(o)===6&&!!ts&&dateKey(ts)===opsDay()};
cr4OrderRoleTab=function(){return session?.role==='finance'?'s2':session?.role==='warehouse'?'s4':'all'};
const cr7BaseV16=cr4OrderBase;
cr4OrderBase=function(){const s=ofbState('orders'),os=cr7BaseV16();return s.kind&&s.kind!=='all'?os.filter(o=>cr7Kind(o)===s.kind):os};
filteredDetailedOrders=function(){const s=ofbState('orders'),tab=cr4OrderTab();let os=cr4OrderBase();if(tab==='flag')os=os.filter(o=>cr7Flags(o).length);else if(tab!=='all')os=os.filter(o=>cr7StageKey(o)===tab);return ofbSortRows(os,s,CR4_ORDER_SORT)};
const cr7BarV16=ofbBar;
ofbBar=function(cfg){if(cfg&&cfg.id==='orders'&&Array.isArray(cfg.more)&&!cfg.more.some(m=>m.key==='kind'))cfg={...cfg,more:[{key:'kind',label:t('cr7KindF'),opts:[['all',t('all')],...CR7_KINDS.map(k=>[k,t('cr7K_'+k)])]},...cfg.more]};return cr7BarV16(cfg)};
const cr7NavV16=navigate;
navigate=function(v,...rest){if(v==='payments')cr4OrderTabPending='all';else if(v==='shipping')cr4OrderTabPending='s4';return cr7NavV16(v,...rest)};
/* the row step (CR-06 N2): stage 1 → Draft / Submit · stage 2 MT / TT → SO request (until 07d) · stage 4 → ship · delivered → return */
cr6RowSteps=function(){if(!['orders','payments','shipping'].includes(view))return;
 document.querySelectorAll('#page tr').forEach(tr=>{const id=tr.querySelector('[data-order]')?.dataset.order;if(!id||tr.querySelector('[data-cr6-stage]'))return;const o=db.orders.find(x=>x.id===id);if(!o)return;const s=cr7Stage(o),pt=(db.partners.find(x=>x.id===o.partner)||{}).type,plan=orderActionPlan(o);let btn='';
  if(s===1&&/^cr7/.test(plan.action||'')&&plan.allowed)btn=`<button type="button" class="cr4-next" data-cr6-stage="cr7" data-act="${plan.action}" data-id="${esc(id)}">${t(plan.label)}</button>`;
  else if((s===2||s===3)&&['cr7Issue','cr7ReReview'].includes(plan.action)&&plan.allowed)btn=`<button type="button" class="cr4-next" data-cr6-stage="cr7" data-act="${plan.action}" data-id="${esc(id)}">${t(plan.label)}</button>`;   // 07d: no "send SO request" step
  else if(s===4&&workCanVisit('workQueue'))btn=`<button type="button" class="cr4-next" data-cr6-stage="ship" data-id="${esc(id)}">${t('cr6Ship')}</button>`;
  else if(cr6CanReturn(o))btn=`<button type="button" class="cr4-next" data-cr6-stage="return" data-id="${esc(id)}">${t('cr6Return')}</button>`;
  if(!btn)return;const same=/data-cr6-stage="cr7"/.test(btn)&&tr.querySelector('button.cr4-next[data-order]');if(same){same.outerHTML=btn;return}   // the cr7 step replaces the "open the order" button with the same label
  const cell=tr.querySelector('.cr4-next, .c5-wait')?.closest('td')||tr.cells[tr.cells.length-2]||tr.lastElementChild;cell.insertAdjacentHTML('beforeend',btn)})};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cr6-stage="cr7"],[data-cr7-next]');if(!b)return;e.preventDefault();e.stopPropagation();cr7Do(b.dataset.id||b.dataset.cr7Next,b.dataset.act)},true);

/* ---------------------------------------------------------------- B2 · the order page: no payment step / button (the legacy figures stay readable) */
const cr7CommerceV16=commercePage;
commercePage=function(){let h=cr7CommerceV16();if(view==='orders'&&selectedOrderId){h=h.replace(/<label>[^<]*<input id="paymentRefV3"[^>]*><\/label>/g,'').replace(/<button data-flow="pay"[^>]*>[^<]*<\/button>/g,'');
  const lab=esc(t('stepPayment'));h=h.replace(new RegExp('<div class="trace-step[^"]*"><span class="step-circle">[^<]*</span><b>'+lab.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'</b><small>[^<]*</small></div>','g'),'');
  const o=db.orders.find(x=>x.id===selectedOrderId);if(o)h=h.replace('<div class="workspace-topline',`<div class="cr7-ws-state">${cr7StageChip(o)} ${cr7FlagChips(o)}</div><div class="workspace-topline`)}return h};

/* ---------------------------------------------------------------- B7 · order drawer: 6 stages · document set · flags · next step */
function cr7Timeline(o){const s=cr7Stage(o),at=s==='closed'?0:s,d=orderDoc(o),r=cr7SoActive(o),rets=(db.returns||[]).filter(x=>x.orderId===o.id),lab=k=>(t(k)===k?k:t(k)),when=x=>x?fmtDateTime(x):'';
 const st=i=>s==='closed'?(i===1?'done':'next'):i<at||(i===6&&at===6)?'done':i===at?'now':'next';
 const meta=[,`${esc(fmtDateTime(o.time))} · ${esc(lab(o.channel))}${o.draft?' · '+t('cr7D_'+o.draft.docType):''}`,
  o.submit?`${esc(o.submit.result)} · ${esc(when(o.submit.time))}${o.submit.override?' · Override':''}`:cr7LegacyChecked(o)?esc(t('quotaPassed')):esc(t('cr7None')),
  `${r?`<span data-cr6-so-state>${esc(r.id||'')} · ${esc(lab(r.status||''))}</span> · `:''}<span data-cr6-doc>SO ${esc(d?.so||'—')} · IV ${esc(d?.invoice||'—')}${d?.tsNo?' · TS '+esc(d.tsNo):''}</span>`,
  esc(lab(o.ship||'')),`${esc(o.carrier||'')}${o.tracking?' · '+esc(o.tracking):''}`,o.deliveredAt?esc(when(o.deliveredAt)):rets.length?rets.map(x=>`<span data-cr6-ret>${esc(x.id)} · ${esc(lab(x.status||''))}</span>`).join(' '):esc(t('cr7None'))];
 return[1,2,3,4,5,6].map(i=>`<li class="cr6-tl ${st(i)}" data-cr7-step="${i}"><b>${t('st_s'+i)}</b><div>${meta[i]||''}</div></li>`).join('')}
function cr7DocSetHTML(o){const d=orderDoc(o),rets=(db.returns||[]).filter(x=>x.orderId===o.id),cn=rets.map(x=>x.cn||x.creditNo||x.cnNo).filter(Boolean);
 const row=(k,v)=>`<div data-cr7-ds="${k}"><dt>${t('cr7DS_'+k)}</dt><dd>${v||esc(t('cr7None'))}</dd></div>`;
 return`<h3>${t('cr7DocSet')}</h3><dl class="cr7-docset">${row('po',esc((o.draft&&o.draft.ref)||o.externalId||o.id))}${row('draft',o.draft?esc(t('cr7D_'+o.draft.docType))+' · '+n(o.draft.lines.length)+' '+t('skuCount'):'')}${row('doc',d?[d.invoice?'IV '+esc(d.invoice):'',d.so?'SO '+esc(d.so):'',d.tsNo?'TS '+esc(d.tsNo):''].filter(Boolean).join(' · '):'')}${row('track',o.tracking?esc((o.carrier?o.carrier+' · ':'')+o.tracking):'')}${row('cn',cn.map(esc).join(' · '))}</dl>`}
const cr7DrawerV16=cr6OrderHTML;
cr6OrderHTML=function(o,back){let h=cr7DrawerV16(o,back);const s=cr7Stage(o),fl=cr7Flags(o),plan=orderActionPlan(o);
 h=h.replace(/<ol class="cr6-tls">[\s\S]*?<\/ol>/,`${s==='closed'?`<p class="pill bad cr7-closed">${t('cr7Closed')}</p>`:''}<ol class="cr6-tls" data-cr7-tl>${cr7Timeline(o)}</ol>${cr7DocSetHTML(o)}<h3>${t('cr7FlagsH')}</h3><div class="cr7-flags" data-cr7-flags="${fl.join(' ')}">${fl.length?fl.map(k=>`<div class="cr7-flagrow"><button type="button" class="pill warn cr7-flag" data-cr7-flag="${k}">⚑ ${t('cr7Fl_'+k)}</button> <small>${t('cr7Who_'+k)}</small></div>`).join(''):`<small>${t('cr7NoFlag')}</small>`}</div>`);
 const next=plan.action&&plan.allowed&&(/^cr7/.test(plan.action)||plan.action==='fuSO')?`<button type="button" class="primary" data-cr7-next="${esc(o.id)}" data-act="${plan.action}">${t(plan.label)}</button>`:plan.label?`<span class="c5-wait" data-cr7-next-wait>${plan.action?'⏳ ':''}${t(plan.label)}</span>`:'';
 return h.replace('<div class="cr6-acts">',`<h3>${t('cr7Next')}</h3><div class="cr6-acts">${next}`)};

/* ---------------------------------------------------------------- B9 · home: flow strip by stage + ⚑ · My work = my flags */
const cr7HomeV16=homeData;
homeData=function(profile){const D=cr7HomeV16(profile);const os=scopedOrders(),c=cr4StageCounts(os);
 if(D.flow&&D.flow.order)D.flow.order=[...[1,2,3,4,5,6].map(i=>['s'+i,c['s'+i],'orders|s'+i]),['flag',c.flag,'orders|flag']];
 (D.pulse||[]).forEach(x=>{if(x.id==='payCheck'){x.label=t('cr7HmS2');x.value=n(c.s2);x.go='orders|s2'}else if(x.id==='payWait'){x.label=t('cr7HmS1');x.value=n(c.s1);x.go='orders|s1'}});   // the two payment cards become stage cards (B2)
 if(session){const now=Date.now();os.forEach(o=>cr7Flags(o).filter(k=>cr7FlagMine(k,o)).forEach(k=>D.work.push({src:['bookFail','deliveryFail','returning'].includes(k)?'ops':'sales',sev:['short','docStuck','deliveryFail'].includes(k)?0:1,due:(o.submit?.time||o.time)+864e5,title:'⚑ '+t('cr7Fl_'+k),sub:`${o.id} · ${t('cr7Who_'+k)}`,go:`data-hm-order="${esc(o.id)}" data-cr7-work="${k}"`})))}
 return D};

/* ---------------------------------------------------------------- B8 UI · TRCLOUD mock mode + queue on the connections page */
function cr7QueuePanel(){const m=cr7Mock().trcloud,q=(db.cr7Queue||[]).slice(-12).reverse(),canSet=!!session&&['admin','finance','director'].includes(session.role);
 return`<section class="panel" id="cr7Queue"><div class="panelhead"><h2>${t('cr7QTitle')}</h2><span class="pill warn">MOCK</span></div><div class="panelbody"><label>${t('cr7QMode')} <select id="cr7Mode" ${canSet?'':'disabled'}>${CR7_MODES.map(k=>`<option value="${k}" ${m===k?'selected':''}>${t('cr7M_'+k)}</option>`).join('')}</select></label></div>
 <div class="tablewrap"><table><thead><tr><th>${t('cr7QCmd')}</th><th>${t('cr7QKey')}</th><th class="num">${t('cr7QTries')}</th><th>${t('cr7QState')}</th><th></th></tr></thead><tbody>${q.length?q.map(j=>{const o=db.orders.find(x=>x.id===j.orderId);return`<tr data-cr7-job="${esc(j.id)}"><td>${esc(j.cmd)}</td><td><small>${esc(j.key)}</small></td><td class="num">${n(j.tries)}</td><td><span class="pill ${j.status==='done'?'ok':j.status==='stuck'?'bad':'warn'}">${t('cr7QS_'+j.status)}</span>${j.result?' '+esc(j.result.no):j.error?' '+esc(j.error):''}</td><td>${j.status==='stuck'&&o&&cr7CanIssue(o)?`<button type="button" data-cr7-next="${esc(o.id)}" data-act="cr7Resend">${t('cr7Resend')}</button>`:''}</td></tr>`}).join(''):`<tr><td colspan="5" class="empty">${t('cr7QEmpty')}</td></tr>`}</tbody></table></div></section>`}
const cr7ConnV16=cr6ConnectionsPage;
cr6ConnectionsPage=function(){return cr7ConnV16()+cr7QueuePanel()};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='cr7Mode'){const r=cr7SetMode(e.target.value);toast(r.ok?t('cr7ModeSaved'):t(r.error));render()}});

/* ---------------------------------------------------------------- migration on every data set (fresh demo · reset · old storage) */
const cr7RenderV16=render;
render=function(...a){try{cr7MigrateIfNeeded()}catch(e){console.warn('cr7Migrate',e)}return cr7RenderV16(...a)};
