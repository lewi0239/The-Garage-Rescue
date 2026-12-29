# Spec: Spring 2027 booking banner

Status: ready to build (Revision 2.2)
Judged from: code only (no screenshot). Read `src/App.tsx`, `src/components/SpringBanner.tsx`, `src/components/Navbar.tsx`, `src/components/Pricing.tsx`, `src/index.css` on `feature/sticky-banner` at `6ecf028`. Rev 2.2 read `src/components/SpringBanner.tsx`, `src/components/Navbar.tsx` and `src/components/Contact.tsx` on `fix/banner-arrow` at `3cc52a4`.

## Revision history

| Rev | Date | Change |
|---|---|---|
| 1 | 2026 (shipped in `6ecf028`) | Slim static strip (36 px desktop) above the sticky navbar. It scrolled away. |
| 2 | 2026-12-28 | Owner feedback: the banner should stay pinned **with** the navbar and be **larger**. The banner and navbar now form one sticky header unit. The banner is 48 px tall on mobile and 56 px from `sm` up. The CTA becomes an outline button. Adds a `--header-h` variable for anchor offsets and the Pricing sticky headers. Sections below replace Rev 1. Rev 1 decisions that still hold are kept. |
| 2.1 | 2026-12-28 | Pricing sticky card header: the 6 px bottom border is always reserved (transparent) so the stuck state causes no layout shift, and "stuck" only applies when the header is actually pinned. See "Rev 2.1: Pricing stuck state". |
| 2.2 | 2026-12-29 | Owner request: the CTA arrow points **down**, because the link scrolls down to `#contact`. The `→` text glyph becomes a Heroicons `ArrowDownIcon` (20/solid), from `sm` up only. Phones unchanged. See "Rev 2.2: CTA arrow points down". |
| 2.2 (build note) | 2026-12-29 | Developer finding accepted: the icon's display toggles use Tailwind's `!` modifier (`hidden! sm:block!`), because the unlayered `img, picture, svg { display: block }` reset in `src/index.css` beats `@layer utilities`. Without it the arrow showed on phones and the CTA grew 22 px. |

Rev 1 said "do not make the banner sticky" because the Pricing offsets assumed a 64 px header. Rev 2 overrides that at the owner's request and fixes the offsets in the same change (see "Offsets that depend on the header").

---

## Summary

A full-width dark announcement bar, "Now booking for **Spring 2027**", with a "Book a Rescue" outline button that links to `#contact`. It sits directly above the navbar. Both stay pinned to the top of the viewport together while the page scrolls. No dismiss button, no animation, and no JavaScript in the banner itself.

## Structure

The navbar is a Headless UI `<Disclosure as="nav">` with `sticky top-0 z-50`. It is in normal flow, and its parent is `#root`, which spans the whole page. Keep `sticky` (not `fixed`) and move it up one level to a new wrapper:

```tsx
// src/App.tsx
<>
  <header className="sticky top-0 z-50 [@media(max-height:500px)]:static">
    <SpringBanner />
    <NavBar />
  </header>
  <main>
    <Hero id="hero" />
    ...
  </main>
  <Footer />
</>
```

Changes to `Navbar.tsx`, outer `Disclosure`:

- Remove `sticky top-0 z-50`. The wrapper owns stickiness and stacking now. Two nested sticky elements would fight.
- Add `relative`. The mobile menu panel positions itself against the nav (see "Mobile menu").
- Keep `border-b border-brand-black/10 bg-brand-fff`, `aria-label="Main navigation"`, and the inner `h-16` row exactly as they are.

Why `sticky` on a wrapper and not `fixed`:

- Sticky keeps the header in flow. Nothing below it needs `padding-top`, so the page does not jump and there is no layout shift.
- One wrapper means one stacking context (`z-50`) and one height to track. Two separately sticky elements would need `top-12` / `top-14` on the nav and would drift apart if either height changed.
- `<header>` outside `<main>` is the page's `banner` landmark. It is the right container for site-wide top content.

Why `[@media(max-height:500px)]:static`: on short viewports (landscape phones, desktop at 200% zoom or more), a 113 to 121 px pinned header would take a quarter to a third of the screen. Below 500 px of viewport height, the header scrolls away as normal content. This also keeps WCAG 1.4.10 Reflow usable at 400% zoom.

