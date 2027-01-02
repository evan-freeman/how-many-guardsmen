// Standalone Dakkle v2 Combat Engine — Warhammer 40,000 11th Edition Core Rules v1.7 (Dec 9, 2026)
// ZERO imports from engine.js. Designed for deterministic unit tests, Node audits, and browser Workbench.

export const ENGAGEMENTS_V2 = {
  clash: {
    id: "clash",
    label: "FULL BATTLE",
    shortSummary: "Shoot T1 (18\") → Brawl T2+ (No BGNT)",
    summary:
      "Turn 1 ranged volley at 18\" (moved >3\", so Heavy OFF). Turn 2+ charge & brawl: Lance ON on T2, Close-Quarters only in engagement (no Big Guns Never Tire).",
    startDistance: 18,
  },
  shootout: {
    id: "shootout",
    label: "SHOOTOUT AT 24\"",
    shortSummary: "Pure gunline (Heavy ON)",
    summary:
      "Stationary ranged duel at 24\" every turn. Heavy grants +1 to Hit. Non-Monsters/Vehicles choose Close-Quarters OR non-CQ guns.",
    startDistance: 24,
  },
  melee: {
    id: "melee",
    label: "MELEE PIT",
    shortSummary: "Pure close combat (Lance T1)",
    summary:
      "Starts engaged at 1\". Lance ON Turn 1, Fights First strikes before normal melee, ranged-only invulns (Void/Ion) disabled.",
    startDistance: 1,
  },
};

export const TWISTS_V2 = {
  none: { id: "none", label: "STANDARD", shortDesc: "Clean 11th-Ed v1.7 rules", engagement: "clash", mods: {} },
  melee_pit: { id: "melee_pit", label: "MELEE PIT", shortDesc: "Melee brawl only", engagement: "melee", mods: {} },
  shootout_24: { id: "shootout_24", label: "GUNLINE 24\"", shortDesc: "Ranged only, Heavy ON", engagement: "shootout", mods: {} },
  fortified_cover: {
    id: "fortified_cover",
    label: "FORTIFIED COVER",
    shortDesc: "-1 BS vs ranged (Stealth immune to Ignores Cover)",
    engagement: "clash",
    mods: { cover: true },
  },
  rf_ambush: {
    id: "rf_ambush",
    label: "RAPID FIRE AMBUSH",
    shortDesc: "Half-range bonus from T1",
    engagement: "clash",
    mods: { halfRange: true },
  },
  lethal_surge: {
    id: "lethal_surge",
    label: "LETHAL HITS SURGE",
    shortDesc: "Optional auto-wound on 6s",
    engagement: "clash",
    mods: { lethal: true },
  },
  fishing_sixes: {
    id: "fishing_sixes",
    label: "SUSTAINED HITS 1",
    shortDesc: "6s spawn +1 hit",
    engagement: "clash",
    mods: { sustained: true },
  },
  railgun_day: {
    id: "railgun_day",
    label: "RAILGUN DAY",
    shortDesc: "Invulns OFF",
    engagement: "clash",
    mods: { noInvuln: true },
  },
  warp_shield: {
    id: "warp_shield",
    label: "4++ WARP SHIELD",
    shortDesc: "Both gain 4++ invuln",
    engagement: "clash",
    mods: { grantInvuln: 4 },
  },
  glass_cannon: {
    id: "glass_cannon",
    label: "GLASS CANNON",
    shortDesc: "+1 to all Wound rolls",
    engagement: "clash",
    mods: { woundBonus: 1 },
  },
  take_aim_orders: {
    id: "take_aim_orders",
    label: "TAKE AIM! ORDERS",
    shortDesc: "Gunline, +1 Hit roll",
    engagement: "shootout",
    mods: { takeAim: true },
  },
  devastating_storm: {
    id: "devastating_storm",
    label: "DEVASTATING STORM",
    shortDesc: "Crit wounds = MW (1-model cap)",
    engagement: "clash",
    mods: { devWounds: true },
  },
  fog_of_war: {
    id: "fog_of_war",
    label: "TRENCH FOG",
    shortDesc: "-1 Hit roll + -1 BS Cover (stacks!)",
    engagement: "clash",
    mods: { hitPenalty: 1, cover: true },
  },
};

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const diceCache = new Map();
export function parseDiceSpec(spec) {
  const key = String(spec ?? "1").trim().toUpperCase();
  if (diceCache.has(key)) return diceCache.get(key);
  let count = 0;
  let sides = 0;
  let bonus = 0;
  const m = key.match(/^(\d*)D(\d+)(?:\s*\+\s*(\d+))?$/);
  if (m) {
    count = m[1] ? Number(m[1]) : 1;
    sides = Number(m[2]);
    bonus = m[3] ? Number(m[3]) : 0;
  } else {
    bonus = Math.max(0, Number(key) || 0);
  }
  const isFixed = count === 0;
  const mean = isFixed ? bonus : count * ((sides + 1) / 2) + bonus;
  const sample = (rng) => {
    if (isFixed) return bonus;
    let s = bonus;
    for (let i = 0; i < count; i++) s += 1 + Math.floor(rng() * sides);
    return s;
  };
  const out = { key, count, sides, bonus, isFixed, mean, sample };
  diceCache.set(key, out);
  return out;
}

function hasKeyword(unit, kw) {
  const needle = String(kw || "").toLowerCase();
  return (unit?.keywords || []).some((k) => String(k).toLowerCase() === needle);
}

