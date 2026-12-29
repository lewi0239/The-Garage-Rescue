# Garage Rescue design system

This is the source of truth for the site's visual design. It documents what the code uses today, taken from `src/index.css` and `src/components/*.tsx` as of commit `fe644d8`. Values are real, not aspirational. Known problems are listed under "Inconsistencies"; they have not been redesigned here.

Stack: Vite, React 19, Tailwind CSS v4 (CSS-first config through `@theme inline` in `src/index.css`), Headless UI (navbar disclosure), Heroicons and react-icons.

## Colour

### Tokens (`src/index.css`)

| CSS variable | Tailwind token | Hex | Used for |
|---|---|---|---|
| `--brand-fff` | `brand-fff` | `#ffffff` | Page surfaces: navbar, hero, cards |
| `--brand-white` | `brand-white` | `#f1f1f1` | Defined, currently unused |
| `--brand-black` | `brand-black` | `#231f20` | Headings, body text on white, text on green buttons, hairline borders at 10% |
| `--brand-green` | `brand-green` | `#8dc63f` | Primary button fill, input focus border, focus outline |
| `--brand-green-btn` | `brand-green-btn` | `#6a9e2f` | Green text on white (pills, heading accents, package names, checkmarks) |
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
| Lead paragraph | `text-lg leading-relaxed text-brand-grey` (hero uses `text-brand-black`) |
| Nav link | `text-sm font-medium text-brand-grey hover:text-brand-black` |
| Button label | `text-sm font-semibold` |
| Pill / eyebrow | `text-sm font-medium` |
| Form label | `text-sm font-medium text-brand-black` |
| Hint / fine print | `text-xs text-brand-grey` |
| Footer heading | `text-xs font-semibold tracking-widest text-gray-900` |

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

## Layout and spacing

- Breakpoints: Tailwind defaults. `sm` 640 px, `lg` 1024 px are the ones in use. Mobile is the base style.
- Content width: `mx-auto max-w-7xl` (1280 px). Contact form uses `max-w-3xl`.
- Section gutters: `px-6 lg:px-8`. Navbar gutters: `px-4 sm:px-6 lg:px-8`.
- Section vertical rhythm: `py-16`. Footer: `py-12`.
- Two-column sections: `grid grid-cols-1 lg:grid-cols-2 gap-12`.
- Hero height: `min-h-[90vh]`, content vertically centred.

## Layering and scroll

Current code (as of `6ecf028`):

- Navbar: `sticky top-0 z-50`, height `h-16` (64 px) plus a 1 px bottom border `border-brand-black/10`, `bg-brand-fff`. In normal flow.
- Pricing card headers: `sticky top-16 z-10`, IntersectionObserver `rootMargin: -64px`.
- Anchor links (`#about`, `#pricing`, `#contact`) with smooth scrolling (turned off under `prefers-reduced-motion`).

Rule from 2026-12-28 (spring banner Rev 2, `design/specs/spring-2027-banner.md`; replaces "anything above the navbar must scroll away"):

- **One pinned header unit.** Everything pinned to the top lives inside a single `<header className="sticky top-0 z-50 [@media(max-height:500px)]:static">` in `App.tsx`. Children (announcement banner, navbar) are not sticky themselves. Use `sticky`, not `fixed`, so nothing below needs a top offset.
- **Fixed heights only.** Children of the header use fixed heights (`h-12`, `h-14`, `h-16`), never content-driven padding, and never wrap. No shrink-on-scroll.
- **`--header-h` is the single source of the pinned height**, defined in `src/index.css`: `113px` below 640 px, `121px` at 640 px and above (`min-width: 40rem`), and `0px` when `max-height: 500px` (header unpinned). If the header contents change, update this variable in the same change.
- **Anchor offset:** `html { scroll-padding-top: var(--header-h) }`. Do not add per-section `scroll-mt-*`.
- **Anything else that sticks** (for example Pricing card headers) uses `top-[var(--header-h)]` and reads `--header-h` for IntersectionObserver margins.
- **Overlays from the header** (the mobile menu) are `absolute inset-x-0 top-full` inside the header, so opening them does not change `--header-h` or shift content.
- **Short viewports:** at a viewport height of 500 px or less, the header is static so it does not cover the screen at landscape or high zoom.
- Stacking: header `z-50`, in-page sticky elements `z-10`.
- **Scroll-driven states never change layout** (2026-12-28, banner spec Rev 2.1). A "stuck" or other scroll state may change only paint properties: colour, shadow, opacity, backdrop. Borders that appear on a state are always present at full width and are `border-transparent` until the state is on. A height change while scrolling moves everything below it and breaks anchor landing.
- **"Stuck" means actually pinned.** An element is stuck only when its natural position has scrolled above its `top` line (`--header-h`), not when it is below the fold.

## Components

### Primary button / CTA

`rounded-lg bg-brand-green px-6 py-3 text-sm font-semibold text-brand-black transition-opacity hover:opacity-90`. Navbar variant uses `px-4 py-2`. Full-width card variant uses `block w-full py-2.5`. Disabled: `disabled:opacity-50`. Label: "Book a Rescue" (or "Book {Package}").

### Outline button (on dark)

Added 2026-12-28 for the announcement banner. Use this for a CTA on `brand-black` that sits near a filled primary button, so the two do not compete.

