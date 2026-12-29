# Spec: 1200x630 social preview image, and black pill outline

Status: ready to build
Date: 2026-12-29
Branch: `feat/social-image-pill-outline` (base `9d1a1e6`)
Judged from: code only, with no screenshot. I read `index.html`, `src/index.css`, `vercel.json`, `vite.config.ts`, `package.json`, `public/gr-logo.png` (viewed), `public/hero.svg`, and the four pill lines in `Hero.tsx`, `About.tsx`, `Pricing.tsx` and `Contact.tsx` at `9d1a1e6`. I have not rendered the image. Text widths below are estimates for Geist and are checked in acceptance.

Both items were requested and approved by the owner on 2026-12-29. Palette rule (unchanged from option A): existing tokens only. No colour is added or edited.

The two items are independent. Build order is at the end.

---

## 1. Social preview image (Open Graph and X)

### Problem

`og:image` and `twitter:image` point at `https://www.thegaragerescue.com/gr-logo.png`, a 777x230 logo (3.38:1). Platforms render previews at about 1.91:1, so the logo is letterboxed small or cropped, and `twitter:card` is `summary`, which shows a small square thumbnail. The preview says nothing about Spring 2027.

### Canvas

- 1200 x 630 px, 1x (no retina doubling). This is the size Facebook, LinkedIn, Slack, Discord and X recommend for large cards.
- Background `brand-fff` `#ffffff`, the site's page surface. Reason: the logo is a black wordmark on transparency and only works on white.
- One `brand-black` band along the bottom, reusing the announcement banner's dark surface (DESIGN.md: "Reuse it for any future site-wide notice rather than adding a new colour").

### Safe zones

| Zone | Area on the canvas | Rule |
|---|---|---|
| Full image | x 0-1200, y 0-630 | Shown by Facebook, LinkedIn, Slack, Discord, iMessage large preview |
| X `summary_large_image` (2:1) | x 0-1200, y 15-615 (centred 1200x600) | X crops 15 px top and bottom |
| Content safe area | x 60-1140, y 45-585 | All text and the logo must sit inside this |
| Square centre crop | x 285-915, y 0-630 (630x630) | Some apps (WhatsApp small preview, some iMessage and Teams layouts) show a centre square |

Square-crop risk, accepted: the logo (x 296-904) and the band line (about x 337-863) fit inside the square. The headline and subline (about 850 px wide) do not, so a square crop shows their middle only. These apps print `og:title` ("... Now Booking Spring 2027 ...") next to the thumbnail, so the message still gets through. Making the headline fit 630 px would mean 2 lines at about 44 px, which reads worse in the common 1.91:1 layout.

### Layout (exact positions, top-left origin, px)

| Element | Box (x, y, w, h) | Content and style |
|---|---|---|
| Background | 0, 0, 1200, 630 | `brand-fff` `#ffffff` |
| Logo | 296, 80, 608, 180 | `public/gr-logo.png` scaled from 777x230 to 608x180 (factor 0.7825, aspect kept), centred horizontally. Downscaled only, so no blur |
| Headline | 60, 300, 1080, 72 (text centred) | "Now booking **Spring 2027**". Geist 700, 64 px, line-height 72 px, letter-spacing -0.025em (`tracking-tight`). "Now booking" `brand-black`, "Spring 2027" `brand-green-btn`. One line |
| Subline | 60, 388, 1080, 40 (text centred) | "Garage cleaning & cleanout in Ottawa & Gatineau". Geist 500, 32 px, line-height 40 px, `brand-grey`. One line |
| Band | 0, 510, 1200, 120 | `brand-black` `#231f20`, full width, no radius |
| Band text | 60, 544, 1080, 36 (text centred) | "Free quotes at **thegaragerescue.com**". Geist 600, 28 px, line-height 36 px. "Free quotes at" `brand-fff`, "thegaragerescue.com" `brand-green`. One line. Its centre (y 562) is the centre of the band area X keeps (510-615) |

