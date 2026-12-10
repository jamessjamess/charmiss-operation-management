/* ops-trdoc26.js — v1.10.26 · the Draft reads like its TRCLOUD document, by the rules of Concept Flow R3 (asked 10 Dec 2026:
   "อยากให้ ปรับ UXUI ตอนเปิด Order ต่างๆ เห็นภาพของ Draft ที่ถูกต้อง (Format เดียวกับ TRCloud) … การเปิด Order ควรจะทำงานง่ายๆ เหมือน UXUI เดิม
    แต่ ระบบจัดการเอกสารเพื่อส่งไปเปิดที่ TR ให้ถูกต้อง").
   Order entry stays as it was (customer → products → qty / Tester). The system lays out the document — one builder, used everywhere:
   · R3 1.7  one order = one document · sale lines at the customer's price · Tester with a sale = same IV / SO, price 0, same SKU,
             name + "(Tester)", reference value = lowest sale price (kept in OMS, not printed) · nothing sold = TS, every line at the
             lowest sale price (lowest unit price in the normal price lists — list · TT tiers) · PR Box is packing, not a priced line ·
             MT consignment = SO ฝากขาย (IV follows the sales report) · Online = SO, then IV.
   · R3 9    the Draft stays in OMS (number D-IV / D-SO / D-TS + YYMM + 5 digits, TRCLOUD style of 1.9.7) · TRCLOUD gives the real
             number when the review / approval passes · the command to TRCLOUD carries the whole document (book · partner code · formula ·
             salesperson · warehouse · lines with code, name, unit, price, VAT, reference value · totals).
   Shown: create page "③ ร่างเอกสารที่จะส่ง TRCLOUD" (live while picking) · the Draft dialog · the order drawer and order page (ops-doc.js).
   Order data is not changed (Tester / non-sale lines stay price 0 in the order); the document is built from it. Loaded after ops-entry25.js. */
Object.assign(dict.th,{trPrevH:'③ ร่างเอกสารที่จะส่ง TRCLOUD',trPrevSub:'ระบบจัดเอกสารให้ตามกติกา Concept Flow R3 · ยังไม่ส่ง TRCLOUD จนกว่าจะตรวจ / อนุมัติผ่าน',
 trPrevEmpty:'เลือกลูกค้าและสินค้าแล้ว ร่างเอกสารแบบ TRCLOUD จะขึ้นที่นี่',trPrevNoSale:'มีแต่ Tester ไม่มีของขาย → เอกสารต้องเป็น TS (ราคาขายต่ำสุด) · ใช้ "ส่งของไม่คิดเงิน" แทน',
 trDraft:'Draft',trNoNew:'เลข Draft ออกเมื่อยืนยันออเดอร์',trNoYet:'TRCLOUD ออกเลขจริงเมื่อตรวจ / อนุมัติผ่าน',trNoDraft:'ยังไม่มี Draft',
 trK_sale:'ของขาย',trK_free:'Tester · ราคา 0',trK_min:'ราคาขายต่ำสุด',trQ_sale:'Quota ขาย',trQ_free:'Quota ไม่ขาย',trRef:'อ้างอิง ฿{v}',trRefTip:'มูลค่าอ้างอิง = ราคาขายต่ำสุด × จำนวน · เก็บใน OMS ไม่พิมพ์ในเอกสาร',
 trRule_one:'1 ออเดอร์ = 1 เอกสาร',trRule_free:'Tester ไปกับของขาย = บรรทัดราคา 0 ในใบเดียวกัน (มูลค่าอ้างอิงเก็บใน OMS)',trRule_ts:'ไม่มีของขาย → TS ทุกบรรทัดใช้ราคาขายต่ำสุด',
 trRule_consign:'ฝากขาย → SO ฝากขาย · IV ออกตามยอดขายรอบวางบิล',trRule_online:'Online → SO ก่อน แล้ว IV',trRule_prbox:'กล่อง PR Box เป็นวัสดุ ไม่ลงบรรทัดราคา',
 trDlgH:'ร่างเอกสารแบบ TRCLOUD',cr7NsValue:'มูลค่า TS (ราคาขายต่ำสุด)'});
