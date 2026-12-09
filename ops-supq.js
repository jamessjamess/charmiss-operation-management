/* ops-supq.js — v1.9.1 · "งาน Supply" = 10 exception work queues + the planning group (asked 4 Dec 2026 · Document/Wireframe - Charmiss Ops Full)
   Menu: งาน Supply (คลังและการผลิต · สินค้าฝากขาย · การขายและ Quota · ข้อมูลสินค้า → 10 queues with a badge: open rows, red when a high-urgency row is open)
         การวางแผน (ผู้บริหาร / Planner): ภาพรวมสำหรับผู้บริหาร · การวิเคราะห์ (Planner) hub · สต็อกรวม · สต็อกคลังและเบิกสินค้า · PO Supplier และ CN · รอบ S&OP และ Action log
         (Consignment · Expiry · Replenishment · Quota vs Actual leave the menu and open from the analysis hub, the queues and SKU links)
   One queue page: title → action · why · proposed owner · KPI (ค้างอยู่ · เร่งด่วนสูง · มูลค่าความเสี่ยง) · table (ความเร่งด่วน · สินค้า / ตำแหน่ง · สถานการณ์ ·
   ข้อเสนอ · กำหนดเสร็จ · ดำเนินการ / ไม่ดำเนินการ / มอบหมาย) · row → drawer with meters. Closed rows stay faded for 7 days.
   Single source of truth: every row IS an item of the S&OP action log (db.sopActions, supply-sop.js) — the queues are views of it, so an action taken here
   shows in "รอบ S&OP และ Action log" and the other way round. New conditions (excess · late PO · PO without ETA · count gap · quota gap · status review ·
   returned stock near expiry) are added to sopConditions(); their numbers come from the same Calc model as the planning pages (nothing typed by hand). */
Object.assign(dict.th,{navSWork:'งาน Supply',navPlan:'การวางแผน (ผู้บริหาร / Planner)',sqG_wh:'คลังและการผลิต',sqG_cs:'สินค้าฝากขาย',sqG_sell:'การขายและ Quota',sqG_data:'ข้อมูลสินค้า',
 sqShort:'Stock-out Risk',sqExcess:'Over Stock Risk',sqLate:'ของเข้าล่าช้า',sqConsLow:'ฝากขายใกล้หมด',sqConsAged:'ฝากขายค้างนาน',sqCount:'ตรวจนับไม่ตรง',sqExpiry:'Near Expiry',sqQuota:'Quota ไม่สมดุล',sqData:'ข้อมูลไม่ครบ',sqReview:'ทบทวนสถานะสินค้า',
 supAnalysis:'การวิเคราะห์ (Planner)',supOverview:'ภาพรวมสำหรับผู้บริหาร',supStock:'สต็อกรวม (คลัง + ฝากขาย)',supCalendar:'PO Supplier และ CN',supSop:'รอบ S&OP และ Action log',
 sqT_sqShort:'Stock-out Risk → สั่งผลิต / เร่งรัด PO',sqT_sqExcess:'Over Stock Risk → ปรับลด / เลื่อน PO · เร่งระบาย',sqT_sqLate:'สินค้าเข้าล่าช้า → ประสานงาน Supplier',sqT_sqConsLow:'สินค้าฝากขายใกล้หมด → เติมสินค้า',
 sqT_sqConsAged:'สินค้าฝากขายค้างนาน → เรียกคืน / โอนย้าย',sqT_sqCount:'ผลตรวจนับไม่ตรงกับระบบ → ตรวจสอบ / ปรับยอด',sqT_sqExpiry:'Near Expiry → เร่งระบาย',sqT_sqQuota:'Quota ไม่เพียงพอ / ใช้ไม่ทัน → โยก Quota',
 sqT_sqData:'ข้อมูลไม่ครบถ้วน → แก้ไขข้อมูล',sqT_sqReview:'ทบทวนสถานะสินค้า',
 sqW_sqShort:'สต็อกคงเหลือรวมสินค้าที่กำลังเข้า ไม่เพียงพอต่อการขายจนกว่าสินค้าล็อตใหม่จะเข้าคลัง',sqW_sqExcess:'สต็อกรวมสินค้าที่กำลังเข้า รองรับการขายเกินเกณฑ์ {d} วัน ทำให้เงินทุนจมและเสี่ยงต่อการหมดอายุ',
 sqW_sqLate:'PO เลยกำหนดวันเข้าคลัง หรือ Supplier แจ้งเลื่อน ETA',sqW_sqConsLow:'สาขาของคู่ค้ามีสินค้าไม่ครบ (In-stock ต่ำ) · ไม่ได้เติมของตามรอบ · ของหมดแต่ยังขายอยู่',
 sqW_sqConsAged:'สินค้าที่คู่ค้าขายได้ช้า ของคงเหลือเกินเกณฑ์ (WOS สูง) หรือส่งเข้ามากกว่าขายออกต่อเนื่อง',sqW_sqCount:'ยอดตรวจนับจริงที่คู่ค้าแตกต่างจากระบบเกิน {p}%',
 sqW_sqExpiry:'ล็อตที่จำหน่ายไม่ทันวันขายได้สุดท้าย รวมถึงสินค้ารับคืนสภาพดีที่อายุคงเหลือน้อย',sqW_sqQuota:'Quota ไม่พอขาย (ต่ำกว่า {lo}% ของยอดขายคาด) หรือใช้ไม่ทัน (เกิน {hi}%) ที่ส่วนต่างตั้งแต่ ฿{v} · และข้อเสนอ Quota ที่รออนุมัติ',
 sqW_sqData:'ข้อมูลที่ขาดหายทำให้ตัวเลขในรายการงานอื่นคลาดเคลื่อน (Sales Out ค้าง · PO ไม่มี ETA)',sqW_sqReview:'สินค้าใหม่ครบกำหนดทบทวน · ยอดขายลดลงต่อเนื่อง · ไม่มียอดขาย {w} สัปดาห์',
 sqOwner:'ผู้รับผิดชอบ (เสนอ): {r}',sqK_open:'ค้างอยู่',sqK_hot:'เร่งด่วนสูง',sqK_val:'มูลค่าความเสี่ยง',
 sqC_urg:'ความเร่งด่วน',sqC_item:'สินค้า / ตำแหน่ง',sqC_what:'สถานการณ์',sqC_act:'ข้อเสนอ',sqC_due:'กำหนดเสร็จ',sqU_high:'เร่งด่วนสูง',sqU_medium:'เร่งด่วน',sqU_low:'เฝ้าติดตาม',
 sqDo:'ดำเนินการ',sqNo:'ไม่ดำเนินการ',sqAssign:'มอบหมาย',sqDone:'ดำเนินการแล้ว',sqDropped:'ไม่ดำเนินการ',sqRisk:'มูลค่าความเสี่ยง ฿{v}',sqQty:'จำนวน {n}',sqToday:'วันนี้',sqOver:'เลยกำหนด {n} วัน',sqIn:'ภายใน {d}',
 sqEmpty:'ไม่มีงานค้างในคิวนี้',sqRO:'ดูอย่างเดียว · ผู้รับผิดชอบ {o}',sqLogNote:'ทุกแถวคือรายการใน "รอบ S&OP และ Action log" — ทำที่นี่หรือที่นั่นก็ตรงกัน',sqOpenLog:'เปิด Action log',sqMore:'แสดงอีก {n} รายการ',
 sqDoneT:'บันทึกการดำเนินการใน Action log แล้ว',sqNoT:'บันทึกการไม่ดำเนินการแล้ว',sqAsT:'มอบหมายงานแล้ว · ผู้รับผิดชอบเห็นงานในคิวของตน',sqNoH:'ไม่ดำเนินการ',sqNoR1:'ข้อมูลไม่ถูกต้อง',sqNoR2:'ดำเนินการนอกระบบแล้ว',sqNoR3:'ไม่คุ้มค่าในการดำเนินการ',sqNoR4:'เลื่อนไปรอบถัดไป',
 sqWhyReq:'เหตุผล (บังคับ)',sqNoMore:'รายละเอียดเพิ่มเติม (ไม่บังคับ)',sqNoOk:'ยืนยันไม่ดำเนินการ',sqAsH:'มอบหมายงาน',sqAsWho:'ผู้รับผิดชอบ',sqAsDue:'กำหนดเสร็จ',sqAsOk:'มอบหมาย',sqCancel:'ยกเลิก',sqWhy:'เหตุผล',sqProp:'ข้อเสนอ',
 sqLinkPage:'ดูหน้าวิเคราะห์',sqLink360:'SKU 360',sqPoEdit:'แก้ ETA / สถานะ PO',sqBadDue:'กำหนดเสร็จต้องไม่ก่อนวันนี้',sqAssignEv:'งาน Supply: มอบหมาย',sqBadgeHot:'เร่งด่วนสูง {n} รายการ',sopS_assign:'มอบหมาย',
 sqHubSub:'กราฟและตารางวิเคราะห์รวมไว้ที่นี่ — งานประจำวันอยู่ในเมนู "งาน Supply"',sqOpen:'เปิด',sqS360:'เลือก SKU เพื่อดูภาพรวม (มีกราฟสำหรับผู้ที่ต้องการรายละเอียด)',
 sqHealth:'ความคืบหน้าของงาน Supply',sqHealthSub:'ตัวเลขเดียวกับหน้างาน Supply · กดชื่อคิวเพื่อเปิด',sqHQ:'รายการงาน',sqHOwn:'ผู้รับผิดชอบ (เสนอ)',
 sopT_excess:'สต็อกเกินในคลัง',sopT_poLate:'ของเข้าล่าช้า',sopT_poNoEta:'PO ไม่มี ETA',sopT_count:'ตรวจนับไม่ตรง',sopT_quota:'Quota ไม่สมดุล',sopT_review:'ทบทวนสถานะสินค้า',sopT_rma:'สินค้ารับคืนใกล้หมดอายุ',sopT_trend:'ยอดขายลดลงต่อเนื่อง'});
Object.assign(dict.en,{navSWork:'SUPPLY WORK',navPlan:'PLANNING (MANAGEMENT / PLANNER)',sqG_wh:'Warehouse & production',sqG_cs:'Consignment',sqG_sell:'Sales & quota',sqG_data:'Product data',
 sqShort:'Stock-out Risk',sqExcess:'Over Stock Risk',sqLate:'Late inbound',sqConsLow:'Low consignment stock',sqConsAged:'Slow consignment stock',sqCount:'Count variance',sqExpiry:'Near Expiry',sqQuota:'Quota imbalance',sqData:'Incomplete data',sqReview:'Product status review',
 supAnalysis:'Analysis (Planner)',supOverview:'Management overview',supStock:'Total stock (warehouse + consignment)',supCalendar:'Supplier POs & CN',supSop:'S&OP cycle & action log',
 sqT_sqShort:'Stock-out Risk → produce / expedite PO',sqT_sqExcess:'Over Stock Risk → reduce / defer PO · sell faster',sqT_sqLate:'Late inbound → follow up with the supplier',sqT_sqConsLow:'Low consignment stock → replenish',
 sqT_sqConsAged:'Slow consignment stock → recall / transfer',sqT_sqCount:'Count variance → investigate / adjust',sqT_sqExpiry:'Near Expiry → sell faster',sqT_sqQuota:'Quota short / underused → reallocate',
 sqT_sqData:'Incomplete data → correct it',sqT_sqReview:'Product status review',
 sqW_sqShort:'On-hand plus inbound stock will not cover sales until the next lot arrives',sqW_sqExcess:'Stock plus inbound covers more than {d} days, tying up cash and raising expiry risk',
 sqW_sqLate:'The PO is past its due date or the supplier moved the ETA',sqW_sqConsLow:'Partner branches are missing stock (low in-stock) · not replenished on cycle · out of stock while still selling',
 sqW_sqConsAged:'Slow partner sell-through: weeks of stock above the limit, or sell-in above sell-out for weeks',sqW_sqCount:'The physical count at the partner differs from the system by more than {p}%',
 sqW_sqExpiry:'Lots that will not sell before their last sale date, and good returned stock with short remaining life',sqW_sqQuota:'Quota short of expected sales (under {lo}%) or not used in time (over {hi}%) with a gap of ฿{v} or more · and quota proposals waiting',
 sqW_sqData:'Missing data distorts the figures in the other queues (stale Sales Out · PO without ETA)',sqW_sqReview:'New products due for review · sales falling for months · no sales for {w} weeks',
 sqOwner:'Proposed owner: {r}',sqK_open:'Open',sqK_hot:'High urgency',sqK_val:'Value at risk',
 sqC_urg:'Urgency',sqC_item:'Product / location',sqC_what:'Situation',sqC_act:'Recommendation',sqC_due:'Due',sqU_high:'High',sqU_medium:'Urgent',sqU_low:'Watch',
 sqDo:'Act',sqNo:'Decline',sqAssign:'Assign',sqDone:'Done',sqDropped:'Declined',sqRisk:'Value at risk ฿{v}',sqQty:'Qty {n}',sqToday:'Today',sqOver:'{n} days overdue',sqIn:'By {d}',
 sqEmpty:'Nothing open in this queue',sqRO:'Read-only · owner {o}',sqLogNote:'Every row is an item of "S&OP cycle & action log" — work it here or there, both stay the same',sqOpenLog:'Open the action log',sqMore:'Show {n} more',
 sqDoneT:'Action recorded in the action log',sqNoT:'Decline recorded',sqAsT:'Assigned · the owner sees it in their queue',sqNoH:'Decline',sqNoR1:'The data is wrong',sqNoR2:'Handled outside the system',sqNoR3:'Not worth doing',sqNoR4:'Deferred to the next cycle',
 sqWhyReq:'Reason (required)',sqNoMore:'More detail (optional)',sqNoOk:'Confirm decline',sqAsH:'Assign',sqAsWho:'Owner',sqAsDue:'Due',sqAsOk:'Assign',sqCancel:'Cancel',sqWhy:'Reason',sqProp:'Recommendation',
 sqLinkPage:'Open the analysis page',sqLink360:'SKU 360',sqPoEdit:'Change ETA / PO status',sqBadDue:'The due date cannot be before today',sqAssignEv:'Supply work: assigned',sqBadgeHot:'{n} high urgency',sopS_assign:'Assigned',
 sqHubSub:'The charts and analysis tables live here — daily work is in "Supply work"',sqOpen:'Open',sqS360:'Pick a SKU for its overview (charts for those who need detail)',
 sqHealth:'Supply work follow-through',sqHealthSub:'The same figures as the Supply work pages · click a queue to open it',sqHQ:'Queue',sqHOwn:'Owner (proposed)',
 sopT_excess:'Excess warehouse stock',sopT_poLate:'Late inbound',sopT_poNoEta:'PO without ETA',sopT_count:'Count variance',sopT_quota:'Quota imbalance',sopT_review:'Product status review',sopT_rma:'Returned stock near expiry',sopT_trend:'Sales falling'});

