# Spec: small follow-ups from QA (contrast, banner focus ring, reverse-Tab scroll, smooth anchor scroll, form-field focus, button focus rings)

Status: ready to build
Date: 2026-12-29
Branch: `fix/small-follow-ups` (base `cd47aa4`)
Judged from: code only, with no screenshot. I read `src/index.css`, `src/components/Hero.tsx`, `About.tsx`, `Pricing.tsx`, `Contact.tsx` and `SpringBanner.tsx` at `cd47aa4`. The measurements in item 3 come from the QA report, not from my own testing.

Owner rule for this batch (decided 2026-12-29, option A): existing brand colour tokens may be used in new places. The palette does not change: no new colours, no edited token values in `src/index.css`, and no darker green.

Items 1 to 3 are independent. Item 4 touches the item 3 handler (see 4.1c), so build item 3 before item 4. Item 5 edits the same `Contact.tsx` field class strings that item 1d sits next to, and its acceptance re-runs item 3, so build it after items 1 to 4. Item 6 edits button class strings in `Contact.tsx` and `Navbar.tsx` and re-runs item 3 for the buttons, so build it last. Build in the order given under "Build order". Every value below is mobile-first: base classes are for phones, and `sm:` / `lg:` only override them.

---

## 1. Pill and green-text contrast (WCAG 2.2 AA, 1.4.3)

> **Approved by the owner, 2026-12-29 (option A: existing tokens in new places, no palette change).** Build as specified.
>
> **Later the same day:** the owner chose a `brand-black` pill border, so the pills no longer keep the `brand-green-btn` border described below. See `design/specs/2026-12-29-social-image-pill-outline.md` item 2. The text-colour fix here is unchanged.

Token check (2026-12-29): every class named in this item maps to an existing token in `src/index.css` through `@theme inline`. `text-brand-black` maps to `--color-brand-black` / `--brand-black` `#231f20`. `border-brand-green-btn` and `text-brand-green-btn` map to `--color-brand-green-btn` / `--brand-green-btn` `#6a9e2f`. `CheckIcon` is installed (`@heroicons/react/20/solid`). No token is added or edited.

Line numbers below are as of `cd47aa4`. `Pricing.tsx` has moved in the working tree (pill now near line 254, checkmark near line 191), so match by content, not line number.

### Ratios (WCAG relative luminance, computed from `src/index.css`)

| Pair | Ratio |
|---|---|
| `brand-green-btn` `#6a9e2f` on `brand-fff` `#ffffff` | 3.21:1 |
| `brand-green` `#8dc63f` on `brand-fff` | 2.04:1 |
| `brand-black` `#231f20` on `brand-fff` | 16.30:1 |

Thresholds: 4.5:1 for normal text, and 3:1 for large text (24 px and up, or 18.66 px bold and up) and for non-text graphics.

### Failing elements and fixes

| # | File : line | Element (current classes, colour part) | Size | Current | New | New ratio |
|---|---|---|---|---|---|---|
| 1a | `src/components/Hero.tsx:12` | Pill "Ottawa's Garage Experts", `border-brand-green-btn ... text-brand-green-btn` | 14 px medium (normal text) | 3.21:1 fail | `text-brand-black`, keep `border-brand-green-btn` | 16.30:1 |
| 1b | `src/components/About.tsx:15` | Pill "Professional cleaning & organization", same classes | 14 px medium | 3.21:1 fail | `text-brand-black`, keep border | 16.30:1 |
| 1c | `src/components/Pricing.tsx:237` | Pill "Transparent Pricing", same classes (note `py-2`) | 14 px medium | 3.21:1 fail | `text-brand-black`, keep border | 16.30:1 |
| 1d | `src/components/Contact.tsx:144` | Pill "Get in Touch", same classes | 14 px medium | 3.21:1 fail | `text-brand-black`, keep border | 16.30:1 |
| 1e | `src/components/About.tsx:24` | h2 accent "You Get Your Space Back.", `text-brand-green` | 30 px bold (`text-3xl`), 36 px from `sm` | 2.04:1, fails even the large-text threshold | `text-brand-green-btn` | 3.21:1, passes as large text |
| 1f | `src/components/About.tsx:59` | Stat numbers "100%", "Free", "Ottawa", "Same Week" (4 nodes), `text-3xl font-bold text-brand-green` | 30 px bold | 2.04:1 fail | `text-brand-green-btn` | 3.21:1, passes as large text |
| 1g | `src/components/Pricing.tsx:174` | Checkmark `✓` text glyph, `mt-0.5 text-brand-green-btn`, `aria-hidden` | 14 px text glyph | 3.21:1, which axe may flag as small text | Replace with a Heroicons icon (see below). An SVG is non-text, and non-text needs 3:1 | 3.21:1, passes as non-text (1.4.11) |

Only the `text-*` colour class changes in 1a to 1f. Leave all other classes as they are.

New pill classes (1a, 1b, 1d). 1c keeps its `py-2`:

```
inline-block w-fit rounded-full border border-brand-green-btn px-4 py-1.5 mb-1.5 text-sm font-medium text-brand-black
```

1g, replacing the `<span>✓</span>`. This follows the "Icons" rule in DESIGN.md: Heroicons only, 20/solid, `size-4` next to `text-sm`, no text glyphs.

```tsx
import { CheckIcon } from "@heroicons/react/20/solid";
// ...
<CheckIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-green-btn" />
```

`mt-0.5` (2 px) lines the 16 px icon up with the 20 px first line of `text-sm`. Check it visually against a two-line item.

### Why these choices

- **Pills get black text and a green border, not darker green text.** Small green text on white would need a green of about `#4f7a20` or darker. That is a new brand colour, and the owner ruled it out on 2026-12-29 (option A: no palette change). `brand-black` is an existing token, and the green-btn border and rounded shape still give the pill its brand look. The pill is not a control, so its border has no contrast requirement. It is still 3.21:1.
- **Large green text moves from `brand-green` to `brand-green-btn`.** This applies an existing rule in DESIGN.md ("never use `brand-green` as text on white") and matches the accent words in the Hero, Pricing and Contact headings.
- **Checkmark becomes an SVG.** This removes the last small green text node and the last `✓` text glyph in one change.

### Count note

QA recorded 7 violations. From the code I count up to 9 failing text nodes for 1a to 1f (4 pills, 1 accent and 4 stats), plus the checkmarks in 1g if axe includes `aria-hidden` text. The total axe reports depends on scroll state. Elements inside `.reveal` have `opacity: 0` until they are revealed, and axe skips them, which affects the About pill, accent and stats. I cannot reconcile the exact 7 from code. The fix list above covers every small or green-on-white text node I found, so the acceptance check is zero violations, not a matching count.

### Acceptance

- Run axe `color-contrast` on the full page after scrolling to the bottom, so every `.reveal` section is revealed. Expect 0 violations, at 390x740 and at 1280x800.
- Pills look the same as before apart from the text colour: same size, border and spacing.

