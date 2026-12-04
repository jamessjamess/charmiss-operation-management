# CR-07b · STATUS (ออเดอร์ใหม่: ประเภท · Draft → Submit → ตรวจ · Stage 6 ขั้น + ⚑ · ตัดขั้นชำระเงิน)

เริ่ม 3 ธ.ค. 2026 20:11 · งบเวลา 50 นาที (2× = 100 นาที → เส้นตาย 21:51) · Approved ทางแชต ("07b approved, go") · อัปเดตทุกครั้งที่จบข้อ

| ข้อ | เรื่อง | สถานะ | หลักฐาน / หมายเหตุ |
|---|---|---|---|
| ก่อนเริ่ม | ภาพ "ก่อน" | ✅ | `uat/CR-07b/before/shots/` 4 ภาพ (หน้าคำสั่งซื้อ + Drawer ที่ 1440 / 390 · v1.7.1) |
| B1 | `o.kind` 7 ประเภท + Migration | ✅ เสร็จ | `cr07-core.js` · `cr7Kind` · `cr7Migrate` (`db.cr07Version = 1`) · CR7B-KIND: ทุกออเดอร์มี kind + Stage · จำนวนออเดอร์ / เอกสาร / คืนสินค้าเท่าเดิม |
| B2 | ตัดขั้นชำระเงิน | ✅ เสร็จ | `paymentOK` = ผ่านเสมอ (ค่าเดิมเก็บ `cr7PaidLegacy`) · ไม่มีปุ่มยืนยันการชำระ · ขั้นชำระออกจาก Timeline · `#payments` → แท็บทั้งหมด · CR7B-NOPAY |
| B3 | Draft IV / SO ฝากขาย / SO / TS | ✅ เสร็จ | Modal Draft (แก้จำนวน / ราคา · บรรทัด Tester ราคา 0) · บันทึก / แก้ / ลบ · ไม่มีคำสั่งไป TRCLOUD · CR7B-DRAFT |
| B4 | Submit + ตรวจต่อบรรทัด | ✅ เสร็จ | พอ / พอบางส่วน / ไม่พอ · Modal ผลตรวจ + ทางเลือก G4 (ปรับ QTY · ขอโยก Quota · รอของ · Override ของ Sales Director) · CR7B-SUBMIT |
| B5 | `cr7Stage` / `cr7Flags` | ✅ เสร็จ | Stage 1–6 + ปิดแบบยกเลิก · ป้าย 10 ชนิดตามข้อ 2.3 · กดป้ายบอกว่าใครแก้ |
| B6 | หน้าคำสั่งซื้อ | ✅ เสร็จ | 9 แท็บ (ทั้งหมด · 1–6 · ปิด · ⚑) · ตัวกรอง 7 ประเภท · ชิป Stage + ป้าย · CR7B-STAGE-TABS (ผลรวม Stage = ทั้งหมด) |
| B7 | Drawer | ✅ เสร็จ | Timeline 6 ขั้น · ชุดเอกสาร 5 แถว · ป้าย · งานถัดไป · CR7B-DRAWER (ทุกออเดอร์ไม่มี Error) |
| B8 | คิวคำสั่งภายนอก + TRCLOUD Mock | ✅ เสร็จ | `db.cr7Queue` · Idempotency key · ลองใหม่ 3 ครั้ง · stuck → ⚑ docStuck → ส่งใหม่ · โหมด Mock ที่หน้าระบบเชื่อมต่อ (มี Audit) · CR7B-QUEUE |
| B9 | หน้าหลัก | ✅ เสร็จ | แถบสายงาน = Stage 1–6 + ⚑ · การ์ดชำระเงินเดิม 2 ใบ → การ์ด Stage 1 / 2 · งานของฉัน = ป้ายของบทบาท · CR7B-HOME-STRIP |
| T0 | ระหว่างทำ | ✅ 31 / 31 | `uat/headless/20261203-202743-T0-only-failed-07b` · รอบแรก `202459` ไม่ผ่าน (การ์ด payWait ของหน้าหลักเป็น NaN → OPS-GATE sa-*) · รอบ `202650` แก้ลำดับข้อมูลเทสต์ (ออเดอร์ partial กิน Quota ของชุด QUEUE) |
| Release | v1.7.2 | ✅ | version.js (1.7.2 · CR-07b) · `?v=1.7.2` ทุกไฟล์ใน index.html (+ `cr07-core.js`) · CSS `.cr7-*` (build_css.py) |
| T1 | จบ CR ย่อย | ✅ 425 / 425 · 8.1 นาที | `uat/headless/20261203-202845-T1-07b` · 21 ชุด · console 0 · `uat-compare.py` กับ CR-06: ชุดเดิมทุกชุด "same" (ข้อที่ปรับค่าคาดหวังตามเอกสาร 5 ข้อยังผ่าน) |
| ภาพหน้าจอ | 7 ภาพ | ✅ | `uat/CR-07b/shots/shots/` · orders-stage · drawer · submit-short ที่ 1440 / 390 · draft ที่ 1440 |

**ปิด 07b: 20:40** · ใช้ 29 นาที (งบ 50) · ไม่มีข้อที่ถอยกลับ · Open issues ใน README · 07c Approved ทางแชต ("หลังเสร็จทำ 7C ได้เลย") → เริ่มต่อ
