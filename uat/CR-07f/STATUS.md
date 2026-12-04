# CR-07f · STATUS (ส่งของไม่คิดเงิน: Tester เดี่ยว · KOL / Affiliate ด้วย Draft TS · Diagram 1.5)

เริ่ม 3 ธ.ค. 2026 22:25 · งบเวลา 40 นาที (2× = 80 นาที) · Approved ทางแชต ("ทำต่อจนเสร็จได้เลยนะ") · อัปเดตทุกครั้งที่จบข้อ

| ข้อ | เรื่อง | สถานะ | หลักฐาน / หมายเหตุ |
|---|---|---|---|
| F1 | Quota ไม่ขาย (ขั้นต่ำ) ต่อประเภท × SKU × เดือน · Admin ตั้ง → Sales Director (Tester) / หัวหน้า Marcom (KOL · Affiliate) อนุมัติ | ✅ T1 | CR7F-QUOTA-NONSALE · `db.nonsaleQuota` (F-D1) · ห้ามอนุมัติของตัวเอง · Quota ขายไม่เปลี่ยน |
| F2 | หน้า "ส่งของไม่คิดเงิน" + คำขอ: Tester เดี่ยว (Sales MT / TT · ร้านของตัวเอง) · KOL / Affiliate (Marcom · PR Box) | ✅ T1 | CR7F-REQUEST · ทางลัดหัวหน้าคำสั่งซื้อ / หน้าหลัก Marcom · เตือนเมื่อร้านมีออเดอร์ขายเปิดอยู่ |
| F3 | Draft TS (ที่อยู่ + วัตถุประสงค์ · บรรทัดราคา 0) → Submit ตรวจ Quota ไม่ขาย + ของพร้อมขาย → Q-จอง (nonsale · ประเภท) | ✅ T1 | CR7F-SUBMIT · ไม่พอ = ไม่ผ่าน · ยังออก TS ไม่ได้จนกว่าอนุมัติ |
| F4 | อนุมัติเป็นรอบ: Tester → Sales Manager · KOL / Affiliate → หัวหน้า Marcom (แท็บ "ไม่คิดเงิน" ในคิวตรวจ) → ล็อก + TS จาก TRCLOUD มูลค่าตาม Price List | ✅ T1 | CR7F-APPROVE · CR7F-TS (เลข TS · มูลค่า · ผู้ตรวจ · ผู้ขออนุมัติเองไม่ได้) |
| F5 | ส่งของเหมือนออเดอร์ขาย · ป้าย PR Box | ✅ T1 | CR7F-TS (Drawer) · CR7F-SHIP-USE · คิวจัดส่งเต็มใน 07g |
| F6 | ใบเบิกเดิมไม่รับ PR / ตัวอย่างใหม่ (ลิงก์ไปหน้าใหม่) · รายการเดิมยังทำต่อได้ | ✅ T1 | CR7F-ISSUE-LEGACY |
| F7 | `supply-feed.js`: TS ที่ของออก = WMS out + `other_out` (KOL / Affiliate = pr · Tester = sample · ref = เลข TS) | ✅ T1 | CR7F-SHIP-USE (`feedTsOut`) |
| F8 | ยกเลิก / ส่งไม่สำเร็จ | ➡ 07h / 07i | Open issue OI-1 |
| Release | v1.7.6 | ✅ | version.js · `?v=1.7.6` · test-map cr07f-1440 / 390 |
| T0 | ระหว่างทำ | ✅ 30 / 30 | `uat/headless/20261203-223909-T0-07f` · รอบแรก 28 / 30: console error ใน `fuQueueRows` (คู่ค้า KOL ไม่มีกลุ่ม → แก้ให้เป็น Ecom) |
| T1 | จบ CR ย่อย | ✅ 499 / 499 | `uat/headless/20261203-224006-T1-07f` · ชุดเดิมผ่านทั้งหมด |
| ภาพ | 1440 / 390 | ✅ 5 ภาพ | `uat/CR-07f/shots/shots/` |
| README | ส่วน CR-07f | ✅ | ข้อ F1–F8 · Decisions F-D1–F-D7 · ผล · เวลา · Open issues |

**ปิด 3 ธ.ค. 2026 22:49** · ใช้เวลา 24 นาที (งบ 40)
