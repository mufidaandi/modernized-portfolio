/* Small helpers shared by every module. */
(function () {
  const MS_DAY = 86400000;

  App.LOCALE = () => (App.PROJECT && App.PROJECT.locale) || 'en-US';

  App.esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };

  App.round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

  App.money = function (n, opts) {
    const cur = (App.state && App.state.settings.currency) || App.PROJECT.currency;
    const v = Number(n) || 0;
    const neg = v < 0;
    const digits = opts && opts.whole ? 0 : 2;
    const s = Math.abs(v).toLocaleString(App.LOCALE(), { minimumFractionDigits: digits, maximumFractionDigits: digits });
    return (neg ? '−' : '') + cur + s;
  };

  App.compactMoney = function (n) {
    const cur = (App.state && App.state.settings.currency) || App.PROJECT.currency;
    const v = Math.abs(n);
    if (v >= 1e6) return cur + (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
    if (v >= 1e4) return cur + (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    return cur + Math.round(n).toLocaleString(App.LOCALE());
  };

  App.num = function (n, d) {
    return Number(n).toLocaleString(App.LOCALE(), { minimumFractionDigits: d || 0, maximumFractionDigits: d == null ? 2 : d });
  };

  App.qty = function (n, unit) {
    const d = unit === 'pcs' ? 0 : (Math.abs(n) < 10 ? 2 : 1);
    return App.num(App.round2(n), d) + (unit ? ' ' + unit : '');
  };

  App.pct = (n, d) => (n * 100).toFixed(d == null ? 0 : d) + '%';

  App.startOfDay = function (t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  App.dayKey = function (t) {
    const d = new Date(t);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  App.MS_DAY = MS_DAY;

  App.fmtTime = (t) => new Date(t).toLocaleTimeString(App.LOCALE(), { hour: 'numeric', minute: '2-digit' });
  App.fmtTimeS = (t) => new Date(t).toLocaleTimeString(App.LOCALE(), { hour: 'numeric', minute: '2-digit', second: '2-digit' });
  App.fmtDate = (t) => new Date(t).toLocaleDateString(App.LOCALE(), { month: 'short', day: 'numeric', year: 'numeric' });
  App.fmtDateShort = (t) => new Date(t).toLocaleDateString(App.LOCALE(), { month: 'short', day: 'numeric' });
  App.fmtDay = (t) => new Date(t).toLocaleDateString(App.LOCALE(), { weekday: 'short', month: 'short', day: 'numeric' });
  App.fmtDateTime = (t) => App.fmtDateShort(t) + ', ' + App.fmtTime(t);
  App.fmtLongDate = (t) => new Date(t).toLocaleDateString(App.LOCALE(), { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  App.relTime = function (t) {
    const s = Math.round((Date.now() - t) / 1000);
    if (s < 45) return 'just now';
    const m = Math.round(s / 60);
    if (m < 60) return m + 'm ago';
    const h = Math.round(m / 60);
    if (h < 24 && App.startOfDay(t) === App.startOfDay(Date.now())) return h + 'h ago';
    const today = App.startOfDay(Date.now());
    if (t >= today - MS_DAY) return 'Yesterday, ' + App.fmtTime(t);
    return App.fmtDateTime(t);
  };

  App.dayLabel = function (t) {
    const today = App.startOfDay(Date.now());
    const d = App.startOfDay(t);
    if (d === today) return 'Today';
    if (d === today - MS_DAY) return 'Yesterday';
    return App.fmtDay(t);
  };

  App.initials = (name) => String(name || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  /* Deterministic PRNG so the mock data is stable for a given day. */
  App.rng = function (seed) {
    let a = seed >>> 0;
    const r = function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.int = (min, max) => Math.floor(r() * (max - min + 1)) + min;
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    r.chance = (p) => r() < p;
    r.weighted = function (items, key) {
      const total = items.reduce((s, it) => s + (key ? it[key] : it.w), 0);
      let x = r() * total;
      for (const it of items) { x -= key ? it[key] : it.w; if (x <= 0) return it; }
      return items[items.length - 1];
    };
    return r;
  };

  /* FNV-1a 32-bit — used for the mock tamper-evident audit chain. */
  App.fnv = function (str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(16).padStart(8, '0');
  };

  App.uid = (p) => (p || 'id') + '_' + Math.random().toString(36).slice(2, 9);

  App.debounce = function (fn, ms) {
    let t; return function () { clearTimeout(t); const a = arguments; t = setTimeout(() => fn.apply(null, a), ms); };
  };

  /* Pick black or white ink for text placed on a given background color. */
  App.inkFor = function (hex) {
    const c = hex.replace('#', '');
    const rgb = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
    const L = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
    return (L + 0.05) / 0.05 > 1.05 / (L + 0.05) ? '#0b0b0b' : '#ffffff';
  };

  App.csv = function (rows) {
    return rows.map((r) => r.map((v) => {
      const s = String(v == null ? '' : v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(',')).join('\n');
  };

  App.download = function (filename, text, type) {
    const blob = new Blob([text], { type: type || 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
})();
