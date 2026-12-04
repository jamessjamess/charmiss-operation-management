/* ops-journey.js — v1.8.1 · the orders page answers "where is each order · is anything stuck · what do I do next"
   List   : the stage chips stay one simple filter row (CR-07 stages 1–6 · closed · ⚑) + a "waiting on me" toggle ·
            each row gets one status line: time in the stage · document no. · due date · who it waits for. No journey line in the list.
   Drawer : the CR-07 6-stage journey drawn left → right with the time each stage started and how long it took ·
            a "now" card right under it: stage · time in stage · who it waits for · due · flags · the next step (moved up from the bottom).
   CR-07 sets no hours per stage, so time is shown as is; overdue / due soon come from the order's due date (cr7Due).
   Loaded after cr07-flows.js, so these wrappers are the outermost ones. Test hooks kept: [data-cr4-tab] · #cr4StageHead ·
   [data-cr7-tl] .cr6-tl × 6 · [data-cr7-step].now · [data-cr7-flags] · [data-cr7-next] · [data-cr6-so-state] · [data-cr6-doc] · [data-cr6-ret]. */
Object.assign(dict.th,{
 jnMine:'รอฉันทำ',jnMineTip:'ออเดอร์ที่ขั้นถัดไปเป็นของคุณ หรือมีป้ายที่คุณต้องแก้',jnNow:'ตอนนี้',jnInStage:'อยู่ขั้นนี้',jnAge:'อายุออเดอร์',jnAgeShort:'อายุ',
 jnWait:'รอ',jnYourTurn:'ถึงคิวคุณ',jnDue:'กำหนด',jnDueFull:'กำหนดส่ง',jnDueLeft:'เหลือ {n}',jnDueToday:'ครบกำหนดวันนี้',jnDueOver:'เกินกำหนด {n}',jnDoneAt:'ส่งถึง',
 jnTook:'ใช้ {n}',jnStay:'อยู่มา {n}',jnMin:'{n} นาที',jnHr:'{n} ชม.',jnDay:'{n} วัน',jnJourney:'เส้นทางออเดอร์',jnTab_closed:'ยกเลิก',
 jnR_salesAdmin:'Admin ขาย',jnR_finance:'Account',jnR_warehouse:'คลัง',jnR_approver:'ผู้อนุมัติ',jnR_carrier:'ขนส่ง',jnR_platform:'Platform',jnR_system:'ระบบปลายทาง'});
Object.assign(dict.en,{
 jnMine:'Waiting on me',jnMineTip:'Orders whose next step is yours, or that carry a flag you fix',jnNow:'Now',jnInStage:'In this stage',jnAge:'Order age',jnAgeShort:'Age',
 jnWait:'Waiting on',jnYourTurn:'Your turn',jnDue:'Due',jnDueFull:'Due date',jnDueLeft:'{n} left',jnDueToday:'Due today',jnDueOver:'{n} overdue',jnDoneAt:'Delivered',
 jnTook:'took {n}',jnStay:'for {n}',jnMin:'{n} min',jnHr:'{n} h',jnDay:'{n} d',jnJourney:'Order journey',jnTab_closed:'Cancelled',
 jnR_salesAdmin:'Admin',jnR_finance:'Account',jnR_warehouse:'Warehouse',jnR_approver:'Approver',jnR_carrier:'Carrier',jnR_platform:'Platform',jnR_system:'Other system'});

/* ---------------------------------------------------------------- when each stage started (ms · 0 = not recorded) */
function jnEv(o,key,re){const e=(o.events||[]).filter(x=>x.key===key&&(!re||re.test(x.detail||'')));return e.length?e[0].time:0}
function jnTimes(o){const T=[0,0,0,0,0,0,0],s=cr7Stage(o),at=s==='closed'?0:s,d=orderDoc(o);
 T[1]=o.time||0;
 T[2]=o.submit&&o.submit.result==='pass'?o.submit.time:jnEv(o,'cr7EvSubmit',/^(auto · )?pass/);
 T[3]=jnEv(o,'cr7EvDoc')||(d&&d.time)||0;
 T[4]=jnEv(o,'cr7EvDoc',/^IV /)||(d&&d.invoiceTime)||o.packedAt||jnEv(o,'fuWMSEvent')||0;
 T[5]=o.shippedAt||o.transitAt||(at>=5?o.goodsOutAt:0)||jnEv(o,'cr7EvHook')||0;
 T[6]=o.deliveredAt||o.completedAt||0;
 for(let i=2;i<=6;i++)if(i>at)T[i]=0;   // a stage not reached yet has no start (closed = only the order time)
 return T}
