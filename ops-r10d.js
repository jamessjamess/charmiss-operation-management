/* ops-r10d.js — v1.11.10 · part D of the CR "Online ข้อยกเว้น · ชื่อ Tester · จัดการ Stock เป็น Phase 2 · ชุดจัดสรร Quota · ขอยืม Stock":
   the Quota page and the allocation set.
   D1 · grouping opens as "ไม่จัดกลุ่ม" (a choice is kept in the URL only) · "Actual" → "ของพร้อมขาย" (+ "รองรับ n" when PO is due this month) ·
        no ยอดเดิม / +ส่วนกลาง switch: every SKU may return to or draw from ส่วนกลาง.
   D2 · one status per SKU instead of "ผิดเงื่อนไข": Quota ≤ ของ ✓ · Quota เกินของ n (send with a reason) · ต่ำกว่าที่ใช้ไป · ช่องทาง / ส่วนกลางไม่พอ n (block) ·
        คืนส่วนกลาง n / ดึงส่วนกลาง n (info) · ไม่เปลี่ยน (not sent).
   D3 · the top box keeps the channel row and shows the status counts (click = filter) · table chips ทั้งหมด · แก้แล้ว · ต้องแก้ · Quota เกินของ · ไม่เปลี่ยน.
   D4 · editing a number ticks the SKU (คืนยอดเดิม unticks) · the set = the ticked SKUs that changed · one button sends them to the Sales Director ·
        a blocked SKU dims the button until it is fixed, unticked or removed · "+ ทุก SKU ที่เกินสต็อก" adds them with a proposal ≤ stock.
   Logic changes are only the set checks (q8Check · send); the approve step (q8Apply), the Quota cut and the lock are the ones already there.
   Loaded after ops-r10a.js. */
Object.assign(dict.th,{r10Avail:'ของพร้อมขาย',r10Sup:'รองรับ {n}',r10SupTip:'ของรองรับ = ของพร้อมขาย {a} + PO ขาเข้าเดือนนี้ {p}',r10StOk:'Quota ≤ ของ ✓',r10StOver:'Quota เกินของ {n}',
 r10StLow:'ต่ำกว่าที่ใช้ไป · {c}',r10StCen:'ส่วนกลางไม่พอ {n}',r10StRet:'คืนส่วนกลาง {n}',r10StPull:'ดึงส่วนกลาง {n}',r10StSame:'ไม่เปลี่ยน',r10Edited:'แก้แล้ว',
 r10F_all:'ทั้งหมด',r10F_edit:'แก้แล้ว',r10F_fix:'ต้องแก้',r10F_over:'Quota เกินของ',r10F_same:'ไม่เปลี่ยน',
 r10S_ok:'✓ Quota ≤ ของ {n} SKU',r10S_over:'⚠ Quota เกินของ {n} SKU',r10S_fix:'⛔ ต้องแก้ {n} SKU',r10S_same:'ไม่เปลี่ยน {n} SKU',
 r10Send:'ส่งขออนุมัติทั้งชุด ({n} SKU)',r10Foot:'ชุดร่าง · {n} SKU แก้แล้ว · ย้ายรวม {x} ชิ้น · คืนส่วนกลาง {y} · ดึงส่วนกลาง {z}',r10FixFirst:'ต้องแก้ {n} SKU ก่อนส่ง',r10SeeList:'ดูรายการ',
 r10NeedWhy:'มี Quota เกินของ {n} SKU · เลือกเหตุผลของชุดก่อนส่ง',r10NoPick:'ยังไม่มี SKU ที่ติ๊กและแก้แล้ว',r10WhyOpt:'เหตุผลของชุด (ต้องใส่เมื่อมี Quota เกินของ)',
 r10Sum:'รวม {a} → {b}',r10SumAvail:'ของพร้อมขาย {n} → ',r10Tick:'ติ๊ก = ส่งในชุดนี้',r10Picked:'ติ๊ก {n} SKU',r10LowErr:'ต่ำกว่าที่ใช้ไป · {c} (ล็อก + ใช้แล้ว {n})',
 r10Ph1Note:'หนึ่งแถวต่อหนึ่ง SKU · แก้ตัวเลข = ติ๊กให้อัตโนมัติ · ส่งเฉพาะ SKU ที่ติ๊กและแก้แล้ว ครั้งเดียวทั้งชุด · ผู้อนุมัติ Sales Director',r10Left:'แก้ไว้แต่ไม่ได้ติ๊ก {n} SKU · เก็บไว้ในชุดร่างใหม่'});
