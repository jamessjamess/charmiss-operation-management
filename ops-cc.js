/* ops-cc.js — v1.9.5 · การจัดการข้อมูล › นำเข้าสต็อกฝากขาย (asked 4 Dec 2026)
   Consignment partners (7-Eleven · Watsons · …) send their shelf stock / count report. One file = one account × one count date (a Date column, if there is
   one, wins). Flow: status per account (last count · SKUs · rows off) → ⤓ template (the SKUs at that account with the calculated stock, "Counted" blank)
   → upload XLSX / CSV → check (SKU or partner code / barcode → SKU, counted vs calculated, difference %) → import.
   Stored like the Sales Out intake: IndexedDB (Data.Store key 'cc_intake'), key = account × date × SKU (a new file replaces the same key), merged into the
   Supply table consign_count (source "partner:<batch>") → the calculated stock is never overwritten; a difference over the count tolerance shows in
   "ตรวจนับไม่ตรง" (งาน Supply) and on the consignment page (calculated vs counted). Delete a batch = its rows leave. Read-only toward orders / quota / WMS. */
Object.assign(dict.th,{ccImport:'นำเข้าสต็อกฝากขาย',ccSub:'รับรายงานสต็อกคงเหลือ / ผลนับหน้าร้านจากคู่ค้าฝากขาย → เทียบกับสต็อกที่ระบบคำนวณ',
 ccNote:'คู่ค้าส่งรายงานสต็อกคงเหลือ (หรือผลนับหน้าร้าน) → นำเข้า → ระบบเทียบกับสต็อกฝากขายที่คำนวณ · ไม่ทับยอดที่คำนวณ — ต่างเกิน {p}% ขึ้นที่ "ตรวจนับไม่ตรง" (งาน Supply) และหน้าฝากขาย',
 ccStatus:'สถานะรายงานล่าสุดของคู่ค้า',ccAcc:'คู่ค้า',ccLast:'นับ / รายงานล่าสุด',ccAgo:'{n} วันก่อน',ccNever:'ยังไม่มีรายงาน',ccSkus:'SKU ที่นับ',ccOffN:'ไม่ตรง',ccOffV:'มูลค่าต่าง',ccDo:'นำเข้า',
 ccUpload:'นำเข้าไฟล์',ccDate:'ณ วันที่ (วันที่นับ)',ccFile:'ไฟล์ XLSX / CSV',ccTpl:'⤓ Template ของคู่ค้านี้',ccTplNote:'Template = SKU ที่ฝากอยู่ที่คู่ค้านี้ + ยอดที่ระบบคำนวณ ณ วันที่ — ให้คู่ค้ากรอกคอลัมน์ Counted แล้วส่งกลับ',
 ccPreview:'ตรวจก่อนนำเข้า',ccCalc:'ระบบคำนวณ',ccCount:'นับได้',ccDiff:'ต่าง',ccOk:'ตรง',ccOff:'ไม่ตรง',ccErr:'ผิดพลาด',ccImportBtn:'นำเข้า {n} แถว',ccCancel:'ยกเลิก',
 ccImported:'นำเข้าแล้ว {n} แถว · ไม่ตรง {v} แถว · แทนที่ {r}',ccHistory:'ประวัติการนำเข้า',ccDel:'ลบ',ccDelConfirm:'ลบชุดนำเข้า {id}? แถวของชุดนี้จะถูกลบออก',ccDeleted:'ลบ {id} แล้ว',
 ccE_sku:'ไม่พบ SKU / รหัสคู่ค้า',ccE_qty:'จำนวนต้องเป็นตัวเลข ≥ 0',ccE_cols:'ไม่พบคอลัมน์ SKU และจำนวนคงเหลือ (Counted / คงเหลือ / Qty)',ccE_acc:'เลือกคู่ค้าฝากขาย',ccE_date:'วันที่ไม่ถูกต้อง หรือเลยวันที่ข้อมูลล่าสุด',ccE_file:'อ่านไฟล์ไม่ได้',ccE_none:'ไม่มีแถวที่นำเข้าได้',
 ccReadOnly:'ดูอย่างเดียว — นำเข้าได้เฉพาะผู้มีสิทธิ์นำเข้าข้อมูล Supply',ccReplace:'จะแทนที่ยอดเดิม {n} แถว (คู่ค้า × วันที่ × SKU เดียวกัน)',ccGoCount:'ดูงาน ตรวจนับไม่ตรง →',ccRows:'{n} แถว',ccWhen:'นำเข้าเมื่อ',ccBy:'โดย',ccFileCol:'ไฟล์',
 ccSum:'{n} แถว · ตรง {ok} · ไม่ตรง {off} · ผิดพลาด {err}',ccImportEvent:'นำเข้าสต็อกฝากขาย',ccLine:'แถว',ccCode:'รหัสในไฟล์',ccNoAcc:'ยังไม่มีคู่ค้าฝากขาย',ccNoHist:'ยังไม่มีการนำเข้า'});
