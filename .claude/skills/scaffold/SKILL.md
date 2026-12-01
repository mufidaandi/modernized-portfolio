---
name: scaffold
description: Create the application itself by running a framework scaffolder for Next.js, React with Vite, SvelteKit, ASP.NET Core, Flutter, Ionic, Electron, or Tauri, then record its real commands. Use for /scaffold, starting a project from scratch, picking a tech stack, or adding a second stack such as a mobile client or API to an existing repository.
disable-model-invocation: true
---

# scaffold - create the application for a chosen stack

**Context reuse:** Reuse any required file already loaded in project instructions or the current session. Read it again only if absent, changed, or exact current bytes or line references are needed.

**First action:** Before project inspection, preflight, or any other tool call,
publish `running` to `syntaxis/.state/run.json` using the dashboard activity
contract in `AGENTS.md`.

Where this sits in the workflow:

    plans  ->  [scaffold]  ->  /onboard  ->  /overview  ->  /feature
               (the app)      (real commands)

Syntaxis is a workflow layer, not an application framework. This skill runs the
stack's own official scaffolder and then teaches Syntaxis what that scaffolder
created. It does not hand-write an application skeleton, invent a project
structure, or replace the framework's generator.

Scaffolders refuse to run in a directory that already contains files, and a
Syntaxis project always contains files. Step 4 exists to solve exactly that.

## Input

`/scaffold` with no argument asks which stack to create. An argument such as
`/scaffold nextjs`, `/scaffold flutter api`, or `/scaffold "React + Vite"` names
a preference to confirm against the project, never permission to skip approval.

One invocation creates one application. When the user asks for several, such as
a web client and an API, scaffold them one at a time and confirm each.

## Step 1 - read the directory and the plans

Establish two facts before anything else.

**What is already here.** Classify the working directory as one of:

- **Empty.** No files other than `.git/`. The scaffolder can run in place.
- **Syntaxis only.** Holds `AGENTS.md`, `CLAUDE.md`, `.agents/`, `.claude/`, or
  `syntaxis/`, but no application. The scaffolder cannot run in place; use the
  Step 4 merge.
- **Has an application.** Holds a manifest such as `package.json`, `*.csproj`,
  `pubspec.yaml`, or `Cargo.toml`. Adding a second stack is legitimate, but
  confirm the intent and the target subdirectory before touching anything.

**What stack was already decided.** Read `syntaxis/project-plan.md` and
`syntaxis/context/project-overview.md` when they exist. A plan that already names
a stack is the answer; confirm it rather than reopening the choice. Report the
conflict and ask when the argument and the plan disagree.

Do not install dependencies or edit files during inspection.

## Step 2 - select the stack and load one reference

Load only the reference for the selected family. Do not read the others.

| Family | Reference | Covers |
| --- | --- | --- |
| Web front end and full stack | `reference/web.md` | Next.js, React with Vite, SvelteKit |
| Mobile | `reference/mobile.md` | Flutter, Ionic with Capacitor, React Native and Expo |
| Desktop | `reference/desktop.md` | Electron, Tauri |
| Backend and API | `reference/backend.md` | ASP.NET Core, Node and other runtimes |

When the stack is genuinely undecided, ask one focused question that presents the
families above with a short trade-off each. Do not lecture, and do not pick for
the user when the plans are silent and the choice is still open.

When the user names a stack no reference covers, do not improvise a skeleton.
Find that stack's official scaffolder, confirm the exact command with the user,
and follow the same approval, merge, and verification steps.

## Step 3 - present the plan and get approval

Before running anything, state:

- the stack, and the exact scaffolder command with its flags
- where it will run: in place, or in a temporary directory then merged
- the target subdirectory, when adding a second stack
- the package manager and the runtime version it needs
- the files and directories it is expected to create
- which prerequisites are missing, such as the .NET SDK, the Flutter SDK, or
  Rust for Tauri
- that it downloads packages from the network

Stop for approval. Running a scaffolder downloads and executes third-party code
and writes many files, so it needs the user's yes through the current tool's
normal approval flow. Do not proceed on an unanswered question.

If a required toolchain is missing, report exactly what to install and stop. Do
not install a system SDK, change a global toolchain, or switch the user's package
manager.

## Step 4 - run the scaffolder

**When the directory is empty**, run the scaffolder in place and skip to Step 5.

**When the directory holds Syntaxis files or an existing application**, use a
temporary directory and merge. This is the core of this skill; follow it exactly.

