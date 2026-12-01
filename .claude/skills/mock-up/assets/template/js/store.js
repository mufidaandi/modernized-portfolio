/* ==========================================================================
   Generic store: persistence, change events, current user, permissions and a
   hash-chained (tamper-evident) audit trail. Domain actions live in domain.js.
   ========================================================================== */
(function () {
  const listeners = [];
  let saveFailedOnce = false;
  const KEY = () => App.PROJECT.storageKey;

  App.on = (fn) => listeners.push(fn);
  App.emit = function (why) { listeners.forEach((fn) => { try { fn(why); } catch (e) { console.error(e); } }); };

  function readStored() {
    try { const raw = localStorage.getItem(KEY()); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  /* Mock history is generated relative to "today" and regenerated on a new day,
     so dashboards always look current. Settings (branding) survive regeneration. */
  App.load = function () {
    const stored = readStored();
    if (stored && stored.meta && stored.meta.generatedFor === App.dayKey(Date.now())) {
      App.state = stored;
    } else {
      App.state = App.generateData(Object.assign({}, App.DEFAULT_SETTINGS, stored && stored.settings));
      if (stored && stored.session) App.state.session = stored.session;
      App.saveNow();
    }
    App.state.settings = Object.assign({}, App.DEFAULT_SETTINGS, App.state.settings);
    App.state.session = App.state.session || {};
    App.state.audit = App.state.audit || [];
    App.state.meta.seq = App.state.meta.seq || {};
    return App.state;
  };

  App.saveNow = function () {
    try { localStorage.setItem(KEY(), JSON.stringify(App.state)); } catch (e) {
      if (!saveFailedOnce && App.ui) App.ui.toast('Browser storage is full or blocked. Changes last until reload.', 'warn');
      saveFailedOnce = true;
    }
  };
  App.save = App.debounce(App.saveNow, 120);
  App.commit = function (why) { App.save(); App.emit(why || 'change'); };

  App.resetDemo = function (keepBranding) {
    App.state = App.generateData(keepBranding ? App.state.settings : Object.assign({}, App.DEFAULT_SETTINGS));
    App.saveNow();
    App.emit('reset');
  };

  // Keeps the device-preview iframe and the main window in sync.
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY() || !e.newValue) return;
    try { App.state = JSON.parse(e.newValue); App.emit('sync'); } catch (err) { /* ignore */ }
  });

  /* ---------- Next id for a sequence (order numbers, ticket numbers…) ---------- */
  App.nextSeq = function (name, start) {
    const seq = App.state.meta.seq;
    if (seq[name] == null) seq[name] = start || 1001;
    return seq[name]++;
  };

  /* ---------- People & permissions ---------- */
  App.currentUser = function () {
    const staff = App.state.staff || [];
    return staff.find((s) => s.id === App.state.session.userId) || staff[0] || null;
  };
  App.staffName = function (id) {
    if (id === 'system') return 'System';
    const s = (App.state.staff || []).find((x) => x.id === id);
    return s ? s.name : 'Unknown';
  };
  App.can = function (perm, user) {
    const u = user || App.currentUser();
    if (!App.PERMISSIONS || !App.PERMISSIONS.length || !u) return true;
    const p = App.PERMISSIONS.find((x) => x.key === perm);
    return !p || p.roles.includes(u.role);
  };
  App.switchUser = function (id) {
    const prev = App.state.session.userId;
    if (prev && prev !== id) App.log('auth.logout', 'Signed out', '', { user: prev });
    App.state.session.userId = id;
    App.log('auth.login', 'Signed in with PIN', '');
    App.commit('user');
  };

  /* ---------- Audit trail ---------- */
  function hashOf(prev, e) { return App.fnv(prev + '|' + e.t + '|' + e.user + '|' + e.action + '|' + e.msg + '|' + e.ref); }

  /* Log an action. action: 'area.verb' (see App.AUDIT_ACTIONS in domain.js). */
  App.log = function (action, msg, ref, extra) {
    const a = App.state.audit;
    const prev = a.length ? a[a.length - 1].hash : '00000000';
    const e = Object.assign({ t: Date.now(), user: App.state.session.userId || 'system', action, msg, ref: ref || '', device: App.deviceLabel() }, extra || {});
    e.id = 'a' + (100000 + a.length);
    e.prev = prev;
    e.hash = hashOf(prev, e);
    a.push(e);
    return e;
  };

  /* Seal a generated (historic) audit list: sort by time and build the hash chain. */
  App.sealAudit = function (list) {
    list.sort((x, y) => x.t - y.t);
    let prev = '00000000';
    list.forEach((e, i) => { e.id = 'a' + (100000 + i); e.prev = prev; e.hash = hashOf(prev, e); prev = e.hash; });
    return list;
  };

  App.verifyAudit = function () {
    let prev = '00000000';
    const a = App.state.audit;
    for (let i = 0; i < a.length; i++) {
      if (a[i].prev !== prev || a[i].hash !== hashOf(prev, a[i])) return { ok: false, index: i, entry: a[i] };
      prev = a[i].hash;
    }
    return { ok: true, count: a.length, head: prev };
  };

  App.deviceLabel = function () {
    if (App.isEmbed) return App.embedDevice === 'ipad' ? 'iPad (A16)' : 'iPhone';
    return 'Desktop';
  };

  App.updateSettings = function (patch, label) {
    Object.assign(App.state.settings, patch);
    App.log('settings.update', label || 'Updated settings', 'Settings');
    App.commit('settings');
  };
})();
