/* ops-help.js — v1.9.6 · "ⓘ" on every page (asked 4 Dec 2026)
   The "ⓘ เกี่ยวกับหน้านี้" button is only "ⓘ" now (title / aria-label keep the words) and every page has one: a click opens the panel under the header with
   "วิธีใช้หน้านี้" (how the page works, 3–4 steps) followed by the page notes CR-05 already moved there (locks · data source · Supply feed line).
   Closed until the user opens it (remembered per page and user, the CR-05 key). The Supply period chip ⓘ is folded into the same one.
   คำสั่งซื้อ drops its subtitle (the guide says it). Texts name no partner (the no-leak check reads the panel). */
Object.assign(dict.th,{hpHow:'วิธีใช้หน้านี้'});Object.assign(dict.en,{hpHow:'How this page works'});
const HP={
 overview:[['ศูนย์รวมงานของคุณ: การ์ด "งานที่รอคุณ" เรียงตามความเร่งด่วน กดแล้วไปที่งานนั้นทันที','ตัวเลขสรุป (KPI) แสดงตามบทบาทและช่องทางที่คุณได้รับสิทธิ์','ใช้ปุ่มลัดด้านบนเพื่อสร้างออเดอร์หรือเปิดหน้าที่ใช้บ่อย'],
  ['Your command center: "waiting for you" cards sorted by urgency — click one to open that work','KPI tiles follow your role and the channels you may see','Use the shortcuts on top to create an order or open the pages you use most']],
 orders:[['ออเดอร์ทุกช่องทางในหน้าเดียว — ค้นหา / กรองวันที่ ช่องทาง ประเภทออเดอร์ ด้านบน','เอกสารที่ยังขาดดูจากคอลัมน์ "งานถัดไป" และ "เลขที่เอกสาร" · ตัวกรอง "เอกสาร" เลือกออเดอร์ที่ยังไม่มี SO / ยังไม่มี IV ได้ · เอกสารคลังพิมพ์ที่ Shipping','แท็บขั้นตอน รับออเดอร์ → ส่งถึง · "รอฉันทำ" = ออเดอร์ที่ถึงคิวคุณ','กดเลขออเดอร์เพื่อเปิดรายละเอียด · ปุ่มในคอลัมน์ "งานถัดไป" คือขั้นต่อไปที่ทำได้','เลข Order (ระบบ) = OR + ปีเดือน + เลขรัน 5 หลัก ใต้เลขคือ PO ลูกค้า / เลขออเดอร์ของช่องทาง · "เลขที่เอกสาร" = SO / IV / TS ล่าสุดจาก TRCLOUD (เช่น IV261200035 Ref SO261200029)','Export Excel ได้ทุกแถวตามตัวกรอง พร้อมเลข SO / IV / TS / CN'],
  ['Every channel\'s orders on one page — search and filter date, channel and order type on top','What is still missing shows in the "Next step" and "Document no." columns · the "Document" filter picks orders without an SO / IV · warehouse papers print in Shipping','Stage tabs from received to delivered · "Mine" = orders waiting for you','Click an order number for its details · the "next" button is the step you can take','Order no. (system) = OR + YYMM + a 5-digit running number; under it the customer PO / the channel order number · "Document no." = the latest SO / IV / TS from TRCLOUD (e.g. IV261200035 Ref SO261200029)','Export Excel downloads every row the filters keep, with the SO / IV / TS / CN numbers']],
 orderEntry:[['เลือกประเภท: PO (MT) · TT · Direct · ไม่คิดเงิน (Tester / KOL / Affiliate)','เลือกลูกค้าและสินค้า ระบบตรวจ Quota และสต็อกให้ทันที','บันทึก Draft หรือส่งตรวจ (Submit) — ออเดอร์ไปที่ "คำสั่งซื้อ"','ด้านล่างคือรายการที่คุณสร้างล่าสุด ติดตามสถานะได้ที่นี่'],
  ['Pick the type: PO (MT) · TT · Direct · non-sale (Tester / KOL / Affiliate)','Pick the customer and products — quota and stock are checked at once','Save a draft or submit — the order moves to Orders','Below: the orders you created lately, with their status']],
 poTicket:[['PO ที่ลูกค้า MT ส่งเข้ามา 1 ใบ = 1 Ticket พร้อมเวลา SLA','กดแถวเพื่อเปิด Ticket ดูเอกสาร PO และรายการสินค้า','กด "สร้าง Order จาก PO Ticket" เพื่อเปิดออเดอร์ · Ticket ปิดเมื่อออเดอร์ส่งถึงและเอกสารครบ'],
  ['One customer PO (MT) = one ticket with its SLA clock','Click a row to open the ticket: PO paper and lines','"Create order from PO ticket" opens the order · the ticket closes when the order is delivered with all documents']],
 workQueue:[['แท็บ "รายการจัดส่ง": ออเดอร์ที่ต้องส่ง แยกขั้น หยิบ › จองขนส่ง › กำลังส่ง › ส่งแล้ว','ติ๊กเลือกหลายออเดอร์ → พิมพ์ใบหยิบ / ใบส่งของ (DN) / Label / สำเนาเอกสาร หรือจองขนส่งพร้อมกัน','กด "ติดตาม" เพื่อดูสถานะพัสดุทีละขั้น · ส่งออก Excel ได้','แท็บ "คิวงาน" คืองานส่งมอบเดิม (WMS · ใบส่งมอบ)'],
  ['"Shipping list" tab: orders to ship by step — pick › book › in transit › delivered','Tick several orders → print pick list / DN / labels / document copies, or book the courier at once','"Track" shows the parcel step by step · export to Excel','The "Work queue" tab keeps the handover work (WMS · manifests)']],
 reviewQueue:[['งานที่ต้องอนุมัติ แยกแท็บ เช่น Quota · ราคา / เครดิต · ไม่คิดเงิน','เปิดรายการ ตรวจเหตุผลและตัวเลข แล้วอนุมัติหรือไม่อนุมัติพร้อมเหตุผล','คนขอกับคนอนุมัติต้องเป็นคนละคน — รายการของคุณเองจะรอผู้อนุมัติอื่น'],
  ['Items to approve, in tabs such as quota · price / credit · non-sale','Open an item, check the reason and numbers, approve or reject with a reason','The requester never approves their own item — yours waits for another approver']],
 returns:[['รับคำขอคืนสินค้า → รับของ → ตรวจสภาพ (ดี / เสีย)','ตรวจแล้วออก CN (Credit Note) อ้างอิง Invoice เดิม','สินค้าสภาพดีที่อายุเหลือน้อยไปที่ จัดการ Stock › Near Expiry'],
  ['Return request → receive → inspect (good / damaged)','After inspection issue the CN against the original invoice','Good returns with short life go to Stock management › Near Expiry']],
 documents:[['เอกสาร SO / IV / CN ที่อ่านจาก ERP (จำลอง ไม่ได้เชื่อม API จริง)','ค้นด้วยเลขออเดอร์ / SO / IV / CN เพื่อดูชุดเอกสารของออเดอร์นั้น','กด "ดูรายละเอียด" เพื่อดูรายการสินค้าและสถานะเอกสาร'],
  ['SO / IV / CN read from the ERP (simulated, no live API)','Search by order / SO / IV / CN number to see that order\'s document set','"Details" shows the lines and the document status']],
 allocation:[['Quota ต่อคู่ค้า × SKU: อนุมัติ · จอง · ล็อก · ใช้แล้ว · ว่าง','แท็บ "Quota ไม่พอ / ใช้ไม่ทัน" เลือกหลายแถว → จับคู่โยกเป็น Batch ได้ทันที','⤓ Excel ส่งออก Quota ไปแก้ แล้ว ⤒ นำเข้ากลับ — เดือนนี้ = โยก (ยอดรวมต่อ SKU ต้องเท่าเดิม) · เดือนหน้า = ตั้งรอบใหม่','แท็บอื่น: Batch · รอบ Quota · Quota ไม่คิดเงิน · ตามขั้นออเดอร์'],
  ['Quota per partner × SKU: approved · reserved · locked · used · free','"Quota short / unused" tab: pick rows → pair them into one transfer batch','⤓ Excel out, edit, ⤒ import back — this month = moves (SKU totals unchanged) · next month = a new cycle','Other tabs: batches · cycles · non-sale quota · by order stage']],
 sqStock:[['สต็อกคลังสินค้า: การ์ด All SKUs · Stock-out Risk · Over Stock Risk · Near Expiry — กดการ์ดเพื่อดูรายการของเรื่องนั้น','สต็อก + PO กำลังเข้า เทียบ Run Rate และคาดการณ์ 1 / 3 / 6 เดือน · Proj = สต็อกคลัง + ฝากขาย + PO กำลังเข้า − Run Rate (Run Rate จากยอดขาย 4 สัปดาห์ล่าสุด)','คอลัมน์ Quota คงเหลือ = ตัวเลขเดียวกับหน้า การจัดการ Quota · กดแถวเพื่อดู Quota 4 ช่องทาง เทียบสต็อกพร้อมจัดสรร — Planner / Sales Director ปรับแล้วเพิ่มเข้ารายการจัดสรร (Sales Director อนุมัติ) · Sales ขอ Quota เพิ่ม','แต่ละแถวคือรายการ S&OP: ดำเนินการ · ไม่ดำเนินการ (ใส่เหตุผล) · มอบหมาย — ทุกการทำบันทึกใน Action log','สต็อกฝากขายเป็น Phase 3 · ของเข้าล่าช้า (Phase 3) อยู่ที่หน้า PO Supplier และ CN'],
  ['Warehouse stock: cards All SKUs · Stock-out Risk · Over Stock Risk · Near Expiry — click a card for its list','Stock + inbound PO against the run rate, projected 1 / 3 / 6 months · Proj = warehouse + consignment + inbound PO − run rate (run rate from the last 4 weeks of sales)','The Quota left column = the same numbers as the Quota page · click a row for the 4 pools against the stock ready to allocate — the Planner / Sales Director changes them into the allocation set (the Sales Director approves) · Sales ask for more','Each row is an S&OP item: act · drop (with a reason) · assign — all logged in the action log','Consignment stock is Phase 3 · Late inbound (Phase 3) is on the Supplier POs & CN page']],
 sqsCons:[['Phase 3 — Phase 1 ยังไม่จัดการสต็อกฝากขาย หน้านี้แสดงไว้ดูภาพรวม','ฝากขายใกล้หมด: สาขาของคู่ค้าที่ของใกล้หมดหรือขาด → เติมสินค้า · ฝากขายค้างนาน: ขายช้า สัปดาห์คงเหลือ (WOS) เกินเกณฑ์ → เรียกคืน / โอนย้าย','แต่ละแถวคือรายการ S&OP: ดำเนินการ · ไม่ดำเนินการ (ใส่เหตุผล) · มอบหมาย — ทุกการทำบันทึกใน Action log'],
  ['Phase 3 — Phase 1 does not manage consignment stock yet; this tab is for reference','Low consignment stock: partner branches running low or out → refill · Slow consignment stock: weeks of stock above the limit → recall / transfer','Each row is an S&OP item: act · drop (with a reason) · assign — all logged in the action log']],
 sqsLate:[['Phase 3 — PO Supplier ที่เลยกำหนดวันเข้าคลัง หรือ Supplier แจ้งเลื่อน ETA (ย้ายมาจากหน้าจัดการ Stock)','คอลัมน์ ของหมด สีแดง = ของจะหมดก่อน PO เข้า → ประสาน Supplier เร่งส่ง','แต่ละแถวคือรายการ S&OP: ดำเนินการ · ไม่ดำเนินการ (ใส่เหตุผล) · มอบหมาย — ทุกการทำบันทึกใน Action log'],
  ['Phase 3 — supplier POs past their due date, or whose ETA the supplier moved (moved here from Stock management)','A red stock-out date = stock runs out before the PO lands → ask the supplier to expedite','Each row is an S&OP item: act · drop (with a reason) · assign — all logged in the action log']],
 sqCount:[['ผลนับ / รายงานสต็อกจากคู่ค้า เทียบกับสต็อกฝากขายที่ระบบคำนวณ','แถวที่ต่างเกินเกณฑ์ = ต้องตรวจสอบหรือปรับยอด','นำเข้าผลนับใหม่ได้ที่ การจัดการข้อมูล › นำเข้าสต็อกฝากขาย'],
  ['Partner counts / stock reports against the calculated consignment stock','Rows over the tolerance need a check or an adjustment','Import new counts in Data management › Consignment stock import']],
 supOverview:[['ภาพรวม Supply: สต็อก · ความเสี่ยงขาด / หมดอายุ · ฝากขาย ณ วันที่ข้อมูล','กดการ์ดเพื่อไปหน้ารายละเอียดของเรื่องนั้น','ข้อมูลมาจากชุดข้อมูล Supply + ออเดอร์ใน Ops (อ่านอย่างเดียว)'],
  ['Supply at a glance: stock · stock-out / expiry risk · consignment on the data date','Click a card for that topic\'s page','Data = the Supply dataset + Ops orders (read-only)']],
 supAnalysis:[['ศูนย์รวมหน้าวิเคราะห์: ฝากขาย · เสี่ยงหมดอายุ · วางแผนสั่งผลิต · Quota vs Actual','เลือกหัวข้อเพื่อเปิดหน้าวิเคราะห์นั้น','งานที่ต้องทำจริงอยู่ใน งาน Supply'],
  ['The analysis hub: consignment · expiry risk · replenishment · quota vs actual','Pick a topic to open its analysis','The work itself lives in Supply work']],
 supStock:[['สต็อกและคาดการณ์ราย SKU: กราฟสต็อกคงเหลือเทียบยอดขาย','เลือก SKU / แบรนด์ / ช่วงเวลา ด้านบน','ใช้ประกอบการตัดสินใจสั่งผลิตและระบายสต็อก'],
  ['Stock and projection per SKU: remaining stock against sales','Pick SKU / brand / period on top','Supports production and clearance decisions']],
 stockoverview:[['สต็อกรวมจาก WMS แยกคลังและช่องทาง (อ่านอย่างเดียว)','ดูยอดพร้อมขาย (ATP) จอง และล็อก ต่อ SKU','การย้ายสต็อกระหว่างช่องทางต้องขออนุมัติ'],
  ['Total stock from the WMS by warehouse and channel (read-only)','Available (ATP), reserved and locked per SKU','Moving stock between channels needs an approval']],
 supCalendar:[['ปฏิทินของเข้า (PO) และ CN ตามวันที่','กดวันที่เพื่อดูรายการ PO / CN ของวันนั้น','PO ที่เลยกำหนดอยู่ใน Tab ของเข้าล่าช้า (Phase 3)'],
  ['Calendar of inbound POs and CNs','Click a day for its POs / CNs','Overdue POs are in the Late inbound tab (Phase 3)']],
 supSop:[['รอบ S&OP: รายการที่ต้องตัดสินใจ และ Action log ของทุกการดำเนินการ','ข้อเสนอที่รออนุมัติอยู่ในหน้านี้','กรองตามสถานะ / ผู้รับผิดชอบ เพื่อติดตามงานค้าง'],
  ['The S&OP cycle: decisions to make and the action log of everything done','Proposals waiting for approval are here','Filter by status / owner to follow open work']],
 reports:[['รายงานยอดขายและออเดอร์ตามช่วงเวลา ช่องทาง และคู่ค้า','เปลี่ยนช่วงเวลาด้วยตัวกรองด้านบน','ส่งออกเป็นไฟล์ได้ (ตามสิทธิ์)'],
  ['Sales and order reports by period, channel and partner','Change the period with the filter on top','Export to a file (if allowed)']],
 supReview:[['Supply Review รายสัปดาห์ / รายเดือน สำหรับการประชุม','สรุปสต็อก ความเสี่ยง และงานที่ต้องตัดสินใจ','ใช้ประกอบรอบ S&OP'],
  ['Weekly / monthly Supply review for the meeting','Stock, risks and decisions in one place','Feeds the S&OP cycle']],
 catalog:[['ข้อมูลหลักสินค้า (SKU · ชื่อ · บาร์โค้ด · ราคา · สถานะ)','ค้นหาและแก้ไขสินค้าได้ตามสิทธิ์','สถานะสินค้า (NPD · Active · Clearance · Discontinue) มีผลกับการสั่งผลิตและ Quota'],
  ['Product master (SKU · name · barcode · price · status)','Search and edit products (if allowed)','The product status (NPD · Active · Clearance · Discontinue) drives production and quota']],
 sqReview:[['ระบบเสนอให้ทบทวนสถานะสินค้าจากยอดขายและสต็อก','เปิดรายการเพื่อดูเหตุผล แล้วเปลี่ยนสถานะหรือไม่ดำเนินการ','ทุกการตัดสินใจบันทึกใน Action log'],
  ['Product status changes suggested from sales and stock','Open an item for the reason, then change the status or drop it','Every decision is logged in the action log']],
 sqData:[['ข้อมูลที่ยังไม่ครบ เช่น ต้นทุน · Lead time · บาร์โค้ด','กดรายการเพื่อไปแก้ที่ข้อมูลหลัก','ข้อมูลครบทำให้การคำนวณสต็อกและการสั่งผลิตแม่นขึ้น'],
  ['Data still missing, such as cost · lead time · barcode','Click an item to fix it in the master data','Complete data makes stock and production planning right']],
 partners:[['ข้อมูลคู่ค้าและช่องทางขาย (MT · TT · E-commerce · Direct)','แต่ละคู่ค้ากำหนดช่องทาง เงื่อนไข และผู้ดูแล','สิทธิ์การมองเห็นของผู้ใช้อิงตามช่องทางที่นี่'],
  ['Partners and sales channels (MT · TT · E-commerce · Direct)','Each partner has its channel, terms and owner','User visibility follows the channels set here']],
 customers:[['ข้อมูลลูกค้า ที่อยู่ส่งของ และที่อยู่ออกใบกำกับ','ค้นหาและแก้ไขได้ตามสิทธิ์','ใช้ตอนสร้างออเดอร์ (เลือกลูกค้าแล้วที่อยู่ขึ้นเอง)'],
  ['Customers, shipping and billing addresses','Search and edit (if allowed)','Used when creating an order (pick the customer, the addresses follow)']],
 supIntake:[['นำเข้ารายงาน Sales Out รายสัปดาห์จากคู่ค้าฝากขาย (XLSX / CSV)','จับคู่คอลัมน์และรหัสคู่ค้า → SKU ครั้งแรก ระบบจำไว้ใช้ครั้งต่อไป','Run Rate ของคู่ค้านั้นอัปเดตตามสัปดาห์ล่าสุดที่ได้รับ'],
  ['Import weekly Sales Out reports from consignment partners (XLSX / CSV)','Map the columns and partner codes → SKU once; they are reused','That partner\'s run rate moves to the latest week received']],
 ccImport:[['เลือกคู่ค้าและวันที่นับ → ⤓ Template (SKU ที่ฝากอยู่ + ยอดที่ระบบคำนวณ) ส่งให้คู่ค้ากรอก','นำเข้าไฟล์ที่กรอกกลับมา → ตรวจก่อนนำเข้า (ตรง · ไม่ตรง · ผิดพลาด)','นำเข้าแล้วไม่ทับยอดคำนวณ — ส่วนต่างขึ้นที่ ตรวจนับไม่ตรง · ลบชุดนำเข้าได้จากประวัติ'],
  ['Pick the partner and count date → ⤓ template (SKUs at that partner + calculated stock) for the partner to fill','Import the filled file → check before import (match · off · error)','The calculation is not overwritten — differences show in Count variance · delete a batch from the history']],
 supSetup:[['ข้อมูลและพารามิเตอร์ของ Supply (Lead time · Safety stock · เกณฑ์ต่าง ๆ)','เปลี่ยนชุดข้อมูลหรือรีเซ็ตข้อมูลตัวอย่างได้ที่นี่','การเปลี่ยนพารามิเตอร์มีผลกับการคำนวณทุกหน้า'],
  ['Supply data and parameters (lead time · safety stock · thresholds)','Switch or reset the dataset here','Parameter changes affect every calculation']],
 ecommerce:[['ร้านค้าออนไลน์และ Marketplace ที่เชื่อมต่อ','ดูสถานะการเชื่อมต่อและออเดอร์ที่ดึงเข้ามา','ออเดอร์ออนไลน์ไปรวมที่หน้า คำสั่งซื้อ'],
  ['Connected online stores and marketplaces','Connection status and the orders pulled in','Online orders join the Orders page']],
 erp:[['สถานะการเชื่อมต่อระบบ ERP / WMS / ขนส่ง (จำลอง)','ดูรายการที่ส่ง / รับ และรายการที่ผิดพลาด','กระทบยอดเอกสารระหว่าง OMS กับ ERP ได้ที่นี่'],
  ['ERP / WMS / courier connection status (simulated)','Messages sent / received and errors','Reconcile documents between the OMS and the ERP here']],
 access:[['บัญชีผู้ใช้ บทบาท และสิทธิ์รายการทำงาน','เปิด / ปิดสิทธิ์ทีละรายการตามบทบาท (เพดานสิทธิ์ของบทบาทยังมีผล)','การเปลี่ยนสิทธิ์บันทึกใน Audit log'],
  ['User accounts, roles and action rights','Switch rights per action for a role (the role ceiling still applies)','Right changes are logged in the audit log']],
 audit:[['บันทึกทุกการทำงานในระบบ: ใคร · ทำอะไร · เมื่อไร · ค่าก่อน / หลัง','กรองตามผู้ใช้ ประเภท และช่วงเวลา','ส่งออกได้ตามสิทธิ์'],
  ['Every action in the system: who · what · when · before / after','Filter by user, type and period','Export (if allowed)']],
 supConsign:[['สต็อกฝากขายรายคู่ค้า: คงเหลือ · ขายออก · WOS','เทียบยอดคำนวณกับผลนับล่าสุด','ใช้ตัดสินใจเติมสินค้า เรียกคืน หรือโอนย้าย'],
  ['Consignment stock per partner: remaining · sell-out · WOS','Calculated against the latest count','Decide to refill, recall or transfer']],
 supExpiry:[['ล็อตที่เสี่ยงขายไม่ทันวันขายได้สุดท้าย พร้อมมูลค่าความเสี่ยง','แนะนำการทำงาน: เร่งขาย · โอนไปช่องทางที่ขายเร็ว · CN','งานที่ต้องทำอยู่ใน จัดการ Stock › Near Expiry'],
  ['Lots that may not sell before their last sale date, with the value at risk','Suggested action: sell faster · move to a faster channel · CN','The work lives in Stock management › Near Expiry']],
 supReplen:[['แผนสั่งผลิต / สั่งซื้อ จากสต็อก Run Rate และ Lead time','ดูวันที่ต้องสั่งและจำนวนที่แนะนำต่อ SKU','ส่งเป็นข้อเสนอเข้ารอบ S&OP เพื่ออนุมัติ'],
  ['Production / purchase plan from stock, run rate and lead time','Order-by date and suggested quantity per SKU','Send as a proposal to the S&OP cycle for approval']],
 supQuota:[['Quota เทียบยอดขายจริงรายคู่ค้า × SKU','หา Quota ที่ไม่พอหรือใช้ไม่ทัน','โยก Quota ได้ที่หน้า Quota แท็บ "Quota ไม่พอ / ใช้ไม่ทัน"'],
  ['Quota against actual sales per partner × SKU','Find quota that is short or unused','Move quota on the Quota page, tab "Quota short / unused"']]
};
HP.payments=HP.shipping=HP.orders;
const HP_NO_SUB=new Set(['orders']);   // the guide says what the subtitle said
function hpHTML(v){const h=HP[v];if(!h)return'';const L=lang==='en'?h[1]:h[0];
 return`<div class="c5-note hp-help" data-hp="${esc(v)}"><b>${t('hpHow')}</b><ol>${L.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`}
