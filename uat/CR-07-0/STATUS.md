# CR-07-0 · STATUS (เครื่องมือรันทดสอบเร็ว)

เริ่ม 3 ธ.ค. 2026 17:46 · งบเวลา 45 นาที (2× = 90 นาที → เส้นตาย 19:16) · อัปเดตทุกครั้งที่จบข้อ

| ข้อ | เรื่อง | สถานะ | หลักฐาน / หมายเหตุ |
|---|---|---|---|
| R0-1 | ตัวรัน Headless | ✅ เสร็จ | `tools/uat-headless.py` (Python + Chrome DevTools Protocol — Decision D1) |
| R0-2 | Fixture | ✅ เสร็จ | `tools/fixtures/integrated-<build>.json` · สร้างใหม่เมื่อ hash ไฟล์ต้นทาง / วันที่ทดสอบเปลี่ยน (~30 วินาที) · สร้างก่อนเวลาทดสอบ 1 ชม. (D2) |
| R0-3 | รันพร้อมกัน | ✅ เสร็จ | `--workers` (ค่าเริ่ม min(4, CPU/2)) · 1 ชุด = 1 browser context · แก้ server รับคำขอพร้อมกันไม่ทัน (backlog 5 → 256 · D4) |
| R0-4 | ตารางผลกระทบ + `--changed` | ✅ เสร็จ | `tools/test-map.json` · `--list --level T1 --pretend ecommerce.js` → 8 ชุด ไม่มี phase3A–3D ✔ · `--pretend supply-feed.js` → cr04data · flow · phaseC (+ anchors-new ใน T1D) ✔ · หลัง T2 ผ่าน: `--changed` = 0 ไฟล์ · T1 = smoke อย่างเดียว ✔ · แก้ glob ที่ชื่อโฟลเดอร์มี `[ ]` (เดิม hash ว่าง) |
| R0-5 | ระดับ T0 / T1 / T1D / T2 + `--cr` | ✅ เสร็จ | smoke (anchors · ประตูสิทธิ์ · console) อยู่ทุกระดับ |
| R0-6 | Watchdog | ✅ เสร็จ | `uat/headless/20261203-181517-suites` `--timeout 30` → TIMEOUT 30 วินาที ✔ · `20261203-181551-suites` `--stall 45` → หยุดทั้งรอบ `stalled: true` ✔ · progress.json ทุก 30 วินาที |
| R0-7 | `--only-failed` | ✅ เสร็จ | `20261203-183037-T2-only-failed` (`--from` รอบ 1) รันใหม่แค่ phase3A + flow 0.4 นาที · ยก 15 ชุดที่ผ่านมา → 382/382 ✔ |
| R0-8 | ผลแบบเดิม + summary.json + เวลา + console | ✅ เสร็จ | `make_uat_report_cr06.py <run>/raw-results.txt <run>/report` สร้างรายงานได้ · ตารางสิทธิ์ 331 แถวตรงกับรายงาน CR-06 ทุกแถว · `tools/uat-compare.py` เทียบรายข้อกับ baseline |
| R0-9 | `--shots` | ✅ เสร็จ | `20261203-181720-shots` 4 ภาพ (1440 / 390) 0.2 นาที |
| R0-10 | เอาค่าตายตัวออกจากเทสต์เก่า | ✅ เสร็จ | SUP-MENU: ลำดับจาก `CR4_NAV` · SUP-F3 / SUP-F8-SHOW / CR5-PAGINATE: จาก `UI_PAGE` (version.js — แอปใช้ค่าเดียวกัน) · เวอร์ชัน (APP_VERSION) และชื่อหน้า (dict) ใช้อยู่แล้ว · ผ่านใน T2 รอบ 2 |
| T2 รอบ 1 | v1.6.0 · 4 workers | ⚠️ 368/371 · 8.0 นาที | `20261203-181156-T2` · flow CRASH + CR3-OTHER-OUT ×2 = นาฬิกาทดสอบเริ่ม 10:00:00 ใหม่ทุกแท็บ (ย้อนเวลากว่า Fixture) → แก้: นาฬิกาเดินต่อเนื่องทั้งรอบ + Fixture สร้างก่อน 1 ชม. · ชุดอื่นตรง baseline ทุกข้อ |
| T2 รอบ 2 | v1.7.0 · 4 workers | ✅ 382/382 · 8.6 นาที | `20261203-182216-T2` · `uat-compare.py` = SAME ทุกข้อกับ `uat/CR-06-UAT-2026-11-26` · console 0 · เขียน `.last-green.json` |
| T2 รอบ 3 | v1.7.0 · 1 worker | ✅ 382/382 · 26.5 นาที | `20261203-183110-T2` · ทีละชุด · `uat-compare.py` = SAME ทุกข้อ · console 0 → ผ่านทั้งแบบเดี่ยวและพร้อมกัน |

**ปิด 07-0: 18:58** · ใช้ 72 นาที (งบ 45 · ไม่เกิน 2×) — ในนั้นรอ T2 รอบ 3 แบบทีละชุด 26.5 นาที · ไม่มีข้อที่ถอยกลับ · 07a ในตาราง 0.2 ยังเป็น Draft → หยุดรอ
| Release | v1.7.0 | ✅ | version.js + `?v=1.7.0` 54 จุดใน index.html · README ส่วน CR-07-0 |
