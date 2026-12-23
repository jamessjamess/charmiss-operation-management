/* ops-q8.js — v1.10.1 · CR-08 (asked 4 Dec 2026): the Quota page made easier + the Quota allocation set ("ชุดจัดสรร Quota")
   A · one page, 4 KPI cards, one row of 4 tabs (ภาพรวม · คำขอและการโยก · รอบจัดสรร · Quota ไม่ขาย). ภาพรวม = one row per SKU, channels as columns
       (Actual Balance → ยอดขายเดือนนี้ → Quota ตามช่องทาง → Quota คงเหลือ → ควรทำ). Old tabs redirect: base → ภาพรวม · gap → ภาพรวม + ไม่พอขาย ·
       batch → คำขอและการโยก · cycle → รอบจัดสรร · stage → ภาพรวม with the stage table open. WMS moves to จัดการ Stock; เบิกสินค้า is its own menu.
   B · allocation set: one draft per user (stored as a Batch, q8:true), filled from the system proposal, checked per SKU, sent once, approved / sent
       back per SKU / rejected by the Sales Director, applied all-or-nothing. Sales ask for more (ขอ Quota เพิ่ม) → the Planner pulls it into a set.
   C · cycle settings (monthly · weekly "รอเปิดใช้" — allocations, holds and the Supply feed are month-bound) · free quota at the end: back to the pool / carry.
   Quota formulas are unchanged: Q · จอง · ล็อก · ใช้แล้ว come from cr7QuotaState; ว่าง = Q − จอง − ล็อก − ใช้แล้ว; short < fitLow % / under > fitHigh % of the
   Supply expected sales; Quota เกินสต็อก = open free quota (Σ max(0, free) per account, as the old reconciliation card) > Actual Balance (WMS ready to allocate,
   already net of reserved / locked holds). */
// v1.10.6 (ops-pool.js): 4 Quota pools — MARCOM/KOL (KOL + Affiliate) is a pool like the others and moves in the allocation set
const Q8_CH=['MT','TT','ECOM','MARCOM/KOL'],Q8_ED=Q8_CH,Q8_CHC={MT:'b',TT:'g',ECOM:'o','MARCOM/KOL':'x'};
/** v1.10.7 Phase 1: no sales forecast on the Quota page — Quota = what we want to sell (ตั้งต้น · ใช้ไป · คงเหลือ per pool), checked against stock ·
    true = Phase 2: forecast column (คาดทั้งเดือน), short / underused / selling-fast, the forecast proposal */
const Q8_FC=false;
const Q8={tab:'ov',f:'all',ch:'all',se:'all',ps:'all',gb:'series',q:'',gc:new Set(),exp:new Set(),sel:new Set(),rf:'mine',stOpen:false,pg:null,cur:null};
let q8M=null;
Object.assign(dict.th,{stockoverview:'เบิกสินค้า',q8Tab_ov:'ภาพรวม',q8Tab_req:'คำขอและการโยก',q8Tab_cyc:'รอบจัดสรร',q8Tab_ns:'Quota ไม่ขาย',cr7QmTab_cycle:'รอบจัดสรร'});
Object.assign(dict.en,{stockoverview:'Stock issues',q8Tab_ov:'Overview',q8Tab_req:'Requests & moves',q8Tab_cyc:'Allocation cycle',q8Tab_ns:'Non-sale quota',cr7QmTab_cycle:'Allocation cycle'});
if(window.I18N)I18N.add({set_paceFast:'ขายเร็วเมื่อ % ขายแล้วของยอดคาด สูงกว่า % เวลาที่ผ่านไปเกิน',set_paceSlow:'ขายช้าเมื่อ % ขายแล้วของยอดคาด ต่ำกว่า % เวลาที่ผ่านไปเกิน',pt_u:'จุด'},
 {set_paceFast:'Selling fast when sold % of forecast is above the elapsed % by more than',set_paceSlow:'Selling slow when sold % of forecast is below the elapsed % by more than',pt_u:'points'});
const q8P=(c,tx)=>`<span class="pill q8-${c}">${tx}</span>`;
const q8RN=r=>({planner:'Planner',director:'Sales Director',admin:'Admin',manager:'Sales Manager',salesRep:'Sales',salesAdmin:'Sales Admin',ceo:'CEO',system:'System'})[r]||r||'—';

/* ---------------------------------------------------------------- rights (B1) */
function q8CanAlloc(){return!!session&&(session.role==='admin'||(['planner','director'].includes(session.role)&&fuCan('quota.allocate')))}
function q8CanApprove(){return!!session&&(session.role==='admin'||(session.role==='director'&&(fuCan('quota.batch')||fuCan('quota.batch.cross'))))}
function q8CanReq(){return!!session&&!q8CanAlloc()&&fuCan('quota.request')}
function q8MyChs(){if(!session)return new Set();if(['marcom','marcomLead'].includes(session.role))return new Set(['MARCOM/KOL']);if(['admin','director','planner'].includes(session.role))return new Set(Q8_CH);
 return new Set((db.partners||[]).filter(p=>visiblePartner(p)).map(p=>qpCh(p.id)).filter(c=>c&&c!=='MARCOM/KOL'))}

/* ---------------------------------------------------------------- settings (A4 · C) */
function q8Cfg(){if(!db.q8Cfg||typeof db.q8Cfg!=='object')db.q8Cfg={cycle:'M',carry:'back'};return db.q8Cfg}
function q8Par(X){const S=(X&&X.S)||{};return{lo:S.fitLow??80,hi:S.fitHigh??120,fast:S.paceFast??15,slow:S.paceSlow??20}}
const q8CyN=()=>q8Cfg().cycle==='W'?L('สัปดาห์','week'):L('เดือน','month');
const Q8_MTH=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'],Q8_MEN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const q8Mn=m=>(lang==='en'?Q8_MEN:Q8_MTH)[+m.slice(5,7)-1]+' '+m.slice(0,4);
/** % of the current cycle gone (day of the feed month) */
function q8El(){const m=cr7CurMonth(),d=String(opsDay()),[y,mo]=m.split('-').map(Number),dim=new Date(y,mo,0).getDate(),day=d.slice(0,7)===m?Number(d.slice(8,10)):d.slice(0,7)>m?dim:0;return Math.round(day/dim*100)}
/** cut-off for edits: the 20th (monthly) */
function q8Cut(){const d=String(opsDay()),m=d.slice(0,7);let c=m+'-20';if(d>c)c=cr7MonthAdd(m,1)+'-20';const left=Math.max(0,Math.round((new Date(c+'T00:00:00')-new Date(d+'T00:00:00'))/864e5));
 return{txt:L('ปิดรับแก้ ','Edits close ')+(+c.slice(8))+' '+(lang==='en'?Q8_MEN:Q8_MTH)[+c.slice(5,7)-1]+L(' · เหลือ ',' · ')+left+L(' วัน',' days left'),hot:left<=1}}

/* ---------------------------------------------------------------- the model: one row per SKU, channels as columns */
function q8Series(nm){const w=String(nm||'').split(/\s+/).filter(Boolean),i=w.findIndex(x=>/\d/.test(x)||x==='·');return(i>0?w.slice(0,i):w).join(' ')||String(nm||'')}
function q8Model(){if(q8M)return q8M;if(typeof sqCtx!=='function')return null;let X=null;try{X=(typeof supReady!=='function'||supReady())?sqCtx():null}catch(e){X=null}if(!X||!X.Q)return null;
 const m=cr7CurMonth(),P=q8Par(X),K=new Map(),pairs=new Map();
 const get=s=>{let k=K.get(s);if(!k){const ms=opsMaster(s)||{},nm=ms.name||(typeof sqSkuName==='function'&&sqSkuName(s))||s;let stk=0;try{stk=Math.round(Number(workPhysicalAvailable(s))||0)}catch(e){}k={sku:s,name:nm,brand:ms.brand||'—',series:q8Series(nm),ps:(typeof cr7SkuStatus==='function'?cr7SkuStatus(s):'Active'),c:{},stk};K.set(s,k)}return k};
 const cell=(k,ch)=>k.c[ch]||(k.c[ch]={ch,q:0,r:0,l:0,u:0,fo:0,fc:0,pids:{}});
 // v1.10.6: one cell per pool — every account of the channel, whoever is signed in · pids = where the quota sits (accounts · non-sale rows 'NS:type')
 const SH=q8Shown(),hm=cr7HoldMonth(),skus=new Set(),fcOf={};
 (db.allocations||[]).forEach(a=>{if(a.status==='approved'&&(a.month||m)===m)skus.add(a.sku)});
 (typeof cr7NsQuota==='function'?cr7NsQuota():[]).forEach(q=>{if(q.status==='approved'&&q.month===hm)skus.add(q.sku)});
 cr7Holds().forEach(h=>{if(h.state!=='released')skus.add(h.sku)});
 (Q8_FC?X.Q.pairs||[]:[]).forEach(p=>{const ch=qpCh(p.accId)||(['MT','TT','ECOM'].includes(p.channel)?p.channel:null),e=Number(p.expected)||0;if(!ch||!(e>0))return;skus.add(p.sku);
  const f=fcOf[p.sku+'|'+ch]||(fcOf[p.sku+'|'+ch]={t:0,by:{}});f.t+=e;f.by[p.accId]=(f.by[p.accId]||0)+e});
 // Phase 1: the Planner sees every SKU with stock ready, so a SKU without quota can get some
 skus.forEach(s=>SH.forEach(ch=>{const S=qpState(ch,s,true),f=fcOf[s+'|'+ch];if(!(S.approved||S.reserved||S.locked||S.used||f))return;
  const x=cell(get(s),ch);x.q=S.approved;x.r=S.reserved;x.l=S.locked;x.u=S.used;x.fo=Math.max(0,S.free);x.fc=ch==='MARCOM/KOL'?S.approved:(f?f.t:0);
  S.parts.forEach(p=>{x.pids[p.id]={q:p.q,free:p.free,cap:p.cap,exp:(f&&f.by[p.id])||0,ns:p.ns||null}});if(f)Object.entries(f.by).forEach(([pid,e])=>{if(!x.pids[pid])x.pids[pid]={q:0,free:0,cap:0,exp:e}})}));
 // v1.10.8: after the pools, so a SKU whose quota sits only outside the pools (Direct) still gets its row
 if(!Q8_FC&&q8CanAlloc()&&typeof masterSkuList==='function')masterSkuList().forEach(ms=>{const s=ms&&ms.sku;if(!s||K.has(s))return;let st=0;try{st=Number(workPhysicalAvailable(s))||0}catch(e){}if(st>0)get(s)});
 if(q8CanAlloc())K.forEach(k=>SH.forEach(ch=>{if(!k.c[ch]){const x=cell(k,ch);if(ch==='MARCOM/KOL')x.pids['NS:kol']={q:0,free:0,cap:0,exp:0,ns:'kol'}}}));   // an empty pool can still receive quota in a set
 const EL=q8El(),out=[];
 K.forEach(k=>{const cs=Q8_CH.map(c=>k.c[c]).filter(Boolean);if(!cs.length)return;
  cs.forEach(x=>{x.q=Math.round(x.q);x.fc=Math.round(x.fc);x.free=x.q-x.r-x.l-x.u;x.pct=x.fc>0?Math.round(x.q/x.fc*100):null;
   x.st=!Q8_FC||x.ch==='MARCOM/KOL'?'ok':x.fc>0?(x.q/x.fc*100<P.lo?'short':x.q/x.fc*100>P.hi?'under':'ok'):(x.q>0?'under':'ok')});
  ['q','r','l','u','free','fc','fo'].forEach(f=>k[f]=cs.reduce((a,x)=>a+x[f],0));
  k.used=k.r+k.l+k.u;k.rl=k.r+k.l;k.noq=!k.q&&k.stk>0;k.d=k.stk-k.fo;k.over=k.d<0;k.pool=Math.max(0,k.d);k.short=cs.some(x=>x.st==='short');k.under=cs.some(x=>x.st==='under');k.ok=!k.over&&!k.short&&!k.under;
  k.p=k.fc>0?Math.round(k.u/k.fc*100):0;k.fast=k.fc>0&&k.p>EL+P.fast;k.slow=k.fc>0&&k.p<EL-P.slow;out.push(k)});
 out.sort((a,b)=>(a.ok-b.ok)||(b.short-a.short)||(b.over-a.over)||a.sku.localeCompare(b.sku));
 q8M={rows:out,by:new Map(out.map(k=>[k.sku,k])),EL,P,m,SH};return q8M}
/** the pool columns of the page: the pools this user sees (v1.10.6) */
function q8Cols(){return(q8M&&q8M.SH)||Q8_CH}
const q8Match=(k,f)=>f==='all'||(f==='fast'?k.fast:f==='over'?k.over:f==='noq'?k.noq:f==='ok'?(k.ok&&!k.fast&&(Q8_FC||!k.noq)):f==='short'?k.short:f==='under'?k.under:false);
const q8Gap=(q,fc,st)=>st==='short'?`<div class="q8-up sm">${L('ขาด','short')} ${n(fc-q)}</div>`:st==='under'?`<div class="q8-yl sm">${L('เกิน','over')} ${n(q-fc)}</div>`:`<div class="q8-dn sm">${L('พอดี','fits')}</div>`;

/* ---------------------------------------------------------------- ควรทำ (A5): one label per SKU, first match wins */
function q8Act(k){const d=k.d,sur=d>Math.max(200,k.stk*.3);
 if(!Q8_FC){if(d<0)return['o',L('ลด Quota','Cut quota'),L('เกินสต็อก ','Above stock by ')+n(-d),'movePool'];   // v1.11.19: no "หรือเร่ง PO"
  if(k.noq)return['b',L('ตั้ง Quota','Set quota'),L('สต็อกพร้อม ','Stock ready ')+n(k.stk),'movePool'];return['g',L('พอ','Fits'),L('สต็อกเหลือ ','Stock left ')+n(d),'']}
 if(k.short&&d<0)return['r',L('เร่ง PO / จัดลำดับ','Expedite PO / prioritise'),L('สต็อกขาด ','Stock short ')+n(-d),'stock'];
 if(k.short&&k.under)return['b',L('จัดสรร Quota','Allocate quota'),d>0?L('ส่วนกลางเหลือ ','Pool left ')+n(d):L('ภายในยอดเดิม','Within the total'),'move'];
 if(k.short&&d>0)return['b',L('เพิ่มจากส่วนกลาง','Add from the pool'),L('ส่วนกลางเหลือ ','Pool left ')+n(d),'movePool'];
 if(k.short)return['r',L('เร่ง PO','Expedite PO'),L('สต็อกพอดี Quota','Stock = quota'),'stock'];
 if(d<0)return['o',L('ลด Quota','Cut quota'),L('สต็อกขาด ','Stock short ')+n(-d),'move'];
 if(k.under&&sur)return['y',L('ระบาย / โปรโมชัน','Sell-through / promotion'),L('สต็อกเหลือ ','Stock left ')+n(d),'stock'];
 if(k.under)return['y',L('ปล่อย Quota คืน','Release quota'),L('สต็อกเหลือ ','Stock left ')+n(d),'move'];
 if(k.fast)return['y',L('เฝ้าดู: ขายเร็ว','Watch: selling fast'),L('ขายแล้ว ','Sold ')+k.p+'% · '+q8CyN()+L('ผ่าน ',' gone ')+q8M.EL+'%','exp'];
 return['x',L('ปกติ','Normal'),L('สต็อกเหลือ ','Stock left ')+n(d),'']}

/* ---------------------------------------------------------------- allocation set: proposal · moves · checks (B4 · B5) */
const q8Cs=k=>Q8_ED.filter(c=>k.c[c]).map(c=>k.c[c]);
const q8Min=x=>x.r+x.l+x.u;
const q8Base=k=>q8Cs(k).reduce((a,x)=>a+x.q,0);
function q8Sur(k){return q8Cs(k).reduce((a,x)=>a+Math.max(0,x.q-Math.max(q8Min(x),x.fc)),0)}
/** target = max(minimum, forecast) · only the surplus above target moves, pro rata, to channels below target · pool mode then adds from unallocated Actual */
function q8Suggest(k,pool){if(!Q8_FC){const cs=q8Cs(k),o={};cs.forEach(x=>o[x.ch]=x.q);if(pool&&k.over){let need=-k.d;cs.slice().sort((a,b)=>(b.q-q8Min(b))-(a.q-q8Min(a))).forEach(x=>{if(need<=0)return;const c=Math.min(need,Math.max(0,x.q-q8Min(x)));o[x.ch]-=c;need-=c})}return o}
 const cs=q8Cs(k),tg=cs.map(x=>Math.max(q8Min(x),x.fc)),sur=cs.map((x,j)=>Math.max(0,x.q-tg[j])),need=cs.map((x,j)=>Math.max(0,tg[j]-x.q)),
 Su=sur.reduce((a,b)=>a+b,0),Ne=need.reduce((a,b)=>a+b,0),give=Math.min(Su,Ne),add=pool?Math.max(0,Math.min(Ne-give,k.pool)):0;
 const res=cs.map((x,j)=>x.q-(Su?Math.floor(sur[j]*give/Su):0)+(Ne?Math.floor(need[j]*(give+add)/Ne):0));
 let d=q8Base(k)+add-res.reduce((a,b)=>a+b,0);for(let j=0;d!==0&&j<cs.length;j++){const step=d>0?(need[j]?d:0):(sur[j]?Math.max(d,-(res[j]-tg[j])):0);res[j]+=step;d-=step}
 const o={};cs.forEach((x,j)=>o[x.ch]=res[j]);return o}
