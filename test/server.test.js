import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { contentType, resolvePublicPath } from "../lib/static.js";
import { createServer } from "../server.js";

test("contentType maps known extensions", () => {
  assert.equal(contentType("a.html"), "text/html; charset=utf-8");
  assert.equal(contentType("a.css"), "text/css; charset=utf-8");
  assert.equal(contentType("a.js"), "text/javascript; charset=utf-8");
  assert.equal(contentType("a.mjs"), "text/javascript; charset=utf-8");
  assert.equal(contentType("a.json"), "application/json; charset=utf-8");
  assert.equal(contentType("a.svg"), "image/svg+xml");
  assert.equal(contentType("a.png"), "image/png");
  assert.equal(contentType("a.ico"), "image/x-icon");
  assert.equal(contentType("a.woff2"), "font/woff2");
  assert.equal(contentType("a.txt"), "text/plain; charset=utf-8");
});

test("contentType is case-insensitive and falls back", () => {
  assert.equal(contentType("A.HTML"), "text/html; charset=utf-8");
  assert.equal(contentType("a.unknown"), "application/octet-stream");
  assert.equal(contentType("noext"), "application/octet-stream");
});

const root = path.resolve("/srv/public");

test("resolvePublicPath maps / to index.html", () => {
  assert.equal(resolvePublicPath(root, "/"), path.join(root, "index.html"));
});

test("resolvePublicPath strips query and hash", () => {
  assert.equal(resolvePublicPath(root, "/css/base.css?v=2"), path.join(root, "css", "base.css"));
  assert.equal(resolvePublicPath(root, "/css/base.css#x"), path.join(root, "css", "base.css"));
  assert.equal(resolvePublicPath(root, "/?a=1"), path.join(root, "index.html"));
});

test("resolvePublicPath decodes encoded segments", () => {
  assert.equal(resolvePublicPath(root, "/a%20b.txt"), path.join(root, "a b.txt"));
});

test("resolvePublicPath rejects traversal", () => {
  assert.equal(resolvePublicPath(root, "/../server.js"), null);
  assert.equal(resolvePublicPath(root, "/%2e%2e/server.js"), null);
  assert.equal(resolvePublicPath(root, "/css/../../server.js"), null);
  assert.equal(resolvePublicPath(root, "/..%2fserver.js"), null);
});

test("resolvePublicPath rejects malformed encoding and NUL bytes", () => {
  assert.equal(resolvePublicPath(root, "/%E0%A4%A"), null);
  assert.equal(resolvePublicPath(root, "/a%00b"), null);
});

let tmp;
let server;
let base;

before(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nb-public-"));
  fs.writeFileSync(path.join(tmp, "index.html"), "<!doctype html><p>hi</p>");
  fs.writeFileSync(path.join(tmp, "app.css"), "body{}");
  fs.mkdirSync(path.join(tmp, "dir"));
  server = createServer(tmp);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(tmp, { recursive: true, force: true });
});

test("GET / serves html with no-cache", async () => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "text/html; charset=utf-8");
  assert.equal(res.headers.get("cache-control"), "no-cache");
  assert.equal(await res.text(), "<!doctype html><p>hi</p>");
});

test("GET css is cached for 300 seconds", async () => {
  const res = await fetch(`${base}/app.css`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "text/css; charset=utf-8");
  assert.equal(res.headers.get("cache-control"), "public, max-age=300");
});

test("HEAD returns headers and no body", async () => {
  const res = await fetch(`${base}/app.css`, { method: "HEAD" });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-length"), "6");
  assert.equal(await res.text(), "");
});

test("POST returns 405 with Allow", async () => {
  const res = await fetch(`${base}/`, { method: "POST" });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get("allow"), "GET, HEAD");
});

test("/healthz returns ok", async () => {
  const res = await fetch(`${base}/healthz`);
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "ok");
});

test("unknown paths and directories return plain-text 404", async () => {
  for (const p of ["/nope.js", "/dir", "/%E0%A4%A"]) {
    const res = await fetch(`${base}${p}`);
    assert.equal(res.status, 404, p);
    assert.equal(res.headers.get("content-type"), "text/plain; charset=utf-8");
    assert.equal(await res.text(), "Not found");
  }
});

test("traversal over the wire returns 404", async () => {
  const net = await import("node:net");
  const port = server.address().port;
  for (const p of ["/../server.js", "/%2e%2e/server.js"]) {
    const status = await new Promise((resolve, reject) => {
      const socket = net.connect(port, "127.0.0.1", () => {
        socket.write(`GET ${p} HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n`);
      });
      let data = "";
      socket.on("data", (d) => (data += d));
      socket.on("end", () => resolve(Number(data.split(" ")[1])));
      socket.on("error", reject);
    });
    assert.equal(status, 404, p);
  }
});
