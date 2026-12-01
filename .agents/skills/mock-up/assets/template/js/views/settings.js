/* Settings: tenant branding (logo, name, accent, light/dark) + profile + demo data.
   Add project sections (tax, payment methods, opening hours…) as extra cards. */
(function () {
  const I = (n, c) => App.icon(n, c);

  /* Profile fields shown in the "Business profile" card: [settingsKey, label] */
  App.SETTINGS_FIELDS = App.SETTINGS_FIELDS || [['name', 'Display name'], ['tagline', 'Branch / workspace line']];

  App.views.settings = {
    render() {
      const s = App.state.settings;
      const custom = !App.ACCENTS.some((a) => a.hex.toLowerCase() === s.accent.toLowerCase());
      return '' +
        '<section class="tenant-hero">' +
          '<div class="th-logo">' + App.logoMark('th-mark') + '</div>' +
          '<div class="th-text"><span class="eyebrow">Workspace</span><h2>' + App.esc(s.name) + '</h2>' +
            '<p>' + (App.PROJECT.platform ? 'Each business on ' + App.esc(App.PROJECT.platform) + ' gets its own branded workspace: logo, colors, data and people. ' : '') + 'Change the branding below and the whole app updates instantly.</p>' +
            '<div class="th-meta">' + (s.id ? '<span>' + I('hash') + '<code>' + App.esc(s.id) + '</code></span>' : '') + '<span>' + I('database') + 'Mock data in this browser</span></div></div>' +
        '</section>' +
        '<div class="settings-grid">' +
        '<section class="card"><div class="card-head"><div><h3>' + I('palette') + 'Branding</h3><p class="muted">Sidebar, tab bar, documents and lock screen</p></div></div>' +
          '<div class="logo-row"><div class="logo-preview dark" style="background:var(--chrome)">' + App.logoMark() + '</div><div class="logo-preview light">' + App.logoMark() + '</div>' +
            '<div class="logo-actions"><label class="btn ghost">' + I('upload') + 'Upload logo<input type="file" accept="image/*" data-logo hidden></label>' +
            (s.logo ? '<button class="link-btn" data-action="set-logo-reset">Restore original mark</button>' : '<span class="muted small">PNG or SVG with a transparent background works best.</span>') + '</div></div>' +
          '<div class="field"><span>Accent color</span><div class="swatches">' +
            App.ACCENTS.map((a) => '<button class="swatch' + (a.hex.toLowerCase() === s.accent.toLowerCase() ? ' active' : '') + '" data-action="set-accent" data-hex="' + a.hex + '" style="--c:' + a.hex + '" title="' + App.esc(a.name + ': ' + a.note) + '"><i></i><span>' + App.esc(a.name) + '</span></button>').join('') +
            '<label class="swatch custom' + (custom ? ' active' : '') + '" style="--c:' + s.accent + '"><i></i><span>Custom</span><input type="color" value="' + s.accent + '" data-accent-custom></label>' +
          '</div><p class="muted small accent-note">' + App.esc((App.ACCENTS.find((a) => a.hex.toLowerCase() === s.accent.toLowerCase()) || { note: 'Custom brand color' }).note) + '</p></div>' +
          '<div class="field"><span>Appearance</span><div class="seg">' + [['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['system', 'System', 'devices']].map((t) => '<button class="seg-btn' + (s.theme === t[0] ? ' active' : '') + '" data-action="set-theme" data-t="' + t[0] + '">' + I(t[2]) + t[1] + '</button>').join('') + '</div></div>' +
          '<div class="brand-sample"><button class="btn accent">Primary action</button><span class="chip active">Selected</span><span class="badge good">' + I('check') + 'Done</span><span class="tab-sample">' + App.logoMark() + '</span></div>' +
        '</section>' +
        '<section class="card"><div class="card-head"><div><h3>' + I('building') + 'Business profile</h3><p class="muted">Shown across the app and on documents</p></div></div>' +
          App.SETTINGS_FIELDS.map((f) => '<label class="field"><span>' + App.esc(f[1]) + '</span><input class="input" data-s="' + f[0] + '" value="' + App.esc(s[f[0]] || '') + '"></label>').join('') +
          '<div class="card-actions"><button class="btn primary" data-action="settings-save">Save profile</button></div>' +
        '</section>' +
        '<section class="card"><div class="card-head"><div><h3>' + I('database') + 'Demo data</h3><p class="muted">Everything is mock data stored only in this browser</p></div></div>' +
          '<p class="muted">The sample history covers the last 30 days and regenerates each new day, or when you reset it below.</p>' +
          '<div class="card-actions"><button class="btn ghost" data-action="demo-reset" data-keep="1">' + I('refresh') + 'Reset data, keep branding</button><button class="btn danger-ghost" data-action="demo-reset">' + I('trash') + 'Reset everything</button></div>' +
        '</section>' +
        '</div>';
    },
    after(el) {
      const f = el.querySelector('[data-logo]');
      if (f) f.addEventListener('change', () => {
        const file = f.files && f.files[0]; if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const sc = Math.min(1, 320 / Math.max(img.width, img.height));
            const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            const url = c.toDataURL('image/png');
            App.ui.requirePerm('settings', 'change the logo', () => { App.updateSettings({ logo: url }, 'Uploaded a new logo'); App.ui.toast('Logo updated everywhere'); });
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
      const cc = el.querySelector('[data-accent-custom]');
      if (cc) cc.addEventListener('change', () => setAccent(cc.value));
    },
  };

  function setAccent(hex) {
    App.ui.requirePerm('settings', 'change the brand color', () => {
      const name = (App.ACCENTS.find((a) => a.hex.toLowerCase() === hex.toLowerCase()) || { name: hex }).name;
      App.updateSettings({ accent: hex }, 'Changed accent color to ' + name);
    });
  }

  App.act('set-accent', (b) => setAccent(b.dataset.hex));
  App.act('set-theme', (b) => { App.state.settings.theme = b.dataset.t; App.save(); App.applyBranding(); App.rerender(); });
  App.act('set-logo-reset', () => App.ui.requirePerm('settings', 'change the logo', () => App.updateSettings({ logo: null }, 'Restored original logo')));
  App.act('settings-save', () => {
    const patch = {};
    document.querySelectorAll('[data-s]').forEach((el) => { patch[el.dataset.s] = el.value.trim(); });
    const changed = Object.keys(patch).filter((k) => patch[k] !== App.state.settings[k]);
    if (!changed.length) return App.ui.toast('No changes to save');
    App.ui.requirePerm('settings', 'edit business settings', () => { App.updateSettings(patch, 'Updated ' + changed.join(', ')); App.ui.toast('Settings saved'); });
  });
  App.act('demo-reset', (b) => {
    const keep = !!b.dataset.keep;
    App.ui.confirm({
      title: keep ? 'Reset demo data?' : 'Reset everything?',
      message: keep ? 'All records go back to the original sample data. Branding stays.' : 'All demo data and branding go back to the defaults.',
      ok: 'Reset', danger: true,
      onOk: () => { App.resetDemo(keep); App.log('demo.reset', 'Reset demo data', 'Settings'); App.commit('reset'); App.ui.toast('Demo data reset'); },
    });
  });
})();
