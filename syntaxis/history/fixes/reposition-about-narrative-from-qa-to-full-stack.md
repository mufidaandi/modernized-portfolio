# Fix: Reposition About narrative from QA to full-stack

**Type:** Fix
**Status:** verified
**Branch:** fix/reposition-about-narrative-from-qa-to-full-stack

## The problem

The About section's left-side narrative (`src/components/About.tsx`, lines 64-108)
positions Mufida as a QA analyst moving into QA automation. The desired positioning
is a full-stack engineer who builds reliable products, using AI workflows and
engineering judgment to verify code before it ships.

## The fix

Replace the five paragraphs in the left-hand `motion.div` (the "About Text" block)
with the user-supplied copy, verbatim:

1. Hi, I'm **Mufida** (keep the `text-primary font-semibold` span) - I build full-stack web applications and automated systems that are fast, reliable, and built for real users.
2. With a background in Computer Engineering and full-stack web development, I bridge the gap between shipping features quickly and making sure they actually work. I build end-to-end applications using TypeScript, React, Next.js, Node.js, and PostgreSQL, integrating third-party APIs, payment systems, and AI capabilities.
3. Today, I pair hands-on engineering with modern AI workflows (Claude Code, LLM APIs) to accelerate development, while relying on my software engineering background to critically evaluate, debug, and verify every line of code before it ships.
4. Closing pull-quote (keep the existing italic `border-l-4` styling): "I don't just want to generate code - I want to engineer reliable products people enjoy using." (leading sparkle emoji kept)

Constraints:

- Only the left-hand text block changes. Keep existing classes, the `itemVariants` animation, and JSX apostrophe escaping (`&apos;`).
- The supplied copy uses em dashes. Coding standards ban them in generated content, so use the user's wording but with the dash rendered as in the supplied text only if the user wants it verbatim. Default: keep verbatim as supplied (user-authored copy).
- Do not touch the right-hand experience/education cards.

Out of scope (still QA-positioned, flagged for a follow-up decision):

- `src/app/layout.tsx` title, description, keywords, Open Graph
- `src/components/Hero.tsx` rotating titles and intro
- `src/components/Skills.tsx`, `Projects.tsx` heading, `TestingApproach.tsx`, Navbar "Testing" link
- `src/components/ChatBubble.tsx` suggested question
- About right-hand card captions (e.g. "the technical foundation behind my automation work")

## Build steps

1. [x] Swap the About left-column paragraphs for the new copy in `src/components/About.tsx`.
   **Done when:** the About section shows the new four-block narrative, no QA/Playwright/NEOGOV wording remains in the left column, and `npm run lint` and `npm run build` pass.

## Verify

- `npm run dev`, open http://localhost:3000/#about in light and dark themes.
- Check the left column reads correctly at desktop and phone widths, with the pull-quote styled as before.
- `npm run lint` and `npm run build` are clean.


<!-- syntaxis:completion {"schemaVersion":1,"specBytes":2977,"specSha256":"68c11539b559e2c401a1307d2dd0f9b2134085f3671dba3b2d3330c338f336d9","branch":"refs/heads/fix/reposition-about-narrative-from-qa-to-full-stack","head":"916222ad3818a5b2689c20ef6f88ee8e8bdb02e7","baseRef":"refs/heads/main","baseCommit":"916222ad3818a5b2689c20ef6f88ee8e8bdb02e7","sourceTree":"8d3e9194861b9eff3db43620ea8a2b102249b5aa","absentOptional":[]} -->