## Header heights (the numbers everything else uses)

| Viewport | Banner | Navbar (`h-16` + 1 px `border-b`) | Combined pinned header |
|---|---|---|---|
| < 640 px wide (base) | `h-12` = 48 px | 65 px | **113 px** |
| >= 640 px wide (`sm`, `lg`) | `h-14` = 56 px | 65 px | **121 px** |
| Any width, height <= 500 px | 48 or 56 px | 65 px | not pinned (static) |

Rev 1 was 36 px. Desktop is now 56 px, which is 1.56 times Rev 1. Mobile is 48 px, which is 1.33 times Rev 1. Rev 1's narrowest phones wrapped to about 64 px; mobile no longer wraps (see "Mobile constraint").

The banner height is fixed with `h-12` / `h-14`, not padding. It must not change with content, font loading or wrapping, so the offsets below stay exact.

**Maximum on small phones (360 to 390 px wide):** the closed combined header must not exceed 113 px. That is about 20% of a 360 x 640 viewport after browser chrome. The open mobile menu overlays the page and does not change this height (see "Mobile menu").

## Markup and classes

Build target for `src/components/SpringBanner.tsx`:

```tsx
import { ArrowDownIcon } from "@heroicons/react/20/solid";

<section
  aria-label="Booking announcement"
  className="bg-brand-black text-brand-fff"
>
  <div className="mx-auto flex h-12 max-w-7xl flex-nowrap items-center justify-center gap-x-3 whitespace-nowrap px-4 text-sm sm:h-14 sm:gap-x-4 sm:px-6 sm:text-base lg:px-8 lg:text-lg">
    <span>
      Now booking<span className="hidden sm:inline"> for</span>{" "}
      <strong className="font-semibold">Spring 2027</strong>
    </span>
    <a
      href="#contact"
      className="inline-flex items-center gap-1.5 rounded-lg border-2 border-brand-green px-2.5 py-1 text-sm font-semibold text-brand-green transition-colors hover:bg-brand-green hover:text-brand-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fff sm:px-4 sm:py-1.5 lg:text-base"
    >
      <span className="sm:hidden">Book now</span>
      <span className="hidden sm:inline">Book a Rescue</span>
      <ArrowDownIcon
        aria-hidden="true"
        className="hidden! size-4 shrink-0 sm:block! lg:size-5"
      />
    </a>
  </div>
</section>
```

Notes for the developer:

- `<aside>` becomes `<section aria-label>`. An `<aside>` (complementary landmark) nested inside `<header>` (banner landmark) fails axe's `landmark-complementary-is-top-level` rule. A labelled `<section>` is a `region` landmark, which is allowed inside the banner. Screen-reader users can still jump to it by name.
- Use `<span>`, not `<p>`, for the message. The unlayered margin reset in `src/index.css` gives every `<p>` a 24 px bottom margin (DESIGN.md, Inconsistencies 1).
- No `aria-label` on the link. Its visible text is its name, so it passes SC 2.5.3 at every breakpoint.
- Only one of the two label spans is ever displayed (`display: none` on the other), so screen readers announce "Book now, link" on mobile and "Book a Rescue, link" from `sm` up.
- No new colour tokens.

## Sizes by breakpoint

| Element | < 640 px | 640 to 1023 px (`sm`) | >= 1024 px (`lg`) |
|---|---|---|---|
| Banner height | `h-12` 48 px | `h-14` 56 px | `h-14` 56 px |
| Gutters | `px-4` | `px-6` | `px-8` |
| Message | `text-sm` 14/20, regular. "Spring 2027" `font-semibold` | `text-base` 16/24 | `text-lg` 18/28 |
| Message copy | "Now booking **Spring 2027**" | "Now booking for **Spring 2027**" | same as `sm` |
| Gap message to CTA | `gap-x-3` 12 px | `gap-x-4` 16 px | 16 px |
| CTA label | "Book now" | "Book a Rescue" + down arrow icon | "Book a Rescue" + down arrow icon |
| CTA text | `text-sm` 14/20 `font-semibold` | `text-sm` 14/20 | `text-base` 16/24 |
| CTA arrow (Rev 2.2) | none (`hidden!`) | `ArrowDownIcon` 20/solid, `size-4` 16 px, `sm:block!` | `lg:size-5` 20 px |
| Gap label to arrow | n/a | `gap-1.5` 6 px | 6 px |
| CTA padding | `px-2.5 py-1` (10 / 4 px) | `px-4 py-1.5` (16 / 6 px) | `px-4 py-1.5` |
| CTA border | `border-2 border-brand-green`, `rounded-lg` | same | same |
| CTA box height | 32 px | 36 px | 40 px |

