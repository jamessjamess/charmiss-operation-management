/* ops-odraw28.js — v1.10.28 · the order drawer reads top-down: status → items → Quota → documents → the work buttons at the bottom · 60% wide
   (asked 10 Dec 2026: "อยากให้ปรับ หรือ เรียง UXUI ให้ถูกต้อง ก่อนจะ กดสร้าง Draft IV หรือ SO ควรจะต้องเห็นรายการก่อนและปุ่ม สร้างควรอยู่ท้ายล่างสุด" ·
   "ขยายความกว้างเป็น 60% ของจอด้วยดีไหม").
   · "ตอนนี้" keeps the status (stage · time · whose turn · flags) and says where the button is; the document (TRCLOUD lines) and
     "Quota ของออเดอร์นี้" follow right after it, then "ชุดเอกสาร".
   · The next-step buttons (สร้าง Draft IV / SO · ตรวจและออก IV · ขอยกเลิก · เปิดหน้ารายละเอียดเต็ม …) sit in a bar at the bottom of the drawer,
     the main one last on the right — every stage, so the buttons are always in one place. Same buttons, same handlers (moved, not copied).
   · The order drawer is 60% of the page like the stock drawers of 1.10.18 (never under 720px · full screen on a phone).
   Layout only — runs after the drawer opens (cr6DwOpen), so cr6OrderHTML and the full order page (ops-doc.js) are unchanged. Loaded after ops-trdoc26.js. */
Object.assign(dict.th,{od28Next:'งานถัดไป',od28Hint:'ตรวจรายการด้านล่างก่อน แล้วกดปุ่มท้ายแผง'});
Object.assign(dict.en,{od28Next:'Next step',od28Hint:'Check the items below first, then use the button at the bottom'});
function od28Lay(){const w=document.getElementById('cr6Drawer'),panel=w&&w.querySelector('.cr6-dw-panel'),body=w&&w.querySelector('.cr6-dw-body');if(!panel||!body)return;
 panel.querySelectorAll(':scope > .od28-foot').forEach(x=>x.remove());
 const now=body.querySelector(':scope > [data-jn-now]');if(!now)return;
 /* 1 · items first: the document, then this order's Quota, right after "ตอนนี้" (ชุดเอกสาร moves below them) */
 const jd=body.querySelector(':scope > section.jd'),q=body.querySelector(':scope > [data-cr7-quota]'),qh=q&&q.previousElementSibling&&q.previousElementSibling.tagName==='H3'?q.previousElementSibling:null;
 let at=now;[jd,qh,q].filter(Boolean).forEach(el=>{at.after(el);at=el});
 /* 2 · the work buttons → the bar at the bottom of the drawer */
 const acts=now.querySelector('.cr6-acts');if(!acts||!acts.children.length)return;const h=acts.previousElementSibling&&acts.previousElementSibling.classList.contains('jn-h')?acts.previousElementSibling:null;
 const main=acts.querySelector('button.primary')||null;
 const foot=document.createElement('div');foot.className='od28-foot';foot.setAttribute('data-od28-foot','');foot.innerHTML=`<span class="od28-lbl">${t('od28Next')}</span>`;foot.appendChild(acts);panel.appendChild(foot);if(h)h.remove();
 if(main)now.insertAdjacentHTML('beforeend',`<p class="od28-hint" data-od28-hint>↓ ${esc(t('od28Hint'))} · <b>${esc(main.textContent.trim())}</b></p>`)}
const od28Open=cr6DwOpen;cr6DwOpen=function(o){const r=od28Open.apply(this,arguments);const w=document.getElementById('cr6Drawer');if(!w)return r;const isO=String((o&&o.key)||'').startsWith('order:');
 w.classList.toggle('ord-wide',isO);if(isO){try{od28Lay()}catch(e){console.warn('od28',e)}}else w.querySelectorAll('.od28-foot').forEach(x=>x.remove());return r};
