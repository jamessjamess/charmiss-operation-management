/* ql-tests13.js — ข้อเทสต์ ql13 (CR v1.11.33 บัญชีผู้ใช้และสิทธิ์) · ql13-1 = เริ่มจาก Prototype (run.py) · ql13a = อัปเกรดจาก v1.11.32 · คนละคนคนละร่าง · อนุมัติของตัวเอง (2 3 4)
   ql13b = มอบหมายแทน · วันหมดสิทธิ์ · ระงับ · ผู้จัดการสิทธิ์คนสุดท้าย (5 6 7 8) · ql13c = แก้ Role · สร้าง / ลบ Role · ไม่มี Role · ประวัติ (9 10 11 12)
   คนใน old-v10.json และ seed() เป็นคนสมมติทั้งหมด */
(() => {
  'use strict';
  const _ = QLT._, { $, W, S, T, user, err, eq, boot, until, at, onData, newSet, type, send, put } = _, DAY = '2026-12-24', NEXT = '2026-12-25', ROOT = 'Root Admin';
  const code = async p => { const e = await err(p); return e ? e.status + ' ' + (e.code || '') : 'ok'; }, man = async id => (await api.get('/users')).rows.find(u => u.id === id), role = async id => (await api.get('/settings/roles')).roles.find(r => r.id === id);
  /** แก้คน 1 คนในฐานะ Root Admin แล้วเข้าเป็นคนนั้น (to) */
  const edit = async (id, b, to) => { await user(ROOT); const r = await api.put('/users/' + id, { ...b, rev: (await man(id)).rev }); if (to) await user(to); return r; }, deleg = (id, r, from, to) => edit(id, { delegation: { role: r, from, to } }), as = async r => { await api.post('/me/role', { role: r }); await QL.refresh('all'); };
  const allocOf = async (id, act) => code(api.post(`/alloc-sets/${id}/${act}`, { rev: (await api.get('/alloc-sets/' + id)).rev })), planOf = async (id, act) => code(api.post(`/plan-sets/${id}/${act}`, { rev: (await api.get('/plan-sets/' + id)).rev }));
  /** หน้าผู้ใช้ / Role: เปิดแถว → แก้ไข */
  const row = async (p, id, ed) => { p.$(`#users tr[data-id="${id}"],#rlist tr[data-id="${id}"]`).click(); await until(() => p.$('#side [data-a=used]')); if (ed) { p.act('used'); await until(() => p.$('#side [data-a=usok]')); } }, saved = p => until(() => !p.$('#dlg').open && /แล้ว/.test(p.toast()));

  QLT.ql13a = async () => {
    await boot();
    await T('ql13-2', async () => {   // ช่องทางและสิทธิ์ของ 20 Role · Quota · ใช้ไป · คงเหลือ เท่าเดิมทุกช่อง · ชุดและร่างเดิมเปิดได้ ผู้ทำเป็นชื่อคน
      const F = await (await fetch('tests/old-v10.json')).json(); await api.setToday(DAY); await api._put(structuredClone(F.state)); await user(ROOT); const now = (await api.get('/quota')).rows, bad = [], st = await api._state();
      F.table.forEach(([sku, bal, was], i) => { const r = now[i]; if (r.sku !== sku || r.bal !== bal) bad.push(sku); F.pools.forEach((p, j) => { const x = r.pools[p], y = !x || x.na ? null : [x.avail, x.app, x.used, x.rem]; if (!eq(was[j], y)) bad.push(sku + ' ' + p); }); });
      const roles = st.roles.filter((r, i) => !eq([r.id, r.team, r.pools, r.can], F.roles[i])).map(r => r.id), sets = await Promise.all(F.sets.map(async s => { const e = await err(api.get('/alloc-sets/' + s[0])); return e ? e.message : 0; })), plans = await Promise.all(F.psets.map(async s => { const e = await err(api.get('/plan-sets/' + s[0])); return e ? e.message : 0; }));
      const dr = st.sets.find(s => s.status === 'draft'), by = dr && /⟦(\w+)\|/.exec(dr.by)[1]; let own = ''; if (by) { await user(by); own = (await api.get('/alloc-sets/' + dr.id)).can.edit; }
      return { ok: st.roles.length === 20 && !roles.length && F.table.length > 25 && !bad.length && F.sets.length > 0 && !sets.some(x => x) && !plans.some(x => x) && (!dr || own) && st.users.filter(u => u.role === 'Admin Officer').length === 2, roles, bad: bad.slice(0, 8), sets: sets.length, plans: plans.length, draft: [by, own], users: st.users.length };
    });
    await T('ql13-3', async () => {   // Admin Officer 2 คน: คนที่ 2 แก้ร่างของคนแรกไม่ได้ · ประวัติคนละชื่อ
      await at(DAY, 'E9006'); const o = {}, id = await newSet(); await type('91001', 'TT', 77); const rev = (await api.get('/alloc-sets/' + id)).rev; await user('E9007'); o.role = S().me.role; o.edit = await code(api.put('/alloc-sets/' + id, { rev, cells: [{ sku: '91001', pool: 'TT', val: 5 }] })); o.del = await code(api.del('/alloc-sets/' + id));
      const id2 = await newSet(); await type('91001', 'TT', 88); await user('E9006'); o.kept = (await api.get('/alloc-sets/' + id)).rows.find(r => r.sku === '91001').pools.TT.nw; o.by = [(await api.get('/alloc-sets/' + id)).by, id2 !== id]; await user(ROOT); const l = (await api.get('/audit?topic=Quota&limit=40')).rows.filter(x => x.role === 'Admin Officer'); o.who = [...new Set(l.map(x => x.who))].sort();
      return { ok: o.role === 'Admin Officer' && /^(403|404)/.test(o.edit) && /^(403|404)/.test(o.del) && o.kept === 77 && /^ณัฐ ตัวอย่าง · Admin Officer$/.test(o.by[0]) && o.by[1] && eq(o.who, ['ณัฐ ตัวอย่าง', 'ดาริน ตัวอย่าง']), ...o };
    });
    await T('ql13-4', async () => {   // ส่งในฐานะ Admin Officer แล้วสลับเป็นแทน Sales Director อนุมัติไม่ได้ ทั้ง Quota และ Sales Planning · คนอื่นอนุมัติได้
      await at(DAY, ROOT); await deleg('E9006', 'Sales Director', DAY, '2026-12-31'); await user('E9006'); const o = {}; await newSet(); await type('91001', 'TT', 77); const id = await send(), P = await api.post('/plan-sets', { year: 2027, replace: true }), pr = async () => (await api.get('/plan-sets/' + P.id)).rev;
      await api.put('/plan-sets/' + P.id, { rev: await pr(), cells: [{ shop: 'Lotus', key: '91001', m: 5, val: 333 }] }); o.sent = await planOf(P.id, 'submit'); await as('Sales Director'); o.now = [S().me.role, S().me.acting, S().me.can.approve === true || (Array.isArray(S().me.can) && S().me.can.includes('approve'))]; o.own = [await allocOf(id, 'approve'), await planOf(P.id, 'approve')];
      o.view = (await api.get('/alloc-sets/' + id)).by; await user('Sales Director'); o.me = S().me.user.name; o.other = [await allocOf(id, 'approve'), await planOf(P.id, 'approve')];
      return { ok: o.sent === 'ok' && eq(o.now, ['Sales Director', true, true]) && eq(o.own, ['403 own', '403 own']) && /^ณัฐ ตัวอย่าง · Admin Officer$/.test(o.view) && o.me !== 'ณัฐ ตัวอย่าง' && eq(o.other, ['ok', 'ok']), ...o };
    });
    await api.setToday(''); await api.reset(); return _.out;
  };

  QLT.ql13b = async () => {
    await boot();
    await T('ql13-5', async () => {   // Admin TT แทน Sales MT Manager: ใช้ทีละ 1 Role ไม่รวมสิทธิ์
      await at(DAY, ROOT); await deleg('E9012', 'Sales MT Manager', DAY, '2026-12-31'); await user('E9012'); const o = {}, mine = () => api.post('/alloc-sets', { kind: 'mid', as_of: DAY }), pools = async () => (await api.get('/me')).pools.map(p => p.id);
      o.sel = [...document.querySelectorAll('#asrole option')].map(x => x.value); o.tt = [await pools(), await code(mine())]; const e = $('#asrole'); e.value = 'Sales MT Manager'; e.dispatchEvent(new Event('change', { bubbles: true })); await until(() => S().me && S().me.role === 'Sales MT Manager'); await until(() => /^ทำงานในฐานะ/.test($('#toast').textContent));
      const id = await mine().then(r => r.id), v = await api.get('/alloc-sets/' + id), p = await pools(); o.mt = [p.length, p.includes('TT'), p.includes('Shopee'), v.can.edit, v.by]; o.leak = /"TT"/.test(JSON.stringify((await api.get('/quota')).rows)); o.bad = await code(api.put('/alloc-sets/' + id, { rev: v.rev, cells: [{ sku: '91001', pool: 'TT', val: 9 }] })); await as('Admin TT'); o.back = [await code(mine()), await code(api.put('/alloc-sets/' + id, { rev: v.rev, cells: [{ sku: '91001', pool: 'CJ', val: 9 }] }))];
      return { ok: eq(o.sel, ['Admin TT', 'Sales MT Manager']) && eq(o.tt[0], ['TT']) && /^403/.test(o.tt[1]) && o.mt[0] === 11 && !o.mt[1] && !o.mt[2] && o.mt[3] && o.mt[4] === 'ปกรณ์ ตัวอย่าง · Sales MT Manager (แทน)' && !o.leak && /^4/.test(o.bad) && o.back.every(x => /^403/.test(x)), ...o };
    });
    await T('ql13-6', async () => {   // ก่อนวันเริ่มใช้ไม่ได้ · วันสุดท้ายใช้ได้ · วันถัดไป API ไม่ผ่านแม้เปิดหน้าค้าง · 91 วันบันทึกไม่ได้
      await at(DAY, ROOT); const o = {}, u = await man('E9012'), d = (from, to) => ({ delegation: { role: 'Sales MT Manager', from, to }, rev: u.rev, check: true }); o.long = [await code(api.put('/users/E9012', d(DAY, '2027-03-24'))), await code(api.put('/users/E9012', d(DAY, '2027-03-23')))]; await deleg('E9012', 'Sales MT Manager', NEXT, '2026-12-31'); await user('E9012');
      o.early = [S().me.roles.length, await code(api.post('/me/role', { role: 'Sales MT Manager' }))]; await api.setToday(NEXT); await QL.refresh('all'); o.start = await code(api.post('/me/role', { role: 'Sales MT Manager' })); await api.setToday('2026-12-31'); await QL.refresh('all'); o.last = [S().me.role, await code(api.get('/quota'))];
      await api.setToday('2027-01-01'); o.after = [await code(api.get('/quota')), await code(api.post('/alloc-sets', { kind: 'mid', as_of: '2027-01-01' }))]; await _.check(); await until(() => S().me && S().me.role === 'Admin TT'); o.page = [S().me.role, $('#toast').textContent, !!$('#asrole')]; await user(ROOT); o.log = (await api.get('/audit?limit=60&topic=' + encodeURIComponent('ผู้ใช้และสิทธิ์'))).rows.filter(x => /E9012/.test(x.ref)).map(x => x.act);
      return { ok: /^400/.test(o.long[0]) && o.long[1] === 'ok' && o.early[0] === 1 && /^403/.test(o.early[1]) && o.start === 'ok' && eq(o.last, ['Sales MT Manager', 'ok']) && o.after.every(x => x === '403 role') && /หมดแล้ว/.test(o.page[1]) && !o.page[2] && ['มอบหมายแทน', 'เริ่มแทน', 'หมดช่วงแทน'].every(a => o.log.includes(a)), ...o };
    });
    await T('ql13-7', async () => {   // ระงับคนที่มีร่างค้าง ต้องเลือกคนรับ · คนรับแก้ต่อได้ · คนถูกระงับเรียก API ไม่ได้ทันที
      await at(DAY, 'E9006'); const o = {}, id = await newSet(); await type('91001', 'TT', 77); await user(ROOT); o.need = await code(api.put('/users/E9006', { status: 'off', rev: (await man('E9006')).rev }));
      await onData('user', async p => { await row(p, 'E9006'); p.act('usoff'); await until(() => p.$('#uhand')); o.work = p.$('#uwork').innerText.replace(/\s+/g, ' '); o.to = [...p.$('#uhand').options].map(x => x.value); p.act('#usoff2'); await W(150); o.stop = p.$('#dlg').open; put(p, '#uhand', 'E9007'); p.act('#usoff2'); await saved(p); });
      await user('E9007'); const v = await api.get('/alloc-sets/' + id); o.next = [v.can.edit, v.by, await code(api.put('/alloc-sets/' + id, { rev: v.rev, cells: [{ sku: '91001', pool: 'TT', val: 79 }] }))]; o.val = (await api.get('/alloc-sets/' + id)).rows.find(r => r.sku === '91001').pools.TT.nw;
      api.setUser('E9006'); o.off = [await code(api.get('/quota')), await code(api.get('/me')), await code(api.put('/alloc-sets/' + id, { rev: 0 }))]; await QL.refresh('all'); o.page = [$('#gate').dataset.k, $('#gate b').textContent, S().q]; await user(ROOT); o.stay = (await api.get('/audit?user=E9006')).total > 0;
      return { ok: o.need === '409 pending' && /ร่างรายการจัดสรร 1/.test(o.work) && o.to.includes('E9007') && !o.to.includes('E9006') && !o.to.includes('E9012') && o.to.includes('drop') && o.stop && o.next[0] && /ดาริน/.test(o.next[1]) && o.next[2] === 'ok' && o.val === 79 && o.off.every(x => x === '403 suspended') && eq(o.page, ['suspended', 'บัญชีนี้ถูกระงับ', null]) && o.stay, ...o };
    });
    await T('ql13-8', async () => {   // คนสุดท้ายที่มีสิทธิ์ admin: เปลี่ยน Role / ระงับไม่ได้ · มีคนที่ 2 แล้วทำได้ แต่ระงับตัวเองไม่ได้
      await at(DAY, ROOT); const o = {}, rev = async id => (await man(id)).rev; o.role = await code(api.put('/users/E9001', { role: 'CEO', rev: await rev('E9001') })); await onData('user', async p => { await row(p, 'E9001', 1); put(p, '#side [data-f=role]', 'CEO'); p.act('usok'); await until(() => p.$('#dlg').open); o.say = p.$('#dlg').innerText.replace(/\s+/g, ' ').trim(); });
      o.file = (await api.post('/users/import', { rows: [{ row: 2, id: 'E9001', name: 'กานต์ ตัวอย่าง', role: 'CEO' }], check: true })).rows[0].res; await api.put('/users/E9008', { role: ROOT, rev: await rev('E9008') }); o.self = await code(api.put('/users/E9001', { status: 'off', rev: await rev('E9001') })); await user('E9008'); o.two = await code(api.put('/users/E9001', { status: 'off', rev: await rev('E9001') })); o.last = await code(api.put('/users/E9008', { role: 'CEO', rev: await rev('E9008') }));
      return { ok: o.role === '409 lastadmin' && /ผู้จัดการสิทธิ์/.test(o.say) && /เข้าใจแล้ว/.test(o.say) && o.file === 'bad' && o.self === '409 self' && o.two === 'ok' && o.last === '409 lastadmin', ...o };
    });
    await api.setToday(''); await api.reset(); return _.out;
  };

  QLT.ql13c = async () => {
    await boot();
    await T('ql13-9', async () => {   // แก้ Role: ดู → แก้ไข → ยืนยันบอกสิ่งที่เปลี่ยนและชื่อคนครบ · มีผลกับคนที่เปิดหน้าอยู่ในการเรียกครั้งถัดไป · มีคนบันทึกไปก่อน = 409
      await at(DAY, 'E9011'); const o = {}, seen = async () => [(await api.get('/me')).pools.some(p => p.id === 'Big C'), /"Big C"/.test(JSON.stringify((await api.get('/quota')).rows)), await code(api.get('/criteria'))]; o.b0 = await seen(); await user(ROOT);
      await onData('role', async p => {
        o.ro = p.$('#view').querySelectorAll('input,select,textarea').length; await row(p, 'Sales MT Manager'); o.view = p.$('#side').querySelectorAll('input').length; p.act('used'); const box = (c, v) => p.$(`#side [data-c="${c}"][value="${v}"]`); box('p', 'Big C').click(); await W(30); o.mix = box('g', 'MT').indeterminate; box('r', 'approve').click(); await W(30); p.act('usok'); await until(() => p.$('#rchg')); o.chg = p.$('#rchg').innerText.replace(/\s+/g, ' ').trim(); o.who = p.$('#rwho').innerText; o.both = !!p.$('#rboth');
        const r = await role('Sales MT Manager'); p.act('usyes'); await saved(p); o.stale = await code(api.put('/settings/roles', { roles: [{ id: r.id, rev: r.rev, pools: r.pools, can: r.can }] }));
      }); api.setUser('E9011'); o.b1 = await seen(); o.can = (await api.get('/me')).pages; await user(ROOT);
      return { ok: o.ro === 0 && o.view === 0 && o.mix && /เพิ่มสิทธิ์ อนุมัติ/.test(o.chg) && /ไม่เห็นช่องทาง Big C/.test(o.chg) && /2 คน/.test(o.who) && /บุษบา ตัวอย่าง/.test(o.who) && /ดาริน ตัวอย่าง \(แทน\)/.test(o.who) && o.both && o.stale === '409 changed' && o.b0[0] && o.b0[1] && !o.b1[0] && !o.b1[1] && !('appr' in o.can) && 'quota' in o.can, ...o };
    });
    await T('ql13-10', async () => {   // สร้าง Role จากการคัดลอก (ไม่เอาสิทธิ์ admin) · มีคนใช้ลบไม่ได้ · Role เริ่มต้น 20 ตัวลบไม่ได้
      await at(DAY, ROOT); const o = {}, root = await role(ROOT); await onData('role', async p => { p.act('rsnew'); put(p, '#rnm', 'Supply Chain', 'input'); put(p, '#rnc', ROOT); p.act('rsnew2'); await until(() => p.$('#side [data-a=usok]')); o.panel = p.$('#side h2').textContent; });
      const r = await role('Supply Chain'); o.copy = [eq(r.pools, root.pools), r.can.includes('admin'), r.can.length === root.can.length - 1, r.custom]; o.dup = await code(api.post('/settings/roles', { name: 'supply chain', from: 'CEO' })); await edit('E9101', { role: 'Supply Chain' }); o.used = await code(api.del('/settings/roles/' + encodeURIComponent('Supply Chain'))); await edit('E9101', { role: 'CEO' }); o.gone = await code(api.del('/settings/roles/' + encodeURIComponent('Supply Chain')));
      const l = (await api.get('/settings/roles')).roles; o.built = [l.length, [...new Set(await Promise.all(l.map(x => code(api.del('/settings/roles/' + encodeURIComponent(x.id))))))]]; o.admin = await code(api.put('/settings/roles', { roles: [{ id: ROOT, rev: root.rev, pools: root.pools, can: root.can.filter(k => k !== 'admin') }] })); o.still = (await role(ROOT)).can.includes('admin');
      return { ok: /Supply Chain/.test(o.panel) && eq(o.copy, [true, false, true, true]) && o.dup === '409 dup' && o.used === '409 used' && o.gone === 'ok' && o.built[0] === 20 && eq(o.built[1], ['409 builtin']) && o.still, ...o };
    });
    await T('ql13-11', async () => {   // ไม่มี Role: ทุกเส้นยกเว้น /me = 403 norole · หน้าเว็บไม่มีข้อมูล Quota · Session หมด / กลับเข้าใหม่ได้
      await at(DAY); const o = {}, G = ['/quota', '/alloc-sets', '/approvals', '/plan', '/products', '/partners', '/customer-groups', '/criteria', '/sync', '/sync?brief=1', '/lots?sku=91001', '/stock', '/series', '/partner-types', '/allocations', '/settings/zones', '/settings/usage-map', '/settings/pool-groups', '/quota/waiting-docs', '/sales-out', '/users', '/settings/roles', '/audit']; await user('E9101'); const c = await Promise.all(G.map(async u => [u, await code(api.get(u))])); o.bad = c.filter(x => x[1] !== '403 norole').map(x => x.join(' ')); o.post = [await code(api.post('/alloc-sets', { kind: 'mid', as_of: DAY })), await code(api.post('/audit/export', { file: 'x' }))];
      const t = JSON.stringify(await api.get('/me')); o.me = /91\d{3}|7-11|Shopee|Lotus|Watsons/.test(t); await until(() => $('#gate')); o.page = [$('#gate').dataset.k, $('#gate').textContent, S().q, S().me, /91\d{3}|Shopee/.test($('#view').textContent + $('#top').textContent)];
      await user('Admin Officer'); o.on = !!$('#ov'); api.expire(); await _.check(); await until(() => $('#gate')); o.out = [$('#gate').dataset.k, S().q]; $('[data-a=relogin]').click(); await until(() => $('#ov')); o.in = S().me.role;
      return { ok: !o.bad.length && o.post.every(x => x === '403 norole') && !o.me && o.page[0] === 'norole' && /ยังไม่มีสิทธิ์ใช้ระบบ Quota/.test(o.page[1]) && /Root Admin/.test(o.page[1]) && !o.page[2] && !o.page[3] && !o.page[4] && o.on && eq(o.out, ['login', null]) && o.in === 'Admin Officer', ...o };
    });
    await T('ql13-12', async () => {   // กรองเรื่อง / คน / วันที่ตรง · โหลดเพิ่ม · Export เท่าที่กรอง
      await at(DAY); { const s = await api.post('/plan-sets', { year: 2027, replace: true }); await api.post(`/plan-sets/${s.id}/submit`, { rev: (await api.get('/plan-sets/' + s.id)).rev }).catch(() => 0); } await user(ROOT); const o = {}, day = x => QRules.iso(Math.floor((x.at + 7 * 36e5) / 864e5)), get = async q => (await api.get('/audit?limit=2000&' + q)).rows, all = await get(''), P = { topic: 'Sales Planning', user: 'E9003', from: '2026-12-01', to: '2026-12-20' };
      o.sort = all.every((x, i) => !i || all[i - 1].n > x.n); o.n = {}; const F = { topic: x => x.topic === P.topic, user: x => x.uid === P.user, from: x => day(x) >= P.from, to: x => day(x) <= P.to }; for (const k in F) { const l = await get(k + '=' + encodeURIComponent(P[k])); o.n[k] = [l.length, all.filter(F[k]).length, l.every(F[k])]; }
      await onData('log', async p => { const L = () => p.w.QL.userState().L; o.def = [p.$('#la').value, p.$('#lz').value, L().rows.length]; put(p, '#la', '2026-01-01'); await until(() => L().total > 100 && !/2026-12-01/.test(p.$('#la').value)); await W(80); p.act('#lmore'); await until(() => L().rows.length > 100); o.more = L().rows.length; put(p, '#lt', 'Quota'); await until(() => L().rows.every(x => x.topic === 'Quota')); await W(80); put(p, '#lu', 'E9003'); await until(() => L().rows.every(x => x.uid === 'E9003')); await W(80);
        const f = await p.w.QL.exportLog(), b = await QXlsx.readXlsx(await f.blob.arrayBuffer()), rows = await b.rows('ประวัติ'); o.exp = [f.n, L().total, all.filter(x => x.topic === 'Quota' && x.uid === 'E9003' && day(x) >= '2026-01-01').length, rows.length, /^Audit_/.test(f.name)]; });
      await api.post('/audit/export', { file: 'Users_test.xlsx' }); o.log = (await api.get('/audit?limit=1')).rows[0].act;
      return { ok: o.sort && Object.values(o.n).every(x => x[0] === x[1] && x[2] && x[0] > 0) && eq(o.def.slice(0, 2), ['2026-12-01', DAY]) && o.def[2] <= 100 && o.more > 100 && o.exp[0] > 0 && o.exp[0] === o.exp[1] && o.exp[0] === o.exp[2] && o.exp[3] >= o.exp[0] && o.exp[3] <= o.exp[0] + 3 && o.exp[4] && /Export/.test(o.log), ...o };
    });
    await api.setToday(''); await api.reset(); return _.out;
  };
})();
