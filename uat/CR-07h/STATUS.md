# CR-07h · STATUS (ยกเลิกออเดอร์ — ของยังไม่ออกคลัง · Diagram 4.1)

เริ่ม 3 ธ.ค. 2026 22:56 (ร่างโค้ดระหว่าง T1 ของ 07g) · งบเวลา 35 นาที (2× = 70 นาที) · Approved ทางแชต ("ทำต่อจนเสร็จได้เลยนะ") · อัปเดตทุกครั้งที่จบข้อ

| ข้อ | เรื่อง | สถานะ | หลักฐาน / หมายเหตุ |
|---|---|---|---|
| H1 | ปุ่ม "ขอยกเลิก" Stage 1–4 (ทั้งใบ / ลดบางบรรทัด) + เหตุผลบังคับ · Stage 5–6 = ข้อความ + ลิงก์คืนสินค้า | ✅ T1 | CR7H-NOT-AFTER-PICKUP · ภาพ cancel-modal / drawer-cancel |
| H2 | ถอยตาม Stage: ลบ Draft · คืน Q-จอง · ยกเลิก / แก้ SO / TS · CN ยกเลิก IV · Stage 4 = รอบรถ → งานแพ็ก → เอกสาร | ✅ T1 | CR7H-STAGE-1-2 · CR7H-STAGE-3 · CR7H-STAGE-4 (`book:done,wms:done,cn:done`) |
| H3 | อนุมัติ: ไม่มีเอกสาร = Admin ทันที · มีเอกสาร = Sales Manager · Direct = Sales Director · เกิน G5 = + Director · ผู้ขอ / คนเดิมอนุมัติไม่ได้ · แท็บ "ขอยกเลิก" ในคิวตรวจ | ✅ T1 | CR7H-APPROVER · ภาพ review-cancel |
| H4 | รอปลายทาง = `cancelPending` · Quota ยังอยู่ · ส่งซ้ำ · ปลายทางปฏิเสธ → ป้ายหาย + เดินต่อ + แจ้งผู้ขอ | ✅ T1 | CR7H-PENDING |
| H5 | ยกเลิกบางรายการ = คืนเฉพาะส่วนต่าง (แยก Hold) | ✅ T1 | CR7H-PARTIAL |
| H6 | ยกเลิกครบ = ปิดแบบยกเลิก · PO Ticket `ticket.slaClosed` · ไม่นับเป็น Return · Audit | ✅ T1 | CR7H-STAGE-1-2 (`noReturn` · audit) |
| H7 | Marketplace ไม่มีปุ่ม · `cr7PlatformCancel` คืน Quota / งานแพ็ก | ✅ T1 | CR7H-MARKETPLACE |
| Release | v1.7.8 | ✅ | version.js · `?v=1.7.8` · test-map cr07h-1440 / 390 |
| T0 | ระหว่างทำ | ✅ 32 / 32 | `uat/headless/20261203-230508-T0-07h` (รอบแรกผ่าน) |
| T1 | จบ CR ย่อย | ✅ 537 / 537 | `uat/headless/20261203-230543-T1-07h` · ชุดเดิมผ่านทั้งหมด |
| ภาพ | 1440 / 390 | ✅ 5 ภาพ | `uat/CR-07h/shots/shots/` · แก้ CSS ปุ่มเลือก "ทั้งใบ / บางรายการ" ให้อยู่บรรทัดเดียวกับข้อความ (หลัง T1 · เปลี่ยน class + CSS เท่านั้น) |
| README | ส่วน CR-07h | ✅ | ข้อ H1–H7 · Decisions H-D1–H-D6 · ผล · เวลา · Open issues |

**ปิด 3 ธ.ค. 2026 23:18** · ใช้เวลา 20 นาที (งบ 35 · ร่างโค้ดซ้อนกับ T1 ของ 07g 6 นาที)