/* ---------------------------------------------------------------- the queues: group · S&OP action types · proposed owner · host roles that open it */
const SQ_GROUPS=[['stock',['sqStock','sqCount']],['sell',['sqExpiry','sqQuota']],['data',['sqData','sqReview']]];   // v1.9.3: the 5 stock queues are one page (sqStock)
const SQ_DEF={
 sqShort:{types:['stockout','reorder'],own:['Planner','Planner'],roles:['planner'],icon:'⚠',link:'supStock'},
 sqExcess:{types:['excess'],own:['Planner · Sales Manager','Planner · Sales Manager'],roles:['planner','manager'],icon:'▤',link:'supStock'},
 sqLate:{types:['poLate'],own:['Planner · จัดซื้อ','Planner · Purchasing'],roles:['planner'],ro:['warehouse'],icon:'⏱',link:'supCalendar'},
 sqConsLow:{types:['ew_instock','ew_rgap','ew_dist'],own:['Sales MT · Sales Manager','Sales MT · Sales Manager'],roles:['manager'],icon:'◔',link:'supConsign'},
 sqConsAged:{types:['ew_wos','ew_accum','ew_swing'],own:['Sales MT · Sales Manager','Sales MT · Sales Manager'],roles:['manager'],icon:'⌛',link:'supConsign'},
 sqCount:{types:['count'],own:['Sales MT · Admin','Sales MT · Admin'],roles:['manager'],icon:'≠',link:'supConsign'},
 sqExpiry:{types:['expiry','rma'],own:['Sales Manager · Planner','Sales Manager · Planner'],roles:['manager','planner'],ro:['warehouse'],icon:'⏳',link:'supExpiry'},
 sqQuota:{types:['quota','proposal'],own:['Sales Manager','Sales Manager'],roles:['manager'],icon:'⇄',link:'supQuota'},
 sqData:{types:['data','poNoEta'],own:['Admin · Planner','Admin · Planner'],roles:['planner','manager'],icon:'ⓘ',link:'supIntake'},
 sqReview:{types:['review','trend'],own:['Planner · หัวหน้า Marcom','Planner · Marcom Lead'],roles:['planner'],icon:'↻',link:'supStock'}};
const SQ_VIEWS=Object.keys(SQ_DEF),SQ_HUB=['supStock','supConsign','supExpiry','supCalendar','supReplen','supQuota'],SQ_MENU_HIDE=['supConsign','supExpiry','supReplen','supQuota'];
const SQ_NAV=['sqStock','sqCount','sqExpiry','sqQuota','sqData','sqReview'];   // v1.9.3 menu
const sqNavCan=v=>v==='sqStock'?sqsCan():sqCan(v);
const SQ_CNT_OK=2,SQ_QUOTA_MIN=10000,SQ_NOSALE_W=8,SQ_PAGE=25,SQ_KEEP_DAYS=7;   // count tolerance % (= consign page) · quota gap ฿ worth a row · weeks without sales · rows before "show more" · closed rows kept faded
const SQ_OPEN=a=>a.status==='open'||a.status==='ack',SQ_SEV={high:0,medium:1,low:2};
const sqL=(th,en)=>lang==='en'?en:th;
const sqQueueOf=type=>SQ_VIEWS.find(v=>SQ_DEF[v].types.includes(type))||'';
const sqOwnTxt=v=>sqL(...SQ_DEF[v].own);
const sqMoneyOk=()=>!(typeof money==='function'&&money(1)==='—');   // Warehouse sees no money (host rule)
const sqBaht=v=>sqMoneyOk()?'฿'+n(Math.round(v||0)):'—';

/* ---------------------------------------------------------------- who opens what (the analysis page behind the queue is the gate) */
let sqNavHide=false;const sqSupVisitRaw=supCanVisit;
supCanVisit=function(v){if(sqNavHide&&SQ_MENU_HIDE.includes(v))return false;return sqSupVisitRaw(v)};   // the 4 hub pages leave the menu only
function sqCan(v){const D=SQ_DEF[v];if(!session||!D||!workIdentityValid()||typeof fuCan!=='function'||!fuCan('supply.view'))return false;const r=session.role;
 if(['director','ceo','admin','planner'].includes(r))return true;if(r==='manager')return D.roles.includes('manager')&&sqSupVisitRaw(D.link);return(D.ro||[]).includes(r)&&sqSupVisitRaw(D.link)}
function sqHubCan(){return!!session&&SQ_HUB.some(v=>sqSupVisitRaw(v))}
/** a row: everything the S&OP log shows the account + company-wide rows (no channel) read-only + read-only roles see all */
function sqVisible(a){if(!session||!fuCan('supply.view'))return false;if(sopVisible(a))return true;if(['ceo','admin','finance','warehouse'].includes(session.role))return true;return!a.ch}
function sqRows(v){const T=SQ_DEF[v].types,keep=Date.now()-SQ_KEEP_DAYS*864e5;return sopActs().filter(a=>T.includes(a.type)&&sqVisible(a)&&(SQ_OPEN(a)||(a.closedAt||0)>=keep))}
function sqSort(L){return L.sort((a,b)=>(SQ_OPEN(b)-SQ_OPEN(a))||(SQ_SEV[a.sev]-SQ_SEV[b.sev])||(a.due-b.due))}
function sqCount(v){const o=sqRows(v).filter(SQ_OPEN);return{n:o.length,hot:o.filter(a=>a.sev==='high').length}}

/* ---------------------------------------------------------------- one model for the conditions and the row details (every account, the latest AS OF) */
let sqX={key:'',X:null};
function sqCountRows(A,as){const DB=A.DB,list=(A.raw&&A.raw.consign_count)||[],last=new Map();   // = countRows in supply/pages/consign.js (private there)
 for(const r of list){const i=DB.skuIdx.get(String(r.sku||'').trim()),j=DB.accIdx.get(String(r.account_id||'').trim()),d=Calc.dn(r.date),q=Number(r.qty);
  if(i==null||j==null||d==null||!isFinite(q)||d>as)continue;const k=i+'|'+j,p=last.get(k);if(!p||d>=p.d)last.set(k,{i,j,d,qty:q})}
 return[...last.values()].map(c=>{const s=DB.skus[c.i],a=DB.accounts[c.j],calc=Math.round(Calc.stockAt(DB,c.i,c.d+1).cons[c.j]),diff=c.qty-calc,pct=calc>0?diff/calc*100:(diff===0?0:null);
  return Object.assign(c,{sku:s.sku,accId:a.account_id,ch:a.channel,calc,diff,pct,diffV:diff*(s.unit_cost||0)})})}
function sqCtx(){if(!session||!supReady())return null;const A=Supply.App,key=A.feedKey+'|'+JSON.stringify(A.S);if(sqX.key===key&&sqX.X)return sqX.X;
 const DB=A.DB,S=A.S,as=Supply.defaultAsOf(),M=Calc.computeModel(DB,{asDn:as,view:'W',ch:[],acc:[],brand:[],cat:[],q:'',rr:S.rrBasis||'L4W',h:3},S,{});
 const X={as,M,DB,S,E:Calc.earlyWarnOf(DB,M.rows,as,M.mask,S),C:Calc.consignmentOf(DB,M.rows,as,M.period,M.mask,S),I:Calc.inboundOf(DB,M),Q:Calc.quotaOf(DB,M,3)};
 X.row=new Map(M.rows.map(r=>[r.sku,r]));X.alert=new Map(X.E.alerts.map(a=>['ew|'+a.key,a]));X.ewPair=new Map((X.E.pairs||[]).map(p=>[p.i+'|'+p.j,p]));X.cPair=new Map((X.C.pairs||[]).map(p=>[p.i+'|'+p.j,p]));
 X.q=new Map(X.Q.pairs.map(p=>[p.sku+'|'+p.accId,p]));X.po=new Map(X.I.po.filter(p=>p.type==='po').map(p=>[p.no,p]));X.cnt=sqCountRows(A,as);X.cntBy=new Map(X.cnt.map(c=>[c.sku+'|'+c.accId,c]));
 sqX={key,X};return X}
function sqNoSale(X,r,N){const DB=X.DB;try{const wE=Math.max(0,Math.min(DB.wk(X.as),DB.nWeeks)),w0=Math.max(0,wE-N);if(wE-w0<N)return false;return DB.accounts.every((a,j)=>DB.cumSO[r.i][j][wE]-DB.cumSO[r.i][j][w0]<=0)}catch(e){return false}}

/* ---------------------------------------------------------------- the new conditions (raised, kept and flagged "condition gone" by sopSync as before) */
const sqCondBefore=sopConditions;
sopConditions=function(){const R=sqCondBefore(),X=sqCtx();if(!X)return R;const S=X.S,DB=X.DB,out=R.list,thr=S.overstockDoc||180;
 for(const r of X.M.rows){
  if(r.status==='overstock')out.push({key:'excess|'+r.sku,type:'excess',sev:(!isFinite(r.doc)||r.doc>thr*2)?'high':'medium',sku:r.sku,acc:'',ch:'',link:'supStock',val:isFinite(r.doc)?Math.round(r.doc):null,thr});
  if(r.skuStatus==='NPD'&&r.cls&&r.cls.group&&r.cls.group!=='N')out.push({key:'review|npd|'+r.sku,type:'review',sev:'low',sku:r.sku,acc:'',ch:'',link:'supStock',val:r.cls.hist??null});
  else if(r.skuStatus==='Active'&&r.totalAll>0&&sqNoSale(X,r,SQ_NOSALE_W))out.push({key:'review|nosale|'+r.sku,type:'review',sev:'medium',sku:r.sku,acc:'',ch:'',link:'supStock',val:SQ_NOSALE_W});
 }
 for(const p of X.po.values())if(p.open&&p.eta!=null&&(p.late>0||p.status==='Delayed')){const r=X.row.get(p.sku),hot=p.late>0||(!!r&&['stockout','reorder'].includes(r.status));
  out.push({key:'poLate|'+p.no,type:'poLate',sev:hot?'high':'medium',sku:p.sku,acc:'',ch:'',link:'supCalendar',val:p.late,ref:p.no})}
 DB.po.forEach((L,i)=>(L||[]).forEach(p=>{if(p.eta==null&&p.status!=='Cancelled'&&p.rec==null)out.push({key:'poNoEta|'+p.po_no,type:'poNoEta',sev:'medium',sku:DB.skus[i].sku,acc:'',ch:'',link:'supCalendar',ref:p.po_no})}));
 for(const c of X.cnt){const a=c.pct==null?Infinity:Math.abs(c.pct);if(a<=SQ_CNT_OK)continue;
  out.push({key:'count|'+c.sku+'|'+c.accId,type:'count',sev:a>10?'high':a>5?'medium':'low',sku:c.sku,acc:c.accId,ch:c.ch,link:'supConsign',val:c.pct==null?null:Math.round(c.pct*10)/10})}
 for(const p of X.Q.pairs){if((p.cls!=='over'&&p.cls!=='under')||!(p.quota>0))continue;const gapV=Math.abs(p.expected-p.quota)*(p.cost||0);if(gapV<SQ_QUOTA_MIN)continue;
  out.push({key:'quota|'+p.sku+'|'+p.accId,type:'quota',sev:p.cls==='under'?(p.fit<50?'high':'medium'):(p.fit>200?'medium':'low'),sku:p.sku,acc:p.accId,ch:p.channel||'',link:'supQuota',val:Math.round(p.fit)})}
 const win=S.expiryWindow||180,now=Date.now();
 (db.returns||[]).forEach(T=>{if(!['inspected','credited'].includes(T.status))return;const pt=typeof partner==='function'?partner(T.partner):null,ch=pt?({MT:'MT',TT:'TT',EC:'ECOM',ECOM:'ECOM',Ecom:'ECOM'}[pt.type]||''):'';
  (T.lines||[]).forEach(l=>{if(!(+l.good>0)||!l.expiry)return;const d=(new Date(l.expiry).getTime()-now)/864e5;if(!isFinite(d)||d>win)return;
   out.push({key:'rma|'+T.id+'|'+l.sku,type:'rma',sev:d<60?'high':'medium',sku:String(l.sku),acc:'',ch,link:'returns',val:Math.round(d),ref:T.id})})});
 return R};
