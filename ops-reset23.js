/* ops-reset23.js — v1.10.23 · after "เริ่มชุดสาธิตใหม่" the sample orders are built at once (asked 9 Dec 2026: "เช็ค Bug หน่อย รายการมาไม่ครบเลย").
   Why it broke: the reset reloads the page and signs the same user back in without the sign-in click (supResumeAfterReset). The samples were
   built only by that click (ops-demo.js dmoAuto) or by the first real click afterwards — until then the orders list showed the 7 seed orders of พ.ย.
   Now: once the reset has finished, the same build as a sign-in runs (UAT seed → รอบแผน ธ.ค. · รับออเดอร์ 26 · the other stages and ยกเลิก 10 each).
   Not in the test runs (UAT_HEADLESS / SupUAT, or the fixture build, which marks its tab with sessionStorage uat.headless). Loaded last. */
const RS23_PENDING=(()=>{try{return sessionStorage.getItem('ops.pendingDataset')}catch(e){return null}})();
function rs23Tests(){let m=null;try{m=sessionStorage.getItem('uat.headless')}catch(e){}return!!(window.UAT_HEADLESS||window.SupUAT||m)}
function rs23Run(tries){if(!RS23_PENDING||rs23Tests())return;
 const ready=!!session&&!!db&&(RS23_PENDING!=='integrated'||db.dataset==='integrated');   // the Integrated demo is applied after the Supply tables load
 if(!ready){if((tries||0)<60)setTimeout(()=>rs23Run((tries||0)+1),500);return}
 try{dmoAuto()}catch(e){console.warn('rs23',e)}}
if(RS23_PENDING){const go=()=>setTimeout(()=>rs23Run(0),300);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go,{once:true});else go()}
