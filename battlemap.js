// M6 Pre-Baked Top-Down Tabletop / Mini-RTS Battle Visualizer.
// Pure ES module using HTML5 <canvas> with zero external dependencies.

const LOGICAL_W = 480;
const LOGICAL_H = 300;
const GRID_STEP = 48; // 6" tabletop grid (480px = 60" classic width)
const CENTER_X = LOGICAL_W / 2;
const CENTER_Y = LOGICAL_H / 2;

const ZONE_A = { minX: 36, maxX: 196, minY: 36, maxY: 264 };
const ZONE_B = { minX: 284, maxX: 444, minY: 36, maxY: 264 };

const CLUSTER_THRESHOLD = 64;
const TARGET_CLUSTER_TOKENS = 46;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutCubic(t) {
  const c = clamp(t, 0, 1);
  return 1 - (1 - c) * (1 - c) * (1 - c);
}

function easeInOutQuad(t) {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function hashStr(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || "");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fmtCount(n) {
  return Math.round(n).toLocaleString("en-US");
}

function baseRadius(unit) {
  const mm = Number(unit?.baseMm) > 0 ? Number(unit.baseMm) : unit?.isBig ? 100 : 25;
  return clamp(Math.sqrt(mm) * 1.65, 5, 29);
}

function hexToRgba(hex, alpha) {
  if (typeof hex !== "string" || !hex.startsWith("#")) {
    return `rgba(212,168,67,${alpha})`;
  }
  let h = hex.slice(1);
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  if (h.length !== 6) return `rgba(212,168,67,${alpha})`;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// Normalize winnerTimeline (or turnTimeline fallback) into strictly monotonic points.
function normalizeTimeline(duel, countA, countB) {
  const raw =
    Array.isArray(duel?.winnerTimeline) && duel.winnerTimeline.length >= 2
      ? duel.winnerTimeline
      : Array.isArray(duel?.turnTimeline) && duel.turnTimeline.length >= 2
        ? duel.turnTimeline
        : null;

  if (!raw) {
    const win = duel?.winner === "A" ? "A" : duel?.winner === "B" ? "B" : "draw";
    const endA = win === "B" ? 0 : 0.45;
    const endB = win === "A" ? 0 : 0.45;
    return [
      { turn: 0, pctA: 1, pctB: 1, modelsA: countA, modelsB: countB },
      { turn: 1, pctA: lerp(1, endA, 0.35), pctB: lerp(1, endB, 0.35), modelsA: countA * lerp(1, endA, 0.35), modelsB: countB * lerp(1, endB, 0.35) },
      { turn: 2, pctA: lerp(1, endA, 0.7), pctB: lerp(1, endB, 0.7), modelsA: countA * lerp(1, endA, 0.7), modelsB: countB * lerp(1, endB, 0.7) },
      { turn: 3, pctA: endA, pctB: endB, modelsA: countA * endA, modelsB: countB * endB },
    ];
  }

  let prevPctA = 1;
  let prevPctB = 1;
  let prevMA = countA;
  let prevMB = countB;
  const pts = [];

  for (let i = 0; i < raw.length; i++) {
    const p = raw[i];
    const turn = Number.isFinite(p?.turn) ? Math.max(0, p.turn) : i;
    const pctA = i === 0 ? 1 : Math.min(prevPctA, clamp(Number.isFinite(p?.pctA) ? p.pctA : prevPctA, 0, 1));
    const pctB = i === 0 ? 1 : Math.min(prevPctB, clamp(Number.isFinite(p?.pctB) ? p.pctB : prevPctB, 0, 1));
    const derivedMA = Number.isFinite(p?.modelsA) ? clamp(p.modelsA, 0, countA) : pctA * countA;
    const derivedMB = Number.isFinite(p?.modelsB) ? clamp(p.modelsB, 0, countB) : pctB * countB;
    const modelsA = i === 0 ? countA : Math.min(prevMA, derivedMA);
    const modelsB = i === 0 ? countB : Math.min(prevMB, derivedMB);
    prevPctA = pctA;
    prevPctB = pctB;
    prevMA = modelsA;
    prevMB = modelsB;
    pts.push({ turn, pctA, pctB, modelsA, modelsB });
  }

  // Ensure monotonic strictly increasing turns & at least 1 round span
  if (pts[pts.length - 1].turn <= 0) {
    pts[pts.length - 1].turn = 1;
  }
  return pts;
}

function sampleTimeline(timeline, t) {
  const n = timeline.length;
  if (n === 0) return { pctA: 1, pctB: 1, modelsA: 0, modelsB: 0 };
  if (t <= timeline[0].turn) return timeline[0];
  if (t >= timeline[n - 1].turn) return timeline[n - 1];

  for (let i = 0; i < n - 1; i++) {
    const a = timeline[i];
    const b = timeline[i + 1];
    if (t >= a.turn && t <= b.turn) {
      const span = b.turn - a.turn;
      const u = span > 0 ? (t - a.turn) / span : 1;
      return {
        pctA: lerp(a.pctA, b.pctA, u),
        pctB: lerp(a.pctB, b.pctB, u),
        modelsA: lerp(a.modelsA, b.modelsA, u),
        modelsB: lerp(a.modelsB, b.modelsB, u),
      };
    }
  }
  return timeline[n - 1];
}

// Compute the exact fractional turn when `side` kills reach `targetKills`.
function findKillTurn(timeline, side, totalCount, targetKills) {
  const key = side === "A" ? "modelsA" : "modelsB";
  const targetRemaining = totalCount - targetKills;
  const maxTurn = timeline[timeline.length - 1].turn;
  if (targetKills <= 0) return 0;
  for (let i = 0; i < timeline.length - 1; i++) {
    const a = timeline[i];
    const b = timeline[i + 1];
    if (a[key] > targetRemaining && b[key] <= targetRemaining) {
      const drop = a[key] - b[key];
      const u = drop > 1e-6 ? (a[key] - targetRemaining) / drop : 1;
      return lerp(a.turn, b.turn, clamp(u, 0, 1));
    }
  }
  const endRem = timeline[timeline.length - 1][key];
  return endRem <= targetRemaining + 1e-4 ? maxTurn : Infinity;
}

// Build token weights, clustering forces > 64 models into ~36-54 crisp squad tokens.
function buildTokenWeights(count) {
  const safeCount = Math.max(1, Math.round(count));
  if (safeCount <= CLUSTER_THRESHOLD) {
    return Array.from({ length: safeCount }, () => 1);
  }
  // Pick a clean token count in [36, 54] minimizing remainder disparity.
  let bestK = TARGET_CLUSTER_TOKENS;
  let bestScore = Infinity;
  for (let k = 36; k <= 54; k++) {
    const rem = safeCount % k;
    const base = Math.floor(safeCount / k);
    const niceBonus = base % 5 === 0 ? -4 : base % 2 === 0 ? -1 : 0;
    const score = (rem === 0 ? -8 : rem * 0.15) + Math.abs(k - TARGET_CLUSTER_TOKENS) * 0.35 + niceBonus;
    if (score < bestScore) {
      bestScore = score;
      bestK = k;
    }
  }
  const base = Math.floor(safeCount / bestK);
  const rem = safeCount % bestK;
  // Lighter weights first (frontline), slightly heavier weights in the rear ranks.
  const weights = [];
  for (let i = 0; i < bestK; i++) {
    weights.push(i < bestK - rem ? base : base + 1);
  }
  return weights;
}

function generateFormation(side, unit, count, timeline, rngSeed) {
  const isA = side === "A";
  const zone = isA ? ZONE_A : ZONE_B;
  const dir = isA ? 1 : -1;
  const rng = mulberry32(rngSeed);
  const r = baseRadius(unit);
  const weights = buildTokenWeights(count);
  const k = weights.length;
  const isClustered = k < count;
  const accent = unit?.accent || (isA ? "#C8322B" : "#60A5FA");
  const projectile = unit?.projectile || "bolt";
  const isBig = Boolean(unit?.isBig) || (unit?.baseMm || 0) >= 80;

  const zoneW = zone.maxX - zone.minX;
  const zoneH = zone.maxY - zone.minY;
  const positions = [];

  if (k === 1) {
    positions.push({ x: isA ? 132 : 348, y: CENTER_Y, rank: 0 });
  } else if (k === 2) {
    const fx = isA ? 168 : 312;
    positions.push({ x: fx, y: CENTER_Y - Math.max(26, r * 1.45), rank: 0 });
    positions.push({ x: fx, y: CENTER_Y + Math.max(26, r * 1.45), rank: 0 });
  } else if (k === 3) {
    const fx = isA ? 176 : 304;
    const bx = fx - dir * Math.max(28, r * 1.75);
    positions.push({ x: fx, y: CENTER_Y, rank: 0 });
    positions.push({ x: bx, y: CENTER_Y - Math.max(30, r * 1.55), rank: 1 });
    positions.push({ x: bx, y: CENTER_Y + Math.max(30, r * 1.55), rank: 1 });
  } else if (k === 4) {
    const fx = isA ? 174 : 306;
    const bx = fx - dir * Math.max(28, r * 1.7);
    const dy = Math.max(26, r * 1.4);
    positions.push({ x: fx, y: CENTER_Y - dy * 0.85, rank: 0 });
    positions.push({ x: fx, y: CENTER_Y + dy * 0.85, rank: 0 });
    positions.push({ x: bx, y: CENTER_Y - dy * 1.35, rank: 1 });
    positions.push({ x: bx, y: CENTER_Y + dy * 1.35, rank: 1 });
  } else {
    // Disciplined tabletop ranks/columns oriented toward enemy center line.
    const padR = Math.min(r, 18);
    const innerW = Math.max(40, zoneW - padR * 1.4);
    const innerH = Math.max(80, zoneH - padR * 1.4);
    const idealStep = Math.max(r * 2.08, isClustered ? 22 : 16);

    // Choose column count so formation fills vertical span cleanly like a battle line.
    const maxColsFit = Math.max(2, Math.floor(innerW / Math.max(15, r * 1.6)) + 1);
    const maxRowsFit = Math.max(3, Math.floor(innerH / Math.max(16, r * 1.55)) + 1);
    let rows = clamp(Math.ceil(Math.sqrt(k * (innerH / Math.max(60, innerW))) * 1.18), 3, maxRowsFit);
    let cols = Math.ceil(k / rows);
    if (cols > maxColsFit) {
      cols = maxColsFit;
      rows = Math.ceil(k / cols);
    }

    const colStep = cols > 1 ? Math.min(idealStep * 1.15, innerW / (cols - 1)) : 0;
    const rowStep = rows > 1 ? Math.min(idealStep * 1.18, innerH / (rows - 1)) : 0;
    const frontX = isA ? zone.maxX - padR * 0.65 : zone.minX + padR * 0.65;

    let placed = 0;
    for (let c = 0; c < cols && placed < k; c++) {
      const inThisCol = Math.min(rows, k - placed);
      const colSpan = (inThisCol - 1) * rowStep;
      const startY = CENTER_Y - colSpan / 2;
      // Subtle wedge/chevron sweep: outer wings tuck slightly back on front line
      const stagger = c % 2 === 1 ? rowStep * 0.14 : 0;
      for (let ri = 0; ri < inThisCol; ri++) {
        const yRaw = startY + ri * rowStep + (ri % 2 === 0 ? -stagger * 0.35 : stagger * 0.35);
        const wingDist = Math.abs(yRaw - CENTER_Y) / Math.max(1, innerH * 0.5);
        const wedgeBack = wingDist * wingDist * Math.min(18, colStep * 0.45);
        const jx = (rng() - 0.5) * 3.4;
        const jy = (rng() - 0.5) * 3.4;
        const x = clamp(frontX - dir * (c * colStep + wedgeBack) + jx, 18 + r, LOGICAL_W - 18 - r);
        const y = clamp(yRaw + jy, 26 + r, LOGICAL_H - 26 - r);
        positions.push({ x, y, rank: c });
        placed++;
      }
    }
  }

  // Deterministic death order: frontline tokens closest to center die first, center-out tiebreak.
  const orderIndices = positions.map((_, idx) => idx);
  orderIndices.sort((ia, ib) => {
    const distA = Math.abs(positions[ia].x - CENTER_X);
    const distB = Math.abs(positions[ib].x - CENTER_X);
    if (Math.abs(distA - distB) > 2.5) return distA - distB;
    const cyA = Math.abs(positions[ia].y - CENTER_Y);
    const cyB = Math.abs(positions[ib].y - CENTER_Y);
    if (Math.abs(cyA - cyB) > 2.5) return cyA - cyB;
    return ia - ib;
  });

  // Assign positions in death order so lighter cluster tokens occupy frontline first.
  const tokens = new Array(k);
  let cumKills = 0;
  for (let d = 0; d < k; d++) {
    const posIdx = orderIndices[d];
    const p = positions[posIdx];
    const weight = weights[d];
    const cumStart = cumKills;
    const cumEnd = cumKills + weight;
    cumKills = cumEnd;
    const deathTurn = findKillTurn(timeline, side, count, cumEnd);
    const depth = Math.max(0, Math.abs(p.x - (isA ? zone.maxX : zone.minX)));
    // Melee contact position: press tightly against center line without collapsing into a single dot.
    const meleeX = isA
      ? clamp(CENTER_X - r - 3 - depth * 0.56, 20 + r, CENTER_X - Math.min(r, 12))
      : clamp(CENTER_X + r + 3 + depth * 0.56, CENTER_X + Math.min(r, 12), LOGICAL_W - 20 - r);
    const meleeY = lerp(p.y, CENTER_Y + (p.y - CENTER_Y) * 0.72, 0.55);

    tokens[d] = {
      id: `${side}-${d}`,
      deathOrder: d,
      side,
      dir,
      x0: p.x,
      y0: p.y,
      meleeX,
      meleeY,
      rank: p.rank,
      r,
      weight,
      cumStart,
      cumEnd,
      deathTurn,
      isClustered,
      isBig,
      accent,
      projectile,
      jitterPhase: rng() * Math.PI * 2,
      craterSeed: rng(),
    };
  }

  return {
    side,
    unit,
    count,
    r,
    isClustered,
    isBig,
    accent,
    projectile,
    tokens,
  };
}

function getEngagementMode(matchup) {
  const raw =
    matchup?.rules?.engagement ||
    matchup?.duel?.engagement ||
    matchup?.twist?.engagement ||
    "clash";
  if (raw === "shootout" || raw === "melee" || raw === "clash") return raw;
  return "clash";
}

function getPhaseLabel(mode, twist) {
  const base = mode === "shootout" ? "SHOOTOUT" : mode === "melee" ? "MELEE PIT" : "FULL BATTLE";
  const twistLabel = twist?.label ? String(twist.label).trim() : "";
  if (!twistLabel) return base;
  if (twistLabel.toUpperCase() === base) return base;
  return `${base} · ${twistLabel.toUpperCase()}`;
}

function getHasCover(matchup) {
  return Boolean(
    matchup?.rules?.modsA?.cover ||
      matchup?.rules?.modsB?.cover ||
      matchup?.rules?.mods?.cover ||
      matchup?.twist?.mods?.cover ||
      matchup?.duel?.modsA?.cover ||
      matchup?.duel?.modsB?.cover
  );
}

function drawRoundRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === "function") {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// Compute token position at fractional turn t purely deterministically.
function tokenPosAt(tok, t, mode, active) {
  let charge = 0;
  if (mode === "clash") {
    charge = easeInOutQuad(t - 1.0);
  } else if (mode === "melee") {
    charge = easeOutCubic(t);
  }
  const baseX = lerp(tok.x0, tok.meleeX, charge);
  const baseY = lerp(tok.y0, tok.meleeY, charge);
  if (!active || t <= 0) return { x: baseX, y: baseY, charge };

  // Gentle deterministic recoil / brawl bob while trading blows.
  const isMeleeNow = mode === "melee" ? t >= 0.72 : mode === "clash" ? t >= 2.0 : false;
  const amp = isMeleeNow ? 2.4 : 1.15;
  const kick = Math.sin(t * (isMeleeNow ? 15 : 8.5) + tok.jitterPhase) * amp;
  return {
    x: baseX + kick * tok.dir,
    y: baseY + Math.cos(t * 7.2 + tok.jitterPhase) * (isMeleeNow ? 1.4 : 0.35),
    charge,
  };
}

function computeTokenState(tok, liveModels, totalCount, pctFallback) {
  if (totalCount === 1) {
    const alive = liveModels > 0.001 && pctFallback > 0.001;
    return { alive, liveInToken: alive ? 1 : 0, hpFrac: alive ? clamp(pctFallback, 0, 1) : 0 };
  }
  const kills = Math.max(0, totalCount - liveModels);
  if (kills >= tok.cumEnd - 0.001) {
    return { alive: false, liveInToken: 0, hpFrac: 0 };
  }
  if (kills > tok.cumStart) {
    const remain = clamp(tok.cumEnd - kills, 0, tok.weight);
    return {
      alive: true,
      liveInToken: Math.max(1, Math.ceil(remain)),
      hpFrac: clamp(remain / tok.weight, 0, 1),
    };
  }
  return { alive: true, liveInToken: tok.weight, hpFrac: 1 };
}

// =========================================================================
// TERRAIN & BOARD RENDERING
// =========================================================================
function drawBattlefield(ctx, hasCover, mode, endState) {
  // Deep felt/slate mat with subtle tactical vignette
  const bg = ctx.createRadialGradient(CENTER_X, CENTER_Y, 24, CENTER_X, CENTER_Y, 310);
  bg.addColorStop(0, "#19221f");
  bg.addColorStop(0.68, "#121816");
  bg.addColorStop(1, "#0b0f0e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Subtle deployment zone washes
  const washA = ctx.createLinearGradient(0, 0, 208, 0);
  washA.addColorStop(0, "rgba(200,50,43,0.12)");
  washA.addColorStop(1, "rgba(200,50,43,0.02)");
  ctx.fillStyle = washA;
  ctx.fillRect(0, 0, 206, LOGICAL_H);

  const washB = ctx.createLinearGradient(LOGICAL_W, 0, 272, 0);
  washB.addColorStop(0, "rgba(96,165,250,0.12)");
  washB.addColorStop(1, "rgba(96,165,250,0.02)");
  ctx.fillStyle = washB;
  ctx.fillRect(274, 0, 206, LOGICAL_H);

  // 6" tabletop grid (#1c2623)
  ctx.save();
  ctx.strokeStyle = "#1c2623";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = GRID_STEP; x < LOGICAL_W; x += GRID_STEP) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, LOGICAL_H);
  }
  const offsetY = (LOGICAL_H % GRID_STEP) / 2;
  for (let y = offsetY; y < LOGICAL_H; y += GRID_STEP) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(LOGICAL_W, y + 0.5);
  }
  ctx.stroke();

  // Faint ruler tick marks along top & bottom rails
  ctx.strokeStyle = "rgba(212,168,67,0.18)";
  ctx.beginPath();
  for (let x = GRID_STEP / 2; x < LOGICAL_W; x += GRID_STEP / 2) {
    const h = x % GRID_STEP === 0 ? 5 : 2.5;
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
    ctx.moveTo(x + 0.5, LOGICAL_H - h);
    ctx.lineTo(x + 0.5, LOGICAL_H);
  }
  ctx.stroke();

  // Deployment boundary ticks
  ctx.setLineDash([4, 5]);
  ctx.strokeStyle = "rgba(200,50,43,0.22)";
  ctx.beginPath();
  ctx.moveTo(204, 14);
  ctx.lineTo(204, LOGICAL_H - 14);
  ctx.stroke();

  ctx.strokeStyle = "rgba(96,165,250,0.22)";
  ctx.beginPath();
  ctx.moveTo(276, 14);
  ctx.lineTo(276, LOGICAL_H - 14);
  ctx.stroke();

  // Center engagement line + faint tactical center circle
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = mode === "melee" ? "rgba(224,123,44,0.42)" : "rgba(212,168,67,0.34)";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(CENTER_X, 8);
  ctx.lineTo(CENTER_X, LOGICAL_H - 8);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = "rgba(212,168,67,0.14)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, 34, 0, Math.PI * 2);
  ctx.stroke();

  // Faint ground scorch craters for tabletop atmosphere
  drawGroundCrater(ctx, 224, 72, 16);
  drawGroundCrater(ctx, 260, 228, 19);
  drawGroundCrater(ctx, 138, 252, 12);
  drawGroundCrater(ctx, 352, 46, 13);

  // Stylized ruin/crater cover blocks when cover modifier is active
  if (hasCover) {
    drawRuinL(ctx, 162, 58, 1, 1);
    drawRuinL(ctx, 164, 240, 1, -1);
    drawRuinL(ctx, 318, 60, -1, 1);
    drawRuinL(ctx, 316, 242, -1, -1);
    drawBarricade(ctx, 214, 108, 1);
    drawBarricade(ctx, 266, 192, -1);
  }

  // Subtle corner brackets
  ctx.strokeStyle = "rgba(212,168,67,0.28)";
  ctx.lineWidth = 1.5;
  const br = 12;
  ctx.beginPath();
  ctx.moveTo(6, 6 + br); ctx.lineTo(6, 6); ctx.lineTo(6 + br, 6);
  ctx.moveTo(LOGICAL_W - 6 - br, 6); ctx.lineTo(LOGICAL_W - 6, 6); ctx.lineTo(LOGICAL_W - 6, 6 + br);
  ctx.moveTo(6, LOGICAL_H - 6 - br); ctx.lineTo(6, LOGICAL_H - 6); ctx.lineTo(6 + br, LOGICAL_H - 6);
  ctx.moveTo(LOGICAL_W - 6 - br, LOGICAL_H - 6); ctx.lineTo(LOGICAL_W - 6, LOGICAL_H - 6); ctx.lineTo(LOGICAL_W - 6, LOGICAL_H - 6 - br);
  ctx.stroke();

  // Subtle side-wipe dim overlay after battle finishes
  if (endState.finished) {
    if (endState.winner === "A") {
      ctx.fillStyle = "rgba(18,12,12,0.26)";
      ctx.fillRect(CENTER_X, 0, CENTER_X, LOGICAL_H);
    } else if (endState.winner === "B") {
      ctx.fillStyle = "rgba(18,12,12,0.26)";
      ctx.fillRect(0, 0, CENTER_X, LOGICAL_H);
    }
  }

  ctx.restore();
}