---

## 2. Banner CTA focus ring must not fade

### Cause

`transition-colors` in Tailwind v4 transitions `outline-color` as well as other properties. The link has no outline colour at rest, so its outline colour is `currentColor`, which is `brand-green`. On focus, `focus-visible:outline-brand-fff` sets it to white, and the colour animates from green to white over the default 150 ms.

### Intended behaviour

- When the link gets keyboard focus, the ring is white (`brand-fff`, 16.30:1 on `brand-black`) in its first painted frame. No frame shows a green ring.
- The hover change (fill to `brand-green`, label to `brand-black`) still fades over 150 ms as it does today.
- Hovering while focused does not change the ring colour.

### Fix

Make two changes. Each one would fix the bug alone. Together they stop the problem coming back if someone later changes one class.

1. Limit the transition to the properties that hover changes: replace `transition-colors` with `transition-[color,background-color,border-color]`. Tailwind v4 arbitrary transitions keep the default duration and easing, so the 150 ms hover fade stays. `Pricing.tsx` already uses this pattern.
2. Set the outline colour at rest: replace `focus-visible:outline-brand-fff` with an unprefixed `outline-brand-fff`. At rest the outline style is `none`, so nothing shows. On focus, only the width and style switch on, and neither is animated.

New `className` for the `<a>` in `src/components/SpringBanner.tsx:18`:

```
inline-flex items-center gap-1.5 rounded-lg border-2 border-brand-green px-2.5 py-1 text-sm font-semibold text-brand-green outline-brand-fff transition-[color,background-color,border-color] hover:bg-brand-green hover:text-brand-black focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-4 sm:py-1.5 lg:text-base
```

The `ArrowDownIcon` inherits `currentColor` and needs no change.

### Acceptance (Chromium, Firefox, WebKit)

- Tab to the CTA. The ring is white in the first frame. Check with a performance recording or the animations panel, or with `getComputedStyle(a).outlineColor` read in the same frame as `focus()`: it should already be `rgb(255, 255, 255)`. The animations panel shows no `outline-color` transition.
- Hover the CTA. The fill and label still fade over about 150 ms.
- Under `prefers-reduced-motion: reduce`, the hover change is instant (global rule, unchanged).

---

## 3. Focused form fields hidden under the sticky header on reverse Tab

### Problem (from QA, 390x740)

Starting on the submit button and pressing Shift+Tab leaves `#message` 12 px under the 113 px header in Chromium and WebKit, and 27 px under in Firefox, where the "Message" label is fully hidden. In WebKit, `#name`, `#email` and `#phone` also end up 12 px under. Browsers do not scroll an element that is already partly visible, so `scroll-padding-top: var(--header-h)` only takes effect when the element starts off-screen. That is the forward direction.

### Intended behaviour

Whenever a form control in `#contact` gets focus, by Tab or Shift+Tab, its label and the control itself are fully visible below the pinned header. The label's top edge is at least `var(--header-h) + 8px` from the top of the viewport, and the control's bottom edge is inside the viewport. This applies to `#name`, `#email`, `#phone`, `#package`, `#garageSize`, `#message`, `#photos` and the submit button. The submit button has no label, so the button itself is the target.

