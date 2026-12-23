// Storage for shareable links on this demo build (Vercel functions + Upstash
// Redis). excalidraw.com keeps shared drawings on its own server, which only
// accepts uploads from excalidraw.com, so a copy hosted elsewhere needs its own.
//
// The drawing arrives already encrypted in the browser; the key stays in the
// link's #hash and never reaches this server, so we only ever store ciphertext.

// Vercel's Upstash Redis integration sets one of these pairs
const REST_URL =
  process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REST_TOKEN =
  process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

/** shared drawings are kept for 90 days */
const TTL_SECONDS = 60 * 60 * 24 * 90;

/** Upstash's free plan caps one request at 1 MB; base64 adds a third */
export const MAX_BYTES = 700 * 1024;

export const isConfigured = () => Boolean(REST_URL && REST_TOKEN);

const command = async (args) => {
  const response = await fetch(REST_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REST_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  if (!response.ok) {
    throw new Error(`share store responded ${response.status}`);
  }
  return (await response.json()).result;
};

const key = (id) => `share:${id}`;

export const saveShare = (id, bytes) =>
  command([
    "SET",
    key(id),
    Buffer.from(bytes).toString("base64"),
    "EX",
    `${TTL_SECONDS}`,
  ]);

export const loadShare = async (id) => {
  const value = await command(["GET", key(id)]);
  return value ? Buffer.from(value, "base64") : null;
};

/** link ids: URL-safe, and never contain the "," that separates the key */
export const isValidId = (id) => /^[A-Za-z0-9_-]{16,32}$/.test(id);