`inline-flex items-center gap-1.5 rounded-lg border-2 border-brand-green px-2.5 py-1 text-sm font-semibold text-brand-green transition-colors hover:bg-brand-green hover:text-brand-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fff sm:px-4 sm:py-1.5 lg:text-base`. (2026-12-29: `lg:text-base` added here to match the built banner; it was missing from this entry.) Contrast: label and border 7.98:1, hover 7.98:1, focus ring 16.30:1. Do not use on white: `brand-green` on white fails at 2.04:1.

Trailing icon (2026-12-29, banner spec Rev 2.2): a Heroicons 20/solid icon placed after the label, `aria-hidden="true"`, with `size-4 shrink-0 lg:size-5` (16 px, 20 px from `lg`), using the link's `gap-1.5` and `currentColor`. The icon's direction matches where the link goes: `ArrowDownIcon` for an in-page anchor further down the page (the banner's "Book a Rescue" to `#contact`). Do not use text arrow glyphs (`→`, `↓`). The banner hides the icon below 640 px (`hidden! sm:block!`, see "Icons") to fit the 320 px width.

### Pill / eyebrow

`inline-block w-fit rounded-full border border-brand-green-btn px-4 py-1.5 mb-1.5 text-sm font-medium text-brand-green-btn`.

### Card

`rounded-xl border border-gray-200 bg-brand-fff shadow-md p-6`. Pricing cards use `shadow-xl` and a 4 px top border in the package colour. Pricing card sticky header: always `border-b-6 border-transparent`; when stuck, `shadow-sm` plus inline `borderBottomColor` set to the package colour (see banner spec Rev 2.1).

### Form field

`rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-brand-black outline-none focus:border-brand-green`.

### Status messages

`rounded-lg px-6 py-3 text-sm` with `bg-green-50 text-green-800` (success, `role="status"`), `bg-red-50 text-red-700` (error, `role="alert"`), `bg-yellow-50 text-yellow-800` (rate limit, `role="alert"`).

### Announcement banner

Spec: `design/specs/spring-2027-banner.md` (Rev 2.2). A full-width `bg-brand-black` bar above the navbar, pinned with it inside the shared `<header>`. Height `h-12` (48 px) below 640 px and `h-14` (56 px) from `sm` up, single line (`flex-nowrap whitespace-nowrap`). Message `text-sm sm:text-base lg:text-lg` in `brand-fff`, CTA is the outline button on dark: "Book now" with no icon below 640 px, and "Book a Rescue" with a trailing `ArrowDownIcon` from `sm` up. Markup is `<section aria-label>`, not `<aside>`, because it sits inside the banner landmark. This is the system's only dark surface. Reuse it for any future site-wide notice rather than adding a new colour.

## Motion

- Hero: `animate-fade-in` (0.2 s, ease-out, 16 px rise).
- Sections: `.reveal` / `.revealed` (0.3 s, 32 px rise), triggered at 15% visibility.
- Hover: `transition-opacity` on buttons, `transition-colors` on links.
- All motion is reduced to near zero under `prefers-reduced-motion: reduce`.

## Voice

Plain, friendly, local. Short sentences. Ottawa named often. Main action is "Book a Rescue". Headings pair a plain phrase with a green accent word: "Reclaim **Your Space**", "Book Your **Rescue**".

## Inconsistencies (found, not fixed)

These are recorded for the site owner and developer. Each is a separate decision.

1. **Global margin reset beats Tailwind utilities.** `src/index.css` sets `p, h1–h6, ul, ... { margin: 0 0 1.5rem }` outside any `@layer`. In Tailwind v4, utilities live in `@layer utilities`, and unlayered CSS wins over layered CSS. So `mt-3`, `mt-4`, `m-0` and similar on those elements are overridden (for example the Pricing and Contact lead `<p className="mt-3">`). Fix: wrap the reset in `@layer base`. Until then, new components should avoid relying on margin utilities on those elements. The same applies to `display` on `img, picture, svg` (an unlayered `display: block` reset): responsive display toggles on those need the `!` modifier (see "Icons"). Moving the resets into `@layer base` would change heading and paragraph margins site-wide, so it is a separate decision.
2. **Small green text fails AA.** Pills use `text-sm text-brand-green-btn` on white at 3.21:1. Small text needs 4.5:1. Options: darken `brand-green-btn` to about `#4f7a20` or darker (check before adopting), or set pill text to `brand-black` and keep the green border.
3. **`brand-green` used as text on white.** About section: the heading accent "You Get Your Space Back." and the stat numbers use `text-brand-green` (2.04:1). This fails even the 3:1 large-text threshold. Switch to `text-brand-green-btn` (3.21:1, passes at those large sizes).
4. **Footer uses default grey palette** (`bg-white`, `text-gray-500`, `text-gray-900`, `border-gray-100/200`) instead of brand tokens. `gray-500` (`#6b7280`) on white is 4.83:1 and passes, so this is consistency, not accessibility.
5. **Focus styles are mostly browser default.** Only the mobile menu button sets `focus:outline-2 focus:outline-brand-green`. Form fields set `outline-none` and rely on a green border change, which at 2.04:1 against white does not meet the 3:1 non-text contrast requirement for focus indicators.
6. **Anchor targets have no scroll offset.** Sections have no `scroll-mt-16` and `html` has no `scroll-padding-top`, so section tops can land under the sticky navbar. Resolved by the `--header-h` / `scroll-padding-top` rule under "Layering and scroll" once spring banner Rev 2 is built.
7. **Redundant `aria-label`s** on links and buttons that repeat the visible text ("Book a Rescue"). Harmless, but do not copy the pattern into new components.
8. `brand-white` (`#f1f1f1`) is defined but unused.