Rev 1 had a 14 px message on every screen. Rev 2 uses 16 px at `sm` and 18 px at `lg`, and the CTA changes from an underlined text link to a bordered button.

## CTA style: outline button on dark (new pattern)

The CTA is `border-2 border-brand-green text-brand-green` on `brand-black`, and it fills green on hover.

Why a new pattern:

- The owner wants a "more prominent" CTA. An underlined text link is the least prominent option. A bordered button reads as an action at a glance.
- A filled green button would sit directly above the navbar's filled green "Book a Rescue" button on desktop. Two identical buttons stacked 56 px apart look like a mistake and compete with each other. The outline is clearly a button but stays secondary to the navbar's primary.
- It uses only existing tokens, and the hover state reuses the primary button's colours (`bg-brand-green text-brand-black`).

DESIGN.md now records this as "Outline button (on dark)".

## Rev 2.2: CTA arrow points down (2026-12-29)

Owner request: the CTA scrolls *down* the page to `#contact`, so its arrow should point down, not right. A right arrow suggests "go to another page".

**1. Icon, not a text glyph.** Replace the `→` text span with `ArrowDownIcon` from `@heroicons/react/20/solid` (already a dependency). Rejected: a `↓` character, and `ArrowLongDownIcon`.

- **Rendering is the same everywhere.** A `↓` glyph depends on the font actually having it. Fontsource subsets are split by `unicode-range`, and the Arrows block (U+2190 to U+21FF) is not reliably covered by the `latin` subset the site loads. If Geist does not supply it, each browser falls back to a different system font (San Francisco, Segoe UI, Roboto), which gives a different weight, width and baseline. That happens permanently, not only during the font swap. An SVG draws the same shape on every platform.
- **Vertical centring is exact.** A glyph sits on the text baseline, and where its arrowhead lands depends on that font's metrics. As a flex item in the `inline-flex items-center` link, the SVG box is centred on the label's line box, and the Heroicons arrow is drawn centred in its 20 x 20 viewBox.
- **Matches the site's icon style.** The only icon library in use is Heroicons (`Bars3Icon` in `Navbar.tsx`). `Contact.tsx` uses hand-drawn inline SVG chevrons with `currentColor`. A Heroicon keeps to one icon family and adds no dependency.
- **Why 20/solid (mini) and not 24/outline:** the navbar's 24/outline icon is a standalone 24 px control. Scaled down to 16 px, a 24/outline stroke thins to 1 px and looks faint next to `font-semibold` text. Heroicons' 20/solid set is drawn for inline use in buttons at 16 to 20 px, and its stroke weight is close to a semibold 14 to 16 px stem. It follows `currentColor`, like the text.
- **Why `ArrowDownIcon` and not `ArrowLongDownIcon`:** at 16 px the long arrow is a thin vertical line with a tiny head, and it reads less clearly as an arrow. The short arrow has the same proportions as the old `→`.

**2. Exact markup (mobile-first).**

```tsx
import { ArrowDownIcon } from "@heroicons/react/20/solid";

<ArrowDownIcon
  aria-hidden="true"
  className="hidden! size-4 shrink-0 sm:block! lg:size-5"
/>
```

Why `hidden!` and `sm:block!`: the unlayered `img, picture, svg { display: block }` reset in `src/index.css` beats Tailwind's `@layer utilities`, so plain `hidden` never hides the SVG (see DESIGN.md, "Icons"). Only the display toggles take `!`; sizing stays unmodified because the reset sets no width or height.

| Breakpoint | Icon | Size | Line box of label | CTA box height |
|---|---|---|---|---|
| < 640 px (base) | not shown (`hidden!`) | n/a | 20 px | 32 px (unchanged) |
| 640 to 1023 px (`sm`) | shown (`sm:block!`) | `size-4` 16 x 16 px | 20 px (`text-sm`) | 36 px (unchanged) |
| >= 1024 px (`lg`) | shown | `lg:size-5` 20 x 20 px | 24 px (`text-base`) | 40 px (unchanged) |

