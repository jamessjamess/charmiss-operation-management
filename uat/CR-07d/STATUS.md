# CR-07d · STATUS (MT · TT · Direct: PO Ticket · บัญชีตรวจก่อนออก IV · Sales MT ตรวจ SO ฝากขาย · Tester ในใบขาย)

เริ่ม 3 ธ.ค. 2026 21:43 (เขียนโค้ดส่วนใหญ่ระหว่างรอ T1D ของ 07c ตั้งแต่ 21:12) · งบเวลา 60 นาที (2× = 120 นาที → เส้นตาย 23:43) · Approved ทางแชต ("ทำต่อเนื่องไปจนครบได้เลย") · อัปเดตทุกครั้งที่จบข้อ

| ข้อ | เรื่อง | สถานะ | หลักฐาน / หมายเหตุ |
|---|---|---|---|
| D1 | PO Ticket (Mock 6 Ticket · Approve PO · Ignored) | ✅ T1D | CR7D-PO-TICKET · `cr07-flows.js` · หน้า `poTicket` |
| D2 | Draft จาก PO · ค้างส่ง · แยก Draft | ✅ T1D | CR7D-PO-TICKET (ค้างส่ง · แยก Draft) · `cr7PoOpen` · `cr7PoSplit` |
| D3 | ออเดอร์ TT (Sales TT → Admin TT) | ✅ T1D | CR7D-TT · `cr7CreateOrder('tt')` · ฟอร์ม `cr7NewOrderModal` |
| D4 | ออเดอร์ Direct + อนุมัติราคา | ✅ T1D | CR7D-DIRECT · ลูกค้าทดสอบ 2 ราย + Quota Direct ทดสอบ · `cr7DirectPriceDecide` |
| D5 | คิวตรวจ / อนุมัติ (`reviewQueue`) | ✅ T1D | CR7D-ACCT · CR7D-CONSIGN (แท็บ = หน้าหลัก) · แท็บบัญชี · ฝากขาย · ราคา Direct · เลือกหลายรายการ |
| D6 | บัญชีตรวจก่อนออก IV · ตีกลับ · ส่งตรวจใหม่ | ✅ T1D | CR7D-ACCT · `cr7RqApprove` / `cr7RqReject` / `cr7ReReview` |
| D7 | Sales MT ตรวจ SO ฝากขาย (สต็อก / WOS จาก Supply) | ✅ T1D | CR7D-CONSIGN · `Calc.earlyWarnOf` อ่านอย่างเดียว |
| D8 | บรรทัด Tester ในใบขาย | ✅ T1D | CR7D-TESTER-LINE · Hold ไม่ขาย · IV ใบเดียว |
| D9 | คำขอ SO เดิม · เลิกสร้างใหม่ | ✅ T1D | CR7D-LEGACY-SO · CR7D-MT-OUT · `soSubmit` → `cr7SoRetired` · แถวไม่มีปุ่มส่งคำขอ SO |
| D10 | `flow()` ใหม่ + Sales In ฝากขาย | ✅ T1D | CR7D-CONSIGN (Sales In) · `flow()` ใน T1D · `feedSaleDoc` ใน `supply-feed.js` |
| Release | v1.7.4 | ✅ | version.js · `?v=1.7.4` ทุกไฟล์ + `cr07-flows.js` · CSS `.cr7-quick` ฯลฯ |
| T0 | ระหว่างทำ | ✅ 32 / 32 | `uat/headless/20261203-214831-T0-07d` · ก่อนหน้า 3 รอบ: (1) PO Ticket สร้างตอนโหลดแอปก่อนมีข้อมูล Quota → สร้างใหม่เมื่อ Integrated demo พร้อม (2) PO ตัวอย่างเกิน Quota ว่าง → ขนาด PO ตาม Quota ว่าง (3) WMS ไม่รับ fulfillment ของ SO ฝากขาย (ต้องมี IV) → `quota-policy.js` ใช้ `feedSaleDoc` |
| T1D | จบ CR ย่อย | ✅ 466 / 466 | `uat/headless/20261203-215911-T1D-only-failed-07d` · รอบแรก `20261203-214906-T1D-07d` 458 / 466: CR5-HEADER (หน้าคำขอ SO 2 แถบ → ย้ายคำแจ้งไปใต้ชื่อหน้า) · CR6-ORDER-DRAWER / CR6-CONTEXT-BACK (ไม่มีคำขอ SO ให้เปิด → ชุด CR-06 สร้างคำขอแบบเดิม 1 ใบ) · `uat-compare.py` กับ CR-06: ชุดเดิม "same" |
| ภาพ | 1440 / 390 | ✅ 10 ภาพ | `uat/CR-07d/shots/shots/` |
| README | ส่วน CR-07d | ✅ | ข้อ · Decisions D1–D14 · ผล · เวลา · Open issues OI-1–OI-5 |

**ปิด 3 ธ.ค. 2026 22:09** · ใช้เวลา 26 นาที (งบ 60) + เขียนโค้ดซ้อนกับรอบรันของ 07c
