---
name: automate
description: Convert approved manual test cases into automated tests in the project's existing harness for web or mobile, annotating each spec with the case it covers. Use for /automate, automating test cases, scripting a regression suite, or adding Playwright, Cypress, Appium, Maestro, Detox, or Flutter integration specs for designed cases.
disable-model-invocation: true
---

# automate - turn approved cases into runnable tests

**Context reuse:** Reuse any required file already loaded in project instructions or the current session. Read it again only if absent, changed, or exact current bytes or line references are needed.

**First action:** Before project inspection, preflight, or any other tool call,
publish `running` to `syntaxis/.state/run.json` using the dashboard activity
contract in `AGENTS.md`.

Where this sits in the workflow:

    /test-cases  ->  [automate]  ->  /test-run
    (the cases)      (the code)      (the cycle)

This skill writes test code into the harness the project already has. It does not
install a harness, design new cases, or decide what to test. When no harness
exists, stop and point to `/tests browser` or `/tests mobile`.

## Input

- `/automate` with no argument proposes the highest-value cases not yet
  automated, and asks which to take. Never propose a case marked `stale`.
- `/automate <area>` automates the eligible cases in that area file.
- `/automate TC-014 TC-015` automates exactly those cases.

Never automate every case by default. Automation is code that has to be
maintained, and a suite that outgrows its value gets deleted rather than fixed.

## Step 1 - inspect the harness and the cases

Read:

- `syntaxis/qa/cases/` for the target cases and their current automation status
- `syntaxis/qa/test-plan.md` for platforms and risk priority
- `syntaxis/context/qa-standards.md` for conventions
- `AGENTS.md` Commands for the real `Browser tests` or mobile test command
- the existing test configuration, helpers, fixtures, and at least two existing
  specs, so new tests match established structure rather than inventing a second
  style
- `syntaxis/context/coding-standards.md`

If no harness is configured, stop. Say which setup command supplies it and do not
install one here.

## Step 2 - select what is worth automating

Never automate a case marked `stale` in its header. A `stale` case's own
description no longer matches the requirement, so automating it would encode
the mismatch into code; send it back through `/test-cases` for review first.

Automate a case when all of these hold:

- its behavior is **stable**; a flow still being redesigned churns the test
- it is **deterministic**; the same input yields the same observable outcome
- it will **repeat**, as a regression guard or across platforms
- the harness can **actually observe** its expected result

Leave a case manual, and say so, when it depends on visual judgment, a real
payment or third-party account, device hardware such as a camera or biometrics,
a browser permission dialog the runner cannot reach, or a one-off migration.

State the selection and its reasoning before writing code. A case that stays
manual is a legitimate outcome, not a failure.

## Step 3 - load the platform reference

Load only the reference for the harness in use. Do not read both.

| Harness | Reference |
| --- | --- |
| Playwright, Cypress, WebdriverIO | `reference/web.md` |
| Maestro, Detox, Appium, Flutter integration_test, XCUITest, Espresso | `reference/mobile.md` |

## Step 4 - write the tests

One test per case. Each test names its case in the title so a failure points
straight at the specification:

```text
test("TC-014 checkout rejects an expired card", async ({ page }) => { ... })
```

Rules that apply to every harness:

- **Assert the case's expected result**, including its negative half. A case
  saying "the cart keeps its item and no charge is created" needs both assertions.
  A test that only checks an error appeared does not cover that case.
- **Reach the state the way a user would**, through the interface, unless the
  case's preconditions are explicitly setup rather than behavior. Seeding
  directly through the database skips the code the case exists to exercise.
- **Select by what the user perceives** — role, label, visible text, or
  accessibility identifier — not by CSS structure or generated class names.
- **Never add a fixed sleep.** Wait for the condition the case names. A timeout
  is the harness's job.
- **Keep tests independent.** Each creates and cleans up its own data. A suite
  that only passes in order is already broken.
- **Never commit credentials.** Read them from environment variables, document
  the names, and keep authentication state and generated artifacts out of Git.
- **Use only fictional data** in fixtures, seeds, and setup steps. Never carry a
  real customer or employee record into a spec, even one copied from a real
  bug report.

Put shared setup in the harness's existing fixture or helper layer. Do not build
a page-object framework, a custom assertion library, or a data-builder layer
unless the project already has one; that is machinery for a need it does not yet
have.

## Step 5 - prove each test

Run the new tests through the project's documented command.

Then prove each test can actually fail. A test that passes against broken
behavior is worse than no test, because it converts an untested path into a
false guarantee. For each new test, either temporarily invert its assertion or
point it at the unfixed behavior, confirm it fails, and restore it. Report any
test you could not make fail.

Run the full suite once at the end to catch interference between tests.

A flaky test is not a passing test. Diagnose it or leave the case manual; never
add a retry to hide non-determinism.

## Step 6 - update the case records

For each case now automated, update its entry in `syntaxis/qa/cases/<area>.md`:

- change the automation status in the header line from `manual` to `automated`
- add the spec's path in **Notes**

Leave the case text itself unchanged. The case is the specification; the test is
one implementation of it.

Do not add a slow browser or device suite to the project's `Verify` command or
CI without a separate request. That gate belongs to `/ci`.

## Step 7 - report

Finish with a concise report:

- cases automated, with their IDs and spec paths
- cases deliberately left manual, and why
- files added or changed
- the command that runs them
- the fail-proof result for each new test
- flakiness or environment limits found
- the suggested next command, normally `/test-run`

Show the diff summary. Do not commit, push, publish, or start feature work.

## Rules

- Never install a harness here; `/tests browser` and `/tests mobile` own setup.
- Never invent a case. Automate only what `/test-cases` designed.
- Never automate a case marked `stale`; `/test-cases` must clear it first.
- One test per case, titled with the case ID.
- Assert the full expected result, both halves.
- Never add a fixed sleep or a retry to mask flakiness.
- Prove each new test can fail before claiming it covers anything.
- Never commit credentials or authentication state.
- Use only fictional data; never a real customer or employee record.
- Do not add the suite to Verify or CI without a separate request.
- Do not commit, push, publish, or deploy.

## Formatting

Format the output to match the project's conventions in
`syntaxis/context/ai-interaction.md`: concise, scannable markdown, with lists for
enumerations and tables for matrices rather than dense paragraphs.
