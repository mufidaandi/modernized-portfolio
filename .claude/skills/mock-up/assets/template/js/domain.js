/* ==========================================================================
   DOMAIN: business actions, audit vocabulary and shell hooks (project-specific).
   Every action that changes data should: mutate App.state → App.log(...) → App.commit().
   ========================================================================== */
(function () {
  /* Audit vocabulary: action code → [label, category, icon, badge kind ('', good, warning, critical, info)] */
  App.AUDIT_ACTIONS = {
    'auth.login': ['Sign in', 'access', 'user', ''],
    'auth.logout': ['Sign out', 'access', 'logout', ''],
    'auth.failed': ['Failed PIN', 'access', 'alert', 'critical'],
    'auth.override': ['Approval', 'access', 'shield', 'info'],
    'settings.update': ['Settings', 'settings', 'settings', 'info'],
    'demo.reset': ['Demo reset', 'settings', 'refresh', 'warning'],
    'export.csv': ['Export', 'settings', 'download', ''],
    // EXAMPLE domain actions (replace):
    'record.create': ['Created', 'records', 'plus', ''],
    'record.complete': ['Completed', 'records', 'check', 'good'],
    'record.cancel': ['Cancelled', 'records', 'ban', 'critical'],
  };
  /* Filter chips on the Audit Trail screen: [category, label] */
  App.AUDIT_CATEGORIES = [['all', 'All'], ['records', 'Requests'], ['access', 'Access'], ['settings', 'Settings & data']];

  /* EXAMPLE actions (replace with the client's real flows) */
  App.createRecord = function (customer, amount) {
    const no = App.nextSeq('record', 1001);
    const r = { id: 'r' + no, no, t: Date.now(), customer, amount, status: 'open', by: App.state.session.userId };
    App.state.records.push(r);
    App.log('record.create', 'Created request #' + no + ' for ' + customer, '#' + no);
    App.commit('record');
    return r;
  };
  App.completeRecord = function (id) {
    const r = App.state.records.find((x) => x.id === id); if (!r) return;
    r.status = 'done';
    App.log('record.complete', 'Completed request #' + r.no, '#' + r.no);
    App.commit('record');
  };

  /* Optional shell hooks */
  App.hooks.alerts = function () {
    const open = App.state.records.filter((r) => r.status === 'open');
    return {
      count: open.length,
      open() {
        App.ui.modal({
          title: 'Alerts', subtitle: open.length + ' open requests',
          body: '<div class="list">' + open.map((r) => '<div class="list-row"><div class="lr-main"><b>#' + r.no + ' · ' + App.esc(r.customer) + '</b><span class="muted">' + App.relTime(r.t) + '</span></div>' + App.ui.badge('Open', 'info', 'clock') + '</div>').join('') + '</div>',
        });
      },
    };
  };
})();
