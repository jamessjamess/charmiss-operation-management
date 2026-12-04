/* ops-po.js — v1.8.5 · PO Ticket in the SLA Tracking style (asked 4 Dec 2026 · our colours kept)
   List: "Tickets จาก Email" · tabs ทั้งหมด / รอแนบไฟล์ / Bookmark | รอ Approve PO › Approved › ยกเลิก · received-date chips · sort · Modern Trade ·
   SLA (เกิน / ปกติ) · table: Modern Trade (avatar · sender) · subject / PO ref · attachments · received · Journey · pages · Refresh · Excel (CSV).
   Ticket dialog: document journey (PO e-mail + the 6 order stages) · e-mail content · sub-tasks by attachment (bulk due date · bookmark ·
   Approve PO · ignore / revert · PO Ref + due per file · upload → new sub-task) · footer Bookmark All / Approve PO ทั้งหมด / ปฏิเสธ ·
   approved banner · ดู Journey (the order drawer) · Reply Mail (mock) · ปิด.
   Same data and rules as CR-07 D1/D2 (cr7PoApprove · cr7PoIgnore · cr7PoSplit): one e-mail = one PO = one order (its PO files are pages of
   that PO) · test hooks kept: tr[data-cr7-tk][data-st] · [data-cr7-open]. */
Object.assign(dict.th,{jpoHead:'Tickets จาก Email',jpoT_all:'ทั้งหมด',jpoT_nofile:'รอแนบไฟล์',jpoT_book:'Bookmark',jpoT_new:'รอ Approve PO',jpoT_approved:'Approved',jpoT_ignored:'ยกเลิก',jpoRefresh:'Refresh',jpoXls:'ดาวน์โหลด Excel',
 jpoRecv:'รับ Email:',jpoD_all:'ทั้งหมด',jpoD_0:'วันนี้',jpoD_7:'7 วัน',jpoD_14:'14 วัน',jpoD_30:'30 วัน',jpoSort:'เรียงตาม:',jpoS_new:'วันที่รับ (ใหม่ → เก่า)',jpoS_old:'วันที่รับ (เก่า → ใหม่)',jpoAllMt:'ทุก Modern Trade',jpoSla_all:'ทุก SLA',jpoSla_over:'เกิน SLA',jpoSla_ok:'ปกติ',
 jpoColMt:'MODERN TRADE',jpoColSubj:'SUBJECT / PO REF',jpoColAtt:'ATTACHMENTS',jpoColRecv:'รับเมื่อ',jpoColAct:'ดำเนินการ',jpoFiles:'{n} ไฟล์',jpoJourney:'Journey',jpoPerPage:'จำนวนต่อหน้า:',jpoRange:'{a} - {b} จากทั้งหมด {n}',jpoNone:'ไม่มี Ticket ตามตัวกรองนี้',
 jpoOpenLeft:'เหลือเปิด',jpoSlaNote:'SLA เปิด Order ภายใน {h} ชม. หลังรับ Email (จำลอง)',jpoDocJ:'DOCUMENT JOURNEY',jpoMailH:'EMAIL CONTENT',jpoSubH:'SUB-TASKS — แยกตาม ATTACHMENT / งานที่ต้องทำ',jpoJ0:'รับ PO (Email)',
 jpoBulk:'Bulk Due Date:',jpoP3:'+3 วัน',jpoP5:'+5 วัน',jpoP7:'+7 วัน',jpoMon:'จันทร์หน้า',jpoWed:'พุธหน้า',jpoFri:'ศุกร์หน้า',jpoSetAll:'Set for All',jpoFilter:'กรอง:',jpoF_all:'ทั้งหมด ({n})',jpoF_book:'Bookmarked ({n})',jpoDl:'ดาวน์โหลด ({n})',
 jpoSelAll:'เลือกทั้งหมด ({n} ไฟล์)',jpoSelNb:'เลือกเฉพาะที่ยังไม่ Bookmark ({n} ไฟล์)',jpoSelN:'✓ เลือกไว้แล้ว: {n} งาน',jpoClear:'ล้างทั้งหมด',jpoNoDate:'ยังไม่ระบุวันที่',jpoDueG:'กำหนดส่ง {d}',jpoIgnG:'ปฏิเสธแล้ว',jpoFold:'คลิกเพื่อพับ',
 jpoPoRef:'PO Ref:',jpoSlaRef:'SLA Ref:',jpoDue:'Due:',jpoBook:'Bookmark',jpoBooked:'Bookmarked',jpoOk:'Approve PO',jpoIgn:'ไม่ใช้ไฟล์นี้',jpoRevert:'Revert PO',jpoIgnored:'Ignored',jpoApproved:'Approved PO แล้ว',jpoNotPo:'ไม่ใช่ไฟล์ PO — ใช้ประกอบเท่านั้น',
 jpoNoLines:'PO นี้ยังไม่มีรายการสินค้า — Approve ไม่ได้ (ใช้ "สร้างออเดอร์ → แนบ PO ภายนอก" แทน หรือปฏิเสธ)',jpoUp:'Upload ไฟล์ → สร้าง Sub-task อัตโนมัติ',jpoUpNote:'รองรับ PDF, Excel (.xlsx/.xls), CSV, RTF · เลือกหลายไฟล์พร้อมกันได้ · กรณีได้รับ ZIP กรุณาแตกไฟล์ก่อน',jpoPick:'เลือกไฟล์',
 jpoBookAll:'Bookmark All',jpoOkAll:'Approve PO ทั้งหมด',jpoReject:'ปฏิเสธ',jpoDoneH:'Approved PO เรียบร้อยแล้ว',jpoDoneS:'วันที่อัปเดต: {d} — ดำเนินการเปิด SO ต่อได้ทันที',jpoRejH:'ปฏิเสธ PO แล้ว',jpoSeeJ:'ดู Journey',jpoReply:'Reply Mail',jpoClose:'ปิด',
 jpoReplied:'ตอบกลับอีเมล (จำลอง) — ระบบจริงส่งจากกล่องเมลของ PO Ticket',jpoCopied:'คัดลอก PO Ref แล้ว',jpoDlMock:'ดาวน์โหลด {n} ไฟล์ (จำลอง)',jpoUploaded:'เพิ่ม {n} Sub-task แล้ว',jpoMode:'รูปแบบ PO:',jpoSplit:'เปิด Order ส่วนที่เหลือ',jpoDear:'เรียน ฝ่ายขาย CHARMISS',
 jpoMailBody:'{dear}\n\nกรุณาจัดส่งสินค้าตามใบสั่งซื้อ {po} ที่แนบมา ภายในวันที่ {due}\nรายการ {n} SKU · รวม {q} ชิ้น\n\nหากมีข้อสงสัยกรุณาติดต่อฝ่ายจัดซื้อ {p}\n\nBest Regards,\nPurchasing Team · {p}',jpoMailOther:'{dear}\n\nแนบใบส่งของ / เอกสารประกอบการรับสินค้าของ {p}\n(ไม่มีไฟล์ใบสั่งซื้อในอีเมลนี้)\n\nBest Regards,\n{p}'});
