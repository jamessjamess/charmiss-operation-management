/* ops-stk.js — v1.9.5 · จัดการสต็อก (คลัง + ฝากขาย) gets a 6th work lens (asked 4 Dec 2026)
   "สินค้าใกล้หมดอายุ / สินค้ารับคืน → เร่งระบาย" (the old queue sqExpiry) is now the lens "ใกล้หมดอายุ / รับคืน" of the one stock page — same S&OP items
   (types expiry · rma), same owner and actions; one row = one lot that will not sell before its last sale date (lot · location · in the lot · will not sell ·
   expiry / last sale date · total stock · run rate · recommendation) or one good returned line with a short life (RMA · partner · good qty · expiry).
   The งาน Supply menu keeps จัดการสต็อก + ตรวจนับไม่ตรง; old links (#sqExpiry, navigate('sqExpiry'), the chips and the home cards) open the lens. */
Object.assign(dict.th,{sqsVerb_expiry:'เร่งระบาย / ขายต่อ',sqsC_lot:'ล็อต / ที่มา',sqsC_lotQty:'ในล็อต',sqsC_risk:'ขายไม่ทัน',sqsC_exp:'หมดอายุ',sqsExpLeft:'อีก {n} วัน',sqsExpGone:'หมดอายุแล้ว',sqsExpLast:'ขายได้ถึง {d}',sqsRma:'รับคืน',sqsRmaGood:'สภาพดี',sqsWh:'คลัง'});
Object.assign(dict.en,{sqsVerb_expiry:'Sell faster / resell',sqsC_lot:'Lot / source',sqsC_lotQty:'In lot',sqsC_risk:'Will not sell',sqsC_exp:'Expiry',sqsExpLeft:'{n} days left',sqsExpGone:'Expired',sqsExpLast:'Sell by {d}',sqsRma:'Return',sqsRmaGood:'good',sqsWh:'Warehouse'});
if(!SQS_LENS.some(x=>x[0]==='expiry'))SQS_LENS.push(['expiry','sqExpiry']);SQS_OF.sqExpiry='expiry';
{const i=SQ_NAV.indexOf('sqExpiry');if(i>=0)SQ_NAV.splice(i,1);const sw=CR4_NAV.find(x=>x[0]==='swork');if(sw){const j=sw[2].indexOf('sqExpiry');if(j>=0)sw[2].splice(j,1)}}
function stkLot(r){let L=null;for(const x of (r&&r.lots)||[])if((x.atRiskValue||0)>(L?L.atRiskValue||0:0))L=x;return L}
function stkExpCell(exp,as,last){if(exp==null||!isFinite(exp))return'<td class="muted">—</td>';const d=Math.round(exp-as);
 return`<td class="${d<=60?'sqs-red':''}">${actDate(exp)}<div class="sq-sub">${d<0?t('sqsExpGone'):tp('sqsExpLeft',{n:n(d)})}${last!=null&&isFinite(last)?' · '+tp('sqsExpLast',{d:actDate(last)}):''}</div></td>`}
const stkLensTable=sqsLensTable;sqsLensTable=function(lens,X){if(lens!=='expiry')return stkLensTable(lens,X);
 const list=sqsItems('expiry',X),open=list.filter(SQ_OPEN),closed=list.filter(a=>!SQ_OPEN(a));
 if(!list.length)return`<div class="empty">${SQS.q||SQS.st?t('sqsNoMatch'):t('sqsNone')}</div>`;const{shown,rest}=sqsPaged('expiry',open),rows=shown.concat(closed);
 const tr=(a,cells)=>`<tr data-sq-row="${a.id}" data-sev="${a.sev}" data-st="${a.status}" data-type="${a.type}" class="sqs-sev-${a.sev}${SQ_OPEN(a)?'':' sq-gone'}">${cells}<td>${sqEndCell(a)}</td></tr>`;
 const H=`<thead><tr>${sqsTh(t('sqsC_lot'))}${sqsTh(t('sqsC_sku'),'sqs-sku')}${sqsTh(t('sqsC_lotQty'),'num')}${sqsTh(t('sqsC_risk'),'num')}${sqsTh(t('sqsC_exp'))}${sqsTh(t('sqsC_tot'),'num')}${sqsTh(sqsRrH(),'num')}${sqsTh(t('sqsC_act'))}${sqsTh('')}</tr></thead>`;
 const B=rows.map(a=>{const r=X.row.get(a.sku),I=sqInfo(a,X);
  if(a.type==='rma'){const T=(db.returns||[]).find(x=>x.id===a.ref),l=T&&(T.lines||[]).find(x=>String(x.sku)===a.sku),pn=T&&typeof partner==='function'&&partner(T.partner)?partner(T.partner).name:'',exp=l&&l.expiry?Calc.dn(String(l.expiry).slice(0,10)):null;
   return tr(a,`<td class="sqs-po"><b>${esc(a.ref||'—')}</b><div class="sq-sub">${t('sqsRma')}${pn?' · '+esc(pn):''}</div></td>${sqsItemCell(a,r,a.sku)}<td class="num">${l?n(+l.good||0):'—'}<div class="sq-sub">${t('sqsRmaGood')}</div></td><td class="num muted">—</td>${stkExpCell(exp,X.as,null)}${sqsStockCell(r)}<td class="num">${r?sqsRr(r.rrTot):'—'}</td>`+sqsDoCell(a,I))}
  const L=stkLot(r),loc=L?(L.j>=0?(X.DB.accounts[L.j]||{}).name||'':t('sqsWh')):'',rate=r?(L&&L.j>=0?(r.rr||[])[L.j]||0:r.rrTot):0;
  return tr(a,`<td class="sqs-po"><b>${esc(L?L.lot_no:'—')}</b><div class="sq-sub">${esc(loc)}</div></td>${sqsItemCell(a,r,a.sku)}<td class="num">${L?sqsN(L.qty):'—'}</td><td class="num sqs-red"><b>${L?sqsN(L.atRisk):'—'}</b>${L&&sqMoneyOk()&&L.atRiskValue?`<div class="sq-sub">${sqBaht(L.atRiskValue)}</div>`:''}</td>${stkExpCell(L?L.exp:null,X.as,L?L.deadline:null)}${sqsStockCell(r)}<td class="num">${r?sqsRr(rate):'—'}</td>`+sqsDoCell(a,I))}).join('');
 return`<div class="tablewrap sqs-wrap"><table class="sqs-table sq-table sqs-expiry">${H}<tbody>${B}</tbody></table></div>${sqsMoreBtn('expiry',rest)}`};
