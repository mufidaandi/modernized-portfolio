# Screen patterns and App API

Copy, adapt and combine these. Every snippet uses classes that already exist in `app.css` / `patterns.css`, so screens look finished on desktop, iPad and iPhone, in light and dark mode, without new CSS.

## Contents
1. App API cheat sheet
2. View module skeleton (state, actions, re-render rules)
3. Dashboard: banner, KPI row, charts, rank list, feed, today/yesterday fallback
4. Lists: filters, tabs, chips, tables (incl. compact phone cards), search without losing focus
5. Split workspace: tile grid + side panel (bottom sheet on phones)
6. Option picker modal (variants / add-ons / quantity / note)
7. Checkout: choice cards, cash change, QR, card wait, success
8. Document / receipt + print
9. Board (kanban) with live timers
10. Detail modal: kv + timeline + actions (+ reason → approval)
11. Entity cards, stat row, callout, meter cell
12. Summary panel + counting grid (cash-up, stock count, attendance)
13. People: person cards, permission matrix, profile hero, stamp card
14. Approvals, confirmations, toasts, lock screen
15. Domain actions and the audit trail
16. Mock-data recipes

---

## 1. App API cheat sheet

**State**: `App.state` (persisted), `App.commit(why)` (save + re-render shell and view), `App.save()` (save only), `App.nextSeq('order', 10001)`, `App.currentUser()`, `App.can(perm)`, `App.staffName(id)`, `App.updateSettings(patch, label)`, `App.resetDemo(keepBranding)`.
**Audit**: `App.log(action, msg, ref, extra)` (extra: `severity:'high'|'warn'`, `approvedBy`, `before`, `after`), `App.sealAudit(list)` (generator only), `App.verifyAudit()`.
**Format**: `App.esc` (escape **every** user/data string put into HTML), `App.money(n, {whole})`, `App.compactMoney`, `App.num(n, d)`, `App.qty(n, unit)`, `App.pct(x, d)`, `App.round2`.
**Dates**: `App.MS_DAY`, `App.startOfDay(t)`, `App.dayKey(t)`, `App.fmtTime`, `App.fmtTimeS`, `App.fmtDate`, `App.fmtDateShort`, `App.fmtDay`, `App.fmtDateTime`, `App.fmtLongDate`, `App.relTime` ("5m ago"), `App.dayLabel` ("Today"/"Yesterday"/date).
**Misc**: `App.rng(seed)` → `r()`, `r.int(a,b)`, `r.pick(arr)`, `r.chance(p)`, `r.weighted(items, 'w')`; `App.fnv(str)`, `App.uid(prefix)`, `App.debounce(fn, ms)`, `App.inkFor(hex)`, `App.csv(rows)`, `App.download(name, text)`, `App.initials(name)`.
**UI**: `App.act(name, (el, e) => …)` (handles `data-action="name"` clicks anywhere), `App.ui.modal({title, subtitle, body, footer, size:'sm'|'md'|'lg', onMount(api), onClose})` → `api.$(sel)`, `api.$$(sel)`, `api.close()` (any `[data-close]` closes); `App.ui.confirm({title, message, ok, danger, onOk})`; `App.ui.toast(msg, ''|'warn'|'danger')`; `App.ui.avatar(userId, 'xs'|'sm'|'md'|'lg')`; `App.ui.badge(text, kind, icon)`; `App.ui.empty(icon, title, sub)`; `App.ui.kpi(label, value, deltaHTML, icon, sub)`; `App.ui.delta(cur, prev, {invert})`; `App.ui.table(cols, rows, opts)`; `App.ui.chart.columns(data, opts)`; `App.ui.chart.bars(data, opts)`; `App.ui.pinPad(host, pin => bool)`; `App.ui.requirePerm(perm, label, approverId => …)`; `App.ui.lock()`; `App.ui.closeAll()`.
**Shell**: `App.icon(name, cls)`, `App.logoMark(cls)`, `App.go(route)`, `App.rerender()`, `App.isEmbed`, `App.embedDevice`.
**Icons**: home register receipt box chart shield wallet users star settings lock search plus minus x trash chevronRight chevronLeft chevronDown bell sun moon phone tablet monitor check user hot iced pastry sandwich cake leaf filter download print refresh undo ban alert clock truck clipboard tag card cash qr rotate edit eye logout arrowUp arrowDown arrowRight link building palette percent devices database inbox menu grid flame sparkle upload hash calendar mail mapPin file folder message heart layers briefcase globe image book wrench award activity pie cart bed car stethoscope graduation dollar checkCircle gift. Need another? Add a 24×24 stroke path to `js/icons.js`.

