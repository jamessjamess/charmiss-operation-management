# การจัดการ Quota (quota-live) · v1.11.27
หน้า Quota หน้าเดียวของระบบ: ภาพรวม · Stock · ชุดจัดสรร · เกณฑ์อายุ · เปิดจากเมนู Prototype (แสดงใน iframe ข้างเมนู · `?sku=` เปิดราย SKU) หรือเปิด `index.html` ได้เลย (ไม่ต้องมี Server)
หน้า **ข้อมูล Quota** = ไฟล์เดียวกัน `index.html?page=data` (`&tab=sync|prod|zone|plan|map|user`) · เมนู จัดการข้อมูล ของ Prototype

| ไฟล์ | หน้าที่ |
|---|---|
| `name.js` | ชื่อหน้าที่เดียว (Title · H1 · เมนู Prototype) |
| `rules.js` | กฎคำนวณล้วน ใช้บน Node ได้ (`require('./rules.js')`) |
| `api.js` | จุดเดียวที่อ่าน / เขียนข้อมูล · โหมด `mock` (IndexedDB ในเบราว์เซอร์) และ `live` |
| `app.js` · `stock.js` · `data.js` | หน้าจอ Quota · แท็บ Stock · หน้า ข้อมูล Quota |
| `portal-mock.js` | Portal จำลองของโหมด `mock` (เลือกกรณีจาก `ข้อมูลจำลอง ▾`) |
| `xlsx.js` · `style.css` | อ่าน / เขียน .xlsx .csv · หน้าตา |
| `local/` | เกณฑ์และผลเทสต์จากข้อมูลจริง **ห้ามขึ้น Repo** (กันไว้ใน `.gitignore`) · ไม่มีโฟลเดอร์นี้ = ใช้เกณฑ์สมมติ |

## ต่อของจริง (Dev)
แก้ `index.html` บรรทัด `<html data-mode="live" data-api="/api">` · ทุกเส้นรับส่ง JSON ตาม CR v1.11.22 ส่วน H2 ที่แก้โดย CR v1.11.24 v1.11.26 และ v1.11.27 หัวข้อ `ผลต่อ Dev` · ผิดพลาดตอบ `{message, code, data}` พร้อม HTTP status · รูปแบบ JSON ดูจากเส้นเดียวกันใน `api.js` (`GET` `POST` `PUT` `DEL`)

เส้นที่เพิ่มจาก H2: `GET /allocations` · `GET /quota?as_of=&ship_date=` · `GET /alloc-sets/start?as_of=` · `POST /alloc-sets/{id}/export` `import` `return` `seen` · `GET /alloc-sets/{id}/lots` · `POST /imports/{id}/check` · `POST /criteria/override` · `GET·PUT /settings/roles` · `GET /audit` · ทิ้งชุดร่าง = `PUT /alloc-sets/{id}` `{discard:true}` · ตัด `/cycles` `/settings/cycle` `/confirm-pool`

v1.11.27: `GET /sync` (`?brief=1` = เวลาข้อมูลและรุ่นข้อมูล ทุก Role เรียกได้ หน้าเว็บถามทุก 60 วินาที) · `POST /sync/run` · `POST /sync/{id}/accept` `reject` · `POST /sync/rollback` `{data:'D1'|'D6'}` · `GET /stock?batch=` · `GET /stock/{sku}` · `GET·PUT /products` (แทน `/settings/sku-alias` และ `/imports/products` · รหัสซ้ำ = 422 `dup`) · `GET /plan` · ตัด `GET /imports` และ `/imports/{id}/rollback`

| ตาราง | v1.11.27 |
|---|---|
| `sync_runs` | ใหม่ · ข้อมูล · `batch_id` · `data_as_of` · เริ่ม · จบ · ผล · แถว · สาเหตุ |
| `stock_batches` | เก็บ 30 รอบ |
| `stock_lots` | เพิ่ม `zone` และจำนวนของทุก Zone |
| `zones` | เพิ่ม `condition` · `in_quota` |
| `products` | เพิ่ม `codes_711` (หลายรหัส · รหัสเดียวอยู่ได้ SKU เดียว) |

- งานตามเวลา 08:00 / 16:00 อยู่ฝั่ง Server: Portal → ตารางพัก → ตรวจ (`R.syncCheck` ใน `rules.js`) → ผ่าน = สลับทั้งชุดใน Transaction เดียว (D1 กับ D2 พร้อมกัน) · Key ของ Portal เก็บฝั่ง Server สิทธิ์อ่านอย่างเดียว · ไม่ผ่าน = แจ้ง Admin Officer และ Dev
- View ใน Portal 3 ตัว (Stock · Location · ยอดใช้ไป) ชื่อคอลัมน์ตาม `R.VIEWS` · ทุกแถวมี `batch_id` `data_as_of` · Portal แจ้งจำนวนแถวมาด้วย
- เวลารอบ ลองใหม่ เกณฑ์ 30% และ 1% อยู่ที่ `R.SYNC` ที่เดียว

