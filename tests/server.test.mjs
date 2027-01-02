import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "../server.js";

let server;
let baseUrl;

before(async () => {
  server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

describe("Hardened static server & cookieless beacon", () => {
  it("serves /health and /api/health with 200 ok", async () => {
    for (const p of ["/health", "/api/health"]) {
      const res = await fetch(`${baseUrl}${p}`);
      assert.equal(res.status, 200);
      assert.equal(await res.text(), "ok");
    }
  });

  it("serves / with security headers and CSP", async () => {
    const res = await fetch(`${baseUrl}/`, { headers: { "User-Agent": "curl/8.0" } });
    assert.equal(res.status, 200);
    assert.ok(res.headers.get("content-security-policy")?.includes("default-src 'self'"));
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    assert.equal(res.headers.get("cache-control"), "no-cache");
  });

  it("compresses /app.js with br/gzip and honors ETag 304", async () => {
    const brRes = await fetch(`${baseUrl}/app.js`, { headers: { "Accept-Encoding": "br" } });
    assert.equal(brRes.status, 200);
    assert.equal(brRes.headers.get("content-encoding"), "br");
    const etag = brRes.headers.get("etag");
    assert.ok(etag);
    await brRes.arrayBuffer();

    const gzRes = await fetch(`${baseUrl}/app.js`, { headers: { "Accept-Encoding": "gzip" } });
    assert.equal(gzRes.status, 200);
    assert.equal(gzRes.headers.get("content-encoding"), "gzip");
    await gzRes.arrayBuffer();

    const notMod = await fetch(`${baseUrl}/app.js`, { headers: { "If-None-Match": etag } });
    assert.equal(notMod.status, 304);
  });

  it("serves /assets/og-card.png as image/png", async () => {
    const res = await fetch(`${baseUrl}/assets/og-card.png`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("content-type"), "image/png");
    const buf = await res.arrayBuffer();
    assert.ok(buf.byteLength > 10000);
  });

  it("validates POST /api/event strictly", async () => {
    const ok = await fetch(`${baseUrl}/api/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "daily_complete", score: 5 }),
    });
    assert.equal(ok.status, 204);

    const bad = await fetch(`${baseUrl}/api/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "unknown" }),
    });
    assert.equal(bad.status, 400);

    const big = await fetch(`${baseUrl}/api/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pad: "x".repeat(300) }),
    });
    assert.equal(big.status, 413);

    const wrongMethod = await fetch(`${baseUrl}/api/event`);
    assert.equal(wrongMethod.status, 405);
  });

  it("blocks non-allowlisted paths and traversal attempts", async () => {
    for (const p of [
      "/scripts/audit-rules.mjs",
      "/.git/config",
      "/v2/roster-v2.json",
      "/../package.json",
      "/data/retail-snapshot.json",
    ]) {
      const res = await fetch(`${baseUrl}${p}`);
      assert.equal(res.status, 404, `Expected 404 for ${p}, got ${res.status}`);
    }
  });
});
