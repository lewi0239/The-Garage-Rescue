# Garage Rescue design system

This is the source of truth for the site's visual design. It documents what the code uses today, taken from `src/index.css` and `src/components/*.tsx` as of commit `fe644d8`. Values are real, not aspirational. Known problems are listed under "Inconsistencies"; they have not been redesigned here.

Stack: Vite, React 19, Tailwind CSS v4 (CSS-first config through `@theme inline` in `src/index.css`), Headless UI (navbar disclosure), Heroicons and react-icons.

## Colour

### Tokens (`src/index.css`)

| CSS variable | Tailwind token | Hex | Used for |
|---|---|---|---|
| `--brand-fff` | `brand-fff` | `#ffffff` | Page surfaces: navbar, hero, cards |
| `--brand-white` | `brand-white` | `#f1f1f1` | Defined, currently unused |
| `--brand-black` | `brand-black` | `#231f20` | Headings, body text on white, text on green buttons, pill text and borders, focus rings on white, hairline borders at 10% |
| `--brand-green` | `brand-green` | `#8dc63f` | Primary button fill, accents on dark (not on white) |
| `--brand-green-btn` | `brand-green-btn` | `#6a9e2f` | Large green text on white (heading accents, package names, About stats), checkmark icons, form-field focus border |
| `--brand-grey` | `brand-grey` | `#59595b` | Secondary body text, nav links |
| `--background` | `background` | `oklch(1 0 0)` (white) | `body` background |
| `--foreground` | `foreground` | `oklch(0.145 0 0)` (near-black) | `body` text colour |

Tailwind default palette colours also in use: `gray-100`, `gray-200` (card and input borders), `gray-500`, `gray-900` (footer), `green-50`/`green-800`, `red-50`/`red-700`, `yellow-50`/`yellow-800` (form status messages).

### Contrast (WCAG 2.x relative luminance, computed)

| Foreground on background | Ratio | Normal text (4.5) | Large text / UI (3.0) |
|---|---|---|---|
| `brand-black` on `brand-fff` | 16.30:1 | Pass | Pass |
| `brand-fff` on `brand-black` | 16.30:1 | Pass | Pass |
| `brand-black` on `brand-green` | 7.98:1 | Pass | Pass |
| `brand-green` on `brand-black` | 7.98:1 | Pass | Pass |
| `brand-grey` on `brand-fff` | 6.99:1 | Pass | Pass |
| `brand-black` on `brand-green-btn` | 5.08:1 | Pass | Pass |
| `brand-green-btn` on `brand-fff` | 3.21:1 | Fail | Pass |
| `brand-green` on `brand-fff` | 2.04:1 | Fail | Fail |
| `brand-grey` on `brand-black` | 2.33:1 | Fail | Fail |

Rules that follow from this:

- Green text on white uses `brand-green-btn` and only at large sizes: 24 px bold or larger, or 18.66 px bold.
- Small text (below those sizes) is never green on white. Pills and eyebrows use `brand-black` text (2026-12-29, `design/specs/2026-12-29-small-follow-ups.md`) and a `brand-black` border (2026-12-29, owner decision, `design/specs/2026-12-29-social-image-pill-outline.md` item 2). Small green marks such as checkmarks are Heroicons SVGs in `brand-green-btn`, which passes the 3:1 non-text threshold. They are not text glyphs.
- `brand-green` is a fill colour (buttons) and an accent on dark backgrounds. Never use it as text on white.
- Text on `brand-green` is always `brand-black`.
- On `brand-black`, use `brand-fff` for text and `brand-green` for accents and links. Do not use `brand-grey` on dark.

## Typography

- Family: `Geist Variable` (from `@fontsource-variable/geist`), `font-display: swap`, exposed as `font-sans` and applied to `html`.
- Base line-height: 1.5.

| Role | Classes |
|---|---|
| Hero h1 | `text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-brand-black` |
| Section h2 | `text-3xl sm:text-4xl font-bold tracking-tight text-brand-black` |
| Accent word in a heading | `<span class="text-brand-green-btn">` |
| Lead paragraph | `text-lg leading-7 text-brand-grey` (hero uses `text-brand-black`). Was `leading-relaxed` (29.25 px, off-grid). Specified 2026-12-29, 8-point grid spec, Batches 3 and 5. |
| Nav link | `text-sm leading-6 font-medium text-brand-grey hover:text-brand-black` (full class string, with the focus ring, under "Nav text link") |
| Button label | `text-sm leading-6 font-semibold` (`leading-6` puts the control height on the grid; see "8-point grid"). On `<button>` elements this renders as the inherited 16 px / 24 px until Inconsistency 16 is fixed. |
| Pill / eyebrow | `text-sm leading-6 font-medium` |
| Form label | `text-sm font-medium text-brand-black` |
| Hint | `text-xs text-brand-grey` |
| Footer body (tagline, contact links) | `text-base` (16/24). Was `text-sm`. Specified 2026-12-29, Batch 1. |
| Footer heading | `text-sm font-semibold tracking-widest text-gray-900` (14/20). Was `text-xs`. Batch 1. |
| Footer copyright | `text-sm text-balance text-brand-grey` (14/20). Was `text-xs`. Batch 1. |

Type sizes come from the Tailwind named scale only, with 12 px (`text-xs`) the minimum. Line heights are multiples of 4 (see "8-point grid").

## Icons

Rule from 2026-12-29 (spring banner Rev 2.2):

- **Library:** Heroicons (`@heroicons/react`). Do not add another icon set for new UI. (`react-icons` is in the stack; leave existing uses alone.)
- **Standalone icon controls** (for example the navbar menu button): `24/outline`, `size-6`, as in `Bars3Icon`.
- **Icons inside a text button or link:** `20/solid`, `size-4` next to `text-sm`, `size-5` next to `text-base`. Always `shrink-0`, coloured by `currentColor`, spaced with the parent's `gap-*`.
- **Decorative icons** next to a visible label are `aria-hidden="true"` with no `<title>`. The label is the accessible name.
- **No text glyphs as icons** (`→`, `↓`, `›`). Their shape, weight and baseline depend on which font supplies the character, so they render differently across platforms.
- **Responsive show/hide on `<svg>` icons uses Tailwind's `!` modifier**, for example `hidden! sm:block!` (compiles to `display: none !important`, and `display: block !important` from 40rem). Reason: `src/index.css` has an unlayered `img, picture, svg { max-width: 100%; display: block; }` reset, and in Tailwind v4 unlayered CSS beats `@layer utilities` regardless of specificity, so plain `hidden` / `sm:hidden` on an SVG is ignored. Apply `!` to the display utilities only, not to size or colour. This rule holds while the unlayered reset exists (see Inconsistencies 1). Found in spring banner Rev 2.2, where plain `hidden` left the arrow visible on phones and grew the CTA by 22 px.
  - Possible future system change (not made): move the global resets into `@layer base`, after which the `!` modifiers can be removed. This has site-wide impact, because the same unlayered block also sets heading, paragraph and list margins that many components currently rely on. It needs its own spec and a full visual check of every section.
