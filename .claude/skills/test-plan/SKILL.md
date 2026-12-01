---
name: test-plan
description: Write or update the project's master test plan: scope, test levels, environments and target devices, entry and exit criteria, risk-based priority, tooling, and roles. Use for /test-plan, QA strategy, a test approach document, or deciding what testing this project actually needs. Use test-cases to design the individual cases.
disable-model-invocation: true
---

# test-plan - decide what testing this project needs

**Context reuse:** Reuse any required file already loaded in project instructions or the current session. Read it again only if absent, changed, or exact current bytes or line references are needed.

**First action:** Before project inspection, preflight, or any other tool call,
publish `running` to `syntaxis/.state/run.json` using the dashboard activity
contract in `AGENTS.md`.

Where this sits in the workflow:

    overview  ->  [test-plan]  ->  /test-cases  ->  /automate  ->  /test-run
                  (strategy)       (the cases)      (the code)     (the cycle)

This skill writes one durable document, `syntaxis/qa/test-plan.md`: what gets
tested, at which level, on what, and when the project is considered tested
enough. It writes no test cases and no test code.

The plan is a decision record, not a template to fill. A short plan that reflects
real decisions beats a long one that restates generic QA theory.

## Proportional testing

Follow the proportional-engineering contract in `AGENTS.md`. Test depth is
proportional to risk, not to ambition.

- Do not plan a test level the project has no way to run. A device farm, a
  performance suite, or a security scan goes in the plan only when the project
  has a current need and a way to execute it.
- Unknown scale defaults to the smaller plan. Do not assume compliance,
  accessibility audits, localization, or load targets that nobody asked for.
- Real trust boundaries still get covered regardless of project size:
  authentication, authorization and ownership, payments, destructive operations,
  data integrity, and anything handling untrusted input.
- A solo project with one environment says so plainly. Do not invent a staging
  tier, a QA team, or a sign-off committee that does not exist.

## Input

`/test-plan` with no argument writes or refreshes the whole plan. An argument
such as `/test-plan mobile` or `/test-plan regression` narrows the pass to that
section and leaves the rest byte-for-byte unchanged.

## Step 1 - read the project

Read enough to plan against reality, not a template:

- `syntaxis/project-plan.md` and `syntaxis/context/project-overview.md` for
  product scope, users, and stack
- `syntaxis/build-plan.md` for what exists and what is coming
- `syntaxis/context/qa-standards.md` when present, for conventions already set
- `AGENTS.md` Commands for the real dev, build, test, browser, and mobile
  commands
- existing test configuration and test files
- `syntaxis/context/findings.md` for defects the current work already carries
- an existing `syntaxis/qa/test-plan.md`, when refreshing

Identify the application surfaces that actually exist: web, mobile, desktop, API,
CLI, background jobs. Do not plan for a surface the project does not have.

## Step 2 - agree the risky areas

Testing capacity is finite, so the plan must say where it goes first. Propose a
short risk list drawn from the real product, each with a one-line reason, and
confirm it with the user.

Rank by consequence, not by how interesting the code is. Money, credentials,
user data, permanent deletion, and anything a user cannot undo outrank cosmetic
defects regardless of how visible they are.

When the user disagrees, their ranking wins; record it as written.

## Step 3 - write the plan

Write `syntaxis/qa/test-plan.md`. Include only the sections the project needs;
omit an empty one rather than leaving a placeholder heading.

    # Test Plan

    **Updated:** <date>  **Scope:** <product or release>

    ## Objectives
    What this plan is trying to prevent, in the product's own terms.

    ## In scope
    Surfaces, platforms, and features this plan covers.

    ## Out of scope
    What is deliberately not tested, and why. This section carries weight:
    it is the record of an accepted risk, not an oversight.

    ## Test levels
    | Level | What it covers | Who runs it | Command |
    Unit, integration, end-to-end, manual exploratory, and any other level
    the project genuinely runs. Name the real command for each.

    ## Environments
    | Environment | URL or target | Data | Notes |

    ## Target devices and browsers
    Only for projects with a client surface. Name real, current targets
    with versions. An untestable target is not a target.

    ## Risk-based priority
    | Area | Risk | Priority | Coverage |
    The ranking agreed in Step 2.

    ## Entry criteria
    What must be true before a cycle starts.

    ## Exit criteria
    What must be true to call a cycle done. State the defect thresholds
    explicitly: which severities block, and which are acceptable to ship.

    ## Defect management
    Severity and priority definitions, and where defects live. Defects go in
    `syntaxis/context/findings.md`, the same ledger `/audit` uses.

    ## Tooling
    Frameworks and services actually in use, with their commands.

    ## Roles
    Who does what. For a solo project, say so.

    ## Open questions
    Decisions the user still owes. Never invent an answer to fill a gap.

Write durable decisions, not a snapshot of today's status. Cycle results belong
in `/test-run` records, and individual cases belong in `/test-cases`.

## Step 4 - reconcile with project standards

When the plan establishes conventions that later skills must follow — identifier
scheme, severity definitions, evidence rules — record them in
`syntaxis/context/qa-standards.md` rather than only in the plan. Create that file
if it is missing. `/test-cases`, `/automate`, and `/test-run` read it.

When the plan needs a harness the project does not have, say which `/tests` mode
supplies it. Do not install a runner here.

## Step 5 - report

Finish with a concise report:

- surfaces and levels the plan covers
- the agreed top risks
- exit criteria, especially the blocking defect severities
- gaps between the plan and the project's real tooling, with the command that
  would close each
- open questions the user still owes
- the suggested next command, normally `/test-cases`

Do not commit, push, or start test design in the same pass.

## Rules

- One plan per project, at `syntaxis/qa/test-plan.md`.
- Plan only for surfaces and tooling that exist or are explicitly planned.
- Never invent environments, devices, roles, or compliance requirements.
- Record what is deliberately not tested; an unstated gap is worse than a stated one.
- Never weaken exit criteria to make a cycle pass. That decision is the user's.
- Write no test cases and no test code here.
- Do not commit, push, publish, or deploy.

## Formatting

Format the output to match the project's conventions in
`syntaxis/context/ai-interaction.md`: concise, scannable markdown, with lists for
enumerations and tables for matrices rather than dense paragraphs.