function q8Moves(k,v){const POOL=L('ส่วนกลาง','Pool'),ds=q8Cs(k).map(x=>({ch:x.ch,d:(v[x.ch]??x.q)-x.q})),neg=ds.filter(x=>x.d<0).map(x=>({ch:x.ch,d:-x.d})),pos=ds.filter(x=>x.d>0),out=[];
 pos.forEach(p=>{let need=p.d;neg.forEach(m=>{if(need&&m.d){const q=Math.min(need,m.d);out.push([m.ch,p.ch,q]);m.d-=q;need-=q}});if(need)out.push([POOL,p.ch,need])});
 neg.forEach(m=>{if(m.d)out.push([m.ch,POOL,m.d])});return out}
function q8Check(k,v,pool){const e=[],cs=q8Cs(k),base=q8Base(k);cs.forEach(x=>{const nv=v[x.ch]??x.q;if(!Number.isSafeInteger(nv)||nv<0)e.push(x.ch+L(' ต้องเป็นจำนวนเต็ม ≥ 0',' must be a whole number ≥ 0'));else if(nv<x.q&&nv<q8Min(x))e.push(`${x.ch} ${L('ต่ำกว่ายอดที่ผูกกับออเดอร์แล้ว','is below the quota already tied to orders')} (${n(q8Min(x))})`)});
 const tot=cs.reduce((a,x)=>a+(v[x.ch]??x.q),0);
 if(!pool&&tot!==base)e.push(`${L('ผลรวมต้องเท่ายอดเดิม','The total must stay')} ${n(base)} (${L('ตอนนี้','now')} ${tot>base?L('เกิน','over'):L('ขาด','short')} ${n(Math.abs(tot-base))})`);
 if(pool&&tot-base>Math.max(0,k.d))e.push(`${L('Quota คงค้างเกิน Actual Balance','Open quota above the Actual Balance by')} ${n(tot-base-Math.max(0,k.d))} ${L('ชิ้น','units')}`);return e}
/** ให้ผลรวมเท่าเดิม: keep the last edited channel, cut from the most-over channel (not below the minimum), add to the most-under channel */
function q8Bal(k,pl,keep){if(pl.mode==='pool')return;const v=pl.v,cs=q8Cs(k);let d=cs.reduce((a,x)=>a+(v[x.ch]??x.q),0)-q8Base(k);
 const o=cs.filter(x=>x.ch!==keep).sort((a,b)=>d>0?((v[b.ch]-b.fc)-(v[a.ch]-a.fc)):((v[a.ch]-a.fc)-(v[b.ch]-b.fc)));
 for(const x of o){if(!d)break;if(d>0){const t=Math.min(Math.max(0,v[x.ch]-q8Min(x)),d);v[x.ch]-=t;d-=t}else{v[x.ch]-=d;d=0}}}

/* ---------------------------------------------------------------- allocation set store: a Batch with q8:true (1 set = 1 Batch, same id through resubmits) */
function q8Sets(){return cr7Batches().filter(b=>b.q8)}
function q8Get(id){return cr7Batches().find(b=>b.q8&&b.id===id)||null}
/** the set the user is building: an own set opened from "แก้ไขและส่งใหม่", else the own draft */
function q8Draft(){const me=cr7Uid();if(Q8.cur){const b=q8Get(Q8.cur);if(b&&b.by===me&&['draft','back'].includes(b.status))return b;Q8.cur=null}return q8Sets().find(b=>b.status==='draft'&&b.by===me)||null}
function q8NewSet(){db.cr7BatchSeq=(db.cr7BatchSeq||0)+1;const b={id:'QB-'+String(db.cr7BatchSeq).padStart(4,'0'),q8:true,lines:[],ids:[],plan:{},reason:'',why:'q8',status:'draft',by:cr7Uid(),byRole:session.role,at:Date.now(),month:cr7CurMonth(),oks:[],hist:[],back:{}};cr7Batches().push(b);persist();return b}
function q8Open(b,o){o=o||{};Q8.pg={id:b.id,mode:o.mode||'edit',f:o.f||'all',q:'',exp:o.exp||null,sel:new Set(),last:{},flag:{}};Q8.sel.clear()}
/** add SKUs to the user's set (no duplicates, system proposal filled in) · pool: true | false | 'auto' (pool only when no channel has a surplus but Actual is left) */
function q8Add(skus,o){o=o||{};if(!q8CanAlloc()){toast(L('บทบาทนี้ขอ Quota เพิ่มได้ · การจัดสรรทำโดย Planner / Sales Director','This role can ask for more quota · allocation is done by the Planner / Sales Director'));return null}
 const M=q8Model();if(!M)return null;const b=q8Draft()||q8NewSet();
 skus.forEach(s=>{const k=M.by.get(s);if(!k||!q8Cs(k).length)return;const pool=o.pool===true||(o.pool==='auto'&&!q8Sur(k)&&k.pool>0);
  if(!b.ids.includes(s)){b.ids.push(s);b.plan[s]={mode:pool?'pool':'same',v:q8Suggest(k,pool)}}else if(o.pool===true&&b.plan[s].mode!=='pool')b.plan[s]={mode:'pool',v:q8Suggest(k,true)}});
 Q8.cur=b.id;persist();if(o.open!==false){q8Open(b,{f:o.f,exp:o.exp});render();try{scrollTo(0,0)}catch(e){}}else render();return b}
function q8Info(b,s,M,review){const k=M.by.get(s),pl=b.plan[s];if(!k||!pl)return null;const pool=pl.mode==='pool',cs=q8Cs(k),v=pl.v;cs.forEach(x=>{if(v[x.ch]==null)v[x.ch]=x.q});
 const base=q8Base(k),tot=cs.reduce((a,x)=>a+v[x.ch],0),er=review?[]:q8Check(k,v,pool),left=k.d-(tot-base);
 const after=cs.map(x=>{const st=!Q8_FC?'ok':x.fc>0?(v[x.ch]/x.fc*100<M.P.lo?'short':v[x.ch]/x.fc*100>M.P.hi?'under':'ok'):(v[x.ch]>0?'under':'ok');return{ch:x.ch,st,gap:v[x.ch]-x.fc}}),unb=after.filter(a=>a.st!=='ok');
 return{s,k,v,pool,cs,tot,base,er,left,after,unb,changed:cs.some(x=>v[x.ch]!==x.q),mv:q8Moves(k,v)}}
function q8SetQty(b,M){M=M||q8Model();if(!b||!M)return 0;return b.ids.reduce((a,s)=>{const k=M.by.get(s),pl=b.plan[s];return a+(k&&pl?q8Moves(k,pl.v).reduce((c,m)=>c+m[2],0):0)},0)}
function q8Send(id,why){const b=q8Get(id),M=q8Model();if(!b||!M||b.by!==cr7Uid()||!['draft','back'].includes(b.status)||!q8CanAlloc())return{ok:false,error:t('denied')};
 const os=b.ids.map(s=>q8Info(b,s,M)).filter(Boolean);if(!os.some(o=>o.changed))return{ok:false,error:L('ยังไม่มีการเปลี่ยนแปลงในชุด','No change in the set')};
 if(os.some(o=>o.er.length))return{ok:false,error:L('มี SKU ผิดเงื่อนไข — แก้ก่อนส่ง','Some SKUs fail the checks — fix them first')};
 os.forEach(o=>{b.plan[o.s].before=Object.fromEntries(o.cs.map(x=>[x.ch,x.q]))});const re=b.status==='back';
 b.reason=String(why||'').trim().slice(0,200);b.status='approval';b.need=['director'];b.sentAt=Date.now();b.qty=q8SetQty(b,M);b.hist.push({at:Date.now(),by:cr7Uid(),act:re?'resend':'send'});b.back={};
 opsAudit('cr7QmAudit','set '+b.id+(re?' resent':' sent'),[],null,{skus:b.ids.length,qty:b.qty});if(Q8.cur===b.id)Q8.cur=null;persist();return{ok:true,id:b.id}}
function q8CanReview(b){return!!b&&!!b.q8&&b.status==='approval'&&q8CanApprove()&&b.by!==cr7Uid()}
function q8SendBack(id,flags){const b=q8Get(id);if(!q8CanReview(b))return{ok:false,error:t('denied')};const f=Object.fromEntries(Object.entries(flags||{}).filter(([s])=>b.ids.includes(s)).map(([s,c])=>[s,String(c||'').slice(0,200)]));
 if(!Object.keys(f).length)return{ok:false,error:L('ติ๊ก "ไม่เห็นด้วย" อย่างน้อย 1 SKU','Flag at least one SKU')};b.status='back';b.back=f;b.hist.push({at:Date.now(),by:cr7Uid(),act:'back',back:f});
 opsAudit('cr7QmAudit','set '+b.id+' sent back',[],null,{skus:Object.keys(f)});persist();return{ok:true}}
function q8Reject(id,reason){const b=q8Get(id);if(!q8CanReview(b))return{ok:false,error:t('denied')};reason=String(reason||'').trim();if(!reason)return{ok:false,error:t('required')};
 b.status='rejected';b.rejectReason=reason.slice(0,200);b.hist.push({at:Date.now(),by:cr7Uid(),act:'rejected',reason:b.rejectReason});opsAudit('cr7QmAudit','set '+b.id+' rejected',[],null,{reason:b.rejectReason});persist();return{ok:true}}
/** approve = every SKU at once (all-or-nothing): channel changes → account lines (cut the accounts with the most free quota · add to the account with the biggest shortage) */
function q8Apply(id){const b=q8Get(id);if(!q8CanReview(b))return{ok:false,error:b&&b.by===cr7Uid()?L('ผู้ส่งอนุมัติชุดของตัวเองไม่ได้','The sender cannot approve their own set'):t('denied')};
 q8M=null;const M=q8Model();if(!M)return{ok:false,error:t('required')};const m=cr7CurMonth(),lines=[],errs=[];
 b.ids.forEach(s=>{const k=M.by.get(s),pl=b.plan[s];if(!k||!pl){errs.push(s+': '+L('ไม่พบ SKU','SKU not found'));return}const cs=q8Cs(k);
  if(pl.before&&cs.some(x=>(pl.before[x.ch]??x.q)!==x.q)){errs.push(s+': '+L('Quota เปลี่ยนไปตั้งแต่ส่ง — ส่งกลับให้แก้','Quota changed since it was sent — send it back'));return}
  const e=q8Check(k,pl.v,pl.mode==='pool');if(e.length){errs.push(s+': '+e[0]);return}
  const cuts=[],adds=[];
  cs.forEach(x=>{const d=(pl.v[x.ch]??x.q)-x.q;
   // v1.10.6 pools: a cut needs free quota in the pool, and comes off this month's rows — the account with the most free first, then the largest row, then Tester / KOL rows
   if(d<0){let need=-d;if(need>Math.max(0,x.free))errs.push(`${s} · ${x.ch}: ${L('Quota ว่างไม่พอให้ลด','not enough free quota to cut')} ${n(need-Math.max(0,x.free))}`);
    else{Object.entries(x.pids).filter(([,p])=>p.cap>0).sort((a,c)=>((!!a[1].ns)-(!!c[1].ns))||(c[1].free-a[1].free)||(c[1].cap-a[1].cap)).forEach(([pid,p])=>{if(need<=0)return;const q=Math.min(p.cap,need);cuts.push({pid,qty:q});need-=q});
     if(need>0)errs.push(`${s} · ${x.ch}: ${L('Quota ของเดือนนี้ไม่พอให้ลด','not enough of this month quota to cut')} ${n(need)}`)}}
   else if(d>0){const acc=Object.entries(x.pids).filter(([id])=>!id.startsWith('NS:')).sort((a,c)=>((c[1].exp-c[1].q)-(a[1].exp-a[1].q))||(c[1].q-a[1].q))[0],
     tg=x.ch==='MARCOM/KOL'?'NS:kol':acc?acc[0]:qpPartners(x.ch)[0];if(!tg)errs.push(`${s} · ${x.ch}: ${L('ไม่มีคู่ค้าในช่องทาง','no account in the channel')}`);else adds.push({pid:tg,qty:d})}});
  const tc=cuts.reduce((a,c)=>a+c.qty,0),ta=adds.reduce((a,c)=>a+c.qty,0);if(ta>tc)cuts.push({pid:'POOL',qty:ta-tc});else if(tc>ta)adds.push({pid:'POOL',qty:tc-ta});
  let i=0;adds.forEach(a=>{let need=a.qty;while(need>0&&i<cuts.length){const c=cuts[i],q=Math.min(c.qty,need);if(q>0)lines.push({sku:s,from:c.pid,to:a.pid,qty:q});c.qty-=q;need-=q;if(c.qty<=0)i++}})});
 if(errs.length){b.lastCheck={at:Date.now(),errors:errs};persist();return{ok:false,error:L('ยังไม่ได้อนุมัติ (ไม่มีอะไรเปลี่ยน) · ','Not approved (nothing changed) · ')+errs[0],errors:errs}}
 const log=[],hm=cr7HoldMonth();lines.forEach(l=>{
  if(String(l.from).startsWith('NS:')){const tp=l.from.slice(3);let left=l.qty;cr7NsQuota().filter(q=>q.type===tp&&q.sku===l.sku&&q.month===hm&&q.status==='approved').sort((a,c)=>c.qty-a.qty).forEach(q=>{if(left<=0)return;const d=Math.min(q.qty,left);if(!d)return;log.push({id:q.id,ns:true,d:-d});q.qty-=d;left-=d})}
  else if(l.from!=='POOL'){let left=l.qty;(db.allocations||[]).filter(a=>a.partner===l.from&&a.sku===l.sku&&a.status==='approved'&&(a.month||m)===m).forEach(a=>{if(left<=0)return;const q=Math.min(a.qty,left);if(!q)return;log.push({id:a.id,d:-q});a.qty-=q;left-=q})}
  if(String(l.to).startsWith('NS:')){db.cr7NsSeq=(db.cr7NsSeq||0)+1;const q={id:'NQ-'+String(db.cr7NsSeq).padStart(4,'0'),type:l.to.slice(3),sku:l.sku,qty:l.qty,month:hm,status:'approved',by:b.by,byRole:b.byRole||'planner',at:Date.now(),decidedBy:cr7Uid(),decidedAt:Date.now(),note:'set '+b.id};cr7NsQuota().push(q);log.push({id:q.id,ns:true,created:true,d:l.qty})}
  else if(l.to!=='POOL'){let to=(db.allocations||[]).find(a=>a.partner===l.to&&a.sku===l.sku&&a.status==='approved'&&(a.month||m)===m);if(!to){to={id:'AL-'+b.id+'-'+l.to+'-'+l.sku,partner:l.to,sku:l.sku,qty:0,status:'approved',month:m,erp:'synced',note:'set '+b.id,time:Date.now()};db.allocations.push(to);log.push({id:to.id,created:true,d:0})}to.qty+=l.qty;log.push({id:to.id,d:l.qty})}});
 b.lines=lines;b.applied=log;b.status='applied';b.appliedAt=Date.now();b.oks.push({by:cr7Uid(),role:session.role,at:Date.now()});b.hist.push({at:Date.now(),by:cr7Uid(),act:'applied'});
 opsAudit('cr7QmAudit','set '+b.id+' applied',[...new Set(lines.flatMap(l=>[l.from,l.to]).filter(p=>p!=='POOL'&&!String(p).startsWith('NS:')))],null,{skus:b.ids.length,lines:lines.length});q8M=null;persist();return{ok:true,batch:b}}

/* ---------------------------------------------------------------- ขอ Quota เพิ่ม (B8) */
function q8Reqs(){if(!Array.isArray(db.q8Reqs))db.q8Reqs=[];return db.q8Reqs}
function q8ReqNew(sku,ch,qty,why){if(!q8CanReq())return{ok:false,error:t('denied')};qty=Number(qty);why=String(why||'').trim();
 if(!Q8_ED.includes(ch)||!q8MyChs().has(ch)||!opsMaster(sku))return{ok:false,error:t('denied')};if(!Number.isSafeInteger(qty)||qty<1||qty>1e6||!why)return{ok:false,error:t('required')};
 db.q8ReqSeq=(db.q8ReqSeq||0)+1;const r={id:'QR-'+String(db.q8ReqSeq).padStart(4,'0'),sku,ch,qty,why:why.slice(0,200),by:cr7Uid(),byRole:session.role,at:Date.now(),status:'wait'};q8Reqs().push(r);
 opsAudit('cr7QmAudit','quota request '+r.id,[],null,{sku,ch,qty});persist();return{ok:true,req:r}}