Object.assign(dict.en,{trPrevH:'③ Draft document for TRCLOUD',trPrevSub:'Laid out by the Concept Flow R3 rules · not sent to TRCLOUD until the review / approval passes',
 trPrevEmpty:'Pick a customer and products — the TRCLOUD-style draft shows here',trPrevNoSale:'Only Testers, nothing sold → the document must be a TS (lowest sale price) · use "Free shipment" instead',
 trDraft:'Draft',trNoNew:'The Draft number is given when the order is confirmed',trNoYet:'TRCLOUD gives the real number when the review / approval passes',trNoDraft:'No Draft yet',
 trK_sale:'Sale',trK_free:'Tester · price 0',trK_min:'Lowest sale price',trQ_sale:'Sale Quota',trQ_free:'Non-sale Quota',trRef:'ref. ฿{v}',trRefTip:'Reference value = lowest sale price × qty · kept in OMS, not printed',
 trRule_one:'1 order = 1 document',trRule_free:'Tester with a sale = price-0 line on the same document (reference value kept in OMS)',trRule_ts:'Nothing sold → TS, every line at the lowest sale price',
 trRule_consign:'Consignment → consignment SO · IV follows the sales report',trRule_online:'Online → SO first, then IV',trRule_prbox:'The PR Box is packing, not a priced line',
 trDlgH:'TRCLOUD-style draft',cr7NsValue:'TS value (lowest sale price)'});

/* ---------------------------------------------------------------- 1 · the rules (R3 1.7) */
const TR_SFX={tester:'(Tester)',kol:'(KOL รีวิว)',affiliate:'(Affiliate)'};   // goes to TRCLOUD as text — fixed, not translated
function trMinPrice(sku){const lp=cr7ListPrice(sku),T=typeof JE_TIER!=='undefined'?JE_TIER:{},v=[lp,...Object.keys(T).map(k=>typeof jeTierPrice==='function'?jeTierPrice(sku,k):lp)].filter(x=>x>0);return v.length?Math.min(...v):0}
function trSale(l){return(l.lineType||'sale')==='sale'}
/* the document an order makes: IV · SO · SO-consign · TS · null (Marketplace) — nothing sold on a sale order = TS (R3 Case 2) */
function trDocType(o){const k=cr7Kind(o),ls=getOrderLines(o);let ty=(o.draft&&o.draft.docType)||CR7_DOCTYPE[k]||null;if(ty&&ty!=='TS'&&ls.length&&!ls.some(trSale))ty='TS';return ty}
function trSuffix(o,l){if(trSale(l))return'';return' '+(cr7Kind(o)==='nonsale'&&TR_SFX[o.nsType]||TR_SFX.tester)}
function trRules(o,ty){const r=['trRule_one'],ls=getOrderLines(o),k=cr7Kind(o);if(ty==='TS')r.push('trRule_ts');else if(ls.some(l=>!trSale(l)))r.push('trRule_free');
 if(ty==='SO-consign')r.push('trRule_consign');if(ty==='SO'&&k==='online')r.push('trRule_online');if(o.prBox)r.push('trRule_prbox');return r}

