# Fix: Left-align section headings and skills cards

**Type:** Fix
**Status:** verified
**Branch:** fix/left-align-section-headings-skills-cards

## The problem

- Section headers (About, Skills, Projects, Contact) are centered: `text-center` wrapper, with the gradient underline and subtitle using `mx-auto`.
- In Skills, the last category card is pushed to the middle column on large screens (`lg:col-start-2`, `md:col-span-2`), so the card grid isn't left-aligned.

## The fix

- `About.tsx:46`, `Projects.tsx:195`, `Skills.tsx` header: drop `text-center`; remove `mx-auto` from the underline bar and the subtitle `<p>`, so they sit at the left edge.
- `Contact.tsx`: the header block (line ~137) is inside a `text-center` wrapper shared with the form and links. Left-align only the heading and underline (add `text-left` on the header block, drop `mx-auto` on the bar); leave the rest of Contact as is.
- `Skills.tsx` grid: remove the conditional class on the last card so cards flow left to right from the first column.
- Must not break: the "Currently leveling up" row, the Projects "view more" block, mobile layout.

## Build steps

- [x] 1. Apply the class changes in the four section components. **Done when:** every section heading, underline, and subtitle starts at the left content edge, and the 4th Skills card sits in column 1 of row 2 on desktop.

## Verify

Run `npm run dev`, open http://localhost:3000, scroll through About, Skills, Projects, and Contact at desktop and phone widths. Run `npm run build` to confirm no type or lint errors.
