/* ops-stkw.js — v1.10.15 · สต็อกคลังสินค้า shows warehouse stock only (asked 8 Dec 2026)
   "จัดการ Stock ต้องมี As of Date ให้เห็นความล่าสุด" · "ใน All SKUs ย้ายหรือตัด ฝากขายออกไปก่อน เอาแค่ให้เห็นภาพรวม ว่ามีสินค้าในคลังกี่ชิ้น" ·
   "PO กำลังเข้า ขอตัดไปทำใน Phase 2" · "Run Rate ควรมี i icon" · "ทุก Tab … ควรมี i icon อธิบายนิยาม และ UXUI ควร Align กัน" ·
   "ควรมีปุ่มปรับ … นิยามของ Over Stock / Stock-out / Near Expiry" · Priority and แนะนำ are cut.
   The 4 cards of สต็อกคลังสินค้า are worked out on the page from warehouse stock ÷ Run Rate with 3 definitions a planner can change
   (db.stockDef · defaults: Stock-out = DOC under 30 days · Over Stock = DOC over 180 days, or stock with no sales ·
   Near Expiry = a warehouse lot with under 50 % of its shelf life left). One row = one SKU in every card, same columns in the same order;
   only the last column changes with the card. Consignment, inbound PO, projection and S&OP work stay out of this tab (Phase 2).
   The CR-01 Calc model is only read. Every stock tab (and the late-inbound tab) gets the as-of line and an ⓘ on each card.
   Loaded after ops-stk.js and before ops-q8.js (its drawer wrapper adds the WMS line to the drawer below). */
