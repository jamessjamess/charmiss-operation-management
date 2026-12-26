/* plans.js — แท็บ รายการแก้แผน ของ Sales Planning (v1.11.41): ทุกรายการที่ขอแก้แผน ทุกปี · สถานะและหน้าตาเดียวกับแท็บ รายการจัดสรร (sets.js)
   ตัวเลขและจำนวนต่อสถานะคิดที่ Server (GET /plan-sets) ไฟล์นี้แสดงและกรองเท่านั้น · เปิดดู แก้ และตรวจรายการอยู่ที่ plan.js · ยกเลิกรายการใช้หน้าต่างของ sets.js */
(function () {
  'use strict';
  const { $, esc, n, dm, dY, when, poolNames, ACT } = QL.ui, S = QL.S, TAB = QL.TAB, { ST, who, cutNames } = QL.sets, dash = '<span class="muted">–</span>', sgn = d => (d > 0 ? '+' : '') + n(d);
  /** st = สถานะที่เลือก ('' = เพิ่งเปิด เริ่มที่งานของตัวเอง) · y = ปีแผน ('' = ทุกปี) · q = คำค้น · at = ที่เลื่อนไว้ ใช้ตอนกลับจากหน้ารายการ · r = ข้อมูลล่าสุด */
  const blank = () => ({ st: '', y: '', q: '', at: null, r: null }); let L = blank();
  const load = async () => { L.r = await api.get('/plan-sets' + api.qs({ year: L.y, q: L.q.trim() })); if (!L.st) L.st = L.r.sets.some(s => s.can.decide) ? 'wait' : L.r.sets.some(s => s.st === 'back' && s.can.edit) ? 'back' : 'all'; };
  /** ภายใน 31 ธ.ค. · คนละปีกับวันนี้ให้ใส่ปี */
  const dueTx = d => 'ภายใน ' + (d.date.slice(0, 4) === S.me.today.slice(0, 4) ? dm : dY)(d.date);
  const under = s => s.st === 'wait' ? s.due ? `<small data-due="${s.due.date}"><span class="${s.due.warn ? 'wtd' : ''}">${dueTx(s.due)}</span></small>` : '' : s.st === 'done' ? `<small>แผน v${n(s.v)} · ${esc(who(s.decided.by)[0])}</small>` : s.decided && s.decided.why ? `<small class="lwhy" title="${esc(s.decided.why)}">${esc(s.decided.why)}</small>` : '';
  /** ต่าง ของ Sales In · มีเป้าขายด้วย = บรรทัดที่ 2 */
  const diffTd = s => { const l = (s.kinds.length ? s.kinds : ['in']).map(k => k === 'out' ? s.diffOut : s.diff), v = l[0], tx = x => x ? sgn(x) : '0'; return `<td class="num ${s.st === 'draft' ? 'dft' : v > 0 ? 'up' : v < 0 ? 'dn' : ''}">${s.cells ? tx(v) + (s.kinds.includes('out') ? `<small>${l.length > 1 ? 'เป้าขาย ' + tx(l[1]) : 'เป้าขาย'}</small>` : '') : dash}</td>`; };
  function row(s) {
    const [nm, ro] = who(s.by), bt = (t, k) => `<button ${k ? 'class="pri"' : ''} data-a="open" data-id="${s.id}" ${s.own ? 'title="คุณเป็นผู้ส่ง ต้องให้คนอื่นอนุมัติ"' : ''}>${t}</button>`;
    return `<tr class="${s.mine ? 'mine' : ''}" data-id="${s.id}" data-st="${s.st}" data-y="${s.year}"><td class="nw"><b>${esc(s.no)}</b><small>${when(s.st === 'draft' ? s.savedAt : s.submittedAt || s.at)}</small></td><td>${s.year}</td><td class="nw">${esc(s.span) || dash}</td><td>${esc(nm)}<small>${esc(ro)}</small></td><td title="${esc(poolNames(s.pools).join(' · '))}">${esc(cutNames(s.pools, 3)) || dash}</td><td class="num">${s.cells ? n(s.skus) : dash}</td>${diffTd(s)}<td>${s.warn ? `<span class="tag warn">เปลี่ยนเกิน ${s.warnAt}% ${n(s.warn)} ช่อง</span>` : s.locked ? '' : dash}${s.locked ? ` <span class="tag bad">เดือนเริ่มแล้ว ${n(s.locked)} ช่อง</span>` : ''}</td><td><span class="tag ${ST[s.st][1]}">${ST[s.st][0]}</span>${under(s)}</td><td class="act nw">${s.can.decide ? bt('ตรวจ', 1) : bt(s.can.edit ? s.st === 'back' ? 'แก้ไข' : 'ทำต่อ' : 'ดู')}</td></tr>`;
  }
  const shown = () => L.r.sets.filter(s => L.st === 'all' || s.st === L.st);
  function view() {
    const r = L.r, l = shown(), ys = [...new Set([...r.years, ...(L.y ? [+L.y] : [])])].sort(), nil = !L.q.trim() && !L.y && !r.n[L.st];
    return `<div class="bar" id="lsbar"><span class="chips" id="lschips">${Object.keys(ST).map(k => `<button class="chip" data-a="plsst" data-v="${k}" aria-pressed="${L.st === k}">${ST[k][0]}<b>${n(r.n[k])}</b></button>`).join('')}</span><span class="vsep"></span><select id="plsy" aria-label="ปีแผน"><option value="">ทุกปี</option>${ys.map(y => `<option value="${y}" ${String(y) === L.y ? 'selected' : ''}>${y}</option>`).join('')}</select><span class="sp"></span><input type="search" id="plsq" value="${esc(L.q)}" placeholder="ค้นหา เลขที่ / ผู้สร้าง / SKU" aria-label="ค้นหา เลขที่ ผู้สร้าง หรือ SKU"></div>${nil ? `<p class="empty" id="lsnone">${L.st === 'wait' ? 'ไม่มีรายการรออนุมัติ' : L.st === 'all' ? 'ยังไม่มีรายการแก้แผน' : 'ไม่มีรายการในสถานะนี้'}</p>` : `<div class="wrap" id="setsw" tabindex="0"><table id="sets"><thead><tr><th>เลขที่</th><th>แผนปี</th><th>เดือนที่แก้</th><th>ผู้สร้าง</th><th>ช่องทาง</th><th class="num">SKU</th><th class="num">ต่าง (ชิ้น)</th><th>แจ้งเตือน</th><th>สถานะ</th><th></th></tr></thead><tbody>${l.map(row).join('') || '<tr><td colspan="10" class="nil">ไม่มีรายการตามตัวกรองนี้</td></tr>'}</tbody></table></div>`}`;
  }
  const redraw = o => { Object.assign(L, o); return QL.refresh(true); }; let qt;
  TAB.pls = {
    fit: true, load, view, top: () => ['', S.me.can.includes('plan') ? '<button class="pri" id="plmain" data-a="plmain">แก้แผน</button>' : ''], drop: () => { L = blank(); },
    change: t => { if (t.id === 'plsy') { redraw({ y: t.value }); return true; } return t.id === 'plsq'; },
    input: t => { if (t.id !== 'plsq') return false; clearTimeout(qt); qt = setTimeout(async () => { await redraw({ q: t.value }); const i = $('#plsq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); return true; },
    drawn: () => { const w = $('#setsw'); if (L.at != null && w) w.scrollTop = L.at; L.at = null; }
  };
  ACT.plsst = async (e, d) => { await redraw({ st: d.v }); const b = $(`#lschips [data-v="${d.v}"]`); if (b) b.focus({ preventScroll: true }); };
  /** year = ปีที่ปุ่ม แก้แผน ใช้: ปีที่กรองอยู่ถ้ายังไม่ผ่านไป ไม่อย่างนั้นปีเริ่มต้นของหน้า · show = เปิดแท็บนี้ที่สถานะและปีนั้น (ป้าย รออนุมัติ n) */
  QL.pls = { state: () => L, shown, keep: () => { const w = $('#setsw'); L.at = w ? w.scrollTop : null; }, year: () => L.y && +L.y >= +S.me.today.slice(0, 4) ? L.y : '', show: (st, y) => { L = { ...blank(), st, y: String(y || '') }; return QL.go('pls'); } };
})();