- Hand-drawn inline SVG chevrons in the Contact form selects (`Contact.tsx`) predate this rule. They use `currentColor` and are fine as they are.

## 8-point grid

Adopted 2026-12-29 (owner request: "stick 8", "allow half too for where it makes sense"). Spec, with the full audit and build batches: `design/specs/2026-12-29-8pt-grid-footer-type.md`. Every spacing and sizing value is a multiple of 8 px. A 4 px half-step is allowed only in the cases listed here. Any other value is off-grid and needs a spec change.

### Reading Tailwind classes

Tailwind's spacing unit is 4 px (`p-1` = 4 px), so a class's step times 4 gives the px value.

| Tailwind step | px | Status |
|---|---|---|
| Even: 0, 2, 4, 6, 8, **10**, 12, 14, 16, 20, 24 ... | 0, 8, 16, 24, 32, **40**, 48, 56, 64, 80, 96 | On the grid. Step 10 (40 px = 5 x 8) is on the grid. |
| 1 | 4 | Half-step, only in the 4 px cases below |
| 3 | 12 | Half-step, only as padding inside a control |
| 5 | 20 | Icon size only (`size-5`) |
| 7, 9, 11 | 28, 36, 44 | Never as spacing |
| Fractional: 0.5, 1.5, 2.5, 3.5 | 2, 6, 10, 14 | Never. The exceptions are borders and rings, and the derived icon offset below. |

### Where 4 px (step 1) is allowed

- Gap between an icon and its label (`gap-1`). The default is `gap-2`.
- Gap between a form label and its field (`gap-1`). The site default is `gap-2`.
- Row gap in a dense list of single short lines (the Pricing price table, `gap-1`).
- Hit-area expansion that does not move layout: `p-1` with `-m-1` (the "Remove" action).
- Focus-ring scroll allowance: `scroll-mb-1` (2 px ring + 2 px offset). Add `scroll-mt-1` as well on a control outside the pinned header that Shift+Tab can bring in from above the viewport. WebKit aligns the border box, not the ring, to `scroll-padding-top`, so without it the top 4 px of the ring sit under the header (2026-12-29, grid spec Batch 4 Rev 4.2, 4d). Use both together, so Chromium and Firefox, which centre the element, are unchanged.
- `py-1` on a 32 px compact control (see "Control heights").

### Where 12 px (step 3) is allowed

Only as padding inside a control: `py-3` on a 48 px control, and `px-3` on a 32 px compact control (banner CTA below 640 px, file-input button). Never as a gap, margin, section or card padding, or position offset.

### Control heights

A single-line control's padding box (content plus padding, border excluded) is 24, 32, 40 or 48 px.

| Height | Use | Classes |
|---|---|---|
| 24 | Inline text action ("Remove") | `p-1` + `text-xs` (16 px line). As built it is 28 px, because `text-xs` has no effect on a `<button>` (Inconsistency 16). |
| 32 | Compact: pill, banner CTA, file-input button | `py-1 leading-6` |
| 40 | Default: nav links, navbar CTA, form fields, icon button (`p-2` + `size-6`), mobile menu links (`py-2 text-base`) | `py-2 leading-6` |
| 48 | Primary CTA | `py-3 leading-6` |

- **Why `leading-6`:** `text-sm` has a 20 px line height, and 20 + 2 x (4, 8 or 12) gives 28, 36 or 44, never a multiple of 8. Setting the line box to 24 px puts every height on the grid with on-grid padding. In Tailwind v4, `leading-*` sets `--tw-leading`, which `text-*` reads first, so it wins whatever the class order.
- Primary buttons are 48 px, above the owner's 44 px minimum. The navbar CTA is a 40 px compact header button (owner decision pending, spec section 8 item 2).
- Multi-line, content-driven boxes (textarea, status messages, cards) are checked on their padding and gaps only, not their total height.

### Type

- Sizes: the Tailwind named scale only (`xs` 12, `sm` 14, `base` 16, `lg` 18, `2xl` 24, `3xl` 30, `4xl` 36, `5xl` 48, `6xl` 60). The size itself is not held to the grid. No arbitrary `text-[...]`. Minimum 12 px.
- Line heights: multiples of 4. Tailwind's defaults qualify (16, 20, 24, 28, 32, 36, 40, 48, 60). Ratio utilities (`leading-relaxed`, `leading-snug`, ...) are allowed only where they land on a multiple of 4, so `leading-relaxed` on `text-lg` (29.25 px) is not allowed. Use `leading-7`. The base `line-height: 1.5` is fine at the 16 px root (24 px).
- Why 4 and not 8: a strict 8 would change every heading and paragraph on the site (`text-lg` 28 to 32, `text-3xl` 36 to 40, `text-6xl` 60 to 64). Held as a large layout shift.

### Borders and outlines

Borders are not spacing. They sit outside the grid count: the grid measures the padding box, and borders are added on top, as in `--header-h` = 48 + 64 + 1 px hairline = 113 px.

- Allowed widths: **1 px** hairline (cards, fields, dividers, navbar), **2 px** (outline button border, focus ring width, focus offset), **4 px** accent bars (Pricing card top, stuck card header bottom). No other widths.
- Focus rings: 2 px wide, never thinner. Offsets (2026-12-29, link focus rings spec, `design/specs/2026-12-29-link-focus-rings.md`):
  - **2 px** (`outline-offset-2`): the default. Use it wherever 4 px outside the box is clear of neighbours and edges.
  - **0** (`outline-offset-0`): only where a 2 px offset ring would touch a nearby border or edge and the element's content runs to its box edge. Used by the inline text action (Remove) and the navbar logo link (56 px logo in a 64 px row: offset 0 keeps 2 px of white to the banner and the hairline).
  - **-2 px inset** (`-outline-offset-2`): only on text links with no fill that sit flush against neighbours: the desktop nav links and mobile menu links. The ring stays inside the link's own box, so it can never overlap a neighbour (at 640 px "Contact" is about 1.6 px from the CTA) or be clipped by a scroll container. Needs at least 6 px of padding between the ring and the text. Never use it on a filled control or on an image.

### Radii

4 (`rounded`, `rounded-sm`), 8 (`rounded-lg`), 12 (`rounded-xl`, cards), 16 (`rounded-2xl`), 24 (`rounded-3xl`), or `rounded-full`. 12 is allowed because a radius is a corner curve, not spacing. Never 2 (`rounded-xs`) or 6 (`rounded-md`).

