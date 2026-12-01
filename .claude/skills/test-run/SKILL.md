---
name: test-run
description: Execute a cycle of already-designed cases against the running application, record pass, fail, and blocked results with evidence, open defects in the findings ledger, and archive the cycle. Use for /test-run, running a regression or smoke cycle, executing designed cases, or logging failures found while testing a build.
disable-model-invocation: true
---

# test-run - execute a cycle and record what actually happened

**Context reuse:** Reuse any required file already loaded in project instructions or the current session. Read it again only if absent, changed, or exact current bytes or line references are needed.

**First action:** Before project inspection, preflight, or any other tool call,
publish `running` to `syntaxis/.state/run.json` using the dashboard activity
contract in `AGENTS.md`.

Where this sits in the workflow:

    /test-cases + /automate  ->  [test-run]  ->  findings  ->  /fix or /debug
                                 (the cycle)     (defects)

This skill runs designed cases against a real running application and records
the result. It never edits application source to make a case pass.

**Distinct from `/check`.** Check proves the active spec's done-when criteria for
one work item. Test-run executes a set of designed cases — a regression pass, a
smoke pass, a release candidate — across areas and platforms, and produces a
cycle record. Neither replaces the other.

## Input

- `/test-run` with no argument runs the cases for the active work, plus any case
  the test plan marks as smoke.
- `/test-run <area>` runs that area's cases.
- `/test-run regression` runs every non-retired, non-stale case in scope.
- `/test-run TC-014 TC-021` runs exactly those cases.

## Step 1 - preflight

Establish what is about to be tested, and refuse to run against an unknown build.
Record:

- the git branch and the exact `HEAD` commit
- the environment: local, preview, or another target from the test plan
- the application version or build identifier, when one exists
- the device, simulator, browser, and OS versions in use
- whether the build under test is current, by confirming the working tree has no
  uncommitted source changes that the build predates

Read `syntaxis/qa/test-plan.md` for entry criteria. When an entry criterion fails,
report it and stop. Running a cycle against an environment the plan excludes
produces a record that means nothing.

Start the application through the documented command and confirm it responds
before running anything.

## Step 2 - run the cases

Run automated cases through the project's documented command. Execute manual
cases by driving the real application: navigate, act, and observe.

Set aside any case marked `stale` in its header before running anything. Its
own description no longer matches the requirement, so a pass or fail against it
would prove nothing; list it in the cycle record's Stale section (Step 3)
instead of guessing at a result, and point to `/test-cases` for review.

For every case actually run, record one of:

| Result | Meaning |
| --- | --- |
| `pass` | The expected result was observed in full, including its negative half. |
| `fail` | The expected result was not observed. |
| `blocked` | The case could not be run: a dependency, environment, or earlier defect prevented it. |
| `skipped` | Deliberately not run this cycle, with a reason. |

Rules that keep the record honest:

- **Observe, do not infer.** A case passes because its expected result was seen,
  not because the code looks correct or a related case passed.
- **A partial pass is a fail.** A case whose expected result has two halves and
  only one held is a fail, and the record says which half failed.
- **Never edit application source during a cycle.** A defect found here goes to
  `/fix` or `/debug` afterward. Repairing mid-cycle invalidates the record.
- **Never weaken a case to make it pass.** If a case is wrong, record it as a
  case defect and fix it in `/test-cases`, in a separate pass.
- **A flaky case is a fail** until proven otherwise. Record the attempts.
- **Blocked is not a soft fail.** Use it only when the case genuinely could not
  run, and name what blocked it.
- **Stale is not blocked, and not a fail.** It means the case itself needs
  review, not that the application misbehaved. Never run it anyway on the
  assumption its old description is still close enough.

Capture evidence for every fail and every blocked case: the exact steps to
reproduce, observed versus expected, screenshots or recordings where the harness
produced them, and relevant log output. Redact credentials, tokens, and personal
data from anything recorded.

## Step 3 - write the cycle record