Object.assign(dict.en,{ccImport:'Consignment stock import',ccSub:'Shelf stock / count reports from consignment partners → compared with the calculated stock',
 ccNote:'Partners send their remaining stock (or a shelf count) → import → compared with the calculated consignment stock · the calculation is not overwritten — a difference over {p}% shows in "Count variance" (Supply work) and on the consignment page',
 ccStatus:'Latest report per partner',ccAcc:'Partner',ccLast:'Last count / report',ccAgo:'{n} days ago',ccNever:'No report yet',ccSkus:'SKUs counted',ccOffN:'Off',ccOffV:'Value off',ccDo:'Import',
 ccUpload:'Import a file',ccDate:'As of (count date)',ccFile:'XLSX / CSV file',ccTpl:'⤓ Template for this partner',ccTplNote:'Template = the SKUs at this partner + the calculated stock on the date — the partner fills "Counted" and sends it back',
 ccPreview:'Check before import',ccCalc:'Calculated',ccCount:'Counted',ccDiff:'Diff.',ccOk:'Match',ccOff:'Off',ccErr:'Error',ccImportBtn:'Import {n} rows',ccCancel:'Cancel',
 ccImported:'Imported {n} rows · {v} off · {r} replaced',ccHistory:'Import history',ccDel:'Delete',ccDelConfirm:'Delete batch {id}? Its rows are removed',ccDeleted:'{id} deleted',
 ccE_sku:'SKU / partner code not found',ccE_qty:'Quantity must be a number ≥ 0',ccE_cols:'Columns SKU and remaining (Counted / Qty) not found',ccE_acc:'Pick a consignment partner',ccE_date:'Date not valid or after the latest data',ccE_file:'Cannot read the file',ccE_none:'No row to import',
 ccReadOnly:'Read-only — only users with the Supply import right can import',ccReplace:'{n} existing rows will be replaced (same partner × date × SKU)',ccGoCount:'Open "Count variance" →',ccRows:'{n} rows',ccWhen:'Imported',ccBy:'By',ccFileCol:'File',
 ccSum:'{n} rows · {ok} match · {off} off · {err} errors',ccImportEvent:'Consignment stock import',ccLine:'Row',ccCode:'Code in file',ccNoAcc:'No consignment partner yet',ccNoHist:'Nothing imported yet'});

