/* EXAMPLE dashboard: shows every core pattern (banner, KPI tiles, column chart,
   bar list, table with row action, empty state, modal form). Rewrite for the client,
   keeping the patterns. */
(function () {
  const I = (n, c) => App.icon(n, c);
  const ui = () => App.ui;

  function greeting() {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  }

  App.views.dashboard = {
    render() {
      const now = Date.now(), today = App.startOfDay(now);
      const recs = App.state.records;
      const inRange = (a, b) => recs.filter((r) => r.t >= a && r.t < b && r.status !== 'cancelled');
      const tNow = inRange(today, now + 1), tPrev = inRange(today - App.MS_DAY, now - App.MS_DAY);
      const sum = (l) => l.reduce((s, r) => s + r.amount, 0);
      const u = App.currentUser();

      const days = [];
      for (let d = 13; d >= 0; d--) {
        const a = today - d * App.MS_DAY;
        const l = inRange(a, a + App.MS_DAY);
        days.push({ label: new Date(a).toLocaleDateString(App.LOCALE(), { weekday: 'narrow' }), value: sum(l), hi: d === 0, tip: '<b>' + App.fmtDay(a) + '</b><br>' + App.money(sum(l)) + ' · ' + l.length + ' requests' });
      }
      const byCustomer = {};
      inRange(today - 29 * App.MS_DAY, now + 1).forEach((r) => { byCustomer[r.customer] = (byCustomer[r.customer] || 0) + r.amount; });
      const top = Object.entries(byCustomer).sort((a, b) => b[1] - a[1]).slice(0, 5).map((e, i) => ({ label: e[0], value: e[1], hi: i === 0 }));
      const open = recs.filter((r) => r.status === 'open').sort((a, b) => b.t - a.t);

      return '' +
        '<section class="hello"><div><h2>' + greeting() + (u ? ', ' + App.esc(u.name.split(' ')[0]) : '') + '.</h2>' +
          '<p>' + (App.hooks.greeting ? App.hooks.greeting() : open.length + ' open requests need attention.') + '</p></div>' +
          '<div class="hello-actions"><button class="btn primary lg" data-action="dash-new">' + I('plus') + 'New request</button></div></section>' +
        '<section class="kpis">' +
          ui().kpi('Revenue today', App.money(sum(tNow)), ui().delta(sum(tNow), sum(tPrev)), 'chart', 'vs same time yesterday') +
          ui().kpi('Requests today', App.num(tNow.length, 0), ui().delta(tNow.length, tPrev.length), 'receipt', 'vs yesterday') +
          ui().kpi('Open', App.num(open.length, 0), '', 'clock', 'waiting') +
          ui().kpi('Avg value', App.money(tNow.length ? sum(tNow) / tNow.length : 0), '', 'tag', 'per request') +
        '</section>' +
        '<section class="grid-2-1">' +
          '<div class="card"><div class="card-head"><div><h3>Revenue by day</h3><p class="muted">Last 14 days · today highlighted</p></div></div>' + ui().chart.columns(days, { height: 210 }) + '</div>' +
          '<div class="card"><div class="card-head"><div><h3>Top customers</h3><p class="muted">Last 30 days</p></div></div>' + (top.length ? ui().chart.bars(top) : ui().empty('users', 'No data yet')) + '</div>' +
        '</section>' +
        '<section class="card"><div class="card-head"><div><h3>Open requests</h3><p class="muted">Tap a row to complete it</p></div></div>' +
          ui().table([
            { label: 'Request', html: (r) => '<b class="mono">#' + r.no + '</b>' },
            { label: 'Customer', html: (r) => App.esc(r.customer) },
            { label: 'Created', html: (r) => App.relTime(r.t) },
            { label: 'Status', html: () => ui().badge('Open', 'info', 'clock') },
            { label: 'Amount', cls: 'r mono', html: (r) => App.money(r.amount) },
          ], open, { rowAction: 'dash-complete', rowId: (r) => r.id, empty: ['checkCircle', 'All caught up', 'No open requests right now.'] }) +
        '</section>';
    },
  };

  App.act('dash-complete', (el) => {
    const r = App.state.records.find((x) => x.id === el.dataset.id);
    App.ui.confirm({ title: 'Complete #' + r.no + '?', message: App.esc(r.customer) + ' · ' + App.money(r.amount), ok: 'Mark complete', onOk: () => { App.completeRecord(r.id); App.ui.toast('Request #' + r.no + ' completed'); } });
  });

  App.act('dash-new', () => {
    App.ui.modal({
      title: 'New request', size: 'sm',
      body: '<label class="field"><span>Customer</span><input class="input" data-c placeholder="Name"></label>' +
        '<label class="field"><span>Amount</span><div class="money-input"><em>' + App.state.settings.currency + '</em><input type="number" min="0" data-a value="500"></div></label>',
      footer: '<button class="btn ghost" data-close>Cancel</button><button class="btn accent" data-ok>Create</button>',
      onMount(api) {
        api.$('[data-ok]').addEventListener('click', () => {
          const c = api.$('[data-c]').value.trim(); if (!c) return api.$('[data-c]').focus();
          api.close();
          const r = App.createRecord(c, Number(api.$('[data-a]').value) || 0);
          App.ui.toast('Request #' + r.no + ' created');
        });
      },
    });
  });
})();