/* ---------------------------------------------------------------- 2 · one model for every view (ops-doc.js jdModel + the rules) */
const trJdModel=jdModel;jdModel=function(o){const M=trJdModel(o);try{trApply(M,o)}catch(e){console.warn('trdoc',e)}return M};
function trApply(M,o){const ty=M.d?(M.docType||trDocType(o)):trDocType(o),base=ty?String(ty).replace('-consign',''):'',ts=base==='TS',src=getOrderLines(o),vat=ts?0:(+o.vat||0);
 M.lines=M.lines.map((l,i)=>{const s=src[i]||{},sale=trSale(s),min=trMinPrice(l.sku),price=ts?min:sale?l.price:0,disc=sale&&!ts?(l.disc||0):0,amt=Math.round((l.qty*price-disc)*100)/100;
  return Object.assign({},l,{name:l.name+trSuffix(o,s),lineType:sale?'sale':'tester',price,disc,amt,vat,refPrice:!sale&&!ts?min:0,tester:false,kindKey:ts?'trK_min':sale?'trK_sale':'trK_free',quotaKey:sale&&!ts?'trQ_sale':'trQ_free'})});
 M.disc=M.lines.reduce((s,l)=>s+(l.disc||0),0);M.sub=Math.round(M.lines.reduce((s,l)=>s+l.amt,0)*100)/100;M.tax=Math.round(M.sub*vat)/100;M.net=Math.round((M.sub+M.tax)*100)/100;M.vatPct=vat;
 if(!M.d){M.title=ts?'jdTS':base==='SO'?'jdSO':base==='IV'?'jdIV':'jdDraftT';const g=String(M.book||'').split('_')[0];M.book=g+'_'+(ts?'TS':base==='SO'?'SO':'INV')}
 if(ts){M.formula=t('jdF_ns');M.terms=t('jdT_ns')}
 if(!M.d&&(o.partner===CR7_NS_KOL||(M.p&&M.p.type==='NS'))){M.book='MARCOM_TS';M.type='Marcom - '+t('cr7Ns_'+(o.nsType||'kol'))}   // KOL / Affiliate: Marcom's TS book
 M.tr={type:ty,base,ts,draft:!!o.draft,draftNo:(o.draft&&o.draft.no)||'',rules:trRules(o,ty),isNew:!o.id};return M}