function q8ReqPull(id){const r=q8Reqs().find(x=>x.id===id);if(!r||r.status!=='wait'||!q8CanAlloc())return{ok:false,error:t('denied')};const M=q8Model(),k=M&&M.by.get(r.sku);if(!k||!k.c[r.ch])return{ok:false,error:L('ไม่พบ SKU / ช่องทางในตาราง Quota','SKU / channel not in the quota table')};
 const b=q8Add([r.sku],{open:false});if(!b)return{ok:false,error:t('denied')};const pl=b.plan[r.sku],x=k.c[r.ch];pl.v[r.ch]=x.q+r.qty;q8Bal(k,pl,r.ch);
 r.status='pulled';r.set=b.id;r.note=L('ดึงเข้าชุดจัดสรรแล้ว','Pulled into an allocation set')+' · '+b.id;q8Open(b,{exp:r.sku});Q8.pg.last[r.sku]=r.ch;opsAudit('cr7QmAudit','quota request '+r.id+' pulled',[],null,{set:b.id});persist();return{ok:true,set:b.id}}
function q8ReqReject(id,reason){const r=q8Reqs().find(x=>x.id===id);if(!r||r.status!=='wait'||!q8CanAlloc())return{ok:false,error:t('denied')};reason=String(reason||'').trim();if(!reason)return{ok:false,error:t('required')};
 r.status='rejected';r.note=reason.slice(0,200);opsAudit('cr7QmAudit','quota request '+r.id+' rejected',[],null,{reason});persist();return{ok:true}}

/* ---------------------------------------------------------------- requests list (B7): ขอ Quota เพิ่ม · ชุดจัดสรร (old requests and old batches included) */
function q8ReqRows(){const me=cr7Uid(),A=q8CanAlloc(),D=q8CanApprove(),PL=A&&session.role!=='director',my=q8MyChs(),rows=[];
 const chOf=pid=>pid==='POOL'?L('ส่วนกลาง','Pool'):qpEnd(pid);
 q8Reqs().forEach(r=>{const own=r.by===me;if(!A&&!D&&!own&&!my.has(r.ch))return;const st=r.status==='wait'?'wait':r.status==='rejected'?'rej':'done';
  rows.push({t:'req',id:r.id,why:r.why+' · '+q8RN(r.byRole),sku:r.sku,ft:'— → '+r.ch,qty:r.qty,who:st==='wait'?'Planner':q8RN(r.byRole),st,at:r.at,note:r.note||'',mine:st==='wait'&&(PL||(!A&&own)),
   btn:st==='wait'&&PL?`<div class="q8-btns"><button type="button" class="primary" data-q8="pull" data-x="${esc(r.id)}">${L('ดึงเข้าชุดจัดสรร','Pull into a set')}</button><button type="button" data-q8="reqNo" data-x="${esc(r.id)}">${L('ปฏิเสธ','Reject')}</button></div>`:''})});
 if(A||D){q8Sets().forEach(b=>{if(b.status==='draft')return;const st={approval:'wait',back:'back',applied:'done',rejected:'rej'}[b.status]||'done',own=b.by===me;
  const fr=new Set(),to=new Set();b.ids.forEach(s=>{const pl=b.plan[s];if(!pl)return;Object.keys(pl.v||{}).forEach(c=>{const was=(pl.before||{})[c];if(was==null)return;const d=pl.v[c]-was;if(d<0)fr.add(c);if(d>0)to.add(c)})});
  const btn=st==='back'&&own&&A?`<button type="button" class="primary" data-q8="reopen" data-x="${b.id}">${L('แก้ไขและส่งใหม่','Edit and resend')}</button>`:st==='wait'&&q8CanReview(b)?`<button type="button" class="primary" data-q8="review" data-x="${b.id}">${L('ตรวจชุด →','Review set →')}</button>`:`<button type="button" data-q8="view" data-x="${b.id}">${L('ดูก่อน / หลัง','Before / after')}</button>`;
  rows.push({t:'batch',id:b.id,why:(b.reason||L('จัดสรร Quota','Quota allocation'))+(b.rejectReason?' · '+b.rejectReason:''),sku:b.ids.length+' SKU',ft:([...fr].join(', ')||L('ส่วนกลาง','Pool'))+' → '+([...to].join(', ')||L('ส่วนกลาง','Pool')),qty:b.qty||0,
   who:st==='wait'?'Sales Director':st==='back'?q8RN(b.byRole):(b.oks&&b.oks.length?q8RN(b.oks[b.oks.length-1].role):'Sales Director'),st,at:b.sentAt||b.at,back:st==='back'?Object.keys(b.back||{}).length:0,mine:(st==='wait'&&q8CanReview(b))||(st==='back'&&own),btn})});
  cr7Batches().filter(b=>!b.q8).forEach(b=>{const st={draft:'back',approval:'wait',applied:'done'}[b.status]||'rej',can=b.status==='approval'&&cr7BaCanApprove(b),own=b.by===me;
   rows.push({t:'batch',id:b.id,why:(b.reason||b.why||'')+(b.rejectReason?' · '+b.rejectReason:''),sku:[...new Set(b.lines.map(l=>l.sku))].join(', '),ft:[...new Set(b.lines.map(l=>chOf(l.from)))].join(', ')+' → '+[...new Set(b.lines.map(l=>chOf(l.to)))].join(', '),qty:b.lines.reduce((a,l)=>a+l.qty,0),
    who:st==='wait'?q8RN((b.need||['director'])[0]==='director'?'director':'manager'):q8RN(b.byRole),st,at:b.at,mine:can||(b.status==='draft'&&own),
    btn:can?`<div class="q8-btns"><button type="button" class="primary" data-cr7-ba-ok="${b.id}">${t('approve')}</button><button type="button" data-cr7-ba-no="${b.id}">${t('reject')}</button></div>`:b.status==='draft'&&own?`<button type="button" data-cr7-ba-send="${b.id}">${L('ส่งอนุมัติ','Send for approval')}</button>`:''})})}
 const SD=typeof isStockDirector==='function'&&isStockDirector();
 (db.allocations||[]).filter(a=>a.status==='submitted'&&partner(a.partner)&&visiblePartner(partner(a.partner))).forEach(a=>rows.push({t:'req',id:a.id,why:L('คำขอจัดสรรเดิม','Earlier allocation request'),sku:a.sku,ft:'— → '+(cr7Ch(a.partner)||'—'),qty:a.qty,who:'Sales Director',st:'wait',at:a.time||0,mine:SD,
  btn:SD?`<div class="q8-btns"><button type="button" class="primary" data-approve="${a.id}">${t('approve')}</button><button type="button" data-reject="${a.id}">${t('reject')}</button></div>`:''}));
 (typeof scopedStockRequests==='function'?scopedStockRequests():[]).filter(r=>r.status==='requested').forEach(r=>{const can=typeof ownsStockChannel==='function'&&ownsStockChannel(r.from);
  rows.push({t:'req',id:r.id,why:L('คำขอรับสต็อกเดิม','Earlier stock request'),sku:r.sku,ft:(r.from||'—')+' → '+(r.to||'—'),qty:r.qty,who:r.from||'—',st:'wait',at:r.time||0,mine:can,btn:can?`<div class="q8-btns"><button type="button" class="primary" data-stock-send="${r.id}">${t('sendToRequester')}</button><button type="button" data-stock-reject="${r.id}">${t('rejectStockRequest')}</button></div>`:''})});
 const o={wait:0,back:1,done:2,rej:3};return rows.sort((a,b)=>(o[a.st]-o[b.st])||((b.at||0)-(a.at||0)))}
const Q8_RF={mine:r=>r.mine,other:r=>(r.st==='wait'||r.st==='back')&&!r.mine,done:r=>r.st==='done'||r.st==='rej',all:()=>true};

/* ---------------------------------------------------------------- page: header · KPI cards · tabs (A1 · A2) */
function q8Legacy(){if(typeof cr7QmTab==='undefined'||cr7QmTab==='base')return;const x=cr7QmTab;cr7QmTab='base';Q8.pg=null;
 if(x==='gap'){Q8.tab='ov';Q8.f=Q8_FC?'short':'over'}else if(x==='batch'){Q8.tab='req';Q8.rf='all'}else if(x==='cycle')Q8.tab='cyc';else if(x==='ns')Q8.tab='ns';else if(x==='stage'){Q8.tab='ov';Q8.stOpen=true}}
function q8Head(M,rows){const cur=cr7CurMonth(),cfg=q8Cfg(),A=q8CanAlloc();
 const pend=rows.filter(r=>r.mine).length,c=f=>M?M.rows.filter(k=>q8Match(k,f)).length:0;
 const kp=[['wait',L('รอตัดสินใจ','To decide'),pend,q8CanReq()?L('คำขอของฉันที่ยังรอ','My requests still waiting'):L('คำขอ / ชุดจัดสรรที่รอคุณ','Requests / sets waiting for you')],
  ['short',L('ไม่พอขาย','Short'),c('short'),tp('q8KShort',{p:M?M.P.lo:80})],['under',L('ใช้ไม่ทัน','Underused'),c('under'),tp('q8KUnder',{p:M?M.P.hi:120})],
  ['over',L('Quota เกินสต็อก','Quota above stock'),c('over'),Q8_FC?L('SKU ที่ Quota คงค้างส่ง > Actual Balance','SKUs whose open quota > Actual Balance'):L('SKU ที่ Quota คงเหลือ > Actual Balance','SKUs whose quota left > Actual Balance')]];
 if(!Q8_FC){kp.splice(1,2);if(A)kp.push(['noq',L('ยังไม่มี Quota','No quota yet'),c('noq'),L('SKU ที่มีสต็อกพร้อมจัดสรรแต่ยังไม่ได้ตั้ง Quota','SKUs with stock ready but no quota set')])}
 return`<div class="q8-top"><div class="q8-cy">
  <span class="q8-seg" role="group" aria-label="${L('ประเภทรอบ','Cycle type')}"><button type="button" class="on" aria-pressed="true">${L('รายเดือน','Monthly')}</button><button type="button" disabled title="${L('รอเปิดใช้ — การคำนวณ Quota ผูกกับเดือน','Not yet available — quota calculations are month-bound')}">${L('รายสัปดาห์','Weekly')} <small>${L('รอเปิดใช้','soon')}</small></button></span>
  ${workCanVisit('supQuota')?`<button type="button" class="q8-link" data-cr6-go="supQuota" data-cr7k-qva>Quota vs Actual →</button>`:''}</div>
  <div class="q8-btns"><details class="q8-menu"><summary>⋯ ${L('เพิ่มเติม','More')}</summary><div class="q8-pop"><button type="button" data-qm-xls-out>⤓ Export Excel</button>${cr7BaCanMake()||cr7CyCanDraft()?`<button type="button" data-qm-xls-in>⤒ Import Excel</button>`:''}</div></details>
</div></div>
 <div class="q8-kpis q8-k${kp.length}">${kp.map(x=>`<button type="button" class="q8-kpi k-${x[0]}${(x[0]==='wait'?Q8.tab==='req'&&Q8.rf==='mine':Q8.tab==='ov'&&Q8.f===x[0])?' on':''}" data-q8="kpi" data-x="${x[0]}"><span>${x[1]}</span><b data-q8-kpi="${x[0]}">${n(x[2])}</b><small>${x[3]}</small></button>`).join('')}</div>
 <div class="q8-tabs" role="tablist">${[['ov'],['req',rows.filter(r=>r.st==='wait').length],['cyc'],['ns']].map(([k,c])=>`<button type="button" role="tab" class="${Q8.tab===k?'on':''}" aria-selected="${Q8.tab===k}" data-q8="tab" data-x="${k}">${t('q8Tab_'+k)}${c?` <b class="q8-c">${n(c)}</b>`:''}</button>`).join('')}</div>`}
Object.assign(dict.th,{q8KShort:'SKU ที่มีช่องทาง Quota < {p}% ของยอดขายคาด',q8KUnder:'SKU ที่มีช่องทาง Quota > {p}% ของยอดขายคาด'});
Object.assign(dict.en,{q8KShort:'SKUs with a channel whose quota < {p}% of expected sales',q8KUnder:'SKUs with a channel whose quota > {p}% of expected sales'});
function q8Page(){q8Legacy();const M=q8Model();
 if(!M){if(window.Supply&&typeof Supply.ensureData==='function')Promise.resolve(Supply.ensureData()).then(()=>{if(view==='allocation')render()}).catch(()=>{});return`<section class="panel"><div class="empty">${t('qmLoading')}</div></section>`}
 if(Q8.pg){const b=q8Get(Q8.pg.id);if(b&&(Q8.pg.mode==='review'||Q8.pg.mode==='view'||(b.by===cr7Uid()&&['draft','back'].includes(b.status))))return`<div class="q8" data-q8-page="set">${q8SetPage(b,M)}</div>`;Q8.pg=null}
 const rows=q8ReqRows();
 const body=Q8.tab==='req'?q8ReqPage(rows):Q8.tab==='cyc'?q8CyPage(M):Q8.tab==='ns'?(typeof cr7NsTabPage==='function'?cr7NsTabPage():''):q8Overview(M);
 return`<div class="q8" data-q8-page="${Q8.tab}">${q8Head(M,rows)}${body}${Q8.tab==='ov'?q8Bars(M):''}</div>`}

/* ---------------------------------------------------------------- ภาพรวม (A3) */
function q8SoldCell(u,fc,EL,P){const p=fc>0?Math.round(u/fc*100):0,f=fc>0&&p>EL+P.fast,sl=fc>0&&p<EL-P.slow;return`${n(u)}<div class="sm ${f?'q8-up':sl?'q8-yl':'q8-dn'}">${p}% ${L('ของคาด','of forecast')}${f?L(' · เร็ว',' · fast'):sl?L(' · ช้า',' · slow'):''}</div>`}
/* v1.11.19: Quota left of start, one line — "100 จาก 2,000" */
function q8Of(left,start){return`<span class="q8-of"><b class="${left<0?'q8-up':''}">${n(left)}</b> <span class="q8-dn">${L('จาก','of')} ${n(start)}</span></span>`}
function q8ChCell(x){if(!x||!(x.q||x.fc||x.r||x.l||x.u))return'<span class="q8-dn">—</span>';
 if(!Q8_FC)return`<span title="${L('ตั้งต้น','Start')} ${n(x.q)} · ${L('ใช้ไป','used')} ${n(x.r+x.l+x.u)} · ${L('คงเหลือ','left')} ${n(x.free)}">${q8Of(x.free,x.q)}</span>`;return`<span title="Quota ${n(x.q)} · ${L('คาดขาย','expected')} ${n(x.fc)}${x.pct!=null?` (${x.pct}%)`:''}">${n(x.q)}</span>${x.ch==='MARCOM/KOL'?`<div class="q8-dn sm">${L('แผนใช้','plan')}</div>`:q8Gap(x.q,x.fc,x.st)}`}
function q8ActCell(a,k){if(!Q8_FC&&!q8CanAlloc()){const my=q8MyChs(),x=Q8_ED.map(c=>k.c[c]).find(x=>x&&my.has(x.ch)&&x.q>0&&x.free<=0);
  return x&&q8CanReq()?`<button type="button" class="pill q8-r q8-actb" data-q8="ask" data-x="${esc(k.sku)}">${L('ขอ Quota เพิ่ม →','Ask for more →')}</button><div class="q8-ch">${x.ch} ${L('ใช้หมดแล้ว','used up')}</div>`:q8P(a[0],a[1])+`<div class="q8-ch">${a[2]}</div>`}
 if(!q8CanAlloc()){if(!q8CanReq())return'<span class="q8-dn">—</span>';const my=q8MyChs(),x=Q8_ED.map(c=>k.c[c]).find(x=>x&&my.has(x.ch)&&x.st==='short');
  return x?`<button type="button" class="pill q8-r q8-actb" data-q8="ask" data-x="${esc(k.sku)}">${L('ขอ Quota เพิ่ม →','Ask for more →')}</button><div class="q8-ch">${x.ch} ${L('ขาด','short')} ${n(x.fc-x.q)}</div>`:'<span class="q8-dn">—</span>'}
 return(a[3]?`<button type="button" class="pill q8-${a[0]} q8-actb" data-q8="${a[3]}" data-x="${esc(k.sku)}">${a[1]} →</button>`:q8P(a[0],a[1]))+`<div class="q8-ch">${a[2]}</div>`+(a[3]==='stock'&&k.short&&k.under?`<button type="button" class="q8-lnk" data-q8="move" data-x="${esc(k.sku)}">${L('หรือ จัดสรรภายในยอดเดิม','or allocate within the total')}</button>`:'')}
