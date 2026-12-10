/* ops-r4c.js — v1.11.4 · CR "Quota กองเดียว (ขาย + แถม + Tester) · หน้าการจัดส่งสินค้า Layout แบบ Sales Order" — part A (one quota pool) — loaded after ops-r4g.js
   A1 one kind of quota: channel × SKU × round · 4 channels MT · TT · ECOM · KOL & Affiliate (the pool id stays 'MARCOM/KOL', only the name changes)
      · every line of an order (ขาย · ของแถม · Tester · ตัวอย่าง) locks / takes the quota of the order's channel · MT outright + consignment = the MT pool
      · Other Channel has no quota (stock check only) · "Quota ไม่ขาย" is gone (types · tabs · tags · template · report wording)
   A2 non-sale requests: Tester MT → MT · Tester TT → TT · ของแถม of an Other store → no quota · KOL รีวิว / Affiliate (PR Box goes with its type) → KOL & Affiliate
      — the type → channel mapping is a setting (Setting · สิทธิ์และวงเงิน), so it can change without code
   A3 line types stay on the lines for reports: the Quota page's SKU panel shows used + locked by ขาย · แถม · Tester · ตัวอย่าง (MT: outright / consignment) read-only
   A4 create page: one pool per row (ขาย + แถม of the SKU against it) · summary = one pool · Other: no quota column, no borrow · borrow = next round of the same channel
      (approver = channel owner · KOL & Affiliate = Marcom Lead) · round proposal demand = used + locked of every line type in the channel
   A5 migration once: the ของแถม non-sale quota (free · locked · used) → the channels of its lines · free part → the channels by their share of the SKU
      · Other accounts' quota closed (their locked stock stays) · sale-order holds typed KOL → the channel · approved = free + locked + used stays true */
Object.assign(dict.th,{r4cKA:'KOL & Affiliate',r4cNoQ:'ไม่ใช้ Quota',r4cNoQNote:'Other Channel ไม่มี Quota — เช็กแค่ของพร้อมขาย',r4cPool:'Quota {ch}',r4ePoolNs:'KOL & Affiliate',r4ePoolCh:'Quota ช่องทาง',
 r4gFtyNote:'ขาย · แถม · Tester ใช้ Quota ช่องทางเดียวกัน — เลือกเพื่อชื่อบรรทัดในเอกสาร',trQ_sale:'Quota ช่องทาง',trQ_free:'Quota ช่องทาง',r4gQ_ch:'Quota ช่องทาง',r4cQ_none:'ไม่ใช้ Quota',
 cr7TesterQ:'— (Quota ช่องทาง)',cr7NsQuota:'Quota KOL & Affiliate',cr7NsSet:'ตั้ง Quota KOL & Affiliate',cr7NsQuotaAudit:'Quota KOL & Affiliate',cr7QmTab_ns:'Quota KOL & Affiliate',q8Tab_ns:'Quota KOL & Affiliate',cr7H_nsQuota:'Quota KOL & Affiliate',
 cr7NsNone:'ยังไม่มี Quota KOL & Affiliate เดือนนี้',cr7NsShort:'Quota ช่องทางไม่พอ → ปรับจำนวน · ขอยืมรอบหน้า',r4bNoTesterQ:'Tester ใช้ Quota ช่องทาง (MT / TT) — ที่นี่ตั้งได้เฉพาะ KOL & Affiliate',
 r4cMapH:'ประเภทบรรทัด → ช่องทาง Quota (ส่งของไม่คิดเงิน)',r4cMapNote:'Tester MT → MT · Tester TT → TT · ของแถมของ Other → ไม่ใช้ Quota · PR Box ไปตามประเภทของคำขอ',r4cMapSave:'บันทึก Mapping',r4cMapSaved:'บันทึก Mapping แล้ว',
 r4cUsedH:'ใช้แล้ว + ล็อก แยกตามประเภทบรรทัด (อ่านอย่างเดียว)',r4cT_sale:'ขาย',r4cT_gift:'แถม',r4cT_tester:'Tester',r4cT_sample:'ตัวอย่าง',r4cT_kol:'KOL / Affiliate',r4cOut:'MT ขายขาด',r4cCon:'MT ฝากขาย',r4cEvMap:'ตั้ง Mapping ประเภท → ช่องทาง'});
