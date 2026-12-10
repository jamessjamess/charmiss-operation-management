/* ops-r4g.js — v1.11.3 · create-order page step ③ "รายการ" as a product grid (asked 10 Dec 2026) — loaded after ops-r4e.js
   · 2 ways in: 🛒 เลือกจากรายการ (every product · search name / SKU / barcode · category chips · ขาย / แถม steppers)
                📋 วางจาก Excel (any layout: the row's SKU / barcode / ERP code is found, the next numbers are ขาย then แถม, a header row
                   with ขาย / แถม / Tester / Free is read by column · a preview before anything goes in)
   · 1 SKU = 1 row with ขาย + แถม · "แถมเป็น Tester / ของแถม" once for the order (the user's choice: 2 columns as in the picture)
   · the document still has a sale line and a free line ("ABCD" · "[Tester] ABCD") — accounting sees 2 lines, Sales / Admin 1 row
   · R4E.lines rows are now {k, sku, qty = ขาย, fq = แถม, wait, price?} — old rows {sku, ty, qty} (drafts, tests) are merged by SKU on the next render
   Rules (quota pools, stock, price list, Case, document, approval chain, Submit + lock) are the ones of ops-r4e.js / ops-r4b.js — only the rows changed. */
Object.assign(dict.th,{r4gModeGrid:'🛒 เลือกจากรายการ',r4gModePaste:'📋 วางจาก Excel',r4gFty:'แถมเป็น',r4gFtyNote:'Tester ใช้ Quota ช่องทาง · ของแถม ใช้ Quota ไม่ขาย',r4gAll:'ทั้งหมด',r4gSel:'เลือกแล้ว',
 r4gSearch:'ค้นหา ชื่อสินค้า · SKU · Barcode',r4gCode:'SKU',r4gName:'สินค้า',r4gSale:'ขาย',r4gFree:'แถม',r4gQtyNs:'จำนวน',r4gAmt:'รวม (บาท)',r4gTotal:'รวม',r4gCount:'{n} รายการ (SKU) · {c} หมวด',
 r4gSplit:'1 SKU = 1 แถว · ตอนออกเอกสาร ระบบแยกเป็นบรรทัดขาย + บรรทัดแถม ([Tester] / [ของแถม]) ให้เอง',r4gCutS:'② ลดขายเป็น {n}',r4gCutF:'② ลดแถมเป็น {n}',r4gWhyQ:'Quota ไม่พอ',r4gWhyS:'สต็อกไม่พอ',
 r4gNone:'ไม่พบสินค้า',r4gPLabel:'วางข้อมูลจาก Excel (Ctrl+V)',r4gPHint:'ไม่ต้องจัดรูปแบบ: ระบบหา SKU / Barcode / รหัส ERP ในแต่ละแถว · ตัวเลขถัดไป = ชิ้นขาย · ตัวถัดไป = ชิ้นแถม · ถ้ามีหัวตาราง (ขาย / แถม / Tester / Free) อ่านตามหัว · SKU ที่มีในออเดอร์แล้วจะถูกแทนด้วยจำนวนที่วาง',
 r4gPHintNs:'ไม่ต้องจัดรูปแบบ: ระบบหา SKU / Barcode / รหัส ERP ในแต่ละแถว · ตัวเลขถัดไป = จำนวน',r4gParse:'อ่านรายการ',r4gPClear:'ล้าง',r4gApply:'ใส่ลงออเดอร์ ({n} รายการ)',r4gPOk:'พบ',r4gPDup:'รวมกับแถว {i}',
 r4gPNf:'ไม่พบ SKU / Barcode',r4gPNq:'ไม่มีจำนวน',r4gPSkip:'ข้าม (หัวตาราง / ข้อความ)',r4gPSum:'พบ {a} รายการ · ไม่พบ {b} แถว',r4gPDone:'ใส่ {n} รายการลงออเดอร์แล้ว',r4gPText:'ข้อความที่วาง',r4gPRes:'ผล',
 r4gDocH:'ร่างเอกสารที่บัญชีเห็น (แยกบรรทัดขาย / แถม)',r4gQS:'Quota ว่าง · สต็อก',r4gStk:'สต็อก',r4gPrice:'ราคา',r4gPcs:'ชิ้น',r4gRm:'เอาออก',
 r4eWhy_qty:'SKU {sku} ยังไม่ใส่จำนวน',r4eWhy_short:'SKU {sku} ไม่พอ — เลือก ① หรือ ②',r4eWhy_wait:'SKU {sku} รอของ'});