Object.assign(dict.th,{stwAsOf:'ข้อมูล ณ {d}',stwFeed:'ข้อมูล Ops ล่าสุด {t} · WMS version {v}',stwLoaded:'โหลดข้อมูล {t}',
 stwUnits:'ในคลัง {n} ชิ้น',stwOutSub:'หมดแล้ว {n}',stwOverSub:'เกิน {n} ชิ้น',stwExpSub:'{l} ล็อต · {n} ชิ้น',
 stwR_out:'DOC < {d} วัน',stwR_over:'DOC > {d} วัน หรือไม่มียอดขาย',stwR_exp:'อายุเหลือ < {p}%',stwR_all:'สต็อกคลังทั้งหมด',
 stwD_all:'สินค้าทุก SKU กับสต็อกในคลังสินค้า ณ วันที่ข้อมูล — ยังไม่รวมสต็อกฝากขายและ PO ที่กำลังเข้า (Phase 2)',
 stwD_out:'SKU ที่สต็อกคลังพอขายได้น้อยกว่า {d} วัน (DOC < {d}) — ไม่นับสินค้าที่ไม่มียอดขายและสินค้าเลิกขาย',
 stwD_over:'SKU ที่สต็อกคลังพอขายได้นานกว่า {d} วัน (DOC > {d}) หรือมีของในคลังแต่ไม่มียอดขาย — ไม่นับสินค้าใหม่ (NPD)',
 stwD_exp:'SKU ที่มีล็อตในคลังซึ่งอายุสินค้าเหลือน้อยกว่า {p}% ของอายุทั้งหมด (อายุทั้งหมด = วันผลิตถึงวันหมดอายุ)',
 stwRead_all:'อ่านตาราง: คลัง = ชิ้นในคลัง · DOC = พอขายได้อีกกี่วัน · ของหมด = วันที่คาดว่าจะหมดถ้าขายเท่าเดิม · ความเสี่ยง = การ์ดที่ SKU นี้อยู่',
 stwRead_out:'คอลัมน์ "ขาดจากเกณฑ์" = จำนวนชิ้นที่ต้องมีเพิ่มเพื่อให้พอขายครบ {d} วัน · เรียงจากหมดเร็วสุด',
 stwRead_over:'คอลัมน์ "เกินเกณฑ์" = จำนวนชิ้นที่เกินกว่ายอดขาย {d} วัน (ไม่มียอดขาย = ทั้งหมดในคลัง) · เรียงจากเกินมากสุด',
 stwRead_exp:'คอลัมน์ "ล็อตใกล้หมดอายุ" = ล็อตในคลังที่อายุเหลือต่ำกว่าเกณฑ์ · ล็อต · ชิ้น · วันหมดอายุ · % อายุที่เหลือ · เรียงจากเหลือน้อยสุด',
 stwEditHint:'Planner ปรับเกณฑ์ได้ที่ปุ่ม ⚙ ปรับนิยาม',stwEdit:'ปรับนิยาม',stwInfo:'นิยามและวิธีคำนวณ',
 stwC_risk:'ความเสี่ยง',stwC_wh:'คลัง (ชิ้น)',stwC_doc:'DOC (วัน)',stwC_out:'ของหมด',stwC_gap:'ขาดจากเกณฑ์',stwC_gapSub:'ชิ้น ให้ครบ {d} วัน',stwC_ex:'เกินเกณฑ์',stwC_exSub:'ชิ้น เกิน {d} วัน',
 stwC_lots:'ล็อตใกล้หมดอายุ',stwC_lotsSub:'ล็อต · ชิ้น · หมดอายุ · อายุเหลือ',stwOutNow:'หมดแล้ว',stwNoSale:'ไม่มียอดขาย',stwInDays:'อีก {n} วัน',stwLotMore:'+ อีก {n} ล็อต',stwLotN:'{n} ล็อต',
 stwI_rrT:'Run Rate คำนวณอย่างไร',stwI_rr:'ยอดขายออก (Sell-out) เฉลี่ยต่อวัน รวมทุกช่องทาง จาก{b}ก่อนวันที่ข้อมูล{s} · สินค้าที่เพิ่งเริ่มขายเฉลี่ยตั้งแต่สัปดาห์แรกที่มียอดขาย · ปุ่ม /วัน /สัปดาห์ /เดือน เปลี่ยนแค่หน่วยที่แสดง · วิธีคำนวณของบริษัทตั้งที่หน้า ข้อมูล & ตั้งค่า Supply',
 stwI_docT:'DOC และ ของหมด',stwI_doc:'DOC (Days of Cover) = สต็อกคลัง ÷ Run Rate ต่อวัน = คลังพอขายได้อีกกี่วันถ้าขายเท่าเดิม · ของหมด = วันที่ข้อมูล + DOC · ยังไม่นับสต็อกฝากขายและ PO ที่กำลังเข้า (Phase 2) ตัวเลขจึงเป็นแบบระวังไว้ก่อน',
 stwB_L4W:'ยอดขาย 4 สัปดาห์ล่าสุด',stwB_L3M:'ยอดขาย 13 สัปดาห์ (3 เดือน) ล่าสุด',stwB_L6M:'ยอดขาย 26 สัปดาห์ (6 เดือน) ล่าสุด',stwB_W:'ค่าผสม 4 สัปดาห์ 50% · 3 เดือน 30% · 6 เดือน 20%',stwB_TR:'แนวโน้มยอดขาย (Trend)',stwB_AUTO:'วิธีที่แม่นที่สุดของแต่ละ SKU (อัตโนมัติ)',stwSkip:' โดยไม่นับสัปดาห์ที่ของขาด',
 stwM_t:'ปรับนิยามความเสี่ยง สต็อกคลังสินค้า',stwM_out:'DOC น้อยกว่า',stwM_over:'DOC มากกว่า',stwM_exp:'อายุสินค้าเหลือน้อยกว่า',stwM_days:'วัน',stwM_pct:'%',stwM_def:'ค่าเริ่มต้น {v}',
 stwM_note:'ใช้กับทุกคนที่เปิดหน้านี้ทันที และบันทึกใน Log · ไม่เปลี่ยนตัวเลขในหน้า Supply อื่น',stwM_reset:'คืนค่าเริ่มต้น',stwM_save:'บันทึก',stwM_cancel:'ยกเลิก',
 stwM_bad:'ค่าไม่ถูกต้อง: Stock-out 1–365 วัน · Over Stock มากกว่า Stock-out และไม่เกิน 1,095 วัน · Near Expiry 1–99%',stwSaved:'บันทึกนิยามแล้ว',stwNoRight:'ไม่มีสิทธิ์ปรับนิยาม',
 stwDw_lots:'ล็อตในคลัง',stwDw_noLot:'ไม่มีล็อตในคลัง',stwDw_lot:'ล็อต',stwDw_qty:'ชิ้น',stwDw_mfg:'ผลิต',stwDw_exp:'หมดอายุ',stwDw_left:'อายุเหลือ',stwDw_risk:'ความเสี่ยงตามนิยาม',stwDw_none:'ไม่เข้านิยามความเสี่ยงใด',
 stwDw_ph2:'สต็อกฝากขาย · PO กำลังเข้า · Projection อยู่ใน Phase 2',stwQ:'ค้นหา SKU · ชื่อสินค้า · แบรนด์',stwNone:'ไม่มี SKU ที่เข้านิยามนี้',stwTotal:'รวม · {n} SKU'});