Object.assign(dict.en,{r4cKA:'KOL & Affiliate',r4cNoQ:'No quota',r4cNoQNote:'Other Channel has no quota — stock check only',r4cPool:'Quota {ch}',r4ePoolNs:'KOL & Affiliate',r4ePoolCh:'Channel quota',
 r4gFtyNote:'Sale · free · Tester use the same channel quota — this only names the document line',trQ_sale:'Channel quota',trQ_free:'Channel quota',r4gQ_ch:'Channel quota',r4cQ_none:'No quota',
 cr7TesterQ:'— (channel quota)',cr7NsQuota:'KOL & Affiliate quota',cr7NsSet:'Set KOL & Affiliate quota',cr7NsQuotaAudit:'KOL & Affiliate quota',cr7QmTab_ns:'KOL & Affiliate quota',q8Tab_ns:'KOL & Affiliate quota',cr7H_nsQuota:'KOL & Affiliate quota',
 cr7NsNone:'No KOL & Affiliate quota this month yet',cr7NsShort:'Channel quota short → change the qty · borrow from next round',r4bNoTesterQ:'Testers use the channel quota (MT / TT) — only KOL & Affiliate is set here',
 r4cMapH:'Line type → quota channel (free goods)',r4cMapNote:'Tester MT → MT · Tester TT → TT · free goods of Other → no quota · PR Box follows its request type',r4cMapSave:'Save the mapping',r4cMapSaved:'Mapping saved',
 r4cUsedH:'Used + locked by line type (read-only)',r4cT_sale:'Sale',r4cT_gift:'Free',r4cT_tester:'Tester',r4cT_sample:'Sample',r4cT_kol:'KOL / Affiliate',r4cOut:'MT outright',r4cCon:'MT consignment',r4cEvMap:'Type → channel mapping set'});
/* the remaining "Quota ไม่ขาย" wording of older dict entries (check sentences etc.) → the channel quota */
['th','en'].forEach(lg=>Object.keys(dict[lg]).forEach(k=>{const v=dict[lg][k];if(typeof v!=='string')return;if(lg==='th'&&v.includes('Quota ไม่ขาย'))dict[lg][k]=v.split('Quota ไม่ขาย').join('Quota ช่องทาง');
 if(lg==='en'&&/non-sale quota/i.test(v))dict[lg][k]=v.replace(/non-sale quota/gi,'channel quota');if(v.includes('MARCOM/KOL'))dict[lg][k]=dict[lg][k].split('MARCOM/KOL').join('KOL & Affiliate')}));

