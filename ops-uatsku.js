/* v1.10.11 — ONE SKU set for the UAT demo: the stock page and the Quota page show the same SKUs, names and warehouse stock.
   James (8 ธ.ค. 2026): "อยากให้ การจัดการสต็อกสินค้า (คลังสินค้าและฝากขาย) และ การจัดการ Quota มี ความสอดคล้องกัน".
   Before: the stock page read the Supply demo (120 SKUs, 5-digit codes) while the Quota page read the Ops UAT seed (6 SKUs + the
   40 made-up SKUs of ops-seed46.js, 1.10.8). Now the UAT seed takes its products and WH lots from data/uat-sku.js (= sku_master.csv
   + stock_lot.csv WH, made by tools/make_uat_sku.py) — the same as the Integrated demo, but the UAT accounts (p1 … ec-*) stay:
   1 · the 6 Ops demo SKUs → their Supply codes (SUP_SKU_ALIAS, the Integrated map) · a db from 1.10.8–1.10.10 also moves its 40 made-up SKUs
   2 · products = the 120 Supply SKUs · lots = the Supply WH lots · WMS = those lots
   3 · quota on most SKUs, mixed so the Quota page shows every case: fits the stock · above the stock · stock ready with no quota yet
   UAT dataset only, once (db.uatSku) — the Integrated demo is never touched. Loaded last (after data/uat-sku.js). */
const USK_OLD46=[11022,11023,11024,11025,11026,32161,32162,32163,32164,32165,16311,16312,16313,16314,16315,51002,51003,51004,51005,51006,
 12071,12072,12073,12074,12075,16161,16162,16163,16164,16165,21001,21002,21003,21004,21005,41001,41002,41003,41004,41005].map(String);
/* a made-up series → a Supply category digit (FD 1 · LP 2 · CH 3 · EY 4 · PW 5 · SK 6) so an old order line lands on a similar product */
const USK_CAT={'1102':'1','3216':'2','1631':'3','5100':'6','1207':'1','1616':'2','2100':'2','4100':'4'};
/* where each pool's quota sits: MT · TT · ECOM by account share · MARCOM/KOL = KOL + Affiliate non-sale rows */
const USK_SPLIT={MT:[['p1',.5],['p2',.3],['p6',.2]],TT:[['p3',.6],['p4',.4]],ECOM:[['p5',.4],['ec-shopee',.3],['ec-lazada',.3]],KOL:[['kol',.7],['affiliate',.3]]};
const USK_POOL={MT:.45,TT:.25,ECOM:.22,KOL:.08};