function isMonsterOrVehicle(unit) {
  return hasKeyword(unit, "Monster") || hasKeyword(unit, "Vehicle");
}

function baseWoundReq(s, t) {
  if (s >= 2 * t) return 2;
  if (s > t) return 3;
  if (s === t) return 4;
  if (s * 2 <= t) return 6;
  return 5;
}

// 11th-Ed v1.7 damage calculation:
// Apply target damage modifiers (halve / minus1) FIRST, then add Melta X AFTER modifiers!
export function applyDamageV2(rawDamage, dmgMod = "none", meltaBonus = 0) {
  let d = Math.max(1, rawDamage);
  if (dmgMod === "halve") d = Math.ceil(d / 2);
  else if (dmgMod === "minus1") d = Math.max(1, d - 1);
  if (meltaBonus > 0) d += meltaBonus;
  return d;
}

function expectedDamageV2(dmgSpec, dmgMod = "none", meltaBonus = 0) {
  const parsed = parseDiceSpec(dmgSpec);
  if (parsed.isFixed) return applyDamageV2(parsed.bonus, dmgMod, meltaBonus);
  // Exact expected value for 1D3/1D6/etc. with rounding/clamping
  if (parsed.count === 1 && parsed.sides <= 12) {
    let total = 0;
    for (let f = 1; f <= parsed.sides; f++) {
      total += applyDamageV2(f + parsed.bonus, dmgMod, meltaBonus);
    }
    return total / parsed.sides;
  }
  return applyDamageV2(parsed.mean, dmgMod, meltaBonus);
}

function fnpPassProb(fnp) {
  return fnp >= 2 && fnp <= 6 ? (7 - fnp) / 6 : 0;
}

function bestMortalFnp(target) {
  const a = Number(target?.fnp || target?.traits?.fnp || 0);
  const b = Number(target?.fnpVsMortal || target?.traits?.fnpVsMortal || 0);
  if (a > 0 && b > 0) return Math.min(a, b);
  return a || b || 0;
}

function getEffectiveInvuln(target, phase, mods = {}) {
  if (mods.noInvuln) return 0;
  let inv = Number(target?.invuln || 0);
  const scope = target?.invulnScope || (target?.invulnRangedOnly ? "ranged" : "all");
  if (inv > 0 && scope === "ranged" && phase === "melee") inv = 0;
  if (inv > 0 && scope === "melee" && phase === "ranged") inv = 0;
  const grant = Number(mods.grantInvuln || 0);
  if (grant > 0 && (inv === 0 || grant < inv)) inv = grant;
  return inv;
}

function getEffectiveSave(target, ap, phase, mods = {}) {
  const sv = Number(target?.sv || 6);
  const armored = sv + Math.abs(Number(ap || 0));
  const inv = getEffectiveInvuln(target, phase, mods);
  const chosen = inv > 0 ? Math.min(armored, inv) : armored;
  return chosen; // >6 means no save (fail prob 1)
}

function getRerollMode(a, b) {
  if (a === "all" || b === "all") return "all";
  if (a === "ones" || b === "ones") return "ones";
  return "none";
}

function activeSustainedValue(weapon, target) {
  if (!weapon.sustainedHits) return 0;
  if (Array.isArray(weapon.sustainedExcluded) && weapon.sustainedExcluded.some((k) => hasKeyword(target, k))) {
    return 0;
  }
  if (Array.isArray(weapon.sustainedRequired) && !weapon.sustainedRequired.some((k) => hasKeyword(target, k))) {
    return 0;
  }
  return weapon.sustainedHits;
}

function getCritWoundThreshold(weapon, target) {
  let crit = 6;
  for (const a of weapon.anti || []) {
    if (a?.keyword && a?.threshold && hasKeyword(target, a.keyword)) {
      crit = Math.min(crit, Number(a.threshold));
    }
  }
  return clamp(crit, 2, 6);
}