function jnDur(ms){if(ms==null||ms<0)return'';const m=Math.floor(ms/6e4),h=Math.floor(m/60),d=Math.floor(h/24);
 if(d>0)return tp('jnDay',{n:d})+(h%24?' '+tp('jnHr',{n:h%24}):'');if(h>0)return tp('jnHr',{n:h})+(m%60?' '+tp('jnMin',{n:m%60}):'');return tp('jnMin',{n:Math.max(m,1)})}
function jnShort(ms){return ms?fmtDate(ms,'dm')+' '+fmtTime(ms):''}
/* due date: over · today · soon (≤ 1 day) · ok · none */
function jnDue(o){const due=cr7Due(o),s=cr7Stage(o);if(!due||s===6||s==='closed')return null;const days=opsDays(due);
 const k=days<0?'over':days===0?'today':days<=1?'soon':'ok';
 return{k,due,days,text:k==='over'?tp('jnDueOver',{n:tp('jnDay',{n:-days})}):k==='today'?t('jnDueToday'):`${t('jnDue')} ${fmtDate(due,'dm')}`}}
/* who the order waits for — the next step's owner (short names) */
const JN_WHO={cr7Draft:['salesAdmin'],cr7Submit:['salesAdmin'],cr7Issue:['finance'],cr7ReReview:['finance'],cr7Resend:['salesAdmin','finance'],fuSO:['finance'],fuWMS:['warehouse'],ship:['warehouse'],
 cr7WaitAcct:['finance'],cr7WaitPod:['carrier'],cr7Platform:['platform'],workAwaitSO:['system'],cr7WaitPrice:['approver']};
const JN_STAGE_OWNER={1:['salesAdmin'],2:['finance'],3:['finance'],4:['warehouse'],5:['carrier']};
/* "my turn" = the step is allowed for me AND it is my kind of work (Admin does every step) · a flag I fix always counts */
const JN_DO={salesAdmin:['salesAdmin','salesRep'],finance:['finance'],warehouse:['warehouse'],approver:['manager','director','marcomLead','ceo']};
function jnCanDo(roles){const r=session&&session.role;return r==='admin'||roles.some(x=>(JN_DO[x]||[]).includes(r))}
function jnWho(o){const s=cr7Stage(o);if(s==='closed'||s===6)return null;const plan=orderActionPlan(o)||{},fl=cr7Flags(o);
 const roles=fl.includes('waitApproval')?['approver']:JN_WHO[plan.action]||JN_WHO[plan.label]||JN_STAGE_OWNER[s];
 return{roles,act:!!plan.action,mine:!!(plan.action&&plan.allowed&&jnCanDo(roles))||fl.some(k=>cr7FlagMine(k,o)),label:roles.map(r=>t('jnR_'+r)).join(' / ')}}
function jnMine(o){const w=jnWho(o);return!!w&&w.mine}

/* ---------------------------------------------------------------- list: "waiting on me" filter (applied in the base, so the stage counts follow it) */
const jnBaseBefore=cr4OrderBase;
cr4OrderBase=function(){const os=jnBaseBefore();return view==='orders'&&ofbState('orders').mine?os.filter(jnMine):os};
const jnPageBefore=cr4OrderPage;
cr4OrderPage=function(){const h=jnPageBefore(),on=!!ofbState('orders').mine,cnt=jnBaseBefore().filter(jnMine).length;
 const btn=`<button type="button" class="jn-mine${on?' on':''}" data-jn-mine aria-pressed="${on}" title="${esc(t('jnMineTip'))}">👤 ${t('jnMine')} <b>${n(cnt)}</b></button>`;
 return h.replace(/(<div class="orderTabs cr4-tabs" role="tablist">[\s\S]*?<\/div>)/,m=>`<div class="jn-bar">${jnShortTabs(m)}${btn}</div>`)};
