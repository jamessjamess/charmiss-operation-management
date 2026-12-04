/* ops-qm.js — v1.9.4 · one Quota page (asked 4 Dec 2026): "Quota" + "Quota ไม่เพียงพอ / ใช้ไม่ทัน → โยก Quota" + Excel out / in
   1. New tab "Quota ไม่พอ / ใช้ไม่ทัน" on the Quota page = the rows of the old Supply queue sqQuota (the same S&OP items: quota vs expected sales from the
      Supply model, Quota fit under 80 % / over 120 %), with the Ops quota state (used · free) beside them. Tick rows → "สร้าง Batch โยก Quota":
      per SKU the spare quota of the ticked "ใช้ไม่ทัน" rows goes to the ticked "ไม่พอ" rows (same channel first); a short row with no ticked source takes
      the free quota of another account of the same channel (like the submit auto-batch). One batch, one approval (cross-channel = Sales Director).
      The งาน Supply menu entry leaves; old links (#sqQuota, navigate('sqQuota'), the home / health cards) open this tab.
   2. Excel: ⤓ exports this month's quota (Month · Partner ID · Partner · Channel · SKU · Product · Quota · Used · Held · Free · New Quota) and, for the
      planner / admin, next month (the cycle draft, or this month as the start). Edit "New Quota", ⤒ import → preview → apply:
      this month = moves between accounts (each SKU must keep its total; a cut cannot be more than the free quota) → one Batch sent for approval;
      next month = the monthly cycle draft (created or edited, before the cut-off). Errors are listed per row before anything is saved. */
Object.assign(dict.th,{cr7QmTab_gap:'Quota ไม่พอ / ใช้ไม่ทัน',cr7QmTab_batch:'Batch โยก Quota',qmGapHead:'Quota ไม่พอ / ใช้ไม่ทัน → โยก Quota',qmUnder:'ไม่พอขาย',qmOver:'ใช้ไม่ทัน',qmAll:'ทั้งหมด',
 qmGapNote:'เลือกแถว → "สร้าง Batch โยก Quota": ระบบจับคู่ Quota ที่ใช้ไม่ทัน → คู่ค้าที่ Quota ไม่พอ ใน SKU เดียวกัน (ช่องทางเดียวกันก่อน) · แถวไม่พอที่ไม่มีต้นทาง ใช้ Quota ว่างของคู่ค้าอื่นในช่องทางเดียวกัน · อนุมัติทั้ง Batch ครั้งเดียว',
 qmC_sku:'SKU / สินค้า',qmC_acc:'คู่ค้า',qmC_st:'สถานะ',qmC_q:'Quota',qmC_used:'ใช้แล้ว / ว่าง',qmC_exp:'ยอดขายคาด',qmC_fit:'Quota / ยอดขาย',qmC_sug:'แนะนำ',qmC_in:'Batch',
 qmSelN:'เลือก {n} แถว',qmSelHint:'ติ๊กแถวที่ต้องการโยก แล้วกด "สร้าง Batch โยก Quota"',qmMake:'สร้าง Batch โยก Quota',qmPickAll:'เลือกทุกแถวที่แนะนำ',qmClear:'ล้าง',qmNeedUnder:'เลือกแถว "ไม่พอขาย" อย่างน้อย 1 แถว',
 qmNoSrc:'{sku} · {p}: หาต้นทางไม่ได้อีก {n} — ต้องเพิ่มผ่านรอบจัดสรร',qmNoFree:'ใช้ / จองแล้ว ให้ไม่ได้',qmLoading:'กำลังโหลดข้อมูล Supply…',qmNone:'ไม่มี Quota ที่ไม่สมดุลในตอนนี้',
 qmBaTitle:'สร้าง Batch โยก Quota',qmFrom:'จาก',qmTo:'ไป',qmCross:'ข้ามช่องทาง',qmReason:'เหตุผล',qmReasonDef:'Quota ไม่พอ / ใช้ไม่ทัน · {d}',qmSaveDraft:'บันทึกร่าง',qmSend:'สร้างและส่งอนุมัติ',
 qmMade:'สร้าง {id} แล้ว',qmSent:'สร้าง {id} และส่งอนุมัติแล้ว ({who})',qmBad:'ตรวจไม่ผ่าน — แก้จำนวนก่อน',qmInBa:'ใน {id}',qmAfter:'ว่างหลังโยก',
 qmXlsOut:'Export Excel',qmXlsIn:'Import Excel',qmImpTitle:'นำเข้า Quota จาก Excel',qmImpFile:'ไฟล์',qmImpCur:'เดือนนี้ ({m}) → Batch โยก Quota',qmImpNext:'เดือนหน้า ({m}) → ร่างรอบจัดสรร',
 qmImpLines:'{n} บรรทัด',qmImpPairs:'{n} คู่เปลี่ยน',qmImpNoChange:'ไม่มีการเปลี่ยนแปลง',qmImpErr:'ข้อผิดพลาด {n} แถว — แก้ในไฟล์แล้วนำเข้าใหม่',qmImpGo:'นำเข้า',qmImpDone:'นำเข้าแล้ว',
 qmE_month:'เดือนต้องเป็นเดือนนี้หรือเดือนหน้า',qmE_partner:'ไม่พบคู่ค้า / ไม่มีสิทธิ์',qmE_sku:'ไม่พบ SKU',qmE_qty:'New Quota ต้องเป็นจำนวนเต็ม ≥ 0',qmE_sum:'ยอดรวม SKU เปลี่ยน {d} — เดือนนี้โยกได้อย่างเดียว (ยอดรวมต้องเท่าเดิม) · เพิ่ม / ลดยอดรวมทำผ่านรอบจัดสรร',
 qmE_free:'ลดได้ไม่เกิน Quota ว่าง {f}',qmE_cy:'รอบ {m} ไม่ใช่ร่าง หรือเลยวันปิดรับแล้ว',qmE_right:'ไม่มีสิทธิ์ ({w})',qmE_file:'อ่านไฟล์ไม่ได้ — ใช้ไฟล์ที่ Export จากหน้านี้',qmE_cols:'ไม่พบคอลัมน์ Month · Partner ID · SKU · New Quota',
 qmHowTo:'วิธีใช้',qmHow1:'แก้เฉพาะคอลัมน์ New Quota (อย่าแก้ Month · Partner ID · SKU)',qmHow2:'เดือนนี้ = โยกระหว่างคู่ค้า: ยอดรวมของแต่ละ SKU ต้องเท่าเดิม และลดได้ไม่เกิน Free',qmHow3:'เดือนหน้า = ร่างรอบจัดสรร (Planner / Admin · ก่อนวันปิดรับ)',qmHow4:'นำเข้าที่หน้า Quota → Import Excel → ตรวจตัวอย่าง → นำเข้า'});
