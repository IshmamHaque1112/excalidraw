# Abheeshu's Excalidraw notebook

This page is my running log for the Excalidraw client project: my ideas, the fixes I build, how I test them, and what I want to do next. I keep my Excalidraw notes here, and this is my testing record for every build I make: each build gets its test results and screenshots on this page, newest first.

- **Trello board:** [AGD Cycle 2](https://trello.com/b/mfovS043/agd-cycle-2). In the In review list: my first [watermark test card](https://trello.com/c/1bLAzG6K) and the [watermark options for the client to choose from](https://trello.com/c/52jlV9gS), with all the demos.
- **Team PRD:** [PRD Excalidraw Attribution (Watermark and Export Badge) v2](https://docs.google.com/document/d/1V-FdqW87UpWfIcqJST3hIxxUNGbGPPb1TJouZxTZeeo/edit), owned by Lady D. It's the team's one PRD; I updated it on Dec 17.
- **My GitHub:** [@abheeshudhungana-source](https://github.com/abheeshudhungana-source)
- **My fork of Excalidraw:** [abheeshudhungana-source/excalidraw](https://github.com/abheeshudhungana-source/excalidraw). The watermark work is on three branches:
  - [`canvas-watermark-toggle`](https://github.com/abheeshudhungana-source/excalidraw/tree/canvas-watermark-toggle): the latest. A "Watermark" switch on the board, on the newest Excalidraw code.
  - [`center-led-toggle`](https://github.com/abheeshudhungana-source/excalidraw/tree/center-led-toggle): Ishmam's Center watermark with my retro LED switch.
  - [`attribution-corner`](https://github.com/abheeshudhungana-source/excalidraw/tree/attribution-corner): my first version, the corner badge on exports ([all commits](https://github.com/abheeshudhungana-source/excalidraw/commits/attribution-corner)).
- **My pull requests to Excalidraw:** [open and past PRs](https://github.com/excalidraw/excalidraw/pulls?q=is%3Apr+author%3Aabheeshudhungana-source)

---

## The client's mission

**Client:** Excalidraw's Head of Marketing. Kickoff meeting: December 16, 2026.

**Their mission:** grow Excalidraw through word of mouth. Most people find Excalidraw by seeing a drawing someone else made with it, but exported drawings carry no sign of where they came from. Every shared diagram is a missed chance for someone to discover the tool.

**Their KPI:** the **brand visibility rate**, the share of exported or shared drawings that carry visible Excalidraw attribution. Today no export carries attribution, so the rate starts at 0%.

**Their priorities**, as Lady D confirmed with them after the kickoff (Dec 16 follow-up):

1. **A watermark on the board in the app, with a switch** so users can turn it off. This covers screenshots, which an export badge can't reach.
2. **A badge on exports** with Excalidraw's name and a clickable link back to excalidraw.com.
3. **Social media content**, as bonus work.

**Their rules for both:** on by default but removable in one click, never mandatory or paid-only, and placed so it's hard to crop off.

---

## What I'm doing to reach it

My approach: build on what already exists instead of starting from scratch, fix the part that doesn't meet the client's asks, and make sure their KPI can actually be measured.

1. **Found the existing work.** There's already an open draft PR on Excalidraw, [#12185](https://github.com/excalidraw/excalidraw/pull/12185), that adds a badge to exports (linked to issue [#6607](https://github.com/excalidraw/excalidraw/issues/6607)). I shared it with the team so we didn't build our own from zero.
2. **Fixed the cropping problem.** #12185 puts the badge in a strip *below* the drawing, so one crop removes it and leaves the drawing untouched. My branch moves the badge **inside the drawing, into the first free corner** (bottom-right, then bottom-left, top-right, top-left). Cropping it out now means cutting into the drawing. If every corner has shapes, it falls back to the strip, so it never covers anything.
3. **Made the KPI measurable.** Every export and every Copy as PNG/SVG sends one analytics event marked "badge on" or "badge off". The client's brand visibility rate is the share of exports marked "badge on". I wrote tests that send real exports and check the right event goes out.
4. **Matched the team's spec.** The badge now reads **"Generated in Excalidraw"**, and hovering the SVG badge shows **"Open in Excalidraw"**, as in Ishmam's spec. The switch in the export dialog is **"Give Excalidraw a nod"**: on by default on excalidraw.com, off for apps that embed Excalidraw.
5. **Wrote the PRD.** Problem, solution, goals, out-of-scope and requirements, based on what the client told us, including the tracking requirements. Huma's PRD and mine were merged, and the team now works from Lady D's v2, which I brought up to date on Dec 17.
6. **Built the watermark on the board,** the client's top priority, in two versions they can choose from: a corner badge or a faint "Excalidraw" across the center, each with a switch.
7. **Tested my teammates' watermark work** and put every demo on one Trello card so the client can pick a version.

---

## Board watermark switch and team testing: December 17, 2026

**Ishmam's feedback, done.** Ishmam liked the LED switch and asked for changes before the demo. On the new [`canvas-watermark-toggle`](https://github.com/abheeshudhungana-source/excalidraw/tree/canvas-watermark-toggle) branch, built on his newest code (`sync/watermark-core`):

| His ask | What I did |
|---|---|
| The toolbar moves when the switch flips | Fixed: I measured the switch and toolbar before and after flipping, and nothing moves. |
| The LED looks louder than the rest of Excalidraw | Replaced it with Excalidraw's own switch on a white panel labelled **Watermark**. |
| "Help us stay free" could read as a guilt trip | The hover text now just says what it does: show "Generated in Excalidraw" on the board and on exported images. |
| Drop the excalidraw.com link | Removed. |
| Keep his contrast until the client decides | Kept. |
| Track board flips separately from exports | Board flips are now counted as `source:canvas`. |

I built it without installing anything new: the branch reuses the packages already on my computer.

**Tests:** 5 new tests pass, and 185 of 186 app and export tests pass. The one failure is an existing collaboration test that also fails without my change. Lint is clean.

| | |
|---|---|
| Switch on: the badge sits in a free corner of the board | ![](screenshots/18-watermark-switch-on-badge-on-board.jpg) |
| Switch off: the badge is gone and nothing else moves | ![](screenshots/19-watermark-switch-off-nothing-moves.jpg) |

**Testing Ishmam's watermark branches.** I tested his export dialog fixes (`ux/attribution-switch`) and the watermark core (`sync/watermark-core`) on my machine:

- His 30 tests pass, plus the 187 snapshot and export tests he touched. Lint is clean.
- The switch has its own card above PNG, SVG and Copy, with a visible caption. When off, the card turns gray and says no credit will be added. Screen readers announce the caption, and it's readable in dark mode.
- The SVG badge links to excalidraw.com with "Open in Excalidraw" on hover, and copied images carry the same link. Both links carry a source tag, so visits from the badge can be counted. Turning the switch off removes the link too.
- **One bug:** the dialog's columns jump about 150 px when the switch flips. It comes from the new caption; his older branch doesn't do it.

| | |
|---|---|
| Ishmam's credit card, on | ![](screenshots/20-ishmam-credit-card-on.jpg) |
| Off: gray card, no badge, and the columns have jumped | ![](screenshots/21-ishmam-credit-card-off-layout-jumps.jpg) |

**Options for the client.** All the demos are on one Trello card, [Watermark options for the client to choose from](https://trello.com/c/52jlV9gS), with 13 screenshots:
- **Option A:** a "Generated in Excalidraw" corner badge with a plain Watermark switch, on the newest code.
- **Option B:** a faint "Excalidraw" across the center of the drawing, with the LED switch.
- **Strength levels:** Faint, Medium or Strong, for either option.

**PRD v2 updated.** I brought the team PRD up to date:
- the in-app watermark is marked built
- the source tag is marked built
- every requirement has a priority again
- The client's four open choices are listed
- today's test results are added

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
| 07 | Before and after, for the client: badge off (today) vs. badge on in a free corner | ✅ Same image size, no extra space |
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
| ![07](screenshots/07-before-after-png-for-client.jpg) 07: Before and after, for the client | ![08](screenshots/08-svg-badge-in-corner-is-a-working-link.jpg) 08: SVG badge is a link |
| ![09](screenshots/09-paste-google-docs-badge-and-link.jpg) 09: Pasted into Google Docs | ![10](screenshots/10-paste-gmail-badge-and-link.jpg) 10: Pasted into Gmail |
| ![11](screenshots/11-badge-text-generated-in-excalidraw.jpg) 11: "Generated in Excalidraw" | ![12](screenshots/12-switch-tooltip-corner-wording.jpg) 12: Switch help text |

### Not tested yet

- **Notion:** pasting a copied image, since I'm not signed in to Notion yet.
- **PDF:** Excalidraw has no PDF export. Printing to PDF from the browser hasn't been tried.
- **Screenshots of the live canvas:** a badge added at export time can't appear in them. This is an open question for the client.
- **Tracking on excalidraw.com:** the open-source code has tracking turned off by default, so it must be on in excalidraw.com's own build for the client to see their numbers.

---

## Watermark toggle: December 16–17, 2026

A watermark switch you can see and flip without opening the export dialog.

**What I built:**
- **Retro LED switch** in the top-right of the board. It glows green **ON** or dark red **OFF**, and hovering shows **"Help us stay free"**. It flips the same "Give Excalidraw a nod" setting as the export dialog, so the two always match, and every flip is tracked as badge on or off for the client's KPI.
- **Watermark on the board.** While the switch is on, the board shows the same watermark the export will use, in the same spot, and it follows zoom and scroll. It can't be clicked, so it never gets in the way of drawing.
- **"↗ excalidraw.com" link** next to the switch, shown only while the watermark is on. It opens excalidraw.com in a new tab.
- **"Keep it on?" reminder.** Turning the badge off in the export dialog shows a one-line nudge with a "Keep it on" button. It never blocks exporting.
- **Lower contrast for Ishmam's Center style.** Faint, Medium and Strong went from 8/14/22% to 6/11/16% opacity, about 1.08–1.23:1 contrast against white (WCAG contrast ratio, measured after blending).

**Two versions, both on my fork:**

| Branch | What it is |
|---|---|
| [center-led-toggle](https://github.com/abheeshudhungana-source/excalidraw/tree/center-led-toggle) | Ishmam's Center/Corner watermark with Faint/Medium/Strong levels, plus my LED switch, board watermark, link and lower contrast. The version I like best. |
| [attribution-corner](https://github.com/abheeshudhungana-source/excalidraw/tree/attribution-corner) | My first version: the "Generated in Excalidraw" corner badge, with the LED switch, board watermark, "Keep it on?" reminder and KPI tracking tests. |

**Tests:** all 60 app and export tests pass on `center-led-toggle`, and all 67 watermark and export tests pass on `attribution-corner`. Lint is clean, and the typecheck only shows 2 errors that were already in an unrelated Mermaid test.

**Screenshots:**

| | |
|---|---|
| LED on: Center watermark and the excalidraw.com link | ![](screenshots/13-led-on-center-watermark-and-link.jpg) |
| LED off: watermark and link gone, "Help us stay free" on hover | ![](screenshots/14-led-off-watermark-and-link-gone.jpg) |
| The export preview matches the board (Center, Strong) | ![](screenshots/15-export-preview-matches-board.jpg) |
| "Keep it on?" reminder after turning the badge off | ![](screenshots/16-keep-it-on-reminder.jpg) |
| Corner version: the badge on the board | ![](screenshots/17-corner-badge-on-board.jpg) |

**Update (Dec 17):** Ishmam OK'd building on his Center branch. The client's follow-up made the watermark on the board their top priority. After Ishmam's feedback, the LED switch and the "Help us stay free" wording were replaced on the newer `canvas-watermark-toggle` branch (see the December 17 section above).

---

## What I want to do next

- **Get the client's choices:** Corner or Center, which strength, on by default on the board, and whether to keep the "Keep it on?" note. Then build the chosen version on the newest code.
- **Fix the dialog's layout jump** in Ishmam's export card, or help him fix it.
- **Move the switch onto Ishmam's `ux/attribution-switch` branch,** then move the code into this team repo.
- **A "share image" button.** Excalidraw's Share button today only shares a live-collaboration link. If the team builds a button that shares the image itself, it should carry the badge.
- **Get the client's baseline and target** for the brand visibility rate, and show them the before and after.
- **Suggest the corner placement on PR #12185** to its author, once the team and the client agree.

---

## History

| Date | What I did |
|---|---|
| Dec 4, 2026 | Opened PR [#12840](https://github.com/excalidraw/excalidraw/pull/12840): arrowheads scale with thick strokes so they stay visible. |
| Dec 7, 2026 | Tested Ishmam's first chart and paste fixes and Lady D's chart paste fix ([#12884](https://github.com/excalidraw/excalidraw/pull/12884)). |
| Dec 16, 2026 | Kickoff with the client. Found PR #12185, built the corner placement, added badge and KPI tracking tests, tested everything by hand, drafted the PRD, posted the results on Trello, and matched the badge wording to the team spec. |
| Dec 16, 2026 | Peer-tested Huma's work: her FontPicker flaky-test fix ([#13036](https://github.com/excalidraw/excalidraw/pull/13036)) checks out, and her align-frames feature works but has one arrow bug, which I reported to her. |
| Dec 16–17, 2026 | Built the retro LED watermark switch, the on-board watermark, the "Keep it on?" reminder and the excalidraw.com link, then moved the switch onto Ishmam's Center style and lowered its contrast. Sent Ishmam the demo. |
| Dec 17, 2026 | Made Ishmam's six requested changes on a new branch built on his newest code. Tested both of his watermark branches and found the dialog layout jump. Put all the demos on one Trello card for the client, and updated the team PRD v2. |
