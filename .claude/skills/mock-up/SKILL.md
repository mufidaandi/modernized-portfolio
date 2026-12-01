---
name: mock-up
description: Build a client-ready clickable mock-up of a business app such as a POS, booking, clinic, school, CRM, or dashboard, as a static site in ./mock-up with client branding, light and dark mode, phone and tablet preview, realistic mock data, and Vercel-ready output. Use for /mock-up, a pitch demo, or something to show a client before a build is agreed.
disable-model-invocation: true
---

# mock-up - show the client before you build

**Context reuse:** Reuse any required file already loaded in project instructions or the current session. Read it again only if absent, changed, or exact current bytes or line references are needed.

**First action:** Before project inspection, preflight, or any other tool call,
publish `running` to `syntaxis/.state/run.json` using the dashboard activity
contract in `AGENTS.md`. Use `--command mock-up --boundary reviewed` and a
generic summary such as "Building a client mock-up"; never put the client's
name or brief in activity state.

Where this sits:

    client conversation  ->  [mock-up]  ->  client demo  ->  /quote  ->  signed?  ->  /scaffold or /onboard  ->  build loop
                             (clickable     (you present)    (price      (yes)       (the real project
                              demo)                           it)                     starts here)

**This is a client-onboarding skill, outside the build and QA loops.** It needs
no plans, no scaffold, no active spec, and no branch. It never reads or writes
`syntaxis/` workflow files other than activity state, and it never creates a
feature, finding, or archive. The proportional-engineering contract governs the
real build, not this demo: the demo is a static shell with mock data, and its
job is to look and behave like a finished product.

You produce a **clickable, branded, responsive prototype** that a developer can
put in front of a client before any real build is agreed. The bar is the
"3rd Space POS" reference build (screenshots in `reference/screens/`). The
client should be able to click through realistic flows on desktop, iPhone and
iPad, in light and dark mode, with their own logo and colors, and every screen
should look like a finished product. The demo is honest about being mock data.

Why it matters: clients decide on what they can touch. A mock-up that looks
real, behaves consistently and is full of believable data wins the project.
One that has lorem ipsum, dead buttons or a broken phone layout loses it.

The output is always a static site (no build step, no framework, no backend)
in `./mock-up/`. That keeps it deployable to Vercel in one command and easy to
hand off.

`<skill-dir>` below means this skill's installed folder: `.agents/skills/mock-up`
or `.claude/skills/mock-up`, whichever exists in the project.

## What's in this skill

- `assets/template/`: a working app shell you copy and build on. It includes
  the router, desktop sidebar, mobile tab bar with the centre logo button and
  bubble menu, device preview, light/dark tokens, modal/bottom-sheet, toasts,
  PIN pad, manager approvals, lock screen, charts, tables that become cards on
  phones, a hash-chained audit trail, a branding Settings screen, and an
  example dashboard.
- `reference/design-system.md`: tokens, layout rules, the mobile bubble
  standard, components, branding (accent, chrome, logo), dark mode. **Read
  before building screens.**
- `reference/patterns.md`: copy-ready HTML/JS for every screen pattern (KPI
  rows, charts, split workspace with bottom sheet, option picker, checkout,
  receipt/document, kanban board, detail modal, approvals...) and the `App.*`
  API. **Read before building screens.**
- `reference/blueprints.md`: the 3rd Space case study, plus suggested tabs,
  bubbles, flows and demo moments for common client types. Read it when
  planning.
- `scripts/verify.mjs`: serves the folder, drives headless Chrome, screenshots
  desktop / dark / iPhone / bubbles / iPad / device stage, and reports errors
  and phone overflow. It accepts scripted flow steps. Needs Node 22+ and
  Chrome or Chromium; it installs nothing.

## Workflow

Work through these phases in order. Keep the user informed with one short line
per phase. Building takes a while and they should know where you are. Update
activity state at the blueprint approval, scaffold, verify, and hand-off
milestones.

### 1. Collect what's already known

Before asking anything, gather what the user already gave you: the `/mock-up`
arguments, earlier messages, attached images (a logo?), documents or briefs,
and files in the current directory (logo files, brand guides, requirement
docs, `syntaxis/project-plan.md` if it is filled in). Never ask a question
that's already answered. Put the answer in your plan instead.

### 2. Interview

Ask in **two short rounds**. That's enough to build something on-target
without exhausting the user. If the user says "just go" or "use defaults",
skip ahead and state your assumptions in the plan.

**Round 1: one plain-text message** with numbered open questions (skip any
already answered). Tell them short answers are fine:

1. **Project**: client or brand name, what the business does, and what this
   system is (e.g. "café POS with inventory", "clinic appointment app",
   "school enrollment portal").
2. **Client needs**: who uses it (roles, e.g. owner / manager / cashier) and
   the must-have features or modules the client asked for.
