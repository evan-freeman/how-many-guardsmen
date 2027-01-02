// Shared combat archetype classification and Canvas 2D VFX primitives
// used by both the 1s card clash (app.js) and top-down Mini-RTS (battlemap.js).

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgba(hex, alpha) {
  if (typeof hex !== "string" || !hex.startsWith("#")) {
    return `rgba(255,174,66,${alpha})`;
  }
  let h = hex.slice(1);
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  if (h.length !== 6) return `rgba(255,174,66,${alpha})`;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

const MELEE_LIKE_PROJ = new Set(["cleave", "void_slash", "shovel", "spear"]);

/**
 * Classify a unit's ranged weapons (and Close-Quarters eligibility)
 * to match engine.js combat phase rules.
 */
export function getRangedProfile(unit) {
  const ranged = Array.isArray(unit?.ranged) ? unit.ranged : [];
  const hasRanged = ranged.length > 0;
  const cqWeapons = ranged.filter((w) => w.closeQuarters || w.pistol);
  const hasCloseQuarters = cqWeapons.length > 0;
  const hasTorrent = ranged.some((w) => w.torrent);
  const hasBlast = ranged.some((w) => w.blast);
  const hasPsychic =
    unit?.projectile === "psychic" ||
    ranged.some((w) => /psychic|warp|tzeentch|gaze|synaptic|mind|eldritch|doom/i.test(w.name || ""));

  let torrentColor = "#ff7b2c";
  if (unit?.projectile === "rot") torrentColor = "#88c456";
  else if (unit?.projectile === "psychic" || unit?.id === "swarmlord") torrentColor = "#c084fc";
  else if (unit?.projectile === "bio") torrentColor = "#d672b6";

  const firstName = String(ranged[0]?.name || "");
  let rangedKind = null;
  if (hasRanged) {
    if (hasTorrent && ranged.length === 1) {
      rangedKind = "torrent";
    } else if (MELEE_LIKE_PROJ.has(unit?.projectile)) {
      if (/las/i.test(firstName)) rangedKind = "lasbeam";
      else if (/gaze|warp|psychic|daemon/i.test(firstName)) rangedKind = "psychic";
      else if (/lash of khorne/i.test(firstName)) rangedKind = "melta";
      else rangedKind = "bolt";
    } else {
      rangedKind = unit?.projectile || "bolt";
    }
  }

  let cqKind = null;
  if (hasCloseQuarters) {
    const cqName = String(cqWeapons[0]?.name || "");
    if (cqWeapons.some((w) => w.torrent)) {
      cqKind = "torrent";
    } else if (rangedKind === "cannon") {
      if (/las/i.test(cqName)) cqKind = "lasbeam";
      else if (/melta/i.test(cqName)) cqKind = "melta";
      else if (/plasma/i.test(cqName)) cqKind = "plasma";
      else cqKind = "bolt";
    } else {
      cqKind = rangedKind || "bolt";
    }
  }

  return {
    hasRanged,
    hasCloseQuarters,
    hasTorrent,
    hasBlast,
    hasPsychic,
    rangedKind,
    cqKind,
    torrentColor,
  };
}

/**
 * Classify a unit's melee archetype into one of 5 visually distinct buckets:
 * shovel | stomp | axe | smash | blade
 */
export function getMeleeProfile(unit) {
  const names = (Array.isArray(unit?.melee) ? unit.melee : [])
    .map((w) => w.name || "")
    .join(" ")
    .toLowerCase();
  const isBig = Boolean(unit?.isBig) || (Number(unit?.baseMm) || 0) >= 80;
  const isTitan = unit?.tier === "titan";

  let kind = "blade";
  if (unit?.id === "krieg" || /shovel/.test(names)) {
    kind = "shovel";
  } else if (/tracks|wheels|hull|feet|stomp/.test(names)) {
    kind = "stomp";
  } else if (unit?.id === "angron" || /axe|choppa|chainblade|chainsword|cleaver|pick|saw/.test(names)) {
    kind = "axe";
  } else if (/hammer|maul|mace|fist|gauntlet|klaw|butt|elbow|crushing|power weapon/.test(names)) {
    kind = "smash";
  }

  let color;
  if (unit?.projectile === "void_slash" || unit?.projectile === "gauss" || unit?.projectile === "rot") {
    color = "#58C472";
  } else if (kind === "axe") {
    color = "#ff5f56";
  } else if (kind === "shovel") {
    color = "#cbd5e1";
  } else if (kind === "stomp") {
    color = "#f59e0b";
  } else if (kind === "smash") {
    color = "#ffe066";
  } else if (unit?.projectile === "psychic") {
    color = "#c084fc";
  } else {
    color = unit?.accent || "#e8c266";
  }

  return { kind, color, isBig, isTitan };
}

/**
 * Draw a widening, flickering Torrent / Flamer / Warp / Bio spray cone.
 */
export function drawTorrentCone(ctx, x0, y0, x1, y1, u, color = "#ff7b2c", scale = 1) {
  if (u < 0 || u > 1) return;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const fullLen = Math.max(18, Math.hypot(dx, dy));
  const ang = Math.atan2(dy, dx);
  const reach = fullLen * clamp(u < 0.35 ? u / 0.35 : 0.92 + Math.sin(u * 18) * 0.06, 0.15, 1.04);
  const alpha = u < 0.18 ? u / 0.18 : 1 - (u - 0.18) / 0.82;
  const halfSpread = (8 + reach * 0.24) * scale * (0.85 + Math.sin(u * 24) * 0.12);

  ctx.save();
  ctx.translate(x0, y0);
  ctx.rotate(ang);

  // Outer cone wash
  const grad = ctx.createLinearGradient(0, 0, reach, 0);
  grad.addColorStop(0, hexToRgba("#fff8d6", alpha * 0.85));
  grad.addColorStop(0.28, hexToRgba(color, alpha * 0.65));
  grad.addColorStop(1, hexToRgba(color, 0));

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -2.5 * scale);
  ctx.quadraticCurveTo(reach * 0.55, -halfSpread * 0.65, reach, -halfSpread);
  ctx.lineTo(reach * 1.03, 0);
  ctx.lineTo(reach, halfSpread);
  ctx.quadraticCurveTo(reach * 0.55, halfSpread * 0.65, 0, 2.5 * scale);
  ctx.closePath();
  ctx.fill();

  // Bright central flame/spray tongue
  const coreLen = reach * 0.68;
  const coreSpread = halfSpread * 0.42;
  ctx.fillStyle = hexToRgba("#fffbe6", alpha * 0.72);
  ctx.beginPath();
  ctx.moveTo(0, -1.5 * scale);
  ctx.lineTo(coreLen, -coreSpread);
  ctx.lineTo(coreLen * 1.08, 0);
  ctx.lineTo(coreLen, coreSpread);
  ctx.lineTo(0, 1.5 * scale);
  ctx.closePath();
  ctx.fill();

  // Small ember/droplet puffs drifting outward
  for (let i = 0; i < 4; i++) {
    const f = clamp(0.28 + i * 0.19 + (u * 0.35), 0.1, 1);
    const px = reach * f;
    const py = Math.sin(u * 20 + i * 2.3) * halfSpread * f * 0.65;
    const pr = (2.1 + (i % 2) * 1.3) * scale * (1 - u * 0.4);
    ctx.fillStyle = hexToRgba(i % 2 === 0 ? "#fff3b0" : color, alpha * 0.8);
    ctx.beginPath();
    ctx.arc(px, py, Math.max(0.8, pr), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draw an expanding double AOE Blast shockwave ring + radial spark ticks.
 */
export function drawBlastRing(ctx, x, y, progress, color = "#ffae42", scale = 1) {
  if (progress < 0 || progress > 1) return;
  const alpha = 1 - progress;
  const outerR = (8 + progress * 20) * scale;
  const innerR = outerR * 0.56;

  ctx.save();
  ctx.translate(x, y);

  // Soft warm flash core
  ctx.fillStyle = hexToRgba(color, alpha * 0.42);
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1, innerR * (1 - progress * 0.35)), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = hexToRgba("#fffbe6", alpha * 0.78);
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1, (4.5 + progress * 3) * scale * (1 - progress * 0.5)), 0, Math.PI * 2);
  ctx.fill();

  // Double expanding shockwave rings
  ctx.strokeStyle = hexToRgba(color, alpha * 0.9);
  ctx.lineWidth = Math.max(0.8, 2.4 * scale * (1 - progress * 0.45));
  ctx.beginPath();
  ctx.arc(0, 0, outerR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = hexToRgba("#fff3c4", alpha * 0.72);
  ctx.lineWidth = Math.max(0.6, 1.2 * scale);
  ctx.beginPath();
  ctx.arc(0, 0, innerR, 0, Math.PI * 2);
  ctx.stroke();

  // 4 radial spark ticks
  ctx.strokeStyle = hexToRgba("#fffbe6", alpha * 0.85);
  ctx.lineWidth = Math.max(0.8, 1.4 * scale);
  ctx.lineCap = "round";
  const baseAng = Math.PI * 0.25;
  for (let i = 0; i < 4; i++) {
    const a = baseAng + (i * Math.PI) / 2;
    const r0 = outerR * 0.82;
    const r1 = outerR * 1.18;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }

  ctx.restore();
}

function drawSparks(ctx, cx, cy, intensity, color, scale = 1, count = 4) {
  if (intensity <= 0) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = hexToRgba(color, intensity * 0.95);
  ctx.lineWidth = Math.max(0.9, 1.6 * scale);
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + 0.4;
    const r0 = (3 + (1 - intensity) * 4) * scale;
    const r1 = (9 + (1 - intensity) * 10) * scale;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStompRings(ctx, cx, cy, u, color, scale = 1, alphaMul = 1) {
  const alpha = (1 - u) * alphaMul;
  const rx = (10 + u * 24) * scale * 1.35;
  const ry = (10 + u * 24) * scale * 0.75;
  ctx.save();
  ctx.translate(cx, cy);

  ctx.strokeStyle = hexToRgba(color, alpha * 0.9);
  ctx.lineWidth = Math.max(0.9, 2.5 * scale * (1 - u * 0.35));
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = hexToRgba("#fff3c4", alpha * 0.68);
  ctx.lineWidth = Math.max(0.6, 1.4 * scale);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx * 0.62, ry * 0.62, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Radial dust/crumble spikes
  ctx.strokeStyle = hexToRgba(color, alpha * 0.8);
  ctx.lineWidth = Math.max(0.8, 1.5 * scale);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * rx * 0.86, Math.sin(a) * ry * 0.86);
    ctx.lineTo(Math.cos(a) * rx * 1.15, Math.sin(a) * ry * 1.15);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draw one of the 5 distinct melee weapon archetypes:
 *   - "shovel" (arcing spinning entrenching shovel)
 *   - "axe"    (arcing spinning double-bitted/chainaxe + sparks)
 *   - "blade"  (crossed double-crescent X-slash + clash sparks)
 *   - "smash"  (impact star burst + concussive ring)
 *   - "stomp"  (twin expanding seismic perspective ground rings)
 * Titans with non-stomp weapons also overlay a faint golden stomp ring.
 */
export function drawMeleeAttack(
  ctx,
  kind,
  x0,
  y0,
  x1,
  y1,
  u,
  dir = 1,
  rotSeed = 0,
  color = "#e8c266",
  scale = 1,
  isTitan = false
) {
  if (u < 0 || u > 1) return;
  const alpha = u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75;
  const contactX = lerp(x0, x1, 0.72);
  const contactY = lerp(y0, y1, 0.72);

  if (kind === "shovel") {
    const x = lerp(x0, x1, u);
    const y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * 20 * scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotSeed + u * 12 * dir);
    ctx.scale(scale, scale);
    ctx.strokeStyle = "#d4a843";
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(3, 0);
    ctx.stroke();
    ctx.fillStyle = "#cbd5e1";
    ctx.strokeStyle = "#171614";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(3, -4.5);
    ctx.lineTo(11, 0);
    ctx.lineTo(3, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    if (u > 0.75) {
      drawSparks(ctx, x1, y1, (1 - u) / 0.25, "#fff3c4", scale * 0.9, 4);
    }
  } else if (kind === "axe") {
    const x = lerp(x0, x1, u);
    const y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * 20 * scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotSeed + u * 13 * dir);
    ctx.scale(scale, scale);
    // Iron handle
    ctx.strokeStyle = "#5c4033";
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(5, 0);
    ctx.stroke();
    // Double-bitted / serrated axe head
    ctx.fillStyle = "#cbd5e1";
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(1, -2);
    ctx.quadraticCurveTo(4, -9.5, 9.5, -7);
    ctx.lineTo(7, -2);
    ctx.lineTo(9.5, 0);
    ctx.lineTo(7, 2);
    ctx.lineTo(9.5, 7);
    ctx.quadraticCurveTo(4, 9.5, 1, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Metallic gleam edge
    ctx.strokeStyle = "#fffbe6";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(8.5, -5.5);
    ctx.lineTo(8.5, 5.5);
    ctx.stroke();
    ctx.restore();
    if (u > 0.7) {
      drawSparks(ctx, x1, y1, (1 - u) / 0.3, color === "#ff5f56" ? "#ff9248" : "#ffe066", scale, 4);
    }
  } else if (kind === "smash") {
    const r = (14 + u * 8) * scale;
    ctx.save();
    ctx.translate(contactX, contactY);
    // Expanding concussive ring
    ctx.strokeStyle = hexToRgba(color, alpha * 0.92);
    ctx.lineWidth = Math.max(1, 2.8 * scale * (1 - u * 0.4));
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    // Bold impact star/burst
    const spikes = 7;
    ctx.fillStyle = hexToRgba("#fffbe6", alpha * 0.9);
    ctx.strokeStyle = hexToRgba(color, alpha);
    ctx.lineWidth = 1.2 * scale;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const ang = rotSeed + (i * Math.PI) / spikes;
      const rad = (i % 2 === 0 ? 11.5 : 4.5) * scale * (0.75 + u * 0.45);
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawSparks(ctx, contactX, contactY, alpha, color, scale * 1.15, 5);
  } else if (kind === "stomp") {
    drawStompRings(ctx, contactX, contactY, u, color, scale, 1);
  } else {
    // "blade": bold crossed double-crescent / X-slash + metallic clash sparks
    const rad = 16 * scale;
    const baseRot = (dir > 0 ? 0 : Math.PI) + (u - 0.5) * 0.65;
    ctx.save();
    ctx.translate(contactX, contactY);
    ctx.lineCap = "round";

    const drawArc = (tilt) => {
      ctx.save();
      ctx.rotate(baseRot + tilt);
      ctx.strokeStyle = hexToRgba(color, alpha * 0.92);
      ctx.lineWidth = Math.max(1.2, 3.2 * scale * (1 - u * 0.25));
      ctx.beginPath();
      ctx.arc(0, 0, rad, -0.82, 0.82);
      ctx.stroke();
      ctx.strokeStyle = hexToRgba("#fffbe6", alpha * 0.9);
      ctx.lineWidth = Math.max(0.7, 1.3 * scale);
      ctx.stroke();
      ctx.restore();
    };
    drawArc(-0.48);
    drawArc(0.48);
    ctx.restore();
    drawSparks(ctx, contactX, contactY, alpha * 0.95, "#fff8d6", scale * 0.9, 3);
  }

  if (isTitan && kind !== "stomp") {
    drawStompRings(ctx, contactX, contactY, u, "#e8c266", scale * 0.95, 0.45);
  }
}
