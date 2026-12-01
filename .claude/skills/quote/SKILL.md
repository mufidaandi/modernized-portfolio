---
name: quote
description: Price the real build behind a client mock-up. Inventory its screens and flows, estimate three-point effort, apply your rate, contingency, discount, tax, and payment milestones, then write an internal costing and a client-facing quote. Use for /quote, a costing, a price estimate, or when a client asks how much it will cost.
disable-model-invocation: true
---

# quote - put a price on the mock-up

**Context reuse:** Reuse any required file already loaded in project instructions or the current session. Read it again only if absent, changed, or exact current bytes or line references are needed.

**First action:** Before project inspection, preflight, or any other tool call,
publish `running` to `syntaxis/.state/run.json` using the dashboard activity
contract in `AGENTS.md`. Use `--command quote --boundary reviewed` and a
generic summary such as "Pricing a client mock-up"; never put the client's
name, rates, or amounts in activity state.

Where this sits:

    /mock-up  ->  client demo  ->  [quote]  ->  signed?  ->  /scaffold or /onboard  ->  build loop
                                   (price       (yes)       (the real project
                                    it)                      starts here)

**This is a client-onboarding skill, outside the build and QA loops.** It
needs no plans, no scaffold, and no active spec. It never reads or writes
`syntaxis/` workflow files other than activity state, and it never creates a
branch, feature, finding, or archive.

**What gets priced.** A mock-up is a static shell with mock data. The client is
buying the real system behind it, so price the real build: persistence,
authentication, server-side rules, integrations, QA, and launch. Bill the
mock-up itself only when the user says to, as its own fixed line, often
credited back if the client signs.

`<skill-dir>` below means this skill's installed folder: `.agents/skills/quote`
or `.claude/skills/quote`, whichever exists in the project.

## Ground rules

- **Never invent commercial terms.** The rate, currency, tax, discount,
  validity, and payment terms come from the user. If the user asks you to
  suggest a rate, give a range with your reasoning and record it as an
  assumption in the costing.
- **Never do the arithmetic yourself.** Every figure comes from
  `scripts/price.mjs`. A wrong total in a quote costs the user money or
  credibility.
- **Every estimate is a range.** Give optimistic, likely, and pessimistic hours
  for each line. Hiding uncertainty in one number is how quotes go wrong.
- **Internal stays internal.** Hours, rates, overheads, contingency, and the
  effort range belong in `costing.md`. `quote.md` shows prices, scope, and
  terms only, unless the user chose to show hours.
- **Never send it.** Never email, upload, publish, or deploy a quote, and
  never place one inside `mock-up/`, because deploying the mock-up would
  publish it. The quote stays a draft until the user says it is final; it is
  not legal advice.

## Step 1 - gather what exists

- **The mock-up**, in `mock-up/` or the folder the user names. Read
  `js/config.js` (`App.PROJECT`, `App.NAV.main` and `App.NAV.more`,
  `App.ROLES`, `App.PERMISSIONS`, devices), `js/domain.js` (business actions:
  the rules the real system must enforce), `js/data.js` (entities: the data
  model), `js/views/*.js` (screens and flows), and `mock-up/README.md`. With no
  mock-up, work from the user's description or brief and say so in the
  costing.
- **`quotes/rates.md`**, if it exists: the user's own standard rates, sizing,
  and terms. It overrides `reference/sizing.md`.
- **Earlier quotes** under `quotes/`. A re-quote is a new dated folder; never
  overwrite a quote the client may already have.

Build a scope inventory: one line per screen or sub-area, key flow, role or
approval rule, cross-cutting feature (audit trail, reports and CSV, settings
and branding, printable documents, notifications), and everything the
mock-up fakes that the real system needs. See `reference/sizing.md`, "What
the mock-up fakes".

## Step 2 - ask the commercial questions

**One plain-text message** with numbered questions, skipping anything already
known. Tell the user short answers are fine:

1. **Your business**: name and contact for the quote header (or leave a
   placeholder).
2. **Rate**: hourly or day rate and currency, or per-role rates.
3. **Scope**: the whole mock-up, or an MVP? Which bubbles or modules can wait
   for a later phase?
4. **Platform**: responsive web app (what the mock-up shows), or native iOS
   and Android too?
5. **Integrations and data**: payment provider, printers or scanners, SMS or
   email, accounting, existing data to migrate, multiple branches.