/* ---------------------------------------------------------------- storage + merge into consign_count */
const CC_KEY='cc_intake';
let cc={batches:[],rows:[]},ccRev=0,ccDraft=null,ccAcc='',ccDay='';
Supply.ccReady=(async()=>{try{const all=await Data.Store.all(),v=all[CC_KEY];if(v&&Array.isArray(v.rows)){cc={batches:v.batches||[],rows:v.rows};ccRev++}}catch(e){}})();
async function ccSave(){ccRev++;try{await Data.Store.put(CC_KEY,{batches:cc.batches,rows:cc.rows,at:new Date().toISOString()})}catch(e){toast(t('ccE_file'))}}
const ccClearBefore=Data.Store.clear;Data.Store.clear=async function(){cc={batches:[],rows:[]};ccRev++;return ccClearBefore.apply(this,arguments)};
const ccResetBefore=supResetDataset;supResetDataset=async function(ds){try{await Data.Store.del(CC_KEY)}catch(e){}cc={batches:[],rows:[]};ccRev++;return ccResetBefore(ds)};
const ccKeyBefore=Supply.feedKey;Supply.feedKey=function(){return(ccKeyBefore?ccKeyBefore():'')+'|cc:'+ccRev};
const ccMergeBefore=Supply.intakeMerge;Supply.intakeMerge=function(base){const b=ccMergeBefore?ccMergeBefore(base):base;if(!b||!cc.rows.length)return b;
 const keys=new Set(cc.rows.map(r=>r.a+'|'+r.d+'|'+r.s)),day=v=>{const x=Calc.dn(v);return x==null?'':Calc.iso(x)};
 return Object.assign({},b,{consign_count:(b.consign_count||[]).filter(r=>!keys.has(r.account_id+'|'+day(r.date)+'|'+r.sku)).concat(cc.rows.map(r=>({date:r.d,account_id:r.a,sku:r.s,qty:r.q,source:'partner:'+r.b})))})};

/* ---------------------------------------------------------------- access · menu · page plumbing */
function ccCanSee(){return!!session&&workIdentityValid()&&typeof fuCan==='function'&&fuCan('supply.view')&&(fuCan('supply.import')||['admin','planner','director','ceo'].includes(session.role)||(typeof supCanVisit==='function'&&supCanVisit('supIntake')))}
function ccCan(){return!!session&&typeof inCan==='function'&&inCan()}
(()=>{const dg=CR4_NAV.find(x=>x[0]==='data');if(!dg||dg[2].includes('ccImport'))return;const i=dg[2].indexOf('supIntake');dg[2].splice(i<0?dg[2].length:i+1,0,'ccImport')})();
if(!OPS_VIEWS_CR6.includes('ccImport'))OPS_VIEWS_CR6.push('ccImport');
const ccWsNav=workspaceNav;workspaceNav=function(){let h=ccWsNav();if(session&&workCanVisit('ccImport')&&!h.includes('data-view="ccImport"'))h+=`<button data-view="ccImport"><span>⇪</span>${esc(t('ccImport'))}</button>`;return h};
const ccVisit=workCanVisit;workCanVisit=function(v){if(v==='ccImport')return ccCanSee();return ccVisit(v)};
const ccPageFn=page;page=function(){if(view==='ccImport')return ccCanSee()?ccPage():`<section class="panel"><div class="empty">${t('workDenied')}</div></section>`;return ccPageFn()};
const ccBind=bind;bind=function(){ccBind();if(view==='ccImport'){const m=document.querySelector('.pagehead .heading .muted');if(m)m.textContent=t('ccSub')}};
const ccLogout=logoutForUserSwitch;logoutForUserSwitch=function(){ccLogout();ccDraft=null;ccAcc='';ccDay=''};

/* ---------------------------------------------------------------- model */
function ccAccs(){try{return typeof inAccounts==='function'?inAccounts():[]}catch{return[]}}
function ccAsOf(){return Supply.defaultAsOf()}
function ccCalc(i,j,d){try{return Math.round(Calc.stockAt(Supply.App.DB,i,d+1).cons[j]||0)}catch{return 0}}
function ccTol(){return typeof SQ_CNT_OK!=='undefined'?SQ_CNT_OK:2}
function ccOffOf(calc,q){const diff=q-calc,pct=calc>0?diff/calc*100:(diff===0?0:null);return{diff,pct,off:pct==null||Math.abs(pct)>ccTol()}}
function ccStatus(){const A=Supply.App,DB=A.DB,as=ccAsOf(),rows=typeof sqCountRows==='function'?sqCountRows(A,as):[],list=(A.raw&&A.raw.consign_count)||[];
 return ccAccs().map(a=>{let last=null;list.forEach(r=>{if(String(r.account_id).trim()!==a.account_id)return;const d=Calc.dn(r.date);if(d!=null&&d<=as&&(last==null||d>last))last=d});
  const mine=rows.filter(c=>c.accId===a.account_id),off=mine.filter(c=>c.pct==null||Math.abs(c.pct)>ccTol());
  return{a,last,skus:last==null?0:list.filter(r=>String(r.account_id).trim()===a.account_id&&Calc.dn(r.date)===last).length,off:off.length,offV:off.reduce((s,c)=>s+Math.abs(c.diffV||0),0)}})}