## 2. View module skeleton

```js
/* js/views/orders.js */
(function () {
  const I = (n, c) => App.icon(n, c);
  const ui = { tab: 'queue', q: '', range: 'today', limit: 60 };      // screen-local UI state survives re-renders

  function listHTML() { /* … return HTML string built from App.state … */ }

  App.views.orders = {
    render(arg) {                       // arg = '#/orders/<arg>'
      return '<div class="tabs">…</div>' + '<div data-list>' + listHTML() + '</div>';
    },
    after(el) {                         // bind inputs that need live events (search, selects, file inputs)
      const s = el.querySelector('[data-search]');
      if (s) s.addEventListener('input', App.debounce(() => { ui.q = s.value; el.querySelector('[data-list]').innerHTML = listHTML(); }, 150));
    },
    tick() { /* optional: runs every 30s (live timers) */ },
  };

  App.act('orders-tab', (b) => { ui.tab = b.dataset.t; App.rerender(); });
  App.act('orders-open', (row) => openDetail(row.dataset.id));
})();
```

Rules:
- `App.commit()` re-renders the whole view, so keep transient UI state in the module-level `ui` object, not in the DOM.
- For typing (search), update only a sub-region so the input keeps focus.
- Buttons inside a clickable row: the closest `[data-action]` wins, so put `data-action` on the inner button.
- Checkbox/switch with `data-action`: the click is `preventDefault`-ed. Commit the new value in the action, and the re-render shows it.
- Add the script to `index.html` before `js/app.js`.

## 3. Dashboard

```js
'<section class="hello"><div><h2>Good morning, ' + App.esc(first) + '.</h2><p>Shift #42 open · 3 orders on the bar.</p></div>' +
  '<div class="hello-actions"><a href="#/pos" class="btn primary lg">' + I('register') + 'New sale</a>' +
  '<a href="#/orders" class="btn ghost lg">' + I('receipt') + 'Queue <span class="count">3</span></a></div></section>' +
'<section class="kpis">' +
  App.ui.kpi('Net sales today', App.money(cur), App.ui.delta(cur, prev), 'chart', 'vs same time yesterday') + … (4 tiles) +
'</section>' +
'<section class="grid-2-1">' +
  '<div class="card"><div class="card-head"><div><h3>Sales by hour</h3><p class="muted">Today · current hour highlighted</p></div>' +
    '<a class="link-btn" href="#/reports">Reports' + I('chevronRight') + '</a></div>' +
    App.ui.chart.columns(hours, { height: 210 }) + '</div>' +
  '<div class="card"><div class="card-head"><div><h3>Top sellers</h3><p class="muted">Today by quantity</p></div></div>' + rankHTML + '</div>' +
'</section>' +
'<section class="grid-3">' + three cards (App.ui.chart.bars(...), alert list with .meter, …) + '</section>' +
'<section class="card"><div class="card-head">…Recent activity…</div><div class="feed">' +
  App.state.audit.slice(-7).reverse().map((a) => App.views.activity.row(a, true)).join('') + '</div></section>'
```