1. Prefer a genuine in-place mode when the stack has one. `flutter create .` and
   `dotnet new` both write into a non-empty directory. The reference says which
   stacks support this. When in-place works, use it and skip to Step 5.

2. Otherwise create a temporary directory **inside** the project, such as
   `.syntaxis-scaffold/`, and run the scaffolder there with its own target name:

   ```text
   mkdir .syntaxis-scaffold
   cd .syntaxis-scaffold && <scaffolder> app
   ```

   The scaffolder sees an empty directory and succeeds.

3. Merge `.syntaxis-scaffold/app/` into the destination under these rules:

   - **Never overwrite a Syntaxis-managed path**: `AGENTS.md`, `CLAUDE.md`,
     `.agents/`, `.claude/`, and `syntaxis/`. Discard the scaffolder's version.
   - **Never copy `.git/`.** Scaffolders frequently run `git init`; that
     repository is throwaway and must not replace or nest inside the project's.
   - **Never copy `node_modules/`** or another installed dependency tree. Copy
     the manifest and lockfile, then run the install command at the destination
     in Step 6. Moving an installed tree carries absolute paths in its binary
     links and breaks.
   - **Merge `.gitignore`** by appending only the lines the project does not
     already have. Do not replace it.
   - **Keep the project's `README.md` and `LICENSE`** when they exist. Take the
     scaffolder's only to fill a genuine absence.
   - **Any other collision** stops the merge. Show the conflicting paths and ask
     which version to keep. Never resolve a collision silently.

4. Remove `.syntaxis-scaffold/` once the merge is complete and verified. Leave it
   in place if the merge failed partway, and say so in the report so the user can
   inspect it.

When adding a second stack to a project that already has one, put the new
application in its own subdirectory rather than merging it into the root, and say
which directory it landed in.

## Step 5 - record the real commands

Replace the placeholder block in the Commands section of `AGENTS.md` with the
commands this scaffolder actually produced. Read them from the generated
manifest; do not copy the examples in the reference files.

Document, when the stack has them: dev server with its local URL, build,
production start, lint, and typecheck. Include the working directory for any
command that does not run from the repository root.

Remove the `<!-- syntaxis:onboarding-required -->` marker only if `/onboard` has
already run. Otherwise leave it; `/onboard` owns the rest of that section.

Record the stack and its versions in `syntaxis/project-plan.md` when that file
still carries a placeholder for them. Do not rewrite plan sections the user has
already filled in.

Testing commands are not this skill's job. Point to `/tests` for a unit runner,
`/tests browser` for a web harness, and `/tests mobile` for a device harness.

## Step 6 - verify the application runs

Install dependencies with the project's package manager, then prove the scaffold
before claiming success:

1. Run the install command.
2. Run the build command when the stack has one.
3. Start the dev server, confirm it serves, then stop it. For a stack with no
   server, run the equivalent smallest proof, such as `dotnet run` against a
   health endpoint or `flutter analyze`.

A scaffolder that exits zero is not proof. A generated project that cannot
install or build is a failed scaffold: report the exact failing command and its
output. Do not edit generated source to force a green result, and do not describe
the stack as ready.

Leave no server running when the skill ends.

## Step 7 - report

Finish with a concise report:

- stack and template created, with versions
- scaffolder command that ran, and whether it ran in place or through the merge
- files and directories added, and any collision the user resolved
- commands written into `AGENTS.md`
- install, build, and run results
- prerequisites the user still needs
- the suggested next command: `/onboard` for a fresh project, or `/overview`
  when onboarding is already done

Do not commit, push, publish, deploy, or start feature work.

## Interaction with other skills

- `/onboard` runs after this skill and tunes standards, adapters, and visibility
  against the real stack. This skill supplies the commands onboarding reads.
- `/adopt` replaces this skill for a codebase that already ships behavior.
- `/tests`, `/tests browser`, and `/tests mobile` add test harnesses afterward.
- `/prototype` explores the look before or after scaffolding; it writes throwaway
  mockups, never application source.

## Rules

- Run the stack's official scaffolder. Never hand-write an application skeleton.
- Never run a scaffolder before the user approves the exact command.
- Never overwrite a Syntaxis-managed path, and never copy a scaffolder's `.git/`.
- Never resolve a merge collision silently.
- Never install or upgrade a system toolchain, or switch package managers.
- One application per invocation.
- Prove install and build before reporting success.
- Do not commit, push, publish, or deploy.

## Formatting

Format the output to match the project's conventions in
`syntaxis/context/ai-interaction.md`: concise, scannable markdown, with lists for
enumerations and tables for matrices rather than dense paragraphs.
