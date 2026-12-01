# Feature: Projects section card redesign

**From build-plan:** feature 14
**Build attempt:** 1
**Branch:** feature/projects-section-card-redesign
**Status:** verified

## Goal

Restyle the project cards in the Projects section to a screenshot-first layout: a borderless card at rest, and on hover or keyboard focus a rounded panel appears behind the card and the action buttons are revealed beside the title. Content, links, and modals stay as they are.

## Design reference

- Resting state: [projects-cards-rest.webp](../reference/projects-cards-rest.webp)
- Hover state: [projects-cards-hover.webp](../reference/projects-cards-hover.webp)

What to take from them:

- Rest: rounded screenshot on top with no card border or background, then title, then pill tags, then description. Three equal columns.
- Hover: a rounded, slightly lighter panel appears behind the whole card (the panel extends past the content, to the full row height). A button appears on the right of the title row (the reference's "Remix" position). The card does not scale or lift.

## In scope

- Card layout in `Projects.tsx`: remove the border, card background, gradient overlay, decorative corner glow, project number (`01`), and the `featured` two-column span and larger type. All cards are equal width in a 1 / 2 / 3 column grid (mobile / md / lg).
- Image on top: fixed aspect ratio (`aspect-video`), `object-cover`, rounded corners. Clicking it still opens the video modal (if `videoUrl`) or the enlarged-image modal, with the existing hover icon overlay.
- Title, pill tags (existing `Badge`), then description below the image. Remove the per-tag hover scale.
- Hover/focus panel: use constant padding with a matching negative margin so the panel appears without shifting layout. Use theme tokens only (e.g. `bg-card` / `bg-muted`, `rounded-2xl`) so it works in light and dark. The panel shows on `:hover` and `:focus-within`.
- Actions: Watch Demo (only when `videoUrl`), Code (only when `githubUrl`), and Live Demo, in the title row on the right (wrapping below the title when narrow). Keep the current link targets, `rel`, `aria-label`s, and the `#contact` scroll behavior for the Email API card. They fade in on hover and focus-within, and are always visible on devices with no hover (`@media (hover: none)`). Hidden actions must still be keyboard-reachable (use opacity, not `display: none` or `visibility: hidden`, so they stay in the tab order and reveal on focus).
- Initial visible count changes from 5 to 6 so the 3-column grid ends on a full row. Show More/Less is unchanged otherwise (label counts follow the new number).
- Keep the staggered entrance animation. Transitions use `motion-safe:` utilities (or equivalent) so reduced-motion users get no movement.

## Out of scope

- The section header, heading alignment, intro text, background glow, and the bottom "scroll to Contact" area.
- Project data, copy, order, images, links, or new/removed projects.
- Video and image modal behavior and styling.
- Other sections, theme tokens, `globals.css`, new dependencies, or splitting the component into new files.
- Adding a test runner or browser harness.

## Build loop

`workflow.stepReview` is `feature`: implement all steps, then present one review packet. `checkpointCommits` is `disabled`: no per-step commits; `/complete` creates the final feature commit.

## Build steps

- [x] 1. **Resting card layout.** In `src/components/Projects.tsx`, restructure each card to the borderless layout (image, title, tags, description) in an equal-width grid. Drop the border, background, gradient overlay, corner glow, number, featured span, and card scale/lift. Keep entrance animation, image-click modals, and the existing action buttons in a simple row for now. Done when: `npm run build` and `npm run lint` pass and the section shows equal borderless cards with all links and both modals working.
- [x] 2. **Hover/focus panel and action reveal.** Add the padded panel (negative-margin trick, no layout shift) shown on hover and focus-within, move the actions to the right of the title row, fade them in on hover/focus-within, and keep them always visible on `hover: none` devices. Use `motion-safe:` transitions. Done when: in the browser, hovering a card shows the rounded panel and actions without shifting neighbors; Tab to a card's link reveals the same; both themes look correct; `npm run build` and `npm run lint` pass.
- [x] 3. **Count and responsive pass.** Change the initial visible count to 6 and update Show More/Less. Check phone, tablet, and desktop widths. Done when: 6 cards show initially with a full last row at `lg`, "Show More (3 more)" reveals the rest, nothing overflows at 375px, and build and lint pass.

## Files / areas

- `src/components/Projects.tsx` (only file expected to change). Reuses existing `Badge` and `Button` from `src/components/ui/`.
- `syntaxis/reference/projects-cards-rest.webp`, `projects-cards-hover.webp` (design references, already stored).

## Data / contracts

- The `Project` type and `projects` array are unchanged except the `featured` and `gradient` fields may be removed if nothing uses them afterwards (remove them to avoid dead data). No stored data and no API calls.
- Locked: section anchor `id="projects"` stays (navigation and the chatbot rely on it).
- Project text comes from the static array and is rendered as React text, so no new sanitization is needed.

## Testing

- No unit test runner, browser harness, or Verify command exists. Typecheck happens through `npm run build`; run `npm run build` and `npm run lint`.
- Manual browser check with the dev server (`npm run dev`, http://localhost:3000), recorded as screenshots at ~375, ~768, and desktop widths, in light and dark: rest state, hover state, and keyboard focus state.
- Check by hand: image click opens the right modal (video for Expense Tracker, image for others); Code and Live Demo open correct URLs in a new tab; the Email API card's Live Demo scrolls to Contact; Show More/Less works; reduced motion (emulated) removes the movement.
- Contrast: card text and the revealed buttons on the hover panel meet WCAG 2.1 AA in both themes. Do not claim this without checking it.

## Notes for the AI

- Follow `coding-standards.md`: Tailwind v4, theme tokens, shadcn primitives with `cn()`, visible focus, descriptive `alt` and `aria-label`s. Do not add inline styles.
- The old card wrapper used `whileHover` scale; remove it and rely on CSS for the panel. Keep the `motion.div` only for the entrance.
- Keep image `alt` text as it is today. The `fill` image needs the container's `relative` and a `sizes` hint is welcome.
- Images vary in shape; `aspect-video` with `object-cover` (try `object-top`) may crop some screenshots. Judge this in the browser and adjust only the crop position, not the data.
- Do not start a dev server from this skill's planning; do that during implementation.

## Open questions

None blocking. Decisions made from the screenshots, easy to change in review: the hover button position maps to Watch Demo / Code / Live Demo; the initial count becomes 6; the `featured` span and project numbers are removed.


<!-- syntaxis:completion {"schemaVersion":1,"specBytes":7153,"specSha256":"6dc79cf50f0730a24710fcecf807acf0eef670a95893ddad75ebe9a8ba36c816","branch":"refs/heads/feature/projects-section-card-redesign","head":"0244a25d9d4d52c6c4de1a0dec68ae841b950937","baseRef":"refs/heads/main","baseCommit":"0244a25d9d4d52c6c4de1a0dec68ae841b950937","sourceTree":"ef3d9b3b621b5cc78ca7e323c5c1a5646b38c72e","absentOptional":[]} -->
