/* ql-tests12.js — ข้อเทสต์ ql12 (CR v1.11.32 ข้อมูลลูกค้าและช่องทาง) · ql12a = ดู → แก้ไข · อัปเกรดจาก v1.11.31 · 2 สาขา (1 2 3) · ql12b = จัดกลุ่มอัตโนมัติ (4 5 6 7 · ปิดอยู่ใน Phase 1 เปิด cfg.autoGroup ก่อนทดสอบ) · ql12c = เอกสารที่พัก · ลูกค้าทั่วไป ECOM · Type (8 9 10) · ql12d = Export / นำเข้า 1,200 ราย · D8 ไม่ผ่าน (11 12)
   ข้อมูลใน old-v9.json และคู่ค้าที่ใช้ทดสอบเป็นข้อมูลสมมติทั้งหมด */
(() => {
  'use strict';
  const _ = QLT._, { $, $$, W, S, T, act, user, err, eq, boot, until, at, onData, openPage, book, put, kv } = _, DAY = '2026-12-24';
  /** รายชื่อคู่ค้าตามที่ Role นี้เห็น · of(ชื่อกลุ่ม) · at(ID) = ชื่อกลุ่มของคู่ค้า ('' = รอจัดกลุ่ม) */
  const parts = async () => { const g = await _.partsAll(), r = id => g.rows.find(x => x.id === id), by = id => g.groups.find(x => x.id === id); return Object.assign(g, { r, of: n => g.groups.find(x => x.name === n), at: id => { const x = r(id); return x ? (by(x.g) || { name: '' }).name : null; } }); };
  const code = async p => { const e = await err(p); return e ? e.status + ' ' + (e.code || '') : 'ok'; }, move = (ids, name) => parts().then(g => api.put('/partners', { rows: ids.map(id => ({ id, g: g.of(name).id })) }));
  /** ใช้ไปและคงเหลือทุกช่องของทุก SKU · diff = ยอดใช้ไปที่เพิ่มต่อช่องทาง (คงเหลือต้องลดเท่ากัน ไม่งั้นติดเครื่องหมาย !) */
  const cells = async () => { const o = {}; for (const r of (await api.get('/quota')).rows) for (const p in r.pools) if (r.pools[p] && !r.pools[p].na) o[p + '|' + r.sku] = [r.pools[p].used, r.pools[p].rem]; return o; };
  const diff = (a, b) => { const o = {}; for (const k in b) if (!eq(a[k], b[k])) { const p = k.split('|')[0], u = b[k][0] - a[k][0]; o[p] = (o[p] || 0) + u; if (b[k][1] - a[k][1] !== -u) o[p + '!'] = 1; } return o; };
  /** เอกสารเข้าระบบ 1 ชุด: [เลข, ช่องทาง, SKU, จำนวน, ID คู่ค้า, ชื่อคู่ค้า, ประเภท] */
  const docs = async l => { const s = await api.post('/imports/usage', { file: 'docs.csv', rows: l.map(([doc, ch, sku, qty, pc, pn, type]) => ({ doc, date: DAY, type: type || 'IV', ch, sku, qty, status: 'สำเร็จ', pc, pn })) }); await api.post(`/imports/${s.id}/confirm`, {}); };
  /** รายชื่อจากไฟล์ของทีม: [ID, ชื่อ, บริษัท, Type เดิม, แผนก, กลุ่ม, ชื่อที่ใช้แสดง] */
  const team = (l, o) => api.put('/partners', { file: 'team.xlsx', kind: 'team', rows: l.map(([id, name, org, tt, dep, group, disp], i) => ({ row: i + 2, id, name, org: org || '', tt: tt || '', dep: dep || '', sch: '', group: group || '', disp: disp || '' })), makeGroups: true, makeTypes: true, ...o });
  const open = _.custOpen, auto = () => _.cfgOn({ autoGroup: true }), autoOf = async id => { const x = (await api._state()).partners[id]; return !!x.g && x.src !== 'user'; };
  const saved = p => until(() => /^บันทึก .* แล้ว/.test(p.toast()) && p.$('#uedit')), inputs = (p, q) => p.$$(q + ' :is(input,select,textarea)').length;

  QLT.ql12a = async () => {
    await boot();
    await T('ql12-1', async () => {   // ตารางไม่มีช่องกรอก · แก้ได้หลังกด แก้ไข · แก้ได้ 4 Role · Role อื่น PUT ตรง = 403 · Sales TT ไม่เห็นคู่ค้า MT
      await at(DAY); const o = {}, g = await parts(), eve = g.of('Eveandboy').id;
      for (const [tab, id] of [['part', '9899'], ['grp', eve]]) o[tab] = await onData('part', async p => { const a = [inputs(p, '#cust')]; await open(p, id); a.push(inputs(p, '#side'), !!p.$('#uedit')); p.act('#uedit'); await until(() => p.$('#usave')); a.push(inputs(p, '#side') > 5, p.$('#usave').disabled, p.$$('.tabs [role=tab]').length); return a; });
      const can = [], st = async f => (await err(f)) ? (await err(f)).status : 200; for (const r of (await api._state()).roles) { await user(r.id); if (await st(api.put('/partners', { rows: [{ id: '9887', disp: '' }], check: true })) === 200) can.push(S().me.role); } o.can = can.sort();
      await user('Sales TT'); const no = [api.put('/partners', { rows: [{ id: '9887', disp: 'x' }] }), api.put('/partners', { rows: [{ id: '9887', disp: 'x' }], check: true }), api.post('/customer-groups', { name: 'x1', ch: 'TT' }), api.put('/customer-groups/' + eve, { name: 'x2' }), api.del('/customer-groups/' + eve), api.post('/partner-types', { name: 'x3' })]; o.put = []; for (const f of no) o.put.push((await err(f)).status);
      const t = await parts(); o.tt = [t.rows.length, [...new Set(t.rows.map(r => t.at(r.id)))], t.docs.length, (await err(api.get('/partners/9899'))).status, /EVEANDBOY|WATSONS|ห้างตัวอย่าง/.test(JSON.stringify(t))]; o.ro = await onData('part', async p => { await open(p, '9887'); return [!!p.$('#uedit'), p.$$('.ptools button').map(b => b.textContent).join()]; });
      return { ok: eq(o.part, [0, 0, true, true, true, 0]) && eq(o.grp, [0, 0, true, true, true, 0]) && eq(o.can, ['Account', 'Account Manager', 'Admin Officer', 'Root Admin']) && o.put.every(x => x === 403) && eq(o.tt, [3, ['ร้านค้า TT'], 0, 404, false]) && eq(o.ro, [false, 'Export']), ...o };
    });
    await T('ql12-2', async () => {   // อัปเกรดจาก v1.11.31: Quota ใช้ไป คงเหลือ เท่าเดิมทุกช่อง ยกเว้นเอกสารที่เคยพักและตอนนี้จับได้ · ชื่อที่จับคู่ไว้และแบบขายครบ
      const F = await (await fetch('tests/old-v9.json')).json(); await api.setToday(DAY); await api._put(F.state); await user('Admin Officer'); const now = (await api.get('/quota')).rows, bad = [], more = {};
      F.table.forEach(([sku, bal, was], i) => { const r = now[i]; if (!r || r.sku !== sku || r.bal !== bal) return bad.push(sku); F.pools.forEach((p, j) => { const x = r.pools[p], y = x.na ? null : [x.avail, x.app, x.used, x.rem]; if (eq(was[j], y)) return; const d = y && was[j] ? y[2] - was[j][2] : NaN; if (y[0] === was[j][0] && y[1] === was[j][1] && d > 0 && was[j][3] - y[3] === d) more[p + '|' + sku] = d; else bad.push(sku + ' ' + p); }); });
      const st = await api._state(), left = new Set((await parts()).docs.map(d => d.doc + d.sku)), freed = {}; for (const d of F.docs) if (!left.has(d[0] + d[3])) { const l = st.usage.find(x => x.doc === d[0] && x.sku === d[3]); freed[l.sku] = (freed[l.sku] || 0) + l.qty; }
      const by = {}; for (const k in more) by[k.split('|')[1]] = (by[k.split('|')[1]] || 0) + more[k]; const lost = F.map.filter(([n, p]) => !st.groups.some(g => g.pool === p && g.names.some(x => QRules.normCh(x.n) === QRules.normCh(n)))), G = await _.sales(), sale = F.sales.filter(([id, s, from]) => { const g = G.find(x => x.pool === id); return !g || (s && (g.sale || '') !== s) || (g.sale_from || '') !== from; }), bak = await kv('before-v10');
      return { ok: st.v === 15 && !('map' in st) && !!bak && bak.v === 9 && now.length === F.table.length && !bad.length && eq(by, freed) && Object.keys(by).length > 0 && !lost.length && !sale.length, v: st.v, bad: bad.slice(0, 5), more, freed, lost, sale };
    });
    await T('ql12-3', async () => {   // 2 สาขาของ Eveandboy คนละ ID (คนละบริษัทสาขา) → กลุ่มเดียว · เอกสาร (SO เพราะเป็นร้านฝากขาย) ที่ช่องทางเป็นชื่อรวมของทั้ง 2 สาขาหัก Quota Eveandboy · ID ที่ไม่รู้จัก = พักไว้
      await at(DAY); const g = await parts(), a = await cells(); await docs([['SO123A', 'mt', '91001', 11, '9899', '', 'SO'], ['SO123B', 'mt', '91001', 7, '9898', '', 'SO']]); const b = await cells(); await docs([['IV123C', 'mt', '91001', 5, '9777', '']]); const c = await cells(), w = (await parts()).docs.filter(d => d.doc === 'IV123C');
      return { ok: g.at('9899') === 'Eveandboy' && g.at('9898') === 'Eveandboy' && eq(diff(a, b), { Eveandboy: 18 }) && eq(diff(b, c), {}) && w.length === 1 && w[0].who === '9777' && !w[0].grp, at: [g.at('9899'), g.at('9898')], d: diff(a, b), park: w };
    });
    await api.setToday(''); await api.reset(); return _.out;
  };

  QLT.ql12b = async () => {
    await boot();
    await T('ql12-4', async () => {   // คำขึ้นต้นต้องตรงทั้งคำ และเป็นคำแรกของชื่อ
      await at(DAY); await auto(); const L = [['9801', 'EVEANDBOY_00078 Lotus ทดสอบ', 'Eveandboy'], ['9802', 'WATSONS (สาขาบิ๊กซี ทดสอบ)_00661', 'Watsons'], ['9803', 'CJ Express', 'CJ'], ['9804', 'Cjang Shop', ''], ['9805', '7-Eleven ทดสอบ', '7-11'], ['9806', '7-111 Shop', ''], ['9807', 'Lotus ทดสอบ', 'Lotus']]; await team(L.map(([id, n]) => [id, n, '', 'Modern Trade - ทดสอบ'])); const g = await parts(), got = L.map(([id]) => g.at(id)), own = []; for (const [id] of L) own.push(await autoOf(id));
      return { ok: eq(got, L.map(x => x[2])) && eq(own, L.map(x => !!x[2])), got, own };
    });
    await T('ql12-5', async () => {   // บริษัทเดียวกัน 2 ลูกค้า: กลุ่มมีบริษัทนี้ไม่ถึง 3 ราย = ไม่จัดให้ · ครบ 3 = จัดให้ · บริษัทนี้อยู่ 2 กลุ่ม = ไม่เดา
      await at(DAY); await auto(); const org = k => `บริษัท สองลูกค้าทดสอบ จำกัด สาขาที่ 0000${k}`, add = (id, n, k) => team([[id, n, org(k), 'Modern Trade - ทดสอบ']]), o = {}, see = async id => (await parts()).at(id); await api.post('/customer-groups', { name: 'ลูกค้าหนึ่ง', ch: 'MT', sale: 'credit' }); await api.post('/customer-groups', { name: 'ลูกค้าสอง', ch: 'MT', sale: 'credit' });
      await add('9811', 'อัลฟา ทดสอบ', 1); await add('9812', 'บราโว ทดสอบ', 2); await move(['9811', '9812'], 'ลูกค้าหนึ่ง'); await add('9813', 'ชาลี ทดสอบ', 3); o.two = await see('9813'); await move(['9813'], 'ลูกค้าหนึ่ง'); await add('9814', 'เดลตา ทดสอบ', 4); o.three = await see('9814'); await move(['9814'], 'ลูกค้าสอง'); await add('9815', 'เอคโค ทดสอบ', 5); o.both = await see('9815');
      return { ok: o.two === '' && o.three === 'ลูกค้าหนึ่ง' && o.both === '', ...o };
    });
    await T('ql12-6', async () => {   // จัด 4 รายพร้อมใช้คำขึ้นต้น → Sync ครั้งถัดไปสาขาที่ 5 เข้ากลุ่มเอง ติดป้าย ใหม่ · ปิดจัดกลุ่มอัตโนมัติ = คำขึ้นต้นไม่มีผล
      await at(DAY); const o = {}, ids = ['9892', '9893', '9894', '9895'], five = async id => { QLPortal.NEWP.push({ contact_id: id, name: 'ห้างตัวอย่าง สาขาทดสอบ ' + id, organization: '', contact_type: 'Modern Trade', department: '' }); try { await api.setPortal('part'); } finally { QLPortal.NEWP.pop(); } const g = await parts(); return [g.at(id), await autoOf(id), !!g.r(id).isNew]; }, put4 = () => api.put('/partners', { rows: ids.map(id => ({ id, g: '+' })), newGroup: { name: 'ห้างตัวอย่าง', ch: 'MT', sale: 'credit' }, word: 'ห้างตัวอย่าง' }), words = async () => (await api._state()).groups.find(g => g.name === 'ห้างตัวอย่าง').names.map(x => x.n);
      await auto(); await put4(); o.on = await five('9905'); o.word = await words(); await at(DAY); await put4(); o.off = await five('9905'); o.word2 = await words();
      return { ok: eq(o.on, ['ห้างตัวอย่าง', true, true]) && eq(o.word, ['ห้างตัวอย่าง']) && eq(o.off, ['', false, true]) && !o.word2.length, ...o };
    });
    await T('ql12-7', async () => {   // คนย้ายกลุ่มในแผงแล้ว Sync รอบถัดไป ไม่ย้ายกลับ · หน้ายืนยันบอกจำนวนเอกสารที่เปลี่ยนกลุ่ม
      await at(DAY); await auto(); const o = {}; await docs([['SO127A', 'mt', '91001', 11, '9899', '', 'SO'], ['SO127B', 'mt', '91002', 4, '9899', '', 'SO']]); await onData('part', async p => { await open(p, '9899', 1); put(p, '#side [data-f=g]', (await parts()).of('Watsons').id); p.act('#usave'); await until(() => p.$('[data-a=usave2]')); o.conf = p.$('#dlg').textContent.replace(/\s+/g, ' '); p.act('usave2'); await saved(p); o.path = p.$('#cinfo').textContent; }); const see = async () => { const g = await parts(); return [g.at('9899'), await autoOf('9899'), g.at('9898')]; }; o.a = await see();
      await api.setPortal('part'); o.b = await see(); await api.setPortal('ok'); o.hist = (await api.get('/partners/9899')).hist.length;
      return { ok: /Eveandboy/.test(o.conf) && /เอกสารเดือนนี้ \d+ ใบ จะนับเป็นของกลุ่ม Watsons/.test(o.conf) && !/Quota/.test(o.conf) && /Watsons.*MT.*ฝากขาย/.test(o.path) && eq(o.a, ['Watsons', false, 'Eveandboy']) && eq(o.b, o.a) && o.hist >= 1, ...o };
    });
    await api.setToday(''); await api.reset(); return _.out;
  };

  QLT.ql12c = async () => {
    await boot();
    await T('ql12-8', async () => {   // กลุ่มยังไม่เลือกช่องทาง Quota = เอกสารพักไว้ · เลือกที่หน้าข้อมูล Quota แล้วหักทันที จำนวนตรงกับหน้ายืนยัน
      await at(DAY); const o = {}, ids = ['9895', '9894', '9893', '9892'], a = await cells(); await api.put('/partners', { rows: ids.map(id => ({ id, g: '+' })), newGroup: { name: 'ห้างยังไม่เลือก', ch: 'MT', sale: 'credit' } }); await user('Admin Officer'); const b = await cells(), m = S().me; o.wait = diff(a, b); o.badge = [m.pages.map, m.badge.pool]; const id = (await parts()).of('ห้างยังไม่เลือก').id; o.bar = await _.waitRow(_.HERE0);
      await onData('crit', async p => { o.no = p.$('#nopools').textContent; p.act('qpick'); await until(() => p.$('#qpl')); o.list = p.$$('#qpl [data-id]').map(x => x.dataset.id); put(p, '#qpl [data-id="' + id + '"] select', 'Lotus'); p.act('#qpok'); await until(() => p.$('[data-a=qyes]')); o.eff = p.$('#eff').textContent; p.act('qyes'); await until(() => /^เลือกช่องทาง Quota ให้ 1 กลุ่ม/.test(p.toast())); o.no2 = !!p.$('#nopools'); }); o.bar2 = await _.waitRow(_.HERE0); const c = await cells(); o.now = diff(b, c);
      return { ok: eq(o.wait, {}) && eq(o.badge, [1, 1]) && /กลุ่มลูกค้า 1 กลุ่มยังไม่ได้เลือกช่องทาง Quota/.test(o.no) && eq(o.list, [id]) && !o.no2 && /เอกสารยังไม่หัก Quota 5 บรรทัด · 143 ชิ้น/.test(o.bar) && o.eff.trim() === 'หักจาก Lotus 3 บรรทัด · 115 ชิ้น' && eq(o.now, { Lotus: 115 }) && /เอกสารยังไม่หัก Quota 2 บรรทัด · 28 ชิ้น/.test(o.bar2), ...o };
    });
    await T('ql12-9', async () => {   // ลูกค้าทั่วไป ECOM: เอกสาร Shopee หัก Shopee · Website หัก Website · ชื่อคนไม่อยู่ใน state และไฟล์ Export ทั้งจาก Sync ไฟล์เอกสาร และไฟล์ของทีม
      await at(DAY); const o = {}, a = await cells(); await docs([['IV129A', 'Shopee', '91001', 4, '9880', 'คุณทดสอบ หนึ่ง'], ['IV129B', 'Website', '91001', 6, '9880', 'คุณทดสอบ หนึ่ง'], ['IV129C', 'ecom', '91001', 3, '9879', 'คุณทดสอบ สอง']]); const b = await cells(); o.d = diff(a, b); await team([['9821', 'คุณทดสอบ สาม', 'คุณทดสอบ สาม', 'normal', 'ECOM', 'Shopee', 'คุณทดสอบ สาม']]);
      const st = JSON.stringify(await api._state()), g = await parts(), r = g.r('9880'), leak = /คุณทดสอบ|ลูกค้าสมมติ/; o.st = leak.test(st); o.kept = [r.name, r.org, g.at('9880'), g.at('9821')]; o.park = g.docs.filter(d => d.doc === 'IV129C').length;
      await onData('part', async p => { p.act('#coa'); await W(60); const f = () => p.$('#cust tr[data-id="9880"]'); o.hid = !f(); put(p, '#cq', '9880', 'input'); await until(f); o.show = f().children[0].textContent; const x = await p.w.QL.exportPart(true), bk = await QXlsx.readXlsx(await x.blob.arrayBuffer()), tx = JSON.stringify([await bk.rows('คู่ค้า'), await bk.rows('กลุ่มลูกค้า')]), G = p.w.QL.partState().G, hid = new Set(G.groups.filter(y => y.hide).map(y => y.id)); o.file = [x.n === G.rows.filter(y => !hid.has(y.g)).length, leak.test(tx), /ลูกค้าทั่วไป/.test(tx)]; });
      return { ok: eq(o.d, { Shopee: 4, Website: 6 }) && !o.st && eq(o.kept.slice(0, 3), ['', '', 'ลูกค้าทั่วไป ECOM']) && o.kept[3] === 'ลูกค้าทั่วไป ECOM' && o.park === 1 && o.hid && /ลูกค้าทั่วไป/.test(o.show) && o.file[0] && !o.file[1] && !o.file[2], ...o };
    });
    await T('ql12-10', async () => {   // Type: สร้างใหม่ในแผง · ชื่อซ้ำไม่ได้ · ตั้งที่กลุ่มเห็นทุกสาขา · ตั้งรายคู่ค้าใช้แทน กลับไปตามกลุ่มได้ · ลบที่ใช้อยู่ไม่ได้ · ไม่มีผลกับ Quota
      await at(DAY); const o = {}, a = await cells(), eve = (await parts()).of('Eveandboy').id, ty = async () => { const g = await parts(); return ['9899', '9898'].map(i => [g.r(i).type, g.r(i).own].join()); }, pickT = async (p, v) => { put(p, '#side [data-f=type]', v); await W(30); };
      await onData('part', async p => { await open(p, eve, 1); await pickT(p, '+'); await until(() => p.$('#nm')); put(p, '#nm', 'specialty  STORE', 'input'); p.$('#dlg .pri').click(); await until(() => /neg/.test(p.$('#ne').className)); o.dup = /แล้ว/.test(p.$('#ne').textContent); put(p, '#nm', 'Beauty Chain', 'input'); p.$('#dlg .pri').click(); await until(() => !p.$('#dlg').open && p.$('#side [data-f=type]').value === 'Beauty Chain'); p.act('#usave'); await saved(p); }); o.grp = await ty();
      await onData('part', async p => { await open(p, '9898', 1); await pickT(p, 'CVS'); p.act('#usave'); await saved(p); o.own = await ty(); p.act('#uedit'); await until(() => p.$('#usave')); await pickT(p, ''); p.act('#usave'); await saved(p); }); o.back = await ty(); const id = (await api.get('/partner-types')).types.find(t => t.name === 'Beauty Chain').id; o.del = [await code(api.del('/partner-types/' + id)), await code(api.post('/partner-types', { name: ' beauty  CHAIN ' }))]; o.d = diff(a, await cells());
      return { ok: o.dup && eq(o.grp, Array(2).fill('Beauty Chain,false')) && eq(o.own, ['Beauty Chain,false', 'CVS,true']) && eq(o.back, o.grp) && /^409 used/.test(o.del[0]) && /^409 dup/.test(o.del[1]) && eq(o.d, {}), ...o };
    });
    await api.setToday(''); await api.reset(); return _.out;
  };

  QLT.ql12d = async () => {
    await boot();
    await T('ql12-11', async () => {   // Export แล้วนำเข้ากลับ = เปลี่ยน 0 ช่อง · ไฟล์หัวตารางของทีม 1,200 ราย หลายชีต เสนอชีต Contact · นำเข้าแล้วเปิดหน้าไม่เกิน 2 วินาที
      await at(DAY); const o = {}; const H = ['contact_id', 'contact_type', 'organization', 'name', 'tel', 'department', 'Sales_Channel', 'Sales_Sub_Channel', 'Name_Proper'], rows = [H]; for (let i = 0; i < 1200; i++) { const k = i % 6, id = String(20000 + i); rows.push([id, ...[['Modern Trade - Specialty Store', '', `EVEANDBOY_${30000 + i} สาขา ${i}`, '0800000000', '', 'MT', 'Eve and Boy', `Eve ${i}`], ['Modern Trade', '', `WATSONS (สาขา ${i})_${40000 + i}`, '0800000000', '', 'MT', 'Watsons', ''], ['normal', '', `คุณลูกค้า ทดสอบ ${i}`, '0800000000', 'ECOM', 'ECOM', 'Shopee', `คุณลูกค้า ทดสอบ ${i}`], ['normal', '', `ร้านทีที ${i}`, '0800000000', 'TRADITIONALTRADE', 'TT', 'TRADITIONALTRADE', ''], ['supplier', '', `ผู้ขาย ${i}`, '0800000000', '', '', 'NOTSALES', ''], ['Modern Trade', `บริษัท ห้างกลางทดสอบ จำกัด สาขา ${i}`, `ห้างกลางทดสอบ สาขา ${i}`, '0800000000', '', 'MT', 'ห้างกลางทดสอบ', '']][k]]); }
      await onData('part', async p => { const f = await p.w.QL.exportPart(true); o.back = (s => [s.rows, s.n, s.add])(await p.w.QL.partFile(new p.w.File([f.blob], f.name))); o.none = !!p.$('#pnone') && p.$('#cimpok').disabled; p.act('close'); const s = await p.w.QL.partFile(new p.w.File([await book({ 'สำเนา 1': [H, rows[1]], Contact: rows, 'สำเนา 2': [H, rows[2]] })], 'คู่ค้าของทีม.xlsx')); o.team = [s.sheet, s.rows, s.add, s.newGroups.map(x => x.name)]; o.tick = !!p.$('#cmg'); o.need = p.$('#cimpok').disabled; put(p, '.cns[data-n="ห้างกลางทดสอบ"]', 'credit'); p.act('#cimpok'); await until(() => /^นำเข้าแล้ว/.test(p.toast()), 15000); });
      const t = performance.now(), p = await openPage('part'); o.ms = Math.round(performance.now() - t); o.all = p.$('[data-a=cchip][data-v=all]').textContent.trim(); p.close(); const g = await parts(); o.at = [0, 1, 2, 3, 4, 5].map(i => g.at(String(20000 + i))); o.n = g.rows.length; const st = JSON.stringify(await api._state()); o.leak = /คุณลูกค้า ทดสอบ|0800000000/.test(st);
      return { ok: eq(o.back, [18, 0, 0]) && o.need && o.none && eq(o.team, ['Contact', 1200, 1200, ['ห้างกลางทดสอบ']]) && o.tick && o.ms <= 2000 && eq(o.at, ['Eveandboy', 'Watsons', 'ลูกค้าทั่วไป ECOM', 'ร้านค้า TT', 'ไม่ใช่ลูกค้า', 'ห้างกลางทดสอบ']) && o.n === 1224 && !o.leak, ...o };
    });
    await T('ql12-12', async () => {   // D8 ไม่ผ่าน: Stock ยอดใช้ไป และสินค้ารอบเดียวกันยังเข้า · Sync ครั้งแรกหลังอัปเกรด = ป้าย ใหม่ 0 · ครั้งถัดไปคู่ค้าใหม่ติดป้าย
      await at(DAY); const o = {}, n0 = (await parts()).rows.length, r = await api.setPortal('cdown'), y = await api.get('/sync'); o.res = ['D8', 'D3', 'D1', 'D6'].map(k => r[k].res); o.keep = (await parts()).rows.length === n0; o.fail = y.items.filter(i => i.fail).map(i => i.data); o.strip = await onData('sync', async p => { const e = p.$('[data-strip=D8]'); return e ? e.textContent.replace(/\s+/g, ' ') : ''; });
      const F = await (await fetch('tests/old-v9.json')).json(); await api.setPortal('ok'); await api._put(F.state); await user('Admin Officer'); const f = await api.setPortal('ok'), g = await parts(); o.first = [f.D8.res, g.rows.length, g.rows.filter(x => x.isNew).length]; await api.setPortal('part'); const h = await parts(); o.next = h.rows.filter(x => x.isNew).map(x => x.id).sort(); o.hist = (await api.get('/sync')).runs.filter(x => x.data === 'D8').length > 0;
      return { ok: eq(o.res, ['down', 'ok', 'ok', 'ok']) && o.keep && eq(o.fail, ['D8']) && /ยังใช้รายชื่อ/.test(o.strip) && o.first[0] === 'ok' && o.first[1] === 24 && o.first[2] === 0 && eq(o.next, ['9901', '9902']) && o.hist, ...o };
    });
    await api.setToday(''); await api.reset(); return _.out;
  };
})();