- `chart.columns(data)`: `data = [{ label: '8a', value: 1200, hi: isCurrentHour, muted: isFuture, tip: '<b>8 AM</b><br>₱1,200 · 9 orders' }]`, opts `{ height, labelEvery: 3, fmt: App.compactMoney }`.
- `chart.bars(data)`: `data = [{ label, value, icon?, sub?: '38%', hi?, tip? }]`, opts `{ fmt }`.
- Rank list: `<ol class="rank"><li><span class="rank-n">1</span><span class="rank-ico">icon</span><div class="rank-main"><b>Name</b><span class="muted">₱1,240</span></div><span class="rank-qty">18<em>sold</em></span></li></ol>`.
- **Today/yesterday fallback.** If nothing has happened yet today (an early-morning demo), default to yesterday and say so:
  ```js
  const day = pick || (todayCount ? 'today' : 'yesterday');
  '<div class="filters dash-day"><div class="seg"><button class="seg-btn' + (day==='today'?' active':'') + '" data-action="dash-day" data-d="today">Today</button>' +
  '<button class="seg-btn' + (day!=='today'?' active':'') + '" data-action="dash-day" data-d="yesterday">Yesterday</button></div>' +
  (!todayCount && !pick ? '<span class="muted small">No activity yet today, so yesterday’s full day is shown.</span>' : '') + '</div>'
  ```

## 4. Lists, filters, tables

```js
'<div class="tabs scroll-x"><button class="tab-btn active" data-action="x-tab" data-t="stock">' + I('box') + 'Stock</button>…</div>' +
'<div class="filters">' +
  '<div class="seg">' + ranges.map(…'<button class="seg-btn…" data-action="x-range" data-r="7d">7 days</button>') + '</div>' +
  '<label class="search">' + I('search') + '<input type="search" placeholder="Search…" data-search value="' + App.esc(ui.q) + '"></label>' +
  '<select class="select" data-status><option value="all">All statuses</option>…</select>' +
  '<button class="btn ghost" data-action="x-export">' + I('download') + 'CSV</button>' +
'</div>' +
'<div class="chips scroll-x"><button class="chip active" data-action="x-cat" data-c="all">' + I('grid') + 'All</button>…</div>' +
'<div class="summary-strip"><span><b>128</b> orders</span><span><b>₱42,310</b> net</span></div>'
```

Tables: prefer `App.ui.table`. It writes the `data-l` labels that turn rows into cards on phones:

```js
App.ui.table([
  { label: 'Order', html: (o) => '<b class="mono">#' + o.no + '</b>' },
  { label: 'Customer', html: (o) => App.esc(o.customer) },
  { label: 'Status', html: (o) => App.ui.badge('Paid', 'good', 'check') },
  { label: 'Total', cls: 'r mono', html: (o) => App.money(o.total) },
], rows, { cls: 'compact-sm', rowAction: 'order-open', rowId: (o) => o.id, empty: ['receipt', 'No orders found', 'Try another range.'] })
```

For busy tables on phones, add `cls: 'compact-sm'` and mark the cells that matter with `cls`: `c-title` (top-left), `c-end` (top-right, e.g. total), `c-body` (full-width line, e.g. items), `c-meta` (bottom-left, e.g. time), `c-badge` (bottom-right, e.g. status). Unmarked cells are hidden on phones. Example: `{ label: 'Total', cls: 'r mono c-end', html: … }`.

Paginate long lists: show 60, then `<button class="btn ghost full" data-action="x-more">Show more (N remaining)</button>`.
Export: `App.download('client-orders.csv', App.csv([[headers], ...rows]))`, plus `App.log('export.csv', …)`.

## 5. Split workspace (POS, cart, booking basket, intake form + summary)