function drawGroundCrater(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = "rgba(6,8,7,0.34)";
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.72, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(74,82,76,0.28)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

function drawRuinL(ctx, x, y, fx, fy) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(fx, fy);
  // Concrete base slab
  ctx.fillStyle = "rgba(52,58,55,0.48)";
  ctx.strokeStyle = "rgba(166,160,148,0.28)";
  ctx.lineWidth = 1;
  ctx.fillRect(-16, -6, 32, 24);
  ctx.strokeRect(-16, -6, 32, 24);
  // L-shaped broken wall top-down
  ctx.fillStyle = "#5c605c";
  ctx.strokeStyle = "#222422";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.lineTo(14, -6);
  ctx.lineTo(14, 1);
  ctx.lineTo(-9, 1);
  ctx.lineTo(-9, 16);
  ctx.lineTo(-16, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Top highlight bevel
  ctx.fillStyle = "rgba(242,234,215,0.22)";
  ctx.fillRect(-15, -5, 28, 2);
  ctx.restore();
}

function drawBarricade(ctx, x, y, fx) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(120,104,76,0.72)";
  ctx.strokeStyle = "#252018";
  ctx.lineWidth = 1.2;
  for (let i = -1; i <= 1; i++) {
    drawRoundRect(ctx, -5, i * 10 - 4, 10, 8, 3);
    ctx.fill();
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(232,194,102,0.3)";
  ctx.beginPath();
  ctx.moveTo(fx * 6, -13);
  ctx.lineTo(fx * 6, 13);
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// TOKEN, CRATER, & SMOKE RENDERING
// =========================================================================
function drawDeadToken(ctx, tok, x, y, age) {
  ctx.save();
  // Faded crater ring
  ctx.fillStyle = "rgba(8,10,9,0.52)";
  ctx.beginPath();
  ctx.arc(x, y, tok.r * 0.92, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = hexToRgba(tok.accent, 0.24);
  ctx.lineWidth = 1.2;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.arc(x, y, tok.r * 0.96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Crimson X scar
  const xr = Math.max(3.2, tok.r * 0.42);
  ctx.strokeStyle = "rgba(200,50,43,0.72)";
  ctx.lineWidth = tok.isBig ? 2.8 : 1.7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - xr, y - xr);
  ctx.lineTo(x + xr, y + xr);
  ctx.moveTo(x + xr, y - xr);
  ctx.lineTo(x - xr, y + xr);
  ctx.stroke();

  // Brief death flash ring
  if (age >= 0 && age < 0.22) {
    const u = age / 0.22;
    ctx.strokeStyle = `rgba(255,224,102,${(1 - u) * 0.9})`;
    ctx.lineWidth = tok.isBig ? 3.2 : 2;
    ctx.beginPath();
    ctx.arc(x, y, tok.r * (0.7 + u * 1.15), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Rising short smoke puffs after death
  if (age >= 0 && age < 0.72) {
    const u = age / 0.72;
    for (let i = 0; i < 2; i++) {
      const pu = clamp((u - i * 0.14) / 0.86, 0, 1);
      if (pu <= 0) continue;
      const sx = x + Math.sin(tok.craterSeed * 12 + i * 2.4 + pu * 3) * (4 + i * 3);
      const sy = y - pu * (14 + tok.r * 0.6 + i * 5);
      const sr = (3.5 + pu * 5.5) * (tok.isBig ? 1.55 : 1);
      ctx.fillStyle = `rgba(170,165,155,${(1 - pu) * 0.38})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawAliveToken(ctx, tok, x, y, st, isWinnerHighlight, endPulse) {
  const r = tok.r;
  ctx.save();

  // Victory halo ring when battle is finished
  if (isWinnerHighlight) {
    const pulse = 1 + Math.sin(endPulse * 4) * 0.08;
    ctx.strokeStyle = "rgba(232,194,102,0.85)";
    ctx.lineWidth = tok.isBig ? 3.2 : 2.1;
    ctx.beginPath();
    ctx.arc(x, y, (r + 3.5) * pulse, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Base contact drop shadow
  ctx.fillStyle = "rgba(0,0,0,0.48)";
  ctx.beginPath();
  ctx.ellipse(x + 1.4, y + 2, r + 0.5, r * 0.94, 0, 0, Math.PI * 2);
  ctx.fill();

  // Circular miniature base rim
  ctx.fillStyle = "#191b1e";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = hexToRgba(tok.accent, tok.isBig ? 0.28 : 0.22);
  ctx.beginPath();
  ctx.arc(x, y, Math.max(2, r - 1.8), 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = tok.accent;
  ctx.lineWidth = tok.isBig ? 2.4 : 1.75;
  ctx.beginPath();
  ctx.arc(x, y, r - 0.8, 0, Math.PI * 2);
  ctx.stroke();

  // Directional facing chevron outside/on leading rim
  const fx = x + tok.dir * (r - 0.2);
  ctx.fillStyle = "#f2ead7";
  ctx.beginPath();
  ctx.moveTo(fx + tok.dir * 3.1, y);
  ctx.lineTo(fx - tok.dir * 1.4, y - Math.min(3.2, r * 0.34));
  ctx.lineTo(fx - tok.dir * 1.4, y + Math.min(3.2, r * 0.34));
  ctx.closePath();
  ctx.fill();

  // Partial HP / squad attrition arc if damaged
  if (st.hpFrac < 0.995) {
    ctx.strokeStyle = "rgba(18,20,24,0.8)";
    ctx.lineWidth = tok.isBig ? 3.2 : 2.3;
    ctx.beginPath();
    ctx.arc(x, y, r + 2.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = st.hpFrac > 0.45 ? "#58C472" : st.hpFrac > 0.2 ? "#E07B2C" : "#E0423A";
    ctx.lineWidth = tok.isBig ? 2.6 : 1.9;
    ctx.beginPath();
    ctx.arc(x, y, r + 2.2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * st.hpFrac);
    ctx.stroke();
  }

  // Interior top-down miniature glyph
  if (tok.isBig) {
    // Heavy armor / titan / monster centerpiece silhouette
    ctx.strokeStyle = "rgba(212,168,67,0.58)";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#f2ead7";
    ctx.strokeStyle = "#171614";
    ctx.lineWidth = 1.2;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(tok.dir, 1);
    // Broad shoulder pauldrons & forward turret/weapon
    drawRoundRect(ctx, -r * 0.42, -r * 0.48, r * 0.66, r * 0.96, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = tok.accent;
    ctx.fillRect(r * 0.14, -r * 0.13, r * 0.48, r * 0.26);
    ctx.strokeRect(r * 0.14, -r * 0.13, r * 0.48, r * 0.26);
    ctx.beginPath();
    ctx.arc(-r * 0.06, 0, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (tok.isClustered) {
    // Crisp numeric badge pip for clustered squad tokens (e.g. x10)
    const label = `×${st.liveInToken}`;
    const fontSize = label.length >= 4 ? 7 : label.length >= 3 ? 7.8 : 8.5;
    ctx.font = `800 ${fontSize}px 'JetBrains Mono', ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#121418";
    ctx.fillText(label, x + 0.7, y + 0.8);
    ctx.fillStyle = "#f2ead7";
    ctx.fillText(label, x, y + 0.1);
  } else {
    // Classic top-down miniature shoulders + helmet dot
    ctx.fillStyle = tok.accent;
    ctx.strokeStyle = "#121418";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.36, r * 0.54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f2ead7";
    ctx.beginPath();
    ctx.arc(x + tok.dir * r * 0.08, y, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// =========================================================================
// DETERMINISTIC PROJECTILE & MELEE VFX
// =========================================================================
function drawProjectileVfx(ctx, kind, x0, y0, x1, y1, u, dir, rotSeed, accent) {
  if (u < 0 || u > 1) return;
  const x = lerp(x0, x1, u);
  const arcAmp =
    kind === "shovel" ? -28 : kind === "cannon" ? -20 : kind === "spear" ? -12 : kind === "rot" ? -15 : 0;
  const y = lerp(y0, y1, u) + Math.sin(u * Math.PI) * arcAmp;

  ctx.save();
  if (kind === "lasbeam" || kind === "ion" || kind === "volkanite" || kind === "railgun") {
    const tailU = Math.max(0, u - (kind === "railgun" ? 0.55 : 0.3));
    const tx = lerp(x0, x1, tailU);
    const ty = lerp(y0, y1, tailU);
    const outerColor =
      kind === "lasbeam" ? "#ff4d42" :
      kind === "ion" ? "#38bdf8" :
      kind === "volkanite" ? "#ff6b2c" : "#67e8f9";
    ctx.lineCap = "round";
    ctx.strokeStyle = hexToRgba(outerColor, 0.38);
    ctx.lineWidth = kind === "railgun" ? 6.5 : kind === "volkanite" ? 4.4 : 3.6;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.strokeStyle = outerColor;
    ctx.lineWidth = kind === "railgun" ? 2.6 : 2;
    ctx.stroke();
    ctx.strokeStyle = "#fffbe6";
    ctx.lineWidth = 0.9;
    ctx.stroke();
    if (kind === "railgun" && u > 0.15) {
      ctx.strokeStyle = "rgba(165,243,252,0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(tx, ty, 3, 7, Math.atan2(y - ty, x - tx), 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (kind === "gauss") {
    const tailU = Math.max(0, u - 0.36);
    const tx = lerp(x0, x1, tailU);
    const ty = lerp(y0, y1, tailU);
    const mx = (tx + x) / 2 + Math.sin(u * 26 + rotSeed) * 3.5;
    const my = (ty + y) / 2 + Math.cos(u * 22 + rotSeed) * 3.5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(88,196,114,0.42)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(mx, my);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.strokeStyle = "#7ef29a";
    ctx.lineWidth = 1.8;
    ctx.stroke();
  } else if (kind === "titan_beam") {
    // Full-length blazing volcano lance beam
    const fade = u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75;
    ctx.lineCap = "round";
    ctx.strokeStyle = `rgba(255,200,64,${fade * 0.42})`;
    ctx.lineWidth = 14 * (0.7 + fade * 0.3);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,230,115,${fade * 0.9})`;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,245,${fade})`;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // Impact shockwave
    ctx.strokeStyle = `rgba(255,224,102,${fade * 0.8})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x1, y1, 5 + (1 - fade) * 18, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === "plasma" || kind === "melta") {
    const tailU = Math.max(0, u - (kind === "melta" ? 0.34 : 0.2));
    const tx = lerp(x0, x1, tailU);
    const ty = lerp(y0, y1, tailU);
    const col = kind === "melta" ? "#fb923c" : "#60a5fa";
    ctx.strokeStyle = hexToRgba(col, 0.52);
    ctx.lineWidth = kind === "melta" ? 6 : 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = kind === "melta" ? "#fef08a" : "#dbeafe";
    ctx.beginPath();
    ctx.arc(x, y, kind === "melta" ? 4.2 : 3.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "psychic") {
    const segs = 4;
    ctx.strokeStyle = "rgba(192,132,252,0.5)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const sx = lerp(x0, x, f);
      const sy = lerp(y0, y, f) + (i > 0 && i < segs ? Math.sin(rotSeed * 19 + i * 3.1 + u * 20) * 6 : 0);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.strokeStyle = "#f3e8ff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (kind === "shovel") {
    ctx.translate(x, y);
    ctx.rotate(rotSeed + u * 12 * dir);
    ctx.strokeStyle = "#d4a843";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.lineTo(3, 0);
    ctx.stroke();
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(3, -3.5);
    ctx.lineTo(9.5, 0);
    ctx.lineTo(3, 3.5);
    ctx.closePath();
    ctx.fill();
  } else if (kind === "shuriken") {
    ctx.translate(x, y);
    ctx.rotate(rotSeed + u * 20 * dir);
    ctx.fillStyle = "#cbd5e1";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 3.4, 0, Math.PI * 1.4);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === "splinter") {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.strokeStyle = "#84cc16";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(4, 0);
    ctx.stroke();
  } else if (kind === "bio") {
    ctx.fillStyle = "#d672b6";
    ctx.strokeStyle = "#3d122f";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y, 4.2, 2.2, Math.atan2(y1 - y0, x1 - x0), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === "rot") {
    ctx.fillStyle = "#88c456";
    ctx.strokeStyle = "#1d2614";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(x, y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === "cannon") {
    // Smoke trail
    const tailU = Math.max(0, u - 0.25);
    const tx = lerp(x0, x1, tailU);
    const ty = lerp(y0, y1, tailU) + Math.sin(tailU * Math.PI) * arcAmp;
    ctx.strokeStyle = "rgba(180,175,165,0.4)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = "#ffae42";
    ctx.strokeStyle = "#171614";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === "bolt" || kind === "slug" || kind === "galvanic") {
    const tailU = Math.max(0, u - (kind === "bolt" ? 0.2 : 0.16));
    const tx = lerp(x0, x1, tailU);
    const ty = lerp(y0, y1, tailU);
    ctx.strokeStyle = kind === "galvanic" ? "#38bdf8" : kind === "bolt" ? "#fbbf24" : "#f2e0a5";
    ctx.lineWidth = kind === "bolt" ? 2.6 : 1.7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(x, y);
    ctx.stroke();
  } else if (kind === "spear") {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.strokeStyle = "#e8c266";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(7, 0);
    ctx.stroke();
    ctx.fillStyle = "#fff8d6";
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(4, -3);
    ctx.lineTo(4, 3);
    ctx.closePath();
    ctx.fill();
  } else if (kind === "void_slash" || kind === "cleave") {
    ctx.translate(x, y);
    ctx.rotate(dir < 0 ? Math.PI : 0);
    ctx.strokeStyle = kind === "void_slash" ? "#58C472" : "#ff5f56";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
  } else {
    const tailU = Math.max(0, u - 0.2);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(lerp(x0, x1, tailU), lerp(y0, y1, tailU));
    ctx.lineTo(x, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMeleeSlash(ctx, x, y, dir, progress, color, scale = 1) {
  if (progress < 0 || progress > 1) return;
  const alpha = progress < 0.35 ? progress / 0.35 : 1 - (progress - 0.35) / 0.65;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((dir > 0 ? 0 : Math.PI) + (progress - 0.5) * 0.85);
  ctx.strokeStyle = hexToRgba(color, alpha * 0.9);
  ctx.lineWidth = 2.6 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 0, 12 * scale, -0.82, 0.82);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255,250,235,${alpha * 0.85})`;
  ctx.lineWidth = 1.1 * scale;
  ctx.stroke();
  ctx.restore();
}

function drawImpactFlash(ctx, x, y, progress, color, big = false) {
  if (progress < 0 || progress > 1) return;
  const alpha = 1 - progress;
  const r = (big ? 14 : 6.5) * (0.45 + progress * 0.9);
  ctx.save();
  ctx.fillStyle = hexToRgba(color, alpha * 0.55);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255,250,220,${alpha * 0.8})`;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// =========================================================================
// MAIN FACTORY
// =========================================================================
export function createBattleMap(containerEl) {
  if (!containerEl) {
    return {
      load() {},
      play() {},
      pause() {},
      isPlaying: () => false,
      seek() {},
      destroy() {},
    };
  }

  // Build compact tactical DOM once
  containerEl.innerHTML = "";
  const headEl = document.createElement("div");
  headEl.className = "battlemap-head";

  const roundEl = document.createElement("span");
  roundEl.className = "battlemap-round font-mono-num";
  roundEl.textContent = "RD 0 / 0";

  const phaseEl = document.createElement("span");
  phaseEl.className = "battlemap-phase font-display";
  phaseEl.textContent = "FULL BATTLE";

  const countsEl = document.createElement("span");
  countsEl.className = "battlemap-counts font-mono-num";
  const countAEl = document.createElement("span");
  countAEl.className = "battlemap-count-a";
  countAEl.textContent = "A: 0/0";
  const vsSpan = document.createElement("span");
  vsSpan.className = "battlemap-count-sep";
  vsSpan.textContent = " vs ";
  const countBEl = document.createElement("span");
  countBEl.className = "battlemap-count-b";
  countBEl.textContent = "B: 0/0";
  countsEl.append(countAEl, vsSpan, countBEl);

  headEl.append(roundEl, phaseEl, countsEl);

  const canvasWrap = document.createElement("div");
  canvasWrap.className = "battlemap-canvas-wrap";
  canvasWrap.style.aspectRatio = "16 / 10";
  canvasWrap.style.position = "relative";
  canvasWrap.style.width = "100%";

  const canvas = document.createElement("canvas");
  canvas.className = "battlemap-canvas";
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvasWrap.appendChild(canvas);

  const controlsEl = document.createElement("div");
  controlsEl.className = "battlemap-controls";

  const btnPlay = document.createElement("button");
  btnPlay.type = "button";
  btnPlay.className = "battlemap-btn battlemap-btn-play";
  btnPlay.textContent = "▶ PLAY";

  const btnReplay = document.createElement("button");
  btnReplay.type = "button";
  btnReplay.className = "battlemap-btn battlemap-btn-replay";
  btnReplay.textContent = "↺ REPLAY";

  const btnSpeed = document.createElement("button");
  btnSpeed.type = "button";
  btnSpeed.className = "battlemap-btn battlemap-btn-speed";
  btnSpeed.textContent = "1×";

  const scrubber = document.createElement("input");
  scrubber.type = "range";
  scrubber.className = "battlemap-scrubber";
  scrubber.min = "0";
  scrubber.max = "5";
  scrubber.step = "0.05";
  scrubber.value = "0";
  scrubber.setAttribute("aria-label", "Battle round scrubber");

  controlsEl.append(btnPlay, btnReplay, btnSpeed, scrubber);
  containerEl.append(headEl, canvasWrap, controlsEl);

  const ctx = canvas.getContext("2d");

  let sim = null;
  let currentTurn = 0;
  let playing = false;
  let speed = 1;
  let rafId = null;
  let lastFrameMs = 0;
  let destroyed = false;
  let endPulsePhase = 0;
  let lastRoundText = "";
  let lastCountAText = "";
  let lastCountBText = "";
  let resizeObs = null;

  function sizeCanvas() {
    if (destroyed || !ctx) return;
    const rect = canvasWrap.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width || LOGICAL_W));
    const h = Math.max(150, Math.round(w * (LOGICAL_H / LOGICAL_W)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ctx.setTransform(pw / LOGICAL_W, 0, 0, ph / LOGICAL_H, 0, 0);
    render();
  }

  function updatePlayLabel() {
    btnPlay.textContent = playing ? "⏸ PAUSE" : "▶ PLAY";
  }

  function updateHeader(sample) {
    if (!sim) return;
    const maxR = Math.max(1, Math.round(sim.maxTurn));
    const dispR =
      currentTurn <= 0.001
        ? 0
        : currentTurn >= sim.maxTurn - 0.001
          ? maxR
          : Math.min(maxR, Math.ceil(currentTurn));
    const rText = `RD ${dispR} / ${maxR}`;
    if (rText !== lastRoundText) {
      roundEl.textContent = rText;
      lastRoundText = rText;
    }
    const finished = currentTurn >= sim.maxTurn - 0.001;
    const calcLiveCount = (force, models, pct, otherSide) => {
      if (finished && sim.winner === otherSide && !sim.endedByTime) return 0;
      if (force.count === 1) return models > 0.001 && pct > 0.001 ? 1 : 0;
      return clamp(Math.round(models), 0, force.count);
    };
    const liveA = calcLiveCount(sim.forceA, sample.modelsA, sample.pctA, "B");
    const liveB = calcLiveCount(sim.forceB, sample.modelsB, sample.pctB, "A");
    const aText = `A: ${fmtCount(liveA)}/${fmtCount(sim.forceA.count)}`;
    const bText = `B: ${fmtCount(liveB)}/${fmtCount(sim.forceB.count)}`;
    if (aText !== lastCountAText) {
      countAEl.textContent = aText;
      lastCountAText = aText;
    }
    if (bText !== lastCountBText) {
      countBEl.textContent = bText;
      lastCountBText = bText;
    }
    scrubber.value = String(clamp(currentTurn, 0, sim.maxTurn));
  }

  function drawVolleysAndClashes(t, activeA, activeB) {
    if (!sim || t <= 0.01) return;
    const mode = sim.mode;
    const maxTurn = sim.maxTurn;
    if (t >= maxTurn - 0.005) return;

    const roundIdx = Math.floor(t);
    const roundFrac = t - roundIdx;

    // Emit deterministic projectiles & melee arcs from surviving tokens.
    const drawSideFire = (attacker, defender, liveAtkPos, liveDefPos, sideSeed) => {
      if (liveAtkPos.length === 0 || liveDefPos.length === 0) return;
      const isMeleePhase =
        mode === "melee" ? t >= 0.72 : mode === "clash" ? t >= 2.0 : false;
      const isChargeWindow = mode === "clash" && t >= 1.0 && t < 2.0;
      const kind = attacker.projectile || "bolt";
      const rng = mulberry32((sim.seed ^ sideSeed ^ (roundIdx * 2654435761)) >>> 0);

      // Keep canvas silky-smooth at 60fps by capping volley sprites per round per side.
      const shotCount = clamp(
        Math.round(Math.min(18, Math.max(attacker.isBig ? 5 : 4, Math.sqrt(liveAtkPos.length) * 3.4))),
        4,
        18
      );

      for (let i = 0; i < shotCount; i++) {
        const start = rng() * 0.62;
        const dur = isMeleePhase ? 0.24 + rng() * 0.12 : kind === "titan_beam" ? 0.34 : 0.22 + rng() * 0.14;
        const u = (roundFrac - start) / dur;
        const src = liveAtkPos[Math.floor(rng() * liveAtkPos.length)];
        const dst = liveDefPos[Math.floor(rng() * liveDefPos.length)];
        const rotSeed = rng() * Math.PI * 2;
        const jitterX = (rng() - 0.5) * dst.tok.r * 0.7;
        const jitterY = (rng() - 0.5) * dst.tok.r * 0.7;

        if (isMeleePhase) {
          // Close-quarters melee slash arcs at contact edge + occasional pistol/sidearm tracer
          if (i % 3 === 0) {
            if (u >= 0 && u <= 1) {
              drawProjectileVfx(ctx, kind, src.x, src.y, dst.x, dst.y, u, src.tok.dir, rotSeed, attacker.accent);
            }
          } else {
            const mx = lerp(src.x, dst.x, 0.56);
            const my = lerp(src.y, dst.y, 0.56);
            drawMeleeSlash(ctx, mx, my, src.tok.dir, u, attacker.accent, attacker.isBig ? 1.45 : 1);
          }
        } else if (!isChargeWindow || i % 2 === 0) {
          if (u >= 0 && u <= 1) {
            drawProjectileVfx(
              ctx,
              kind,
              src.x + src.tok.dir * src.tok.r * 0.6,
              src.y,
              dst.x + jitterX,
              dst.y + jitterY,
              u,
              src.tok.dir,
              rotSeed,
              attacker.accent
            );
          }
        }

        // Brief impact flash right as projectile or slash hits target
        const hitU = (roundFrac - (start + dur * 0.88)) / 0.18;
        if (hitU >= 0 && hitU <= 1) {
          drawImpactFlash(
            ctx,
            dst.x,
            dst.y,
            hitU,
            kind === "gauss" ? "#58C472" : kind === "plasma" || kind === "ion" ? "#60A5FA" : "#FFE066",
            kind === "cannon" || kind === "titan_beam"
          );
        }
      }
    };

    drawSideFire(sim.forceA, sim.forceB, activeA, activeB, 0x9e3779b9);
    drawSideFire(sim.forceB, sim.forceA, activeB, activeA, 0x7f4a7c15);
  }

  function render() {
    if (destroyed || !ctx) return;
    if (!sim) {
      drawBattlefield(ctx, false, "clash", { finished: false, winner: "draw" });
      return;
    }

    const t = clamp(currentTurn, 0, sim.maxTurn);
    const sample = sampleTimeline(sim.timeline, t);
    const finished = t >= sim.maxTurn - 0.001;
    const endState = { finished, winner: sim.winner, endedByTime: sim.endedByTime };

    drawBattlefield(ctx, sim.hasCover, sim.mode, endState);

    const deadList = [];
    const aliveListA = [];
    const aliveListB = [];
    const isMoving = t > 0.001 && !finished;

    const collectForce = (force, liveModels, pct, outAlive) => {
      const clampedLive =
        finished && force.side !== sim.winner && sim.winner !== "draw" && !sim.endedByTime
          ? 0
          : liveModels;
      for (const tok of force.tokens) {
        const st = computeTokenState(tok, clampedLive, force.count, pct);
        const pos = tokenPosAt(tok, st.alive ? t : Math.min(t, tok.deathTurn), sim.mode, isMoving || st.alive);
        if (st.alive) {
          outAlive.push({ tok, x: pos.x, y: pos.y, st });
        } else {
          deadList.push({ tok, x: pos.x, y: pos.y, age: t - tok.deathTurn });
        }
      }
    };

    collectForce(sim.forceA, sample.modelsA, sample.pctA, aliveListA);
    collectForce(sim.forceB, sample.modelsB, sample.pctB, aliveListB);

    // Draw dead craters/scars underneath live miniatures
    for (const d of deadList) {
      drawDeadToken(ctx, d.tok, d.x, d.y, d.age);
    }

    // Draw live tokens sorted back-to-front by Y so overlapping bases feel 3D
    const drawAlive = (list, winSide) => {
      list.sort((a, b) => a.y - b.y);
      const isWin = finished && (sim.winner === winSide || sim.winner === "draw");
      for (const item of list) {
        drawAliveToken(ctx, item.tok, item.x, item.y, item.st, isWin, endPulsePhase);
      }
    };
    drawAlive(aliveListA, "A");
    drawAlive(aliveListB, "B");

    // Draw volleys / slash arcs / impact flashes on top
    drawVolleysAndClashes(t, aliveListA, aliveListB);

    // Subtle canvas end badge when finished
    if (finished) {
      const badge =
        sim.winner === "draw"
          ? "DRAW"
          : sim.endedByTime
            ? `SIDE ${sim.winner} · DECISION`
            : `SIDE ${sim.winner} VICTORY`;
      ctx.save();
      ctx.font = "800 10px 'JetBrains Mono', ui-monospace, monospace";
      const tw = ctx.measureText(badge).width + 18;
      const bx = CENTER_X - tw / 2;
      const by = 10;
      ctx.fillStyle = "rgba(18,20,24,0.84)";
      ctx.strokeStyle = "#d4a843";
      ctx.lineWidth = 1.4;
      drawRoundRect(ctx, bx, by, tw, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe066";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badge, CENTER_X, by + 10.5);
      ctx.restore();
    }

    updateHeader(sample);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function tick(now) {
    if (destroyed || !playing || !sim) {
      rafId = null;
      return;
    }
    const dtSec = Math.min(0.1, Math.max(0, (now - lastFrameMs) / 1000));
    lastFrameMs = now;
    const turnsPerSec = sim.maxTurn / sim.totalSec;
    currentTurn += dtSec * turnsPerSec * speed;
    endPulsePhase += dtSec;

    if (currentTurn >= sim.maxTurn) {
      currentTurn = sim.maxTurn;
      playing = false;
      updatePlayLabel();
      render();
      stopLoop();
      return;
    }

    render();
    rafId = requestAnimationFrame(tick);
  }

  function play() {
    if (destroyed || !sim) return;
    if (currentTurn >= sim.maxTurn - 0.001) {
      currentTurn = 0;
    }
    if (playing) return;
    playing = true;
    lastFrameMs = performance.now();
    updatePlayLabel();
    stopLoop();
    rafId = requestAnimationFrame(tick);
  }

  function pause() {
    if (!playing && rafId === null) return;
    playing = false;
    stopLoop();
    updatePlayLabel();
    render();
  }

  function seek(turnFloat) {
    if (destroyed || !sim) return;
    const val = Number(turnFloat);
    currentTurn = Number.isFinite(val) ? clamp(val, 0, sim.maxTurn) : 0;
    render();
  }

  function load(matchup) {
    pause();
    if (!matchup) {
      sim = null;
      currentTurn = 0;
      roundEl.textContent = "RD 0 / 0";
      lastRoundText = "RD 0 / 0";
      render();
      return;
    }

    const sideA = matchup.sideA || matchup.duel?.sideA || { unit: {}, count: 1 };
    const sideB = matchup.sideB || matchup.duel?.sideB || { unit: {}, count: 1 };
    const countA = Math.max(1, Math.round(Number(sideA.count) || 1));
    const countB = Math.max(1, Math.round(Number(sideB.count) || 1));
    const duel = matchup.duel || {};
    const mode = getEngagementMode(matchup);
    const hasCover = getHasCover(matchup);
    const timeline = normalizeTimeline(duel, countA, countB);
    const maxTurn = Math.max(1, timeline[timeline.length - 1].turn);
    const totalSec = Math.min(7.5, Math.max(2.6, maxTurn * 0.85));
    const lastPt = timeline[timeline.length - 1];
    const winner =
      duel.winner === "A" || duel.winner === "B" || duel.winner === "draw"
        ? duel.winner
        : Math.abs(lastPt.pctA - lastPt.pctB) < 0.005
          ? "draw"
          : lastPt.pctA > lastPt.pctB
            ? "A"
            : "B";

    const seed = hashStr(
      `${sideA.unit?.id || "a"}:${countA}|${sideB.unit?.id || "b"}:${countB}|${mode}|${maxTurn}`
    );

    const forceA = generateFormation("A", sideA.unit, countA, timeline, seed ^ 0x11111111);
    const forceB = generateFormation("B", sideB.unit, countB, timeline, seed ^ 0x22222222);

    sim = {
      forceA,
      forceB,
      timeline,
      maxTurn,
      totalSec,
      mode,
      hasCover,
      winner,
      endedByTime: Boolean(duel.endedByTime),
      seed,
    };

    currentTurn = 0;
    endPulsePhase = 0;
    lastRoundText = "";
    lastCountAText = "";
    lastCountBText = "";

    phaseEl.textContent = getPhaseLabel(mode, matchup.twist);
    scrubber.min = "0";
    scrubber.max = String(maxTurn);
    scrubber.step = "0.05";
    scrubber.value = "0";
    updatePlayLabel();
    sizeCanvas();
  }

  // Event wiring
  const onPlayClick = () => {
    if (playing) pause();
    else play();
  };
  const onReplayClick = () => {
    if (!sim) return;
    currentTurn = 0;
    playing = false;
    play();
  };
  const onSpeedClick = () => {
    speed = speed === 1 ? 2 : 1;
    btnSpeed.textContent = `${speed}×`;
  };
  const onScrub = () => {
    if (playing) pause();
    seek(parseFloat(scrubber.value));
  };
  const onWinResize = () => sizeCanvas();

  btnPlay.addEventListener("click", onPlayClick);
  btnReplay.addEventListener("click", onReplayClick);
  btnSpeed.addEventListener("click", onSpeedClick);
  scrubber.addEventListener("input", onScrub);

  if (typeof ResizeObserver !== "undefined") {
    resizeObs = new ResizeObserver(() => sizeCanvas());
    resizeObs.observe(canvasWrap);
  } else if (typeof window !== "undefined") {
    window.addEventListener("resize", onWinResize);
  }

  sizeCanvas();

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    stopLoop();
    playing = false;
    btnPlay.removeEventListener("click", onPlayClick);
    btnReplay.removeEventListener("click", onReplayClick);
    btnSpeed.removeEventListener("click", onSpeedClick);
    scrubber.removeEventListener("input", onScrub);
    if (resizeObs) {
      resizeObs.disconnect();
      resizeObs = null;
    } else if (typeof window !== "undefined") {
      window.removeEventListener("resize", onWinResize);
    }
    containerEl.innerHTML = "";
  }

  return {
    load,
    play,
    pause,
    isPlaying: () => playing,
    seek,
    destroy,
  };
}
