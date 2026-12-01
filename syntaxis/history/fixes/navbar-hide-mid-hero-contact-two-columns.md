# Fix: Hide navbar at mid-hero scroll and split Contact into two columns

**Type:** Fix
**Status:** verified
**Branch:** fix/navbar-hide-mid-hero-contact-two-columns

## The problem

Two small UI changes:

1. **Navbar hides too late.** In `src/components/Navbar.tsx`, `inHero` is `window.scrollY < hero.offsetHeight - 100`, so the navbar stays visible nearly through the whole hero. It should hide once the user has scrolled about halfway past the hero.
2. **Contact is a single centered column.** In `src/components/Contact.tsx`, the intro, form, and links (email, GitHub, LinkedIn) are stacked and centered. It should be two columns: contact info on the left, the form on the right.

## The fix

**Navbar**
- Change the `inHero` threshold to `window.scrollY < (hero?.offsetHeight ?? 0) / 2`.
- Keep the other reveal triggers (cursor within 100px of the top, hovering the nav) and the mobile hamburger as they are.

**Contact**
- Wrap the intro text and `contactLinks` in a left column and the existing form in a right column: `grid lg:grid-cols-2 gap-12 lg:gap-16` (stacked on smaller screens, info first).
- Left column: intro paragraph, then the links as a left-aligned vertical list (icon plus label), keeping the existing hover colors and aria-labels.
- Right column: the form unchanged (fields, validation, status messages, submit logic), dropping `max-w-2xl mx-auto`.
- Left-align the content (drop the section-level `text-center` and the intro's `mx-auto`) to match the other sections' left-aligned headings. Keep the heading, animation variants, and "Back to Top" area.
- Must not break: the `#contact` anchor, the email API call, form accessibility (labels and focus rings), and light and dark themes.

## Build steps

- [x] 1. **Navbar threshold.** One-line change in `Navbar.tsx`.
   *Done when:* scrolling about halfway past the hero hides the navbar. Moving the mouse to the top or hovering reveals it again.
- [x] 2. **Contact two-column layout.** Restructure `Contact.tsx` as described.
   *Done when:* at `lg` and above, info sits on the left and the form on the right. Below `lg`, they stack with info first. Nothing is centered or overflowing.

## Verify

- `npm run dev`, open http://localhost:3000. Scroll slowly through the hero. The navbar should disappear around the halfway point, and reappear when the cursor goes near the top.
- Scroll to Contact at desktop width and at about 375px. Check the layout in both themes.
- Submit the form. The success and error states still render, and the links open correctly.
- `npm run lint` and `npm run build` pass.

## Verification

- `npm run lint`: 0 errors (warnings only in bundled skill scripts)
- `npm run build`: passed
- Browser check of the navbar threshold and Contact layout was not run in this session.