/* ---------------------------------------------------------------- 3 · the document (replaces ops-doc.js jdDocHTML — same look, R3 lines) */
jdDocHTML=function(o,compact){const M=jdModel(o),T=M.tr||{rules:[]},f=(k,v,wide)=>`<div${wide?' class="jd-wide"':''}><dt>${t(k)}</dt><dd>${esc(v==null||v===''?'—':String(v))}</dd></div>`;
 const head=compact?[f('jdCode',M.code),f('jdName',M.name),f('jdRef',M.refs),f('jdFormula',M.formula),f('jdIssue',jdDate(M.issue)),f('jdDue',jdDate(M.due)),f('jdTaxNo',M.taxNo),f('jdBranch',M.branch)]
  :[f('jdCode',M.code),f('jdName',M.name),f('jdRef',M.refs),f('jdOrg',M.org),f('jdBranch',M.branch),f('jdFormula',M.formula),f('jdIssue',jdDate(M.issue)),f('jdAddr',M.addr,true),f('jdDays',M.days||'—'),f('jdDue',jdDate(M.due)),f('jdEmail',M.email),f('jdPhone',M.phone),f('jdTaxId',M.taxId),f('jdTaxNo',M.taxNo)];
 const tags=l=>`<span class="tr-tags"><i class="tr-k tr-${l.kindKey==='trK_sale'?'sale':l.kindKey==='trK_min'?'min':'free'}">${t(l.kindKey)}</i><i>${t(l.quotaKey)}</i>${l.refPrice?`<i class="tr-ref" title="${esc(t('trRefTip'))}">${tp('trRef',{v:money(l.refPrice*l.qty)})}</i>`:''}</span>`;
 const prod=l=>`<b>${esc(l.barcode)}</b><small data-tr-name>${esc(l.name)}${l.note?` · ${esc(l.note)}`:''}</small>${tags(l)}`;
 const rows=M.lines.map(l=>compact?`<tr data-tr-line="${esc(l.lineType)}"><td>${l.i}</td><td>${prod(l)}</td><td class="num">${n(l.qty)} ${esc(l.unit)}</td><td class="num" data-tr-price>${money(l.price)}</td><td class="num">${money(l.amt)}</td></tr>`
  :`<tr data-tr-line="${esc(l.lineType)}"><td>${l.i}</td><td><b>${esc(l.code)}</b></td><td>${prod(l)}</td><td class="num">${n(l.qty)} ${esc(l.unit)}</td><td class="num" data-tr-price>${money(l.price)}</td><td class="num">${l.disc?money(l.disc):'—'}</td><td class="num">${l.vat}%</td><td class="num">${money(l.amt)}</td></tr>`).join('');
 const th=compact?`<th>#</th><th>${t('jdProd')}</th><th class="num">${t('jdQty')}</th><th class="num">${t('jdPrice')}</th><th class="num">${t('jdAmt')}</th>`
  :`<th>#</th><th>${t('jdCodeH')}</th><th>${t('jdProd')}</th><th class="num">${t('jdQty')}</th><th class="num">${t('jdPrice')}</th><th class="num">${t('jdDisc')}</th><th class="num">VAT ${M.vatPct!=null?M.vatPct:(+o.vat||0)}%</th><th class="num">${t('jdAmt')}</th>`;
 const files=M.files.length?M.files.map(x=>x.url?`<a class="jd-file" href="${esc(x.url)}" target="_blank" rel="noopener">📎 ${esc(x.name)}</a>`:`<span class="jd-file">📎 ${esc(x.name)}</span>`).join(''):`<span class="muted">${t('jdNoFile')}</span>`;
 const isDraft=!M.d&&(T.draft||T.isNew),no=M.no||T.draftNo||'',noNote=M.no?'':T.isNew?t('trNoNew'):T.draft?t('trNoYet'):t('trNoDraft');
 return `<section class="jd${compact?' jd-c':''}" data-jd="${esc(o.id||'new')}" data-tr-type="${esc(T.type||'')}"><div class="jd-top"><div><span class="jd-kind">${t(M.title)}${isDraft?` <span class="pill warn tr-dbadge">${t('trDraft')}</span>`:''}</span><b class="jd-no" data-jd-no>${esc(no||'—')}</b>${noNote?`<small class="tr-nonote">${esc(noNote)}</small>`:''}</div><span class="pill ${M.stateCls}" data-jd-state>${t(M.state)}</span></div>
${T.rules&&T.rules.length?`<div class="tr-rules" data-tr-rules>${T.rules.map(k=>`<span>${t(k)}</span>`).join('')}</div>`:''}
<div class="jd-assign"><span><i>${t('jdSales')}</i>${esc(M.sales)}</span><span><i>${t('jdBook')}</i><b data-tr-book>${esc(M.book)}</b></span><span><i>${t('jdProject')}</i>${esc(M.project)}</span><span><i>${t('jdWh')}</i>${esc(M.wh)}</span><span class="jd-type"><i>${t('jdType')}</i>${esc(M.type)}</span></div>
<dl class="jd-grid">${head.join('')}</dl><div class="tablewrap"><table class="jd-lines"><thead><tr>${th}</tr></thead><tbody>${rows}</tbody></table></div>
<div class="jd-foot"><div class="jd-terms"><b>${t('jdTerms')}</b><p data-jd-terms>${esc(M.terms)}</p><b>${t('jdUrl')}</b><div class="jd-files">${files}</div></div>
<dl class="jd-tot"><div><dt>${t('jdDisc')}</dt><dd>${money(M.disc)}</dd></div><div><dt>${t('jdSum')}</dt><dd>${money(M.sub)}</dd></div><div><dt>${t('jdTax')} ${M.vatPct!=null?M.vatPct:''}%</dt><dd>${money(M.tax)}</dd></div><div class="jd-net"><dt>${t('jdNet')}</dt><dd data-jd-net>฿${money(M.net)}</dd></div></dl></div></section>`};