/* ---------------------------------------------------------------- A1 / A2 · which pool */
const R4C_CH=['MT','TT','ECOM',QP_MKT];
function r4cChName(ch){return ch===QP_MKT?t('r4cKA'):ch||t('r4cNoQ')}
function r4cMap(){const s=r4Set();if(!s.nsMap||typeof s.nsMap!=='object')s.nsMap={kol:QP_MKT,affiliate:QP_MKT};return s.nsMap}
/** the pool of a non-sale request type (store = the request's partner) */
function r4cNsPool(type,pid){if(type==='kol'||type==='affiliate'){const m=r4cMap()[type];return R4C_CH.includes(m)?m:QP_MKT}if(type==='testerMT')return'MT';if(type==='testerTT')return'TT';const c=qpCh(pid);return c===QP_MKT?null:c}
qpNsCh=function(h){const ty=h.nonsaleType;if((ty==='kol'||ty==='affiliate')&&!h.r4cSale)return r4cNsPool(ty,h.partner);const c=qpCh(h.partner);return c===QP_MKT&&ty!=='kol'&&ty!=='affiliate'?null:c};
qpChOf=function(o){if(!o)return null;if(cr7IsNs(o))return r4cNsPool(o.nsType,o.partner);const c=qpCh(o.partner);return c===QP_MKT?QP_MKT:c};
QP_NS.MT=[];QP_NS.TT=[];QP_NS.ECOM=[];QP_NS[QP_MKT]=['kol','affiliate'];
{const i=R4B_NSQ.indexOf('gift');if(i>=0)R4B_NSQ.splice(i,1)}   // the ของแถม non-sale quota type is gone
r4bQType=function(){return null};   // sale orders: every free line stays in the channel pool (hold + Submit check)
/** an order without a channel pool (Other Channel · ของแถม of an Other store) checks stock only */
function r4cNoQuota(o){return!!o&&!qpChOf(o)}
{const B=cr7QuotaFree;cr7QuotaFree=function(o,sku){if(r4cNoQuota(o))return 1e9;return B.apply(this,arguments)}}
{const B=cr7NsFree;cr7NsFree=function(o,sku){if(r4cNoQuota(o))return 1e9;return B.apply(this,arguments)}}
{const B=orderQuota;orderQuota=function(o){const rows=B.apply(this,arguments);if(!r4cNoQuota(o))return rows;return rows.map(r=>Object.assign({},r,{short:0,pass:r.actualPass!==false,noQuota:true}))}}
/* a free line of a sale order keeps its type for reports (h.freeType) but never routes to KOL & Affiliate */
{const B=cr7Hold;cr7Hold=function(o){const made=B.apply(this,arguments)||[];if(o&&!cr7IsNs(o))made.forEach(h=>{if(h.kind==='nonsale'){h.r4cSale=true;if(h.nonsaleType==='kol'||h.nonsaleType==='affiliate'||h.nonsaleType==='gift')h.nonsaleType='gift'}});return made}}
/* the round proposal: demand = used + locked of every line type of the channel (ขาย · แถม · Tester · ตัวอย่าง now sit in the channel pool) */
r4bPropose=function(month){const cur=cr7HoldMonth(),skus=new Set(),rows=[];(db.allocations||[]).forEach(a=>{if(a.status==='approved'&&(a.month||cur)===cur)skus.add(a.sku)});
 skus.forEach(sku=>{const dem={};let tot=0;R4B_SMCH.forEach(ch=>{const S=r4bQpB(ch,sku);const d=Math.max(0,S.approved,S.used+S.locked);if(d>0){dem[ch]=d;tot+=d}});if(!tot)return;const cap=cr7CyCap(sku,month);
  Object.entries(dem).forEach(([ch,d])=>{const S=r4bQpB(ch,sku),share=Math.floor(cap*d/tot),loans=r4Borrows().filter(b=>b.sku===sku&&r4bPoolOf(b)===ch&&b.next===month&&['approved','pending'].includes(b.status)).reduce((s,b)=>s+b.qty,0),
   carry=Math.max(0,qpState(ch,sku).free),q=Math.max(0,Math.min(d,share)-loans-carry),pid=r4bPoolPid(ch);if(pid)rows.push({partner:pid,sku,qty:q,r4:{demand:d,runAll:S.used+S.locked,share,loans,carry}})})});
 return rows};
/* borrow: from the next round of the order's own channel · approver = the channel owner (KOL & Affiliate → Marcom Lead) · Other has nothing to borrow */
{const B=r4BorrowAsk;r4BorrowAsk=function(o){if(r4cNoQuota(o))return{ok:false,error:'r4BorrowNone'};const r=B.apply(this,arguments);if(r&&r.ok&&r.borrows){const ch=qpChOf(o);r.borrows.forEach(b=>{b.pool=ch;b.approver=ch===QP_MKT?'lead':'mgr'});persist()}return r}}

