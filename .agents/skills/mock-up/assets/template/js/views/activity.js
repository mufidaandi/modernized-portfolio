/* Audit trail: append-only, hash-chained log of every action (generic; vocabulary in domain.js). */
(function () {
  const I = (n, c) => App.icon(n, c);
  const ui = { cat: 'all', user: 'all', range: '7d', q: '', limit: 100, verified: null };
  const meta = (a) => (App.AUDIT_ACTIONS || {})[a] || [a, 'other', 'grid', ''];

  function row(e, compact) {
    const m = meta(e.action);
    const sev = e.severity === 'high' ? ' sev-high' : e.severity === 'warn' ? ' sev-warn' : '';
    if (compact) {
      return '<button class="feed-row' + sev + '" data-action="audit-open" data-id="' + e.id + '">' + App.ui.avatar(e.user, 'sm') +
        '<div class="fr-main"><div><b>' + App.esc(App.staffName(e.user)) + '</b> ' + App.ui.badge(m[0], m[3], m[2]) + '</div><span>' + App.esc(e.msg) + '</span></div>' +
        '<span class="fr-time muted">' + App.relTime(e.t) + '</span></button>';
    }
    return '<tr class="' + sev.trim() + '" data-action="audit-open" data-id="' + e.id + '" tabindex="0">' +
      '<td data-l="Time" class="nowrap">' + App.fmtDateShort(e.t) + ' <span class="mono">' + App.fmtTimeS(e.t) + '</span></td>' +
      '<td data-l="User"><span class="who">' + App.ui.avatar(e.user, 'xs') + App.esc(App.staffName(e.user)) + '</span></td>' +
      '<td data-l="Action">' + App.ui.badge(m[0], m[3], m[2]) + '</td>' +
      '<td data-l="Details" class="wrap">' + App.esc(e.msg) + '</td>' +
      '<td data-l="Ref" class="mono small">' + App.esc(e.ref) + '</td>' +
      '<td data-l="Device" class="small">' + App.esc(e.device || '') + '</td>' +
      '<td data-l="Hash" class="mono small hash">' + e.hash + '</td></tr>';
  }

  function filtered() {
    const today = App.startOfDay(Date.now());
    const from = ui.range === 'today' ? today : ui.range === '7d' ? today - 6 * App.MS_DAY : 0;
    const q = ui.q.toLowerCase();
    const out = [];
    const log = App.state.audit;
    for (let i = log.length - 1; i >= 0; i--) {
      const e = log[i];
      if (e.t < from) break;
      if (ui.cat !== 'all' && meta(e.action)[1] !== ui.cat) continue;
      if (ui.user !== 'all' && e.user !== ui.user) continue;
      if (q && !(e.msg.toLowerCase().includes(q) || e.ref.toLowerCase().includes(q) || e.hash.includes(q))) continue;
      out.push(e);
    }
    return out;
  }

  function resultsHTML() {
    const list = filtered();
    const shown = list.slice(0, ui.limit);
    return '<div class="summary-strip"><span><b>' + App.num(list.length, 0) + '</b> entries</span>' +
      '<span><b>' + list.filter((e) => e.severity === 'high').length + '</b> high-risk</span>' +
      '<span><b>' + list.filter((e) => e.action === 'auth.override').length + '</b> approvals</span></div>' +
      (shown.length ? '<div class="table-wrap"><table class="table audit-table"><thead><tr><th>Time</th><th>User</th><th>Action</th><th>Details</th><th>Ref</th><th>Device</th><th>Hash</th></tr></thead><tbody>' +
        shown.map((e) => row(e)).join('') + '</tbody></table></div>' +
        (list.length > shown.length ? '<button class="btn ghost full" data-action="audit-more">Show more (' + (list.length - shown.length) + ' remaining)</button>' : '')
      : App.ui.empty('shield', 'No entries match these filters'));
  }

  App.views.activity = {
    row,
    render() {
      if (!App.can('audit')) return '<div class="card locked">' + App.ui.empty('lock', 'The audit trail is visible to managers only', 'Every action is still being recorded.') + '<button class="btn primary" data-action="lock">' + I('lock') + 'Switch user</button></div>';
      const v = ui.verified;
      return '' +
        '<section class="integrity' + (v ? (v.ok ? ' ok' : ' bad') : '') + '">' +
          '<div class="int-icon">' + I(v && !v.ok ? 'alert' : 'shield') + '</div>' +
          '<div class="int-text"><b>' + (v ? (v.ok ? 'Chain verified: no entries altered or removed' : 'Chain broken at entry ' + v.index) : 'Tamper-evident log') + '</b>' +
          '<span>' + (v && v.ok ? App.num(v.count, 0) + ' entries · head hash <code>' + v.head + '</code> · checked ' + App.fmtTimeS(v.at) : 'Each entry is hashed together with the one before it, so any edit or deletion breaks the chain.') + '</span></div>' +
          '<button class="btn ' + (v && v.ok ? 'ghost' : 'primary') + '" data-action="audit-verify">' + I('refresh') + (v ? 'Verify again' : 'Verify chain') + '</button>' +
        '</section>' +
        '<div class="filters">' +
          '<label class="search">' + I('search') + '<input type="search" placeholder="Search details, ref or hash" value="' + App.esc(ui.q) + '" data-a-search></label>' +
          '<select class="select" data-a-user aria-label="User"><option value="all">All users</option>' + (App.state.staff || []).map((s) => '<option value="' + s.id + '"' + (ui.user === s.id ? ' selected' : '') + '>' + App.esc(s.name) + '</option>').join('') + '</select>' +
          '<div class="seg">' + [['today', 'Today'], ['7d', '7 days'], ['all', '30 days']].map((r) => '<button class="seg-btn' + (ui.range === r[0] ? ' active' : '') + '" data-action="audit-range" data-r="' + r[0] + '">' + r[1] + '</button>').join('') + '</div>' +
          '<button class="btn ghost" data-action="audit-export">' + I('download') + 'CSV</button>' +
        '</div>' +
        '<div class="chips scroll-x">' + (App.AUDIT_CATEGORIES || [['all', 'All']]).map((c) => '<button class="chip' + (ui.cat === c[0] ? ' active' : '') + '" data-action="audit-cat" data-c="' + c[0] + '">' + c[1] + '</button>').join('') + '</div>' +
        '<div data-a-results>' + resultsHTML() + '</div>';
    },
    after(el) {
      const s = el.querySelector('[data-a-search]');
      if (s) s.addEventListener('input', App.debounce(() => { ui.q = s.value; ui.limit = 100; el.querySelector('[data-a-results]').innerHTML = resultsHTML(); }, 180));
      const u = el.querySelector('[data-a-user]');
      if (u) u.addEventListener('change', () => { ui.user = u.value; el.querySelector('[data-a-results]').innerHTML = resultsHTML(); });
    },
  };

  App.act('audit-cat', (b) => { ui.cat = b.dataset.c; ui.limit = 100; App.rerender(); });
  App.act('audit-range', (b) => { ui.range = b.dataset.r; ui.limit = 100; App.rerender(); });
  App.act('audit-more', () => { ui.limit += 100; const r = document.querySelector('[data-a-results]'); if (r) r.innerHTML = resultsHTML(); });
  App.act('audit-verify', (b) => {
    b.disabled = true;
    b.innerHTML = '<span class="spinner"></span>Verifying ' + App.num(App.state.audit.length, 0) + ' entries…';
    setTimeout(() => { ui.verified = Object.assign(App.verifyAudit(), { at: Date.now() }); App.rerender(); }, 700);
  });
  App.act('audit-export', () => {
    const rows = [['Time', 'User', 'Action', 'Details', 'Ref', 'Device', 'Prev hash', 'Hash']];
    filtered().forEach((e) => rows.push([new Date(e.t).toISOString(), App.staffName(e.user), e.action, e.msg, e.ref, e.device, e.prev, e.hash]));
    App.download(App.PROJECT.storageKey + '-audit.csv', App.csv(rows));
    App.log('export.csv', 'Exported ' + (rows.length - 1) + ' audit entries', 'Audit'); App.save();
  });
  App.act('audit-open', (el) => {
    const e = App.state.audit.find((x) => x.id === el.dataset.id); if (!e) return;
    App.ui.modal({
      title: meta(e.action)[0], size: 'md', subtitle: App.fmtLongDate(e.t) + ' · ' + App.fmtTimeS(e.t),
      body: '<p class="audit-msg">' + App.esc(e.msg) + '</p><dl class="kv">' +
        '<div><dt>User</dt><dd>' + App.ui.avatar(e.user, 'xs') + App.esc(App.staffName(e.user)) + '</dd></div>' +
        '<div><dt>Action code</dt><dd class="mono">' + App.esc(e.action) + '</dd></div>' +
        '<div><dt>Reference</dt><dd>' + App.esc(e.ref || '—') + '</dd></div>' +
        '<div><dt>Device</dt><dd>' + App.esc(e.device || '—') + '</dd></div>' +
        (e.approvedBy ? '<div><dt>Approved by</dt><dd>' + App.esc(App.staffName(e.approvedBy)) + '</dd></div>' : '') +
        (e.before != null ? '<div><dt>Before → after</dt><dd class="mono">' + App.esc(String(e.before)) + ' → ' + App.esc(String(e.after)) + '</dd></div>' : '') +
        '<div><dt>Previous hash</dt><dd class="mono">' + e.prev + '</dd></div>' +
        '<div><dt>Entry hash</dt><dd class="mono"><b>' + e.hash + '</b></dd></div></dl>',
      footer: '<button class="btn primary" data-close>Close</button>',
    });
  });
})();