/* ---------------------------------------------------------------- 4 · numbers · value · what goes to TRCLOUD */
function trDraftNo(o){if(!o||!o.draft||o.draft.no)return false;const ty=trDocType(o);if(!ty)return false;o.draft.no=trNoFor('draft:'+o.id,'D-'+String(ty).replace('-consign',''),o.draft.time||Date.now());return true}
const trDraftSave=cr7DraftSave;cr7DraftSave=function(o,d){const r=trDraftSave.apply(this,arguments);if(r&&r.ok&&trDraftNo(o))persist();return r};
/* a Draft made before 1.10.26 gets its number the first time its order is opened (a user action · never in a stale tab) */
const trDrawer=cr6OrderDrawer;cr6OrderDrawer=function(id){try{const o=db.orders.find(x=>x.id===id);if(o&&!(typeof opsCheck==='function'&&opsCheck())&&trDraftNo(o))persist()}catch(e){}return trDrawer.apply(this,arguments)};
/* the TS value = lowest sale price (R3 1.7) — was the list price */
cr7NsValue=function(o){return getOrderLines(o).reduce((s,l)=>s+(+l.qty||0)*trMinPrice(l.sku),0)};
function trPayloadDoc(o,cmd){const M=jdModel(o),type=cmd==='iv.create'?'IV':cmd==='ts.create'?'TS':'SO';
 return{type,draftNo:(o.draft&&o.draft.no)||'',book:type==='IV'?String(M.book).replace(/_(SO|TS)$/,'_INV'):M.book,partnerCode:M.code,partnerName:M.name,branch:M.branch,formula:M.formula,salesperson:M.sales,warehouse:M.wh,project:M.project==='—'?'':M.project,
  ref:M.refs==='—'?'':M.refs,dueDate:o.dueDate||(o.draft&&o.draft.dueDate)||'',terms:M.terms,vat:M.vatPct,
  lines:M.lines.map(l=>({no:l.i,code:l.code,sku:l.sku,name:l.name,qty:l.qty,unit:l.unit,price:l.price,discount:l.disc||0,vat:l.vat,amount:l.amt,lineType:l.lineType,refPrice:l.refPrice||0})),subtotal:M.sub,tax:M.tax,total:M.net}}
const trSend=cr7Send;cr7Send=function(cmd,payload,key,orderId){if(/^(iv|so|ts)\.create$/.test(cmd)&&orderId&&payload&&typeof payload==='object'&&!payload.doc){const o=db.orders.find(x=>x.id===orderId);
  if(o)try{payload=Object.assign({},payload,{doc:trPayloadDoc(o,cmd)});if(cmd==='ts.create')Object.assign(payload,{lines:(payload.lines||[]).map(l=>Object.assign({},l,{price:trMinPrice(l.sku)})),priceBasis:'minSale'})}catch(e){console.warn('tr payload',e)}}
 return trSend.call(this,cmd,payload,key,orderId)};

/* ---------------------------------------------------------------- 5 · create page: ③ the draft, live while picking */
function trJeOrder(){if(!JE||JE.mode==='po')return null;const p=jeCust(),ch=jeChosen(),now=Date.now();
 if(JE.mode==='ns'){const ty=JE.ns.type;if(!ty)return null;const kol=cr7NsIsKol(ty),pid=kol?CR7_NS_KOL:p&&p.id;if(!pid)return null;
  const lines=ch.filter(([,l])=>l.qty>0).map(([sku,l])=>({sku,qty:+l.qty,price:0,lineType:'tester'}));if(!lines.length)return null;const N=JE.ns;
  return{id:'',partner:pid,customer:kol?(String(N.name||'').trim()||'—'):p.name,kind:'nonsale',nsType:ty,campaign:String(N.campaign||'').trim(),prBox:!!N.prBox,lines,vat:7,address:N.address||'',billingAddress:N.address||'',phone:N.phone||'',salesOwner:kol?'Marcom':(p&&p.sales)||'',events:[],time:now,draft:{docType:'TS'}}}
 if(!p)return null;const lines=[];ch.forEach(([sku,l])=>{if(l.qty>0)lines.push({sku,qty:+l.qty,price:jeLinePrice(sku,l,p),lineType:'sale',note:l.note});if(l.tester>0)lines.push({sku,qty:+l.tester,price:0,lineType:'tester',note:l.note})});if(!lines.length)return null;
 const o={id:'',partner:p.id,customer:p.name,lines,vat:7,channel:'originManual',payment:'transfer',externalId:JE.mode==='proof'?String(JE.proof.ref||'').trim():'',dueDate:JE.due||'',salesOwner:p.sales||'',address:p.address||'',billingAddress:p.address||'',events:[],time:now,
  proof:JE.mode==='proof'&&JE.proof.files.length?{files:JE.proof.files.map(x=>({name:x.name,url:x.url||''}))}:undefined};o.kind=cr7Kind(o);o.draft={docType:CR7_DOCTYPE[o.kind]||null};return o}