```js
'<div class="split' + (ui.sheet ? ' sheet-open' : '') + '">' +
  '<div class="split-main">' +
    '<div class="split-tools"><label class="search">…</label></div>' +
    '<div class="chips scroll-x">…categories…</div>' +
    '<div class="tile-grid">' + items.map((p) =>
      '<button class="tile' + (available ? '' : ' unavailable') + '" data-action="add" data-id="' + p.id + '"' + (available ? '' : ' disabled') + '>' +
        '<span class="tile-ico">' + I(p.icon) + '</span>' + (qtyInCart ? '<span class="tile-count">' + qtyInCart + '</span>' : '') +
        '<span class="tile-name">' + App.esc(p.name) + '</span>' +
        '<span class="tile-foot"><b>' + App.money(p.price, { whole: true }) + '</b>' + (available ? '<em>' + I('plus') + '</em>' : '<em class="so">Sold out</em>') + '</span>' +
      '</button>').join('') + '</div>' +
  '</div>' +
  '<div class="split-scrim" data-action="sheet"></div>' +
  '<aside class="split-side">' +
    '<div class="side-head"><button class="icon-btn side-close" data-action="sheet" aria-label="Close">' + I('chevronDown') + '</button>' +
      '<div><h3>Order <span class="mono">#10234</span></h3><span class="muted">Sam · Counter 1</span></div>' +
      '<button class="link-btn danger" data-action="clear">' + I('trash') + 'Clear</button></div>' +
    '<div class="seg full side-seg"><button class="seg-btn active">Dine-in</button><button class="seg-btn">Takeout</button></div>' +
    '<button class="side-row" data-action="pick-customer"><span class="avatar ghost">' + I('user') + '</span><div class="sr-main"><b>Walk-in</b><span class="muted">Add a member</span></div>' + I('plus') + '</button>' +
    '<div class="side-body">' + lines.map((l, i) =>
      '<div class="line-item"><div class="li-main"><b>' + App.esc(l.name) + '</b><span class="muted">Iced · Oat</span></div>' +
      '<div class="stepper sm"><button data-action="qty" data-i="' + i + '" data-d="-1">' + I(l.q === 1 ? 'trash' : 'minus') + '</button><span>' + l.q + '</span><button data-action="qty" data-i="' + i + '" data-d="1">' + I('plus') + '</button></div>' +
      '<span class="li-total mono">' + App.money(l.u * l.q) + '</span></div>').join('') + '</div>' +
    '<div class="side-foot">' +
      '<button class="side-option" data-action="discount">' + I('tag') + '<span>Add discount</span>' + I('chevronRight') + '</button>' +
      '<dl class="totals"><div><dt>Subtotal</dt><dd>…</dd></div><div class="sub"><dt>VAT (12%, incl.)</dt><dd>…</dd></div><div class="grand"><dt>Total</dt><dd>…</dd></div></dl>' +
      '<button class="btn accent xl full" data-action="charge">Charge ₱485.00</button>' +
    '</div>' +
  '</aside>' +
  '<button class="split-bar' + (lines.length ? ' show' : '') + '" data-action="sheet">' +
    '<span class="bar-count">' + I('receipt') + '3 items</span><span class="bar-total">₱485.00</span><span class="bar-go">Review' + I('chevronRight') + '</span></button>' +
'</div>'
```

```js
App.act('sheet', () => { ui.sheet = !ui.sheet; document.querySelector('.split').classList.toggle('sheet-open', ui.sheet); });
```

