/* rules.js — กฎคำนวณของหน้า การจัดการ Quota (v1.11.27)
   คำนวณล้วน: ไม่แตะ DOM · ไม่อ่านนาฬิกาเครื่อง · รันบน Node ได้ด้วยไฟล์เดียวกัน (module.exports)
   หน่วยวันที่ในไฟล์นี้ = เลขวัน (จำนวนวันนับจาก 1970-01-01) · จำนวน = จำนวนเต็ม (ชิ้น)

   Lot        {sku, m, e, q, f7}      m = MFG · e = EXP · f7 = รหัส 7-11 (นับให้ 7-11 เท่านั้น)
   เงื่อนไข     {type:'days', mode:'left'|'made', value, unit:'day'|'month'|'year'} · {type:'pct', value} · {type:'none'} · {type:'wait'}
   เกณฑ์       {id, ch, ver, from:'YYYY-MM-DD', a, b|null, pick:'sku'|'all', cancelled?} */
(function (root, make) {
  const R = make();
  if (typeof module === 'object' && module.exports) module.exports = R; else root.QRules = R;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const DAY = 864e5, YEAR = 365, MONTH = 30, SOON = 30;

  /* ---------- วันที่ ---------- */
  const dn = iso => Math.round(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / DAY);
  const iso = n => new Date(n * DAY).toISOString().slice(0, 10);
  const addMonth = (cy, k) => { const d = new Date(Date.UTC(+cy.slice(0, 4), +cy.slice(5, 7) - 1 + k, 1)); return d.toISOString().slice(0, 7); };

  /* ---------- C1 · เงื่อนไขอายุ ---------- */
  /** จำนวนวันของเงื่อนไขแบบ 1 · 1 เดือน = 30 วัน · 1 ปี = 365 วัน · เศษปัดขึ้น (1.5 ปี = 548) */
  const UNIT = { day: [1, 'วัน'], month: [MONTH, 'เดือน'], year: [YEAR, 'ปี'] };
  const condDays = c => Math.ceil(+(c.value * (UNIT[c.unit] || UNIT.day)[0]).toFixed(6));

  /** Lot นี้ผ่านเงื่อนไข ณ วันส่ง d ไหม · ของที่หมดอายุแล้วไม่ผ่านทุกแบบ */
  function pass(c, lot, d) {
    if (!c || c.type === 'wait') return false;
    const left = lot.e - d;
    if (!(left > 0)) return false;
    if (c.type === 'none') return true;
    if (c.type === 'days') return c.mode === 'made' ? d - lot.m <= condDays(c) : left > condDays(c);
    if (c.type === 'pct') { const full = lot.e - lot.m; return full > 0 && left * 100 - c.value * full > 1e-7; }
    return false;
  }

  const num = n => String(+(+n).toFixed(4));
  function condText(c) {
    if (!c || c.type === 'wait') return 'รอเกณฑ์';
    if (c.type === 'none') return 'ไม่กำหนด (ยังไม่หมดอายุ)';
    if (c.type === 'pct') return 'เหลือ > ' + num(c.value) + '%';
    const v = num(c.value) + ' ' + (UNIT[c.unit] || UNIT.day)[1] + (c.unit === 'month' || (c.unit === 'year' && c.value % 1) ? ' (' + condDays(c) + ' วัน)' : '');
    return (c.mode === 'made' ? 'ผลิตมาไม่เกิน ' : 'เหลือ > ') + v;
  }
  const critText = k => !k ? 'รอเกณฑ์' : k.b ? 'ก ' + condText(k.a) + ' หรือ ข ' + condText(k.b) : condText(k.a);

  /** 2 เงื่อนไขให้ผลเท่ากันไหม (240 วัน = 8 เดือน) */
  const condSame = (a, b) => !a || !b ? !a && !b : a.type === b.type && (a.type === 'days' ? (a.mode === 'made') === (b.mode === 'made') && condDays(a) === condDays(b) : a.type === 'pct' ? +a.value === +b.value : true);
  const critSame = (x, y) => !!x && !!y && condSame(x.a, y.a) && condSame(x.b, y.b) && (!x.b || (x.pick === 'all') === (y.pick === 'all'));

  /** ข้อความผิดพลาดของเงื่อนไข หรือ '' ถ้าใช้ได้ */
  function condError(c) {
    if (!c || !c.type) return 'ยังไม่ได้เลือกแบบเกณฑ์';
    if (c.type === 'none' || c.type === 'wait') return '';
    if (!(typeof c.value === 'number' && isFinite(c.value) && c.value > 0)) return 'ใส่ตัวเลขมากกว่า 0';
    if (c.type === 'pct' && c.value >= 100) return '% ของอายุต้องน้อยกว่า 100';
    if (c.type === 'days' && !(c.unit in UNIT)) return 'หน่วยต้องเป็น วัน เดือน หรือปี';
    if (c.type === 'days' && condDays(c) > 3650) return 'จำนวนวันต้องไม่เกิน 10 ปี';
    return '';
  }

  /** เวอร์ชันเกณฑ์ที่มีผล ณ วันส่ง */
  function critAt(list, ch, d) {
    let best = null;
    for (const k of list) {
      if (k.ch !== ch || k.cancelled || dn(k.from) > d) continue;
      if (!best || k.from > best.from || (k.from === best.from && k.ver > best.ver)) best = k;
    }
    return best;
  }

  /* ---------- B1 · Stock → Lot ---------- */
  /** รหัสในไฟล์ → SKU หลัก · รหัส 7-11 = อยู่ในตาราง หรือหน้าตาเหมือนรหัส 7-11 (ขึ้นต้น 8 ยาว 6–7 หลัก) แต่ยังไม่มีคู่ */
  function resolveSku(code, alias) {
    const a = alias[code];
    if (a) return a.sku ? { sku: a.sku, f7: true } : { sku: code, f7: true, unpaired: true };
    return /^8\d{5,6}$/.test(code) ? { sku: code, f7: true, unpaired: true } : { sku: code, f7: false };
  }

  /** rows = [[item, zone, mfg|null, exp|null, qty], …] · คืน Lot + ที่มาของยอด */
  function buildLots(rows, zones, alias) {
    const lots = new Map(), noexp = new Map(), unknown = {}, unpaired = {}, sum = { all: 0, blocked: 0, unknown: 0, noexp: 0, ok: 0 };
    for (const [item, zone, m, e, q] of rows) {
      sum.all += q;
      const r = resolveSku(item, alias);
      if (!(zone in zones)) { sum.unknown += q; unknown[zone] = (unknown[zone] || 0) + q; continue; }
      if (!zones[zone]) { sum.blocked += q; continue; }
      if (r.unpaired) unpaired[item] = (unpaired[item] || 0) + q;
      if (m == null || e == null) { sum.noexp += q; noexp.set(r.sku, (noexp.get(r.sku) || 0) + q); continue; }
      sum.ok += q;
      if (!q) continue;
      const k = r.sku + '|' + m + '|' + e + '|' + (r.f7 ? 1 : 0), x = lots.get(k);
      if (x) x.q += q; else lots.set(k, { sku: r.sku, m, e, q, f7: r.f7 });
    }
    const bySku = new Map();
    for (const l of lots.values()) { if (!bySku.has(l.sku)) bySku.set(l.sku, []); bySku.get(l.sku).push(l); }
    // EXP เก่าสุดก่อน · เท่ากัน = MFG เก่ากว่า · เท่ากันอีก = Lot ที่ให้ 7-11 ได้อย่างเดียวก่อน
    for (const a of bySku.values()) a.sort((x, y) => x.e - y.e || x.m - y.m || y.f7 - x.f7);
    return { bySku, noexp, unknown, unpaired, sum, lots: lots.size };
  }

  /* ---------- C1 + E · ส่งได้ของแต่ละช่องทาง ---------- */
  const sumMask = (lots, k) => { let s = 0; for (let i = 0; i < lots.length; i++) if (k[i]) s += lots[i].q; return s; };

  /** E1 · ข้อที่ได้จำนวนมากกว่า → เท่ากัน = ข้อที่รวม Lot หมดอายุก่อนได้มากกว่า → ข้อ ก · pts = [[exp, qa, qb], …] */
  function better(pts, sa, sb) {
    if (sa !== sb) return sa > sb ? 'a' : 'b';
    const by = new Map();
    for (const [e, a, b] of pts) { const x = by.get(e) || [0, 0]; x[0] += a; x[1] += b; by.set(e, x); }
    for (const e of [...by.keys()].sort((x, y) => x - y)) { const [a, b] = by.get(e); if (a !== b) return a > b ? 'a' : 'b'; }
    return 'a';
  }

  /** ctx = {bySku, pools, channels, crit, overrides, only711} → {bySku: Map(sku → {lots, bal, ch, pool}), ch: ยอดรวมต่อช่องทาง} */
  function evaluate(ctx, d) {
    const only711 = ctx.only711 !== false, chs = ctx.channels.map(c => ({ c, k: critAt(ctx.crit, c.id, d) })), out = new Map(), tot = {}, manual = {};
    for (const o of ctx.overrides || []) manual[o.ch + '|' + o.sku] = o;
    const can = (c, l) => !(l.f7 && only711 && !c.own711);
    for (const [sku, lots] of ctx.bySku) {
      const r = { sku, lots, bal: lots.reduce((s, l) => s + l.q, 0), ch: {}, pool: {} };
      for (const { c, k } of chs) {
        if (!k || k.a.type === 'wait') { r.ch[c.id] = { avail: null }; continue; }
        const mask = cond => lots.map(l => can(c, l) && pass(cond, l, d)), A = mask(k.a), x = { A, a: sumMask(lots, A) };
        if (k.b) { x.B = mask(k.b); x.b = sumMask(lots, x.B); x.rec = better(lots.map((l, i) => [l.e, A[i] ? l.q : 0, x.B[i] ? l.q : 0]), x.a, x.b); }
        r.ch[c.id] = x;
      }
      out.set(sku, r);
    }
    for (const { c, k } of chs) {
      const t = tot[c.id] = { crit: k, avail: null, skus: 0 };
      if (!k || k.a.type === 'wait') continue;
      t.avail = 0;
      if (k.b) {
        t.a = t.b = t.best = 0; const pts = [];
        for (const r of out.values()) { const x = r.ch[c.id]; t.a += x.a; t.b += x.b; t.best += Math.max(x.a, x.b); r.lots.forEach((l, i) => { if (x.A[i] || x.B[i]) pts.push([l.e, x.A[i] ? l.q : 0, x.B[i] ? l.q : 0]); }); }
        t.rec = better(pts, t.a, t.b);
        const o = manual[c.id + '|*']; t.manual = k.pick === 'all' && o && o.crit === k.id ? o : null; t.use = t.manual ? t.manual.use : t.rec;
      }
      for (const [sku, r] of out) {
        const x = r.ch[c.id]; let use = 'a', by = null;
        if (k.b) {
          const o = manual[c.id + '|' + sku];
          if (k.pick === 'all') { use = t.use; by = t.manual ? 'manual' : 'rec'; }
          else if (o && o.crit === k.id) { use = o.use; by = 'manual'; x.reason = o.reason; } else { use = x.rec; by = 'rec'; }
        }
        x.use = use; x.by = by; x.ok = use === 'b' ? x.B : x.A; x.avail = use === 'b' ? x.b : x.a; x.cond = use === 'b' ? k.b : k.a;
        t.avail += x.avail; if (x.avail) t.skus++;
      }
    }
    // ก้อน = Lot ที่ผ่านอย่างน้อย 1 ช่องทางย่อย (ไม่บวกซ้ำ) · soon = จำนวนที่จะตกเกณฑ์ใน 30 วัน
    for (const r of out.values()) for (const p of ctx.pools) {
      const subs = chs.filter(x => x.c.pool === p.id && r.ch[x.c.id].avail != null).map(x => r.ch[x.c.id]);
      const ok = r.lots.map((l, i) => subs.some(x => x.ok[i]));
      const soon = r.lots.reduce((s, l, i) => s + (ok[i] && !subs.some(x => x.ok[i] && pass(x.cond, l, d + SOON)) ? l.q : 0), 0);
      r.pool[p.id] = { avail: subs.length ? sumMask(r.lots, ok) : null, ok, soon };
    }
    return { day: d, bySku: out, ch: tot };
  }

  /* ---------- F2 · ตรวจชุดจัดสรร (ฟังก์ชันเดียว ใช้ทั้งหน้าจอและ Import) ---------- */
  const blank = v => v == null || String(v).trim() === '';
  /** ค่าที่พิมพ์ → จำนวนเต็ม หรือ NaN */
  const toNum = v => { if (typeof v === 'number') return Number.isInteger(v) ? v : NaN; const s = String(v).replace(/[,\s]/g, '').replace('\u2212', '-'); return /^-?\d+$/.test(s) ? +s : NaN; };
  /** ค่าในช่อง ใหม่ · ว่าง = 0 */
  const useVal = v => blank(v) ? 0 : toNum(v);

  /** ไล่ตามลำดับก้อน · แต่ละก้อนหยิบ Lot ที่ตัวเองรับได้จาก EXP เก่าสุดก่อน */
  function alloc(lots, pools, ok, want) {
    const left = lots.map(l => l.q), given = {}, picks = {};
    for (const p of pools) {
      let need = want[p.id] || 0; given[p.id] = 0; picks[p.id] = [];
      for (let i = 0; i < lots.length && need > 0; i++) if (ok[p.id][i] && left[i] > 0) { const q = Math.min(need, left[i]); left[i] -= q; need -= q; given[p.id] += q; picks[p.id].push([i, q]); }
    }
    return { given, picks, left };
  }

  /** r = แถวจาก evaluate (หรือ null ถ้าไม่มี Lot) · pools เรียงลำดับแล้ว · rem = {ก้อน: ปัจจุบัน} · nw = {ก้อน: ใหม่} เฉพาะช่องที่แก้
      ช่องที่ไม่อยู่ใน nw = เท่าปัจจุบัน (ติดลบได้ แต่ตอนแบ่ง Lot คิดเป็น 0) · val = เลขจริงของช่อง · want = เลขที่ใช้แบ่ง Lot · cut = ก้อน 🔒 ที่ถูกลด */
  function checkSku(r, pools, rem, nw) {
    nw = nw || {};
    const lots = r ? r.lots : [], ok = {}, avail = {}, want = {}, val = {}, bad = [], changed = [], cut = [];
    for (const p of pools) {
      const x = r && r.pool[p.id], left = rem[p.id] || 0, u = p.id in nw ? useVal(nw[p.id]) : left;
      ok[p.id] = x ? x.ok : []; avail[p.id] = x ? x.avail || 0 : 0;
      if (Number.isNaN(u)) bad.push({ pool: p.id, why: 'nan' });
      else if (u !== left) { if (u < 0) bad.push({ pool: p.id, why: 'neg' }); else { changed.push(p.id); if (p.lock && u < left) cut.push(p.id); } }
      val[p.id] = Number.isNaN(u) || (u < 0 && u !== left) ? 0 : u; want[p.id] = Math.max(0, val[p.id]);
    }
    const a = alloc(lots, pools, ok, want), short = [];
    for (const p of pools) { const n = want[p.id] - a.given[p.id]; if (n > 0) short.push({ pool: p.id, n, why: want[p.id] > avail[p.id] ? 'age' : 'lot' }); }
    return { st: bad.length ? 'bad' : !changed.length ? 'same' : short.length ? 'short' : 'ok', bad, changed, cut, short, val, want, given: a.given, picks: a.picks, avail, tot: pools.reduce((s, p) => s + val[p.id], 0) };
  }

  const fmt = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  const WHY = { age: 'อายุไม่ผ่าน', lot: 'Lot ถูกใช้ไปแล้ว' };
  const shortText = (s, nm) => '⚠ ' + nm(s.pool) + ' ขาด ' + fmt(s.n) + (WHY[s.why] ? ' · ' + WHY[s.why] : '');
  /** ข้อความผลตรวจ 1 บรรทัด (ใช้ทั้งหน้าจอ · Excel · ผลนำเข้า) */
  function checkText(c, nm) {
    if (c.st === 'bad') return c.bad.map(b => '❌ ' + nm(b.pool) + (b.why === 'neg' ? ' ติดลบ' : ' ไม่ใช่ตัวเลข')).join(' · ');
    const w = c.short.map(s => shortText(s, nm)).concat(c.cut.length ? ['⚠ ลด ' + c.cut.map(nm).join(' · ') + ' 🔒'] : []);
    return w.length ? w.join(' · ') : c.st === 'same' ? '— ไม่เปลี่ยน' : '✓ พอ';
  }
  /** ลายเซ็นของผล ใช้เทียบว่าผลเปลี่ยนไหมตอนอนุมัติ */
  const checkSig = c => c.st + '|' + c.short.map(s => s.pool + ':' + s.n + ':' + s.why).join(',');

  /* ---------- B2 · ยอดใช้ไปจากเอกสาร TRCLOUD ---------- */
  const CANCEL = /ยกเลิก|cancel|void/i, INVOICED = /ออก\s*(iv|ใบกำกับ|ใบแจ้งหนี้)|invoiced/i, WAITSHIP = /รอส่ง|รอจัดส่ง|pending|to ship/i;
  const normCh = s => String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g, ' ');
  const docType = (type, doc) => { const m = /(SO|IV|TS|CN)/i.exec(String(type || '')) || /^\W*(SO|IV|TS|CN)/i.exec(String(doc || '')); return m ? m[1].toUpperCase() : ''; };

  /** lines = [{doc, line, date, type, ch, sku, qty, status, ref}] · map = {ช่องทาง TRCLOUD: ก้อน | '-'}
      SO ที่ออก IV แล้วนับที่ IV ครั้งเดียว (ดูจาก IV ที่อ้าง SO หรือสถานะ SO) · ยกเลิกไม่นับ · CN คืนยอด · จับคู่ช่องทางไม่ได้ = พักไว้
      ผล = ยอดสะสมทุกวันที่ (ไม่แยกเดือน) · each(date, ก้อน, sku, จำนวน) = ขอดูทีละบรรทัด */
  function usageAgg(lines, map, alias, each) {
    const used = {}, pend = {}, parked = [], inv = {}, stat = { lines: 0, cancel: 0, so: 0, none: 0 };
    const act = lines.filter(l => { stat.lines++; if (CANCEL.test(l.status || '')) { stat.cancel++; return false; } return true; });
    for (const l of act) if (l.ref && (l.type === 'IV' || l.type === 'TS')) { const k = l.ref + '|' + l.sku; inv[k] = (inv[k] || 0) + Math.abs(l.qty); }
    for (const l of act) {
      let q = Math.abs(l.qty), wait = WAITSHIP.test(l.status || '');
      if (l.type === 'SO') {
        if (INVOICED.test(l.status || '')) q = 0;
        else { const k = l.doc + '|' + l.sku, x = Math.min(q, inv[k] || 0); q -= x; if (x) inv[k] -= x; }
        if (!q) { stat.so++; continue; }
        wait = true;
      }
      if (l.type === 'CN') { q = -q; wait = false; }
      const pool = map[normCh(l.ch)];
      if (pool === '-') { stat.none++; continue; }
      if (!pool) { parked.push(Object.assign({}, l, { net: q })); continue; }
      const sku = resolveSku(l.sku, alias).sku, put = o => { const b = o[pool] || (o[pool] = {}); b[sku] = (b[sku] || 0) + q; };
      put(used); if (wait) put(pend); if (each) each(l.date, pool, sku, q);
    }
    return { used, pend, parked, stat };
  }

  /* ---------- Quota สะสม (ต่อก้อน × SKU) ---------- */
  const cell = (o, pool, sku) => (o[pool] || {})[sku] || 0;
  /** คงเหลือ = อนุมัติสะสม − ใช้ไปสะสม · base = ใช้ไปสะสม ณ ครั้งที่จัดสรรล่าสุด → อนุมัติ / ใช้ไป ที่แสดงนับตั้งแต่ครั้งนั้น */
  function quotaAt(quota, used, base, pool, sku) {
    const c = cell(quota, pool, sku), u = cell(used, pool, sku), b = cell(base, pool, sku);
    return { app: c - b, used: u - b, rem: c - u };
  }
  /** อนุมัติชุดใหม่: อนุมัติสะสม = ใช้ไปสะสม ณ ตอนนั้น + Quota ใหม่ */
  function quotaSet(quota, used, base, pool, sku, val) { const u = cell(used, pool, sku); (quota[pool] ||= {})[sku] = u + val; (base[pool] ||= {})[sku] = u; }
  /** ข้อมูลรุ่นแยกรอบเดือน (quota[เดือน][ก้อน][sku]) → {quota, base} แบบสะสม โดยคงเหลือของเดือน cy เท่าเดิมทุกก้อน × SKU */
  function fromMonths(old, lines, map, alias, cy, carry) {
    const by = {}, all = usageAgg(lines, map, alias, (date, p, k, q) => { const m = by[date.slice(0, 7)] ||= {}, o = m[p] ||= {}; o[k] = (o[k] || 0) + q; }).used, months = Object.keys(old), quota = {}, base = {}, seen = {};
    const at = (m, p, k, n) => { let app = ((old[m] || {})[p] || {})[k]; const pm = addMonth(m, -1); if (app == null) app = carry && n < 60 && months.some(c => c <= pm) ? Math.max(0, at(pm, p, k, n + 1).rem) : 0; const u = cell(by[m] || {}, p, k); return { app, used: u, rem: app - u }; };
    for (const o of [all, ...Object.values(old)]) for (const p in o) for (const k in o[p]) (seen[p] ||= {})[k] = 1;
    for (const p in seen) for (const k in seen[p]) { const x = at(cy, p, k, 0), u = cell(all, p, k); if (u + x.rem || u) (quota[p] ||= {})[k] = u + x.rem; if (u - x.used) (base[p] ||= {})[k] = u - x.used; }
    return { quota, base };
  }

  /* ---------- แท็บ Stock · สภาพ × อายุ ---------- */
  const COND = ['ok', 'b', 'c', 'tester', 'dead', 'back', 'none'], AGE = ['a730', 'a365', 'a180', 'a90', 'a30', 'a0', 'na'];
  /** [ชื่อ, คำอธิบายใต้หัวคอลัมน์] */
  const COND_TH = { ok: ['สภาพปกติ', 'Grade A'], b: ['Grade B', 'SKU ลงท้าย -B'], c: ['Grade C', 'SKU ลงท้าย -C'], tester: ['Tester', 'TESTER'], dead: ['สินค้าเสีย', 'Zone DA'], back: ['รอส่งกลับ Supplier', 'Zone CL'], none: ['ยังไม่ระบุสภาพ', 'Zone ยังไม่ตั้งค่า'] };
  const AGE_TH = { a730: ['≥ 730 วัน', '≥ 2 ปี'], a365: ['365–729 วัน', '1–2 ปี'], a180: ['180–364 วัน', '6–12 เดือน'], a90: ['90–179 วัน', '3–6 เดือน'], a30: ['30–89 วัน', '1–3 เดือน'], a0: ['≤ 29 วัน', 'ใกล้ / หมดอายุ'], na: ['ไม่ระบุ', 'ไม่มีวันหมดอายุ'] };
  /** อายุที่เหลือ (EXP − วันของชุดข้อมูล) → ช่วง · หมดอายุแล้ว = ≤ 29 วัน · ไม่มี EXP = ไม่ระบุ */
  const ageKey = left => left == null ? 'na' : left >= 730 ? 'a730' : left >= 365 ? 'a365' : left >= 180 ? 'a180' : left >= 90 ? 'a90' : left >= 30 ? 'a30' : 'a0';
  /** สภาพเริ่มต้นของ Zone จากชื่อ (ใช้เมื่อคนยังไม่ตั้ง และ Portal ไม่ส่งมา) · '' = ยังไม่ระบุ */
  const zoneCond = z => /^CL/i.test(z) ? 'back' : /^DA/i.test(z) ? 'dead' : /^TT/i.test(z) ? 'tester' : /^(A|C|DM|P|WH)/i.test(z) ? 'ok' : '';
  /** สภาพของของ 1 แถว จาก SKU + สภาพของ Zone · เข้าข้อแรกที่ตรง */
  const condOf = (item, zc) => zc === 'dead' || zc === 'back' ? zc : zc === 'tester' || /TESTER$/i.test(item) ? 'tester' : zc === 'ok' ? (/-B$/i.test(item) ? 'b' : /-C$/i.test(item) ? 'c' : 'ok') : 'none';
  /** 16152-B · 16152-C → แถวของ 16152 */
  const baseSku = item => String(item).replace(/-[BC]$/i, '');

  /* ---------- Sync จาก Portal · เวลาเป็นมิลลิวินาที รอบเป็นเวลาไทย ---------- */
  /** at = เวลารอบ · grace = ให้เวลาหลังถึงรอบกี่นาทีก่อนนับว่าขาดรอบ · early = ข้อมูลที่ตัดก่อนถึงรอบไม่เกินกี่นาที ยังนับเป็นรอบนั้น · poll / pollMax = เช็ก Batch ใหม่ทุกกี่นาที นานสุดกี่นาที
      retry = ต่อไม่ได้ ลองใหม่หลังกี่นาที · again = Sync ตอนนี้ กดซ้ำได้ทุกกี่นาที · jump / bad = % ที่ถือว่าผิดปกติ / แถวเสียมากไป · keep = เก็บกี่รอบ */
  const SYNC = { at: ['08:00', '16:00'], grace: 60, early: 120, poll: 10, pollMax: 60, retry: [1, 5, 15], again: 5, jump: 30, bad: 1, keep: 30 };
  const BK = 7 * 36e5, MIN = 6e4;
  /** เวลารอบทั้งหมดในช่วง (from, to] เก่าไปใหม่ */
  function rounds(from, to, c) { const out = [], at = c.at.map(x => (+x.slice(0, 2) * 60 + +x.slice(3)) * MIN).sort((a, b) => a - b); for (let d = Math.floor((from + BK) / DAY); d * DAY - BK <= to; d++) for (const m of at) { const t = d * DAY - BK + m; if (t > from && t <= to) out.push(t); } return out; }
  const lastRound = (t, c) => rounds(t - 2 * DAY, t, c).pop(), nextRound = (t, c) => rounds(t, t + 2 * DAY, c)[0];
  /** ขาดกี่รอบ: รอบที่ผ่านมาเกิน grace แล้วแต่ข้อมูลที่ใช้อยู่ยังเก่ากว่ารอบนั้น · ยังไม่มีข้อมูล = 99 */
  const missed = (asOf, t, c) => { if (!asOf) return 99; const a = asOf + c.early * MIN, b = t - c.grace * MIN; return b <= a ? 0 : Math.min(99, rounds(Math.max(a, b - 60 * DAY), b, c).length); };
  /** คอลัมน์ที่ใช้ของ View ใน Portal (ชื่อคงที่) · d = วันที่ */
  const VIEWS = { stock: { need: ['item', 'location', 'mfg', 'exp', 'qty'], d: ['mfg', 'exp'] }, zone: { need: ['location'], d: [] }, usage: { need: ['doc', 'date', 'type', 'ch', 'sku', 'qty', 'status'], d: ['date'] } };
  const isDay = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(dn(v)), pctOf = (a, b) => b ? (a - b) / b * 100 : 0;
  function rowBad(kind, r) {
    if (kind === 'zone') return r.location ? '' : 'Location ว่าง'; if (!String((kind === 'stock' ? r.item : r.sku) || '').trim()) return 'SKU ว่าง'; if (kind === 'usage' && !r.doc) return 'ไม่มีเลขเอกสาร';
    if (typeof r.qty !== 'number' || !isFinite(r.qty)) return 'จำนวนไม่ใช่ตัวเลข'; if (r.qty < 0 && !(kind === 'usage' && /CN/i.test(r.type || r.doc))) return 'จำนวนติดลบ';
    for (const c of VIEWS[kind].d) if (r[c] != null && r[c] !== '' && !isDay(r[c])) return 'วันที่ไม่ถูกต้อง'; return kind === 'usage' && !r.date ? 'วันที่ไม่ถูกต้อง' : '';
  }
  /** ตรวจ Batch ก่อนใช้ · view = {cols, count, rows} · prev = {n, qty} ของชุดที่ใช้อยู่ (null = ชุดแรก) → {res:'ok'|'hold'|'bad', why, rows: เฉพาะแถวที่ใช้ได้, bad, n, qty, diff} */
  function syncCheck(kind, view, prev, c) {
    const no = why => ({ res: 'bad', why, rows: [], bad: [], n: (view.rows || []).length, qty: 0, diff: 0 }), V = VIEWS[kind], miss = V.need.filter(x => !view.cols.includes(x)); if (miss.length) return no('คอลัมน์หาย: ' + miss.join(' · '));
    const all = view.rows, n = all.length; if (!n) return no('ไม่มีแถวข้อมูล'); if (view.count !== n) return no('Batch ไม่ครบ: ได้ ' + fmt(n) + ' จาก ' + fmt(view.count) + ' แถว');
    for (const x of V.d) { const v = all.filter(r => r[x] != null && r[x] !== ''); if (v.length && v.filter(r => !isDay(r[x])).length > v.length / 2) return no('ชนิดข้อมูลของคอลัมน์ ' + x + ' ไม่ใช่วันที่'); }
    const bad = [], rows = []; let qty = 0; all.forEach((r, i) => { const w = rowBad(kind, r); if (w) bad.push({ row: i + 1, key: r.item || r.doc || r.sku || r.location || '', why: w }); else { rows.push(r); qty += r.qty || 0; } });
    if (bad.length > n * c.bad / 100) return { ...no('แถวเสีย ' + fmt(bad.length) + ' แถว (' + (bad.length / n * 100).toFixed(1) + '%) เกิน ' + c.bad + '%'), bad };
    const dn1 = prev ? pctOf(n, prev.n) : 0, dq = prev && kind !== 'zone' ? pctOf(qty, prev.qty) : 0, w = Math.abs(dn1) >= Math.abs(dq) ? ['จำนวนแถว', dn1] : ['ยอดรวม', dq], out = { res: 'ok', why: '', rows, bad, n, qty, diff: kind === 'zone' ? dn1 : dq };
    if (Math.abs(w[1]) > c.jump) { out.res = 'hold'; out.why = w[0] + (w[1] > 0 ? 'เพิ่มขึ้น ' : 'ลดลง ') + Math.abs(w[1]).toFixed(0) + '%'; } return out;
  }

  const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

  return { DAY, YEAR, MONTH, SOON, UNIT, dn, iso, addMonth, condDays, pass, condText, critText, critSame, condError, critAt, resolveSku, buildLots, better, evaluate, blank, toNum, useVal, alloc, checkSku, checkText, checkSig, shortText, WHY, fmt, normCh, docType, usageAgg, quotaAt, quotaSet, fromMonths, MON, COND, AGE, COND_TH, AGE_TH, ageKey, zoneCond, condOf, baseSku, SYNC, rounds, lastRound, nextRound, missed, VIEWS, syncCheck };
});
