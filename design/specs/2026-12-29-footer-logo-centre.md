# Spec: footer brand column, logo centred with the tagline below

Status: ready to build. Owner decided option A (centred at every width, no `sm:` overrides) on 2026-12-29, see "Decision"
Date: 2026-12-29
Branch: `fix/footer-logo-centre` (base `ea1ff65`)
Judged from: code, plus the owner's screenshot as described by the admin (I did not see it). I read `src/components/Footer.tsx`, `src/components/Navbar.tsx` and `design/DESIGN.md`, and viewed `public/gr-logo.png`. I have not rendered the page. Pixel values below come from Tailwind v4 defaults and the 777x230 logo ratio. Text wrapping is an estimate and is checked in acceptance.

Scope: the brand column only (`Footer.tsx`, "Column 1 — Brand"). The Socials column, the Contact Us column, the grid, the container, the copyright row and the footer's `overflow-x-clip` do not change. No colour, size or spacing token is added or changed.

---

## 1. Cause (hypothesis confirmed)

The admin's hypothesis is correct. From the code:

1. The column is `flex flex-col`, so `align-items` is the default `stretch`.
2. The `<img>` has `w-auto`, so its cross size (width) is `auto`. A flex item with an `auto` cross size and no `auto` margins is stretched to the full column width. Images are stretched like any other flex item. The `width`/`height` attributes only set the intrinsic ratio, and `h-12` overrides the height. Tailwind v4 preflight (`img { display: block; max-width: 100%; height: auto }`) does not stop the stretch.
3. So the img **box** is the full column width (342 px at a 390 px viewport) and 48 px tall, but the **drawn** logo is 162.16 px wide (48 x 777 / 230). `object-contain`, with the default `object-position: 50% 50%`, letterboxes it into the middle of that box.
4. The tagline `<p>` is also stretched, but `max-w-xs` caps it at 320 px from the left edge, and its text is left-aligned.

Result: the logo is centred in the column and the tagline is flush left. That matches the screenshot ("logo off to the right, tagline left-aligned"). The effect is largest in the single-column layout below 640 px, so the screenshot was most likely taken below 640 CSS px, either on a phone or a desktop at 200% zoom or more. At 640 px the 3-column brand column is only 170.67 px wide, so the logo would sit only about 4 px off its left edge there.

`public/gr-logo.png` (viewed): the artwork runs almost edge to edge, with no large transparent margin, so the img box and the visible logo agree once the stretch is removed. I could not measure the PNG's pixels. QA checks this visually (acceptance item 3).

The navbar logo is not affected: it sits in a flex **row** (`flex shrink-0 items-center`), where height is the cross axis and the width comes from the ratio.

---

## 2. Fix

The fix is one class on the column, one on the tagline, and one removed from the img.

### Option A: centred at every breakpoint (chosen by the owner, 2026-12-29)

| Element | Current | New |
|---|---|---|
| Column `<div>` | `flex flex-col gap-6` | `flex flex-col items-center gap-6` |
| `<img>` | `h-12 w-auto object-contain` | `h-12 w-auto` |
| Tagline `<p>` | `max-w-xs text-sm text-gray-500` | `max-w-xs text-center text-sm text-gray-500` |

The img keeps `src`, `alt`, `width={777}` and `height={230}` unchanged.

Reasons:

- **`items-center` on the column**, not `self-center` on the img. It centres both children on the same axis, so the img box shrinks to its ratio width (162.16 x 48), and the tagline box shrinks to `min(320 px, column width)` and is centred. One class does both. This extends the existing pattern of flex alignment on the parent. There is no new pattern.
- **Remove `object-contain`.** Once the box matches the image ratio it does nothing, and it was what hid the bug: it made a stretched box look correct. Without it, any future stretch distorts the logo visibly, so it cannot happen silently.
- **`text-center` on the `<p>`**, not on the column. That keeps the scope to the one element that has text.
- **Logo stays `h-12` (48 px, 162.16 px wide).** There is no reason to change it. It fits the narrowest column (170.67 px at 640 px). It is smaller than the navbar's `h-14`, which keeps the footer secondary.
- **Tagline stays `max-w-xs` (320 px) and `text-sm`.** It wraps to about 2 lines below 640 px and about 3 lines at 640 px. Each line is centred under the logo.
- `gap-6` (24 px) between the logo and the tagline is unchanged.