/* ---------------------------------------------------------------- A5 · migration (once) */
function r4cMigrate(fresh){if(!db||db.r4cMig)return;const log=[],cur=cr7HoldMonth();
 // 1 · sale-order holds typed KOL / Affiliate / ของแถม → the channel (type kept in freeType)
 cr7Holds().forEach(h=>{if(h.kind!=='nonsale')return;const o=cr7OrderById(h.orderId);if(o&&!cr7IsNs(o)){h.r4cSale=true;if(['kol','affiliate','gift'].includes(h.nonsaleType)){if(!h.freeType)h.freeType=h.nonsaleType==='gift'?'gift':'kol';h.nonsaleType='gift'}}});
 // 2 · the ของแถม non-sale quota → the channels: held part by the channel of each line · free part by the channel's share of the SKU (a seed made in this same run has no free part to keep)
 cr7NsQuota().filter(q=>q.type==='gift'&&q.status==='approved'&&q.qty>0).forEach(q=>{const held={};cr7Holds().forEach(h=>{if(h.kind!=='nonsale'||h.sku!==q.sku||h.state==='released'||h.nonsaleType!=='gift')return;const ch=qpNsCh(h);if(!ch||!R4C_CH.includes(ch))return;
   const m=h.month||cr7MonthOf&&cr7MonthOf(h.at)||cur;if(m!==q.month&&!(q.month===cur&&!h.month))return;held[ch]=(held[ch]||0)+h.qty});
  let left=q.qty-Object.values(held).reduce((s,v)=>s+v,0);const add=Object.assign({},held),seed=fresh&&/R4b seed/.test(q.note||'');
  if(left>0&&!seed){const w={};let tot=0;['MT','TT','ECOM'].forEach(ch=>{const a=(db.allocations||[]).filter(x=>x.sku===q.sku&&x.status==='approved'&&(x.month||cur)===q.month&&qpCh(x.partner)===ch).reduce((s,x)=>s+x.qty,0);w[ch]=a;tot+=a});
   if(!tot)w.MT=tot=1;let given=0;const chs=Object.keys(w).filter(c=>w[c]>0);chs.forEach((ch,i)=>{const v=i===chs.length-1?left-given:Math.floor(left*w[ch]/tot);given+=v;if(v>0)add[ch]=(add[ch]||0)+v})}
  Object.entries(add).forEach(([ch,v])=>{if(!(v>0))return;const pid=ch===QP_MKT?null:r4bPoolPid(ch);if(!pid)return;db.allocations=db.allocations||[];
   db.allocations.push({id:'AL-'+q.id+'-'+ch,partner:pid,sku:q.sku,qty:v,status:'approved',month:q.month,erp:'synced',note:'R4c · ของแถม → '+ch,time:Date.now()});log.push(q.id+'→'+ch+':'+v)});
  q.status='migrated';q.migratedTo=Object.keys(add).join(',')||'-'});
 // 3 · Other accounts: quota closed (their locked stock stays)
 (db.allocations||[]).forEach(a=>{if(a.status==='approved'&&!qpCh(a.partner)){a.status='closed';a.closedBy='R4c · Other ไม่มี Quota';log.push('close '+a.id)}});
 // 4 · borrows: the order's channel · Other borrows closed
 r4Borrows().forEach(b=>{const o=cr7OrderById(b.orderId);if(!o)return;const ch=qpChOf(o);if(!ch){if(b.status==='pending'){b.status='closed';log.push('borrow '+b.id+' closed')}return}if(b.pool!==ch){b.pool=ch;b.approver=ch===QP_MKT?'lead':'mgr'}});
 db.r4cMig={at:Date.now(),fresh:!!fresh,log};persist()}
/** Other Channel never holds quota: any approved row made later for an Other account (seed · import · old screen) is closed as well */
function r4cCloseOther(){let k=0;(db.allocations||[]).forEach(a=>{if(a.status==='approved'&&a.partner&&!qpCh(a.partner)){a.status='closed';a.closedBy='R4c · Other ไม่มี Quota';k++}});return k}
let r4cBusy=false;{const B=cr7QuotaSweep;cr7QuotaSweep=function(){const fresh=!!db&&!db.r4bMig;const r=B.apply(this,arguments);if(db&&!r4cBusy){r4cBusy=true;try{if(!db.r4cMig)r4cMigrate(fresh);if(r4cCloseOther())persist()}catch(e){console.warn('r4c mig',e)}finally{r4cBusy=false}}return r}}

