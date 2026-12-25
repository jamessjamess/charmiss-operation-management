/* portal-mock.js — Portal จำลองของโหมด mock (v1.11.36) · โหมด live ไม่ใช้ไฟล์นี้
   ส่ง Batch หน้าตาเหมือน View 5 ตัวที่ Dev ต้องทำใน Portal: Stock · Location · ยอดใช้ไป · Product (รายการสินค้าใน TRCLOUD) · Partner (คู่ค้าใน TRCLOUD)
   view = {batch_id, data_as_of (มิลลิวินาที), count: จำนวนแถวที่ Portal แจ้ง, cols:[ชื่อคอลัมน์], rows:[…]} */
(function (root) {
  'use strict';
  /* กรณีที่ลองได้จากเมนู ข้อมูลจำลอง */
  const CASES = [['ok', 'ปกติ'], ['none', 'ไม่มี Batch ใหม่'], ['down', 'ต่อไม่ได้'], ['col', 'คอลัมน์หาย'], ['short', 'Batch ไม่ครบ'], ['drop', 'ยอดลดผิดปกติ'], ['zone', 'Zone ใหม่ · ช่องทางใหม่'], ['prod', 'มีสินค้าใหม่ 2 SKU'], ['pdown', 'รายการสินค้าต่อไม่ได้'], ['part', 'มีคู่ค้าใหม่ 2 ราย'], ['cdown', 'รายชื่อคู่ค้าต่อไม่ได้']];
  const COLS = { stock: ['batch_id', 'data_as_of', 'item', 'name', 'location', 'zone', 'mfg', 'exp', 'qty'], zone: ['batch_id', 'data_as_of', 'location', 'zone', 'condition'], usage: ['batch_id', 'data_as_of', 'doc', 'line', 'date', 'type', 'ch', 'sku', 'qty', 'status', 'ref', 'partner_code', 'partner_name'], product: ['batch_id', 'data_as_of', 'sku', 'name', 'barcode'], partner: ['batch_id', 'data_as_of', 'contact_id', 'name', 'organization', 'contact_type', 'department'] };
  const NEW = { zone: 'N01', ch: 'Night Market', sku: '92001', name: 'สินค้าใหม่ (ตัวอย่าง)', prods: [['91041', 'สินค้าตัวอย่าง Lip Tint 07', ''], ['91042', 'สินค้าตัวอย่าง Cushion 07', '2000000091042']], ren: ['91005', ' สูตรใหม่'] };
  /* คู่ค้าตัวอย่าง ชื่อสมมติทั้งหมด · [ID, ชื่อ, บริษัท, Type เดิม, แผนก] · ค่า normal / supplier = ไฟล์ Export · ลูกค้า / ผู้ขาย = หน้าจอ TRCLOUD */
  const EB = 'บริษัท อีบีตัวอย่าง จำกัด (มหาชน) (', WT = 'บริษัท ดับเบิลยูตัวอย่าง จำกัด', BT = 'บริษัท บีทีตัวอย่าง จำกัด', HX = 'บริษัท ห้างตัวอย่าง จำกัด ', con = a => a.map(x => ({ contact_id: x[0], name: x[1], organization: x[2], contact_type: x[3], department: x[4] || '' }));
  const PARTNERS = con([['9899', 'EVEANDBOY_90104 สาขาตัวอย่าง บางแค', EB + '90104)', 'Modern Trade - Specialty Store'], ['9898', 'EVEANDBOY_90078 Lotus สาขาตัวอย่าง', EB + '90078)', 'Modern Trade - Specialty Store'], ['9897', 'WATSONS (สาขาตัวอย่าง บิ๊กซี 1)_90163', WT, 'Modern Trade - Health & Beauty'], ['9896', 'WATSONS (สาขาตัวอย่าง 2)_90897', WT, 'Modern Trade - Health & Beauty'],
    ...['ภูเก็ต', 'ขอนแก่น', 'ลาดพร้าว', 'หาดใหญ่'].map((b, i) => [String(9895 - i), 'ห้างตัวอย่าง สาขา' + b, HX + 'สาขา' + b, 'Modern Trade - Specialty Store']), ['9891', 'ร้านตัวอย่าง บิวตี้ออนไลน์', 'บริษัท ร้านตัวอย่าง จำกัด', 'Ecommerce - Etrailers'], ['9890', 'BEAUTRIUM_ST901', BT, 'Modern Trade - Specialty Store'], ['9889', 'BEAUTRIUM_DC902', BT, 'ผู้ขาย'], ['9888', 'Konvy (ส่งของ)', 'บริษัท เควีตัวอย่าง จำกัด', 'Ecommerce - Etrailers'],
    ['9887', 'ร้านทดลอง คอสเมติก', 'หจก. ร้านทดลอง คอสเมติก', 'Traditional Trade - Local Beauty Store', 'TRADITIONALTRADE'], ['9886', 'ไลฟ์ตัวอย่าง', 'หจก. ไลฟ์ตัวอย่าง', 'Traditional Trade - Live Streamer'], ['9885', 'ทดลอง บิวตี้ มาร์ท', '', 'normal', 'TRADITIONALTRADE'], ['9884', '7 Eleven', 'บริษัท ซีพีตัวอย่าง จำกัด', 'Modern Trade - CVS'], ['9883', 'CJ Express', 'บริษัท ซีเจตัวอย่าง จำกัด', 'ลูกค้า'], ['9882', 'Sample Trading Ltd.', 'Sample Trading Co., Ltd.', 'Export', 'Export'],
    ['9880', 'ลูกค้าสมมติ 1', '', 'normal', 'ECOM'], ['9879', 'ลูกค้าสมมติ 2', '', 'normal', 'ECOM'], ['9878', 'ลูกค้าสมมติ 3', '', 'ลูกค้า', 'Website'], ['9877', 'ลูกค้าสมมติ 4', '', 'normal', 'Website'], ['9876', 'บริษัท จัดงานตัวอย่าง จำกัด', '', 'supplier'], ['9875', 'บริษัท ขนส่งตัวอย่าง จำกัด', '', 'ผู้ขาย']]), NEWP = con([['9901', 'EVEANDBOY_90201 สาขาตัวอย่าง ใหม่', EB + '90201)', 'Modern Trade - Specialty Store'], ['9902', 'ร้านใหม่ตัวอย่าง', 'บริษัท ร้านใหม่ตัวอย่าง จำกัด', 'Modern Trade - Department Store']]);
  /** o = {kind, kase, asOf, move: มีการเคลื่อนไหวจากรอบก่อนไหม, no: เลขรอบ, solo: ดึงเฉพาะยอดใช้ไป, day: วันนี้ (YYYY-MM-DD), stock:[{item, name, zone, mfg, exp, qty}], zones:[ชื่อ], usage:[บรรทัดที่ใช้อยู่], products:[{sku, name, barcode}] ที่มีใน TRCLOUD, partners:[คู่ค้าที่มีอยู่ (ว่าง = ใช้รายชื่อตัวอย่าง)], pick:[[sku, ช่องทาง TRCLOUD], …]} */
  function fetch(o) {
    if (o.kase === 'down' || (o.kase === 'pdown' && o.kind === 'product') || (o.kase === 'cdown' && o.kind === 'partner')) { const e = new Error('ต่อ Portal ไม่ได้'); e.down = true; throw e; }
    const id = { stock: 'WMS', zone: 'LOC', usage: 'TRC', product: 'PRD', partner: 'CON' }[o.kind] + '-' + new Date(o.asOf + 7 * 36e5).toISOString().replace(/[-:T]/g, '').slice(0, 14); let rows, cols = COLS[o.kind];
    if (o.kind === 'stock') {
      rows = o.stock.map((r, i) => ({ ...r, location: r.zone + '-01', qty: o.move && r.exp && (i + o.no) % 4 === 0 ? r.qty - Math.round(r.qty * .03) : r.qty }));
      if (o.kase === 'drop') for (const r of rows) r.qty = Math.round(r.qty * .4);
      if (o.kase === 'zone' && !rows.some(r => r.zone === NEW.zone)) { const t = rows.find(r => r.exp) || { item: '91001', mfg: null, exp: null }; rows.push({ ...t, location: NEW.zone + '-01', zone: null, qty: 240 }, { ...t, item: NEW.sku, name: NEW.name, location: NEW.zone + '-02', zone: null, qty: 60 }); }
      if (o.kase === 'col') cols = cols.filter(c => c !== 'exp');
    } else if (o.kind === 'product') {   // สินค้าใหม่ 2 SKU (ยังไม่มี Stock) + เปลี่ยนชื่อ SKU เดิม 1 รายการ
      rows = o.products.map(p => ({ ...p })); if (o.kase === 'prod') { for (const [sku, name, barcode] of NEW.prods) if (!rows.some(r => r.sku === sku)) rows.push({ sku, name, barcode }); const r = rows.find(x => x.sku === NEW.ren[0]); if (r && !r.name.endsWith(NEW.ren[1])) r.name += NEW.ren[1]; }
    } else if (o.kind === 'partner') { rows = (o.partners.length ? o.partners : PARTNERS).map(p => ({ ...p })); if (o.kase === 'part') for (const p of NEWP) if (!rows.some(r => r.contact_id === p.contact_id)) rows.push({ ...p });
    } else if (o.kind === 'zone') { rows = o.zones.map(z => ({ location: z + '-01', zone: z, condition: null })); if (o.kase === 'zone' && !o.zones.includes(NEW.zone)) rows.push({ location: NEW.zone + '-01', zone: NEW.zone, condition: null }); }
    else {
      rows = o.usage.map(({ pc, pn, ...l }) => ({ ...l, partner_code: pc || '', partner_name: pn || '' })); const add = (x, ch, sku, qty) => rows.push({ doc: 'IV' + o.day.slice(2, 7).replace('-', '') + 'P' + String(o.no).padStart(3, '0') + x, line: '1', date: o.day, type: 'IV', ch, sku, qty, status: 'สำเร็จ', ref: '' });
      if (o.kase === 'drop' && o.solo) rows = rows.slice(0, Math.ceil(rows.length * .4));   // ดึงเฉพาะยอดใช้ไป = ยอดใช้ไปเป็นตัวที่ผิดปกติ
      if (o.move) o.pick.slice(0, 2).forEach(([sku, ch], i) => add(i + 1, ch, sku, 5 + (o.no % 3) * 2)); if (o.kase === 'zone' && !rows.some(l => l.ch === NEW.ch)) { add(8, NEW.ch, (o.pick[0] || ['91001'])[0], 12); add(9, NEW.ch, (o.pick[1] || o.pick[0] || ['91001'])[0], 8); }
    }
    return { batch_id: id, data_as_of: o.asOf, count: rows.length + (o.kase === 'short' && o.kind === 'stock' ? Math.max(8, Math.round(rows.length * .4)) : 0), cols, rows };
  }
  root.QLPortal = { CASES, NEW, PARTNERS, NEWP, fetch };
})(window);