// Evaluate one weapon profile against target under exact 11th-Ed v1.7 rules.
export function evaluateWeaponV2(weapon, attacker, target, ctx = {}) {
  const phase = ctx.phase || weapon.phase || "ranged";
  const mods = ctx.mods || {};
  const targetModels = Math.max(1, Number(ctx.targetModels || 1));
  const distance = ctx.distance ?? (phase === "melee" ? 1 : 18);
  const isEngaged = ctx.isEngaged ?? phase === "melee";
  const stationary = Boolean(ctx.stationary);
  const isChargeTurn = Boolean(ctx.isChargeTurn);
  const halfRange =
    phase === "ranged" && (Boolean(mods.halfRange) || (weapon.range > 0 && distance <= weapon.range / 2));

  // Blast is strictly blocked while engaged in 11th-Ed v1.7 (no BGNT).
  if (phase === "ranged" && weapon.blast > 0 && isEngaged) {
    return { eligible: false, reason: "blast-engaged", expectedDamage: 0 };
  }
  // Engaged ranged firing: ONLY Close-Quarters allowed (at 0 penalty, even Monsters/Vehicles).
  if (phase === "ranged" && isEngaged && !weapon.closeQuarters) {
    return { eligible: false, reason: "engaged-no-bgnt", expectedDamage: 0 };
  }

  const baseAttacks = parseDiceSpec(weapon.attacks).mean;
  const rfBonus = phase === "ranged" && halfRange ? Number(weapon.rf || 0) : 0;
  const blastBonus = phase === "ranged" && weapon.blast > 0 ? Number(weapon.blast) * Math.floor(targetModels / 5) : 0;
  const cleaveBonus = phase === "melee" && weapon.cleave > 0 ? Number(weapon.cleave) * Math.floor(targetModels / 5) : 0;
  const attacks = Math.max(0, baseAttacks + rfBonus + blastBonus + cleaveBonus);

  // Characteristic modifier: Benefit of Cover = -1 BS (ranged only).
  // Per Dec 9, 2026 v1.7: Stealth's Cover is IMMUNE to Ignores Cover!
  const hasStealthCover = Boolean(target?.traits?.stealth);
  const hasTerrainCover = Boolean(mods.cover);
  const coverApplies =
    phase === "ranged" && (hasStealthCover || (hasTerrainCover && !weapon.ignoresCover));
  const bsPenalty = coverApplies && !attacker?.traits?.ignoreSkillMods ? 1 : 0;
  const baseSkill = Number(weapon.skill || 4);
  const effectiveSkill = weapon.torrent ? 0 : Math.min(6, baseSkill + bsPenalty);

  // Separate Hit-roll modifier (clamped [-1, +1]), STACKS with BS-1 Cover!
  let hitBonus = 0;
  let hitPenalty = Number(mods.hitPenalty || 0);
  if (phase === "ranged" && mods.takeAim) hitBonus += 1;
  if (phase === "ranged" && weapon.heavy && stationary && !isEngaged) hitBonus += 1;
  if (phase === "ranged" && weapon.indirectFire && mods.indirect) hitPenalty += 1;
  if (phase === "melee" && target?.traits?.minus1ToHitInMelee) hitPenalty += 1;
  if (attacker?.traits?.ignoreHitMods) hitPenalty = 0;
  const hitRollMod = clamp(hitBonus - hitPenalty, -1, 1);

  const rerollHit = getRerollMode(
    attacker?.traits?.rerollHit && (attacker.traits.rerollHitScope === "all" || attacker.traits.rerollHitScope === phase)
      ? attacker.traits.rerollHit
      : "none",
    mods.rerollHit || "none"
  );

  // Hit probabilities
  let pNormHit = 0;
  let pCritHit = 0;
  if (weapon.torrent) {
    pNormHit = 1;
  } else {
    const req = clamp(effectiveSkill - hitRollMod, 2, 6);
    const baseFail = (req - 1) / 6;
    const baseCrit = 1 / 6; // natural 6
    const baseNorm = (6 - req) / 6;
    if (rerollHit === "all") {
      pCritHit = baseCrit + baseFail * baseCrit;
      pNormHit = baseNorm + baseFail * baseNorm;
    } else if (rerollHit === "ones") {
      const pOne = 1 / 6;
      pCritHit = baseCrit + pOne * baseCrit;
      pNormHit = baseNorm + pOne * baseNorm;
    } else {
      pCritHit = baseCrit;
      pNormHit = baseNorm;
    }
  }

  const sustVal = activeSustainedValue(weapon, target) || (mods.sustained ? 1 : 0);
  const sustMean = sustVal ? parseDiceSpec(sustVal).mean : 0;

  // Wound probabilities
  let woundMod = Number(mods.woundBonus || 0);
  if (phase === "melee" && weapon.lance && isChargeTurn) woundMod += 1;
  if (target?.traits?.minus1ToWoundIfSGtT && weapon.s > target.t) woundMod -= 1;
  woundMod = clamp(woundMod, -1, 1);

  const baseW = baseWoundReq(weapon.s, target.t);
  const critW = getCritWoundThreshold(weapon, target);
  const effW = Math.min(critW, clamp(baseW - woundMod, 2, 6));
  const rerollWound = getRerollMode(
    weapon.twinLinked ? "all" : "none",
    attacker?.traits?.rerollWound && (attacker.traits.rerollWoundScope === "all" || attacker.traits.rerollWoundScope === phase)
      ? attacker.traits.rerollWound
      : "none"
  );

  const wFail = (effW - 1) / 6;
  const wCrit = (7 - critW) / 6;
  const wNorm = Math.max(0, (critW - effW) / 6);
  let pWoundNorm = wNorm;
  let pWoundCrit = wCrit;
  if (rerollWound === "all") {
    pWoundCrit = wCrit + wFail * wCrit;
    pWoundNorm = wNorm + wFail * wNorm;
  } else if (rerollWound === "ones") {
    const pOne = 1 / 6;
    pWoundCrit = wCrit + pOne * wCrit;
    pWoundNorm = wNorm + pOne * wNorm;
  }

  // Saves & FNP
  const saveReq = getEffectiveSave(target, weapon.ap, phase, mods);
  const pFailSave = saveReq >= 2 && saveReq <= 6 ? (saveReq - 1) / 6 : 1;
  const armoredSv = Number(target?.sv || 6) + Math.abs(Number(weapon.ap || 0));
  const invUsedValue = getEffectiveInvuln(target, phase, mods);
  const usedInvuln = invUsedValue > 0 && invUsedValue <= armoredSv && invUsedValue <= 6;
  const invIfAllowed = getEffectiveInvuln(target, phase, { ...mods, noInvuln: false });
  const invBlocked = Boolean(mods.noInvuln) && invIfAllowed > 0 && invIfAllowed <= armoredSv;
  const normFnp = Number(target?.fnp || target?.traits?.fnp || 0);
  const mortFnp = bestMortalFnp(target);
  const keepNorm = 1 - fnpPassProb(normFnp);
  const keepMort = 1 - fnpPassProb(mortFnp);

  const meltaBonus = phase === "ranged" && halfRange && weapon.melta > 0 ? Number(weapon.melta) : 0;
  const dmgMod = target?.dmgMod || target?.traits?.dmgMod || "none";
  const avgDmg = expectedDamageV2(weapon.dmg, dmgMod, meltaBonus);
  // 40k no-spillover cap per hit in expected value: both normal & Dev Wounds cap loss at target.wounds.
  const effNormDmg = Math.min(Number(target?.wounds || 1), avgDmg);
  const avgDevDmg = Math.min(Number(target?.wounds || 1), avgDmg);

  const hasDevWounds = Boolean(weapon.devastatingWounds || mods.devWounds);
  const hasLethal = Boolean(weapon.lethalHits || mods.lethal) && !weapon.torrent;

  // Optional Lethal Hits EV optimization:
  // Auto-wound on crit hit vs rolling to wound (to fish for Dev Wounds / Anti-X crits).
  const evAutoWound = pFailSave * effNormDmg * keepNorm;
  const evRollWound = hasDevWounds
    ? pWoundNorm * pFailSave * effNormDmg * keepNorm + pWoundCrit * avgDevDmg * keepMort
    : (pWoundNorm + pWoundCrit) * pFailSave * effNormDmg * keepNorm;
  const useLethal = hasLethal && evAutoWound >= evRollWound;
  const lethalSkippedForDev = hasLethal && !useLethal;

  // Expected damage per model copy
  const extraHitsFromSust = pCritHit * sustMean;
  const normalHits = pNormHit + extraHitsFromSust + (useLethal ? 0 : pCritHit);
  const lethalAutoWounds = useLethal ? pCritHit : 0;

  const expNormalWounds = lethalAutoWounds + normalHits * (hasDevWounds ? pWoundNorm : pWoundNorm + pWoundCrit);
  const expDevWounds = hasDevWounds ? normalHits * pWoundCrit : 0;
  const copies = Number(weapon.copies ?? 1);

  const expectedDamage =
    copies * attacks * (expNormalWounds * pFailSave * effNormDmg * keepNorm + expDevWounds * avgDevDmg * keepMort);

  // Expected Hazardous self-damage (fails on 1-2 = 1/3; 1 MW infantry / 3 MW Monster/Vehicle)
  const selfMwPerFail = isMonsterOrVehicle(attacker) ? 3 : 1;
  const attMortFnp = bestMortalFnp(attacker);
  const expectedSelfMw = weapon.hazardous
    ? copies * (1 / 3) * selfMwPerFail * (1 - fnpPassProb(attMortFnp))
    : 0;

  return {
    eligible: true,
    weapon,
    phase,
    copies,
    attacks,
    effectiveSkill,
    bsPenalty,
    hitRollMod,
    rerollHit,
    rerollWound,
    coverApplies,
    hasStealthCover,
    halfRange,
    meltaBonus,
    useLethal,
    lethalSkippedForDev,
    saveReq,
    usedInvuln,
    invBlocked,
    critW,
    effW,
    avgDmg,
    effNormDmg,
    expectedDamage,
    expectedSelfMw,
    pNormHit,
    pCritHit,
    sustMean,
    pWoundNorm,
    pWoundCrit,
    pFailSave,
    keepNorm,
    keepMort,
    hasDevWounds,
    dmgMod,
    selfMwPerFail,
  };
}

