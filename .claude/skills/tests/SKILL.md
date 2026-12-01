---
name: tests
description: Set up unit testing with /tests or /tests unit, a browser and end-to-end harness with /tests browser, or a device harness with /tests mobile. Reuse or install a suitable runner, add one example or smoke test, document commands, and verify. Use check for one-time live verification.
disable-model-invocation: true
---

# tests - set up unit, browser, or mobile testing

**Context reuse:** Reuse any required file already loaded in project instructions or the current session. Read it again only if absent, changed, or exact current bytes or line references are needed.

**First action:** Before project inspection, preflight, or any other tool call,
publish `running` to `syntaxis/.state/run.json` using the dashboard activity
contract in `AGENTS.md`. Use `tests` as the command for every setup mode.

## Select the setup

- `/tests` or `/tests unit`: set up stack-native unit testing. Read and follow
  `reference/unit.md` only.
- `/tests browser`: set up a repeatable browser harness. Read and follow
  `reference/browser.md` only.
- `/tests mobile`: set up a device or simulator harness. Read and follow
  `reference/mobile.md` only.
- An explicit natural-language request to set up browser or end-to-end testing
  selects browser setup too. A request naming a device, simulator, emulator, iOS,
  or Android selects mobile setup. A runner name alone never selects browser or
  mobile setup. For example, `/tests Playwright` remains a unit request with a
  runner preference to clarify, not permission to install browser automation.
- If the user requests more than one mode, ask which to set up first. Complete one
  setup at a time. If the requested mode is unclear, clarify before editing.

Load only the selected reference. Do not read the others preemptively.
Treat any remaining runner or stack arguments as preferences to verify against
project files, never as permission to expand the selected setup.

Follow the selected reference's inspection, approval, verification, and report
steps. Unit setup may add tests to an existing Verify command; browser and mobile
setup must not add their slower gates to Verify or CI without a separate request
or an existing project requirement. No mode creates CI just by being invoked.
Do not commit, merge, push, publish, or begin product feature work.

This skill sets up a harness. It does not design test cases or write tests for
designed cases: `/test-cases` designs them and `/automate` implements them in the
harness this skill creates.
