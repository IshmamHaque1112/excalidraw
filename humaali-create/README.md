# Huma's Excalidraw notebook

My log for the Excalidraw client project: what I built and prepared for Avni, how I tested it, and what is still open.

- My GitHub: @humaali-create
- Trello board: AGD Cycle 2
- The client's mission and KPI: see Abheeshu's page.

## What I built and prepared

Avni (Head of Marketing at Excalidraw) wants visible Excalidraw credit on exported drawings: on by default, easy to turn off, and hard to crop. Her KPI is the brand visibility rate, the share of exported or shared drawings that carry visible credit.

### Prepared today (December 16, 2026)

- **PRD draft** for visible credit on exports and copy-paste: [Cycle 2 Excalidraw project](https://docs.google.com/document/d/1SsZhDgSWSsdGJiMXTkRTdr_ykZNIDQLAFzMYfTilSl4). The team is merging it with Abheeshu's version.
- **Test of draft PR #12185** (the existing badge work for issue #6607), run on my own machine. Results are below.

### Built earlier: #8750 Align frames

Issue #8750 says the Align menu is empty when frames are selected. My fix is on `feat/align-frames-8750` on my fork, one commit.

- Align is enabled for frames, and a frame's contents move with it.
- 5 new tests failed before the fix and pass after it.
- Abheeshu found a problem with frames that have arrows. I reproduced it, wrote a regression test, and wrote a fix that reuses Excalidraw's existing drag helpers.
- The full test suite passed on my Mac: 183 files, 3,244 tests.
- These branches are on my computer only. I have not opened a PR to Excalidraw.

## Test results: PR #12185

| What I checked | Result |
| --- | --- |
| PNG with the badge on vs off | Pass: with the badge 1502 x 1101, without 1502 x 1069, so it adds a separate strip about 32 px tall at 2x |
| SVG export opened in Chrome | Pass: the badge is a real link that opens excalidraw.com |
| Copy and paste into Notes | Pass: it came through as a picture with the badge |
| PDF | Not possible: I found no PDF export code |
| Hard to crop? | No: the strip sits below the drawing, so one crop removes it |

My numbers matched Ishmam's. I agree with the team that a free corner inside the drawing is better, with the strip as the fallback.

## Not tested yet

- PDF: Excalidraw has no PDF export. Browser print-to-PDF has not been tried.
- Pasting into Google Docs, Gmail and Notion by hand.
- A busy drawing where every corner has shapes.
- #8750: left, right and center alignment, and frames with text.

## What's next

- Agree with the team on one PRD and one corner build, then submit the PRD to Pathfinder.
- Ask Avni how she measures her rate today.
- Move my #8750 branches into the team repo once we agree how to push.

## History

| Date | What I did |
| --- | --- |
| Dec 13 | Posted a plan comment on issue #8750 |
| Dec 16 | Kickoff with Avni, wrote the PRD draft, tested PR #12185 |