- The view automatically loses its padding and the panel becomes a bottom sheet at ≤ 760px; the floating bar sits above the tab bar.
- Update only the side panel, tile grid and bar on quantity changes (don't `App.rerender()` on every tap). Bump feedback: `tile.classList.remove('bump'); void tile.offsetWidth; tile.classList.add('bump')`.

## 6. Option picker modal

```js
App.ui.modal({ title: p.name, size: 'md',
  body: '<div class="opt-head"><span class="tile-ico" style="width:60px;height:60px">' + I(p.icon) + '</span><div><p class="muted">' + App.esc(p.desc) + '</p><b class="mono">' + App.money(p.price) + '</b></div></div>' +
    groups.map((g) => '<div class="opt-group"><div class="opt-title">' + g.label + (g.multi ? '<span class="muted">Optional · pick any</span>' : '') + '</div><div class="opt-grid">' +
      g.options.map((o) => '<button type="button" class="opt' + (selected ? ' active' : '') + '" data-g="' + g.id + '" data-o="' + o.id + '"><span>' + o.label + '</span>' + (o.price ? '<em>+' + App.money(o.price, { whole: true }) + '</em>' : '') + '</button>').join('') +
    '</div></div>').join('') +
    '<div class="opt-group"><div class="opt-title">Note</div><input class="input" data-note placeholder="e.g. less ice"></div>',
  footer: '<div class="stepper"><button data-qd="-1">' + I('minus') + '</button><span data-qv>1</span><button data-qd="1">' + I('plus') + '</button></div>' +
    '<button class="btn accent lg grow" data-add>Add to order · <span data-price>₱165.00</span></button>',
  onMount(api) { /* toggle .active on .opt, recompute price, api.$('[data-add]') → add line + api.close() */ },
});
```

## 7. Checkout: choice cards, cash change, QR, card, success

```js
'<div class="choice-grid">' + methods.map((m) => '<button class="choice' + (m === sel ? ' active' : '') + '" data-m="' + m + '">' + I(icon) + '<span>' + label + '</span></button>').join('') + '</div>' +
// cash
'<label class="field"><span>Cash received</span><div class="money-input"><em>₱</em><input type="number" data-tender value="500"></div></label>' +
'<div class="chips wrap"><button class="chip" data-q="485">Exact</button><button class="chip" data-q="500">₱500</button>…</div>' +
'<div class="change-due"><span>Change due</span><b data-change>₱15.00</b></div>'
// card:  '<div class="pay-wait">' + I('card') + '<b>Tap, insert or swipe</b><span class="muted">Waiting for terminal… (simulated)</span><div class="pulse"></div></div>'
// e-wallet: '<div class="pay-qr">' + qrSVG + '<div><b>Scan with GCash</b><span class="muted">…</span></div></div>'
// success modal body:
'<div class="success"><div class="success-check">' + I('check') + '</div><h3>Paid ₱485.00</h3><p class="muted">Order <b class="mono">#10234</b> sent to the bar</p>' +
'<div class="change-due big"><span>Change</span><b>₱15.00</b></div></div>' + documentHTML
```

A mock QR: a seeded 25×25 grid of random `<rect>`s plus three finder squares, in an SVG with a white background. Simulate processing with a 350–900ms spinner (`'<span class="spinner"></span>Processing…'`) before success.

## 8. Document / receipt + print

```js
'<div class="receipt">' +
  '<div class="r-logo">' + App.logoMark('r-mark') + '</div>' +
  '<div class="r-center"><b>LEGAL NAME</b><br>Address<br>TIN · phone</div><hr>' +
  '<div class="r-row b"><span>Order #10234</span><span>DINE-IN</span></div>' +
  '<div class="r-row"><span>1 × Café Latte</span><span>₱220.00</span></div><div class="r-mods">Iced, Oat milk</div><hr>' +
  '<div class="r-row total"><span>TOTAL</span><span>₱485.00</span></div>' +
  (refunded ? '<div class="r-stamp">REFUNDED</div>' : '') +
  '<hr><div class="r-center">Thank-you line</div><svg class="r-barcode" viewBox="0 0 180 30" preserveAspectRatio="none">…rects…</svg>' +
  '<div class="r-center r-small">DEMO · NOT AN OFFICIAL RECEIPT</div>' +
'</div>'
```

Print only the document: `document.getElementById('print-root').innerHTML = html; window.print();` (print CSS hides everything else). Works for invoices, tickets, prescriptions, enrollment slips and Z-readings too.

## 9. Board (kanban)

```js
'<div class="board">' + cols.map((c, i) =>
  '<div class="board-col' + (i === 0 ? ' first' : '') + '"><div class="board-head"><h3>' + c.title + '</h3><span class="count">' + c.items.length + '</span></div>' +
  (c.items.length ? c.items.map((o) =>
    '<article class="board-card' + (o.late ? ' late' : '') + (c.highlight ? ' highlight' : '') + '">' +
      '<header><b class="mono">#' + o.no + '</b><span class="badge">Dine-in</span><span class="bc-time' + (o.late ? ' late' : '') + '">' + I('clock') + mins + ' min</span></header>' +
      '<div class="bc-sub">Walk-in · Sam</div>' +
      '<ul class="bc-lines"><li><b>1×</b><div><span>Café Latte</span><em>Iced · Oat</em></div></li></ul>' +
      '<footer><button class="btn primary full" data-action="advance" data-id="' + o.id + '">' + I('check') + 'Mark ready</button></footer>' +
    '</article>').join('') : App.ui.empty('inbox', 'Nothing here')) + '</div>').join('') + '</div>'
```

Use `tick()` to refresh elapsed timers. Works for kitchen/bar queues, repair jobs, deliveries, patient flow, applications.

## 10. Detail modal

```js
App.ui.modal({ title: 'Order #10234', size: 'lg', subtitle: App.fmtLongDate(t) + ' · ' + App.fmtTime(t),
  body: '<div class="detail-split"><div class="detail-info">' +
      '<div class="detail-tags">' + App.ui.badge('Paid', 'good', 'check') + '<span class="badge">Dine-in</span></div>' +
      '<dl class="kv"><div><dt>Cashier</dt><dd>' + App.ui.avatar(id, 'xs') + 'Sam Cruz</dd></div>…</dl>' +
      '<h4 class="sec-title">Timeline</h4><ol class="timeline"><li>' + I('receipt') + '<div><b>Paid ₱485 by Cash</b><span class="muted">Nov 5, 9:41 AM · Sam</span></div></li></ol>' +
      '<div class="detail-actions"><button class="btn ghost" data-reprint>' + I('print') + 'Reprint</button><button class="btn ghost" data-refund>' + I('undo') + 'Refund</button><button class="btn danger-ghost" data-void>' + I('ban') + 'Void</button></div>' +
    '</div><div class="detail-doc">' + documentHTML + '</div></div>' });
```

Reason picker: a small modal with `<label class="radio-row"><input type="radio" name="rsn" value="…"><span>…</span></label>` rows → then `App.ui.requirePerm('refund', 'refund order #10234', (approver) => App.refundOrder(id, reason, approver))`.

## 11. Entity cards, stat row, callout, meter cell

```js
'<div class="card-grid">' + pos.map((po) =>
  '<article class="card entity-card' + (po.status === 'draft' ? ' draft' : '') + '">' +
    '<header><div><b class="mono">PO-1042</b><span class="muted">Supplier name</span></div>' + App.ui.badge('Ordered', 'info', 'truck') + '</header>' +
    '<ul class="entity-lines"><li><span>Espresso beans</span><span class="mono">7.2 kg</span></li></ul>' +
    '<footer><div><b class="mono">₱18,750</b><span class="muted small">ETA Nov 7</span></div><button class="btn accent sm" data-action="receive">Receive</button></footer>' +
  '</article>').join('') + '</div>'
// compact info card: '<article class="card entity-card compact"><header><span class="avatar ghost">…</span><div><b>Name</b><span class="muted">…</span></div></header><dl class="kv">…</dl><div class="tagrow"><span class="tag">…</span></div></article>'
// stat row (inside modals): '<div class="stat-row"><div><span class="muted">On hand</span><b class="mono">9.6 kg</b></div>…×3</div>'
// callout: '<div class="callout">New on-hand: <b class="mono">12.0 kg</b></div>'
// meter cell: '<div class="meter-cell"><span class="mono">0.9 L</span><div class="meter low"><i style="width:22%"></i></div></div>'
// media cell: '<div class="cell-media"><span class="tile-ico" style="width:34px;height:34px">' + I('hot') + '</span><div><b>Name</b><span class="muted sub">SKU</span></div></div>'
```

## 12. Summary panel + counting grid

```js
'<div class="summary-panel"><div class="sp-total"><span class="muted">Expected in drawer</span><b>₱10,535.00</b></div>' +
  '<dl class="sp-calc"><div><dt>Opening float</dt><dd>₱3,000.00</dd></div><div><dt>+ Cash sales</dt><dd>…</dd></div><div class="sep"><dt>Non-cash</dt><dd>…</dd></div></dl></div>'
// counting grid (blind count, stock take, attendance):
'<div class="count-grid">' + [1000, 500, 100].map((d) => '<label class="count-cell"><span>₱' + d + '</span><input type="number" min="0" data-d="' + d + '"><em data-dt="' + d + '">₱0</em></label>').join('') + '</div>' +
'<div class="change-due"><span>Counted total</span><b data-tot>₱0.00</b></div>'
```

Variance badge: `App.ui.badge(v ? (v > 0 ? 'Over ' : 'Short ') + App.money(Math.abs(v)) : 'Balanced', v ? 'warning' : 'good', v ? 'alert' : 'check')`.

## 13. People

```js
'<div class="person-grid">' + staff.map((s) => '<article class="card person-card' + (s.id === me.id ? ' me' : '') + '"><header>' + App.ui.avatar(s.id, 'lg') +
  '<div><b>' + App.esc(s.name) + '</b><span class="muted">' + App.ROLES[s.role].label + '</span></div>' + App.ui.badge('On shift', 'good', 'clock') + '</header><dl class="kv">…</dl></article>').join('') + '</div>'
// permission matrix cell: '<span class="perm yes">' + I('check') + '</span>' or '<span class="perm no">' + I('lock') + '</span>'
// profile hero + loyalty stamp card:
'<div class="profile-hero"><div>' + App.ui.badge('Gold member', 'warning', 'star') + '<div class="stamp-card"><span class="stamps">' + '<i class="on"></i>'.repeat(7) + '<i></i>'.repeat(3) + '</span><span>7 / 10 stamps</span></div></div><dl class="kv">…</dl></div>'
```

## 14. Approvals, confirmations, toasts, lock

```js
App.ui.requirePerm('refund', 'refund order #10234', (approverId) => {
  App.refundOrder(id, reason, approverId);                       // logs who approved
  App.ui.toast('Order #10234 refunded · logged to audit trail', 'warn');
});
App.ui.confirm({ title: 'Close shift?', message: 'Counted ₱10,520 vs expected ₱10,535.', ok: 'Close shift', danger: false, onOk: () => … });
App.ui.toast('Saved');                // '' | 'warn' | 'danger'
App.ui.lock();                        // "Who's on the counter?" + PIN pad; also bound to the avatar / sidebar user card
```

Users without the permission see a "Manager approval needed" PIN pad (demo PIN `1234`), and a wrong PIN logs `auth.failed`. This is one of the strongest demo moments: switch to a Staff user and try a refund or price change.

## 15. Domain actions and audit trail

```js
App.refundOrder = function (id, reason, approvedBy) {
  const o = App.state.orders.find((x) => x.id === id); if (!o || o.status !== 'done') return;
  o.status = 'refunded';
  o.refund = { t: Date.now(), by: App.state.session.userId, approvedBy, reason, amount: o.total };
  App.log('order.refund', 'Refunded ' + App.money(o.total) + ' · ' + reason + ' · approved by ' + App.staffName(approvedBy), '#' + o.no, { severity: 'high', approvedBy });
  App.commit('refund');
};
```

Register every action code in `App.AUDIT_ACTIONS` (`'order.refund': ['Refund', 'exceptions', 'undo', 'warning']`) and its category in `App.AUDIT_CATEGORIES`. The Audit Trail screen (`views/activity.js`) and the dashboard feed pick them up automatically. Log logins, approvals, failed PINs, money movements, price/status changes, stock adjustments, exports and settings changes.

## 16. Mock-data recipes

```js
const R = App.rng(parseInt(App.fnv(App.PROJECT.storageKey + App.dayKey(now)), 16));
// business-hour peaks
const hourW = { 7: .6, 8: 1.3, 9: 1.2, 10: .9, 11: .8, 12: 1.1, 13: 1, 14: .9, 15: 1.2, 16: 1.1, 17: .8, 18: .9, 19: 1, 20: .8, 21: .5 };
for (let d = 29; d >= 0; d--) {
  const day = today - d * App.MS_DAY, dow = new Date(day).getDay();
  const total = Math.round((dow === 0 || dow === 6 ? 150 : 105) * (0.88 + R() * 0.24));
  // per hour: n = total * w / sum(w); times within the hour; skip t > now
}
// weighted picks: products with w (popularity); R.weighted(products)
// exceptions: ~1% refunds, ~1% voids, 5–8% discounts, a few low/out-of-stock items, 1 failed-PIN event, 1–2 price changes
// "live" items: last 3–6 of today marked in-progress so boards/queues aren't empty
```

- Make derived numbers add up: shift expected cash = float + cash sales − cash refunds + pay-ins − payouts, and customer visits and spend come from their orders.
- Keep IDs human-friendly (`#10234`, `PO-1042`, `INV-2026-0042`) and use `App.nextSeq` for new ones.
- Localize names, addresses, phone formats, tax (e.g. PH VAT 12% inclusive, Senior/PWD 20% VAT-exempt; US sales tax added at checkout).