function q8Detail(k){const cs=Q8_CH.map(c=>k.c[c]).filter(x=>x&&(x.q||x.fc||x.r||x.l||x.u)),A=q8CanAlloc();
 return`<tr class="q8-det"><td colspan="16"><div class="q8-scroll"><table class="q8-in"><thead><tr><th>${L('ช่องทาง','Channel')}</th><th class="num">${Q8_FC?'Quota':L('ตั้งต้น','Start')}</th><th class="num">${L('ล็อก','Locked')}</th><th class="num">${L('ใช้แล้ว','Used')}</th><th class="num">${Q8_FC?L('ว่าง','Free'):L('คงเหลือ','Left')}</th>${Q8_FC?`<th class="num">${L('ยอดขายคาด / แผนใช้','Expected / plan')}</th><th class="num">Quota / ${L('ยอดขาย','sales')}</th><th>${L('ข้อเสนอ','Proposal')}</th>`:''}</tr></thead><tbody>`+
 cs.map(x=>`<tr data-q8-ch="${x.ch}"><td>${q8P(Q8_CHC[x.ch],x.ch)}${qpSub(x.ch)?` <span class="q8-ch">${qpSub(x.ch)}</span>`:''}</td><td class="num">${n(x.q)}</td><td class="num">${n(x.r+x.l)}</td><td class="num">${n(x.u)}</td><td class="num"><b>${n(x.free)}</b></td>${Q8_FC?`<td class="num">${n(x.fc)}</td><td class="num">${x.pct!=null?x.pct+'%':'—'}</td>
  <td>${x.st==='short'?`<span class="q8-up">${L('เพิ่ม','add')} +${n(x.fc-x.q)}</span>`:x.st==='under'?`<span class="q8-yl">${L('ปล่อยได้','can release')} ${n(Math.max(0,Math.min(x.free,x.q-x.fc)))}</span>`:'<span class="q8-dn">—</span>'}</td>`:''}</tr>`).join('')+
 `</tbody></table></div><div class="q8-btns">${A?`<button type="button" class="primary" data-q8="move" data-x="${esc(k.sku)}">⇄ ${L('จัดสรร Quota SKU นี้','Allocate this SKU')}</button>`:''}</div></td></tr>`}
function q8Menu(k){const A=q8CanAlloc(),top=Object.entries((k.c.MT||k.c.TT||k.c.ECOM||{pids:{}}).pids).filter(([id])=>!id.startsWith('NS:')).sort((a,b)=>b[1].q-a[1].q)[0];
 return`<details class="q8-menu q8-rm"><summary aria-label="${L('จัดการ','Manage')} ${esc(k.sku)}">⋯</summary><div class="q8-pop">${A?`<button type="button" data-q8="move" data-x="${esc(k.sku)}">⇄ ${L('เพิ่มเข้าชุดจัดสรร','Add to the allocation set')}</button>${top?`<button type="button" data-stock-override="${esc(top[0])}" data-stock-sku="${esc(k.sku)}">Override</button>`:''}`:''}${q8CanReq()?`<button type="button" data-q8="ask" data-x="${esc(k.sku)}">${L('ขอ Quota เพิ่ม','Ask for more quota')}</button>`:''}<hr><button type="button" data-q8="stock" data-x="${esc(k.sku)}">${L('ดูสต็อกใน จัดการ Stock →','See stock in Stock management →')}</button></div></details>`}
function q8Row(k,one){const a=q8Act(k),A=q8CanAlloc(),dr=q8Draft(),hl=c=>Q8.ch===c?' q8-hl':'';
 return`<tr class="q8-r${Q8.sel.has(k.sku)?' sel':''}" data-q8-sku="${esc(k.sku)}" data-q8="exp" data-x="${esc(k.sku)}">${A?`<td data-l="${L('เลือก','Pick')}" class="q8-ck"><label><input type="checkbox" data-q8="sel" data-x="${esc(k.sku)}" ${Q8.sel.has(k.sku)?'checked':''} aria-label="${L('เลือก','Pick')} ${esc(k.sku)}"></label></td>`:''}
 <td class="q8-w" data-l="${L('สินค้า','Product')}"><span class="q8-car">${Q8.exp.has(k.sku)?'▾':'▸'}</span><b>${esc(k.name)}</b>${k.ps&&k.ps!=='Active'?' '+q8P({NPD:'b','Phase-out':'y',Clearance:'y',Hold:'o',Discontinued:'x'}[k.ps]||'x',esc(k.ps)):''}${dr&&dr.ids.includes(k.sku)?' '+q8P('b',L('ในชุดจัดสรร','in the set')):''}<br><button type="button" class="q8-sku" data-q8="stock" data-x="${esc(k.sku)}" title="${L('เปิดจัดการ Stockที่ SKU นี้','Open Stock management at this SKU')}">${esc(k.sku)}</button>${Q8.gb!=='series'||one?` <span class="q8-ch">· ${esc(Q8.gb==='brand'&&one?k.brand:k.series)}</span>`:''}</td>
 <td class="num" data-l="Actual Balance"><b>${n(k.stk)}</b></td>${Q8_FC?`<td class="num q8-sales" data-l="${L('คาดทั้ง','Expected · ')}${q8CyN()}">${n(k.fc)}</td><td class="num q8-sales" data-l="${L('ขายแล้ว','Sold')}">${q8SoldCell(k.u,k.fc,q8M.EL,q8M.P)}</td>`:''}
 ${q8Cols().map(c=>`<td class="num${hl(c)}" data-l="${c}" data-q8-c="${c}">${q8ChCell(k.c[c])}</td>`).join('')}<td class="num" data-l="${Q8_FC?L('Quota รวม','Total quota'):L('ตั้งต้นรวม','Starting total')}" data-q8-c="q"><b>${n(k.q)}</b>${Q8_FC?`<div class="q8-dn sm">${k.q<k.fc?L('ต่ำกว่าคาด ','below forecast ')+n(k.fc-k.q):k.q>k.fc?L('สูงกว่าคาด ','above forecast ')+n(k.q-k.fc):L('เท่าคาด','= forecast')}</div>`:''}</td>
 ${Q8_FC?`<td data-q8-c="r" hidden>${k.r}</td><td data-q8-c="l" hidden>${k.l}</td><td class="num" data-l="${L('ล็อก','Locked')}" data-q8-c="rl">${n(k.r+k.l)}</td><td class="num q8-free" data-l="${L('ว่าง','Free')}" data-q8-c="free">${n(k.free)}</td>`
  :`<td class="num" data-l="${L('ใช้ไป','Used')}" data-q8-c="used" title="${L('ล็อก','Locked')} ${n(k.r+k.l)} · ${L('ใช้แล้ว','Used')} ${n(k.u)}">${n(k.used)}</td><td class="num q8-free" data-l="${L('คงเหลือ','Left')}" data-q8-c="free"><b>${n(k.free)}</b></td><td data-q8-c="r" hidden>${k.r}</td><td data-q8-c="l" hidden>${k.l}</td>`}<td data-q8-c="u" hidden>${k.u}</td>
 <td data-l="${Q8_FC?L('ควรทำ','To do'):L('เทียบ Stock','vs stock')}">${q8ActCell(a,k)}</td><td data-l="${L('จัดการ','Manage')}">${q8Menu(k)}</td></tr>`+(Q8.exp.has(k.sku)?q8Detail(k):'')}
function q8Grp(key,ks){const col=Q8.gc.has(key),A=q8CanAlloc(),sum=f=>ks.reduce((a,k)=>a+k[f],0),all=ks.every(k=>Q8.sel.has(k.sku)),ek=encodeURIComponent(key),M=q8M;
 const ch=c=>{const xs=ks.map(k=>k.c[c]).filter(Boolean);if(!xs.length)return'<span class="q8-dn">—</span>';const q=xs.reduce((a,x)=>a+x.q,0),fc=xs.reduce((a,x)=>a+x.fc,0),p=fc>0?q/fc*100:null;if(!Q8_FC){const fr=xs.reduce((a,x)=>a+x.free,0);if(!q&&!xs.some(x=>x.r||x.l||x.u))return'<span class="q8-dn">—</span>';return q8Of(fr,q)}return`${n(q)}${c==='MARCOM/KOL'?'':q8Gap(q,fc,p==null?(q>0?'under':'ok'):p<M.P.lo?'short':p>M.P.hi?'under':'ok')}`};
 const acts={};ks.forEach(k=>{const a=q8Act(k);if(a[0]!=='x'&&(Q8_FC||a[0]!=='g'))acts[a[1]]=[a[0],(acts[a[1]]?acts[a[1]][1]:0)+1]});
 return`<tr class="q8-gh" data-q8="gexp" data-x="${ek}" data-q8-grp="${esc(key)}">${A?`<td data-l="${L('เลือกทั้งกลุ่ม','Pick the group')}" class="q8-ck"><label><input type="checkbox" data-q8="gsel" data-x="${ek}" ${all?'checked':''} aria-label="${L('เลือกทั้ง','Pick all of')} ${esc(key)}"></label></td>`:''}
 <td class="q8-w" data-l="${Q8.gb==='series'?'Series':L('แบรนด์','Brand')}"><span class="q8-car">${col?'▸':'▾'}</span><b>${esc(key)}</b> <span class="q8-ch">${ks.length} SKU</span></td>
 <td class="num" data-l="Actual Balance"><b>${n(sum('stk'))}</b></td>${Q8_FC?`<td class="num q8-sales">${n(sum('fc'))}</td><td class="num q8-sales">${q8SoldCell(sum('u'),sum('fc'),M.EL,M.P)}</td>`:''}
 ${q8Cols().map(c=>`<td class="num${Q8.ch===c?' q8-hl':''}" data-l="${c}">${ch(c)}</td>`).join('')}<td class="num"><b>${n(sum('q'))}</b></td>${Q8_FC?`<td class="num">${n(sum('r'))}</td><td class="num">${n(sum('l'))}</td><td class="num q8-free">${n(sum('free'))}</td>`:`<td class="num">${n(sum('used'))}</td><td class="num q8-free"><b>${n(sum('free'))}</b></td>`}<td hidden></td>
 <td data-l="${Q8_FC?L('ควรทำ','To do'):L('เทียบ Stock','vs stock')}">${Object.entries(acts).map(([tx,v])=>q8P(v[0],esc(tx)+' '+v[1])).join(' ')||`<span class="q8-dn">${Q8_FC?L('ปกติ','Normal'):L('พอ','Fits')}</span>`}</td>
 <td>${A?`<button type="button" data-q8="gset" data-x="${ek}" title="${L('เปิดชุดจัดสรรทุก SKU ในกลุ่มนี้','Open the set with every SKU of this group')}">⇄ ${L('จัดสรร','Allocate')}</button>`:''}</td></tr>`+(col?'':ks.map(k=>q8Row(k)).join(''))}
function q8Body(rows){if(Q8.gb==='none')return rows.map(k=>q8Row(k)).join('');const m=new Map();rows.forEach(k=>{const key=Q8.gb==='series'?k.series:k.brand;if(!m.has(key))m.set(key,[]);m.get(key).push(k)});
 return[...m.entries()].sort((a,b)=>(b[1].some(k=>!k.ok)-a[1].some(k=>!k.ok))||(b[1].length-a[1].length)||a[0].localeCompare(b[0])).map(([key,ks])=>ks.length>1?q8Grp(key,ks):q8Row(ks[0],1)).join('')}
function q8Def(M){const C=q8CyN(),P=M.P,D=!Q8_FC?{
 all:['b',L('อ่านจากซ้ายไปขวา','Read left to right'),L('<b>มีของเท่าไร</b> (Actual Balance) → <b>ตั้ง Quota ที่อยากขาย</b> (ตั้งต้น ตามกอง) → <b>ใช้ไป</b> (ล็อก + ใช้แล้ว · ล็อกตั้งแต่ Submit จนส่งของหรือยกเลิก) → <b>คงเหลือ</b> → <b>เทียบ Stock</b>: Quota คงเหลือมากกว่าของที่มี = เกินสต็อก · กดที่แถวเพื่อดูรายกอง','<b>What we have</b> (Actual Balance) → <b>the quota we want to sell</b> (start, by pool) → <b>used</b> (locked + used · locked from Submit until shipped or cancelled) → <b>left</b> → <b>vs stock</b>: quota left above what we have = above stock · click a row for its pools')],
 over:['o',L('เกินสต็อก','Above stock'),L('SKU ที่ <b>Quota คงเหลือของทุกกองมากกว่า Actual Balance</b> · สัญญาไว้มากกว่าของที่มี · ควรทำ: ลด Quota (ชุดจัดสรรเสนอให้ลดกองที่เหลือมากสุดก่อน) หรือเร่ง PO ที่หน้าจัดการ Stock','SKUs whose <b>quota left in every pool is above the Actual Balance</b> · promised more than we have · to do: cut quota (the set proposes cutting the pool with the most left first) or expedite the PO in Stock management')],
 noq:['b',L('ยังไม่มี Quota','No quota yet'),L('SKU ที่<b>มีสต็อกพร้อมจัดสรร</b> แต่ยังไม่มี Quota ในกองไหนเลย · ควรทำ: ตั้ง Quota ด้วยชุดจัดสรร (เพิ่มจากสต็อก)','SKUs with <b>stock ready</b> but no quota in any pool · to do: set quota in an allocation set (add from stock)')],
 ok:['g',L('พอ','Fits'),L('Quota คงเหลือ<b>ไม่เกิน Actual Balance</b> · ไม่ต้องทำอะไร','Quota left is <b>within the Actual Balance</b> · nothing to do')]}[Q8.f]||[]:{
 all:['b',L('อ่านจากซ้ายไปขวา','Read left to right'),L(`<b>มีของเท่าไร</b> (Actual) → <b>จะขายเท่าไร</b> (ยอดขาย) → <b>แบ่งให้ช่องทางเท่าไร</b> (Quota · ขาด / เกิน เทียบยอดขายคาดของช่องทาง) → <b>ควรทำอะไร</b> · ${C}ผ่านไป ${M.EL}% · กดที่แถวเพื่อดูรายช่องทาง`,`<b>What we have</b> (Actual) → <b>what will sell</b> (sales) → <b>what each channel gets</b> (quota · short / over vs the channel's expected sales) → <b>what to do</b> · ${M.EL}% of the ${C} gone · click a row for its channels`)],
 short:['r',L('ไม่พอขาย','Short'),L(`SKU ที่มี<b>อย่างน้อย 1 ช่องทาง</b>ได้ Quota <b>ต่ำกว่า ${P.lo}% ของยอดขายคาด</b>ของช่องทางนั้น · "ขาด n" ในช่องทาง = ยอดขายคาด − Quota · ควรทำ: จัดสรรจากช่องทางที่เกิน → ถ้าไม่มีให้เพิ่มจากส่วนกลาง → ถ้าสต็อกไม่พอให้เร่ง PO`,`SKUs with <b>at least one channel</b> whose quota is <b>below ${P.lo}% of its expected sales</b> · "short n" = expected − quota · to do: move from channels over → else add from the pool → if stock is short, expedite the PO`)],
 under:['y',L('ใช้ไม่ทัน','Underused'),L(`SKU ที่มี<b>อย่างน้อย 1 ช่องทาง</b>ได้ Quota <b>เกิน ${P.hi}% ของยอดขายคาด</b> · "เกิน n" = Quota − ยอดขายคาด · ควรทำ: ปล่อยคืนให้ช่องทางที่ขาด (จัดสรร) · ถ้าสต็อกเหลือมากให้ระบาย / ทำโปรโมชัน`,`SKUs with <b>at least one channel</b> whose quota is <b>above ${P.hi}% of expected sales</b> · "over n" = quota − expected · to do: release it to short channels · if much stock is left, sell it through / promote`)],
 over:['o',L('เกินสต็อก','Above stock'),L('SKU ที่ <b>Quota ที่ยังต้องส่ง</b> (Quota ว่างของทุกคู่ค้า) <b>มากกว่า Actual Balance</b> · สัญญาไว้มากกว่าของที่มี · ควรทำ: ลด Quota ช่องทางที่เกินก่อน หรือเร่ง PO ที่หน้าจัดการ Stock · เพิ่ม Quota ไม่ได้','SKUs whose <b>open quota</b> (free quota of every account) <b>is above the Actual Balance</b> · promised more than we have · to do: cut the channels over first, or expedite the PO in Stock management · no quota can be added')],
 fast:['y',L('ขายเร็วกว่าแผน','Selling faster than plan'),L(`SKU ที่<b>ขายแล้ว</b> (ใช้ Quota แล้ว) คิดเป็น % ของยอดขายคาด <b>สูงกว่าเวลาที่ผ่านไปของ${C}เกิน ${P.fast} จุด</b> (ตอนนี้${C}ผ่านไป ${M.EL}%) · เสี่ยง Quota หมดก่อนจบรอบ แม้ตอนนี้ยังดูพอ · ควรทำ: เฝ้าดู / เตรียมจัดสรร`,`SKUs whose <b>sold</b> share of expected sales is <b>more than ${P.fast} points above the time gone</b> (${M.EL}% of the ${C}) · quota may run out before the cycle ends · to do: watch / get ready to allocate`)],
 ok:['g',L('ปกติ','Normal'),L(`ทุกช่องทางได้ Quota <b>${P.lo}–${P.hi}% ของยอดขายคาด</b> · ไม่เกินสต็อก · ขายตามจังหวะของ${C} · ไม่ต้องทำอะไร`,`Every channel has <b>${P.lo}–${P.hi}% of expected sales</b> · not above stock · selling at the ${C}'s pace · nothing to do`)]}[Q8.f]||[];
 if(!D.length){Q8.f='all';return q8Def(M)}
 return`<div class="q8-defn q8-d${D[0]}" data-q8-def="${Q8.f}"><b>${D[1]}${Q8.f!=='all'?` · ${M.rows.filter(k=>q8Match(k,Q8.f)).length} SKU`:''}</b><span>${D[2]}</span></div>`}
