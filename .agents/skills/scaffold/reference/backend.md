# Backend scaffolding - ASP.NET Core and other runtimes

Selected by `/scaffold` when the target is a server, API, or service. Return to
`SKILL.md` for the approval, merge, and verification steps; this file only
supplies stack detail.

A backend is very often the *second* stack in a repository. When a front end is
already present, put the API in its own subdirectory and say which one, rather
than merging it into the root.

## ASP.NET Core

Prerequisites: the .NET SDK. Verify with `dotnet --info` and report the installed
version. Do not install or switch a system SDK.

**`dotnet new` writes into a non-empty directory.** Prefer it; skip the
temporary-directory merge.

Choose the template from the actual need:

| Need | Template |
| --- | --- |
| JSON API, minimal APIs | `dotnet new webapi` |
| JSON API, controller classes | `dotnet new webapi --use-controllers` |
| Server-rendered pages and interactive UI | `dotnet new blazor` |
| Server-rendered pages, MVC | `dotnet new mvc` |
| Real-time or background service | `dotnet new worker` |
| Class library | `dotnet new classlib` |

A solution keeps multiple projects coherent and is worth creating as soon as
there is more than one:

```text
dotnet new sln --name MyApp
dotnet new webapi --output src/MyApp.Api
dotnet sln add src/MyApp.Api
```

Add `dotnet new gitignore` when no `.gitignore` covers .NET build output. Merge
its lines into the existing file rather than replacing it.

```text
Dev server: dotnet run --project src/MyApp.Api
Build: dotnet build
Test: dotnet test
Publish: dotnet publish -c Release
```

Read the real launch URL from `Properties/launchSettings.json` rather than
assuming a port. Recent templates default to HTTPS and may need
`dotnet dev-certs https --trust` once on the machine; report that as a user step.

Do not add Entity Framework, a database provider, authentication, Docker, or a
logging framework during scaffolding. Each is a feature decision under the
proportional-engineering contract in `AGENTS.md`.

## Node.js and other runtimes

No universal official scaffolder exists for a Node API, so the honest answer is
usually a small manual setup rather than a generator. Confirm the exact shape
with the user first.

| Runtime | Starting point |
| --- | --- |
| Express | `npm init -y`, then add `express` and a single entry file |
| NestJS | `npx @nestjs/cli new <name>` |
| Fastify | `npm init fastify` |
| Deno | `deno init` |
| Bun | `bun init` |
| Go | `go mod init <module>` |
| Python, FastAPI | `uv init` or `python -m venv .venv`, then add `fastapi` |
| Rust, Axum | `cargo init`, then add `axum` and `tokio` |

Keep the first version small: one entry point, one health route, and the real
commands recorded in `AGENTS.md`. Routing structure, validation layers, ORMs, and
middleware stacks belong to `/feature`.

For NestJS, which does have a real generator:

```text
npx @nestjs/cli new <name>
```

It asks for the package manager and needs the temporary-directory merge when
Syntaxis is already installed.

## After the scaffold

Confirm these landed and are correct:

- the project or module file: `*.csproj`, `package.json`, `go.mod`, or
  `Cargo.toml`
- the solution file, when one was created, with every project added to it
- `.gitignore`, merged rather than replaced, and covering `bin/`, `obj/`,
  `node_modules/`, `target/`, and virtual environment directories
- no `.git/` and no installed dependency tree carried over from a temporary
  directory
- no connection strings, API keys, or secrets in committed configuration

Then follow `SKILL.md` Step 6: restore or install, build, start the server, and
confirm it answers on its real URL before reporting success. A build that
succeeds while the server fails to start is a failed scaffold.

Record the port and the working directory in `AGENTS.md`, since a backend in a
subdirectory will not run from the repository root.
