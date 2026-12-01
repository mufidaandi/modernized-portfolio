/* ==========================================================================
   MOCK DATA GENERATOR (project-specific: rewrite for each client).
   Rules that make a mock-up feel real:
   - Deterministic: seed the RNG from the date so a reload shows the same data.
   - Relative to today: ~30 days of history up to "now", so dashboards are live.
   - Plausible: real-sounding names, local prices, business-hour peaks, a few
     exceptions (cancellations, refunds, low stock…) so every screen has content.
   - Everything a screen shows must come from App.state (no hard-coded rows in views).
   The EXAMPLE below ("requests") only exists so the starter renders. Replace it.
   ========================================================================== */
(function () {
  App.SEED_STAFF = [
    { id: 'u1', name: 'Alex Rivera', role: 'owner' },
    { id: 'u2', name: 'Sam Cruz', role: 'manager' },
    { id: 'u3', name: 'Jamie Lee', role: 'staff' },
    { id: 'u4', name: 'Robin Tan', role: 'staff' },
  ];

  App.generateData = function (settings) {
    const now = Date.now();
    const today = App.startOfDay(now);
    const R = App.rng(parseInt(App.fnv(App.PROJECT.storageKey + App.dayKey(now)), 16));
    const staff = App.SEED_STAFF.map((s) => Object.assign({ pin: App.DEMO_PIN, active: true, email: s.name.toLowerCase().replace(/\s+/g, '.') + '@example.com' }, s));
    const audit = [];
    const A = (t, user, action, msg, ref, extra) => audit.push(Object.assign({ t, user, action, msg, ref: ref || '', device: 'Desktop' }, extra || {}));

    /* ---- EXAMPLE entity: replace with the client's domain ---- */
    const names = ['Carla M.', 'Joshua V.', 'Nicole G.', 'Rafael D.', 'Patricia R.', 'Gab A.', 'Isabel F.', 'Marco B.'];
    const records = [];
    let seq = 1001;
    for (let d = 29; d >= 0; d--) {
      const day = today - d * App.MS_DAY;
      const n = R.int(6, 14);
      for (let k = 0; k < n; k++) {
        const t = day + (8 + R() * 11) * 3600000;
        if (t > now) continue;
        const status = R.chance(0.06) ? 'cancelled' : (d === 0 && R.chance(0.4)) ? 'open' : 'done';
        const r = { id: 'r' + seq, no: seq++, t, customer: R.pick(names), amount: R.int(8, 60) * 25, status, by: R.pick(['u3', 'u4']) };
        records.push(r);
        A(t, r.by, 'record.create', 'Created request #' + r.no + ' for ' + r.customer, '#' + r.no);
        if (status === 'cancelled') A(t + 600000, 'u2', 'record.cancel', 'Cancelled request #' + r.no, '#' + r.no, { severity: 'high' });
      }
    }
    staff.forEach((s) => A(today + 8 * 3600000 - R.int(1, 30) * 60000, s.id, 'auth.login', 'Signed in with PIN', ''));

    return {
      meta: { generatedFor: App.dayKey(now), seq: { record: seq } },
      settings: Object.assign({}, App.DEFAULT_SETTINGS, settings || {}),
      session: { userId: 'u2' },
      staff,
      records,
      audit: App.sealAudit(audit.filter((a) => a.t <= now)),
    };
  };
})();