Vertical rhythm: 80 top margin, 40 logo to headline, 16 headline to subline, 82 subline to band. No other decoration: no shadow, no gradient, no `hero.svg` (the shield is already in the logo).

Rendered size check: at a typical 500 px preview width (scale 0.42), the headline is about 27 px, the subline 13 px and the band text 12 px, all legible.

### Copy

Every phrase is already on the site (`index.html` title and description, the banner):

- "Now booking Spring 2027" (title, description, banner)
- "Garage cleaning & cleanout" (title) and "Ottawa & Gatineau" (description)
- "Free quotes" (description)
- "thegaragerescue.com", the canonical domain without `www.` and without `https://`, so it reads as an address

Not used, to keep it short: "same-week scheduling" and "100% satisfaction guaranteed". Both are in the description, which platforms print under the image.

> **Owner to confirm the image copy** (three lines above, plus the alt text). It makes no new claims, but it is new wording on a public asset. Build can go ahead; changing a word later is a one-line edit to the source and a re-render.

### Colour and contrast (WCAG relative luminance, from `src/index.css` tokens)

| Pair | Ratio | Text size | Needed | Result |
|---|---|---|---|---|
| `brand-black` on `brand-fff` (headline) | 16.30:1 | 64 px bold | 3:1 | Pass |
| `brand-green-btn` on `brand-fff` ("Spring 2027") | 3.21:1 | 64 px bold (large) | 3:1 | Pass |
| `brand-grey` on `brand-fff` (subline) | 6.99:1 | 32 px medium (large) | 3:1 | Pass, also passes 4.5:1 |
| `brand-fff` on `brand-black` (band) | 16.30:1 | 28 px semibold (large) | 3:1 | Pass, also passes 4.5:1 |
| `brand-green` on `brand-black` (domain) | 7.98:1 | 28 px semibold | 3:1 | Pass, also passes 4.5:1 |

This follows the DESIGN.md colour rules: green on white is `brand-green-btn` at large sizes only, and on `brand-black` the text is `brand-fff` with `brand-green` accents. `brand-green` is never on white. WCAG does not apply to the image itself the way it does to page text, but the ratios hold at preview scale too.

### Typography

Geist Variable, the site font, from `node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2` (already installed). Weights 700, 500 and 600, as above. No other font. The render must fail rather than fall back to a system font (see "How to produce it").

### File

- Path: `public/og-image.png`. Vite copies it to `dist/og-image.png`, served at `https://www.thegaragerescue.com/og-image.png`. `vercel.json` only rewrites `/api/(.*)`, so nothing intercepts it.
- Format: PNG, 24-bit, no alpha needed. Reason: flat colours and sharp text; JPG would add ringing around the text.
- Size: exactly 1200 x 630 px. Target under 300 KB; I expect well under 150 KB for this flat artwork. If it is over 300 KB, run it through a lossless optimiser (for example `oxipng -o 4` or ImageOptim) if one is installed. Do not switch to JPG without asking me.
- No SVG: Facebook, X, LinkedIn and Slack scrapers do not accept SVG for `og:image`.
- If the image changes later, give it a new filename (for example `og-image-2028.png`) and update both meta tags, because scrapers cache by URL for days to weeks.

### How to produce it (reproducible)

Source: `design/mockups/og-image.html`. It is the single source of the artwork, with every position and colour above already in it. The developer renders it and does not copy or edit it. Changes to the artwork go through a design spec.

It must be served over http (fonts from `file://` are blocked by CORS in Chromium). The Vite dev server already serves any file under the project root, so:

```sh
npm run dev
# in a second shell, from the project root:
npx playwright screenshot --viewport-size "1200, 630" \
  --wait-for-selector "html[data-ready]" \
  http://localhost:5173/design/mockups/og-image.html public/og-image.png
```