/* short chip names so the row fits on one line at 1440 (the full stage name is the tooltip and the panel title) */
function jnTabLabel(k){return k==='closed'?t('jnTab_closed'):/^s\d$|^flag$/.test(k)?t('hmF_'+k):t('st_'+k)}
function jnShortTabs(m){return m.replace(/data-cr4-tab="(\w+)"([^>]*)>[^<]*<b>/g,(x,k,a)=>`data-cr4-tab="${k}"${a} title="${esc(t('st_'+k))}">${esc(jnTabLabel(k))} <b>`)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-jn-mine]');if(!b||view!=='orders')return;const s=ofbState('orders');s.mine=!s.mine;orderSelection.clear();ofbApply('orders')});
/* each row: one status line under the stage chip */
let jnInList=false;
const jnTableBefore=orderTableV3;
orderTableV3=function(os,compact){if(compact)return jnTableBefore(os,compact);jnInList=true;try{return jnTableBefore(os,compact)}finally{jnInList=false}};
const jnBadgesBefore=cr4StateBadges;
cr4StateBadges=function(o){const h=jnBadgesBefore(o);return jnInList?h+jnRowLine(o):h};
function jnRowLine(o){const s=cr7Stage(o);if(s==='closed')return'';const T=jnTimes(o),d=orderDoc(o),parts=[];
 if(s===6)parts.push(`<span data-jn-age="done">✓ ${T[6]?esc(t('jnDoneAt')+' '+fmtDate(T[6],'dm')):esc(t('st_s6'))}</span>`);
 else if(T[s])parts.push(`<span data-jn-age="stage" title="${esc(t('jnInStage'))}">⏱ ${esc(jnDur(Date.now()-T[s]))}</span>`);
 else parts.push(`<span data-jn-age="order" title="${esc(t('jnAge'))}">${esc(t('jnAgeShort'))} ${esc(jnDur(Date.now()-(o.time||Date.now())))}</span>`);
 const doc=d?(d.invoice?'IV '+d.invoice:d.so?'SO '+d.so:d.tsNo?'TS '+d.tsNo:''):'';if(doc)parts.push(`<span data-jn-doc>${esc(doc)}</span>`);
 const du=jnDue(o);if(du)parts.push(`<span class="jn-due ${du.k}" data-jn-due="${du.k}">${esc(du.text)}</span>`);
 const w=jnWho(o);if(w&&w.act&&!w.mine)parts.push(`<span data-jn-who>${esc(t('jnWait'))} ${esc(w.label)}</span>`);
 return`<span class="jn-row" data-jn-row="${cr7StageKey(o)}">${parts.join('<i> · </i>')}</span>`}

/* ---------------------------------------------------------------- drawer: journey left → right + the "now" card */
function jnNowHead(o){const s=cr7Stage(o),T=jnTimes(o),now=Date.now(),w=jnWho(o),du=jnDue(o),bits=[];
 bits.push(`<span class="jn-k">${t('jnNow')}</span> ${cr7StageChip(o)}`);
 if(s!=='closed'&&s!==6&&T[s])bits.push(`<span class="jn-age">${t('jnInStage')} <b data-jn-instage>${esc(jnDur(now-T[s]))}</b></span>`);
 if(s===6&&T[6])bits.push(`<span class="jn-age">${t('jnDoneAt')} <b>${esc(jnShort(T[6]))}</b></span>`);
 bits.push(`<span class="jn-age">${t('jnAge')} <b>${esc(jnDur((T[6]&&s===6?T[6]:now)-(o.time||now)))}</b></span>`);
 const m=[];if(w)m.push(w.mine?`<span class="jn-you" data-jn-who="me">● ${t('jnYourTurn')}</span>`:`<span data-jn-who>${t('jnWait')} <b>${esc(w.label)}</b></span>`);
 if(du)m.push(`<span class="jn-due ${du.k}" data-jn-due="${du.k}">${esc(du.k==='over'||du.k==='today'?du.text+' · '+fmtDate(du.due,'dm'):t('jnDueFull')+' '+fmtDate(du.due)+' · '+tp('jnDueLeft',{n:tp('jnDay',{n:du.days})}))}</span>`);
 return`<div class="jn-now-h">${bits.join('')}</div>${m.length?`<div class="jn-now-m">${m.join('')}</div>`:''}`}