Object.assign(dict.en,{jpoHead:'Tickets from e-mail',jpoT_all:'All',jpoT_nofile:'Waiting for a file',jpoT_book:'Bookmark',jpoT_new:'Waiting to approve',jpoT_approved:'Approved',jpoT_ignored:'Rejected',jpoRefresh:'Refresh',jpoXls:'Download Excel',
 jpoRecv:'Received:',jpoD_all:'All',jpoD_0:'Today',jpoD_7:'7 days',jpoD_14:'14 days',jpoD_30:'30 days',jpoSort:'Sort:',jpoS_new:'Received (new → old)',jpoS_old:'Received (old → new)',jpoAllMt:'All Modern Trade',jpoSla_all:'All SLA',jpoSla_over:'Over SLA',jpoSla_ok:'On time',
 jpoColMt:'MODERN TRADE',jpoColSubj:'SUBJECT / PO REF',jpoColAtt:'ATTACHMENTS',jpoColRecv:'Received',jpoColAct:'Action',jpoFiles:'{n} files',jpoJourney:'Journey',jpoPerPage:'Per page:',jpoRange:'{a} - {b} of {n}',jpoNone:'No ticket for this filter',
 jpoOpenLeft:'Open',jpoSlaNote:'SLA: open the order within {h} h of the e-mail (mock)',jpoDocJ:'DOCUMENT JOURNEY',jpoMailH:'EMAIL CONTENT',jpoSubH:'SUB-TASKS — by attachment / work to do',jpoJ0:'PO received (e-mail)',
 jpoBulk:'Bulk due date:',jpoP3:'+3 days',jpoP5:'+5 days',jpoP7:'+7 days',jpoMon:'Next Mon',jpoWed:'Next Wed',jpoFri:'Next Fri',jpoSetAll:'Set for all',jpoFilter:'Filter:',jpoF_all:'All ({n})',jpoF_book:'Bookmarked ({n})',jpoDl:'Download ({n})',
 jpoSelAll:'Select all ({n} files)',jpoSelNb:'Select only not bookmarked ({n} files)',jpoSelN:'✓ Selected: {n}',jpoClear:'Clear',jpoNoDate:'No date yet',jpoDueG:'Due {d}',jpoIgnG:'Rejected',jpoFold:'Click to fold',
 jpoPoRef:'PO Ref:',jpoSlaRef:'SLA Ref:',jpoDue:'Due:',jpoBook:'Bookmark',jpoBooked:'Bookmarked',jpoOk:'Approve PO',jpoIgn:'Do not use this file',jpoRevert:'Revert PO',jpoIgnored:'Ignored',jpoApproved:'PO approved',jpoNotPo:'Not a PO file — supporting only',
 jpoNoLines:'This PO has no item lines — it cannot be approved (use "New order → attach an external PO" or reject it)',jpoUp:'Upload files → sub-tasks made automatically',jpoUpNote:'PDF, Excel (.xlsx/.xls), CSV, RTF · several files at once · unzip a ZIP first',jpoPick:'Choose files',
 jpoBookAll:'Bookmark all',jpoOkAll:'Approve all POs',jpoReject:'Reject',jpoDoneH:'PO approved',jpoDoneS:'Updated: {d} — the SO can be opened now',jpoRejH:'PO rejected',jpoSeeJ:'See journey',jpoReply:'Reply mail',jpoClose:'Close',
 jpoReplied:'Reply sent (mock) — the real system sends from the PO Ticket mailbox',jpoCopied:'PO Ref copied',jpoDlMock:'{n} files downloaded (mock)',jpoUploaded:'{n} sub-tasks added',jpoMode:'PO type:',jpoSplit:'Open an order for the rest',jpoDear:'Dear CHARMISS sales team',
 jpoMailBody:'{dear}\n\nPlease deliver the goods of the attached purchase order {po} by {due}.\n{n} SKUs · {q} pcs in total\n\nPlease contact the purchasing team of {p} with any question.\n\nBest Regards,\nPurchasing Team · {p}',jpoMailOther:'{dear}\n\nAttached: the delivery note / receiving papers of {p}\n(no purchase order file in this e-mail)\n\nBest Regards,\n{p}'});

const JPO_SLA_H=24;
let JPO={tab:'all',d:'all',sort:'new',mt:'all',sla:'all',page:1,per:20,sel:new Set(),fsel:new Set(),ff:'all',open:null};
function jpoSlug(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'')||'partner'}
function jpoAv(name){const w=String(name||'?').replace(/[^\p{L}\p{N} ]/gu,' ').trim().split(/\s+/);return((w[0]||'?')[0]+(w[1]?w[1][0]:(w[0]||'')[1]||'')).toUpperCase()}
function jpoAvCls(name){let h=0;for(const c of String(name))h=(h*31+c.charCodeAt(0))>>>0;return'jpo-av'+(h%5)}
function jpoPoFiles(k){return k.files.filter(f=>f.kind==='po'&&!f.ignored)}
function jpoSt(k){const s=cr7PoStatus(k);return s==='ignored'?'ignored':s==='approved'||s==='closed'?'approved':!k.files.some(f=>f.kind==='po'&&!f.ignored)?'nofile':'new'}
function jpoBooked(k){return k.files.some(f=>f.bookmark&&!f.ignored)}
function jpoOver(k){return k.status==='new'&&Date.now()-(k.time||0)>JPO_SLA_H*3600e3}
function jpoMail(k){const p=partner(k.partner)||{},name=p.name||k.partner,po=k.files.some(f=>f.kind==='po');
 return{from:'po@'+jpoSlug(name)+'.example.com',name,subj:po?`PO ${k.poRef} : ใบสั่งซื้อ ${name} สำหรับ CHARMISS · ${fmtDate(k.time)}`:`ใบส่งของ / เอกสารประกอบ ${name} · ${fmtDate(k.time)}`,
  body:tp(po?'jpoMailBody':'jpoMailOther',{dear:t('jpoDear'),po:k.poRef,due:fmtDate(k.due),n:k.lines.length,q:n(k.lines.reduce((s,l)=>s+(+l.qty||0),0)),p:name})}}