const sqValBefore=sopValTxt;
sopValTxt=function(a){const v=a.val;switch(a.type){case'excess':return v==null?'∞':n(v)+sqL(' วัน',' days');case'poLate':return v>0?tp('sqOver',{n:v}):sqL('เลื่อน ETA','ETA moved');
 case'count':return v==null?'':(v>0?'+':'')+n(v)+'%';case'quota':return v==null?'':n(v)+'%';case'review':return v==null?'':n(v)+' wk';case'rma':return v==null?'':n(v)+sqL(' วัน',' days');default:return sqValBefore(a)}};

/* ---------------------------------------------------------------- what one row says: name · location · situation · recommendation · qty · value · meters */
function sqSkuName(sku){const DB=Supply.App.DB;if(DB&&DB.skuIdx&&DB.skuIdx.has(sku))return DB.skus[DB.skuIdx.get(sku)].name;try{return(typeof product==='function'&&product(sku)?.name)||''}catch(e){return''}}
function sqInfo(a,X){const DB=X?X.DB:Supply.App.DB,S=Supply.App.S||{},r=X&&a.sku?X.row.get(a.sku):null,accName=id=>{if(!id||!DB)return'';const j=DB.accIdx.get(id);return j==null?id:DB.accounts[j].name};
 const I={name:r?r.name:(sqSkuName(a.sku)||accName(a.acc)||t('sopT_'+a.type)),loc:accName(a.acc)||sqL('ทุกช่องทาง','All channels'),what:t('sopT_'+a.type),act:'',qty:'',val:0,meters:[],txt:'',po:''};
 if(!X)return I;
 const N=x=>x==null?'—':isFinite(x)?n(Math.round(x)):'∞',wk=x=>(x==null||!isFinite(x)?'∞':n(Math.round(x*10)/10))+sqL(' สัปดาห์',' wk'),mx=(...v)=>Math.max(1,...v.filter(x=>x!=null&&isFinite(x)))*1.2;
 try{switch(a.type){
  case'stockout':case'reorder':{if(!r)break;const left=isFinite(r.stockoutDn)?Math.max(0,r.stockoutDn-X.as):null,lt=Math.round(r.lt||0),ob=r.orderByDn-X.as;
   I.what=a.type==='stockout'?sqL(`สต็อกจะหมดใน ${N(left)} วัน · รอบการผลิต ${n(lt)} วัน`,`Stock runs out in ${N(left)} days · lead time ${n(lt)} days`)
    :ob<0?sqL(`เลยกำหนดวันสั่งผลิต ${n(-ob)} วัน · สต็อกจะหมดใน ${N(left)} วัน`,`Order date passed ${n(-ob)} days ago · runs out in ${N(left)} days`):sqL(`ต้องสั่งผลิตภายใน ${actDate(r.orderByDn)} · สต็อกจะหมดใน ${N(left)} วัน`,`Order by ${actDate(r.orderByDn)} · runs out in ${N(left)} days`);
   if(r.openPO>0){I.act=sqL('เร่งรัด PO ที่มีอยู่','Expedite the open PO');I.txt=sqL(`PO ค้างรับ ${n(r.openPO)} ชิ้น`,`Open PO ${n(r.openPO)} units`)}else{I.act=sqL('สั่งผลิต','Place a production order');if(r.suggestedQty>0)I.qty=n(r.suggestedQty)}
   I.val=r.lostSelH||0;const m=mx(left,lt,30);I.meters=[[sqL('สต็อกรองรับการขาย (วัน)','Days of cover'),left,m,left!=null&&left<lt],[sqL('ระยะเวลารอสินค้าล็อตใหม่ (วัน)','Days until new supply'),lt,m,false]];
   I.txt=[I.txt,sqL(`คลัง ${N(r.wh)} · ฝากขาย ${N(r.consAll)} · ขายเฉลี่ย ${N((r.rrTot||0)*7)} ชิ้น/สัปดาห์`,`Warehouse ${N(r.wh)} · consignment ${N(r.consAll)} · selling ${N((r.rrTot||0)*7)} units/week`)].filter(Boolean).join(' · ');break}
  case'excess':{if(!r)break;const thr=S.overstockDoc||180,q=Math.max(0,Math.round(r.totalAll-(r.rrTot||0)*thr));
   I.what=(isFinite(r.doc)?sqL(`รองรับการขายได้ ${N(r.doc)} วัน (เกณฑ์ ${n(thr)} วัน)`,`${N(r.doc)} days of cover (limit ${n(thr)})`):sqL('มีสต็อกแต่ไม่มียอดขาย','Stock with no sales'))+(r.openPO>0?sqL(` · PO กำลังเข้า ${n(r.openPO)} ชิ้น`,` · ${n(r.openPO)} inbound`):'');
   I.loc=r.openPO>0?sqL('คลัง + ฝากขาย + PO กำลังเข้า','Warehouse + consignment + inbound PO'):sqL('คลัง + ฝากขาย','Warehouse + consignment');
   const k=r.action&&r.action.key;I.act=r.openPO>0?sqL('ขอ Supplier แบ่งส่ง / เลื่อน PO','Ask the supplier to split / defer the PO'):k==='act_cn'?sqL('ดึงคืนจากคู่ค้าที่ขายช้า','Recall from slow accounts'):(k==='act_clear'||k==='act_clearance')?sqL('ระบายสต็อก (Clearance)','Clear the stock'):sqL('จัดโปรโมชัน / Bundle','Run a promotion / bundle');
   I.qty=r.openPO>0?sqL(`เลื่อน ${n(Math.min(r.openPO,q))}`,`Defer ${n(Math.min(r.openPO,q))}`):(q?n(q):'');I.val=q*(r.cost||0);const m=mx(r.doc,thr);I.meters=[[sqL('สต็อกรองรับการขาย (วัน)','Days of cover'),r.doc,m,true],[sqL('เกณฑ์สูงสุด (วัน)','Limit (days)'),thr,m,false]];
   I.txt=sqL(`คลัง ${N(r.wh)} · ฝากขาย ${N(r.consAll)} · ขายเฉลี่ย ${N((r.rrTot||0)*7)} ชิ้น/สัปดาห์`,`Warehouse ${N(r.wh)} · consignment ${N(r.consAll)} · selling ${N((r.rrTot||0)*7)} units/week`);break}
  case'poLate':case'poNoEta':{const p=X.po.get(a.ref);I.po=a.ref;I.loc=a.ref+(p&&p.supplier?' · '+p.supplier:'');
   if(a.type==='poNoEta'){I.what=sqL(`PO ${a.ref} ยังไม่มีวันเข้าคลัง (ETA)`,`PO ${a.ref} has no ETA`);I.act=sqL('ใส่ ETA ใน PO Supplier','Enter the ETA on the supplier PO');break}
   if(!p)break;I.what=p.late>0?sqL(`ETA ${actDate(p.eta)} ยังไม่เข้าคลัง · ${n(p.qty)} ชิ้น`,`ETA ${actDate(p.eta)} not received · ${n(p.qty)} units`):sqL(`Supplier แจ้งเลื่อน · ETA ${actDate(p.eta)} · ${n(p.qty)} ชิ้น`,`Supplier delay · ETA ${actDate(p.eta)} · ${n(p.qty)} units`);
   I.act=sqL('ประสานงาน Supplier · ปรับปรุง ETA','Contact the supplier · update the ETA');I.val=p.value||0;if(p.late>0)I.meters=[[sqL('เลยกำหนด (วัน)','Days overdue'),p.late,mx(p.late,30),true]];
   I.txt=r&&['stockout','reorder'].includes(r.status)?sqL('SKU นี้อยู่ในคิวใกล้ขาดสต็อก — ของเข้าช้าทำให้ขาดเร็วขึ้น','This SKU is in the stock-out queue — a late PO makes it worse'):r?sqL(`สต็อกรองรับการขาย ${N(r.doc)} วัน`,`${N(r.doc)} days of cover`):'';break}
  case'ew_instock':case'ew_rgap':case'ew_dist':case'ew_wos':case'ew_accum':case'ew_swing':{
   const al=X.alert.get(a.key),v=al?al.val:a.val,th=al?al.thr:a.thr,j=DB.accIdx.get(a.acc),ep=r&&j!=null?X.ewPair.get(r.i+'|'+j):null,cp=r&&j!=null?X.cPair.get(r.i+'|'+j):null;
   const cyc=typeof Calc.replenCycle==='function'?Calc.replenCycle(S,a.acc):(S.replenCycleW||2),refill=ep&&ep.so4>0?Math.max(0,Math.round(ep.so4/4*cyc-(ep.rem||0))):0,rc=cp&&cp.recall;
   if(['ew_instock','ew_rgap','ew_dist'].includes(a.type)){
    I.what=a.type==='ew_instock'?sqL(`In-stock ${N(v)}% ใน 13 สัปดาห์ (เกณฑ์ ${N(th)}%)`,`In-stock ${N(v)}% over 13 weeks (target ${N(th)}%)`):a.type==='ew_rgap'?sqL(`ไม่ได้เติมของมา ${N(v)} วัน (รอบเติม ${N(th)} วัน)`,`Not replenished for ${N(v)} days (cycle ${N(th)} days)`):sqL('ขายอยู่แต่ของหมดที่คู่ค้า · Quota หมด · ไม่มีออเดอร์ค้าง','Selling but out at the account · no quota left · no open order');
    I.act=a.type==='ew_dist'?sqL('เปิด Quota และคำสั่งเติมสินค้า','Open quota and a refill order'):sqL('เปิดคำสั่งเติมสินค้า','Open a refill order');if(refill)I.qty=n(refill);
    I.meters=a.type==='ew_instock'?[[sqL('อัตราการมีสินค้า (%)','In-stock (%)'),v,100,true],[sqL('เกณฑ์ (%)','Target (%)'),th,100,false]]:a.type==='ew_rgap'?[[sqL('วันที่ไม่ได้เติม','Days without refill'),v,mx(v,th),true],[sqL('รอบเติม (วัน)','Cycle (days)'),th,mx(v,th),false]]:[];
    if(ep)I.txt=sqL(`คงเหลือที่คู่ค้า ${N(ep.rem)} · ขายออก 4 สัปดาห์ ${N(ep.so4)}`,`At the account ${N(ep.rem)} · sell-out 4 weeks ${N(ep.so4)}`)+(r?sqL(` · คลังมี ${N(r.wh)}`,` · warehouse ${N(r.wh)}`):'')}
   else{I.what=a.type==='ew_wos'?sqL(`ของคงเหลือ ${wk(v)} (เกณฑ์ ${wk(th)})`,`${wk(v)} of stock (limit ${wk(th)})`):a.type==='ew_accum'?sqL(`ส่งเข้ามากกว่าขายออกต่อเนื่อง ${wk(v)} (เกณฑ์ ${wk(th)})`,`Sell-in above sell-out for ${wk(v)} (limit ${wk(th)})`):sqL(`WOS แกว่ง ${v>0?'+':''}${wk(v)} (เกณฑ์ ${wk(th)})`,`WOS swing ${v>0?'+':''}${wk(v)} (limit ${wk(th)})`);
    if(rc&&rc.qty>0&&a.type!=='ew_swing'){I.act=sqL('เรียกคืน / โอนย้าย','Recall / transfer')+(rc.to?' → '+rc.to:'');I.qty=n(Math.round(rc.qty));I.val=rc.value||0}
    else I.act=a.type==='ew_swing'?sqL('เฝ้าติดตาม · ตรวจข้อมูล Sales Out','Watch · check the Sales Out data'):sqL('ชะลอการเติมของ · ทบทวน Quota','Slow the refills · review the quota');
    if(a.type!=='ew_swing')I.meters=[[sqL('ค่าปัจจุบัน (สัปดาห์)','Now (weeks)'),v,mx(v,th),true],[sqL('เกณฑ์ (สัปดาห์)','Limit (weeks)'),th,mx(v,th),false]];
    if(cp)I.txt=sqL(`คงเหลือที่คู่ค้า ${N(cp.rem)} ชิ้น · ${N(cp.doc)} วัน`,`At the account ${N(cp.rem)} units · ${N(cp.doc)} days`)}
   break}
  case'count':{const c=X.cntBy.get(a.sku+'|'+a.acc);if(!c)break;const p=c.pct==null?null:Math.round(c.pct*10)/10;
   I.what=sqL(`นับได้ ${n(c.qty)} · ระบบ ${n(c.calc)} · ต่าง ${c.diff>0?'+':''}${n(c.diff)}${p==null?'':` (${p>0?'+':''}${p}%)`}`,`Counted ${n(c.qty)} · system ${n(c.calc)} · diff ${c.diff>0?'+':''}${n(c.diff)}${p==null?'':` (${p>0?'+':''}${p}%)`}`);
   I.loc=accName(a.acc)+sqL(` · นับเมื่อ ${actDate(c.d)}`,` · counted ${actDate(c.d)}`);I.act=p==null||Math.abs(p)>5?sqL('ขออนุมัติปรับยอด','Request a stock adjustment'):sqL('ตรวจสอบ / นับซ้ำ','Investigate / recount');
   I.qty=(c.diff>0?'+':'')+n(c.diff);I.val=Math.abs(c.diffV);I.meters=[[sqL('ต่างจากระบบ (%)','Difference (%)'),p==null?null:Math.abs(p),20,true]];break}
  case'expiry':{if(!r)break;let L=null;for(const x of r.lots||[])if((x.atRiskValue||0)>(L?L.atRiskValue||0:0))L=x;
   if(L){I.what=sqL(`ล็อต ${L.lot_no} หมดอายุ ${actDate(L.exp)} · ขายไม่ทัน ${N(+L.atRisk||0)} ชิ้น`,`Lot ${L.lot_no} expires ${actDate(L.exp)} · ${N(+L.atRisk||0)} units will not sell`);I.loc=L.j>=0?DB.accounts[L.j].name:sqL('คลัง','Warehouse');I.qty=N(+L.atRisk||0);
    I.meters=[[sqL('วันถึงหมดอายุ','Days to expiry'),Math.max(0,L.exp-X.as),S.expiryWindow||180,true]];I.act=L.j>=0?sqL('ดึงคืน / ย้ายไปช่องทางที่ขายเร็ว','Recall / move to a faster channel'):sqL('เร่งขาย · โปรโมชัน / ช่องทางที่ขายเร็ว','Sell faster · promotion / faster channel')}
   I.val=r.riskValH||a.val||0;break}
  case'rma':{const T=(db.returns||[]).find(x=>x.id===a.ref),l=T&&(T.lines||[]).find(x=>String(x.sku)===a.sku);if(!T||!l)break;
   I.what=sqL(`รับคืนสภาพดี ${n(+l.good)} ชิ้น · หมดอายุ ${fmtDate(new Date(l.expiry).getTime())}`,`${n(+l.good)} good units returned · expires ${fmtDate(new Date(l.expiry).getTime())}`);I.loc=a.ref+(typeof partner==='function'&&partner(T.partner)?' · '+partner(T.partner).name:'');
   I.act=sqL('ขายต่อในช่องทางที่ขายเร็ว / โปรโมชัน','Resell in a faster channel / promotion');I.qty=n(+l.good);break}
  case'quota':{const p=X.q.get(a.sku+'|'+a.acc);if(!p)break;const over=p.fit>100,gap=Math.round(Math.abs(p.expected-p.quota));
   I.what=sqL(`Quota ${n(p.quota)} · ยอดขายคาด ${N(p.expected)} (Quota = ${N(p.fit)}% ของยอดขาย)`,`Quota ${n(p.quota)} · expected sales ${N(p.expected)} (quota = ${N(p.fit)}% of sales)`);
   I.act=over?sqL('ลด Quota / โยกไปคู่ค้าที่ Quota ไม่พอ','Lower the quota / move it to an account that is short'):sqL('เพิ่ม Quota / โยกจากคู่ค้าที่ใช้ไม่ทัน','Raise the quota / move it from an underusing account');
   I.qty=(over?'−':'+')+n(gap);I.val=gap*(p.cost||0);I.meters=[[sqL('Quota / ยอดขายคาด (%)','Quota / expected sales (%)'),p.fit,mx(p.fit,150),true]];break}
  case'proposal':{const pr=props().find(x=>x.id===a.ref);if(!pr)break;I.what=sqL(`ข้อเสนอ ${pr.id} รออนุมัติ`,`Proposal ${pr.id} waiting approval`);I.act=sqL('อนุมัติ / ปฏิเสธใน Action log','Approve / reject in the action log');if(pr.qty)I.qty=n(pr.qty);I.val=pr.value||0;break}
  case'data':{I.name=accName(a.acc)||I.name;I.loc=a.ch||'';I.what=sqL(`Sales Out ค้าง ${N(a.val)} สัปดาห์ (เกณฑ์ ${n(S.staleW??2)})`,`Sales Out ${N(a.val)} weeks stale (limit ${n(S.staleW??2)})`);
   I.act=sqL('ตามรายงาน Sales Out จากคู่ค้า / นำเข้าไฟล์','Chase the Sales Out report / import the file');break}
  case'review':{if(!r)break;const npd=/^review\|npd\|/.test(a.key);
   I.what=npd?sqL(`สินค้าใหม่ขายมา ${N(r.cls&&r.cls.hist)} สัปดาห์ · ครบกำหนดทบทวน`,`New product selling for ${N(r.cls&&r.cls.hist)} weeks · due for review`):sqL(`ไม่มียอดขาย ${SQ_NOSALE_W} สัปดาห์ · คงเหลือ ${N(r.totalAll)} ชิ้น`,`No sales for ${SQ_NOSALE_W} weeks · ${N(r.totalAll)} units on hand`);
   I.act=sqL('ตัดสินใจ: คงไว้ / ลดการผลิต / เลิกขาย','Decide: keep / reduce / discontinue');if(!npd)I.val=(r.totalAll||0)*(r.cost||0);break}
  case'trend':{I.what=sqL(`ยอดขายลดลงต่อเนื่อง ${a.val}% ต่อเดือน`,`Sales falling ${a.val}% a month`);I.act=sqL('ทบทวนสถานะ · ลดรอบผลิตถัดไป','Review the status · cut the next production run');if(r)I.txt=sqL(`สต็อกรองรับการขาย ${N(r.doc)} วัน`,`${N(r.doc)} days of cover`);break}
 }}catch(e){console.error('sqInfo',a.id,e)}
 return I}

