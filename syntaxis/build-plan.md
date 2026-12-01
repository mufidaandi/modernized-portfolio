# Build Plan

Keep completed items checked and append new features as the project grows.
Do not renumber completed features; their archived specs refer to those IDs.

## Your features

Shipped (adopted from the existing codebase):

- [x] 1. **Page shell and theming** - app layout, fonts, metadata, light/dark theme, Navbar and Footer
- [x] 2. **Hero and About** - hero with typing effect, about section
- [x] 3. **Skills** - categorized skills grid
- [x] 4. **Projects showcase** - project cards with image/video previews, enlarged preview and video modals, show more/less
- [x] 5. **Contact form** - form posting to the external email API, resume download, back-to-top
- [x] 6. **AI chatbot bubble** - floating chat widget calling the external chatbot API, with section navigation

Moved to a separate project (freelance showcase). Decision: the showcase is its own app on a separate subdomain/domain, so recruiter and client audiences stay apart. Features 7-12 are tracked in that project's build plan, not here:

- [~] 7. **Unlisted showcase route** - new route (for example `/portfolio`) with noindex metadata, excluded from sitemap, no links from the portfolio or navbar
- [~] 8. **Showcase page shell and intro** - client-facing hero/intro and layout reusing existing theme, navbar-less or showcase-specific nav
- [~] 9. **Dosyn case study** - problem, what was built, screenshots/promo video from `dosyn-app/promo`, key features, tech
- [~] 10. **Ask Dra. Andi case study** - telehealth platform: booking, payments, consultations, documents, portals; assets from `askdraandi/marketing`
- [~] 11. **Services and call to action** - what Mufida builds for small businesses (new sites, growth/expansion) and a contact path to the email API
- [~] 12. **Showcase polish and QA** - responsive/accessibility pass (WCAG 2.1 AA), metadata and share preview, confirm the page is truly unlisted

New:

- [x] 13. **New projects: Ask Dra. Andi, dosyn, Quizzer** - three new cards in the Projects section, in the existing card format, placed after the AI Chatbot card
- [x] 14. **Projects section card redesign** - borderless screenshot-first cards in an equal 3-column grid, with a rounded panel and action buttons revealed on hover/focus
