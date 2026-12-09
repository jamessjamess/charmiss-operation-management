/* ops-save24.js — v1.10.24 · with ops-store24.js: a save of this tab that did not fit is not "another tab's change" · a banner when the demo
   cannot be saved at all · a data set without sample orders gets them (once) — at sign-in, after a reset, or at the first click. Loaded last. */
Object.assign(dict.th,{sv24Fail:'⚠ บันทึกข้อมูลสาธิตลงเบราว์เซอร์ไม่ได้ — พื้นที่เก็บข้อมูลของเบราว์เซอร์เต็ม (ใช้อยู่ {u} จากประมาณ 5 ล้านตัวอักษร · มากสุด: {top}) · ใช้งานต่อได้ แต่สิ่งที่ทำจะหายเมื่อโหลดหน้าใหม่ · แก้: เปิดผ่าน http://localhost:8782 หรือลบข้อมูลเว็บของไฟล์ที่ไม่ใช้',
 sv24Packed:'บันทึกแบบบีบอัด (พื้นที่เบราว์เซอร์ใกล้เต็ม)'});
Object.assign(dict.en,{sv24Fail:'⚠ The demo cannot be saved in this browser — its storage is full ({u} of about 5 million characters in use · largest: {top}) · you can keep working, but a reload loses the changes · fix: open it through http://localhost:8782 or clear the site data of files you no longer use',
 sv24Packed:'Saved compressed (browser storage nearly full)'});
/* 1 · fresh = no other tab wrote since this tab last read or wrote — a save of ours that failed leaves the stored copy as we knew it */
opsFresh=function(){if(opsStale)return false;let raw=null;try{raw=localStorage.getItem(OpsStore.KEY)}catch(e){return true}
 if(raw==null||raw===OpsStore.known)return true;
 let saved=null;try{saved=JSON.parse(OpsStore.isPacked(raw)?OpsStore.unpack(raw):raw)}catch(e){}
 const ok=!saved||Number(saved.opsRevision||0)===Number(db.opsRevision||0);if(ok)OpsStore.known=raw;return ok};
/* 2 · a banner when even the compressed copy does not fit · a small note in the demo box while saving compressed */
function sv24Num(n){return n>=1e6?(n/1e6).toFixed(1)+' M':Math.round(n/1e3)+' K'}
function sv24Banner(){const c=document.querySelector('.content');if(!c)return;const old=document.getElementById('sv24Banner');
 if(!OpsStore.fail){if(old)old.remove();return}if(old)return;const u=OpsStore.usage();
 c.insertAdjacentHTML('afterbegin',`<div class="banner warn" id="sv24Banner" role="alert">${esc(tp('sv24Fail',{u:sv24Num(u.total),top:u.top.slice(0,3).map(([k,n])=>k+' '+sv24Num(n)).join(' · ')}))}</div>`)}
const sv24Bind=bind;bind=function(){sv24Bind.apply(this,arguments);try{sv24Banner();
 const a=document.querySelector('[data-smp-add]');if(a&&OpsStore.packed&&!OpsStore.fail&&!document.querySelector('.sv24-note'))a.insertAdjacentHTML('afterend',`<small class="sv24-note">${esc(t('sv24Packed'))}</small>`)}catch(e){}};
let sv24Obs=null,sv24Raf=0;   // some pages draw their list after bind() — while saving fails, put the banner back after every redraw
OpsStore.onFail=()=>{try{sv24Banner()}catch(e){}if(!sv24Obs&&window.MutationObserver){sv24Obs=new MutationObserver(()=>{if(sv24Raf)return;sv24Raf=requestAnimationFrame(()=>{sv24Raf=0;if(!OpsStore.fail){sv24Obs.disconnect();sv24Obs=null;try{sv24Banner()}catch(e){}return}if(!document.getElementById('sv24Banner'))try{sv24Banner()}catch(e){}})});sv24Obs.observe(document.getElementById('app')||document.body,{childList:true,subtree:true})}};
/* 3 · no sample orders on this data set → build them once (the sign-in build can be skipped by an old flag; a failed save used to block it) */
let sv24Busy=false;
function sv24Tests(){let m=null;try{m=sessionStorage.getItem('uat.headless')}catch(e){}return!!(window.UAT_HEADLESS||window.SupUAT||m)}
function sv24Ensure(tries){if(sv24Busy||!session||!db||sv24Tests()||db.smpFix11024)return;
 if((typeof dmoAutoBusy!=='undefined'&&dmoAutoBusy)||(typeof ol20Busy!=='undefined'&&ol20Busy)||(typeof ol22Busy!=='undefined'&&ol22Busy)||(typeof smvBusy!=='undefined'&&smvBusy)){if((tries||0)<30)setTimeout(()=>sv24Ensure((tries||0)+1),500);return}
 if(smpOrders().length){db.smpFix11024=true;return}
 if(opsCheck())return;   // another tab really saved: ops-smp22.js asks for a reload
 sv24Busy=true;
 Promise.resolve(window.Supply&&Supply.ensureData?Supply.ensureData():null).then(()=>{if(!session||!db||db.smpFix11024||sv24Tests()||smpOrders().length)return;
  const r=smpBuild();db.smpFix11024=db.dmoAutoDone=true;persist();if(r&&r.ok){render();toast(tp('dmoAuto',{n:r.n}))}})
  .catch(e=>console.warn('sv24',e)).finally(()=>{sv24Busy=false})}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#login'))setTimeout(()=>{try{sv24Ensure(0)}catch(x){}},1200)});
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,e=>{if(e.isTrusted&&session&&db&&!db.smpFix11024)setTimeout(()=>{try{sv24Ensure(0)}catch(x){}},900)},true));
if(typeof RS23_PENDING!=='undefined'&&RS23_PENDING)setTimeout(()=>{try{sv24Ensure(0)}catch(x){}},4000);
