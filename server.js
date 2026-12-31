import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? "0.0.0.0" : "127.0.0.1";

const ALLOWED_FILES = new Set([
  "index.html",
  "styles.css",
  "app.js",
  "audio.js",
  "battlemap.js",
  "combatVfx.js",
  "data.js",
  "dicetray.js",
  "doodles.js",
  "engine.js",
  "share.js",
  "sim.worker.js",
  "simClient.js",
  "storage.js",
  "roster.js",
  "v2/workbench.html",
  "v2/workbench.js",
  "v2/engine-v2.js",
  "v2/roster-v2.json",
]);

const DOODLE_FILE_RE = /^doodles\/[A-Za-z0-9_-]+\.js$/;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function resolvePublicFile(rawPathname, searchParams = null) {
  let pathname = rawPathname;
  try {
    pathname = decodeURIComponent(rawPathname);
  } catch {
    return null;
  }
  if (pathname === "/") {
    if (searchParams && searchParams.get("v2") === "1") {
      return path.join(ROOT, "v2", "workbench.html");
    }
    return path.join(ROOT, "index.html");
  }
  const rel = pathname.replace(/^\/+/, "");
  if (!ALLOWED_FILES.has(rel) && !DOODLE_FILE_RE.test(rel)) {
    return null;
  }
  const resolved = path.resolve(ROOT, rel);
  if (!resolved.startsWith(ROOT + path.sep)) return null;
  return resolved;
}

const server = http.createServer((req, res) => {
  const method = req.method || "GET";
  if (method !== "GET" && method !== "HEAD") {
    res.writeHead(405, {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      Allow: "GET, HEAD",
    });
    res.end("Method Not Allowed");
    return;
  }

  const parsedUrl = new URL(req.url || "/", "http://localhost");
  if (parsedUrl.pathname === "/healthz") {
    res.writeHead(200, {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-cache",
    });
    res.end(method === "HEAD" ? undefined : "ok");
    return;
  }

  const filePath = resolvePublicFile(parsedUrl.pathname, parsedUrl.searchParams);
  if (!filePath) {
    res.writeHead(404, {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    });
    res.end("Not Found");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(err.code === "ENOENT" ? 404 : 500, {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(err.code === "ENOENT" ? "Not Found" : "Internal Server Error");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=60",
    });
    res.end(method === "HEAD" ? undefined : data);
  });
});

server.listen(port, host, () => {
  console.log(`Dakkle listening at http://localhost:${port}`);
});
