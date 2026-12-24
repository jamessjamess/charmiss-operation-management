/* api.js — จุดเดียวที่อ่าน / เขียนข้อมูลของหน้า การจัดการ Quota (v1.11.30)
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
  /* ช่องทาง Quota 20 ช่อง ชื่อตรงกับ Sales Planning 1 ต่อ 1 (TT = ก้อนเดียว แผนแยก TT-Sales 1–5) · [รหัส, ชื่อ, กลุ่ม, แบบขาย (เฉพาะ MT · ครบ 11 ร้านแล้ว · '' = ยังไม่ระบุ เฉพาะร้านที่เพิ่มใหม่), ล็อก, แบรนด์]
     group = กลุ่มที่ย่อคอลัมน์ได้ · seq = ลำดับที่แสดง · order = ลำดับได้ของ (คนละเรื่องกัน) · brand = ใช้ได้เฉพาะ SKU ที่ตั้ง Quota เฉพาะช่องทาง ไว้ที่ก้อนนี้ (ค่าเริ่มต้น SKU ขึ้นต้น CYM = Chayamiss) */
  const POOLS = [['7-11', '7-11', 'MT', 'consign', 1], ['CJ', 'CJ', 'MT', 'credit', 1], ['Eveandboy', 'Eveandboy', 'MT', 'consign'], ['Watsons', 'Watsons', 'MT', 'consign'], ['Beautrium', 'Beautrium', 'MT', 'consign'], ['Multy', 'Multy', 'MT', 'consign'], ['Konvy', 'Konvy', 'MT', 'consign'], ['Lotus', 'Lotus', 'MT', 'credit'], ['Tsuruha', 'Tsuruha', 'MT', 'credit'], ['DIY', 'MR.DIY', 'MT', 'credit'], ['Big C', 'Big C', 'MT', 'credit'],
    ['TT', 'TT', 'TT'], ['Shopee', 'Shopee', 'ECOM'], ['Lazada', 'Lazada', 'ECOM'], ['TikTok', 'TikTok', 'ECOM'], ['Website', 'Website', 'ECOM'], ['LINE', 'LINE', 'ECOM'], ['KOL', 'KOL', 'KOL'], ['Export', 'Export', 'Export'], ['Chayamiss', 'Chayamiss', 'Chayamiss', , 0, 1]].map((x, i) => ({ id: x[0], name: x[1], group: x[2], seq: i + 1, order: i + 1, lock: !!x[4], ...(x[5] ? { brand: true } : {}), ...(x[2] === 'MT' ? { sale: x[3] } : {}) })), BRAND = [[/^CYM/i, 'Chayamiss']], SALE8 = ['Konvy', 'Lotus', 'Tsuruha', 'DIY', 'Big C'];   // SALE8 = ร้านที่เพิ่งรู้แบบขายใน v1.11.30 ข้อมูลเดิมเริ่มใช้วันที่ 1 เดือนถัดไป
  /* ช่องทางของเกณฑ์อายุ ผูก 1 ต่อ 1 กับช่องทาง Quota (Tofu ยังไม่มี Quota) */
  const chanOf = p => ({ id: p.id === '7-11' ? '7-Eleven' : p.id, name: { '7-11': '7-Eleven', KOL: 'KOL & Affiliate' }[p.id] || p.name, pool: p.id, own711: p.id === '7-11' }), CHANNELS = [...POOLS.map(chanOf), { id: 'Tofu', name: 'Tofu', pool: null, own711: false }];
  const ALL = POOLS.map(p => p.id), inG = g => POOLS.filter(p => p.group === g).map(p => p.id), MTP = inG('MT'), ECP = inG('ECOM');
  /* สิทธิ์: set สร้างชุด · approve อนุมัติ · lock ปรับก้อน 🔒 · crit แก้เกณฑ์ · stock / usage นำเข้า · zones · alias · map จับคู่ช่องทาง TRCLOUD · note รับแจ้งเมื่อก้อนของตัวเองถูกแก้ · plan แก้แผน Sales Planning (เฉพาะช่องทางตัวเอง) · admin ตั้งสิทธิ์และลำดับก้อน */
  const RIGHTS = ['set', 'approve', 'lock', 'crit', 'stock', 'usage', 'zones', 'alias', 'map', 'note', 'plan', 'admin'];
  const ROLES = [['Dev', 'Root Admin', ALL, 'set crit stock usage zones alias map admin'], ['CEO Office', 'CEO', ALL, 'approve'], ['CEO Office', 'Sales Director', ALL, 'set approve lock crit'], ['Account', 'Account', ALL, 'usage map'], ['Account', 'Account Manager', ALL, 'usage map'], ['Admin', 'Admin Officer', ALL, 'set crit stock usage zones alias map'],
    ['MT', 'Admin MT', MTP, ''], ['MT', 'KAE MT', MTP, ''], ['MT', 'Sales MT', MTP, ''], ['MT', 'Sales MT Manager', MTP, 'set note'], ['TT', 'Admin TT', ['TT'], ''], ['TT', 'Sales TT', ['TT'], ''], ['TT', 'Sales TT Manager', ['TT'], 'set note'], ['Ecom', 'Admin ECOM', ECP, ''], ['Ecom', 'Sales ECOM', ECP, ''], ['Ecom', 'ECOM Manager', ECP, 'set note'],
    ['KOL', 'KOL', ['KOL'], 'set'], ['Marcom', 'Marcom', ['KOL'], 'set note'], ['Warehouse', 'Warehouse', ALL, 'stock'], ['Warehouse', 'Warehouse Manager', ALL, 'stock zones']]
    .map(x => ({ id: x[1], team: x[0], pools: x[2].slice(), can: (x[3] + (/\bset\b/.test(x[3]) ? ' plan' : '')).split(' ').filter(Boolean) }));
  const BLOCKED = ['AM7', 'CL-', 'DA-', 'DT-', 'EVE', 'EX-', 'IV-', 'TF-', 'TN-'];
  /* ชื่อที่รู้จักของแต่ละช่องทาง ใช้ที่เดียวกันทั้งช่องทางใน TRCLOUD · คำหน้าชื่อคู่ค้า · ชื่อชีตในไฟล์แผน · GENERIC = ชื่อรวม บอกร้านไม่ได้ จึงรอจับคู่เสมอ ไม่เดา */
  const USAGE_MAP = { '7-11': ['7-11', '7-eleven', '7 eleven', '7eleven', 'เซเว่น'], CJ: ['cj', 'cj more', 'cj express', 'cjexpress'], Eveandboy: ['eveandboy', 'eve and boy'], Watsons: ['watsons', 'watson'], Beautrium: ['beautrium'], Multy: ['multy'], Konvy: ['konvy'], Lotus: ['lotus', "lotus's", 'lotuss'], Tsuruha: ['tsuruha'], DIY: ['diy', 'mr.diy', 'mr diy'], 'Big C': ['big c', 'bigc'], TT: ['tt', 'tt dealer', 'ตัวแทนจำหน่าย'], Shopee: ['shopee'], Lazada: ['lazada'], TikTok: ['tiktok', 'tiktok shop', 'tik tok'], Website: ['website'], LINE: ['line', 'line shopping', 'line myshop'], KOL: ['kol', 'affiliate', 'kol & affiliate', 'marcom'], Export: ['export'], '-': ['other', 'tofu'] };
  const GENERIC = { mt: 'MT', 'modern trade': 'MT', ecom: 'ECOM', 'e-commerce': 'ECOM', online: 'ECOM' };
  /* เกณฑ์สมมติ ใช้เมื่อไม่มี local/defaults.js (เช่นบน GitHub Pages) — ไม่ใช่เกณฑ์ในสัญญา */
  const SAMPLE_CRIT = { '7-Eleven': { type: 'days', mode: 'made', value: 300, unit: 'day' }, CJ: { type: 'pct', value: 65 }, Konvy: { type: 'pct', value: 50 }, Lotus: { type: 'pct', value: 50 }, Watsons: { type: 'pct', value: 50 }, Beautrium: { type: 'pct', value: 50 }, Eveandboy: { type: 'days', mode: 'left', value: 300, unit: 'day' }, Tsuruha: { type: 'days', mode: 'left', value: 300, unit: 'day' }, Tofu: { type: 'days', mode: 'left', value: 300, unit: 'day' }, TT: { type: 'days', mode: 'left', value: 400, unit: 'day' }, Ecom: { type: 'days', mode: 'left', value: 120, unit: 'day' }, KOL: { type: 'none' }, Multy: { type: 'wait' }, DIY: { type: 'wait' }, Export: { type: 'wait' }, Chayamiss: { type: 'wait' } };
  const critFor = (cr, id) => ({ ...(cr[id] || (ECP.includes(id) && cr.Ecom) || { type: 'wait' }) });
  const VER = 8, AHEAD = 30, LOCKM = 3;   // AHEAD = จัดสรรล่วงหน้าได้กี่วัน · LOCKM = แผนขายล็อกกี่เดือนข้างหน้า (cfg.plan.lock)
  const KINDS = ['Lip Tint', 'Cushion', 'Eyeliner', 'Blush', 'Brow Pencil', 'Setting Powder'], NOSER = [11, 23];   // Series ของข้อมูลตัวอย่าง: 6 กลุ่ม · เว้นว่าง 2 SKU
  const sampleSeries = () => Object.fromEntries(Array.from({ length: 30 }, (x, i) => [String(91001 + i), { s: NOSER.includes(i) ? '' : KINDS[i % 6], sub: '' }]));

  /** Barcode ของข้อมูลตัวอย่าง = 20000000 + SKU */
  const sampleBar = () => Object.fromEntries(Array.from({ length: 30 }, (x, i) => [String(91001 + i), '20000000' + (91001 + i)]));

  /* สัดส่วนของข้อมูลตัวอย่าง (สมมติ): 6 กลุ่มเดิม → รายช่องทาง */
  const SPLIT = { '7-11': [['7-11', 1]], CJ: [['CJ', 1]], MT: [['Eveandboy', .14], ['Watsons', .2], ['Beautrium', .12], ['Multy', .05], ['Konvy', .16], ['Lotus', .16], ['Tsuruha', .06], ['DIY', .03], ['Big C', .08]], TT: [['TT', 1]], ECOM: [['Shopee', .45], ['Lazada', .18], ['TikTok', .27], ['Website', .04], ['LINE', .06]], KOL: [['KOL', 1]] }, G6 = Object.keys(SPLIT);

  /** cf = ค่าตั้งที่ต่างจากค่าเริ่มต้น (เทสต์ใช้เปิด actual) */
  function seed(cf) {
    const loc = root.QL_LOCAL || null, T = today(), cy = todayISO().slice(0, 7); let s = 20261223; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const asOf = Math.min(now() - 6e4, R.lastRound(now() - 5 * 6e4, R.SYNC) + 2 * 6e4);   // ข้อมูลของรอบล่าสุดที่ผ่านแล้ว
    const st = { v: VER, rev: 1, sample: !loc, pools: POOLS.map(p => 'sale' in p ? { ...p, sale: saleSeed(p, '2026-01-01') } : { ...p }), channels: CHANNELS.map(c => ({ ...c })), roles: ROLES.map(r => ({ ...r, pools: r.pools.slice(), can: r.can.slice() })), cfg: { only711: true, sync: { ...R.SYNC }, warn: { used: 80, plan: 50 }, plan: { lock: LOCKM }, actual: false, ...cf }, auto: '', products: {}, series: sampleSeries(), seriesInfo: null, barcode: sampleBar(), only: {}, alias: {}, zones: {}, batches: [], crit: [], overrides: [], quota: {}, base: {}, snaps: [], notes: [], shops: [], plans: [], salesOut: {}, psets: [], mid: {}, round: {}, tick: '', usage: [], usageInfo: null, usageMap: {}, sets: [], audit: [], seq: 1, cond: { Z01: 'ok', Z02: 'ok', Z03: 'ok' }, ...SYNC0() };
    for (const z of BLOCKED) st.zones[z] = false; for (const z of ['Z01', 'Z02', 'Z03', ...(loc ? loc.zones : [])]) st.zones[z] = true;
    for (const p in USAGE_MAP) for (const t of USAGE_MAP[p]) st.usageMap[t] = p;
    const cr = loc ? loc.crit : SAMPLE_CRIT; for (const c of CHANNELS) st.crit.push({ id: 'c' + st.seq++, ch: c.id, ver: 1, from: '2026-01-01', a: critFor(cr, c.id), b: null, pick: 'sku', contract: '', note: 'ค่าเริ่มต้น', by: 'ระบบ', at: Date.parse('2026-01-01T00:00:00+07:00') });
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
    const share = [.08, .07, .2, .12, .16, .04], near = v => Math.max(0, Math.round(v / 10) * 10), q0 = {}, g0 = {}, pickQ = (f, on) => { const o = {}; for (const [k, , i] of items) if (q0[k] && on(i)) { o[k] = {}; for (const p in q0[k]) o[k][p] = near(q0[k][p] * f(i)); } return o; };
    { const o = strictOrder(st); for (const p of st.pools) p.order = o.indexOf(p.id) + 1; cache = null; }
    for (const [k, tot, i] of items) if (i !== 17 && i !== 26) { g0[k] = {}; q0[k] = {}; G6.forEach((g, j) => { g0[k][g] = near(tot * share[j] * (i % 7 === 5 ? 2.1 : .7 + rnd() * .6)); for (const [p, w] of SPLIT[g]) q0[k][p] = near(g0[k][g] * w); }); }
    const PL = {}; for (let m = 1; m <= 3; m++) { const P = PL[R.addMonth(cy, m)] = {}; for (const g of G6) if (g !== 'KOL') { P[g] = {}; for (const [k, tot, i] of items) if (i % 10 !== 4) P[g][k] = g0[k] ? near(g0[k][g] * (i % 7 === 5 ? .48 : i % 8 === 1 ? 1.35 : .95 + rnd() * .1)) : near(tot * .03); } } PL[cy] = { exact: {} }; { const v = pickQ(i => .9 + (i % 4) * .1, () => true); items.forEach(([k, , i]) => { if (v[k]) PL[cy].exact[k] = i % 6 === 4 ? Object.fromEntries(Object.entries(v[k]).map(e => [e[0], near(e[1] * 1.2)])) : v[k]; }); } samplePlan(st, PL);
    const names = { '7-11': ['7-11'], CJ: ['CJ'], MT: ['Konvy', 'Lotus', 'Watsons', 'Eveandboy'], TT: ['TT'], ECOM: ['Shopee', 'Lazada', 'TikTok Shop'], KOL: ['Affiliate'] }; let n = 0;
    const docs = (a, b) => { for (let j = 0; j < 20; j++) { n++; const g = G6[ri(0, 5)], c0 = names[g][ri(0, names[g].length - 1)], p = st.usageMap[R.normCh(c0)], con = saleOf(st.pools.find(x => x.id === p)) === 'consign', pn = n === 31 ? 'WATSONS_สาขาตัวอย่าง' : '', ch = n === 23 ? 'Pop-up Event' : n === 31 ? 'MT' : n === 47 ? 'Ecom' : c0, t0 = n % 9 === 0 ? 'SO' : n % 13 === 0 ? 'CN' : n % 5 === 0 ? 'TS' : 'IV', type = n === 31 ? 'SO' : con && t0 === 'IV' ? (n % 2 ? 'SO' : 'ST') : t0, day = R.iso(ri(a, b)), doc = type + day.slice(2, 7).replace('-', '') + String(n).padStart(4, '0');
      for (let l = 1, L = ri(1, 3); l <= L; l++) { const k = items[ri(0, 29)][0], q = Math.max(5, Math.round(((q0[k] || {})[p] || 100) * (.05 + rnd() * .2))); st.usage.push({ doc, line: l, date: day, type, ch, sku: k, qty: q, status: n % 17 === 0 ? 'ยกเลิก' : t0 === 'SO' ? 'รอส่ง' : 'สำเร็จ', ref: '', ...(pn ? { pn } : {}) }); } } };
    const clock = (ms, fn) => { clockAt = ms; cache = null; try { return fn(); } finally { clockAt = 0; cache = null; } }, tm = (d, h) => Date.parse(R.iso(d) + 'T' + h + ':00+07:00');
    const send = (ms, by, vals, kind) => clock(ms, () => { const u = asUser(st, by), x = newSet(st, u, todayISO(), kind); if (kind === 'month') Object.assign(x, { month: todayISO().slice(0, 7), scope: ALL.slice(), n: Object.keys(vals).length }); for (const k in vals) x.lines[k] = { nw: { ...vals[k] }, ed: {} }; x.method = 'sys'; x.step = 5; x.status = 'submitted'; x.submittedAt = now(); signAll(st, x); mark(x, u, 'ส่งขออนุมัติ', Object.keys(vals).length + ' SKU'); return x; });
    const give = (d, vals, kind) => { const mo = R.iso(d).slice(0, 7); if (st.auto && st.auto < mo) clock(tm(R.dn(mo + '-01'), '00:00'), () => autoMonth(st)); st.auto = mo; const x = send(tm(d, '09:40'), 'Admin Officer', vals, kind); clock(tm(d, '10:15'), () => approveNow(st, x, asUser(st, 'Sales Director'))); };
    give(T - 22, pickQ(i => .9 + (i % 4) * .1, () => true), 'month'); docs(T - 21, T - 16); give(T - 15, pickQ(() => 1.1, i => i % 3 === 0)); docs(T - 14, T - 8); give(T - 7, pickQ(() => 1, () => true)); docs(T - 6, T - 1); st.notes = [];
    /* 3 ช่องใช้ไปถึงเส้นเตือน ให้ลอง ระหว่างเดือน */
    for (const [i, p, ch, f] of [[4, 'TT', 'TT', .94], [11, 'Shopee', 'Shopee', .88], [20, 'Lotus', 'Lotus', .83]]) { cache = null; const k = items[i][0], x = quotaOf(st, p, k), l = st.usage.find(y => y.type === 'IV' && y.status === 'สำเร็จ' && y.date >= R.iso(T - 6) && !y.hot), q = Math.round(x.app * f) - x.used; if (l && q > 0) Object.assign(l, { ch, sku: k, qty: q, hot: 1 }); } for (const l of st.usage) delete l.hot; cache = null;
    { const u = st.usage, a = Math.min(now() - 3e4, asOf + 18e4); st.usage = []; useUsage(st, SYS, { id: 'TRC-' + stampOf(a), asOf: a, at: a + 3e4, src: 'portal', lines: u, note: 'เอกสารตัวอย่าง 60 ใบ' }); st.usagePrev = null; }
    if (st.auto < cy) clock(tm(R.dn(cy + '-01'), '00:00'), () => autoMonth(st)); st.auto = cy; st.notes = []; cache = null;
    send(Math.min(tm(T, '09:20'), now() - 36e5), 'Sales MT Manager', Object.fromEntries([2, 9, 16].map(i => { const q = q0[items[i][0]]; return [items[i][0], { Watsons: near(q.Watsons * .7), Konvy: near(q.Konvy * 1.3) + 10 }]; })));
    samplePend(st); st.last = lastOf(st); st.tick = slot(st); cache = null; return st;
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
    Object.assign(o, { v: 5, cond: sample ? { Z01: 'ok', Z02: 'ok', Z03: 'ok' } : {}, ...SYNC0() }); o.cfg.sync = { ...R.SYNC };
    for (const b of o.batches) { b.src = src(b.file); b.n = (file.find(x => x.batch === b.id) || {}).rows || b.rows.length; if (b.id !== o.active) pack(b); }
    const end = d => Date.parse(d + 'T23:59:59+07:00'), info = x => x && { ...x, id: 'u' + o.seq++, src: src(x.file), asOf: typeof x.asOf === 'string' ? Math.min(end(x.asOf), x.at || Infinity) : x.asOf || x.at }; o.usageInfo = info(ui);
    if (un) { const s = new Set(un.undo.docs); o.usagePrev = { lines: JSON.stringify(o.usage.filter(l => !s.has(l.doc)).concat(un.undo.old)), info: info(un.undo.info) }; }
    o.runs = file.map(x => ({ id: 'r' + o.seq++, data: x.kind, src: src(x.file), file: x.file, by: x.by, start: x.at, end: x.at, asOf: x.kind === 'D1' ? (o.batches.find(b => b.id === x.batch) || {}).asOf || x.at : x.at, res: 'ok', rows: x.rows, why: '', note: x.note || '' })); const pi = o.planInfo || null; o.planInfo = {}; if (pi) for (const m in o.plan) o.planInfo[m] = pi;
    delete o.imports; o.last = lastOf(o); o.tick = ''; cache = null; return o;
  }
  /** เพิ่มช่องทาง Export และ Chayamiss: 6 ช่องทางเดิมคงเหลือเท่าเดิม · เอกสารเก่าของ 2 ช่องทางใหม่ไม่ทำให้ติดลบ (อนุมัติสะสม = ใช้ไปสะสม ณ วันอัปเกรด → เริ่มที่ 0) · Role ที่เคยเห็นครบทุกช่องทาง เห็น 2 ช่องทางใหม่ด้วย */
  const OLD8 = [['7-11', '7-11', 1], ['CJ', 'CJ', 1], ['MT', 'MT อื่น ๆ', 0], ['TT', 'TT', 0], ['ECOM', 'ECOM', 0], ['KOL', 'KOL', 0], ['Export', 'Export', 0], ['Chayamiss', 'Chayamiss', 0, 1]].map((x, i) => ({ id: x[0], name: x[1], order: i + 1, lock: !!x[2], ...(x[3] ? { brand: true } : {}) }));
  function upPools(o) {
    const all = o.pools.map(p => p.id), add = OLD8.filter(p => p.brand || p.id === 'Export').filter(p => !all.includes(p.id)), top = Math.max(0, ...o.pools.map(p => p.order)); o.only ||= {}; o.mid ||= {}; if (!add.length) return;
    add.forEach((p, i) => o.pools.push({ ...p, order: top + i + 1 })); for (const r of o.roles) if (all.every(p => r.pools.includes(p))) r.pools.push(...add.map(p => p.id));
    for (const c of CHANNELS) if (c.pool && add.some(p => p.id === c.pool) && !o.channels.some(x => x.id === c.id)) { const i = o.channels.findIndex(x => !x.pool); o.channels.splice(i < 0 ? o.channels.length : i, 0, { ...c }); o.crit.push({ id: 'c' + o.seq++, ch: c.id, ver: 1, from: '2026-01-01', a: { type: 'wait' }, b: null, pick: 'sku', contract: '', note: 'ค่าเริ่มต้น', by: 'ระบบ', at: now() }); }
    cache = null; const U = model(o).U.used, SY = { id: 'ระบบ' };
    for (const p of o.pools) for (const k of Object.keys(o.quota[p.id] || {})) if (naOf(o, k, p)) { const v = o.quota[p.id][k]; if (v) log(o, SY, 'ตัด Quota', k + ' ' + p.id, v, 'ใช้ช่องทาง ' + (onlyOf(o, k) || '–')); delete o.quota[p.id][k]; if (o.base[p.id]) delete o.base[p.id][k]; }
    for (const p of add) { o.quota[p.id] = { ...(U[p.id] || {}) }; o.base[p.id] = { ...(U[p.id] || {}) }; } for (const s of o.sets) if (LIVE.includes(s.status) || (s.status === 'approved' && !s.effectiveAt)) { dropNa(o, s); if (s.status === 'submitted' && !Object.keys(s.lines).length) s.status = 'discarded'; }
    log(o, SY, 'เพิ่มช่องทาง', add.map(p => p.id).join(' · '), '', 'เริ่มที่ 0'); cache = null;
  }
  /** ชุดเดิมที่เริ่มจากแผนขาย = รอบเดือน ที่เหลือ = ระหว่างเดือน · อนุมัติเดิมทั้งหมด = ช่อง รอบเดือน (ระหว่างเดือน 0) · รอบ = นับตั้งแต่ครั้งที่จัดสรรล่าสุดของช่องนั้น */
  function upKind(o) {
    if (o.round) return; o.round = {}; const t = todayISO(), cy = t.slice(0, 7), eff = o.sets.filter(s => s.status === 'approved' && s.effectiveAt).sort((a, b) => a.effectiveAt - b.effectiveAt), first = (o.snaps[0] || { asOf: t }).asOf;
    for (const p of o.pools) o.round[p.id] = { '*': { start: p.brand || p.id === 'Export' ? t : first, month: null, at: '' } };
    for (const s of eff) for (const k in s.snap || {}) for (const p in s.snap[k]) (o.round[p] ||= {})[k] = { start: s.asOf, month: null, at: s.asOf };
    for (const s of o.sets) { const plan = s.start === 'plan' && s.month && (s.effectiveAt || s.status === 'discarded' || s.month >= cy); s.kind = plan ? 'month' : 'mid'; if (!plan) s.month = null; delete s.start; if (!plan) continue; s.scope = sentPools(s); s.planPools = []; s.plan = null; if (s.effectiveAt || s.status === 'discarded') continue; s.asOf = s.month + '-01' > t ? s.month + '-01' : t; if (s.status === 'draft' && !s.back) { const u = asUser(o, s.by); if (s.only) s.only = null; try { startMonth(o, u, s, s.month); } catch (e) { Object.assign(s, { kind: 'mid', month: null, asOf: t }); } } else s.n = Object.keys(s.lines).length; }
    for (const z of o.snaps) { const s = o.sets.find(x => x.id === z.id); if (s) { z.kind = s.kind; z.month = s.month; } }
  }
  /** v5 → v6 (v1.11.28): Barcode · 8 ช่องทาง · เวลากด Sync แยกต่อข้อมูล · ผล ยังไม่มีข้อมูลใหม่ ที่ต่อกันรวมเป็นแถวเดียว · Balance ส่งได้ Quota คงเหลือไม่ถูกแตะ */
  function up6(o) {
    o.v = 6; if (!o.usageMap.export || o.usageMap.export === '-') o.usageMap.export = 'Export'; o.barcode ||= String(o.products['91001'] || '').startsWith('สินค้าตัวอย่าง ') ? sampleBar() : {}; o.syncAt = {};
    upPools(o); upPlan(o); upKind(o);
    const end = {}, runs = []; for (const r of o.runs) { const p = end[r.data]; if (p && p.res === 'none' && r.res === 'none') Object.assign(p, { tries: (p.tries || 1) + 1, end: r.end, asOf: r.asOf }); else runs.push(end[r.data] = r); } o.runs = runs; cache = null; return o;
  }

  /* ---------- v6 → v7 (v1.11.29): 8 ก้อน → 20 ช่องทาง ---------- */
  const OLDG = { MT: MTP.slice(2), ECOM: ECP }, wide = l => l.flatMap(p => OLDG[p] || [p]);
  /** น้ำหนักแบ่งยอดของกลุ่มเดิมให้ร้าน = แผนของเดือนนั้น (Sales In · ร้านที่ไม่มี Sales In ใช้ยอดที่รุ่นก่อนใช้เป็น Quota) · SKU นี้ไม่มีแผน = เท่ากันเฉพาะร้านที่มีแผนในปีนั้น · ไม่มีเลย = เท่ากันทุกร้าน */
  function weigh(o) {
    const c = {}, get = (y, p) => c[y + p] ||= (() => { const L = (linesOf(planNow(o, y))[p] || {}).in || {}; return Object.values(L).some(any) ? L : (o.planOut[y] || {})[p] || {}; })();
    return (S, k, ym) => { const y = +ym.slice(0, 4), m = +ym.slice(5) - 1, a = S.map(p => (get(y, p)[k] || [])[m] || 0); if (a.some(v => v > 0)) return a; const b = S.map(p => Object.values(get(y, p)).some(any) ? 1 : 0); return b.some(Boolean) ? b : S.map(() => 1); };
  }
  /** แผนขายทุกรุ่น + ชุดแก้แผน → Sales In อย่างเดียว · ยอดที่เคยเก็บเป็น Sales Out: ช่องทางที่มียอดชุดเดียว (ไม่ใช่ MT) และร้าน Credit ที่มีแต่ Sales Out = Sales In · ร้าน MT อื่น = plan_out (แผนขายจากไฟล์ ไม่ใช่ขายจริง) */
  function up7Plan(o) {
    const was = o.shops, to = {}; o.shops = []; o.planOut = {}; o.salesOut = {};
    for (const s of was) { const p = s.old ? (OLDG[s.pool] ? '' : s.pool) : poolByName(o, s.name) || (s.pool in OLDG ? '' : s.pool); if (s.old && p === 'TT') { o.shops.push({ id: s.id, name: 'TT (แผนเดิม)', pool: 'TT', old: true }); to[s.id] = s.id; } else if (p) to[s.id] = addShop(o, p === 'TT' ? s.name : p, p).id; else if (!s.old) { o.shops.push({ ...s, pool: '' }); to[s.id] = s.id; } }
    const by = id => o.pools.find(p => p.id === (o.shops.find(s => s.id === id) || {}).pool), oneIn = (id, has) => { const p = by(id); return !has && (!p || p.group !== 'MT' || saleOf(p) === 'credit'); }, park = (y, id, r) => { for (const k in r) if (any(r[k])) { const T = (o.planOut[y] ||= {})[id] ||= {}; T[k] = T[k] ? T[k].map((v, i) => v + (r[k][i] || 0)) : r[k]; } };
    for (const y of new Set(o.plans.map(p => p.y))) plansOf(o, y).forEach((P, i, all) => {
      const last = i === all.length - 1, L = P.lines || JSON.parse(P.z), N = {}; for (const s of was) { const a = L[s.id], id = to[s.id]; if (!a) continue; const has = Object.values(a.in || {}).some(any); if (!id) { if (last) park(y, s.pool, has ? a.in : a.out || {}); continue; } const use = oneIn(id, has) ? a.out || {} : a.in || {}, T = (N[id] ||= { in: {} }).in; for (const k in use) T[k] = T[k] ? T[k].map((v, j) => v + (use[k][j] || 0)) : use[k]; if (last && use !== a.out) park(y, id, a.out || {}); }
      delete P.z; delete P.lines; P.had = hadOf(o, N); if (last) P.lines = N; else P.z = JSON.stringify(N);
    });
    for (const s of o.psets) { const c = {}, L = linesOf(planNow(o, s.y)); let n = 0; for (const id in s.cells) { const x = uncid(id), sh = to[x.shop]; if (sh && (x.t === 'in' || (oneIn(sh, false) && !(o.planOut[s.y] || {})[sh]))) c[cid(sh, x.key)] = s.cells[id]; else n++; } s.cells = c; s.exp = null; if (s.imp) s.imp = null; if (n) s.log.push({ at: now(), by: 'ระบบ', act: 'ปรับตาม v1.11.29', note: 'ตัด Sales Out ' + n + ' แถวออกจากชุด', pools: null }); if (!Object.keys(c).length && s.status === 'submitted') s.status = 'discarded'; }
  }
  /** ยอดรวมของกลุ่มเท่าเดิมทุก SKU: อนุมัติ = แบ่งตามแผน · ใช้ไป = ลงร้านตามเอกสาร (บอกร้านไม่ได้ = รอจับคู่) · ร่างและชุดรออนุมัติ = แบ่งสัดส่วนเดียวกันแล้วให้ผู้สร้างตรวจ · ชุดที่มีผลแล้ว = เก็บที่ระดับกลุ่มตามเดิม
      แบบขายเริ่มใช้วันที่ 1 เดือนหน้า ยอดใช้ไปของเดือนนี้จึงไม่ขยับ */
  function up7(o) {
    cache = null; const SY = { id: 'ระบบ' }, t = todayISO(), cy = t.slice(0, 7), next = R.addMonth(cy, 1) + '-01', U0 = model(o).U.used, was = { quota: o.quota, base: o.base, mid: o.mid || {}, round: o.round || {}, map: o.usageMap }, lk = Object.fromEntries(o.pools.map(p => [p.id, p.lock])), def = {};
    o.v = 7; o.pools = POOLS.map(p => ({ ...p, lock: lk[p.id] ?? p.lock, ...('sale' in p ? { sale: SALE8.includes(p.id) ? [] : saleSeed(p, next) } : {}) })); for (const r of o.roles) r.pools = wide(r.pools); o.cfg.plan = { lock: LOCKM }; o.auto = cy;
    for (const p in USAGE_MAP) for (const n of USAGE_MAP[p]) def[n] = p; o.usageMap = { ...def }; for (const k in was.map) { const v = was.map[k]; if (!(v in OLDG)) o.usageMap[k] = v; else if (!(k in def)) { delete o.usageMap[k]; if (!(k in GENERIC)) log(o, SY, 'จับคู่ช่องทาง TRCLOUD', k, v, 'รอจับคู่'); } }
    const ec = o.channels.find(c => c.id === 'Ecom'), eid = {}, had = new Set(o.channels.map(c => c.id)); o.channels = [...POOLS.map(chanOf).map(c => ({ ...c, own711: (o.channels.find(x => x.id === c.id) || c).own711 })), ...o.channels.filter(c => c.id !== 'Ecom' && !POOLS.some(p => chanOf(p).id === c.id))];
    for (const c of o.channels) if (!had.has(c.id)) { const src = ec && c.pool && ECP.includes(c.id) ? o.crit.filter(k => k.ch === 'Ecom') : []; if (!src.length) o.crit.push({ id: 'c' + o.seq++, ch: c.id, ver: 1, from: '2026-01-01', a: { type: 'wait' }, b: null, pick: 'sku', contract: '', note: 'ค่าเริ่มต้น', by: 'ระบบ', at: now() }); for (const k of src) { const id = 'c' + o.seq++; eid[k.id + c.id] = id; o.crit.push({ ...structuredClone(k), id, ch: c.id }); } for (const x of o.overrides.filter(y => y.ch === 'Ecom')) if (src.length) o.overrides.push({ ...x, ch: c.id, crit: eid[x.crit + c.id] || x.crit }); }
    o.crit = o.crit.filter(k => k.ch !== 'Ecom'); o.overrides = o.overrides.filter(x => x.ch !== 'Ecom'); for (const k in o.only) if (o.only[k] in OLDG) { log(o, SY, 'Quota เฉพาะช่องทาง', k, o.only[k], 'ทุกช่องทาง'); delete o.only[k]; }
    up7Plan(o); cache = null; const M = model(o), U = M.U.used, w = weigh(o), at = (x, p, k) => (x[p] || {})[k] || 0, put = (n, p, k, v) => { if (v) (o[n][p] ||= {})[k] = v; }, gone = {};
    for (const l of M.U.parked) { const g = was.map[R.normCh(l.ch)]; if (g in OLDG) (gone[g + '|' + R.resolveSku(l.sku, o.alias).sku] ||= []).push(l); }
    for (const g in OLDG) {
      const S = OLDG[g], rd = was.round[g] || { '*': { start: t, month: null, at: '' } }; for (const p of S) o.round[p] = structuredClone(rd);
      for (const k of new Set([was.quota, was.base, was.mid, U0].flatMap(x => Object.keys(x[g] || {})))) {
        const r = rd[k] || rd['*'], pre = usedTo(o, r.start), W = w(S, k, r.month || r.start.slice(0, 7)), b0 = at(was.base, g, k), app = R.share(at(was.quota, g, k) - b0, W), mid = R.share(at(was.mid, g, k), W), use = S.map(p => at(U, p, k) - at(pre, p, k));
        const left = at(U0, g, k) - b0 - (gone[g + '|' + k] || []).reduce((a, l) => a + (l.date >= r.start ? l.net : 0), 0) - use.reduce((a, v) => a + v, 0); if (left) use[W.indexOf(Math.max(...W))] += left;
        S.forEach((p, i) => { const b = at(U, p, k) - use[i]; put('base', p, k, b); put('quota', p, k, b + app[i]); put('mid', p, k, mid[i]); });
      } for (const n of ['quota', 'base', 'mid', 'round']) delete o[n][g];
    }
    const why = 'แยก MT อื่น ๆ และ ECOM เป็นรายร้านแล้ว ตรวจเลขอีกครั้ง'; for (const s of o.sets) {
      if (s.effectiveAt || s.status === 'discarded') continue; const hit = [], ym = isMon(s) ? s.month : cy; for (const k in s.lines) { const l = s.lines[k]; let h = 0; for (const g in OLDG) { const W = w(OLDG[g], k, ym); for (const n of ['nw', 'pre', 'cur']) if (l[n] && g in l[n]) { const v = R.toNum(l[n][g]), a = R.share(Number.isNaN(v) ? 0 : v, W); OLDG[g].forEach((p, i) => { l[n][p] = a[i]; }); delete l[n][g]; h = 1; } if (l.ed && g in l.ed) { for (const p of OLDG[g]) l.ed[p] = l.ed[g]; delete l.ed[g]; } } delete l.moved; if (h) hit.push(k); }
      if (s.scope) s.scope = wide(s.scope); if (s.planPools) s.planPools = wide(s.planPools); if (s.status === 'draft') { s.exp = s.imp = null; if (hit.length) { s.split = hit.length; s.step = Math.min(s.step, 3); mark(s, SY, 'ปรับตาม v1.11.29', hit.length + ' SKU · ' + why); } } else if (s.status === 'submitted' && hit.length) { giveBack(s, SY, hit.map(sku => ({ sku, reason: why }))); s.split = hit.length; }
    }
    for (const n of o.notes) n.pools = wide(n.pools || []); cache = null; const ord = strictOrder(o); for (const p of o.pools) p.order = ord.indexOf(p.id) + 1; packSnaps(o); sweepPs(o); log(o, SY, 'แยก Quota รายช่องทาง', 'MT อื่น ๆ · ECOM', '8 ช่องทาง', '20 ช่องทาง · ยอดรวมของกลุ่มเท่าเดิม'); cache = null; return o;
  }

  /* ---------- v7 → v8 (v1.11.30): แบบขาย MT ครบ 11 ร้าน · planOut → เป้า Sales Out ในแผน ---------- */
  /** ร้านที่ยังไม่ระบุแบบขายได้ค่าตามตาราง เริ่มวันที่ 1 เดือนถัดไป (ยอดใช้ไปและ Quota เดือนนี้จึงไม่ขยับ) ร้านที่คนตั้งไว้แล้วไม่แตะ
      planOut (แผนขายจากไฟล์): ร้านฝากขาย → out ของแผนรุ่นล่าสุดในปีนั้น ปีที่ยังไม่มีแผน = รุ่น 1 ที่มีแต่เป้า (had ว่าง = ยังไม่เคยมี Sales In)
      ร้านอื่น → ไม่ย้าย และไม่แปลงเป็น Sales In เพราะจะเป็น Quota โดยไม่ผ่านอนุมัติ · จดใน Audit และขึ้นเตือนที่หน้าแผนให้นำเข้าไฟล์ใหม่ (redo) */
  function up8(o) {
    cache = null; const SY = { id: 'ระบบ' }, next = R.addMonth(todayISO().slice(0, 7), 1) + '-01'; o.v = 8; o.cfg.actual ??= false; o.salesOut ||= {}; o.redo = [];
    for (const p of o.pools) if (SALE8.includes(p.id) && p.group === 'MT' && !(p.sale || []).length) { p.sale = [{ from: next, sale: POOLS.find(x => x.id === p.id).sale, by: 'ระบบ', at: now() }]; log(o, SY, 'ตั้งแบบขาย', p.name, 'ยังไม่ระบุ', saleOf(p) + ' ตั้งแต่ ' + next); }
    for (const y of Object.keys(o.planOut || {})) for (const id in o.planOut[y]) {
      const r = Object.fromEntries(Object.entries(o.planOut[y][id]).filter(e => any(e[1]))), q = Object.values(r).reduce((a, v) => a + sum12(v), 0), s = o.shops.find(x => x.id === id), p = o.pools.find(x => x.id === (s ? s.pool : id)), nm = s ? s.name : p ? p.name : id; if (!q) continue;
      if (p && saleOf(p) === 'consign') { let P = planNow(o, +y); if (!P) o.plans.push(P = { y: +y, v: 1, vi: 0, n: 0, by: 'ระบบ', ok: 'ยกมาจากรุ่นก่อน', at: now(), no: '', note: 'เป้า Sales Out จากไฟล์เดิม', had: [], lines: {} }); const L = P.lines ||= JSON.parse(P.z); delete P.z; const D = L[addShop(o, p.name, p.id).id] ||= { in: {} }; D.out = { ...D.out, ...r }; log(o, SY, 'ย้ายเป็นเป้า Sales Out', nm + ' ปี ' + y, '', R.fmt(q) + ' ชิ้น · แผน v' + P.v); }
      else { log(o, SY, 'ไม่ย้าย Sales Out เดิม', nm + ' ปี ' + y, R.fmt(q) + ' ชิ้น', 'ใช้ Sales In เท่านั้น · นำเข้าไฟล์ Sales Planning ใหม่ถ้าต้องการใช้เป็นแผน'); if (p) o.redo.push({ y: +y, pool: p.id, name: nm }); }
    }
    delete o.planOut; cache = null; return o;
  }

  /* ================================================================ mock — ที่เก็บ (1 การแก้ = 1 Transaction: สำเร็จทั้งหมด หรือไม่เปลี่ยนเลย) */
  let mem = null, idb = null, memOnly = false;
  const rq = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  async function openDb() { if (idb || memOnly) return; try { const r = indexedDB.open('quota-live', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); idb = await rq(r); } catch (e) { memOnly = true; } }
  async function read() {
    await openDb(); if (memOnly) return mem ||= seed();
    const s = idb.transaction('kv').objectStore('kv'), rev = await rq(s.get('rev')); if (mem && mem.rev === rev) return mem;
    const st = rev ? await rq(idb.transaction('kv').objectStore('kv').get('state')) : null; if (st && st.v === VER) return mem = st;
    if (st) { const old = structuredClone(st), was = st.rev, UP = { 3: up4, 4: up5, 5: up6, 6: up7, 7: up8 }; let x = st.v < 3 ? upgrade(st) : st; while (x.v < VER) x = (x.v === 6 && !x.shops ? up6 : UP[x.v])(x); x.rev++; if (await save(x, old.v < VER ? old : null, was)) return mem = x; return read(); }   // เก็บข้อมูลก่อนแปลงไว้ที่ before-v3 (รุ่นแยกรอบเดือน) · before-v4 · before-v5 · before-v6 · before-v7 · before-v8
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
  /** poolsOf = ตามลำดับได้ของ (ใช้แบ่ง Lot) · poolsBy = ตามที่แสดงบนจอ */
  const poolsOf = st => st.pools.slice().sort((a, b) => a.order - b.order), poolsBy = st => st.pools.slice().sort((a, b) => (a.seq || a.order) - (b.seq || b.order));
  /** ลำดับได้ของเริ่มต้น: 7-11 → CJ → MT ที่เกณฑ์เข้มกว่าก่อน (ส่งได้รวมน้อยกว่า · รอเกณฑ์อยู่ท้าย) → TT → ECOM → KOL → Export → Chayamiss · คิดครั้งเดียวตอนสร้าง / อัปเกรด หลังจากนั้นคนแก้เอง */
  function strictOrder(st) { const ev = evalDay(st, today()).ch, all = poolsBy(st), mt = all.filter(p => p.group === 'MT'), av = p => { const c = st.channels.find(x => x.pool === p.id), v = c && ev[c.id] ? ev[c.id].avail : null; return v == null ? 1e15 : v; }; return [...mt.filter(p => p.lock), ...mt.filter(p => !p.lock).sort((a, b) => av(a) - av(b) || a.seq - b.seq), ...all.filter(p => p.group !== 'MT')].map(p => p.id); }
  /** แบบขายของ MT = [{from: เริ่มใช้วันที่, sale:'consign'|'credit', by, at}] · saleAt = ณ วันที่เอกสาร · saleOf = ที่ตั้งไว้ล่าสุด ('' = ยังไม่ระบุ นับแบบกฎเดิม) */
  const saleSeed = (p, from) => p.sale ? [{ from, sale: p.sale, by: 'ระบบ', at: now() }] : [], saleOf = p => p && p.sale && p.sale.length ? p.sale[p.sale.length - 1].sale : '', saleAt = (p, d) => { let v = ''; for (const x of (p && p.sale) || []) if (x.from <= d) v = x.sale; return v; };
  /** ชื่อแบบไม่สนตัวพิมพ์ ช่องว่าง ขีด จุด → ช่องทาง · ใช้กับชื่อชีตในไฟล์แผนและคำหน้าชื่อคู่ค้า */
  const nk = s => String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9\u0e00-\u0e7f]+/g, ''), nameIdx = (st, map) => { const o = {}; map = map || st.usageMap; for (const p of st.pools) o[nk(p.name)] = o[nk(p.id)] = p.id; for (const k in map) if (map[k] !== '-' && !(k in GENERIC)) o[nk(k)] = map[k]; return o; };
  /** ช่องทางจากชื่อคู่ค้า: คำก่อน _ ต้องตรงทั้งคำ (WATSONS_…) · ไม่มี _ = คำแรก ๆ ที่ยาวพอ · ช่องทางใน TRCLOUD บอกกลุ่มไว้แล้ว (mt / ecom) ต้องอยู่กลุ่มเดียวกัน · ไม่แน่ใจ = '' */
  function partnerOf(st, map) {
    const ix = nameIdx(st, map), grp = Object.fromEntries(st.pools.map(p => [p.id, p.group])), look = s => { const t = String(s || '').trim(); if (!t) return ''; if (t.includes('_')) return ix[nk(t.split('_')[0])] || ''; if (ix[nk(t)]) return ix[nk(t)]; const w = t.split(/[\s\-.|/()]+/).filter(Boolean); for (let n = Math.min(3, w.length); n; n--) { const k = nk(w.slice(0, n).join('')); if (k.length >= 5 && ix[k]) return ix[k]; } return ''; };
    return l => { const p = look(l.pc) || look(l.pn), g = GENERIC[R.normCh(l.ch)]; return p && (!g || grp[p] === g) ? p : ''; };
  }
  /** ยอดใช้ไปจากเอกสาร ทุกที่ในไฟล์นี้เรียกผ่านตัวนี้ · ข้อมูลก่อน v7 ใช้กฎเดิม */
  function agg(st, lines, map, each) { const by = Object.fromEntries(st.pools.map(p => [p.id, p])); return R.usageAgg(lines, map || st.usageMap, st.alias, each || null, brandOf(st), st.v < 7 ? null : { sale: (p, d) => saleAt(by[p], d), who: partnerOf(st, map) }); }
  function model(st) {
    if (cache && cache.rev === st.rev && cache.st === st) return cache;
    const b = st.batches.find(x => x.id === st.active), L = R.buildLots(b ? rowsOf(b) : [], st.zones, st.alias), U = agg(st, st.usage);
    return cache = { st, rev: st.rev, batch: b, L, U, ev: new Map() };
  }
  /** Quota เฉพาะช่องทาง ของ SKU ('' = ทุกช่องทาง) · คนตั้งในหน้า สินค้า ก่อน ไม่ตั้ง = ตามรหัส (CYM… = Chayamiss) · -B / -C ใช้ของ SKU หลัก */
  const defOnly = (st, k) => { const b = BRAND.find(x => x[0].test(k)); return b && st.pools.some(p => p.id === b[1]) ? b[1] : ''; };
  const onlyOf = (st, sku) => { const k = R.baseSku(sku), o = st.only || {}; return k in o ? o[k] : defOnly(st, k); };
  /** ช่องนี้ใช้กับ SKU นี้ไม่ได้ (แสดง – แก้ไม่ได้) */
  const naOf = (st, sku, p) => { const o = onlyOf(st, sku); return o ? p.id !== o : !!p.brand; };
  /** ยอดใช้ไปของ SKU เฉพาะช่องทาง หักก้อนของตัวเองก้อนเดียว ขายผ่านช่องทางไหนก็ตาม · ข้อมูลก่อน v6 ยังไม่มีเรื่องนี้ */
  const brandOf = st => st.v < 6 ? null : sku => onlyOf(st, sku);
  const poolsFor = (st, sku) => poolsOf(st).filter(p => !naOf(st, sku, p));
  /** ส่งได้ของก้อน · null = ทุกช่องทางในก้อนยังรอเกณฑ์ */
  const availOf = (st, ev, r, id) => r ? r.pool[id].avail : st.channels.filter(c => c.pool === id).every(c => ev.ch[c.id].avail == null) ? null : 0;
  /** ตรวจ 1 SKU ณ วันนั้น เฉพาะก้อนที่ SKU นี้ใช้ได้ (ใช้ที่เดียวทั้งภาพรวม ชุดจัดสรร และตอนอนุมัติ) */
  const grpAvail = (st, ev, r, g) => r ? (r.grp[g.id] || { avail: null }).avail : g.pools.every(p => availOf(st, ev, null, p) == null) ? null : 0;
  const checkAt = (st, d, k, nw) => { const ev = evalDay(st, d), r = ev.bySku.get(k) || null, pools = poolsFor(st, k).map(p => availOf(st, ev, r, p.id) == null ? { ...p, wait: true } : p); return R.checkSku(r, pools, remOf(st, k, pools), nw || {}); };
  const evCtx = (st, crit) => ({ bySku: model(st).L.bySku, na: (sku, id) => naOf(st, sku, st.pools.find(p => p.id === id) || { id }), pools: poolsOf(st), channels: st.channels, crit: crit || st.crit, overrides: st.overrides, only711: st.cfg.only711 });
  function evalDay(st, d) { const m = model(st); if (!m.ev.has(d)) { if (m.ev.size > 8) m.ev.clear(); m.ev.set(d, R.evaluate(evCtx(st), d)); } return m.ev.get(d); }
  /** app = อนุมัติในรอบนี้ (รอบเดือน + ระหว่างเดือน) · mid = ส่วนที่ปรับระหว่างเดือน · used = ใช้ไปในรอบนี้ · rem = คงเหลือ */
  const quotaOf = (st, pool, sku) => { const x = R.quotaAt(st.quota, model(st).U.used, st.base, pool, sku); x.mid = ((st.mid || {})[pool] || {})[sku] || 0; return x; };
  /** รอบที่ช่องนี้นับอยู่ {start: นับใช้ไปตั้งแต่วันนี้, month: รอบเดือนไหน (null = ยกมาจากข้อมูลเดิม), at: จัดสรร ณ} · '*' = ทุก SKU ของก้อน */
  const roundOf = (st, pool, sku) => { const o = (st.round || {})[pool] || {}; return o[sku] || o['*'] || null; }, roundKey = r => !r ? '' : r.month ? 'm' + r.month : 'd' + r.start;
  /** ใช้ไปสะสมของเอกสารที่ลงวันที่ก่อน day (= ใช้ไปสะสม ณ สิ้นวันก่อนหน้า) */
  const usedTo = (st, day) => { const c = model(st).ub ||= {}; return c[day] ||= agg(st, st.usage.filter(l => l.date < day)).used; };
  const rawName = (st, sku) => st.products[sku] || (st.alias[sku] || {}).name || (Object.values(st.alias).find(a => a.sku === sku) || {}).name || (st.series[sku] || {}).name || (st.pnames || {})[sku] || (R.baseSku(sku) !== sku ? rawName(st, R.baseSku(sku)) : sku);
  /** Barcode ของ SKU หลัก (ข้อความ · ซ้ำข้าม SKU ได้) · ไม่มี = เลข 13 หลักหน้าชื่อ · ไม่มีเลย = '' */
  const bcOf = (st, sku) => { const k = (st.alias[sku] || {}).sku || sku; return st.barcode[k] || st.barcode[R.baseSku(k)] || R.barIn(rawName(st, k)); };
  const nameOf = (st, sku) => R.cutBar(rawName(st, sku), bcOf(st, sku));
  /** Series จาก Product Master เท่านั้น ไม่เดาจากชื่อ · รหัส 7-11 ใช้ของ SKU หลัก · ไม่มี = '' (ไม่ระบุ Series) */
  const seriesOf = (st, sku) => { const k = (st.alias[sku] || {}).sku || sku; return (st.series[k] || st.series[R.baseSku(k)] || {}).s || ''; };
  const known = (st, sku) => sku in st.products || model(st).L.bySku.has(sku) || model(st).L.noexp.has(sku);
  const OLDN = { MT: 'MT อื่น ๆ', ECOM: 'ECOM' }, poolName = st => id => (st.pools.find(p => p.id === id) || { name: OLDN[id] || id }).name;
  /** SKU ที่ต้องแสดง = มี Lot ที่ตรวจอายุได้ หรือยังมี Quota คงเหลือ (หมดทั้งสองอย่าง = ไม่แสดง) */
  function skusOf(st) { const U = model(st).U.used, s = new Set(model(st).L.bySku.keys()); for (const { id: p } of st.pools) for (const k of new Set([...Object.keys(st.quota[p] || {}), ...Object.keys(U[p] || {})])) if (((st.quota[p] || {})[k] || 0) !== ((U[p] || {})[k] || 0)) s.add(k); return [...s].sort(); }
  /** SKU ที่ผู้ใช้เห็น = มีอย่างน้อย 1 ก้อนของตัวเองที่ใช้กับ SKU นี้ได้ */
  const skusFor = (st, vis) => skusOf(st).filter(k => vis.some(p => !naOf(st, k, p)));
  const remOf = (st, sku, pools) => { const o = {}; for (const p of pools) o[p.id] = quotaOf(st, p.id, sku).rem; return o; };

  /* ---------- ผู้ใช้ + สิทธิ์ ---------- */
  let userId = 'Admin Officer'; try { userId = sessionStorage.getItem('quota-live:user') || userId; } catch (e) { /* โหมดส่วนตัว */ }
  /** อีก iframe ของหน้าเดียวกันอาจเปลี่ยน Role หรือวันที่ทดสอบไปแล้ว */
  function session() { try { userId = sessionStorage.getItem('quota-live:user') || userId; const d = sessionStorage.getItem('quota-live:today') || ''; if (d !== testDay) { testDay = d; cache = null; } } catch (e) { /* โหมดส่วนตัว */ } }
  const userOf = st => asUser(st, userId);
  function asUser(st, id) { const r = st.roles.find(x => x.id === id) || st.roles[0]; return { id: r.id, name: r.id, role: r.id, team: r.team, pools: r.pools, can: r.can, all: st.pools.every(p => r.pools.includes(p.id)) }; }
  /** หน้าที่แยกตามงาน (?page=) · เห็นหน้าเมื่อทำอะไรในหน้านั้นได้อย่างน้อย 1 อย่าง */
  const PAGES = { data: ['stock', 'usage', 'zones', 'crit', 'admin'], prod: ['alias'], map: ['map'], role: ['admin'], plan: ['set', 'approve', 'plan'], appr: ['approve'] };
  const seesPage = (u, p) => PAGES[p].some(r => u.can.includes(r)), needPage = (u, ...ps) => ps.some(p => seesPage(u, p)) || fail(403, 'บัญชีนี้ไม่มีสิทธิ์เปิดหน้านี้', 'forbidden');
  /** {หน้า: จำนวนเรื่องที่ต้องดู} เฉพาะหน้าที่เห็น · appr = ทุกแท็บของคิวรวมกัน (apprPlan = ส่วนที่เป็นแผนขาย) → เมนูและตัวเลขแดงของ Prototype */
  const pagesOf = (st, u) => { const b = badge(st), v = { data: b.sync + b.zone, prod: b.prod, map: b.map, role: 0, plan: st.psets.filter(s => s.status === 'draft' && s.back && s.by === u.id).length, appr: waitOf(st, u).length + waitPl(st, u).length }; return { ...Object.fromEntries(Object.keys(PAGES).filter(p => seesPage(u, p)).map(p => [p, v[p]])), ...(seesPage(u, 'appr') ? { apprPlan: waitPl(st, u).length } : {}) }; };
  /** ชุดที่รอคนนี้อนุมัติ (ไม่นับชุดที่ตัวเองส่ง) · รอนานสุดก่อน */
  const waitOf = (st, u) => u.can.includes('approve') ? st.sets.filter(s => s.status === 'submitted' && s.by !== u.id).sort((a, b) => a.submittedAt - b.submittedAt) : [];
  /** สั่งดึงเฉพาะยอดใช้ไป (ปุ่ม ↻ ในหน้า Quota): คนที่สร้างชุด อนุมัติ หรือ Sync ยอดใช้ไปได้ */
  const canUse = u => ['set', 'approve', 'usage'].some(r => u.can.includes(r));
  const need = (u, right, msg) => u.can.includes(right) || fail(403, msg || 'บัญชีนี้ไม่มีสิทธิ์ทำรายการนี้', 'forbidden');
  const visPools = (st, u) => poolsBy(st).filter(p => u.pools.includes(p.id)), seesP = (u, p) => u.pools.includes(p) || (p in OLDG && OLDG[p].some(x => u.pools.includes(x)));   // seesP รับรหัสกลุ่มเดิม MT / ECOM ของประวัติก่อน v1.11.29 ด้วย
  const visCh = (st, u) => st.channels.filter(c => c.pool ? u.pools.includes(c.pool) : u.all);
  const log = (st, u, act, ref, from, to) => { st.audit.push({ at: now(), by: u.id, act, ref, from: from == null ? '' : from, to: to == null ? '' : to }); if (st.audit.length > 20000) st.audit.splice(0, st.audit.length - 20000); };
  const dayOf = v => { if (!v) return today(); if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(R.dn(v))) fail(400, 'วันส่งไม่ถูกต้อง'); return R.dn(v); };
  /* ================================================================ mock — เส้น API */
  const GET = {}, POST = {}, PUT = {}, DEL = {};

  GET['/me'] = (st, u) => {
    return { user: { id: u.id, name: u.name, role: u.role, team: u.team }, all: u.all, can: u.can, pools: visPools(st, u).map(({ sale, ...p }) => p), folds: R.foldsOf(visPools(st, u)), channels: visCh(st, u), now: now(), today: todayISO(), testDay, mock: true, sample: st.sample, memOnly, roles: st.roles.map(r => ({ id: r.id, team: r.team })),
      todo: st.sets.filter(s => s.status === 'draft' && s.back && s.by === u.id).length, pages: pagesOf(st, u), pull: canUse(u), notes: st.notes.filter(x => x.to === u.id && !x.seen).map(x => ({ set: x.set, pools: x.pools })), drafts: draftsOf(st, u).map(s => ({ id: s.id, no: s.no, kind: s.kind, month: s.month, text: kindText(s), step: s.step, n: editedN(st, s), asOf: s.asOf, savedAt: s.savedAt, exp: !!s.exp })), warnUsed: (st.cfg.warn || {}).used || 80, ver: verOf(st), late: lateOf(st), badge: badge(st), portal: st.portal };
  };

  /* ---------- ครั้งที่จัดสรรแล้ว (ตัวเลือก จัดสรร ณ) ---------- */
  const dText = (d, y) => +d.slice(8) + ' ' + R.MON[+d.slice(5, 7) - 1] + (y ? ' ' + d.slice(0, 4) : '');
  /** ใหม่สุดก่อน · วันเดียวกันหลายครั้ง = 16 ธ.ค. 2026 (2) */
  function allocs(st) { const c = {}; return st.snaps.map((s, i) => { const k = c[s.asOf] = (c[s.asOf] || 0) + 1; return { id: s.id, asOf: s.asOf, text: dText(s.asOf, 1) + (k > 1 ? ' (' + k + ')' : ''), kind: s.kind || '', month: s.month || null, at: s.at, by: s.by, n: s.rows ? s.rows.length : s.n, latest: i === st.snaps.length - 1, src: s.src || '', v: s.v || null }; }).reverse(); }
  GET['/allocations'] = st => ({ list: allocs(st) });
  /** ภาพรวมที่ไม่ใช่ล่าสุดเก็บเป็นข้อความก้อนเดียว ให้บันทึกเร็วแม้เก็บหลายสิบครั้ง */
  const packSnaps = st => { st.snaps.forEach((s, i) => { if (i < st.snaps.length - 1 && s.rows) { s.n = s.rows.length; s.z = JSON.stringify(s.rows); delete s.rows; } }); }, snapRows = s => s.rows || JSON.parse(s.z || '[]');
  /** บันทึกภาพรวมทุก SKU ตอนอนุมัติมีผล · แถว = [sku, balance, ก้อน:[ส่งได้, อนุมัติ, ใช้ไป, คงเหลือ, ใกล้ตกเกณฑ์, ระหว่างเดือน, รอบ], ส่งได้ต่อช่องทาง, ขาด:[[ก้อน, จำนวน, สาเหตุ]], ส่งได้ต่อกลุ่ม {กลุ่ม: จำนวน}, รอเกณฑ์:[ก้อน]] */
  function takeSnap(st, s, d, at) {
    const pools = poolsOf(st), ev = evalDay(st, d), b = model(st).batch, folds = R.foldsOf(pools);
    st.snaps.push({ id: s.id, asOf: s.asOf, kind: s.kind || '', month: s.month || null, at, by: s.by, src: s.source || '', v: s.source && s.plan ? s.plan.v : null, stock: b ? b.asOf : null, usage: st.usageInfo ? st.usageInfo.asOf : null, pools: pools.map(p => p.id), chs: st.channels.map(c => c.id), rows: skusOf(st).map(k => { const r = ev.bySku.get(k) || null, c = checkAt(st, d, k); return [k, r ? r.bal : 0, pools.map(p => { if (naOf(st, k, p)) return null; const x = quotaOf(st, p.id, k), a = r ? r.pool[p.id] : null; return [availOf(st, ev, r, p.id), x.app, x.used, x.rem, a ? a.soon : 0, x.mid, roundKey(roundOf(st, p.id, k))]; }), st.channels.map(ch => r ? r.ch[ch.id].avail : ev.ch[ch.id].avail == null ? null : 0), c.short.map(y => [y.pool, y.n, y.why]), Object.fromEntries(folds.map(g => [g.id, grpAvail(st, ev, r, g)])), c.wait.map(y => y.pool)]; }) });
    if (st.snaps.length > 120) st.snaps.splice(0, st.snaps.length - 120); packSnaps(st);
  }

  /** ธงของแถว (ชิป + ผล) จากก้อนที่ผู้ใช้เห็น · ใช้ทั้งล่าสุดและย้อนหลัง */
  function flags(row, vis) {   // ส่งไม่ได้เลย = ดูเฉพาะช่องทางที่มีเกณฑ์แล้ว
    const av = Object.values(row.ch).filter(v => v != null), f = { over: false, noq: true, lock: false, soon: 0, none: row.bal > 0 && av.length > 0 && !av.some(v => v > 0) }, one = x => { row.rem += x.rem; if (x.rem > 0) f.noq = false; if (x.avail != null && x.rem > x.avail) f.over = true; if (x.soon) f.soon += x.soon; }; row.rem = 0;
    for (const p of vis) { one(row.pools[p.id]); if (p.lock && row.short.some(s => s.pool === p.id)) f.lock = true; } for (const g in row.grp) if (row.grp[g].old) one(row.grp[g]); row.flag = f; return row;
  }
  /** ยอดของกลุ่มที่ย่อได้ = ผลรวมของร้านที่ผู้ใช้เห็น · avail = Lot ที่ผ่านอย่างน้อย 1 ร้าน นับ Lot ละครั้ง · over = มีร้านที่ Quota เกินของที่ส่งได้ · hot = จำนวนร้านที่ใช้ไปถึงเส้นเตือน */
  function grpOf(st, folds, cells, avail) { const w = (st.cfg.warn || {}).used || 80, out = {}; for (const g of folds) { const o = out[g.id] = { avail: avail(g), app: 0, used: 0, rem: 0, mid: 0, soon: 0, hot: 0, over: false, na: true }; for (const p of g.pools) { const x = cells[p]; if (!x || x.na) continue; o.na = false; for (const n of ['app', 'used', 'rem', 'mid']) o[n] += x[n] || 0; o.soon = Math.max(o.soon, x.soon || 0); if (x.avail != null && x.rem > x.avail) o.over = true; if (x.app > 0 && Math.round(x.used / x.app * 100) >= w) o.hot++; } } return out; }
  function totals(rows, vis, folds) { const t = {}; for (const g of folds) { const o = t['g:' + g.id] = { avail: 0, rem: 0, app: 0, used: 0, short: 0 }; for (const r of rows) { const x = r.grp[g.id]; if (!x) continue; for (const n of ['avail', 'rem', 'app', 'used']) o[n] += x[n] || 0; if (r.short.some(s => g.pools.includes(s.pool) || s.pool === g.id)) o.short++; } } for (const p of vis) { t[p.id] = { avail: 0, rem: 0, app: 0, used: 0, short: 0, wait: rows.every(r => r.pools[p.id].na || r.pools[p.id].avail == null) }; for (const r of rows) { const x = r.pools[p.id], o = t[p.id]; o.avail += x.avail || 0; o.rem += x.rem; o.app += x.app; o.used += x.used; if (r.short.some(s => s.pool === p.id)) o.short++; } } return t; }
  /** 5 วันก่อนสิ้นเดือน: บอกล่วงหน้าว่าวันที่ 1 ระบบจะตั้ง Quota จาก Sales In ให้เอง → {month, text, v: รุ่นแผน (0 = ยังไม่มีแผน), n: SKU ที่ของไม่พอ} · ช่องทางที่มีชุดรอบเดือนหน้าอนุมัติไว้แล้วไม่นับ */
  function nextMon(st, vis) {
    const t = todayISO(), m = R.addMonth(t.slice(0, 7), 1); if (R.dn(eom(t)) - today() > 5) return null; const ps = vis.filter(p => !monthDone(st, [p.id], m)).map(p => p.id); if (!ps.length) return null; const c = model(st).nx ||= {}, key = m + ps.join(); if (c[key]) return c[key];
    const Q = planQ(st, m), d = R.dn(m + '-01'), ks = new Set(skusOf(st)); for (const p in Q.pools) for (const k in Q.pools[p]) ks.add(k); let n = 0; for (const k of ks) { const nw = {}; for (const p of st.pools) if (Q.has[p.id] && !naOf(st, k, p)) nw[p.id] = (Q.pools[p.id] || {})[k] || 0; if (checkAt(st, d, k, nw).short.some(y => ps.includes(y.pool))) n++; }
    return c[key] = { month: m, text: monText(m), v: Q.v, n };
  }
  /** as_of = รหัสครั้งที่จัดสรร หรือ latest · ครั้งก่อน = อ่านอย่างเดียว ตัวเลขตามที่บันทึกตอนอนุมัติ */
  GET['/quota'] = (st, u, q) => {
    const L = allocs(st), a = q.as_of && q.as_of !== 'latest' ? L.find(x => x.id === q.as_of) || fail(404, 'ไม่พบการจัดสรรครั้งนี้') : L[0] || null, m = model(st), vis = visPools(st, u), folds = R.foldsOf(vis), chs = visCh(st, u), src = { stock: srcOf(st, 'D1'), usage: srcOf(st, 'D6') };
    if (a && !a.latest) {
      const s = st.snaps.find(x => x.id === a.id), ix = s.pools, cx = s.chs, rows = snapRows(s).map(([k, bal, P, C, sh, G, wt]) => { const r = { sku: k, name: nameOf(st, k), bc: bcOf(st, k), series: seriesOf(st, k), bal, part: !!s.part, noexp: 0, pend: 0, pools: {}, ch: {}, pick: {}, short: sh.filter(y => y[2] !== 'wait' && seesP(u, y[0])).map(y => ({ pool: y[0], n: y[1], why: y[2] || '' })), wait: (wt || []).filter(p => u.pools.includes(p)).length }; for (const p of vis) { const z = P[ix.indexOf(p.id)], y = z || [null, 0, 0, 0, 0]; r.pools[p.id] = { avail: y[0], app: y[1], used: y[2], rem: y[3], soon: y[4], mid: y[5] || 0, rd: y[6] || '', na: !z }; } r.grp = grpOf(st, folds, r.pools, g => G ? G[g.id] ?? null : null); for (const g of folds) { const z = !G && P[ix.indexOf(g.id)]; if (z) r.grp[g.id] = { avail: z[0], app: z[1], used: z[2], rem: z[3], soon: z[4], mid: z[5] || 0, over: z[0] != null && z[3] > z[0], hot: 0, na: false, old: true }; } for (const c of chs) { const i = cx.indexOf(c.id); if (i >= 0) r.ch[c.id] = C[i]; } return flags(r, vis); }).filter(r => !s.part || u.all || vis.some(p => r.pools[p.id].rem));
      return { asOf: a, latest: false, part: !!s.part, ship: s.asOf, rows, tot: totals(rows, vis, folds), ch: {}, noCrit: [], bal: rows.reduce((x, r) => x + (r.bal || 0), 0), noexp: [], parked: null, ...src };
    }
    const d = dayOf(q.ship_date), ev = evalDay(st, d), ch = {}, PQ = planQ(st, todayISO().slice(0, 7));   // pl = Sales In ของเดือนนี้ ส่งไปเฉพาะเมื่อไม่เท่ากับ รอบเดือน
    const rowOf = sku => {
      const r = ev.bySku.get(sku) || null, c = checkAt(st, d, sku), row = { sku, name: nameOf(st, sku), bc: bcOf(st, sku), series: seriesOf(st, sku), bal: r ? r.bal : 0, noexp: m.L.noexp.get(sku) || 0, pend: 0, pools: {}, ch: {}, pick: {}, short: c.short.filter(y => u.pools.includes(y.pool)), wait: c.wait.filter(y => u.pools.includes(y.pool)).length };
      for (const p of vis) { if (naOf(st, sku, p)) { row.pools[p.id] = { avail: 0, soon: 0, app: 0, used: 0, rem: 0, na: true }; continue; } const x = quotaOf(st, p.id, sku), v = r ? r.pool[p.id] : null, rd = roundOf(st, p.id, sku), y = row.pools[p.id] = { avail: availOf(st, ev, r, p.id), soon: v ? v.soon : 0, app: x.app, used: x.used, rem: x.rem, mid: x.mid, rd: roundKey(rd), given: c.given[p.id] }; if (rd && rd.np) y.np = 1; if (PQ.has[p.id]) { const n = (PQ.pools[p.id] || {})[sku] || 0; if (n !== x.app - x.mid) y.pl = n; } row.pend += (m.U.pend[p.id] || {})[sku] || 0; }
      for (const k of chs) { const x = r && r.ch[k.id]; row.ch[k.id] = x ? x.avail : (ev.ch[k.id].avail == null ? null : 0); if (x && x.by) row.pick[k.id] = { use: x.use, by: x.by, a: x.a, b: x.b, reason: x.reason || '' }; }
      row.grp = grpOf(st, folds, row.pools, g => grpAvail(st, ev, r, g)); return flags(row, vis);
    }, rows = skusFor(st, vis).map(rowOf);
    for (const k of chs) ch[k.id] = { avail: ev.ch[k.id].avail, skus: ev.ch[k.id].skus };
    const nx = [...m.L.noexp].filter(x => x[1] > 0).map(([sku, qty]) => ({ sku, name: nameOf(st, sku), qty })).sort((x, y) => y.qty - x.qty);
    const tot = totals(rows, vis, folds); return { asOf: a, latest: true, part: false, ship: R.iso(d), rows, tot, noCrit: vis.filter(p => tot[p.id].wait && tot[p.id].rem > 0).map(p => p.id), ch, bal: m.L.sum.ok, noexp: nx, extra: nx.filter(x => !rows.some(r => r.sku === x.sku)).map(x => rowOf(x.sku)), next: nextMon(st, vis), parked: u.all ? { n: m.U.parked.length, qty: m.U.parked.reduce((x, l) => x + l.net, 0) } : null, ...src };
  };

  GET['/lots'] = (st, u, q) => {
    const d = dayOf(q.ship_date), ev = evalDay(st, d), r = ev.bySku.get(q.sku), vis = visPools(st, u), chs = visCh(st, u), c = checkAt(st, d, q.sku);
    return { sku: q.sku, noexp: model(st).L.noexp.get(q.sku) || 0, lots: r ? lotRows(r, d, vis, chs, c) : [] };
  };
  /** Lot 1 แถว + ช่องทางที่รับได้ + จัดให้ก้อนที่ผู้ใช้เห็น */
  const lotRows = (r, d, vis, chs, c) => r.lots.map((l, i) => ({ mfg: R.iso(l.m), exp: R.iso(l.e), left: l.e - d, full: l.e - l.m, qty: l.q, f7: l.f7, ch: chs.filter(k => r.ch[k.id].avail != null && r.ch[k.id].ok[i]).map(k => k.id), ok: vis.filter(p => r.pool[p.id].ok[i]).map(p => p.id), give: Object.fromEntries(vis.map(p => [p.id, ((c.picks[p.id] || []).find(x => x[0] === i) || [0, 0])[1]])) }));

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

  const lineKey = l => [l.line, l.date, l.type, l.ch, l.sku, l.qty, l.status, l.ref, l.pc || '', l.pn || ''].join('|');
  function usageSummary(st, w, map) {
    const M = { ...st.usageMap }; for (const k in map) if (map[k]) M[R.normCh(k)] = map[k];
    const old = {}; for (const l of st.usage) (old[l.doc] ||= []).push(l); let add = 0, chg = 0, same = 0; const docs = {}; for (const l of w.lines) (docs[l.doc] ||= []).push(l);
    for (const d in docs) { if (!old[d]) add++; else if (old[d].map(lineKey).sort().join('\n') === docs[d].map(lineKey).sort().join('\n')) same++; else chg++; }
    const after = agg(st, st.usage.filter(l => !docs[l.doc]).concat(w.lines), M), who = partnerOf(st, M), before = model(st).U, sumP = (U, p) => { const s = o => Object.values(o[p] || {}).reduce((a, v) => a + v, 0); return s(U.used) - s(st.base); }, park = {};
    for (const l of w.lines) if (!M[R.normCh(l.ch)] && !who(l) && !onlyOf(st, R.resolveSku(l.sku, st.alias).sku)) { const k = R.normCh(l.ch), o = park[k] ||= { ch: l.ch || '(ว่าง)', key: k, lines: 0, qty: 0 }; o.lines++; o.qty += l.qty; }
    return { id: w.id, file: w.file, sheet: w.sheet, rows: w.lines.length, docs: Object.keys(docs).length, add, chg, same, cancel: w.lines.filter(l => /ยกเลิก|cancel|void/i.test(l.status)).length, bad: w.bad, asOf: w.asOf, parked: Object.values(park), pools: poolsBy(st).map(p => ({ id: p.id, name: p.name, group: p.group, before: sumP(before, p.id), after: sumP(after, p.id) })) };
  }
  /** แถวจากไฟล์ / Portal → บรรทัดเอกสาร · เลขเอกสาร + บรรทัด ไม่ซ้ำ */
  function toLines(rows) {
    const seq = {}, seen = {}, bad = [], lines = []; let asOf = '';
    rows.forEach((r, i) => {
      if (!r.doc && !r.sku) return; const type = R.docType(r.type, r.doc), why = !r.doc ? 'ไม่มีเลขเอกสาร' : !r.date ? 'วันที่ไม่ถูกต้อง' : !r.sku ? 'ไม่มี SKU' : !Number.isFinite(r.qty) ? 'จำนวนไม่ใช่ตัวเลข' : !type ? 'ประเภทไม่ใช่ SO / ST / IV / TS / CN' : ''; if (why) { bad.push({ row: i + 1, doc: r.doc || '', why }); return; }
      const n = r.line ? String(r.line) : String(seq[r.doc] = (seq[r.doc] || 0) + 1), k = r.doc + '|' + n; if (seen[k]) { bad.push({ row: i + 1, doc: r.doc, why: 'เลขเอกสาร + บรรทัด ซ้ำในไฟล์' }); return; } seen[k] = 1; if (r.date > asOf) asOf = r.date;
      lines.push({ doc: r.doc, line: n, date: r.date, type, ch: r.ch || '', sku: r.sku, qty: Math.abs(r.qty), status: r.status || '', ref: r.ref || '', ...(r.pc || r.partner_code ? { pc: String(r.pc || r.partner_code) } : {}), ...(r.pn || r.partner_name ? { pn: String(r.pn || r.partner_name) } : {}) });
    }); return { lines, bad, asOf };
  }
  /** body = {file, sheet, rows:[{doc, line?, date, type, ch, sku, qty, status, ref?, pc?: รหัสคู่ค้า, pn?: ชื่อคู่ค้า}]} */
  POST['/imports/usage'] = { read: true, fn: (st, u, q, b) => {
    need(u, 'usage'); if (!b.rows || !b.rows.length) fail(400, 'ไฟล์ไม่มีข้อมูล'); const { lines, bad, asOf } = toLines(b.rows);
    if (!lines.length) fail(422, 'ไม่มีแถวที่ใช้ได้' + (bad[0] ? ' · แถวแรกที่ผิด: ' + bad[0].why : '')); const w = { id: 'w' + waitNo++, kind: 'usage', by: u.id, file: b.file, sheet: b.sheet || '', lines, bad, asOf }; wait.set(w.id, w); return usageSummary(st, w, {});
  } };
  const monText = m => R.MON[+m.slice(5) - 1] + ' ' + m.slice(0, 4);
  POST['/imports/:id/confirm'] = (st, u, q, b, p) => {
    const w = wait.get(p.id) || fail(404, 'รายการนำเข้านี้หมดอายุ กรุณาเลือกไฟล์ใหม่'); let id = w.id;
    if (w.kind === 'stock') {
      need(u, 'stock'); const s = stockSummary(st, w, b.zones || {}), left = s.zones.filter(z => z.on == null); if (left.length) fail(422, 'เลือก ✓ / ✕ ให้ Zone ใหม่ก่อน: ' + left.map(z => z.zone).join(' · '), 'zones');
      for (const z of s.zones) { st.zones[z.zone] = !!z.on; log(st, u, 'ตั้ง Zone', z.zone, 'ไม่รู้จัก', z.on ? 'ขายได้' : 'ขายไม่ได้'); }
      if (w.alias) Object.assign(st.alias, w.alias);
      id = useStock(st, u, { id: 'F-' + w.id + '-' + stampOf(now()), asOf: b.asOf || w.asOf, at: now(), src: 'file', file: w.file, sheet: w.sheet, rows: w.rows, names: w.names, n: w.n, note: 'ตรวจอายุได้ ' + R.fmt(s.sum.ok) }).id; log(st, u, 'นำเข้าไฟล์สำรอง Stock', w.file, s.prev == null ? '' : s.prev, s.sum.ok);
    } else {
      need(u, 'usage'); const map = b.map || {}; for (const k in map) if (map[k]) { need(u, 'map'); st.usageMap[R.normCh(k)] = map[k]; log(st, u, 'จับคู่ช่องทาง TRCLOUD', k, 'รอจับคู่', map[k]); }
      const docs = new Set(w.lines.map(l => l.doc)); useUsage(st, u, { id: 'F-' + w.id + '-' + stampOf(now()), asOf: Math.min(now(), Date.parse(w.asOf + 'T23:59:59+07:00')), at: now(), src: 'file', file: w.file, lines: st.usage.filter(l => !docs.has(l.doc)).concat(w.lines), note: docs.size + ' เอกสารในไฟล์' }); log(st, u, 'นำเข้าไฟล์สำรอง ยอดใช้ไป', w.file, '', w.lines.length + ' บรรทัด');
    }
    wait.delete(p.id); return { ok: true, id };
  };
  /* ---------- Sync จาก Portal (D1 Stock + D2 Zone สลับพร้อมกัน · D6 ยอดใช้ไป แยก) ----------
     จริง = งานตามเวลาฝั่ง Server: Portal → ตารางพัก → ตรวจ (R.syncCheck) → ผ่าน = สลับทั้งชุดใน Transaction เดียว · ไม่ผ่าน = ใช้ชุดเดิมต่อ
     โหมดจำลอง: ถึงรอบแล้วเดินให้เองตอนมีการเรียกข้อมูล (schedule) · Batch มาจาก portal-mock.js */
  const MIN = 6e4, SYNC0 = () => ({ condP: {}, loc: [], runs: [], hold: {}, due: {}, last: {}, usagePrev: null, portal: 'ok', syncAt: {}, pno: 0, dv: 0 }), stampOf = t => BKK(t).replace(/[-:T]/g, '').slice(0, 14), hm = t => BKK(t).slice(11, 16), dhm = t => dText(BKK(t).slice(0, 10)) + ' ' + hm(t), qtyOf = l => l.reduce((a, x) => a + (x.qty || 0), 0);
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
    const v = root.QLPortal.fetch({ kind, kase: o.force ? 'ok' : st.portal, solo: !!o.only && o.only.join() === 'D6', asOf, move: !o.auto && !same && st.portal === 'ok', no: st.pno, day: todayISO(), zones: [...new Set([...(st.loc.length ? st.loc : Object.keys(st.zones))])],
      stock: kind === 'stock' && b ? rowsOf(b).map(r => ({ item: r[0], name: st.products[r[0]] || (st.alias[r[0]] || {}).name || '', zone: r[1], mfg: r[2] == null ? null : R.iso(r[2]), exp: r[3] == null ? null : R.iso(r[3]), qty: r[4] })) : [], usage: kind === 'usage' ? st.usage : [], pick: kind === 'usage' ? [[nth(can('TT'), st.pno), 'TT'], [nth(can('Shopee'), st.pno), 'Shopee']].filter(x => x[0]) : [] });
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
    /* ไม่มีข้อมูลใหม่ติดกันหลายครั้ง = แถวเดียว นับจำนวนครั้ง */
    const put = (d, r) => { const p = d === k && old ? old : r.res === 'none' ? st.runs.filter(x => x.data === d).pop() : null; return p && (p === old || p.res === 'none') ? Object.assign(p, { end: t, tries: r.res === 'none' && p.res === 'none' ? (p.tries || 1) + 1 : 0 }, r) : addRun(st, u, { data: d, round: o.round || null, ...r }); };
    const end = (r, wait) => { const x = put(k, r); if (stock && !old) put('D2', { ...r, bad: [], ...(r.z || {}) }); if (wait) st.due[k] = { at: wait, n: (o.n || 0) + 1, round: o.round || t, run: x.id }; return x; };
    let v, z; try { v = fromPortal(st, stock ? 'stock' : 'usage', o); z = stock ? fromPortal(st, 'zone', o) : null; } catch (e) { if (!e.down) throw e; const i = o.n || 0, w = c.retry[i] ? t + c.retry[i] * MIN : 0; return end({ res: 'down', asOf: null, why: 'ต่อ Portal ไม่ได้' + (i ? ' · ลองใหม่แล้ว ' + i + ' ครั้ง' : '') }, w); }
    if (!o.force && v.data_as_of <= Math.max(cur ? cur.asOf : 0, (st.last[k] || { asOf: 0 }).asOf)) { const w = t + c.poll * MIN, more = o.auto && w <= o.round + c.pollMax * MIN; return end({ res: 'none', batch: v.batch_id, asOf: v.data_as_of, why: 'Portal ยังไม่มีข้อมูลใหม่' }, more ? w : 0); }
    const a = R.syncCheck(stock ? 'stock' : 'usage', v, cur ? { n: cur.n || cur.rows, qty: stock ? cur.sum.all : qtyOf(st.usage) } : null, c), b = stock ? R.syncCheck('zone', z, st.loc.length ? { n: st.loc.length } : null, c) : null, w = b && (b.res === 'bad' || (b.res === 'hold' && a.res === 'ok')) && a.res !== 'bad' ? b : a, base = { batch: v.batch_id, asOf: v.data_as_of, rows: a.n, bad: a.bad.slice(0, 50), diff: a.diff };
    st.last[k] = { id: v.batch_id, asOf: v.data_as_of }; if (w.res === 'bad') return end({ ...base, res: 'bad', why: (w === b ? 'Zone · ' : '') + w.why, z: { rows: b ? b.n : 0, why: w === b ? w.why : 'รอ Stock ราย Lot' } });
    const x = toBatch(k, v, a, b), bad = a.bad.concat(x.skip || []).slice(0, 50), zr = { rows: x.loc ? x.loc.length : 0, diff: null }; if (w.res === 'hold') { const r = end({ ...base, bad, res: 'hold', why: w.why, z: { ...zr, why: 'รอ Stock ราย Lot' } }); st.hold[k] = { run: r.id, x: JSON.stringify(x) }; return r; }
    delete st.hold[k]; useBatch(st, u, k, x); return end({ ...base, bad, res: 'ok', why: '', z: zr });
  }
  const runSync = (st, u, o) => { if (!o.auto && !o.force) st.pno++; const out = {}; for (const k of o.only || ['D1', 'D6']) { const r = syncOne(st, u, k, o); out[k] = { id: r.id, res: r.res, why: r.why }; if (!o.auto) st.syncAt[k] = /bad|down/.test(r.res) ? 0 : now(); } st.dv++; return out; };
  const slot = st => todayISO() + '|' + R.lastRound(now(), st.cfg.sync), needTick = st => st.tick !== slot(st) || Object.values(st.due).some(d => d.at <= now());
  /** ถอย วันที่ทดสอบ กลับมา (เฉพาะโหมดจำลอง) = ใช้ชุดล่าสุดที่ไม่เกินวันนั้น แล้ว Sync ต่อได้ปกติ */
  function rewind(st) {
    const t = now(), b = model(st).batch, i = st.usageInfo, over = x => !!x && x.asOf > t; if (!over(b) && !over(i)) return false;
    if (over(b)) { const x = st.batches.filter(y => !over(y)).sort((p, q) => q.asOf - p.asOf)[0] || b, l = rowsOf(x); if (over(x)) x.asOf = R.lastRound(t, st.cfg.sync) + 2 * MIN; delete x.z; x.rows = l; st.active = x.id; st.batches = st.batches.filter(y => !over(y)); }
    if (over(i)) { const p = st.usagePrev, d = todayISO(), a = Math.min(t - MIN, R.lastRound(t, st.cfg.sync) + 5 * MIN); if (p && !over(p.info)) { st.usage = JSON.parse(p.lines); st.usageInfo = p.info; } else { st.usage = st.usage.filter(l => l.date <= d); st.usageInfo = { ...i, id: 'TRC-' + stampOf(a), asOf: a, at: a, rows: st.usage.length, diff: null }; } st.usagePrev = null; }
    st.runs = st.runs.filter(r => r.start <= t); st.hold = {}; st.syncAt = {}; st.last = lastOf(st); cache = null; st.dv++; return true;
  }
  /** ถึงรอบ 08:00 / 16:00 = Sync · ถึงเวลาลองใหม่ = ทำต่อจากรอบเดิม · เรียกซ้ำได้ ผลเท่าเดิม */
  function schedule(st) { const r = R.lastRound(now(), st.cfg.sync), was = +String(st.tick).split('|')[1]; st.tick = slot(st); if (was !== r) { st.due = {}; if (!rewind(st)) runSync(st, SYS, { auto: true, round: r }); } else for (const k of Object.keys(st.due)) { const d = st.due[k]; if (d.at <= now()) runSync(st, SYS, { auto: true, only: [k], round: d.round, n: d.n, run: d.run }); } }
  const lastRun = (st, k) => { for (let i = st.runs.length - 1; i >= 0; i--) { const r = st.runs[i]; if (r.data === k && r.src === 'portal' && r.res !== 'back') return r; } return null; }, FAIL = /bad|down|hold|no$/;
  /** กด Sync ซ้ำได้อีกเมื่อไร (นับแยกต่อข้อมูล) · 0 = กดได้เลย */
  const againOf = (st, ks) => { const w = ks.map(k => st.syncAt[k] ? st.syncAt[k] + st.cfg.sync.again * MIN : 0); return w.every(x => x > now()) ? Math.min(...w) : 0; };
  /** เวลาของข้อมูลที่ใช้อยู่ + ขาดกี่รอบ + สาเหตุ (หัวหน้า Quota · ก่อนส่งอนุมัติ) */
  function srcOf(st, k) { const x = k === 'D6' ? st.usageInfo : model(st).batch; if (!x) return null; const n = R.missed(x.asOf, now(), st.cfg.sync), r = n ? lastRun(st, k) : null; return { asOf: x.asOf, src: x.src, file: x.file, missed: n, why: !n ? '' : r && r.res !== 'ok' && r.start > x.at ? r.why : 'ยังไม่ได้ข้อมูลรอบ ' + hm(R.lastRound(now() - st.cfg.sync.grace * MIN, st.cfg.sync)), again: againOf(st, [k]) }; }
  const lateOf = st => ['D1', 'D6'].map(k => { const x = srcOf(st, k); return x ? x.missed : 99; }).join('|');
  const verOf = st => [st.dv, st.active, st.usageInfo ? st.usageInfo.id : ''].join('|');
  /** ตัวเลขแดงของเมนู ข้อมูล Quota */
  function badge(st) { const m = model(st), p = m.pd ||= prodRows(st), f = ['D1', 'D6'].filter(k => { const r = lastRun(st, k); return r && FAIL.test(r.res); }).length, zone = zonesOf(st).filter(z => !(z in st.zones)).length, map = new Set(m.U.parked.map(l => R.normCh(l.ch))).size + st.shops.filter(s => !s.pool).length, prod = p.filter(r => r.un || (r.stock && !r.series)).length; return { sync: f, prod, zone, map, n: f + prod + zone + map }; }
  /** หน้า Sync · brief=1 = ถามแค่ว่าข้อมูลเปลี่ยนหรือยัง (ทุก Role) */
  GET['/sync'] = (st, u, q) => {
    if (q.brief) return { user: u.id, today: todayISO(), ver: verOf(st), late: lateOf(st), stock: srcOf(st, 'D1'), usage: srcOf(st, 'D6') }; needPage(u, 'data'); const c = st.cfg.sync, t = now(), b = model(st).batch, prev = b && st.batches.find(x => x.id === b.prev), up = st.usagePrev && st.usagePrev.info;
    const item = (k, d) => { const s = srcOf(st, d), r = lastRun(st, k), h = k === d && st.hold[d] && st.hold[d].run, w = st.due[d]; return { data: k, asOf: s && s.asOf, src: s && s.src, file: s && s.file, missed: s ? s.missed : 99, rows: k === 'D1' ? b && b.n : k === 'D2' ? zonesOf(st).length : st.usageInfo && st.usageInfo.rows, run: r, hold: h || null, fail: !!r && FAIL.test(r.res), next: w ? w.at : R.nextRound(t, c), retry: !!w }; };
    return { at: c.at, again: againOf(st, ['D1', 'D6']), everyMin: c.again, can: { run: has(u, 'stock') || has(u, 'usage'), D1: has(u, 'stock'), D6: has(u, 'usage') }, items: [item('D1', 'D1'), item('D2', 'D1'), item('D6', 'D6')], back: { D1: prev ? { asOf: prev.asOf } : null, D6: up ? { asOf: up.asOf } : null }, badge: badge(st), runs: st.runs.filter(r => r.data !== 'D2').slice(-c.keep * 2).reverse() };
  };
  /** Sync ตอนนี้ · {force:true} = รัน Batch เดิมซ้ำ (ผลเท่าเดิม) · {only:['D6']} = ปุ่ม ↻ ดึงเฉพาะยอดใช้ไป → D6.changed = จำนวน SKU ที่ Quota เปลี่ยน */
  POST['/sync/run'] = (st, u, q, b) => {
    const ks = ['D1', 'D6'].filter(k => !Array.isArray(b.only) || b.only.includes(k)), d6 = ks.join() === 'D6'; if (!ks.length) fail(422, 'ไม่มีข้อมูลให้ Sync', 'only'); if (!has(u, 'stock') && !has(u, 'usage') && !(d6 && canUse(u))) fail(403, 'บัญชีนี้สั่ง Sync ไม่ได้', 'forbidden');
    if (d6 && st.hold.D6) return { D6: { id: st.hold.D6.run, res: 'hold', why: 'ยอดผิดปกติ รอตรวจ', changed: 0 } }; const w = againOf(st, ks); if (!b.force && w) fail(409, 'กดได้อีกครั้ง ' + hm(w), 'wait', { at: w });
    const vis = visPools(st, u), rem = () => new Map(skusOf(st).map(k => [k, vis.map(p => quotaOf(st, p.id, k).rem).join()])), was = d6 ? rem() : null, out = runSync(st, u, { force: !!b.force, only: b.force ? ks : ks.filter(k => !againOf(st, [k])) });
    if (d6) { const nx = rem(); out.D6.changed = [...new Set([...was.keys(), ...nx.keys()])].filter(k => (was.get(k) || '') !== (nx.get(k) || '')).length; } return out;
  };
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
    for (const [it, z, m, e, qty] of rowsOf(b)) { total += qty; if (!qty) continue; const k = rowKey(st, it), f = R.resolveSku(it, st.alias), x = M.get(k) || { sku: k, name: nameOf(st, k), bc: bcOf(st, k), series: seriesOf(st, k), f7: f.f7, main: f.f7 && !f.unpaired ? f.sku : '', c: {} }; M.set(k, x); const i = R.condOf(it, condZ(st, z)) + '|' + R.ageKey(e == null ? null : e - d), y = x.c[i] ||= [0, 0]; y[0] += qty; if (st.zones[z]) y[1] += qty; }
    return { batch: { id: b.id, asOf: b.asOf, src: b.src, latest: b.id === st.active }, batches: st.batches.map(x => ({ id: x.id, asOf: x.asOf, src: x.src, active: x.id === st.active })).sort((x, y) => y.asOf - x.asOf), rows: [...M.values()], total };
  };
  GET['/stock/:sku'] = (st, u, q, b0, p) => {
    const b = batchOf(st, q.batch) || fail(404, 'ยังไม่มีข้อมูล Stock'), d = dayB(b), G = new Map(); let quota = 0; for (const [it, z, m, e, qty] of rowsOf(b)) if (qty && rowKey(st, it) === p.sku) { const k = [it, z, m, e].join('|'), x = G.get(k); if (st.zones[z] && m != null && e != null) quota += qty; if (x) x.qty += qty; else G.set(k, { item: it, zone: z, mfg: m == null ? null : R.iso(m), exp: e == null ? null : R.iso(e), left: e == null ? null : e - d, age: R.ageKey(e == null ? null : e - d), qty, cond: R.condOf(it, condZ(st, z)), on: !!st.zones[z] }); }
    const f = R.resolveSku(p.sku, st.alias), main = f.f7 ? (f.unpaired ? '' : f.sku) : p.sku; return { sku: p.sku, name: nameOf(st, p.sku), bc: bcOf(st, p.sku), series: seriesOf(st, p.sku), f7: f.f7, main, quota, inQuota: !!main && model(st).L.bySku.has(main), lots: [...G.values()].sort((x, y) => (x.left == null ? 1e9 : x.left) - (y.left == null ? 1e9 : y.left) || y.qty - x.qty) };
  };

  /* ---------- สินค้า: SKU · ชื่อ · Barcode · Series · รหัส 7-11 (ตารางเดียว) ---------- */
  /** ในข้อมูลจำลอง คู่รหัสเก็บเป็น alias[รหัส] = {sku} · ฝั่ง Server = products.codes_711 */
  function prodRows(st) {
    const M = new Map(), b = model(st).batch, get = (k, un) => { let x = M.get(k); if (!x) M.set(k, x = { sku: k, name: nameOf(st, k), bc: un ? '' : bcOf(st, k), series: un ? '' : seriesOf(st, k), only: un ? '' : onlyOf(st, k), codes: [], stock: 0, un: !!un }); return x; };
    for (const [it, , , , q] of b ? rowsOf(b) : []) { const f = R.resolveSku(it, st.alias), x = f.unpaired ? get(it, true) : get(R.baseSku(f.sku)); x.stock += q; } for (const k in st.series) if (!(k in st.alias)) get(k); for (const k in st.products) if (!R.resolveSku(k, st.alias).f7) get(R.baseSku(k));
    for (const c in st.alias) if (st.alias[c].sku) get(st.alias[c].sku).codes.push(c); else get(c, true); for (const x of M.values()) x.codes.sort(); return [...M.values()].sort((a, c) => c.un - a.un || !!c.stock - !!a.stock || (a.sku < c.sku ? -1 : 1));
  }
  GET['/products'] = (st, u) => { needPage(u, 'prod'); const rows = prodRows(st); return { rows, pools: poolsOf(st).map(p => ({ id: p.id, name: p.name })), only711: st.cfg.only711, info: st.seriesInfo, count: { all: rows.filter(r => !r.un).length, none: rows.filter(r => !r.un && r.stock && !r.series).length, un: rows.filter(r => r.un).length } }; };
  /** ตั้ง Quota เฉพาะช่องทาง ของ SKU ('' = ทุกช่องทาง) · ก้อนที่ยังใช้ได้ = คงเหลือเท่าเดิม · ก้อนใหม่ = เริ่มที่ 0 · ก้อนที่ใช้ไม่ได้แล้ว = ตัด Quota ออก (ลงประวัติ) */
  function setOnly(st, u, k, v) {
    const o = onlyOf(st, k); if (v === o) return 0; if (v && !st.pools.some(p => p.id === v)) fail(400, 'ไม่พบช่องทาง ' + v); const mine = x => R.baseSku(x) === k, hit = st.sets.find(s => s.status === 'submitted' && Object.keys(s.lines).some(mine)); if (hit) fail(409, k + ' อยู่ในชุด ' + hit.no + ' ที่รออนุมัติ เปลี่ยนหลังชุดนี้เสร็จ');
    const U0 = model(st).U.used, ks = [...new Set([k, ...st.pools.flatMap(p => [...Object.keys(st.quota[p.id] || {}), ...Object.keys(U0[p.id] || {})])])].filter(mine), at = (U, p, x) => (U[p] || {})[x] || 0, was = new Set(st.pools.filter(p => naOf(st, k, p)).map(p => p.id)); if (v === defOnly(st, k)) delete st.only[k]; else st.only[k] = v; cache = null; const U1 = model(st).U.used;
    for (const p of st.pools) for (const x of ks) {
      const q = st.quota[p.id] ||= {}, b = st.base[p.id] ||= {}, n0 = at(U0, p.id, x), n1 = at(U1, p.id, x); if (naOf(st, k, p)) { if ((q[x] || 0) - n0) log(st, u, 'ตัด Quota', x + ' ' + p.id, (q[x] || 0) - n0, 0); for (const y of [st.quota, st.base, st.mid]) if (y[p.id]) delete y[p.id][x]; continue; }
      if (was.has(p.id)) { q[x] = b[x] = n1; if (st.mid[p.id]) delete st.mid[p.id][x]; } else if (n1 !== n0) { q[x] = (q[x] || 0) + n1 - n0; b[x] = (b[x] || 0) + n1 - n0; }
    }
    for (const s of st.sets) if (s.status === 'draft' || (s.status === 'approved' && !s.effectiveAt)) dropNa(st, s); log(st, u, 'Quota เฉพาะช่องทาง', k, o || 'ทุกช่องทาง', v || 'ทุกช่องทาง'); cache = null; return 1;
  }
  /** ตัดช่องที่ใช้กับ SKU นั้นไม่ได้ออกจากชุด */
  function dropNa(st, s) { for (const k in s.lines) { const l = s.lines[k]; for (const p of st.pools) if (naOf(st, k, p)) for (const o of ['nw', 'ed', 'pre', 'cur']) if (l[o]) delete l[o][p.id]; tidy(s, k); } }
  /** {rows:[{sku, series?, barcode?, only?, codes_711?:[…]}], only711?, file?, check?} · only = Quota เฉพาะช่องทาง ('' = ทุกช่องทาง) · barcode ซ้ำข้าม SKU ได้ · แก้ในตาราง: codes_711 = รหัสทั้งหมดของ SKU นั้น · จากไฟล์ (file): ช่องว่าง = ไม่เปลี่ยน รหัสเดิมไม่ถูกลบ
      รหัสเดียวอยู่ 2 SKU = 422 'dup' ไม่บันทึกเลย · check = ตรวจอย่างเดียว */
  PUT['/products'] = { read: b => !!b.check, fn: (st, u, q, b) => {
    need(u, 'alias', 'บัญชีนี้แก้ข้อมูลสินค้าไม่ได้'); const file = !!b.file, rows = [], at = {}, clean = l => [...new Set((Array.isArray(l) ? l : String(l || '').split(/[,;\s]+/)).map(x => String(x).trim()).filter(Boolean))]; for (const r of b.rows || []) { const k = String(r.sku || '').trim(); if (!k) continue; const x = at[k]; if (x) { if (!x.series && r.series) x.series = r.series; if (!x.barcode && r.barcode) x.barcode = r.barcode; if (r.codes_711 != null) x.codes_711 = clean(x.codes_711).concat(clean(r.codes_711)); } else rows.push(at[k] = { ...r, sku: k }); }
    if (file && !rows.length) fail(422, 'ไม่มีแถวที่มีรหัสสินค้า'); const L = {}, S = {}, B = {}, own = {}, dup = []; for (const c in st.alias) if (st.alias[c].sku) (L[st.alias[c].sku] ||= []).push(c);
    for (const r of rows) { if (r.barcode != null || (file && R.barIn(r.name))) { const v = R.toBar(r.barcode) || (file ? R.barIn(r.name) : ''); if (!v && String(r.barcode).trim() && !file) fail(422, 'Barcode ของ ' + r.sku + ' ไม่ถูกต้อง'); if ((v || !file) && v !== (st.barcode[r.sku] || '')) B[r.sku] = v; }
      if (r.codes_711 != null) { const c = clean(r.codes_711); L[r.sku] = file ? [...new Set((L[r.sku] || []).concat(c))] : c; } if (r.series != null) { const v = String(r.series).trim(); if (v || !file) S[r.sku] = { ...(st.series[r.sku] || { sub: '' }), s: v, ...(r.sub ? { sub: String(r.sub).trim() } : {}), ...(r.name ? { name: String(r.name).trim() } : {}) }; else if (file && !(r.sku in st.series)) S[r.sku] = { s: '', sub: '', ...(r.name ? { name: String(r.name).trim() } : {}) }; } }
    for (const k of Object.keys(L).sort()) for (const c of L[k]) { if (own[c] && own[c] !== k) dup.push({ code: c, skus: [own[c], k] }); else if (c === k || (c in st.products && !R.resolveSku(c, st.alias).f7)) dup.push({ code: c, skus: [k], main: true }); else own[c] = k; }
    const t = { ...st, series: { ...st.series, ...S } }, chg = Object.keys(own).filter(c => (st.alias[c] || {}).sku !== own[c]), off = Object.keys(st.alias).filter(c => st.alias[c].sku && !own[c]), say = dup.slice(0, 3).map(d => d.main ? d.code + ' เป็นรหัสสินค้าหลักอยู่แล้ว' : d.code + ' อยู่ทั้ง ' + d.skus.join(' และ ')).join(' · ');
    if (b.check) { const ks = [...new Set([...model(st).L.bySku.keys()].map(k => R.baseSku((st.alias[k] || {}).sku || k)))].sort(), no = ks.filter(k => !seriesOf(t, k)), g = {}; for (const k of ks) { const x = seriesOf(t, k); if (x) g[x] = (g[x] || 0) + 1; } return { file: b.file, rows: rows.length, has: ks.length - no.length, none: no.length, list: no.map(k => ({ sku: k, name: nameOf(st, k), why: at[k] ? 'ช่อง Series ว่าง' : 'ไม่มีในไฟล์' })), groups: Object.entries(g).map(([name, n]) => ({ name, n })).sort((x, y) => y.n - x.n), codes: { file: rows.reduce((a, r) => a + clean(r.codes_711).length, 0), add: chg.length, keep: Object.keys(own).length - chg.length }, bars: { file: rows.filter(r => R.toBar(r.barcode) || R.barIn(r.name)).length, add: Object.keys(B).length, bad: rows.filter(r => r.barcode && !R.toBar(r.barcode)).length }, dup, say }; }
    if (dup.length) fail(422, 'รหัส 7-11 ซ้ำ: ' + say, 'dup', { dup }); let n = 0;
    for (const c of off) { log(st, u, 'จับคู่รหัส 7-11', c, st.alias[c].sku, ''); if (/^8\d{5,6}$/.test(c)) st.alias[c] = { ...st.alias[c], sku: '' }; else delete st.alias[c]; n++; } for (const c of chg) { const o = st.alias[c]; log(st, u, 'จับคู่รหัส 7-11', c, o ? o.sku : '', own[c]); st.alias[c] = { sku: own[c], name: (o || {}).name || st.products[c] || '' }; n++; }
    for (const k in B) { if (!file) log(st, u, 'แก้ Barcode', k, st.barcode[k] || '', B[k]); if (B[k]) st.barcode[k] = B[k]; else delete st.barcode[k]; n++; }
    for (const k in S) { const o = st.series[k]; if (!o || o.s !== S[k].s) { n++; if (!file) log(st, u, 'แก้ Series', k, o ? o.s : '', S[k].s); } st.series[k] = S[k]; } if (typeof b.only711 === 'boolean' && b.only711 !== st.cfg.only711) { log(st, u, 'ตั้งค่า', 'รหัส 7-11 นับให้ 7-11 เท่านั้น', st.cfg.only711, b.only711); st.cfg.only711 = b.only711; n++; }
    if (!file) for (const r of rows) if (r.only != null) n += setOnly(st, u, R.baseSku(r.sku), String(r.only)); if (file) { st.seriesInfo = { at: now(), by: u.id, file: b.file }; log(st, u, 'นำเข้า Product Master', b.file, '', rows.length + ' SKU'); } return { ok: true, changed: n };
  } };

  /* ---------- ตั้งค่า ---------- */
  GET['/settings/zones'] = (st, u) => { needPage(u, 'data'); const q = {}, b = model(st).batch; for (const r of b ? rowsOf(b) : []) q[r[1]] = (q[r[1]] || 0) + r[4]; return { zones: zonesOf(st).map(z => ({ zone: z, cond: condZ(st, z), on: !!st.zones[z], isNew: !(z in st.zones), qty: q[z] || 0 })).sort((a, c) => c.isNew - a.isNew || !!c.qty - !!a.qty || (a.zone < c.zone ? -1 : 1)) }; };
  /** {zones:[{zone, cond?, on?}]} ส่งเฉพาะ Zone ที่เปลี่ยน · สภาพ กับ นับเข้า Quota เป็นคนละค่า · Zone ใหม่ที่บันทึกแล้ว = รู้จัก */
  PUT['/settings/zones'] = (st, u, q, b) => {
    need(u, 'zones'); const all = zonesOf(st), nm = c => (R.COND_TH[c] || R.COND_TH.none)[0]; let n = 0; for (const x of b.zones || []) {
      if (!all.includes(x.zone)) fail(404, 'ไม่พบ Zone ' + x.zone); if (x.cond != null && x.cond !== '' && !ZCOND.includes(x.cond)) fail(400, 'สภาพไม่ถูกต้อง');
      const c0 = condZ(st, x.zone), on0 = st.zones[x.zone]; if (x.cond != null && x.cond !== c0) { log(st, u, 'ตั้งสภาพ Zone', x.zone, nm(c0), nm(x.cond)); st.cond[x.zone] = x.cond; n++; } const on = x.on == null ? !!on0 : !!x.on; if (on !== on0) { log(st, u, 'ตั้ง Zone', x.zone, on0 == null ? 'ใหม่' : on0 ? 'นับเข้า Quota' : 'ไม่นับ', on ? 'นับเข้า Quota' : 'ไม่นับ'); st.zones[x.zone] = on; n++; }
    } return { ok: true, changed: n };
  };
  /** parked = เอกสารที่บอกช่องทางไม่ได้ ยังไม่หัก Quota (gen = ชื่อรวม mt / ecom จับคู่ทั้งชื่อไม่ได้ ใช้คำหน้าชื่อคู่ค้าแทน) · docs = บรรทัดเอกสารที่พักไว้ · sales = แบบขายของ MT · shops = ร้านในแผนที่ยังไม่รู้ช่องทาง */
  GET['/settings/usage-map'] = (st, u) => {
    needPage(u, 'map'); const P = model(st).U.parked, g = {}, t = todayISO(); for (const l of P) { const c = R.normCh(l.ch), gen = c in GENERIC, who = String(l.pc || l.pn || '').trim(), h = gen && who ? R.normCh(who.split('_')[0]) : '', o = g[c + '|' + h] ||= { ch: l.ch || '(ว่าง)', key: h || c, who: gen ? who : '', gen: gen && !h, lines: 0, qty: 0 }; o.lines++; o.qty += l.net; }
    return { map: Object.keys(st.usageMap).sort().filter(k => u.all || u.pools.includes(st.usageMap[k])).map(k => ({ ch: k, pool: st.usageMap[k] })), parked: u.all ? Object.values(g) : [], docs: u.all ? P.map(l => ({ doc: l.doc, line: l.line, date: l.date, type: l.type, ch: l.ch, who: l.pn || l.pc || '', sku: l.sku, qty: l.net })) : [],
      sales: visPools(st, u).filter(p => p.group === 'MT').map(p => { const l = p.sale || [], x = l[l.length - 1]; return { id: p.id, name: p.name, sale: saleOf(p), now: saleAt(p, t), from: x && x.from > t ? x.from : '', hist: l.slice().reverse() }; }), shops: st.shops.filter(s => !s.pool && u.all).map(s => ({ id: s.id, name: s.name })), groups: [['MT', 'MT'], ['ECOM', 'ECOM'], ['', 'อื่น ๆ']] };
  };
  /** เปลี่ยนแบบขาย มีผลวันที่ 1 เดือนถัดไป ยอดเก่าไม่คิดใหม่ · เปลี่ยนกลับก่อนถึงวัน = ยกเลิกรายการนั้น */
  function setSale(st, u, id, sale) { const p = st.pools.find(x => x.id === id) || fail(404, 'ไม่พบช่องทาง ' + id); if (p.group !== 'MT') fail(400, 'ตั้งแบบขายได้เฉพาะร้าน MT'); if (!['consign', 'credit'].includes(sale)) fail(400, 'แบบขายไม่ถูกต้อง'); const was = saleOf(p); if (was === sale) return 0; const from = R.addMonth(todayISO().slice(0, 7), 1) + '-01', l = (p.sale || []).filter(x => x.from < from); if (!l.length || l[l.length - 1].sale !== sale) l.push({ from, sale, by: u.id, at: now() }); p.sale = l; log(st, u, 'ตั้งแบบขาย', p.name, was || 'ยังไม่ระบุ', sale + ' ตั้งแต่ ' + from); cache = null; return 1; }
  /** ร้านในแผนที่ไม่รู้ช่องทาง → รวมเข้าช่องทางที่เลือก ทุกรุ่นของแผนและทุกชุด */
  function joinShop(st, u, s, pool) { const T = addShop(st, pool === 'TT' ? s.name : pool, pool); for (const P of st.plans) { const N = P.lines || JSON.parse(P.z), a = N[s.id]; if (!a) continue; const D = N[T.id] ||= { in: {} }; for (const t of ['in', 'out']) for (const k in a[t]) { const o = D[t] ||= {}; o[k] = o[k] ? o[k].map((v, i) => v + (a[t][k][i] || 0)) : a[t][k]; } delete N[s.id]; if (Object.values(a.in || {}).some(any)) P.had = [...new Set([...(P.had || []), pool])]; if (P.lines) P.lines = N; else P.z = JSON.stringify(N); } for (const x of st.psets) for (const id of Object.keys(x.cells)) if (uncid(id).shop === s.id) { const n = cid(T.id, uncid(id).key, uncid(id).t); x.cells[n] ||= x.cells[id]; delete x.cells[id]; } st.shops = st.shops.filter(x => x !== s); log(st, u, 'จับคู่ร้านใน Sales Planning', s.name, 'รอจับคู่', pool); cache = null; }
  /** {map:[{ch, pool ('' = เอาออก · '-' = ไม่นับ)}], sales:[{pool, sale}], shops:[{id, pool}]} */
  PUT['/settings/usage-map'] = (st, u, q, b) => {
    need(u, 'map'); for (const x of b.shops || []) { const s = st.shops.find(y => y.id === x.id && !y.pool) || fail(404, 'ไม่พบร้าน ' + x.id); if (!x.pool) continue; if (!st.pools.some(p => p.id === x.pool)) fail(400, 'ไม่พบช่องทาง ' + x.pool); joinShop(st, u, s, x.pool); } for (const x of b.sales || []) if (x.sale) setSale(st, u, x.pool, x.sale);
    for (const x of b.map || []) { const k = R.normCh(x.ch); if (!k) continue; if (x.pool && x.pool !== '-' && k in GENERIC) fail(422, k + ' เป็นชื่อรวม บอกร้านไม่ได้ · จับคู่จากชื่อคู่ค้าแทน', 'generic'); if (x.pool && x.pool !== '-' && !st.pools.some(p => p.id === x.pool && !p.brand)) fail(400, (st.pools.some(p => p.id === x.pool) ? 'หักจาก SKU ไม่ใช่จากช่องทาง: ' : 'ไม่พบช่องทาง ') + x.pool); if ((st.usageMap[k] || '') !== (x.pool || '')) log(st, u, 'จับคู่ช่องทาง TRCLOUD', k, st.usageMap[k] || 'รอจับคู่', x.pool || 'รอจับคู่'); if (x.pool) st.usageMap[k] = x.pool; else delete st.usageMap[k]; } return { ok: true };
  };
  /** เพิ่มช่องทาง Quota ใหม่ {name, group: 'MT'|'ECOM'|''} · ได้ครบทั้งเกณฑ์อายุ (รอเกณฑ์) แผนขาย และชื่อใน TRCLOUD · Quota เริ่มที่ 0 · ลำดับได้ของ = ท้ายกลุ่ม · Role ที่เห็นครบทั้งกลุ่มเห็นช่องทางใหม่ด้วย */
  POST['/settings/pools'] = (st, u, q, b) => {
    need(u, 'map'); const name = String(b.name || '').trim().slice(0, 30), g = ['MT', 'ECOM'].includes(b.group) ? b.group : name; if (!name || /[|:]/.test(name)) fail(400, 'ใส่ชื่อช่องทาง'); if (st.pools.some(p => nk(p.name) === nk(name) || nk(p.id) === nk(name)) || R.normCh(name) in GENERIC || nk(name) in nameIdx(st)) fail(409, 'มีช่องทาง ' + name + ' แล้ว', 'dup');
    const same = st.pools.filter(p => p.group === g), all = st.pools.map(p => p.id), add = n => { const at = same.length ? Math.max(...same.map(p => p[n])) : Math.max(...st.pools.map(p => p[n])); for (const p of st.pools) if (p[n] > at) p[n]++; return at + 1; }, P = { id: name, name, group: g, seq: add('seq'), order: add('order'), lock: false, ...(g === 'MT' ? { sale: [] } : {}) };
    for (const r of st.roles) if (same.length ? same.every(p => r.pools.includes(p.id)) : all.every(p => r.pools.includes(p))) r.pools.push(name); st.pools.push(P); st.channels.splice(st.channels.filter(c => c.pool).length, 0, chanOf(P)); st.crit.push({ id: 'c' + st.seq++, ch: name, ver: 1, from: '2026-01-01', a: { type: 'wait' }, b: null, pick: 'sku', contract: '', note: 'ช่องทางใหม่', by: u.id, at: now() }); st.usageMap[R.normCh(name)] = name; addShop(st, name, name); cache = null;
    const U = model(st).U.used[name] || {}; st.quota[name] = { ...U }; st.base[name] = { ...U }; st.round[name] = { '*': { start: todayISO(), month: null, at: '' } }; log(st, u, 'เพิ่มช่องทาง', name, '', g); cache = null; return { ok: true, id: name };
  };
  GET['/settings/roles'] = (st, u) => needPage(u, 'role', 'data') && ({ roles: st.roles, pools: poolsOf(st), rights: RIGHTS });
  PUT['/settings/roles'] = (st, u, q, b) => { need(u, 'admin'); for (const x of b.roles || []) { const r = st.roles.find(y => y.id === x.id); if (!r) continue; const p = x.pools.filter(y => st.pools.some(z => z.id === y)), c = x.can.filter(y => RIGHTS.includes(y)); if (r.id === 'Root Admin' && !c.includes('admin')) fail(400, 'Root Admin ต้องมีสิทธิ์ตั้งค่า'); const o = r.pools.join() + ' / ' + r.can.join(); if (o !== p.join() + ' / ' + c.join()) log(st, u, 'ตั้งสิทธิ์', r.id, o, p.join() + ' / ' + c.join()); r.pools = p; r.can = c; } if (b.order) { const o = poolsOf(st).map(p => p.id).join(' → '); b.order.forEach((id, i) => { const p = st.pools.find(y => y.id === id); if (p) p.order = i + 1; }); const n = poolsOf(st).map(p => p.id).join(' → '); if (o !== n) log(st, u, 'ตั้งลำดับช่องทาง', '', o, n); } return { ok: true }; };
  GET['/audit'] = (st, u) => { need(u, 'admin'); return { audit: st.audit.slice(-200).reverse() }; };

  /* ================================================================ mock — ชุดจัดสรร */
  const LIVE = ['draft', 'submitted'], STATUS = { draft: 'ร่าง', submitted: 'รออนุมัติ', approved: 'อนุมัติแล้ว', discarded: 'ทิ้งแล้ว' }, SYS = { id: 'ระบบ', can: [] }, has = (u, r) => u.can.includes(r);
  /** วันที่ใช้คิดอายุของชุด · ชุดที่ยังไม่มีผลและเลยวันแล้ว = วันนี้ */
  const dayS = s => s.effectiveAt ? R.dn(s.asOf) : Math.max(today(), R.dn(s.asOf));
  const whoApprove = (st, s) => { const l = st.roles.filter(r => r.can.includes('approve') && r.id !== s.by); return (l.find(r => r.can.includes('lock')) || l[0] || { id: 'ผู้อนุมัติ' }).id; };
  /* 2 แบบ · mid ระหว่างเดือน: nw = Quota คงเหลือใหม่ เก็บเฉพาะช่องที่แก้ · month รอบเดือน: nw = Quota ของทั้งเดือน เก็บทุกช่องของก้อนที่มีแผน (ใหม่ที่แสดง = nw − ใช้ไปตั้งแต่วันที่ 1)
     source 'plan' = ระบบตั้งจากแผนเองวันที่ 1 · scope = ก้อนที่ชุดนี้เริ่มรอบใหม่ · planPools = ก้อนที่มีแผนของเดือนนั้น · l.pre = เลขตามแผน */
  const isMon = s => s.kind === 'month', kindText = s => isMon(s) ? 'รอบเดือน ' + monText(s.month) : 'ระหว่างเดือน', monDay = s => s.month + '-01';
  const sentPools = s => isMon(s) && s.scope ? s.scope : [...new Set(Object.values(s.lines).flatMap(l => Object.keys(l.nw)))];
  /** Quota ของทั้งเดือนของ 1 ช่อง · ก้อนมีแผนแต่ SKU ไม่มีในแผน = 0 · ก้อนไม่มีแผนและไม่ได้แก้ = null (คงเลขปัจจุบัน) */
  const tgtOf = (s, k, p) => { const l = s.lines[k]; return l && p in l.nw ? l.nw[p] : (s.planPools || []).includes(p) ? 0 : null; }, preOf = (s, k, p) => (s.planPools || []).includes(p) ? ((s.lines[k] || {}).pre || {})[p] || 0 : null;
  /** ใช้ไปตั้งแต่วันที่ 1 ของเดือนที่จัด (เดือนหน้า = 0 เสมอ) */
  const sinceOf = (st, s, k, p) => ((model(st).U.used[p] || {})[k] || 0) - ((usedTo(st, monDay(s))[p] || {})[k] || 0), leftOf = (T, used) => typeof T === 'number' && T >= 0 ? Math.max(0, T - used) : T;
  const whoNote = (st, s) => { const ps = sentPools(s); return st.roles.filter(r => r.can.includes('note') && !r.can.includes('admin') && r.id !== s.by && ps.some(p => seesP(r, p))); };
  const mark = (s, u, act, note, pools) => { s.log.push({ at: now(), by: u.id, act, note: note || '', pools: pools || null }); s.savedAt = now(); };
  function newSet(st, u, asOf, kind) {
    const ym = asOf.slice(2, 7).replace('-', ''), t = now(), s = { id: 's' + st.seq++, no: 'QS-' + ym + '-' + String(st.sets.filter(x => (x.no || '').startsWith('QS-' + ym + '-')).length + 1).padStart(3, '0'), asOf, status: 'draft', step: 1, method: '', kind: kind || 'mid', month: null, only: null, by: u.id, byLock: has(u, 'lock'), at: t, savedAt: t, lines: {}, edNo: 0, exp: null, imp: null, back: null, effectiveAt: null, log: [], seen: {}, rev: 1 };
    st.sets.push(s); return s;
  }
  const asOfOk = v => { const d = dayOf(v); if (d < today() || d > today() + AHEAD) fail(400, 'จัดสรร ณ เลือกได้ตั้งแต่วันนี้ถึง ' + AHEAD + ' วันข้างหน้า'); return R.iso(d); };
  /** มีผล · คงเหลือ = ใหม่ ทั้ง 2 แบบ + บันทึกภาพรวมทุก SKU
      ระหว่างเดือน: บวกส่วนต่างเข้า ระหว่างเดือน เฉพาะช่องที่แก้ · จุดเริ่มนับใช้ไป (base) คงเดิม
      รอบเดือน: เริ่มรอบใหม่ให้ทุก SKU ของก้อนในชุด รวม SKU ที่เลขไม่เปลี่ยน · base = ใช้ไปสะสม ณ สิ้นวันก่อนวันที่ 1 (อนุมัติช้าก็ใช้วันเดิม) · ระหว่างเดือน = 0 */
  function applySet(st, s, u, at) {
    const used = model(st).U.used, set = (o, p, k, v) => { (o[p] ||= {})[k] = v; }, snap = (k, p, a, b) => { ((s.snap[k] ||= {})[p] = { rem0: a, rem1: b }); if (a !== b) log(st, u, 'จัดสรร Quota', s.no + ' ' + k + ' ' + p, a, b); }; s.snap = {}; st.mid ||= {}; st.round ||= {};
    if (isMon(s)) {
      const ub = usedTo(st, monDay(s)), ks = new Set([...skusOf(st), ...Object.keys(s.lines)]); for (const p of s.scope) { const pool = st.pools.find(x => x.id === p); if (!pool) continue; for (const k of new Set([...ks, ...Object.keys(st.quota[p] || {}), ...Object.keys(used[p] || {})])) { if (naOf(st, k, pool)) continue; const x = quotaOf(st, p, k), T = tgtOf(s, k, p), v = T == null ? x.rem : leftOf(R.toNum(T), sinceOf(st, s, k, p)); if (x.rem !== v) snap(k, p, x.rem, v); if (v || (used[p] || {})[k] || k in (st.quota[p] || {})) { set(st.quota, p, k, ((used[p] || {})[k] || 0) + v); set(st.base, p, k, (ub[p] || {})[k] || 0); } if (st.mid[p]) delete st.mid[p][k]; } st.round[p] = { '*': { start: monDay(s), month: s.month, at: s.asOf, ...(s.source === 'plan' && !(s.planPools || []).includes(p) ? { np: 1 } : {}) } }; }
      s.n = Object.keys(s.snap).length;
    } else for (const k in s.lines) for (const p in s.lines[k].nw) { const x = quotaOf(st, p, k), v = R.toNum(s.lines[k].nw[p]); snap(k, p, x.rem, v); set(st.quota, p, k, ((used[p] || {})[k] || 0) + v); set(st.mid, p, k, x.mid + v - x.rem); }
    s.effectiveAt = at; takeSnap(st, s, R.dn(s.asOf), at); if (isMon(s)) backMid(st, s.scope);
  }
  /** เริ่มรอบใหม่แล้ว · ชุดระหว่างเดือนที่ยังรออนุมัติคิดจากเลขของรอบเก่า → ส่งกลับผู้สร้างเอง เฉพาะ SKU ที่แก้ก้อนที่เริ่มรอบใหม่ */
  function backMid(st, pools) {
    const why = 'รอบเดือนใหม่เริ่มแล้ว ตรวจเลขอีกครั้ง'; for (const s of st.sets) { if (s.status !== 'submitted' || isMon(s)) continue; const ks = Object.keys(s.lines).filter(k => Object.keys(s.lines[k].nw).some(p => pools.includes(p))); if (ks.length) { giveBack(s, SYS, ks.map(sku => ({ sku, reason: why }))); log(st, SYS, 'ส่งกลับชุด', s.no, '', ks.length + ' SKU · ' + why); } }
  }
  /** ส่งกลับบาง SKU → ร่าง Step ③ เฉพาะ SKU นั้น ส่วนอื่นคงค่าเดิม */
  function giveBack(s, u, rs) { for (const x of rs) s.lines[x.sku].back = String(x.reason).trim().slice(0, 200); s.only = rs.map(x => x.sku); s.status = 'draft'; s.step = 3; s.method = 'sys'; s.exp = s.imp = null; s.back = { by: u.id, at: now(), n: rs.length }; s.rev++; mark(s, u, 'ส่งกลับ', rs.length + ' SKU · ' + String(rs[0].reason).trim()); }
  /** อนุมัติทั้งชุด · วันนี้หรือเลยวันแล้ว = มีผลทันที · ล่วงหน้า = รอถึงวันนั้น · แจ้งผู้จัดการของก้อนที่ถูกแก้ */
  function approveNow(st, s, u) {
    const t = todayISO(), n = isMon(s) ? s.n || 0 : Object.keys(s.lines).length; s.status = 'approved'; s.decidedAt = now(); s.decidedBy = u.id; if (s.asOf < t) { mark(s, SYS, 'ปรับ จัดสรร ณ', dText(s.asOf) + ' → ' + dText(t)); s.asOf = t; }
    const later = s.asOf > t; mark(s, u, 'อนุมัติทั้งชุด', n + ' SKU' + (later ? ' · มีผล ' + dText(s.asOf, 1) : '')); if (!later) applySet(st, s, u, now());
    const to = whoNote(st, s), ps = sentPools(s); for (const r of to) st.notes.push({ id: 'n' + st.seq++, to: r.id, set: s.id, pools: ps.filter(p => r.pools.includes(p)), at: now(), seen: 0 }); return { ok: true, approved: n, effective: s.asOf, later, notified: to.map(r => r.id) };
  }
  /** ชุดที่อนุมัติล่วงหน้าไว้ เริ่มใช้เมื่อถึงวัน (จริง = งานตอนเที่ยงคืนฝั่ง Server) · เรียกซ้ำได้ ผลเท่าเดิม */
  function tick(st) { const t = todayISO(); for (const s of st.sets.filter(x => x.status === 'approved' && !x.effectiveAt && x.asOf <= t).sort((a, b) => a.asOf < b.asOf ? -1 : a.asOf > b.asOf ? 1 : a.decidedAt - b.decidedAt)) { applySet(st, s, SYS, Date.parse(s.asOf + 'T00:00:00+07:00')); mark(s, SYS, 'เริ่มใช้', dText(s.asOf, 1)); } autoMonth(st); sweepPs(st); schedule(st); }
  /** วันที่ 1 ของเดือน 00:00 · ช่องทางที่ยังไม่มีชุดรอบเดือนที่อนุมัติ → Quota = Sales In ที่อนุมัติของเดือนนั้น (SKU ไม่มีในแผน = 0 · ช่องทางไม่มีแผน = คงเลขเดิม) เริ่มนับใช้ไปใหม่
      จริง = งานตามเวลาฝั่ง Server · ล่มข้ามคืน = ทำเมื่อกลับมา หักใช้ไปตั้งแต่วันที่ 1 · รันซ้ำได้ผลเท่าเดิม (ดูจากรอบของแต่ละช่องทาง) */
  function autoMonth(st) {
    const cy = todayISO().slice(0, 7); if (!st.auto || st.auto >= cy) return null; st.auto = cy; const ps = poolsOf(st).filter(p => (roundOf(st, p.id, '*') || {}).month !== cy).map(p => p.id); if (!ps.length) return null;
    const at = Date.parse(cy + '-01T00:00:00+07:00'), s = newSet(st, SYS, cy + '-01', 'month'); s.source = 'plan'; startMonth(st, { ...SYS, pools: ps, sys: true }, s, cy); Object.assign(s, { asOf: cy + '-01', at, savedAt: at, submittedAt: at, decidedAt: at, decidedBy: 'ระบบ', status: 'approved', step: 5, method: 'sys' }); applySet(st, s, SYS, at);
    const no = ps.filter(p => !s.planPools.includes(p)); mark(s, SYS, 'ระบบตั้งจากแผน' + (s.plan ? ' v' + s.plan.v : ''), s.n + ' SKU' + (no.length ? ' · ไม่มีแผน คงเลขเดิม: ' + no.map(poolName(st)).join(' · ') : '')); log(st, SYS, 'ตั้ง Quota จาก Sales In', s.no, '', kindText(s) + (s.plan ? ' · แผน v' + s.plan.v : ''));
    for (const r of whoNote(st, s)) st.notes.push({ id: 'n' + st.seq++, to: r.id, set: s.id, pools: ps.filter(p => r.pools.includes(p)), at: now(), seen: 0 }); return s;
  }

  const seesSet = (st, u, s) => u.all || s.by === u.id || (s.status !== 'draft' && sentPools(s).some(p => seesP(u, p)));
  const getSet = (st, u, id) => { const s = st.sets.find(x => x.id === id && x.status !== 'discarded'); if (!s || !seesSet(st, u, s)) fail(404, 'ไม่พบชุดจัดสรรนี้'); return s; };
  const revOk = (s, rev) => { if (rev !== s.rev) fail(409, 'ข้อมูลถูกแก้แล้ว กรุณาโหลดใหม่', 'stale'); };
  const canEdit = (u, s) => s.status === 'draft' && has(u, 'set') && s.by === u.id;

  /* ---------- ช่อง = SKU × ก้อน · lines เก็บเฉพาะช่องที่แก้ ช่องที่ไม่อยู่ใน nw = เท่าปัจจุบันล่าสุดเสมอ ---------- */
  const lineOf = (s, k) => s.lines[k] ||= { nw: {}, ed: {} }, tidy = (s, k) => { const l = s.lines[k]; if (l && !Object.keys(l.nw).length && !Object.keys(l.ed).length && !l.back) delete s.lines[k]; };
  /** ช่องที่ชุดอื่นที่รออนุมัติจองไว้ → {get('sku|ก้อน') = ชุด, has, size} · ชุดร่างไม่จองอะไร · แบบเดียวกันล็อกกันเสมอ · รอบเดือนจองทั้งก้อน แต่ที่ยังไม่ถึงวันเริ่มไม่ล็อกชุดระหว่างเดือน และชุดระหว่างเดือนไม่ล็อกรอบเดือน */
  function busyOf(st, s) { const m = new Map(), P = {}, t = todayISO(); for (const x of st.sets) { if (x === s || x.status !== 'submitted') continue; if (isMon(x)) { if (isMon(s) || x.asOf <= t) for (const p of x.scope) P[p] = x; } else if (!isMon(s)) for (const k in x.lines) for (const p in x.lines[k].nw) m.set(k + '|' + p, x); } const get = key => m.get(key) || P[key.slice(key.lastIndexOf('|') + 1)]; return { get, has: key => !!get(key), pool: p => P[p], size: m.size + Object.keys(P).length }; }
  /** ช่องที่ชุดอนุมัติล่วงหน้าจะเปลี่ยนให้เมื่อถึงวันเริ่ม (หลายชุด = วันที่ใกล้สุด) */
  const schedOf = st => { const m = new Map(); for (const s of st.sets.filter(x => x.status === 'approved' && !x.effectiveAt).sort((a, b) => a.asOf < b.asOf ? 1 : a.asOf > b.asOf ? -1 : a.decidedAt - b.decidedAt)) for (const k in s.lines) for (const p in s.lines[k].nw) m.set(k + '|' + p, { n: R.toNum(s.lines[k].nw[p]), day: dText(s.asOf, 1) }); return m; };
  /** {ก้อน: คงเหลือใหม่} ที่ใช้ตรวจและแสดง · รอบเดือน = Quota ของเดือน − ใช้ไปตั้งแต่วันที่ 1 */
  function nwOf(st, s, k, busy) {
    const free = p => !(busy && busy.size && busy.has(k + '|' + p)); if (!isMon(s)) return Object.fromEntries(Object.entries((s.lines[k] || { nw: {} }).nw).filter(e => free(e[0]))); const o = {};
    for (const p of s.scope) { const T = tgtOf(s, k, p); if (T != null && free(p) && !naOf(st, k, st.pools.find(x => x.id === p) || { id: p })) o[p] = leftOf(T, sinceOf(st, s, k, p)); } return o;
  }
  const keysOf = (st, s) => isMon(s) ? [...new Set([...skusOf(st), ...Object.keys(s.lines)])] : Object.keys(s.lines);
  /** ช่องที่แก้จริง (ต่างจากปัจจุบัน) ของชุดร่าง */
  const cellsOf = (st, s) => keysOf(st, s).flatMap(k => { const nw = nwOf(st, s, k); return Object.keys(nw).filter(p => R.toNum(nw[p]) !== quotaOf(st, p, k).rem).map(p => ({ sku: k, pool: p })); });
  const editedN = (st, s) => s.status !== 'draft' && isMon(s) ? s.n || 0 : s.status === 'draft' ? new Set(cellsOf(st, s).map(c => c.sku)).size : Object.keys(s.lines).length;
  /** ช่องที่แก้ไว้ แต่ชุดอื่นส่งไปก่อนแล้ว */
  const clashOf = (st, s, busy) => cellsOf(st, s).filter(c => busy.has(c.sku + '|' + c.pool)).map(c => ({ ...c, no: busy.get(c.sku + '|' + c.pool).no }));
  const lineCheck = (st, s, k, busy) => checkAt(st, dayS(s), k, nwOf(st, s, k, busy));
  const signAll = (st, s) => { s.sig = {}; for (const k of isMon(s) ? new Set(cellsOf(st, s).map(c => c.sku)) : Object.keys(s.lines)) s.sig[k] = R.checkSig(lineCheck(st, s, k)); };

  /** ของที่ใช้ร่วมกันทุกแถวของชุด · z = ภาพรวมที่บันทึกตอนอนุมัติ (ชุดที่มีผลแล้วอ่านจากตรงนี้) */
  function ctxOf(st, u, s) {
    const z = s.effectiveAt ? st.snaps.find(x => x.id === s.id) || null : null, draft = s.status === 'draft', ids = z ? z.pools : s.effectiveAt ? [...new Set(Object.values(s.snap || {}).flatMap(o => Object.keys(o)))] : [], leg = ids.some(p => p in OLDG), pools = leg ? ids.map(id => st.pools.find(p => p.id === id) || { id, name: OLDN[id] || id, group: id, old: true }) : poolsBy(st), vis = pools.filter(p => seesP(u, p.id));   // leg = ชุดก่อนแยกรายช่องทาง แสดงที่ระดับกลุ่มตามที่บันทึกไว้
    return { pools, leg, vis, folds: leg ? [] : R.foldsOf(vis), see: p => seesP(u, p), nm: poolName(st), ev: s.effectiveAt ? null : evalDay(st, dayS(s)), busy: draft ? busyOf(st, s) : null, sched: draft ? schedOf(st) : null, z, zr: z ? new Map(snapRows(z).map(r => [r[0], r])) : null };
  }
  /** 1 แถวของชุด เฉพาะก้อนที่ผู้ใช้เห็น · คนที่เห็นไม่ครบไม่รู้ชื่อ / ยอดของก้อนอื่น · pools[ก้อน] = {avail, rem: ปัจจุบัน, nw: ใหม่, ch: ช่องนี้เปลี่ยน, busy?, soon?} */
  function lineView(st, u, s, k, x) {
    const l = s.lines[k] || { nw: {}, ed: {} }, see = x.see, out = { sku: k, name: nameOf(st, k), bc: bcOf(st, k), series: seriesOf(st, k), bal: 0, pools: {}, grp: {}, changed: [], cut: [], short: [], wait: 0, bad: [], moved: [], sel: !s.only || s.only.includes(k), back: l.back || '', reason: (l.reason === 'อื่น ๆ' ? l.reasonText : l.reason) || '', hidden: false, tot: 0 };
    const end = () => { out.warn = out.st === 'bad' || out.short.length > 0 || out.cut.length > 0 || out.hidden; out.text = R.checkText(out, x.nm); if (out.hidden) out.text = (out.short.length || out.cut.length ? out.text + ' · ' : '') + '⚠ กระทบก้อนอื่น ใช้ Lot เดียวกัน'; return out; };
    if (s.effectiveAt) {   // มีผลแล้ว = ตามที่บันทึกตอนอนุมัติ
      const y = x.zr && x.zr.get(k), sn = (s.snap || {})[k] || {}; out.bal = y ? y[1] : null; out.wait = y && y[6] ? y[6].filter(see).length : 0; for (const g of x.folds) out.grp[g.id] = { avail: y && y[5] ? y[5][g.id] ?? null : null }; out.short = y ? y[4].filter(a => a[2] !== 'wait' && see(a[0])).map(a => ({ pool: a[0], n: a[1], why: a[2] || '' })) : [];
      for (const p of x.vis) { const a = y && y[2][x.z.pools.indexOf(p.id)], c = sn[p.id], r = c ? c.rem0 : a ? a[3] : null, v = c ? c.rem1 : r; out.pools[p.id] = { na: !a && !c, avail: a ? a[0] : null, rem: r, nw: v, ch: !!c }; out.tot += v || 0; if (c) { out.changed.push(p.id); if (p.lock && c.rem1 < c.rem0) out.cut.push(p.id); } }
      out.st = out.short.length ? 'short' : out.changed.length ? 'ok' : 'same'; return end();
    }
    const r = x.ev.bySku.get(k) || null, rem = remOf(st, k, x.pools), nw = nwOf(st, s, k, x.busy), d = dayS(s), c = checkAt(st, d, k, nw); out.st = c.st; out.bal = r ? r.bal : 0; out.free = out.bal - Object.values(c.val).reduce((a, v) => a + Math.max(0, v), 0);
    out.short = c.short.filter(y => see(y.pool)); out.wait = c.wait.filter(y => see(y.pool)).length; for (const g of x.folds) out.grp[g.id] = { avail: grpAvail(st, x.ev, r, g) }; out.bad = c.bad.filter(y => see(y.pool)); out.cut = c.cut.filter(see); out.changed = s.status === 'draft' || isMon(s) ? c.changed.concat(c.bad.map(y => y.pool)).filter(see) : Object.keys(nw).filter(see);
    if (!u.all && c.changed.length && c.short.length) { const h = y => y.short.filter(z => !see(z.pool)).reduce((a, z) => a + z.n, 0); out.hidden = h(c) > h(checkAt(st, d, k)); } if (c.st === 'short' && !out.short.length) out.st = 'ok';
    for (const p of x.vis) { if (naOf(st, k, p)) { out.pools[p.id] = { na: true, avail: 0, rem: 0, nw: 0, ch: false, want: 0, given: 0 }; continue; } const key = k + '|' + p.id, b = x.busy && x.busy.get(key), d = x.sched && x.sched.get(key), o = out.pools[p.id] = { avail: availOf(st, x.ev, r, p.id), rem: rem[p.id], nw: c.bad.some(y => y.pool === p.id) ? nw[p.id] : c.val[p.id], ch: out.changed.includes(p.id), want: c.want[p.id], given: c.given[p.id] }; if (b) o.busy = b.no; if (d) o.soon = d; if (l.cur && p.id in l.cur) o.sent = l.cur[p.id]; out.tot += c.val[p.id]; if (isMon(s)) { const T = tgtOf(s, k, p.id), e = preOf(s, k, p.id); if (!s.scope.includes(p.id) && !b) o.busy = 'ชุดอื่นตอนที่เริ่มชุดนี้'; o.plan = e; o.since = sinceOf(st, s, k, p.id); o.own = T != null && T !== e; if (e === 0 && T === 0 && o.rem > 0) (out.zero ||= []).push(p.id); } else { const q = quotaOf(st, p.id, k); if (q.app > 0) o.pct = Math.max(0, Math.round(q.used / q.app * 100)); } }
    out.moved = (l.moved || []).filter(y => see(y.pool)); return end();
  }
  const waitFile = s => s.status === 'draft' && s.method === 'excel' && !!s.exp && !(s.imp && s.imp.at > s.exp.at) && s.step === 3;
  function setHead(st, u, s) {
    const act = canEdit(u, s) ? 'edit' : s.status === 'submitted' && has(u, 'approve') && s.by !== u.id ? 'approve' : 'view', later = s.status === 'approved' && !s.effectiveAt;
    const state = s.status === 'draft' ? (s.back ? 'ถูกส่งกลับ ' + (s.only || []).length + ' SKU' : 'ร่าง · Step ' + '①②③④⑤'[s.step - 1] + (waitFile(s) ? ' รอไฟล์กลับ' : '')) : s.status === 'submitted' ? 'รอ ' + whoApprove(st, s) + ' อนุมัติ' : 'อนุมัติแล้ว' + (later ? ' · มีผล ' + dText(s.asOf) : ''), note = st.notes.find(x => x.to === u.id && x.set === s.id && !x.seen);
    return { id: s.id, no: s.no, asOf: R.iso(dayS(s)), asOfText: dText(R.iso(dayS(s)), 1), status: s.status, state, later, step: s.step, method: s.method, kind: s.kind, month: s.month, kindText: kindText(s), source: s.source || 'user', planV: s.plan ? s.plan.v : 0, split: s.status === 'draft' ? s.split || 0 : 0, by: s.by, at: s.at, savedAt: s.savedAt, submittedAt: s.submittedAt || null, decidedAt: s.decidedAt || null, decidedBy: s.decidedBy || '', effectiveAt: s.effectiveAt || null, back: s.back, n: editedN(st, s), rev: s.rev, exp: s.exp ? { at: s.exp.at, by: s.exp.by, n: s.exp.n } : null, imp: s.imp, waitFile: waitFile(s), act, mine: act === 'approve' || (act === 'edit' && !!s.back), note: note ? note.pools : null };
  }
  /** สรุปตามแบบ · ระหว่างเดือน: ที่มาของที่เพิ่ม คิดทีละ SKU (โยก = min(เพิ่ม, ลด) · จากของที่ยังไม่จัด = เพิ่ม − โยก · คืน = ลด − โยก) · รอบเดือน: แผนที่ใช้ ต่างจากแผนกี่ช่อง SKU ที่ไม่มีในแผนจะเป็น 0 */
  function kindSum(st, s, vis, rows) {
    if (!isMon(s)) { const o = { move: 0, free: 0, back: 0 }; for (const r of rows) { let up = 0, dn = 0; for (const p of r.changed) { const c = r.pools[p], d = (Number.isFinite(c.nw) ? c.nw : 0) - (c.rem || 0); if (d > 0) up += d; else dn -= d; } const m = Math.min(up, dn); o.move += m; o.free += up - m; o.back += dn - m; } return { src3: o }; }
    const ps = vis.filter(p => (s.planPools || []).includes(p.id)).map(p => p.id); let own = 0; for (const k in s.lines) for (const p of ps) { const l = s.lines[k]; if (p in l.nw && l.nw[p] !== ((l.pre || {})[p] || 0)) own++; }
    const Q = s.status === 'draft' && !s.only ? planQ(st, s.month) : null, nv = Q && s.scope.some(p => Q.has[p]) && Q.v !== (s.plan || {}).v ? Q.v : 0;
    return { plan: s.plan ? { ...s.plan, own, pools: ps } : null, newPlan: nv, noPlan: vis.filter(p => (s.scope || []).includes(p.id) && !ps.includes(p.id)).map(p => p.id), zero: s.effectiveAt ? 0 : rows.filter(r => r.zero).length };
  }
  /** ชุดเต็ม · ร่าง = ทุก SKU · ส่งแล้ว = เฉพาะ SKU ที่เปลี่ยน · sum = ยอดทั้งชุดทุก SKU ต่อก้อน (ขาด = เฉพาะ SKU ที่เปลี่ยน) */
  function setView(st, u, s) {
    const x = ctxOf(st, u, s), edit = canEdit(u, s), draft = s.status === 'draft', keys = s.effectiveAt ? (x.z ? [...x.zr.keys()] : Object.keys(s.snap || {})) : [...new Set([...skusFor(st, x.vis), ...Object.keys(s.lines)])].sort(), all = keys.map(k => lineView(st, u, s, k, x)), act = all.filter(r => r.changed.length), mine = all.filter(r => r.sel), clash = draft ? clashOf(st, s, x.busy).filter(c => x.see(c.pool)) : [], b = model(st).batch;
    const sum = x.vis.map(p => { const o = { id: p.id, name: p.name, group: p.group || '', lock: p.lock, order: p.order || 0, from: 0, nw: 0, up: 0, dn: 0, n: 0, short: 0 }; for (const r of all) { const c = r.pools[p.id], v = Number.isFinite(c.nw) ? c.nw : 0; o.from += c.rem || 0; o.nw += v; if (!r.changed.length) continue; const m = r.short.find(y => y.pool === p.id); if (m) o.short += m.n; if (c.ch) { const d = v - (c.rem || 0); o.n++; if (d > 0) o.up += d; else o.dn += d; } } return o; });
    return { ...setHead(st, u, s), only: !!s.only, pools: x.leg ? x.vis : null, rows: draft ? all : act, sum, clash, ...kindSum(st, s, x.vis, all), approver: whoApprove(st, s), notify: whoNote(st, s).filter(r => u.all || r.pools.some(p => u.pools.includes(p))).map(r => r.id), src: s.effectiveAt ? { stock: x.z ? x.z.stock || null : null, usage: x.z ? x.z.usage || null : null } : { stock: b ? b.asOf : null, usage: st.usageInfo ? st.usageInfo.asOf : null },
      count: { all: mine.length, total: all.length, act: act.length, bad: all.filter(r => r.st === 'bad').length, warn: mine.filter(r => r.warn).length, short: act.filter(r => r.short.length).length, other: all.filter(r => !r.changed.length && r.short.length).length },
      can: { edit, cells: edit ? x.vis.map(p => p.id) : [], decide: s.status === 'submitted' && has(u, 'approve') && s.by !== u.id, own: s.status === 'submitted' && has(u, 'approve') && s.by === u.id, discard: draft && (s.by === u.id || has(u, 'approve')) }, log: s.log.filter(y => u.all || s.by === u.id || !y.pools || y.pools.some(p => u.pools.includes(p))).map(y => ({ at: y.at, by: y.by, act: y.act, note: y.note })) };
  }
  /** ชุดร่างของคนนี้ (มีได้แบบละ 1 ชุด · ชุดที่ถูกส่งกลับไม่นับ) ใหม่สุดก่อน */
  const draftsOf = (st, u, kind) => st.sets.filter(s => s.status === 'draft' && !s.back && s.by === u.id && (!kind || s.kind === kind)).sort((a, b) => b.savedAt - a.savedAt);

  GET['/alloc-sets'] = (st, u) => { const l = st.sets.filter(s => s.status !== 'discarded' && seesSet(st, u, s)).slice(-80).map(s => setHead(st, u, s)).reverse(), w = s => s.mine ? 0 : s.act === 'edit' ? 1 : s.note ? 2 : 3; return { sets: l.map((s, i) => [s, i]).sort((a, b) => w(a[0]) - w(b[0]) || a[1] - b[1]).map(x => x[0]) }; };
  /** คิวอนุมัติ (คิวตรวจ / อนุมัติ) · ทุกชุดที่รออนุมัติ รอนานสุดก่อน · own = ชุดที่ตัวเองส่ง อนุมัติเองไม่ได้ · n = จำนวนที่คนนี้ต้องทำต่อเรื่อง */
  GET['/approvals'] = (st, u) => {
    needPage(u, 'appr'); const all = poolsBy(st), l = st.sets.filter(s => s.status === 'submitted' && seesSet(st, u, s)).sort((a, b) => a.submittedAt - b.submittedAt);
    const pl = st.psets.filter(s => s.status === 'submitted' && seesPs(st, u, s)).sort((a, b) => a.submittedAt - b.submittedAt).map(s => { const c = psCells(st, s), wp = warnPct(st); const df = t => c.reduce((a, x) => a + (x.t === t ? x.to - x.from : 0), 0); return { ...psHead(st, u, s), diff: df('in'), diffOut: df('out'), warn: c.filter(x => pctOf(x) > wp).length, own: s.by === u.id }; });
    return { n: { alloc: waitOf(st, u).length, plan: waitPl(st, u).length }, plan: pl, alloc: l.map(s => { const x = ctxOf(st, u, s), ps = sentPools(s), rows = Object.keys(s.lines).map(k => lineView(st, u, s, k, x)), d = rows.reduce((a, r) => a + r.changed.reduce((y, p) => y + (r.pools[p].nw - r.pools[p].rem), 0), 0); return { ...setHead(st, u, s), pools: all.filter(p => ps.includes(p.id)).map(p => p.id), diff: d, warn: rows.filter(r => r.warn).length, own: s.by === u.id }; }) };
  };
  const eom = d => R.iso(R.dn(R.addMonth(d.slice(0, 7), 1) + '-01') - 1);
  /** Step ① · เดือนนี้และเดือนหน้า: จัดแล้วหรือยัง (ดูเฉพาะก้อนที่ผู้สร้างดูแล) แผนที่ใช้ · ระหว่างเดือน: วันที่เลือกได้ และ SKU ที่ใช้ไปถึงเส้นเตือน · q = {as_of?} */
  GET['/alloc-sets/start'] = (st, u, q) => {
    need(u, 'set', 'บัญชีนี้สร้างชุดจัดสรรไม่ได้'); const t = todayISO(), cy = t.slice(0, 7), last = allocs(st)[0], w = (st.cfg.warn || {}).used || 80, max = eom(t), a = q.as_of && q.as_of >= t && q.as_of <= max ? q.as_of : t;
    const months = [cy, R.addMonth(cy, 1)].map(m => {
      const start = m + '-01', Q = planQ(st, m), ps = u.pools.filter(p => Q.has[p]), sub = st.sets.find(s => s.status === 'submitted' && isMon(s) && s.month === m && u.pools.every(p => s.scope.includes(p))), done = monthDone(st, u.pools, m);
      const pend = st.psets.filter(s => s.status === 'submitted' && seesPs(st, u, s) && psCells(st, s).some(c => c.t === 'in' && R.addMonth(s.y + '-01', c.m) === m)).length;
      return { id: m, text: monText(m), asOf: start > t ? start : t, off: R.dn(start) > today() + AHEAD, done: done ? dText(done) : '', part: done ? [] : u.pools.filter(p => monthDone(st, [p], m)), wait: sub ? sub.no : '', plan: ps.length ? { v: Q.v, at: Q.at, n: new Set(ps.flatMap(p => Object.keys(Q.pools[p] || {}))).size } : null, pend };
    }), hot = skusOf(st).filter(k => u.pools.some(p => { const x = quotaOf(st, p, k); return x.app > 0 && Math.round(x.used / x.app * 100) >= w; })).length;
    return { months, kind: months[0].done || months[0].wait ? 'mid' : 'month', month: cy, warn: w, hot, mid: { asOf: a, min: t, max, last: last ? { text: last.text, days: today() - R.dn(last.asOf) } : null } };
  };
  GET['/alloc-sets/:id'] = (st, u, q, b, p) => setView(st, u, getSet(st, u, p.id));
  GET['/alloc-sets/:id/lots'] = (st, u, q, b, p) => { const s = getSet(st, u, p.id), d = dayS(s), r = evalDay(st, d).bySku.get(q.sku); if (!(q.sku in s.lines) && !canEdit(u, s)) fail(404, 'ไม่มี SKU นี้ในชุด'); if (s.effectiveAt) fail(409, 'ชุดนี้มีผลแล้ว ดู Lot ได้ที่แท็บ ภาพรวม'); const x = ctxOf(st, u, s), c = lineCheck(st, s, q.sku, x.busy); return { asOf: R.iso(d), lots: r ? lotRows(r, d, x.vis, visCh(st, u), c) : [], noexp: model(st).L.noexp.get(q.sku) || 0, row: lineView(st, u, s, q.sku, x) }; };
  /** รอบเดือน: ใส่เลขของทั้งเดือนตามแผนที่อนุมัติแล้วให้ทุกช่องของก้อนที่มีแผน (ไม่มีในแผน = 0) · ช่องที่คนแตะแล้วไม่ทับ · ก้อนที่รอบเดียวกันรออนุมัติอยู่ในชุดอื่นไม่เข้าชุดนี้ · ไม่มีแผน = คงเลขปัจจุบัน */
  function startMonth(st, u, s, month) {   // ระบบตั้งเองวันที่ 1 (u.sys) ไม่รอชุดที่ยังรออนุมัติอยู่
    const t = todayISO(), busy = u.sys ? { pool: () => null } : busyOf(st, s), Q = planQ(st, month); s.month = month; s.asOf = month + '-01' > t ? month + '-01' : t; s.scope = poolsOf(st).map(p => p.id).filter(p => u.pools.includes(p) && !busy.pool(p)); if (!s.scope.length) fail(409, 'รอบเดือน ' + monText(month) + ' รออนุมัติอยู่ใน ' + busy.pool(u.pools[0]).no, 'busy');
    s.planPools = s.scope.filter(p => Q.has[p]); s.plan = s.planPools.length ? { v: Q.v, at: Q.at, n: new Set(s.planPools.flatMap(p => Object.keys(Q.pools[p] || {}))).size } : null; for (const k in s.lines) { const l = s.lines[k]; for (const p in l.nw) if (!(p in l.ed) || !s.scope.includes(p)) delete l.nw[p]; delete l.pre; }
    for (const p of s.planPools) { const pool = st.pools.find(y => y.id === p), P = Q.pools[p] || {}; for (const k of new Set([...skusOf(st), ...Object.keys(P)])) { if (naOf(st, k, pool)) continue; const l = lineOf(s, k); (l.pre ||= {})[p] = P[k] || 0; if (!(p in l.ed)) l.nw[p] = P[k] || 0; else if (!(p in l.nw)) l.nw[p] = P[k] || 0; } } for (const k in s.lines) tidy(s, k);
  }
  const monthOk = (st, m) => { const c = todayISO().slice(0, 7); if (m !== c && m !== R.addMonth(c, 1)) fail(400, 'รอบเดือนเลือกได้เฉพาะเดือนนี้และเดือนหน้า'); if (R.dn(m + '-01') > today() + AHEAD) fail(409, 'จัดสรรรอบ ' + monText(m) + ' ได้ตั้งแต่ ' + dText(R.iso(R.dn(m + '-01') - AHEAD), 1)); return m; }, midOk = v => { const a = v || todayISO(), t = todayISO(); if (a < t || a > eom(t)) fail(400, 'จัดสรร ณ เลือกได้ตั้งแต่วันนี้ถึง ' + dText(eom(t), 1)); return a; };
  /** เริ่มชุดใหม่ {kind:'month', month} | {kind:'mid', as_of} + replace? · มีร่างแบบเดียวกันค้างอยู่ = 409 'draft' จนกว่าจะ replace (ทิ้งร่างเดิมของแบบนั้น) · ร่างของอีกแบบไม่ถูกแตะ */
  POST['/alloc-sets'] = (st, u, q, b) => {
    need(u, 'set', 'บัญชีนี้สร้างชุดจัดสรรไม่ได้'); const kind = b.kind === 'month' ? 'month' : 'mid', mo = kind === 'month' ? monthOk(st, b.month) : null, a = mo ? (mo + '-01' > todayISO() ? mo + '-01' : todayISO()) : midOk(b.as_of), old = draftsOf(st, u, kind); if (old.length && !b.replace) fail(409, 'มีชุดร่าง ' + old[0].no + ' ค้างอยู่', 'draft', { id: old[0].id, kind, text: kindText(old[0]), n: old.reduce((x, s) => x + editedN(st, s), 0) });
    for (const o of old) { o.status = 'discarded'; o.rev++; log(st, u, 'ทิ้งชุดร่าง', o.no, editedN(st, o) + ' SKU', 'เริ่มชุดใหม่'); } const s = newSet(st, u, a, kind); if (mo) startMonth(st, u, s, mo); s.step = 2; mark(s, u, 'สร้างชุด', kindText(s) + (s.plan ? ' · แผน v' + s.plan.v : mo ? ' · ยังไม่มีแผนขาย เริ่มจากเลขปัจจุบัน' : '')); log(st, u, 'สร้างชุดจัดสรร', s.no, '', kindText(s) + ' · ' + a); return { id: s.id };
  };
  /** แก้ 1 ช่อง · ว่าง = 0 · ระหว่างเดือน: เท่าปัจจุบัน หรือ reset = ไม่เปลี่ยน · รอบเดือน: เลขที่พิมพ์ = คงเหลือใหม่ เก็บเป็น Quota ของทั้งเดือน (+ ใช้ไปตั้งแต่วันที่ 1) · reset = กลับไปตามแผน */
  function putCell(st, u, s, k, pool, val, busy, reset) {
    if (!u.pools.includes(pool)) fail(403, 'บัญชีนี้แก้ช่องทาง ' + pool + ' ไม่ได้', 'forbidden'); if (naOf(st, k, st.pools.find(p => p.id === pool))) fail(422, onlyOf(st, k) ? k + ' ใส่ Quota ได้เฉพาะช่องทาง ' + poolName(st)(onlyOf(st, k)) : 'ช่องทาง ' + poolName(st)(pool) + ' ใช้ได้เฉพาะสินค้าของ ' + poolName(st)(pool), 'na'); const b = busy.get(k + '|' + pool); if (b) fail(409, 'ช่องนี้รออนุมัติใน ' + b.no, 'cell-busy', { cells: [{ sku: k, pool, no: b.no }] });
    if (isMon(s)) {
      if (!s.scope.includes(pool)) fail(409, 'ช่องทางนี้ไม่อยู่ในชุดนี้ เริ่มชุดใหม่ที่ขั้น ①'); const l = lineOf(s, k), e = preOf(s, k, pool), x = reset ? e : R.useVal(val), v = x == null ? null : Number.isNaN(x) ? String(val).slice(0, 20) : x < 0 || reset ? x : x + sinceOf(st, s, k, pool), keep = v == null || (e == null && x === quotaOf(st, pool, k).rem); if (keep ? pool in l.nw : l.nw[pool] !== v && !(v === 0 && e === 0 && !(pool in l.nw))) { if (keep) delete l.nw[pool]; else l.nw[pool] = v; l.ed[pool] = ++s.edNo; } if (reset && e != null) delete l.ed[pool]; return tidy(s, k);
    }
    const l = lineOf(s, k), had = pool in l.nw, rem = quotaOf(st, pool, k).rem, x = reset ? rem : R.useVal(val), v = Number.isNaN(x) ? String(val).slice(0, 20) : x; if (v === rem) { if (had) { delete l.nw[pool]; l.ed[pool] = ++s.edNo; } } else if (!had || l.nw[pool] !== v) { l.nw[pool] = v; l.ed[pool] = ++s.edNo; } tidy(s, k);
  }
  const fitSku = (st, u, s, k, busy) => { const pools = poolsOf(st), c = lineCheck(st, s, k, busy); let n = 0; for (const x of c.short) if (x.why !== 'wait' && u.pools.includes(x.pool) && !busy.has(k + '|' + x.pool) && !pools.find(y => y.id === x.pool).lock) { putCell(st, u, s, k, x.pool, c.given[x.pool], busy); n++; } return n; };
  /** บันทึกร่าง · {rev, step?, method?, as_of? (ระหว่างเดือน), month? (รอบเดือน), cells?:[{sku, pool, val} | {sku, pool, reset:true}], ack?, fit?:[sku], discard?} · light = ไม่แตะ Stock / Quota จึงใช้ผลคำนวณเดิมต่อได้ */
  PUT['/alloc-sets/:id'] = { light: true, fn: (st, u, q, b, p) => {
    const s = getSet(st, u, p.id); if (b.discard) { if (s.status !== 'draft' || !(s.by === u.id || has(u, 'approve'))) fail(403, 'ทิ้งชุดนี้ไม่ได้', 'forbidden'); revOk(s, b.rev); log(st, u, 'ทิ้งชุดร่าง', s.no, editedN(st, s) + ' SKU', ''); s.status = 'discarded'; s.rev++; return { ok: true }; }
    if (!canEdit(u, s)) { if (s.status !== 'draft') fail(409, 'ชุดนี้' + STATUS[s.status] + ' แก้ไม่ได้'); fail(403, has(u, 'set') ? 'แก้ได้เฉพาะชุดที่ตัวเองสร้าง' : 'บัญชีนี้ไม่มีสิทธิ์ทำรายการนี้', 'forbidden'); }
    revOk(s, b.rev); const busy = busyOf(st, s), all = new Set(skusOf(st)), okSku = k => { if (!s.lines[k] && !all.has(k) && !known(st, k)) fail(404, 'ไม่พบ SKU ' + k); if (s.only && !s.only.includes(k)) fail(409, 'แก้ได้เฉพาะ SKU ที่ถูกส่งกลับ'); }; if (b.kind && b.kind !== s.kind) fail(409, 'เปลี่ยนแบบของชุดเดิมไม่ได้ เริ่มชุดใหม่แทน', 'kind'); if (b.as_of && !isMon(s)) s.asOf = midOk(b.as_of);
    if (b.month && isMon(s) && !s.only && (b.month !== s.month || planQ(st, b.month).v !== (s.plan || {}).v)) startMonth(st, u, s, monthOk(st, b.month)); if (b.method) s.method = b.method === 'excel' ? 'excel' : 'sys';
    if (b.ack && isMon(s)) { const out = p => !!busy.pool(p); s.scope = s.scope.filter(p => !out(p)); s.planPools = s.planPools.filter(p => !out(p)); for (const k in s.lines) { for (const p in s.lines[k].nw) if (out(p)) delete s.lines[k].nw[p]; tidy(s, k); } if (!s.scope.length) fail(409, 'ทุกช่องทางของชุดนี้รออนุมัติอยู่ในชุดอื่นแล้ว ทิ้งชุดนี้แทน'); } else if (b.ack) for (const c of clashOf(st, s, busy)) { delete s.lines[c.sku].nw[c.pool]; tidy(s, c.sku); }
    for (const c of b.cells || []) { okSku(c.sku); putCell(st, u, s, c.sku, c.pool, c.val, busy, c.reset); }
    let fit = 0; for (const k of b.fit || []) { okSku(k); fit += fitSku(st, u, s, k, busy); }
    if (b.step) {
      const n = Math.max(s.only ? 2 : 1, Math.min(5, b.step | 0)); if (n > s.step + 1) fail(409, 'ข้าม Step ไม่ได้'); if (n >= 3 && !s.method) fail(422, 'เลือกวิธีก่อน');
      if (n === 5) { const c = setView(st, u, s).count; if (c.bad) fail(422, 'มี ' + c.bad + ' SKU ที่ต้องแก้'); if (!c.act && !isMon(s)) fail(422, 'ยังไม่มี SKU ที่เปลี่ยน'); } s.step = n;
    }
    s.savedAt = now(); s.rev++; return { ...setView(st, u, s), fit };
  } };
  POST['/alloc-sets/:id/check'] = { read: true, fn: (st, u, q, b, p) => setView(st, u, getSet(st, u, p.id)) };
  /** Step ③ แบบ Excel · จำว่า Export แล้ว + ส่งข้อมูลให้สร้างไฟล์ (ทุก SKU · เฉพาะก้อนที่ผู้ใช้เห็น) */
  POST['/alloc-sets/:id/export'] = (st, u, q, b, p) => {
    const s = getSet(st, u, p.id); if (!canEdit(u, s)) fail(403, 'Export Template ได้เฉพาะผู้จัดสรรชุดนี้', 'forbidden'); revOk(s, b.rev); const rows = setView(st, u, s).rows.filter(r => r.sel);
    s.method = 'excel'; s.step = 3; s.exp = { at: now(), by: u.id, n: rows.length, ed: s.edNo }; s.rev++; mark(s, u, 'Export Template', rows.length + ' SKU'); log(st, u, 'Export Template', s.no, '', rows.length + ' SKU'); const a = R.iso(dayS(s));
    return { rev: s.rev, meta: { set: s.id, no: s.no, asOf: a, asOfText: dText(a, 1), kind: kindText(s), ed: s.edNo, by: u.name, at: s.exp.at }, pools: visPools(st, u), folds: R.foldsOf(visPools(st, u)), rows: rows.map(r => ({ sku: r.sku, name: r.name, bc: r.bc, series: r.series, bal: r.bal, pools: Object.fromEntries(Object.entries(r.pools).map(([k, c]) => [k, { avail: c.avail, rem: c.rem, nw: c.nw, busy: c.busy || '', na: !!c.na }])) })) };
  };
  /** {rev, file, set, ed, rows:[{sku, name, vals, was, rem}], blank?, mode?:'merge'|'replace'} · เทียบกับเลขตอน Export (was) เท่าเดิม = ไม่เปลี่ยน · ผ่าน = ค่าเข้าชุด แล้วไป Step ④ · ไม่ผ่าน = ชุดไม่เปลี่ยน */
  POST['/alloc-sets/:id/import'] = (st, u, q, b, p) => {
    const s = getSet(st, u, p.id); if (!canEdit(u, s)) fail(403, 'Import ได้เฉพาะผู้จัดสรรชุดนี้', 'forbidden'); revOk(s, b.rev);
    if (b.set !== s.id) { const o = st.sets.find(x => x.id === b.set); fail(409, 'ไฟล์เป็นของชุด ' + (o && seesSet(st, u, o) ? o.no : 'อื่น') + ' ไม่ใช่ ' + s.no + ' · กรุณา Export จากชุดนี้', 'set'); }
    const val = v => (n => Number.isNaN(n) ? String(v).slice(0, 20) : n)(R.useVal(v)), vis = visPools(st, u), busy = busyOf(st, s), all = new Set([...skusOf(st), ...Object.keys(s.lines)]), seen = {}, dup = [], miss = [], rows = [];
    for (const r of b.rows || []) { if (seen[r.sku]) { dup.push(r.sku); continue; } seen[r.sku] = 1; const w = r.was || {}; if (!Object.keys(w).length || !(s.only ? s.only.includes(r.sku) : all.has(r.sku) || known(st, r.sku))) { if (Object.keys(r.vals).some(x => val(r.vals[x]) !== val(w[x]))) miss.push(r.sku); continue; } rows.push(r); }
    if (dup.length) fail(422, 'SKU ซ้ำในไฟล์: ' + dup.slice(0, 5).join(' · '));
    const cells = r => vis.filter(x => x.id in r.vals && x.id in r.was && !naOf(st, r.sku, x)).map(x => ({ sku: r.sku, p: x.id, v: val(r.vals[x.id]), w: val(r.was[x.id]), rem: r.rem[x.id], e: R.blank(r.vals[x.id]), lock: busy.has(r.sku + '|' + x.id) })), diff = c => c.v !== c.w, open = rows.flatMap(r => cells(r).filter(c => diff(c) && !c.lock)), locked = rows.flatMap(r => cells(r).filter(c => diff(c) && c.lock)).length;
    const nil = open.filter(c => c.e), group = l => [...new Set(l.map(c => c.sku))]; if (nil.length && !b.blank) fail(409, 'ช่องว่าง ' + nil.length + ' ช่อง (' + group(nil).length + ' SKU) จะเป็น 0', 'blank', { cells: nil.length, skus: group(nil).length, list: group(nil).map(k => ({ sku: k, name: nameOf(st, k), pools: nil.filter(c => c.sku === k).map(c => ({ pool: c.p, from: c.w })) })) });
    const since = (k, x) => ((s.lines[k] || { ed: {} }).ed[x] || 0) > (b.ed || 0), chg = group(open), sys = Object.keys(s.lines).filter(k => vis.some(x => since(k, x.id))); if (sys.length && !b.mode) fail(409, 'หลัง Export มีการแก้ในระบบ ' + sys.length + ' SKU เลือกว่าจะรวมอย่างไร', 'choose', { sys: sys.length, file: chg.length, both: chg.filter(k => sys.includes(k)).length });
    /* ใส่ค่าจากไฟล์ · เท่าปัจจุบันตอน Export = ไม่เปลี่ยน */
    const put = c => putCell(st, u, s, c.sku, c.p, c.v, busy, !isMon(s) && c.v === c.rem), byRow = new Map(rows.map(r => [r.sku, cells(r)]));
    if (b.mode === 'replace') for (const k of sys) for (const x of vis) if (since(k, x.id) && !busy.has(k + '|' + x.id)) { const c = (byRow.get(k) || []).find(y => y.p === x.id); if (c) put(c); else putCell(st, u, s, k, x.id, 0, busy, true); }
    for (const k of chg) for (const c of byRow.get(k)) if (!c.lock && (diff(c) || since(k, c.p))) put(c);
    for (const k of chg) { const r = rows.find(y => y.sku === k), m = vis.filter(x => r.rem[x.id] != null && r.rem[x.id] !== quotaOf(st, x.id, k).rem).map(x => ({ pool: x.id, from: r.rem[x.id], to: quotaOf(st, x.id, k).rem })); if (m.length && s.lines[k]) s.lines[k].moved = m; }
    s.imp = { at: now(), by: u.id, file: String(b.file || '').slice(0, 120), n: chg.length }; s.method = 'excel'; s.step = 4; s.rev++; const nt = chg.length + ' SKU ที่แก้' + (miss.length ? ' · ข้าม ' + miss.length + ' SKU ที่ไม่อยู่ในชุด' : '') + (locked ? ' · ข้าม ' + locked + ' ช่องที่รออนุมัติในชุดอื่น' : ''); mark(s, u, 'Import Template', nt); log(st, u, 'Import Template', s.no, '', nt);
    return { ...setView(st, u, s), imported: chg.length, skipped: miss, locked };
  };
  POST['/alloc-sets/:id/submit'] = (st, u, q, b, p) => {
    const s = getSet(st, u, p.id); if (s.status !== 'draft') fail(409, 'ชุดนี้' + STATUS[s.status]); if (!canEdit(u, s)) fail(403, 'ส่งได้เฉพาะผู้จัดสรรชุดนี้', 'forbidden'); revOk(s, b.rev);
    const mon = isMon(s); if (mon && s.month < todayISO().slice(0, 7)) fail(409, 'รอบเดือน ' + monText(s.month) + ' ผ่านไปแล้ว ทิ้งชุดนี้แล้วเริ่มใหม่'); const cl = clashOf(st, s, busyOf(st, s)); if (cl.length) fail(409, cl.length + ' ช่องถูกแก้ในชุดที่ส่งไปแล้ว', 'cell-busy', { cells: cl.filter(c => u.pools.includes(c.pool)) });
    const c = setView(st, u, s).count; if (c.bad) fail(422, 'มี ' + c.bad + ' SKU ที่ตัวเลขไม่ถูกต้อง'); if (!c.act && !mon) fail(422, 'ยังไม่มี SKU ที่เปลี่ยน');
    const miss = srcOf(st, 'D1'); if ((!miss || miss.missed >= 2) && !b.confirmStale) fail(409, miss ? 'ข้อมูล Stock ขาด ' + miss.missed + ' รอบ ยืนยันส่งไหม' : 'ยังไม่มีข้อมูล Stock ยืนยันส่งไหม', 'old-stock');
    /* ระหว่างเดือน: เก็บเฉพาะช่องที่เปลี่ยน · รอบเดือน: เก็บทุกช่อง (เริ่มรอบใหม่ทั้งก้อน) · จำปัจจุบันตอนส่ง ขาด สาเหตุ */
    if (mon) { s.n = c.act; for (const k in s.lines) { const l = s.lines[k]; delete l.back; l.cur = {}; for (const p of s.scope) l.cur[p] = quotaOf(st, p, k).rem; } }
    else for (const k in s.lines) { const l = s.lines[k]; for (const x in l.nw) if (R.toNum(l.nw[x]) === quotaOf(st, x, k).rem) delete l.nw[x]; if (!Object.keys(l.nw).length) { delete s.lines[k]; continue; } delete l.back; l.cur = {}; for (const x in l.nw) l.cur[x] = quotaOf(st, x, k).rem; l.short = lineCheck(st, s, k).short.map(y => [y.pool, y.n, y.why]); }
    s.byLock = has(u, 'lock'); s.asOf = R.iso(dayS(s)); s.submittedAt = now(); s.back = null; s.only = null; s.step = 5; s.status = 'submitted'; signAll(st, s); s.rev++; const n = mon ? s.n : Object.keys(s.lines).length; mark(s, u, 'ส่งขออนุมัติ', n + ' SKU'); log(st, u, 'ส่งขออนุมัติ', s.no, '', n + ' SKU'); return { ok: true, n, wait: whoApprove(st, s) };
  };
  const decider = (st, u, id, rev) => { need(u, 'approve', 'บัญชีนี้อนุมัติไม่ได้'); const s = getSet(st, u, id); if (s.by === u.id) fail(403, 'ผู้สร้างชุดอนุมัติชุดของตัวเองไม่ได้', 'own'); if (s.status !== 'submitted') fail(409, 'ชุดนี้' + STATUS[s.status]); revOk(s, rev); return s; };
  /** อนุมัติทั้งชุดครั้งเดียว {rev, confirm} · ตรวจซ้ำด้วยข้อมูลล่าสุด ผลเปลี่ยน = 409 code 'changed' จนกว่าจะ confirm */
  POST['/alloc-sets/:id/approve'] = (st, u, q, b, p) => {
    const s = decider(st, u, p.id, b.rev), nm = poolName(st), chg = Object.keys(s.lines).filter(k => k in s.sig).map(k => ({ k, c: lineCheck(st, s, k) })).filter(x => R.checkSig(x.c) !== s.sig[x.k]).map(x => ({ sku: x.k, name: nameOf(st, x.k), text: R.checkText(x.c, nm) })); if (chg.length && !b.confirm) fail(409, 'ผลตรวจเปลี่ยนจากตอนส่ง ' + chg.length + ' SKU', 'changed', { changed: chg });
    if (isMon(s) && s.month < todayISO().slice(0, 7)) fail(409, 'รอบเดือน ' + monText(s.month) + ' ผ่านไปแล้ว ส่งกลับแทน'); s.rev++; return approveNow(st, s, u);
  };
  /** ส่งกลับบาง SKU {rev, returned:[{sku, reason}]} · ชุดกลับไป Step ③ เฉพาะ SKU นั้น ส่วนอื่นคงค่าเดิม */
  POST['/alloc-sets/:id/return'] = (st, u, q, b, p) => {
    const s = decider(st, u, p.id, b.rev), rs = (b.returned || []).filter(x => s.lines[x.sku]); if (!rs.length) fail(400, 'เลือก SKU ที่ส่งกลับ'); if (rs.some(x => !String(x.reason || '').trim())) fail(400, 'ใส่เหตุผลที่ส่งกลับ');
    giveBack(s, u, rs); log(st, u, 'ส่งกลับชุด', s.no, '', rs.length + ' SKU'); return { ok: true, n: rs.length };
  };
  POST['/alloc-sets/:id/seen'] = (st, u, q, b, p) => { getSet(st, u, p.id); for (const x of st.notes) if (x.to === u.id && x.set === p.id && !x.seen) x.seen = now(); return { ok: true }; };

  /* ================================================================ mock — Sales Planning
     แผน 1 รุ่น = Sales In (แผนส่งของ อนุมัติแล้ว = Quota ตั้งต้นของเดือนนั้น) + เป้า Sales Out (เป้าขายหน้าร้านของร้านฝากขาย เก็บไว้เทียบขายจริงใน Phase ถัดไป ไม่กระทบ Quota) · ร้าน × SKU × 12 เดือน · Sales Director อนุมัติ 1 ครั้ง = 1 รุ่น (ปีละชุด รุ่นเก่าเก็บไว้ทุกรุ่น)
     ร้าน (shops) = ช่องทาง Quota 1 ต่อ 1 รหัสเดียวกัน · เฉพาะ TT แยก TT-Sales 1–5 แล้วรวมเป็นก้อนเดียว · key ของแถว = SKU หรือ 'npd:ชื่อ' (สินค้าใหม่ยังไม่มีรหัส ยังไม่เข้า Quota)
     lines[ร้าน] = {in, out: {key: [12]}} · ชุดแก้แผน (psets) เก็บเฉพาะช่องที่แก้ 2 ประเภทในชุดเดียว: cells['ร้าน|in|SKU' หรือ 'ร้าน|out|SKU'] = {v:{เดือน 0–11: เลขใหม่}, e:{เดือน: ลำดับการแก้}}
     แก้ได้ตั้งแต่: Sales In = M+4 (cfg.plan.lock) · เป้า Sales Out = M+1 · salesOut = ขายจริงของร้านฝากขาย ปิดไว้ใน Phase 1 (cfg.actual = false) */
  const NPD = 'npd:', isNpd = k => k.startsWith(NPD), PT = { in: 'Sales In', out: 'Sales Out' };
  /** ชื่อร้านในไฟล์ → ช่องทาง Quota ('' = ไม่รู้จัก) · ต่างการพิมพ์ถือเป็นร้านเดียว (TT-Sales_1 = TT-Sales 1 · CJexpress = CJ · Lotuss = Lotus · MR.DIY = DIY) */
  const shopKey = name => R.normCh(name).replace(/\|/g, '/'), poolByName = (st, name) => /^tt([\s_-]*sales)?[\s_-]*\d*$/i.test(String(name).trim()) ? 'TT' : nameIdx(st)[nk(name)] || '';
  /** รหัสร้านในแผน = รหัสช่องทาง · TT = tt-sales N */
  const ttName = name => { const m = /(\d+)\s*$/.exec(String(name)); return 'TT-Sales' + (m ? ' ' + +m[1] : ''); }, shopIdOf = (st, name) => { const p = poolByName(st, name); return p === 'TT' ? shopKey(ttName(name)) : p || shopKey(name); };
  function addShop(st, name, pool) { const p = pool || poolByName(st, name), id = p === 'TT' ? shopKey(ttName(name)) : p || shopKey(name); let s = st.shops.find(x => x.id === id); if (!s) st.shops.push(s = { id, name: p === 'TT' ? ttName(name) : p ? poolName(st)(p) : String(name).trim(), pool: p }); return s; }
  const linesOf = p => p ? p.lines || (p.lines = JSON.parse(p.z)) : {}, plansOf = (st, y) => st.plans.filter(p => p.y === y), planNow = (st, y) => plansOf(st, y).pop() || null, any = a => a.some(v => v > 0), sum12 = a => a.reduce((x, v) => x + (v || 0), 0);
  /** ใช้เฉพาะตอนอัปเกรดจากรุ่นก่อน v7 ซึ่งยังใช้ Sales Out แทนได้ */
  const useOf = o => !o ? '' : Object.values(o.in || {}).some(any) ? 'in' : Object.values(o.out || {}).some(any) ? 'out' : '';
  const hadOf = (st, L) => [...new Set(st.shops.filter(s => s.pool && Object.values((L[s.id] || {}).in || {}).some(any)).map(s => s.pool))];
  /** Sales In ที่อนุมัติแล้วของ 1 เดือน (ไม่ดูเป้า Sales Out) → {v, at (รุ่นล่าสุดที่ Sales In เปลี่ยน), pools:{ช่องทาง:{sku:จำนวน}}, has:{ช่องทางที่มีแผนในปีนั้น}, n} · TT = รวม TT-Sales 1–5 · แผนเดิม (ระดับช่องทาง) ใช้เฉพาะช่องทางที่ยังไม่มีแผนรายร้านของเดือนนั้น */
  function planQ(st, mo) {
    const c = model(st).pq ||= {}; if (c[mo]) return c[mo]; const P = planNow(st, +mo.slice(0, 4)), i = +mo.slice(5) - 1, L = linesOf(P), real = {}, old = {}, has = {}, by = Object.fromEntries(st.pools.map(p => [p.id, p]));
    for (const s of st.shops) { const o = L[s.id]; if (!o || !by[s.pool]) continue; const r = o[st.v < 7 ? useOf(o) : 'in'] || {}; for (const k in r) { if (isNpd(k) || !any(r[k])) continue; const p = onlyOf(st, k) || s.pool; if (!by[p] || naOf(st, k, by[p])) continue; if (st.v >= 7) has[p] = 1; const v = r[k][i]; if (!v) continue; const T = (s.old ? old : real)[p] ||= {}; T[k] = (T[k] || 0) + v; } }
    for (const p in old) real[p] ||= old[p]; if (st.v < 7) for (const p in real) has[p] = 1; return c[mo] = { v: P ? P.vi ?? P.v : 0, at: P ? P.ati ?? (P.vi === 0 ? null : P.at) : null, pools: real, has, n: new Set(Object.values(real).flatMap(o => Object.keys(o))).size };
  }
  const visShops = (st, u) => st.shops.filter(s => u.all || (s.pool && u.pools.includes(s.pool))).sort((a, b) => shopSeq(st, a) - shopSeq(st, b) || (a.id < b.id ? -1 : 1)), shopSeq = (st, s) => (st.pools.find(p => p.id === s.pool) || { seq: 99 }).seq, canPl = u => has(u, 'plan'), ymOf = (y, m) => R.addMonth(y + '-01', +m);
  /* ---------- Sales In แก้ล่วงหน้า 3 เดือน · เป้า Sales Out แก้ได้จนกว่าเดือนจะเริ่ม · ตรวจตอนบันทึก ส่ง และอนุมัติ ทุก Role ไม่มีใครข้ามได้ ---------- */
  /** เดือนแรกที่แก้ได้ (วันนี้ ธ.ค. 2026 → 2027-04) · เลื่อนเองทุกวันที่ 1 ตามเวลาไทย */
  const openFrom = st => R.addMonth(todayISO().slice(0, 7), ((st.cfg.plan || {}).lock ?? LOCKM) + 1);
  /** เป้า Sales Out แก้ได้ตั้งแต่เดือนถัดไป ไม่มีข้อยกเว้น */
  const openOut = () => R.addMonth(todayISO().slice(0, 7), 1), openTx = st => ({ open: { from: openFrom(st), text: monText(openFrom(st)) }, openOut: { from: openOut(), text: monText(openOut()) } }), isCon = (st, pool) => saleOf(st.pools.find(p => p.id === pool)) === 'consign';
  /** ข้อยกเว้นเดียวของ Sales In: ช่องทางที่ยังไม่เคยมี Sales In ที่อนุมัติในปีนั้น ใส่เดือนที่ล็อกได้ครั้งเดียว (ไม่รวมเดือนที่ผ่านแล้ว) */
  const firstPl = (st, pool, y) => { const c = model(st).fp ||= {}, k = y + '|' + pool; return c[k] ??= !!pool && !plansOf(st, y).some(p => (p.had || []).includes(pool)); };
  const canM = (st, pool, y, m, t) => { const x = ymOf(y, m); return t === 'out' ? x >= openOut() : x >= openFrom(st) || (x >= todayISO().slice(0, 7) && firstPl(st, pool, y)); }, liveM = (y, m) => ymOf(y, m) >= todayISO().slice(0, 7), poolOfShop = (st, id) => (st.shops.find(x => x.id === id) || {}).pool || '';
  const lockFail = (st, cells, y) => { const o = cells.filter(c => c.t === 'out').length, i = cells.length - o; fail(409, [i ? 'แก้ Sales In ได้ตั้งแต่ ' + monText(openFrom(st)) + ' · ' + i + ' ช่องอยู่ในเดือนที่ล็อก' : '', o ? 'แก้เป้า Sales Out ได้ตั้งแต่ ' + monText(openOut()) + ' · ' + o + ' ช่องอยู่ในเดือนที่เริ่มแล้ว' : ''].filter(Boolean).join(' · '), 'locked', { from: openFrom(st), fromOut: openOut(), cells: cells.map(c => ({ t: c.t === 'out' ? 'out' : 'in', shop: c.shop, key: c.key, m: +c.m, month: ymOf(y, c.m) })) }); };
  const plYears = st => { const y = +todayISO().slice(0, 4); return [...new Set([y, y + 1, ...st.plans.map(p => p.y)])].sort(); }, plYear = (st, v) => { const ys = plYears(st), y = +v, c = +todayISO().slice(0, 4); return ys.includes(y) ? y : +todayISO().slice(5, 7) >= 11 && planNow(st, c + 1) ? c + 1 : c; };
  const plName = (st, k) => isNpd(k) ? k.slice(4) : nameOf(st, k), plInfo = (st, k) => isNpd(k) ? { key: k, sku: '', npd: true, name: k.slice(4), bc: '', series: '' } : { key: k, sku: k, npd: false, name: nameOf(st, k), bc: bcOf(st, k), series: seriesOf(st, k) }, byKey = (a, b) => isNpd(a) - isNpd(b) || (a < b ? -1 : a > b ? 1 : 0), M12 = Array.from({ length: 12 }, (x, i) => i);
  const shopHead = (st, s) => { const p = st.pools.find(x => x.id === s.pool) || {}; return { id: s.id, name: s.name, pool: s.pool, group: p.group || '', sale: saleOf(p), mt: p.group === 'MT', old: !!s.old }; };
  /** ยอดรวมต่อเดือนของ 1 ร้าน · t = out ที่ยังไม่มีเป้า = null (ไม่บังคับกรอก) */
  const shopView = (st, L, s, t) => { const r = Object.values((L[s.id] || {})[t || 'in'] || {}), no = t === 'out' && !r.some(any), m = M12.map(i => no ? null : r.reduce((a, v) => a + (v[i] || 0), 0)); return { ...shopHead(st, s), skus: r.filter(any).length, m, tot: no ? null : sum12(m) }; };
  /** เดือนสุดท้ายที่มี Sales In (รุ่นล่าสุดของทุกปี) → {to, text, next: ปีที่เริ่มทำได้แล้ว เมื่อแผนครอบไม่ถึง 12 เดือนข้างหน้า} */
  function planEnd(st) { let to = ''; for (const y of new Set(st.plans.map(p => p.y))) { const L = linesOf(planNow(st, y)); for (const id in L) for (const r of Object.values(L[id].in || {})) for (let i = 11; i >= 0; i--) if (r[i] > 0) { const x = ymOf(y, i); if (x > to) to = x; break; } } const cy = todayISO().slice(0, 7); return { to, text: to ? monText(to) : '', next: !to || to < R.addMonth(cy, 12) ? +(to && to >= cy ? R.addMonth(to, 1) : cy).slice(0, 4) : 0 }; }
  const conPools = (st, u) => visPools(st, u).filter(p => saleOf(p) === 'consign'), monHead = (st, y, t) => M12.map(i => ({ text: R.MON[i] + ' ' + String(y).slice(2), ym: ymOf(y, i), past: !liveM(y, i), lock: ymOf(y, i) < (t === 'out' ? openOut() : openFrom(st)) }));
  /** แผนของ 1 ปี · q = {year, v: รุ่น (ไม่ใส่ = ล่าสุดที่อนุมัติ), shop: '' = ทุกช่องทาง | รหัสช่องทาง | tt-sales N, t: 'in' | 'out'} · เห็นเฉพาะช่องทางตัวเอง · t = out: เป้า Sales Out ของร้านฝากขาย (ร้านที่เปลี่ยนเป็น Credit ไม่แสดง)
      redo = ร้านที่ไฟล์เดิมมีแต่ Sales Out และยังไม่มี Sales In ในปีนี้ ต้องนำเข้าไฟล์ใหม่ (จากการอัปเกรด v1.11.30) */
  GET['/plan'] = (st, u, q) => {
    needPage(u, 'plan'); const t = q.t === 'out' ? 'out' : 'in', con = conPools(st, u), y = plYear(st, q.year), base = { year: y, years: plYears(st), months: monHead(st, y, t), t, ...openTx(st), con: con.map(p => ({ id: p.id, name: p.name })), can: { edit: canPl(u), out: !!st.cfg.actual && canPl(u) && con.length > 0 } };
    const all = plansOf(st, y), cur = all[all.length - 1] || null, P = q.v ? all.find(p => p.v === +q.v) || fail(404, 'ไม่พบแผนรุ่นนี้') : cur, L = linesOf(P), shops = visShops(st, u).filter(s => t === 'in' || con.some(p => p.id === s.pool)).map(s => shopView(st, L, s, t)).filter(s => !s.old || s.tot), on = q.shop && shops.some(s => s.id === q.shop || s.pool === q.shop) ? q.shop : '', pick = on ? shops.filter(s => s.id === on || s.pool === on) : shops, R1 = {};
    for (const s of pick) { const r = (L[s.id] || {})[t] || {}; for (const k in r) if (any(r[k])) R1[k] = R1[k] ? R1[k].map((v, i) => v + (r[k][i] || 0)) : M12.map(i => r[k][i] || 0); }
    const live = st.psets.filter(x => x.y === y && LIVE.includes(x.status)), mine = live.filter(x => x.status === 'draft' && x.by === u.id), pend = live.filter(x => x.status === 'submitted' && seesPs(st, u, x));
    return { ...base, cur: P ? { v: P.v, at: P.at, by: P.by, ok: P.ok, no: P.no || '', old: P !== cur } : null, versions: all.map(p => ({ v: p.v, at: p.at, by: p.by, ok: p.ok, no: p.no || '', n: p.n, note: p.note || '' })).reverse(), shops, shop: on, rows: Object.keys(R1).sort(byKey).map(k => ({ ...plInfo(st, k), m: R1[k], tot: sum12(R1[k]) })), end: planEnd(st), pend: pend.map(x => ({ id: x.id, no: x.no, by: x.by, at: x.submittedAt, own: x.by === u.id, due: dueOf(st, x) })), mine: mine.map(x => ({ id: x.id, no: x.no, back: x.back, n: psCells(st, x).length, savedAt: x.savedAt, late: x.lateN || 0 })), gone: st.psets.filter(x => x.gone && !x.gone.seen && x.by === u.id).map(x => ({ id: x.id, no: x.no, n: x.gone.n, span: x.gone.span })), wait: u.all ? st.shops.filter(x => !x.pool).length : 0, redo: (st.redo || []).filter(x => x.y === y && (u.all || u.pools.includes(x.pool)) && !isCon(st, x.pool) && firstPl(st, x.pool, y)).map(x => x.name) };
  };

  /* ---------- Sales Out · ขายจริงของร้านฝากขาย (MT Consign) · บันทึกแล้วมีผลเลย ยังไม่นำไปคำนวณอะไร · Phase 1 ปิดไว้: cfg.actual = false ทุกเส้น /sales-out ตอบ 404 'off' ---------- */
  const outAt = (st, p, k, ym) => { const c = (((st.salesOut || {})[p] || {})[k] || {})[ym]; return c ? c.q : null; };
  function outView(st, u, y, shop) {
    const ps = conPools(st, u), on = ps.some(p => p.id === shop) ? shop : '', pick = on ? ps.filter(p => p.id === on) : ps, add = a => { const v = a.filter(x => x != null); return v.length ? v.reduce((x, z) => x + z, 0) : null; }, L = linesOf(planNow(st, y)), ks = new Set();
    for (const p of pick) { for (const k in (st.salesOut || {})[p.id] || {}) if (Object.keys(st.salesOut[p.id][k]).some(m => m.startsWith(y + '-'))) ks.add(k); for (const k in (L[p.id] || {}).in || {}) if (!isNpd(k) && any(L[p.id].in[k])) ks.add(k); }
    const cells = (p, k) => M12.map(i => outAt(st, p.id, k, ymOf(y, i))), last = pick.flatMap(p => Object.values((st.salesOut || {})[p.id] || {}).flatMap(o => Object.entries(o).filter(e => e[0].startsWith(y + '-')).map(e => e[1]))).sort((a, b) => b.at - a.at)[0];
    return { shops: ps.map(p => { const S = Object.keys((st.salesOut || {})[p.id] || {}), m = M12.map(i => add(S.map(k => outAt(st, p.id, k, ymOf(y, i))))); return { id: p.id, name: p.name, pool: p.id, group: p.group, sale: 'consign', mt: true, old: false, skus: S.filter(k => cells(p, k).some(v => v != null)).length, m, tot: add(m) }; }), shop: on, rows: [...ks].sort(byKey).map(k => { const m = M12.map(i => add(pick.map(p => outAt(st, p.id, k, ymOf(y, i))))); return { ...plInfo(st, k), m, tot: add(m) }; }), last: last ? { by: last.by, at: last.at } : null };
  }
  const needOut = (st, u) => { if (!st.cfg.actual) fail(404, 'ยังไม่เปิดให้กรอกขายจริง', 'off'); need(u, 'plan', 'บัญชีนี้กรอก Sales Out ไม่ได้'); return conPools(st, u); };
  /** ตรวจ 1 ช่อง → ค่าที่จะเก็บ (null = ยังไม่กรอก) · ร้านต้องเป็น Consign ที่ผู้ใช้เห็น · เดือนในอนาคตกรอกไม่ได้ */
  function outVal(st, ps, y, c) { const p = ps.find(x => x.id === c.shop) || fail(422, (poolName(st)(c.shop) || c.shop) + ' ไม่ใช่ร้านฝากขายที่คุณดูแล', 'not-consign'), m = +c.m; if (!(m >= 0 && m < 12)) fail(400, 'เดือนไม่ถูกต้อง'); if (ymOf(y, m) > todayISO().slice(0, 7)) fail(422, monText(ymOf(y, m)) + ' ยังมาไม่ถึง กรอก Sales Out ไม่ได้', 'future'); if (!known(st, c.key)) fail(404, 'ไม่พบ SKU ' + c.key); const v = R.blank(c.val) ? null : R.toNum(c.val); if (Number.isNaN(v) || v < 0) fail(422, c.key + ' ' + p.name + ' ' + R.MON[m] + ' ต้องเป็นจำนวนเต็ม ≥ 0', 'nan'); return v; }
  function outPut(st, u, y, l) { let n = 0; const t = now(); st.salesOut ||= {}; for (const [c, v] of l) { const ym = ymOf(y, c.m), was = outAt(st, c.shop, c.key, ym); if (was === v) continue; const T = (st.salesOut[c.shop] ||= {})[c.key] ||= {}; if (v == null) delete T[ym]; else T[ym] = { q: v, by: u.id, at: t }; if (!Object.keys(T).length) delete st.salesOut[c.shop][c.key]; log(st, u, 'กรอก Sales Out', poolName(st)(c.shop) + ' ' + c.key + ' ' + monText(ym), was == null ? '–' : was, v == null ? '–' : v); n++; } return n; }
  /** ตารางกรอก · q = {year, shop} · rows = ทุก SKU ที่ร้านนี้มีแผน เคยกรอก หรือมีของ */
  GET['/sales-out'] = (st, u, q) => { const ps = needOut(st, u), cy = +todayISO().slice(0, 4), y = plYears(st).includes(+q.year) && +q.year <= cy ? +q.year : cy, p = ps.find(x => x.id === q.shop) || ps[0] || fail(409, 'ไม่มีร้านฝากขายที่คุณดูแล'), v = outView(st, u, y, p.id), have = new Set(v.rows.map(r => r.key)); return { year: y, years: plYears(st).filter(x => x <= cy), months: M12.map(i => ({ text: R.MON[i] + ' ' + String(y).slice(2), future: ymOf(y, i) > todayISO().slice(0, 7) })), shops: ps.map(x => ({ id: x.id, name: x.name })), shop: p.id, last: v.last, rows: [...v.rows.map(r => ({ ...r, on: true })), ...skusOf(st).filter(k => !have.has(k) && !naOf(st, k, p)).map(k => ({ ...plInfo(st, k), m: M12.map(() => null), tot: null }))].sort((a, b) => byKey(a.key, b.key)) }; };
  /** บันทึกทันที {year, cells:[{shop, key, m, val}]} · ว่าง = ยังไม่กรอก · ผิด 1 ช่อง = ไม่บันทึกเลย */
  PUT['/sales-out'] = (st, u, q, b) => { const ps = needOut(st, u), y = +b.year, l = (b.cells || []).map(c => [c, outVal(st, ps, y, c)]); return { ok: true, n: outPut(st, u, y, l) }; };
  POST['/sales-out/template'] = { read: true, fn: (st, u, q, b) => { const ps = needOut(st, u), y = +b.year || +todayISO().slice(0, 4), rows = []; for (const p of ps) for (const r of outView(st, u, y, p.id).rows) rows.push({ shop: p.name, sku: r.sku, bc: r.bc, name: r.name, m: r.m, lock: M12.map(i => ymOf(y, i) > todayISO().slice(0, 7)) }); return { rows, months: M12.map(i => ({ text: R.MON[i], past: ymOf(y, i) > todayISO().slice(0, 7) })), meta: { kind: 'out', year: y, by: u.id, at: now() } }; } };
  /** {year, file, rows:[{row, shop, sku, vals:[12], was:[12]|null}]} · เทียบกับเลขตอน Export เท่าเดิม = ไม่เปลี่ยน */
  POST['/sales-out/import'] = (st, u, q, b) => {
    const ps = needOut(st, u), y = +b.year, l = [], skip = []; let locked = 0; for (const r of b.rows || []) { const p = ps.find(x => x.id === shopIdOf(st, r.shop)), key = R.resolveSku(String(r.sku || '').trim(), st.alias).sku, chg = r.vals.map((v, m) => [m, R.blank(v) ? null : R.toNum(v), (r.was || [])[m] ?? null]).filter(x => x[1] !== x[2]); if (!chg.length) continue; if (!p) { skip.push({ row: r.row, shop: r.shop, name: r.sku, why: 'ไม่ใช่ร้านฝากขายที่คุณดูแล' }); continue; } if (!known(st, key)) { skip.push({ row: r.row, shop: r.shop, name: r.sku, why: 'ไม่พบ SKU ในตารางสินค้า' }); continue; } for (const [m, v] of chg) { if (ymOf(y, m) > todayISO().slice(0, 7)) { locked++; continue; } l.push([{ shop: p.id, key, m }, outVal(st, ps, y, { shop: p.id, key, m, val: v })]); } }
    const n = outPut(st, u, y, l); log(st, u, 'นำเข้า Sales Out', String(b.file || '').slice(0, 120), '', n + ' ช่อง'); return { ok: true, n, skip, locked };
  };

  /* ---------- แก้แผน ---------- */
  const cid = (s, k, t) => s + '|' + (t === 'out' ? 'out' : 'in') + '|' + k, uncid = id => { const a = id.split('|'); return { shop: a[0], t: a[1], key: a.slice(2).join('|') }; }, wasOf = (L, id) => { const c = uncid(id); return (((L[c.shop] || {})[c.t] || {})[c.key]) || []; }, kindsOf = l => ['in', 'out'].filter(t => l.some(c => c.t === t)), KN = { in: 'Sales In', out: 'เป้า' };
  /** ช่องที่ต่างจากแผนที่ใช้อยู่ และเดือนนั้นยังแก้ได้ (กฎเดือนแยกตามประเภท t) · lock = เอาเฉพาะช่องที่เข้าช่วงล็อกแล้วแทน · ชุดที่อนุมัติแล้วอ่านแผนเดิมจากที่บันทึกไว้ (cur) · เป้าของร้านที่ไม่ใช่ฝากขายแล้ว = ไม่นับ */
  function psCells(st, s, lock) { const L = linesOf(planNow(st, s.y)), done = s.status === 'approved', out = []; for (const id in s.cells) { const c = s.cells[id], w = done ? null : wasOf(L, id), k = uncid(id), pool = poolOfShop(st, k.shop); if (!done && k.t === 'out' && !isCon(st, pool)) continue; for (const m in c.v) { const f = done ? (c.cur || {})[m] || 0 : w[m] || 0, v = c.v[m]; if (v !== f && (done || canM(st, pool, s.y, +m, k.t) === !lock)) out.push({ id, shop: k.shop, t: k.t, key: k.key, pool, m: +m, from: f, to: v, bad: typeof v !== 'number' || v < 0 }); } } return out; }
  /** ต้องอนุมัติภายในวันไหน = วันสุดท้ายก่อนเดือนแรกที่แก้จะเข้าช่วงล็อก · แผนครั้งแรกของช่องทาง = สิ้นเดือนนั้น · เป้า Sales Out = สิ้นเดือนก่อนหน้า · มี 2 ประเภท = วันที่ใกล้ที่สุด */
  function dueOf(st, s) { if (s.status === 'approved') return null; const n = (st.cfg.plan || {}).lock ?? LOCKM; let d = '', ms = []; for (const c of psCells(st, s)) { const x = ymOf(s.y, c.m), e = eom((c.t === 'out' ? R.addMonth(x, -1) : x >= openFrom(st) && !firstPl(st, c.pool, s.y) ? R.addMonth(x, -n - 1) : x) + '-01'); if (!d || e < d) { d = e; ms = [c]; } else if (e === d) ms.push(c); } if (!d) return null; const left = R.dn(d) - today(); return { date: d, text: dText(d, 1), left, warn: left <= 5, months: spanK(s.y, ms) }; }
  /** ร่างค้างข้ามเดือน: ช่องที่เพิ่งเข้าช่วงล็อกกลับเป็นแผนเดิม และจำจำนวนไว้บอกคนแก้ */
  function sweepPs(st) { for (const s of st.psets) { if (s.status !== 'draft') continue; const l = psCells(st, s, true); if (!l.length) continue; for (const c of l) { delete s.cells[c.id].v[c.m]; if (s.cells[c.id].e) delete s.cells[c.id].e[c.m]; if (!Object.keys(s.cells[c.id].v).length) delete s.cells[c.id]; } s.lateN = (s.lateN || 0) + l.length; s.lateM = spanK(s.y, l); s.exp = null; if (s.step > 2 && !psCells(st, s).length) s.step = 2; if (s.only) { const ks = new Set(Object.keys(s.cells).map(id => uncid(id).key)); s.only = s.only.filter(k => ks.has(k)); if (!s.only.length) { s.only = null; s.back = null; } } s.rev++; mark(s, SYS, 'เข้าช่วงล็อก', l.length + ' ช่อง ' + s.lateM + ' กลับเป็นแผนเดิม'); } }
  const busyPs = (st, s) => { const o = new Map(); for (const x of st.psets) if (x !== s && x.status === 'submitted' && x.y === s.y) for (const c of psCells(st, x)) o.set(c.id + '|' + c.m, x.no); return o; };
  const psPools = (st, s) => { const ids = new Set(Object.keys(s.cells).map(id => uncid(id).shop)); return [...new Set(st.shops.filter(x => ids.has(x.id)).map(x => x.pool))]; }, seesPs = (st, u, s) => u.all || s.by === u.id || (s.status !== 'draft' && psPools(st, s).some(p => u.pools.includes(p)));
  const getPs = (st, u, id) => { const s = st.psets.find(x => x.id === id && x.status !== 'discarded'); if (!s || !seesPs(st, u, s)) fail(404, 'ไม่พบชุดแก้แผนนี้'); return s; }, editPs = (u, s) => s.status === 'draft' && canPl(u) && s.by === u.id, waitPl = (st, u) => has(u, 'approve') ? st.psets.filter(s => s.status === 'submitted' && s.by !== u.id) : [];
  const myPs = (st, u) => st.psets.filter(s => s.status === 'draft' && !s.back && s.by === u.id).sort((a, b) => b.savedAt - a.savedAt), warnPct = st => (st.cfg.warn || {}).plan || 50, pctOf = c => c.from > 0 && !c.bad ? Math.round(Math.abs(c.to - c.from) / c.from * 100) : null;
  /** 'ม.ค. – มี.ค. 2027' */
  const monSpan = (y, ms) => { const l = [...new Set(ms)].sort((a, b) => a - b); return !l.length ? String(y) : l.length > 1 ? R.MON[l[0]] + ' – ' + R.MON[l[l.length - 1]] + ' ' + y : R.MON[l[0]] + ' ' + y; };
  /** เหมือน monSpan แต่แยกประเภทเมื่อมีเป้า Sales Out: 'Sales In เม.ย. 2027 · เป้า ม.ค. – ก.พ. 2027' */
  const spanK = (y, l) => { const ks = kindsOf(l), f = t => monSpan(y, l.filter(c => c.t === t).map(c => c.m)); return ks.includes('out') ? ks.map(t => KN[t] + ' ' + f(t)).join(' · ') : monSpan(y, l.map(c => c.m)); };
  function newPs(st, u, y) { const d = todayISO().slice(2, 7).replace('-', ''), t = now(), s = { id: 'p' + st.seq++, no: 'SP-' + d + '-' + String(st.psets.filter(x => x.no.startsWith('SP-' + d + '-')).length + 1).padStart(3, '0'), y, status: 'draft', step: 1, method: '', by: u.id, at: t, savedAt: t, cells: {}, npd: {}, edNo: 0, exp: null, imp: null, back: null, only: null, log: [], rev: 1 }; st.psets.push(s); return s; }
  /** แก้ 1 ช่อง {shop, t: 'in' (ค่าเริ่มต้น) | 'out', key, m, val} · ว่าง = 0 · เท่าแผนเดิม หรือ reset = ไม่เปลี่ยน · เป้า Sales Out มีเฉพาะร้านฝากขาย */
  function putPl(st, u, s, c, busy) {
    const sh = st.shops.find(x => x.id === c.shop) || fail(404, 'ไม่พบร้าน ' + c.shop), m = +c.m, t = c.t || 'in', id = cid(sh.id, c.key, t); if (!['in', 'out'].includes(t)) fail(400, 'ประเภทต้องเป็น in หรือ out'); if (!(u.all || (sh.pool && u.pools.includes(sh.pool)))) fail(403, 'บัญชีนี้แก้แผนของ ' + sh.name + ' ไม่ได้', 'forbidden'); if (!(m >= 0 && m < 12)) fail(400, 'เดือนไม่ถูกต้อง'); if (t === 'out' && !isCon(st, sh.pool)) fail(422, sh.name + ' ไม่ใช่ร้านฝากขาย ใช้ Sales In เป็นเป้า', 'not-consign');
    if (s.only && !s.only.includes(c.key)) fail(409, 'แก้ได้เฉพาะ SKU ที่ถูกส่งกลับ'); const b = busy.get(id + '|' + m); if (b) fail(409, 'ช่องนี้รออนุมัติใน ' + b, 'cell-busy'); const w = wasOf(linesOf(planNow(st, s.y)), id)[m] || 0, x = c.reset ? w : R.useVal(c.val), v = Number.isNaN(x) ? String(c.val).slice(0, 20) : x, l = s.cells[id] ||= { v: {}, e: {} };
    if (v !== w && !canM(st, sh.pool, s.y, m, t)) lockFail(st, [c], s.y);
    if (v === w ? m in l.v : l.v[m] !== v) { if (v === w) delete l.v[m]; else l.v[m] = v; l.e[m] = ++s.edNo; } if (!Object.keys(l.v).length && !Object.keys(l.e).length) delete s.cells[id];
  }
  const psHead = (st, u, s) => { const c = psCells(st, s), ps = [...new Set(c.map(x => x.pool))], lk = s.status === 'submitted' ? psCells(st, s, true) : []; return { id: s.id, no: s.no, year: s.y, status: s.status, step: s.step, method: s.method, by: s.by, at: s.at, savedAt: s.savedAt, submittedAt: s.submittedAt || null, decidedAt: s.decidedAt || null, decidedBy: s.decidedBy || '', v: s.v || null, back: s.back, rev: s.rev, exp: s.exp, imp: s.imp, span: spanK(s.y, c), kinds: kindsOf(c), spans: Object.fromEntries(kindsOf(c).map(t => [t, monSpan(s.y, c.filter(x => x.t === t).map(x => x.m))])), pools: poolsBy(st).map(p => p.id).filter(p => ps.includes(p)), skus: new Set(c.map(x => x.key)).size, due: dueOf(st, s), locked: lk.length, lockedSpan: lk.length ? spanK(s.y, lk) : (s.gone || {}).span || '', late: s.status === 'draft' && s.lateN ? { n: s.lateN, span: s.lateM } : null }; };
  /** เทียบแผนทั้งปีของร้านฝากขาย รวมช่องที่แก้ในชุด: ส่ง (Sales In) − เป้าขาย (Sales Out) = เหลือที่ร้านสิ้นปี · months = เท่ากับขายกี่เดือน (เฉลี่ยจากเดือนที่มีเป้า)
      lv: bad = ส่งไม่พอขาย · warn = เหลือเกิน 3 เดือน · '' = ยังไม่มีเป้า หรือเป้ายังไม่ครบทุกเดือนที่ส่ง จึงยังไม่เตือนว่าของเหลือ · เป็นคำเตือน ไม่บล็อก */
  function gapOf(L, id, cells) {
    const M = t => { const m = M12.map(i => Object.values((L[id] || {})[t] || {}).reduce((a, r) => a + (r[i] || 0), 0)); for (const c of cells) if (c.shop === id && c.t === t && !c.bad) m[c.m] += c.to - c.from; return m; }, a = M('in'), b = M('out'), I = sum12(a), O = sum12(b), k = b.filter(v => v > 0).length, miss = M12.filter(i => a[i] > 0 && !b[i]).length, g = I - O, x = k ? Math.round(g / (O / k) * 10) / 10 : null;
    return { shop: id, in: I, out: O, gap: g, months: x, filled: k, miss, lv: !O ? '' : g < 0 ? 'bad' : miss ? '' : x > 3 ? 'warn' : 'ok' };
  }
  /** ชุดเต็ม · q = {shop, t} ร้านและประเภทที่เปิดอยู่ใน Step ② · items = ทุกช่องที่เปลี่ยน 2 ประเภท (Step ③ และหน้าอนุมัติ) · sum / sumOut = ยอดรวมต่อเดือนของ Sales In / เป้า Sales Out · gaps = เทียบแผนทั้งปีของร้านฝากขายในชุด */
  function psView(st, u, s, q) {
    const done = s.status === 'approved', cur = (done && plansOf(st, s.y).find(p => p.v === s.v)) || planNow(st, s.y), L = linesOf(cur), edit = editPs(u, s), vis = visShops(st, u), see = new Set(vis.map(x => x.id)), cells = psCells(st, s).filter(c => see.has(c.shop)), busy = edit ? busyPs(st, s) : new Map(), wp = warnPct(st), nmS = Object.fromEntries(st.shops.map(x => [x.id, x.name]));
    const t = (q || {}).t === 'out' && vis.some(x => isCon(st, x.pool)) ? 'out' : 'in', sumOf = t => { const o = M12.map(() => ({ from: 0, to: 0 })); for (const x of vis) if (t === 'in' || isCon(st, x.pool)) for (const r of Object.values((L[x.id] || {})[t] || {})) for (const i of M12) o[i].from += r[i] || 0; for (const x of o) x.to = x.from; for (const c of cells) if (!c.bad && c.t === t) { if (done) o[c.m].from -= c.to - c.from; else o[c.m].to += c.to - c.from; } return o; };
    const items = cells.map(c => { const p = pctOf(c); return { key: c.key, sku: isNpd(c.key) ? '' : c.key, name: plName(st, c.key), bc: isNpd(c.key) ? '' : bcOf(st, c.key), shop: c.shop, shopName: nmS[c.shop] || c.shop, t: c.t, m: c.m, from: c.from, to: c.to, bad: c.bad, pct: p, warn: p != null && p > wp, npd: s.npd[c.key] || '', back: (s.cells[c.id] || {}).back || '' }; }), seq = Object.fromEntries(vis.map((x, i) => [x.id, i])); items.sort((a, b) => byKey(a.key, b.key) || seq[a.shop] - seq[b.shop] || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0) || a.m - b.m);
    const nOf = {}; for (const c of cells) if (c.t === t) nOf[c.shop] = (nOf[c.shop] || 0) + 1; const shops = vis.filter(x => t === 'in' || isCon(st, x.pool)).map(x => ({ ...shopView(st, L, x, t), n: nOf[x.id] || 0, first: t === 'in' && firstPl(st, x.pool, s.y) })).filter(x => !x.old || x.tot || x.n), sh = shops.find(x => x.id === (q || {}).shop) || shops.find(x => x.n) || shops.find(x => x.tot) || shops[0] || null;
    let rows = []; if (edit && sh) { const o = (L[sh.id] || {})[t] || {}, si = t === 'out' ? (L[sh.id] || {}).in || {} : {}, pre = cid(sh.id, '', t), mine = {}; for (const id in s.cells) if (id.startsWith(pre)) mine[id.slice(pre.length)] = s.cells[id]; const pool = st.pools.find(p => p.id === sh.pool), ks = new Set([...Object.keys(o).filter(k => any(o[k])), ...Object.keys(si).filter(k => any(si[k])), ...Object.keys(mine).filter(k => Object.keys(mine[k].v).length), ...skusOf(st).filter(k => !pool || !naOf(st, k, pool))]), okM = M12.map(i => canM(st, sh.pool, s.y, i, t)); rows = [...ks].filter(k => !s.only || s.only.includes(k)).sort(byKey).map(k => { const w = o[k] || [], c = (mine[k] || { v: {} }).v, m = M12.map(i => i in c && okM[i] ? c[i] : w[i] || 0), b = {}; if (busy.size) for (const i of M12) { const y = busy.get(pre + k + '|' + i); if (y) b[i] = y; } return { ...plInfo(st, k), was: M12.map(i => w[i] || 0), m, busy: b, plan: any(w) || any(si[k] || []), ch: m.some((v, i) => v !== (w[i] || 0)), tot: m.reduce((a, v) => a + (typeof v === 'number' ? v : 0), 0), back: s.only ? (Object.entries(s.cells).find(e => e[1].back && uncid(e[0]).key === k) || [0, {}])[1].back || '' : '' }; }); }
    const cnt = l => { const g = l.filter(c => !c.bad).map(c => c.to - c.from); return { cells: l.length, up: g.filter(v => v > 0).reduce((a, v) => a + v, 0), dn: g.filter(v => v < 0).reduce((a, v) => a + v, 0) }; }, clash = edit ? cells.filter(c => busy.has(c.id + '|' + c.m)).map(c => ({ shop: nmS[c.shop], t: c.t, name: plName(st, c.key), m: c.m, no: busy.get(c.id + '|' + c.m) })) : [], used = [...new Set(cells.map(c => c.m))].sort((a, b) => a - b).filter(m => cells.some(c => c.t === 'in' && c.m === m && monthDone(st, [c.pool], ymOf(s.y, m))));
    const lk = s.status === 'submitted' ? psCells(st, s, true).filter(c => see.has(c.shop)).map(c => ({ key: c.key, sku: isNpd(c.key) ? '' : c.key, name: plName(st, c.key), shopName: nmS[c.shop] || c.shop, t: c.t, m: c.m, from: c.from, to: c.to })) : (s.gone && s.gone.list) || [], gl = done ? [] : cells, gid = [...new Set(cells.map(c => c.shop))].filter(id => isCon(st, poolOfShop(st, id)));
    return { ...psHead(st, u, s), base: cur ? { v: cur.v, at: cur.at } : null, t, months: monHead(st, s.y, t).map((m, i) => ({ ...m, lock: !sh || !canM(st, sh.pool, s.y, i, t) })), ...openTx(st), con: vis.some(x => isCon(st, x.pool)), shops, shop: sh ? sh.id : '', rows, items, sum: sumOf('in'), sumOut: sumOf('out'), gap: edit && sh && isCon(st, sh.pool) ? { ...gapOf(L, sh.id, gl), name: sh.name } : null, gaps: gid.map(id => ({ ...gapOf(L, id, gl), name: nmS[id] })).filter(g => g.out), clash, lockedItems: lk, warnAt: wp, only: s.only ? s.only.length : 0, given: used.map(m => R.MON[m] + ' ' + s.y), approver: whoApprove(st, s),
      count: { ...cnt(cells), skus: new Set(cells.map(c => c.key)).size, bad: cells.filter(c => c.bad).length, warn: items.filter(c => c.warn).length, in: cnt(cells.filter(c => c.t === 'in')), out: cnt(cells.filter(c => c.t === 'out')) },
      can: { edit, decide: s.status === 'submitted' && has(u, 'approve') && s.by !== u.id, own: s.status === 'submitted' && has(u, 'approve') && s.by === u.id, discard: s.status === 'draft' && (s.by === u.id || has(u, 'approve')) }, log: s.log.map(y => ({ at: y.at, by: y.by, act: y.act, note: y.note })) };
  }
  GET['/plan-sets/:id'] = (st, u, q, b, p) => psView(st, u, getPs(st, u, p.id), q);
  /** เริ่มแก้แผน {year, method, replace?} · 1 คนมีร่างได้ 1 ชุด · มีร่างค้าง = 409 'draft' จนกว่าจะ replace */
  POST['/plan-sets'] = (st, u, q, b) => {
    need(u, 'plan', 'บัญชีนี้แก้แผนไม่ได้'); const y = +b.year, old = myPs(st, u); if (!plYears(st).includes(y) || y < +todayISO().slice(0, 4)) fail(409, 'แผนปี ' + b.year + ' ผ่านไปแล้ว แก้ไม่ได้'); if (old.length && !b.replace) fail(409, 'มีร่างแก้แผน ' + old[0].no + ' ค้างอยู่', 'draft', { id: old[0].id, no: old[0].no, n: psCells(st, old[0]).length, savedAt: old[0].savedAt });
    for (const p of visPools(st, u)) if (!st.shops.some(x => x.pool === p.id)) { if (p.id === 'TT') for (let i = 1; i <= 5; i++) addShop(st, 'TT-Sales ' + i, 'TT'); else addShop(st, p.name, p.id); }
    for (const o of old) { o.status = 'discarded'; o.rev++; log(st, u, 'ทิ้งร่างแก้แผน', o.no, psCells(st, o).length + ' ช่อง', 'เริ่มใหม่'); } const s = newPs(st, u, y); s.method = b.method === 'excel' ? 'excel' : 'sys'; s.step = 2; mark(s, u, 'เริ่มแก้แผน', 'ปี ' + y); log(st, u, 'เริ่มแก้แผน', s.no, '', 'ปี ' + y); return { id: s.id };
  };
  /** ใส่ SKU ให้สินค้าใหม่ (NPD) = ย้ายยอดของเดือนที่ยังแก้ได้จากชื่อไปอยู่ที่ SKU ทุกร้านที่เห็น */
  function giveSku(st, u, s, key, sku, busy) {
    if (!isNpd(key)) fail(400, 'ใส่ SKU ได้เฉพาะสินค้าใหม่'); if (!known(st, sku)) fail(404, 'ไม่พบ SKU ' + sku + ' ในตารางสินค้า'); const L = linesOf(planNow(st, s.y)), at = (id, m) => m in ((s.cells[id] || { v: {} }).v) ? R.toNum(s.cells[id].v[m]) || 0 : wasOf(L, id)[m] || 0;
    for (const x of visShops(st, u)) for (const t of isCon(st, x.pool) ? ['in', 'out'] : ['in']) for (const m of M12) if (canM(st, x.pool, s.y, m, t)) { const v = at(cid(x.id, key, t), m); if (!v) continue; putPl(st, u, s, { shop: x.id, t, key: sku, m, val: at(cid(x.id, sku, t), m) + v }, busy); putPl(st, u, s, { shop: x.id, t, key, m, val: 0 }, busy); } s.npd[key] = sku;
  }
  /** บันทึกร่าง {rev, step?, method?, cells?:[{shop, t: 'in' | 'out' (ไม่ส่ง = in), key, m, val} | {…, reset:true}], npd?:{key, sku}, ack?, discard?} · มีช่องในเดือนที่ล็อก = 409 'locked' + รายการช่อง ไม่บันทึกเลยทั้งคำสั่ง */
  PUT['/plan-sets/:id'] = { light: true, fn: (st, u, q, b, p) => {
    const s = getPs(st, u, p.id); if (b.discard) { if (s.status !== 'draft' || !(s.by === u.id || has(u, 'approve'))) fail(403, 'ทิ้งชุดนี้ไม่ได้', 'forbidden'); revOk(s, b.rev); s.status = 'discarded'; s.rev++; log(st, u, 'ทิ้งร่างแก้แผน', s.no, psCells(st, s).length + ' ช่อง', ''); return { ok: true }; }
    if (!editPs(u, s)) { if (s.status !== 'draft') fail(409, 'ชุดนี้' + STATUS[s.status] + ' แก้ไม่ได้'); fail(403, 'แก้ได้เฉพาะชุดที่ตัวเองสร้าง', 'forbidden'); } revOk(s, b.rev); const busy = busyPs(st, s); if (b.method) s.method = b.method === 'excel' ? 'excel' : 'sys'; if (b.seen) s.lateN = 0;
    const L = linesOf(planNow(st, s.y)), lk = (b.cells || []).filter(c => +c.m >= 0 && +c.m < 12 && !c.reset && !canM(st, poolOfShop(st, c.shop), s.y, +c.m, c.t) && R.useVal(c.val) !== (wasOf(L, cid(c.shop, c.key, c.t))[+c.m] || 0)); if (lk.length) lockFail(st, lk, s.y);
    if (b.ack) for (const id in s.cells) for (const m in s.cells[id].v) if (busy.has(id + '|' + m)) delete s.cells[id].v[m]; for (const c of b.cells || []) { if (!isNpd(c.key) && !known(st, c.key) && !(cid(c.shop, c.key, c.t) in s.cells) && !wasOf(L, cid(c.shop, c.key, c.t)).length) fail(404, 'ไม่พบ SKU ' + c.key); putPl(st, u, s, c, busy); } if (b.npd) giveSku(st, u, s, b.npd.key, String(b.npd.sku || '').trim(), busy);
    if (b.step) { const n = Math.max(s.only ? 2 : 1, Math.min(3, b.step | 0)), c = psCells(st, s), bad = c.filter(x => x.bad).length; if (n === 3) { if (bad) fail(422, 'มี ' + bad + ' ช่องที่ตัวเลขไม่ถูกต้อง'); if (!c.length) fail(422, 'ยังไม่มีช่องที่เปลี่ยน'); } s.step = n; } s.savedAt = now(); s.rev++; return psView(st, u, s, q);
  } };
  /** ข้อมูลสร้าง Template · 1 แถว = ร้าน · SKU + 12 เดือน เฉพาะร้านที่ผู้ใช้แก้ได้ · เดือนที่ล็อก = lock · out = แถวของชีต เป้า Sales Out (ร้านฝากขาย ทุก SKU ที่มีแผน · ยังไม่มีเป้า = ช่องว่าง) */
  POST['/plan-sets/:id/export'] = (st, u, q, b, p) => {
    const s = getPs(st, u, p.id); if (!editPs(u, s)) fail(403, 'Export ได้เฉพาะคนที่แก้ชุดนี้', 'forbidden'); revOk(s, b.rev); const L = linesOf(planNow(st, s.y)), busy = busyPs(st, s), rowsOf = t => { const rows = [];
    for (const x of visShops(st, u).filter(z => z.pool && (t === 'in' || isCon(st, z.pool)))) { const D = L[x.id] || {}, o = D[t] || {}, pre = cid(x.id, '', t), ks = new Set([...[o, t === 'out' ? D.in || {} : {}].flatMap(w => Object.keys(w).filter(k => any(w[k]))), ...Object.keys(s.cells).filter(id => id.startsWith(pre) && Object.keys(s.cells[id].v).length).map(id => id.slice(pre.length))]), okM = M12.map(m => canM(st, x.pool, s.y, m, t)); for (const k of [...ks].filter(k => !s.only || s.only.includes(k)).sort(byKey)) { const c = (s.cells[pre + k] || { v: {} }).v, i = plInfo(st, k), nil = t === 'out' && !any(o[k] || []) && !Object.keys(c).length; rows.push({ shop: x.name, sku: i.sku, bc: i.bc, name: i.name, m: M12.map(m => nil ? null : m in c ? c[m] : (o[k] || [])[m] || 0), lock: M12.map(m => !okM[m] || busy.has(pre + k + '|' + m)) }); } } return rows; }, rows = rowsOf('in'), out = rowsOf('out');
    s.method = 'excel'; s.step = 2; s.exp = { at: now(), by: u.id, n: rows.length, ed: s.edNo }; s.rev++; mark(s, u, 'Export Template', rows.length + ' แถว'); log(st, u, 'Export Template แผน', s.no, '', rows.length + ' แถว'); return { rev: s.rev, rows, out, meta: { kind: 'in', set: s.id, no: s.no, year: s.y, ed: s.edNo, by: u.id, at: s.exp.at }, months: M12.map(i => ({ text: R.MON[i], past: ymOf(s.y, i) < openFrom(st) })) };
  };
  /** Template (2 ชีต แต่ละแถวบอกประเภท t): เทียบกับเลขตอน Export (was) เท่าเดิม = ไม่เปลี่ยน · ว่าง = 0 (ถามก่อน) · แก้ในระบบหลัง Export = ถามว่าจะรวมอย่างไร · เดือนที่ล็อกไม่นำเข้า คืนรายการที่ต่าง (lockList) */
  function importTpl(st, u, s, b) {
    if (b.set !== s.id) { const o = st.psets.find(x => x.id === b.set); fail(409, 'ไฟล์เป็นของชุด ' + (o && seesPs(st, u, o) ? o.no : 'อื่น') + ' ไม่ใช่ ' + s.no + ' · กรุณา Export จากชุดนี้', 'set'); }
    const vis = visShops(st, u), busy = busyPs(st, s), val = v => (n => Number.isNaN(n) ? String(v).slice(0, 20) : n)(R.useVal(v)), seen = new Set(), dup = [], skip = [], cells = [], lockList = []; let locked = 0;
    for (const r of b.rows || []) {
      const t = r.t === 'out' ? 'out' : 'in', sid = shopIdOf(st, r.shop), sh = vis.find(x => x.id === sid), w = r.was || [], chg = r.vals.map((v, m) => [m, val(v), val(w[m] ?? 0), R.blank(v) && (w[m] ?? 0) !== 0]).filter(x => x[1] !== x[2]), key = r.sku ? R.resolveSku(r.sku, st.alias).sku : r.name ? NPD + r.name : '';
      const id = sh && cid(sh.id, key, t), say = why => { if (chg.length) skip.push({ row: r.row, shop: r.shop, name: r.sku || r.name, why }); }; if (!sh) { say(st.shops.some(x => x.id === sid) ? 'ไม่ใช่ช่องทางของคุณ' : 'ไม่รู้จักช่องทางนี้'); continue; } if (t === 'out' && !isCon(st, sh.pool)) { say('ไม่ใช่ร้านฝากขาย ใช้ Sales In เป็นเป้า'); continue; } if (!key) { say('ไม่มีทั้ง SKU และชื่อ'); continue; } if (seen.has(id)) { dup.push((t === 'out' ? 'เป้า Sales Out ' : '') + sh.name + ' ' + (r.sku || r.name)); continue; } seen.add(id); if (r.sku && !r.was && !known(st, key)) { say('ไม่พบ SKU ในตารางสินค้า'); continue; } if (s.only && !s.only.includes(key)) { say('ไม่ใช่ SKU ที่ถูกส่งกลับ'); continue; }
      for (const [m, v, f, nil] of chg) { if (!canM(st, sh.pool, s.y, m, t)) { lockList.push({ shop: sh.name, t, sku: isNpd(key) ? '' : key, name: plName(st, key), m, from: f, to: v }); continue; } if (busy.has(id + '|' + m)) { locked++; continue; } cells.push({ id, shop: sh.id, t, key, m, val: v, nil }); }
    }
    if (dup.length) fail(422, 'แถวซ้ำในไฟล์: ' + dup.slice(0, 5).join(' · ')); const nil = cells.filter(c => c.nil); if (nil.length && !b.blank) fail(409, 'ช่องว่าง ' + nil.length + ' ช่อง จะเป็น 0', 'blank', { cells: nil.length, list: nil.slice(0, 200).map(c => ({ shop: vis.find(x => x.id === c.shop).name, sku: isNpd(c.key) ? '' : c.key, name: plName(st, c.key), m: c.m })) });
    const sys = Object.keys(s.cells).flatMap(id => Object.keys(s.cells[id].e).filter(m => s.cells[id].e[m] > (b.ed || 0)).map(m => [id, +m])), hit = new Set(cells.map(c => c.id + '|' + c.m)); if (sys.length && !b.mode) fail(409, 'หลัง Export มีการแก้ในระบบ ' + sys.length + ' ช่อง เลือกว่าจะรวมอย่างไร', 'choose', { sys: sys.length, file: cells.length, both: sys.filter(x => hit.has(x[0] + '|' + x[1])).length });
    if (b.mode === 'replace') for (const [id, m] of sys) if (!hit.has(id + '|' + m)) putPl(st, u, s, { ...uncid(id), m, reset: true }, busy); for (const c of cells) putPl(st, u, s, c, busy); return { cells: cells.length, skip, locked, lockN: lockList.length, lockList: lockList.slice(0, 500), shops: new Set(cells.map(c => c.shop)).size };
  }
  const plNorm = v => String(v || '').replace(/^\s*\d{13}(?!\d)/, '').toLowerCase().replace(/^[\s\-–:·|/]*charmiss/, '').replace(/[^a-z0-9\u0e00-\u0e7f]+/g, '');
  /** ชื่อ → SKU หลักที่ชื่อตรงกัน (ตรงหลายตัว = ไม่เดา) */
  function nameIndex(st) { const o = {}, ks = new Set([...Object.keys(st.products), ...Object.keys(st.series), ...model(st).L.bySku.keys()]); for (const k0 of ks) { if (R.resolveSku(k0, st.alias).f7 || /-(B|C|TESTER)$/i.test(k0)) continue; for (const x of [st.products[k0], (st.series[k0] || {}).name]) { const k = plNorm(x); if (k) (o[k] ||= new Set()).add(k0); } } return name => { const s = o[plNorm(name)]; return s && s.size === 1 ? [...s][0] : ''; }; }
  /** ไฟล์ Sales Planning ของทีมขาย → ต่อร้าน {id, in, out: ชีตที่มี {rows:{key:[12]}, keep: key ที่อ่านไม่ได้ คงแผนเดิม}} แล้วเลือกยอดตามแบบขาย (use = ชุดที่เป็น Sales In) · match = {ชื่อในไฟล์: SKU ที่คนยืนยัน ('' = สินค้าใหม่)} · sale = {ช่องทาง: แบบขายที่เลือกในหน้านำเข้า}
      ชีตไม่มีท้ายชื่อ = Sales In · ช่องทางที่ไม่ใช่ MT และร้าน Credit: ใช้ Sales In มีแต่ Sales Out ก็ใช้เป็น Sales In · ร้าน Consign: ชีต Sales Out = เป้า Sales Out (park) ลงร่างเดียวกัน ไม่ใช้แทน Sales In · ยังไม่ระบุ = ยังไม่นำเข้า */
  function readTeam(st, u, b) {
    const find = nameIndex(st), out = { list: [], skip: [], guess: {}, npd: {}, dups: [], fresh: {}, rounded: 0 }, by = {}, inOf = new Set(b.sheets.filter(f => f.t !== 'out').map(f => shopIdOf(st, f.shop)));
    for (const f of b.sheets) {
      const id = shopIdOf(st, f.shop), pool = poolByName(st, f.shop), p = st.pools.find(x => x.id === pool), t = f.t === 'out' ? 'out' : 'in', mine = !!pool && (u.all || u.pools.includes(pool)); let g = by[id]; if (!g) out.list.push(g = by[id] = { id, name: pool === 'TT' ? ttName(f.shop) : p ? p.name : f.shop, pool, mt: !!p && p.group === 'MT', sale: (b.sale || {})[pool] || saleOf(p), mine, why: mine ? '' : pool ? 'ไม่ใช่ช่องทางของคุณ' : 'ไม่รู้จักช่องทางนี้ · เพิ่มหรือจับคู่ที่หน้า ลูกค้าและช่องทาง', sheets: [] }); g.sheets.push(f.sheet); if (!mine) continue; const S = g[t] ||= { rows: {}, keep: new Set() };
      for (const r of f.rows) {
        const bad = [], m = r.m.map((v, i) => { if (v == null || v === '') return 0; const x = typeof v === 'number' ? v : Number(String(v).replace(/,/g, '').trim() || 0); if (!Number.isFinite(x) || x < 0) { bad.push(R.MON[i] + ' "' + String(v).slice(0, 20) + '"'); return 0; } if (Math.abs(x - Math.round(x)) > 1e-9) out.rounded++; return Math.round(x); }), code = String(r.code || '').trim(), name = String(r.name || '').trim(); if (!bad.length && !any(m)) continue;
        const say = why => out.skip.push({ sheet: f.sheet, row: r.r, name: [code, name].filter(Boolean).join(' · '), why }); let key = ''; if (code) { const x = R.resolveSku(code, st.alias), f7 = x.f7 || (/^\d{6,7}$/.test(code) && !known(st, code)); if (f7 && (x.unpaired || !x.f7)) { say('รหัส 7-11 ยังไม่จับคู่ · จับคู่ที่หน้า สินค้า แล้วนำเข้าใหม่'); continue; } key = x.sku; if (!known(st, key)) out.fresh[key] = name; }
        else if (name) { const g0 = find(name), c = b.match && name in b.match ? String(b.match[name] || '').trim() : g0; if (c && !known(st, c)) fail(422, 'ไม่พบ SKU ' + c + ' ในตารางสินค้า (' + name + ')', 'match'); key = c || NPD + name; const o = (c || g0 ? out.guess : out.npd)[name] ||= { name, sku: c, shops: [], qty: 0 }; if (!o.shops.includes(g.name)) o.shops.push(g.name); if (t === 'in' || !inOf.has(id)) o.qty += sum12(m); } else { say('ไม่มีทั้งรหัสและชื่อ'); continue; }
        if (bad.length) { say(bad.join(' · ') + ' ไม่ใช่จำนวน · คงแผนเดิมของแถวนี้'); S.keep.add(key); continue; } if (S.rows[key]) { S.rows[key] = S.rows[key].map((v, i) => v + m[i]); const d = out.dups.find(x => x.k === id + t && x.key === key); if (d) { d.n++; d.qty = sum12(S.rows[key]); } else out.dups.push({ k: id + t, key, shop: g.name, t, sku: isNpd(key) ? '' : key, name: name || plName(st, key), n: 2, qty: sum12(S.rows[key]) }); } else S.rows[key] = m;
      }
    }
    for (const g of out.list) {
      g.warn = []; g.need = g.mine && g.mt && !g.sale; if (!g.mine || g.need) continue; const con = g.mt && g.sale === 'consign'; g.use = g.in || (con ? null : g.out) || null; g.park = con && g.out ? g.out : null;
      if (con && !g.in) g.warn.push('ในไฟล์ไม่มี Sales In' + (firstPl(st, g.pool, +b.year) ? ' จะไม่ได้ Quota จากแผน' : ' · Quota ใช้แผนเดิม')); if (!con && g.in && g.out) { let n = 0; for (const k of new Set([...Object.keys(g.in.rows), ...Object.keys(g.out.rows)])) for (const i of M12) if (((g.in.rows[k] || [])[i] || 0) !== ((g.out.rows[k] || [])[i] || 0)) n++; if (n) g.warn.push('Sales In กับ Sales Out ต่างกัน ' + R.fmt(n) + ' ช่อง ใช้ Sales In'); }
    } return out;
  }
  /** นำเข้าไฟล์แผน · kind 'tpl' = Template ของระบบ · 'team' = ไฟล์ของทีมขาย {year, sheets:[{sheet, shop, t: 'in'|'out'|'' (ไม่มีท้ายชื่อ), rows:[{r, code, name, m:[12]}]}], sale?}: ไม่มี pick = คืนสรุปก่อนยืนยัน · มี pick [รหัสร้าน] = แทนที่ Sales In (และเป้า Sales Out ของร้านฝากขาย ถ้ามีชีตนั้น) ของร้านนั้นลงในร่าง ยังไม่มีผลจนกว่าจะอนุมัติ
      เดือนที่ล็อกไม่นำเข้า คืนรายการที่ต่างจากแผน (lockList) · แบบขายที่เลือกในหน้านี้ถูกบันทึกให้ร้านด้วย */
  POST['/plan-sets/:id/import'] = { read: b => b.kind === 'team' && !b.pick, fn: (st, u, q, b, p) => {
    const s = getPs(st, u, p.id); if (!editPs(u, s)) fail(403, 'Import ได้เฉพาะคนที่แก้ชุดนี้', 'forbidden'); revOk(s, b.rev); const file = String(b.file || '').slice(0, 120), end = (x, nt) => { s.imp = { at: now(), by: u.id, file, n: x.cells }; s.method = 'sys'; s.step = 2; s.savedAt = now(); s.rev++; mark(s, u, 'Import ' + (b.kind === 'team' ? 'ไฟล์ทีมขาย' : 'Template'), nt); log(st, u, 'Import แผน', s.no, file, nt); return { ...psView(st, u, s, {}), imported: x }; }, lkText = n => n ? ' · ต่างจากแผน ' + n + ' ช่องในเดือนที่ล็อก ไม่นำเข้า' : '';
    if (b.kind !== 'team') { const x = importTpl(st, u, s, b); return end(x, x.cells + ' ช่องที่แก้' + (x.skip.length ? ' · ข้าม ' + x.skip.length + ' แถว' : '') + (x.locked ? ' · ข้าม ' + x.locked + ' ช่องที่รออนุมัติในชุดอื่น' : '') + lkText(x.lockN)); }
    if (s.only) fail(409, 'ชุดที่ถูกส่งกลับ แก้ในระบบหรือ Template เท่านั้น'); const y = +b.year, c0 = +todayISO().slice(0, 4); if (!y || y < c0) fail(409, 'ไฟล์เป็นแผนปี ' + (b.year || '–') + ' ซึ่งผ่านไปแล้ว'); if (y !== s.y && psCells(st, s).length) fail(409, 'ไฟล์เป็นแผนปี ' + y + ' แต่ร่างนี้แก้ปี ' + s.y + ' ค้างอยู่ · ส่งหรือทิ้งร่างนี้ก่อน', 'year');
    for (const k in b.sale || {}) if (!['consign', 'credit'].includes(b.sale[k])) delete b.sale[k]; const x = readTeam(st, u, b), L = linesOf(planNow(st, y)), old = (g, t) => (L[g.id] || {})[t || 'in'] || {}, tot = (o, ms) => Object.values(o).reduce((a, r) => a + ms.reduce((v, i) => v + (r[i] || 0), 0), 0), lockList = [];
    for (const g of x.list) { g.ms = M12.filter(i => canM(st, g.pool, y, i)); g.mo = M12.filter(i => canM(st, g.pool, y, i, 'out')); g.lockN = 0; g.parts = [['in', g.use, g.ms], ['out', g.park, g.mo]].filter(z => z[1]); for (const [t, S, ms] of g.parts) { const o = old(g, t), ls = M12.filter(i => liveM(y, i) && !ms.includes(i)); for (const k of new Set([...Object.keys(o), ...Object.keys(S.rows)])) if (!S.keep.has(k)) for (const i of ls) { const a = (o[k] || [])[i] || 0, v = (S.rows[k] || [])[i] || 0; if (a !== v) { g.lockN++; lockList.push({ k: g.id, shop: g.name, t, sku: isNpd(k) ? '' : k, name: plName(st, k), m: i, from: a, to: v }); } } } }
    const amt = (g, t, S, ms) => { const o = old(g, t), r = S ? S.rows : {}, a = tot(o, ms), c = S ? tot(r, ms) + [...S.keep].reduce((v, key) => v + (r[key] ? 0 : tot({ a: o[key] || [] }, ms)), 0) : a; return { old: a, nw: c, diff: c - a, skus: Object.values(r).filter(any).length }; };
    if (!b.pick) return { year: y, file, ...openTx(st), shops: x.list.map(g => { const A = amt(g, 'in', g.use, g.ms), O = g.park ? amt(g, 'out', g.park, g.mo) : null; return { k: g.id, name: g.name, pool: g.pool, mt: g.mt, sale: g.sale, need: g.need, first: g.mine && firstPl(st, g.pool, y), sheet: g.sheets.join(' · '), mine: g.mine, why: g.why, warn: g.warn, empty: g.mine && !g.need && !(O && O.skus) && !A.skus && !g.parts.some(z => z[1].keep.size), noIn: g.mine && !g.need && !g.use, ...A, out: O, lockN: g.lockN }; }), lockN: lockList.length, lockList: lockList.slice(0, 500), guess: Object.values(x.guess), npd: Object.values(x.npd), skip: x.skip, dups: x.dups, rounded: x.rounded, fresh: Object.entries(x.fresh).map(([sku, name]) => ({ sku, name })), missing: visShops(st, u).filter(z => !z.old && L[z.id] && !x.list.some(g => g.id === z.id)).map(z => z.name) };
    const pick = x.list.filter(g => b.pick.includes(g.id) && g.mine && !g.need); if (!pick.length) fail(400, 'เลือกร้านที่จะนำเข้า'); s.y = y; const busy = busyPs(st, s), c = { cells: 0, shops: pick.length, locked: 0, lockN: pick.reduce((a, g) => a + (g.lockN || 0), 0), lockList: lockList.filter(z => pick.some(g => g.id === z.k)).slice(0, 500) }; for (const k in x.fresh) if (x.fresh[k]) (st.pnames ||= {})[k] = x.fresh[k];
    for (const g of pick) {
      addShop(st, g.name, g.pool); if ((b.sale || {})[g.pool]) setSale(st, u, g.pool, b.sale[g.pool]); for (const [t, S, ms] of g.parts) { const o = old(g, t), pre = cid(g.id, '', t), ks = new Set([...Object.keys(o), ...Object.keys(S.rows), ...Object.keys(s.cells).filter(id => id.startsWith(pre)).map(id => id.slice(pre.length))]);
      for (const key of ks) if (!S.keep.has(key)) for (const m of ms) { const v = (S.rows[key] || [])[m] || 0; if (busy.has(pre + key + '|' + m)) { if (v !== ((o[key] || [])[m] || 0)) c.locked++; continue; } putPl(st, u, s, { shop: g.id, t, key, m, val: v }, busy); }
    } } c.cells = psCells(st, s).length;
    return end(c, pick.length + ' ร้าน · ต่างจากแผนเดิม ' + c.cells + ' ช่อง' + (x.rounded ? ' · ปัดทศนิยม ' + x.rounded + ' ช่อง' : '') + (c.locked ? ' · ข้าม ' + c.locked + ' ช่องที่รออนุมัติในชุดอื่น' : '') + lkText(c.lockN));
  } };
  /** '12 ช่อง' · มีเป้าด้วย = '12 ช่อง (Sales In 8 · เป้า 4)' */
  const cellsText = c => c.length + ' ช่อง' + (c.some(x => x.t === 'out') ? ' (' + kindsOf(c).map(t => KN[t] + ' ' + c.filter(x => x.t === t).length).join(' · ') + ')' : '');
  POST['/plan-sets/:id/submit'] = (st, u, q, b, p) => {
    const s = getPs(st, u, p.id); if (s.status !== 'draft') fail(409, 'ชุดนี้' + STATUS[s.status]); if (!editPs(u, s)) fail(403, 'ส่งได้เฉพาะคนที่แก้ชุดนี้', 'forbidden'); revOk(s, b.rev); const c = psCells(st, s), lk = psCells(st, s, true), busy = busyPs(st, s), cl = c.filter(x => busy.has(x.id + '|' + x.m)).length, bad = c.filter(x => x.bad).length; if (lk.length) lockFail(st, lk, s.y); if (cl) fail(409, cl + ' ช่องถูกแก้ในชุดที่ส่งไปแล้ว', 'cell-busy'); if (bad) fail(422, 'มี ' + bad + ' ช่องที่ตัวเลขไม่ถูกต้อง'); if (!c.length) fail(422, 'ยังไม่มีช่องที่เปลี่ยน');
    const k = {}; for (const x of c) { const o = k[x.id] ||= { v: {}, e: {}, cur: {} }; o.v[x.m] = x.to; o.cur[x.m] = x.from; } s.cells = k; s.status = 'submitted'; s.submittedAt = now(); s.step = 3; s.back = null; s.only = null; s.lateN = 0; s.rev++; const nt = cellsText(c) + ' · ' + new Set(c.map(x => x.key)).size + ' SKU'; mark(s, u, 'ส่งขออนุมัติ', nt); log(st, u, 'ส่งขออนุมัติแผน', s.no, '', nt); return { ok: true, n: c.length, wait: whoApprove(st, s), due: dueOf(st, s) };
  };
  const deciderPs = (st, u, id, rev) => { need(u, 'approve', 'บัญชีนี้อนุมัติไม่ได้'); const s = getPs(st, u, id); if (s.by === u.id) fail(403, 'คนที่แก้แผนอนุมัติของตัวเองไม่ได้', 'own'); if (s.status !== 'submitted') fail(409, 'ชุดนี้' + STATUS[s.status]); revOk(s, rev); return s; };
  /** รุ่นใหม่ของแผน = รุ่นล่าสุด + ช่องที่แก้ 2 ประเภท · vi / ati = รุ่นล่าสุดที่ Sales In เปลี่ยน (แก้แค่เป้า การจัดสรรไม่ต้องรู้) · Quota ของเดือนที่เริ่มแล้วไม่เปลี่ยน · รุ่นเก่าเก็บเป็นข้อความ · had = ช่องทางที่เคยมี Sales In ที่อนุมัติในปีนั้น */
  function addPlan(st, y, cells, info) { const last = planNow(st, y), L = structuredClone(linesOf(last)); for (const c of cells) { const o = (L[c.shop] ||= { in: {} })[c.t || 'in'] ||= {}, r = o[c.key] ||= Array(12).fill(0); r[c.m] = c.to; if (!any(r)) delete o[c.key]; } for (const p of plansOf(st, y)) if (p.lines) { p.z = JSON.stringify(p.lines); delete p.lines; } const v = last ? last.v + 1 : 1, chg = cells.some(c => c.t !== 'out'), P = { y, v, n: cells.length, ...info, vi: chg ? v : last ? last.vi ?? last.v : 0, ati: chg ? info.at : last ? last.ati ?? (last.vi === 0 ? null : last.at) : null, had: [...new Set([...((last || {}).had || []), ...hadOf(st, L)])], lines: L }; st.plans.push(P); cache = null; return P; }
  /** อนุมัติทั้งชุด · ช่องที่เข้าช่วงล็อกระหว่างรออนุมัติ = ส่งกลับคนแก้ (คงแผนเดิม) ช่องอื่นอนุมัติต่อได้ · ทุกช่องล็อกหมด = 409 'locked' */
  POST['/plan-sets/:id/approve'] = (st, u, q, b, p) => {
    const s = deciderPs(st, u, p.id, b.rev), c = psCells(st, s), lk = psCells(st, s, true); if (!c.length) { if (lk.length) lockFail(st, lk, s.y); fail(422, 'ไม่มีช่องที่ต่างจากแผน ส่งกลับแทน'); } const P = addPlan(st, s.y, c, { by: s.by, ok: u.id, at: now(), set: s.id, no: s.no }); for (const x of c) (s.cells[x.id].cur ||= {})[x.m] = x.from; for (const x of lk) { delete s.cells[x.id].v[x.m]; if (!Object.keys(s.cells[x.id].v).length) delete s.cells[x.id]; }
    s.status = 'approved'; s.decidedAt = P.at; s.decidedBy = u.id; s.v = P.v; s.rev++; mark(s, u, lk.length ? 'อนุมัติ' : 'อนุมัติทั้งชุด', 'แผน v' + P.v + ' · ' + cellsText(c)); if (lk.length) { s.gone = { n: lk.length, span: spanK(s.y, lk), at: now(), seen: 0, list: lk.map(x => ({ t: x.t, key: x.key, sku: isNpd(x.key) ? '' : x.key, name: plName(st, x.key), shopName: (st.shops.find(z => z.id === x.shop) || {}).name || x.shop, m: x.m, from: x.from, to: x.to })) }; mark(s, SYS, 'ส่งกลับ', lk.length + ' ช่อง ' + s.gone.span + ' เข้าช่วงล็อกแล้ว คงแผนเดิม'); }
    log(st, u, 'อนุมัติแผนขาย', s.no, '', 'ปี ' + s.y + ' v' + P.v + (lk.length ? ' · ส่งกลับ ' + lk.length + ' ช่องที่ล็อก' : '')); sweepPs(st); return { ok: true, v: P.v, year: s.y, n: c.length, locked: lk.length, lockedSpan: lk.length ? s.gone.span : '' };
  };
  /** ส่งกลับราย SKU {rev, returned:[{key, reason}]} · กลับไป Step ② เฉพาะ SKU นั้น ส่วนอื่นคงค่าเดิม */
  POST['/plan-sets/:id/return'] = (st, u, q, b, p) => {
    const s = deciderPs(st, u, p.id, b.rev), ks = new Set(Object.keys(s.cells).map(id => uncid(id).key)), rs = (b.returned || []).filter(x => ks.has(x.key)); if (!rs.length) fail(400, 'เลือก SKU ที่ส่งกลับ'); if (rs.some(x => !String(x.reason || '').trim())) fail(400, 'ใส่เหตุผลที่ส่งกลับ'); for (const x of rs) for (const id in s.cells) if (uncid(id).key === x.key) s.cells[id].back = String(x.reason).trim().slice(0, 200);
    s.only = rs.map(x => x.key); s.status = 'draft'; s.step = 2; s.method = 'sys'; s.exp = s.imp = null; s.back = { by: u.id, at: now(), n: rs.length }; s.rev++; mark(s, u, 'ส่งกลับ', rs.length + ' SKU · ' + String(rs[0].reason).trim()); log(st, u, 'ส่งกลับแผนขาย', s.no, '', rs.length + ' SKU'); sweepPs(st); return { ok: true, n: rs.length };
  };
  POST['/plan-sets/:id/seen'] = (st, u, q, b, p) => { const s = getPs(st, u, p.id); if (s.gone && s.by === u.id) s.gone.seen = now(); return { ok: true }; };
  /** เดือนนี้จัดสรรแบบรอบเดือนให้ก้อนเหล่านี้ไปแล้วหรือยัง (รวมชุดที่อนุมัติล่วงหน้า) → วันที่เริ่มใช้ หรือ '' */
  function monthDone(st, pools, mo) { let d = ''; for (const p of pools) { const r = roundOf(st, p, '*'), s = st.sets.find(x => x.status === 'approved' && !x.effectiveAt && isMon(x) && x.month === mo && x.scope.includes(p)), a = r && r.month === mo ? r.at || r.start : s ? s.asOf : ''; if (!a) return ''; if (a > d) d = a; } return d; }

  /* ---------- แผนตัวอย่าง (ตัวเลขสมมติ) · แผนระดับช่องทางของรุ่นก่อน → รุ่น v1 ---------- */
  function samplePlan(st, P) {
    const cy = todayISO().slice(0, 7), y0 = +cy.slice(0, 4), m1 = Object.keys(P).find(m => !P[m].exact), near = v => Math.max(0, Math.round(v / 10) * 10), W = { ...SPLIT, TT: [['TT-Sales 1', .35], ['TT-Sales 2', .25], ['TT-Sales 3', .2], ['TT-Sales 4', .12], ['TT-Sales 5', .08]] }; delete W.KOL;
    for (const y of [y0, y0 + 1]) {
      const L = {}, put = (shop, pool, k, m, v) => { if (v > 0) ((L[addShop(st, shop, pool).id] ||= { in: {} }).in[k] ||= Array(12).fill(0))[m] = v; };
      for (const m of M12) { const mo = ymOf(y, m), src = P[mo] || P[m1], f = P[mo] ? 1 : .92 + ((m * 7) % 5) * .05; if (src.exact) { for (const k in src.exact) for (const p in src.exact[k]) if (p === 'TT') R.share(src.exact[k][p], W.TT.map(x => x[1])).forEach((v, i) => put(W.TT[i][0], 'TT', k, m, v)); else if (p !== 'KOL') put(p, p, k, m, src.exact[k][p]); } else for (const g in W) for (const k in src[g]) for (const [s, w] of W[g]) put(s, g === 'TT' ? 'TT' : s, k, m, near(src[g][k] * f * w)); ['91001', '91006', '91013'].forEach((k, i) => put('Export', 'Export', k, m, 60 + i * 40)); put('Chayamiss', 'Chayamiss', NPD + 'สินค้าตัวอย่าง Serum ใหม่', m, 120); put('Chayamiss', 'Chayamiss', NPD + 'สินค้าตัวอย่าง Toner ใหม่', m, 80); }
      /* เป้า Sales Out ของร้านฝากขาย (Multy ยังไม่กรอก) · ส่งพอดี ส่งเกิน และส่งไม่พอ ให้ลองดูแถบเทียบแผน */
      for (const [p, w] of [['7-11', 1.08], ['Eveandboy', 1.35], ['Watsons', 1.12], ['Beautrium', .94], ['Konvy', 1.15]]) { const o = L[p]; if (o) o.out = Object.fromEntries(Object.entries(o.in).map(([k, r]) => [k, r.map(v => near(v / w))]).filter(e => any(e[1]))); }
      const t = now() - 30 * 864e5, had = hadOf(st, L), P1 = { y, n: 0, by: 'Admin Officer', ok: 'Sales Director', no: '', note: 'แผนตัวอย่าง', had }; if (y > y0) { const L0 = structuredClone(L); for (const s in L0) for (const k in L0[s].in) L0[s].in[k] = L0[s].in[k].map(v => Math.round(v * .95)); st.plans.push({ ...P1, v: 1, at: t, z: JSON.stringify(L0) }, { ...P1, v: 2, at: t + 18 * 864e5, lines: L }); } else st.plans.push({ ...P1, v: 1, at: t, lines: L });
      /* ขายจริงของร้านฝากขาย (เฉพาะเมื่อเปิด cfg.actual): ถึงเดือนนี้ · บางช่องยังไม่กรอก บางช่องขายไม่ได้ (0) */
      if (st.cfg.actual && y === y0) for (const p of st.pools) if (saleOf(p) === 'consign') { const T = st.salesOut[p.id] = {}; for (const k in (L[p.id] || {}).in || {}) for (const m of M12) { const i = +k.slice(-2), ym = ymOf(y, m), q = L[p.id].in[k][m]; if (ym > cy || (i + m) % 6 === 0 || (ym === cy && i % 2)) continue; (T[k] ||= {})[ym] = { q: i % 13 === 0 && m % 3 === 0 ? 0 : Math.round(q * (.62 + ((i * 7 + m * 3) % 30) / 100)), by: 'Sales MT Manager', at: Math.min(now(), Date.parse(eom(ym + '-01') + 'T16:00:00+07:00')) }; } }
    } cache = null;
  }
  /** ชุดแก้แผนตัวอย่าง 1 ชุดที่รออนุมัติ: TT-Sales 1 เดือนแรกที่แก้ได้ */
  function samplePend(st) {
    const u = asUser(st, 'Sales TT Manager'), of = openFrom(st), y = +of.slice(0, 4), m = +of.slice(5) - 1, L = linesOf(planNow(st, y)), id = 'tt-sales 1', src = (L[id] || { in: {} }).in, ks = Object.keys(src).filter(k => src[k][m] > 50).slice(0, 3); if (!ks.length) return; const s = newPs(st, u, y);
    ks.forEach((k, i) => { const w = src[k][m], v = Math.round(w * [1.2, 1.6, .8][i] / 10) * 10; s.cells[cid(id, k)] = { v: { [m]: v }, e: {}, cur: { [m]: w } }; }); s.method = 'sys'; s.step = 3; s.status = 'submitted'; s.submittedAt = s.at = Math.max(now() - 9e5, Date.parse(todayISO() + 'T00:00:00+07:00')); mark(s, u, 'ส่งขออนุมัติ', ks.length + ' ช่อง'); s.log[0].at = s.savedAt = s.submittedAt;
  }
  /** ใช้ตอนอัปเกรดรุ่นก่อน v6 เท่านั้น */
  function upPlan(o) {
    if (o.shops) return; Object.assign(o, { shops: [], plans: [], psets: [] }); o.cfg.warn ||= { used: 80, plan: 50 }; for (const r of o.roles) if (r.can.includes('set') && !r.can.includes('plan')) r.can.push('plan'); const by = {}, SY = { id: 'ระบบ' }; let kol = 0;
    for (const mo in o.plan || {}) for (const p in o.plan[mo]) { if (p === 'KOL') { kol += Object.keys(o.plan[mo][p]).length; continue; } if (!Object.values(o.plan[mo][p]).some(v => v > 0)) continue; const y = by[mo.slice(0, 4)] ||= { L: {}, at: 0, by: '' }, i = (o.planInfo || {})[mo] || {}, id = 'old:' + p; if ((i.at || 0) >= y.at) { y.at = i.at || 0; y.by = i.by || ''; } if (!o.shops.some(s => s.id === id)) o.shops.push({ id, name: 'แผนเดิม ' + poolName(o)(p), pool: p, old: true }); const r = (y.L[id] ||= { in: {}, out: {} }).out; for (const k in o.plan[mo][p]) if (o.plan[mo][p][k] > 0) (r[k] ||= Array(12).fill(0))[+mo.slice(5) - 1] = o.plan[mo][p][k]; }
    for (const y in by) o.plans.push({ y: +y, v: 1, n: 0, by: by[y].by || 'ระบบ', ok: 'ยกมาจากระบบเดิม', at: by[y].at || now(), no: '', note: 'แผนเดิมระดับช่องทาง', lines: by[y].L }); if (kol) log(o, SY, 'ไม่ยกแผน KOL มา', kol + ' แถว', '', 'KOL ไม่มีแผนรายเดือน'); delete o.plan; delete o.planInfo; cache = null;
  }

  /* ---------- ตัวเรียกของ mock ---------- */
  const compile = (method, table) => Object.keys(table).map(k => { const names = []; return { method, re: new RegExp('^' + k.replace(/:(\w+)/g, (m, n) => { names.push(n); return '([^/]+)'; }) + '$'), names, h: table[k], fixed: !names.length }; });
  const ROUTES = [...compile('GET', GET), ...compile('POST', POST), ...compile('PUT', PUT), ...compile('DELETE', DEL)].sort((a, b) => b.fixed - a.fixed);
  async function mock(method, path, body) {
    const u = new URL(path, 'http://mock'), q = Object.fromEntries(u.searchParams), hit = ROUTES.find(r => r.method === method && r.re.test(u.pathname)); if (!hit) fail(404, 'ไม่พบเส้น ' + method + ' ' + path);
    const p = {}; session(); if (needTick(await read())) await write(tick); hit.re.exec(u.pathname).slice(1).forEach((v, i) => { p[hit.names[i]] = decodeURIComponent(v); }); const b = body ? JSON.parse(JSON.stringify(body)) : {}, fn = hit.h.fn || hit.h, out = method === 'GET' || (typeof hit.h.read === 'function' ? hit.h.read(b) : hit.h.read) ? (st => fn(st, userOf(st), q, b, p))(await read()) : await write(st => { const r = fn(st, userOf(st), q, b, p); if (/^\/(settings|products|sync|imports|criteria)|^\/(alloc|plan)-sets\/[^/]+\/(submit|approve|return)$/.test(u.pathname)) st.dv++; return r; }, hit.h.light);
    return JSON.parse(JSON.stringify(out));   // หน้าจอได้สำเนาเหมือนได้จาก Server แก้ข้อมูลกลางไม่ได้
  }

  const call = MODE === 'live' ? live : mock;
  root.api = { mode: MODE, ApiError, call, get: p => call('GET', p), post: (p, b) => call('POST', p, b || {}), put: (p, b) => call('PUT', p, b || {}), del: p => call('DELETE', p),
    qs: o => '?' + new URLSearchParams(Object.entries(o).filter(x => x[1] != null && x[1] !== '')).toString(),
    /* เฉพาะโหมดจำลอง */
    setUser: id => { userId = id; try { sessionStorage.setItem('quota-live:user', id); } catch (e) { /* โหมดส่วนตัว */ } }, reset: async cf => { session(); await read(); const s = seed(cf); s.rev = (mem ? mem.rev : 0) + 1; mem = s; cache = null; wait.clear(); await save(s); },
    setToday: async d => { testDay = d || ''; try { testDay ? sessionStorage.setItem('quota-live:today', testDay) : sessionStorage.removeItem('quota-live:today'); } catch (e) { /* โหมดส่วนตัว */ } cache = null; if (d && mem) await write(tick); },
    cases: root.QLPortal ? root.QLPortal.CASES : [], setPortal: k => write(st => { st.portal = k; st.syncAt = {}; return runSync(st, userOf(st), {}); }),
    _state: read, _write: write, _put: async st => { await read(); mem = null; cache = null; await save(st); } };
})(window);
