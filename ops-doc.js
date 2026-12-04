/* ops-doc.js — v1.8.4 · the order reads like its TRCLOUD document (asked 4 Dec 2026, with a TRCLOUD screen)
   Assignment bar (salesperson · document book · project · warehouse · type) → header (partner code · name · reference · organisation · branch ·
   formula · issue date · address · days · due date · email · phone · tax ID · tax invoice no) → lines (# · code · product · qty · price before VAT ·
   discount · VAT · amount before VAT) → totals (discount · total · VAT · net) · payment terms · attached files.
   Drawer: the plain "items" table becomes the compact document. Full page (#order/<id>): the old 7-step page (order → payment → quota → SO → IV →
   pack → ship + payment panel) is replaced by the CR-07 journey + this document + the history; work goes on in the order drawer.
   Values TRCLOUD keeps but the demo has no data for (organisation · e-mail · tax ID) show "—", never invented. */
Object.assign(dict.th,{jdIV:'ใบแจ้งหนี้ / ใบกำกับภาษี',jdSO:'ใบสั่งขาย (SO · ฝากขาย)',jdTS:'ใบเบิกสินค้า (ไม่คิดเงิน)',jdDraftT:'ร่างเอกสาร',jdNotSent:'ยังไม่ส่ง TRCLOUD',jdSent:'บันทึกใน TRCLOUD แล้ว',jdStuckS:'ค้างส่ง TRCLOUD',
 jdSales:'พนักงานขาย',jdBook:'สมุดเอกสาร',jdProject:'โครงการ',jdWh:'คลัง',jdType:'ประเภท',jdCode:'รหัสคู่ค้า',jdName:'ชื่อ',jdRef:'เอกสารอ้างอิง',jdOrg:'องค์กร',jdBranch:'สาขา',jdFormula:'สูตร',jdIssue:'วันที่ออกเอกสาร',jdAddr:'ที่อยู่',jdDays:'#จำนวนวัน',jdDue:'วันครบกำหนด',
 jdEmail:'อีเมล',jdPhone:'โทรศัพท์',jdTaxId:'เลขประจำตัวผู้เสียภาษี',jdTaxNo:'เลขที่ใบกำกับภาษี',jdCodeH:'รหัส',jdProd:'สินค้า',jdQty:'จำนวน',jdPrice:'ราคา ไม่รวมภาษี',jdDisc:'ส่วนลด',jdAmt:'มูลค่าก่อนภาษี',jdSum:'รวม',jdTax:'ภาษี',jdNet:'รวมสุทธิ',
 jdTerms:'เงื่อนไขการชำระเงิน',jdUrl:'Attached URL',jdHQ:'สำนักงานใหญ่',jdPcs:'ชิ้น',jdTester:'Tester',jdNoFile:'ไม่มีไฟล์แนบ',jdWork:'ทำงานต่อในแผงคำสั่งซื้อ',jdBackNote:'เอกสารแบบ TRCLOUD · ทำงานต่อในแผงคำสั่งซื้อ',jdJourney:'เส้นทางคำสั่งซื้อ',jdEvents:'ประวัติ',
 jdT_credit:'เครดิต {n} วัน · ครบกำหนด {d}',jdT_credit0:'เครดิต {n} วัน (นับจากวันออก IV)',jdT_pre:'โอนก่อนส่งสินค้า',jdT_ns:'ไม่คิดเงิน (ส่งของไม่คิดเงิน)',jdT_cod:'เก็บเงินปลายทาง (COD)',jdT_online:'ชำระผ่านช่องทางออนไลน์',
 jdF_consign:'Credit[IV] - ลูกหนี้สินค้าฝากขาย',jdF_credit:'Credit[IV] - ลูกหนี้การค้า',jdF_cash:'Cash[IV] - ขายเงินสด',jdF_online:'Cash[IV] - ขายออนไลน์',jdF_ns:'TS - เบิกสินค้าไม่คิดเงิน'});