Object.assign(dict.en,{cr7QmTab_gap:'Quota short / underused',cr7QmTab_batch:'Quota move batches',qmGapHead:'Quota short / underused → move quota',qmUnder:'Short',qmOver:'Underused',qmAll:'All',
 qmGapNote:'Tick rows → "Create move batch": the spare quota of underused accounts goes to short accounts of the same SKU (same channel first) · a short row with no ticked source takes the free quota of another account in the channel · one approval for the batch',
 qmC_sku:'SKU / product',qmC_acc:'Account',qmC_st:'Status',qmC_q:'Quota',qmC_used:'Used / free',qmC_exp:'Expected sales',qmC_fit:'Quota / sales',qmC_sug:'Suggested',qmC_in:'Batch',
 qmSelN:'{n} selected',qmSelHint:'Tick the rows to move, then "Create move batch"',qmMake:'Create move batch',qmPickAll:'Tick all suggested',qmClear:'Clear',qmNeedUnder:'Tick at least one "Short" row',
 qmNoSrc:'{sku} · {p}: no source for {n} more — raise it through the monthly cycle',qmNoFree:'Used / held — nothing to give',qmLoading:'Loading Supply data…',qmNone:'No quota imbalance right now',
 qmBaTitle:'Create move batch',qmFrom:'From',qmTo:'To',qmCross:'cross-channel',qmReason:'Reason',qmReasonDef:'Quota short / underused · {d}',qmSaveDraft:'Save draft',qmSend:'Create and send for approval',
 qmMade:'{id} created',qmSent:'{id} created and sent for approval ({who})',qmBad:'Check failed — fix the quantities',qmInBa:'in {id}',qmAfter:'Free after',
 qmXlsOut:'Export Excel',qmXlsIn:'Import Excel',qmImpTitle:'Import quota from Excel',qmImpFile:'File',qmImpCur:'This month ({m}) → move batch',qmImpNext:'Next month ({m}) → cycle draft',
 qmImpLines:'{n} lines',qmImpPairs:'{n} pairs changed',qmImpNoChange:'No change',qmImpErr:'{n} rows with errors — fix the file and import again',qmImpGo:'Import',qmImpDone:'Imported',
 qmE_month:'Month must be this month or next month',qmE_partner:'Account not found / no access',qmE_sku:'SKU not found',qmE_qty:'New Quota must be a whole number ≥ 0',qmE_sum:'SKU total changes by {d} — this month can only move quota (the total stays) · raise / cut the total through the monthly cycle',
 qmE_free:'Cannot cut more than the free quota {f}',qmE_cy:'Cycle {m} is not a draft or past its cut-off',qmE_right:'No right ({w})',qmE_file:'Cannot read the file — use the file exported from this page',qmE_cols:'Columns Month · Partner ID · SKU · New Quota not found',
 qmHowTo:'How to',qmHow1:'Edit only the New Quota column (keep Month · Partner ID · SKU)',qmHow2:'This month = move between accounts: each SKU keeps its total and a cut is at most Free',qmHow3:'Next month = the monthly cycle draft (planner / admin · before the cut-off)',qmHow4:'Import on the Quota page → Import Excel → check the preview → Import'});