function uskPending(){try{return sessionStorage.getItem('ops.pendingDataset')}catch(e){return null}}
function uskRun(){
 if(typeof UAT_SKU==='undefined'||!db||!Array.isArray(db.productMaster)||db.uatSku||uskPending()==='integrated'||(typeof supDataset==='function'&&supDataset()!=='uat'))return 0;
 const now=Date.now(),U=UAT_SKU,al=Object.assign({},SUP_SKU_ALIAS);
 /* 1 · ids → Supply codes, each as a whole JSON string (the supIntegrate rule: record ids that only contain a code keep their name) */
 if(db.seed46){
  const taken=new Set(Object.values(al)),cand=U.m.filter(r=>r[8]!=='Discontinue'&&!taken.has(r[0])).map(r=>r[0]);
  USK_OLD46.forEach(c=>{const cat=USK_CAT[c.slice(0,4)];let i=cand.findIndex(s=>s[1]===cat);if(i<0)i=0;if(i<cand.length){al[c]=cand[i];cand.splice(i,1)}});
  db.allocations=(db.allocations||[]).filter(a=>!String(a.id).startsWith('AL-S46-'));
  db.nonsaleQuota=(db.nonsaleQuota||[]).filter(q=>!String(q.id).startsWith('NQ-S46-'));
  delete db.seed46}
 let s=JSON.stringify(db);Object.entries(al).forEach(([a,b])=>{s=s.split('"'+a+'"').join('"'+b+'"')});db=JSON.parse(s);
 /* 2 · products · WH lots · WMS = the Supply demo on its snapshot date */
 const wh={},cost={};U.lots.forEach(l=>{wh[l[0]]=(wh[l[0]]||0)+l[2]});U.m.forEach(r=>{cost[r[0]]=r[5]});
 db.productMaster=U.m.map(([sku,name,brand,category,uom,c,price,shelf,status])=>({sku,name,unit:uom||'pcs',price,barcode:sku,erpSku:'ERP-SKU-'+sku,
  safety:Math.round((wh[sku]||0)*0.05/10)*10,active:status!=='Discontinue',shelfDays:Math.round(shelf*30.4),brand,category,status}));
 db.lots=U.lots.map(([sku,lot,qty,mfg,exp])=>({id:'LOT-'+sku+'-'+lot,sku,lot,expiry:exp,qty,cost:cost[sku]||0,grade:'A',opening:true,mfg}));
 if(typeof supWmsFromLots==='function'){supWmsFromLots();Object.assign(db.wmsSnapshot,{source:'WMS DEMO',version:'UAT-'+U.asOf})}
 /* 3a · the quota the 6 old SKUs carried was sized for the old stock: keep each SKU's active total within 80% of what it can allocate */
 const cap=sku=>{const m=db.productMaster.find(p=>p.sku===sku);return m?Math.max(0,(wh[sku]||0)-m.safety):0};
 [...new Set((db.allocations||[]).map(a=>a.sku))].forEach(sku=>{const act=db.allocations.filter(a=>a.sku===sku&&['submitted','approved'].includes(a.status)&&a.qty>200),
  sum=act.reduce((x,a)=>x+a.qty,0),lim=Math.floor(cap(sku)*0.8);if(sum>lim&&sum>0){const f=lim/sum;act.forEach(a=>{a.qty=Math.max(10,Math.floor(a.qty*f/10)*10)})}});
 /* 3b · quota on most SKUs: every 10th SKU with stock has none yet · every 9th is above the stock · the rest fit (45–84% of the stock ready) */
 const hm=typeof cr7HoldMonth==='function'?cr7HoldMonth():new Date().toISOString().slice(0,7),acc=id=>(db.partners||[]).some(p=>p.id===id);
 const has=new Set((db.allocations||[]).filter(a=>['submitted','approved'].includes(a.status)).map(a=>a.sku));
 db.allocations=db.allocations||[];db.nonsaleQuota=db.nonsaleQuota||[];let na=0,nn=0,qs=0;
 const r10=v=>Math.round(v/10)*10;
 db.productMaster.filter(m=>m.active!==false).map(m=>m.sku).sort().forEach((sku,i)=>{
  if(has.has(sku)||i%10===3)return;let st=0;try{st=Math.round(Number(workPhysicalAvailable(sku))||0)}catch(e){}if(st<=0)return;
  const tot=r10(st*(i%9===4?1.12+(i%4)*0.06:0.45+((i*37)%40)/100));if(tot<=0)return;qs++;
  const P={MT:tot*USK_POOL.MT,TT:tot*USK_POOL.TT,ECOM:tot*USK_POOL.ECOM,KOL:i%2===0?tot*USK_POOL.KOL:0};if(!P.KOL)P.ECOM+=tot*USK_POOL.KOL;
  Object.entries(P).forEach(([ch,q])=>{q=r10(q);if(!(q>0))return;let left=q;
   USK_SPLIT[ch].forEach(([id,f],j,A)=>{const v=j===A.length-1?left:r10(q*f);left-=v;if(!(v>0))return;
    if(ch==='KOL'){nn++;db.nonsaleQuota.push({id:'NQ-USK-'+String(nn).padStart(3,'0'),type:id,sku,qty:v,month:hm,status:'approved',by:'seed',byRole:'admin',at:now,note:'UAT seed · Supply SKUs'})}
    else if(acc(id)){na++;db.allocations.push({id:'AL-USK-'+String(na).padStart(3,'0'),sku,partner:id,qty:v,status:'approved',erp:'synced',note:'UAT seed · Supply SKUs',time:now-(i+1)*60000})}})})});
 db.skuAlias=Object.assign({},SUP_SKU_ALIAS);   /* crSku('16160') → 72004: the demo defaults follow the new codes */
 db.uatSku={at:now,asOf:U.asOf,skus:db.productMaster.length,quotaSkus:qs,allocations:na,nonsale:nn};
 if(typeof seedProducts!=='undefined'){seedProducts.splice(0,seedProducts.length);if(typeof opsSyncProducts==='function')opsSyncProducts()}
 if(typeof q8M!=='undefined')q8M=null;
 return 1}