Object.assign(dict.en,{r10Avail:'Sellable stock',r10Sup:'supply {n}',r10SupTip:'Supply = sellable stock {a} + supplier PO due this month {p}',r10StOk:'Quota ≤ stock ✓',r10StOver:'Quota above stock {n}',
 r10StLow:'Below what is used · {c}',r10StCen:'Central short {n}',r10StRet:'Back to central {n}',r10StPull:'From central {n}',r10StSame:'No change',r10Edited:'edited',
 r10F_all:'All',r10F_edit:'Edited',r10F_fix:'To fix',r10F_over:'Quota above stock',r10F_same:'No change',
 r10S_ok:'✓ Quota ≤ stock {n} SKU',r10S_over:'⚠ Quota above stock {n} SKU',r10S_fix:'⛔ To fix {n} SKU',r10S_same:'No change {n} SKU',
 r10Send:'Send the whole set ({n} SKU)',r10Foot:'Draft set · {n} SKU edited · moves {x} units · back to central {y} · from central {z}',r10FixFirst:'Fix {n} SKU before sending',r10SeeList:'see the list',
 r10NeedWhy:'{n} SKU above stock · pick a reason for the set first',r10NoPick:'No ticked SKU with a change yet',r10WhyOpt:'Reason for the set (needed when a SKU is above stock)',
 r10Sum:'Total {a} → {b}',r10SumAvail:'Sellable stock {n} → ',r10Tick:'Ticked = sent in this set',r10Picked:'{n} SKU ticked',r10LowErr:'Below what is used · {c} (locked + used {n})',
 r10Ph1Note:'One row per SKU · editing a number ticks it · only the ticked SKUs that changed are sent, once, as one set · approver Sales Director',r10Left:'{n} SKU edited but not ticked · kept in a new draft set'});

/* ---------------------------------------------------------------- D1 · grouping: ไม่จัดกลุ่ม on every open, a choice lives in the URL only */
Q8.gb='none';
function r10GbUrl(){const m=/[?&]gb=(none|series|brand)\b/.exec(location.hash||'');return m?m[1]:'none'}
{const B=Q8A.gb;Q8A.gb=function(x){B.apply(this,arguments);try{const h='#allocation'+(Q8.gb&&Q8.gb!=='none'?'?gb='+Q8.gb:'');if(location.hash!==h)history.replaceState(null,'',location.pathname+location.search+h)}catch(e){}}}
let r10PrevView='';
{const B=render;render=function(){if(typeof view!=='undefined'&&view==='allocation'&&r10PrevView!=='allocation')Q8.gb=r10GbUrl();r10PrevView=typeof view!=='undefined'?view:'';return B.apply(this,arguments)}}
function r10Sup(k){let p=0;try{p=typeof cr7CyIncoming==='function'?(+cr7CyIncoming(k.sku,cr7CurMonth())||0):0}catch(e){}return p>0?{p,n:k.stk+p}:null}

/* ---------------------------------------------------------------- D2 · checks and the status of one SKU */
/** ส่วนกลาง of a SKU = sellable stock − the free quota of every pool (never stored) */
const r10Cen=k=>Math.max(0,k.d);
/** proposal: total ≤ sellable stock, keeping the channel ratio, never below locked + used */
function r10Prop(k){const cs=q8Cs(k),base=q8Base(k),T=Math.max(0,k.stk),o={};cs.forEach(x=>o[x.ch]=x.q);if(!base||base<=T)return o;let s=0;
 cs.forEach(x=>{o[x.ch]=Math.max(q8Min(x),Math.floor(x.q*T/base));s+=o[x.ch]});let d=s-T;
 cs.slice().sort((a,b)=>(o[b.ch]-q8Min(b))-(o[a.ch]-q8Min(a))).forEach(x=>{if(d<=0)return;const c=Math.min(d,Math.max(0,o[x.ch]-q8Min(x)));o[x.ch]-=c;d-=c});return o}
{const B=q8Suggest;q8Suggest=function(k,pool){if(Q8_FC)return B.apply(this,arguments);return pool&&q8Base(k)>k.stk?r10Prop(k):Object.fromEntries(q8Cs(k).map(x=>[x.ch,x.q]))}}
/* the set check: whole numbers ≥ 0 · not below locked + used (when cut) · not more from ส่วนกลาง than it has — the total may change, Quota above stock is allowed */
q8Check=function(k,v){const e=[],cs=q8Cs(k),base=q8Base(k);cs.forEach(x=>{const nv=v[x.ch]??x.q;if(!Number.isSafeInteger(nv)||nv<0)e.push(x.ch+L(' ต้องเป็นจำนวนเต็ม ≥ 0',' must be a whole number ≥ 0'));
  else if(nv<x.q&&nv<q8Min(x))e.push(tp('r10LowErr',{c:x.ch,n:n(q8Min(x))}))});
 const tot=cs.reduce((a,x)=>a+(v[x.ch]??x.q),0),c=r10Cen(k);if(tot-base>c)e.push(tp('r10StCen',{n:n(tot-base-c)}));return e};
