/* v1.10.11 — Stock ↔ Quota (James 8 ธ.ค. 2026: "อยากให้ 2 Page สามารถ เชื่อมกันได้ อาจจะดู Stock แล้ว จัดการ Quota เล็กๆใน
   การจัดการสต็อกสินค้าได้ด้วย").
   การจัดการสต็อกสินค้า · ทุก SKU: a "Quota คงเหลือ" column — the same numbers as การจัดการ Quota (this month, q8Model).
   The SKU drawer: the 4 pools (ตั้งต้น · ใช้ไป · คงเหลือ) against the stock ready to allocate, and the small actions —
     Planner / Sales Director: a new quota per pool → เพิ่มเข้าชุดจัดสรร (the same set + Sales Director approval as the Quota page;
       nothing changes until the set is approved) · Sales: ขอ Quota เพิ่ม · every role that opens the Quota page: เปิดหน้า Quota ที่ SKU นี้
   การจัดการ Quota: the SKU code / "ดูสต็อก" opens จัดการสต็อก on that SKU with its drawer.
   Loaded after ops-q8.js (q8Model · q8Add · q8Check · q8AskModal) and ops-supq.js (sqsAllTable · sqsSkuDrawer call the hooks below). */
Object.assign(dict.th,{sqqCol:'Quota คงเหลือ',sqqColSub:'จากตั้งต้น',sqqOf:'จาก {n}',sqqNone:'ยังไม่ตั้ง',sqqOver:'เกินสต็อก {n}',sqqOverS:'เกิน {n}',
 sqqH:'Quota · {m}',sqqCh:'ช่องทาง',sqqQ:'ตั้งต้น',sqqUsed:'ใช้ไป',sqqFree:'คงเหลือ',sqqNew:'ปรับเป็น',sqqSum:'รวม',
 sqqReady:'พร้อมจัดสรร',sqqReadyTip:'Actual Balance = สต็อกคลังที่ใช้ได้ − Safety − เอกสารที่รอตัดสต็อก (ตัวเลขเดียวกับหน้า การจัดการ Quota)',sqqGap:'ส่วนต่าง',
 sqqAdd:'เพิ่มเข้าชุดจัดสรร',sqqSug:'ใส่ค่าแนะนำ',sqqAsk:'ขอ Quota เพิ่ม',sqqOpen:'เปิดหน้า Quota ที่ SKU นี้',sqqSet:'อยู่ในชุด {id} · {s}',sqqSetOpen:'เปิดชุดจัดสรร',
 sqqDraft:'ร่าง',sqqBack:'ส่งกลับให้แก้',sqqRule:'ตัวเลขใหม่จะใช้ได้เมื่อ Sales Director อนุมัติชุดจัดสรร',sqqNoChange:'ยังไม่ได้เปลี่ยนตัวเลข',
 sqqAdded:'เพิ่ม {sku} เข้าชุด {id} แล้ว · ส่งขออนุมัติที่หน้า การจัดการ Quota',sqqEmpty:'ยังไม่มี Quota และไม่มีสต็อกพร้อมจัดสรร',sqqAfter:'หลังปรับ: รวม {t} · ส่วนต่าง {g}',sqqStockDw:'ดูสต็อก'});
Object.assign(dict.en,{sqqCol:'Quota left',sqqColSub:'of the set quota',sqqOf:'of {n}',sqqNone:'Not set',sqqOver:'Above stock {n}',sqqOverS:'+{n} over',
 sqqH:'Quota · {m}',sqqCh:'Channel',sqqQ:'Set',sqqUsed:'Used',sqqFree:'Left',sqqNew:'Change to',sqqSum:'Total',
 sqqReady:'Ready to allocate',sqqReadyTip:'Actual Balance = usable warehouse stock − safety − documents not yet deducted (the same number as the Quota page)',sqqGap:'Gap',
 sqqAdd:'Add to the allocation set',sqqSug:'Fill the suggestion',sqqAsk:'Ask for more quota',sqqOpen:'Open the Quota page at this SKU',sqqSet:'In set {id} · {s}',sqqSetOpen:'Open the set',
 sqqDraft:'draft',sqqBack:'sent back to fix',sqqRule:'The new numbers apply once the Sales Director approves the set',sqqNoChange:'No number changed yet',
 sqqAdded:'{sku} added to set {id} · send it for approval on the Quota page',sqqEmpty:'No quota yet and no stock ready to allocate',sqqAfter:'After the change: total {t} · gap {g}',sqqStockDw:'See stock'});

function sqqOn(){try{return!!session&&typeof q8Model==='function'&&workCanVisit('allocation')&&!!q8Model()}catch(e){return false}}
function sqqK(sku){const M=(typeof q8M!=='undefined'&&q8M)||q8Model();return M?M.by.get(sku)||null:null}
const sqqSign=v=>(v>0?'+':v<0?'−':'')+n(Math.abs(v));