try{if(uskRun())persist()}catch(e){console.error(e)}
/* v1.10.13 — 30 demo product names were copies of another SKU's name (71001 · 71005 · 71009 were all "Charmiss Airy Cushion 02 Coral");
   tools/generate_mock.py now takes the next free shade, so all 120 names differ. A demo saved before keeps its own product list:
   rename those 30 there too, only where the saved name is still the old copy (a name changed in จัดการข้อมูล stays). Both datasets. */
const USK_REN={"71005":"Charmiss Airy Cushion 02 Coral","71006":"Charmiss Glow Skin Foundation 08 Cherry","71007":"Charmiss Matte Cover Cushion 02 Coral","71008":"Charmiss Serum Foundation 08 Cherry","71009":"Charmiss Airy Cushion 02 Coral","71010":"Charmiss Glow Skin Foundation 08 Cherry","72005":"Charmiss Glowy Lip Tint N4 Honey","72006":"Charmiss Velvet Matte Lip 06 Brick","72007":"Charmiss Juicy Lip Gloss N4 Honey","72008":"Charmiss Lip & Cheek Tint 06 Brick","72009":"Charmiss Glowy Lip Tint N4 Honey","72010":"Charmiss Velvet Matte Lip 06 Brick","72011":"Charmiss Juicy Lip Gloss N4 Honey","72012":"Charmiss Lip & Cheek Tint 06 Brick","74005":"Charmiss Slim Brow Pencil N4 Honey","74006":"Charmiss Waterproof Liner 06 Brick","73007":"Charmiss Crystal Blush 06 Brick","73008":"Charmiss Cream Blush N4 Honey","81005":"Charmiss Pro Airy Cushion N3 Sand","81006":"Charmiss Pro Glow Skin Foundation 05 Peach","81007":"Charmiss Pro Matte Cover Cushion N3 Sand","81008":"Charmiss Pro Serum Foundation 05 Peach","84005":"Charmiss Pro Slim Brow Pencil N3 Sand","62005":"Tofu Skincare Glowy Lip Tint N4 Honey","62006":"Tofu Skincare Velvet Matte Lip 06 Brick","92005":"Juicy Bloom Glowy Lip Tint 01 Rose","92006":"Juicy Bloom Velvet Matte Lip 07 Mauve","92007":"Juicy Bloom Juicy Lip Gloss 01 Rose","92008":"Juicy Bloom Lip & Cheek Tint 07 Mauve","94005":"Juicy Bloom Slim Brow Pencil 03 Nude"};
function uskRename(){
 if(typeof UAT_SKU==='undefined'||!db||!Array.isArray(db.productMaster))return 0;
 const nm={};UAT_SKU.m.forEach(r=>{nm[r[0]]=r[1]});let n=0;
 db.productMaster.forEach(p=>{const o=USK_REN[p.sku];if(o&&p.name===o&&nm[p.sku]&&nm[p.sku]!==o){p.name=nm[p.sku];n++}});
 if(n){if(typeof seedProducts!=='undefined'&&typeof opsSyncProducts==='function')opsSyncProducts();if(typeof q8M!=='undefined')q8M=null}
 return n}
try{if(uskRename())persist()}catch(e){console.error(e)}
/* the Integrated build drops the quota this seed made (its own quota comes from the Integrated rules) */
if(typeof supIntegrate==='function'){const uskInt=supIntegrate;supIntegrate=function(raw){if(db){
 db.allocations=(db.allocations||[]).filter(a=>!/^AL-(USK|S46)-/.test(String(a.id)));db.nonsaleQuota=(db.nonsaleQuota||[]).filter(q=>!/^NQ-(USK|S46)-/.test(String(q.id)));
 delete db.uatSku;delete db.seed46}return uskInt(raw)}}