function r10Stat(o){if(o.r10)return o.r10;const k=o.k,low=o.cs.filter(x=>{const nv=o.v[x.ch];return!Number.isSafeInteger(nv)||nv<0||(nv<x.q&&nv<q8Min(x))}).map(x=>x.ch);
 const dr=o.tot-o.base,cen=dr>r10Cen(k)?dr-r10Cen(k):0,st=!o.changed?'same':low.length||cen?'fix':o.tot<=k.stk?'ok':'over';
 return o.r10={st,low,cen,ret:dr<0?-dr:0,pull:dr>0&&!cen?dr:0,over:Math.max(0,o.tot-k.stk)}}
function r10Tags(o){const s=r10Stat(o),P=(c,x,a)=>`<span class="pill q8-${c} r10-st" data-r10-st="${a}">${esc(x)}</span>`,h=[];
 if(s.st==='same')return P('x',t('r10StSame'),'same');
 s.low.forEach(c=>h.push(P('r','⛔ '+tp('r10StLow',{c:c==='MARCOM/KOL'?'KOL & Affiliate':c}),'low')));if(s.cen)h.push(P('r','⛔ '+tp('r10StCen',{n:n(s.cen)}),'cen'));
 if(s.st==='ok')h.push(P('g',t('r10StOk'),'ok'));if(s.st==='over')h.push(P('o',tp('r10StOver',{n:n(s.over)}),'over'));
 if(s.ret)h.push(P('x',tp('r10StRet',{n:n(s.ret)}),'ret'));if(s.pull)h.push(P('x',tp('r10StPull',{n:n(s.pull)}),'pull'));return h.join('')}
/* every plan behaves the same (no ยอดเดิม / +ส่วนกลาง switch) */
{const B=q8Info;q8Info=function(b,s){const pl=b&&b.plan&&b.plan[s];if(pl&&pl.mode!=='same')pl.mode='same';return B.apply(this,arguments)}}
q8StChip=function(o){return r10Tags(o)};
{const B=q8RBF;q8RBF=function(f,o,b){if(['all','back','flag'].includes(f))return B.apply(this,arguments);const s=r10Stat(o).st;
  return f==='edit'?o.changed:f==='fix'?s==='fix':f==='over'?s==='over':f==='same'?s==='same':f==='ok'?s==='ok':f==='err'?s==='fix':false}}

/* ---------------------------------------------------------------- D4 · ticks · send the ticked SKUs that changed */
const r10On=(b,s)=>!!(b&&b.plan&&b.plan[s]&&b.plan[s].on);
function r10Pick(b,os){return os.filter(o=>r10On(b,o.s)&&o.changed)}
{const B=q8Add;q8Add=function(skus,o){const had=new Set(((q8Draft()||{}).ids)||[]),r=B.apply(this,arguments);if(r){const M=q8Model();skus.forEach(s=>{if(had.has(s)||!r.plan[s])return;const k=M&&M.by.get(s);
  r.plan[s].on=!!(k&&q8Cs(k).some(x=>(r.plan[s].v[x.ch]??x.q)!==x.q))});persist()}return r}}
{const B=q8Send;q8Send=function(id,why){const b=q8Get(id),M=q8Model();if(!b||!M||b.by!==cr7Uid()||!['draft','back'].includes(b.status)||!q8CanAlloc())return{ok:false,error:t('denied')};
  const os=b.ids.map(s=>q8Info(b,s,M)).filter(Boolean),pick=r10Pick(b,os);if(!pick.length)return{ok:false,error:t('r10NoPick')};
  const fix=pick.filter(o=>r10Stat(o).st==='fix'),over=pick.filter(o=>r10Stat(o).st==='over');if(fix.length)return{ok:false,error:tp('r10FixFirst',{n:n(fix.length)})};
  if(over.length&&!String(why||'').trim())return{ok:false,error:tp('r10NeedWhy',{n:n(over.length)})};
  const rest=os.filter(o=>!pick.includes(o)&&o.changed),keep={};rest.forEach(o=>{keep[o.s]=JSON.parse(JSON.stringify(b.plan[o.s]));keep[o.s].on=false});
  const ids0=b.ids.slice(),plan0=b.plan;b.ids=pick.map(o=>o.s);b.plan=Object.fromEntries(b.ids.map(s=>[s,plan0[s]]));
  const r=B.call(this,id,why);if(!r.ok){b.ids=ids0;b.plan=plan0;return r}
  if(rest.length){const nb=q8NewSet();rest.forEach(o=>{nb.ids.push(o.s);nb.plan[o.s]=keep[o.s]});persist();r.left=rest.length}return r}}