Object.assign(dict.en,{r4gModeGrid:'🛒 Pick from the list',r4gModePaste:'📋 Paste from Excel',r4gFty:'Free goods as',r4gFtyNote:'Tester uses the channel quota · free gift uses the non-sale quota',r4gAll:'All',r4gSel:'Chosen',
 r4gSearch:'Search name · SKU · barcode',r4gCode:'SKU',r4gName:'Product',r4gSale:'Sale',r4gFree:'Free',r4gQtyNs:'Qty',r4gAmt:'Amount (THB)',r4gTotal:'Total',r4gCount:'{n} items (SKU) · {c} categories',
 r4gSplit:'1 SKU = 1 row · the document gets a sale line + a free line ([Tester] / [ของแถม]) from the system',r4gCutS:'② Cut sale to {n}',r4gCutF:'② Cut free to {n}',r4gWhyQ:'Quota short',r4gWhyS:'Stock short',
 r4gNone:'No product found',r4gPLabel:'Paste from Excel (Ctrl+V)',r4gPHint:'Any layout: each row\'s SKU / barcode / ERP code is found · the next number = sale pcs · the one after = free pcs · a header row (sale / free / tester) is read by column · SKUs already in the order take the pasted qty',
 r4gPHintNs:'Any layout: each row\'s SKU / barcode / ERP code is found · the next number = qty',r4gParse:'Read the rows',r4gPClear:'Clear',r4gApply:'Put in the order ({n} items)',r4gPOk:'Found',r4gPDup:'Merged with row {i}',
 r4gPNf:'SKU / barcode not found',r4gPNq:'No quantity',r4gPSkip:'Skipped (header / text)',r4gPSum:'{a} items found · {b} rows not found',r4gPDone:'{n} items put in the order',r4gPText:'Pasted text',r4gPRes:'Result',
 r4gDocH:'Document draft accounting sees (sale / free lines apart)',r4gQS:'Quota free · stock',r4gStk:'Stock',r4gPrice:'Price',r4gPcs:'pcs',r4gRm:'Remove',
 r4eWhy_qty:'SKU {sku} has no quantity',r4eWhy_short:'SKU {sku} is short — choose ① or ②',r4eWhy_wait:'SKU {sku} waits for stock'});

/* ---------------------------------------------------------------- the row model */
/** new row · old call shape (sku, type, qty) still works: a sale type → ขาย, any other type → แถม */
r4eNewLine=function(sku,a,b,extra){R4E.seq++;let qty=0,fq=0;if(typeof a==='string'||a===null){const q=b==null?1:+b||0;if(R4E.card==='ns'||(a&&a!=='sale'))fq=q;else qty=q}else{qty=+a||0;fq=+b||0}
 return Object.assign({k:'L'+R4E.seq,sku:sku||'',qty,fq,ty:typeof a==='string'?a:undefined},extra||{})};
function r4gNsFt(){return r4eNsLineType()}
/** merge old rows (type per line, a SKU on many lines) into one row per SKU · set the defaults of the grid */
function r4gEnsure(){if(!R4E)return;if(!R4E.mode)R4E.mode='grid';if(R4E.gq==null)R4E.gq='';if(!R4E.fty)R4E.fty='tester';
 const L=R4E.lines||[];if(!L.some(l=>l.ty!==undefined)&&new Set(L.filter(l=>l.sku).map(l=>l.sku)).size===L.filter(l=>l.sku).length&&L.every(l=>l.sku))return;
 const by=new Map(),out=[];let gift=false,free=false;
 L.forEach(l=>{if(!l.sku)return;let r=by.get(l.sku);if(!r){r={k:l.k,sku:l.sku,qty:0,fq:0};by.set(l.sku,r);out.push(r)}
  if(l.ty===undefined){r.qty+=+l.qty||0;r.fq+=+l.fq||0}else if(l.ty==='sale'&&R4E.card!=='ns'){r.qty+=(+l.qty||0)+(+l.fq||0);if(l.price!=null)r.price=l.price}else{r.fq+=(+l.qty||0)+(+l.fq||0);free=true;if(['gift','sample','kol'].includes(l.ty))gift=true}
  if(l.wait)r.wait=true});
 if(free&&R4E.card!=='ns')R4E.fty=gift?'gift':'tester';R4E.lines=out}
function r4gClean(){R4E.lines=R4E.lines.filter(l=>l.sku&&((+l.qty||0)+(+l.fq||0))>0)}
function r4gRow(sku){return R4E.lines.find(l=>l.sku===sku)}
/** the pool of the sale pcs and of the free pcs */
function r4gPools(){if(R4E.card==='ns'){const ty=R4E.ns.type||'';return{s:null,f:(typeof R4B_NSQ!=='undefined'&&R4B_NSQ.includes(ty))||cr7NsIsKol(ty)?QP_MKT:ty==='testerTT'?'TT':'MT'}}
 const p=r4eCust(),s=p?(qpCh(p.id)||('own:'+p.id)):null;return{s,f:R4E.fty==='gift'?QP_MKT:s}}
r4ePool=function(l){const P=r4gPools();return l&&l.ty&&l.ty!=='sale'?P.f:P.s};
/** free quota of a pool × SKU for this order (its own holds back in) — one pass over the holds per render */
function r4gFreeFn(){const o=r4eOrder(),own={},memo=new Map();if(o)cr7OrderHolds(o.id,true).forEach(h=>{const k=r4eHoldPool(h)+'|'+h.sku;own[k]=(own[k]||0)+h.qty});
 return(pool,sku)=>{if(!pool)return null;const key=pool+'|'+sku;if(memo.has(key))return memo.get(key);const ow=own[key]||0;
  const v=pool.startsWith('own:')?cr7QuotaState(pool.slice(4),sku).free+ow:qpState(pool,sku).free+ow-(pool!==QP_MKT?qpLegacy(pool,sku,o&&o.id):0);memo.set(key,v);return v}}