/* ทุก SKU table: header · cell · footer (ops-supq.js calls them when sqqOn()) */
function sqqHead(){return`<th class="num sqq-c">${t('sqqCol')}<div class="sq-sub">${t('sqqColSub')}</div></th>`}
function sqqCell(sku){const k=sqqK(sku);if(!k)return'<td class="num sqq-c"><span class="muted">—</span></td>';
 if(k.noq)return`<td class="num sqq-c"><span class="muted">—</span><div class="sq-sub"><span class="sqq-tag b">${t('sqqNone')}</span></div></td>`;
 return`<td class="num sqq-c"><b>${n(k.free)}</b><div class="sq-sub">${tp('sqqOf',{n:n(k.q)})}</div>${k.over?`<div class="sq-sub"><span class="sqq-tag o" title="${esc(tp('sqqOver',{n:n(-k.d)}))}">${tp('sqqOverS',{n:n(-k.d)})}</span></div>`:''}</td>`}
function sqqFoot(list){let f=0,q=0;list.forEach(r=>{const k=sqqK(r.sku);if(k&&!k.noq){f+=k.free;q+=k.q}});return`<td class="num sqq-c">${n(f)}<div class="sq-sub">${tp('sqqOf',{n:n(q)})}</div></td>`}

/* the SKU drawer block */
function sqqAfterTxt(k,v){const base=q8Base(k),tot=q8Cs(k).reduce((a,x)=>a+(Number.isFinite(v[x.ch])?v[x.ch]:x.q),0),g=k.d-(tot-base);
 return`<span class="${g<0?'sqq-neg':''}">${tp('sqqAfter',{t:n(tot),g:sqqSign(g)})}</span>`}
function sqqDrawer(sku){if(!sqqOn())return'';const k=sqqK(sku),A=q8CanAlloc(),m=q8Mn(cr7CurMonth()),open=workCanVisit('allocation');
 const openBtn=open?`<button type="button" data-sqq="open" data-x="${esc(sku)}">${t('sqqOpen')} ↗</button>`:'';
 if(!k)return`<div class="sqq" data-sqq-blk="${esc(sku)}"><h4>${tp('sqqH',{m})}</h4><p class="sq-sub">${t('sqqEmpty')}</p><div class="sq-links">${openBtn}</div></div>`;
 const cs=q8Cs(k),b=A?q8Draft():null,inSet=b&&b.ids.includes(sku)&&b.plan[sku]?b:null,v=inSet?inSet.plan[sku].v:{};
 const rows=cs.map(x=>`<tr><td>${esc(x.ch).replace('/','/<wbr>')}</td><td class="num">${n(x.q)}</td><td class="num">${n(x.r+x.l+x.u)}</td><td class="num"><b>${n(x.free)}</b></td>${A?`<td class="num"><input type="number" min="0" step="10" inputmode="numeric" data-sqq-v="${esc(x.ch)}" value="${v[x.ch]??x.q}" aria-label="${esc(x.ch)} · ${esc(t('sqqNew'))}"></td>`:''}</tr>`).join('');
 const sum=f=>cs.reduce((a,x)=>a+f(x),0),a=q8Act(k),cur={};cs.forEach(x=>{cur[x.ch]=v[x.ch]??x.q});
 const ask=!A&&typeof q8CanReq==='function'&&q8CanReq()&&cs.some(x=>q8MyChs().has(x.ch))?`<button type="button" data-sqq="ask" data-x="${esc(sku)}">${t('sqqAsk')}</button>`:'';
 const setLine=inSet?`<div class="sqq-set">${q8P('b',tp('sqqSet',{id:esc(inSet.id),s:t(inSet.status==='back'?'sqqBack':'sqqDraft')}))} <button type="button" class="linkish" data-sqq="set" data-x="${esc(sku)}">${t('sqqSetOpen')} ↗</button></div>`:'';
 return`<div class="sqq" data-sqq-blk="${esc(sku)}"><h4>${tp('sqqH',{m})}</h4>
  <div class="tablewrap"><table class="sqq-t"><thead><tr><th>${t('sqqCh')}</th><th class="num">${t('sqqQ')}</th><th class="num">${t('sqqUsed')}</th><th class="num">${t('sqqFree')}</th>${A?`<th class="num">${t('sqqNew')}</th>`:''}</tr></thead>
  <tbody>${rows}</tbody><tfoot><tr><td>${t('sqqSum')}</td><td class="num">${n(sum(x=>x.q))}</td><td class="num">${n(sum(x=>x.r+x.l+x.u))}</td><td class="num"><b>${n(sum(x=>x.free))}</b></td>${A?'<td></td>':''}</tr></tfoot></table></div>
  <div class="sqq-bal"><span title="${esc(t('sqqReadyTip'))}">${t('sqqReady')} <b>${n(k.stk)}</b></span><span>${t('sqqFree')} <b>${n(k.fo)}</b></span><span class="${k.d<0?'sqq-neg':''}">${t('sqqGap')} <b>${sqqSign(k.d)}</b></span>${q8P(a[0],a[1])}</div>
  ${A?`<div class="sqq-after" data-sqq-after>${sqqAfterTxt(k,cur)}</div><div class="sqq-err" data-sqq-err role="alert"></div>`:''}${setLine}
  <div class="sq-links">${A?`<button type="button" class="primary" data-sqq="add" data-x="${esc(sku)}">${t('sqqAdd')}</button>${k.over?`<button type="button" data-sqq="sug" data-x="${esc(sku)}">${t('sqqSug')}</button>`:''}`:''}${ask}${openBtn}</div>
  ${A?`<p class="sq-sub">${t('sqqRule')}</p>`:''}</div>`}

