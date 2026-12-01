# Fix: Reposition portfolio as full stack developer

**Type:** Fix
**Status:** verified
**Branch:** fix/reposition-portfolio-as-full-stack-developer

## The problem

The whole portfolio presents the owner as a QA Automation Engineer (title, hero copy, Testing section, Playwright/CI notes on projects, QA skills, QA card in About). The owner wants to be positioned as a **full stack software developer**, with all QA content removed.

## The fix

Remove QA/testing positioning everywhere; replace with full-stack positioning. Content only, with no new components, dependencies or config.

| File | Change |
| --- | --- |
| `src/components/TestingApproach.tsx` | Delete. |
| `src/app/page.tsx` | Remove the `TestingApproach` import and usage. |
| `src/components/Navbar.tsx` | Remove the "Testing" link (`#testing-approach`) and the unused `TestTube2` import. |
| `src/components/Skills.tsx` | Remove the "Test Automation & QA" category (Playwright, API Testing, Accessibility Testing, Cross-Browser Testing, ...). Reword the intro (line ~116, "built around testing software") to full-stack. Retarget or remove the scroll-down button that points to `#testing-approach` (lines ~194-208) so it goes to `#projects`. Drop Playwright from any other list (~line 168). |
| `src/components/Projects.tsx` | Remove `testingNote` from the type, data and the "Testing & CI" callout (~lines 343-348). Remove "Playwright" from tech tags. Reword descriptions that mention the Playwright suite (ExpenSure ~line 37, email API ~line 132). Reword the section intro (~line 239) to drop "Playwright test suites and CI behind them". |
| `src/components/Hero.tsx` | `titles`: drop "QA automation engineer" and "accessibility QA specialist". Use full-stack titles, e.g. "a full stack software developer", "a React & Next.js developer". Rewrite the tagline (lines ~110-115) around building full-stack products. Remove the ":)" from "i'm mufida :)". |
| `src/components/About.tsx` | Rework the right-side cards (see below). Reword "my automation work" copy. |
| `src/components/ChatBubble.tsx` | Replace the suggested prompt "What's her QA and testing background?" (line ~46) with a full-stack one. |
| `src/app/layout.tsx` | Update `<title>`, description, keywords and OpenGraph copy to "Full Stack Software Developer". Remove the QA/Playwright/Accessibility Testing keywords. |
| `src/components/Navbar.tsx` (resume) | Hide both resume download controls: the desktop/menu "Download Resume" item (~line 162) and the icon with its "Resume" tooltip (~line 277). Remove or comment out the markup, and clean up any now-unused imports and `hoveredItem === "Resume"` state. Hidden for now: keep `public/Mufida_Resume_2026.pdf` in place so it is easy to restore. |
| `src/components/Contact.tsx` | Hide the "Download Resume" button block (~line 277). |
| `README.md` | Check for QA wording and update it if present. |

### About cards (keep the card layout and styling)

1. **Post-Graduate Diploma**: Full Stack Software Development, Lambton College, Toronto, Canada. Dean's Honour List. *(unchanged, kept first)*
2. **Bachelor's Degree**: Computer Engineering, University of the Immaculate Conception (Philippines).
3. **Full-Stack Software Engineer**: Netzon Group & Independent Projects (2021 – Present). Stack line: React • Next.js • Node.js • PostgreSQL • REST APIs • AI Integrations.

The "Accessibility QA Analyst (NEOGOV)" and "Software Developer (Previous Experience)" cards are removed. Card 3 replaces both.

### Open questions (confirm at review)

- **Card count:** the request names 3 cards but says "keep the 4-card layout". The default here is **3 cards**. To keep 4, say what card 4 should be. One option is to split the stack line out into its own "Core Stack" card.
- **Hero emoji:** the hero has no 🙂, only `:)` in "i'm mufida :)" and a 👋 in the greeting. The default is to remove `:)` and keep 👋.
- **Resume PDF:** `public/Mufida_Resume_2026.pdf` may still be QA-focused. The download buttons are hidden in this fix, but the file itself is still publicly reachable at `/Mufida_Resume_2026.pdf`. Removing or replacing it is out of scope.
- **Skills section:** after removing the QA category, the other categories stay as they are. Say so if the skills should be rebalanced further.

### Must not break

- Section anchors and scroll-down links (no link may point to the removed `#testing-approach`).
- Dark and light theme, layout and animations of the remaining cards and sections.
- `npm run build` (typecheck) and `npm run lint` pass with no unused imports.

## Build steps

1. **Content and structure removal.** Delete `TestingApproach.tsx` and update `page.tsx`, `Navbar.tsx`, `Skills.tsx` and `Projects.tsx`.
   *Done when:* the build passes and no "Testing" nav link or section appears.
2. **Full-stack repositioning copy.** Update `Hero.tsx`, `About.tsx`, `ChatBubble.tsx`, `layout.tsx` and `README.md` as above.
   *Done when:* `grep -rniE "\bqa\b|playwright|testing|test automation" src README.md` returns no positioning content.

## Verify

- `npm run build` and `npm run lint` pass.
- `npm run dev`: the hero rotates only full-stack titles and has no `:)`. The nav has no Testing link. The About section shows the 3 cards above. The projects show no testing callout or Playwright tags. The skills scroll-down button lands on Projects.
- No "Download Resume" button or icon appears in the navbar (desktop and mobile) or the Contact section.
- The page title and meta description say Full Stack Software Developer (view source).


<!-- syntaxis:completion {"schemaVersion":1,"specBytes":5545,"specSha256":"dc1cb9dea0147f98961d93572e71d79e8d7719fec113daabc2bb773f4c21edef","branch":"refs/heads/fix/reposition-portfolio-as-full-stack-developer","head":"8229378e6c986ac4bdadbdbe5715f5509faaef6c","baseRef":"refs/heads/main","baseCommit":"8229378e6c986ac4bdadbdbe5715f5509faaef6c","sourceTree":"45ba4051f92e5787bc17156a420bce1bc2d2a5ea","absentOptional":[]} -->