6. **After launch**: hosting, maintenance retainer, warranty period, training.
7. **Terms**: tax (e.g. VAT %), discount, payment milestones, quote validity,
   team size.

Then **discrete choices**, using the current tool's short user-input prompt
when available (one call, up to 4 questions, recommended option first and
marked "(Recommended)"); otherwise ask them as a short numbered list:

- **Pricing model**: "Fixed price per phase (Recommended)" / "Time and
  materials with a range" / "Phased: MVP fixed, later phases indicative".
- **Contingency**: "Standard 15% (Recommended)" / "Low 10%, well-understood
  scope" / "High 25%, new integrations or vague scope".
- **Show hours to the client**: "No, prices only (Recommended)" / "Yes, hours
  per phase".
- **Mock-up fee**: "Credit it against the build (Recommended)" / "Bill it
  separately" / "Don't bill it".

## Step 3 - estimate

Follow `reference/sizing.md`. For each inventory line, choose a tier, then
adjust it for this client's rules (approvals, roles, edge cases visible in
`domain.js`). Order the phases the way the work would happen: foundation
first, then the main tabs, then back-office bubbles, then integrations and
launch. Put deferred modules and native apps under `addons`, and hosting or
retainers under `recurring`; neither is in the total.

Write the inputs to `quotes/<YYYY-MM-DD>-<client-slug>/costing.json` (the
format is in the header of `scripts/price.mjs`) and run:

```bash
node <skill-dir>/scripts/price.mjs quotes/<folder>/costing.json
```

It exits 1 and lists every problem when the input is invalid (milestones not
adding to 100, o > m, a missing rate). Fix the JSON and rerun. Never edit its
output by hand.

Before writing anything else, check whether `quotes/` is kept out of Git
(`git check-ignore -q quotes`). If it is not, recommend adding `quotes/` to
`.gitignore` and ask once, because rates and margins should not land in a
repository the client may later receive. Respect the answer.

## Step 4 - review the numbers, then write

Show a compact summary in chat:

- the total, and the optimistic-to-pessimistic range
- the price per phase
- the three biggest cost drivers
- the assumptions the price leans on most
- the timeline

Then ask: "Write the quote (Recommended)" / "Adjust scope" / "Adjust rates or
terms". For changes, edit `costing.json` and rerun the script; never patch
figures. **Write `quote.md` only after the user approves the numbers.**

## Step 5 - write the files

In `quotes/<YYYY-MM-DD>-<client-slug>/`:

- **`costing.md`**: run the script with `--out costing.md`, then append a short
  "Assumptions and risks" section in your own words. Internal only.
- **`quote.md`**: the client-facing draft, following
  `reference/quote-template.md`. Copy every amount exactly from the "Client
  figures" section of `costing.md`.
- **`costing.json`**: keep it. It is how the quote gets revised.

If the user wants a PDF, offer a self-contained `quote.html` in the same
folder with print styles (white page, the mock-up's accent and logo, the same
figures, nothing new), and tell them to print it to PDF from the browser.

## Then stop

Finish activity with `finish --status completed` and a generic summary. Final
message, short:

- the total, the payment schedule, and the timeline
- assumptions the user must confirm before sending
- the file paths, and a reminder that `costing.md` is internal
- that Syntaxis never sends quotes; the user reviews the terms and sends it
- the next step if the client signs: `/scaffold` in an empty directory or
  `/onboard` after scaffolding, then carry the agreed scope into
  `syntaxis/project-plan.md` and `syntaxis/build-plan.md` (or through
  `/discovery`) so the build plan matches what was sold

## Defaults when the user doesn't say

| Topic | Default |
|---|---|
| Folder | `quotes/<YYYY-MM-DD>-<client-slug>/` |
| Pricing model | Fixed price per phase |
| Overheads | QA and testing 20%, project management 10% |
| Contingency | 15% |
| Rounding | Phase prices round up to a clean figure for the currency (e.g. 1,000 PHP, 100 USD) |
| Payment schedule | 30% on signing, 40% at beta handover, 30% at go-live |
| Validity | 30 days |
| Team | 1 person at 30 productive hours per week |
| Hours shown to client | No |

## Formatting

Format the output to match the project's conventions in
`syntaxis/context/ai-interaction.md`: concise, scannable markdown, with lists
for enumerations and tables for matrices rather than dense paragraphs.