Object.assign(dict.en,{jdIV:'Invoice / tax invoice',jdSO:'Sales order (SO · consignment)',jdTS:'Stock issue (free of charge)',jdDraftT:'Draft document',jdNotSent:'Not sent to TRCLOUD',jdSent:'Recorded in TRCLOUD',jdStuckS:'Stuck on the way to TRCLOUD',
 jdSales:'Salesperson',jdBook:'Document book',jdProject:'Project',jdWh:'Warehouse',jdType:'Type',jdCode:'Partner code',jdName:'Name',jdRef:'Reference',jdOrg:'Organisation',jdBranch:'Branch',jdFormula:'Formula',jdIssue:'Issue date',jdAddr:'Address',jdDays:'#Days',jdDue:'Due date',
 jdEmail:'E-mail',jdPhone:'Phone',jdTaxId:'Tax ID',jdTaxNo:'Tax invoice no.',jdCodeH:'Code',jdProd:'Product',jdQty:'Qty',jdPrice:'Price before VAT',jdDisc:'Discount',jdAmt:'Amount before VAT',jdSum:'Total',jdTax:'VAT',jdNet:'Net total',
 jdTerms:'Payment terms',jdUrl:'Attached URL',jdHQ:'Head office',jdPcs:'pcs',jdTester:'Tester',jdNoFile:'No attachment',jdWork:'Continue in the order drawer',jdBackNote:'TRCLOUD-style document · work continues in the order drawer',jdJourney:'Order journey',jdEvents:'History',
 jdT_credit:'{n} days credit · due {d}',jdT_credit0:'{n} days credit (from the IV date)',jdT_pre:'Pay before delivery',jdT_ns:'Free of charge (free shipment)',jdT_cod:'Cash on delivery (COD)',jdT_online:'Paid through the online channel',
 jdF_consign:'Credit[IV] - consignment receivable',jdF_credit:'Credit[IV] - trade receivable',jdF_cash:'Cash[IV] - cash sale',jdF_online:'Cash[IV] - online sale',jdF_ns:'TS - free stock issue'});