- ไฟล์นำเข้าอ่านในเบราว์เซอร์ แล้วส่งเป็นแถว JSON · Server ต้องตรวจซ้ำ
- แก้ชุดส่ง `rev` ทุกครั้ง · ไม่ตรง = 409 `stale` · code อื่นที่หน้าใช้: `zones` `old-stock` `changed` `own` `forbidden` `cell-busy` `draft` `blank` `choose` `same` `set`
- ช่องที่แก้ส่งเป็น `{sku, pool, val}` ว่าง = 0 · คืนค่าเดิมส่ง `{sku, pool, reset:true}` · เก็บเฉพาะช่องที่แก้ ช่องอื่นตามเลขปัจจุบันเสมอ
- `mock` เลือก Role ได้เอง จึงไม่ใช่การป้องกันข้อมูล · ห้ามเปิดให้ทีมใช้กับข้อมูลจริงก่อนมี Login

## วิธีคิดที่ CR ไม่ได้ระบุ (แก้ได้)
- Balance รวม = ของใน Zone ที่ขายได้และมีวันหมดอายุ · Lot ที่หมดอายุแล้วส่งไม่ได้ทุกช่องทาง
- คงเหลือ = อนุมัติสะสม − ใช้ไปสะสม (`quota` · `base`) ไม่แยกเดือน · ข้อมูลรุ่นแยกรอบเดือนแปลงให้เองตอนเปิดครั้งแรก เก็บของเดิมไว้ที่ `before-v3` (ข้อมูลจาก v1.11.24–25 อยู่ที่ `before-v4` · v1.11.26 อยู่ที่ `before-v5`)
- อนุมัติหลังวันที่เลือกไว้ → `จัดสรร ณ` = วันที่อนุมัติ · ดูย้อนหลังได้ 120 ครั้งล่าสุด ยกเว้นราย Lot (ดูได้เฉพาะ ล่าสุด)
- รหัส 7-11 ที่ยังไม่มีคู่ นับให้ 7-11 เท่านั้น · ปัจจุบันติดลบและไม่ได้แก้ แสดงเลขจริง แต่ตอนแบ่ง Lot คิดเป็น 0
- CEO อนุมัติแทนได้รวมก้อน 🔒 · 1 คนมีร่างได้ 1 ชุด (ชุดที่ถูกส่งกลับไม่นับ) · ช่องที่รออนุมัติแก้ซ้ำไม่ได้ (SKU × ก้อน)
- `ลดให้พอดีกับของ` ใน Step ④ ลดเฉพาะ SKU ที่แก้ไว้แล้ว และไม่แตะก้อน 🔒
- ข้อมูลที่ Portal ตัดยอดก่อนรอบไม่เกิน 120 นาที นับเป็นของรอบนั้น (`R.SYNC.early`) · Zone ที่ยังไม่ตั้งสภาพและไม่เข้ากฎชื่อ Zone = `ยังไม่ระบุสภาพ`
- ก้อนมาจาก `pools` ที่เดียว (`group` = หัวกลุ่มเมื่อแยกร้าน) ไม่ล็อกที่ 6 ก้อน

ค่าที่รอยืนยัน 8 ข้ออยู่ท้าย CR · เปลี่ยนได้ที่แท็บ เกณฑ์อายุ และหน้า ข้อมูล Quota

## OI
1. Quota ในหน้าออเดอร์ของ Prototype (Submit · ขอยืม Stock · คิวอนุมัติ) ยังเป็นข้อมูลจำลองชุดเดิม ตัวเลขไม่ตรงกับหน้านี้
2. ยังไม่เตือนเมื่อไม่ได้จัดสรรนาน · 3. แผนขายยังนำเข้าเป็นไฟล์ ไม่ได้ดึงจาก Sales Planning · 4. ชุดล่วงหน้าที่อนุมัติแล้วยังไม่มีปุ่มยกเลิก (แก้โดยจัดสรรใหม่)
5. แยก Quota เป็นรายร้าน ต้องสรุปก่อน: คงเหลือของ MT อื่น ๆ และ ECOM แบ่งให้แต่ละร้านอย่างไร · ลำดับหยิบ Lot ของแต่ละร้าน · TRCLOUD แยกร้านได้ครบไหม
6. Quota ควรนับเฉพาะ `สภาพปกติ` ไหม (ตอนนี้ Balance รวม Grade B / C และ Zone ที่ยังไม่ระบุสภาพ ถ้า Zone นั้นนับเข้า Quota)
7. ค่า `สภาพ` ต่อ Zone (Location Setting) มีใน Portal หรือไม่ · 8. Portal ได้ข้อมูล WMS ครบก่อน 08:00 และ 16:00 ไหม วันหยุดมีรอบไหม (ถ้าไม่มี ต้องไม่นับเป็นขาดรอบ)
9. ยอดใช้ไปออกรอบเดียวกับ Stock ได้ไหม (ถ้า Stock ใหม่กว่า Quota ปัจจุบันจะสูงกว่าจริงชั่วคราว)

## เทสต์
`python quota-live/tests/run.py ql1,ql2,ql4,ql5,ql7 --real "ที่อยู่ไฟล์ Prep_Stock.xlsx"` · ไม่มีไฟล์จริง = ข้ามข้อที่ต้องใช้
ภาพ (ข้อมูลสมมติ): `python quota-live/tests/run.py --shots quota-live/tests/shots.json` → `docs/overview-series-1440.png` · `step3-1440.png` · `step5-1440.png` · `stock-age-1440.png` · `stock-condition-1440.png` · `sync-ok-1440.png` · `sync-fail-1440.png`