/* ---------------------------------------------------------------- assign (owner + due date) — the same right as working the item */
function sqOwners(){return sopSeesAll()?['planner','director','mgr-mt','mgr-tt','mgr-ecom']:[...new Set([fuKey(),'planner'])]}
function sqAssign(id,owner,due){const a=sopActs().find(x=>x.id===id);if(!a||!sopVisible(a))return{ok:false,error:'denied'};if(!sopCanWork(a))return{ok:false,error:'sopNoRight'};if(opsCheck())return opsResult(opsCheck());
 if(!SQ_OPEN(a))return{ok:false,error:'sopBadFlow'};if(!sqOwners().includes(owner))return{ok:false,error:'sopNoRight'};
 const ts=new Date(String(due||'')+'T17:00:00+07:00').getTime();if(!isFinite(ts)||dateKey(ts)<dateKey(Date.now()))return{ok:false,error:'sqBadDue'};
 const before={owner:a.owner,due:a.due},now=Date.now();a.owner=owner;a.due=ts;a.updated=now;a.history.push({at:now,by:stockActorName(),byId:stockActorId(),action:'assign',owner,due:ts});
 opsAudit('sqAssignEv',a.id+' · '+t('sopT_'+a.type)+' · '+sopName(owner)+' · '+dateKey(ts),a.acc?[a.acc]:[],before,{owner,due:ts});persist();return{ok:true}}

/* ---------------------------------------------------------------- pages */
const sqUrg=s=>`<span class="pill ${s==='high'?'bad':s==='medium'?'warn':''}">${t('sqU_'+s)}</span>`;
function sqDueTxt(a){const d=Math.round((new Date(dateKey(a.due))-new Date(dateKey(Date.now())))/864e5);return d<0?`<span class="sq-late">${tp('sqOver',{n:-d})}</span>`:d===0?`<span class="sq-late">${t('sqToday')}</span>`:tp('sqIn',{d:fmtDate(a.due)})}
function sqWhy(v){const S=(Supply.App&&Supply.App.S)||{};return tp('sqW_'+v,{d:S.overstockDoc||180,p:SQ_CNT_OK,hi:S.fitHigh||120,lo:S.fitLow||80,v:n(SQ_QUOTA_MIN),w:SQ_NOSALE_W})}
function sqBtns(a){return`<div class="sq-btns"><button type="button" class="primary" data-sq-do="${a.id}">${t('sqDo')}</button><button type="button" data-sq-no="${a.id}">${t('sqNo')}</button><button type="button" class="quiet" data-sq-as="${a.id}">${t('sqAssign')}</button></div>`}
function sqEndCell(a){if(!SQ_OPEN(a))return`<span class="pill ${a.status==='done'?'ok':''}">${t(a.status==='done'?'sqDone':'sqDropped')}</span>${a.reason?`<div class="sq-sub">${esc(a.reason)}</div>`:''}`;
 return sopCanWork(a)?sqBtns(a):`<span class="sq-sub">${tp('sqRO',{o:esc(sopName(a.owner)||'—')})}</span>`}
function sqRowHTML(a,I){const sub=esc([a.sku&&a.sku!==I.name?a.sku:'',I.loc].filter(Boolean).join(' · '));
 return`<tr data-sq-row="${a.id}" data-sev="${a.sev}" data-st="${a.status}" class="${SQ_OPEN(a)?'':'sq-gone'}"><td>${sqUrg(a.sev)}</td><td><b>${esc(I.name)}</b><div class="sq-sub">${sub}</div></td>
  <td>${esc(I.what)}${I.val>0&&sqMoneyOk()?`<div class="sq-sub">${tp('sqRisk',{v:n(Math.round(I.val))})}</div>`:''}</td><td>${esc(I.act)}${I.qty?`<div class="sq-sub">${tp('sqQty',{n:esc(I.qty)})}</div>`:''}</td>
  <td>${SQ_OPEN(a)?sqDueTxt(a):''}</td><td>${sqEndCell(a)}</td></tr>`}
let sqMore={};
function sqPage(v){
 if(!supReady())return`<section class="panel"><div class="panelbody muted">${t('b4Loading')}</div></section>`;
 sopSync();const X=sqCtx(),rows=sqSort(sqRows(v)),open=rows.filter(SQ_OPEN),hot=open.filter(a=>a.sev==='high').length,info=new Map(rows.map(a=>[a.id,sqInfo(a,X)]));
 const val=open.reduce((s,a)=>s+(info.get(a.id).val||0),0),shown=open.slice(0,sqMore[v]?Infinity:SQ_PAGE),rest=open.length-shown.length,closed=rows.filter(a=>!SQ_OPEN(a));
 const k=[[t('sqK_open'),n(open.length),''],[t('sqK_hot'),n(hot),hot?'bad':''],...(val>0&&sqMoneyOk()?[[t('sqK_val'),sqBaht(val),'']]:[])];
 return`<div class="sq-meta" data-sq-page="${v}"><span class="sq-own">👤 ${tp('sqOwner',{r:esc(sqOwnTxt(v))})}</span><span>${t('sqLogNote')}${workCanVisit('supSop')?` · <button type="button" class="linkish" data-sq-log="">${t('sqOpenLog')} ↗</button>`:''}</span></div>
 <div class="kpis sq-kpis" style="grid-template-columns:repeat(${k.length},minmax(0,1fr))">${k.map(([l,x,c])=>`<div class="kpi"><small>${l}</small><strong class="${c}">${x}</strong></div>`).join('')}</div>
 <section class="panel" data-sq-queue="${v}">${rows.length?`<div class="tablewrap"><table class="sq-table"><thead><tr><th>${t('sqC_urg')}</th><th>${t('sqC_item')}</th><th>${t('sqC_what')}</th><th>${t('sqC_act')}</th><th>${t('sqC_due')}</th><th></th></tr></thead>
 <tbody>${shown.concat(closed).map(a=>sqRowHTML(a,info.get(a.id))).join('')}</tbody></table></div>${rest>0?`<div class="sq-more"><button type="button" data-sq-more="${v}">${tp('sqMore',{n:rest})}</button></div>`:''}`:`<div class="empty">${t('sqEmpty')}</div>`}</section>`}
function sqDrawer(id){const a=sopActs().find(x=>x.id===id);if(!a||!sqVisible(a))return;const X=sqCtx(),I=sqInfo(a,X),v=sqQueueOf(a.type),op=SQ_OPEN(a);
 const meters=(I.meters||[]).map(([l,x,m,w])=>{const pct=x==null?0:isFinite(x)?Math.max(2,Math.min(100,x/(m||1)*100)):100;return`<div class="sq-meter"><div><span>${esc(l)}</span><b>${x==null?'—':isFinite(x)?n(Math.round(x*10)/10):'∞'}</b></div><div class="sq-bar"><i class="${w?'w':''}" style="width:${pct}%"></i></div></div>`}).join('');
 const links=[];if(I.po&&fuCan('supply.import'))links.push(`<button type="button" data-po-edit="${esc(I.po)}">${t('sqPoEdit')}</button>`);
 if(a.link&&workCanVisit(a.link))links.push(`<button type="button" data-sq-go="${a.link}" data-sq-sku="${esc(a.sku||'')}">${esc(t(a.link))} ↗</button>`);
 if(a.sku&&X&&X.row.has(a.sku)&&workCanVisit('supOverview'))links.push(`<button type="button" data-s360="${esc(a.sku)}">${t('sqLink360')}</button>`);
 if(workCanVisit('supSop'))links.push(`<button type="button" class="quiet" data-sq-log="${a.id}">${a.id} · ${t('sqOpenLog')}</button>`);
 const end=op?(sopCanWork(a)?sqBtns(a):`<p class="sq-sub">${tp('sqRO',{o:esc(sopName(a.owner)||'—')})}</p>`):`<p><span class="pill ${a.status==='done'?'ok':''}">${t(a.status==='done'?'sqDone':'sqDropped')}</span>${a.reason?' · '+esc(a.reason):''}</p>`;
 const html=`<div class="sq-dw" data-sq-dw="${a.id}"><div class="sq-sub">${esc(t(v))} · ${sqUrg(a.sev)}</div><h3>${esc(I.name)}</h3><div class="sq-sub">${esc([a.sku&&a.sku!==I.name?a.sku:'',I.loc].filter(Boolean).join(' · '))}</div>
  <p><b>${t('sqWhy')}:</b> ${esc(I.what)}${I.txt?' · '+esc(I.txt):''}</p>${meters}
  <p><b>${t('sqProp')}:</b> ${esc(I.act)}${I.qty?' · '+tp('sqQty',{n:esc(I.qty)}):''}${op?' · '+sqDueTxt(a):''}${I.val>0&&sqMoneyOk()?' · '+tp('sqRisk',{v:n(Math.round(I.val))}):''}</p>
  ${end}<div class="sq-links">${links.join('')}</div>
  <h4>${t('sopHistory')}</h4><ul class="sq-hist">${(a.history||[]).slice(-6).reverse().map(h=>`<li>${esc(fmtDateTime(h.at))} · ${esc(h.by||'')} · ${esc(t('sopS_'+h.action)||h.action)}${h.owner?' → '+esc(sopName(h.owner)):''}${h.reason?' · '+esc(h.reason):''}</li>`).join('')}</ul></div>`;
 cr6DwOpen({key:'sq:'+a.id,title:esc(t('sqT_'+v)),html})}