- The 8 px (`0.5rem`) gap stops the label touching the header border.
- "The control's bottom edge" includes its focus ring: since items 5 and 6, the bottom edge to keep in view is `rect.bottom + scrollMarginBottom` (4 px from `scroll-mb-1`, which equals the ring's reach below the box on fields and submit).
- **If both cannot fit, the top wins.** When the space below the header (`innerHeight - headerH - 8`) is shorter than label top to ring bottom, the label top sits at exactly `headerH + 8` and the bottom of the control (or its ring) may be cut off by the fold. Reason: the label says what the field is, and the top of the control is where the caret, the first option or the file button is. The user can scroll down to the rest. Covering the label to show the ring's last 4 px would be the worse trade. At every acceptance size this never happens (the tallest target, `#message` with its label, needs 160 px: 20 label + 6 gap + 122 textarea + 4 ring + 8 cap); it only matters at extreme zoom or very short windows.
- If the field is already fully visible, the page does not move.
- When `--header-h` is `0px` (viewport height 500 px or less, header static), the same rule applies with a header height of 0.
- Under `prefers-reduced-motion: reduce`, the correction jumps instantly.

### Recommended approach (developer to confirm)

Use a small `focusin` handler on the `<form>` in `Contact.tsx`. Add it to the existing `onFocus` handler, which React already attaches as a delegated `focusin`. I recommend JavaScript here because the bug comes from engines deciding differently when to scroll, and CSS alone cannot make them agree.

Logic:

1. Ignore the event unless `e.target` matches `input, select, textarea, button`.
2. `headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0`. This reads the single source of truth, as `Pricing.tsx` does.
3. `top = Math.min(label?.getBoundingClientRect().top ?? Infinity, target.getBoundingClientRect().top)`, where `label = target.labels?.[0]`.
4. `delta = top - (headerH + 8)`. If `delta < 0` **and** the control's `getBoundingClientRect().bottom > headerH` (it is partly visible, so the browser did not scroll), call `window.scrollBy({ top: delta, behavior: "instant" })`.
5. Do steps 2 to 4 inside `requestAnimationFrame` so they run after the browser's own focus scroll starts.
6. (Added with item 4.) Run steps 2 to 4 a second time when the browser's own focus scroll ends, because that scroll can be smooth (see 4.1c). Use `window.addEventListener("scrollend", check, { once: true })` when `"onscrollend" in window`, otherwise `setTimeout(check, 600)`. Remove the listener or clear the timer on the next `focusin`, so only the latest focused control is corrected. If no scroll happens, `scrollend` never fires and the step-5 check has already done the work; the stale listener is cleared on the next `focusin`.

### As built: four additions to the logic above (reviewed 2026-12-29, all approved)

The developer's handler (`keepFieldVisible` in `Contact.tsx`) goes beyond steps 1 to 6 in four ways. All four are approved and are now part of this spec. They replace step 4 where they differ.

**a. Downward correction (approved, with the QA fix).** If the control's bottom is below the fold, scroll down by the overflow, capped so the label top never goes above `headerH + 8`. This applies the existing rule that the bottom edge must be in the viewport; the original step 4 only corrected upwards. The overflow must include the target's scroll margin, so the ring is in view (QA bug: aligning the border box to the fold clips the 4 px ring below it, failing 5.7 and 6.7):

```ts
const mb = parseFloat(getComputedStyle(target).scrollMarginBottom) || 0;
const room = top - (headerH + 8);                       // label top vs cap
const overflow = rect.bottom + mb - window.innerHeight; // ring bottom vs fold
let delta = 0;
if (room < 0) delta = Math.floor(room);                 // up: top always wins
else if (overflow > 0) delta = Math.min(Math.ceil(overflow), Math.floor(room)); // down, capped
```

Read `scrollMarginBottom` from the target, not a hard-coded 4, so the handler stays right if a control's ring changes. The cap (`Math.floor(room)`) is the "top wins" rule above: when the label cap and the ring bottom cannot both fit, the label cap holds and the bottom is cut off. When `room < 0` the handler only scrolls up, even if the bottom also overflows.

**b. Skip a control that is fully above the header or fully below the fold (approved).** If `rect.bottom <= headerH` or `rect.top >= innerHeight`, the check does nothing, because the browser is scrolling that control into view (it counts the `scroll-padding-top` area as obscured). The `scrollend` re-check then corrects the final position. This avoids aborting the browser's smooth scroll on its first frame. Condition for keeping it: acceptance check 1a below must pass in all three engines. If an engine does not scroll a control that is fully under the header, change the skip condition to `rect.bottom <= 0 || rect.top >= innerHeight` (outside the viewport, not just under the header).

**c. Whole-pixel deltas, rounded towards "more visible" (approved).** `Math.floor` for upward and cap values, `Math.ceil` for downward overflow. Engines snap scroll offsets to device pixels, so a fractional delta can leave the label 0.5 px short of the cap and fail the `>=` check. Rounding this way can over-correct by under 1 px, which is invisible.

**d. Stop correcting when the user scrolls (approved).** A `wheel` or `touchstart` on `window` during a pending check cancels it (same cancel function as the next `focusin`). Listeners are passive and are removed on cancel. This prevents an instant jump fighting a user who has started scrolling (confirmed by QA). Keyboard scrolling keys are not listened for: while a control has focus they act on the control, and the next `focusin` cancels anyway.

Notes:

- Use `"instant"`, not smooth. This is now required, not a preference. Per CSSOM View, `behavior: "instant"` always jumps and ignores the CSS `scroll-behavior`; only `"auto"` defers to CSS. It also aborts any smooth scroll in progress, so the correction cannot race the browser's scroll. An instant jump meets `prefers-reduced-motion` without a check. Do not use `"smooth"` or `"auto"` here.
- The bottom check in step 4 means forward Tab, where the browser scrolls the field up from below, is never corrected twice.
- Keep `html { scroll-padding-top: var(--header-h) }`. It still handles anchors and forward Tab.

CSS-only alternative, to try first if preferred: `scroll-margin-top: 34px` (label line 20 px + `gap-1.5` 6 px + 8 px) on each control. It adds to the `scroll-padding-top` on `html`. In Tailwind that is `scroll-mt-[34px]` on every input, select and textarea. This makes the label part of the scroll target **when** the browser scrolls. It probably does not make the browser scroll a partly visible element, which is the actual bug, so I expect it to fail the acceptance check in at least one engine. Use it only if it passes in all three. Otherwise use the handler. Do not use both.

Do not add per-section `scroll-mt-*`. The DESIGN.md rule still applies to anchors.

### Acceptance (Chromium, Firefox, WebKit)

At 390x740, 1280x800, and 740x390 (header static):

1. Focus the submit button, then press Shift+Tab through every control up to `#name`. After each press, and after the scroll settles, check `label.getBoundingClientRect().top >= headerBottom + 8`, where `headerBottom` is `document.querySelector("header").getBoundingClientRect().bottom` (0 when static). For the submit button, check the button's top instead. Also check `control.getBoundingClientRect().bottom + parseFloat(getComputedStyle(control).scrollMarginBottom) <= window.innerHeight` (ring bottom in view).
   - 1a (guards addition b). At 390x740, focus `#email` so its label sits at the cap, then Shift+Tab to `#name`. `#name` starts fully under the header (its bottom is about 16 px above `headerBottom`). After the scroll settles, the label check above passes.
2. Repeat going forwards from the element before `#name`. Same checks, and the page does not move a second time after the browser's own scroll.
   - 2a (guards addition a). Scroll so only the top 10 px of `#message` shows above the fold, with its label in view, then Tab into it from `#garageSize`. After the scroll settles, the ring-bottom check passes, and the label check passes.
3. Click into a field that is already fully visible. The page does not move.
4. With `prefers-reduced-motion: reduce` emulated, any correction is instant.
5. (Guards "top wins".) At 390x150 (header static), Tab into `#message` from `#garageSize`. After the scroll settles, `label.getBoundingClientRect().top` is within 1 px of 8, and the ring-bottom check is waived for this case only.
6. (Guards addition d.) Shift+Tab to a control that triggers a correction, and start a wheel scroll (or touch drag) within 100 ms. The page follows the user and does not jump back when the browser's scroll ends.

---

## 4. Smooth scroll for in-page links

### Request

The owner asked that "Book a Rescue" in the Spring 2027 banner smooth-scroll to the contact form. Admin assumptions, not objected to by the owner:

- It applies to every in-page anchor link: banner CTA (`SpringBanner.tsx:17`), logo to `#hero` (`Navbar.tsx:36`), desktop nav links, desktop navbar CTA (`Navbar.tsx:67`), mobile menu items and mobile CTA (`Navbar.tsx:80-96`). The Hero and About "Book a Rescue" links (`Hero.tsx:27`, `About.tsx:39`) get it too, because they are the same kind of link. This matches the Pricing "Book {Package}" buttons, which already smooth-scroll with JS.
- `prefers-reduced-motion: reduce` gets an instant jump.
- Landing position does not change: the section top lands at the header bottom (`--header-h`, via the existing `html { scroll-padding-top }`).

### What the code does today (judged from code)

`src/index.css:47-49` already has `html:focus-within { scroll-behavior: smooth; }`, with a reduce override at lines 89-92. This only smooths a scroll while something on the page has focus. Whether a clicked link has focus depends on the engine: Chromium focuses a link on mouse-down, but Safari (macOS and iOS) and Firefox on macOS do not. So the banner CTA scrolls smoothly in Chrome and jumps in Safari. That is the instant jump the owner sees. Keyboard focus scrolls are already smooth everywhere, because focus is always inside `html` while tabbing.

### 4.1 Approach

In `src/index.css`, replace the `html:focus-within` rule at lines 47-49:

```css
@media (prefers-reduced-motion: no-preference) {
  html {
    scroll-behavior: smooth;
  }
}
```

In the reduce block (lines 89-101), delete the now-unused `html:focus-within { scroll-behavior: auto; }` (lines 90-92). Keep the `*, *::before, *::after { ... scroll-behavior: auto !important; }` rule as it is.

Why CSS and not a JS click handler: native anchor navigation stays as it is. The hash updates, `:target` works, the back button works, and the sequential focus starting point moves to the target. `scroll-padding-top` applies to smooth scrolls exactly as to instant ones. It is one rule and has no per-link code. A JS handler would have to rebuild all of that.

No component class changes are needed for the scroll itself. See 4.1a for one separate mobile-menu fix.

Interactions I checked:

**a. Mobile menu.** The panel is `absolute inset-x-0 top-full` inside the sticky header (DESIGN.md "Overlays from the header"). It is out of flow, so when it closes, document height and the target's position do not change. A closing panel mid-scroll cannot move the landing point. On click, Headless UI's in-panel `DisclosureButton` closes the panel and focuses the hamburger before the browser's default link action runs. The hamburger is inside the pinned header, so focusing it does not scroll. The click path works.

There is a separate bug that predates this item, found in `node_modules/@headlessui/react` 2.2.9 `disclosure.js`. An in-panel `DisclosureButton` calls `preventDefault()` on **Enter** and **Space**. So a keyboard user who presses Enter on "Contact" in the mobile menu closes the menu but goes nowhere. The acceptance check "mobile-menu path works" covers keyboard, so fix it here:

- Render the mobile items and the mobile CTA as plain `<a href={...}>` with `onClick={() => close()}`, taking `close` from the `DisclosurePanel` render prop (`{({ close }) => (...)}`). Keep every existing class. Do not use `CloseButton as="a"`: it is built on Headless `Button`, which adds `type="button"` to the `<a>`.
- Enter then follows the link natively (smooth scroll and hash update), and the click handler closes the panel.
- **Focus after a mobile-menu link (corrected 2026-12-29 after QA).** `close()` does focus the hamburger, but the fragment navigation that follows moves focus away: in all three engines focus ends on `<body>`, and the sequential focus navigation starting point is the target section. The next Tab goes to the first focusable element in that section (for `#contact`, `#name`). This is accepted as the intended behaviour, for tap and Enter alike. Reasons: it is exactly what the desktop nav links and every other in-page anchor do, so keyboard and screen-reader users get one model across breakpoints; the user asked to go to that section, so starting there is the right focus order (2.4.3) rather than sending them back to the header and making them Tab through the whole page; and with nothing focused, no ring is expected (2.4.7 only applies to a focused control). The closed panel is removed from the DOM, so focus cannot be left on a hidden element. Do not add code that forces focus back to the hamburger or onto the target.

**b. Pricing sticky-card observer** (`Pricing.tsx:67-115`). A smooth scroll through Pricing fires the observer on many frames instead of once. `stuck` changes only paint (border colour and shadow, per "Scroll-driven states never change layout"), so the extra callbacks cannot move the landing point. The 1,000,000 px bottom margin was added for instant jumps and is still correct. No change. `.reveal` uses `transform` and `opacity` only, so sections revealing mid-scroll do not shift layout either.

**c. Item 3 focus handler.** `scrollBy({ behavior: "instant" })` wins over CSS. CSSOM View defines `"instant"` as always instant, and only `"auto"` reads the CSS `scroll-behavior`. It is supported in current Chromium, Firefox and Safari (15.4+). It also aborts any smooth scroll in progress. So the CSS rule cannot animate or break the correction.

The real risk is the browser's own focus scroll, which is now smooth when motion is allowed (it already was, through `focus-within`). When a reverse-Tab target starts fully above the viewport, the browser scrolls to it with "nearest" alignment. That leaves the control top at `--header-h` and the label hidden under the header. Item 3's single `requestAnimationFrame` check runs one frame into that animation, sees nothing to fix yet, and never runs again. That is why I added step 6 to item 3: a second check on `scrollend`, with a 600 ms timer where `scrollend` is not supported. This makes item 3 correct whether or not the browser's scroll is smooth.

**d. `scrollIntoView` in `Pricing.tsx:193-200`.** This passes `"smooth"`, or `"auto"` under reduce. Under reduce, `"auto"` reads CSS, which is now `auto` (instant). With no-preference it passes `"smooth"` explicitly. Behaviour is unchanged and the code needs no change. It does not update the hash, because it is a button, not a link. Leave that as it is.

**e. Keyboard focus scrolling in general.** With this rule, every focus-induced scroll is smooth in Chromium and Firefox when motion is allowed, and Safari follows CSS for focus scrolls too. This is acceptable:
- It is already the behaviour today through `html:focus-within`, so keyboard users see no change.
- Focus scrolls are short, usually one field or one card.
- Users who ask for reduced motion get instant scrolls.
- Item 3 step 6 removes the one functional problem it caused.

Find-in-page (Ctrl/Cmd+F) and scroll restoration on reload may also animate in some engines. Both are acceptable for the same reasons.

### 4.2 URL hash

Yes, it keeps updating as it does now (`#contact`, `#pricing` and so on). Native anchor navigation does this, and it keeps links shareable and the back button working. The logo link sets `#hero`, which is also unchanged.

### 4.3 Acceptance (Chromium, Firefox, WebKit, at 390x740 and 1280x800)

Run each check twice: with `prefers-reduced-motion` emulated as `no-preference` and as `reduce`.

1. **Smooth vs instant.** Click each link: banner CTA, logo (scroll down first), each desktop nav link and the navbar CTA at 1280, each mobile menu item and the mobile CTA at 390, plus the Hero and About CTAs. With no-preference, `window.scrollY` sampled on each `requestAnimationFrame` takes several intermediate values over at least about 150 ms. With reduce, it reaches its final value in the first frame after the click. `getComputedStyle(document.documentElement).scrollBehavior` is `smooth` and `auto` respectively.
2. **Landing.** After the scroll ends (`scrollend` event, or no change for 3 frames), `Math.abs(target.getBoundingClientRect().top - document.querySelector("header").getBoundingClientRect().bottom) <= 2`. For `#hero`, `window.scrollY <= 2` is also acceptable. At 740x390, as a spot check, the header is static, so check `target.getBoundingClientRect().top <= 2`.
3. **URL.** `location.hash` matches the link's `href` after each click. Back returns to the previous hash.
4. **Mobile menu, pointer and keyboard (390x740).** Open the menu, tap "Contact": the panel closes, the page scrolls (smooth or instant per the setting) and lands as in check 2. Repeat for every item. Then repeat with the keyboard: Tab to the hamburger, Enter, Tab to each item, Enter. Same result. Before the 4.1a fix, the keyboard path does nothing. Focus after each activation is checked in item 6, check 8.
5. **Item 3, no conflict.** Re-run all item 3 acceptance checks with no-preference emulated. They must pass in both motion settings. Add one case: scroll so `#name` and its label are fully above the viewport, focus the submit button, and press Shift+Tab until `#name` is focused. After the scroll settles, the label top is at least `headerBottom + 8`.
6. **Pricing.** "Book {Package}" still scrolls to `#contact` smoothly (instant under reduce) and lands per check 2. The sticky card headers still show the stuck state only while pinned.

### 4.4 DESIGN.md

Updated: the "Motion" rule for in-page scrolling, the "Layering and scroll" anchor bullet, and the focused-field rule. See the list below.

---

## 5. Contact-form field focus indicator (WCAG 2.2: 2.4.7, 1.4.11; also meets 2.4.13)

Closes DESIGN.md Inconsistency 5 for the contact form. Judged from code only (`src/components/Contact.tsx` in the working tree, Tailwind v4 source in `node_modules/tailwindcss/dist/lib.js`).

### Problem

Every field in `Contact.tsx` (`#name`, `#email`, `#phone`, `#package`, `#garageSize`, `#message`, `#photos`) uses `outline-none focus:border-brand-green`. The only focus cue is a 1 px border change to `brand-green`, which is 2.04:1 against the white page and field. That is below the 3:1 needed for a focus indicator under 1.4.11 (non-text contrast). It also fails 2.4.13 Focus Appearance. Note that 2.4.13 is level AAA in WCAG 2.2, so it is not required for AA, but the fix below meets it anyway. `outline-none` also removes the indicator in Windows forced-colours mode, where border colours are overridden.

### Decision: black outline on keyboard focus plus a green border on any focus

Both parts use existing tokens only. No palette change.

1. **`brand-black` outline, 2 px, offset 2 px, on `:focus-visible`.** This is the indicator that meets the contrast rules. It is 16.30:1 against white on both sides: the 2 px offset gap shows the page (`background`, white), and the field is `brand-fff`. It follows `rounded-lg` in all current engines. It is the same shape as the banner CTA ring (2 px, offset 2 px, see "Outline button (on dark)"), in the dark-surface colour, so focus looks the same across the site: a crisp ring the colour of the opposite surface.
2. **`brand-green-btn` border on `:focus`.** This keeps today's "this field is active" cue for mouse and touch users, including on the select and file input, where engines do not match `:focus-visible` on click. It moves from `brand-green` (2.04:1, against the rule "never use `brand-green` on white") to `brand-green-btn` (3.21:1 against white, 2.59:1 change from the `gray-200` rest border). This is an existing token in a new place, allowed under option A. It is a supporting cue, not the conforming indicator.

Why not the alternatives:

- **`brand-green-btn` ring alone:** 3.21:1 passes, but only just, and only against pure white. It leaves no margin for anti-aliasing on the rounded corners, and green-on-white rings read as decoration next to the green buttons and pills.
- **Black outline on `:focus` instead of `:focus-visible`:** this would put a heavy black ring on the select and file input on every mouse click, which is not how the site behaves today. Text fields get the outline on click anyway (see the table below), so nothing is lost by using `:focus-visible`.

### Behaviour by field type and input method

| Field | Keyboard focus | Mouse / touch focus |
|---|---|---|
| Text inputs (`#name`, `#email`, `#phone`) and `#message` (textarea) | Black outline + green border | Black outline + green border. All three engines match `:focus-visible` on text-entry fields after a click. |
| Selects (`#package`, `#garageSize`) | Black outline + green border | Green border only. This matches today's behaviour (border change only). |
| File input (`#photos`) | Black outline + green border. The outline wraps the whole control, including the green "Choose files" button. | Green border only, where the engine focuses the input on click. |
| File input, disabled (3 photos added) | Not focusable. No change. `disabled:opacity-50` stays. | Same |

States: there is no hover, error (`aria-invalid`) or loading style on fields today, and this item adds none. Placeholder colour is unchanged.

### Exact classes

Change only the parts shown. Remove `outline-none`. In Tailwind v4, `outline-none` sets `--tw-outline-style: none`, and `focus-visible:outline-2` reads `outline-style: var(--tw-outline-style)`. So if `outline-none` stays, the outline never shows. Do not swap it for `outline-hidden` either. With no outline class, the rest state is the UA default `outline-style: none`. The utility below replaces the UA focus ring.

Added to every field: `bg-brand-fff outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2`

- `bg-brand-fff` pins the field background to white, so the 16.30:1 ratio does not depend on the UA `Field` colour. This matters most for the `appearance-none` selects in WebKit.
- `outline-brand-black` sets the outline colour at rest (Motion rule: outline colour is never only under `focus-visible:`).
- `scroll-mb-1` (4 px scroll margin) makes the browser's own focus scroll include the outline below the field. See "Item 3 and the outline" below.

Text inputs `#name`, `#email`, `#phone` and textarea `#message`:

```
rounded-lg border border-gray-200 bg-brand-fff px-4 py-2.5 text-sm text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2
```

Selects `#package`, `#garageSize` (the chevron SVG is unchanged):

```
w-full appearance-none rounded-lg border border-gray-200 bg-brand-fff px-4 py-2.5 pr-10 text-sm text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2
```

File input `#photos`:

```
rounded-lg border border-gray-200 bg-brand-fff px-4 py-2.5 text-sm text-brand-black outline-brand-black scroll-mb-1 focus:border-brand-green-btn focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 file:mr-4 file:rounded-md file:border-0 file:bg-brand-green file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand-black
```

**No motion.** Fields carry no `transition-*` class, and none may be added. The outline and the border change appear in full in the first frame (new Motion rule in DESIGN.md).

The submit button, the "Remove" photo buttons and the navbar menu button are covered by item 6.

### Ratios

| Pair | Ratio | Needed |
|---|---|---|
| Outline `brand-black` `#231f20` vs page `background` / `brand-fff` `#ffffff` (offset gap and outside) | 16.30:1 | 3:1 (1.4.11) |
| Outline `brand-black` vs field `brand-fff` | 16.30:1 | 3:1 |
| Focused vs unfocused pixels in the outline area (white to `#231f20`) | 16.30:1 | 3:1 (2.4.13, AAA) |
| Outline area | 2 px solid around the whole perimeter | at least a 2 px perimeter (2.4.13) |
| Focus border `brand-green-btn` `#6a9e2f` vs white | 3.21:1 | Supporting cue only |
| Focus border `brand-green-btn` vs rest border `gray-200` `#e5e7eb` | 2.59:1 | Supporting cue only |

In forced-colours mode the outline colour becomes the system `CanvasText` colour and stays solid and visible.

### Layout check

The outline takes no layout space. It extends 4 px (2 offset + 2 width) outside the border box.

- Above: the label sits `gap-1.5` (6 px) above the field, so the outline's top edge is 2 px below the label. They do not overlap.
- Between fields: `gap-6` (24 px), so neighbouring outlines never touch.
- Sides: the form sits inside `px-6` (24 px), and no ancestor has `overflow: hidden` (`.reveal` uses `transform` and `opacity` only), so nothing clips the outline.

### Item 3 and the outline

- **Top edge.** The item 3 handler measures `min(label.top, control.top)`, which is the label top. The outline's top edge is at `control.top - 4`, and the label's bottom is at `control.top - 6`. So whenever the label top is at `headerBottom + 8` or lower, the outline top is at least `headerBottom + 30`. The handler needs no change.
- **Bottom edge.** On forward Tab the browser scrolls a field up from below with "nearest" alignment, which puts the border box flush with the viewport bottom and would clip the bottom 4 px of the outline. `scroll-mb-1` adds 4 px of scroll margin below each field, so the whole outline is in view. This is not the `scroll-mt-[34px]` alternative rejected in item 3, and it does not affect anchors or the item 3 handler.

### Acceptance (Chromium, Firefox, WebKit, at 390x740 and 1280x800)

WebKit note: Safari on macOS only Tab-focuses text fields by default. Turn on Safari > Settings > Advanced > "Press Tab to highlight each item" (or use Option+Tab) to reach the selects and the file input. Playwright WebKit tabs to every control.

1. **Keyboard ring.** Tab to each of the seven fields. For each, `getComputedStyle(el)` gives `outlineStyle: "solid"`, `outlineWidth: "2px"`, `outlineOffset: "2px"`, `outlineColor: "rgb(35, 31, 32)"`, `borderTopColor: "rgb(106, 158, 47)"` and `backgroundColor: "rgb(255, 255, 255)"`. A screenshot shows a black rounded ring with a white gap on all four sides.
2. **Rest state.** Blur the field: `outlineStyle: "none"` and the border is back to `gray-200`.
3. **Mouse.** Click each text input and the textarea: ring and green border, as in check 1. Click each select (then press Escape to close it) and the file input (cancel the picker): green border, and `outlineStyle: "none"` where the engine does not match `:focus-visible`. Either result is acceptable for selects and the file input, as long as the green border shows whenever the field has focus.
4. **No animation.** `getComputedStyle(el).transitionDuration` is `"0s"` on every field. In the animations panel or a performance recording, focusing a field shows no `outline-*` or `border-color` transition. The ring is in its final colour in the first painted frame after `focus()`.
5. **Disabled file input.** With 3 photos attached, Tab skips `#photos`.
6. **Forced colours.** Chromium with `forced-colors: active` emulated: the ring is visible on each field.
7. **Item 3 still holds, outline included.** Re-run every item 3 acceptance check, and item 4.3 check 5, with this item built. On top of the existing checks, for each field after each Tab and Shift+Tab press, and after the scroll settles: `el.getBoundingClientRect().top - 4 >= headerBottom + 8` (outline top clear of the header), and `el.getBoundingClientRect().bottom + 4 <= window.innerHeight` (outline bottom inside the viewport). At 740x390 `headerBottom` is 0. The bottom check is waived only in item 3 check 5 (viewport too short for label and ring, "top wins"); it is never waived at 390x740, 1280x800 or 740x390.
8. **No layout change.** Field sizes and positions are the same, to the pixel, as before this item: compare `getBoundingClientRect()` for each field before and after.

---

## 6. Button focus rings: navbar menu, submit, "Remove" photo (WCAG 2.2: 2.4.7, 1.4.11, 2.5.8)

> **Approved by the owner, 2026-12-29:** all three controls get a `brand-black` ring. Colour rule option A: existing tokens only, no palette change.

Closes the rest of DESIGN.md Inconsistency 5. Judged from code only, with no screenshot: `src/components/Navbar.tsx` and `src/components/Contact.tsx` in the working tree, `src/App.tsx` (no section background around `#contact`, so it sits on `body` `background`, white), and `src/index.css` (no global `outline` or `forced-colors` rules).

### Problem

| Control | File | Today | Why it fails |
|---|---|---|---|
| 6a. Navbar mobile menu button (`DisclosureButton`, "Toggle navigation menu") | `Navbar.tsx`, the `DisclosureButton` in the "Mobile: hamburger" block | `focus:outline-2 focus:outline-brand-green` | 2.04:1 against the white navbar. Needs 3:1 (1.4.11). Also shows on every tap, because it uses `:focus`. |
| 6b. Contact submit button ("Book a Rescue") | `Contact.tsx`, `<button type="submit">` | No outline classes. UA default ring | The UA ring differs by engine (Chromium 2 px auto ring in a dark/white pair, Firefox and Safari a blue-ish auto ring). Its colour and contrast are not under our control, and it does not match the fields or the banner. |
| 6c. "Remove" photo buttons | `Contact.tsx`, `<button type="button">` inside each photo `<li>` | No outline classes. UA default ring | Same as 6b. Also the button box is only 16 px tall (`text-xs` line box), below the house 24 by 24 px target rule. |

### Decision

Every control gets the same ring as the form fields and the banner CTA: a **2 px solid `brand-black` outline on `:focus-visible`**, colour set at rest, never animated. The offset is 2 px (`outline-offset-2`) on 6a and 6b, as on fields and the banner. 6c is the one exception, at 0 px, for the reason given under 6c.

Why `brand-black` everywhere: all three controls sit on white (`brand-fff` navbar, white page), where `brand-black` is 16.30:1. It is the ring colour already used for fields, so focus looks the same across the white parts of the site. White rings (`brand-fff`) stay reserved for the dark banner surface. None of the three controls sits on a dark or green surface, so no fallback token is needed. The numbers are in the ratio table below.

Why `:focus-visible` and not `:focus`: this matches fields and the banner. The ring shows for keyboard focus, and for programmatic focus that follows keyboard use (for example Headless UI moving focus to the menu button after a keyboard close; after a mobile menu link, focus then moves on to the page, see 4.1a). It does not show on a mouse click or tap. This is a deliberate change for 6a, which shows a (failing) green ring on every tap today.

### 6a. Navbar mobile menu button

Remove: `focus:outline-2 focus:outline-brand-green`. There is no `outline-none` and no `transition-*` class on this button, so nothing else needs removing. Do not add a transition for the hover background.

New `className` for the `DisclosureButton`:

```
group relative inline-flex items-center justify-center rounded-md p-2 text-brand-grey outline-brand-black hover:bg-brand-black/5 hover:text-brand-black focus-visible:outline-2 focus-visible:outline-offset-2
```

- Size: `p-2` + `size-6` icon = 40 by 40 px. Passes 2.5.8.
- Ring position: the button is vertically centred in the `h-16` navbar, 12 px from its top and bottom. The ring reaches 4 px outside the button (2 px offset + 2 px width), so it stays 8 px inside the navbar, clear of the dark banner above and the 1 px bottom border. On the left, the button sits at the inner edge of `px-4` (16 px), so the ring stays 12 px inside the viewport at 320 px wide.
- Hover while focused: the `brand-black/5` fill (about `#f4f4f4`) is inside the button. The 2 px offset gap still shows the white navbar, so the ring keeps its 16.30:1 edge.
- Menu open: the panel opens below the navbar (`top-full`), so it never covers the ring.
- Headless UI adds `data-focus`, `data-hover` and `data-open` attributes but no inline outline styles, so nothing overrides these classes.

### 6b. Contact submit button

Keep `transition-opacity`. It transitions `opacity` only (Tailwind v4 sets `transition-property: opacity`), never `outline-*`, so the ring colour cannot animate. There is no `outline-none` to remove.

New `className`:

```
self-start rounded-lg bg-brand-green px-8 py-3 text-sm font-semibold text-brand-black outline-brand-black scroll-mb-1 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50
```

- Size: `py-3` + 20 px line = 44 px tall. Passes 2.5.8.
- Behind the ring: the 2 px offset gap and the area outside both show the white page (`background`). The green fill is never directly behind the ring. Even where the ring is next to the green, `brand-black` on `brand-green` is 7.98:1.
- **Opacity and the ring.** `opacity` applies to the whole element, outline included. Hovering a focused button fades the ring to 90% (about `#393536`, 12.1:1 on white) over 150 ms. This is accepted: focusing never triggers the change, so the ring still appears in full in the first frame. The ring's colour property never transitions, and it stays far above 3:1. Do not swap the primary button's hover to a colour change to avoid this. That would change the system-wide primary button, which is a separate decision.
- `scroll-mb-1` (4 px) keeps the ring's bottom edge in view when the browser scrolls the button up from below on forward Tab. This is the same reason as for the fields in item 5.
- Loading and disabled (`isLoading`): `disabled:opacity-50`, and the button is not focusable. See "Found, not fixed" below for what happens to focus when it becomes disabled.

### 6c. "Remove" photo buttons

There is no `outline-none` and no `transition-*` to remove (`hover:underline` does not animate).

New `className`:

```
-m-1 shrink-0 rounded p-1 text-xs font-medium text-red-700 outline-brand-black scroll-mb-1 hover:underline focus-visible:outline-2 focus-visible:outline-offset-0
```

- **Target size, layout-neutral.** `p-1` grows the button box to 24 px tall (16 px line + 2 x 4 px) and about 53 px wide. `-m-1` cancels that in layout, so the row height, the filename's truncation and the button's text position stay exactly the same. This meets the house 24 by 24 px rule outright. It already met 2.5.8 through the spacing exception: neighbouring Remove buttons are 42 px apart, centre to centre.
- **Offset 0, not 2: why this differs from fields and the banner.** The `<li>` has `py-2` (8 px). The 24 px button box already uses 4 px of that. A 2 px offset plus a 2 px ring would use the other 4 px, putting the ring flush against the row's `gray-200` border, where it would read as a thicker border instead of a focus ring. At offset 0 the ring sits 2 px inside the row border. The `p-1` padding then gives a 4 px gap between the text and the ring, which is about the same as the gap on the other controls.
- `rounded` (4 px) keeps the ring corners soft, in line with the `rounded-md`/`rounded-lg` of the other controls, and in scale with 12 px text.
- Behind the ring: the `<li>` has no background, so it is the white page. The button itself is transparent, so the inside edge of the ring is also white.
- `scroll-mb-1` as in 6b.
- `focus-visible:outline-offset-0` is explicit, so the computed offset does not depend on any UA `:focus-visible` default.

### Ratios (WCAG relative luminance, computed from `src/index.css` tokens)

| Control | Ring | Directly behind the ring (offset gap and outside) | Ratio | Needed |
|---|---|---|---|---|
| 6a | `brand-black` `#231f20` | navbar `brand-fff` `#ffffff` | 16.30:1 | 3:1 |
| 6a, hover while focused | `brand-black` | offset gap is still `brand-fff`; the button's hover fill `brand-black/5` (about `#f4f4f4`) is 2 px away | 16.30:1 (gap), 14.8:1 (vs hover fill) | 3:1 |
| 6b | `brand-black` | page `background` white | 16.30:1 | 3:1 |
| 6b, next to the fill | `brand-black` | `brand-green` `#8dc63f` (not adjacent, 2 px gap) | 7.98:1 | 3:1 |
| 6b, hover while focused (element at `opacity: 0.9`) | about `#393536` | white | 12.1:1 | 3:1 |
| 6c | `brand-black` | white `<li>` interior (outside) and transparent button over white (inside) | 16.30:1 | 3:1 |
| All | focused vs unfocused pixels in the ring area (white to `#231f20`) | | 16.30:1 | 3:1 (2.4.13, AAA, met anyway) |

Dark or green surfaces: none of the three rings sits on one, at any breakpoint or in any state. The only dark surface is the banner, and the menu button's ring stays 8 px inside the white navbar below it. So `brand-black` passes everywhere it is used, and no fallback token is needed. If a later change puts one of these controls on `brand-black` or `brand-green`, use `outline-brand-fff` on dark (16.30:1, as on the banner) and keep `outline-brand-black` on green (7.98:1).

No palette change: every class here maps to an existing token (`brand-black`, `brand-fff`, `brand-green`, `brand-grey`) or to a Tailwind default already in use (`red-700`, `gray-200`). No token is added or edited in `src/index.css`.

### States

| State | 6a menu button | 6b submit | 6c Remove |
|---|---|---|---|
| Rest | No ring (`outline-style: none`) | No ring | No ring |
| Hover | `brand-black/5` fill, icon `brand-black` (unchanged) | 90% opacity, 150 ms fade (unchanged) | Underline (unchanged) |
| Keyboard focus | Ring, first frame | Ring, first frame | Ring, first frame |
| Mouse / touch focus | No ring (was green ring) | No ring | No ring |
| Hover + keyboard focus | Ring + hover fill | Ring at 90% opacity (12.1:1) | Ring + underline |
| Disabled / loading | n/a | `opacity-50`, "Sending...", not focusable | n/a |
| Menu open (`data-open`) | Same ring rules | n/a | n/a |

### Item 3 and the ring

- **Top edge.** The item 3 handler keeps a button's own top at `headerBottom + 8` or lower (buttons have no label, `button.labels` is empty). The ring reaches 4 px above the box on 6b and 2 px on 6c, so it is at least 4 px clear of the header. The handler needs no change.
- **Bottom edge.** `scroll-mb-1` on 6b and 6c, as described above.
- 6a is inside the pinned header, so focusing it never scrolls.

### Found, not fixed (recorded under DESIGN.md Inconsistency 9)

- **Focus is lost when a focused control goes away.** Pressing Enter on submit disables it while sending, and pressing Enter on Remove deletes that button. In both cases focus falls back to `<body>` (the focus fixup rule), so a keyboard user's next Tab starts from the top of the page. The ring itself is not affected. This needs its own small spec: move focus to the status message, or to the file input or the next Remove button. It is not part of item 6.
- **Primary buttons in forced-colours mode.** Forced colours replace the green fill with the system button colour, and the buttons have no border, so the button's edge can disappear at rest and it reads as plain text. The focus ring still shows. A common fix is `border border-transparent` with matching padding; that needs a layout check, so it is not part of item 6.

### Acceptance (Chromium, Firefox, WebKit)

At 390x740 for 6a, and at 390x740 and 1280x800 for 6b and 6c. For 6c, attach 1 or 2 photos first, so `#photos` stays enabled and at least one Remove button exists. WebKit on macOS Safari: turn on "Press Tab to highlight each item" (or use Option+Tab) to reach buttons. Playwright WebKit tabs to every control.

1. **Computed ring.** Tab to each control. `getComputedStyle(el)` gives:
   - 6a and 6b: `outlineStyle: "solid"`, `outlineWidth: "2px"`, `outlineOffset: "2px"`, `outlineColor: "rgb(35, 31, 32)"`.
   - 6c: `outlineStyle: "solid"`, `outlineWidth: "2px"`, `outlineOffset: "0px"`, `outlineColor: "rgb(35, 31, 32)"`, and `el.getBoundingClientRect().height >= 24`, `width >= 24`.
   A screenshot shows a black ring following the rounded corners, with a white gap on 6a and 6b.
2. **Rest and pointer.** Blur: `outlineStyle: "none"`. Click or tap each control: `outlineStyle: "none"` while it has focus. On 6a, the old green ring no longer shows on tap. `outlineColor` reads `rgb(35, 31, 32)` at rest too, which proves the colour is set at rest.
3. **Contrast.** In a screenshot of each focused control, sample a ring pixel on a straight edge and the pixel directly outside it, and the pixel in the offset gap (6a, 6b). Each pair is at least 3:1. Expected: 16.30:1 for 6a, 6b and 6c at rest, at least 12:1 for 6b while hovered. Repeat 6a while hovered.
4. **No animation.** 6a and 6c: `getComputedStyle(el).transitionDuration` is `"0s"`. (`transitionProperty` reads `"all"` there, because that is the CSS initial value; at 0 s nothing animates.) 6b: `transitionProperty` is `"opacity"`, with no `outline`, `outline-color` or `all`. In the animations panel or a performance recording, focusing each control shows no transition, and `outlineColor` is already `rgb(35, 31, 32)` when read in the same frame as `el.focus()` after a keyboard event.
5. **Forced colours.** Chromium with `forced-colors: active` emulated (DevTools > Rendering), and Firefox with high-contrast colours forced (Settings > Colours > "Manage colours" > Override "Always"), on Windows if possible: Tab to each control. The ring is visible as a solid 2 px line in the system `CanvasText` colour. WebKit has no forced-colours mode on macOS, so this check is Chromium and Firefox only. Record that in the QA report.
6. **Layout unchanged.** `getBoundingClientRect()` of each photo `<li>`, the filename `<span>` and the submit button is the same, to the pixel, before and after this item. The Remove button's own box grows by 4 px on each side, which is expected.
7. **Item 3 still holds.** Re-run the item 3 checks for the submit button and the Remove buttons in both Tab directions, in both motion settings. After the scroll settles: `rect.top - 4 >= headerBottom` for submit and `rect.top - 2 >= headerBottom` for Remove (ring top clear of the header), and `rect.bottom + 4 <= window.innerHeight` for submit and `rect.bottom + 2 <= window.innerHeight` for Remove (ring bottom in the viewport). At 740x390, `headerBottom` is 0.
8. **Menu flow (rewritten 2026-12-29, see 4.1a).** 390x740, both motion settings:
   1. Tab to the menu button: ring as in check 1. Press Enter: the panel opens, focus stays on the button, the ring still shows, and `aria-expanded` is `"true"`.
   2. Tab to "Contact" and press Enter. The panel closes (button `aria-expanded="false"`, no `[id^="headlessui-disclosure-panel"]` in the DOM), and the page lands per 4.3 check 2 with `location.hash === "#contact"`.
   3. After the scroll settles: `document.activeElement === document.body`, and no element in the document matches `:focus-visible` (nothing shows a ring, including the menu button).
   4. Press Tab once: `document.activeElement` is the first focusable element inside the target, here `#name`. The item 3 checks pass for it.
   5. Repeat 2 to 4 for "About" (next Tab lands on the first focusable element inside `#about`, the About "Book a Rescue" link), "Pricing" (first focusable element inside `#pricing`) and the mobile CTA (`#name`). General rule: the next Tab lands on the first focusable element in DOM order at or after the target section's start.
   6. Repeat with taps instead of keys: same result for 2 to 4, and no ring at any point.
   7. Compare with the desktop nav at 1280x800: Tab to "Contact", Enter. Steps 3 and 4 give the same result. The mobile and desktop paths must match.

---

## Build order for the developer

1. Item 2, `SpringBanner.tsx` (one class string).
2. Item 1, approved 2026-12-29: pill text in `Hero.tsx`, `About.tsx`, `Pricing.tsx` and `Contact.tsx`; the About accent and stats; the Pricing `CheckIcon`.
3. Item 3, the `focusin` handler in `Contact.tsx`, including step 6 (second check on `scrollend`).
4. Item 4: the `src/index.css` scroll rule (4.1), then the mobile-menu keyboard fix in `Navbar.tsx` (4.1a).
5. Item 5, the seven field class strings in `Contact.tsx`. Then run the item 5 acceptance, including the item 3 re-check.
6. Item 6, three class strings: the navbar `DisclosureButton` (6a), the submit button (6b) and the Remove button in the photo list (6c). Then run the item 6 acceptance, including the item 3 re-check for the buttons.

## DESIGN.md changes made with this spec

- Pill component: text is `text-brand-black`.
- Colour rules: small text is never green on white. Pills use `brand-black` text.
- Outline button on dark: new class string, and a rule against `transition-colors` on anything with a focus outline.
- Motion: list transition properties explicitly where a focus outline exists.
- Layering and scroll: rule for focused form fields in both Tab directions.
- Inconsistencies 2 and 3: fix specified here, approved by the owner 2026-12-29 (option A). Mark them resolved after QA confirms the build.
- Pill component: "on hold" note removed, approved 2026-12-29.
- Form field (item 5): new class string with the `brand-black` focus-visible outline and the `brand-green-btn` focus border. `outline-none` removed.
- Motion (item 5): focus indicators on form fields never animate. Fields carry no `transition-*`.
- Inconsistency 5: fix specified for the contact-form fields (item 5) and for the navbar menu, submit and Remove buttons (item 6). Every control named there now has a fix specified.
- Primary button (item 6): focus-visible `brand-black` ring classes added, with the note on `hover:opacity-90`.
- New component entries (item 6): "Icon button (navbar menu)" and "Inline text action (Remove)".
- Motion (item 6): `transition-opacity` is allowed on a control with a focus ring, because it never animates the outline colour.
- Inconsistency 9 (new, item 6): focus is lost when a focused button is disabled or removed. Recorded, not fixed.
- Palette: unchanged. No token added, removed or edited.
- Motion (item 4): in-page scrolling is smooth through one global CSS rule under `prefers-reduced-motion: no-preference`. Programmatic scrolls that correct a position use `behavior: "instant"`.
- Layering and scroll: the anchor bullet now describes the item 4 rule. The focused-field rule now requires a second check after the browser's scroll ends.
- Layering and scroll (2026-12-29, after QA): the focused-field rule now covers the downward correction including the scroll margin, "top wins" when both cannot fit, the skip for fully hidden controls, whole-pixel rounding, and cancelling on wheel or touch (item 3 "As built" a to d).
- Overlays from the header (2026-12-29, after QA): focus after a mobile-menu link follows native anchor behaviour (focus on `<body>`, next Tab starts at the target), the same as desktop. 4.1a and item 6 check 8 rewritten.