r4eCase=function(){return R4E.card!=='ns'&&R4E.lines.some(l=>l.sku&&+l.qty>0)?1:2};
r4ePrice=function(l){const p=r4eCust();if(R4E.card==='other'&&l.price!=null&&l.price!=='')return+l.price;return p?jeRefPrice(l.sku,p):cr7ListPrice(l.sku)};
r4eCalc=function(){r4gEnsure();const P=r4gPools(),fr=r4gFreeFn(),oid=R4E.orderId||null,needQ={},freeQ={},needS={},atp={},same=P.f===P.s;
 const rows=R4E.lines.map((l,i)=>{if(!l.sku)return{l,i,empty:true};const s=R4E.card==='ns'?0:Math.max(0,+l.qty||0),f=Math.max(0,+l.fq||0),fS=P.s?fr(P.s,l.sku):null,fF=same?fS:fr(P.f,l.sku),st=cr7Atp(l.sku,oid);
  const nS=s+(same?f:0),nF=same?0:f;if(P.s){const k=P.s+'|'+l.sku;needQ[k]=(needQ[k]||0)+nS;freeQ[k]=fS}if(!same&&P.f){const k=P.f+'|'+l.sku;needQ[k]=(needQ[k]||0)+nF;freeQ[k]=fF}
  needS[l.sku]=(needS[l.sku]||0)+s+f;atp[l.sku]=st;const okQ=(fS==null||nS<=fS)&&(same||fF==null||nF<=fF),okS=s+f<=st;
  const maxSale=Math.max(0,Math.min(fS==null?Infinity:fS-(same?f:0),st-f)),maxFree=Math.max(0,Math.min(same?(fS==null?Infinity:fS-s):(fF==null?Infinity:fF),st-s));
  const main=P.s||P.f,mf=P.s?fS:fF;return{l,i,s,f,pool:main,poolF:P.f,same,free:mf,after:mf==null?null:mf-(P.s?nS:nF),freeF:same?null:fF,afterF:same||fF==null?null:fF-nF,stock:st,okQ,okS,ok:s+f>0&&okQ&&okS&&!l.wait,maxSale,maxFree,max:maxSale}});
 return{rows,needQ,freeQ,needS,atp}};
r4eDoc=function(c){const k=R4E.card;if(k==='ns')return t('r4eDocTs');if(c===2)return k==='mtCon'?t('r4eDocSt'):t('r4eDocTs');if(k==='mtCon')return t('r4eDocSo');return R4E.lines.some(l=>l.sku&&+l.fq>0)?t('r4eDocIvFree'):'IV'};
r4eWhy=function(calc){const k=R4E.card;if(!k)return t('r4eWhy_cust');if(k==='mtOut'||k==='mtCon'){if(!R4E.orderId)return t('r4eWhy_po')}else if(k==='ns'){const N=R4E.ns,kol=cr7NsIsKol(N.type||'');if((kol?!String(N.name).trim():!R4E.pid)||!String(N.address).trim()||!String(N.campaign).trim())return kol?t('r4eWhy_ns'):(!R4E.pid?t('r4eWhy_cust'):t('r4eWhy_ns'))}else if(!R4E.pid)return t('r4eWhy_cust');
 const rows=calc.rows.filter(r=>!r.empty);if(!rows.length)return t('r4eWhy_lines');
 for(const r of rows){const sku=r.l.sku;if(!(r.s+r.f>0))return tp('r4eWhy_qty',{sku,i:r.i+1});if(r.l.wait)return tp('r4eWhy_wait',{sku,i:r.i+1});if(!r.okQ||!r.okS)return tp('r4eWhy_short',{sku,i:r.i+1})}return''};
r4eCanNext=(B=>function(){if(R4E&&R4E.step===3){r4gEnsure();return R4E.lines.some(l=>l.sku&&(+l.qty||0)+(+l.fq||0)>0)}return B.apply(this,arguments)})(r4eCanNext);
/** the order lines: per row a sale line, then its free line right under it ("ABCD" · "[Tester] ABCD") */
r4eOrderLines=function(){r4gEnsure();const ns=R4E.card==='ns',fty=ns?r4gNsFt():(R4E.fty||'tester'),out=[];
 R4E.lines.forEach(l=>{if(!l.sku)return;const s=ns?0:Math.max(0,Math.floor(+l.qty||0)),f=Math.max(0,Math.floor(+l.fq||0));
  if(s>0)out.push({sku:l.sku,qty:s,price:r4ePrice(l),lineType:'sale'});if(f>0)out.push({sku:l.sku,qty:f,price:0,lineType:'tester',freeType:fty})});return out};
r4eSavePrivate=function(){if(!R4E.card)return{ok:false,error:'required'};r4gEnsure();db.jeDrafts=db.jeDrafts||[];const me=e25Me(),now=Date.now();let d=R4E.draftId?db.jeDrafts.find(x=>x.id===R4E.draftId&&x.by===me):null;
 if(!d){d={id:e25NewId(),by:me,role:session.role,at:now};db.jeDrafts.push(d);R4E.draftId=d.id}const p=r4eCust(),Ls=R4E.lines.filter(l=>l.sku);
 Object.assign(d,{mode:'r4e',card:R4E.card,pid:R4E.pid,cust:p?p.name:String(R4E.ns.name||'').trim(),lines:Ls.map(l=>({sku:l.sku,qty:+l.qty||0,fq:+l.fq||0})),qty:Ls.reduce((s,l)=>s+(+l.qty||0)+(+l.fq||0),0),upd:now,
  r4e:JSON.parse(JSON.stringify(Object.assign({},R4E,{draftId:d.id,paste:null,_focus:null})))});persist();return{ok:true,draft:d}};