/* ---------------------------------------------------------------- A4 · the create page: one pool per row · Other without quota · one-pool summary */
r4gPools=function(){if(R4E.card==='ns'){const ty=R4E.ns.type||'';const f=r4cNsPool(ty,R4E.pid);return{s:null,f}}const p=r4eCust(),s=p?qpCh(p.id):null;return{s,f:s}};
r4eSumHTML=function(calc){const c=r4eCase(),why=r4eWhy(calc),S=r4Set(),P=r4gPools(),pool=P.s||P.f;let free=0,lock=0,stock=0;
 Object.entries(calc.needQ).forEach(([k,q])=>{const f=calc.freeQ[k];if(f!=null)free+=f;lock+=q});Object.values(calc.needS).forEach(q=>{stock+=q});
 const px=r4eProxy(),one=R4E.card==='mtCon'&&c===1,lbl=px?(one?t('r4bProxySo'):t('r4ProxyBtn')):t('r4eSubmit');
 const ql=pool?`<span data-r4e-pch="${lock}" data-r4c-pool="${esc(pool)}">${tp('r4cPool',{ch:esc(r4cChName(pool))})}: ${L('ว่าง','free')} ${n(free)} → ${L('ล็อก','lock')} <b>${n(lock)}</b></span>`:`<span data-r4e-pch="0" data-r4c-pool="">${t('r4cNoQNote')}</span>`;
 return`<div class="r4e-sum" role="complementary" data-r4e-sum><h2>${t('r4eSum')}</h2><dl><dt>${t('r4eCase')}</dt><dd data-r4e-case="${c}"><b>Case ${c}</b> · ${c===1?L('ขาย + แถม','sale + free'):L('ไม่มีของขาย','no sale lines')}</dd>
 <dt>${t('r4eDoc')}</dt><dd data-r4e-doc>${esc(r4eDoc(c))}</dd><dt>${t('r4eChain')}</dt><dd data-r4e-chain>${r4eChain(c)}${px?`<small>${t('r4eProxyNote')}</small>`:''}</dd>
 <dt>${t('r4eAfterSub')}</dt><dd>${ql}<br><span data-r4e-stk="${stock}">${t('r4eStockLock')}: <b>${n(stock)}</b></span><br><span data-r4e-age>${t('r4eLockAge')}: <b>${S.lockDays?tp('r4eBizDays',{n:S.lockDays}):t('r4eNoExp')}</b></span></dd></dl>
 ${why?`<p class="r4e-why" data-r4e-why>${esc(why)}</p>`:''}<div class="r4e-sumbtn"><button type="button" class="primary" data-c5-keep data-r4e-submit ${why?'disabled':''} title="${esc(why)}">${esc(lbl)}</button><button type="button" data-r4e-save>${t('r4eSave')}</button></div></div>`};
/* the document tag of each line: the channel quota · KOL & Affiliate · no quota (Other) */
{const B=trApply;trApply=function(M,o){const r=B.apply(this,arguments);try{const ch=qpChOf(o),k=!ch?'r4cQ_none':ch===QP_MKT?'r4cQ_ka':'r4gQ_ch';(M.lines||[]).forEach(l=>{if(l.kindKey!=='trK_min'||cr7IsNs(o))l.quotaKey=k})}catch(e){console.warn('r4c tag',e)}return r}}
dict.th.r4cQ_ka='Quota KOL & Affiliate';dict.en.r4cQ_ka='KOL & Affiliate quota';

/* ---------------------------------------------------------------- A3 · used + locked by line type (Quota page · SKU panel · read-only) */
function r4cUsedBy(sku){const T=['sale','gift','tester','sample','kol'],R={};R4C_CH.forEach(ch=>{R[ch]={};T.forEach(x=>R[ch][x]=0);R[ch].out=0;R[ch].con=0});
 cr7Holds().forEach(h=>{if(h.sku!==sku||!['locked','used'].includes(h.state))return;const ch=h.kind==='nonsale'?qpNsCh(h):qpCh(h.partner);if(!R[ch])return;
  const ty=h.kind!=='nonsale'?'sale':(h.nonsaleType==='kol'||h.nonsaleType==='affiliate')&&!h.r4cSale?'kol':['gift','sample','tester'].includes(h.freeType)?h.freeType:'tester';R[ch][ty]+=h.qty;
  if(ch==='MT'){const o=cr7OrderById(h.orderId);if(o&&cr7Kind(o)==='mt-consign')R[ch].con+=h.qty;else R[ch].out+=h.qty}});return R}
