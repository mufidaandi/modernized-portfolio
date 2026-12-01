# Design system

The template already implements everything here. This document explains the rules so new screens stay consistent with the shell. Reference screenshots are in `reference/screens/`. Open a few before designing (`d-dashboard.png`, `m-dashboard.png`, `m-fab-open.png`, `stage-iphone.png`, `stage-ipad.png`, `d-pos.png`, `m-cart-sheet.png`).

## Contents
1. Principles
2. Layout and breakpoints
3. The mobile standard: bubble tab bar
4. Tokens
5. Branding: accent, chrome, logo, fonts
6. Components (class catalog)
7. Status, data and charts
8. Dark mode
9. Accessibility and touch

---

## 1. Principles

- **Monochrome base, one accent.** Surfaces are white/near-black, ink is black/white, and the accent is reserved for the primary action, the current selection and highlights. Too much accent makes it look like a template; restraint makes it look premium.
- **The brand lives in the chrome.** The dark sidebar, mobile header, logo button and lock screen carry the logo. Content areas stay neutral so data reads clearly.
- **Product, not slides.** Real density, real numbers, real states (empty, loading, success, error, needs approval).
- **One system, three devices.** The same screens adapt; don't build separate mobile pages.

## 2. Layout and breakpoints

| Width | Layout |
|---|---|
| > 1024px | Desktop: dark **sidebar** (252px) with brand, nav sections and the user card + white **top bar** (title, date, "Mock data" tag, status hook, device preview switch, theme toggle, alerts bell, avatar) + scrolling content (max 1400px) |
| ≤ 1024px | Tablet/phone: dark **top header** (logo, title, icons) + **bottom tab bar** with the centre logo button. iPad portrait (820) is here; iPad landscape (1180) gets the desktop sidebar. |
| ≤ 760px | Split workspaces collapse: the side panel becomes a **bottom sheet** opened by a floating bar |
| ≤ 640px | Phone: modals become **bottom sheets**, tables become **stacked cards**, KPI tiles 2-up, filter rows wrap, search goes full width |

Content rhythm: page gap 20px (16px on phones), cards with 18px radius and 20px padding, grid helpers `.grid-2-1` (2:1) and `.grid-3`.

Safe areas: the shell handles notches and home indicators (`--safe-top`, `--safe-bottom`, plus `--sim-top` in device preview). Anything you fix to the bottom of the screen must add `var(--tabbar-h) + var(--safe-bottom)`.

## 3. The mobile standard: bubble tab bar

This is the signature interaction and is **not optional** for mobile:

- **4 tabs** (two left, two right) for the most frequent daily tasks. Labels ≤ 10 characters, one icon each.
- **Centre logo button**: a 66px dark circle with the brand mark, raised above the bar with a ring in the surface color.
- **Tap → bubbles**: the screen dims and blurs, the button turns accent with an **X**, and up to **6 function bubbles** spring out in arched rows of up to 3 (rows: 1–3 → one row, 4 → 2+2, 5 → 3+2, 6 → 3+3). The **first items in `App.NAV.more` sit closest to the thumb.** Each bubble is a white circle with an icon and a label underneath.
- **Tap X (or the backdrop)** → the bubbles **pop** (scale up, burst ring, fade) and the logo returns.
- **Tap a bubble** → navigate, and the bubbles collapse back into the button.
- On a "more" route, the button shows a small accent dot; the active bubble is filled with the accent.

All of this lives in `app.js` + `app.css`. Configure it only through `App.NAV`. If a client has more than 6 secondary functions, group them (e.g. "Reports" with sub-tabs) rather than adding bubbles.