function hpApply(){if(!session)return;const ph=document.querySelector('.content > .pagehead'),row=ph&&ph.querySelector('.c5-h1row');if(!row)return;
 if(HP_NO_SUB.has(view))ph.querySelectorAll(':scope > .heading > .muted').forEach(x=>x.remove());
 let box=document.getElementById('c5About'),btn=row.querySelector('[data-c5-about]');const help=hpHTML(view);
 if(!btn){if(!help)return;const key='about.'+fuKey()+'.'+((typeof C5_FAMILY!=='undefined'&&C5_FAMILY[view])||view);
  row.insertAdjacentHTML('beforeend',`<button type="button" class="c5-aboutbtn" data-c5-about="${esc(key)}" aria-expanded="false" aria-controls="c5About"></button>`);btn=row.querySelector('[data-c5-about]')}
 if(!box){box=document.createElement('div');box.className='c5-about';box.id='c5About';box.hidden=true;ph.after(box)}
 if(help&&!box.querySelector('.hp-help'))box.insertAdjacentHTML('afterbegin',help);
 btn.textContent='ⓘ';btn.classList.add('hp-i');btn.title=t('c5About');btn.setAttribute('aria-label',t('c5About'));
 const open=typeof c5Store!=='undefined'&&c5Store.get(btn.dataset.c5About,null)==='open';box.hidden=!open||!box.textContent.trim();btn.setAttribute('aria-expanded',String(open))}
const hpRender=render;render=function(){hpRender();try{hpApply()}catch(e){console.error(e)}};
if(window.Supply){const hpAr=Supply.afterRender;Supply.afterRender=function(main,A){if(hpAr)hpAr.call(this,main,A);try{hpApply()}catch(e){console.error(e)}}}
