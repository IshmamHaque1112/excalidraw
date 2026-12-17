# Ishmam's Excalidraw notebook

My log for the Excalidraw client project: what I built for Avni's brand-visibility mission, how I tested it, and what's next.

- **My GitHub:** [@IshmamHaque1112](https://github.com/IshmamHaque1112)
- **My fork of Excalidraw:** [IshmamHaque1112/excalidraw](https://github.com/IshmamHaque1112/excalidraw)
- **My pull requests to Excalidraw:** [open and past PRs](https://github.com/excalidraw/excalidraw/pulls?q=is%3Apr+author%3AIshmamHaque1112)
- **The client's mission and KPI:** see [Abheeshu's page](../abheeshu/README.md#the-clients-mission).

---

## What I built: December 17, 2026

Excalidraw rewrote its export code in October ([#12347](https://github.com/excalidraw/excalidraw/pull/12347)), so the December 16 branches can't merge as they are. Today I moved the core onto current Excalidraw and fixed the export switch using the [Laws of UX](https://lawsofux.com/). Both branches are in this team repo.

| Branch | What it adds |
|---|---|
| [`sync/watermark-core`](https://github.com/Pursuit-Org/team2-excalidraw-l3-nov-26/tree/sync/watermark-core) | The corner badge, hover link, clickable SVG and pasted images, the on/off switch and on/off tracking, rebuilt on Excalidraw's current export code. ✅ 15 attribution tests and 43 export tests pass. |
| [`ux/attribution-switch`](https://github.com/Pursuit-Org/team2-excalidraw-l3-nov-26/tree/ux/attribution-switch) | The "Give Excalidraw a nod" switch gets its own card just above PNG / SVG / Copy, so it stands out without being loud. A caption says what it adds (no more hover-only tooltip); when off, the card turns gray and says no credit will be added. Readable in dark mode; screen readers read the caption. ✅ 30 tests, typecheck and lint pass. |

UX laws behind the switch fix: Von Restorff effect (it looked like every other switch), serial position (it was buried mid-list), proximity (now next to the buttons it changes), recognition over recall (caption instead of hover), and visible system status (clear off state). See screenshot 11.

Also today:

- **Feature roadmap:** [AGD_Feature_Roadmap_Excalidraw_Attribution.docx](AGD_Feature_Roadmap_Excalidraw_Attribution.docx), milestones Day 15 to 20, risks, and what we cut first.
- **Decisions for Avni:** drafted 8 decisions (board watermark default, look, switch name, wording, KPI targets, source tag, print-to-PDF, live tracking) for her to answer by Dec 19.
- **Abheeshu's board switch** ([`canvas-watermark-toggle`](https://github.com/abheeshudhungana-source/excalidraw/tree/canvas-watermark-toggle)) now builds on `sync/watermark-core`. I reviewed it for UX issues.

## What I built: December 16, 2026

Avni wants every exported drawing to carry visible, hard-to-crop, removable Excalidraw attribution that links back where it can. I started from the open draft PR [#12185](https://github.com/excalidraw/excalidraw/pull/12185) (an "excalidraw.com" badge below the drawing) and built on it, with Lady D's ideas list as the guide. **Each feature is on its own branch** in my fork; each branch builds on the one before it.

| Branch | What it adds | Lady D's idea |
|---|---|---|
| [`feature/watermark-corner`](https://github.com/IshmamHaque1112/excalidraw/tree/feature/watermark-corner) | The badge moves **inside the drawing, into the first free corner** (bottom-right, bottom-left, top-right, top-left), flush with the drawing's edge, so cropping it out also cuts the drawing. Never covers a shape; falls back to the strip below when every corner is busy. Text: **"Generated in Excalidraw"**. | Mark on PNG/SVG exports |
| [`feature/watermark-hover-tooltip`](https://github.com/IshmamHaque1112/excalidraw/tree/feature/watermark-hover-tooltip) | Hovering the badge link shows **"Open in Excalidraw"** (SVG, and pasted images where the app shows link titles). | Clickable SVG link |
| [`feature/share-image`](https://github.com/IshmamHaque1112/excalidraw/tree/feature/share-image) | A **Share** button in the export dialog opens the system share sheet with the watermarked PNG. The caption carries the link (`utm_content=share`), since images on social media can't be clicked. Hidden on browsers that can't share files. | Share to X / LinkedIn |
| [`feature/watermark-intensity`](https://github.com/IshmamHaque1112/excalidraw/tree/feature/watermark-intensity) | **Faint (default, 35%) / Medium (60%) / Strong (100%)** watermark levels in the export dialog, shown under the switch. Also updates the switch's help text for the corner mark. | Three degrees of watermark colouring |
| [`feature/readme-badge`](https://github.com/IshmamHaque1112/excalidraw/tree/feature/readme-badge) | After **Shareable link**, a **Copy badge** button copies Markdown for an **"Edit in Excalidraw"** badge for GitHub READMEs and docs. It opens the drawing ready to edit. No new upload: it reuses the link the user already created. | README badge, "Remix this drawing" |
| [`feature/watermark-center`](https://github.com/IshmamHaque1112/excalidraw/tree/feature/watermark-center) | A second watermark **Style: Corner · Center** (Corner stays the default). **Center** draws a large faint **"Excalidraw"** across the middle, **behind the shapes**, so lines and text stay crisp and no crop can remove it. Follows the Faint (8%) / Medium (14%) / Strong (22%) levels; same image size; a link in SVG. | Lady D's center watermark mockup |

### Where the watermark is clickable

| Format | Clickable? |
|---|---|
| SVG | ✅ Links to excalidraw.com (`utm_content=svg`), hover shows "Open in Excalidraw" |
| Copy to clipboard | ✅ When pasted into Google Docs, Notion or Gmail (`utm_content=clipboard`) |
| Share button | The image isn't, but the caption carries the link (`utm_content=share`) |
| PNG file | ❌ An image file can't hold a link; the text tells people where it's from |

The **"Give Excalidraw a nod"** switch turns all of it off: no badge, no caption link.

---

## Test results: December 16, 2026

All run on my Windows PC.

### Automated tests

| Test file | Result |
|---|---|
| Badge tests (`exportAttribution.test.ts`): corner placement, strip fallback, never covering a shape, SVG link and hover text, three levels, Center style (behind the drawing, centred, linked, levels, PNG), dark mode, clipboard | ✅ |
| Share button (`shareImage.test.ts`): only offered where supported, file and caption, no caption with the switch off, closing the share sheet isn't an error | ✅ 4 / 4 |
| README badge (`readmeBadge.test.tsx`): link keeps the drawing's key out of what servers see, exact Markdown, Copy badge in the real dialog | ✅ 3 / 3 |
| App-state snapshots (context menu, history, regression, utils export) | ✅ 149 passed, 1 skipped (as before) |
| Typecheck (`tsc`) | ✅ Clean |

### Hand tests in the app

| What I checked | Result |
|---|---|
| Badge goes in an empty corner without making the image bigger | ✅ |
| Busy drawing falls back to the strip below | ✅ |
| Light and dark mode | ✅ |
| Cropping the badge out cuts into the drawing (before/after) | ✅ |
| Clicking the badge in an exported SVG opens excalidraw.com; clicking the drawing does nothing | ✅ |
| Copy to clipboard includes a linked image with the "Open in Excalidraw" title | ✅ |
| Faint, Medium and Strong exports | ✅ |
| Center style: watermark across the middle at all three levels, image size unchanged, no corner badge | ✅ |
| Center style sits behind the drawing: a line drawn through it stays on top | ✅ |
| Center style in dark mode | ✅ Works, but **Faint is nearly invisible on dark backgrounds** (to fix) |
| Share button hidden where file sharing isn't supported; sends the PNG + caption where it is | ✅ (simulated share sheet) |
| Watermark switch off: no badge, no share caption | ✅ |

### Not tested yet

- **The real Windows share sheet** and how each app handles the caption.
- **The README badge on a live site:** shareable links are turned off in the local dev server.
- **Notion paste.**

---

## Screenshots

| | |
|---|---|
| ![01](screenshots/01-export-dialog-switch-and-watermark-levels.png) 01: Export dialog: switch and Faint/Medium/Strong | ![02](screenshots/02-generated-in-excalidraw-in-free-corner.png) 02: "Generated in Excalidraw" in a free corner |
| ![03](screenshots/03-watermark-closeup-3x.png) 03: Close-up (3× export) | ![04](screenshots/04-faint-medium-strong-levels.png) 04: The three levels |
| ![05](screenshots/05-before-after-crop-light.png) 05: Before (#12185 strip) vs after (corner), light | ![06](screenshots/06-before-after-crop-dark.png) 06: Same, dark mode |
| ![07](screenshots/07-share-button-in-export-dialog.png) 07: Share button in the export dialog | ![08](screenshots/08-export-dialog-style-corner-center.png) 08: Style: Corner · Center |
| ![09](screenshots/09-center-watermark-levels.png) 09: Center watermark, three levels | ![10](screenshots/10-center-watermark-behind-drawing-and-dark.png) 10: Behind the drawing, and dark mode |
| ![11](screenshots/11-credit-switch-before-after.png) 11: Export switch before and after the UX fix (light and dark, on and off) | |

---

## Overlap with Abheeshu

Abheeshu built the same corner placement on [`attribution-corner`](https://github.com/abheeshudhungana-source/excalidraw/tree/attribution-corner). As of December 17 his board switch builds on my `sync/watermark-core`, so we're settling on one implementation. Still open: one name for the setting ("Watermark" on the board, "Give Excalidraw a nod" in the export dialog).

## What's next

- Get Avni's answers on the 8 decisions by Dec 19, especially whether the badge shows on the board by default.
- Abheeshu moves his board switch onto `ux/attribution-switch` and fixes the review points (one name, recalculating on every scroll).
- Check the switch card on a phone-size screen.
- Port the Share button, watermark levels and Center style only if Avni wants them; they're first on the roadmap's cut list.
- Suggest the changes to MITRAKER, the author of #12185, instead of opening a competing PR.

---

## History

| Date | What I did |
|---|---|
| Dec 1–6, 2026 | Dogfooded Excalidraw; first fixes: [#12809](https://github.com/excalidraw/excalidraw/pull/12809), [#12814](https://github.com/excalidraw/excalidraw/pull/12814), [#12829](https://github.com/excalidraw/excalidraw/pull/12829), [#12835](https://github.com/excalidraw/excalidraw/pull/12835) (merged Dec 12 as [#13020](https://github.com/excalidraw/excalidraw/pull/13020)). |
| Dec 7–13, 2026 | 7 more fixes and 7 chart and editor features, each with its own issue and PR. |
| Dec 16, 2026 | Kickoff with Avni. Tested and reviewed PR #12185, then built the corner watermark, hover tooltip, Share button, watermark levels and README badge, each on its own branch. |
| Dec 16, 2026 | Added the Center watermark style from Lady D's mockup, on its own branch. |
| Dec 17, 2026 | Moved the watermark core onto current Excalidraw (`sync/watermark-core`), fixed the export switch with the Laws of UX (`ux/attribution-switch`), wrote the feature roadmap and the decisions for Avni, and reviewed Abheeshu's board switch. |