Object.assign(dict.en,{stwAsOf:'Data as of {d}',stwFeed:'latest Ops data {t} · WMS version {v}',stwLoaded:'loaded {t}',
 stwUnits:'{n} units in the warehouse',stwOutSub:'{n} out now',stwOverSub:'{n} units over',stwExpSub:'{l} lots · {n} units',
 stwR_out:'DOC < {d} days',stwR_over:'DOC > {d} days or no sales',stwR_exp:'life left < {p}%',stwR_all:'All warehouse stock',
 stwD_all:'Every SKU with its warehouse stock on the data date — consignment stock and inbound POs are not counted yet (Phase 2)',
 stwD_out:'SKUs whose warehouse stock lasts under {d} days (DOC < {d}) — products with no sales and discontinued products are left out',
 stwD_over:'SKUs whose warehouse stock lasts over {d} days (DOC > {d}), or with stock but no sales — new products (NPD) are left out',
 stwD_exp:'SKUs with a warehouse lot under {p}% of its shelf life left (shelf life = production date to expiry date)',
 stwRead_all:'Reading the table: warehouse = units in stock · DOC = days it lasts · stock-out = the day it runs out at the same sales · risk = the cards this SKU is in',
 stwRead_out:'"Short of the line" = units needed to cover {d} days · soonest stock-out first',
 stwRead_over:'"Over the line" = units beyond {d} days of sales (no sales = all of it) · largest first',
 stwRead_exp:'"Lots near expiry" = warehouse lots under the line · lot · units · expiry · % life left · least life first',
 stwEditHint:'A planner changes the lines with ⚙ Definitions',stwEdit:'Definitions',stwInfo:'Definition and calculation',
 stwC_risk:'Risk',stwC_wh:'Warehouse (units)',stwC_doc:'DOC (days)',stwC_out:'Stock-out',stwC_gap:'Short of the line',stwC_gapSub:'units to cover {d} days',stwC_ex:'Over the line',stwC_exSub:'units over {d} days',
 stwC_lots:'Lots near expiry',stwC_lotsSub:'lot · units · expiry · life left',stwOutNow:'Out now',stwNoSale:'No sales',stwInDays:'in {n} days',stwLotMore:'+ {n} more lots',stwLotN:'{n} lots',
 stwI_rrT:'How the run rate is worked out',stwI_rr:'Average sell-out per day across all channels, from {b} before the data date{s} · a product that started selling recently is averaged from its first sales week · /day /week /month only change the unit shown · the company method is set on Supply data & settings',
 stwI_docT:'DOC and stock-out',stwI_doc:'DOC (days of cover) = warehouse stock ÷ run rate per day = how many days the warehouse lasts at the same sales · stock-out = data date + DOC · consignment stock and inbound POs are not counted yet (Phase 2), so the numbers err on the safe side',
 stwB_L4W:'the last 4 weeks of sales',stwB_L3M:'the last 13 weeks (3 months) of sales',stwB_L6M:'the last 26 weeks (6 months) of sales',stwB_W:'a blend: 4 weeks 50% · 3 months 30% · 6 months 20%',stwB_TR:'the sales trend',stwB_AUTO:'the most accurate method per SKU (auto)',stwSkip:', leaving out out-of-stock weeks',
 stwM_t:'Risk definitions · warehouse stock',stwM_out:'DOC under',stwM_over:'DOC over',stwM_exp:'Shelf life left under',stwM_days:'days',stwM_pct:'%',stwM_def:'default {v}',
 stwM_note:'Applies to everyone at once and is written to the log · other Supply pages keep their numbers',stwM_reset:'Reset to defaults',stwM_save:'Save',stwM_cancel:'Cancel',
 stwM_bad:'Not valid: stock-out 1–365 days · over stock above stock-out and at most 1,095 days · near expiry 1–99%',stwSaved:'Definitions saved',stwNoRight:'No right to change the definitions',
 stwDw_lots:'Warehouse lots',stwDw_noLot:'No lot in the warehouse',stwDw_lot:'Lot',stwDw_qty:'Units',stwDw_mfg:'Made',stwDw_exp:'Expiry',stwDw_left:'Life left',stwDw_risk:'Risk by the definitions',stwDw_none:'Not in any risk definition',
 stwDw_ph2:'Consignment stock · inbound PO · projection are Phase 2',stwQ:'Search SKU · product · brand',stwNone:'No SKU meets this definition',stwTotal:'Total · {n} SKUs'});

/* ---------------------------------------------------------------- the 3 definitions (db.stockDef) */
const STW_DEF0={out:30,over:180,exp:50};
const STW_F={short:'out',excess:'over',expiry:'exp'};   // card → flag
const STW_TAG={short:'Stock-out',excess:'Over Stock',expiry:'Near Expiry'};   // short chip in the risk column
function stwDef(){const d=(typeof db!=='undefined'&&db&&db.stockDef)||{},v=(k,lo,hi)=>{const x=+d[k];return Number.isFinite(x)&&x>=lo&&x<=hi?x:STW_DEF0[k]};
 const o={out:v('out',1,365),over:v('over',1,1095),exp:v('exp',1,99)};if(o.over<=o.out)o.over=Math.max(STW_DEF0.over,o.out+1);return o}
const stwCanEdit=()=>typeof fuCan==='function'&&!!fuCan('supply.settings');

/* ---------------------------------------------------------------- one row per SKU: warehouse · run rate · DOC · flags */
const STW={X:null,k:'',R:null};
function stwModel(X){const D=stwDef(),k=JSON.stringify(D);if(STW.X===X&&STW.k===k&&STW.R)return STW.R;
 const R=X.M.rows.map(r=>{const wh=Math.max(0,+r.wh||0),rr=Math.max(0,+r.rrTot||0),st=r.skuStatus||'Active';
  const doc=rr>0?wh/rr:(wh>0?Infinity:null),out=rr>0?X.as+Math.floor(wh/rr):null;
  const lots=(r.lots||[]).filter(l=>l.j<0&&+l.qty>0).map(l=>{const life=l.exp!=null&&l.mfg!=null&&l.exp>l.mfg?l.exp-l.mfg:null,left=l.exp!=null?l.exp-X.as:null;
   return{no:l.lot_no||'—',qty:+l.qty,mfg:l.mfg,exp:l.exp,left,pct:life&&left!=null?left/life*100:null}}).sort((a,b)=>(a.exp??1e9)-(b.exp??1e9));
  const expL=lots.filter(l=>l.pct!=null&&l.pct<D.exp).sort((a,b)=>a.pct-b.pct);
  const f={out:rr>0&&st!=='Discontinue'&&doc<D.out,over:st!=='NPD'&&wh>0&&(rr>0?doc>D.over:true),exp:expL.length>0};
  return{r,sku:r.sku,st,wh,rr,doc,out,lots,expL,f,gap:f.out?Math.max(0,Math.ceil(rr*D.out-wh)):0,ex:f.over?Math.max(0,Math.round(rr>0?wh-rr*D.over:wh)):0}});
 STW.X=X;STW.k=k;STW.R=R;return R}

