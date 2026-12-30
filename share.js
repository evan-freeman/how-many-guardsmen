// M5: ?duel= challenge link codec and 840x540 Canvas scorecard PNG export.
// Pure ES module safe to import in both Node (codec) and browsers (codec + canvas).

const DEFAULT_BASE_URL = "https://doodlehammer.cloud.run/";
const VALID_ENGAGEMENTS = new Set(["clash", "shootout", "melee"]);
const ROMAN_FLOORS = ["I", "II", "III", "IV", "V"];
const B64URL_RE = /^[A-Za-z0-9\-_]+$/;
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const PALETTE = {
  iron: "#1a1c20",
  ironDeep: "#121418",
  ironPlate: "#242830",
  ironLine: "#363b46",
  parchment: "#f2ead7",
  muted: "#a6a094",
  crimson: "#c8322b",
  crimsonBright: "#e0423a",
  crimsonDark: "#4a1613",
  brass: "#d4a843",
  brassBright: "#e8c266",
  brassDim: "#7f6323",
  auspex: "#58c472",
  auspexDark: "#1d4528",
};

const FONT_DISPLAY = '"Oswald", "Impact", "Arial Narrow", "Trebuchet MS", sans-serif';
const FONT_BODY = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const FONT_MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

function clampInt(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  const r = Math.round(n);
  return r < lo ? lo : r > hi ? hi : r;
}

function fmtNum(n) {
  return Math.round(Number(n) || 0).toLocaleString("en-US");
}

function fmtUSD(n) {
  const val = Number(n) || 0;
  return val >= 100
    ? "$" + Math.round(val).toLocaleString("en-US")
    : "$" + val.toFixed(0);
}

function toBase64Url(str) {
  let b64;
  if (typeof TextEncoder !== "undefined" && typeof btoa === "function") {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    b64 = btoa(bin);
  } else if (typeof Buffer !== "undefined") {
    b64 = Buffer.from(str, "utf8").toString("base64");
  } else {
    throw new Error("No UTF-8 base64 encoder available");
  }
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(input) {
  if (typeof input !== "string" || !input || !B64URL_RE.test(input)) return null;
  if (input.length % 4 === 1) return null;
  const padLen = (4 - (input.length % 4)) % 4;
  const b64 = input.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(padLen);

  try {
    if (typeof TextDecoder !== "undefined" && typeof atob === "function") {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    }
    if (typeof Buffer !== "undefined") {
      return Buffer.from(b64, "base64").toString("utf8");
    }
  } catch {
    return null;
  }
  return null;
}

function packMods(mods) {
  if (!mods || typeof mods !== "object" || Array.isArray(mods)) return undefined;
  const packed = {};
  for (const [k, v] of Object.entries(mods)) {
    if (FORBIDDEN_KEYS.has(k)) continue;
    if (v === false || v === 0 || v === "none" || v === null || v === undefined || v === "") {
      continue;
    }
    if (typeof v === "boolean" || typeof v === "number" || typeof v === "string") {
      packed[k] = v;
    }
  }
  return Object.keys(packed).length > 0 ? packed : undefined;
}

function unpackMods(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    if (FORBIDDEN_KEYS.has(k)) continue;
    if (v === false || v === 0 || v === "none" || v === null || v === undefined || v === "") {
      continue;
    }
    if (typeof v === "boolean" || (typeof v === "number" && Number.isFinite(v)) || typeof v === "string") {
      out[k] = v;
    }
  }
  return out;
}