- The page sets `html[data-ready]` only after Geist (all three weights) and the logo have loaded. If the font fails, the attribute is never set and the command times out, so a fallback-font image can never be written.
- Playwright is not a project dependency. Use the one QA already runs. If `npx` reports no browser, run `npx playwright install chromium` once. Do not add Playwright to `package.json` for this.
- If port 5173 is taken, use the port Vite prints.
- Fallback, if Playwright is not available: Chrome headless, `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=5000 --screenshot=public/og-image.png http://localhost:5173/design/mockups/og-image.html`. This does not wait for `data-ready`, so check the font in the output by eye.
- Commit `public/og-image.png`. The build does not regenerate it.
- Optional: the developer may add an npm script for the screenshot command. That is the developer's call.

`design/mockups/og-image.html` is not a Vite build input (only `index.html` is), so it is never deployed.

### Metadata changes (`index.html`)

Replace line 16 (`og:image`) and lines 17 and 20 (`twitter:card`, `twitter:image`). Keep every other tag, including the `gr-logo.png` preload, which is for the page and not for previews. Final block, in this order, after `og:url`:

```html
<meta property="og:image" content="https://www.thegaragerescue.com/og-image.png" />
<meta property="og:image:type" content="image/png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Garage Rescue logo. Now booking Spring 2027. Garage cleaning and cleanout in Ottawa and Gatineau. Free quotes at thegaragerescue.com." />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Garage Rescue | Now Booking Spring 2027 | Ottawa Garage Cleaning &amp; Cleanout" />
<meta name="twitter:description" content="Now booking Spring 2027 garage cleanouts in Ottawa &amp; Gatineau. Free quotes, same-week scheduling, and 100% satisfaction guaranteed." />
<meta name="twitter:image" content="https://www.thegaragerescue.com/og-image.png" />
<meta name="twitter:image:alt" content="Garage Rescue logo. Now booking Spring 2027. Garage cleaning and cleanout in Ottawa and Gatineau. Free quotes at thegaragerescue.com." />
```

- URLs are absolute, with `https://www.`, matching `canonical` and `og:url`.
- The alt text says what the image shows, word for word, with "and" instead of "&" so no entity is needed. 133 characters, under X's 420 limit.
- `twitter:title` and `twitter:description` are unchanged; they are shown only so the block reads in order.

---

## 2. Pill outline: brand black

### Decision

The owner chose a `brand-black` outline for pills on 2026-12-29. This replaces the reasoning in `design/specs/2026-12-29-small-follow-ups.md` item 1 ("the green-btn border and rounded shape still give the pill its brand look"). With the text already `brand-black`, the pill is now one colour. Brand green stays in the headings next to each pill (for example "Reclaim **Your Space**").

Only the border class changes: `border-brand-green-btn` becomes `border-brand-black`. Width (1 px), radius, padding, margin, type and text colour are unchanged.

### Exact classes

Match by content, not line number. Lines are as of `9d1a1e6`.

| File : line | Pill text | New `className` |
|---|---|---|
| `src/components/Hero.tsx:12` | "Ottawa's Garage Experts" | `inline-block w-fit rounded-full border border-brand-black px-4 py-1.5 mb-1.5 text-sm font-medium text-brand-black` |
| `src/components/About.tsx:15` | "Professional cleaning & organization" | `inline-block w-fit rounded-full border border-brand-black px-4 py-1.5 mb-1.5 text-sm font-medium text-brand-black` |
| `src/components/Pricing.tsx:256` | "Transparent Pricing" (keeps `py-2`) | `inline-block w-fit rounded-full border border-brand-black px-4 py-2 mb-1.5 text-sm font-medium text-brand-black` |
| `src/components/Contact.tsx:211` | "Get in Touch" | `inline-block w-fit rounded-full border border-brand-black px-4 py-1.5 mb-1.5 text-sm font-medium text-brand-black` |

`border-brand-black` maps to `--color-brand-black` / `--brand-black` `#231f20` through `@theme inline`. No token changes.

### Contrast

| Pair | Ratio | Needed |
|---|---|---|
| Text `brand-black` on `brand-fff` | 16.30:1 | 4.5:1 (unchanged) |
| Border `brand-black` on `brand-fff` | 16.30:1 (was 3.21:1) | None: decorative, the pill is not a control |

### States