function q8Overview(M){const A=q8CanAlloc(),q=Q8.q.trim().toLowerCase();
 if(Q8.se!=='all'&&!M.rows.some(k=>k.series===Q8.se))Q8.se='all';if(Q8.ps!=='all'&&!M.rows.some(k=>k.ps===Q8.ps))Q8.ps='all';
 const scope=k=>(Q8.se==='all'||k.series===Q8.se)&&(Q8.ps==='all'||k.ps===Q8.ps),SE=[...new Set(M.rows.map(k=>k.series))].sort((a,b)=>a.localeCompare(b)),PS=(typeof CR7_SKU_ST!=='undefined'?CR7_SKU_ST:['NPD','Active','Clearance','Discontinued']).filter(s=>M.rows.some(k=>k.ps===s));
 const rows=M.rows.filter(k=>scope(k)&&q8Match(k,Q8.f)&&(Q8.ch==='all'||k.c[Q8.ch])&&(!q||(k.sku+' '+k.name+' '+k.series+' '+k.brand).toLowerCase().includes(q)));
 const T={r:0,l:0,u:0,f:0};M.rows.forEach(k=>{T.r+=k.r;T.l+=k.l;T.u+=k.u;T.f+=Math.max(0,k.free)});const tot=Math.max(1,T.r+T.l+T.u+T.f),w=v=>(v/tot*100).toFixed(2);
 const chips=Q8_FC?[['all',L('ทั้งหมด','All')],['short','▲ '+L('ไม่พอขาย','Short')],['under','▼ '+L('ใช้ไม่ทัน','Underused')],['over',L('เกินสต็อก','Above stock')],['fast',L('ขายเร็วกว่าแผน','Selling fast')],['ok',L('ปกติ','Normal')]]
  :[['all',L('ทั้งหมด','All')],['over','▲ '+L('เกินสต็อก','Above stock')]].concat(A?[['noq',L('ยังไม่มี Quota','No quota yet')]]:[],[['ok',L('พอ','Fits')]]);
 const hl=c=>Q8.ch===c?' q8-hl':'';
 return`<section class="panel q8-ov"><div class="q8-qs"><b>${Q8_FC?L('Quota 3 สถานะ (ทุกช่องทาง)','Quota in 3 states (every channel)'):L('Quota ทุกกอง: ตั้งต้น ','Quota of every pool: start ')+n(T.r+T.l+T.u+T.f)+L(' = ใช้ไป ',' = used ')+n(T.r+T.l+T.u)+L(' + คงเหลือ ',' + left ')+n(T.f)}</b><div class="q8-legend"><span><i class="q8-cl"></i>${L('ล็อก','Locked')} ${n(T.r+T.l)}</span><span><i class="q8-cu"></i>${L('ใช้แล้ว','Used')} ${n(T.u)}</span><span><i class="q8-cf"></i>${L('ว่าง','Free')} ${n(T.f)}</span></div>
  <div class="q8-stack" aria-hidden="true"><span class="q8-cl" style="width:${w(T.r+T.l)}%"></span><span class="q8-cu" style="width:${w(T.u)}%"></span></div></div>
 <div class="q8-bar"><div class="q8-chips">${chips.map(c=>`<button type="button" class="q8-chip${Q8.f===c[0]?' on':''}" data-q8="f" data-x="${c[0]}">${c[1]} <b>${M.rows.filter(k=>scope(k)&&q8Match(k,c[0])).length}</b></button>`).join('')}</div>
  <div class="q8-btns"><select data-q8c="ch" aria-label="${L('ช่องทาง','Channel')}">${['all',...q8Cols()].map(c=>`<option value="${c}" ${Q8.ch===c?'selected':''}>${c==='all'?L('ทุกช่องทาง','Every channel'):L('เน้นช่องทาง ','Focus ')+c}</option>`).join('')}</select>
  <select data-q8c="se" aria-label="Series">${['all',...SE].map(s=>`<option value="${esc(s)}" ${Q8.se===s?'selected':''}>${s==='all'?L('ทุก Series','Every series'):esc(s)+' ('+M.rows.filter(k=>k.series===s).length+')'}</option>`).join('')}</select>
  <select data-q8c="ps" aria-label="${L('สถานะสินค้า','Product status')}">${['all',...PS].map(s=>`<option value="${s}" ${Q8.ps===s?'selected':''}>${s==='all'?L('ทุกสถานะสินค้า','Every product status'):L('สถานะ ','Status ')+s+' ('+M.rows.filter(k=>k.ps===s).length+')'}</option>`).join('')}</select>
  <span class="q8-seg" role="group" aria-label="${L('จัดกลุ่ม','Group')}">${[['none',L('ไม่จัดกลุ่ม','No groups')],['series','Series'],['brand',L('แบรนด์','Brand')]].map(g=>`<button type="button" class="${Q8.gb===g[0]?'on':''}" data-q8="gb" data-x="${g[0]}">${g[1]}</button>`).join('')}</span>
  <input type="search" data-q8c="q" placeholder="${L('ค้นหา SKU / สินค้า / Series','Search SKU / product / series')}" value="${esc(Q8.q)}" aria-label="${L('ค้นหา','Search')}"></div></div>
 ${q8Def(M)}
 <div class="q8-scroll q8-frz"><table class="q8-pv${A?'':' q8-nock'}" data-q8-table><thead>
 <tr>${A?`<th rowspan="2" class="q8-ck"><label><input type="checkbox" data-q8="all" aria-label="${L('เลือกทั้งหมด','Pick all')}"></label></th>`:''}<th rowspan="2" class="q8-prod">${L('สินค้า','Product')}</th><th rowspan="2" class="num">Actual Balance<div class="q8-ch">${L('WMS พร้อมจัดสรร','WMS ready to allocate')}</div></th>${Q8_FC?`<th colspan="2" class="q8-grp q8-sales">${L('ยอดขาย','Sales · ')}${q8Mn(M.m).split(' ')[0]}${L('นี้','')}</th><th colspan="${q8Cols().length+1}" class="q8-grp">${L('Quota ตามช่องทาง','Quota by channel')}</th><th colspan="3" class="q8-grp">${L('Quota คงเหลือ','Quota left')}</th><th rowspan="2">${L('ควรทำ','To do')}<div class="q8-ch">${L('จากยอดขาย × สต็อก','from sales × stock')}</div></th>`
  :`<th colspan="${q8Cols().length+1}" class="q8-grp">${L('Quota ตามกอง','Quota by pool')}<div class="q8-ch">${L('คงเหลือ จาก ตั้งต้น','left of start')}</div></th><th rowspan="2" class="num">${L('ใช้ไป','Used')}<div class="q8-ch">${L('ล็อก + ใช้แล้ว','locked + used')}</div></th><th rowspan="2" class="num">${L('คงเหลือ','Left')}<div class="q8-ch">${L('ตั้งต้น − ใช้ไป','start − used')}</div></th><th rowspan="2">${L('เทียบ Stock','vs stock')}<div class="q8-ch">${L('คงเหลือ vs Actual Balance','left vs Actual Balance')}</div></th>`}<th rowspan="2">${L('จัดการ','Manage')}</th></tr>
 <tr>${Q8_FC?`<th class="num q8-sales">${L('คาดทั้ง','Expected · ')}${q8Mn(M.m).split(' ')[0]}</th><th class="num q8-sales">${L('ขายแล้ว','Sold')}<div class="q8-ch">${L('= ใช้ Quota แล้ว','= quota used')}</div></th>`:''}${q8Cols().map(c=>`<th class="num${hl(c)}">${c}</th>`).join('')}<th class="num">${Q8_FC?L('รวม','Total'):L('ตั้งต้นรวม','Start total')}</th>${Q8_FC?`<th class="num">${L('ล็อก','Locked')}</th><th class="num">${L('ว่าง','Free')}</th>`:''}</tr></thead><tbody>`+
 (rows.length?q8Body(rows):`<tr><td colspan="${(A?1:0)+(Q8_FC?10:7)+q8Cols().length}" class="empty">${M.rows.length?L('ไม่มีรายการตามตัวกรองนี้','Nothing matches this filter'):L('ยังไม่มี Quota ในกอง ','No quota yet in the pool ')+esc(q8Cols().join(' · '))+L(' ของรอบนี้',' for this cycle')}</td></tr>`)+
 `</tbody><tfoot><tr>${A?'<td></td>':''}<td><b data-q8-foot>${L('รวม','Total')} ${n(rows.length)} SKU</b></td><td class="num"><b>${n(rows.reduce((a,k)=>a+k.stk,0))}</b></td>${Q8_FC?`<td class="num q8-sales"><b>${n(rows.reduce((a,k)=>a+k.fc,0))}</b></td><td class="num q8-sales"><b>${n(rows.reduce((a,k)=>a+k.u,0))}</b></td>`:''}${q8Cols().map(c=>{const q=rows.reduce((a,k)=>a+(k.c[c]?k.c[c].q:0),0);return`<td class="num${hl(c)}">${Q8_FC?`<b>${n(q)}</b>`:q8Of(rows.reduce((a,k)=>a+(k.c[c]?k.c[c].free:0),0),q)}</td>`}).join('')}${(Q8_FC?['q','rl','free']:['q','used','free']).map(f=>`<td class="num"><b>${n(rows.reduce((a,k)=>a+k[f],0))}</b></td>`).join('')}<td hidden></td><td></td><td></td></tr></tfoot></table></div>
 ${q8Stage()}</section>`}
/* the stage table: one row per order stage · numbers right under their headers + a total row (A8) */
/* v1.10.8: stage names from the order-flow words (1 รับออเดอร์ … 6 ส่งถึง) */
function q8StName(s){const k='hmF_s'+s,v=typeof t==='function'?t(k):k;return v&&v!==k?(/^\d/.test(v)?v:s+' · '+v):String(s)}
function q8Stage(){if(typeof cr7QsRows!=='function')return'';const R=cr7QsRows(),T=R.reduce((a,r)=>({o:a.o+r.orders.length,r:a.r+r.reserved,l:a.l+r.locked,u:a.u+r.used}),{o:0,r:0,l:0,u:0});
 return`<details class="q8-stage" data-q8-stage ${Q8.stOpen?'open':''}><summary>${L('Quota ในแต่ละขั้นของออเดอร์ (ตารางรายขั้น)','Quota at each order stage (stage table)')}</summary><div class="q8-scroll"><table class="q8-in"><thead><tr><th>${L('ขั้น','Stage')}</th><th class="num">${L('ออเดอร์','Orders')}</th><th class="num">Q-${L('ล็อก','locked')}</th><th class="num">Q-${L('ใช้แล้ว','used')}</th></tr></thead><tbody>`+
 R.map(r=>`<tr data-cr7-qs="${r.stage}"><td data-q8-stname>${esc(q8StName(r.stage))}</td><td class="num">${r.orders.length?`<details><summary>${n(r.orders.length)}</summary><small>${r.orders.slice(0,30).map(id=>`<a href="#" data-cr7-qs-order="${esc(id)}">${esc(id)}</a>`).join(' · ')}</small></details>`:'0'}</td><td class="num">${n(r.reserved+r.locked)}</td><td class="num">${n(r.used)}</td></tr>`).join('')+
 `</tbody><tfoot><tr><td><b>${L('รวม','Total')}</b></td><td class="num"><b>${n(T.o)}</b></td><td class="num"><b>${n(T.r+T.l)}</b></td><td class="num"><b>${n(T.u)}</b></td></tr></tfoot></table></div><p class="q8-ch">${L('นับจาก Hold ของแต่ละออเดอร์ที่คุณเห็น · ยอดรวมในแถบ 3 สถานะนับจาก Quota ทุกคู่ค้า (รวม SO ที่ล็อก)','Counted from the holds of the orders you can see · the 3-state bar counts the quota of every account (locked SO included)')}</p></details>`}
function q8Bars(M){if(!q8CanAlloc())return'';const k=Q8.sel.size,b=q8Draft();
 if(k)return`<div class="q8-selbar" data-q8-selbar><span>${L('เลือก','Picked')} ${n(k)} SKU</span><div class="q8-btns"><button type="button" data-q8="clearSel">${L('ล้าง','Clear')}</button><button type="button" class="primary" data-q8="mkSet">⇄ ${L('เพิ่มเข้าชุดจัดสรร','Add to the allocation set')}</button></div></div>`;
 if(b&&b.ids.length)return`<div class="q8-selbar q8-drbar" data-q8-drbar><span>${b.status==='back'?L('ชุดจัดสรร (แก้ไข ','Allocation set (editing ')+b.id+')':L('ชุดจัดสรรรอส่ง','Allocation set to send')}: ${n(b.ids.length)} SKU · ${L('ย้ายรวม','moves')} ${n(q8SetQty(b,M))} ${L('ชิ้น','units')} · ${q8Cut().txt}</span><div class="q8-btns"><button type="button" data-q8="drDiscard">${b.status==='back'?L('ยกเลิกชุด','Cancel the set'):L('ทิ้งชุด','Discard')}</button><button type="button" class="primary" data-q8="drOpen">${L('เปิดชุด / ส่งขออนุมัติ','Open / send for approval')}</button></div></div>`;return''}

/* ---------------------------------------------------------------- the set page (B3) */
function q8StChip(o){if(o.er.length)return q8P('r',L('ผิดเงื่อนไข','Fails a check'));if(o.left<0)return q8P('o',L('ยังเกินสต็อก ','Still above stock ')+n(-o.left));if(o.unb.length)return q8P('y',L('ยัง','Still ')+o.unb.map(a=>a.ch+(a.st==='short'?L(' ขาด ',' short '):L(' เกิน ',' over '))+n(Math.abs(a.gap))).join(' · '));return o.changed?q8P('g',Q8_FC?L('สมดุล','Balanced'):L('ไม่เกินสต็อก','Within stock')):q8P('x',L('ยังไม่เปลี่ยน','No change'))}
function q8RBF(f,o,b){const G=Q8.pg;return f==='all'||(f==='err'?o.er.length>0:f==='over'?o.left<0:f==='unb'?o.unb.length>0:f==='back'?(b.back||{})[o.s]!=null:f==='flag'?G.flag[o.s]!=null:false)}
function q8ChEdit(o,x){if(!x)return'<span class="q8-dn">—</span>';const nv=o.v[x.ch],d=nv-x.q,a=o.after.find(z=>z.ch===x.ch),st=!Q8_FC?`<span class="${nv-q8Min(x)<0?'q8-up':'q8-dn'}">${L('เหลือ ','left ')}${n(nv-q8Min(x))}</span>`:a.st==='short'?`<span class="q8-up">${L('ขาด','short')} ${n(-a.gap)}</span>`:a.st==='under'?`<span class="q8-yl">${L('เกิน','over')} ${n(a.gap)}</span>`:`<span class="q8-dn">${L('พอดี','fits')}</span>`;
 return d?`<span class="q8-dn">${n(x.q)} →</span> <b>${n(nv)}</b><div class="sm"><span class="${d>0?'q8-pos':'q8-neg'}">${d>0?'+':''}${n(d)}</span> · ${st}</div>`:`${n(nv)}<div class="sm">${st}</div>`}
