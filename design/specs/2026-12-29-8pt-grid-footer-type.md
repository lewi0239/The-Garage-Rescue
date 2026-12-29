# Spec: footer type size and the 8-point grid

Status: ready to build in batches. Requests A and B approved by the owner on 2026-12-29. Three open decisions are listed in section 8. Batch 1 has a recommended default and can be built before they are answered.
Date: 2026-12-29
Branch: `design/8pt-grid-footer-type` (base `3adce26`)
Judged from: code only. I read every file in `src/components/`, plus `src/App.tsx`, `src/index.css` and `design/DESIGN.md`. I did not see the owner's screenshot (Image #2), and I have not rendered the page. Pixel values come from Tailwind v4 defaults. Text widths are estimates calibrated from the footer comment in `Footer.tsx` ("in WebKit 1.5px past the viewport" at 640 px, which puts Geist 14 px at about 0.49 em per character). QA confirms them in the acceptance checks.

Requests:

- **A.** Footer text slightly bigger.
- **B.** Put the whole site on an 8-point grid: multiples of 8 by default, with 4 px half-steps "where it makes sense".

The full rules are in `design/DESIGN.md` under "8-point grid". Section 1 is a summary.

---

## 1. Rules summary

1. **Spacing** (padding, margin, gap, inset, position offsets): multiples of 8. In Tailwind classes that means even steps: `p-2`, `p-4`, `gap-6`, `mt-10`. **Step 10 is 40 px, which is 5 x 8, so it is on the grid.** The brief listed it as off-grid. That was a slip, and `gap-10` and `mt-10` stay.
2. **4 px (step 1) is allowed in these cases only:** icon-to-label gaps, label-to-field gaps (the default is still 8), row gaps in dense single-line data lists, hit-area expansion (`p-1` with `-m-1`), the focus-ring scroll margin (`scroll-mb-1`, plus `scroll-mt-1` on controls that Shift+Tab can scroll to the header line; Rev 4.2), and `py-1` on 32 px compact controls.
3. **12 px (step 3) is allowed only as padding inside a control:** `py-3` on 48 px controls and `px-3` on 32 px compact controls. It is never a gap, margin, section or card padding, or offset.
4. **20 px (step 5) is allowed only as an icon size** (`size-5`, the native grid of Heroicons 20/solid). It is never spacing.
5. **28 px and 36 px spacing (steps 7 and 9), and all fractional steps (2, 6, 10, 14 px), are never allowed.** The exceptions are borders and rings (rule 8) and the derived icon offset (rule 10).
6. **Single-line controls:** the padding box (content plus padding, border excluded) is 24, 32, 40 or 48 px. `text-sm` has a 20 px line height, so no padding on the 4 px grid can produce a multiple of 8 (20 + 2 x 4/8/12 = 28/36/44). Controls therefore set `leading-6` (24 px) and use `py-1` (32), `py-2` (40) or `py-3` (48). Primary buttons are 48 px.
7. **Type:** sizes come from the Tailwind named scale only. The size itself is not held to the grid (14, 18, 30 and 60 are fine). Line heights are multiples of 4. `leading-relaxed` on `text-lg` (29.25 px) is replaced by `leading-7` (28 px). Line heights are held to 4, not 8, because a strict 8 would change every heading and paragraph (HOLD 2).
8. **Borders and outlines are not spacing.** The allowed widths are 1 px (hairline), 2 px (outline button border, focus ring width, focus offset) and 4 px (accent bars). They sit outside the grid count. This already holds in `--header-h` = 48 + 64 + **1** = 113 px. Focus rings are never thinner than 2 px.
9. **Radii:** 4, 8, 12, 16 or 24 px, or full. 12 (`rounded-xl`, the card radius) is allowed because a radius is a corner curve, not spacing. 2 px (`rounded-xs`) and 6 px (`rounded-md`) are not allowed.
10. **Exempt:** shadows, drop-shadows, blur and opacity; letter-spacing (em); viewport and percent sizes (`min-h-[90vh]`, `top-1/2`); an image's ratio-derived second dimension; and one derived offset, `mt-0.5` (2 px = (20 - 16) / 2), which centres a `size-4` icon on the first 20 px line of wrapping `text-sm` text.
11. **Breakpoints:** Tailwind defaults (640, 768, 1024, 1280), all multiples of 8. Values step from one on-grid value to another across breakpoints. Pinned-header heights are on the grid at every breakpoint, and `--header-h` changes in the same commit as any of them. Column counts change at `sm` and `lg` only.

**Effective spacing includes the unlayered margin reset.** `p`, `h1`–`h6`, `ul` and the others in the list get `margin: 0 0 1.5rem` (24 px, on the grid), and that reset beats margin utilities (DESIGN.md Inconsistency 1). So `mt-3`/`mt-4` on Pricing and Contact headings and paragraphs, `mb-2` on the Pricing table caption, and `mt-1` on the photo list do nothing today. Those dead classes are still moved onto the grid, at zero visible impact, so the code reads honestly. When QA reads computed values, a `p`, `h3` or `ul` shows `margin-bottom: 24px`, and that is expected.

---

## 2. Request A: footer type

### Decisions

| Element | Now | New | Why |
|---|---|---|---|
| Tagline | `text-sm` 14/20 | `text-base` 16/24, plus `text-balance` | Admin suggestion. Balanced wrap keeps centred lines even. |
| Contact links | `text-sm` 14/20, icon 16 | `text-base` 16/24, icon **20** | Admin suggestion. Icon follows the existing icon rule (20 next to `text-base`). |
| Column headings ("Socials", "Contact Us") | `text-xs` 12/16 | `text-sm` 14/20 | Admin suggestion. Headings stay 2 px smaller than the links, set apart by `font-semibold tracking-widest`. |
| Copyright | `text-xs` 12/16 | `text-sm` 14/20, plus `text-balance` | My call. 12 px is the smallest size on the site, so it would now look out of step with 16 px links. 14 px still sits clearly below the body text. At 320 px it wraps to 2 lines, and `text-balance` breaks it as "© 2026 Garage Rescue." / "All rights reserved." with no orphaned "reserved.". |
| Contact list gap | `gap-3` 12 | `gap-2` 8 | Off-grid fix. Rows grow from 20 to 24 px, so the row pitch stays 32 px (20 + 12 = 24 + 8). |

Contrast is unchanged and passes: `gray-500` on white is 4.83:1, `gray-900` is above 15:1, and `brand-grey` is 6.99:1.

### The 640 px problem, and the layout fix

At 640 px the 3-column grid gives each column 170.67 px ((592 - 2 x 40) / 3).

- **Email link.** Today the row is about 196 px (16 px icon + 8 px gap + about 172 px of 14 px text), already 1.5 px past the viewport in WebKit, which is why the footer has `overflow-x-clip`. At 16 px with a 20 px icon it is about 225 px. It would end about 30 px past the viewport, and `overflow-x-clip` would cut off "…ue.com". **That breaks the site.**
- **Tagline.** At 16 px, about 4 lines in 170 px. That breaks the 3-line maximum.

A 3-column layout cannot hold 16 px text until about 791 px. The next breakpoint in use is `lg` (1024 px), where each column is 293.33 px and the email row fits with about 68 px to spare.

**Recommended (option C, built in Batch 1):** 2 columns from `sm`, 3 from `lg`.

- Below 640 px: unchanged, 1 column.
- 640 to 1023 px: the brand column spans both columns and stays centred, with Socials and Contact Us side by side below it (276 px each at 640). The tagline is `min(320, 592)` = 320 px wide, 2 lines. The email row ends at about x 565, inside the 616 px content edge.
- 1024 px and up: 3 columns, as today. Tagline 2 lines.
- Cost: from 640 to 1023 px the footer gets about 190 px taller (about 356 px of content instead of about 164 px). It is the last thing on the page and static, so nothing moves while the page is used, and there is no layout shift.

**Fallback (option B, not recommended):** keep 3 columns at `sm` and step the text back down only in that range: `text-base sm:text-sm lg:text-base` on the tagline and links, and replace `size={20}` on the icons with `className="size-5 shrink-0 sm:size-4 lg:size-5"`. The text then gets bigger on phones and desktops but not on tablets. That is inconsistent and harder to maintain, so it is offered only if the owner does not want the 640 to 1023 layout to change.

---

## 3. Audit: off-grid values

Impact: **none** = no visible change, **minor** = 4 px or less, or only inside an overlay, **noticeable** = a visitor comparing before and after would see it.

### `src/components/Footer.tsx`

| ID | Line | Current | px | Replacement | px | Impact |
|---|---|---|---|---|---|---|
| F6 | 62 | `gap-3` (contact list) | 12 | `gap-2` | 8 | none (pitch stays 32) |

