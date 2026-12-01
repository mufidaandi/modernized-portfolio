# Feature: New projects: Ask Dra. Andi, dosyn, Quizzer

**From build-plan:** feature 13
**Build attempt:** 1
**Branch:** feature/new-projects-ask-dra-andi-dosyn-quizzer
**Status:** verified

## Goal

Add three project cards (Ask Dra. Andi, dosyn, Quizzer) to the existing Projects section, in the existing card format, placed directly after the AI Chatbot Assistant card.

## In scope

- Three new entries in the `projects` array in `src/components/Projects.tsx`, inserted after the "AI Chatbot Assistant" entry (resulting order: Expense Tracker, AI Chatbot, Ask Dra. Andi, dosyn, Quizzer, Portfolio v1, Email API, Pet Store, General Store).
- Live Demo links: `https://askdraandi.com`, `https://dosyn.heymufi.com`, `https://quizzer.heymufi.com`.
- Code links: the three repos (`mufidaandi/askdraandi`, `dosyn-app`, `quizzer-app`) returned 404 to an unauthenticated request, so they are treated as private. Their cards show **no Code button**. To support this, `githubUrl` becomes optional on the `Project` type and the Code button renders only when it is set. Existing cards are unchanged.
- One screenshot per card in `public/projects/`, supplied by the user (see Notes). No video (`videoUrl: ""`), so clicking the image opens the existing enlarged-image modal.
- Card copy (title, description, tags, gradient), plain-language, drafted from each project's own overview:
  - **Ask Dra. Andi**: telehealth platform for a solo practice in the Philippines. Patients book and pay for video consultations and receive prescriptions and medical certificates; the doctor manages schedule, payments, and records. Tags: Next.js, React, TypeScript, Prisma, PostgreSQL.
  - **dosyn**: tracker for people on GLP-1 medications that keeps injection schedule, doses, sites, weight, and side effects in one place; records and educates only, no medical advice. Tags: Next.js, React, TypeScript, Prisma, PostgreSQL.
  - **Quizzer**: French A1 study app: quizzes on 36 handbook lessons, brings missed questions back sooner, dashboard of weak spots, comprehensive exam; progress kept in the browser, no accounts. Tags: Next.js, React, TypeScript, Tailwind CSS, Motion.
- Tags are limited to technologies confirmed in each repo's `package.json` or README; verify before writing (Tailwind/Motion confirmed for Quizzer by its README; Prisma/Next/React confirmed for the other two; confirm PostgreSQL and TypeScript for both).

## Out of scope

- The unlisted freelance showcase and case studies (features 7-12, tracked in a separate project).
- Testing callouts (`testingNote`) for the new cards; none are claimed.
- Reworking the Show More/Less threshold, card layout, grid, or intro paragraph. Note the consequence: the visible-by-default five become Expense Tracker, AI Chatbot, and the three new cards; the four older projects move behind "Show More (4 more)".
- Copying promo videos or any asset from the source repos beyond the three screenshots.
- Changes to the other repos.

## Build loop

`workflow.stepReview` is `feature`: implement all steps, then present one review packet. Checkpoint commits are disabled; `/complete` creates the final commit.

## Build steps

- [x] 1. **Make the Code link optional.** In `Projects.tsx`, change `githubUrl: string` to `githubUrl?: string` and wrap the Code `Button` in `{project.githubUrl && (...)}`. *Done when:* `npm run build` passes and existing cards still show Code buttons.
- [x] 2. **Add the three cards.** Insert the entries after the AI Chatbot entry with ids 7, 8, 9 (ids are React keys only; array order drives display), `featured: false`, distinct `gradient` values, `githubUrl` omitted, `videoUrl: ""`, and `image` pointing to the screenshots. *Done when:* `npm run build` and `npm run lint` pass; the three cards render in the required order with correct titles, live links, and no Code button.
- [x] 3. **Visual check.** With `npm run dev`, confirm in light and dark themes at mobile and desktop widths that the cards match existing ones, images load, the enlarged-image modal opens and closes, the Live Demo links point to the three URLs (`target="_blank"`, `rel="noopener noreferrer"`), Show More reveals the remaining four, and no console errors appear. *Done when:* each observed and reported; anything not run is stated as not run.

## Files / areas

- `src/components/Projects.tsx` (type, array, Code button conditional)
- `public/projects/` (three new images)

## Data / contracts

- `Project.githubUrl` becomes optional; no other type change.
- Image paths: `/projects/ask-dra-andi.png`, `/projects/dosyn.png`, `/projects/quizzer.png` (extension may differ if the user supplies another format; the path in the entry must match the actual file).
- The `#projects` anchor and other locked section anchors are untouched.

## Testing

No unit or browser test runner exists, so no automated tests are added. Verification is `npm run build` (typecheck; baseline passes before this work), `npm run lint`, and the manual visual check in step 3. The live sites are not exercised beyond confirming link targets.

## Notes for the AI

- **Prerequisite:** the three screenshots must be in `public/projects/` before step 2 is considered done. If they are absent when implementing, stop and ask; do not ship broken image paths or invent placeholders.
- Assumption to confirm at review: all three repos are private. If any is public, restore its `githubUrl`.
- Follow the existing card entry shape and comment style; do not refactor the component.
- Keep the descriptions factual; do not claim test suites, users, or outcomes not present in the sources. The dosyn copy must not imply medical advice.
- Project media stays in `public/projects/`; never import from the source repos.


<!-- syntaxis:completion {"schemaVersion":1,"specBytes":5716,"specSha256":"425cd9b3d920a061aeb21183339a4a0825ea8c2a424c8ac97fd059e1e36180c7","branch":"refs/heads/feature/new-projects-ask-dra-andi-dosyn-quizzer","head":"28fa6e4857bb1c10cd47ea921f709dcfe3857be0","baseRef":"refs/heads/main","baseCommit":"28fa6e4857bb1c10cd47ea921f709dcfe3857be0","sourceTree":"ea2739251175c44cbcab4f4905d8b52e8e5ce8e9","absentOptional":[]} -->