const JD_GROUP={MT:['Modern Trade','MODERNTRADE'],TT:['Traditional Trade','TRADITIONALTRADE'],EC:['E-Commerce','ECOMMERCE'],DIRECT:['Direct','DIRECT']};
function jdDate(x){if(!x)return'—';const d=new Date(x);return isNaN(d)?'—':d.toLocaleDateString('en-GB',{timeZone:'Asia/Bangkok',day:'2-digit',month:'2-digit',year:'numeric'})}
/* everything the document shows, from the order + partner + TRCLOUD document (one place, so the drawer and the page agree) */
function jdModel(o){const p=partner(o.partner)||{id:o.partner,name:o.customer||'—',type:''},d=orderDoc(o),kind=typeof cr7Kind==='function'?cr7Kind(o):'',ns=kind==='nonsale',consign=kind==='mt-consign'||o.mtMode==='consign';
 const g=JD_GROUP[p.type]||[p.type||'—',String(p.type||'OTHER').toUpperCase()],docType=d?(d.invoice||d.ivNo?'IV':d.so?'SO':d.docType||''):'',no=d?(d.invoice||d.ivNo||d.so||d.tsNo||d.no||''):'';
 const flags=typeof cr7Flags==='function'?cr7Flags(o).map(f=>f.key||f):[],stuck=flags.includes('docStuck');
 const credit=ns||p.type==='EC'?'none':o.payment==='cod'?'cod':typeof jeCredit==='function'?String(jeCredit(p)):'30',days=/^\d+$/.test(credit)?+credit:0;
 const issue=d?(d.invoiceTime||d.time||null):null,due=issue&&days?issue+days*864e5:null;
 const formula=ns?'jdF_ns':consign?'jdF_consign':p.type==='EC'?'jdF_online':credit==='pre'||credit==='cod'?'jdF_cash':'jdF_credit';
 const terms=ns?t('jdT_ns'):credit==='cod'?t('jdT_cod'):p.type==='EC'?t('jdT_online'):credit==='pre'?t('jdT_pre'):due?tp('jdT_credit',{n:days,d:jdDate(due)}):tp('jdT_credit0',{n:days||30});
 const book=g[1]+'_'+(ns?'TS':docType==='SO'||(!d&&consign)?'SO':'INV'),wh=consign?'WH_'+String(p.name||'').toUpperCase().replace(/[^A-Z0-9]/g,''):'WH_CHARMISS';
 const refs=[d&&d.so&&docType!=='SO'?d.so:'',o.externalId||''].filter(Boolean).join(' · ')||'—';
 const files=[];(o.proof&&o.proof.files||[]).forEach(f=>files.push({name:f.name,url:f.url||''}));if(o.externalId&&!(o.proof&&o.proof.files&&o.proof.files.length))files.push({name:'PO '+o.externalId+'.pdf',url:''});
 if(o.shippop&&o.shippop.label)files.push({name:o.shippop.label,url:''});if(o.pod&&o.pod.no)files.push({name:'POD-'+o.pod.no+'.pdf',url:''});
 const vat=+o.vat||0,lines=getOrderLines(o).map((l,i)=>{const m=(typeof masterSku==='function'?masterSku(l.sku):null)||{},disc=+(l.disc||l.discount||0),amt=(+l.qty||0)*(+l.price||0)-disc;
  return{i:i+1,sku:l.sku,code:m.erp||l.sku,barcode:m.barcode||l.sku,name:m.name||(typeof product==='function'&&product(l.sku)||[])[1]||'',qty:+l.qty||0,unit:m.unit==='pcs'||!m.unit?t('jdPcs'):m.unit,price:+l.price||0,disc,vat:ns?0:vat,amt,tester:l.lineType==='tester'||l.tester,note:l.note||''}});
 const tot=typeof orderTotals==='function'?orderTotals(o):{sub:lines.reduce((s,l)=>s+l.amt,0),tax:0,total:0};
 return{o,p,d,ns,consign,docType,no,stuck,title:ns?'jdTS':docType==='SO'?'jdSO':docType?'jdIV':'jdDraftT',state:stuck?'jdStuckS':!d?'jdNotSent':'jdSent',stateCls:stuck?'bad':!d?'warn':'ok',
  sales:o.salesOwner||p.sales||'—',book,project:o.campaign||o.project||'—',wh,type:g[0]+(p.channel&&p.channel!==g[0]?' - '+p.channel:''),code:p.erpCode||('C-'+({MT:'MT',TT:'TT',EC:'EC',DIRECT:'DR'}[p.type]||'X')+'-'+String(p.id).toUpperCase().replace(/^DIRECT-/,'').replace(/[^A-Z0-9]/g,'')),name:p.name||o.customer||'—',refs,org:p.legalName||'—',branch:p.branch||t('jdHQ'),
  formula:t(formula),issue,days,due,addr:o.billingAddress||o.address||'—',email:p.email||'—',phone:o.phone||p.phone||'—',taxId:p.taxId||'—',taxNo:d&&(d.invoice||d.ivNo)||'—',lines,
  disc:lines.reduce((s,l)=>s+l.disc,0),sub:tot.sub,tax:tot.tax,net:tot.total,terms,files}}