/** an order's lines → one row per SKU (free type of the order = the first free line's: ของแถม / ตัวอย่าง / KOL → ของแถม, else Tester) */
function r4gFromOrder(o,card){const rows=[],by=new Map();let fty='';getOrderLines(o).forEach(l=>{let r=by.get(l.sku);if(!r){R4E.seq++;r={k:'L'+R4E.seq,sku:l.sku,qty:0,fq:0};by.set(l.sku,r);rows.push(r)}
  if((l.lineType||'sale')==='sale'&&card!=='ns'){r.qty+=+l.qty||0;if(card==='other')r.price=l.price}else{r.fq+=+l.qty||0;if(!fty){const ft=r4FreeType(o,l);fty=['gift','sample','kol'].includes(ft)?'gift':'tester'}}});
 R4E.lines=rows;R4E.fty=fty||'tester';R4E.cat='sel'}
r4eOpenOrder=(B=>function(id){const o=db.orders.find(x=>x.id===id);const r=B.apply(this,arguments);try{if(o&&R4E&&R4E.orderId===o.id&&view==='orderEntry'){r4gFromOrder(o,R4E.card);render()}}catch(e){console.warn('r4g open',e)}return r})(r4eOpenOrder);
r4eOpenDraft=(B=>function(id){const r=B.apply(this,arguments);try{if(R4E){r4gEnsure();R4E.cat=R4E.lines.length?'sel':'all';R4E.mode='grid';R4E.paste=null;render()}}catch(e){console.warn('r4g draft',e)}return r})(r4eOpenDraft);
r4ePoPick=(B=>function(id){const r=B.apply(this,arguments);try{if(r&&r.ok&&r.order){r4gFromOrder(r.order,R4E.card);R4E.mode='grid'}}catch(e){console.warn('r4g po',e)}return r})(r4ePoPick);
r4eFresh=(B=>function(){const r=B.apply(this,arguments);Object.assign(r,{fty:'tester',mode:'grid',cat:'',gq:'',paste:null});return r})(r4eFresh);

