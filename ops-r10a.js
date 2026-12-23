/* ops-r10a.js — v1.11.10 · CR "Online ข้อยกเว้น · ชื่อ Tester · จัดการ Stock เป็น Phase 2 · ชุดจัดสรร Quota · ขอยืม Stock" — parts A · B · C
   (asked 10 Dec 2026 as "v1.11.9 · รวม v1.11.10"; 1.11.9 was already the รอฉันทำ notice, so this CR ships as 1.11.10).
   A · Online exception: the button says what it does (ตรวจแล้ว · สร้าง SO) · the card names the step, the role and the exception reasons · the fields behind a
       reason are highlighted · Online and consignment Case 1 skip Stage 3 (stepper "ข้าม", the demo mover goes 2 → 4).
   B · free-of-charge panels: the type goes after the name once ("Name (Tester)") · Case 2 head = document value + "ไม่ใช่ยอดขาย" · VAT label = the lines'
       rate · code column = SKU link, product column = barcode + name · Quota tag on its own line · flow chip "ไม่คิดเงิน · Tester / KOL" · one Case wording ·
       attachments of a free-of-charge order are a "ใบขอเบิก" (no made-up PO file).
   C · จัดการ Stock is Phase 2: tag in the menu (under จัดการ Quota) and on the page title · its work is not counted on Home.
   Layout and words only, plus the Stage-3 skip of the demo mover; locks, Quota cuts, prices and the document calls are the ones already there. Loaded after ops-r9m.js. */
Object.assign(dict.th,{cr7OnlineOkBtn:'ตรวจแล้ว · สร้าง SO',cr7G6_addr:'ที่อยู่ไม่ครบ',cr7G6_big:'ยอดเกินเกณฑ์',cr7G6_new:'ยอดเกินเกณฑ์',cr7G6_short:'Quota ECOM ไม่พอ',cr7G6_price:'ราคาไม่ตรง Platform',cr7G6_sku:'SKU จับคู่ไม่ได้',
 r10G6T_addr:'ที่อยู่ / เบอร์โทรไม่ครบ',r10G6T_big:'ยอดเกิน 20,000 บาท',r10G6T_new:'ลูกค้าใหม่ ยอดเกิน 5,000 บาท',r10G6T_short:'Quota ECOM ว่างไม่พอ — Submit ไม่ผ่าน',r10G6T_price:'ราคาในออเดอร์ไม่ตรงราคาบน Platform',r10G6T_sku:'มีรายการจาก Platform ที่จับคู่ SKU ไม่ได้',
 r10Exc:'⚑ ข้อยกเว้น: {r}',r10M_onso:'ตรวจแล้ว · สร้าง SO = ยืนยันข้อยกเว้นแล้ว ระบบสร้าง Sales Order ทันทีและส่งให้คลังจัดส่ง · Invoice บัญชีออกภายหลังเป็นชุด',
 r10StepExc:'ตรวจข้อยกเว้น',r10WhoEcom:'Admin ECOM',r10DoExc:'ตรวจช่องที่ไฮไลต์ แล้วกด "{b}"',r10Skip:'ข้าม',r10SkipTip:'Flow นี้สร้างเอกสารตั้งแต่ตรวจออเดอร์',r10Why:'เหตุผล',
 r8pCase1:'Case 1 · ขาย + แถม',r8pCase1s:'Case 1 · ขาย + แถม',r8pCase2:'Case 2 · แถมอย่างเดียว',r6iCs_1:'Case 1 · ขาย + แถม',r6iCs_2:'Case 2 · แถมอย่างเดียว',
 r7pF_ns:'ไม่คิดเงิน',r10Ns_tester:'ไม่คิดเงิน · Tester',r10Ns_kol:'ไม่คิดเงิน · KOL',r10Ns_affiliate:'ไม่คิดเงิน · KOL',r10Ns_gift:'ไม่คิดเงิน · ของแถม',r10Ns_sample:'ไม่คิดเงิน · ตัวอย่าง',
 r10DocVal:'มูลค่าเอกสาร',r10NotSale:'ไม่ใช่ยอดขาย',r10NotSaleTip:'สินค้าไม่คิดเงิน · มูลค่าตามราคาอ้างอิงในเอกสาร ไม่นับเป็นยอดขาย',r10Vat:'VAT {r}%',r10Req:'ใบขอเบิก',
 r10Ph2Tip:'ใช้ดูข้อมูลประกอบ · รอบขึ้นระบบแรกใช้หน้า จัดการ Quota เป็นหลัก'});
