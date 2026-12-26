/* xlsx.js — อ่าน / เขียน .xlsx และอ่าน .csv ในเบราว์เซอร์ ไม่พึ่งไลบรารีภายนอก (ย้ายมาจากหน้า Quota v1.11.21)
   + Template quota-v7 (ทุกช่องทางที่ผู้ใช้เห็น จัดกลุ่มคอลัมน์ MT / ECOM) · Template Sales In plan-v2 · Template Sales Out out-v1 */
(function (root) {
  'use strict';
  const MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', TV = 'quota-v7';
  const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', RNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

  /* ---------- zip ---------- */
  const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return t; })();
  function crc32(u) { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
  async function zip(files) {
    const enc = new TextEncoder(), parts = [], cen = [], d = new Date();
    const dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF, dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
    let off = 0;
    for (const f of files) {
      const nm = enc.encode(f.name), raw = enc.encode(f.data), data = await pipe(raw, new CompressionStream('deflate-raw')), crc = crc32(raw);
      const h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 8, true); h.setUint16(10, dt, true); h.setUint16(12, dd, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, raw.length, true); h.setUint16(26, nm.length, true);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 8, true); c.setUint16(12, dt, true); c.setUint16(14, dd, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, raw.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      parts.push(new Uint8Array(h.buffer), nm, data); cen.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + data.length;
    }
    const cs = cen.reduce((a, u) => a + u.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], { type: MIME });
  }
  async function unzip(buf) {
    const u = new Uint8Array(buf), dv = new DataView(u.buffer, u.byteOffset, u.byteLength), dec = new TextDecoder();
    let e = -1; for (let i = u.length - 22; i >= Math.max(0, u.length - 65558); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('ไฟล์นี้เปิดไม่ได้ ไม่ใช่ไฟล์ .xlsx');
    const out = {}; let p = dv.getUint32(e + 16, true);
    for (let i = 0, N = dv.getUint16(e + 10, true); i < N; i++) {
      const meth = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      const ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
      out[dec.decode(u.subarray(p + 46, p + 46 + nl)).replace(/^\//, '')] = { meth, raw: u.subarray(ds, ds + cs) }; p += 46 + nl + xl + cl;
    }
    return { get: async n => { const f = out[n]; if (!f) return null; return dec.decode(f.meth === 8 ? await pipe(f.raw, new DecompressionStream('deflate-raw')) : f.raw); } };
  }

  /* ---------- อ่าน (regex ทีละเซลล์ — ไฟล์ WMS 5,000+ แถว × 47 คอลัมน์ อ่านไม่ถึงวินาที) ---------- */
  const unesc = s => s.indexOf('&') < 0 ? s : s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (m, h, d, n) => h ? String.fromCodePoint(parseInt(h, 16)) : d ? String.fromCodePoint(+d) : ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[n] || m);
  const attr = (s, n) => { const m = new RegExp('(?:^|\\s)' + n + '="([^"]*)"').exec(s); return m ? unesc(m[1]) : null; };
  const texts = s => { let o = ''; for (const m of s.replace(/<(?:\w+:)?rPh\b[\s\S]*?<\/(?:\w+:)?rPh>/g, '').matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)) o += unesc(m[1]); return o; };
  const colNo = ref => { let n = 0; for (let i = 0; i < ref.length; i++) { const c = ref.charCodeAt(i); if (c < 65) break; n = n * 26 + c - 64; } return n - 1; };
  function parseRows(xml, ss, maxRow) {
    const rows = []; let auto = 0;
    for (const m of xml.matchAll(/<(?:\w+:)?row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g)) {
      const rn = attr(m[1], 'r'), ri = rn ? +rn - 1 : auto; auto = ri + 1; if (maxRow && ri >= maxRow) break; if (!m[2]) continue;
      const row = []; let ci = 0;
      for (const c of m[2].matchAll(/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
        const ref = attr(c[1], 'r'); if (ref) ci = colNo(ref);
        if (c[2]) {
          const t = attr(c[1], 't'); let v = null;
          if (t === 'inlineStr') v = texts(c[2]);
          else { const x = /<(?:\w+:)?v(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?v>/.exec(c[2]); if (x) v = t === 's' ? ss[+x[1]] ?? '' : t === 'str' || t === 'e' || t === 'd' ? unesc(x[1]) : t === 'b' ? x[1] === '1' : Number(x[1]); }
          row[ci] = v;
        }
        ci++;
      }
      rows[ri] = row;
    }
    return rows;
  }
  /** → {names:[…], head(name): 20 แถวแรก, rows(name): ทุกแถว} · แถว = array ของค่า (วันที่ = เลข Excel) */
  async function readXlsx(buf) {
    const z = await unzip(buf), wb = await z.get('xl/workbook.xml'); if (!wb) throw new Error('ไฟล์นี้เปิดไม่ได้ ไม่ใช่ไฟล์ .xlsx');
    const rel = {}; for (const m of (await z.get('xl/_rels/workbook.xml.rels') || '').matchAll(/<(?:\w+:)?Relationship\b([^>]*)>/g)) rel[attr(m[1], 'Id')] = attr(m[1], 'Target');
    const ss = []; for (const m of (await z.get('xl/sharedStrings.xml') || '').matchAll(/<(?:\w+:)?si\b[^>]*?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?si>)/g)) ss.push(m[1] ? texts(m[1]) : '');
    const sheets = {}; for (const m of wb.matchAll(/<(?:\w+:)?sheet\b([^>]*)>/g)) { const t = rel[attr(m[1], 'r:id') || attr(m[1], '\\w+:id')] || ''; sheets[attr(m[1], 'name')] = t.startsWith('/') ? t.slice(1) : 'xl/' + t; }
    const xml = {}, load = async n => xml[n] ??= await z.get(sheets[n]) || '';
    return { names: Object.keys(sheets), head: async n => parseRows((await load(n)).slice(0, 4e5), ss, 20), rows: async n => parseRows(await load(n), ss), size: async n => { const m = /<(?:\w+:)?dimension ref="[A-Z]+\d+:[A-Z]+(\d+)"/.exec((await load(n)).slice(0, 3000)); return m ? +m[1] : 0; }, xml: load };
  }
  function parseCsv(text) {
    const rows = [], sep = (text.slice(0, 2000).match(/\t/g) || []).length > (text.slice(0, 2000).match(/,/g) || []).length ? '\t' : ','; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true; else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (c !== '\r') cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  /** เปิดไฟล์ .xlsx / .csv ให้หน้าตาเหมือนกัน */
  async function open(buf, name) {
    if (/\.(csv|txt)$/i.test(name || '')) {
      let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { t = new TextDecoder('windows-874').decode(buf); }
      const rows = parseCsv(t.replace(/^\uFEFF/, '')); return { names: ['CSV'], head: async () => rows.slice(0, 20), rows: async () => rows, size: async () => rows.length };
    }
    return readXlsx(buf);
  }

  /** หาชีตและแถวหัวตาราง · spec = {key: {n:[ชื่อที่รับ…], opt?}} · → {found:[{sheet, row, col, size}], missing:[ชื่อคอลัมน์]} */
  async function findTable(book, spec) {
    const norm = s => String(s == null ? '' : s).trim().toLowerCase().replace(/[\s_]+/g, ' '), found = []; let best = null;
    for (const s of book.names) {
      const rows = await book.head(s);
      for (let i = 0; i < Math.min(rows.length, 15); i++) {
        const r = (rows[i] || []), idx = {}; for (let j = 0; j < r.length; j++) { const k = norm(r[j]); if (k && !(k in idx)) idx[k] = j; }
        const col = {}, miss = []; for (const k in spec) { const hit = spec[k].n.map(norm).find(x => x in idx); if (hit != null) col[k] = idx[hit]; else if (!spec[k].opt) miss.push(spec[k].n[0]); }
        const got = Object.keys(col).length;
        if (!miss.length) { found.push({ sheet: s, row: i, col }); break; }
        if (got && (!best || got > best.got)) best = { got, missing: miss, sheet: s };
      }
    }
    return { found, missing: found.length ? [] : best ? best.missing : Object.values(spec).filter(x => !x.opt).map(x => x.n[0]), near: best };
  }
  /** ค่าวันที่จากไฟล์ → เลขวัน · เลข Excel · dd/mm/yyyy · yyyy-mm-dd · พ.ศ. */
  function toDay(v) {
    if (v == null || v === '') return null;
    if (typeof v === 'number') return v > 20000 && v < 80000 ? Math.floor(v) - 25569 : null;
    const s = String(v).trim(); let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s), y, mo, d;
    if (m) [y, mo, d] = [+m[1], +m[2], +m[3]];
    else if ((m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/.exec(s))) { [d, mo, y] = [+m[1], +m[2], +m[3]]; if (mo > 12 && d <= 12) [d, mo] = [mo, d]; }
    else if (/^\d{5}(\.\d+)?$/.test(s)) return toDay(+s); else return null;
    if (y > 2400) y -= 543; const t = Date.UTC(y, mo - 1, d); return mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && !Number.isNaN(t) ? Math.round(t / 864e5) : null;
  }
  const toQty = v => { if (typeof v === 'number') return Math.round(v); const n = Number(String(v == null ? '' : v).replace(/,/g, '').replace(/\s*pcs\.?$/i, '').trim() || 0); return Number.isFinite(n) ? Math.round(n) : NaN; };
  const toCode = v => String(v == null ? '' : v).trim().replace(/\.0$/, '');

  /* ---------- เขียน ---------- */
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function colName(i) { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function cell(ref, c) {
    if (c == null) return ''; if (typeof c !== 'object') c = { v: c }; const s = c.s != null ? ` s="${c.s}"` : '';
    if (c.f != null) return `<c r="${ref}"${s}${typeof c.v === 'string' ? ' t="str"' : ''}><f>${esc(c.f)}</f><v>${c.v == null ? '' : esc(c.v)}</v></c>`;
    if (c.v == null || c.v === '') return s ? `<c r="${ref}"${s}/>` : ''; if (typeof c.v === 'number') return `<c r="${ref}"${s}><v>${c.v}</v></c>`;
    return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${esc(c.v)}</t></is></c>`;
  }
  function sheetXml(o) {
    const W = Math.max(1, ...o.rows.map(r => r.length)), rows = o.rows.map((r, i) => `<row r="${i + 1}"${o.ht && o.ht[i] ? ` ht="${o.ht[i]}" customHeight="1"` : ''}>${r.map((c, j) => cell(colName(j) + (i + 1), c)).join('')}</row>`).join('');
    const pane = o.frz ? `<pane xSplit="${o.frz[0]}" ySplit="${o.frz[1]}" topLeftCell="${colName(o.frz[0])}${o.frz[1] + 1}" activePane="bottomRight" state="frozen"/><selection pane="bottomRight" activeCell="${o.act}" sqref="${o.act}"/>` : '';
    return `${HEAD}<worksheet xmlns="${NS}" xmlns:r="${RNS}">${o.out ? '<sheetPr><outlinePr summaryRight="1"/></sheetPr>' : ''}<dimension ref="A1:${colName(W - 1)}${Math.max(1, o.rows.length)}"/><sheetViews><sheetView workbookViewId="0"${o.sel ? ' tabSelected="1"' : ''}>${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"${o.out ? ' outlineLevelCol="1"' : ''}/>` +
      (o.cols ? `<cols>${o.cols.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"${o.out && o.out[i] ? ' outlineLevel="1"' : ''}/>`).join('')}</cols>` : '') + `<sheetData>${rows}</sheetData>` + (o.prot ? '<sheetProtection sheet="1" objects="1" scenarios="1" formatColumns="0" formatRows="0" autoFilter="0"/>' : '') + (o.filter ? `<autoFilter ref="${o.filter}"/>` : '') +
      (o.merge && o.merge.length ? `<mergeCells count="${o.merge.length}">${o.merge.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : '') + (o.cf || '') + (o.dv || '') + '<pageMargins left="0.5" right="0.5" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>';
  }
  const fill = c => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`, side = n => `<${n} style="thin"><color rgb="FFD1D5DB"/></${n}>`;
  /* s: 1 หัวตาราง · 2 รหัส (ข้อความ) · 3 ตัวเลข · 4 ช่องกรอก (เหลือง ไม่ล็อก) · 12 ช่องที่รออนุมัติในรายการอื่น (เทา ล็อก) · 5 ตัวเลขหนา · 6 ข้อความ · 7 หัวรวม · 8 ตัวเลขรวม · 9 คำอธิบาย · 10 หัวเรื่อง · 11 ตัวเลขสีเขียวอ่อน (ส่งได้) */
  const STYLES = `${HEAD}<styleSheet xmlns="${NS}"><fonts count="3"><font><sz val="11"/><name val="Tahoma"/><family val="2"/></font><font><b/><sz val="11"/><name val="Tahoma"/><family val="2"/></font><font><b/><sz val="13"/><name val="Tahoma"/><family val="2"/></font></fonts><fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fill('FFF2CC')}${fill('E8EBF0')}${fill('F3F4F6')}${fill('EDF7F1')}${fill('D9DDE3')}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${side('left')}${side('right')}${side('top')}${side('bottom')}<diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="14">` +
    [[0, 0, 0, 0], [0, 1, 3, 1, '<alignment horizontal="center" vertical="center" wrapText="1"/>'], [49, 0, 0, 1], [3, 0, 0, 1], [3, 0, 2, 1, '<protection locked="0"/>'], [3, 1, 0, 1], [0, 0, 0, 1], [0, 1, 4, 1], [3, 1, 4, 1], [0, 0, 0, 0, '<alignment vertical="top" wrapText="1"/>'], [0, 2, 0, 0], [3, 0, 5, 1], [3, 0, 6, 1], [4, 0, 0, 1]].map(x => `<xf numFmtId="${x[0]}" fontId="${x[1]}" fillId="${x[2]}" borderId="${x[3]}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"${x[4] ? (x[4].includes('protection') ? ' applyProtection="1"' : ' applyAlignment="1"') + `>${x[4]}</xf>` : '/>'}`).join('') +
    `</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="4">${[['9C0006', 'FFE1E1'], ['9A3412', 'FFEDD5'], ['166534', 'DCFCE7']].map(x => `<dxf><font><color rgb="FF${x[0]}"/></font><fill><patternFill><bgColor rgb="FF${x[1]}"/></patternFill></fill></dxf>`).join('')}<dxf><font><b/><color rgb="FF1D4ED8"/></font></dxf></dxfs><tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/></styleSheet>`;
  /** sheets = [{name, hidden?, …sheetXml options}] */
  async function book(sheets, defined) {
    return zip([{ name: '[Content_Types].xml', data: `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>` },
      { name: '_rels/.rels', data: `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RNS}/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
      { name: 'xl/workbook.xml', data: `${HEAD}<workbook xmlns="${NS}" xmlns:r="${RNS}"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="28800" windowHeight="15000" activeTab="0"/></bookViews><sheets>${sheets.map((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i + 1}"${s.hidden ? ' state="hidden"' : ''} r:id="rId${i + 1}"/>`).join('')}</sheets>${defined ? `<definedNames>${defined}</definedNames>` : ''}<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>` },
      { name: 'xl/_rels/workbook.xml.rels', data: `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${RNS}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${RNS}/styles" Target="styles.xml"/></Relationships>` },
      { name: 'xl/styles.xml', data: STYLES }, ...sheets.map((s, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, data: sheetXml(s) }))]);
  }

  /* ---------- Template quota-v7 ---------- */
  const KEEP = 'แก้เฉพาะช่องที่ต้องการเปลี่ยน · ว่าง = 0', CUR = m => m.mon ? 'Sales In' : 'ปัจจุบัน', NEW = m => m.mon ? 'Quota' : 'ใหม่';
  /** rows = [{sku, name, bc: Barcode, series, bal, pools:{id:{avail (null = รอเกณฑ์), rem: ปัจจุบัน, nw: ใหม่, busy: เลขรายการที่รออนุมัติ, na: ช่องนี้ไม่ใช้กับ SKU นี้}}}] · pools = ช่องทางที่ผู้ใช้เห็น เรียงตามกลุ่ม · folds = [{id, pools}] กลุ่มที่ย่อคอลัมน์ได้ (Outline) · meta = {set, no, asOf, asOfText, ed, by, at}
      ไม่ล็อกชีต เพราะ Excel ย่อ/กางกลุ่มคอลัมน์ในชีตที่ล็อกไม่ได้ · ช่องที่ห้ามแก้ใช้ Data Validation กันการพิมพ์แทน และตอน Import ระบบอ่านเฉพาะช่อง ใหม่ */
  function template(rows, pools, meta, folds) {
    const N = rows.length, L1 = N + 2, F = 5, cB = colName(F - 1), k = pools.length, cT = colName(F + k * 3), C = pools.map((p, i) => ({ p, a: colName(F + i * 3), r: colName(F + 1 + i * 3), n: colName(F + 2 + i * 3) })), Q = root.QRules, inF = p => (folds || []).some(f => f.pools.includes(p.id));
    /* สูตร: ช่องว่างคิดเป็น 0 เอง (Excel นับช่องว่างเป็น 0) · ช่องทางที่รอเกณฑ์ไม่นับเป็นคำเตือน (ส่งได้ เป็นข้อความ จึงไม่มีทางเกิน) · Excel รับสูตรยาวไม่เกิน 8,192 ตัวอักษร ถ้ายาวเกิน 8,000 แยก ตรวจตัวเลข ออกไปอีกคอลัมน์ */
    const fTot = R => `SUM(${C.map(c => c.n + R).join(',')})`;
    const fChk = (R, two) => {
      const ns = C.map(c => c.n + R).join(','), bad = C.map(c => `IF(${c.n}${R}="","",IF(ISNUMBER(${c.n}${R}),IF(${c.n}${R}<>INT(${c.n}${R}),"❌ ${c.p.name} ไม่ใช่ตัวเลข ",IF(AND(${c.n}${R}<0,${c.n}${R}<>${c.r}${R}),"❌ ${c.p.name} ติดลบ ","")),"❌ ${c.p.name} ไม่ใช่ตัวเลข "))`).join('&');
      const isBad = `IF(COUNTA(${ns})<>COUNT(${ns}),TRUE,OR(${C.map(c => `AND(${c.n}${R}<0,${c.n}${R}<>${c.r}${R}),${c.n}${R}<>INT(${c.n}${R})`).join(',')}))`, same = `AND(${C.map(c => `${c.n}${R}=${c.r}${R}`).join(',')})`, over = C.map(c => `IF(${c.n}${R}>${c.a}${R},"⚠ ${c.p.name} เกินส่งได้ "&TEXT(${c.n}${R}-${c.a}${R},"#,##0")&" ","")`).join('&'), isOver = `OR(${C.map(c => `${c.n}${R}>${c.a}${R}`).join(',')})`, rest = `IF(${same},"— ไม่เปลี่ยน",${over}&IF(${isOver},"",IF(${cT}${R}>${cB}${R},"⚠ รวมเกิน Balance "&TEXT(${cT}${R}-${cB}${R},"#,##0"),"✓ ผ่านเบื้องต้น")))`;
      return two ? [`TRIM(${bad})`, `TRIM(IF(${isBad},"",${rest}))`] : [`TRIM(${bad}&IF(${isBad},"",${rest}))`];
    }, two = fChk(Math.max(3, L1))[0].length > 8000, cW = colName(F + 1 + k * 3), cZ = colName(F + 1 + k * 3 + (two ? 1 : 0));
    const calc = r => {   // ค่าที่ Excel จะคำนวณได้ (ให้โปรแกรมที่ไม่คำนวณสูตรเห็นเหมือนกัน)
      const bad = [], over = []; let tot = 0, same = true; for (const p of pools) { const x = r.pools[p.id]; if (x.na) continue; const u = Q.useVal(x.nw); if (u !== x.rem) same = false; if (Number.isNaN(u)) { bad.push(`❌ ${p.name} ไม่ใช่ตัวเลข`); continue; } tot += u; if (u < 0 && u !== x.rem) bad.push(`❌ ${p.name} ติดลบ`); if (x.avail != null && u > x.avail) over.push(`⚠ ${p.name} เกินส่งได้ ${Q.fmt(u - x.avail)}`); }
      return { tot, bad: bad.join(' '), chk: bad.length ? two ? '' : bad.join(' ') : same ? '— ไม่เปลี่ยน' : over.length ? over.join(' ') : tot > r.bal ? `⚠ รวมเกิน Balance ${Q.fmt(tot - r.bal)}` : '✓ ผ่านเบื้องต้น' };
    };
    const h1 = [{ v: 'สินค้า', s: 1 }, { s: 1 }, { s: 1 }, { s: 1 }, { s: 1 }, ...C.flatMap(c => [{ v: (c.p.group && c.p.group !== c.p.name ? c.p.group + ' · ' : '') + c.p.name + (c.p.lock ? ' 🔒' : ''), s: 1 }, { s: 1 }, { s: 1 }]), { v: 'ผลรวม · ตรวจ', s: 1 }, { s: 1 }, ...(two ? [{ s: 1 }] : [])];
    const h2 = ['SKU', 'ชื่อสินค้า', 'Barcode', 'Series', 'Balance Stock รวม', ...pools.flatMap(p => [p.name + ' ส่งได้', p.name + ' ' + CUR(meta), p.name + ' ' + NEW(meta)]), meta.mon ? 'Quota รวม' : 'Quota ใหม่รวม', ...(two ? ['ตรวจตัวเลข'] : []), 'ตรวจเบื้องต้น'].map(v => ({ v, s: 1 }));
    const body = rows.map((r, i) => { const x = calc(r); return [{ v: String(r.sku), s: 2 }, { v: r.name || '', s: 6 }, { v: r.bc || '', s: 2 }, { v: r.series || '', s: 6 }, { v: r.bal, s: 3 }, ...pools.flatMap(p => { const c = r.pools[p.id]; return c.na ? [{ v: '', s: 12 }, { v: '', s: 12 }, { v: '', s: 12 }] : [{ v: c.avail == null ? 'รอเกณฑ์' : c.avail, s: 11 }, { v: c.rem, s: 3 }, { v: c.nw, s: c.busy ? 12 : 4 }]; }), { f: fTot(i + 3), v: x.tot, s: 5 }, ...fChk(i + 3, two).map((f, j, l) => ({ f, v: two && !j ? x.bad : x.chk, s: 6 }))]; });
    const sum = (c, f) => ({ f: `SUM(${c}3:${c}${L1})`, v: rows.reduce((a, r) => a + f(r), 0), s: 8 }), num = v => { const x = Q.useVal(v); return Number.isNaN(x) ? 0 : x; };
    const tot = [{ v: 'รวมทั้งหมด', s: 7 }, { v: N + ' SKU', s: 7 }, { v: '', s: 7 }, { v: '', s: 7 }, sum(cB, r => r.bal || 0), ...C.flatMap(c => [{ v: '', s: 7 }, sum(c.r, r => r.pools[c.p.id].rem || 0), sum(c.n, r => r.pools[c.p.id].na ? 0 : num(r.pools[c.p.id].nw))]), sum(cT, r => calc(r).tot), { v: '', s: 7 }, ...(two ? [{ v: '', s: 7 }] : [])];
    const end = Math.max(3, L1), cf = `<conditionalFormatting sqref="${cW}3:${cZ}${end}">${['❌', '⚠', '✓'].map((t, i) => `<cfRule type="beginsWith" dxfId="${i}" priority="${1 + i}" operator="beginsWith" text="${t}"><formula>LEFT(${cW}3,1)="${t}"</formula></cfRule>`).join('')}</conditionalFormatting>` + C.map((c, i) => `<conditionalFormatting sqref="${c.n}3:${c.n}${end}"><cfRule type="expression" dxfId="3" priority="${4 + i}"><formula>${c.n}3&lt;&gt;${c.r}3</formula></cfRule></conditionalFormatting>`).join('');
    const lock = rows.flatMap((r, i) => C.filter(c => r.pools[c.p.id].na || r.pools[c.p.id].busy).map(c => c.n + (i + 3))), off = (sq, t) => `<dataValidation type="custom" allowBlank="0" showErrorMessage="1" errorTitle="แก้ไม่ได้" error="${t}" sqref="${sq}"><formula1>FALSE</formula1></dataValidation>`, free = new Set(lock), runs = c => { const o = []; for (let i = 3, a = 0; i <= L1 + 1; i++) { const ok = i <= L1 && !free.has(c.n + i); if (ok && !a) a = i; if (!ok && a) { o.push(`${c.n}${a}:${c.n}${i - 1}`); a = 0; } } return o; };
    const dv = N ? `<dataValidations count="${lock.length ? 3 : 2}">${off([`A3:${cB}${L1}`, ...C.map(c => `${c.a}3:${c.r}${L1}`), `${cT}3:${cZ}${L1}`].join(' '), 'แก้ได้เฉพาะช่อง ' + NEW(meta) + ' (สีเหลือง)')}${lock.length ? off(lock.join(' '), 'รออนุมัติในรายการอื่น หรือช่องทางนี้ไม่ใช้กับ SKU นี้') : ''}<dataValidation type="whole" operator="greaterThanOrEqual" allowBlank="1" showInputMessage="1" showErrorMessage="1" errorTitle="Quota" error="ใส่จำนวนเต็ม ≥ 0 · ว่าง = 0" promptTitle="Quota" prompt="${KEEP}" sqref="${C.flatMap(runs).join(' ')}"><formula1>0</formula1></dataValidation></dataValidations>` : '';
    const at = new Date(meta.at), main = { name: 'Quota', rows: [h1, h2, ...body, tot], ht: [22, 48], cols: [10, 34, 16, 16, 12, ...pools.flatMap(() => [10, 10, 10]), 13, ...(two ? [28] : []), 38], out: [...Array(F).fill(0), ...pools.flatMap(p => inF(p) ? [1, 1, 1] : [0, 0, 0])], frz: [F, 2], act: C.length ? C[0].n + '3' : 'A3', sel: 1, filter: `A2:${cZ}${Math.max(2, L1)}`, merge: [`A1:${cB}1`, ...C.map(c => `${c.a}1:${c.n}1`), `${cT}1:${cZ}1`], cf, dv };
    const L = (a, b) => [{ v: a, s: 9 }, { v: b, s: 9 }], help = {
      name: 'คำอธิบาย', cols: [5, 110], rows: [[null, { v: 'Quota Template · จัดสรร ณ ' + meta.asOfText + (meta.kind ? ' · ' + meta.kind : ''), s: 10 }], [], [null, { v: 'วิธีใช้', s: 7 }],
        ...(meta.mon ? [L('1', KEEP + ' · ช่องสีเหลือง (Quota) มีเลขที่ระบบเกลี่ยใส่มาให้แล้ว'), L('2', 'Sales In = แผนของเดือน (หักที่ใช้ไปแล้ว) · Quota ที่ต่างจาก Sales In เป็นตัวหนาสีน้ำเงิน · ช่องที่แก้ต่างจากเลขที่ระบบเกลี่ย = แก้เอง ระบบจะไม่เกลี่ยทับ')] : [L('1', KEEP + ' · ช่องสีเหลือง (ใหม่) มีเลขปัจจุบันใส่มาให้แล้ว'), L('2', 'ใหม่ = Quota ที่ต้องการหลังอนุมัติ ไม่ใช่ +/− · ช่องที่ต่างจากปัจจุบันเป็นตัวหนาสีน้ำเงิน')]), L('3', 'ช่องสีเทา = รออนุมัติในรายการอื่น หรือช่องทางนี้ไม่ใช้กับ SKU นั้น แก้ไม่ได้'), L('4', 'บันทึกไฟล์ แล้วกลับมาที่ จัดสรร Quota ขั้น ' + (meta.mon ? '②' : '③') + ' เพื่ออัปโหลดไฟล์ที่แก้แล้ว · ห้ามย้ายคอลัมน์ และห้ามแก้ชีต _meta'), ...((folds || []).length ? [L('5', 'กดปุ่ม + / − เหนือหัวคอลัมน์ เพื่อย่อหรือกางร้านในกลุ่ม ' + folds.map(f => f.name).join(' และ '))] : []), [],
        [null, { v: 'ช่อง ตรวจเบื้องต้น เช็กได้ 2 อย่าง', s: 7 }], L('⚠', '{ช่องทาง} เกินส่งได้ n — ' + NEW(meta) + ' มากกว่าของที่ผ่านเกณฑ์อายุสินค้าของช่องทางนั้น'), L('⚠', 'รวมเกิน Balance n — Quota รวมทุกช่องทางมากกว่า Balance Stock รวม'), L('i', 'ส่งได้ = รอเกณฑ์ คือช่องทางที่ยังไม่ตั้งเกณฑ์อายุสินค้า ไม่นับเป็นคำเตือน'), L('i', 'เรื่องหลายช่องทางใช้ Lot เดียวกัน ระบบตรวจให้ตอนอัปโหลดเท่านั้น ไฟล์จึงอาจขึ้น ✓ แต่ระบบขึ้น ⚠ ได้'), [],
        [null, { v: 'ข้อมูลไฟล์', s: 7 }], [null, { v: meta.no + ' · จัดสรร ณ ' + meta.asOfText + ' · ดาวน์โหลดเมื่อ ' + at.toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' }) + ' · โดย ' + meta.by + ' · ' + TV, s: 9 }]] };
    const mt = { name: '_meta', hidden: true, rows: [['templateVersion', TV], ['จัดสรร ณ', meta.asOf], ['exportedAt', at.toISOString()], ['exportedBy', meta.by], ['pools', JSON.stringify(pools.map(p => [p.id, p.name]))], ['set', meta.set], ['setNo', meta.no], ['edit', String(meta.ed || 0)], [], ['SKU', 'ก้อน', 'ส่งได้', 'ปัจจุบัน', 'ใหม่ตอน Export']].map(r => r.map(v => ({ v }))) };
    for (const r of rows) for (const p of pools) if (!r.pools[p.id].na) mt.rows.push([{ v: String(r.sku) }, { v: p.id }, { v: r.pools[p.id].avail || 0 }, { v: r.pools[p.id].rem }, { v: r.pools[p.id].nw }]);
    return book([main, help, mt], `<definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">Quota!$A$2:$${cZ}$${Math.max(2, L1)}</definedName>`);
  }
  /** ตารางดูอย่างเดียว (ไม่มีชีต _meta จึงนำเข้ากลับไม่ได้) */
  const table = (title, head, rows, cols, sheet) => tables([{ title, head, rows, cols, sheet }]);
  /** หลายตารางใน 1 ไฟล์ = 1 ชีตต่อตาราง */
  function tables(list) {
    const sh = list.map(t => { const last = colName(t.head.length - 1), L = Math.max(2, t.rows.length + 2); return { name: t.sheet || 'ตาราง Quota', cols: t.cols, ht: [20, 36], frz: [2, 2], act: 'C3', filter: `A2:${last}${L}`, ref: `$A$2:$${last}$${L}`, rows: [[{ v: t.title, s: 9 }], t.head.map(v => ({ v, s: 1 })), ...t.rows.map(r => r.map((v, i) => v && typeof v === 'object' ? v : ({ v, s: i === 0 ? 2 : typeof v === 'number' ? 3 : 6 })))], merge: [`A1:${last}1`] }; }); sh[0].sel = 1;
    return book(sh, sh.map((s, i) => `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${s.name}'!${s.ref}</definedName>`).join(''));
  }
  /** อ่าน Template ที่กรอกแล้ว → {error} หรือ {asOf, pools, set, ed, rows:[{sku, name, vals:{ก้อน: ค่า ('' = ว่าง)}, was:{ก้อน: ใหม่ ตอน Export}, rem:{ก้อน: ปัจจุบัน ตอน Export}}]} · ไม่อ่าน Series */
  async function readTemplate(buf, fileName) {
    let b; try { b = await readXlsx(buf); } catch (e) { return { error: 'เปิดไฟล์ไม่ได้ ต้องเป็น .xlsx จาก Export Template' }; }
    if (!b.names.includes('_meta') || !b.names.includes('Quota')) return { error: 'ไฟล์นี้ไม่ใช่ Template ของหน้านี้ กรุณาดาวน์โหลดไฟล์ใหม่' };
    const mt = await b.rows('_meta'), get = k => { const r = mt.find(r => r && r[0] === k); return r ? String(r[1] ?? '') : ''; }, ver = get('templateVersion');
    if (/^quota-v[1-6]$/.test(ver)) return { error: 'ช่องทางเปลี่ยนแล้ว กรุณาดาวน์โหลดไฟล์ใหม่' };
    if (ver !== TV) return { error: 'ไฟล์เป็น Template รุ่น ' + (ver || 'ไม่ระบุ') + ' ใช้กับหน้านี้ไม่ได้ กรุณาดาวน์โหลดไฟล์ใหม่' };
    let pools; try { pools = JSON.parse(get('pools')); } catch (e) { return { error: 'ชีต _meta ถูกแก้ กรุณาดาวน์โหลดไฟล์ใหม่' }; }
    const rows = await b.rows('Quota'), hd = (rows[1] || []).map(x => String(x ?? '').trim()), col = { sku: hd.indexOf('SKU'), name: hd.indexOf('ชื่อสินค้า') }, miss = col.sku < 0 ? ['SKU'] : [], pc = pools.map(([id, name]) => { const i = Math.max(hd.indexOf(name + ' ใหม่'), hd.indexOf(name + ' Quota')); if (i < 0) miss.push(name + ' Quota'); return [id, i]; });
    if (miss.length) return { error: 'ไฟล์ขาดคอลัมน์: ' + miss.join(' · ') };
    const rem = {}, was = {}; let on = false; for (const r of mt) { if (!r) continue; if (r[0] === 'SKU') { on = true; continue; } if (on && r[0] != null) { const k = toCode(r[0]); (rem[k] ||= {})[r[1]] = Number(r[3]) || 0; (was[k] ||= {})[r[1]] = r[4] ?? 0; } }
    const out = []; for (let i = 2; i < rows.length; i++) { const r = rows[i]; if (!r) continue; const sku = toCode(r[col.sku]); if (!sku || sku === 'รวมทั้งหมด') continue; const vals = {}; for (const [id, j] of pc) vals[id] = r[j] != null && String(r[j]).trim() !== '' ? r[j] : ''; out.push({ sku, name: String(r[col.name] ?? ''), vals, was: was[sku] || {}, rem: rem[sku] || {} }); }
    return { file: fileName, asOf: get('จัดสรร ณ'), set: get('set'), ed: Number(get('edit')) || 0, pools: pools.map(p => p[0]), exportedBy: get('exportedBy'), rows: out };
  }
  /* ---------- แผนขาย (Sales Planning) ---------- */
  const PV = { in: 'plan-v2', out: 'out-v1' }, PH = ['ช่องทาง', 'SKU', 'Barcode', 'ชื่อสินค้า'], PN = { in: 'Sales In', out: 'Sales Out' }, TGT = 'เป้า Sales Out';
  /** Template แผน (meta.kind 'in') = ชีต Sales In + ชีต เป้า Sales Out (meta.out = แถวของร้านฝากขาย) หรือ Sales Out ขายจริง ('out') · 1 แถว = ช่องทาง · SKU + 12 เดือน + รวม · เพิ่มแถวเองได้ (จึงไม่ล็อกชีต) · เดือนที่แก้ไม่ได้ (lock) เป็นสีเทาและพิมพ์ทับไม่ได้ · เลขตอน Export อยู่ในชีตซ่อน _plan และ _plan_out · Sales Out ขายจริง: ช่องว่าง = ยังไม่กรอก ต่างจาก 0 */
  function planSheet(nm, rows, months, year, why, sel) {
    const N = rows.length, L1 = N + 1, F = PH.length, c0 = colName(F), c1 = colName(F + 11), cT = colName(F + 12), num = v => typeof v === 'number' ? v : 0;
    const body = rows.map((r, i) => [{ v: r.shop, s: 6 }, { v: r.sku, s: 2 }, { v: r.bc || '', s: 2 }, { v: r.name, s: 6 }, ...r.m.map((v, m) => ({ v, s: r.lock[m] ? 12 : 4 })), { f: `SUM(${c0}${i + 2}:${c1}${i + 2})`, v: r.m.reduce((a, v) => a + num(v), 0), s: 5 }]);
    const lk = [], fr = []; months.forEach((x, m) => { let a = 0, was = null; for (let i = 0; i <= N; i++) { const v = i < N ? !!rows[i].lock[m] : null; if (v !== was) { if (was !== null) (was ? lk : fr).push(`${colName(F + m)}${a + 2}:${colName(F + m)}${i + 1}`); a = i; was = v; } } });
    const dvs = [...(lk.length ? [`<dataValidation type="custom" allowBlank="0" showErrorMessage="1" errorTitle="แก้ไม่ได้" error="${why}" sqref="${lk.join(' ')}"><formula1>FALSE</formula1></dataValidation>`] : []), ...(fr.length ? [`<dataValidation type="whole" operator="greaterThanOrEqual" allowBlank="1" showErrorMessage="1" errorTitle="${nm}" error="ใส่จำนวนเต็ม ≥ 0" sqref="${fr.join(' ')}"><formula1>0</formula1></dataValidation>`] : [])];
    return { ref: `$A$1:$${cT}$${Math.max(1, L1)}`, name: nm, ...(sel ? { sel: 1 } : {}), frz: [F, 1], act: c0 + '2', dv: dvs.length ? `<dataValidations count="${dvs.length}">${dvs.join('')}</dataValidations>` : '', cols: [20, 12, 17, 34, ...months.map(() => 10), 12], ht: [32], filter: `A1:${cT}${Math.max(1, L1)}`, rows: [[...PH, ...months.map(m => m.text), 'รวม ' + year].map((v, i) => ({ v, s: 1 })), ...body] };
  }
  const planHid = (nm, head, rows) => ({ name: nm, hidden: true, rows: [...head, [...PH.slice(0, 2), 'ชื่อ']].map(r => r.map(v => ({ v }))).concat(rows.map(r => [r.shop, r.sku || '-', r.name, ...r.m].map(v => ({ v })))) });
  function planTemplate(rows, months, meta) {
    const kind = meta.kind === 'out' ? 'out' : 'in', nm = PN[kind], tg = kind === 'in' && meta.out && meta.out.length ? meta.out : null, L = (a, b) => [{ v: a, s: 9 }, { v: b, s: 9 }];
    const T = kind === 'in' ? [L('1', 'Sales In = แผนจำนวนชิ้นที่จะส่งออกไปร้าน · มีเลขแผนเดิมใส่มาให้แล้ว แก้เฉพาะช่องที่ต้องการเปลี่ยน · ว่าง = 0'), L('2', (meta.swap ? meta.swap + ' ย้ายระหว่างช่องทางหรือลดได้ แต่รวมทุกช่องทางของแต่ละ SKU ต่อเดือนห้ามเกินแผนเดิม · ' : '') + 'ช่องสีเทา = เดือนที่เริ่มแล้ว หรือรออนุมัติในรายการอื่น แก้แล้วระบบไม่รับ'), L('3', 'เพิ่ม SKU = เพิ่มแถวใหม่ท้ายตาราง ใส่ ช่องทาง · SKU ให้ครบ · สินค้าใหม่ที่ยังไม่มี SKU ใส่เฉพาะชื่อสินค้า'), ...(tg ? [L('4', 'ชีต ' + TGT + ' = เป้าขายหน้าร้านของร้านฝากขาย ไม่บังคับกรอก ไม่กระทบ Quota · แก้ได้ตั้งแต่เดือนถัดไป')] : []), L(tg ? '5' : '4', 'บันทึกไฟล์ แล้วกลับมาที่ Sales Planning > แก้แผน ขั้น ② เพื่ออัปโหลดไฟล์ที่แก้แล้ว · ห้ามแก้ชีต _plan' + (tg ? ' และ _plan_out' : ''))] : [L('1', 'Sales Out = จำนวนชิ้นที่ร้านฝากขายขายได้จริงในเดือนนั้น · ว่าง = ยังไม่กรอก ส่วน 0 = ขายไม่ได้เลย'), L('2', 'ช่องสีเทา = เดือนที่ยังมาไม่ถึง กรอกแล้วระบบไม่รับ'), L('3', 'เพิ่ม SKU = เพิ่มแถวใหม่ท้ายตาราง ใส่ ช่องทาง · SKU ให้ครบ'), L('4', 'บันทึกไฟล์ แล้วกลับมาที่ Sales Planning > กรอก Sales Out เพื่อนำเข้า · นำเข้าแล้วมีผลเลย · ห้ามแก้ชีต _plan')];
    const help = { name: 'คำอธิบาย', cols: [5, 110], rows: [[null, { v: 'Template ' + (tg ? 'แผนขาย' : nm) + ' ปี ' + meta.year, s: 10 }], [], ...T, [], [null, { v: (meta.no ? meta.no + ' · ' : '') + 'ดาวน์โหลดเมื่อ ' + new Date(meta.at).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' }) + ' · โดย ' + meta.by, s: 9 }]] };
    const shs = [planSheet(nm, rows, months, meta.year, kind === 'in' ? 'เดือนนี้เริ่มแล้ว หรือรออนุมัติในรายการอื่น' : 'เดือนนี้ยังมาไม่ถึง', 1), ...(tg ? [planSheet(TGT, tg, months, meta.year, 'เดือนนี้เริ่มแล้ว หรือรออนุมัติในรายการอื่น')] : [])], mt = planHid('_plan', [['templateVersion', PV[kind]], ['year', String(meta.year)], ['set', meta.set || ''], ['setNo', meta.no || ''], ['edit', String(meta.ed || 0)], []], rows);
    return book([...shs, help, mt, ...(tg ? [planHid('_plan_out', [], tg)] : [])], shs.map((x, i) => `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${x.name}'!${x.ref}</definedName>`).join(''));
  }
  const txt = v => String(v == null ? '' : v).trim(), low = v => txt(v).toLowerCase().replace(/\s+/g, ' ');
  async function readPlanTpl(b, file) {
    const mt = await b.rows('_plan'), get = k => { const r = mt.find(x => x && x[0] === k); return r ? txt(r[1]) : ''; }, ver = get('templateVersion'), kind = Object.keys(PV).find(k => PV[k] === ver), nm = PN[kind]; if (ver === 'plan-v1') return { error: 'ช่องทางเปลี่ยนแล้ว กรุณาดาวน์โหลดไฟล์ใหม่' }; if (!kind) return { error: 'ไฟล์เป็น Template รุ่นอื่น กรุณาดาวน์โหลดไฟล์ใหม่' }; if (!b.names.includes(nm)) return { error: 'ไม่พบชีต ' + nm + ' กรุณาดาวน์โหลดไฟล์ใหม่' };
    const nil = kind === 'out' ? null : 0, part = async (nm, mt, t) => {
    const rows = await b.rows(nm), hd = (rows[0] || []).map(txt), ix = [...PH, ...root.QRules.MON].map(h => hd.indexOf(h)), miss = [...PH, ...root.QRules.MON].filter((h, i) => ix[i] < 0 && h !== 'Barcode'); if (miss.length) return { error: (t === 'out' ? 'ชีต ' + nm : 'ไฟล์') + 'ขาดคอลัมน์: ' + miss.join(' · ') }; const key = (a, k, x) => [low(a), k && k !== '-' ? k : 'n:' + low(x)].join('|'), was = {};
    let on = false; for (const r of mt) { if (!r) continue; if (r[0] === PH[0]) { on = true; continue; } if (on && r[0] != null) was[key(r[0], toCode(r[1]), r[2])] = Array.from({ length: 12 }, (x, i) => r[3 + i] ?? nil); }
    const out = []; rows.forEach((r, i) => { if (!i || !r) return; const g = j => ix[j] < 0 ? '' : r[ix[j]], sku = toCode(g(1)), name = txt(g(3)), vals = Array.from({ length: 12 }, (x, m) => { const v = g(4 + m); return v == null || txt(v) === '' ? '' : v; }); if (!txt(g(0)) && !sku && !name) return; const w = was[key(g(0), sku, name)] || null; if (!w && vals.every(v => v === '')) return; out.push({ row: i + 1, ...(t ? { t } : {}), shop: txt(g(0)), sku, name, vals: w || nil === null ? vals : vals.map(v => v === '' ? 0 : v), was: w }); }); return { rows: out }; };
    const A = await part(nm, mt), O = !A.error && kind === 'in' && b.names.includes(TGT) ? await part(TGT, b.names.includes('_plan_out') ? await b.rows('_plan_out') : [], 'out') : { rows: [] }; if (A.error || O.error) return { error: A.error || O.error };
    return { kind: kind === 'out' ? 'out' : 'tpl', file, set: get('set'), ed: Number(get('edit')) || 0, year: Number(get('year')), rows: A.rows.concat(O.rows) };
  }
  /** ไฟล์ Sales Planning ของทีมขาย (t = 'in' | 'out' ตามท้ายชื่อชีต · '' = ไม่มีท้ายชื่อ ถือเป็น Sales In): ชีตต่อร้าน (แถว 3 คอลัมน์ A = TR Code · แถว 2 มีหัวกลุ่ม Quantity (piece)) · หยิบเฉพาะ 12 เดือนใต้ Quantity (piece) ไม่แตะ Promotion Price และ Amount (Baht) ที่ใช้หัวเดือนเดียวกัน · ไม่ใช้ชีต All Target */
  async function readTeam(b, file) {
    const map = {}, cm = b.names.find(x => low(x) === 'channel map'); if (cm) { const rows = await b.rows(cm), h = rows.findIndex(r => r && r.some(v => low(v) === 'sheet name')); if (h >= 0) { const a = rows[h].findIndex(v => low(v) === 'sheet name'), c = rows[h].findIndex(v => low(v) === 'channel'); if (c >= 0) for (const r of rows.slice(h + 1)) if (r && txt(r[a]) && txt(r[c])) map[low(r[a])] = txt(r[c]); } }
    const sheets = [], bad = [], years = {}; for (const nm of b.names) {
      if (low(nm) === 'all target') continue; const hd = await b.head(nm), r2 = hd[1] || [], r3 = hd[2] || []; if (low(r3[0]) !== 'tr code') continue; const c0 = r2.findIndex(v => low(v) === 'quantity (piece)'); if (c0 < 0) continue;
      const cols = []; for (let c = c0; c < r3.length && cols.length < 12; c++) { if (c > c0 && typeof r2[c] === 'string' && /[a-zก-๙]/i.test(r2[c])) break; const d = toDay(r3[c]); if (d == null) { if (cols.length) break; continue; } const s = root.QRules.iso(d); cols.push([c, +s.slice(5, 7) - 1, +s.slice(0, 4)]); } if (!cols.length) { bad.push({ sheet: nm, why: 'อ่านเดือนใต้ Quantity (piece) ไม่ได้' }); continue; }
      const sfx = /[\s_–-]+sales[\s_-]*(in|out)\s*$/i.exec(nm), t = sfx ? sfx[1].toLowerCase() : '', base = sfx ? nm.slice(0, sfx.index) : nm, plain = base.replace(/^\s*\d+\s*\.\s*/, '').trim(), shop = map[low(nm)] || map[low(base + ' - Sales Out')] || map[low(base)] || plain, y = cols[0][2]; if (cols.some(c => c[2] !== y)) { bad.push({ sheet: nm, why: 'เดือนใน 1 ชีตอยู่คนละปี' }); continue; }
      const rows = await b.rows(nm), nc = r3.findIndex(v => low(v) === 'product display name'), out = []; for (let i = 3; i < rows.length; i++) { const r = rows[i]; if (!r) continue; const code = toCode(r[0]), name = txt(r[nc < 0 ? 1 : nc]), m = Array(12).fill(null); for (const [c, mo] of cols) m[mo] = r[c] == null || txt(r[c]) === '' ? null : r[c]; if ((code || name) || m.some(v => v)) out.push({ r: i + 1, code, name, m }); } years[y] = (years[y] || 0) + 1; sheets.push({ sheet: nm, shop, t, year: y, rows: out });
    }
    if (!sheets.length) return { error: bad.length ? bad[0].sheet + ' · ' + bad[0].why : 'ไม่รู้จักไฟล์นี้ · ใช้ไฟล์จากปุ่ม ดาวน์โหลดไฟล์ หรือไฟล์ Sales Planning ของทีมขาย' }; const year = +Object.keys(years).sort((a, c) => years[c] - years[a])[0]; for (const s of sheets) if (s.year !== year) bad.push({ sheet: s.sheet, why: 'เป็นแผนปี ' + s.year }); return { kind: 'team', file, year, sheets: sheets.filter(s => s.year === year), bad };
  }
  /** เปิดไฟล์แผน ดูเองว่าเป็น Template ของระบบ หรือไฟล์ของทีมขาย → {kind, …} หรือ {error} */
  async function readPlan(buf, file) { let b; try { b = await readXlsx(buf); } catch (e) { return { error: 'เปิดไฟล์ไม่ได้ ต้องเป็น .xlsx' }; } if (b.names.includes('_plan')) return readPlanTpl(b, file); if (b.names.includes('_meta') && b.names.includes('Quota')) return { error: 'ไฟล์นี้เป็น Template ของ Quota ใช้ที่ จัดสรร Quota ขั้น ③' }; return readTeam(b, file); }
  function download(blob, name) { root.QXlsx.last = { blob, name }; if (root.QL_NO_DOWNLOAD) return; const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }

  root.QXlsx = { TV, colName, open, findTable, toDay, toQty, toCode, template, table, tables, readTemplate, planTemplate, readPlan, book, download, zip, unzip, readXlsx, last: null };
})(window);
