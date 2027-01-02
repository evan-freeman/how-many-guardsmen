#!/usr/bin/env node
// Generates assets/og-card.png (1200x630) from Dakkle's hand-coded SVG doodles (no AI image generators).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { ensureDoodlesLoaded, renderDoodleSVG } from "../doodles.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_PATH = path.join(ROOT, "assets", "og-card.png");

await ensureDoodlesLoaded(["cadian", "gargantuan_squiggoth"]);

const leftSvg = renderDoodleSVG("cadian", "A", "idle").replace(
  "<svg ",
  '<svg width="310" height="310" '
);
const rightSvg = renderDoodleSVG("gargantuan_squiggoth", "B", "idle").replace(
  "<svg ",
  '<svg width="310" height="310" '
);

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background:
      radial-gradient(circle at 20% 20%, rgba(212,168,67,0.16), transparent 52%),
      radial-gradient(circle at 82% 78%, rgba(184,50,39,0.20), transparent 50%),
      linear-gradient(155deg, #1a1c20 0%, #101216 100%);
    color: #f2ead7;
    font-family: "DejaVu Sans", "Liberation Sans", sans-serif;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 40px 54px;
    border: 6px solid #d4a843;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .brand {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .title {
    font-size: 72px;
    font-weight: 900;
    letter-spacing: 0.08em;
    color: #f0c965;
    line-height: 0.95;
  }
  .sub {
    font-size: 24px;
    font-weight: 700;
    letter-spacing: 0.16em;
    color: #d6cbb2;
  }
  .pill {
    padding: 10px 18px;
    border: 2px solid #d4a843;
    border-radius: 6px;
    font-size: 18px;
    font-weight: 800;
    letter-spacing: 0.1em;
    color: #f0c965;
    background: rgba(212,168,67,0.12);
  }
  .stage {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    margin: 12px 0;
  }
  .card {
    background: #f5f0e2;
    border: 4px solid #2b2620;
    border-radius: 14px;
    padding: 14px;
    box-shadow: 0 14px 30px rgba(0,0,0,0.45);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .card.a { transform: rotate(-2deg); border-color: #d4a843; }
  .card.b { transform: rotate(2deg); border-color: #c8322b; }
  .vs-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    text-align: center;
    flex: 1;
  }
  .vs {
    font-size: 78px;
    font-weight: 900;
    font-style: italic;
    color: #e8c266;
    text-shadow: 4px 4px 0 #991f19;
    line-height: 1;
  }
  .desc {
    font-size: 23px;
    font-weight: 700;
    line-height: 1.3;
    color: #f2ead7;
    max-width: 340px;
  }
  .foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 19px;
    font-weight: 600;
    color: #a6a094;
    border-top: 2px solid rgba(212,168,67,0.28);
    padding-top: 14px;
  }
  .url { color: #f0c965; font-weight: 800; letter-spacing: 0.04em; }
</style>
</head>
<body>
  <div class="top">
    <div class="brand">
      <div class="title">DAKKLE</div>
      <div class="sub">DAILY DICE DUELS</div>
    </div>
    <div class="pill">11TH ED · 1,200 TRIALS</div>
  </div>
  <div class="stage">
    <div class="card a">${leftSvg}</div>
    <div class="vs-col">
      <div class="vs">VS</div>
      <div class="desc">Pick the winner across 5 escalating tabletop duels.</div>
    </div>
    <div class="card b">${rightSvg}</div>
  </div>
  <div class="foot">
    <span>72 hand-coded SVG doodles · Monte Carlo rules engine · Zero sign-up</span>
    <span class="url">dakkle.cloud.run</span>
  </div>
</body>
</html>`;

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "dakkle-og-"));
const htmlPath = path.join(tmpDir, "og.html");
fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(htmlPath, html);

try {
  execFileSync(
    "google-chrome",
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--hide-scrollbars",
      "--window-size=1200,630",
      `--screenshot=${OUT_PATH}`,
      `file://${htmlPath}`,
    ],
    { stdio: "pipe" }
  );
  console.log(`Generated ${OUT_PATH} (${Math.round(fs.statSync(OUT_PATH).size / 1024)} KB)`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
