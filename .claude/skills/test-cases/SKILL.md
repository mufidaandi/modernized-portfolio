---
name: test-cases
description: Design manual test cases with durable TC identifiers, preconditions, steps, expected results, and traceability to build-plan items and done-when criteria. Use for /test-cases, writing test cases or test scenarios, covering acceptance criteria, or finding requirements that no case covers yet.
disable-model-invocation: true
---

# test-cases - design the cases before anyone runs them

**Context reuse:** Reuse any required file already loaded in project instructions or the current session. Read it again only if absent, changed, or exact current bytes or line references are needed.

**First action:** Before project inspection, preflight, or any other tool call,
publish `running` to `syntaxis/.state/run.json` using the dashboard activity
contract in `AGENTS.md`.

Where this sits in the workflow:

    /test-plan  ->  [test-cases]  ->  /automate  ->  /test-run
    (strategy)      (the cases)       (the code)     (the cycle)

This skill writes test cases to `syntaxis/qa/cases/`. It runs nothing and proves
nothing. A case here is a specification of an observation someone will make
later, by hand or through automation.

## Input

- `/test-cases` with no argument designs cases for the active work in
  `syntaxis/context/current-feature.md`.
- `/test-cases <number-or-name>` designs cases for that build-plan item.
- `/test-cases <area>` designs or extends cases for a named area, such as
  `/test-cases checkout` or `/test-cases login`.
- `/test-cases regression` assembles a regression set from existing cases across
  areas. This selects existing cases; it does not invent new ones.

When nothing is active and no argument is given, list the areas that have cases
and the build-plan items that have none, then ask which to cover.

## Step 1 - read the source of truth

Cases derive from stated requirements, never from the implementation alone.
Writing cases by reading the code only proves the code does what it does.

Read, in this order:

- `syntaxis/context/current-feature.md` for the active spec's **done-when**
  criteria, which are the primary source
- `syntaxis/build-plan.md` for the item and its stable number
- `syntaxis/qa/test-plan.md` for scope, risk priority, and target platforms
- `syntaxis/context/qa-standards.md` for identifier and priority conventions
- `syntaxis/context/project-overview.md` for product rules and constraints
- existing files under `syntaxis/qa/cases/` so identifiers continue rather than
  collide

Read the implementation last, and only to find reachable states a requirement
implies but does not spell out. When the code contradicts the spec, that is a
defect to report, not a requirement to encode into a case.

## Step 2 - derive coverage

For each requirement or done-when criterion, cover:

- **The expected path.** The requirement met, in the normal way.
- **Boundaries.** Empty, minimum, maximum, one past maximum, zero, negative, and
  the largest realistic value.
- **Invalid input.** Wrong type, wrong format, malformed, and hostile input where
  the field is reachable by an untrusted user.
- **State and permission.** Logged out, wrong user, insufficient role, expired
  session, and another user's record, wherever ownership applies.
- **Interruption.** Network loss, a failed dependency, a duplicate submit, and a
  back-navigation mid-flow, where the flow can realistically be interrupted.

Cover what the requirement claims. Do not manufacture cases for behavior nobody
specified, and do not pad the suite to hit a count: every case must name the
requirement it covers. A requirement with no observable outcome cannot be tested;
report it as an untestable requirement rather than writing a case that asserts
nothing.

Mobile surfaces additionally get: permission grant and denial, background and
resume, offline and reconnect, rotation, small and large display sizes, and
interruption by a call or notification. Include these only for the platforms the
test plan actually targets.

## Step 3 - write the cases

Write to `syntaxis/qa/cases/<area>.md`, one file per area, created if absent.
Each file opens with a `# <Area> test cases` heading.

The header line is the machine-readable contract and must keep this exact shape;
the prose below it is for humans and may vary:

    ### TC-014 [P1] manual - Checkout rejects an expired card

    **Covers:** feature 7 / done-when 3
    **Preconditions:** A signed-in account with one saved expired card.
    **Steps:**
    1. Open the cart with one item and choose Checkout.
    2. Select the saved card ending 4242.
    3. Submit the order.
    **Expected:** The order is refused, the message names the expiry as the
    reason, the cart keeps its item, and no charge is created.
    **Platforms:** web, iOS
    **Notes:**

Rules for identifiers and fields:

- IDs are sequential across the whole `syntaxis/qa/cases/` tree (`TC-01`,
  `TC-02`, ...), never reused and never renumbered, even when a case is retired.
  A new case takes one past the highest ID present anywhere in the tree.
- Priority uses the same P0-P3 scheme as the findings ledger, applied to the
  consequence of the behavior failing.
- The third header field is the automation status: `manual`, `automated`,
  `stale`, or `retired`. New cases start `manual`. `/automate` moves them to
  `automated`. This skill marks a case `stale` when its **Covers** requirement
  no longer matches reality (see Step 4) rather than leaving it `manual` or
  `automated` as if nothing changed. Retire a case rather than deleting it,
  and say why in **Notes**.
- **Covers** is required and must name a real build-plan item, a done-when
  criterion, or a documented product rule. A case that covers nothing is either
  missing its requirement or is not a case.
- **Expected** states one observable outcome per case, specific enough that two
  people would agree on pass or fail. "Works correctly" is not an expected
  result.
- **Platforms** lists only targets the test plan covers.
- **Preconditions** and **Steps** name only fictional test data — invented
  accounts, cards, and records. Never write a real customer or employee record
  into a case, even one copied from a real bug report.

Steps are what a tester does, not what the code does. Do not reference internal
functions, database tables, or component names in steps.

## Step 4 - check coverage and report

Compare the cases against the requirements and state the result honestly:

- requirements with no case
- cases whose **Covers** no longer matches a live requirement
- areas the test plan calls high risk that remain thin

When a case's **Covers** no longer matches a live requirement, do not just
report it: change that case's header status to `stale` and say what changed in
**Notes**. Clear `stale` only by rewriting the case to match the current
requirement, or by retiring it. A `stale` case is not `manual` or `automated`
until it is reviewed, even if nothing else about it changed.

Then report:

- cases added or updated, with their IDs
- cases newly marked `stale`, and what changed
- the requirements now covered, and any still uncovered
- untestable requirements found, and why
- contradictions found between spec and implementation, which are defects for
  `/fix` or `/debug`, not case content
- unresolved `TBC` items, inherited or newly found, per
  `syntaxis/context/qa-standards.md`
- the suggested next command: `/automate` for the stable cases, or `/test-run` to
  execute them by hand

Do not commit, push, run the cases, or write test code.

## Rules

- Derive cases from requirements, not from the implementation.
- Every case names what it covers.
- Identifiers are durable: never reused, never renumbered, retired rather than deleted.
- One observable expected result per case.
- Never write a case for a platform outside the test plan.
- Never mark a case automated here; `/automate` owns that transition.
- Mark a case `stale` rather than leaving it `manual` or `automated` when its
  Covers requirement no longer matches reality; never silently rewrite it away.
- Carry an inherited `TBC` forward rather than resolving it silently.
- Use only fictional test data; never a real customer or employee record.
- Do not commit, push, publish, or deploy.

## Formatting

Format the output to match the project's conventions in
`syntaxis/context/ai-interaction.md`: concise, scannable markdown, with lists for
enumerations and tables for matrices rather than dense paragraphs.
