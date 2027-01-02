// 2D canvas helpers for the dual-sided card clash animation.
import { clamp } from "../engine.js";
import { drawTorrentCone, drawMeleeAttack } from "../combatVfx.js";
import { $ } from "./dom.js";

export function sizeClashCanvas() {
  const canvas = $("clash-canvas");
  const wrap = $("vs-stage-wrap");
  if (!canvas || !wrap) return { w: 0, h: 0 };
  const rect = wrap.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w: rect.width, h: rect.height };
}

export function drawClashPhasePill(ctx, w, h, pillY, label, accentColor, alpha) {
  if (!label || alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.font = "800 11px 'Oswald', 'Impact', 'Arial Narrow', sans-serif";
  const padX = 11;
  const tw = ctx.measureText(label).width;
  const bw = tw + padX * 2;
  const bh = 22;
  const bx = (w - bw) * 0.5;
  const by = clamp(pillY - bh * 0.5, 6, Math.max(6, h - bh - 6));

  ctx.fillStyle = "rgba(12, 14, 18, 0.92)";
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx + 5, by);
  ctx.lineTo(bx + bw - 5, by);
  ctx.lineTo(bx + bw, by + 5);
  ctx.lineTo(bx + bw, by + bh - 5);
  ctx.lineTo(bx + bw - 5, by + bh);
  ctx.lineTo(bx + 5, by + bh);
  ctx.lineTo(bx, by + bh - 5);
  ctx.lineTo(bx, by + 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, w * 0.5, by + bh * 0.5 + 0.5);
  ctx.restore();
}

