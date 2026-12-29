# Spec: focus rings on the nav, logo and footer links

Status: ready to build
Date: 2026-12-29
Branch: `design/link-focus-rings` (base `ec39dc9`)
Owner request (approved): give the plain nav links and the footer links the site's standard focus ring.
Judged from: code only, with no screenshot. I read `src/components/Navbar.tsx`, `src/components/Footer.tsx`, `src/App.tsx`, `src/index.css` and `public/gr-logo.png` at `ec39dc9`. The 1.6 px spare at 640 px in WebKit comes from the QA report. Every other px value below is derived from Tailwind v4 defaults and is confirmed by the acceptance checks.

Colour rule: existing tokens only (option A). No token is added or edited. Every ring is `brand-black` `#231f20` on white (`brand-fff` navbar, `bg-white` footer), which gives 16.30:1 (3:1 needed, 1.4.11).

No padding, margin, size or display value changes, so no element's box moves. Only these change: outline, radius (on links with no fill, so it only shapes the ring), transition property, and footer scroll margin.

---

## 1. What is wrong today

| # | Element | File | Today |
|---|---|---|---|
| 1a | Logo link (to `#hero`, "Go to top of page") | `Navbar.tsx`, the `<a href="#hero">` | No outline classes, so it gets the UA ring. **Confirmed: the logo link also uses the browser default ring, so it is included here.** |
| 1b | Desktop nav links (About, Pricing, Contact) | `Navbar.tsx`, `navigation.map` in the desktop block | UA ring, plus `transition-colors`, which in Tailwind v4 also animates `outline-color` (150 ms), so the ring can fade in |
| 1c | Mobile menu links | `Navbar.tsx`, `navigation.map` in the `DisclosurePanel` | Same as 1b |
| 1d | Social icon links (Facebook, Instagram) | `Footer.tsx`, Socials column | UA ring, `transition-colors` |
| 1e | Contact links (two `tel:`, one `mailto:`) | `Footer.tsx`, Contact Us list | UA ring, `transition-colors` |

UA rings differ by engine (Chromium 1 px auto ring at a 1 px offset in grey, Firefox and WebKit 3 px auto at offset 0). Their colour and contrast are not under our control, and they do not match the rest of the site.

## 2. Decisions

Every element gets the standard ring: 2 px solid `brand-black` on `:focus-visible` only, colour set at rest with `outline-brand-black`, never animated. The offset is the standard 2 px wherever it fits. Two places need a different offset. Each reason is given below.

| Element | Offset | Why |
|---|---|---|
| 1a Logo link | **0** | The logo box is 56 px tall in a 64 px row, 4 px from the dark banner above and 4 px from the navbar hairline below. A 2 px offset ring would reach both edges exactly (it extends 4 px), so it would merge into the banner at the top and read as a thicker hairline at the bottom. That is the same problem as the Remove button. At offset 0 the ring keeps a 2 px white gap above and below. An inset ring is not an option because the logo artwork runs to the image edges (roof, left wall, the final "E", and the shield bottom), so an inset ring would draw over the logo. |
| 1b Desktop nav links | **-2 (inset)** | See 3.2. At 640 px an outside ring on "Contact" would overlap the green CTA. An inset ring stays inside the link's own box, so it can never touch a neighbour at any width. |
| 1c Mobile menu links | **-2 (inset)** | Same component as 1b, so the same ring. Also, a ring inside the box cannot be clipped by the panel's `overflow-y-auto`, and the browser's scroll-into-view inside the panel covers it without a scroll margin. |
| 1d Social icons | 2 | Standard. Room on all sides. |
| 1e Contact links | 2 | Standard. Room on all sides. |

Why inset and not 0 for the nav links: offset 0 still extends 2 px outside the box, and at 640 px in WebKit only about 1.6 px separates Contact from the CTA. So it would still touch the CTA by about 0.4 px. Inset is the only value that clears it with no layout change.