function ccSkuOf(acc,code){const DB=Supply.App.DB,c=String(code==null?'':code).trim();if(!c)return null;if(DB.skuIdx.has(c))return c;
 const m=typeof inCfg==='function'?inCfg(acc).map||{}:{};if(m[c]&&DB.skuIdx.has(m[c]))return m[c];
 const pm=(db.productMaster||[]).find(p=>String(p.barcode||'')===c||String(p.erpSku||'')===c);return pm&&DB.skuIdx.has(pm.sku)?pm.sku:null}
/** {headers, rows} of a file → draft {acc, d, file, rows:[{line, code, sku, q, calc, diff, pct, off, err}], replace} */
function ccParse(acc,d,data,file){const DB=Supply.App.DB,j=DB.accIdx.get(acc);if(j==null||!DB.accounts[j].is_consignment)return{ok:false,error:t('ccE_acc')};
 const H=data.headers||[],f=re=>H.find(x=>re.test(String(x)))||'',kS=f(/^sku$|sku|code|รหัส|item|barcode|บาร์โค้ด/i),kQ=f(/count|นับ|คงเหลือ|remain|on\s*hand|stock/i)||f(/qty|จำนวน/i),kD=f(/date|วันที่/i);
 if(!kS||!kQ)return{ok:false,error:t('ccE_cols')};
 const out=[];(data.rows||[]).forEach((o,k)=>{const code=o[kS],raw=o[kQ];if((code===''||code==null)&&(raw===''||raw==null))return;
  const dd=kD&&o[kD]!==''&&o[kD]!=null&&typeof inParseDay==='function'?inParseDay(o[kD]):d,sku=ccSkuOf(acc,code),q=Number(String(raw).replace(/,/g,'')),row={line:k+2,code:String(code==null?'':code),sku,q,d:dd};
  if(dd==null||dd>DB.maxAsOf)row.err=t('ccE_date');else if(!sku)row.err=t('ccE_sku');else if(raw===''||!isFinite(q)||q<0)row.err=t('ccE_qty');
  if(!row.err){row.calc=ccCalc(DB.skuIdx.get(sku),j,dd);Object.assign(row,ccOffOf(row.calc,q));row.q=Math.round(q)}out.push(row)});
 const keys=new Set(out.filter(r=>!r.err).map(r=>acc+'|'+Calc.iso(r.d)+'|'+r.sku)),replace=cc.rows.filter(r=>keys.has(r.a+'|'+r.d+'|'+r.s)).length;
 return{ok:true,draft:{acc,d,file:file||'',rows:out,replace}}}
async function ccCommit(){const D=ccDraft;if(!D||!ccCan())return{ok:false,error:'denied'};const good=D.rows.filter(r=>!r.err);if(!good.length){toast(t('ccE_none'));return{ok:false,error:'ccE_none'}}
 const id='CC-'+dateKey(Date.now()).replace(/-/g,'').slice(2)+'-'+String((cc.batches.length||0)+1).padStart(3,'0');
 const add=good.map(r=>({a:D.acc,d:Calc.iso(r.d),s:r.sku,q:r.q,b:id})),keys=new Set(add.map(r=>r.a+'|'+r.d+'|'+r.s)),replaced=cc.rows.filter(r=>keys.has(r.a+'|'+r.d+'|'+r.s)).length;
 cc.rows=cc.rows.filter(r=>!keys.has(r.a+'|'+r.d+'|'+r.s)).concat(add);
 const b={id,a:D.acc,file:D.file,at:Date.now(),by:typeof stockActorName==='function'?stockActorName():session.role,days:[...new Set(add.map(r=>r.d))].sort(),rows:add.length,off:good.filter(r=>r.off).length,err:D.rows.length-good.length,replaced};cc.batches.unshift(b);
 await ccSave();if(typeof opsAudit==='function')opsAudit('ccImportEvent',id+' · '+D.acc+' · '+(D.file||'')+' · '+b.days.join(', '),[D.acc],null,{rows:b.rows,off:b.off,replaced});
 ccDraft=null;await Supply.ensureData();render();toast(tp('ccImported',{n:n(b.rows),v:n(b.off),r:n(replaced)}));return{ok:true,batch:b}}
