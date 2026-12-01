# Project Plan

## 1. Problem - What problem are we solving?

Mufida's personal portfolio (heymufi.com) shows her as a full stack developer to recruiters. It does not yet help her win freelance web-development work. New businesses without a website, and existing businesses that want to expand online, have nothing to look at that shows she can ship real products for them.

This project has two parts:

1. **Existing portfolio (shipped):** a single-page developer portfolio for job hunting.
2. **Web-development showcase (planned):** a separate, unlisted page of the same Next.js app, aimed at freelance clients, that presents two products she built and runs: the **Dosyn app** and the **Ask Dra. Andi telehealth platform**.

## 2. Users - Who is this for?

- **Portfolio (shipped):** recruiters and hiring managers evaluating a full stack developer.
- **Showcase (planned):** prospective freelance clients: new businesses with no website, and businesses with a site that want to grow. They reach it only through a direct link Mufida shares (outreach, proposals, DMs).

## 3. Features - What does the MVP need?

Shipped (portfolio):

- Single-page layout: Navbar, Hero (typing effect), About, Skills, Projects, Contact, Footer
- Projects showcase with image/video previews and show more/less
- Contact form posting to a separate email API service
- Embedded AI chatbot bubble (separate chatbot API) that can navigate sections
- Light/dark theme toggle, WCAG 2.1 AA accessibility work
- Downloadable resume PDF

Planned (showcase):

- Unlisted route (for example `/portfolio`), not linked from the portfolio and hidden from search engines
- Case-study presentation of Dosyn and Ask Dra. Andi (problem, what was built, screenshots/video, tech, outcome)
- Services/offering and "work with me" call to action aimed at small businesses
- Contact path reusing the existing email API

> TODO (confirm): final route name, whether it needs its own contact CTA or reuses the Contact component, and whether pricing/packages appear on the page.

## 4. Data - What are we storing?

Nothing is stored by this app. Content is static in components. Contact messages and chat go to separate external services (email API on `NEXT_PUBLIC_EMAIL_API_URL`, chatbot API on `NEXT_PUBLIC_CHATBOT_API_URL`).

## 5. Tech - What stack are we using?

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4 (CSS-first config), shadcn/ui (Radix), lucide-react
- Framer Motion for animation, next-themes for light/dark
- Fonts: DM Sans and Plus Jakarta Sans via `next/font`
- npm (package-lock.json)
- Source material for the showcase lives outside this repo: `~/Documents/dosyn-app` and `~/Documents/Dr Shira - Telehealth/askdraandi` (marketing assets, promo videos). Copy what is needed into `public/`; do not import from those repos.

## 6. Monetize - How will this make money?

The portfolio itself earns nothing. The showcase exists to generate freelance web-development clients.

## 7. UI/UX - How should this look and feel?

Same visual language as the existing portfolio (theme tokens, fonts, dark/light, accessible). The showcase should feel more client-facing than recruiter-facing: plain-language outcomes over tech stack, clear "get in touch" path. Must remain WCAG 2.1 AA and work on phones.

## 8. Deployment - Where and how will this ship?

> TODO (confirm): live at heymufi.com; host is not recorded in the repo (looks like Vercel-style Next.js). No `.github/` or CI exists. The showcase deploys with the same app.