// Select legal weapons for a unit in a phase under 11th-Ed v1.7 rules:
// - Resolves modeGroup (Strike/Sweep, Standard/Supercharge) by highest EV.
// - Enforces Close-Quarters vs non-CQ exclusive choice for non-Monsters/Vehicles when unengaged.
// - Enforces single best non-Extra-Attacks melee weapon for single-model units, while allowing Extra Attacks + multi-model squad mixes.
export function selectActiveWeaponsV2(attacker, target, ctx = {}) {
  const phase = ctx.phase || "ranged";
  const isEngaged = ctx.isEngaged ?? phase === "melee";
  const list = (phase === "melee" ? attacker?.melee : attacker?.ranged) || [];
  if (!list.length) return [];

  // 1. Evaluate all candidate profiles
  const evals = list
    .map((w) => evaluateWeaponV2(w, attacker, target, ctx))
    .filter((e) => e.eligible);
  if (!evals.length) return [];

  // 2. Resolve modeGroup profiles (keep highest net EV profile per group)
  const grouped = new Map();
  const ungrouped = [];
  for (const e of evals) {
    const g = e.weapon.modeGroup;
    if (!g) {
      ungrouped.push(e);
      continue;
    }
    const prev = grouped.get(g);
    const score = e.expectedDamage - e.expectedSelfMw * 0.5;
    const prevScore = prev ? prev.expectedDamage - prev.expectedSelfMw * 0.5 : -Infinity;
    if (!prev || score > prevScore) grouped.set(g, e);
  }
  let chosen = [...ungrouped, ...grouped.values()];

  // 3. Ranged unengaged non-Monster/Vehicle: Close-Quarters OR non-CQ (never both!)
  if (phase === "ranged" && !isEngaged && !isMonsterOrVehicle(attacker)) {
    const cq = chosen.filter((e) => e.weapon.closeQuarters);
    const nonCq = chosen.filter((e) => !e.weapon.closeQuarters);
    if (cq.length && nonCq.length) {
      const cqEv = cq.reduce((s, e) => s + e.expectedDamage, 0);
      const nonCqEv = nonCq.reduce((s, e) => s + e.expectedDamage, 0);
      chosen = nonCqEv >= cqEv ? nonCq : cq;
    }
  }

  // 4. Melee: single-model unit picks 1 best normal weapon + ALL Extra Attacks weapons.
  //    Multi-model squad with mixed stock models fires each model's weapon proportionally via `copies`.
  if (phase === "melee") {
    const isSingleModel =
      !attacker?.provenance?.isCompositeUnit && (attacker?.provenance?.stockModels || 1) === 1;
    if (isSingleModel) {
      const normal = chosen.filter((e) => !e.weapon.extraAttacks);
      const extra = chosen.filter((e) => e.weapon.extraAttacks);
      if (normal.length > 1) {
        normal.sort((a, b) => b.expectedDamage - a.expectedDamage);
        chosen = [normal[0], ...extra];
      }
    }
  }

  return chosen;
}