/* ---------------------------------------------------------------- tabs · old links */
const QM_TABS=['base','gap','batch','cycle','ns','stage'];
function qmGapCan(){return!!session&&typeof sqCan==='function'&&sqCan('sqQuota')}
function qmGapCount(){try{return supReady()?(sopSync(),sqRows('sqQuota').filter(a=>a.type==='quota'&&SQ_OPEN(a)).length):0}catch{return 0}}
cr7QmTabs=function(){const tabs=QM_TABS.filter(k=>k!=='gap'||qmGapCan());if(!tabs.includes(cr7QmTab))cr7QmTab='base';const g=tabs.includes('gap')?qmGapCount():0;
 return`<div class="work-family-tabs cr4-tabs cr7-qm-tabs" role="tablist">${tabs.map(k=>`<button type="button" role="tab" class="${k===cr7QmTab?'active selected':''}" aria-selected="${k===cr7QmTab}" data-cr7-qm-tab="${k}">${t('cr7QmTab_'+k)}${k==='gap'&&g?` <b class="sq-badge">${n(g)}</b>`:''}</button>`).join('')}
 <span class="qm-tools"><button type="button" data-qm-xls-out>⤓ ${t('qmXlsOut')}</button>${cr7BaCanMake()||cr7CyCanDraft()?`<button type="button" data-qm-xls-in>⤒ ${t('qmXlsIn')}</button>`:''}</span>${workCanVisit('supQuota')?`<button type="button" class="cr7-qm-link" data-cr6-go="supQuota" data-cr7k-qva>${t('supQuota')} →</button>`:''}</div>`};