export function encodeChallengeParam({
  unitAId,
  countA,
  unitBId,
  countB,
  engagement = "clash",
  mods = {},
  twistId = null,
  senderPick = null,
} = {}) {
  const a = typeof unitAId === "string" ? unitAId.trim() : "";
  const b = typeof unitBId === "string" ? unitBId.trim() : "";
  if (!a || !b) {
    throw new Error("unitAId and unitBId must be non-empty strings");
  }
  const ca = clampInt(countA, 1, 5000);
  const cb = clampInt(countB, 1, 5000);
  if (ca === null || cb === null) {
    throw new Error("countA and countB must be finite numbers");
  }
  const e = VALID_ENGAGEMENTS.has(engagement) ? engagement : "clash";
  const packed = { a, ca, b, cb, e };

  const m = packMods(mods);
  if (m) packed.m = m;
  if (typeof twistId === "string" && twistId.trim()) {
    packed.tw = twistId.trim();
  }
  if (senderPick === "A" || senderPick === "B") {
    packed.p = senderPick;
  }

  return toBase64Url(JSON.stringify(packed));
}

export function buildChallengeUrl(payload, baseUrl) {
  let cleanBase = baseUrl;
  if (!cleanBase) {
    if (typeof window !== "undefined" && window.location) {
      cleanBase = window.location.origin + window.location.pathname;
    } else {
      cleanBase = DEFAULT_BASE_URL;
    }
  }
  const cleanOriginPath = String(cleanBase).split("#")[0].split("?")[0];
  return `${cleanOriginPath}?duel=${encodeChallengeParam(payload)}`;
}

export function decodeChallengeParam(paramStr) {
  if (typeof paramStr !== "string" || !paramStr.trim()) return null;
  const jsonStr = fromBase64Url(paramStr.trim());
  if (!jsonStr) return null;

  let data;
  try {
    data = JSON.parse(jsonStr);
  } catch {
    return null;
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;

  const unitAId = typeof data.a === "string" ? data.a.trim() : "";
  const unitBId = typeof data.b === "string" ? data.b.trim() : "";
  if (!unitAId || !unitBId) return null;

  const countA = clampInt(data.ca, 1, 5000);
  const countB = clampInt(data.cb, 1, 5000);
  if (countA === null || countB === null) return null;

  const engagement =
    VALID_ENGAGEMENTS.has(data.e)
      ? data.e
      : data.e === undefined || data.e === null
        ? "clash"
        : null;
  if (!engagement) return null;

  const senderPick = data.p === "A" || data.p === "B" ? data.p : null;
  const twistId = typeof data.tw === "string" && data.tw.trim() ? data.tw.trim() : null;
  const mods = unpackMods(data.m);

  return { unitAId, countA, unitBId, countB, engagement, mods, twistId, senderPick };
}

// =========================================================================
// CANVAS SCORECARD PNG RENDERER
// =========================================================================

function humanizeUnitId(id) {
  if (!id || typeof id !== "string") return "Unit";
  return id
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function normalizeScoreRow(item, idx) {
  const floorNum = idx;
  const roman = ROMAN_FLOORS[floorNum] || String(floorNum + 1);
  if (!item || typeof item !== "object") {
    return {
      roman,
      isBoss: floorNum === 4,
      correct: false,
      points: 0,
      summary: `Floor ${roman}`,
      meta: "No record",
      usd: 0,
    };
  }

  // Full { matchup, result } shape from live app state.
  if (item.matchup && item.result) {
    const m = item.matchup;
    const r = item.result;
    const aName = m.sideA?.unit?.shortName || m.sideA?.unit?.name || humanizeUnitId(m.sideA?.unit?.id);
    const bName = m.sideB?.unit?.shortName || m.sideB?.unit?.name || humanizeUnitId(m.sideB?.unit?.id);
    const cA = Number(m.sideA?.count) || 0;
    const cB = Number(m.sideB?.count) || 0;
    const favPct = Math.round((Number(m.duel?.favoritePct) || 0) * 100);
    const favName = m.duel?.winner === "A" ? aName : bName;
    const twistPart = m.twist?.label ? `${m.twist.label} · ` : "";
    const econ = m.duel?.economy;
    return {
      roman: m.stage?.roman || roman,
      isBoss: Boolean(m.stage?.isBoss || floorNum === 4),
      correct: Boolean(r.correct),
      points: Number(r.points) || 0,
      summary: `${fmtNum(cA)}x ${aName} vs ${fmtNum(cB)}x ${bName}`,
      meta: `${twistPart}Fav: ${favName} (${favPct}%)`,
      usd: (Number(econ?.a?.usd) || 0) + (Number(econ?.b?.usd) || 0),
    };
  }

  // Compact saved pick entry shape from storage.js.
  const fIdx = Number.isFinite(Number(item.floorIdx)) ? Number(item.floorIdx) : floorNum;
  const aName = item.aName || humanizeUnitId(item.aId);
  const bName = item.bName || humanizeUnitId(item.bId);
  const favPct = Math.round((Number(item.favPct) || 0) * 100);
  const favName = item.winner === "A" ? aName : item.winner === "B" ? bName : "";
  const twistPart = item.twistId ? `${humanizeUnitId(item.twistId)} · ` : "";
  return {
    roman: ROMAN_FLOORS[fIdx] || String(fIdx + 1),
    isBoss: fIdx === 4,
    correct: Boolean(item.correct),
    points: Number(item.points) || 0,
    summary: `${fmtNum(item.cA)}x ${aName} vs ${fmtNum(item.cB)}x ${bName}`,
    meta: favName ? `${twistPart}Fav: ${favName} (${favPct}%)` : item.stamp || "",
    usd: (Number(item.usdA) || 0) + (Number(item.usdB) || 0),
  };
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawRivet(ctx, cx, cy, r = 4.2) {
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.65)";
  ctx.beginPath();
  ctx.arc(cx + 0.8, cy + 1.1, r + 0.6, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, 0.4, cx, cy, r);
  grad.addColorStop(0, PALETTE.brassBright);
  grad.addColorStop(0.55, PALETTE.brass);
  grad.addColorStop(1, PALETTE.brassDim);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#2b210d";
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();
}

function truncateText(ctx, text, maxWidth) {
  const str = String(text || "");
  if (ctx.measureText(str).width <= maxWidth) return str;
  let out = str;
  while (out.length > 1 && ctx.measureText(out + "...").width > maxWidth) {
    out = out.slice(0, -1);
  }
  return out + "...";
}

function wrapLines(ctx, text, maxWidth, maxLines = 2) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const next = current + " " + words[i];
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        current = words.slice(i).join(" ");
        break;
      }
      current = words[i];
    }
  }
  lines.push(truncateText(ctx, current, maxWidth));
  return lines.slice(0, maxLines);
}