- The icon is always shorter than the label's line height, so it cannot make the CTA taller. Banner height (`h-12` / `sm:h-14`) and `--header-h` do not change.
- `shrink-0` stops flexbox from squashing the icon. The link's existing `gap-1.5` (6 px) separates label and icon. No margin or `translate` nudges.
- Width at 640 px: the CTA grows by about 2 px over the `→` glyph. The content width is 592 px, and the row needs about 400 px, so there is no wrap risk.
- Colour comes from `currentColor`: `brand-green` by default, `brand-black` on hover, the same as the label. No colour classes on the icon.

**3. Phones are unchanged.** Below 640 px the CTA stays "Book now" with no arrow. The 320 px budget (about 25 px spare, see "Mobile constraint") is too tight for a 16 px icon plus a 6 px gap.

**4. Accessibility is unchanged.** The icon is `aria-hidden="true"` (Heroicons also adds this by default; keep it explicit to match `Navbar.tsx`). It has no `<title>`, and the link has no `aria-label`. The accessible name stays "Book now" on phones and "Book a Rescue" from `sm` up. Hover, focus and contrast states are as in "States" and "Contrast".

## Mobile constraint

- The banner never wraps: `flex-nowrap whitespace-nowrap` plus a fixed `h-12`. This is what keeps the header at 113 px.
- On mobile, the message drops "for" and the CTA becomes "Book now" with no arrow. Width check at 320 px (288 px of content width, the narrowest case): message about 165 px, gap 12 px, CTA about 86 px (about 62 px of text, 20 px of padding, 4 px of border), about 263 px in total. That leaves about 25 px spare, even with the fallback sans-serif before Geist loads. At 360 to 390 px there are 328 to 358 px available, so it fits easily.
- Why "Book now" on mobile and not "Book a Rescue": the full label on a button does not fit next to the message at 320 px without wrapping, and wrapping would break the height cap. "Book now" is still specific, because the message beside it says what is being booked. The navbar menu's CTA still says "Book a Rescue".
- Do not shrink text below `text-sm` to make it fit.
- At 200% or 400% browser zoom, the layout drops to the base breakpoint, and on short viewports the header becomes static. Nothing is clipped and there is no horizontal scroll.

## Mobile menu (Headless UI `DisclosurePanel`)

Today the panel is in flow inside the sticky nav. Opening it makes the header 205 px taller and pushes the page down. With a pinned 113 px header that would be a 318 px block, plus a visible content jump.

Change the panel so it **overlays** the page directly under the navbar:

```tsx
<DisclosurePanel className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--header-h))] overflow-y-auto bg-brand-fff shadow-lg sm:hidden">
  <div className="space-y-1 border-t border-brand-black/10 px-4 pb-4 pt-3">
    ...existing links unchanged...
    <DisclosureButton as="a" href="#contact" className="mt-2 block rounded-lg bg-brand-green px-4 py-2 text-center text-sm font-semibold text-brand-black">
      Book a Rescue
    </DisclosureButton>
  </div>
</DisclosurePanel>
```

- `absolute inset-x-0 top-full` places it against the nav (which is now `relative`), full width, directly under the nav's bottom edge. It opens *under* the banner and navbar and *over* the page content.
- It stays inside the `z-50` header, so it layers above the Pricing sticky headers (`z-10`) and all page content.
- The header's in-flow height stays 113 px whether the menu is open or closed. No layout shift, and the anchor offset stays correct.
- `max-h-[calc(100dvh-var(--header-h))] overflow-y-auto` keeps the panel's links reachable on short screens. On a 360 x 560 visible viewport that cap is 447 px, and the panel is about 205 px, so it normally does not scroll.
- `shadow-lg` separates the overlay from the page below. `bg-brand-fff` is required because it now sits over content.
- Change the panel's "Book a Rescue" `<a>` to `DisclosureButton as="a"` (and drop its redundant `aria-label`), so tapping it closes the menu like the other links do. Today it leaves the menu open over the contact form.
- When the header is static (viewport height 500 px or less), `--header-h` is 0, so the panel's cap is the full viewport. It scrolls away with the page like the rest of the header.

## Offsets that depend on the header

Add one CSS variable in `src/index.css` and use it everywhere the header height matters. Put this after the `:root` token block:

