# QA Standards

> Your QA conventions. Edit these once to match how your project tests. The
> defaults below are deliberately small; `/test-plan` records project-specific
> decisions here as they are made.
>
> Skills load this file on demand: `/test-cases` for identifiers and priority,
> `/automate` for harness conventions, `/test-run` for evidence and severity.

## Identifiers

- Test cases use `TC-NN`, sequential across the whole `syntaxis/qa/cases/` tree.
- Identifiers are durable: never reused, never renumbered, retired rather than
  deleted.
- A new case takes one past the highest identifier present anywhere in the tree.
- Defects reuse the findings ledger's `F-NN` scheme in
  `syntaxis/context/findings.md`. There is no separate defect tracker.

## Priority and severity

Test-case priority and defect severity use the same P0-P3 scale, applied to the
consequence of the behavior failing rather than to how visible it is.

| Level | Meaning |
| --- | --- |
| `P0` | Data loss, security break, or the product cannot ship |
| `P1` | Likely bug, broken contract, missing guard, or a blocked primary flow |
| `P2` | Real defect with a workaround, or a degraded secondary flow |
| `P3` | Minor or cosmetic |

Only P0 and P1 findings block `/complete`. Reserve them for a concrete,
demonstrated failure; a suspected problem is recorded `unverified` and gates
nothing.

## What a case must contain

- **Covers:** a real build-plan item, done-when criterion, or documented product
  rule. A case that covers nothing is not a case.
- **Expected:** one observable outcome, specific enough that two people would
  agree on pass or fail. "Works correctly" is not an expected result.
- **Steps:** what a tester does, in the user's terms. Not internal functions,
  tables, or component names.
- **Platforms:** only targets the test plan covers.

## Evidence

- A case passes because its expected result was observed, not inferred.
- A partial pass is a fail; the record names which half failed.
- Every failure records steps to reproduce, observed versus expected, and any
  screenshot, recording, or log the harness produced.
- Every cycle records the exact commit, environment, and platform versions. A
  result without them proves nothing later.
- Redact credentials, tokens, and personal data from all recorded evidence.
- Use only fictional test data — names, accounts, cards, and records invented
  for testing. Never copy real customer or employee data into a case, a
  fixture, or a cycle record, even when it came from a real bug report.

## Open items (TBC)

Every skill in this track can hit a question the repository cannot answer: a
missing target browser, an undecided severity threshold, an ambiguous
requirement. Record it rather than guessing.

- Write it as `TBC: <question>` in the artifact's **Open questions** or
  **Notes** section — `test-plan.md`'s Open questions, a case's Notes, or a
  cycle record's Notes.
- State the assumption used to keep moving, if any, and what it would change if
  answered differently.
- Carry a `TBC` forward into every artifact it affects. `/test-cases` does not
  silently resolve a `TBC` inherited from the test plan, and `/test-run` does
  not silently resolve one inherited from a case.
- Clear a `TBC` only when the user answers it or the skill that owns that
  artifact revisits it with new evidence. Do not re-ask a cleared or
  user-skipped question without a reason.
- A `TBC` is not a defect and gates nothing on its own. When an unanswered
  question blocks a real decision — a severity threshold, a trust boundary, an
  exit criterion — say so plainly rather than picking a default.

## Automation

A case's automation status is `manual`, `automated`, `stale`, or `retired`.
`/test-cases` sets `stale` when a case's **Covers** requirement no longer
matches what the case describes, and clears it by rewriting the case to match
the current requirement or by retiring it. Never automate or execute a `stale`
case as though it were current; send it back through `/test-cases` first.

- Automate a case only when its behavior is stable, deterministic, repeated, and
  observable by the harness. Leaving a case manual is a legitimate outcome.
- One test per case, titled with the case identifier.
- Select by role, label, visible text, or accessibility identifier. Never by CSS
  structure, generated class names, list index, or screen coordinates.
- Never add a fixed sleep or a retry to mask non-determinism. A flaky test is not
  a passing test.
- Tests are independent: each creates and cleans up its own data.
- Never commit credentials, authentication state, or generated artifacts.

## Scope discipline

Follow the proportional-engineering contract in `AGENTS.md`. Test depth is
proportional to risk.

- Do not plan a test level the project cannot run.
- Do not invent environments, devices, roles, or compliance requirements.
- Real trust boundaries are covered regardless of project size: authentication,
  authorization and ownership, payments, destructive operations, data integrity,
  and untrusted input.
- Record what is deliberately not tested. An unstated gap is worse than a stated
  one.