function trPrevHTML(){let o=null,doc='';try{o=trJeOrder();if(o)doc=jdDocHTML(o,window.innerWidth<900)}catch(e){console.warn('tr prev',e);o=null}
 const noSale=!!o&&JE.mode!=='ns'&&!o.lines.some(trSale);
 return`<section class="panel tr-prev" id="trPrev" data-tr-prev><div class="panelhead"><h2>${t('trPrevH')}</h2><span class="small muted">${t('trPrevSub')}</span></div>
  ${noSale?`<div class="panelbody"><p class="pill warn" data-tr-nosale>⚑ ${t('trPrevNoSale')}</p></div>`:''}${o?`<div class="tr-prev-doc">${doc}</div>`:`<div class="panelbody"><div class="empty">${t('trPrevEmpty')}</div></div>`}</section>`}
const trPage=jePage;jePage=function(){const h=trPage.apply(this,arguments);if(!JE||JE.mode==='po'||h.indexOf('id="jeSum"')<0)return h;const i=h.indexOf('<div class="je-sum" id="jeSum"');return i<0?h:h.slice(0,i)+trPrevHTML()+h.slice(i)};
function trPrevRefresh(){const b=document.getElementById('trPrev');if(b&&view==='orderEntry')b.outerHTML=trPrevHTML()}
const trRow=jeRow;jeRow=function(){const r=trRow.apply(this,arguments);trPrevRefresh();return r};
let trPrevT=0;['input','change'].forEach(ev=>document.addEventListener(ev,e=>{if(view!=='orderEntry'||!document.getElementById('trPrev'))return;if(e.target&&e.target.closest&&e.target.closest('#trPrev'))return;clearTimeout(trPrevT);trPrevT=setTimeout(trPrevRefresh,160)}));

/* ---------------------------------------------------------------- 6 · the Draft dialog: the same document under the lines, live */
function trDlgHTML(){if(!cr7Ed)return'';const o=db.orders.find(x=>x.id===cr7Ed.id);if(!o)return'';const d=cr7Ed.draft||{};
 const po=Object.assign({},o,{lines:(d.lines||[]).filter(l=>l.sku&&+l.qty>0).map(l=>Object.assign({},l,{qty:+l.qty,price:+l.price||0})),externalId:d.ref||o.externalId||'',dueDate:d.dueDate||o.dueDate||'',draft:Object.assign({},o.draft||{},{docType:d.docType||(o.draft&&o.draft.docType)})});
 let doc='';try{doc=po.lines.length?jdDocHTML(po,true):''}catch(e){console.warn('tr dlg',e)}return`<div class="tr-dlg" id="trDlg" data-tr-dlg><h3>${t('trDlgH')}</h3>${doc||`<div class="empty">${t('trPrevEmpty')}</div>`}</div>`}
const trPaint=cr7DraftPaint;cr7DraftPaint=function(){const r=trPaint.apply(this,arguments);const f=document.getElementById('cr7DraftForm'),a=f&&f.querySelector('.dialogactions');if(a&&!f.querySelector('#trDlg'))a.insertAdjacentHTML('beforebegin',trDlgHTML());return r};
let trDlgT=0;document.addEventListener('input',e=>{const f=e.target&&e.target.closest&&e.target.closest('#cr7DraftForm');if(!f||!cr7Ed)return;clearTimeout(trDlgT);trDlgT=setTimeout(()=>{try{cr7DraftRead();const b=document.getElementById('trDlg');if(b)b.outerHTML=trDlgHTML()}catch(err){}},180)});