/* ---------------------------------------------------------------- small pieces */
const stwPct=p=>p==null?'—':p<0?t('sqsExpGone'):n(Math.max(0,Math.round(p)))+'%';
function stwBasis(){const S=(Supply.App&&Supply.App.S)||{},b=S.rrBasis||'L4W';return tp('stwI_rr',{b:t('stwB_'+(dict[lang]['stwB_'+b]?b:'L4W')),s:S.rrMode==='unconstrained'?t('stwSkip'):''})}
function stwAsOfHTML(X){const A=Supply.App||{},fm=A.feedMeta,fmt=ts=>new Date(ts).toLocaleString(lang==='th'?'th-TH-u-ca-gregory':'en-GB',{timeZone:'Asia/Bangkok',hour12:false,dateStyle:'medium',timeStyle:'short'});
 let more='';try{more=fm&&fm.cut?tp('stwFeed',{t:fmt(fm.cut),v:fm.wmsVersion??'—'}):tp('stwLoaded',{t:fmt(A.loadedAt||Date.now())})}catch(e){}
 return`<div class="stw-asof" data-sq-page="${view}" data-stw-asof="${X.as}"><span class="stw-cal" aria-hidden="true">📅</span><b>${esc(tp('stwAsOf',{d:actDate(X.as)}))}</b>${more?`<span class="muted">· ${esc(more)}</span>`:''}</div>`}
const stwIBtn=(key,label)=>`<button type="button" class="stw-i" data-stw-i="${esc(key)}" aria-label="${esc(label||t('stwInfo'))}" title="${esc(label||t('stwInfo'))}" aria-expanded="false">ⓘ</button>`;
const stwLensV=l=>(SQS_LENS.find(x=>x[0]===l)||[])[1]||'';
const stwTitle=l=>l==='all'?t('sqsAll'):t(stwLensV(l));
const stwIcon=l=>l==='all'?'▦':(SQ_DEF[stwLensV(l)]||{}).icon||'•';
function stwDefTxt(l){const D=stwDef();if(view==='sqStock'||STW_F[l]||l==='all'){if(l==='all')return t('stwD_all');return tp('stwD_'+STW_F[l],{d:l==='short'?D.out:D.over,p:D.exp})}
 const v=stwLensV(l),S=(Supply.App&&Supply.App.S)||{};return v?tp('sqW_'+v,{d:S.overstockDoc||180,p:S.countPct||10,lo:80,hi:120,v:'—',w:8}):''}
function stwReadTxt(l){const D=stwDef();return l==='all'?t('stwRead_all'):STW_F[l]?tp('stwRead_'+STW_F[l],{d:l==='short'?D.out:D.over}):''}

