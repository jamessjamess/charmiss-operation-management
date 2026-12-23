/* api.js — จุดเดียวที่อ่าน / เขียนข้อมูลของหน้า การจัดการ Quota (v1.11.27)
   <html data-mode="mock">  ข้อมูลจำลองในเบราว์เซอร์นี้ (IndexedDB) — กฎและสิทธิ์ตรวจในไฟล์นี้เหมือน Server
   <html data-mode="live" data-api="/api">  เรียก Server ของ Dev ด้วยเส้นและ JSON เดียวกัน (ดู README)
   ทุกเส้นผ่าน api.call(method, path, body) · ผิดพลาด = throw ApiError {status, code, message, data} */
(function (root) {
  'use strict';
  const R = root.QRules, cfg = document.documentElement.dataset, MODE = cfg.mode === 'live' ? 'live' : 'mock';
  class ApiError extends Error { constructor(status, message, code, data) { super(message); this.status = status; this.code = code || ''; this.data = data || null; } }
  const fail = (status, message, code, data) => { throw new ApiError(status, message, code, data); };

  /* ================================================================ live */
  async function live(method, path, body) {
    const r = await fetch((cfg.api || '/api') + path, { method, credentials: 'include', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
    let j = null; try { j = await r.json(); } catch (e) { /* ไม่มีเนื้อหา */ }
    if (!r.ok) fail(r.status, (j && j.message) || 'เรียกข้อมูลไม่สำเร็จ (' + r.status + ')', j && j.code, j && j.data);
    return j;
  }

  /* ================================================================ mock — ข้อมูลตั้งต้น */
  /* นาฬิกาเดียวของไฟล์นี้ · วันที่ทดสอบใช้ได้เฉพาะโหมดจำลอง · clockAt ใช้ตอนสร้างประวัติของข้อมูลตัวอย่างเท่านั้น */
  let testDay = '', clockAt = 0; try { testDay = (MODE === 'mock' && sessionStorage.getItem('quota-live:today')) || ''; } catch (e) { /* โหมดส่วนตัว */ }
  const BKK = t => new Date(t + 7 * 36e5).toISOString(), now = () => clockAt || (testDay ? Date.parse(testDay + 'T' + BKK(Date.now()).slice(11, 23) + '+07:00') : Date.now());
  const todayISO = () => BKK(now()).slice(0, 10), today = () => R.dn(todayISO());
  const POOLS = [['7-11', '7-11', 1], ['CJ', 'CJ', 1], ['MT', 'MT อื่น ๆ', 0], ['TT', 'TT', 0], ['ECOM', 'ECOM', 0], ['KOL', 'KOL', 0]].map((x, i) => ({ id: x[0], name: x[1], order: i + 1, lock: !!x[2] }));
  const CHANNELS = [['7-Eleven', '7-11'], ['CJ', 'CJ'], ['Konvy', 'MT'], ['Lotus', 'MT'], ['Watsons', 'MT'], ['Beautrium', 'MT'], ['Eveandboy', 'MT'], ['Tsuruha', 'MT'], ['Multy', 'MT'], ['DIY', 'MT'], ['TT', 'TT'], ['Ecom', 'ECOM'], ['KOL', 'KOL', 'KOL & Affiliate'], ['Tofu', null]].map(x => ({ id: x[0], name: x[2] || x[0], pool: x[1], own711: x[1] === '7-11' }));
  const ALL = POOLS.map(p => p.id), MTP = ['7-11', 'CJ', 'MT'];
  /* สิทธิ์: set สร้างชุด · approve อนุมัติ · lock ปรับก้อน 🔒 · crit แก้เกณฑ์ · stock / usage นำเข้า · zones · alias · map จับคู่ช่องทาง TRCLOUD · note รับแจ้งเมื่อก้อนของตัวเองถูกแก้ · admin ตั้งสิทธิ์และลำดับก้อน */
  const RIGHTS = ['set', 'approve', 'lock', 'crit', 'stock', 'usage', 'zones', 'alias', 'map', 'note', 'admin'];
  const ROLES = [['Dev', 'Root Admin', ALL, 'set crit stock usage zones alias map admin'], ['CEO Office', 'CEO', ALL, 'approve'], ['CEO Office', 'Sales Director', ALL, 'set approve lock crit'], ['Account', 'Account', ALL, 'usage map'], ['Account', 'Account Manager', ALL, 'usage map'], ['Admin', 'Admin Officer', ALL, 'set crit stock usage zones alias map'],
    ['MT', 'Admin MT', MTP, ''], ['MT', 'KAE MT', MTP, ''], ['MT', 'Sales MT', MTP, ''], ['MT', 'Sales MT Manager', MTP, 'set note'], ['TT', 'Admin TT', ['TT'], ''], ['TT', 'Sales TT', ['TT'], ''], ['TT', 'Sales TT Manager', ['TT'], 'set note'], ['Ecom', 'Admin ECOM', ['ECOM'], ''], ['Ecom', 'Sales ECOM', ['ECOM'], ''], ['Ecom', 'ECOM Manager', ['ECOM'], 'set note'],
    ['KOL', 'KOL', ['KOL'], 'set'], ['Marcom', 'Marcom', ['KOL'], 'set note'], ['Warehouse', 'Warehouse', ALL, 'stock'], ['Warehouse', 'Warehouse Manager', ALL, 'stock zones']]
    .map(x => ({ id: x[1], team: x[0], pools: x[2].slice(), can: x[3].split(' ').filter(Boolean) }));
  const BLOCKED = ['AM7', 'CL-', 'DA-', 'DT-', 'EVE', 'EX-', 'IV-', 'TF-', 'TN-'];
  const USAGE_MAP = { '7-11': ['7-11', '7-eleven', '7 eleven', 'เซเว่น'], CJ: ['cj', 'cj more', 'cj express'], MT: ['mt', 'konvy', 'lotus', "lotus's", 'watsons', 'beautrium', 'eveandboy', 'tsuruha', 'multy', 'diy'], TT: ['tt', 'tt dealer', 'ตัวแทนจำหน่าย'], ECOM: ['ecom', 'shopee', 'lazada', 'tiktok', 'tiktok shop', 'line shopping', 'website'], KOL: ['kol', 'affiliate', 'kol & affiliate', 'marcom'], '-': ['other', 'export', 'tofu'] };
  /* เกณฑ์สมมติ ใช้เมื่อไม่มี local/defaults.js (เช่นบน GitHub Pages) — ไม่ใช่เกณฑ์ในสัญญา */
  const SAMPLE_CRIT = { '7-Eleven': { type: 'days', mode: 'made', value: 300, unit: 'day' }, CJ: { type: 'pct', value: 65 }, Konvy: { type: 'pct', value: 50 }, Lotus: { type: 'pct', value: 50 }, Watsons: { type: 'pct', value: 50 }, Beautrium: { type: 'pct', value: 50 }, Eveandboy: { type: 'days', mode: 'left', value: 300, unit: 'day' }, Tsuruha: { type: 'days', mode: 'left', value: 300, unit: 'day' }, Tofu: { type: 'days', mode: 'left', value: 300, unit: 'day' }, TT: { type: 'days', mode: 'left', value: 400, unit: 'day' }, Ecom: { type: 'days', mode: 'left', value: 120, unit: 'day' }, KOL: { type: 'none' }, Multy: { type: 'wait' }, DIY: { type: 'wait' } };
  const VER = 5, AHEAD = 30;   // AHEAD = จัดสรรล่วงหน้าได้กี่วัน
  const KINDS = ['Lip Tint', 'Cushion', 'Eyeliner', 'Blush', 'Brow Pencil', 'Setting Powder'], NOSER = [11, 23];   // Series ของข้อมูลตัวอย่าง: 6 กลุ่ม · เว้นว่าง 2 SKU
  const sampleSeries = () => Object.fromEntries(Array.from({ length: 30 }, (x, i) => [String(91001 + i), { s: NOSER.includes(i) ? '' : KINDS[i % 6], sub: '' }]));

  function seed() {
    const loc = root.QL_LOCAL || null, T = today(), cy = todayISO().slice(0, 7); let s = 20261223; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const asOf = Math.min(now() - 6e4, R.lastRound(now() - 5 * 6e4, R.SYNC) + 2 * 6e4);   // ข้อมูลของรอบล่าสุดที่ผ่านแล้ว
    const st = { v: VER, rev: 1, sample: !loc, pools: POOLS.map(p => ({ ...p })), channels: CHANNELS.map(c => ({ ...c })), roles: ROLES.map(r => ({ ...r, pools: r.pools.slice(), can: r.can.slice() })), cfg: { only711: true, sync: { ...R.SYNC } }, products: {}, series: sampleSeries(), seriesInfo: null, alias: {}, zones: {}, batches: [], crit: [], overrides: [], quota: {}, base: {}, snaps: [], notes: [], plan: {}, planInfo: {}, tick: '', usage: [], usageInfo: null, usageMap: {}, sets: [], audit: [], seq: 1, cond: { Z01: 'ok', Z02: 'ok', Z03: 'ok' }, ...SYNC0() };
    for (const z of BLOCKED) st.zones[z] = false; for (const z of ['Z01', 'Z02', 'Z03', ...(loc ? loc.zones : [])]) st.zones[z] = true;
    for (const p in USAGE_MAP) for (const t of USAGE_MAP[p]) st.usageMap[t] = p;
    const cr = loc ? loc.crit : SAMPLE_CRIT; for (const c of CHANNELS) st.crit.push({ id: 'c' + st.seq++, ch: c.id, ver: 1, from: '2026-01-01', a: { ...cr[c.id] }, b: null, pick: 'sku', contract: '', note: 'ค่าเริ่มต้น', by: 'ระบบ', at: Date.parse('2026-01-01T00:00:00+07:00') });
    const rows = [], items = [];
    for (let i = 0; i < 30; i++) {
      const sku = String(91001 + i), life = i % 5 === 2 ? 730 : 1095, k = ri(2, 4), scale = ri(2, 9); st.products[sku] = 'สินค้าตัวอย่าง ' + KINDS[i % 6] + ' ' + String(Math.floor(i / 6) + 1).padStart(2, '0');
      let tot = 0; for (let j = 0; j < k; j++) {
        const age = i === 11 ? life + ri(5, 60) : i % 9 === 4 ? ri(320, Math.min(life - 60, 700)) : [ri(15, 150), ri(180, 340), ri(360, 560), ri(580, 860)][j], q = scale * ri(120, 520), m = T - age;
        rows.push([sku, ['Z01', 'Z02', 'Z03'][ri(0, 2)], m, m + life - 1, q]); tot += q;
      }
      if (i % 10 === 3) { const code = String(8000001 + i); st.alias[code] = { sku, name: st.products[sku] + ' (รหัส 7-11)' }; rows.push([code, 'Z01', T - ri(20, 90), T + 1000, scale * 90]); }
      if (i % 8 === 6) rows.push([sku, 'Z02', null, null, ri(20, 200)]);
      if (i % 6 === 1) rows.push([sku, 'DA-', T - 200, T + 800, ri(20, 300)]);
      items.push([sku, tot, i]);
    }
    /* ของใน Zone ที่ไม่นับเข้า Quota ให้แท็บ Stock เห็นครบทุกสภาพ · ไม่เปลี่ยน Balance */
    for (const z of ['C90', 'TT9']) st.zones[z] = false; st.products['91001-TESTER'] = st.products['91001'] + ' TESTER'; st.series['91001-TESTER'] = { s: KINDS[0], sub: '' };
    rows.push(['91005-B', 'C90', T - 700, T + 394, 320], ['91009-C', 'C90', T - 1010, T + 84, 145], ['91022-B', 'DA-', T - 900, T + 194, 60], ['91001-TESTER', 'TT9', T - 300, T + 794, 210], ['91003', 'CL-', T - 1000, T + 45, 480], ['91016', 'CL-', T - 1080, T + 14, 96], ['91030', 'DT-', T - 400, T + 694, 130], ['8000041', 'C90', T - 60, T + 1034, 75]);
    st.seriesInfo = { at: asOf + 6e4, by: 'ระบบ', file: 'ข้อมูลตัวอย่าง' };
    /* 4 รอบก่อนหน้า: ของเดิมค่อย ๆ ลดลง · รอบล่าสุด = ชุดที่ใช้อยู่ */
    const sc = st.cfg.sync, rs = R.rounds(asOf - 3 * 864e5, asOf, sc).slice(-5); rs.forEach((t, k) => { const back = rs.length - 1 - k, l = back ? rows.map((r, i) => [r[0], r[1], r[2], r[3], r[4] + ((i + k) % 3 === 0 && r[3] != null ? Math.round(r[4] * .012 * back) : 0)]) : rows; useStock(st, SYS, { id: 'WMS-' + stampOf(back ? t + 12e4 : asOf), asOf: back ? t + 12e4 : asOf, at: (back ? t + 12e4 : asOf) + 6e4, src: 'portal', rows: l, names: {}, n: l.length }); });
    /* Quota ตัวอย่าง: จัดสรรแล้ว 3 ครั้ง (22 · 15 · 7 วันก่อน) มีเอกสารใช้ไประหว่างแต่ละครั้ง + ชุดรออนุมัติ 1 ชุด */
    const share = [.08, .07, .2, .12, .16, .04], near = v => Math.max(0, Math.round(v / 10) * 10), q0 = {}, pickQ = (f, on) => { const o = {}; for (const [k, , i] of items) if (q0[k] && on(i)) { o[k] = {}; for (const p of ALL) o[k][p] = near(q0[k][p] * f(i)); } return o; };
    for (const [k, tot, i] of items) if (i !== 17 && i !== 26) { q0[k] = {}; POOLS.forEach((p, j) => { q0[k][p.id] = near(tot * share[j] * (i % 7 === 5 ? 2.1 : .7 + rnd() * .6)); }); }
    const names = { '7-11': ['7-11'], CJ: ['CJ'], MT: ['Konvy', 'Lotus', 'Watsons', 'Eveandboy'], TT: ['TT'], ECOM: ['Shopee', 'Lazada', 'TikTok Shop'], KOL: ['Affiliate'] }; let n = 0;
    const docs = (a, b) => { for (let j = 0; j < 20; j++) { n++; const p = ALL[ri(0, 5)], ch = n === 23 ? 'Pop-up Event' : names[p][ri(0, names[p].length - 1)], type = n % 9 === 0 ? 'SO' : n % 13 === 0 ? 'CN' : n % 5 === 0 ? 'TS' : 'IV', day = R.iso(ri(a, b)), doc = type + day.slice(2, 7).replace('-', '') + String(n).padStart(4, '0');
      for (let l = 1, L = ri(1, 3); l <= L; l++) { const k = items[ri(0, 29)][0], q = Math.max(5, Math.round(((q0[k] || {})[p] || 100) * (.05 + rnd() * .2))); st.usage.push({ doc, line: l, date: day, type, ch, sku: k, qty: q, status: n % 17 === 0 ? 'ยกเลิก' : type === 'SO' ? 'รอส่ง' : 'สำเร็จ', ref: '' }); } } };
    const clock = (ms, fn) => { clockAt = ms; cache = null; try { return fn(); } finally { clockAt = 0; cache = null; } }, tm = (d, h) => Date.parse(R.iso(d) + 'T' + h + ':00+07:00');
    const send = (ms, by, vals) => clock(ms, () => { const u = asUser(st, by), x = newSet(st, u, todayISO()); for (const k in vals) x.lines[k] = { nw: { ...vals[k] }, ed: {} }; x.method = 'sys'; x.step = 5; x.status = 'submitted'; x.submittedAt = now(); signAll(st, x); mark(x, u, 'ส่งขออนุมัติ', Object.keys(vals).length + ' SKU'); return x; });
    const give = (d, vals) => { const x = send(tm(d, '09:40'), 'Admin Officer', vals); clock(tm(d, '10:15'), () => approveNow(st, x, asUser(st, 'Sales Director'))); };
    give(T - 22, pickQ(i => .9 + (i % 4) * .1, () => true)); docs(T - 21, T - 16); give(T - 15, pickQ(() => 1.1, i => i % 3 === 0)); docs(T - 14, T - 8); give(T - 7, pickQ(() => 1, () => true)); docs(T - 6, T - 1); st.notes = [];
    { const u = st.usage, a = Math.min(now() - 3e4, asOf + 18e4); st.usage = []; useUsage(st, SYS, { id: 'TRC-' + stampOf(a), asOf: a, at: a + 3e4, src: 'portal', lines: u, note: 'เอกสารตัวอย่าง 60 ใบ' }); st.usagePrev = null; }
    send(Math.min(tm(T, '09:20'), now() - 36e5), 'Sales MT Manager', Object.fromEntries([2, 9, 16].map(i => [items[i][0], { MT: near(q0[items[i][0]].MT * .8) }])));
    for (let m = 1; m <= 3; m++) { const P = st.plan[R.addMonth(cy, m)] = {}; for (const p of ALL) { P[p] = {}; for (const [k, tot, i] of items) if (i % 10 !== 4) P[p][k] = q0[k] ? near(q0[k][p] * (i % 7 === 5 ? .48 : i % 8 === 1 ? 1.35 : .95 + rnd() * .1)) : near(tot * .03); } }
    for (const m in st.plan) st.planInfo[m] = { at: asOf + 18e4, by: 'ระบบ', file: 'แผนตัวอย่าง 3 เดือน' }; st.last = lastOf(st); st.tick = slot(st); cache = null; return st;
  }
  /** B4 · ข้อมูลรุ่นแยกรอบเดือน (v1 · v2) → จัดสรร ณ วันที่: คงเหลือของเดือนปัจจุบัน = ยอดเปิด · ชุดที่อนุมัติแล้ว = รายการย้อนหลัง · ชุดร่าง = ชุดร่าง */
  function upgrade(o) {
    const t = todayISO(), x = R.fromMonths(o.quota || {}, o.usage, o.usageMap, o.alias, t.slice(0, 7), o.cfg.carry !== false); cache = null;
    Object.assign(o, { v: 3, quota: x.quota, base: x.base, snaps: [], notes: [], tick: t, plan: Object.fromEntries(Object.entries(o.plan || {}).filter(e => e[0].length === 7)), planInfo: o.planInfo || null, cfg: { only711: o.cfg.only711 !== false } }); for (const k of ['done', 'temp']) delete o[k];
    for (const r of o.roles) { const d = ROLES.find(y => y.id === r.id), m = r.can.includes('confirm') || (d && d.can.includes('note')); r.can = r.can.filter(c => RIGHTS.includes(c)); if (m && !r.can.includes('admin') && !r.can.includes('note')) r.can.push('note'); }
    for (const s of o.sets) {
      const start = s.cycle ? s.cycle + (s.cycle.length === 7 ? '-01' : '') : t, later = start > t ? start : t, ks = () => Object.keys(s.lines); s.log ||= []; s.seen ||= {}; s.edNo ||= 0; s.only ||= null; s.exp = s.imp = null; s.back = s.back && s.only ? s.back : null; s.savedAt ||= s.at; s.start = 'rem'; s.month = null; for (const k of ks()) { const l = s.lines[k]; l.ed ||= Object.fromEntries(Object.keys(l.nw).map(p => [p, 1])); if (l.reason === 'ของเข้าในรอบ') l.reason = 'ของกำลังเข้า'; }
      if (s.by === 'ระบบ') { for (const k of ks()) if (s.status === 'draft' && !Object.keys(s.lines[k].ed).length) delete s.lines[k]; s.by = (s.log.filter(l => l.by !== 'ระบบ').pop() || { by: 'Admin Officer' }).by; }
      if (s.status === 'confirm') s.status = 'submitted'; if (!['draft', 'submitted', 'approved'].includes(s.status) || !ks().length) s.status = 'discarded';
      s.asOf = s.status === 'approved' ? (start > t ? start : BKK(s.decidedAt).slice(0, 10)) : later; if (s.status === 'draft') { s.step = Math.max(s.only ? 3 : 2, Math.min(4, s.step || 3)); s.method ||= 'sys'; } if (s.status === 'submitted') signAll(o, s);
      if (s.status === 'approved') s.effectiveAt = start > t ? null : s.decidedAt; for (const k of ['cycle', 'kind', 'conf', 'src', 'ship', 'noPlan']) delete s[k];
    }
    const pools = poolsOf(o).map(p => p.id); for (const s of o.sets.filter(y => y.status === 'approved' && y.effectiveAt).sort((a, b) => a.decidedAt - b.decidedAt)) o.snaps.push({ id: s.id, asOf: s.asOf, at: s.decidedAt, by: s.by, part: true, pools, chs: [], rows: Object.keys(s.snap || {}).sort().map(k => [k, null, pools.map(p => { const y = s.snap[k][p]; return y ? [null, y.rem1, 0, y.rem1, 0] : null; }), [], []]) });
    takeSnap(o, { id: 'open', asOf: t, by: 'ระบบ' }, today(), now()); log(o, { id: 'ระบบ' }, 'แปลงข้อมูล', 'จัดสรร ณ วันที่', 'รอบเดือน', 'คงเหลือเท่าเดิม'); cache = null; return o;
  }
  /** v3 → v4: เพิ่ม Series ต่อ SKU · ชุดร่าง = ทุก SKU เก็บเฉพาะช่องที่แก้ (ช่องที่เคยเว้นว่าง = ไม่เปลี่ยนเหมือนเดิม) · Quota ชุดที่ส่งแล้ว และประวัติไม่ถูกแตะ */
  function up4(o) {
    o.v = 4; o.series ||= {}; o.seriesInfo ||= null; if (!Object.keys(o.series).length && String(o.products['91001'] || '').startsWith('สินค้าตัวอย่าง ')) { o.series = sampleSeries(); o.seriesInfo = { at: now(), by: 'ระบบ', file: 'ข้อมูลตัวอย่าง' }; }
    for (const s of o.sets) { delete s.pick; delete s.sel; for (const k in s.lines) { const l = s.lines[k]; l.ed ||= {}; for (const p in l.nw) if (R.blank(l.nw[p])) delete l.nw[p]; if (s.status === 'draft') tidy(s, k); } } cache = null; return o;
  }

  /** v4 → v5: Sync จาก Portal แทนการนำเข้าไฟล์ · Stock · Quota · ยอดใช้ไป · Zone ที่ขายได้ · คู่รหัส 7-11 ใช้ค่าเดิมทุกตัว (เพิ่มเฉพาะสภาพของ Zone และประวัติรอบ) */
  function up5(o) {
    const im = o.imports || [], ui = o.usageInfo, un = im.filter(x => x.kind === 'D6' && x.undo).pop(), file = im.filter(x => x.kind === 'D1' || x.kind === 'D6').slice(-30), sample = String(o.products['91001'] || '').startsWith('สินค้าตัวอย่าง '), src = f => String(f || '').startsWith('ข้อมูลตัวอย่าง') ? 'portal' : 'file';
    Object.assign(o, { v: VER, cond: sample ? { Z01: 'ok', Z02: 'ok', Z03: 'ok' } : {}, ...SYNC0() }); o.cfg.sync = { ...R.SYNC };
    for (const b of o.batches) { b.src = src(b.file); b.n = (file.find(x => x.batch === b.id) || {}).rows || b.rows.length; if (b.id !== o.active) pack(b); }
    const end = d => Date.parse(d + 'T23:59:59+07:00'), info = x => x && { ...x, id: 'u' + o.seq++, src: src(x.file), asOf: typeof x.asOf === 'string' ? Math.min(end(x.asOf), x.at || Infinity) : x.asOf || x.at }; o.usageInfo = info(ui);
    if (un) { const s = new Set(un.undo.docs); o.usagePrev = { lines: JSON.stringify(o.usage.filter(l => !s.has(l.doc)).concat(un.undo.old)), info: info(un.undo.info) }; }
    o.runs = file.map(x => ({ id: 'r' + o.seq++, data: x.kind, src: src(x.file), file: x.file, by: x.by, start: x.at, end: x.at, asOf: x.kind === 'D1' ? (o.batches.find(b => b.id === x.batch) || {}).asOf || x.at : x.at, res: 'ok', rows: x.rows, why: '', note: x.note || '' })); const pi = o.planInfo || null; o.planInfo = {}; if (pi) for (const m in o.plan) o.planInfo[m] = pi;
    delete o.imports; o.last = lastOf(o); o.tick = ''; cache = null; return o;
  }

  /* ================================================================ mock — ที่เก็บ (1 การแก้ = 1 Transaction: สำเร็จทั้งหมด หรือไม่เปลี่ยนเลย) */
  let mem = null, idb = null, memOnly = false;
  const rq = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  async function openDb() { if (idb || memOnly) return; try { const r = indexedDB.open('quota-live', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); idb = await rq(r); } catch (e) { memOnly = true; } }
  async function read() {
    await openDb(); if (memOnly) return mem ||= seed();
    const s = idb.transaction('kv').objectStore('kv'), rev = await rq(s.get('rev')); if (mem && mem.rev === rev) return mem;
    const st = rev ? await rq(idb.transaction('kv').objectStore('kv').get('state')) : null; if (st && st.v === VER) return mem = st;
    if (st) { const old = structuredClone(st), was = st.rev, x = up5(st.v === 4 ? st : up4(st.v === 3 ? st : upgrade(st))); x.rev++; if (await save(x, old, was)) return mem = x; return read(); }   // เก็บข้อมูลก่อนแปลงไว้ที่ before-v3 (รุ่นแยกรอบเดือน) · before-v4 · before-v5
    mem = seed(); await save(mem); return mem;
  }
  /** was = rev ที่อ่านมา · มีหน้าอื่น (Quota / ข้อมูล Quota) เขียนไปก่อนแล้ว = ไม่บันทึกทับ คืน false ให้อ่านใหม่แล้วทำซ้ำ */
  async function save(st, old, was) {
    if (memOnly) return true; const t = idb.transaction('kv', 'readwrite'), s = t.objectStore('kv'); if (was !== undefined && await rq(s.get('rev')) !== was) { t.abort(); return false; }
    if (old) s.put(old, old.v < 3 ? 'before-v3' : 'before-v' + (old.v + 1)); s.put(st, 'state'); s.put(st.rev, 'rev'); await new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); }); return true;
  }
  let chain = Promise.resolve();
  function write(fn, light) {
    return chain = chain.catch(() => 0).then(async () => {
      for (let i = 0; ; i++) { let st = await read(); const was = st.rev; if (memOnly) st = structuredClone(st); try { const out = fn(st); st.rev++; if (light && cache) Object.assign(cache, { st, rev: st.rev }); else cache = null; if (await save(st, null, was)) { mem = st; return out; } mem = null; cache = null; if (i > 5) fail(409, 'ข้อมูลถูกแก้พร้อมกัน กรุณาลองใหม่', 'stale'); } catch (e) { if (!memOnly) mem = null; cache = null; throw e; } }
    });
  }

  /* ---------- ตัวช่วยคำนวณ (แคชตาม rev) ---------- */
  let cache = null;
  const poolsOf = st => st.pools.slice().sort((a, b) => a.order - b.order);
  function model(st) {
    if (cache && cache.rev === st.rev && cache.st === st) return cache;
    const b = st.batches.find(x => x.id === st.active), L = R.buildLots(b ? rowsOf(b) : [], st.zones, st.alias), U = R.usageAgg(st.usage, st.usageMap, st.alias);
    return cache = { st, rev: st.rev, batch: b, L, U, ev: new Map() };
  }
  const evCtx = (st, crit) => ({ bySku: model(st).L.bySku, pools: poolsOf(st), channels: st.channels, crit: crit || st.crit, overrides: st.overrides, only711: st.cfg.only711 });
  function evalDay(st, d) { const m = model(st); if (!m.ev.has(d)) { if (m.ev.size > 8) m.ev.clear(); m.ev.set(d, R.evaluate(evCtx(st), d)); } return m.ev.get(d); }
  const quotaOf = (st, pool, sku) => R.quotaAt(st.quota, model(st).U.used, st.base, pool, sku);
  const nameOf = (st, sku) => st.products[sku] || (st.alias[sku] || {}).name || (Object.values(st.alias).find(a => a.sku === sku) || {}).name || (st.series[sku] || {}).name || (R.baseSku(sku) !== sku ? nameOf(st, R.baseSku(sku)) : sku);
  /** Series จาก Product Master เท่านั้น ไม่เดาจากชื่อ · รหัส 7-11 ใช้ของ SKU หลัก · ไม่มี = '' (ไม่ระบุ Series) */
  const seriesOf = (st, sku) => { const k = (st.alias[sku] || {}).sku || sku; return (st.series[k] || st.series[R.baseSku(k)] || {}).s || ''; };
  const known = (st, sku) => sku in st.products || model(st).L.bySku.has(sku) || model(st).L.noexp.has(sku);
  const poolName = st => id => (st.pools.find(p => p.id === id) || { name: id }).name;
  /** SKU ที่ต้องแสดง = มี Lot ที่ตรวจอายุได้ หรือยังมี Quota คงเหลือ (หมดทั้งสองอย่าง = ไม่แสดง) */
  function skusOf(st) { const U = model(st).U.used, s = new Set(model(st).L.bySku.keys()); for (const { id: p } of st.pools) for (const k of new Set([...Object.keys(st.quota[p] || {}), ...Object.keys(U[p] || {})])) if (((st.quota[p] || {})[k] || 0) !== ((U[p] || {})[k] || 0)) s.add(k); return [...s].sort(); }
  const remOf = (st, sku, pools) => { const o = {}; for (const p of pools) o[p.id] = quotaOf(st, p.id, sku).rem; return o; };

  /* ---------- ผู้ใช้ + สิทธิ์ ---------- */
  let userId = 'Admin Officer'; try { userId = sessionStorage.getItem('quota-live:user') || userId; } catch (e) { /* โหมดส่วนตัว */ }
  /** อีก iframe ของหน้าเดียวกันอาจเปลี่ยน Role หรือวันที่ทดสอบไปแล้ว */
  function session() { try { userId = sessionStorage.getItem('quota-live:user') || userId; const d = sessionStorage.getItem('quota-live:today') || ''; if (d !== testDay) { testDay = d; cache = null; } } catch (e) { /* โหมดส่วนตัว */ } }
  const userOf = st => asUser(st, userId);
  function asUser(st, id) { const r = st.roles.find(x => x.id === id) || st.roles[0]; return { id: r.id, name: r.id, role: r.id, team: r.team, pools: r.pools, can: r.can, all: st.pools.every(p => r.pools.includes(p.id)) }; }
  /** เห็นเมนู ข้อมูล Quota = จัดการข้อมูลได้อย่างน้อย 1 อย่าง */
  const seesData = u => ['stock', 'usage', 'zones', 'alias', 'map', 'admin'].some(r => u.can.includes(r)) || (u.can.includes('set') && u.all), needData = u => seesData(u) || fail(403, 'บัญชีนี้ไม่มีสิทธิ์จัดการข้อมูล', 'forbidden');
  const need = (u, right, msg) => u.can.includes(right) || fail(403, msg || 'บัญชีนี้ไม่มีสิทธิ์ทำรายการนี้', 'forbidden');
  const visPools = (st, u) => poolsOf(st).filter(p => u.pools.includes(p.id));
  const visCh = (st, u) => st.channels.filter(c => c.pool ? u.pools.includes(c.pool) : u.all);
  const log = (st, u, act, ref, from, to) => { st.audit.push({ at: now(), by: u.id, act, ref, from: from == null ? '' : from, to: to == null ? '' : to }); if (st.audit.length > 20000) st.audit.splice(0, st.audit.length - 20000); };
  const dayOf = v => { if (!v) return today(); if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(R.dn(v))) fail(400, 'วันส่งไม่ถูกต้อง'); return R.dn(v); };
  /* ================================================================ mock — เส้น API */
  const GET = {}, POST = {}, PUT = {}, DEL = {};

  GET['/me'] = (st, u) => {
    const mine = draftsOf(st, u)[0];
    return { user: { id: u.id, name: u.name, role: u.role, team: u.team }, all: u.all, can: u.can, pools: visPools(st, u), channels: visCh(st, u), now: now(), today: todayISO(), testDay, mock: true, sample: st.sample, memOnly, roles: st.roles.map(r => ({ id: r.id, team: r.team })),
      todo: st.sets.filter(s => (s.status === 'submitted' && u.can.includes('approve') && s.by !== u.id) || (s.status === 'draft' && s.back && s.by === u.id)).length, notes: st.notes.filter(x => x.to === u.id && !x.seen).map(x => ({ set: x.set, pools: x.pools })), draft: mine ? { id: mine.id, no: mine.no, step: mine.step, n: editedN(st, mine), lose: loseN(st, u), asOf: mine.asOf, savedAt: mine.savedAt, exp: !!mine.exp } : null, ver: verOf(st), late: lateOf(st), data: seesData(u) ? badge(st) : null, portal: st.portal };
  };

  /* ---------- ครั้งที่จัดสรรแล้ว (ตัวเลือก จัดสรร ณ) ---------- */
  const dText = (d, y) => +d.slice(8) + ' ' + R.MON[+d.slice(5, 7) - 1] + (y ? ' ' + d.slice(0, 4) : '');
  /** ใหม่สุดก่อน · วันเดียวกันหลายครั้ง = 16 ธ.ค. 2026 (2) */
  function allocs(st) { const c = {}; return st.snaps.map((s, i) => { const k = c[s.asOf] = (c[s.asOf] || 0) + 1; return { id: s.id, asOf: s.asOf, text: dText(s.asOf, 1) + (k > 1 ? ' (' + k + ')' : ''), at: s.at, by: s.by, n: s.rows.length, latest: i === st.snaps.length - 1 }; }).reverse(); }
  GET['/allocations'] = st => ({ list: allocs(st) });
  /** บันทึกภาพรวมทุก SKU ตอนอนุมัติมีผล · แถว = [sku, balance, ก้อน:[ส่งได้, อนุมัติ, ใช้ไป, คงเหลือ, ใกล้ตกเกณฑ์], ส่งได้ต่อช่องทาง, ขาด:[[ก้อน, จำนวน, สาเหตุ]]] */
  function takeSnap(st, s, d, at) {
    const pools = poolsOf(st), ev = evalDay(st, d), b = model(st).batch;
    st.snaps.push({ id: s.id, asOf: s.asOf, at, by: s.by, stock: b ? b.asOf : null, usage: st.usageInfo ? st.usageInfo.asOf : null, pools: pools.map(p => p.id), chs: st.channels.map(c => c.id), rows: skusOf(st).map(k => { const r = ev.bySku.get(k) || null, c = R.checkSku(r, pools, remOf(st, k, pools), {}); return [k, r ? r.bal : 0, pools.map(p => { const x = quotaOf(st, p.id, k), a = r ? r.pool[p.id] : null; return [a ? a.avail : 0, x.app, x.used, x.rem, a ? a.soon : 0]; }), st.channels.map(ch => r ? r.ch[ch.id].avail : ev.ch[ch.id].avail == null ? null : 0), c.short.map(y => [y.pool, y.n, y.why])]; }) });
    if (st.snaps.length > 120) st.snaps.splice(0, st.snaps.length - 120);
  }

  /** ธงของแถว (ชิป + ผล) จากก้อนที่ผู้ใช้เห็น · ใช้ทั้งล่าสุดและย้อนหลัง */
  function flags(row, vis) {
    const f = { over: false, noq: true, lock: false, soon: 0, none: row.bal > 0 && !Object.values(row.ch).some(v => v > 0) }; row.rem = 0;
    for (const p of vis) { const x = row.pools[p.id]; row.rem += x.rem; if (x.rem > 0) f.noq = false; if (x.avail != null ? x.rem > x.avail : x.rem > 0 && !row.part) f.over = true; if (x.soon) f.soon += x.soon; if (p.lock && row.short.some(s => s.pool === p.id)) f.lock = true; } row.flag = f; return row;
  }
  function totals(rows, vis) { const t = {}; for (const p of vis) { t[p.id] = { avail: 0, rem: 0, app: 0, used: 0, short: 0, wait: rows.every(r => r.pools[p.id].avail == null) }; for (const r of rows) { const x = r.pools[p.id], o = t[p.id]; o.avail += x.avail || 0; o.rem += x.rem; o.app += x.app; o.used += x.used; if (r.short.some(s => s.pool === p.id)) o.short++; } } return t; }
  /** as_of = รหัสครั้งที่จัดสรร หรือ latest · ครั้งก่อน = อ่านอย่างเดียว ตัวเลขตามที่บันทึกตอนอนุมัติ */
  GET['/quota'] = (st, u, q) => {
    const L = allocs(st), a = q.as_of && q.as_of !== 'latest' ? L.find(x => x.id === q.as_of) || fail(404, 'ไม่พบการจัดสรรครั้งนี้') : L[0] || null, m = model(st), vis = visPools(st, u), chs = visCh(st, u), src = { stock: srcOf(st, 'D1'), usage: srcOf(st, 'D6') };
    if (a && !a.latest) {
      const s = st.snaps.find(x => x.id === a.id), ix = s.pools, cx = s.chs, rows = s.rows.map(([k, bal, P, C, sh]) => { const r = { sku: k, name: nameOf(st, k), series: seriesOf(st, k), bal, part: !!s.part, noexp: 0, pend: 0, pools: {}, ch: {}, pick: {}, short: sh.filter(y => u.pools.includes(y[0])).map(y => ({ pool: y[0], n: y[1], why: y[2] || '' })) }; for (const p of vis) { const z = P[ix.indexOf(p.id)], y = z || [null, 0, 0, 0, 0]; r.pools[p.id] = { avail: y[0], app: y[1], used: y[2], rem: y[3], soon: y[4], na: !z }; } for (const c of chs) { const i = cx.indexOf(c.id); if (i >= 0) r.ch[c.id] = C[i]; } return flags(r, vis); }).filter(r => !s.part || u.all || vis.some(p => r.pools[p.id].rem));
      return { asOf: a, latest: false, part: !!s.part, ship: s.asOf, rows, tot: totals(rows, vis), ch: {}, bal: rows.reduce((x, r) => x + (r.bal || 0), 0), noexp: [], parked: null, ...src };
    }
    const d = dayOf(q.ship_date), ev = evalDay(st, d), pools = poolsOf(st), ch = {};
    const rows = skusOf(st).map(sku => {
      const r = ev.bySku.get(sku) || null, c = R.checkSku(r, pools, remOf(st, sku, pools), {}), row = { sku, name: nameOf(st, sku), series: seriesOf(st, sku), bal: r ? r.bal : 0, noexp: m.L.noexp.get(sku) || 0, pend: 0, pools: {}, ch: {}, pick: {}, short: c.short.filter(y => u.pools.includes(y.pool)) };
      for (const p of vis) { const x = quotaOf(st, p.id, sku), v = r ? r.pool[p.id] : null; row.pools[p.id] = { avail: v ? v.avail : 0, soon: v ? v.soon : 0, app: x.app, used: x.used, rem: x.rem, given: c.given[p.id] }; row.pend += (m.U.pend[p.id] || {})[sku] || 0; }
      for (const k of chs) { const x = r && r.ch[k.id]; row.ch[k.id] = x ? x.avail : (ev.ch[k.id].avail == null ? null : 0); if (x && x.by) row.pick[k.id] = { use: x.use, by: x.by, a: x.a, b: x.b, reason: x.reason || '' }; }
      return flags(row, vis);
    });
    for (const k of chs) ch[k.id] = { avail: ev.ch[k.id].avail, skus: ev.ch[k.id].skus };
    const nx = [...m.L.noexp].filter(x => x[1] > 0).map(([sku, qty]) => ({ sku, name: nameOf(st, sku), qty })).sort((x, y) => y.qty - x.qty);
    return { asOf: a, latest: true, part: false, ship: R.iso(d), rows, tot: totals(rows, vis), ch, bal: m.L.sum.ok, noexp: nx, parked: u.all ? { n: m.U.parked.length, qty: m.U.parked.reduce((x, l) => x + l.net, 0) } : null, ...src };
  };

  GET['/lots'] = (st, u, q) => {
    const d = dayOf(q.ship_date), ev = evalDay(st, d), r = ev.bySku.get(q.sku), vis = visPools(st, u), chs = visCh(st, u), pools = poolsOf(st), c = R.checkSku(r || null, pools, remOf(st, q.sku, pools), {});
    return { sku: q.sku, noexp: model(st).L.noexp.get(q.sku) || 0, lots: r ? lotRows(r, d, vis, chs, c) : [] };
  };
  /** Lot 1 แถว + ช่องทางที่รับได้ + จัดให้ก้อนที่ผู้ใช้เห็น */
  const lotRows = (r, d, vis, chs, c) => r.lots.map((l, i) => ({ mfg: R.iso(l.m), exp: R.iso(l.e), left: l.e - d, full: l.e - l.m, qty: l.q, f7: l.f7, ch: chs.filter(k => r.ch[k.id].avail != null && r.ch[k.id].ok[i]).map(k => k.id), ok: vis.filter(p => r.pool[p.id].ok[i]).map(p => p.id), give: Object.fromEntries(vis.map(p => [p.id, (c.picks[p.id].find(x => x[0] === i) || [0, 0])[1]])) }));

  /* ---------- เกณฑ์อายุ ---------- */
  const critOut = (st, k) => k && { id: k.id, ver: k.ver, from: k.from, text: R.critText(k), a: k.a, b: k.b, pick: k.pick, contract: k.contract, note: k.note, by: k.by, at: k.at, cancelled: k.cancelled || null };
  GET['/criteria'] = (st, u, q) => {
    const d = dayOf(q.ship_date), ev = evalDay(st, d), t0 = today();
    return { ship: R.iso(d), channels: visCh(st, u).map(c => {
      const all = st.crit.filter(k => k.ch === c.id).sort((a, b) => b.ver - a.ver), cur = R.critAt(st.crit, c.id, d), t = ev.ch[c.id];
      const next = all.filter(k => !k.cancelled && R.dn(k.from) > d).sort((a, b) => a.from < b.from ? -1 : 1)[0];
      return { id: c.id, name: c.name, pool: c.pool, avail: t.avail, cur: critOut(st, cur), next: critOut(st, next), hist: all.map(k => ({ ...critOut(st, k), future: !k.cancelled && R.dn(k.from) > t0, active: cur === k })), dual: t.crit && t.crit.b ? { a: t.a, b: t.b, best: t.best, rec: t.rec, use: t.use, manual: t.manual ? { reason: t.manual.reason, by: t.manual.by } : null, own: st.overrides.filter(o => o.ch === c.id && o.crit === t.crit.id && o.sku !== '*').length } : null };
    }) };
  };
  function critBody(st, u, b) {
    const c = visCh(st, u).find(x => x.id === b.ch) || fail(404, 'ไม่พบช่องทาง'), ea = R.condError(b.a), eb = b.b ? R.condError(b.b) : ''; if (ea) fail(400, 'เงื่อนไข ก: ' + ea); if (eb) fail(400, 'เงื่อนไข ข: ' + eb);
    if (b.b && (b.a.type === 'wait' || b.b.type === 'wait' || b.a.type === 'none' || b.b.type === 'none')) fail(400, 'ใช้ 2 เงื่อนไขได้เฉพาะแบบจำนวนวัน / เดือน / ปี หรือ % ของอายุ');
    const clean = x => x.type === 'days' ? { type: 'days', mode: x.mode === 'made' ? 'made' : 'left', value: x.value, unit: x.unit } : x.type === 'pct' ? { type: 'pct', value: x.value } : { type: x.type };
    return { c, a: clean(b.a), b: b.b ? clean(b.b) : null, pick: b.pick === 'all' ? 'all' : 'sku' };
  }
  POST['/criteria/preview'] = { read: true, fn: (st, u, q, b) => {
    need(u, 'crit'); const x = critBody(st, u, b), d = dayOf(b.ship_date), now = evalDay(st, d), tmp = { id: 'preview', ch: x.c.id, ver: 1, from: '1970-01-01', a: x.a, b: x.b, pick: x.pick };
    const nx = R.evaluate(evCtx(st, st.crit.filter(k => k.ch !== x.c.id).concat(tmp)), d), list = []; let up = 0, down = 0, q0 = 0, q1 = 0;
    for (const [sku, r1] of nx.bySku) {
      const r0 = now.bySku.get(sku), a0 = r0.ch[x.c.id].avail || 0, a1 = r1.ch[x.c.id].avail || 0; if (a1 > a0) up++; if (a1 < a0) down++; let s0 = 0, s1 = 0, rem = 0;
      if (x.c.pool) { rem = quotaOf(st, x.c.pool, sku).rem; s0 = Math.max(0, rem - (r0.pool[x.c.pool].avail || 0)); s1 = Math.max(0, rem - (r1.pool[x.c.pool].avail || 0)); if (s0) q0++; if (s1) q1++; }
      if (a0 !== a1 || s0 !== s1) list.push({ sku, name: nameOf(st, sku), before: a0, after: a1, rem, short: s1, shortBefore: s0 });
    }
    list.sort((p, r) => r.short - p.short || (p.after - p.before) - (r.after - r.before)); const t = nx.ch[x.c.id];
    return { before: now.ch[x.c.id].avail, after: t.avail, up, down, quotaShort: q1, quotaShortBefore: q0, list, dual: x.b ? { a: t.a, b: t.b, best: t.best, rec: t.rec, use: t.use } : null, text: R.critText(tmp), same: R.critSame(tmp, R.critAt(st.crit, x.c.id, b.from ? Math.max(d, dayOf(b.from)) : d)) };
  } };
  POST['/criteria'] = (st, u, q, b) => {
    need(u, 'crit'); const x = critBody(st, u, b); if (!/^\d{4}-\d{2}-\d{2}$/.test(b.from || '')) fail(400, 'ใส่วันที่เริ่มใช้'); if (R.dn(b.from) < today()) fail(400, 'วันที่เริ่มใช้ต้องเป็นวันนี้หรืออนาคต');
    const old = R.critAt(st.crit, x.c.id, R.dn(b.from)); if (R.critSame({ a: x.a, b: x.b, pick: x.pick }, old) && !String(b.contract || '').trim() && !String(b.note || '').trim()) fail(409, 'เท่ากับเกณฑ์ที่ใช้อยู่ ผลไม่เปลี่ยน', 'same');
    const k = { id: 'c' + st.seq++, ch: x.c.id, ver: Math.max(0, ...st.crit.filter(c => c.ch === x.c.id).map(c => c.ver)) + 1, from: b.from, a: x.a, b: x.b, pick: x.pick, contract: String(b.contract || '').trim(), note: String(b.note || '').trim(), by: u.id, at: now() };
    st.crit.push(k); log(st, u, 'แก้เกณฑ์', x.c.id + ' v' + k.ver, R.critText(old), R.critText(k) + ' · เริ่ม ' + k.from); return critOut(st, k);
  };
  DEL['/criteria/:id'] = (st, u, q, b, p) => {
    need(u, 'crit'); const k = st.crit.find(x => x.id === p.id) || fail(404, 'ไม่พบเกณฑ์นี้'); visCh(st, u).some(c => c.id === k.ch) || fail(404, 'ไม่พบเกณฑ์นี้'); if (k.cancelled) fail(409, 'เวอร์ชันนี้ยกเลิกไปแล้ว'); if (R.dn(k.from) <= today()) fail(409, 'เกณฑ์นี้เริ่มใช้แล้ว ยกเลิกไม่ได้ ให้ตั้งเวอร์ชันใหม่');
    k.cancelled = { by: u.id, at: now() }; log(st, u, 'ยกเลิกเกณฑ์', k.ch + ' v' + k.ver, R.critText(k), 'ยกเลิก'); return { ok: true };
  };
  /* E4 · เลือกข้อเอง: {ch, sku | '*', use:'a'|'b'|null, reason} · null = กลับไปใช้คำแนะนำ */
  POST['/criteria/override'] = (st, u, q, b) => {
    need(u, 'crit'); visCh(st, u).some(c => c.id === b.ch) || fail(404, 'ไม่พบช่องทาง'); const k = R.critAt(st.crit, b.ch, dayOf(b.ship_date)); if (!k || !k.b) fail(409, 'ช่องทางนี้ไม่ได้ใช้ 2 เงื่อนไข');
    if ((k.pick === 'all') !== (b.sku === '*')) fail(400, k.pick === 'all' ? 'สัญญานี้ใช้ข้อเดียวทั้งสัญญา เลือกราย SKU ไม่ได้' : 'สัญญานี้เลือกราย SKU'); if (b.use && !String(b.reason || '').trim()) fail(400, 'ใส่เหตุผลที่เลือกข้อเอง');
    st.overrides = st.overrides.filter(o => !(o.ch === b.ch && o.sku === b.sku)); if (b.use) st.overrides.push({ ch: b.ch, sku: b.sku, crit: k.id, use: b.use === 'b' ? 'b' : 'a', reason: String(b.reason).trim(), by: u.id, at: now() });
    log(st, u, 'เลือกข้อเกณฑ์', b.ch + ' ' + b.sku, '', b.use ? 'ข้อ ' + (b.use === 'b' ? 'ข' : 'ก') + ' · ' + b.reason : 'ใช้คำแนะนำ'); return { ok: true };
  };

  /* ---------- นำเข้า 2 ขั้น: ตรวจ → ยืนยัน (ผลตรวจพักไว้ในหน่วยความจำ ยังไม่แตะข้อมูลจริง) ---------- */
  const wait = new Map(); let waitNo = 1;
  function stockSummary(st, w, zones) {
    const Z = { ...st.zones, ...zones }, al = w.alias ? { ...st.alias, ...w.alias } : st.alias, x = R.buildLots(w.rows, Z, al), cur = model(st), prev = cur.batch ? cur.L.sum.ok : null, diff = prev ? (x.sum.ok - prev) / prev * 100 : null;
    const each = {}; for (const [, z, m, e, q] of w.rows) if (!(z in st.zones)) { const o = each[z] ||= { zone: z, qty: 0, dated: 0, on: zones[z] ?? null }; o.qty += q; if (m != null && e != null) o.dated += q; }
    return { id: w.id, file: w.file, sheet: w.sheet, asOf: w.asOf, rows: w.n, sum: x.sum, lots: x.lots, skus: x.bySku.size, zones: Object.values(each), unpaired: Object.entries(x.unpaired).map(([code, qty]) => ({ code, qty, name: w.names[code] || '' })), noexp: [...x.noexp].filter(y => y[1] > 0).map(([sku, qty]) => ({ sku, qty, name: w.names[sku] || nameOf(st, sku) })).sort((a, b) => b.qty - a.qty), alias: w.alias ? Object.keys(w.alias).length : 0, prev, diff, older: cur.batch ? w.asOf < cur.batch.asOf : false };
  }
  /** body = {file, sheet, asOf, rows:[{item, name, zone, mfg, exp, qty}], alias?:[{code, sku, name}]} */
  POST['/imports/stock'] = { read: true, fn: (st, u, q, b) => {
    need(u, 'stock'); if (!b.rows || !b.rows.length) fail(400, 'ไฟล์ไม่มีข้อมูล'); const agg = new Map(), names = {}; let badQty = 0;
    for (const r of b.rows) { if (!r.item) continue; if (!Number.isFinite(r.qty) || r.qty < 0) { badQty++; continue; } if (r.name && !names[r.item]) names[r.item] = r.name; const z = r.zone || '(ว่าง)', k = [r.item, z, r.mfg, r.exp].join('|'), x = agg.get(k); if (x) x[4] += r.qty; else agg.set(k, [r.item, z, r.mfg, r.exp, r.qty]); }
    if (badQty) fail(422, 'ช่อง Available MU ไม่ใช่ตัวเลข ' + badQty + ' แถว');
    let alias = null; if (b.alias && u.can.includes('alias')) { alias = {}; for (const a of b.alias) alias[a.code] = { sku: a.sku || '', name: a.name || '' }; }
    const w = { id: 'w' + waitNo++, kind: 'stock', by: u.id, file: b.file, sheet: b.sheet || '', asOf: b.asOf || now(), rows: [...agg.values()], n: b.rows.length, names, alias }; wait.set(w.id, w); return stockSummary(st, w, {});
  } };
  POST['/imports/:id/check'] = { read: true, fn: (st, u, q, b, p) => { const w = wait.get(p.id) || fail(404, 'รายการนำเข้านี้หมดอายุ กรุณาเลือกไฟล์ใหม่'); return w.view ? w.view : w.kind === 'stock' ? stockSummary(st, w, b.zones || {}) : usageSummary(st, w, b.map || {}); } };

  const lineKey = l => [l.line, l.date, l.type, l.ch, l.sku, l.qty, l.status, l.ref].join('|');
  function usageSummary(st, w, map) {
    const M = { ...st.usageMap }; for (const k in map) if (map[k]) M[R.normCh(k)] = map[k];
    const old = {}; for (const l of st.usage) (old[l.doc] ||= []).push(l); let add = 0, chg = 0, same = 0; const docs = {}; for (const l of w.lines) (docs[l.doc] ||= []).push(l);
    for (const d in docs) { if (!old[d]) add++; else if (old[d].map(lineKey).sort().join('\n') === docs[d].map(lineKey).sort().join('\n')) same++; else chg++; }
    const after = R.usageAgg(st.usage.filter(l => !docs[l.doc]).concat(w.lines), M, st.alias), before = model(st).U, sumP = (U, p) => { const s = o => Object.values(o[p] || {}).reduce((a, v) => a + v, 0); return s(U.used) - s(st.base); }, park = {};
    for (const l of w.lines) if (!M[R.normCh(l.ch)]) { const k = R.normCh(l.ch), o = park[k] ||= { ch: l.ch || '(ว่าง)', key: k, lines: 0, qty: 0 }; o.lines++; o.qty += l.qty; }
    return { id: w.id, file: w.file, sheet: w.sheet, rows: w.lines.length, docs: Object.keys(docs).length, add, chg, same, cancel: w.lines.filter(l => /ยกเลิก|cancel|void/i.test(l.status)).length, bad: w.bad, asOf: w.asOf, parked: Object.values(park), pools: poolsOf(st).map(p => ({ id: p.id, name: p.name, before: sumP(before, p.id), after: sumP(after, p.id) })) };
  }
  /** แถวจากไฟล์ / Portal → บรรทัดเอกสาร · เลขเอกสาร + บรรทัด ไม่ซ้ำ */
  function toLines(rows) {
    const seq = {}, seen = {}, bad = [], lines = []; let asOf = '';
    rows.forEach((r, i) => {
      if (!r.doc && !r.sku) return; const type = R.docType(r.type, r.doc), why = !r.doc ? 'ไม่มีเลขเอกสาร' : !r.date ? 'วันที่ไม่ถูกต้อง' : !r.sku ? 'ไม่มี SKU' : !Number.isFinite(r.qty) ? 'จำนวนไม่ใช่ตัวเลข' : !type ? 'ประเภทไม่ใช่ SO / IV / TS / CN' : ''; if (why) { bad.push({ row: i + 1, doc: r.doc || '', why }); return; }
      const n = r.line ? String(r.line) : String(seq[r.doc] = (seq[r.doc] || 0) + 1), k = r.doc + '|' + n; if (seen[k]) { bad.push({ row: i + 1, doc: r.doc, why: 'เลขเอกสาร + บรรทัด ซ้ำในไฟล์' }); return; } seen[k] = 1; if (r.date > asOf) asOf = r.date;
      lines.push({ doc: r.doc, line: n, date: r.date, type, ch: r.ch || '', sku: r.sku, qty: Math.abs(r.qty), status: r.status || '', ref: r.ref || '' });
    }); return { lines, bad, asOf };
  }
  /** body = {file, sheet, rows:[{doc, line?, date, type, ch, sku, qty, status, ref?}]} */
  POST['/imports/usage'] = { read: true, fn: (st, u, q, b) => {
    need(u, 'usage'); if (!b.rows || !b.rows.length) fail(400, 'ไฟล์ไม่มีข้อมูล'); const { lines, bad, asOf } = toLines(b.rows);
    if (!lines.length) fail(422, 'ไม่มีแถวที่ใช้ได้' + (bad[0] ? ' · แถวแรกที่ผิด: ' + bad[0].why : '')); const w = { id: 'w' + waitNo++, kind: 'usage', by: u.id, file: b.file, sheet: b.sheet || '', lines, bad, asOf }; wait.set(w.id, w); return usageSummary(st, w, {});
  } };
  const monOk = v => { if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(v || '')) fail(400, 'เดือนไม่ถูกต้อง'); if (v < todayISO().slice(0, 7)) fail(409, 'เดือนนี้ผ่านไปแล้ว'); return v; }, monText = m => R.MON[+m.slice(5) - 1] + ' ' + m.slice(0, 4);
  /** D5 · แผนขายจาก Sales Planning ต่อเดือน (ใช้เป็นค่าตั้งต้นใน Step ①) · body = {file, month, rows:[{sku, pool, qty}]} · แทนที่แผนของเดือนนั้นทั้งชุด */
  POST['/imports/plan'] = { read: true, fn: (st, u, q, b) => {
    need(u, 'set', 'บัญชีนี้นำเข้าแผนไม่ได้'); if (!u.all) fail(403, 'นำเข้าแผนได้เฉพาะคนที่เห็นทุกก้อน', 'forbidden'); const mo = monOk(b.month); if (!b.rows || !b.rows.length) fail(400, 'ไฟล์ไม่มีข้อมูล');
    const ids = {}, plan = {}, bad = [], ks = new Set(); let n = 0; for (const p of st.pools) ids[R.normCh(p.id)] = ids[R.normCh(p.name)] = p.id;
    b.rows.forEach((r, i) => { const p = ids[R.normCh(r.pool)], why = !r.sku ? 'ไม่มี SKU' : !p ? 'ไม่รู้จักก้อน ' + (r.pool || '(ว่าง)') : !(Number.isFinite(r.qty) && r.qty >= 0) ? 'จำนวนไม่ถูกต้อง' : !known(st, r.sku) ? 'ไม่พบ SKU ' + r.sku : ''; if (why) { bad.push({ row: i + 1, sku: r.sku || '', why }); return; } const o = plan[p] ||= {}; o[r.sku] = (o[r.sku] || 0) + Math.round(r.qty); ks.add(r.sku); n++; });
    if (!n) fail(422, 'ไม่มีแถวที่ใช้ได้' + (bad[0] ? ' · แถวแรกที่ผิด: ' + bad[0].why : '')); const sum = o => Object.values(o || {}).reduce((a, v) => a + v, 0), old = st.plan[mo] || {}, w = { id: 'w' + waitNo++, kind: 'plan', by: u.id, file: b.file, mo, plan, n };
    w.view = { id: w.id, file: b.file, month: mo, monthText: monText(mo), rows: n, skus: ks.size, bad, replace: !!st.plan[mo], pools: poolsOf(st).map(p => ({ id: p.id, name: p.name, before: sum(old[p.id]), after: sum(plan[p.id]) })) }; wait.set(w.id, w); return w.view;
  } };
  POST['/imports/:id/confirm'] = (st, u, q, b, p) => {
    const w = wait.get(p.id) || fail(404, 'รายการนำเข้านี้หมดอายุ กรุณาเลือกไฟล์ใหม่'); let id = w.id;
    if (w.kind === 'stock') {
      need(u, 'stock'); const s = stockSummary(st, w, b.zones || {}), left = s.zones.filter(z => z.on == null); if (left.length) fail(422, 'เลือก ✓ / ✕ ให้ Zone ใหม่ก่อน: ' + left.map(z => z.zone).join(' · '), 'zones');
      for (const z of s.zones) { st.zones[z.zone] = !!z.on; log(st, u, 'ตั้ง Zone', z.zone, 'ไม่รู้จัก', z.on ? 'ขายได้' : 'ขายไม่ได้'); }
      if (w.alias) Object.assign(st.alias, w.alias);
      id = useStock(st, u, { id: 'F-' + w.id + '-' + stampOf(now()), asOf: b.asOf || w.asOf, at: now(), src: 'file', file: w.file, sheet: w.sheet, rows: w.rows, names: w.names, n: w.n, note: 'ตรวจอายุได้ ' + R.fmt(s.sum.ok) }).id; log(st, u, 'นำเข้าไฟล์สำรอง Stock', w.file, s.prev == null ? '' : s.prev, s.sum.ok);
    } else if (w.kind === 'plan') {
      need(u, 'set'); st.plan[w.mo] = w.plan; st.planInfo[w.mo] = { at: now(), by: u.id, file: w.file }; log(st, u, 'นำเข้าแผน Sales Planning', monText(w.mo), '', w.n + ' แถว');
    } else {
      need(u, 'usage'); const map = b.map || {}; for (const k in map) if (map[k]) { need(u, 'map'); st.usageMap[R.normCh(k)] = map[k]; log(st, u, 'จับคู่ช่องทาง TRCLOUD', k, 'รอจับคู่', map[k]); }
      const docs = new Set(w.lines.map(l => l.doc)); useUsage(st, u, { id: 'F-' + w.id + '-' + stampOf(now()), asOf: Math.min(now(), Date.parse(w.asOf + 'T23:59:59+07:00')), at: now(), src: 'file', file: w.file, lines: st.usage.filter(l => !docs.has(l.doc)).concat(w.lines), note: docs.size + ' เอกสารในไฟล์' }); log(st, u, 'นำเข้าไฟล์สำรอง ยอดใช้ไป', w.file, '', w.lines.length + ' บรรทัด');
    }
    wait.delete(p.id); return { ok: true, id };
  };
  /** แผนขายที่นำเข้าแล้ว ต่อเดือน */
  GET['/plan'] = (st, u) => { needData(u); return { months: Object.keys(st.plan).filter(m => m >= todayISO().slice(0, 7)).sort().map(m => { const P = st.plan[m], i = st.planInfo[m] || {}; return { id: m, text: monText(m), skus: new Set(Object.values(P).flatMap(o => Object.keys(o))).size, qty: Object.values(P).reduce((a, o) => a + Object.values(o).reduce((x, v) => x + v, 0), 0), file: i.file || '', at: i.at || null, by: i.by || '' }; }) }; };

  /* ---------- Sync จาก Portal (D1 Stock + D2 Zone สลับพร้อมกัน · D6 ยอดใช้ไป แยก) ----------
     จริง = งานตามเวลาฝั่ง Server: Portal → ตารางพัก → ตรวจ (R.syncCheck) → ผ่าน = สลับทั้งชุดใน Transaction เดียว · ไม่ผ่าน = ใช้ชุดเดิมต่อ
     โหมดจำลอง: ถึงรอบแล้วเดินให้เองตอนมีการเรียกข้อมูล (schedule) · Batch มาจาก portal-mock.js */
  const MIN = 6e4, SYNC0 = () => ({ condP: {}, loc: [], runs: [], hold: {}, due: {}, last: {}, usagePrev: null, portal: 'ok', syncAt: 0, pno: 0, dv: 0 }), stampOf = t => BKK(t).replace(/[-:T]/g, '').slice(0, 14), hm = t => BKK(t).slice(11, 16), dhm = t => dText(BKK(t).slice(0, 10)) + ' ' + hm(t), qtyOf = l => l.reduce((a, x) => a + (x.qty || 0), 0);
  /** ชุดที่ไม่ได้ใช้อยู่เก็บเป็นข้อความก้อนเดียว ให้บันทึกเร็วแม้เก็บ 30 รอบ */
  const pack = b => { if (b.rows) { b.z = JSON.stringify(b.rows); delete b.rows; } return b; }, rowsOf = b => b.rows || JSON.parse(b.z || '[]');
  function addRun(st, u, r) { const t = now(), x = { id: 'r' + st.seq++, data: 'D1', batch: '', asOf: null, src: 'portal', file: '', by: u.id, start: t, end: t, res: 'ok', rows: 0, diff: null, why: '', note: '', bad: [], round: null, ...r }; st.runs.push(x); const m = st.cfg.sync.keep * 3; if (st.runs.length > m) st.runs.splice(0, st.runs.length - m); return x; }
  const lastOf = st => { const b = st.batches.find(x => x.id === st.active), i = st.usageInfo; return { D1: b ? { id: b.id, asOf: b.asOf } : null, D6: i ? { id: i.id, asOf: i.asOf } : null }; };
  /** ใช้ Stock ชุดนี้ทั้งชุด · id เดิม = เขียนทับ ไม่เพิ่มยอด · ชุดก่อนเก็บไว้ย้อนกลับ */
  function useStock(st, u, b) {
    const cur = st.batches.find(x => x.id === st.active), x = st.batches.find(y => y.id === b.id) || { id: b.id, prev: st.active || null }, sum = R.buildLots(b.rows, st.zones, st.alias).sum, diff = cur && cur !== x && cur.sum.all ? (sum.all - cur.sum.all) / cur.sum.all * 100 : null; delete x.z;
    Object.assign(x, { asOf: b.asOf, at: b.at, by: u.id, src: b.src, file: b.file || '', sheet: b.sheet || '', rows: b.rows, n: b.n, sum }); for (const c in b.names) if (b.names[c] && !R.resolveSku(c, st.alias).f7) st.products[c] = b.names[c];
    if (cur !== x) { st.batches = st.batches.filter(y => y !== x).concat(x); st.active = x.id; } const k = st.cfg.sync.keep, keep = new Set(st.batches.slice(-k).map(y => y.id)); keep.add(st.active); st.batches = st.batches.filter(y => keep.has(y.id)); for (const y of st.batches) if (y !== x) pack(y); cache = null;
    if (!b.quiet) addRun(st, u, { data: 'D1', batch: b.id, asOf: b.asOf, src: b.src, file: b.file || '', start: b.at, end: b.at, rows: b.n, diff, note: b.note || '' }); if (!b.quiet && b.src === 'portal') addRun(st, u, { data: 'D2', batch: b.id, asOf: b.asOf, start: b.at, end: b.at, rows: zonesOf(st).length }); if (b.src === 'file') delete st.hold.D1; x.diff = diff; return x;
  }
  /** ใช้ยอดใช้ไปชุดนี้ทั้งชุด */
  function useUsage(st, u, b) {
    const i = st.usageInfo; if (!i || i.id !== b.id) st.usagePrev = i ? { lines: JSON.stringify(st.usage), info: i } : null; const q0 = qtyOf(st.usage), q1 = qtyOf(b.lines), diff = q0 && (!i || i.id !== b.id) ? (q1 - q0) / q0 * 100 : null;
    st.usage = b.lines; st.usageInfo = { id: b.id, asOf: b.asOf, at: b.at, by: u.id, src: b.src, file: b.file || '', rows: b.lines.length, diff }; cache = null; if (!b.quiet) addRun(st, u, { data: 'D6', batch: b.id, asOf: b.asOf, src: b.src, file: b.file || '', start: b.at, end: b.at, rows: b.lines.length, diff, note: b.note || '' }); if (b.src === 'file') delete st.hold.D6; return st.usageInfo;
  }
  /** Batch ล่าสุดที่ Portal มี (จำลองจากชุดที่ใช้อยู่) · force = Batch เดิมซ้ำ */
  function fromPortal(st, kind, o) {
    const b = model(st).batch, cur = kind === 'usage' ? st.usageInfo : b, same = o.force || st.portal === 'none', t = now(), asOf = same && cur ? cur.asOf : o.auto ? Math.min(t, o.round + (kind === 'usage' ? 5 : 2) * MIN) : Math.max(t - MIN, cur ? cur.asOf + 1000 : 0), can = p => skusOf(st).filter(k => quotaOf(st, p, k).rem > 50), nth = (l, i) => l.length ? l[i % l.length] : null;
    const v = root.QLPortal.fetch({ kind, kase: o.force ? 'ok' : st.portal, asOf, move: !o.auto && !same && st.portal === 'ok', no: st.pno, day: todayISO(), zones: [...new Set([...(st.loc.length ? st.loc : Object.keys(st.zones))])],
      stock: kind === 'stock' && b ? rowsOf(b).map(r => ({ item: r[0], name: st.products[r[0]] || (st.alias[r[0]] || {}).name || '', zone: r[1], mfg: r[2] == null ? null : R.iso(r[2]), exp: r[3] == null ? null : R.iso(r[3]), qty: r[4] })) : [], usage: kind === 'usage' ? st.usage : [], pick: kind === 'usage' ? [[nth(can('TT'), st.pno), 'TT'], [nth(can('ECOM'), st.pno), 'Shopee']].filter(x => x[0]) : [] });
    if (same && cur) v.batch_id = cur.id; return v;
  }
  const zoneOf = r => String(r.zone || '').trim() || String(r.location || '').trim().slice(0, 3) || '(ว่าง)';
  /** แถวของ Portal → ชุดที่พร้อมใช้ (รวมแถวที่ SKU · Zone · MFG · EXP เดียวกัน) */
  function toBatch(k, v, c, z) {
    if (k === 'D6') { const l = toLines(c.rows); return { id: v.batch_id, asOf: v.data_as_of, lines: l.lines, n: c.n, skip: l.bad }; }
    const agg = new Map(), names = {}, day = x => x ? R.dn(x) : null; for (const r of c.rows) { const it = String(r.item).trim(), zn = zoneOf(r), m = day(r.mfg), e = day(r.exp), key = [it, zn, m, e].join('|'), x = agg.get(key); if (r.name) names[it] = r.name; if (x) x[4] += r.qty; else agg.set(key, [it, zn, m, e, r.qty]); }
    return { id: v.batch_id, asOf: v.data_as_of, rows: [...agg.values()], names, n: c.n, loc: [...new Set(z.rows.map(zoneOf))], condP: Object.fromEntries(z.rows.filter(r => r.condition).map(r => [zoneOf(r), r.condition])) };
  }
  function useBatch(st, u, k, x) { const b = { ...x, at: now(), src: 'portal', quiet: true }; if (k === 'D6') return useUsage(st, u, b); st.loc = x.loc; st.condP = x.condP; return useStock(st, u, b); }
  /** Sync 1 ข้อมูล · ทุกทางออกบันทึกผลลง sync_runs · o = {auto, round, force, n: ลองใหม่ครั้งที่, run: รอบเดิมที่กำลังลองใหม่} */
  function syncOne(st, u, k, o) {
    const c = st.cfg.sync, t = now(), stock = k === 'D1', cur = stock ? model(st).batch : st.usageInfo, old = o.run && st.runs.find(r => r.id === o.run); delete st.due[k];
    const put = (d, r) => { const x = d === k && old ? Object.assign(old, { end: t }, r) : addRun(st, u, { data: d, round: o.round || null, ...r }); return x; };
    const end = (r, wait) => { const x = put(k, r); if (stock && !old) put('D2', { ...r, bad: [], ...(r.z || {}) }); if (wait) st.due[k] = { at: wait, n: (o.n || 0) + 1, round: o.round || t, run: x.id }; return x; };
    let v, z; try { v = fromPortal(st, stock ? 'stock' : 'usage', o); z = stock ? fromPortal(st, 'zone', o) : null; } catch (e) { if (!e.down) throw e; const i = o.n || 0, w = c.retry[i] ? t + c.retry[i] * MIN : 0; return end({ res: 'down', asOf: null, why: 'ต่อ Portal ไม่ได้' + (i ? ' · ลองใหม่แล้ว ' + i + ' ครั้ง' : '') }, w); }
    if (!o.force && v.data_as_of <= Math.max(cur ? cur.asOf : 0, (st.last[k] || { asOf: 0 }).asOf)) { const w = t + c.poll * MIN, more = o.auto && w <= o.round + c.pollMax * MIN; return end({ res: 'none', batch: v.batch_id, asOf: v.data_as_of, why: 'Portal ยังไม่มีข้อมูลใหม่' }, more ? w : 0); }
    const a = R.syncCheck(stock ? 'stock' : 'usage', v, cur ? { n: cur.n || cur.rows, qty: stock ? cur.sum.all : qtyOf(st.usage) } : null, c), b = stock ? R.syncCheck('zone', z, st.loc.length ? { n: st.loc.length } : null, c) : null, w = b && (b.res === 'bad' || (b.res === 'hold' && a.res === 'ok')) && a.res !== 'bad' ? b : a, base = { batch: v.batch_id, asOf: v.data_as_of, rows: a.n, bad: a.bad.slice(0, 50), diff: a.diff };
    st.last[k] = { id: v.batch_id, asOf: v.data_as_of }; if (w.res === 'bad') return end({ ...base, res: 'bad', why: (w === b ? 'Zone · ' : '') + w.why, z: { rows: b ? b.n : 0, why: w === b ? w.why : 'รอ Stock ราย Lot' } });
    const x = toBatch(k, v, a, b), bad = a.bad.concat(x.skip || []).slice(0, 50), zr = { rows: x.loc ? x.loc.length : 0, diff: null }; if (w.res === 'hold') { const r = end({ ...base, bad, res: 'hold', why: w.why, z: { ...zr, why: 'รอ Stock ราย Lot' } }); st.hold[k] = { run: r.id, x: JSON.stringify(x) }; return r; }
    delete st.hold[k]; useBatch(st, u, k, x); return end({ ...base, bad, res: 'ok', why: '', z: zr });
  }
  const runSync = (st, u, o) => { if (!o.auto) { st.syncAt = now(); if (!o.force) st.pno++; } const out = {}; for (const k of o.only || ['D1', 'D6']) { const r = syncOne(st, u, k, o); out[k] = { id: r.id, res: r.res, why: r.why }; if (!o.auto && /bad|down/.test(r.res)) st.syncAt = 0; } st.dv++; return out; };
  const slot = st => todayISO() + '|' + R.lastRound(now(), st.cfg.sync), needTick = st => st.tick !== slot(st) || Object.values(st.due).some(d => d.at <= now());
  /** ถึงรอบ 08:00 / 16:00 = Sync · ถึงเวลาลองใหม่ = ทำต่อจากรอบเดิม · เรียกซ้ำได้ ผลเท่าเดิม */
  function schedule(st) { const r = R.lastRound(now(), st.cfg.sync), was = +String(st.tick).split('|')[1]; st.tick = slot(st); if (was !== r) { st.due = {}; runSync(st, SYS, { auto: true, round: r }); } else for (const k of Object.keys(st.due)) { const d = st.due[k]; if (d.at <= now()) runSync(st, SYS, { auto: true, only: [k], round: d.round, n: d.n, run: d.run }); } }
  const lastRun = (st, k) => { for (let i = st.runs.length - 1; i >= 0; i--) { const r = st.runs[i]; if (r.data === k && r.src === 'portal' && r.res !== 'back') return r; } return null; }, FAIL = /bad|down|hold|no$/;
  /** เวลาของข้อมูลที่ใช้อยู่ + ขาดกี่รอบ + สาเหตุ (หัวหน้า Quota · ก่อนส่งอนุมัติ) */
  function srcOf(st, k) { const x = k === 'D6' ? st.usageInfo : model(st).batch; if (!x) return null; const n = R.missed(x.asOf, now(), st.cfg.sync), r = n ? lastRun(st, k) : null; return { asOf: x.asOf, src: x.src, file: x.file, missed: n, why: !n ? '' : r && r.res !== 'ok' && r.start > x.at ? r.why : 'ยังไม่ได้ข้อมูลรอบ ' + hm(R.lastRound(now() - st.cfg.sync.grace * MIN, st.cfg.sync)) }; }
  const lateOf = st => ['D1', 'D6'].map(k => { const x = srcOf(st, k); return x ? x.missed : 99; }).join('|');
  const verOf = st => [st.dv, st.active, st.usageInfo ? st.usageInfo.id : ''].join('|');
  /** ตัวเลขแดงของเมนู ข้อมูล Quota */
  function badge(st) { const m = model(st), p = m.pd ||= prodRows(st), f = ['D1', 'D6'].filter(k => { const r = lastRun(st, k); return r && FAIL.test(r.res); }).length, zone = zonesOf(st).filter(z => !(z in st.zones)).length, map = new Set(m.U.parked.map(l => R.normCh(l.ch))).size, prod = p.filter(r => r.un || (r.stock && !r.series)).length; return { sync: f, prod, zone, map, n: f + prod + zone + map }; }
  /** หน้า Sync · brief=1 = ถามแค่ว่าข้อมูลเปลี่ยนหรือยัง (ทุก Role) */
  GET['/sync'] = (st, u, q) => {
    if (q.brief) return { user: u.id, today: todayISO(), ver: verOf(st), late: lateOf(st), stock: srcOf(st, 'D1'), usage: srcOf(st, 'D6'), data: seesData(u) ? badge(st) : null }; needData(u); const c = st.cfg.sync, t = now(), b = model(st).batch, prev = b && st.batches.find(x => x.id === b.prev), up = st.usagePrev && st.usagePrev.info;
    const item = (k, d) => { const s = srcOf(st, d), r = lastRun(st, k), h = k === d && st.hold[d] && st.hold[d].run, w = st.due[d]; return { data: k, asOf: s && s.asOf, src: s && s.src, file: s && s.file, missed: s ? s.missed : 99, rows: k === 'D1' ? b && b.n : k === 'D2' ? zonesOf(st).length : st.usageInfo && st.usageInfo.rows, run: r, hold: h || null, fail: !!r && FAIL.test(r.res), next: w ? w.at : R.nextRound(t, c), retry: !!w }; };
    return { at: c.at, again: st.syncAt && t - st.syncAt < c.again * MIN ? st.syncAt + c.again * MIN : 0, everyMin: c.again, can: { run: has(u, 'stock') || has(u, 'usage'), D1: has(u, 'stock'), D6: has(u, 'usage') }, items: [item('D1', 'D1'), item('D2', 'D1'), item('D6', 'D6')], back: { D1: prev ? { asOf: prev.asOf } : null, D6: up ? { asOf: up.asOf } : null }, badge: badge(st), runs: st.runs.filter(r => r.data !== 'D2').slice(-c.keep * 2).reverse() };
  };
  /** Sync ตอนนี้ · {force:true} = รัน Batch เดิมซ้ำ (ผลเท่าเดิม) */
  POST['/sync/run'] = (st, u, q, b) => { if (!has(u, 'stock') && !has(u, 'usage')) fail(403, 'บัญชีนี้สั่ง Sync ไม่ได้', 'forbidden'); const w = st.syncAt + st.cfg.sync.again * MIN; if (!b.force && st.syncAt && w > now()) fail(409, 'กดได้อีกครั้ง ' + hm(w), 'wait', { at: w }); return runSync(st, u, { force: !!b.force }); };
  const holdOf = (st, u, id) => { const k = ['D1', 'D6'].find(x => st.hold[x] && st.hold[x].run === id) || fail(404, 'ไม่มีชุดที่รอตัดสิน'); need(u, k === 'D1' ? 'stock' : 'usage'); return k; }, NAME = { D1: 'Stock ราย Lot', D6: 'ยอดใช้ไป' };
  function settle(st, u, k, res, note) { const r = st.runs.find(x => x.id === st.hold[k].run), z = st.runs[st.runs.indexOf(r) + 1]; for (const x of [r, k === 'D1' && z && z.data === 'D2' ? z : null]) if (x) Object.assign(x, { res, note, end: now() }); delete st.hold[k]; log(st, u, note.split(' · ')[0], NAME[k], '', r.why); }
  POST['/sync/:id/accept'] = (st, u, q, b, p) => { const k = holdOf(st, u, p.id); useBatch(st, u, k, JSON.parse(st.hold[k].x)); settle(st, u, k, 'ok', 'ยืนยันใช้ข้อมูลนี้ · ' + u.id); return { ok: true }; };
  POST['/sync/:id/reject'] = (st, u, q, b, p) => { const k = holdOf(st, u, p.id); settle(st, u, k, 'no', 'ไม่ใช้ข้อมูลนี้ · ' + u.id); return { ok: true }; };
  /** {data:'D1'|'D6'} กลับไปใช้ชุดก่อน · Batch ที่ย้อนออกจะไม่ถูกหยิบมาใช้ซ้ำเอง รอรอบใหม่ */
  POST['/sync/rollback'] = (st, u, q, b) => {
    const k = b.data === 'D6' ? 'D6' : 'D1'; need(u, k === 'D1' ? 'stock' : 'usage'); let to; if (k === 'D1') { const cur = model(st).batch, x = cur && st.batches.find(y => y.id === cur.prev); if (!x) fail(409, 'ไม่มีชุดก่อนให้ย้อนกลับ'); x.rows = rowsOf(x); delete x.z; pack(cur); st.active = x.id; to = x; } else { const x = st.usagePrev; if (!x) fail(409, 'ไม่มีชุดก่อนให้ย้อนกลับ'); st.usage = JSON.parse(x.lines); st.usageInfo = to = x.info; st.usagePrev = null; }
    cache = null; delete st.hold[k]; addRun(st, u, { data: k, res: 'back', asOf: to.asOf, rows: to.n || to.rows, note: 'กลับไปใช้ข้อมูล ณ ' + dhm(to.asOf) }); log(st, u, 'ย้อนกลับชุดก่อน', NAME[k], '', dhm(to.asOf)); return { ok: true, asOf: to.asOf };
  };

  /* ---------- แท็บ Stock · Available ทุก Zone (ดูอย่างเดียว ทุก Role ที่เห็นหน้านี้) ---------- */
  const ZCOND = ['ok', 'tester', 'dead', 'back'], condZ = (st, z) => z in st.cond ? st.cond[z] : ZCOND.includes(st.condP[z]) ? st.condP[z] : R.zoneCond(z), zonesOf = st => { const b = model(st).batch; return [...new Set([...Object.keys(st.zones), ...st.loc, ...(b ? rowsOf(b).map(r => r[1]) : [])])].sort(); };
  const batchOf = (st, id) => id ? st.batches.find(x => x.id === id) || fail(404, 'ไม่พบชุดข้อมูลนี้') : model(st).batch, dayB = b => R.dn(BKK(b.asOf).slice(0, 10));
  /** แถวของแท็บ Stock: รหัส 7-11 = แถวของตัวเอง · 16152-B → แถว 16152 */
  const rowKey = (st, it) => R.resolveSku(it, st.alias).f7 ? it : R.baseSku(it);
  /** 1 ชุดใช้ได้ทั้ง 2 มุมมอง · c['สภาพ|ช่วงอายุ'] = [Available, ที่อยู่ใน Zone ที่นับเข้า Quota] */
  GET['/stock'] = (st, u, q) => {
    const b = batchOf(st, q.batch); if (!b) return { batch: null, batches: [], rows: [], total: 0 }; const d = dayB(b), M = new Map(); let total = 0;
    for (const [it, z, m, e, qty] of rowsOf(b)) { total += qty; if (!qty) continue; const k = rowKey(st, it), f = R.resolveSku(it, st.alias), x = M.get(k) || { sku: k, name: nameOf(st, k), series: seriesOf(st, k), f7: f.f7, main: f.f7 && !f.unpaired ? f.sku : '', c: {} }; M.set(k, x); const i = R.condOf(it, condZ(st, z)) + '|' + R.ageKey(e == null ? null : e - d), y = x.c[i] ||= [0, 0]; y[0] += qty; if (st.zones[z]) y[1] += qty; }
    return { batch: { id: b.id, asOf: b.asOf, src: b.src, latest: b.id === st.active }, batches: st.batches.map(x => ({ id: x.id, asOf: x.asOf, src: x.src, active: x.id === st.active })).sort((x, y) => y.asOf - x.asOf), rows: [...M.values()], total };
  };
  GET['/stock/:sku'] = (st, u, q, b0, p) => {
    const b = batchOf(st, q.batch) || fail(404, 'ยังไม่มีข้อมูล Stock'), d = dayB(b), G = new Map(); let quota = 0; for (const [it, z, m, e, qty] of rowsOf(b)) if (qty && rowKey(st, it) === p.sku) { const k = [it, z, m, e].join('|'), x = G.get(k); if (st.zones[z] && m != null && e != null) quota += qty; if (x) x.qty += qty; else G.set(k, { item: it, zone: z, mfg: m == null ? null : R.iso(m), exp: e == null ? null : R.iso(e), left: e == null ? null : e - d, age: R.ageKey(e == null ? null : e - d), qty, cond: R.condOf(it, condZ(st, z)), on: !!st.zones[z] }); }
    const f = R.resolveSku(p.sku, st.alias), main = f.f7 ? (f.unpaired ? '' : f.sku) : p.sku; return { sku: p.sku, name: nameOf(st, p.sku), series: seriesOf(st, p.sku), f7: f.f7, main, quota, inQuota: !!main && model(st).L.bySku.has(main), lots: [...G.values()].sort((x, y) => (x.left == null ? 1e9 : x.left) - (y.left == null ? 1e9 : y.left) || y.qty - x.qty) };
  };

  /* ---------- สินค้า: SKU · ชื่อ · Series · รหัส 7-11 (ตารางเดียว) ---------- */
  /** ในข้อมูลจำลอง คู่รหัสเก็บเป็น alias[รหัส] = {sku} · ฝั่ง Server = products.codes_711 */
  function prodRows(st) {
    const M = new Map(), b = model(st).batch, get = (k, un) => { let x = M.get(k); if (!x) M.set(k, x = { sku: k, name: nameOf(st, k), series: un ? '' : seriesOf(st, k), codes: [], stock: 0, un: !!un }); return x; };
    for (const [it, , , , q] of b ? rowsOf(b) : []) { const f = R.resolveSku(it, st.alias), x = f.unpaired ? get(it, true) : get(R.baseSku(f.sku)); x.stock += q; } for (const k in st.series) if (!(k in st.alias)) get(k); for (const k in st.products) if (!R.resolveSku(k, st.alias).f7) get(R.baseSku(k));
    for (const c in st.alias) if (st.alias[c].sku) get(st.alias[c].sku).codes.push(c); else get(c, true); for (const x of M.values()) x.codes.sort(); return [...M.values()].sort((a, c) => c.un - a.un || !!c.stock - !!a.stock || (a.sku < c.sku ? -1 : 1));
  }
  GET['/products'] = (st, u) => { needData(u); const rows = prodRows(st); return { rows, only711: st.cfg.only711, info: st.seriesInfo, count: { all: rows.filter(r => !r.un).length, none: rows.filter(r => !r.un && r.stock && !r.series).length, un: rows.filter(r => r.un).length } }; };
  /** {rows:[{sku, series?, codes_711?:[…]}], only711?, file?, check?} · แก้ในตาราง: codes_711 = รหัสทั้งหมดของ SKU นั้น · จากไฟล์ (file): ช่องว่าง = ไม่เปลี่ยน รหัสเดิมไม่ถูกลบ
      รหัสเดียวอยู่ 2 SKU = 422 'dup' ไม่บันทึกเลย · check = ตรวจอย่างเดียว */
  PUT['/products'] = { read: b => !!b.check, fn: (st, u, q, b) => {
    need(u, 'alias', 'บัญชีนี้แก้ข้อมูลสินค้าไม่ได้'); const file = !!b.file, rows = [], at = {}, clean = l => [...new Set((Array.isArray(l) ? l : String(l || '').split(/[,;\s]+/)).map(x => String(x).trim()).filter(Boolean))]; for (const r of b.rows || []) { const k = String(r.sku || '').trim(); if (!k) continue; const x = at[k]; if (x) { if (!x.series && r.series) x.series = r.series; if (r.codes_711 != null) x.codes_711 = clean(x.codes_711).concat(clean(r.codes_711)); } else rows.push(at[k] = { ...r, sku: k }); }
    if (file && !rows.length) fail(422, 'ไม่มีแถวที่มีรหัสสินค้า'); const L = {}, S = {}, own = {}, dup = []; for (const c in st.alias) if (st.alias[c].sku) (L[st.alias[c].sku] ||= []).push(c);
    for (const r of rows) { if (r.codes_711 != null) { const c = clean(r.codes_711); L[r.sku] = file ? [...new Set((L[r.sku] || []).concat(c))] : c; } if (r.series != null) { const v = String(r.series).trim(); if (v || !file) S[r.sku] = { ...(st.series[r.sku] || { sub: '' }), s: v, ...(r.sub ? { sub: String(r.sub).trim() } : {}), ...(r.name ? { name: String(r.name).trim() } : {}) }; else if (file && !(r.sku in st.series)) S[r.sku] = { s: '', sub: '', ...(r.name ? { name: String(r.name).trim() } : {}) }; } }
    for (const k of Object.keys(L).sort()) for (const c of L[k]) { if (own[c] && own[c] !== k) dup.push({ code: c, skus: [own[c], k] }); else if (c === k || (c in st.products && !R.resolveSku(c, st.alias).f7)) dup.push({ code: c, skus: [k], main: true }); else own[c] = k; }
    const t = { ...st, series: { ...st.series, ...S } }, chg = Object.keys(own).filter(c => (st.alias[c] || {}).sku !== own[c]), off = Object.keys(st.alias).filter(c => st.alias[c].sku && !own[c]), say = dup.slice(0, 3).map(d => d.main ? d.code + ' เป็นรหัสสินค้าหลักอยู่แล้ว' : d.code + ' อยู่ทั้ง ' + d.skus.join(' และ ')).join(' · ');
    if (b.check) { const ks = [...new Set([...model(st).L.bySku.keys()].map(k => R.baseSku((st.alias[k] || {}).sku || k)))].sort(), no = ks.filter(k => !seriesOf(t, k)), g = {}; for (const k of ks) { const x = seriesOf(t, k); if (x) g[x] = (g[x] || 0) + 1; } return { file: b.file, rows: rows.length, has: ks.length - no.length, none: no.length, list: no.map(k => ({ sku: k, name: nameOf(st, k), why: at[k] ? 'ช่อง Series ว่าง' : 'ไม่มีในไฟล์' })), groups: Object.entries(g).map(([name, n]) => ({ name, n })).sort((x, y) => y.n - x.n), codes: { file: rows.reduce((a, r) => a + clean(r.codes_711).length, 0), add: chg.length, keep: Object.keys(own).length - chg.length }, dup, say }; }
    if (dup.length) fail(422, 'รหัส 7-11 ซ้ำ: ' + say, 'dup', { dup }); let n = 0;
    for (const c of off) { log(st, u, 'จับคู่รหัส 7-11', c, st.alias[c].sku, ''); if (/^8\d{5,6}$/.test(c)) st.alias[c] = { ...st.alias[c], sku: '' }; else delete st.alias[c]; n++; } for (const c of chg) { const o = st.alias[c]; log(st, u, 'จับคู่รหัส 7-11', c, o ? o.sku : '', own[c]); st.alias[c] = { sku: own[c], name: (o || {}).name || st.products[c] || '' }; n++; }
    for (const k in S) { const o = st.series[k]; if (!o || o.s !== S[k].s) { n++; if (!file) log(st, u, 'แก้ Series', k, o ? o.s : '', S[k].s); } st.series[k] = S[k]; } if (typeof b.only711 === 'boolean' && b.only711 !== st.cfg.only711) { log(st, u, 'ตั้งค่า', 'รหัส 7-11 นับให้ 7-11 เท่านั้น', st.cfg.only711, b.only711); st.cfg.only711 = b.only711; n++; }
    if (file) { st.seriesInfo = { at: now(), by: u.id, file: b.file }; log(st, u, 'นำเข้า Product Master', b.file, '', rows.length + ' SKU'); } return { ok: true, changed: n };
  } };

  /* ---------- ตั้งค่า ---------- */
  GET['/settings/zones'] = (st, u) => { needData(u); const q = {}, b = model(st).batch; for (const r of b ? rowsOf(b) : []) q[r[1]] = (q[r[1]] || 0) + r[4]; return { zones: zonesOf(st).map(z => ({ zone: z, cond: condZ(st, z), on: !!st.zones[z], isNew: !(z in st.zones), qty: q[z] || 0 })).sort((a, c) => c.isNew - a.isNew || (a.zone < c.zone ? -1 : 1)) }; };
  /** {zones:[{zone, cond?, on?}]} ส่งเฉพาะ Zone ที่เปลี่ยน · สภาพ กับ นับเข้า Quota เป็นคนละค่า · Zone ใหม่ที่บันทึกแล้ว = รู้จัก */
  PUT['/settings/zones'] = (st, u, q, b) => {
    need(u, 'zones'); const all = zonesOf(st), nm = c => (R.COND_TH[c] || R.COND_TH.none)[0]; let n = 0; for (const x of b.zones || []) {
      if (!all.includes(x.zone)) fail(404, 'ไม่พบ Zone ' + x.zone); if (x.cond != null && x.cond !== '' && !ZCOND.includes(x.cond)) fail(400, 'สภาพไม่ถูกต้อง');
      const c0 = condZ(st, x.zone), on0 = st.zones[x.zone]; if (x.cond != null && x.cond !== c0) { log(st, u, 'ตั้งสภาพ Zone', x.zone, nm(c0), nm(x.cond)); st.cond[x.zone] = x.cond; n++; } const on = x.on == null ? !!on0 : !!x.on; if (on !== on0) { log(st, u, 'ตั้ง Zone', x.zone, on0 == null ? 'ใหม่' : on0 ? 'นับเข้า Quota' : 'ไม่นับ', on ? 'นับเข้า Quota' : 'ไม่นับ'); st.zones[x.zone] = on; n++; }
    } return { ok: true, changed: n };
  };
  /** parked = ช่องทางที่ยังไม่รู้จัก ยังไม่หัก Quota · docs = บรรทัดเอกสารที่พักไว้ */
  GET['/settings/usage-map'] = (st, u) => { needData(u); const P = model(st).U.parked, g = {}; for (const l of P) { const k = R.normCh(l.ch), o = g[k] ||= { ch: l.ch || '(ว่าง)', lines: 0, qty: 0 }; o.lines++; o.qty += l.net; } return { map: Object.keys(st.usageMap).sort().filter(k => u.all || u.pools.includes(st.usageMap[k])).map(k => ({ ch: k, pool: st.usageMap[k] })), parked: u.all ? Object.values(g) : [], docs: u.all ? P.map(l => ({ doc: l.doc, line: l.line, date: l.date, type: l.type, ch: l.ch, sku: l.sku, qty: l.net })) : [] }; };
  PUT['/settings/usage-map'] = (st, u, q, b) => { need(u, 'map'); for (const x of b.map) { const k = R.normCh(x.ch); if (!k) continue; if (x.pool && x.pool !== '-' && !st.pools.some(p => p.id === x.pool)) fail(400, 'ไม่พบก้อน ' + x.pool); if ((st.usageMap[k] || '') !== (x.pool || '')) log(st, u, 'จับคู่ช่องทาง TRCLOUD', k, st.usageMap[k] || 'รอจับคู่', x.pool || 'รอจับคู่'); if (x.pool) st.usageMap[k] = x.pool; else delete st.usageMap[k]; } return { ok: true }; };
  GET['/settings/roles'] = (st, u) => needData(u) && ({ roles: st.roles, pools: poolsOf(st), rights: RIGHTS });
  PUT['/settings/roles'] = (st, u, q, b) => { need(u, 'admin'); for (const x of b.roles || []) { const r = st.roles.find(y => y.id === x.id); if (!r) continue; const p = x.pools.filter(y => st.pools.some(z => z.id === y)), c = x.can.filter(y => RIGHTS.includes(y)); if (r.id === 'Root Admin' && !c.includes('admin')) fail(400, 'Root Admin ต้องมีสิทธิ์ตั้งค่า'); const o = r.pools.join() + ' / ' + r.can.join(); if (o !== p.join() + ' / ' + c.join()) log(st, u, 'ตั้งสิทธิ์', r.id, o, p.join() + ' / ' + c.join()); r.pools = p; r.can = c; } if (b.order) { const o = poolsOf(st).map(p => p.id).join(' → '); b.order.forEach((id, i) => { const p = st.pools.find(y => y.id === id); if (p) p.order = i + 1; }); const n = poolsOf(st).map(p => p.id).join(' → '); if (o !== n) log(st, u, 'ตั้งลำดับก้อน', '', o, n); } return { ok: true }; };
  GET['/audit'] = (st, u) => { need(u, 'admin'); return { audit: st.audit.slice(-200).reverse() }; };

  /* ================================================================ mock — ชุดจัดสรร */
  const LIVE = ['draft', 'submitted'], STATUS = { draft: 'ร่าง', submitted: 'รออนุมัติ', approved: 'อนุมัติแล้ว', discarded: 'ทิ้งแล้ว' }, SYS = { id: 'ระบบ', can: [] }, has = (u, r) => u.can.includes(r);
  /** วันที่ใช้คิดอายุของชุด · ชุดที่ยังไม่มีผลและเลยวันแล้ว = วันนี้ */
  const dayS = s => s.effectiveAt ? R.dn(s.asOf) : Math.max(today(), R.dn(s.asOf));
  const whoApprove = (st, s) => { const l = st.roles.filter(r => r.can.includes('approve') && r.id !== s.by); return (l.find(r => r.can.includes('lock')) || l[0] || { id: 'ผู้อนุมัติ' }).id; };
  const sentPools = s => [...new Set(Object.values(s.lines).flatMap(l => Object.keys(l.nw)))];
  const whoNote = (st, s) => { const ps = sentPools(s); return st.roles.filter(r => r.can.includes('note') && !r.can.includes('admin') && r.id !== s.by && r.pools.some(p => ps.includes(p))); };
  const mark = (s, u, act, note, pools) => { s.log.push({ at: now(), by: u.id, act, note: note || '', pools: pools || null }); s.savedAt = now(); };
  function newSet(st, u, asOf) {
    const ym = asOf.slice(2, 7).replace('-', ''), t = now(), s = { id: 's' + st.seq++, no: 'QS-' + ym + '-' + String(st.sets.filter(x => (x.no || '').startsWith('QS-' + ym + '-')).length + 1).padStart(3, '0'), asOf, status: 'draft', step: 1, method: '', start: 'rem', month: null, only: null, by: u.id, byLock: has(u, 'lock'), at: t, savedAt: t, lines: {}, edNo: 0, exp: null, imp: null, back: null, effectiveAt: null, log: [], seen: {}, rev: 1 };
    st.sets.push(s); return s;
  }
  const asOfOk = v => { const d = dayOf(v); if (d < today() || d > today() + AHEAD) fail(400, 'จัดสรร ณ เลือกได้ตั้งแต่วันนี้ถึง ' + AHEAD + ' วันข้างหน้า'); return R.iso(d); };
  /** มีผล: อนุมัติสะสม = ใช้ไปสะสม ณ ตอนนั้น + Quota ใหม่ (เขียนเฉพาะช่องที่แก้ ช่องอื่นไม่ถูกแตะ) + บันทึกภาพรวมทุก SKU */
  function applySet(st, s, u, at) {
    const used = model(st).U.used; s.snap = {}; for (const k in s.lines) { const o = s.snap[k] = {}; for (const pl in s.lines[k].nw) { const x = quotaOf(st, pl, k), v = R.toNum(s.lines[k].nw[pl]); o[pl] = { rem0: x.rem, rem1: v }; R.quotaSet(st.quota, used, st.base, pl, k, v); if (x.rem !== v) log(st, u, 'จัดสรร Quota', s.no + ' ' + k + ' ' + pl, x.rem, v); } }
    s.effectiveAt = at; takeSnap(st, s, R.dn(s.asOf), at);
  }
  /** อนุมัติทั้งชุด · วันนี้หรือเลยวันแล้ว = มีผลทันที · ล่วงหน้า = รอถึงวันนั้น · แจ้งผู้จัดการของก้อนที่ถูกแก้ */
  function approveNow(st, s, u) {
    const t = todayISO(), n = Object.keys(s.lines).length; s.status = 'approved'; s.decidedAt = now(); s.decidedBy = u.id; if (s.asOf < t) { mark(s, SYS, 'ปรับ จัดสรร ณ', dText(s.asOf) + ' → ' + dText(t)); s.asOf = t; }
    const later = s.asOf > t; mark(s, u, 'อนุมัติทั้งชุด', n + ' SKU' + (later ? ' · มีผล ' + dText(s.asOf, 1) : '')); if (!later) applySet(st, s, u, now());
    const to = whoNote(st, s), ps = sentPools(s); for (const r of to) st.notes.push({ id: 'n' + st.seq++, to: r.id, set: s.id, pools: ps.filter(p => r.pools.includes(p)), at: now(), seen: 0 }); return { ok: true, approved: n, effective: s.asOf, later, notified: to.map(r => r.id) };
  }
  /** ชุดที่อนุมัติล่วงหน้าไว้ เริ่มใช้เมื่อถึงวัน (จริง = งานตอนเที่ยงคืนฝั่ง Server) · เรียกซ้ำได้ ผลเท่าเดิม */
  function tick(st) { const t = todayISO(); for (const s of st.sets.filter(x => x.status === 'approved' && !x.effectiveAt && x.asOf <= t).sort((a, b) => a.asOf < b.asOf ? -1 : a.asOf > b.asOf ? 1 : a.decidedAt - b.decidedAt)) { applySet(st, s, SYS, Date.parse(s.asOf + 'T00:00:00+07:00')); mark(s, SYS, 'เริ่มใช้', dText(s.asOf, 1)); } schedule(st); }

  const seesSet = (st, u, s) => u.all || s.by === u.id || (s.status !== 'draft' && sentPools(s).some(p => u.pools.includes(p)));
  const getSet = (st, u, id) => { const s = st.sets.find(x => x.id === id && x.status !== 'discarded'); if (!s || !seesSet(st, u, s)) fail(404, 'ไม่พบชุดจัดสรรนี้'); return s; };
  const revOk = (s, rev) => { if (rev !== s.rev) fail(409, 'ข้อมูลถูกแก้แล้ว กรุณาโหลดใหม่', 'stale'); };
  const canEdit = (u, s) => s.status === 'draft' && has(u, 'set') && s.by === u.id;

  /* ---------- ช่อง = SKU × ก้อน · lines เก็บเฉพาะช่องที่แก้ ช่องที่ไม่อยู่ใน nw = เท่าปัจจุบันล่าสุดเสมอ ---------- */
  const lineOf = (s, k) => s.lines[k] ||= { nw: {}, ed: {} }, tidy = (s, k) => { const l = s.lines[k]; if (l && !Object.keys(l.nw).length && !Object.keys(l.ed).length && !l.back) delete s.lines[k]; };
  /** ช่องที่ถูกแก้ในชุดอื่นที่รออนุมัติ → Map('sku|ก้อน' → ชุด) · ชุดร่างไม่จองอะไร */
  const busyOf = (st, not) => { const m = new Map(); for (const s of st.sets) if (s.id !== not && s.status === 'submitted') for (const k in s.lines) for (const p in s.lines[k].nw) m.set(k + '|' + p, s); return m; };
  /** ช่องที่ชุดอนุมัติล่วงหน้าจะเปลี่ยนให้เมื่อถึงวันเริ่ม (หลายชุด = วันที่ใกล้สุด) */
  const schedOf = st => { const m = new Map(); for (const s of st.sets.filter(x => x.status === 'approved' && !x.effectiveAt).sort((a, b) => a.asOf < b.asOf ? 1 : a.asOf > b.asOf ? -1 : a.decidedAt - b.decidedAt)) for (const k in s.lines) for (const p in s.lines[k].nw) m.set(k + '|' + p, { n: R.toNum(s.lines[k].nw[p]), day: dText(s.asOf, 1) }); return m; };
  const nwOf = (s, k, busy) => { const nw = (s.lines[k] || { nw: {} }).nw; return busy && busy.size ? Object.fromEntries(Object.entries(nw).filter(e => !busy.has(k + '|' + e[0]))) : nw; };
  /** ช่องที่แก้จริง (ต่างจากปัจจุบัน) ของชุดร่าง */
  const cellsOf = (st, s) => Object.keys(s.lines).flatMap(k => Object.keys(s.lines[k].nw).filter(p => R.toNum(s.lines[k].nw[p]) !== quotaOf(st, p, k).rem).map(p => ({ sku: k, pool: p })));
  const editedN = (st, s) => s.status === 'draft' ? new Set(cellsOf(st, s).map(c => c.sku)).size : Object.keys(s.lines).length;
  /** ช่องที่แก้ไว้ แต่ชุดอื่นส่งไปก่อนแล้ว */
  const clashOf = (st, s, busy) => cellsOf(st, s).filter(c => busy.has(c.sku + '|' + c.pool)).map(c => ({ ...c, no: busy.get(c.sku + '|' + c.pool).no }));
  const lineCheck = (st, s, k, busy) => { const pools = poolsOf(st); return R.checkSku(evalDay(st, dayS(s)).bySku.get(k) || null, pools, remOf(st, k, pools), nwOf(s, k, busy)); };
  const signAll = (st, s) => { s.sig = {}; for (const k in s.lines) s.sig[k] = R.checkSig(lineCheck(st, s, k)); };

  /** ของที่ใช้ร่วมกันทุกแถวของชุด · z = ภาพรวมที่บันทึกตอนอนุมัติ (ชุดที่มีผลแล้วอ่านจากตรงนี้) */
  function ctxOf(st, u, s) {
    const pools = poolsOf(st), z = s.effectiveAt ? st.snaps.find(x => x.id === s.id) || null : null, draft = s.status === 'draft';
    return { pools, vis: pools.filter(p => u.pools.includes(p.id)), see: p => u.pools.includes(p), nm: poolName(st), ev: s.effectiveAt ? null : evalDay(st, dayS(s)), busy: draft ? busyOf(st, s.id) : null, sched: draft ? schedOf(st) : null, z, zr: z ? new Map(z.rows.map(r => [r[0], r])) : null };
  }
  /** 1 แถวของชุด เฉพาะก้อนที่ผู้ใช้เห็น · คนที่เห็นไม่ครบไม่รู้ชื่อ / ยอดของก้อนอื่น · pools[ก้อน] = {avail, rem: ปัจจุบัน, nw: ใหม่, ch: ช่องนี้เปลี่ยน, busy?, soon?} */
  function lineView(st, u, s, k, x) {
    const l = s.lines[k] || { nw: {}, ed: {} }, see = x.see, out = { sku: k, name: nameOf(st, k), series: seriesOf(st, k), bal: 0, pools: {}, changed: [], cut: [], short: [], bad: [], moved: [], sel: !s.only || s.only.includes(k), back: l.back || '', reason: (l.reason === 'อื่น ๆ' ? l.reasonText : l.reason) || '', hidden: false, tot: 0 };
    const end = () => { out.warn = out.st === 'bad' || out.short.length > 0 || out.cut.length > 0 || out.hidden; out.text = R.checkText(out, x.nm); if (out.hidden) out.text = (out.short.length || out.cut.length ? out.text + ' · ' : '') + '⚠ กระทบก้อนอื่น ใช้ Lot เดียวกัน'; return out; };
    if (s.effectiveAt) {   // มีผลแล้ว = ตามที่บันทึกตอนอนุมัติ
      const y = x.zr && x.zr.get(k), sn = (s.snap || {})[k] || {}; out.bal = y ? y[1] : null; out.short = y ? y[4].filter(a => see(a[0])).map(a => ({ pool: a[0], n: a[1], why: a[2] || '' })) : [];
      for (const p of x.vis) { const a = y && y[2][x.z.pools.indexOf(p.id)], c = sn[p.id], r = c ? c.rem0 : a ? a[3] : null, v = c ? c.rem1 : r; out.pools[p.id] = { avail: a ? a[0] : null, rem: r, nw: v, ch: !!c }; out.tot += v || 0; if (c) { out.changed.push(p.id); if (p.lock && c.rem1 < c.rem0) out.cut.push(p.id); } }
      out.st = out.short.length ? 'short' : out.changed.length ? 'ok' : 'same'; return end();
    }
    const r = x.ev.bySku.get(k) || null, rem = remOf(st, k, x.pools), nw = nwOf(s, k, x.busy), c = R.checkSku(r, x.pools, rem, nw); out.st = c.st; out.bal = r ? r.bal : 0;
    out.short = c.short.filter(y => see(y.pool)); out.bad = c.bad.filter(y => see(y.pool)); out.cut = c.cut.filter(see); out.changed = s.status === 'draft' ? c.changed.concat(c.bad.map(y => y.pool)).filter(see) : Object.keys(nw).filter(see);
    if (!u.all && c.changed.length && c.short.length) { const h = y => y.short.filter(z => !see(z.pool)).reduce((a, z) => a + z.n, 0); out.hidden = h(c) > h(R.checkSku(r, x.pools, rem, {})); } if (c.st === 'short' && !out.short.length) out.st = 'ok';
    for (const p of x.vis) { const key = k + '|' + p.id, b = x.busy && x.busy.get(key), d = x.sched && x.sched.get(key), o = out.pools[p.id] = { avail: r ? r.pool[p.id].avail : 0, rem: rem[p.id], nw: c.bad.some(y => y.pool === p.id) ? nw[p.id] : c.val[p.id], ch: out.changed.includes(p.id), want: c.want[p.id], given: c.given[p.id] }; if (b) o.busy = b.no; if (d) o.soon = d; if (l.cur && p.id in l.cur) o.sent = l.cur[p.id]; out.tot += c.val[p.id]; }
    out.moved = (l.moved || []).filter(y => see(y.pool)); return end();
  }
  const waitFile = s => s.status === 'draft' && s.method === 'excel' && !!s.exp && !(s.imp && s.imp.at > s.exp.at) && s.step === 3;
  function setHead(st, u, s) {
    const act = canEdit(u, s) ? 'edit' : s.status === 'submitted' && has(u, 'approve') && s.by !== u.id ? 'approve' : 'view', later = s.status === 'approved' && !s.effectiveAt;
    const state = s.status === 'draft' ? (s.back ? 'ถูกส่งกลับ ' + (s.only || []).length + ' SKU' : 'ร่าง · Step ' + '①②③④⑤'[s.step - 1] + (waitFile(s) ? ' รอไฟล์กลับ' : '')) : s.status === 'submitted' ? 'รอ ' + whoApprove(st, s) + ' อนุมัติ' : 'อนุมัติแล้ว' + (later ? ' · มีผล ' + dText(s.asOf) : ''), note = st.notes.find(x => x.to === u.id && x.set === s.id && !x.seen);
    return { id: s.id, no: s.no, asOf: R.iso(dayS(s)), asOfText: dText(R.iso(dayS(s)), 1), status: s.status, state, later, step: s.step, method: s.method, start: s.start, month: s.month, by: s.by, at: s.at, savedAt: s.savedAt, submittedAt: s.submittedAt || null, decidedAt: s.decidedAt || null, decidedBy: s.decidedBy || '', effectiveAt: s.effectiveAt || null, back: s.back, n: editedN(st, s), rev: s.rev, exp: s.exp ? { at: s.exp.at, by: s.exp.by, n: s.exp.n } : null, imp: s.imp, waitFile: waitFile(s), act, mine: act === 'approve' || (act === 'edit' && !!s.back), note: note ? note.pools : null };
  }
  /** ชุดเต็ม · ร่าง = ทุก SKU · ส่งแล้ว = เฉพาะ SKU ที่เปลี่ยน · sum = ยอดทั้งชุดทุก SKU ต่อก้อน (ขาด = เฉพาะ SKU ที่เปลี่ยน) */
  function setView(st, u, s) {
    const x = ctxOf(st, u, s), edit = canEdit(u, s), draft = s.status === 'draft', keys = s.effectiveAt ? (x.z ? x.z.rows.map(r => r[0]) : Object.keys(s.snap || {})) : [...new Set([...skusOf(st), ...Object.keys(s.lines)])].sort(), all = keys.map(k => lineView(st, u, s, k, x)), act = all.filter(r => r.changed.length), mine = all.filter(r => r.sel), clash = draft ? clashOf(st, s, x.busy).filter(c => x.see(c.pool)) : [], b = model(st).batch;
    const sum = x.vis.map(p => { const o = { id: p.id, name: p.name, group: p.group || '', lock: p.lock, from: 0, nw: 0, up: 0, dn: 0, n: 0, short: 0 }; for (const r of all) { const c = r.pools[p.id], v = Number.isFinite(c.nw) ? c.nw : 0; o.from += c.rem || 0; o.nw += v; if (!r.changed.length) continue; o.short += (r.short.find(y => y.pool === p.id) || { n: 0 }).n; if (c.ch) { const d = v - (c.rem || 0); o.n++; if (d > 0) o.up += d; else o.dn += d; } } return o; });
    return { ...setHead(st, u, s), only: !!s.only, rows: draft ? all : act, sum, clash, approver: whoApprove(st, s), notify: whoNote(st, s).filter(r => u.all || r.pools.some(p => u.pools.includes(p))).map(r => r.id), src: s.effectiveAt ? { stock: x.z ? x.z.stock || null : null, usage: x.z ? x.z.usage || null : null } : { stock: b ? b.asOf : null, usage: st.usageInfo ? st.usageInfo.asOf : null },
      count: { all: mine.length, total: all.length, act: act.length, bad: all.filter(r => r.st === 'bad').length, warn: mine.filter(r => r.warn).length, short: act.filter(r => r.short.length).length, other: all.filter(r => !r.changed.length && r.short.length).length },
      can: { edit, cells: edit ? x.vis.map(p => p.id) : [], decide: s.status === 'submitted' && has(u, 'approve') && s.by !== u.id, own: s.status === 'submitted' && has(u, 'approve') && s.by === u.id, discard: draft && (s.by === u.id || has(u, 'approve')) }, log: s.log.filter(y => u.all || s.by === u.id || !y.pools || y.pools.some(p => u.pools.includes(p))).map(y => ({ at: y.at, by: y.by, act: y.act, note: y.note })) };
  }
  const planMonths = (st, u) => Object.keys(st.plan).filter(m => m >= todayISO().slice(0, 7) && u.pools.some(p => Object.keys(st.plan[m][p] || {}).length)).sort();
  /** ชุดร่างของคนนี้ (มีได้ 1 ชุด · ชุดที่ถูกส่งกลับไม่นับ) ใหม่สุดก่อน */
  const draftsOf = (st, u) => st.sets.filter(s => s.status === 'draft' && !s.back && s.by === u.id).sort((a, b) => b.savedAt - a.savedAt), loseN = (st, u) => draftsOf(st, u).reduce((a, s) => a + editedN(st, s), 0);   // ข้อมูลรุ่นก่อนมีร่างค้างได้หลายชุด: เริ่มชุดใหม่ = ทิ้งทุกร่าง จึงนับรวม

  GET['/alloc-sets'] = (st, u) => { const l = st.sets.filter(s => s.status !== 'discarded' && seesSet(st, u, s)).slice(-80).map(s => setHead(st, u, s)).reverse(), w = s => s.mine ? 0 : s.act === 'edit' ? 1 : s.note ? 2 : 3; return { sets: l.map((s, i) => [s, i]).sort((a, b) => w(a[0]) - w(b[0]) || a[1] - b[1]).map(x => x[0]) }; };
  /** Step ① · วันที่เลือกได้ + เดือนที่มีแผนขาย · q = {as_of?} */
  GET['/alloc-sets/start'] = (st, u, q) => {
    need(u, 'set', 'บัญชีนี้สร้างชุดจัดสรรไม่ได้'); const a = q.as_of ? asOfOk(q.as_of) : todayISO(), last = allocs(st)[0], ms = planMonths(st, u), near = +a.slice(8) > 15 ? R.addMonth(a.slice(0, 7), 1) : a.slice(0, 7);
    return { asOf: a, min: todayISO(), max: R.iso(today() + AHEAD), last: last ? { text: last.text, days: today() - R.dn(last.asOf) } : null, months: ms.map(m => ({ id: m, text: monText(m) })), month: ms.includes(near) ? near : ms[0] || null };
  };
  GET['/alloc-sets/:id'] = (st, u, q, b, p) => setView(st, u, getSet(st, u, p.id));
  GET['/alloc-sets/:id/lots'] = (st, u, q, b, p) => { const s = getSet(st, u, p.id), d = dayS(s), r = evalDay(st, d).bySku.get(q.sku); if (!(q.sku in s.lines) && !canEdit(u, s)) fail(404, 'ไม่มี SKU นี้ในชุด'); if (s.effectiveAt) fail(409, 'ชุดนี้มีผลแล้ว ดู Lot ได้ที่แท็บ ภาพรวม'); const x = ctxOf(st, u, s), c = lineCheck(st, s, q.sku, x.busy); return { asOf: R.iso(d), lots: r ? lotRows(r, d, x.vis, visCh(st, u), c) : [], noexp: model(st).L.noexp.get(q.sku) || 0, row: lineView(st, u, s, q.sku, x) }; };
  /** ค่าตั้งต้นจากแผนขาย: ใส่ในช่อง ใหม่ เฉพาะช่องที่คนยังไม่เคยแตะ · กลับไปเริ่มจาก Quota ปัจจุบัน = เอาค่าที่ใส่ให้ออก */
  function prefill(st, u, s) {
    const P = s.start === 'plan' ? st.plan[s.month] || {} : {}, busy = busyOf(st, s.id); for (const k in s.lines) { const l = s.lines[k]; for (const p in l.pre || {}) if (!(p in l.ed)) delete l.nw[p]; delete l.pre; }
    for (const p of u.pools) for (const k in P[p] || {}) { if (p in (s.lines[k] || { ed: {} }).ed || busy.has(k + '|' + p) || P[p][k] === quotaOf(st, p, k).rem) continue; const l = lineOf(s, k); l.nw[p] = P[p][k]; (l.pre ||= {})[p] = P[p][k]; } for (const k in s.lines) tidy(s, k);
  }
  const setStart = (st, u, s, b) => { if (b.start !== 'plan') { s.start = 'rem'; s.month = null; } else { if (!planMonths(st, u).includes(b.month)) fail(400, 'ไม่มีแผนขายของเดือนนี้'); s.start = 'plan'; s.month = b.month; } prefill(st, u, s); };
  /** เริ่มชุดใหม่ {as_of, start:'rem'|'plan', month, replace?} · ชุด = ทุก SKU · มีร่างค้างอยู่ = 409 'draft' จนกว่าจะ replace (ทิ้งร่างเดิม) */
  POST['/alloc-sets'] = (st, u, q, b) => {
    need(u, 'set', 'บัญชีนี้สร้างชุดจัดสรรไม่ได้'); const a = asOfOk(b.as_of), old = draftsOf(st, u); if (old.length && !b.replace) fail(409, 'มีชุดร่าง ' + old[0].no + ' ค้างอยู่', 'draft', { id: old[0].id, n: loseN(st, u) });
    for (const o of old) { o.status = 'discarded'; o.rev++; log(st, u, 'ทิ้งชุดร่าง', o.no, editedN(st, o) + ' SKU', 'เริ่มชุดใหม่'); } const s = newSet(st, u, a); setStart(st, u, s, b); s.step = 2; mark(s, u, 'สร้างชุด', s.start === 'plan' ? 'เริ่มจากแผนขาย ' + monText(s.month) : 'เริ่มจาก Quota ปัจจุบัน'); log(st, u, 'สร้างชุดจัดสรร', s.no, '', a); return { id: s.id };
  };
  /** แก้ 1 ช่อง · ว่าง = 0 · เท่าปัจจุบัน หรือ reset = ไม่เปลี่ยน (จำไว้ว่าคนแตะแล้ว แผนขายจะไม่เติมทับ) */
  function putCell(st, u, s, k, pool, val, busy, reset) {
    if (!u.pools.includes(pool)) fail(403, 'บัญชีนี้แก้ก้อน ' + pool + ' ไม่ได้', 'forbidden'); const b = busy.get(k + '|' + pool); if (b) fail(409, 'ช่องนี้รออนุมัติใน ' + b.no, 'cell-busy', { cells: [{ sku: k, pool, no: b.no }] });
    const l = lineOf(s, k), had = pool in l.nw, rem = quotaOf(st, pool, k).rem, x = reset ? rem : R.useVal(val), v = Number.isNaN(x) ? String(val).slice(0, 20) : x; if (v === rem) { if (had) { delete l.nw[pool]; l.ed[pool] = ++s.edNo; } } else if (!had || l.nw[pool] !== v) { l.nw[pool] = v; l.ed[pool] = ++s.edNo; } tidy(s, k);
  }
  const fitSku = (st, u, s, k, busy) => { const pools = poolsOf(st), c = lineCheck(st, s, k, busy); let n = 0; for (const x of c.short) if (u.pools.includes(x.pool) && !busy.has(k + '|' + x.pool) && !pools.find(y => y.id === x.pool).lock) { putCell(st, u, s, k, x.pool, c.given[x.pool], busy); n++; } return n; };
  /** บันทึกร่าง · {rev, step?, method?, as_of?, start?, month?, cells?:[{sku, pool, val} | {sku, pool, reset:true}], ack?, fit?:[sku], discard?} · light = ไม่แตะ Stock / Quota จึงใช้ผลคำนวณเดิมต่อได้ */
  PUT['/alloc-sets/:id'] = { light: true, fn: (st, u, q, b, p) => {
    const s = getSet(st, u, p.id); if (b.discard) { if (s.status !== 'draft' || !(s.by === u.id || has(u, 'approve'))) fail(403, 'ทิ้งชุดนี้ไม่ได้', 'forbidden'); revOk(s, b.rev); log(st, u, 'ทิ้งชุดร่าง', s.no, editedN(st, s) + ' SKU', ''); s.status = 'discarded'; s.rev++; return { ok: true }; }
    if (!canEdit(u, s)) { if (s.status !== 'draft') fail(409, 'ชุดนี้' + STATUS[s.status] + ' แก้ไม่ได้'); fail(403, has(u, 'set') ? 'แก้ได้เฉพาะชุดที่ตัวเองสร้าง' : 'บัญชีนี้ไม่มีสิทธิ์ทำรายการนี้', 'forbidden'); }
    revOk(s, b.rev); const busy = busyOf(st, s.id), all = new Set(skusOf(st)), okSku = k => { if (!s.lines[k] && !all.has(k) && !known(st, k)) fail(404, 'ไม่พบ SKU ' + k); if (s.only && !s.only.includes(k)) fail(409, 'แก้ได้เฉพาะ SKU ที่ถูกส่งกลับ'); }; if (b.as_of) s.asOf = asOfOk(b.as_of);
    if (b.start && !s.only && (b.start !== s.start || (b.start === 'plan' && b.month !== s.month))) setStart(st, u, s, b); if (b.method) s.method = b.method === 'excel' ? 'excel' : 'sys';
    if (b.ack) for (const c of clashOf(st, s, busy)) { delete s.lines[c.sku].nw[c.pool]; tidy(s, c.sku); }
    for (const c of b.cells || []) { okSku(c.sku); putCell(st, u, s, c.sku, c.pool, c.val, busy, c.reset); }
    let fit = 0; for (const k of b.fit || []) { okSku(k); fit += fitSku(st, u, s, k, busy); }
    if (b.step) {
      const n = Math.max(s.only ? 2 : 1, Math.min(5, b.step | 0)); if (n > s.step + 1) fail(409, 'ข้าม Step ไม่ได้'); if (n >= 3 && !s.method) fail(422, 'เลือกวิธีก่อน');
      if (n === 5) { const c = setView(st, u, s).count; if (c.bad) fail(422, 'มี ' + c.bad + ' SKU ที่ต้องแก้'); if (!c.act) fail(422, 'ยังไม่มี SKU ที่เปลี่ยน'); } s.step = n;
    }
    s.savedAt = now(); s.rev++; return { ...setView(st, u, s), fit };
  } };
  POST['/alloc-sets/:id/check'] = { read: true, fn: (st, u, q, b, p) => setView(st, u, getSet(st, u, p.id)) };
  /** Step ③ แบบ Excel · จำว่า Export แล้ว + ส่งข้อมูลให้สร้างไฟล์ (ทุก SKU · เฉพาะก้อนที่ผู้ใช้เห็น) */
  POST['/alloc-sets/:id/export'] = (st, u, q, b, p) => {
    const s = getSet(st, u, p.id); if (!canEdit(u, s)) fail(403, 'Export Template ได้เฉพาะผู้จัดสรรชุดนี้', 'forbidden'); revOk(s, b.rev); const rows = setView(st, u, s).rows.filter(r => r.sel);
    s.method = 'excel'; s.step = 3; s.exp = { at: now(), by: u.id, n: rows.length, ed: s.edNo }; s.rev++; mark(s, u, 'Export Template', rows.length + ' SKU'); log(st, u, 'Export Template', s.no, '', rows.length + ' SKU'); const a = R.iso(dayS(s));
    return { rev: s.rev, meta: { set: s.id, no: s.no, asOf: a, asOfText: dText(a, 1), ed: s.edNo, by: u.name, at: s.exp.at }, pools: visPools(st, u), rows: rows.map(r => ({ sku: r.sku, name: r.name, series: r.series, bal: r.bal, pools: Object.fromEntries(Object.entries(r.pools).map(([k, c]) => [k, { avail: c.avail, rem: c.rem, nw: c.nw, busy: c.busy || '' }])) })) };
  };
  /** {rev, file, set, ed, rows:[{sku, name, vals, was, rem}], blank?, mode?:'merge'|'replace'} · เทียบกับเลขตอน Export (was) เท่าเดิม = ไม่เปลี่ยน · ผ่าน = ค่าเข้าชุด แล้วไป Step ④ · ไม่ผ่าน = ชุดไม่เปลี่ยน */
  POST['/alloc-sets/:id/import'] = (st, u, q, b, p) => {
    const s = getSet(st, u, p.id); if (!canEdit(u, s)) fail(403, 'Import ได้เฉพาะผู้จัดสรรชุดนี้', 'forbidden'); revOk(s, b.rev);
    if (b.set !== s.id) { const o = st.sets.find(x => x.id === b.set); fail(409, 'ไฟล์เป็นของชุด ' + (o && seesSet(st, u, o) ? o.no : 'อื่น') + ' ไม่ใช่ ' + s.no + ' · กรุณา Export จากชุดนี้', 'set'); }
    const val = v => (n => Number.isNaN(n) ? String(v).slice(0, 20) : n)(R.useVal(v)), vis = visPools(st, u), busy = busyOf(st, s.id), all = new Set([...skusOf(st), ...Object.keys(s.lines)]), seen = {}, dup = [], miss = [], rows = [];
    for (const r of b.rows || []) { if (seen[r.sku]) { dup.push(r.sku); continue; } seen[r.sku] = 1; const w = r.was || {}; if (!Object.keys(w).length || !(s.only ? s.only.includes(r.sku) : all.has(r.sku) || known(st, r.sku))) { if (Object.keys(r.vals).some(x => val(r.vals[x]) !== val(w[x]))) miss.push(r.sku); continue; } rows.push(r); }
    if (dup.length) fail(422, 'SKU ซ้ำในไฟล์: ' + dup.slice(0, 5).join(' · '));
    const cells = r => vis.filter(x => x.id in r.vals && x.id in r.was).map(x => ({ sku: r.sku, p: x.id, v: val(r.vals[x.id]), w: val(r.was[x.id]), rem: r.rem[x.id], e: R.blank(r.vals[x.id]), lock: busy.has(r.sku + '|' + x.id) })), diff = c => c.v !== c.w, open = rows.flatMap(r => cells(r).filter(c => diff(c) && !c.lock)), locked = rows.flatMap(r => cells(r).filter(c => diff(c) && c.lock)).length;
    const nil = open.filter(c => c.e), group = l => [...new Set(l.map(c => c.sku))]; if (nil.length && !b.blank) fail(409, 'ช่องว่าง ' + nil.length + ' ช่อง (' + group(nil).length + ' SKU) จะเป็น 0', 'blank', { cells: nil.length, skus: group(nil).length, list: group(nil).map(k => ({ sku: k, name: nameOf(st, k), pools: nil.filter(c => c.sku === k).map(c => ({ pool: c.p, from: c.w })) })) });
    const since = (k, x) => ((s.lines[k] || { ed: {} }).ed[x] || 0) > (b.ed || 0), chg = group(open), sys = Object.keys(s.lines).filter(k => vis.some(x => since(k, x.id))); if (sys.length && !b.mode) fail(409, 'หลัง Export มีการแก้ในระบบ ' + sys.length + ' SKU เลือกว่าจะรวมอย่างไร', 'choose', { sys: sys.length, file: chg.length, both: chg.filter(k => sys.includes(k)).length });
    /* ใส่ค่าจากไฟล์ · เท่าปัจจุบันตอน Export = ไม่เปลี่ยน */
    const put = c => putCell(st, u, s, c.sku, c.p, c.v, busy, c.v === c.rem), byRow = new Map(rows.map(r => [r.sku, cells(r)]));
    if (b.mode === 'replace') for (const k of sys) for (const x of vis) if (since(k, x.id) && !busy.has(k + '|' + x.id)) { const c = (byRow.get(k) || []).find(y => y.p === x.id); if (c) put(c); else putCell(st, u, s, k, x.id, 0, busy, true); }
    for (const k of chg) for (const c of byRow.get(k)) if (!c.lock && (diff(c) || since(k, c.p))) put(c);
    for (const k of chg) { const r = rows.find(y => y.sku === k), m = vis.filter(x => r.rem[x.id] != null && r.rem[x.id] !== quotaOf(st, x.id, k).rem).map(x => ({ pool: x.id, from: r.rem[x.id], to: quotaOf(st, x.id, k).rem })); if (m.length && s.lines[k]) s.lines[k].moved = m; }
    s.imp = { at: now(), by: u.id, file: String(b.file || '').slice(0, 120), n: chg.length }; s.method = 'excel'; s.step = 4; s.rev++; const nt = chg.length + ' SKU ที่แก้' + (miss.length ? ' · ข้าม ' + miss.length + ' SKU ที่ไม่อยู่ในชุด' : '') + (locked ? ' · ข้าม ' + locked + ' ช่องที่รออนุมัติในชุดอื่น' : ''); mark(s, u, 'Import Template', nt); log(st, u, 'Import Template', s.no, '', nt);
    return { ...setView(st, u, s), imported: chg.length, skipped: miss, locked };
  };
  POST['/alloc-sets/:id/submit'] = (st, u, q, b, p) => {
    const s = getSet(st, u, p.id); if (s.status !== 'draft') fail(409, 'ชุดนี้' + STATUS[s.status]); if (!canEdit(u, s)) fail(403, 'ส่งได้เฉพาะผู้จัดสรรชุดนี้', 'forbidden'); revOk(s, b.rev);
    const cl = clashOf(st, s, busyOf(st, s.id)); if (cl.length) fail(409, cl.length + ' ช่องถูกแก้ในชุดที่ส่งไปแล้ว', 'cell-busy', { cells: cl.filter(c => u.pools.includes(c.pool)) });
    const c = setView(st, u, s).count; if (c.bad) fail(422, 'มี ' + c.bad + ' SKU ที่ตัวเลขไม่ถูกต้อง'); if (!c.act) fail(422, 'ยังไม่มี SKU ที่เปลี่ยน');
    const miss = srcOf(st, 'D1'); if ((!miss || miss.missed >= 2) && !b.confirmStale) fail(409, miss ? 'ข้อมูล Stock ขาด ' + miss.missed + ' รอบ ยืนยันส่งไหม' : 'ยังไม่มีข้อมูล Stock ยืนยันส่งไหม', 'old-stock');
    /* เก็บเฉพาะช่องที่เปลี่ยน: ปัจจุบันตอนส่ง · ใหม่ · ขาด · สาเหตุ */
    for (const k in s.lines) { const l = s.lines[k]; for (const x in l.nw) if (R.toNum(l.nw[x]) === quotaOf(st, x, k).rem) delete l.nw[x]; if (!Object.keys(l.nw).length) { delete s.lines[k]; continue; } delete l.back; l.cur = {}; for (const x in l.nw) l.cur[x] = quotaOf(st, x, k).rem; l.short = lineCheck(st, s, k).short.map(y => [y.pool, y.n, y.why]); }
    s.byLock = has(u, 'lock'); s.asOf = R.iso(dayS(s)); s.submittedAt = now(); s.back = null; s.only = null; s.step = 5; s.status = 'submitted'; signAll(st, s); s.rev++; const n = Object.keys(s.lines).length; mark(s, u, 'ส่งขออนุมัติ', n + ' SKU'); log(st, u, 'ส่งขออนุมัติ', s.no, '', n + ' SKU'); return { ok: true, n, wait: whoApprove(st, s) };
  };
  const decider = (st, u, id, rev) => { need(u, 'approve', 'บัญชีนี้อนุมัติไม่ได้'); const s = getSet(st, u, id); if (s.by === u.id) fail(403, 'ผู้สร้างชุดอนุมัติชุดของตัวเองไม่ได้', 'own'); if (s.status !== 'submitted') fail(409, 'ชุดนี้' + STATUS[s.status]); revOk(s, rev); return s; };
  /** อนุมัติทั้งชุดครั้งเดียว {rev, confirm} · ตรวจซ้ำด้วยข้อมูลล่าสุด ผลเปลี่ยน = 409 code 'changed' จนกว่าจะ confirm */
  POST['/alloc-sets/:id/approve'] = (st, u, q, b, p) => {
    const s = decider(st, u, p.id, b.rev), nm = poolName(st), chg = Object.keys(s.lines).map(k => ({ k, c: lineCheck(st, s, k) })).filter(x => R.checkSig(x.c) !== s.sig[x.k]).map(x => ({ sku: x.k, name: nameOf(st, x.k), text: R.checkText(x.c, nm) })); if (chg.length && !b.confirm) fail(409, 'ผลตรวจเปลี่ยนจากตอนส่ง ' + chg.length + ' SKU', 'changed', { changed: chg });
    s.rev++; return approveNow(st, s, u);
  };
  /** ส่งกลับบาง SKU {rev, returned:[{sku, reason}]} · ชุดกลับไป Step ③ เฉพาะ SKU นั้น ส่วนอื่นคงค่าเดิม */
  POST['/alloc-sets/:id/return'] = (st, u, q, b, p) => {
    const s = decider(st, u, p.id, b.rev), rs = (b.returned || []).filter(x => s.lines[x.sku]); if (!rs.length) fail(400, 'เลือก SKU ที่ส่งกลับ'); if (rs.some(x => !String(x.reason || '').trim())) fail(400, 'ใส่เหตุผลที่ส่งกลับ');
    for (const x of rs) s.lines[x.sku].back = String(x.reason).trim().slice(0, 200); s.only = rs.map(x => x.sku); s.status = 'draft'; s.step = 3; s.method = 'sys'; s.exp = s.imp = null; s.back = { by: u.id, at: now(), n: rs.length }; s.rev++; mark(s, u, 'ส่งกลับ', rs.length + ' SKU · ' + String(rs[0].reason).trim()); log(st, u, 'ส่งกลับชุด', s.no, '', rs.length + ' SKU'); return { ok: true, n: rs.length };
  };
  POST['/alloc-sets/:id/seen'] = (st, u, q, b, p) => { getSet(st, u, p.id); for (const x of st.notes) if (x.to === u.id && x.set === p.id && !x.seen) x.seen = now(); return { ok: true }; };

  /* ---------- ตัวเรียกของ mock ---------- */
  const compile = (method, table) => Object.keys(table).map(k => { const names = []; return { method, re: new RegExp('^' + k.replace(/:(\w+)/g, (m, n) => { names.push(n); return '([^/]+)'; }) + '$'), names, h: table[k], fixed: !names.length }; });
  const ROUTES = [...compile('GET', GET), ...compile('POST', POST), ...compile('PUT', PUT), ...compile('DELETE', DEL)].sort((a, b) => b.fixed - a.fixed);
  async function mock(method, path, body) {
    const u = new URL(path, 'http://mock'), q = Object.fromEntries(u.searchParams), hit = ROUTES.find(r => r.method === method && r.re.test(u.pathname)); if (!hit) fail(404, 'ไม่พบเส้น ' + method + ' ' + path);
    const p = {}; session(); if (needTick(await read())) await write(tick); hit.re.exec(u.pathname).slice(1).forEach((v, i) => { p[hit.names[i]] = decodeURIComponent(v); }); const b = body ? JSON.parse(JSON.stringify(body)) : {}, fn = hit.h.fn || hit.h, out = method === 'GET' || (typeof hit.h.read === 'function' ? hit.h.read(b) : hit.h.read) ? (st => fn(st, userOf(st), q, b, p))(await read()) : await write(st => { const r = fn(st, userOf(st), q, b, p); if (/^\/(settings|products|sync|imports)/.test(u.pathname)) st.dv++; return r; }, hit.h.light);
    return JSON.parse(JSON.stringify(out));   // หน้าจอได้สำเนาเหมือนได้จาก Server แก้ข้อมูลกลางไม่ได้
  }

  const call = MODE === 'live' ? live : mock;
  root.api = { mode: MODE, ApiError, call, get: p => call('GET', p), post: (p, b) => call('POST', p, b || {}), put: (p, b) => call('PUT', p, b || {}), del: p => call('DELETE', p),
    qs: o => '?' + new URLSearchParams(Object.entries(o).filter(x => x[1] != null && x[1] !== '')).toString(),
    /* เฉพาะโหมดจำลอง */
    setUser: id => { userId = id; try { sessionStorage.setItem('quota-live:user', id); } catch (e) { /* โหมดส่วนตัว */ } }, reset: async () => { session(); await read(); const s = seed(); s.rev = (mem ? mem.rev : 0) + 1; mem = s; cache = null; wait.clear(); await save(s); },
    setToday: async d => { testDay = d || ''; try { testDay ? sessionStorage.setItem('quota-live:today', testDay) : sessionStorage.removeItem('quota-live:today'); } catch (e) { /* โหมดส่วนตัว */ } cache = null; if (d && mem) await write(tick); },
    cases: root.QLPortal ? root.QLPortal.CASES : [], setPortal: k => write(st => { st.portal = k; st.syncAt = 0; return runSync(st, userOf(st), {}); }),
    _state: read, _write: write, _put: async st => { await read(); mem = null; cache = null; await save(st); } };
})(window);