function jnDecorate(h,o){const tpl=document.createElement('template');tpl.innerHTML=h;const R=tpl.content,ol=R.querySelector('ol[data-cr7-tl]');if(!ol)return h;
 const T=jnTimes(o),s=cr7Stage(o),now=Date.now();ol.classList.add('jn-line');ol.setAttribute('aria-label',t('jnJourney'));
 ol.querySelectorAll('li[data-cr7-step]').forEach(li=>{const i=+li.dataset.cr7Step,b=li.querySelector('b'),meta=li.querySelector('div');if(!b)return;
  if(meta){meta.classList.add('jn-meta');   // the start time moves to its own line (not twice)
   if(i===1&&o.time)meta.innerHTML=meta.innerHTML.replace(esc(fmtDateTime(o.time))+' · ','');
   if(i===2&&o.submit&&o.submit.time)meta.innerHTML=meta.innerHTML.replace(' · '+esc(fmtDateTime(o.submit.time)),'')}
  let dur='';if(li.classList.contains('now')&&T[i])dur=`<span class="jn-d now">${esc(tp('jnStay',{n:jnDur(now-T[i])}))}</span>`;
  else if(li.classList.contains('done')&&T[i]&&T[i+1]&&T[i+1]-T[i]>=6e4)dur=`<span class="jn-d">${esc(tp('jnTook',{n:jnDur(T[i+1]-T[i])}))}</span>`;
  b.insertAdjacentHTML('afterend',`<time class="jn-t">${T[i]?esc(jnShort(T[i])):''}</time>${dur}`)});
 const card=document.createElement('section'),du=jnDue(o);card.className='jn-now'+(du&&du.k==='over'||cr7Flags(o).length?' jn-alert':'');card.dataset.jnNow=cr7StageKey(o);card.innerHTML=jnNowHead(o);
 const kids=[...R.children],fh=kids.find(e=>e.tagName==='H3'&&e.textContent===t('cr7FlagsH'));
 if(fh&&fh.nextElementSibling&&fh.nextElementSibling.matches('.cr7-flags')){const fd=fh.nextElementSibling;
  if(cr7Flags(o).length){fh.className='jn-h';card.append(fh,fd)}else{fh.remove();fd.classList.add('jn-noflag');(card.querySelector('.jn-now-m')||card.appendChild(Object.assign(document.createElement('div'),{className:'jn-now-m'}))).append(fd)}}
 const nh=kids.find(e=>e.tagName==='H3'&&e.textContent===t('cr7Next'));
 if(nh){const mv=[nh];let x=nh.nextElementSibling;while(x){mv.push(x);if(x.matches('.cr6-acts'))break;x=x.nextElementSibling}nh.className='jn-h';card.append(...mv)}
 const acts=card.querySelector('.cr6-acts');
 if(acts){const full=acts.querySelector('[data-cr6-full]');
  [...card.children].filter(e=>e.tagName==='P'&&e.querySelector('button')&&!e.hasAttribute('data-cr7-cx-out')).forEach(p=>{acts.insertBefore(Object.assign(document.createElement('span'),{className:'jn-act'}),full).append(...p.childNodes);p.remove()});   // one button row
  const plan=orderActionPlan(o)||{},wt=acts.querySelector('[data-cr7-next-wait]');
  if(wt&&plan.action==='fuWMS'&&cr7Stage(o)===4&&workCanVisit('workQueue')&&!acts.querySelector('[data-cr6-go="workQueue"]'))wt.insertAdjacentHTML('beforebegin',`<button type="button" class="primary" data-cr6-go="workQueue" data-cr6-ctx-order="${esc(o.id)}">🚚 ${t('cr6GoShip')}</button>`)}
 ol.after(card);return tpl.innerHTML}
const jnDrawerBefore=cr6OrderHTML;
cr6OrderHTML=function(o,back){const h=jnDrawerBefore(o,back);if(!o)return h;try{return jnDecorate(h,o)}catch(e){return h}};

/* v1.9.2 · stage names without the leading number (orders tabs · stage chips · timeline · home flow) — asked 4 Dec 2026 */
['th','en'].forEach(L=>[1,2,3,4,5,6].forEach(i=>['st_s','hmF_s'].forEach(k=>{const v=dict[L][k+i];if(v)dict[L][k+i]=v.replace(/^\d+\s+/,'')})));