3. **Process**: the main workflow, step by step (e.g. "customer orders → pays
   → bar prepares → order is handed off → end-of-day report"). Mention any
   rules or approvals (refunds need a manager, etc.).
4. **Branding**: colors, fonts, mood, anything to avoid.
5. **Logo**: attach it or give a file path, or say "none" (a monogram is
   generated).
6. **Locale**: country / currency / language, so names, prices and formats
   are realistic.

**Round 2: discrete choices.** Use the current tool's short user-input prompt
when available (one call, up to 4 questions; put the recommended option first
and mark it "(Recommended)"). Otherwise ask the same choices as a short
numbered list.

- **Devices**: "Desktop + iPhone + iPad (Recommended)" / "Desktop + iPhone" /
  "Desktop only" / "Mobile-first (iPhone + iPad)". Mention that mobile always
  uses the bubble tab bar.
- **Default theme**: "Light (dark included) (Recommended)" / "Dark (light
  included)" / "Follow the device". Both themes always ship; this only picks
  the default.
- **Accent color**: offer your recommendation from their branding (name + hex
  + why), their main brand color, and one alternative. "Other" lets them type
  a hex. See "Accent" in `reference/design-system.md` for how to choose and
  check contrast.
- **Extras** (multi-select): "Audit trail of every action", "Roles + manager
  PIN approvals", "Reports + CSV export", "Tenant branding in Settings (for
  SaaS pitches)", "Printable documents (receipts, invoices, tickets)".
  Pre-select sensibly for the domain in the question text. Business/ops apps
  nearly always want the first three.

### 3. Blueprint, then confirm

Plan the information architecture before writing code, because the mobile
standard forces a decision. **There are exactly 4 main tabs** (the most
frequent daily tasks) **plus up to 6 bubble functions** (secondary or
back-office), and the first bubbles sit closest to the thumb. Use
`reference/blueprints.md` for domain suggestions.

Show the blueprint in chat as a compact list:

- **Main tabs (4):** name, icon and one-line purpose for each
- **Bubbles (≤6):** the same
- **Key flows to make clickable (3–5):** e.g. "new order → options → pay →
  receipt → appears in queue → audit log"
- **Mock data:** entities, volume and history length (default 30 days)
- **Demo moments:** 2–3 "wow" interactions to show the client (e.g. a staff
  role needs a manager PIN to refund; stock runs out, so an item becomes
  unavailable; brand color changes live)
- **Folder:** `./mock-up/` (if it already exists and isn't empty, ask:
  overwrite / `./mock-up-<slug>/` / cancel)

Then ask: "Build it (Recommended)" / "Change the tabs or bubbles" / "Change
features or flows". Adjust and re-confirm if asked. **Write nothing until the
user approves the blueprint.**

### 4. Scaffold

```bash
cp -R <skill-dir>/assets/template ./mock-up
```

Then:

- **`js/config.js`**: fill every `{{PLACEHOLDER}}` (name, product label,
  tagline, slug, locale, currency, accent, chrome, nav labels), set
  `App.NAV.main` (exactly 4) and `App.NAV.more` (≤6), `App.PROJECT.devices`
  (`[]` for desktop-only), roles and permissions, and the `App.ACCENTS`
  presets (yours first).
- **`index.html`**: fill the placeholders and add one `<script>` per view
  (before `app.js`). Swap the Google Fonts link if the brand has fonts.
- **Logo**: copy the original into `mock-up/assets/`, then set up
  `js/brand.js` as described in `reference/design-system.md` → "Logo". Prefer
  redrawing simple marks as a `currentColor` SVG, and **screenshot-compare it
  with the original**. Update `assets/favicon.svg`.
- **`vercel.json`** is already in the template. Keep it.

### 5. Mock data (`js/data.js`)

Replace the example generator with the client's entities. The data is what
makes the demo believable, so take it seriously:

- **Deterministic and current:** seed from the date (`App.rng`), generate ~30
  days up to *now*, and regenerate on a new day. The shell already handles
  regeneration.
- **Realistic:** local names, prices and formats; business-hour peaks;
  weekday/weekend differences; a few exceptions (cancellations, refunds,
  no-shows, low stock, overdue items) so status badges and alerts have
  something to show.
- **Linked:** entities reference each other (orders → customers → staff,
  stock → suppliers...), so detail screens and reports add up.
- **Audited:** add historic audit entries for meaningful events and seal them
  with `App.sealAudit(list)`.
- **Bounded:** keep `localStorage` under ~2–3 MB (roughly ≤5k records total).
  Store raw facts and compute summaries in views.
- **Clearly fake:** never use real customer, patient, or staff records, even
  if the client offers them. Invent plausible ones.