/* actions */
{const B=Q8A.rbReset;Q8A.rbReset=function(x){B.apply(this,arguments);const b=Q8.pg&&q8Get(Q8.pg.id);if(b&&b.plan[x]){b.plan[x].on=false;persist()}}}
Q8A.rbSug=function(x){const b=q8Get(Q8.pg.id),k=q8Model().by.get(x);if(!b||!k||!b.plan[x])return;b.plan[x].v=r10Prop(k);b.plan[x].on=q8Cs(k).some(c=>b.plan[x].v[c.ch]!==c.q);persist()};
Q8A.rbBulk=function(x){const b=q8Get(Q8.pg.id);if(!b)return;b.ids.filter(s=>r10On(b,s)).forEach(s=>{if(x==='sug')Q8A.rbSug(s);else if(x==='reset')Q8A.rbReset(s);else Q8A.rbDrop(s)})};
Q8A.rbAddShort=function(){const M=q8Model(),d=q8Draft(),ks=M.rows.filter(k=>q8Cs(k).length&&q8Base(k)>k.stk&&!(d&&d.ids.includes(k.sku)));if(!ks.length){toast(L('ไม่มี SKU ที่เกินสต็อกเพิ่ม','No more SKU above stock'));return'done'}
 const b=q8Add(ks.map(k=>k.sku),{pool:true,open:false,f:Q8.pg?Q8.pg.f:'all'});if(!b)return'done';ks.forEach(k=>{if(b.plan[k.sku]){b.plan[k.sku].v=r10Prop(k);b.plan[k.sku].on=true}});persist();
 if(!Q8.pg||Q8.pg.id!==b.id)q8Open(b,{f:'all'});toast(tp('r10Picked',{n:n(ks.length)})+' · '+L('เพิ่ม SKU ที่เกินสต็อกพร้อมข้อเสนอ ≤ ของแล้ว','added the SKUs above stock with a proposal ≤ stock'));render();return'done'};
Q8A.rbSend=function(){const b=q8Get(Q8.pg.id),why=(document.getElementById('q8Why')||{}).value||(b&&b.reason)||'';const r=q8Send(b&&b.id,why);if(!r.ok)return toast(r.error),'done';
 Q8.pg=null;Q8.tab='req';Q8.rf='other';toast(L('ส่ง ','Sent ')+r.id+L(' ขออนุมัติแล้ว · รอ Sales Director',' for approval · waiting for the Sales Director')+(r.left?' · '+tp('r10Left',{n:n(r.left)}):''))};
Q8A.rbFix=function(){if(Q8.pg)Q8.pg.f='fix'};
/* tick / untick (capture: before the old "pick" handler) · a typed number ticks its SKU · the set reason is kept while typing */
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('.q8 [data-q8="rbSel"],.q8 [data-q8="rbAll"]');if(!el||!Q8.pg)return;const b=q8Get(Q8.pg.id);if(!b)return;e.stopPropagation();
 if(el.dataset.q8==='rbSel'){if(b.plan[el.dataset.x])b.plan[el.dataset.x].on=el.checked}else b.ids.forEach(s=>{if(b.plan[s])b.plan[s].on=el.checked});persist();render()},true);