### Sizing

- Fixed sizes (`h-*`, `w-*`, `size-*`, `max-w-*`, px values) are multiples of 8. The one exception is `size-5` (20 px) for icons.
- Icons: 16, 20, 24 or 32 px.
- Images: set one dimension on the grid. The other follows the intrinsic ratio and is exempt (footer logo 48 x 162.16).
- Viewport and percent sizes (`min-h-[90vh]`, `top-1/2`, `-translate-y-1/2`, `calc(100dvh - ...)`) are exempt.

### Exempt

- Paint effects: shadows, drop-shadows, blur, opacity.
- Letter-spacing (em based).
- One derived offset: `mt-0.5` (2 px = (20 - 16) / 2) on a `size-4` icon, to centre it on the first 20 px line of wrapping `text-sm` text (Pricing check marks). No other fractional offsets.

### Breakpoints

- Tailwind defaults: 640, 768, 1024, 1280, all multiples of 8. Mobile first.
- Across breakpoints a value steps from one on-grid value to another (`px-4 sm:px-6 lg:px-8`). Never introduce an off-grid value at a breakpoint.
- Pinned-header children have on-grid fixed heights at every breakpoint (`h-12`, `h-14`, `h-16`). If one changes, `--header-h` changes in the same commit.
- Column counts change at `sm` and `lg` only.

### Effective spacing and the margin reset

The unlayered reset gives `p`, `h1`–`h6`, `ul`, `ol` and the others in its list `margin: 0 0 1.5rem` (24 px, on the grid), and it beats margin utilities on those elements (Inconsistency 1). When checking computed values, that `margin-bottom: 24px` is expected. Dead margin classes on those elements are still written on the grid.

## Layout and spacing

- Breakpoints: Tailwind defaults. `sm` 640 px, `lg` 1024 px are the ones in use. Mobile is the base style.
- Content width: `mx-auto max-w-7xl` (1280 px). Contact form uses `max-w-3xl`.
- Section gutters: `px-6 lg:px-8`. Navbar gutters: `px-4 sm:px-6 lg:px-8`.
- Section vertical rhythm: `py-16`. Footer: `py-12`.
- Two-column sections: `grid grid-cols-1 lg:grid-cols-2 gap-12`.
- Hero height: `min-h-[90vh]`, content vertically centred.
- **Images in a flex column never stretch** (2026-12-29, footer logo spec). An `<img>` with `w-auto` in a `flex-col` is stretched to the full column width by the default `align-items: stretch`. Set `items-*` on the container (or `self-*` on the img) so the box matches the image ratio. Do not use `object-contain` to position a logo: it hides a stretched box.

## Layering and scroll

Current code (as of `6ecf028`):

- Navbar: `sticky top-0 z-50`, height `h-16` (64 px) plus a 1 px bottom border `border-brand-black/10`, `bg-brand-fff`. In normal flow.
- Pricing card headers: `sticky top-16 z-10`, IntersectionObserver `rootMargin: -64px`.
- Anchor links (`#about`, `#pricing`, `#contact`). Smooth scrolling came from `html:focus-within { scroll-behavior: smooth }`, so it only applied when something had focus. In practice it was smooth in Chromium and an instant jump in Safari and macOS Firefox. Replaced by the "In-page scrolling" rule under "Motion" (2026-12-29, follow-ups spec item 4).

Rule from 2026-12-28 (spring banner Rev 2, `design/specs/spring-2027-banner.md`; replaces "anything above the navbar must scroll away"):

- **One pinned header unit.** Everything pinned to the top lives inside a single `<header className="sticky top-0 z-50 [@media(max-height:500px)]:static">` in `App.tsx`. Children (announcement banner, navbar) are not sticky themselves. Use `sticky`, not `fixed`, so nothing below needs a top offset.
- **Fixed heights only.** Children of the header use fixed heights (`h-12`, `h-14`, `h-16`), never content-driven padding, and never wrap. No shrink-on-scroll.
- **`--header-h` is the single source of the pinned height**, defined in `src/index.css`: `113px` below 640 px, `121px` at 640 px and above (`min-width: 40rem`), and `0px` when `max-height: 500px` (header unpinned). If the header contents change, update this variable in the same change.
- **Anchor offset:** `html { scroll-padding-top: var(--header-h) }`. Do not add per-section `scroll-mt-*`.
- **Anything else that sticks** (for example Pricing card headers) uses `top-[var(--header-h)]` and reads `--header-h` for IntersectionObserver margins.
- **Overlays from the header** (the mobile menu) are `absolute inset-x-0 top-full` inside the header, so opening them does not change `--header-h` or shift content.
  - **Focus after an in-menu link** (2026-12-29, follow-ups spec 4.1a): menu links are plain `<a href="#...">` that call the panel's `close()` on click. Focus then follows native anchor behaviour, the same as the desktop nav: it ends on `<body>`, and the next Tab goes to the first focusable element in the target section. Do not force focus back to the menu button or onto the target.
- **Short viewports:** at a viewport height of 500 px or less, the header is static so it does not cover the screen at landscape or high zoom.
- Stacking: header `z-50`, in-page sticky elements `z-10`.
- **Scroll-driven states never change layout** (2026-12-28, banner spec Rev 2.1). A "stuck" or other scroll state may change only paint properties: colour, shadow, opacity, backdrop. Borders that appear on a state are always present at full width and are `border-transparent` until the state is on. A height change while scrolling moves everything below it and breaks anchor landing.
- **Focused form fields are fully visible in both Tab directions** (2026-12-29, follow-ups spec item 3). When a form control gets focus, its label and the control sit at least `var(--header-h) + 8px` below the top of the viewport. `scroll-padding-top` alone does not do this, because browsers do not scroll a partly visible element on focus, which is the Shift+Tab case. Forms use a `focusin` correction that reads `--header-h`, only acts when the control is partly hidden under the header, and scrolls with `behavior: "instant"`. Because focus scrolls can be smooth, the check runs once on the next frame and again when the browser's scroll ends (`scrollend`, or a 600 ms timer where `scrollend` is not supported). Added 2026-12-29 with item 4.
  - Updated 2026-12-29 after QA (item 3 "As built"). The bottom edge to keep in view is the control's border box plus its computed `scroll-margin-bottom` (the 4 px focus ring), so the correction also scrolls **down** when that is below the fold, capped so the label never goes above `headerH + 8`. **If both cannot fit, the top wins:** label at the cap, bottom cut off. A control fully under the header or fully below the fold is left to the browser's own scroll and corrected on `scrollend`. Deltas are whole pixels, rounded towards more visible (`floor` up, `ceil` down). A `wheel` or `touchstart` cancels a pending correction, so it never fights the user.