function sqAfter(r,msg,id){if(!r||!r.ok){toast(t(r&&r.error)||String(r&&r.error||''));return}const m=$('#modal');if(m&&m.open)m.close();render();toast(t(msg));
 const w=document.getElementById('cr6Drawer');if(w&&!w.hidden&&w.dataset.key==='sq:'+id)sqDrawer(id)}
function sqNoModal(id){const a=sopActs().find(x=>x.id===id);if(!a||!sopCanWork(a))return toast(t('sopNoRight'));
 showModal(`<form class="dialogbody sq-form" id="sqNoForm"><div class="between"><h2>${t('sqNoH')}</h2><button type="button" data-close>×</button></div><p class="sq-sub">${esc(a.id)} · ${esc(t('sopT_'+a.type))}${a.sku?' · '+esc(a.sku):''}</p>
  <label>${t('sqWhyReq')}<select name="r">${['sqNoR1','sqNoR2','sqNoR3','sqNoR4'].map(k=>`<option>${esc(t(k))}</option>`).join('')}</select></label><label>${t('sqNoMore')}<textarea name="more" maxlength="300"></textarea></label>
  <div class="tools"><button type="button" data-close>${t('sqCancel')}</button><button type="submit" class="primary">${t('sqNoOk')}</button></div></form>`);bindClose();
 $('#sqNoForm').onsubmit=e=>{e.preventDefault();const f=e.target,more=f.more.value.trim();sqAfter(sopAct(id,'dropped',f.r.value+(more?' · '+more:'')),'sqNoT',id)}}
function sqAsModal(id){const a=sopActs().find(x=>x.id===id);if(!a||!sopCanWork(a))return toast(t('sopNoRight'));const own=sqOwners();
 showModal(`<form class="dialogbody sq-form" id="sqAsForm"><div class="between"><h2>${t('sqAsH')}</h2><button type="button" data-close>×</button></div><p class="sq-sub">${esc(a.id)} · ${esc(t('sopT_'+a.type))}${a.sku?' · '+esc(a.sku):''}</p>
  <label>${t('sqAsWho')}<select name="o">${own.map(o=>`<option value="${o}" ${o===a.owner?'selected':''}>${esc(sopName(o))}</option>`).join('')}</select></label><label>${t('sqAsDue')}<input type="date" name="d" required min="${dateKey(Date.now())}" value="${dateKey(Math.max(a.due,Date.now()))}"></label>
  <div class="tools"><button type="button" data-close>${t('sqCancel')}</button><button type="submit" class="primary">${t('sqAsOk')}</button></div></form>`);bindClose();
 $('#sqAsForm').onsubmit=e=>{e.preventDefault();sqAfter(sqAssign(id,e.target.o.value,e.target.d.value),'sqAsT',id)}}

/* the analysis hub (the 6 analysis pages + SKU 360) and the follow-through card on the management overview */
const SQ_HUB_D={supStock:['Stock Projection · สต็อกรวมรายช่องทาง · ขาด / เกิน · Waterfall','Stock projection · total stock by channel · short / excess · waterfall'],supConsign:['Early warning ฝากขาย · WOS · In-stock · ตรวจนับ · เรียกคืน','Consignment early warning · WOS · in-stock · counts · recall'],
 supExpiry:['ล็อตเสี่ยงหมดอายุ · Heat map · Stock aging','Lots at expiry risk · heat map · stock aging'],supCalendar:['ปฏิทิน PO Supplier และ CN · ETA · ของเข้าช้า','Supplier PO and CN calendar · ETA · late inbound'],
 supReplen:['จุดสั่งผลิต · Safety stock · จำนวนแนะนำ','Reorder point · safety stock · suggested qty'],supQuota:['Quota vs Actual · MAPE · Bias · FVA','Quota vs actual · MAPE · bias · FVA']};
function sqHubPage(){const cards=SQ_HUB.filter(v=>sqSupVisitRaw(v)).map(v=>`<button type="button" class="sq-card" data-sq-go="${v}"><span class="sq-ic">${SUP_ICON[v]||'◈'}</span><b>${esc(t(v))}</b><small>${esc(sqL(...SQ_HUB_D[v]))}</small><i>${t('sqOpen')} ↗</i></button>`).join('');
 const DB=Supply.App.DB;if(!DB)supReady();
 const s360=DB&&workCanVisit('supOverview')?`<section class="panel sq-360"><div class="panelhead"><h2>SKU 360</h2></div><div class="panelbody"><p class="sq-sub">${t('sqS360')}</p><div class="sq-360row"><select id="sqSku" aria-label="SKU">${DB.skus.map(s=>`<option value="${esc(s.sku)}">${esc(s.sku)} · ${esc(s.name)}</option>`).join('')}</select><button type="button" class="primary" data-sq-360>${t('sqOpen')}</button></div></div></section>`:'';
 return`<div class="sq-hub" data-sq-hub>${cards}</div>${s360}`}
function sqHealthHTML(){const vis=SQ_VIEWS.filter(sqCan);if(!vis.length||!supReady())return'';sopSync();const X=sqCtx();
 const rows=vis.map(v=>{const o=sqRows(v).filter(SQ_OPEN),hot=o.filter(a=>a.sev==='high').length,val=o.reduce((s,a)=>s+(sqInfo(a,X).val||0),0);
  return`<tr data-sq-h="${v}"><td><button type="button" class="linkish" data-sq-go="${v}">${SQ_DEF[v].icon} ${esc(t(v))}</button></td><td class="num">${n(o.length)}</td><td class="num">${hot?`<b class="sq-hot">${n(hot)}</b>`:'0'}</td><td class="num">${val>0?sqBaht(val):'—'}</td><td>${esc(sqOwnTxt(v))}</td></tr>`}).join('');
 return`<section class="panel sq-health" data-sq-health><div class="panelhead"><div><h2>${t('sqHealth')}</h2><p class="sq-sub">${t('sqHealthSub')}</p></div></div><div class="tablewrap"><table><thead><tr><th>${t('sqHQ')}</th><th class="num">${t('sqK_open')}</th><th class="num">${t('sqK_hot')}</th><th class="num">${t('sqK_val')}</th><th>${t('sqHOwn')}</th></tr></thead><tbody>${rows}</tbody></table></div></section>`}

/* ---------------------------------------------------------------- menu: งาน Supply (4 sub-labels · badges) before the planning group */
(()=>{const i=CR4_NAV.findIndex(g=>g[0]==='supply');if(i<0)return;CR4_NAV[i]=['supply','navPlan',['supOverview','supAnalysis','supStock','stockoverview','supCalendar','supSop']];
 if(!CR4_NAV.some(g=>g[0]==='swork'))CR4_NAV.splice(i,0,['swork','navSWork',SQ_NAV.slice()])})();
CR6_GROUP_EN.swork='SUPPLY WORK';CR6_GROUP_EN.supply='PLANNING';
const sqWsNavBefore=workspaceNav;workspaceNav=function(){let h=sqWsNavBefore();
 try{const vis=SQ_NAV.filter(sqNavCan),ready=vis.length?supReady():false;if(ready)sopSync();
  h+=vis.map(v=>{const c=ready?(v==='sqStock'?sqsCount():sqCount(v)):{n:0,hot:0};return`<button data-view="${v}"><span>${v==='sqStock'?'▦':SQ_DEF[v].icon}</span>${esc(t(v))}${c.n?`<b class="sq-badge${c.hot?' hot':''}" data-sq-badge="${c.n}"${c.hot?` title="${esc(tp('sqBadgeHot',{n:c.hot}))}"`:''}>${n(c.n)}</b>`:''}</button>`}).join('');
  if(sqHubCan())h+=`<button data-view="supAnalysis"><span>◫</span>${esc(t('supAnalysis'))}</button>`}catch(e){console.error(e)}
 return h};
const sqNavGroupsBefore=supNavGroups;supNavGroups=function(){let h;sqNavHide=true;try{h=sqNavGroupsBefore()}finally{sqNavHide=false}
 SQ_GROUPS.forEach(([g,vs])=>{const f=vs.find(v=>h.includes(`<button data-view="${v}"`));if(f)h=h.replace(`<button data-view="${f}"`,`<div class="sq-navsub" data-sq-sub="${g}">${esc(t('sqG_'+g))}</div><button data-view="${f}"`)});return h};
const sqMenuViewBefore=cr6MenuView;cr6MenuView=function(v){return SQ_MENU_HIDE.includes(v)?'supAnalysis':SQS_OF[v]?sqsTabOf(SQS_OF[v]):sqMenuViewBefore(v)};   // a hub page lights the hub entry

/* ---------------------------------------------------------------- page plumbing (Ops views: hash · gate · page · head) */
[...SQ_VIEWS,'sqStock','sqsCons','sqsLate','supAnalysis'].forEach(v=>{if(!OPS_VIEWS_CR6.includes(v))OPS_VIEWS_CR6.push(v)});
const sqVisitBefore=workCanVisit;workCanVisit=function(v){if(SQS_TAB[v])return sqsCan(v);if(SQ_DEF[v])return sqCan(v);if(v==='supAnalysis')return sqHubCan();return sqVisitBefore(v)};
const sqPageBefore=page;page=function(){if(SQS_OF[view]){SQS.lens=SQS_OF[view];view=sqsTabOf(SQS.lens)}
 if(SQ_DEF[view]||view==='supAnalysis'||SQS_TAB[view]){if(!workCanVisit(view))return`<section class="panel"><div class="empty">${t('workDenied')}</div></section>`;
  try{return view==='supAnalysis'?sqHubPage():SQS_TAB[view]?sqsPage():sqPage(view)}catch(e){console.error(e);return`<section class="panel"><div class="empty">${esc(String(e&&e.message||e))}</div></section>`}}
 const html=sqPageBefore();if(view==='supOverview'&&supCanVisit('supOverview')){try{return sqHealthHTML()+html}catch(e){console.error(e)}}return html};
const sqBindBefore=bind;bind=function(){sqBindBefore();if(!SQ_DEF[view]&&view!=='supAnalysis'&&!SQS_TAB[view])return;const sv=!!SQS_TAB[view],lv=sv?((SQS_LENS.find(x=>x[0]===sqsLens())||['',''])[1]):view,wk=sv||!!SQ_DEF[view];
 const h=document.querySelector('.pagehead .heading h1'),m=document.querySelector('.pagehead .heading .muted'),eb=document.querySelector('.pagehead .heading .eyebrow');
 if(h)h.textContent=sv&&!lv?t('sqsAllT'):wk?t('sqT_'+lv):t('supAnalysis');if(m)m.textContent=sv&&!lv?t('sqsAllW'):wk?sqWhy(lv):t('sqHubSub');if(eb&&/^CHARMISS \//.test(eb.textContent))eb.textContent='CHARMISS / '+t(wk?'navSWork':'navPlan').toUpperCase()};
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-sq-do],[data-sq-no],[data-sq-as],[data-sq-more],[data-sq-log],[data-sq-go],[data-sq-360],[data-sq-row]');if(!el)return;const d=el.dataset;
 if(d.sqDo){e.stopPropagation();return sqAfter(sopAct(d.sqDo,'done'),'sqDoneT',d.sqDo)}
 if(d.sqNo){e.stopPropagation();return sqNoModal(d.sqNo)}
 if(d.sqAs){e.stopPropagation();return sqAsModal(d.sqAs)}
 if(d.sqMore){sqMore[d.sqMore]=true;return render()}
 if(d.sqLog!==undefined){cr6DwClose();if(typeof sopTab!=='undefined')sopTab='actions';if(navigate('supSop')!==false){render();if(d.sqLog&&typeof sopDetail==='function')setTimeout(()=>sopDetail(d.sqLog),60)}return}
 if(d.sqGo){cr6DwClose();const v=d.sqGo,sku=d.sqSku;if(v==='supStock'&&sku&&Supply.App&&Supply.App.ui)Supply.App.ui.sku=sku;if(navigate(v)!==false)render();return}
 if(d.sq360!==undefined){const s=document.getElementById('sqSku');if(s&&window.cr4OpenSku360)window.cr4OpenSku360(s.value);return}
 if(d.sqRow){if(e.target.closest('button,a,input,select,textarea'))return;return sqDrawer(d.sqRow)}});