function r4cUsedHTML(sku){const R=r4cUsedBy(sku),T=['sale','gift','tester','sample','kol'];
 return`<details class="r4c-used" data-r4c-used><summary>${t('r4cUsedH')}</summary><div class="tablewrap"><table><thead><tr><th>${L('ช่องทาง','Channel')}</th>${T.map(x=>`<th class="num">${t('r4cT_'+x)}</th>`).join('')}</tr></thead><tbody>${R4C_CH.map(ch=>`<tr data-r4c-uch="${esc(ch)}"><td>${esc(r4cChName(ch))}${ch==='MT'?`<small>${t('r4cOut')} ${n(R[ch].out)} · ${t('r4cCon')} ${n(R[ch].con)}</small>`:''}</td>${T.map(x=>`<td class="num">${n(R[ch][x])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`}
{const B=q8Detail;q8Detail=function(k){let h=B.apply(this,arguments);try{const sku=k&&k.sku;if(typeof h==='string'&&sku&&h.includes('<div class="q8-btns">'))h=h.replace('<div class="q8-btns">',r4cUsedHTML(sku)+'<div class="q8-btns">')}catch(e){console.warn('r4c used',e)}return h}}

/* ---------------------------------------------------------------- A2 · Setting: line type → channel */
{const B=r4RoleMatrix;r4RoleMatrix=function(){const h=B.apply(this,arguments),M=r4cMap(),can=r4Root()||fuCan('approval.settings'),dis=can?'':'disabled';
 const row=(k,lb)=>`<label>${lb}<select data-r4c-map="${k}" ${dis}>${R4C_CH.map(ch=>`<option value="${esc(ch)}" ${M[k]===ch?'selected':''}>${esc(r4cChName(ch))}</option>`).join('')}</select></label>`;
 return h+`<fieldset class="r4c-map" data-r4c-mapbox><legend>${t('r4cMapH')}</legend><div class="formgrid">${row('kol',L('KOL รีวิว','KOL review'))}${row('affiliate','Affiliate')}</div><p class="small muted">${t('r4cMapNote')}</p>${can?`<button type="button" data-r4c-map-save>${t('r4cMapSave')}</button>`:''}</fieldset>`}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-r4c-map-save]');if(!b||!session)return;e.preventDefault();if(!(r4Root()||fuCan('approval.settings')))return toast(t('denied'));
 const M=r4cMap(),old=JSON.stringify(M);document.querySelectorAll('[data-r4c-map]').forEach(s=>{if(R4C_CH.includes(s.value))M[s.dataset.r4cMap]=s.value});
 (db.logs=db.logs||[]).push({at:Date.now(),by:cr7Uid(),role:session.role,event:'r4cMap',note:old+' → '+JSON.stringify(M)});persist();render();toast(t('r4cMapSaved'))},true);

/* ---------------------------------------------------------------- wording left in the page (older templates) */
function r4cWords(root){if(!root||!root.querySelectorAll)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let x;const hits=[];while((x=w.nextNode()))if(x.nodeValue.includes('Quota ไม่ขาย')||x.nodeValue.includes('MARCOM/KOL'))hits.push(x);
 hits.forEach(x=>{x.nodeValue=x.nodeValue.split('Quota ไม่ขาย').join('Quota ช่องทาง').split('MARCOM/KOL').join('KOL & Affiliate')});
 root.querySelectorAll('option,[title]').forEach(el=>{if(el.title&&/Quota ไม่ขาย|MARCOM\/KOL/.test(el.title))el.title=el.title.split('Quota ไม่ขาย').join('Quota ช่องทาง').split('MARCOM/KOL').join('KOL & Affiliate')})}
{const B=render;render=function(){const r=B.apply(this,arguments);try{r4cWords(document.body)}catch(e){}return r}}
if(typeof HP!=='undefined'&&HP.allocation){HP.allocation[0][0]='Quota กองเดียวต่อช่องทาง: MT · TT · ECOM · KOL & Affiliate — ทุกบรรทัดของออเดอร์ (ขาย · แถม · Tester · ตัวอย่าง) ใช้ Quota ช่องทางของออเดอร์ · MT ขายขาด + ฝากขาย ใช้กอง MT · Other Channel ไม่มี Quota (เช็กแค่ของ)';
 HP.allocation[1][0]='One quota pool per channel: MT · TT · ECOM · KOL & Affiliate — every line of an order (sale · free · Tester · sample) uses the order\'s channel pool · MT outright + consignment share MT · Other Channel has no quota (stock only)'}