## 4. Tokens (css/app.css)

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | #f3f3f1 | #090909 | page plane |
| `--surface` / `-2` / `-3` | #fff / #f7f7f5 / #ececea | #141414 / #1b1b1b / #252525 | cards, subtle fills, tracks |
| `--ink` / `-2` / `-3` | #0b0b0b / #4a4a46 / #85847e | #f3f3f1 / #b9b8b2 / #7f7e79 | text: primary, secondary, muted |
| `--line` / `-2` | #e5e4df / #d2d1cb | #262626 / #363636 | hairlines, input borders |
| `--chrome` | from settings | from settings | sidebar, mobile header, logo button, lock screen |
| `--accent`, `--accent-ink` | from settings | from settings | primary action fill + its text (auto black/white) |
| `--accent-soft`, `--accent-text` | derived | derived | tinted backgrounds; accent-colored text with contrast |
| `--good/-bg`, `--warn/-bg`, `--crit/-bg`, `--info/-bg` | | | status badges (always with icon + label) |
| `--r-lg/--r/--r-sm/--r-xs` | 18/14/10/7px | | radii |
| `--font`, `--font-display`, `--font-mono` | Inter, Inter Tight, JetBrains Mono | | body, headings and big numbers, codes and money columns |

Never hard-code hex colors in views; use tokens so dark mode and rebranding just work. The only exception is paper documents (`.receipt`), which are intentionally white in both themes.

## 5. Branding

### Accent
1. If the brand has a strong color, use it. If the brand is black and white (or muted), recommend **one vivid accent** that fits the mood (e.g. Signal Orange `#FF4F00` for warm/food, Cobalt `#2F5BFF` for tech/finance, Matcha `#1F8A5B` for health/eco). Explain the pick in a sentence; it also goes in `App.ACCENTS[0].note`.
2. Check contrast before committing. The accent is a fill with auto ink, so it needs ≥ 4.5:1 against its ink, and ≥ 3:1 against white if it's used for chart highlights:
   ```bash
   node -e 'const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4);return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]};const cr=(a,b)=>((Math.max(L(a),L(b))+0.05)/(Math.min(L(a),L(b))+0.05)).toFixed(2);for(const a of process.argv.slice(1))console.log(a,"vs white",cr(a,"#ffffff"),"vs black",cr(a,"#0b0b0b"))' '#FF4F00' '#2F5BFF'
   ```
   If neither black nor white text reaches 4.5:1, nudge the lightness until one does.
3. Offer 3–4 alternatives in `App.ACCENTS`. The client can switch live in Settings, which is a good demo moment.

### Chrome
Use the brand's darkest color, or near-black `#0b0b0b`. It must keep a white logo and white text readable. Don't use a light chrome: the shell is designed for light-on-dark chrome.

### Logo
Decide by looking at the logo (Read the image):
- **Simple geometric mark or wordmark** (bars, letters, a simple symbol): **redraw it as inline SVG** in `js/brand.js` → `App.BRAND.markSvg`, with `fill="currentColor"` and text knocked out via a `<mask id="__ID__">`. Measure proportions from the image, use `textLength` + `lengthAdjust="spacingAndGlyphs"` to match the letter widths, and keep the viewBox tight. Then screenshot it and compare it with the original. It adapts to the dark chrome, light paper and both themes automatically. (The 3rd Space mark was done this way; see the example in `brand.js`.)
- **Complex/illustrated/photo logo**: copy it to `assets/` and set `App.BRAND.logoSrc`. If it has an opaque background, tell the user a transparent PNG/SVG will look better, and consider setting the chrome color to the logo's background color so it blends.
- **No logo**: leave both null. A monogram of the initials is generated. Mention that the client can upload a logo in Settings during the demo.
- Always copy the original into `mock-up/assets/` (e.g. `logo-original.png`) and update `assets/favicon.svg` (mark in white on the chrome color).

### Fonts
If the brand has web fonts on Google Fonts, swap the `<link>` in `index.html` and the `--font`/`--font-display` tokens. Otherwise keep Inter/Inter Tight. Big numbers use the display face.

## 6. Components (class catalog)