/* ---------------------------------------------------------------- the page (all stock tabs + the late-inbound tab) */
const stwPageBase=sqsPage;
sqsPage=function(){
 if(!supReady())return stwPageBase();const X=sqCtx();if(!X)return stwPageBase();stwPopClose();
 const W=view==='sqStock';sopSync();const lens=sqsLens(),L=sqsLenses();SQS.lens=lens;const D=stwDef(),R=W?stwModel(X):null;
 const cards=L.map(l=>{let main,sub='',subCls='',rule='';
  if(W){const fk=STW_F[l],hit=fk?R.filter(x=>x.f[fk]):R;main=tp('sqsSku',{n:n(hit.length)});
   if(l==='all'){sub=tp('stwUnits',{n:n(R.reduce((s,x)=>s+x.wh,0))});subCls='nt';rule=t('stwR_all')}
   else if(fk==='out'){const k=hit.filter(x=>x.wh<=0).length;if(k)sub=tp('stwOutSub',{n:n(k)});rule=tp('stwR_out',{d:n(D.out)})}
   else if(fk==='over'){sub=tp('stwOverSub',{n:n(hit.reduce((s,x)=>s+x.ex,0))});subCls='amb';rule=tp('stwR_over',{d:n(D.over)})}
   else{sub=tp('stwExpSub',{l:n(hit.reduce((s,x)=>s+x.expL.length,0)),n:n(hit.reduce((s,x)=>s+x.expL.reduce((a,z)=>a+z.qty,0),0))});subCls='amb';rule=tp('stwR_exp',{p:n(D.exp)})}}
  else{const c=sqCount(stwLensV(l));main=tp('sqsN',{n:n(c.n)});if(c.hot)sub=tp('sqsNHot',{n:n(c.hot)})}
  return`<div class="sqs-lw${l===lens?' on':''}"><button type="button" role="tab" class="sqs-lens${l===lens?' on':''}" data-sqs-lens="${l}" aria-selected="${l===lens}"><span class="sqs-li">${stwIcon(l)}</span><span class="sqs-lt"><b>${esc(stwTitle(l))}</b></span><span class="sqs-ln"><strong>${main}</strong>${sub?`<em class="${subCls}">${esc(sub)}</em>`:''}</span>${rule?`<span class="sqs-lr">${esc(rule)}</span>`:''}</button>${stwIBtn('lens:'+l,stwTitle(l)+' · '+t('stwInfo'))}</div>`}).join('');
 const v=stwLensV(lens);
 const tools=`<div class="sqs-tools"><input id="sqsQ" type="search" value="${esc(SQS.q)}" placeholder="${esc(t(W?'stwQ':'sqsQ'))}" aria-label="${esc(t(W?'stwQ':'sqsQ'))}">
  <select id="sqsSt" aria-label="${esc(t('sqsC_st'))}"><option value="">${t('sqsStAll')}</option>${SQS_ST.map(s=>`<option value="${s}" ${SQS.st===s?'selected':''}>${s} · ${esc(t('sqsSt_'+s))}</option>`).join('')}</select>
  <select id="sqsSe" aria-label="Series"><option value="">${t('sqsSeAll')}</option>${sqsSeOpts(X)}</select>
  <span class="sqs-seg" role="group" aria-label="${esc(t('sqsRrLbl'))}"><span>${t('sqsRrLbl')}</span>${['d','w','m'].map(u=>`<button type="button" class="${SQS.rr===u?'on':''}" data-sqs-rr="${u}" aria-pressed="${SQS.rr===u}">${t('sqsU_'+u)}</button>`).join('')}</span></div>`;
 const meta=!W&&v?`<div class="sq-meta"><span class="sq-own">👤 ${tp('sqOwner',{r:esc(sqOwnTxt(v))})}</span>${workCanVisit('supSop')?`<span><button type="button" class="linkish" data-sq-log="" title="${esc(t('sqLogNote'))}">${t('sqOpenLog')} ↗</button></span>`:''}</div>`:'';
 const head=`<div class="stw-head" data-stw-head="${lens}"><span class="stw-hi">${stwIcon(lens)}</span><div class="stw-ht"><b>${esc(stwTitle(lens))}</b><span>${esc(stwDefTxt(lens))}</span></div>${W&&lens!=='all'&&stwCanEdit()?`<button type="button" class="quiet stw-edit" data-stw-edit>⚙ ${t('stwEdit')}</button>`:''}</div>`;
 let body;try{body=W?stwTable(lens,X):lens==='all'?sqsAllTable(X):sqsLensTable(lens,X)}catch(e){console.error(e);body=`<div class="empty">${esc(String(e&&e.message||e))}</div>`}
 const ph2=view==='sqsCons'?`<p class="sqs-ph2"><em class="ph2-tag" data-ph2>Phase 2</em>${esc(t('sqsPh2Cons'))}</p>`:'';
 return`${stwAsOfHTML(X)}${ph2}${meta}<div class="sqs-lenses${W?' stw-cards':''}" role="tablist" aria-label="${esc(t('sqsLensAria'))}">${cards}</div><section class="panel sqs-panel" data-sqs="${lens}">${head}${tools}${body}</section>`};

/* ---------------------------------------------------------------- the warehouse table: one row = one SKU, same columns in every card */
function stwDocCell(x){if(x.doc==null)return'<td class="num muted">—</td>';if(!isFinite(x.doc))return`<td class="num sqs-amb">∞<div class="sq-sub">${t('stwNoSale')}</div></td>`;
 return`<td class="num${x.f.out?' sqs-red':x.f.over?' sqs-amb':''}">${n(Math.floor(x.doc))}</td>`}
function stwOutCell(x,X){if(x.rr<=0)return'<td class="muted">—</td>';if(x.wh<=0)return`<td class="sqs-red"><b>${t('stwOutNow')}</b></td>`;const d=x.out-X.as;
 return`<td class="${x.f.out?'sqs-red':''}">${actDate(x.out)}${d<=120?`<div class="sq-sub">${tp('stwInDays',{n:n(Math.max(0,d))})}</div>`:''}</td>`}
function stwTags(x,L){const T=['short','expiry','excess'].filter(l=>x.f[STW_F[l]]&&L.includes(l));if(!T.length)return'<span class="muted">—</span>';
 return T.map(l=>`<button type="button" class="sqs-chip ${l==='short'?'s0':'s1'}" data-sqs-chip="${l}" data-sqs-sku="${esc(x.sku)}" title="${esc(stwTitle(l))}">${stwIcon(l)} ${esc(STW_TAG[l])}</button>`).join('')}