function drawStatusIcon(ctx, cx, cy, row) {
  ctx.save();
  const fill = row.correct ? PALETTE.auspexDark : PALETTE.crimsonDark;
  const stroke = row.correct
    ? (row.isBoss ? PALETTE.brassBright : PALETTE.auspex)
    : PALETTE.crimsonBright;

  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (row.correct && row.isBoss) {
    // Crisp vector crown for cleared Titan Boss floor.
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.moveTo(cx - 5.8, cy + 4);
    ctx.lineTo(cx - 6.4, cy - 2.6);
    ctx.lineTo(cx - 2.4, cy + 0.5);
    ctx.lineTo(cx, cy - 4.8);
    ctx.lineTo(cx + 2.4, cy + 0.5);
    ctx.lineTo(cx + 6.4, cy - 2.6);
    ctx.lineTo(cx + 5.8, cy + 4);
    ctx.closePath();
    ctx.fill();
  } else if (row.correct) {
    ctx.strokeStyle = PALETTE.auspex;
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 4.4, cy + 0.2);
    ctx.lineTo(cx - 1.2, cy + 3.4);
    ctx.lineTo(cx + 4.8, cy - 3.6);
    ctx.stroke();
  } else {
    ctx.strokeStyle = PALETTE.crimsonBright;
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 3.8, cy - 3.8);
    ctx.lineTo(cx + 3.8, cy + 3.8);
    ctx.moveTo(cx + 3.8, cy - 3.8);
    ctx.lineTo(cx - 3.8, cy + 3.8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFallbackBossBadge(ctx, x, y, size, bossCleared) {
  const cx = x + size / 2;
  const cy = y + size / 2;
  const accent = bossCleared ? PALETTE.auspex : PALETTE.crimsonBright;

  ctx.save();
  // Subtle recessed glow inside frame.
  const bg = ctx.createRadialGradient(cx, cy - 10, 12, cx, cy, size * 0.65);
  bg.addColorStop(0, bossCleared ? "rgba(88,196,114,0.22)" : "rgba(200,50,43,0.24)");
  bg.addColorStop(1, PALETTE.ironDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, size, size);

  // Outer laurel ring ticks.
  ctx.strokeStyle = PALETTE.brassDim;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.39, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (size * 0.36), cy + Math.sin(a) * (size * 0.36));
    ctx.lineTo(cx + Math.cos(a) * (size * 0.42), cy + Math.sin(a) * (size * 0.42));
    ctx.stroke();
  }

  // Iron octagonal seal.
  ctx.beginPath();
  const r = size * 0.31;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = PALETTE.ironPlate;
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Crossed stylized blades.
  ctx.strokeStyle = PALETTE.parchment;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy + 28);
  ctx.lineTo(cx + 28, cy - 28);
  ctx.moveTo(cx + 28, cy + 28);
  ctx.lineTo(cx - 28, cy - 28);
  ctx.stroke();

  // Center emblem: 8-point brass starburst + status core.
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const rad = i % 2 === 0 ? 28 : 13;
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#2b210d";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ironDeep;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = `700 10px ${FONT_MONO}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(bossCleared ? "VICTORY SEAL" : "IMPERIAL RECORD", cx, y + size - 14);
  ctx.restore();
}

