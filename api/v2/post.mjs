import { randomBytes } from "node:crypto";

import {
  MAX_BYTES,
  isConfigured,
  saveShare,
} from "../_shareStore.mjs";

// POST /api/v2/post: stores an encrypted drawing and returns { id }, the same
// reply json.excalidraw.com gives, so the app's share code works unchanged.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error_class: "MethodNotAllowed" });
  }
  if (!isConfigured()) {
    return res.status(503).json({ error_class: "StorageNotConfigured" });
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BYTES) {
      // the app shows its "too big to share" message for this error class
      return res.status(413).json({ error_class: "RequestTooLargeError" });
    }
    chunks.push(chunk);
  }
  if (!size) {
    return res.status(400).json({ error_class: "EmptyRequest" });
  }

  const id = randomBytes(16).toString("base64url");
  try {
    await saveShare(id, Buffer.concat(chunks));
  } catch (error) {
    console.error(error);
    return res.status(502).json({ error_class: "StorageError" });
  }
  return res.status(200).json({ id });
}