/* ================================================================ v1.9.3 · ONE stock page (asked 4 Dec 2026)
   "ใกล้ขาด · สต็อกเกิน · ของเข้าช้า · ฝากขายใกล้หมด · ฝากขายค้างนาน → ยุบเหลือ 1 Page · Stock + ฝากขาย + Run Rate + Projection · Product Status"
   sqStock = 6 views of the same stock: ทุก SKU (see) + the 5 work views (manage). The 5 old queue ids stay as the S&OP item families
   (rights · drawer titles · health card); opening one of them lands on sqStock with that view. */
const SQS_LENS=[['all',''],['short','sqShort'],['excess','sqExcess'],['late','sqLate'],['clow','sqConsLow'],['caged','sqConsAged']];
const SQS_OF=Object.fromEntries(SQS_LENS.filter(x=>x[1]).map(([l,v])=>[v,l]));   // sqShort → short …
/* v1.10.14 (asked 8 Dec 2026: "ใน Phase 1 ยังไม่จัดการ Consignment stock … ปรับชื่อเป็น จัดการ Stock … Late inbound ย้ายไป Phase 2")
   the views live on 3 pages (tabs): sqStock = สต็อกคลังสินค้า (Phase 1: All SKUs · Stock-out Risk · Over Stock Risk · Near Expiry) ·
   sqsCons = สต็อกฝากขาย (Phase 2 · a tab of จัดการ Stock) · sqsLate = ของเข้าล่าช้า (Phase 2 · a tab of PO Supplier และ CN, next to the PO list).
   Same S&OP items, rights and owners as before; an old queue id (sqConsLow · sqLate …) opens its own tab. */
const SQS_TAB={sqStock:['all','short','excess','expiry'],sqsCons:['clow','caged'],sqsLate:['late']};
const sqsTabOf=l=>Object.keys(SQS_TAB).find(k=>SQS_TAB[k].includes(l))||'sqStock';
const SQS_ST=['NPD','Active','Clearance','Discontinue'],SQS_RR={d:1,w:7,m:30.4375};
const SQS={lens:'',q:'',st:'',se:'',rr:'w',more:{}};
Object.assign(dict.th,{sqStock:'จัดการ Stock',sqG_stock:'สต็อกและฝากขาย',sqsAll:'All SKUs',sqsAllT:'จัดการ Stock',sqsCons:'สต็อกฝากขาย',sqsLate:'ของเข้าล่าช้า',
 sqsPh2Cons:'Phase 1 ยังไม่จัดการสต็อกฝากขาย — แสดงไว้ดูภาพรวม งานในหน้านี้เริ่มใน Phase 2',
 sqsAllW:'สต็อกคลัง · ฝากขาย · PO กำลังเข้า · Quota — กดแถวเพื่อดูรายละเอียดและจัดการ Quota',sqsProjTip:'Proj = สต็อกคลัง + ฝากขาย + PO กำลังเข้า − Run Rate · ข้อมูล ณ {d}',sqsRrTip:'Run Rate จากยอดขาย 4 สัปดาห์ล่าสุด',sqsLensAria:'มุมมอง',
 sqsVerb_all:'ดูสต็อกทุกที่',sqsVerb_short:'สั่งผลิต / เร่ง PO',sqsVerb_excess:'ลด / เลื่อน PO · ระบาย',sqsVerb_late:'ประสาน Supplier',sqsVerb_clow:'เติมสินค้า',sqsVerb_caged:'เรียกคืน / โอนย้าย',
 sqsN:'{n} รายการ',sqsNHot:'ด่วน {n}',sqsSku:'{n} SKU',sqsQ:'ค้นหา SKU · ชื่อสินค้า · แบรนด์ · คู่ค้า · PO',sqsStAll:'ทุกสถานะสินค้า',sqsRrLbl:'Run Rate',
 sqsU_d:'/วัน',sqsU_w:'/สัปดาห์',sqsU_m:'/เดือน',sqsSt_NPD:'สินค้าใหม่ ยังขายไม่ครบรอบ',sqsSt_Active:'ขายปกติ',sqsSt_Clearance:'ขายเคลียร์ ไม่สั่งผลิตเพิ่ม',sqsSt_Discontinue:'เลิกขาย',
 sqsC_sku:'สินค้า',sqsC_st:'สถานะสินค้า',sqsSeAll:'ทุก Series',sqsC_pri:'Priority',sqsNoName:'ไม่พบชื่อในรายการสินค้า',sqsC_wh:'คลัง',sqsC_cons:'ฝากขาย',sqsC_tot:'รวม',sqsC_po:'PO กำลังเข้า',sqsC_rr:'Run Rate',sqsC_doc:'DOC (วัน)',sqsC_docSub:'พอขายกี่วัน',sqsC_stS:'สถานะ',sqsC_docTip:'Days of Cover = สต็อกรวม (คลัง + ฝากขาย) ÷ Run Rate ต่อวัน · ไม่นับ PO ที่กำลังเข้า',sqsC_out:'ของหมด',sqsC_iss:'งานที่เปิดอยู่',
 sqsC_act:'แนะนำ',sqsC_due:'ครบกำหนด',sqsC_urg:'ความเร่งด่วน',sqsC_acc:'คู่ค้า (ฝากขาย)',sqsC_at:'ที่คู่ค้า',sqsC_so:'ขายออก',sqsC_wos:'WOS (สัปดาห์)',sqsC_outAcc:'หมดที่คู่ค้า',sqsC_whR:'คลังพร้อมเติม',
 sqsC_poNo:'PO · Supplier',sqsC_qty:'จำนวน',sqsC_eta:'ETA',sqsC_ex:'ส่วนเกิน',sqsC_what:'สถานการณ์',sqsTotal:'รวม · {n} SKU',sqsBy:'สั่งภายใน {d}',sqsByLate:'เลยวันสั่งผลิต {n} วัน',sqsBefore:'หมดก่อนของเข้า {n} วัน',
 sqsLimit:'เกณฑ์ {n}',sqsNone:'ไม่มีงานในมุมมองนี้',sqsNoMatch:'ไม่พบรายการที่ตรงกับตัวกรอง',sqsMore:'แสดงอีก {n}',sqsOpenWork:'งานที่เปิดอยู่ของ SKU นี้',sqsNoWork:'ไม่มีงานค้าง',
 sqsWhere:'สต็อกตามที่อยู่',sqsWhLoc:'คลังสินค้า',sqsSellWh:'ขายจากคลัง',sqsProj:'คาดการณ์สต็อกคงเหลือ (รวม PO กำลังเข้า)',sqsPoOpen:'PO ที่ยังไม่เข้าคลัง',sqsNoPo:'ไม่มี PO ค้างรับ',sqsOpen:'เปิด',
 sqsStockPage:'ดูกราฟใน สต็อกรวม (Planner)',sqsAsOf:'ข้อมูล ณ {d} · Run Rate จากยอดขาย 4 สัปดาห์ล่าสุด · Proj = สต็อกคลัง + ฝากขาย + PO กำลังเข้า − Run Rate'});
Object.assign(dict.en,{sqStock:'Stock management',sqG_stock:'Stock & consignment',sqsAll:'All SKUs',sqsAllT:'Stock management',sqsCons:'Consignment stock',sqsLate:'Late inbound',
 sqsPh2Cons:'Phase 1 does not manage consignment stock yet — shown for reference; the work here starts in Phase 2',
 sqsAllW:'Warehouse · consignment · inbound PO · quota — click a row for details and to manage its quota',sqsProjTip:'Proj = warehouse + consignment + inbound PO − run rate · data as of {d}',sqsRrTip:'Run rate from the last 4 weeks of sales',sqsLensAria:'Views',
 sqsVerb_all:'See stock everywhere',sqsVerb_short:'Produce / expedite PO',sqsVerb_excess:'Cut / defer PO · clear',sqsVerb_late:'Contact the supplier',sqsVerb_clow:'Refill',sqsVerb_caged:'Recall / transfer',
 sqsN:'{n} items',sqsNHot:'{n} urgent',sqsSku:'{n} SKUs',sqsQ:'Search SKU · product · brand · account · PO',sqsStAll:'All product statuses',sqsRrLbl:'Run rate',
 sqsU_d:'/day',sqsU_w:'/week',sqsU_m:'/month',sqsSt_NPD:'New product, not a full cycle yet',sqsSt_Active:'Selling',sqsSt_Clearance:'Clearing, no new production',sqsSt_Discontinue:'Discontinued',
 sqsC_sku:'Product',sqsC_st:'Product status',sqsSeAll:'All series',sqsC_pri:'Priority',sqsNoName:'Not in the product list',sqsC_wh:'Warehouse',sqsC_cons:'Consignment',sqsC_tot:'Total',sqsC_po:'Inbound PO',sqsC_rr:'Run rate',sqsC_doc:'DOC (days)',sqsC_docSub:'days it lasts',sqsC_stS:'Status',sqsC_docTip:'Days of cover = total stock (warehouse + consignment) ÷ run rate per day · incoming POs not counted',sqsC_out:'Stock-out',sqsC_iss:'Open work',
 sqsC_act:'Recommended',sqsC_due:'Due',sqsC_urg:'Urgency',sqsC_acc:'Account (consignment)',sqsC_at:'At account',sqsC_so:'Sell-out',sqsC_wos:'WOS (weeks)',sqsC_outAcc:'Out at account',sqsC_whR:'Warehouse ready',
 sqsC_poNo:'PO · supplier',sqsC_qty:'Qty',sqsC_eta:'ETA',sqsC_ex:'Excess',sqsC_what:'Situation',sqsTotal:'Total · {n} SKUs',sqsBy:'order by {d}',sqsByLate:'order date passed {n} days ago',sqsBefore:'out {n} days before the PO lands',
 sqsLimit:'limit {n}',sqsNone:'Nothing to work in this view',sqsNoMatch:'Nothing matches the filters',sqsMore:'Show {n} more',sqsOpenWork:'Open work on this SKU',sqsNoWork:'No open work',
 sqsWhere:'Stock by location',sqsWhLoc:'Warehouse',sqsSellWh:'sold from the warehouse',sqsProj:'Projected stock on hand (incl. inbound PO)',sqsPoOpen:'POs not received yet',sqsNoPo:'No open PO',sqsOpen:'Open',
 sqsStockPage:'Charts in Total stock (planner)',sqsAsOf:'Data as of {d} · run rate from the last 4 weeks of sales · Proj = warehouse + consignment + inbound PO − run rate'});

/* who sees which view: a work view = the right on its queue · "ทุก SKU" = the planning stock page or a company-wide role */
function sqsLenses(tv){if(!session)return[];const T=SQS_TAB[tv]||SQS_TAB[view]||SQS_TAB.sqStock;const L=SQS_LENS.filter(([l,v])=>v&&T.includes(l)&&sqCan(v)).map(x=>x[0]);if(!L.length)return[];
 return T.includes('all')&&(sqSupVisitRaw('supStock')||['director','ceo','admin','planner'].includes(session.role))?['all',...L]:L}
function sqsCan(tv){return sqsLenses(tv||'sqStock').length>0}
function sqsLens(){const L=sqsLenses();return L.includes(SQS.lens)?SQS.lens:(L[0]||'all')}
function sqsCount(tv){let o=[];const T=SQS_TAB[tv||'sqStock'];SQS_LENS.forEach(([l,v])=>{if(v&&T.includes(l)&&sqCan(v))o=o.concat(sqRows(v).filter(SQ_OPEN))});return{n:o.length,hot:o.filter(a=>a.sev==='high').length}}

/* numbers */
const sqsN=x=>x==null?'—':isFinite(x)?n(Math.round(x)):'∞';
function sqsRr(d){const v=(d||0)*SQS_RR[SQS.rr];return v<=0?'0':v<10?n(Math.round(v*10)/10):n(Math.round(v))}
const sqsUnit=()=>t('sqsU_'+SQS.rr);
function sqsStPill(st){const s=SQS_ST.includes(st)?st:'Active';return`<span class="sqs-st st-${s.toLowerCase()}" title="${esc(t('sqsSt_'+s))}">${s}</span>`}
function sqsProjCell(v){return`<td class="num${v!=null&&v<=0.5?' sqs-neg':''}">${sqsN(Math.max(0,v||0))}</td>`}
function sqsOutCell(r,X){if(!r||r.stockoutDn==null||!isFinite(r.stockoutDn))return'<td class="muted">—</td>';const d=r.stockoutDn-X.as,hot=['stockout','reorder'].includes(r.status);
 return`<td class="${hot?'sqs-red':''}">${actDate(r.stockoutDn)}${hot&&r.orderByDn!=null?(r.orderByDn<X.as?'':`<div class="sq-sub">${tp('sqsBy',{d:actDate(r.orderByDn)})}</div>`):d<=90?`<div class="sq-sub">${n(Math.max(0,d))} ${sqL('วัน','days')}</div>`:''}</td>`}
function sqsSkuCell(r,sku){const name=r?r.name:sqSkuName(sku)||sku;return`<td class="sqs-sku"><b>${esc(name)}</b><div class="sq-sub">${esc([sku,r&&r.brand].filter(Boolean).join(' · '))}</div></td>`}
function sqsActCell(I){return`<td>${esc(I.act||'—')}${I.qty?`<div class="sq-sub">${tp('sqQty',{n:esc(I.qty)})}</div>`:''}${I.val>0&&sqMoneyOk()?`<div class="sq-sub">${tp('sqRisk',{v:n(Math.round(I.val))})}</div>`:''}</td>`}
const sqsAcc=(X,id)=>{const j=X.DB.accIdx.get(id);return j==null?null:j};

