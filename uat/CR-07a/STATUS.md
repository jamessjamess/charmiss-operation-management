# CR-07a · STATUS (บทบาทและสิทธิ์ตาม Role Matrix)

เริ่ม 3 ธ.ค. 2026 19:09 · งบเวลา 40 นาที (2× = 80 นาที → เส้นตาย 20:29) · Approved ทางแชต ("07a approved, go") · อัปเดตทุกครั้งที่จบข้อ

| ข้อ | เรื่อง | สถานะ | หลักฐาน / หมายเหตุ |
|---|---|---|---|
| A1 | Role ใหม่ + Login 17 บัญชี | ✅ เสร็จ | `cr07-roles.js` · role `ceo` · `salesRep` · `marcom` · `marcomLead` · Sales Rep เลือก Sales MT / Sales TT (Sales A) · Admin เลือกฝ่าย + Admin · Direct · CR7A-LOGIN: 17 บัญชี id เดิม 11 บัญชีครบ |
| A2 | ชื่อแสดง | ✅ เสร็จ | Director → Sales Director · Sales Admin → Admin · ERP → Account (บัญชี) ทั้ง dict TH / EN + ข้อความในหน้า · CR7A-NAMES: ไม่พบ "Sales Admin" / "ทีม ERP" บนหน้า (Audit เดิมยกเว้น) |
| A3 | สิทธิ์ใหม่ 15 ข้อใน `fuActions` + หน้าสิทธิ์แบบกลุ่ม | ✅ เสร็จ | กลุ่ม ออเดอร์ · ตรวจ / อนุมัติ · Quota · จัดส่ง · คืนสินค้า · ระบบ (+ Supply) · `payment.confirm` ซ่อน (ค่าเดิมเก็บไว้) · CR7A-PERM: เพดาน / ค่าเริ่ม × 17 บัญชี ตรงตาราง · เปิดเกินเพดาน = workDenied · มี Audit |
| A4 | กติกาเห็นข้อมูล | ✅ เสร็จ | Sales TT = คู่ค้า `partner.sales` = Sales A (A08) · Sales MT = ฝ่าย MT · Direct (`partner.group = 'Direct'`) เฉพาะคนมี `direct.view` · รายงาน: บรรทัด "Direct (ซ่อนรายละเอียด)" · CR7A-SCOPE-TT / CR7A-DIRECT-HIDE ผ่าน |
| A5 | `workCanVisit` ตาม 07a-1 | ✅ เสร็จ | CEO = หน้าเดียวกับ Sales Director (รวมเมนู Supply) · บัญชีใหม่ 5 บัญชีตามตาราง (หน้าที่ยังไม่มี = 07b–07j ผูกเพิ่ม) · CR7A-GATE: ลิงก์ตรงหน้าที่ไม่มีสิทธิ์ถูกปฏิเสธ |
| A6 | แท็บวงเงินอนุมัติ (G5) | ✅ เสร็จ | บัญชีและสิทธิ์ › ฝ่ายและสิทธิ์ › "วงเงินอนุมัติ" · ยกเลิก IV / CN / RMA ≤ 50,000 = Sales Manager · เกิน = + Sales Director · ราคา Direct ต่ำกว่า Price List > 0% = Sales Director · Override Quota · `approval.settings` เท่านั้น · Audit ก่อน / หลัง · CR7A-APPROVAL-LIMIT ผ่าน |
| A7 | หน้าหลัก 6 บัญชีใหม่ | ✅ เสร็จ | CEO = การ์ด Sales Director · Sales TT (ออเดอร์ของฉัน · คืนสินค้า) · Sales MT (รอตรวจฝากขาย · Quota MT) · Marcom / หัวหน้า (คำขอไม่คิดเงิน · Quota ไม่ขาย) · Admin Direct (ออเดอร์ Direct · คืนสินค้า) · CR7A-HOME ผ่าน |
| A8 | `SupUAT.cr07Access` 17 บัญชี × ทุกหน้า | ✅ เสร็จ | 510 แถว · บัญชีเดิม 11 บัญชี (330 แถว) = v1.6 ทุกช่อง (เทียบ `uat/CR-06-UAT-2026-11-26/raw/access-table.txt`) · ไฟล์ `<รอบ>/raw/cr07-access-table.txt` |
| T0 | ระหว่างทำ | ✅ 35 / 35 | `uat/headless/20261203-192313-T0-07a` · smoke 12/12 · cr07a 1440 11/11 · 390 12/12 · console 0 (รอบแรก `191903` ไม่ผ่าน 2 ข้อ = ค่าคาดหวังของเทสต์: po.approve ค่าเริ่ม = Admin MT ตามเอกสาร · SCOPE-TT เทียบชื่อคู่ค้าซ้ำกับคำอื่น → เทียบเลขออเดอร์แทน) |
| ภาพหน้าจอ | Login + เมนู 6 บัญชีใหม่ ที่ 1440 | ✅ เสร็จ | `uat/CR-07a/shots-run/shots/` 9 ภาพ (login · ceo · sales-mt · sales-tt · sa-direct · marcom · marcom-lead · สิทธิ์ · วงเงิน) · สิทธิ์ / วงเงิน ถ่ายใหม่ที่ `shots-run2/shots/` |
| Release | v1.7.1 | ✅ | version.js (1.7.1 · CR-07a) · `?v=1.7.1` 55 จุดใน index.html (+ `cr07-roles.js`) |
| T1 | จบ CR ย่อย | ✅ 290 / 290 · 8.5 นาที | `uat/headless/20261203-192937-T1-07a` · 11 ชุด: smoke · cr07a 1440 / 390 · cr06 1440 / 390 · all · cr05 1440 / 390 · cr04 1440 / 390 · phase3A · `uat-compare.py` = ชุดเดิม 8 ชุดเหมือน v1.6.0 ทุกข้อ · ตารางสิทธิ์ CR-06 เหมือนทุกแถว · console 0 (รอบ 19:25 เริ่มก่อนแก้คำ Director → หยุด รันใหม่) |

**ปิด 07a: 19:40** · ใช้ 31 นาที (งบ 40) · ไม่มีข้อที่ถอยกลับ · Open issues OI-1–OI-4 ใน README · 07b ในตาราง 0.2 ยังเป็น Draft → หยุดรอ