- **"Stuck" means actually pinned.** An element is stuck only when its natural position has scrolled above its `top` line (`--header-h`), not when it is below the fold.
- **In-card sticky headers never cover the card's controls** (2026-12-29, 8-point grid Batch 4 Rev 4.1, WCAG 2.4.11). A sticky element can travel to the bottom of its containing block and paints over what is there. Put the sticky header and the content it should scroll over in their own wrapper, and keep buttons and links outside it, so the header is pushed away before it reaches them. Do not rely on `scroll-margin` for this: browsers do not scroll an element that is already visible on focus.

## Components

### Primary button / CTA

**On the 8-point grid (specified 2026-12-29, 8-point grid spec, Batches 2 to 5):** 48 px tall, with the focus ring on every instance.

`rounded-lg bg-brand-green px-6 py-3 text-sm leading-6 font-semibold text-brand-black outline-brand-black transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2`

- In-flow (Hero, About): prefix `self-start`.
- Full width (Pricing card): no `px-6`, plus `scroll-mt-1 scroll-mb-1` (Batch 4 Rev 4.2): `block w-full rounded-lg bg-brand-green py-3 text-center text-sm leading-6 font-semibold text-brand-black outline-brand-black scroll-mt-1 scroll-mb-1 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2`.
- On a `<button>` (Pricing, submit), `text-sm`, `leading-6` and `font-semibold` currently have no effect. The label renders at the inherited 16 px / 24 px (Inconsistency 16). The height is still 48.
- Mobile menu: `mt-2 block ... px-4 py-3 text-center ...`, with no `transition-opacity`/`hover`.
- Navbar (compact header CTA, 40 px): `px-4 py-2` in place of `px-6 py-3`.
- Submit: `px-8`, plus `scroll-mb-1 disabled:opacity-50`.
- Label: "Book a Rescue" (or "Book {Package}"). The visible text is the accessible name: no `aria-label` (Inconsistency 7, WCAG 2.5.3). Hero and About drop theirs in Batch 3, the Pricing buttons in Batch 4.

