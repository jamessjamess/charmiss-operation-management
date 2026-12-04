# CR-07g · STATUS (จัดส่ง: จองรถ Shippop · Webhook · POD · ปิด SLA · ชุดเอกสาร · Stage 4–6)

เริ่ม 3 ธ.ค. 2026 22:42 (ร่างโค้ดระหว่าง T1 ของ 07f) · งบเวลา 45 นาที (2× = 90 นาที) · Approved ทางแชต ("ทำต่อจนเสร็จได้เลยนะ") · อัปเดตทุกครั้งที่จบข้อ

| ข้อ | เรื่อง | สถานะ | หลักฐาน / หมายเหตุ |
|---|---|---|---|
| SH1 | เอกสารที่ส่งของได้ = IV · SO ฝากขาย · TS · Marketplace ที่นำเข้าแล้ว → คิวรอหยิบแพ็ก | ✅ T1 | CR7G-QUEUE · `cr7ShipNo` · ไม่มีเอกสาร = ไม่เข้าคิว |
| SH2 | หยิบแพ็กผูกกับเลขเอกสารส่งของ (`fuDocNo`) · ล็อต FEFO + น้ำหนัก / ขนาด · ยืนยันของออกคลัง (ฝากขาย / ไม่คิดเงิน → Q-ใช้แล้ว) | ✅ T1 | CR7G-USE-OUT · `cr7GoodsOut` |
| SH3 | จองรอบรถ Shippop (Mock · คิว `db.cr7ShipQueue`) ต่อแถว / หลายรายการ · Error ชั่วคราวลองใหม่ 3 ครั้ง · Error ถาวร = `bookFail` + จองเอง | ✅ T1 | CR7G-BOOK (ตาราง 1440 ไม่เลื่อนแนวนอนในหน้า) |
| SH4 | Webhook picked_up → Stage 5 · delivered (POD) → Stage 6 · failed / returned → `deliveryFail` + รายการรับคืนอัตโนมัติ · ซ้ำไม่มีผล | ✅ T1 | CR7G-WEBHOOK |
| SH5 | วันกำหนดส่ง (PO Due / วันสั่ง + lead days) · เลย = `overdue` ถึงเจ้าของ Stage + หัวหน้า | ✅ T1 | CR7G-OVERDUE |
| SH6 | ปิดออเดอร์ / SLA เมื่อ POD + ชุดเอกสารครบ · ไม่ครบบอกว่าขาดอะไร · MT ส่ง `ticket.docLinked` / `ticket.slaClosed` | ✅ T1 | CR7G-SLA-CLOSE |
| SH7 | ชุดเอกสารใน Drawer + ค้นชุดเอกสารในหน้าเอกสาร (PO Ref · SO · IV · TS · Tracking · CN) | ✅ T1 | CR7G-DOCSET |
| SH8 | `supply-feed.js`: TS ระหว่างขนส่ง = `in_transit` (`doc_type:'TS'`) · `sales_in` ใช้วัน POD | ✅ T1 | CR7G-INVARIANT + SUP-FEED-DELIVERED เดิมผ่าน |
| Release | v1.7.7 | ✅ | version.js · `?v=1.7.7` · test-map cr07g-1440 / 390 |
| T0 | ระหว่างทำ | ✅ 30 / 30 | `uat/headless/20261203-225303-T0-07g` · รอบแรก crash (`global.opsDay` ไม่ใช่ฟังก์ชัน → เรียก `opsDay()`) · รอบสอง 29 / 30 (ตารางจัดส่งกว้างเกินที่ 1440 → OI-3) |
| T1 | จบ CR ย่อย | ✅ 517 / 517 | `uat/headless/20261203-225337-T1-07g` 505 / 506 (flow: ออเดอร์แบบ CR-07 ที่เดินทางใบส่งมอบเดิมไม่มี Tracking ให้ Carrier Mock) → แก้ (G-D3) → `20261203-230248-T1-only-failed-07g` flow 12 / 12 · T0 ซ้ำ `20261203-230323-T0-07g` |
| ภาพ | 1440 / 390 | ✅ 5 ภาพ | `uat/CR-07g/shots/shots/` |
| README | ส่วน CR-07g | ✅ | ข้อ SH1–SH8 · Decisions G-D1–G-D7 · ผล · เวลา · Open issues |

**ปิด 3 ธ.ค. 2026 23:04** · ใช้เวลา 22 นาที (งบ 45 · ร่างโค้ดซ้อนกับ T1 ของ 07f 7 นาที)
