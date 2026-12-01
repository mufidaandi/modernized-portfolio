# Modernized Portfolio - Project Overview

<!-- syntaxis:source-hash a60b92252f566e165462bfac88d398477866a9618a7c8ff1e12950932f4e89d0 -->

> Next.js developer portfolio (heymufi.com) for recruiters, plus a planned unlisted web-development showcase page that attracts freelance clients.

## Problem

Mufida's portfolio presents her as a full stack developer to recruiters, but gives freelance prospects nothing that shows she can ship products for businesses. New businesses without a site, and existing ones wanting to expand, need to see real delivered work. The planned showcase presents the Dosyn app and the Ask Dra. Andi telehealth platform for that audience.

## Users

- **Recruiters and hiring managers** - evaluate a full stack developer via the shipped single-page portfolio.
- **Freelance prospects** - new or growing businesses. They reach the showcase only through a direct link Mufida shares (outreach, proposals, DMs), never through the portfolio.

## Features

Build-plan order. Features 1-6, 13 and 14 are shipped. 7-12 are marked moved to a separate showcase project (tracked in that project's build plan, not here).

1. **Page shell and theming** (shipped) - layout, fonts, metadata, light/dark theme, Navbar, Footer.
2. **Hero and About** (shipped) - typing-effect hero, about section.
3. **Skills** (shipped) - categorized skills grid.
4. **Projects showcase** (shipped) - project cards, image/video previews, modals, show more/less.
5. **Contact form** (shipped) - posts to external email API; resume download; back-to-top.
6. **AI chatbot bubble** (shipped) - floating chat calling external chatbot API, can navigate sections.
7. **Unlisted showcase route** - new route (e.g. `/portfolio`), noindex, excluded from sitemap, no links from the portfolio or navbar.
8. **Showcase page shell and intro** - client-facing intro and layout on the existing theme; showcase-specific nav or none.
9. **Dosyn case study** - problem, build, screenshots/promo video, key features, tech. Headline of the showcase with 10.
10. **Ask Dra. Andi case study** - telehealth platform: booking, payments, consultations, documents, portals.
11. **Services and call to action** - what she builds for small businesses, contact path to the email API.
12. **Showcase polish and QA** - responsive and WCAG 2.1 AA pass, metadata/share preview, verify the page is unlisted.
13. **New projects: Ask Dra. Andi, dosyn, Quizzer** (shipped) - three new cards in the existing Projects section, same card format, placed after the AI Chatbot card.
14. **Projects section card redesign** (shipped) - borderless screenshot-first cards in an equal 3-column grid, with a rounded panel and action buttons revealed on hover/focus.

## Data model

None. No database; all content is static in components. Contact messages and chat go to external services.

> Locked: section anchors `home`, `about`, `skills`, `projects`, `contact` are relied on by navigation and the chatbot.

## Tech stack

- **Next.js 16 (App Router), React 19, TypeScript** - app framework
- **Tailwind CSS v4, shadcn/ui (Radix), lucide-react** - styling and UI primitives
- **Framer Motion** - animation
- **next-themes** - light/dark
- **DM Sans, Plus Jakarta Sans** - fonts via `next/font`
- **npm** - package manager
- External services: email API (`NEXT_PUBLIC_EMAIL_API_URL`, default `http://localhost:3001`) and chatbot API (`NEXT_PUBLIC_CHATBOT_API_URL`, default `http://localhost:3002`)
- Showcase source material lives outside the repo (`~/Documents/dosyn-app`, `~/Documents/Dr Shira - Telehealth/askdraandi`); copy needed assets into `public/`, never import from those repos.

## Monetization

None for the site. The showcase exists to generate freelance web-development clients.

## UI/UX

Shared visual language with the portfolio (theme tokens, fonts, dark/light, WCAG 2.1 AA, mobile-friendly). The showcase is more client-facing: plain-language outcomes over tech stack, clear "get in touch" path.

- `/` - portfolio single page (Hero, About, Skills, Projects, Contact)
- `/portfolio` (name TBD) - unlisted freelance showcase

## Deployment

Live at heymufi.com. Scripts: `npm run dev`, `npm run build`, `npm run start`. No `.github/` CI. The showcase ships with the same app.

> TODO: hosting provider is not recorded.

## Open questions

- Feature 13 is in the build plan but not in `project-plan.md` section 3; add it there if it should count as product scope.
- Features 7-12 are marked moved to a separate project in the build plan, while `project-plan.md` still describes the showcase as part of this app.
- Final showcase route name.
- Own call to action for the showcase, or reuse the Contact component?
- Does pricing or packages appear on the page?
- Hosting provider.
- "Unlisted" means noindex and unlinked only; the URL stays openly reachable.
