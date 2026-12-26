/* api.js — จุดเดียวที่อ่าน / เขียนข้อมูลของหน้า การจัดการ Quota (v1.11.41)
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
    const form = body instanceof FormData, r = await fetch((cfg.api || '/api') + path, { method, credentials: 'include', headers: body && !form ? { 'Content-Type': 'application/json' } : {}, body: form ? body : body ? JSON.stringify(body) : undefined });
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
     group = กลุ่มที่ย่อคอลัมน์ได้ · seq = ลำดับที่แสดง · tier = Tier 1–10 ที่ได้ของก่อนหลัง (คนละเรื่องกัน) · brand = ใช้ได้เฉพาะ SKU ที่ตั้ง Quota เฉพาะช่องทาง ไว้ที่ก้อนนี้ (ค่าเริ่มต้น SKU ขึ้นต้น CYM = Chayamiss) */
  const POOLS = [['7-11', '7-11', 'MT', 'consign', 1], ['CJ', 'CJ', 'MT', 'credit', 1], ['Eveandboy', 'Eveandboy', 'MT', 'consign'], ['Watsons', 'Watsons', 'MT', 'consign'], ['Beautrium', 'Beautrium', 'MT', 'consign'], ['Multy', 'Multy', 'MT', 'consign'], ['Konvy', 'Konvy', 'MT', 'consign'], ['Lotus', 'Lotus', 'MT', 'credit'], ['Tsuruha', 'Tsuruha', 'MT', 'credit'], ['DIY', 'MR.DIY', 'MT', 'credit'], ['Big C', 'Big C', 'MT', 'credit'],
    ['TT', 'TT', 'TT'], ['Shopee', 'Shopee', 'ECOM'], ['Lazada', 'Lazada', 'ECOM'], ['TikTok', 'TikTok', 'ECOM'], ['Website', 'Website', 'ECOM'], ['LINE', 'LINE', 'ECOM'], ['KOL', 'KOL', 'KOL'], ['Export', 'Export', 'Export'], ['Chayamiss', 'Chayamiss', 'Chayamiss', , 0, 1]].map((x, i) => ({ id: x[0], name: x[1], group: x[2], seq: i + 1, tier: R.tierDef({ id: x[0], group: x[2] }), lock: !!x[4], ...(x[5] ? { brand: true } : {}), ...(x[2] === 'MT' ? { sale: x[3] } : {}) })), BRAND = [[/^CYM/i, 'Chayamiss']], SALE8 = ['Konvy', 'Lotus', 'Tsuruha', 'DIY', 'Big C'];   // SALE8 = ร้านที่เพิ่งรู้แบบขายใน v1.11.30 ข้อมูลเดิมเริ่มใช้วันที่ 1 เดือนถัดไป
  /* ช่องทางของเกณฑ์อายุสินค้า ผูก 1 ต่อ 1 กับช่องทาง Quota (Tofu ยังไม่มี Quota) */
  const chanOf = p => ({ id: p.id === '7-11' ? '7-Eleven' : p.id, name: { '7-11': '7-Eleven', KOL: 'KOL & Affiliate' }[p.id] || p.name, pool: p.id, own711: p.id === '7-11' }), CHANNELS = [...POOLS.map(chanOf), { id: 'Tofu', name: 'Tofu', pool: null, own711: false }];
  const ALL = POOLS.map(p => p.id), inG = g => POOLS.filter(p => p.group === g).map(p => p.id), MTP = inG('MT'), ECP = inG('ECOM');
  /* สิทธิ์: set สร้างชุด · approve อนุมัติ · lock ปรับก้อน 🔒 · crit แก้เกณฑ์ · stock / usage นำเข้า · zones · alias · map แก้ข้อมูลลูกค้าและช่องทาง · note รับแจ้งเมื่อก้อนของตัวเองถูกแก้ · plan แก้แผน Sales Planning (เฉพาะช่องทางตัวเอง) · admin ตั้งสิทธิ์และ Tier */
  const RIGHTS = ['set', 'approve', 'lock', 'crit', 'stock', 'usage', 'zones', 'alias', 'map', 'note', 'plan', 'admin'];
  const ROLES = [['Dev', 'Root Admin', ALL, 'set crit stock usage zones alias map admin'], ['CEO Office', 'CEO', ALL, 'approve'], ['CEO Office', 'Sales Director', ALL, 'set approve lock crit'], ['Account', 'Account', ALL, 'usage map'], ['Account', 'Account Manager', ALL, 'usage map'], ['Admin', 'Admin Officer', ALL, 'set crit stock usage zones alias map'],
    ['MT', 'Admin MT', MTP, ''], ['MT', 'KAE MT', MTP, ''], ['MT', 'Sales MT', MTP, ''], ['MT', 'Sales MT Manager', MTP, 'set note'], ['TT', 'Admin TT', ['TT'], ''], ['TT', 'Sales TT', ['TT'], ''], ['TT', 'Sales TT Manager', ['TT'], 'set note'], ['Ecom', 'Admin ECOM', ECP, ''], ['Ecom', 'Sales ECOM', ECP, ''], ['Ecom', 'ECOM Manager', ECP, 'set note'],
    ['KOL', 'KOL', ['KOL'], 'set'], ['Marcom', 'Marcom', ['KOL'], 'set note'], ['Warehouse', 'Warehouse', ALL, 'stock'], ['Warehouse', 'Warehouse Manager', ALL, 'stock zones']]
    .map(x => ({ id: x[1], team: x[0], pools: x[2].slice(), can: (x[3] + (/\bset\b/.test(x[3]) ? ' plan' : '')).split(' ').filter(Boolean) }));
  const BLOCKED = ['AM7', 'CL-', 'DA-', 'DT-', 'EVE', 'EX-', 'IV-', 'TF-', 'TN-'];
  /* ชื่อที่รู้จักของแต่ละช่องทาง = ชื่อเริ่มต้นของกลุ่มลูกค้า ใช้ที่เดียวกันทั้งช่องทางในเอกสาร · คำขึ้นต้นชื่อคู่ค้า · ชื่อชีตในไฟล์แผน · GENERIC = ชื่อรวม บอกร้านไม่ได้ จึงดูจากคู่ค้าแทน ไม่เดา */
  const USAGE_MAP = { '7-11': ['7-11', '7-eleven', '7 eleven', '7eleven', 'เซเว่น'], CJ: ['cj', 'cj more', 'cj express', 'cjexpress'], Eveandboy: ['eveandboy', 'eve and boy'], Watsons: ['watsons', 'watson'], Beautrium: ['beautrium'], Multy: ['multy'], Konvy: ['konvy'], Lotus: ['lotus', "lotus's", 'lotuss'], Tsuruha: ['tsuruha'], DIY: ['diy', 'mr.diy', 'mr diy'], 'Big C': ['big c', 'bigc'], TT: ['tt', 'tt dealer', 'ตัวแทนจำหน่าย'], Shopee: ['shopee'], Lazada: ['lazada'], TikTok: ['tiktok', 'tiktok shop', 'tik tok'], Website: ['website'], LINE: ['line', 'line shopping', 'line myshop'], KOL: ['kol', 'affiliate', 'kol & affiliate', 'marcom'], Export: ['export'], '-': ['other', 'tofu'] };
  const GENERIC = { mt: 'MT', 'modern trade': 'MT', ecom: 'ECOM', 'e-commerce': 'ECOM', online: 'ECOM' };
  /* เกณฑ์สมมติ ใช้เมื่อไม่มี local/defaults.js (เช่นบน GitHub Pages) — ไม่ใช่เกณฑ์ในสัญญา */
  const SAMPLE_CRIT = { '7-Eleven': { type: 'days', mode: 'made', value: 300, unit: 'day' }, CJ: { type: 'pct', value: 65 }, Konvy: { type: 'pct', value: 50 }, Lotus: { type: 'pct', value: 50 }, Watsons: { type: 'pct', value: 50 }, Beautrium: { type: 'pct', value: 50 }, Eveandboy: { type: 'days', mode: 'left', value: 300, unit: 'day' }, Tsuruha: { type: 'days', mode: 'left', value: 300, unit: 'day' }, Tofu: { type: 'days', mode: 'left', value: 300, unit: 'day' }, TT: { type: 'days', mode: 'left', value: 400, unit: 'day' }, Ecom: { type: 'days', mode: 'left', value: 120, unit: 'day' }, KOL: { type: 'none' }, Multy: { type: 'wait' }, DIY: { type: 'wait' }, Export: { type: 'wait' }, Chayamiss: { type: 'wait' } };
  const critFor = (cr, id) => ({ ...(cr[id] || (ECP.includes(id) && cr.Ecom) || { type: 'wait' }) });
  /** ตัวอย่างหลายเงื่อนไข (สมมติ): CJ มีข้อสำรองและข้อที่ปิด · Watsons มีข้อที่ปิด */
  const SAMPLE_MORE = { CJ: [{ type: 'days', mode: 'left', value: 1.5, unit: 'year', on: true }, { type: 'pct', value: 70, on: false }], Watsons: [{ type: 'days', mode: 'left', value: 1, unit: 'year', on: false }] };
  const critSeed = (loc, cr, id) => { const c = critFor(cr, id); return c.type === 'wait' ? [] : [{ ...c, on: true }, ...(!loc && SAMPLE_MORE[id] || []).map(x => ({ ...x }))]; };
  const VER = 15, AHEAD = 30, LOCKM = 3, YEARS = 2;   // AHEAD = จัดสรรล่วงหน้าได้กี่วัน · LOCKM = แผน Sales In กี่เดือนข้างหน้าที่ยอดรวมต่อ SKU ห้ามเพิ่ม (cfg.plan.lock)
  const KINDS = ['Lip Tint', 'Cushion', 'Eyeliner', 'Blush', 'Brow Pencil', 'Setting Powder'], NOSER = [11, 23];   // Series ของข้อมูลตัวอย่าง: 6 กลุ่ม · เว้นว่าง 2 SKU
  const sampleSeries = () => Object.fromEntries(Array.from({ length: 30 }, (x, i) => [String(91001 + i), { s: NOSER.includes(i) ? '' : KINDS[i % 6], sub: '' }]));

  /** ข้อมูลสินค้าตัวอย่าง (สมมติ): Sub Series · Nick Name · ราคา · รูป บางตัวเว้นว่าง · 91031–91032 = สินค้าใหม่จาก TRCLOUD ยังไม่มี Stock · 919xx = เลิกขาย เห็นเมื่อติ๊ก แสดงทุก SKU */
  const SUBS = [['Lip Tint 3.5g', 'Lip Tint Mini'], ['Cushion 15g', 'Cushion 6g'], ['Eyeliner Pen'], ['Blush Stick', 'Blush Cushion'], ['Brow Pencil 0.1g'], ['Setting Powder 8g']], PRICE = [199, 459, 259, 329, 189, 390];
  function sampleProd(st, asOf) {
    const y = +todayISO().slice(0, 4), by = 'Admin Officer', at = Date.parse(y + '-01-01T09:00:00+07:00'), no2 = i => String(i).padStart(2, '0');
    for (let i = 0; i < 30; i++) { const sku = String(91001 + i), k = i % 6, no = Math.floor(i / 6) + 1, m = pmSet(st, sku); if (st.series[sku].s) st.series[sku].sub = SUBS[k][no % SUBS[k].length]; if (i % 11 !== 9) m.nick = KINDS[k] + ' ' + no2(no); if (i % 9 !== 5) m.price = [{ v: PRICE[k], from: y + '-01-01', by, at }]; if (i % 4 !== 2) m.img = 'demo:' + k; }
    pmSet(st, '91001').price.push({ v: 219, from: y + 1 + '-02-01', by, at: asOf - 864e5 }); Object.assign(pmSet(st, '91001-TESTER'), { nick: 'Lip Tint 01 Tester' }); st.series['91001-TESTER'].sub = SUBS[0][0];
    ['Lip Tint 06', 'Cushion 06'].forEach((x, i) => { st.products[91031 + i] = 'สินค้าตัวอย่าง ' + x; pmSet(st, String(91031 + i)).first = asOf + 6e4; }); for (let i = 1; i < 9; i++) st.products[91900 + i] = 'สินค้าเลิกขายตัวอย่าง ' + i;
    for (const k in st.products) pmSet(st, k).src = 'trcloud'; serBuild(st);
  }
  /** คู่ค้าตัวอย่าง (สมมติทั้งหมด · รายชื่ออยู่ใน portal-mock.js): จัดกลุ่มด้วยกฎเดียวกับ Sync · 2 รายเป็นคู่ค้าใหม่ · ร้าน TT ตั้ง Type เอง 2 ราย */
  function sampleParts(st, asOf) {
    const l = partIn(st, (root.QLPortal || { PARTNERS: [] }).PARTNERS), P = st.partners; putParts(st, l, true); for (const id of ['9899', '9895']) if (P[id]) { P[id].first = asOf + 6e4; delete P[id].filled; } const own = { '9887': ['Beauty Store', 'Wholesale'], '9886': ['Live Streamer'] };
    for (const id in own) if (P[id]) P[id].types = tyIn(st, own[id]); const t = R.dn(todayISO()); for (const [id, d, why] of [['9896', 24, 'ปิดสาขา'], ['9898', 9, 'ย้ายสาขา']]) if (P[id]) P[id].off = { from: R.iso(t - d), why, by: 'ระบบ', at: asOf }; st.partInfo = { id: '', asOf, at: asOf, by: 'ระบบ', src: 'portal', n: l.length, note: 'คู่ค้าใหม่ 2 · รอจัดกลุ่ม 1' };
  }
  /** เอกสารตัวอย่างบอก ID คู่ค้า: Eveandboy 2 สาขา · ลูกค้าทั่วไป ECOM · Pop-up Event = ห้างที่ยังไม่มีกลุ่ม · ช่องทางและจำนวนเท่าเดิม */
  function codeDocs(st) { let e = 0; const id = {}; for (const l of st.usage) { const c = R.normCh(l.ch), k = c === 'eveandboy' ? (id[l.doc] ||= ['9899', '9898'][e++ % 2]) : c === 'shopee' || c === 'lazada' ? '9880' : l.ch === 'Pop-up Event' ? '9895' : ''; if (k) l.pc = k; } }
  /** รูปตัวอย่าง วาดเองทั้งหมด */
  const demoPic = k => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="1000" height="1000"><rect width="80" height="80" fill="#fafbfd"/>${k % 2 ? `<circle cx="40" cy="40" r="25" fill="${TINT[k]}"/><circle cx="40" cy="40" r="17" fill="#fff" opacity=".35"/>` : `<rect x="31" y="12" width="18" height="24" rx="4" fill="#cbd5e1"/><rect x="28" y="35" width="24" height="34" rx="5" fill="${TINT[k]}"/>`}</svg>`), TINT = ['#d9667b', '#e2b48c', '#4a5568', '#f0a3a3', '#8a6a55', '#e8d9c5'];

  /** Barcode ของข้อมูลตัวอย่าง = 20000000 + SKU */
  const sampleBar = () => Object.fromEntries(Array.from({ length: 30 }, (x, i) => [String(91001 + i), '20000000' + (91001 + i)]));

  /* สัดส่วนของข้อมูลตัวอย่าง (สมมติ): 6 กลุ่มเดิม → รายช่องทาง */
  const SPLIT = { '7-11': [['7-11', 1]], CJ: [['CJ', 1]], MT: [['Eveandboy', .14], ['Watsons', .2], ['Beautrium', .12], ['Multy', .05], ['Konvy', .16], ['Lotus', .16], ['Tsuruha', .06], ['DIY', .03], ['Big C', .08]], TT: [['TT', 1]], ECOM: [['Shopee', .45], ['Lazada', .18], ['TikTok', .27], ['Website', .04], ['LINE', .06]], KOL: [['KOL', 1]] }, G6 = Object.keys(SPLIT);

  /** cf = ค่าตั้งที่ต่างจากค่าเริ่มต้น (เทสต์ใช้เปิด actual) */
  function seed(cf) {
    const loc = root.QL_LOCAL || null, T = today(), cy = todayISO().slice(0, 7); let s = 20261223; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const asOf = Math.min(now() - 6e4, R.lastRound(now() - 5 * 6e4, R.SYNC) + 2 * 6e4);   // ข้อมูลของรอบล่าสุดที่ผ่านแล้ว
    const st = { v: VER, rev: 1, sample: !loc, pools: POOLS.map(p => 'sale' in p ? { ...p, sale: saleSeed(p, '2026-01-01') } : { ...p }), channels: CHANNELS.map(c => ({ ...c })), roles: ROLES.map(r => ({ ...r, pools: r.pools.slice(), can: r.can.slice() })), cfg: { only711: true, sync: { ...R.SYNC }, warn: { used: 80, plan: 50 }, plan: { lock: LOCKM }, actual: false, salesOut: false, stockTab: false, queue: false, ...cf }, auto: '', products: {}, series: sampleSeries(), seriesInfo: null, serList: [], pm: {}, prodInfo: null, barcode: sampleBar(), only: {}, alias: {}, zones: {}, batches: [], crit: [], split: {}, tierRev: 0, quota: {}, base: {}, snaps: [], notes: [], shops: [], plans: [], salesOut: {}, psets: [], mid: {}, round: {}, tick: '', usage: [], usageInfo: null, groups: [], types: [], partners: {}, partInfo: null, sets: [], audit: [], seq: 1, cond: { Z01: 'ok', Z02: 'ok', Z03: 'ok' }, ...SYNC0() };
    people0(st); for (const z of BLOCKED) st.zones[z] = false; for (const z of ['Z01', 'Z02', 'Z03', ...(loc ? loc.zones : [])]) st.zones[z] = true;
    const um = {}; for (const p in USAGE_MAP) for (const t of USAGE_MAP[p]) um[t] = p; groups0(st, um); sampleParts(st, asOf); toOne(st);
    const cr = loc ? loc.crit : SAMPLE_CRIT; for (const c of CHANNELS) st.crit.push({ id: 'c' + st.seq++, ch: c.id, ver: 1, from: '2026-01-01', conds: critSeed(loc, cr, c.id), contract: '', note: 'ค่าเริ่มต้น', by: 'ระบบ', at: Date.parse('2026-01-01T00:00:00+07:00') });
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
    st.seriesInfo = { at: asOf + 6e4, by: 'ระบบ', file: 'ข้อมูลตัวอย่าง' }; sampleProd(st, asOf); const pn = Object.keys(st.products).length;
    /* 4 รอบก่อนหน้า: ของเดิมค่อย ๆ ลดลง · รอบล่าสุด = ชุดที่ใช้อยู่ */
    const sc = st.cfg.sync, rs = R.rounds(asOf - 3 * 864e5, asOf, sc).slice(-5); rs.forEach((t, k) => { const back = rs.length - 1 - k, l = back ? rows.map((r, i) => [r[0], r[1], r[2], r[3], r[4] + ((i + k) % 3 === 0 && r[3] != null ? Math.round(r[4] * .012 * back) : 0)]) : rows, pt = back ? t + 12e4 : asOf; addRun(st, SYS, { data: 'D3', batch: 'PRD-' + stampOf(pt), asOf: pt, start: pt + 6e4, end: pt + 6e4, rows: back ? pn - 2 : pn, note: back ? '' : 'สินค้าใหม่ 2' }); addRun(st, SYS, { data: 'D8', batch: 'CON-' + stampOf(pt), asOf: pt, start: pt + 6e4, end: pt + 6e4, rows: st.partInfo.n - (back ? 2 : 0), note: back ? '' : st.partInfo.note }); if (!back) Object.assign(st.partInfo, { id: 'CON-' + stampOf(pt), asOf: pt, at: pt + 6e4 }); if (!back) st.prodInfo = { id: 'PRD-' + stampOf(pt), asOf: pt, at: pt + 6e4, by: SYS.id, src: 'portal', n: pn }; useStock(st, SYS, { id: 'WMS-' + stampOf(back ? t + 12e4 : asOf), asOf: back ? t + 12e4 : asOf, at: (back ? t + 12e4 : asOf) + 6e4, src: 'portal', rows: l, names: {}, n: l.length }); });
    /* Quota ตัวอย่าง: จัดสรรแล้ว 3 ครั้ง (22 · 15 · 7 วันก่อน) มีเอกสารใช้ไประหว่างแต่ละครั้ง + ชุดรออนุมัติ 1 ชุด */
    const share = [.08, .07, .2, .12, .16, .04], near = v => Math.max(0, Math.round(v / 10) * 10), q0 = {}, g0 = {}, pickQ = (f, on) => { const o = {}; for (const [k, , i] of items) if (q0[k] && on(i)) { o[k] = {}; for (const p in q0[k]) o[k][p] = near(q0[k][p] * f(i)); } return o; };
    for (const [k, tot, i] of items) if (i !== 17 && i !== 26) { g0[k] = {}; q0[k] = {}; G6.forEach((g, j) => { g0[k][g] = near(tot * share[j] * (i % 7 === 5 ? 2.1 : .7 + rnd() * .6)); for (const [p, w] of SPLIT[g]) q0[k][p] = near(g0[k][g] * w); }); }
    const PL = {}; for (let m = 1; m <= 3; m++) { const P = PL[R.addMonth(cy, m)] = {}; for (const g of G6) if (g !== 'KOL') { P[g] = {}; for (const [k, tot, i] of items) if (i % 10 !== 4) P[g][k] = g0[k] ? near(g0[k][g] * (i % 7 === 5 ? .48 : i % 8 === 1 ? 1.35 : .95 + rnd() * .1)) : near(tot * .03); } } PL[cy] = { exact: {} }; { const v = pickQ(i => .9 + (i % 4) * .1, () => true); items.forEach(([k, , i]) => { if (v[k]) PL[cy].exact[k] = i % 6 === 4 ? Object.fromEntries(Object.entries(v[k]).map(e => [e[0], near(e[1] * 1.2)])) : v[k]; }); } samplePlan(st, PL);
    const names = { '7-11': ['7-11'], CJ: ['CJ'], MT: ['Konvy', 'Lotus', 'Watsons', 'Eveandboy'], TT: ['TT'], ECOM: ['Shopee', 'Lazada', 'TikTok Shop'], KOL: ['Affiliate'] }; let n = 0;
    const docs = (a, b) => { for (let j = 0; j < 20; j++) { n++; const g = G6[ri(0, 5)], c0 = names[g][ri(0, names[g].length - 1)], p = um[R.normCh(c0)], con = saleOf(st.pools.find(x => x.id === p)) === 'consign', pn = n === 31 ? 'WATSONS_สาขาตัวอย่าง' : '', ch = n === 23 ? 'Pop-up Event' : n === 31 ? 'MT' : n === 47 ? 'Ecom' : c0, t0 = n % 9 === 0 ? 'SO' : n % 13 === 0 ? 'CN' : n % 5 === 0 ? 'TS' : 'IV', type = n === 31 ? 'SO' : con && t0 === 'IV' ? (n % 2 ? 'SO' : 'ST') : t0, day = R.iso(ri(a, b)), doc = type + day.slice(2, 7).replace('-', '') + String(n).padStart(4, '0');
      for (let l = 1, L = ri(1, 3); l <= L; l++) { const k = items[ri(0, 29)][0], q = Math.max(5, Math.round(((q0[k] || {})[p] || 100) * (.05 + rnd() * .2))); st.usage.push({ doc, line: l, date: day, type, ch, sku: k, qty: q, status: n % 17 === 0 ? 'ยกเลิก' : t0 === 'SO' ? 'รอส่ง' : 'สำเร็จ', ref: '', ...(pn ? { pn } : {}) }); } } };
    const clock = (ms, fn) => { clockAt = ms; cache = null; try { return fn(); } finally { clockAt = 0; cache = null; } }, tm = (d, h) => Date.parse(R.iso(d) + 'T' + h + ':00+07:00');
    const send = (ms, by, vals, kind) => clock(ms, () => { const u = asUser(st, by), x = newSet(st, u, todayISO(), kind); if (kind === 'month') Object.assign(x, { month: todayISO().slice(0, 7), scope: ALL.slice(), n: Object.keys(vals).length }); for (const k in vals) x.lines[k] = { nw: { ...vals[k] }, ed: {} }; x.method = 'sys'; x.step = LASTS(x); x.status = 'submitted'; x.submittedAt = now(); signAll(st, x); mark(x, u, 'ส่งขออนุมัติ', Object.keys(vals).length + ' SKU'); return x; });
    const give = (d, vals, kind) => { const mo = R.iso(d).slice(0, 7); if (st.auto && st.auto < mo) clock(tm(R.dn(mo + '-01'), '00:00'), () => autoMonth(st)); st.auto = mo; const x = send(tm(d, '09:40'), 'Admin Officer', vals, kind); clock(tm(d, '10:15'), () => approveNow(st, x, asUser(st, 'Sales Director'))); };
    give(T - 22, pickQ(i => .9 + (i % 4) * .1, () => true), 'month'); docs(T - 21, T - 16); give(T - 15, pickQ(() => 1.1, i => i % 3 === 0)); docs(T - 14, T - 8); give(T - 7, pickQ(() => 1, () => true)); docs(T - 6, T - 1); st.notes = [];
    /* 3 ช่องใช้ไปถึงเส้นเตือน ให้ลอง ปรับจากปัจจุบัน */
    for (const [i, p, ch, f] of [[4, 'TT', 'TT', .94], [11, 'Shopee', 'Shopee', .88], [20, 'Lotus', 'Lotus', .83]]) { cache = null; const k = items[i][0], x = quotaOf(st, p, k), l = st.usage.find(y => y.type === 'IV' && y.status === 'สำเร็จ' && y.date >= R.iso(T - 6) && !y.hot), q = Math.round(x.app * f) - x.used; if (l && q > 0) Object.assign(l, { ch, sku: k, qty: q, hot: 1 }); } for (const l of st.usage) delete l.hot; codeDocs(st); cache = null;
    { const u = st.usage, a = Math.min(now() - 3e4, asOf + 18e4); st.usage = []; useUsage(st, SYS, { id: 'TRC-' + stampOf(a), asOf: a, at: a + 3e4, src: 'portal', lines: u, note: 'เอกสารตัวอย่าง 60 ใบ' }); st.usagePrev = null; }
    if (st.auto < cy) clock(tm(R.dn(cy + '-01'), '00:00'), () => autoMonth(st)); st.auto = cy; st.notes = []; cache = null;
    send(Math.min(tm(T, '09:20'), now() - 36e5), 'Sales MT Manager', Object.fromEntries([2, 9, 16].map(i => { const q = q0[items[i][0]]; return [items[i][0], { Watsons: near(q.Watsons * .7), Konvy: near(q.Konvy * 1.3) + 10 }]; })));
    samplePend(st); st.last = lastOf(st); st.tick = slot(st);
    { const p = st.users.find(x => x.id === 'E9007'), t = todayISO(); p.tmp = { role: 'Sales MT Manager', from: t, to: R.iso(T + 38), on: 1 }; const x = { id: 'E9022', name: 'รัตน์ ตัวอย่าง', mail: 'user22@example.com', role: 'Sales TT', status: 'off', last: now() - 9 * 864e5, tmp: null, rev: 1 }; st.users.splice(21, 0, x); clock(Math.min(now(), tm(T, '08:30')), () => { const u = asUser(st, 'Root Admin'); log(st, u, 'ระงับ', x.id, 'ใช้งาน', 'ระงับ'); log(st, u, 'มอบหมายแทน', p.id, '', tmpText(p.tmp)); log(st, SYS, 'เริ่มแทน', p.id, '', p.tmp.role + ' ถึง ' + dText(p.tmp.to, 1)); }); }
    toPeople(st); cache = null; return st;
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
    takeSnap(o, { id: 'open', asOf: t, by: 'ระบบ' }, today(), now()); log(o, SYS, 'แปลงข้อมูล', 'จัดสรร ณ วันที่', 'รอบเดือน', 'คงเหลือเท่าเดิม'); cache = null; return o;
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
    cache = null; const U = model(o).U.used, SY = SYS;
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
    for (const s of o.psets) { const c = {}, L = linesOf(planNow(o, s.y)); let n = 0; for (const id in s.cells) { const x = uncid(id), sh = to[x.shop]; if (sh && (x.t === 'in' || (oneIn(sh, false) && !(o.planOut[s.y] || {})[sh]))) c[cid(sh, x.key)] = s.cells[id]; else n++; } s.cells = c; s.exp = null; if (s.imp) s.imp = null; if (n) s.log.push({ at: now(), by: 'ระบบ', act: 'ปรับตาม v1.11.29', note: 'ตัด Sales Out ' + n + ' แถวออกจากร่าง', pools: null }); if (!Object.keys(c).length && s.status === 'submitted') s.status = 'discarded'; }
  }
  /** ยอดรวมของกลุ่มเท่าเดิมทุก SKU: อนุมัติ = แบ่งตามแผน · ใช้ไป = ลงร้านตามเอกสาร (บอกร้านไม่ได้ = รอจับคู่) · ร่างและชุดรออนุมัติ = แบ่งสัดส่วนเดียวกันแล้วให้ผู้สร้างตรวจ · ชุดที่มีผลแล้ว = เก็บที่ระดับกลุ่มตามเดิม
      แบบขายเริ่มใช้วันที่ 1 เดือนหน้า ยอดใช้ไปของเดือนนี้จึงไม่ขยับ */
  function up7(o) {
    cache = null; const SY = SYS, t = todayISO(), cy = t.slice(0, 7), next = R.addMonth(cy, 1) + '-01', U0 = model(o).U.used, was = { quota: o.quota, base: o.base, mid: o.mid || {}, round: o.round || {}, map: o.usageMap }, lk = Object.fromEntries(o.pools.map(p => [p.id, p.lock])), def = {};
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
      if (s.scope) s.scope = wide(s.scope); if (s.planPools) s.planPools = wide(s.planPools); if (s.status === 'draft') { s.exp = s.imp = null; if (hit.length) { s.wide = hit.length; s.step = Math.min(s.step, 3); mark(s, SY, 'ปรับตาม v1.11.29', hit.length + ' SKU · ' + why); } } else if (s.status === 'submitted' && hit.length) { giveBack(s, SY, hit.map(sku => ({ sku, reason: why }))); s.wide = hit.length; }
    }
    for (const n of o.notes) n.pools = wide(n.pools || []); cache = null; packSnaps(o); sweepPs(o); log(o, SY, 'แยก Quota รายช่องทาง', 'MT อื่น ๆ · ECOM', '8 ช่องทาง', '20 ช่องทาง · ยอดรวมของกลุ่มเท่าเดิม'); cache = null; return o;
  }

  /* ---------- v7 → v8 (v1.11.30): แบบขาย MT ครบ 11 ร้าน · planOut → เป้า Sales Out ในแผน ---------- */
  /** ร้านที่ยังไม่ระบุแบบขายได้ค่าตามตาราง เริ่มวันที่ 1 เดือนถัดไป (ยอดใช้ไปและ Quota เดือนนี้จึงไม่ขยับ) ร้านที่คนตั้งไว้แล้วไม่แตะ
      planOut (แผนขายจากไฟล์): ร้านฝากขาย → out ของแผนรุ่นล่าสุดในปีนั้น ปีที่ยังไม่มีแผน = รุ่น 1 ที่มีแต่เป้า (had ว่าง = ยังไม่เคยมี Sales In)
      ร้านอื่น → ไม่ย้าย และไม่แปลงเป็น Sales In เพราะจะเป็น Quota โดยไม่ผ่านอนุมัติ · จดใน Audit และขึ้นเตือนที่หน้าแผนให้นำเข้าไฟล์ใหม่ (redo) */
  function up8(o) {
    cache = null; const SY = SYS, next = R.addMonth(todayISO().slice(0, 7), 1) + '-01'; o.v = 8; o.cfg.actual ??= false; o.salesOut ||= {}; o.redo = [];
    for (const p of o.pools) if (SALE8.includes(p.id) && p.group === 'MT' && !(p.sale || []).length) { p.sale = [{ from: next, sale: POOLS.find(x => x.id === p.id).sale, by: 'ระบบ', at: now() }]; log(o, SY, 'ตั้งแบบขาย', p.name, 'ยังไม่ระบุ', saleOf(p) + ' ตั้งแต่ ' + next); }
    for (const y of Object.keys(o.planOut || {})) for (const id in o.planOut[y]) {
      const r = Object.fromEntries(Object.entries(o.planOut[y][id]).filter(e => any(e[1]))), q = Object.values(r).reduce((a, v) => a + sum12(v), 0), s = o.shops.find(x => x.id === id), p = o.pools.find(x => x.id === (s ? s.pool : id)), nm = s ? s.name : p ? p.name : id; if (!q) continue;
      if (p && saleOf(p) === 'consign') { let P = planNow(o, +y); if (!P) o.plans.push(P = { y: +y, v: 1, vi: 0, n: 0, by: 'ระบบ', ok: 'ยกมาจากรุ่นก่อน', at: now(), no: '', note: 'เป้า Sales Out จากไฟล์เดิม', had: [], lines: {} }); const L = P.lines ||= JSON.parse(P.z); delete P.z; const D = L[addShop(o, p.name, p.id).id] ||= { in: {} }; D.out = { ...D.out, ...r }; log(o, SY, 'ย้ายเป็นเป้า Sales Out', nm + ' ปี ' + y, '', R.fmt(q) + ' ชิ้น · แผน v' + P.v); }
      else { log(o, SY, 'ไม่ย้าย Sales Out เดิม', nm + ' ปี ' + y, R.fmt(q) + ' ชิ้น', 'ใช้ Sales In เท่านั้น · นำเข้าไฟล์ Sales Planning ใหม่ถ้าต้องการใช้เป็นแผน'); if (p) o.redo.push({ y: +y, pool: p.id, name: nm }); }
    }
    delete o.planOut; cache = null; return o;
  }

  /* ---------- v8 → v9 (v1.11.31): รายการ Series กลาง · Nick Name / ราคา / รูป / rev ต่อ SKU · รายการสินค้าจาก TRCLOUD ---------- */
  /** ค่าของทุก SKU เท่าเดิม รายการกลางสร้างจากชื่อที่มีอยู่ตรงตัว (สะกดต่างกัน = คนละรายการ ไม่รวมให้) · ยังไม่มีรายการจาก TRCLOUD (prodInfo ว่าง) = Sync ครั้งแรกไม่ขึ้นสินค้าใหม่ */
  function up9(o) { cache = null; o.v = 9; o.pm = {}; o.prodInfo = null; for (const k in o.series) o.series[k].sub ||= ''; serBuild(o); log(o, SYS, 'แปลงข้อมูล', 'รายการ Series กลาง', '', o.serList.length + ' Series · ค่าของทุก SKU เท่าเดิม'); return o; }

  /* ---------- v9 → v10 (v1.11.32): ชื่อที่จับคู่ไว้ → กลุ่มลูกค้า · คู่ค้า · Type ---------- */
  /** 1 ช่องทาง Quota = 1 กลุ่มเริ่มต้น ชื่อที่จับคู่ไว้ทุกชื่อและแบบขายย้ายตาม · Quota ใช้ไป คงเหลือ เท่าเดิม ยกเว้นเอกสารของรอบนี้ที่เคยพักรอจับคู่และตอนนี้อ่านชื่อคู่ค้าได้
      ชื่อคนในเอกสารของลูกค้าทั่วไป ECOM ถูกลบ · รายชื่อคู่ค้ามาตอน Sync ครั้งแรก (โหมดจำลอง Sync ให้ทันที) */
  function up10(o) {
    cache = null; const n = Object.keys(o.usageMap).length, was = model(o).U.parked.length; remap(o, () => { o.v = 10; o.partners = {}; o.partInfo = null; groups0(o, o.usageMap); delete o.usageMap; noNames(o, o.usage); });
    if (o.usagePrev) o.usagePrev.lines = JSON.stringify(noNames(o, JSON.parse(o.usagePrev.lines))); if (o.hold.D6) { const x = JSON.parse(o.hold.D6.x); noNames(o, x.lines); o.hold.D6.x = JSON.stringify(x); }
    o.due.D8 = { at: now(), n: 0, round: R.lastRound(now(), o.cfg.sync) }; const left = model(o).U.parked.length; log(o, SYS, 'แปลงข้อมูล', 'กลุ่มลูกค้า', n + ' ชื่อที่จับคู่ไว้', o.groups.length + ' กลุ่ม' + (left < was ? ' · เอกสารที่เคยรอจับคู่ อ่านได้เพิ่ม ' + (was - left) + ' บรรทัด' : '')); cache = null; return o;
  }

  /* ---------- v10 → v11 (v1.11.33): ผู้ใช้ = Role → คน ---------- */
  /** คนสมมติ 1 คนต่อ Role (Admin Officer 2 คน) + 3 บัญชีที่ยังไม่มี Role · คนจริงมาจาก Single Sign-On หรือนำเข้าจาก Excel */
  function people0(o) {
    const N = 'กานต์ ขวัญ คณิน จิรา ชลธี ณัฐ ดาริน ธนา นภา ศศิ บุษบา ปกรณ์ พิม ภูมิ มานะ อรุณ รวี ลลิตา สายฝน วิน เอก'.split(' '), RO = ['Root Admin', 'CEO', 'Sales Director', 'Account', 'Account Manager', 'Admin Officer', 'Admin Officer', 'Admin MT', 'KAE MT', 'Sales MT', 'Sales MT Manager', 'Admin TT', 'Sales TT', 'Sales TT Manager', 'Admin ECOM', 'Sales ECOM', 'ECOM Manager', 'KOL', 'Marcom', 'Warehouse', 'Warehouse Manager'], t = now(), P = (i, name, mail, role, last) => ({ id: 'E9' + String(i).padStart(3, '0'), name: name + ' ตัวอย่าง', mail, role, status: 'on', last, tmp: null, rev: 0 });
    o.users = [...RO.map((r, i) => P(i + 1, N[i], i % 4 === 2 ? '' : `user${i + 1}@example.com`, r, i < 13 ? t - [50, 82, 1017, 1422][i % 4] * MIN : 0)), P(101, 'ศิริ', 'user101@example.com', '', 0), P(102, 'หทัย', '', '', 0), P(103, 'อาทิตย์', 'user103@example.com', '', 0)];
  }
  /** by · ok · decidedBy ที่เป็นชื่อ Role → คนแรกของ Role นั้น (ทุกที่ในข้อมูล) · แจ้งเตือนอ่านแล้วนับรายคน · ประวัติเรียงตามเวลา */
  function toPeople(o) {
    const K = Object.fromEntries(o.roles.map(r => { const p = o.users.find(x => x.role === r.id); return [r.id, p ? keyOf(p, r.id) : r.id]; })), go = v => { if (!v || typeof v !== 'object') return; if (Array.isArray(v)) { if (v.length && (typeof v[0] !== 'object' || Array.isArray(v[0]))) return; for (const x of v) go(x); return; } for (const k in v) { const x = v[k]; if (typeof x === 'string') { if ((k === 'by' || k === 'ok' || k === 'decidedBy') && Object.hasOwn(K, x)) v[k] = K[x]; } else go(x); } };
    for (const k in o) if (!['roles', 'users', 'products', 'quota', 'base', 'usage', 'mid', 'round'].includes(k)) go(o[k]); for (const x of o.notes) x.seen = x.seen && typeof x.seen !== 'object' ? { [pid(K[x.to])]: x.seen } : x.seen || {}; o.audit.sort((a, b) => a.at - b.at).forEach((x, i) => { x.n = i + 1; }); o.an = o.audit.length;
  }
  /** Role 20 ตัว ช่องทาง สิทธิ์ และ Quota เท่าเดิมทุกช่อง */
  function up11(o) { cache = null; o.v = 11; people0(o); for (const r of o.roles) r.rev = 0; toPeople(o); log(o, SYS, 'แปลงข้อมูล', 'ผู้ใช้', o.roles.length + ' Role', 'คนสมมติ ' + o.users.length + ' คน · สิทธิ์เท่าเดิม'); return o; }

  /* ---------- v11 → v12 (v1.11.35): ลำดับได้ของ 20 ช่องทาง → Tier · 1 สัญญาใช้เงื่อนไขเดียวทุก SKU · แบบ ตาม Sales In เหลือ 3 ขั้น ---------- */
  /** Quota ใช้ไป คงเหลือ เท่าเดิมทุกช่อง · เกณฑ์ 2 เงื่อนไข: ข้อเดียวทั้งสัญญา = ข้อที่ใช้อยู่ (ส่งได้เท่าเดิม) · เลือกราย SKU = ข้อที่ส่งได้รวมมากกว่า และลงประวัติว่าส่งได้เปลี่ยนเท่าไร */
  function up12(o) {
    cache = null; o.v = 12; for (const p of o.pools) { p.tier = R.tierDef(p); delete p.order; } o.split = {}; o.tierRev = 0; const ov = o.overrides || [];
    for (const k of o.crit) {
      const all = k.pick === 'all'; delete k.pick; k.use = 'a'; if (!k.b) continue; const one = use => R.evaluate(evCtx(o, [{ ...k, use, from: '1970-01-01', cancelled: null }]), Math.max(today(), R.dn(k.from))), A = one('a'), B = one('b'), ch = k.ch; if (!A.ch[ch] || A.ch[ch].avail == null) continue;
      const t = { a: A.ch[ch].avail, b: B.ch[ch].avail }, pts = []; for (const [sku, r] of A.bySku) { const x = r.ch[ch].ok, y = B.bySku.get(sku).ch[ch].ok; r.lots.forEach((l, i) => { if (x[i] || y[i]) pts.push([l.e, x[i] ? l.q : 0, y[i] ? l.q : 0]); }); } t.rec = R.better(pts, t.a, t.b);
      const own = sku => ov.find(x => x.ch === k.ch && x.crit === k.id && x.sku === sku), m = own('*'); k.use = all && m ? m.use : t.rec; if (all || k.cancelled) continue;
      let was = 0; for (const [sku, r] of A.bySku) { const x = { a: r.ch[ch].avail, b: B.bySku.get(sku).ch[ch].avail }, y = own(sku); was += y ? x[y.use] : Math.max(x.a, x.b); } log(o, SYS, 'แก้เกณฑ์', k.ch + ' v' + k.ver, 'เลือกราย SKU · ส่งได้ ' + R.fmt(was), 'เงื่อนไข ' + (k.use === 'b' ? 2 : 1) + ' ทุก SKU · ส่งได้ ' + R.fmt(t[k.use]));
    }
    delete o.overrides; for (const s of o.sets) { if (typeof s.split === 'number') s.wide = s.split; delete s.split; if (isMon(s)) s.step = s.status !== 'draft' || s.step >= 5 ? 3 : s.step <= 1 ? 1 : 2; if (isMon(s) && s.status === 'draft') { s.method ||= 'sys'; mark(s, SYS, 'ปรับตาม v1.11.35', 'ระบบเกลี่ยตาม Tier ให้ ช่องที่แก้เองคงเดิม'); } }
    log(o, SYS, 'แปลงข้อมูล', 'Tier', 'ลำดับได้ของ ' + o.pools.length + ' ช่องทาง', R.tiersOf(poolsBy(o)).map(([no, l]) => 'Tier ' + no + ' ' + l.map(p => p.name).join(' ')).join(' · ')); cache = null; return o;
  }

  /** v12 → v13 (v1.11.36): ซ่อน Sales Out · แท็บ Stock · คิวรวม ไว้หลังค่าตั้ง · Quota ชุด แผน และเป้าที่มีอยู่ไม่ถูกแตะ */
  function up13(o) { cache = null; o.v = 13; Object.assign(o.cfg, { salesOut: false, stockTab: false, queue: false }); if (o.sample) fillPlan(o); return o; }
  /** v13 → v14 (v1.11.39): เกณฑ์ a · b · use → รายการเงื่อนไขเดียว ข้อที่ใช้อยู่เป็นลำดับ 1 · รอเกณฑ์ = ไม่มีเงื่อนไข · ทุกเวอร์ชันรวมที่รอเริ่มใช้ · ส่งได้เท่าเดิม */
  function up14(o) { cache = null; o.v = 14; for (const k of o.crit) { k.conds = R.condsOf(k); delete k.a; delete k.b; delete k.use; delete k.pick; } cache = null; return o; }
  /** v14 → v15 (v1.11.40): 1 คู่ค้า / กลุ่ม = 1 Type + 1 Sub Type (เดิมหลาย Type → ใช้ตัวแรก ที่เหลืออยู่ในประวัติของรายนั้น · Type เดิมอยู่ครบ Sub Type เริ่มว่าง) · ปิดการจัดกลุ่มอัตโนมัติ ·
      แบบขายของ MT มีค่าเสมอ (ที่ไม่ระบุ นับแบบขายขาดอยู่แล้ว) · Quota ยอดใช้ไป และกลุ่มของคู่ค้าทุกรายไม่เปลี่ยน */
  function up15(o) { cache = null; o.v = 15; toOne(o); log(o, SYS, 'แปลงข้อมูล', 'ข้อมูลลูกค้า', '', '1 Type ต่อราย · คู่ค้าใหม่เข้า รอจัดกลุ่ม'); cache = null; return o; }
  function toOne(o) {
    const nm = id => (o.types.find(t => t.id === id) || { name: '' }).name, one = (x, id, act) => { const l = (x.types || []).filter(nm); delete x.types; if (l.length) x.ty = l[0]; if (l.length > 1) put1(o, SYS, id, [['type', l.map(nm).join(', '), nm(l[0])]], act); };
    o.cfg.autoGroup = false; for (const t of o.types) t.subs ||= []; for (const id in o.partners) one(o.partners[id], id, 'แก้ข้อมูลคู่ค้า');
    for (const p of o.pools) if (p.group === 'MT' && !(p.sale || []).length) p.sale = saleSeed({ sale: 'credit' }, '2026-01-01');
    for (const g of o.groups) { one(g, g.id, 'แก้กลุ่มลูกค้า'); if (g.sys === 'none' && g.name === 'ไม่นับ Quota') g.name = 'ไม่ใช่ลูกค้า'; if (g.ch === 'MT' && !mtPool(o, g)) g.sale = saleSeed({ sale: 'credit' }, '2026-01-01'); }
  }
  /** ข้อมูลตัวอย่างจากรุ่นเก่ามีแผนแค่บางช่องทาง: เติม Sales In ของช่องทางที่ว่างทั้งปีจากแผนตัวอย่างปัจจุบัน · ช่องทางที่มีตัวเลขแล้ว และ Quota ไม่ถูกแตะ */
  function fillPlan(o) {
    const f = seed(); cache = null; for (const y of new Set(o.plans.map(p => p.y))) {
      const P = planNow(o, y), G = planNow(f, y); if (!G) continue; const L = linesOf(P), N = linesOf(G), poolIn = (st, M, p) => st.shops.filter(s => s.pool === p && M[s.id]).some(s => Object.values(M[s.id].in || {}).some(any)), add = [];
      for (const p of o.pools) if (!poolIn(o, L, p.id) && poolIn(f, N, p.id)) { for (const s of f.shops.filter(s => s.pool === p.id && N[s.id])) { const id = addShop(o, s.name, s.pool).id, D = L[id] ||= { in: {} }; D.in = structuredClone(N[s.id].in || {}); if (!D.out && N[s.id].out) D.out = structuredClone(N[s.id].out); } add.push(p.name); }
      if (add.length) { P.had = [...new Set([...(P.had || []), ...hadOf(o, L)])]; log(o, SYS, 'เติมแผนตัวอย่าง', 'ปี ' + y, '', add.join(' · ')); }
    } cache = null;
  }

  /* ================================================================ mock — ที่เก็บ (1 การแก้ = 1 Transaction: สำเร็จทั้งหมด หรือไม่เปลี่ยนเลย) */
  let mem = null, idb = null, memOnly = false;
  const rq = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  async function openDb() { if (idb || memOnly) return; try { const r = indexedDB.open('quota-live', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); idb = await rq(r); } catch (e) { memOnly = true; } }
  async function read() {
    await openDb(); if (memOnly) return mem ||= seed();
    const s = idb.transaction('kv').objectStore('kv'), rev = await rq(s.get('rev')); if (mem && mem.rev === rev) return mem;
    const st = rev ? await rq(idb.transaction('kv').objectStore('kv').get('state')) : null; if (st && st.v === VER) return mem = st;
    if (st) { const old = structuredClone(st), was = st.rev, UP = { 3: up4, 4: up5, 5: up6, 6: up7, 7: up8, 8: up9, 9: up10, 10: up11, 11: up12, 12: up13, 13: up14, 14: up15 }; let x = st.v < 3 ? upgrade(st) : st; while (x.v < VER) x = (x.v === 6 && !x.shops ? up6 : UP[x.v])(x); x.rev++; if (await save(x, old.v < VER ? old : null, was)) return mem = x; return read(); }   // เก็บข้อมูลก่อนแปลงไว้ที่ before-v3 (รุ่นแยกรอบเดือน) · before-v4 · before-v5 · before-v6 · before-v7 · before-v8 · before-v9 · before-v10 · before-v11 · before-v12 · before-v13 · before-v14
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
  /** poolsOf = ตาม Tier (ใช้แบ่ง Lot) · poolsBy = ตามที่แสดงบนจอ */
  const poolsBy = st => st.pools.slice().sort((a, b) => (a.seq || a.order) - (b.seq || b.order)), poolsOf = st => poolsBy(st).sort((a, b) => R.tierOf(a) - R.tierOf(b));
  /** แบบขายของ MT = [{from: เริ่มใช้วันที่, sale:'consign'|'credit', by, at}] · saleAt = ณ วันที่เอกสาร · saleOf = ที่ตั้งไว้ล่าสุด ('' = ยังไม่ระบุ นับแบบกฎเดิม) */
  const saleSeed = (p, from) => p.sale ? [{ from, sale: p.sale, by: 'ระบบ', at: now() }] : [], saleOf = p => p && p.sale && p.sale.length ? p.sale[p.sale.length - 1].sale : '', saleAt = (p, d) => { let v = ''; for (const x of (p && p.sale) || []) if (x.from <= d) v = x.sale; return v; };
  /** ชื่อแบบไม่สนตัวพิมพ์ ช่องว่าง ขีด จุด → ช่องทาง · v10 ขึ้นไปใช้ชื่อของกลุ่มลูกค้า · ก่อนหน้านั้นใช้ usageMap (ตอนอัปเกรด) */
  const nk = R.nk, nameIdx = st => { const o = {}; for (const p of st.pools) o[nk(p.name)] = o[nk(p.id)] = p.id; if (st.groups) { for (const g of st.groups) if (g.pool && g.pool !== '*' && g.pool !== '-') for (const v of [...g.names.map(x => x.n), g.name]) o[nk(v)] ??= g.pool; return o; } for (const k in st.usageMap) if (st.usageMap[k] !== '-' && !(k in GENERIC)) o[nk(k)] = st.usageMap[k]; return o; };
  /** คำหน้าของชื่อคู่ค้าที่ตรงทั้งคำ: ก่อน _ · ทั้งชื่อ · หรือ 1–3 คำแรกที่ยาวพอ */
  const headOf = (ix, s) => { const t = String(s || '').trim(); if (!t) return ''; if (t.includes('_')) return ix[nk(t.split('_')[0])] || ''; if (ix[nk(t)]) return ix[nk(t)]; const w = t.split(/[\s\-.|/()]+/).filter(Boolean); for (let n = Math.min(3, w.length); n; n--) { const k = nk(w.slice(0, n).join('')); if (k.length >= 5 && ix[k]) return ix[k]; } return ''; };
  /** กฎก่อน v1.11.32 ใช้เฉพาะตอนอัปเกรดข้อมูลเก่า */
  function partnerOf(st) { const ix = nameIdx(st), grp = Object.fromEntries(st.pools.map(p => [p.id, p.group])); return l => { const p = headOf(ix, l.pc) || headOf(ix, l.pn), g = GENERIC[R.normCh(l.ch)]; return p && (!g || grp[p] === g) ? p : ''; }; }
  /** ยอดใช้ไปจากเอกสาร ทุกที่ในไฟล์นี้เรียกผ่านตัวนี้ */
  function agg(st, lines, each) { const by = Object.fromEntries(st.pools.map(p => [p.id, p])); return R.usageAgg(lines, st.groups ? Object.create(null) : st.usageMap, st.alias, each || null, brandOf(st), st.v < 7 ? null : { sale: (p, d) => saleAt(by[p], d), who: st.groups ? finder(st).pool : partnerOf(st) }); }
  /* ================================================================ mock — คู่ค้า (1 ID ใน TRCLOUD มักเป็น 1 สาขา) → กลุ่มลูกค้า → ช่องทาง Quota (v1.11.32) */
  /** ช่องทางของกลุ่ม · other = ช่องทาง Quota ที่เคยเพิ่มไว้ในกลุ่ม อื่น ๆ */
  const CHN = { MT: 'MT', TT: 'TT', ECOM: 'ECOM', KOL: 'KOL', Export: 'Export', none: 'ไม่ใช่ลูกค้า', other: 'อื่น ๆ' };
  /** group = {id, name, ch, pool: รหัสช่องทาง Quota | '' ยังไม่เลือก | '*' ตามเอกสาร | '-' ไม่นับ Quota, names:[{n, pre}], ty?: Type, sub?: Sub Type, sale?: แบบขายของกลุ่ม MT ที่ยังไม่มีช่องทาง Quota, sys?: กลุ่มที่กฎ 3–6 ใช้ (ลบไม่ได้)}
      names = ชื่อที่ใช้จับช่องทางในเอกสาร · pre = เป็นคำขึ้นต้นชื่อคู่ค้าด้วย (ชื่อของกลุ่ม MT และคำที่คนเพิ่ม · ชื่อช่องทางเดิมเช่น tt line kol ไม่ใช่)
      partner = {name, org, tt: Type เดิม, dep, g: กลุ่ม, src: 'auto' | 'user' | '', why: กฎข้อที่, disp, br (ไม่มี = อ่านจากชื่อ), ty · sub (ไม่มี = ตามกลุ่ม), first, filled, rev, by, at}
      off = {from: วันที่มีผล, why, by, at} ของคู่ค้าหรือกลุ่ม = ยกเลิกการขาย · ไม่มี = ขายอยู่ (v1.11.36) */
  const TYPE0 = ['Specialty Store', 'Health & Beauty', 'CVS', 'Beauty Store', 'Wholesale', 'Online', 'Export', 'Drugstore', 'Local Modern Trade', 'Live Streamer', 'Department Store'];
  const GTYPE = { '7-11': 'CVS', CJ: 'CVS', Lotus: 'CVS', Eveandboy: 'Specialty Store', Beautrium: 'Specialty Store', Multy: 'Specialty Store', Watsons: 'Health & Beauty', Tsuruha: 'Health & Beauty', Konvy: 'Online', Shopee: 'Online', Lazada: 'Online', TikTok: 'Online', Website: 'Online', LINE: 'Online', Export: 'Export' };
  /** กลุ่มเริ่มต้น: 1 ช่องทาง Quota = 1 กลุ่ม (ยกเว้นช่องทางเฉพาะแบรนด์) + 3 กลุ่มของระบบ · map = ชื่อที่จับคู่ไว้ทั้งหมด ย้ายมาเป็นชื่อของกลุ่ม */
  function groups0(st, map) {
    st.types = TYPE0.map((name, i) => ({ id: 't' + (i + 1), name })); const ty = v => v ? [st.types.find(t => t.name === v).id] : [], of = p => Object.keys(map).filter(k => map[k] === p);
    st.groups = poolsBy(st).filter(p => !p.brand).map(p => { const ch = p.group in CHN ? p.group : 'other', l = of(p.id).map(n => ({ n, pre: ch === 'MT' })); for (const v of [p.name, p.id]) if (!l.some(x => nk(x.n) === nk(v))) l.push({ n: R.normCh(v), pre: ch === 'MT' }); return { id: 'g' + st.seq++, name: p.id === 'TT' ? 'ร้านค้า TT' : p.name, ch, pool: p.id, names: l, types: ty(GTYPE[p.id]), ...(p.id === 'TT' ? { sys: 'tt' } : p.id === 'Export' ? { sys: 'export' } : {}) }; });
    for (const [sys, name, ch, pool, t] of [['ecom', 'ลูกค้าทั่วไป ECOM', 'ECOM', '*', 'Online'], ['vendor', 'ผู้ขาย', 'none', '-'], ['none', 'ไม่นับ Quota', 'none', '-']]) st.groups.push({ id: 'g' + st.seq++, name, ch, pool, sys, names: sys === 'none' ? of('-').map(n => ({ n, pre: false })) : [], types: ty(t) });
  }
  const groupOf = (st, id) => id ? st.groups.find(g => g.id === id) || null : null, sysG = (st, k) => (st.groups.find(g => g.sys === k) || { id: '' }).id;
  /** ชื่อนี้เป็นของกลุ่มไหน (ชื่อกลุ่มหรือชื่อที่ใช้จับ · ไม่สนตัวพิมพ์ ช่องว่าง ขีด) */
  const ownerOf = (st, name) => { const k = nk(name); return k ? st.groups.find(g => nk(g.name) === k || g.names.some(x => nk(x.n) === k)) || null : null; };
  /** หาช่องทางของเอกสาร (ต่อจาก SKU เฉพาะช่องทาง): ช่องทางในเอกสารตรงกับชื่อของกลุ่ม → partner_code = ID คู่ค้า → ชื่อคู่ค้าขึ้นต้นด้วยคำของกลุ่ม → พักไว้ ('')
      ช่องทางที่เป็นชื่อรวม (mt · ecom) ใช้กลุ่มจากคู่ค้าได้เฉพาะเมื่ออยู่ช่องทางเดียวกัน */
  function finder(st) {
    const by = Object.fromEntries(st.groups.map(g => [g.id, g])), ex = {}, nx = {}, wh = {}, word = R.namer(st.groups); for (const g of st.groups) for (const x of g.names) { ex[R.normCh(x.n)] ??= g; nx[nk(x.n)] ??= g; } for (const g of st.groups) nx[nk(g.name)] ??= g; for (const k in nx) if (nx[k].pool !== '-' && nx[k].pool !== '*') wh[k] = nx[k];
    const docG = l => { const c = R.normCh(l.ch); return !c || c in GENERIC ? null : ex[c] || nx[nk(c)] || null; }, byName = s => by[word(s)] || headOf(wh, s) || null, fit = (l, g) => { const c = GENERIC[R.normCh(l.ch)]; return g && (!c || g.ch === c) ? g : null; };
    const find = l => { const d = docG(l); if (d && d.pool !== '*') return d; const p = l.pc && st.partners[l.pc]; return fit(l, p && by[p.g]) || fit(l, byName(l.pc)) || fit(l, byName(l.pn)) || (p && !p.g ? fit(l, by[word(p.name)]) : null); };   // ตัวสุดท้าย = สาขาใหม่ที่ยังรอจัดกลุ่ม เอกสารมีแค่ ID
    return { group: find, pool: l => { const g = find(l); return g && g.pool !== '*' ? g.pool : ''; },
      /** ลูกค้าทั่วไปของ ECOM: ชื่อในเอกสารคือชื่อคน ไม่เก็บ */
      person: l => { const p = l.pc && st.partners[l.pc]; if (p && p.g) return by[p.g].sys === 'ecom'; const d = docG(l); return (GENERIC[R.normCh(l.ch)] === 'ECOM' || (!!d && d.ch === 'ECOM')) && !byName(l.pn); } };
  }
  /** ตัดชื่อคนออกจากบรรทัดเอกสารก่อนเก็บ */
  const noNames = (st, lines) => { if (lines.some(l => l.pn)) { const F = finder(st); for (const l of lines) if (l.pn && F.person(l)) delete l.pn; } return lines; };
  /** แต่ละบรรทัดหักช่องทางไหน กี่ชิ้น ตอนนี้ */
  const useMap = st => { const m = new Map(); agg(st, st.usage, (d, p, k, q, l) => m.set(l, [p, k, q, d])); return m; };
  /** ทำ fn (แก้กลุ่ม คู่ค้า หรือชื่อ) แล้วคืนผลกับ Quota: effect = [{pool, lines, qty}] + = หักเพิ่ม · − = คืน
      นับเฉพาะเอกสารในรอบที่ใช้อยู่ · เอกสารของรอบก่อนย้ายช่องทางได้ แต่ไม่ทำให้คงเหลือวันนี้เปลี่ยน (ปรับยอดตั้งต้นตาม) */
  function remap(st, fn) {
    const b = useMap(st), out = fn(), a = useMap(st), E = {}, pre = {}; cache = null;
    const hit = (x, s) => { if (!x) return; const [p, k, q, d] = x, r = roundOf(st, p, k); if (r && d < r.start) { (pre[p] ||= {})[k] = (pre[p][k] || 0) + s * q; return; } const e = E[p] ||= { pool: p, lines: 0, qty: 0 }; e.lines++; e.qty += s * q; };
    for (const l of new Set([...b.keys(), ...a.keys()])) { const x = b.get(l), y = a.get(l); if (x && y && x[0] === y[0] && x[2] === y[2]) continue; hit(x, -1); hit(y, 1); }
    for (const p in pre) for (const k in pre[p]) if (pre[p][k]) for (const o of ['quota', 'base']) { const c = st[o][p] ||= {}; c[k] = (c[k] || 0) + pre[p][k]; } cache = null; return { out, effect: st.pools.filter(p => E[p.id]).map(p => ({ ...E[p.id], name: p.name })) };
  }
  /** ลองทำบนสำเนา: หน้าสรุปกับตอนบันทึกใช้โค้ดเดียวกัน ตัวเลขจึงตรงกัน */
  function trial(st, fn) { const c = cache, x = { ...st, audit: [] }; for (const k of ['groups', 'types', 'partners', 'pools', 'quota', 'base']) x[k] = structuredClone(st[k]); cache = null; try { return fn(x); } finally { cache = c; } }
  /** จัดกลุ่มอัตโนมัติ (Phase 1 ปิดไว้: cfg.autoGroup = false) · ปิดอยู่ = แยกให้เฉพาะผู้ขายและลูกค้าทั่วไป ECOM ที่เหลือเข้า รอจัดกลุ่ม · รายที่มีกลุ่มแล้วไม่ถูกย้าย */
  const autoOn = st => st.cfg.autoGroup !== false, fixG = (st, p) => !!p && (p.src === 'user' || (!autoOn(st) && !!p.g));
  /** ระบบจัดกลุ่มให้คู่ค้า ids · ที่คนจัดแล้วไม่แตะ · ลูกค้าทั่วไป ECOM เก็บแค่ ID → จำนวนที่กลุ่มเปลี่ยน */
  function regroup(st, ids) {
    const P = st.partners, eg = sysG(st, 'ecom'), on = autoOn(st), sep = [eg, sysG(st, 'vendor')], l = ids.filter(id => !fixG(st, P[id])), mv = []; if (l.length) for (const [id, [g, why]] of R.groupPartners(Object.entries(P), st.groups, l)) { if (!on && !sep.includes(g)) continue; const p = P[id]; if (p.g !== g) mv.push([id, p.g, g]); p.g = g; p.src = g ? 'auto' : ''; p.why = why; }
    for (const id of ids) if (eg && P[id].g === eg) bare(P[id]); return mv;
  }
  const bare = p => { p.name = p.org = ''; delete p.disp; delete p.br; };
  /** คำของกลุ่มเปลี่ยน → จัดใหม่เฉพาะรายที่ผลของชื่อเปลี่ยน กับรายที่ยังรอ · ที่คนจัดแล้วไม่เปลี่ยน */
  const reword = st => { if (!autoOn(st)) return []; const w = R.namer(st.groups), P = st.partners; return regroup(st, Object.keys(P).filter(id => { const p = P[id]; if (p.src === 'user') return false; const g = w(p.name); return !p.g || (g ? g !== p.g : p.why === 1); })); };
  /** แถวคู่ค้าจาก Portal / ไฟล์ [{id, name, org, tt, dep}] → ตัดชื่อของลูกค้าทั่วไป ECOM ทิ้งก่อนเก็บลงที่ใดก็ตาม · keep(แถว) = ไฟล์บอกว่าเป็นลูกค้ารายอื่น */
  function slim(st, rows, keep) {
    const P = st.partners, eg = sysG(st, 'ecom'), all = new Map(Object.entries(P)); for (const r of rows) all.set(r.id, { ...r, g: (P[r.id] || { g: '' }).g }); const own = id => fixG(st, P[id]), out = R.groupPartners([...all], st.groups, rows.filter(r => !own(r.id)).map(r => r.id));
    return rows.map(r => eg && !(keep && keep(r)) && (own(r.id) ? P[r.id].g : out.get(r.id)[0]) === eg ? { ...r, name: '', org: '', disp: '' } : r);
  }
  const TRC = ['name', 'org', 'tt', 'dep'];
  /** เก็บรายชื่อคู่ค้า: ใหม่ = เพิ่ม · เดิม = เปลี่ยนเฉพาะข้อมูลจาก TRCLOUD · หายไป = ไม่ลบ · แล้วจัดกลุ่มให้เฉพาะรายใหม่ รายที่ข้อมูลเปลี่ยน และรายที่รออยู่ · first = ชุดแรก ไม่ติดป้าย ใหม่ */
  function putParts(st, rows, first) {
    const P = st.partners, t = now(), ids = [], add = []; let chg = 0; for (const r of rows) { const o = P[r.id], v = Object.fromEntries(TRC.map(k => [k, r[k] || ''])); if (!o) { P[r.id] = { ...v, g: '', src: '', why: 0, first: t, ...(first ? { filled: t } : {}) }; ids.push(r.id); add.push(r.id); } else { const d = TRC.some(k => o[k] !== v[k]); if (d) { Object.assign(o, v); chg++; } if (d || !o.g) ids.push(r.id); } }
    const mv = regroup(st, ids); return { add, chg, mv };
  }
  /** ใหม่ = ยังไม่มีคนเปิดแก้และบันทึก · มีกลุ่มแล้วครบ 30 วัน = ป้ายหายเอง */
  const isNewC = p => !!p.first && !p.filled && !(p.g && now() - p.first > 30 * 864e5);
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
  /** ช่องทางของ SKU นี้ พร้อมเกณฑ์ของวันนั้น · T = {tier, split} ลองค่าอื่นโดยยังไม่บันทึก (ก่อนบันทึก Tier) */
  const poolsAt = (st, ev, k, T) => { const r = ev.bySku.get(k) || null; return poolsFor(st, k).map(p => { const w = availOf(st, ev, r, p.id) == null; return T && T.tier ? { ...p, tier: T.tier[p.id], wait: w } : w ? { ...p, wait: true } : p; }); };
  const checkEv = (st, ev, k, nw, T) => { const pools = poolsAt(st, ev, k, T); return R.checkSku(ev.bySku.get(k) || null, pools, (T && T.rem) || remOf(st, k, pools), nw || {}, (T || st).split); }, checkAt = (st, d, k, nw, T) => checkEv(st, evalDay(st, d), k, nw, T);
  const evCtx = (st, crit) => ({ bySku: model(st).L.bySku, na: (sku, id) => naOf(st, sku, st.pools.find(p => p.id === id) || { id }), pools: poolsOf(st), channels: st.channels, crit: crit || st.crit, only711: st.cfg.only711 });
  function evalDay(st, d) { const m = model(st); if (!m.ev.has(d)) { if (m.ev.size > 8) m.ev.clear(); m.ev.set(d, R.evaluate(evCtx(st), d)); } return m.ev.get(d); }
  /** app = อนุมัติในเดือนนี้ (ตาม Sales In + ปรับจากปัจจุบัน) · mid = ส่วนที่ปรับจากปัจจุบัน · used = ใช้ไปในรอบนี้ · rem = คงเหลือ */
  const quotaOf = (st, pool, sku) => { const x = R.quotaAt(st.quota, model(st).U.used, st.base, pool, sku); x.mid = ((st.mid || {})[pool] || {})[sku] || 0; return x; };
  /** รอบที่ช่องนี้นับอยู่ {start: นับใช้ไปตั้งแต่วันนี้, month: ของเดือนไหน (null = ยกมาจากข้อมูลเดิม), at: จัดสรร ณ} · '*' = ทุก SKU ของก้อน */
  const roundOf = (st, pool, sku) => { const o = (st.round || {})[pool] || {}; return o[sku] || o['*'] || null; }, roundKey = r => !r ? '' : r.month ? 'm' + r.month : 'd' + r.start;
  /** ใช้ไปสะสมของเอกสารที่ลงวันที่ก่อน day (= ใช้ไปสะสม ณ สิ้นวันก่อนหน้า) */
  const usedTo = (st, day) => { const c = model(st).ub ||= {}; return c[day] ||= agg(st, st.usage.filter(l => l.date < day)).used; };
  const rawName = (st, sku) => st.products[sku] || (st.alias[sku] || {}).name || (Object.values(st.alias).find(a => a.sku === sku) || {}).name || (st.series[sku] || {}).name || (st.pnames || {})[sku] || (R.baseSku(sku) !== sku ? rawName(st, R.baseSku(sku)) : sku);
  /** Barcode ของ SKU หลัก (ข้อความ · ซ้ำข้าม SKU ได้) · ไม่มี = เลข 13 หลักหน้าชื่อ · ไม่มีเลย = '' */
  const bcOf = (st, sku) => { const k = (st.alias[sku] || {}).sku || sku; return st.barcode[k] || st.barcode[R.baseSku(k)] || R.barIn(rawName(st, k)); };
  const nameOf = (st, sku) => R.cutBar(rawName(st, sku), bcOf(st, sku));
  /** Series จาก Product Master เท่านั้น ไม่เดาจากชื่อ · รหัส 7-11 ใช้ของ SKU หลัก · ไม่มี = '' (ไม่ระบุ Series) */
  const seriesOf = (st, sku) => { const k = (st.alias[sku] || {}).sku || sku; return (st.series[k] || st.series[R.baseSku(k)] || {}).s || ''; };
  /** ข้อมูลเพิ่มต่อ SKU: {nick, price:[{v, from, by, at}], img: รุ่นของรูป, rev, by, at, src:'trcloud', first: เข้ามาใหม่เมื่อ, filled: เติมข้อมูลแล้วเมื่อ} */
  const pmOf = (st, k) => (st.pm || {})[k] || {}, pmSet = (st, k) => (st.pm ||= {})[k] ||= {}, isNew = m => !!m.first && !m.filled;
  /** รายการ Series กลาง [{id, name, subs:[{id, name}]}] · หาแบบตรงตัวก่อน แล้วจึงไม่สนตัวพิมพ์และช่องว่าง */
  const byName = (l, v) => { const k = R.nameKey(v); return k ? l.find(x => x.name === v) || l.find(x => R.nameKey(x.name) === k) : undefined; };
  function serBuild(st) { st.serList = []; for (const k of Object.keys(st.series).sort()) { const { s, sub } = st.series[k]; if (!s) continue; let x = st.serList.find(y => y.name === s); if (!x) st.serList.push(x = { id: 's' + st.seq++, name: s, subs: [] }); if (sub && !x.subs.some(y => y.name === sub)) x.subs.push({ id: 's' + st.seq++, name: sub }); } }
  const known = (st, sku) => sku in st.products || model(st).L.bySku.has(sku) || model(st).L.noexp.has(sku);
  const OLDN = { MT: 'MT อื่น ๆ', ECOM: 'ECOM' }, poolName = st => id => (st.pools.find(p => p.id === id) || { name: OLDN[id] || id }).name;
  /** SKU ที่ต้องแสดง = มี Lot ที่ตรวจอายุได้ หรือยังมี Quota คงเหลือ (หมดทั้งสองอย่าง = ไม่แสดง) */
  function skusOf(st) { const U = model(st).U.used, s = new Set(model(st).L.bySku.keys()); for (const { id: p } of st.pools) for (const k of new Set([...Object.keys(st.quota[p] || {}), ...Object.keys(U[p] || {})])) if (((st.quota[p] || {})[k] || 0) !== ((U[p] || {})[k] || 0)) s.add(k); return [...s].sort(); }
  /** SKU ที่ผู้ใช้เห็น = มีอย่างน้อย 1 ก้อนของตัวเองที่ใช้กับ SKU นี้ได้ */
  const skusFor = (st, vis) => skusOf(st).filter(k => vis.some(p => !naOf(st, k, p)));
  const remOf = (st, sku, pools) => { const o = {}; for (const p of pools) o[p.id] = quotaOf(st, p.id, sku).rem; return o; };

  /* ---------- ผู้ใช้ + สิทธิ์ ---------- */
  /* ================================================================ mock — ผู้ใช้ = คน + Role ที่กำลังใช้ (v1.11.33)
     person = {id: รหัสพนักงาน, name, mail, role: Role หลัก ('' = ยังไม่มี Role), status: 'on' | 'off', last, tmp: {role, from, to, on} | null = มอบหมายแทน, rev}
     ทุกที่ที่เก็บว่าใครทำ (by · ok · decidedBy) เก็บเป็น ⟦รหัส|Role ที่ใช้|1 = แทน⟧ · ตอนส่งออกเปลี่ยนเป็น 'ณัฐ ตัวอย่าง · Sales MT Manager (แทน)' ที่เดียว (words)
     ใครเข้าระบบอยู่ (โหมดจำลอง): self = คนที่ Login (รหัสพนักงาน หรือชื่อ Role = คนแรกของ Role) · view = ลองดูแบบคนอื่น · role = Role ที่เลือกใช้ ('' = Role หลัก) · out = Session หมด */
  const SK = { self: 'user', view: 'view', role: 'role', out: 'out' }, sess = { self: 'Admin Officer', view: '', role: '', out: '' }, ssPut = (k, v) => { sess[k] = v || (k === 'self' ? 'Admin Officer' : ''); try { v ? sessionStorage.setItem('quota-live:' + SK[k], v) : sessionStorage.removeItem('quota-live:' + SK[k]); } catch (e) { /* โหมดส่วนตัว */ } };
  /** อีก iframe ของหน้าเดียวกันอาจเปลี่ยนคน Role หรือวันที่ทดสอบไปแล้ว */
  function session() { try { for (const k in SK) sess[k] = sessionStorage.getItem('quota-live:' + SK[k]) || (k === 'self' ? 'Admin Officer' : ''); const d = sessionStorage.getItem('quota-live:today') || ''; if (d !== testDay) { testDay = d; cache = null; } } catch (e) { /* โหมดส่วนตัว */ } }
  const onP = p => p.status === 'on', roleBy = (st, id) => st.roles.find(r => r.id === id), manBy = (st, id) => (st.users || []).find(p => p.id === id), keyOf = (p, role) => '⟦' + p.id + '|' + role + (p.role && role !== p.role ? '|1' : '') + '⟧', pid = k => { const t = String(k || ''); return t[0] === '⟦' ? t.slice(1, t.indexOf('|')) : t; };
  const inTerm = (p, t) => !!p.tmp && p.tmp.from <= t && t <= p.tmp.to, rolesOf = (st, p) => [...new Set([p.role, inTerm(p, todayISO()) ? p.tmp.role : ''])].filter(id => id && roleBy(st, id));
  /** คนที่ใช้งานอยู่และใช้ Role นี้ได้ตอนนี้ · คนที่เป็น Role หลักก่อน */
  const withRole = (st, id) => (st.users || []).filter(p => onP(p) && rolesOf(st, p).includes(id)).sort((a, b) => (a.role !== id) - (b.role !== id));
  const words = (st, t) => typeof t === 'string' && t.includes('⟦') ? t.replace(/⟦([^|⟧]*)\|([^|⟧]*)(\|1)?⟧/g, (m, id, role, act) => ((manBy(st, id) || { name: id }).name) + (role ? ' · ' + role : '') + (act ? ' (แทน)' : '')) : t;
  /** สิทธิ์และช่องทางมาจาก Role ที่กำลังใช้ Role เดียว ไม่รวม 2 Role */
  const mk = (st, p, id) => { const r = roleBy(st, id); return { id: p.id, name: p.name, key: keyOf(p, id), role: id, acting: id !== p.role, team: r.team, pools: r.pools, can: r.can, all: st.pools.every(x => r.pools.includes(x.id)) }; };
  /** คนแรกของ Role (สร้างข้อมูลตัวอย่าง) · ก่อน v11 ยังไม่มีคน = ใช้ชื่อ Role แล้ว up11 แปลงให้ */
  function asUser(st, id) { const p = withRole(st, id)[0]; if (p) return mk(st, p, id); const r = roleBy(st, id) || st.roles[0]; return { id: r.id, key: r.id, name: r.id, role: r.id, team: r.team, pools: r.pools, can: r.can, all: st.pools.every(x => r.pools.includes(x.id)) }; }
  function meOf(st) { const k = sess.view || sess.self, p = manBy(st, k); if (p) return { p, want: '' }; const l = st.users.filter(x => x.role === k), m = l.find(onP) || l[0]; if (m) return { p: m, want: '' }; const d = withRole(st, k)[0]; return { p: d || null, want: d ? k : '' }; }
  const NOROLE = 'บัญชีนี้ยังไม่มีสิทธิ์ใช้ระบบ Quota';
  /** ตรวจใหม่ทุกครั้งที่เรียก: Session · ระงับ · Role · วันที่แทน · loose = /me เท่านั้น (ไม่มี Role = บอกแค่ชื่อ · Role ที่เลือกไว้ใช้ไม่ได้แล้ว = กลับ Role หลัก) */
  function userOf(st, loose) {
    if (sess.out) fail(401, 'หมดเวลาเข้าใช้งาน เข้าสู่ระบบอีกครั้ง', 'login'); const { p, want } = meOf(st); if (p && !onP(p)) fail(403, 'บัญชีนี้ถูกระงับ', 'suspended'); const rs = p ? rolesOf(st, p) : [];
    if (!rs.length) { if (!loose) fail(403, NOROLE, 'norole'); return { id: p ? p.id : '', name: p ? p.name : '', key: '', none: true, role: '', team: '', pools: [], can: [], all: false }; }
    const w = sess.role || want; if (w && !rs.includes(w)) { if (!loose) fail(403, 'สิทธิ์ ' + w + ' ของคุณหมดแล้ว', 'role'); ssPut('role', ''); } return mk(st, p, rs.includes(w) ? w : rs[0]);
  }
  /** เปลี่ยนเมื่อคน Role หรือสิทธิ์เปลี่ยน → หน้าที่เปิดค้างอยู่อ่านใหม่ */
  const sigOf = u => [u.id, u.role, u.pools.length, u.can.join()].join('|');
  /** หน้าที่แยกตามงาน (?page=) · เห็นหน้าเมื่อทำอะไรในหน้านั้นได้อย่างน้อย 1 อย่าง · null = ทุก Role เปิดดูได้ · appr = คิวรวมของ Phase 2 เห็นเมื่อเปิด cfg.queue เท่านั้น */
  const PAGES = { data: ['stock', 'usage', 'zones', 'crit', 'admin'], prod: null, map: null, role: ['admin'], plan: ['set', 'approve', 'plan'], appr: ['approve'] };
  const seesPage = (u, p) => !PAGES[p] || PAGES[p].some(r => u.can.includes(r)), needPage = (u, ...ps) => ps.some(p => seesPage(u, p)) || fail(403, 'บัญชีนี้ไม่มีสิทธิ์เปิดหน้านี้', 'forbidden');
  /** {หน้า: จำนวนเรื่องที่คนนี้ต้องทำ} เฉพาะหน้าที่เห็น → เมนูและตัวเลขแดงของ Prototype · quota / plan = รอคุณอนุมัติ + รอคุณแก้ไข · plan รวมร้านในแผนที่ยังไม่จับคู่ · map = คู่ค้ารอจัดกลุ่ม · data = Zone ใหม่ + กลุ่มที่ยังไม่เลือกช่องทาง Quota · appr (Phase 2) = ทุกแท็บของคิวรวมกัน (apprPlan = ส่วนที่เป็นแผนขาย) */
  const pagesOf = (st, u) => { const b = badge(st), a = waitOf(st, u).length, p = waitPl(st, u).length, q = !!st.cfg.queue && seesPage(u, 'appr'), mp = u.can.includes('map'), v = { data: b.zone + (mp ? b.pool : 0), prod: u.can.includes('alias') ? b.prod : 0, map: mp ? b.map : 0, role: b.role, plan: p + (mp ? b.shop : 0) + todoPl(st, u).length, appr: a + p }; return { quota: a + todoOf(st, u).length, ...Object.fromEntries(Object.keys(PAGES).filter(k => k === 'appr' ? q : seesPage(u, k)).map(k => [k, v[k]])), ...(q ? { apprPlan: p } : {}) }; };
  /** รายการแก้แผนที่รอคนนี้แก้ */
  const todoPl = (st, u) => st.psets.filter(s => (s.back || s.hand) && editPs(u, s, st));
  /** ชุดที่รอคนนี้แก้: ถูกส่งกลับ หรือรับช่วงต่อมา */
  const todoOf = (st, u) => st.sets.filter(s => (s.back || s.hand) && canEdit(u, s));
  /** ชุดที่รอคนนี้อนุมัติ (ไม่นับชุดที่ตัวเองส่ง) · รอนานสุดก่อน */
  const waitOf = (st, u) => u.can.includes('approve') ? st.sets.filter(s => s.status === 'submitted' && !had(u, s) && seesSet(st, u, s)).sort((a, b) => a.submittedAt - b.submittedAt) : [];
  /** สั่งดึงเฉพาะยอดใช้ไป (ปุ่ม ↻ ในหน้า Quota): คนที่สร้างชุด อนุมัติ หรือ Sync ยอดใช้ไปได้ */
  const canUse = u => ['set', 'approve', 'usage'].some(r => u.can.includes(r));
  const need = (u, right, msg) => u.can.includes(right) || fail(403, msg || 'บัญชีนี้ไม่มีสิทธิ์ทำรายการนี้', 'forbidden');
  const visPools = (st, u) => poolsBy(st).filter(p => u.pools.includes(p.id)), seesP = (u, p) => u.pools.includes(p) || (p in OLDG && OLDG[p].some(x => u.pools.includes(x)));   // seesP รับรหัสกลุ่มเดิม MT / ECOM ของประวัติก่อน v1.11.29 ด้วย
  const visCh = (st, u) => st.channels.filter(c => c.pool ? u.pools.includes(c.pool) : u.all);
  const log = (st, u, act, ref, from, to) => { st.audit.push({ n: st.an = (st.an || st.audit.length) + 1, at: now(), by: u.key || u.id, act, ref, from: from == null ? '' : from, to: to == null ? '' : to }); if (st.audit.length > 20000) st.audit.splice(0, st.audit.length - 20000); };
  const dayOf = v => { if (!v) return today(); if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(R.dn(v))) fail(400, 'วันส่งไม่ถูกต้อง'); return R.dn(v); };
  /* ================================================================ mock — เส้น API */
  const GET = {}, POST = {}, PUT = {}, DEL = {};

  /** user + role ที่ใช้อยู่ + roles[] ที่เลือกใช้ได้ (Role หลัก + ที่แทนอยู่ตอนนี้) · none = มีบัญชีแต่ยังไม่มี Role ได้แค่ชื่อ ไม่มีข้อมูลอื่น */
  GET['/me'] = (st, u) => {
    const a = { user: { id: u.id, name: u.name }, role: u.role, team: u.team, acting: !!u.acting, now: now(), today: todayISO(), testDay, mock: true, view: !!sess.view, memOnly }; if (u.none) return { ...a, none: true, roles: [], can: [], pools: [], channels: [], notes: [], drafts: [], pages: {} };
    const p = manBy(st, u.id); return { ...a, sig: sigOf(u), roles: rolesOf(st, p).map(id => ({ id, acting: id !== p.role, to: id !== p.role ? p.tmp.to : '' })), all: u.all, can: u.can, pools: visPools(st, u).map(({ sale, ...p }) => { const off = poolOff(st, p.id); if (!off) return p; const h = heldOf(st, p.id); return { ...p, off, left: { qty: h.qty, plan: h.plan, text: h.text } }; }), folds: R.foldsOf(visPools(st, u)), channels: visCh(st, u), sample: st.sample,
      todo: todoOf(st, u).length, wait: waitOf(st, u).length, pl: { wait: waitPl(st, u).length, todo: todoPl(st, u).length }, cfg: { salesOut: !!st.cfg.salesOut, stockTab: !!st.cfg.stockTab }, pages: pagesOf(st, u), pull: canUse(u), notes: st.notes.filter(x => toMe(u, x)).map(x => ({ set: x.set, pools: x.pools, low: x.low || 0, lack: x.lack || 0 })), drafts: draftsOf(st, u).map(s => ({ id: s.id, no: s.no, kind: s.kind, month: s.month, text: kindText(s), step: s.step, n: editedN(st, s), asOf: s.asOf, savedAt: s.savedAt, exp: !!s.exp })), warnUsed: (st.cfg.warn || {}).used || 80, ver: verOf(st), late: lateOf(st), badge: badge(st), portal: st.portal };
  };
  /** เปลี่ยน Role ที่กำลังใช้ (ทีละ 1 Role) · จริง = เก็บใน Session ฝั่ง Server */
  POST['/me/role'] = (st, u, q, b) => { const p = manBy(st, u.id), id = String(b.role || ''); if (!p || !rolesOf(st, p).includes(id)) fail(403, 'ใช้ Role นี้ไม่ได้', 'forbidden'); if (id !== u.role) log(st, mk(st, p, id), 'สลับ Role', p.id, u.role, id); ssPut('role', id === p.role ? '' : id); return { ok: true, role: id }; };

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

  /** Quota รวมของแถว = ช่องทางที่ผู้ใช้เห็น · ปุ่มสถานะและผล หน้าเว็บคิดเองจาก short / wait รายช่องทาง (กรองช่องทางได้ไม่ต้องถามใหม่) */
  function total(row, vis) { row.rem = 0; for (const p of vis) row.rem += row.pools[p.id].rem; for (const g in row.grp) if (row.grp[g].old) row.rem += row.grp[g].rem; return row; }
  /** ยอดของกลุ่มที่ย่อได้ = ผลรวมของร้านที่ผู้ใช้เห็น · avail = Lot ที่ผ่านอย่างน้อย 1 ร้าน นับ Lot ละครั้ง · over = มีร้านที่ Quota เกินของที่ส่งได้ · hot = จำนวนร้านที่ใช้ไปถึงเส้นเตือน */
  function grpOf(st, folds, cells, avail) { const w = (st.cfg.warn || {}).used || 80, out = {}; for (const g of folds) { const o = out[g.id] = { avail: avail(g), app: 0, used: 0, rem: 0, mid: 0, soon: 0, hot: 0, over: false, na: true }; for (const p of g.pools) { const x = cells[p]; if (!x || x.na) continue; o.na = false; for (const n of ['app', 'used', 'rem', 'mid']) o[n] += x[n] || 0; o.soon = Math.max(o.soon, x.soon || 0); if (x.avail != null && x.rem > x.avail) o.over = true; if (x.app > 0 && Math.round(x.used / x.app * 100) >= w) o.hot++; } } return out; }
  function totals(rows, vis, folds) { const t = {}; for (const g of folds) { const o = t['g:' + g.id] = { avail: 0, rem: 0, app: 0, used: 0, short: 0 }; for (const r of rows) { const x = r.grp[g.id]; if (!x) continue; for (const n of ['avail', 'rem', 'app', 'used']) o[n] += x[n] || 0; if (r.short.some(s => g.pools.includes(s.pool) || s.pool === g.id)) o.short++; } } for (const p of vis) { t[p.id] = { avail: 0, rem: 0, app: 0, used: 0, short: 0, wait: rows.every(r => r.pools[p.id].na || r.pools[p.id].avail == null) }; for (const r of rows) { const x = r.pools[p.id], o = t[p.id]; o.avail += x.avail || 0; o.rem += x.rem; o.app += x.app; o.used += x.used; if (r.short.some(s => s.pool === p.id)) o.short++; } } return t; }
  /** 5 วันก่อนสิ้นเดือน: บอกล่วงหน้าว่าวันที่ 1 ระบบจะตั้ง Quota จาก Sales In ให้เอง → {month, text, v: รุ่นแผน (0 = ยังไม่มีแผน), n: SKU ที่ของไม่พอ} · ช่องทางที่มีชุดของเดือนหน้าอนุมัติไว้แล้วไม่นับ */
  function nextMon(st, vis) {
    const t = todayISO(), m = R.addMonth(t.slice(0, 7), 1); if (R.dn(eom(t)) - today() > 5) return null; const ps = vis.filter(p => !monthDone(st, [p.id], m)).map(p => p.id); if (!ps.length) return null; const c = model(st).nx ||= {}, key = m + ps.join(); if (c[key]) return c[key];
    const Q = planQ(st, m), s = simMonth(st, m); return c[key] = { month: m, text: monText(m), v: Q.v, n: s.top ? 0 : keysOf(st, s).filter(k => ps.some(p => { const v = leftT(st, s, k, p); return v != null && v < goalOf(st, s, k, p); })).length };
  }
  /** เดือนที่ตั้ง Quota ล่วงหน้าและอนุมัติแล้ว แต่ Sales In เปลี่ยนทีหลัง (Quota ยังไม่เปลี่ยน) → {month, text, n: SKU ที่ต่าง} · go = คนนี้ไปเติมใหม่ได้ */
  function replanOf(st, u) {
    const m = R.addMonth(todayISO().slice(0, 7), 1), a = preApp(st, m); if (!a) return null; const Q = planQ(st, m), ks = new Set([...a.l.flatMap(x => Object.keys(x.lines)), ...Object.values(Q.pools).flatMap(o => Object.keys(o))]), ps = u.pools.filter(p => Q.has[p]);
    const n = [...ks].filter(k => ps.some(p => { const e = a.pre(k, p); return (e == null ? 0 : e) !== ((Q.pools[p] || {})[k] || 0); })).length; return n ? { month: m, text: monText(m), n, go: u.all && u.can.includes('set') } : null;
  }
  /** as_of = รหัสครั้งที่จัดสรร หรือ latest · ครั้งก่อน = อ่านอย่างเดียว ตัวเลขตามที่บันทึกตอนอนุมัติ */
  GET['/quota'] = (st, u, q) => {
    const L = allocs(st), a = q.as_of && q.as_of !== 'latest' ? L.find(x => x.id === q.as_of) || fail(404, 'ไม่พบการจัดสรรครั้งนี้') : L[0] || null, m = model(st), vis = visPools(st, u), folds = R.foldsOf(vis), chs = visCh(st, u), src = { stock: srcOf(st, 'D1'), usage: srcOf(st, 'D6') };
    if (a && !a.latest) {
      const s = st.snaps.find(x => x.id === a.id), ix = s.pools, cx = s.chs, rows = snapRows(s).map(([k, bal, P, C, sh, G, wt]) => { const r = { sku: k, name: nameOf(st, k), bc: bcOf(st, k), series: seriesOf(st, k), bal, part: !!s.part, noexp: 0, pend: 0, pools: {}, ch: {}, short: sh.filter(y => y[2] !== 'wait' && seesP(u, y[0])).map(y => ({ pool: y[0], n: y[1], why: y[2] || '' })), wait: [] }; for (const p of vis) { const z = P[ix.indexOf(p.id)], y = z || [null, 0, 0, 0, 0]; r.pools[p.id] = { avail: y[0], app: y[1], used: y[2], rem: y[3], soon: y[4], mid: y[5] || 0, rd: y[6] || '', na: !z }; } r.grp = grpOf(st, folds, r.pools, g => G ? G[g.id] ?? null : null); for (const g of folds) { const z = !G && P[ix.indexOf(g.id)]; if (z) r.grp[g.id] = { avail: z[0], app: z[1], used: z[2], rem: z[3], soon: z[4], mid: z[5] || 0, over: z[0] != null && z[3] > z[0], hot: 0, na: false, old: true }; } for (const c of chs) { const i = cx.indexOf(c.id); if (i >= 0) r.ch[c.id] = C[i]; } const nc = x => x && !x.na && x.rem > 0 && x.avail == null; r.wait = (wt ? wt.filter(p => u.pools.includes(p)) : vis.filter(p => nc(r.pools[p.id])).map(p => p.id)).concat(folds.filter(g => r.grp[g.id].old && nc(r.grp[g.id])).map(g => g.id)); return total(r, vis); }).filter(r => !s.part || u.all || vis.some(p => r.pools[p.id].rem));
      return { asOf: a, latest: false, part: !!s.part, ship: s.asOf, rows, tot: totals(rows, vis, folds), ch: {}, noCrit: [], bal: rows.reduce((x, r) => x + (r.bal || 0), 0), noexp: [], parked: null, ...src };
    }
    const d = dayOf(q.ship_date), ev = evalDay(st, d), ch = {}, PQ = planQ(st, todayISO().slice(0, 7));   // pl = Sales In ของเดือนนี้ ส่งไปเฉพาะเมื่อไม่เท่ากับ Quota ที่ตั้งตอนต้นเดือน
    const rowOf = sku => {
      const r = ev.bySku.get(sku) || null, c = checkAt(st, d, sku), row = { sku, name: nameOf(st, sku), bc: bcOf(st, sku), series: seriesOf(st, sku), bal: r ? r.bal : 0, noexp: m.L.noexp.get(sku) || 0, pend: 0, pools: {}, ch: {}, short: c.short.filter(y => u.pools.includes(y.pool)), wait: c.wait.filter(y => u.pools.includes(y.pool)).map(y => y.pool) };
      for (const p of vis) { if (naOf(st, sku, p)) { row.pools[p.id] = { avail: 0, soon: 0, app: 0, used: 0, rem: 0, na: true }; continue; } const x = quotaOf(st, p.id, sku), v = r ? r.pool[p.id] : null, rd = roundOf(st, p.id, sku), y = row.pools[p.id] = { avail: availOf(st, ev, r, p.id), soon: v ? v.soon : 0, app: x.app, used: x.used, rem: x.rem, mid: x.mid, rd: roundKey(rd), given: c.given[p.id] }; if (rd && rd.np) y.np = 1; if (PQ.has[p.id]) { const n = (PQ.pools[p.id] || {})[sku] || 0; if (n !== x.app - x.mid) y.pl = n; } row.pend += (m.U.pend[p.id] || {})[sku] || 0; }
      for (const k of chs) { const x = r && r.ch[k.id]; row.ch[k.id] = x ? x.avail : (ev.ch[k.id].avail == null ? null : 0); }
      row.grp = grpOf(st, folds, row.pools, g => grpAvail(st, ev, r, g)); return total(row, vis);
    }, rows = skusFor(st, vis).map(rowOf);
    for (const k of chs) ch[k.id] = { avail: ev.ch[k.id].avail, skus: ev.ch[k.id].skus };
    const nx = [...m.L.noexp].filter(x => x[1] > 0).map(([sku, qty]) => ({ sku, name: nameOf(st, sku), qty })).sort((x, y) => y.qty - x.qty);
    const tot = totals(rows, vis, folds); return { asOf: a, latest: true, part: false, ship: R.iso(d), rows, tot, noCrit: vis.filter(p => tot[p.id].wait && tot[p.id].rem > 0).map(p => p.id), ch, bal: m.L.sum.ok, noexp: nx, extra: nx.filter(x => !rows.some(r => r.sku === x.sku)).map(x => rowOf(x.sku)), next: nextMon(st, vis), replan: replanOf(st, u), parked: u.all ? { n: m.U.parked.length, qty: m.U.parked.reduce((x, l) => x + l.net, 0) } : null, ...src };
  };

  GET['/lots'] = (st, u, q) => {
    const d = dayOf(q.ship_date), ev = evalDay(st, d), r = ev.bySku.get(q.sku), vis = visPools(st, u), chs = visCh(st, u), c = checkAt(st, d, q.sku);
    return { sku: q.sku, noexp: model(st).L.noexp.get(q.sku) || 0, lots: r ? lotRows(r, d, vis, chs, c) : [] };
  };
  /** Lot 1 แถว + ช่องทางที่รับได้ + จัดให้ก้อนที่ผู้ใช้เห็น */
  const lotRows = (r, d, vis, chs, c) => r.lots.map((l, i) => ({ mfg: R.iso(l.m), exp: R.iso(l.e), left: l.e - d, full: l.e - l.m, qty: l.q, f7: l.f7, ch: chs.filter(k => r.ch[k.id].avail != null && r.ch[k.id].ok[i]).map(k => k.id), ok: vis.filter(p => r.pool[p.id].ok[i]).map(p => p.id), give: Object.fromEntries(vis.map(p => [p.id, ((c.picks[p.id] || []).find(x => x[0] === i) || [0, 0])[1]])) }));

  /* ---------- เกณฑ์อายุสินค้า ---------- */
  const critOut = (st, k) => k && { id: k.id, ver: k.ver, from: k.from, text: R.critText(k), conds: R.condsOf(k), used: R.usedNo(R.condsOf(k)), contract: k.contract, note: k.note, by: k.by, at: k.at, cancelled: k.cancelled || null };
  /** เกณฑ์อายุสินค้าและ Tier ในแถวเดียวกัน (v1.11.39) · groups = กลุ่มลูกค้าที่ใช้ Quota ช่องทางนี้ (doc = หักตามช่องทางในเอกสาร ไม่ใช่ตามคู่ค้า)
      q = ค้นคู่ค้า ID · ชื่อ · บริษัท · รหัสสาขา → hits {ช่องทาง: [คู่ค้า]} · nopool = พบแต่ยังไม่มีช่องทาง · เฉพาะคนที่เปิดหน้าลูกค้าได้ และคู่ค้าที่คนนั้นเห็น */
  GET['/criteria'] = (st, u, q) => {
    const d = dayOf(q.ship_date), ev = evalDay(st, d), t0 = today(), vis = visPools(st, u), rows = tierRows(st, u), P = Object.fromEntries(st.pools.map(p => [p.id, p])), many = {}; for (const c of st.channels) if (c.pool) many[c.pool] = (many[c.pool] || 0) + 1;
    return { ship: R.iso(d), rev: st.tierRev || 0, max: R.TIERS, can: { tier: u.can.includes('admin'), crit: has(u, 'crit') }, split: Object.fromEntries(R.tiersOf(vis).map(([no]) => [no, spOf(st, no)])), channels: visCh(st, u).map(c => { const p = P[c.pool], w = p && rows.find(x => x.id === p.id);
      const all = st.crit.filter(k => k.ch === c.id).sort((a, b) => b.ver - a.ver), cur = R.critAt(st.crit, c.id, d), t = ev.ch[c.id];
      const next = all.filter(k => !k.cancelled && R.dn(k.from) > d).sort((a, b) => a.from < b.from ? -1 : 1)[0];
      return { id: c.id, name: p ? p.name + (many[c.pool] > 1 ? ' · ' + c.name : '') : c.name, pool: c.pool, lock: !!(p && p.lock), tier: p ? R.tierOf(p) : null, sale: w ? w.sale : '', mt: !!p && p.group === 'MT', doc: !!w && w.doc, groups: w ? w.groups : [], avail: t.avail, cur: critOut(st, cur), next: critOut(st, next), hist: all.map(k => ({ ...critOut(st, k), future: !k.cancelled && R.dn(k.from) > t0, active: cur === k })) };
    }), ...critHits(st, u, String(q.q || '').trim()) };
  };
  function critHits(st, u, s) {
    if (!s) return {}; const out = { hits: {}, nopool: 0 }; if (!('map' in pagesOf(st, u))) return out; const v = R.nk(s), has1 = x => R.nk(x || '').includes(v);
    for (const id in st.partners) { const p = st.partners[id], g = groupOf(st, p.g); if (!v || (g && g.pool === '-') || !seesG(st, u, g) || !(String(id).includes(s) || has1(p.name) || has1(p.disp) || has1(p.org) || has1(brOf(p)))) continue; const pool = g && g.pool && g.pool !== '*' ? g.pool : ''; if (!pool) out.nopool++; else (out.hits[pool] ||= []).push({ id, name: p.disp || p.name, br: brOf(p) || '', org: p.org || '' }); }
    return out;
  }
  function critBody(st, u, b) {
    const c = visCh(st, u).find(x => x.id === b.ch) || fail(404, 'ไม่พบช่องทาง'), l = Array.isArray(b.conds) ? b.conds.slice(0, R.CMAX + 1) : null, clean = x => x && x.type === 'days' ? { type: 'days', mode: x.mode === 'made' ? 'made' : 'left', value: x.value, unit: x.unit, on: !!x.on } : x && x.type === 'pct' ? { type: 'pct', value: x.value, on: !!x.on } : { type: x && x.type, on: !!(x && x.on) };
    return { c, conds: l && l.map(clean), bad: R.condsError(b.conds) };
  }
  /** each[] = ส่งได้รวมของทุกข้อรวมข้อที่ปิด (null = ยังใส่ไม่ครบ) · bad = เหตุที่บันทึกไม่ได้ · keep = ข้อที่ใช้อยู่ไม่เปลี่ยน · ขาดหรือไม่คิดด้วยสูตรเกลี่ยเดียวกับภาพรวม */
  POST['/criteria/preview'] = { read: true, fn: (st, u, q, b) => {
    need(u, 'crit'); const x = critBody(st, u, b), d = dayOf(b.ship_date); if (!x.conds) fail(400, x.bad); const ctx = evCtx(st), each = x.conds.map(c => c.type && !R.condError(c) ? R.condSum(ctx, x.c, c, d) : null); if (x.bad) return { each, bad: x.bad };
    const now = evalDay(st, d), tmp = { id: 'preview', ch: x.c.id, ver: 1, from: '1970-01-01', conds: x.conds }, nx = R.evaluate(evCtx(st, st.crit.filter(k => k.ch !== x.c.id).concat(tmp)), d), was = R.critAt(st.crit, x.c.id, b.from ? Math.max(d, dayOf(b.from)) : d);
    const list = [], lack = (ev, k) => { const s = checkEv(st, ev, k).short.find(y => y.pool === x.c.pool); return s ? s.n : 0; }; let up = 0, down = 0, q0 = 0, q1 = 0;
    for (const [sku, r1] of nx.bySku) {
      const r0 = now.bySku.get(sku), a0 = r0.ch[x.c.id].avail || 0, a1 = r1.ch[x.c.id].avail || 0; if (a1 > a0) up++; if (a1 < a0) down++; let s0 = 0, s1 = 0, rem = 0;
      if (x.c.pool) { rem = quotaOf(st, x.c.pool, sku).rem; if (rem > 0) { s0 = lack(now, sku); s1 = lack(nx, sku); } if (s0) q0++; if (s1) q1++; }
      if (a0 !== a1 || s0 !== s1) list.push({ sku, name: nameOf(st, sku), before: a0, after: a1, rem, short: s1, shortBefore: s0 });
    }
    list.sort((p, r) => r.short - p.short || (p.after - p.before) - (r.after - r.before)); const t = nx.ch[x.c.id];
    return { before: now.ch[x.c.id].avail, after: t.avail, up, down, quotaShort: q1, quotaShortBefore: q0, list, each, used: R.usedNo(x.conds), text: R.critText(tmp), same: R.critSame(tmp, was), keep: !!R.usedOf(was) && R.condSame(R.usedOf(was), R.usedOf(tmp)) };
  } };
  POST['/criteria'] = (st, u, q, b) => {
    need(u, 'crit'); const x = critBody(st, u, b); if (x.bad) fail(400, x.bad, 'conds'); if (!/^\d{4}-\d{2}-\d{2}$/.test(b.from || '')) fail(400, 'ใส่วันที่เริ่มใช้'); if (R.dn(b.from) < today()) fail(400, 'วันที่เริ่มใช้ต้องเป็นวันนี้หรืออนาคต');
    const old = R.critAt(st.crit, x.c.id, R.dn(b.from)); if (R.critSame({ conds: x.conds }, old) && !String(b.contract || '').trim() && !String(b.note || '').trim()) fail(409, 'เท่ากับเกณฑ์อายุสินค้าที่ใช้อยู่ ผลไม่เปลี่ยน', 'same');
    const k = { id: 'c' + st.seq++, ch: x.c.id, ver: Math.max(0, ...st.crit.filter(c => c.ch === x.c.id).map(c => c.ver)) + 1, from: b.from, conds: x.conds, contract: String(b.contract || '').trim(), note: String(b.note || '').trim(), by: u.key, at: now() };
    st.crit.push(k); log(st, u, 'แก้เกณฑ์', x.c.id + ' v' + k.ver, R.critText(old), R.critText(k) + ' · เริ่ม ' + k.from); return critOut(st, k);
  };
  DEL['/criteria/:id'] = (st, u, q, b, p) => {
    need(u, 'crit'); const k = st.crit.find(x => x.id === p.id) || fail(404, 'ไม่พบเกณฑ์อายุสินค้านี้'); visCh(st, u).some(c => c.id === k.ch) || fail(404, 'ไม่พบเกณฑ์อายุสินค้านี้'); if (k.cancelled) fail(409, 'เวอร์ชันนี้ยกเลิกไปแล้ว'); if (R.dn(k.from) <= today()) fail(409, 'เกณฑ์อายุสินค้านี้เริ่มใช้แล้ว ยกเลิกไม่ได้ ให้ตั้งเวอร์ชันใหม่');
    k.cancelled = { by: u.key, at: now() }; log(st, u, 'ยกเลิกเกณฑ์', k.ch + ' v' + k.ver, R.critText(k), 'ยกเลิก'); return { ok: true };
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
    const w = { id: 'w' + waitNo++, kind: 'stock', by: u.key, file: b.file, sheet: b.sheet || '', asOf: b.asOf || now(), rows: [...agg.values()], n: b.rows.length, names, alias }; wait.set(w.id, w); return stockSummary(st, w, {});
  } };
  POST['/imports/:id/check'] = { read: true, fn: (st, u, q, b, p) => { const w = wait.get(p.id) || fail(404, 'รายการนำเข้านี้หมดอายุ กรุณาเลือกไฟล์ใหม่'); return w.view ? w.view : w.kind === 'stock' ? stockSummary(st, w, b.zones || {}) : usageSummary(st, w, b.map || {}); } };

  const lineKey = l => [l.line, l.date, l.type, l.ch, l.sku, l.qty, l.status, l.ref, l.pc || '', l.pn || ''].join('|');
  /** เพิ่มชื่อช่องทางในเอกสารให้กลุ่ม (map = {ชื่อ: รหัสกลุ่ม}) · ลอง = ทำบนสำเนา */
  function addNames(st, u, map) { for (const k in map) if (map[k]) { const g = grpIn(st, u, map[k]), was = g.names.map(x => x.n).join(', '); g.names = namesIn(st, g, [...g.names, { n: k, pre: false }]); mark1(g, u); put1(st, u, g.id, [['names', was, g.names.map(x => x.n).join(', ')]], 'แก้กลุ่มลูกค้า'); } }
  function usageSummary(st, w, map) {
    const old = {}; for (const l of st.usage) (old[l.doc] ||= []).push(l); let add = 0, chg = 0, same = 0; const docs = {}; for (const l of w.lines) (docs[l.doc] ||= []).push(l);
    for (const d in docs) { if (!old[d]) add++; else if (old[d].map(lineKey).sort().join('\n') === docs[d].map(lineKey).sort().join('\n')) same++; else chg++; }
    const before = model(st).U, sumP = (U, p) => { const s = o => Object.values(o[p] || {}).reduce((a, v) => a + v, 0); return s(U.used) - s(st.base); }, park = {}, after = trial(st, x => { addNames(x, { id: w.by, key: w.by, all: true, pools: [], can: ['map'] }, map); const F = finder(x); for (const l of w.lines) if (!F.pool(l) && !onlyOf(x, R.resolveSku(l.sku, x.alias).sku)) { const k = R.normCh(l.ch), o = park[k] ||= { ch: l.ch || '(ว่าง)', key: k, gen: !k || k in GENERIC || !!F.group(l), lines: 0, qty: 0 }; o.lines++; o.qty += l.qty; } return agg(x, x.usage.filter(l => !docs[l.doc]).concat(w.lines)); });
    return { id: w.id, file: w.file, sheet: w.sheet, rows: w.lines.length, docs: Object.keys(docs).length, add, chg, same, cancel: w.lines.filter(l => /ยกเลิก|cancel|void/i.test(l.status)).length, bad: w.bad, asOf: w.asOf, parked: Object.values(park), groups: st.groups.filter(g => g.pool !== '*' && g.sys !== 'vendor').map(g => ({ id: g.id, name: g.name })), pools: poolsBy(st).map(p => ({ id: p.id, name: p.name, group: p.group, before: sumP(before, p.id), after: sumP(after, p.id) })) };
  }
  /** แถวจากไฟล์ / Portal → บรรทัดเอกสาร · เลขเอกสาร + บรรทัด ไม่ซ้ำ */
  function toLines(st, rows) {
    const seq = {}, seen = {}, bad = [], lines = []; let asOf = '';
    rows.forEach((r, i) => {
      if (!r.doc && !r.sku) return; const type = R.docType(r.type, r.doc), why = !r.doc ? 'ไม่มีเลขเอกสาร' : !r.date ? 'วันที่ไม่ถูกต้อง' : !r.sku ? 'ไม่มี SKU' : !Number.isFinite(r.qty) ? 'จำนวนไม่ใช่ตัวเลข' : !type ? 'ประเภทไม่ใช่ SO / ST / IV / TS / CN' : ''; if (why) { bad.push({ row: i + 1, doc: r.doc || '', why }); return; }
      const n = r.line ? String(r.line) : String(seq[r.doc] = (seq[r.doc] || 0) + 1), k = r.doc + '|' + n; if (seen[k]) { bad.push({ row: i + 1, doc: r.doc, why: 'เลขเอกสาร + บรรทัด ซ้ำในไฟล์' }); return; } seen[k] = 1; if (r.date > asOf) asOf = r.date;
      lines.push({ doc: r.doc, line: n, date: r.date, type, ch: r.ch || '', sku: r.sku, qty: Math.abs(r.qty), status: r.status || '', ref: r.ref || '', ...(r.pc || r.partner_code ? { pc: String(r.pc || r.partner_code) } : {}), ...(r.pn || r.partner_name ? { pn: String(r.pn || r.partner_name) } : {}) });
    }); return { lines: noNames(st, lines), bad, asOf };
  }
  /** body = {file, sheet, rows:[{doc, line?, date, type, ch, sku, qty, status, ref?, pc?: รหัสคู่ค้า, pn?: ชื่อคู่ค้า}]} */
  POST['/imports/usage'] = { read: true, fn: (st, u, q, b) => {
    need(u, 'usage'); if (!b.rows || !b.rows.length) fail(400, 'ไฟล์ไม่มีข้อมูล'); const { lines, bad, asOf } = toLines(st, b.rows);
    if (!lines.length) fail(422, 'ไม่มีแถวที่ใช้ได้' + (bad[0] ? ' · แถวแรกที่ผิด: ' + bad[0].why : '')); const w = { id: 'w' + waitNo++, kind: 'usage', by: u.key, file: b.file, sheet: b.sheet || '', lines, bad, asOf }; wait.set(w.id, w); return usageSummary(st, w, {});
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
      need(u, 'usage'); const map = b.map || {}; if (Object.values(map).some(Boolean)) { needM(u); remap(st, () => addNames(st, u, map)); }
      const docs = new Set(w.lines.map(l => l.doc)); useUsage(st, u, { id: 'F-' + w.id + '-' + stampOf(now()), asOf: Math.min(now(), Date.parse(w.asOf + 'T23:59:59+07:00')), at: now(), src: 'file', file: w.file, lines: st.usage.filter(l => !docs.has(l.doc)).concat(w.lines), note: docs.size + ' เอกสารในไฟล์' }); log(st, u, 'นำเข้าไฟล์สำรอง ยอดใช้ไป', w.file, '', w.lines.length + ' บรรทัด');
    }
    wait.delete(p.id); return { ok: true, id };
  };
  /* ---------- Sync จาก Portal (D1 Stock + D2 Zone สลับพร้อมกัน · D6 ยอดใช้ไป · D3 รายการสินค้า · D8 คู่ค้า จาก TRCLOUD แยกกัน ตัวหนึ่งไม่ผ่านตัวอื่นยังเข้า) ----------
     จริง = งานตามเวลาฝั่ง Server: Portal → ตารางพัก → ตรวจ (R.syncCheck) → ผ่าน = สลับทั้งชุดใน Transaction เดียว · ไม่ผ่าน = ใช้ชุดเดิมต่อ
     โหมดจำลอง: ถึงรอบแล้วเดินให้เองตอนมีการเรียกข้อมูล (schedule) · Batch มาจาก portal-mock.js */
  const MIN = 6e4, SYNC0 = () => ({ condP: {}, loc: [], runs: [], hold: {}, due: {}, last: {}, usagePrev: null, portal: 'ok', syncAt: {}, pno: 0, dv: 0 }), stampOf = t => BKK(t).replace(/[-:T]/g, '').slice(0, 14), hm = t => BKK(t).slice(11, 16), dhm = t => dText(BKK(t).slice(0, 10)) + ' ' + hm(t), qtyOf = l => l.reduce((a, x) => a + (x.qty || 0), 0);
  /** ชุดที่ไม่ได้ใช้อยู่เก็บเป็นข้อความก้อนเดียว ให้บันทึกเร็วแม้เก็บ 30 รอบ */
  const pack = b => { if (b.rows) { b.z = JSON.stringify(b.rows); delete b.rows; } return b; }, rowsOf = b => b.rows || JSON.parse(b.z || '[]');
  const SNAME = { D1: 'Stock', D6: 'ยอดใช้ไป', D3: 'รายการสินค้า', D8: 'คู่ค้า' };
  function addRun(st, u, r) { const t = now(), x = { id: 'r' + st.seq++, data: 'D1', batch: '', asOf: null, src: 'portal', file: '', by: u.key, start: t, end: t, res: 'ok', rows: 0, diff: null, why: '', note: '', bad: [], round: null, ...r }; st.runs.push(x); if (x.src === 'portal' && x.data in SNAME && !/none|back/.test(x.res)) { log(st, u, 'Sync ' + SNAME[x.data], x.round || u === SYS ? 'รอบ ' + hm(x.round || R.lastRound(x.end, st.cfg.sync)) : 'สั่งเอง', '', x.res === 'ok' ? 'ผ่าน' : (x.res === 'hold' ? 'รอตัดสิน · ' : 'ไม่ผ่าน · ') + x.why); st.audit[st.audit.length - 1].at = x.end; } const m = st.cfg.sync.keep * 5; if (st.runs.length > m) st.runs.splice(0, st.runs.length - m); return x; }
  const lastOf = st => { const b = st.batches.find(x => x.id === st.active), i = st.usageInfo, p = st.prodInfo, c = st.partInfo; return { D1: b ? { id: b.id, asOf: b.asOf } : null, D6: i ? { id: i.id, asOf: i.asOf } : null, D3: p ? { id: p.id, asOf: p.asOf } : null, D8: c ? { id: c.id, asOf: c.asOf } : null }; };
  /** ใช้ Stock ชุดนี้ทั้งชุด · id เดิม = เขียนทับ ไม่เพิ่มยอด · ชุดก่อนเก็บไว้ย้อนกลับ */
  function useStock(st, u, b) {
    const cur = st.batches.find(x => x.id === st.active), x = st.batches.find(y => y.id === b.id) || { id: b.id, prev: st.active || null }, sum = R.buildLots(b.rows, st.zones, st.alias).sum, diff = cur && cur !== x && cur.sum.all ? (sum.all - cur.sum.all) / cur.sum.all * 100 : null; delete x.z;
    Object.assign(x, { asOf: b.asOf, at: b.at, by: u.key, src: b.src, file: b.file || '', sheet: b.sheet || '', rows: b.rows, n: b.n, sum }); for (const c in b.names) if (b.names[c] && !R.resolveSku(c, st.alias).f7 && pmOf(st, c).src !== 'trcloud') st.products[c] = b.names[c];   // ชื่อจาก TRCLOUD มาก่อน ใช้ชื่อ WMS เฉพาะ SKU ที่ TRCLOUD ไม่มี
    if (cur !== x) { st.batches = st.batches.filter(y => y !== x).concat(x); st.active = x.id; } const k = st.cfg.sync.keep, keep = new Set(st.batches.slice(-k).map(y => y.id)); keep.add(st.active); st.batches = st.batches.filter(y => keep.has(y.id)); for (const y of st.batches) if (y !== x) pack(y); cache = null;
    if (!b.quiet) addRun(st, u, { data: 'D1', batch: b.id, asOf: b.asOf, src: b.src, file: b.file || '', start: b.at, end: b.at, rows: b.n, diff, note: b.note || '' }); if (!b.quiet && b.src === 'portal') addRun(st, u, { data: 'D2', batch: b.id, asOf: b.asOf, start: b.at, end: b.at, rows: zonesOf(st).length }); if (b.src === 'file') delete st.hold.D1; x.diff = diff; return x;
  }
  /** ใช้ยอดใช้ไปชุดนี้ทั้งชุด */
  function useUsage(st, u, b) {
    const i = st.usageInfo; if (!i || i.id !== b.id) st.usagePrev = i ? { lines: JSON.stringify(st.usage), info: i } : null; const q0 = qtyOf(st.usage), q1 = qtyOf(b.lines), diff = q0 && (!i || i.id !== b.id) ? (q1 - q0) / q0 * 100 : null;
    st.usage = b.lines; st.usageInfo = { id: b.id, asOf: b.asOf, at: b.at, by: u.key, src: b.src, file: b.file || '', rows: b.lines.length, diff }; cache = null; if (!b.quiet) addRun(st, u, { data: 'D6', batch: b.id, asOf: b.asOf, src: b.src, file: b.file || '', start: b.at, end: b.at, rows: b.lines.length, diff, note: b.note || '' }); if (b.src === 'file') delete st.hold.D6; return st.usageInfo;
  }
  /** ใช้รายการสินค้าจาก TRCLOUD ชุดนี้: SKU ใหม่ = เพิ่ม + ป้าย ใหม่ · SKU เดิม = เปลี่ยนเฉพาะชื่อ · Barcode เติมเฉพาะที่ยังว่าง · SKU ที่หายไปไม่ลบ
      ครั้งแรก (ยังไม่เคยมีรายการจาก Portal) = ทุก SKU ถือเป็นของเดิม */
  function useProd(st, u, b) {
    const first = !st.prodInfo, have = new Set(prodList(st).filter(r => !r.un).map(r => r.sku)), t = now(); let add = 0, ren = 0, bar = 0;
    for (const x of b.rows) {
      const k = x.sku, was = st.products[k], nm = String(x.name || '').trim(); if (R.resolveSku(k, st.alias).f7) continue; const m = pmSet(st, k); if (!have.has(k) && R.baseSku(k) === k) { m.first = t; if (first) m.filled = t; else { add++; put1(st, SYS, k, [['new', '', nm]], 'สินค้าใหม่จาก TRCLOUD'); } }
      if (nm && nm !== was) { if (was && !first && have.has(k)) { ren++; put1(st, SYS, k, [['name', was, nm]]); } st.products[k] = nm; } m.src = 'trcloud'; const v = R.barOk(x.barcode); if (v && !bcOf(st, k)) { st.barcode[k] = v; bar++; }
    }
    const note = [add ? 'สินค้าใหม่ ' + add : '', ren ? 'เปลี่ยนชื่อ ' + ren : '', bar && !first ? 'เติม Barcode ' + bar : ''].filter(Boolean).join(' · '); st.prodInfo = { id: b.id, asOf: b.asOf, at: b.at, by: u.key, src: 'portal', n: b.n, note }; cache = null; return st.prodInfo;
  }
  /** ใช้รายชื่อคู่ค้าชุดนี้: คู่ค้าใหม่ = จัดกลุ่มให้ + ป้าย ใหม่ · คู่ค้าเดิม = เปลี่ยนเฉพาะข้อมูลจาก TRCLOUD ไม่แตะที่กรอกไว้ · ที่หายไปไม่ลบ · ครั้งแรก = ไม่ติดป้าย */
  function useParts(st, u, b) {
    const first = !st.partInfo, { add, chg, mv } = remap(st, () => putParts(st, b.rows, first)).out, P = st.partners, nw = new Set(add), wait = add.filter(id => !P[id].g).length;
    if (!first) { for (const id of add) put1(st, SYS, id, [['g', '', gName(st, P[id].g)]], 'คู่ค้าใหม่จาก TRCLOUD'); logMoved(st, mv.filter(m => !nw.has(m[0]))); } const note = [add.length ? (!first ? 'คู่ค้าใหม่ ' + add.length : autoOn(st) ? 'จัดกลุ่มให้ ' + R.fmt(add.length - wait) : 'คู่ค้า ' + R.fmt(add.length)) : '', wait ? 'รอจัดกลุ่ม ' + wait : '', chg && !first ? 'ข้อมูลเปลี่ยน ' + chg : ''].filter(Boolean).join(' · ');
    st.partInfo = { id: b.id, asOf: b.asOf, at: b.at, by: u.key, src: 'portal', n: b.n, note }; cache = null; return st.partInfo;
  }
  /** แถวของ View Partner → รายชื่อที่เก็บได้ (5 คอลัมน์เท่านั้น · ลูกค้าทั่วไป ECOM เหลือแค่ ID) */
  const partIn = (st, rows) => slim(st, rows.map(r => ({ id: String(r.contact_id).trim(), name: R.cleanName(r.name), org: R.cleanName(r.organization), tt: R.cleanName(r.contact_type), dep: R.cleanName(r.department) })));
  /** ข้อมูลจำลองที่ไม่ใช่ชุดตัวอย่าง และยังไม่มีรายชื่อ = ยังไม่มีที่ให้ Sync รอนำเข้าไฟล์ */
  const noParts = st => !Object.keys(st.partners).length && !String(st.products['91001'] || '').startsWith('สินค้าตัวอย่าง ');
  const SKIND = { D1: 'stock', D6: 'usage', D3: 'product', D8: 'partner' }, curOf = (st, k) => k === 'D1' ? model(st).batch : k === 'D6' ? st.usageInfo : k === 'D8' ? st.partInfo : st.prodInfo;
  /** Batch ล่าสุดที่ Portal มี (จำลองจากชุดที่ใช้อยู่) · force = Batch เดิมซ้ำ */
  function fromPortal(st, kind, o) {
    const b = model(st).batch, cur = kind === 'usage' ? st.usageInfo : kind === 'product' ? st.prodInfo : kind === 'partner' ? st.partInfo : b, same = o.force || st.portal === 'none', t = now(), asOf = same && cur ? cur.asOf : o.auto ? Math.min(t, o.round + (kind === 'usage' ? 5 : 2) * MIN) : Math.max(t - MIN, cur ? cur.asOf + 1000 : 0), can = p => skusOf(st).filter(k => quotaOf(st, p, k).rem > 50), nth = (l, i) => l.length ? l[i % l.length] : null;
    const v = root.QLPortal.fetch({ kind, kase: o.force ? 'ok' : st.portal, solo: !!o.only && o.only.join() === 'D6', asOf, move: !o.auto && !same && st.portal === 'ok', no: st.pno, day: todayISO(), zones: [...new Set([...(st.loc.length ? st.loc : Object.keys(st.zones))])],
      stock: kind === 'stock' && b ? rowsOf(b).map(r => ({ item: r[0], name: st.products[r[0]] || (st.alias[r[0]] || {}).name || '', zone: r[1], mfg: r[2] == null ? null : R.iso(r[2]), exp: r[3] == null ? null : R.iso(r[3]), qty: r[4] })) : [], usage: kind === 'usage' ? st.usage : [], products: kind === 'product' ? Object.keys(st.products).filter(k => !R.resolveSku(k, st.alias).f7 && (!st.prodInfo || pmOf(st, k).src === 'trcloud')).map(k => ({ sku: k, name: st.products[k], barcode: '' })) : [], partners: kind === 'partner' ? Object.entries(st.partners).map(([id, p]) => ({ contact_id: id, name: p.name || 'ลูกค้าสมมติ ' + id, organization: p.org, contact_type: p.tt, department: p.dep })) : [], pick: kind === 'usage' ? [[nth(can('TT'), st.pno), 'TT'], [nth(can('Shopee'), st.pno), 'Shopee']].filter(x => x[0]) : [] });
    if (same && cur) v.batch_id = cur.id; return v;
  }
  const zoneOf = r => String(r.zone || '').trim() || String(r.location || '').trim().slice(0, 3) || '(ว่าง)';
  /** แถวของ Portal → ชุดที่พร้อมใช้ (รวมแถวที่ SKU · Zone · MFG · EXP เดียวกัน) */
  function toBatch(st, k, v, c, z) {
    if (k === 'D6') { const l = toLines(st, c.rows); return { id: v.batch_id, asOf: v.data_as_of, lines: l.lines, n: c.n, skip: l.bad }; }
    if (k === 'D8') return { id: v.batch_id, asOf: v.data_as_of, n: c.n, rows: partIn(st, c.rows) };
    if (k === 'D3') return { id: v.batch_id, asOf: v.data_as_of, n: c.n, rows: c.rows.map(r => ({ sku: String(r.sku).trim(), name: r.name, ...(r.barcode ? { barcode: r.barcode } : {}) })) };
    const agg = new Map(), names = {}, day = x => x ? R.dn(x) : null; for (const r of c.rows) { const it = String(r.item).trim(), zn = zoneOf(r), m = day(r.mfg), e = day(r.exp), key = [it, zn, m, e].join('|'), x = agg.get(key); if (r.name) names[it] = r.name; if (x) x[4] += r.qty; else agg.set(key, [it, zn, m, e, r.qty]); }
    return { id: v.batch_id, asOf: v.data_as_of, rows: [...agg.values()], names, n: c.n, loc: [...new Set(z.rows.map(zoneOf))], condP: Object.fromEntries(z.rows.filter(r => r.condition).map(r => [zoneOf(r), r.condition])) };
  }
  function useBatch(st, u, k, x) { const b = { ...x, at: now(), src: 'portal', quiet: true }; if (k === 'D6') return useUsage(st, u, b); if (k === 'D3') return useProd(st, u, b); if (k === 'D8') return useParts(st, u, b); st.loc = x.loc; st.condP = x.condP; return useStock(st, u, b); }
  /** Sync 1 ข้อมูล · ทุกทางออกบันทึกผลลง sync_runs · o = {auto, round, force, n: ลองใหม่ครั้งที่, run: รอบเดิมที่กำลังลองใหม่} */
  function syncOne(st, u, k, o) {
    const c = st.cfg.sync, t = now(), stock = k === 'D1', cur = curOf(st, k), old = o.run && st.runs.find(r => r.id === o.run); delete st.due[k];
    /* ไม่มีข้อมูลใหม่ติดกันหลายครั้ง = แถวเดียว นับจำนวนครั้ง */
    const put = (d, r) => { const p = d === k && old ? old : r.res === 'none' ? st.runs.filter(x => x.data === d).pop() : null; return p && (p === old || p.res === 'none') ? Object.assign(p, { end: t, tries: r.res === 'none' && p.res === 'none' ? (p.tries || 1) + 1 : 0 }, r) : addRun(st, u, { data: d, round: o.round || null, ...r }); };
    const end = (r, wait) => { const x = put(k, r); if (stock && !old) put('D2', { ...r, bad: [], ...(r.z || {}) }); if (wait) st.due[k] = { at: wait, n: (o.n || 0) + 1, round: o.round || t, run: x.id }; return x; };
    let v, z; try { v = fromPortal(st, SKIND[k], o); z = stock ? fromPortal(st, 'zone', o) : null; } catch (e) { if (!e.down) throw e; const i = o.n || 0, w = c.retry[i] ? t + c.retry[i] * MIN : 0; return end({ res: 'down', asOf: null, why: 'ต่อ Portal ไม่ได้' + (i ? ' · ลองใหม่แล้ว ' + i + ' ครั้ง' : '') }, w); }
    if (!o.force && v.data_as_of <= Math.max(cur ? cur.asOf : 0, (st.last[k] || { asOf: 0 }).asOf)) { const w = t + c.poll * MIN, more = o.auto && w <= o.round + c.pollMax * MIN; return end({ res: 'none', batch: v.batch_id, asOf: v.data_as_of, why: 'Portal ยังไม่มีข้อมูลใหม่' }, more ? w : 0); }
    const a = R.syncCheck(SKIND[k], v, cur ? { n: cur.n || cur.rows, qty: stock ? cur.sum.all : k === 'D6' ? qtyOf(st.usage) : 0 } : null, c), b = stock ? R.syncCheck('zone', z, st.loc.length ? { n: st.loc.length } : null, c) : null, w = b && (b.res === 'bad' || (b.res === 'hold' && a.res === 'ok')) && a.res !== 'bad' ? b : a, base = { batch: v.batch_id, asOf: v.data_as_of, rows: a.n, bad: a.bad.slice(0, 50), diff: a.diff };
    st.last[k] = { id: v.batch_id, asOf: v.data_as_of }; if (w.res === 'bad') return end({ ...base, res: 'bad', why: (w === b ? 'Zone · ' : '') + w.why, z: { rows: b ? b.n : 0, why: w === b ? w.why : 'รอ Stock ราย Lot' } });
    const x = toBatch(st, k, v, a, b), bad = a.bad.concat(x.skip || []).slice(0, 50), zr = { rows: x.loc ? x.loc.length : 0, diff: null }; if (w.res === 'hold') { const r = end({ ...base, bad, res: 'hold', why: w.why, z: { ...zr, why: 'รอ Stock ราย Lot' } }); st.hold[k] = { run: r.id, x: JSON.stringify(x) }; return r; }
    delete st.hold[k]; const y = useBatch(st, u, k, x); return end({ ...base, bad, res: 'ok', why: '', ...(k === 'D3' || k === 'D8' ? { note: y.note } : {}), z: zr });
  }
  const runSync = (st, u, o) => { if (!o.auto && !o.force) st.pno++; const out = {}; for (const k of o.only || ['D3', 'D8', 'D1', 'D6']) { if (k === 'D8' && noParts(st)) { delete st.due.D8; continue; } const r = syncOne(st, u, k, o); out[k] = { id: r.id, res: r.res, why: r.why }; if (!o.auto) st.syncAt[k] = /bad|down/.test(r.res) ? 0 : now(); } st.dv++; return out; };
  const slot = st => todayISO() + '|' + R.lastRound(now(), st.cfg.sync), needTick = st => st.tick !== slot(st) || Object.values(st.due).some(d => d.at <= now()) || st.sets.some(s => mustSpread(st, s));
  /** ถอย วันที่ทดสอบ กลับมา (เฉพาะโหมดจำลอง) = ใช้ชุดล่าสุดที่ไม่เกินวันนั้น แล้ว Sync ต่อได้ปกติ */
  function rewind(st) {
    const t = now(), b = model(st).batch, i = st.usageInfo, over = x => !!x && x.asOf > t; for (const i of [st.prodInfo, st.partInfo]) if (over(i)) i.asOf = i.at = R.lastRound(t, st.cfg.sync) + 2 * MIN; if (!over(b) && !over(i)) return false;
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
  function srcOf(st, k) { const x = curOf(st, k); if (!x) return null; const n = R.missed(x.asOf, now(), st.cfg.sync), r = n ? lastRun(st, k) : null; return { asOf: x.asOf, src: x.src, file: x.file, missed: n, why: !n ? '' : r && r.res !== 'ok' && r.start > x.at ? r.why : 'ยังไม่ได้ข้อมูลรอบ ' + hm(R.lastRound(now() - st.cfg.sync.grace * MIN, st.cfg.sync)), again: againOf(st, [k]) }; }
  const lateOf = st => ['D1', 'D6'].map(k => { const x = srcOf(st, k); return x ? x.missed : 99; }).join('|');
  const verOf = st => [st.dv, st.active, st.usageInfo ? st.usageInfo.id : ''].join('|');
  /** ตัวเลขแดงของเมนู ข้อมูล Quota */
  function badge(st) { const p = prodList(st), f = ['D1', 'D6', 'D3', 'D8'].filter(k => { const r = lastRun(st, k); return r && FAIL.test(r.res); }).length, zone = zonesOf(st).filter(z => !(z in st.zones)).length, map = waitPt(st), pool = noPool(st), shop = st.shops.filter(s => !s.pool).length, prod = p.filter(todoP).length; return { sync: f, prod, zone, map, pool, shop, role: st.users.filter(p => onP(p) && !p.role).length, n: f + prod + zone + map + pool + shop }; }
  /** กล่อง ข้อมูลล่าสุด · ทุก Role เห็นเวลาและผลของรอบล่าสุด · ปุ่มและรายการรอบที่ผ่านมาเฉพาะคนที่จัดการข้อมูลได้ · brief=1 = ถามแค่ว่าข้อมูลเปลี่ยนหรือยัง */
  const SYNCR = ['stock', 'usage', 'alias', 'map'];
  GET['/sync'] = (st, u, q) => {
    if (q.brief) return { user: sigOf(u), today: todayISO(), ver: verOf(st), late: lateOf(st), stock: srcOf(st, 'D1'), usage: srcOf(st, 'D6') }; const c = st.cfg.sync, t = now(), b = model(st).batch, prev = b && st.batches.find(x => x.id === b.prev), up = st.usagePrev && st.usagePrev.info;
    const item = (k, d) => { const s = srcOf(st, d), r = lastRun(st, k), h = k === d && st.hold[d] && st.hold[d].run, w = st.due[d]; return { data: k, asOf: s && s.asOf, src: s && s.src, file: s && s.file, missed: s ? s.missed : 99, rows: k === 'D1' ? b && b.n : k === 'D2' ? zonesOf(st).length : k === 'D3' ? st.prodInfo && st.prodInfo.n : k === 'D8' ? st.partInfo && st.partInfo.n : st.usageInfo && st.usageInfo.rows, run: r, hold: h || null, fail: !!r && FAIL.test(r.res), next: w ? w.at : R.nextRound(t, c), retry: !!w }; };
    return { at: c.at, again: againOf(st, ['D1', 'D6', 'D3', ...(noParts(st) ? [] : ['D8'])]), everyMin: c.again, can: { run: has(u, 'stock') || has(u, 'usage'), D1: has(u, 'stock'), D6: has(u, 'usage'), D3: has(u, 'alias'), D8: has(u, 'map') }, items: [item('D1', 'D1'), item('D2', 'D1'), item('D6', 'D6'), item('D3', 'D3'), item('D8', 'D8')], back: { D1: prev ? { asOf: prev.asOf } : null, D6: up ? { asOf: up.asOf } : null }, badge: badge(st), runs: SYNCR.some(r => has(u, r)) ? st.runs.filter(r => r.data !== 'D2').slice(-c.keep * 4).reverse() : [] };
  };
  /** Sync ตอนนี้ · {force:true} = รัน Batch เดิมซ้ำ (ผลเท่าเดิม) · {only:['D6']} = ปุ่ม ↻ ดึงเฉพาะยอดใช้ไป → D6.changed = จำนวน SKU ที่ Quota เปลี่ยน */
  POST['/sync/run'] = (st, u, q, b) => {
    const ks = ['D3', 'D8', 'D1', 'D6'].filter(k => !Array.isArray(b.only) || b.only.includes(k)), d6 = ks.join() === 'D6'; if (!ks.length) fail(422, 'ไม่มีข้อมูลให้ Sync', 'only'); if (!has(u, 'stock') && !has(u, 'usage') && !(d6 && canUse(u))) fail(403, 'บัญชีนี้สั่ง Sync ไม่ได้', 'forbidden');
    if (d6 && st.hold.D6) return { D6: { id: st.hold.D6.run, res: 'hold', why: 'ยอดผิดปกติ รอตรวจ', changed: 0 } }; const w = againOf(st, ks); if (!b.force && w) fail(409, 'กดได้อีกครั้ง ' + hm(w), 'wait', { at: w });
    const vis = visPools(st, u), rem = () => new Map(skusOf(st).map(k => [k, vis.map(p => quotaOf(st, p.id, k).rem).join()])), was = d6 ? rem() : null, out = runSync(st, u, { force: !!b.force, only: b.force ? ks : ks.filter(k => !againOf(st, [k])) });
    if (d6) { const nx = rem(); out.D6.changed = [...new Set([...was.keys(), ...nx.keys()])].filter(k => (was.get(k) || '') !== (nx.get(k) || '')).length; } return out;
  };
  const holdOf = (st, u, id) => { const k = ['D1', 'D6', 'D3', 'D8'].find(x => st.hold[x] && st.hold[x].run === id) || fail(404, 'ไม่มีชุดที่รอตัดสิน'); need(u, { D1: 'stock', D6: 'usage', D3: 'alias', D8: 'map' }[k]); return k; }, NAME = { D1: 'Stock ราย Lot', D6: 'ยอดใช้ไป', D3: 'รายการสินค้า', D8: 'คู่ค้า' };
  function settle(st, u, k, res, note) { const r = st.runs.find(x => x.id === st.hold[k].run), z = st.runs[st.runs.indexOf(r) + 1]; for (const x of [r, k === 'D1' && z && z.data === 'D2' ? z : null]) if (x) Object.assign(x, { res, note, end: now() }); delete st.hold[k]; log(st, u, note.split(' · ')[0], NAME[k], '', r.why); }
  POST['/sync/:id/accept'] = (st, u, q, b, p) => { const k = holdOf(st, u, p.id); useBatch(st, u, k, JSON.parse(st.hold[k].x)); settle(st, u, k, 'ok', 'ยืนยันใช้ข้อมูลนี้ · ' + u.key); return { ok: true }; };
  POST['/sync/:id/reject'] = (st, u, q, b, p) => { const k = holdOf(st, u, p.id); settle(st, u, k, 'no', 'ไม่ใช้ข้อมูลนี้ · ' + u.key); return { ok: true }; };
  /** {data:'D1'|'D6'} กลับไปใช้ชุดก่อน · Batch ที่ย้อนออกจะไม่ถูกหยิบมาใช้ซ้ำเอง รอรอบใหม่ */
  POST['/sync/rollback'] = (st, u, q, b) => {
    if (b.data === 'D3') fail(422, 'รายการสินค้าย้อนกลับไม่ได้ · ชื่อสินค้าแก้ที่ TRCLOUD'); if (b.data === 'D8') fail(422, 'รายชื่อคู่ค้าย้อนกลับไม่ได้ · ชื่อคู่ค้าแก้ที่ TRCLOUD'); const k = b.data === 'D6' ? 'D6' : 'D1'; need(u, k === 'D1' ? 'stock' : 'usage'); let to; if (k === 'D1') { const cur = model(st).batch, x = cur && st.batches.find(y => y.id === cur.prev); if (!x) fail(409, 'ไม่มีชุดก่อนให้ย้อนกลับ'); x.rows = rowsOf(x); delete x.z; pack(cur); st.active = x.id; to = x; } else { const x = st.usagePrev; if (!x) fail(409, 'ไม่มีชุดก่อนให้ย้อนกลับ'); st.usage = JSON.parse(x.lines); st.usageInfo = to = x.info; st.usagePrev = null; }
    cache = null; delete st.hold[k]; addRun(st, u, { data: k, res: 'back', asOf: to.asOf, rows: to.n || to.rows, note: 'กลับไปใช้ข้อมูล ณ ' + dhm(to.asOf) }); log(st, u, 'ย้อนกลับชุดก่อน', NAME[k], '', dhm(to.asOf)); return { ok: true, asOf: to.asOf };
  };

  /* ---------- แท็บ Stock · Available ทุก Zone (ดูอย่างเดียว ทุก Role ที่เห็นหน้านี้) ---------- */
  const ownC = st => st.conds || [], isCond = (st, c) => R.ZONE_COND.includes(c) || ownC(st).some(x => x.id === c), condZ = (st, z) => z in st.cond ? st.cond[z] : R.ZONE_COND.includes(st.condP[z]) ? st.condP[z] : R.zoneCond(z), zonesOf = st => { const b = model(st).batch; return [...new Set([...Object.keys(st.zones), ...st.loc, ...(b ? rowsOf(b).map(r => r[1]) : [])])].sort(); };
  const batchOf = (st, id) => id ? st.batches.find(x => x.id === id) || fail(404, 'ไม่พบชุดข้อมูลนี้') : model(st).batch, dayB = b => R.dn(BKK(b.asOf).slice(0, 10));
  /** แถวของแท็บ Stock: รหัส 7-11 = แถวของตัวเอง · 16152-B → แถว 16152 */
  const rowKey = (st, it) => R.resolveSku(it, st.alias).f7 ? it : R.baseSku(it);
  /** 1 ชุดใช้ได้ทั้ง 2 มุมมอง · c['สภาพ|ช่วงอายุ'] = [Available, ที่อยู่ใน Zone ที่นับเข้า Quota] */
  GET['/stock'] = (st, u, q) => {
    const b = batchOf(st, q.batch); if (!b) return { batch: null, batches: [], conds: [], rows: [], total: 0 }; const d = dayB(b), M = new Map(), zc = new Set(zonesOf(st).map(z => condZ(st, z))); let total = 0;
    for (const [it, z, m, e, qty] of rowsOf(b)) { total += qty; if (!qty) continue; const k = rowKey(st, it), f = R.resolveSku(it, st.alias), x = M.get(k) || { sku: k, name: nameOf(st, k), bc: bcOf(st, k), series: seriesOf(st, k), f7: f.f7, main: f.f7 && !f.unpaired ? f.sku : '', c: {} }; M.set(k, x); const i = R.condOf(it, condZ(st, z)) + '|' + R.ageKey(e == null ? null : e - d), y = x.c[i] ||= [0, 0]; y[0] += qty; if (st.zones[z]) y[1] += qty; }
    return { batch: { id: b.id, asOf: b.asOf, src: b.src, latest: b.id === st.active }, batches: st.batches.map(x => ({ id: x.id, asOf: x.asOf, src: x.src, active: x.id === st.active })).sort((x, y) => y.asOf - x.asOf), conds: ownC(st).filter(x => zc.has(x.id)).map(x => ({ id: x.id, name: x.name })), rows: [...M.values()], total };
  };
  GET['/stock/:sku'] = (st, u, q, b0, p) => {
    const b = batchOf(st, q.batch) || fail(404, 'ยังไม่มีข้อมูล Stock'), d = dayB(b), G = new Map(); let quota = 0; for (const [it, z, m, e, qty] of rowsOf(b)) if (qty && rowKey(st, it) === p.sku) { const k = [it, z, m, e].join('|'), x = G.get(k); if (st.zones[z] && m != null && e != null) quota += qty; if (x) x.qty += qty; else G.set(k, { item: it, zone: z, mfg: m == null ? null : R.iso(m), exp: e == null ? null : R.iso(e), left: e == null ? null : e - d, age: R.ageKey(e == null ? null : e - d), qty, cond: R.condOf(it, condZ(st, z)), on: !!st.zones[z] }); }
    const f = R.resolveSku(p.sku, st.alias), main = f.f7 ? (f.unpaired ? '' : f.sku) : p.sku; return { sku: p.sku, name: nameOf(st, p.sku), bc: bcOf(st, p.sku), series: seriesOf(st, p.sku), f7: f.f7, main, quota, inQuota: !!main && model(st).L.bySku.has(main), lots: [...G.values()].sort((x, y) => (x.left == null ? 1e9 : x.left) - (y.left == null ? 1e9 : y.left) || y.qty - x.qty) };
  };

  /* ---------- สินค้า: ชื่อจาก TRCLOUD + ข้อมูลที่ TRCLOUD เก็บไม่ได้ (Nick Name · Series · Sub Series · รหัส 7-11 · ราคาปลีก · รูป · ช่องทางที่ใส่ Quota ได้) ---------- */
  /** ในข้อมูลจำลอง คู่รหัสเก็บเป็น alias[รหัส] = {sku} · ฝั่ง Server = products.codes_711 · inUse = มี Stock หรือ Quota · isNew = มาใหม่จาก TRCLOUD ยังไม่เติมข้อมูล */
  function prodRows(st) {
    const M = new Map(), b = model(st).batch, day = todayISO(), use = new Set(skusOf(st).map(R.baseSku)), pr = x => x ? { v: x.v, from: x.from } : null;
    const get = (k, un) => { let x = M.get(k); if (!x) { const m = un ? {} : pmOf(st, k); M.set(k, x = { sku: k, name: nameOf(st, k), nick: m.nick || '', bc: un ? '' : bcOf(st, k), series: un ? '' : seriesOf(st, k), sub: un ? '' : (st.series[k] || {}).sub || '', only: un ? '' : onlyOf(st, k), codes: [], price: pr(R.priceAt(m.price, day)), next: pr(R.priceNext(m.price, day)), thumb: m.img || '', stock: 0, inUse: !un && use.has(k), isNew: isNew(m), rev: m.rev || 0, un: !!un }); } return x; };
    for (const [it, , , , q] of b ? rowsOf(b) : []) { const f = R.resolveSku(it, st.alias), x = f.unpaired ? get(it, true) : get(R.baseSku(f.sku)); x.stock += q; } for (const k in st.series) if (!(k in st.alias)) get(k); for (const k in st.products) if (!R.resolveSku(k, st.alias).f7) get(R.baseSku(k));
    for (const c in st.alias) if (st.alias[c].sku) get(st.alias[c].sku).codes.push(c); else get(c, true); for (const x of M.values()) { x.codes.sort(); x.inUse ||= x.stock > 0; } return [...M.values()].sort((a, c) => c.un - a.un || c.isNew - a.isNew || c.inUse - a.inUse || (a.sku < c.sku ? -1 : 1));
  }
  const prodList = st => model(st).pd ||= prodRows(st), prodOf = (st, k) => prodList(st).find(r => r.sku === k) || fail(404, 'ไม่พบสินค้า ' + k), serNo = r => !r.un && !r.isNew && !r.series;
  /** งานของหน้านี้ = สินค้าใหม่ + ไม่ระบุ Series (เฉพาะที่มี Stock หรือ Quota) + รหัส 7-11 ยังไม่จับคู่ · SKU เดียวนับครั้งเดียว → ตัวเลขที่เมนู */
  const todoP = r => r.un || r.isNew || (r.inUse && !r.series);
  GET['/products'] = (st, u) => {
    needPage(u, 'prod'); const rows = prodList(st), l = rows.filter(r => r.un || r.inUse || r.isNew), c = f => l.filter(f).length, i = st.prodInfo; return { rows, pools: poolsBy(st).filter(p => has(u, 'alias') || rows.some(r => r.only === p.id)).map(p => ({ id: p.id, name: p.name })), only711: st.cfg.only711, info: st.seriesInfo, sync: i && { asOf: i.asOf, at: i.at, n: i.n }, count: { all: c(r => !r.un), new: c(r => r.isNew), none: c(serNo), un: c(r => r.un), noimg: c(r => !r.un && !r.thumb), noprice: c(r => !r.un && !r.price) } };
  };
  const HIST = { 'แก้ข้อมูลสินค้า': '', 'เปลี่ยนรูปสินค้า': '', 'ลบรูปสินค้า': '', 'สินค้าใหม่จาก TRCLOUD': '', 'ไม่ต้องเติมข้อมูล': '', 'แก้ Series': 'series', 'แก้ Barcode': 'bc', 'Quota เฉพาะช่องทาง': 'only' };   // 3 ตัวท้าย = ประวัติก่อน v1.11.31
  /** รายละเอียด 1 SKU: + ราคาทุกช่วง (ใหม่ → เก่า) + ประวัติแก้ไข 5 รายการล่าสุด */
  GET['/products/:sku'] = (st, u, q, b, p) => {
    needPage(u, 'prod'); const r = prodOf(st, p.sku), m = pmOf(st, r.sku), day = todayISO(), c = R.priceAt(m.price, day); return { ...r, first: m.first || null, by: m.by || '', at: m.at || null, prices: r.un ? [] : (m.price || []).slice().reverse().map(x => ({ ...x, state: x === c ? 'now' : x.from > day ? 'next' : '' })), hist: st.audit.filter(a => a.ref === r.sku && a.act in HIST).slice(-5).reverse().map(a => ({ at: a.at, by: a.by, act: a.act, file: a.file || '', d: a.d || (HIST[a.act] ? [[HIST[a.act], a.from, a.to]] : []) })) };
  };
  /** ตั้ง Quota เฉพาะช่องทาง ของ SKU ('' = ทุกช่องทาง) · ก้อนที่ยังใช้ได้ = คงเหลือเท่าเดิม · ก้อนใหม่ = เริ่มที่ 0 · ก้อนที่ใช้ไม่ได้แล้ว = ตัด Quota ออก (ลงประวัติ) */
  function setOnly(st, u, k, v, quiet) {
    const o = onlyOf(st, k); if (v === o) return 0; if (v && !st.pools.some(p => p.id === v)) fail(400, 'ไม่พบช่องทาง ' + v); const mine = x => R.baseSku(x) === k, hit = st.sets.find(s => s.status === 'submitted' && Object.keys(s.lines).some(mine)); if (hit) fail(409, k + ' อยู่ในรายการ ' + hit.no + ' ที่รออนุมัติ เปลี่ยนหลังรายการนี้เสร็จ');
    const U0 = model(st).U.used, ks = [...new Set([k, ...st.pools.flatMap(p => [...Object.keys(st.quota[p.id] || {}), ...Object.keys(U0[p.id] || {})])])].filter(mine), at = (U, p, x) => (U[p] || {})[x] || 0, was = new Set(st.pools.filter(p => naOf(st, k, p)).map(p => p.id)); if (v === defOnly(st, k)) delete st.only[k]; else st.only[k] = v; cache = null; const U1 = model(st).U.used;
    for (const p of st.pools) for (const x of ks) {
      const q = st.quota[p.id] ||= {}, b = st.base[p.id] ||= {}, n0 = at(U0, p.id, x), n1 = at(U1, p.id, x); if (naOf(st, k, p)) { if ((q[x] || 0) - n0) log(st, u, 'ตัด Quota', x + ' ' + p.id, (q[x] || 0) - n0, 0); for (const y of [st.quota, st.base, st.mid]) if (y[p.id]) delete y[p.id][x]; continue; }
      if (was.has(p.id)) { q[x] = b[x] = n1; if (st.mid[p.id]) delete st.mid[p.id][x]; } else if (n1 !== n0) { q[x] = (q[x] || 0) + n1 - n0; b[x] = (b[x] || 0) + n1 - n0; }
    }
    for (const s of st.sets) if (s.status === 'draft' || (s.status === 'approved' && !s.effectiveAt)) dropNa(st, s); if (!quiet) log(st, u, 'Quota เฉพาะช่องทาง', k, o || 'ทุกช่องทาง', v || 'ทุกช่องทาง'); cache = null; return 1;
  }
  /** ตัดช่องที่ใช้กับ SKU นั้นไม่ได้ออกจากชุด */
  function dropNa(st, s) { for (const k in s.lines) { const l = s.lines[k]; for (const p of st.pools) if (naOf(st, k, p)) for (const o of ['nw', 'ed', 'pre', 'cur']) if (l[o]) delete l[o][p.id]; tidy(s, k); } }
  const PFN = { sku: 'SKU', name: 'ชื่อสินค้า', nick: 'Product Nick Name', bc: 'Barcode', codes: 'รหัส 7-11', series: 'Series', sub: 'Sub Series', only: 'ใส่ Quota ได้', price: 'ราคาปลีก', new: 'สินค้าใหม่' };
  /** Audit 1 บรรทัดต่อ SKU ที่เปลี่ยน · d = [[ช่อง, เดิม, ใหม่], …] */
  function put1(st, u, k, d, act, file) { log(st, u, act || 'แก้ข้อมูลสินค้า', k, '', d.map(x => PFN[x[0]] + ': ' + (x[1] || '–') + ' → ' + (x[2] || '–')).join(' · ')); Object.assign(st.audit[st.audit.length - 1], { d }, file ? { file } : {}); }
  const bath = v => R.fmt(Math.floor(v)) + (v % 1 ? (v % 1).toFixed(2).slice(1) : ''), revChk = (st, k, rev) => { const m = pmOf(st, k); if (rev != null && +rev !== (m.rev || 0)) fail(409, (m.by || 'คนอื่น') + ' บันทึก ' + k + ' ไปก่อนแล้วเมื่อ ' + dhm(m.at) + ' · เปิดใหม่แล้วแก้อีกครั้ง', 'changed', { sku: k, by: m.by, at: m.at, rev: m.rev }); }, touch = (st, u, k) => { const m = pmSet(st, k); m.rev = (m.rev || 0) + 1; m.by = u.key; m.at = now(); return m; };
  /** อ่านสิ่งที่ส่งมา → สิ่งที่จะเปลี่ยนทั้งหมด (ยังไม่เขียน) · ตรวจก่อนยืนยันและตอนบันทึกใช้ตัวนี้ตัวเดียว สรุปจึงตรงกับที่บันทึก
      จากแผง: ส่งเฉพาะช่องที่แก้ ค่าว่าง = ล้าง · ช่องไหนผิด = 4xx ไม่บันทึกเลย · จากไฟล์ (file): ช่องว่าง = ไม่เปลี่ยน · ช่องที่ผิดข้ามเฉพาะช่องนั้นพร้อมแถวและสาเหตุ
      kind ของไฟล์: export = ไฟล์จาก Export · trcloud = Product Master (SKU ที่ยังไม่มี = เพิ่ม) · code = ชีต Code7-11 */
  function prodPlan(st, b) {
    const file = !!b.file, make = b.makeSeries, day = todayISO(), P = { diff: [], skip: [], add: [], news: [], dup: [], say: '', own: {} }, at = {}, rows = [], clean = l => [...new Set((Array.isArray(l) ? l : String(l || '').split(/[,;\s]+/)).map(x => String(x).trim()).filter(Boolean))], pnm = id => id ? poolName(st)(id) : 'ทุกช่องทาง';
    for (const r of b.rows || []) { const k = String(r.sku || '').trim(); if (!k || (file && R.baseSku(k) !== k)) continue; const x = at[k]; if (!x) { rows.push(at[k] = { ...r, sku: k }); continue; } for (const f of ['name', 'nick', 'barcode', 'series', 'sub', 'price']) if ((x[f] == null || x[f] === '') && r[f]) x[f] = r[f]; if (r.codes_711 != null) x.codes_711 = clean(x.codes_711).concat(clean(r.codes_711)); }   // SKU เดียวหลายแถว = ใช้ค่าแรกที่ไม่ว่าง
    if (file && !rows.length) fail(422, 'ไม่มีแถวที่มีรหัสสินค้า'); const have = new Map(prodList(st).filter(r => !r.un).map(r => [r.sku, r])), L = {}, want = new Map(); for (const r of have.values()) if (r.codes.length) L[r.sku] = r.codes; P.rows = rows.length;
    /* Series / Sub Series: ใช้ชื่อในรายการกลาง · ยังไม่มี = จดไว้สร้าง (make = false → ข้ามช่องนั้น) */
    const serIn = v => { const x = byName(st.serList, v); if (x) return x.name; if (make === false) return null; const k = R.nameKey(v), y = want.get(k); if (y) return y.name; want.set(k, { name: v, subs: [] }); P.news.push({ series: v, sub: '' }); return v; };
    const subIn = (s, v) => { const x = byName(st.serList, s), y = x && byName(x.subs, v); if (y) return y.name; if (make === false) return null; const k = R.nameKey(s), w = want.get(k) || want.set(k, { name: s, subs: [] }).get(k), z = byName(w.subs, v); if (z) return z.name; w.subs.push({ name: v }); P.news.push({ series: s, sub: v }); return v; };
    for (const r of rows) {
      const k = r.sku, o = have.get(k), was = o || { nick: '', bc: '', series: '', sub: '', only: '', price: null, next: null }, put = (f, from, to, v, x) => P.diff.push({ sku: k, f, name: PFN[f], from, to, v, ...x }), miss = (f, v, why) => { if (!file) fail(422, why, f === 'series' || f === 'sub' ? 'noseries' : f); P.skip.push({ row: r.row || 0, sku: k, f, name: PFN[f], v: String(v), why }); };
      if (!o) { if (!file) fail(404, 'ไม่พบสินค้า ' + k); if (b.kind === 'export') { miss('sku', k, 'ไม่มี SKU นี้ในระบบ สร้างที่ TRCLOUD ก่อน'); continue; } if (b.kind !== 'code') P.add.push({ sku: k, name: R.cleanName(r.name) || k }); } if (!file) revChk(st, k, r.rev);
      if (r.nick != null) { const v = R.cleanName(r.nick); if (v.length > 200) miss('nick', v.slice(0, 20) + '…', 'Nick Name ยาวเกิน 200 ตัวอักษร'); else if ((v || !file) && v !== was.nick) put('nick', was.nick, v, v); }
      if (r.barcode != null || (file && R.barIn(r.name))) { const raw = String(r.barcode == null ? '' : r.barcode).trim(), v = (raw && R.barOk(r.barcode)) || (file ? R.barIn(r.name) : ''); if (raw && !v) miss('bc', raw, 'Barcode ไม่ครบหลัก' + (/e\+/i.test(raw) ? ' (Excel ตัดเลขท้าย)' : '')); else if ((v || !file) && v !== was.bc) put('bc', was.bc, v, v); }
      if (r.codes_711 != null) { const c = clean(r.codes_711), w = L[k] || [], v = file ? [...new Set(w.concat(c))] : c; if (v.slice().sort().join() !== w.slice().sort().join()) { L[k] = v; put('codes', w.join(', '), v.join(', '), v); } }
      let s = was.series, sb = was.sub, no = 0; const isN = P.news.length, ws = r.series == null ? null : R.cleanName(r.series), wb = r.sub == null ? null : R.cleanName(r.sub);
      if (ws !== null && (ws || !file)) { const v = ws ? R.nameKey(ws) === R.nameKey(s) ? s : serIn(ws) : ''; if (v === null) { no = 1; miss('series', ws, 'ยังไม่มี Series นี้ในรายการ'); } else if (v !== s) { s = v; sb = ''; } }
      if (wb !== null && (wb || !file)) { if (!wb) sb = ''; else if ((!s && !no) || (file && !ws && R.nameKey(wb) !== R.nameKey(sb) && !byName((byName(st.serList, s) || { subs: [] }).subs, wb))) miss('sub', wb, 'มี Sub Series แต่ไม่มี Series');   // แถวที่ไม่บอก Series สร้าง Sub Series ใหม่ไม่ได้
         else { const v = no ? null : R.nameKey(wb) === R.nameKey(sb) && s === was.series ? sb : subIn(s, wb); if (v === null) miss('sub', wb, 'ยังไม่มี Sub Series นี้ในรายการ'); else sb = v; } }
      if (!file && make !== true && P.news.length > isN) fail(422, 'ยังไม่มี ' + (P.news[isN].sub ? 'Sub Series ' + P.news[isN].sub : 'Series ' + P.news[isN].series) + ' ในรายการ สร้างก่อน', 'noseries'); if (s !== was.series) put('series', was.series, s, s, { mk: P.news.some(x => !x.sub && x.series === s) }); if (sb !== was.sub) put('sub', was.sub, sb, sb, { mk: P.news.some(x => x.sub === sb && x.series === s) });
      if (r.only != null && String(r.only) !== was.only) { const v = String(r.only); if (v && !st.pools.some(p => p.id === v)) fail(400, 'ไม่พบช่องทาง ' + v); put('only', pnm(was.only), pnm(v), v); }
      if (r.price && r.price.v != null && String(r.price.v).trim() !== '') {
        const bad = R.priceBad(r.price.v), v = Math.round(R.toPrice(r.price.v) * 100) / 100, c = was.price, nx = was.next, from = !r.price.from || (file && c && r.price.from === c.from) ? day : String(r.price.from);   // ไฟล์จาก Export ที่แก้แต่ราคา วันเริ่มยังเป็นของราคาเดิม = เริ่มวันนี้
        if (bad) miss('price', r.price.v, bad); else if (file && c && c.v === v) { /* เท่าราคาที่ใช้อยู่ = ไม่เปลี่ยน */ } else if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || Number.isNaN(R.dn(from))) miss('price', from, 'วันเริ่มใช้ราคาไม่ถูกต้อง'); else if (from < day) miss('price', from, 'วันเริ่มใช้ราคาย้อนหลังไม่ได้');
        else { const x = from > day ? nx : c; if (!(x && x.v === v && (from <= day || x.from === from))) put('price', x ? bath(x.v) + (from > day ? ' เริ่ม ' + dText(x.from, 1) : '') : '', bath(v) + ' เริ่ม ' + dText(from, 1), { v, from }); }
      }
    }
    for (const k of Object.keys(L).sort()) for (const c of L[k]) { if (P.own[c] && P.own[c] !== k) P.dup.push({ code: c, skus: [P.own[c], k] }); else if (c === k || (c in st.products && !R.resolveSku(c, st.alias).f7)) P.dup.push({ code: c, skus: [k], main: true }); else P.own[c] = k; }
    P.say = P.dup.slice(0, 3).map(d => d.main ? d.code + ' เป็นรหัสสินค้าหลักอยู่แล้ว' : d.code + ' อยู่ทั้ง ' + d.skus.join(' และ ')).join(' · '); return P;
  }
  /** {rows:[{sku, rev?, nick?, barcode?, codes_711?:[…], series?, sub?, only?, price?:{v, from?}, filled?, row?}], only711?, makeSeries?, file?, kind?, check?}
      only = ใส่ Quota ได้เฉพาะช่องทาง ('' = ทุกช่องทาง) · rev = รุ่นที่เปิดดูอยู่ ไม่ตรง = 409 'changed' · Series ที่ไม่มีในรายการ = 422 'noseries' (makeSeries true = สร้างให้ · false = ข้ามช่องนั้น)
      รหัส 7-11 เดียวอยู่ 2 SKU = 422 'dup' ไม่บันทึกเลย · check = ตรวจอย่างเดียว คืน diff[] · newSeries[] · skip[] */
  PUT['/products'] = { read: b => !!b.check, fn: (st, u, q, b) => {
    need(u, 'alias', 'บัญชีนี้แก้ข้อมูลสินค้าไม่ได้'); const file = !!b.file, P = prodPlan(st, b), by = new Map(); for (const d of P.diff) (by.get(d.sku) || by.set(d.sku, []).get(d.sku)).push(d);
    if (b.check) { const N = b.makeSeries === false ? prodPlan(st, { ...b, makeSeries: true }).news : P.news; return { file: b.file || '', kind: b.kind || '', rows: P.rows, n: P.diff.length, skus: by.size, add: P.add.length, diff: P.diff.map(({ v, ...d }) => d), newSeries: N, skip: P.skip, dup: P.dup, say: P.say }; }
    if (P.dup.length) fail(422, 'รหัส 7-11 ซ้ำ: ' + P.say, 'dup', { dup: P.dup }); if (P.news.length && b.makeSeries !== true) fail(422, 'มี Series ใหม่ ' + P.news.length + ' รายการ ยืนยันก่อนสร้าง', 'noseries', { newSeries: P.news }); const rev = {}; let n = P.diff.length;
    for (const x of P.add) { st.products[x.sku] ||= x.name; const m = pmSet(st, x.sku); m.src = 'trcloud'; m.first = now(); if (!st.prodInfo) m.filled = m.first; }   // Portal เคยส่งรายการมาแล้ว = SKU ในไฟล์ที่ยังไม่มีคือสินค้าใหม่
    for (const x of P.news) { let s = byName(st.serList, x.series); if (!s) st.serList.push(s = { id: 's' + st.seq++, name: x.series, subs: [] }); if (x.sub) s.subs.push({ id: 's' + st.seq++, name: x.sub }); }
    if (P.diff.some(d => d.f === 'codes')) { for (const c of Object.keys(st.alias)) if (st.alias[c].sku && !P.own[c]) { if (/^8\d{5,6}$/.test(c)) st.alias[c] = { ...st.alias[c], sku: '' }; else delete st.alias[c]; } for (const c in P.own) { const o = st.alias[c] || {}; if (o.sku !== P.own[c]) st.alias[c] = { sku: P.own[c], name: o.name || st.products[c] || '' }; } cache = null; }
    for (const [k, l] of by) {
      const day = todayISO(), m = touch(st, u, k); rev[k] = m.rev; for (const { f, v } of l) {
        if (f === 'nick') { if (v) m.nick = v; else delete m.nick; } else if (f === 'bc') { if (v) st.barcode[k] = v; else delete st.barcode[k]; } else if (f === 'series') { st.series[k] = { ...st.series[k], s: v, sub: '' }; if (v && isNew(m)) m.filled = m.at; } else if (f === 'sub') st.series[k] = { ...(st.series[k] || { s: '' }), sub: v };
        else if (f === 'only') setOnly(st, u, k, v, true); else if (f === 'price') m.price = (m.price || []).filter(x => x.from !== v.from && !(v.from > day && x.from > day)).concat({ ...v, by: u.key, at: m.at }).sort((x, y) => x.from < y.from ? -1 : 1);   // วันเดียวกัน = แทนของวันนั้น · ตั้งล่วงหน้าได้ 1 ช่วง
      } put1(st, u, k, l.map(d => [d.f, d.from, d.to]), '', b.file);
    }
    if (!file) for (const r of b.rows || []) if (r.filled && isNew(pmOf(st, r.sku))) { const m = touch(st, u, r.sku); m.filled = m.at; rev[r.sku] = m.rev; put1(st, u, r.sku, [], 'ไม่ต้องเติมข้อมูล'); n++; }
    if (typeof b.only711 === 'boolean' && b.only711 !== st.cfg.only711) { log(st, u, 'ตั้งค่า', 'รหัส 7-11 นับให้ 7-11 เท่านั้น', st.cfg.only711, b.only711); st.cfg.only711 = b.only711; n++; }
    if (file) { st.seriesInfo = { at: now(), by: u.key, file: b.file }; log(st, u, 'นำเข้าข้อมูลสินค้า', b.file, '', n + ' ช่อง · ' + by.size + ' SKU' + (P.add.length ? ' · เพิ่ม ' + P.add.length + ' SKU' : '')); } cache = null; return { ok: true, changed: n, skus: by.size, add: P.add.length, skip: P.skip.length, ...(file ? {} : { rev }) };
  } };

  /* ---------- รายการ Series กลาง · Series 1 รายการมี Sub Series ของตัวเอง ---------- */
  const serFind = (st, id) => st.serList.find(x => x.id === id) || fail(404, 'ไม่พบ Series นี้'), subFind = (s, id) => s.subs.find(x => x.id === id) || fail(404, 'ไม่พบ Sub Series นี้');
  const serUse = st => { const o = {}; for (const k in st.series) { const { s, sub } = st.series[k]; if (!s) continue; const x = o[s] ||= { n: 0, subs: {} }; x.n++; if (sub) x.subs[sub] = (x.subs[sub] || 0) + 1; } return o; };
  /** ชื่อใหม่ที่ใช้ได้ · ซ้ำ (ไม่สนตัวพิมพ์และช่องว่าง) = 409 'dup' */
  function newName(l, v, what, me) { const nm = R.cleanName(v); if (!nm) fail(422, 'ใส่ชื่อก่อน', 'name'); if (nm.length > 60) fail(422, 'ชื่อยาวเกิน 60 ตัวอักษร', 'name'); if (l.some(x => x !== me && R.nameKey(x.name) === R.nameKey(nm))) fail(409, 'มี ' + what + ' นี้แล้ว', 'dup'); return nm; }
  const NOED = 'บัญชีนี้แก้ข้อมูลสินค้าไม่ได้', byTh = (a, b) => a.name.localeCompare(b.name, 'th');
  GET['/series'] = (st, u) => { needPage(u, 'prod'); const U = serUse(st); return { series: st.serList.map(x => { const o = U[x.name] || { n: 0, subs: {} }; return { id: x.id, name: x.name, n: o.n, subs: x.subs.map(y => ({ id: y.id, name: y.name, n: o.subs[y.name] || 0 })).sort(byTh) }; }).sort(byTh) }; };
  POST['/series'] = (st, u, q, b) => { need(u, 'alias', NOED); const x = { id: 's' + st.seq++, name: newName(st.serList, b.name, 'Series'), subs: [] }; st.serList.push(x); log(st, u, 'สร้าง Series', x.name, '', x.name); return { id: x.id, name: x.name }; };
  /** เปลี่ยนชื่อ = ทุก SKU ใน Series เปลี่ยนตาม (ฝั่ง Server เก็บเป็น series_id จึงแก้ที่เดียว) */
  PUT['/series/:id'] = (st, u, q, b, p) => { need(u, 'alias', NOED); const x = serFind(st, p.id), was = x.name, nm = newName(st.serList, b.name, 'Series', x); for (const k in st.series) if (st.series[k].s === was) st.series[k] = { ...st.series[k], s: nm }; x.name = nm; log(st, u, 'เปลี่ยนชื่อ Series', nm, was, nm); return { ok: true, name: nm }; };
  DEL['/series/:id'] = (st, u, q, b, p) => { need(u, 'alias', NOED); const x = serFind(st, p.id), k = (serUse(st)[x.name] || { n: 0 }).n; if (k) fail(409, 'ลบ ' + x.name + ' ไม่ได้ ยังมี ' + k + ' SKU ใช้อยู่', 'used', { n: k }); st.serList = st.serList.filter(y => y !== x); log(st, u, 'ลบ Series', x.name, x.name, ''); return { ok: true }; };
  POST['/series/:id/subs'] = (st, u, q, b, p) => { need(u, 'alias', NOED); const s = serFind(st, p.id), x = { id: 's' + st.seq++, name: newName(s.subs, b.name, 'Sub Series') }; s.subs.push(x); log(st, u, 'สร้าง Sub Series', s.name, '', x.name); return x; };
  PUT['/series/:id/subs/:sub'] = (st, u, q, b, p) => { need(u, 'alias', NOED); const s = serFind(st, p.id), x = subFind(s, p.sub), was = x.name, nm = newName(s.subs, b.name, 'Sub Series', x); for (const k in st.series) if (st.series[k].s === s.name && st.series[k].sub === was) st.series[k] = { ...st.series[k], sub: nm }; x.name = nm; log(st, u, 'เปลี่ยนชื่อ Sub Series', s.name, was, nm); return { ok: true, name: nm }; };
  DEL['/series/:id/subs/:sub'] = (st, u, q, b, p) => { need(u, 'alias', NOED); const s = serFind(st, p.id), x = subFind(s, p.sub), k = (serUse(st)[s.name] || { subs: {} }).subs[x.name] || 0; if (k) fail(409, 'ลบ ' + x.name + ' ไม่ได้ ยังมี ' + k + ' SKU ใช้อยู่', 'used', { n: k }); s.subs = s.subs.filter(y => y !== x); log(st, u, 'ลบ Sub Series', s.name, x.name, ''); return { ok: true }; };

  /* ---------- รูปสินค้า: state เก็บแค่รุ่นของรูป (v) ตัวรูปอยู่คนละที่ (โหมดจำลอง = IndexedDB แยก key ต่อ SKU · จริง = Object Storage) ---------- */
  PUT['/products/:sku/image'] = (st, u, q, b, p) => { need(u, 'alias', NOED); const r = prodOf(st, p.sku); if (r.un) fail(422, 'จับคู่รหัส 7-11 นี้กับ SKU หลักก่อน'); revChk(st, r.sku, b.rev); if (!b.v) fail(422, 'ไม่มีไฟล์รูป', 'image'); const m = touch(st, u, r.sku), was = m.img || ''; m.img = String(b.v); put1(st, u, r.sku, [], 'เปลี่ยนรูปสินค้า'); return { ok: true, rev: m.rev, thumb: m.img, was }; };
  DEL['/products/:sku/image'] = (st, u, q, b, p) => { need(u, 'alias', NOED); const r = prodOf(st, p.sku); revChk(st, r.sku, q.rev); if (!r.thumb) return { ok: true, rev: r.rev, was: '' }; const m = touch(st, u, r.sku), was = m.img; delete m.img; put1(st, u, r.sku, [], 'ลบรูปสินค้า'); return { ok: true, rev: m.rev, was }; };

  /* ---------- ข้อมูลลูกค้าและช่องทางขาย: คู่ค้า · กลุ่มลูกค้า · Type ---------- */
  const NOEDM = 'บัญชีนี้แก้ข้อมูลลูกค้าไม่ได้', needM = u => need(u, 'map', NOEDM);
  /** เห็นเฉพาะช่องทางของตัวเอง · กลุ่มที่ยังไม่เลือกช่อง / ตามเอกสาร = เห็นเมื่อดูแลช่องทางนั้น · รอจัดกลุ่มและ ไม่ใช่ลูกค้า = เฉพาะคนที่เห็นทุกช่องทาง */
  const seesG = (st, u, g) => u.all || (!!g && (g.pool && g.pool !== '*' ? u.pools.includes(g.pool) : st.pools.some(p => p.group === g.ch && u.pools.includes(p.id))));
  const poolTx = (st, v) => v === '' ? 'ยังไม่เลือก' : v === '*' ? 'ตามเอกสาร' : v === '-' ? 'ไม่นับ Quota' : poolName(st)(v), SALE = { consign: 'ฝากขาย', credit: 'ขายขาด', '': '–' }, poolG = (st, g) => st.pools.find(p => p.id === g.pool) || null;
  /** แบบขายที่แสดงของกลุ่ม: MT ตั้งเองได้ (มีช่องทาง Quota ของ MT แล้ว = เก็บที่ช่องทาง ยังไม่มี = เก็บที่กลุ่ม) · TT ECOM Export = ขายขาดเสมอ · นอกนั้นไม่มี */
  const mtPool = (st, g) => { const p = poolG(st, g); return p && p.group === 'MT' ? p : null; }, saleBox = (st, g) => mtPool(st, g) || g, saleNow = (st, g) => g.ch === 'MT' ? saleAt(saleBox(st, g), todayISO()) || (saleOf(saleBox(st, g)) ? 'credit' : '') : ['TT', 'ECOM', 'Export'].includes(g.ch) ? 'credit' : '';
  /** Type และ Sub Type เป็นชื่อ · ของคู่ค้า: ตั้งเอง หรือตามกลุ่ม */
  const tyT = (st, id) => st.types.find(t => t.id === id) || null, tyTx = (st, x) => { const t = x && tyT(st, x.ty); return { type: t ? t.name : '', sub: ((t && t.subs.find(s => s.id === x.sub)) || { name: '' }).name }; }, tyOf = (st, p) => p.ty ? p : groupOf(st, p.g), partOf = (st, u, id) => { const p = st.partners[id]; return p && seesG(st, u, groupOf(st, p.g)) ? p : fail(404, 'ไม่พบคู่ค้า ID ' + id); }, brOf = p => p.br == null ? R.branchOf(p.name) : p.br;
  /** ผู้ขาย ไม่ใช่ลูกค้า และลูกค้าทั่วไปของ ECOM ไม่แสดงในหน้าลูกค้า (พิมพ์ ID ตรงตัวยังเจอ) */
  const hideG = g => g.ch === 'none' || g.sys === 'ecom';
  /** เอกสารที่ยังไม่หัก Quota ต่อคู่ค้า */
  const waitBy = st => { const c = model(st); if (!c.wb) { c.wb = {}; for (const l of c.U.parked) if (l.pc && st.partners[l.pc]) { const x = c.wb[l.pc] ||= { lines: 0, qty: 0 }; x.lines++; x.qty += l.net; } } return c.wb; };
  /* สถานะการขาย (v1.11.36) · กลุ่มยกเลิก = ทุก ID ในกลุ่มยกเลิกตาม รวม ID ที่เข้ามาทีหลัง · ไม่มีผลกับการหัก Quota และ Sync ไม่แตะ */
  const offOf = (st, p) => { const a = p.off, g = groupOf(st, p.g), b = g && g.off; return b && (!a || b.from <= a.from) ? { ...b, g: true } : a || null; }, isOff = o => !!o && o.from <= todayISO(), offTx = o => o ? 'ยกเลิกการขาย ตั้งแต่ ' + dText(o.from, 1) + ' · ' + o.why : 'ขายอยู่';
  /** รอจัดกลุ่ม · รายที่ยกเลิกการขายแล้วไม่นับ เว้นแต่มีเอกสารที่ยังไม่หัก Quota */
  const todoPt = (st, id) => { const p = st.partners[id]; return !p.g && (!isOff(p.off) || !!waitBy(st)[id]); }, waitPt = st => Object.keys(st.partners).filter(id => todoPt(st, id)).length;
  /** {status: 'active' | 'stopped', from, reason} → [เดิม, ใหม่] ของประวัติ หรือ null เมื่อไม่เปลี่ยน · bad(เรื่อง, ข้อความ) = แจ้งว่าใช้ไม่ได้ */
  function setOff(u, x, b, bad) {
    const was = x.off || null; if (b.status === 'active') { if (!was) return null; delete x.off; return [offTx(was), offTx(null)]; } if (b.status !== 'stopped') return bad('status', 'สถานะใช้ได้แค่ ขายอยู่ หรือ ยกเลิกการขาย');
    const from = String(b.from || (was || {}).from || todayISO()), why = R.cleanName(b.reason || (was || {}).why || '').slice(0, 120); if (!R.isDay(from)) return bad('from', 'วันที่มีผลไม่ถูกต้อง'); if (!why) return bad('reason', 'ใส่เหตุผลที่ยกเลิกการขายก่อน'); if (was && was.from === from && was.why === why) return null;
    x.off = { from, why, by: u.key, at: now() }; return [offTx(was), offTx(x.off)];
  }
  const offBad = (f, why) => fail(422, why, f);
  /** เอกสารขาย (ไม่รวมใบลดหนี้และใบที่ยกเลิก) ลงวันที่หลังวันยกเลิก: จำนวนใบต่อคู่ค้า p และต่อกลุ่ม g */
  const afterBy = st => {
    const c = model(st); if (c.af) return c.af; const p = {}, g = {}, F = st.groups.some(x => x.off) ? finder(st) : null, put = (o, k, d) => (o[k] ||= new Set()).add(d);
    if (F || Object.values(st.partners).some(x => x.off)) for (const l of st.usage) { if (l.type === 'CN' || R.CANCEL.test(l.status || '')) continue; const x = l.pc && st.partners[l.pc], o = x && offOf(st, x), y = F && F.group(l); if (o && l.date > o.from) put(p, l.pc, l.doc); if (y && y.off && l.date > y.off.from) put(g, y.id, l.doc); }
    const len = o => Object.fromEntries(Object.entries(o).map(([k, s]) => [k, s.size])); return c.af = { p: len(p), g: len(g) };
  };
  const offRow = (o, n) => ({ status: o ? 'stopped' : 'active', off: isOff(o), from: o ? o.from : '', reason: o ? o.why : '', by_group: !!(o && o.g), after_stop: n || 0 });
  /** ช่องทาง Quota ที่กลุ่มที่ใช้อยู่ยกเลิกการขายครบทุกกลุ่ม → ของที่ยังค้าง: Quota เหลือ (qty) และ Sales In ตั้งแต่เดือนแรกหลังวันมีผล (plan) · ระบบไม่ล้างให้เอง · ยังมีกลุ่มที่ขายอยู่ = null */
  function heldOf(st, id) {
    const l = st.groups.filter(g => g.pool === id), p = st.pools.find(x => x.id === id); if (!p || !l.length || l.some(g => !g.off)) return null; const t = todayISO(), day = l.reduce((a, g) => g.off.from > a ? g.off.from : a, ''), a = day > t ? day : t, m = a.slice(8) === '01' && a > t ? a.slice(0, 7) : R.addMonth(a.slice(0, 7), 1), y0 = +m.slice(0, 4), shops = new Set(st.shops.filter(s => s.pool === id).map(s => s.id)); let plan = 0;
    for (const y of new Set(st.plans.map(x => x.y))) if (y >= y0) { const L = linesOf(planNow(st, y)); for (const s of shops) for (const r of Object.values((L[s] || {}).in || {})) r.forEach((v, i) => { if (y > y0 || i >= +m.slice(5) - 1) plan += v || 0; }); }
    return { pool: id, name: p.name, from: day, qty: skusOf(st).reduce((x, k) => x + (naOf(st, k, p) ? 0 : quotaOf(st, id, k).rem), 0), plan, month: m, text: monText(m) };
  }
  /** ป้าย ยกเลิกการขาย ที่ชื่อช่องทาง: วันที่มีผล · '' = ยังขายอยู่ หรือ Quota และ Sales In เป็น 0 แล้ว */
  const poolOff = (st, id) => { if (!st.groups.some(g => g.pool === id && g.off)) return ''; const c = model(st), o = c.po ||= {}; if (!(id in o)) { const x = heldOf(st, id); o[id] = x && (x.qty || x.plan) ? x.from : ''; } return o[id] && o[id] <= todayISO() ? o[id] : ''; };
  const partRow = (st, id) => { const p = st.partners[id]; return { id, name: p.name, org: p.org, tt: p.tt, dep: p.dep, g: p.g, disp: p.disp || '', br: brOf(p), ...tyTx(st, tyOf(st, p)), own: !!p.ty, todo: todoPt(st, id), ...offRow(offOf(st, p), afterBy(st).p[id]), isNew: isNewC(p), rev: p.rev || 0 }; };
  /** กลุ่ม 1 แถว · sale = แบบขายวันนี้ · next = {sale, from} ที่รอเปลี่ยน · mt = เลือกแบบขายได้ */
  const grpRow = (st, g, c) => { const mt = g.ch === 'MT', l = (mt && saleBox(st, g).sale) || [], x = l[l.length - 1], p = mtPool(st, g); return { id: g.id, name: g.name, ch: g.ch, sys: g.sys || '', hide: hideG(g), mt, sale: saleNow(st, g), next: x && x.from > todayISO() ? { sale: x.sale, from: x.from } : null, ...tyTx(st, g), n: c[g.id] || 0, rev: g.rev || 0, by: g.by || '', at: g.at || null, ...offRow(g.off, afterBy(st).g[g.id]), same: mt && p ? st.groups.filter(y => y !== g && y.ch === 'MT' && y.pool === g.pool).map(y => y.name) : [] }; };
  const cntG = st => { const c = {}; for (const id in st.partners) c[st.partners[id].g] = (c[st.partners[id].g] || 0) + 1; return c; }, noPool = st => st.groups.filter(g => g.ch !== 'none' && !g.pool).length;
  /** เอกสารที่ยังไม่หัก Quota (เฉพาะคนที่เห็นทุกช่องทาง) · grp = กลุ่มที่ยังไม่เลือกช่องทาง Quota · gen = ช่องทางเป็นชื่อรวม ต้องจัดกลุ่มที่คู่ค้า */
  const waitDocs = st => { const F = finder(st); return model(st).U.parked.map(l => { const p = st.partners[l.pc], g = F.group(l); return { doc: l.doc, line: l.line, date: l.date, type: l.type, ch: l.ch, gen: R.normCh(l.ch) in GENERIC, pid: p ? l.pc : '', who: p ? p.disp || p.name || 'ลูกค้าทั่วไป' : l.pn || l.pc || '', grp: g ? g.id : '', sku: l.sku, qty: l.net }; }); };
  /** กลุ่มและคู่ค้าในครั้งเดียว · ไม่มีเรื่อง Quota ในเส้นนี้ (ดู /settings/pool-groups · /quota/waiting-docs) */
  GET['/partners'] = (st, u) => {
    needPage(u, 'map'); const c = cntG(st), i = st.partInfo; return { rows: Object.keys(st.partners).filter(id => seesG(st, u, groupOf(st, st.partners[id].g))).map(id => partRow(st, id)), groups: st.groups.filter(g => seesG(st, u, g)).map(g => grpRow(st, g, c)), types: typesOut(st),
      chs: Object.entries(CHN).filter(e => u.all && e[0] !== 'other' || st.groups.some(g => g.ch === e[0] && seesG(st, u, g))), sync: i && { asOf: i.asOf, at: i.at, n: i.n }, next: R.addMonth(todayISO().slice(0, 7), 1) + '-01', month: todayISO().slice(0, 7), auto: autoOn(st) };
  };
  const HISTC = ['แก้ข้อมูลคู่ค้า', 'จัดเข้ากลุ่ม', 'เปลี่ยนสถานะการขาย', 'คู่ค้าใหม่จาก TRCLOUD', 'ระบบจัดกลุ่ม', 'ตรวจคู่ค้าใหม่แล้ว'], HISTG = ['แก้กลุ่มลูกค้า', 'สร้างกลุ่มลูกค้า'];
  /** ประวัติ 5 ครั้งล่าสุดในแผงข้าง · เรื่อง Quota (ช่องทาง Quota และชื่อที่ใช้จับเอกสาร) ดูที่ ประวัติการใช้งาน · คำเดิมของรุ่นก่อนแสดงเป็นคำปัจจุบัน */
  const nowT = v => String(v == null ? '' : v).replace(/ \(อัตโนมัติ\)/g, '').replace(/(Consign|Credit) · /g, '').replace('ยังไม่ระบุ', '').replace('ไม่นับ Quota', 'ไม่ใช่ลูกค้า'), hist = (st, ref, acts) => st.audit.filter(a => a.ref === ref && acts.includes(a.act)).map(a => ({ at: a.at, by: a.by, act: a.act, file: a.file || '', n: (a.d || []).length, d: (a.d || []).filter(x => x[0] !== 'pool' && x[0] !== 'names').map(x => [x[0], nowT(x[1]), nowT(x[2])]) })).filter(a => a.d.length || !a.n).slice(-5).reverse();
  GET['/partners/:id'] = (st, u, q, b, p) => { needPage(u, 'map'); const x = partOf(st, u, p.id); return { ...partRow(st, p.id), first: x.first || null, by: x.by || '', at: x.at || null, hist: hist(st, p.id, HISTC) }; };
  Object.assign(PFN, { g: 'กลุ่มลูกค้า', disp: 'ชื่อที่ใช้แสดง', br: 'รหัสสาขา', types: 'Type', type: 'Type', tsub: 'Sub Type', pname: 'ชื่อคู่ค้า', org: 'บริษัท', tt: 'Type เดิม', dep: 'แผนก', gn: 'ชื่อกลุ่ม', ch: 'ช่องทาง', pool: 'ช่องทาง Quota', sale: 'แบบขาย', names: 'ชื่อที่ใช้จับเอกสาร', status: 'สถานะ' });
  const stale = (x, what, id, rev) => { if (rev != null && +rev !== (x.rev || 0)) fail(409, (x.by || 'คนอื่น') + ' บันทึก ' + what + ' ไปก่อนแล้วเมื่อ ' + dhm(x.at || now()) + ' · เปิดใหม่แล้วแก้อีกครั้ง', 'changed', { id, by: x.by, at: x.at, rev: x.rev }); }, mark1 = (x, u) => { x.rev = (x.rev || 0) + 1; x.by = u.key; x.at = now(); };

  /* ---------- กลุ่มลูกค้า ---------- */
  /** ชื่อกลุ่มและชื่อที่ใช้จับห้ามซ้ำกับกลุ่มอื่น (ไม่สนตัวพิมพ์ ช่องว่าง ขีด) */
  function freeName(st, v, me, what) { const nm = R.cleanName(v); if (!nk(nm)) fail(422, 'ใส่' + what + 'ก่อน', 'name'); if (nm.length > 60) fail(422, what + 'ยาวเกิน 60 ตัวอักษร', 'name'); if (R.normCh(nm) in GENERIC) fail(422, nm + ' เป็นชื่อรวม บอกลูกค้าไม่ได้', 'generic'); const o = st.groups.find(g => g !== me && (nk(g.name) === nk(nm) || g.names.some(x => nk(x.n) === nk(nm)))); if (o) fail(409, nm + ' ซ้ำกับกลุ่ม ' + o.name, 'dup', { group: o.id }); return nm; }
  const chIn = v => Object.hasOwn(CHN, v) ? v : fail(400, 'ช่องทางไม่ถูกต้อง'), poolIn = (st, v) => ['', '*', '-'].includes(v) ? v : st.pools.some(p => p.id === v && !p.brand) ? v : fail(400, (st.pools.some(p => p.id === v) ? 'หักจาก SKU ไม่ใช่จากกลุ่มลูกค้า: ' : 'ไม่พบช่องทาง Quota ') + v);
  /** ช่องทาง Quota ของกลุ่มใหม่: ชื่อตรงกับช่องทาง = จับให้เลย · TT และ Export = ช่องของตัวเอง · ไม่ใช่ลูกค้า = ไม่นับ · นอกนั้น '' = ขึ้นแถบให้เลือกที่หน้า ข้อมูล Quota */
  const poolFor = (st, name, ch) => { const at = f => (st.pools.find(p => !p.brand && f(p)) || { id: '' }).id; return ch === 'none' ? '-' : at(p => nk(p.name) === nk(name) || nk(p.id) === nk(name)) || (ch === 'TT' || ch === 'Export' ? at(p => p.id === ch) : ''); };
  /** {name, ch, sale (MT ต้องมี), type, sub} · soft = กำลังลองก่อนยืนยัน ยังไม่บังคับแบบขาย */
  function addGroup(st, u, o, soft) {
    const ch = chIn(o.ch || 'MT'), g = { id: 'g' + st.seq++, name: freeName(st, o.name, null, 'ชื่อกลุ่ม'), ch, pool: o.pool == null ? poolFor(st, o.name, ch) : poolIn(st, o.pool), names: [] }, box = saleBox(st, g), d = [['gn', '', g.name]];
    if (ch === 'MT') { if (o.sale) { saleIn(o.sale); if (saleOf(box)) setSale(st, u, g, o.sale); else box.sale = [{ from: '2026-01-01', sale: o.sale, by: u.key, at: now() }]; d.push(['sale', '', SALE[o.sale]]); } else if (!saleOf(box) && !soft) fail(422, 'เลือกแบบขายของ ' + g.name + ' ก่อน', 'sale'); }
    if (o.type) d.push(...typeTo(st, g, { type: o.type, sub: o.sub }, {})); mark1(g, u); const i = st.groups.findIndex(x => ['ecom', 'vendor', 'none'].includes(x.sys)); st.groups.splice(i < 0 ? st.groups.length : i, 0, g); put1(st, u, g.id, d, 'สร้างกลุ่มลูกค้า'); return g;
  }
  /** ชื่อที่ใช้จับของกลุ่ม: ชื่อเดิมคงชนิดไว้ · คำที่เพิ่มใหม่ = คำขึ้นต้นด้วย เว้นแต่ส่ง {n, pre: false} (ชื่อช่องทางในเอกสาร) */
  function namesIn(st, g, l) { const out = [], old = g.names.slice(); for (const v of l) { const s = typeof v === 'object' ? v.n : v, o = old.find(x => x.n === s) || old.find(x => R.normCh(x.n) === R.normCh(s)); if (o) { if (!out.includes(o)) out.push(o); continue; } const nm = freeName(st, s, g, 'ชื่อ'); if (!out.some(x => nk(x.n) === nk(nm))) out.push({ n: nm.toLowerCase(), pre: typeof v === 'object' ? v.pre !== false : true }); } return out; }
  /** Type และ Sub Type ส่งมาเป็นชื่อ ต้องมีในรายการแล้ว · ('' = ไม่ระบุ) */
  const tyIn = (st, l) => l.map(v => (byName(st.types, v) || {}).id).filter(Boolean), typeIn = (st, v) => v ? byName(st.types, v) || fail(422, 'ยังไม่มี Type ' + v + ' ในรายการ สร้างก่อน', 'notype') : null, subIn = (t, v) => !v ? null : (t && byName(t.subs, v)) || fail(422, 'ยังไม่มี Sub Type ' + v + (t ? ' ใน ' + t.name : ' · เลือก Type ก่อน'), 'notype');
  /** ตั้ง 1 Type และ 1 Sub Type ให้กลุ่มหรือคู่ค้า x · b = {type?, sub?} (ชื่อ) · base = กลุ่มที่ x ใช้ตาม (คู่ค้า) · type '' ของคู่ค้า = กลับไปตามกลุ่ม · เปลี่ยน Type แล้ว Sub Type เดิมล้าง → diff */
  function typeTo(st, x, b, base) {
    if (b.type == null && b.sub == null) return []; const part = !!base && 'src' in x, cur = tyTx(st, x.ty ? x : base), d = []; if (part && b.type === '') { if (!x.ty) return []; delete x.ty; delete x.sub; return [['type', cur.type + (cur.sub ? ' › ' + cur.sub : ''), 'ตามกลุ่ม']]; }
    const t = typeIn(st, b.type == null ? cur.type : b.type), s = subIn(t, b.sub != null ? b.sub : t && t.name === cur.type ? cur.sub : ''), nt = t ? t.name : '', ns = s ? s.name : ''; if (nt !== cur.type) d.push(['type', cur.type, nt]); if (ns !== cur.sub) d.push(['tsub', cur.sub, ns]); if (!d.length) return d;
    if (t) x.ty = t.id; else delete x.ty; if (s) x.sub = s.id; else delete x.sub; return d;
  }
  const saleIn = v => ['consign', 'credit'].includes(v) ? v : fail(400, 'แบบขายไม่ถูกต้อง');
  /** แก้ 1 กลุ่ม → {diff, moved: คู่ค้าที่ย้ายตามคำที่เปลี่ยน} */
  function editGroup(st, u, g, b) {
    const diff = [], put = (f, a, c) => diff.push([f, a, c]); let moved = [];
    if (b.name != null) { const nm = freeName(st, b.name, g, 'ชื่อกลุ่ม'); if (nm !== g.name) { put('gn', g.name, nm); g.name = nm; } }
    if (b.ch != null && chIn(b.ch) !== g.ch) { if (g.sys) fail(422, 'กลุ่มนี้ระบบใช้จัดคู่ค้าให้ เปลี่ยนช่องทางไม่ได้', 'sys'); put('ch', CHN[g.ch], CHN[b.ch]); g.ch = b.ch; if (!g.pool) g.pool = poolFor(st, g.name, g.ch); }
    if (g.ch === 'MT') { const was = saleOf(saleBox(st, g)); if (b.sale && setSale(st, u, g, saleIn(b.sale))) put('sale', SALE[was], SALE[b.sale] + (was ? ' เริ่ม ' + dText(R.addMonth(todayISO().slice(0, 7), 1) + '-01', 1) : '')); else if (!was && !b.sale) fail(422, 'เลือกแบบขายของ ' + g.name + ' ก่อน', 'sale'); } else if (b.sale) fail(422, 'เลือกแบบขายได้เฉพาะ MT · ช่องทางอื่นเป็น ขายขาด', 'sale');
    diff.push(...typeTo(st, g, b, null));
    if (b.names) { const l = namesIn(st, g, b.names), tx = x => x.map(y => y.n).join(', '); if (tx(l) !== tx(g.names)) { put('names', tx(g.names), tx(l)); g.names = l; moved = reword(st); } }
    if (b.status) { if (g.ch === 'none') fail(422, 'กลุ่มนี้ไม่ใช่ลูกค้า ตั้งสถานะการขายไม่ได้', 'status'); const d = setOff(u, g, b, offBad); if (d) put('status', ...d); }
    if (diff.length) { mark1(g, u); put1(st, u, g.id, diff, 'แก้กลุ่มลูกค้า'); logMoved(st, moved); } return { diff, moved };
  }
  const diffOut = l => l.map(d => ({ f: d[0], name: PFN[d[0]], from: d[1], to: d[2] })), gName = (st, id) => (groupOf(st, id) || { name: '' }).name, logMoved = (st, mv) => { for (const [id, a, c] of mv) put1(st, SYS, id, [['g', gName(st, a), gName(st, c)]], 'ระบบจัดกลุ่ม'); }, grpIn = (st, u, id) => { const g = groupOf(st, id); return g && seesG(st, u, g) ? g : fail(404, 'ไม่พบกลุ่มลูกค้านี้'); };
  GET['/customer-groups'] = (st, u) => { needPage(u, 'map'); const c = cntG(st); return { groups: st.groups.filter(g => seesG(st, u, g)).map(g => ({ ...grpRow(st, g, c), sales: g.ch === 'MT' ? (saleBox(st, g).sale || []).slice().reverse() : [], hist: hist(st, g.id, HISTG) })) }; };
  /** {name, ch, sale (MT ต้องมี), type?, sub?} · pool = จับช่องทาง Quota ให้แล้วหรือยัง */
  POST['/customer-groups'] = (st, u, q, b) => { needM(u); const g = remap(st, () => addGroup(st, u, { name: b.name, ch: b.ch, sale: b.sale, type: b.type, sub: b.sub })).out; return { ok: true, id: g.id, name: g.name, pool: !!g.pool }; };
  /** {rev?, name?, ch?, sale?, type?, sub?, status?, from?, reason?, check?} · check = คืน diff[] · effect[] (ผลกับ Quota เดือนนี้) โดยไม่บันทึก · ช่องทาง Quota และชื่อที่ใช้จับเอกสาร = PUT /settings/pool-groups */
  PUT['/customer-groups/:id'] = { read: b => !!b.check, fn: (st, u, q, b, p) => {
    needM(u); if (b.pool != null || b.names) fail(400, 'ช่องทาง Quota ของกลุ่ม ตั้งที่หน้า ข้อมูล Quota', 'moved'); const go = x => { const g = grpIn(x, u, p.id); stale(g, 'กลุ่ม ' + g.name, g.id, b.rev); const r = remap(x, () => editGroup(x, u, g, b)); return { ok: true, id: g.id, name: g.name, rev: g.rev, diff: diffOut(r.out.diff), effect: r.effect, same: grpRow(x, g, {}).same }; }; return b.check ? trial(st, go) : go(st);
  } };
  DEL['/customer-groups/:id'] = (st, u, q, b, p) => { needM(u); const g = grpIn(st, u, p.id), k = cntG(st)[g.id] || 0; if (g.sys) fail(409, 'ลบ ' + g.name + ' ไม่ได้ ระบบใช้จัดคู่ค้าให้', 'used'); if (k || g.names.length) fail(409, 'ลบ ' + g.name + ' ไม่ได้ ยังมี' + (k ? ' ' + R.fmt(k) + ' คู่ค้า' : 'ชื่อที่ใช้จับเอกสาร ' + g.names.length + ' ชื่อ'), 'used', { n: k, names: g.names.length }); st.groups = st.groups.filter(x => x !== g); log(st, u, 'ลบกลุ่มลูกค้า', g.id, g.name, ''); cache = null; return { ok: true }; };

  /* ---------- Type และ Sub Type (รูปแบบเดียวกับ /series): ใช้กรองและดูข้อมูล ไม่มีผลกับ Quota ---------- */
  const tyFind = (st, id) => st.types.find(x => x.id === id) || fail(404, 'ไม่พบ Type นี้'), tsFind = (t, id) => t.subs.find(x => x.id === id) || fail(404, 'ไม่พบ Sub Type นี้');
  /** จำนวนที่ใช้อยู่ = กลุ่ม + คู่ค้าที่ตั้งเอง */
  const tyUse = st => { const c = {}; for (const x of [...st.groups, ...Object.values(st.partners)]) if (x.ty) { c[x.ty] = (c[x.ty] || 0) + 1; if (x.sub) c[x.sub] = (c[x.sub] || 0) + 1; } return c; }, typesOut = st => { const c = tyUse(st); return st.types.map(t => ({ id: t.id, name: t.name, n: c[t.id] || 0, subs: t.subs.map(s => ({ id: s.id, name: s.name, n: c[s.id] || 0 })).sort(byTh) })).sort(byTh); };
  const addType = (st, u, v) => { const x = { id: 't' + st.seq++, name: newName(st.types, v, 'Type'), subs: [] }; st.types.push(x); log(st, u, 'สร้าง Type', x.name, '', x.name); return x; }, addSub = (st, u, t, v) => { const x = { id: 't' + st.seq++, name: newName(t.subs, v, 'Sub Type') }; t.subs.push(x); log(st, u, 'สร้าง Sub Type', t.name, '', x.name); return x; };
  const inUse = (x, k) => { if (k) fail(409, 'ลบ ' + x.name + ' ไม่ได้ ยังมีคนใช้อยู่ ' + k, 'used', { n: k }); };
  GET['/partner-types'] = (st, u) => { needPage(u, 'map'); return { types: typesOut(st) }; };
  POST['/partner-types'] = (st, u, q, b) => { needM(u); const x = addType(st, u, b.name); return { id: x.id, name: x.name }; };
  /** เปลี่ยนชื่อ = ทุกกลุ่มและคู่ค้าที่ใช้เปลี่ยนตาม (เก็บเป็นรหัส จึงแก้ที่เดียว) */
  PUT['/partner-types/:id'] = (st, u, q, b, p) => { needM(u); const x = tyFind(st, p.id), was = x.name; x.name = newName(st.types, b.name, 'Type', x); log(st, u, 'เปลี่ยนชื่อ Type', x.name, was, x.name); return { ok: true, name: x.name }; };
  DEL['/partner-types/:id'] = (st, u, q, b, p) => { needM(u); const x = tyFind(st, p.id); inUse(x, tyUse(st)[x.id]); st.types = st.types.filter(y => y !== x); log(st, u, 'ลบ Type', x.name, x.name, ''); return { ok: true }; };
  POST['/partner-types/:id/subs'] = (st, u, q, b, p) => { needM(u); return addSub(st, u, tyFind(st, p.id), b.name); };
  PUT['/partner-types/:id/subs/:sub'] = (st, u, q, b, p) => { needM(u); const t = tyFind(st, p.id), x = tsFind(t, p.sub), was = x.name; x.name = newName(t.subs, b.name, 'Sub Type', x); log(st, u, 'เปลี่ยนชื่อ Sub Type', t.name, was, x.name); return { ok: true, name: x.name }; };
  DEL['/partner-types/:id/subs/:sub'] = (st, u, q, b, p) => { needM(u); const t = tyFind(st, p.id), x = tsFind(t, p.sub); inUse(x, tyUse(st)[x.id]); t.subs = t.subs.filter(y => y !== x); log(st, u, 'ลบ Sub Type', t.name, x.name, ''); return { ok: true }; };

  /* ---------- แก้คู่ค้า 1 ราย · จัดกลุ่มหลายราย · นำเข้าไฟล์ (ใช้ตัวนี้ตัวเดียว) ---------- */
  /** ช่องทางของกลุ่มใหม่จากไฟล์ */
  const chFrom = (s, tt) => { const k = nk(s), t = nk(tt); return /^notsales/.test(k) ? 'none' : /^(mt|modern)/.test(k) ? 'MT' : /^(tt|traditional)/.test(k) ? 'TT' : /^(ecom|ecommerce|online|website)/.test(k) ? 'ECOM' : /^(kol|affiliate|marcom)/.test(k) ? 'KOL' : /^export/.test(k) ? 'Export' : /^traditional/.test(t) ? 'TT' : /^ecommerce/.test(t) ? 'ECOM' : /^export/.test(t) ? 'Export' : 'MT'; };
  /** ชื่อกลุ่มในไฟล์ → กลุ่ม: ตรงชื่อกลุ่ม → ตรงชื่อที่ใช้จับ → ชื่อคงที่ของไฟล์ทีม */
  const grpFrom = (st, v) => { const k = nk(v); return st.groups.find(g => nk(g.name) === k) || ownerOf(st, v) || (k === 'traditionaltrade' ? groupOf(st, sysG(st, 'tt')) : k === 'notsales' || k === nk('ไม่นับ Quota') ? groupOf(st, sysG(st, 'none')) : R.normCh(v) in GENERIC && GENERIC[R.normCh(v)] === 'ECOM' ? groupOf(st, sysG(st, 'ecom')) : null); };
  function editParts(st, u, b) {
    const P = st.partners, file = !!b.file, T = { diff: [], skip: [], newGroups: [], newTypes: [], add: 0, rows: 0, moved: [], rev: {} }, by = new Map(), rec = (id, f, from, to, x) => { const d = { id, f, name: PFN[f], from, to, ...x }; T.diff.push(d); (by.get(id) || by.set(id, []).get(id)).push([f, from, to]); return true; }; let rows = b.rows || [];
    if (file) {   // แถวซ้ำ ID เดียวกัน = ใช้ค่าแรกที่ไม่ว่าง · ชื่อคนของลูกค้าทั่วไป ECOM ถูกตัดก่อนใช้
      const at = {}, l = []; for (const r of rows) { const id = String(r.id || '').trim(); if (!id) continue; const o = at[id]; if (!o) l.push(at[id] = { ...r, id }); else for (const k in r) if ((o[k] == null || o[k] === '') && r[k]) o[k] = r[k]; } if (!l.length) fail(422, 'ไม่มีแถวที่มี ID คู่ค้า'); T.rows = l.length; rows = b.kind === 'team' ? slim(st, l, r => { const g = r.group && grpFrom(st, r.group); return !!r.group && (g ? g.ch : chFrom(r.sch, r.tt)) !== 'ECOM'; }) : l;
      if (b.kind === 'team') { const put = rows.filter(r => !P[r.id] || !st.partInfo).map(r => ({ id: r.id, name: R.cleanName(r.name), org: R.cleanName(r.org), tt: R.cleanName(r.tt), dep: R.cleanName(r.dep) })), x = putParts(st, put, !st.partInfo); T.add = x.add.length; T.moved = x.mv; }   // Portal ยังไม่ส่งรายชื่อ = ใช้ไฟล์แทน · ส่งแล้ว = เพิ่มเฉพาะ ID ที่ยังไม่มี
    }
    let one = null; const soft = !!b.check, sales = Object.fromEntries(Object.entries(b.sales || {}).map(([k, v]) => [nk(k), v])); if (b.newGroup) { const x = b.newGroup; one = addGroup(st, u, { name: x.name, ch: x.ch, sale: x.sale, type: x.type, sub: x.sub }, soft); T.newGroups.push({ name: one.name, ch: CHN[one.ch], n: rows.length }); }
    const want = new Map(), wt = new Map(), eg = sysG(st, 'ecom');
    for (const r of rows) {
      const id = String(r.id), p = P[id], bad = (f, v, why) => T.skip.push({ row: r.row || 0, id, name: f ? PFN[f] : 'ID', v: String(v), why }); if (!p || !seesG(st, u, groupOf(st, p.g))) { if (!file) fail(404, 'ไม่พบคู่ค้า ID ' + id); bad('', id, 'ไม่มี ID นี้ในระบบ สร้างที่ TRCLOUD ก่อน'); continue; } if (!file) stale(p, 'ID ' + id, id, r.rev); let hit = 0;
      /* กลุ่มลูกค้า · จากไฟล์: ตรงกับที่ระบบจัดให้แล้ว = คงเป็น อัตโนมัติ */
      let g = null; if (one && r.g === '+') g = one; else if (r.g) g = grpIn(st, u, r.g); else if (file && r.group) { g = grpFrom(st, r.group); if (p.g === eg && p.src !== 'user' && (g ? g.ch : chFrom(r.sch, r.tt || p.tt)) === 'ECOM') g = groupOf(st, eg); /* ลูกค้าทั่วไป ECOM ซื้อได้หลายช่องทาง คงเป็น ตามเอกสาร */ if (!g) { const k = nk(r.group); let x = want.get(k); if (!x) { want.set(k, x = { name: R.cleanName(r.group), ch: chFrom(r.sch, r.tt || p.tt), n: 0, sale: sales[k] || r.sale || '' }); if (b.makeGroups !== false) x.g = addGroup(st, u, x, soft); } x.n++; g = x.g || null; if (!g) bad('g', r.group, 'ยังไม่มีกลุ่มนี้'); } }
      if (g && g.id !== p.g) { hit = rec(id, 'g', gName(st, p.g), g.name, want.has(nk(g.name)) || g === one ? { mk: true } : null); Object.assign(p, { g: g.id, src: 'user', why: 0 }); if (g.id === eg) bare(p); } else if (g && !file && p.src !== 'user') { p.src = 'user'; if (autoOn(st)) hit = rec(id, 'g', g.name + ' (อัตโนมัติ)', g.name); }
      const priv = p.g === eg; if (r.disp != null && !priv) { const v = R.cleanName(r.disp).slice(0, 120), was = p.disp || ''; if (v !== was && (v || !file) && !(file && v === p.name)) { hit = rec(id, 'disp', was, v); if (v) p.disp = v; else delete p.disp; } }
      if (r.br != null && !priv) { const v = String(r.br).trim().slice(0, 20), was = brOf(p); if (v !== was && (v || !file)) { hit = rec(id, 'br', was, v); p.br = v; } }
      if (file ? r.type || r.sub : r.type != null || r.sub != null) {   // จากไฟล์: ช่องว่าง = ไม่เปลี่ยน · ชื่อที่ยังไม่มี ต้องติ๊กยืนยันก่อนสร้าง
        const v = { type: r.type == null || (file && !r.type) ? undefined : R.cleanName(r.type), sub: r.sub == null || (file && !r.sub) ? undefined : R.cleanName(r.sub) }, base = groupOf(st, p.g); let go = true;
        if (file) { const eff = v.type || tyTx(st, tyOf(st, p)).type, t0 = byName(st.types, eff), need1 = (f, x, k, full, mk1) => { if (b.makeTypes === false) { bad(f, x, 'ยังไม่มี ' + PFN[f] + ' นี้ในรายการ'); if (!wt.has(k)) { wt.set(k, 1); T.newTypes.push(full); } return null; } wt.set(k, 1); T.newTypes.push(full); return mk1(); }; let t = t0; if (v.type && !t) t = need1('type', v.type, nk(v.type), v.type, () => addType(st, u, v.type)); if (v.type && !t) go = false; else if (v.sub && !t) { bad('tsub', v.sub, 'ยังไม่มี Type · ใส่ Type ก่อน'); v.sub = undefined; } else if (v.sub && !byName(t.subs, v.sub) && !need1('tsub', v.sub, nk(t.name) + '|' + nk(v.sub), t.name + ' › ' + v.sub, () => addSub(st, u, t, v.sub))) v.sub = undefined; }
        if (go) for (const d of typeTo(st, p, v, base || {})) hit = rec(id, ...d);
      }
      if (r.status) {   // กลุ่มยกเลิกอยู่: กลับมาขายรายเดียวไม่ได้ · ไฟล์ที่ Export มาพร้อมสถานะตามกลุ่ม = ไม่นับว่าเปลี่ยน
        const y = groupOf(st, p.g), by = y && y.off, no = by && r.status === 'active' ? 'กลุ่ม ' + y.name + ' ยกเลิกการขายอยู่ เปลี่ยนที่กลุ่ม' : ''; if (no && !file) fail(422, no, 'status'); if (no) bad('status', 'ขายอยู่', no);
        const d = no || (file && by && !p.off) ? null : setOff(u, p, r, file ? (f, why) => { bad('status', f === 'from' ? r.from : r.status, why); return null; } : offBad); if (d) hit = rec(id, 'status', ...d);
      }
      if (hit || (r.filled && isNewC(p))) { mark1(p, u); T.rev[id] = p.rev; p.filled ||= p.at; if (!hit) put1(st, u, id, [], 'ตรวจคู่ค้าใหม่แล้ว'); }
    }
    for (const x of want.values()) T.newGroups.push({ name: x.name, ch: CHN[x.ch], mt: x.ch === 'MT', sale: x.sale, n: T.diff.filter(d => d.f === 'g' && d.to === x.name).length || x.n });
    /* ใช้คำขึ้นต้นนี้กับสาขาใหม่ด้วย (เฉพาะเมื่อเปิดจัดกลุ่มอัตโนมัติ) */
    if (b.word && autoOn(st)) { const g = one || groupOf(st, (rows[0] || {}).g); if (!g) fail(422, 'เลือกกลุ่มก่อน', 'group'); if (!g.names.some(x => nk(x.n) === nk(b.word) && x.pre)) { const nm = freeName(st, b.word, g, 'คำขึ้นต้น').toLowerCase(), o = g.names.find(x => nk(x.n) === nk(nm)), was = g.names.map(x => x.n).join(', '); if (o) o.pre = true; else g.names.push({ n: nm, pre: true }); mark1(g, u); put1(st, u, g.id, [['names', was, g.names.map(x => x.n).join(', ')]], 'แก้กลุ่มลูกค้า'); T.moved = T.moved.concat(reword(st)); } }
    for (const [id, d] of by) put1(st, u, id, d, d.every(x => x[0] === 'status') ? 'เปลี่ยนสถานะการขาย' : rows.length > 1 && !file ? 'จัดเข้ากลุ่ม' : 'แก้ข้อมูลคู่ค้า', b.file); if (!file) logMoved(st, T.moved.filter(m => !by.has(m[0]))); if (file) log(st, u, 'นำเข้าข้อมูลคู่ค้า', b.file, '', T.diff.length + ' ช่อง · ' + by.size + ' ราย' + (T.add ? ' · เพิ่ม ' + T.add + ' ราย' : '')); T.ids = by.size; return T;
  }
  /** เอกสารเดือนนี้ของแต่ละกลุ่ม → หลังแก้ เอกสารกี่ใบเปลี่ยนไปเป็นของกลุ่มไหน [{id, name, n}] */
  const grpDocs = st => { const F = finder(st), m = todayISO().slice(0, 7), o = new Map(); for (const l of st.usage) if (String(l.date).slice(0, 7) === m && !R.CANCEL.test(l.status || '')) { const g = F.group(l); o.set(l, g ? g.id : ''); } return o; };
  const docsTo = (st, a, b) => { const c = {}; for (const [l, g] of b) if (a.get(l) !== g) (c[g] ||= new Set()).add(l.doc); return Object.keys(c).map(g => ({ id: g, name: gName(st, g), n: c[g].size })).sort((x, y) => y.n - x.n); };
  /** {rows:[{id, rev?, g?: รหัสกลุ่ม | '+', disp?, br?, type?: ชื่อ ('' = ตามกลุ่ม), sub?: ชื่อ, status?: 'active' | 'stopped', from?, reason?, filled?}], newGroup?:{name, ch, sale, type?, sub?}, check?}
      จากไฟล์: {file, kind:'export'|'team', rows:[{row, id, name?, org?, tt?, dep?, group?: ชื่อกลุ่ม, sch?: ช่องทาง, sale?, disp?, br?, type?, sub?, status?, from?, reason?}], makeGroups?, makeTypes?, sales?: {ชื่อกลุ่มใหม่ของ MT: แบบขาย}, check?} ช่องว่าง = ไม่เปลี่ยน
      check = ลองทำบนสำเนา คืน diff[] · docs[] (เอกสารเดือนนี้ที่เปลี่ยนกลุ่ม) · effect[] · newGroups[] · newTypes[] · skip[] */
  PUT['/partners'] = { read: b => !!b.check, fn: (st, u, q, b) => {
    needM(u); const go = x => { const d0 = b.check ? grpDocs(x) : null, r = remap(x, () => editParts(x, u, b)), T = r.out; return { docs: d0 ? docsTo(x, d0, grpDocs(x)) : [], ok: true, file: b.file || '', kind: b.kind || '', rows: T.rows, n: T.diff.length, ids: T.ids, add: T.add, moved: T.moved.length, diff: T.diff, skip: T.skip, newGroups: T.newGroups, newTypes: T.newTypes, effect: r.effect, wait: waitPt(x), ...(b.file ? {} : { rev: T.rev }) }; };
    if (!b.check) return go(st); const s = trial(st, go); if (b.makeGroups === false || b.makeTypes === false) { const y = trial(st, x => editParts(x, u, { ...b, makeGroups: true, makeTypes: true })); s.newGroups = y.newGroups; s.newTypes = y.newTypes; } return s;
  } };

  /* ---------- ตั้งค่า ---------- */
  GET['/settings/zones'] = (st, u) => { needPage(u, 'data'); const q = {}, b = model(st).batch, by = condUse(st); for (const r of b ? rowsOf(b) : []) q[r[1]] = (q[r[1]] || 0) + r[4]; return { zones: zonesOf(st).map(z => ({ zone: z, cond: condZ(st, z), on: !!st.zones[z], isNew: !(z in st.zones), qty: q[z] || 0 })).sort((a, c) => c.isNew - a.isNew || !!c.qty - !!a.qty || (a.zone < c.zone ? -1 : 1)), conds: [...R.ZONE_COND.map(id => ({ id, name: R.COND_TH[id][0], sys: true, zones: by[id] || [] })), ...ownC(st).map(x => ({ id: x.id, name: x.name, sys: false, zones: by[x.id] || [] }))], max: R.CONDMAX }; };
  /* สภาพที่เพิ่มเอง (v1.11.41) · ป้ายบอกว่าของใน Zone เป็นอะไร ไม่เปลี่ยน Balance · Zone เก็บเป็นรหัส เปลี่ยนชื่อจึงแก้ที่เดียว · ฝั่ง Server = ตาราง zone_conditions */
  const condUse = st => { const o = {}; for (const z of zonesOf(st)) { const c = condZ(st, z); if (c) (o[c] ||= []).push(z); } return o; }, condName = (st, c) => (R.condList(ownC(st)).th[c] || R.COND_TH.none)[0];
  const condNew = (st, v, me) => { if (R.cleanName(v).length > R.CONDLEN) fail(422, `ชื่อยาวเกิน ${R.CONDLEN} ตัวอักษร`, 'name'); return newName([...Object.values(R.COND_TH).map(x => ({ name: x[0] })), ...ownC(st)], v, 'สภาพ', me); };
  const condFind = (st, id, what) => { if (R.ZONE_COND.includes(id)) fail(409, `${R.COND_TH[id][0]} เป็นสภาพของระบบ ${what}ไม่ได้`, 'sys'); return ownC(st).find(x => x.id === id) || fail(404, 'ไม่พบสภาพนี้'); };
  POST['/settings/conditions'] = (st, u, q, b) => { need(u, 'zones'); const name = condNew(st, b.name); if (ownC(st).length >= R.CONDMAX) fail(409, `เพิ่มสภาพได้ไม่เกิน ${R.CONDMAX} อัน`, 'max'); const x = { id: 'zc' + (st.condNo = (st.condNo || 0) + 1), name }; (st.conds ||= []).push(x); log(st, u, 'เพิ่มสภาพ Zone', x.name, '', x.name); return { id: x.id, name: x.name }; };
  PUT['/settings/conditions/:id'] = (st, u, q, b, p) => { need(u, 'zones'); const x = condFind(st, p.id, 'แก้ชื่อ'), was = x.name; x.name = condNew(st, b.name, x); if (x.name !== was) log(st, u, 'เปลี่ยนชื่อสภาพ Zone', x.name, was, x.name); return { ok: true, name: x.name }; };
  DEL['/settings/conditions/:id'] = (st, u, q, b, p) => { need(u, 'zones'); const x = condFind(st, p.id, 'ลบ'), l = condUse(st)[x.id]; if (l) fail(409, `ลบ ${x.name} ไม่ได้ ยังใช้กับ Zone ${l.join(' · ')}`, 'used', { zones: l }); st.conds = ownC(st).filter(y => y !== x); log(st, u, 'ลบสภาพ Zone', x.name, x.name, ''); return { ok: true }; };
  /** {zones:[{zone, cond?, on?}]} ส่งเฉพาะ Zone ที่เปลี่ยน · สภาพ กับ นับเข้า Quota เป็นคนละค่า · Zone ใหม่ที่บันทึกแล้ว = รู้จัก */
  PUT['/settings/zones'] = (st, u, q, b) => {
    need(u, 'zones'); const all = zonesOf(st), nm = c => condName(st, c); let n = 0; for (const x of b.zones || []) {
      if (!all.includes(x.zone)) fail(404, 'ไม่พบ Zone ' + x.zone); if (x.cond != null && x.cond !== '' && !isCond(st, x.cond)) fail(400, 'สภาพไม่ถูกต้อง');
      const c0 = condZ(st, x.zone), on0 = st.zones[x.zone]; if (x.cond != null && x.cond !== c0) { log(st, u, 'ตั้งสภาพ Zone', x.zone, nm(c0), nm(x.cond)); st.cond[x.zone] = x.cond; n++; } const on = x.on == null ? !!on0 : !!x.on; if (on !== on0) { log(st, u, 'ตั้ง Zone', x.zone, on0 == null ? 'ใหม่' : on0 ? 'นับเข้า Quota' : 'ไม่นับ', on ? 'นับเข้า Quota' : 'ไม่นับ'); st.zones[x.zone] = on; n++; }
    } return { ok: true, changed: n };
  };
  /* ---------- กลุ่มลูกค้า ↔ ช่องทาง Quota (v1.11.40 ย้ายมาจากหน้าลูกค้า · หน้าจออยู่ที่ ข้อมูล Quota และภาพรวม) ---------- */
  const poolable = g => g.ch !== 'none' && g.pool !== '*';
  /** ทุกกลุ่มที่เลือกช่องทาง Quota ได้ พร้อมช่องทางที่ใช้อยู่ ('' = ยังไม่เลือก · '-' = ไม่นับ Quota) */
  GET['/settings/pool-groups'] = (st, u) => { needPage(u, 'data', 'map'); const c = cntG(st); return { groups: st.groups.filter(g => poolable(g) && seesG(st, u, g)).map(g => ({ id: g.id, name: g.name, ch: CHN[g.ch], pool: g.pool, poolName: poolTx(st, g.pool), parts: c[g.id] || 0, rev: g.rev || 0 })), pools: poolsBy(st).filter(p => !p.brand && (u.all || u.pools.includes(p.id))).map(p => ({ id: p.id, name: p.name, group: p.group })) }; };
  /** ย้าย 1 กลุ่มไปช่องทาง Quota อื่น · แบบขายของ MT อยู่ที่ช่องทาง: ออกจากช่อง = กลุ่มพกค่าเดิมไป · เข้าช่องที่มีค่าแล้ว = ใช้ของช่อง */
  function setPool(st, u, g, v) { if (!poolable(g)) fail(422, g.name + ' หักตามช่องทางในเอกสาร เลือกช่องทาง Quota ไม่ได้', 'sys'); const to = poolIn(st, v), was = g.pool; if (to === was) return null; const a = mtPool(st, g); if (a && saleOf(a)) g.sale = a.sale.map(x => ({ ...x })); g.pool = to; const b = mtPool(st, g); if (b) { if (!saleOf(b) && saleOf(g)) b.sale = g.sale; delete g.sale; } mark1(g, u); const d = [['pool', poolTx(st, was), poolTx(st, to)]]; put1(st, u, g.id, d, 'แก้กลุ่มลูกค้า'); return d[0]; }
  /** {group, pool, rev?} หรือหลายกลุ่ม {rows:[{group, pool, rev?}]} · {group, name, pre?, rev?} = เพิ่มชื่อในเอกสารให้กลุ่ม (pre = เป็นคำขึ้นต้นชื่อคู่ค้าด้วย) · check = คืน diff[] · effect[] (ผลกับ Quota เดือนนี้) · sales[] (กลุ่มที่แบบขายเปลี่ยนตามช่อง) โดยไม่บันทึก */
  PUT['/settings/pool-groups'] = { read: b => !!b.check, fn: (st, u, q, b) => {
    needM(u); const l = b.rows || [b], go = x => {
      const G = l.map(r => { const g = grpIn(x, u, r.group); stale(g, 'กลุ่ม ' + g.name, g.id, r.rev); return [r, g, saleNow(x, g)]; }), r = remap(x, () => G.flatMap(([r, g]) => { if (r.name == null) { const d = setPool(x, u, g, String(r.pool)); return d ? [{ id: g.id, group: g.name, f: 'pool', name: PFN.pool, from: d[1], to: d[2] }] : []; } const nm = freeName(x, r.name, g, 'ชื่อ'), was = g.names.map(y => y.n).join(', '), o = g.names.find(y => nk(y.n) === nk(nm)); if (o) return []; g.names.push({ n: nm.toLowerCase(), pre: !!r.pre }); mark1(g, u); const to = g.names.map(y => y.n).join(', '); put1(x, u, g.id, [['names', was, to]], 'แก้กลุ่มลูกค้า'); logMoved(x, reword(x)); return [{ id: g.id, group: g.name, f: 'names', name: PFN.names, from: was, to }]; }));
      return { ok: true, diff: r.out, effect: r.effect, sales: G.filter(y => y[2] !== saleNow(x, y[1])).map(y => ({ name: y[1].name, from: SALE[y[2]], to: SALE[saleNow(x, y[1])] })), left: noPool(x) }; }; return b.check ? trial(st, go) : go(st);
  } };
  /** เอกสารที่ยังไม่หัก Quota รวมตามสิ่งที่ต้องทำ (เฉพาะคนที่เห็นทุกช่องทาง) · fix: 'group' คู่ค้ายังไม่มีกลุ่ม · 'pool' กลุ่มยังไม่เลือกช่องทาง Quota · 'name' ชื่อหรือช่องทางนี้ยังไม่อยู่ในกลุ่มไหน · '' แก้ในระบบนี้ไม่ได้ */
  GET['/quota/waiting-docs'] = (st, u) => {
    if (!u.all) fail(403, 'ดูได้เฉพาะคนที่เห็นทุกช่องทาง', 'forbidden'); const docs = waitDocs(st), m = new Map(); for (const d of docs) {
      const g = groupOf(st, d.grp), p = d.pid && st.partners[d.pid], k = g ? 'g' + g.id : d.pid ? 'p' + d.pid : 'c' + d.ch + (d.gen ? '|' + d.who : ''); let x = m.get(k);
      if (!x) m.set(k, x = { key: k, label: g ? g.name : p ? d.who : d.gen && d.who ? d.who : d.ch, id: g ? '' : d.pid, gid: g ? g.id : '', lines: 0, qty: 0, ...(g && !g.pool ? { fix: 'pool', why: 'กลุ่มยังไม่เลือกช่องทาง Quota' } : g ? { fix: '', why: 'เอกสารไม่บอกว่าเป็นร้านออนไลน์ไหน' } : p ? p.g ? { fix: '', why: 'ช่องทางในเอกสารไม่ตรงกับกลุ่มของคู่ค้า' } : { fix: 'group', why: 'คู่ค้ายังไม่มีกลุ่ม' } : d.gen && !d.who ? { fix: '', why: 'ชื่อรวม บอกร้านไม่ได้ · ต้องมีคู่ค้าจาก TRCLOUD' } : d.gen ? { fix: 'name', pre: true, why: 'ยังไม่มีคู่ค้านี้ในรายชื่อ' } : { fix: 'name', pre: false, why: 'ช่องทางนี้ยังไม่อยู่ในกลุ่มไหน' }) }); x.lines++; x.qty += d.qty;
    }
    return { lines: docs.length, qty: docs.reduce((a, d) => a + d.qty, 0), rows: [...m.values()].sort((a, b) => b.qty - a.qty), docs: docs.map(({ grp, gen, ...d }) => d), groups: st.groups.filter(poolable).map(g => ({ id: g.id, name: g.name, rev: g.rev || 0 })), edit: u.can.includes('map') };
  };
  /** ร้านใน Sales Planning ที่ยังไม่รู้ช่องทาง Quota · แถบอยู่ในหน้า Sales Planning */
  GET['/settings/usage-map'] = (st, u) => { needPage(u, 'plan', 'map'); return { shops: u.all ? st.shops.filter(s => !s.pool).map(s => ({ id: s.id, name: s.name })) : [] }; };
  /** เปลี่ยนแบบขาย มีผลวันที่ 1 เดือนถัดไป ยอดเก่าไม่คิดใหม่ · เปลี่ยนกลับก่อนถึงวัน = ยกเลิกรายการนั้น */
  function setSale(st, u, g, sale) { const x = typeof g === 'string' ? st.pools.find(p => p.id === g) || fail(404, 'ไม่พบช่องทาง ' + g) : saleBox(st, g); if (typeof g === 'string' && x.group !== 'MT') fail(400, 'ตั้งแบบขายได้เฉพาะร้าน MT'); saleIn(sale); const was = saleOf(x); if (was === sale) return 0; const from = was ? R.addMonth(todayISO().slice(0, 7), 1) + '-01' : '2026-01-01', l = (x.sale || []).filter(y => y.from < from); if (!l.length || l[l.length - 1].sale !== sale) l.push({ from, sale, by: u.key, at: now() }); x.sale = l; log(st, u, 'ตั้งแบบขาย', x.name, SALE[was], SALE[sale] + (was ? ' ตั้งแต่ ' + dText(from, 1) : '')); cache = null; return 1; }
  /** ร้านในแผนที่ไม่รู้ช่องทาง → รวมเข้าช่องทางที่เลือก ทุกรุ่นของแผนและทุกชุด */
  function joinShop(st, u, s, pool) { const T = addShop(st, pool === 'TT' ? s.name : pool, pool); for (const P of st.plans) { const N = P.lines || JSON.parse(P.z), a = N[s.id]; if (!a) continue; const D = N[T.id] ||= { in: {} }; for (const t of ['in', 'out']) for (const k in a[t]) { const o = D[t] ||= {}; o[k] = o[k] ? o[k].map((v, i) => v + (a[t][k][i] || 0)) : a[t][k]; } delete N[s.id]; if (Object.values(a.in || {}).some(any)) P.had = [...new Set([...(P.had || []), pool])]; if (P.lines) P.lines = N; else P.z = JSON.stringify(N); } for (const x of st.psets) for (const id of Object.keys(x.cells)) if (uncid(id).shop === s.id) { const n = cid(T.id, uncid(id).key, uncid(id).t); x.cells[n] ||= x.cells[id]; delete x.cells[id]; } st.shops = st.shops.filter(x => x !== s); log(st, u, 'จับคู่ร้านใน Sales Planning', s.name, 'รอจับคู่', pool); cache = null; }
  /** {shops:[{id, pool}]} */
  PUT['/settings/usage-map'] = (st, u, q, b) => { needM(u); for (const x of b.shops || []) { const s = st.shops.find(y => y.id === x.id && !y.pool) || fail(404, 'ไม่พบร้าน ' + x.id); if (!x.pool) continue; if (!st.pools.some(p => p.id === x.pool)) fail(400, 'ไม่พบช่องทาง ' + x.pool); joinShop(st, u, s, x.pool); } return { ok: true }; };
  /** เพิ่มช่องทาง Quota ใหม่ {name, group: 'MT'|'ECOM'|'', sale: แบบขาย (MT ต้องมี เว้นแต่กลุ่มชื่อเดียวกันมีแล้ว)} · ได้ครบทั้งเกณฑ์อายุสินค้า (รอเกณฑ์) แผนขาย และชื่อใน TRCLOUD · Quota เริ่มที่ 0 · Tier: MT = 3 · ECOM = 5 · นอกนั้น = 6 · Role ที่เห็นครบทั้งกลุ่มเห็นช่องทางใหม่ด้วย
      ได้กลุ่มลูกค้าชื่อเดียวกันด้วย · มีกลุ่มชื่อนี้ที่ยังไม่เลือกช่องทาง Quota อยู่แล้ว = ใช้กลุ่มนั้น */
  POST['/settings/pools'] = (st, u, q, b) => {
    needM(u); const name = String(b.name || '').trim().slice(0, 30), g = ['MT', 'ECOM'].includes(b.group) ? b.group : name, own = ownerOf(st, name); if (!name || !nk(name) || /[|:]/.test(name)) fail(400, 'ใส่ชื่อช่องทาง'); if (st.pools.some(p => nk(p.name) === nk(name) || nk(p.id) === nk(name)) || R.normCh(name) in GENERIC || (own && own.pool)) fail(409, 'มีช่องทาง ' + name + ' แล้ว', 'dup'); const sl = g === 'MT' ? b.sale ? saleSeed({ sale: saleIn(b.sale) }, '2026-01-01') : own && saleOf(own) ? own.sale : fail(422, 'เลือกแบบขายก่อน', 'sale') : null;
    const same = st.pools.filter(p => p.group === g), all = st.pools.map(p => p.id), add = n => { const at = same.length ? Math.max(...same.map(p => p[n])) : Math.max(...st.pools.map(p => p[n])); for (const p of st.pools) if (p[n] > at) p[n]++; return at + 1; }, P = { id: name, name, group: g, seq: add('seq'), tier: R.tierDef({ id: name, group: g }), lock: false, ...(sl ? { sale: sl } : {}) }; if (st.pools.filter(p => R.tierOf(p) === P.tier).length >= 30) fail(409, 'Tier ' + P.tier + ' มีครบ 30 ช่องทางแล้ว');
    for (const r of st.roles) if (same.length ? same.every(p => r.pools.includes(p.id)) : all.every(p => r.pools.includes(p))) r.pools.push(name); st.pools.push(P); st.channels.splice(st.channels.filter(c => c.pool).length, 0, chanOf(P)); st.crit.push({ id: 'c' + st.seq++, ch: name, ver: 1, from: '2026-01-01', conds: [], contract: '', note: 'ช่องทางใหม่', by: u.key, at: now() }); addShop(st, name, name); cache = null; remap(st, () => { const ch = P.group in CHN ? P.group : 'other', x = own || addGroup(st, u, { name, ch }); x.pool = name; delete x.sale; if (!x.names.some(y => nk(y.n) === nk(name))) x.names.push({ n: R.normCh(name), pre: x.ch === 'MT' }); if (own) { mark1(own, u); put1(st, u, own.id, [['pool', 'ยังไม่เลือก', name]], 'แก้กลุ่มลูกค้า'); } logMoved(st, reword(st)); });
    const U = model(st).U.used[name] || {}; st.quota[name] = { ...U }; st.base[name] = { ...U }; st.round[name] = { '*': { start: todayISO(), month: null, at: '' } }; log(st, u, 'เพิ่มช่องทาง', name, '', g); cache = null; return { ok: true, id: name };
  };
  /* ================================================================ mock — ผู้ใช้ · มอบหมายแทน · Role และสิทธิ์ · ประวัติการใช้งาน (หน้า ?page=role เฉพาะสิทธิ์ admin) */
  const needA = u => need(u, 'admin', 'บัญชีนี้ไม่มีสิทธิ์จัดการผู้ใช้'), adminsN = (st, us) => us.filter(p => onP(p) && p.role && roleBy(st, p.role).can.includes('admin')).length, apprN = (st, us) => us.filter(p => onP(p) && rolesOf(st, p).some(id => roleBy(st, id).can.includes('approve'))).length, LASTA = 'ต้องมีผู้จัดการสิทธิ์ที่ใช้งานอยู่อย่างน้อย 1 คน';
  /** งานที่ค้างอยู่กับคนนี้: ร่าง + ชุดที่ถูกส่งกลับ ทั้ง Quota และแผนขาย · stuck = ที่จะทำต่อไม่ได้หลังเปลี่ยนเป็น p · takers = คนที่รับช่วงต่อได้ครบทุกชุด (ดู Role หลัก) */
  const doable = (r, w) => r.can.includes(w.k) && w.ps.every(p => seesP(r, p)), workOf = (st, id) => [...st.sets.filter(s => s.status === 'draft' && pid(s.by) === id).map(s => ({ s, k: 'set', ps: sentPools(s) })), ...st.psets.filter(s => s.status === 'draft' && pid(s.by) === id).map(s => ({ s, k: 'plan', ps: psPools(st, s) }))];
  const stuckOf = (st, p) => workOf(st, p.id).filter(w => !onP(p) || ![p.role, p.tmp && p.tmp.role].some(id => id && doable(roleBy(st, id), w))), takers = (st, id, l) => st.users.filter(p => p.id !== id && onP(p) && p.role && l.every(w => doable(roleBy(st, p.role), w))).map(p => ({ id: p.id, name: p.name, role: p.role })), workN = l => ({ n: l.length, draft: l.filter(w => w.k === 'set' && !w.s.back).length, back: l.filter(w => w.k === 'set' && w.s.back).length, plan: l.filter(w => w.k === 'plan').length });
  /** รับช่วงต่อ = เปลี่ยนเจ้าของชุด คนเดิมยังนับว่าเคยทำชุดนี้ (อนุมัติไม่ได้) · to ว่าง = ทิ้งร่าง */
  function handOver(st, u, l, to) { for (const { s, k } of l) { const a = s.by; s.rev++; if (!to) { log(st, u, k === 'set' ? 'ทิ้งร่าง' : 'ทิ้งร่างแก้แผน', s.no, a, 'ไม่ส่งงานต่อ'); s.status = 'discarded'; continue; } s.was = [...new Set([...(s.was || []), pid(a)])]; s.by = keyOf(to, to.role); s.hand = { by: a, at: now() }; mark(s, u, 'ส่งงานต่อ', a + ' → ' + s.by); log(st, u, 'ส่งงานต่อ', s.no, a, s.by); } }
  const tmpText = x => x ? x.role + ' · ' + dText(x.from) + ' – ' + dText(x.to, 1) : '';
  /** เริ่มและหมดช่วงแทนเอง (สิทธิ์จริงดูจากวันที่ทุกครั้งที่เรียก ไม่รอตัวนี้) */
  function delegTick(st) { const t = todayISO(); for (const p of st.users) { const x = p.tmp; if (!x) continue; if (t > x.to) { p.tmp = null; mark1(p, SYS); log(st, SYS, 'หมดช่วงแทน', p.id, x.role, ''); } else if (!x.on && x.from <= t) { x.on = 1; log(st, SYS, 'เริ่มแทน', p.id, '', x.role + ' ถึง ' + dText(x.to, 1)); } } }
  function setRole(st, u, p, id, file) { log(st, u, p.role ? 'เปลี่ยน Role' : 'กำหนด Role', p.id, p.role, id); if (file) st.audit[st.audit.length - 1].file = file; p.role = id; if (p.tmp && p.tmp.role === id) p.tmp = null; mark1(p, u); }

  GET['/users'] = (st, u) => {
    needA(u); const h = {}; for (const x of st.audit) if (topicOf(x.act) === 'ผู้ใช้และสิทธิ์' && manBy(st, x.ref)) (h[x.ref] ||= []).push({ at: x.at, by: x.by, act: x.act, from: x.from, to: x.to });
    return { rows: st.users.map(({ on, ...p }) => ({ ...p, tmp: p.tmp ? { ...p.tmp, on: inTerm(p, todayISO()) } : null, last: p.last || 0, work: workN(workOf(st, p.id)), shared: R.sharedAcc(p.name, p.mail), hist: (h[p.id] || []).slice(-20).reverse() })), roles: rolesOut(st), pools: poolsOf(st), approvers: apprN(st, st.users), me: u.id };
  };
  /** {role, delegation: {role, from, to} | null, status: 'on' | 'off', handover_to: รหัสพนักงาน | 'drop', rev, check: true = บอกผลอย่างเดียว} · 409 changed · lastadmin · self · pending (มีงานค้าง ต้องเลือกคนรับ → data {work, to}) */
  PUT['/users/:id'] = { read: b => b.check === true, fn: (st, u, q, b, p) => {
    needA(u); const x = manBy(st, p.id) || fail(404, 'ไม่พบผู้ใช้นี้'); stale(x, 'ผู้ใช้ ' + x.name, x.id, b.rev); const nw = { ...x }, t = todayISO();
    if ('role' in b && b.role !== x.role) { if (!roleBy(st, b.role)) fail(400, 'ไม่มี Role ' + (b.role || 'นี้')); nw.role = b.role; if (nw.tmp && nw.tmp.role === b.role) nw.tmp = null; }
    if ('delegation' in b) { const d = b.delegation; if (d) { const r = roleBy(st, d.role); if (!nw.role) fail(400, 'กำหนด Role หลักก่อน'); if (!r) fail(400, 'เลือก Role ที่แทน'); if (r.id === nw.role) fail(400, 'Role ที่แทนต้องไม่ใช่ Role หลัก'); if (r.can.includes('admin')) fail(400, 'แทน ' + r.id + ' ไม่ได้', 'admin'); const bad = R.termBad(d.from, d.to, t, x.tmp && x.tmp.from); if (bad) fail(400, bad, 'term'); nw.tmp = { role: r.id, from: d.from, to: d.to, on: d.from <= t ? 1 : 0 }; } else nw.tmp = null; }
    if ('status' in b) { if (!['on', 'off'].includes(b.status)) fail(400, 'สถานะไม่ถูกต้อง'); if (b.status === 'off' && x.id === u.id) fail(409, 'ระงับบัญชีของตัวเองไม่ได้', 'self'); nw.status = b.status; }
    const us = st.users.map(y => y === x ? nw : y); if (adminsN(st, st.users) && !adminsN(st, us)) fail(409, LASTA, 'lastadmin');
    const l = stuckOf(st, nw), to = l.length ? takers(st, x.id, l) : [], out = { work: workN(l), to, approvers: apprN(st, us) }; if (b.check) return out;
    if (l.length && !b.handover_to) fail(409, x.name + ' มีงานค้าง ' + l.length + ' รายการ เลือกคนรับช่วงต่อก่อน', 'pending', out); const y = l.length && b.handover_to !== 'drop' ? to.find(z => z.id === b.handover_to) || fail(400, 'คนรับต้องใช้งานอยู่ มีสิทธิ์จัดสรร Quota และเห็นช่องทางครบ', 'taker') : null;
    if (nw.role !== x.role) setRole(st, u, x, nw.role); const a = tmpText(x.tmp), z = tmpText(nw.tmp); if (a !== z) { log(st, u, nw.tmp ? 'มอบหมายแทน' : 'เลิกมอบหมายแทน', x.id, a, z); if (nw.tmp && nw.tmp.on && !(x.tmp && x.tmp.on && x.tmp.role === nw.tmp.role)) log(st, SYS, 'เริ่มแทน', x.id, '', nw.tmp.role + ' ถึง ' + dText(nw.tmp.to, 1)); x.tmp = nw.tmp; }
    if (nw.status !== x.status) { x.status = nw.status; log(st, u, onP(x) ? 'เปิดใช้งาน' : 'ระงับ', x.id, onP(x) ? 'ระงับ' : 'ใช้งาน', onP(x) ? 'ใช้งาน' : 'ระงับ'); } if (l.length) handOver(st, u, l, y ? manBy(st, y.id) : null); mark1(x, u); return { ok: true, approvers: out.approvers };
  } };
  /** {rows:[{row, id, name, mail, role}], file, shared: true = รวมชื่อที่คล้ายบัญชีกลาง, check} · ใช้ทั้งนำเข้าจาก Excel และกำหนด Role หลายคนพร้อมกัน · คนที่มีอยู่แล้วเปลี่ยนได้แค่ Role (ชื่อและอีเมลมาจาก Single Sign-On) */
  POST['/users/import'] = { read: b => b.check === true, fn: (st, u, q, b) => {
    needA(u); const seen = new Set(), rows = (b.rows || []).slice(0, 2000).map(r => {
      const id = String(r.id || '').trim(), x = manBy(st, id), clean = v => R.cleanName(String(v || '').replace(/["\\|⟦⟧<>]/g, '')).slice(0, 80), role = st.roles.find(y => nk(y.id) === nk(r.role)), o = { row: r.row, id, name: x ? x.name : clean(r.name), mail: x ? x.mail : clean(r.mail), role: role ? role.id : String(r.role || '').trim(), was: x ? x.role : '' };
      const bad = !id ? 'ไม่มีรหัสพนักงาน' : !/^[\w.-]{1,20}$/.test(id) ? 'รหัสพนักงานใช้ได้เฉพาะตัวอักษรอังกฤษและตัวเลข' : seen.has(id) ? 'รหัสซ้ำในไฟล์' : !o.name ? 'ไม่มีชื่อ' : !o.role ? 'ไม่ได้ใส่ Role' : !role ? 'ไม่มี Role นี้' : x && !onP(x) ? 'ถูกระงับอยู่' : x && x.role && x.role !== role.id && stuckOf(st, { ...x, role: role.id }).length ? 'มีงานค้าง เปลี่ยน Role จากแผงของคนนี้แทน' : ''; seen.add(id);
      o.res = bad ? 'bad' : !x ? 'add' : x.role === role.id ? 'same' : x.role ? 'role' : 'give'; o.why = bad; o.shared = !bad && o.res !== 'same' && R.sharedAcc(o.name, o.mail); return o; });
    const after = () => { const l = rows.filter(o => /add|give|role/.test(o.res) && (!o.shared || b.shared)), m = new Map(l.map(o => [o.id, o.role])), us = st.users.map(p => m.has(p.id) ? { ...p, role: m.get(p.id) } : p); for (const o of l) if (o.res === 'add') us.push({ id: o.id, role: o.role, status: 'on', tmp: null }); return [l, us]; };
    if (adminsN(st, st.users) && !adminsN(st, after()[1])) for (const o of rows) if (o.res === 'role' && (roleBy(st, o.was) || { can: [] }).can.includes('admin')) { o.res = 'bad'; o.why = LASTA; o.shared = false; }   // ผู้จัดการสิทธิ์คนสุดท้าย: แถวนั้นใช้ไม่ได้ แถวอื่นนำเข้าต่อได้
    const [use, us] = after(), N = k => rows.filter(o => o.res === k).length, out = { rows, n: { add: N('add') + N('give'), role: N('role'), same: N('same'), bad: N('bad'), shared: rows.filter(o => o.shared).length, use: use.length }, approvers: apprN(st, us) }; if (b.check) return out;
    if (!use.length) fail(422, 'ไม่มีแถวที่นำเข้าได้'); if (adminsN(st, st.users) && !adminsN(st, us)) fail(409, LASTA, 'lastadmin'); for (const o of use) { let p = manBy(st, o.id); if (!p) st.users.push(p = { id: o.id, name: o.name, mail: o.mail, role: '', status: 'on', last: 0, tmp: null, rev: 0 }); setRole(st, u, p, o.role, b.file); } return { ok: true, n: use.length, approvers: out.approvers };
  } };

  /* ---------- Tier (v1.11.35): ใครได้ของก่อน และแบ่งใน Tier แบบไหนเมื่อของไม่พอ ---------- */
  const SPT = { ratio: 'ตามสัดส่วน', equal: 'แบ่งเท่ากัน' }, spOf = (st, no) => (st.split || {})[no] === 'equal' ? 'equal' : 'ratio';
  /** ช่องทางที่ผู้ใช้เห็น · groups = กลุ่มลูกค้าของช่องทาง parts = จำนวนคู่ค้า · doc = หักตามช่องทางในเอกสาร ไม่ใช่ตามคู่ค้า */
  const tierRows = (st, u) => { const c = cntG(st); return visPools(st, u).map(p => { const doc = st.groups.some(g => g.pool === '*' && g.ch === p.group), l = doc ? [] : st.groups.filter(g => g.pool === p.id).map(g => ({ id: g.id, name: g.name, parts: c[g.id] || 0 })); return { id: p.id, name: p.name, group: p.group, lock: p.lock, brand: !!p.brand, tier: R.tierOf(p), sale: p.group === 'MT' ? saleOf(p) : ['TT', 'ECOM', 'Export'].includes(p.group) ? 'credit' : '', doc, groups: l, parts: doc ? null : l.reduce((a, g) => a + g.parts, 0) }; }); };
  GET['/settings/tiers'] = (st, u) => { const vis = visPools(st, u); return { rev: st.tierRev || 0, max: R.TIERS, can: u.can.includes('admin'), pools: Object.fromEntries(vis.map(p => [p.id, R.tierOf(p)])), split: Object.fromEntries(R.tiersOf(vis).map(([no]) => [no, spOf(st, no)])), rows: tierRows(st, u) }; };
  /** {pools: {ช่องทาง: Tier}, split: {Tier: 'ratio' | 'equal'}, rev, check: true = บอกว่าผลเปลี่ยนกี่ SKU อย่างเดียว} · Quota ที่อนุมัติแล้วไม่เปลี่ยน เปลี่ยนแค่ว่าของที่มีแบ่งให้ใครก่อน */
  PUT['/settings/tiers'] = { read: b => b.check === true, fn: (st, u, q, b) => {
    need(u, 'admin', 'บัญชีนี้แก้ Tier ไม่ได้'); if (b.rev != null && +b.rev !== (st.tierRev || 0)) fail(409, 'มีคนแก้ Tier ไปก่อนแล้ว เปิดใหม่แล้วแก้อีกครั้ง', 'changed', { rev: st.tierRev || 0 });
    const tier = Object.fromEntries(st.pools.map(p => [p.id, R.tierOf(p)])), split = { ...st.split }, no = v => Number.isInteger(+v) && +v >= 1 && +v <= R.TIERS; for (const id in b.pools || {}) { if (!(id in tier)) fail(404, 'ไม่พบช่องทาง ' + id); if (!no(b.pools[id])) fail(400, 'เลือก Tier 1–' + R.TIERS); tier[id] = +b.pools[id]; }
    for (const t in b.split || {}) { if (!no(t) || !(b.split[t] in SPT)) fail(400, 'วิธีแบ่งใน Tier ไม่ถูกต้อง'); if (b.split[t] === 'equal') split[t] = 'equal'; else delete split[t]; }
    const mv = st.pools.filter(p => tier[p.id] !== R.tierOf(p)), sp = Array.from({ length: R.TIERS }, (x, i) => i + 1).filter(t => (split[t] || 'ratio') !== spOf(st, t)), d = today(), sig = c => c.short.map(y => y.pool + ':' + y.n + ':' + y.why).sort().join(); if (Object.values(tier).some((t, i, l) => l.filter(x => x === t).length > 30)) fail(400, '1 Tier มีได้ไม่เกิน 30 ช่องทาง');
    const skus = mv.length + sp.length ? skusOf(st).filter(k => sig(checkAt(st, d, k)) !== sig(checkAt(st, d, k, null, { tier, split }))).length : 0; if (b.check) return { n: mv.length + sp.length, skus };
    if (mv.length + sp.length) { log(st, u, 'ตั้ง Tier', '', [...mv.map(p => p.name + ' Tier ' + R.tierOf(p)), ...sp.map(t => 'Tier ' + t + ' ' + SPT[spOf(st, t)])].join(' · '), [...mv.map(p => p.name + ' Tier ' + tier[p.id]), ...sp.map(t => 'Tier ' + t + ' ' + SPT[split[t] || 'ratio'])].join(' · ')); for (const p of mv) p.tier = tier[p.id]; st.split = split; st.tierRev = (st.tierRev || 0) + 1; cache = null; } return { ok: true, n: mv.length + sp.length, skus, rev: st.tierRev || 0 };
  } };

  const rolesOut = st => st.roles.map(r => ({ id: r.id, team: r.team, pools: r.pools, can: r.can, custom: !!r.custom, rev: r.rev || 0, users: withRole(st, r.id).map(p => ({ id: p.id, name: p.name, acting: p.role !== r.id })) }));
  GET['/settings/roles'] = (st, u) => needA(u) && ({ roles: rolesOut(st), pools: poolsOf(st), rights: RIGHTS, approvers: apprN(st, st.users) });
  /** {roles:[{id, pools, can, rev}], check: true = บอกว่าอะไรเปลี่ยนและมีผลกับใคร} */
  PUT['/settings/roles'] = { read: b => b.check === true, fn: (st, u, q, b) => {
    need(u, 'admin'); const by = R.RIGHT, nm = poolName(st), chg = []; for (const x of b.roles || []) {
      const r = roleBy(st, x.id); if (!r) continue; stale(r, 'Role ' + r.id, r.id, x.rev); const p = poolsBy(st).map(y => y.id).filter(y => x.pools.includes(y)), c = RIGHTS.filter(y => x.can.includes(y)); if (r.id === 'Root Admin' && !c.includes('admin')) fail(400, 'Root Admin ต้องมีสิทธิ์ตั้งค่า');
      const d = { id: r.id, add: c.filter(y => !r.can.includes(y)), del: r.can.filter(y => !c.includes(y)), chAdd: p.filter(y => !r.pools.includes(y)), chDel: r.pools.filter(y => !p.includes(y)) }; if (d.add.length + d.del.length + d.chAdd.length + d.chDel.length) chg.push({ r, p, c, d });
    }
    const T = chg.map(x => x.r), rs = st.roles.map(r => T.includes(r) ? { ...r, can: chg[T.indexOf(r)].c } : r); if (chg.length && !adminsN({ roles: rs }, st.users)) fail(409, LASTA, 'lastadmin');
    if (b.check) return { changes: chg.map(({ r, c, d }) => ({ ...d, users: withRole(st, r.id).map(p => ({ id: p.id, name: p.name, acting: p.role !== r.id })), both: c.includes('set') && c.includes('approve') })) };
    for (const { r, p, c, d } of chg) { r.pools = p; r.can = c; mark1(r, u); log(st, u, 'แก้ Role', r.id, [d.del.map(k => by[k].t).join(' · '), d.chDel.map(nm).join(' · ')].filter(Boolean).join(' · ') && 'เอาออก ' + [...d.del.map(k => by[k].t), ...d.chDel.map(nm)].join(' · '), d.add.length + d.chAdd.length ? 'เพิ่ม ' + [...d.add.map(k => by[k].t), ...d.chAdd.map(nm)].join(' · ') : ''); }
    return { ok: true, n: chg.length };
  } };
  /** {name, team, from: Role ที่คัดลอก} · ไม่คัดลอกสิทธิ์ admin */
  POST['/settings/roles'] = (st, u, q, b) => { needA(u); const id = R.cleanName(b.name || '').slice(0, 40), a = roleBy(st, b.from) || fail(400, 'เลือก Role ที่จะคัดลอก'); if (!nk(id) || /["\\|⟦⟧<>/]/.test(id)) fail(400, 'ใส่ชื่อ Role'); if (st.roles.some(r => nk(r.id) === nk(id))) fail(409, 'มี Role ' + id + ' แล้ว', 'dup'); const r = { id, team: R.cleanName(b.team || '').slice(0, 30) || a.team, pools: a.pools.slice(), can: a.can.filter(k => k !== 'admin'), custom: true, rev: 0 }; st.roles.push(r); mark1(r, u); log(st, u, 'สร้าง Role', id, '', 'คัดลอกจาก ' + a.id); return { ok: true, id }; };
  DEL['/settings/roles/:id'] = (st, u, q, b, p) => { needA(u); const r = roleBy(st, p.id) || fail(404, 'ไม่พบ Role นี้'); if (!r.custom) fail(409, 'Role เริ่มต้นลบไม่ได้', 'builtin'); const l = st.users.filter(x => x.role === r.id || (x.tmp && x.tmp.role === r.id)); if (l.length) fail(409, 'ยังมีคนใช้ Role นี้: ' + l.map(x => x.name).join(' · '), 'used'); st.roles = st.roles.filter(x => x !== r); st.notes = st.notes.filter(x => x.to !== r.id); log(st, u, 'ลบ Role', r.id, r.team, ''); return { ok: true }; };

  /* ---------- ประวัติการใช้งาน: เก็บต่อท้ายอย่างเดียว ไม่มีเส้นแก้หรือลบ ---------- */
  const TOPICS = ['Quota', 'Sales Planning', 'จัดการข้อมูล', 'ผู้ใช้และสิทธิ์', 'ระบบ'], TOPIC = { Quota: 'จัดสรร Quota|สร้างรายการจัดสรร|ส่งขออนุมัติ|อนุมัติ|ส่งกลับ|ยกเลิกรายการ|ทิ้งร่าง|สร้างชุดจัดสรร|ส่งชุดจัดสรร|อนุมัติชุดจัดสรร|ส่งกลับชุด|ยกเลิกชุด|ทิ้งชุดร่าง|ตั้ง Quota จาก Sales In|Export Template|Import Template|ตั้งลำดับช่องทาง|ตั้ง Tier|เพิ่มช่องทาง|ตัด Quota|แยก Quota รายช่องทาง|Quota เฉพาะช่องทาง', 'Sales Planning': 'เริ่มแก้แผน|ส่งขออนุมัติแผน|อนุมัติแผนขาย|ส่งกลับแผนขาย|ยกเลิกรายการแก้แผน|ทิ้งร่างแก้แผน|Export Template แผน|Import แผน|กรอก Sales Out|นำเข้า Sales Out|ย้ายเป็นเป้า Sales Out|ไม่ย้าย Sales Out เดิม|ไม่ยกแผน KOL มา|จับคู่ร้านใน Sales Planning', 'ผู้ใช้และสิทธิ์': 'กำหนด Role|เปลี่ยน Role|มอบหมายแทน|เลิกมอบหมายแทน|เริ่มแทน|หมดช่วงแทน|ระงับ|เปิดใช้งาน|ส่งงานต่อ|สลับ Role|แก้ Role|สร้าง Role|ลบ Role|ตั้งสิทธิ์', 'ระบบ': 'Export ไฟล์|แปลงข้อมูล|ยืนยันใช้ข้อมูลนี้|ไม่ใช้ข้อมูลนี้|ย้อนกลับชุดก่อน|นำเข้าไฟล์สำรอง Stock|นำเข้าไฟล์สำรอง ยอดใช้ไป' }, ofAct = Object.fromEntries(Object.entries(TOPIC).flatMap(([t, l]) => l.split('|').map(a => [a, t]))), topicOf = a => ofAct[a] || (a.startsWith('Sync ') ? 'ระบบ' : 'จัดการข้อมูล');
  /** ประวัติที่บันทึกก่อน v1.11.38 ใช้คำว่า ชุด · ข้อมูลที่เก็บไว้ไม่ถูกแก้ แปลงเป็นคำใหม่ตอนแสดงที่เดียว (หน้าประวัติ · Export · ประวัติในรายการ) */
  const ACT_NEW = { 'สร้างชุดจัดสรร': 'สร้างรายการจัดสรร', 'สร้างชุด': 'สร้างรายการจัดสรร', 'ส่งชุดจัดสรร': 'ส่งขออนุมัติ', 'อนุมัติชุดจัดสรร': 'อนุมัติ', 'อนุมัติทั้งชุด': 'อนุมัติ', 'ส่งกลับชุด': 'ส่งกลับ', 'ยกเลิกชุด': 'ยกเลิกรายการ', 'ทิ้งชุดร่าง': 'ทิ้งร่าง' }, actT = a => ACT_NEW[a] || a, noteT = t => typeof t === 'string' ? t.replace(/เริ่มชุดใหม่/g, 'เริ่มใหม่').replace(/ที่ไม่อยู่ในชุด/g, 'ที่ไม่อยู่ในรายการ').replace(/ในชุดอื่น/g, 'ในรายการอื่น') : t;
  /** ?topic= &user=(รหัสพนักงาน | 'ระบบ') &from= &to=(วันที่) &before=(n ของแถวสุดท้าย) &limit= · ใหม่สุดก่อน ทีละ 100 · total = จำนวนตามตัวกรอง */
  /** แบบขายในประวัติของรุ่นก่อน → คำปัจจุบัน */
  const saleT = v => typeof v === 'string' ? v.replace(/(Consign|Credit) · /g, '').replace(/^consign(?= ตั้งแต่|$)/, 'ฝากขาย').replace(/^credit(?= ตั้งแต่|$)/, 'ขายขาด') : v;
  GET['/audit'] = (st, u, q) => {
    needA(u); const day = (v, e) => /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? Date.parse(v + 'T00:00:00+07:00') + (e ? 864e5 : 0) : e ? Infinity : 0, a = day(q.from), z = day(q.to, 1), lim = Math.min(2000, Math.max(1, +q.limit || 100)), bf = +q.before || Infinity, rows = [], who = new Set(); let total = 0;
    for (let i = st.audit.length - 1; i >= 0; i--) { const x = st.audit[i], id = pid(x.by); who.add(id); if ((q.topic && topicOf(x.act) !== q.topic) || (q.user && id !== q.user) || x.at < a || x.at >= z) continue; total++; if (x.n < bf && rows.length < lim) rows.push(x); }
    return { rows: rows.map(x => { const id = pid(x.by), m = manBy(st, id), k = String(x.by).split('|'), ref = manBy(st, x.ref); return { n: x.n, at: x.at, uid: id, who: m ? m.name : id, role: m ? (k[1] || '').replace('⟧', '') : '', acting: k.length > 2, topic: topicOf(x.act), act: actT(x.act), ref: ref ? x.ref + ' · ' + ref.name : x.ref, from: saleT(noteT(x.from)), to: saleT(noteT(x.to)), file: x.file || '' }; }), total, more: rows.length === lim && rows.length < total && st.audit.some(x => x.n < rows[lim - 1].n), topics: TOPICS, users: [...who].map(id => [id, (manBy(st, id) || { name: id }).name]).sort((x, y) => (x[0] === 'ระบบ') - (y[0] === 'ระบบ') || x[1].localeCompare(y[1], 'th')) };
  };
  /** หน้าเว็บสร้างไฟล์เอง จึงแจ้งชื่อไฟล์มาเก็บในประวัติ {file} */
  POST['/audit/export'] = { light: true, fn: (st, u, q, b) => { log(st, u, 'Export ไฟล์', R.cleanName(b.file || '').slice(0, 120), '', ''); return { ok: true }; } };


  /* ================================================================ mock — ชุดจัดสรร */
  const LIVE = ['draft', 'submitted'], STATUS = { draft: 'ร่าง', submitted: 'รออนุมัติ', approved: 'อนุมัติแล้ว', cancelled: 'ยกเลิกแล้ว', discarded: 'ทิ้งแล้ว' }, SYS = { id: 'ระบบ', key: 'ระบบ', can: [] }, has = (u, r) => u.can.includes(r);
  /** วันที่ใช้คิดอายุของชุด · ชุดที่ยังไม่มีผลและเลยวันแล้ว = วันนี้ */
  const dayS = s => s.effectiveAt ? R.dn(s.asOf) : Math.max(today(), R.dn(s.asOf));
  /** คนที่ใช้งานอยู่และอนุมัติชุดนี้ได้ (รวมคนที่แทนอยู่ตอนนี้ ไม่รวมคนที่ทำชุดนี้เอง) คนที่ปรับก้อน 🔒 ได้ขึ้นก่อน · '' = ไม่มีใครอนุมัติได้ */
  const approvers = (st, s) => (st.users || []).filter(onP).flatMap(p => rolesOf(st, p).map(id => ({ p, r: roleBy(st, id) }))).filter(x => { if (!x.r.can.includes('approve')) return false; if (!s) return true; const ps = s.cells ? psPools(st, s) : sentPools(s); return pid(s.by) !== x.p.id && !(s.was || []).includes(x.p.id) && (!ps.length || ps.some(p => seesP(x.r, p))); }).sort((a, b) => b.r.can.includes('lock') - a.r.can.includes('lock') || (a.p.role !== a.r.id) - (b.p.role !== b.r.id));
  const whoApprove = (st, s) => { const x = approvers(st, s)[0]; return x ? words(st, keyOf(x.p, x.r.id)) : ''; }, waitText = (st, s) => { const x = approvers(st, s)[0]; return x ? 'รอ ' + x.p.name + ' อนุมัติ' : 'รอผู้อนุมัติ'; };
  /* 2 แบบ (v1.11.35) · mid = ปรับจากปัจจุบัน 5 ขั้น: nw = Quota คงเหลือใหม่ เก็บเฉพาะช่องที่แก้ · month = ตาม Sales In 3 ขั้น: nw = Quota ของทั้งเดือน (Quota ที่แสดง = nw − ใช้ไปตั้งแต่วันที่ 1)
     month: l.pre = Sales In ตามแผน · l.ed[ช่อง] = คนแก้เอง (ระบบไม่แตะ) · nw ที่ต่างจาก pre และไม่อยู่ใน ed = ระบบเกลี่ยเพราะของไม่พอ · s.split = {Tier: วิธีแบ่ง} เฉพาะชุดนี้ · s.key = Stock และค่าตั้งที่ใช้เกลี่ย
     top = เติมเพิ่มเดือนที่ตั้งแล้ว แตะเฉพาะ SKU ใน s.tick · source 'plan' = ระบบตั้งเองวันที่ 1 · scope = ก้อนที่ชุดนี้ตั้งให้ · planPools = ก้อนที่มีแผนของเดือนนั้น */
  const isMon = s => s.kind === 'month', LASTS = s => isMon(s) ? 3 : 5, kindText = s => isMon(s) ? 'ตาม Sales In ' + monText(s.month) + (s.top ? ' · เติมเพิ่ม' : '') : 'ปรับจากปัจจุบัน', monDay = s => s.month + '-01';
  const sentPools = s => isMon(s) && s.scope ? s.scope : [...new Set(Object.values(s.lines).flatMap(l => Object.keys(l.nw)))];
  /** Quota ของทั้งเดือนของ 1 ช่อง · ก้อนมีแผนแต่ SKU ไม่มีในแผน = 0 · ก้อนไม่มีแผนและไม่ได้แก้ = null (คงเลขปัจจุบัน) */
  const tgtOf = (s, k, p) => { const l = s.lines[k]; return l && p in l.nw ? l.nw[p] : (s.planPools || []).includes(p) ? 0 : null; }, preOf = (s, k, p) => (s.planPools || []).includes(p) ? ((s.lines[k] || {}).pre || {})[p] || 0 : null;
  /** ใช้ไปตั้งแต่วันที่ 1 ของเดือนที่จัด (เดือนหน้า = 0 เสมอ) */
  const sinceOf = (st, s, k, p) => ((model(st).U.used[p] || {})[k] || 0) - ((usedTo(st, monDay(s))[p] || {})[k] || 0), leftOf = (T, used) => typeof T === 'number' && T >= 0 ? Math.max(0, T - used) : T;
  /** ชุด ตาม Sales In: เลขที่แสดงของ 1 ช่อง · คนพิมพ์ติดลบ = คงไว้ให้ตรวจขึ้นเตือน · ระบบเกลี่ย = ไม่ต่ำกว่า 0 เสมอ */
  const leftT = (st, s, k, p) => { const T = tgtOf(s, k, p); return T == null ? null : p in ((s.lines[k] || {}).ed || {}) ? leftOf(T, sinceOf(st, s, k, p)) : Math.max(0, R.toNum(T) - sinceOf(st, s, k, p)); };
  /** เลขของเดือนหน้าที่อนุมัติล่วงหน้าไว้แล้ว: at(sku, ช่อง) = Quota · pre = Sales In ตอนอนุมัติ · null = ยังไม่มีชุดล่วงหน้า · ชุดเติมเพิ่มทับเฉพาะ SKU ที่ติ๊ก */
  function preApp(st, m) {
    const c = model(st).pa ||= {}; if (m in c) return c[m]; const l = st.sets.filter(x => x.status === 'approved' && !x.effectiveAt && isMon(x) && x.month === m).sort((a, b) => b.decidedAt - a.decidedAt), of = (k, p) => l.find(x => x.scope.includes(p) && (!x.top || x.tick[k]));
    return c[m] = l.length ? { l, at: (k, p) => { const x = of(k, p); return x ? leftT(st, x, k, p) : null; }, pre: (k, p) => { const x = of(k, p); return x ? preOf(x, k, p) : null; } } : null;
  }
  /** เลขก่อนชุดนี้ = ปัจจุบัน · เติมเพิ่มของเดือนที่ยังไม่เริ่ม = เลขที่อนุมัติล่วงหน้าไว้ */
  const baseOf = (st, s, k, p) => { const a = s.top && s.month > todayISO().slice(0, 7) ? preApp(st, s.month) : null, v = a && a.at(k, p); return v == null ? quotaOf(st, p, k).rem : v; }, baseAll = (st, s, k) => s.top && s.month > todayISO().slice(0, 7) ? Object.fromEntries(st.pools.map(p => [p.id, baseOf(st, s, k, p.id)])) : null;
  /** เป้าของช่อง = Sales In ของเดือน − ใช้ไปตั้งแต่วันที่ 1 ไม่ต่ำกว่า 0 · ช่องทางไม่มีแผน = เลขปัจจุบัน */
  const goalOf = (st, s, k, p) => { const e = preOf(s, k, p); return Math.max(0, e == null ? baseOf(st, s, k, p) : e - sinceOf(st, s, k, p)); };
  /** เกลี่ย 1 SKU ของชุด ตาม Sales In → {ช่องทาง: ได้} · ช่องที่แก้เองได้ของก่อนใน Tier เดียวกัน · ช่องที่ชุดนี้แก้ไม่ได้ (นอก scope / รออนุมัติในชุดอื่น) คงเลขเดิม · free = ลองแบบไม่มีช่องที่แก้เอง */
  function allotOf(st, s, k, busy, free) {
    const ev = evalDay(st, dayS(s)), pools = poolsAt(st, ev, k), ed = free ? {} : (s.lines[k] || {}).ed || {}, want = {}, pin = {}, goal = {}, on = []; for (const { id } of pools) {
      if (!s.scope.includes(id) || (busy && busy.has(k + '|' + id))) { want[id] = Math.max(0, baseOf(st, s, k, id)); pin[id] = 1; continue; } on.push(id); goal[id] = goalOf(st, s, k, id); if (id in ed) { const v = leftT(st, s, k, id), x = R.toNum(v == null ? goal[id] : v); want[id] = Number.isNaN(x) ? 0 : Math.max(0, x); pin[id] = 1; } else want[id] = goal[id]; }
    return { given: R.allot(ev.bySku.get(k) || null, pools, want, { ...st.split, ...s.split }, Object.keys(pin).length ? pin : null).given, goal, on, ed };
  }
  /** ใส่ผลที่ระบบเกลี่ยลงชุด · one = เฉพาะช่องนี้ · ได้ครบเป้า = เลขตามแผนพอดี → มีช่องที่เลขเปลี่ยนไหม */
  function spreadLine(st, s, k, busy, one) {
    const a = allotOf(st, s, k, busy), l = lineOf(s, k); let n = 0; for (const p of one ? [one] : a.on) { if (p in a.ed || !(p in a.goal)) continue; const e = preOf(s, k, p), v = a.given[p] === a.goal[p] ? e : a.given[p] + sinceOf(st, s, k, p); if (v == null ? p in l.nw : l.nw[p] !== v) { n++; if (v == null) delete l.nw[p]; else l.nw[p] = v; } } tidy(s, k); return n;
  }
  /** Stock · ยอดใช้ไป · เกณฑ์ · Tier หรือวันเปลี่ยนหลังเกลี่ย → เกลี่ยร่างใหม่ก่อนเปิด ช่องที่แก้เองคงเดิม · ชุดที่ส่งแล้วไม่แตะ (ตอนอนุมัติใช้กฎ changed) */
  const keyNow = st => [st.active, (st.usageInfo || {}).id, st.dv, todayISO()].join('|'), mustSpread = (st, s) => s.status === 'draft' && isMon(s) && s.key !== keyNow(st) && s.month >= todayISO().slice(0, 7);
  function respread(st) { for (const s of st.sets) if (mustSpread(st, s)) { const busy = busyOf(st, s); let n = 0; for (const k of s.top ? Object.keys(s.tick) : keysOf(st, s)) if (!s.only || s.only.includes(k)) n += spreadLine(st, s, k, busy); s.key = keyNow(st); if (n) s.rev++; } }
  /** SKU ที่ของไม่พอเป้า (ไม่นับที่คนลดเอง) */
  const lowAny = (st, s, k, busy) => { const ed = Object.keys((s.lines[k] || {}).ed || {}).length; if (!ed && !(s.top && !s.tick[k])) return s.scope.some(p => { const v = leftT(st, s, k, p); return v != null && v < goalOf(st, s, k, p); }); const a = allotOf(st, s, k, busy, true); return a.on.some(p => a.given[p] < a.goal[p]); };
  /** เติมเพิ่ม · can = ได้เพิ่มจากตอนนี้และไม่มีช่องไหนลด · adj = เคย ปรับจากปัจจุบัน ในเดือนนี้ · chg = Sales In เปลี่ยนหลังตั้ง Quota ล่วงหน้า → tick = ติ๊กให้ */
  function topInfo(st, s, k, busy) {
    const fut = s.month > todayISO().slice(0, 7), a = allotOf(st, s, k, busy, true), pa = fut ? preApp(st, s.month) : null; let up = false, dn = false; for (const p of a.on) { const b = baseOf(st, s, k, p); if (a.given[p] > Math.max(0, b)) up = true; else if (a.given[p] < b) dn = true; }
    const can = up && !dn, adj = !fut && st.pools.some(p => ((st.mid || {})[p.id] || {})[k]), chg = !!pa && s.planPools.some(p => { const e = pa.pre(k, p); return e != null && e !== preOf(s, k, p); }); return { can, adj, chg, tick: chg || (can && !adj) };
  }
  /** ลองตั้งเดือนนี้โดยไม่บันทึก (ขั้น ① · แจ้งก่อนสิ้นเดือน) แคชตามข้อมูล */
  function simMonth(st, m) { const c = model(st).sim ||= {}; if (c[m]) return c[m]; const s = { id: '', no: '', kind: 'month', status: 'draft', lines: {}, edNo: 0 }; startMonth(st, { pools: st.pools.map(p => p.id), sys: true }, s, m); return c[m] = s; }
  const whoNote = (st, s) => { const ps = sentPools(s); return st.roles.filter(r => r.can.includes('note') && !r.can.includes('admin') && withRole(st, r.id).some(p => p.id !== pid(s.by)) && ps.some(p => seesP(r, p))); };
  const mark = (s, u, act, note, pools) => { s.log.push({ at: now(), by: u.key, act, note: note || '', pools: pools || null }); s.savedAt = now(); };
  function newSet(st, u, asOf, kind) {
    const ym = asOf.slice(2, 7).replace('-', ''), t = now(), s = { id: 's' + st.seq++, no: 'QS-' + ym + '-' + String(st.sets.filter(x => (x.no || '').startsWith('QS-' + ym + '-')).length + 1).padStart(3, '0'), asOf, status: 'draft', step: 1, method: '', kind: kind || 'mid', month: null, only: null, by: u.key, byLock: has(u, 'lock'), at: t, savedAt: t, lines: {}, edNo: 0, exp: null, imp: null, back: null, effectiveAt: null, log: [], seen: {}, rev: 1 };
    st.sets.push(s); return s;
  }
  const asOfOk = v => { const d = dayOf(v); if (d < today() || d > today() + AHEAD) fail(400, 'จัดสรร ณ เลือกได้ตั้งแต่วันนี้ถึง ' + AHEAD + ' วันข้างหน้า'); return R.iso(d); };
  /** มีผล · คงเหลือ = ใหม่ ทั้ง 2 แบบ + บันทึกภาพรวมทุก SKU
      ปรับจากปัจจุบัน: บวกส่วนต่างเข้า mid เฉพาะช่องที่แก้ · จุดเริ่มนับใช้ไป (base) คงเดิม
      ตาม Sales In: เริ่มรอบใหม่ให้ทุก SKU ของก้อนในชุด รวม SKU ที่เลขไม่เปลี่ยน · base = ใช้ไปสะสม ณ สิ้นวันก่อนวันที่ 1 (อนุมัติช้าก็ใช้วันเดิม) · mid = 0 · เติมเพิ่ม (top) = เฉพาะ SKU ที่ติ๊ก รอบเดิม */
  function applySet(st, s, u, at) {
    const used = model(st).U.used, set = (o, p, k, v) => { (o[p] ||= {})[k] = v; }, snap = (k, p, a, b) => { ((s.snap[k] ||= {})[p] = { rem0: a, rem1: b }); if (a !== b) log(st, u, 'จัดสรร Quota', s.no + ' ' + k + ' ' + p, a, b); }; s.snap = {}; st.mid ||= {}; st.round ||= {};
    if (isMon(s)) {
      const ub = usedTo(st, monDay(s)), ks = s.top ? Object.keys(s.tick) : new Set([...skusOf(st), ...Object.keys(s.lines)]); for (const p of s.scope) { const pool = st.pools.find(x => x.id === p); if (!pool) continue; for (const k of s.top ? ks : new Set([...ks, ...Object.keys(st.quota[p] || {}), ...Object.keys(used[p] || {})])) { if (naOf(st, k, pool)) continue; const x = quotaOf(st, p, k), T = leftT(st, s, k, p), v = T == null ? x.rem : T; if (x.rem !== v) snap(k, p, x.rem, v); if (v || (used[p] || {})[k] || k in (st.quota[p] || {})) { set(st.quota, p, k, ((used[p] || {})[k] || 0) + v); set(st.base, p, k, (ub[p] || {})[k] || 0); } if (st.mid[p]) delete st.mid[p][k]; } if (s.top) { const r = roundOf(st, p, '*'); if (r && r.np && s.planPools.includes(p)) delete r.np; continue; } st.round[p] = { '*': { start: monDay(s), month: s.month, at: s.asOf, ...(s.source === 'plan' && !(s.planPools || []).includes(p) ? { np: 1 } : {}) } }; }
      if (s.source === 'plan' || !s.n) s.n = Object.keys(s.snap).length;
    } else for (const k in s.lines) for (const p in s.lines[k].nw) { const x = quotaOf(st, p, k), v = R.toNum(s.lines[k].nw[p]); snap(k, p, x.rem, v); set(st.quota, p, k, ((used[p] || {})[k] || 0) + v); set(st.mid, p, k, x.mid + v - x.rem); }
    s.effectiveAt = at; takeSnap(st, s, R.dn(s.asOf), at); if (isMon(s) && !s.top) backMid(st, s.scope);
  }
  /** เริ่มรอบใหม่แล้ว · ชุด ปรับจากปัจจุบัน ที่ยังรออนุมัติคิดจากเลขของรอบเก่า → ส่งกลับผู้สร้างเอง เฉพาะ SKU ที่แก้ก้อนที่เริ่มรอบใหม่ */
  function backMid(st, pools) {
    const why = 'ตั้ง Quota เดือนใหม่แล้ว ตรวจเลขอีกครั้ง'; for (const s of st.sets) { if (s.status !== 'submitted' || isMon(s)) continue; const ks = Object.keys(s.lines).filter(k => Object.keys(s.lines[k].nw).some(p => pools.includes(p))); if (ks.length) { giveBack(s, SYS, ks.map(sku => ({ sku, reason: why }))); log(st, SYS, 'ส่งกลับ', s.no, '', ks.length + ' SKU · ' + why); } }
  }
  /** ส่งกลับ → ร่างขั้นที่แก้เลขได้ · all = {n, why} ทั้งรายการ แก้ได้ทุก SKU · ไม่มี all = เฉพาะ SKU ใน rs ส่วนอื่นคงค่าเดิม */
  const WHY = 300, whyT = v => String(v || '').trim().slice(0, WHY);
  function giveBack(s, u, rs, all) { for (const x of rs) s.lines[x.sku].back = whyT(x.reason); s.only = all ? null : rs.map(x => x.sku); const n = all ? all.n : rs.length, why = all ? all.why : [...new Set(rs.map(x => whyT(x.reason)))].join(' · '); s.status = 'draft'; s.step = isMon(s) ? 2 : 3; s.method = 'sys'; s.key = null; s.exp = s.imp = null; s.back = { by: u.key, at: now(), n, scope: all ? 'all' : 'some', why }; s.rev++; mark(s, u, 'ส่งกลับ', (all ? 'ทั้งรายการ ' : '') + n + ' SKU · ' + why); }
  /** อนุมัติทั้งชุด · วันนี้หรือเลยวันแล้ว = มีผลทันที · ล่วงหน้า = รอถึงวันนั้น · แจ้งผู้จัดการของก้อนที่ถูกแก้ */
  function approveNow(st, s, u, note) {
    const t = todayISO(), n = isMon(s) ? s.n || 0 : Object.keys(s.lines).length; s.status = 'approved'; s.decidedAt = now(); s.decidedBy = u.key; s.dnote = whyT(note); if (s.asOf < t) { mark(s, SYS, 'ปรับ จัดสรร ณ', dText(s.asOf) + ' → ' + dText(t)); s.asOf = t; }
    const later = s.asOf > t; mark(s, u, 'อนุมัติ', n + ' SKU' + (later ? ' · มีผล ' + dText(s.asOf, 1) : '') + (s.dnote ? ' · หมายเหตุ: ' + s.dnote : '')); if (!later) applySet(st, s, u, now()); log(st, u, 'อนุมัติ', s.no, STATUS.submitted, STATUS.approved + ' · ' + n + ' SKU');
    const to = whoNote(st, s), ps = sentPools(s); for (const r of to) st.notes.push({ id: 'n' + st.seq++, to: r.id, set: s.id, pools: ps.filter(p => r.pools.includes(p)), at: now(), seen: {}, skip: pid(s.by) }); return { ok: true, approved: n, effective: s.asOf, later, notified: to.map(r => r.id) };
  }
  /** ชุดที่อนุมัติล่วงหน้าไว้ เริ่มใช้เมื่อถึงวัน (จริง = งานตอนเที่ยงคืนฝั่ง Server) · เรียกซ้ำได้ ผลเท่าเดิม */
  function tick(st) { const t = todayISO(); for (const s of st.sets.filter(x => x.status === 'approved' && !x.effectiveAt && x.asOf <= t).sort((a, b) => a.asOf < b.asOf ? -1 : a.asOf > b.asOf ? 1 : a.decidedAt - b.decidedAt)) { applySet(st, s, SYS, Date.parse(s.asOf + 'T00:00:00+07:00')); mark(s, SYS, 'เริ่มใช้', dText(s.asOf, 1)); if (isMon(s)) lackNote(st, s); } delegTick(st); autoMonth(st); sweepPs(st); schedule(st); respread(st); }
  /** คนที่ตั้ง ตาม Sales In ได้ = สร้างชุดได้และเห็นทุกช่องทาง */
  const allotters = st => st.roles.filter(r => r.can.includes('set') && st.pools.every(p => r.pools.includes(p.id)) && withRole(st, r.id).length), tell = (st, s, o) => { for (const r of allotters(st)) st.notes.push({ id: 'n' + st.seq++, to: r.id, set: s.id, pools: [], at: now(), seen: {}, ...o }); };
  /** ชุดที่อนุมัติล่วงหน้าเริ่มใช้แล้วแต่วันนี้ของไม่พอ: แจ้งอย่างเดียว ไม่แก้เลขที่อนุมัติ */
  function lackNote(st, s) { const n = Object.keys(s.lines).filter(k => checkAt(st, today(), k).short.length).length; if (n) tell(st, s, { lack: n }); }
  /** วันที่ 1 ของเดือน 00:00 · ช่องทางที่ยังไม่มีชุดที่อนุมัติ → Quota = Sales In ที่อนุมัติของเดือนนั้น ของไม่พอ = เกลี่ยตาม Tier (ไม่มีช่องไหนได้เกิน Sales In · SKU ไม่มีในแผน = 0 · ช่องทางไม่มีแผน = คงเลขเดิม) เริ่มนับใช้ไปใหม่ · แจ้งคนที่จัดสรรได้ว่าระบบเกลี่ยกี่ SKU
      จริง = งานตามเวลาฝั่ง Server · ล่มข้ามคืน = ทำเมื่อกลับมา หักใช้ไปตั้งแต่วันที่ 1 · รันซ้ำได้ผลเท่าเดิม (ดูจากรอบของแต่ละช่องทาง) */
  function autoMonth(st) {
    const cy = todayISO().slice(0, 7); if (!st.auto || st.auto >= cy) return null; st.auto = cy; const ps = poolsOf(st).filter(p => (roundOf(st, p.id, '*') || {}).month !== cy).map(p => p.id); if (!ps.length) return null;
    const at = Date.parse(cy + '-01T00:00:00+07:00'), s = newSet(st, SYS, cy + '-01', 'month'); s.source = 'plan'; startMonth(st, { ...SYS, pools: ps, sys: true }, s, cy); Object.assign(s, { asOf: cy + '-01', at, savedAt: at, submittedAt: at, decidedAt: at, decidedBy: 'ระบบ', step: 3, method: 'sys' }); s.low = s.scope.length ? keysOf(st, s).filter(k => lowAny(st, s, k)).length : 0; s.status = 'approved'; applySet(st, s, SYS, at);
    const no = ps.filter(p => !s.planPools.includes(p)); mark(s, SYS, 'ระบบตั้งจากแผน' + (s.plan ? ' v' + s.plan.v : ''), s.n + ' SKU' + (s.low ? ' · ระบบเกลี่ย ' + s.low + ' SKU' : '') + (no.length ? ' · ไม่มีแผน คงเลขเดิม: ' + no.map(poolName(st)).join(' · ') : '')); log(st, SYS, 'ตั้ง Quota จาก Sales In', s.no, '', kindText(s) + (s.plan ? ' · แผน v' + s.plan.v : '') + (s.low ? ' · ระบบเกลี่ย ' + s.low + ' SKU' : '')); if (s.low) tell(st, s, { low: s.low });
    for (const r of whoNote(st, s)) st.notes.push({ id: 'n' + st.seq++, to: r.id, set: s.id, pools: ps.filter(p => r.pools.includes(p)), at: now(), seen: {} }); return s;
  }

  /** ของตัวเอง = คนเดียวกัน ไม่ว่าใช้ Role ไหน (own = เจ้าของตอนนี้ แก้ได้ · had = เคยทำชุดนี้ด้วย รวมคนที่ส่งงานต่อไปแล้ว อนุมัติไม่ได้) · เห็นและแก้ได้เท่าที่ Role ที่ใช้อยู่เห็นช่องทาง */
  const own = (u, s) => pid(s.by) === u.id, had = (u, s) => own(u, s) || (s.was || []).includes(u.id), toMe = (u, x) => x.to === u.role && x.skip !== u.id && !(x.seen || {})[u.id];
  const seesSet = (st, u, s) => { if (u.all) return true; const ps = sentPools(s); return own(u, s) && !ps.length ? true : (own(u, s) || s.status !== 'draft') && ps.some(p => seesP(u, p)); };
  const getSet = (st, u, id) => { const s = st.sets.find(x => x.id === id && x.status !== 'discarded'); if (!s || !seesSet(st, u, s)) fail(404, 'ไม่พบรายการจัดสรรนี้'); return s; };
  const revOk = (s, rev) => { if (rev !== s.rev) fail(409, 'ข้อมูลถูกแก้แล้ว กรุณาโหลดใหม่', 'stale'); };
  const canEdit = (u, s) => s.status === 'draft' && has(u, 'set') && own(u, s) && sentPools(s).every(p => seesP(u, p));

  /* ---------- ช่อง = SKU × ก้อน · lines เก็บเฉพาะช่องที่แก้ ช่องที่ไม่อยู่ใน nw = เท่าปัจจุบันล่าสุดเสมอ ---------- */
  const lineOf = (s, k) => s.lines[k] ||= { nw: {}, ed: {} }, tidy = (s, k) => { const l = s.lines[k]; if (l && !Object.keys(l.nw).length && !Object.keys(l.ed).length && !l.pre && !l.back) delete s.lines[k]; };
  /** ช่องที่ชุดอื่นที่รออนุมัติจองไว้ → {get('sku|ก้อน') = ชุด, has, size} · ชุดร่างไม่จองอะไร · แบบเดียวกันล็อกกันเสมอ · ตาม Sales In จองทั้งก้อน แต่ที่ยังไม่ถึงวันเริ่มไม่ล็อกชุด ปรับจากปัจจุบัน และชุด ปรับจากปัจจุบัน ไม่ล็อก ตาม Sales In · เติมเพิ่มจองเฉพาะ SKU ที่ติ๊ก */
  function busyOf(st, s) { const m = new Map(), P = {}, t = todayISO(); for (const x of st.sets) { if (x === s || x.status !== 'submitted') continue; if (isMon(x) && !x.top) { if (isMon(s) || x.asOf <= t) for (const p of x.scope) P[p] = x; } else if (isMon(x)) { if (isMon(s) ? x.month === s.month : x.asOf <= t) for (const k in x.tick) for (const p of x.scope) m.set(k + '|' + p, x); } else if (!isMon(s) || (s.top && s.asOf <= t)) for (const k in x.lines) for (const p in x.lines[k].nw) m.set(k + '|' + p, x); } const get = key => m.get(key) || P[key.slice(key.lastIndexOf('|') + 1)]; return { get, has: key => !!get(key), pool: p => P[p], size: m.size + Object.keys(P).length }; }
  /** ช่องที่ชุดอนุมัติล่วงหน้าจะเปลี่ยนให้เมื่อถึงวันเริ่ม (หลายชุด = วันที่ใกล้สุด) */
  const schedOf = st => { const m = new Map(); for (const s of st.sets.filter(x => x.status === 'approved' && !x.effectiveAt).sort((a, b) => a.asOf < b.asOf ? 1 : a.asOf > b.asOf ? -1 : a.decidedAt - b.decidedAt)) for (const k in s.lines) for (const p in s.lines[k].nw) m.set(k + '|' + p, { n: R.toNum(s.lines[k].nw[p]), day: dText(s.asOf, 1) }); return m; };
  /** {ก้อน: คงเหลือใหม่} ที่ใช้ตรวจและแสดง · ตาม Sales In = Quota ของเดือน − ใช้ไปตั้งแต่วันที่ 1 · SKU ที่ไม่ติ๊ก (เติมเพิ่ม) = ไม่เปลี่ยน */
  function nwOf(st, s, k, busy) {
    const free = p => !(busy && busy.size && busy.has(k + '|' + p)); if (!isMon(s)) return Object.fromEntries(Object.entries((s.lines[k] || { nw: {} }).nw).filter(e => free(e[0]))); const o = {}; if (s.top && !s.tick[k]) return o;
    for (const p of s.scope) { const v = leftT(st, s, k, p); if (v != null && free(p) && !naOf(st, k, st.pools.find(x => x.id === p) || { id: p })) o[p] = v; } return o;
  }
  const keysOf = (st, s) => isMon(s) ? [...new Set([...skusOf(st), ...Object.keys(s.lines)])] : Object.keys(s.lines);
  /** ช่องที่แก้จริง (ต่างจากปัจจุบัน) ของชุดร่าง */
  const cellsOf = (st, s) => keysOf(st, s).flatMap(k => { const nw = nwOf(st, s, k); return Object.keys(nw).filter(p => R.toNum(nw[p]) !== baseOf(st, s, k, p)).map(p => ({ sku: k, pool: p })); });
  /** จำนวน SKU ของชุด · ร่างแบบ ตาม Sales In = เฉพาะที่คนแก้เอง */
  const editedN = (st, s) => isMon(s) ? s.status === 'draft' ? Object.values(s.lines).filter(l => Object.keys(l.ed || {}).length).length : s.n || 0 : s.status === 'draft' ? new Set(cellsOf(st, s).map(c => c.sku)).size : Object.keys(s.lines).length;
  /** ช่องที่แก้ไว้ แต่ชุดอื่นส่งไปก่อนแล้ว */
  const clashOf = (st, s, busy) => cellsOf(st, s).filter(c => busy.has(c.sku + '|' + c.pool)).map(c => ({ ...c, no: busy.get(c.sku + '|' + c.pool).no }));
  const lineCheck = (st, s, k, busy) => { const rem = baseAll(st, s, k); return checkAt(st, dayS(s), k, nwOf(st, s, k, busy), rem ? { rem, split: st.split } : null); };
  const signAll = (st, s) => { s.sig = {}; for (const k of isMon(s) ? new Set(cellsOf(st, s).map(c => c.sku)) : Object.keys(s.lines)) s.sig[k] = R.checkSig(lineCheck(st, s, k)); };

  /** ของที่ใช้ร่วมกันทุกแถวของชุด · z = ภาพรวมที่บันทึกตอนอนุมัติ (ชุดที่มีผลแล้วอ่านจากตรงนี้) */
  function ctxOf(st, u, s) {
    const z = s.effectiveAt ? st.snaps.find(x => x.id === s.id) || null : null, draft = s.status === 'draft', ids = z ? z.pools : s.effectiveAt ? [...new Set(Object.values(s.snap || {}).flatMap(o => Object.keys(o)))] : [], leg = ids.some(p => p in OLDG), pools = leg ? ids.map(id => st.pools.find(p => p.id === id) || { id, name: OLDN[id] || id, group: id, old: true }) : poolsBy(st), vis = pools.filter(p => seesP(u, p.id));   // leg = ชุดก่อนแยกรายช่องทาง แสดงที่ระดับกลุ่มตามที่บันทึกไว้
    return { pools, leg, vis, folds: leg ? [] : R.foldsOf(vis), see: p => seesP(u, p), nm: poolName(st), ev: s.effectiveAt ? null : evalDay(st, dayS(s)), busy: draft ? busyOf(st, s) : null, sched: draft ? schedOf(st) : null, z, zr: z ? (model(st).zr ||= {})[z.id] ||= new Map(snapRows(z).map(r => [r[0], r])) : null };
  }
  /** ที่มาของเลขใน ตาม Sales In: user = แก้เอง · spread = ระบบเกลี่ย · plan = ตาม Sales In */
  const srcOfCell = (s, k, p) => { const l = s.lines[k] || {}, e = preOf(s, k, p); return !l.pre ? 'plan' : p in (l.ed || {}) ? 'user' : l.nw && p in l.nw && l.nw[p] !== e ? 'spread' : 'plan'; };
  /** 1 แถวของชุด เฉพาะก้อนที่ผู้ใช้เห็น · คนที่เห็นไม่ครบไม่รู้ชื่อ / ยอดของก้อนอื่น · pools[ก้อน] = {avail, rem: ปัจจุบัน, nw: ใหม่, ch: ช่องนี้เปลี่ยน, busy?, soon?} */
  function lineView(st, u, s, k, x) {
    const l = s.lines[k] || { nw: {}, ed: {} }, see = x.see, out = { sku: k, name: nameOf(st, k), bc: bcOf(st, k), series: seriesOf(st, k), bal: 0, pools: {}, grp: {}, changed: [], cut: [], short: [], wait: 0, bad: [], moved: [], sel: !s.only || s.only.includes(k), line: !!s.lines[k], back: l.back || '', over: 0, reason: (l.reason === 'อื่น ๆ' ? l.reasonText : l.reason) || '', hidden: false, tot: 0 };
    const end = () => { out.warn = out.st === 'bad' || out.short.length > 0 || out.cut.length > 0 || out.hidden; out.text = R.checkText(out, x.nm); if (out.hidden) out.text = (out.short.length || out.cut.length ? out.text + ' · ' : '') + '⚠ กระทบก้อนอื่น ใช้ Lot เดียวกัน'; return out; };
    if (s.effectiveAt) {   // มีผลแล้ว = ตามที่บันทึกตอนอนุมัติ
      const y = x.zr && x.zr.get(k), sn = (s.snap || {})[k] || {}; out.bal = y ? y[1] : null; out.wait = y && y[6] ? y[6].filter(see).length : 0; for (const g of x.folds) out.grp[g.id] = { avail: y && y[5] ? y[5][g.id] ?? null : null }; out.short = y ? y[4].filter(a => a[2] !== 'wait' && see(a[0])).map(a => ({ pool: a[0], n: a[1], why: a[2] || '' })) : [];
      for (const p of x.vis) { const a = y && y[2][x.z.pools.indexOf(p.id)], c = sn[p.id], r = c ? c.rem0 : a ? a[3] : null, v = c ? c.rem1 : r; const o = out.pools[p.id] = { na: !a && !c, avail: a ? a[0] : null, rem: r, nw: v, ch: !!c }; if (isMon(s) && !o.na && (!s.top || s.tick[k])) { const e = preOf(s, k, p.id), T = tgtOf(s, k, p.id); if (e != null) { o.plan = e; o.tgt = Math.max(0, e - Math.max(0, R.toNum(T) - (v || 0))); } else o.tgt = (s.lines[k] || {}).pre ? r : v; o.src = srcOfCell(s, k, p.id); } out.tot += v || 0; if (c) { out.changed.push(p.id); if (p.lock && c.rem1 < c.rem0) out.cut.push(p.id); } }
      if (isMon(s) && s.top) out.tick = !!s.tick[k]; out.st = out.short.length ? 'short' : out.changed.length ? 'ok' : 'same'; return end();
    }
    const r = x.ev.bySku.get(k) || null, rem = baseAll(st, s, k) || remOf(st, k, x.pools), nw = nwOf(st, s, k, x.busy), d = dayS(s), c = lineCheck(st, s, k, x.busy); out.st = c.st; out.bal = r ? r.bal : 0; out.free = out.bal - Object.values(c.val).reduce((a, v) => a + Math.max(0, v), 0);
    out.short = c.short.filter(y => see(y.pool)); out.wait = c.wait.filter(y => see(y.pool)).length; for (const g of x.folds) out.grp[g.id] = { avail: grpAvail(st, x.ev, r, g) }; out.bad = c.bad.filter(y => see(y.pool)); out.cut = c.cut.filter(see); out.changed = s.status === 'draft' || isMon(s) ? c.changed.concat(c.bad.map(y => y.pool)).filter(see) : Object.keys(nw).filter(see);
    if (!u.all && c.changed.length && c.short.length) { const h = y => y.short.filter(z => !see(z.pool)).reduce((a, z) => a + z.n, 0); out.hidden = h(c) > h(checkAt(st, d, k)); } if (c.st === 'short' && !out.short.length) out.st = 'ok';
    for (const p of x.vis) { if (naOf(st, k, p)) { out.pools[p.id] = { na: true, avail: 0, rem: 0, nw: 0, ch: false, want: 0, given: 0 }; continue; } const key = k + '|' + p.id, b = x.busy && x.busy.get(key), d = x.sched && x.sched.get(key), o = out.pools[p.id] = { avail: availOf(st, x.ev, r, p.id), rem: rem[p.id], nw: c.bad.some(y => y.pool === p.id) ? nw[p.id] : c.val[p.id], ch: out.changed.includes(p.id), want: c.want[p.id], given: c.given[p.id] }; if (b) o.busy = b.no; if (d) o.soon = d; if (l.cur && p.id in l.cur) o.sent = l.cur[p.id]; out.tot += c.val[p.id]; if (isMon(s)) { const T = tgtOf(s, k, p.id), e = preOf(s, k, p.id); if (!s.scope.includes(p.id) && !b) o.busy = 'รายการอื่นตอนที่เริ่มรายการนี้'; o.plan = e; o.since = sinceOf(st, s, k, p.id); o.tgt = e == null ? rem[p.id] : goalOf(st, s, k, p.id); o.src = s.top && !s.tick[k] ? '' : srcOfCell(s, k, p.id); if (e === 0 && T === 0 && o.rem > 0) (out.zero ||= []).push(p.id); } else { const q = quotaOf(st, p.id, k); if (q.app > 0) o.pct = Math.max(0, Math.round(q.used / q.app * 100)); } }
    out.over = x.vis.reduce((a, p) => a + Math.max(0, (c.want[p.id] || 0) - (c.given[p.id] || 0)), 0); if (isMon(s)) { out.low = lowAny(st, s, k, x.busy); if (s.top) Object.assign(out, { tick: !!s.tick[k] }, s.status === 'draft' ? (({ can, adj, chg }) => ({ can, adj, chg }))(topInfo(st, s, k, x.busy)) : {}); }
    out.moved = (l.moved || []).filter(y => see(y.pool)); return end();
  }
  /** SKU ทั้งหมดของรายการที่คนนี้เห็น · มีผลแล้ว = ตามที่บันทึกตอนอนุมัติ */
  const setKeys = (st, s, x) => s.effectiveAt ? (x.z ? [...x.zr.keys()] : Object.keys(s.snap || {})) : [...new Set([...skusFor(st, x.vis), ...Object.keys(s.lines)])].sort();
  /** ผลของ 1 แถว ตาม Sales In เทียบฐานเดียวกันทุกหน้า: มีแผน = Sales In · ไม่มีแผน = Quota ปัจจุบัน → {d: ต่าง, low: มีช่องทางที่ได้น้อยกว่าฐาน, lock: ช่องทาง 🔒 ได้น้อยกว่าฐาน} */
  const vsTgt = (r, vis) => { const o = { d: 0, low: false, lock: false }; for (const p of vis) { const c = r.pools[p.id]; if (!c || c.na || !c.src) continue; const d = (Number.isFinite(c.nw) ? c.nw : 0) - (c.tgt || 0); o.d += d; if (d < 0) { o.low = true; if (p.lock) o.lock = true; } } return o; };
  const waitFile = s => s.status === 'draft' && s.method === 'excel' && !!s.exp && !(s.imp && s.imp.at > s.exp.at) && s.step === (isMon(s) ? 2 : 3);
  /** จำนวน SKU ที่ถูกส่งกลับ และเหตุผล (รุ่นก่อนเก็บเหตุผลแยกราย SKU) */
  const backN = s => (s.back && s.back.n) || (s.only || []).length, whyOf = s => (s.back && s.back.why) || [...new Set((s.only || []).map(x => (s.lines[x] || {}).back).filter(Boolean))].join(' · ');
  function setHead(st, u, s) {
    const act = canEdit(u, s) ? 'edit' : s.status === 'submitted' && has(u, 'approve') && !had(u, s) ? 'approve' : 'view', later = s.status === 'approved' && !s.effectiveAt;
    const state = s.status === 'draft' ? (s.back ? 'รอแก้ไข ' + backN(s) + ' SKU' : (s.hand ? 'รับช่วงต่อ' : 'ร่าง') + ' · Step ' + '①②③④⑤'[s.step - 1] + (waitFile(s) ? ' รอไฟล์กลับ' : '')) : s.status === 'submitted' ? waitText(st, s) : s.status === 'cancelled' ? 'ยกเลิก' : 'อนุมัติแล้ว' + (later ? ' · มีผล ' + dText(s.asOf) : ''), note = st.notes.find(x => x.set === s.id && toMe(u, x));
    return { id: s.id, no: s.no, asOf: R.iso(dayS(s)), asOfText: dText(R.iso(dayS(s)), 1), status: s.status, st: stOf(s), state, later, step: s.step, stepText: s.status === 'draft' ? R.STEPS[isMon(s) ? 'month' : 'mid'][s.step - 1] : '', method: s.method, kind: s.kind, month: s.month, kindText: kindText(s), source: s.source || 'user', planV: s.plan ? s.plan.v : 0, last: LASTS(s), top: !!s.top, wide: s.status === 'draft' ? s.wide || 0 : 0, by: s.by, at: s.at, savedAt: s.savedAt, submittedAt: s.submittedAt || null, decidedAt: s.decidedAt || null, decidedBy: s.decidedBy || '', effectiveAt: s.effectiveAt || null, back: s.back ? { ...s.back, n: backN(s), why: whyOf(s), scope: s.back.scope || (s.only ? 'some' : 'all') } : null, dnote: s.dnote || '', n: editedN(st, s), rev: s.rev, exp: s.exp ? { at: s.exp.at, by: s.exp.by, n: s.exp.n } : null, imp: s.imp, waitFile: waitFile(s), act, hand: s.hand || null, mine: act === 'approve' || (act === 'edit' && !!(s.back || s.hand)), note: note ? note.pools : null, tell: note && (note.low || note.lack) ? { low: note.low || 0, lack: note.lack || 0 } : null };
  }
  /** สรุปตามแบบ · ปรับจากปัจจุบัน: ที่มาของที่เพิ่ม คิดทีละ SKU (โยก = min(เพิ่ม, ลด) · จากของที่ยังไม่จัด = เพิ่ม − โยก · คืน = ลด − โยก) · ตาม Sales In: แผนที่ใช้ ต่างจากแผนกี่ช่อง SKU ที่ไม่มีในแผนจะเป็น 0 */
  function kindSum(st, s, vis, rows) {
    if (!isMon(s)) { const o = { move: 0, free: 0, back: 0 }; for (const r of rows) { let up = 0, dn = 0; for (const p of r.changed) { const c = r.pools[p], d = (Number.isFinite(c.nw) ? c.nw : 0) - (c.rem || 0); if (d > 0) up += d; else dn -= d; } const m = Math.min(up, dn); o.move += m; o.free += up - m; o.back += dn - m; } return { src3: o }; }
    const ps = vis.filter(p => (s.planPools || []).includes(p.id)).map(p => p.id); let own = 0; for (const k in s.lines) for (const p of ps) if (srcOfCell(s, k, p) !== 'plan') own++;
    const Q = s.status === 'draft' && !s.only ? planQ(st, s.month) : null, nv = Q && s.scope.some(p => Q.has[p]) && Q.v !== (s.plan || {}).v ? Q.v : 0;
    return { plan: s.plan ? { ...s.plan, own, pools: ps } : null, newPlan: nv, noPlan: vis.filter(p => (s.scope || []).includes(p.id) && !ps.includes(p.id)).map(p => p.id), zero: s.effectiveAt ? 0 : rows.filter(r => r.zero).length };
  }
  /** ชุดเต็ม · ร่าง หรือ ?rows=all = ทุก SKU · ไม่ใส่ = เฉพาะ SKU ที่เปลี่ยน (ตาม Sales In รวม SKU ที่มีช่องไม่ตาม Sales In) · sum = ยอดทั้งชุดทุก SKU ต่อก้อน (ขาด = เฉพาะ SKU ที่เปลี่ยน) */
  /** จำนวน SKU ของรายการ นับแบบเดียวทุกหน้า: ตาม Sales In = ทุก SKU (เติมเพิ่ม = ที่ติ๊ก) · ปรับจากปัจจุบัน = SKU ที่เปลี่ยน */
  const skuN = (s, all) => isMon(s) ? s.top ? all.filter(r => r.tick).length : all.length : all.filter(r => r.changed.length).length;
  function setView(st, u, s, q) {
    const x = ctxOf(st, u, s), edit = canEdit(u, s), draft = s.status === 'draft', full = draft || (q || {}).rows === 'all', keys = setKeys(st, s, x), all = keys.map(k => lineView(st, u, s, k, x)), act = all.filter(r => r.changed.length), off = r => isMon(s) && Object.values(r.pools).some(c => c.src === 'spread' || c.src === 'user'), mine = all.filter(r => r.sel), clash = draft ? clashOf(st, s, x.busy).filter(c => x.see(c.pool)) : [], b = model(st).batch, tn = isMon(s) ? all.filter(r => !s.top || r.tick).map(r => vsTgt(r, x.vis)) : [];
    const sum = x.vis.map(p => { const o = { id: p.id, name: p.name, group: p.group || '', lock: p.lock, tier: p.old ? 0 : R.tierOf(p), from: 0, nw: 0, up: 0, dn: 0, n: 0, short: 0, tgt: 0, own: 0, cut: 0 }; for (const r of all) { const c = r.pools[p.id], v = Number.isFinite(c.nw) ? c.nw : 0; if (s.top && !r.tick) continue; o.from += c.rem || 0; o.nw += v; if (c.src) { o.tgt += c.tgt || 0; if (c.src === 'user') o.own++; if (c.src === 'spread') o.cut++; } if (!r.changed.length) continue; const m = r.short.find(y => y.pool === p.id); if (m) o.short += m.n; if (c.ch) { const d = v - (c.rem || 0); o.n++; if (d > 0) o.up += d; else o.dn += d; } } return o; });
    return { ...setHead(st, u, s), only: !!s.only, pools: x.leg ? x.vis : null, rows: full ? all : all.filter(r => r.changed.length || off(r)), split: Object.fromEntries(R.tiersOf(poolsBy(st)).map(([no]) => [no, (s.split || {})[no] || spOf(st, no)])), stockAt: b ? b.asOf : null, sum, clash, ...kindSum(st, s, x.vis, all), approver: whoApprove(st, s), approverId: s.status === 'submitted' ? ((approvers(st, s)[0] || {}).p || {}).id || '' : '', eff: effOf(s), due: effOf(s).due, notify: whoNote(st, s).filter(r => u.all || r.pools.some(p => u.pools.includes(p))).map(r => r.id), src: s.effectiveAt ? { stock: x.z ? x.z.stock || null : null, usage: x.z ? x.z.usage || null : null } : { stock: b ? b.asOf : null, usage: st.usageInfo ? st.usageInfo.asOf : null },
      count: { all: mine.length, total: all.length, skus: skuN(s, all), act: act.length, bad: all.filter(r => r.st === 'bad').length, warn: mine.filter(r => r.warn).length, short: act.filter(r => r.short.length).length, other: all.filter(r => !r.changed.length && r.short.length).length, over: all.filter(r => r.over > 0 && (!isMon(s) || !s.top || r.tick)).length, ...(isMon(s) ? { low: all.filter(r => r.low).length, own: all.filter(r => Object.values(r.pools).some(c => c.src === 'user')).length, cut: all.filter(r => Object.values(r.pools).some(c => c.src === 'spread')).length, tick: s.top ? Object.keys(s.tick).length : 0, less: tn.filter(v => v.low).length, lock: tn.filter(v => v.lock).length } : {}) },
      can: { edit, cells: edit ? x.vis.map(p => p.id) : [], decide: s.status === 'submitted' && has(u, 'approve') && !had(u, s), own: s.status === 'submitted' && has(u, 'approve') && had(u, s), discard: draft && !s.back && (own(u, s) || has(u, 'approve')), cancel: canCancel(u, s) }, decided: decidedOf(s), auto: autoOf(s), log: s.log.filter(y => u.all || own(u, s) || !y.pools || y.pools.some(p => u.pools.includes(p))).map(y => ({ at: y.at, by: y.by, act: actT(y.act), note: noteT(y.note) })) };
  }
  /** ชุดร่างของคนนี้ (มีได้แบบละ 1 ชุด · ชุดที่ถูกส่งกลับไม่นับ) ใหม่สุดก่อน */
  const draftsOf = (st, u, kind) => st.sets.filter(s => !s.back && !s.hand && canEdit(u, s) && (!kind || s.kind === kind)).sort((a, b) => b.savedAt - a.savedAt);

  /* ---------- รายการชุดจัดสรร (v1.11.36): 5 สถานะ + ภาพรวมถ้าอนุมัติทุกชุดที่รอ ---------- */
  /** สถานะในรายการ · draft = ยังไม่เคยส่ง · back = ถูกส่งกลับ รอแก้ไข */
  const stOf = s => s.status === 'draft' ? (s.back ? 'back' : 'draft') : { submitted: 'wait', approved: 'done', cancelled: 'cancel' }[s.status], ST5 = ['draft', 'wait', 'back', 'done', 'cancel'];
  const canCancel = (u, s) => own(u, s) && (s.status === 'submitted' || (s.status === 'draft' && !!s.back)), autoOf = s => s.source === 'plan';
  /** เรื่องล่าสุดของชุด: ใคร เมื่อไร เพราะอะไร */
  const decidedOf = s => { const k = stOf(s); return k === 'back' ? { by: s.back.by, at: s.back.at, why: whyOf(s) } : k === 'done' ? { by: s.decidedBy || '', at: s.decidedAt, why: s.dnote || '' } : k === 'cancel' ? { by: s.off.by, at: s.off.at, why: s.off.why } : null; };
  /** วันทำการ (จันทร์ – ศุกร์) ที่รอมาแล้ว ไม่นับวันที่ส่ง */
  const waitDays = t => { const a = R.dn(BKK(t).slice(0, 10)); let k = 0; for (let d = a + 1; d <= today(); d++) { const w = new Date(R.iso(d) + 'T00:00:00Z').getUTCDay(); if (w && w < 6) k++; } return k; };
  /** วันที่มีผล · now = มีผลทันทีที่อนุมัติ · due = วันสุดท้ายก่อนถึงวันเริ่ม */
  const effOf = s => { const a = s.status === 'approved' ? s.asOf : R.iso(dayS(s)), t = todayISO(), now = s.status === 'approved' ? !!s.effectiveAt : a <= t; return { day: now && s.status !== 'approved' ? t : a, now, due: s.status === 'submitted' && !now ? R.iso(R.dn(a) - 1) : '' }; };
  const lastAt = s => (decidedOf(s) || {}).at || s.submittedAt || s.savedAt || s.at;
  /** ต่าง ของ 1 ช่อง ปรับจากปัจจุบัน เทียบ Quota ก่อนรายการนี้ · null = ช่องนี้ไม่นับ (ตาม Sales In ใช้ vsTgt) */
  function cellDiff(st, s, k, p) {
    const c = s.effectiveAt && ((s.snap || {})[k] || {})[p]; if (c) return c.rem1 - c.rem0; const v = ((s.lines[k] || {}).nw || {})[p]; if (v === undefined) return null; const cur = s.status === 'draft' || s.status === 'submitted' ? quotaOf(st, p, k).rem : ((s.lines[k].cur || {})[p] ?? quotaOf(st, p, k).rem); return (R.toNum(v) || 0) - cur;
  }
  /** 1 แถวของรายการ ตัวเลขเฉพาะช่องทางที่คนนี้เห็น · res = ผลตรวจ {k: ok | warn | bad | '', text} (ชุดที่รออนุมัติตรวจกับของล่าสุด) */
  function setRow(st, u, s) {
    const k = stOf(s), mon = isMon(s), eff = effOf(s), x = mon || k === 'wait' ? ctxOf(st, u, s) : null, on = r => !s.top || r.tick; let diff = 0, sku = 0, low = 0, short = 0, lk = 0, L = [], ps = sentPools(s).filter(p => seesP(u, p));
    if (mon) { L = setKeys(st, s, x).map(y => lineView(st, u, s, y, x)).filter(on); sku = L.length; for (const r of L) { const v = vsTgt(r, x.vis); diff += v.d; if (v.low) low++; if (v.lock) lk++; } }
    else { for (const y of Object.keys(s.lines)) { let ch = false; for (const p of ps) { const d = cellDiff(st, s, y, p); if (d) { diff += d; ch = true; } } if (ch) sku++; if (((s.lines[y] || {}).short || []).some(z => z[2] !== 'wait' && seesP(u, z[0]))) short++; } if (k === 'wait') L = Object.keys(s.lines).map(y => lineView(st, u, s, y, x)); if (k !== 'draft' && u.all) sku = Object.keys(s.lines).length; }
    const lockNm = mon ? x.vis.filter(p => p.lock).map(p => p.name).join(' / ') : '', warn = k === 'wait' ? L.filter(r => r.warn).length : 0, over = k === 'wait' ? L.filter(r => r.over > 0).length : 0, few = { k: 'warn', text: 'ได้ไม่ครบ ' + low + ' SKU' }; let res = { k: '', text: '' };
    if (k === 'back') res.text = 'ส่งกลับ ' + backN(s) + ' SKU'; else if (k === 'done') res = mon ? low ? few : { k: 'ok', text: '✓ ครบตาม Sales In' } : short ? { k: 'warn', text: 'ขาด ' + short + ' SKU' } : { k: 'ok', text: '✓ พอ' };
    else if (k === 'wait') res = over ? { k: 'bad', text: 'เกินของที่มี ' + over + ' SKU' } : lk ? { k: 'bad', text: lockNm + ' ได้ไม่ครบ ' + lk + ' SKU' } : low ? few : warn ? { k: 'warn', text: 'แจ้งเตือน ' + warn + ' SKU' } : { k: 'ok', text: '✓ พอ' };
    if (k === 'draft' && !mon && !sku) ps = [];
    return { ...setHead(st, u, s), pools: poolsBy(st).map(p => p.id).filter(p => ps.includes(p)), n: sku, diff, vsIn: mon, noPlan: mon ? x.vis.filter(p => (s.scope || []).includes(p.id) && !(s.planPools || []).includes(p.id)).length : 0, warn, over, res, eff, days: k === 'wait' ? waitDays(s.submittedAt) : 0, today: k === 'wait' && BKK(s.submittedAt).slice(0, 10) === todayISO(), decided: decidedOf(s), auto: autoOf(s), when: lastAt(s), own: had(u, s), can: { decide: k === 'wait' && has(u, 'approve') && !had(u, s), edit: canEdit(u, s), cancel: canCancel(u, s) } };
  }
  /** ครบกำหนดก่อน แล้วรอนานสุด */
  const byWait = (a, b) => (a.eff.due || '9') < (b.eff.due || '9') ? -1 : (a.eff.due || '9') > (b.eff.due || '9') ? 1 : a.submittedAt - b.submittedAt, SPAN = 90;
  /** q = {status?, q?: เลขที่ · ผู้สร้าง · SKU, before?: YYYY-MM-DD} · ครั้งละ 90 วัน: ร่าง รออนุมัติ รอแก้ไข ออกในหน้าแรกเสมอ · n = จำนวนต่อสถานะของช่วงนี้ (ไม่ขึ้นกับ status) · older = ใส่ใน before เพื่อดูช่วงก่อนหน้า ('' = ไม่มีแล้ว) */
  GET['/alloc-sets'] = (st, u, q) => {
    const end = q.before ? dayOf(q.before) : today() + 1, from = end - SPAN, live = s => LIVE.includes(s.status), day = s => R.dn(BKK(lastAt(s)).slice(0, 10)), all = st.sets.filter(s => s.status !== 'discarded' && seesSet(st, u, s)), t = String(q.q || '').trim();
    let l = all.filter(s => live(s) ? !q.before : day(s) >= from && day(s) < end); if (t) { const w = t.toLowerCase(), ks = new Set([...Object.keys(st.products), ...skusOf(st)].filter(k => R.find({ sku: k, name: nameOf(st, k), bc: bcOf(st, k), series: '' }, t))), nm = s => (s.no + ' ' + words(st, s.by)).toLowerCase(); l = l.filter(s => nm(s).includes(w) || Object.keys(s.lines).some(k => ks.has(k) && (!s.top || s.tick[k]))); }
    const n = Object.fromEntries(ST5.map(k => [k, l.filter(s => stOf(s) === k).length])), rows = l.filter(s => !q.status || stOf(s) === q.status).map(s => setRow(st, u, s)), wt = rows.filter(r => r.st === 'wait').sort(byWait), rest = rows.filter(r => r.st !== 'wait').sort((a, b) => b.when - a.when);
    return { sets: [...wt, ...rest], n: { ...n, all: l.length }, days: SPAN, older: all.some(s => !live(s) && day(s) < from) ? R.iso(from) : '', see: { sum: has(u, 'approve') || has(u, 'set') } };
  };
  /** ถ้าอนุมัติทุกชุดที่รอ · 1 ก้อนต่อวันที่มีผล (คนละวันไม่รวมกัน) · tiers = เฉพาะช่องทางที่คนนี้เห็น: after = base + up + down ทุก Tier
      เดือนนี้: base = Quota คงเหลือตอนนี้ทุก SKU · เดือนหน้า: base = Sales In (ช่องทางไม่มีแผน = เลขปัจจุบัน) · เห็นทุกช่องทางเท่านั้นจึงมี bal after short dup lock cut
      ชุด ตาม Sales In เดือนนี้กับ ปรับจากปัจจุบัน ที่รอพร้อมกัน = ชุดเดือนชนะในช่องทางของมัน (อนุมัติแล้วเริ่มรอบใหม่ทั้งช่องทาง) */
  GET['/alloc-sets/summary'] = (st, u) => {
    if (!has(u, 'approve') && !has(u, 'set')) fail(403, 'บัญชีนี้ดูภาพรวมรายการที่รออนุมัติไม่ได้', 'forbidden'); const W = st.sets.filter(s => s.status === 'submitted' && seesSet(st, u, s)), by = new Map(), vis = visPools(st, u), cy = todayISO().slice(0, 7); for (const s of W) { const e = effOf(s); if (!by.has(e.day)) by.set(e.day, []); by.get(e.day).push(s); }
    return { list: [...by].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([day, l]) => {
      const next = day.slice(0, 7) > cy && l.every(isMon), mons = l.filter(isMon), scope = next ? new Set(mons.flatMap(s => s.scope)) : null, V = next ? vis.filter(p => scope.has(p.id)) : vis, keys = [...new Set([...skusOf(st), ...l.flatMap(s => Object.keys(s.lines))])].sort(), T = new Map(), hit = {};
      /* เลขหลังอนุมัติของ 1 ช่อง · ชุดเดือนทับชุดปรับ */
      const order = [...l.filter(s => !isMon(s)), ...mons], N = new Map(); for (const s of order) for (const k of isMon(s) ? keysOf(st, s) : Object.keys(s.lines)) { const nw = nwOf(st, s, k); for (const p in nw) { const v = Math.max(0, R.toNum(nw[p]) || 0); let o = N.get(k); if (!o) N.set(k, o = {}); o[p] = { v, s }; } }
      const cell = (k, p) => { const c = (N.get(k) || {})[p], s = c ? c.s : next ? mons.find(x => x.scope.includes(p)) : null, b = next ? goalOf(st, s, k, p) : quotaOf(st, p, k).rem; return { b, v: c ? c.v : next ? baseOf(st, s, k, p) : b, s: c ? c.s : null, src: next && c ? srcOfCell(c.s, k, p) : '' }; };
      for (const p of V) { const no = R.tierOf(p); if (!T.has(no)) T.set(no, { no, pools: [], base: 0, up: 0, down: 0, after: 0, sk: new Set(), lo: new Set() }); const t = T.get(no); t.pools.push(p.id); for (const k of keys) { if (naOf(st, k, p)) continue; const c = cell(k, p.id), d = c.v - c.b; t.base += c.b; t.after += c.v; if (d > 0) t.up += d; else t.down += d; if (d) { t.sk.add(k); if (d < 0) t.lo.add(k); } if (c.s && c.v !== (next ? c.b : quotaOf(st, p.id, k).rem)) (hit[k] ||= new Map()).set(c.s, [...((hit[k].get(c.s)) || []), p.id]); } }
      const g = { day, now: day <= todayISO(), next, month: next ? mons[0].month : '', text: day <= todayISO() ? 'มีผลทันที' : dText(day, 1), n: l.length, skus: new Set([...T.values()].flatMap(t => [...t.sk])).size, tiers: [...T.values()].sort((a, b) => a.no - b.no).map(({ sk, lo, ...t }) => ({ ...t, skus: sk.size, low: lo.size })) }; if (!u.all) return g;
      const ev = evalDay(st, R.dn(day)), R0 = k => ev.bySku.get(k) || null, item = k => ({ sku: k, name: nameOf(st, k), bal: (R0(k) || { bal: 0 }).bal, after: vis.reduce((a, p) => a + (naOf(st, k, p) ? 0 : cell(k, p.id).v), 0), sets: [...(hit[k] || new Map())].map(([s, ps]) => ({ id: s.id, no: s.no, pools: ps })) }), on = Object.keys(hit).sort();
      const over = k => { const c = checkEv(st, ev, k, Object.fromEntries(vis.filter(p => !naOf(st, k, p)).map(p => [p.id, cell(k, p.id).v]))); return Object.keys(c.want).some(p => (c.want[p] || 0) > (c.given[p] || 0) && !c.wait.some(y => y.pool === p)); };
      return { ...g, bal: keys.reduce((a, k) => a + (R0(k) || { bal: 0 }).bal, 0), after: g.tiers.reduce((a, t) => a + t.after, 0), ...(next ? { lock: on.filter(k => V.some(p => p.lock && !naOf(st, k, p) && cell(k, p.id).v < cell(k, p.id).b)).map(item), cut: on.filter(k => V.some(p => !naOf(st, k, p) && cell(k, p.id).src === 'spread')).map(item), short: [], dup: [] } : { short: on.filter(over).map(item), dup: on.filter(k => hit[k].size > 1).map(item) }) };
    }) };
  };
  /** คิวรวมหน้าเดียว (Phase 2 · cfg.queue) · ทุกชุดและแผนที่รออนุมัติ · own = ที่ตัวเองส่ง อนุมัติเองไม่ได้ · n = จำนวนที่คนนี้ต้องทำต่อเรื่อง */
  GET['/approvals'] = (st, u) => {
    needPage(u, 'appr'); const wp = warnPct(st), pl = st.psets.filter(s => s.status === 'submitted' && seesPs(st, u, s)).sort((a, b) => a.submittedAt - b.submittedAt).map(s => { const c = psCells(st, s), df = t => c.reduce((a, x) => a + (x.t === t ? x.to - x.from : 0), 0); return { ...psHead(st, u, s), diff: df('in'), diffOut: df('out'), warn: c.filter(x => pctOf(x) > wp).length, own: had(u, s) }; });
    return { n: { alloc: waitOf(st, u).length, plan: waitPl(st, u).length }, plan: pl, alloc: st.sets.filter(s => s.status === 'submitted' && seesSet(st, u, s)).map(s => setRow(st, u, s)).sort(byWait) };
  };
  const eom = d => R.iso(R.dn(R.addMonth(d.slice(0, 7), 1) + '-01') - 1);
  /** Step ① · เดือนนี้และเดือนหน้า: จัดแล้วหรือยัง (ดูเฉพาะก้อนที่ผู้สร้างดูแล) แผนที่ใช้ · short = ของไม่พอกี่ SKU · topup = เดือนที่ตั้งแล้ว เติมเพิ่มได้กี่ SKU (เฉพาะคนที่เห็นทุกช่องทาง) · ปรับจากปัจจุบัน: วันที่เลือกได้ และ SKU ที่ใช้ไปถึงเส้นเตือน · q = {as_of?} */
  GET['/alloc-sets/start'] = (st, u, q) => {
    need(u, 'set', 'บัญชีนี้จัดสรร Quota ไม่ได้'); const t = todayISO(), cy = t.slice(0, 7), last = allocs(st)[0], w = (st.cfg.warn || {}).used || 80, max = eom(t), a = q.as_of && q.as_of >= t && q.as_of <= max ? q.as_of : t;
    const months = [cy, R.addMonth(cy, 1)].map(m => {
      const start = m + '-01', Q = planQ(st, m), ps = u.pools.filter(p => Q.has[p]), sub = st.sets.find(s => s.status === 'submitted' && isMon(s) && s.month === m && u.pools.every(p => s.scope.includes(p))), done = monthDone(st, u.pools, m);
      const pend = st.psets.filter(s => s.status === 'submitted' && seesPs(st, u, s) && psCells(st, s).some(c => c.t === 'in' && R.addMonth(s.y + '-01', c.m) === m)).length, sim = u.all && ps.length ? simMonth(st, m) : null;
      return { id: m, short: sim && !sim.top ? keysOf(st, sim).filter(k => lowAny(st, sim, k)).length : 0, topup: sim && sim.top ? Object.keys(sim.tick).length : 0, future: start > t, text: monText(m), asOf: start > t ? start : t, off: R.dn(start) > today() + AHEAD, done: done ? dText(done) : '', part: done ? [] : u.pools.filter(p => monthDone(st, [p], m)), wait: sub ? sub.no : '', plan: ps.length ? { v: Q.v, at: Q.at, n: new Set(ps.flatMap(p => Object.keys(Q.pools[p] || {}))).size } : null, pend };
    }), hot = skusOf(st).filter(k => u.pools.some(p => { const x = quotaOf(st, p, k); return x.app > 0 && Math.round(x.used / x.app * 100) >= w; })).length;
    const go = months.find(m => m.plan && !m.done && !m.wait && !m.off) || months.find(m => m.plan && !m.off);   // เดือนเริ่มต้น = เดือนแรกที่มี Sales In และยังไม่ได้ตั้ง
    return { months, all: u.all, kind: u.all && go && go === months[0] && !go.done && !go.wait ? 'month' : 'mid', month: go ? go.id : cy, warn: w, hot, mid: { asOf: a, min: t, max, last: last ? { text: last.text, days: today() - R.dn(last.asOf) } : null } };
  };
  GET['/alloc-sets/:id'] = (st, u, q, b, p) => setView(st, u, getSet(st, u, p.id), q);
  GET['/alloc-sets/:id/lots'] = (st, u, q, b, p) => { const s = getSet(st, u, p.id), d = dayS(s), r = evalDay(st, d).bySku.get(q.sku); if (s.effectiveAt) fail(409, 'รายการนี้มีผลแล้ว ดู Lot ได้ที่แท็บ ภาพรวม'); const x = ctxOf(st, u, s); if (!setKeys(st, s, x).includes(q.sku)) fail(404, 'ไม่มี SKU นี้ในรายการ'); const c = lineCheck(st, s, q.sku, x.busy); return { asOf: R.iso(d), lots: r ? lotRows(r, d, x.vis, visCh(st, u), c) : [], noexp: model(st).L.noexp.get(q.sku) || 0, row: lineView(st, u, s, q.sku, x) }; };
  /** ตาม Sales In: ใส่เลขของทั้งเดือนตามแผนที่อนุมัติแล้วให้ทุกช่องของก้อนที่มีแผน (ไม่มีในแผน = 0) แล้วเกลี่ยตาม Tier เมื่อของไม่พอ · ช่องที่คนแก้แล้วไม่ทับ · ก้อนที่เดือนเดียวกันรออนุมัติอยู่ในชุดอื่นไม่เข้าชุดนี้ · ไม่มีแผน = คงเลขปัจจุบัน
      เดือนที่ตั้งแล้วทุกช่องทาง = เติมเพิ่ม: เปลี่ยนเฉพาะ SKU ที่ติ๊ก · skus = ติ๊กเอง ไม่ใส่ = ระบบติ๊กให้ (topInfo) */
  function startMonth(st, u, s, month, skus) {   // ระบบตั้งเองวันที่ 1 (u.sys) ไม่รอชุดที่ยังรออนุมัติอยู่
    const t = todayISO(), busy = u.sys ? { pool: () => null } : busyOf(st, s), Q = planQ(st, month); s.month = month; s.asOf = month + '-01' > t ? month + '-01' : t; s.scope = poolsOf(st).map(p => p.id).filter(p => u.pools.includes(p) && !busy.pool(p)); if (!s.scope.length) fail(409, 'ตาม Sales In ' + monText(month) + ' รออนุมัติอยู่ใน ' + busy.pool(u.pools[0]).no, 'busy');
    s.planPools = s.scope.filter(p => Q.has[p]); s.plan = s.planPools.length ? { v: Q.v, at: Q.at, n: new Set(s.planPools.flatMap(p => Object.keys(Q.pools[p] || {}))).size } : null; for (const k in s.lines) { const l = s.lines[k]; for (const p in l.nw) if (!(p in l.ed) || !s.scope.includes(p)) delete l.nw[p]; delete l.pre; }
    for (const p of s.planPools) { const pool = st.pools.find(y => y.id === p), P = Q.pools[p] || {}; for (const k of new Set([...skusOf(st), ...Object.keys(P)])) { if (naOf(st, k, pool)) continue; const l = lineOf(s, k); (l.pre ||= {})[p] = P[k] || 0; if (!(p in l.nw)) l.nw[p] = P[k] || 0; } }
    s.top = !!monthDone(st, s.scope, month, s); if (s.top) { const B = busyOf(st, s); s.tick = {}; for (const k of skus || keysOf(st, s)) if (skus ? s.lines[k] || known(st, k) : topInfo(st, s, k, B).tick) s.tick[k] = 1; for (const k in s.lines) if (!s.tick[k]) Object.assign(s.lines[k], { nw: {}, ed: {} }); } else delete s.tick;
    const B = busyOf(st, s); for (const k of s.top ? Object.keys(s.tick) : keysOf(st, s)) spreadLine(st, s, k, B); for (const k in s.lines) tidy(s, k); s.key = keyNow(st);
  }
  const monthOk = (st, m) => { const c = todayISO().slice(0, 7); if (m !== c && m !== R.addMonth(c, 1)) fail(400, 'ตาม Sales In เลือกได้เฉพาะเดือนนี้และเดือนหน้า'); if (R.dn(m + '-01') > today() + AHEAD) fail(409, 'ตั้ง Quota ' + monText(m) + ' ได้ตั้งแต่ ' + dText(R.iso(R.dn(m + '-01') - AHEAD), 1)); if (!Object.keys(planQ(st, m).has).length) fail(422, monText(m) + ' ยังไม่มี Sales In ที่อนุมัติ', 'noplan'); return m; }, midOk = v => { const a = v || todayISO(), t = todayISO(); if (a < t || a > eom(t)) fail(400, 'จัดสรร ณ เลือกได้ตั้งแต่วันนี้ถึง ' + dText(eom(t), 1)); return a; };
  /** เริ่มชุดใหม่ {kind:'month', month, skus? (เติมเพิ่ม: SKU ที่ติ๊ก)} | {kind:'mid', as_of} + replace? · month ใช้ได้เฉพาะ Role ที่เห็นทุกช่องทาง เพราะต้องแบ่งของข้ามช่องทาง (403) · เดือนไม่มี Sales In = 422 'noplan' · มีร่างแบบเดียวกันค้างอยู่ = 409 'draft' จนกว่าจะ replace (ทิ้งร่างเดิมของแบบนั้น) · ร่างของอีกแบบไม่ถูกแตะ */
  POST['/alloc-sets'] = (st, u, q, b) => {
    need(u, 'set', 'บัญชีนี้จัดสรร Quota ไม่ได้'); const kind = b.kind === 'month' ? 'month' : 'mid'; if (kind === 'month' && !u.all) fail(403, 'ตาม Sales In ต้องเห็นทุกช่องทาง ใช้ ปรับจากปัจจุบัน แทน', 'scope'); const mo = kind === 'month' ? monthOk(st, b.month) : null, a = mo ? (mo + '-01' > todayISO() ? mo + '-01' : todayISO()) : midOk(b.as_of), old = draftsOf(st, u, kind); if (old.length && !b.replace) fail(409, 'มีร่าง ' + old[0].no + ' ค้างอยู่', 'draft', { id: old[0].id, kind, text: kindText(old[0]), n: old.reduce((x, s) => x + editedN(st, s), 0) });
    for (const o of old) { o.status = 'discarded'; o.rev++; log(st, u, 'ทิ้งร่าง', o.no, editedN(st, o) + ' SKU', 'เริ่มใหม่'); } const s = newSet(st, u, a, kind); if (mo) { startMonth(st, u, s, mo, Array.isArray(b.skus) ? b.skus.map(String) : null); s.method = 'sys'; } s.step = 2; mark(s, u, 'สร้างรายการจัดสรร', kindText(s) + (s.plan ? ' · แผน v' + s.plan.v : '')); log(st, u, 'สร้างรายการจัดสรร', s.no, '', kindText(s) + ' · ' + a); return { id: s.id };
  };
  /** แก้ 1 ช่อง · ว่าง = 0 · ปรับจากปัจจุบัน: เท่าปัจจุบัน หรือ reset = ไม่เปลี่ยน · ตาม Sales In: เลขที่พิมพ์ = คงเหลือใหม่ เก็บเป็น Quota ของทั้งเดือน (+ ใช้ไปตั้งแต่วันที่ 1) และนับเป็น แก้เอง ช่องอื่นไม่ขยับ · reset หรือพิมพ์เท่าที่ระบบเกลี่ยให้ = กลับไปตามระบบ */
  function putCell(st, u, s, k, pool, val, busy, reset) {
    if (!u.pools.includes(pool)) fail(403, 'บัญชีนี้แก้ช่องทาง ' + pool + ' ไม่ได้', 'forbidden'); if (naOf(st, k, st.pools.find(p => p.id === pool))) fail(422, onlyOf(st, k) ? k + ' ใส่ Quota ได้เฉพาะช่องทาง ' + poolName(st)(onlyOf(st, k)) : 'ช่องทาง ' + poolName(st)(pool) + ' ใช้ได้เฉพาะสินค้าของ ' + poolName(st)(pool), 'na'); const b = busy.get(k + '|' + pool); if (b) fail(409, 'ช่องนี้รออนุมัติใน ' + b.no, 'cell-busy', { cells: [{ sku: k, pool, no: b.no }] });
    if (isMon(s)) {
      if (!s.scope.includes(pool)) fail(409, 'ช่องทางนี้ไม่อยู่ในรายการนี้ เริ่มใหม่ที่ขั้น ①'); if (s.top && !s.tick[k]) fail(409, 'ติ๊ก ' + k + ' ก่อนแก้เลข'); const l = lineOf(s, k), x = R.useVal(val), was = leftT(st, s, k, pool), sys = () => { delete l.ed[pool]; spreadLine(st, s, k, busy, pool); };
      if (reset) { if (pool in l.ed) { sys(); s.edNo++; } return tidy(s, k); } if (x === (was == null ? baseOf(st, s, k, pool) : was)) return; sys(); if (x === (leftT(st, s, k, pool) ?? baseOf(st, s, k, pool))) { s.edNo++; return tidy(s, k); } lineOf(s, k).nw[pool] = Number.isNaN(x) ? String(val).slice(0, 20) : x < 0 ? x : x + sinceOf(st, s, k, pool); lineOf(s, k).ed[pool] = ++s.edNo; return;
    }
    const l = lineOf(s, k), had = pool in l.nw, rem = quotaOf(st, pool, k).rem, x = reset ? rem : R.useVal(val), v = Number.isNaN(x) ? String(val).slice(0, 20) : x; if (v === rem) { if (had) { delete l.nw[pool]; l.ed[pool] = ++s.edNo; } } else if (!had || l.nw[pool] !== v) { l.nw[pool] = v; l.ed[pool] = ++s.edNo; } tidy(s, k);
  }
  /** เกลี่ยให้พอดีกับของ (ปรับจากปัจจุบัน): ลดเท่าที่สูตรเกลี่ยให้ได้ ไม่แตะ 🔒 และช่องที่แก้ไม่ได้ */
  const fitSku = (st, u, s, k, busy) => { const c = lineCheck(st, s, k, busy); let n = 0; for (const p of poolsFor(st, k)) if (c.want[p.id] > c.given[p.id] && u.pools.includes(p.id) && !busy.has(k + '|' + p.id) && !p.lock) { putCell(st, u, s, k, p.id, c.given[p.id], busy); n++; } return n; };
  /** บันทึกร่าง · {rev, step?, method?, cells?:[{sku, pool, val} | {sku, pool, reset:true}], ack?, discard?} · ปรับจากปัจจุบัน: as_of? · fit?:[sku] เกลี่ยให้พอดีกับของ · ตาม Sales In: month? · split?:{Tier: 'ratio'|'equal'} วิธีแบ่งของชุดนี้ · spread?:[sku] เกลี่ยช่องที่ไม่ได้แก้เองใหม่ · reset?:[sku] ล้างที่แก้เองทั้ง SKU · skus?:[sku] SKU ที่ติ๊ก (เติมเพิ่ม) · light = ไม่แตะ Stock / Quota จึงใช้ผลคำนวณเดิมต่อได้ */
  PUT['/alloc-sets/:id'] = { light: true, fn: (st, u, q, b, p) => {
    const s = getSet(st, u, p.id); if (b.discard) { if (s.status !== 'draft' || !(own(u, s) || has(u, 'approve'))) fail(403, 'ทิ้งร่างนี้ไม่ได้', 'forbidden'); if (s.back) fail(409, 'รายการนี้เคยส่งแล้ว ผู้สร้างใช้ ยกเลิกรายการ แทน'); revOk(s, b.rev); log(st, u, 'ทิ้งร่าง', s.no, editedN(st, s) + ' SKU', ''); s.status = 'discarded'; s.rev++; return { ok: true }; }
    if (!canEdit(u, s)) { if (s.status !== 'draft') fail(409, 'รายการนี้' + STATUS[s.status] + ' แก้ไม่ได้'); fail(403, has(u, 'set') ? own(u, s) ? 'Role ที่ใช้อยู่ไม่เห็นช่องทางครบทุกช่องของรายการนี้' : 'แก้ได้เฉพาะรายการที่ตัวเองสร้าง' : 'บัญชีนี้ไม่มีสิทธิ์ทำรายการนี้', 'forbidden'); }
    revOk(s, b.rev); const busy = busyOf(st, s), all = new Set(skusOf(st)), okSku = k => { if (!s.lines[k] && !all.has(k) && !known(st, k)) fail(404, 'ไม่พบ SKU ' + k); if (s.only && !s.only.includes(k)) fail(409, 'แก้ได้เฉพาะ SKU ที่ถูกส่งกลับ'); }; if (b.kind && b.kind !== s.kind) fail(409, 'เปลี่ยนแบบของร่างเดิมไม่ได้ เริ่มใหม่แทน', 'kind'); if (b.as_of && !isMon(s)) s.asOf = midOk(b.as_of);
    if (b.month && isMon(s) && !s.only && (!s.back || b.month === s.month) && (b.month !== s.month || planQ(st, b.month).v !== (s.plan || {}).v)) startMonth(st, u, s, monthOk(st, b.month)); if (b.method) s.method = b.method === 'excel' ? 'excel' : 'sys';
    if (b.ack && isMon(s)) { const out = p => !!busy.pool(p); s.scope = s.scope.filter(p => !out(p)); s.planPools = s.planPools.filter(p => !out(p)); for (const k in s.lines) { for (const p in s.lines[k].nw) if (out(p)) delete s.lines[k].nw[p]; tidy(s, k); } if (!s.scope.length) fail(409, 'ทุกช่องทางของรายการนี้รออนุมัติอยู่ในรายการอื่นแล้ว ทิ้งร่างนี้แทน'); s.key = null; } else if (b.ack) for (const c of clashOf(st, s, busy)) { delete s.lines[c.sku].nw[c.pool]; tidy(s, c.sku); }
    for (const c of b.cells || []) { okSku(c.sku); putCell(st, u, s, c.sku, c.pool, c.val, busy, c.reset); }
    if (isMon(s)) {
      const mine = k => !s.only || s.only.includes(k), go = l => { for (const k of l) spreadLine(st, s, k, busy); }; if (Array.isArray(b.skus) && s.top) { const T = Object.fromEntries(b.skus.map(String).filter(k => s.lines[k] || all.has(k)).map(k => [k, 1])); for (const k in s.tick) if (!T[k] && mine(k)) { delete s.tick[k]; Object.assign(lineOf(s, k), { nw: {}, ed: {} }); tidy(s, k); } for (const k in T) if (!s.tick[k] && mine(k)) { s.tick[k] = 1; go([k]); } }
      if (b.split) { const sp = { ...s.split }; for (const t in b.split) { if (!(b.split[t] in SPT) || !R.tiersOf(poolsBy(st)).some(x => x[0] === +t)) fail(400, 'วิธีแบ่งใน Tier ไม่ถูกต้อง'); if (b.split[t] === spOf(st, t)) delete sp[t]; else sp[t] = b.split[t]; } s.split = sp; go((s.top ? Object.keys(s.tick) : keysOf(st, s)).filter(mine)); }
      for (const k of b.reset || []) { okSku(k); lineOf(s, k).ed = {}; s.edNo++; go([k]); } for (const k of b.spread || []) { okSku(k); go([k]); }
    }
    let fit = 0; for (const k of isMon(s) ? [] : b.fit || []) { okSku(k); fit += fitSku(st, u, s, k, busy); }
    if (b.step) {
      const E = LASTS(s), n = Math.max(s.back ? 2 : 1, Math.min(E, b.step | 0)); if (n > s.step + 1) fail(409, 'ข้าม Step ไม่ได้'); if (n >= 3 && !s.method) fail(422, 'เลือกวิธีก่อน');
      if (n === E) { if (s.top && !Object.keys(s.tick).length) fail(422, 'ติ๊ก SKU ที่จะเติมก่อน'); const c = setView(st, u, s).count; if (c.bad) fail(422, 'มี ' + c.bad + ' SKU ที่ต้องแก้'); if (!c.act && !isMon(s)) fail(422, 'ยังไม่มี SKU ที่เปลี่ยน'); } s.step = n;
    }
    s.savedAt = now(); s.rev++; return { ...setView(st, u, s), fit };
  } };
  POST['/alloc-sets/:id/check'] = { read: true, fn: (st, u, q, b, p) => { const s = getSet(st, u, p.id); return { ...setView(st, u, s, q), changed: s.status === 'submitted' ? changedOf(st, u, s) : [] }; } };
  /** Excel · จำว่า Export แล้ว + ส่งข้อมูลให้สร้างไฟล์ {rev, skus?: เฉพาะที่กรองหรือเลือกไว้} (เฉพาะก้อนที่ผู้ใช้เห็น) · ตาม Sales In: rem = เป้า Sales In (ดูอย่างเดียว) */
  POST['/alloc-sets/:id/export'] = (st, u, q, b, p) => {
    const s = getSet(st, u, p.id); if (!canEdit(u, s)) fail(403, 'ดาวน์โหลดไฟล์แก้ได้เฉพาะผู้จัดสรรรายการนี้', 'forbidden'); revOk(s, b.rev); const pick = Array.isArray(b.skus) ? new Set(b.skus.map(String)) : null, rows = setView(st, u, s).rows.filter(r => r.sel && (!pick || pick.has(r.sku)) && (!s.top || r.tick)); if (!rows.length) fail(422, 'ไม่มี SKU ให้ดาวน์โหลด');
    if (!isMon(s)) s.method = 'excel'; s.step = isMon(s) ? 2 : 3; s.exp = { at: now(), by: u.key, n: rows.length, ed: s.edNo }; s.rev++; mark(s, u, 'Export Template', rows.length + ' SKU'); log(st, u, 'Export Template', s.no, '', rows.length + ' SKU'); const a = R.iso(dayS(s));
    return { rev: s.rev, meta: { set: s.id, no: s.no, asOf: a, asOfText: dText(a, 1), kind: kindText(s), mon: isMon(s), ed: s.edNo, by: u.name, at: s.exp.at }, pools: visPools(st, u), folds: R.foldsOf(visPools(st, u)), rows: rows.map(r => ({ sku: r.sku, name: r.name, bc: r.bc, series: r.series, bal: r.bal, pools: Object.fromEntries(Object.entries(r.pools).map(([k, c]) => [k, { avail: c.avail, rem: isMon(s) ? c.tgt || 0 : c.rem, nw: c.nw, busy: c.busy || '', na: !!c.na }])) })) };
  };
  /** {rev, file, set, ed, rows:[{sku, name, vals, was, rem}], blank?, mode?:'merge'|'replace'} · เทียบกับเลขตอน Export (was) เท่าเดิม = ไม่เปลี่ยน · ผ่าน = ค่าเข้าชุด แล้วไป Step ④ · ไม่ผ่าน = ชุดไม่เปลี่ยน */
  POST['/alloc-sets/:id/import'] = (st, u, q, b, p) => {
    const s = getSet(st, u, p.id); if (!canEdit(u, s)) fail(403, 'อัปโหลดได้เฉพาะผู้จัดสรรรายการนี้', 'forbidden'); revOk(s, b.rev);
    if (b.set !== s.id) { const o = st.sets.find(x => x.id === b.set); fail(409, 'ไฟล์เป็นของรายการ ' + (o && seesSet(st, u, o) ? o.no : 'อื่น') + ' ไม่ใช่ ' + s.no + ' · กรุณาดาวน์โหลดไฟล์จากรายการนี้', 'set'); }
    const val = v => (n => Number.isNaN(n) ? String(v).slice(0, 20) : n)(R.useVal(v)), vis = visPools(st, u), busy = busyOf(st, s), all = new Set([...skusOf(st), ...Object.keys(s.lines)]), seen = {}, dup = [], miss = [], rows = [];
    for (const r of b.rows || []) { if (seen[r.sku]) { dup.push(r.sku); continue; } seen[r.sku] = 1; const w = r.was || {}; if (!Object.keys(w).length || (s.top && !s.tick[r.sku]) || !(s.only ? s.only.includes(r.sku) : all.has(r.sku) || known(st, r.sku))) { if (Object.keys(r.vals).some(x => val(r.vals[x]) !== val(w[x]))) miss.push(r.sku); continue; } rows.push(r); }
    if (dup.length) fail(422, 'SKU ซ้ำในไฟล์: ' + dup.slice(0, 5).join(' · '));
    const cells = r => vis.filter(x => x.id in r.vals && x.id in r.was && !naOf(st, r.sku, x)).map(x => ({ sku: r.sku, p: x.id, v: val(r.vals[x.id]), w: val(r.was[x.id]), rem: r.rem[x.id], e: R.blank(r.vals[x.id]), lock: busy.has(r.sku + '|' + x.id) })), diff = c => c.v !== c.w, open = rows.flatMap(r => cells(r).filter(c => diff(c) && !c.lock)), locked = rows.flatMap(r => cells(r).filter(c => diff(c) && c.lock)).length;
    const nil = open.filter(c => c.e), group = l => [...new Set(l.map(c => c.sku))]; if (nil.length && !b.blank) fail(409, 'ช่องว่าง ' + nil.length + ' ช่อง (' + group(nil).length + ' SKU) จะเป็น 0', 'blank', { cells: nil.length, skus: group(nil).length, list: group(nil).map(k => ({ sku: k, name: nameOf(st, k), pools: nil.filter(c => c.sku === k).map(c => ({ pool: c.p, from: c.w })) })) });
    const since = (k, x) => ((s.lines[k] || { ed: {} }).ed[x] || 0) > (b.ed || 0), chg = group(open), sys = Object.keys(s.lines).filter(k => vis.some(x => since(k, x.id))); if (sys.length && !b.mode) fail(409, 'หลังดาวน์โหลดไฟล์ มีการแก้ในระบบ ' + sys.length + ' SKU เลือกว่าจะรวมอย่างไร', 'choose', { sys: sys.length, file: chg.length, both: chg.filter(k => sys.includes(k)).length });
    /* ใส่ค่าจากไฟล์ · เท่าปัจจุบันตอน Export = ไม่เปลี่ยน */
    const put = c => putCell(st, u, s, c.sku, c.p, c.v, busy, !isMon(s) && c.v === c.rem), byRow = new Map(rows.map(r => [r.sku, cells(r)]));
    if (b.mode === 'replace') for (const k of sys) for (const x of vis) if (since(k, x.id) && !busy.has(k + '|' + x.id)) { const c = (byRow.get(k) || []).find(y => y.p === x.id); if (c) put(c); else putCell(st, u, s, k, x.id, 0, busy, true); }
    for (const k of chg) for (const c of byRow.get(k)) if (!c.lock && (diff(c) || since(k, c.p))) put(c);
    if (!isMon(s)) for (const k of chg) { const r = rows.find(y => y.sku === k), m = vis.filter(x => r.rem[x.id] != null && r.rem[x.id] !== quotaOf(st, x.id, k).rem).map(x => ({ pool: x.id, from: r.rem[x.id], to: quotaOf(st, x.id, k).rem })); if (m.length && s.lines[k]) s.lines[k].moved = m; }
    s.imp = { at: now(), by: u.key, file: String(b.file || '').slice(0, 120), n: chg.length }; if (!isMon(s)) s.method = 'excel'; s.step = isMon(s) ? 2 : 4; s.rev++; const nt = chg.length + ' SKU ที่แก้' + (miss.length ? ' · ข้าม ' + miss.length + ' SKU ที่ไม่อยู่ในรายการ' : '') + (locked ? ' · ข้าม ' + locked + ' ช่องที่รออนุมัติในรายการอื่น' : ''); mark(s, u, 'Import Template', nt); log(st, u, 'Import Template', s.no, '', nt);
    return { ...setView(st, u, s), imported: chg.length, skipped: miss, locked };
  };
  POST['/alloc-sets/:id/submit'] = (st, u, q, b, p) => {
    const s = getSet(st, u, p.id); if (s.status !== 'draft') fail(409, 'รายการนี้' + STATUS[s.status]); if (!canEdit(u, s)) fail(403, 'ส่งได้เฉพาะผู้จัดสรรรายการนี้', 'forbidden'); revOk(s, b.rev);
    const mon = isMon(s); if (mon && s.month < todayISO().slice(0, 7)) fail(409, 'ตาม Sales In ' + monText(s.month) + ' ผ่านไปแล้ว ทิ้งร่างนี้แล้วเริ่มใหม่'); if (s.top && !Object.keys(s.tick).length) fail(422, 'ติ๊ก SKU ที่จะเติมก่อน'); const cl = clashOf(st, s, busyOf(st, s)); if (cl.length) fail(409, cl.length + ' ช่องถูกแก้ในรายการที่ส่งไปแล้ว', 'cell-busy', { cells: cl.filter(c => u.pools.includes(c.pool)) });
    const c = setView(st, u, s).count; if (c.bad) fail(422, 'มี ' + c.bad + ' SKU ที่ตัวเลขไม่ถูกต้อง'); if (!c.act && !mon) fail(422, 'ยังไม่มี SKU ที่เปลี่ยน');
    const miss = srcOf(st, 'D1'); if ((!miss || miss.missed >= 2) && !b.confirmStale) fail(409, miss ? 'ข้อมูล Stock ขาด ' + miss.missed + ' รอบ ยืนยันส่งไหม' : 'ยังไม่มีข้อมูล Stock ยืนยันส่งไหม', 'old-stock');
    /* ปรับจากปัจจุบัน: เก็บเฉพาะช่องที่เปลี่ยน · ตาม Sales In: เก็บทุกช่อง (เริ่มรอบใหม่ทั้งก้อน) เติมเพิ่ม = เฉพาะ SKU ที่ติ๊ก · จำปัจจุบันตอนส่ง ขาด สาเหตุ */
    if (mon) { s.n = c.skus; s.low = c.low; for (const k in s.lines) { if (s.top && !s.tick[k]) { delete s.lines[k]; continue; } const l = s.lines[k]; delete l.back; l.cur = {}; for (const p of s.scope) l.cur[p] = baseOf(st, s, k, p); } }
    else for (const k in s.lines) { const l = s.lines[k]; for (const x in l.nw) if (R.toNum(l.nw[x]) === quotaOf(st, x, k).rem) delete l.nw[x]; if (!Object.keys(l.nw).length) { delete s.lines[k]; continue; } delete l.back; l.cur = {}; for (const x in l.nw) l.cur[x] = quotaOf(st, x, k).rem; l.short = lineCheck(st, s, k).short.map(y => [y.pool, y.n, y.why]); }
    s.byLock = has(u, 'lock'); s.asOf = R.iso(dayS(s)); s.submittedAt = now(); s.back = s.hand = null; s.only = null; s.step = LASTS(s); s.stock = st.active; s.status = 'submitted'; signAll(st, s); s.rev++; const n = mon ? s.n : Object.keys(s.lines).length; mark(s, u, 'ส่งขออนุมัติ', n + ' SKU'); log(st, u, 'ส่งขออนุมัติ', s.no, STATUS.draft, STATUS.submitted + ' · ' + n + ' SKU'); return { ok: true, n, wait: whoApprove(st, s) };
  };
  const decider = (st, u, id, rev) => { need(u, 'approve', 'บัญชีนี้อนุมัติไม่ได้'); const s = getSet(st, u, id); if (had(u, s)) fail(403, 'ผู้สร้างอนุมัติรายการของตัวเองไม่ได้', 'own'); if (s.status !== 'submitted') fail(409, 'รายการนี้' + STATUS[s.status]); revOk(s, rev); return s; };
  /** SKU ที่ผลตรวจเปลี่ยนจากตอนส่ง (Stock · ยอดใช้ไป · เกณฑ์) */
  const changedOf = (st, u, s) => { const nm = poolName(st); return Object.keys(s.lines).filter(k => k in (s.sig || {})).map(k => ({ k, c: lineCheck(st, s, k) })).filter(x => R.checkSig(x.c) !== s.sig[x.k]).map(x => ({ sku: x.k, name: nameOf(st, x.k), text: u.all ? R.checkText(x.c, nm) : '' })); };
  /** อนุมัติทั้งรายการครั้งเดียว {rev, confirm, note?: หมายเหตุถึงผู้ส่ง} · ตรวจซ้ำด้วยข้อมูลล่าสุด ผลเปลี่ยน = 409 code 'changed' จนกว่าจะ confirm */
  POST['/alloc-sets/:id/approve'] = (st, u, q, b, p) => {
    const s = decider(st, u, p.id, b.rev), chg = b.confirm ? [] : changedOf(st, u, s); if (chg.length) fail(409, 'ผลตรวจเปลี่ยนจากตอนส่ง ' + chg.length + ' SKU', 'changed', { changed: chg });
    if (isMon(s) && s.month < todayISO().slice(0, 7)) fail(409, 'ตาม Sales In ' + monText(s.month) + ' ผ่านไปแล้ว ส่งกลับแทน'); s.rev++; return approveNow(st, s, u, b.note);
  };
  /** ไม่อนุมัติ = ส่งกลับให้แก้ {rev, scope: 'all' ทั้งรายการ | 'some' เฉพาะ skus[], reason ต้องมี (422)} · รูปแบบของรุ่นก่อน {returned:[{sku, reason}]} ยังรับ → rs ราย SKU · all = {n, why} */
  function backBody(b, key, ok, n) {
    if (b.returned) { const rs = b.returned.filter(x => ok(x[key])); if (!rs.length) fail(400, 'เลือก SKU ที่ส่งกลับ'); if (rs.some(x => !whyT(x.reason))) fail(400, 'ใส่เหตุผลที่ส่งกลับ'); return { rs, all: null, n: rs.length }; }
    const why = whyT(b.reason); if (!['all', 'some'].includes(b.scope)) fail(400, 'เลือกส่งกลับทั้งรายการ หรือเฉพาะบาง SKU'); if (!why) fail(422, 'ใส่เหตุผลที่ไม่อนุมัติ', 'reason'); if (b.scope === 'all') return { rs: [], all: { n, why }, n };
    const rs = [...new Set((b.skus || b.keys || []).map(String))].filter(ok).map(k => ({ [key]: k, reason: why })); if (!rs.length) fail(400, 'เลือก SKU ที่ส่งกลับ'); return { rs, all: null, n: rs.length };
  }
  POST['/alloc-sets/:id/return'] = (st, u, q, b, p) => {
    const s = decider(st, u, p.id, b.rev), x = backBody(b, 'sku', k => k in s.lines, isMon(s) ? s.n || keysOf(st, s).length : Object.keys(s.lines).length);
    giveBack(s, u, x.rs, x.all); log(st, u, 'ส่งกลับ', s.no, '', (x.all ? 'ทั้งรายการ ' : '') + x.n + ' SKU'); return { ok: true, n: x.n };
  };
  /** ผู้สร้างยกเลิกชุดที่เคยส่งแล้ว {rev, reason} · Quota ไม่เปลี่ยน ช่องที่จองไว้ว่างทันที เปิดกลับไม่ได้ · ผู้อนุมัติใช้ ส่งกลับ แทน (403) · อนุมัติไปก่อนแล้ว = 409 */
  POST['/alloc-sets/:id/cancel'] = (st, u, q, b, p) => {
    const s = getSet(st, u, p.id), why = String(b.reason || '').trim().slice(0, 200); if (!own(u, s)) fail(403, 'ยกเลิกได้เฉพาะผู้สร้างรายการ', 'forbidden'); if (s.status === 'draft' && !s.back) fail(409, 'รายการนี้ยังไม่เคยส่ง ใช้ ทิ้งร่าง แทน'); if (!canCancel(u, s)) fail(409, 'รายการนี้' + STATUS[s.status] + (s.status === 'approved' ? ' ยกเลิกไม่ได้ ใช้ ปรับจากปัจจุบัน แทน' : '')); revOk(s, b.rev); if (!why) fail(400, 'ใส่เหตุผลที่ยกเลิก');
    const was = s.back ? 'รอแก้ไข' : STATUS[s.status]; s.off = { by: u.key, at: now(), why }; s.status = 'cancelled'; s.rev++; mark(s, u, 'ยกเลิกรายการ', why); log(st, u, 'ยกเลิกรายการ', s.no, was, 'ยกเลิก · ' + why); return { ok: true };
  };
  POST['/alloc-sets/:id/seen'] = (st, u, q, b, p) => { getSet(st, u, p.id); for (const x of st.notes) if (x.set === p.id && toMe(u, x)) (x.seen ||= {})[u.id] = now(); return { ok: true }; };

  /* ================================================================ mock — Sales Planning
     แผน 1 รุ่น = Sales In (แผนส่งของ อนุมัติแล้ว = Quota ตั้งต้นของเดือนนั้น) + เป้า Sales Out (เป้าขายหน้าร้านของร้านฝากขาย เก็บไว้เทียบขายจริงใน Phase ถัดไป ไม่กระทบ Quota) · ร้าน × SKU × 12 เดือน · Sales Director อนุมัติ 1 ครั้ง = 1 รุ่น (ปีละชุด รุ่นเก่าเก็บไว้ทุกรุ่น)
     ร้าน (shops) = ช่องทาง Quota 1 ต่อ 1 รหัสเดียวกัน · เฉพาะ TT แยก TT-Sales 1–5 แล้วรวมเป็นก้อนเดียว · key ของแถว = SKU หรือ 'npd:ชื่อ' (สินค้าใหม่ยังไม่มีรหัส ยังไม่เข้า Quota)
     lines[ร้าน] = {in, out: {key: [12]}} · ชุดแก้แผน (psets) เก็บเฉพาะช่องที่แก้ 2 ประเภทในชุดเดียว: cells['ร้าน|in|SKU' หรือ 'ร้าน|out|SKU'] = {v:{เดือน 0–11: เลขใหม่}, e:{เดือน: ลำดับการแก้}}
     แก้ได้ตั้งแต่: Sales In = M+4 (cfg.plan.lock) · เป้า Sales Out = M+1 · salesOut = ขายจริงของร้านฝากขาย ปิดไว้ใน Phase 1 (cfg.actual = false)
     v1.11.36: เป้า Sales Out ซ่อนด้วย cfg.salesOut = false · ข้อมูลเดิมอยู่ครบใน lines[ร้าน].out และในร่าง แต่ไม่นับ ไม่ส่งไปอนุมัติ (ย้ายไปพักที่ st.outHold แล้วกลับเข้าชุดใหม่เมื่อเปิดใช้) · t = out ตอบ 404 'off' */
  const NPD = 'npd:', isNpd = k => k.startsWith(NPD), PT = { in: 'Sales In', out: 'Sales Out' }, soOn = st => !!st.cfg.salesOut, soNeed = (st, t) => { if (t === 'out' && !soOn(st)) fail(404, 'ยังไม่เปิดใช้ส่วนนี้', 'off'); }, noOut = (st, t) => soOn(st) ? t : String(t || '').split(' · ').filter(x => !/เป้า|Sales Out/.test(x)).join(' · ');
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
  const openOut = () => R.addMonth(todayISO().slice(0, 7), 1), openTx = st => ({ swap: ((a, b) => a > b ? null : { from: a, to: b, text: monSpan(+a.slice(0, 4), a.slice(0, 4) === b.slice(0, 4) ? [+a.slice(5) - 1, +b.slice(5) - 1] : [+a.slice(5) - 1]).replace(/^(.*)$/, (m, t) => a.slice(0, 4) === b.slice(0, 4) ? t : t + ' – ' + monText(b)) })(openOut(), R.addMonth(openFrom(st), -1)), open: { from: openFrom(st), text: monText(openFrom(st)) }, openOut: { from: openOut(), text: monText(openOut()) } }), isCon = (st, pool) => saleOf(st.pools.find(p => p.id === pool)) === 'consign';
  /** Sales In: เดือนนี้ = แก้ไม่ได้ · 1–lock เดือนข้างหน้า (swapM) = ย้ายระหว่างช่องทางและลดได้ รวมของ SKU ในเดือนนั้นห้ามเพิ่ม · หลังจากนั้น (openFrom) = แก้ได้ทุกอย่าง
      ข้อยกเว้นเดียว: ช่องทางที่ยังไม่เคยมี Sales In ที่อนุมัติในปีนั้น ใส่ได้ตั้งแต่เดือนนี้ครั้งเดียว และไม่นับในยอดรวม */
  const firstPl = (st, pool, y) => { const c = model(st).fp ||= {}, k = y + '|' + pool; return c[k] ??= !!pool && !plansOf(st, y).some(p => (p.had || []).includes(pool)); };
  const canM = (st, pool, y, m, t) => { const x = ymOf(y, m); return x >= openOut() || (t !== 'out' && x >= todayISO().slice(0, 7) && firstPl(st, pool, y)); }, swapM = (st, y, m, cy) => { const x = ymOf(y, m), c = cy || todayISO().slice(0, 7); return x > c && x <= R.addMonth(c, (st.cfg.plan || {}).lock ?? LOCKM); }, liveM = (y, m) => ymOf(y, m) >= todayISO().slice(0, 7), poolOfShop = (st, id) => (st.shops.find(x => x.id === id) || {}).pool || '';
  const lockFail = (st, cells, y) => { const o = cells.filter(c => c.t === 'out').length, i = cells.length - o; fail(409, [i ? 'แก้ Sales In ได้ตั้งแต่ ' + monText(openOut()) + ' · ' + i + ' ช่องอยู่ในเดือนที่เริ่มแล้ว' : '', o ? 'แก้เป้า Sales Out ได้ตั้งแต่ ' + monText(openOut()) + ' · ' + o + ' ช่องอยู่ในเดือนที่เริ่มแล้ว' : ''].filter(Boolean).join(' · '), 'locked', { from: openOut(), fromOut: openOut(), cells: cells.map(c => ({ t: c.t === 'out' ? 'out' : 'in', shop: c.shop, key: c.key, m: +c.m, month: ymOf(y, c.m) })) }); };
  /** ปีที่เลือกดูได้ = ปีนี้ + ล่วงหน้า cfg.plan.ahead ปี (ค่าเริ่มต้น 2) + ปีเก่าที่มีแผน · yearOk = ปีที่ทำแผนได้: ปีเก่า 409 · ไกลเกิน 422 */
  const lastY = st => +todayISO().slice(0, 4) + ((st.cfg.plan || {}).ahead ?? YEARS), yearOk = (st, v) => { const y = +v, c = +todayISO().slice(0, 4); if (!Number.isInteger(y) || y < 2000) fail(400, 'ปีของแผนไม่ถูกต้อง'); if (y < c) fail(409, 'แผนปี ' + y + ' ผ่านไปแล้ว แก้ไม่ได้', 'past'); if (y > lastY(st)) fail(422, 'ทำแผนได้ถึงปี ' + lastY(st), 'far'); return y; };
  const plYears = st => { const y = +todayISO().slice(0, 4); return [...new Set([...Array.from({ length: lastY(st) - y + 1 }, (x, i) => y + i), ...st.plans.map(p => p.y)])].sort(); }, plYear = (st, v) => { const ys = plYears(st), y = +v, c = +todayISO().slice(0, 4); return ys.includes(y) ? y : +todayISO().slice(5, 7) >= 11 && planNow(st, c + 1) ? c + 1 : c; };
  const plName = (st, k) => isNpd(k) ? k.slice(4) : nameOf(st, k), plInfo = (st, k) => isNpd(k) ? { key: k, sku: '', npd: true, name: k.slice(4), bc: '', series: '' } : { key: k, sku: k, npd: false, name: nameOf(st, k), bc: bcOf(st, k), series: seriesOf(st, k) }, byKey = (a, b) => isNpd(a) - isNpd(b) || (a < b ? -1 : a > b ? 1 : 0), M12 = Array.from({ length: 12 }, (x, i) => i);
  const shopHead = (st, s) => { const p = st.pools.find(x => x.id === s.pool) || {}; return { id: s.id, name: s.name, pool: s.pool, group: p.group || '', sale: saleOf(p), mt: p.group === 'MT', old: !!s.old }; };
  /** ยอดรวมต่อเดือนของ 1 ร้าน · t = out ที่ยังไม่มีเป้า = null (ไม่บังคับกรอก) */
  const shopView = (st, L, s, t) => { const r = Object.values((L[s.id] || {})[t || 'in'] || {}), no = t === 'out' && !r.some(any), m = M12.map(i => no ? null : r.reduce((a, v) => a + (v[i] || 0), 0)); return { ...shopHead(st, s), skus: r.filter(any).length, m, tot: no ? null : sum12(m) }; };
  /** เดือนสุดท้ายที่มี Sales In (รุ่นล่าสุดของทุกปี) → {to, text, next: ปีที่เริ่มทำได้แล้ว เมื่อแผนครอบไม่ถึง 12 เดือนข้างหน้า} */
  function planEnd(st) { let to = ''; for (const y of new Set(st.plans.map(p => p.y))) { const L = linesOf(planNow(st, y)); for (const id in L) for (const r of Object.values(L[id].in || {})) for (let i = 11; i >= 0; i--) if (r[i] > 0) { const x = ymOf(y, i); if (x > to) to = x; break; } } const cy = todayISO().slice(0, 7); return { to, text: to ? monText(to) : '', next: !to || to < R.addMonth(cy, 12) ? +(to && to >= cy ? R.addMonth(to, 1) : cy).slice(0, 4) : 0 }; }
  const conPools = (st, u) => visPools(st, u).filter(p => saleOf(p) === 'consign'), monHead = (st, y, t) => M12.map(i => ({ text: R.MON[i] + ' ' + String(y).slice(2), ym: ymOf(y, i), past: !liveM(y, i), lock: ymOf(y, i) < openOut(), swap: t !== 'out' && swapM(st, y, i) }));
  /** แผงดูแผนของขั้น ① · แผนรุ่นที่ขั้น ① ใช้คำนวณ เดือนเดียว ทุกช่องทาง · 1 แถว = 1 SKU: p {ช่องทาง: Sales In} · tot · bal = ของที่มี · low = ของไม่พอ นับแบบเดียวกับขั้น ① (เดือนที่ตั้งแล้ว = แผนเกินของที่มี) · เฉพาะคนที่เห็นทุกช่องทาง */
  function planMon(st, u, mo) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mo)) fail(400, 'เดือนไม่ถูกต้อง'); if (!u.all) fail(403, 'แผงนี้ใช้ได้เฉพาะคนที่เห็นทุกช่องทาง', 'forbidden'); const Q = planQ(st, mo), L = linesOf(planNow(st, +mo.slice(0, 4))), i = +mo.slice(5) - 1, by = {};
    for (const s of st.shops) for (const [k, r] of Object.entries((L[s.id] || {}).in || {})) if (r[i] > 0) { const o = by[k] ||= {}; o[s.pool] = (o[s.pool] || 0) + r[i]; } const sim = Object.keys(Q.has).length ? simMonth(st, mo) : null, ev = evalDay(st, sim ? dayS(sim) : today());
    const rows = Object.keys(by).sort(byKey).map(k => { const tot = Object.values(by[k]).reduce((x, v) => x + v, 0), r = isNpd(k) ? null : ev.bySku.get(k), bal = isNpd(k) ? null : r ? r.bal : 0; return { ...plInfo(st, k), p: by[k], tot, bal, low: !isNpd(k) && (sim && !sim.top ? lowAny(st, sim, k) : tot > bal) }; });
    return { month: mo, text: monText(mo), v: Q.v, at: Q.at, pools: poolsBy(st).filter(p => rows.some(r => r.p[p.id])).map(p => ({ id: p.id, name: p.name, group: p.group || '' })), rows, short: rows.filter(r => r.low).length };
  }
  /** แผนของ 1 ปี · q = {year, v: รุ่น (ไม่ใส่ = ล่าสุดที่อนุมัติ), shop: '' = ทุกช่องทาง | รหัสช่องทางหรือ tt-sales N หลายตัวคั่นด้วย , (ตัวเลข = ผลรวมของที่เลือก), by: 'shop' = แต่ละแถวมี sh {ช่องทาง: [12]} ด้วย (ไฟล์ดาวน์โหลด), t: 'in' | 'out', month: 'YYYY-MM' = แผนของเดือนเดียวตามที่ขั้น ① ใช้คำนวณ} · เห็นเฉพาะช่องทางตัวเอง · t = out: เป้า Sales Out ของร้านฝากขาย (ร้านที่เปลี่ยนเป็น Credit ไม่แสดง)
      redo = ร้านที่ไฟล์เดิมมีแต่ Sales Out และยังไม่มี Sales In ในปีนี้ ต้องนำเข้าไฟล์ใหม่ (จากการอัปเกรด v1.11.30) */
  GET['/plan'] = (st, u, q) => {
    needPage(u, 'plan'); soNeed(st, q.t); if (q.month) return planMon(st, u, String(q.month)); const t = q.t === 'out' ? 'out' : 'in', con = soOn(st) ? conPools(st, u) : [], y = plYear(st, q.year), past = y < +todayISO().slice(0, 4), base = { year: y, years: plYears(st), none: plYears(st).filter(v => !planNow(st, v)), past, months: monHead(st, y, t), t, ...openTx(st), con: con.map(p => ({ id: p.id, name: p.name })), can: { edit: canPl(u) && !past, out: !!st.cfg.actual && canPl(u) && con.length > 0 } };
    const all = plansOf(st, y), cur = all[all.length - 1] || null, P = q.v ? all.find(p => p.v === +q.v) || fail(404, 'ไม่พบแผนรุ่นนี้') : cur, L = linesOf(P), shops = visShops(st, u).filter(s => t === 'in' || con.some(p => p.id === s.pool)).map(s => shopView(st, L, s, t)).filter(s => !s.old || s.tot), ask = String(q.shop || '').split(',').filter(Boolean), some = shops.filter(s => ask.includes(s.id) || ask.includes(s.pool)), pick = some.length ? some : shops, on = some.map(s => s.id).join(), R1 = {}, by = q.by === 'shop' ? {} : null;
    for (const s of pick) { const r = (L[s.id] || {})[t] || {}; for (const k in r) if (any(r[k])) { R1[k] = R1[k] ? R1[k].map((v, i) => v + (r[k][i] || 0)) : M12.map(i => r[k][i] || 0); if (by) (by[k] ||= {})[s.id] = M12.map(i => r[k][i] || 0); } }
    const live = st.psets.filter(x => x.y === y && LIVE.includes(x.status)), mine = live.filter(x => x.status === 'draft' && own(u, x) && seesPs(st, u, x)), pend = live.filter(x => x.status === 'submitted' && seesPs(st, u, x));
    return { ...base, cur: P ? { v: P.v, at: P.at, by: P.by, ok: P.ok, no: P.no || '', old: P !== cur } : null, versions: all.map(p => ({ v: p.v, at: p.at, by: p.by, ok: p.ok, no: p.no || '', n: p.n, note: noOut(st, p.note || '') })).reverse(), shops, shop: on, rows: Object.keys(R1).sort(byKey).map(k => ({ ...plInfo(st, k), m: R1[k], tot: sum12(R1[k]), ...(by ? { sh: by[k] } : {}) })), end: planEnd(st), pend: pend.map(x => ({ id: x.id, no: x.no, by: x.by, at: x.submittedAt, own: had(u, x), due: dueOf(st, x) })), mine: mine.map(x => ({ id: x.id, no: x.no, back: x.back, n: psCells(st, x).length, savedAt: x.savedAt, late: x.lateN || 0 })), gone: st.psets.filter(x => x.gone && !x.gone.seen && own(u, x)).map(x => ({ id: x.id, no: x.no, n: x.gone.n, span: x.gone.span })), wait: u.all ? st.shops.filter(x => !x.pool).length : 0, redo: (st.redo || []).filter(x => x.y === y && (u.all || u.pools.includes(x.pool)) && !isCon(st, x.pool) && firstPl(st, x.pool, y)).map(x => x.name) };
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
  function outPut(st, u, y, l) { let n = 0; const t = now(); st.salesOut ||= {}; for (const [c, v] of l) { const ym = ymOf(y, c.m), was = outAt(st, c.shop, c.key, ym); if (was === v) continue; const T = (st.salesOut[c.shop] ||= {})[c.key] ||= {}; if (v == null) delete T[ym]; else T[ym] = { q: v, by: u.key, at: t }; if (!Object.keys(T).length) delete st.salesOut[c.shop][c.key]; log(st, u, 'กรอก Sales Out', poolName(st)(c.shop) + ' ' + c.key + ' ' + monText(ym), was == null ? '–' : was, v == null ? '–' : v); n++; } return n; }
  /** ตารางกรอก · q = {year, shop} · rows = ทุก SKU ที่ร้านนี้มีแผน เคยกรอก หรือมีของ */
  GET['/sales-out'] = (st, u, q) => { const ps = needOut(st, u), cy = +todayISO().slice(0, 4), y = plYears(st).includes(+q.year) && +q.year <= cy ? +q.year : cy, p = ps.find(x => x.id === q.shop) || ps[0] || fail(409, 'ไม่มีร้านฝากขายที่คุณดูแล'), v = outView(st, u, y, p.id), have = new Set(v.rows.map(r => r.key)); return { year: y, years: plYears(st).filter(x => x <= cy), months: M12.map(i => ({ text: R.MON[i] + ' ' + String(y).slice(2), future: ymOf(y, i) > todayISO().slice(0, 7) })), shops: ps.map(x => ({ id: x.id, name: x.name })), shop: p.id, last: v.last, rows: [...v.rows.map(r => ({ ...r, on: true })), ...skusOf(st).filter(k => !have.has(k) && !naOf(st, k, p)).map(k => ({ ...plInfo(st, k), m: M12.map(() => null), tot: null }))].sort((a, b) => byKey(a.key, b.key)) }; };
  /** บันทึกทันที {year, cells:[{shop, key, m, val}]} · ว่าง = ยังไม่กรอก · ผิด 1 ช่อง = ไม่บันทึกเลย */
  PUT['/sales-out'] = (st, u, q, b) => { const ps = needOut(st, u), y = +b.year, l = (b.cells || []).map(c => [c, outVal(st, ps, y, c)]); return { ok: true, n: outPut(st, u, y, l) }; };
  POST['/sales-out/template'] = { read: true, fn: (st, u, q, b) => { const ps = needOut(st, u), y = +b.year || +todayISO().slice(0, 4), rows = []; for (const p of ps) for (const r of outView(st, u, y, p.id).rows) rows.push({ shop: p.name, sku: r.sku, bc: r.bc, name: r.name, m: r.m, lock: M12.map(i => ymOf(y, i) > todayISO().slice(0, 7)) }); return { rows, months: M12.map(i => ({ text: R.MON[i], past: ymOf(y, i) > todayISO().slice(0, 7) })), meta: { kind: 'out', year: y, by: u.key, at: now() } }; } };
  /** {year, file, rows:[{row, shop, sku, vals:[12], was:[12]|null}]} · เทียบกับเลขตอน Export เท่าเดิม = ไม่เปลี่ยน */
  POST['/sales-out/import'] = (st, u, q, b) => {
    const ps = needOut(st, u), y = +b.year, l = [], skip = []; let locked = 0; for (const r of b.rows || []) { const p = ps.find(x => x.id === shopIdOf(st, r.shop)), key = R.resolveSku(String(r.sku || '').trim(), st.alias).sku, chg = r.vals.map((v, m) => [m, R.blank(v) ? null : R.toNum(v), (r.was || [])[m] ?? null]).filter(x => x[1] !== x[2]); if (!chg.length) continue; if (!p) { skip.push({ row: r.row, shop: r.shop, name: r.sku, why: 'ไม่ใช่ร้านฝากขายที่คุณดูแล' }); continue; } if (!known(st, key)) { skip.push({ row: r.row, shop: r.shop, name: r.sku, why: 'ไม่พบ SKU ในตารางสินค้า' }); continue; } for (const [m, v] of chg) { if (ymOf(y, m) > todayISO().slice(0, 7)) { locked++; continue; } l.push([{ shop: p.id, key, m }, outVal(st, ps, y, { shop: p.id, key, m, val: v })]); } }
    const n = outPut(st, u, y, l); log(st, u, 'นำเข้า Sales Out', String(b.file || '').slice(0, 120), '', n + ' ช่อง'); return { ok: true, n, skip, locked };
  };

  /* ---------- แก้แผน ---------- */
  const cid = (s, k, t) => s + '|' + (t === 'out' ? 'out' : 'in') + '|' + k, uncid = id => { const a = id.split('|'); return { shop: a[0], t: a[1], key: a.slice(2).join('|') }; }, wasOf = (L, id) => { const c = uncid(id); return (((L[c.shop] || {})[c.t] || {})[c.key]) || []; }, kindsOf = l => ['in', 'out'].filter(t => l.some(c => c.t === t)), KN = { in: 'Sales In', out: 'เป้า' };
  /** ช่องที่ต่างจากแผนที่ใช้อยู่ และเดือนนั้นยังแก้ได้ (กฎเดือนแยกตามประเภท t) · lock = เอาเฉพาะช่องที่เข้าช่วงล็อกแล้วแทน · ชุดที่อนุมัติหรือยกเลิกแล้วอ่านแผนเดิมจากที่บันทึกไว้ (cur) · เป้าของร้านที่ไม่ใช่ฝากขายแล้ว = ไม่นับ */
  const frozen = s => s.status === 'approved' || s.status === 'cancelled';
  function psCells(st, s, lock) { const L = linesOf(planNow(st, s.y)), done = frozen(s), out = []; for (const id in s.cells) { const c = s.cells[id], w = done ? null : wasOf(L, id), k = uncid(id), pool = poolOfShop(st, k.shop); if (k.t === 'out' && (!soOn(st) || (!done && !isCon(st, pool)))) continue; for (const m in c.v) { const f = done ? (c.cur || {})[m] || 0 : w[m] || 0, v = c.v[m]; if (v !== f && (done || canM(st, pool, s.y, +m, k.t) === !lock)) out.push({ id, shop: k.shop, t: k.t, key: k.key, pool, m: +m, from: f, to: v, bad: typeof v !== 'number' || v < 0 }); } } return out; }
  /** ปิด Sales Out อยู่: ชุดที่มีแต่เป้า = ยังไม่แสดง · ตอนส่งและอนุมัติ ย้ายช่องเป้าไปพักไว้กับคนแก้ ไม่ทิ้ง */
  const hidPs = (st, s) => { const l = Object.keys(s.cells); return !soOn(st) && l.length > 0 && l.every(id => uncid(id).t === 'out'); };
  function parkOut(st, s) { if (soOn(st)) return; for (const id of Object.keys(s.cells)) if (uncid(id).t === 'out') { const h = ((st.outHold ||= {})[pid(s.by) + '|' + s.y] ||= {}); h[id] = { v: { ...(h[id] || {}).v, ...s.cells[id].v }, e: {} }; delete s.cells[id]; } }
  function backOut(st, s) { const k = pid(s.by) + '|' + s.y, h = soOn(st) && (st.outHold || {})[k]; if (h) { Object.assign(s.cells, h); delete st.outHold[k]; } }
  /** ผลรวมที่แก้ต่อ SKU ต่อเดือน (เพิ่ม − ลด ทุกช่องทางในชุด) ของ Sales In → Map 'SKU|เดือน' = {key, m, d, up:[{shop, n}], dn:[…]} · สินค้าใหม่ที่ใส่ SKU แล้วนับเป็นตัวเดียวกับ SKU นั้น · แผนครั้งแรกของช่องทางไม่นับ · all = รวมเดือนที่แก้ได้ทุกอย่างด้วย */
  function sumsOf(st, s, cells, all) { const o = new Map(), done = frozen(s), cy = done ? BKK(s.off ? s.off.at : s.decidedAt).slice(0, 7) : ''; for (const c of cells) { if (c.t !== 'in' || c.bad || !(all || swapM(st, s.y, c.m, cy)) || (done ? (s.first || []).includes(c.pool) : firstPl(st, c.pool, s.y))) continue; const key = s.npd[c.key] || c.key, k = key + '|' + c.m, x = o.get(k) || { key, m: c.m, d: 0, up: [], dn: [] }, n = c.to - c.from; x.d += n; const l = n > 0 ? x.up : x.dn, i = l.find(z => z.shop === c.shop); if (i) i.n += Math.abs(n); else l.push({ shop: c.shop, n: Math.abs(n) }); o.set(k, x); } return o; }
  /** ยอดรวมทุกช่องทางของ SKU ในเดือนนั้นตามแผน L (see = เฉพาะร้านที่ผู้ใช้เห็น) */
  const planSum = (L, s, key, m, see) => { const ks = [key, ...Object.keys(s.npd).filter(k => s.npd[k] === key)]; let n = 0; for (const id in L) if (!see || see.has(id)) for (const k of ks) n += (((L[id] || {}).in || {})[k] || [])[m] || 0; return n; };
  /** SKU ที่รวมแล้วเกินแผนที่อนุมัติล่าสุด → [{sku (คีย์), name, m, month, was, now}] · มีแม้ 1 แถว = ส่งและอนุมัติไม่ได้ */
  function overPs(st, u, s, cells) { const L = linesOf(planNow(st, s.y)), see = new Set(visShops(st, u).map(x => x.id)); return [...sumsOf(st, s, cells).values()].filter(x => x.d > 0).map(x => { const was = planSum(L, s, x.key, x.m, see); return { sku: x.key, name: plName(st, x.key), m: x.m, month: ymOf(s.y, x.m), was, now: was + x.d }; }).sort((a, b) => byKey(a.sku, b.sku) || a.m - b.m); }
  function noOver(st, u, s, cells) { const o = overPs(st, u, s, cells); if (o.length) fail(409, 'Sales In ของ ' + new Set(o.map(x => x.sku)).size + ' SKU รวมทุกช่องทางเกินแผนเดิม · ' + openTx(st).swap.text + ' ย้ายหรือลดได้ แต่รวมห้ามเพิ่ม', 'over', { rows: o }); }
  /** ต้องอนุมัติภายในวันไหน = วันสุดท้ายก่อนเดือนที่แก้จะเริ่ม · SKU ที่รวมแล้วเพิ่ม = ก่อนเดือนนั้นจะเข้าช่วงห้ามเพิ่ม · แผนครั้งแรกของช่องทาง = สิ้นเดือนนั้น · หลายช่อง = วันที่ใกล้ที่สุด */
  function dueOf(st, s) { if (frozen(s)) return null; const n = (st.cfg.plan || {}).lock ?? LOCKM; let d = '', ms = []; const l = psCells(st, s), S = sumsOf(st, s, l, true); for (const c of l) { const x = ymOf(s.y, c.m), e = eom((c.t !== 'out' && firstPl(st, c.pool, s.y) ? x : c.t !== 'out' && x >= openFrom(st) && (S.get((s.npd[c.key] || c.key) + '|' + c.m) || { d: 0 }).d > 0 ? R.addMonth(x, -n - 1) : R.addMonth(x, -1)) + '-01'); if (!d || e < d) { d = e; ms = [c]; } else if (e === d) ms.push(c); } if (!d) return null; const left = R.dn(d) - today(); return { date: d, text: dText(d, 1), left, warn: left <= 5, months: spanK(s.y, ms) }; }
  /** ร่างค้างข้ามเดือน: ช่องของเดือนที่เริ่มแล้วกลับเป็นแผนเดิม และจำจำนวนไว้บอกคนแก้ */
  function sweepPs(st) { for (const s of st.psets) { if (s.status !== 'draft') continue; const l = psCells(st, s, true); if (!l.length) continue; for (const c of l) { delete s.cells[c.id].v[c.m]; if (s.cells[c.id].e) delete s.cells[c.id].e[c.m]; if (!Object.keys(s.cells[c.id].v).length) delete s.cells[c.id]; } s.lateN = (s.lateN || 0) + l.length; s.lateM = spanK(s.y, l); s.exp = null; if (s.step > 2 && !psCells(st, s).length) s.step = 2; if (s.only) { const ks = new Set(Object.keys(s.cells).map(id => uncid(id).key)); s.only = s.only.filter(k => ks.has(k)); if (!s.only.length) { s.only = null; s.back = null; } } s.rev++; mark(s, SYS, 'เดือนเริ่มแล้ว', l.length + ' ช่อง ' + s.lateM + ' กลับเป็นแผนเดิม'); } }
  const busyPs = (st, s) => { const o = new Map(); for (const x of st.psets) if (x !== s && x.status === 'submitted' && x.y === s.y) for (const c of psCells(st, x)) o.set(c.id + '|' + c.m, x.no); return o; };
  const psPools = (st, s) => { const ids = new Set(Object.keys(s.cells).map(id => uncid(id).shop)); return [...new Set(st.shops.filter(x => ids.has(x.id)).map(x => x.pool))]; }, seesPs = (st, u, s) => { if (hidPs(st, s)) return false; if (u.all) return true; const ps = psPools(st, s); return own(u, s) && !ps.length ? true : (own(u, s) || s.status !== 'draft') && ps.some(p => u.pools.includes(p)); };
  const getPs = (st, u, id) => { const s = st.psets.find(x => x.id === id && x.status !== 'discarded'); if (!s || !seesPs(st, u, s)) fail(404, 'ไม่พบรายการแก้แผนนี้'); return s; }, editPs = (u, s, st) => s.status === 'draft' && canPl(u) && own(u, s) && (u.all || psPools(st, s).every(p => u.pools.includes(p))), waitPl = (st, u) => has(u, 'approve') ? st.psets.filter(s => s.status === 'submitted' && !had(u, s) && seesPs(st, u, s)) : [];
  /** ร่างของคนนี้ที่ยังไม่เคยส่ง มีได้ปีแผนละ 1 ร่าง (y ไม่ใส่ = ทุกปี) */
  const myPs = (st, u, y) => st.psets.filter(s => (!y || s.y === y) && !s.back && !s.hand && !hidPs(st, s) && editPs(u, s, st)).sort((a, b) => b.savedAt - a.savedAt), warnPct = st => (st.cfg.warn || {}).plan || 50, pctOf = c => c.from > 0 && !c.bad ? Math.round(Math.abs(c.to - c.from) / c.from * 100) : null;
  /** 'ม.ค. – มี.ค. 2027' */
  const monSpan = (y, ms) => { const l = [...new Set(ms)].sort((a, b) => a - b); return !l.length ? String(y) : l.length > 1 ? R.MON[l[0]] + ' – ' + R.MON[l[l.length - 1]] + ' ' + y : R.MON[l[0]] + ' ' + y; };
  /** เหมือน monSpan แต่แยกประเภทเมื่อมีเป้า Sales Out: 'Sales In เม.ย. 2027 · เป้า ม.ค. – ก.พ. 2027' */
  const spanK = (y, l) => { const ks = kindsOf(l), f = t => monSpan(y, l.filter(c => c.t === t).map(c => c.m)); return ks.includes('out') ? ks.map(t => KN[t] + ' ' + f(t)).join(' · ') : monSpan(y, l.map(c => c.m)); };
  function newPs(st, u, y) { const d = todayISO().slice(2, 7).replace('-', ''), t = now(), s = { id: 'p' + st.seq++, no: 'SP-' + d + '-' + String(st.psets.filter(x => x.no.startsWith('SP-' + d + '-')).length + 1).padStart(3, '0'), y, status: 'draft', step: 1, method: '', by: u.key, at: t, savedAt: t, cells: {}, npd: {}, edNo: 0, exp: null, imp: null, back: null, only: null, log: [], rev: 1 }; st.psets.push(s); return s; }
  /** แก้ 1 ช่อง {shop, t: 'in' (ค่าเริ่มต้น) | 'out', key, m, val} · ว่าง = 0 · เท่าแผนเดิม หรือ reset = ไม่เปลี่ยน · เป้า Sales Out มีเฉพาะร้านฝากขาย */
  function putPl(st, u, s, c, busy) {
    const sh = st.shops.find(x => x.id === c.shop) || fail(404, 'ไม่พบร้าน ' + c.shop), m = +c.m, t = c.t || 'in', id = cid(sh.id, c.key, t); if (!['in', 'out'].includes(t)) fail(400, 'ประเภทต้องเป็น in หรือ out'); if (!(u.all || (sh.pool && u.pools.includes(sh.pool)))) fail(403, 'บัญชีนี้แก้แผนของ ' + sh.name + ' ไม่ได้', 'forbidden'); if (!(m >= 0 && m < 12)) fail(400, 'เดือนไม่ถูกต้อง'); if (t === 'out' && !isCon(st, sh.pool)) fail(422, sh.name + ' ไม่ใช่ร้านฝากขาย ใช้ Sales In เป็นเป้า', 'not-consign');
    if (s.only && !s.only.includes(c.key)) fail(409, 'แก้ได้เฉพาะ SKU ที่ถูกส่งกลับ'); const b = busy.get(id + '|' + m); if (b) fail(409, 'ช่องนี้รออนุมัติใน ' + b, 'cell-busy'); const w = wasOf(linesOf(planNow(st, s.y)), id)[m] || 0, x = c.reset ? w : R.useVal(c.val), v = Number.isNaN(x) ? String(c.val).slice(0, 20) : x, l = s.cells[id] ||= { v: {}, e: {} };
    if (v !== w && !canM(st, sh.pool, s.y, m, t)) lockFail(st, [c], s.y);
    if (v === w ? m in l.v : l.v[m] !== v) { if (v === w) delete l.v[m]; else l.v[m] = v; l.e[m] = ++s.edNo; } if (!Object.keys(l.v).length && !Object.keys(l.e).length) delete s.cells[id];
  }
  /** ยกเลิกได้เฉพาะผู้สร้าง ขณะรออนุมัติหรือรอแก้ไข · ร่างที่ยังไม่เคยส่งใช้ ทิ้งร่าง */
  const cxPs = (u, s) => own(u, s) && (s.status === 'submitted' || (s.status === 'draft' && !!s.back)), backWhy = s => s.back.why || [...new Set(Object.values(s.cells).map(x => x.back).filter(Boolean))].join(' · '), decPs = s => s.status === 'draft' && s.back ? { by: s.back.by, at: s.back.at, why: backWhy(s) } : decidedOf(s);
  const psHead = (st, u, s) => { const c = psCells(st, s), ps = [...new Set(c.map(x => x.pool))], lk = s.status === 'submitted' ? psCells(st, s, true) : []; return { id: s.id, no: s.no, year: s.y, status: s.status, st: stOf(s), decided: decPs(s), step: s.step, method: s.method, by: s.by, at: s.at, savedAt: s.savedAt, submittedAt: s.submittedAt || null, decidedAt: s.decidedAt || null, decidedBy: s.decidedBy || '', v: s.v || null, back: s.back ? { ...s.back, why: backWhy(s), scope: s.back.scope || (s.only ? 'some' : 'all') } : null, hand: s.hand || null, rev: s.rev, exp: s.exp, imp: s.imp, span: spanK(s.y, c), kinds: kindsOf(c), spans: Object.fromEntries(kindsOf(c).map(t => [t, monSpan(s.y, c.filter(x => x.t === t).map(x => x.m))])), pools: poolsBy(st).map(p => p.id).filter(p => ps.includes(p)), skus: new Set(c.map(x => x.key)).size, due: dueOf(st, s), locked: lk.length, lockedSpan: lk.length ? spanK(s.y, lk) : (s.gone || {}).span || '', late: s.status === 'draft' && s.lateN ? { n: s.lateN, span: s.lateM } : null }; };
  /** เทียบแผนทั้งปีของร้านฝากขาย รวมช่องที่แก้ในชุด: ส่ง (Sales In) − เป้าขาย (Sales Out) = เหลือที่ร้านสิ้นปี · months = เท่ากับขายกี่เดือน (เฉลี่ยจากเดือนที่มีเป้า)
      lv: bad = ส่งไม่พอขาย · warn = เหลือเกิน 3 เดือน · '' = ยังไม่มีเป้า หรือเป้ายังไม่ครบทุกเดือนที่ส่ง จึงยังไม่เตือนว่าของเหลือ · เป็นคำเตือน ไม่บล็อก */
  function gapOf(L, id, cells) {
    const M = t => { const m = M12.map(i => Object.values((L[id] || {})[t] || {}).reduce((a, r) => a + (r[i] || 0), 0)); for (const c of cells) if (c.shop === id && c.t === t && !c.bad) m[c.m] += c.to - c.from; return m; }, a = M('in'), b = M('out'), I = sum12(a), O = sum12(b), k = b.filter(v => v > 0).length, miss = M12.filter(i => a[i] > 0 && !b[i]).length, g = I - O, x = k ? Math.round(g / (O / k) * 10) / 10 : null;
    return { shop: id, in: I, out: O, gap: g, months: x, filled: k, miss, lv: !O ? '' : g < 0 ? 'bad' : miss ? '' : x > 3 ? 'warn' : 'ok' };
  }
  /** ชุดเต็ม · q = {shop, t} ร้านและประเภทที่เปิดอยู่ใน Step ② · items = ทุกช่องที่เปลี่ยน 2 ประเภท (Step ③ และหน้าอนุมัติ) · sum / sumOut = ยอดรวมต่อเดือนของ Sales In / เป้า Sales Out · gaps = เทียบแผนทั้งปีของร้านฝากขายในชุด */
  function psView(st, u, s, q) {
    const done = s.status === 'approved', off = s.status === 'cancelled', cur = off ? plansOf(st, s.y).find(p => p.v === s.off.v) || null : (done && plansOf(st, s.y).find(p => p.v === s.v)) || planNow(st, s.y), L = linesOf(cur), edit = editPs(u, s, st), vis = visShops(st, u), see = new Set(vis.map(x => x.id)), cells = psCells(st, s).filter(c => see.has(c.shop)), busy = edit ? busyPs(st, s) : new Map(), wp = warnPct(st), nmS = Object.fromEntries(st.shops.map(x => [x.id, x.name]));
    const t = (q || {}).t === 'out' && vis.some(x => isCon(st, x.pool)) ? 'out' : 'in', sumOf = t => { const o = M12.map(() => ({ from: 0, to: 0 })); for (const x of vis) if (t === 'in' || isCon(st, x.pool)) for (const r of Object.values((L[x.id] || {})[t] || {})) for (const i of M12) o[i].from += r[i] || 0; for (const x of o) x.to = x.from; for (const c of cells) if (!c.bad && c.t === t) { if (done) o[c.m].from -= c.to - c.from; else o[c.m].to += c.to - c.from; } return o; };
    const items = cells.map(c => { const p = pctOf(c); return { key: c.key, sku: isNpd(c.key) ? '' : c.key, name: plName(st, c.key), bc: isNpd(c.key) ? '' : bcOf(st, c.key), shop: c.shop, shopName: nmS[c.shop] || c.shop, t: c.t, m: c.m, from: c.from, to: c.to, bad: c.bad, pct: p, warn: p != null && p > wp, npd: s.npd[c.key] || '', back: (s.cells[c.id] || {}).back || '' }; }), seq = Object.fromEntries(vis.map((x, i) => [x.id, i])); items.sort((a, b) => byKey(a.key, b.key) || seq[a.shop] - seq[b.shop] || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0) || a.m - b.m);
    const nOf = {}; for (const c of cells) if (c.t === t) nOf[c.shop] = (nOf[c.shop] || 0) + 1; const shops = vis.filter(x => t === 'in' || isCon(st, x.pool)).map(x => ({ ...shopView(st, L, x, t), n: nOf[x.id] || 0, first: t === 'in' && firstPl(st, x.pool, s.y) })).filter(x => !x.old || x.tot || x.n), sh = shops.find(x => x.id === (q || {}).shop) || shops.find(x => x.n) || shops.find(x => x.tot) || shops[0] || null;
    let rows = []; if (edit && sh) { const o = (L[sh.id] || {})[t] || {}, si = t === 'out' ? (L[sh.id] || {}).in || {} : {}, pre = cid(sh.id, '', t), mine = {}; for (const id in s.cells) if (id.startsWith(pre)) mine[id.slice(pre.length)] = s.cells[id]; const pool = st.pools.find(p => p.id === sh.pool), ks = new Set([...Object.keys(o).filter(k => any(o[k])), ...Object.keys(si).filter(k => any(si[k])), ...Object.keys(mine).filter(k => Object.keys(mine[k].v).length), ...skusOf(st).filter(k => !pool || !naOf(st, k, pool))]), okM = M12.map(i => canM(st, sh.pool, s.y, i, t)); rows = [...ks].filter(k => !s.only || s.only.includes(k)).sort(byKey).map(k => { const w = o[k] || [], c = (mine[k] || { v: {} }).v, m = M12.map(i => i in c && okM[i] ? c[i] : w[i] || 0), b = {}; if (busy.size) for (const i of M12) { const y = busy.get(pre + k + '|' + i); if (y) b[i] = y; } return { ...plInfo(st, k), was: M12.map(i => w[i] || 0), m, busy: b, plan: any(w) || any(si[k] || []), ch: m.some((v, i) => v !== (w[i] || 0)), tot: m.reduce((a, v) => a + (typeof v === 'number' ? v : 0), 0), back: s.only ? (Object.entries(s.cells).find(e => e[1].back && uncid(e[0]).key === k) || [0, {}])[1].back || '' : '' }; }); }
    const cnt = l => { const g = l.filter(c => !c.bad).map(c => c.to - c.from); return { cells: l.length, up: g.filter(v => v > 0).reduce((a, v) => a + v, 0), dn: g.filter(v => v < 0).reduce((a, v) => a + v, 0) }; }, clash = edit ? cells.filter(c => busy.has(c.id + '|' + c.m)).map(c => ({ shop: nmS[c.shop], t: c.t, name: plName(st, c.key), m: c.m, no: busy.get(c.id + '|' + c.m) })) : [], used = [...new Set(cells.map(c => c.m))].sort((a, b) => a - b).filter(m => cells.some(c => c.t === 'in' && c.m === m && monthDone(st, [c.pool], ymOf(s.y, m))));
    const SM = sumsOf(st, s, cells), room = {}, moves = [...SM.values()].map(x => { const n = planSum(L, s, x.key, x.m, see), nm = l => l.map(z => ({ shop: nmS[z.shop] || z.shop, n: z.n })); room[x.key] ||= {}; room[x.key][x.m] = -x.d; return { ...plInfo(st, x.key), m: x.m, d: x.d, was: done ? n - x.d : n, now: done ? n : n + x.d, up: nm(x.up), dn: nm(x.dn) }; }).sort((a, b) => byKey(a.key, b.key) || a.m - b.m), over = done || off ? [] : overPs(st, u, s, cells); for (const k in s.npd) if (room[s.npd[k]]) room[k] = room[s.npd[k]];
    const lk = s.status === 'submitted' ? psCells(st, s, true).filter(c => see.has(c.shop)).map(c => ({ key: c.key, sku: isNpd(c.key) ? '' : c.key, name: plName(st, c.key), shopName: nmS[c.shop] || c.shop, t: c.t, m: c.m, from: c.from, to: c.to })) : (s.gone && s.gone.list) || [], gl = done ? [] : cells, gid = soOn(st) ? [...new Set(cells.map(c => c.shop))].filter(id => isCon(st, poolOfShop(st, id))) : [];
    return { ...psHead(st, u, s), base: cur ? { v: cur.v, at: cur.at } : null, t, months: monHead(st, s.y, t).map((m, i) => ({ ...m, lock: !sh || !canM(st, sh.pool, s.y, i, t), swap: m.swap && !!sh && !firstPl(st, sh.pool, s.y) })), room, over, moves, ...openTx(st), con: soOn(st) && vis.some(x => isCon(st, x.pool)), shops, shop: sh ? sh.id : '', rows, items, sum: sumOf('in'), sumOut: sumOf('out'), gap: edit && sh && soOn(st) && isCon(st, sh.pool) ? { ...gapOf(L, sh.id, gl), name: sh.name } : null, gaps: gid.map(id => ({ ...gapOf(L, id, gl), name: nmS[id] })).filter(g => g.out), clash, lockedItems: lk, warnAt: wp, only: s.only ? s.only.length : 0, dnote: s.dnote || '', given: used.map(m => R.MON[m] + ' ' + s.y), approver: whoApprove(st, s), approverId: s.status === 'submitted' ? ((approvers(st, s)[0] || {}).p || {}).id || '' : '',
      count: { ...cnt(cells), skus: new Set(cells.map(c => c.key)).size, bad: cells.filter(c => c.bad).length, over: new Set(over.map(x => x.sku)).size, warn: items.filter(c => c.warn).length, in: cnt(cells.filter(c => c.t === 'in')), out: cnt(cells.filter(c => c.t === 'out')) },
      can: { edit, decide: s.status === 'submitted' && has(u, 'approve') && !had(u, s), own: s.status === 'submitted' && has(u, 'approve') && had(u, s), sent: s.status === 'submitted' && had(u, s), cancel: cxPs(u, s), discard: s.status === 'draft' && !s.back && (own(u, s) || has(u, 'approve')) }, log: s.log.map(y => ({ at: y.at, by: y.by, act: actT(y.act), note: noteT(noOut(st, y.note)) })) };
  }
  /* ---------- รายการแก้แผน (v1.11.41) ---------- */
  /** รายการของแท็บ · ร่างที่ยังไม่ได้แก้อะไรไม่นับ (กด แก้แผน แล้วเปิดต่อ) · ตัวเลขเฉพาะช่องทางที่คนนี้เห็น · due = วันสุดท้ายที่อนุมัติได้ */
  const listedPs = (st, u, s) => s.status !== 'discarded' && seesPs(st, u, s) && (s.status !== 'draft' || !!s.back || (own(u, s) && (!!s.hand || psCells(st, s).length > 0)));
  function psRow(st, u, s) {
    const see = new Set(visShops(st, u).map(x => x.id)), c = psCells(st, s).filter(x => see.has(x.shop)), ps = new Set(c.map(x => x.pool)), ks = kindsOf(c), wp = warnPct(st), k = stOf(s), sum = t => c.reduce((a, x) => a + (x.t === t && !x.bad ? x.to - x.from : 0), 0);
    return { id: s.id, no: s.no, year: s.y, st: k, by: s.by, at: s.at, savedAt: s.savedAt, submittedAt: s.submittedAt || null, when: (decPs(s) || {}).at || s.submittedAt || s.savedAt, span: c.length ? spanK(s.y, c) : '', pools: poolsBy(st).map(p => p.id).filter(p => ps.has(p)), skus: new Set(c.map(x => x.key)).size, cells: c.length, kinds: ks, diff: sum('in'), diffOut: sum('out'), warn: c.filter(x => pctOf(x) > wp).length, warnAt: wp, due: k === 'wait' ? dueOf(st, s) : null, v: s.v || null, decided: decPs(s), locked: k === 'wait' ? psCells(st, s, true).length : 0, mine: own(u, s), own: k === 'wait' && had(u, s), can: { decide: k === 'wait' && has(u, 'approve') && !had(u, s), edit: editPs(u, s, st), cancel: cxPs(u, s) } };
  }
  /** q = {year?, q?: เลขที่ · ผู้สร้าง · SKU} · n = จำนวนต่อสถานะตามตัวกรอง year และ q · years = ปีแผนที่มีรายการ · รออนุมัติก่อน (ส่งก่อนขึ้นก่อน) แล้วตามเวลาล่าสุด */
  GET['/plan-sets'] = (st, u, q) => {
    needPage(u, 'plan'); const all = st.psets.filter(s => listedPs(st, u, s)), t = String(q.q || '').trim().toLowerCase(), hitS = s => (s.no + ' ' + words(st, s.by)).toLowerCase().includes(t) || psCells(st, s).some(c => R.find({ ...plInfo(st, c.key), sku: c.key }, t));
    const l = all.filter(s => (!q.year || s.y === +q.year) && (!t || hitS(s))), rows = l.map(s => psRow(st, u, s)), wt = rows.filter(r => r.st === 'wait').sort((a, b) => a.submittedAt - b.submittedAt), rest = rows.filter(r => r.st !== 'wait').sort((a, b) => b.when - a.when);
    return { sets: [...wt, ...rest], n: { ...Object.fromEntries(ST5.map(k => [k, l.filter(s => stOf(s) === k).length])), all: l.length }, years: [...new Set(all.map(s => s.y))].sort() };
  };
  /** ยกเลิก {rev, reason} · เฉพาะผู้สร้าง · เก็บเลขแผน ณ วันยกเลิก (cur + รุ่นแผน) เปิดดูทีหลังตัวเลขไม่เปลี่ยน · แผนไม่เปลี่ยน ช่องที่จองไว้แก้ในรายการอื่นได้ทันที */
  POST['/plan-sets/:id/cancel'] = (st, u, q, b, p) => {
    const s = getPs(st, u, p.id), why = String(b.reason || '').trim().slice(0, 200); if (!own(u, s)) fail(403, 'ยกเลิกได้เฉพาะผู้สร้างรายการ', 'forbidden'); if (s.status === 'draft' && !s.back) fail(409, 'รายการนี้ยังไม่เคยส่ง ใช้ ทิ้งร่าง แทน'); if (!cxPs(u, s)) fail(409, 'รายการนี้' + STATUS[s.status] + (s.status === 'approved' ? ' ยกเลิกไม่ได้ ใช้ แก้แผน แทน' : '')); revOk(s, b.rev); if (!why) fail(400, 'ใส่เหตุผลที่ยกเลิก');
    const cur = planNow(st, s.y), L = linesOf(cur), was = s.back ? 'รอแก้ไข' : STATUS[s.status]; s.first = psPools(st, s).filter(x => firstPl(st, x, s.y)); for (const id in s.cells) { const w = wasOf(L, id), c = s.cells[id]; c.cur = Object.fromEntries(Object.keys(c.v).map(m => [m, w[m] || 0])); }
    s.off = { by: u.key, at: now(), why, v: cur ? cur.v : 0 }; s.status = 'cancelled'; s.rev++; mark(s, u, 'ยกเลิกรายการ', why); log(st, u, 'ยกเลิกรายการแก้แผน', s.no, was, 'ยกเลิก · ' + why); return { ok: true };
  };
  GET['/plan-sets/:id'] = (st, u, q, b, p) => { soNeed(st, q.t); return psView(st, u, getPs(st, u, p.id), q); };
  /** แผงข้างของ 1 SKU · q = {key} → Sales In ของเดือน ⇄ × ทุกช่องทางที่ผู้ใช้เห็น: เดิม · ใหม่ และยอดรวม · first = แผนครั้งแรกของช่องทาง ไม่นับในยอดรวม */
  GET['/plan-sets/:id/sku'] = (st, u, q, b, p) => {
    const s = getPs(st, u, p.id), key = String(q.key || ''), L = linesOf(planNow(st, s.y)), ms = M12.filter(i => swapM(st, s.y, i)), edit = editPs(u, s, st) && (!s.only || s.only.includes(key)), busy = edit ? busyPs(st, s) : new Map(), po = poolsBy(st).map(x => x.id); if (!isNpd(key) && !known(st, key)) fail(404, 'ไม่พบ SKU ' + key);
    const shops = visShops(st, u).filter(x => x.pool).map(x => { const w = ((L[x.id] || {}).in || {})[key] || [], id = cid(x.id, key, 'in'), c = (s.cells[id] || { v: {} }).v, pool = st.pools.find(z => z.id === x.pool), na = !isNpd(key) && !!pool && !!naOf(st, key, pool); return { id: x.id, name: x.name, pool: x.pool, old: !!x.old, na, first: firstPl(st, x.pool, s.y), was: ms.map(i => w[i] || 0), now: ms.map(i => i in c ? c[i] : w[i] || 0), busy: ms.map(i => busy.get(id + '|' + i) || '') }; }).filter(x => !(x.old || x.na) || x.was.some(v => v) || x.now.some(v => v)).sort((a, b) => po.indexOf(a.pool) - po.indexOf(b.pool));
    const S = sumsOf(st, s, psCells(st, s)), see = new Set(visShops(st, u).map(x => x.id)), k = s.npd[key] || key, was = ms.map(i => planSum(L, s, k, i, see)); return { ...plInfo(st, key), rev: s.rev, edit, months: ms.map(i => ({ m: i, text: R.MON[i] + ' ' + s.y })), shops, was, now: ms.map((i, n) => was[n] + (S.get(k + '|' + i) || { d: 0 }).d) };
  };
  /** เริ่มแก้แผน {year, method, replace?} · 1 คนมีร่างค้างได้ปีแผนละ 1 ร่าง · มีร่างของปีนั้นที่แก้แล้ว = 409 'draft' จนกว่าจะ replace (ทิ้งเฉพาะร่างของปีนั้น) · ร่างที่ยังไม่ได้แก้อะไร = เปิดร่างเดิมต่อ เลขที่ไม่เพิ่ม */
  POST['/plan-sets'] = (st, u, q, b) => {
    need(u, 'plan', 'บัญชีนี้แก้แผนไม่ได้'); const y = yearOk(st, b.year), old = myPs(st, u, y), nil = old.length && old.every(o => !psCells(st, o).length) ? old[0] : null; if (nil) { nil.method = b.method === 'excel' ? 'excel' : 'sys'; nil.step = 2; nil.savedAt = now(); nil.rev++; return { id: nil.id, again: true }; } if (old.length && !b.replace) fail(409, 'มีร่างแก้แผน ' + old[0].no + ' ค้างอยู่', 'draft', { id: old[0].id, no: old[0].no, n: psCells(st, old[0]).length, savedAt: old[0].savedAt });
    for (const p of visPools(st, u)) if (!st.shops.some(x => x.pool === p.id)) { if (p.id === 'TT') for (let i = 1; i <= 5; i++) addShop(st, 'TT-Sales ' + i, 'TT'); else addShop(st, p.name, p.id); }
    for (const o of old) { o.status = 'discarded'; o.rev++; log(st, u, 'ทิ้งร่างแก้แผน', o.no, psCells(st, o).length + ' ช่อง', 'เริ่มใหม่'); } const s = newPs(st, u, y); s.method = b.method === 'excel' ? 'excel' : 'sys'; s.step = 2; backOut(st, s); mark(s, u, 'เริ่มแก้แผน', 'ปี ' + y); log(st, u, 'เริ่มแก้แผน', s.no, '', 'ปี ' + y); return { id: s.id };
  };
  /** ใส่ SKU ให้สินค้าใหม่ (NPD) = ย้ายยอดของเดือนที่ยังแก้ได้จากชื่อไปอยู่ที่ SKU ทุกร้านที่เห็น */
  function giveSku(st, u, s, key, sku, busy) {
    if (!isNpd(key)) fail(400, 'ใส่ SKU ได้เฉพาะสินค้าใหม่'); if (!known(st, sku)) fail(404, 'ไม่พบ SKU ' + sku + ' ในตารางสินค้า'); const L = linesOf(planNow(st, s.y)), at = (id, m) => m in ((s.cells[id] || { v: {} }).v) ? R.toNum(s.cells[id].v[m]) || 0 : wasOf(L, id)[m] || 0;
    for (const x of visShops(st, u)) for (const t of isCon(st, x.pool) ? ['in', 'out'] : ['in']) for (const m of M12) if (canM(st, x.pool, s.y, m, t)) { const v = at(cid(x.id, key, t), m); if (!v) continue; putPl(st, u, s, { shop: x.id, t, key: sku, m, val: at(cid(x.id, sku, t), m) + v }, busy); putPl(st, u, s, { shop: x.id, t, key, m, val: 0 }, busy); } s.npd[key] = sku;
  }
  /** บันทึกร่าง {rev, step?, method?, cells?:[{shop, t: 'in' | 'out' (ไม่ส่ง = in), key, m, val} | {…, reset:true}], npd?:{key, sku}, ack?, discard?} · มีช่องในเดือนที่ล็อก = 409 'locked' + รายการช่อง ไม่บันทึกเลยทั้งคำสั่ง */
  PUT['/plan-sets/:id'] = { light: true, fn: (st, u, q, b, p) => {
    const s = getPs(st, u, p.id); for (const c of b.cells || []) soNeed(st, c.t); if (b.discard) { if (s.status !== 'draft' || !(own(u, s) || has(u, 'approve'))) fail(403, 'ทิ้งร่างนี้ไม่ได้', 'forbidden'); if (s.back) fail(409, 'รายการนี้เคยส่งแล้ว ผู้สร้างใช้ ยกเลิกรายการ แทน'); revOk(s, b.rev); s.status = 'discarded'; s.rev++; log(st, u, 'ทิ้งร่างแก้แผน', s.no, psCells(st, s).length + ' ช่อง', ''); return { ok: true }; }
    if (!editPs(u, s, st)) { if (s.status !== 'draft') fail(409, 'รายการนี้' + STATUS[s.status] + ' แก้ไม่ได้'); fail(403, 'แก้ได้เฉพาะรายการที่ตัวเองสร้าง', 'forbidden'); } revOk(s, b.rev); const busy = busyPs(st, s); if (b.method) s.method = b.method === 'excel' ? 'excel' : 'sys'; if (b.seen) s.lateN = 0;
    const L = linesOf(planNow(st, s.y)), lk = (b.cells || []).filter(c => +c.m >= 0 && +c.m < 12 && !c.reset && !canM(st, poolOfShop(st, c.shop), s.y, +c.m, c.t) && R.useVal(c.val) !== (wasOf(L, cid(c.shop, c.key, c.t))[+c.m] || 0)); if (lk.length) lockFail(st, lk, s.y);
    if (b.ack) for (const id in s.cells) for (const m in s.cells[id].v) if (busy.has(id + '|' + m)) delete s.cells[id].v[m]; for (const c of b.cells || []) { if (!isNpd(c.key) && !known(st, c.key) && !(cid(c.shop, c.key, c.t) in s.cells) && !wasOf(L, cid(c.shop, c.key, c.t)).length) fail(404, 'ไม่พบ SKU ' + c.key); putPl(st, u, s, c, busy); } if (b.npd) giveSku(st, u, s, b.npd.key, String(b.npd.sku || '').trim(), busy);
    if (b.step) { const n = Math.max(s.back ? 2 : 1, Math.min(3, b.step | 0)), c = psCells(st, s), bad = c.filter(x => x.bad).length; if (n === 3) { if (bad) fail(422, 'มี ' + bad + ' ช่องที่ตัวเลขไม่ถูกต้อง'); if (!c.length) fail(422, 'ยังไม่มีช่องที่เปลี่ยน'); noOver(st, u, s, c); } s.step = n; } s.savedAt = now(); s.rev++; return psView(st, u, s, q);
  } };
  /** ข้อมูลสร้าง Template · 1 แถว = ร้าน · SKU + 12 เดือน เฉพาะร้านที่ผู้ใช้แก้ได้ · เดือนที่ล็อก = lock · out = แถวของชีต เป้า Sales Out (ร้านฝากขาย ทุก SKU ที่มีแผน · ยังไม่มีเป้า = ช่องว่าง) */
  POST['/plan-sets/:id/export'] = (st, u, q, b, p) => {
    const s = getPs(st, u, p.id); if (!editPs(u, s, st)) fail(403, 'Export ได้เฉพาะคนที่แก้รายการนี้', 'forbidden'); revOk(s, b.rev); const L = linesOf(planNow(st, s.y)), busy = busyPs(st, s), rowsOf = t => { const rows = [];
    for (const x of visShops(st, u).filter(z => z.pool && (t === 'in' || isCon(st, z.pool)))) { const D = L[x.id] || {}, o = D[t] || {}, pre = cid(x.id, '', t), ks = new Set([...[o, t === 'out' ? D.in || {} : {}].flatMap(w => Object.keys(w).filter(k => any(w[k]))), ...Object.keys(s.cells).filter(id => id.startsWith(pre) && Object.keys(s.cells[id].v).length).map(id => id.slice(pre.length))]), okM = M12.map(m => canM(st, x.pool, s.y, m, t)); for (const k of [...ks].filter(k => !s.only || s.only.includes(k)).sort(byKey)) { const c = (s.cells[pre + k] || { v: {} }).v, i = plInfo(st, k), nil = t === 'out' && !any(o[k] || []) && !Object.keys(c).length; rows.push({ shop: x.name, sku: i.sku, bc: i.bc, name: i.name, m: M12.map(m => nil ? null : m in c ? c[m] : (o[k] || [])[m] || 0), lock: M12.map(m => !okM[m] || busy.has(pre + k + '|' + m)) }); } } return rows; }, rows = rowsOf('in'), out = soOn(st) ? rowsOf('out') : [];
    s.method = 'excel'; s.step = 2; s.exp = { at: now(), by: u.key, n: rows.length, ed: s.edNo }; s.rev++; mark(s, u, 'Export Template', rows.length + ' แถว'); log(st, u, 'Export Template แผน', s.no, '', rows.length + ' แถว'); return { rev: s.rev, rows, out, meta: { kind: 'in', set: s.id, no: s.no, year: s.y, ed: s.edNo, by: u.key, at: s.exp.at, swap: (openTx(st).swap || { text: '' }).text }, months: M12.map(i => ({ text: R.MON[i], past: ymOf(s.y, i) < openOut(), swap: swapM(st, s.y, i) })) };
  };
  /** Template (2 ชีต แต่ละแถวบอกประเภท t): เทียบกับเลขตอน Export (was) เท่าเดิม = ไม่เปลี่ยน · ว่าง = 0 (ถามก่อน) · แก้ในระบบหลัง Export = ถามว่าจะรวมอย่างไร · เดือนที่ล็อกไม่นำเข้า คืนรายการที่ต่าง (lockList) */
  function importTpl(st, u, s, b) {
    if (b.set !== s.id) { const o = st.psets.find(x => x.id === b.set); fail(409, 'ไฟล์เป็นของรายการ ' + (o && seesPs(st, u, o) ? o.no : 'อื่น') + ' ไม่ใช่ ' + s.no + ' · กรุณาดาวน์โหลดไฟล์จากรายการนี้', 'set'); }
    const vis = visShops(st, u), busy = busyPs(st, s), val = v => (n => Number.isNaN(n) ? String(v).slice(0, 20) : n)(R.useVal(v)), seen = new Set(), dup = [], skip = [], cells = [], lockList = []; let locked = 0;
    for (const r of b.rows || []) {
      const t = r.t === 'out' ? 'out' : 'in'; if (t === 'out' && !soOn(st)) continue; const sid = shopIdOf(st, r.shop), sh = vis.find(x => x.id === sid), w = r.was || [], chg = r.vals.map((v, m) => [m, val(v), val(w[m] ?? 0), R.blank(v) && (w[m] ?? 0) !== 0]).filter(x => x[1] !== x[2]), key = r.sku ? R.resolveSku(r.sku, st.alias).sku : r.name ? NPD + r.name : '';
      const id = sh && cid(sh.id, key, t), say = why => { if (chg.length) skip.push({ row: r.row, shop: r.shop, name: r.sku || r.name, why }); }; if (!sh) { say(st.shops.some(x => x.id === sid) ? 'ไม่ใช่ช่องทางของคุณ' : 'ไม่รู้จักช่องทางนี้'); continue; } if (t === 'out' && !isCon(st, sh.pool)) { say('ไม่ใช่ร้านฝากขาย ใช้ Sales In เป็นเป้า'); continue; } if (!key) { say('ไม่มีทั้ง SKU และชื่อ'); continue; } if (seen.has(id)) { dup.push((t === 'out' ? 'เป้า Sales Out ' : '') + sh.name + ' ' + (r.sku || r.name)); continue; } seen.add(id); if (r.sku && !r.was && !known(st, key)) { say('ไม่พบ SKU ในตารางสินค้า'); continue; } if (s.only && !s.only.includes(key)) { say('ไม่ใช่ SKU ที่ถูกส่งกลับ'); continue; }
      for (const [m, v, f, nil] of chg) { if (!canM(st, sh.pool, s.y, m, t)) { lockList.push({ shop: sh.name, t, sku: isNpd(key) ? '' : key, name: plName(st, key), m, from: f, to: v }); continue; } if (busy.has(id + '|' + m)) { locked++; continue; } cells.push({ id, shop: sh.id, t, key, m, val: v, nil }); }
    }
    if (dup.length) fail(422, 'แถวซ้ำในไฟล์: ' + dup.slice(0, 5).join(' · ')); const nil = cells.filter(c => c.nil); if (nil.length && !b.blank) fail(409, 'ช่องว่าง ' + nil.length + ' ช่อง จะเป็น 0', 'blank', { cells: nil.length, list: nil.slice(0, 200).map(c => ({ shop: vis.find(x => x.id === c.shop).name, sku: isNpd(c.key) ? '' : c.key, name: plName(st, c.key), m: c.m })) });
    const sys = Object.keys(s.cells).flatMap(id => Object.keys(s.cells[id].e).filter(m => s.cells[id].e[m] > (b.ed || 0)).map(m => [id, +m])), hit = new Set(cells.map(c => c.id + '|' + c.m)); if (sys.length && !b.mode) fail(409, 'หลังดาวน์โหลดไฟล์ มีการแก้ในระบบ ' + sys.length + ' ช่อง เลือกว่าจะรวมอย่างไร', 'choose', { sys: sys.length, file: cells.length, both: sys.filter(x => hit.has(x[0] + '|' + x[1])).length });
    if (b.mode === 'replace') for (const [id, m] of sys) if (!hit.has(id + '|' + m)) putPl(st, u, s, { ...uncid(id), m, reset: true }, busy); for (const c of cells) putPl(st, u, s, c, busy); return { cells: cells.length, over: new Set(overPs(st, u, s, psCells(st, s)).map(x => x.sku)).size, skip, locked, lockN: lockList.length, lockList: lockList.slice(0, 500), shops: new Set(cells.map(c => c.shop)).size };
  }
  const plNorm = v => String(v || '').replace(/^\s*\d{13}(?!\d)/, '').toLowerCase().replace(/^[\s\-–:·|/]*charmiss/, '').replace(/[^a-z0-9\u0e00-\u0e7f]+/g, '');
  /** ชื่อ → SKU หลักที่ชื่อตรงกัน (ตรงหลายตัว = ไม่เดา) */
  function nameIndex(st) { const o = {}, ks = new Set([...Object.keys(st.products), ...Object.keys(st.series), ...model(st).L.bySku.keys()]); for (const k0 of ks) { if (R.resolveSku(k0, st.alias).f7 || /-(B|C|TESTER)$/i.test(k0)) continue; for (const x of [st.products[k0], (st.series[k0] || {}).name]) { const k = plNorm(x); if (k) (o[k] ||= new Set()).add(k0); } } return name => { const s = o[plNorm(name)]; return s && s.size === 1 ? [...s][0] : ''; }; }
  /** ไฟล์ Sales Planning ของทีมขาย → ต่อร้าน {id, in, out: ชีตที่มี {rows:{key:[12]}, keep: key ที่อ่านไม่ได้ คงแผนเดิม}} แล้วเลือกยอดตามแบบขาย (use = ชุดที่เป็น Sales In) · match = {ชื่อในไฟล์: SKU ที่คนยืนยัน ('' = สินค้าใหม่)} · sale = {ช่องทาง: แบบขายที่เลือกในหน้านำเข้า} · alias = {รหัส 7-11: SKU ที่จับคู่ในหน้านำเข้า}
      ต่อชีตเก็บ all[12] = ทุกแถวที่เป็นตัวเลข · miss[] = แถวรหัส 7-11 ที่ยังไม่จับคู่ · lost[12] = แถวที่ข้ามด้วยเหตุอื่น → ยอดในไฟล์ = นำเข้า + ขาด + เดือนที่แก้ไม่ได้ เสมอ · ปิด Sales Out อยู่: ชีต Sales Out ของร้าน Consign ข้ามเงียบ ๆ
      ชีตไม่มีท้ายชื่อ = Sales In · ช่องทางที่ไม่ใช่ MT และร้าน Credit: ใช้ Sales In มีแต่ Sales Out ก็ใช้เป็น Sales In · ร้าน Consign: ชีต Sales Out = เป้า Sales Out (park) ลงร่างเดียวกัน ไม่ใช้แทน Sales In · ยังไม่ระบุ = ยังไม่นำเข้า */
  function readTeam(st, u, b) {
    const find = nameIndex(st), pair = b.alias || {}, AL = { ...st.alias }, out = { list: [], skip: [], guess: {}, npd: {}, dups: [], fresh: {}, rounded: 0, codes: {} }, by = {}, inOf = new Set(b.sheets.filter(f => f.t !== 'out').map(f => shopIdOf(st, f.shop))); for (const c in pair) AL[c] = { ...AL[c], sku: pair[c] };
    for (const f of b.sheets) {
      const id = shopIdOf(st, f.shop), pool = poolByName(st, f.shop), p = st.pools.find(x => x.id === pool), t = f.t === 'out' ? 'out' : 'in', mine = !!pool && (u.all || u.pools.includes(pool)); let g = by[id]; if (!g) out.list.push(g = by[id] = { id, name: pool === 'TT' ? ttName(f.shop) : p ? p.name : f.shop, pool, mt: !!p && p.group === 'MT', sale: (b.sale || {})[pool] || saleOf(p), mine, why: mine ? '' : pool ? 'ไม่ใช่ช่องทางของคุณ' : 'ไม่รู้จักช่องทางนี้ · เพิ่มช่องทาง Quota ที่หน้า ข้อมูล Quota ก่อน', sheets: [] }); if (t === 'out' && !soOn(st) && g.mt && g.sale === 'consign') continue; g.sheets.push(f.sheet); if (!mine) continue; const S = g[t] ||= { rows: {}, keep: new Set(), all: M12.map(() => 0), lost: M12.map(() => 0), miss: [] }, plus = (a, m) => m.forEach((v, i) => { a[i] += v; });
      for (const r of f.rows) {
        const bad = [], m = r.m.map((v, i) => { if (v == null || v === '') return 0; const x = typeof v === 'number' ? v : Number(String(v).replace(/,/g, '').trim() || 0); if (!Number.isFinite(x) || x < 0) { bad.push(R.MON[i] + ' "' + String(v).slice(0, 20) + '"'); return 0; } if (Math.abs(x - Math.round(x)) > 1e-9) out.rounded++; return Math.round(x); }), code = String(r.code || '').trim(), name = String(r.name || '').trim(); if (!bad.length && !any(m)) continue; plus(S.all, m);
        const say = why => out.skip.push({ sheet: f.sheet, row: r.r, name: [code, name].filter(Boolean).join(' · '), why }); let key = ''; if (code) { const x = R.resolveSku(code, AL), f7 = x.f7 || (/^\d{6,7}$/.test(code) && !known(st, code)), no = f7 && (x.unpaired || !x.f7); if (no || code in pair) { const o = out.codes[code] ||= { code, name, sku: pair[code] || '', hint: find(name), shops: [], at: [] }; if (!o.shops.includes(g.name)) o.shops.push(g.name); o.at.push([g, S, m]); } if (no) { S.miss.push({ code, m }); continue; } key = x.sku; if (!known(st, key)) out.fresh[key] = name; }
        else if (name) { const g0 = find(name), c = b.match && name in b.match ? String(b.match[name] || '').trim() : g0; if (c && !known(st, c)) fail(422, 'ไม่พบ SKU ' + c + ' ในตารางสินค้า (' + name + ')', 'match'); key = c || NPD + name; const o = (c || g0 ? out.guess : out.npd)[name] ||= { name, sku: c, shops: [], qty: 0 }; if (!o.shops.includes(g.name)) o.shops.push(g.name); if (t === 'in' || !inOf.has(id)) o.qty += sum12(m); } else { say('ไม่มีทั้งรหัสและชื่อ'); plus(S.lost, m); continue; }
        if (bad.length) { say(bad.join(' · ') + ' ไม่ใช่จำนวน · คงแผนเดิมของแถวนี้'); S.keep.add(key); plus(S.lost, m); continue; } if (S.rows[key]) { S.rows[key] = S.rows[key].map((v, i) => v + m[i]); const d = out.dups.find(x => x.k === id + t && x.key === key); if (d) { d.n++; d.qty = sum12(S.rows[key]); } else out.dups.push({ k: id + t, key, shop: g.name, t, sku: isNpd(key) ? '' : key, name: name || plName(st, key), n: 2, qty: sum12(S.rows[key]) }); } else S.rows[key] = m;
      }
    }
    for (const g of out.list) {
      g.warn = []; g.need = g.mine && g.mt && !g.sale; if (!g.mine || g.need) continue; const con = g.mt && g.sale === 'consign'; g.use = g.in || (con ? null : g.out) || null; g.park = con && g.out ? g.out : null;
      if (con && !g.in) g.warn.push('ในไฟล์ไม่มี Sales In' + (firstPl(st, g.pool, +b.year) ? ' จะไม่ได้ Quota จากแผน' : ' · Quota ใช้แผนเดิม')); if (!con && g.in && g.out) { let n = 0; for (const k of new Set([...Object.keys(g.in.rows), ...Object.keys(g.out.rows)])) for (const i of M12) if (((g.in.rows[k] || [])[i] || 0) !== ((g.out.rows[k] || [])[i] || 0)) n++; if (n) g.warn.push(soOn(st) ? 'Sales In กับ Sales Out ต่างกัน ' + R.fmt(n) + ' ช่อง ใช้ Sales In' : 'ในไฟล์มี 2 ชีต ตัวเลขต่างกัน ' + R.fmt(n) + ' ช่อง ใช้ชีต Sales In'); }
    } return out;
  }
  /** นำเข้าไฟล์แผน · kind 'tpl' = Template ของระบบ · 'team' = ไฟล์ของทีมขาย {year, sheets:[{sheet, shop, t: 'in'|'out'|'' (ไม่มีท้ายชื่อ), rows:[{r, code, name, m:[12]}]}], sale?}: ไม่มี pick = คืนสรุปก่อนยืนยัน · มี pick [รหัสร้าน] = แทนที่ Sales In (และเป้า Sales Out ของร้านฝากขาย ถ้ามีชีตนั้น) ของร้านนั้นลงในร่าง ยังไม่มีผลจนกว่าจะอนุมัติ
      เดือนที่ล็อกไม่นำเข้า คืนรายการที่ต่างจากแผน (lockList) · แบบขายที่เลือกในหน้านี้ถูกบันทึกให้ร้านด้วย */
  POST['/plan-sets/:id/import'] = { read: b => b.kind === 'team' && !b.pick, fn: (st, u, q, b, p) => {
    const s = getPs(st, u, p.id); if (!editPs(u, s, st)) fail(403, 'อัปโหลดได้เฉพาะคนที่แก้รายการนี้', 'forbidden'); revOk(s, b.rev); const file = String(b.file || '').slice(0, 120), end = (x, nt) => { s.imp = { at: now(), by: u.key, file, n: x.cells }; s.method = 'sys'; s.step = 2; s.savedAt = now(); s.rev++; mark(s, u, 'Import ' + (b.kind === 'team' ? 'ไฟล์ทีมขาย' : 'Template'), nt); log(st, u, 'Import แผน', s.no, file, nt); return { ...psView(st, u, s, {}), imported: x }; }, lkText = n => n ? ' · ต่างจากแผน ' + n + ' ช่องในเดือนที่เริ่มแล้ว ไม่นำเข้า' : '';
    if (b.kind !== 'team') { yearOk(st, b.year || s.y); const x = importTpl(st, u, s, b); return end(x, x.cells + ' ช่องที่แก้' + (x.skip.length ? ' · ข้าม ' + x.skip.length + ' แถว' : '') + (x.locked ? ' · ข้าม ' + x.locked + ' ช่องที่รออนุมัติในรายการอื่น' : '') + lkText(x.lockN)); }
    if (s.only) fail(409, 'รายการที่ถูกส่งกลับ แก้ในระบบหรือ Template เท่านั้น'); const y = yearOk(st, b.year), alt = y === s.y ? null : myPs(st, u, y).find(x => x !== s && psCells(st, x).length); if (alt) fail(409, 'มีร่างแผนปี ' + y + ' ค้างอยู่ใน ' + alt.no + ' · เปิดร่างนั้นแล้วอัปโหลดไฟล์นี้', 'year'); if (y !== s.y && psCells(st, s).length) fail(409, 'ไฟล์เป็นแผนปี ' + y + ' แต่ร่างนี้แก้ปี ' + s.y + ' ค้างอยู่ · ส่งหรือทิ้งร่างนี้ก่อน', 'year');
    for (const k in b.sale || {}) if (!['consign', 'credit'].includes(b.sale[k])) delete b.sale[k];
    const AL = b.alias = Object.fromEntries(Object.entries(b.alias || {}).map(([c, k]) => [c.trim(), String(k || '').trim()]).filter(([c, k]) => k && !(st.alias[c] || {}).sku)); if (Object.keys(AL).length) need(u, 'alias', 'บัญชีนี้จับคู่รหัส 7-11 ไม่ได้'); for (const c in AL) if (!known(st, AL[c]) || R.resolveSku(AL[c], st.alias).f7) fail(422, 'ไม่พบ SKU ' + AL[c] + ' ในตารางสินค้า (รหัส 7-11 ' + c + ')', 'match', { code: c }); const x = readTeam(st, u, b), L = linesOf(planNow(st, y)), old = (g, t) => (L[g.id] || {})[t || 'in'] || {}, tot = (o, ms) => Object.values(o).reduce((a, r) => a + ms.reduce((v, i) => v + (r[i] || 0), 0), 0), lockList = [];
    for (const g of x.list) { g.ms = M12.filter(i => canM(st, g.pool, y, i)); g.mo = M12.filter(i => canM(st, g.pool, y, i, 'out')); g.lockN = 0; g.parts = [['in', g.use, g.ms], ['out', g.park, g.mo]].filter(z => z[1]); for (const [t, S, ms] of g.parts) { const o = old(g, t), ls = M12.filter(i => liveM(y, i) && !ms.includes(i)); for (const k of new Set([...Object.keys(o), ...Object.keys(S.rows)])) if (!S.keep.has(k)) for (const i of ls) { const a = (o[k] || [])[i] || 0, v = (S.rows[k] || [])[i] || 0; if (a !== v) { g.lockN++; lockList.push({ k: g.id, shop: g.name, t, sku: isNpd(k) ? '' : k, name: plName(st, k), m: i, from: a, to: v }); } } } }
    const amt = (g, t, S, ms) => { const o = old(g, t), r = S ? S.rows : {}, a = tot(o, ms), c = S ? tot(r, ms) + [...S.keep].reduce((v, key) => v + (r[key] ? 0 : tot({ a: o[key] || [] }, ms)), 0) : a; return { old: a, nw: c, diff: c - a, skus: Object.values(r).filter(any).length }; };
    /** ยอดในไฟล์ของร้าน = นำเข้า (take) + ขาด (qty) + เดือนที่แก้ไม่ได้ (lock) · codes = รหัส 7-11 ที่ยังไม่จับคู่ · bad = ชิ้นในแถวที่อ่านไม่ได้ (อยู่ใน qty) · npd = สินค้าใหม่ที่นำเข้าแล้วแต่ยังไม่เข้า Quota */
    const missOf = (g, S) => { const t = (m, on) => M12.reduce((v, i) => v + (g.ms.includes(i) === on ? m[i] || 0 : 0), 0), l = S ? S.miss.filter(z => t(z.m, true)) : [], bad = S ? t(S.lost, true) : 0; return S ? { qty: l.reduce((v, z) => v + t(z.m, true), 0) + bad, codes: new Set(l.map(z => z.code)).size, bad, npd: Object.entries(S.rows).reduce((v, [k, m]) => v + (isNpd(k) ? t(m, true) : 0), 0), file: sum12(S.all), take: tot(S.rows, g.ms), lock: t(S.all, false) } : { qty: 0, codes: 0, bad: 0, npd: 0, file: 0, take: 0, lock: 0 }; };
    const codes = Object.values(x.codes).map(({ at, ...o }) => ({ ...o, qty: at.reduce((v, [g, S, m]) => v + (g.mine && !g.need && g.use === S ? g.ms.reduce((w, i) => w + m[i], 0) : 0), 0) })).filter(o => o.qty || o.sku).sort((p, w) => w.qty - p.qty || (p.code < w.code ? -1 : 1));
    if (!b.pick) return { year: y, file, ...openTx(st), codes, pairs: has(u, 'alias'), skus: codes.length && has(u, 'alias') ? skusOf(st).map(k => [k, nameOf(st, k)]) : [], shops: x.list.map(g => { const A = amt(g, 'in', g.use, g.ms), O = g.park ? amt(g, 'out', g.park, g.mo) : null; return { k: g.id, name: g.name, pool: g.pool, mt: g.mt, sale: g.sale, need: g.need, first: g.mine && firstPl(st, g.pool, y), sheet: g.sheets.join(' · '), mine: g.mine, why: g.why, warn: g.warn, empty: g.mine && !g.need && !(O && O.skus) && !A.skus && !g.parts.some(z => z[1].keep.size || z[1].miss.length), miss: missOf(g, g.use), noIn: g.mine && !g.need && !g.use, ...A, out: O, lockN: g.lockN }; }), lockN: lockList.length, lockList: lockList.slice(0, 500), guess: Object.values(x.guess), npd: Object.values(x.npd), skip: x.skip, dups: x.dups, rounded: x.rounded, fresh: Object.entries(x.fresh).map(([sku, name]) => ({ sku, name })), missing: visShops(st, u).filter(z => !z.old && L[z.id] && !x.list.some(g => g.id === z.id)).map(z => z.name) };
    const pick = x.list.filter(g => b.pick.includes(g.id) && g.mine && !g.need); if (!pick.length) fail(400, 'เลือกร้านที่จะนำเข้า'); if (y !== s.y) for (const x of myPs(st, u, y)) if (x !== s) { x.status = 'discarded'; x.rev++; } s.y = y; const busy = busyPs(st, s), c = { cells: 0, shops: pick.length, locked: 0, lockN: pick.reduce((a, g) => a + (g.lockN || 0), 0), lockList: lockList.filter(z => pick.some(g => g.id === z.k)).slice(0, 500) }; for (const k in x.fresh) if (x.fresh[k]) (st.pnames ||= {})[k] = x.fresh[k];
    for (const o of Object.values(x.codes)) if (AL[o.code] && o.at.some(([g, S]) => pick.includes(g) && g.use === S)) { const k = AL[o.code], of = () => Object.keys(st.alias).filter(z => st.alias[z].sku === k).sort().join(', '), was = of(); st.alias[o.code] = { sku: k, name: (st.alias[o.code] || {}).name || o.name || '' }; touch(st, u, k); put1(st, u, k, [['codes', was, of()]], '', file); c.paired = (c.paired || 0) + 1; } if (c.paired) { cache = null; st.dv++; }   // จับคู่ในหน้านำเข้า = บันทึกลง Product Master ตอนยืนยันเท่านั้น
    for (const g of pick) {
      addShop(st, g.name, g.pool); if ((b.sale || {})[g.pool]) setSale(st, u, g.pool, b.sale[g.pool]); for (const [t, S, ms] of g.parts) { const o = old(g, t), pre = cid(g.id, '', t), ks = new Set([...Object.keys(o), ...Object.keys(S.rows), ...Object.keys(s.cells).filter(id => id.startsWith(pre)).map(id => id.slice(pre.length))]);
      for (const key of ks) if (!S.keep.has(key)) for (const m of ms) { const v = (S.rows[key] || [])[m] || 0; if (busy.has(pre + key + '|' + m)) { if (v !== ((o[key] || [])[m] || 0)) c.locked++; continue; } putPl(st, u, s, { shop: g.id, t, key, m, val: v }, busy); }
    } } c.cells = psCells(st, s).length; c.over = new Set(overPs(st, u, s, psCells(st, s)).map(x => x.sku)).size;
    return end(c, pick.length + ' ร้าน · ต่างจากแผนเดิม ' + c.cells + ' ช่อง' + (x.rounded ? ' · ปัดทศนิยม ' + x.rounded + ' ช่อง' : '') + (c.locked ? ' · ข้าม ' + c.locked + ' ช่องที่รออนุมัติในรายการอื่น' : '') + (c.paired ? ' · จับคู่รหัส 7-11 ' + c.paired + ' รายการ' : '') + lkText(c.lockN));
  } };
  /** '12 ช่อง' · มีเป้าด้วย = '12 ช่อง (Sales In 8 · เป้า 4)' */
  const cellsText = c => c.length + ' ช่อง' + (c.some(x => x.t === 'out') ? ' (' + kindsOf(c).map(t => KN[t] + ' ' + c.filter(x => x.t === t).length).join(' · ') + ')' : '');
  POST['/plan-sets/:id/submit'] = (st, u, q, b, p) => {
    const s = getPs(st, u, p.id); if (s.status !== 'draft') fail(409, 'รายการนี้' + STATUS[s.status]); if (!editPs(u, s, st)) fail(403, 'ส่งได้เฉพาะคนที่แก้รายการนี้', 'forbidden'); revOk(s, b.rev); const c = psCells(st, s), lk = psCells(st, s, true), busy = busyPs(st, s), cl = c.filter(x => busy.has(x.id + '|' + x.m)).length, bad = c.filter(x => x.bad).length; if (lk.length) lockFail(st, lk, s.y); if (cl) fail(409, cl + ' ช่องถูกแก้ในรายการที่ส่งไปแล้ว', 'cell-busy'); if (bad) fail(422, 'มี ' + bad + ' ช่องที่ตัวเลขไม่ถูกต้อง'); if (!c.length) fail(422, 'ยังไม่มีช่องที่เปลี่ยน'); noOver(st, u, s, c);
    const k = {}; for (const x of c) { const o = k[x.id] ||= { v: {}, e: {}, cur: {} }; o.v[x.m] = x.to; o.cur[x.m] = x.from; } parkOut(st, s); s.cells = k; s.status = 'submitted'; s.submittedAt = now(); s.step = 3; s.back = s.hand = null; s.only = null; s.lateN = 0; s.rev++; const nt = cellsText(c) + ' · ' + new Set(c.map(x => x.key)).size + ' SKU'; mark(s, u, 'ส่งขออนุมัติ', nt); log(st, u, 'ส่งขออนุมัติแผน', s.no, '', nt); return { ok: true, n: c.length, wait: whoApprove(st, s), due: dueOf(st, s) };
  };
  const deciderPs = (st, u, id, rev) => { need(u, 'approve', 'บัญชีนี้อนุมัติไม่ได้'); const s = getPs(st, u, id); if (had(u, s)) fail(403, 'คนที่แก้แผนอนุมัติของตัวเองไม่ได้', 'own'); if (s.status !== 'submitted') fail(409, 'รายการนี้' + STATUS[s.status]); revOk(s, rev); return s; };
  /** รุ่นใหม่ของแผน = รุ่นล่าสุด + ช่องที่แก้ 2 ประเภท · vi / ati = รุ่นล่าสุดที่ Sales In เปลี่ยน (แก้แค่เป้า การจัดสรรไม่ต้องรู้) · Quota ของเดือนที่เริ่มแล้วไม่เปลี่ยน · รุ่นเก่าเก็บเป็นข้อความ · had = ช่องทางที่เคยมี Sales In ที่อนุมัติในปีนั้น */
  function addPlan(st, y, cells, info) { const last = planNow(st, y), L = structuredClone(linesOf(last)); for (const c of cells) { const o = (L[c.shop] ||= { in: {} })[c.t || 'in'] ||= {}, r = o[c.key] ||= Array(12).fill(0); r[c.m] = c.to; if (!any(r)) delete o[c.key]; } for (const p of plansOf(st, y)) if (p.lines) { p.z = JSON.stringify(p.lines); delete p.lines; } const v = last ? last.v + 1 : 1, chg = cells.some(c => c.t !== 'out'), P = { y, v, n: cells.length, ...info, vi: chg ? v : last ? last.vi ?? last.v : 0, ati: chg ? info.at : last ? last.ati ?? (last.vi === 0 ? null : last.at) : null, had: [...new Set([...((last || {}).had || []), ...hadOf(st, L)])], lines: L }; st.plans.push(P); cache = null; return P; }
  /** อนุมัติทั้งชุด · ช่องของเดือนที่เริ่มแล้วระหว่างรออนุมัติ = ส่งกลับคนแก้ (คงแผนเดิม) ช่องอื่นอนุมัติต่อได้ · ทุกช่องเริ่มแล้ว = 409 'locked' · 1–3 เดือนข้างหน้า รวมต่อ SKU เกินแผนล่าสุด = 409 'over' */
  POST['/plan-sets/:id/approve'] = (st, u, q, b, p) => {
    const s = deciderPs(st, u, p.id, b.rev), c = psCells(st, s), lk = psCells(st, s, true); if (!c.length) { if (lk.length) lockFail(st, lk, s.y); fail(422, 'ไม่มีช่องที่ต่างจากแผน ส่งกลับแทน'); } noOver(st, u, s, c); s.first = [...new Set(c.map(x => x.pool))].filter(x => firstPl(st, x, s.y)); const P = addPlan(st, s.y, c, { by: s.by, ok: u.key, at: now(), set: s.id, no: s.no }); for (const x of c) (s.cells[x.id].cur ||= {})[x.m] = x.from; for (const x of lk) { delete s.cells[x.id].v[x.m]; if (!Object.keys(s.cells[x.id].v).length) delete s.cells[x.id]; }
    parkOut(st, s); s.status = 'approved'; s.decidedAt = P.at; s.decidedBy = u.key; s.dnote = whyT(b.note); s.v = P.v; s.rev++; mark(s, u, 'อนุมัติ', 'แผน v' + P.v + ' · ' + cellsText(c) + (s.dnote ? ' · หมายเหตุ: ' + s.dnote : '')); if (lk.length) { s.gone = { n: lk.length, span: spanK(s.y, lk), at: now(), seen: 0, list: lk.map(x => ({ t: x.t, key: x.key, sku: isNpd(x.key) ? '' : x.key, name: plName(st, x.key), shopName: (st.shops.find(z => z.id === x.shop) || {}).name || x.shop, m: x.m, from: x.from, to: x.to })) }; mark(s, SYS, 'ส่งกลับ', lk.length + ' ช่อง ' + s.gone.span + ' เริ่มแล้ว คงแผนเดิม'); }
    log(st, u, 'อนุมัติแผนขาย', s.no, '', 'ปี ' + s.y + ' v' + P.v + (lk.length ? ' · ส่งกลับ ' + lk.length + ' ช่องของเดือนที่เริ่มแล้ว' : '')); sweepPs(st); return { ok: true, v: P.v, year: s.y, n: c.length, locked: lk.length, lockedSpan: lk.length ? s.gone.span : '' };
  };
  /** ไม่อนุมัติ {rev, scope, skus[] (SKU หรือ npd:ชื่อ), reason} · กลับไป Step ② · บาง SKU = แก้ได้เฉพาะที่ส่งกลับ ส่วนอื่นคงค่าเดิม */
  POST['/plan-sets/:id/return'] = (st, u, q, b, p) => {
    const s = deciderPs(st, u, p.id, b.rev), ks = new Set(Object.keys(s.cells).map(id => uncid(id).key)), x = backBody(b, 'key', k => ks.has(k), ks.size), why = x.all ? x.all.why : [...new Set(x.rs.map(r => whyT(r.reason)))].join(' · '); for (const r of x.rs) for (const id in s.cells) if (uncid(id).key === r.key) s.cells[id].back = whyT(r.reason);
    s.only = x.all ? null : x.rs.map(r => r.key); s.status = 'draft'; s.step = 2; s.method = 'sys'; s.exp = s.imp = null; s.back = { by: u.key, at: now(), n: x.n, scope: x.all ? 'all' : 'some', why }; s.rev++; const nt = (x.all ? 'ทั้งรายการ ' : '') + x.n + ' SKU'; mark(s, u, 'ส่งกลับ', nt + ' · ' + why); log(st, u, 'ส่งกลับแผนขาย', s.no, '', nt); sweepPs(st); return { ok: true, n: x.n };
  };
  POST['/plan-sets/:id/seen'] = (st, u, q, b, p) => { const s = getPs(st, u, p.id); if (s.gone && own(u, s)) s.gone.seen = now(); return { ok: true }; };
  /** เดือนนี้ตั้ง ตาม Sales In ให้ก้อนเหล่านี้ไปแล้วหรือยัง (รวมชุดที่อนุมัติล่วงหน้า) → วันที่เริ่มใช้ หรือ '' */
  function monthDone(st, pools, mo, not) { let d = ''; for (const p of pools) { const r = roundOf(st, p, '*'), s = st.sets.find(x => x !== not && x.status === 'approved' && !x.effectiveAt && isMon(x) && x.month === mo && x.scope.includes(p)), a = r && r.month === mo ? r.at || r.start : s ? s.asOf : ''; if (!a) return ''; if (a > d) d = a; } return d; }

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
    if (o.shops) return; Object.assign(o, { shops: [], plans: [], psets: [] }); o.cfg.warn ||= { used: 80, plan: 50 }; for (const r of o.roles) if (r.can.includes('set') && !r.can.includes('plan')) r.can.push('plan'); const by = {}, SY = SYS; let kol = 0;
    for (const mo in o.plan || {}) for (const p in o.plan[mo]) { if (p === 'KOL') { kol += Object.keys(o.plan[mo][p]).length; continue; } if (!Object.values(o.plan[mo][p]).some(v => v > 0)) continue; const y = by[mo.slice(0, 4)] ||= { L: {}, at: 0, by: '' }, i = (o.planInfo || {})[mo] || {}, id = 'old:' + p; if ((i.at || 0) >= y.at) { y.at = i.at || 0; y.by = i.by || ''; } if (!o.shops.some(s => s.id === id)) o.shops.push({ id, name: 'แผนเดิม ' + poolName(o)(p), pool: p, old: true }); const r = (y.L[id] ||= { in: {}, out: {} }).out; for (const k in o.plan[mo][p]) if (o.plan[mo][p][k] > 0) (r[k] ||= Array(12).fill(0))[+mo.slice(5) - 1] = o.plan[mo][p][k]; }
    for (const y in by) o.plans.push({ y: +y, v: 1, n: 0, by: by[y].by || 'ระบบ', ok: 'ยกมาจากระบบเดิม', at: by[y].at || now(), no: '', note: 'แผนเดิมระดับช่องทาง', lines: by[y].L }); if (kol) log(o, SY, 'ไม่ยกแผน KOL มา', kol + ' แถว', '', 'KOL ไม่มีแผนรายเดือน'); delete o.plan; delete o.planInfo; cache = null;
  }

  /* ---------- ตัวเรียกของ mock ---------- */
  const compile = (method, table) => Object.keys(table).map(k => { const names = []; return { method, re: new RegExp('^' + k.replace(/:(\w+)/g, (m, n) => { names.push(n); return '([^/]+)'; }) + '$'), names, h: table[k], fixed: !names.length }; });
  const ROUTES = [...compile('GET', GET), ...compile('POST', POST), ...compile('PUT', PUT), ...compile('DELETE', DEL)].sort((a, b) => b.fixed - a.fixed);
  async function mock(method, path, body) {
    const u = new URL(path, 'http://mock'), q = Object.fromEntries(u.searchParams), hit = ROUTES.find(r => r.method === method && r.re.test(u.pathname)); if (!hit) fail(404, 'ไม่พบเส้น ' + method + ' ' + path);
    const p = {}, own = /^\/me(\/|$)/.test(u.pathname); session(); try { if (needTick(await read())) await write(tick); if (own && !sess.out) { const x = meOf(await read()).p; if (x && onP(x) && now() - (x.last || 0) > 30 * MIN) await write(st => { const y = manBy(st, x.id); if (y) y.last = now(); }, true); } hit.re.exec(u.pathname).slice(1).forEach((v, i) => { p[hit.names[i]] = decodeURIComponent(v); }); const b = body ? JSON.parse(JSON.stringify(body)) : {}, fn = hit.h.fn || hit.h, out = method === 'GET' || (typeof hit.h.read === 'function' ? hit.h.read(b) : hit.h.read) ? (st => fn(st, userOf(st, own), q, b, p))(await read()) : await write(st => { const r = fn(st, userOf(st, own), q, b, p); if (/^\/(settings|products|series|partners|partner-types|customer-groups|sync|imports|criteria)|^\/(alloc|plan)-sets\/[^/]+\/(submit|approve|return)$/.test(u.pathname)) st.dv++; return r; }, hit.h.light);
    return JSON.parse(words(await read(), JSON.stringify(out)));   // หน้าจอได้สำเนาเหมือนได้จาก Server แก้ข้อมูลกลางไม่ได้
    } catch (e) { const st = e instanceof ApiError && await read().catch(() => null); if (st) { e.message = words(st, e.message); if (e.data) e.data = JSON.parse(words(st, JSON.stringify(e.data))); } throw e; }
  }

  /* ================================================================ รูปสินค้า · ไม่ผ่าน JSON ของเส้นอื่น */
  /** โหมดจำลอง: รูปอยู่ใน kv แยก key 'pic:SKU:รุ่น' (ใหญ่) และ 'th:SKU:รุ่น' (เล็ก) ไม่อยู่ใน state · set = {key: Blob | null = ลบ} · null = ลบรูปทั้งหมด (เริ่มชุดสาธิตใหม่) */
  const picMem = new Map(), picUrl = new Map(), picKey = (sku, v, big) => (big ? 'pic:' : 'th:') + sku + ':' + v;
  async function picStore(set) {
    await openDb(); if (!set) for (const u of picUrl.values()) URL.revokeObjectURL(u); if (!set) { picUrl.clear(); picMem.clear(); }
    if (memOnly) { for (const k in set || {}) if (set[k]) picMem.set(k, set[k]); else picMem.delete(k); return; }
    const t = idb.transaction('kv', 'readwrite'), s = t.objectStore('kv'); if (!set) for (const p of ['pic:', 'th:']) s.delete(IDBKeyRange.bound(p, p + '\uffff')); else for (const k in set) if (set[k]) s.put(set[k], k); else s.delete(k); await new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); });
  }
  const picGet = async k => { await openDb(); return memOnly ? picMem.get(k) : rq(idb.transaction('kv').objectStore('kv').get(k)); };
  /** ย่อด้านยาวไม่เกิน side px (ไม่ขยาย) · หมุนตาม EXIF */
  async function shrink(file, side) {
    let b; try { b = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { fail(422, 'เปิดรูปไม่ได้ ไฟล์อาจเสีย', 'image'); } const k = Math.min(1, side / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, c.width, c.height); b.close();
    return await new Promise(ok => c.toBlob(ok, 'image/webp', .85)) || fail(422, 'ย่อรูปไม่สำเร็จ', 'image');
  }
  /** URL ของรูป · v = ค่า thumb ของ SKU ('' = ไม่มีรูป) · big = รูปใหญ่ · หารูปไม่เจอ = '' */
  async function pic(sku, v, big) {
    if (!v) return ''; if (MODE === 'live') return `${cfg.api || '/api'}/products/${encodeURIComponent(sku)}/image?size=${big ? R.IMG.full : R.IMG.thumb}&v=${encodeURIComponent(v)}`; if (v.startsWith('demo:')) return demoPic(+v.slice(5) || 0);
    const k = picKey(sku, v, big); if (!picUrl.has(k)) { const b = await picGet(k); if (!b) return ''; picUrl.set(k, URL.createObjectURL(b)); } return picUrl.get(k);
  }
  /** บันทึกรูป (file) หรือลบรูป (file = null) ของ SKU · Server ตรวจชนิดจากเนื้อไฟล์และขนาดซ้ำเสมอ */
  async function putPic(sku, file, rev) {
    const path = '/products/' + encodeURIComponent(sku) + '/image', qr = rev == null ? '' : '?rev=' + rev; if (MODE === 'live') { if (!file) return live('DELETE', path + qr); const f = new FormData(); f.append('file', file); if (rev != null) f.append('rev', rev); return live('PUT', path, f); }
    const drop = v => v && !v.startsWith('demo:') ? picStore({ [picKey(sku, v)]: null, [picKey(sku, v, 1)]: null }) : null; if (!file) { const r = await mock('DELETE', path + qr); await drop(r.was); return r; }
    session(); need(userOf(await read()), 'alias', NOED); const bad = R.imgBad(file.size, new Uint8Array(await file.slice(0, 16).arrayBuffer())); if (bad) fail(422, bad, 'image'); const full = await shrink(file, R.IMG.full), v = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); await picStore({ [picKey(sku, v, 1)]: full, [picKey(sku, v)]: await shrink(full, R.IMG.thumb) });
    try { const r = await mock('PUT', path, { v, rev }); await drop(r.was); return r; } catch (e) { await drop(v); throw e; }
  }


  const call = MODE === 'live' ? live : mock;
  root.api = { mode: MODE, ApiError, call, get: p => call('GET', p), post: (p, b) => call('POST', p, b || {}), put: (p, b) => call('PUT', p, b || {}), del: p => call('DELETE', p), pic, putPic,
    qs: o => '?' + new URLSearchParams(Object.entries(o).filter(x => x[1] != null && x[1] !== '')).toString(),
    /* เฉพาะโหมดจำลอง */
    /* setUser = Login เป็นคนนี้ (รหัสพนักงาน · ชื่อ Role = คนแรกของ Role · '-' = ไม่มี Role) · viewAs = ลองดูแบบคนอื่น ('' = กลับเป็นตัวเอง) · expire = Session หมด (false = Login ใหม่) */
    setUser: id => { ssPut('view', ''); ssPut('role', ''); ssPut('out', ''); ssPut('self', id); }, viewAs: id => { ssPut('role', ''); ssPut('out', ''); ssPut('view', id); }, expire: on => ssPut('out', on === false ? '' : '1'), self: () => { session(); return sess.self; }, people: async () => { const st = await read(); session(); const m = meOf(st).p; return { on: m ? m.id : '-', view: !!sess.view, list: st.users.map(p => ({ id: p.id, name: p.name, role: p.role, acting: inTerm(p, todayISO()) ? p.tmp.role : '', status: p.status })) }; }, reset: async cf => { session(); await read(); const s = seed(cf); s.rev = (mem ? mem.rev : 0) + 1; mem = s; cache = null; wait.clear(); await picStore(null); await save(s); },
    setToday: async d => { testDay = d || ''; try { testDay ? sessionStorage.setItem('quota-live:today', testDay) : sessionStorage.removeItem('quota-live:today'); } catch (e) { /* โหมดส่วนตัว */ } cache = null; if (d && mem) await write(tick); },
    cases: root.QLPortal ? root.QLPortal.CASES : [], setPortal: k => write(st => { st.portal = k; st.syncAt = {}; return runSync(st, userOf(st), {}); }),
    _state: read, _write: write, _put: async st => { await read(); mem = null; cache = null; await save(st); } };
})(window);