async function ccDelete(id,yes){if(!ccCan())return;const b=cc.batches.find(x=>x.id===id);if(!b||(!yes&&!confirm(tp('ccDelConfirm',{id}))))return;cc.rows=cc.rows.filter(r=>r.b!==id);cc.batches=cc.batches.filter(x=>x.id!==id);await ccSave();
 if(typeof opsAudit==='function')opsAudit('ccImportEvent',id+' · delete',[b.a],{rows:b.rows},null);await Supply.ensureData();render();toast(tp('ccDeleted',{id}))}
function ccTemplate(acc,d){const DB=Supply.App.DB,j=DB.accIdx.get(acc);if(j==null)return 0;const a=DB.accounts[j],cfg=typeof inCfg==='function'?inCfg(acc):{map:{}},code={};Object.entries(cfg.map||{}).forEach(([c,s])=>{if(!code[s])code[s]=c});
 const rows=DB.skus.map((s,i)=>({s,i,calc:ccCalc(i,j,d)})).filter(x=>x.calc>0).map(x=>({'Account ID':acc,Account:a.name,Date:Calc.iso(d),SKU:x.s.sku,'Partner code':code[x.s.sku]||'',Product:x.s.name,System:x.calc,Counted:''}));
 const name='consign-stock-'+acc+'-'+Calc.iso(d);
 if(window.XLSX&&XLSX.utils){const wb=XLSX.utils.book_new(),ws=XLSX.utils.json_to_sheet(rows);ws['!cols']=[10,22,11,12,13,34,9,9].map(w=>({wch:w}));XLSX.utils.book_append_sheet(wb,ws,'Stock');XLSX.writeFile(wb,name+'.xlsx');return rows.length}
 const H=Object.keys(rows[0]||{SKU:''}),q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"',L=[H.map(q).join(',')].concat(rows.map(r=>H.map(k=>q(r[k])).join(',')));
 const x=document.createElement('a');x.href=URL.createObjectURL(new Blob(['﻿'+L.join('\r\n')],{type:'text/csv;charset=utf-8'}));x.download=name+'.csv';document.body.appendChild(x);x.click();setTimeout(()=>{URL.revokeObjectURL(x.href);x.remove()},500);return rows.length}