Shell (`app.css`):
- Buttons: `.btn` + `.primary` (ink), `.accent` (primary action, at most one per area), `.ghost`, `.danger`, `.danger-ghost`; sizes `.sm` `.lg` `.xl`; `.full` `.grow`; `.count` pill inside.
- `.link-btn` (+ `.danger`), `.icon-btn`.
- `.seg` > `.seg-btn(.active)`: segmented control (`.seg.full` stretches; beware `.seg.full` beats a single class for width).
- `.chips(.scroll-x|.wrap)` > `.chip(.active)`: categories and filters.
- Inputs: `.search > input`, `.input`, `.select(.full)`, `.field > span + control`, `.field-row` (2-col → 1-col on phones), `.money-input > em + input`, `.switch > input + i + span`, `.radio-row`.
- `.badge` + `.good .warning .critical .info`: always include an icon (`App.ui.badge(text, kind, icon)`).
- `.avatar` + `.xs .sm .md .lg .ghost`.
- `.card` > `.card-head` (h3 + p.muted, optional link) … `.card-actions`.
- `.kpis(.small)` > `.kpi` (use `App.ui.kpi`), `.delta.up/.down/.flat`.
- `.list(.compact)` > `.list-row` (`.lr-main` b + span, `.lr-side`), `.btn-row(.selected)` for clickable rows.
- `.meter.ok/.low/.out > i[style=width]`.
- `.empty` (use `App.ui.empty(icon, title, sub)`).
- `.tabs` > `.tab-btn(.active)` with `.count`, for sub-sections inside a screen.
- `.filters` (one wrapping row above content), `.summary-strip` (b + text pairs).
- `.table-wrap > .table` with `td[data-l]` labels (phone cards); `.r`, `.c`, `.mono`, `.ellipsis`, `.strike`, `.who`.
- `.tip` via `data-tip="html"` on any element (hover/tap tooltip).
- `.spinner`, `.toast` (via `App.ui.toast`), modals (via `App.ui.modal`).

Patterns (`patterns.css`, full HTML in `patterns.md`): `.hello` banner, `.rank`, `.feed`, charts (`.cchart`, `.hbars`), `.split` workspace, `.tile-grid`/`.tile`, option picker `.opt-*`, `.choice-grid`/`.choice`, `.change-due`, `.pay-qr`, `.pay-wait`, `.success`, `.receipt` document, `.board` kanban, `.detail-split` + `.kv` + `.timeline`, `.card-grid` + `.entity-card`, `.stat-row`, `.callout`, `.meter-cell`, `.cell-media`, `.summary-panel`, `.count-grid`, `.person-grid`/`.person-card`, `.perm`, `.profile-hero`, `.stamp-card`/`.stamps`, `.integrity`, `.tenant-hero`, `.settings-grid`, `.swatches`, `.compact-sm` tables.

## 7. Status, data and charts

- Status colors are reserved for state (good / warning / critical / info) and always come with an icon and a word, never color alone.
- Numbers: money and IDs in tabular mono inside tables; big KPI values in the display face. Locale formatting comes from `App.money`, `App.num` and the `App.fmt*` helpers.
- Charts: single series in ink, with the current/top value highlighted in the accent (`hi: true`). Use columns for time (≤ 24px bars, rounded tops), horizontal bars for ranking/share, a tooltip on every mark (`tip`), and a title that names the measure. No dual axes, no pies, no rainbow palettes. If the data is a single number, use a KPI tile, not a chart.
- Labels: sentence case, no trailing colons, units in the subtitle.

## 8. Dark mode

Both themes ship, always. Toggle via the top-bar moon/sun and in Settings (Light / Dark / System). Rules:
- Use tokens only; check `desktop-dark-*` screenshots for low-contrast text, white boxes, or invisible borders.
- Chrome stays dark in both themes. The accent stays the same hex; `--accent-text` adjusts automatically.
- Paper documents stay white (they represent paper).

## 9. Accessibility and touch

- Touch targets ≥ 40px (tabs, chips, steppers, buttons). Bottom-of-screen actions must clear the home indicator.
- Every icon-only button gets an `aria-label`. Modals trap Escape. Keyboard focus shows the accent outline.
- Text contrast ≥ 4.5:1 (use `--ink-2` for secondary text, `--ink-3` only for small meta).
- No horizontal page scroll on phones; the verifier flags it.
