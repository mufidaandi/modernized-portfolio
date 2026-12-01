/* ==========================================================================
   PROJECT CONFIG: the one file that makes the shell belong to this client.
   Fill every {{PLACEHOLDER}}. Everything else in the shell reads from here.
   ========================================================================== */
window.App = window.App || {};
App.views = App.views || {};

App.PROJECT = {
  name: '{{BRAND_NAME}}',              // shown in sidebar, header, lock screen, title
  product: '{{PRODUCT_LABEL}}',        // e.g. "POS", "Booking", "Clinic Portal" (browser tab: "Name · Product")
  tagline: '{{TAGLINE}}',              // under the name in the sidebar, e.g. "Main Branch · Counter 1"
  storageKey: 'mockup_{{SLUG}}_v1',    // localStorage key; bump the version to force a fresh dataset
  locale: '{{LOCALE}}',                // e.g. 'en-US', 'en-PH', 'en-GB'
  currency: '{{CURRENCY_SYMBOL}}',     // e.g. '$', '₱', '€'
  platform: '{{PLATFORM_NAME}}',       // optional "Powered by …" line; '' to hide
  devices: ['iphone', 'ipad'],         // device preview buttons; [] hides them (desktop-only clients)
};

/* Values a client could edit in Settings (tenant-style). Persisted with the demo data. */
App.DEFAULT_SETTINGS = {
  id: 'tnt_{{SLUG}}_001',
  name: App.PROJECT.name,
  tagline: App.PROJECT.tagline,
  currency: App.PROJECT.currency,
  accent: '{{ACCENT_HEX}}',            // recommended accent; text on it is auto black/white
  chrome: '{{CHROME_HEX}}',            // sidebar / mobile header / tab-bar button. Keep it dark (#0b0b0b default)
  theme: 'light',                      // light | dark | system (both themes always ship)
  logo: null,                          // data URL when a logo is uploaded in Settings
};

/* Accent presets offered in Settings. First = recommended. */
App.ACCENTS = [
  { name: '{{ACCENT_NAME}}', hex: '{{ACCENT_HEX}}', note: '{{ACCENT_WHY}}' },
  { name: 'Signal Orange', hex: '#FF4F00', note: 'Warm, energetic, high contrast on black and white' },
  { name: 'Matcha', hex: '#1F8A5B', note: 'Calm, natural' },
  { name: 'Cobalt', hex: '#2F5BFF', note: 'Cool, techy, trustworthy' },
  { name: 'Volt', hex: '#C8F031', note: 'Loud, youthful' },
];

/* NAVIGATION. Mobile standard: exactly 4 main tabs + the centre logo button.
   The centre button opens the "more" functions as bubbles (2–6 of them, first = closest to the thumb).
   Desktop shows all of them in the sidebar. */
App.NAV = {
  mainLabel: '{{MAIN_SECTION_LABEL}}',   // sidebar heading, e.g. "Point of sale", "Front desk"
  moreLabel: '{{MORE_SECTION_LABEL}}',   // e.g. "Back office", "Admin"
  main: [
    { id: 'dashboard', label: 'Home', title: 'Dashboard', icon: 'home' },
    // { id: '…', label: 'Short', title: 'Page title', icon: 'iconName' },  ← 3 more
  ],
  more: [
    // { id: 'reports', label: 'Reports', title: 'Reports', icon: 'chart' },
    { id: 'activity', label: 'Audit Trail', title: 'Audit Trail', icon: 'shield' },
    { id: 'settings', label: 'Settings', title: 'Settings', icon: 'settings' },
  ],
};

/* ROLES & PERMISSIONS (optional). The first role is the most senior.
   Users without a permission get a "Manager approval" PIN pad, which is a strong demo moment.
   Leave PERMISSIONS empty to disable approvals entirely. */
App.ROLES = {
  owner: { label: 'Owner' },
  manager: { label: 'Manager' },
  staff: { label: 'Staff' },
};
App.PERMISSIONS = [
  // { key: 'refund', label: 'Refund orders', roles: ['owner', 'manager'] },
  { key: 'audit', label: 'View audit trail', roles: ['owner', 'manager'] },
  { key: 'settings', label: 'Edit business settings', roles: ['owner', 'manager'] },
];

App.DEMO_PIN = '1234';

/* Optional shell hooks (define them in js/domain.js):
   App.hooks.topbarStatus = () => '<a href="#/…" class="shift-pill on"><i></i>Shift open</a>';
   App.hooks.alerts = () => ({ count: 3, open() { … show a modal … } });
   App.hooks.greeting = () => 'Short status line for the dashboard banner'; */
App.hooks = App.hooks || {};