/* the rows of one view (filters applied) */
const sqsSe=nm=>typeof q8Series==='function'?q8Series(nm):String(nm||'');
function sqsSeOpts(X){const m=new Map();X.M.rows.forEach(r=>{const s=sqsSe(r.name),e=m.get(s)||{b:r.brand||'—',n:0};e.n++;m.set(s,e)});const by={};m.forEach((e,s)=>{(by[e.b]=by[e.b]||[]).push([s,e.n])});
 return Object.keys(by).sort().map(b=>`<optgroup label="${esc(b)}">${by[b].sort((x,y)=>x[0].localeCompare(y[0])).map(([s,c])=>`<option value="${esc(s)}" ${SQS.se===s?'selected':''}>${esc(s)} (${n(c)})</option>`).join('')}</optgroup>`).join('')}
function sqsMatch(X,r,sku,extra){if(SQS.st&&(r?r.skuStatus:'Active')!==SQS.st)return false;if(SQS.se&&sqsSe(r?r.name:sqSkuName(sku)||sku)!==SQS.se)return false;const q=SQS.q.trim().toLowerCase();if(!q)return true;
 return[sku,r&&r.name,r&&r.brand,r&&r.category,...(extra||[])].some(x=>x&&String(x).toLowerCase().includes(q))}
function sqsItems(lens,X){const v=SQS_LENS.find(x=>x[0]===lens)[1];return sqSort(sqRows(v)).filter(a=>{const r=X.row.get(a.sku),ex=[];
 if(a.acc){const j=sqsAcc(X,a.acc);if(j!=null)ex.push(X.DB.accounts[j].name,X.DB.accounts[j].channel)}if(a.ref){ex.push(a.ref);const p=X.po.get(a.ref);if(p&&p.supplier)ex.push(p.supplier)}
 return sqsMatch(X,r,a.sku,ex)})}
function sqsOpenBySku(T){const m=new Map();SQS_LENS.forEach(([l,v])=>{if(!v||!sqCan(v)||(T&&!T.includes(l)))return;sqRows(v).filter(SQ_OPEN).forEach(a=>{if(!a.sku)return;const e=m.get(a.sku)||[];e.push([l,a]);m.set(a.sku,e)})});return m}

/* ---------------------------------------------------------------- the page */
function sqsPage(){
 if(!supReady())return`<section class="panel"><div class="panelbody muted">${t('b4Loading')}</div></section>`;
 sopSync();const X=sqCtx(),lens=sqsLens(),L=sqsLenses();SQS.lens=lens;
 const cards=L.map(l=>{const v=SQS_LENS.find(x=>x[0]===l)[1];let main,sub='',hot=0;
  if(l==='all'){main=tp('sqsSku',{n:n(X.M.rows.length)})}else{const c=sqCount(v);main=tp('sqsN',{n:n(c.n)});hot=c.hot;if(hot)sub=tp('sqsNHot',{n:n(hot)})}
  return`<button type="button" role="tab" class="sqs-lens${l===lens?' on':''}${l==='all'?' see':''}" data-sqs-lens="${l}" aria-selected="${l===lens}"><span class="sqs-li">${l==='all'?'▦':SQ_DEF[v].icon}</span><span class="sqs-lt"><b>${esc(l==='all'?t('sqsAll'):t(v))}</b></span><span class="sqs-ln"><strong>${main}</strong>${sub?`<em>${sub}</em>`:''}</span></button>`}).join('');
 const v=SQS_LENS.find(x=>x[0]===lens)[1];
 const tools=`<div class="sqs-tools"><input id="sqsQ" type="search" value="${esc(SQS.q)}" placeholder="${esc(t('sqsQ'))}" aria-label="${esc(t('sqsQ'))}">
  <select id="sqsSt" aria-label="${esc(t('sqsC_st'))}"><option value="">${t('sqsStAll')}</option>${SQS_ST.map(s=>`<option value="${s}" ${SQS.st===s?'selected':''}>${s} · ${esc(t('sqsSt_'+s))}</option>`).join('')}</select>
  <select id="sqsSe" aria-label="Series"><option value="">${t('sqsSeAll')}</option>${sqsSeOpts(X)}</select>
  <span class="sqs-seg" role="group" aria-label="${esc(t('sqsRrLbl'))}"><span>${t('sqsRrLbl')}</span>${['d','w','m'].map(u=>`<button type="button" class="${SQS.rr===u?'on':''}" data-sqs-rr="${u}" aria-pressed="${SQS.rr===u}">${t('sqsU_'+u)}</button>`).join('')}</span></div>`;
 const meta=v?`<div class="sq-meta" data-sq-page="${view}"><span class="sq-own">👤 ${tp('sqOwner',{r:esc(sqOwnTxt(v))})}</span>${workCanVisit('supSop')?`<span><button type="button" class="linkish" data-sq-log="" title="${esc(t('sqLogNote'))}">${t('sqOpenLog')} ↗</button></span>`:''}</div>`:'';
 let body;try{body=lens==='all'?sqsAllTable(X):sqsLensTable(lens,X)}catch(e){console.error(e);body=`<div class="empty">${esc(String(e&&e.message||e))}</div>`}
 const ph2=view==='sqsCons'?`<p class="sqs-ph2"><em class="ph2-tag" data-ph2>Phase 2</em>${esc(t('sqsPh2Cons'))}</p>`:'';
 return`${ph2}${meta}<div class="sqs-lenses" role="tablist" aria-label="${esc(t('sqsLensAria'))}">${cards}</div><section class="panel sqs-panel" data-sqs="${lens}">${tools}${body}</section>`}

const sqsTh=(k,c)=>`<th${c?` class="${c}"`:''}>${k}</th>`,sqsItemH=()=>sqsTh(t('sqsC_sku'),'sqs-sku')+sqsTh(t('sqsC_stS'))+sqsTh(t('sqsC_pri')),sqsDocH=()=>`${t('sqsC_doc')}<div class="sq-sub" title="${esc(t('sqsC_docTip'))}">${t('sqsC_docSub')}</div>`,sqsRrH=()=>`<span title="${esc(t('sqsRrTip'))}">${t('sqsC_rr')} ${sqsUnit()}</span>`,sqsPjH=m=>{const X=sqX&&sqX.X;return`<span title="${esc(tp('sqsProjTip',{d:X?actDate(X.as):'—'}))}">Proj ${m}</span>`};
function sqsPaged(lens,list){const all=SQS.more[lens],shown=all?list:list.slice(0,SQ_PAGE);return{shown,rest:list.length-shown.length}}
function sqsMoreBtn(lens,rest){return rest>0?`<div class="sq-more"><button type="button" data-sqs-more="${lens}">${tp('sqsMore',{n:n(rest)})}</button></div>`:''}

/* ทุก SKU — the stock angle: where it is · how fast it sells · where it goes · what is open on it */
/* 1.10.12 · the all tab shows Priority too: the most urgent open item of the SKU (— = nothing open) */
const sqsPriAll=v=>v<3?sqUrg(['high','medium','low'][v]):'<span class="muted">—</span>';
function sqsAllTable(X){const open=sqsOpenBySku(SQS_TAB.sqStock),SV={high:0,medium:1,low:2},QC=typeof sqqOn==='function'&&sqqOn();
 const worst=sku=>(open.get(sku)||[]).reduce((m,[,a])=>Math.min(m,SV[a.sev]??3),3);
 const list=X.M.rows.filter(r=>sqsMatch(X,r,r.sku)).sort((a,b)=>(worst(a.sku)-worst(b.sku))||((a.stockoutDn??1e9)-(b.stockoutDn??1e9))||String(a.sku).localeCompare(String(b.sku)));
 if(!list.length)return`<div class="empty">${t('sqsNoMatch')}</div>`;const{shown,rest}=sqsPaged('all',list);
 const chips=r=>{const by={};(open.get(r.sku)||[]).forEach(([l,a])=>{const e=by[l]||(by[l]={n:0,sev:3,id:a.id});e.n++;if((SV[a.sev]??3)<e.sev){e.sev=SV[a.sev];e.id=a.id}});
  const ks=Object.keys(by);return ks.length?ks.map(l=>{const e=by[l],v=SQS_LENS.find(x=>x[0]===l)[1];return`<button type="button" class="sqs-chip s${e.sev}" data-sqs-chip="${l}" data-sqs-sku="${esc(r.sku)}" ${e.n===1?`data-sqs-open="${esc(e.id)}"`:''}>${SQ_DEF[v].icon} ${esc(t(v))}${e.n>1?` ×${e.n}`:''}</button>`}).join(''):`<span class="muted">—</span>`};
 const sum=k=>list.reduce((s,r)=>s+(+(typeof k==='function'?k(r):r[k])||0),0),pj=i=>sum(r=>Math.max(0,(r.projAll||[])[i]||0));
 return`<div class="tablewrap sqs-wrap"><table class="sqs-table sqs-all"><thead><tr>${sqsTh(t('sqsC_sku'),'sqs-sku')}${sqsTh(t('sqsC_stS'))}${sqsTh(t('sqsC_pri'))}${sqsTh(t('sqsC_wh'),'num')}${sqsTh(t('sqsC_cons'),'num')}${sqsTh(t('sqsC_tot'),'num')}${sqsTh(t('sqsC_po'),'num')}${sqsTh(sqsRrH(),'num')}${sqsTh(sqsDocH(),'num')}${sqsTh(sqsPjH('1M'),'num sqs-pj')}${sqsTh(sqsPjH('3M'),'num sqs-pj')}${sqsTh(sqsPjH('6M'),'num sqs-pj')}${sqsTh(t('sqsC_out'))}${QC?sqqHead():''}</tr></thead>
 <tbody>${shown.map(r=>`<tr data-sqs-row="${esc(r.sku)}" data-st="${esc(r.skuStatus||'')}"><td class="sqs-sku"><b>${esc(r.name)}</b><div class="sq-sub">${esc([r.sku,r.brand].filter(Boolean).join(' · '))}</div>${(open.get(r.sku)||[]).length?`<div class="sqs-chips">${chips(r)}</div>`:''}</td><td class="sqs-stc">${sqsStPill(r.skuStatus)}</td><td class="sqs-urc">${sqsPriAll(worst(r.sku))}</td><td class="num">${sqsN(r.wh)}</td><td class="num">${sqsN(r.consAll)}</td><td class="num"><b>${sqsN(r.totalAll)}</b></td><td class="num">${r.openPO>0?sqsN(r.openPO):'—'}</td><td class="num">${sqsRr(r.rrTot)}</td><td class="num">${sqsN(r.doc)}</td>${(r.projAll||[null,null,null]).map(sqsProjCell).join('')}${sqsOutCell(r,X)}${QC?sqqCell(r.sku):''}</tr>`).join('')}</tbody>
 <tfoot><tr><td class="sqs-sku">${tp('sqsTotal',{n:n(list.length)})}</td><td></td><td></td><td class="num">${sqsN(sum('wh'))}</td><td class="num">${sqsN(sum('consAll'))}</td><td class="num">${sqsN(sum('totalAll'))}</td><td class="num">${sqsN(sum('openPO'))}</td><td class="num">${sqsRr(sum('rrTot'))}</td><td></td><td class="num">${sqsN(pj(0))}</td><td class="num">${sqsN(pj(1))}</td><td class="num">${sqsN(pj(2))}</td><td></td>${QC?sqqFoot(list):''}</tr></tfoot></table></div>${sqsMoreBtn('all',rest)}`}

/* the 5 work views — the manage angle: one row = one S&OP item, with the stock columns that decide it (fits 1440: urgency = row stripe + pill under the name · stock = total with warehouse · consignment under it · recommendation + due in one cell) */
function sqsItemCell(a,r,sku){const nm=r?r.name:sqSkuName(sku),known=!!nm&&nm!==sku;
 return`<td class="sqs-sku"><b>${esc(known?nm:sku)}</b><div class="sq-sub">${known?esc([sku,r&&r.brand].filter(Boolean).join(' · ')):esc(t('sqsNoName'))}</div></td><td class="sqs-stc">${r?sqsStPill(r.skuStatus):'<span class="muted">—</span>'}</td><td class="sqs-urc">${sqUrg(a.sev)}</td>`}
