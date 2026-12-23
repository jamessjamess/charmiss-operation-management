/* ops-r20.js — v1.11.20 + v1.11.21 · CR "แก้เฉพาะหน้า การจัดการ Quota: คอลัมน์ใหม่ + Export / Import Excel" + CR "เว้นว่าง = ใช้ Quota เดิม"
   (Concept Flow R5 หน้า 5). Only the Quota page and the allocation set (also opened from the approval queue) change.
   A · overview: SKU | ชื่อสินค้า | Balance Stock รวม | Quota คงเหลือ MT TT ECOM KOL & Affiliate | รวมทุก Channel | เทียบ Balance · other columns behind "คอลัมน์ ▾"
   B · allocation set: คงเหลือ (ยกยอดมา) + ใหม่ per channel · ใหม่รวมทุก Channel · ตรวจ — ONE check (r20Chk) for the screen, the Excel formula and Import
       ค่าที่ใช้ = (ช่อง ใหม่ ว่าง) ? Quota คงเหลือ : ค่าที่กรอก (r20Use) · never blank → 0 · saved: อนุมัติหลังแก้ = ล็อก + ใช้แล้ว + ใหม่ (once, at edit / import)
   C · Export Template (quota-v3, 13 columns, built-in xlsx writer: fills, locked cells, data validation, formulas + cached values)
   D · Import Quota → full-screen review → draft set · E · Planner / Sales Director every channel · Sales Manager own channel only
   The approve step (q8Apply), lock / used / return, orders, Shipping, PO Ticket, Stock and the approval steps are the ones already there.
   Loaded after ops-r18.js. */
const R20_CH=['MT','TT','ECOM','MARCOM/KOL'],R20_TV='quota-v3';
const r20ChN=c=>c==='MARCOM/KOL'?'KOL & Affiliate':c,r20ChX=c=>c==='MARCOM/KOL'?'KOL & Aff':c;
const R20_WHY=[['promo','โปรโมชัน','Promotion'],['inbound','ของเข้าในรอบ','Stock arriving this cycle'],['preorder','ลูกค้าสั่งล่วงหน้า','Customer pre-order'],['other','อื่น ๆ','Other']];
const r20WhyTx=k=>{const w=R20_WHY.find(x=>x[0]===k);return w?L(w[1],w[2]):''};
const R20_MON=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'],R20_MON_EN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function r20Mon(m,th){const p=String(m||'').split('-');if(p.length<2)return String(m||'');return(th?R20_MON[+p[1]-1]:L(R20_MON[+p[1]-1],R20_MON_EN[+p[1]-1]))+' '+p[0]}
const R20={cols:new Set(),qp:new Map(),imp:null,last:null,dirty:0};
try{JSON.parse(localStorage.getItem('ops.r20cols')||'[]').forEach(c=>R20.cols.add(c))}catch(e){}
Object.assign(dict.th,{r10Avail:'Balance Stock รวม'});Object.assign(dict.en,{r10Avail:'Balance Stock'});

/* ---------------------------------------------------------------- the one rule (v1.11.21): blank = keep the Quota left · 0 only when typed */
function r20Blank(v){return v==null||String(v).trim()===''}
function r20Num(v){if(typeof v==='number')return v;const s=String(v==null?'':v).trim().replace(/,/g,'');return/^-?\d+(\.\d+)?$/.test(s)?Number(s):NaN}
function r20Use(v,left){return r20Blank(v)?left:r20Num(v)}
/** one pool of a SKU: approved · locked + used · left (the model cell when the role sees it, else the pool itself) */
function r20Qp(ch,sku){const key=ch+'|'+sku;if(!R20.qp.has(key)){let s=null;try{s=qpState(ch,sku)}catch(e){}R20.qp.set(key,s)}return R20.qp.get(key)}
function r20X(k,ch){const x=k&&k.c&&k.c[ch];if(x)return{q:x.q,lu:q8Min(x),free:x.free,has:true};const s=k?r20Qp(ch,k.sku):null;return s?{q:s.approved,lu:s.reserved+s.locked+s.used,free:s.free,has:false}:{q:0,lu:0,free:0,has:false}}
const r20Rem=(k,ch)=>r20X(k,ch).free,r20Tot=k=>R20_CH.reduce((a,c)=>a+r20Rem(k,c),0),r20D=k=>k.stk-r20Tot(k);
/** B2 · the check, in this order: ❌ not a whole number / negative (blocked) → — ไม่เปลี่ยน → ⚠ เกิน n (needs a reason) → ✓ ไม่เกิน (+ เหลือส่วนกลาง n) · + "{Ch} เป็น 0" */
function r20Chk(k,nw,rem,bal){nw=nw||{};rem=rem||(c=>r20Rem(k,c));const bad=[],zero=[],use={},ed=[];let tot=0;
 R20_CH.forEach(c=>{const r=rem(c),v=nw[c];if(r20Blank(v)){use[c]=r;tot+=r;return}const x=r20Num(v);
  if(!Number.isFinite(x)||!Number.isInteger(x))bad.push({c,why:'nan'});else if(x<0)bad.push({c,why:'neg'});
  use[c]=Number.isFinite(x)?x:r;tot+=use[c];if(x!==r)ed.push(c);if(x===0&&r>0)zero.push(c)});
 bal=bal!=null?bal:k?k.stk:0;const st=bad.length?'bad':!ed.length?'same':tot>bal?'over':'ok';
 return{st,bad,zero,use,tot,bal,over:Math.max(0,tot-bal),left:Math.max(0,bal-tot),ed}}
/** the same words as the Excel column M */
function r20Txt(c){const z=c.zero.map(x=>' · '+r20ChX(x)+' เป็น 0').join('');
 if(c.st==='bad')return c.bad.map(b=>'❌ '+r20ChX(b.c)+(b.why==='neg'?' ติดลบ':' ไม่ใช่ตัวเลข')).join(' ')+z;
 return(c.st==='same'?'— ไม่เปลี่ยน':c.st==='over'?'⚠ เกิน '+c.over.toLocaleString('en-US'):'✓ ไม่เกิน')+z}
function r20Tags(c){const P=(cl,x,a,tt)=>`<span class="pill q8-${cl} r10-st" data-r10-st="${a}"${tt?` title="${esc(tt)}"`:''}>${esc(x)}</span>`,h=[];
 if(c.st==='bad')c.bad.forEach(b=>h.push(P('r','❌ '+r20ChN(b.c)+(b.why==='neg'?L(' ติดลบ',' negative'):L(' ไม่ใช่ตัวเลข',' not a number')),'fix')));
 else if(c.st==='same')h.push(P('x','— '+L('ไม่เปลี่ยน','No change'),'same'));
 else if(c.st==='over')h.push(P('o','⚠ '+L('เกิน ','Over by ')+n(c.over),'over'));
 else h.push(P('g','✓ '+L('ไม่เกิน','Within'),'ok'));
 c.zero.forEach(z=>h.push(P('o',r20ChN(z)+L(' เป็น 0',' set to 0'),'zero',L('Channel นี้จะ Submit ออเดอร์ไม่ได้','This channel cannot submit orders'))));
 return`<span class="r20-tags">${h.join('')}</span>`+(c.st==='ok'?`<div class="sm q8-dn" data-r20-left>${L('เหลือส่วนกลาง ','Central left ')}${n(c.left)}</div>`:'')}

/* ---------------------------------------------------------------- E · who edits which channel */
function r20Mgr(){try{return!!session&&session.role==='manager'&&R20_CH.includes(r4Grp())}catch(e){return false}}
let r20Force=0;
{const B=q8CanAlloc;q8CanAlloc=function(){return(r20Force>0&&r20Mgr())||B.apply(this,arguments)}}
function r20Ed(){return q8CanAlloc()||r20Mgr()}
function r20MyEd(){return q8CanAlloc()?R20_CH.slice():r20Mgr()?[r4Grp()]:[]}
function r20Who(){try{const p=(typeof fuProfiles!=='undefined'?fuProfiles:[]).find(x=>x.id===session.userId);return(session&&(session.name||session.displayName))||(p&&p.name)||cr7Uid()}catch(e){return'—'}}

/* ---------------------------------------------------------------- B · the plan of one SKU: nw = what was typed (blank = absent) · v = approved after the edit (typed channels only) */
function r20Mig(b,s,k){const pl=b.plan[s];if(!pl||pl.q20)return pl;pl.nw=pl.nw||{};const v=pl.v||(pl.v={});
 Object.keys(v).forEach(ch=>{const x=k&&k.c[ch],ref=pl.before&&pl.before[ch]!=null?pl.before[ch]:x?x.q:null;if(!x||ref==null||v[ch]===ref){delete v[ch];return}pl.nw[ch]=v[ch]-q8Min(x)});   // a value = คงเหลือ shows blank · a different one stays
 pl.mode='same';pl.q20=1;return pl}
function r20SetNw(pl,k,ch,raw){pl.nw=pl.nw||{};pl.v=pl.v||{};const x=k.c[ch];
 if(r20Blank(raw)){delete pl.nw[ch];delete pl.v[ch]}
 else{const nv=r20Num(raw);pl.nw[ch]=Number.isFinite(nv)?nv:String(raw).trim().slice(0,20);
  if(x&&Number.isInteger(nv)&&nv>=0&&nv!==x.free)pl.v[ch]=q8Min(x)+nv;else delete pl.v[ch]}   // อนุมัติหลังแก้ = ล็อก + ใช้แล้ว + ใหม่, computed once here
 const c=r20Chk(k,pl.nw);pl.on=c.st!=='same';pl.q20=1;pl.mode='same';return c}
/** system proposal: total ≤ Balance keeping the ratio of the channels with something left · only the channels that differ are filled (v1.11.21 A3) */
function r20Prop(k){const T=Math.max(0,k.stk),R={};R20_CH.forEach(c=>R[c]=r20Rem(k,c));const P=R20_CH.filter(c=>R[c]>0),S=P.reduce((a,c)=>a+R[c],0),O=R20_CH.filter(c=>!P.includes(c)).reduce((a,c)=>a+R[c],0),B=Math.max(0,T-O);
 if(S<=B)return{};const o={};let s=0;P.forEach(c=>{o[c]=Math.floor(R[c]*B/S);s+=o[c]});let d=B-s;P.slice().sort((a,c)=>R[c]-R[a]).forEach(c=>{if(d>0&&o[c]<R[c]){o[c]++;d--}});
 const out={};P.forEach(c=>{if(o[c]!==R[c])out[c]=o[c]});return out}
function r20ApplyProp(pl,k){pl.nw={};pl.v={};const p=r20Prop(k);Object.entries(p).forEach(([c,v])=>{if(k.c[c])r20SetNw(pl,k,c,v)});pl.on=Object.keys(pl.nw).length>0;pl.q20=1;pl.mode='same'}
q8Suggest=function(){return{}};   // a SKU joins the set with every ใหม่ blank
q8Info=function(b,s,M,review){const k=M&&M.by.get(s),pl=b&&b.plan&&b.plan[s];if(!k||!pl)return null;r20Mig(b,s,k);const cs=q8Cs(k),v={};cs.forEach(x=>v[x.ch]=pl.v[x.ch]??x.q);
 const base=q8Base(k),tot=cs.reduce((a,x)=>a+v[x.ch],0),c=r20Chk(k,pl.nw);
 return{s,k,v,pool:false,cs,tot,base,er:review?[]:c.bad.map(x=>r20ChN(x.c)+(x.why==='neg'?L(' ติดลบ',' negative'):L(' ไม่ใช่ตัวเลข',' not a number'))),left:k.d-(tot-base),after:cs.map(x=>({ch:x.ch,st:'ok',gap:0})),unb:[],changed:c.st!=='same',mv:q8Moves(k,v),c,pl}};
/* the approve-time guard: whole numbers ≥ 0 · not below locked + used (ต่ำกว่าที่ใช้ไป) — "ส่วนกลางไม่พอ" is now ⚠ เกิน and allowed with a reason */
q8Check=function(k,v){const e=[];q8Cs(k).forEach(x=>{const nv=v[x.ch]??x.q;if(!Number.isSafeInteger(nv)||nv<0)e.push(r20ChN(x.ch)+L(' ต้องเป็นจำนวนเต็ม ≥ 0',' must be a whole number ≥ 0'));
  else if(nv<x.q&&nv<q8Min(x))e.push(tp('r10LowErr',{c:r20ChN(x.ch),n:n(q8Min(x))}))});return e};