Before this, the code had: `px-6 py-3` with a 20 px line height (44 px), navbar `px-4 py-2` (36 px), card `py-2.5` (44 px, because the inherited 24 px line applies, not `text-sm`'s 20; corrected 2026-12-29, Batch 4 Rev 4.2), and no ring except on submit. Until a batch ships, the code still has those values.

Focus ring (2026-12-29, follow-ups spec item 6): add `outline-brand-black focus-visible:outline-2 focus-visible:outline-offset-2`. The ring is 16.30:1 against the white page in the offset gap, and 7.98:1 next to the green fill. Never add `outline-none`. The contact form submit is the first to get it:

`self-start rounded-lg bg-brand-green px-8 py-3 text-sm leading-6 font-semibold text-brand-black outline-brand-black scroll-mb-1 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50` (`leading-6` added 2026-12-29, Batch 5)

- `transition-opacity` stays. It never animates the outline colour. `hover:opacity-90` dims the whole element, ring included, to about `#393536` (12.1:1 on white) while hovered. That is accepted.
- Buttons inside a form also get `scroll-mb-1`, like fields, so the ring's bottom edge stays in view on forward Tab.
- The other primary buttons and links (Hero, About, Pricing, navbar CTA, mobile CTA) get the same three classes in the 8-point grid batches (2026-12-29). Until those ship, they still use the UA ring.

### Outline button (on dark)

Added 2026-12-28 for the announcement banner. Use this for a CTA on `brand-black` that sits near a filled primary button, so the two do not compete.

`inline-flex items-center gap-1.5 rounded-lg border-2 border-brand-green px-2.5 py-1 text-sm font-semibold text-brand-green outline-brand-fff transition-[color,background-color,border-color] hover:bg-brand-green hover:text-brand-black focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-4 sm:py-1.5 lg:text-base`. (2026-12-29: `lg:text-base` added here to match the built banner; it was missing from this entry. Also 2026-12-29: the outline colour is now set at rest, and the transition lists its properties instead of using `transition-colors`, so the focus ring is white from the first frame rather than fading in from green. See "Motion" and `design/specs/2026-12-29-small-follow-ups.md` item 2.) Contrast: label and border 7.98:1, hover 7.98:1, focus ring 16.30:1. Do not use on white: `brand-green` on white fails at 2.04:1.

**On the 8-point grid (specified 2026-12-29, Batch 2):** `inline-flex items-center gap-2 rounded-lg border-2 border-brand-green px-3 py-1 text-sm leading-6 font-semibold text-brand-green outline-brand-fff transition-[color,background-color,border-color] hover:bg-brand-green hover:text-brand-black focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-4 lg:text-base`. Padding box 32 px at every width (36 px with the 2 px border). Before: `gap-1.5`, `px-2.5`, `sm:py-1.5`, which gave 28/32/36 px padding boxes.

Trailing icon (2026-12-29, banner spec Rev 2.2): a Heroicons 20/solid icon placed after the label, `aria-hidden="true"`, with `size-4 shrink-0 lg:size-5` (16 px, 20 px from `lg`), using the link's gap (`gap-2` from Batch 2) and `currentColor`. The icon's direction matches where the link goes: `ArrowDownIcon` for an in-page anchor further down the page (the banner's "Book a Rescue" to `#contact`). Do not use text arrow glyphs (`→`, `↓`). The banner hides the icon below 640 px (`hidden! sm:block!`, see "Icons") to fit the 320 px width.

### Icon button (navbar menu)

Updated 2026-12-29 (follow-ups spec item 6). Was `... focus:outline-2 focus:outline-brand-green`, 2.04:1 on white, shown on every tap.

`group relative inline-flex items-center justify-center rounded-lg p-2 text-brand-grey outline-brand-black hover:bg-brand-black/5 hover:text-brand-black focus-visible:outline-2 focus-visible:outline-offset-2`

Icon is Heroicons 24/outline `size-6`, so the target is 40 by 40 px. The ring is 16.30:1 on the `brand-fff` navbar and stays 8 px inside it. No `transition-*`. Radius `rounded-lg` (was `rounded-md`, 6 px, off-grid; Batch 2).

### Nav text link

Added 2026-12-29 (`design/specs/2026-12-29-link-focus-rings.md`). Plain text links with no fill, flush against each other.

- Desktop: `rounded-lg px-4 py-2 text-sm leading-6 font-medium text-brand-grey outline-brand-black transition-[color] hover:text-brand-black focus-visible:outline-2 focus-visible:-outline-offset-2` (40 px tall).
- Mobile menu: `block rounded-lg px-2 py-2 text-base font-medium text-brand-grey outline-brand-black transition-[color] hover:text-brand-black focus-visible:outline-2 focus-visible:-outline-offset-2` (40 px tall, full panel width).
- **Inset ring (-2 px).** At 640 px "Contact" sits about 1.6 px from the green CTA (WebKit), so an outside ring at offset 2 or 0 would overlap the CTA. Inset keeps the ring inside the link, leaves 14 px (desktop) or 6 px (mobile) to the text horizontally and 6 px to the line box vertically, and cannot be clipped by the mobile panel's `overflow-y-auto`. 16.30:1 on `brand-fff` on both sides.
- No scroll margin: they live in the pinned header.

### Logo link

Added 2026-12-29 (same spec). `flex shrink-0 items-center rounded-lg outline-brand-black focus-visible:outline-2 focus-visible:outline-offset-0`

- The 56 px logo sits 4 px from the banner and 4 px from the navbar hairline. A 2 px offset ring would touch both. Offset 0 keeps 2 px of white on each side. Inset is not allowed because the logo artwork reaches the image edges.
- No transition. No scroll margin. Accepted edge case: with the header static (viewport height of 500 px or less), reverse Tab can hide the top 2 px of the ring at the viewport top.

### Inline text action (Remove)

Added 2026-12-29 (follow-ups spec item 6), documenting the photo-list "Remove" button.

`-m-1 shrink-0 rounded p-1 text-xs font-medium text-red-700 outline-brand-black scroll-mb-1 hover:underline focus-visible:outline-2 focus-visible:outline-offset-0`

- `p-1` with `-m-1` makes the target 24 px tall without changing the row layout.
- **Offset 0, not 2**, because the row's `py-2` leaves no room: at offset 2 the ring would touch the row border. The padding gives the text a 4 px gap to the ring instead. Offset 0 is used only here and on the logo link (see "Borders and outlines").
- Ring 16.30:1 on white. No `transition-*`.
- As built, `text-xs` and `font-medium` have no effect. The button inherits the row's 14 px and 20 px line, so the target is 28 px tall (Inconsistency 16). Grid Batch 5 Rev 5.1 re-checks this.

### Pill / eyebrow

`inline-block w-fit rounded-full border border-brand-black px-4 py-1 mb-2 text-sm leading-6 font-medium text-brand-black`: a 32 px padding box, 34 px with the border, and 8 px below. The same on all four pills (specified 2026-12-29, 8-point grid spec, Batches 3 to 5). Before: `py-1.5 mb-1.5` (6 px, off-grid), and the Pricing pill used `py-2` (38 px), which is now unified. Text and border are both 16.30:1 on white. The border is decorative: the pill is a static `<span>` with no hover, focus or other states, and no responsive classes.

- **Wrapping (2026-12-29, Batch 3 Rev 3.2).** A pill whose text is wider than its column wraps, with the same classes: each line is 24 px, so a 2-line pill is a 56 px padding box (58 px with the border), still on the grid. Do not add `whitespace-nowrap` (it overflows under text-spacing overrides and 200% text zoom, WCAG 1.4.10 and 1.4.12), do not use per-pill padding or size changes, and do not add `max-w-full` (`w-fit` already resolves to `min(max-content, column)`, so it does nothing). `text-balance` does not shrink a wrapped `w-fit` box. It only moves the break, so it is not used. Keep pill copy at about 35 characters or fewer (about 6.6 px per character at 14 px medium, against 238 px of text room at 320) if it must stay on one line at 320 px. Today only About's pill wraps, at 320 only (Inconsistency 14).

History:
- 2026-12-29: text changed from `text-brand-green-btn` (3.21:1, fails for 14 px text) to `text-brand-black`. Approved by the owner, option A. Follow-ups spec item 1. Built in `9d1a1e6`.
- 2026-12-29: border changed from `border-brand-green-btn` to `border-brand-black`. **The owner chose a black outline.** This supersedes the follow-ups spec's reasoning that "the green-btn border ... still gives the pill its brand look"; brand green now comes from the heading accent next to each pill. Spec: `design/specs/2026-12-29-social-image-pill-outline.md` item 2.
- Watch: a black-outlined rounded label can read as an outline button. Keep pills non-interactive (no hover, no pointer cursor, no link), and do not create a real button that looks like this.

### Card

`rounded-xl border border-gray-200 bg-brand-fff shadow-md p-6`. Pricing cards use `shadow-xl` and a 4 px top border in the package colour. Pricing card sticky header: always `border-b-4 border-transparent`; when stuck, `shadow-sm` plus inline `borderBottomColor` set to the package colour (see banner spec Rev 2.1). The width was `border-b-6` until the 8-point grid spec, Batch 4 (2026-12-29). It now matches the 4 px top accent. Includes list items use `px-4` (was `px-5`, Batch 4).

Pricing card structure (2026-12-29, Batch 4 Rev 4.1): the `<article>` has two children. First, a content wrapper `flex flex-1 flex-col gap-4` holding the sentinel, sticky header, price table and includes list. Second, the button wrapper `mt-auto px-6 pb-6` with the full-width primary button. The wrapper is the sticky header's containing block, so the pinned header is pushed away 16 px before the button and never covers it or its focus ring. Layout at rest is the same as without the wrapper. No ancestor of the button clips (`overflow` is never set on the card), and the button is 24 px inside the card on three sides, so its 4 px ring box is never clipped by the 12 px corners.

### Form field

Updated 2026-12-29 (follow-ups spec item 5). Was `... outline-none focus:border-brand-green`, which gave a 2.04:1 focus cue.

`rounded-lg border border-gray-200 bg-brand-fff px-4 py-2 text-sm leading-6 text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2`

(8-point grid spec, Batch 5, 2026-12-29: `py-2.5` became `py-2 leading-6`. The padding box is 40 px and the field is 42 px with its border, the same as before.)

- Label-to-field gap: `flex flex-col gap-2` (was `gap-1.5`).
- Select: prefix `w-full appearance-none` and add `pr-10` for the chevron. The chevron svg is `right-2`, so its drawn end sits 16 px from the field edge, matching `px-4`.
- Textarea: the same classes without `leading-6`, so multi-line text keeps its 20 px line height.
- File input: append `disabled:opacity-50 file:mr-4 file:rounded file:border-0 file:bg-brand-green file:px-3 file:py-1 file:text-sm file:leading-6 file:font-semibold file:text-brand-black` (32 px button).
- Photo rows: `flex items-center justify-between gap-4 rounded-lg border border-gray-200 px-4 py-2 text-sm leading-6 text-brand-black` (40 px padding box).
- **Focus indicator:** a 2 px `brand-black` outline with a 2 px offset on `:focus-visible`, at 16.30:1 against the white page and the `brand-fff` field. This is the conforming indicator. It meets 1.4.11, and 2.4.13 (AAA). On any `:focus`, including mouse clicks on selects and file inputs where `:focus-visible` does not match, the border changes to `brand-green-btn` (3.21:1 on white) as a supporting "active" cue.
- **Never use `outline-none` on a field.** In Tailwind v4 it sets `--tw-outline-style: none`, which also cancels `focus-visible:outline-2`, and it removes the ring in forced-colours mode.
- `bg-brand-fff` is explicit, so the ratio does not depend on the UA field colour.
- `scroll-mb-1` keeps the outline's bottom edge in view when the browser scrolls a field up from below on Tab.
- No `transition-*` on fields (see "Motion").
- Disabled: `disabled:opacity-50`, not focusable. Fields have no hover, error or loading style yet. If one is added, it must not reuse the focus colours.

### Status messages

`rounded-lg px-6 py-4 text-sm` (was `py-3`, 12 px, off-grid; Batch 5) with `bg-green-50 text-green-800` (success, `role="status"`), `bg-red-50 text-red-700` (error, `role="alert"`), `bg-yellow-50 text-yellow-800` (rate limit, `role="alert"`).

### Footer

Specified 2026-12-29 (8-point grid spec, Batch 1: owner request "footer font slightly bigger"):

`<footer className="overflow-x-clip border-t border-gray-200 bg-white">`, container `mx-auto max-w-7xl px-6 py-12 lg:px-8`, grid `grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3`: brand, Socials, Contact Us. Then a centred `text-sm text-balance text-brand-grey` copyright row (`mt-10 border-t border-gray-100 pt-6`).

- **Grid:** 1 column below 640 px. From 640 to 1023 px the brand column spans both columns (`sm:col-span-2 lg:col-span-1`), with Socials and Contact Us side by side below it. 3 columns from 1024 px. Why: at 16 px the email row is about 225 px, and the 3-column cell at 640 px is 170.67 px, so the email would be clipped and the tagline would run to 4 lines. Owner to confirm (spec section 8 item 1). Before: `sm:grid-cols-3`.
- **Brand column** (2026-12-29, `design/specs/2026-12-29-footer-logo-centre.md`): the logo is centred with the tagline centred below it. `flex flex-col items-center gap-6 sm:col-span-2 lg:col-span-1`; logo `h-12 w-auto` (48 x 162.16 px, no `object-contain`); tagline `max-w-xs text-center text-base text-balance text-gray-500` (was `text-sm`). Centred at every width (owner decision, 2026-12-29: option A; option B, left-aligned from `sm`, rejected). At most 3 lines at any width, 2 expected.
- Socials and Contact Us columns: left-aligned, `flex flex-col gap-4`. Heading `text-sm font-semibold tracking-widest text-gray-900` (was `text-xs`). Contact list `flex flex-col gap-2` (was `gap-3`; the row pitch stays 32 px). Contact links `flex items-center gap-2 text-base text-gray-500 hover:text-gray-900` (was `text-sm`), with react-icons at `size={20}` and `shrink-0` (was 16), following the icon rule for `text-base`. Social icons 32 px with `gap-4`.
- **Link focus rings** (2026-12-29, `design/specs/2026-12-29-link-focus-rings.md`):
  - Social icon links: `rounded-lg text-gray-500 outline-brand-black scroll-mb-1 transition-[color] hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2`. Each is a 32 x 32 px target (flex items, so blockified). The ring is a 40 x 40 px rounded square. It is not `rounded-full`, because the Instagram glyph's corners would hit a circle.
  - Contact links: `flex w-fit items-center gap-2 rounded text-base text-gray-500 outline-brand-black scroll-mb-1 transition-[color] hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2`. `w-fit` added 2026-12-29 (`design/specs/2026-12-29-footer-contact-hug.md`): the link is as wide as its icon, gap and text, so the space to its right is not a target, and the ring wraps only the icon and text. It stays `flex`, not `inline-flex`, so no line box can change the 24 px row height. The `<ul>` and `<li>` are unchanged. The email row (about 253 px) fits the narrowest column (272 px at 320) on one line, so no wrap or break rule is used.
  - Every ring is at least 20 px inside the `overflow-x-clip` edge at every breakpoint. `scroll-mb-1` keeps the ring's bottom edge in view on forward Tab.

### Announcement banner

Spec: `design/specs/spring-2027-banner.md` (Rev 2.2). A full-width `bg-brand-black` bar above the navbar, pinned with it inside the shared `<header>`. Height `h-12` (48 px) below 640 px and `h-14` (56 px) from `sm` up, single line (`flex-nowrap whitespace-nowrap`). Message `text-sm sm:text-base lg:text-lg` in `brand-fff`, CTA is the outline button on dark: "Book now" with no icon below 640 px, and "Book a Rescue" with a trailing `ArrowDownIcon` from `sm` up. Markup is `<section aria-label>`, not `<aside>`, because it sits inside the banner landmark. This is the system's only dark surface. Reuse it for any future site-wide notice rather than adding a new colour.

### Social preview image

Added 2026-12-29, spec `design/specs/2026-12-29-social-image-pill-outline.md` item 1.

- **File:** `public/og-image.png`, PNG, exactly 1200 x 630 px at 1x, under 300 KB. Never SVG (scrapers reject it). Never the logo alone.
- **Source:** `design/mockups/og-image.html` is the single source of the artwork. Render it through the Vite dev server with Playwright (`--viewport-size "1200, 630" --wait-for-selector "html[data-ready]"`); the exact command is in the spec. The page refuses to mark itself ready if Geist or the logo fails to load. The PNG is committed; the build does not regenerate it.
- **Layout:** white (`brand-fff`) canvas; `gr-logo.png` at 608x180, centred at y 80; headline "Now booking **Spring 2027**" Geist 700 64 px (`brand-black`, accent `brand-green-btn`); subline Geist 500 32 px `brand-grey`; a 120 px `brand-black` band at y 510 with Geist 600 28 px `brand-fff` text and a `brand-green` domain. Same colour rules as the site.
- **Safe zones:** all text and the logo inside x 60-1140, y 45-585 (X crops to the centred 1200x600). The logo and band line also fit the centred 630x630 square; the headline does not, which is accepted.
- **Metadata:** absolute `https://www.thegaragerescue.com/...` URLs for `og:image` and `twitter:image`, plus `og:image:type`, `og:image:width`, `og:image:height`, `og:image:alt`, `twitter:image:alt`, and `twitter:card` `summary_large_image`. Alt text describes the image word for word.
- **Changing it:** update the source here first, re-render, and give the PNG a **new filename**, because scrapers cache images by URL.
- **Seasonal:** the image says "Spring 2027". When the booking season changes, update it together with the banner and the `index.html` title and description.

## Motion

- Hero: `animate-fade-in` (0.2 s, ease-out, 16 px rise).
- Sections: `.reveal` / `.revealed` (0.3 s, 32 px rise), triggered at 15% visibility.
- Hover: `transition-opacity` on buttons, `transition-[color]` on text and icon links (2026-12-29, link focus rings spec; was `transition-colors`, which also animates `outline-color`). Do not use `transition-colors` on anything focusable.
- **Never animate a focus outline** (2026-12-29). Tailwind v4's `transition-colors` includes `outline-color`, so any element with a custom focus outline must list its transition properties explicitly, for example `transition-[color,background-color,border-color]`. It must also set its outline colour at rest (for example `outline-brand-fff`), not only under `focus-visible:`. Then the ring appears in its final colour in the first frame.
- **Focus indicators never animate** (2026-12-29, follow-ups spec item 5). This applies to the outline and to any focus border change. Form fields carry no `transition-*` class at all. A control that needs a hover transition lists only the hover properties and never `outline-*`. `transition-opacity` is allowed on a control with a ring (item 6), because it transitions `opacity` only.
- **One focus ring across the site** (2026-12-29, items 5 and 6, extended to links by the link focus rings spec): 2 px solid on `:focus-visible`, colour set at rest. 2 px offset by default, 0 for the inline text action and the logo link, -2 (inset) for nav text links (see "Borders and outlines"). `outline-brand-black` on white and green surfaces, `outline-brand-fff` on `brand-black`. Once the link focus rings spec and grid Batches 3 to 5 (Hero, About, Pricing CTAs) ship, every focusable element sets this ring and none relies on the UA ring.
- **In-page scrolling is smooth, through one global rule** (2026-12-29, follow-ups spec item 4): `@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }` in `src/index.css`. Every `href="#..."` link uses it with no per-link code, and the hash still updates natively. Landing comes from `scroll-padding-top: var(--header-h)`. Under `reduce`, every scroll is instant. Focus-induced scrolls are smooth too, which is accepted.
  - Do not add JS click handlers to anchor links to get smooth scrolling.
  - JS scrolls to a destination (for example a button that scrolls to a section) use `scrollIntoView` with `"smooth"`, or `"auto"` under reduce, as `Pricing.tsx` does.
  - JS scrolls that **correct** a position (for example the focus fix) use `behavior: "instant"`. It ignores CSS and aborts any smooth scroll in progress. Code that measures layout after a scroll the browser starts must re-check on `scrollend`, because that scroll may still be animating.
- Interactive items inside a Headless UI `DisclosurePanel` that are links are plain `<a>` with `onClick={close}`, not `DisclosureButton as="a"`. An in-panel `DisclosureButton` blocks Enter and Space, so the link would not follow (2026-12-29, item 4.1a).
- All motion is reduced to near zero under `prefers-reduced-motion: reduce`.

## Voice

Plain, friendly, local. Short sentences. Ottawa named often. Main action is "Book a Rescue". Headings pair a plain phrase with a green accent word: "Reclaim **Your Space**", "Book Your **Rescue**".

## Inconsistencies (found, not fixed)

These are recorded for the site owner and developer. Each is a separate decision.

1. **Global margin reset beats Tailwind utilities.** `src/index.css` sets `p, h1–h6, ul, ... { margin: 0 0 1.5rem }` outside any `@layer`. In Tailwind v4, utilities live in `@layer utilities`, and unlayered CSS wins over layered CSS. So `mt-3`, `mt-4`, `m-0` and similar on those elements are overridden (for example the Pricing and Contact lead `<p className="mt-3">`). Fix: wrap the reset in `@layer base`. Until then, new components should avoid relying on margin utilities on those elements. The same applies to `display` on `img, picture, svg` (an unlayered `display: block` reset): responsive display toggles on those need the `!` modifier (see "Icons"). Moving the resets into `@layer base` would change heading and paragraph margins site-wide, so it is a separate decision.
2. **Small green text fails AA.** Pills use `text-sm text-brand-green-btn` on white at 3.21:1. Small text needs 4.5:1. Options: darken `brand-green-btn` to about `#4f7a20` or darker (check before adopting), or set pill text to `brand-black` and keep the green border. **Status: fix specified and approved by the owner, 2026-12-29, option A** (`design/specs/2026-12-29-small-follow-ups.md` item 1): pill text becomes `brand-black`, and the Pricing `✓` glyph becomes a Heroicons `CheckIcon`. Mark this resolved after QA confirms 0 axe `color-contrast` violations on the build. (2026-12-29: the pill border is now `brand-black` as well, by owner decision; it was never part of this failure.)
3. **`brand-green` used as text on white.** About section: the heading accent "You Get Your Space Back." and the stat numbers use `text-brand-green` (2.04:1). This fails even the 3:1 large-text threshold. Switch to `text-brand-green-btn` (3.21:1, passes at those large sizes). **Status: fix specified and approved by the owner, 2026-12-29, option A** (same spec, items 1e and 1f). Mark this resolved after QA confirms the build.
4. **Footer uses default grey palette** (`bg-white`, `text-gray-500`, `text-gray-900`, `border-gray-100/200`) instead of brand tokens. `gray-500` (`#6b7280`) on white is 4.83:1 and passes, so this is consistency, not accessibility.
5. **Focus styles are mostly browser default.** Only the mobile menu button sets `focus:outline-2 focus:outline-brand-green`. Form fields set `outline-none` and rely on a green border change, which at 2.04:1 against white does not meet the 3:1 non-text contrast requirement for focus indicators. **Status: fix specified for the contact-form fields, 2026-12-29** (`design/specs/2026-12-29-small-follow-ups.md` item 5): a 2 px `brand-black` focus-visible outline with a 2 px offset (16.30:1), plus a `brand-green-btn` focus border. **Status: fix specified for the navbar menu button, the contact submit button and the "Remove" photo buttons, approved by the owner 2026-12-29** (same spec, item 6): a 2 px `brand-black` focus-visible ring set at rest, 2 px offset on the menu and submit buttons and 0 px on Remove, 16.30:1 on white in every case. `focus:outline-brand-green` is removed from the menu button. Every control named in this item now has a fix specified. Mark it resolved after QA confirms the build. Other primary buttons and links still use the UA ring (see "Primary button / CTA"). They are not part of this item. **Update 2026-12-29:** the logo link, desktop and mobile nav links, and footer links now have a fix specified, approved by the owner (`design/specs/2026-12-29-link-focus-rings.md`).
6. **Anchor targets have no scroll offset.** Sections have no `scroll-mt-16` and `html` has no `scroll-padding-top`, so section tops can land under the sticky navbar. Resolved by the `--header-h` / `scroll-padding-top` rule under "Layering and scroll" once spring banner Rev 2 is built.
7. **Redundant `aria-label`s** on links and buttons that repeat the visible text ("Book a Rescue"). Harmless, but do not copy the pattern into new components.
   - **Update 2026-12-29 (8-point grid spec, Batch 3 Rev 3.1):** some of these labels are not redundant but **wrong**, because the visible text is not in the accessible name (WCAG 2.5.3 Label in Name, axe `label-content-name-mismatch`). Rule from now on: a control with visible text has no `aria-label`, so the visible text is its name. If extra context is truly needed, the `aria-label` must start with the exact visible text.
   - About CTA: `aria-label="Book a garage rescue"` on visible "Book a Rescue". Fails. **Fix specified, Batch 3:** remove it. The Hero CTA's identical `aria-label="Book a Rescue"` is removed in the same batch.
   - Pricing "Book {Package}" buttons: `aria-label="Book the {Package} package"` on visible "Book Bronze" / "Book Silver" / "Book Gold". Fails ("the" breaks the substring). **Fix specified, Batch 4 Rev 4.1 (4b):** remove it. The visible text already names the package, so the three buttons stay distinguishable with no `aria-label` or `aria-describedby`.
   - Contact submit: `aria-label="Book a Rescue"` while the visible text is "Sending..." during loading, so it fails in the loading state. Handle in Batch 5 (to be specified with Batch 5).
   - Still redundant but passing (visible text equals the label): navbar CTA, footer contact links. Remove when next touched.
8. `brand-white` (`#f1f1f1`) is defined but unused.
9. **Focus is lost when a focused button is disabled or removed** (found 2026-12-29, follow-ups spec item 6). Submit disables itself while sending, and Remove deletes its own button. Focus then falls back to `<body>`, and the next Tab starts from the top of the page. Also, primary buttons have no border, so in forced-colours mode their edge can disappear at rest. Each needs its own small spec. Not fixed.
10. **Form fields use 14 px text, so iOS Safari zooms the page on focus** (found 2026-12-29, 8-point grid spec, section 8 item 3). 16 px field text would stop it, but it is a noticeable change to the form and needs its own spec. Not fixed. **Update 2026-12-29 (Batch 4 Rev 4.2): probably wrong.** Per code, the fields render at 16 px because `text-sm` loses to the `font: inherit` reset (item 16), so iOS should not zoom. QA to confirm on a phone. If confirmed, close this item, and keep 16 px fields when item 16 is fixed.
11. **Pricing pill used `py-2` while the other pills used `py-1.5`.** Resolved by the 8-point grid spec (all pills `py-1 leading-6`) once Batch 4 ships.
12. **Footer contact rows are full width** (found 2026-12-29, link focus rings spec section 7). The `tel:` and `mailto:` links are `flex` (block-level), so tapping the empty space to the right of a phone number starts a call. `inline-flex` would make the target hug the text, but it changes the link rects, so it needs its own change and layout check. **Status: fix specified and approved by the owner, 2026-12-29** (`design/specs/2026-12-29-footer-contact-hug.md`): `w-fit` on each contact link, keeping `flex`. Left edges, y-positions and row heights are unchanged. Mark this resolved after QA confirms the build.
13. **`aria-label` on a role-less `<div>`** (found 2026-12-29, Batch 3 Rev 3.1): About's stat grid `<div aria-label="Key stats">` and Footer's `<div aria-label="Social media links">`. ARIA 1.2 prohibits naming a generic element, so assistive tech may ignore the name. Options: add `role="group"` (keeps the name) or remove the label. Not a visual change; not fixed. Needs its own small change. axe 4.14.1 lists both as `aria-prohibited-attr` under **incomplete**, not violations (confirmed by QA, Batch 4 round 1).
14. **About pill wraps at 320 px** (found 2026-12-29, Batch 3 QA round 1; pre-existing). "Professional cleaning & organization" needs 272.36 px (238.36 text + 32 padding + 2 border) and its column is 272 px, so at viewports narrower than 320.36 px (column = viewport - 48), which means 320, it breaks into 2 lines: 58 px tall (padding box 56, on the grid), full column width, text left-aligned. It was 54 px in the base build. Accepted (Batch 3 Rev 3.2). No class fix is made, because each one would make this pill differ from the other three or break reflow (see "Pill / eyebrow"). The only clean fix is shorter copy, which is the owner's call. For example, "Garage cleaning & organization" (30 characters instead of 36) saves about 40 px. Not fixed.
15. **Pricing Book buttons leave focus behind** (found 2026-12-29, Batch 4 Rev 4.1; pre-existing). "Book {Package}" pre-fills the form's Package select and scrolls to `#contact`, but focus stays on the button, so the next Tab goes to the next card's button and scrolls the page back up to Pricing. A keyboard user has to Tab through the rest of Pricing to reach the form. Options: move focus to the Package select (or the first field) after the scroll, or turn the buttons into `href="#contact"` links. Either changes behaviour, so it needs its own spec. Also accepted here: if the visitor scrolls by hand so a Book button is partly under the site header and then Shift+Tabs to it, the browser does not scroll it into full view (the contact form corrects the same case with a `focusin` script; the Pricing buttons do not). Not fixed.
16. **Type utilities do nothing on form controls and buttons** (found 2026-12-29, grid spec Batch 4 QA round 1; pre-existing). `src/index.css` lines 82 to 88 set `input, button, textarea, select { font: inherit }` outside any `@layer`, so it beats `text-*`, `leading-*` and `font-*` utilities on those elements, the same mechanism as item 1. Measured: the Pricing "Book {Package}" buttons render at 16 px / 24 px, while the Hero, About and navbar CTAs (`<a>` elements) render at 14 px as written. Per code, the same applies to the submit button, all form fields (16 px / 24 px, textarea included), and "Remove" (it inherits the row's 14 px / 20 px, so it is 28 px, not 24). The `font` shorthand also resets weight, so `font-semibold` and `font-medium` on those elements are probably dead too, and the button labels render at weight 400 (QA to confirm `fontWeight`). Heights on the grid still come out right, because the inherited line is 24 px. **Recommended fix (owner decision, grid spec section 8 item 6):** move only this rule into `@layer base`, and in the same change add `text-base` to the form fields so they stay at 16 px (no iOS zoom). Book and submit labels then render at 14 px semibold, matching the other CTAs. That is a visible change, so it is not part of Batch 4. Do it before grid Batch 5, whose values depend on it.