/* compact = the drawer (2-column header · 5-column lines) */
function jdDocHTML(o,compact){const M=jdModel(o),f=(k,v,wide)=>`<div${wide?' class="jd-wide"':''}><dt>${t(k)}</dt><dd>${esc(v==null||v===''?'—':String(v))}</dd></div>`;
 const head=compact?[f('jdCode',M.code),f('jdName',M.name),f('jdRef',M.refs),f('jdFormula',M.formula),f('jdIssue',jdDate(M.issue)),f('jdDue',jdDate(M.due)),f('jdTaxNo',M.taxNo),f('jdBranch',M.branch)]
  :[f('jdCode',M.code),f('jdName',M.name),f('jdRef',M.refs),f('jdOrg',M.org),f('jdBranch',M.branch),f('jdFormula',M.formula),f('jdIssue',jdDate(M.issue)),f('jdAddr',M.addr,true),f('jdDays',M.days||'—'),f('jdDue',jdDate(M.due)),f('jdEmail',M.email),f('jdPhone',M.phone),f('jdTaxId',M.taxId),f('jdTaxNo',M.taxNo)];
 const prod=l=>`<b>${esc(l.barcode)}</b><small>${esc(l.name)}${l.tester?` · <span class="pill">${t('jdTester')}</span>`:''}${l.note?` · ${esc(l.note)}`:''}</small>`;
 const rows=M.lines.map(l=>compact?`<tr><td>${l.i}</td><td>${prod(l)}</td><td class="num">${n(l.qty)} ${esc(l.unit)}</td><td class="num">${money(l.price)}</td><td class="num">${money(l.amt)}</td></tr>`
  :`<tr><td>${l.i}</td><td><b>${esc(l.code)}</b></td><td>${prod(l)}</td><td class="num">${n(l.qty)} ${esc(l.unit)}</td><td class="num">${money(l.price)}</td><td class="num">${l.disc?money(l.disc):'—'}</td><td class="num">${l.vat}%</td><td class="num">${money(l.amt)}</td></tr>`).join('');
 const th=compact?`<th>#</th><th>${t('jdProd')}</th><th class="num">${t('jdQty')}</th><th class="num">${t('jdPrice')}</th><th class="num">${t('jdAmt')}</th>`
  :`<th>#</th><th>${t('jdCodeH')}</th><th>${t('jdProd')}</th><th class="num">${t('jdQty')}</th><th class="num">${t('jdPrice')}</th><th class="num">${t('jdDisc')}</th><th class="num">VAT ${M.ns?0:(+o.vat||0)}%</th><th class="num">${t('jdAmt')}</th>`;
 const files=M.files.length?M.files.map(x=>x.url?`<a class="jd-file" href="${esc(x.url)}" target="_blank" rel="noopener">📎 ${esc(x.name)}</a>`:`<span class="jd-file">📎 ${esc(x.name)}</span>`).join(''):`<span class="muted">${t('jdNoFile')}</span>`;
 return `<section class="jd${compact?' jd-c':''}" data-jd="${esc(o.id)}"><div class="jd-top"><div><span class="jd-kind">${t(M.title)}</span><b class="jd-no" data-jd-no>${esc(M.no||(o.draft&&o.draft.docType?o.draft.docType+' · '+t('jdDraftT'):'—'))}</b></div><span class="pill ${M.stateCls}" data-jd-state>${t(M.state)}</span></div>
<div class="jd-assign"><span><i>${t('jdSales')}</i>${esc(M.sales)}</span><span><i>${t('jdBook')}</i>${esc(M.book)}</span><span><i>${t('jdProject')}</i>${esc(M.project)}</span><span><i>${t('jdWh')}</i>${esc(M.wh)}</span><span class="jd-type"><i>${t('jdType')}</i>${esc(M.type)}</span></div>
<dl class="jd-grid">${head.join('')}</dl><div class="tablewrap"><table class="jd-lines"><thead><tr>${th}</tr></thead><tbody>${rows}</tbody></table></div>
<div class="jd-foot"><div class="jd-terms"><b>${t('jdTerms')}</b><p data-jd-terms>${esc(M.terms)}</p><b>${t('jdUrl')}</b><div class="jd-files">${files}</div></div>
<dl class="jd-tot"><div><dt>${t('jdDisc')}</dt><dd>${money(M.disc)}</dd></div><div><dt>${t('jdSum')}</dt><dd>${money(M.sub)}</dd></div><div><dt>${t('jdTax')}</dt><dd>${money(M.tax)}</dd></div><div class="jd-net"><dt>${t('jdNet')}</dt><dd data-jd-net>฿${money(M.net)}</dd></div></dl></div></section>`}

