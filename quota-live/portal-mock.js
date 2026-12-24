/* portal-mock.js — Portal จำลองของโหมด mock (v1.11.30) · โหมด live ไม่ใช้ไฟล์นี้
   ส่ง Batch หน้าตาเหมือน View 3 ตัวที่ Dev ต้องทำใน Portal: Stock · Location · ยอดใช้ไป
   view = {batch_id, data_as_of (มิลลิวินาที), count: จำนวนแถวที่ Portal แจ้ง, cols:[ชื่อคอลัมน์], rows:[…]} */
(function (root) {
  'use strict';
  /* กรณีที่ลองได้จากเมนู ข้อมูลจำลอง */
  const CASES = [['ok', 'ปกติ'], ['none', 'ไม่มี Batch ใหม่'], ['down', 'ต่อไม่ได้'], ['col', 'คอลัมน์หาย'], ['short', 'Batch ไม่ครบ'], ['drop', 'ยอดลดผิดปกติ'], ['zone', 'Zone ใหม่ · ช่องทางใหม่']];
  const COLS = { stock: ['batch_id', 'data_as_of', 'item', 'name', 'location', 'zone', 'mfg', 'exp', 'qty'], zone: ['batch_id', 'data_as_of', 'location', 'zone', 'condition'], usage: ['batch_id', 'data_as_of', 'doc', 'line', 'date', 'type', 'ch', 'sku', 'qty', 'status', 'ref', 'partner_code', 'partner_name'] };
  const NEW = { zone: 'N01', ch: 'Night Market', sku: '92001', name: 'สินค้าใหม่ (ตัวอย่าง)' };
  /** o = {kind, kase, asOf, move: มีการเคลื่อนไหวจากรอบก่อนไหม, no: เลขรอบ, solo: ดึงเฉพาะยอดใช้ไป, day: วันนี้ (YYYY-MM-DD), stock:[{item, name, zone, mfg, exp, qty}], zones:[ชื่อ], usage:[บรรทัดที่ใช้อยู่], pick:[[sku, ช่องทาง TRCLOUD], …]} */
  function fetch(o) {
    if (o.kase === 'down') { const e = new Error('ต่อ Portal ไม่ได้'); e.down = true; throw e; }
    const id = { stock: 'WMS', zone: 'LOC', usage: 'TRC' }[o.kind] + '-' + new Date(o.asOf + 7 * 36e5).toISOString().replace(/[-:T]/g, '').slice(0, 14); let rows, cols = COLS[o.kind];
    if (o.kind === 'stock') {
      rows = o.stock.map((r, i) => ({ ...r, location: r.zone + '-01', qty: o.move && r.exp && (i + o.no) % 4 === 0 ? r.qty - Math.round(r.qty * .03) : r.qty }));
      if (o.kase === 'drop') for (const r of rows) r.qty = Math.round(r.qty * .4);
      if (o.kase === 'zone' && !rows.some(r => r.zone === NEW.zone)) { const t = rows.find(r => r.exp) || { item: '91001', mfg: null, exp: null }; rows.push({ ...t, location: NEW.zone + '-01', zone: null, qty: 240 }, { ...t, item: NEW.sku, name: NEW.name, location: NEW.zone + '-02', zone: null, qty: 60 }); }
      if (o.kase === 'col') cols = cols.filter(c => c !== 'exp');
    } else if (o.kind === 'zone') { rows = o.zones.map(z => ({ location: z + '-01', zone: z, condition: null })); if (o.kase === 'zone' && !o.zones.includes(NEW.zone)) rows.push({ location: NEW.zone + '-01', zone: NEW.zone, condition: null }); }
    else {
      rows = o.usage.map(({ pc, pn, ...l }) => ({ ...l, partner_code: pc || '', partner_name: pn || '' })); const add = (x, ch, sku, qty) => rows.push({ doc: 'IV' + o.day.slice(2, 7).replace('-', '') + 'P' + String(o.no).padStart(3, '0') + x, line: '1', date: o.day, type: 'IV', ch, sku, qty, status: 'สำเร็จ', ref: '' });
      if (o.kase === 'drop' && o.solo) rows = rows.slice(0, Math.ceil(rows.length * .4));   // ดึงเฉพาะยอดใช้ไป = ยอดใช้ไปเป็นตัวที่ผิดปกติ
      if (o.move) o.pick.slice(0, 2).forEach(([sku, ch], i) => add(i + 1, ch, sku, 5 + (o.no % 3) * 2)); if (o.kase === 'zone' && !rows.some(l => l.ch === NEW.ch)) { add(8, NEW.ch, (o.pick[0] || ['91001'])[0], 12); add(9, NEW.ch, (o.pick[1] || o.pick[0] || ['91001'])[0], 8); }
    }
    return { batch_id: id, data_as_of: o.asOf, count: rows.length + (o.kase === 'short' && o.kind === 'stock' ? Math.max(8, Math.round(rows.length * .4)) : 0), cols, rows };
  }
  root.QLPortal = { CASES, NEW, fetch };
})(window);