Object.assign(dict.en,{cr7OnlineOkBtn:'Checked · create SO',cr7G6_addr:'Incomplete address',cr7G6_big:'Over the limit',cr7G6_new:'Over the limit',cr7G6_short:'ECOM Quota short',cr7G6_price:'Price differs from the platform',cr7G6_sku:'SKU not matched',
 r10G6T_addr:'Address / phone incomplete',r10G6T_big:'Over THB 20,000',r10G6T_new:'New customer over THB 5,000',r10G6T_short:'ECOM Quota free is short — Submit did not pass',r10G6T_price:'The order price differs from the platform price',r10G6T_sku:'A platform item has no matching SKU',
 r10Exc:'⚑ Exception: {r}',r10M_onso:'Checked · create SO = the exception is confirmed; the system creates the Sales Order at once and sends it to the warehouse · Accounting issues the invoices later in a batch',
 r10StepExc:'Check the exception',r10WhoEcom:'Admin ECOM',r10DoExc:'check the highlighted fields, then press "{b}"',r10Skip:'skipped',r10SkipTip:'This flow makes its document at the order check',r10Why:'Reason',
 r8pCase1:'Case 1 · sale + free',r8pCase1s:'Case 1 · sale + free',r8pCase2:'Case 2 · free only',r6iCs_1:'Case 1 · sale + free',r6iCs_2:'Case 2 · free only',
 r7pF_ns:'Free of charge',r10Ns_tester:'Free of charge · Tester',r10Ns_kol:'Free of charge · KOL',r10Ns_affiliate:'Free of charge · KOL',r10Ns_gift:'Free of charge · gift',r10Ns_sample:'Free of charge · sample',
 r10DocVal:'Document value',r10NotSale:'not a sale',r10NotSaleTip:'Free goods · valued at the reference price of the document, not counted as sales',r10Vat:'VAT {r}%',r10Req:'Issue request',
 r10Ph2Tip:'For reference · the first go-live uses the Quota page'});

/* ---------------------------------------------------------------- helpers */
const r10Online=o=>!!o&&(typeof cr7IsOnline==='function'?cr7IsOnline(o):cr7Kind(o)==='online');
const r10Skip3=o=>!!o&&(r10Online(o)||(typeof r4bOneStep==='function'&&r4bOneStep(o)));
function r10Exc(o){return o&&!orderDoc(o)&&o.cr7Exception&&Array.isArray(o.cr7Exception.reasons)?o.cr7Exception.reasons.slice():[]}
function r10ExcTxt(codes){return[...new Set(codes.map(k=>t('cr7G6_'+k)))].join(' · ')}
function r10Case2(o){try{return typeof r4Case==='function'&&r4Case(o)===2}catch(e){return false}}
function r10DocNet(o){try{const M=jdModel(o);return+(M&&M.net)||0}catch(e){return 0}}
function r10NsKey(o){if(cr7Kind(o)!=='nonsale')return'';const l=getOrderLines(o).find(x=>(x.lineType||'sale')!=='sale')||getOrderLines(o)[0];let ft='tester';try{ft=typeof r4nFt==='function'?r4nFt(o,l):'tester'}catch(e){}return ft==='affiliate'?'kol':ft}

/* ---------------------------------------------------------------- A · Online exception */
{const B=cr7G6;cr7G6=function(o){const why=B.apply(this,arguments);try{
  if(r10PriceOff(o).length&&!why.includes('price'))why.push('price');
  if(r10Miss(o).length&&!why.includes('sku'))why.push('sku')}catch(e){}return why}}
