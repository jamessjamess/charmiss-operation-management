# Charmiss Operations Management (Charmiss Ops)

เว็บเดียวที่รวม **Commerce Operations** (OMS + Quota · ระบบบันทึก) กับ **Supply Planning** (ระบบวิเคราะห์และวางแผน) ตาม `Document/CR-01`
HTML + CSS + Vanilla JS · static (ไม่มี Backend) · ข้อมูลจำลองทั้งหมด · Deploy แบบ static ได้ (GitHub Pages)

| ฐาน | ที่มา |
|---|---|
| Commerce Operations | ไฟล์ HTML/CSS/JS ของ **Charmiss Operations Prototype 7.0 · Public Version 13** (mockup ที่ deploy อยู่ ไม่มี Source repo) — นำมาแก้ต่อโดยตรง |
| Supply Planning | **Charmiss Supply Chain Dashboard v3.3** (`supply/`) — `supply/calc.js` แก้เฉพาะส่วน Adapter / F5 / F9 / F1 (`// CR-01`) และ CR-03 (`// CR-03` · ฟังก์ชันใหม่ + สวิตช์เลือกวิธีเดิม) |


> **ไฟล์นี้เหลือเฉพาะเรื่องที่ใช้ทำงานต่อ** (24 ธ.ค. 2026): สถานะ · เปิดใช้งาน · เลขเวอร์ชัน · Open issues · การทดสอบ · โครงไฟล์
> รายละเอียดของ CR-01 → 1.11.21 ย้ายไป **`docs/HISTORY.md`** ทั้งหมดโดยไม่ตัดเนื้อหา · ตั้งแต่ 1.11.22 (หน้า การจัดการ Quota) อยู่ใน `quota-live/README.md`
> รายงาน UAT · ภาพหน้าจอ · ผลรันเทสต์ของ CR ที่ปิดแล้ว อยู่ที่โฟลเดอร์ข้าง ๆ **`..\Web Dev - Archive\`** (โครงเดียวกับในโปรเจกต์ · ในเอกสารเขียนเป็น `Web Dev - Archive/…`)

## สถานะ

| CR | เวอร์ชัน | สถานะ | เอกสาร |
|---|---|---|---|
| CR-01 รวม Ops + Supply (Phase A–D) | 1.1.0 | ✅ 25 พ.ย. 2026 | `docs/HISTORY.md` |
| CR-03 Supply Planning Best Practice (3A–3D) | 1.3.1–1.3.4 | ✅ ปิด 25 พ.ย. 2026 | `docs/HISTORY.md` |
| CR-04 หน้าหลัก Command Center + เมนู + รวมปัญหา | 1.4.0 | ✅ ปิด 26 พ.ย. 2026 | `docs/HISTORY.md` |
| CR-05 UX/UI ทั้งระบบ | 1.5.0 | ✅ 26 พ.ย. 2026 | `docs/HISTORY.md` |
| CR-06 เมนูตาม Journey · ชื่อหน้า · Data Management | 1.6.0 | ✅ 26 พ.ย. 2026 | `docs/HISTORY.md` |
| CR-07 OMS ตาม Concept Flow R2 (07-0 · 07a–07k) | 1.7.0–1.7.11 | ✅ ปิด 4 ธ.ค. 2026 · Open issues ด้านล่าง | `docs/HISTORY.md` |
| งานย่อยหลัง CR-07 (ทีละ patch) | 1.8.x–1.9.x | ✅ | ประวัติรุ่นใน `version.js` |
| CR-08 หน้า Quota + ชุดจัดสรร Quota | 1.10.1 | ✅ 4 ธ.ค. 2026 · มี OI | `docs/HISTORY.md` หัวข้อ CR-08 |
| ออเดอร์ตัวอย่างขยับ Stage ได้ (`ops-move.js`) | 1.10.2 | ✅ 4 ธ.ค. 2026 | `version.js` |
| Root Admin ขึ้นตั้งแต่เปิดลิงก์ครั้งแรก (`ops-root.js`) | 1.10.3 | ✅ 5 ธ.ค. 2026 | `version.js` |
| ชื่อหน้าแบบทางการ + ป้าย Phase 2 บนเมนู (`ops-title.js` · Phase 1 = `PH1_VIEWS` 7 หน้า) | 1.10.4 | ✅ 5 ธ.ค. 2026 | `version.js` |
| จัดการข้อมูลเข้า Phase 1 (ยกเว้นนำเข้าข้อมูล) | 1.10.5 | ✅ 5 ธ.ค. 2026 | `version.js` |
| Quota แยก 4 กอง MT · TT · ECOM · MARCOM/KOL (`ops-pool.js`) | 1.10.6 | ✅ 8 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ Quota 4 กอง |
| หน้า Quota แบบ Phase 1: ตั้งต้น · ใช้ไป · คงเหลือ เทียบ Stock · ตัดยอดขายคาด (`ops-q8.js` `Q8_FC=false`) | 1.10.7 | ✅ 8 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ Quota Phase 1 |
| Quota: ตัวกรอง Series + สถานะสินค้า · ชื่อขั้น · ใช้ไป = ล็อก + ใช้แล้ว (Submit = ล็อก ไม่หมดอายุ · `ops-lock.js`) · UAT seed 46 SKU (`ops-seed46.js` · แทนด้วย SKU ของ Supply ใน 1.10.11) | 1.10.8 | ✅ 8 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ Quota 1.10.8 |
| จัดการสต็อก · ใกล้ขาดสต็อก: Proj 2M · ตัดบรรทัด "เลยวันสั่งผลิต" · เรียงวันของหมดใกล้สุดก่อน · หัว DOC อธิบายตัวเอง (`ops-supq.js` · `supply/calc.js` เพิ่ม `proj2All`) | 1.10.9 | ✅ 8 ธ.ค. 2026 | ภาพ `Web Dev - Archive/uat/v1.10/1.10.9/` · Tests phase3A–D · phaseC · phaseD · anchors-new · cr04data · flow · smoke · cr07k 139/139 |
| SKU ของ Supply เป็นเลข 5 หลัก: แบรนด์ (Charmiss 7 · Charmiss Pro 8 · Juicy Bloom 9 · Tofu Skincare 6) + หมวด (FD 1 · LP 2 · CH 3 · EY 4 · PW 5 · SK 6) + ลำดับ 3 หลักเดิม เช่น CM-FD-001 → 71001 · JB-SK-002 → 96002 · แก้ใน `data/*.csv` · `mock-bundle.js` · ตัวอย่างไฟล์ (รวม xlsx — จำนวนเท่าเดิม) · `SUP_SKU_ALIAS` (11021 → 91001 …) · ตัวสร้างข้อมูล `generate_mock.py` · `ops-sku5.js` (โหลดก่อนทุกไฟล์) แปลงรหัสเดิมที่บันทึกในเบราว์เซอร์ครั้งเดียว ไม่ต้องรีเซ็ต · ลิงก์ SKU 360 รู้จักรหัส 5 หลัก (`cr06-flow.js`) · SKU ของ UAT (11021 … 51006) ขึ้นต้น 1–5 ไม่ชนกัน | 1.10.10 | ✅ 8 ธ.ค. 2026 | ภาพ `Web Dev - Archive/uat/v1.10/1.10.10/` · T2 |
| จัดการสต็อก ↔ Quota: SKU ชุดเดียวกัน (UAT seed ใช้ 120 SKU ของ Supply · `data/uat-sku.js` + `ops-uatsku.js` แทน `ops-seed46.js`) · คอลัมน์ Quota คงเหลือ + ปรับ Quota ในหน้าต่าง SKU (`ops-stkq.js`) · ตัดข้อความไม่จำเป็นบนหน้าจัดการสต็อก · แปลงรหัสเก่าใน IndexedDB ด้วย | 1.10.11 | ✅ 8 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ จัดการสต็อก ↔ Quota 1.10.11 |
| จัดการสต็อก: ตัวกรอง **Series** (ตามแบรนด์) · ทุก tab แสดง **ชื่อสินค้า + SKU · แบรนด์** · คอลัมน์ **สถานะสินค้า** และ **Priority** แยกกัน (tab ทั้งหมดใช้ Priority สูงสุดของงานที่ค้าง) · หัวตารางตัวเลขตัดบรรทัดได้ ทุก tab พอดี 1440 · ทดสอบทุก tab ≥ 5 SKU | 1.10.12 | ✅ 8 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ จัดการสต็อก 1.10.12 |
| ชื่อสินค้าตัวอย่างไม่ซ้ำกันทั้ง 120 SKU (เปลี่ยนชื่อ 30 SKU · `generate_mock.py` เลือกเฉดถัดไปที่ยังว่าง) · `mock-bundle.js` (เปิดจากเครื่อง file://) ใช้รหัส 5 หลักใน sku_master แล้ว · ข้อมูลที่บันทึกในเบราว์เซอร์ได้ชื่อใหม่เอง (`ops-uatsku.js` · `uskRename`) · หน้าต่างประวัติเวอร์ชันแสดงครบทุกรุ่น ไม่แบ่งหน้า | 1.10.13 | ✅ 8 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ ชื่อสินค้าไม่ซ้ำ 1.10.13 |
| จัดการ Stock: 3 Tab — **สต็อกคลังสินค้า** (การ์ด All SKUs · Stock-out Risk · Over Stock Risk · Near Expiry) · **สต็อกฝากขาย** (Phase 2) · สต็อกรวม & Projection · **ของเข้าล่าช้า** ย้ายเป็น Tab ของหน้า PO Supplier และ CN (Phase 2) · ตัวเลขบนเมนูนับเฉพาะงานคลังสินค้า (`ops-supq.js` SQS_TAB · `ops-hub.js` · `ops-cn.js` · `ops-title.js` · `ops-help.js`) | 1.10.14 | ✅ 8 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ จัดการ Stock 1.10.14 |
| จัดการ Stock · สต็อกคลังสินค้า: **วันที่ข้อมูล (As of)** ทุก Tab · แสดงเฉพาะสต็อกคลัง (ตัดฝากขาย · รวม · PO กำลังเข้า · Proj · Priority · แนะนำ → Phase 2) · นิยาม Stock-out / Over Stock / Near Expiry **ปรับได้** (`db.stockDef`) · ⓘ ทุกการ์ด + Run Rate + DOC (`ops-stkw.js`) | 1.10.15 | ✅ 8 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ สต็อกคลังสินค้า 1.10.15 |
| รายการคำสั่งซื้อ: คอลัมน์ **Stage** (Stage ล่าสุด + ป้าย + เวลาในขั้น + รอใคร) · **ชำระ** · **จัดส่ง** (ขั้นคลัง / ส่งแล้ว / ส่งสำเร็จ + กำหนดส่ง + **เลขพัสดุ** กดดูการติดตาม) · **เลขที่เอกสาร** แยกกัน · ปุ่ม **คอลัมน์** เลือกได้ (จำต่อบัญชี · คืนค่าเริ่มต้น) · ชื่อ Stage ใหม่ทุกหน้า: รับออเดอร์ / รอตรวจ / ยืนยันแล้ว / รอจัดส่ง / ส่งแล้ว / ส่งสำเร็จ · ออเดอร์ตัวอย่างครบทุก Stage และทุกช่วงของหน้าการจัดส่งสินค้า (`ops-olist.js`) | 1.10.16 | ✅ 8 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ รายการคำสั่งซื้อ 1.10.16 |
| จัดการ Stock: ตัดแท็บ **สต็อกรวม & Projection** (เหลือเป็นหน้าวิเคราะห์ของ Planner · Phase 2) · กด SKU ใน **สต็อกคลังสินค้า** เห็น **Projection รายสัปดาห์ของคลัง** · **Insight Movement** (รับเข้า / จ่ายออก / ขายจริง 13 สัปดาห์ + ข้อสังเกต) · **จัดการ Stock** (ข้อเสนอเติมสต็อก ROP · สั่งภายใน · แนะนำสั่ง · PO ค้างรับ · งานที่เปิดอยู่พร้อมปุ่ม · สร้างงานติดตาม · Quota) · Lot · ตาราง: กลุ่มสินค้า ABC-XYZ ใต้สถานะ + ตัวกรองกลุ่ม · แนวโน้มยอดขายใต้ Run Rate · **สต็อกฝากขาย**: ตัวกรองคู่ค้า (รายการพร้อมจำนวน · กดชื่อคู่ค้าในตาราง) · หน้าต่างงานมี Movement ที่คู่ค้า (`ops-stkd.js`) | 1.10.17 | ✅ 9 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ จัดการ Stock 1.10.17 |
| จัดการ Stock: หน้าต่าง SKU และหน้าต่างงานบนหน้านี้กว้าง **60% ของหน้า** (ไม่แคบกว่า 720px · เต็มจอบนมือถือ) · แถบ Projection · Movement · จัดการ Stock · Lot ติดบนสุดของหน้าต่าง | 1.10.18 | ✅ 9 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ จัดการ Stock 1.10.18 |
| จัดการ Stock ตาม Concept R3: คลัง + **พร้อมขาย** · **Quota <รอบ>** (ว่าง · ล็อก · ใช้แล้ว / อนุมัติ) · **ตั้ง Quota** · Stock-out ดู PO · แถบข้อมูลเก่า · นิยามแก้เฉพาะ Planner / Sales Director · หน้าต่าง SKU เรียงตามงาน · รวมงานซ้ำ · ตัวเลข Quota แหล่งเดียว (`ops-stk19.js`) | 1.10.19 | ✅ 9 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ จัดการ Stock 1.10.19 |
| รายการคำสั่งซื้อ: ไม่มีป้ายตัวอย่าง · ตัวอย่าง **รับออเดอร์ 26 · ขั้นอื่นและยกเลิก อย่างละ 10** · **เลขที่เอกสาร** ถัดจากเลข Order · **งานถัดไป** รวมปุ่มทำงานขั้นนี้ + รอใคร · ซ่อน ชำระ / ยอดรวมสุทธิ โดยค่าเริ่มต้น (`ops-olist20.js`) | 1.10.20 | ✅ 9 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ รายการคำสั่งซื้อ 1.10.20 |
| UAT seed: ข้อมูล ณ **จ. 7 ธ.ค. 2026** (เดิม 23 พ.ย.) — วันที่ในข้อมูล Supply และล็อต Ops เลื่อน 14 วัน ตัวเลขเท่าเดิม · ไม่มีแถบข้อมูลคลังเก่า (`ops-asof21.js`) | 1.10.21 | ✅ 9 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ 1.10.21 – 1.10.24 |
| ออเดอร์ตัวอย่างเดือน ธ.ค. ครบ 26 / 10 ทุกครั้ง: ไม่สร้างในแท็บที่ข้อมูลเก่า · ซ่อมชุดที่ไม่ครบครั้งเดียว (`ops-smp22.js`) | 1.10.22 | ✅ 9 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ 1.10.21 – 1.10.24 |
| หลังกด เริ่มชุดสาธิตใหม่ ออเดอร์ตัวอย่างสร้างให้ทันที ไม่ต้องรอคลิก (`ops-reset23.js`) | 1.10.23 | ✅ 9 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ 1.10.21 – 1.10.24 |
| บันทึกข้อมูลสาธิตได้แม้พื้นที่เบราว์เซอร์ใกล้เต็ม: บีบอัดเมื่อไม่พอ · บันทึกไม่ได้ไม่นับเป็นอีกแท็บ · แถบเตือน · ชุดที่ไม่มีออเดอร์ตัวอย่างสร้างให้ครั้งเดียว (`ops-store24.js` · `ops-save24.js`) | 1.10.24 | ✅ 9 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ 1.10.21 – 1.10.24 |
| สร้าง Draft IV / SO = ตรวจและล็อค Quota ทันที (ไม่พอ → ค้างเป็น Draft ไม่ล็อค = รอแก้ไข) · หน้าสร้างคำสั่งซื้อ: แท็บ สร้าง / ติดตามคำสั่งซื้อที่สร้าง · บันทึกร่าง + ยืนยันออเดอร์ (`ops-entry25.js`) | 1.10.25 | ✅ 9 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ 1.10.25 |
| ร่างเอกสารแบบ TRCLOUD ตามกติกา Concept Flow R3: หน้าสร้างคำสั่งซื้อเห็นร่างสด (③) · หน้าต่าง Draft · แผงคำสั่งซื้อ · Tester ราคา 0 ชื่อ (Tester) + มูลค่าอ้างอิง · TS ราคาขายต่ำสุด · เลข Draft D-IV / D-SO / D-TS · คำสั่งไป TRCLOUD ส่งเอกสารเต็มใบ (`ops-trdoc26.js`) | 1.10.26 | ✅ 10 ธ.ค. 2026 | `docs/HISTORY.md` หัวข้อ 1.10.26 |
| หน้าคำสั่งซื้อ: ตัดแถบ "เอกสารค้าง" ออก — ซ้ำกับแท็บ Stage · เอกสารที่ขาดดูจากคอลัมน์ งานถัดไป / เลขที่เอกสาร + ตัวกรอง เอกสาร · Shipping · CN รอออก ที่หน้าหลัก (`ops-odoc.js` ย้ายไป `Web Dev - Archive/_archive/removed-1.10.27/`) | 1.10.27 | ✅ 10 ธ.ค. 2026 | smoke 12/12 · stk19 9/9 · cr07b 9/9 · cr08 26/27 (CR8-L11 = OI เดิม) |
| แผงคำสั่งซื้อเรียงจากบนลงล่าง: สถานะ (ตอนนี้) → รายการสินค้า (เอกสารแบบ TRCLOUD) → Quota ของออเดอร์ → ชุดเอกสาร · ปุ่มงานถัดไป (สร้าง Draft IV / SO · ตรวจและออก IV · ขอยกเลิก …) อยู่แถบล่างสุดของแผง ปุ่มหลักขวาสุด · แผงกว้าง 60% ของจอเหมือนแผงสต็อก (`ops-odraw28.js`) | 1.10.28 | ✅ 10 ธ.ค. 2026 | smoke 12/12 · stk19 9/9 · cr07b 9/9 + 390 10/10 · cr07f 9/9 · cr08 26/27 · cr05 / cr06 ข้อที่ไม่ผ่านเป็นของเดิม (หน้า Quota / เมนู ตั้งแต่ CR-08 · ผลเหมือนรอบ 5–9 ธ.ค.) |
| **CR R4** ตาม Concept Flow R4: Submit + ล็อก → Approve 1 (Draft) → Approve 2 (เอกสาร) · Quota ว่าง / ล็อก / ใช้แล้ว · ขอยืม Quota · ขาย + แถม · Stage ใหม่ (`ops-r4.js` · `ops-r4ui.js`) | 1.11.0 | ✅ 10 ธ.ค. 2026 · T0 25/25 | `docs/HISTORY.md` หัวข้อ CR R4 |
| **CR R4b** หน้าสร้างออเดอร์ (stepper ①–④ · การ์ด 5 แบบ · ตาราง PO · บรรทัดละแถว · สรุปด้านขวา · ติดตามร่างของฉัน) + ข้อตัดสินใจ Quota / Approve รอบล่าสุด (`ops-r4b.js` · `ops-r4e.js`) | 1.11.1 | ✅ 10 ธ.ค. 2026 · T0 23/23 | `docs/HISTORY.md` หัวข้อ CR R4b |
| ทุกบรรทัดแสดงชื่อสินค้า · บรรทัดของแถมใส่ประเภทหน้าชื่อ เช่น `[Tester] ชื่อสินค้า` `[ของแถม] ชื่อสินค้า` (หน้าต่าง Draft มีเลขบรรทัด + ชื่อใต้ SKU · เอกสารแบบ TRCLOUD · แผงออเดอร์ · หน้าสร้างออเดอร์) — แทนท้ายชื่อ "(Tester)" แบบเดิม | 1.11.2 | ✅ 10 ธ.ค. 2026 · T0 23/23 | `ops-r4e.js` ท้ายไฟล์ |
| หน้าสร้างออเดอร์ ③ แบบตารางสินค้า: 🛒 เลือกจากรายการ (ค้นหา ชื่อ / SKU / Barcode · ชิปหมวด · ปุ่ม +/− · Enter ไปแถวถัดไป) หรือ 📋 วางจาก Excel ไม่ต้องจัดรูปแบบ (หา SKU / Barcode / รหัส ERP · หัวตาราง ขาย/แถม · ตรวจก่อนใส่) · **1 SKU = 1 แถว** ช่อง ขาย + แถม · แถมเป็น Tester / ของแถม ทั้งออเดอร์ · เอกสารแยกบรรทัดขาย + `[Tester] ชื่อ` ให้เอง (④ เห็นร่างเอกสารที่บัญชีเห็น) · แก้แผงสรุปว่าง / สูงเต็มจอในธีมสว่าง · ป้าย Quota ของบรรทัด Tester ในเอกสาร = Quota ช่องทาง · ภาพ `docs/r4/r4g-grid.png` · `r4g-paste.png` · `r4g-review.png` | 1.11.3 | ✅ 10 ธ.ค. 2026 · T0 29/29 (r4g 6 · r4b 11 · smoke 12) | `ops-r4g.js` · ชุด `r4g-1440` |
| **Quota กองเดียวต่อช่องทาง** (MT · TT · ECOM · KOL & Affiliate · ขาย + แถม + Tester + ตัวอย่าง ล็อกกองเดียวกัน · ฝากขายรวมใน MT · Other ไม่มี Quota · ตัด "Quota ไม่ขาย") · **หน้าการจัดส่งสินค้าแบบ Sales Order** (แท็บช่องทาง · ชิปสถานะ · ตาราง 12 คอลัมน์ · Timeline จากป้ายสถานะ · แถบคำสั่งหลายรายการ) · เมนู Order to Cash → **OMS · Order Management System** · ตัดหัว "ทั้งหมด · n รายการ · ฿" หน้าออเดอร์ (`ops-r4c.js` · `ops-r4s.js`) | 1.11.4 | ✅ 10 ธ.ค. 2026 · T0 23/23 (r4c 11 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.4 |
| **หน้าบัญชีผู้ใช้และสิทธิ์** ตรง R4: แท็บ ผู้ใช้ (โครงสร้างทีม 5 ช่องทาง · ผู้ใช้ปัจจุบัน Account ตามช่องทาง) · บทบาท (9 บทบาท · **สายอนุมัติต่อ Flow** 8 แถว · สิทธิ์และขอบเขต · งานประจำวัน) · **ช่องทางและผู้แทน** (9 ตำแหน่ง · ผู้แทนชั่วคราว) · **สิทธิ์รายฟังก์ชันแบบตาราง** 9 บทบาท + ดูรายบทบาท · ไม่มีคำ Override / Direct / 2 วันทำการ · ระบบที่เชื่อมต่อย้ายไปหน้า การเชื่อมต่อระบบ · สิทธิ์ จองรถ / จองใหม่ ใช้จริงที่หน้า Shipping (`ops-r5u.js`) | 1.11.5 | ✅ 10 ธ.ค. 2026 · T0 21/21 (role 9 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.5 |
| **กล่องงานรออนุมัติของฉัน** (หน้า คิวตรวจ / อนุมัติ): แท็บตามบทบาท (รอตรวจออเดอร์ · รออนุมัติเอกสาร · **คำขอยืม Quota** · อนุมัติราคา Other · ข้อยกเว้น Online · ขอยกเลิก · **รอบ Quota →**) · แท็บเดียว = ไม่มีแถบแท็บ · ตัวกรองช่องทาง / Case / กำหนดส่ง / ⚑ มีข้อสังเกต / ค้นหา (ทุกชิปมีตัวเลข) · คอลัมน์ใหม่ (ไม่มีป้าย Stage · ฿ กับ ชิ้น แยก · รอมาแล้ว · เช็ก ✓ / ⚠ n · ปุ่มหลัก + ⋯) · เลือกหลายรายการเฉพาะแถวผ่านเช็กครบ · **แผงข้าง** 480px (สายอนุมัติ · บรรทัด + Quota · เช็ก 7 ข้อ · ประวัติ · ถัดไป ›) · `?tab=a1/a2/direct` redirect (`ops-r6i.js`) | 1.11.6 | ✅ 10 ธ.ค. 2026 · T0 22/22 (inbox 10 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.6 |
| **แผงออเดอร์พื้นที่เดียว ตารางเดียว**: ทุกทางเข้า (เลขออเดอร์ · งานถัดไป · แถวคิว · `?order=` · `#o/` เดิม) เปิดแผงเดียว · Stage 1–2 ตาราง 1 แถวต่อ SKU (ขาย · ของแถม · Tester · Quota ช่องทาง · ของพร้อมขาย · สถานะ ① ยืม / ② ลด) · Stage 3+ ร่างเอกสารตามประเภท (Invoice / Sales Order / · สินค้าตัวอย่าง) · ปุ่มท้ายตาม Stage · ไม่มีชื่อ ERP ใน UI / Excel (ชื่อผู้ให้บริการอยู่ที่ ระบบที่เชื่อมต่อ) · Seed 10 ต่อ Stage + ยกเลิก 2 (`ops-r7p.js`) | 1.11.7 | ✅ 10 ธ.ค. 2026 · T0 23/23 (panel 11 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.7 |
| **แผงออเดอร์ รอบ 2**: การ์ดสถานะรวม (Stage · เวลา · กำหนดส่ง · ป้าย / ถึงคิวใคร / เอกสาร) · ป้าย Quota ในบรรทัด (ยังไม่ล็อก · Q-ล็อก · Q-ใช้แล้ว · คืนแล้ว) · ปุ่มอันตรายสีแดงชิดซ้าย + บรรทัดความหมาย + Dialog ยืนยันพร้อมเหตุผล · หน้าเต็ม (`#order/{id}`) = แผงเต็มจอ กดอนุมัติได้ · หน้าออเดอร์: เลขที่เอกสาร / จัดส่ง / งานถัดไป ใหม่ · `ไป Shipping →` · ปุ่มเลือกหลายรายการตามแท็บ (`ops-r8p.js`) | 1.11.8 | ✅ 10 ธ.ค. 2026 · T0 23/23 (panel2 11 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.8 |
| **ตัวกรอง รอฉันทำ บอกชัด**: เมื่อเปิด มีแถบ “แสดง x จาก y ออเดอร์” + ปุ่ม แสดงทั้งหมด · แท็บแสดง รอคุณ/ทั้งหมด · ปุ่มมี × (`ops-r9m.js`) | 1.11.9 | ✅ 10 ธ.ค. 2026 · T0 24/24 (panel2 12 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.9 |
| **Online ข้อยกเว้น · ชื่อ Tester · จัดการ Stock เป็น Phase 2 · ชุดจัดสรร Quota ใช้ป้ายสถานะ + ส่งทั้งชุด · ขอยืม Stock จากส่วนกลาง / ช่องทางอื่น** (`ops-r10a.js` · `ops-r10d.js` · `ops-r10e.js`) | 1.11.10 | ✅ 10 ธ.ค. 2026 · T0 31/31 (r119 19 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.10 |
| **ซ่อนปุ่ม 👤 รอฉันทำ** ที่หน้าออเดอร์ไว้ก่อน — รายการและแท็บแสดงทุกออเดอร์ · ลิงก์เก่า `?mine=true` เปิดรายการเต็ม · โค้ดยังอยู่ (`ops-r11m.js` · `JN_MINE_ON`) | 1.11.11 | ✅ 10 ธ.ค. 2026 · T0 24/24 (panel2 12 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.11 |
| **หน้าออเดอร์เบาลง**: ลูกค้าแสดงชื่ออย่างเดียว · Stage 1 งานถัดไป = Submit (ไม่มี ตรวจ Quota อีกครั้ง) · รายการไม่แสดง / ไม่นับป้าย Quota · ตัวกรอง `ช่องทางขาย` · แผงออเดอร์มี `↻ ตรวจ Quota` ก่อน Submit · `กำลังจัดส่ง` → `จัดส่งแล้ว` (`ops-r12.js`) | 1.11.12 | ✅ 10 ธ.ค. 2026 · T0 43/43 (panel2 12 · r119 19 · smoke 12) + panel2 13/13 | `docs/HISTORY.md` หัวข้อ 1.11.12 |
| หัวแผงออเดอร์ / หน้าเต็มแสดงชื่อลูกค้าอย่างเดียว (ไม่มีเบอร์โทร) · แก้ มูลค่าเอกสาร ของ Tester / ไม่คิดเงิน Case 2 ที่ Stage 4–6 ขึ้น ฿0.00 (หลังออก TS บรรทัดมีราคา 0 + ราคาอ้างอิง → ใช้ราคาอ้างอิง) (`ops-r12.js`) | 1.11.13 | ✅ 10 ธ.ค. 2026 | `version.js` |
| **การจัดส่งสินค้า: สถานะตาม WMS + Courier · ชุดเอกสารต่อออเดอร์ พิมพ์ 3 แบบ + Upload ตามหลัง · PO Ticket รวมไฟล์เป็น PO · 2 มุมมอง · ย้อน Approve ได้** (`ops-r14s.js` · `ops-r14f.js`) | 1.11.14 | ✅ 10 ธ.ค. 2026 · T0 34/34 (ship2 22 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.14 |
| **PO Ticket รายไฟล์**: Inbox กลับเป็นรายการอีเมล + Modal งานย่อยรายไฟล์ · ตาราง 1 แถว = 1 ไฟล์ + แผงอ่านอีเมล · รองรับอีเมลตอบกลับ (Thread) (`ops-r14f.js`) | 1.11.15 | ✅ 11 ธ.ค. 2026 · T0 25/25 (poticket2 13 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.15 |
| **การจัดส่งสินค้า: สถานะ 3 ค่า · เวลาสร้างเอกสาร · ลูกค้า / คู่ค้ามารับเอง · ตัดการจองรถ (จองใน WMS) · เอกสารส่งของจาก Template ล็อกตาม Flow** (`ops-r16.js`) | 1.11.16 | ✅ 11 ธ.ค. 2026 · T0 29/29 (ship3 17 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.16 |
| **PO Ticket: อีเมลตอบกลับขึ้นเป็นรายการใหม่ (Subject เดิม · เนื้อหาตาม Reply) · สถานะ 4 ค่า · คลิกแถวในตารางเปิด Popup แบบ Inbox** (`ops-r14f.js`) | 1.11.17 | ✅ 11 ธ.ค. 2026 · T0 41/41 (poticket3 12 · ship3 17 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.17 |
| **การจัดส่ง: Filter Bar แบบ Clean · Online → ECOM ออก Invoice ทันที (ไม่มี SO) · เพิ่มช่องทาง Export · ตัวอย่าง ECOM / Export** (`ops-r18.js`) | 1.11.18 | ✅ 11 ธ.ค. 2026 · T0 26/26 (r118 14 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.18 |
| **จัดการ Quota: หัวตาราง / แถวรวม / คอลัมน์สินค้าค้างเมื่อเลื่อน · ช่องกอง = Quota คงเหลือ จาก ตั้งต้น · ตัด หรือเร่ง PO** (`ops-q8.js`) | 1.11.19 | ✅ 22 ธ.ค. 2026 · T0 15/15 (q19 3 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.19 |
| **จัดการ Quota: คอลัมน์ใหม่ (Balance Stock รวม · Quota คงเหลือ 4 Channel · เทียบ Balance) · ชุดจัดสรรกรอก Quota ใหม่ · Export Template / Import Quota (Excel)** (`ops-r20.js`) | 1.11.20 | ✅ 22 ธ.ค. 2026 · T0 รวมกับ 1.11.21 | `docs/HISTORY.md` หัวข้อ 1.11.20 |
| **จัดการ Quota: เว้นว่าง = ใช้ Quota เดิม · อยากให้เป็น 0 ต้องพิมพ์ 0** (`ops-r20.js`) | 1.11.21 | ✅ 22 ธ.ค. 2026 · T0 31/31 (q20 11 · q21b 8 · smoke 12) | `docs/HISTORY.md` หัวข้อ 1.11.21 |
| **ป้าย Phase ในเมนู: จัดการ Quota = Phase 1 · หน้าที่ไม่มีป้ายเดิม = Phase 2 · หน้าที่เคยเป็น Phase 2 = Phase 3** (`ops-title.js` · `PH1_VIEWS` / `PH2_VIEWS`) | 1.11.23 | ✅ 23 ธ.ค. 2026 · smoke 12/12 · stk19 9/9 | ป้ายบนแท็บ / หัวหน้า / ⓘ ของ Stock เปลี่ยนเป็น Phase 3 ตาม |
| **การจัดการ Quota เหลือหน้าเดียว: เมนูและทุกลิงก์เปิด `quota-live/` · จัดสรร ณ วันที่ แทนรอบเดือน · Sales Director อนุมัติคนเดียว · ตารางพอดีจอ** (`ops-r24.js` · `quota-live/`) | 1.11.24 | ✅ 23 ธ.ค. 2026 · T0 ql1 9/9 · ql2 8/8 · ql4 21/21 · smoke 12/12 · stk19 9/9 | [quota-live/README.md](quota-live/README.md) · หน้าเดิมยังอยู่ในโค้ด (`R24.old=true` เปิดกลับ · ชุดเทสต์เดิมใช้) |
| **การจัดการ Quota: เมนูด้านซ้ายกลับมา หน้า Quota เปิดข้างเมนู** (`ops-r24.js` · iframe นอก `#app`) · ตัด `← กลับเมนู` | 1.11.25 | ✅ 23 ธ.ค. 2026 · ql1 9/9 · ql2 8/8 · ql4 21/21 · smoke 12/12 · stk19 9/9 | ตารางพอดีจอที่ 1440 ทั้งตอนกางและพับเมนู · แบบเต็มจอเก็บไว้ที่ `../Web Dev - Archive/ops-r24-fullpage-v1.11.24.js` |
| **การจัดการ Quota: ช่องคู่ `ปัจจุบัน → ใหม่` (ว่าง = 0) · ไม่ต้องเลือก SKU · ตัดช่องเหตุผล · หน้าอนุมัติราย SKU × ช่องทาง · กรองด้วย Series · เกณฑ์อายุเป็นเดือน** (`quota-live/`) | 1.11.26 | ✅ 23 ธ.ค. 2026 · T0 ql1 9/9 · ql2 8/8 · ql4 20/20 · ql5 13/13 | Template Excel รุ่น `quota-v6` (ไฟล์ Export จากรุ่นก่อนใช้ไม่ได้ ต้อง Export ใหม่) · [quota-live/README.md](quota-live/README.md) |
| **การจัดการ Quota: Sync จาก Portal รอบ 08:00 / 16:00 (จำลอง) · แท็บ Stock 2 มุมมอง · เมนูใหม่ `ข้อมูล Quota` แทนแท็บนำเข้าข้อมูล** (`quota-live/` · `ops-r24.js`) | 1.11.27 | ✅ 23 ธ.ค. 2026 · T0 ql1 9/9 · ql2 8/8 · ql4 20/20 · ql5 13/13 · ql7 11/11 | Balance ส่งได้ และ Quota เท่าเดิมทุก SKU · Dev ทำ View ใน Portal 3 ตัวและงานตามเวลา · [quota-live/README.md](quota-live/README.md) |
| **การจัดการ Quota: เมนู Phase 1 ใหม่ · อนุมัติที่คิวเดียว · เมนู Sales Planning · จัดสรรตามรอบเดือน / ระหว่างเดือน · 8 ช่องทาง (เพิ่ม Export · Chayamiss) · Barcode** (`quota-live/` · `ops-r24.js` · `ops-r28.js` · `ops-title.js`) | 1.11.28 | ✅ 23 ธ.ค. 2026 · T0 ql1 9/9 · ql2 8/8 · ql4 20/20 · ql5 13/13 · ql7 11/11 · ql8 18/18 | Balance ส่งได้ และ Quota คงเหลือ 6 ช่องทางเดิมเท่าเดิมทุก SKU · [quota-live/README.md](quota-live/README.md) |
| **การจัดการ Quota: แยกรายช่องทาง 20 ช่อง (ย่อ / กางกลุ่ม MT อื่น ๆ และ ECOM) · Sales In ที่อนุมัติ = Quota ตั้งต้นทุกวันที่ 1 · แก้ Sales In ล่วงหน้าอย่างน้อย 3 เดือน · กรอก Sales Out ร้านฝากขาย · แบบขายของร้าน MT** (`quota-live/`) | 1.11.29 | ✅ 24 ธ.ค. 2026 · T0 ql1 9/9 · ql2 8/8 · ql4 20/20 · ql5 13/13 · ql7 11/11 · ql8 18/18 · ql9 16/16 | Template Excel รุ่น `quota-v7` (ไฟล์ Export จากรุ่นก่อนใช้ไม่ได้ ต้อง Export ใหม่) · ยอดกลุ่ม MT อื่น ๆ และ ECOM เท่าเดิมทุก SKU · [quota-live/README.md](quota-live/README.md) |
| **การจัดการ Quota: แผนขาย 1 ชุดมีทั้ง Sales In และเป้า Sales Out ของร้านฝากขาย · แถบเทียบแผนทั้งปี · แบบขาย MT ครบ 11 ร้าน · ปิดการกรอกขายจริงใน Phase 1** (`quota-live/`) | 1.11.30 | ✅ 24 ธ.ค. 2026 · T0 ql1 9/9 · ql2 8/8 · ql4 20/20 · ql5 13/13 · ql7 11/11 · ql8 18/18 · ql9 16/16 · ql10 8/8 | Quota ใช้ไป และคงเหลือ เท่าเดิมทุก SKU ทุกช่องทาง · เป้า Sales Out ไม่กระทบ Quota · [quota-live/README.md](quota-live/README.md) |

## เปิดใช้งาน
- **แนะนำ: ดับเบิลคลิก `Open Ops (localhost).bat`** — เปิดเซิร์ฟเวอร์เล็ก ๆ แล้วเปิด `http://localhost:8782/index.html` ให้ (ปิดหน้าต่าง "Charmiss Ops server" เพื่อหยุด) · พื้นที่เก็บข้อมูลแยกของตัวเอง ไม่ปนกับไฟล์อื่นที่เปิดแบบดับเบิลคลิก (`file://` ใช้ Local Storage ก้อนเดียวกันทุกไฟล์ ~5 ล้านตัวอักษร — เต็มแล้วบันทึกไม่ได้ ดู 1.10.24)
- ดับเบิลคลิก `index.html` (หน้า Supply อ่าน `data/mock-bundle.js`) หรือรัน `python -m http.server` ในโฟลเดอร์นี้ (อ่าน `data/*.csv`)
- **ชุดทดสอบ `SupUAT.phase3A()` ต้องรันผ่าน HTTP** (`python -m http.server 8782` แล้วเปิด `http://localhost:8782/index.html`) เพราะอ่านไฟล์ตัวอย่างด้วย `fetch` — เปิดแบบ `file://` จะได้ผล `run via http server (python -m http.server)` แทน Error (CR-04 I9)
- หน้า Login: เลือกบทบาท → "จำลอง Single Sign-On" (Manager / Sales Admin เลือกฝ่ายเพิ่ม) → **เปิดหน้าหลักทุกบทบาท** (v8.4.0 · เดิม v13 Director / Manager เปิดสินค้าคงคลังและโควตา) · เริ่มชุดสาธิตใหม่ก็กลับมาหน้าหลัก
- ลิงก์ตรงหน้า Ops ที่มีตัวกรองแชร์ได้เช่นกัน (CR-04 R4): `index.html#orders?d=7d&type=MT` · `#customers?d=lastMonth` · `#payments` (แท็บรอชำระ) · `#shipping` (แท็บรอจัดส่ง)
- ลิงก์ตรงหน้า Supply แชร์ได้: `index.html#/supply/stock?asof=2026-11-23&view=M&ch=MT&rr=L3M&h=6&sku=71001` → เปิดลิงก์ในแท็บใหม่ แล้วล็อกอินครั้งแรกจะเปิดหน้านั้น (ถ้าไม่มีสิทธิ์จะถูกปฏิเสธ) · การโหลดหน้าซ้ำ / ล็อกอินครั้งถัดไปกลับหน้าหลัก

## เลขเวอร์ชันของแอป (CR-03)
- ตั้งที่เดียว: `version.js` (`APP_VERSION.number` + ประวัติแต่ละรุ่น) · แสดงที่ **Sidebar ล่าง** (ใต้ปุ่มเริ่มชุดสาธิตใหม่) · **Footer** ของทุกหน้า · **หน้า Login** — กดเลขเวอร์ชันเพื่อดูประวัติรุ่น
- **กติกาเลข (CR-05 §9): `Phase.Release.Fix`** — เลขหน้า = Phase (Phase 1 ต้นแบบ / UAT = 1.x) · เลขกลาง = ลำดับ CR ที่ปล่อย (CR-05 = 1.5 · CR ถัดไป = 1.6 · CR-10 = 1.10) · เลขท้าย = แก้ไขเล็กหลังปล่อย หรือ Phase ย่อยของ CR (CR-03 3A–3D = 1.3.1–1.3.4) · **1.2 ว่างไว้** — CR-02 ยังไม่ได้ทำ เมื่อปล่อยให้ใช้เลขรุ่นถัดไป ณ ตอนนั้น
- ตอนออกรุ่นใหม่: เปลี่ยน `APP_VERSION.number` / `label` / `date` + เพิ่มบรรทัดประวัติบนสุด และตั้ง `?v=` **ทุกตัว**ใน `index.html` เป็นเลขนั้นพอดี (ระหว่างพัฒนาใช้ต่อท้ายได้ เช่น `1.5.0-d12` แต่ตอนปล่อยต้องเป็น `1.5.0`) · `SupUAT.cr05()` ตรวจทั้งหมดนี้ (CR5-VERSION)
- ลำดับรุ่น (เลขใหม่ · เดิม): **1.0.0** Ops v13 (เดิม 7.0) → **1.1.0** CR-01 ครบ A–D (เดิม 8.0.0) → **1.3.1–1.3.4** CR-03 Phase 3A–3D (เดิม 8.1.0–8.4.0) → **1.4.0** CR-04 หน้าหลัก Command Center · เมนูใหม่ · รวมปัญหาที่พบ (เดิม 8.5.0) → **1.5.0** CR-05 UX/UI ทั้งระบบ → **1.6.0** CR-06 เมนูตาม Journey · ชื่อหน้าใหม่ · Data Management — ประวัติในแอปมี "(เดิม x)" ทุกแถวที่เปลี่ยนเลข

## CR-07 Open issues (ยังเปิดหลังปิดชุด · `open-issues.csv` ในรายงาน UAT)
| # | มาจาก | เรื่อง | ต่อไป |
|---|---|---|---|
| OI-1 | 07a OI-1 (C8) | Facebook / Instagram / Call นับเป็น Direct หรือ Ecom — ตอนนี้ Ecom | รอ James ตัดสิน · ถ้าเป็น Direct ย้ายคู่ค้าเป็น group Direct |
| OI-2 | 07a OI-4 (C1) | ค่าวงเงิน G5 ยังรอยืนยัน | แก้ได้ในแท็บวงเงินอนุมัติโดยไม่ต้องแก้โค้ด |
| OI-3 | 07a OI-2 | Export CSV รายงานยอดรวมยังไม่มีบรรทัด "Direct (ซ่อนรายละเอียด)" | มีเฉพาะบนหน้าจอ |
| OI-4 | 07b OI-1 | Export หน้าคำสั่งซื้อยังไม่มีคอลัมน์ Stage / ประเภท (คอลัมน์ชำระเงินเดิมยังอยู่) | CR ถัดไป |
| OI-5 | 07-0 OI-1 | วันที่ออเดอร์สาธิตตามวันจริง — เปิดแอปหลังรอบแผน พ.ย. 2026 หน้าคำสั่งซื้อว่างโดยค่าเริ่มต้น (ตัวรันใช้นาฬิกาทดสอบ) | ผูกวันที่ออเดอร์สาธิตกับ AS OF |
| OI-6 | 07d OI-2 | ปุ่ม Submit ใน Modal Draft ใช้ไม่ได้ระหว่างถูกตีกลับ (ใช้ "ส่งตรวจใหม่") | รวมเป็นปุ่มเดียว |
| OI-7 | 07d OI-4 | บรรทัด Tester ในใบขายยังแสดงยอดอนุมัติ Quota ไม่ขายเป็น "—" | อ่านจาก cr7NsState (07j) |
| OI-8 | 07e OI-2 | ค่า G6 (CR7_G6 20,000 / 5,000) ยังเป็นค่าคงที่ | ย้ายไปแท็บวงเงินอนุมัติ |
| OI-9 | 07e OI-4 · 07g OI-3 | ตารางคำสั่งซื้อ ("ทุกวันที่") และตารางจัดส่ง 13 คอลัมน์กว้างเกินจอ 1440 (เลื่อนในตาราง) | ทบทวนคอลัมน์ |
| OI-10 | 07g OI-1 | Marketplace: Tracking / ใบปะหน้าจาก Platform ยังไม่มี (Platform รับ Push สถานะ + จำลองลูกค้ายกเลิกได้แล้วใน 07k) | CR ถัดไป |
| OI-11 | 07g OI-5 | ปุ่ม "จำลองสถานะขนส่ง" ยังอยู่ที่หน้าจัดส่ง · โหมดอัตโนมัติทุก 30 วินาทียังไม่มี (โหมด Shippop สลับที่หน้าระบบเชื่อมต่อได้แล้ว) | CR ถัดไป |
| OI-12 | 07g OI-6 | Mock ทุกระบบยังอยู่ใน cr07-flows.js / cr07-core.js — ยังไม่แยก cr07-adapters.js | แยกตอนต่อระบบจริง |
| OI-13 | 07h OI-1 | ปุ่มยกเลิกเดิม (orderTransition 'cancel') ยังอยู่คู่กับ "ขอยกเลิก" | รวมเป็นปุ่มเดียว |
| OI-14 | 07h OI-3 | Shippop ปฏิเสธยกเลิกด้วยรหัส PICKED_UP ยังไม่มีใน Mock (ใช้ Error ถาวรแทน) | เพิ่มโหมดใน Mock Shippop |
| OI-15 | 07i OI-1 | ฟังก์ชันเดิม opsReturnRequest (ไม่มีล็อต) ยังรับได้ เพราะ flow() ของชุดเทสต์เดิมใช้ | ปิดทางสำหรับออเดอร์แบบ CR-07 |
| OI-16 | 07i OI-2 | Return เร่งขายยังไม่ลดความต้องการในพยากรณ์ฝั่ง Supply | CR ฝั่ง Supply |
| OI-17 | 07i OI-3 | รูปประกอบ RMA เก็บแค่ชื่อไฟล์ | รอที่เก็บไฟล์ |
| OI-18 | 07i OI-4 | เรียกคืนของฝากขาย (Recall) ยังเป็น Flow เดิม ไม่ผูก Quota แบบ CR-07 | CR ถัดไป |
| OI-19 | 07i OI-5 | แถบหัวตารางว่างเหนือตาราง RMA (มีตั้งแต่ v1.6) | เก็บงาน UI |
| OI-20 | 07j OI-1 | Rollover เดิม (ppRoll) กับรอบจัดสรรรายเดือนยังแยกกัน | CR ฝั่ง Supply |
| OI-21 | 07j OI-2 | ปุ่ม "ขอโควตาเพิ่ม" เดิมยังอยู่คู่กับร่าง Batch อัตโนมัติ | เปลี่ยนเป็น "ขอโยก Quota" |
| OI-22 | 07j OI-3 | ของเข้าของเดือนอ่านจากแผน PO ของ Supply — ชุดสาธิตไม่มีแผน PO รายเดือน | ข้อมูลสาธิต |
| OI-23 | 07j OI-4 | ผู้อนุมัติ Batch / รอบเดือนผูกกับบทบาท ยังไม่ผูกช่องสิทธิ์ quota.batch / quota.allocate | ผูกกับ Role Matrix |
| OI-24 | 07j OI-5 | แท็บ Quota บนมือถือขึ้น 2 แถว (ผ่านเกณฑ์) | ทำเป็นแถวเลื่อนแถวเดียว |
| OI-25 | 07k | ร้านค้าออนไลน์ของ CEO: ตารางสิทธิ์เปิดให้ แต่หน้าเดิมตรวจ canViewEcom() จึงไม่ขึ้นเมนู (K-D11) | ตัดสินว่า CEO เห็นหรือไม่ แล้วให้สองจุดตรงกัน |
| OI-26 | 07k | แท็บคำขอ SO เดิมทดสอบกับ 0 รายการ (ชุดสาธิตไม่มี db.soRequests) | ทดสอบกับข้อมูลจริงตอนย้ายระบบ |
| OI-27 | 07k | เทสต์ PO Ticket ใส่เหตุการณ์ส่งออกเอง (ตัวจริงเกิดตอนปิด SLA · ทดสอบใน 07g) · เทสต์ Platform ตั้งสถานะส่งตรง | ทดสอบปลายทางรวมตอน UAT กับผู้ใช้ |

ปิดแล้วระหว่างชุด: 07a OI-3 → 07d / 07f / 07j สร้างหน้า + 07k ใส่เมนู · 07b OI-2 → 07d–07f · 07b OI-3 → 07c · 07c OI-1 → 07j · OI-2 → 07i · OI-3 → 07e / 07f · 07d OI-1 → 07k · OI-3 → 07g · OI-5 → 07h · 07e OI-1 → 07h · OI-3 → 07k (Platform ช้า / Error) · OI-5 ตั้งใจ · 07f OI-1 → 07h / 07i · OI-2 → 07j · OI-3 → 07k · 07g OI-2 → 07h · OI-4 → 07i · 07h OI-2 → 07k (ปุ่มจำลองลูกค้ายกเลิกใน Platform)

**Open issues ของรุ่นหลัง CR-07** อยู่ท้ายหัวข้อของรุ่นนั้นใน `docs/HISTORY.md` (ค้นคำว่า `OI`): 1.10.1 · 1.10.6 · 1.10.19 · 1.11.20 · 1.11.18 · 1.11.16 · 1.11.15 · 1.11.14 · 1.11.10 · 1.11.8 · 1.11.7 · 1.11.6 · 1.11.5 · 1.11.4 · 1.11.1 · 1.11.0 · ของหน้า การจัดการ Quota อยู่ใน [quota-live/README.md](quota-live/README.md)

## ธีม (CR-01 ข้อ 4)
ธีม Ops (Sidebar กรมท่า · ปุ่มฟ้า · Card ขาว) ทั้งระบบ + **สว่าง / มืด / ตามระบบ** ที่ Header (`localStorage['ops.theme']`) · โหมดมืดของ Ops สร้างจากกฎสีของธีมสว่างโดย `tools/build_css.py` · สีสถานะ (แดง/ส้ม/ม่วง/เขียว/เทา/ดำ) และสีกราฟของ Supply คงเดิม · ปีเป็น ค.ศ.

## Anchor (Integrated demo · AS OF 23 พ.ย. 2026 · Weekly · L4W · 3M · ไม่กรอง) — ตรงทุกค่า
ตัวเลขชุดนี้คือ **วิธีเดิมทั้งหมด** (ปุ่ม "ใช้วิธีเดิมทั้งหมด") · ตั้งแต่ v8.2.0 ค่าเริ่มต้นเป็นวิธีใหม่ — Anchor ชุดใหม่อยู่ในหัวข้อ CR-03 Phase 3B
มูลค่า Stock ฿50,091,183 (WH ฿39,518,371 · ฝากขาย ฿10,572,812) · หน่วย 514,864 / 136,418 / 651,282 · DOC 73 วัน · Sell-through 17.8% · สถานะ 7 / 2 / 9 / 98 / 4 (+ หมดอายุ 7) · At-risk 3M ฿547,597 (4,489 ชิ้น) · แนะนำเรียกคืน ฿519,974 (11 คู่, 7,194 ชิ้น) · Quota Fit 92% (107/116) · MAPE 13.5% · Bias −4.2% · Fill Rate 93.1% · Achievement MTD 94.1% (การ์ด F1 แสดงค่านี้) · selfCheck PASS ทั้ง 8 ข้อ (5 ข้อเดิม + 7–9 ของ Ops ↔ Supply) + modelCheck

## การทดสอบ
**ตั้งแต่ CR-07-0 รันด้วยตัวรัน Headless** (`python tools/uat-headless.py --level T0|T1|T1D|T2` — ดูหัวข้อ CR-07-0) · ไม่ต้องเปิดหน้าเว็บ / Reset ชุดสาธิตเอง · T2 = ทุกชุด (39 ชุด ตั้งแต่ 07k) รันพร้อมกัน 4 ชุด ~9 นาที · เทียบผลรายข้อกับ baseline: `python tools/uat-compare.py Web Dev - Archive/uat/CR-06-UAT-2026-11-26/raw-results.txt <รอบ>/raw-results.txt`

`tools/uat-supply.js` — รันใน DevTools ของหน้าเว็บ (หรือแทรก `<script src="tools/uat-supply.js">`) แล้วเรียก `await SupUAT.all()`

**ผลล่าสุด (4 ธ.ค. 2026 · v1.7.11 CR-07k ปิดชุด CR-07 · ตัวรัน Headless T2): 590 / 590 ผ่าน (39 ชุด · 1440 + 390) · Anchor ตรง · console 0** — `Web Dev - Archive/uat/headless/20261204-075519-T2-07k` · รายงาน `Web Dev - Archive/uat/CR-07-UAT-2026-12-04/`

ผล v1.7.0 (CR-07-0 · T2): 382 / 382 ผ่าน (17 ชุด) · เหมือนผล v1.6.0 ทุกข้อ — 4 workers 8.6 นาที · 1 worker 26.5 นาที (`Web Dev - Archive/uat/headless/20261203-182216-T2` · `20261203-183110-T2`)

ผล CR-06 (26 พ.ย. 2026 · v1.6.0 build 1.6.0): 382 / 382 ผ่าน (17 ชุด) — cr06() 17/17 ที่ 1440 และ 17/17 ที่ 390 · all() 97/97 · cr05() 24/24 ×2 · cr04() 28/28 ×2 · cr04data 3/3 · 3D 20/20 · 3C 15/15 · 3B 14/14 · 3A 20/20 · Phase D 16/16 ×2 (Desktop / 390) · มือถือ 11/11 · Flow 12/12 · Phase C 20/20 — cr06 / cr05 / cr04 (1440 + 390) · Phase D 390 · มือถือ 390 รันซ้ำหลัง DC-20 · all() และชุดข้อมูล (cr04data · 3A–3D · Flow · Phase C · Phase D Desktop) รันก่อน DC-20 ซึ่งแก้เฉพาะ CSS มือถือ / ตำแหน่งในการ์ด SKU 360 ไม่แตะข้อมูลหรือสูตร · รายงาน `Web Dev - Archive/uat/CR-06-UAT-2026-11-26/` (HTML + CSV + JSON + ตารางเทียบสิทธิ์ก่อน / หลัง) · ภาพ `Web Dev - Archive/uat/CR-06-screenshots/`

ผล CR-05 (26 พ.ย. 2026 · v1.5.0 build 1.5.0): 355 / 355 ผ่าน — `cr05()` 1440px 24/24 · 1024px 24/24 · 390px 24/24 · `all()` 80/80 (รวม `cr04()` + `cr05()`) · ทดสอบย้อนหลัง: `cr04()` 1440 / 390 28/28 + 28/28 · `cr04data()` 3/3 · `phase3D()` 20/20 · `phase3C()` 15/15 · `phase3B()` 14/14 · `phase3A()` 20/20 · `phaseD()` Desktop 16/16 + 390px 16/16 · `mobile()` 11/11 · `flow()` 12/12 · `phaseC()` + NOLEAK ×3 20/20 · ไม่มี Console error · `anchors()` / `anchors('new')` ตรงทุกค่า · `cr05()` 1440 / 390 รันซ้ำบน build สุดท้าย (หลังแก้ Breadcrumb · Heat map มือถือ · ปุ่มสถานะว่าง) — ชุด 1024 และชุดย้อนหลังรันก่อนการแก้ 3 จุดนี้ซึ่งเป็น CSS / การแสดงผลเท่านั้น · รายงาน `Web Dev - Archive/uat/CR-05-UAT-2026-11-26/` (HTML + CSV + JSON) · ภาพก่อน / หลัง `Web Dev - Archive/uat/CR-05-screenshots/`

ผล CR-04 (26 พ.ย. 2026 · v1.4.0 เดิม v8.5.0 · build 8.5.0-c9 / c10): 260 / 260 ผ่าน — `cr04()` 1440px 28/28 · 390px 28/28 · Supply Alert 1024px 1/1 · `cr04data()` 3/3 · `all()` 56/56 (รวม `cr04()`) · ทดสอบย้อนหลัง: `phase3D()` 20/20 · `phase3C()` 15/15 · `phase3B()` 14/14 · `phase3A()` 20/20 · `phaseD()` Desktop 16/16 + 390px 16/16 · `mobile()` 11/11 · `flow()` 12/12 · `phaseC()` + NOLEAK ×3 20/20 · ไม่มี Console error · `anchors()` / `anchors('new')` ตรงทุกค่า · รายงาน `Web Dev - Archive/uat/CR-04-UAT-2026-11-26/` (HTML + CSV + JSON) · ภาพหน้าหลัก 11 บทบาท × Desktop / มือถือ `Web Dev - Archive/uat/CR-04-screenshots/`

ผล CR-03 (25 พ.ย. 2026 · v8.4.0 build 8.4.0-3d10): 172 / 172 ผ่าน — phase3D() 20/20 · phase3C() 15/15 · phase3B() 14/14 · phase3A() 20/20 · all() 28/28 · flow() 12/12 · phaseC() 17/17 · NOLEAK หลังมีข้อเสนอ 3/3 · phaseD() Desktop 16/16 + 390px 16/16 · mobile() 11/11 · ไม่มี Console error · รายงาน `Web Dev - Archive/uat/CR-03-UAT-2026-11-25/` (สร้างด้วย `python Web Dev - Archive/tools/make_uat_report_cr03.py Web Dev - Archive/uat/CR-03-UAT-2026-11-25/raw-results.txt`)
(ก่อนหน้า: v8.0 103 / 103 · v8.1.0 + phase3A 20/20 · v8.2.0 137 / 137 · v8.3.0 152 / 152)

| ชุด | ตรวจอะไร |
|---|---|
| **CR-06** `SupUAT.cr06()` (Integrated demo ที่เพิ่งเริ่ม · รันที่ 1440 และ 390px · 11 บัญชีสำหรับเมนู / สิทธิ์ · อยู่ใน `all()` · `SupUAT.cr06Access` = ตารางเทียบสิทธิ์) | CR6-MENU-ORDER (ลำดับกลุ่ม / หน้า · DATA MANAGEMENT / ADMIN พับ · Drawer มือถือ) · CR6-SAME-ACCESS (หน้าที่เข้าได้เท่า v1.5 · id ที่รวมเป็นแท็บ · id ที่ไม่มีสิทธิ์ยังถูกปฏิเสธ) · CR6-NAMES (TH / EN · ไม่มีชื่อเดิม) · CR6-REDIRECT · CR6-INBOX-MATCH · CR6-STAY · CR6-QUOTA-INLINE · CR6-ORDER-DRAWER (7 หน้า + URL) · CR6-SKU360-ANYWHERE (8 จุด) · CR6-CONTEXT-BACK (5 ลิงก์) · CR6-ECOM-SPLIT · CR6-MASTER-ONE · CR6-CATALOG-NOSTOCK · CR6-DOCS-SPLIT · CR6-NOLEAK · Console error |
| **CR-05** `SupUAT.cr05()` (Integrated demo ที่เพิ่งเริ่ม · รันที่ 1440 · 1024 · 390px · Director ทุกหน้า + Manager MT / Planner / Warehouse · อยู่ใน `all()` · วัดหน้าด้วย `tools/uat-cr05-probe.js`) | CR5-HEADER (ไม่มี Eyebrow · Breadcrumb = กลุ่ม `CR4_NAV` · ไม่มีหัวซ้ำ H1 · แถบก่อนเนื้อหา ≤ 1) · CR5-FIRST-CONTENT (≤ 420 / 400px) · CR5-PAGE-HEIGHT (≤ 4,000px ยกเว้น D8) · CR5-TABLE-FIT · CR5-MOBILE-CARDS · CR5-TAP (≥ 40px) · CR5-FONT · CR5-TECH-TEXT (หน้า + Modal) · CR5-DATE · CR5-NO-DISABLED-WALL · CR5-MOBILE-SHELL (แถบ 56px · Drawer ตามกลุ่ม) · CR5-MODAL-NOSCROLL (6 Modal + Drawer SKU) · CR5-MODAL-SHEET · CR5-MODAL-FOOTER · CR5-PAGINATE (Ops + Supply · Export ได้ N แถว) · CR5-ACT-ID (รูปแบบ · เลขเดิมหลังรีเซ็ต · Migration) · CR5-EMPTY · CR5-HOME-KPI · CR5-USER-MENU · CR5-NOLEAK (6 บัญชีฝ่าย · Card / ⋯ / ⓘ / Tooltip) · CR5-THEME (มืด 5 หน้า) · CR5-VERSION · Console error |
| **CR-04** `SupUAT.cr04()` (Integrated demo ที่เพิ่งเริ่ม · รันที่ 1440 และ 390px · อยู่ใน `all()`) | CR4-LANDING · CR4-MENU-ORDER · CR4-GATE · CR4-HOME-ROLE · CR4-HOME-MATCH (14 ตัวเลข Ops + Supply = หน้าต้นทาง) · CR4-FLOW-STRIP · CR4-MYWORK · CR4-NOLEAK · CR4-DATASET · CR4-ALERT-GRID · CR4-HEIGHT · CR4-SCOPE01 · CR4-ORDER-TABS · CR4-FILTER · CR4-CUSTOMER-CARDS · CR4-PLAN-PERIOD · CR4-DATE-FORMAT (11 บัญชี × 18 หน้า) · CR4-SKU-SEARCH · CR4-PORTFOLIO · CR4-RR-UX · CR4-TREND · CR4-AUTO · CR4-LOST-LABEL · CR4-CONTROLS · CR4-ABC-LABEL · CR4-ANCHOR-STAY · CR4-FILE-PROTOCOL · Console error |
| **CR-04 ข้อมูล** `SupUAT.cr04data()` (รันท้ายสุด · เปลี่ยนข้อมูล) | CR4-COUNT-ADJ (ขอ → อนุมัติ → Remaining คู่นั้น = ผลนับ · คู่อื่น / WMS / Quota ไม่เปลี่ยน · อนุมัติเองไม่ได้ · ปิดสวิตช์ → Anchor เดิม) · CR4-ROLLOVER (Quota เดือนใหม่ · ใช้ไป 0 · Feed / Supply เดือนใหม่ · selfCheck · Anchor AS OF 23 พ.ย.) |
| SUP-ANCHOR | ตัวเลข 2.3 ทุกค่า + selfCheck + modelCheck |
| SUP-MENU-{11 บัญชี} | เมนู Supply ตาม 7.3 + ลิงก์ตรงที่ไม่มีสิทธิ์ถูกปฏิเสธ |
| SUP-NOLEAK-mgr-{mt,tt,ecom} | ทุกหน้า Supply + Label กราฟ + Drawer SKU ไม่มีชื่อคู่ค้า/ช่องทางฝ่ายอื่น |
| SUP-THEME-{light,dark} | ทุกหน้า Supply ไม่มี Error |
| OPS-GATE-{11 บัญชี} | ทุกหน้า Ops เปิดได้/ถูกปฏิเสธ **ตรงกับเว็บต้นฉบับ v13** และไม่มี Error / "undefined" |
| SUP-MOBILE (`SupUAT.mobile()`) | ตั้ง Viewport 390px ก่อน — ทุกหน้าไม่ล้นแนวนอน |
| **CR-03 3D** `SupUAT.phase3D()` (Integrated demo ที่เพิ่งเริ่ม · Desktop) | CR3-3D-VERSION · CR3-LEGACY · CR3-ANCHOR-NEW · CR3-MENU-SOP · CR3-ACTION-AUTO (1 ต่อเงื่อนไข · ซิงก์ซ้ำไม่เพิ่ม · เจ้าของ A7) · CR3-ACTION-FLOW (รับทราบ → ทำแล้ว · ไม่ทำต้องมีเหตุผล · ย้อนไม่ได้ · Audit ก่อน / หลัง) · CR3-ACTION-NOCLOSE (เงื่อนไขหาย → ป้าย · ยังเปิด · ยืนยันปิด) · CR3-ACTION-MANUAL · CR3-ACTION-NOLEAK · CR3-ACTION-B4 · CR3-SNAPSHOT (PO เลื่อน 60 วัน · Stockout Date เปลี่ยน · Quota เปลี่ยน · หน้าเทียบรอบ) · CR3-SNAPSHOT-CAP (12 รอบ · IndexedDB · Export) · CR3-LOCK · CR3-REVIEW-MONTHLY · CR3-REVIEW-WEEKLY · CR3-GAP (คำนวณมือ) · CR3-STORAGE · selfCheck · Console error |
| **CR-03 3C** `SupUAT.phase3C()` (Integrated demo ที่เพิ่งเริ่ม · Desktop) | CR3-3C-VERSION · CR3-LEGACY · CR3-ANCHOR-NEW (รวม EW / FVA) · CR3-EW (WOS / Reorder gap / In-stock / แกว่ง / ของสะสม คำนวณมือจาก Array รายสัปดาห์ · 1 คู่ × 1 ประเภท · คำนวณซ้ำได้คีย์เดิม) · CR3-EW-DIST (ไม่มีของ + ไม่มี Quota เหลือ → แจ้ง) · CR3-EW-VIEW · CR3-EW-CYCLE (รอบเติมรายคู่ค้า · Audit) · CR3-FVA (คำนวณมือ 2 คู่) · CR3-FVA-MAPE · CR3-FVA-VIEW · CR3-FVA-NOLEAK (Manager MT / TT) · CR3-B3-NAIVE (เปิด → Naive + เหตุผล · ปิด → ค่า CR-01) · CR3-SETTINGS-3C · selfCheck · Console error |
| **CR-03 3B** `SupUAT.phase3B()` (Integrated demo ที่เพิ่งเริ่ม · Desktop) | CR3-3B-VERSION · CR3-LEGACY (ทุกสวิตช์เดิม → Anchor CR-01) · CR3-ANCHOR-NEW (ทุกสวิตช์ใหม่ → Anchor ชุดใหม่) · CR3-DEFAULTS (A2 · สวิตช์ใน Filter bar + ลิงก์) · CR3-OOS (คู่ที่ขาด ≥ เดิม · ไม่ขาด = เดิมเป๊ะ · Lost sales เฉพาะคู่ที่ขาด) · CR3-OOS-VIEW (คอลัมน์ · Drawer · การ์ด · Matrix) · CR3-ABCXYZ (เส้น 80 / 95% · N · E จาก Clearance · SS 0) · CR3-ABC-FILTER · CR3-SS (คำนวณมือ 3 SKU: LT ของ SKU / Supplier / ประมาณ + ป้าย) · CR3-SL-WHATIF · CR3-SETTINGS (เกณฑ์ + Audit · ปุ่มวิธีเดิม) · CR3-SC-12 · selfCheck 1–12 · Console error |
| **CR-03 3A** `SupUAT.phase3A()` (Integrated demo ที่เพิ่งเริ่ม · Desktop) | CR3-VERSION · CR3-LEGACY (วิธีเดิม → Anchor CR-01) · CR3-ANCHOR-NEW · CR3-SO-INTAKE-ERRORS (ทุกกติกาบอกบรรทัด · นำเข้าไม่ได้) · CR3-SO-INTAKE-MAP · CR3-SO-INTAKE (เติมต่อท้าย · Snapshot เลื่อน · ตารางความครบ) · CR3-RR-END (เฉพาะคู่ของ 7-Eleven ขยับ · วิธีเดิมไม่ขยับ) · CR3-STALE · CR3-SO-INTAKE-DUP (XLSX · ข้าม / แทนที่ / ลบชุด) · CR3-OTHER-OUT-APPROVAL (ห้ามอนุมัติเอง · ต้องมีสิทธิ์ · ปฏิเสธต้องมีเหตุผล) · CR3-OTHER-OUT (WH −100 · Sales Out / Run Rate ไม่เปลี่ยน · WMS ตรง) · CR3-OTHER-OUT-VIEW · CR3-PRPLAN · CR3-SC-10 / 11 · CR3-AUDIT · CR3-MENU-INTAKE · CR3-ANCHOR-AFTER · Console error |
| **Phase D** `SupUAT.phaseD()` (Integrated demo · รันทั้ง Desktop และ 390px) | SUP-F1-CARD (94.1% · Δ vs MTD เดือนก่อน · บรรทัดสัปดาห์) · SUP-F1-TABLE (ตาราง/การ์ด = MTD ต่อคู่) · SUP-F1-REPORT · SUP-F2 (แนวนอนบนมือถือ / แนวตั้งบน Desktop) · SUP-F3 (25 → 50 ลำดับเดิม · กรองแล้วเริ่ม 25 · Desktop มี Pager — CR-05 D1 เดิม 20) · SUP-F4 (Δ DOC สีเทา) · SUP-F8-SHOW / DIFF / SCOPE / IMPORT · SUP-NOLEAK-sa-{mt,tt,ecom} · SUP-NOTAG (ไม่มีคำว่า CR-01 บนหน้าจอ) · Console error · Anchor |
| **Phase C** `SupUAT.phaseC()` (Integrated demo) | SUP-PROP-MERGE · SUP-PROP-SELF · SUP-PROP-REJECT · SUP-PROP-recall / quota / po · ปลายทาง → Done + Quota เดือนถัดไปถึง Supply · SUP-ETA (ประวัติ / เหตุผล) · ATP (Planned ไม่นับ · Confirmed / Shipped นับ · ETA เลื่อน → วันที่เลื่อน) · SUP-ATP-MT / TT (ฟอร์ม SO) / Ecom (หน้าออเดอร์) ไม่ปลดบล็อก · SUP-B2-MATCH · SUP-B4 · SUP-B5 · selfCheck 1–9 · Anchor ที่ AS OF 23 พ.ย. |
| **Phase B** `SupUAT.flow()` (ต้องเป็น Integrated demo ที่เพิ่งเริ่ม) | ออเดอร์ 7-Eleven 40 ชิ้น → SO/IV (SLA) → WMS พร้อมส่ง → ส่งมอบขนส่ง → ดึง WMS → Delivered → ดึง WMS → คืน 30 (ดี 25 / เสีย 5) → WMS รับคืน → ดึง WMS · ตรวจ SUP-FEED-DELIVERED (IV ยังไม่ออกจากคลัง = ไม่ขยับ · ระหว่างขนส่ง · Sales In / Remaining) · SUP-FEED-IDEMP · SUP-READONLY · SUP-CN-COND · SUP-SC-7/8/9 · selfCheck 1–9 · Anchor ที่ AS OF 23 พ.ย. หลังทำธุรกรรม |

> ชุด UAT 943 ข้อของ Ops เดิมรันซ้ำไม่ได้ (ไม่มี Source / Harness / fixture) — ใช้ OPS-GATE เทียบกับเว็บต้นฉบับแทน (11 บัญชี × 18 หน้า เปิดได้ / ถูกปฏิเสธตรงกับ v13 ทุกช่อง)

ลำดับรันของ CR-06 (`tools/uat-run.js` เก็บผลใน `uat.cr06.*` · `python Web Dev - Archive/tools/make_uat_report_cr06.py Web Dev - Archive/uat/CR-06-UAT-2026-11-26/raw-results.txt`): เริ่ม Integrated demo ใหม่ก่อนทุกชุด → `cr06()` 1440 · `all()` (รวม `cr04()` + `cr05()` + `cr06()`) · `cr05()` 1440 · `cr04()` 1440 · `phase3D()` · `phase3C()` · `phase3B()` · `phase3A()` · `phaseD()` · `flow()` · `phaseC()` · `cr04data()` → 390px: `cr06()` · `cr05()` · `cr04()` · `phaseD()` · `mobile()`

ลำดับรันของ CR-05 (`tools/uat-run.js` เก็บผลใน `uat.cr05.*` · `python Web Dev - Archive/tools/make_uat_report_cr05.py Web Dev - Archive/uat/CR-05-UAT-2026-11-26/raw-results.txt`): เริ่ม Integrated demo ใหม่ก่อนทุกชุด → `cr05()` 1440 · `phase3D()` · `phase3C()` · `phase3B()` · `phase3A()` · `all()` (รวม `cr04()` + `cr05()`) · `cr04()` 1440 · `phaseD()` · `flow()` · `phaseC()` · `cr04data()` → 1024px: `cr05()` → 390px: `cr05()` · `phaseD()` · `mobile()` · `cr04()`

ลำดับรันของ CR-04 (`tools/uat-run.js` เก็บผลแต่ละชุด · `python Web Dev - Archive/tools/make_uat_report_cr04.py Web Dev - Archive/uat/CR-04-UAT-2026-11-26/raw-results.txt`): เริ่มใหม่ก่อนทุกชุด → `phase3D()` · `phase3C()` · `phase3B()` · `phase3A()` · `all()` (รวม `cr04()`) · `cr04()` ที่ 1440 · `phaseD()` · `flow()` · `phaseC()` → Viewport 390px: `phaseD()` · `mobile()` · `cr04()` → ท้ายสุด `cr04data()`

ลำดับรันของ CR-03: เริ่ม Integrated demo ใหม่ → `phase3C()` → เริ่มใหม่ → `phase3B()` → เริ่มใหม่ → `all()` + `phaseD()` (Desktop) → Viewport 390px: `phaseD()` + `mobile()` → เริ่มใหม่ → `flow()` → เริ่มใหม่ → `phaseC()` → `noleak()` ทั้ง 3 ฝ่าย (หลังมีข้อเสนอแล้ว) → เริ่มใหม่ → `phase3A()`

`phase3C()` / `phase3D()` รันบน Integrated demo ที่เพิ่งเริ่มเช่นกัน · `SupUAT.anchors()` ตรวจตัวเลข CR-01 ด้วยวิธีเดิมทุกสวิตช์ (ไม่ขึ้นกับค่าที่ตั้งไว้) · `SupUAT.anchors('new')` ตรวจ Anchor ชุดใหม่ · ภาพหน้าจอ 3A–3D: `Web Dev - Archive/uat/CR-03-Phase-3A-screenshots/` … `Web Dev - Archive/uat/CR-03-Phase-3D-screenshots/` · **รายงาน UAT ทั้งชุดของ CR-03:** `Web Dev - Archive/uat/CR-03-UAT-2026-11-25/` (HTML + CSV + JSON)

## โครงไฟล์ (ปัจจุบัน)
```
index.html            โหลดสคริปต์ตามลำดับ: version.js → supply/* → Ops 7.0 (app.js … work-operations.js) → supply-*.js → cr04-* → cr05-* → cr06-*
                      → cr07-* → ops-*.js (ตามรุ่น 1.8 → 1.10 · ops-q8.js → ops-move.js → ops-title.js → ops-pool.js → ops-lock.js → ops-stkq.js → data/uat-sku.js → ops-uatsku.js ท้ายสุด) — ไฟล์ที่โหลดทีหลังครอบฟังก์ชันเดิม (wrapper) จึงชนะ
style.css · supply/supply.css   GENERATED — แก้ tools/src/*.css แล้วรัน python tools/build_css.py
version.js            เลขเวอร์ชัน + ประวัติรุ่น (ออกรุ่นด้วย tools/release_fix.py)
app.js … work-operations.js   Ops 7.0 เดิม
supply/               Supply Chain Dashboard v3.3 (สูตร: supply/README-supply.md)
supply-*.js · ops-stock-issue.js   Data Adapter Ops → Supply · Planner · B1–B5 · Sales Out intake · S&OP · เบิกออก
cr04-*.js … cr07-*.js CR-04 → CR-07 (รายละเอียดใน docs/HISTORY.md)
ops-*.js              1.8.x → 1.10.x · บรรทัดแรกของแต่ละไฟล์บอกรุ่นและสิ่งที่ทำ (เช่น ops-q8.js = CR-08 หน้า Quota · ops-move.js = 1.10.2 ขยับ Stage)
jszip.min.js          สร้าง Excel
data/                 ตาราง Supply (CSV) + mock-bundle.js (เปิดแบบ file://) + uat-sku.js (SKU + ล็อตคลังของ UAT seed · สร้างด้วย tools/make_uat_sku.py)
docs/HISTORY.md       รายละเอียด CR-01 → 1.11.21 ทั้งหมด (ย้ายจาก README 4 และ 24 ธ.ค. 2026)
tools/release_fix.py  ออกรุ่น: python tools/release_fix.py <ver> <date> "<th>" "<en>" (ตั้ง ?v= ทุกไฟล์ + version.js)
tools/build_css.py · tools/src/   สร้าง CSS
tools/uat-headless.py ตัวรันเทสต์ Headless (--level T0/T1/T1D/T2 · --suite · --shots · --only-failed) · tools/test-map.json = ชุดทดสอบ / ไฟล์ที่ดู
tools/uat-eval.py     เปิดแอปจาก Fixture แบบ Headless · ล็อกอิน · รัน JS (ตอนพัฒนา)
tools/uat-run.js · uat-supply.js · uat-cr05-probe.js · uat-cr07.js · uat-cr08.js   ชุดตรวจในเบราว์เซอร์
tools/uat-compare.py  เทียบผลสองรอบรายข้อ (รอบเก่าอยู่ใน Web Dev - Archive/uat/)
tools/generate_mock.py · make_intake_samples.py   สร้างข้อมูลตัวอย่าง
tools/fixtures/       Fixture ของรุ่นปัจจุบัน (สร้างเอง · ของรุ่นเก่าย้ายไป Archive อัตโนมัติ)
tools/shots-v1101.json  รายการภาพหน้าจอล่าสุด (ของเก่าอยู่ใน Web Dev - Archive/tools/)
uat/headless/         ผลรัน 10 ครั้งล่าสุด + last.json (เก่ากว่านั้นย้ายไป Web Dev - Archive/uat/headless/ อัตโนมัติ)
..\Web Dev - Archive\  (นอกโปรเจกต์) uat/ รายงาน UAT + ภาพ CR-01 → CR-07k · v1.8 · v1.9 · v1.10 · ผลรันเก่า · docs/ ภาพของ 1.11.10–1.11.20 · MOVED-2026-12-24.tsv = ย้ายอะไรจากไหน · tools/ สคริปต์รายงาน UAT · shots เก่า · fixtures เก่า
                      · Web Dev - Archive/_archive/ งานสร้าง Ops ใหม่รอบก่อน
```

### สร้าง CSS ใหม่
แก้ `tools/src/*.css` แล้วรัน `python tools/build_css.py` · ออกรุ่นด้วย `tools/release_fix.py` (ตั้ง `?v=` ใน `index.html` ให้ทุกไฟล์)
