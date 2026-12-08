import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { contentType, resolvePublicPath } from "./lib/static.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const defaultPublicDir = path.join(here, "public");

function sendText(res, status, body, headers = {}) {
  res.writeHead(status, {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    ...headers,
  });
  res.end(body);
}

export function createServer(publicDir = defaultPublicDir) {
  return http.createServer((req, res) => {
    const isHead = req.method === "HEAD";
    if (req.method !== "GET" && !isHead) {
      return sendText(res, 405, "Method not allowed", { Allow: "GET, HEAD" });
    }

    const urlPath = (req.url || "/").split(/[?#]/)[0];
    if (urlPath === "/healthz") {
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Content-Length": 2 });
      return res.end(isHead ? undefined : "ok");
    }

    const filePath = resolvePublicPath(publicDir, req.url || "/");
    if (!filePath) return sendText(res, 404, "Not found");

    fs.stat(filePath, (err, stat) => {
      if (err || !stat.isFile()) return sendText(res, 404, "Not found");

      const type = contentType(filePath);
      const headers = {
        "Content-Type": type,
        "Content-Length": stat.size,
        "Cache-Control": type.startsWith("text/html") ? "no-cache" : "public, max-age=300",
      };
      if (isHead) {
        res.writeHead(200, headers);
        return res.end();
      }

      const stream = fs.createReadStream(filePath);
      stream.on("open", () => {
        res.writeHead(200, headers);
        stream.pipe(res);
      });
      res.on("close", () => stream.destroy());
      stream.on("error", () => {
        if (!res.headersSent) sendText(res, 500, "Server error");
        else res.destroy();
      });
    });
  });
}

function runsAsEntry() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

const isEntry = runsAsEntry();
if (isEntry) {
  const port = process.env.PORT || 3000;
  createServer().listen(port, () => {
    console.log(`Listening on port ${port}`);
  });
}
