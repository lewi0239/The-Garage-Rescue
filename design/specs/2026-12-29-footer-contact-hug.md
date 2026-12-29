# Spec: footer contact links hug their content

Status: ready to build
Date: 2026-12-29
Branch: `fix/footer-contact-hug` (base `3388a03`)
Owner request (approved): the three footer contact links (two `tel:`, one `mailto:`) should hug their icon and text, not stretch across the full column.
Resolves: DESIGN.md Inconsistency 12.
Judged from: code only, with no screenshot. I read `src/components/Footer.tsx` at `3388a03` and the column geometry in `design/specs/2026-12-29-link-focus-rings.md` section 3.5. Text widths are approximate (the email row is about 253 px, as in that spec); QA measures the real values.

Only the width of the three `<a>` elements changes. No colour, type, spacing, radius, ring or `li`/`ul` class changes.

---

## 1. What is wrong today

Each contact `<a>` is `flex`, so it is block-level and fills its `<li>`, which fills the column. Its box is the full column width (272 to 379 px, depending on the width). A tap on the empty space right of "Brodie: (647) 914 9791" starts a call. The focus ring, the hover colour and the pointer cursor all cover that empty space too.

## 2. Decision

Add **`w-fit`** (`width: fit-content`) to each contact link. Keep `flex`.

```
flex w-fit items-center gap-2 rounded text-base text-gray-500 outline-brand-black scroll-mb-1 transition-[color] hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2
```

`<ul className="flex flex-col gap-2">` and the plain `<li>` stay exactly as they are.

Why `w-fit` and not the alternatives:

| Option | Rejected or chosen | Why |
|---|---|---|
| `w-fit` on the `<a>`, keep `flex` | **Chosen** | The link stays a block-level flex container, so it creates no line box. Its height is still the 24 px flex line (20 px icon, 24 px `text-base` line), its left edge is still the `<li>`'s left edge, and its y is unchanged. Only the width shrinks to icon + 8 px gap + text. One class, and the same change on all three links. |
| `inline-flex` on the `<a>` | Rejected | An inline-level box sits on a line box inside the `<li>`, so the `<li>`'s strut and baseline alignment apply. The `<li>` can grow past 24 px (descender space under the baseline), which would move every row below it and the copyright row. It would need `align-middle` or `flex` on the `<li>` to undo that, which is more change for the same result. |
| `items-start` on the `<ul>` | Rejected | It works (the `<li>` items shrink to fit-content), but it changes the `<li>` rects as well as the links, and it puts the fix on the list rather than on the element being fixed. |
| `max-w-full` | Not needed | `fit-content` is already capped at the available width: `min(max-content, available)`, floored at min-content. It can only exceed the column if the min-content width does, and in that case `max-w-full` would just make the text overflow the link's box instead of the `<li>`. See section 3. |
| `min-w-0` | Not needed | The link is not a flex item (its parent `<li>` is a block), so there is no `min-width: auto` to override. The text inside is an anonymous flex item, but it never needs to shrink below its content at these widths (section 3). |
| A wrap or break rule (`break-all`, `[overflow-wrap:anywhere]`) | Not needed, and rejected | The email fits with at least 19 px to spare at 320 (section 3). A break rule would only matter below about 301 px of viewport, and splitting an email address mid-word makes it harder to read and copy. If the site ever has to support a narrower column, specify it then. |
| `whitespace-nowrap` | Rejected | Not needed. If ever triggered, it would turn a wrap into overflow. |

## 3. Geometry per width

Column x values from the link focus rings spec, section 3.5 (unchanged at `3388a03`). Link width is icon 20 + gap 8 + text. The email row is the widest, at about 253 px. The phone rows are narrower.

| Width | Layout | Contact column (x) | Column width | Email link (x, approx.) | Spare right of email | Ring right edge (approx.) |
|---|---|---|---|---|---|---|
| 320 | 1 col | 24 to 296 | 272 | 24 to 277 | about 19 px | 281 (39 px inside the clip edge at 320) |
| 390 | 1 col | 24 to 366 | 342 | 24 to 277 | about 89 px | 281 |
| 640 | 2 col (brand spans both) | 340 to 616 | 276 | 340 to 593 | about 23 px | 597 |
| 768 | 2 col | 404 to 744 | 340 | 404 to 657 | about 87 px | 661 |
| 1024 | 3 col | 698.67 to 992 | 293.33 | 698.67 to 951.67 | about 40 px | 955.67 |
| 1280 | 3 col | 869.33 to 1248 | 378.67 | 869.33 to 1122.33 | about 125 px | 1126.33 |