Write `syntaxis/qa/runs/<YYYY-MM-DD>-<cycle>.md`, where `<cycle>` is a short
slug such as `regression`, `smoke`, or the area name. A second cycle on the same
day gets a `-2` suffix rather than overwriting the first.

    # Test run - regression - 2026-09-19

    **Branch:** feature/checkout-limits  **Commit:** a1b2c3d
    **Environment:** local  **Build:** 0.4.2
    **Platforms:** Chrome 141 (macOS 26), iPhone 17 simulator (iOS 26)
    **Executed by:** /test-run

    ## Summary
    | Result | Count |
    | pass | 18 |
    | fail | 2 |
    | blocked | 1 |
    | skipped | 0 |

    ## Results
    | Case | Result | Platform | Finding |
    | TC-014 | fail | web | F-07 |
    | TC-021 | pass | iOS | |
    | TC-022 | blocked | iOS | |

    ## Failures
    ### TC-014 - Checkout rejects an expired card
    **Observed:** The order was accepted and a charge was created.
    **Expected:** The order is refused and no charge is created.
    **Steps to reproduce:** ...
    **Evidence:** test-results/tc-014-failure.png
    **Finding:** F-07

    ## Blocked
    ### TC-022 - Offline cart sync
    **Blocked by:** No network-condition control on the simulator in use.

    ## Stale (not run)
    ### TC-031 - Checkout applies loyalty discount
    **Needs:** `/test-cases` review — the discount rule changed in feature 9.

    ## Exit criteria
    State each criterion from the test plan and whether it was met.

    ## Notes
    Environment limits, coverage this cycle did not reach, follow-ups, and any
    open `TBC` items relevant to this cycle.

## Step 4 - open defects in the findings ledger

Every `fail` becomes a finding in `syntaxis/context/findings.md`, the same ledger
`/audit` writes. This is deliberate: it means a failed test blocks `/complete`
through the gate that already exists, rather than through a second gate that
could disagree with the first.

Follow the ledger contract exactly. The header line is machine-readable and must
keep this shape:

    ### F-07 [P1] open - Checkout accepts an expired card

    **File:** src/checkout/validate.ts:42
    **Found:** 2026-09-19 by /test-run (cycle: regression; case: TC-014)
    **Why it matters:** ...
    **Suggested fix:** ...
    **Resolution:**

- IDs continue the ledger's existing sequence: one past the highest ID present,
  never reused, never renumbered.
- Severity uses P0-P3 by the consequence of the defect, not by how visible it is.
  Only P0 and P1 block `/complete`.
- **File** points at the suspected location when the cause is identified. When it
  is not, name the surface and say the cause is unlocated rather than guessing a
  file.
- One finding per distinct defect. Several cases failing from one cause produce
  one finding that lists the cases, not one finding each.
- A `blocked` case is not a defect. It goes in the cycle record only, unless the
  thing blocking it is itself a defect.

Do not change the status of an existing finding here. Re-verifying a repair is a
later cycle's job, and closing a finding belongs to `/audit`.

## Step 5 - report

Finish with a concise report:

- cycle scope, environment, commit, and platforms
- the result counts
- each failure with its case ID, its finding ID, and its severity
- blocked cases and what blocked them
- stale cases set aside, and that they need `/test-cases` review before the
  next cycle can use them
- unresolved `TBC` items relevant to this cycle, per
  `syntaxis/context/qa-standards.md`
- exit criteria met and not met, stated plainly
- whether the build meets the test plan's bar, without softening it
- the suggested next command: `/debug` when a cause is unclear, `/fix` when it is
  known, or `/complete` only when the exit criteria genuinely passed

Say plainly what this cycle did not cover. A cycle that ran only on one browser
or one simulator proves only that.

Do not commit, push, publish, deploy, or repair code in this pass.

## Archiving

`/complete` archives the cycle records for the work item under
`syntaxis/history/test-runs/` along with the rest of its history. Do not move or
delete records here; a superseded cycle is still evidence of what was true at
that commit.

## Rules

- Never edit application source during a cycle.
- Never weaken, skip, or rewrite a case to produce a pass.
- Observe the expected result; never infer it.
- A partial pass is a fail; a flaky case is a fail.
- Every fail gets a finding; duplicate causes share one finding.
- Never change an existing finding's status here.
- Never run a `stale` case as if it were current; set it aside and point to
  `/test-cases`.
- Record the exact commit, environment, and platforms, or the record is worthless.
- Redact credentials and personal data from evidence.
- Do not commit, push, publish, or deploy.

## Formatting

Format the output to match the project's conventions in
`syntaxis/context/ai-interaction.md`: concise, scannable markdown, with lists for
enumerations and tables for matrices rather than dense paragraphs.