Everything else is on the grid: `py-12`, `px-6`, `lg:px-8`, `gap-10`, `gap-6`, `gap-4`, `gap-2`, `h-12`, `max-w-xs`, `mt-10`, `pt-6`, 32 px social icons. The type changes (F1–F5) and the grid change (F7) are request A, in section 2.

### `src/components/SpringBanner.tsx`

| ID | Line | Current | px | Replacement | px | Impact |
|---|---|---|---|---|---|---|
| B1 | 11 | `gap-x-3` (base; `sm:gap-x-4` already) | 12 | `gap-x-4` at all widths, remove `sm:gap-x-4` | 16 | minor (+4 px below 640) |
| B2 | 18 | `gap-1.5` (label to arrow) | 6 | `gap-2` | 8 | minor (arrow 2 px further out, `sm` and up) |
| B3 | 18 | `px-2.5` (base) | 10 | `px-3` (compact-control padding) | 12 | minor (CTA +4 px wide below 640) |
| B4 | 18 | `py-1` with 20 px line height (padding box 28) | 28 | `py-1 leading-6` (padding box 32) | 32 | minor (CTA 32 to 36 px tall with border, below 640) |
| B5 | 18 | `sm:py-1.5` (padding box 32 at `sm`, 36 at `lg` with `text-base`) | 6 | removed; `py-1 leading-6` gives 32 at every width | 32 | none at `sm` (36 total either way); minor at `lg` (40 to 36 total) |

The banner stays `h-12` / `sm:h-14`, so `--header-h` does not change. Width at 320 px: message about 165 px, gap 16, CTA about 90 px (62 text, 24 padding, 4 border), about 271 px in total, against 288 available. That leaves about 17 px spare (25 today).

### `src/components/Navbar.tsx`

| ID | Line | Current | px | Replacement | px | Impact |
|---|---|---|---|---|---|---|
| N1 | 50 | `space-x-1` (between desktop links) | 4 | removed (links touch; text is 32 px apart through `px-4`) | 0 | minor (row 8 px narrower) |
| N2 | 55 | nav link `py-2` + 20 px line height (36) | 36 | `py-2 leading-6` | 40 | minor (inside the fixed `h-16`) |
| N3 | 55 | nav link `rounded-md` | 6 | `rounded-lg` | 8 | none (no fill; only the UA focus ring corner) |
| N4 | 69 | desktop CTA `py-2` (36) | 36 | `py-2 leading-6` | 40 | minor (decision 2 asks about 48) |
| N5 | 27 | menu button `rounded-md` | 6 | `rounded-lg` | 8 | minor (hover fill corner) |
| N6 | 82 | panel `pt-3` | 12 | `pt-4` | 16 | minor (overlay) |
| N7 | 82 | panel `space-y-1` | 4 | removed | 0 | minor (overlay) |
| N8 | 88 | menu link `px-3` | 12 | `px-2`. The text then starts 24 px from the screen edge, in line with the menu icon's 24 px box (`px-4` + `p-2`). | 8 | minor (text 4 px left, overlay) |
| N9 | 88 | menu link `rounded-md` | 6 | `rounded-lg` | 8 | none |
| N10 | 96 | menu CTA `py-2` (36) | 36 | `py-3 leading-6` | 48 | minor (overlay; now meets the 44 px primary minimum) |

At 640 px the desktop row is tight: about 588 px of 592, by estimate. N1 makes it 8 px narrower, and nothing in this batch makes it wider.

### `src/components/Hero.tsx`

| ID | Line | Current | px | Replacement | px | Impact |
|---|---|---|---|---|---|---|
| H1 | 12 | pill `py-1.5` + 20 px line height | 6 | `py-1 leading-6` (padding box 32, 34 with border, the same as today) | 4 | none |
| H2 | 12 | pill `mb-1.5` | 6 | `mb-2` | 8 | minor (+2 px) |
| H3 | 21 | lead `leading-relaxed` on `text-lg` | 29.25 | `leading-7` | 28 | minor (-1.25 px per line) |
| H4 | 29 | CTA `py-3` + 20 px line height (44) | 44 | `py-3 leading-6` | 48 | minor (+4 px) |

Exempt: `min-h-[90vh]`, `drop-shadow-[8px_10px_6px_…]` (paint), and the image's `h-auto`.

### `src/components/About.tsx`

| ID | Line | Current | px | Replacement | px | Impact |
|---|---|---|---|---|---|---|
| A1 | 15 | pill `py-1.5` | 6 | `py-1 leading-6` | 4 | none |
| A2 | 15 | pill `mb-1.5` | 6 | `mb-2` | 8 | minor (+2 px) |
| A3 | 26, 33 | `leading-relaxed` on `text-lg` (x2) | 29.25 | `leading-7` | 28 | minor (-1.25 px per line: up to about -11 px per paragraph at 320, measured in Batch 3 QA) |
| A4 | 41 | CTA `py-3` (44) | 44 | `py-3 leading-6` | 48 | minor (+4 px) |

Stat cards (`gap-6`, `gap-2`, `p-6`, `rounded-xl`) are on the grid.

Added in Rev 3.1 (not grid items, built in Batch 3): Hero CTA `aria-label="Book a Rescue"` removed (redundant), About CTA `aria-label="Book a garage rescue"` removed (fails 2.5.3). See Batch 3, 3b.

### `src/components/Pricing.tsx`

