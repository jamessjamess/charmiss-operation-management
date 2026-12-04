/* ops-pop.js — v1.9.9 · ⓘ opens a pop-up, no box on the page (asked 4 Dec 2026)
   The "วิธีใช้หน้านี้" box no longer sits under the title (it stayed open once opened). Every page shows only the ⓘ next to its title;
   a click opens a dark pop-up bubble under it with the same how-to and notes; a click anywhere else, Esc or another page closes it.
   Nothing is remembered: each page opens with the pop-up closed. */
function popEls(){return{btn:document.querySelector('.content > .pagehead .c5-aboutbtn'),box:document.getElementById('c5About')}}
function popPlace(){const{btn,box}=popEls();if(!btn||!box)return;const row=btn.closest('.c5-h1row')||btn.parentElement;
 if(box.parentElement!==row){row.appendChild(box)}row.classList.add('hp-row');box.classList.add('hp-pop');box.setAttribute('role','dialog');box.setAttribute('aria-label',t('c5About'));
 const rb=row.getBoundingClientRect(),bb=btn.getBoundingClientRect(),w=Math.min(460,innerWidth-24);
 let x=bb.left-rb.left+bb.width/2-28;const maxX=innerWidth-12-w-rb.left;x=Math.max(Math.min(x,maxX),-rb.left+12);
 box.style.setProperty('--hp-x',x+'px');box.style.setProperty('--hp-w',w+'px');box.style.setProperty('--hp-ax',Math.max(14,bb.left-rb.left+bb.width/2-x-7)+'px');
 box.style.top=(bb.bottom-rb.top+10)+'px'}
function popSet(open){const{btn,box}=popEls();if(!btn||!box)return;if(open)popPlace();box.hidden=!open||!box.textContent.trim();btn.setAttribute('aria-expanded',String(!box.hidden))}
/* every render: closed, in place */
const popRender=render;render=function(){const r=popRender.apply(this,arguments);try{popPlace();popSet(false)}catch(e){}return r};
if(window.Supply){const popAr=Supply.afterRender;Supply.afterRender=function(){const r=popAr?popAr.apply(this,arguments):undefined;try{popPlace();popSet(false)}catch(e){}return r}}
/* the ⓘ toggles · outside click / Esc closes (runs before the CR-05 handler, which would remember the state) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.content > .pagehead .c5-aboutbtn');
 if(b){e.preventDefault();e.stopImmediatePropagation();const{box}=popEls();popSet(!!(box&&box.hidden));return}
 const{box}=popEls();if(box&&!box.hidden&&!e.target.closest('#c5About'))popSet(false)},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const{box,btn}=popEls();if(box&&!box.hidden){popSet(false);btn&&btn.focus()}}});
addEventListener('resize',()=>{const{box}=popEls();if(box&&!box.hidden)popPlace()});