// Allocate wounds onto a unit state { models, topWounds } with exact 11th-Ed ordering:
// 1) Normal damage wounds (with spillover lost per model, FNP per point of damage)
// 2) Devastating Wounds (mortal wounds, NO spillover — 1-model cap per crit wound, FNP vs mortal)
// 3) True mortal wounds (Hazardous — normal spillover, FNP vs mortal)
function applyHitsToPool(pool, count, dmgPerHit, isDevWound, target, rng) {
  const wMax = Math.max(1, Number(target?.wounds || 1));
  const fnp = isDevWound ? bestMortalFnp(target) : Number(target?.fnp || target?.traits?.fnp || 0);
  const pNegate = fnpPassProb(fnp);
  let damageDealt = 0;
  let modelsKilled = 0;
  let rawPostFnp = 0;
  let effective = 0;
  let fnpSoaked = 0;

  for (let i = 0; i < count && pool.models > 0; i++) {
    let raw = dmgPerHit;
    if (pNegate > 0) {
      let survived = 0;
      for (let w = 0; w < raw; w++) {
        if (rng() >= pNegate) survived++;
      }
      fnpSoaked += raw - survived;
      raw = survived;
    }
    if (raw <= 0) continue;
    rawPostFnp += raw;
    effective += Math.min(raw, pool.topWounds);
    pool.topWounds -= raw;
    damageDealt += Math.min(raw, wMax);
    if (pool.topWounds <= 0) {
      pool.models--;
      modelsKilled++;
      pool.topWounds = pool.models > 0 ? wMax : 0;
    }
  }
  return { damageDealt, modelsKilled, rawPostFnp, effective, fnpSoaked };
}

function applySpilloverMortalWounds(pool, mwCount, target, rng) {
  const wMax = Math.max(1, Number(target?.wounds || 1));
  const pNegate = fnpPassProb(bestMortalFnp(target));
  let damageDealt = 0;
  let modelsKilled = 0;

  for (let i = 0; i < mwCount && pool.models > 0; i++) {
    if (pNegate > 0 && rng() < pNegate) continue;
    pool.topWounds -= 1;
    damageDealt++;
    if (pool.topWounds <= 0) {
      pool.models--;
      modelsKilled++;
      pool.topWounds = pool.models > 0 ? wMax : 0;
    }
  }
  return { damageDealt, modelsKilled };
}

// Optional ctx extras (used by the live Daily app adapter in engine.js):
//   ctx.atkTel / ctx.defTel — per-side "why they won" counters
//   ctx.selectCache          — Map memoizing weapon selection per (phase, range, target-size bucket)
function selectWithCache(attackerUnit, defenderUnit, ctx, targetModels) {
  const cache = ctx.selectCache;
  if (!cache) return selectActiveWeaponsV2(attackerUnit, defenderUnit, { ...ctx, targetModels });
  const key = `${ctx.phase}|${ctx.isEngaged ? 1 : 0}|${ctx.distance}|${ctx.stationary ? 1 : 0}|${ctx.isChargeTurn ? 1 : 0}|${Math.floor(targetModels / 5)}|${targetModels < 5 ? targetModels : "n"}`;
  let hit = cache.get(key);
  if (!hit) {
    hit = selectActiveWeaponsV2(attackerUnit, defenderUnit, { ...ctx, targetModels });
    cache.set(key, hit);
  }
  return hit;
}