r10Stat=function(o){const c=o.c||r20Chk(o.k,(o.pl||{}).nw),dr=o.tot-o.base;return{st:{bad:'fix',same:'same',over:'over',ok:'ok'}[c.st],low:c.bad.map(x=>x.c),cen:0,ret:dr<0?-dr:0,pull:dr>0?dr:0,over:c.over}};
r10Tags=function(o){return r20Tags(o.c||r20Chk(o.k,(o.pl||{}).nw))};
{const B=q8Add;q8Add=function(skus,o){const d=q8Draft(),keep={};if(d)(skus||[]).forEach(s=>{if(d.plan[s]){keep[s]=d.plan[s].mode;d.plan[s].mode='pool'}});   // never reset a SKU already in the set
  r20Force++;let r;try{r=B.apply(this,arguments)}finally{r20Force--}
  const b=r||d;if(b)(skus||[]).forEach(s=>{const pl=b.plan[s];if(!pl)return;if(keep[s]!=null)pl.mode='same';else if(!pl.q20){pl.v={};pl.nw={};pl.on=false;pl.q20=1;pl.mode='same'}});if(b)persist();return r}}
{const B=q8Send;q8Send=function(id,why){const b=q8Get(id),M=q8Model();if(!b||!M)return{ok:false,error:t('denied')};
  const os=b.ids.map(s=>q8Info(b,s,M)).filter(Boolean),pick=os.filter(o=>r10On(b,o.s)&&o.changed),bad=pick.filter(o=>o.c.st==='bad'),nowhy=pick.filter(o=>o.c.st==='over'&&!o.pl.why);
  if(bad.length)return{ok:false,error:tp('r10FixFirst',{n:n(bad.length)})};
  if(nowhy.length)return{ok:false,error:L(`⚠ เกิน ${nowhy.length} SKU ยังไม่เลือกเหตุผล`,`${nowhy.length} SKU over Balance have no reason yet`)};
  const ws=[...new Set(pick.filter(o=>o.c.st==='over').map(o=>r20WhyTx(o.pl.why)))].join(' · ');
  r20Force++;try{return B.call(this,id,ws||why||'')}finally{r20Force--}}}
Q8A.rbReset=function(x){const b=q8Get(Q8.pg.id);if(!b||!b.plan[x])return;Object.assign(b.plan[x],{nw:{},v:{},on:false,q20:1,mode:'same'});persist()};
Q8A.rbSug=function(x){const b=q8Get(Q8.pg.id),k=q8Model().by.get(x);if(!b||!k||!b.plan[x])return;r20ApplyProp(b.plan[x],k);persist()};
Q8A.rbAddShort=function(){const M=q8Model(),d=q8Draft(),ks=M.rows.filter(k=>q8Cs(k).length&&r20D(k)<0&&!(d&&d.ids.includes(k.sku)));if(!ks.length){toast(L('ไม่มี SKU ที่เกิน Balance เพิ่ม','No more SKU above Balance'));return'done'}
 const b=q8Add(ks.map(k=>k.sku),{open:false,f:Q8.pg?Q8.pg.f:'all'});if(!b)return'done';ks.forEach(k=>{if(b.plan[k.sku])r20ApplyProp(b.plan[k.sku],k)});persist();
 if(!Q8.pg||Q8.pg.id!==b.id)q8Open(b,{f:'all'});toast(tp('r10Picked',{n:n(ks.length)})+' · '+L('เพิ่ม SKU ที่เกิน Balance พร้อมข้อเสนอ ≤ Balance แล้ว','added the SKUs above Balance with a proposal ≤ Balance'));render();return'done'};
Q8A.r20New=function(){if(!r20Ed())return toast(t('denied')),'done';r20Force++;try{const b=q8Draft()||q8NewSet();Q8.cur=b.id;q8Open(b,{f:'all'})}finally{r20Force--}try{scrollTo(0,0)}catch(e){}};

/* ---------------------------------------------------------------- A · overview */
function r20Po(sku){const P=db.poPlan,m=cr7CurMonth();if(!P)return'';return Object.values(P.edits||{}).concat(P.added||[]).filter(e=>e&&e.sku===sku&&String(e.eta||e.etaDate||'').slice(0,7)===m&&e.status!=='Received'&&e.status!=='Cancelled')
 .map(e=>{const d=String(e.eta||e.etaDate||'');return L('PO เข้า ','PO in ')+n(+e.qty||0)+' · '+(+d.slice(8,10))+' '+r20Mon(d.slice(0,7)).split(' ')[0]}).join(' · ')}
function r20Match(k,f){return f==='over'?r20D(k)<0:f==='okb'?r20D(k)>=0:f==='noq'?q8Match(k,'noq'):true}
const R20_OC=[['q',()=>L('อนุมัติ','Approved'),k=>n(R20_CH.reduce((a,c)=>a+r20X(k,c).q,0)),1],['used',()=>L('ใช้ไป','Used')+`<div class="q8-ch">${L('ล็อก + ใช้แล้ว','locked + used')}</div>`,k=>n(R20_CH.reduce((a,c)=>a+r20X(k,c).lu,0)),1],
 ['fc',()=>L('คาดใช้ถึงสิ้นรอบ','Expected to cycle end'),k=>k.fc?n(k.fc):'<span class="q8-dn">—</span>',1],['series',()=>'Series',k=>esc(k.series||'—'),0],['ps',()=>L('สถานะสินค้า','Product status'),k=>esc(k.ps||'—'),0]];
function r20OC(){return R20_OC.filter(c=>R20.cols.has(c[0]))}
function r20VsH(d){return d<0?`<span class="pill q8-o" data-r20-vs="over">⚠ ${L('เกิน ','over ')}${n(-d)}</span>`:`<span class="pill q8-g" data-r20-vs="ok">✓ ${L('เหลือ ','left ')}${n(d)}</span>`}
function r20ORow(k,A,OC,nc){const ex=Q8.exp.has(k.sku),dr=q8Draft(),tot=r20Tot(k),d=k.stk-tot,po=r20Po(k.sku),hl=c=>Q8.ch===c?' q8-hl':'';
 return`<tr class="q8-r r20-orow${Q8.sel.has(k.sku)?' sel':''}" data-q8-sku="${esc(k.sku)}" data-q8="exp" data-x="${esc(k.sku)}" data-r20-d="${d}">${A?`<td class="q8-ck" data-l="${L('เลือก','Pick')}"><label><input type="checkbox" data-q8="sel" data-x="${esc(k.sku)}" ${Q8.sel.has(k.sku)?'checked':''} aria-label="${L('เลือก','Pick')} ${esc(k.sku)}"></label></td>`:''}
 <td class="r20-sku" data-l="SKU"><span class="q8-car">${ex?'▾':'▸'}</span>${esc(k.sku)}</td><td class="r20-nm" data-l="${L('ชื่อสินค้า','Product')}">${esc(k.name)}${dr&&dr.ids.includes(k.sku)?' '+q8P('b',L('ในชุดจัดสรร','in the set')):''}</td>
 <td class="num" data-l="Balance Stock" data-r20-bal="${k.stk}"${po?` title="${esc(po)}"`:''}>${n(k.stk)}${po?' <span class="r20-po" aria-hidden="true">ⓘ</span>':''}</td>
 ${R20_CH.map(c=>{const X=r20X(k,c);return`<td class="num${hl(c)}${X.free<0?' q8-up':''}" data-l="${r20ChN(c)}" data-q8-c="${c}">${!X.q&&!X.lu&&!X.free?'<span class="q8-dn">—</span>':n(X.free)}</td>`}).join('')}
 <td class="num" data-l="${L('รวมทุก Channel','All channels')}" data-r20-tot="${tot}"><b>${n(tot)}</b></td><td data-l="${L('เทียบ Balance','vs Balance')}">${r20VsH(d)}</td>${OC.map(c=>`<td class="${c[3]?'num':''}" data-r20-oc="${c[0]}">${c[2](k)}</td>`).join('')}</tr>`+
 (ex?q8Detail(k).replace(/colspan="\d+"/,`colspan="${nc}"`).replace(/>ตั้งต้น</g,'>อนุมัติ<').replace(/>Start</g,'>Approved<'):'')}
function r20OGrp(key,ks,A,OC,nc){const col=Q8.gc.has(key),ek=encodeURIComponent(key),stk=ks.reduce((a,k)=>a+k.stk,0),tot=ks.reduce((a,k)=>a+r20Tot(k),0);
 return`<tr class="q8-gh" data-q8="gexp" data-x="${ek}" data-q8-grp="${esc(key)}">${A?`<td class="q8-ck"><label><input type="checkbox" data-q8="gsel" data-x="${ek}" ${ks.every(k=>Q8.sel.has(k.sku))?'checked':''} aria-label="${L('เลือกทั้ง','Pick all of')} ${esc(key)}"></label></td>`:''}<td class="r20-sku"><span class="q8-car">${col?'▸':'▾'}</span></td><td class="r20-nm"><b>${esc(key)}</b> <span class="q8-ch">${ks.length} SKU</span></td>
 <td class="num"><b>${n(stk)}</b></td>${R20_CH.map(c=>`<td class="num">${n(ks.reduce((a,k)=>a+r20Rem(k,c),0))}</td>`).join('')}<td class="num"><b>${n(tot)}</b></td><td>${(()=>{const o=ks.filter(k=>r20D(k)<0).length;return o?q8P('o','⚠ '+L('เกิน ','over ')+o+' SKU'):q8P('g','✓')})()}</td>${OC.map(()=>'<td></td>').join('')}</tr>`+(col?'':ks.map(k=>r20ORow(k,A,OC,nc)).join(''))}
function r20Def(M){const D={all:['b',L('อ่านจากซ้ายไปขวา','Read left to right'),L('<b>Balance Stock รวม</b> (ของขายได้ทุกคลัง − ล็อกให้ออเดอร์ − ออกเอกสารแล้วยังไม่ส่ง · ไม่รวมฝากขายและ PO ขาเข้า) → <b>Quota คงเหลือ</b> ของแต่ละ Channel → <b>รวมทุก Channel</b> → <b>เทียบ Balance</b> · กดที่แถวเพื่อดู อนุมัติ · ล็อก · ใช้แล้ว · คงเหลือ','<b>Balance Stock</b> (sellable in every warehouse − locked for orders − documented but not shipped · no consignment, no inbound PO) → <b>quota left</b> per channel → <b>all channels</b> → <b>vs Balance</b> · click a row for approved · locked · used · left')],
 over:['o',L('Quota เกิน Balance','Quota above Balance'),L('SKU ที่ <b>Quota คงเหลือรวมทุก Channel มากกว่า Balance Stock รวม</b> · ควรทำ: ลด Quota ในชุดจัดสรร (ปุ่ม + ทุก SKU ที่เกิน Balance เสนอยอดให้)','SKUs whose <b>quota left in every channel is above the Balance Stock</b> · to do: cut quota in an allocation set (+ every SKU above Balance proposes the numbers)')],
 okb:['g',L('ไม่เกิน','Within'),L('Quota คงเหลือรวม<b>ไม่เกิน Balance Stock รวม</b> · ไม่ต้องทำอะไร','Quota left is <b>within the Balance Stock</b> · nothing to do')],
 noq:['b',L('ยังไม่มี Quota','No quota yet'),L('SKU ที่<b>มีสต็อกพร้อมจัดสรร</b> แต่ยังไม่มี Quota ใน Channel ไหนเลย · ควรทำ: ตั้ง Quota ด้วยชุดจัดสรร','SKUs with <b>stock ready</b> but no quota in any channel · to do: set quota in an allocation set')]}[Q8.f]||[];
 return D.length?`<div class="q8-defn q8-d${D[0]}" data-q8-def="${Q8.f}"><b>${D[1]}${Q8.f!=='all'?` · ${M.rows.filter(k=>r20Match(k,Q8.f)).length} SKU`:''}</b><span>${D[2]}</span></div>`:''}