/* drawer: the plain items table → the compact document (same place: under the journey and "now") */
const jdDrawerBefore=cr6OrderHTML;cr6OrderHTML=function(o,back){const h=jdDrawerBefore(o,back);if(!o)return h;try{const tpl=document.createElement('template');tpl.innerHTML=h;const tb=tpl.content.querySelector('table.cr6-lines');if(!tb)return h;
 const wrap=tb.closest('.tablewrap')||tb,h3=wrap.previousElementSibling&&wrap.previousElementSibling.tagName==='H3'?wrap.previousElementSibling:null;const box=document.createElement('div');box.innerHTML=jdDocHTML(o,true);
 wrap.replaceWith(box.firstElementChild);if(h3)h3.remove();return tpl.innerHTML}catch(e){console.warn('jd drawer',e);return h}};

/* full page: back · title (stage + flags) · journey + now (from the drawer, read-only) · the document · history */
function jdPage(o){const tpl=document.createElement('template');tpl.innerHTML=cr6OrderHTML(o);const R=tpl.content,ol=R.querySelector('ol.jn-line,ol[data-cr7-tl]'),now=R.querySelector('[data-jn-now]');
 if(now)now.querySelectorAll('.cr6-acts,button,[data-cr7-next-wait]').forEach(x=>x.remove());
 const ev=[...(o.events||[])].reverse().map(e=>`<div class="order-event"><i class="${/Fail|Stuck/.test(e.key)?'event-failed':''}"></i><b>${esc(t(e.key))}</b><small>${esc(e.detail||'')}</small><small>${esc(fmtDateTime(e.time))} · ${esc(e.actorName||t(e.actor||'')||'')}</small></div>`).join('');
 const chips=(typeof cr7StageChip==='function'?cr7StageChip(o):'')+(typeof cr7FlagChips==='function'?cr7FlagChips(o):'');
 return `<div class="workspace-topline"><button id="backOrders">← ${t('backOrders')}</button><span class="muted">${t('jdBackNote')}</span></div>
<div class="jd-page" data-jd-page="${esc(o.id)}"><div class="jd-ptitle"><div><div class="eyebrow">${esc(t(o.channel||''))}${o.externalId?' · '+esc(o.externalId):''}</div><h1>${esc(o.id)}</h1><div class="jd-chips">${chips}</div></div><div class="jd-pacts"><button type="button" class="primary" data-jd-work="${esc(o.id)}">${t('jdWork')} →</button></div></div>
<section class="panel jd-jpanel"><div class="panelhead"><h2>${t('jdJourney')}</h2></div><div class="panelbody">${ol?ol.outerHTML:''}${now?now.outerHTML:''}</div></section>
${jdDocHTML(o,false)}
<section class="panel"><div class="panelhead"><h2>${t('jdEvents')}</h2></div><div class="event-timeline">${ev}</div></section></div>`}
const jdWsBefore=orderWorkspace;orderWorkspace=function(o){if(!o||!canAccessOrder(o))return jdWsBefore(o);try{return jdKeep(o)+jdPage(o)}catch(e){console.warn('jd page',e);return jdWsBefore(o)}};
/* v1.9.2 fix: keep the ATP banner (stock short → when it arrives) of the older order page above the document */
function jdKeep(o){if(orderDoc(o)||!liveOrder(o))return'';const tpl=document.createElement('template');tpl.innerHTML=jdWsBefore(o);return[...tpl.content.querySelectorAll('.sup-atp-box')].map(e=>e.outerHTML).join('')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-jd-work]');if(!b||!session)return;e.preventDefault();cr6OrderDrawer(b.dataset.jdWork)});