Put business actions in `js/domain.js`. Each one mutates `App.state`, calls
`App.log(...)`, then `App.commit()`. Define the audit vocabulary
(`App.AUDIT_ACTIONS`, `App.AUDIT_CATEGORIES`) and any shell hooks (`alerts`,
`topbarStatus`, `greeting`).

### 6. Screens (`js/views/*.js`)

Build every route in the blueprint, and keep the example dashboard only as a
pattern source. Follow `reference/patterns.md`. The essentials, and why:

- **Every button does something.** Use flows, modals, toasts and state
  changes. A dead button breaks the illusion in a live demo.
- **Every mutation is visible elsewhere.** A new order appears in history, the
  dashboard and the audit trail. That cross-screen consistency is what makes
  it feel like a real system.
- **Sensitive actions go through `App.ui.requirePerm`.** The manager-PIN
  prompt is a reliable demo moment.
- **Phones get real layouts, not shrunken desktop.** Use bottom sheets
  (automatic for modals), the split pattern for "pick items → panel", compact
  table cards (`compact-sm` or `ui.table`), 44px+ touch targets, and no
  horizontal scroll.
- **Empty states and early-hour states:** if "today" has no data yet, offer or
  fall back to "yesterday" (see patterns).
- **Light and dark:** use the CSS tokens only. Never hard-code colors in
  views, except paper documents, which stay white on purpose.
- **Copy:** use the client's vocabulary (e.g. "Covers", "Patients",
  "Enrollees"), sentence case, and no lorem ipsum. Use a "Demo"/"Mock data"
  label where something would otherwise look like a real record (receipts,
  IDs).

Put project-only styles in `css/views.css`. Don't edit `css/app.css` or
`css/patterns.css` unless a shared fix is genuinely needed.

### 7. Verify, look and fix

```bash
node <skill-dir>/scripts/verify.mjs mock-up --out <scratch>/mock-up-verify
```

`<scratch>` is a temporary directory outside the project (your tool's scratch
directory if it has one). Omit `--out` to use the OS temp directory; the
report prints the path. Never write screenshots inside `mock-up/`, because
they would ship with the deploy.

It exits non-zero if anything is wrong. Fix every reported problem. Then
**open and look at the screenshots**, because the script can't judge design.
At minimum check desktop for each screen, `iphone-*` for each main tab,
`iphone-bubbles-open`, `ipad-*`, `desktop-dark-*` and `stage-iphone`. Look for
clipped or overlapping text, cramped cards, broken alignment, unreadable dark
mode, an off-brand logo, and empty-looking screens.

Then script your key flows with `--steps flows.json` (format in the script
header; keep `flows.json` in the scratch directory too). Click through each
flow on desktop and iPhone, use `expect` to assert that state changed, and
screenshot the important moments (option sheet, checkout, success, approval
PIN pad). Iterate until the run is clean and the screenshots look like a
product you'd be proud to show.

If Chrome isn't available, say so, run `node --check` on every JS file, and
ask the user to open the preview themselves. Never install a browser or
dependency to make verification run.

### 8. Hand-off

- Write `mock-up/README.md` covering: what it is (mock data only), screens and
  features, demo PIN `1234` (if roles exist), the mobile and device preview,
  how to run it locally (`npx serve mock-up`), and how to deploy (`cd mock-up
  && vercel --prod`, or import the repo on Vercel with preset "Other", no
  build command, output `.`).
- **Never commit, push, or deploy here.** Deploying publishes the demo to the
  internet, so it needs a separate explicit yes from the user in the current
  chat. Preparing `vercel.json` is not permission to use it.
- Finish activity with `finish --status completed` and a generic summary.
- Final message to the user, short:
  - what was built (tabs, bubbles, key flows)
  - **a 5–7 step demo script** for presenting to the client (the order to
    click things in, ending on the "wow" moments)
  - assumptions to confirm (locale, invented names, placeholder legal details)
  - how to open it and how to deploy it
  - the next step: `/quote` when the client asks what the real build costs

## Defaults when the user doesn't say

| Topic | Default |
|---|---|
| Folder | `./mock-up/` |
| Devices | Desktop + iPhone 16 + iPad (A16) preview |
| Theme | Light default, dark included, toggle in the top bar and Settings |
| Chrome | Near-black `#0b0b0b` (or the brand's darkest color) |
| Accent | From the brand; black-and-white brands → a vivid accent such as Signal Orange `#FF4F00` |
| Type | Inter / Inter Tight / JetBrains Mono |
| History | 30 days, regenerated daily, deterministic |
| Roles | Owner, Manager, Staff · demo PIN `1234` |
| Extras | Audit trail, approvals, reports + CSV, branding Settings |
| Language | English, the client's locale for money and dates |

## Formatting

Format the output to match the project's conventions in
`syntaxis/context/ai-interaction.md`: concise, scannable markdown, with lists
for enumerations and tables for matrices rather than dense paragraphs.