/* ---------------------------------------------------------------- 📋 paste from Excel — a parser that needs no fixed layout */
function r4gIdx(){const m=new Map();(db.productMaster||[]).forEach(p=>[p.sku,p.barcode,p.erpSku].forEach(c=>{if(c!=null&&String(c).trim())m.set(String(c).trim().toLowerCase(),p.sku)}));return m}
function r4gParse(text,ns){const idx=r4gIdx(),find=c=>{c=String(c||'').trim().replace(/^'+/,'').toLowerCase();if(!c)return null;if(idx.has(c))return idx.get(c);const h=c.split(/[\s·|:]+/)[0];return h&&idx.has(h)?idx.get(h):null};
 const num=c=>{const m=String(c==null?'':c).trim().match(/^(\d[\d,]{0,8})\s*(ชิ้น|pcs|pc|ea|units?)?$/i);return m?+m[1].replace(/,/g,''):null};
 const rows=[];let hdr=null;
 String(text||'').split(/\r?\n/).forEach((x,i)=>{if(!x.trim())return;const tab=x.includes('\t'),C=(tab?x.split('\t'):/[,;|]/.test(x)?x.split(/[,;|]/):x.trim().split(/\s+/)).map(c=>c.trim());
  const ci=C.findIndex(c=>find(c));
  if(ci<0){const H=C.map(c=>c.toLowerCase()),fi=H.findIndex(h=>/แถม|free|tester|ฟรี|gift|foc/.test(h)),si=H.findIndex((h,j)=>j!==fi&&/ขาย|sale|qty|จำนวน|pcs|ชิ้น|order/.test(h)&&!/ราคา|price|บาท|amount|มูลค่า/.test(h));
   if((fi>=0||si>=0)&&(tab||/[,;|]/.test(x))){hdr={s:si,f:fi};rows.push({i:i+1,text:x,err:'skip'});return}
   rows.push({i:i+1,text:x,err:/\d/.test(x)?'nf':'skip'});return}
  const sku=find(C[ci]);let s=null,f=null;
  if(hdr&&(tab||/[,;|]/.test(x))){s=hdr.s>=0?num(C[hdr.s]):null;f=hdr.f>=0?num(C[hdr.f]):null}
  else if(tab||/[,;|]/.test(x)){const N=C.slice(ci+1).map(num).filter(v=>v!=null);s=N[0]==null?null:N[0];f=N[1]==null?null:N[1]}
  else{const T=C.slice(ci+1),N=[];for(let j=T.length-1;j>=0;j--){const v=num(T[j]);if(v==null)break;N.unshift(v)}s=N[0]==null?null:N[0];f=N[1]==null?null:N[1]}   // spaces only: the numbers at the end of the row (a name may hold "06")
  if(ns){f=(s||0)+(f||0);s=0}
  if(!(s>0)&&!(f>0)){rows.push({i:i+1,text:x,sku,err:'nq'});return}rows.push({i:i+1,text:x,sku,s:s||0,f:f||0})});
 const by=new Map();rows.filter(r=>r.sku&&!r.err).forEach(r=>{const e=by.get(r.sku);if(e){e.s+=r.s;e.f+=r.f;r.dup=e.i}else by.set(r.sku,{sku:r.sku,s:r.s,f:r.f,i:r.i})});
 return{rows,items:[...by.values()]}}
function r4gApply(){const P=R4E.paste;if(!P||!P.items||!P.items.length)return 0;P.items.forEach(it=>{const r=r4gRow(it.sku);if(r){r.qty=it.s;r.fq=it.f;r.wait=false}else R4E.lines.push(r4eNewLine(it.sku,it.s,it.f))});
 const n=P.items.length;R4E.paste=null;R4E.mode='grid';R4E.cat='sel';R4E.gq='';r4gClean();return n}

/* ---------------------------------------------------------------- page parts */
function r4gStepper(sku,col,v){const a=`${esc(sku)}|${col}`;return`<span class="r4g-step"><button type="button" data-r4g-inc="${a}|-1" aria-label="−1">−</button><input type="number" min="0" step="1" inputmode="numeric" data-r4g-n="${a}" value="${v>0?v:''}" placeholder="0" aria-label="${esc(sku)} ${col==='s'?t('r4gSale'):t('r4gFree')}"><button type="button" data-r4g-inc="${a}|1" aria-label="+1">+</button></span>`}
function r4gProducts(){const sel=new Set(R4E.lines.map(l=>l.sku));return(db.productMaster||[]).filter(m=>m.active!==false||sel.has(m.sku)).slice().sort((a,b)=>String(a.category||'').localeCompare(String(b.category||''))||String(a.sku).localeCompare(String(b.sku)))}
function r4gFixRow(r,cols){const l=r.l,why=[!r.okQ?t('r4gWhyQ'):'',!r.okS?t('r4gWhyS'):''].filter(Boolean).join(' · ');
 const b=[r.okS?`<button type="button" class="link" data-r4e-br="${l.k}">${t('r4eBorrow')}</button>`:'',r.maxSale<r.s?`<button type="button" class="link" data-r4g-cut="${esc(l.sku)}|s|${r.maxSale}">${tp('r4gCutS',{n:n(r.maxSale)})}</button>`:'',
  r.maxFree<r.f&&R4E.card!=='ns'?`<button type="button" class="link" data-r4g-cut="${esc(l.sku)}|f|${r.maxFree}">${tp('r4gCutF',{n:n(r.maxFree)})}</button>`:'',R4E.card==='ns'&&r.maxFree<r.f?`<button type="button" class="link" data-r4g-cut="${esc(l.sku)}|f|${r.maxFree}">${tp('r4eCut',{n:n(r.maxFree)})}</button>`:'',
  r.okS?'':`<button type="button" class="link" data-r4e-wait="${l.k}">${t('r4eWait')}</button>`].join('');
 return`<tr class="r4g-fixrow" data-r4g-fixrow="${l.k}"><td colspan="${cols}"><span class="pill bad" data-r4e-st="short">${t('r4eShort')}</span> <small>${esc(l.sku)} · ${esc(why)}</small><span class="r4e-fix r4g-fix">${b}</span></td></tr>`}
function r4gGrid(calc){const ns=R4E.card==='ns',oth=R4E.card==='other',fr=r4gFreeFn(),P=r4gPools(),oid=R4E.orderId||null,byS=new Map(calc.rows.filter(r=>!r.empty).map(r=>[r.l.sku,r])),all=r4gProducts();
 const cats=[...new Set(all.map(m=>m.category||'Others'))],cat=R4E.cat||'all',q=String(R4E.gq||'').trim().toLowerCase();
 let list=cat==='sel'?R4E.lines.map(l=>opsMaster(l.sku)||{sku:l.sku,name:l.sku}):all.filter(m=>cat==='all'||(m.category||'Others')===cat);
 if(q)list=list.filter(m=>[m.sku,m.name,m.barcode,m.erpSku].some(x=>String(x==null?'':x).toLowerCase().includes(q)));
 const chips=`<div class="r4g-chips" role="tablist">${[['all',t('r4gAll'),all.length],...cats.map(c=>[c,c,all.filter(m=>(m.category||'Others')===c).length]),['sel',t('r4gSel'),R4E.lines.length]].map(([k,lb,c])=>`<button type="button" role="tab" aria-selected="${cat===k}" class="${cat===k?'on':''}${k==='sel'?' sel':''}" data-r4g-cat="${esc(k)}">${esc(lb)} <i>${n(c)}</i></button>`).join('')}</div>`;
 const cols=ns?5:7,head=`<tr><th>${t('r4gCode')}</th><th>${t('r4gName')}</th><th>${t('r4gQS')}</th>${ns?`<th class="num">${t('r4gQtyNs')}</th><th></th>`:`<th class="num">${t('r4gPrice')}</th><th class="num">${t('r4gSale')}</th><th class="num">${t('r4gFree')} <small>${esc(t('r4eT_'+R4E.fty))}</small></th><th class="num">${t('r4gAmt')}</th>`}</tr>`;
 let tS=0,tF=0,tA=0;const body=list.map(m=>{const r=byS.get(m.sku),l=r&&r.l,pr=ns?0:r4ePrice(l||{sku:m.sku}),free=r?r.free:fr(P.s||P.f,m.sku),stock=r?r.stock:cr7Atp(m.sku,oid);
  if(r){tS+=r.s;tF+=r.f;tA+=r.s*pr}
  const st=r?(r.ok?` <span class="pill good" data-r4e-st="ok">${t('r4eOk')}</span>`:l.wait?` <span class="pill warn" data-r4e-st="wait">${t('r4eWaiting')}</span>`:''):'';
  const qc=r?`<span data-r4e-q="${l.k}" data-free="${r.free}" data-after="${r.after}">${L('ว่าง','free')} ${n(r.free)} → <b class="${r.after<0?'r4b-neg':''}">${n(r.after)}</b></span>${st}<small class="r4e-pool">${esc(r.pool&&r.pool.startsWith('own:')?'Account':r.pool===QP_MKT?t('r4ePoolNs'):r.pool||'')}${!r.same&&r.freeF!=null?` · <span class="r4g-nsq">${t('r4ePoolNs')} ${n(r.freeF)} → <b class="${r.afterF<0?'r4b-neg':''}">${n(r.afterF)}</b></span>`:''}</small><small data-r4e-stock="${r.stock}">${t('r4gStk')} ${n(r.stock)}</small>`
   :`<span class="muted">${free==null?'—':L('ว่าง','free')+' '+n(free)}</span><small>${t('r4gStk')} ${stock==null?'—':n(stock)}</small>`;
  const price=oth&&r?`<input type="number" min="0" step="0.01" class="r4e-pr" data-r4g-pr="${esc(m.sku)}" value="${esc(l.price!=null&&l.price!==''?l.price:pr)}" aria-label="${esc(t('r4ePrice'))}">`:n(pr);
  const row=`<tr class="${r?'on':''}" data-r4g-sku="${esc(m.sku)}"${r?` data-r4e-line="${l.k}"`:''}><td><b>${esc(m.sku)}</b>${m.barcode&&m.barcode!==m.sku?`<small>${esc(m.barcode)}</small>`:''}</td><td><span class="r4g-nm" data-r4e-nm>${esc(m.name||m.sku)}</span><small>${esc(m.category||'')}</small></td><td class="r4g-q">${qc}</td>
   ${ns?`<td class="num">${r4gStepper(m.sku,'f',r?r.f:0)}</td><td>${r?`<button type="button" class="quiet" data-r4e-del="${l.k}" aria-label="${esc(t('r4gRm'))}">✕</button>`:''}</td>`:`<td class="num">${price}</td><td class="num">${r4gStepper(m.sku,'s',r?r.s:0)}</td><td class="num">${r4gStepper(m.sku,'f',r?r.f:0)}</td><td class="num">${r&&r.s?n(Math.round(r.s*pr*100)/100):'—'}</td>`}</tr>`;
  return row+(r&&!r.ok&&!l.wait&&r.s+r.f>0?r4gFixRow(r,cols):'')}).join('');
 const foot=ns?`<tr><td colspan="3">${t('r4gTotal')} · ${n(R4E.lines.length)} SKU</td><td class="num"><b>${n(tF)}</b></td><td></td></tr>`:`<tr><td colspan="4">${t('r4gTotal')} · ${n(R4E.lines.length)} SKU</td><td class="num"><b data-r4g-ts>${n(tS)}</b></td><td class="num"><b data-r4g-tf>${n(tF)}</b></td><td class="num"><b>${n(Math.round(tA*100)/100)}</b></td></tr>`;
 return`<div class="r4g-find">${chips}<input type="search" class="r4g-search" data-r4g-q value="${esc(R4E.gq||'')}" placeholder="${esc(t('r4gSearch'))}" aria-label="${esc(t('r4gSearch'))}"></div>
 <div class="r4g-scroll"><table class="r4g-table r4g-pick${ns?' r4g-ns':''}" data-r4g-table><thead>${head}</thead><tbody>${body||`<tr><td colspan="${cols}" class="empty">${cat==='sel'?t('r4eWhy_lines'):t('r4gNone')}</td></tr>`}</tbody><tfoot>${foot}</tfoot></table></div>`}
function r4gPasteHTML(){const ns=R4E.card==='ns',P=R4E.paste||{text:''},R=P.rows||null;
 const res=r=>r.err==='nf'?`<span class="pill bad">${t('r4gPNf')}</span>`:r.err==='nq'?`<span class="pill warn">${t('r4gPNq')}</span>`:r.err==='skip'?`<span class="muted">${t('r4gPSkip')}</span>`:r.dup?`<span class="pill">${tp('r4gPDup',{i:r.dup})}</span>`:`<span class="pill good">${t('r4gPOk')}</span>`;
 const prev=R?`<p class="small" data-r4g-psum>${tp('r4gPSum',{a:n(P.items.length),b:n(R.filter(r=>r.err==='nf'||r.err==='nq').length)})}</p><div class="tablewrap"><table class="r4g-ptable" data-r4g-ptable><thead><tr><th class="num">#</th><th>${t('r4gPText')}</th><th>SKU</th><th>${t('r4gName')}</th>${ns?`<th class="num">${t('r4gQtyNs')}</th>`:`<th class="num">${t('r4gSale')}</th><th class="num">${t('r4gFree')}</th>`}<th>${t('r4gPRes')}</th></tr></thead><tbody>${R.map(r=>`<tr data-r4g-prow="${r.i}" data-res="${r.err||(r.dup?'dup':'ok')}" class="${r.err?'bad':''}"><td class="num">${r.i}</td><td><code>${esc(String(r.text).replace(/\t/g,' ⇥ ').slice(0,90))}</code></td><td>${r.sku?esc(r.sku):'—'}</td><td>${r.sku?esc((opsMaster(r.sku)||{}).name||''):''}</td>${ns?`<td class="num">${r.err?'':n(r.f)}</td>`:`<td class="num">${r.err?'':n(r.s)}</td><td class="num">${r.err?'':n(r.f)}</td>`}<td>${res(r)}</td></tr>`).join('')}</tbody></table></div>
 <div class="tools"><button type="button" class="primary" data-c5-keep data-r4g-apply ${P.items.length?'':'disabled'}>${tp('r4gApply',{n:n(P.items.length)})}</button></div>`:'';
 return`<div class="r4g-paste"><label class="r4g-plabel">${t('r4gPLabel')}<textarea data-r4g-ptext rows="7" spellcheck="false" placeholder="${esc(ns?'SKU / Barcode\tจำนวน\n61002\t5':'SKU / Barcode\tขาย\tแถม\n61002\t24\t2\n91001\t48')}">${esc(P.text||'')}</textarea></label>
 <p class="small muted">${t(ns?'r4gPHintNs':'r4gPHint')}</p><div class="tools"><button type="button" class="primary" data-r4g-parse>${t('r4gParse')}</button><button type="button" data-r4g-pclear>${t('r4gPClear')}</button></div>${prev}</div>`}
function r4gPane(calc){r4gEnsure();if(!R4E.cat)R4E.cat=R4E.lines.length?'sel':'all';const ns=R4E.card==='ns',mode=R4E.mode==='paste'?'paste':'grid',all=r4gProducts();
 const seg=`<div class="r4g-seg" role="tablist">${[['grid','r4gModeGrid'],['paste','r4gModePaste']].map(([k,lb])=>`<button type="button" role="tab" aria-selected="${mode===k}" class="${mode===k?'on':''}" data-r4g-mode="${k}">${t(lb)}</button>`).join('')}</div>`;
 const fty=ns?'':`<div class="r4g-fty" role="radiogroup" aria-label="${esc(t('r4gFty'))}"><span>${t('r4gFty')}</span>${['tester','gift'].map(k=>`<button type="button" role="radio" aria-checked="${R4E.fty===k}" class="${R4E.fty===k?'on':''}" data-r4g-fty="${k}">${t('r4eT_'+k)}</button>`).join('')}<small>${t('r4gFtyNote')}</small></div>`;
 return`<section class="panel r4g" data-r4e-pane="3"><div class="panelhead"><h2>③ ${t('r4eS3')}</h2><span class="muted">${esc((r4eCust()||{}).name||R4E.ns.name||'')} · ${tp('r4gCount',{n:n(all.length),c:n(new Set(all.map(m=>m.category||'Others')).size)})}</span></div>
 <div class="r4g-bar">${seg}${fty}</div>${ns?'':`<p class="small muted r4g-note" data-r4g-split>${t('r4gSplit')}</p>`}${mode==='paste'?r4gPasteHTML():r4gGrid(calc)}</section>`}
/** ④ read-only: the rows as Sales sees them + the document accounting sees (sale and free lines apart) */
function r4gReview(calc){const ns=R4E.card==='ns',rows=calc.rows.filter(r=>!r.empty);let tS=0,tF=0,tA=0;
 const body=rows.map(r=>{const l=r.l,m=opsMaster(l.sku)||{},pr=ns?0:r4ePrice(l);tS+=r.s;tF+=r.f;tA+=r.s*pr;
  return`<tr data-r4e-line="${l.k}" data-r4g-sku="${esc(l.sku)}"><td><b>${esc(l.sku)}</b></td><td>${esc(m.name||l.sku)}</td>${ns?'':`<td class="num">${n(r.s)}</td>`}<td class="num">${n(r.f)}</td>${ns?'':`<td class="num">${n(pr)}</td><td class="num">${r.s?n(Math.round(r.s*pr*100)/100):'—'}</td>`}<td>${r.ok?`<span class="pill good" data-r4e-st="ok">${t('r4eOk')}</span>`:l.wait?`<span class="pill warn" data-r4e-st="wait">${t('r4eWaiting')}</span>`:`<span class="pill bad" data-r4e-st="short">${t('r4eShort')}</span>`}</td></tr>`}).join('');
 let doc='';const o=r4eOrder();if(o&&!ns){try{const lines=r4eOrderLines();doc=lines.length?jdDocHTML(Object.assign({},o,{lines}),true):''}catch(e){console.warn('r4g doc',e)}}
 return`<section class="panel r4g" data-r4e-pane="4"><div class="panelhead"><h2>④ ${t('r4eS4')}</h2><span class="muted">${esc((r4eCust()||{}).name||R4E.ns.name||'')}</span></div>
 <div class="tablewrap"><table class="r4g-table r4g-ro" data-r4e-lines><thead><tr><th>${t('r4gCode')}</th><th>${t('r4gName')}</th>${ns?'':`<th class="num">${t('r4gSale')}</th>`}<th class="num">${ns?t('r4gQtyNs'):t('r4gFree')+' <small>'+esc(t('r4eT_'+R4E.fty))+'</small>'}</th>${ns?'':`<th class="num">${t('r4ePrice')}</th><th class="num">${t('r4gAmt')}</th>`}<th>${t('r4eStatus')}</th></tr></thead>
 <tbody>${body||`<tr><td colspan="7" class="empty">${t('r4eWhy_lines')}</td></tr>`}</tbody><tfoot><tr><td colspan="2">${t('r4gTotal')} · ${n(rows.length)} SKU</td>${ns?'':`<td class="num"><b>${n(tS)}</b></td>`}<td class="num"><b>${n(tF)}</b></td>${ns?'':`<td></td><td class="num"><b>${n(Math.round(tA*100)/100)}</b></td>`}<td></td></tr></tfoot></table></div>
 ${doc?`<div class="r4g-doc" data-r4g-doc><h3>${t('r4gDocH')}</h3>${doc}</div>`:''}</section>`}
r4eLinesPane=function(calc,ro){return ro?r4gReview(calc):r4gPane(calc)};

/* ---------------------------------------------------------------- events — a render keeps the grid's scroll and the field in focus (Tab / Enter move row to row) */
function r4gSelOf(a){if(!a||!a.dataset)return null;for(const k of['r4gN','r4gPr']){if(a.dataset[k]!=null)return`[data-${k==='r4gN'?'r4g-n':'r4g-pr'}="${CSS.escape(a.dataset[k])}"]`}if(a.matches&&a.matches('[data-r4g-q]'))return'[data-r4g-q]';return null}
function r4gRender(){const sc=document.querySelector('.r4g-scroll'),top=sc?sc.scrollTop:0,a=document.activeElement,f=R4E._focus||r4gSelOf(a),pos=a&&a.matches&&a.matches('[data-r4g-q]')?a.selectionStart:null,y=window.scrollY;R4E._focus=null;
 render();const s2=document.querySelector('.r4g-scroll');if(s2)s2.scrollTop=top;window.scrollTo(0,y);
 if(f){const x=document.querySelector(f);if(x){x.focus({preventScroll:true});try{if(pos!=null)x.setSelectionRange(pos,pos);else if(x.select)x.select()}catch(_){}}}}
function r4gSet(sku,col,v){v=Math.max(0,Math.min(1e5,Math.floor(+v||0)));let r=r4gRow(sku);if(!r){if(!v)return;r=r4eNewLine(sku,0,0);R4E.lines.push(r)}if(col==='s')r.qty=v;else r.fq=v;r.wait=false;r4gClean()}
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-r4g-mode],[data-r4g-cat],[data-r4g-fty],[data-r4g-inc],[data-r4g-cut],[data-r4g-parse],[data-r4g-apply],[data-r4g-pclear]');
 if(!el||view!=='orderEntry'||!R4E||!session)return;e.preventDefault();const d=el.dataset;r4gEnsure();
 if(d.r4gMode){R4E.mode=d.r4gMode;return r4gRender()}if(d.r4gCat){R4E.cat=d.r4gCat;return r4gRender()}if(d.r4gFty){R4E.fty=d.r4gFty==='gift'?'gift':'tester';return r4gRender()}
 if(d.r4gInc){const[sku,col,st]=d.r4gInc.split('|'),r=r4gRow(sku),cur=r?(col==='s'?+r.qty||0:+r.fq||0):0;r4gSet(sku,col,cur+(+st||0));return r4gRender()}
 if(d.r4gCut){const[sku,col,v]=d.r4gCut.split('|');r4gSet(sku,col,+v);return r4gRender()}
 if(el.hasAttribute('data-r4g-parse')){const ta=document.querySelector('[data-r4g-ptext]'),text=ta?ta.value:'';R4E.paste=Object.assign({text},r4gParse(text,R4E.card==='ns'));return r4gRender()}
 if(el.hasAttribute('data-r4g-pclear')){R4E.paste=null;return r4gRender()}
 if(el.hasAttribute('data-r4g-apply')){const k=r4gApply();r4gRender();return toast(tp('r4gPDone',{n:n(k)}))}});