- **Left edges and y:** identical to `3388a03` at every width. Only `width` and `right` change.
- **Heights:** each link is 24 px tall. Rows are 32 px apart (24 + `gap-2`). The list, the column and the footer heights are unchanged.
- **Email at 320:** the narrowest column is 272 px (320) and the next is 276 px (640). The email at about 253 px fits both on one line. There is no overflow, no clipping by `overflow-x-clip` and no horizontal scroll. The `overflow-x-clip` on `<footer>` stays: it is a guard for the WebKit 640 px case recorded in `Footer.tsx`, and removing it is a separate change.
- **Ring:** 2 px `brand-black`, offset 2, `rounded` (6 px outer corner), now drawn round the link's own box: from link.left - 4 to link.right + 4, and 4 px above and below. Vertically it reaches 4 px into the 8 px gap, so it stays 4 px clear of the next row, as before. Horizontally its right edge is at least 19 px inside the column and 39 px inside the viewport at 320.

## 4. Target size (2.5.8)

Each link is 24 px tall. Its width is the content width, at least 20 + 8 + the shortest label (well over 24 px). Rows are 8 px apart, so no two targets overlap. The 24 by 24 px rule is met. The area to the right of each link is now inert, which is the point of the change.

## 5. States

| State | Contact links |
|---|---|
| Rest | `gray-500` text and icon. `outline-style: none`, `outline-color` `rgb(35, 31, 32)`. |
| Hover | Only over the icon, gap and text (previously the whole row): `gray-500` to `gray-900`, 150 ms, `transition-[color]`. Pointer cursor over the same area. |
| Keyboard focus | 2 px ring at offset 2, wrapping icon and text only, first frame. |
| Mouse or touch focus | No ring. |
| Disabled, loading, empty, error | n/a (static links). |
| Forced colours | Ring in `CanvasText`, same geometry. |

Contrast is unchanged: `gray-500` on white 4.83:1, ring `brand-black` on white 16.30:1.

## 6. QA acceptance

Engines: Chromium, Firefox, WebKit. Widths: 320, 390, 640, 768, 1024, 1280 (height about 740 below 640 and 800 from 640). Compare against a build of `3388a03` for check 3.

For each of the three contact links `a` (select `footer ul[aria-label="Contact information"] a`):

1. **Link hugs its content.** `a.getBoundingClientRect().width` equals icon width + gap + text width, within 1 px. Measure the text with a `Range` over the link's text node: `const r = document.createRange(); r.selectNodeContents(textNode); r.getBoundingClientRect().width`. Expected: `aRect.width ≈ svgRect.width (20) + 8 + textRect.width`, and `aRect.right ≈ textRect.right` (±1 px). `getComputedStyle(a).width` is not the column width.
2. **Empty space is inert.** At `x = aRect.right + 8` and `y = aRect.top + 12`, `document.elementFromPoint(x, y)` is not `a` and `.closest("a")` is `null` (it is expected to be the `<li>`). Clicking there does not open a `tel:` or `mailto:` handler: no navigation, no `click` reaching the link. Skip the email row at 320 if `aRect.right + 8` is past the column (it is not expected to be).
3. **Nothing else moves.** At every width, `a.getBoundingClientRect()` `left`, `top`, `height` and `bottom` are identical to `3388a03`, to the pixel. The `<li>`, `<ul>`, each footer column, the copyright row and `footer` rects are identical in every value. Only each link's `width` and `right` differ.
4. **Height and target.** Each link is 24 px tall. Row pitch is 32 px.
5. **Ring.** Tab to each link. `outlineStyle: "solid"`, `outlineWidth: "2px"`, `outlineColor: "rgb(35, 31, 32)"`, `outlineOffset: "2px"`, `borderRadius: "4px"`. A screenshot shows the ring 2 px outside the link's rect on all four sides, wrapping only the icon and text, with no ring across the empty column space.
6. **No clipping or horizontal scroll.** At every width: `document.documentElement.scrollWidth === window.innerWidth`. For each link, `aRect.left - 4 >= 0` and `aRect.right + 4 <= footer.getBoundingClientRect().right`. For each link, the text stays on one line (`aRect.height === 24`) and `a.scrollWidth <= a.clientWidth` (the email is not clipped or overflowing). Screenshot at 320: the full address `sales@thegaragerescue.com` is visible.
7. **Hover.** Hovering the empty space right of a link does not change its colour and shows the default cursor. Hovering the text does.
8. **axe.** Full page scrolled to the bottom, at 390 and 1280: 0 `color-contrast` violations, and 0 violations overall.

## 7. Build order

1. `src/components/Footer.tsx`: add `w-fit` after `flex` in the class string of all three contact links (the string in section 2). Nothing else.
2. Run section 6.

## DESIGN.md changes made with this spec

- Components, Footer: contact link class string now includes `w-fit`, and the ring note says it wraps the icon and text.
- Inconsistency 12: marked resolved by this spec, pending QA.
