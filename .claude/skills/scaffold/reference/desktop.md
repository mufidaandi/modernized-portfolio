# Desktop scaffolding - Electron and Tauri

Selected by `/scaffold` when the target is a desktop application. Return to
`SKILL.md` for the approval, merge, and verification steps; this file only
supplies stack detail.

Neither scaffolder writes into a non-empty directory. Both need the
temporary-directory merge in `SKILL.md` Step 4 when Syntaxis is already
installed.

## Choosing between them

| Stack | Runtime | Bundle size | Choose it for |
| --- | --- | --- | --- |
| Electron | Bundled Chromium and Node.js | Large, roughly 80 MB and up | Node.js APIs in the app, a mature ecosystem, identical rendering everywhere |
| Tauri | The operating system's own webview, Rust backend | Small, single-digit MB | Small installers, lower memory, a Rust backend, tighter default security |

Tauri needs the Rust toolchain and each platform's native build dependencies.
Electron needs only Node.js. If the user has no Rust toolchain and does not want
one, say so before proposing Tauri.

Rendering differs between platforms under Tauri because it uses each system's
webview. Say this when the plans call for pixel-identical output.

## Electron

Two maintained generators. Pick one and say which.

**Electron Forge** — the official toolchain, with packaging and publishing built
in:

```text
npm init electron-app@latest <name> -- --template=vite-typescript
```

Templates include `vite`, `vite-typescript`, and `webpack-typescript`. Prefer a
Vite template for a new project.

**electron-vite** — a leaner Vite-first setup:

```text
npm create @quick-start/electron@latest
```

It asks for the name, the framework (Vue, React, or Svelte), and TypeScript.

```text
Dev: npm start           (Forge)
Dev: npm run dev         (electron-vite)
Package: npm run package
Build installers: npm run make
```

Read the real script names from the generated `package.json`; they differ between
the two generators.

Keep Electron's security defaults. `contextIsolation` stays on and
`nodeIntegration` stays off in the renderer. Do not relax either during
scaffolding; a renderer that needs a privileged capability gets a narrow preload
bridge, which is feature work for `/feature`.

## Tauri

Prerequisites: the Rust toolchain via `rustup`, plus each platform's build
dependencies — Xcode command line tools on macOS, and WebKitGTK and build
essentials on Linux. Verify and report what is missing rather than installing a
system toolchain.

```text
npm create tauri-app@latest
```

It asks for the name, the frontend language, the package manager, and the UI
template such as React, Vue, Svelte, or vanilla. It can also scaffold a Rust-only
frontend.

```text
Dev: npm run tauri dev
Build: npm run tauri build
```

The first `tauri dev` compiles the Rust backend and is slow. That is expected;
do not treat it as a hang or interrupt it early.

Keep Tauri's capability allowlist narrow. The generated configuration grants very
little by design. Widening filesystem, shell, or HTTP capabilities is a feature
decision with a real security boundary, not a scaffolding step.

## After the merge

Confirm these landed and are correct:

- the manifest and lockfile
- `forge.config.*` or `electron.vite.config.*` for Electron
- `src-tauri/` with `Cargo.toml` and `tauri.conf.json` for Tauri
- `.gitignore`, merged rather than replaced, and covering `node_modules`, `out/`,
  `dist/`, and `src-tauri/target/`
- no `.git/` and no `node_modules/` carried over from the temporary directory
- no code-signing certificates or private keys

Then follow `SKILL.md` Step 6: install, build, and launch the app once to prove
the window opens. A headless environment cannot open a window; when that is the
case, prove the build and report the launch as unverified rather than implying it
ran.
