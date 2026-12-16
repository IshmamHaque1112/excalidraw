# Abheeshu's Excalidraw notebook

This page is my running log for the Excalidraw client project: my ideas, the fixes I build, how I test them, and what I want to do next. I keep my Excalidraw notes here, and this is my testing record for every build I make: each build gets its test results and screenshots on this page, newest first.

- **Trello board:** [AGD Cycle 2](https://trello.com/b/mfovS043/agd-cycle-2). My watermark card is [in the In review list](https://trello.com/c/1bLAzG6K).
- **My GitHub:** [@abheeshudhungana-source](https://github.com/abheeshudhungana-source)
- **My fork of Excalidraw:** [abheeshudhungana-source/excalidraw](https://github.com/abheeshudhungana-source/excalidraw). The watermark work is on the [`attribution-corner`](https://github.com/abheeshudhungana-source/excalidraw/tree/attribution-corner) branch ([all commits](https://github.com/abheeshudhungana-source/excalidraw/commits/attribution-corner)).
- **My pull requests to Excalidraw:** [open and past PRs](https://github.com/excalidraw/excalidraw/pulls?q=is%3Apr+author%3Aabheeshudhungana-source)

---

## The client's mission

**Client:** Avni, Head of Marketing at Excalidraw. Kickoff meeting: December 16, 2026.

**Her mission:** grow Excalidraw through word of mouth. Most people find Excalidraw by seeing a drawing someone else made with it, but exported drawings carry no sign of where they came from. Every shared diagram is a missed chance for someone to discover the tool.

**Her KPI:** the **brand visibility rate**, the share of exported or shared drawings that carry visible Excalidraw attribution. Today no export carries attribution, so the rate starts at 0%.

**What she asked for, in her priority order:**

1. Visible attribution on every export: PNG, SVG, copy and paste (and PDF and screenshots where possible).
2. On by default, but removable in one click. No paywall.
3. Placed so it's hard to crop off.
4. Clickable where the format allows it, linking back to Excalidraw.
5. Social media content later, as bonus work.

---

## What I'm doing to reach it

My approach: build on what already exists instead of starting from scratch, fix the part that doesn't meet Avni's asks, and make sure her KPI can actually be measured.

1. **Found the existing work.** There's already an open draft PR on Excalidraw, [#12185](https://github.com/excalidraw/excalidraw/pull/12185), that adds a badge to exports (linked to issue [#6607](https://github.com/excalidraw/excalidraw/issues/6607)). I shared it with the team so we didn't build our own from zero.
2. **Fixed the cropping problem.** #12185 puts the badge in a strip *below* the drawing, so one crop removes it and leaves the drawing untouched. My branch moves the badge **inside the drawing, into the first free corner** (bottom-right, then bottom-left, top-right, top-left). Cropping it out now means cutting into the drawing. If every corner has shapes, it falls back to the strip, so it never covers anything.
3. **Made the KPI measurable.** Every export and every Copy as PNG/SVG sends one analytics event marked "badge on" or "badge off". Avni's brand visibility rate is the share of exports marked "badge on". I wrote tests that send real exports and check the right event goes out.
4. **Matched the team's spec.** The badge now reads **"Generated in Excalidraw"**, and hovering the SVG badge shows **"Open in Excalidraw"**, as in Ishmam's spec. The switch in the export dialog is **"Give Excalidraw a nod"**: on by default on excalidraw.com, off for apps that embed Excalidraw.
5. **Wrote the PRD.** Problem, solution, goals, out-of-scope and requirements, based on what Avni told us, including the tracking requirements.

---

## Test results: December 16, 2026

All tests ran on my machine, on the `attribution-corner` branch.

### Hand tests in the app

| # | What I checked | Result |
|---|---|---|
| 01 | The badge sits in a free corner, and the switch is on by default | ✅ Pass |
| 02 | When both bottom corners are taken, the badge moves to the top-right | ✅ Pass |
| 03 | When every corner is busy, the badge falls back to a strip below the drawing | ✅ Pass |
| 04 | With the switch off, the export has no badge | ✅ Pass |
| 05 | The switch stays off after reloading the app | ✅ Pass |
| 06 | The badge is readable in dark mode | ✅ Pass |
| 07 | Before and after, for Avni: badge off (today) vs. badge on in a free corner | ✅ Same image size, no extra space |
| 08 | The SVG badge is a working link to excalidraw.com | ✅ Pass |
| 09 | Copy as PNG, pasted into **Google Docs**: badge shows and the image links to excalidraw.com | ✅ Pass |
| 10 | Copy as PNG, pasted into **Gmail**: badge shows and the image links to excalidraw.com | ✅ Pass |
| 11 | The badge now reads "Generated in Excalidraw" | ✅ Pass |
| 12 | The switch's help text describes the corner placement | ✅ Pass |

Screenshots 01–10 were taken before the wording change, so their badge still reads "excalidraw.com".

### Automated tests

- **Badge tests:** placement in every corner, the strip fallback, the SVG link and hover text, dark mode, transparent backgrounds, copy and paste. All pass.
- **KPI tracking tests (5):** PNG and SVG exports, Copy as PNG/SVG and the off switch each send one export event marked badge on or off, and nothing is sent when tracking is turned off for the build. All pass.
- **Default on excalidraw.com (3):** the badge is on for new users, stays on for returning users, and stays off for anyone who turned it off. All pass.
- **Full suite:** 2,388 tests pass. The only failures are 10 sidebar tests caused by old build files in my local folder; a clean copy of the branch passes them all.
- **Typecheck:** clean, apart from 2 errors in a Mermaid test file that were there before my branch.

### Screenshots

| | |
|---|---|
| ![01](screenshots/01-export-dialog-badge-in-free-corner-switch-on-by-default.jpg) 01: Badge in a free corner, switch on | ![02](screenshots/02-badge-moves-to-top-right-when-bottom-is-full.png) 02: Moves to the top-right |
| ![03](screenshots/03-busy-drawing-falls-back-to-strip-below.png) 03: Busy drawing uses the strip | ![04](screenshots/04-switch-off-no-badge.png) 04: Switch off, no badge |
| ![05](screenshots/05-switch-off-remembered-after-reload.png) 05: Off is remembered after reload | ![06](screenshots/06-dark-mode-badge-in-corner.png) 06: Dark mode |
| ![07](screenshots/07-before-after-png-for-avni.jpg) 07: Before and after, for Avni | ![08](screenshots/08-svg-badge-in-corner-is-a-working-link.jpg) 08: SVG badge is a link |
| ![09](screenshots/09-paste-google-docs-badge-and-link.jpg) 09: Pasted into Google Docs | ![10](screenshots/10-paste-gmail-badge-and-link.jpg) 10: Pasted into Gmail |
| ![11](screenshots/11-badge-text-generated-in-excalidraw.jpg) 11: "Generated in Excalidraw" | ![12](screenshots/12-switch-tooltip-corner-wording.jpg) 12: Switch help text |

### Not tested yet

- **Notion:** pasting a copied image, since I'm not signed in to Notion yet.
- **PDF:** Excalidraw has no PDF export. Printing to PDF from the browser hasn't been tried.
- **Screenshots of the live canvas:** a badge added at export time can't appear in them. This is an open question for Avni.
- **Tracking on excalidraw.com:** the open-source code has tracking turned off by default, so it must be on in excalidraw.com's own build for Avni to see her numbers.

---

## What I want to do next

- **Count visits that come from the badge.** Add a source tag to the badge link so Avni can see how many people click through, not just how many exports carry the badge.
- **A "share image" button.** Excalidraw's Share button today only shares a live-collaboration link. If the team builds a button that shares the image itself, it should carry the badge.
- **Get Avni's baseline and target** for the brand visibility rate, and show her the before and after.
- **Suggest the corner placement on PR #12185** to its author, once the team and Avni agree.

---

## History

| Date | What I did |
|---|---|
| Dec 4, 2026 | Opened PR [#12840](https://github.com/excalidraw/excalidraw/pull/12840): arrowheads scale with thick strokes so they stay visible. |
| Dec 7, 2026 | Tested Ishmam's first chart and paste fixes and Lady D's chart paste fix ([#12884](https://github.com/excalidraw/excalidraw/pull/12884)). |
| Dec 16, 2026 | Kickoff with Avni. Found PR #12185, built the corner placement, added badge and KPI tracking tests, tested everything by hand, drafted the PRD, posted the results on Trello, and matched the badge wording to the team spec. |
| Dec 16, 2026 | Peer-tested Huma's work: her FontPicker flaky-test fix ([#13036](https://github.com/excalidraw/excalidraw/pull/13036)) checks out, and her align-frames feature works but has one arrow bug, which I reported to her. |