/** the platform side of an Online order (from the marketplace feed): price per SKU · items that matched no SKU */
function r10PriceOff(o){const P=(o&&o.r10plat&&o.r10plat.price)||{};return getOrderLines(o).filter(l=>{const p=P[l.sku]!=null?P[l.sku]:l.platformPrice;return p!=null&&Math.abs(+p-(+l.price||0))>0.009})}
function r10Miss(o){return[...new Set([...((o&&o.r10plat&&o.r10plat.miss)||[]),...((o&&o.platformMiss)||[]).map(x=>x.sku||x),...getOrderLines(o).filter(l=>l.platformMiss).map(l=>l.sku)])]}
/* the main button of an Online exception: its meaning line */
{const B=r8pMeaning;r8pMeaning=function(o,m){if(m==='other'&&R8P.mainLbl===t('cr7OnlineOkBtn'))return t('r10M_onso');return B.apply(this,arguments)}}
{const B=r7pFoot;r7pFoot=function(o){const r=B.apply(this,arguments);try{const f=document.querySelector('#cr6Drawer [data-r8p-foot]'),m=f&&f.querySelector('[data-r7p-main]');
  if(m&&m.textContent.trim()===t('cr7OnlineOkBtn')){m.setAttribute('data-r10-onso','');f.dataset.r8pDef=t('r10M_onso');const d=f.querySelector('[data-r8p-desc] span');if(d)d.textContent=t('r10M_onso')}}catch(e){}return r}}
/* card: the exception flag · line 2 names the step, the role whose turn it is and the Case */
function r10Card(o,h){const tpl=document.createElement('template');tpl.innerHTML=h;const C=tpl.content,l1=C.querySelector('[data-r8p-l1]'),l2=C.querySelector('[data-r8p-l2]'),s=cr7Stage(o),ex=r10Exc(o);
 if(ex.length&&l1&&!l1.querySelector('[data-r10-exc]'))l1.insertAdjacentHTML('beforeend',`<span class="pill warn r10-exc" data-r10-exc="${esc(ex.join(' '))}" title="${esc(ex.map(k=>t('r10G6T_'+k)).join(' · '))}">${esc(tp('r10Exc',{r:r10ExcTxt(ex)}))}</span>`);
 const me=l2&&l2.querySelector('[data-r8p-me]');
 if(me&&s!==6&&s!=='closed'){const cs=r8pCaseTxt(o),step={1:'r8pStep1',2:'r8pStepA1',3:'r8pStepA2',4:'r8pStepWh',5:'r8pStepShip'}[s];
  if(ex.length&&r10Online(o)&&s===2)l2.innerHTML=`<span class="r8p-me" data-r8p-me>${esc(t('r8pMine'))}</span><span data-r10-l2>— ${esc([t('r10StepExc'),t('r10WhoEcom'),cs].join(' · '))}</span><span class="r8p-to" data-r8p-todo>→ ${esc(tp('r10DoExc',{b:t('cr7OnlineOkBtn')}))}</span>`;
  else{const sp=me.nextElementSibling,who=r7pWho(o)||'';if(sp&&!sp.matches('[data-r8p-todo]')){sp.setAttribute('data-r10-l2','');sp.textContent='— '+[step?t(step):'',who,cs].filter(Boolean).join(' · ')}}}
 const w=document.createElement('div');w.appendChild(C.cloneNode(true));return w.innerHTML}
{const B=r8pCard;r8pCard=function(o,now){const h=B.apply(this,arguments);try{return r10Card(o,h)}catch(e){console.warn('r10 card',e);return h}}}
/* the panel body: highlight what the exception is about · Stage 3 "ข้าม" on the one-step flows */
function r10Body(o,h){const tpl=document.createElement('template');tpl.innerHTML=h;const C=tpl.content,s=cr7Stage(o),ex=r10Exc(o),hl=(el,k)=>{if(el){el.classList.add('r10-hl');el.setAttribute('data-r10-hl',k)}};
 if(ex.length){const ls=getOrderLines(o);
  if(ex.includes('addr')){hl(C.querySelector('[data-r7p-info] .r7p-span2'),'addr')}
  if(ex.includes('price'))r10PriceOff(o).forEach(l=>{const td=C.querySelector(`tr[data-r7p-row="${CSS.escape(l.sku)}"] [data-r7p-price]`),pp=((o.r10plat||{}).price||{})[l.sku]??l.platformPrice;if(td){hl(td,'price');td.title=L('ราคาบน Platform ','Platform price ')+r7pM(pp)}});
  if(ex.includes('sku'))r10Miss(o).forEach(k=>hl(C.querySelector(`tr[data-r7p-row="${CSS.escape(k)}"]`),'sku'));
  if(ex.includes('big')||ex.includes('new'))hl(C.querySelector('[data-r7p-totals] .r7p-net')||C.querySelector('.r7p-tot .r7p-net')||C.querySelector('[data-r7p-net]'),'big');
  if(ex.includes('short'))C.querySelectorAll('[data-r8p-qt]').forEach(x=>hl(x,'short'))}
 if(r10Skip3(o)&&s!==3){const li=C.querySelectorAll('ol[data-cr7-tl] > li')[2];if(li&&!li.hasAttribute('data-r10-skip')){li.classList.add('r10-skip');li.setAttribute('data-r10-skip','');li.title=t('r10SkipTip');
  li.querySelectorAll('time,.jn-d').forEach(x=>x.remove());li.insertAdjacentHTML('beforeend',`<span class="r10-skip-tag" title="${esc(t('r10SkipTip'))}">${esc(t('r10Skip'))}</span>`)}}
 const w=document.createElement('div');w.appendChild(C.cloneNode(true));return w.innerHTML}
{const B=r7pCompose;r7pCompose=function(o,h){const x=B.apply(this,arguments);try{return r10Body(o,x)}catch(e){console.warn('r10 body',e);return x}}}
/* the demo mover: Online and consignment Case 1 go 2 → 4 (the document is made at the order check) */
{const B=smvPlan;smvPlan=function(o){const p=B.apply(this,arguments);if(p&&p.from===2&&r10Skip3(o))return{from:2,to:4,act:'smvActSO'};return p}}
{const B=smvStep;smvStep=function(o){if(o&&r10Online(o)&&cr7Stage(o)===2&&!orderDoc(o)){const r=cr7OnlineApprove(o,'manual');return r&&r.ok?{ok:true}:(r||{ok:false,error:'required'})}return B.apply(this,arguments)}}