export function resolveVolleyV2(attackerUnit, attackerModelCount, attackerLivePool, defenderUnit, defenderPool, ctx, rng, telemetry) {
  const active = selectWithCache(attackerUnit, defenderUnit, ctx, defenderPool.models);
  if (!active.length || attackerModelCount <= 0 || defenderPool.models <= 0) return;
  const atkTel = ctx.atkTel || null;
  const defTel = ctx.defTel || null;

  const normalDamageHits = [];
  const devWoundHits = [];
  let selfHazardousMw = 0;

  for (const ev of active) {
    const w = ev.weapon;
    const expectedWeapons = attackerModelCount * ev.copies;
    const whole = Math.floor(expectedWeapons);
    const frac = expectedWeapons - whole;
    const gunCount = whole + (frac > 0 && rng() < frac ? 1 : 0);
    if (gunCount <= 0) continue;

    if (w.oneShot && ctx.oneShotUsed?.has(w.id)) continue;
    if (w.oneShot && ctx.oneShotUsed) ctx.oneShotUsed.add(w.id);

    if (telemetry && ev.lethalSkippedForDev) telemetry.lethalSkippedCount++;
    if (telemetry && ev.coverApplies) telemetry.coverApplications++;
    if (telemetry && ev.hasStealthCover && w.ignoresCover) telemetry.stealthBlockedIgnoresCover++;

    const aSpec = parseDiceSpec(w.attacks);
    const dSpec = parseDiceSpec(w.dmg);
    const rfBonus = ev.halfRange && ctx.phase === "ranged" ? Number(w.rf || 0) : 0;
    const blastBonus = ctx.phase === "ranged" && w.blast > 0 ? Number(w.blast) * Math.floor(defenderPool.models / 5) : 0;
    const cleaveBonus = ctx.phase === "melee" && w.cleave > 0 ? Number(w.cleave) * Math.floor(defenderPool.models / 5) : 0;
    if (atkTel && blastBonus + cleaveBonus > 0) atkTel.blastAttacks += gunCount * (blastBonus + cleaveBonus);

    // Roll Hazardous check per weapon firing (fails on 1-2!)
    if (w.hazardous) {
      for (let g = 0; g < gunCount; g++) {
        if (rng() < 2 / 6) {
          selfHazardousMw += ev.selfMwPerFail;
          if (telemetry) telemetry.hazardousFails++;
        }
      }
    }

    // Fast exact per-attack resolution (binomial expectation-matched sampling for huge hordes)
    let totalAttacks = 0;
    if (gunCount <= 40 || !aSpec.isFixed) {
      for (let g = 0; g < Math.min(gunCount, 60); g++) {
        totalAttacks += Math.max(0, aSpec.sample(rng) + rfBonus + blastBonus + cleaveBonus);
      }
      if (gunCount > 60) {
        totalAttacks += Math.round((gunCount - 60) * ev.attacks);
      }
    } else {
      totalAttacks = Math.round(gunCount * ev.attacks);
    }

    if (totalAttacks <= 0) continue;

    let normalWounds = 0;
    let devWounds = 0;
    let lethalCount = 0;
    let sustCount = 0;

    if (totalAttacks <= 80) {
      for (let a = 0; a < totalAttacks; a++) {
        let hits = 0;
        let autoWound = false;
        if (w.torrent) {
          hits = 1;
        } else {
          const hitReq = clamp(ev.effectiveSkill - ev.hitRollMod, 2, 6);
          let r = 1 + Math.floor(rng() * 6);
          if (r < hitReq && (ev.rerollHit === "all" || (ev.rerollHit === "ones" && r === 1))) {
            r = 1 + Math.floor(rng() * 6);
          }
          if (r >= hitReq) {
            if (r === 6) {
              if (ev.sustMean > 0) {
                const extra = Math.round(parseDiceSpec(activeSustainedValue(w, defenderUnit) || 1).sample(rng));
                hits += extra;
                sustCount += extra;
              }
              if (ev.useLethal) autoWound = true;
              else hits += 1;
            } else {
              hits += 1;
            }
          }
        }
        if (autoWound) {
          normalWounds++;
          lethalCount++;
        }
        for (let h = 0; h < hits; h++) {
          let wr = 1 + Math.floor(rng() * 6);
          if (wr < ev.effW && w.twinLinked) wr = 1 + Math.floor(rng() * 6);
          else if (wr < ev.effW && attackerUnit?.traits?.rerollWound) {
            const scope = attackerUnit.traits.rerollWoundScope;
            if (scope === "all" || scope === ctx.phase) {
              if (attackerUnit.traits.rerollWound === "all" || wr === 1) {
                wr = 1 + Math.floor(rng() * 6);
              }
            }
          }
          if (wr >= ev.effW) {
            if (ev.hasDevWounds && wr >= ev.critW) devWounds++;
            else normalWounds++;
          }
        }
      }
    } else {
      // High-volume fast sampling with variance around expected value
      const normWMean =
        totalAttacks * (ev.useLethal ? ev.pCritHit : 0) +
        totalAttacks * (ev.pNormHit + ev.pCritHit * ev.sustMean + (ev.useLethal ? 0 : ev.pCritHit)) * (ev.hasDevWounds ? ev.pWoundNorm : ev.pWoundNorm + ev.pWoundCrit);
      const devWMean = ev.hasDevWounds
        ? totalAttacks * (ev.pNormHit + ev.pCritHit * ev.sustMean + (ev.useLethal ? 0 : ev.pCritHit)) * ev.pWoundCrit
        : 0;
      normalWounds = Math.max(0, Math.round(normWMean + (rng() - 0.5) * Math.sqrt(Math.max(1, normWMean)) * 1.4));
      devWounds = devWMean > 0 ? Math.max(0, Math.round(devWMean + (rng() - 0.5) * Math.sqrt(Math.max(1, devWMean)) * 1.4)) : 0;
      if (atkTel) {
        lethalCount = ev.useLethal ? Math.round(totalAttacks * ev.pCritHit) : 0;
        sustCount = Math.round(totalAttacks * ev.pCritHit * ev.sustMean);
      }
    }

    // Roll saves on normal wounds immediately; queue successful normal wounds & dev wounds separately
    let failedSaves = 0;
    if (normalWounds <= 80) {
      for (let i = 0; i < normalWounds; i++) {
        if (ev.saveReq > 6) failedSaves++;
        else {
          const sr = 1 + Math.floor(rng() * 6);
          if (sr < ev.saveReq) failedSaves++;
        }
      }
    } else {
      const m = normalWounds * ev.pFailSave;
      failedSaves = clamp(Math.round(m + (rng() - 0.5) * Math.sqrt(Math.max(1, m)) * 1.4), 0, normalWounds);
    }

    if (atkTel) {
      atkTel.lethalWounds += lethalCount;
      atkTel.sustainedHits += sustCount;
      atkTel.devWounds += devWounds;
      if (ev.invBlocked) atkTel.invulnsBypassed += normalWounds;
    }
    if (defTel) {
      const saved = normalWounds - failedSaves;
      if (saved > 0) {
        const soaked = saved * ev.effNormDmg;
        if (ev.usedInvuln) defTel.invulnSoaked += soaked;
        else defTel.armorSoaked += soaked;
      }
    }

    if (failedSaves > 0) {
      normalDamageHits.push({ count: failedSaves, dSpec, dmgMod: ev.dmgMod, meltaBonus: ev.meltaBonus });
    }
    if (devWounds > 0) {
      devWoundHits.push({ count: devWounds, dSpec, dmgMod: ev.dmgMod, meltaBonus: ev.meltaBonus });
    }
  }

  const track = (res) => {
    if (atkTel) {
      atkTel.rawDmgDealt += res.rawPostFnp;
      atkTel.effectiveDmgDealt += res.effective;
      atkTel.overkillWasted += Math.max(0, res.rawPostFnp - res.effective);
    }
    if (defTel) defTel.fnpSoaked += res.fnpSoaked;
  };

  // Per Dec 9, 2026 v1.7: apply NORMAL damage FIRST, THEN Devastating Wounds (1-model cap, no spillover)!
  for (const grp of normalDamageHits) {
    for (let i = 0; i < grp.count && defenderPool.models > 0; i++) {
      const dmg = applyDamageV2(grp.dSpec.sample(rng), grp.dmgMod, grp.meltaBonus);
      const res = applyHitsToPool(defenderPool, 1, dmg, false, defenderUnit, rng);
      if (telemetry) telemetry.normalDamage += res.damageDealt;
      track(res);
    }
  }
  for (const grp of devWoundHits) {
    for (let i = 0; i < grp.count && defenderPool.models > 0; i++) {
      const dmg = applyDamageV2(grp.dSpec.sample(rng), grp.dmgMod, grp.meltaBonus);
      const res = applyHitsToPool(defenderPool, 1, dmg, true, defenderUnit, rng);
      if (telemetry) {
        telemetry.devWoundDamage += res.damageDealt;
        telemetry.devWoundInstances++;
      }
      track(res);
    }
  }

  // Apply Hazardous self-damage (normal MW spillover + FNP) to the LIVE attacker pool
  if (selfHazardousMw > 0 && attackerLivePool.models > 0) {
    const res = applySpilloverMortalWounds(attackerLivePool, selfHazardousMw, attackerUnit, rng);
    if (telemetry) telemetry.hazardousSelfDamage += res.damageDealt;
  }
}

