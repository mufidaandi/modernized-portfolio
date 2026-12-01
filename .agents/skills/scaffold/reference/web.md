# Web scaffolding - Next.js, React with Vite, SvelteKit

Selected by `/scaffold` when the target is a browser application or a full-stack
web framework. Return to `SKILL.md` for the approval, merge, and verification
steps; this file only supplies stack detail.

None of these scaffolders write into a non-empty directory. Every one of them
needs the temporary-directory merge in `SKILL.md` Step 4 when Syntaxis is already
installed.

## Choosing between them

| Stack | Choose it for | Rendering | Backend included |
| --- | --- | --- | --- |
| Next.js | Full-stack React: server rendering, routing, API routes, one deploy | Server and client | Yes, route handlers |
| React + Vite | A pure client app against an API you own, or the smallest React setup | Client only | No |
| SvelteKit | Full-stack Svelte: less runtime, smaller bundles, simpler reactivity | Server and client | Yes, server routes |

When the plans call for server rendering, SEO, or server-side data access, a
client-only Vite app will not cover it; say so rather than scaffolding twice.

## Next.js

```text
npx create-next-app@latest <name>
```

The generator is interactive and asks about TypeScript, ESLint, Tailwind, the
`src/` directory, the App Router, and an import alias. Let the user answer; do
not pass flags that silently decide for them unless they asked. To make the
answers explicit and repeatable, confirm each flag first:

```text
npx create-next-app@latest <name> --typescript --eslint --app --src-dir --use-npm
```

Expected commands, read back from the generated `package.json`:

```text
Dev server: npm run dev (http://localhost:3000)
Build: npm run build
Production server: npm run start
Lint: npm run lint
```

A project that enforces pnpm rejects `npx` with `EBADDEVENGINES`. Use
`pnpm create next-app` there; do not remove the package-manager requirement.

## React with Vite

```text
npm create vite@latest <name> -- --template react-ts
```

The `--` matters: it passes the template through npm to the scaffolder. Drop the
template flag to let Vite ask interactively. Use `react` instead of `react-ts` if
the user explicitly does not want TypeScript.

Vite does not install dependencies. Run the install command at the destination
after the merge, which Step 6 already requires.

```text
Dev server: npm run dev (http://localhost:5173)
Build: npm run build
Preview production build: npm run preview
```

Vite ships no router, data layer, or lint setup. Do not add React Router,
TanStack Query, Tailwind, or a state library as part of scaffolding. Those are
feature decisions for `/feature` under the proportional-engineering contract in
`AGENTS.md`.

## SvelteKit

```text
npx sv create <name>
```

`sv` is the current Svelte CLI and replaced `create-svelte`. It asks for the
template, TypeScript, and add-ons such as ESLint, Prettier, Vitest, and Tailwind.
Let the user choose. Verify the command still resolves before promising it; if
`sv` is unavailable in the environment, report that rather than substituting a
deprecated generator.

```text
Dev server: npm run dev (http://localhost:5173)
Build: npm run build
Preview production build: npm run preview
```

SvelteKit needs an adapter matched to the deployment target. The default
`adapter-auto` resolves at build time on supported hosts and is correct to leave
alone during scaffolding. Choosing a specific adapter belongs to `/release`.

## After the merge

Confirm these landed and are correct:

- the manifest and lockfile
- the framework config: `next.config.*`, `vite.config.*`, or `svelte.config.js`
- `tsconfig.json` when TypeScript was selected
- `.gitignore`, merged rather than replaced, and covering `node_modules`, build
  output, and local environment files
- no `.git/` and no `node_modules/` carried over from the temporary directory

Then follow `SKILL.md` Step 6: install, build, and start the dev server to prove
the scaffold before reporting success.