function q8Editor(o,ro){const k=o.k,G=Q8.pg;
 return`<tr class="q8-det"><td colspan="${Q8_FC?11:10}"><div class="q8-scroll"><table class="q8-in"><thead><tr><th>${L('ช่องทาง','Channel')}</th><th class="num">${L('เดิม','Before')}</th><th class="num">${Q8_FC?L('ขั้นต่ำ','Minimum'):L('ใช้ไป (ขั้นต่ำ)','Used (minimum)')}<div class="q8-ch">${L('ล็อก+ใช้แล้ว','locked+used')}</div></th>${Q8_FC?`<th class="num">${L('คาดขาย / แผนใช้','Expected / plan')}</th>`:''}<th class="num">${L('ใหม่','New')}</th><th class="num">${L('เปลี่ยน','Change')}</th><th class="num">${L('หลังจัดสรร','After')}</th></tr></thead><tbody>`+
 o.cs.map(x=>{const nv=o.v[x.ch],d=nv-x.q,a=o.after.find(z=>z.ch===x.ch);return`<tr><td>${q8P(Q8_CHC[x.ch],x.ch)}</td><td class="num">${n(x.q)}</td><td class="num">${n(q8Min(x))}</td>${Q8_FC?`<td class="num">${n(x.fc)}</td>`:''}
  <td class="num">${ro?`<b>${n(nv)}</b>`:`<input class="q8-nv${nv<x.q&&nv<q8Min(x)?' err':''}" id="q8nv-${esc(k.sku)}-${x.ch}" data-q8-nv="${esc(k.sku)}" data-c="${x.ch}" type="number" min="${Math.min(q8Min(x),x.q)}" step="1" value="${nv}" aria-label="Quota ${L('ใหม่','new')} ${x.ch}">`}</td>
  <td class="num ${d>0?'q8-pos':d<0?'q8-neg':'q8-dn'}">${d>0?'+':''}${n(d)}</td><td class="num">${!Q8_FC?`<span class="${nv-q8Min(x)<0?'q8-up':'q8-okc'}">${L('เหลือ ','left ')}${n(nv-q8Min(x))}</span>`:a.st==='short'?`<span class="q8-up">${L('ขาด','short')} ${n(-a.gap)}</span>`:a.st==='under'?`<span class="q8-yl">${L('เกิน','over')} ${n(a.gap)}</span>`:`<span class="q8-okc">${L('พอดี','fits')}</span>`} <span class="q8-dn sm">${Q8_FC&&x.fc>0?Math.round(nv/x.fc*100)+'%':''}</span></td></tr>`}).join('')+
 `</tbody></table></div><div class="q8-rbm">${o.mv.length?L('การย้าย: ','Moves: ')+o.mv.map(m=>`<span class="q8-mv">${m[0]} → ${m[1]} <b>${n(m[2])}</b></span>`).join(''):`<span class="q8-dn">${L('ยังไม่มีการเปลี่ยนแปลง','No change yet')}</span>`}
  ${o.er.map(e=>`<div class="q8-bad" data-q8-err>⚠ ${e}</div>`).join('')}${o.left<0&&!o.er.length?`<div class="q8-warn">⚠ ${L('จัดสรรแล้วยังเกินสต็อก','Still above stock after the move by')} ${n(-o.left)} ${L('ชิ้น · ต้องลด Quota หรือ','units · cut quota or')} <a href="#" data-q8="stock" data-x="${esc(k.sku)}">${L('เร่ง PO ที่จัดการ Stock →','expedite the PO in Stock management →')}</a></div>`:''}</div>
  ${ro?(G.mode==='review'&&G.flag[k.sku]!=null?`<label class="q8-cm">${L('เหตุผลที่ไม่เห็นด้วย (ส่งถึง Planner)','Why you disagree (goes to the Planner)')}<textarea data-q8-cm="${esc(k.sku)}" rows="2">${esc(G.flag[k.sku])}</textarea></label>`:'')
  :`<div class="q8-btns">${o.pool?'':`<button type="button" data-q8="rbBal" data-x="${esc(k.sku)}" title="${L('ปรับช่องทางอื่นอัตโนมัติให้ผลรวมเท่าเดิม','Adjust the other channels so the total stays')}">${L('ให้ผลรวมเท่าเดิม','Keep the total')}</button>`}<button type="button" data-q8="rbSug" data-x="${esc(k.sku)}">${L('คืนเป็นข้อเสนอระบบ','Back to the system proposal')}</button><button type="button" data-q8="rbReset" data-x="${esc(k.sku)}">${L('คืนยอดเดิม','Back to before')}</button><button type="button" data-q8="rbDrop" data-x="${esc(k.sku)}">${L('เอาออกจากชุด','Remove from the set')}</button></div>`}</td></tr>`}
function q8SetPage(b,M){const G=Q8.pg,ro=G.mode!=='edit',rv=G.mode==='review',os=b.ids.map(s=>q8Info(b,s,M,ro)).filter(Boolean),cnt=f=>os.filter(o=>q8RBF(f,o,b)).length;
 const rank=o=>o.er.length?0:o.left<0?1:o.unb.length?2:o.changed?3:4,q=(G.q||'').trim().toLowerCase();
 const rows=os.filter(o=>q8RBF(G.f,o,b)).sort((a,c)=>rank(a)-rank(c)).filter(o=>!q||(o.k.sku+' '+o.k.name+' '+o.k.series).toLowerCase().includes(q));
 const net={};Q8_ED.forEach(c=>net[c]=os.reduce((a,o)=>a+(o.k.c[c]?o.v[c]-o.k.c[c].q:0),0));const fromPool=os.reduce((a,o)=>a+(o.tot-o.base),0);
 const qty=os.reduce((a,o)=>a+o.mv.reduce((c,m)=>c+m[2],0),0),errs=cnt('err'),flags=rv?Object.keys(G.flag).length:0,cut=q8Cut(),back=b.back||{};
 const chips=[['all',L('ทั้งหมด','All')],['err',L('ผิดเงื่อนไข','Fails a check')],['over',L('ยังเกินสต็อก','Still above stock')]].concat(Q8_FC?[['unb',L('ยังไม่สมดุล','Not balanced')]]:[]).concat(rv?[['flag',L('ไม่เห็นด้วย','Disagreed')]]:(Object.keys(back).length?[['back',L('ถูกส่งกลับ','Sent back')]]:[]));
 const title=rv?L('ตรวจชุดจัดสรร · ','Review allocation set · ')+b.id:ro?L('ชุดจัดสรร · ','Allocation set · ')+b.id:L('ชุดจัดสรร Quota','Quota allocation set')+(b.status==='back'?L(' · แก้ไข ',' · editing ')+b.id:L(' (ร่าง)',' (draft)'));
 const stx={draft:L('ร่าง','Draft'),approval:L('รออนุมัติ','Waiting for approval'),back:L('ส่งกลับแก้ไข','Sent back'),applied:L('อนุมัติแล้ว','Approved'),rejected:L('ปฏิเสธ','Rejected')}[b.status]||b.status;
 let h=`<p class="q8-back"><a href="#" data-q8="rbClose">← ${L('กลับหน้า Quota','Back to Quota')}</a></p>
 <div class="q8-sethead"><div><h2 data-q8-set="${b.id}">${title} <span class="q8-ch">${n(os.length)} SKU</span>${ro?' '+q8P(b.status==='applied'?'g':b.status==='rejected'?'x':b.status==='back'?'o':'y',stx):''}</h2>
  <p class="q8-ch">${rv?L('ดูสรุปด้านบนก่อน · ติ๊ก "ไม่เห็นด้วย" ที่ SKU ที่ต้องแก้ แล้วส่งกลับ · ถ้าเห็นด้วยทั้งหมดกดอนุมัติทั้งชุด','Read the summary first · flag "disagree" on the SKUs to fix and send back · if you agree with all, approve the whole set'):ro?L('อ่านอย่างเดียว · ก่อน / หลังรายช่องทาง','Read only · before / after per channel'):L('หนึ่งแถวต่อหนึ่ง SKU · ระบบเติมข้อเสนอให้แล้ว · กดแถวเพื่อแก้ตัวเลขรายช่องทาง · ส่งขออนุมัติครั้งเดียวทั้งชุด','One row per SKU · the system proposal is filled in · click a row to edit its channels · send the whole set once')}</p></div>
  <span class="pill q8-${cut.hot?'r':'y'} q8-cut">${cut.txt}</span></div>
 <div class="panel q8-sumc"><div class="q8-sumh"><b>${L('สรุปทั้งชุด','Set summary')}</b><span>${n(os.filter(o=>o.changed).length)} / ${n(os.length)} SKU ${L('มีการเปลี่ยน','changed')} · ${L('ย้ายรวม','moves')} <b data-q8-qty>${n(qty)}</b> ${L('ชิ้น','units')}</span></div>
  <div class="q8-nets">${Q8_ED.map(c=>`<div class="q8-net">${q8P(Q8_CHC[c],c)}<b class="${net[c]>0?'q8-pos':net[c]<0?'q8-neg':'q8-dn'}">${net[c]>0?'+':''}${n(net[c])}</b></div>`).join('')}<div class="q8-net">${q8P('x',L('ส่วนกลาง','Pool'))}<b class="${fromPool>0?'q8-neg':fromPool<0?'q8-pos':'q8-dn'}">${fromPool>0?'−'+n(fromPool):fromPool<0?'+'+n(-fromPool):'0'}</b></div></div>
  <div class="q8-chips">${[['over',L('ยังเกินสต็อก','Still above stock'),'o'],['unb',L('ยังไม่สมดุล','Not balanced'),'y'],['err',L('ผิดเงื่อนไข','Fails a check'),'r']].filter(x=>Q8_FC||x[0]!=='unb').map(x=>`<button type="button" class="q8-chip" data-q8="rbF" data-x="${x[0]}">${q8P(x[2],n(cnt(x[0])))} ${x[1]}</button>`).join('')}${rv?`<span class="q8-chip">${q8P('o',n(flags))} ${L('ไม่เห็นด้วย','Disagreed')}</span>`:''}</div></div>
 <section class="panel"><div class="q8-bar"><div class="q8-chips">${chips.map(c=>`<button type="button" class="q8-chip${G.f===c[0]?' on':''}" data-q8="rbF" data-x="${c[0]}">${c[1]} <b>${n(cnt(c[0]))}</b></button>`).join('')}</div>
  <div class="q8-btns"><input type="search" data-q8c="rbq" placeholder="${L('ค้นหาในชุด','Search the set')}" value="${esc(G.q||'')}" aria-label="${L('ค้นหาในชุด','Search the set')}">${ro?'':`<input id="q8Add" list="q8SkuList" placeholder="${L('+ เพิ่ม SKU (พิมพ์รหัส / ชื่อ)','+ add SKU (code / name)')}" aria-label="${L('เพิ่ม SKU','Add SKU')}"><datalist id="q8SkuList">${M.rows.filter(k=>!b.ids.includes(k.sku)&&q8Cs(k).length).map(k=>`<option value="${esc(k.sku)} · ${esc(k.name)}">`).join('')}</datalist><button type="button" data-q8="rbAdd">${L('เพิ่ม','Add')}</button><button type="button" data-q8="rbAddShort">+ ${Q8_FC?L('ทุก SKU ที่ไม่พอขาย','every short SKU'):L('ทุก SKU ที่เกินสต็อก','every SKU above stock')} (${n(M.rows.filter(k=>(Q8_FC?k.short:k.over)&&q8Cs(k).length&&!b.ids.includes(k.sku)).length)})</button>`}</div></div>
  ${!ro&&G.sel.size?`<div class="q8-bulk">${L('เลือก','Picked')} ${n(G.sel.size)} SKU · <button type="button" data-q8="rbBulk" data-x="sug">${L('ใช้ข้อเสนอระบบ','Use the proposal')}</button><button type="button" data-q8="rbBulk" data-x="reset">${L('คืนยอดเดิม','Back to before')}</button><button type="button" data-q8="rbBulk" data-x="drop">${L('เอาออกจากชุด','Remove from the set')}</button></div>`:''}
  <div class="q8-scroll"><table class="q8-pv q8-rbt" data-q8-settable><thead><tr><th class="q8-ck">${rv?L('ไม่เห็น<br>ด้วย','Dis-<br>agree'):ro?'':`<label><input type="checkbox" data-q8="rbAll" aria-label="${L('เลือกทั้งหมด','Pick all')}"></label>`}</th><th>${L('สินค้า','Product')}</th><th class="num">Actual</th>${Q8_FC?`<th class="num">${L('คาดขายรวม','Expected')}</th>`:''}${Q8_ED.map(c=>`<th class="num">${c}<div class="q8-ch">${L('เดิม → ใหม่','before → new')}</div></th>`).join('')}<th class="num">${L('รวม','Total')}</th><th>${L('หลังจัดสรร','After')}</th><th>${L('โหมด','Mode')}</th></tr></thead><tbody>`+
  (rows.length?rows.map(o=>{const k=o.k,cm=back[k.sku];return`<tr class="q8-r${G.exp===k.sku?' open':''}${o.er.length?' q8-erow':''}" data-q8-sku="${esc(k.sku)}" data-q8="rbExp" data-x="${esc(k.sku)}"><td class="q8-ck" data-l="${rv?L('ไม่เห็นด้วย','Disagree'):L('เลือก','Pick')}">${rv?`<label><input type="checkbox" data-q8="rbFlag" data-x="${esc(k.sku)}" ${G.flag[k.sku]!=null?'checked':''} aria-label="${L('ไม่เห็นด้วย','Disagree')} ${esc(k.sku)}"></label>`:ro?'':`<label><input type="checkbox" data-q8="rbSel" data-x="${esc(k.sku)}" ${G.sel.has(k.sku)?'checked':''} aria-label="${L('เลือก','Pick')} ${esc(k.sku)}"></label>`}</td>
   <td class="q8-w" data-l="${L('สินค้า','Product')}"><span class="q8-car">${G.exp===k.sku?'▾':'▸'}</span><b>${esc(k.name)}</b><div class="q8-ch">${esc(k.sku)} · ${esc(k.series)}</div>${cm!=null&&!rv?`<div class="q8-bcm">${L('ผู้อนุมัติ: ','Approver: ')}${esc(cm)||L('ไม่เห็นด้วย','disagrees')}</div>`:''}</td>
   <td class="num" data-l="Actual">${n(k.stk)}</td>${Q8_FC?`<td class="num" data-l="${L('คาดขายรวม','Expected')}">${n(k.fc)}</td>`:''}${Q8_ED.map(c=>`<td class="num" data-l="${c}" data-q8-c="${c}">${q8ChEdit(o,k.c[c])}</td>`).join('')}
   <td class="num" data-l="${L('รวม','Total')}" data-q8-c="tot">${o.tot!==o.base?`<span class="q8-dn">${n(o.base)} →</span> <b>${n(o.tot)}</b><div class="sm ${o.tot>o.base?'q8-neg':'q8-pos'}">${o.tot>o.base?'+'+n(o.tot-o.base)+L(' จากส่วนกลาง',' from the pool'):L('คืน ','returns ')+n(o.base-o.tot)}</div>`:`<b>${n(o.tot)}</b><div class="sm q8-dn">${L('เท่าเดิม','same')}</div>`}</td>
   <td data-l="${L('หลังจัดสรร','After')}">${q8StChip(o)}</td>
   <td data-l="${L('โหมด','Mode')}">${ro?`<span class="q8-ch">${o.pool?L('ใช้ส่วนกลาง','Uses the pool'):L('ภายในยอดเดิม','Within the total')}</span>`:`<span class="q8-seg sm2"><button type="button" class="${o.pool?'':'on'}" data-q8="rbPm" data-x="${esc(k.sku)}|0" title="${L('ย้ายระหว่างช่องทาง ผลรวมเท่าเดิม','Move between channels, same total')}">${L('ยอดเดิม','Same total')}</button><button type="button" class="${o.pool?'on':''}" data-q8="rbPm" data-x="${esc(k.sku)}|1" title="${L('เพิ่มจาก Actual ที่ยังไม่จัดสรร','Add from unallocated Actual')}">+${L('ส่วนกลาง','Pool')}</button></span>`}</td></tr>`+(G.exp===k.sku?q8Editor(o,ro):'')}).join(''):`<tr><td colspan="11" class="empty">${L('ไม่มี SKU ตามตัวกรองนี้','No SKU matches this filter')}</td></tr>`)+`</tbody></table></div></section>`;
 h+=`<div class="q8-rbfoot"><div><b>${ro?'':L('ชุดร่าง · ','Draft · ')}${n(os.length)} SKU · ${L('ย้ายรวม','moves')} ${n(qty)} ${L('ชิ้น','units')}</b><div class="q8-ch">${L('ผู้อนุมัติ: Sales Director · ','Approver: Sales Director · ')}${cut.txt}${errs&&!ro?` · <span class="q8-errt">${L('ผิดเงื่อนไข','Failing')} ${n(errs)} SKU ${L('ต้องแก้ก่อนส่ง','to fix before sending')}</span>`:''}</div></div>
  ${ro?`<div class="q8-btns"><button type="button" data-q8="rbClose">${L('ปิด','Close')}</button>${rv&&q8CanReview(b)?`<button type="button" data-q8="setNo" data-x="${b.id}">${L('ปฏิเสธทั้งชุด','Reject the set')}</button><button type="button" data-q8="rbBack" ${flags?'':'disabled'}>${L('ส่งกลับแก้ไข','Send back')} (${n(flags)} SKU)</button><button type="button" class="primary" data-q8="setOk" data-x="${b.id}" ${flags?`disabled title="${L('มี SKU ที่ไม่เห็นด้วย — ส่งกลับแก้ไขแทน','Some SKUs are flagged — send back instead')}"`:''}>${L('อนุมัติทั้งชุด','Approve the set')}</button>`:''}</div>`
  :`<div class="q8-btns"><select id="q8Why" aria-label="${L('เหตุผล','Reason')}" required>${['',L('ยอดขายจริงต่างจากแผน','Actual sales differ from plan'),L('โปรโมชัน / แคมเปญของช่องทาง','Channel promotion / campaign'),L('ปรับตาม Forecast ใหม่','New forecast'),L('ตามคำขอ Quota เพิ่มของ Sales','Sales asked for more quota'),L('อื่น ๆ','Other')].map((x,i)=>`<option value="${i?esc(x):''}" ${b.reason===x&&x?'selected':''}>${i?esc(x):L('— เลือกเหตุผล —','— pick a reason —')}</option>`).join('')}</select><button type="button" data-q8="rbClose">← ${L('เลือก SKU เพิ่มจากตาราง','Pick more SKUs from the table')}</button><button type="button" data-q8="drDiscard">${b.status==='back'?L('ยกเลิกชุด','Cancel the set'):L('ทิ้งชุด','Discard')}</button><button type="button" class="primary" data-q8="rbSend" ${errs||!qty?'disabled':''}>${L('ส่งขออนุมัติทั้งชุด','Send the whole set')} (${n(os.length)} SKU)</button></div>`}</div>`;
 return h}

