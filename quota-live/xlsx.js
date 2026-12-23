/* xlsx.js — อ่าน / เขียน .xlsx และอ่าน .csv ในเบราว์เซอร์ ไม่พึ่งไลบรารีภายนอก (ย้ายมาจากหน้า Quota v1.11.21)
   + Template quota-v6 (จำนวนก้อนตามที่ผู้ใช้เห็น) */
(function (root) {
  'use strict';
  const MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', TV = 'quota-v6';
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
    return `${HEAD}<worksheet xmlns="${NS}" xmlns:r="${RNS}"><dimension ref="A1:${colName(W - 1)}${Math.max(1, o.rows.length)}"/><sheetViews><sheetView workbookViewId="0"${o.sel ? ' tabSelected="1"' : ''}>${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>` +
      (o.cols ? `<cols>${o.cols.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>` : '') + `<sheetData>${rows}</sheetData>` + (o.prot ? '<sheetProtection sheet="1" objects="1" scenarios="1" formatColumns="0" formatRows="0" autoFilter="0"/>' : '') + (o.filter ? `<autoFilter ref="${o.filter}"/>` : '') +
      (o.merge && o.merge.length ? `<mergeCells count="${o.merge.length}">${o.merge.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : '') + (o.cf || '') + (o.dv || '') + '<pageMargins left="0.5" right="0.5" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>';
  }
  const fill = c => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`, side = n => `<${n} style="thin"><color rgb="FFD1D5DB"/></${n}>`;
  /* s: 1 หัวตาราง · 2 รหัส (ข้อความ) · 3 ตัวเลข · 4 ช่องกรอก (เหลือง ไม่ล็อก) · 12 ช่องที่รออนุมัติในชุดอื่น (เทา ล็อก) · 5 ตัวเลขหนา · 6 ข้อความ · 7 หัวรวม · 8 ตัวเลขรวม · 9 คำอธิบาย · 10 หัวเรื่อง · 11 ตัวเลขสีเขียวอ่อน (ส่งได้) */
  const STYLES = `${HEAD}<styleSheet xmlns="${NS}"><fonts count="3"><font><sz val="11"/><name val="Tahoma"/><family val="2"/></font><font><b/><sz val="11"/><name val="Tahoma"/><family val="2"/></font><font><b/><sz val="13"/><name val="Tahoma"/><family val="2"/></font></fonts><fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fill('FFF2CC')}${fill('E8EBF0')}${fill('F3F4F6')}${fill('EDF7F1')}${fill('D9DDE3')}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${side('left')}${side('right')}${side('top')}${side('bottom')}<diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="13">` +
    [[0, 0, 0, 0], [0, 1, 3, 1, '<alignment horizontal="center" vertical="center" wrapText="1"/>'], [49, 0, 0, 1], [3, 0, 0, 1], [3, 0, 2, 1, '<protection locked="0"/>'], [3, 1, 0, 1], [0, 0, 0, 1], [0, 1, 4, 1], [3, 1, 4, 1], [0, 0, 0, 0, '<alignment vertical="top" wrapText="1"/>'], [0, 2, 0, 0], [3, 0, 5, 1], [3, 0, 6, 1]].map(x => `<xf numFmtId="${x[0]}" fontId="${x[1]}" fillId="${x[2]}" borderId="${x[3]}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"${x[4] ? (x[4].includes('protection') ? ' applyProtection="1"' : ' applyAlignment="1"') + `>${x[4]}</xf>` : '/>'}`).join('') +
    `</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="4">${[['9C0006', 'FFE1E1'], ['9A3412', 'FFEDD5'], ['166534', 'DCFCE7']].map(x => `<dxf><font><color rgb="FF${x[0]}"/></font><fill><patternFill><bgColor rgb="FF${x[1]}"/></patternFill></fill></dxf>`).join('')}<dxf><font><b/><color rgb="FF1D4ED8"/></font></dxf></dxfs><tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/></styleSheet>`;
  /** sheets = [{name, hidden?, …sheetXml options}] */
  async function book(sheets, defined) {
    return zip([{ name: '[Content_Types].xml', data: `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>` },
      { name: '_rels/.rels', data: `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RNS}/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
      { name: 'xl/workbook.xml', data: `${HEAD}<workbook xmlns="${NS}" xmlns:r="${RNS}"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="28800" windowHeight="15000" activeTab="0"/></bookViews><sheets>${sheets.map((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i + 1}"${s.hidden ? ' state="hidden"' : ''} r:id="rId${i + 1}"/>`).join('')}</sheets>${defined ? `<definedNames>${defined}</definedNames>` : ''}<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>` },
      { name: 'xl/_rels/workbook.xml.rels', data: `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${RNS}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${RNS}/styles" Target="styles.xml"/></Relationships>` },
      { name: 'xl/styles.xml', data: STYLES }, ...sheets.map((s, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, data: sheetXml(s) }))]);
  }

  /* ---------- Template quota-v6 ---------- */
  const KEEP = 'แก้เฉพาะช่องที่ต้องการเปลี่ยน · ว่าง = 0';
  /** rows = [{sku, name, series, bal, pools:{id:{avail, rem: ปัจจุบัน, nw: ใหม่, busy: เลขชุดที่รออนุมัติ}}}] · pools = ก้อนที่ผู้ใช้เห็น เรียงลำดับ · meta = {set, no, asOf, asOfText, ed, by, at} */
  function template(rows, pools, meta) {
    const N = rows.length, L1 = N + 2, F = 4, k = pools.length, cT = colName(F + k * 3), cW = colName(F + 1 + k * 3), C = pools.map((p, i) => ({ p, a: colName(F + i * 3), r: colName(F + 1 + i * 3), n: colName(F + 2 + i * 3) })), Q = root.QRules;
    /* สูตร: ช่องว่างคิดเป็น 0 เอง (Excel นับช่องว่างเป็น 0) · ต่อข้อความแทนการเขียนสูตรซ้ำ ให้ยาวไม่เกิน 8,192 ตัวอักษรแม้มี 15 ก้อน */
    const fTot = R => `SUM(${C.map(c => c.n + R).join(',')})`;
    const fChk = R => {
      const ns = C.map(c => c.n + R).join(','), bad = C.map(c => `IF(${c.n}${R}="","",IF(ISNUMBER(${c.n}${R}),IF(${c.n}${R}<>INT(${c.n}${R}),"❌ ${c.p.name} ไม่ใช่ตัวเลข ",IF(AND(${c.n}${R}<0,${c.n}${R}<>${c.r}${R}),"❌ ${c.p.name} ติดลบ ","")),"❌ ${c.p.name} ไม่ใช่ตัวเลข "))`).join('&');
      const isBad = `IF(COUNTA(${ns})<>COUNT(${ns}),TRUE,OR(${C.map(c => `AND(${c.n}${R}<0,${c.n}${R}<>${c.r}${R}),${c.n}${R}<>INT(${c.n}${R})`).join(',')}))`, same = `AND(${C.map(c => `${c.n}${R}=${c.r}${R}`).join(',')})`, over = C.map(c => `IF(${c.n}${R}>${c.a}${R},"⚠ ${c.p.name} เกินส่งได้ "&TEXT(${c.n}${R}-${c.a}${R},"#,##0")&" ","")`).join('&'), isOver = `OR(${C.map(c => `${c.n}${R}>${c.a}${R}`).join(',')})`;
      return `TRIM(${bad}&IF(${isBad},"",IF(${same},"— ไม่เปลี่ยน",${over}&IF(${isOver},"",IF(${cT}${R}>D${R},"⚠ รวมเกิน Balance "&TEXT(${cT}${R}-D${R},"#,##0"),"✓ ผ่านเบื้องต้น")))))`;
    };
    const calc = r => {   // ค่าที่ Excel จะคำนวณได้ (ให้โปรแกรมที่ไม่คำนวณสูตรเห็นเหมือนกัน)
      const bad = [], over = []; let tot = 0, same = true; for (const p of pools) { const x = r.pools[p.id], u = Q.useVal(x.nw); if (u !== x.rem) same = false; if (Number.isNaN(u)) { bad.push(`❌ ${p.name} ไม่ใช่ตัวเลข`); continue; } tot += u; if (u < 0 && u !== x.rem) bad.push(`❌ ${p.name} ติดลบ`); if (u > (x.avail || 0)) over.push(`⚠ ${p.name} เกินส่งได้ ${Q.fmt(u - (x.avail || 0))}`); }
      return { tot, chk: bad.length ? bad.join(' ') : same ? '— ไม่เปลี่ยน' : over.length ? over.join(' ') : tot > r.bal ? `⚠ รวมเกิน Balance ${Q.fmt(tot - r.bal)}` : '✓ ผ่านเบื้องต้น' };
    };
    const h1 = [{ v: 'สินค้า', s: 1 }, { s: 1 }, { s: 1 }, { s: 1 }, ...C.flatMap(c => [{ v: (c.p.group ? c.p.group + ' · ' : '') + c.p.name + (c.p.lock ? ' 🔒' : ''), s: 1 }, { s: 1 }, { s: 1 }]), { v: 'ผลรวม · ตรวจ', s: 1 }, { s: 1 }];
    const h2 = ['SKU', 'ชื่อสินค้า', 'Series', 'Balance Stock รวม', ...pools.flatMap(p => [p.name + ' ส่งได้', p.name + ' ปัจจุบัน', p.name + ' ใหม่']), 'Quota ใหม่รวม', 'ตรวจเบื้องต้น'].map(v => ({ v, s: 1 }));
    const body = rows.map((r, i) => { const x = calc(r); return [{ v: String(r.sku), s: 2 }, { v: r.name || '', s: 6 }, { v: r.series || '', s: 6 }, { v: r.bal, s: 3 }, ...pools.flatMap(p => { const c = r.pools[p.id]; return [{ v: c.avail || 0, s: 11 }, { v: c.rem, s: 3 }, { v: c.nw, s: c.busy ? 12 : 4 }]; }), { f: fTot(i + 3), v: x.tot, s: 5 }, { f: fChk(i + 3), v: x.chk, s: 6 }]; });
    const sum = (c, f) => ({ f: `SUM(${c}3:${c}${L1})`, v: rows.reduce((a, r) => a + f(r), 0), s: 8 }), num = v => { const x = Q.useVal(v); return Number.isNaN(x) ? 0 : x; };
    const tot = [{ v: 'รวมทั้งหมด', s: 7 }, { v: N + ' SKU', s: 7 }, { v: '', s: 7 }, sum('D', r => r.bal || 0), ...C.flatMap(c => [{ v: '', s: 7 }, sum(c.r, r => r.pools[c.p.id].rem || 0), sum(c.n, r => num(r.pools[c.p.id].nw))]), sum(cT, r => calc(r).tot), { v: '', s: 7 }];
    const end = Math.max(3, L1), cf = `<conditionalFormatting sqref="${cW}3:${cW}${end}">${['❌', '⚠', '✓'].map((t, i) => `<cfRule type="beginsWith" dxfId="${i}" priority="${1 + i}" operator="beginsWith" text="${t}"><formula>LEFT(${cW}3,1)="${t}"</formula></cfRule>`).join('')}</conditionalFormatting>` + C.map((c, i) => `<conditionalFormatting sqref="${c.n}3:${c.n}${end}"><cfRule type="expression" dxfId="3" priority="${4 + i}"><formula>${c.n}3&lt;&gt;${c.r}3</formula></cfRule></conditionalFormatting>`).join('');
    const dv = N ? `<dataValidations count="1"><dataValidation type="whole" operator="greaterThanOrEqual" allowBlank="1" showInputMessage="1" showErrorMessage="1" errorTitle="Quota ใหม่" error="ใส่จำนวนเต็ม ≥ 0 · ว่าง = 0" promptTitle="Quota ใหม่" prompt="${KEEP}" sqref="${C.map(c => `${c.n}3:${c.n}${L1}`).join(' ')}"><formula1>0</formula1></dataValidation></dataValidations>` : '';
    const at = new Date(meta.at), main = { name: 'Quota', rows: [h1, h2, ...body, tot], ht: [22, 48], cols: [10, 34, 16, 12, ...pools.flatMap(() => [10, 10, 10]), 13, 38], frz: [F, 2], act: C.length ? C[0].n + '3' : 'A3', sel: 1, prot: 1, filter: `A2:${cW}${Math.max(2, L1)}`, merge: ['A1:D1', ...C.map(c => `${c.a}1:${c.n}1`), `${cT}1:${cW}1`], cf, dv };
    const L = (a, b) => [{ v: a, s: 9 }, { v: b, s: 9 }], help = {
      name: 'คำอธิบาย', cols: [5, 110], rows: [[null, { v: 'Quota Template · จัดสรร ณ ' + meta.asOfText, s: 10 }], [], [null, { v: 'วิธีใช้', s: 7 }],
        L('1', KEEP + ' · ช่องสีเหลือง (ใหม่) มีเลขปัจจุบันใส่มาให้แล้ว'), L('2', 'ใหม่ = Quota ที่ต้องการหลังอนุมัติ ไม่ใช่ +/− · ช่องที่ต่างจากปัจจุบันเป็นตัวหนาสีน้ำเงิน'), L('3', 'ช่องสีเทา = รออนุมัติในชุดอื่น แก้ไม่ได้'), L('4', 'บันทึกไฟล์ แล้วกลับมาที่ จัดสรร Quota ขั้น ③ เพื่อ Import กลับ · ห้ามย้ายคอลัมน์ และห้ามแก้ชีต _meta'), [],
        [null, { v: 'ช่อง ตรวจเบื้องต้น เช็กได้ 2 อย่าง', s: 7 }], L('⚠', '{ก้อน} เกินส่งได้ n — ใหม่ มากกว่าของที่อายุผ่านเกณฑ์ของก้อนนั้น'), L('⚠', 'รวมเกิน Balance n — Quota ใหม่รวมทุกก้อนมากกว่า Balance Stock รวม'), L('i', 'เรื่องหลายก้อนใช้ Lot เดียวกัน ระบบตรวจให้ตอน Import เท่านั้น ไฟล์จึงอาจขึ้น ✓ แต่ระบบขึ้น ⚠ ได้'), [],
        [null, { v: 'ข้อมูลไฟล์', s: 7 }], [null, { v: meta.no + ' · จัดสรร ณ ' + meta.asOfText + ' · Export ' + at.toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' }) + ' · โดย ' + meta.by + ' · ' + TV, s: 9 }]] };
    const mt = { name: '_meta', hidden: true, rows: [['templateVersion', TV], ['จัดสรร ณ', meta.asOf], ['exportedAt', at.toISOString()], ['exportedBy', meta.by], ['pools', JSON.stringify(pools.map(p => [p.id, p.name]))], ['set', meta.set], ['setNo', meta.no], ['edit', String(meta.ed || 0)], [], ['SKU', 'ก้อน', 'ส่งได้', 'ปัจจุบัน', 'ใหม่ตอน Export']].map(r => r.map(v => ({ v }))) };
    for (const r of rows) for (const p of pools) mt.rows.push([{ v: String(r.sku) }, { v: p.id }, { v: r.pools[p.id].avail || 0 }, { v: r.pools[p.id].rem }, { v: r.pools[p.id].nw }]);
    return book([main, help, mt], `<definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">Quota!$A$2:$${cW}$${Math.max(2, L1)}</definedName>`);
  }
  /** ตารางดูอย่างเดียว (ไม่มีชีต _meta จึงนำเข้ากลับไม่ได้) */
  function table(title, head, rows, cols) {
    const last = colName(head.length - 1), L = rows.length + 2;
    return book([{ name: 'ตาราง Quota', sel: 1, cols, ht: [20, 36], frz: [2, 2], act: 'C3', filter: `A2:${last}${Math.max(2, L)}`, rows: [[{ v: title, s: 9 }], head.map(v => ({ v, s: 1 })), ...rows.map(r => r.map((v, i) => ({ v, s: i === 0 ? 2 : typeof v === 'number' ? 3 : 6 })))], merge: [`A1:${last}1`] }], `<definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'ตาราง Quota'!$A$2:$${last}$${Math.max(2, L)}</definedName>`);
  }
  /** อ่าน Template ที่กรอกแล้ว → {error} หรือ {asOf, pools, set, ed, rows:[{sku, name, vals:{ก้อน: ค่า ('' = ว่าง)}, was:{ก้อน: ใหม่ ตอน Export}, rem:{ก้อน: ปัจจุบัน ตอน Export}}]} · ไม่อ่าน Series */
  async function readTemplate(buf, fileName) {
    let b; try { b = await readXlsx(buf); } catch (e) { return { error: 'เปิดไฟล์ไม่ได้ ต้องเป็น .xlsx จาก Export Template' }; }
    if (!b.names.includes('_meta') || !b.names.includes('Quota')) return { error: 'ไฟล์นี้ไม่ใช่ Template ของหน้านี้ กรุณา Export ใหม่' };
    const mt = await b.rows('_meta'), get = k => { const r = mt.find(r => r && r[0] === k); return r ? String(r[1] ?? '') : ''; }, ver = get('templateVersion');
    if (/^quota-v[1-5]$/.test(ver)) return { error: 'ไฟล์นี้ Export จากหน้ารุ่นก่อน กรุณา Export ใหม่' };
    if (ver !== TV) return { error: 'ไฟล์เป็น Template รุ่น ' + (ver || 'ไม่ระบุ') + ' ใช้กับหน้านี้ไม่ได้ กรุณา Export ใหม่' };
    let pools; try { pools = JSON.parse(get('pools')); } catch (e) { return { error: 'ชีต _meta ถูกแก้ กรุณา Export ใหม่' }; }
    const rows = await b.rows('Quota'), hd = (rows[1] || []).map(x => String(x ?? '').trim()), col = { sku: hd.indexOf('SKU'), name: hd.indexOf('ชื่อสินค้า') }, miss = col.sku < 0 ? ['SKU'] : [], pc = pools.map(([id, name]) => { const i = hd.indexOf(name + ' ใหม่'); if (i < 0) miss.push(name + ' ใหม่'); return [id, i]; });
    if (miss.length) return { error: 'ไฟล์ขาดคอลัมน์: ' + miss.join(' · ') };
    const rem = {}, was = {}; let on = false; for (const r of mt) { if (!r) continue; if (r[0] === 'SKU') { on = true; continue; } if (on && r[0] != null) { const k = toCode(r[0]); (rem[k] ||= {})[r[1]] = Number(r[3]) || 0; (was[k] ||= {})[r[1]] = r[4] ?? 0; } }
    const out = []; for (let i = 2; i < rows.length; i++) { const r = rows[i]; if (!r) continue; const sku = toCode(r[col.sku]); if (!sku || sku === 'รวมทั้งหมด') continue; const vals = {}; for (const [id, j] of pc) vals[id] = r[j] != null && String(r[j]).trim() !== '' ? r[j] : ''; out.push({ sku, name: String(r[col.name] ?? ''), vals, was: was[sku] || {}, rem: rem[sku] || {} }); }
    return { file: fileName, asOf: get('จัดสรร ณ'), set: get('set'), ed: Number(get('edit')) || 0, pools: pools.map(p => p[0]), exportedBy: get('exportedBy'), rows: out };
  }
  function download(blob, name) { root.QXlsx.last = { blob, name }; if (root.QL_NO_DOWNLOAD) return; const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }

  root.QXlsx = { TV, colName, open, findTable, toDay, toQty, toCode, template, table, readTemplate, download, zip, unzip, readXlsx, last: null };
})(window);
