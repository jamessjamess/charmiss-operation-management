/* rules.js — กฎคำนวณของหน้า การจัดการ Quota (v1.11.41)
   คำนวณล้วน: ไม่แตะ DOM · ไม่อ่านนาฬิกาเครื่อง · รันบน Node ได้ด้วยไฟล์เดียวกัน (module.exports)
   หน่วยวันที่ในไฟล์นี้ = เลขวัน (จำนวนวันนับจาก 1970-01-01) · จำนวน = จำนวนเต็ม (ชิ้น)

   Lot        {sku, m, e, q, f7}      m = MFG · e = EXP · f7 = รหัส 7-11 (นับให้ 7-11 เท่านั้น)
   เงื่อนไข     {type:'days', mode:'left'|'made', value, unit:'day'|'month'|'year'} · {type:'pct', value} · {type:'none'} · {type:'wait'}
   เกณฑ์       {id, ch, ver, from:'YYYY-MM-DD', conds:[เงื่อนไข + on], cancelled?} · ข้อบนสุดที่เปิดอยู่ใช้กับทุก SKU · ไม่มีข้อไหนเปิด = รอเกณฑ์ (v1.11.39) */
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
  /** เงื่อนไขของเกณฑ์ 1 ฉบับ เรียงตามลำดับ · ข้อมูลก่อน v1.11.39 เก็บ a · b · use: ข้อที่ใช้อยู่เป็นลำดับ 1 อีกข้อเป็นลำดับ 2 เปิดทั้งคู่ */
  const CMAX = 5, condsOf = k => !k ? [] : k.conds || (k.b && k.use === 'b' ? [k.b, k.a] : [k.a, k.b]).filter(c => c && c.type !== 'wait').map(c => ({ ...c, on: true }));
  /** ลำดับของข้อที่ใช้ = ข้อแรกที่เปิดอยู่ (-1 = รอเกณฑ์) · สถานะของแต่ละข้อ */
  const usedNo = l => l.findIndex(c => c.on), CST = { use: 'ใช้อยู่', spare: 'สำรอง', off: 'ปิด' }, condSt = (l, i) => !l[i].on ? 'off' : i === usedNo(l) ? 'use' : 'spare', usedOf = k => condsOf(k).find(c => c.on) || null;
  const critText = k => { const l = condsOf(k), u = usedNo(l); if (l.length < 2 && u === 0) return condText(l[0]); return (u < 0 ? 'รอเกณฑ์' : '') + (l.length ? (u < 0 ? ' · ' : '') + l.map((c, i) => (i + 1) + '. ' + condText(c) + ' (' + CST[condSt(l, i)] + ')').join(' · ') : ''); };

  /** 2 เงื่อนไขให้ผลเท่ากันไหม (240 วัน = 8 เดือน) */
  const condSame = (a, b) => !a || !b ? !a && !b : a.type === b.type && (a.type === 'days' ? (a.mode === 'made') === (b.mode === 'made') && condDays(a) === condDays(b) : a.type === 'pct' ? +a.value === +b.value : true);
  const critSame = (x, y) => { const a = condsOf(x), b = condsOf(y); return !!x && !!y && a.length === b.length && a.every((c, i) => !c.on === !b[i].on && condSame(c, b[i])); };

  /** ข้อความผิดพลาดของเงื่อนไข หรือ '' ถ้าใช้ได้ */
  function condError(c) {
    if (!c || !c.type) return 'ยังไม่ได้เลือกแบบของเกณฑ์อายุสินค้า';
    if (c.type === 'none' || c.type === 'wait') return '';
    if (!(typeof c.value === 'number' && isFinite(c.value) && c.value > 0)) return 'ใส่ตัวเลขมากกว่า 0';
    if (c.type === 'pct' && c.value >= 100) return '% ของอายุต้องน้อยกว่า 100';
    if (c.type === 'days' && !(c.unit in UNIT)) return 'หน่วยต้องเป็น วัน เดือน หรือปี';
    if (c.type === 'days' && condDays(c) > 3650) return 'จำนวนวันต้องไม่เกิน 10 ปี';
    return '';
  }

  /** ข้อความผิดพลาดของทั้งฉบับ บอกว่าข้อไหน · ตรวจทุกข้อรวมข้อที่ปิด · '' = บันทึกได้ */
  function condsError(l) {
    if (!Array.isArray(l)) return 'ยังไม่ได้ใส่เกณฑ์อายุสินค้า'; if (l.length > CMAX) return 'เพิ่มได้ไม่เกิน ' + CMAX + ' เงื่อนไข';
    for (let i = 0; i < l.length; i++) { const e = l[i] && l[i].type === 'wait' ? 'เลือกแบบของเงื่อนไข' : condError(l[i]); if (e) return 'ข้อ ' + (i + 1) + ': ' + e; }
    for (let i = 1; i < l.length; i++) { const j = l.findIndex(c => condSame(c, l[i])); if (j < i) return 'ข้อ ' + (j + 1) + ' กับข้อ ' + (i + 1) + ' เหมือนกัน (' + condText(l[j]) + (condText(l[j]) === condText(l[i]) ? '' : ' = ' + condText(l[i])) + ')'; }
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

  /** กลุ่มที่ย่อเป็น 1 คอลัมน์ได้ = ช่องทางที่ไม่ล็อกของกลุ่มเดียวกันมากกว่า 1 ช่อง → [{id: กลุ่ม, name, pools: [รหัส]}] เรียงตามที่แสดง */
  function foldsOf(pools) { const g = new Map(); for (const p of pools) if (!p.lock && p.group) { if (!g.has(p.group)) g.set(p.group, []); g.get(p.group).push(p.id); } return [...g].filter(x => x[1].length > 1).map(([id, l]) => ({ id, name: GROUP[id] || id, pools: l })); }
  const GROUP = { MT: 'MT อื่น ๆ' };
  /** แบ่ง total ตามน้ำหนัก ปัดเศษแล้วผลรวมเท่า total พอดี (เศษมากได้ก่อน) · น้ำหนักรวม 0 = แบ่งเท่ากัน · ติดลบได้ */
  function share(total, w) { const s = total < 0 ? -1 : 1, t = Math.abs(total), sum = w.reduce((a, v) => a + v, 0), x = w.map(v => t * (sum ? v / sum : 1 / w.length)), o = x.map(v => Math.floor(v + 1e-9)); let left = t - o.reduce((a, v) => a + v, 0); x.map((v, i) => [v - o[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (left > 0 && (!sum || w[i])) { o[i]++; left--; } }); return o.map(v => v * s || 0); }

  /** ctx = {bySku, pools, channels, crit, only711, na(sku, ก้อน) = ช่องทางนี้ไม่ใช้กับ SKU นี้} → {bySku: Map(sku → {lots, bal, ch, pool, grp}), ch: ยอดรวมต่อช่องทาง}
      หลายเงื่อนไข: ทุก SKU ใช้ข้อบนสุดที่เปิดอยู่ ไม่สลับเองตาม SKU หรือตาม Stock */
  const maskOf = (ctx, c, sku, lots, cond, d) => { const o7 = ctx.only711 !== false, na = !!(ctx.na && c.pool && ctx.na(sku, c.pool)); return lots.map(l => !na && !(l.f7 && o7 && !c.own711) && pass(cond, l, d)); };
  /** ส่งได้รวมทุก SKU ของช่องทาง c ถ้าใช้เงื่อนไข cond = เลข ส่งได้ ในภาพรวมเมื่อข้อนั้นเป็นข้อที่ใช้ */
  const condSum = (ctx, c, cond, d) => { let s = 0; for (const [sku, lots] of ctx.bySku) s += sumMask(lots, maskOf(ctx, c, sku, lots, cond, d)); return s; };
  function evaluate(ctx, d) {
    const only711 = ctx.only711 !== false, chs = ctx.channels.map(c => { const k = critAt(ctx.crit, c.id, d); return { c, k, u: usedOf(k) }; }), out = new Map(), tot = {}, can = (c, l) => !(l.f7 && only711 && !c.own711);
    for (const [sku, lots] of ctx.bySku) {
      const r = { sku, lots, bal: lots.reduce((s, l) => s + l.q, 0), ch: {}, pool: {} };
      for (const { c, u } of chs) { if (!u) { r.ch[c.id] = { avail: null }; continue; } const x = r.ch[c.id] = { ok: maskOf(ctx, c, sku, lots, u, d), cond: u }; x.avail = sumMask(lots, x.ok); }
      out.set(sku, r);
    }
    for (const { c, k, u } of chs) { const t = tot[c.id] = { crit: k, avail: null, skus: 0 }; if (!u) continue; t.avail = 0; for (const r of out.values()) { const v = r.ch[c.id].avail; t.avail += v; if (v) t.skus++; } }
    // ก้อน = Lot ที่ผ่านอย่างน้อย 1 ช่องทางย่อย (ไม่บวกซ้ำ) · soon = จำนวนที่จะตกเกณฑ์ใน 30 วัน · take = Lot ที่ใช้ตอนแบ่งของ (ยังไม่ตั้งเกณฑ์ = ทุก Lot ที่ยังไม่หมดอายุ)
    for (const p of ctx.pools) {
      const cs = chs.filter(x => x.c.pool === p.id), subs = cs.filter(x => x.u).map(x => x.c.id), own = cs.some(x => x.c.own711);
      for (const r of out.values()) {
        const L = subs.map(id => r.ch[id]), ok = r.lots.map((l, i) => L.some(x => x.ok[i])), soon = r.lots.reduce((s, l, i) => s + (ok[i] && !L.some(x => x.ok[i] && pass(x.cond, l, d + SOON)) ? l.q : 0), 0);
        r.pool[p.id] = { avail: L.length ? sumMask(r.lots, ok) : null, ok, soon, take: L.length ? ok : r.lots.map(l => l.e > d && can({ own711: own }, l) && !(ctx.na && ctx.na(r.sku, p.id))) };
      }
    }
    // กลุ่ม = Lot ที่ผ่านอย่างน้อย 1 ช่องทางในกลุ่ม นับ Lot ละครั้ง · ช่องทางที่รอเกณฑ์ไม่นับ
    const folds = foldsOf(ctx.pools); for (const r of out.values()) { r.grp = {}; for (const g of folds) { const P = g.pools.map(p => r.pool[p]).filter(x => x.avail != null); r.grp[g.id] = { avail: P.length ? r.lots.reduce((s, l, i) => s + (P.some(x => x.ok[i]) ? l.q : 0), 0) : null }; } }
    return { day: d, bySku: out, ch: tot };
  }

  /* ---------- เกลี่ยตาม Tier (v1.11.35) · สูตรเดียวทั้งระบบ: ระบบเกลี่ย · คอลัมน์ผล · ตรวจผล · ราย Lot · ผลของการแก้เกณฑ์และ Tier ---------- */
  /** tiers = [[{id, want, ok:[bool ต่อ Lot]}]] ไม่เกิน 30 ช่องทางต่อ Tier · lots = [จำนวน] เรียง EXP เก่าก่อน · mode ต่อ Tier: 'ratio' ทุกช่องได้ % ของเป้าเท่ากัน | 'equal' ทุกช่องได้จำนวนเท่ากัน ไม่เกินเป้า
      → {out: {id: ได้}, pick: {id: [จำนวนต่อ Lot]}, left: ของเหลือต่อ Lot} · Tier ก่อนได้ครบก่อน · ไม่มีของที่ให้ได้เหลือทิ้ง · คิดซ้ำได้เท่าเดิม
      cap ดูเฉพาะชุดช่องทางที่ Lot ไม่เท่ากัน (เรื่องอื่นเหมือน Wireframe) จึงเร็วแม้ย้ายทุกช่องทางไปอยู่ Tier เดียว */
  function spread(lots, tiers, mode) {
    const left = lots.slice(), out = {}, pick = {};
    tiers.forEach((T, ti) => {
      const n = T.length, full = T.reduce((m, p, i) => p.want > 0 ? m | 1 << i : m, 0), mask = lots.map((_, l) => left[l] > 0 ? T.reduce((m, p, i) => p.want > 0 && p.ok[l] ? m | 1 << i : m, 0) : 0), kinds = [...new Set(mask)];
      const shut = S => full & ~kinds.reduce((m, k) => k & S ? m : m | k, 0), sets = new Set([shut(0)]); for (let i = 0; i < n; i++) if (full >> i & 1) for (const S of [...sets]) sets.add(shut(S | 1 << i));   // ชุดช่องทางที่รวมกันแล้วรับ Lot ได้ชุดหนึ่ง
      const C = [...sets].filter(S => S).map(S => [S, left.reduce((a, q, l) => mask[l] & S ? a + q : a, 0)]);   // [ชุดช่องทาง, ของที่ชุดนี้รับได้ นับ Lot ละครั้ง]
      const w = T.map(p => p.want <= 0 ? 0 : mode[ti] === 'equal' ? 1 : p.want), x = T.map(() => 0), fix = T.map(p => p.want <= 0);
      while (fix.some(f => !f)) {   // เพิ่มทุกช่องพร้อมกันตามสัดส่วน จนมีช่องที่เต็มหรือของหมด แล้วทำต่อกับช่องที่เหลือ
        let r = Infinity; const tight = new Set(), see = (v, ids) => { if (v < r - 1e-9) { r = v; tight.clear(); } if (v <= r + 1e-9) ids.forEach(i => tight.add(i)); };
        T.forEach((p, i) => { if (!fix[i]) see(p.want / w[i], [i]); });
        for (const [S, cap] of C) { let f = 0, a = 0; const ids = []; for (let i = 0; i < n; i++) if (S >> i & 1) { if (fix[i]) f += x[i]; else { a += w[i]; ids.push(i); } } if (a) see(Math.max(0, (cap - f) / a), ids); }
        T.forEach((p, i) => { if (!fix[i] && tight.has(i)) { x[i] = Math.min(p.want, r * w[i]); fix[i] = true; } });
      }
      const y = x.map(v => Math.floor(v + 1e-6)), fits = z => C.every(([S, cap]) => { let s = 0; for (let i = 0; i < n; i++) if (S >> i & 1) s += z[i]; return s <= cap; }), rest = v => v - Math.floor(v + 1e-6);
      for (let more = true; more;) { more = false; for (const i of T.map((_, i) => i).sort((a, b) => rest(x[b]) - rest(x[a]) || a - b)) if (y[i] < Math.min(T[i].want, Math.ceil(x[i] - 1e-6))) { y[i]++; if (fits(y)) more = true; else y[i]--; } }   // เศษ: แจกทีละ 1 ชิ้น
      // หยิบ Lot: ช่องทางที่รับได้น้อย Lot ก่อน · EXP เก่าก่อน · ติด = สลับ Lot ให้
      const f = T.map(() => left.map(() => 0)), rem = left.slice(), wide = T.map(p => p.ok.filter(Boolean).length), ord = T.map((_, i) => i).sort((a, b) => wide[a] - wide[b] || a - b);
      for (const i of ord) {
        let need = y[i]; for (let l = 0; l < rem.length && need > 0; l++) if (T[i].ok[l] && rem[l] > 0) { const q = Math.min(need, rem[l]); rem[l] -= q; f[i][l] += q; need -= q; }
        while (need > 0) {
          const from = {}, Q = [[i]], seen = new Set([i]); let end = null;
          while (Q.length && end == null) { const [u] = Q.shift(); for (let l = 0; l < rem.length && end == null; l++) if (T[u].ok[l] && !('l' + l in from)) { from['l' + l] = u; if (rem[l] > 0) { end = l; break; } for (let v = 0; v < n; v++) if (f[v][l] > 0 && !seen.has(v)) { seen.add(v); from['c' + v] = l; Q.push([v]); } } }
          if (end == null) throw Error('เกลี่ยไม่ลงตัว'); const path = []; let l = end; for (;;) { const u = from['l' + l]; path.push([u, l]); if (u === i) break; l = from['c' + u]; }
          let q = Math.min(need, rem[end]); for (let k = 0; k < path.length - 1; k++) q = Math.min(q, f[path[k][0]][path[k + 1][1]]); rem[end] -= q; path.forEach(([u, l], k) => { f[u][l] += q; if (k < path.length - 1) f[u][path[k + 1][1]] -= q; }); need -= q;
        }
      }
      T.forEach((p, i) => { out[p.id] = y[i]; pick[p.id] = f[i]; }); rem.forEach((v, l) => left[l] = v);
    });
    return { out, pick, left };
  }
  /** Tier เริ่มต้นของช่องทาง (1–10) · ช่องทางที่เพิ่มใหม่ใช้กฎเดียวกัน */
  const TIERS = 10, tierDef = p => p.id === '7-11' ? 1 : p.id === 'CJ' ? 2 : p.group === 'MT' ? 3 : p.group === 'TT' ? 4 : p.group === 'ECOM' ? 5 : 6, tierOf = p => p.tier || tierDef(p);
  /** [[เลข Tier, [ช่องทาง]]] เรียงจาก Tier 1 · ใน Tier เรียงตามที่ส่งมา (= ลำดับที่แสดง) */
  const tiersOf = pools => { const m = new Map(); for (const p of pools) { const t = tierOf(p); if (!m.has(t)) m.set(t, []); m.get(t).push(p); } return [...m].sort((a, b) => a[0] - b[0]); };
  /** เกลี่ย 1 SKU · r = แถวจาก evaluate · want = {ช่องทาง: เป้า} · split = {Tier: 'equal'} ไม่ระบุ = ตามสัดส่วน · pin = {ช่องทาง: 1} ช่องที่แก้เอง ได้ของก่อนช่องอื่นใน Tier เดียวกัน แต่ไม่แย่ง Tier ก่อนหน้า
      แบ่ง Tier ที่มีช่องแก้เองเสร็จแล้ว หยิบ Lot ใหม่พร้อมกันทั้ง Tier: ตรวจซ้ำด้วยเลขเดียวกันจึงได้คำตอบเดิมเสมอ → {given, picks: {ช่องทาง: [[Lot, จำนวน]]}, left} */
  function allot(r, pools, want, split, pin) {
    let left = r ? r.lots.map(l => l.q) : []; const given = {}, picks = {};
    for (const [t, l] of tiersOf(pools)) {
      const m = split && split[t] === 'equal' ? 'equal' : 'ratio', T = l.map(p => ({ id: p.id, want: Math.max(0, want[p.id] || 0), ok: r && r.pool[p.id] ? r.pool[p.id].take : left.map(() => false) })), own = pin ? T.filter(p => p.id in pin) : [];
      if (own.length && own.length < T.length) { const g = spread(left, [own, T.filter(p => !(p.id in pin))], ['ratio', m]).out; for (const p of T) p.want = g[p.id]; }
      const x = spread(left, [T], [m]); left = x.left; for (const p of T) { given[p.id] = x.out[p.id]; picks[p.id] = x.pick[p.id].map((q, i) => [i, q]).filter(e => e[1]); }
    }
    return { given, picks, left };
  }

  /* ---------- F2 · ตรวจชุดจัดสรร (ฟังก์ชันเดียว ใช้ทั้งหน้าจอและ Import) ---------- */
  const blank = v => v == null || String(v).trim() === '';
  /** ค่าที่พิมพ์ → จำนวนเต็ม หรือ NaN */
  const toNum = v => { if (typeof v === 'number') return Number.isInteger(v) ? v : NaN; const s = String(v).replace(/[,\s]/g, '').replace('\u2212', '-'); return /^-?\d+$/.test(s) ? +s : NaN; };
  /** ค่าในช่อง ใหม่ · ว่าง = 0 */
  const useVal = v => blank(v) ? 0 : toNum(v);

  /** r = แถวจาก evaluate (หรือ null ถ้าไม่มี Lot) · rem = {ก้อน: ปัจจุบัน} · nw = {ก้อน: ใหม่} เฉพาะช่องที่แก้ · แบ่ง Lot ตาม Tier ด้วยสูตรเดียวกับที่ระบบเกลี่ย (allot) · split = วิธีแบ่งใน Tier
      ก้อน.wait = ช่องทางยังไม่ตั้งเกณฑ์อายุสินค้า: ใส่ Quota ได้ ตอนแบ่งถือว่ารับของที่ยังไม่หมดอายุได้ทุก Lot แต่ไม่นับเป็นขาด (อยู่ใน wait แยกต่างหาก · n = ส่วนที่เกินของที่มี)
      ช่องที่ไม่อยู่ใน nw = เท่าปัจจุบัน (ติดลบได้ แต่ตอนแบ่ง Lot คิดเป็น 0) · val = เลขจริงของช่อง · want = เลขที่ใช้แบ่ง Lot · cut = ก้อน 🔒 ที่ถูกลด · over = เกินของที่มีรวมทุกช่อง */
  function checkSku(r, pools, rem, nw, split) {
    nw = nw || {}; const bal = r ? r.bal : 0, avail = {}, want = {}, val = {}, bad = [], changed = [], cut = [];
    for (const p of pools) {
      const x = r && r.pool[p.id], left = rem[p.id] || 0, u = p.id in nw ? useVal(nw[p.id]) : left; avail[p.id] = x ? x.avail || 0 : 0;
      if (Number.isNaN(u)) bad.push({ pool: p.id, why: 'nan' });
      else if (u !== left) { if (u < 0) bad.push({ pool: p.id, why: 'neg' }); else { changed.push(p.id); if (p.lock && u < left) cut.push(p.id); } }
      val[p.id] = Number.isNaN(u) || (u < 0 && u !== left) ? 0 : u; want[p.id] = Math.max(0, val[p.id]);
    }
    const a = allot(r, pools, want, split), short = [], wait = []; let over = 0;
    for (const p of pools) { const n = want[p.id] - a.given[p.id]; over += n; if (p.wait || (r && r.pool[p.id].avail == null)) { if (want[p.id] > 0) wait.push({ pool: p.id, n }); } else if (n > 0) short.push({ pool: p.id, n, why: want[p.id] > bal ? 'stock' : want[p.id] > avail[p.id] ? 'age' : 'lot' }); }
    return { st: bad.length ? 'bad' : !changed.length ? 'same' : short.length ? 'short' : 'ok', bad, changed, cut, short, wait, over, val, want, given: a.given, picks: a.picks, avail, tot: pools.reduce((s, p) => s + val[p.id], 0) };
  }

  const fmt = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  /** สาเหตุที่ขาด ดูตามลำดับนี้: ช่องทางยังไม่ตั้งเกณฑ์ → ขอมากกว่า Balance ของ SKU → อายุไม่ผ่าน → ของที่รับได้ถูกแบ่งให้ช่องทางอื่นแล้ว (Tier ก่อนหน้า หรือ Tier เดียวกัน) */
  const WHY = { wait: 'รอเกณฑ์', stock: 'ของไม่พอ', age: 'อายุไม่ผ่าน', lot: 'Lot ถูกใช้ไปแล้ว' };
  const shortText = (s, nm) => s.why === 'wait' ? '⚠ ' + nm(s.pool) + ' รอเกณฑ์' : '⚠ ' + nm(s.pool) + ' ขาด ' + fmt(s.n) + (WHY[s.why] ? ' · ' + WHY[s.why] : '');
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
  const docType = (type, doc) => { const m = /(SO|IV|TS|CN|ST)/i.exec(String(type || '')) || /^\W*(SO|IV|TS|CN|ST)/i.exec(String(doc || '')); return m ? m[1].toUpperCase() : ''; };

  /** lines = [{doc, line, date, type, ch, sku, qty, status, ref, pc?, pn?}] · map = {ช่องทาง TRCLOUD: ช่องทาง Quota | '-'}
      opt.who(line) = ช่องทางจากชื่อคู่ค้า ใช้เมื่อช่องทางใน TRCLOUD ไม่ละเอียดพอ · opt.sale(ช่องทาง, วันที่เอกสาร) = แบบขาย ณ วันนั้น
      ฝากขาย (consign): SO / ST หักเต็มจำนวน ณ วันที่ส่ง (SO กับ ST ที่อ้างกัน = ของชุดเดียว นับครั้งเดียว) · IV และ CN = ยอดขายจริงตอนวางบิล ไม่หักและไม่คืน · TS ของแถมหักตามเดิม
      อื่น ๆ: SO ที่ออก IV แล้วนับที่ IV ครั้งเดียว (ดูจาก IV ที่อ้าง SO หรือสถานะ SO) · CN คืนยอด · ST ไม่นับ
      ยกเลิกไม่นับ · บอกช่องทางไม่ได้ = พักไว้ ไม่เดา
      ผล = ยอดสะสมทุกวันที่ (ไม่แยกเดือน) · each(date, ก้อน, sku, จำนวน, บรรทัด) = ขอดูทีละบรรทัด · only(sku) = ก้อนของ SKU เฉพาะช่องทาง (ขายผ่านช่องทางไหนก็หักก้อนนี้ก้อนเดียว) */
  function usageAgg(lines, map, alias, each, only, opt) {
    const used = {}, pend = {}, parked = [], inv = {}, so = {}, stat = { lines: 0, cancel: 0, so: 0, none: 0, st: 0, con: 0 }, sale = (opt && opt.sale) || (() => null), who = (opt && opt.who) || (() => ''), act = [], add = (o, k, q) => { o[k] = (o[k] || 0) + q; };
    const sent = {}; for (const l of lines) if (l.type === 'SO' || l.type === 'ST') sent[l.doc] = l.date;   // ใบวางบิลใช้แบบขาย ณ วันที่ส่งของ จึงไม่หักซ้ำหรือหายตอนเปลี่ยนแบบขาย
    for (const l of lines) {
      stat.lines++; if (CANCEL.test(l.status || '')) { stat.cancel++; continue; } const sku = resolveSku(l.sku, alias).sku, pool = (only && only(sku)) || map[normCh(l.ch)] || who(l) || '', con = !!pool && pool !== '-' && sale(pool, ((l.type === 'IV' || l.type === 'CN') && sent[l.ref]) || l.date) === 'consign', q = Math.abs(l.qty);
      act.push([l, sku, pool, con]); if (l.ref && !con && (l.type === 'IV' || l.type === 'TS')) add(inv, l.ref + '|' + l.sku, q); if (l.type === 'SO') { add(so, l.doc + '|' + l.sku, q); if (l.ref) add(so, l.ref + '|' + l.sku, q); }
    }
    for (const [l, sku, pool, con] of act) {
      let q = Math.abs(l.qty), wait = WAITSHIP.test(l.status || '');
      if (con) {
        if (l.type === 'IV' || l.type === 'CN') { stat.con++; continue; }
        if (l.type === 'ST') for (const k of [l.ref + '|' + l.sku, l.doc + '|' + l.sku]) { const x = Math.min(q, so[k] || 0); q -= x; if (x) so[k] -= x; } if (!q) { stat.so++; continue; }
      } else {
        if (l.type === 'ST' && (pool || !(normCh(l.ch) || l.pn || l.pc))) { stat.st++; continue; }
        if (l.type === 'SO') {
          if (INVOICED.test(l.status || '')) q = 0;
          else { const k = l.doc + '|' + l.sku, x = Math.min(q, inv[k] || 0); q -= x; if (x) inv[k] -= x; }
          if (!q) { stat.so++; continue; }
          wait = true;
        }
        if (l.type === 'CN') { q = -q; wait = false; }
      }
      if (pool === '-') { stat.none++; continue; }
      if (!pool) { parked.push(Object.assign({}, l, { net: q })); continue; }
      const put = o => add(o[pool] || (o[pool] = {}), sku, q);
      put(used); if (wait) put(pend); if (each) each(l.date, pool, sku, q, l);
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
  /** สภาพที่ตั้งให้ Zone ได้โดยไม่ต้องเพิ่ม (แก้ชื่อและลบไม่ได้) · CONDMAX = เพิ่มเองได้กี่อัน · CONDLEN = ชื่อยาวได้กี่ตัว */
  const ZONE_COND = ['ok', 'tester', 'dead', 'back'], CONDMAX = 20, CONDLEN = 30;
  /** รายการสภาพทั้งหมด = ของระบบ + ที่เพิ่มเอง own[{id, name}] ต่อท้ายก่อน "ยังไม่ระบุสภาพ" → {keys, th} */
  const condList = own => { const l = own || []; return { keys: [...COND.slice(0, -1), ...l.map(x => x.id), 'none'], th: { ...COND_TH, ...Object.fromEntries(l.map(x => [x.id, [x.name, 'เพิ่มเอง']])) } }; };
  const AGE_TH = { a730: ['≥ 730 วัน', '≥ 2 ปี'], a365: ['365–729 วัน', '1–2 ปี'], a180: ['180–364 วัน', '6–12 เดือน'], a90: ['90–179 วัน', '3–6 เดือน'], a30: ['30–89 วัน', '1–3 เดือน'], a0: ['≤ 29 วัน', 'ใกล้ / หมดอายุ'], na: ['ไม่ระบุ', 'ไม่มีวันหมดอายุ'] };
  /** อายุที่เหลือ (EXP − วันของชุดข้อมูล) → ช่วง · หมดอายุแล้ว = ≤ 29 วัน · ไม่มี EXP = ไม่ระบุ */
  const ageKey = left => left == null ? 'na' : left >= 730 ? 'a730' : left >= 365 ? 'a365' : left >= 180 ? 'a180' : left >= 90 ? 'a90' : left >= 30 ? 'a30' : 'a0';
  /** สภาพเริ่มต้นของ Zone จากชื่อ (ใช้เมื่อคนยังไม่ตั้ง และ Portal ไม่ส่งมา) · '' = ยังไม่ระบุ */
  const zoneCond = z => /^CL/i.test(z) ? 'back' : /^DA/i.test(z) ? 'dead' : /^TT/i.test(z) ? 'tester' : /^(A|C|DM|P|WH)/i.test(z) ? 'ok' : '';
  /** สภาพของของ 1 แถว จาก SKU + สภาพของ Zone · เข้าข้อแรกที่ตรง · สินค้าเสีย รอส่งกลับ และสภาพที่เพิ่มเอง = ทั้ง Zone ไม่ดูท้าย SKU */
  const condOf = (item, zc) => zc && zc !== 'ok' && zc !== 'tester' ? zc : zc === 'tester' || /TESTER$/i.test(item) ? 'tester' : zc === 'ok' ? (/-B$/i.test(item) ? 'b' : /-C$/i.test(item) ? 'c' : 'ok') : 'none';
  /** 16152-B · 16152-C → แถวของ 16152 */
  const baseSku = item => String(item).replace(/-[BC]$/i, '');

  /* ---------- Barcode · เป็นข้อความเสมอ ---------- */
  /** ค่าจากไฟล์ → ตัวเลขเต็มหลัก · Excel เก็บเป็นตัวเลขได้ · ข้อความ 8.85E+12 เลขท้ายหายไปแล้ว ใช้ไม่ได้ = '' */
  const toBar = v => { if (typeof v === 'number') return Number.isFinite(v) && v > 0 ? BigInt(Math.round(v)).toString() : ''; const s = String(v == null ? '' : v).replace(/[\s\-]/g, '').replace(/\.0+$/, ''); return /e\+?\d+$/i.test(s) && /^\d/.test(s) ? '' : s; };
  /** ชื่อที่ขึ้นต้นด้วยเลข 13 หลัก → เลขนั้น */
  const barIn = name => (/^\s*(\d{13})(?!\d)/.exec(String(name || '')) || [])[1] || '';
  /** ตัด Barcode ของตัวเองออกจากหน้าชื่อ */
  const cutBar = (name, bc) => { const s = String(name || '').trim(); return bc && s.startsWith(bc) ? s.slice(bc.length).replace(/^[\s\-–:·|/]+/, '') || s : s; };
  const tight = s => String(s == null ? '' : s).toLowerCase().replace(/[\s\-]/g, '');
  /** ค้นหา SKU / ชื่อ / Series / Barcode · เทียบแบบตัดช่องว่างและขีดด้วย · q ว่าง = ผ่าน */
  const find = (r, q) => { const t = String(q || '').trim().toLowerCase(), k = tight(t); return !t || (r.sku + ' ' + r.name + ' ' + (r.series || '')).toLowerCase().includes(t) || (!!k && (tight(r.bc).includes(k) || tight(r.sku).includes(k) || tight(r.name).includes(k))); };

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
  const VIEWS = { stock: { need: ['item', 'location', 'mfg', 'exp', 'qty'], d: ['mfg', 'exp'] }, zone: { need: ['location'], d: [] }, usage: { need: ['doc', 'date', 'type', 'ch', 'sku', 'qty', 'status'], d: ['date'] }, product: { need: ['sku', 'name'], d: [] }, partner: { need: ['contact_id', 'name', 'organization', 'contact_type', 'department'], d: [] } };
  const isDay = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(dn(v)), pctOf = (a, b) => b ? (a - b) / b * 100 : 0;
  function rowBad(kind, r) {
    if (kind === 'zone') return r.location ? '' : 'Location ว่าง'; if (kind === 'partner') return String(r.contact_id == null ? '' : r.contact_id).trim() ? '' : 'ID ว่าง'; if (!String((kind === 'stock' ? r.item : r.sku) || '').trim()) return 'SKU ว่าง'; if (kind === 'product') return ''; if (kind === 'usage' && !r.doc) return 'ไม่มีเลขเอกสาร';
    if (typeof r.qty !== 'number' || !isFinite(r.qty)) return 'จำนวนไม่ใช่ตัวเลข'; if (r.qty < 0 && !(kind === 'usage' && /CN/i.test(r.type || r.doc))) return 'จำนวนติดลบ';
    for (const c of VIEWS[kind].d) if (r[c] != null && r[c] !== '' && !isDay(r[c])) return 'วันที่ไม่ถูกต้อง'; return kind === 'usage' && !r.date ? 'วันที่ไม่ถูกต้อง' : '';
  }
  /** ตรวจ Batch ก่อนใช้ · view = {cols, count, rows} · prev = {n, qty} ของชุดที่ใช้อยู่ (null = ชุดแรก) → {res:'ok'|'hold'|'bad', why, rows: เฉพาะแถวที่ใช้ได้, bad, n, qty, diff} */
  function syncCheck(kind, view, prev, c) {
    const no = why => ({ res: 'bad', why, rows: [], bad: [], n: (view.rows || []).length, qty: 0, diff: 0 }), V = VIEWS[kind], miss = V.need.filter(x => !view.cols.includes(x)); if (miss.length) return no('คอลัมน์หาย: ' + miss.join(' · '));
    const all = view.rows, n = all.length; if (!n) return no('ไม่มีแถวข้อมูล'); if (view.count !== n) return no('Batch ไม่ครบ: ได้ ' + fmt(n) + ' จาก ' + fmt(view.count) + ' แถว');
    for (const x of V.d) { const v = all.filter(r => r[x] != null && r[x] !== ''); if (v.length && v.filter(r => !isDay(r[x])).length > v.length / 2) return no('ชนิดข้อมูลของคอลัมน์ ' + x + ' ไม่ใช่วันที่'); }
    const bad = [], rows = []; let qty = 0; all.forEach((r, i) => { const w = rowBad(kind, r); if (w) bad.push({ row: i + 1, key: r.item || r.doc || r.sku || r.location || r.contact_id || '', why: w }); else { rows.push(r); qty += r.qty || 0; } });
    if (bad.length > n * c.bad / 100) return { ...no('แถวเสีย ' + fmt(bad.length) + ' แถว (' + (bad.length / n * 100).toFixed(1) + '%) เกิน ' + c.bad + '%'), bad };
    const dn1 = prev ? pctOf(n, prev.n) : 0, byN = /^(zone|product|partner)$/.test(kind), dq = prev && !byN ? pctOf(qty, prev.qty) : 0, w = Math.abs(dn1) >= Math.abs(dq) ? [kind === 'product' ? 'จำนวน SKU ' : kind === 'partner' ? 'จำนวนคู่ค้า' : 'จำนวนแถว', dn1] : ['ยอดรวม', dq], out = { res: 'ok', why: '', rows, bad, n, qty, diff: byN ? dn1 : dq };
    if (Math.abs(w[1]) > c.jump) { out.res = 'hold'; out.why = w[0] + (w[1] > 0 ? 'เพิ่มขึ้น ' : 'ลดลง ') + Math.abs(w[1]).toFixed(0) + '%'; } return out;
  }

  /* ---------- สินค้า: ชื่อ Series · ราคาปลีก · รูป (หน้าจอและ Server ใช้กฎเดียวกัน) ---------- */
  /** ชื่อซ้ำ = เทียบแบบไม่สนตัวพิมพ์และช่องว่าง (Lip Tint = lip  tint) */
  const cleanName = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim(), nameKey = s => cleanName(s).toLowerCase().replace(/ /g, '');
  /** Barcode ที่กรอก = ตัวเลข 8–14 หลัก · ไม่ครบ / Excel ตัดเลขท้าย = '' */
  const barOk = v => { const s = toBar(v); return /^\d{8,14}$/.test(s) ? s : ''; };
  /** ราคาจากช่องกรอก / ไฟล์ → จำนวน หรือ NaN · priceBad = เหตุผลที่ใช้ไม่ได้ ('' = ใช้ได้) */
  const toPrice = v => typeof v === 'number' ? v : /^\d{1,3}(,\d{3})*(\.\d+)?$|^\d*\.?\d+$/.test(String(v == null ? '' : v).trim()) ? +String(v).trim().replace(/,/g, '') : NaN;
  const priceBad = v => { const p = toPrice(v); return !Number.isFinite(p) ? 'ราคา "' + String(v).trim().slice(0, 20) + '" ไม่ใช่ตัวเลข' : p <= 0 ? 'ราคาต้องมากกว่า 0' : p > 99999999 ? 'ราคาสูงเกินไป' : Math.abs(p * 100 - Math.round(p * 100)) > 1e-6 ? 'ราคาใส่ทศนิยมได้ 2 ตำแหน่ง' : ''; };
  /** ราคาแต่ละช่วง [{v, from}] เรียงตามวันเริ่ม · priceAt = ช่วงล่าสุดที่เริ่มแล้ว ณ day · priceNext = ช่วงที่รอเริ่ม */
  const priceAt = (l, day) => (l || []).filter(x => x.from <= day).pop() || null, priceNext = (l, day) => (l || []).find(x => x.from > day) || null;
  /** รูปสินค้า: ชนิดดูจากเนื้อไฟล์ ไม่ใช่นามสกุล · head = 16 ไบต์แรก */
  const IMG = { max: 5 * 1024 * 1024, full: 1000, thumb: 160 }, imgType = h => { const at = (i, ...b) => b.every((x, j) => h[i + j] === x); return at(0, 0xFF, 0xD8, 0xFF) ? 'image/jpeg' : at(0, 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A) ? 'image/png' : at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50) ? 'image/webp' : ''; };
  const imgBad = (size, head) => !imgType(head) ? 'ไม่ใช่รูป JPG PNG WebP' : size > IMG.max ? 'ไฟล์ใหญ่เกิน 5 MB' : '';

  /* ---------- คู่ค้า: จัดกลุ่มลูกค้าจากชื่อ บริษัท และ Type เดิม (หน้าจอและ Server ใช้กฎเดียวกัน) ---------- */
  /** ชื่อแบบไม่สนตัวพิมพ์ ช่องว่าง ขีด จุด วงเล็บ */
  const nk = s => String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9\u0e00-\u0e7f]+/g, '');
  /** ชื่อขึ้นต้นด้วยคำนี้ไหม (ไม่หาคำกลางชื่อ) · คำไม่เกิน 3 ตัว (cj · diy) ตัวถัดไปต้องไม่ใช่ตัวอักษร · คำที่จบด้วยเลข (7-11) ตัวถัดไปต้องไม่ใช่เลข */
  function starts(name, word) {
    const w = nk(word), s = String(name == null ? '' : name).toLowerCase(); let i = 0, j = 0; if (!w) return false;
    for (; j < w.length; i++) { if (i >= s.length) return false; if (!/[a-z0-9\u0e00-\u0e7f]/.test(s[i])) continue; if (s[i] !== w[j]) return false; j++; }
    const nx = s[i] || ''; return !(w.length <= 3 && /[a-z\u0e00-\u0e7f]/.test(nx)) && !(/\d$/.test(w) && /\d/.test(nx));
  }
  /** ชื่อบริษัทที่ตัดคำนำหน้า คำลงท้าย สาขา และเลขสาขาออก · orgKey = ใช้เทียบว่าเป็นบริษัทเดียวกัน */
  const orgName = s => cleanName(String(s == null ? '' : s).replace(/\(?\s*(?:สาขา|สำนักงานใหญ่)[^)]*\)?/g, ' ').replace(/\(?\s*มหาชน\s*\)?|บริษัท|บจก\.?|บมจ\.?|หจก\.?|ห้างหุ้นส่วน(?:จำกัด|สามัญ)?|จำกัด|\b(?:co|ltd|pcl)\b\.?,?|\b(?:limited|company|public)\b/gi, ' ').replace(/\(?\b[A-Za-z]{0,2}\d{3,6}\b\)?/g, ' ').replace(/^[\s,.()-]+|[\s,.()-]+$/g, '')), orgKey = s => nk(orgName(s));
  /** รหัสสาขาจากชื่อ: EVEANDBOY_00104 … → 00104 · BEAUTRIUM_ST015 → ST015 */
  const branchOf = s => { const t = String(s == null ? '' : s), m = /_\s*([A-Za-z]{0,3}\d{2,6})(?![A-Za-z0-9])/.exec(t) || /(?:^|[\s(#-])([A-Za-z]{1,3}\d{3,5}|\d{4,5})(?![A-Za-z0-9])/.exec(t); return m ? m[1].toUpperCase() : ''; };
  /** กลุ่มที่ชื่อขึ้นต้นด้วยคำของกลุ่ม · ตรงหลายคำ = ใช้คำที่ยาวสุด · ใช้ทั้งจัดกลุ่มคู่ค้าและอ่านชื่อคู่ค้าในเอกสาร · groups = [{id, names: [{n, pre}]}] เฉพาะคำที่ pre */
  function namer(groups) {
    const W = groups.flatMap(g => g.names.filter(x => x.pre).map(x => [nk(x.n), g.id])).filter(x => x[0]).sort((a, b) => b[0].length - a[0].length), seen = new Map();
    return name => { const s = String(name == null ? '' : name); if (!s) return ''; let v = seen.get(s); if (v === undefined) { const k = nk(s), h = W.find(x => k.startsWith(x[0]) && starts(s, x[0])); seen.set(s, v = h ? h[1] : ''); } return v; };
  }
  /** ข้อ 3–6 จาก Type เดิมและแผนกใน TRCLOUD → [กลุ่มของระบบ, ข้อ] · ไฟล์ Export เขียน normal / supplier หน้าจอ TRCLOUD เขียน ลูกค้า / ผู้ขาย */
  function trGroup(p) {
    const t = cleanName(p.tt).toLowerCase(), d = nk(p.dep), norm = t === 'normal' || t === 'ลูกค้า';
    if (/^traditional\s*trade/.test(t) || (norm && d === 'traditionaltrade')) return ['tt', 3]; if (/^export/.test(t) || d === 'export') return ['export', 4];
    if (t === 'supplier' || t === 'ผู้ขาย') return ['vendor', 5]; return norm && (d === 'ecom' || d === 'website') ? ['ecom', 6] : ['', 0];
  }
  /** จัดกลุ่มให้คู่ค้า ids · all = [[id, {name, org, tt, dep, g}]] ทั้งหมด → Map(id → [กลุ่ม, ข้อ]) · ['', 0] = รอจัดกลุ่ม
      1 ชื่อขึ้นต้นด้วยคำของกลุ่ม · 2 บริษัทเดียวกับกลุ่มที่มีคู่ค้าบริษัทนี้แล้ว 3 รายขึ้นไป และทุกรายอยู่กลุ่มเดียวกัน · 3–6 Type เดิม */
  function groupPartners(all, groups, ids) {
    const word = namer(groups), sys = {}, out = new Map(), cnt = new Map(), todo = new Set(ids), left = [], rest = [], late = []; for (const g of groups) if (g.sys) sys[g.sys] = g.id;
    const add = (p, g) => { const k = g ? orgKey(p.org) : ''; if (k.length < 3) return; let m = cnt.get(k); if (!m) cnt.set(k, m = new Map()); m.set(g, (m.get(g) || 0) + 1); }, org = p => { const m = cnt.get(orgKey(p.org)); if (!m || m.size !== 1) return ''; const [g, c] = [...m][0]; return c >= 3 ? g : ''; };
    for (const [id, p] of all) { if (!todo.has(id)) { add(p, p.g); continue; } const g = word(p.name); if (g) { out.set(id, [g, 1]); add(p, g); } else left.push([id, p]); }
    for (const x of left) { const g = org(x[1]), t = trGroup(x[1]); if (g) out.set(x[0], [g, 2]); else if (sys[t[0]]) { out.set(x[0], [sys[t[0]], t[1]]); late.push([x[1], sys[t[0]]]); } else rest.push(x); }
    for (const x of late) add(...x); for (const [id, p] of rest) { const g = org(p); out.set(id, g ? [g, 2] : ['', 0]); } return out;
  }
  /** คำขึ้นต้นที่ชื่อเหล่านี้มีร่วมกัน (ตัดที่ขอบคำ ไม่เอาคำว่าสาขาและเลข) · สั้นกว่า 3 ตัว = '' */
  function commonWord(names) {
    let s = cleanName(names[0]); for (const x of names.slice(1)) { const t = cleanName(x); let i = 0; while (i < s.length && i < t.length && s[i].toLowerCase() === t[i].toLowerCase()) i++; if (i < s.length || i < t.length) while (i && !/[\s_(\-./]/.test(s[i] || ' ')) i--; s = s.slice(0, i); }
    s = s.split(/_|\(|สาขา|\s-\s/)[0].replace(/[\s\d.\-]+$/, '').trim(); return nk(s).length >= 3 ? s : '';
  }

  /* ---------- ผู้ใช้และสิทธิ์ (v1.11.33) ---------- */
  /** สิทธิ์ 12 ข้อ จัดเป็น 4 กลุ่ม [กลุ่ม, [[รหัส, ชื่อ, คำอธิบาย]]] · RIGHT[รหัส] = {t, d, g} */
  const RIGHTG = [['Quota', [['set', 'จัดสรร Quota', 'ตาม Sales In และปรับจากปัจจุบัน'], ['lock', 'แก้ช่องทาง 🔒', 'ลด Quota ของ 7-11 และ CJ'], ['approve', 'อนุมัติ', 'อนุมัติ Quota และ Sales Planning · อนุมัติของตัวเองไม่ได้']]], ['Sales Planning', [['plan', 'แก้แผนขาย', 'แก้ Sales In และเป้า Sales Out']]], ['จัดการข้อมูล', [['crit', 'เกณฑ์อายุสินค้า', 'แก้เกณฑ์อายุสินค้าตามสัญญา'], ['alias', 'ข้อมูลสินค้า', 'Series ราคา รูป'], ['map', 'ลูกค้าและช่องทาง', 'จัดกลุ่มลูกค้า แบบขาย Type'], ['stock', 'Sync Stock', 'Sync และนำเข้าไฟล์สำรอง'], ['usage', 'Sync ยอดใช้ไป', 'Sync และนำเข้าไฟล์สำรอง'], ['zones', 'Zone และสภาพ', 'เลือก Zone ที่นับเข้า Quota']]], ['ระบบ', [['note', 'รับแจ้งเมื่อ Quota ถูกแก้', 'ของช่องทางที่ดูแล'], ['admin', 'ผู้ใช้และสิทธิ์', 'จัดการหน้านี้']]]], RIGHT = Object.fromEntries(RIGHTG.flatMap(([g, l]) => l.map(([k, t, d]) => [k, { t, d, g }])));
  /** ชื่อหรืออีเมลที่ดูเป็นบัญชีกลาง (ใช้หลายคน) = เตือนก่อนบันทึก */
  const SHARED = 'admin|administrator|account|accounting|accounts|info|contact|sales|sale|office|support|service|hr|it|finance|marketing|marcom|warehouse|stock|order|orders|purchase|noreply|no-reply|team|user|test|center|central'.split('|'), sharedAcc = (name, mail) => { const m = String(mail || '').split('@')[0].toLowerCase().replace(/[\d._-]+$/, ''), t = cleanName(name).toLowerCase(); return (!!mail && SHARED.includes(m) && !/^user\d+$/.test(String(mail).split('@')[0].toLowerCase())) || /แอดมิน|บัญชีกลาง|ส่วนกลาง|กลาง$|^(ฝ่าย|แผนก|ทีม|บัญชี)/.test(t) || t.split(/[\s@._-]+/).some(w => SHARED.includes(w)); };
  /** ช่วงมอบหมายแทน 'YYYY-MM-DD' นับรวมวันแรกและวันสุดท้าย ไม่เกิน 90 วัน · was = วันเริ่มเดิม (แก้ช่วงที่เริ่มไปแล้วได้) → '' = ใช้ได้ */
  const TERM = 90, isoOk = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '') && !Number.isNaN(dn(v)), termBad = (a, b, today, was) => !isoOk(a) || !isoOk(b) ? 'ใส่วันเริ่มและวันสิ้นสุด' : b < a ? 'วันสิ้นสุดต้องไม่ก่อนวันเริ่ม' : a < today && a !== was ? 'เริ่มก่อนวันนี้ไม่ได้' : b < today ? 'วันสิ้นสุดผ่านไปแล้ว' : dn(b) - dn(a) + 1 > TERM ? 'มอบหมายแทนได้ไม่เกิน ' + TERM + ' วัน (เลือกไว้ ' + (dn(b) - dn(a) + 1) + ' วัน)' : '';

  /** ชื่อขั้นของการจัดสรร ใช้ทั้งแถบขั้นตอนและตารางรายการจัดสรร */
  const STEPS = { month: ['แบบ', 'ตรวจที่ระบบเกลี่ย', 'ส่งอนุมัติ'], mid: ['แบบ', 'เลือกวิธี', 'ใส่ Quota ใหม่', 'ตรวจผล', 'ส่งอนุมัติ'] };

  const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

  return { STEPS, DAY, YEAR, MONTH, SOON, UNIT, GROUP, CANCEL, isDay, foldsOf, share, dn, iso, addMonth, condDays, pass, condText, critText, critSame, condError, condsError, condSame, condsOf, usedNo, usedOf, condSt, CST, CMAX, condSum, critAt, resolveSku, buildLots, better, evaluate, spread, allot, TIERS, tierDef, tierOf, tiersOf, blank, toNum, useVal, checkSku, checkText, checkSig, shortText, WHY, fmt, normCh, docType, usageAgg, quotaAt, quotaSet, fromMonths, MON, COND, AGE, COND_TH, AGE_TH, ZONE_COND, CONDMAX, CONDLEN, condList, ageKey, zoneCond, condOf, baseSku, toBar, barIn, cutBar, find, SYNC, rounds, lastRound, nextRound, missed, VIEWS, syncCheck, cleanName, nameKey, barOk, toPrice, priceBad, priceAt, priceNext, IMG, imgType, imgBad, nk, starts, orgName, orgKey, branchOf, namer, trGroup, groupPartners, commonWord, RIGHTG, RIGHT, sharedAcc, TERM, termBad };
});