function sqqVals(blk){const v={};blk.querySelectorAll('[data-sqq-v]').forEach(i=>{const x=i.value.trim();v[i.dataset.sqqV]=x===''?NaN:Number(x)});return v}
function sqqRefresh(sku){const w=document.getElementById('cr6Drawer'),body=w&&w.querySelector('.cr6-dw-body'),top=body?body.scrollTop:0;
 if(typeof q8M!=='undefined')q8M=null;sqsSkuDrawer(sku);if(body)body.scrollTop=top}
function sqqGoQuota(sku){Object.assign(Q8,{tab:'ov',f:'all',ch:'all',se:'all',ps:'all',q:sku,pg:null});Q8.exp.add(sku);if(typeof cr6DwClose==='function')cr6DwClose();navigate('allocation');render();try{scrollTo(0,0)}catch(e){}}
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-sqq]');if(!el)return;const blk=el.closest('[data-sqq-blk]'),sku=el.dataset.x,a=el.dataset.sqq;e.preventDefault();
 if(a==='open')return sqqGoQuota(sku);
 if(a==='ask')return q8AskModal(sku);
 if(a==='set'){const b=q8Draft();if(b)q8Open(b,{f:'all',exp:sku});Q8.tab='ov';if(typeof cr6DwClose==='function')cr6DwClose();navigate('allocation');render();try{scrollTo(0,0)}catch(x){}return}
 if(!blk||!q8CanAlloc())return;if(typeof q8M!=='undefined')q8M=null;const k=sqqK(sku);if(!k)return;
 if(a==='sug'){const s=q8Suggest(k,true);blk.querySelectorAll('[data-sqq-v]').forEach(i=>{if(s[i.dataset.sqqV]!=null)i.value=s[i.dataset.sqqV]});const af=blk.querySelector('[data-sqq-after]');if(af)af.innerHTML=sqqAfterTxt(k,sqqVals(blk));return}
 if(a==='add'){const raw=sqqVals(blk),v={};q8Cs(k).forEach(x=>{v[x.ch]=Number.isFinite(raw[x.ch])?raw[x.ch]:x.q});const er=blk.querySelector('[data-sqq-err]');
  const errs=q8Check(k,v,true);if(errs.length){if(er)er.innerHTML=errs.map(x=>`<div>⚠ ${esc(x)}</div>`).join('');return}
  const b0=q8Draft(),was=b0&&b0.plan[sku]?b0.plan[sku].v:null;if(q8Cs(k).every(x=>v[x.ch]===(was?was[x.ch]??x.q:x.q))){if(er)er.innerHTML='';return toast(t('sqqNoChange'))}
  const b=q8Add([sku],{pool:true,open:false});if(!b||!b.plan[sku])return;b.plan[sku]={mode:'pool',v};persist();toast(tp('sqqAdded',{sku,id:b.id}));sqqRefresh(sku)}});
document.addEventListener('input',e=>{const i=e.target;if(!i.dataset||i.dataset.sqqV==null)return;const blk=i.closest('[data-sqq-blk]');if(!blk)return;if(typeof q8M!=='undefined')q8M=null;const k=sqqK(blk.dataset.sqqBlk),af=blk.querySelector('[data-sqq-after]');if(k&&af)af.innerHTML=sqqAfterTxt(k,sqqVals(blk))});

/* การจัดการ Quota → จัดการสต็อก on that SKU with its drawer (navigate('sqStock') clears the search, so it is set after) */
if(typeof Q8A!=='undefined')Q8A.stock=x=>{navigate('sqStock');SQS.lens='all';SQS.st='';SQS.se='';SQS.q=x||'';render();setTimeout(()=>{if(view==='sqStock'&&x)try{sqsSkuDrawer(x)}catch(e){}},30);return'done'};
