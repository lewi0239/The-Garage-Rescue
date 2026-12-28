# Spec: Spring 2027 booking banner

Status: ready to build
Judged from: code only (no screenshot)

## Summary

A slim, full-width announcement strip at the very top of the page, above the navbar, that reads "Now booking for Spring 2027" and links to the contact form. It is static: no dismiss button, no JavaScript, no state.

## Placement

The navbar (`src/components/Navbar.tsx`) is `sticky top-0 z-50`, 64 px tall, and in normal document flow. It is not `fixed`.

Put the banner in `src/App.tsx` as the first element, before `<NavBar />` and outside `<main>`:

```
<SpringBanner />   // new, scrolls away
<NavBar />         // sticky top-0, unchanged
<main>
  <Hero id="hero" />
  ...
```

How this behaves:

- On load, the banner is at the top and the navbar sits directly below it.
- When the user scrolls, the banner scrolls out of view and the navbar sticks at `top-0` as it does today.
- The banner is never hidden behind the navbar, because both are in flow and the banner comes first.
- The hero needs no extra padding or offset. Its `min-h-[90vh]` stays as is; the hero content starts about 36 px lower on desktop (about 64 px on the narrowest phones).
- Pricing's `sticky top-16` headers and the `-64px` observer margin keep working, because only the navbar sticks.

Do not make the banner sticky or fixed. That would cover the navbar or force changes to the Pricing offsets and take a second strip of screen from phone users on every scroll position.

Do not put the banner inside `<Hero>`. It would land below the navbar and read as hero content.

## Copy

- Message: "Now booking for **Spring 2027**" ("Spring 2027" in semibold).
- Link: "Book a Rescue", followed by a decorative arrow "→".

Reason for the link text: it matches every other CTA on the site, so users learn one action. It also tells screen-reader users where the link goes when they list links out of context; "Learn more" or "Click here" would not.

## Markup and classes

Exact build target. The developer can put it in `src/components/SpringBanner.tsx` or inline it in `App.tsx`.

```tsx
<aside
  aria-label="Booking announcement"
  className="bg-brand-black text-brand-fff"
>
  <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center text-sm sm:px-6 lg:px-8">
    <span>
      Now booking for <strong className="font-semibold">Spring 2027</strong>
    </span>
    <a
      href="#contact"
      className="inline-flex min-h-6 items-center gap-1 rounded-sm font-semibold text-brand-green underline underline-offset-4 transition-colors hover:text-brand-fff focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
    >
      Book a Rescue
      <span aria-hidden="true">→</span>
    </a>
  </div>
</aside>
```

Notes for the developer:

- Use `<span>`, not `<p>`, for the message. The unlayered margin reset in `src/index.css` gives every `<p>` a 1.5 rem bottom margin that Tailwind's `m-0` cannot override (see DESIGN.md, Inconsistencies 1).
- No `aria-label` on the link. Its visible text is its name.
- No animation. The hero's fade-in is enough; a moving banner above it would compete.
- No new tokens. Everything uses existing `brand-*` tokens.

## Tokens and sizes

| Property | Value |
|---|---|
| Background | `bg-brand-black` (`#231f20`) |
| Message text | `text-brand-fff` (`#ffffff`), `text-sm` (14 px / 20 px line) |
| Emphasis | `font-semibold` on "Spring 2027" |
| Link | `text-brand-green` (`#8dc63f`), `font-semibold`, `underline underline-offset-4` |
| Link hover | `text-brand-fff`, underline stays |
| Link focus | `focus-visible:outline-2 outline-offset-2 outline-brand-green`, `rounded-sm` |
| Gutters | `px-4 sm:px-6 lg:px-8` (same as the navbar so edges align) |
| Vertical padding | `py-2` (8 px) |
| Content width | `max-w-7xl`, content centred |
| Gap | `gap-x-3` (12 px) between message and link, `gap-y-1` (4 px) when wrapped |

Why `brand-black`: it is the brand's own dark, it separates the strip from the white navbar without a new colour, and it keeps the green fills reserved for buttons. A green strip would sit next to the green "Book a Rescue" button in the navbar and blur the two.

