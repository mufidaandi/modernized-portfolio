/* ==========================================================================
   UI primitives: modal / bottom-sheet, toast, tooltip, PIN pad, approvals,
   lock screen and lightweight HTML charts.
   ========================================================================== */
(function () {
  const ui = (App.ui = {});
  const I = (n, c) => App.icon(n, c);

  /* ---------- Action dispatch (event delegation) ---------- */
  App.actions = {};
  App.act = (name, fn) => { App.actions[name] = fn; };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const fn = App.actions[el.dataset.action];
    if (fn) { e.preventDefault(); fn(el, e); }
  });

  /* ---------- Modal (renders as a bottom sheet on phones) ---------- */
  const stack = [];
  ui.modal = function (opts) {
    const root = document.getElementById('overlay-root');
    const wrap = document.createElement('div');
    wrap.className = 'modal-wrap' + (opts.size ? ' modal-' + opts.size : '');
    wrap.innerHTML =
      '<div class="modal-backdrop" data-close></div>' +
      '<div class="modal" role="dialog" aria-modal="true" aria-label="' + App.esc(opts.title || '') + '">' +
        '<div class="sheet-grip" aria-hidden="true"></div>' +
        (opts.title ? '<header class="modal-head"><div><h3>' + App.esc(opts.title) + '</h3>' + (opts.subtitle ? '<p class="muted">' + opts.subtitle + '</p>' : '') + '</div>' +
          '<button class="icon-btn" data-close aria-label="Close">' + I('x') + '</button></header>' : '') +
        '<div class="modal-body">' + (opts.body || '') + '</div>' +
        (opts.footer ? '<footer class="modal-foot">' + opts.footer + '</footer>' : '') +
      '</div>';
    root.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add('open'));
    const api = {
      el: wrap,
      $: (s) => wrap.querySelector(s),
      $$: (s) => Array.from(wrap.querySelectorAll(s)),
      close() {
        if (api.closed) return; api.closed = true;
        wrap.classList.remove('open');
        stack.splice(stack.indexOf(api), 1);
        setTimeout(() => wrap.remove(), 260);
        opts.onClose && opts.onClose();
      },
    };
    wrap.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) api.close(); });
    stack.push(api);
    opts.onMount && opts.onMount(api);
    return api;
  };
  ui.closeAll = () => stack.slice().forEach((m) => m.close());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && stack.length) stack[stack.length - 1].close(); });

  ui.confirm = function (opts) {
    const m = ui.modal({
      title: opts.title, size: 'sm',
      body: '<p>' + opts.message + '</p>',
      footer: '<button class="btn ghost" data-close>Cancel</button><button class="btn ' + (opts.danger ? 'danger' : 'primary') + '" data-ok>' + App.esc(opts.ok || 'Confirm') + '</button>',
    });
    m.$('[data-ok]').addEventListener('click', () => { m.close(); opts.onOk && opts.onOk(); });
  };

  /* ---------- Toast ---------- */
  ui.toast = function (msg, kind) {
    const host = document.getElementById('toast-root');
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.innerHTML = I(kind === 'warn' ? 'alert' : kind === 'danger' ? 'ban' : 'check') + '<span>' + msg + '</span>';
    host.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2800);
  };

  /* ---------- Tooltip for charts (hover + tap) ---------- */
  let tipEl;
  function showTip(target, x, y) {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tip'; document.body.appendChild(tipEl); }
    tipEl.innerHTML = target.dataset.tip;
    tipEl.classList.add('show');
    const r = tipEl.getBoundingClientRect();
    let left = x - r.width / 2, top = y - r.height - 12;
    left = Math.max(8, Math.min(window.innerWidth - r.width - 8, left));
    if (top < 8) top = y + 16;
    tipEl.style.transform = 'translate(' + left + 'px,' + top + 'px)';
  }
  document.addEventListener('pointermove', (e) => {
    const t = e.target.closest && e.target.closest('[data-tip]');
    if (t) showTip(t, e.clientX, e.clientY); else if (tipEl) tipEl.classList.remove('show');
  });
  document.addEventListener('pointerdown', (e) => {
    const t = e.target.closest && e.target.closest('[data-tip]');
    if (t && e.pointerType !== 'mouse') showTip(t, e.clientX, e.clientY);
  });
  document.addEventListener('scroll', () => tipEl && tipEl.classList.remove('show'), true);

  /* ---------- Avatars ---------- */
  ui.avatar = function (id, size) {
    const s = App.state.staff.find((x) => x.id === id);
    const name = id === 'system' ? 'System' : s ? s.name : '?';
    return '<span class="avatar ' + (size || '') + (id === 'system' ? ' sys' : '') + '" title="' + App.esc(name) + '">' + (id === 'system' ? I('settings') : App.initials(name)) + '</span>';
  };

  ui.badge = function (text, kind, icon) {
    return '<span class="badge ' + (kind || '') + '">' + (icon ? I(icon) : '') + App.esc(text) + '</span>';
  };

  ui.empty = function (icon, title, sub) {
    return '<div class="empty">' + I(icon) + '<strong>' + App.esc(title) + '</strong>' + (sub ? '<span>' + sub + '</span>' : '') + '</div>';
  };

  /* ---------- PIN pad ---------- */
  ui.pinPad = function (host, onDone) {
    let v = '';
    host.innerHTML =
      '<div class="pin-dots">' + '<i></i>'.repeat(4) + '</div>' +
      '<div class="pin-pad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⌫'].map((k) => '<button type="button" class="pin-key' + (typeof k === 'string' ? ' fn' : '') + '" data-k="' + k + '">' + k + '</button>').join('') + '</div>' +
      '<p class="pin-hint">Demo PIN: <b>' + App.DEMO_PIN + '</b></p>';
    const dots = host.querySelectorAll('.pin-dots i');
    const paint = () => dots.forEach((d, i) => d.classList.toggle('on', i < v.length));
    function press(k) {
      if (k === 'C') v = '';
      else if (k === '⌫') v = v.slice(0, -1);
      else if (v.length < 4) v += k;
      paint();
      if (v.length === 4) {
        const attempt = v;
        setTimeout(() => {
          const ok = onDone(attempt);
          if (!ok) { host.querySelector('.pin-dots').classList.add('shake'); setTimeout(() => host.querySelector('.pin-dots') && host.querySelector('.pin-dots').classList.remove('shake'), 400); }
          v = ''; paint();
        }, 120);
      }
    }
    host.addEventListener('click', (e) => { const b = e.target.closest('.pin-key'); if (b) press(b.dataset.k); });
    const kd = (e) => { if (!host.isConnected) return document.removeEventListener('keydown', kd); if (/^[0-9]$/.test(e.key)) press(e.key); if (e.key === 'Backspace') press('⌫'); };
    document.addEventListener('keydown', kd);
  };

  /* Run cb(approverId) if the current user has `perm`; otherwise ask a manager to approve with PIN. */
  ui.requirePerm = function (perm, label, cb) {
    const me = App.currentUser();
    if (!me || App.can(perm, me)) return cb(me ? me.id : null);
    // Prefer middle management as approver; the top role (first key in App.ROLES) goes last.
    const order = Object.keys(App.ROLES || {});
    const rank = (r) => (order.indexOf(r) === 0 ? 99 : order.indexOf(r));
    const approvers = App.state.staff.filter((s) => App.can(perm, s) && s.active !== false).sort((a, b) => rank(a.role) - rank(b.role));
    if (!approvers.length) return ui.toast('Nobody can approve this action', 'warn');
    let chosen = approvers[0];
    const m = ui.modal({
      title: 'Manager approval needed', size: 'sm',
      subtitle: App.esc(me.name) + ' (' + App.ROLES[me.role].label + ') can’t <b>' + App.esc(label) + '</b> alone.',
      body: '<div class="approver-row">' + approvers.map((a, i) => '<button class="chip' + (i === 0 ? ' active' : '') + '" data-ap="' + a.id + '">' + ui.avatar(a.id, 'xs') + App.esc(a.name.split(' ')[0]) + '</button>').join('') + '</div><div class="pin-host"></div>',
      onMount(api) {
        api.$$('[data-ap]').forEach((b) => b.addEventListener('click', () => {
          api.$$('[data-ap]').forEach((x) => x.classList.remove('active')); b.classList.add('active');
          chosen = approvers.find((a) => a.id === b.dataset.ap);
        }));
        ui.pinPad(api.$('.pin-host'), (pin) => {
          if (pin !== chosen.pin) { App.log('auth.failed', 'Failed approval PIN for ' + chosen.name + ' (' + label + ')', '', { severity: 'high' }); App.save(); return false; }
          App.log('auth.override', chosen.name + ' approved: ' + label, '', { approvedBy: chosen.id });
          api.close();
          cb(chosen.id);
          return true;
        });
      },
    });
  };

  /* ---------- Lock / switch-user screen ---------- */
  ui.lock = function () {
    const root = document.getElementById('overlay-root');
    const el = document.createElement('div');
    el.className = 'lock-screen';
    const staff = (App.state.staff || []).filter((s) => s.active !== false);
    el.innerHTML =
      '<div class="lock-inner">' +
        '<div class="lock-brand">' + App.logoMark('lock-logo') + '<span>' + App.esc(App.state.settings.tagline || '') + '</span></div>' +
        '<div class="lock-clock"><b data-clock></b><span>' + App.fmtLongDate(Date.now()) + '</span></div>' +
        '<div class="lock-step lock-who"><h3>Who’s on the counter?</h3><div class="lock-staff">' +
          staff.map((s) => '<button class="lock-person" data-uid="' + s.id + '">' + ui.avatar(s.id, 'lg') + '<b>' + App.esc(s.name.split(' ')[0]) + '</b><span>' + App.ROLES[s.role].label + '</span></button>').join('') +
        '</div></div>' +
        '<div class="lock-step lock-pin" hidden><button class="link-btn lock-back">' + I('chevronLeft') + 'Back</button><h3 class="lock-name"></h3><div class="pin-host"></div></div>' +
      '</div>';
    root.appendChild(el);
    const tick = () => { const c = el.querySelector('[data-clock]'); if (c) c.textContent = new Date().toLocaleTimeString(App.LOCALE(), { hour: 'numeric', minute: '2-digit' }); };
    tick(); const iv = setInterval(tick, 10000);
    requestAnimationFrame(() => el.classList.add('open'));
    el.addEventListener('click', (e) => {
      const p = e.target.closest('.lock-person');
      if (p) {
        const u = staff.find((s) => s.id === p.dataset.uid);
        el.querySelector('.lock-who').hidden = true;
        const step = el.querySelector('.lock-pin'); step.hidden = false;
        step.querySelector('.lock-name').innerHTML = ui.avatar(u.id, 'md') + ' Hi, ' + App.esc(u.name.split(' ')[0]) + '. Enter your PIN';
        ui.pinPad(step.querySelector('.pin-host'), (pin) => {
          if (pin !== u.pin) { App.log('auth.failed', 'Failed PIN attempt for ' + u.name, '', { severity: 'high' }); App.save(); return false; }
          clearInterval(iv);
          el.classList.remove('open');
          setTimeout(() => el.remove(), 300);
          App.switchUser(u.id);
          ui.toast('Signed in as ' + App.esc(u.name));
          return true;
        });
      }
      if (e.target.closest('.lock-back')) {
        el.querySelector('.lock-who').hidden = false;
        const step = el.querySelector('.lock-pin'); step.hidden = true; step.querySelector('.pin-host').innerHTML = '';
      }
    });
  };

  /* ---------- Charts (HTML/CSS, responsive, with hover tooltips) ---------- */
  function niceMax(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const n = v / p;
    const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return step * p;
  }
  ui.chart = {};
  /* Column chart: data = [{label, value, tip, hi}] */
  ui.chart.columns = function (data, opts) {
    const o = opts || {};
    const raw = Math.max.apply(null, data.map((d) => d.value).concat([0]));
    const max = niceMax(raw > 0 ? raw : (o.emptyMax || 1000));
    const ticks = [0, 0.25, 0.5, 0.75, 1];
    const fmt = o.fmt || App.compactMoney;
    const every = o.labelEvery || 1;
    return '<div class="cchart" style="--ch:' + (o.height || 200) + 'px" role="img" aria-label="' + App.esc(o.aria || 'Column chart') + '">' +
      '<div class="cchart-plot">' +
        ticks.map((t) => '<div class="cgrid" style="bottom:' + (t * 100) + '%"><span>' + fmt(max * t) + '</span></div>').join('') +
        '<div class="ccols">' + data.map((d, i) =>
          '<div class="ccol' + (d.hi ? ' hi' : '') + (d.muted ? ' muted' : '') + '" data-tip="' + App.esc(d.tip || (d.label + ': ' + fmt(d.value))) + '">' +
            '<div class="ccol-bar" style="height:' + (d.value / max * 100).toFixed(2) + '%">' + (d.hi && o.labelHi ? '<span class="ccol-val">' + fmt(d.value) + '</span>' : '') + '</div>' +
            '<div class="ccol-x">' + (i % every === 0 ? App.esc(d.label) : '') + '</div>' +
          '</div>').join('') + '</div>' +
      '</div></div>';
  };
  /* Horizontal bars: data = [{label, value, sub, hi}] */
  ui.chart.bars = function (data, opts) {
    const o = opts || {};
    const max = Math.max.apply(null, data.map((d) => d.value).concat([1]));
    const fmt = o.fmt || ((v) => App.money(v, { whole: true }));
    return '<div class="hbars">' + data.map((d) =>
      '<div class="hbar" data-tip="' + App.esc((d.tip || d.label + ': ' + fmt(d.value))) + '">' +
        '<div class="hbar-label">' + (d.icon ? I(d.icon) : '') + '<span>' + App.esc(d.label) + '</span>' + (d.sub ? '<em>' + App.esc(d.sub) + '</em>' : '') + '</div>' +
        '<div class="hbar-track"><div class="hbar-fill' + (d.hi ? ' hi' : '') + '" style="width:' + (d.value > 0 ? Math.max(1.5, d.value / max * 100) : 0).toFixed(2) + '%"></div></div>' +
        '<div class="hbar-val">' + fmt(d.value) + '</div>' +
      '</div>').join('') + '</div>';
  };

  /* KPI tile. delta: ui.delta(cur, prev) or ''. */
  ui.kpi = function (label, value, delta, icon, sub) {
    return '<div class="kpi"><div class="kpi-top"><span class="kpi-label">' + label + '</span>' + (icon ? I(icon) : '') + '</div>' +
      '<div class="kpi-value">' + value + '</div><div class="kpi-foot">' + (delta || '') + (sub ? '<span class="muted">' + sub + '</span>' : '') + '</div></div>';
  };

  /* Data table that turns into stacked cards on phones.
     cols: [{ label, cls ('r' right-align, 'mono'), html: (row) => string }]
     opts: { cls, rowAction: 'action-name', rowId: (row) => id, empty: [icon, title, sub] } */
  ui.table = function (cols, rows, opts) {
    const o = opts || {};
    if (!rows.length) return ui.empty.apply(null, o.empty || ['inbox', 'Nothing here yet']);
    return '<div class="table-wrap"><table class="table ' + (o.cls || '') + '"><thead><tr>' +
      cols.map((c) => '<th class="' + (c.cls || '') + '">' + c.label + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map((r) => '<tr' + (o.rowAction ? ' data-action="' + o.rowAction + '" data-id="' + App.esc(o.rowId(r)) + '" tabindex="0"' : '') + '>' +
        cols.map((c) => '<td' + (c.label ? ' data-l="' + App.esc(c.label) + '"' : '') + ' class="' + (c.cls || '') + '">' + c.html(r) + '</td>').join('') + '</tr>').join('') +
      '</tbody></table></div>';
  };

  ui.delta = function (cur, prev, opts) {
    if (!prev) return '<span class="delta flat">—</span>';
    const d = (cur - prev) / prev;
    const up = d >= 0;
    const good = (opts && opts.invert) ? !up : up;
    return '<span class="delta ' + (Math.abs(d) < 0.005 ? 'flat' : good ? 'up' : 'down') + '">' + I(up ? 'arrowUp' : 'arrowDown') + (Math.abs(d) * 100).toFixed(1) + '%</span>';
  };
})();
