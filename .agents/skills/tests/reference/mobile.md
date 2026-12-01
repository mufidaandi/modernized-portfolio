# Mobile test setup

This is an explicit optional setup command. It creates a project-owned mobile
test path that later `/automate`, `/test-run`, and Check runs can reuse. It does
not replace manual device verification, install during another workflow command,
or make mobile testing mandatory.

## Input

This reference is selected by `/tests mobile` or an explicit request to set up
device, simulator, emulator, iOS, or Android testing. A named runner, device, or
flow is a preference to verify against the real project.

## Step 1 - inspect the project

Read enough to identify the actual mobile surface and existing setup:

- `AGENTS.md`, especially Commands and any Verify command
- the manifest: `pubspec.yaml`, `package.json`, or a native project file
- existing mobile, integration, and end-to-end test configs and files
- build, run, and test commands, including per-platform variants
- `syntaxis/qa/test-plan.md` for the target device matrix, when it exists
- `syntaxis/context/coding-standards.md`
- relevant CI workflows and ignore rules

Then establish what the environment can actually do, and report it plainly:

- installed SDKs: Flutter, Android SDK, Xcode
- available simulators or emulators, and whether one can be launched here
- connected physical devices
- whether this environment is headless

Do not assume a simulator exists. A headless environment can often build and run
unit or widget tests but cannot drive a device; say so rather than configuring a
harness that cannot run.

Do not install dependencies or edit files during inspection.

## Step 2 - choose the smallest useful harness

Reuse a working runner the project already has. Otherwise choose by stack:

| Stack | Default | Why |
| --- | --- | --- |
| Flutter | `integration_test` | Native to the toolchain, no extra service |
| React Native or Expo | Maestro | Simple YAML flows, tolerant of timing, quick to set up |
| React Native, already using Detox | Detox | Gray-box idle detection, fewer flakes |
| Ionic with Capacitor | Playwright against the web build | Most behavior lives in the web layer |
| Ionic native shell, or native iOS and Android from shared code | Appium | The only genuine cross-platform native driver |
| Native iOS or Android with existing suites | XCUITest or Espresso | Fastest and least flaky per platform |

Prefer Maestro over Appium for a new React Native harness: it needs no server, no
driver matrix, and far less configuration for the same smoke coverage.

For Ionic, set up the web harness first. Configure Appium only when the plan
targets plugin behavior, permissions, deep links, or store builds. Say clearly
that the web harness does not prove the native shell.

If the stack or the executable surface is unclear, stop and ask instead of
inventing a framework.

## Step 3 - present the setup

Before editing, state:

- runner selected or reused, and why
- exact dependency install command, and any SDK or system requirement
- config, script, test, and ignore files to add or change
- the device or simulator the smoke test will target
- the exact mobile-test command that will be documented
- the build step the harness needs first, when one applies
- every limitation this environment imposes

Dependency installation, SDK component downloads, and simulator creation require
the user's approval through the current tool's normal approval flow. Do not treat
running this skill as permission to change CI, install a system SDK, or add a
broad suite.

## Step 4 - create or normalize the harness

Make the smallest practical diff:

1. Add only the required runner dependency and config.
2. Add one project-relevant smoke test that launches the app and observes one
   real behavior. Prove the harness can drive the app, not that a fixture exists.
3. Add or reuse a conventional command such as `test:mobile`.
4. Document the exact invocation in the Commands section of `AGENTS.md` as
   `Mobile tests: <command>`. Include the target platform and any build step.
5. Configure the build-then-run sequence when the runner needs a compiled app.
6. Ignore generated artifacts: device logs, screenshots, recordings, `.app` and
   `.apk` builds, and any stored credentials.

Add accessibility identifiers to the elements the smoke test needs when they are
missing. That is a small legitimate application change, and a missing identifier
is a real accessibility gap; report it either way.

Do not add mobile tests to the default Verify command or a GitHub workflow unless
the user separately asks or the project already requires it. Device suites are
slow and environment-bound, and a CI runner usually has no simulator.

## Step 5 - verify the path

Run the documented mobile-test command. Confirm the smoke test launches the app
on the intended target and that the runner exits cleanly.

A passing runner with no tests, a test that never launched the app, or a run that
silently fell back to a different target is not a successful setup. If no
simulator, device, SDK, or signing identity is available, report the harness as
incomplete rather than weakening the test.

Record exactly what ran: which simulator or device, which OS version, and whether
it was a real device.

## Step 6 - report

Return a concise setup report:

- runner and target surface
- command documented in `AGENTS.md`
- smoke behavior proven, on which device and OS version
- files added or changed
- verification result
- platforms and behaviors that remain manual, such as biometrics, camera, push
  notifications, real payments, or store delivery

Show the diff summary. Do not commit, merge, push, publish, or begin unrelated
feature work.

## Integration contract

Once `AGENTS.md` declares `Mobile tests: <command>`:

- `/automate` writes new device specs into this harness and runs them through
  this command.
- `/test-run` uses it as repeatable evidence for cases marked automated, then
  directly observes anything the suite does not prove.
- Check may use it for behavioral done-whens on a mobile surface.
- Feature and Implement may add a focused mobile test when it is proportionate.

The harness supplements direct evidence. A green mobile suite on one simulator
does not prove the target device matrix, visual fidelity, store builds, or any
hardware path the runner cannot reach.