| ID | Line | Current | px | Replacement | px | Impact |
|---|---|---|---|---|---|---|
| P1 | 256 | pill `py-2` + 20 px line height (padding box 36) | 36 | `py-1 leading-6` (32), the same as the other pills | 32 | minor (-4 px; resolves the documented pill variant) |
| P2 | 256 | pill `mb-1.5` | 6 | `mb-2` | 8 | minor (+2 px) |
| P3 | 265 | lead `mt-3` (dead, reset wins) | 12 | `mt-4` | 16 | none |
| P4 | 147 | sticky header `border-b-6` | 6 | `border-b-4`, matching the card's `border-t-4` accent | 4 | minor (header 2 px shorter, stuck bar 2 px thinner) |
| P5 | 190 | includes `li` `px-5` | 20 | `px-4` | 16 | minor (list 4 px further left; 8 px more line width, so some items wrap one line fewer, -20 px each; see Batch 4 acceptance 4) |
| P6 | 221 | "Book {Package}" `py-2.5` (44: the unlayered `font: inherit` reset gives the button a 24 px line, not `text-sm`'s 20; Inconsistency 16) | 10 | `py-3 leading-6` | 48 | minor (+4 px per card; corrected Rev 4.2, was "+8, from 40 px") |

Kept: `gap-1` in the price table (dense rows, allowed 4 px), `mt-0.5` on `CheckIcon` (derived offset, rule 10), `p-8`, `mx-6`, `gap-4`, `mt-10`, `border-t-4`, `rounded-xl`, `rounded-lg`. `mt-4` on the h2 and `mb-2` on the table caption are dead but on the grid.

Added in Rev 4.1 (not grid items, built in Batch 4): the Book buttons' `aria-label="Book the {Package} package"` removed (fails 2.5.3), and a wrapper `<div>` so the sticky card header cannot cover the Book button (2.4.11). See Batch 4, 4b and 4c.

### `src/components/Contact.tsx`

| ID | Line | Current | px | Replacement | px | Impact |
|---|---|---|---|---|---|---|
| C1 | 211 | pill `py-1.5` | 6 | `py-1 leading-6` | 4 | none |
| C2 | 211 | pill `mb-1.5` | 6 | `mb-2` | 8 | minor (+2 px) |
| C3 | 220 | lead `mt-3` (dead) | 12 | `mt-4` | 16 | none |
| C4 | 220 | lead `leading-relaxed` | 29.25 | `leading-7` | 28 | minor |
| C5 | 240, 258, 279, 300, 342, 385, 405 | field group `gap-1.5` (x7) | 6 | `gap-2` | 8 | minor (+2 px per group, about +14 px on the form) |
| C6 | 255, 273, 294 | input `py-2.5` + 20 px line height (x3) | 10 | `py-2 leading-6` (padding box 40, 42 with border, the same as today) | 8 | none |
| C7 | 315, 355 | select `py-2.5` (x2) | 10 | `py-2 leading-6` | 8 | none |
| C8 | 325, 365 | chevron `right-3` (x2) | 12 | `right-2`. The drawn chevron's right end then sits 16 px from the field edge, matching `px-4`. | 8 | minor (4 px right) |
| C9 | 400 | textarea `py-2.5` | 10 | `py-2`. It keeps its 20 px line height for multi-line reading. The height of a resizable multi-line box is content-driven, so only its padding is checked. | 8 | minor (122 to 118 px) |
| C10 | 421 | file input `py-2.5` | 10 | `py-2 leading-6` (padding box = 32 px button + 16 = 48) | 8 | minor (about -4 px; QA measures) |
| C11 | 421 | `file:py-1.5` + 20 px line height (32) | 6 | `file:py-1 file:leading-6` (32) | 4 | none |
| C12 | 421 | `file:rounded-md` | 6 | `file:rounded` | 4 | minor |
| C13 | 428 | photo list `mt-1` (dead, reset wins) | 4 | removed | 0 | none |
| C14 | 432 | photo row `gap-3` | 12 | `gap-4` | 16 | minor |
| C15 | 432 | photo row `py-2` + 20 px line height (36) | 36 | `py-2 leading-6` (40) | 40 | minor (+4 px per row) |
| C16 | 454 | submit `py-3` (44) | 44 | `py-3 leading-6` | 48 | minor (+4 px) |
| C17 | 462, 470, 478, 486 | status messages `py-3` (x4) | 12 | `py-4` | 16 | minor (+8 px; content-driven boxes, so only padding is checked) |

`file:px-3` stays (compact-control padding, rule 3). "Remove" (`-m-1 p-1`, `text-xs`, 24 px) stays exactly as it is. `scroll-mb-1` stays (rule 2).

### `src/App.tsx` and `src/index.css`

No off-grid values. `--header-h` (113 / 121 / 0 px) = banner 48 or 56 + navbar 64 + 1 px hairline. No height in this spec changes, so **leave `--header-h` and the fixed banner and navbar heights alone**. The reset margin (24), the base line height (1.5 at 16 px = 24), the animation distances (16, 32) and the focus-scroll clearance (`--header-h + 8` in `Contact.tsx`) are on the grid.

### Counts

47 audit rows (instances are counted once per row):

| Impact | Rows | IDs |
|---|---|---|
| none | 12 | F6, N3, N9, H1, A1, P3, C1, C3, C6, C7, C11, C13 |
| minor | 34 | B1–B5, N1, N2, N4–N8, N10, H2–H4, A2–A4, P1, P2, P4, P5, C2, C4, C5, C8–C10, C12, C14–C17 |
| noticeable | 1 | P6 |

Request A adds 6 footer changes: F1–F3 and F5 (requested type sizes, noticeable by design), F4 (icon 16 to 20, minor) and F7 (2-column footer from 640 to 1023, noticeable, decision 1).

---

## 4. HOLD (not proposed)

| # | Item | Why held |
|---|---|---|
| H-1 | Move the global margin reset into `@layer base` | It would bring every dead margin utility to life and change heading and paragraph spacing in every section. That is a large layout shift. It is already a separate decision (Inconsistency 1). |
| H-2 | Line heights held to 8 instead of 4 | `text-sm` 20 to 24 everywhere, `text-lg` 28 to 32, `text-3xl` 36 to 40, `text-6xl` 60 to 64. Every heading and paragraph would grow, which is a large layout shift. |
| H-3 | Font sizes snapped to multiples of 8 or 4 | 14 px labels and buttons would become 12 or 16, and 18/30/36/60 headings would change. That is a type-scale change, and the type scale belongs to the brand. |
| H-4 | Hero drop-shadow `[8px_10px_6px]` tidied to 8/8/8 | Paint only, so it is exempt from the grid. Changing it would alter how the brand illustration looks. |
| H-5 | Focus ring or offset below 2 px, or "Remove" offset 0 changed to 2 | Owner guardrail, and the row has no room (DESIGN.md "Inline text action"). Kept as explicit exceptions. |
| H-6 | "Remove" target smaller than 24 px, or any primary button below 44 px | Owner guardrail. This spec only raises target sizes. |

---

## 5. Shared class patterns (new or changed)

These go into DESIGN.md "Components". Developers copy them exactly.

- **Pill:** `inline-block w-fit rounded-full border border-brand-black px-4 py-1 mb-2 text-sm leading-6 font-medium text-brand-black` (34 px with border, all four pills).
- **Primary CTA (link or button):** `rounded-lg bg-brand-green px-6 py-3 text-sm leading-6 font-semibold text-brand-black outline-brand-black transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2`. That is 48 px. Self-starting: prefix `self-start`. Full width: prefix `block w-full` and add `text-center` with no `px-6`. Submit: `px-8`, plus `scroll-mb-1 disabled:opacity-50`. The focus ring classes are added now because DESIGN.md says to add them "when they are next touched", and this spec touches every one.
- **Compact header CTA (navbar):** `rounded-lg bg-brand-green px-4 py-2 text-sm leading-6 font-semibold text-brand-black outline-brand-black transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2`, 40 px.
- **Form field:** `rounded-lg border border-gray-200 bg-brand-fff px-4 py-2 text-sm leading-6 text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2`. Textarea: the same without `leading-6`.

`leading-6` must take effect over the `text-*` line height. In Tailwind v4, `leading-*` sets `--tw-leading`, which `text-*` reads first, so it wins whatever the class order. QA checks the computed `line-height: 24px`.

---

## 6. Build batches

Build them in order, one PR each, QA between batches. Classes are given in full. Anything not listed stays as it is.

### Common acceptance (every batch)

Chromium, Firefox and WebKit at 320, 390, 640, 1024 and 1280 px wide (portrait height about 740 for phones, 800 for desktop).

1. **No horizontal scroll:** `document.documentElement.scrollWidth === document.documentElement.clientWidth` at every width, and at 1280 with 200% zoom.
2. **No breakage:** nothing in the batch's section wraps, clips or overlaps that did not before, and no single-line control wraps.
3. **axe `color-contrast`: 0 violations.**
4. **Header:** `<header>` measures 113 px below 640 and 121 px from 640, and `getComputedStyle(document.documentElement).getPropertyValue('--header-h')` matches.
5. **Anchors:** "Book a Rescue" in the banner, and the navbar links, land each section top at the header's bottom edge (113 / 121 px).
6. **Grid check:** for each changed element, computed `padding-*`, `gap`/`row-gap`/`column-gap`, `margin-*` and fixed `height`, measured without borders, are multiples of 8, or of 4 in the allowed cases listed for that batch. `margin-bottom: 24px` on `p`, `h*` and `ul` comes from the reset and is expected.
7. **Focus rings:** Tab through the batch's controls. Each shows a 2 px ring at a 2 px offset (0 for "Remove") in the documented colour, with nothing clipped.
8. **Reveal before measuring or running axe** (added 2026-12-29, Batch 3 QA round 1; applies to Batches 3, 4 and 5). `.reveal` sections start at `opacity: 0` and are revealed by an IntersectionObserver at 15% visibility. A single instant scroll to the bottom skips past them, so the observer never fires for the sections in between, and axe then skips or misreports their content. Method: load the page at the test width, start at `scrollY = 0`, and scroll down in steps of half the viewport height (`window.scrollBy({ top: innerHeight / 2, behavior: "instant" })`), waiting at least 100 ms after each step, until `scrollY + innerHeight >= document.documentElement.scrollHeight`. Then wait 400 ms (the 0.3 s reveal transition plus margin) and confirm that every `.reveal` element reports `getComputedStyle(el).opacity === "1"`. If any does not, repeat the steps and do not run checks until all of them do. Only then run axe and take measurements. Record the `.reveal` count and that all were at opacity 1. Under `prefers-reduced-motion: reduce` the same steps apply (the observer still has to fire).

### Batch 1: footer (`src/components/Footer.tsx`)

| Line | Change to |
|---|---|
| 15 | `grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3` |
| 17 | `flex flex-col items-center gap-6 sm:col-span-2 lg:col-span-1` |
| 25 | `max-w-xs text-center text-base text-balance text-gray-500` |
| 32, 58 | `text-sm font-semibold tracking-widest text-gray-900` |
| 62 | `flex flex-col gap-2` |
| 69, 79, 89 | `flex items-center gap-2 text-base text-gray-500 transition-colors hover:text-gray-900` |
| 71, 81, 91 | `<MdPhone size={20} className="shrink-0" aria-hidden="true" />` (and the same for `MdEmail`) |
| 100 | `text-center text-sm text-balance text-brand-grey` |

`overflow-x-clip` and its comment stay.

Batch 1 acceptance (plus the common checks):

1. Computed: tagline 16 px / 24 px; headings 14 px / 20 px, letter-spacing 1.4 px; contact links 16 px / 24 px with a 24 px link box; contact icons 20 x 20; list `row-gap: 8px`, so rows start 32 px apart; copyright 14 px / 20 px.
2. Layout: 1 column at 320 and 390; at 640 and 768, the brand column centred across the full width with Socials and Contact Us side by side below it; 3 columns at 1024 and 1280.
3. Tagline: centred under the logo, 3 lines or fewer at every width (expected: 2). Record the counts.
4. Email: "sales@thegaragerescue.com" fully visible at every width, with its right edge inside the content box (616 px at 640, 992 px at 1024). Nothing clipped by `overflow-x-clip`.
5. Copyright: 1 line from 390, and at 320 2 balanced lines ("© 2026 Garage Rescue." / "All rights reserved.").
6. On a real phone (iOS Safari and Android Chrome, portrait): the footer reads as above, links are tappable, and there is no sideways scroll.

### Batch 2: banner and navbar (`SpringBanner.tsx`, `Navbar.tsx`)

`SpringBanner.tsx`

| Line | Change to |
|---|---|
| 11 | `mx-auto flex h-12 max-w-7xl flex-nowrap items-center justify-center gap-x-4 whitespace-nowrap px-4 text-sm sm:h-14 sm:px-6 sm:text-base lg:px-8 lg:text-lg` |
| 18 | `inline-flex items-center gap-2 rounded-lg border-2 border-brand-green px-3 py-1 text-sm leading-6 font-semibold text-brand-green outline-brand-fff transition-[color,background-color,border-color] hover:bg-brand-green hover:text-brand-black focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-4 lg:text-base` |

`Navbar.tsx`

| Line | Change to |
|---|---|
| 27 | `group relative inline-flex items-center justify-center rounded-lg p-2 text-brand-grey outline-brand-black hover:bg-brand-black/5 hover:text-brand-black focus-visible:outline-2 focus-visible:outline-offset-2` |
| 50 | `flex items-center` |
| 55 | `rounded-lg px-4 py-2 text-sm leading-6 font-medium text-brand-grey transition-colors hover:text-brand-black` |
| 69 | `rounded-lg bg-brand-green px-4 py-2 text-sm leading-6 font-semibold text-brand-black outline-brand-black transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2` |
| 82 | `border-t border-brand-black/10 px-4 pb-4 pt-4` |
| 88 | `block rounded-lg px-2 py-2 text-base font-medium text-brand-grey transition-colors hover:text-brand-black` |
| 96 | `mt-2 block rounded-lg bg-brand-green px-4 py-3 text-center text-sm leading-6 font-semibold text-brand-black outline-brand-black focus-visible:outline-2 focus-visible:outline-offset-2` |

Batch 2 acceptance:

1. Banner: still 48 / 56 px. The CTA is 36 px tall including its 2 px border at 320, 640 and 1024, with `line-height: 24px`, `padding-block: 4px`, `padding-inline` 12 below 640 and 16 from 640. Gap to the arrow 8. No wrap at 320 (record the spare width), "Book now" with no arrow below 640.
2. Banner focus ring (white) fully visible inside the dark bar at 320 and 640.
3. Navbar: still 64 px plus a 1 px border. Desktop links 40 px tall with no gap between them. Desktop CTA 40 px. Menu button 40 x 40. At 640 the logo, links and CTA sit on one line with no overlap. Record the spare width.
4. Mobile menu (390): `padding-top: 16px`, links 40 px tall with no gaps, link text starting 24 px from the screen edge, CTA 48 px tall 8 px below the last link. The menu still overlays the page and the header stays 113 px.
5. Common checks 4 and 5 (header height, anchors) pass at every width.

### Batch 3: hero and About (`Hero.tsx`, `About.tsx`)

**Rev 3.1 (2026-12-29, branch `design/8pt-batch-3-hero-about`, base `9c2af6b`).** Re-checked from code only (no screenshot, not rendered) against `Hero.tsx` and `About.tsx` at `9c2af6b`, after the link focus rings spec, the footer contact hug spec, and Batches 1 and 2 merged. None of those touched these two files, so the grid strings below are unchanged from the original Batch 3 and match today's code line for line. One accessibility fix is added (3b). Line numbers are at `9c2af6b`. Removing the aria-label lines in 3b moves the CTA `className` lines up by one, so build by element, not by line number.

**Rev 3.2 (2026-12-29, after QA round 1).** Docs and acceptance only; **no code change**, and the developer's Batch 3 code stands as built. (1) The About pill wraps at 320 px. Accepted, acceptance 1 updated, reasoning in 3c. (2) The acceptance 8 movement estimate is corrected to QA's measurements. (3) Common check 8 is added (reveal in half-viewport steps before axe), and acceptance 6 uses it. (4) DESIGN.md Inconsistency 13 moved after 12, so Markdown numbering matches the cross-references, and the new Inconsistency 14 records the pill wrap.

#### 3a. Class strings

| File:line (element) | Today | Change to |
|---|---|---|
| Hero 12 (pill `<span>`), About 15 (pill `<span>`) | `inline-block w-fit rounded-full border border-brand-black px-4 py-1.5 mb-1.5 text-sm font-medium text-brand-black` | `inline-block w-fit rounded-full border border-brand-black px-4 py-1 mb-2 text-sm leading-6 font-medium text-brand-black` |
| Hero 21 (lead `<p>`) | `max-w-lg text-lg leading-relaxed text-brand-black` | `max-w-lg text-lg leading-7 text-brand-black` |
| About 26, 33 (two body `<p>`) | `text-lg leading-relaxed text-brand-grey` | `text-lg leading-7 text-brand-grey` |
| Hero 29, About 41 (CTA `<a href="#contact">`) | `self-start rounded-lg bg-brand-green px-6 py-3 text-sm font-semibold text-brand-black transition-opacity hover:opacity-90` | `self-start rounded-lg bg-brand-green px-6 py-3 text-sm leading-6 font-semibold text-brand-black outline-brand-black transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2` |

Guardrails, checked:

- **Focus ring:** 2 px, `outline-brand-black` set at rest, `focus-visible:outline-2 focus-visible:outline-offset-2`. No `outline-none` or `outline-hidden`. 16.30:1 on the white page in the offset gap, 7.98:1 next to the green fill.
- **Transition:** the CTAs keep `transition-opacity`. Their hover changes only opacity, never colour, so there are no colour properties to list. `transition-opacity` compiles to `transition-property: opacity`, which never includes `outline-color` (DESIGN.md "Motion" allows it on ringed controls). `transition-colors` is not used. If a colour hover is ever added to these CTAs, it must be `transition-[color,background-color,border-color]`, never `transition-colors`.
- **48 px CTAs:** `py-3 leading-6` gives 12 + 24 + 12. No border.
- **No brand change:** no colour, font, logo or illustration change. `drop-shadow-[8px_10px_6px_…]` stays (HOLD 4).
- **No large layout shift:** each change is 4 px or less per element box (H1 to H4, A1 to A4 in section 3), except the lead paragraphs, which lose 1.25 px per line (up to about 11 px per About paragraph at 320). Cumulative movement is in acceptance 8. Removing an aria-label (3b) changes nothing visible.
- **Ring room:** neither CTA sits inside an `overflow` clip (Hero section and About's `.reveal` grid have none; the stat cards' `overflow-hidden` is on the cards, not the CTA column), and each CTA has at least the `gap-6` (24 px) above it and the section's `py-16` (64 px) below, so the 4 px ring is never clipped and never touches a neighbour.

#### 3b. Accessible name fix (WCAG 2.5.3 Label in Name)

What the code says, checked against QA's axe report (`label-content-name-mismatch` on `a[aria-label="Book a garage rescue"]`):

| Element | Visible text | `aria-label` today | Visible text in the name? |
|---|---|---|---|
| Hero CTA, `Hero.tsx` line 28 | "Book a Rescue" | "Book a Rescue" | Yes, identical. Redundant (Inconsistency 7), not a failure. |
| About CTA, `About.tsx` line 40 | "Book a Rescue" | "Book a garage rescue" | **No.** "Book a Rescue" is not a substring of "Book a garage rescue". **Real failure.** |

So the failure is real and not a scroll-timing artefact, but it is on the **About** CTA, not the hero. The selector QA reported is About's label. The hero has only "Book a Rescue". A likely reason for the mix-up is that both links go to `#contact` and About sits directly under the hero. A possible reason a later run did not show it: About's CTA is inside `.reveal` (`opacity: 0` until scrolled into view), and axe can skip text it treats as not visible. (Corrected in Rev 4.1: an earlier version of this paragraph said `label-content-name-mismatch` is experimental and off by default. In axe 4.14.1, the version QA runs, it is in the default rule set, so a default run does report it.)

Fix: **remove the `aria-label` attribute from both CTAs.** The visible text "Book a Rescue" becomes the accessible name. That is the option that cannot drift again, and it follows Inconsistency 7 (no redundant labels). Prefixing it ("Book a Rescue, garage cleanout") was rejected: it adds nothing a speech-input or screen-reader user needs, because the link's destination, the contact section heading "Book Your Rescue", already gives the context.

- `Hero.tsx`: delete line 28, `aria-label="Book a Rescue"`.
- `About.tsx`: delete line 40, `aria-label="Book a garage rescue"`.
- Visible text stays exactly "Book a Rescue" on both, matching the navbar, mobile menu and banner CTAs. Two links with the same name and the same destination are correct (2.4.4).

Other `aria-label`s in these two files, checked:

- `About.tsx` line 48, `aria-label="Key stats"` on the stat grid `<div>`: not a control and has no visible label, so 2.5.3 does not apply. It is a name on a `<div>` with no role, which ARIA 1.2 prohibits, so screen readers may ignore it. **Out of scope for this batch** (it is not a grid or visual change). Recorded as DESIGN.md Inconsistency 13.
- Both `<section>`s use `aria-labelledby` pointing at their visible heading. Correct, no change.
- The hero `<img>` uses `alt`, not `aria-label`. No change.

Pricing: the "Book {Package}" buttons have `aria-label="Book the {Package} package"`, so their visible text is not in their name either (the word "the" breaks the substring). Specified in **Batch 4, 4b** (DESIGN.md Inconsistency 7).

#### 3c. About pill at 320 px (Rev 3.2): accept the wrap

QA measured "Professional cleaning & organization" at 272.36 px (238.36 text + 32 padding + 2 border) in a 272 px column (320 - 2 x 24). It wraps at 320 only and has done so since before this batch (54 px in the base build, 58 px now because the line box went from 20 to 24). Options checked:

| Option | Result | Verdict |
|---|---|---|
| `max-w-full` | No effect. `w-fit` is already `min(max-content, column width)`, so the box is already 272 px and the text still needs 238.36 of 238. | Rejected (no-op) |
| `text-balance` | Moves the break to "Professional cleaning" / "& organization". Still 2 lines and 58 px. The `w-fit` box stays 272 wide, because balancing does not shrink a fit-content box, so the empty space on the right grows. | Rejected (no gain, worse fill) |
| `whitespace-nowrap` | 1 line, about 0.36 px into the section's 24 px gutter. But it cannot reflow: with text-spacing overrides (WCAG 1.4.12) or 200% text zoom it overflows the column and can cause horizontal scroll (1.4.10). It also differs from the other three pills. | Rejected |
| `px-3` or `text-xs` at base, or tighter tracking | Fits, but makes this one pill differ from the rest. `px-3` (12 px) is allowed only inside controls, `text-xs` changes the type role, and tracking is a brand change. | Rejected |
| Accept the wrap | 2 lines of 24 px, a 56 px padding box (on the grid), the same classes as every pill, readable, no overflow. | **Chosen** |

The real fix is shorter copy, which is the owner's call (section 8 item 5). No copy change is made in this batch.

#### Batch 3 acceptance (plus the common checks)

1. **Pills:** `line-height: 24px`, `padding-block: 4px`, `margin-bottom: 8px`. Pill bottom to heading top 32 px (24 gap + 8). Height: 34 px (32 plus border, 1 line) at every width, **except the About pill at 320 px**, which wraps to 2 lines and is 58 px (56 padding box plus border, on the grid). That wrap is pre-existing (54 px in the base build) and accepted (Rev 3.2, DESIGN.md Inconsistency 14). The text needs 272.36 px and the column is 272. At 320 confirm: exactly 2 lines, 58 px, the box no wider than the 272 px column, no horizontal scroll. At 390 and up the About pill is 1 line, 34 px. The Hero pill is 1 line, 34 px, at every width.
2. **Lead paragraphs:** `line-height: 28px` (Hero lead and both About paragraphs).
3. **CTAs:** both 48 px tall, `line-height: 24px`, `padding-block: 12px`. Visible text "Book a Rescue" on one line at 320 px.
4. **Focus rings:** Tab to each CTA in Chromium, Firefox and WebKit at 320, 390, 1024 and 1280. `getComputedStyle(el)` gives `outlineStyle: "solid"`, `outlineWidth: "2px"`, `outlineOffset: "2px"`, `outlineColor: "rgb(35, 31, 32)"`. At rest (blurred) `outlineStyle` is `"none"` and `outlineColor` still reads `rgb(35, 31, 32)`. `transitionProperty` is `"opacity"` (never `outline`, `outline-color` or `all`). Click or tap each CTA: no ring (`:focus-visible` false). Screenshot: all four sides of the ring visible, with the 8 px corner radius (10 px outer). Under hover plus focus the ring dims with the button (accepted, DESIGN.md "Primary button / CTA").
5. **Accessible names:** neither CTA has an `aria-label` attribute. The accessibility tree (Chromium DevTools or Firefox Accessibility Inspector) shows each link's name as exactly "Book a Rescue".
6. **axe `label-content-name-mismatch`: 0 for Hero and About.** (Wording corrected in Rev 4.1: in axe 4.14.1, the version QA runs, this rule is part of the default rule set, so a default `axe.run(document)` already includes it and no `enabled: true` option is needed. If a different axe version is used, check the rule appears in the results' `passes`, `violations`, `incomplete` or `inapplicable` lists; if it does not, enable it explicitly with `rules: { "label-content-name-mismatch": { enabled: true } }`.) Reveal every section first with common check 8 (half-viewport steps, every `.reveal` at opacity 1), then run on `#hero` and `#about`. Record the axe version. 0 violations and 0 incomplete for this rule in both sections. A full-page run may still report the Pricing "Book {Package}" buttons until Batch 4 ships; that is expected for Batch 3 only and is not a Batch 3 failure. Also run the default rule set on `#hero` and `#about`: 0 violations.
7. **Anchor landing for the CTAs:** at 390x740 and 1280x800, in both `prefers-reduced-motion` settings, click the hero CTA from the top of the page, then the About CTA from About. After the scroll settles, the `#contact` section's top is within 2 px of the header bottom (113 px below 640, 121 px from 640), the URL hash is `#contact`, and nothing in the section is hidden under the header. Repeat with Enter on the keyboard-focused CTA.
8. **Layout:** Hero content still vertically centred within `min-h-[90vh]`, the illustration unchanged in size and position. About's stat grid unchanged in size. Expected movement (updated Rev 3.2 from QA round 1 measurements): `leading-7` takes 1.25 px off each line of every lead paragraph, which is up to about 11 px per About paragraph at 320 (fewer lines, so less, at wider widths) and about 1.25 px per line on the Hero lead. Net of the pill's `mb-2` (+2 px), the About CTA's top moves up by up to about 14 px cumulatively at 320 (QA round 1 measurement). All of this is accepted. Pass if no single element's own box changes by more than 4 px (other than the paragraph heights above), the About CTA's shift is about 14 px or less at 320, and it is no larger at any wider width. Record the About CTA's top before and after at 320, 390 and 1280. When About is stacked (below 1024), the stat grid moves by the CTA's shift less the CTA's own +4 px height; that is expected.

### Batch 4: Pricing (`Pricing.tsx`)

**Rev 4.1 (2026-12-29, branch `design/8pt-batch-4-pricing`, base `45d7c1a`).** Re-checked from code only (no screenshot, not rendered) against `src/components/Pricing.tsx` at `45d7c1a`. No earlier batch or spec touched this file, so the line numbers in section 3 (P1 to P6) still match. Every "Today" string below is copied from the file. Added: the accessible-name fix (4b), and a structural fix so the sticky card header can never cover the Book button or its ring (4c). Line numbers are at `45d7c1a`. 4b removes one line and 4c adds wrapper lines, so **build by element, not by line number**.

**Rev 4.2 (2026-12-29, after QA round 1; judged from code and QA's WebKit screenshot `webkit-1280-name-shift-tab-gold.png`).** QA found 4a to 4c built as specified and one failure, acceptance 3 in WebKit at 1024 and 1280. Changes:

- **4d (new):** `scroll-mt-1 scroll-mb-1` on the Book button. This is the only code change in Rev 4.2.
- **Corrected base values:** the base Book button was 44 px, not 40, and it renders 16 px text, not 14. The unlayered `input, button, textarea, select { font: inherit }` reset in `src/index.css` (lines 82 to 88) beats `text-sm`, `leading-6` and `font-semibold` on every `<button>`, `<input>`, `<select>` and `<textarea>`. So the button gets +4 px, not +8, and Bronze changes by +2 px, not +6. Recorded as DESIGN.md Inconsistency 16 and not fixed in this batch (see 4e).
- **Corrected movement:** with `px-4`, the includes text is 8 px wider, so some items wrap to one line fewer. Acceptance 4 now has a rule for this.
- **axe:** `aria-prohibited-attr` on the two role-less `<div>`s shows up as **incomplete**, not as a violation, in axe 4.14.1 (QA round 1). Acceptance 10 is updated.

#### 4a. Class strings

| File:line (element) | Today | Change to |
|---|---|---|
| 147 (sticky card header `<div>`, template literal) | `` `sticky top-[var(--header-h)] z-10 rounded-t-xl border-b-6 border-transparent bg-brand-fff/80 backdrop-blur-md px-6 pt-6 pb-2 ${ animate ? "transition-[border-color,box-shadow] duration-200" : "" } ${stuck ? "shadow-sm" : ""}` `` | The same template literal with `border-b-6` replaced by `border-b-4`. Nothing else changes: the `animate` and `stuck` expressions, the inline `borderBottomColor` style, and `transition-[border-color,box-shadow] duration-200` stay exactly as they are. |
| 190 (includes `<li>`) | `flex items-start px-5 gap-2 text-sm text-brand-grey` | `flex items-start gap-2 px-4 text-sm text-brand-grey` |
| 221 ("Book {pkg}" `<button>`) | `block w-full rounded-lg bg-brand-green py-2.5 text-center text-sm font-semibold text-brand-black transition-opacity hover:opacity-90` | `block w-full rounded-lg bg-brand-green py-3 text-center text-sm leading-6 font-semibold text-brand-black outline-brand-black scroll-mt-1 scroll-mb-1 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2` (Rev 4.2 adds `scroll-mt-1 scroll-mb-1`; see 4d) |
| 256 (pill `<span>`) | `inline-block w-fit rounded-full border border-brand-black px-4 py-2 mb-1.5 text-sm font-medium text-brand-black` | `inline-block w-fit rounded-full border border-brand-black px-4 py-1 mb-2 text-sm leading-6 font-medium text-brand-black` (identical to the Hero, About and Contact pills) |
| 265 (lead `<p>`) | `mt-3 max-w-2xl text-lg text-brand-grey` | `mt-4 max-w-2xl text-lg text-brand-grey` (dead class, the reset's 24 px margin still wins; no `leading-*` change, this paragraph never had `leading-relaxed`) |

Unchanged and checked: article line 139 (`flex flex-col gap-4 rounded-xl border border-gray-200 border-t-4 bg-brand-fff  shadow-xl`, the double space is harmless and left alone), price table `mx-6 rounded-lg bg-brand-fff p-8 text-sm`, caption `mb-2` (dead), `gap-1` price rows, `mx-6 flex flex-col gap-2` includes list, `mt-0.5 size-4` check icon, button wrapper `mt-auto px-6 pb-6`, h2 `mt-4` (dead), grid `reveal mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3`.

Guardrails, checked:

- **Focus ring:** 2 px, `outline-brand-black` set at rest, `focus-visible:outline-2 focus-visible:outline-offset-2`. No `outline-none` or `outline-hidden`. The offset gap shows the card's `brand-fff` (16.30:1); next to the green fill 7.98:1.
- **Transition:** the button keeps `transition-opacity` (hover changes only opacity; compiles to `transition-property: opacity`, never `outline-color`). No `transition-colors` anywhere in the file. The sticky header's `transition-[border-color,box-shadow]` is on a non-focusable `<div>` and stays.
- **48 px:** 12 + 24 + 12, no border. (Corrected Rev 4.2.) While the `font: inherit` reset is unlayered, the 24 px line comes from the inherited 16 px x 1.5, and `leading-6`, `text-sm` and `font-semibold` have no effect on this `<button>` (Inconsistency 16). They stay in the string because they are the system's button label classes, and the height is still 24 px once the reset is layered. P6 is +4 px per card (base 44), not +8.
- **No brand change:** package colours (`#D0A234`, `#BCC6CC`, `#EFBF04`), fonts, copy and logo untouched.
- **No large layout shift (corrected Rev 4.2):** per card, +4 (button) and -2 (header border), so +2. Then -20 for each includes item that now wraps to one line fewer, because `px-4` gives the text 8 px more width (P5). At section level, once: +2 and -4 (pill margin and height). Includes text moves 4 px left. Nothing at rest moves because of 4c or 4d (scroll margins do not affect layout).
- **`flushSync` (PR #8) stays.** The observer effect (lines 72 to 133) is not edited. 4c moves the sentinel into a wrapper that also has `gap-4`, so `sentinel.parentElement.rowGap` still reads 16 px and `pinLine` is unchanged.
- **Ring clipping by the card: none.** No ancestor of the button sets `overflow` (article, `.reveal` grid, section, `main` all have none; `.reveal`'s `transform` does not clip). The button is inset 24 px from the article's left, right and bottom edges (`px-6 pb-6`), and the 12 px corner radius only curves the first 12 px, so the 4 px ring box (2 offset + 2 width) is 20 px clear of the border on three sides and has the 16 px flex gap above it.
- **Ring clipping by the sticky header: yes, today. Fixed in 4c.** See below.

#### 4b. Accessible name fix (WCAG 2.5.3 Label in Name, Inconsistency 7)

| Element | Visible text | `aria-label` today | Visible text in the name? |
|---|---|---|---|
| Book button, line 204, x3 | "Book Bronze", "Book Silver", "Book Gold" (`Book {pkg}`, line 223) | "Book the Bronze package" (and Silver, Gold) | **No.** "Book Bronze" is not a substring of "Book the Bronze package". Fails. |

The visible text is **not** the same on the three buttons: it already contains the package name. So the visible text alone keeps them distinguishable in a screen reader's buttons list ("Book Bronze", "Book Silver", "Book Gold"), and each button also sits inside an `<article aria-label="{pkg} package">`.

Fix: **delete line 204, `aria-label={`Book the ${pkg} package`}`.** The accessible name becomes exactly the visible text. No `aria-describedby` is added: it would only repeat the package name already in the name. A prefixed label such as "Book Bronze package" was rejected for the same reason as in 3b: it adds nothing, and any future copy change would have to be made in two places. Visible copy is unchanged.

Other `aria-label`s in the file, checked: `<article aria-label="{pkg} package">` (article allows a name, no visible label to match) and `<ul aria-label="What's included in {pkg}">` (list allows a name). Neither is a control, so 2.5.3 does not apply. No change.

#### 4c. Keep the sticky header off the Book button (WCAG 2.4.11 Focus Not Obscured)

Problem, from code: the card header is `sticky z-10` and its containing block is the `<article>`. When the end of a card scrolls up past the pinned line, the header is pushed up only as far as the article's bottom edge, so in the last stretch it sits **on top of** the Book button (z-10, 80% white with blur) and hides it and its ring. On Shift+Tab into a card whose button is above the viewport (Silver to Bronze when stacked; the first Contact field back to Gold at `lg`) the browser scrolls the button to `scroll-padding-top`, which is exactly where the card's own pinned header sits, so the focused button lands under the header. This exists today. It matters now because the button gets a ring and must meet 2.4.11.

Fix: end the header's containing block above the button. Wrap the sentinel, sticky header, price table and includes list in one new `<div>`; leave the button wrapper as the article's second child.

```tsx
<article ...unchanged...>
  <div className="flex flex-1 flex-col gap-4">
    {/* sentinel, sticky header, pricing table, includes: unchanged */}
  </div>
  <div className="mt-auto px-6 pb-6">{/* Book button */}</div>
</article>
```

- Layout at rest is identical: the article's `gap-4` now sits between the wrapper and the button wrapper, which is the same 16 px as between the includes list and the button wrapper today. `flex-1` lets the wrapper fill stretched `lg` cards, so the button stays at the card bottom (`mt-auto` stays, now redundant but harmless).
- The header can now travel only to the wrapper's bottom, which is 16 px above the button. The ring (4 px outside the button) keeps 12 px of clearance from the header in every scroll position.
- Visible effect: at the end of each card the pinned header is pushed away 88 px earlier (16 gap + 48 button + 24 bottom padding), so the button scrolls up uncovered instead of being covered. Minor, scroll-only.
- Why a wrapper and not `scroll-mt-*` or JS: `scroll-margin` only helps when the browser decides to scroll, and browsers do not scroll an already visible element on focus. A `focusin` correction like the contact form's would work but adds code for one button. The wrapper removes the overlap in every engine with no script.
- New rule recorded in DESIGN.md "Layering and scroll": an in-card sticky header's containing block ends above the card's controls.

Accepted edge case (not fixed): if the visitor scrolls the page by hand so a Book button is partly under the **site** header and then Shift+Tabs to it, the browser will not scroll it (it is partly visible). This is the same native behaviour the contact form corrects with JS; for one button per card it is accepted and recorded in DESIGN.md Inconsistency 15.

#### 4d. Keep the ring below the site header in WebKit (Rev 4.2, WCAG 2.4.11)

QA round 1 finding (WebKit at 1024 and 1280, screenshot `webkit-1280-name-shift-tab-gold.png`): you focus Name, which scrolls Gold's button above the viewport, and press Shift+Tab. WebKit then scrolls the button's **border box** exactly to the `scroll-padding-top` line (121) and ignores the outline. The button top is at 121 and the ring top at 117, so the top 4 px of the ring are under the site header (`z-50`). Chromium and Firefox centre the button and pass. Below `lg`, WebKit passes. 4c is not involved: the card's own header is already pushed away.

Fix: add **`scroll-mt-1 scroll-mb-1`** (`scroll-margin-top: 4px; scroll-margin-bottom: 4px`) to the Book button. That is 2 px of ring plus 2 px of offset on each side, the same allowance the form fields and footer links already use.

- **Top (`scroll-mt-1`):** WebKit aligns the button top to 121 + 4 = 125, so the ring top lands at 121, exactly on the header's bottom edge, with no overlap. Below the header the card header is already gone: the content wrapper ends 16 px above the button, at 109 or higher.
- **Bottom (`scroll-mb-1`), for forward Tab:** when Tab brings a button up from below the fold (from the About CTA to Bronze, or from Silver to Gold when the cards are stacked), WebKit aligns the border box bottom to the viewport bottom, so the bottom 4 px of the ring are cut off. The viewport edge is not author content, so this is not a 2.4.11 failure, but the system already prevents it on every field and on the submit button (DESIGN.md "Primary button / CTA"). Same treatment here.
- **Both, not one:** Chromium and Firefox centre the element in its scroll-margin box. Equal top and bottom margins keep their result exactly where it is today. A top margin alone would move it 2 px.
- **Book click is not affected:** the click handler calls `scrollIntoView` on `#contact`, so only `#contact`'s position and `html`'s `scroll-padding-top` take part. The button's own scroll margin applies only when the button is the scroll target (a focus scroll or `scrollIntoView` on the button). The contact form's `focusin` correction reads `scroll-margin-bottom` only for controls inside the form, and the Book button is not in the form.
- **Grid:** 4 px is allowed as the focus-ring scroll allowance (rule 2, extended in Rev 4.2 to name `scroll-mt-1`). Scroll margins do not change layout.
- **Why not 8 px (`scroll-mt-2`):** the form uses `--header-h + 8` because its labels must show above the field. The button has no label above it, so 4 px is enough to clear the ring, and it keeps the one ring allowance used across the site.
- **Not changed:** the 4c wrapper stays. `scroll-margin` alone cannot keep the card header off a button that is already visible, as 4c explains.

Final Book button class string:

`block w-full rounded-lg bg-brand-green py-3 text-center text-sm leading-6 font-semibold text-brand-black outline-brand-black scroll-mt-1 scroll-mb-1 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2`

Related, not in this batch: the Hero and About CTAs (Batch 3, merged) have no scroll margin. In WebKit, Shift+Tab from Bronze back to the About CTA could show the same 4 px overlap. I have not confirmed this. QA, please check it once at 1280 in WebKit. If it fails, add `scroll-mt-1 scroll-mb-1` to both CTAs as a follow-up.

#### 4e. Button text size: 16 px against 14 px (Rev 4.2, recorded, not fixed)

The Book buttons render "Book Bronze" at 16 px with a 24 px line. The Hero, About and navbar CTAs are `<a>` elements, so they render at 14 px as written. The cause is the unlayered `font: inherit` reset (DESIGN.md Inconsistency 16). Per code, the same reset also overrides `font-semibold`, so the Book buttons and the submit button may render at weight 400 rather than 600. QA, please record the computed `fontWeight`. This batch does not fix it, because the fix is a visible type change. Recommendation and options are in Inconsistency 16 and section 8 item 6.

#### Batch 4 acceptance (plus the common checks; run common check 8 before every measurement and axe run)

1. **Book buttons:** each 48 px tall (`getBoundingClientRect().height === 48`), `line-height: 24px`, `padding-block: 12px`, `scroll-margin-top: 4px`, `scroll-margin-bottom: 4px`, width equal to the article's inner width minus 48 px. Text "Book Bronze" / "Book Silver" / "Book Gold" on one line at 320. `font-size: 16px` is expected (Inconsistency 16, not a failure). Record `fontWeight`.
2. **Focus rings:** Tab to each Book button in Chromium, Firefox and WebKit at 320, 390, 1024 and 1280. Focused: `outlineStyle: "solid"`, `outlineWidth: "2px"`, `outlineOffset: "2px"`, `outlineColor: "rgb(35, 31, 32)"`. Blurred: `outlineStyle: "none"`, `outlineColor` still `rgb(35, 31, 32)`. `transitionProperty` is `"opacity"`. Clicking or tapping shows no ring. Screenshot: all four sides visible with the 8 px corner (10 px outer), nothing over it.
3. **Ring not obscured (4c):** at 390x740 focus Silver's button, then Shift+Tab to Bronze's; at 1280x800 focus the first Contact field (Name), then Shift+Tab to Gold's button. After the scroll settles, the button's ring box (`rect` grown by 4 px) does not intersect the card's sticky header rect or the site header (`top >= --header-h`). Also scroll each card slowly past the pinned line: the header is pushed up before it reaches the button, and its bottom never comes within 12 px of the ring. **Rev 4.2, all three engines:** run the 1280x800 case at 1024x800 as well. In WebKit, the button top settles at `--header-h + 4` (125, ±1) and the ring top at 121 or lower on screen, never above it. In Chromium and Firefox the button lands where it did in round 1, within 1 px. **Forward Tab:** at 1280x800, from the About CTA to Bronze, and at 390x740, from Silver to Gold. After the scroll settles, the ring's bottom edge (`rect.bottom + 4`) is at or above `innerHeight`, in all three engines.
4. **Card geometry:** new wrapper `row-gap: 16px`, and the wrapper's bottom is exactly 16 px above the button's top. Below `lg` the includes `<ul>` border box ends 40 px above the button (its 24 px reset margin plus the 16 px gap, the same as today); at `lg` it is 40 px or more, because stretched cards add the extra space above the button. Card heights at `lg` are equal across the row, buttons aligned at the same y. Article `border-top-width: 4px`, radius 12. At rest, every element except the button, the header (-2 px) and the includes text (4 px left) is in the same place as on `45d7c1a`. **Movement (corrected Rev 4.2):** each card's height changes by +2 - 20n px. That is +4 for the button (base 44, not 40), -2 for the header, and -20 for each of the n includes items that wrap to one line fewer with the 8 px of extra width from `px-4`. Measured in round 1: Bronze +2 (n = 0), Silver -18 at 320 (n = 1), `lg` row -18 at 1024. The sections below Pricing move up 16 to 24 px. This is accepted, because the cards get shorter and nothing breaks. **Pass if** every card's change equals +2 - 20n for a whole n of 0 or more (±1 px rounding), no includes item gains a line, the `lg` cards stay equal in height with the buttons aligned, and nothing overlaps or clips. Record each card's height before and after at 320, 390, 1024 and 1280, with n per card.
5. **Sticky header:** `border-bottom-width: 4px` at rest (`border-bottom-color` transparent) and stuck (package colour). Its height is the same in both states. Pins at `--header-h` (113 / 121) and becomes stuck only when its sentinel is above that line, never for a card below the fold. Reload mid-Pricing (Firefox scroll restore): the correct state shows with no fade on the first frame (the `flushSync` behaviour from PR #8). Re-run the banner spec Rev 2.1 check: from 1500 px scroll at 620 to 639 px wide, jump to `#contact` and it lands at 113 px.
6. **Includes list:** `padding-inline: 16px`; each `CheckIcon` centred on the first 20 px line (icon top 2 px below the line top).
7. **Pricing pill:** 34 px, `line-height: 24px`, `padding-block: 4px`, `margin-bottom: 8px`, one line at every width, the same box as the Hero pill.
8. **Lead paragraph:** `margin-top` reads `0px` (reset wins; `mt-4` is dead), `margin-bottom: 24px`. No visible change.
9. **Accessible names:** no Book button has an `aria-label` attribute. The accessibility tree shows the names exactly "Book Bronze", "Book Silver", "Book Gold".
10. **axe, full page: 0 violations.** With Batches 1 to 4 built, a default `axe.run(document)` (axe 4.14.1, which includes `label-content-name-mismatch` by default) after common check 8 reports 0 violations of any rule on the whole page, at 390 and 1280, in Chromium. Record the axe version, the `.reveal` count and the full `incomplete` list (incomplete items are reviewed by hand, not counted as failures). One known item outside Pricing: DESIGN.md Inconsistency 13 (`aria-label` on role-less `<div>`s in About, "Key stats", and in Footer, "Social media links"). **Confirmed in QA round 1 (Rev 4.2):** axe 4.14.1 lists `aria-prohibited-attr` for both under **incomplete**, not violations. Expected: exactly those two `aria-prohibited-attr` incomplete nodes. It is pre-existing and not a Batch 4 failure. If a later axe version reports them as violations, it is still not a Batch 4 failure, provided `#pricing` alone has 0 violations. The fix (`role="group"` on both `<div>`s) is a separate change.
11. **Book click, unchanged:** at 390x740 and 1280x800, both reduced-motion settings, by mouse and by Enter and Space on the focused button: (a) the contact form's Package select shows the clicked package; (b) the page scrolls to `#contact` (smooth, or instant under reduce) and the section top settles within 2 px of the header bottom (113 / 121), with nothing in it under the header; (c) one `package_select` analytics event with the package name, and the size only if the Garage size select already has a value; (d) focus stays on the Book button (unchanged, see DESIGN.md Inconsistency 15). Repeat with a different package after the first, and confirm the select updates. Rev 4.2: re-run (b) in WebKit at 1280x800 with 4d built. The `#contact` landing must be the same as in round 1 (the button's scroll margin plays no part in it).
12. **Common check 8 (stepped scroll):** record the `.reveal` count and that all were at opacity 1 before checks 1 to 11.

### Batch 5: contact form (`Contact.tsx`)

**Hold: re-check before building (Rev 4.2).** The unlayered `font: inherit` reset (DESIGN.md Inconsistency 16) also applies to every `<input>`, `<select>`, `<textarea>` and `<button>` in the form. So several Batch 5 values below assumed `text-sm` metrics that the browser does not use. Per code:

- Fields inherit 16 px / 24 px from the section, not 14 / 20. Today a text field is 44 + 2 = 46 px, not 42. After `py-2` it is 40 + 2 = 42, so 4 px shorter, not "the same as today".
- The textarea line height is 24 px, not 20. At `rows=5` it is 5 x 24 + 16 + 2 = 138 px after `py-2`, not 118.
- "Remove" inherits the photo row's 14 px and line height. Today that is a 20 px line (28 px target, not 24). After the row gets `leading-6` it is 24 px (32 px target), and the ring at offset 0 then clears the row border by about 2 px, not 6. `text-xs` and `font-medium` have no effect on it.
- iOS Safari probably does **not** zoom on these fields today, because they render at 16 px. Decision 3 and Inconsistency 10 rest on the 14 px assumption.

Batch 5 gets a Rev 5.1 that re-derives these values from the computed styles, after the owner decides section 8 item 6. Do not build Batch 5 from this table as written.

| Line(s) | Change to |
|---|---|
| 211 | the pill string from Batch 3 |
| 220 | `mt-4 text-lg leading-7 text-brand-grey` |
| 240, 258, 279, 300, 342, 385, 405 | `flex flex-col gap-2` |
| 255, 273, 294 | `rounded-lg border border-gray-200 bg-brand-fff px-4 py-2 text-sm leading-6 text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2` |
| 315, 355 | `w-full appearance-none rounded-lg border border-gray-200 bg-brand-fff px-4 py-2 pr-10 text-sm leading-6 text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2` |
| 325, 365 | `pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-brand-grey` |
| 400 | `rounded-lg border border-gray-200 bg-brand-fff px-4 py-2 text-sm text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2` |
| 421 | `rounded-lg border border-gray-200 bg-brand-fff px-4 py-2 text-sm leading-6 text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 file:mr-4 file:rounded file:border-0 file:bg-brand-green file:px-3 file:py-1 file:text-sm file:leading-6 file:font-semibold file:text-brand-black` |
| 428 | `flex flex-col gap-2` |
| 432 | `flex items-center justify-between gap-4 rounded-lg border border-gray-200 px-4 py-2 text-sm leading-6 text-brand-black` |
| 454 | `self-start rounded-lg bg-brand-green px-8 py-3 text-sm leading-6 font-semibold text-brand-black outline-brand-black scroll-mb-1 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50` |
| 462, 470, 478, 486 | `rounded-lg px-6 py-4 text-sm` followed by the existing colour classes |

Batch 5 acceptance:

1. Label to control gap 8 px. Text inputs and selects 42 px including the border (40 padding box), `line-height: 24px`. Textarea 118 px including the border at `rows=5`, `line-height: 20px`. File input padding box 48 (±1) with a 32 px file button. Record the actual value in each engine.
2. Select chevrons: drawn chevron's right end 16 px from the field's right border. Placeholder and value text never runs under it.
3. Photo rows (add 1 to 3 photos): 40 px padding box, gap 16. "Remove" still 24 px tall with `line-height: 16px` (it must not pick up the row's `leading-6`), and its offset-0 ring clears the row border by 6 px.
4. Submit 48 px; status messages `padding-block: 16px` (trigger the validation error to check).
5. **Item 3 focus scroll:** re-run every acceptance check in `design/specs/2026-12-29-small-follow-ups.md` item 3 (including 1a and 6) and item 4.3 check 5, at 390x740 and 1280x800, Tab and Shift+Tab, with both reduced-motion settings. Every label top must be at least `--header-h + 8` after the scroll settles, and every control's bottom edge plus its 4 px `scroll-margin-bottom` must be inside the viewport.
6. Focus rings on every field and the submit button: 2 px black at a 2 px offset, not clipped.
7. iOS Safari on a real phone: note whether focusing a field zooms the page (expected yes, it does today; see decision 3). This batch must not make it worse.

---

## 7. DESIGN.md changes made with this spec

- New section "8-point grid" with the full rules.
- Typography: lead paragraph `leading-7`, button and pill labels `leading-6`, footer roles updated.
- Components: primary button, navbar CTA, outline button, icon button, pill, card (stuck border 4 px), form field, status messages and footer updated to the new classes, each marked "specified 2026-12-29, Batch N".
- Layout: footer grid from `sm` and `lg`.
- Inconsistencies: Pricing pill variant marked resolved by Batch 4; new item 10 (14 px form fields zoom on iOS).
- Batch 3 Rev 3.1 and 3.2: Inconsistency 7 updated (Label in Name), new item 13 (`aria-label` on role-less `<div>`s, placed after 12 so the list numbers match), new item 14 (About pill wraps at 320). "Pill / eyebrow" gains a wrapping rule.
- Batch 4 Rev 4.1: Inconsistency 7 Pricing entry marked as specified (remove the label); "Primary button / CTA" label note updated; "Card" gains the content-wrapper structure; "Layering and scroll" gains the rule that an in-card sticky header's containing block ends above the card's controls; new Inconsistency 15 (focus stays on the Book button after it scrolls to the form, and the partly-under-site-header Shift+Tab edge case).
- Batch 4 Rev 4.2: 8-point grid "Where 4 px is allowed" names `scroll-mt-1` next to `scroll-mb-1`. "Primary button / CTA" gets the Pricing class string with `scroll-mt-1 scroll-mb-1` and the corrected base height (44 px, not 40). New Inconsistency 16 (`font: inherit` reset beats type utilities on form controls and buttons). Inconsistency 10 is marked as probably wrong. Inconsistency 13 notes that axe reports it as incomplete. "Control heights" and "Inline text action" point to Inconsistency 16.

---

## 8. Decisions for the owner

1. **Footer layout from 640 to 1023 px.** 16 px footer text does not fit 3 columns at 640 (the email would be cut off). Recommended: brand on top, Socials and Contact Us side by side below it, 3 columns from 1024 (Batch 1 builds this). The alternative is to keep 3 columns there and keep that range at 14 px.
2. **Navbar "Book a Rescue" size.** It goes from 36 to 40 px. The other primary buttons are 48. Keep 40 (compact header button, recommended), or make it 48 to match the 44 px primary rule exactly (`py-3`, 8 px clear above and below in the 64 px bar).
3. **Form text size on phones (not in this spec).** (Rev 4.2: probably moot. Per code, the fields already render at 16 px because of the `font: inherit` reset. Superseded by item 6, and QA to confirm on a phone.) Fields use 14 px text, so iOS Safari zooms in when a field is focused. Moving fields to 16 px stops that but makes the form noticeably bigger. It needs its own spec if wanted.
4. **Strict 8 px line heights (HOLD 2).** Not recommended. Listed so the owner knows the system uses 4 px for line heights, and why.
5. **About pill copy (added Rev 3.2, optional).** "Professional cleaning & organization" wraps to 2 lines on 320 px phones (it has always done so). It is accepted as is. If the owner wants one line everywhere, shorten the copy to about 35 characters or fewer, for example "Garage cleaning & organization" (30 characters, about 40 px shorter). It is a copy change, so it is not made without approval (DESIGN.md Inconsistency 14).
6. **Button and field text size (added Rev 4.2, DESIGN.md Inconsistency 16).** Because of the unlayered `font: inherit` reset, the Book buttons and the submit button render at 16 px, while the Hero, About and navbar CTAs render at 14 px semibold. Per code, the buttons may also render at weight 400. **Recommended: fix it, in its own small spec before Batch 5.** Move only that rule into `@layer base`, so the written classes apply. Buttons then render at 14 px / 24 px semibold, like every other CTA, with no change in height. At the same time give the form fields `text-base` so they stay at 16 px: no visible change to the fields, and no iOS zoom. The visible effect is that the "Book {Package}" and submit labels get smaller (16 to 14 px) and heavier. The alternative is to keep 16 px button labels and move the `<a>` CTAs to 16 px as well. That makes the CTAs larger across the site and is a bigger brand change.
