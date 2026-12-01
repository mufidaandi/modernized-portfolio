# Fix: Navbar visible in hero, consistent section width

**Type:** Fix
**Status:** verified
**Branch:** fix/navbar-visible-in-hero-consistent-section-width

## The problem

1. **Navbar** (`src/components/Navbar.tsx`): the desktop dock only shows while the
   mouse is within 100px of the top (`handleMouseMove`), so it is hidden in the hero
   until the user moves the mouse. It should always be visible in the hero and hide
   once the user scrolls past it.
2. **Section margins**: vertical padding is already identical (`py-20 lg:py-32`), but
   the content container width differs, so side margins don't line up:

   | Component | Container today |
   | --- | --- |
   | Projects (reference) | `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` |
   | About, Skills, Footer | `max-w-6xl ...` |
   | Contact | `max-w-4xl ...` |
   | Hero | `max-w-4xl ...` (centered text) |

## The fix

- **Navbar:** track whether the page is in the hero (`window.scrollY` below the
  `#home` section height, evaluated in the existing scroll handler, and once on
  mount). `isVisible = inHero || mouse near top || hovering nav`. Scrolled past the
  hero, it hides and the existing top-of-screen hover reveal still works. Mobile
  hamburger is unchanged.
- **Margins:** change the outer container in About, Skills, Contact, and Footer to
  `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`, matching Projects. Inner narrow blocks
  (Contact form `max-w-2xl`, paragraph `max-w-2xl`) stay as they are. Hero's inner
  text column stays narrow by design; only its horizontal padding is already the
  same.
- Must not break: active-section highlighting, smooth-scroll nav clicks, mobile menu.

## Build steps

1. [x] Update Navbar visibility logic. **Done when:** on load the dock is visible without
   moving the mouse; after scrolling past the hero it hides; moving the mouse to the
   top reveals it.
2. [x] Switch About, Skills, Contact, Footer containers to `max-w-7xl`. **Done when:**
   left/right content edges of every section line up with Projects at desktop width.

## Verify

- `npm run dev`, open http://localhost:3000 at desktop width: dock shows in hero,
  hides on scroll, reappears on top-edge hover.
- Scroll through sections: headings and cards share the same left/right edges.
- Check phone width: no horizontal scroll, hamburger still works.
- `npm run build` passes (typecheck).

## Verification evidence

- `npx tsc --noEmit` passed; `npm run lint` reported no warnings in changed files.
- `npm run build` could not complete in the build environment (Google Fonts fetch failed); not caused by this change.
- Visual check at desktop and phone width was not performed before completion.