/* ---------------------------------------------------------------- B · free-of-charge order panel */
/* the line type goes after the name, once: "Name (Tester)" (v1.11.0 D1) — the document, the Draft, the panel and the Excel all take it from here */
r4nName=function(sku,ft,name){const nm=r4nBase(name||((opsMaster(sku)||{}).name)||sku||'');return!ft||ft==='sale'?nm:nm+' '+((typeof R4_SFX==='object'&&R4_SFX[ft])||'(Tester)')};
/* the panel line table of a free-of-charge order: "Name (Tester)" — a sale order keeps the plain name (one SKU row = ขาย + แถม) */
{const B=r7pOrderTable;r7pOrderTable=function(o,opts){const h=B.apply(this,arguments);if(!o||cr7Kind(o)!=='nonsale')return h;try{const tpl=document.createElement('template');tpl.innerHTML=h;
  tpl.content.querySelectorAll('tr[data-r7p-row] td.r7p-csku small').forEach(s=>{const sku=s.closest('tr').dataset.r7pRow,l=getOrderLines(o).find(x=>x.sku===sku);let ft='tester';try{ft=r4nFt(o,l||{sku,lineType:'tester'})||'tester'}catch(e){}
   if(ft==='sale')ft='tester';s.textContent=r4nName(sku,ft,s.textContent);s.setAttribute('data-r10-nm','')});
  const w=document.createElement('div');w.appendChild(tpl.content.cloneNode(true));return w.innerHTML}catch(e){return h}}}
/* head: flow chip by type · Case 2 = document value, not a sale */
{const B=r7pHead;r7pHead=function(o){const h=B.apply(this,arguments);try{const tpl=document.createElement('template');tpl.innerHTML=h;const C=tpl.content,ns=r10NsKey(o);
  if(ns){const f=C.querySelector('[data-r7p-flow]');if(f)f.textContent=t('r10Ns_'+ns)}
  if(r10Case2(o)){const b=C.querySelector('.r7p-tot');if(b){b.setAttribute('data-r10-docval','');b.textContent=t('r10DocVal')+' ฿'+r7pM(r10DocNet(o));b.insertAdjacentHTML('afterend',`<small class="pill r10-ns" data-r10-notsale title="${esc(t('r10NotSaleTip'))}">${esc(t('r10NotSale'))}</small>`)}}
  const w=document.createElement('div');w.appendChild(C.cloneNode(true));return w.innerHTML}catch(e){console.warn('r10 head',e);return h}}}