function stwLotsCell(x){const L=x.expL.slice(0,3);return`<td class="stw-lots">${L.map(l=>`<div><b>${esc(l.no)}</b> · ${n(l.qty)} · ${actDate(l.exp)} · <span class="${l.pct==null||l.pct<25?'sqs-red':'sqs-amb'}">${stwPct(l.pct)}</span></div>`).join('')}${x.expL.length>3?`<div class="sq-sub">${tp('stwLotMore',{n:n(x.expL.length-3)})}</div>`:''}</td>`}
function stwTable(lens,X){const D=stwDef(),R=stwModel(X),fk=STW_F[lens],L=sqsLenses('sqStock'),QC=typeof sqqOn==='function'&&sqqOn(),money=sqMoneyOk();
 const list=R.filter(x=>(!fk||x.f[fk])&&sqsMatch(X,x.r,x.sku));
 const docK=x=>x.doc==null?1e12:isFinite(x.doc)?x.doc:1e11,rank=x=>x.f.out&&L.includes('short')?0:x.f.exp&&L.includes('expiry')?1:x.f.over&&L.includes('excess')?2:3;
 if(lens==='short')list.sort(typeof stkShortSort==='function'?stkShortSort(X,docK):((a,b)=>docK(a)-docK(b)||b.rr-a.rr));   // v1.10.19: no PO first · longest gap · PO before stock-out last
 else if(lens==='excess')list.sort((a,b)=>(money?b.ex*(b.r.cost||0)-a.ex*(a.r.cost||0):0)||b.ex-a.ex);
 else if(lens==='expiry')list.sort((a,b)=>a.expL[0].pct-b.expL[0].pct);
 else list.sort((a,b)=>rank(a)-rank(b)||(rank(a)<3?docK(a)-docK(b):0)||String(a.sku).localeCompare(String(b.sku)));
 if(!list.length)return`<div class="empty">${SQS.q||SQS.st||SQS.se?t('sqsNoMatch'):t('stwNone')}</div>`;const{shown,rest}=sqsPaged(lens,list);
 const xH=lens==='short'?sqsTh(`<span title="${esc(typeof stkGapTip==='function'?stkGapTip():'')}">${t('stwC_gap')}</span><div class="sq-sub">${tp('stwC_gapSub',{d:n(D.out)})}</div>`,'num stw-x'):lens==='excess'?sqsTh(`${t('stwC_ex')}<div class="sq-sub">${tp('stwC_exSub',{d:n(D.over)})}</div>`,'num stw-x'):lens==='expiry'?sqsTh(`${t('stwC_lots')}<div class="sq-sub">${t('stwC_lotsSub')}</div>`,'stw-x'):'';
 const gapOf=x=>typeof stkGap==='function'?stkGap(x,X):x.gap,xC=x=>lens==='short'?`<td class="num${gapOf(x)>0?' sqs-red':''}">${n(gapOf(x))}</td>`:lens==='excess'?`<td class="num sqs-amb">${n(x.ex)}${money&&x.ex&&x.r.cost?`<div class="sq-sub">${sqBaht(x.ex*(x.r.cost||0))}</div>`:''}</td>`:lens==='expiry'?stwLotsCell(x):'';
 const sum=k=>list.reduce((s,x)=>s+(+x[k]||0),0);
 const xF=lens==='short'?`<td class="num">${n(list.reduce((s,x)=>s+gapOf(x),0))}</td>`:lens==='excess'?`<td class="num">${n(sum('ex'))}${money?`<div class="sq-sub">${sqBaht(list.reduce((s,x)=>s+x.ex*(x.r.cost||0),0))}</div>`:''}</td>`:lens==='expiry'?`<td>${tp('stwLotN',{n:n(list.reduce((s,x)=>s+x.expL.length,0))})} · ${n(list.reduce((s,x)=>s+x.expL.reduce((a,z)=>a+z.qty,0),0))}</td>`:'';
 const rrH=`${t('sqsC_rr')} ${sqsUnit()} ${stwIBtn('rr',t('stwI_rrT'))}`,docH=`${t('stwC_doc')} ${stwIBtn('doc',t('stwI_docT'))}<div class="sq-sub">${t('sqsC_docSub')}</div>`;
 return`<div class="tablewrap sqs-wrap"><table class="sqs-table sqs-all stw-table stw-${lens}"><thead><tr>${sqsTh(t('sqsC_sku'),'sqs-sku')}${sqsTh(typeof stdGrpHead==='function'?stdGrpHead():t('sqsC_stS'))}${sqsTh(t('stwC_risk'))}${sqsTh(typeof stkWhHead==='function'?stkWhHead():t('stwC_wh'),'num')}${sqsTh(rrH,'num')}${sqsTh(docH,'num')}${sqsTh(t('stwC_out'))}${xH}${QC?sqqHead():''}</tr></thead>
 <tbody>${shown.map(x=>`<tr data-sqs-row="${esc(x.sku)}" data-st="${esc(x.st)}"${x.f.out?' class="stw-hot"':''}><td class="sqs-sku"><b>${esc(x.r.name)}</b><div class="sq-sub">${esc([x.sku,x.r.brand].filter(Boolean).join(' · '))}</div></td><td class="sqs-stc">${sqsStPill(x.st)}${typeof stdGrpCell==='function'?stdGrpCell(x):''}</td><td class="stw-tags">${stwTags(x,L)}</td><td class="num"><b>${n(Math.round(x.wh))}</b>${typeof stkReadyCell==='function'?stkReadyCell(x):''}</td><td class="num">${sqsRr(x.rr)}${typeof stdTrendCell==='function'?stdTrendCell(x,X):''}</td>${stwDocCell(x)}${stwOutCell(x,X)}${xC(x)}${QC?sqqCell(x.sku):''}</tr>`).join('')}</tbody>
 <tfoot><tr><td class="sqs-sku">${tp('stwTotal',{n:n(list.length)})}</td><td></td><td></td><td class="num">${n(Math.round(sum('wh')))}${typeof stkReadyFoot==='function'?stkReadyFoot(list):''}</td><td class="num">${sqsRr(sum('rr'))}</td><td></td><td></td>${xF}${QC?sqqFoot(list.map(x=>x.r)):''}</tr></tfoot></table></div>${sqsMoreBtn(lens,rest)}`}