document.addEventListener('change',e=>{const el=e.target;if(!el.closest||!el.closest('.q8')||!Q8.pg)return;const b=q8Get(Q8.pg.id);if(!b)return;
 if(el.dataset.q8Nv!=null&&b.plan[el.dataset.q8Nv])b.plan[el.dataset.q8Nv].on=true;
 if(el.id==='q8Why'){b.reason=el.value;persist();render()}},true);

/* ---------------------------------------------------------------- D3 · the set page */
function r10SetPage(b,M){const G=Q8.pg,ro=G.mode!=='edit',rv=G.mode==='review',os=b.ids.map(s=>q8Info(b,s,M,ro)).filter(Boolean),cnt=f=>os.filter(o=>q8RBF(f,o,b)).length;
 if(!['all','edit','fix','over','same','ok','back','flag'].includes(G.f))G.f=G.f==='err'?'fix':'all';
 const rank=o=>({fix:0,over:1,ok:2,same:3})[r10Stat(o).st],q=(G.q||'').trim().toLowerCase();
 const rows=os.filter(o=>q8RBF(G.f,o,b)).sort((a,c)=>rank(a)-rank(c)).filter(o=>!q||(o.k.sku+' '+o.k.name+' '+o.k.series).toLowerCase().includes(q));
 const pick=ro?os.filter(o=>o.changed):r10Pick(b,os),sum=pick.reduce((a,o)=>{const s=r10Stat(o);a.x+=o.mv.reduce((c,m)=>c+m[2],0);a.y+=s.ret;a.z+=o.tot>o.base?o.tot-o.base:0;return a},{x:0,y:0,z:0});
 const net={};Q8_ED.forEach(c=>net[c]=pick.reduce((a,o)=>a+(o.k.c[c]?o.v[c]-o.k.c[c].q:0),0));const fromPool=pick.reduce((a,o)=>a+(o.tot-o.base),0);
 const fixN=pick.filter(o=>r10Stat(o).st==='fix').length,overN=pick.filter(o=>r10Stat(o).st==='over').length,why=b.reason||'',flags=rv?Object.keys(G.flag).length:0,cut=q8Cut(),back=b.back||{};
 const chips=[['all',t('r10F_all')],['edit',t('r10F_edit')],['fix',t('r10F_fix')],['over',t('r10F_over')],['same',t('r10F_same')]].concat(rv?[['flag',L('ไม่เห็นด้วย','Disagreed')]]:(Object.keys(back).length?[['back',L('ถูกส่งกลับ','Sent back')]]:[]));
 const title=rv?L('ตรวจชุดจัดสรร · ','Review allocation set · ')+b.id:ro?L('ชุดจัดสรร · ','Allocation set · ')+b.id:L('ชุดจัดสรร Quota','Quota allocation set')+(b.status==='back'?L(' · แก้ไข ',' · editing ')+b.id:L(' (ร่าง)',' (draft)'));
 const stx={draft:L('ร่าง','Draft'),approval:L('รออนุมัติ','Waiting for approval'),back:L('ส่งกลับแก้ไข','Sent back'),applied:L('อนุมัติแล้ว','Approved'),rejected:L('ปฏิเสธ','Rejected')}[b.status]||b.status;
 const chLbl=c=>c==='MARCOM/KOL'?'KOL & Affiliate':c,sg=v=>v>0?'+'+n(v):v<0?'−'+n(-v):'0';
 let h=`<p class="q8-back"><a href="#" data-q8="rbClose">← ${L('กลับหน้า Quota','Back to Quota')}</a></p>
 <div class="q8-sethead"><div><h2 data-q8-set="${b.id}">${title} <span class="q8-ch">${n(os.length)} SKU</span>${ro?' '+q8P(b.status==='applied'?'g':b.status==='rejected'?'x':b.status==='back'?'o':'y',stx):''}</h2>
  <p class="q8-ch">${rv?L('ดูสรุปด้านบนก่อน · ติ๊ก "ไม่เห็นด้วย" ที่ SKU ที่ต้องแก้ แล้วส่งกลับ · ถ้าเห็นด้วยทั้งหมดกดอนุมัติทั้งชุด','Read the summary first · flag "disagree" on the SKUs to fix and send back · if you agree with all, approve the whole set'):ro?L('อ่านอย่างเดียว · ก่อน / หลังรายช่องทาง','Read only · before / after per channel'):esc(t('r10Ph1Note'))}</p></div>
  <span class="pill q8-${cut.hot?'r':'y'} q8-cut">${cut.txt}</span></div>
 <div class="panel q8-sumc" data-r10-sumbox><div class="q8-sumh"><b>${L('สรุปทั้งชุด','Set summary')}</b><span>${n(pick.length)} / ${n(os.length)} SKU ${ro?L('มีการเปลี่ยน','changed'):L('ติ๊กและแก้แล้ว','ticked and edited')} · ${L('ย้ายรวม','moves')} <b data-q8-qty>${n(sum.x)}</b> ${L('ชิ้น','units')}</span></div>
  <div class="q8-nets" data-r10-nets>${Q8_ED.map(c=>`<div class="q8-net" data-r10-net="${c}">${q8P(Q8_CHC[c],c)}<b class="${net[c]>0?'q8-pos':net[c]<0?'q8-neg':'q8-dn'}">${sg(net[c])}</b></div>`).join('')}<div class="q8-net" data-r10-net="POOL">${q8P('x',L('ส่วนกลาง','Central'))}<b class="${fromPool>0?'q8-neg':fromPool<0?'q8-pos':'q8-dn'}">${sg(-fromPool)}</b></div></div>
  <div class="q8-chips r10-stats" data-r10-stats>${[['ok','r10S_ok','g'],['over','r10S_over','o'],['fix','r10S_fix','r'],['same','r10S_same','x']].map(x=>`<button type="button" class="q8-chip r10-stat${G.f===x[0]?' on':''}" data-q8="rbF" data-x="${x[0]}" data-r10-stat="${x[0]}"><span class="pill q8-${x[2]}">${esc(tp(x[1],{n:n(cnt(x[0]))}))}</span></button>`).join('')}${rv?`<span class="q8-chip">${q8P('o',n(flags))} ${L('ไม่เห็นด้วย','Disagreed')}</span>`:''}</div></div>
 <section class="panel"><div class="q8-bar"><div class="q8-chips" data-r10-chips>${chips.map(c=>`<button type="button" class="q8-chip${G.f===c[0]?' on':''}" data-q8="rbF" data-x="${c[0]}">${c[1]} <b>${n(cnt(c[0]))}</b></button>`).join('')}</div>
  <div class="q8-btns"><input type="search" data-q8c="rbq" placeholder="${L('ค้นหาในชุด','Search the set')}" value="${esc(G.q||'')}" aria-label="${L('ค้นหาในชุด','Search the set')}">${ro?'':`<input id="q8Add" list="q8SkuList" placeholder="${L('+ เพิ่ม SKU (พิมพ์รหัส / ชื่อ)','+ add SKU (code / name)')}" aria-label="${L('เพิ่ม SKU','Add SKU')}"><datalist id="q8SkuList">${M.rows.filter(k=>!b.ids.includes(k.sku)&&q8Cs(k).length).map(k=>`<option value="${esc(k.sku)} · ${esc(k.name)}">`).join('')}</datalist><button type="button" data-q8="rbAdd">${L('เพิ่ม','Add')}</button><button type="button" data-q8="rbAddShort" data-r10-addover>+ ${L('ทุก SKU ที่เกินสต็อก','every SKU above stock')} (${n(M.rows.filter(k=>q8Cs(k).length&&q8Base(k)>k.stk&&!b.ids.includes(k.sku)).length)})</button>`}</div></div>
  ${!ro&&pick.length?`<div class="q8-bulk">${esc(tp('r10Picked',{n:n(os.filter(o=>r10On(b,o.s)).length)}))} · <button type="button" data-q8="rbBulk" data-x="sug">${L('ใช้ข้อเสนอระบบ','Use the proposal')}</button><button type="button" data-q8="rbBulk" data-x="reset">${L('คืนยอดเดิม','Back to before')}</button><button type="button" data-q8="rbBulk" data-x="drop">${L('เอาออกจากชุด','Remove from the set')}</button></div>`:''}
  <div class="q8-scroll"><table class="q8-pv q8-rbt" data-q8-settable><thead><tr><th class="q8-ck">${rv?L('ไม่เห็น<br>ด้วย','Dis-<br>agree'):ro?'':`<label title="${esc(t('r10Tick'))}"><input type="checkbox" data-q8="rbAll" ${os.length&&os.every(o=>r10On(b,o.s))?'checked':''} aria-label="${L('ติ๊กทั้งหมด','Tick all')}"></label>`}</th><th>${L('สินค้า','Product')}</th><th class="num" data-r10-avail>${t('r10Avail')}</th>${Q8_ED.map(c=>`<th class="num">${chLbl(c)}<div class="q8-ch">${L('เดิม → ใหม่','before → new')}</div></th>`).join('')}<th class="num">${L('รวม','Total')}</th><th>${L('สถานะ','Status')}</th></tr></thead><tbody>`+
  (rows.length?rows.map(o=>{const k=o.k,cm=back[k.sku],s=r10Stat(o),sp=r10Sup(k),on=r10On(b,k.sku);return`<tr class="q8-r${G.exp===k.sku?' open':''}${s.st==='fix'?' q8-erow':''}${on?' r10-on':''}" data-q8-sku="${esc(k.sku)}" data-r10-st="${s.st}" data-r10-on="${on?1:0}" data-q8="rbExp" data-x="${esc(k.sku)}"><td class="q8-ck" data-l="${rv?L('ไม่เห็นด้วย','Disagree'):L('ติ๊ก','Tick')}">${rv?`<label><input type="checkbox" data-q8="rbFlag" data-x="${esc(k.sku)}" ${G.flag[k.sku]!=null?'checked':''} aria-label="${L('ไม่เห็นด้วย','Disagree')} ${esc(k.sku)}"></label>`:ro?'':`<label title="${esc(t('r10Tick'))}"><input type="checkbox" data-q8="rbSel" data-x="${esc(k.sku)}" ${on?'checked':''} aria-label="${L('ติ๊ก','Tick')} ${esc(k.sku)}"></label>`}</td>
   <td class="q8-w" data-l="${L('สินค้า','Product')}"><span class="q8-car">${G.exp===k.sku?'▾':'▸'}</span><b>${esc(k.name)}</b>${!ro&&o.changed&&on?` <span class="pill q8-b r10-ed" data-r10-ed>${esc(t('r10Edited'))}</span>`:''}<div class="q8-ch">${esc(k.sku)} · ${esc(k.series)}</div>${cm!=null&&!rv?`<div class="q8-bcm">${L('ผู้อนุมัติ: ','Approver: ')}${esc(cm)||L('ไม่เห็นด้วย','disagrees')}</div>`:''}</td>
   <td class="num" data-l="${t('r10Avail')}" data-r10-stk="${k.stk}">${n(k.stk)}${sp?`<div class="sm q8-dn" title="${esc(tp('r10SupTip',{a:n(k.stk),p:n(sp.p)}))}" data-r10-sup>${esc(tp('r10Sup',{n:n(sp.n)}))}</div>`:''}</td>${Q8_ED.map(c=>`<td class="num" data-l="${chLbl(c)}" data-q8-c="${c}">${q8ChEdit(o,k.c[c])}</td>`).join('')}
   <td class="num" data-l="${L('รวม','Total')}" data-q8-c="tot">${o.tot!==o.base?`<span class="q8-dn">${n(o.base)} →</span> <b>${n(o.tot)}</b>`:`<b>${n(o.tot)}</b><div class="sm q8-dn">${L('เท่าเดิม','same')}</div>`}</td>
   <td data-l="${L('สถานะ','Status')}" data-r10-tags>${r10Tags(o)}</td></tr>`+(G.exp===k.sku?r10Editor(o,ro):'')}).join(''):`<tr><td colspan="9" class="empty">${L('ไม่มี SKU ตามตัวกรองนี้','No SKU matches this filter')}</td></tr>`)+`</tbody></table></div></section>`;
 const block=fixN?`<span class="q8-errt" data-r10-block>${esc(tp('r10FixFirst',{n:n(fixN)}))} · <a href="#" data-q8="rbFix">${esc(t('r10SeeList'))}</a></span>`:overN&&!why?`<span class="q8-errt" data-r10-block>${esc(tp('r10NeedWhy',{n:n(overN)}))}</span>`:!pick.length?`<span class="q8-ch" data-r10-block>${esc(t('r10NoPick'))}</span>`:'';
 h+=`<div class="q8-rbfoot" data-r10-foot><div><b data-r10-footsum>${ro?`${n(os.length)} SKU · ${L('ย้ายรวม','moves')} ${n(sum.x)} ${L('ชิ้น','units')}`:esc(tp('r10Foot',{n:n(pick.length),x:n(sum.x),y:n(sum.y),z:n(sum.z)}))}</b><div class="q8-ch">${L('ผู้อนุมัติ: Sales Director · ','Approver: Sales Director · ')}${cut.txt}${!ro&&block?' · '+block:''}</div></div>
  ${ro?`<div class="q8-btns"><button type="button" data-q8="rbClose">${L('ปิด','Close')}</button>${rv&&q8CanReview(b)?`<button type="button" data-q8="setNo" data-x="${b.id}">${L('ปฏิเสธทั้งชุด','Reject the set')}</button><button type="button" data-q8="rbBack" ${flags?'':'disabled'}>${L('ส่งกลับแก้ไข','Send back')} (${n(flags)} SKU)</button><button type="button" class="primary" data-q8="setOk" data-x="${b.id}" ${flags?`disabled title="${L('มี SKU ที่ไม่เห็นด้วย — ส่งกลับแก้ไขแทน','Some SKUs are flagged — send back instead')}"`:''}>${L('อนุมัติทั้งชุด','Approve the set')}</button>`:''}</div>`
  :`<div class="q8-btns"><select id="q8Why" aria-label="${esc(t('r10WhyOpt'))}" title="${esc(t('r10WhyOpt'))}">${['',L('ยอดขายจริงต่างจากแผน','Actual sales differ from plan'),L('โปรโมชัน / แคมเปญของช่องทาง','Channel promotion / campaign'),L('ปรับตาม Forecast ใหม่','New forecast'),L('ตามคำขอ Quota เพิ่มของ Sales','Sales asked for more quota'),L('อื่น ๆ','Other')].map((x,i)=>`<option value="${i?esc(x):''}" ${why===x&&x?'selected':''}>${i?esc(x):L('— เหตุผลของชุด —','— reason for the set —')}</option>`).join('')}</select><button type="button" data-q8="rbClose">← ${L('เลือก SKU เพิ่มจากตาราง','Pick more SKUs from the table')}</button><button type="button" data-q8="drDiscard">${b.status==='back'?L('ยกเลิกชุด','Cancel the set'):L('ทิ้งชุด','Discard')}</button><button type="button" class="primary" data-q8="rbSend" data-r10-send="${pick.length}" ${block?`disabled title="${esc(block.replace(/<[^>]+>/g,''))}"`:''}>${esc(tp('r10Send',{n:n(pick.length)}))}</button></div>`}</div>`;
 return h}
