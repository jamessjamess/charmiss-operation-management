# CR-07e · STATUS (Online · Marketplace: อนุมัติอัตโนมัติ · ข้อยกเว้น Online · IV หลัง SO · Marketplace ไม่ถูกบล็อก)

เริ่ม 3 ธ.ค. 2026 22:08 (โค้ดร่างระหว่างรอ T1D ของ 07d) · งบเวลา 35 นาที (2× = 70 นาที) · Approved ทางแชต ("ทำต่อจนเสร็จได้เลยนะ") · อัปเดตทุกครั้งที่จบข้อ

| ข้อ | เรื่อง | สถานะ | หลักฐาน / หมายเหตุ |
|---|---|---|---|
| E1 | ออเดอร์ที่ Sync เข้า → Draft SO + Submit โดยระบบ | ✅ T1 | CR7E-AUTO · `cr7OnlineAuto` (ผู้ทำ system) · Quota Online ทดสอบ (E-D7) |
| E2 | ออเดอร์แชท (Admin Ecom) → Submit → กติกาเดียวกัน | ✅ T1 | CR7E-CHAT · `cr7SubmitDomain` → `cr7OnlineDecide` |
| E3 | G6 · แท็บข้อยกเว้น Online พร้อมเหตุผล | ✅ T1 | CR7E-EXCEPTION (ทุกเงื่อนไข G6 · แก้ Draft แล้วผ่าน · ไม่มีปุ่มไม่ผ่าน) |
| E4 | IV ของ Online หลัง SO → Q-ใช้แล้ว | ✅ T1 | CR7E-IV · `cr7OnlineIV` (เลือกหลายรายการ) |
| E5 | Marketplace: ไม่มี Draft · กันของทันที · ไม่บล็อก · ใช้แล้วตอนของออก | ✅ T1 | CR7E-MARKETPLACE · `cr7MarketHold` (locked ทันที · ใช้แล้วตอนส่ง · ป้ายใช้เกิน) |
| E6 | ยอดเผยแพร่สต็อก = Quota ว่าง · Marketplace = min(ว่าง, ของพร้อมขาย) | ✅ T1 | CR7E-PUBLISH · `ecomStockRows` wrapper |
| E7 | ตัวกรองแหล่งออเดอร์ · แถว Marketplace สีเทา | ✅ T1 | CR7E-MARKETPLACE (ตัวกรองแหล่ง · แถวสีเทา) |
| Release | v1.7.5 | ✅ | version.js · `?v=1.7.5` · test-map cr07e-1440 / 390 · CSS `.cr7-mk` `.cr7-over` |
| T0 | ระหว่างทำ | ✅ 28 / 28 | `uat/headless/20261203-221453-T0-07e` · รอบแรก 16 / 28: ร้าน Web ไม่มี Quota (E-D7) · เทสต์ตัวกรองหาลิงก์ผิด |
| T1 | จบ CR ย่อย | ✅ 481 / 481 | `uat/headless/20261203-221530-T1-07e` · ชุดเดิม = CR-06 |
| ภาพ | 1440 / 390 | ✅ 6 ภาพ | `uat/CR-07e/shots/shots/` |
| README | ส่วน CR-07e | ✅ | ข้อ E1–E7 · Decisions E-D1–E-D8 · ผล · เวลา · Open issues OI-1–OI-5 |

**ปิด 3 ธ.ค. 2026 22:26** · ใช้เวลา 18 นาที (งบ 35) + ร่างโค้ดซ้อนกับรอบรันของ 07d
