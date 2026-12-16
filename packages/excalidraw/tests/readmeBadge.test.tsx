import { screen } from "@testing-library/react";

import { copyTextToSystemClipboard } from "../clipboard";
import { Excalidraw } from "../index";
import { ShareableLinkDialog } from "../components/ShareableLinkDialog";
import {
  README_BADGE_IMAGE_URL,
  getReadmeBadgeLink,
  getReadmeBadgeMarkdown,
} from "../data/readmeBadge";

import { fireEvent, render, waitFor } from "./test-utils";

vi.mock("../clipboard", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../clipboard")>()),
  copyTextToSystemClipboard: vi.fn().mockResolvedValue(undefined),
}));

const LINK = "https://excalidraw.com/#json=abc123,secretKey";

describe("README badge", () => {
  it("links to the drawing, keeping the id and key in the #hash", () => {
    const badgeLink = new URL(getReadmeBadgeLink(LINK));

    expect(badgeLink.origin).toBe("https://excalidraw.com");
    expect(badgeLink.hash).toBe("#json=abc123,secretKey");
    expect(badgeLink.searchParams.get("utm_medium")).toBe("readme-badge");
    // the key never ends up in the query string sent to servers
    expect(badgeLink.search).not.toContain("secretKey");
  });

  it("is a clickable Edit in Excalidraw image in Markdown", () => {
    expect(getReadmeBadgeMarkdown(LINK)).toBe(
      `[![Edit in Excalidraw](${README_BADGE_IMAGE_URL})](${getReadmeBadgeLink(
        LINK,
      )})`,
    );
  });

  it("is copied from the shareable link dialog", async () => {
    // rendered inside the editor, as excalidraw.com does after "Shareable link"
    await render(
      <Excalidraw>
        <ShareableLinkDialog
          link={LINK}
          onCloseRequest={() => {}}
          setErrorMessage={() => {}}
        />
      </Excalidraw>,
    );

    // the badge Markdown is shown, so it can also be copied by hand
    expect(
      await screen.findByDisplayValue(getReadmeBadgeMarkdown(LINK)),
    ).toBeTruthy();

    fireEvent.click(screen.getByText("Copy badge"));
    await waitFor(() =>
      expect(copyTextToSystemClipboard).toHaveBeenCalledWith(
        getReadmeBadgeMarkdown(LINK),
      ),
    );
  });
});