/* ---------------------------------------------------------------- the menu badge: SKUs at risk in the cards this user sees (red = out of stock now) */
const stwCountBase=sqsCount;
sqsCount=function(tv){if((tv||'sqStock')!=='sqStock')return stwCountBase(tv);
 try{const X=sqCtx();if(!X)return{n:0,hot:0};const fl=sqsLenses('sqStock').map(l=>STW_F[l]).filter(Boolean),R=stwModel(X);
  return{n:R.filter(x=>fl.some(k=>x.f[k])).length,hot:fl.includes('out')?R.filter(x=>x.f.out&&x.wh<=0).length:0}}catch(e){return{n:0,hot:0}}};

/* ---------------------------------------------------------------- one SKU (row click): warehouse figures · Quota · risks · warehouse lots */
sqsSkuDrawer=function(sku){const X=sqCtx();if(!X)return;const x=stwModel(X).find(z=>z.sku===sku);if(!x)return;const r=x.r,D=stwDef(),U=sqsUnit(),L=sqsLenses('sqStock');
 const k=[[t('stwC_wh'),n(Math.round(x.wh))],[`${t('sqsC_rr')} ${U}`,sqsRr(x.rr)],[t('stwC_doc'),x.doc==null?'—':isFinite(x.doc)?n(Math.floor(x.doc)):'∞'],[t('stwC_out'),x.rr<=0?'—':x.wh<=0?t('stwOutNow'):actDate(x.out)]];
 const risk=['short','expiry','excess'].filter(l=>x.f[STW_F[l]]&&(L.includes(l)||!L.length));
 const lots=x.lots.length?`<div class="tablewrap"><table class="sqs-loc stw-dlots"><thead><tr><th>${t('stwDw_lot')}</th><th class="num">${t('stwDw_qty')}</th><th>${t('stwDw_mfg')}</th><th>${t('stwDw_exp')}</th><th class="num">${t('stwDw_left')}</th></tr></thead><tbody>${x.lots.map(l=>{const hot=l.pct!=null&&l.pct<D.exp;
   return`<tr${hot?' class="stw-lhot"':''}><td><b>${esc(l.no)}</b></td><td class="num">${n(l.qty)}</td><td>${l.mfg!=null?actDate(l.mfg):'—'}</td><td>${l.exp!=null?actDate(l.exp):'—'}</td><td class="num${hot?' sqs-red':''}">${stwPct(l.pct)}</td></tr>`}).join('')}</tbody></table></div>`:`<p class="sq-sub">${t('stwDw_noLot')}</p>`;
 const links=[];if(workCanVisit('supOverview'))links.push(`<button type="button" data-s360="${esc(sku)}">${t('sqLink360')}</button>`);
 const html=`<div class="sq-dw sqs-dw stw-dw" data-sqs-dw="${esc(sku)}"><div class="sq-sub">${esc([sku,r.brand,r.category].filter(Boolean).join(' · '))} · ${sqsStPill(x.st)}</div><h3>${esc(r.name)}</h3>
  <p class="sq-sub stw-dasof">📅 ${esc(tp('stwAsOf',{d:actDate(X.as)}))}</p>
  <div class="sqs-dk stw-dk4">${k.map(([l,v],i)=>`<div class="${i>=2&&x.f.out?'neg':''}"><small>${esc(l)}</small><b>${v}</b></div>`).join('')}</div>${typeof sqqDrawer==='function'?sqqDrawer(sku):''}
  <h4>${t('stwDw_risk')}</h4>${risk.length?`<ul class="stw-drisk">${risk.map(l=>`<li><b>${stwIcon(l)} ${esc(stwTitle(l))}</b><div class="sq-sub">${esc(stwDefTxt(l))}</div></li>`).join('')}</ul>`:`<p class="sq-sub">${t('stwDw_none')}</p>`}
  <h4>${t('stwDw_lots')}</h4>${lots}
  <p class="sq-sub stw-dph2"><em class="ph2-tag" data-ph2>Phase 2</em> ${t('stwDw_ph2')}</p>
  ${links.length?`<div class="sq-links">${links.join('')}</div>`:''}</div>`;
 cr6DwOpen({key:'sqs:'+sku,title:esc(t('sqStock')),html})};

/* ---------------------------------------------------------------- ⓘ pop-ups (cards · Run Rate · DOC) */
function stwPopClose(){const p=document.getElementById('stwPop');if(p)p.remove();document.querySelectorAll('[data-stw-i][aria-expanded="true"]').forEach(b=>b.setAttribute('aria-expanded','false'))}
function stwPopHTML(key){
 if(key==='rr')return`<b>${esc(t('stwI_rrT'))}</b><p>${esc(stwBasis())}</p>`;
 if(key==='doc')return`<b>${esc(t('stwI_docT'))}</b><p>${esc(t('stwI_doc'))}</p>`;
 const l=key.replace(/^lens:/,''),rd=stwReadTxt(l);
 return`<b>${stwIcon(l)} ${esc(stwTitle(l))}</b><p>${esc(stwDefTxt(l))}</p>${rd?`<p class="stw-pr">${esc(rd)}</p>`:''}${view==='sqStock'&&STW_F[l]?`<p class="stw-pr">${esc(t('stwEditHint'))}</p>`:''}`}