/* ---------------------------------------------------------------- คำขอและการโยก (B7) */
function q8ReqPage(rows){const sales=!q8CanAlloc()&&!q8CanApprove(),f=Q8_RF[Q8.rf]||Q8_RF.mine,shown=rows.filter(f),c=k=>rows.filter(Q8_RF[k]).length;
 const TY={req:['b',L('ขอ Quota เพิ่ม','More quota')],batch:['o',L('ชุดจัดสรร','Allocation set')]},ST={wait:['y',L('รออนุมัติ','Waiting')],back:['o',L('ส่งกลับแก้ไข','Sent back')],done:['g',L('เสร็จแล้ว','Done')],rej:['x',L('ปฏิเสธ','Rejected')]};
 const hist=q8History();
 return`<section class="panel q8-req"><div class="q8-bar"><div class="q8-chips">${[['mine',sales?L('ของฉัน','Mine'):L('รอฉันดำเนินการ','Waiting for me')],['other',L('รอคนอื่น','Waiting for others')],['done',L('เสร็จแล้ว','Done')],['all',L('ทั้งหมด','All')]].map(x=>`<button type="button" class="q8-chip${Q8.rf===x[0]?' on':''}" data-q8="rf" data-x="${x[0]}">${x[1]} <b>${n(c(x[0]))}</b></button>`).join('')}</div>
  ${q8CanAlloc()?`<div class="q8-btns"><button type="button" data-q8="suggest">⇄ ${Q8_FC?L('สร้างชุดจากข้อเสนอระบบ','Build a set from the system proposal'):L('สร้างชุดลด Quota ที่เกินสต็อก','Build a set to cut quota above stock')}</button></div>`:''}</div>
 <p class="q8-ch q8-flow">${L('ขอ Quota เพิ่ม (Sales) → Planner ดึงเข้าชุดจัดสรร → Sales Director อนุมัติทั้งชุด หรือส่งกลับแก้ไขราย SKU','More quota (Sales) → the Planner pulls it into a set → the Sales Director approves the whole set or sends SKUs back')}</p>
 <div class="q8-scroll"><table class="q8-pv" data-q8-reqtable><thead><tr><th>${L('ประเภท','Type')}</th><th>${L('เลขที่','No.')}</th><th>SKU</th><th>${L('ช่องทาง','Channel')}</th><th class="num">${L('จำนวน','Qty')}</th><th>${L('ผู้ดำเนินการ','With')}</th><th>${L('สถานะ','Status')}</th><th></th></tr></thead><tbody>`+
 (shown.length?shown.map(r=>`<tr data-q8-req="${esc(r.id)}" data-q8-st="${r.st}"><td data-l="${L('ประเภท','Type')}">${q8P(TY[r.t][0],TY[r.t][1])}</td><td data-l="${L('เลขที่','No.')}"><b>${esc(r.id)}</b><div class="q8-ch">${esc(r.why)}</div></td><td data-l="SKU">${esc(r.sku)}</td><td data-l="${L('ช่องทาง','Channel')}">${esc(r.ft)}</td><td class="num" data-l="${L('จำนวน','Qty')}">${n(r.qty)}</td><td data-l="${L('ผู้ดำเนินการ','With')}">${esc(r.who)}</td>
  <td data-l="${L('สถานะ','Status')}">${q8P(ST[r.st][0],ST[r.st][1])}${r.back?`<div class="q8-ch">${L('ไม่เห็นด้วย','Disagreed')} ${n(r.back)} SKU</div>`:''}${r.note&&r.st!=='wait'?`<div class="q8-ch">${esc(r.note)}</div>`:''}</td><td>${r.btn||(r.st==='wait'?`<span class="q8-ch">${L('รอ ','Waiting for ')}${esc(r.who)}</span>`:'')}</td></tr>`).join(''):`<tr><td colspan="8" class="empty"><b>${L('ไม่มีรายการ','Nothing here')}</b> ${L('ไม่มีงานรอคุณในตอนนี้','No work waiting for you now')}</td></tr>`)+`</tbody></table></div>
 <details class="q8-more"><summary>${L('ประวัติการย้าย Quota','Quota move history')}</summary>${hist.moves}</details><details class="q8-more"><summary>${L('ชุดนำเข้า / ผลการดำเนินการ','Import batches / outcomes')}</summary>${hist.imports}</details></section>`}
function q8History(){const done=cr7Batches().filter(b=>b.status==='applied').slice().reverse().slice(0,30);
 const moves=`<div class="q8-scroll"><table class="q8-in"><thead><tr><th>${L('เวลา','Time')}</th><th>${L('เลขที่','No.')}</th><th>SKU</th><th>${L('ย้าย','Moves')}</th><th class="num">${L('จำนวน','Qty')}</th></tr></thead><tbody>${done.map(b=>`<tr><td>${b.appliedAt?new Date(b.appliedAt).toLocaleString(lang==='en'?'en-GB':'th-TH'):'—'}</td><td>${esc(b.id)}</td><td>${b.q8?n(b.ids.length)+' SKU':esc([...new Set(b.lines.map(l=>l.sku))].join(', '))}</td><td>${esc([...new Set(b.lines.map(l=>(l.from==='POOL'?L('ส่วนกลาง','Pool'):qpEnd(l.from))+' → '+(l.to==='POOL'?L('ส่วนกลาง','Pool'):qpEnd(l.to))))].join(' · '))}</td><td class="num">${n(b.lines.reduce((a,l)=>a+l.qty,0))}</td></tr>`).join('')||`<tr><td colspan="5" class="empty">${t('noResults')}</td></tr>`}</tbody></table></div>`+(typeof stockTransferHistory==='function'?stockTransferHistory():'');
 let imports='';try{const tpl=document.createElement('template');const keep=cr7QmTab;cr7QmTab='base';let h='';try{h=typeof qmAllocPage==='function'?qmAllocPage():''}finally{cr7QmTab=keep}tpl.innerHTML=h;const ds=[...tpl.content.querySelectorAll('details.ops-history')];const d=ds[ds.length-1];if(d){d.querySelector('summary')&&d.querySelector('summary').remove();imports=d.innerHTML}}catch(e){}
 return{moves,imports:imports||`<p class="q8-ch">${t('noResults')}</p>`}}

/* ---------------------------------------------------------------- รอบจัดสรร (C) */
function q8CyPage(M){const cfg=q8Cfg(),cur=cr7CurMonth(),next=cr7MonthAdd(cur,1),cy=cr7Cycles().find(c=>c.month===next&&c.status!=='rejected'),can=cr7CyCanDraft(),A=q8CanAlloc()||can;
 const at={draft:1,review:2,approved:3,active:5}[cy?cy.status:'']??-1;
 const st=[[L('1 Forecast','1 Forecast'),L('1–5 ของเดือนก่อน','1–5 of the month before')],[L('2 Planner ร่าง Quota','2 Planner drafts quota'),'6–10'],[L('3 Sales Manager ยืนยัน','3 Sales Manager confirms'),'11–15'],[L('4 Sales Director อนุมัติ','4 Sales Director approves'),'16–20'],[L('5 เผยแพร่ / ปิดรับแก้','5 Publish / edits close'),L('วันที่ 20','the 20th')]];
 const stW=[L('Forecast (ศุกร์ก่อนรอบ)','Forecast (Friday before)'),L('Planner ร่าง (จันทร์)','Planner drafts (Mon)'),L('Sales Manager ยืนยัน (อังคาร)','Sales Manager confirms (Tue)'),L('Sales Director อนุมัติ (พุธ)','Sales Director approves (Wed)'),L('เผยแพร่ / ปิดรับแก้ (พฤหัส 12:00)','Publish / edits close (Thu 12:00)')];
 let h=`<section class="panel q8-cyc"><div class="q8-form"><label>${L('ประเภทรอบ Quota','Quota cycle type')}<span class="q8-seg" role="group"><button type="button" class="on" aria-pressed="true">${L('รายเดือน','Monthly')}</button><button type="button" disabled title="${L('รอเปิดใช้ — การคำนวณ Quota ผูกกับเดือน','Not yet available — quota calculations are month-bound')}">${L('รายสัปดาห์','Weekly')} <small>${L('รอเปิดใช้','soon')}</small></button></span></label>
  <label>${L('ยอดว่างเมื่อจบรอบ','Free quota at cycle end')}<select data-q8c="carry" ${A?'':'disabled'}><option value="back" ${cfg.carry!=='next'?'selected':''}>${L('คืนส่วนกลาง','Back to the pool')}</option><option value="next" ${cfg.carry==='next'?'selected':''}>${L('ยกไปรอบถัดไป (ช่องทางเดิม)','Carry to the next cycle (same channel)')}</option></select></label>
  <label>${L('ยอดจอง / ล็อกที่ค้างเมื่อจบรอบ','Reserved / locked at cycle end')}<select disabled><option>${L('ยกไปรอบถัดไปตามออเดอร์','Carried with their orders')}</option></select></label></div>
 <p class="q8-ch">${L('เปลี่ยนประเภทรอบมีผลตั้งแต่รอบถัดไป · รายเดือน: จัดสรรครั้งเดียวต่อเดือน ปรับระหว่างเดือนด้วยชุดจัดสรร · รายสัปดาห์ (รอเปิดใช้): ','A new cycle type starts from the next cycle · monthly: allocate once a month, adjust with allocation sets · weekly (soon): ')}${stW.join(' → ')}</p>
 <div class="q8-steps">${st.map((x,i)=>`<div class="q8-step${i<at?' done':i===at?' now':''}"><b>${x[0]}</b>${x[1]}</div>`).join('')}</div>`;
 if(cy){const by={};(cy.rows||[]).forEach(r=>{const ch=cr7Ch(r.partner);if(!Q8_ED.includes(ch))return;by[ch]=(by[ch]||0)+r.qty});const fc={},fr={};M.rows.forEach(k=>Q8_ED.forEach(c=>{const x=k.c[c];if(!x)return;fc[c]=(fc[c]||0)+x.fc;fr[c]=(fr[c]||0)+Math.max(0,x.free)}));
  const carry=cfg.carry==='next';
  h+=`<h3 class="q8-h3">${L('รอบ ','Cycle ')}${q8Mn(next)} · ${esc(t('cr7CySt_'+cy.status)!=='cr7CySt_'+cy.status?t('cr7CySt_'+cy.status):cy.status)}</h3><div class="q8-scroll"><table class="q8-pv" data-q8-cytable><thead><tr><th>${L('ช่องทาง','Channel')}</th><th class="num">${L('Quota เสนอ','Proposed quota')}</th><th class="num">Forecast <div class="q8-ch">${L('ยอดคาด','expected')} ${q8Mn(cur)}</div></th>${carry?`<th class="num">${L('ยอดว่างยกมา','Free carried over')}</th>`:''}</tr></thead><tbody>${Q8_ED.map(c=>`<tr><td><b>${c}</b></td><td class="num">${n(by[c]||0)}</td><td class="num">${n(fc[c]||0)}</td>${carry?`<td class="num">${n(fr[c]||0)}</td>`:''}</tr>`).join('')}</tbody></table></div>`+cr7CyPage()}
 else h+=`<div class="q8-empty" data-q8-cyempty><b>${L('ยังไม่เริ่มรอบ ','Cycle not started · ')}${q8Mn(next)}</b><span>${L('ระบบจะร่าง Quota จาก Forecast และสต็อกพร้อมจัดสรร แล้วส่งให้ Sales Manager แต่ละช่องทางยืนยัน','The system drafts quota from the forecast and the stock ready to allocate, then each channel\'s Sales Manager confirms')}</span>
  <div class="q8-btns">${can?`<button type="button" class="primary" data-q8="cyStart">${L('เริ่มรอบ ','Start cycle ')}${q8Mn(next)}</button>`:''}${cr7BaCanMake()||can?`<button type="button" data-qm-xls-in>⤒ Import Excel</button>`:''}</div></div>`+(cr7Cycles().length?`<details class="q8-more"><summary>${L('รอบก่อนหน้า','Earlier cycles')}</summary>${cr7CyPage()}</details>`:'');
 return h+`</section>`}

/* ---------------------------------------------------------------- forms */
function q8AskModal(sku){const M=q8Model(),k=M&&M.by.get(sku);if(!k||!q8CanReq())return toast(t('denied'));const my=q8MyChs(),cs=Q8_ED.map(c=>k.c[c]).filter(x=>x&&my.has(x.ch));if(!cs.length)return toast(L('SKU นี้ไม่มี Quota ในช่องทางของคุณ','This SKU has no quota in your channel'));
 const def=cs.find(x=>x.st==='short')||cs[0];
 const f=opsModal(L('ขอ Quota เพิ่ม · ','Ask for more quota · ')+sku,`<p class="full q8-ch">${esc(k.name)} · ${L('ส่งถึง Planner เพื่อดึงเข้าชุดจัดสรร','Goes to the Planner, who pulls it into an allocation set')}</p><label>${L('ช่องทาง','Channel')}<select name="ch">${cs.map(x=>`<option value="${x.ch}" data-gap="${Math.max(0,x.fc-x.q)}" ${x===def?'selected':''}>${x.ch} · Quota ${n(x.q)} · ${L('คาด','expected')} ${n(x.fc)}</option>`).join('')}</select></label><label>${L('จำนวนที่ขอเพิ่ม','Quantity to add')}<input name="qty" type="number" min="1" step="1" required value="${Math.max(1,def.fc-def.q)}"></label><label class="full">${L('เหตุผล','Reason')}<input name="why" required maxlength="200" value="${L('ยอดขายสูงกว่าแผน','Sales above plan')}"></label>`,L('ส่งคำขอ','Send request'),'q8-ask');
 const sel=f.elements.ch;sel.onchange=()=>{const o=sel.selectedOptions[0];if(o)f.elements.qty.value=Math.max(1,+o.dataset.gap||1)};
 f.onsubmit=ev=>{ev.preventDefault();const r=q8ReqNew(sku,sel.value,Number(f.elements.qty.value),f.elements.why.value);if(!r.ok)return toast(r.error);const m=document.getElementById('modal');if(m&&m.open)m.close();Q8.tab='req';Q8.rf='mine';render();toast(L('ส่ง ','Sent ')+r.req.id+L(' ถึง Planner แล้ว',' to the Planner'))}}
function q8ReasonModal(title,go){const f=opsModal(title,`<label class="full">${t('reason')}<input name="reason" required maxlength="200"></label>`,t('reject'),'q8-no');f.onsubmit=ev=>{ev.preventDefault();const r=go(f.elements.reason.value);if(!r.ok)return toast(r.error);const m=document.getElementById('modal');if(m&&m.open)m.close();Q8.pg=null;render();toast(t('success'))}}

