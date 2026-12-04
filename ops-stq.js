/* ops-stq.js — v1.9.9 · menu: one group "สต็อกและ Quota" = จัดการสต็อก · Quota · ตรวจนับไม่ตรง (asked 4 Dec 2026)
   The Quota group (one page) and งาน Supply (จัดการสต็อก · ตรวจนับไม่ตรง) are one module now, in the order stock → quota → count, between
   Order to Cash and การวางแผน. Pages, rights and addresses do not change: a role that may open Quota only sees the group with Quota alone. */
Object.assign(dict.th,{navSWork:'สต็อกและ Quota'});Object.assign(dict.en,{navSWork:'STOCK & QUOTA'});
if(typeof CR6_GROUP_EN!=='undefined')CR6_GROUP_EN.swork='STOCK & QUOTA';
(()=>{const sw=CR4_NAV.find(g=>g[0]==='swork');if(!sw)return;const vs=sw[2].filter(v=>v!=='allocation'),i=vs.indexOf('sqStock');vs.splice(i<0?0:i+1,0,'allocation');sw[2].splice(0,sw[2].length,...vs);
 const q=CR4_NAV.findIndex(g=>g[0]==='quota');if(q>=0)CR4_NAV.splice(q,1)})();