/* ---------------------------------------------------------------- page */
function ccPage(){const App=Supply.App;if(!App.DB||!supReady()){Promise.resolve(Supply.ensureData()).then(()=>{if(view==='ccImport')render()}).catch(()=>{});return`<section class="panel"><div class="panelbody muted">${t('b4Loading')}</div></section>`}
 const accs=ccAccs(),can=ccCan(),as=ccAsOf(),ST=ccStatus();if(!ccAcc||!accs.some(a=>a.account_id===ccAcc))ccAcc=(accs[0]||{}).account_id||'';if(!ccDay)ccDay=Calc.iso(as);
 let h=`<div class="banner"><span>⇪ &nbsp; ${t('ccImport')}</span><span>${tp('ccNote',{p:n(ccTol())})}</span></div>`;
 h+=`<section class="panel" data-cc-status><div class="panelhead"><h2>${t('ccStatus')}</h2>${workCanVisit('sqCount')?`<button type="button" class="quiet" data-cc-gocount>${t('ccGoCount')}</button>`:''}</div>${accs.length?opsTable([t('ccAcc'),t('ccLast'),t('ccSkus'),t('ccOffN'),sqMoneyOk()?t('ccOffV'):'',''],ST.map(s=>{const age=s.last==null?null:as-s.last;
  return`<tr data-cc-acc-row="${esc(s.a.account_id)}"><td><b>${esc(s.a.name)}</b><small>${esc(s.a.account_id)} · ${esc(s.a.channel||'')}</small></td><td>${s.last==null?`<span class="pill bad">${t('ccNever')}</span>`:`${actDate(s.last)}<small class="${age>30?'bad':''}">${tp('ccAgo',{n:n(age)})}</small>`}</td><td class="num">${s.last==null?'—':n(s.skus)}</td><td class="num">${s.last==null?'—':s.off?`<span class="pill warn">${n(s.off)}</span>`:'0'}</td><td class="num">${!sqMoneyOk()?'':s.last==null?'—':sqBaht(s.offV)}</td><td>${can?`<button type="button" data-cc-pick="${esc(s.a.account_id)}">${t('ccDo')}</button>`:''}</td></tr>`})):`<div class="panelbody"><div class="empty">${t('ccNoAcc')}</div></div>`}</section>`;
 if(can&&accs.length){const D=ccDraft;
  h+=`<section class="panel" data-cc-upload id="ccUpload"><div class="panelhead"><h2>${t('ccUpload')}</h2></div><div class="panelbody"><div class="formgrid cc-form"><label>${t('ccAcc')}<select id="ccAcc">${accs.map(a=>`<option value="${esc(a.account_id)}" ${a.account_id===ccAcc?'selected':''}>${esc(a.name)} · ${esc(a.account_id)}</option>`).join('')}</select></label>
   <label>${t('ccDate')}<input type="date" id="ccDay" value="${esc(ccDay)}" max="${esc(Calc.iso(App.DB.maxAsOf))}"></label><label>${t('ccFile')}<input type="file" id="ccFile" accept=".xlsx,.xls,.csv"></label>
   <div class="cc-tpl"><button type="button" data-cc-tpl>${t('ccTpl')}</button><small class="muted">${t('ccTplNote')}</small></div></div></div>
  ${D?ccPreviewHTML(D):''}</section>`}
 else if(!can)h+=`<section class="panel"><div class="panelbody"><p class="muted">${t('ccReadOnly')}</p></div></section>`;
 const bl=cc.batches.filter(b=>accs.some(a=>a.account_id===b.a)),an=id=>(App.DB.accounts.find(a=>a.account_id===id)||{}).name||id;
 h+=`<section class="panel" data-cc-history><div class="panelhead"><h2>${t('ccHistory')}</h2><span class="pill">${n(bl.length)}</span></div>${bl.length?opsTable([t('ccWhen'),t('ccAcc'),t('ccDate'),t('ccFileCol'),t('ccRows').replace('{n} ',''),t('ccOffN'),t('ccBy'),''],bl.map(b=>`<tr data-cc-batch="${esc(b.id)}"><td>${fmtDateTime(b.at)}<small>${esc(b.id)}</small></td><td>${esc(an(b.a))}</td><td>${b.days.map(d=>esc(fmtDate(d))).join(', ')}</td><td>${esc(b.file||'—')}</td><td class="num">${n(b.rows)}${b.replaced?`<small>↻ ${n(b.replaced)}</small>`:''}</td><td class="num">${b.off?`<span class="pill warn">${n(b.off)}</span>`:'0'}</td><td>${esc(b.by||'')}</td><td>${can?`<button type="button" class="quiet" data-cc-del="${esc(b.id)}">${t('ccDel')}</button>`:''}</td></tr>`)):`<div class="panelbody"><div class="empty">${t('ccNoHist')}</div></div>`}</section>`;
 return h}