/* ---------------------------------------------------------------- actions */
const Q8A={
 tab:x=>{Q8.tab=x;Q8.pg=null},f:x=>{Q8.f=x;Q8.tab='ov'},gb:x=>{Q8.gb=x},rf:x=>{Q8.rf=x},
 kpi:x=>{if(x==='wait'){Q8.tab='req';Q8.rf='mine'}else{Q8.tab='ov';Q8.f=x}},
 gexp:x=>{const k=decodeURIComponent(x);Q8.gc.has(k)?Q8.gc.delete(k):Q8.gc.add(k)},
 exp:x=>{Q8.exp.has(x)?Q8.exp.delete(x):Q8.exp.add(x)},
 gset:x=>{const key=decodeURIComponent(x),M=q8Model();q8Add(M.rows.filter(k=>(Q8.gb==='brand'?k.brand:k.series)===key).map(k=>k.sku));return'done'},
 move:x=>{q8Add([x],{exp:x});return'done'},movePool:x=>{q8Add([x],{pool:true,exp:x});return'done'},
 stock:x=>{try{if(typeof SQS!=='undefined')SQS.q=x||''}catch(e){}navigate('sqStock');return},
 ask:x=>{q8AskModal(x);return'done'},
 newAlloc:()=>{if(typeof allocationForm==='function')allocationForm();return'done'},
 clearSel:()=>{Q8.sel.clear()},mkSet:()=>{if(Q8.sel.size){q8Add([...Q8.sel]);Q8.sel.clear()}return'done'},
 drOpen:()=>{const b=q8Draft();if(b){q8Open(b,{f:b.status==='back'?'back':'all'})}},
 drDiscard:()=>{const b=q8Draft();if(!b)return;if(b.status==='back'){b.status='rejected';b.rejectReason=L('ผู้ส่งยกเลิกชุด','Cancelled by the sender');b.hist.push({at:Date.now(),by:cr7Uid(),act:'cancelled'})}else{const i=cr7Batches().indexOf(b);if(i>=0)cr7Batches().splice(i,1)}Q8.cur=null;Q8.pg=null;persist();toast(L('ทิ้งชุดจัดสรรแล้ว','Allocation set discarded'))},
 rbClose:()=>{Q8.pg=null},rbF:x=>{Q8.pg.f=x},rbExp:x=>{Q8.pg.exp=Q8.pg.exp===x?null:x},
 rbPm:x=>{const[s,p]=x.split('|'),b=q8Get(Q8.pg.id),k=q8Model().by.get(s);if(!b||!k)return;b.plan[s]={...b.plan[s],mode:p==='1'?'pool':'same',v:q8Suggest(k,p==='1')};persist()},
 rbBal:x=>{const b=q8Get(Q8.pg.id),k=q8Model().by.get(x);if(b&&k){q8Bal(k,b.plan[x],Q8.pg.last[x]);persist()}},
 rbSug:x=>{const b=q8Get(Q8.pg.id),k=q8Model().by.get(x);if(b&&k){b.plan[x].v=q8Suggest(k,b.plan[x].mode==='pool');persist()}},
 rbReset:x=>{const b=q8Get(Q8.pg.id),k=q8Model().by.get(x);if(b&&k){b.plan[x].v=Object.fromEntries(q8Cs(k).map(c=>[c.ch,c.q]));persist()}},
 rbDrop:x=>{const b=q8Get(Q8.pg.id);if(!b)return;b.ids=b.ids.filter(s=>s!==x);delete b.plan[x];Q8.pg.sel.delete(x);if(Q8.pg.exp===x)Q8.pg.exp=null;if(!b.ids.length&&b.status==='draft'){Q8A.drDiscard();return}persist()},
 rbBulk:x=>{const G=Q8.pg;[...G.sel].forEach(s=>{if(x==='sug')Q8A.rbSug(s);else if(x==='reset')Q8A.rbReset(s);else Q8A.rbDrop(s)});if(Q8.pg)Q8.pg.sel.clear()},
 rbAdd:()=>{const el=document.getElementById('q8Add'),val=((el&&el.value)||'').split(' · ')[0].trim(),M=q8Model(),k=M.by.get(val)||M.rows.find(r=>r.sku.toLowerCase()===val.toLowerCase());if(!k)return toast(L('ไม่พบ SKU: ','SKU not found: ')+val),'done';q8Add([k.sku],{exp:k.sku});return'done'},
 rbAddShort:()=>{if(!Q8_FC){q8Add(q8Model().rows.filter(k=>k.over).map(k=>k.sku),{pool:true,f:Q8.pg?Q8.pg.f:'all'});toast(L('เพิ่ม SKU ที่เกินสต็อกเข้าชุดแล้ว','SKUs above stock added to the set'));return'done'}q8Add(q8Model().rows.filter(k=>k.short).map(k=>k.sku),{f:Q8.pg?Q8.pg.f:'all'});toast(L('เพิ่ม SKU ที่ไม่พอขายเข้าชุดแล้ว','Short SKUs added to the set'));return'done'},
 rbSend:()=>{const b=q8Get(Q8.pg.id),why=(document.getElementById('q8Why')||{}).value;if(!why)return toast(L('เลือกเหตุผลก่อนส่ง','Pick a reason first')),'done';const r=q8Send(b&&b.id,why);if(!r.ok)return toast(r.error),'done';Q8.pg=null;Q8.tab='req';Q8.rf='other';toast(L('ส่ง ','Sent ')+r.id+L(' ขออนุมัติแล้ว',' for approval'))},
 review:x=>{const b=q8Get(x);if(b)q8Open(b,{mode:'review'});try{scrollTo(0,0)}catch(e){}},view:x=>{const b=q8Get(x);if(b)q8Open(b,{mode:'view'})},
 reopen:x=>{const b=q8Get(x);if(!b||b.by!==cr7Uid()||b.status!=='back')return;Q8.cur=b.id;q8Open(b,{f:Object.keys(b.back||{}).length?'back':'all'})},
 rbBack:()=>{const r=q8SendBack(Q8.pg.id,Q8.pg.flag);if(!r.ok)return toast(r.error),'done';const n0=Object.keys(Q8.pg.flag).length;Q8.pg=null;Q8.tab='req';Q8.rf='other';toast(L('ส่งกลับให้ผู้ส่งแก้ ','Sent back to fix · ')+n0+' SKU')},
 setOk:x=>{const r=q8Apply(x);if(!r.ok)return toast(r.error),'done';Q8.pg=null;Q8.tab='req';Q8.rf='done';toast(L('อนุมัติ ','Approved ')+x+L(' แล้ว · ปรับ Quota ในตารางภาพรวมแล้ว',' · the overview quota is updated'))},
 setNo:x=>{q8ReasonModal(L('ปฏิเสธทั้งชุด · ','Reject the set · ')+x,reason=>q8Reject(x,reason));return'done'},
 pull:x=>{const r=q8ReqPull(x);if(!r.ok)return toast(r.error),'done';toast(L('ดึง ','Pulled ')+x+L(' เข้าชุดแล้ว · ตรวจช่องทางที่ถูกลดก่อนส่ง',' into the set · check the channels that were cut before sending'))},
 reqNo:x=>{q8ReasonModal(L('ปฏิเสธคำขอ · ','Reject the request · ')+x,reason=>q8ReqReject(x,reason));return'done'},
 suggest:()=>{const M=q8Model(),ks=M.rows.filter(k=>(Q8_FC?k.short:k.over)&&q8Cs(k).length);if(!Q8_FC){if(!ks.length)return toast(L('ไม่มี SKU ที่เกินสต็อก','No SKU above stock')),'done';q8Add(ks.map(k=>k.sku),{pool:true});toast(L('สร้างชุดลด Quota จาก SKU ที่เกินสต็อกแล้ว','Set built to cut quota above stock'));return'done'}if(!ks.length)return toast(L('ไม่มี SKU ที่ต้องจัดสรร','No SKU to allocate')),'done';q8Add(ks.map(k=>k.sku),{pool:'auto'});toast(L('สร้างชุดจาก SKU ที่ไม่พอขาย ','Set built from short SKUs · ')+ks.length+' SKU');return'done'},
 cyStart:()=>{const next=cr7MonthAdd(cr7CurMonth(),1);let r=cr7CyNew(next,'sop');if(!r||!r.ok)r=cr7CyNew(next,'copy');toast(r&&r.ok?L('ร่างรอบ ','Drafted cycle ')+q8Mn(next):t((r&&r.error)||'required'))}
};
document.addEventListener('click',e=>{if(!e.target.closest)return;
 const open=e.target.closest('details.q8-menu');document.querySelectorAll('details.q8-menu[open]').forEach(d=>{if(d!==open)d.open=false});
 const el=e.target.closest('[data-q8]');if(!el||!el.closest('.q8'))return;const a=el.dataset.q8,x=el.dataset.x;
 if(a==='sel'){el.checked?Q8.sel.add(x):Q8.sel.delete(x);e.stopPropagation();return render()}
 if(a==='all'){const M=q8Model();document.querySelectorAll('.q8 tr[data-q8-sku]').forEach(r=>{const s=r.dataset.q8Sku;el.checked?Q8.sel.add(s):Q8.sel.delete(s)});void M;e.stopPropagation();return render()}
 if(a==='gsel'){const key=decodeURIComponent(x);q8Model().rows.filter(k=>(Q8.gb==='brand'?k.brand:k.series)===key).forEach(k=>el.checked?Q8.sel.add(k.sku):Q8.sel.delete(k.sku));e.stopPropagation();return render()}
 if(a==='rbSel'){el.checked?Q8.pg.sel.add(x):Q8.pg.sel.delete(x);e.stopPropagation();return render()}
 if(a==='rbAll'){const b=q8Get(Q8.pg.id);(b?b.ids:[]).forEach(s=>el.checked?Q8.pg.sel.add(s):Q8.pg.sel.delete(s));e.stopPropagation();return render()}
 if(a==='rbFlag'){if(el.checked){Q8.pg.flag[x]='';Q8.pg.exp=x}else delete Q8.pg.flag[x];e.stopPropagation();return render()}
 if(el.tagName==='INPUT'||el.tagName==='SELECT'||el.tagName==='TEXTAREA')return;
 if(['exp','rbExp','gexp'].includes(a)&&e.target.closest('button,a,input,select,textarea,summary,details,label'))return;
 e.preventDefault();if(!Q8A[a])return;const r=Q8A[a](x);if(r!=='done')render()});
document.addEventListener('change',e=>{const el=e.target;if(!el.closest||!el.closest('.q8'))return;const c=el.dataset.q8c;
 if(c==='ch'){Q8.ch=el.value;return render()}if(c==='se'){Q8.se=el.value;return render()}if(c==='ps'){Q8.ps=el.value;return render()}if(c==='period'){if(el.value!==cr7CurMonth()){Q8.tab='cyc';Q8.pg=null}return render()}
 if(c==='carry'){if(!q8CanAlloc()&&!cr7CyCanDraft())return;q8Cfg().carry=el.value==='next'?'next':'back';opsAudit('cr7QmAudit','quota cycle setting',[],null,{carry:q8Cfg().carry});persist();return render()}
 if(el.dataset.q8Nv!=null){const s=el.dataset.q8Nv,b=Q8.pg&&q8Get(Q8.pg.id);if(!b||!b.plan[s])return;const id=el.id;b.plan[s].v[el.dataset.c]=Math.max(0,Math.round(Number(el.value)||0));Q8.pg.last[s]=el.dataset.c;persist();render();const nx=document.getElementById(id);if(nx)try{nx.focus()}catch(_){}}});
let q8Tm=null;
document.addEventListener('input',e=>{const el=e.target;if(!el.closest||!el.closest('.q8'))return;
 if(el.dataset.q8Cm!=null&&Q8.pg){Q8.pg.flag[el.dataset.q8Cm]=el.value;return}
 const c=el.dataset.q8c;if(c!=='q'&&c!=='rbq')return;if(c==='q')Q8.q=el.value;else Q8.pg.q=el.value;clearTimeout(q8Tm);q8Tm=setTimeout(()=>{const p=el.selectionStart;render();const nx=document.querySelector(`.q8 [data-q8c="${c}"]`);if(nx){nx.focus();try{nx.setSelectionRange(p,p)}catch(_){}}},250)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='q8Add'){e.preventDefault();Q8A.rbAdd()}});

/* ---------------------------------------------------------------- page wiring · redirects (A7 · A9) */
const q8PageBefore=page;page=function(){if(session&&view==='allocation'&&workCanVisit('allocation'))return q8Page();return q8PageBefore.apply(this,arguments)};
const q8RenderBefore=render;render=function(){q8M=null;const uid=session?cr7Uid()+'|'+session.role:'';if(uid!==Q8.uid){Object.assign(Q8,{uid,tab:'ov',f:'all',ch:'all',q:'',rf:'mine',stOpen:false,pg:null,cur:null});Q8.sel.clear();Q8.exp.clear();Q8.gc.clear()}   // another user: start clean
 if(view==='stockoverview')cr6StockTab='issue';const r=q8RenderBefore.apply(this,arguments);try{q8After()}catch(e){console.warn('q8',e)}return r};
function q8After(){if(!session)return;
 if(view==='stockoverview'){document.querySelectorAll('#page .work-family-tabs').forEach(x=>{x.hidden=true})}
 if(view==='erp'&&typeof wmsCanRead==='function'&&wmsCanRead()&&!document.querySelector('[data-q8-wms]')){const td=document.querySelector('#cr6Conn tr[data-cr6-sys="wms"] td:nth-child(3)');   /* v1.10.11: the WMS demo buttons leave จัดการ Stock (asked: no "ข้อมูล WMS ณ …" line there) → the WMS row of ระบบที่เชื่อมต่อ */
  if(td)td.insertAdjacentHTML('beforeend',`<div class="q8-wms" data-q8-wms><button type="button" data-q8-wmsdo="pull">${t('wmsPull')}</button><button type="button" data-q8-wmsdo="down">${L('จำลอง WMS ขัดข้อง','Simulate WMS outage')}</button></div>`)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-q8-wmsdo]');if(!b)return;e.preventDefault();if(typeof wmsRefreshMock!=='function')return;if(b.dataset.q8Wmsdo==='pull')opsFeedback(wmsRefreshMock(),false);else toast(t(wmsRefreshMock(true).error));render()});
/* the WMS tab moved to จัดการสต็อก: any "สต็อกคลัง (WMS)" entry opens it */
document.addEventListener('click',e=>{const r=e.target.closest&&e.target.closest('[data-work-route="stockoverview"],[data-cr6-stocktab="wms"]');if(!r||!r.closest('.work-family-tabs,[data-cr6-stocktab]'))return;if(r.dataset.cr6Stocktab!=='wms'&&!/WMS/.test(r.textContent))return;e.preventDefault();e.stopPropagation();if(navigate('sqStock')!==false)render()},true);
if(typeof CR7_K_GO!=='undefined')CR7_K_GO.wms='sqStock';
const q8Nav=navigate;navigate=function(v,...rest){if(v==='allocation'&&view!=='allocation'&&typeof cr7QmTab!=='undefined'&&cr7QmTab==='base'){Q8.pg=null}return q8Nav(v,...rest)};
/* old addresses: #allocation?tab=gap|batch|cycle|ns|stage|base */
function q8Hash(){const m=/^#allocation\?tab=(\w+)/.exec(location.hash||'');if(!m||!session)return;cr7QmTab=['base','gap','batch','cycle','ns','stage'].includes(m[1])?m[1]:'base';if(navigate('allocation')!==false)render();try{history.replaceState(null,'',location.pathname+location.search+'#allocation')}catch{}}
window.addEventListener('hashchange',q8Hash);
/* ⓘ how-to of the page */
if(typeof HP!=='undefined'){HP.allocation=[['ภาพรวม: หนึ่งแถวต่อ SKU · Actual → ยอดขาย → Quota ตามช่องทาง → Quota คงเหลือ → ควรทำ','กดการ์ดหรือ Chip เพื่อกรอง · กดแถวเพื่อดูรายช่องทาง','Planner / Sales Director: ติ๊ก SKU → เพิ่มเข้าชุดจัดสรร → ตรวจ → ส่งขออนุมัติทั้งชุด','Sales: ขอ Quota เพิ่ม → Planner ดึงเข้าชุดจัดสรร → Sales Director อนุมัติ / ส่งกลับราย SKU'],
 ['Overview: one row per SKU · Actual → sales → quota by channel → quota left → to do','Click a card or chip to filter · click a row for its channels','Planner / Sales Director: tick SKUs → add to the set → check → send the whole set','Sales: ask for more quota → the Planner pulls it into a set → the Sales Director approves / sends SKUs back']]}
/* A7 · Safety / WMS shelf life move from the old WMS tab into the SKU drawer of จัดการสต็อก */
if(typeof sqsSkuDrawer==='function'){const q8Dw=sqsSkuDrawer;sqsSkuDrawer=function(sku){const r=q8Dw.apply(this,arguments);try{const ds=[...document.querySelectorAll('[data-sqs-dw]')],d=ds.find(x=>x.dataset.sqsDw===sku)||ds[ds.length-1];
 if(d&&!d.querySelector('[data-q8-wmsdw]')&&typeof wmsRow==='function'&&db.wmsSnapshot){const w=wmsRow(sku),m=opsMaster(sku)||{},k=d.querySelector('.sqs-dk');
  const h=`<div class="q8-wmsdw" data-q8-wmsdw><b>WMS</b> On-hand ${n(w.onHand||0)} · ${L('ใช้ได้','usable')} ${n(w.usable||0)} · Safety ${n(m.safety||0)} · ${L('อายุจาก WMS','WMS shelf life')} ${n(w.shelfDays||m.shelfDays||0)} ${L('วัน','days')}</div>`;if(k)k.insertAdjacentHTML('afterend',h);else d.insertAdjacentHTML('afterbegin',h)}}catch(e){console.warn('q8 drawer',e)}return r}}