Why the nav links do not get a gap to make room for offset 2: the desktop row is already full at 640 px (about 588 of 592 px), and any added margin is a layout change.

Transitions: `transition-colors` becomes `transition-[color]` on every element in 1b to 1e. Only the text colour changes on hover, and on the footer links the react-icons SVGs follow it through `fill: currentColor`. The 150 ms default duration and easing stay. The logo link has no transition and gets none.

## 3. Geometry per element

### 3.1 Logo link (1a)

- Box: `img` `h-14` (56 px) by 189.18 px (777:230 ratio). On mobile it is centred in the flex-1 container. From `sm` (`sm:items-stretch`) it is the full 56 px height of that container, which is also 56 px. Vertical position in the `h-16` row: y 4 to 60.
- Ring at offset 0: y 2 to 4 and 60 to 62, which leaves 2 px of white to the banner above and to the hairline at y 64.
- Horizontal: at 320 px the logo spans about x 65.4 to 254.6, so the ring starts at x 63.4. The menu button's ring ends at x 60 (16 + 40 + 4). They are never shown together, and they still would not touch. From `sm`, the logo starts at x 24 (`sm:px-6`), so the ring starts at x 22, and the nav links start 32 px to the right of it (`sm:ml-8`).
- Radius `rounded-lg` (8 px). The ring follows it. The image corners are white, so the rounded corners cut no artwork. The link has no fill, so the radius changes nothing else.
- The ring touches the artwork along the image edge, with no white gap inside. That is accepted: the 2 px white gap outside and the 16.30:1 edge are what make it visible, and it is the only way to fit both edges.

### 3.2 Desktop nav links (1b)

- Box: `px-4 py-2 leading-6`, 40 px tall, y 12 to 52 in the 64 px row. The three links touch each other, and Contact ends about 1.6 px before the CTA at 640 px in WebKit.
- Offset 2 (rejected): the ring would extend 4 px right of Contact, about 2.4 px onto the CTA's green fill. Offset 0 (rejected): about 0.4 px onto the fill.
- Inset ring (`-outline-offset-2`): the ring's outer edge is the link's box edge, and it covers the outermost 2 px of the box. Inside it there are 14 px to the text horizontally and 6 px to the 24 px line box vertically. Nothing outside the box is painted, so it never overlaps About, Pricing or the CTA at any width.
- Behind the ring: the link has no fill, so both sides of the ring are the `brand-fff` navbar. 16.30:1.
- Existing and unchanged: the CTA's own offset 2 ring extends about 2.4 px into Contact's box at 640 in WebKit. That is padding, 13.6 px clear of the "Contact" text, and the two rings never show together. Accepted.

### 3.3 Mobile menu links (1c)

- Box: `block px-2 py-2 text-base` (24 px line), 40 px tall, full width of the panel content box: x 16 to W-16 (288 px at 320). Links touch each other, and the CTA is 8 px below (`mt-2`).
- Inset ring: entirely inside the box. 6 px to the text horizontally and to the line box vertically. It cannot touch the neighbouring links, cannot reach the CTA, and cannot be clipped by the panel's `overflow-y-auto` edge, because the ring is never outside an element the panel already shows.
- If the panel ever scrolls internally (only when its content, about 209 px, is taller than `100dvh - --header-h`, for example at 400% zoom), the browser scrolls the link's box into view, and that box contains the ring. No scroll margin is needed.
- Behind the ring: `brand-fff` panel on both sides. 16.30:1.

### 3.4 Social icon links (1d)

