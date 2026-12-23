/* tools/uat-ship3.js — T0 suite ship3-1440 of v1.11.16 (CR "การจัดส่งสินค้า: สถานะ 3 ค่า · เวลาสร้างเอกสาร · ลูกค้า / คู่ค้ามารับเอง · ตัดการจองรถ (จองใน WMS) ·
   เอกสารส่งของจาก Template ล็อกตาม Flow"). Loaded by tools/uat-run.js after tools/uat-r119.js (replaces tools/uat-ship2.js); adds SupUAT.ship3().
   SHIP3-1 … SHIP3-16 + SHIP3-SMOKE · Root Admin · 1440. Read-only checks run first on the untouched seed, then the ones that print / schedule / confirm. Also loads tools/uat-poticket3.js (suite poticket3 · since v1.11.17). */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const sc = document.createElement('script'); sc.src = 'tools/uat-poticket3.js?v=' + Date.now(); document.head.appendChild(sc); const sc2 = document.createElement('script'); sc2.src = 'tools/uat-r118.js?v=' + Date.now(); document.head.appendChild(sc2); const sc3 = document.createElement('script'); sc3.src = 'tools/uat-q20.js?v=' + Date.now(); document.head.appendChild(sc3);   // v1.11.18 suite r118
  const Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
  const vis = el => el ? (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim() : '';
  const closeModal = () => { const m = document.getElementById('modal'); if (m && m.open) m.close(); };
  const go = async v => { if (typeof cr6DwClose === 'function') cr6DwClose(); closeModal(); global.navigate(v); global.render(); await wait(400); };
  const ship = async p => { await go('workQueue'); R4S.sel.clear(); Object.assign(R4S, { view: 'list', ch: 'all', st: 'all', date: 'all', due: 'all', courier: 'all', q: '', page: 1, per: 50, dk: 'doc', sort: 'due' }, p || {}); render(); await wait(350); };
  const row = id => Q(`#page tr[data-r4s-row="${id}"]`);
  const chipOf = (id, ty) => Q(`#page [data-r14-chips="${id}"] [data-r14-dc="${ty}"]`);
  const job = async ms => { for (let i = 0; i < (ms || 60); i++) { const j = R14.last; if (j && !j.busy && (j.head || j.error)) return j; await wait(250); } return R14.last; };   // head is read just after busy turns false
  const pdfFile = name => new File([r14Pdf([r14Jpeg(r14NoteCv({ name }, 'UAT'))])], name, { type: 'application/pdf' });
  const setFiles = async (inp, files) => { const dt = new DataTransfer(); files.forEach(f => dt.items.add(f)); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true })); await wait(250); };
  const change = async (el, v) => { el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); await wait(350); };
  /** the strings a Template page draws (r14Txt is the text writer of every page) */
  const drawn = (fn) => { const B = global.r14Txt, out = []; global.r14Txt = function (g, s) { out.push(String(s)); return B.apply(this, arguments); }; try { fn(); } finally { global.r14Txt = B; } return out; };
  const BOOK = /จองรถ|จองใหม่|Shippop · จองแล้ว|เลยรอบรับ|รอ Courier รับ/;

  async function ship3() {
    const res = [], step = (id, pass, info) => res.push(Object.assign({ id, pass: !!pass }, info === undefined ? {} : { info })), before = S.errors.length;
    const defSt = R4S.st;
    await S.login('root'); global.SHIP_NO_PRINT = true; if (typeof r7pOff === 'function' && r7pOff()) smpRebuild(); await wait(300);
    if (typeof r16Shape === 'function') { r16Shape(true); persist(); }
    const pB = r16PartnerB(), A0 = () => r4sAll();

    // 1 · chips: ทั้งหมด · รอจัดส่ง · จัดส่งแล้ว · ส่งถึงแล้ว | ⚑ มีปัญหา · 📄 เอกสารขาด · 📄 ยังไม่พิมพ์ · 🖨 พิมพ์ซ้ำ · default รอจัดส่ง · old addresses
    const f1 = { defSt }; await go('workQueue'); R4S.st = 'wait'; render(); await wait(300);
    f1.chips = QA('#page [data-r4s-chips] [data-r4s-st]').map(b => b.dataset.r4sSt); f1.labels = QA('#page [data-r4s-chips] [data-r4s-st]').map(b => vis(b).replace(/\s*\d+$/, ''));
    f1.on = (Q('#page [data-r4s-chips] .r4s-chip.on') || {}).dataset; f1.on = f1.on && f1.on.r4sSt;
    f1.urlA = r14StFromUrl('to-book'); f1.urlB = r14StFromUrl('booked'); f1.urlC = r14StFromUrl('need'); f1.urlD = r14StFromUrl('in-transit');
    step('SHIP3-1 CHIPS (ทั้งหมด · รอจัดส่ง · จัดส่งแล้ว · ส่งถึงแล้ว + ⚑ มีปัญหา / 📄 เอกสารขาด / 📄 ยังไม่พิมพ์ / 🖨 พิมพ์ซ้ำ · ค่าเริ่มต้น รอจัดส่ง · ไม่มี ต้องส่ง / รอจองรถ / จองรถแล้ว · ?status=to-book|booked|need → รอจัดส่ง · in-transit → จัดส่งแล้ว)',
      f1.chips.join() === 'all,wait,ship,done,problem,docmiss,unprinted,reprint' && f1.labels.join('|') === 'ทั้งหมด|รอจัดส่ง|จัดส่งแล้ว|ส่งถึงแล้ว|⚑ มีปัญหา|📄 เอกสารขาด|📄 ยังไม่พิมพ์|🖨 พิมพ์ซ้ำ'
      && f1.defSt === 'wait' && f1.on === 'wait' && !f1.labels.some(x => /ต้องส่ง|รอจองรถ|จองรถแล้ว/.test(x)) && [f1.urlA, f1.urlB, f1.urlC].every(x => x === 'wait') && f1.urlD === 'ship', f1);

    // 2 · no กำลังจัดส่ง anywhere (Shipping · orders tabs · Home · Stepper · Export · words)
    const f2 = {}, T2 = []; await ship(); T2.push(vis(Q('#page'))); await go('orders'); T2.push(vis(Q('#page'))); f2.tab5 = vis(Q('#page [data-cr4-tab="s5"]')); await go('overview'); T2.push(vis(Q('#page')));
    const o5 = A0().find(r => r.st === 'ship'); if (o5) { r7pOpen(o5.id); await wait(450); T2.push(vis(Q('#cr6Drawer'))); f2.step5 = vis(Q('#cr6Drawer [data-cr7-step="5"] b')); cr6DwClose(); await wait(80); }
    await ship(); r4sXls(); f2.xls = (R16.xls || []).map(x => x.Status); T2.push(JSON.stringify(R16.xls || []));
    f2.hits = T2.map(x => /กำลังจัดส่ง/.test(x)); f2.dict = Object.keys(dict.th).filter(k => /กำลังจัดส่ง/.test(String(dict.th[k]))).slice(0, 5);
    step('SHIP3-2 NO-OLD-NAME (ไม่มี กำลังจัดส่ง ในหน้า Shipping · แท็บออเดอร์ · Home · Stepper · Export · Stage 5 = จัดส่งแล้ว)',
      f2.hits.every(x => !x) && !f2.dict.length && /จัดส่งแล้ว/.test(f2.tab5) && /จัดส่งแล้ว/.test(f2.step5 || '') && f2.xls.includes('จัดส่งแล้ว'), f2);

    // 3 · every row: สร้างเอกสาร … · รอจัดส่ง rows: ⏱ … (orange = over the SLA)
    const f3 = {}; await ship(); const R3 = QA('#page tr[data-r4s-row]'); f3.rows = R3.length; f3.docat = R3.filter(tr => /สร้างเอกสาร \d/.test(vis(tr.querySelector('[data-r16-docat]')))).length;
    const W3 = R3.filter(tr => tr.dataset.st === 'wait'); f3.wait = W3.length; f3.age = W3.filter(tr => /^⏱ .+ นับจากสร้างเอกสาร$/.test(vis(tr.querySelector('[data-r16-age]')))).length;
    f3.other = R3.filter(tr => tr.dataset.st !== 'wait' && tr.querySelector('[data-r16-age]')).length; const ov = Q('#page [data-r16-age="over"]'), ok = Q('#page [data-r16-age="ok"]');
    f3.overCol = ov && getComputedStyle(ov).color; f3.okCol = ok && getComputedStyle(ok).color;
    step('SHIP3-3 DOC-TIME (ทุกแถวมี สร้างเอกสาร … · แถวรอจัดส่งมี ⏱ … นับจากสร้างเอกสาร · เกิน SLA เป็นสีส้ม)',
      f3.rows === A0().length && f3.docat === f3.rows && f3.wait > 0 && f3.age === f3.wait && !f3.other && !!ov && !!ok && f3.overCol !== f3.okCol && /rgb\(194, 65, 12\)/.test(f3.overCol), f3);

    // 4 · date filter by document date / order date · sort สร้างเอกสารก่อน · Excel time columns
    const f4 = {}; const rd = A0().find(r => r.dday && r.day && r.dday !== r.day), today = rd ? rd.dday : dateKey(Date.now()); await ship({ date: 'custom', from: today, to: today }); const A4 = A0();
    f4.expDoc = A4.filter(r => r.dday === today).length; f4.expOrd = A4.filter(r => r.day === today).length; f4.doc = +Q('#page [data-r4s-count]').dataset.r4sCount;
    await change(Q('#page [data-r16-dk]'), 'order'); f4.ord = +Q('#page [data-r4s-count]').dataset.r4sCount; f4.dk = R4S.dk;
    await ship(); await change(Q('#page [data-r4s-sort]'), 'docOld'); const ds = QA('#page [data-r16-docat]').map(x => +x.dataset.r16Docat); f4.sorted = ds.every((x, i) => !i || ds[i - 1] <= x); f4.sort = R4S.sort;
    r4sXls(); const X = (R16.xls || [])[0] || {}; f4.cols = ['สร้างเอกสาร', 'จัดส่ง', 'ส่งถึง / รับของ', 'วิธีส่ง', 'ชั่วโมงจากสร้างเอกสารถึงจัดส่ง'].filter(k => k in X);
    f4.shipHrs = (R16.xls || []).filter(x => x['ชั่วโมงจากสร้างเอกสารถึงจัดส่ง'] !== '').length;
    step('SHIP3-4 DATE-SORT-XLS (ตัวกรองวันที่ สลับ วันที่สร้างเอกสาร / วันที่สั่ง · เรียง สร้างเอกสารก่อน · Excel มีคอลัมน์เวลาใหม่)',
      f4.doc === f4.expDoc && f4.ord === f4.expOrd && f4.expDoc !== f4.expOrd && f4.dk === 'order' && f4.sorted && f4.sort === 'docOld' && ds.length > 5 && f4.cols.length === 5 && f4.shipHrs > 0, f4);

    // 5 · วิธีส่ง = ลูกค้ามารับเอง → pickup orders only
    const f5 = {}; await ship(); const msel = Q('#page [data-r16-msel]'); f5.opts = [...msel.options].map(o => o.textContent);
    await change(Q('#page [data-r16-msel]'), 'pickup'); const R5 = QA('#page tr[data-r4s-row]'); f5.n = R5.length; f5.exp = A0().filter(r => r.m === 'pickup').length; f5.allPick = R5.every(tr => tr.dataset.r16M === 'pickup');
    await change(Q('#page [data-r16-msel]'), 'platform'); f5.plat = QA('#page tr[data-r4s-row]').every(tr => tr.dataset.r16M === 'platform') && QA('#page tr[data-r4s-row]').length > 0;
    step('SHIP3-5 METHOD-FILTER (วิธีส่ง = ทุกวิธี · Courier (ทุกเจ้า) · Courier: … · ยังไม่มีเลขพัสดุ · ลูกค้ามารับเอง · Platform จัดส่ง · เลือก ลูกค้ามารับเอง → เหลือเฉพาะออเดอร์มารับเอง)',
      f5.opts[0] === 'ทุกวิธี' && f5.opts[1] === 'Courier (ทุกเจ้า)' && f5.opts.some(x => /^Courier: /.test(x)) && f5.opts.includes('ยังไม่มีเลขพัสดุ') && f5.opts.includes('ลูกค้ามารับเอง') && f5.opts.includes('Platform จัดส่ง')
      && f5.n === f5.exp && f5.n >= 5 && f5.allPick && f5.plat, f5);

    // 12 · no truck booking anywhere · Courier รอจัดส่ง = รอ WMS จัดส่ง
    const f12 = {}, T12 = []; await ship(); T12.push(vis(Q('#page')).replace(t('fuSubtitle'), ''));
    f12.btn = QA('#page [data-r4s-act="book"],#page [data-r4s-bookall],#page [data-r14-bulkbook],#page [data-r4s-bulk="book"]').length;
    const cw = A0().filter(r => r.sub === 'wait'); f12.wait = cw.length; f12.waitNx = cw.filter(r => row(r.id) && row(r.id).querySelector('[data-r16-nx="waitwms"]') && vis(row(r.id).querySelector('[data-r16-nx="waitwms"]')) === 'รอ WMS จัดส่ง').length;
    QA('#page [data-r4s-sel]').slice(0, 3).forEach(x => { x.click(); }); await wait(300); T12.push(vis(Q('[data-r4s-bulkbar]'))); R4S.sel.clear(); render(); await wait(200);
    await go('orders'); T12.push(vis(Q('#page'))); await go('overview'); T12.push(vis(Q('#page')));
    const o4 = A0().find(r => r.sub === 'wait'); if (o4) { r7pOpen(o4.id); await wait(450); T12.push(vis(Q('#cr6Drawer'))); cr6DwClose(); await wait(80); }
    f12.hits = T12.map(x => (x.match(BOOK) || [''])[0]);
    step('SHIP3-12 NO-BOOKING (ไม่มีปุ่ม / สถานะ / ป้าย จองรถ ในหน้า Shipping · แถบเลือกหลายแถว · ออเดอร์ · Home · แผงออเดอร์ · Courier รอจัดส่ง = รอ WMS จัดส่ง)',
      f12.hits.every(x => !x) && !f12.btn && f12.wait > 0 && f12.waitNx === f12.wait, f12);

    // 13 · delivery document per flow (MTC SO · MTO IV · Online SO · NS TS) · no upload · Template PDF
    const f13 = {}; await ship(); const A13 = A0(), pick13 = ch => A13.find(r => r.ch === ch && r.o.r16m !== 'pickup' && cr7Kind(r.o) !== 'marketplace' && r.docs.find(x => x.ty === 'dl').files.length);
    f13.lab = {}; for (const ch of ['MTC', 'MTO', 'ON', 'NS']) { const r = pick13(ch); f13.lab[ch] = r ? vis(chipOf(r.id, 'dl')).replace(/\s*🖨$/, '') : null; }
    f13.mk = A13.filter(r => cr7Kind(r.o) === 'marketplace').every(r => !chipOf(r.id, 'dl'));
    const r13 = pick13('MTO'), d13 = r13 && r14Files(r13.o, 'dl')[0]; f13.up = r13 ? r14Upload(r13.id, 'dl', pdfFile('x.pdf')).error : null;
    if (r13) { chipOf(r13.id, 'dl').click(); await wait(450); f13.pvRep = !!Q('#modal [data-r14-pvrep]'); f13.pvPrint = !!Q('#modal [data-r14-pvprint]'); closeModal(); }
    f13.txt = d13 ? drawn(() => r16DrawDl(r13.o, d13)) : []; f13.tpl = ['ใบกำกับภาษี / ใบแจ้งหนี้ (IV)', 'ผู้รับสินค้า', 'ผู้มีอำนาจลงนาม', 'จำนวนเงินสุทธิ'].filter(x => f13.txt.some(s => s.includes(x)));
    f13.sku = d13 ? getOrderLines(r13.o).every(l => f13.txt.includes(l.sku)) : false; f13.txt = f13.txt.length;
    step('SHIP3-13 DELIVERY-DOC (ชิปเอกสารส่งของตาม Flow: MT ฝากขาย Case 1 = SO · MT ขายขาด = IV · Online = SO · ไม่คิดเงิน = TS · Marketplace ไม่มี · อัปโหลดไม่ได้ · พิมพ์เป็น PDF จาก Template)',
      f13.lab.MTC === 'SO' && f13.lab.MTO === 'IV' && f13.lab.ON === 'SO' && f13.lab.NS === 'TS' && f13.mk && f13.up === 'r16NoUp' && f13.pvRep === false && f13.pvPrint && f13.tpl.length === 4 && f13.sku, f13);

    // 15 · ชิ้น = pieces only (no "n SKU" line)
    const f15 = {}; await ship(); f15.cells = QA('#page .r14-cq').map(vis); f15.bad = f15.cells.filter(x => /SKU/i.test(x) || !/^[\d,]+$/.test(x));
    step('SHIP3-15 PCS-ONLY (คอลัมน์ ชิ้น แสดงจำนวนชิ้นอย่างเดียว ไม่มีบรรทัด n SKU)', f15.cells.length > 0 && !f15.bad.length, { n: f15.cells.length, bad: f15.bad.slice(0, 3) });

    // 16 · print status: ยังไม่พิมพ์ → ✓ พิมพ์แล้ว → ✓ พิมพ์แล้ว ×2 + tooltip · chip พิมพ์ซ้ำ
    const f16 = {}; await ship(); const r16r = A0().find(r => r.st === 'wait' && r.m === 'courier' && r.docs.find(x => x.ty === 'dl').files.some(f => !r14Prt(f)) && r16DlType(r.o) === 'iv');
    const ps = id => { const el = Q(`#page [data-r14-chips="${id}"] [data-r16-dw="dl"] [data-r16-ps]`); return el ? { k: el.dataset.r16Ps, txt: vis(el), tip: el.title } : null; };
    f16.reprint0 = A0().filter(r => r.reprint).length;
    if (r16r) {
      f16.id = r16r.id; f16.s0 = ps(r16r.id);
      chipOf(r16r.id, 'dl').click(); await wait(400); Q('#modal [data-r14-pvprint]').click(); await job(); await wait(300); closeModal(); render(); await wait(300); f16.s1 = ps(r16r.id); f16.mark1 = R16.mark;
      chipOf(r16r.id, 'dl').click(); await wait(400); Q('#modal [data-r14-pvprint]').click(); await job(); await wait(300); closeModal(); render(); await wait(300); f16.s2 = ps(r16r.id); f16.mark2 = R16.mark;
      f16.reprint1 = A0().filter(r => r.reprint).length; await ship({ st: 'reprint' }); f16.inChip = !!row(r16r.id) && QA('#page tr[data-r4s-row]').every(tr => A0().find(r => r.id === tr.dataset.r4sRow).reprint);
      f16.chipN = +((Q('#page [data-r4s-st="reprint"]') || {}).dataset || {}).n;
      await ship({ st: 'unprinted' }); f16.unp = QA('#page tr[data-r4s-row]').length > 0 && QA('#page tr[data-r4s-row]').every(tr => tr.querySelector('[data-r16-ps="no"]'));
    }
    step('SHIP3-16 PRINT-STATUS (ยังไม่พิมพ์ → พิมพ์ IV = ✓ พิมพ์แล้ว → พิมพ์อีกครั้ง = ✓ พิมพ์แล้ว ×2 + Tooltip ครั้งที่ · ผู้พิมพ์ · เวลา · ชิป พิมพ์ซ้ำ / ยังไม่พิมพ์ กรองถูก)',
      !!r16r && f16.s0 && f16.s0.k === 'no' && f16.s0.txt === 'ยังไม่พิมพ์' && f16.s1 && f16.s1.k === 'ok' && f16.s1.txt === '✓ พิมพ์แล้ว' && f16.mark1 === 'ต้นฉบับ'
      && f16.s2 && f16.s2.k === 'rep' && f16.s2.txt === '✓ พิมพ์แล้ว ×2' && /ครั้งที่ 1 · .+ · \d/.test(f16.s2.tip) && /ครั้งที่ 2 · /.test(f16.s2.tip) && f16.reprint1 === f16.reprint0 + 1 && f16.inChip && f16.chipN === f16.reprint1 && f16.unp, f16);

    // 14 · PO from PO Ticket only (no upload) · label / other upload · bulk upload never PO · header เอกสารส่งของ (n) · reprint = สำเนา watermark
    const f14 = {}; await ship(); const A14 = A0(), rPo = A14.find(r => r.docs.find(x => x.ty === 'po').use), rLab = A14.find(r => r.m === 'courier' && r.st === 'wait');
    f14.poUp = rPo ? r14Upload(rPo.id, 'po', pdfFile('po.pdf')).error : null;
    if (rPo) { chipOf(rPo.id, 'po').click(); await wait(400); f14.poRep = !!Q('#modal [data-r14-pvrep]'); closeModal(); }
    f14.lab = rLab ? r14Upload(rLab.id, 'label', pdfFile('label-' + rLab.id + '.pdf')).ok : false; f14.oth = rLab ? r14Upload(rLab.id, 'other', pdfFile('note.pdf'), { sub: 'misc', subName: 'UAT' }).ok : false;
    const po = rPo ? shipPoRef(rPo.o) : 'PO-X', iv = (A14.find(r => r16DlType(r.o) === 'iv') || {}).doc || 'IV261200001';
    f14.g = [r14Guess(po + '.pdf').ty, r14Guess(iv + '.pdf').ty, r14Guess('label-' + (rLab ? rLab.id : 'x') + '.pdf').ty];
    await ship(); f14.hdr = QA('#page [data-r14-printty]').map(b => vis(b).replace(/\s*\(\d+\)$/, '')); f14.hdrDl = vis(Q('#page [data-r14-printty="dl"]'));
    r14AskBulkUp(); await wait(250); await setFiles(Q('#modal [data-r14-bufiles]'), [pdfFile(po + '.pdf')]); f14.buTy = [...(Q('#modal [data-r14-buty="0"]') || { options: [] }).options].map(o => o.value); closeModal();
    if (r16r) { const f = r14Files(r16r.o, 'dl')[0]; R16.mark = ''; await r14PrintParts([{ o: r16r.o, f }], 'UAT'); await job(); f14.mark3 = R16.mark; closeModal(); }
    step('SHIP3-14 DOC-RULES (PO มาจาก PO Ticket อัปโหลด / แทนที่ไม่ได้ · ใบปะหน้า / อื่น ๆ อัปโหลดได้ · อัปโหลดหลายไฟล์ไม่จับเป็น PO · หัวตาราง PO / เอกสารส่งของ / ใบปะหน้า / อื่น ๆ · พิมพ์ซ้ำ = ลายน้ำ สำเนา · พิมพ์ครั้งที่ n)',
      !!rPo && f14.poUp === 'r16NoUp' && f14.poRep === false && f14.lab && f14.oth && f14.g[0] === 'other' && f14.g[1] === 'other' && f14.g[2] === 'label'
      && f14.hdr.join('|') === 'PO|เอกสารส่งของ|ใบปะหน้า|อื่น ๆ' && /^เอกสารส่งของ \(\d+\)$/.test(f14.hdrDl) && f14.buTy.join() === 'label,other' && /^สำเนา · พิมพ์ครั้งที่ 3$/.test(f14.mark3 || ''), f14);

    // 11 · create order with MT Partner B → method มารับเอง (changeable) + วันนัดรับ
    const f11 = {}; await go('orderEntry'); r4eFresh(r4eCards().includes('mtOut') ? 'mtOut' : r4eCards()[0]); R4E.pid = pB; R4E.step = 2; render(); await wait(350);
    f11.box = (Q('#page [data-r16-ebox]') || {}).dataset; f11.box = f11.box && f11.box.r16Ebox; f11.checked = (Q('#page [data-r16-em]:checked') || {}).value; f11.date = (Q('#page [data-r16-ed]') || {}).value;
    const nx = r16NextRound(pB); f11.exp = nx ? dateKey(nx) : ''; f11.noDue = !/วันส่งที่สัญญา/.test(vis(Q('#page [data-r16-ebox]')));
    const rc = Q('#page [data-r16-em][value="courier"]'); if (rc) { rc.checked = true; rc.dispatchEvent(new Event('change', { bubbles: true })); await wait(300); } f11.after = (Q('#page [data-r16-ebox]') || {}).dataset; f11.after = f11.after && f11.after.r16Ebox; f11.dateGone = !Q('#page [data-r16-ed]');
    const pm = r16Pm(pB); f11.pm = pm.method + ' ' + pm.days.join(',') + ' ' + pm.time;
    await go('partners'); cr6PartnerTab = 'r16pm'; render(); await wait(300); f11.pmRow = !!Q(`#page [data-r16-pmrow="${pB}"]`) && (Q(`#page [data-r16-pmm="${pB}"]`) || {}).value === 'pickup';
    step('SHIP3-11 ENTRY-PICKUP (สร้างออเดอร์ MT Partner B ขั้น ② วิธีรับสินค้า = ลูกค้ามารับเอง (เปลี่ยนได้) + ช่อง วันนัดรับ แนะนำรอบถัดไป · Master คู่ค้ามี วิธีรับสินค้า + รอบมารับ อ./พฤ. 10:00)',
      f11.box === 'pickup' && f11.checked === 'pickup' && !!f11.date && f11.date === f11.exp && f11.noDue && f11.after === 'courier' && f11.dateGone && f11.pm === 'pickup 2,4 10:00' && f11.pmRow, f11);
    if (typeof R4E !== 'undefined' && R4E) r4eFresh(R4E.card);

    // 6 · นัดรับ with the next-round shortcut → Tracking มารับเอง · นัด … · due = pickup date
    const f6 = {}; await ship(); const r6 = A0().find(r => r.sub === 'pickup');
    if (r6) {
      f6.id = r6.id; row(r6.id).querySelector('[data-r16-sched]').click(); await wait(400); const box = Q('#modal [data-r16-schedbox]'); f6.dlg = !!box;
      box.querySelector('[data-r16-sg]').click(); await wait(100); const nx6 = +box.querySelector('[data-r16-sg]').dataset.r16Sg; f6.sd = box.querySelector('[data-r16-sd]').value; f6.st = box.querySelector('[data-r16-st]').value;
      f6.exp = dateKey(nx6) + ' ' + r16HM(nx6); box.querySelector('[data-r16-sc]').value = 'UAT ผู้ติดต่อ'; box.querySelector('[data-r16-schedok]').click(); await wait(400);
      const o = r14O(r6.id); f6.at = o.r16pick && o.r16pick.at; f6.due = cr7Due(o); f6.trk = vis(row(r6.id).querySelector('[data-r16-trk]')); f6.sub = r14Sub(o);
      f6.dueCell = vis(row(r6.id).querySelector('.r4s-due b'));
    }
    step('SHIP3-6 SCHEDULE (นัดรับ + ปุ่มรอบถัดไป → Tracking = มารับเอง · นัด … · กำหนดส่ง = วันนัดรับ)',
      !!r6 && f6.dlg && f6.sd + ' ' + f6.st === f6.exp && f6.at === r16Bk(f6.sd, f6.st) && f6.due === f6.sd && /^มารับเอง · นัด \d/.test(f6.trk) && f6.sub === 'picksched' && f6.dueCell === fmtDate(f6.sd, 'dm'), f6);

    // 9 · พิมพ์ใบรับสินค้า → PDF with the SKU lines + signature / plate / date boxes
    const f9 = {}; await ship(); const r9 = A0().find(r => r.m === 'pickup' && r.st !== 'done');
    if (r9) {
      R14.last = null; row(r9.id).querySelector('[data-r16-rcpf]').click(); const j = await job(); f9.head = j && j.head; f9.pages = j && j.pages; f9.part = j && j.parts.map(p => p.fid).join();
      const fr = r14Files(r9.o, 'other').find(f => f.sub === 'rcptform'); const tx = drawn(() => r16DrawRcpt(r9.o, fr)); f9.sku = getOrderLines(r9.o).every(l => tx.includes(l.sku)); f9.boxes = ['ผู้รับสินค้า', 'ทะเบียนรถ', 'วันที่ / เวลา', 'ใบรับสินค้า (ลูกค้ามารับเอง)'].filter(x => tx.some(s => s.includes(x))).length;
      f9.inSet = r14Order([{ o: r9.o }], R14_DT, 'order', false).some(p => p.f.sub === 'rcptform'); closeModal();
    }
    step('SHIP3-9 RECEIPT-FORM (พิมพ์ใบรับสินค้า → PDF มี SKU + ช่องเซ็นผู้รับ / ทะเบียนรถ / วันที่ · อยู่ใน ⎙ พิมพ์ชุด)',
      !!r9 && f9.head === '%PDF-' && f9.pages >= 1 && /rcptform/.test(f9.part || '') && f9.sku && f9.boxes === 4 && f9.inSet, f9);

    // 7 · ยืนยันรับของ (receiver + upload) → Stage 6 now · Stepper Stage 5 = ข้าม · มารับเอง · ใบรับสินค้า (มารับเอง) in the set
    const f7 = {}; await ship(); const r7 = A0().find(r => r.sub === 'picksched' && r.o.partner === pB);
    if (r7) {
      f7.id = r7.id; row(r7.id).querySelector('[data-r16-conf]').click(); await wait(400); let box = Q('#modal [data-r16-confbox]'); f7.dlg = !!box;
      QA('#modal [data-r16-co]').forEach(x => { if (x.dataset.r16Co !== r7.id && x.checked) { x.checked = false; x.dispatchEvent(new Event('change', { bubbles: true })); } }); await wait(150);
      box.querySelector('[data-r16-cb]').value = ''; box.querySelector('[data-r16-confok]').click(); await wait(250); f7.needBy = vis(box.querySelector('[data-r16-err]'));
      box.querySelector('[data-r16-cb]').value = 'UAT ผู้รับ'; box.querySelector('[data-r16-confok]').click(); await wait(250); f7.needFile = vis(box.querySelector('[data-r16-err]'));
      box.querySelector('[data-r16-cp]').value = '1กข-9999'; await setFiles(box.querySelector('[data-r16-cf]'), [pdfFile('ใบรับสินค้า-' + r7.id + '.pdf')]); box.querySelector('[data-r16-confok]').click(); await wait(450);
      const o = r14O(r7.id); f7.stage = cr7Stage(o); f7.skip = !!o.r16skip5; f7.src = vis(row(r7.id) && row(r7.id).querySelector('[data-r14-src]'));
      f7.rcpt = r14Files(o, 'other').filter(f => f.sub === 'rcpt').map(r14DocName); f7.complete = !!(row(r7.id) && row(r7.id).querySelector('[data-r14-complete]'));
      r7pOpen(o.id); await wait(500); f7.step5 = vis(Q('#cr6Drawer [data-cr7-step="5"]')); f7.times = vis(Q('#cr6Drawer [data-r16-times]')); f7.once = QA('#cr6Drawer .r16-times').length; cr6DwClose(); await wait(80);
    }
    step('SHIP3-7 CONFIRM (ยืนยันรับของ ต้องมีชื่อผู้รับ + ใบรับสินค้า → Stage 6 ทันที · Stepper Stage 5 = ข้าม · มารับเอง · ชุดเอกสารมี ใบรับสินค้า (มารับเอง))',
      !!r7 && f7.dlg && f7.needBy === 'ใส่ชื่อผู้รับ' && /แนบใบรับสินค้า/.test(f7.needFile) && f7.stage === 6 && f7.skip && /^มารับเอง · UAT ผู้รับ · \d/.test(f7.src) && f7.rcpt.includes('ใบรับสินค้า (มารับเอง)') && f7.complete
      && /ข้าม · มารับเอง/.test(f7.step5) && /จัดส่ง ข้าม · มารับเอง/.test(f7.times) && f7.once === 1, f7);

    // 10 · Stage 6 pickup without the receipt → ขาดใบรับสินค้า · attach → ชุดเอกสารครบ ✓ · no label / tracking needed
    const f10 = {}; await ship(); const r10 = A0().find(r => r.st === 'done' && r.m === 'pickup' && r.miss.includes('rcpt'));
    if (r10) {
      f10.id = r10.id; const tr = row(r10.id); f10.tag = !!tr.querySelector('[data-r4s-w="norcpt"]') && vis(tr.querySelector('[data-r4s-w="norcpt"]')) === 'ขาดใบรับสินค้า'; f10.lack = vis(tr.querySelector('[data-r14-lack]'));
      f10.noLabel = !chipOf(r10.id, 'label'); f10.trk = vis(tr.querySelector('[data-r16-trk]')); tr.querySelector('[data-r16-rcptup]').click(); await wait(400);
      f10.sub = (Q('#modal [data-r14-upsub]') || {}).value; await setFiles(Q('#modal [data-r14-upfile]'), [pdfFile('rcpt-' + r10.id + '.pdf')]); Q('#modal [data-r14-upok]').click(); await wait(400);
      f10.after = vis(row(r10.id).querySelector('[data-r14-complete]')); f10.tagGone = !row(r10.id).querySelector('[data-r4s-w="norcpt"]'); f10.miss = r14Miss(r14O(r10.id));
    }
    step('SHIP3-10 STAGE6-RECEIPT (Stage 6 มารับเองไม่มีใบรับสินค้า → ขาดใบรับสินค้า · แนบแล้ว → ชุดเอกสารครบ ✓ · ไม่ต้องมีใบปะหน้า / Tracking)',
      !!r10 && f10.tag && f10.lack === 'ขาดใบรับสินค้า (มารับเอง)' && f10.noLabel && /^มารับเอง/.test(f10.trk) && f10.sub === 'rcpt' && f10.after === 'ชุดเอกสารครบ ✓' && f10.tagGone && !f10.miss.length, f10);

    // 8 · bulk confirm of 2 MT Partner B orders
    const f8 = {}; await ship(); const R8 = A0().filter(r => r.m === 'pickup' && r.o.partner === pB && ['pickup', 'picksched', 'pickwait'].includes(r.sub)).slice(0, 2); f8.ids = R8.map(r => r.id);
    if (R8.length === 2) {
      for (const r of R8) { row(r.id).querySelector('[data-r4s-sel]').click(); await wait(250); }
      const bb = Q('[data-r4s-bulkbar] [data-r16-bulk="conf"]'); f8.btn = vis(bb); bb.click(); await wait(400); const box = Q('#modal [data-r16-confbox]');
      f8.checked = QA('#modal [data-r16-co]:checked').map(x => x.dataset.r16Co).sort().join(); f8.ok = vis(box.querySelector('[data-r16-confok]'));
      box.querySelector('[data-r16-cb]').value = 'UAT รับรวม'; await setFiles(box.querySelector('[data-r16-cf]'), [pdfFile('ใบรับสินค้า-รวม.pdf')]); box.querySelector('[data-r16-confok]').click(); await wait(500);
      f8.stages = f8.ids.map(id => cr7Stage(r14O(id))); f8.by = f8.ids.map(id => (r14O(id).r16rcv || {}).by); f8.files = f8.ids.map(id => r14Files(r14O(id), 'other').filter(f => f.sub === 'rcpt').length);
    }
    step('SHIP3-8 BULK-CONFIRM (เลือก 2 ออเดอร์ MT Partner B → ยืนยันรับของ (2) → ทั้ง 2 ออเดอร์ ส่งถึงแล้ว + ใบรับสินค้า)',
      f8.ids.length === 2 && f8.btn === '✓ ยืนยันรับของ (2)' && f8.checked === f8.ids.slice().sort().join() && f8.ok === 'ยืนยันรับของ (2)' && f8.stages.every(s => s === 6) && f8.by.every(x => x === 'UAT รับรวม') && f8.files.every(n => n === 1), f8);

    // smoke · Shipping every channel tab · panel Stage 4–6 · orders page · create order · partner master · no console error
    await S.login('root'); const sm = {}; await ship();
    for (const k of R4S_CHS) { R4S.ch = k; render(); await wait(150); sm['tab-' + k] = !!Q('#page [data-r14-table]') && !!Q('#page [data-r14-table] tbody tr'); }
    for (const st of [4, 5, 6]) { const o = (db.orders || []).find(x => x.sample && r7pInP(x) && cr7Stage(x) === st); if (!o) { sm['s' + st] = false; continue; }
      r7pOpen(o.id); await wait(450); sm['s' + st] = !!Q('#cr6Drawer [data-r8p-card]') && !!Q(`#cr6Drawer [data-r14-pdocs="${o.id}"]`) && QA('#cr6Drawer .r16-times').length === 1; cr6DwClose(); await wait(80); }
    await go('orders'); sm.orders = !!Q('#page [data-cr4-tab]') && !!Q('#page [data-ol-ship]');
    await go('orderEntry'); sm.entry = !!Q('#page').children.length && !/r4e page/.test(vis(Q('#page')));
    await go('partners'); cr6PartnerTab = 'r16pm'; render(); await wait(250); sm.partners = !!Q('#page [data-r16-pm]') && QA('#page [data-r16-pmrow]').length > 3; cr6PartnerTab = 'MT'; render(); await wait(150); sm.partnersMT = !!Q('#page [data-cr6-ptab="r16pm"]');
    const errs = S.errors.slice(before);
    step('SHIP3-SMOKE (Shipping ทุกแท็บช่องทาง · แผงออเดอร์ Stage 4–6 · หน้า ออเดอร์ · สร้างออเดอร์ · Master คู่ค้า · ไม่มี Console error)', Object.values(sm).every(Boolean) && !errs.length, { sm, errs: errs.slice(0, 5) });
    const num = x => { const m = /SHIP3-(\d+)/.exec(x.id); return m ? +m[1] : 99; };
    return res.sort((a, b) => num(a) - num(b));
  }
  S.ship3 = ship3;
})(window);
