# Charmiss Operations Management (Charmiss Ops)

เว็บเดียวที่รวม **Commerce Operations** (OMS + Quota · ระบบบันทึก) กับ **Supply Planning** (ระบบวิเคราะห์และวางแผน) ตาม `Document/CR-01`
HTML + CSS + Vanilla JS · static (ไม่มี Backend) · ข้อมูลจำลองทั้งหมด · Deploy แบบ static ได้ (GitHub Pages)

| ฐาน | ที่มา |
|---|---|
| Commerce Operations | ไฟล์ HTML/CSS/JS ของ **Charmiss Operations Prototype 7.0 · Public Version 13** (mockup ที่ deploy อยู่ ไม่มี Source repo) — นำมาแก้ต่อโดยตรง |
| Supply Planning | **Charmiss Supply Chain Dashboard v3.3** (`supply/`) — `supply/calc.js` แก้เฉพาะส่วน Adapter / F5 / F9 / F1 (`// CR-01`) และ CR-03 (`// CR-03` · ฟังก์ชันใหม่ + สวิตช์เลือกวิธีเดิม) |


> **ไฟล์นี้เหลือเฉพาะเรื่องที่ใช้ทำงานต่อ** (4 ธ.ค. 2026): เปิดใช้งาน · เลขเวอร์ชัน · สรุป CR-07 + Open issues · CR-08 · การทดสอบ · โครงไฟล์
> ประวัติละเอียดของ CR-01 → CR-07k (Phase A–D · สูตร · เมนู / สิทธิ์ / ชุดสาธิตเดิม · ทุก CR ย่อย) ย้ายไป **`docs/HISTORY.md`** ทั้งหมดโดยไม่ตัดเนื้อหา
> รายงาน UAT · ภาพหน้าจอ · ผลรันเทสต์ของ CR ที่ปิดแล้ว อยู่ที่โฟลเดอร์ข้าง ๆ **`..\Web Dev - Archive\`** (โครงเดียวกับในโปรเจกต์ · ในเอกสารเขียนเป็น `Web Dev - Archive/…`)

## สถานะ

| CR | เวอร์ชัน | สถานะ | เอกสาร |
|---|---|---|---|
| CR-01 รวม Ops + Supply (Phase A–D) | 1.1.0 | ✅ 25 พ.ย. 2026 | `docs/HISTORY.md` |
| CR-03 Supply Planning Best Practice (3A–3D) | 1.3.1–1.3.4 | ✅ ปิด 25 พ.ย. 2026 | `docs/HISTORY.md` |
| CR-04 หน้าหลัก Command Center + เมนู + รวมปัญหา | 1.4.0 | ✅ ปิด 26 พ.ย. 2026 | `docs/HISTORY.md` |
| CR-05 UX/UI ทั้งระบบ | 1.5.0 | ✅ 26 พ.ย. 2026 | `docs/HISTORY.md` |
| CR-06 เมนูตาม Journey · ชื่อหน้า · Data Management | 1.6.0 | ✅ 26 พ.ย. 2026 | `docs/HISTORY.md` |
| CR-07 OMS ตาม Concept Flow R2 (07-0 · 07a–07k) | 1.7.0–1.7.11 | ✅ ปิด 4 ธ.ค. 2026 · Open issues ด้านล่าง | สรุปด้านล่าง · รายละเอียด `docs/HISTORY.md` |
| งานย่อยหลัง CR-07 (ทีละ patch) | 1.8.x–1.9.x | ✅ | ประวัติรุ่นใน `version.js` |
| CR-08 หน้า Quota + ชุดจัดสรร Quota | 1.10.1 | ✅ 4 ธ.ค. 2026 · OI ด้านล่าง | หัวข้อ CR-08 ด้านล่าง |
| ออเดอร์ตัวอย่างขยับ Stage ได้ (`ops-move.js`) | 1.10.2 | ✅ 4 ธ.ค. 2026 | `version.js` |

## เปิดใช้งาน
- ดับเบิลคลิก `index.html` (หน้า Supply อ่าน `data/mock-bundle.js`) หรือรัน `python -m http.server` ในโฟลเดอร์นี้ (อ่าน `data/*.csv`)
- **ชุดทดสอบ `SupUAT.phase3A()` ต้องรันผ่าน HTTP** (`python -m http.server 8782` แล้วเปิด `http://localhost:8782/index.html`) เพราะอ่านไฟล์ตัวอย่างด้วย `fetch` — เปิดแบบ `file://` จะได้ผล `run via http server (python -m http.server)` แทน Error (CR-04 I9)
- หน้า Login: เลือกบทบาท → "จำลอง Single Sign-On" (Manager / Sales Admin เลือกฝ่ายเพิ่ม) → **เปิดหน้าหลักทุกบทบาท** (v8.4.0 · เดิม v13 Director / Manager เปิดสินค้าคงคลังและโควตา) · เริ่มชุดสาธิตใหม่ก็กลับมาหน้าหลัก
- ลิงก์ตรงหน้า Ops ที่มีตัวกรองแชร์ได้เช่นกัน (CR-04 R4): `index.html#orders?d=7d&type=MT` · `#customers?d=lastMonth` · `#payments` (แท็บรอชำระ) · `#shipping` (แท็บรอจัดส่ง)
- ลิงก์ตรงหน้า Supply แชร์ได้: `index.html#/supply/stock?asof=2026-11-23&view=M&ch=MT&rr=L3M&h=6&sku=CM-FD-001` → เปิดลิงก์ในแท็บใหม่ แล้วล็อกอินครั้งแรกจะเปิดหน้านั้น (ถ้าไม่มีสิทธิ์จะถูกปฏิเสธ) · การโหลดหน้าซ้ำ / ล็อกอินครั้งถัดไปกลับหน้าหลัก

## เลขเวอร์ชันของแอป (CR-03)
- ตั้งที่เดียว: `version.js` (`APP_VERSION.number` + ประวัติแต่ละรุ่น) · แสดงที่ **Sidebar ล่าง** (ใต้ปุ่มเริ่มชุดสาธิตใหม่) · **Footer** ของทุกหน้า · **หน้า Login** — กดเลขเวอร์ชันเพื่อดูประวัติรุ่น
- **กติกาเลข (CR-05 §9): `Phase.Release.Fix`** — เลขหน้า = Phase (Phase 1 ต้นแบบ / UAT = 1.x) · เลขกลาง = ลำดับ CR ที่ปล่อย (CR-05 = 1.5 · CR ถัดไป = 1.6 · CR-10 = 1.10) · เลขท้าย = แก้ไขเล็กหลังปล่อย หรือ Phase ย่อยของ CR (CR-03 3A–3D = 1.3.1–1.3.4) · **1.2 ว่างไว้** — CR-02 ยังไม่ได้ทำ เมื่อปล่อยให้ใช้เลขรุ่นถัดไป ณ ตอนนั้น
- ตอนออกรุ่นใหม่: เปลี่ยน `APP_VERSION.number` / `label` / `date` + เพิ่มบรรทัดประวัติบนสุด และตั้ง `?v=` **ทุกตัว**ใน `index.html` เป็นเลขนั้นพอดี (ระหว่างพัฒนาใช้ต่อท้ายได้ เช่น `1.5.0-d12` แต่ตอนปล่อยต้องเป็น `1.5.0`) · `SupUAT.cr05()` ตรวจทั้งหมดนี้ (CR5-VERSION)
- ลำดับรุ่น (เลขใหม่ · เดิม): **1.0.0** Ops v13 (เดิม 7.0) → **1.1.0** CR-01 ครบ A–D (เดิม 8.0.0) → **1.3.1–1.3.4** CR-03 Phase 3A–3D (เดิม 8.1.0–8.4.0) → **1.4.0** CR-04 หน้าหลัก Command Center · เมนูใหม่ · รวมปัญหาที่พบ (เดิม 8.5.0) → **1.5.0** CR-05 UX/UI ทั้งระบบ → **1.6.0** CR-06 เมนูตาม Journey · ชื่อหน้าใหม่ · Data Management — ประวัติในแอปมี "(เดิม x)" ทุกแถวที่เปลี่ยนเลข

## CR-07 — สรุปทั้งชุด (ปิด 4 ธ.ค. 2026 · v1.7.11)

ชุด CR ย่อย 12 ตัว (07-0 · 07a–07k) ทำทีละตัว · Approve ทางแชต · แต่ละตัวมี STATUS `Web Dev - Archive/uat/CR-07x/STATUS.md` · ภาพ `Web Dev - Archive/uat/CR-07x/shots/` · รายงาน UAT ทั้งชุด **`Web Dev - Archive/uat/CR-07-UAT-2026-12-04/`** (HTML · CSV · JSON · ตารางเทียบสิทธิ์ก่อน (v1.6) / หลัง (v1.7.11) 17 บัญชี · ภาพเมนู 17 บัญชี · ภาพทุก CR ย่อย) — สร้างใหม่ได้ด้วย `python Web Dev - Archive/tools/make_uat_report_cr07.py <รอบ T2>`

| CR ย่อย | Version | ขอบเขต | งบ (นาที) | ใช้จริง | รับงานด้วย |
|---|---|---|---|---|---|
| 07-0 | 1.7.0 | เครื่องมือรันทดสอบเร็ว (Headless · T0–T2) · ไม่แตะหน้าจอ / สูตร | 45 | 72 | T2 382 / 382 (เท่า v1.6.0 ทุกข้อ · 2 รอบ) |
| 07a | 1.7.1 | บทบาทและสิทธิ์ตาม Role Matrix · 17 บัญชี · ชื่อ Sales Director / Admin / Account | 40 | 31 | T1 290 / 290 |
| 07b | 1.7.2 | ออเดอร์ใหม่: ประเภท · Draft → Submit → ตรวจ · Stage 6 ขั้น + ⚑ · ตัดขั้นชำระเงิน | 50 | 29 | T1 425 / 425 |
| 07c | 1.7.3 | Quota 3 สถานะ: จอง → ล็อก → ใช้แล้ว · จุดตัดตามประเภทเอกสาร · หมดอายุ | 50 | 65 | T1D 446 / 446 |
| 07d | 1.7.4 | MT · TT · Direct: PO Ticket · Account ตรวจก่อนออก IV · Sales MT ตรวจ SO ฝากขาย · Tester ในใบขาย | 60 | 26 | T1D 466 / 466 |
| 07e | 1.7.5 | Online · Marketplace: อนุมัติอัตโนมัติ · ข้อยกเว้น Online · IV หลัง SO · Marketplace ไม่ถูกบล็อก | 35 | 18 | T1 481 / 481 |
| 07f | 1.7.6 | ส่งของไม่คิดเงิน: Tester เดี่ยว · KOL / Affiliate ด้วย Draft TS | 40 | 25 | T1 499 / 499 |
| 07g | 1.7.7 | จัดส่ง: จองรถ Shippop · Webhook · POD · ปิด SLA · ชุดเอกสาร | 45 | 22 | T1 517 / 517 |
| 07h | 1.7.8 | ยกเลิกออเดอร์ (ของยังไม่ออกคลัง) · Diagram 4.1 | 35 | 20 | T1 537 / 537 |
| 07i | 1.7.9 | CN 3 ชนิด + คืนสินค้า (RMA · ตรวจรับ · Return เร่งขาย) · Diagram 4.2 | 50 | 28 | T1D 560 / 560 |
| 07j | 1.7.10 | Quota Management: รอบจัดสรรรายเดือน · โยก Batch · Quota ไม่ขาย · Quota ในแต่ละขั้น | 55 | 32 | T1D 499 / 499 |
| 07k | 1.7.11 | เมนู (กลุ่ม Quota) · Redirect · ระบบเชื่อมต่อ 6 ระบบ · กระทบยอด OMS ↔ TRCLOUD · ปิดชุด (T2 + UAT) | 45 | 43 | T2 590 / 590 (39 ชุด · console 0) |
| **รวม** | | | **550** | **411 (≈ 6 ชม. 51 นาที)** | |

### CR-07 Open issues (ยังเปิดหลังปิดชุด · `open-issues.csv` ในรายงาน UAT)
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

## CR-08 — หน้า Quota ทำงานง่ายขึ้น + ชุดจัดสรร Quota (v1.10.1 · 4 ธ.ค. 2026)

ไฟล์ใหม่ `ops-q8.js` (โหลดท้ายสุด) · CSS ใน `tools/src/ops-extra.css` · เทสต์ `tools/uat-cr08.js` (ชุด `cr08-1440`) · ภาพ `uat/v1.10/1.10.1/shots/` (ภาพรวม · ชุดจัดสรร)
- **A หน้า Quota:** 4 การ์ด (รอตัดสินใจ · ไม่พอขาย · ใช้ไม่ทัน · Quota เกินสต็อก) · แท็บแถวเดียว 4 แท็บ · ภาพรวม 1 แถวต่อ SKU ช่องทางเป็นคอลัมน์ (Actual → ยอดขายเดือนนี้ → Quota ตามช่องทาง ขาด / เกิน → Quota คงเหลือ → ควรทำ 9 ป้าย → ⋯) · แถบ Quota 3 สถานะ · Chip + กล่องคำอธิบาย · จัดกลุ่ม Series / แบรนด์ · ตารางรายขั้นอยู่ใน details (ตัวเลขชิดขวาใต้หัว + แถวรวม) · มือถือเป็นการ์ด · การ์ด "ตรวจ Quota กับ Actual WMS" และ KPI "ออเดอร์ที่ยังไม่มี SO" ออก
- **A4:** "ขายเร็ว / ช้า" ตั้งได้ที่ ข้อมูล & ตั้งค่า › Quota (`paceFast` 15 จุด · `paceSlow` 20 จุด)
- **A7:** แถบ WMS ย้ายไป จัดการสต็อก (บรรทัด "ข้อมูล WMS ณ …" + ปุ่มจำลอง · Safety / อายุจาก WMS ใน Drawer SKU) · เมนู "สต็อกคลังและเบิกสินค้า" เป็น "เบิกสินค้า"
- **A9 Redirect:** base / gap (+ ไม่พอขาย) / stage (เปิดตาราง) → ภาพรวม · batch → คำขอและการโยก · cycle → รอบจัดสรร · `#sqQuota` · `#allocation?tab=…` · ลิงก์ WMS → จัดการสต็อก
- **B ชุดจัดสรร:** ร่าง 1 ชุดต่อคน (เก็บเป็น Batch `q8:true` เลขเดียวตลอด) · ข้อเสนอระบบ (ยอดเดิม / +ส่วนกลาง) · ตรวจ 5 ข้อ · ส่ง → Sales Director ตรวจ ติ๊กไม่เห็นด้วยราย SKU → ส่งกลับ / ปฏิเสธ / อนุมัติทั้งชุด (all-or-nothing + Audit) · ขอ Quota เพิ่ม (Sales) → Planner ดึงเข้าชุด
- **C รอบจัดสรร:** ตั้งค่ายอดว่างจบรอบ (คืนส่วนกลาง / ยกไปรอบถัดไป → คอลัมน์ "ยอดว่างยกมา") · ขั้นตอนรายเดือน · ว่าง → "เริ่มรอบ …" + Import Excel · รายสัปดาห์ "รอเปิดใช้"
- **ทดสอบ:** T0 22 / 22 (smoke 12 · cr08 10) · console 0

**Decisions**
- สูตรไม่เปลี่ยน: Q · จอง · ล็อก · ใช้แล้ว จาก `cr7QuotaState` · ว่าง = Q − จอง − ล็อก − ใช้ · ไม่พอ < fitLow % / ใช้ไม่ทัน > fitHigh % ของยอดขายคาด Supply
- Quota เกินสต็อก = Quota ว่างของทุกคู่ค้า (Σ max(0, ว่าง)) > Actual Balance เหมือนการ์ดเดิม เพราะ Actual (`workPhysicalAvailable`) หักจอง / ล็อกแล้ว
- ขั้นต่ำ = จอง + ล็อก + ใช้แล้ว ใช้กับ "การลด" เท่านั้น — ช่องทางที่ใช้เกิน Quota อยู่แล้วคงยอดเดิมหรือเพิ่มได้
- อนุมัติชุด: ลดจากคู่ค้าที่ว่างมากสุดก่อน · เพิ่มให้คู่ค้าที่ขาดมากสุด (ยอดคาด − Quota) · ถ้า Quota เปลี่ยนหลังส่ง → ไม่อนุมัติทั้งชุด ให้ส่งกลับ
- Marcom = Quota ไม่ขาย อ่านอย่างเดียวในชุด (ตั้งที่แท็บ Quota ไม่ขาย) · ยอดคาด Marcom = Quota (แผนใช้)
- Series = ชื่อสินค้าตัดที่คำแรกที่มีตัวเลข · ชื่อหน้าคง "จัดการ Quota" (1.9.11) · ตัวเลือกรอบ + ปุ่ม "+ สร้างการจัดสรร" ใช้ของหัวหน้าเดิม (ฟังก์ชันเดิม `allocationForm`)
- สิทธิ์: จัดสรร = Planner · Sales Director · Admin · อนุมัติชุด = Sales Director · Admin · ขอเพิ่ม = Sales / Manager / Sales Admin ช่องทางตัวเอง · ผู้ส่งอนุมัติชุดตัวเองไม่ได้

**OI**
- OI-1 รอบรายสัปดาห์ปิด "รอเปิดใช้": Allocation / Hold / FEED_MONTH ผูกกับเดือน ต้องเปลี่ยนสูตร → รอ James ตัดสินใจ
- OI-2 รัน T1 ก่อน Handover · เทสต์เดิมที่อ้างแท็บเก่า (gap / batch / WMS / เบิกสินค้า) ยังไม่แก้ใน CR นี้
- OI-3 Allocation ช่องทาง Direct (6 รายการ) ไม่อยู่ในตารางช่องทาง
- OI-4 Admin / Root Admin ที่ส่งชุดเองอนุมัติเองไม่ได้ (คนเดียวกัน) — ใช้ Sales Director อีกบัญชี
- OI-5 ตาราง Ecom รายร้าน (แสดงเมื่อกรองกลุ่ม EC ในหน้าเดิม) ไม่อยู่ในหน้าใหม่ · ภาพรวมที่ 1440 เลื่อนแนวนอน ~190 px (ชื่อสินค้าตรึงซ้าย)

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
                      → cr07-* → ops-*.js (ตามรุ่น 1.8 → 1.10 · ops-q8.js → ops-move.js ท้ายสุด) — ไฟล์ที่โหลดทีหลังครอบฟังก์ชันเดิม (wrapper) จึงชนะ
style.css · supply/supply.css   GENERATED — แก้ tools/src/*.css แล้วรัน python tools/build_css.py
version.js            เลขเวอร์ชัน + ประวัติรุ่น (ออกรุ่นด้วย tools/release_fix.py)
app.js … work-operations.js   Ops 7.0 เดิม
supply/               Supply Chain Dashboard v3.3 (สูตร: supply/README-supply.md)
supply-*.js · ops-stock-issue.js   Data Adapter Ops → Supply · Planner · B1–B5 · Sales Out intake · S&OP · เบิกออก
cr04-*.js … cr07-*.js CR-04 → CR-07 (รายละเอียดใน docs/HISTORY.md)
ops-*.js              1.8.x → 1.10.x · บรรทัดแรกของแต่ละไฟล์บอกรุ่นและสิ่งที่ทำ (เช่น ops-q8.js = CR-08 หน้า Quota · ops-move.js = 1.10.2 ขยับ Stage)
jszip.min.js          สร้าง Excel
data/                 ตาราง Supply (CSV) + mock-bundle.js (เปิดแบบ file://)
docs/HISTORY.md       ประวัติ CR-01 → CR-07k ทั้งหมด (ย้ายจาก README 4 ธ.ค. 2026)
tools/release_fix.py  ออกรุ่น: python tools/release_fix.py <ver> <date> "<th>" "<en>" (ตั้ง ?v= ทุกไฟล์ + version.js)
tools/build_css.py · tools/src/   สร้าง CSS
tools/uat-headless.py ตัวรันเทสต์ Headless (--level T0/T1/T1D/T2 · --suite · --shots · --only-failed) · tools/test-map.json = ชุดทดสอบ / ไฟล์ที่ดู
tools/uat-eval.py     เปิดแอปจาก Fixture แบบ Headless · ล็อกอิน · รัน JS (ตอนพัฒนา)
tools/uat-run.js · uat-supply.js · uat-cr05-probe.js · uat-cr07.js · uat-cr08.js   ชุดตรวจในเบราว์เซอร์
tools/uat-compare.py  เทียบผลสองรอบรายข้อ (รอบเก่าอยู่ใน Web Dev - Archive/uat/)
tools/generate_mock.py · make_intake_samples.py   สร้างข้อมูลตัวอย่าง
tools/fixtures/       Fixture ของรุ่นปัจจุบัน (สร้างเอง · ของรุ่นเก่าย้ายไป Archive อัตโนมัติ)
tools/shots-v1101.json  รายการภาพหน้าจอล่าสุด (ของเก่าอยู่ใน Web Dev - Archive/tools/)
uat/v1.10/            ภาพหน้าจอของรุ่นปัจจุบัน
uat/headless/         ผลรัน 10 ครั้งล่าสุด + last.json (เก่ากว่านั้นย้ายไป Web Dev - Archive/uat/headless/ อัตโนมัติ)
..\Web Dev - Archive\  (นอกโปรเจกต์) uat/ รายงาน UAT + ภาพ CR-01 → CR-07k · v1.8 · v1.9 · ผลรันเก่า · tools/ สคริปต์รายงาน UAT · shots เก่า · fixtures เก่า
                      · Web Dev - Archive/_archive/ งานสร้าง Ops ใหม่รอบก่อน
```

### สร้าง CSS ใหม่
แก้ `tools/src/*.css` แล้วรัน `python tools/build_css.py` · ออกรุ่นด้วย `tools/release_fix.py` (ตั้ง `?v=` ใน `index.html` ให้ทุกไฟล์)
