/* ops-asof21.js — v1.10.21 · the UAT seed reads as of a recent day (asked 9 Dec 2026: "ปรับ Mockup date เป็น ณ วันที่ 9 Dec แทน เพื่อให้สมจริง"
   — so the "ข้อมูลคลังเก่า 16 วัน" bar does not show).
   The demo files are as of Monday 23 Nov 2026. Supply weeks start on Monday and AS OF snaps to a Monday, so the data moves by whole weeks:
   +14 days → Monday 7 Dec 2026 (load 9 Dec − 7 Dec = 2 days ≤ the 2-day limit, no bar). Every date of the Supply files moves (sales weeks · PO order /
   ETA / receipt · lots mfg / exp · CN · consignment counts) so Run Rate · DOC · ของหมด · lot age read exactly as before, 14 days later. Quota months stay.
   The Ops lots of the UAT seed (db.lots · FEFO · WMS) move by the same 14 days once (db.asof21), so a lot shows one expiry on both sides.
   The Integrated demo and every test run (UAT_HEADLESS / SupUAT) stay on 23 Nov — the anchors do not change. Loaded last. */
const DEMO_SHIFT=14;
function d21On(){return typeof db!=='undefined'&&!!db&&!!db.uatSku&&db.dataset!=='integrated'&&!window.UAT_HEADLESS&&!window.SupUAT}
if(window.Supply){Supply.baseShift=()=>d21On()?DEMO_SHIFT:0;
 const d21Key=Supply.feedKey;Supply.feedKey=function(){return(d21Key?d21Key():'')+'|sh:'+Supply.baseShift()}}
/** the UAT seed's Ops lots follow the Supply files (once per data set) */
function d21Lots(){if(!d21On()||db.asof21)return false;const mv=v=>{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}/.test(v))return v;const d=new Date(v.slice(0,10)+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+DEMO_SHIFT);return d.toISOString().slice(0,10)+v.slice(10)};
 (db.lots||[]).forEach(l=>{if(!l||!l.opening)return;l.expiry=mv(l.expiry);if(l.mfg)l.mfg=mv(l.mfg)});
 const w=db.wmsSnapshot;if(w){if(typeof w.version==='string')w.version=w.version.replace(/UAT-(\d{4}-\d{2}-\d{2})/,(m,x)=>'UAT-'+mv(x));(w.rows||[]).forEach(r=>{if(r&&+r.shelfDays>0)r.shelfDays+=DEMO_SHIFT})}
 db.asof21=true;try{persist()}catch(e){}return true}
if(typeof uskRun==='function'){const d21Run=uskRun;uskRun=function(){const r=d21Run.apply(this,arguments);try{d21Lots()}catch(e){console.warn('asof21',e)}return r}}
try{d21Lots()}catch(e){console.warn('asof21',e)}