function prepareSvgMarkup(svgStr) {
  let s = String(svgStr || "").trim();
  if (!s.includes("<svg")) return "";
  if (!/xmlns\s*=/.test(s)) {
    s = s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!/<svg[^>]*\bwidth\s*=/.test(s)) {
    s = s.replace("<svg", '<svg width="240" height="240"');
  }
  return s;
}

function loadSvgImage(svgStr, timeoutMs = 1500) {
  return new Promise((resolve) => {
    const markup = prepareSvgMarkup(svgStr);
    if (!markup || typeof Blob === "undefined" || typeof Image === "undefined" || typeof URL === "undefined") {
      resolve(null);
      return;
    }
    let url = null;
    let settled = false;
    let timer = null;

    const finish = (img) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      if (url) {
        try { URL.revokeObjectURL(url); } catch {}
      }
      resolve(img);
    };

    try {
      const blob = new Blob([markup], { type: "image/svg+xml;charset=utf-8" });
      url = URL.createObjectURL(blob);
      const img = new Image();
      img.decoding = "sync";
      img.onload = () => finish(img);
      img.onerror = () => finish(null);
      timer = setTimeout(() => finish(null), timeoutMs);
      img.src = url;
    } catch {
      finish(null);
    }
  });
}

export async function renderScorecardPNG({
  dayNumber = 1,
  dateStr = "",
  total = 0,
  cleared = 0,
  rank = { title: "Vox Operator", quip: "" },
  results = [],
  bossSvg = "",
  bossName = "",
  bossCleared = false,
  totalUsd = 0,
} = {}) {
  if (typeof document === "undefined" || !document.createElement) {
    throw new Error("Canvas rendering requires a browser environment");
  }

  const W = 840;
  const H = 540;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to acquire 2D canvas context");
  }

  // Load boss SVG concurrently before final paint.
  const bossImg = await loadSvgImage(bossSvg);

  // 1. Background plate + atmospheric glows + subtle diagonal hatching.
  ctx.fillStyle = PALETTE.ironDeep;
  ctx.fillRect(0, 0, W, H);

  const brassGlow = ctx.createRadialGradient(200, 40, 20, 200, 40, 520);
  brassGlow.addColorStop(0, "rgba(212, 168, 67, 0.14)");
  brassGlow.addColorStop(1, "rgba(212, 168, 67, 0)");
  ctx.fillStyle = brassGlow;
  ctx.fillRect(0, 0, W, H);

  const redGlow = ctx.createRadialGradient(780, 490, 20, 780, 490, 440);
  redGlow.addColorStop(0, "rgba(200, 50, 43, 0.16)");
  redGlow.addColorStop(1, "rgba(200, 50, 43, 0)");
  ctx.fillStyle = redGlow;
  ctx.fillRect(0, 0, W, H);

  drawRoundedRect(ctx, 12, 12, W - 24, H - 24, 6);
  ctx.fillStyle = "rgba(26, 28, 32, 0.88)";
  ctx.fill();

  ctx.save();
  drawRoundedRect(ctx, 12, 12, W - 24, H - 24, 6);
  ctx.clip();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.018)";
  ctx.lineWidth = 2;
  for (let i = -H; i < W + H; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i - H, H);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Double brass border & corner/mid rivets.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, 16, 16, W - 32, H - 32, 4);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.brassDim;
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, 22, 22, W - 44, H - 44, 2);
  ctx.stroke();

  const rivetPts = [
    [30, 30], [W / 2, 29], [W - 30, 30],
    [30, H - 30], [W / 2, H - 29], [W - 30, H - 30],
    [29, H / 2], [W - 29, H / 2],
  ];
  for (const [rx, ry] of rivetPts) drawRivet(ctx, rx, ry, 4);

  // 3. Header bar.
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = `700 24px ${FONT_DISPLAY}`;
  const prefix = "DOODLEHAMMER · ";
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText(prefix, 42, 57);
  const prefixW = ctx.measureText(prefix).width;
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillText(`DAILY #${dayNumber}`, 42 + prefixW, 57);

  ctx.textAlign = "right";
  ctx.font = `600 13px ${FONT_MONO}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(String(dateStr || ""), W - 42, 57);

  ctx.strokeStyle = PALETTE.brassDim;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(40, 81);
  ctx.lineTo(W - 40, 81);
  ctx.stroke();

  // 4. Left panel: score, rank, 5 floor rows, plastic USD witnessed.
  const LX = 40;
  const LW = 492;

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `700 46px ${FONT_DISPLAY}`;
  const scoreMain = fmtNum(total);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillText(scoreMain, LX, 138);
  const scoreW = ctx.measureText(scoreMain).width;

  ctx.font = `600 22px ${FONT_DISPLAY}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(" / 5,000", LX + scoreW + 2, 138);

  // Floors cleared badge on top right of left panel.
  const badgeText = `${cleared}/5 FLOORS CLEARED`;
  ctx.font = `700 11.5px ${FONT_MONO}`;
  const badgeW = ctx.measureText(badgeText).width + 22;
  const badgeX = LX + LW - badgeW;
  const badgeY = 104;
  drawRoundedRect(ctx, badgeX, badgeY, badgeW, 28, 4);
  ctx.fillStyle = cleared >= 5 ? PALETTE.auspexDark : PALETTE.ironPlate;
  ctx.fill();
  ctx.strokeStyle = cleared >= 5 ? PALETTE.auspex : PALETTE.brass;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = cleared >= 5 ? PALETTE.auspex : PALETTE.brassBright;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, badgeX + badgeW / 2, badgeY + 14.5);

  // Rank title & quip.
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `700 18px ${FONT_DISPLAY}`;
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText(truncateText(ctx, String(rank?.title || "Vox Operator").toUpperCase(), LW), LX, 166);

  if (rank?.quip) {
    ctx.font = `italic 12px ${FONT_BODY}`;
    ctx.fillStyle = PALETTE.muted;
    const quipLines = wrapLines(ctx, `"${rank.quip}"`, LW, 2);
    quipLines.forEach((line, i) => {
      ctx.fillText(line, LX, 185 + i * 16);
    });
  }

  // Normalize 5 floor rows.
  const rows = [];
  for (let i = 0; i < 5; i++) {
    rows.push(normalizeScoreRow(results[i], i));
  }
  const computedUsd = totalUsd > 0 ? totalUsd : rows.reduce((sum, r) => sum + (r.usd || 0), 0);

  let rowY = 216;
  const rowH = 40;
  const rowGap = 7;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    drawRoundedRect(ctx, LX, rowY, LW, rowH, 4);
    ctx.fillStyle = PALETTE.ironPlate;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ironLine;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Left accent stripe.
    ctx.fillStyle = row.correct ? PALETTE.auspex : PALETTE.crimson;
    ctx.fillRect(LX, rowY + 1, 4, rowH - 2);

    // Status icon.
    drawStatusIcon(ctx, LX + 24, rowY + rowH / 2, row);

    // Matchup text & subline.
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `700 12.5px ${FONT_BODY}`;
    ctx.fillStyle = PALETTE.parchment;
    const label = `F${row.roman} · ${row.summary}`;
    ctx.fillText(truncateText(ctx, label, LW - 132), LX + 44, rowY + 14.5);

    if (row.meta) {
      ctx.font = `500 10px ${FONT_MONO}`;
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText(truncateText(ctx, row.meta, LW - 132), LX + 44, rowY + 29);
    }

    // Points right-aligned.
    ctx.textAlign = "right";
    ctx.font = `700 14px ${FONT_MONO}`;
    ctx.fillStyle = row.correct ? PALETTE.auspex : PALETTE.crimsonBright;
    ctx.fillText(`+${fmtNum(row.points)}`, LX + LW - 14, rowY + rowH / 2 + 0.5);

    rowY += rowH + rowGap;
  }

  // Plastic USD witnessed bar.
  const usdY = 452;
  drawRoundedRect(ctx, LX, usdY, LW, 28, 4);
  ctx.fillStyle = PALETTE.ironDeep;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ironLine;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = `600 10.5px ${FONT_MONO}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText("PLASTIC WITNESSED", LX + 12, usdY + 14.5);

  ctx.textAlign = "right";
  ctx.font = `700 13px ${FONT_MONO}`;
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillText(fmtUSD(computedUsd), LX + LW - 12, usdY + 14.5);

  // 5. Right panel: Boss doodle portrait & status caption.
  const RX = 556;
  const RY = 98;
  const RW = 244;
  const RH = 382;

  drawRoundedRect(ctx, RX, RY, RW, RH, 5);
  ctx.fillStyle = "#1f232a";
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDim;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Brass corner brackets on right panel.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  const bLen = 12;
  const drawCorner = (x, y, dx, dy) => {
    ctx.beginPath();
    ctx.moveTo(x + dx * bLen, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * bLen);
    ctx.stroke();
  };
  drawCorner(RX, RY, 1, 1);
  drawCorner(RX + RW, RY, -1, 1);
  drawCorner(RX, RY + RH, 1, -1);
  drawCorner(RX + RW, RY + RH, -1, -1);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 10.5px ${FONT_MONO}`;
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillText("FLOOR V · TITAN BOSS", RX + RW / 2, RY + 18);

  // Portrait recess.
  const PX = RX + 14;
  const PY = RY + 32;
  const PS = RW - 28; // 216x216
  drawRoundedRect(ctx, PX, PY, PS, PS, 4);
  ctx.fillStyle = PALETTE.ironDeep;
  ctx.fill();

  ctx.save();
  drawRoundedRect(ctx, PX + 2, PY + 2, PS - 4, PS - 4, 3);
  ctx.clip();
  if (bossImg) {
    ctx.fillStyle = "#fbf8ee";
    ctx.fillRect(PX + 2, PY + 2, PS - 4, PS - 4);
    const iw = bossImg.naturalWidth || bossImg.width || PS;
    const ih = bossImg.naturalHeight || bossImg.height || PS;
    const scale = Math.min((PS - 4) / iw, (PS - 4) / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(bossImg, PX + (PS - dw) / 2, PY + (PS - dh) / 2, dw, dh);
  } else {
    drawFallbackBossBadge(ctx, PX + 2, PY + 2, PS - 4, bossCleared);
  }
  ctx.restore();

  ctx.strokeStyle = bossCleared ? PALETTE.auspex : PALETTE.brass;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, PX, PY, PS, PS, 4);
  ctx.stroke();

  // Boss name & caption pill.
  const resolvedBossName = bossName || "TITAN BOSS";
  ctx.font = `700 16px ${FONT_DISPLAY}`;
  ctx.fillStyle = PALETTE.parchment;
  const nameLines = wrapLines(ctx, resolvedBossName.toUpperCase(), RW - 26, 2);
  nameLines.forEach((line, i) => {
    ctx.fillText(line, RX + RW / 2, PY + PS + 24 + i * 19);
  });

  const capY = PY + PS + 62;
  const capText = bossCleared ? "BOSS CLEARED" : "BOSS SURVIVED";
  drawRoundedRect(ctx, RX + 22, capY, RW - 44, 30, 4);
  ctx.fillStyle = bossCleared ? PALETTE.auspexDark : PALETTE.crimsonDark;
  ctx.fill();
  ctx.strokeStyle = bossCleared ? PALETTE.auspex : PALETTE.crimsonBright;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.font = `700 12px ${FONT_MONO}`;
  ctx.fillStyle = bossCleared ? PALETTE.auspex : PALETTE.crimsonBright;
  ctx.fillText(capText, RX + RW / 2, capY + 15.5);

  // 5-floor pip summary strip at bottom of right panel.
  const pipW = 24;
  const pipH = 9;
  const pipGap = 8;
  const totalPipsW = 5 * pipW + 4 * pipGap;
  const pipStartX = RX + (RW - totalPipsW) / 2;
  const pipY = capY + 46;
  for (let i = 0; i < 5; i++) {
    const r = rows[i];
    drawRoundedRect(ctx, pipStartX + i * (pipW + pipGap), pipY, pipW, pipH, 2);
    ctx.fillStyle = r.correct ? PALETTE.auspex : PALETTE.crimson;
    ctx.fill();
    if (i === 4 && r.correct) {
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  // 6. Footer.
  ctx.strokeStyle = PALETTE.ironLine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(40, H - 46);
  ctx.lineTo(W - 40, H - 46);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 12px ${FONT_MONO}`;
  ctx.fillStyle = PALETTE.muted;
  const shareHost = (typeof window !== "undefined" && window.location?.host)
    ? window.location.host
    : "doodlehammer.cloud.run";
  ctx.fillText(shareHost, W / 2, H - 31);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to encode scorecard PNG"));
    }, "image/png");
  });
}

export async function shareOrDownloadScorecardPNG(opts = {}) {
  const blob = await renderScorecardPNG(opts);
  const day = opts.dayNumber ?? 1;
  const filename = `doodlehammer-daily-${day}.png`;
  const title = `Doodlehammer — Daily #${day}`;
  const text = `${opts.cleared ?? 0}/5 Floors Cleared · ${fmtNum(opts.total ?? 0)} / 5,000`;

  if (
    typeof File === "function" &&
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function"
  ) {
    const file = new File([blob], filename, { type: "image/png" });
    let canShareFiles = false;
    try {
      canShareFiles = navigator.canShare({ files: [file] });
    } catch {
      canShareFiles = false;
    }
    if (canShareFiles) {
      try {
        await navigator.share({ files: [file], title, text });
        return "shared";
      } catch (err) {
        if (err && err.name === "AbortError") throw err;
        // Fall through to anchor download if share fails for another reason.
      }
    }
  }

  if (typeof document === "undefined" || typeof URL === "undefined") {
    throw new Error("Download fallback requires a browser environment");
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => {
    try { URL.revokeObjectURL(url); } catch {}
  }, 1000);
  return "downloaded";
}
