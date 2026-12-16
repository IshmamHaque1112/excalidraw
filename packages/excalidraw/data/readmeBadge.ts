/**
 * "Edit in Excalidraw" badge for GitHub READMEs, docs and blogs. It links to
 * a shareable link, which opens the drawing on excalidraw.com ready to edit
 * (so viewers can remix it). The link is created only when the user clicks
 * "Shareable link", which uploads the drawing end-to-end encrypted.
 */

export const README_BADGE_LABEL = "Edit in Excalidraw";

/** static badge image (shields.io), in Excalidraw's purple */
export const README_BADGE_IMAGE_URL =
  "https://img.shields.io/badge/Edit_in-Excalidraw-6965db";

/**
 * Adds tracking to the shareable link so visits from badges can be counted.
 * The drawing's id and key stay in the #hash, which is never sent to servers.
 */
export const getReadmeBadgeLink = (shareableLink: string) => {
  try {
    const url = new URL(shareableLink);
    url.searchParams.set("utm_source", "excalidraw");
    url.searchParams.set("utm_medium", "readme-badge");
    return url.toString();
  } catch {
    return shareableLink;
  }
};

/** Markdown to paste into a README: a clickable badge */
export const getReadmeBadgeMarkdown = (shareableLink: string) =>
  `[![${README_BADGE_LABEL}](${README_BADGE_IMAGE_URL})](${getReadmeBadgeLink(
    shareableLink,
  )})`;