q8Overview=function(M){R20.qp.clear();const A=q8CanAlloc(),q=Q8.q.trim().toLowerCase();if(!['all','over','okb','noq'].includes(Q8.f))Q8.f=Q8.f==='ok'?'okb':'all';
 if(Q8.se!=='all'&&!M.rows.some(k=>k.series===Q8.se))Q8.se='all';if(Q8.ps!=='all'&&!M.rows.some(k=>k.ps===Q8.ps))Q8.ps='all';
 const scope=k=>(Q8.se==='all'||k.series===Q8.se)&&(Q8.ps==='all'||k.ps===Q8.ps),SE=[...new Set(M.rows.map(k=>k.series))].sort((a,b)=>String(a).localeCompare(String(b))),PS=(typeof CR7_SKU_ST!=='undefined'?CR7_SKU_ST:['NPD','Active','Clearance','Discontinued']).filter(s=>M.rows.some(k=>k.ps===s));
 const rows=M.rows.filter(k=>scope(k)&&r20Match(k,Q8.f)&&(!q||(k.sku+' '+k.name+' '+k.series+' '+k.brand).toLowerCase().includes(q))),OC=r20OC(),nc=(A?1:0)+9+OC.length;
 const chips=[['all',L('ทั้งหมด','All')],['over',L('Quota เกิน Balance','Quota above Balance')],['okb',L('ไม่เกิน','Within')]].concat(Q8.f==='noq'?[['noq',L('ยังไม่มี Quota','No quota yet')]]:[]);
 const T={q:0,lu:0,f:0};M.rows.forEach(k=>R20_CH.forEach(c=>{const X=r20X(k,c);T.q+=X.q;T.lu+=X.lu;T.f+=Math.max(0,X.free)}));const w=v=>(v/Math.max(1,T.lu+T.f)*100).toFixed(2);
 let body='';if(Q8.gb==='none'||!Q8.gb)body=rows.map(k=>r20ORow(k,A,OC,nc)).join('');else{const m=new Map();rows.forEach(k=>{const key=(Q8.gb==='series'?k.series:k.brand)||'—';if(!m.has(key))m.set(key,[]);m.get(key).push(k)});body=[...m.entries()].sort((a,b)=>b[1].length-a[1].length||String(a[0]).localeCompare(String(b[0]))).map(([key,ks])=>r20OGrp(key,ks,A,OC,nc)).join('')}
 const sum=f=>rows.reduce((a,k)=>a+f(k),0),sd=sum(k=>k.stk)-sum(r20Tot);
 return`<section class="panel q8-ov r20-ovp"><div class="q8-qs"><b>${L('Quota ทุก Channel: อนุมัติ ','Quota of every channel: approved ')+n(T.q)+L(' = ใช้ไป ',' = used ')+n(T.lu)+L(' + คงเหลือ ',' + left ')+n(T.f)}</b><div class="q8-legend"><span><i class="q8-cl"></i>${L('ล็อก + ใช้แล้ว','Locked + used')} ${n(T.lu)}</span><span><i class="q8-cf"></i>${L('คงเหลือ','Left')} ${n(T.f)}</span></div>
  <div class="q8-stack" aria-hidden="true"><span class="q8-cl" style="width:${w(T.lu)}%"></span></div></div>
 <div class="q8-bar"><div class="q8-chips" data-r20-chips>${chips.map(c=>`<button type="button" class="q8-chip${Q8.f===c[0]?' on':''}" data-q8="f" data-x="${c[0]}" data-r20-f="${c[0]}">${c[1]} <b>${M.rows.filter(k=>scope(k)&&r20Match(k,c[0])).length}</b></button>`).join('')}</div>
  <div class="q8-btns"><input type="search" data-q8c="q" placeholder="${L('ค้นหา SKU / สินค้า / Series','Search SKU / product / series')}" value="${esc(Q8.q)}" aria-label="${L('ค้นหา','Search')}">
  <label class="r20-gb">${L('จัดกลุ่ม:','Group:')} <select data-r20-gb aria-label="${L('จัดกลุ่ม','Group')}">${[['none',L('ไม่จัดกลุ่ม','No groups')],['series','Series'],['brand',L('แบรนด์','Brand')]].map(g=>`<option value="${g[0]}" ${(Q8.gb||'none')===g[0]?'selected':''}>${g[1]}</option>`).join('')}</select></label>
  <select data-q8c="ch" aria-label="${L('ช่องทาง','Channel')}">${['all',...R20_CH].map(c=>`<option value="${c}" ${Q8.ch===c?'selected':''}>${c==='all'?L('ทุก Channel','Every channel'):L('เน้น ','Focus ')+r20ChN(c)}</option>`).join('')}</select>
  <select data-q8c="se" aria-label="Series">${['all',...SE].map(s=>`<option value="${esc(s)}" ${Q8.se===s?'selected':''}>${s==='all'?L('ทุก Series','Every series'):esc(s)+' ('+M.rows.filter(k=>k.series===s).length+')'}</option>`).join('')}</select>
  <select data-q8c="ps" aria-label="${L('สถานะสินค้า','Product status')}">${['all',...PS].map(s=>`<option value="${s}" ${Q8.ps===s?'selected':''}>${s==='all'?L('ทุกสถานะสินค้า','Every product status'):L('สถานะ ','Status ')+s}</option>`).join('')}</select>
  <details class="q8-menu r20-cols" data-r20-cols><summary>${L('คอลัมน์','Columns')} ▾</summary><div class="q8-pop">${R20_OC.map(c=>`<label><input type="checkbox" data-r20-col="${c[0]}" ${R20.cols.has(c[0])?'checked':''}> ${c[1]().replace(/<[^>]+>.*$/,'')}</label>`).join('')}</div></details></div></div>
 ${r20Def(M)}
 <div class="q8-scroll q8-frz"><table class="q8-pv r20-ov${A?'':' q8-nock'}" data-q8-table data-r20-ov><thead>
 <tr>${A?`<th rowspan="2" class="q8-ck"><label><input type="checkbox" data-q8="all" aria-label="${L('เลือกทั้งหมด','Pick all')}"></label></th>`:''}<th rowspan="2" class="r20-sku">SKU</th><th rowspan="2" class="r20-nm">${L('ชื่อสินค้า','Product')}</th><th rowspan="2" class="num" data-r20-h="bal">Balance Stock ${L('รวม','total')}<div class="q8-ch">${L('ขายได้ − ล็อก − ออกเอกสารแล้ว','sellable − locked − documented')}</div></th>
  <th colspan="4" class="q8-grp">Quota ${L('คงเหลือ','left')}</th><th rowspan="2" class="num" data-r20-h="tot">${L('รวมทุก Channel','All channels')}</th><th rowspan="2" data-r20-h="vs">${L('เทียบ Balance','vs Balance')}</th>${OC.map(c=>`<th rowspan="2" class="${c[3]?'num':''}" data-r20-h="${c[0]}">${c[1]()}</th>`).join('')}</tr>
 <tr>${R20_CH.map(c=>`<th class="num${Q8.ch===c?' q8-hl':''}" data-r20-h="${c}">${r20ChN(c)}</th>`).join('')}</tr></thead><tbody>`+
 (rows.length?body:`<tr><td colspan="${nc}" class="empty">${M.rows.length?L('ไม่มีรายการตามตัวกรองนี้','Nothing matches this filter'):L('ยังไม่มี Quota ของรอบนี้','No quota yet for this cycle')}</td></tr>`)+
 `</tbody><tfoot><tr>${A?'<td></td>':''}<td class="r20-sku"><b>${L('รวม','Total')}</b></td><td class="r20-nm"><b data-q8-foot>${n(rows.length)} SKU</b></td><td class="num"><b>${n(sum(k=>k.stk))}</b></td>${R20_CH.map(c=>`<td class="num"><b>${n(sum(k=>r20Rem(k,c)))}</b></td>`).join('')}<td class="num"><b>${n(sum(r20Tot))}</b></td><td>${r20VsH(sd)}</td>${OC.map(c=>`<td class="${c[3]?'num':''}">${c[3]&&c[0]!=='fc'?`<b>${n(sum(k=>c[0]==='q'?R20_CH.reduce((a,x)=>a+r20X(k,x).q,0):R20_CH.reduce((a,x)=>a+r20X(k,x).lu,0)))}</b>`:''}</td>`).join('')}</tr></tfoot></table></div>
 ${q8Stage()}</section>`};