let r4gQT=0;document.addEventListener('input',e=>{const el=e.target;if(!el||!el.matches||view!=='orderEntry'||!R4E)return;
 if(el.matches('[data-r4g-q]')){R4E.gq=el.value;if(R4E.cat&&R4E.cat!=='all'&&R4E.cat!=='sel'&&el.value.trim())R4E.cat='all';   // search looks in every category
 clearTimeout(r4gQT);r4gQT=setTimeout(r4gRender,220);return}
 if(el.matches('[data-r4g-ptext]')){R4E.paste=Object.assign({},R4E.paste||{},{text:el.value})}});
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.matches||view!=='orderEntry'||!R4E)return;
 if(el.matches('[data-r4g-n]')){const[sku,col]=el.dataset.r4gN.split('|');r4gSet(sku,col,el.value);return setTimeout(r4gRender,0)}
 if(el.matches('[data-r4g-pr]')){const r=r4gRow(el.dataset.r4gPr);if(r)r.price=el.value===''?null:Math.max(0,+el.value||0);return setTimeout(r4gRender,0)}});
document.addEventListener('keydown',e=>{const el=e.target;if(e.key!=='Enter'||!el||!el.matches||!el.matches('[data-r4g-n]')||!R4E)return;e.preventDefault();
 const col=el.dataset.r4gN.split('|')[1],A=[...document.querySelectorAll(`[data-r4g-n$="|${col}"]`)],nx=A[A.indexOf(el)+1];
 R4E._focus=nx?`[data-r4g-n="${CSS.escape(nx.dataset.r4gN)}"]`:null;if(String(el.value)!==String(el.defaultValue))el.dispatchEvent(new Event('change',{bubbles:true}));else if(nx){R4E._focus=null;nx.focus();try{nx.select()}catch(_){}}});

/* the document's quota tag of a Tester line in a sale order = the channel quota (R4b B1: Tester takes the channel pool) — it said "Quota ไม่ขาย" */
dict.th.r4gQ_ch='Quota ช่องทาง';dict.en.r4gQ_ch='Channel quota';
const r4gApplyB=trApply;trApply=function(M,o){const r=r4gApplyB.apply(this,arguments);try{if(o&&cr7Kind(o)!=='nonsale'){const src=getOrderLines(o);(M.lines||[]).forEach((l,i)=>{const s=src[i];if(s&&(s.lineType||'sale')!=='sale'&&r4nFt(o,s)==='tester'&&l.kindKey!=='trK_min')l.quotaKey='r4gQ_ch'})}}catch(e){console.warn('r4g tag',e)}return r};