const resolveVolley = resolveVolleyV2;

export function getPoolTotalWounds(pool, unit) {
  if (pool.models <= 0) return 0;
  return (pool.models - 1) * Math.max(1, Number(unit.wounds || 1)) + pool.topWounds;
}

export function simulateDuelV2(sideA, sideB, options = {}) {
  const unitA = sideA.unit;
  const unitB = sideB.unit;
  const countA = Math.max(1, Number(sideA.count || 1));
  const countB = Math.max(1, Number(sideB.count || 1));
  const engagementId = options.engagement || "clash";
  const mods = options.mods || {};
  const trials = Math.max(50, Math.min(2000, Number(options.trials || 400)));
  const maxTurns = Math.max(1, Math.min(10, Number(options.maxTurns || 5)));
  const rng = mulberry32(options.seed ?? hashString(`${unitA.id}:${countA}:${unitB.id}:${countB}:${engagementId}:${JSON.stringify(mods)}`));

  let winsA = 0;
  let winsB = 0;
  let draws = 0;
  let totalTurns = 0;
  let timeOuts = 0;
  let remFracA = 0;
  let remFracB = 0;

  const telemetry = {
    normalDamage: 0,
    devWoundDamage: 0,
    devWoundInstances: 0,
    hazardousFails: 0,
    hazardousSelfDamage: 0,
    lethalSkippedCount: 0,
    coverApplications: 0,
    stealthBlockedIgnoresCover: 0,
    fightsFirstEdges: 0,
  };

  const maxWoundsA = countA * Math.max(1, Number(unitA.wounds || 1));
  const maxWoundsB = countB * Math.max(1, Number(unitB.wounds || 1));

  for (let t = 0; t < trials; t++) {
    const poolA = { models: countA, topWounds: Math.max(1, Number(unitA.wounds || 1)) };
    const poolB = { models: countB, topWounds: Math.max(1, Number(unitB.wounds || 1)) };
    const usedA = new Set();
    const usedB = new Set();
    let turns = 0;

    for (let turn = 1; turn <= maxTurns && poolA.models > 0 && poolB.models > 0; turn++) {
      turns = turn;
      const isMeleeTurn =
        engagementId === "melee" || (engagementId === "clash" && turn >= 2);
      const isEngaged = isMeleeTurn;
      const distance =
        engagementId === "shootout" ? 24 : engagementId === "melee" ? 1 : turn === 1 ? 18 : 1;
      const isChargeTurn =
        (engagementId === "clash" && turn === 2) || (engagementId === "melee" && turn === 1);

      if (engagementId === "shootout") {
        // Simultaneous pure ranged duel at 24"
        const snapModelsA = poolA.models;
        const snapModelsB = poolB.models;
        resolveVolley(unitA, snapModelsA, poolA, unitB, poolB, { phase: "ranged", distance, isEngaged: false, stationary: true, mods, oneShotUsed: usedA }, rng, telemetry);
        resolveVolley(unitB, snapModelsB, poolB, unitA, poolA, { phase: "ranged", distance, isEngaged: false, stationary: true, mods, oneShotUsed: usedB }, rng, telemetry);
      } else {
        // Clash T1 ranged volley or Clash T2+ engaged Close-Quarters volley (Melee Pit skips ALL ranged weapons!)
        if (engagementId === "clash") {
          const snapModelsA = poolA.models;
          const snapModelsB = poolB.models;
          if (isEngaged) {
            resolveVolley(unitA, snapModelsA, poolA, unitB, poolB, { phase: "ranged", distance: 1, isEngaged: true, stationary: false, mods, oneShotUsed: usedA }, rng, telemetry);
            resolveVolley(unitB, snapModelsB, poolB, unitA, poolA, { phase: "ranged", distance: 1, isEngaged: true, stationary: false, mods, oneShotUsed: usedB }, rng, telemetry);
          } else {
            resolveVolley(unitA, snapModelsA, poolA, unitB, poolB, { phase: "ranged", distance, isEngaged: false, stationary: false, mods, oneShotUsed: usedA }, rng, telemetry);
            resolveVolley(unitB, snapModelsB, poolB, unitA, poolA, { phase: "ranged", distance, isEngaged: false, stationary: false, mods, oneShotUsed: usedB }, rng, telemetry);
          }
        }

        // Melee fight phase with Fights First ordering!
        if (isMeleeTurn && poolA.models > 0 && poolB.models > 0) {
          const ffA = Boolean(unitA?.traits?.fightsFirst);
          const ffB = Boolean(unitB?.traits?.fightsFirst);
          const meleeCtxA = { phase: "melee", distance: 1, isEngaged: true, isChargeTurn, mods, oneShotUsed: usedA };
          const meleeCtxB = { phase: "melee", distance: 1, isEngaged: true, isChargeTurn, mods, oneShotUsed: usedB };

          if (ffA && !ffB) {
            telemetry.fightsFirstEdges++;
            resolveVolley(unitA, poolA.models, poolA, unitB, poolB, meleeCtxA, rng, telemetry);
            if (poolB.models > 0) resolveVolley(unitB, poolB.models, poolB, unitA, poolA, meleeCtxB, rng, telemetry);
          } else if (ffB && !ffA) {
            telemetry.fightsFirstEdges++;
            resolveVolley(unitB, poolB.models, poolB, unitA, poolA, meleeCtxB, rng, telemetry);
            if (poolA.models > 0) resolveVolley(unitA, poolA.models, poolA, unitB, poolB, meleeCtxA, rng, telemetry);
          } else {
            const snapModelsA = poolA.models;
            const snapModelsB = poolB.models;
            resolveVolley(unitA, snapModelsA, poolA, unitB, poolB, meleeCtxA, rng, telemetry);
            resolveVolley(unitB, snapModelsB, poolB, unitA, poolA, meleeCtxB, rng, telemetry);
          }
        }
      }
    }

    totalTurns += turns;
    const remA = getPoolTotalWounds(poolA, unitA) / maxWoundsA;
    const remB = getPoolTotalWounds(poolB, unitB) / maxWoundsB;
    remFracA += remA;
    remFracB += remB;

    if (poolA.models > 0 && poolB.models <= 0) winsA++;
    else if (poolB.models > 0 && poolA.models <= 0) winsB++;
    else {
      timeOuts++;
      if (Math.abs(remA - remB) < 0.001) draws++;
      else if (remA > remB) winsA++;
      else winsB++;
    }
  }

  const winRateA = winsA / trials;
  const winRateB = winsB / trials;
  return {
    trials,
    engagement: engagementId,
    winsA,
    winsB,
    draws,
    winRateA,
    winRateB,
    drawRate: draws / trials,
    avgTurns: totalTurns / trials,
    timeOutRate: timeOuts / trials,
    avgRemainingA: remFracA / trials,
    avgRemainingB: remFracB / trials,
    winner: winRateA > winRateB ? "A" : winRateB > winRateA ? "B" : "DRAW",
    telemetry: {
      normalDmgPerDuel: telemetry.normalDamage / trials,
      devDmgPerDuel: telemetry.devWoundDamage / trials,
      devInstancesPerDuel: telemetry.devWoundInstances / trials,
      hazardousFailsPerDuel: telemetry.hazardousFails / trials,
      hazardousSelfDmgPerDuel: telemetry.hazardousSelfDamage / trials,
      lethalSkippedCount: telemetry.lethalSkippedCount,
      coverApplications: telemetry.coverApplications,
      stealthBlockedIgnoresCover: telemetry.stealthBlockedIgnoresCover,
      fightsFirstEdges: telemetry.fightsFirstEdges,
    },
  };
}