/* header: รอบ · ⤓ Export Template · ⤒ Import Quota · + สร้างการจัดสรร (the old Import / Export Excel in "⋯ เพิ่มเติม" are gone) · the stock card reads Balance */
{const B=q8Head;q8Head=function(M){let h=B.apply(this,arguments);try{const cur=cr7CurMonth(),nx=cr7MonthAdd(cr7CurMonth(),1),ny=cr7Cycles().some(c=>c.month===nx&&c.status!=='rejected');
  const top=`<div class="q8-top r20-top" data-r20-top><div class="q8-cy"><label class="r20-cyc">${L('รอบ','Cycle')} <select data-q8c="period" aria-label="${L('รอบ','Cycle')}"><option value="${cur}" selected>${r20Mon(cur)}</option>${ny?`<option value="${nx}">${r20Mon(nx)} · ${L('ร่าง','draft')}</option>`:''}</select></label>${workCanVisit('supQuota')?`<button type="button" class="q8-link" data-cr6-go="supQuota" data-cr7k-qva>Quota vs Actual →</button>`:''}</div>
  <div class="q8-btns"><button type="button" data-r20-do="export">⤓ Export Template</button>${r20Ed()?`<button type="button" data-r20-do="import">⤒ Import Quota</button><button type="button" class="primary" data-r20-do="new">+ ${L('สร้างการจัดสรร','New allocation')}</button>`:''}</div></div>`;
  h=h.replace(/^<div class="q8-top">[\s\S]*?(<div class="q8-kpis)/,top+'\n $1');
  if(M){const o=M.rows.filter(k=>r20D(k)<0).length;h=h.replace(/(data-q8-kpi="over">)[^<]*/,'$1'+n(o))}
  h=h.replace(L('Quota เกินสต็อก','Quota above stock'),L('Quota เกิน Balance','Quota above Balance')).replace(/SKU ที่ Quota คงเหลือ &gt; Actual Balance|SKU ที่ Quota คงเหลือ > Actual Balance/,'SKU ที่ Quota คงเหลือรวมทุก Channel > Balance Stock รวม').replace(/SKUs whose quota left > Actual Balance/,'SKUs whose quota left in every channel > Balance Stock');
  if(M&&Q8.f==='ok')Q8.f='okb'}catch(e){console.warn('r20 head',e)}return h}}
{const B=Q8A.kpi;Q8A.kpi=function(x){const r=B.apply(this,arguments);if(Q8.f==='ok')Q8.f='okb';return r}}

/* ---------------------------------------------------------------- B · the allocation set page */
function r20WhyH(s,pl,c,ro){if(c.st!=='over')return'';if(ro)return`<div class="sm" data-r20-whyro>${L('เหตุผล: ','Reason: ')}${pl.why?esc(r20WhyTx(pl.why)):'—'}</div>`;
 return`<select class="r20-why${pl.why?'':' err'}" data-r20-why="${esc(s)}" aria-label="${L('เหตุผล','Reason')} ${esc(s)}"><option value="">${L('— เลือกเหตุผล —','— pick a reason —')}</option>${R20_WHY.map(w=>`<option value="${w[0]}" ${pl.why===w[0]?'selected':''}>${esc(L(w[1],w[2]))}</option>`).join('')}</select>`}
function r20NwCell(k,c,pl,ed,ro){const X=r20X(k,c),raw=(pl.nw||{})[c],ent=!r20Blank(raw),fx=v=>typeof v==='number'?n(v):esc(String(v));
 if(!ro&&ed.includes(c)&&X.has){const bad=ent&&(!Number.isInteger(r20Num(raw))||r20Num(raw)<0);return`<input class="r20-nw${bad?' err':''}" id="r20nw-${esc(k.sku)}-${c.replace('/','_')}" data-r20-nw="${esc(k.sku)}" data-c="${c}" type="text" inputmode="numeric" autocomplete="off" value="${ent?fx(raw):''}" placeholder="${n(X.free)}" aria-label="Quota ${L('ใหม่','new')} ${r20ChN(c)} ${esc(k.sku)}">`}
 return ent?`<b data-r20-ent>${fx(raw)}</b>`:`<span class="r20-dim" data-r20-blank>${n(X.free)}</span>`}
function r20Exp(o,ro,G){const k=o.k,pl=o.pl,c=o.c;
 return`<tr class="q8-det"><td colspan="14"><div class="q8-scroll"><table class="q8-in" data-r20-exp><thead><tr><th>Channel</th><th class="num">${L('อนุมัติเดิม','Approved before')}</th><th class="num">${L('ล็อก + ใช้แล้ว','Locked + used')}</th><th class="num">${L('คงเหลือ','Left')}</th><th class="num">${L('ใหม่','New')}</th><th class="num">${L('อนุมัติหลังแก้','Approved after')}</th></tr></thead><tbody>`+
 R20_CH.map(ch=>{const X=r20X(k,ch),ent=!r20Blank((pl.nw||{})[ch]),u=c.use[ch],aft=ent&&Number.isFinite(u)?(pl.v[ch]!=null?pl.v[ch]:X.lu+u):X.q;
  return`<tr data-r20-ech="${ch}"><td>${q8P(Q8_CHC[ch]||'x',r20ChN(ch))}</td><td class="num">${n(X.q)}</td><td class="num">${n(X.lu)}</td><td class="num">${n(X.free)}</td><td class="num">${ent?`<b>${n(u)}</b>`:`<span class="r20-dim">${n(X.free)}</span>`}</td><td class="num" data-r20-after="${ch}">${ent?`<b>${n(aft)}</b>`:`<span class="r20-dim">${n(aft)}</span>`}</td></tr>`}).join('')+
 `</tbody></table></div><div class="q8-rbm">${L('อนุมัติหลังแก้ = ล็อก + ใช้แล้ว + Quota ใหม่ · ช่องว่าง = ใช้ยอดเดิม','Approved after = locked + used + new quota · blank = keep')}${o.mv.length?' · '+L('การย้าย: ','Moves: ')+o.mv.map(m=>`<span class="q8-mv">${r20ChN(m[0])} → ${r20ChN(m[1])} <b>${n(m[2])}</b></span>`).join(''):''}</div>
 ${ro?(G.mode==='review'&&G.flag[k.sku]!=null?`<label class="q8-cm">${L('เหตุผลที่ไม่เห็นด้วย (ส่งถึงผู้สร้างชุด)','Why you disagree (goes to the set owner)')}<textarea data-q8-cm="${esc(k.sku)}" rows="2">${esc(G.flag[k.sku])}</textarea></label>`:'')
 :`<div class="q8-btns"><button type="button" data-q8="rbSug" data-x="${esc(k.sku)}">${L('คืนเป็นข้อเสนอระบบ','Back to the system proposal')}</button><button type="button" data-q8="rbReset" data-x="${esc(k.sku)}">${L('คืนยอดเดิม','Back to before')}</button><button type="button" data-q8="rbDrop" data-x="${esc(k.sku)}">${L('เอาออกจากชุด','Remove from the set')}</button></div>`}</td></tr>`}
function r20SetRow(o,b,G,ro,rv,ED){const k=o.k,c=o.c,pl=o.pl,on=r10On(b,k.sku),cm=(b.back||{})[k.sku],po=r20Po(k.sku);
 return`<tr class="q8-r r20-srow${G.exp===k.sku?' open':''}${c.st==='bad'?' q8-erow':''}${on?' r10-on':''}" data-q8-sku="${esc(k.sku)}" data-r20-st="${c.st}" data-r10-st="${r10Stat(o).st}" data-r10-on="${on?1:0}" data-q8="rbExp" data-x="${esc(k.sku)}">
 <td class="q8-ck">${rv?`<label><input type="checkbox" data-q8="rbFlag" data-x="${esc(k.sku)}" ${G.flag[k.sku]!=null?'checked':''} aria-label="${L('ไม่เห็นด้วย','Disagree')} ${esc(k.sku)}"></label>`:ro?'':`<label title="${esc(t('r10Tick'))}"><input type="checkbox" data-q8="rbSel" data-x="${esc(k.sku)}" ${on?'checked':''} aria-label="${L('ติ๊ก','Tick')} ${esc(k.sku)}"></label>`}</td>
 <td class="r20-sku"><span class="q8-car">${G.exp===k.sku?'▾':'▸'}</span>${esc(k.sku)}</td>
 <td class="r20-nm"><b>${esc(k.name)}</b>${pl.imp?` <span class="pill q8-b" data-r20-imp title="${esc(pl.imp.file||'')}">${L('จาก Import','from Import')}</span>`:''}${cm!=null&&!rv?`<div class="q8-bcm">${L('ผู้อนุมัติ: ','Approver: ')}${esc(cm)||L('ไม่เห็นด้วย','disagrees')}</div>`:''}</td>
 <td class="num" data-r20-bal="${k.stk}"${po?` title="${esc(po)}"`:''}>${n(k.stk)}${po?' <span class="r20-po" aria-hidden="true">ⓘ</span>':''}</td>
 ${R20_CH.map(ch=>{const X=r20X(k,ch);return`<td class="num r20-rem${X.free<0?' q8-up':''}" data-r20-rem="${ch}">${n(X.free)}</td><td class="num r20-nwc" data-r20-c="${ch}">${r20NwCell(k,ch,pl,ED,ro)}</td>`}).join('')}
 <td class="num" data-r20-tot="${c.tot}"><b>${n(c.tot)}</b></td><td data-r20-chk>${r20Tags(c)}${r20WhyH(k.sku,pl,c,ro)}</td></tr>`+(G.exp===k.sku?r20Exp(o,ro,G):'')}
function r20SetPage(b,M){R20.qp.clear();const G=Q8.pg,ro=G.mode!=='edit',rv=G.mode==='review',ED=ro?[]:r20MyEd(),os=b.ids.map(s=>q8Info(b,s,M,ro)).filter(Boolean),back=b.back||{};
 if(!['all','edit','fix','over','same','ok','zero','imp','back','flag'].includes(G.f))G.f=G.f==='err'?'fix':'all';
 const F=(f,o)=>f==='all'||(f==='edit'?o.changed:f==='fix'?o.c.st==='bad':f==='over'?o.c.st==='over':f==='ok'?o.c.st==='ok':f==='same'?o.c.st==='same':f==='zero'?o.c.zero.length>0:f==='imp'?!!o.pl.imp:f==='back'?back[o.s]!=null:f==='flag'?G.flag[o.s]!=null:false);
 const cnt=f=>os.filter(o=>F(f,o)).length,rank=o=>({bad:0,over:1,ok:2,same:3})[o.c.st],q=(G.q||'').trim().toLowerCase();
 const rows=os.filter(o=>F(G.f,o)&&(!q||(o.k.sku+' '+o.k.name+' '+o.k.series).toLowerCase().includes(q))).sort((a,c)=>rank(a)-rank(c));
 const pick=ro?os.filter(o=>o.changed):os.filter(o=>r10On(b,o.s)&&o.changed),badN=pick.filter(o=>o.c.st==='bad').length,noWhy=pick.filter(o=>o.c.st==='over'&&!o.pl.why).length;
 const net={};R20_CH.forEach(c=>net[c]=pick.reduce((a,o)=>a+(o.c.use[c]-r20Rem(o.k,c)),0));const flags=rv?Object.keys(G.flag).length:0,cut=q8Cut(),sg=v=>v>0?'+'+n(v):v<0?'−'+n(-v):'0';
 const title=rv?L('ตรวจชุดจัดสรร · ','Review allocation set · ')+b.id:ro?L('ชุดจัดสรร · ','Allocation set · ')+b.id:L('ชุดจัดสรร Quota','Quota allocation set')+(b.status==='back'?L(' · แก้ไข ',' · editing ')+b.id:L(' (ร่าง)',' (draft)'));
 const stx={draft:L('ร่าง','Draft'),approval:L('รออนุมัติ','Waiting for approval'),back:L('ส่งกลับแก้ไข','Sent back'),applied:L('อนุมัติแล้ว','Approved'),rejected:L('ปฏิเสธ','Rejected')}[b.status]||b.status;
 const imps=(b.imports||[]).slice(-3).reverse(),addN=M.rows.filter(k=>q8Cs(k).length&&r20D(k)<0&&!b.ids.includes(k.sku)).length;
 let h=`<p class="q8-back"><a href="#" data-q8="rbClose">← ${L('กลับหน้า Quota','Back to Quota')}</a></p>
 <div class="q8-sethead"><div><h2 data-q8-set="${b.id}">${title} <span class="q8-ch">${n(os.length)} SKU</span>${ro?' '+q8P(b.status==='applied'?'g':b.status==='rejected'?'x':b.status==='back'?'o':'y',stx):''}</h2>
  <p class="q8-ch">${rv?L('ช่องที่ไม่ได้แก้แสดงยอดเดิมสีจาง · ติ๊ก "ไม่เห็นด้วย" ที่ SKU ที่ต้องแก้ แล้วส่งกลับ · ถ้าเห็นด้วยทั้งหมดกดอนุมัติทั้งชุด','Untouched channels show the old number, dimmed · flag "disagree" on the SKUs to fix and send back · if you agree with all, approve the whole set'):ro?L('อ่านอย่างเดียว · ช่องที่ไม่ได้แก้แสดงยอดเดิมสีจาง','Read only · untouched channels show the old number, dimmed'):L('กรอกเฉพาะช่องที่ต้องการแก้ · เว้นว่าง = ใช้ Quota เดิม · อยากให้เป็น 0 ต้องพิมพ์ 0 · Tab / Enter = ช่องถัดไป · แก้แล้วติ๊กให้อัตโนมัติ · ผู้อนุมัติ Sales Director','Fill only what changes · blank = keep the quota left · type 0 for zero · Tab / Enter = next cell · an edit ticks the SKU · approver Sales Director')}${!ro&&ED.length<4?` · <b data-r20-mych>${L('แก้ได้เฉพาะ ','You edit ')}${ED.map(r20ChN).join(', ')}</b>`:''}</p>
  ${imps.length?`<p class="q8-ch" data-r20-hist>${imps.map(x=>`⤒ ${esc(x.file)} · ${esc(x.byName||x.by)} · ${new Date(x.at).toLocaleString('th-TH',{dateStyle:'short',timeStyle:'short'})} · ${n(x.n)} SKU${x.data?` · <a href="#" data-r20-orig="${esc(b.id)}|${x.at}">${L('ไฟล์ต้นฉบับ','original file')}</a>`:''}`).join('<br>')}</p>`:''}</div>
  <span class="pill q8-${cut.hot?'r':'y'} q8-cut">${cut.txt}</span></div>
 <div class="panel q8-sumc" data-r10-sumbox><div class="q8-sumh"><b>${L('สรุปทั้งชุด','Set summary')}</b><span>${n(pick.length)} / ${n(os.length)} SKU ${ro?L('มีการเปลี่ยน','changed'):L('ติ๊กและแก้แล้ว','ticked and edited')} · ${L('Quota คงเหลือเปลี่ยนตาม Channel','quota left change per channel')}</span></div>
  <div class="q8-nets" data-r10-nets>${R20_CH.map(c=>`<div class="q8-net" data-r10-net="${c}">${q8P(Q8_CHC[c]||'x',r20ChN(c))}<b class="${net[c]>0?'q8-pos':net[c]<0?'q8-neg':'q8-dn'}">${sg(net[c])}</b></div>`).join('')}</div>
  <div class="q8-chips r10-stats" data-r10-stats>${[['ok','✓ '+L('ไม่เกิน','Within'),'g'],['over','⚠ '+L('เกิน Balance','Over Balance'),'o'],['fix','❌ '+L('ต้องแก้','To fix'),'r'],['same','— '+L('ไม่เปลี่ยน','No change'),'x'],['zero',L('ตั้งเป็น 0','Set to 0'),'o']].map(x=>`<button type="button" class="q8-chip r10-stat${G.f===x[0]?' on':''}" data-q8="rbF" data-x="${x[0]}" data-r10-stat="${x[0]}"><span class="pill q8-${x[2]}">${x[1]} ${n(cnt(x[0]))}</span></button>`).join('')}${rv?`<span class="q8-chip">${q8P('o',n(flags))} ${L('ไม่เห็นด้วย','Disagreed')}</span>`:''}</div></div>
 <section class="panel"><div class="q8-bar"><div class="q8-chips" data-r10-chips>${[['all',L('ทั้งหมด','All')],['edit',L('แก้แล้ว','Edited')],['imp',L('จาก Import','From Import')]].concat(rv?[['flag',L('ไม่เห็นด้วย','Disagreed')]]:Object.keys(back).length?[['back',L('ถูกส่งกลับ','Sent back')]]:[]).filter(c=>c[0]!=='imp'||cnt('imp')).map(c=>`<button type="button" class="q8-chip${G.f===c[0]?' on':''}" data-q8="rbF" data-x="${c[0]}">${c[1]} <b>${n(cnt(c[0]))}</b></button>`).join('')}</div>
  <div class="q8-btns"><input type="search" data-q8c="rbq" placeholder="${L('ค้นหาในชุด','Search the set')}" value="${esc(G.q||'')}" aria-label="${L('ค้นหาในชุด','Search the set')}">${ro?'':`<input id="q8Add" list="q8SkuList" placeholder="${L('+ เพิ่ม SKU (พิมพ์รหัส / ชื่อ)','+ add SKU (code / name)')}" aria-label="${L('เพิ่ม SKU','Add SKU')}"><datalist id="q8SkuList">${M.rows.filter(k=>!b.ids.includes(k.sku)&&q8Cs(k).length).map(k=>`<option value="${esc(k.sku)} · ${esc(k.name)}">`).join('')}</datalist><button type="button" data-q8="rbAdd">${L('เพิ่ม','Add')}</button>${q8CanAlloc()?`<button type="button" data-q8="rbAddShort" data-r10-addover>+ ${L('ทุก SKU ที่เกิน Balance','every SKU above Balance')} (${n(addN)})</button>`:''}`}</div></div>
  ${!ro&&pick.length?`<div class="q8-bulk">${esc(tp('r10Picked',{n:n(os.filter(o=>r10On(b,o.s)).length)}))} · <button type="button" data-q8="rbBulk" data-x="sug">${L('ใช้ข้อเสนอระบบ','Use the proposal')}</button><button type="button" data-q8="rbBulk" data-x="reset">${L('คืนยอดเดิม','Back to before')}</button><button type="button" data-q8="rbBulk" data-x="drop">${L('เอาออกจากชุด','Remove from the set')}</button></div>`:''}
  <div class="q8-scroll q8-frz"><table class="q8-pv q8-rbt r20-st" data-q8-settable data-r20-set><thead><tr><th rowspan="2" class="q8-ck">${rv?L('ไม่เห็น<br>ด้วย','Dis-<br>agree'):ro?'':`<label title="${esc(t('r10Tick'))}"><input type="checkbox" data-q8="rbAll" ${os.length&&os.every(o=>r10On(b,o.s))?'checked':''} aria-label="${L('ติ๊กทั้งหมด','Tick all')}"></label>`}</th><th rowspan="2" class="r20-sku">SKU</th><th rowspan="2" class="r20-nm">${L('ชื่อสินค้า','Product')}</th><th rowspan="2" class="num">Balance Stock ${L('รวม','total')}</th>${R20_CH.map(c=>`<th colspan="2" class="q8-grp" data-r20-h="${c}">${r20ChN(c)}</th>`).join('')}<th rowspan="2" class="num" data-r20-h="ntot">Quota ${L('ใหม่','new')}<div class="q8-ch">${L('รวมทุก Channel','all channels')}</div></th><th rowspan="2" data-r20-h="chk">${L('ตรวจ','Check')}</th></tr>
  <tr>${R20_CH.map(c=>`<th class="num" data-r20-h="${c}-rem">${L('คงเหลือ','Left')}<div class="q8-ch">${L('(ยกยอดมา)','(carried)')}</div></th><th class="num r20-nwh" data-r20-h="${c}-new">${L('ใหม่','New')}</th>`).join('')}</tr></thead><tbody>`+
  (rows.length?rows.map(o=>r20SetRow(o,b,G,ro,rv,ED)).join(''):`<tr><td colspan="14" class="empty">${os.length?L('ไม่มี SKU ตามตัวกรองนี้','No SKU matches this filter'):L('ยังไม่มี SKU ในชุด · เพิ่มจากช่อง + เพิ่ม SKU หรือ Import Quota','No SKU yet · add one above or use Import Quota')}</td></tr>`)+`</tbody></table></div></section>`;
 const block=badN?`<span class="q8-errt" data-r10-block>${esc(tp('r10FixFirst',{n:n(badN)}))} · <a href="#" data-q8="rbF" data-x="fix">${esc(t('r10SeeList'))}</a></span>`:noWhy?`<span class="q8-errt" data-r10-block>${L(`⚠ เกิน ${noWhy} SKU ยังไม่เลือกเหตุผล`,`${noWhy} SKU over Balance have no reason yet`)}</span>`:!pick.length?`<span class="q8-ch" data-r10-block>${esc(t('r10NoPick'))}</span>`:'';
 h+=`<div class="q8-rbfoot" data-r10-foot><div><b data-r10-footsum>${n(pick.length)} SKU ${ro?L('มีการเปลี่ยน','changed'):L('ติ๊กและแก้แล้ว','ticked and edited')}</b><div class="q8-ch">${L('ผู้อนุมัติ: Sales Director · ','Approver: Sales Director · ')}${cut.txt}${!ro&&block?' · '+block:''}</div></div>
  ${ro?`<div class="q8-btns"><button type="button" data-q8="rbClose">${L('ปิด','Close')}</button>${rv&&q8CanReview(b)?`<button type="button" data-q8="setNo" data-x="${b.id}">${L('ปฏิเสธทั้งชุด','Reject the set')}</button><button type="button" data-q8="rbBack" ${flags?'':'disabled'}>${L('ส่งกลับแก้ไข','Send back')} (${n(flags)} SKU)</button><button type="button" class="primary" data-q8="setOk" data-x="${b.id}" ${flags?`disabled title="${L('มี SKU ที่ไม่เห็นด้วย — ส่งกลับแก้ไขแทน','Some SKUs are flagged — send back instead')}"`:''}>${L('อนุมัติทั้งชุด','Approve the set')}</button>`:''}</div>`
  :`<div class="q8-btns"><button type="button" data-q8="rbClose">← ${L('เลือก SKU เพิ่มจากตาราง','Pick more SKUs from the table')}</button><button type="button" data-q8="drDiscard">${b.status==='back'?L('ยกเลิกชุด','Cancel the set'):L('ทิ้งชุด','Discard')}</button><button type="button" class="primary" data-q8="rbSend" data-r10-send="${pick.length}" ${block?`disabled title="${esc(block.replace(/<[^>]+>/g,''))}"`:''}>${esc(tp('r10Send',{n:n(pick.length)}))}</button></div>`}</div>`;
 return h}
q8SetPage=r20SetPage;
/* typing: totals + check update live · Enter / Tab = next cell · blur saves */
function r20Live(tr,c,pl){if(!tr)return;const a=tr.querySelector('[data-r20-tot]');if(a){a.dataset.r20Tot=c.tot;a.innerHTML=`<b>${n(c.tot)}</b>`}const z=tr.querySelector('[data-r20-chk]');if(z)z.innerHTML=r20Tags(c)+r20WhyH(tr.dataset.q8Sku,pl,c,false);
 tr.dataset.r20St=c.st;tr.classList.toggle('q8-erow',c.st==='bad');tr.classList.toggle('r10-on',!!pl.on);tr.dataset.r10On=pl.on?1:0;const cb=tr.querySelector('[data-q8="rbSel"]');if(cb)cb.checked=!!pl.on;
 tr.querySelectorAll('input.r20-nw').forEach(i=>{const v=i.value;i.classList.toggle('err',!r20Blank(v)&&(!Number.isInteger(r20Num(v))||r20Num(v)<0))})}
function r20Commit(focusId){R20.dirty=0;persist();render();if(focusId){const el=document.getElementById(focusId);if(el)try{el.focus();el.select()}catch(e){}}}
document.addEventListener('input',e=>{const el=e.target;if(!el||!el.dataset||el.dataset.r20Nw==null||!Q8.pg)return;const b=q8Get(Q8.pg.id),M=q8Model(),k=M&&M.by.get(el.dataset.r20Nw);if(!b||!k||!b.plan[k.sku])return;
 R20.qp.clear();const c=r20SetNw(b.plan[k.sku],k,el.dataset.c,el.value);r20Live(el.closest('tr'),c,b.plan[k.sku]);R20.dirty=1});
document.addEventListener('keydown',e=>{const el=e.target;if(!el||!el.dataset||el.dataset.r20Nw==null)return;if(e.key!=='Enter'&&e.key!=='Tab')return;e.preventDefault();
 const all=[...document.querySelectorAll('.q8 input.r20-nw')],i=all.indexOf(el),nx=all[i+(e.shiftKey?-1:1)];r20Commit(nx?nx.id:el.id)});
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.dataset)return;
 if(el.dataset.r20Nw!=null){if(!R20.dirty)return;setTimeout(()=>{if(!R20.dirty)return;const a=document.activeElement;r20Commit(a&&a.id&&a.classList.contains('r20-nw')?a.id:null)},0);return}
 if(el.dataset.r20Why!=null&&Q8.pg){const b=q8Get(Q8.pg.id);if(b&&b.plan[el.dataset.r20Why]){b.plan[el.dataset.r20Why].why=el.value;persist();render()}return}
 if(el.dataset.r20Col!=null){el.checked?R20.cols.add(el.dataset.r20Col):R20.cols.delete(el.dataset.r20Col);try{localStorage.setItem('ops.r20cols',JSON.stringify([...R20.cols]))}catch(_){}render();const d=document.querySelector('[data-r20-cols]');if(d)d.open=true;return}
 if(el.dataset.r20Gb!=null){Q8A.gb(el.value);render();return}
 if(el.dataset.r20Iwhy!=null&&R20.imp){const r=R20.imp.rows.find(x=>x.sku===el.dataset.r20Iwhy);if(r)r.why=el.value;el.classList.toggle('err',!el.value);return}
 if(el.name==='r20mode'&&R20.imp){R20.imp.mode=el.value;return}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-r20-do],[data-r20-orig],[data-r20-i]');if(!b)return;e.preventDefault();
 if(b.dataset.r20Do==='export')return r20ExportDlg();if(b.dataset.r20Do==='import')return r20Pick();if(b.dataset.r20Do==='new'){Q8A.r20New();return render()}
 if(b.dataset.r20Orig){const[id,at]=b.dataset.r20Orig.split('|'),s=q8Get(id),x=s&&(s.imports||[]).find(i=>String(i.at)===at);if(x&&x.data)r20Dl(new Blob([r20B64d(x.data)],{type:R20_MIME}),x.file);return}
 if(b.dataset.r20I)r20ImpAct(b.dataset.r20I,b.dataset.x)});
{const B=render;render=function(){R20.qp.clear();const r=B.apply(this,arguments);try{const nb=view==='allocation'&&document.getElementById('new');if(nb&&nb.disabled)nb.hidden=true}catch(e){}return r}}   // the old title button is off for this role → only + สร้างการจัดสรร of the Quota bar shows

