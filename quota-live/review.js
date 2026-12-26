/* review.js — หน้าตรวจและการอนุมัติ (v1.11.41): สลับ สรุป | ตาราง Review (1 แถว = 1 SKU ทุกช่องทาง ตารางเดียวกับภาพรวม) · แถบล่าง · หน้าต่าง อนุมัติ / ไม่อนุมัติ
   ปุ่มและหน้าต่างชุดเดียวกันใช้กับหน้าตรวจแผนใน Sales Planning (plan.js ลงทะเบียนที่ QL.rv.plan) · สิทธิ์และกฎ อนุมัติของตัวเองไม่ได้ ตรวจที่ Server ทุกครั้ง */
(function () {
  'use strict';
  const { X, R, $, $$, esc, n, dm, dY, when, now, short, hit, none, sum, num, sgn, monT, P, bcLine, tipOf, vbody, vshow, run, toast, dlg, closeDlg, nameRole, colsOf, tblOpen, head: thead, wOf, setRes, lotsHtml, poolHead, poolNames, foot, drop, serBtn, inSer, chBtn, sfind, stTag, mode, stamp, setUrl, toPage, skuOf, go, ACT, PAGE } = QL.ui, S = QL.S;
  const KEY = 'ql-rvw', mon = () => S.set.kind === 'month', who = t => esc(String(t || '').split(' · ')[0]), lockNm = () => S.me.pools.filter(p => p.lock).map(p => p.name).join(' / ');
  /** มุมมองที่ใช้ล่าสุด จำไว้ในเบราว์เซอร์ · s = สรุป · t = ตาราง Review */
  const vw = () => { if (!S.rvw) { try { S.rvw = localStorage.getItem(KEY); } catch (e) { /* โหมดส่วนตัว */ } if (S.rvw !== 't') S.rvw = 's'; } return S.rvw; };
  const onRev = () => S.tab === 'al' && !S.wz && !!S.set && !!S.set.can && /^(e5|m3|appr|view)$/.test(mode()), tab = () => onRev() && vw() === 't';

  /* ---------- หัวหน้าตรวจ ---------- */
  const title = s => s.kind === 'month' ? s.kindText : `${s.kindText} · จัดสรร ณ ${s.asOfText}`;
  const seg = () => `<span class="seg2" id="rvw" role="group" aria-label="มุมมอง">${[['s', 'สรุป'], ['t', 'ตาราง Review']].map(([k, t]) => `<button data-a="rvw" data-v="${k}" aria-pressed="${vw() === k}">${t}</button>`).join('')}</span>`;
  const head = (s, ed) => `<div class="bar rvh" id="rvh"><b id="rvt">${esc(title(s))}</b><span class="muted sm">${esc(s.no)}</span>${ed ? '' : stTag(s)}${seg()}<span class="sp"></span>${ed ? '' : '<button class="link" data-a="slog">ประวัติ</button>'}<button id="rvdl" data-a="rvdown" title="ดาวน์โหลดตามที่กรองอยู่ · ไว้ดูอย่างเดียว">⤓ ดาวน์โหลด</button></div>`;
  const toTab = () => '<button id="rvto" data-a="rvw" data-v="t">ดูเป็นตารางทุกช่องทาง →</button>';

  /* ---------- ตาราง Review ---------- */
  /** ทุก SKU ของรายการ · เติมเพิ่ม = เฉพาะที่ติ๊ก */
  const base = () => S.set.rows.filter(r => !mon() || !QL.mon.quiet(r));
  const FL = { off: [() => mon() ? 'ไม่ตาม Sales In' : 'ที่เปลี่ยน', r => mon() ? QL.mon.offRow(r) : r.changed.length > 0], over: [() => 'เกินของที่มี', r => r.over > 0], all: [() => 'ทุก SKU', () => true] };
  const serL = () => base().filter(r => inSer(r, 'rev')), fk = () => FL[S.rvChip] && (S.rvChip !== 'over' || base().some(FL.over[1])) ? S.rvChip : 'all', rows = () => serL().filter(r => FL[fk()][1](r) && hit(r, S.setFind));
  /** รายการก่อนแยกช่องทาง ใช้ช่องทางของรายการนั้นเอง (ไม่มีกลุ่มให้ย่อ) */
  const cols = () => S.set.pools ? S.set.pools.filter(p => !S.rch.length || S.rch.includes(p.id)).map(p => ({ id: p.id, p, tag: '', old: true })) : colsOf('rev');
  /** 1 ช่องของแถว: a = ฐาน (Sales In หรือ ปัจจุบัน) · b = Quota ใหม่ · กลุ่มที่ย่อ = ผลรวมรายช่องทาง */
  function val(r, c) { const l = (c.g ? c.g.pools : [c.id]).map(p => r.pools[p]).filter(x => x && !x.na), m = mon(); return { na: !l.length, a: sum(l, x => num(m ? x.tgt : x.rem)), b: sum(l, x => num(x.nw)), ch: l.some(x => x.ch), low: m && l.some(x => num(x.nw) < num(x.tgt)), over: !m && l.some(x => x.avail != null && num(x.nw) > x.avail), own: l.some(x => x.src === 'user') }; }
  const tot = (r, C, k) => sum(C, c => val(r, c)[k]), AB = () => mon() ? ['Sales In', 'Quota'] : ['ปัจจุบัน', 'ใหม่'];
  const npTip = c => { const k = (c.g ? c.g.pools : [c.id]).filter(p => (S.set.noPlan || []).includes(p)); return k.length ? `${c.g ? `${n(k.length)} จาก ${n(c.g.pools.length)} ช่องทาง` : c.p.name + ' '}ยังไม่มีแผน Sales In ${monT(S.set.month)} ใช้ Quota ปัจจุบันแทน` : ''; };
  /** ผลรวมทั้งรายการ ตรงกับมุมมอง สรุป เสมอ */
  const sums = s => { const a = sum(s.sum, x => mon() ? x.tgt : x.from), b = sum(s.sum, x => x.nw), d = b - a; return `<span class="muted sm" id="rvsum">${mon() ? 'Sales In' : 'ปัจจุบัน'} <b>${n(a)}</b> → ${mon() ? 'Quota' : 'ใหม่'} <b>${n(b)}</b>${d ? ` <span class="tag ${d < 0 ? 'bad' : 'ok'}">${sgn(d)}</span>` : ''}</span>`; };
  const res = r => mon() ? QL.mon.res(r) : setRes(r, true);
  function row(r, C, ap) {
    const T = tot(r, C, 'b'), D = T - tot(r, C, 'a'), on = r.sku in S.back;
    return `<tr class="r ${S.rvk === r.sku ? 'sel' : ''} ${on ? 'tk' : ''}" data-sku="${esc(r.sku)}">${ap ? `<td class="ck1">${r.line ? `<label><input type="checkbox" data-a="bk" ${on ? 'checked' : ''} aria-label="ส่งกลับ ${esc(r.sku)}"></label>` : ''}</td>` : ''}<td class="c1"><button class="skul" data-a="rvsku">${esc(r.sku)}</button></td><td class="c2" title="${tipOf(r)}">${esc(short(r.name))}${bcLine(r)}</td><td class="num">${r.bal == null ? '–' : n(r.bal)}</td>${C.map(c => { const x = val(r, c), g = c.g ? 'gc' : ''; if (x.na) return `<td class="num g av na ${g}">–</td><td class="num na ${g}">–</td>`; const red = x.low || x.over, tip = x.low ? c.g ? 'มีช่องทางที่ได้น้อยกว่า Sales In' : 'ได้น้อยกว่า Sales In ' + n(x.a - x.b) : x.over ? 'เกินของที่ส่งได้' : ''; return `<td class="num g av ${g}">${n(x.a)}</td><td class="num ${g} ${red ? 'cut' : ''}" ${tip ? `title="${tip}"` : ''}>${mon() || x.ch ? `<b>${n(x.b)}</b>` : n(x.b)}${x.own && mon() ? '<small>แก้เอง</small>' : ''}</td>`; }).join('')}<td class="num g q rt"><b>${n(T)}</b>${D ? `<small class="${D < 0 ? 'neg' : 'up'}">${sgn(D)}</small>` : ''}</td><td class="rs">${res(r)}</td></tr>`;
  }
  const CK = 58;
  function table() {
    const s = S.set, ap = mode() === 'appr', C = cols(), L = rows(), J = serL(), [ha, hb] = AB(), span = 5 + C.length * 2 + (ap ? 1 : 0), k = fk(), w = wOf(1, C, L, x => 0, x => 0, r => tot(r, C, 'b')); for (const c of C) w.p[c.id] = [62, 66].map((x, i) => Math.max(x, QL.ui.fitW(x, sum(L, r => val(r, c)[i ? 'b' : 'a']))));
    const t = (c, x) => L.some(r => !val(r, c).na) ? n(sum(L, r => val(r, c)[x])) : '–';
    return `<div class="bar" id="rvbar"><span class="chips" id="rvchips">${Object.keys(FL).filter(x => x !== 'over' || base().some(FL.over[1])).map(x => `<button class="chip ${x === 'over' ? 'hot' : ''}" aria-pressed="${k === x}" data-a="rvchip" data-v="${x}">${FL[x][0]()}<b>${n(J.filter(FL[x][1]).length)}</b></button>`).join('')}</span><span class="vsep"></span>${S.set.pools ? '' : chBtn()}${serBtn()}${sums(s)}<span class="sp"></span>${sfind()}</div>
      <div class="wrap ${ap ? 'top' : ''}" id="rvx" tabindex="0">${tblOpen(C, w, ap ? CK : 0)}${thead('rev', C, ha, hb, 'Quota รวม' + (S.rch.length ? '<br><small class="muted">ที่เลือก</small>' : ''), null, { ck: ap ? '<th rowspan="2" class="ck1">ส่งกลับ</th>' : '', tip: mon() ? npTip : null })}<tbody>${vbody(L, r => row(r, C, ap), 44, span) || none(span, 'ไม่มี SKU ตามตัวกรองนี้')}</tbody>
      <tfoot><tr>${ap ? '<td class="ck1"></td>' : ''}<td class="c1">รวม</td><td class="c2">${n(L.length)} SKU</td><td class="num">${n(sum(L, r => r.bal))}</td>${C.map(c => `<td class="num g av ${c.g ? 'gc' : ''}">${t(c, 'a')}</td><td class="num ${c.g ? 'gc' : ''}">${t(c, 'b')}</td>`).join('')}<td class="num g rt" id="rvtot">${n(sum(L, r => tot(r, C, 'b')))}</td><td class="rs"></td></tr></tfoot></table></div>`;
  }
  /** ไฟล์ไว้ดูอย่างเดียว · แถวและช่องทางตามที่กรอง แยกรายช่องทางเสมอ · มุมมอง สรุป = SKU ที่แสดงในรายการด้านขวา */
  async function down() {
    const s = S.set, t = tab(), L = t ? rows() : mon() ? QL.mon.revRows() : QL.ui.revRows(), C = (s.pools || S.me.pools).filter(p => !t || !S.rch.length || S.rch.includes(p.id)).map(p => ({ id: p.id, p })), [ha, hb] = AB(); if (!L.length) return toast('ไม่มี SKU ให้ดาวน์โหลด', true);
    const box = document.createElement('div'), tx = r => { box.innerHTML = res(r).replace(/<small/g, ' · <small'); return box.textContent.trim(); }, name = `${s.no}_${stamp()}.xlsx`;
    X.download(await X.table(`${title(s)} · ${s.no} · ดาวน์โหลด ${when(now())} โดย ${S.me.by} · ไว้ดูอย่างเดียว นำเข้ากลับไม่ได้`, ['SKU', 'ชื่อสินค้า', 'Barcode', 'Balance', ...C.flatMap(c => [c.p.name + ' ' + ha, c.p.name + ' ' + hb]), 'Quota รวม', 'ผล'], L.map(r => [String(r.sku), r.name, { v: r.bc || '', s: 2 }, r.bal ?? '', ...C.flatMap(c => { const x = val(r, c); return x.na ? ['', ''] : [x.a, x.b]; }), tot(r, C, 'b'), tx(r)]), [10, 34, 16, 13, ...C.flatMap(() => [11, 11]), 12, 40], 'ตาราง Review'), name); toast('ดาวน์โหลดแล้ว ' + n(L.length) + ' SKU'); return { name, n: L.length };
  }
  /* แผงข้าง: ราย Lot ของ SKU · รายการที่มีผลแล้วแสดงตัวเลขที่บันทึกไว้ */
  let sno = 0; const shutSide = () => { const e = $('#side'); S.rvk = null; e.hidden = true; e.innerHTML = ''; e.className = ''; };
  async function side() {
    const my = ++sno, s = S.set, r = tab() && S.rvk && s.rows.find(x => x.sku === S.rvk); if (!r) return shutSide(); const d = s.effectiveAt ? null : await run(() => api.get(setUrl('/lots' + api.qs({ sku: r.sku })))); if (my !== sno) return; if (!d && !s.effectiveAt) return shutSide();
    const [ha, hb] = AB(), own = (s.pools || S.me.pools).filter(p => r.pools[p.id] && !r.pools[p.id].na).map(p => [p, val(r, { id: p.id })]), e = $('#side'); e.className = 'rvs'; e.hidden = false;
    e.innerHTML = `<div class="row"><h2>${esc(r.sku)}</h2><span class="muted">${esc(short(r.name))}</span><span class="sp"></span><button class="x" data-a="rvclose" aria-label="ปิดแผง">✕</button></div>${d ? lotsHtml(d) : `<p class="muted">ตัวเลขที่บันทึกไว้ตอนเริ่มใช้</p><table class="plain" id="rvch"><thead><tr><th>ช่องทาง</th><th class="num">${ha}</th><th class="num">${hb}</th><th class="num">ต่าง</th></tr></thead><tbody>${own.map(([p, x]) => `<tr><td>${poolHead(p)}</td><td class="num">${n(x.a)}</td><td class="num"><b>${n(x.b)}</b></td><td class="num">${x.b === x.a ? '–' : sgn(x.b - x.a)}</td></tr>`).join('')}</tbody></table>`}`;
  }
  function open(k) { S.rvk = k === S.rvk ? null : k; $$('#rvx tr.sel').forEach(t => t.classList.remove('sel')); const t = S.rvk && vshow(S.rvk, '#rvx'); if (t) t.classList.add('sel'); return side(); }

  /* ================================================================ แถบล่าง + หน้าต่าง อนุมัติ / ไม่อนุมัติ (ใช้ร่วมกับ Sales Planning) */
  /** รายการจัดสรร · plan.js มีชุดเดียวกันที่ QL.rv.plan: set · mode · url · ticks {รหัสแถว: ''} · total จำนวน SKU · no = เหตุผลที่อนุมัติไม่ได้ · why = เหตุผลที่ใส่ให้ก่อน */
  const alloc = {
    set: () => S.set, mode: () => mode(), url: x => setUrl(x), ticks: () => S.back, clear: () => { S.back = {}; }, total: () => S.set.count.skus, no: () => '', why: () => '', shut: 'wzclose', foot, drop, hint: 'ติ๊ก SKU ในตารางถ้าต้องการส่งกลับเฉพาะบางตัว', tickAt: 'ติ๊กได้ใน ตาราง Review',
    ok: () => `อนุมัติ (${n(S.set.count.skus)} SKU)`, start: s => s.asOf > S.me.today ? dY(s.asOf) : 'ทันที', name: s => s.kind === 'month' ? 'อนุมัติ Quota ' + monT(s.month) : 'อนุมัติ ' + title(s),
    box: s => [[s.kind === 'month' ? 'SKU' : 'SKU ที่เปลี่ยน', n(s.count.skus)], ['Quota รวม', n(sum(s.sum, x => x.nw)), sum(s.sum, x => x.nw - (s.kind === 'month' ? x.tgt : x.from))], ['เริ่มใช้', alloc.start(s)]],
    warn: s => { const c = s.count; return [c.over && `เกินของที่มี ${n(c.over)} SKU`, c.lock && `${lockNm()} ได้ไม่ครบ ${n(c.lock)} SKU`, c.cut && `ระบบเกลี่ย ${n(c.cut)} SKU เพราะของไม่พอ`, s.kind !== 'month' && c.short && `ของไม่พอส่ง ${n(c.short)} SKU`].filter(Boolean); },
    check: () => api.post(setUrl('/check'), { rev: S.set.rev }), after: async () => { S.asOf = 'latest'; await go('al'); }, open: id => QL.openSet(id), wait: async () => (await api.get('/alloc-sets?status=wait')).sets.filter(s => s.can.decide),
    done: r => `อนุมัติแล้ว ${n(r.approved)} SKU · ${r.later ? 'มีผล ' + dY(r.effective) : 'มีผลทันที'}${r.notified.length ? ' · แจ้ง ' + r.notified.join(' · ') : ''}`
  };
  const cur = () => QL.rv.plan && QL.rv.plan.on() ? QL.rv.plan : alloc, ticked = a => Object.keys(a.ticks());
  function bar(a = cur()) {
    const s = a.set(), k = ticked(a).length, no = a.no(), cl = `<button data-a="${a.shut}">กลับ</button>`;
    if (a.mode() === 'appr') return a.foot(cl, k ? `ติ๊กไว้ ${n(k)} SKU` : no || 'ตรวจแล้วกดได้เลย · ' + a.hint, `<button class="rej" data-a="ret">ไม่อนุมัติ · ส่งกลับแก้ไข${k ? ` (${n(k)} SKU)` : ''}</button><button class="pri" data-a="approve" ${k ? 'disabled title="มี SKU ที่ติ๊กส่งกลับไว้ เอาติ๊กออกก่อน"' : no ? `disabled title="${esc(no)}"` : ''}>${a.ok()}</button>`);
    if (s.status === 'submitted') { const mine = s.can.cancel || s.can.own || s.can.sent; return a.foot(`${cl}<span class="tag warn" id="waitw">${s.approver ? `รอ ${nameRole(s.approver)} อนุมัติ` : 'ยังไม่มีคนที่อนุมัติได้'}</span>`, mine ? 'คุณเป็นผู้ส่ง อนุมัติเองไม่ได้' : '', (mine && S.me.mock && s.approverId ? '<button class="link" data-a="rvas" title="มีเฉพาะข้อมูลจำลอง">ลองดูในฐานะผู้อนุมัติ</button>' : '') + a.drop()); }
    const t = s.st === 'cancel' ? `ยกเลิกโดย ${who(s.decided.by)} · เหตุผล: ${esc(s.decided.why)}` : s.status === 'approved' ? s.source === 'plan' ? 'ระบบตั้งให้วันที่ 1 จาก Sales In ที่อนุมัติ' : `อนุมัติโดย ${who(s.decidedBy)}${s.asOf ? ' · เริ่มใช้ ' + dY(s.asOf) : ''}` : s.back ? `รอ ${who(s.by)} แก้ไขแล้วส่งใหม่` : `ร่างของ ${who(s.by)}`;
    return a.foot(cl, t, a.drop());
  }
  /* ---------- ไม่อนุมัติ ---------- */
  const quick = () => ['ของไม่พอ ขอเกลี่ยใหม่', (lockNm() || '7-11 / CJ') + ' ได้น้อยไป', 'ตัวเลขไม่ตรงแผน', 'ขอข้อมูลเพิ่ม'];
  function noDlg() {
    const a = cur(), k = ticked(a).length, N = a.total(); dlg('ไม่อนุมัติ · ส่งกลับแก้ไข', `<div id="rjs"><label class="ro"><input type="radio" name="rjs" value="all" ${k ? '' : 'checked'}> ทั้งรายการ (${n(N)} SKU)</label><label class="ro ${k ? '' : 'muted'}"><input type="radio" name="rjs" value="some" ${k ? 'checked' : 'disabled'}> เฉพาะ SKU ที่ติ๊ก (${n(k)} SKU)${k ? '' : ` <span class="sm">${a.tickAt}</span>`}</label></div>
      <p style="margin:14px 0 6px"><b>เหตุผล</b> <span class="muted sm">ผู้ส่งจะเห็นข้อความนี้</span></p><div class="qk">${quick().map(t => `<button class="chip" data-a="rvq">${esc(t)}</button>`).join('')}</div><textarea id="rjwhy" rows="3" maxlength="300" placeholder="ต้องใส่" aria-label="เหตุผลที่ไม่อนุมัติ">${esc(a.why())}</textarea>`, '<button data-a="close">ยกเลิก</button><button class="danger" data-a="ret2">ส่งกลับแก้ไข</button>'); $('#rjwhy').focus();
  }
  async function noSend() {
    const a = cur(), s = a.set(), e = $('#rjwhy'), reason = e.value.trim(), scope = $('#rjs input:checked').value; e.classList.toggle('need', !reason); if (!reason) { e.focus(); return toast('ใส่เหตุผลก่อน', true); }
    const r = await act(() => api.post(a.url('/return'), { rev: s.rev, scope, skus: scope === 'some' ? ticked(a) : [], reason })); if (!r) return; const by = who(s.by); a.clear(); closeDlg(); await a.after(); toast(`ส่งกลับแล้ว ${n(r.n)} SKU · แจ้ง ${by}`); return r;
  }
  /** คนอื่นยกเลิกหรือตัดสินไปก่อน (409) = ปิดหน้าต่าง โหลดรายการใหม่ แล้วบอกเหตุผล */
  const act = f => run(async () => { try { return await f(); } catch (e) { if (e.status === 409 && e.code !== 'changed') { if ($('#dlg').open) closeDlg(); cur().clear(); await QL.refresh(true); } throw e; } });
  /* ---------- อนุมัติ ---------- */
  let ck = null;
  async function okDlg() {
    const a = cur(), v = await act(a.check); if (!v) return; if (v.status !== 'submitted') { await QL.refresh(true); return toast('รายการนี้ไม่ได้รออนุมัติแล้ว', true); } draw(a, v, v.changed || []);
  }
  function draw(a, v, chg) {
    ck = { v, chg }; const w = a.warn(v), b = a.box(v), old = $('#oknote') ? $('#oknote').value : '';
    dlg(esc(a.name(v)), `<div class="sm3" id="okbox">${b.map(([t, x, d]) => `<div><span>${t}</span><b>${x}</b>${d ? ` <i class="${d < 0 ? 'neg' : 'up'}">${sgn(d)}</i>` : ''}</div>`).join('')}</div>${w.length ? `<div class="alert warn" id="okwarn"><span>${w.join(' · ')}</span></div>` : ''}${chg.length ? `<div id="chg"><h3>ผลตรวจเปลี่ยนจากตอนส่ง ${n(chg.length)} SKU</h3><p class="muted sm">Stock หรือยอดใช้ไปเปลี่ยนหลังส่งรายการนี้ ผลล่าสุดเป็นดังนี้</p><div class="scroll"><table class="plain"><thead><tr><th>SKU</th><th>สินค้า</th><th>ผลตรวจล่าสุด</th></tr></thead><tbody>${chg.map(x => `<tr><td>${esc(x.sku)}</td><td>${esc(x.name)}</td><td>${esc(x.text)}</td></tr>`).join('')}</tbody></table></div></div>` : ''}<label class="f" style="margin-top:14px"><span>หมายเหตุถึงผู้ส่ง (ไม่บังคับ)</span><textarea id="oknote" rows="2" maxlength="300">${esc(old)}</textarea></label>`, '<button data-a="close">กลับไปตรวจ</button><button class="pri" data-a="approve2">ยืนยันอนุมัติ</button>', chg.length ? 'wide' : '');
  }
  async function okSend() {
    const a = cur(), note = $('#oknote').value.trim(), id = ck.v.id, r = await act(async () => { try { return await api.post(a.url('/approve'), { rev: a.set().rev, confirm: ck.chg.length > 0, note }); } catch (e) { if (e.code !== 'changed') throw e; draw(a, ck.v, e.data.changed); return null; } }); if (!r) return;
    a.clear(); closeDlg(); await a.after(); const l = (await a.wait().catch(() => [])).filter(x => x.id !== id); toast(a.done(r), false, l.length ? `<button data-a="rvnext" data-id="${l[0].id}">เปิดรายการถัดไปที่รอ (${n(l.length)})</button>` : ''); return r;
  }
  /* ---------- ช่องทางที่ยังไม่มีแผน ---------- */
  const npDlg = () => { const s = S.set, l = s.noPlan.map(P); dlg(`${n(l.length)} ช่องทางยังไม่มีแผน Sales In ${monT(s.month)}`, `<p style="margin-top:0">ใช้ Quota ปัจจุบันแทน จนกว่าจะมีแผนที่อนุมัติ</p><p id="npl">${l.map(p => `<span class="tag">${esc(p.name)}</span>`).join(' ')}</p>`, `<button data-a="close">ปิด</button>${'plan' in S.me.pages ? '<button class="pri" data-a="rvplan">ไปที่ Sales Planning</button>' : ''}`); };

  Object.assign(ACT, {
    rvw: async (e, d) => { S.rvw = d.v; try { localStorage.setItem(KEY, d.v); } catch (x) { /* โหมดส่วนตัว */ } S.rvk = null; QL.paint(); await side(); }, rvchip: (e, d) => { S.rvChip = d.v; QL.paint(true); }, rvdown: down, rvsku: e => open(skuOf(e)), rvclose: () => open(null), rvnp: npDlg, rvplan: () => { closeDlg(); return toPage('plan'); },
    ret: noDlg, ret2: noSend, rvq: e => { const t = $('#rjwhy'), v = t.value.trim(); t.value = (v ? v + ' · ' : '') + e.textContent; t.classList.remove('need'); t.focus(); }, approve: okDlg, approve2: okSend,
    rvnext: (e, d) => cur().open(d.id), rvas: async () => { const a = cur(), s = a.set(); await QL.viewAs(s.approverId); return a.open(s.id); }
  });
  QL.rv = { tab, base, head, foot: () => bar(alloc), bar, table, rows, cols, val, side, open, toTab, down, npTip, plan: null };
})();
