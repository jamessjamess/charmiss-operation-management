/* v1.10.10 — Supply SKUs are 5-digit numbers (James 8 ธ.ค. 2026: "ปรับ SKU ให้เป็น เลข 5 หลักแทน ให้สอดคล้องความสมจริงอีกหน่อย").
   code = brand digit (Charmiss 7 · Charmiss Pro 8 · Juicy Bloom 9 · Tofu Skincare 6) + category digit (FD 1 · LP 2 · CH 3 · EY 4 · PW 5 · SK 6)
   + the same 3-digit serial: CM-FD-001 → 71001 · JB-SK-002 → 96002. The data files (data/*.csv · mock-bundle.js · samples) already carry
   the new codes; this runs first, before any script reads the browser, and rewrites old codes saved there (the Ops demo · Supply settings ·
   order edits · UI state) once, so an open demo keeps working without a reset. Ops UAT SKUs (11021 … 51006) start with 1–5 and never meet these. */
(function () {
  var M = {"CM-FD-001":"71001","CM-FD-002":"71002","CM-FD-003":"71003","CM-FD-004":"71004","CM-FD-005":"71005","CM-FD-006":"71006","CM-FD-007":"71007","CM-FD-008":"71008","CM-FD-009":"71009","CM-FD-010":"71010","CM-LP-001":"72001","CM-LP-002":"72002","CM-LP-003":"72003","CM-LP-004":"72004","CM-LP-005":"72005","CM-LP-006":"72006","CM-LP-007":"72007","CM-LP-008":"72008","CM-LP-009":"72009","CM-LP-010":"72010","CM-LP-011":"72011","CM-LP-012":"72012","CM-EY-001":"74001","CM-EY-002":"74002","CM-EY-003":"74003","CM-EY-004":"74004","CM-EY-005":"74005","CM-EY-006":"74006","CM-CH-001":"73001","CM-CH-002":"73002","CM-CH-003":"73003","CM-CH-004":"73004","CM-CH-005":"73005","CM-CH-006":"73006","CM-CH-007":"73007","CM-CH-008":"73008","CM-PW-001":"75001","CM-PW-002":"75002","CM-PW-003":"75003","CM-PW-004":"75004","CM-PW-005":"75005","CM-PW-006":"75006","CM-SK-001":"76001","CM-SK-002":"76002","CM-SK-003":"76003","CP-FD-001":"81001","CP-FD-002":"81002","CP-FD-003":"81003","CP-FD-004":"81004","CP-FD-005":"81005","CP-FD-006":"81006","CP-FD-007":"81007","CP-FD-008":"81008","CP-LP-001":"82001","CP-LP-002":"82002","CP-LP-003":"82003","CP-LP-004":"82004","CP-EY-001":"84001","CP-EY-002":"84002","CP-EY-003":"84003","CP-EY-004":"84004","CP-EY-005":"84005","CP-CH-001":"83001","CP-CH-002":"83002","CP-PW-001":"85001","CP-PW-002":"85002","CP-PW-003":"85003","CP-PW-004":"85004","CP-SK-001":"86001","CP-SK-002":"86002","TF-LP-001":"62001","TF-LP-002":"62002","TF-LP-003":"62003","TF-LP-004":"62004","TF-LP-005":"62005","TF-LP-006":"62006","TF-SK-001":"66001","TF-SK-002":"66002","TF-SK-003":"66003","TF-SK-004":"66004","TF-SK-005":"66005","TF-SK-006":"66006","TF-SK-007":"66007","TF-SK-008":"66008","TF-SK-009":"66009","TF-SK-010":"66010","TF-SK-011":"66011","TF-SK-012":"66012","TF-FD-001":"61001","TF-FD-002":"61002","TF-FD-003":"61003","TF-CH-001":"63001","TF-CH-002":"63002","TF-PW-001":"65001","TF-EY-001":"64001","JB-LP-001":"92001","JB-LP-002":"92002","JB-LP-003":"92003","JB-LP-004":"92004","JB-LP-005":"92005","JB-LP-006":"92006","JB-LP-007":"92007","JB-LP-008":"92008","JB-CH-001":"93001","JB-CH-002":"93002","JB-CH-003":"93003","JB-CH-004":"93004","JB-CH-005":"93005","JB-CH-006":"93006","JB-EY-001":"94001","JB-EY-002":"94002","JB-EY-003":"94003","JB-EY-004":"94004","JB-EY-005":"94005","JB-FD-001":"91001","JB-FD-002":"91002","JB-PW-001":"95001","JB-PW-002":"95002","JB-SK-001":"96001","JB-SK-002":"96002"};
  var rx = /\b(?:CM|CP|JB|TF)-(?:FD|LP|CH|EY|PW|SK)-\d{3}\b/g;
  /* v1.10.11: saved values are JSON — a CSV line break is stored as "\n", so "\nCM-LP-002" has no word boundary before the code.
     Find candidates with a loose pattern, then rewrite each text inside the parsed value with the strict one. */
  var loose = /(?:CM|CP|JB|TF)-(?:FD|LP|CH|EY|PW|SK)-\d{3}/;
  var fix = function (s) { return s.replace(rx, function (c) { return M[c] || c; }); };
  var deep = function (v) {
    if (typeof v === 'string') return fix(v);
    if (Array.isArray(v)) return v.map(deep);
    if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) { var o = {}; for (var k in v) o[k] = deep(v[k]); return o; }
    return v;
  };
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i), v = localStorage.getItem(k), nv;
      if (!v || v.charCodeAt(0) === 1 || !loose.test(v)) continue;   // v1.10.24: a compressed save (OpsStore) is not text to rewrite
      try { nv = JSON.stringify(deep(JSON.parse(v))); } catch (e) { nv = fix(v); }
      if (nv !== v) localStorage.setItem(k, nv);
    }
  } catch (e) {}
  window.SKU5_MAP = M;
  /* v1.10.11: the Supply side also keeps imported tables and received Sales Out reports in IndexedDB — rewrite those too.
     supply/data.js waits for this promise before it reads the store, so the first Supply page never sees an old code. */
  window.SKU5_IDB = new Promise(function (done) {
    try {
      var rq = indexedDB.open('charmiss-scm', 1), t0 = setTimeout(done, 4000);
      rq.onupgradeneeded = function () { rq.result.createObjectStore('tables'); };
      rq.onerror = function () { clearTimeout(t0); done(); };
      rq.onsuccess = function () {
        var db = rq.result, tx;
        try { tx = db.transaction('tables', 'readwrite'); } catch (e) { clearTimeout(t0); db.close(); return done(); }
        var cur = tx.objectStore('tables').openCursor();
        cur.onsuccess = function () {
          var c = cur.result; if (!c) return;
          try { var j = JSON.stringify(c.value); if (j && loose.test(j)) { var n = deep(c.value); if (JSON.stringify(n) !== j) c.update(n); } } catch (e) {}
          c.continue();
        };
        tx.oncomplete = tx.onerror = tx.onabort = function () { clearTimeout(t0); db.close(); done(); };
      };
    } catch (e) { done(); }
  });
})();
