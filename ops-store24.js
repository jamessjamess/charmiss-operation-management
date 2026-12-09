/* ops-store24.js — v1.10.24 · the Ops demo is saved even when the browser storage is nearly full (asked 9 Dec 2026: "ยังไม่ได้").
   Why the sample orders never came: a double-clicked index.html (file://) shares one Local Storage area (~5 M characters) with every other
   file opened the same way. When it is nearly full, saving the Ops demo failed without a word; the next check then read the old saved copy,
   took it for "another tab saved" (ข้อมูลเปลี่ยนจากอีกแท็บ) and refused every action — the sample build included (7 orders · รอบ พ.ย.).
   Now: (1) a save that does not fit is written compressed (LZW over UTF-8, 15 bits a character, about 1/8 of the size), (2) a failed save
   of this tab is never read as another tab's change (ops-save24.js), (3) when even the compressed copy does not fit, a banner says so.
   Loaded right after version.js: app.js reads the saved demo through OpsStore (storage.getItem / setItem). */
(function () {
  var KEY = 'charmiss-stock-demo-v1', MARK = '\u0001Z1';
  /* ---- codec: UTF-8 bytes → LZW (dictionary grows without a reset) → codes packed 15 bits a character (+32: no surrogates, no controls) */
  function bitLen(v) { var n = 0; while (v > 0) { n++; v = Math.floor(v / 2); } return n || 1; }
  function pack(text) {
    var b = new TextEncoder().encode(text), n = b.length, out = [], acc = 0, used = 0;
    var put = function (code, width) {
      while (width > 0) { var take = Math.min(width, 15 - used); acc = (acc << take) | ((code >>> (width - take)) & ((1 << take) - 1)); used += take; width -= take;
        if (used === 15) { out.push(String.fromCharCode(acc + 32)); acc = 0; used = 0; } } };
    out.push(String.fromCharCode(Math.floor(n / 32768) + 32), String.fromCharCode((n % 32768) + 32));
    if (n) {
      var dict = new Map(), next = 256, j = 0, w = b[0];
      for (var i = 1; i < n; i++) { var k = w * 256 + b[i], c = dict.get(k);
        if (c !== undefined) { w = c; continue; }
        put(w, bitLen(255 + j)); j++; dict.set(k, next++); w = b[i]; }
      put(w, bitLen(255 + j));
      if (used) put(0, 15 - used);
    }
    return MARK + out.join('');
  }
  function unpack(s) {
    var p = MARK.length, n = (s.charCodeAt(p) - 32) * 32768 + (s.charCodeAt(p + 1) - 32); p += 2;
    if (!n) return '';
    var cur = 0, left = 0;
    var get = function (width) { var v = 0;
      while (width > 0) { if (!left) { cur = s.charCodeAt(p++) - 32; left = 15; }
        var take = Math.min(width, left); v = (v << take) | ((cur >>> (left - take)) & ((1 << take) - 1)); left -= take; width -= take; }
      return v; };
    var cap = n + 257, pre = new Int32Array(cap), suf = new Uint8Array(cap), fst = new Uint8Array(cap), len = new Int32Array(cap), out = new Uint8Array(n), pos = 0;
    for (var i = 0; i < 256; i++) { fst[i] = i; len[i] = 1; pre[i] = -1; }
    var write = function (c) { var L = len[c], q = pos + L - 1, x = c; while (x >= 256) { out[q--] = suf[x]; x = pre[x]; } out[q] = x; pos += L; };
    var next = 256, j = 0, prev = get(bitLen(255)); write(prev);
    while (pos < n) { j++; var c = get(bitLen(255 + j)), f = c < next ? fst[c] : fst[prev];
      if (c > next) throw new Error('OpsStore: bad data');
      pre[next] = prev; suf[next] = f; fst[next] = fst[prev]; len[next] = len[prev] + 1; next++;
      write(c); prev = c; }
    return new TextDecoder().decode(out);
  }
  /* ---- the store */
  var S = window.OpsStore = { KEY: KEY, MARK: MARK, pack: pack, unpack: unpack,
    known: null,          // the saved text this tab last read or wrote (a failed save leaves it as it was)
    packed: false,        // this visit saves compressed (a plain save did not fit)
    fail: null,           // { at, size } when even the compressed copy did not fit — the demo works on, but a reload loses the changes
    pending: null, timer: 0,
    isPacked: function (v) { return typeof v === 'string' && v.charCodeAt(0) === 1 && v.slice(0, MARK.length) === MARK; },
    read: function (k, v) { if (k !== KEY || v == null) return v; S.known = v; return S.isPacked(v) ? unpack(v) : v; },
    write: function (k, v) {
      if (k !== KEY) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
      if (!S.packed) { try { localStorage.setItem(k, v); S.known = v; S.fail = null; return true; } catch (e) { S.packed = true; } }
      S.pending = v; clearTimeout(S.timer); S.timer = setTimeout(S.flush, 300);   // compressing takes ~0.1 s — many saves in a row become one
      return true; },
    flush: function () { clearTimeout(S.timer); if (S.pending == null) return; var v = S.pending; S.pending = null;
      try { if (sessionStorage.getItem('ops.pendingDataset')) return; } catch (e) {}   // a demo reset is on its way: never write the old data back
      var z = pack(v);
      try { localStorage.setItem(KEY, z); S.known = z; S.fail = null; }
      catch (e) { S.fail = { at: Date.now(), size: z.length }; if (typeof S.onFail === 'function') try { S.onFail(); } catch (x) {} } },
    usage: function () { var all = [], t = 0; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i), n = k.length + (localStorage.getItem(k) || '').length; t += n; all.push([k, n]); } } catch (e) {}
      all.sort(function (a, b) { return b[1] - a[1]; }); return { total: t, top: all.slice(0, 5) }; } };
  var out = function () { if (S.pending != null) S.flush(); };
  window.addEventListener('pagehide', out);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') out(); });
})();