/* ---------------------------------------------------------------- A4 · Other Channel: the check and the grid show stock only */
{const B=cr7CheckRows;cr7CheckRows=function(o){const rows=B.apply(this,arguments);if(!r4cNoQuota(o))return rows;return rows.map(r=>Object.assign({},r,{quota:null,pool:null,noQuota:true}))}}
{const B=r4gGrid;r4gGrid=function(calc){let h=B.apply(this,arguments);const P=r4gPools();if(P.s||P.f)return h;
 return h.replace(`<th>${t('r4gQS')}</th>`,`<th data-r4c-noq>${t('r4gStk')}</th>`).replace(/<span data-r4e-q="[^"]*" data-free="null" data-after="null">[\s\S]*?<\/span>/g,'')
  .replace(/<small class="r4e-pool">[^<]*<\/small>/g,`<small class="r4e-pool">${t('r4cNoQ')}</small>`).replace(/<span class="muted">—<\/span>/g,'')}}
/* the Excel template: the 4 channels (KOL & Affiliate rows are this round's, read-only on import) */
if(typeof qmXlsRows==='function'){const B=qmXlsRows;qmXlsRows=function(){const r=B.apply(this,arguments);try{const nm=s=>{try{return sqSkuName(s)||s}catch{return s}},skus=new Set();
 cr7NsQuota().forEach(q=>{if((q.type==='kol'||q.type==='affiliate')&&q.status==='approved')skus.add(q.sku)});cr7Holds().forEach(h=>{if(h.kind==='nonsale'&&qpNsCh(h)===QP_MKT)skus.add(h.sku)});
 [...skus].sort().forEach(sku=>{const S=qpState(QP_MKT,sku);if(!S.approved&&!S.used&&!S.locked)return;r.A.push({Month:r.cur,Channel:t('r4cKA'),SKU:sku,Product:nm(sku),Quota:S.approved,Used:S.used,Locked:S.locked+S.reserved,Free:S.free,'New Quota':S.approved})})}catch(e){console.warn('r4c xls',e)}return r}}

/* ---------------------------------------------------------------- A7 · Supply keeps the quota it had before R4c
   The Supply feed reads Ops allocations of its planning month as sell-in quota per account. R4c moves the gift budget into a channel
   account and closes Other quota — right for Ops pools, wrong for Supply's sell-in view (CR-01 anchors must not move). So in the feed:
   rows added by the R4c move do not count · rows closed by R4c still count. Ops pools are unchanged. */
const r4cAdded=a=>/^R4c · ของแถม/.test(a.note||''),r4cClosed=a=>a.status==='closed'&&/^R4c/.test(a.closedBy||'');
const r4cSupAppr=a=>(a.status==='approved'&&!r4cAdded(a))||r4cClosed(a);
if(typeof feedIndex==='function'){
 feedIndex=function(){const key=(db.opsRevision||0)+':'+db.allocations.length+':'+Object.keys(db.quotaOpening||{}).length+':r4c'+(db.allocations||[]).filter(r4cClosed).length;if(key===feedIdxKey&&feedIdx)return feedIdx;
  const appr={};db.allocations.forEach(a=>{if(r4cSupAppr(a)&&feedOpsMonth(a)){const k=a.partner+'|'+a.sku;appr[k]=(appr[k]||0)+a.qty}});
  const bySku={};Object.entries(db.quotaOpening||{}).forEach(([k,q])=>{const sku=k.split('|')[1];bySku[sku]=(bySku[sku]||0)+Math.min(q,appr[k]||0)});
  feedIdxKey=key;feedIdx={appr,bySku};return feedIdx};
 const adj=(f,pid)=>(db.allocations||[]).filter(a=>f(a)&&(!pid||a.partner===pid.p&&a.sku===pid.s)&&feedOpsMonth(a));
 {const B=quotaFor;quotaFor=function(pid,sku){const v=B.apply(this,arguments);if(!(typeof feedOn==='function'&&feedOn()))return v;
  const m=adj(a=>a.partner===pid&&a.sku===sku,null);return v-m.filter(a=>a.status==='approved'&&r4cAdded(a)).reduce((s,a)=>s+a.qty,0)+m.filter(r4cClosed).reduce((s,a)=>s+a.qty,0)}}
 {const B=used;used=function(sku){const v=B.apply(this,arguments);if(!(typeof feedOn==='function'&&feedOn()))return v;
  const m=adj(a=>a.sku===sku,null);return v-m.filter(a=>a.status==='approved'&&r4cAdded(a)).reduce((s,a)=>s+a.qty,0)+m.filter(r4cClosed).reduce((s,a)=>s+a.qty,0)}}
}
