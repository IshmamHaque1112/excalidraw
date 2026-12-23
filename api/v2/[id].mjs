import { isValidId, loadShare } from "../_shareStore.mjs";

// GET /api/v2/<id>: returns a stored encrypted drawing as raw bytes, like
// json.excalidraw.com does; the browser decrypts it with the key in the link.
export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end();
  }
  const { id } = req.query;
  if (typeof id !== "string" || !isValidId(id)) {
    return res.status(404).end();
  }
  try {
    const bytes = await loadShare(id);
    if (!bytes) {
      return res.status(404).end();
    }
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("Cache-Control", "private, max-age=0, no-store");
    return res.status(200).send(bytes);
  } catch (error) {
    console.error(error);
    return res.status(502).end();
  }
}