/* ---------------------------------------------------------------- C · xlsx writer / reader (stored zip · SpreadsheetML) — fills, locked cells, data validation, formulas with cached values */
const R20_MIME='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const R20_CRC=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[i]=c>>>0}return t})();
function r20Crc(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=R20_CRC[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function r20Zip(files){const enc=new TextEncoder(),parts=[],cen=[],d=new Date(),dt=((d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1))&0xFFFF,dd=(((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate())&0xFFFF;let off=0;
 files.forEach(f=>{const nm=enc.encode(f.name),data=typeof f.data==='string'?enc.encode(f.data):f.data,crc=r20Crc(data),h=new DataView(new ArrayBuffer(30)),c=new DataView(new ArrayBuffer(46));
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(10,dt,true);h.setUint16(12,dd,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nm.length,true);
  c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(12,dt,true);c.setUint16(14,dd,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
  parts.push(new Uint8Array(h.buffer),nm,data);cen.push(new Uint8Array(c.buffer),nm);off+=30+nm.length+data.length});
 const cs=cen.reduce((a,u)=>a+u.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:R20_MIME})}
async function r20Unzip(buf){const u=new Uint8Array(buf),dv=new DataView(u.buffer,u.byteOffset,u.byteLength),dec=new TextDecoder();let e=-1;for(let i=u.length-22;i>=Math.max(0,u.length-65558);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw new Error('zip');const out={};let p=dv.getUint32(e+16,true);
 for(let i=0,N=dv.getUint16(e+10,true);i<N;i++){if(dv.getUint32(p,true)!==0x02014b50)throw new Error('zip');const meth=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),name=dec.decode(u.subarray(p+46,p+46+nl));
  const ds=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);out[name.replace(/^\//,'')]={meth,raw:u.subarray(ds,ds+cs)};p+=46+nl+xl+cl}
 return{names:Object.keys(out),get:async n=>{const f=out[n];if(!f)return null;let b=f.raw;if(f.meth===8){const s=new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'));b=new Uint8Array(await new Response(s).arrayBuffer())}else if(f.meth!==0)throw new Error('zip');return dec.decode(b)}}}
async function r20ReadXlsx(buf){const z=await r20Unzip(buf),P=s=>new DOMParser().parseFromString(s,'application/xml'),T=(d,t)=>[...d.getElementsByTagNameNS('*',t)];
 const wbx=await z.get('xl/workbook.xml');if(!wbx)throw new Error('xlsx');const wb=P(wbx),rx=await z.get('xl/_rels/workbook.xml.rels'),rm={};if(rx)T(P(rx),'Relationship').forEach(r=>rm[r.getAttribute('Id')]=r.getAttribute('Target'));
 const ssx=await z.get('xl/sharedStrings.xml'),ss=ssx?T(P(ssx),'si').map(si=>T(si,'t').filter(t=>!t.parentNode||t.parentNode.localName!=='rPh').map(t=>t.textContent).join('')):[];
 const stx=await z.get('xl/styles.xml');let xfs=[];if(stx){const sd=P(stx),fills=T(sd,'fill').map(f=>{const g=T(f,'fgColor')[0];return g?g.getAttribute('rgb'):null}),cx=T(sd,'cellXfs')[0];
  xfs=cx?[...cx.children].filter(x=>x.localName==='xf').map(x=>{const pr=T(x,'protection')[0];return{locked:!(pr&&pr.getAttribute('locked')==='0'),fill:fills[+x.getAttribute('fillId')||0]||null,numFmt:+x.getAttribute('numFmtId')||0}}):[]}
 const sheets={};for(const s of T(wb,'sheet')){const rid=s.getAttribute('r:id')||s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');let tg=String(rm[rid]||'');tg=tg.startsWith('/')?tg.slice(1):'xl/'+tg;const x=await z.get(tg);if(!x)continue;
  const d=P(x),cells={};T(d,'c').forEach(c=>{const r=c.getAttribute('r'),t=c.getAttribute('t'),vEl=T(c,'v')[0],fEl=T(c,'f')[0];let v=null;
   if(t==='s')v=vEl?ss[+vEl.textContent]??'':'';else if(t==='inlineStr')v=T(c,'t').map(x=>x.textContent).join('');else if(vEl)v=t==='str'||t==='e'?vEl.textContent:t==='b'?vEl.textContent==='1':Number(vEl.textContent);
   cells[r]={v,f:fEl?fEl.textContent:null,s:+(c.getAttribute('s')||0)}});
  sheets[s.getAttribute('name')]={cells,state:s.getAttribute('state')||'visible',xml:x}}
 return{sheets,xfs,names:z.names}}
const r20XmlE=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function r20Col(i){let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s}
function r20Cell(ref,c){if(c==null)return'';if(typeof c!=='object')c={v:c};const s=c.s!=null?` s="${c.s}"`:'';
 if(c.f!=null){const str=typeof c.v==='string';return`<c r="${ref}"${s}${str?' t="str"':''}><f>${r20XmlE(c.f)}</f><v>${c.v==null?'':r20XmlE(c.v)}</v></c>`}
 if(c.v==null||c.v==='')return s?`<c r="${ref}"${s}/>`:'';if(typeof c.v==='number')return`<c r="${ref}"${s}><v>${c.v}</v></c>`;
 return`<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${r20XmlE(c.v)}</t></is></c>`}
function r20Sheet(o){const W=Math.max(1,...o.rows.map(r=>r.length)),last=r20Col(W-1)+Math.max(1,o.rows.length);
 const rows=o.rows.map((r,i)=>`<row r="${i+1}"${o.ht&&o.ht[i]?` ht="${o.ht[i]}" customHeight="1"`:''}>${r.map((c,j)=>r20Cell(r20Col(j)+(i+1),c)).join('')}</row>`).join('');
 const pane=o.frz?`<pane xSplit="${o.frz[0]}" ySplit="${o.frz[1]}" topLeftCell="${r20Col(o.frz[0])}${o.frz[1]+1}" activePane="bottomRight" state="frozen"/><selection pane="topRight"/><selection pane="bottomLeft"/><selection pane="bottomRight" activeCell="${o.act||'A1'}" sqref="${o.act||'A1'}"/>`:'';
 return`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><dimension ref="A1:${last}"/><sheetViews><sheetView workbookViewId="0"${o.sel?' tabSelected="1"':''}>${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>`+
 (o.cols?`<cols>${o.cols.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols>`:'')+`<sheetData>${rows}</sheetData>`+
 (o.prot?'<sheetProtection sheet="1" objects="1" scenarios="1" formatColumns="0" formatRows="0" autoFilter="0"/>':'')+(o.filter?`<autoFilter ref="${o.filter}"/>`:'')+
 (o.merge&&o.merge.length?`<mergeCells count="${o.merge.length}">${o.merge.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells>`:'')+(o.cf||'')+(o.dv||'')+'<pageMargins left="0.5" right="0.5" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>'}
const R20_STY=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="4"><font><sz val="11"/><name val="Tahoma"/><family val="2"/></font><font><b/><sz val="11"/><name val="Tahoma"/><family val="2"/></font><font><sz val="10"/><color rgb="FF6B7280"/><name val="Tahoma"/><family val="2"/></font><font><b/><sz val="13"/><name val="Tahoma"/><family val="2"/></font></fonts>`+
 `<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8EBF0"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF3F4F6"/><bgColor indexed="64"/></patternFill></fill></fills>`+
 `<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFD1D5DB"/></left><right style="thin"><color rgb="FFD1D5DB"/></right><top style="thin"><color rgb="FFD1D5DB"/></top><bottom style="thin"><color rgb="FFD1D5DB"/></bottom><diagonal/></border></borders>`+
 `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="12">`+
 `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>`+
 `<xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>`+
 `<xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>`+
 `<xf numFmtId="3" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>`+
 `<xf numFmtId="3" fontId="1" fillId="2" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyProtection="1"><protection locked="0"/></xf>`+
 `<xf numFmtId="3" fontId="1" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"/>`+
 `<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>`+
 `<xf numFmtId="0" fontId="1" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>`+
 `<xf numFmtId="3" fontId="1" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>`+
 `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>`+
 `<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>`+
 `<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>`+
 `<dxfs count="3"><dxf><font><color rgb="FF9C0006"/></font><fill><patternFill><bgColor rgb="FFFFE1E1"/></patternFill></fill></dxf><dxf><font><color rgb="FF9A3412"/></font><fill><patternFill><bgColor rgb="FFFFEDD5"/></patternFill></fill></dxf><dxf><font><color rgb="FF166534"/></font><fill><patternFill><bgColor rgb="FFDCFCE7"/></patternFill></fill></dxf></dxfs>`+
 `<tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/></styleSheet>`;
/* the 13 columns (C2) · E G I K = ใหม่ (yellow, unlocked, whole ≥ 0) */
const R20_HEAD=['SKU','ชื่อสินค้า','Balance Stock รวม'].concat(...R20_CH.map(c=>[r20ChX(c)+' คงเหลือ',r20ChX(c)+' ใหม่']),['Quota ใหม่รวมทุก Channel','ตรวจ']);
const R20_XC={MT:['D','E'],TT:['F','G'],ECOM:['H','I'],'MARCOM/KOL':['J','K']};
function r20FL(r){return R20_CH.map(c=>{const[d,e]=R20_XC[c];return`IF(${e}${r}="",${d}${r},${e}${r})`}).join('+')}   // v1.11.21 B2
function r20FM(r){const bad=R20_CH.map(c=>{const e=R20_XC[c][1],x=r20ChX(c);return`IF(${e}${r}="","",IF(ISNUMBER(${e}${r}),IF(${e}${r}<0,"❌ ${x} ติดลบ ",IF(${e}${r}<>INT(${e}${r}),"❌ ${x} ไม่ใช่ตัวเลข ","")),"❌ ${x} ไม่ใช่ตัวเลข "))`}).join('&');
 const same='AND('+R20_CH.map(c=>{const[d,e]=R20_XC[c];return`OR(${e}${r}="",${e}${r}=${d}${r})`}).join(',')+')',zero=R20_CH.map(c=>{const[d,e]=R20_XC[c];return`IF(AND(${e}${r}<>"",${e}${r}=0,${d}${r}>0)," · ${r20ChX(c)} เป็น 0","")`}).join('&');
 return`IF(${bad}<>"",TRIM(${bad}),IF(${same},"— ไม่เปลี่ยน",IF(L${r}>C${r},"⚠ เกิน "&TEXT(L${r}-C${r},"#,##0"),"✓ ไม่เกิน")))&${zero}`}
const r20Stamp=()=>{const d=new Date(),p=x=>String(x).padStart(2,'0');return String(opsDay()).slice(0,10).replace(/-/g,'')+'-'+p(d.getHours())+p(d.getMinutes())};
/** rows: [{sku,name,bal,rem:{ch},nw:{ch},n?}] · meta: {cycle,by,byName,at} · withN: column N ผลตรวจระบบ */
function r20Book(rows,meta,withN){const N=rows.length,L1=N+2,TR=N+3,cols=withN?14:13;
 const head1=[{v:'สินค้า',s:1},{s:1},{s:1}].concat(...R20_CH.map(c=>[{v:r20ChN(c),s:1},{s:1}]),[{v:'ผลรวม · ตรวจ',s:1},{s:1}]).concat(withN?[{v:'ระบบ',s:1}]:[]);
 const head2=R20_HEAD.map(h=>({v:h,s:1})).concat(withN?[{v:'ผลตรวจระบบ',s:1}]:[]);
 const body=rows.map((r,i)=>{const R=i+3,c=r20Chk(null,r.nw,ch=>r.rem[ch],r.bal);const row=[{v:String(r.sku),s:2},{v:r.name||'',s:6},{v:r.bal,s:3}];
  R20_CH.forEach(ch=>{const v=(r.nw||{})[ch];row.push({v:r.rem[ch],s:3},{v:r20Blank(v)?null:(Number.isFinite(r20Num(v))?r20Num(v):String(v)),s:4})});
  row.push({f:r20FL(R),v:c.st==='bad'&&c.bad.some(b=>b.why==='nan')?'#VALUE!':c.tot,s:5},{f:r20FM(R),v:r20Txt(c),s:6});if(withN)row.push({v:r.n||'',s:6});return row});
 const sumF=col=>({f:`SUM(${col}3:${col}${L1})`,v:rows.reduce((a,r)=>a+(+(col==='C'?r.bal:0)||0),0),s:8});
 const tot=[{v:'รวมทั้งหมด',s:7},{v:N+' SKU',s:7},{f:`SUM(C3:C${L1})`,v:rows.reduce((a,r)=>a+(+r.bal||0),0),s:8}];
 R20_CH.forEach(ch=>{const[d,e]=R20_XC[ch];tot.push({f:`SUM(${d}3:${d}${L1})`,v:rows.reduce((a,r)=>a+(+r.rem[ch]||0),0),s:8},{f:`SUMPRODUCT((${e}3:${e}${L1}="")*${d}3:${d}${L1})+SUM(${e}3:${e}${L1})`,v:rows.reduce((a,r)=>{const v=(r.nw||{})[ch],x=r20Num(v);return a+(r20Blank(v)?(+r.rem[ch]||0):Number.isFinite(x)?x:0)},0),s:8})});
 tot.push({f:`SUM(L3:L${L1})`,v:rows.reduce((a,r)=>a+r20Chk(null,r.nw,ch=>r.rem[ch],r.bal).tot,0),s:8},{v:'',s:7});if(withN)tot.push({v:'',s:7});void sumF;
 const cf=col=>`<conditionalFormatting sqref="${col}3:${col}${Math.max(3,L1)}"><cfRule type="beginsWith" dxfId="0" priority="${col==='M'?1:4}" operator="beginsWith" text="❌"><formula>LEFT(${col}3,1)="❌"</formula></cfRule><cfRule type="beginsWith" dxfId="1" priority="${col==='M'?2:5}" operator="beginsWith" text="⚠"><formula>LEFT(${col}3,1)="⚠"</formula></cfRule><cfRule type="beginsWith" dxfId="2" priority="${col==='M'?3:6}" operator="beginsWith" text="✓"><formula>LEFT(${col}3,1)="✓"</formula></cfRule></conditionalFormatting>`;
 const dv=N?`<dataValidations count="1"><dataValidation type="whole" operator="greaterThanOrEqual" allowBlank="1" showInputMessage="1" showErrorMessage="1" errorTitle="Quota ใหม่" error="ใส่จำนวนเต็ม ≥ 0 · เว้นว่าง = ใช้ Quota เดิม" promptTitle="Quota ใหม่" prompt="เว้นว่าง = ใช้ Quota เดิม · อยากให้เป็น 0 ต้องพิมพ์ 0" sqref="${['E','G','I','K'].map(c=>`${c}3:${c}${L1}`).join(' ')}"><formula1>0</formula1></dataValidation></dataValidations>`:'';
 const s1=r20Sheet({rows:[head1,head2,...body,tot],ht:[22,34],cols:[10,34,14,11,11,11,11,11,11,11,11,16,26].concat(withN?[34]:[]),frz:[3,2],act:'E3',sel:1,prot:1,filter:`A2:${r20Col(cols-1)}${Math.max(2,L1)}`,
  merge:['A1:C1','D1:E1','F1:G1','H1:I1','J1:K1','L1:M1'],cf:cf('M')+(withN?cf('N'):''),dv});
 const who=meta.byName||meta.by||'—',when=new Date(meta.at||Date.now());
 const s2=r20Sheet({cols:[4,100],rows:[[null,{v:'Quota Template · รอบ '+r20Mon(meta.cycle,1),s:10}],[],[null,{v:'วิธีใช้',s:7}],
  [{v:'1',s:9},{v:'กรอกเฉพาะช่องสีเหลือง (คอลัมน์ ใหม่ ของแต่ละ Channel) = Quota คงเหลือที่ต้องการหลังแก้ (ยอดคงเหลือ ไม่ใช่ +/−)',s:9}],
  [{v:'2',s:9},{v:'กรอกเฉพาะช่องที่ต้องการแก้ · เว้นว่าง = ใช้ Quota เดิม · อยากให้เป็น 0 ต้องพิมพ์ 0',s:9}],
  [{v:'3',s:9},{v:'ดูคอลัมน์ ตรวจ ก่อนบันทึก: ❌ ต้องแก้ก่อนนำเข้า · ⚠ เกิน นำเข้าได้ แต่ต้องเลือกเหตุผลก่อนส่งขออนุมัติ',s:9}],
  [{v:'4',s:9},{v:'บันทึกไฟล์ แล้วกด ⤒ Import Quota ที่หน้า จัดการ Quota · ระบบตรวจใหม่กับข้อมูลปัจจุบัน ไม่ใช้ผลตรวจในไฟล์ · ห้ามลบ / ย้ายคอลัมน์ และห้ามแก้ชีต _meta',s:9}],[],
  [null,{v:'ความหมายของผลตรวจ',s:7}],[{v:'❌',s:9},{v:'{Channel} ติดลบ / ไม่ใช่ตัวเลข — ต้องแก้ ไม่นำเข้า',s:9}],[{v:'—',s:9},{v:'ไม่เปลี่ยน — ทุก Channel ว่างหรือเท่ากับคงเหลือ ไม่นำเข้า',s:9}],
  [{v:'⚠',s:9},{v:'เกิน n — Quota ใหม่รวมทุก Channel มากกว่า Balance Stock รวม n ชิ้น · นำเข้าได้ ต้องมีเหตุผลก่อนส่ง',s:9}],[{v:'✓',s:9},{v:'ไม่เกิน — Quota ใหม่รวมไม่เกิน Balance Stock รวม',s:9}],
  [{v:'0',s:9},{v:'· {Channel} เป็น 0 — พิมพ์ 0 ทั้งที่ยังมีคงเหลือ · Channel นี้จะ Submit ออเดอร์ไม่ได้',s:9}],
  [{v:'=',s:9},{v:'อนุมัติหลังแก้ = ล็อก + ใช้แล้ว + Quota ใหม่ · Balance Stock รวม = ของขายได้ทุกคลัง − ล็อกให้ออเดอร์ − ออกเอกสารแล้วยังไม่ส่ง (ไม่รวมฝากขาย / PO ขาเข้า)',s:9}],[],
  [null,{v:'ข้อมูลไฟล์',s:7}],[null,{v:'รอบ: '+r20Mon(meta.cycle,1)+' ('+meta.cycle+')',s:9}],[null,{v:'Export เมื่อ: '+when.toLocaleString('th-TH'),s:9}],[null,{v:'Export โดย: '+who,s:9}],[null,{v:'Template: '+R20_TV,s:11}]]});
 const mrows=[[{v:'templateVersion'},{v:R20_TV}],[{v:'cycle'},{v:meta.cycle}],[{v:'exportedAt'},{v:when.toISOString()}],[{v:'exportedBy'},{v:who}],[{v:'exportedById'},{v:meta.by||''}],[],[{v:'SKU'},{v:'Channel'},{v:'Balance'},{v:'คงเหลือ'},{v:'ล็อก+ใช้แล้ว'}]];
 rows.forEach(r=>R20_CH.forEach(ch=>mrows.push([{v:String(r.sku)},{v:ch},{v:r.bal},{v:r.rem[ch]},{v:(r.lu||{})[ch]||0}])));
 const s3=r20Sheet({rows:mrows});
 const wb=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="28800" windowHeight="15000" activeTab="0"/></bookViews><sheets><sheet name="Quota" sheetId="1" r:id="rId1"/><sheet name="คำอธิบาย" sheetId="2" r:id="rId2"/><sheet name="_meta" sheetId="3" state="hidden" r:id="rId3"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">Quota!$A$2:$${r20Col(cols-1)}$${Math.max(2,L1)}</definedName></definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`;
 const ws=i=>`<Relationship Id="rId${i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i}.xml"/>`;
 return r20Zip([{name:'[Content_Types].xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${[1,2,3].map(i=>`<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`},
  {name:'_rels/.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`},
  {name:'xl/workbook.xml',data:wb},{name:'xl/_rels/workbook.xml.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${ws(1)}${ws(2)}${ws(3)}<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`},
  {name:'xl/styles.xml',data:R20_STY},{name:'xl/worksheets/sheet1.xml',data:s1},{name:'xl/worksheets/sheet2.xml',data:s2},{name:'xl/worksheets/sheet3.xml',data:s3}])}
function r20Dl(blob,name){R20.last={blob,name};if(window.R20_NO_DL)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
function r20B64(buf){const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
function r20B64d(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function r20RowOf(k,nw){const rem={},lu={};R20_CH.forEach(c=>{const X=r20X(k,c);rem[c]=X.free;lu[c]=X.lu});return{sku:k.sku,name:k.name,bal:k.stk,rem,lu,nw:nw||{}}}

/* ---------------------------------------------------------------- C1 · Export dialog */
function r20ExportDlg(){const M=q8Model();if(!M)return toast(t('qmLoading'));const cur=cr7CurMonth(),nx=cr7MonthAdd(cur,1),ny=cr7Cycles().some(c=>c.month===nx&&c.status!=='rejected'),d=q8Draft(),filt=M.rows.filter(k=>r20Match(k,Q8.f)).length,over=M.rows.filter(k=>r20D(k)<0).length;
 const f=opsModal('⤓ Export Template',`<label>${L('รอบ','Cycle')}<select name="cy"><option value="${cur}">${r20Mon(cur)} · ${L('รอบปัจจุบัน','current')}</option>${ny?`<option value="${nx}">${r20Mon(nx)} · ${L('รอบถัดไป (มีร่าง)','next (has a draft)')}</option>`:''}</select></label>
  <fieldset class="full r20-fs"><legend>SKU</legend><label><input type="radio" name="sk" value="all" checked> ${L('ทั้งหมด','All')} (${n(M.rows.length)})</label><label><input type="radio" name="sk" value="filter"> ${L('ตามตัวกรอง','As filtered')} (${n(filt)})</label><label><input type="radio" name="sk" value="over"> ${L('เฉพาะที่เกิน Balance','Only above Balance')} (${n(over)})</label></fieldset>
  <fieldset class="full r20-fs"><legend>${L('ค่าตั้งต้นของช่อง ใหม่','Starting value of ใหม่')}</legend><label><input type="radio" name="dv" value="blank" checked> ${L('เว้นว่าง (= ใช้ Quota เดิม)','Blank (= keep the quota left)')}</label><label title="${d?'':L('ใช้ได้เฉพาะรอบที่มีร่าง','Only for a cycle with a draft')}"><input type="radio" name="dv" value="prop" ${d?'':'disabled'}> ${L('เติมข้อเสนอระบบ (เฉพาะ Channel ที่ต่างจากคงเหลือ)','Fill the system proposal (only channels that differ)')}${d?'':' · '+L('รอบนี้ยังไม่มีร่าง','no draft in this cycle')}</label></fieldset>
  <p class="full q8-ch">${L('ไฟล์: ','File: ')}<code>Quota_Template_{${L('รอบ','cycle')}}_{YYYYMMDD-HHmm}.xlsx</code> · ${L('ช่องสีเหลือง = กรอกได้ · ช่องอื่นล็อกไว้ (ไม่มีรหัส)','yellow = editable · the rest is locked (no password)')}</p>`,'⤓ Export','r20x');
 f.onsubmit=ev=>{ev.preventDefault();const r=r20Export({cycle:f.elements.cy.value,sku:f.elements.sk.value,dv:f.elements.dv.value});if(!r.ok)return toast(r.error);const m=document.getElementById('modal');if(m&&m.open)m.close();toast(L('Export แล้ว · ','Exported · ')+r.name+' · '+n(r.n)+' SKU')}}
function r20Export(o){o=o||{};const M=q8Model();if(!M)return{ok:false,error:t('qmLoading')};R20.qp.clear();const cycle=o.cycle||cr7CurMonth();
 const ks=o.sku==='over'?M.rows.filter(k=>r20D(k)<0):o.sku==='filter'?M.rows.filter(k=>r20Match(k,Q8.f)&&(!Q8.q||(k.sku+' '+k.name+' '+k.series+' '+k.brand).toLowerCase().includes(Q8.q.trim().toLowerCase()))):M.rows;
 const rows=ks.map(k=>r20RowOf(k,o.dv==='prop'?r20Prop(k):{}));const meta={cycle,by:cr7Uid(),byName:r20Who(),at:Date.now()},name=`Quota_Template_${cycle}_${r20Stamp()}.xlsx`,blob=r20Book(rows,meta,false);
 r20Dl(blob,name);return{ok:true,name,n:rows.length,blob}}

/* ---------------------------------------------------------------- D · Import: file checks (D1) → per-SKU check with today's data (D2) → review (D3) → draft set (D4) */
function r20Pick(){if(!r20Ed())return toast(t('denied'));const i=document.createElement('input');i.type='file';i.accept='.xlsx,'+R20_MIME;i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;try{await r20ImportBuf(await f.arrayBuffer(),f.name)}catch(e){console.warn('r20 import',e);toast(L('อ่านไฟล์ไม่ได้ · ใช้ไฟล์ .xlsx จาก Export Template','Cannot read the file · use an .xlsx from Export Template'))}};i.click()}
function r20Parse(wb){const S=wb.sheets.Quota,Me=wb.sheets._meta,cv=(sh,r)=>{const c=sh&&sh.cells[r];return c?c.v:null},old=L('ไฟล์รุ่นเก่า กรุณา Export Template ใหม่','Old file version · please export a new template');
 if(!S||!Me||String(cv(Me,'A1')||'')!=='templateVersion'||String(cv(Me,'B1')||'')!==R20_TV)return{ok:false,error:old,code:'old'};
 for(let i=0;i<R20_HEAD.length;i++){const got=String(cv(S,r20Col(i)+'2')??'').trim();if(got!==R20_HEAD[i])return{ok:false,code:'cols',error:L(`คอลัมน์ไม่ครบหรือถูกย้าย · คอลัมน์ ${r20Col(i)} ต้องเป็น "${R20_HEAD[i]}" (ในไฟล์: "${got||'ว่าง'}") · กรุณา Export Template ใหม่`,`Columns are missing or moved · column ${r20Col(i)} must be "${R20_HEAD[i]}" (file: "${got||'empty'}") · export a new template`)}}
 const cycle=String(cv(Me,'B2')||''),cur=cr7CurMonth();if(cycle<cur)return{ok:false,code:'closed',error:L(`รอบ ${r20Mon(cycle)} ปิดแล้ว · Export Template ของรอบ ${r20Mon(cur)} ใหม่`,`Cycle ${r20Mon(cycle)} is closed · export the ${r20Mon(cur)} template`)};
 if(cycle>cur)return{ok:false,code:'notopen',error:L(`รอบ ${r20Mon(cycle)} ยังไม่เปิดให้นำเข้า · นำเข้าได้เฉพาะรอบปัจจุบัน (${r20Mon(cur)})`,`Cycle ${r20Mon(cycle)} is not open yet · import works for the current cycle (${r20Mon(cur)})`)};
 const snap={};for(let r=8;;r++){const s=cv(Me,'A'+r);if(s==null||s==='')break;const k=String(s),ch=String(cv(Me,'B'+r));(snap[k]=snap[k]||{bal:+cv(Me,'C'+r)||0,rem:{}}).rem[ch]=+cv(Me,'D'+r)||0}
 const rows=[];for(let r=3;r<5000;r++){const a=cv(S,'A'+r);if(a==null||String(a).trim()===''){if(cv(S,'A'+(r+1))==null)break;continue}if(String(a).trim()==='รวมทั้งหมด')break;
  const row={sku:String(a).trim(),name:String(cv(S,'B'+r)??''),bal:+cv(S,'C'+r)||0,rem:{},raw:{}};R20_CH.forEach(c=>{const[d,e]=R20_XC[c];row.rem[c]=+cv(S,d+r)||0;const v=cv(S,e+r);row.raw[c]=v==null?'':v});rows.push(row)}
 return{ok:true,cycle,at:cv(Me,'B3'),byName:String(cv(Me,'B4')||''),by:String(cv(Me,'B5')||''),snap,rows}}
async function r20ImportBuf(buf,file){if(!r20Ed()){toast(t('denied'));return{ok:false,error:t('denied')}}let wb;try{wb=await r20ReadXlsx(buf)}catch(e){const r={ok:false,error:L('อ่านไฟล์ไม่ได้ · ใช้ไฟล์ .xlsx จาก Export Template','Cannot read the file · use an .xlsx from Export Template')};toast(r.error);return r}
 const p=r20Parse(wb);if(!p.ok){r20Stop(file,p.error);return p}
 let M=q8Model();for(let i=0;!M&&i<80;i++){await new Promise(r=>setTimeout(r,100));q8M=null;M=q8Model()}if(!M){const e=t('qmLoading');toast(e);return{ok:false,error:e}}   // the Supply feed reloads after a save
 R20.qp.clear();const my=r20MyEd(),skip={},rows=p.rows.map(f=>{const k=M&&M.by.get(f.sku),nw={},sk=[];
  R20_CH.forEach(c=>{const v=f.raw[c];if(r20Blank(v))return;if(Number.isFinite(r20Num(v))&&r20Num(v)===f.rem[c])return;   // blank / = คงเหลือ in the file = untouched → today's คงเหลือ (C1)
   if(!my.includes(c)){sk.push(c);(skip[c]=skip[c]||[]).push(f.sku);return}nw[c]=v});
  if(!k)return{sku:f.sku,name:f.name,f,nw,sk,st:'nf',c:null,chg:false,tip:'',why:''};
  const c=r20Chk(k,nw),s=p.snap[f.sku],tip=[];if(s){if(s.bal!==k.stk)tip.push(`Balance ${n(s.bal)} → ${n(k.stk)}`);R20_CH.forEach(ch=>{const a=s.rem[ch],b=r20Rem(k,ch);if(a!=null&&a!==b)tip.push(`${r20ChN(ch)} ${n(a)} → ${n(b)}`)})}
  return{sku:f.sku,name:k.name,k,f,nw,sk,st:c.st,c,chg:tip.length>0,tip:tip.join(' · '),why:''}});
 R20.imp={file,size:buf.byteLength,b64:buf.byteLength<400000?r20B64(buf):null,meta:p,rows,skip,f:'chg',mode:'merge'};r20Review();return{ok:true,rows}}
function r20Stop(file,msg){showModal(`<div class="dialogbody r20-stop" data-r20-stop><div class="between"><h2>⤒ Import Quota · ${esc(file||'')}</h2><button type="button" data-close aria-label="${t('close')}">×</button></div><p class="q8-errt" data-r20-stopmsg>⛔ ${esc(msg)}</p><p class="q8-ch">${L('ยังไม่ได้สร้างชุดร่าง · ไม่มีอะไรเปลี่ยน','No draft set was created · nothing changed')}</p><div class="dialogactions"><button type="button" class="primary" data-close>${L('ปิด','Close')}</button></div></div>`,'r20stop');bindClose()}
function r20IF(f,r){return f==='all'||(f==='chg'?r.st!=='same':f==='ok'?r.st==='ok':f==='over'?r.st==='over':f==='bad'?r.st==='bad'||r.st==='nf':f==='data'?r.chg:f==='same'?r.st==='same':f==='zero'?!!(r.c&&r.c.zero.length):false)}
function r20Review(){const R=R20.imp;if(!R)return;const P=R.meta,cnt=f=>R.rows.filter(r=>r20IF(f,r)).length,imp=R.rows.filter(r=>r.st==='ok'||r.st==='over').length,d=q8Draft(),hasD=!!(d&&d.ids.length&&(d.month||cr7CurMonth())===P.cycle),rows=R.rows.filter(r=>r20IF(R.f,r)),my=r20MyEd();
 const chips=[['chg',L('เปลี่ยน','Changed')],['ok','✓ '+L('ไม่เกิน','Within')],['over','⚠ '+L('เกิน','Over')],['bad','❌ '+L('ต้องแก้','To fix')],['data',L('ข้อมูลเปลี่ยน','Data changed')],['same',L('ไม่เปลี่ยน','No change')],['zero',L('ตั้งเป็น 0','Set to 0')],['all',L('ทั้งหมด','All')]];
 const cell=(r,c)=>{const ent=!r20Blank(r.nw[c]);return ent?`<b>${Number.isFinite(r20Num(r.nw[c]))?n(r20Num(r.nw[c])):esc(String(r.nw[c]))}</b>`:`<span class="r20-dim">${n(r.k?r20Rem(r.k,c):r.f.rem[c])}</span>`};
 const tr=r=>`<tr data-r20-irow="${esc(r.sku)}" data-r20-st="${r.st}"><td class="r20-sku">${esc(r.sku)}</td><td class="r20-nm">${esc(r.name)}${r.chg?` <span class="pill q8-y" data-r20-chg title="${esc(L('ตอน Export → ตอนนี้: ','At export → now: ')+r.tip)}">${L('ข้อมูลเปลี่ยน','Data changed')}</span>`:''}${r.sk.length?` <span class="pill q8-x" data-r20-skip title="${esc(L('Sales Manager แก้ได้เฉพาะ ','A Sales Manager edits only ')+my.map(r20ChN).join(', '))}">${L('ข้าม ','skipped ')}${r.sk.map(r20ChN).join(', ')}</span>`:''}</td>
  <td class="num">${r.k?n(r.k.stk):'—'}</td>${R20_CH.map(c=>`<td class="num r20-rem">${r.k?n(r20Rem(r.k,c)):'—'}</td><td class="num r20-nwc" data-r20-c="${c}">${cell(r,c)}</td>`).join('')}<td class="num"><b>${r.c?n(r.c.tot):'—'}</b></td>
  <td data-r20-chk>${r.st==='nf'?`<span class="pill q8-r r10-st" data-r10-st="fix">❌ ${L('ไม่พบ SKU','SKU not found')}</span>`:r20Tags(r.c)}</td><td>${r.st==='over'?`<select class="r20-why${r.why?'':' err'}" data-r20-iwhy="${esc(r.sku)}" aria-label="${L('เหตุผล','Reason')} ${esc(r.sku)}"><option value="">${L('— เลือกเหตุผล —','— pick a reason —')}</option>${R20_WHY.map(w=>`<option value="${w[0]}" ${r.why===w[0]?'selected':''}>${esc(L(w[1],w[2]))}</option>`).join('')}</select>`:''}</td></tr>`;
 const sk=Object.entries(R.skip);
 showModal(`<div class="r20i" data-r20-review><div class="r20i-h"><div class="between"><h2>${L('ตรวจก่อนนำเข้า','Check before import')} · ${esc(R.file)} · <span class="q8-ch">Export ${L('โดย','by')} ${esc(P.byName||P.by||'—')} ${P.at?esc(new Date(P.at).toLocaleString('th-TH',{dateStyle:'short',timeStyle:'short'})):''} · ${L('รอบ','cycle')} ${esc(r20Mon(P.cycle))}</span></h2><button type="button" data-r20-i="cancel" aria-label="${t('close')}">×</button></div>
  <div class="q8-chips" data-r20-ichips>${chips.map(c=>`<button type="button" class="q8-chip${R.f===c[0]?' on':''}" data-r20-i="f" data-x="${c[0]}" data-r20-ichip="${c[0]}">${c[1]} <b>${n(cnt(c[0]))}</b></button>`).join('')}</div>
  ${sk.length?`<p class="q8-errt" data-r20-skipwarn>⚠ ${sk.map(([c,ss])=>L(`ข้าม ${r20ChN(c)} ${ss.length} SKU — Sales Manager แก้ได้เฉพาะ ${my.map(r20ChN).join(', ')}`,`Skipped ${r20ChN(c)} on ${ss.length} SKU — a Sales Manager edits only ${my.map(r20ChN).join(', ')}`)).join(' · ')}</p>`:''}
  <p class="q8-ch">${L('ตรวจใหม่กับข้อมูลปัจจุบัน (ไม่ใช้ผลตรวจในไฟล์) · ช่องว่าง / เท่ากับคงเหลือในไฟล์ = ไม่ได้แก้ → ใช้คงเหลือปัจจุบัน (สีจาง) · นำเข้าเฉพาะ ✓ และ ⚠ · ⚠ ที่ยังไม่มีเหตุผลนำเข้าได้ แต่ส่งขออนุมัติไม่ได้จนกว่าจะเลือก','Checked again with today\'s data (the file\'s checks are ignored) · blank / equal to the file\'s คงเหลือ = untouched → today\'s คงเหลือ (dimmed) · only ✓ and ⚠ are imported · ⚠ without a reason imports but cannot be sent until one is picked')}</p></div>
 <div class="r20i-b"><table class="q8-pv r20-st r20-it" data-r20-itable><thead><tr><th rowspan="2" class="r20-sku">SKU</th><th rowspan="2" class="r20-nm">${L('ชื่อสินค้า','Product')}</th><th rowspan="2" class="num">Balance Stock ${L('รวม','total')}</th>${R20_CH.map(c=>`<th colspan="2" class="q8-grp">${r20ChN(c)}</th>`).join('')}<th rowspan="2" class="num">Quota ${L('ใหม่','new')}<div class="q8-ch">${L('รวมทุก Channel','all channels')}</div></th><th rowspan="2">${L('ตรวจ','Check')}</th><th rowspan="2">${L('เหตุผล (เฉพาะ ⚠)','Reason (⚠ only)')}</th></tr>
  <tr>${R20_CH.map(()=>`<th class="num">${L('คงเหลือ','Left')}</th><th class="num r20-nwh">${L('ใหม่','New')}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(tr).join(''):`<tr><td colspan="14" class="empty">${L('ไม่มีรายการ','Nothing here')}</td></tr>`}</tbody></table></div>
 <div class="r20i-f"><div>${hasD?`<span class="r20-mode" data-r20-mode>${L('มีชุดร่างของรอบนี้อยู่แล้ว','A draft set for this cycle exists')} (${esc(d.id)} · ${n(d.ids.length)} SKU): <label><input type="radio" name="r20mode" value="merge" ${R.mode!=='replace'?'checked':''}> ${L('รวมเข้าชุดเดิม (SKU ซ้ำใช้ค่าจากไฟล์)','Merge into it (a repeated SKU takes the file value)')}</label> <label><input type="radio" name="r20mode" value="replace" ${R.mode==='replace'?'checked':''}> ${L('แทนที่','Replace')}</label></span>`:''}</div>
  <div class="q8-btns"><button type="button" data-r20-i="dl">⤓ ${L('ดาวน์โหลดผลตรวจ','Download the check')}</button><button type="button" data-r20-i="cancel">${L('ยกเลิก','Cancel')}</button><button type="button" class="primary" data-r20-i="go" data-r20-go="${imp}" ${imp?'':'disabled'}>${L('นำเข้าเป็นชุดร่าง','Import as a draft set')} (${n(imp)} SKU)</button></div></div></div>`,'r20imp')}
function r20ImpAct(a,x){const R=R20.imp;const m=document.getElementById('modal');
 if(a==='cancel'){R20.imp=null;if(m&&m.open)m.close();return}if(!R)return;
 if(a==='f'){R.f=x;return r20Review()}
 if(a==='dl'){const rows=R.rows.map(r=>({sku:r.sku,name:r.name,bal:r.k?r.k.stk:r.f.bal,rem:r.k?Object.fromEntries(R20_CH.map(c=>[c,r20Rem(r.k,c)])):r.f.rem,lu:r.k?Object.fromEntries(R20_CH.map(c=>[c,r20X(r.k,c).lu])):{},
   nw:Object.fromEntries(R20_CH.filter(c=>!r20Blank(r.f.raw[c])&&!(Number.isFinite(r20Num(r.f.raw[c]))&&r20Num(r.f.raw[c])===r.f.rem[c])).map(c=>[c,r.f.raw[c]])),   // C4: blanks stay blank
   n:r.st==='nf'?'❌ ไม่พบ SKU':r20Txt(r.c)+(r.chg?' · ข้อมูลเปลี่ยน ('+r.tip+')':'')+(r.sk.length?' · ข้าม '+r.sk.map(r20ChX).join(', '):'')}));
  const name=`Quota_Check_${R.meta.cycle}_${r20Stamp()}.xlsx`;r20Dl(r20Book(rows,{cycle:R.meta.cycle,by:cr7Uid(),byName:r20Who(),at:Date.now()},true),name);toast(L('ดาวน์โหลดผลตรวจแล้ว · ','Check downloaded · ')+name);return}
 if(a==='go'){const r=r20DoImport();if(!r.ok)return toast(r.error);if(m&&m.open)m.close();toast(L(`นำเข้า ${r.n} SKU เป็นชุดร่าง ${r.id} แล้ว`,`Imported ${r.n} SKU into draft set ${r.id}`));render();try{scrollTo(0,0)}catch(e){}}}
function r20DoImport(){const R=R20.imp;if(!R)return{ok:false,error:t('required')};const imp=R.rows.filter(r=>(r.st==='ok'||r.st==='over')&&r.k);if(!imp.length)return{ok:false,error:L('ไม่มี SKU ที่นำเข้าได้','No SKU to import')};
 r20Force++;try{let b=q8Draft();if(b&&(b.month||cr7CurMonth())!==R.meta.cycle)b=null;if(b&&R.mode==='replace'){b.ids=[];b.plan={}}if(!b)b=q8NewSet();const at=Date.now();
  imp.forEach(r=>{if(!b.ids.includes(r.sku))b.ids.push(r.sku);const pl=b.plan[r.sku]={mode:'same',v:{},nw:{},q20:1,on:true,why:r.why||'',imp:{file:R.file,at}};Object.entries(r.nw).forEach(([c,v])=>{if(r.k.c[c])r20SetNw(pl,r.k,c,v)});pl.on=true});
  (b.imports=b.imports||[]).push({file:R.file,by:cr7Uid(),byName:r20Who(),at,n:imp.length,size:R.size,data:R.b64||null});
  q8Sets().flatMap(s=>(s.imports||[]).map(x=>x)).sort((a,c)=>c.at-a.at).slice(3).forEach(x=>{x.data=null});   // keep the original file of the last 3 imports
  b.hist=b.hist||[];b.hist.push({at,by:cr7Uid(),act:'import',file:R.file,n:imp.length});opsAudit('cr7QmAudit','set '+b.id+' import',[],null,{file:R.file,skus:imp.length});
  Q8.cur=b.id;R20.imp=null;persist();q8Open(b,{f:'all'});return{ok:true,id:b.id,n:imp.length}}finally{r20Force--}}

/* ---------------------------------------------------------------- sample: SKU 62002 = the CR example (Balance 3,400 · left MT 1,784 · TT 963 · ECOM 853 · KOL & Affiliate 300 → 3,900 · ⚠ เกิน 500) */
const R20_SEED={MT:1784,TT:963,ECOM:853,'MARCOM/KOL':300};
function r20Seed(){if(!db||db.r20seed||typeof qpState!=='function'||!Array.isArray(db.allocations))return 0;const sku='62002';let stk=0;try{stk=workPhysicalAvailable(sku)}catch(e){return 0}if(!stk)return 0;
 const m=cr7CurMonth(),hm=cr7HoldMonth();
 ['MT','TT','ECOM'].forEach(ch=>{const S=qpState(ch,sku,true),d=R20_SEED[ch]-S.free;if(!d)return;const pid=((S.parts||[]).filter(p=>!String(p.id).startsWith('NS:')).sort((a,b)=>b.q-a.q)[0]||{}).id||qpPartners(ch)[0];if(!pid)return;
  let row=db.allocations.find(a=>a.partner===pid&&a.sku===sku&&a.status==='approved'&&(a.month||m)===m);if(!row){row={id:'AL-R20-'+pid+'-'+sku,partner:pid,sku,qty:0,status:'approved',month:m,erp:'synced',note:'v1.11.20 sample',time:Date.now()};db.allocations.push(row)}row.qty=Math.max(0,row.qty+d)});
 const K=qpState(QP_MKT,sku),dk=R20_SEED['MARCOM/KOL']-K.free;if(dk>0){db.cr7NsSeq=(db.cr7NsSeq||0)+1;cr7NsQuota().push({id:'NQ-'+String(db.cr7NsSeq).padStart(4,'0'),type:'kol',sku,qty:dk,month:hm,status:'approved',by:'planner',byRole:'planner',at:Date.now(),decidedBy:'director',decidedAt:Date.now(),note:'v1.11.20 sample'})}
 db.r20seed=1;return 1}
{const B=bind;bind=function(){B.apply(this,arguments);try{if(db&&session&&!db.r20seed&&r20Seed()){q8M=null;R20.qp.clear();persist();setTimeout(()=>{try{render()}catch(e){}},0)}}catch(e){console.warn('r20 seed',e)}}}
