import path from "node:path";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

export function contentType(filePath) {
  const ext = path.extname(String(filePath)).toLowerCase();
  return TYPES[ext] || "application/octet-stream";
}

// Maps a request URL path to a file path inside publicDir.
// Returns null when the path is malformed or escapes publicDir.
export function resolvePublicPath(publicDir, urlPath) {
  let raw = String(urlPath);
  const cut = raw.search(/[?#]/);
  if (cut !== -1) raw = raw.slice(0, cut);

  let decoded;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return null;
  }
  if (decoded.includes("\0")) return null;
  if (!decoded.startsWith("/")) decoded = "/" + decoded;
  if (decoded === "/") decoded = "/index.html";

  const root = path.resolve(publicDir);
  const target = path.resolve(root, "." + decoded);
  if (target === root || target.startsWith(root + path.sep)) return target;
  return null;
}