## Responsive behaviour

- **Desktop and tablet (640 px and up):** one line, centred, about 36 px tall (8 + 20 + 8).
- **Phones 375 px and wider:** fits on one line in the 343 px available (message about 200 px, gap 12 px, link about 115 px).
- **Phones narrower than 375 px (e.g. 320 px):** the link wraps under the message, both centred. Height about 64 px. This is expected; do not shrink the text below `text-sm`.
- No horizontal scroll at any width. `flex-wrap` handles it.
- 200% zoom and 400% reflow (320 CSS px): wraps as above, nothing clipped.

## States

| State | Treatment |
|---|---|
| Default | Green underlined link on black |
| Hover | Link turns white (`hover:text-brand-fff`), 150 ms colour transition (Tailwind default) |
| Focus (keyboard) | 2 px `brand-green` outline, 2 px offset, around the link |
| Active / visited | Same as default. No visited colour; it is an in-page anchor |
| Reduced motion | Colour transition is already cut to near zero by the global rule; smooth scroll to `#contact` is turned off by the existing rule |

Disabled, loading, empty and error states do not apply. The banner is static content.

## Dismissible?

No. Reasons:

- It is one short line that scrolls away after the first few pixels, so it does not block anything.
- A dismiss button needs state, and to stay dismissed it needs `localStorage`. That adds JS, a hydration-time layout shift for returning visitors, and a second focus target, for little gain.
- The message is the main seasonal sales point, so hiding it works against the owner.

Revisit only if the banner becomes sticky or starts carrying several messages.

## Semantics and ARIA

- `<aside aria-label="Booking announcement">`. This gives a named complementary landmark that screen-reader users can find or skip. It sits outside `<main>`, which is correct for site-wide content.
- No `role="alert"`, `role="status"` or `aria-live`. The text is present on page load and never changes. A live region would interrupt users for no reason.
- Reading order: banner, then navbar, then main. Keyboard: the banner link is the first Tab stop on the page, before the logo. This is acceptable for a single link. If a "skip to content" link is added later, it should come before the banner.
- The arrow is `aria-hidden="true"`, so the link is announced as "Book a Rescue, link".
- Target size: the link is `inline-flex min-h-6`, so it is at least 24 px tall, and about 115 px wide. This meets WCAG 2.2 SC 2.5.8 (24 by 24 px minimum).

## Contrast (WCAG 2.2 AA, computed)

| Pair | Ratio | Requirement | Result |
|---|---|---|---|
| Message `#ffffff` on `#231f20` | 16.30:1 | 4.5:1 (14 px text) | Pass |
| Link `#8dc63f` on `#231f20` | 7.98:1 | 4.5:1 (14 px text) | Pass |
| Link hover `#ffffff` on `#231f20` | 16.30:1 | 4.5:1 | Pass |
| Focus outline `#8dc63f` on `#231f20` | 7.98:1 | 3:1 (SC 1.4.11, 2.4.13) | Pass |
| Banner edge `#231f20` against navbar `#ffffff` | 16.30:1 | Not required (decorative) | Clear separation |

The link is distinguished from the message by underline and weight, not colour alone (SC 1.4.1).

## Content lifetime

"Spring 2027" is date-bound. The developer should keep the copy in one place (the component) so it is a one-line change. No date logic in code. The site owner decides when to change or remove it (see Decisions below).

## Decisions for the site owner

1. When to take the banner down or change it (for example when spring bookings fill, or by June 2027).
2. Whether the copy should be more specific, such as naming a start month or "limited spots".
3. Whether to fix the existing contrast issues listed in DESIGN.md. They are separate from this banner, which passes on its own.

## Acceptance checks for QA

1. Banner is above the navbar on load at 320, 375, 768 and 1280 px widths. No horizontal scroll.
2. After scrolling, the navbar sticks at the top with the banner gone, and Pricing card headers still stick directly under the navbar.
3. The hero heading is not covered at any width.
4. Tab from page load: first stop is the banner link, with a visible green outline.
5. Activating the link scrolls to the contact form.
6. Screen reader lists a landmark named "Booking announcement".
