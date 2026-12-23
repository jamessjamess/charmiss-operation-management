/* ops-r9m.js — v1.11.9 · the orders page says plainly when "รอฉันทำ" is on (asked 10 Dec 2026: "จำนวน รายการยังไม่ตรงกับที่สั่งเลยนะ").
   Why it looked wrong: the seed was complete (62 = 10 per Stage + 2 cancelled), but the "รอฉันทำ" button was on. That filter (ops-journey.js) keeps only
   the orders whose next step is yours, and every tab counts after it — Root Admin then sees 37 = 10 · 10 · 10 · 7 · 0 · 0 · ยกเลิก 0. The filter stays on
   in the browser tab (sessionStorage + #orders?mine=true), so it is easy to forget.
   Now, while it is on: a notice above the tabs "กำลังกรอง รอฉันทำ — แสดง x จาก y" with a button that shows everything · every tab reads "n / total" ·
   the button itself shows × . Nothing else changes (the filter, the counts of the other filters, the list). Loaded after ops-r8p.js. */
Object.assign(dict.th,{r9mNote:'กำลังกรอง “รอฉันทำ” — แสดง {n} จาก {all} ออเดอร์ · ตัวเลขในแท็บ = รอคุณ / ทั้งหมด',r9mAll:'แสดงทั้งหมด ({all})',r9mOf:'ทั้งหมด {v} ออเดอร์ในแท็บนี้',r9mOff:'กดเพื่อเลิกกรอง'});
Object.assign(dict.en,{r9mNote:'Filter “Waiting on me” is on — {n} of {all} orders shown · tab numbers = waiting on you / all',r9mAll:'Show all ({all})',r9mOf:'{v} orders in this tab in all',r9mOff:'Click to turn the filter off'});

/** the tab counts without "รอฉันทำ" (every other filter kept) — null while the filter is off */
function r9mTotals(){const s=ofbState('orders');if(!s.mine)return null;s.mine=false;let c=null;try{c=cr4StageCounts(cr4OrderBase())}finally{s.mine=true}return c}
function r9mPatch(){if(!session||typeof view==='undefined'||view!=='orders')return;const pg=document.getElementById('page');if(!pg)return;const bar=pg.querySelector('.cr4-tabs');if(!bar)return;
 const s=ofbState('orders'),note=pg.querySelector('[data-r9m-note]'),btn=pg.querySelector('[data-jn-mine]');
 const jb=bar.closest('.jn-bar');if(jb)jb.classList.toggle('r9m-on',!!s.mine);
 if(!s.mine){if(note)note.remove();pg.querySelectorAll('[data-r9m-of],[data-r9m-x]').forEach(x=>x.remove());return}
 const tot=r9mTotals();if(!tot)return;const mine=cr4StageCounts(cr4OrderBase());
 bar.querySelectorAll('[data-cr4-tab]').forEach(b=>{const k=b.dataset.cr4Tab;if(!(k in tot))return;const txt='/'+n(tot[k]);let x=b.querySelector('[data-r9m-of]');
  if(!x){x=document.createElement('small');x.className='r9m-of';x.dataset.r9mOf=k;const bb=b.querySelector('b');if(bb)bb.insertAdjacentElement('afterend',x);else b.appendChild(x)}
  if(x.textContent!==txt)x.textContent=txt;const tip=tp('r9mOf',{v:n(tot[k])});if(x.title!==tip)x.title=tip});
 const txt=tp('r9mNote',{n:n(mine.all),all:n(tot.all)}),all=tp('r9mAll',{all:n(tot.all)});
 if(!note)(bar.closest('.jn-bar')||bar).insertAdjacentHTML('beforebegin',`<div class="r9m-note" data-r9m-note role="status"><span data-r9m-txt></span><button type="button" data-r9m-all></button></div>`);
 const t1=pg.querySelector('[data-r9m-note] [data-r9m-txt]'),b1=pg.querySelector('[data-r9m-note] [data-r9m-all]');if(t1&&t1.textContent!==txt)t1.textContent=txt;if(b1&&b1.textContent!==all)b1.textContent=all;
 if(btn&&!btn.querySelector('[data-r9m-x]')){btn.insertAdjacentHTML('beforeend','<span class="r9m-x" data-r9m-x aria-hidden="true">×</span>');btn.title=t('jnMineTip')+' · '+t('r9mOff')}}
let r9mQueued=false;const r9mQueue=()=>{if(r9mQueued)return;r9mQueued=true;setTimeout(()=>{r9mQueued=false;try{r9mPatch()}catch(e){console.warn('r9m',e)}},0)};
{const B=render;render=function(){const r=B.apply(this,arguments);r9mQueue();return r}}
try{new MutationObserver(r9mQueue).observe(document.getElementById('page')||document.body,{childList:true,subtree:true})}catch(e){}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-r9m-all]');if(!b||view!=='orders')return;e.preventDefault();
 const s=ofbState('orders');s.mine=false;if(typeof orderSelection!=='undefined'&&orderSelection.clear)orderSelection.clear();ofbApply('orders')});