The pill is a static `<span>`: no hover, focus, disabled, loading or error state. Mobile and desktop are the same (no responsive classes).

Risk to watch: a black-outlined rounded shape with black text can look like an outline button. The pill has no hover, no pointer cursor and no focus, and it sits above a heading, so I judge the risk low. If users try to tap it, revisit.

---

## Build order for the developer

1. Item 2: replace `border-brand-green-btn` with `border-brand-black` in the four pill class strings above. Nothing else in those strings changes.
2. Item 1, image: run the render command against `design/mockups/og-image.html` and commit `public/og-image.png`.
3. Item 1, metadata: update `index.html` to the block above.

## Acceptance checklist for QA

Item 2, pills (Chromium, Firefox, WebKit, at 390x740 and 1280x800):

- [ ] Each of the four pills has `getComputedStyle(el).borderTopColor === "rgb(35, 31, 32)"` on all four sides, and `color === "rgb(35, 31, 32)"`.
- [ ] Each pill's `getBoundingClientRect()` is the same, to the pixel, as on `9d1a1e6` (only colour changed).
- [ ] `grep -rn "border-brand-green-btn" src/components/{Hero,About,Pricing,Contact}.tsx` finds no pill (other uses, if any, are out of scope).
- [ ] axe `color-contrast` after scrolling to the bottom: 0 violations.

Item 1, image file:

- [ ] `public/og-image.png` exists, is PNG, exactly 1200 x 630 (`sips -g pixelWidth -g pixelHeight public/og-image.png` or `file public/og-image.png`), and is under 300 KB.
- [ ] Opened at 100%: text is Geist (compare the "g" and "2" with the live site headings), not a system fallback; everything is on one line per element with nothing clipped; the logo is sharp.
- [ ] Positions match the layout table within 2 px: logo 296,80 to 904,260; band top edge at y 510; band text vertical centre near y 562. Headline, subline and band text all lie inside x 60-1140.
- [ ] Sampled colours match the tokens exactly: background `#ffffff`, band `#231f20`, "Spring 2027" `#6a9e2f`, subline `#59595b`, domain `#8dc63f` (sample the centre of a thick stroke, not an anti-aliased edge).
- [ ] Reproducible: re-running the render command gives an image that is visually identical (a pixel diff may show only sub-pixel anti-aliasing differences).
- [ ] Crop check: crop the PNG to 1200x600 at y 15 and to 630x630 at x 285. In the 2:1 crop all content is intact. In the square crop the whole logo and the whole band line are visible.

Item 1, metadata (on the Vercel preview deployment, then production):

- [ ] `curl -sI https://<deployment>/og-image.png` returns `200` and `content-type: image/png`.
- [ ] View source: the tags match the block above exactly, `og:image` and `twitter:image` are absolute `https://www.thegaragerescue.com/og-image.png`, and there is one of each (no leftover `gr-logo.png` image tags).
- [ ] After production deploy: Facebook Sharing Debugger (https://developers.facebook.com/tools/debug/) and LinkedIn Post Inspector (https://www.linkedin.com/post-inspector/) for `https://www.thegaragerescue.com/` show the 1200x630 image with no warnings about size or type. Use "Scrape Again" to bust the cache. X has no public validator any more: post-preview in the X composer (no need to publish) shows a large card.
- [ ] Paste the URL into Slack or iMessage: the large preview shows the full image.
- [ ] Pre-deploy, these meta checks can be done on the preview URL, but the image URL in the tags points at production, so the debuggers only show the new image after production deploy.

## DESIGN.md changes made with this spec

- Colour token table: `brand-black` now lists pill borders; `brand-green-btn` no longer does.
- Colour rules: pills use `brand-black` text and a `brand-black` border.
- Pill component: new class string, owner decision 2026-12-29, superseding the green-border rationale; stale "until that spec is built" note removed (built in `9d1a1e6`).
- Inconsistency 2: notes that the pill border is now black.
- New section "Social preview image": canvas, safe zones, source file, render command, metadata rule and cache rule.
- Palette: unchanged.