/* document view: code = SKU link · product = barcode + name · no second "(Tester)" · VAT label = the lines' rate · Quota tag on its own line · ใบขอเบิก */
const ERP_DOC_VAT={};   // per document type, e.g. {TS:0} — empty = the rate on the lines (OI: confirm the VAT of free goods with Accounting)
function r10DocFix(o,h){const tpl=document.createElement('template');tpl.innerHTML=h;const C=tpl.content;let M={lines:[]};try{M=jdModel(o)}catch(e){}
 C.querySelectorAll('tr[data-r7p-dl]').forEach((tr,i)=>{const l=(M.lines||[])[i],tds=tr.children;if(!l||tds.length<3)return;
  tds[1].innerHTML=`<button type="button" class="text-link cr6-sku" data-sku360="${esc(l.sku)}" data-r10-code>${esc(l.sku)}</button>`;
  const it=tds[2],bc=it.querySelector(':scope > small');if(bc){const v=bc.textContent.trim();if(!v||v===l.sku||/^ERP-SKU-/.test(v))bc.remove();else{bc.className='r10-bc';bc.setAttribute('data-r10-bc','')}}
  const nm=it.querySelector('span'),em=nm&&nm.querySelector('em.r7p-ft');if(em&&/\([^)]*\)\s*$/.test(nm.textContent.replace(em.textContent,'').trim()))em.remove()});
 const rates=[...new Set((M.lines||[]).map(l=>+l.vat||0))],ty=typeof r7pDocType==='function'?r7pDocType(o):'',rate=ERP_DOC_VAT[ty]!=null?ERP_DOC_VAT[ty]:rates.length===1?rates[0]:null;
 const vd=C.querySelectorAll('[data-r7p-totals] > div')[2];if(vd&&rate!=null){const dt=vd.querySelector('dt');if(dt){dt.textContent=tp('r10Vat',{r:n(rate)});dt.setAttribute('data-r10-vat',String(rate))}}
 if(cr7Kind(o)==='nonsale'){const fl=C.querySelector('.r7p-files');if(fl){fl.querySelectorAll('.r7p-file').forEach(f=>{if(/^📎\s*PO\s/.test(f.textContent.trim()))f.remove()});
   const hd=fl.previousElementSibling;if(!fl.querySelector('.r7p-file')){if(hd&&hd.tagName==='B')hd.remove();fl.remove()}else if(hd&&hd.tagName==='B')hd.textContent=t('r10Req')}}
 const w=document.createElement('div');w.appendChild(C.cloneNode(true));return w.innerHTML}
{const B=r7pDocView;r7pDocView=function(o){const h=B.apply(this,arguments);try{return r10DocFix(o,h)}catch(e){console.warn('r10 doc',e);return h}}}
/* the document chips: a free-of-charge order has a ใบขอเบิก, not a PO — none attached = no chip */
{const B=r8pDocs;r8pDocs=function(o){const h=B.apply(this,arguments);if(cr7Kind(o)!=='nonsale')return h;try{const tpl=document.createElement('template');tpl.innerHTML=h;const c=tpl.content.querySelector('[data-r8p-doc="po"]');
  if(c){const v=String(o.externalId||'');if(!v||/^SRC-|^MANUAL-/.test(v)||!c.textContent.includes('📎')){const nx=c.nextElementSibling;if(nx&&nx.tagName==='I')nx.remove();c.remove()}else c.textContent=c.textContent.replace(/^PO/,t('r10Req'))}
  const w=document.createElement('div');w.appendChild(tpl.content.cloneNode(true));return w.innerHTML}catch(e){return h}}}