function stwPopOpen(btn){const key=btn.dataset.stwI;const open=btn.getAttribute('aria-expanded')==='true';stwPopClose();if(open)return;
 const p=document.createElement('div');p.id='stwPop';p.className='stw-pop';p.setAttribute('role','dialog');p.innerHTML=stwPopHTML(key);document.body.appendChild(p);btn.setAttribute('aria-expanded','true');
 const b=btn.getBoundingClientRect(),w=Math.min(360,innerWidth-24);p.style.width=w+'px';let x=b.left+b.width/2-w/2;x=Math.max(12,Math.min(x,innerWidth-12-w));
 const h=p.offsetHeight,below=b.bottom+10+h<innerHeight-8;p.style.left=x+'px';p.style.top=(below?b.bottom+10:Math.max(8,b.top-10-h))+'px';p.classList.toggle('up',!below);
 p.style.setProperty('--stw-ax',Math.max(12,Math.min(w-24,b.left+b.width/2-x-6))+'px')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-stw-i]');
 if(b){e.preventDefault();e.stopPropagation();return stwPopOpen(b)}
 if(!e.target.closest||!e.target.closest('#stwPop'))stwPopClose();
 const ed=e.target.closest&&e.target.closest('[data-stw-edit]');if(ed){e.preventDefault();stwDefModal()}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('stwPop'))stwPopClose()});
addEventListener('scroll',()=>{if(document.getElementById('stwPop'))stwPopClose()},true);
addEventListener('resize',()=>stwPopClose());

/* ---------------------------------------------------------------- ⚙ ปรับนิยาม (planner · admin: right supply.settings) */
function stwDefModal(){if(!stwCanEdit())return toast(t('stwNoRight'));const D=stwDef();
 const row=(k,lbl,unit,min,max)=>`<label class="stw-mrow"><span class="stw-ml"><b>${stwIcon(Object.keys(STW_F).find(l=>STW_F[l]===k))} ${esc(stwTitle(Object.keys(STW_F).find(l=>STW_F[l]===k)))}</b><small>${esc(lbl)}</small></span><span class="stw-mi"><input type="number" name="${k}" min="${min}" max="${max}" step="1" value="${D[k]}" required> <span>${esc(unit)}</span></span><small class="muted">${esc(tp('stwM_def',{v:STW_DEF0[k]+(k==='exp'?'%':' '+t('stwM_days'))}))}</small></label>`;
 showModal(`<form class="dialogbody sq-form stw-form" id="stwDefForm"><div class="between"><h2>${t('stwM_t')}</h2><button type="button" data-close>×</button></div>
  ${row('out',t('stwM_out'),t('stwM_days'),1,365)}${row('over',t('stwM_over'),t('stwM_days'),2,1095)}${row('exp',t('stwM_exp'),t('stwM_pct'),1,99)}
  <p class="sq-sub">${t('stwM_note')}</p><p class="stw-err" hidden>${t('stwM_bad')}</p>
  <div class="tools"><button type="button" data-stw-reset>${t('stwM_reset')}</button><span class="spacer"></span><button type="button" data-close>${t('stwM_cancel')}</button><button type="submit" class="primary">${t('stwM_save')}</button></div></form>`);bindClose();
 const f=$('#stwDefForm');f.querySelector('[data-stw-reset]').onclick=()=>{f.out.value=STW_DEF0.out;f.over.value=STW_DEF0.over;f.exp.value=STW_DEF0.exp};
 f.onsubmit=e=>{e.preventDefault();const o={out:Math.round(+f.out.value),over:Math.round(+f.over.value),exp:Math.round(+f.exp.value)};
  const ok=o.out>=1&&o.out<=365&&o.over>o.out&&o.over<=1095&&o.exp>=1&&o.exp<=99;f.querySelector('.stw-err').hidden=ok;if(!ok)return;
  const before=stwDef();db.stockDef={...o,at:new Date().toISOString(),by:typeof stockActorName==='function'?stockActorName():''};
  try{opsAudit('stock.definitions','stockDef',[],before,o)}catch(x){console.warn(x)}persist();$('#modal').close();STW.X=null;render();toast(t('stwSaved'))}}

/* ---------------------------------------------------------------- the page subtitle stays the same when the card changes (the definition sits in the panel head) */
Object.assign(dict.th,{stwSub_sqStock:'สต็อกในคลังสินค้า ณ วันที่ข้อมูล — การ์ดความเสี่ยงคำนวณจากนิยามที่ปรับได้ · กดแถวเพื่อดูล็อตและจัดการ Quota',
 stwSub_sqsCons:'สต็อกที่อยู่ที่คู่ค้า (ฝากขาย) · กดรายการเพื่อดูรายละเอียด',stwSub_sqsLate:'PO ที่เลยกำหนดเข้าคลัง หรือ Supplier เลื่อน ETA · กดรายการเพื่อดูรายละเอียด'});
Object.assign(dict.en,{stwSub_sqStock:'Warehouse stock on the data date — the risk cards follow definitions you can change · click a row for its lots and quota',
 stwSub_sqsCons:'Stock at consignment partners · click an item for details',stwSub_sqsLate:'POs past their due date or with a moved ETA · click an item for details'});
const stwBindBase=bind;bind=function(){const r=stwBindBase.apply(this,arguments);try{if(SQS_TAB[view]){const m=document.querySelector('.pagehead .heading .muted');if(m)m.textContent=t('stwSub_'+view)}}catch(e){}return r};
