/* ==========================================================================
   App shell (generic, do not fork per project unless needed):
   router · sidebar (desktop) · bottom tab bar + centre logo "bubble" menu
   (tablet/phone) · theme + branding · iPhone / iPad device preview.
   Driven entirely by App.NAV, App.PROJECT and App.hooks (config.js / domain.js).
   ========================================================================== */
(function () {
  const I = (n, c) => App.icon(n, c);

  const params = new URLSearchParams(location.search);
  App.isEmbed = params.has('embed');
  App.embedDevice = params.get('embed') || '';

  const MAIN = App.NAV.main;
  const MORE = App.NAV.more;
  const ALL = MAIN.concat(MORE);
  App.ROUTES = ALL;

  let route = ALL[0].id;
  let routeArg = '';

  /* ---------- Branding / theme ---------- */
  App.applyBranding = function () {
    const s = App.state.settings;
    const root = document.documentElement;
    root.style.setProperty('--accent', s.accent);
    root.style.setProperty('--accent-ink', App.inkFor(s.accent));
    if (s.chrome) root.style.setProperty('--chrome', s.chrome);
    let theme = s.theme;
    if (theme === 'system') theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    root.dataset.theme = theme;
    document.title = s.name + (App.PROJECT.product ? ' · ' + App.PROJECT.product : '');
  };

  /* ---------- Shell ---------- */
  function navLink(r, cls) {
    return '<a href="#/' + r.id + '" class="' + cls + (route === r.id ? ' active' : '') + '" data-route="' + r.id + '">' + I(r.icon) + '<span>' + r.label + '</span></a>';
  }

  function renderSidebar() {
    const s = App.state.settings;
    const u = App.currentUser();
    document.querySelector('.sidebar').innerHTML =
      '<div class="sb-brand">' + App.logoMark('sb-logo') + '<div class="sb-brand-text"><b>' + App.esc(s.name) + '</b><span>' + App.esc(s.tagline || '') + '</span></div></div>' +
      '<nav class="sb-nav"><div class="sb-label">' + App.esc(App.NAV.mainLabel) + '</div>' + MAIN.map((r) => navLink(r, 'sb-link')).join('') +
      (MORE.length ? '<div class="sb-label">' + App.esc(App.NAV.moreLabel) + '</div>' + MORE.map((r) => navLink(r, 'sb-link')).join('') : '') + '</nav>' +
      '<div class="sb-foot">' +
        (u ? '<button class="sb-user" data-action="lock" title="Switch user">' + App.ui.avatar(u.id) + '<span><b>' + App.esc(u.name) + '</b><em>' + App.esc((App.ROLES[u.role] || {}).label || u.role) + '</em></span>' + I('lock') + '</button>' : '') +
        (App.PROJECT.platform ? '<div class="sb-powered">Powered by <b>' + App.esc(App.PROJECT.platform) + '</b>' + (s.id ? ' · <code>' + App.esc(s.id) + '</code>' : '') + '</div>' : '') +
      '</div>';
  }

  function renderTopbar() {
    const r = ALL.find((x) => x.id === route) || ALL[0];
    const u = App.currentUser();
    const alerts = App.hooks.alerts ? App.hooks.alerts() : null;
    const devices = App.isEmbed ? [] : (App.PROJECT.devices || []);
    document.querySelector('.topbar').innerHTML =
      '<div class="tb-left">' +
        '<a href="#/' + ALL[0].id + '" class="tb-logo" aria-label="Home">' + App.logoMark('tb-logo-mark') + '</a>' +
        '<div class="tb-title"><h1>' + App.esc(r.title) + '</h1><span class="tb-sub" data-clock-sub>' + App.fmtLongDate(Date.now()) + '</span></div>' +
      '</div>' +
      '<div class="tb-right">' +
        '<span class="demo-tag" title="Everything on this page is sample data">' + I('database') + 'Mock data</span>' +
        (App.hooks.topbarStatus ? App.hooks.topbarStatus() : '') +
        (devices.length ?
          '<div class="seg device-seg" role="group" aria-label="Device preview">' +
            '<button class="seg-btn active" data-action="device" data-device="desktop" title="Desktop">' + I('monitor') + '<span>Desktop</span></button>' +
            (devices.includes('iphone') ? '<button class="seg-btn" data-action="device" data-device="iphone" title="Preview on iPhone">' + I('phone') + '<span>iPhone</span></button>' : '') +
            (devices.includes('ipad') ? '<button class="seg-btn" data-action="device" data-device="ipad" title="Preview on iPad (A16)">' + I('tablet') + '<span>iPad</span></button>' : '') +
          '</div>' : '') +
        '<button class="icon-btn tb-theme" data-action="theme" aria-label="Toggle dark mode">' + I(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon') + '</button>' +
        (alerts ? '<button class="icon-btn tb-bell" data-action="alerts" aria-label="Alerts">' + I('bell') + (alerts.count ? '<b class="dot-count">' + alerts.count + '</b>' : '') + '</button>' : '') +
        (u ? '<button class="tb-user" data-action="lock" title="Switch user (' + App.esc(u.name) + ')">' + App.ui.avatar(u.id) + '</button>' : '') +
      '</div>';
  }

  function renderTabbar() {
    const inMore = MORE.some((m) => m.id === route);
    const tabs = MAIN.slice(0, 4);
    document.querySelector('.tabbar').innerHTML =
      tabs.slice(0, 2).map((r) => navLink(r, 'tab')).join('') +
      '<div class="tab-center"><button class="fab' + (inMore ? ' in-more' : '') + '" data-action="fab" aria-label="More functions" aria-expanded="false"' + (MORE.length ? '' : ' disabled') + '>' +
        '<span class="fab-face fab-logo">' + App.logoMark('fab-mark') + '</span>' +
        '<span class="fab-face fab-x">' + I('x') + '</span>' +
      '</button></div>' +
      tabs.slice(2, 4).map((r) => navLink(r, 'tab')).join('');

    document.querySelector('.bubble-layer').innerHTML = '<div class="bubble-backdrop" data-action="fab-pop"></div><div class="bubbles">' +
      MORE.slice(0, 6).map((m, i) => '<a href="#/' + m.id + '" class="bubble' + (route === m.id ? ' active' : '') + '" data-bubble="' + i + '" data-route="' + m.id + '">' +
        '<span class="bubble-dot">' + I(m.icon) + '</span><span class="bubble-label">' + m.label + '</span></a>').join('') + '</div>';
    positionBubbles();
  }

  /* Bubbles fan out in arched rows of up to 3 above the logo button.
     Row 1 (closest to the thumb) gets the first items in App.NAV.more. */
  function rowsFor(n) { return n <= 3 ? [n] : n === 4 ? [2, 2] : n === 5 ? [3, 2] : [3, 3]; }
  function positionBubbles() {
    const els = Array.from(document.querySelectorAll('.bubble'));
    const w = document.documentElement.clientWidth;
    const dx = Math.max(104, Math.min(150, w * 0.3));
    let i = 0;
    rowsFor(els.length).forEach((k, row) => {
      const xs = k === 1 ? [0] : k === 2 ? [-0.62, 0.62] : [-1, 0, 1];
      xs.forEach((x) => {
        const el = els[i]; if (!el) return;
        const lift = k === 3 && x === 0 ? 16 : 0;
        el.style.setProperty('--x', (x * dx).toFixed(1) + 'px');
        el.style.setProperty('--y', (-112 - row * 112 - lift) + 'px');
        el.style.setProperty('--i', String(i));
        i++;
      });
    });
  }

  function renderSimStatus() {
    const el = document.querySelector('.sim-status');
    if (!el) return;
    const t = new Date();
    const time = t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/, '');
    const isPad = App.embedDevice === 'ipad';
    el.innerHTML =
      '<span class="ss-time">' + time + (isPad ? ' <em>' + t.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + '</em>' : '') + '</span>' +
      '<span class="ss-icons">' +
        '<svg viewBox="0 0 18 12" width="18" height="12"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg>' +
        '<svg viewBox="0 0 16 12" width="16" height="12"><path d="M8 11.5 10.4 9a3.4 3.4 0 0 0-4.8 0z M3.6 7a6.3 6.3 0 0 1 8.8 0l1.4-1.4a8.3 8.3 0 0 0-11.6 0z M.8 4.2a10.3 10.3 0 0 1 14.4 0L16 3.4A11.6 11.6 0 0 0 0 3.4z" fill="currentColor"/></svg>' +
        '<span class="ss-batt"><i></i></span>' +
      '</span>';
  }

  function renderShell() { renderSidebar(); renderTopbar(); renderTabbar(); }
  App.renderShell = renderShell;

  /* ---------- Router ---------- */
  function parseHash() {
    const h = location.hash.replace(/^#\/?/, '');
    const parts = h.split('/');
    route = ALL.some((x) => x.id === parts[0]) ? parts[0] : ALL[0].id;
    routeArg = parts[1] || '';
  }

  function renderView(keepScroll) {
    const host = document.getElementById('view');
    const v = App.views[route];
    const scroll = host.scrollTop;
    host.dataset.route = route;
    document.body.dataset.route = route;
    const r = ALL.find((x) => x.id === route);
    if (!v) {
      host.innerHTML = '<div class="view-inner">' + App.ui.empty(r ? r.icon : 'grid', (r ? r.title : 'This screen') + ' is coming next', 'Not built for this mock-up yet.') + '</div>';
      return;
    }
    host.innerHTML = '<div class="view-inner view-' + route + '">' + v.render(routeArg) + '</div>';
    if (v.after) v.after(host.firstElementChild, routeArg);
    host.scrollTop = keepScroll ? scroll : 0;
  }
  App.rerender = () => { renderShell(); renderView(true); };
  App.go = (r) => { location.hash = '#/' + r; };

  window.addEventListener('hashchange', () => {
    parseHash();
    closeFab(false);
    App.ui.closeAll();
    renderShell();
    renderView(false);
  });

  /* ---------- Centre logo button → bubbles ---------- */
  let fabOpen = false;
  function openFab() {
    fabOpen = true;
    document.body.classList.add('fab-open');
    const b = document.querySelector('.fab'); if (b) b.setAttribute('aria-expanded', 'true');
  }
  function closeFab(pop) {
    if (!fabOpen) return;
    fabOpen = false;
    const b = document.querySelector('.fab'); if (b) b.setAttribute('aria-expanded', 'false');
    if (pop) {
      document.body.classList.add('fab-popping');
      setTimeout(() => document.body.classList.remove('fab-open', 'fab-popping'), 420);
    } else {
      document.body.classList.remove('fab-open');
    }
  }
  App.act('fab', () => (fabOpen ? closeFab(true) : openFab()));
  App.act('fab-pop', () => closeFab(true));
  document.addEventListener('click', (e) => { if (e.target.closest('.bubble')) setTimeout(() => closeFab(false), 0); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && fabOpen) closeFab(true); });

  /* ---------- Topbar actions ---------- */
  App.act('lock', () => App.ui.lock());
  App.act('theme', () => {
    App.state.settings.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    App.save();
    App.applyBranding();
    App.rerender();
  });
  App.act('alerts', () => { const a = App.hooks.alerts && App.hooks.alerts(); if (a && a.open) a.open(); });

  /* ---------- Device preview (iPhone 16 / iPad A16) ---------- */
  const DEVICES = {
    iphone: { name: 'iPhone 16', w: 393, h: 852 },
    ipad: { name: 'iPad (A16)', w: 820, h: 1180 },
  };
  let device = null, landscape = false;

  function openDevice(d) {
    device = d;
    const stage = document.getElementById('device-stage');
    const spec = DEVICES[d];
    const land = landscape && d === 'ipad';
    const w = land ? spec.h : spec.w;
    const h = land ? spec.w : spec.h;
    const hash = location.hash || '#/' + ALL[0].id;
    const avail = App.PROJECT.devices || [];
    stage.innerHTML =
      '<div class="ds-bar">' +
        '<div class="ds-brand">' + App.logoMark('ds-logo') + '<span>Device preview</span></div>' +
        '<div class="seg" role="group">' +
          (avail.includes('iphone') ? '<button class="seg-btn' + (d === 'iphone' ? ' active' : '') + '" data-ds="iphone">' + I('phone') + '<span>iPhone 16</span></button>' : '') +
          (avail.includes('ipad') ? '<button class="seg-btn' + (d === 'ipad' ? ' active' : '') + '" data-ds="ipad">' + I('tablet') + '<span>iPad (A16)</span></button>' : '') +
        '</div>' +
        '<div class="ds-actions">' +
          '<span class="ds-dim">' + w + ' × ' + h + ' pt</span>' +
          (d === 'ipad' ? '<button class="btn ghost sm" data-ds-rotate>' + I('rotate') + (landscape ? 'Portrait' : 'Landscape') + '</button>' : '') +
          '<button class="btn primary sm" data-ds-close>' + I('monitor') + 'Back to desktop</button>' +
        '</div>' +
      '</div>' +
      '<div class="ds-canvas">' +
        '<div class="device device-' + d + (land ? ' landscape' : '') + '" style="--sw:' + w + 'px;--sh:' + h + 'px">' +
          '<div class="device-btn b1"></div><div class="device-btn b2"></div><div class="device-btn b3"></div>' +
          '<div class="device-screen">' +
            '<iframe title="' + spec.name + ' preview" src="' + location.pathname + '?embed=' + d + hash + '"></iframe>' +
            (d === 'iphone' ? '<div class="dynamic-island"></div>' : '') +
          '</div>' +
          (d === 'ipad' ? '<div class="front-cam"></div>' : '') +
        '</div>' +
        '<p class="ds-caption">' + spec.name + ' · ' + w + ' × ' + h + ' pt · fully interactive. ' + (land ? 'In landscape the iPad gets the full sidebar layout.' : 'Tap the logo in the tab bar for more functions.') + '</p>' +
      '</div>';
    stage.hidden = false;
    document.body.classList.add('previewing');
    requestAnimationFrame(() => { stage.classList.add('open'); fitDevice(); });
    stage.querySelectorAll('[data-ds]').forEach((b) => b.addEventListener('click', () => { syncHashFromFrame(); openDevice(b.dataset.ds); }));
    const rot = stage.querySelector('[data-ds-rotate]');
    if (rot) rot.addEventListener('click', () => { syncHashFromFrame(); landscape = !landscape; openDevice('ipad'); });
    stage.querySelector('[data-ds-close]').addEventListener('click', closeDevice);
    updateDeviceSeg();
  }

  function syncHashFromFrame() {
    const f = document.querySelector('#device-stage iframe');
    try { if (f && f.contentWindow.location.hash) history.replaceState(null, '', f.contentWindow.location.hash); } catch (e) { /* ignore */ }
  }

  function closeDevice() {
    syncHashFromFrame();
    const stage = document.getElementById('device-stage');
    stage.classList.remove('open');
    document.body.classList.remove('previewing');
    device = null;
    setTimeout(() => { stage.hidden = true; stage.innerHTML = ''; }, 250);
    parseHash();
    App.applyBranding();
    App.rerender();
  }

  function fitDevice() {
    const dev = document.querySelector('#device-stage .device');
    const canvas = document.querySelector('#device-stage .ds-canvas');
    if (!dev || !canvas) return;
    dev.style.transform = 'none';
    const fw = dev.offsetWidth, fh = dev.offsetHeight;
    const s = Math.min(1, (canvas.clientWidth - 48) / fw, (canvas.clientHeight - 64) / fh);
    dev.style.transform = 'scale(' + s.toFixed(3) + ')';
    dev.style.marginBottom = (-(fh * (1 - s))).toFixed(0) + 'px';
    dev.style.marginLeft = dev.style.marginRight = (-(fw * (1 - s)) / 2).toFixed(0) + 'px';
  }
  window.addEventListener('resize', () => { fitDevice(); positionBubbles(); });

  function updateDeviceSeg() {
    document.querySelectorAll('.device-seg .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.device === (device || 'desktop')));
  }

  App.act('device', (el) => {
    const d = el.dataset.device;
    if (d === 'desktop') { if (device) closeDevice(); return; }
    landscape = false;
    openDevice(d);
  });

  /* ---------- Boot ---------- */
  function boot() {
    App.load();
    if (App.isEmbed) {
      document.documentElement.classList.add('embed', 'embed-' + App.embedDevice);
      const sb = document.createElement('div'); sb.className = 'sim-status';
      document.getElementById('app').prepend(sb);
      const hi = document.createElement('div'); hi.className = 'home-indicator';
      document.getElementById('app').appendChild(hi);
      renderSimStatus();
      setInterval(renderSimStatus, 15000);
    }
    App.applyBranding();
    parseHash();
    renderShell();
    renderView(false);

    App.on((why) => {
      if (why === 'settings' || why === 'reset' || why === 'sync') App.applyBranding();
      renderShell();
      renderView(true);
    });

    setInterval(() => {
      const el = document.querySelector('[data-clock-sub]');
      if (el) el.textContent = App.fmtLongDate(Date.now());
      if (App.views[route] && App.views[route].tick) App.views[route].tick();
    }, 30000);

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (App.state.settings.theme === 'system') { App.applyBranding(); App.rerender(); }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
