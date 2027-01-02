import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? "0.0.0.0" : "127.0.0.1";

const ALLOWED_FILES = new Set([
  "index.html",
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
  "rules/engine-11e.js",
  "assets/og-card.png",
]);

const DOODLE_FILE_RE = /^doodles\/[A-Za-z0-9_-]+\.js$/;
const UI_FILE_RE = /^ui\/[A-Za-z0-9_-]+\.js$/;
const STYLE_FILE_RE = /^styles\/[A-Za-z0-9_-]+\.css$/;
const BOT_UA_RE = /bot|crawl|spider|slurp|curl|wget|headless|pingdom|uptime/i;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

const COMPRESSIBLE_EXTS = new Set([".html", ".css", ".js", ".json", ".svg"]);
const MAX_EVENT_BYTES = 256;
const ALLOWED_EVENTS = new Set(["daily_complete"]);

const BASE_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; worker-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'",
};

function resolvePublicFile(rawPathname) {
  let pathname = rawPathname;
  try {
    pathname = decodeURIComponent(rawPathname);
  } catch {
    return null;
  }
  if (pathname === "/") {
    return path.join(ROOT, "index.html");
  }
  const rel = pathname.replace(/^\/+/, "");
  if (
    !ALLOWED_FILES.has(rel) &&
    !DOODLE_FILE_RE.test(rel) &&
    !UI_FILE_RE.test(rel) &&
    !STYLE_FILE_RE.test(rel)
  ) {
    return null;
  }
  const resolved = path.resolve(ROOT, rel);
  if (!resolved.startsWith(ROOT + path.sep)) return null;
  return resolved;
}

function pickEncoding(acceptEncoding) {
  const header = String(acceptEncoding || "").toLowerCase();
  if (header.includes("br")) return "br";
  if (header.includes("gzip")) return "gzip";
  return null;
}

function sendText(res, status, body, method, extraHeaders = {}) {
  res.writeHead(status, {
    ...BASE_HEADERS,
    "Content-Type": "text/plain; charset=utf-8",
    ...extraHeaders,
  });
  res.end(method === "HEAD" ? undefined : body);
}

function logMetric(payload) {
  // Structured JSON line read by Cloud Run Logging / `npm run stats` (zero IP, UA, or cookies).
  console.log(JSON.stringify({ metric: "dakkle_event", ...payload }));
}

function handleEventBeacon(req, res) {
  let total = 0;
  let aborted = false;
  const chunks = [];

  req.on("data", (chunk) => {
    total += chunk.length;
    if (total > MAX_EVENT_BYTES) {
      aborted = true;
      sendText(res, 413, "Payload Too Large", "POST");
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });

  req.on("end", () => {
    if (aborted) return;
    let parsed;
    try {
      parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
      sendText(res, 400, "Invalid JSON", "POST");
      return;
    }
    if (!parsed || typeof parsed !== "object" || !ALLOWED_EVENTS.has(parsed.event)) {
      sendText(res, 400, "Unsupported event", "POST");
      return;
    }
    const payload = { event: parsed.event };
    if (Number.isInteger(parsed.score) && parsed.score >= 0 && parsed.score <= 5) {
      payload.score = parsed.score;
    }
    logMetric(payload);
    res.writeHead(204, { ...BASE_HEADERS, "Cache-Control": "no-store" });
    res.end();
  });

  req.on("error", () => {
    if (!aborted && !res.headersSent) {
      sendText(res, 400, "Bad Request", "POST");
    }
  });
}

export function createServer() {
  const assetCache = new Map();

  function loadAsset(filePath, callback) {
    fs.stat(filePath, (statErr, stat) => {
      if (statErr) return callback(statErr);
      const cached = assetCache.get(filePath);
      if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
        return callback(null, cached);
      }
      fs.readFile(filePath, (readErr, raw) => {
        if (readErr) return callback(readErr);
        const ext = path.extname(filePath).toLowerCase();
        const etag = `"${crypto.createHash("sha256").update(raw).digest("base64url").slice(0, 16)}"`;
        const entry = {
          mtimeMs: stat.mtimeMs,
          size: stat.size,
          ext,
          raw,
          br: null,
          gz: null,
          etag,
        };
        if (COMPRESSIBLE_EXTS.has(ext) && raw.length >= 256) {
          entry.br = zlib.brotliCompressSync(raw, {
            params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 },
          });
          entry.gz = zlib.gzipSync(raw, { level: 6 });
        }
        assetCache.set(filePath, entry);
        callback(null, entry);
      });
    });
  }

  return http.createServer((req, res) => {
    const method = req.method || "GET";
    const parsedUrl = new URL(req.url || "/", "http://localhost");

    if (parsedUrl.pathname === "/api/event") {
      if (method !== "POST") {
        sendText(res, 405, "Method Not Allowed", method, { Allow: "POST" });
        return;
      }
      handleEventBeacon(req, res);
      return;
    }

    if (method !== "GET" && method !== "HEAD") {
      sendText(res, 405, "Method Not Allowed", method, { Allow: "GET, HEAD" });
      return;
    }

    if (parsedUrl.pathname === "/health" || parsedUrl.pathname === "/api/health") {
      sendText(res, 200, "ok", method, { "Cache-Control": "no-cache" });
      return;
    }

    const filePath = resolvePublicFile(parsedUrl.pathname);
    if (!filePath) {
      sendText(res, 404, "Not Found", method);
      return;
    }

    loadAsset(filePath, (err, entry) => {
      if (err) {
        sendText(
          res,
          err.code === "ENOENT" ? 404 : 500,
          err.code === "ENOENT" ? "Not Found" : "Internal Server Error",
          method
        );
        return;
      }

      if (
        method === "GET" &&
        parsedUrl.pathname === "/" &&
        !BOT_UA_RE.test(String(req.headers["user-agent"] || ""))
      ) {
        logMetric({
          event: "page_view",
          view: parsedUrl.searchParams.get("roster") === "1" ? "roster" : "daily",
        });
      }

      // ES-module-safe caching: HTML is always revalidated; unhashed modules revalidate via ETag after 5 min.
      const cacheControl =
        entry.ext === ".html" ? "no-cache" : "public, max-age=300, stale-while-revalidate=86400";

      const headers = {
        ...BASE_HEADERS,
        "Content-Type": MIME_TYPES[entry.ext] || "application/octet-stream",
        "Cache-Control": cacheControl,
        ETag: entry.etag,
        Vary: "Accept-Encoding",
      };

      if (req.headers["if-none-match"] === entry.etag) {
        res.writeHead(304, headers);
        res.end();
        return;
      }

      let payload = entry.raw;
      const enc = COMPRESSIBLE_EXTS.has(entry.ext) ? pickEncoding(req.headers["accept-encoding"]) : null;
      if (enc === "br" && entry.br) {
        payload = entry.br;
        headers["Content-Encoding"] = "br";
      } else if (enc === "gzip" && entry.gz) {
        payload = entry.gz;
        headers["Content-Encoding"] = "gzip";
      }
      headers["Content-Length"] = String(payload.length);

      res.writeHead(200, headers);
      res.end(method === "HEAD" ? undefined : payload);
    });
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const server = createServer();
  server.listen(port, host, () => {
    console.log(`Dakkle listening at http://localhost:${port}`);
  });
}