const qmAllocPage=opsAllocationPage;opsAllocationPage=function(){if(cr7QmTab==='gap'&&qmGapCan())return cr7QmTabs()+qmGapPage();return qmAllocPage()};
{const i=SQ_NAV.indexOf('sqQuota');if(i>=0)SQ_NAV.splice(i,1);const sw=CR4_NAV.find(x=>x[0]==='swork');if(sw){const j=sw[2].indexOf('sqQuota');if(j>=0)sw[2].splice(j,1)}}
const qmNav=navigate;navigate=function(v,...rest){if(v==='sqQuota'&&session&&workCanVisit('allocation')){cr7QmTab=qmGapCan()?'gap':'base';v='allocation'}return qmNav(v,...rest)};
window.addEventListener('hashchange',()=>{if(/^#sqQuota(\?.*)?$/.test(location.hash)&&session){navigate('sqQuota');try{history.replaceState(null,'',location.pathname+location.search+'#'+view)}catch{}}});

/* ---------------------------------------------------------------- tab: Quota ไม่พอ / ใช้ไม่ทัน */
const QM={f:'all',ch:'all',q:'',sel:new Set()};
function qmRows(){const X=sqCtx();if(!X)return null;sopSync();
 return sqSort(sqRows('sqQuota')).filter(a=>a.type==='quota'&&SQ_OPEN(a)).map(a=>{const p=X.q.get(a.sku+'|'+a.acc);if(!p)return null;const st=partner(a.acc)?cr7QuotaState(a.acc,a.sku):null,under=p.fit<100,gap=Math.round(Math.abs((p.expected||0)-(p.quota||0)));
  return{id:a.id,a,p,st,under,gap,qty:under?gap:Math.min(gap,Math.max(0,st?st.free:0)),pid:a.acc,sku:a.sku,ch:cr7Ch(a.acc)||p.channel||'',name:p.name||sqSkuName(a.sku)||a.sku,acc:(partner(a.acc)||{}).name||p.acc||a.acc}}).filter(Boolean)}
function qmShown(R){const q=QM.q.trim().toLowerCase();return R.filter(r=>(QM.f==='all'||(QM.f==='under')===r.under)&&(QM.ch==='all'||r.ch===QM.ch)&&(!q||[r.sku,r.name,r.acc,r.pid].join(' ').toLowerCase().includes(q)))}
function qmOpenBatches(){return cr7Batches().filter(b=>['draft','approval'].includes(b.status))}
function qmInBatch(r){const b=qmOpenBatches().find(b=>b.lines.some(l=>l.sku===r.sku&&(l.from===r.pid||l.to===r.pid)));return b?`<span class="pill ${b.status==='approval'?'warn':''}" data-qm-inba="${esc(b.id)}">${tp('qmInBa',{id:esc(b.id)})} · ${t('cr7BaSt_'+b.status)}</span>`:''}
function qmGapPage(){const R=qmRows();if(!R){if(window.Supply&&typeof Supply.ensureData==='function')Promise.resolve(Supply.ensureData()).then(()=>{if(view==='allocation'&&cr7QmTab==='gap')render()}).catch(()=>{});return`<section class="panel"><div class="empty">${t('qmLoading')}</div></section>`}
 const S=qmShown(R),chs=[...new Set(R.map(r=>r.ch).filter(Boolean))].sort(),sel=R.filter(r=>QM.sel.has(r.id)),can=cr7BaCanMake(),under=R.filter(r=>r.under),over=R.filter(r=>!r.under);
 const chip=(v,lab,c)=>`<button type="button" class="jpo-chip${QM.f===v?' on':''}" data-qm-f="${v}" aria-pressed="${QM.f===v}">${lab} <small>${n(c)}</small></button>`;
 const head=`<div class="jpo-head"><h2>⇄ ${t('qmGapHead')}</h2><span class="muted qm-sum">${t('qmUnder')} ${n(under.length)} · +${n(under.reduce((s,r)=>s+r.qty,0))} &nbsp;·&nbsp; ${t('qmOver')} ${n(over.length)} · −${n(over.reduce((s,r)=>s+r.qty,0))}</span></div>
 <div class="panelbody"><p class="small">${esc(sqWhy('sqQuota'))} · ${t('qmGapNote')}</p></div>
 <div class="jpo-bar"><div class="jpo-chips">${chip('all',t('qmAll'),R.length)}${chip('under','▲ '+t('qmUnder'),under.length)}${chip('over','▼ '+t('qmOver'),over.length)}</div>
 <div class="jpo-right"><select data-qm-ch aria-label="${t('shipCh')}"><option value="all">${t('shipCh')}: ${t('qmAll')}</option>${chs.map(c=>`<option ${QM.ch===c?'selected':''}>${esc(c)}</option>`).join('')}</select><input type="search" id="qmQ" value="${esc(QM.q)}" placeholder="${esc(t('qmC_sku')+' / '+t('qmC_acc'))}" aria-label="${esc(t('search'))}"></div></div>`;
 const bar=can?`<div class="ship-selbar${sel.length?' on':''}" data-qm-selbar><span class="ship-seln">${sel.length?tp('qmSelN',{n:n(sel.length)}):t('qmSelHint')}</span><span class="ship-selacts"><button type="button" data-qm-pickall>${t('qmPickAll')}</button><button type="button" class="primary" data-qm-make ${sel.some(r=>r.under)?'':'disabled'}>⇄ ${t('qmMake')}</button>${sel.length?`<button type="button" class="quiet" data-qm-clear>${t('qmClear')}</button>`:''}</span></div>`:'';
 let prev='';const rows=S.map(r=>{const first=r.sku!==prev;prev=r.sku;const on=QM.sel.has(r.id),st=r.st||{approved:r.p.quota,used:0,free:0};
  return`<tr data-qm-row="${esc(r.id)}" data-sku="${esc(r.sku)}" data-pid="${esc(r.pid)}" class="${first?'qm-first':''}${on?' sel':''} sqs-sev-${r.a.sev}">${can?`<td><input type="checkbox" data-qm-sel="${esc(r.id)}" ${on?'checked':''} ${!r.under&&!r.qty?'disabled':''} aria-label="${esc(r.sku+' '+r.acc)}"></td>`:''}
  <td class="sqs-sku">${first?`<b>${esc(r.name)}</b><div class="sq-sub">${esc(r.sku)}</div>`:`<span class="sq-sub">${esc(r.sku)}</span>`}</td><td><b>${esc(r.acc)}</b><div class="sq-sub">${esc(r.ch)}</div></td>
  <td><span class="pill ${r.under?'bad':'warn'}" data-qm-st="${r.under?'under':'over'}">${r.under?'▲ '+t('qmUnder'):'▼ '+t('qmOver')}</span> ${sqUrg(r.a.sev)}</td>
  <td class="num"><b>${n(st.approved)}</b></td><td class="num">${n(st.used+(st.reserved||0)+(st.locked||0))}<div class="sq-sub">${t('qmC_used').split(' / ')[1]} ${n(st.free)}</div></td><td class="num">${n(Math.round(r.p.expected||0))}</td><td class="num">${n(Math.round(r.p.fit||0))}%</td>
  <td class="num qm-sug">${r.qty?`<b class="${r.under?'qm-plus':'qm-minus'}">${r.under?'+':'−'}${n(r.qty)}</b>`:`<span class="sq-sub">${t('qmNoFree')}</span>`}</td><td>${qmInBatch(r)}</td></tr>`}).join('');
 return`<section class="panel jpo qm-gap" data-qm-gap>${head}${bar}<div class="tablewrap"><table class="jpo-table qm-table sqs-table"><thead><tr>${can?`<th><input type="checkbox" data-qm-all ${S.length&&S.every(r=>QM.sel.has(r.id)||(!r.under&&!r.qty))?'checked':''} aria-label="${t('qmAll')}"></th>`:''}<th>${t('qmC_sku')}</th><th>${t('qmC_acc')}</th><th>${t('qmC_st')}</th><th class="num">${t('qmC_q')}</th><th class="num">${t('qmC_used')}</th><th class="num">${t('qmC_exp')}</th><th class="num">${t('qmC_fit')}</th><th class="num">${t('qmC_sug')}</th><th>${t('qmC_in')}</th></tr></thead>
 <tbody>${rows||`<tr><td colspan="${can?10:9}"><div class="empty">${t('qmNone')}</div></td></tr>`}</tbody></table></div></section>`}

/* ---------------------------------------------------------------- pairing → one batch */
function qmFreeLeft(pid,sku,lines){return Math.max(0,cr7QuotaState(pid,sku).free-lines.filter(l=>l.from===pid&&l.sku===sku).reduce((s,l)=>s+l.qty,0))}
function qmPair(sel){const lines=[],warn=[],by=new Map();
 sel.forEach(r=>{if(!r.qty)return;const g=by.get(r.sku)||{give:[],need:[]};(r.under?g.need:g.give).push({pid:r.pid,left:r.qty,ch:r.ch});by.set(r.sku,g)});
 by.forEach((g,sku)=>{const needs=new Set(g.need.map(x=>x.pid));g.need.sort((a,b)=>b.left-a.left).forEach(nd=>{
  const take=src=>{const q=Math.min(nd.left,src.left);if(q>0){lines.push({sku,from:src.pid,to:nd.pid,qty:q});nd.left-=q;src.left-=q}};
  g.give.filter(s=>s.ch===nd.ch).forEach(take);g.give.filter(s=>s.ch!==nd.ch).forEach(take);
  if(nd.left>0){const cand=[...new Set((db.allocations||[]).filter(a=>a.status==='approved'&&a.sku===sku&&a.partner!==nd.pid&&!needs.has(a.partner)&&cr7Ch(a.partner)===nd.ch&&visiblePartner(partner(a.partner))).map(a=>a.partner))]
    .map(pid=>({pid,left:qmFreeLeft(pid,sku,lines),ch:nd.ch})).filter(c=>c.left>0).sort((a,b)=>b.left-a.left);cand.forEach(take)}
  if(nd.left>0)warn.push(tp('qmNoSrc',{sku,p:(partner(nd.pid)||{}).name||nd.pid,n:n(nd.left)}))})});
 const m=new Map();lines.forEach(l=>{const k=l.sku+'|'+l.from+'|'+l.to,x=m.get(k);if(x)x.qty+=l.qty;else m.set(k,{...l})});return{lines:[...m.values()],warn}}
let qmDraft=null;   // {lines, warn, reason, src}
function qmBatchModal(lines,warn,reason,src){qmDraft={lines:lines.map(l=>({...l})),warn:warn||[],src:src||'gap'};const pn=id=>esc((partner(id)||{}).name||id);
 const rows=qmDraft.lines.map((l,i)=>{const cross=cr7Ch(l.from)!==cr7Ch(l.to);return`<tr data-qm-line="${i}"><td><b>${esc(l.sku)}</b><div class="sq-sub">${esc(sqSkuName(l.sku)||'')}</div></td><td>${pn(l.from)}<div class="sq-sub">${esc(cr7Ch(l.from))} · ${t('qmAfter')} ${n(qmFreeLeft(l.from,l.sku,qmDraft.lines))}</div></td><td>${pn(l.to)}<div class="sq-sub">${esc(cr7Ch(l.to))}${cross?` · <span class="pill warn">${t('qmCross')}</span>`:''}</div></td><td class="num"><input type="number" min="0" step="1" value="${l.qty}" data-qm-qty="${i}" aria-label="${t('qty')}"></td></tr>`}).join('');
 showModal(`<form class="dialogbody qm-modal" id="qmBaForm"><div class="between"><h2>⇄ ${t('qmBaTitle')}</h2><button type="button" data-close aria-label="${t('close')}">×</button></div>
 ${qmDraft.warn.length?`<div class="banner warn">${qmDraft.warn.map(esc).join('<br>')}</div>`:''}
 <div class="tablewrap"><table class="qm-btable"><thead><tr><th>SKU</th><th>${t('qmFrom')}</th><th>${t('qmTo')}</th><th class="num">${t('qty')}</th></tr></thead><tbody>${rows}</tbody></table></div>
 <label class="full">${t('qmReason')}<input name="reason" maxlength="200" value="${esc(reason||tp('qmReasonDef',{d:fmtDate(Date.now())}))}"></label><p class="err" id="qmBaErr"></p>
 <div class="dialogactions"><button type="button" data-close>${t('cancel')}</button><button type="button" data-qm-ba-save>${t('qmSaveDraft')}</button><button type="submit" class="primary">${t('qmSend')}</button></div></form>`);bindClose();
 const f=document.getElementById('qmBaForm');f.onsubmit=e=>{e.preventDefault();qmBatchGo(true)}}
function qmBatchGo(send){if(!qmDraft)return;const f=document.getElementById('qmBaForm'),err=document.getElementById('qmBaErr');
 f.querySelectorAll('[data-qm-qty]').forEach(x=>{qmDraft.lines[+x.dataset.qmQty].qty=Number(x.value)});const ls=qmDraft.lines.filter(l=>l.qty>0);
 const chk=cr7BaCheck({lines:ls});if(!chk.ok){err.textContent=t('qmBad')+' · '+chk.errors.map(e=>`${ls[e.line].sku} ${(partner(ls[e.line].from)||{}).name||''}: ${e.errors.map(x=>t(x)).join(', ')}`).join(' · ');return}
 const r=cr7BaNew(ls,f.reason.value);if(!r.ok){err.textContent=t(r.error);return}let msg=tp('qmMade',{id:r.batch.id});
 if(send){const s=cr7BaSend(r.batch.id);if(s.ok)msg=tp('qmSent',{id:r.batch.id,who:s.need.map(x=>x==='director'?'Sales Director':'Sales Manager').join(' → ')})}
 qmDraft=null;QM.sel.clear();const m=document.getElementById('modal');if(m&&m.open)m.close();cr7QmTab='batch';render();toast(msg);return r.batch}

/* ---------------------------------------------------------------- Excel out / in */
function qmPairsOf(month){const agg=new Map();(db.allocations||[]).filter(a=>a.status==='approved'&&(a.month||cr7CurMonth())===month&&visiblePartner(partner(a.partner))).forEach(a=>{const k=a.partner+'|'+a.sku;agg.set(k,(agg.get(k)||0)+a.qty)});return agg}
function qmXlsRows(){const cur=cr7CurMonth(),next=cr7MonthAdd(cur,1),pn=id=>(partner(id)||{}).name||id,nm=s=>{try{return sqSkuName(s)||s}catch{return s}};
 const A=[...qmPairsOf(cur).entries()].map(([k,q])=>{const[pid,sku]=k.split('|'),st=cr7QuotaState(pid,sku);return{Month:cur,'Partner ID':pid,Partner:pn(pid),Channel:cr7Ch(pid),SKU:sku,Product:nm(sku),Quota:q,Used:st.used,Held:st.reserved+st.locked,Free:st.free,'New Quota':q}})
  .sort((a,b)=>a.SKU.localeCompare(b.SKU)||a.Channel.localeCompare(b.Channel)||a.Partner.localeCompare(b.Partner));
 let B=[];if(cr7CyCanDraft()){const c=cr7Cycles().find(x=>x.month===next&&x.status!=='rejected'),src=c?c.rows.map(r=>[r.partner+'|'+r.sku,r.qty]):[...qmPairsOf(cur).entries()];
  B=src.filter(([k])=>visiblePartner(partner(k.split('|')[0]))).map(([k,q])=>{const[pid,sku]=k.split('|');return{Month:next,'Partner ID':pid,Partner:pn(pid),Channel:cr7Ch(pid),SKU:sku,Product:nm(sku),Quota:c?q:0,Used:'',Held:'',Free:'','New Quota':q}}).sort((a,b)=>a.SKU.localeCompare(b.SKU)||a.Partner.localeCompare(b.Partner))}
 return{cur,next,A,B}}
function qmXlsOut(){const{cur,next,A,B}=qmXlsRows(),how=[[t('qmHowTo')],['1. '+t('qmHow1')],['2. '+t('qmHow2')],['3. '+t('qmHow3')],['4. '+t('qmHow4')]],name='quota-'+cur;
 if(window.XLSX&&XLSX.utils){const wb=XLSX.utils.book_new(),ws=XLSX.utils.json_to_sheet(A);ws['!cols']=[8,12,26,8,12,30,9,8,8,8,11].map(w=>({wch:w}));XLSX.utils.book_append_sheet(wb,ws,'Quota '+cur);
  if(B.length){const w2=XLSX.utils.json_to_sheet(B);w2['!cols']=ws['!cols'];XLSX.utils.book_append_sheet(wb,w2,'Quota '+next)}XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(how),t('qmHowTo'));XLSX.writeFile(wb,name+'.xlsx');return A.length+B.length}
 const rows=A.concat(B),H=Object.keys(rows[0]||{Month:''}),q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"',L=[H.map(q).join(',')].concat(rows.map(r=>H.map(k=>q(r[k])).join(',')));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+L.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=name+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);return rows.length}
/** rows of objects (any sheet) → plan {cur:{lines,changes}, next:{month, cycle, changes}, errors:[{row, sheet, msg}]} */
function qmPlan(objs){const cur=cr7CurMonth(),next=cr7MonthAdd(cur,1),errors=[],key=(o,re)=>Object.keys(o).find(k=>re.test(String(k).trim()));
 const seen={cur:new Map(),next:new Map()};let cols=false;
 objs.forEach(({o,row,sheet})=>{const kM=key(o,/^month$|^เดือน$/i),kP=key(o,/^partner\s*id$|^account\s*id$|^รหัสคู่ค้า$/i),kS=key(o,/^sku$/i),kN=key(o,/^new\s*quota$|^quota\s*ใหม่$/i)||key(o,/^quota$/i);if(!kM||!kP||!kS||!kN)return;cols=true;
  const mo=String(o[kM]||'').trim().slice(0,7),pid=String(o[kP]||'').trim(),sku=String(o[kS]||'').trim(),raw=o[kN],qty=raw===''||raw==null?NaN:Number(raw),E=m=>errors.push({row,sheet,pid,sku,msg:m});
  if(!pid&&!sku)return;if(mo!==cur&&mo!==next)return E(t('qmE_month'));if(!partner(pid)||!visiblePartner(partner(pid)))return E(t('qmE_partner'));if(!opsMaster(sku))return E(t('qmE_sku'));if(!Number.isSafeInteger(qty)||qty<0)return E(t('qmE_qty'));
  seen[mo===cur?'cur':'next'].set(pid+'|'+sku,qty)});
 if(!cols)return{errors:[{row:0,sheet:'',msg:t('qmE_cols')}],cur:{lines:[],changes:[]},next:{month:next,changes:[]}};
 /* this month: moves only */
 const ch=[];seen.cur.forEach((q,k)=>{const[pid,sku]=k.split('|'),was=cr7CyApprovedQty(cur,pid,sku);if(q!==was)ch.push({pid,sku,was,q,d:q-was})});const lines=[];
 [...new Set(ch.map(c=>c.sku))].forEach(sku=>{const C=ch.filter(c=>c.sku===sku),sum=C.reduce((s,c)=>s+c.d,0);if(sum!==0)return errors.push({row:0,sheet:cur,sku,msg:tp('qmE_sum',{d:(sum>0?'+':'')+n(sum)})});
  const give=C.filter(c=>c.d<0).map(c=>({pid:c.pid,left:-c.d,ch:cr7Ch(c.pid)})),need=C.filter(c=>c.d>0).map(c=>({pid:c.pid,left:c.d,ch:cr7Ch(c.pid)}));let bad=false;
  give.forEach(g=>{const f=cr7QuotaState(g.pid,sku).free;if(g.left>f){bad=true;errors.push({row:0,sheet:cur,pid:g.pid,sku,msg:tp('qmE_free',{f:n(f)})})}});if(bad)return;
  need.sort((a,b)=>b.left-a.left).forEach(nd=>{const take=s=>{const q=Math.min(nd.left,s.left);if(q>0){lines.push({sku,from:s.pid,to:nd.pid,qty:q});nd.left-=q;s.left-=q}};give.filter(s=>s.ch===nd.ch).forEach(take);give.filter(s=>s.ch!==nd.ch).forEach(take)})});
 if(lines.length&&!cr7BaCanMake())errors.push({row:0,sheet:cur,msg:tp('qmE_right',{w:t('cr7QmTab_batch')})});
 /* next month: the cycle draft */
 const cy=cr7Cycles().find(x=>x.month===next&&x.status!=='rejected'),nch=[];seen.next.forEach((q,k)=>{const[pid,sku]=k.split('|'),r=cy&&cy.rows.find(x=>x.partner===pid&&x.sku===sku),was=r?r.qty:(cy?0:null);if(cy?q!==was:true)nch.push({pid,sku,was,q})});
 if(nch.length){if(!cr7CyCanDraft())errors.push({row:0,sheet:next,msg:tp('qmE_right',{w:t('cr7QmTab_cycle')})});else if(cy&&!cr7CyEditable(cy))errors.push({row:0,sheet:next,msg:tp('qmE_cy',{m:next})})}
 return{errors,cur:{month:cur,lines,changes:ch},next:{month:next,cycle:cy||null,changes:nch,rows:[...seen.next.entries()]}}}
function qmReadBook(buf,name){const out=[];if(window.XLSX&&XLSX.read){const wb=XLSX.read(buf,{type:'array'});wb.SheetNames.forEach(s=>XLSX.utils.sheet_to_json(wb.Sheets[s],{defval:''}).forEach((o,i)=>out.push({o,row:i+2,sheet:s})));return out}
 const txt=new TextDecoder().decode(buf).replace(/^﻿/,''),L=txt.split(/\r?\n/).filter(x=>x.trim()),split=s=>{const r=[];let c='',q=false;for(const ch of s){if(ch==='"'){q=!q;continue}if(ch===','&&!q){r.push(c);c='';continue}c+=ch}r.push(c);return r},H=split(L[0]||'');
 L.slice(1).forEach((ln,i)=>{const v=split(ln),o={};H.forEach((h,j)=>o[h]=v[j]==null?'':v[j]);out.push({o,row:i+2,sheet:name||'csv'})});return out}
let qmImp=null;
function qmImportBuffer(buf,name){let objs;try{objs=qmReadBook(buf,name)}catch(e){console.warn('qm import',e);return{ok:false,error:t('qmE_file')}}const P=qmPlan(objs);qmImp=P;qmImportModal(P,name);return{ok:true,plan:P}}
function qmImportModal(P,name){const pn=id=>esc((partner(id)||{}).name||id||'');
 const curH=P.cur.lines.length?`<table class="qm-btable"><thead><tr><th>SKU</th><th>${t('qmFrom')}</th><th>${t('qmTo')}</th><th class="num">${t('qty')}</th></tr></thead><tbody>${P.cur.lines.map(l=>`<tr><td>${esc(l.sku)}</td><td>${pn(l.from)}</td><td>${pn(l.to)}</td><td class="num">${n(l.qty)}</td></tr>`).join('')}</tbody></table>`:`<p class="muted">${t('qmImpNoChange')}</p>`;
 const nxH=P.next.changes.length?`<table class="qm-btable"><thead><tr><th>SKU</th><th>${t('qmC_acc')}</th><th class="num">${t('qmC_q')}</th></tr></thead><tbody>${P.next.changes.slice(0,40).map(c=>`<tr><td>${esc(c.sku)}</td><td>${pn(c.pid)}</td><td class="num">${c.was==null?'':n(c.was)+' → '}<b>${n(c.q)}</b></td></tr>`).join('')}${P.next.changes.length>40?`<tr><td colspan="3">… +${n(P.next.changes.length-40)}</td></tr>`:''}</tbody></table>`:`<p class="muted">${t('qmImpNoChange')}</p>`;
 const errH=P.errors.length?`<div class="banner bad" data-qm-imp-err><b>${tp('qmImpErr',{n:n(P.errors.length)})}</b><ul>${P.errors.slice(0,30).map(e=>`<li>${e.sheet?esc(e.sheet)+' ':''}${e.row?'#'+e.row+' ':''}${esc([e.pid&&((partner(e.pid)||{}).name||e.pid),e.sku].filter(Boolean).join(' · '))} — ${esc(e.msg)}</li>`).join('')}</ul></div>`:'';
 const go=!P.errors.length&&(P.cur.lines.length||P.next.changes.length);
 showModal(`<div class="dialogbody qm-modal" data-qm-imp><div class="between"><h2>⤒ ${t('qmImpTitle')}</h2><button type="button" data-close aria-label="${t('close')}">×</button></div><p class="muted">${t('qmImpFile')}: ${esc(name||'')}</p>${errH}
 <section class="qm-impsec"><h3>${tp('qmImpCur',{m:esc(P.cur.month||cr7CurMonth())})} <span class="pill">${tp('qmImpLines',{n:n(P.cur.lines.length)})}</span></h3>${curH}</section>
 <section class="qm-impsec"><h3>${tp('qmImpNext',{m:esc(P.next.month)})} <span class="pill">${tp('qmImpPairs',{n:n(P.next.changes.length)})}</span></h3>${nxH}</section>
 <div class="dialogactions"><button type="button" data-close>${t('cancel')}</button><button type="button" class="primary" data-qm-imp-go ${go?'':'disabled'}>${t('qmImpGo')}</button></div></div>`);bindClose()}
function qmImportApply(){const P=qmImp;if(!P||P.errors.length)return{ok:false};const out={};
 if(P.cur.lines.length){const r=cr7BaNew(P.cur.lines,'Excel import · '+fmtDate(Date.now()));if(!r.ok){toast(t(r.error));return{ok:false}}const c=cr7BaCheck(r.batch);if(c.ok)cr7BaSend(r.batch.id);out.batch=r.batch.id}
 if(P.next.changes.length){const cy=P.next.cycle;if(cy){P.next.changes.forEach(c=>cr7CyEdit(cy.id,c.pid,c.sku,c.q));out.cycle=cy.id}
  else{const r=cr7CyNew(P.next.month,'upload','partner,sku,qty\n'+P.next.rows.map(([k,q])=>k.split('|').concat(q).join(',')).join('\n'));if(r.ok)out.cycle=r.cycle.id;else{toast(t(r.error));return{ok:false}}}}
 qmImp=null;const m=document.getElementById('modal');if(m&&m.open)m.close();cr7QmTab=out.batch?'batch':out.cycle?'cycle':cr7QmTab;render();toast(`${t('qmImpDone')} · ${[out.batch,out.cycle].filter(Boolean).join(' · ')}`);return{ok:true,...out}}

/* ---------------------------------------------------------------- events */
document.addEventListener('click',e=>{if(!session)return;const el=e.target.closest&&e.target.closest('[data-qm-f],[data-qm-pickall],[data-qm-make],[data-qm-clear],[data-qm-xls-out],[data-qm-xls-in],[data-qm-ba-save],[data-qm-imp-go]');if(!el)return;const d=el.dataset;e.preventDefault();
 if(d.qmF){QM.f=d.qmF;return render()}if(el.hasAttribute('data-qm-clear')){QM.sel.clear();return render()}
 if(el.hasAttribute('data-qm-pickall')){const R=qmRows()||[];qmShown(R).forEach(r=>{if(r.qty)QM.sel.add(r.id)});return render()}
 if(el.hasAttribute('data-qm-make')){const R=(qmRows()||[]).filter(r=>QM.sel.has(r.id));if(!R.some(r=>r.under))return toast(t('qmNeedUnder'));const P=qmPair(R);if(!P.lines.length)return toast(P.warn[0]||t('qmNone'));return qmBatchModal(P.lines,P.warn)}
 if(el.hasAttribute('data-qm-ba-save'))return qmBatchGo(false);if(el.hasAttribute('data-qm-imp-go'))return qmImportApply();
 if(el.hasAttribute('data-qm-xls-out')){const k=qmXlsOut();return toast(`⤓ Excel · ${n(k)}`)}
 if(el.hasAttribute('data-qm-xls-in')){let f=document.getElementById('qmFile');if(!f){f=document.createElement('input');f.type='file';f.id='qmFile';f.accept='.xlsx,.xls,.csv';f.hidden=true;document.body.appendChild(f);
   f.onchange=()=>{const file=f.files&&f.files[0];if(!file)return;const rd=new FileReader();rd.onload=()=>{const r=qmImportBuffer(rd.result,file.name);if(!r.ok)toast(r.error);f.value=''};rd.readAsArrayBuffer(file)}}f.click()}});
document.addEventListener('change',e=>{if(view!=='allocation'||!session)return;const el=e.target,d=el.dataset||{};
 if(d.qmSel!=null){el.checked?QM.sel.add(d.qmSel):QM.sel.delete(d.qmSel);return render()}
 if(el.hasAttribute&&el.hasAttribute('data-qm-all')){const R=qmShown(qmRows()||[]);R.forEach(r=>{if(!r.under&&!r.qty)return;el.checked?QM.sel.add(r.id):QM.sel.delete(r.id)});return render()}
 if(el.hasAttribute&&el.hasAttribute('data-qm-ch')){QM.ch=el.value;return render()}});
document.addEventListener('input',e=>{if(view!=='allocation'||e.target.id!=='qmQ')return;const el=e.target,pos=el.selectionStart;QM.q=el.value;render();const x=document.getElementById('qmQ');if(x){x.focus();try{x.setSelectionRange(pos,pos)}catch{}}});
const qmLogout=logoutForUserSwitch;logoutForUserSwitch=function(){qmLogout();Object.assign(QM,{f:'all',ch:'all',q:''});QM.sel.clear();qmImp=null;qmDraft=null};