function ccPreviewHTML(D){const R=D.rows,ok=R.filter(r=>!r.err&&!r.off).length,off=R.filter(r=>!r.err&&r.off).length,err=R.filter(r=>r.err).length,nm=s=>{try{return sqSkuName(s)||''}catch{return''}};
 const rows=R.slice().sort((a,b)=>(!!b.err-!!a.err)||((b.off?1:0)-(a.off?1:0))||Math.abs(b.diff||0)-Math.abs(a.diff||0));
 return`<div class="cc-preview" data-cc-preview><div class="panelhead"><h2>${t('ccPreview')} · ${esc(D.file||'')}</h2><span class="muted">${tp('ccSum',{n:n(R.length),ok:n(ok),off:n(off),err:n(err)})}</span></div>
 ${D.replace?`<div class="banner warn">${tp('ccReplace',{n:n(D.replace)})}</div>`:''}
 ${opsTable([t('ccLine'),'SKU',t('ccCode'),t('ccDate'),t('ccCalc'),t('ccCount'),t('ccDiff'),t('status')],rows.slice(0,200).map(r=>`<tr data-cc-row="${r.line}" class="${r.err?'cc-err':r.off?'cc-off':''}"><td>${r.line}</td><td><b>${esc(r.sku||'—')}</b><small>${esc(r.sku?nm(r.sku):'')}</small></td><td>${r.sku&&r.code===r.sku?'<span class="muted">—</span>':esc(r.code)}</td><td>${r.d!=null?esc(fmtDate(Calc.iso(r.d))):'—'}</td><td class="num">${r.err?'—':n(r.calc)}</td><td class="num"><b>${r.err?esc(String(r.q)):n(r.q)}</b></td>
  <td class="num">${r.err?'—':(r.diff>0?'+':'')+n(r.diff)+(r.pct!=null?`<small>${(r.pct>0?'+':'')+n(Math.round(r.pct*10)/10)}%</small>`:'')}</td><td>${r.err?`<span class="pill bad">${t('ccErr')}</span><small>${esc(r.err)}</small>`:r.off?`<span class="pill warn">${t('ccOff')}</span>`:`<span class="pill ok">${t('ccOk')}</span>`}</td></tr>`))}
 <div class="dialogactions cc-acts"><button type="button" data-cc-cancel>${t('ccCancel')}</button><button type="button" class="primary" data-cc-go ${ok+off?'':'disabled'}>${tp('ccImportBtn',{n:n(ok+off)})}</button></div></div>`}

/* ---------------------------------------------------------------- events */
document.addEventListener('click',e=>{if(view!=='ccImport'||!session)return;const el=e.target.closest&&e.target.closest('[data-cc-pick],[data-cc-tpl],[data-cc-go],[data-cc-cancel],[data-cc-del],[data-cc-gocount]');if(!el)return;const d=el.dataset;e.preventDefault();
 if(d.ccPick){ccAcc=d.ccPick;ccDraft=null;render();const u=document.getElementById('ccUpload');if(u)u.scrollIntoView({block:'start'});return}
 if(el.hasAttribute('data-cc-tpl')){const k=ccTemplate(ccAcc,Calc.dn(ccDay)??ccAsOf());return toast(`⤓ Template · ${n(k)} SKU`)}
 if(el.hasAttribute('data-cc-go'))return ccCommit();if(el.hasAttribute('data-cc-cancel')){ccDraft=null;return render()}if(d.ccDel)return ccDelete(d.ccDel);
 if(el.hasAttribute('data-cc-gocount')){if(navigate('sqCount')!==false)render()}});
document.addEventListener('change',async e=>{if(view!=='ccImport'||!session)return;const el=e.target;
 if(el.id==='ccAcc'){ccAcc=el.value;ccDraft=null;return render()}if(el.id==='ccDay'){ccDay=el.value;ccDraft=null;return render()}
 if(el.id==='ccFile'){const file=el.files&&el.files[0];if(!file)return;let data;try{data=await inReadFile(file)}catch(x){console.warn('cc read',x);return toast(t('ccE_file'))}
  const r=ccParse(ccAcc,Calc.dn(ccDay),data,file.name);if(!r.ok)return toast(r.error);ccDraft=r.draft;render()}});