function sqsStockCell(r){return r?`<td class="num"><b>${sqsN(r.totalAll)}</b><div class="sq-sub">${sqL('คลัง','WH')} ${sqsN(r.wh)}</div><div class="sq-sub">${sqL('ฝาก','Cons.')} ${sqsN(r.consAll)}</div></td>`:'<td class="num">—</td>'}
function sqsDoCell(a,I,what){return`<td class="sqs-do">${what?`<div class="sq-sub">${esc(what)}</div>`:''}<b>${esc(I.act||'—')}</b>${I.qty?` <span class="sq-sub">· ${tp('sqQty',{n:esc(I.qty)})}</span>`:''}${I.val>0&&sqMoneyOk()?`<div class="sq-sub">${tp('sqRisk',{v:n(Math.round(I.val))})}</div>`:''}${SQ_OPEN(a)?`<div class="sq-sub">${sqDueTxt(a)}</div>`:''}</td>`}
function sqsLensTable(lens,X){const list=sqsItems(lens,X),open=list.filter(SQ_OPEN),closed=list.filter(a=>!SQ_OPEN(a));
 if(lens==='short'){const out=a=>{const r=X.row.get(a.sku),d=r&&r.stockoutDn;return d!=null&&isFinite(d)?d:1e9};open.sort((a,b)=>out(a)-out(b))}   // v1.10.9: ของหมดใกล้สุดก่อน
 if(!list.length)return`<div class="empty">${SQS.q||SQS.st||SQS.se?t('sqsNoMatch'):t('sqsNone')}</div>`;const{shown,rest}=sqsPaged(lens,open),rows=shown.concat(closed);
 const tr=(a,cells)=>`<tr data-sq-row="${a.id}" data-sev="${a.sev}" data-st="${a.status}" class="sqs-sev-${a.sev}${SQ_OPEN(a)?'':' sq-gone'}">${cells}<td>${sqEndCell(a)}</td></tr>`;
 const head=x=>`<thead><tr>${x}${sqsTh(t('sqsC_act'))}${sqsTh('')}</tr></thead>`;let H='',B='';
 if(lens==='short'||lens==='excess'){const thr=X.S.overstockDoc||180;
  H=head(sqsItemH()+sqsTh(t('sqsC_tot'),'num')+sqsTh(t('sqsC_po'),'num')+sqsTh(sqsRrH(),'num')+sqsTh(sqsDocH(),'num')+(lens==='short'?sqsTh(t('sqsC_out'))+sqsTh(sqsPjH('1M'),'num sqs-pj')+sqsTh(sqsPjH('2M'),'num sqs-pj')+sqsTh(sqsPjH('3M'),'num sqs-pj'):sqsTh(t('sqsC_ex'),'num')+sqsTh(sqsPjH('3M'),'num sqs-pj')+sqsTh(sqsPjH('6M'),'num sqs-pj')));
  B=rows.map(a=>{const r=X.row.get(a.sku),I=sqInfo(a,X);if(!r)return tr(a,sqsItemCell(a,null,a.sku)+`<td colspan="${lens==='short'?8:7}" class="muted">—</td>`+sqsDoCell(a,I));const P=r.projAll||[];
   const ex=Math.max(0,Math.round(r.totalAll-(r.rrTot||0)*thr));
   return tr(a,sqsItemCell(a,r,a.sku)+sqsStockCell(r)+`<td class="num">${r.openPO>0?sqsN(r.openPO):'—'}</td><td class="num">${sqsRr(r.rrTot)}</td>`
    +(lens==='short'?`<td class="num${r.doc<(r.lt||0)?' sqs-red':''}">${sqsN(r.doc)}</td>${sqsOutCell(r,X)}${sqsProjCell(P[0])}${sqsProjCell(r.proj2All)}${sqsProjCell(P[1])}`
     :`<td class="num sqs-amb">${sqsN(r.doc)}<div class="sq-sub">${tp('sqsLimit',{n:n(thr)})}</div></td><td class="num">${sqsN(ex)}${sqMoneyOk()&&ex?`<div class="sq-sub">${sqBaht(ex*(r.cost||0))}</div>`:''}</td>${sqsProjCell(P[1])}${sqsProjCell(P[2])}`)+sqsDoCell(a,I))}).join('')}
 else if(lens==='late'){
  H=head(sqsTh(t('sqsC_poNo'))+sqsItemH()+sqsTh(t('sqsC_eta'))+sqsTh(t('sqsC_tot'),'num')+sqsTh(sqsRrH(),'num')+sqsTh(sqsDocH(),'num')+sqsTh(t('sqsC_out')));
  B=rows.map(a=>{const p=X.po.get(a.ref)||{},r=X.row.get(a.sku),I=sqInfo(a,X),gap=r&&p.eta!=null&&r.stockoutDn!=null&&isFinite(r.stockoutDn)?p.eta-r.stockoutDn:0;
   return tr(a,`<td class="sqs-po"><b>${esc(a.ref||'—')}</b><div class="sq-sub">${esc(p.supplier||'')}</div><div class="sq-sub">${sqsN(p.qty)} ${sqL('ชิ้น','units')}</div></td>${sqsItemCell(a,r,a.sku)}
    <td>${p.eta!=null?actDate(p.eta):'—'}${p.late>0?`<div class="sq-sub sq-late">${tp('sqOver',{n:p.late})}</div>`:p.status==='Delayed'?`<div class="sq-sub">${sqL('Supplier แจ้งเลื่อน','Supplier delay')}</div>`:''}</td>
    ${sqsStockCell(r)}<td class="num">${r?sqsRr(r.rrTot):'—'}</td><td class="num">${r?sqsN(r.doc):'—'}</td>${gap>0?`<td class="sqs-red">${actDate(r.stockoutDn)}<div class="sq-sub">${tp('sqsBefore',{n:n(gap)})}</div></td>`:sqsOutCell(r,X)}`+sqsDoCell(a,I))}).join('')}
 else{
  H=head(sqsTh(t('sqsC_acc'))+sqsItemH()+sqsTh(t('sqsC_at'),'num')+sqsTh(`${t('sqsC_so')} ${sqsUnit()}`,'num')+sqsTh(t('sqsC_wos'),'num')+sqsTh(t('sqsC_outAcc'))+sqsTh(t('sqsC_whR'),'num'));
  B=rows.map(a=>{const r=X.row.get(a.sku),j=sqsAcc(X,a.acc),A=j!=null?X.DB.accounts[j]:null,I=sqInfo(a,X),at=r&&j!=null?r.cons[j]||0:null,rr=r&&j!=null?r.rr[j]||0:0;
   const wos=at==null?null:rr>0?at/(rr*7):(at>0?Infinity:0),out=at!=null&&rr>0?X.as+Math.floor(at/rr):null;
   return tr(a,`<td class="sqs-acc"><b>${esc(A?A.name:a.acc||'—')}</b><div class="sq-sub">${esc(A?A.channel||'':'')}</div></td>${sqsItemCell(a,r,a.sku)}<td class="num">${sqsN(at)}</td><td class="num">${sqsRr(rr)}</td>
    <td class="num">${wos==null?'—':isFinite(wos)?n(Math.round(wos*10)/10):'∞'}</td><td class="${out!=null&&out-X.as<=14?'sqs-red':''}">${out!=null?actDate(out):'—'}</td><td class="num">${r?sqsN(r.wh):'—'}</td>`+sqsDoCell(a,I,I.what))}).join('')}
 return`<div class="tablewrap sqs-wrap"><table class="sqs-table sq-table sqs-${lens}">${H}<tbody>${B}</tbody></table></div>${sqsMoreBtn(lens,rest)}`}

/* ---------------------------------------------------------------- one SKU, everywhere it is (row click on ทุก SKU) */
function sqsSkuDrawer(sku){const X=sqCtx();if(!X)return;const r=X.row.get(sku);if(!r)return;const DB=X.DB,U=sqsUnit();
 const loc=[`<tr><td><b>${t('sqsWhLoc')}</b></td><td class="num">${sqsN(r.wh)}</td><td class="num">—</td><td class="num">—</td></tr>`];
 DB.accounts.forEach((A,j)=>{const c=r.cons[j]||0,rr=r.rr[j]||0;if(c<=0&&rr<=0)return;const wos=A.is_consignment?(rr>0?c/(rr*7):(c>0?Infinity:0)):null;
  loc.push(`<tr><td>${esc(A.name)}<div class="sq-sub">${esc(A.channel||'')}${A.is_consignment?'':' · '+t('sqsSellWh')}</div></td><td class="num">${A.is_consignment?sqsN(c):'—'}</td><td class="num">${sqsRr(rr)}</td><td class="num">${wos==null?'—':isFinite(wos)?n(Math.round(wos*10)/10):'∞'}</td></tr>`)});
 const pos=X.I.po.filter(p=>p.type==='po'&&p.open&&p.sku===sku).sort((a,b)=>(a.eta??1e9)-(b.eta??1e9));
 const work=(sqsOpenBySku().get(sku)||[]).map(([l,a])=>{const I=sqInfo(a,X),v=SQS_LENS.find(x=>x[0]===l)[1];return`<li>${sqUrg(a.sev)} <b>${esc(t(v))}</b> · ${esc(I.what)}<div class="sq-sub">→ ${esc(I.act)}${I.qty?' · '+tp('sqQty',{n:esc(I.qty)}):''}</div><button type="button" class="quiet" data-sqs-open="${esc(a.id)}">${t('sqsOpen')} ↗</button></li>`}).join('');
 const P=r.projAll||[],k=[[t('sqsC_wh'),sqsN(r.wh)],[t('sqsC_cons'),sqsN(r.consAll)],[t('sqsC_po'),r.openPO>0?sqsN(r.openPO):'—'],[`${t('sqsC_rr')} ${U}`,sqsRr(r.rrTot)],[t('sqsC_doc'),sqsN(r.doc)],[t('sqsC_out'),r.stockoutDn!=null&&isFinite(r.stockoutDn)?actDate(r.stockoutDn):'—']];
 const links=[];if(workCanVisit('supOverview'))links.push(`<button type="button" data-s360="${esc(sku)}">${t('sqLink360')}</button>`);if(workCanVisit('supStock'))links.push(`<button type="button" data-sq-go="supStock" data-sq-sku="${esc(sku)}">${t('sqsStockPage')} ↗</button>`);
 const html=`<div class="sq-dw sqs-dw" data-sqs-dw="${esc(sku)}"><div class="sq-sub">${esc([sku,r.brand,r.category].filter(Boolean).join(' · '))} · ${sqsStPill(r.skuStatus)}</div><h3>${esc(r.name)}</h3>
  <div class="sqs-dk">${k.map(([l,x])=>`<div><small>${esc(l)}</small><b>${x}</b></div>`).join('')}</div>${typeof sqqDrawer==='function'?sqqDrawer(sku):''}
  <h4>${t('sqsProj')}</h4><div class="sqs-dk sqs-dk3">${['1M','3M','6M'].map((m,i)=>`<div class="${(P[i]||0)<=0.5?'neg':''}"><small>Proj ${m}</small><b>${sqsN(Math.max(0,P[i]||0))}</b></div>`).join('')}</div>
  <h4>${t('sqsWhere')}</h4><div class="tablewrap"><table class="sqs-loc"><thead><tr><th></th><th class="num">${t('sqsC_at')}</th><th class="num">${t('sqsC_so')} ${U}</th><th class="num">WOS</th></tr></thead><tbody>${loc.join('')}</tbody></table></div>
  <h4>${t('sqsPoOpen')}</h4>${pos.length?`<ul class="sq-hist">${pos.map(p=>`<li><b>${esc(p.no)}</b> · ${sqsN(p.qty)} · ETA ${p.eta!=null?actDate(p.eta):'—'}${p.late>0?` · <span class="sq-late">${tp('sqOver',{n:p.late})}</span>`:''}${p.supplier?' · '+esc(p.supplier):''}</li>`).join('')}</ul>`:`<p class="sq-sub">${t('sqsNoPo')}</p>`}
  <h4>${t('sqsOpenWork')}</h4>${work?`<ul class="sqs-work">${work}</ul>`:`<p class="sq-sub">${t('sqsNoWork')}</p>`}
  <div class="sq-links">${links.join('')}</div></div>`;
 cr6DwOpen({key:'sqs:'+sku,title:esc(t('sqStock')),html})}

/* ---------------------------------------------------------------- wiring: the 5 old queue ids open the merged page on their view */
const sqsNavBefore=navigate;navigate=function(v,...rest){if(SQS_OF[v]){SQS.lens=SQS_OF[v];v=sqsTabOf(SQS.lens);SQS.q=''}else if(SQS_TAB[v]&&view!==v){SQS.lens='';SQS.q=''}if(SQS_TAB[v])SQS.more={};return sqsNavBefore(v,...rest)};
let sqsQT=0;
document.addEventListener('click',e=>{if(!SQS_TAB[view])return;const el=e.target.closest&&e.target.closest('[data-sqs-lens],[data-sqs-rr],[data-sqs-more],[data-sqs-chip],[data-sqs-open],[data-sqs-row]');if(!el)return;const d=el.dataset;
 if(d.sqsLens){SQS.lens=d.sqsLens;return render()}
 if(d.sqsRr){SQS.rr=d.sqsRr;render();const w=document.getElementById('cr6Drawer');if(w&&!w.hidden&&/^sqs:/.test(w.dataset.key||''))sqsSkuDrawer(w.dataset.key.slice(4));return}
 if(d.sqsMore){SQS.more[d.sqsMore]=true;return render()}
 if(d.sqsOpen){e.stopPropagation();return sqDrawer(d.sqsOpen)}
 if(d.sqsChip){e.stopPropagation();SQS.lens=d.sqsChip;SQS.q=d.sqsSku||'';return render()}
 if(d.sqsRow){if(e.target.closest('button,a,input,select,textarea'))return;return sqsSkuDrawer(d.sqsRow)}});
document.addEventListener('input',e=>{if(!SQS_TAB[view]||e.target.id!=='sqsQ')return;SQS.q=e.target.value;clearTimeout(sqsQT);sqsQT=setTimeout(()=>{render();const i=document.getElementById('sqsQ');if(i){i.focus();const L=i.value.length;try{i.setSelectionRange(L,L)}catch(x){}}},220)});
document.addEventListener('change',e=>{if(!SQS_TAB[view]||!['sqsSt','sqsSe'].includes(e.target.id))return;SQS[e.target.id==='sqsSt'?'st':'se']=e.target.value;render()});
/* breadcrumb group: an analysis page sits under การวางแผน (its menu entry = การวิเคราะห์) · an old queue id under งาน Supply */
if(typeof c5GroupOf==='function'){const sqGrpBefore=c5GroupOf;c5GroupOf=function(v){return sqGrpBefore(SQ_MENU_HIDE.includes(v)?'supAnalysis':SQS_OF[v]?sqsTabOf(SQS_OF[v]):v)}}