export function drawProjectile(ctx, p, u) {
  if (p.phase === "melee") {
    drawMeleeAttack(
      ctx,
      p.kind,
      p.x0,
      p.y0,
      p.x1,
      p.y1,
      u,
      p.dir,
      p.rot,
      p.color || "#e8c266",
      p.scale || 1,
      Boolean(p.isTitan)
    );
    return;
  }
  if (p.kind === "torrent") {
    drawTorrentCone(ctx, p.x0, p.y0, p.x1, p.y1, u, p.color || "#ff7b2c", p.scale || 1.0);
    return;
  }
  const x = p.x0 + (p.x1 - p.x0) * u;
  const arc =
    p.kind === "shovel" ? -Math.sin(u * Math.PI) * 32 : p.kind === "cannon" ? -Math.sin(u * Math.PI) * 14 : 0;
  const y = p.y0 + (p.y1 - p.y0) * u + arc;

  ctx.save();
  const beamColors = {
    lasbeam: ["#ff4d42", 3],
    gauss: ["#58C472", 4],
    titan_beam: ["#ffe066", 8],
    plasma: ["#60A5FA", 3.5],
    ion: ["#38BDF8", 4],
    volkanite: ["#F59E0B", 4.2],
    railgun: ["#7DD3FC", 5.5],
    galvanic: ["#F87171", 2.5],
    melta: ["#FB923C", 5],
  };
  if (beamColors[p.kind]) {
    const [col, lw] = beamColors[p.kind];
    const tailX = p.x0 + (p.x1 - p.x0) * Math.max(0, u - 0.28);
    const tailY = p.y0 + (p.y1 - p.y0) * Math.max(0, u - 0.28);
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(x, y);
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineCap = "round";
    ctx.stroke();
  } else if (p.kind === "psychic") {
    ctx.strokeStyle = "#C084FC";
    ctx.lineWidth = 3;
    ctx.beginPath();
    const midX = (p.x0 + x) * 0.5;
    const wave = Math.sin(u * 18) * 10;
    ctx.moveTo(p.x0 + (x - p.x0) * 0.72, p.y0 + (y - p.y0) * 0.72);
    ctx.quadraticCurveTo(midX, y + wave, x, y);
    ctx.stroke();
    ctx.fillStyle = "#E9D5FF";
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === "shuriken") {
    ctx.translate(x, y);
    ctx.rotate(p.rot + u * 22);
    ctx.fillStyle = "#FDE68A";
    ctx.strokeStyle = "#171614";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(2, -2);
    ctx.lineTo(6, 0);
    ctx.lineTo(2, 2);
    ctx.lineTo(0, 6);
    ctx.lineTo(-2, 2);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-2, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (p.kind === "splinter") {
    ctx.translate(x, y);
    ctx.strokeStyle = "#4ADE80";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-7 * p.dir, 0);
    ctx.lineTo(7 * p.dir, 0);
    ctx.stroke();
  } else if (p.kind === "shovel") {
    ctx.translate(x, y);
    ctx.rotate(p.rot + u * 11 * p.dir);
    ctx.strokeStyle = "#D4A843";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(4, 0);
    ctx.stroke();
    ctx.fillStyle = "#B8C0CC";
    ctx.beginPath();
    ctx.moveTo(4, -5);
    ctx.lineTo(13, 0);
    ctx.lineTo(4, 5);
    ctx.closePath();
    ctx.fill();
  } else if (p.kind === "void_slash" || p.kind === "cleave") {
    ctx.translate(x, y);
    ctx.rotate(p.dir < 0 ? Math.PI : 0);
    ctx.strokeStyle = p.kind === "void_slash" ? "#58C472" : "#ff5f56";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 12, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
  } else if (p.kind === "rot") {
    ctx.fillStyle = "#88c456";
    ctx.strokeStyle = "#171614";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle =
      p.kind === "bio"
        ? "#d672b6"
        : p.kind === "spear"
          ? "#e8c266"
          : p.kind === "cannon"
            ? "#ffae42"
            : "#f2e0a5";
    ctx.strokeStyle = "#171614";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, y, p.kind === "cannon" ? 9 : 7, p.kind === "cannon" ? 5 : 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function buildCalloutPools(m) {
  const eng = m.rules?.engagement || "clash";
  const allowRanged = eng !== "melee";
  const ranged = new Set(["ZAP!", "DAKKA!", "KABOOM!", "POW!"]);
  const melee = new Set(["CLANG!", "CHOP!", "SLASH!", "SMASH!", "BONK!", "CRUNCH!"]);
  const aw = m.duel?.activeWeapons || {};
  const rList = [
    ...(allowRanged && Array.isArray(aw.aRanged) ? aw.aRanged : []),
    ...(allowRanged && Array.isArray(aw.bRanged) ? aw.bRanged : []),
  ].filter(Boolean);
  const mList = [aw.aMelee, aw.bMelee].filter(Boolean);
  const sA = m.duel?.insights?.statsA || {};
  const sB = m.duel?.insights?.statsB || {};
  const hasLethal = (sA.lethalWounds || 0) + (sB.lethalWounds || 0) > 0.2;
  const hasSust = (sA.sustainedHits || 0) + (sB.sustainedHits || 0) > 0.2;
  const hasDev = (sA.devWounds || 0) + (sB.devWounds || 0) > 0.2;
  const hasFnp =
    m.sideA.unit.fnp > 0 || m.sideB.unit.fnp > 0 || (sA.fnpSoaked || 0) + (sB.fnpSoaked || 0) > 0.2;
  const hasInv =
    ((m.sideA.unit.invuln > 0 || m.sideB.unit.invuln > 0) && !m.rules?.modsA?.noInvuln) ||
    (sA.invulnSoaked || 0) + (sB.invulnSoaked || 0) > 0.2;

  if (rList.some((e) => e.lethal) || hasLethal) ranged.add("LETHAL!");
  if (rList.some((e) => e.sustained) || hasSust) ranged.add("SUSTAINED!");
  if (rList.some((e) => e.devWounds) || hasDev) ranged.add("DEV WOUNDS!");
  if (
    allowRanged &&
    (rList.some((e) => e.weapon?.blast) || (sA.blastAttacks || 0) + (sB.blastAttacks || 0) > 0.2)
  )
    ranged.add("BLAST!");
  if (allowRanged && rList.some((e) => e.weapon?.torrent)) ranged.add("AUTO-HIT!");
  if (hasFnp) ranged.add("FNP!");
  if (hasInv) ranged.add("SAVED!");

  if (mList.some((e) => e.lethal) || hasLethal) melee.add("LETHAL!");
  if (mList.some((e) => e.sustained) || hasSust) melee.add("SUSTAINED!");
  if (mList.some((e) => e.devWounds) || hasDev) melee.add("DEV WOUNDS!");
  if (hasFnp) melee.add("FNP!");
  if (hasInv) melee.add("SAVED!");

  return { ranged: [...ranged], melee: [...melee] };
}
