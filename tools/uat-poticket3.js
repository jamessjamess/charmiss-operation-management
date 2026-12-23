/* tools/uat-poticket3.js — T0 suite poticket3-1440 of v1.11.17 (CR "PO Ticket: อีเมลตอบกลับขึ้นเป็นรายการใหม่ (ใช้ Subject เดิม · เนื้อหาตาม Reply) · สถานะเหลือ 4 ค่า ·
   คลิกแถวในตารางเปิด Popup แบบ Inbox"). Loaded by tools/uat-ship3.js (replaces tools/uat-poticket2.js); adds SupUAT.poticket3() → POT3-1 … POT3-11 + POT3-SMOKE, and window.r14fSmoke().
   Root Admin · 1440 · fresh PO Ticket seed (7 e-mails: TK-0006 / TK-0007 = customer replies). The seed is rebuilt at the end. */
(function (global) {
  'use strict';
  const S = global.SupUAT, wait = ms => new Promise(r => setTimeout(r, ms));
  const Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
  const vis = el => el ? (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim() : '';
  const txt = el => el ? (el.textContent || '').replace(/\s+/g, ' ') : '';
  const closeModal = () => { const m = document.getElementById('modal'); if (m && m.open) m.close(); };
  const go = async v => { if (typeof cr6DwClose === 'function') cr6DwClose(); closeModal(); global.navigate(v); global.render(); await wait(400); };
  const reset = () => { Object.assign(R14F, { view: 'inbox', open: null, edit: null, form: null, reply: null, hist: null, side: null, pre: '', pendOpen: null, pendFile: null, fromTb: null,
    ib: { st: 'all', d: 'all', from: '', to: '', sort: 'new', cust: 'all', q: '', page: 1, per: 20, sel: new Set() },
    tb: { q: '', st: 'all', ext: 'all', cust: 'all', mode: 'all', d: 'all', due: 'all', sel: new Set(), due2: '', due2Pre: false }, pk: { st: 'pick', q: '' } }); };
  const reseed = () => { db.r14fMails = null; db.r14fTouched = 0; cr7PoTickets(); persist(); reset(); };
  const page = async (v, extra) => { await go('poTicket'); Object.assign(R14F, { view: v, form: null, hist: null, edit: null, fromTb: null }, extra || {}); render(); await wait(350); };
  const fileOf = (tk, name) => cr7PoTickets().find(k => k.tk === tk && k.name === name);
  const row = id => Q(`#page tr[data-r14f-row="${id}"]`);
  const OLD = /Ignored|Ignore|เปิดออเดอร์แล้ว · บางส่วน|เปิดส่วนที่เหลือ|เปิด Order ส่วนที่เหลือ/;

  /* smoke used by poticket3 and ship3: Inbox list · Modal from the Inbox (body folded) and from the table (body open) · create-order step ② */
  global.r14fSmoke = async function () {
    const sm = { poInbox: false, poModal: false, poTable: false, poTableModal: false, step2: false };
    try {
      await page('inbox'); sm.poInbox = QA('#page [data-r14f-inbox] tr[data-r14f-mail]').length > 0;
      const tk = (Q('#page tr[data-r14f-mail]') || {}).dataset; if (tk) { Q('#page tr[data-r14f-mail] .r14f-i1').click(); await wait(400); sm.poModal = !!Q('#modal [data-r14f-modal]') && !(Q('#modal details.r14m-msg') || {}).open && !Q('#modal [data-r14f-nav]'); closeModal(); await wait(100); }
      await page('table'); sm.poTable = QA('#page [data-r14f-table] tr[data-r14f-row]').length > 0 && !Q('[data-r14f-side]');
      const r = Q('#page tr[data-r14f-row] .r14f-c3'); if (r) { r.click(); await wait(450); sm.poTableModal = !!Q('#modal [data-r14f-modal]') && !!(Q('#modal details.r14m-msg') || {}).open && !!Q('#modal [data-r14f-nav]'); closeModal(); await wait(100); }
      await go('orderEntry'); r4eFresh('mtOut'); R4E.step = 2; render(); await wait(350);
      sm.step2 = !!Q('#page [data-r4e-potable].r14f-tb') && QA('#page [data-r4e-potable] tr[data-r4e-po]').length > 0;
      r4eFresh('mtOut'); render(); await wait(100);
    } catch (e) { sm.error = String(e && e.message || e); }
    return sm;
  };

  async function poticket3() {
    const res = [], before = S.errors.length, T = async (id, fn) => { try { const r = await fn(); res.push({ id, pass: !!r.pass, info: r.info }); } catch (e) { res.push({ id, pass: false, info: { err: String(e && e.stack || e).slice(0, 400) } }); } };
    await S.login('root'); if (typeof r7pOff === 'function' && r7pOff()) smpRebuild(); for (let i = 0; i < 40 && !(db.orders || []).some(o => o.sample); i++) await wait(500);
    const had = new Set((db.orders || []).map(o => o.id)); reseed();

    await T('POT3-1 REPLY-ROW (Inbox มี TK-0006 เป็นแถวใหม่ · หัวเรื่องเหมือน TK-0005 ไม่มี RE: · ชิป ↩ ตอบกลับจาก TK-0005 · เวลารับ = เวลาอีเมลตอบกลับ)', async () => {
      await page('inbox'); const r6 = Q('#page tr[data-r14f-mail="TK-0006"]'), r5 = Q('#page tr[data-r14f-mail="TK-0005"]'), m6 = r14fMail('TK-0006'), m5 = r14fMail('TK-0005');
      const i = { s6: vis(r6 && r6.querySelector('.r14f-isub')), s5: vis(r5 && r5.querySelector('.r14f-isub')), chip: vis(r6 && r6.querySelector('[data-r14f-re]')), recv: vis(r6 && r6.querySelector('.r14f-i5')), t6: fmtTime(r14fIn(m6).time), t5: fmtTime(r14fIn(m5).time), first: (Q('#page tr[data-r14f-mail]') || { dataset: {} }).dataset.r14fMail };
      if (r6) { r6.querySelector('[data-r14f-re]').click(); await wait(400); i.chipOpens = (Q('#modal [data-r14f-modal]') || { dataset: {} }).dataset.r14fModal; closeModal(); }
      return { pass: !!r6 && i.s6 === i.s5 && !/^RE/i.test(i.s6) && i.chip === '↩ ตอบกลับจาก TK-0005' && i.recv.includes(i.t6) && i.t6 !== i.t5 && i.first === 'TK-0006' && i.chipOpens === 'TK-0005', info: i };
    });

    await T('POT3-2 REPLY-MODAL (เปิด TK-0006: เนื้อหา = ข้อความตอบกลับ · 2 ไฟล์ scan-0045 · ไม่มีส่วน Thread · ลิงก์ไป TK-0005)', async () => {
      await page('inbox'); r14fOpen('TK-0006'); await wait(400);
      const i = { body: txt(Q('#modal details.r14m-msg pre')).slice(0, 80), files: QA('#modal [data-r14f-file]').map(x => vis(x.querySelector('.r14m-fn'))), thread: !!Q('#modal [data-r14f-thread]'), from: QA('#modal [data-r14f-from]').length };
      Q('#modal [data-r14f-replyof="TK-0005"]').click(); await wait(400); i.after = (Q('#modal [data-r14f-modal]') || { dataset: {} }).dataset.r14fModal; i.dialogs = QA('dialog[open]').length; closeModal();
      return { pass: /scan-0045/.test(i.body) && !/ใบสั่งซื้อ \(PDF \+ Excel\)/.test(i.body) && i.files.join() === '📎 scan-0045.pdf,📎 scan-0045.xlsx' && !i.thread && !i.from && i.after === 'TK-0005' && i.dialogs === 1, info: i };
    });

    await T('POT3-3 SOURCE-HISTORY (เปิด TK-0005: 4 ไฟล์ · มีตอบกลับ: TK-0006 · ประวัติแสดง Reply Mail จาก OMS · กด Reply Mail ไม่สร้างรายการใหม่ใน Inbox)', async () => {
      await page('inbox'); const n0 = r14fMails().length, rows0 = QA('#page tr[data-r14f-mail]').length; r14fOpen('TK-0005'); await wait(400);
      const i = { files: QA('#modal [data-r14f-file]').length, link: vis(Q('#modal [data-r14f-hasreply]')), hist: txt(Q('#modal [data-r14f-mhist]')).slice(0, 90), histN: QA('#modal [data-r14f-sent]').length };
      Q('#modal [data-r14f-a="reply"]').click(); await wait(350); Q('#modal [data-r14f-a="replysend"]').click(); await wait(450);
      i.histN2 = QA('#modal [data-r14f-sent]').length; i.sent = txt(QA('#modal [data-r14f-sent] b').pop()); closeModal(); await page('inbox');
      i.n1 = r14fMails().length; i.rows1 = QA('#page tr[data-r14f-mail]').length; i.n0 = n0; i.rows0 = rows0;
      return { pass: i.files === 4 && i.link === 'มีตอบกลับ: TK-0006 ›' && /ส่งตอบกลับแล้ว · .+ · \d/.test(i.hist) && i.histN === 1 && i.histN2 === 2 && /^ส่งตอบกลับแล้ว · /.test(i.sent) && i.n1 === n0 && i.rows1 === rows0, info: i };
    });

    await T('POT3-4 NO-FILE-REPLY (TK-0007 ตอบกลับไม่มีไฟล์ ขึ้นเป็นรายการ 0 ไฟล์ · เปิดอ่านได้ · ปฏิเสธทั้งอีเมลได้)', async () => {
      await page('inbox'); const r7 = Q('#page tr[data-r14f-mail="TK-0007"]'); const i = { att: vis(r7 && r7.querySelector('.r14f-att')), chip: vis(r7 && r7.querySelector('[data-r14f-re]')) };
      r14fOpen('TK-0007'); await wait(400); i.nof = vis(Q('#modal [data-r14f-nofiles]')); i.body = txt(Q('#modal details.r14m-msg pre')).slice(0, 60); i.igall = !(Q('#modal [data-r14f-a="igall"]') || { disabled: true }).disabled; closeModal();
      return { pass: !!r7 && i.att === '📎 0 ไฟล์' && i.chip === '↩ ตอบกลับจาก TK-0002' && i.nof === '📎 ไม่มีไฟล์แนบ' && /PO-p2-2605/.test(i.body) && i.igall, info: i };
    });

    await T('POT3-5 NO-OLD-WORDS (ทั้งหน้า PO Ticket + Modal + เมนู ⋯ ไม่มี Ignored · Ignore · เปิดออเดอร์แล้ว · บางส่วน · เปิดส่วนที่เหลือ)', async () => {
      const T5 = []; await page('inbox'); T5.push(['inbox', txt(Q('#page'))]); for (const tk of ['TK-0002', 'TK-0005', 'TK-0006']) { r14fOpen(tk); await wait(300); T5.push([tk, txt(Q('#modal'))]); closeModal(); }
      await page('table'); T5.push(['table', txt(Q('#page'))]); await go('orderEntry'); r4eFresh('mtOut'); R4E.step = 2; render(); await wait(300); T5.push(['step2', txt(Q('#page'))]); r4eFresh('mtOut'); render();
      const hits = T5.map(([k, x]) => [k, (x.match(OLD) || [''])[0]]).filter(x => x[1]);
      return { pass: !hits.length && T5.every(x => x[1].length > 200), info: { hits, sizes: T5.map(x => x[0] + ':' + x[1].length) } };
    });

    await T('POT3-6 TABLE-STATUS (ตัวกรองสถานะในตาราง = ทุกสถานะ · ใหม่ · Approved · เปิดออเดอร์แล้ว · ปฏิเสธ · ?status=ignored → ปฏิเสธ · partial → เปิดออเดอร์แล้ว)', async () => {
      await page('table'); const i = { opts: QA('#page [data-r14f-c="tb.st"] option').map(o => o.textContent).join('|') };
      R14F.url = null; history.replaceState(null, '', location.pathname + '#poTicket?view=table&status=ignored'); r14fFromUrl(); i.ign = R14F.tb.st;
      R14F.url = null; history.replaceState(null, '', location.pathname + '#poTicket?view=table&status=partial'); r14fFromUrl(); i.part = R14F.tb.st; render(); await wait(300); i.url = location.hash;
      R14F.tb.st = 'all'; render(); await wait(200);
      return { pass: i.opts === 'ทุกสถานะ|ใหม่|Approved|เปิดออเดอร์แล้ว|ปฏิเสธ' && i.ign === 'rejected' && i.part === 'opened' && /status=ordered/.test(i.url), info: i };
    });

    await T('POT3-7 REJECT-REVERT (ปฏิเสธด้วยเหตุผล ไฟล์ซ้ำ → เหตุผลสีแดงใต้ชื่อไฟล์ · Revert กลับเป็น ใหม่ · เหตุผล PO ใช้ไม่ได้ → มีปุ่ม Reply Mail)', async () => {
      await page('table'); const k = fileOf('TK-0001', 'PO-p1-2601.xlsx'), k2 = fileOf('TK-0001', 'PO-p1-2602.xlsx'), i = {};
      row(k.id).querySelector('[data-r14f-a="rj"]').click(); await wait(300); const f = Q('#page [data-r14f-form]'); i.reasons = QA('#page [data-r14f-form] input[name="r14fWhy"]').map(x => x.value).join();
      f.querySelector('input[value="dupfile"]').checked = true; f.querySelector('[data-r14f-a="formok"]').click(); await wait(350);
      const w = row(k.id).querySelector('[data-r14f-rjw]'); i.st = row(k.id).dataset.st; i.why = vis(w); i.col = w && getComputedStyle(w).color; i.pill = vis(row(k.id).querySelector('[data-r14f-st]'));
      row(k.id).querySelector('[data-r14f-a="rv"]').click(); await wait(350); i.after = row(k.id).dataset.st;
      row(k2.id).querySelector('[data-r14f-a="rj"]').click(); await wait(300); const f2 = Q('#page [data-r14f-form]'); f2.querySelector('input[value="bad"]').checked = true; f2.querySelector('[data-r14f-a="formok"]').click(); await wait(350);
      i.reply = vis(row(k2.id).querySelector('[data-r14f-a="reply1"]')); i.noReply = !row(k.id).querySelector('[data-r14f-a="reply1"]');
      row(k2.id).querySelector('[data-r14f-a="reply1"]').click(); await wait(450); i.draft = !!Q('#modal [data-r14f-reply]') && /ขอปฏิเสธ/.test((Q('#modal [data-r14f-replytxt]') || {}).value || ''); closeModal(); await wait(100); r14fRevert(k2.id); render();
      return { pass: i.reasons === 'notpo,dupfile,bad,other' && i.st === 'rejected' && i.pill === 'ปฏิเสธ' && /^✕ ไฟล์ซ้ำ/.test(i.why) && i.col === 'rgb(217, 45, 32)' && i.after === 'new' && i.reply === '✉ Reply Mail' && i.noReply && i.draft, info: i };
    });

    await T('POT3-8 DUE-TAG (แถว PO-p2-2605.xlsx: ป้าย เกินกำหนด ไม่ทับป้ายสถานะ · ป้ายสถานะบรรทัดเดียว)', async () => {
      await page('table'); const k = fileOf('TK-0002', 'PO-p2-2605.xlsx'), tr = row(k.id), tag = tr && tr.querySelector('.r14f-c6 .r14f-over'), pill = tr && tr.querySelector('.r14f-c7 [data-r14f-st]'), td6 = tr && tr.querySelector('.r14f-c6');
      const a = tag && tag.getBoundingClientRect(), b = pill && pill.getBoundingClientRect(), c = td6 && td6.getBoundingClientRect();
      const i = { tag: vis(tag), pill: vis(pill), pillLines: pill ? pill.getClientRects().length : 0, overlap: !!(a && b && a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom), inCell: !!(a && c && a.right <= c.right + 1), pillH: b && Math.round(b.height) };
      return { pass: i.tag === 'เกินกำหนด' && !i.overlap && i.inCell && i.pillLines === 1 && i.pillH < 32, info: i };
    });

    await T('POT3-9 STEP2 (สร้างออเดอร์ขั้น ②: ไม่มีไฟล์ เปิดออเดอร์แล้ว ในตัวเลือก · ไม่มีปุ่ม เปิดส่วนที่เหลือ · เปิดซ้ำจากไฟล์เดิมไม่ได้)', async () => {
      const opened = cr7PoTickets().filter(k => r14fSt(k) === 'opened'), i = { opened: opened.map(k => k.name) };
      await go('orderEntry'); r4eFresh('mtOut'); R4E.step = 2; render(); await wait(350); i.sts = [...new Set(QA('#page [data-r4e-potable] tr[data-r4e-po]').map(tr => tr.dataset.st))].join(); i.n = QA('#page [data-r4e-potable] tr[data-r4e-po]').length;
      i.has = opened.some(k => Q(`#page [data-r4e-po="${k.id}"]`)); i.rest = /เปิดส่วนที่เหลือ/.test(txt(Q('#page'))); r4eFresh('mtOut'); render();
      const rr = opened[0] ? r4PoOpen(opened[0].id) : null; i.again = rr && (rr.msg || rr.error);
      return { pass: opened.length > 0 && i.n > 0 && !/opened|rejected/.test(i.sts) && !i.has && !i.rest && /เปิดซ้ำจากไฟล์เดิมไม่ได้/.test(i.again || ''), info: i };
    });

    await T('POT3-10 TABLE-MODAL (ตาราง: คลิกแถว PO-T-2612.xlsx → Modal แบบ Inbox ของ TK-0005 · เนื้ออีเมลกาง · แถวไฟล์ไฮไลต์ + เอกสารกาง · ตัวกรองชนิดไฟล์ = ทั้งหมด · ไม่มีแผงขวา · ?view=table&file=)', async () => {
      await page('table', { tb: Object.assign(R14F.tb, { ext: 'xlsx' }) }); const k = fileOf('TK-0005', 'PO-T-2612.xlsx'); row(k.id).querySelector('.r14f-c3').click(); await wait(500);
      const hl = Q('#modal .r14m-file.hl'), i = { tk: (Q('#modal [data-r14f-modal]') || { dataset: {} }).dataset.r14fModal, open: !!(Q('#modal details.r14m-msg') || {}).open, hl: hl && hl.dataset.r14fFile, doc: QA('#modal [data-r14f-docv]').map(x => x.dataset.r14fDocv),
        ff: vis(Q('#modal [data-r14f-a="mff"].on')), files: QA('#modal [data-r14f-file]').length, side: !!Q('[data-r14f-side]'), rowOn: row(k.id).classList.contains('on'), pos: vis(Q('#modal [data-r14f-pos]')), url: location.hash, bg: hl && getComputedStyle(hl).backgroundColor };
      closeModal(); await wait(150); i.closedOn = row(k.id) && row(k.id).classList.contains('on');
      R14F.url = null; history.replaceState(null, '', location.pathname + '#poTicket?view=table&file=' + k.id); render(); await wait(500); i.deep = (Q('#modal[open] [data-r14f-modal]') || { dataset: {} }).dataset.r14fModal; i.deepHl = (Q('#modal .r14m-file.hl') || { dataset: {} }).dataset.r14fFile; closeModal(); R14F.tb.ext = 'all'; render();
      return { pass: i.tk === 'TK-0005' && i.open && i.hl === k.id && i.doc.join() === k.id && /^ทั้งหมด/.test(i.ff) && i.files === 4 && !i.side && i.rowOn && /^ไฟล์ \d+ \/ \d+ ในตาราง$/.test(i.pos) && i.url.includes('file=' + k.id) && i.bg !== 'rgba(0, 0, 0, 0)' && !i.closedOn && i.deep === 'TK-0005' && i.deepHl === k.id, info: i };
    });

    await T('POT3-11 MODAL-NAV (ถัดไป › จนข้ามไป Ticket อื่น → เนื้อหาเปลี่ยนใน Modal เดิม · ← / → ใช้ได้ · Approve ใน Modal แล้วปิด → แถวในตารางเป็น Approved ทันที)', async () => {
      await page('table'); const R = r14fTbRows(), k0 = R[0], i = { steps: 0 }; row(k0.id).querySelector('.r14f-c3').click(); await wait(450); const tk0 = R14F.open;
      for (let j = 0; j < 12 && R14F.open === tk0; j++) { Q('#modal [data-r14f-a="tbnext"]').click(); await wait(300); i.steps++; }
      i.tk0 = tk0; i.tk1 = R14F.open; i.dialogs = QA('dialog[open]').length; i.pos1 = vis(Q('#modal [data-r14f-pos]'));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await wait(300); i.pos2 = vis(Q('#modal [data-r14f-pos]'));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); await wait(300); i.pos3 = vis(Q('#modal [data-r14f-pos]'));
      const nf = Q('#modal [data-r14f-file][data-st="new"]'), id = nf && nf.dataset.r14fFile; if (nf) { nf.querySelector('[data-r14f-a="ap"]').click(); await wait(400); }
      i.id = id; i.inModal = id && (Q(`#modal [data-r14f-file="${id}"]`) || { dataset: {} }).dataset.st; closeModal(); await wait(200);
      i.row = id && row(id) && row(id).dataset.st; i.pill = id && vis(row(id).querySelector('[data-r14f-st]')); if (id) { const k = r14fPo(id); r14fUnapprove(id, 'UAT'); }
      return { pass: i.tk1 !== tk0 && i.steps > 0 && i.dialogs === 1 && i.pos2 !== i.pos1 && i.pos3 === i.pos1 && !!id && i.inModal === 'approved' && i.row === 'approved' && i.pill === 'Approved', info: i };
    });

    await T('POT3-SMOKE (PO Ticket ทั้ง 2 แท็บ + Modal จาก Inbox และจากตาราง · สร้างออเดอร์ขั้น ② · ไม่มี Console error)', async () => {
      const sm = await global.r14fSmoke(), errs = S.errors.slice(before); return { pass: Object.values(sm).every(v => v === true) && !errs.length, info: { sm, errs: errs.slice(0, 5) } };
    });

    (db.orders || []).forEach(o => { if (!had.has(o.id) && /^TK-\d{4}-f\d+$/.test(o.poTicket || '')) o.status = 'cancelled'; });
    reseed(); closeModal(); await go('overview');
    return res;
  }
  S.poticket3 = poticket3;
})(window);
