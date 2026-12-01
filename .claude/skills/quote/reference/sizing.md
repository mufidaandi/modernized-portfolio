# Sizing guide

Starting ranges for turning a mock-up into an effort estimate. They are
deliberately generic: a team's own delivered projects beat this table. When
`quotes/rates.md` exists, its rates, sizes, and terms take precedence over
everything here.

All hours are **full-stack effort for the real system**: UI in the chosen
framework, API, persistence, server-side validation and permissions, and the
developer's own tests. QA, project management, and contingency are added on
top by `price.mjs`, so never pad an item for them.

Each row gives optimistic / likely / pessimistic (O / M / P) hours.

## Screens and flows

Size every main tab, bubble, and key flow from the mock-up's blueprint. A tab
with sub-tabs is several lines, one per sub-area.

| Tier | What it looks like | O | M | P |
| --- | --- | ---: | ---: | ---: |
| S | Read-only list or detail view, simple settings form, static page | 4 | 8 | 14 |
| M | CRUD with validation, search and filters, a report with date range and CSV export | 10 | 18 | 30 |
| L | Multi-step flow with business rules: checkout with split payment, booking slot picker with conflicts, enrollment with fees and a payment plan | 24 | 40 | 64 |
| XL | An engine: recipe-driven stock deduction, staff scheduling, offline sync, real-time boards across devices | 48 | 80 | 130 |

Move one tier up when a screen has a manager approval, an audit-sensitive
action, or several roles that see different things. Move one tier down when
the screen is a near-copy of one already priced.

## Foundation (once per project)

| Item | O | M | P |
| --- | ---: | ---: | ---: |
| Project setup, environments, CI, deployment pipeline | 8 | 16 | 28 |
| Data model and database migrations | 12 | 24 | 40 |
| Authentication: sign-in, reset, sessions | 10 | 18 | 30 |
| Roles and permissions, including manager PIN approvals | 10 | 20 | 36 |
| App shell in the real framework: navigation, responsive layout, mobile tab bar, light and dark | 12 | 24 | 40 |

The mock-up already settled the design, so do not add a UX design phase
unless the client asked for more design work. Rebuilding the shell in the real
framework is still effort, which is why it stays on this list.

## Cross-cutting features

| Item | O | M | P |
| --- | ---: | ---: | ---: |
| Audit trail: server-side, append-only, tamper-evident | 8 | 16 | 28 |
| Settings and tenant branding (logo upload, accent) | 6 | 12 | 20 |
| Notifications, per channel (email, SMS, push) | 6 | 12 | 24 |
| Printable document, per template (receipt, invoice, prescription) | 4 | 8 | 16 |
| Multi-branch or multi-tenant data separation | 16 | 32 | 56 |
| Installable PWA with offline read | 16 | 32 | 60 |

## Integrations and data

Price each one separately. These carry the most uncertainty, so lean toward
the pessimistic end when the vendor or its documentation is unknown.

| Item | O | M | P |
| --- | ---: | ---: | ---: |
| Payment gateway (cards, wallets, QR) | 16 | 32 | 60 |
| Hardware: receipt printer, barcode scanner, cash drawer | 12 | 24 | 48 |
| Accounting or ERP export or sync | 16 | 32 | 64 |
| Any other third-party API | 8 | 16 | 32 |
| Data migration from spreadsheets or an old system | 12 | 24 | 48 |

## Launch and after

| Item | O | M | P |
| --- | ---: | ---: | ---: |
| Production deployment and launch support | 8 | 12 | 20 |
| Training and handover documentation | 4 | 8 | 12 |
| Warranty or hypercare period (per 30 days) | 8 | 16 | 24 |

Hosting, domains, third-party subscriptions, and maintenance retainers are
**recurring** costs, not build items. List them under `recurring`.

## What the mock-up fakes

The mock-up runs entirely in the browser with generated data. The real
system needs each of these, and each belongs somewhere in the estimate:

- **Persistence and backups.** Data lives in a database, not `localStorage`.
- **Real authentication.** The demo PIN and lock screen are props.
- **Server-side enforcement.** The mock-up checks permissions in the browser;
  the real system must enforce them on the server.
- **Concurrency.** Two cashiers, one stock count, at the same time.
- **Real money.** Payments, refunds, and reconciliation with a provider.
- **A real audit trail.** Written on the server, never editable by the user.
- **File storage.** Logo uploads, attachments, generated documents.
- **Delivery.** Emails and SMS actually leave the system.
- **Real volume.** Pagination, indexes, and reports that stay fast with years
  of data.
- **Error states.** Network loss, timeouts, provider outages.
- **Seed and admin tools.** The daily regenerated data becomes setup screens
  and imports.

If the client handles sensitive data (patients, students, payments), ask
whether they have specific privacy or compliance obligations. Do not assume
or price one they did not name.

## Overheads and contingency

| Line | Typical | Notes |
| --- | --- | --- |
| QA and testing | 15–25% (default 20%) | Higher when there are payments or many roles |
| Project management and client communication | 10–15% (default 10%) | Higher for many stakeholders |
| Contingency | 10% / 15% / 25% | Well understood / standard / new integrations or vague scope |

## Timeline

`price.mjs` divides loaded hours by team capacity. Default to 30 productive
hours per person per week, not 40: meetings, reviews, and support eat the
rest. Present it as "about N weeks", never as a promised date.

## Pricing models

| Model | When it fits | What the quote shows |
| --- | --- | --- |
| Fixed price | A defined MVP the client has clicked through | One price per phase, total, milestones |
| Time and materials | Scope still moving, or a long engagement | The rate, the effort range, and a cap if the user wants one |
| Phased | Big scope, budget-conscious client | Phase 1 fixed; later phases as add-ons with indicative prices |