function r10Editor(o,ro){const s=r10Stat(o),k=o.k;let h=q8Editor(o,ro).replace(/colspan="1[01]"/,'colspan="9"');
 const line=`<div class="r10-sum" data-r10-sum>${esc(tp('r10Sum',{a:n(o.base),b:n(o.tot)}))}${s.ret?' · '+esc(tp('r10StRet',{n:n(s.ret)})):''}${s.pull?' · '+esc(tp('r10StPull',{n:n(s.pull)})):''} · ${esc(tp('r10SumAvail',{n:n(k.stk)}))}<b>${s.st==='same'?esc(t('r10StSame')):s.st==='fix'?esc(L('ต้องแก้','to fix')):s.st==='ok'?esc(t('r10StOk')):esc(tp('r10StOver',{n:n(s.over)}))}</b></div>`;
 return h.replace('<div class="q8-rbm">','<div class="q8-rbm">'+line).replace(/<div class="q8-warn">[\s\S]*?<\/a><\/div>/,'')}
q8SetPage=r10SetPage;

/* ---------------------------------------------------------------- words on the page: "Actual" → "ของพร้อมขาย" */
function r10Words(root){if(!root)return;const to=t('r10Avail'),W=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let x;const hits=[];while((x=W.nextNode()))if(/Actual/.test(x.nodeValue))hits.push(x);
 hits.forEach(tn=>{tn.nodeValue=tn.nodeValue.replace(/Actual Balance/g,to).replace(/\bActual\b(?! sales)/g,to)});
 root.querySelectorAll('[title*="Actual"]').forEach(e=>{e.title=e.title.replace(/Actual Balance/g,to).replace(/\bActual\b/g,to)})}
{const B=render;render=function(){const r=B.apply(this,arguments);try{if(typeof view!=='undefined'&&view==='allocation')r10Words(document.querySelector('#page .q8'))}catch(e){}return r}}