- The `<a>` elements are flex items of `flex gap-4`, so they are blockified, and the SVG is `display: block` (global reset). The box is exactly 32 by 32 px. **This meets the 24 by 24 px target rule** (and 2.5.8).
- Ring at offset 2 with `rounded-lg`: a 40 by 40 px rounded square, radius 10 px (8 + 2) on its outer path. `rounded-full` is rejected: the Instagram glyph is a rounded square whose corners would come within about 2 px of a circular ring, or cross it.
- Spacing: `gap-4` (16 px) leaves 8 px between a ring and the next icon. The first icon is at the column's left edge (x 24 below 640), so the ring starts at x 20. The heading is 16 px above (`gap-4`), so the ring is 12 px clear of it.
- Behind the ring: footer `bg-white`. 16.30:1.

### 3.5 Contact links (1e)

- The `<a>` is `flex` (block-level), so its box is the full column width, not just the text. The ring wraps the full row, which is the real click and tap area. That is the same honest-target approach as the mobile menu links. The links stay `flex`: making them `inline-flex` would change their rects, so it is out of scope here (see section 7).
- Box: 24 px tall (`text-base` line, 20 px icon). Rows are 8 px apart (`gap-2`), so a ring reaches 4 px into the gap and stays 4 px clear of the next row.
- Ring at offset 2 with `rounded` (4 px; 6 px on the outer path), scaled to a 24 px row, as on the Remove action.
- Horizontal clipping by `overflow-x-clip` (the clip edge is the footer's padding box, which is the viewport width). The ring's right edge is the column's right edge + 4:

| Width | Contact column (x) | Ring right edge | Clear of the clip edge |
|---|---|---|---|
| 320 | 24 to 296 | 300 | 20 px |
| 390 | 24 to 366 | 370 | 20 px |
| 640 | 340 to 616 | 620 | 20 px |
| 768 | 404 to 744 | 748 | 20 px |
| 1024 | 698.67 to 992 | 996 | 28 px |
| 1280 | 869.33 to 1248 | 1252 | 28 px |

The left edge is at least 20 px inside (x 20 below 1024). The email text (about 225 px plus 28 px of icon and gap) fits inside the box at every width, so the ring follows the box and not overflowing text. Check 5 confirms this.

- `scroll-mb-1` (4 px, an existing grid allowance) on 1d and 1e. When a footer link is reached by forward Tab from above, the browser aligns its box with the viewport bottom, and this keeps the ring's bottom edge in view, as on the form fields. It does not change layout or anchor landing.
- Behind the ring: footer `bg-white`. 16.30:1.

### 3.6 Header elements and scroll margin

Header elements (1a to 1c) get no scroll margin. When the header is pinned they never scroll, and a scroll margin on an element inside the `scroll-padding-top` area could trigger focus scrolls that do not happen today. Known edge case, accepted: when the viewport is 500 px tall or less (header static), reverse Tab from deep in the page can leave the logo's box flush with the viewport top, which hides the top 2 px of its ring until the next Shift+Tab moves to the banner CTA. The nav links' inset rings are not affected.

## 4. Exact class strings

Change only what is shown. Do not add `outline-none` or `outline-hidden` anywhere.

**1a. Logo link** (`Navbar.tsx`, `<a href="#hero">`):

```
flex shrink-0 items-center rounded-lg outline-brand-black focus-visible:outline-2 focus-visible:outline-offset-0
```

**1b. Desktop nav links** (`Navbar.tsx`, desktop `navigation.map`):

```
rounded-lg px-4 py-2 text-sm leading-6 font-medium text-brand-grey outline-brand-black transition-[color] hover:text-brand-black focus-visible:outline-2 focus-visible:-outline-offset-2
```

**1c. Mobile menu links** (`Navbar.tsx`, `DisclosurePanel` `navigation.map`):

```
block rounded-lg px-2 py-2 text-base font-medium text-brand-grey outline-brand-black transition-[color] hover:text-brand-black focus-visible:outline-2 focus-visible:-outline-offset-2
```

**1d. Social icon links** (`Footer.tsx`, both):

```
rounded-lg text-gray-500 outline-brand-black scroll-mb-1 transition-[color] hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2
```

**1e. Contact links** (`Footer.tsx`, all three):

```
flex items-center gap-2 rounded text-base text-gray-500 outline-brand-black scroll-mb-1 transition-[color] hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2
```

Notes:

- `focus-visible:-outline-offset-2` compiles to `outline-offset: calc(2px * -1)` in Tailwind v4. The computed value is `-2px`.
- `focus-visible:outline-offset-0` on the logo is explicit, so the offset does not depend on any UA `:focus-visible` default (Chromium's UA sets a 1 px offset on links, per the QA report).
- `transition-[color]` sets `transition-property: color` with the default 150 ms duration and easing. It never includes `outline-color`.
- Radii are on the grid (4 or 8). No spacing classes are added, so the 8-point grid is unaffected.

## 5. States

| State | 1a Logo | 1b / 1c Nav links | 1d Social | 1e Contact |
|---|---|---|---|---|
| Rest | No ring (`outline-style: none`), `outline-color` already `rgb(35, 31, 32)` | Same | Same | Same |
| Hover | None (unchanged) | Text `brand-grey` to `brand-black`, 150 ms | Icon `gray-500` to `gray-900`, 150 ms | Text and icon `gray-500` to `gray-900`, 150 ms |
| Keyboard focus | Ring, offset 0, first frame | Inset ring, first frame | Ring, offset 2, first frame | Ring, offset 2, first frame |
| Mouse / touch focus | No ring | No ring | No ring | No ring |
| Hover + keyboard focus | Ring | Ring + darker text. The ring does not change. | Ring + darker icon | Ring + darker text |
| Disabled / loading / empty / error | n/a (static links) | n/a | n/a | n/a |
| Forced colours | Ring in `CanvasText` | Same | Same | Same |

Under `prefers-reduced-motion: reduce`, hover colour changes are instant (global rule, unchanged).

## 6. QA acceptance

Engines: Chromium, Firefox, WebKit. Widths: 320, 390, 640, 768, 1024 and 1280 (heights about 740 below 640 and 800 from 640, plus 740x390 for the static-header case). 1b is checked from 640, and 1c below 640 with the menu open. WebKit on macOS Safari: turn on "Press Tab to highlight each item" (or use Option+Tab) to reach links. Playwright WebKit tabs to every link.

1. **Computed ring.** Tab to each element. `getComputedStyle(el)` gives `outlineStyle: "solid"`, `outlineWidth: "2px"`, `outlineColor: "rgb(35, 31, 32)"`, and `outlineOffset`:
   - 1a logo: `"0px"`
   - 1b desktop nav links and 1c mobile menu links: `"-2px"`
   - 1d social links and 1e contact links: `"2px"`
   A screenshot shows a black ring following each element's rounded corners: an 8 px corner on 1a and 1b/1c, a 10 px outer corner on 1d, and a 6 px outer corner on 1e.
2. **Keyboard only.** Click or tap each element (for `tel:`, `mailto:` and the social links, cancel any handler or close the new tab, then return). While it has focus, `outlineStyle` is `"none"`, and `el.matches(":focus-visible")` is `false`. Blur: `outlineStyle: "none"`, and `outlineColor` still reads `rgb(35, 31, 32)` (the colour is set at rest).
3. **First frame, no outline transition.** On each element, `getComputedStyle(el).transitionProperty` is `"color"` for 1b to 1e, and `transitionDuration` is `"0s"` for 1a (where `transitionProperty` reads `"all"`, the initial value, which is harmless at 0 s). Neither ever includes `outline`, `outline-color` or `all` with a non-zero duration. Read `outlineColor` in the same frame as a keyboard-driven focus: it is already `rgb(35, 31, 32)`. The animations panel or a performance recording shows no `outline-*` transition. Hover still fades the text colour over about 150 ms.
4. **No overlap with neighbours.**
   - Desktop nav at 640, 768 and 1024 in all three engines: focus "Contact". In a screenshot, no ring pixel lies outside Contact's `getBoundingClientRect()`, and the CTA's green fill is untouched. Record the spare width between Contact and the CTA in each engine.
   - Logo at every width: focused, the ring's top row is at least 2 px below the banner's bottom edge (white between them), and its bottom row is at least 2 px above the navbar hairline.
   - Mobile menu at 320 and 390: focus each link. The ring stays inside the link's rect, and the CTA's green fill is untouched.
5. **No clipping** at 320, 390, 640, 768, 1024 and 1280 in all three engines.
   - Footer: for each 1d and 1e link, `rect.left - 4 >= 0` and `rect.right + 4 <= footer.getBoundingClientRect().right`. Screenshot: all four sides of the ring are visible. For the email link, also check that the text fits its box: `el.scrollWidth <= el.clientWidth`.
   - After forward Tab from the contact submit button into the footer, `rect.bottom + 4 <= window.innerHeight` once the scroll settles (`scroll-mb-1`).
   - Mobile menu: all four sides of each link's ring are visible in a screenshot, including the first link (under the panel's top border) and "Contact" (above the CTA).
   - Spot check at 740x390 (static header): the nav links' rings are fully visible after Shift+Tab back to them. For the logo, record whether the top 2 px are hidden (accepted, section 3.6).
6. **No layout change.** At every width, `getBoundingClientRect()` of every changed link, of `nav`, `header` and `footer`, and of each footer column is the same, to the pixel, as at `ec39dc9`. `--header-h` is unchanged (113 / 121 / 0).
7. **Target size.** Each social link's rect is 32 by 32. Contact links are at least 24 px tall. Nav links are 40 px tall. The logo is 56 px tall.
8. **Contrast.** In a screenshot of each focused element, sample a ring pixel on a straight edge and the pixel directly outside it, and also inside it for the inset nav rings. Each pair is at least 3:1 (expected 16.30:1).
9. **axe.** Run the full page, scrolled to the bottom so every `.reveal` section is revealed, with the mobile menu open at 390 and closed at 1280. 0 violations.
10. **Anchor landing unchanged.** Re-run follow-ups spec 4.3 checks 1 to 4 for the logo, the desktop nav links (1280) and the mobile menu links (390), in both motion settings. The landing is within 2 px of the header bottom, the hash is updated, and after a mobile-menu link, focus is on `<body>` with no `:focus-visible` element (item 6 check 8).
11. **Forced colours.** Chromium with `forced-colors: active` emulated, and Firefox with colours overridden: Tab to each element. The ring is visible as a solid 2 px line in the system `CanvasText` colour, at the specified offset. WebKit has no forced-colours mode on macOS. Record that.

## 7. Found, not fixed

- **The footer contact rows are full width.** The `tel:` and `mailto:` links are `flex` (block-level), so a tap on the empty space to the right of a phone number starts a call. The ring now shows that full-width target honestly. Making them `inline-flex` would hug the text and stop accidental calls, but it changes their rects, so it needs its own small change and a layout check. Recorded as DESIGN.md Inconsistency 12.

## 8. Build order

1. `Navbar.tsx`: 1a, then 1b, then 1c (three class strings).
2. `Footer.tsx`: 1d (two links), then 1e (three links).
3. Run section 6.

After this, no `transition-colors` is left in `src/`.

## DESIGN.md changes made with this spec

- Borders and outlines: the allowed focus-ring offsets are now 2 (default), 0 (inline text action, logo link) and -2 (inset: nav text links), each with its reason.
- Motion: text links use `transition-[color]`, not `transition-colors`. The "one focus ring" rule lists the offsets.
- Typography: nav link row updated.
- Components: new "Nav text link" and "Logo link" entries, and footer link classes added under "Footer".
- Inconsistency 5: the nav, logo and footer links now have a fix specified.
- Inconsistency 12 (new): full-width footer contact rows.
- Palette: unchanged.