```css
:root {
  --header-h: 113px;
}
@media (min-width: 40rem) {
  :root {
    --header-h: 121px;
  }
}
@media (max-height: 500px) {
  :root {
    --header-h: 0px;
  }
}
html {
  scroll-padding-top: var(--header-h);
}
```

Keep the `max-height` block last so it wins on short screens at every width. `40rem` is Tailwind's `sm` (640 px). The 500 px threshold must match the `[@media(max-height:500px)]:static` class on the `<header>`.

**Anchor landing.** Use `scroll-padding-top` on `html`, not `scroll-margin-top` on each section:

- One rule covers every in-page link (`#hero`, `#about`, `#pricing`, `#contact`, the banner CTA, the navbar CTAs), plus `element.scrollIntoView()` (Pricing's "Book {Package}" buttons) and focus-into-view for keyboard users.
- New sections are covered without anyone having to remember a class.
- Result: section tops land exactly at the header's bottom edge, at 113 px on mobile and 121 px from `sm` up. `#hero` lands at scroll position 0.
- This resolves DESIGN.md Inconsistencies 6.

**Pricing sticky card headers** (`Pricing.tsx`):

- `sticky top-16` becomes `sticky top-[var(--header-h)]`. Otherwise the card headers would stick under the banner and be hidden.
- IntersectionObserver `rootMargin: "-64px 0px 0px 0px"` must read the same value. `rootMargin` cannot take `var()`, so read it once in the effect:
  ```ts
  const headerH =
    parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0;
  // rootMargin: `-${headerH}px 0px 0px 0px`
  ```
  Recreate the observer when `matchMedia("(min-width: 40rem)")` or `matchMedia("(max-height: 500px)")` fires `change`, so rotating or resizing the window does not leave a stale offset.

### Rev 2.1: Pricing stuck state (2026-12-28)

Found in build: the stuck state added `border-b-6`, so the card header grew 6 px while scrolling. Starting at 1500 px scroll at 620 to 639 px wide and jumping to `#contact` landed the section at 119 px instead of 113 px (fails check 4). The observer also marked cards below the fold as stuck, so the border was applied off-screen.

**1. Border: always reserved, transparent until stuck.** Chosen over `box-shadow` or `outline`. An inset shadow paints inside the 8 px bottom padding and would crowd the subtitle. An outline cannot be drawn on one side only and does not follow `rounded-t-xl`. A transparent border keeps the stuck visual exactly as built.

Classes are the same at every breakpoint (mobile-first; no responsive variants).

| State | Classes on the sticky header `div` | Inline style |
|---|---|---|
| Always (base) | `sticky top-[var(--header-h)] z-10 rounded-t-xl border-b-6 border-transparent bg-brand-fff/80 backdrop-blur-md px-6 pt-6 pb-2 transition-[border-color,box-shadow] duration-200` | none |
| Unstuck (adds) | nothing | none (so `border-transparent` applies) |
| Stuck (adds) | `shadow-sm` | `borderBottomColor: color` (package colour, as today) |

- `border-b-6` moves from the stuck branch into the base classes. Only `shadow-sm` is conditional.
- `transition-all` becomes `transition-[border-color,box-shadow]`, so only paint properties can ever animate. The global `prefers-reduced-motion` rule still cuts it to near zero.
- Header height is now the same in both states (6 px border included), so nothing below it moves when the state toggles.
- Unstuck side effect: the gap between the subtitle and the card body grows by 6 px permanently, from 24 px (8 px `pb-2` plus 16 px `gap-4`) to 30 px of white. The transparent border shows the header's `bg-brand-fff/80` over the white card, so it reads as plain white space. Accepted. Do not compensate with a negative margin; it would let the stuck header overhang the card's bottom edge by 6 px.

**2. "Stuck" means actually pinned.** The header is stuck only when its natural position (the sentinel) has scrolled *above* the pinned line, which is `--header-h` from the top of the viewport (0 when the header is static on short screens). Intended behaviour:

| Sentinel position | Stuck? |
|---|---|
| Below the viewport (card not reached yet, common on mobile where cards stack) | No |
| In the viewport, below the pinned line | No |
| Above the pinned line, card still on screen (header pinned) | Yes |
| Whole card scrolled past (header leaves with the card's bottom) | Yes is fine; it was pinned as it left. No layout effect either way |

On initial load or a restored scroll position, the state must be correct on the first observer callback, with no flash. Developer owns the logic (for example, stuck when not intersecting **and** the sentinel's `boundingClientRect.top` is less than the root's top edge).

**3. Stuck appearance is unchanged:** same 6 px bottom border in the package colour, same `shadow-sm`, same `bg-brand-fff/80 backdrop-blur-md`, same padding and type. The only differences are that the border space is always reserved and it is never applied to headers that aren't pinned.

**Hero:** no change. `min-h-[90vh]` stays. The hero content starts 113 or 121 px down instead of 100 or 101 px. That is fine.

## States

| State | Treatment |
|---|---|
| Default | Green 2 px border, green label and down arrow (`sm` up), on black |
| Hover | `hover:bg-brand-green hover:text-brand-black`, 150 ms `transition-colors`. The arrow turns black with the label (`currentColor`) |
| Focus (keyboard) | `focus-visible:outline-2 outline-offset-2 outline-brand-fff`, a 2 px white ring with a 2 px black gap outside the green border. White rather than green so it stays distinct from the green border |
| Active | Same as hover |
| Visited | Same as default (in-page anchor) |
| Header while scrolling | No change. No shrink-on-scroll, no shadow toggle, no slide-in. Fixed heights are what keep the offsets exact |
| Mobile menu open | Panel overlays content under the nav. Header height unchanged |
| Short viewport (height 500 px or less) | Header is static and scrolls away. `--header-h: 0` |

Disabled, loading, empty and error states do not apply. The banner is static content.

## Accessibility

- **Landmarks:** `<header>` (banner) contains `<section aria-label="Booking announcement">` (region) and `<nav aria-label="Main navigation">` (navigation). `<main>` and `<footer>` are unchanged.
- **No live region.** The text never changes after load.
- **Focus order** follows DOM order. Mobile: banner CTA ("Book now"), menu button, logo, then menu items if open. Desktop: banner CTA ("Book a Rescue"), logo, About, Pricing, Contact, navbar "Book a Rescue". If a skip link is added later, it goes before the `<header>`.
- **Focus not obscured (SC 2.4.11).** `scroll-padding-top` makes the browser scroll focused elements clear of the pinned header when tabbing through the page. QA checks this on the contact form fields.
- **Target size (SC 2.5.8):** CTA is at least 32 px tall and 86 px wide on mobile, and 36 by about 150 px from `sm` up. That is above 24 by 24 px.
- **Not colour alone (SC 1.4.1):** the CTA is identified by its button shape (border) and weight.
- **Reduced motion:** the banner adds no animation. The 150 ms hover colour transition is cut to near zero by the existing global `prefers-reduced-motion` rule, as is CSS smooth scrolling. Existing issue, not introduced here: Pricing's `scrollIntoView({ behavior: "smooth" })` ignores that CSS rule. The developer should pass `behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"`.

## Contrast (WCAG 2.2 AA, computed)

| Pair | Ratio | Requirement | Result |
|---|---|---|---|
| Message `#ffffff` on `#231f20` | 16.30:1 | 4.5:1 | Pass |
| CTA label `#8dc63f` on `#231f20` | 7.98:1 | 4.5:1 | Pass |
| CTA border `#8dc63f` on `#231f20` | 7.98:1 | 3:1 (SC 1.4.11) | Pass |
| CTA hover label `#231f20` on `#8dc63f` | 7.98:1 | 4.5:1 | Pass |
| CTA arrow icon (Rev 2.2), default and hover | 7.98:1 | none (decorative, `aria-hidden`); 3:1 if treated as a graphic | Pass |
| Focus ring `#ffffff` on `#231f20` | 16.30:1 | 3:1 (SC 1.4.11) | Pass |
| Mobile menu (unchanged colours) | as DESIGN.md | | Pass |

## Dismissible?

Still no. The owner asked for it to stay visible, and a dismiss control would add state, `localStorage`, a second focus stop and a layout shift for returning visitors. The cost to phone users is now permanent (48 px), so this is listed as an owner decision below.

## Content lifetime

"Spring 2027" lives only in `SpringBanner.tsx`. There is no date logic. When the banner is removed, also remove the `<header>` wrapper's banner child and set `--header-h` back to `65px` (the navbar alone). Better still, the developer can leave a comment next to the variable saying so.

## Decisions for the site owner

1. **Mobile CTA wording.** It is "Book now" on phones because "Book a Rescue" does not fit at 320 px without wrapping. Keep it, or accept a two-line banner on the narrowest phones (header about 133 px instead of 113 px).
2. **Permanent screen cost.** The pinned header is 113 px on phones. In Pricing, the sticky card header (about 108 px) adds to that, so about 220 px is pinned while scrolling Pricing on a phone. Acceptable, or should the banner hide while Pricing is in view or become dismissible?
3. When to change or remove the banner (for example when spring bookings fill, or by June 2027).

## Acceptance checks for QA

Test at 320, 360, 390, 768, 1024 and 1280 px wide (portrait phones about 640 to 800 px tall), plus 390 x 500 and a landscape phone (about 844 x 390).

1. **Pinned together:** scroll from top to footer. Banner and navbar stay at the top as one block, with no gap between them and nothing showing through above or between them. Desktop and mobile.
2. **Heights** (DevTools, measure `<header>`): 113 px below 640 px wide, 121 px at 640 px and above. The banner element alone is 48 px or 56 px. No wrapping at 320 px or wider.
3. **Short viewports:** at a height of 500 px or less, the header scrolls away, and anchors land at the very top of the viewport.
4. **Anchor landing:** click banner CTA, each nav link, navbar CTA, mobile menu items, and each "Book {Package}" button. The target section's top edge sits at the header's bottom edge (within 2 px), and the section heading is fully visible. `#hero` (logo) returns to scroll position 0.
5. **Pricing:** card headers stick directly under the navbar border (at 113 or 121 px), not behind the banner. The coloured bottom border appears only when the header is actually stuck. Resize across 640 px and confirm it still behaves. (Rev 2.1) In DevTools, the card header's height is identical stuck and unstuck. Cards below the fold have no stuck state (no `shadow-sm`, no inline `border-bottom-color`). Regression case: at 620 to 639 px wide, scroll to 1500 px, then jump to `#contact`; the section lands at 113 px (within 2 px). Repeat at 1280 px wide (121 px).
6. **Mobile menu:** below 640 px, open the menu at the top of the page and mid-page. The panel appears directly under the navbar and over the content, page content does not move, and the header measures 113 px with the menu open. Each link, including "Book a Rescue", closes the menu and lands correctly. The panel sits above the Pricing sticky headers.
7. **No layout shift:** Lighthouse CLS 0 attributable to the header on a cold load (Geist swap included). The header height is the same before and after fonts load.
8. **Keyboard:** first Tab stop is the banner CTA with a visible white ring. Next is the menu button (mobile) or the logo (desktop). Tabbing through the contact form never leaves the focused field under the header.
9. **Hover:** CTA fills green with black text.
10. **Screen reader:** landmarks list shows banner, "Booking announcement" region, "Main navigation", main, and contentinfo. The CTA is announced as "Book now, link" on mobile and "Book a Rescue, link" on desktop. axe reports no landmark errors.
11. **No horizontal scroll** at any tested width or at 400% zoom.
12. **(Rev 2.2) Arrow points down** at 640, 1024 and 1280 px wide: the CTA reads "Book a Rescue" followed by a downward arrow. No `→` anywhere in the banner. The arrow is 16 x 16 px at 640 px and 20 x 20 px at 1024 and 1280 px (DevTools, measure the `svg`).
13. **(Rev 2.2) Vertically centred:** at 640, 1024 and 1280 px, the arrow's box centre is level with the label's line-box centre (within 1 px in DevTools). Check in Chrome, Safari and Firefox.
14. **(Rev 2.2) No wrap or height change at 640 px:** the banner stays on one line, the banner element is 56 px, `<header>` is 121 px, and the CTA is 36 px tall. At 1024 px the CTA is 40 px tall. Same results before and after Geist loads (throttle the network).
15. **(Rev 2.2) Phones unchanged:** at 320, 360 and 390 px, the CTA reads "Book now", shows no arrow (the `svg` is `display: none`), is 32 px tall, and the header is 113 px.
16. **(Rev 2.2) Arrow states and name:** on hover the arrow turns black with the label. The focus ring is unchanged. The screen reader still announces "Book a Rescue, link" from `sm` up, with nothing read for the arrow.
