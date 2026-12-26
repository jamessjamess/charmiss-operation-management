/* panel.js v1.11.41 — ส่วนของแผงข้างและหน้าต่างที่หน้าข้อมูลหลักใช้ร่วมกัน (prod.js ข้อมูลสินค้า · partner.js ลูกค้าและช่องทาง · users.js บัญชีผู้ใช้และสิทธิ์)
   ดู → แก้ไข → บันทึก · ทิ้งที่แก้ไหม · มีคนบันทึกไปก่อน (409 changed) · ถามชื่อ · เลือกไฟล์ · ประวัติแก้ไข · หน้าต่าง 2 ชั้น (จัดการ Series · จัดการ Type) */
(function () {
  'use strict';
  const { R, $, $$, esc, n, when, run, dlg, closeDlg, toast, ACT, EMBED } = QL.ui;
  let go = null, ask = null, qt = 0;
  const P = QL.panel = {
    dash: '<span class="muted">–</span>',
    xbtn: a => `<button class="x" data-a="${a}" aria-label="ปิด">✕</button>`,
    closeIf: () => { if ($('#dlg').open) closeDlg(); },
    /** บอก Prototype ว่ามีที่แก้ค้าง (กันเปลี่ยนเมนูแล้วหาย) */
    tell: on => EMBED && parent.postMessage({ ql: 'dirty', on }, '*'),
    /** ถามก่อนทิ้งที่แก้ไว้ k ช่อง แล้วทำ fn ต่อ */
    drop(what, k, fn) { go = fn; dlg('ทิ้งที่แก้ไว้ไหม', `<p>แก้ ${esc(what)} ไว้ ${n(k)} ช่อง ยังไม่ได้บันทึก</p>`, '<button data-a="close">กลับไปแก้ต่อ</button><button class="pri" id="pdropb" data-a="pdrop">ทิ้ง</button>'); },
    /** ท้ายแผง: โหมดดู / โหมดแก้ (k = จำนวนช่องที่แก้) */
    ftView: (a, left) => `<div class="ft">${left || '<span class="muted sm">ดูอย่างเดียว กดแก้ไขก่อนจึงเปลี่ยนได้</span>'}<span class="sp"></span><button class="pri" id="${a}" data-a="${a}">แก้ไข</button></div>`,
    ftEdit: (k, no, ok) => `<span class="muted sm" id="pn">${k ? `แก้ ${n(k)} ช่อง` : 'ยังไม่มีการแก้ไข'}</span><span class="sp"></span><button data-a="${no}">ยกเลิก</button><button class="pri" id="${ok}" data-a="${ok}" ${k ? '' : 'disabled'}>บันทึก</button>`,
    clash: (t, a) => t ? `<div class="alert warn" id="pclash"><span>${esc(t)}</span><button data-a="${a}">โหลดค่าล่าสุด</button></div>` : '',
    /** มีคนบันทึกไปก่อน = บอกชื่อและเวลาค้างไว้ในแผง ที่แก้ไว้ยังอยู่ */
    send: (fn, clash) => run(async () => { try { return await fn(); } catch (e) { if (e.code === 'changed') clash(e.message); throw e; } }),
    /** ประวัติ 1 บรรทัด · nm = ชื่อช่อง · as(d) = ข้อความเองของช่องนั้น */
    hist: (h, nm, as) => `<div class="hs"><span class="muted">${when(h.at)} · ${esc(h.by)}</span> · ${h.d.length ? h.d.map(d => (as && as(d, h)) || `${nm[d[0]] || esc(d[0])} ${esc(d[1]) || 'ว่าง'} → <b>${esc(d[2]) || 'ว่าง'}</b>`).join(' · ') : esc(h.act)}${h.file ? ` <span class="muted">(ไฟล์ ${esc(h.file)})</span>` : ''}</div>`,
    /** เดิม → ใหม่ ในหน้ายืนยัน · rows = [[ช่อง, เดิม, ใหม่ (HTML), ผล?, คีย์]] */
    confirm: (rows, more, ok, lead) => dlg('ยืนยันก่อนบันทึก', `${lead ? `<p>${lead}</p>` : ''}<table class="plain" id="phard"><thead><tr><th>ช่อง</th><th>เดิม</th><th>ใหม่</th>${rows.some(r => r[3]) ? '<th style="width:44%">ผล</th>' : ''}</tr></thead><tbody>${rows.map(r => `<tr data-f="${r[4] || ''}"><td>${r[0]}</td><td class="old">${esc(r[1]) || '–'}</td><td>${r[2]}</td>${r[3] ? `<td>${r[3]}</td>` : ''}</tr>`).join('')}</tbody></table>${more || ''}`, `<button data-a="close">กลับไปแก้</button><button class="pri" id="pyes" data-a="${ok}">ยืนยันบันทึก</button>`),
    files(accept, many, cb) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = !!many; i.onchange = () => i.files.length && cb([...i.files]); i.click(); },
    /** ถามชื่อ · fn(ชื่อ) บันทึก (โยน ApiError = แสดงใต้ช่อง) · back(true = บันทึกแล้ว) = ทำต่อหลังปิด */
    askName(title, v, fn, back) { ask = { fn, back }; dlg(title, `<input id="nm" value="${esc(v)}" maxlength="60" class="w100" autocomplete="off" aria-label="ชื่อ"><p class="muted sm" id="ne">ชื่อที่ต่างกันแค่ตัวพิมพ์หรือช่องว่าง ถือว่าซ้ำ</p>`, '<button data-a="pnback">ยกเลิก</button><button class="pri" data-a="pnok">บันทึก</button>', 'nar'); $('#nm').focus(); $('#nm').select(); },
    /** ช่องค้นหา: วาดใหม่หลังหยุดพิมพ์ และคงตำแหน่งพิมพ์ */
    keepAt(t, fn) { clearTimeout(qt); qt = setTimeout(() => { const id = t.id, v = t.value; fn(v); const i = $('#' + id); if (i) { i.focus(); i.setSelectionRange(v.length, v.length); } }, 180); },
    /** ตารางสรุปไฟล์: ช่อง เดิม ใหม่ · แสดง 200 แถวแรก */
    SHOW: 200,
    diff: (l, key, mk, blank, all) => l.length ? `<div class="scroll big2"><table class="plain" id="pdiff"><thead><tr><th style="width:90px">${key}</th><th style="width:150px">ช่อง</th><th>เดิม</th><th>ใหม่</th></tr></thead><tbody>${l.slice(0, 200).map(d => `<tr><td>${esc(d.sku || d.id)}</td><td>${esc(d.name)}</td><td class="muted">${esc(d.from) || blank(d)}</td><td><b>${esc(d.to) || '–'}</b>${d.mk ? ` <span class="tag warn">${mk}</span>` : ''}</td></tr>`).join('')}</tbody></table></div>${l.length > 200 ? `<p class="muted sm">แสดง 200 จาก ${n(l.length)} แถว · <button class="link" data-a="${all}">ดาวน์โหลดทั้งหมด</button></p>` : ''}` : '',
    skips: (l, line) => l.length ? `<details id="pskipl" ${l.length < 6 ? 'open' : ''}><summary>ข้าม ${n(l.length)} ช่อง</summary><div class="sm scroll">${l.slice(0, 200).map(x => `<div>${x.row ? 'แถว ' + n(x.row) + ' · ' : ''}${line(x)}</div>`).join('')}</div></details>` : '',
    sheets: (l, v, a) => l.length > 1 ? `<p><label>ชีต <select data-a="${a}">${l.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label></p>` : ''
  };
  /* ---------- หน้าต่าง 2 ชั้น: ซ้าย = ชั้นบนพร้อมจำนวนที่ใช้ · ขวา = ชั้นล่างของตัวที่เลือก · สร้าง เปลี่ยนชื่อ ลบ (ลบไม่ได้เมื่อมีคนใช้ · ชื่อห้ามซ้ำ)
     o = {api: '/series', key: ชื่อรายการในคำตอบ, name: 'Series', sub: 'Sub Series', unit: 'SKU', foot, got(รายการ), renamed(เดิม, ใหม่)} ---------- */
  let T = null, ti = '';
  const tLoad = async () => { T.l = (await api.get(T.api))[T.key]; if (T.got) T.got(T.l); }, tCur = () => T.l.find(x => x.id === ti), tSub = id => tCur().subs.find(x => x.id === id), tBack = async ok => { if (ok) { await tLoad(); await QL.refresh('all'); } tDraw(); }, tDel = async p => { const r = await run(() => api.del(p)); return tBack(!!r); };
  P.tree = o => { T = o; ti = ''; return run(async () => { await tLoad(); tDraw(); }); };
  function tDraw() {
    const s = T.l.find(x => x.id === ti) || T.l[0], u = T.unit ? ' ' + T.unit : ''; ti = s ? s.id : ''; const use = k => k ? `disabled title="ยังมี ${n(k)} ${T.unit || 'ราย'} ใช้อยู่"` : '';
    dlg('จัดการ ' + T.name, `<div class="ser"><div><div class="l">${T.l.map(x => `<button data-a="psi" data-v="${x.id}" aria-pressed="${x.id === ti}"><span>${esc(x.name)}</span><span class="muted">${n(x.n)}${u}</span></button>`).join('')}</div><button data-a="psn" class="w100">+ สร้าง ${T.name}</button></div><div>${s ? `<div class="row"><h3>${esc(s.name)}</h3><span class="sp"></span><button data-a="pso">เปลี่ยนชื่อ</button><button data-a="psd" ${use(s.n)}>ลบ</button></div><table class="plain"><thead><tr><th>${T.sub}</th><th class="num" style="width:80px">${T.unit || 'ใช้อยู่'}</th><th style="width:150px"></th></tr></thead><tbody>${s.subs.map(x => `<tr data-id="${x.id}"><td>${esc(x.name)}</td><td class="num">${n(x.n)}</td><td class="num"><button class="link" data-a="pbo" data-v="${x.id}">เปลี่ยนชื่อ</button> &nbsp; <button class="link" data-a="pbd" data-v="${x.id}" ${use(x.n)}>ลบ</button></td></tr>`).join('') || `<tr><td colspan="3" class="muted">ยังไม่มี ${T.sub}</td></tr>`}</tbody></table><button data-a="pbn">+ สร้าง ${T.sub}</button>` : `<p class="muted">ยังไม่มี ${T.name}</p>`}</div></div>`, `<span class="muted sm" style="margin-right:auto">${T.foot}</span><button class="pri" data-a="close">เสร็จ</button>`, 'mid');
  }
  Object.assign(ACT, {
    psi: (e, d) => { ti = d.v; tDraw(); }, psn: () => P.askName('สร้าง ' + T.name, '', async v => { ti = (await api.post(T.api, { name: v })).id; }, tBack), pso: () => { const s = tCur(); P.askName('เปลี่ยนชื่อ ' + T.name, s.name, async v => { await api.put(`${T.api}/${s.id}`, { name: v }); if (T.renamed) T.renamed(s.name, v); }, tBack); }, psd: () => tDel(`${T.api}/${ti}`),
    pbn: () => { const s = tCur(); P.askName(`สร้าง ${T.sub} ใน ${esc(s.name)}`, '', v => api.post(`${T.api}/${s.id}/subs`, { name: v }), tBack); }, pbo: (e, d) => { const s = tCur(); P.askName('เปลี่ยนชื่อ ' + T.sub, tSub(d.v).name, v => api.put(`${T.api}/${s.id}/subs/${d.v}`, { name: v }), tBack); }, pbd: (e, d) => tDel(`${T.api}/${ti}/subs/${d.v}`)
  });
  async function nameOk() { const v = R.cleanName($('#nm').value), a = ask, no = m => { const e = $('#ne'); e.className = 'neg sm'; e.textContent = m; }; if (!v) return no('ใส่ชื่อก่อน'); try { await a.fn(v); } catch (e) { if (!(e instanceof api.ApiError)) console.error(e); return no(e.message); } closeDlg(); if (a.back) await a.back(true); }
  Object.assign(ACT, { pdrop: () => { const f = go; go = null; closeDlg(); if (f) f(); }, pnok: nameOk, pnback: () => { closeDlg(); if (ask.back) ask.back(false); } });
  document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.id === 'nm') { ev.preventDefault(); nameOk(); } });
  /** กดแถว = เปิดแผง (ปุ่มและช่องติ๊กในแถวทำงานของตัวเอง) */
  P.rows = (sel, on, fn) => document.addEventListener('click', ev => { const tr = on() && !ev.target.closest('[data-a]') && ev.target.closest(sel); if (tr) fn(tr, ev); });
  P.mark = (sel, on) => { for (const t of $$(sel)) t.classList.toggle('sel', on(t)); };
})();