function jpoRows(skipTab){const day=864e5,now=Date.now(),start=Date.parse(dateKey(now)+'T00:00:00+07:00');
 let T=cr7PoTickets().filter(k=>visiblePartner(partner(k.partner)));
 if(JPO.d!=='all')T=T.filter(k=>JPO.d==='0'?(k.time||0)>=start:(k.time||0)>=now-(+JPO.d)*day);
 if(JPO.mt!=='all')T=T.filter(k=>k.partner===JPO.mt);if(JPO.sla!=='all')T=T.filter(k=>JPO.sla==='over'?jpoOver(k):!jpoOver(k));
 if(!skipTab){if(JPO.tab==='book')T=T.filter(k=>jpoBooked(k)&&k.status==='new');else if(JPO.tab!=='all')T=T.filter(k=>jpoSt(k)===JPO.tab)}
 return T.slice().sort((a,b)=>JPO.sort==='old'?(a.time||0)-(b.time||0):(b.time||0)-(a.time||0))}
function jpoCount(tab){const T=jpoRows(true);return tab==='all'?T.length:tab==='book'?T.filter(k=>jpoBooked(k)&&k.status==='new').length:T.filter(k=>jpoSt(k)===tab).length}

cr7PoPage=function(){const all=jpoRows(),pages=Math.max(1,Math.ceil(all.length/JPO.per));if(JPO.page>pages)JPO.page=pages;const a=(JPO.page-1)*JPO.per,R=all.slice(a,a+JPO.per);
 const tab=k=>`<button type="button" role="tab" aria-selected="${JPO.tab===k}" class="jpo-tab${JPO.tab===k?' on':''}${['new','approved','ignored'].includes(k)?' jpo-'+k:''}" data-jpo-tab="${k}">${t('jpoT_'+k)} <b>${n(jpoCount(k))}</b></button>`;
 const chip=(attr,v,cur,lab)=>`<button type="button" class="jpo-chip${cur===v?' on':''}" data-${attr}="${v}" aria-pressed="${cur===v}">${lab}</button>`;
 const mts=db.partners.filter(p=>p.type==='MT'&&visiblePartner(p));
 const rows=R.map(k=>{const st=jpoSt(k),m=jpoMail(k),open=st==='approved'?cr7PoOpenQty(k):null,p=partner(k.partner)||{};
  return`<tr data-cr7-tk="${k.id}" data-jpo-row="${k.id}" data-st="${cr7PoStatus(k)}" class="jpo-row${JPO.sel.has(k.id)?' sel':''}"><td><input type="checkbox" data-jpo-sel="${k.id}" ${JPO.sel.has(k.id)?'checked':''} aria-label="${esc(k.id)}"></td>
<td><div class="jpo-who"><span class="jpo-av ${jpoAvCls(m.name)}">${esc(jpoAv(m.name))}</span><div><b>${esc(m.name)}</b><small>${esc(m.from)}</small></div></div></td>
<td class="jpo-subj"><b>${esc(m.subj)}</b><small>${esc(m.body.split('\n').filter(Boolean).slice(0,2).join(' · '))}</small><div class="jpo-meta"><span class="pill jpo-st-${st}">${t('jpoT_'+st)}</span>${jpoOver(k)?` <span class="pill bad">${t('jpoSla_over')}</span>`:''}${jpoBooked(k)?` <span class="pill jpo-bk">🔖 ${t('jpoBooked')}</span>`:''} <small>${esc(k.id)} · ${esc(k.slaRef)} · ${t('cr7PoDue')} ${fmtDate(k.due)}${st==='approved'?` · ${t('jpoOpenLeft')} <span data-cr7-open>${n(open)}</span>`:'<span data-cr7-open hidden>—</span>'}</small></div></td>
<td><button type="button" class="jpo-att" data-jpo-open="${k.id}">📎 ${tp('jpoFiles',{n:k.files.length})}</button></td><td class="jpo-time">${esc(fmtDate(k.time))}<small>${esc(fmtTime(k.time))}</small></td></tr>`}).join('');
 const pager=`<div class="jpo-pager"><label>${t('jpoPerPage')} <select data-jpo-per>${[20,50,100].map(x=>`<option ${JPO.per===x?'selected':''}>${x}</option>`).join('')}</select></label><span class="jpo-range">${tp('jpoRange',{a:all.length?a+1:0,b:a+R.length,n:all.length})}</span><span class="jpo-pages"><button type="button" data-jpo-page="${JPO.page-1}" ${JPO.page<=1?'disabled':''} aria-label="‹">‹</button>${Array.from({length:pages},(_,i)=>`<button type="button" class="${JPO.page===i+1?'on':''}" data-jpo-page="${i+1}">${i+1}</button>`).join('')}<button type="button" data-jpo-page="${JPO.page+1}" ${JPO.page>=pages?'disabled':''} aria-label="›">›</button></span></div>`;
 return`<section class="panel jpo" data-cr7-po><div class="jpo-head"><h2>✉ ${t('jpoHead')}</h2><div class="jpo-tabs" role="tablist"><span class="jpo-grp">${tab('all')}${tab('nofile')}${tab('book')}</span><span class="jpo-flow">${tab('new')}<i>›</i>${tab('approved')}<i>›</i>${tab('ignored')}</span></div>
<div class="jpo-tools"><button type="button" data-jpo-refresh>⟳ ${t('jpoRefresh')}</button><button type="button" data-jpo-xls>⤓ ${t('jpoXls')}</button></div></div>
<div class="jpo-bar"><div class="jpo-chips"><span class="muted">${t('jpoRecv')}</span>${['all','0','7','14','30'].map(v=>chip('jpo-d',v,JPO.d,t('jpoD_'+v))).join('')}</div>
<div class="jpo-right"><label>${t('jpoSort')} <select data-jpo-sort><option value="new" ${JPO.sort==='new'?'selected':''}>${t('jpoS_new')}</option><option value="old" ${JPO.sort==='old'?'selected':''}>${t('jpoS_old')}</option></select></label>
<select data-jpo-mt aria-label="${t('jpoAllMt')}"><option value="all">${t('jpoAllMt')}</option>${mts.map(p=>`<option value="${p.id}" ${JPO.mt===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select>
<span class="jpo-chips" title="${esc(tp('jpoSlaNote',{h:JPO_SLA_H}))}">${['all','over','ok'].map(v=>chip('jpo-sla',v,JPO.sla,t('jpoSla_'+v))).join('')}</span></div></div>
<div class="tablewrap"><table class="jpo-table"><thead><tr><th><input type="checkbox" data-jpo-all ${R.length&&R.every(k=>JPO.sel.has(k.id))?'checked':''} aria-label="${t('jpoT_all')}"></th><th>${t('jpoColMt')}</th><th>${t('jpoColSubj')}</th><th>${t('jpoColAtt')}</th><th>${t('jpoColRecv')}</th></tr></thead><tbody>${rows||`<tr><td colspan="5"><div class="empty">${t('jpoNone')}</div></td></tr>`}</tbody></table></div>${pager}</section>`};

/* ---------------------------------------------------------------- the ticket dialog */
function jpoSteps(k){const st=jpoSt(k),o=k.orderId&&db.orders.find(x=>x.id===k.orderId),s=o?cr7Stage(o):0,T=o&&typeof jnTimes==='function'?jnTimes(o):[];
 const lab=[t('jpoJ0'),...[1,2,3,4,5,6].map(i=>t('hmF_s'+i).replace(/^\d+\s*/,''))];
 return lab.map((L,i)=>{let c='next',when='';if(i===0){c=st==='ignored'?'stop':st==='approved'?'done':'now';when=fmtDate(k.time)}
  else if(o){const cancelled=o.status==='cancelled';if(s==='closed'||i<s||(i===6&&s===6)){c='done';when=T[i]?fmtDate(T[i]):''}else if(i===s){c=cancelled?'stop':'now';when=T[i]?fmtDate(T[i]):''}}
  return`<li class="jpo-step ${c}"><span>${c==='done'?'✓':c==='stop'?'✕':c==='now'?'⌛':'○'}</span><b>${esc(L)}</b>${when?`<small>${esc(when)}</small>`:''}</li>`}).join('')}
function jpoDayAdd(n){return dateKey(Date.now()+n*864e5)}
function jpoNextDow(dow){const d=new Date(Date.now());let add=(dow-d.getDay()+7)%7||7;return dateKey(Date.now()+add*864e5)}
function jpoFileRow(k,f,i,st){const ext=(String(f.name).match(/\.([a-z0-9]+)$/i)||[,'file'])[1].toUpperCase(),isPo=f.kind==='po',locked=st!=='new'&&st!=='nofile',fs=f.ignored?'ignored':locked&&isPo&&st==='approved'?'approved':'new';
 const ref=f.poRef!=null?f.poRef:isPo?k.poRef:'',due=f.due!=null?f.due:isPo?k.due:'';
 const acts=locked?'':f.ignored?`<button type="button" class="jpo-rev" data-jpo-rev="${i}">${t('jpoRevert')}</button>`
  :`<button type="button" class="jpo-bkb${f.bookmark?' on':''}" data-jpo-bk="${i}" aria-pressed="${!!f.bookmark}">🔖 ${t(f.bookmark?'jpoBooked':'jpoBook')}</button><button type="button" class="primary" data-jpo-ok="${i}" ${!isPo||!k.lines.length?`disabled title="${esc(t(isPo?'jpoNoLines':'jpoNotPo'))}"`:''}>✓ ${t('jpoOk')}</button><button type="button" class="jpo-ign" data-jpo-ign="${i}" title="${esc(t('jpoIgn'))}" aria-label="${esc(t('jpoIgn'))}">⊘</button>`;
 return`<div class="jpo-file st-${fs}${f.bookmark&&!f.ignored?' bk':''}" data-jpo-file="${i}"><input type="checkbox" data-jpo-fsel="${i}" ${JPO.fsel.has(i)?'checked':''} ${f.ignored?'disabled':''} aria-label="${esc(f.name)}"><span class="jpo-num">${fs==='approved'?'✓':fs==='ignored'?'✕':i+1}</span><span class="jpo-ext">.${esc(ext)}</span>
<div class="jpo-fmain"><button type="button" class="jpo-fname" data-jpo-view="${i}" aria-expanded="${JPO.view===i}">📎 ${esc(f.name)} <small>${t(JPO.view===i?'jpoPvHide':'jpoPvView')}</small></button><div class="jpo-fmeta"><span>${t('jpoPoRef')} ${locked||f.ignored||!isPo?`<code>${esc(ref||'—')}</code>`:`<input data-jpo-ref="${i}" value="${esc(ref)}" maxlength="60" aria-label="PO Ref">`}<button type="button" class="jpo-copy" data-jpo-copy="${esc(ref)}" title="Copy" aria-label="Copy">⧉</button></span>${isPo?`<span>${t('jpoSlaRef')} <code>${esc(k.slaRef)}</code></span>`:''}
<span>🚚 ${t('jpoDue')} ${locked||f.ignored||!isPo?`<code>${due?fmtDate(due):'—'}</code>`:`<input type="date" data-jpo-due="${i}" value="${esc(due)}" aria-label="Due">`}</span></div>
${fs==='approved'?`<small class="jpo-okt">✓ ${t('jpoApproved')}</small>`:f.ignored?`<small class="jpo-igt">⊘ ${t('jpoIgnored')}</small>`:!isPo?`<small class="muted">${t('jpoNotPo')}</small>`:''}</div><div class="jpo-facts">${acts}</div></div>${JPO.view===i?`<div class="jpo-preview" data-jpo-preview="${i}">${jpoPaper(k,f)}</div>`:''}`}
function jpoDialog(id){const k=cr7PoTickets().find(x=>x.id===id);if(!k)return'';const st=jpoSt(k),m=jpoMail(k),p=partner(k.partner),modes=cr7MtModes(p),can=cr7PoCan(),live=st==='new'||st==='nofile';
 const F=k.files.map((f,i)=>({f,i})),vis=F.filter(x=>JPO.ff!=='book'||x.f.bookmark),groups={};
 vis.filter(x=>!x.f.ignored).forEach(x=>{const d=x.f.due!=null?x.f.due:x.f.kind==='po'?k.due:'';(groups[d]=groups[d]||[]).push(x)});
 const gk=Object.keys(groups).sort((a,b)=>!a?-1:!b?1:a<b?-1:1),ign=vis.filter(x=>x.f.ignored);
 const grp=(lab,arr,cls)=>`<details open class="jpo-grp-d${cls?' '+cls:''}"><summary><span>${lab}</span><small>${t('jpoFold')} <b>${tp('jpoFiles',{n:arr.length})}</b></small></summary>${arr.map(x=>jpoFileRow(k,x.f,x.i,st)).join('')}</details>`;
 const live2=live&&can,nb=k.files.filter(f=>!f.ignored&&!f.bookmark).length;
 const foot=st==='approved'?`<div class="jpo-done"><b>✅ ${t('jpoDoneH')}</b><small>${tp('jpoDoneS',{d:fmtDateTime(k.approvedAt||Date.now())})}</small>${cr7PoOpenQty(k)>0&&!cr7PoOrders(k).some(o=>liveOrder(o)&&!orderDoc(o))&&can?`<button type="button" data-cr7-po-split="${k.id}">${t('jpoSplit')}</button>`:''}</div>`
  :st==='ignored'?`<div class="jpo-rej"><b>⊘ ${t('jpoRejH')}</b><small>${esc(k.reason||'')}</small></div>`
  :live2?`<div class="jpo-bigacts"><button type="button" class="jpo-bkall" data-jpo-bkall>🔖 ${t('jpoBookAll')}</button><button type="button" class="primary" data-jpo-okall ${!jpoPoFiles(k).length||!k.lines.length?'disabled':''}>✓ ${t('jpoOkAll')}</button><button type="button" class="jpo-rejb" data-jpo-reject>⊘ ${t('jpoReject')}</button></div>`:'';
 return`<div class="jpo-dlg" data-jpo-dlg="${k.id}"><div class="jpo-dhead"><span class="jpo-av lg ${jpoAvCls(m.name)}">${esc(jpoAv(m.name))}</span><div><h2>${esc(m.name)}</h2><small>📄 ${esc(m.subj)} · ${esc(k.id)}</small></div><button type="button" class="jpo-x" data-close aria-label="${t('jpoClose')}">×</button></div>
<div class="jpo-dbody"><h3 class="jpo-h">📍 ${t('jpoDocJ')}</h3><ol class="jpo-steps">${jpoSteps(k)}</ol>
<h3 class="jpo-h">✉ ${t('jpoMailH')}</h3><div class="jpo-mail"><small>From: ${esc(m.from)} · ${esc(fmtDateTime(k.time))}</small>${esc(m.body)}</div>
<section class="jpo-sub"><h3>📋 ${t('jpoSubH')}</h3>
${live2?`<div class="jpo-bulk"><b>🚚 ${t('jpoBulk')}</b><input type="date" data-jpo-bulkd value="${esc(JPO.bulk||'')}" aria-label="${t('jpoBulk')}">${[['3','jpoP3'],['5','jpoP5'],['7','jpoP7'],['mon','jpoMon'],['wed','jpoWed'],['fri','jpoFri']].map(([v,l])=>`<button type="button" class="jpo-chip" data-jpo-quick="${v}">${t(l)}</button>`).join('')}<button type="button" class="jpo-setall" data-jpo-setall ${JPO.bulk?'':'disabled'}>${t('jpoSetAll')}</button></div>
${modes.length>1?`<label class="jpo-model">${t('jpoMode')} <select data-jpo-mode>${modes.map(x=>`<option value="${x}" ${(k.modePick||modes[0])===x?'selected':''}>${t(x==='consign'?'cr7ModeCon':'cr7ModeOut')}</option>`).join('')}</select></label>`:''}`:''}
<div class="jpo-fbar"><span class="muted">${t('jpoFilter')}</span><button type="button" class="jpo-chip${JPO.ff==='all'?' on':''}" data-jpo-ff="all">${tp('jpoF_all',{n:k.files.length})}</button><button type="button" class="jpo-chip jpo-bkc${JPO.ff==='book'?' on':''}" data-jpo-ff="book">🔖 ${tp('jpoF_book',{n:k.files.filter(f=>f.bookmark).length})}</button><button type="button" class="jpo-dl" data-jpo-dl ${JPO.fsel.size?'':'disabled'}>⤓ ${tp('jpoDl',{n:JPO.fsel.size})}</button></div>
<div class="jpo-selbar"><label><input type="checkbox" data-jpo-fall ${JPO.fsel.size&&JPO.fsel.size===k.files.filter(f=>!f.ignored).length?'checked':''}> ${tp('jpoSelAll',{n:k.files.filter(f=>!f.ignored).length})}</label><label><input type="checkbox" data-jpo-fnb ${nb?'':'disabled'}> ${tp('jpoSelNb',{n:nb})}</label><span class="jpo-seln">${tp('jpoSelN',{n:JPO.fsel.size})}</span><button type="button" class="text-link" data-jpo-fclear>${t('jpoClear')}</button></div>
${gk.map(d=>grp(d?tp('jpoDueG',{d:fmtDate(d)}):t('jpoNoDate'),groups[d])).join('')}${ign.length?grp('⊘ '+t('jpoIgnG'),ign,'jpo-grp-ign'):''}
${live2?`<div class="jpo-up"><div><b>📎 ${t('jpoUp')}</b><small>${t('jpoUpNote')}</small></div><label class="jpo-pick">📁 ${t('jpoPick')}<input type="file" multiple data-jpo-upload accept=".pdf,.xlsx,.xls,.csv,.rtf,.jpg,.png"></label></div>`:''}</section></div>
<div class="jpo-dfoot">${foot}<div class="jpo-frow"><button type="button" data-jpo-seej="${esc(k.orderId||'')}" ${k.orderId?'':'disabled'}>🗺 ${t('jpoSeeJ')}</button><button type="button" data-jpo-reply>✉ ${t('jpoReply')}</button><button type="button" class="jpo-closeb" data-close>${t('jpoClose')}</button></div></div></div>`}
function jpoOpen(id,keep){const m=document.getElementById('modal'),body=m&&m.open&&m.querySelector('.jpo-dbody'),top=keep&&body?body.scrollTop:0;if(!keep||JPO.open!==id){JPO.fsel=new Set();JPO.ff='all';const k0=cr7PoTickets().find(x=>x.id===id);JPO.view=k0&&k0.files.length?Math.max(0,k0.files.findIndex(f=>f.kind==='po'&&!f.ignored)):null}JPO.open=id;
 showModal(jpoDialog(id),'jpo');const b=document.querySelector('#modal .jpo-dbody');if(b&&top)b.scrollTop=top}
function jpoTk(){return cr7PoTickets().find(x=>x.id===JPO.open)}
function jpoSync(k){/* the row inputs → the file (PO Ref · due) before an action */document.querySelectorAll('#modal [data-jpo-ref]').forEach(el=>{const f=k.files[+el.dataset.jpoRef];if(f)f.poRef=el.value.trim()});document.querySelectorAll('#modal [data-jpo-due]').forEach(el=>{const f=k.files[+el.dataset.jpoDue];if(f)f.due=el.value})}
function jpoApprove(k,i){jpoSync(k);const f=k.files[i]||jpoPoFiles(k)[0];if(!f)return;const modes=cr7MtModes(partner(k.partner)),mode=k.modePick||modes[0];
 const r=cr7PoApprove(k.id,{poRef:f.poRef!=null?f.poRef:k.poRef,due:f.due!=null?f.due:k.due,mode});if(!r.ok)return toast(t(r.error||'cr7PoBad'));toast(`${t('jpoDoneH')} · ${r.order.id}`);render();jpoOpen(k.id,true)}
function jpoCsv(){const T=JPO.sel.size?jpoRows().filter(k=>JPO.sel.has(k.id)):jpoRows(),q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
 const L=[['Ticket','Modern Trade','From','Subject','PO Ref','SLA Ref','Files','Received','Due','Status','Order'].map(q).join(',')].concat(T.map(k=>{const m=jpoMail(k);return[k.id,m.name,m.from,m.subj,k.poRef,k.slaRef,k.files.map(f=>f.name).join(' | '),fmtDateTime(k.time),fmtDate(k.due),t('jpoT_'+jpoSt(k)),k.orderId||''].map(q).join(',')}));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+L.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='po-tickets-'+dateKey(Date.now()).replace(/-/g,'')+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}

document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-jpo-tab],[data-jpo-d],[data-jpo-sla],[data-jpo-page],[data-jpo-refresh],[data-jpo-xls],[data-jpo-open],[data-jpo-bk],[data-jpo-ok],[data-jpo-ign],[data-jpo-rev],[data-jpo-bkall],[data-jpo-okall],[data-jpo-reject],[data-jpo-quick],[data-jpo-setall],[data-jpo-ff],[data-jpo-dl],[data-jpo-fclear],[data-jpo-copy],[data-jpo-seej],[data-jpo-reply],[data-jpo-view],[data-jpo-row]');
 if(!el||!session)return;const d=el.dataset;
 if(d.jpoTab){JPO.tab=d.jpoTab;JPO.page=1;return render()}if(d.jpoD){JPO.d=d.jpoD;JPO.page=1;return render()}if(d.jpoSla){JPO.sla=d.jpoSla;JPO.page=1;return render()}
 if(d.jpoPage){JPO.page=Math.max(1,+d.jpoPage);return render()}if(el.hasAttribute('data-jpo-refresh')){render();return toast(t('jpoRefresh')+' ✓')}if(el.hasAttribute('data-jpo-xls'))return jpoCsv();
 if(d.jpoOpen)return jpoOpen(d.jpoOpen);
 if(d.jpoRow){if(e.target.closest('input,button,select,label,a'))return;return jpoOpen(d.jpoRow)}
 const k=jpoTk();if(!k)return;
 if(d.jpoView!=null){jpoSync(k);JPO.view=JPO.view===+d.jpoView?null:+d.jpoView;return jpoOpen(k.id,true)}
 if(el.hasAttribute('data-jpo-copy')){try{navigator.clipboard&&navigator.clipboard.writeText(d.jpoCopy).catch(()=>{})}catch{}return toast(t('jpoCopied'))}
 if(el.hasAttribute('data-jpo-seej')){if(!k.orderId)return;document.getElementById('modal').close();return cr6OrderDrawer(k.orderId)}
 if(el.hasAttribute('data-jpo-reply'))return toast(t('jpoReplied'));
 if(d.jpoFf){JPO.ff=d.jpoFf;return jpoOpen(k.id,true)}if(el.hasAttribute('data-jpo-fclear')){JPO.fsel=new Set();return jpoOpen(k.id,true)}if(el.hasAttribute('data-jpo-dl'))return toast(tp('jpoDlMock',{n:JPO.fsel.size}));
 if(!cr7PoCan())return toast(t('denied'));
 if(d.jpoBk!=null){jpoSync(k);const f=k.files[+d.jpoBk];f.bookmark=!f.bookmark;persist();return jpoOpen(k.id,true)}
 if(el.hasAttribute('data-jpo-bkall')){jpoSync(k);k.files.forEach(f=>{if(!f.ignored)f.bookmark=true});persist();return jpoOpen(k.id,true)}
 if(d.jpoIgn!=null){jpoSync(k);const f=k.files[+d.jpoIgn];f.ignored=true;f.bookmark=false;JPO.fsel.delete(+d.jpoIgn);persist();return jpoOpen(k.id,true)}
 if(d.jpoRev!=null){k.files[+d.jpoRev].ignored=false;persist();return jpoOpen(k.id,true)}
 if(d.jpoOk!=null)return jpoApprove(k,+d.jpoOk);if(el.hasAttribute('data-jpo-okall'))return jpoApprove(k,k.files.indexOf(jpoPoFiles(k)[0]));
 if(el.hasAttribute('data-jpo-reject'))return cr7ReasonModal(t('jpoReject'),why=>cr7PoIgnore(k.id,why));
 if(d.jpoQuick){const v=d.jpoQuick;JPO.bulk=/^\d+$/.test(v)?jpoDayAdd(+v):jpoNextDow({mon:1,wed:3,fri:5}[v]);jpoSync(k);return jpoOpen(k.id,true)}
 if(el.hasAttribute('data-jpo-setall')){if(!JPO.bulk)return;jpoSync(k);k.files.forEach(f=>{if(!f.ignored&&f.kind==='po')f.due=JPO.bulk});persist();return jpoOpen(k.id,true)}});
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.dataset||!session)return;const d=el.dataset;
 if(d.jpoSort!=null){JPO.sort=el.value;return render()}if(d.jpoMt!=null){JPO.mt=el.value;JPO.page=1;return render()}if(d.jpoPer!=null){JPO.per=+el.value;JPO.page=1;return render()}
 if(d.jpoSel!=null){el.checked?JPO.sel.add(d.jpoSel):JPO.sel.delete(d.jpoSel);return el.closest('tr').classList.toggle('sel',el.checked)}
 if(el.hasAttribute('data-jpo-all')){document.querySelectorAll('[data-jpo-sel]').forEach(c=>{c.checked=el.checked;el.checked?JPO.sel.add(c.dataset.jpoSel):JPO.sel.delete(c.dataset.jpoSel);c.closest('tr').classList.toggle('sel',el.checked)});return}
 const k=jpoTk();if(!k||!el.closest('#modal'))return;
 if(d.jpoFsel!=null){el.checked?JPO.fsel.add(+d.jpoFsel):JPO.fsel.delete(+d.jpoFsel);jpoSync(k);return jpoOpen(k.id,true)}
 if(el.hasAttribute('data-jpo-fall')){JPO.fsel=new Set(el.checked?k.files.map((f,i)=>f.ignored?-1:i).filter(i=>i>=0):[]);jpoSync(k);return jpoOpen(k.id,true)}
 if(el.hasAttribute('data-jpo-fnb')){k.files.forEach((f,i)=>{if(!f.ignored&&!f.bookmark)el.checked?JPO.fsel.add(i):JPO.fsel.delete(i)});jpoSync(k);return jpoOpen(k.id,true)}
 if(el.hasAttribute('data-jpo-bulkd')){JPO.bulk=el.value;const b=document.querySelector('#modal [data-jpo-setall]');if(b)b.disabled=!el.value;return}
 if(el.hasAttribute('data-jpo-mode')){k.modePick=el.value;return}
 if(el.hasAttribute('data-jpo-ref')||el.hasAttribute('data-jpo-due')){jpoSync(k);return persist()}
 if(el.hasAttribute('data-jpo-upload')){if(!cr7PoCan())return toast(t('denied'));const fs=[...(el.files||[])];if(!fs.length)return;jpoSync(k);
  fs.forEach(f=>{const isPo=/\.(pdf|xlsx?|csv|rtf)$/i.test(f.name)&&!/deliver|ใบส่งของ|scan/i.test(f.name),ref=(f.name.match(/(?:PO|POD)[-_ ]?[A-Z0-9-]{4,}/i)||[])[0];k.files.push({name:f.name,kind:isPo?'po':'other',size:f.size,uploaded:true,by:cr7Uid(),at:Date.now(),poRef:isPo?(ref||k.poRef):'',due:isPo?k.due:''})});
  persist();toast(tp('jpoUploaded',{n:fs.length}));render();return jpoOpen(k.id,true)}});
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('.jpo-dlg [data-close]');if(x){const m=document.getElementById('modal');if(m&&m.open)m.close()}});

/* ---------------------------------------------------------------- v1.9.2 · the inside of a ticket: click a file → the document (mock) under its row
   A PO file shows the customer's purchase order (buyer · PO No. · dates · ship-to · lines · totals · signatures) built from the ticket lines;
   a supporting file shows a scanned-paper placeholder. The real system shows the PDF / Excel the customer sent. */
Object.assign(dict.th,{jpoPvView:'▾ ดูเอกสาร',jpoPvHide:'▴ ซ่อนเอกสาร',jpoPvTitle:'ใบสั่งซื้อ',jpoPvBuyer:'ผู้สั่งซื้อ (Buyer)',jpoPvPage:'หน้า 1 / 1',jpoPvNo:'เลขที่ PO',jpoPvDate:'วันที่สั่ง',jpoPvDeliv:'กำหนดส่ง',jpoPvVendor:'ผู้ขาย (Vendor)',
 jpoPvShip:'ส่งที่',jpoPvDc:'ศูนย์กระจายสินค้า {p}',jpoPvTerm:'เงื่อนไขชำระ',jpoPvTermV:'ตามสัญญาการค้า',jpoPvCode:'รหัสสินค้า',jpoPvItem:'รายการ',jpoPvQty:'จำนวน',jpoPvPrice:'ราคา / หน่วย',jpoPvAmt:'จำนวนเงิน',
 jpoPvNoLines:'ไฟล์นี้อ่านรายการสินค้าไม่ได้ — ต้องคีย์รายการเอง หรือปฏิเสธ Ticket',jpoPvRemark:'หมายเหตุ',jpoPvRemarkS:'แนบสำเนา PO มากับใบส่งของ · ส่งตามวันเวลานัดหมายของศูนย์กระจายสินค้า · PO หมดอายุหลังกำหนดส่ง 7 วัน',
 jpoPvSub:'รวมก่อน VAT',jpoPvTotal:'รวมทั้งสิ้น',jpoPvBy:'ผู้จัดทำ (ฝ่ายจัดซื้อ)',jpoPvAppr:'ผู้อนุมัติ',jpoPvMock:'ตัวอย่างจำลองจากไฟล์แนบ — ระบบจริงแสดงไฟล์ PDF / Excel ที่ลูกค้าส่งมา',
 jpoPvOther:'เอกสารประกอบ (ไม่ใช่ใบสั่งซื้อ)',jpoPvOtherS:'ไฟล์ภาพ / สแกนจาก {p} · ใช้อ้างอิงเท่านั้น อนุมัติเป็น PO ไม่ได้',jpoPvScan:'ภาพสแกนเอกสาร (จำลอง)',jpoPvRef:'อ้างอิง PO'});
Object.assign(dict.en,{jpoPvView:'▾ View document',jpoPvHide:'▴ Hide document',jpoPvTitle:'Purchase order',jpoPvBuyer:'Buyer',jpoPvPage:'Page 1 / 1',jpoPvNo:'PO No.',jpoPvDate:'Order date',jpoPvDeliv:'Delivery date',jpoPvVendor:'Vendor',
 jpoPvShip:'Ship to',jpoPvDc:'{p} distribution center',jpoPvTerm:'Payment terms',jpoPvTermV:'As per the trade agreement',jpoPvCode:'Item code',jpoPvItem:'Description',jpoPvQty:'Qty',jpoPvPrice:'Unit price',jpoPvAmt:'Amount',
 jpoPvNoLines:'No item lines can be read from this file — key them in or reject the ticket',jpoPvRemark:'Remarks',jpoPvRemarkS:'Attach a copy of this PO to the delivery note · deliver at the DC appointment · the PO expires 7 days after the delivery date',
 jpoPvSub:'Subtotal before VAT',jpoPvTotal:'Grand total',jpoPvBy:'Prepared by (purchasing)',jpoPvAppr:'Approved by',jpoPvMock:'Mock built from the attachment — the real system shows the PDF / Excel the customer sent',
 jpoPvOther:'Supporting document (not a purchase order)',jpoPvOtherS:'Image / scan from {p} · for reference only, it cannot be approved as a PO',jpoPvScan:'Scanned document (mock)',jpoPvRef:'PO reference'});
function jpoPaper(k,f){const p=partner(k.partner)||{},pn=p.name||k.partner,ref=f.poRef!=null&&f.poRef!==''?f.poRef:k.poRef,due=f.due!=null&&f.due!==''?f.due:k.due;
 if(f.kind!=='po')return`<div class="jpo-paper jpo-scan"><div class="jpo-ptop"><div><b class="jpo-plogo">${esc(pn)}</b><small>${esc(f.name)}</small></div><div class="jpo-ptitle"><h4>${t('jpoPvOther')}</h4><small>${t('jpoPvRef')} ${esc(k.poRef||'—')}</small></div></div>
  <p class="sq-sub">${esc(tp('jpoPvOtherS',{p:pn}))}</p><div class="jpo-scanbox"><span>🖼</span>${t('jpoPvScan')}</div></div>`;
 const L=(k.lines||[]).map((l,i)=>{const m=(typeof masterSku==='function'?masterSku(l.sku):null)||{},amt=(+l.qty||0)*(+l.price||0);return{i:i+1,bc:m.barcode||'—',code:l.sku,name:m.name||(product(l.sku)||[])[1]||l.sku,qty:+l.qty||0,price:+l.price||0,amt}});
 const sub=L.reduce((s,l)=>s+l.amt,0),vat=Math.round(sub*7)/100,cell=(l,v)=>`<div><dt>${t(l)}</dt><dd>${v}</dd></div>`;
 return`<div class="jpo-paper" data-jpo-paper><div class="jpo-ptop"><div><b class="jpo-plogo">${esc(pn)}</b><small>${t('jpoPvBuyer')}</small></div><div class="jpo-ptitle"><h4>${t('jpoPvTitle')} · PURCHASE ORDER</h4><small>${t('jpoPvPage')} · ${esc(f.name)}</small></div></div>
 <dl class="jpo-pgrid">${cell('jpoPvNo',`<b>${esc(ref||'—')}</b>`)}${cell('jpoPvDate',esc(fmtDate(k.time)))}${cell('jpoPvDeliv',due?esc(fmtDate(due)):'—')}${cell('jpoPvVendor','CHARMISS')}${cell('jpoPvShip',esc(tp('jpoPvDc',{p:pn})))}${cell('jpoPvTerm',t('jpoPvTermV'))}</dl>
 <div class="jpo-ptable-w"><table class="jpo-ptable"><thead><tr><th>#</th><th>Barcode</th><th>${t('jpoPvCode')}</th><th>${t('jpoPvItem')}</th><th class="num">${t('jpoPvQty')}</th><th class="num">${t('jpoPvPrice')}</th><th class="num">${t('jpoPvAmt')}</th></tr></thead>
 <tbody>${L.length?L.map(l=>`<tr><td>${l.i}</td><td>${esc(l.bc)}</td><td>${esc(l.code)}</td><td>${esc(l.name)}</td><td class="num">${n(l.qty)}</td><td class="num">${money(l.price)}</td><td class="num">${money(l.amt)}</td></tr>`).join(''):`<tr><td colspan="7" class="jpo-pnone">${t('jpoPvNoLines')}</td></tr>`}</tbody></table></div>
 <div class="jpo-pfoot"><div class="jpo-pnote"><b>${t('jpoPvRemark')}</b><small>${t('jpoPvRemarkS')}</small></div><dl class="jpo-ptot"><div><dt>${t('jpoPvSub')}</dt><dd>${money(sub)}</dd></div><div><dt>VAT 7%</dt><dd>${money(vat)}</dd></div><div class="grand"><dt>${t('jpoPvTotal')}</dt><dd>${money(sub+vat)}</dd></div></dl></div>
 <div class="jpo-psign"><span>${t('jpoPvBy')}</span><span>${t('jpoPvAppr')}</span></div><p class="jpo-pmock">${t('jpoPvMock')}</p></div>`}
