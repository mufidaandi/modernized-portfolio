# Test runs

Execution records live here, one file per cycle, written by `/test-run`. Each is
named `<YYYY-MM-DD>-<cycle>.md`, such as `2026-09-19-regression.md`.

A record captures what was true at one commit on one environment: the branch and
commit under test, the platforms exercised, and every case's result with evidence
for each failure. Failures also open findings in
`syntaxis/context/findings.md`, so unresolved P0 and P1 defects block `/complete`
through the ledger gate that already exists.

Records are evidence, not status. A superseded cycle is never edited or deleted;
`/complete` archives the cycle for a work item under
`syntaxis/history/test-runs/`.

_Empty until you run `/test-run`._