/* ---------------------------------------------------------------- A2 · B · the approval inbox: เหตุผล on the Online tab · Case 2 value = document value */
function r10QueuePatch(){if(typeof view==='undefined'||view!=='reviewQueue')return;const tb=document.querySelector('#page table[data-r6i-table]');if(!tb)return;const tab=tb.dataset.r6iTable,hr=tb.querySelector('thead tr');if(!hr)return;
 const ths=[...hr.children],vi=ths.findIndex(th=>th.textContent.trim()===t('r6iC_val'));
 if(tab==='online'&&!hr.querySelector('[data-r10-why]')){const fi=ths.findIndex(th=>th.textContent.trim()===t('r6iC_flow'));const at=fi>=0?fi:3;
  hr.children[at].insertAdjacentHTML('afterend',`<th data-r10-why>${esc(t('r10Why'))}</th>`);
  tb.querySelectorAll('tbody tr[data-r6i-row]').forEach(tr=>{const o=r7pO(tr.dataset.r6iRow),ex=o?((o.cr7Exception&&o.cr7Exception.reasons)||[]):[];const td=tr.children[at];if(td)td.insertAdjacentHTML('afterend',`<td data-r10-whyc>${[...new Set(ex.map(k=>t('cr7G6_'+k)))].map(x=>`<span class="pill warn">${esc(x)}</span>`).join(' ')||'—'}</td>`)})}
 if(vi>=0){const idx=tab==='online'&&hr.querySelector('[data-r10-why]')&&[...hr.children].indexOf(hr.querySelector('[data-r10-why]'))<=vi?vi+1:vi;
  tb.querySelectorAll('tbody tr[data-r6i-row]').forEach(tr=>{const o=r7pO(tr.dataset.r6iRow);if(!o||!r10Case2(o))return;const td=tr.children[idx];if(!td||td.hasAttribute('data-r10-docval'))return;
   td.setAttribute('data-r10-docval','');td.innerHTML=`฿${r7pM(r10DocNet(o))}<small class="pill r10-ns" title="${esc(t('r10NotSaleTip'))}">${esc(t('r10NotSale'))}</small>`})}}

/* ---------------------------------------------------------------- C · จัดการ Stock = Phase 2 */
{const i=PH2_VIEWS.indexOf('sqStock');if(i>=0)PH2_VIEWS.splice(i,1)}   // v1.11.23: one phase later than the pages in PH2_VIEWS = Phase 3
{const B=supNavGroups;supNavGroups=function(){const h=B.apply(this,arguments);try{const tpl=document.createElement('template');tpl.innerHTML=h;const s=tpl.content.querySelector('nav button[data-view="sqStock"]'),q=tpl.content.querySelector('nav button[data-view="allocation"]');
  if(s&&q&&s.parentElement===q.parentElement&&q.nextElementSibling!==s)q.insertAdjacentElement('afterend',s);const w=document.createElement('div');w.appendChild(tpl.content.cloneNode(true));return w.innerHTML}catch(e){return h}}}
function r10StockTitle(){const on=typeof view!=='undefined'&&view==='sqStock';document.querySelectorAll('[data-r10-ph2]').forEach(x=>{if(!on)x.remove()});if(!on)return;
 const h=document.querySelector('header h1, .topbar h1, main > h1, h1');if(!h||h.querySelector('[data-r10-ph2]'))return;
 h.insertAdjacentHTML('beforeend',` <em class="ph2-tag r10-ph2" data-r10-ph2 data-ph2 title="${esc(t('r10Ph2Tip'))}">Phase 3</em>`)}
if(typeof homeData==='function'){const B=homeData;homeData=function(){const D=B.apply(this,arguments);try{if(D&&Array.isArray(D.work))D.work=D.work.filter(w=>!/data-hm-go="(sqStock|sqsCons|supStock|stockoverview)"/.test(String(w.go||''))&&!/data-view="(sqStock|sqsCons|supStock)"/.test(String(w.go||'')))}catch(e){}return D}}

/* ---------------------------------------------------------------- after every draw */
let r10Q=false;const r10Queue=()=>{if(r10Q)return;r10Q=true;setTimeout(()=>{r10Q=false;try{r10QueuePatch();r10StockTitle()}catch(e){console.warn('r10',e)}},0)};
{const B=render;render=function(){const r=B.apply(this,arguments);r10Queue();return r}}
try{new MutationObserver(r10Queue).observe(document.getElementById('page')||document.body,{childList:true,subtree:true})}catch(e){}