### Decision (made 2026-12-29): option A

The owner chose option A: centred at every screen size, with no `sm:` overrides.

**Option B (rejected):** centred below 640 px, left-aligned from `sm` up (`sm:items-start` on the column, `sm:text-left` on the tagline). I had suggested it so that, at 3 columns, the brand column lines up with the left-aligned Socials and Contact Us columns and the page gutter (in A the logo sits 65.6 px in from the column edge at 1024 px and 108.3 px in at 1280 px). The owner preferred centring everywhere. This is a visual-balance choice, not a defect, and A meets WCAG.

---

## 3. Behaviour by width

Content width = viewport - 48 px (`px-6`) below 1024 px, viewport - 64 px (`lg:px-8`) from 1024 px, capped at 1280 px (`max-w-7xl`) - 64 = 1216 px. Column width at sm+ = (content - 80 px for two `gap-10`) / 3.

| Viewport | Layout | Brand column width | Logo box | Tagline box |
|---|---|---|---|---|
| 320 | 1 column | 272 | 162.16 x 48, centred (54.92 px each side) | 272, centred, about 2-3 lines |
| 390 | 1 column | 342 | 162.16 x 48, centred (89.92 each side) | 320, centred (11 each side), about 2 lines |
| 640 | 3 columns | 170.67 | 162.16 x 48, centred (4.25 each side) | 170.67, centred, about 3 lines |
| 1024 | 3 columns | 293.33 | 162.16 x 48, centred (65.59 each side) | 293.33, centred, about 2 lines |
| 1280 | 3 columns | 378.67 | 162.16 x 48, centred (108.25 each side) | 320, centred (29.33 each side), about 2 lines |

At every width, the Socials and Contact Us columns keep their current position, size and alignment. The grid rows do not change height, because the brand column's height (48 + 24 + tagline) is unchanged.

States: the brand column has no interactive elements, so there are no hover, focus or disabled states. If the logo fails to load, the alt text "Garage Rescue logo" shows in a centred 162 x 48 box. That is acceptable.

Accessibility: no change to contrast (`gray-500` on white, 4.83:1), the alt text or the reading order. Centred text is limited to 2-3 short lines, which is fine for reading.

---

## 4. Acceptance checklist (QA)

Check at 320, 390, 640, 1024 and 1280 px wide in Chromium, WebKit and Firefox, and once at 1280 px with 200% browser zoom.

1. **Logo box matches the drawn logo:** `img.getBoundingClientRect()` gives height 48 and width 162.16 ± 0.5 px (that is, height x 777 / 230) at every width. The box is never the column width.
2. **`object-contain` is gone** from the footer img, and the img still has `width="777" height="230"` and `alt="Garage Rescue logo"`.
3. **Visual:** in a screenshot, the logo artwork (house edge to the last "E") spans the img box with no visible transparent band on either side.
4. **Centring at every width:** the logo box centre and the tagline box centre are each within 1 px of the brand column's centre. Every tagline line is visually centred under the logo. No `sm:` (or other breakpoint) alignment classes are on the column or the tagline.
5. **Tagline:** width is `min(320, column width)`, `text-sm`, `text-gray-500`. Record the line count at each width. 4 or more lines at any width is a fail; report it back to design.
6. **No horizontal scroll** at any width: `document.documentElement.scrollWidth === innerWidth`. `overflow-x-clip` is still on the `<footer>`.
7. **No change elsewhere:** the Socials and Contact Us columns' bounding boxes and the copyright row are identical (±0.5 px) to `ea1ff65` at each width. The footer's total height is unchanged. The navbar logo is unchanged.
8. The diff touches only the three `className` strings in "Column 1 — Brand" in `src/components/Footer.tsx`.

---

## 5. Build order

1. In `src/components/Footer.tsx`, "Column 1 — Brand", apply the option A class strings.
2. QA runs section 4.
