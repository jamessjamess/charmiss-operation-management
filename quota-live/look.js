/* look.js — แผงดูแผนในขั้น ① ของชุด ตาม Sales In (v1.11.36): แผงข้าง (MT · TT · ECOM · อื่น ๆ) และเต็มจอ (ทุกช่องทาง) · ดูอย่างเดียว
   ตัวเลขมาจาก GET /plan?month=YYYY-MM = แผนรุ่นเดียวกับที่ขั้น ① ใช้คำนวณ · S.vp = {full, month, p: ข้อมูลขั้น ① ที่ใช้ตอนอ่าน, d, low: เฉพาะของไม่พอ, q: คำค้น} · null = ปิดอยู่ */
(function () {
  'use strict';
  const { $, esc, n, dm, TH, short, sum, none, hit, tipOf, run, fitW, toPage, grid, ACT } = QL.ui, S = QL.S, GR = ['MT', 'TT', 'ECOM', ''], gOf = p => GR.includes(p.group) ? p.group : '', nz = v => v ? n(v) : '<span class="z">0</span>';
  const cols = () => { const { d, full } = S.vp; return full ? d.pools.map(p => [p.name, [p.id]]) : GR.map(g => [g || 'อื่น ๆ', d.pools.filter(p => gOf(p) === g).map(p => p.id)]); }, val = (r, c) => sum(c[1], id => r.p[id]), rowsOf = () => S.vp.d.rows.filter(r => (!S.vp.low || r.low) && hit(r, S.vp.q));
  function draw() {
    const e = $('#side'), v = S.vp, d = v.d, C = cols(), L = rowsOf(), w0 = $('#vp', e), at = w0 && e.dataset.full === String(v.full) ? [w0.scrollLeft, w0.scrollTop] : null, W = [62, v.full ? 220 : 168, ...C.map(c => fitW(v.full ? 80 : 56, sum(d.rows, r => val(r, c)))), fitW(70, sum(d.rows, r => r.tot)), fitW(74, sum(d.rows, r => r.bal))], chip = (k, t, m) => `<button class="chip ${k && m ? 'hot' : ''}" data-a="vplow" data-v="${k}" aria-pressed="${v.low === !!k}">${t}<b>${n(m)}</b></button>`;
    const tr = r => `<tr data-sku="${esc(r.key)}"><td class="c1"><b>${r.npd ? 'ใหม่' : esc(r.sku)}</b></td><td class="c2 two" title="${tipOf(r)}">${esc(short(r.name))}${r.low && r.tot <= r.bal ? '<small class="l neg">บางช่องทางได้ไม่ครบ</small>' : r.npd ? '<small class="l">ยังไม่มี SKU ยังไม่เข้า Quota</small>' : ''}</td>${C.map(c => `<td class="num">${nz(val(r, c))}</td>`).join('')}<td class="num q rt">${n(r.tot)}</td><td class="num rs ${r.low ? 'over' : 'av'}">${r.bal == null ? '–' : n(r.bal)}</td></tr>`;
    e.className = 'vp' + (v.full ? ' fl' : ''); e.dataset.full = v.full; e.hidden = false; e.innerHTML = `<div class="row"><h2>Sales In ${esc(d.text)}</h2><span class="sp"></span><button id="vpfull" data-a="vpfull" title="${v.full ? 'ย่อกลับเป็นแผงข้าง' : 'ขยายเต็มจอ เห็นทุกช่องทาง'}">${v.full ? '⤡ ย่อ' : '⤢ เต็มจอ'}</button><button data-a="vpgo">เปิดใน Sales Planning →</button><button class="x" data-a="vpx" aria-label="ปิดแผง">✕</button></div>
      <div class="bar">${chip('', 'ทั้งหมด', d.rows.length)}${chip(1, 'ของไม่พอ', d.short)}<span class="muted sm" id="vpv">แผน v${d.v} · อนุมัติ ${dm(TH(d.at).slice(0, 10))}</span><span class="sp"></span><input type="search" id="vpq" value="${esc(v.q)}" placeholder="ค้นหา SKU / ชื่อ" aria-label="ค้นหา SKU / ชื่อ"></div>
      ${grid('vp', W, 62, `<thead><tr><th class="c1">SKU</th><th class="c2">ชื่อสินค้า</th>${C.map(c => `<th class="num" title="${esc(c[0])}">${esc(c[0])}</th>`).join('')}<th class="num rt">รวม</th><th class="num rs" title="Stock ใน Zone ที่ขายได้ และมีวันหมดอายุ">ของที่มี</th></tr></thead><tbody>${L.map(tr).join('') || none(C.length + 4, 'ไม่มี SKU ตามตัวกรองนี้')}</tbody><tfoot><tr><td class="c1">รวม</td><td class="c2">${n(L.length)} SKU</td>${C.map(c => `<td class="num">${nz(sum(L, r => val(r, c)))}</td>`).join('')}<td class="num rt">${n(sum(L, r => r.tot))}</td><td class="num rs">${n(sum(L, r => r.bal))}</td></tr></tfoot>`, W[W.length - 1])}<p class="muted sm">ดูอย่างเดียว · แก้ Sales In ที่หน้า Sales Planning</p>`;
    if (at) { const w = $('#vp', e); w.scrollLeft = at[0]; w.scrollTop = at[1]; }
  }
  function close(focus) { S.vp = null; const e = $('#side'); e.hidden = true; e.innerHTML = ''; e.className = ''; if (focus) { const b = $('#vpbtn'); if (b) b.focus(); } }
  let no = 0; async function load(month, old) { const my = ++no, p = S.wz.p, d = await run(() => api.get('/plan?month=' + month)); if (my !== no || !d || !here(month)) return; S.vp = { full: false, low: false, q: '', ...old, month, p, d }; draw(); return d; }
  const here = m => { const s = $('#wmo'); return !!s && s.value === m; };
  /** เรียกหลังวาดหน้าทุกครั้ง: ออกจากขั้น ① หรือเปลี่ยนเดือน = ปิดแผง · ข้อมูลขั้น ① รอบใหม่ = อ่านแผนใหม่ให้ตรงกัน */
  const sync = () => { if (!here(S.vp.month)) return close(); if (S.vp.p !== S.wz.p) { S.vp.p = S.wz.p; const { full, low, q } = S.vp; load(S.vp.month, { full, low, q }); } };
  const full = on => { S.vp.full = on; draw(); $('#vpfull').focus(); };
  QL.look = { sync, draw, esc: () => S.vp.full ? full(false) : close(true), input: t => { if (t.id !== 'vpq') return false; S.vp.q = t.value; const a = t.selectionStart; draw(); const i = $('#vpq'); i.focus(); i.setSelectionRange(a, a); return true; } };
  Object.assign(ACT, {
    vp: () => S.vp ? close(true) : load(S.wz.month), vpx: () => close(true), vpfull: () => full(!S.vp.full), vplow: (e, d) => { S.vp.low = !!d.v; draw(); const b = $(`#side [data-a=vplow][data-v="${d.v}"]`); if (b) b.focus(); },
    /** ไปหน้า Sales Planning ปีเดียวกัน · จำขั้น ① ไว้กับหน้านี้ กดย้อนกลับแล้วกลับมาที่แบบและเดือนเดิม (ใน Prototype หน้านี้เปิดค้างไว้อยู่แล้ว) */
    vpgo: () => { const w = S.wz, m = S.vp.month; if (!QL.ui.EMBED) try { history.replaceState({ wz: { id: w.id, kind: w.kind, month: w.month } }, ''); } catch (x) { /* file:// */ } close(); return toPage('plan', { ch: m.slice(0, 4), back: 1 }); }
  });
})();
