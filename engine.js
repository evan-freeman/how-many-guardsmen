// Exact 40k weapon evaluator, Monte Carlo head-to-head duel simulator, economy calculator,
// and seeded 5-stage escalating Daily Dungeon / Endless Arena generator.
import { UNITS, BOSS_IDS, DUNGEON_STAGES, ENGAGEMENTS, TWISTS, PAINT_PACES, RANKS, DAY_ONE_STR } from "./data.js";

const GRAMS_PER_DIE = 4.2;
const ML_PER_DIE_LOOSE = 6.3;
const FIVE_GAL_ML = 18927;
const DICE_PER_BUCKET = Math.floor(FIVE_GAL_ML / ML_PER_DIE_LOOSE);
const INFANTRY_PER_NULN_POT = 45;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function getUnitById(id) {
  return UNITS.find((u) => u.id === id) || UNITS[0];
}

export function defaultMods() {
  return {
    rf: false,
    takeAim: false,
    lethal: false,
    sustained: false,
    rerollHit: "none", // "none" | "ones" | "all"
    twinLinked: false,
    devWounds: false,
    cover: false,
    hitPenalty: 0, // e.g., 1 for Big Guns Never Tire
    noInvuln: false,
    grantInvuln: 0,
    woundBonus: 0,
  };
}

// =========================================================================
// SEEDED PRNG
// =========================================================================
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

export function getTodayDateStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function dayNumberFromDate(dateStr) {
  const start = Date.parse(DAY_ONE_STR + "T00:00:00Z");
  const cur = Date.parse(dateStr + "T00:00:00Z");
  const diffDays = Math.round((cur - start) / 86400000);
  return Math.max(1, diffDays + 1);
}

// =========================================================================
// DICE PARSER & SAMPLERS
// =========================================================================
const diceCache = new Map();

export function parseDiceSpec(spec) {
  const key = String(spec).trim().toUpperCase();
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
    const n = Math.max(0, Number(key) || 1);
    bonus = n;
  }

  const isFixed = count === 0;
  const mean = isFixed ? bonus : count * ((sides + 1) / 2) + bonus;
  const variance = isFixed ? 0 : count * ((sides * sides - 1) / 12);

  // Build exact discrete distribution [[val, prob], ...]
  let distPairs;
  if (isFixed) {
    distPairs = [[Math.max(0, Math.round(bonus)), 1]];
  } else {
    let probs = new Map([[0, 1]]);
    for (let i = 0; i < count; i++) {
      const next = new Map();
      const inv = 1 / sides;
      for (const [sum, p] of probs) {
        for (let f = 1; f <= sides; f++) {
          const k = sum + f;
          next.set(k, (next.get(k) || 0) + p * inv);
        }
      }
      probs = next;
    }
    distPairs = Array.from(probs.entries())
      .map(([v, p]) => [v + bonus, p])
      .sort((a, b) => a[0] - b[0]);
  }

  const sample = (rng) => {
    if (isFixed) return bonus;
    let s = bonus;
    for (let i = 0; i < count; i++) s += 1 + Math.floor(rng() * sides);
    return s;
  };

  const parsed = { key, count, sides, bonus, isFixed, mean, variance, distPairs, sample };
  diceCache.set(key, parsed);
  return parsed;
}

function baseWoundReq(s, t) {
  if (s >= 2 * t) return 2;
  if (s > t) return 3;
  if (s === t) return 4;
  if (s * 2 <= t) return 6;
  return 5;
}

export function modifyDamage(d, dmgMod) {
  if (dmgMod === "minus1") return Math.max(1, d - 1);
  if (dmgMod === "halve") return Math.ceil(d / 2);
  return d;
}

function binomialPMF(n, p) {
  const out = new Float64Array(n + 1);
  out[0] = 1;
  for (let i = 0; i < n; i++) {
    for (let k = i + 1; k >= 1; k--) {
      out[k] = out[k] * (1 - p) + out[k - 1] * p;
    }
    out[0] *= 1 - p;
  }
  return out;
}

let spareGauss = null;
function sampleNormal(rng) {
  if (spareGauss !== null) {
    const v = spareGauss;
    spareGauss = null;
    return v;
  }
  let u1 = rng();
  if (u1 < 1e-12) u1 = 1e-12;
  const u2 = rng();
  const mag = Math.sqrt(-2.0 * Math.log(u1));
  spareGauss = mag * Math.sin(2.0 * Math.PI * u2);
  return mag * Math.cos(2.0 * Math.PI * u2);
}

function samplePoisson(lambda, rng) {
  if (lambda <= 0) return 0;
  if (lambda < 24) {
    const L = Math.exp(-lambda);
    let k = 0;
    let p = 1;
    do {
      k++;
      p *= rng();
    } while (p > L);
    return k - 1;
  }
  return Math.max(0, Math.round(lambda + Math.sqrt(lambda) * sampleNormal(rng)));
}

export function sampleBinomial(n, p, rng) {
  if (n <= 0 || p <= 0) return 0;
  if (p >= 1) return n;
  if (n <= 10) {
    let k = 0;
    for (let i = 0; i < n; i++) {
      if (rng() < p) k++;
    }
    return k;
  }
  const np = n * p;
  if (np < 12) return Math.min(n, samplePoisson(np, rng));
  const nq = n * (1 - p);
  if (nq < 12) return Math.max(0, n - samplePoisson(nq, rng));
  const std = Math.sqrt(n * p * (1 - p));
  return clamp(Math.round(np + std * sampleNormal(rng)), 0, n);
}

// =========================================================================
// EXACT SINGLE-WEAPON EVALUATOR
// =========================================================================
export function evaluateWeapon(weapon, targetUnit, phase = "ranged", rawMods = {}, targetModelCount = 1) {
  const innate = weapon.innate || [];
  const mods = { ...defaultMods(), ...rawMods };
  const lethal = Boolean(mods.lethal || innate.includes("lethal"));
  const sustained = Boolean(mods.sustained || innate.includes("sustained"));
  const twinLinked = Boolean(mods.twinLinked || innate.includes("twinLinked"));
  const devWounds = Boolean(mods.devWounds || innate.includes("devWounds"));
  const rfActive = phase === "ranged" && weapon.rf > 0 && Boolean(mods.rf);

  const atkParsed = parseDiceSpec(weapon.attacks);
  const blastBonus = phase === "ranged" && weapon.blast
    ? Math.floor(Math.min(Math.max(0, targetModelCount), targetUnit.maxSquadSize || 1) / 5)
    : 0;
  const attacksPerModel = atkParsed.mean + (rfActive ? weapon.rf : 0) + blastBonus;

  // Hit Roll
  let hitReq = 0;
  let pCritHit = 0;
  let pNormHit = 0;
  if (weapon.torrent && phase === "ranged") {
    hitReq = 0;
    pCritHit = 0;
    pNormHit = 1;
  } else {
    const netMod = (mods.takeAim ? 1 : 0) - (mods.hitPenalty || 0);
    hitReq = clamp(weapon.skill - netMod, 2, 6);
    pCritHit = 1 / 6;
    pNormHit = Math.max(0, (6 - hitReq) / 6);
    const pMiss = 1 - pCritHit - pNormHit;
    if (mods.rerollHit === "ones") {
      const f = 7 / 6;
      pCritHit *= f;
      pNormHit *= f;
    } else if (mods.rerollHit === "all") {
      const f = 1 + pMiss;
      pCritHit *= f;
      pNormHit *= f;
    }
  }
  const pAnyHit = Math.min(1, pCritHit + pNormHit);

  // Wound Roll (with Wound Bonus & Anti-Monster/Vehicle support)
  let woundReq = clamp(baseWoundReq(weapon.s, targetUnit.t) - (mods.woundBonus || 0), 2, 6);
  let critWoundReq = 6;
  if (targetUnit.isBig && weapon.antiBig > 0) {
    woundReq = Math.min(woundReq, weapon.antiBig);
    critWoundReq = Math.min(6, weapon.antiBig);
  }
  let pCritWound = (7 - critWoundReq) / 6;
  let pNormWound = Math.max(0, (critWoundReq - woundReq) / 6);
  const pWoundFail = 1 - pCritWound - pNormWound;
  if (twinLinked) {
    const f = 1 + pWoundFail;
    pCritWound *= f;
    pNormWound *= f;
  }
  const pAnyWound = Math.min(1, pCritWound + pNormWound);

  // Save Roll (Cover cannot improve 3+ or better vs AP 0; ranged-only invulns off in melee)
  const coverApplies = phase === "ranged" && Boolean(mods.cover) && !(weapon.ap === 0 && targetUnit.sv <= 3);
  const modSv = targetUnit.sv + weapon.ap - (coverApplies ? 1 : 0);
  const unitInv = (targetUnit.invuln > 0 && !(targetUnit.invulnRangedOnly && phase === "melee")) ? targetUnit.invuln : 0;
  const bestInv = unitInv > 0 && mods.grantInvuln > 0
    ? Math.min(unitInv, mods.grantInvuln)
    : (unitInv || (mods.grantInvuln || 0));
  const invActive = !mods.noInvuln && bestInv > 0;
  const effSv = invActive ? Math.min(modSv, bestInv) : modSv;
  const usedInvuln = invActive && bestInv <= modSv;
  const invBlocked = Boolean(mods.noInvuln && bestInv > 0 && bestInv <= modSv);
  const pFailSave = effSv > 6 ? 1 : (Math.max(2, effSv) - 1) / 6;
  const pPassArmorOrInvSave = effSv > 6 ? 0 : 1 - pFailSave;

  // Damage + dmgMod + FNP PMF
  const dmgParsed = parseDiceSpec(weapon.dmg);
  const pPassFnp = targetUnit.fnp > 0 ? (7 - targetUnit.fnp) / 6 : 0;
  const pFailFnp = 1 - pPassFnp;

  let maxPostDmg = 0;
  let minPostDmg = Infinity;
  let evPreFnpDmgPerUnsaved = 0;
  for (const [d, prob] of dmgParsed.distPairs) {
    const md = modifyDamage(d, targetUnit.dmgMod);
    evPreFnpDmgPerUnsaved += prob * md;
    if (md > maxPostDmg) maxPostDmg = md;
    if (md < minPostDmg) minPostDmg = md;
  }
  if (!Number.isFinite(minPostDmg)) minPostDmg = 1;

  const woundDmgPMF = new Float64Array(maxPostDmg + 1);
  for (const [d, prob] of dmgParsed.distPairs) {
    const md = modifyDamage(d, targetUnit.dmgMod);
    if (pPassFnp > 0) {
      const fnpDist = binomialPMF(md, pFailFnp);
      for (let k = 0; k <= md; k++) woundDmgPMF[k] += prob * fnpDist[k];
    } else {
      woundDmgPMF[md] += prob;
    }
  }

  let evDmgPerUnsaved = 0;
  let evEffDmgPerUnsaved = 0;
  for (let k = 0; k <= maxPostDmg; k++) {
    evDmgPerUnsaved += k * woundDmgPMF[k];
    evEffDmgPerUnsaved += Math.min(targetUnit.wounds, k) * woundDmgPMF[k];
  }

  // Exact per-attack expectations
  const evAutoWounds = lethal ? pCritHit : 0;
  const evExtraHits = sustained ? pCritHit : 0;
  const evWoundRolls = pNormHit + (lethal ? 0 : pCritHit) + evExtraHits;
  const evWoundsTotal = evAutoWounds + evWoundRolls * pAnyWound;
  const evDevWounds = devWounds ? evWoundRolls * pCritWound : 0;
  const evSaveableWounds = evWoundsTotal - evDevWounds;
  const evUnsaved = evDevWounds + evSaveableWounds * pFailSave;

  const evDmgPerAttack = evUnsaved * evDmgPerUnsaved;
  const evEffDmgPerAttack = evUnsaved * evEffDmgPerUnsaved;
  const evDmgPerModel = evDmgPerAttack * attacksPerModel;
  const evEffDmgPerModel = evEffDmgPerAttack * attacksPerModel;
  const evKillsPerModel = evEffDmgPerModel / Math.max(1, targetUnit.wounds);
  const shotsPerWound = evDmgPerAttack > 0 ? 1 / evDmgPerAttack : Infinity;

  return {
    weapon,
    phase,
    atkParsed,
    dmgParsed,
    blastBonus,
    attacksPerModel,
    rfActive,
    lethal,
    sustained,
    twinLinked,
    devWounds,
    coverApplies,
    hitReq,
    woundReq,
    critWoundReq,
    effSv,
    bestInv,
    usedInvuln,
    invBlocked,
    pCritHit,
    pNormHit,
    pAnyHit,
    pCritWound,
    pNormWound,
    pAnyWound,
    pFailSave,
    pPassArmorOrInvSave,
    pPassFnp,
    pFailFnp,
    minPostDmg,
    maxPostDmg,
    woundDmgPMF,
    evPreFnpDmgPerUnsaved,
    evDmgPerUnsaved,
    evEffDmgPerUnsaved,
    evWoundsTotal,
    evDevWounds,
    evUnsaved,
    evDmgPerAttack,
    evEffDmgPerAttack,
    evDmgPerModel,
    evEffDmgPerModel,
    evKillsPerModel,
    shotsPerWound,
  };
}

export function chooseBestMelee(attackerUnit, targetUnit, rawMods = {}) {
  let best = null;
  for (const w of attackerUnit.melee) {
    const ev = evaluateWeapon(w, targetUnit, "melee", rawMods, 1);
    if (!best || ev.evEffDmgPerModel > best.evEffDmgPerModel) {
      best = ev;
    }
  }
  return best;
}

// =========================================================================
// HEAD-TO-HEAD DUEL SIMULATOR (MONTE CARLO)
// =========================================================================
function makeTelemetry() {
  return {
    lethalWounds: 0,
    devWounds: 0,
    sustainedHits: 0,
    blastAttacks: 0,
    rawDmgDealt: 0,
    effectiveDmgDealt: 0,
    overkillWasted: 0,
    invulnsBypassed: 0,
    armorSoaked: 0,
    invulnSoaked: 0,
    fnpSoaked: 0,
  };
}

function applyDamageBatch(unsavedCount, evalW, defState, defUnit, rng, atkTel, defTel) {
  if (unsavedCount <= 0 || defState.aliveModels <= 0) return;

  const hpBefore = hpRemaining(defState, defUnit);

  // Fast O(1) path: guaranteed one-shot kill with no FNP
  if (evalW.minPostDmg >= defUnit.wounds && evalW.pPassFnp === 0) {
    const hitsApplied = Math.min(unsavedCount, defState.aliveModels);
    defState.aliveModels = Math.max(0, defState.aliveModels - unsavedCount);
    defState.woundedHp = defState.aliveModels > 0 ? defUnit.wounds : 0;
    if (atkTel) {
      const hpAfter = hpRemaining(defState, defUnit);
      const effective = hpBefore - hpAfter;
      const rawPostFnp = hitsApplied * (evalW.dmgParsed.isFixed
        ? modifyDamage(evalW.dmgParsed.bonus, defUnit.dmgMod)
        : evalW.evPreFnpDmgPerUnsaved);
      atkTel.rawDmgDealt += rawPostFnp;
      atkTel.effectiveDmgDealt += effective;
      atkTel.overkillWasted += Math.max(0, rawPostFnp - effective);
    }
    return;
  }

  // Fast O(1) path: fixed damage=1 with no FNP (no overkill possible)
  if (evalW.dmgParsed.isFixed && evalW.pPassFnp === 0 && modifyDamage(evalW.dmgParsed.bonus, defUnit.dmgMod) === 1) {
    const remHp = (defState.aliveModels - 1) * defUnit.wounds + defState.woundedHp - unsavedCount;
    if (remHp <= 0) {
      defState.aliveModels = 0;
      defState.woundedHp = 0;
    } else {
      defState.aliveModels = Math.ceil(remHp / defUnit.wounds);
      const mod = remHp % defUnit.wounds;
      defState.woundedHp = mod === 0 ? defUnit.wounds : mod;
    }
    if (atkTel) {
      const hpAfter = hpRemaining(defState, defUnit);
      const effective = hpBefore - hpAfter;
      atkTel.rawDmgDealt += effective;
      atkTel.effectiveDmgDealt += effective;
    }
    return;
  }

  // Fast O(1) path: 1-wound model with fixed damage & FNP
  if (defUnit.wounds === 1) {
    if (evalW.dmgParsed.isFixed) {
      const md = modifyDamage(evalW.dmgParsed.bonus, defUnit.dmgMod);
      const pZero = Math.pow(evalW.pPassFnp, md);
      const pAnyFail = 1 - pZero;
      const kills = sampleBinomial(unsavedCount, pAnyFail, rng);
      const appliedKills = Math.min(defState.aliveModels, kills);
      defState.aliveModels = Math.max(0, defState.aliveModels - kills);
      defState.woundedHp = defState.aliveModels > 0 ? 1 : 0;
      if (atkTel || defTel) {
        const estAllocated = kills > appliedKills
          ? Math.min(unsavedCount, Math.max(appliedKills, Math.round(unsavedCount * (appliedKills / Math.max(1, kills)))))
          : unsavedCount;
        const rawPreFnp = estAllocated * md;
        const rawPostFnp = appliedKills * (md * evalW.pFailFnp / Math.max(1e-12, pAnyFail));
        const effective = appliedKills;
        if (atkTel) {
          atkTel.rawDmgDealt += rawPostFnp;
          atkTel.effectiveDmgDealt += effective;
          atkTel.overkillWasted += Math.max(0, rawPostFnp - effective);
        }
        if (defTel) {
          defTel.fnpSoaked += Math.max(0, rawPreFnp - rawPostFnp);
        }
      }
      return;
    }
  }

  // General exact overkill allocation (no excess carries across models)
  const dmgParsed = evalW.dmgParsed;
  const dmgMod = defUnit.dmgMod;
  const pFailFnp = evalW.pFailFnp;
  const hasFnp = evalW.pPassFnp > 0;
  const fixedDmg = dmgParsed.isFixed ? modifyDamage(dmgParsed.bonus, dmgMod) : 0;
  const maxW = defUnit.wounds;
  let rawPostFnp = 0;
  let fnpSoaked = 0;

  for (let i = 0; i < unsavedCount; i++) {
    if (defState.aliveModels <= 0) break;
    const preFnp = dmgParsed.isFixed ? fixedDmg : modifyDamage(dmgParsed.sample(rng), dmgMod);
    let d = preFnp;
    if (hasFnp) {
      let post = 0;
      for (let j = 0; j < preFnp; j++) {
        if (rng() < pFailFnp) post++;
      }
      d = post;
      fnpSoaked += preFnp - post;
    }
    rawPostFnp += d;
    if (d <= 0) continue;
    defState.woundedHp -= d;
    if (defState.woundedHp <= 0) {
      defState.aliveModels -= 1;
      defState.woundedHp = defState.aliveModels > 0 ? maxW : 0;
    }
  }
  if (atkTel || defTel) {
    const hpAfter = hpRemaining(defState, defUnit);
    const effective = hpBefore - hpAfter;
    if (atkTel) {
      atkTel.rawDmgDealt += rawPostFnp;
      atkTel.effectiveDmgDealt += effective;
      atkTel.overkillWasted += Math.max(0, rawPostFnp - effective);
    }
    if (defTel && fnpSoaked > 0) {
      defTel.fnpSoaked += fnpSoaked;
    }
  }
}

function sampleWeaponAttacks(evalW, firingModels, defState, defUnit, rng) {
  if (firingModels <= 0) return { total: 0, blastTotal: 0 };
  const blastPerModel = evalW.phase === "ranged" && evalW.weapon.blast
    ? Math.floor(Math.min(defState.aliveModels, defUnit.maxSquadSize || 1) / 5)
    : 0;
  const bonusPerModel = (evalW.rfActive ? evalW.weapon.rf : 0) + blastPerModel;
  const ap = evalW.atkParsed;
  let total = firingModels * bonusPerModel;
  if (ap.isFixed) {
    total += firingModels * ap.bonus;
  } else if (firingModels <= 8) {
    for (let i = 0; i < firingModels; i++) total += ap.sample(rng);
  } else {
    const mean = firingModels * ap.mean;
    const std = Math.sqrt(firingModels * ap.variance);
    total += Math.max(firingModels * (ap.count + ap.bonus), Math.round(mean + std * sampleNormal(rng)));
  }
  return { total: Math.max(0, total), blastTotal: firingModels * blastPerModel };
}

function fireWeaponEval(evalW, firingModels, defState, defUnit, rng, atkTel, defTel) {
  if (firingModels <= 0 || defState.aliveModels <= 0) return;
  const { total: totalAttacks, blastTotal } = sampleWeaponAttacks(evalW, firingModels, defState, defUnit, rng);
  if (totalAttacks <= 0) return;
  if (atkTel && blastTotal > 0) atkTel.blastAttacks += blastTotal;

  let nCritHit = 0;
  let nNormHit = 0;
  if (evalW.hitReq === 0) {
    nNormHit = totalAttacks;
  } else {
    nCritHit = sampleBinomial(totalAttacks, evalW.pCritHit, rng);
    const rem = totalAttacks - nCritHit;
    if (rem > 0) {
      const pNormCond = clamp(evalW.pNormHit / Math.max(1e-12, 1 - evalW.pCritHit), 0, 1);
      nNormHit = sampleBinomial(rem, pNormCond, rng);
    }
  }

  const nAutoWounds = evalW.lethal ? nCritHit : 0;
  const nExtraHits = evalW.sustained ? nCritHit : 0;
  const nWoundRolls = nNormHit + (evalW.lethal ? 0 : nCritHit) + nExtraHits;

  let nCritWound = 0;
  let nNormWound = 0;
  if (nWoundRolls > 0) {
    nCritWound = sampleBinomial(nWoundRolls, evalW.pCritWound, rng);
    const remW = nWoundRolls - nCritWound;
    if (remW > 0) {
      const pNormWCond = clamp(evalW.pNormWound / Math.max(1e-12, 1 - evalW.pCritWound), 0, 1);
      nNormWound = sampleBinomial(remW, pNormWCond, rng);
    }
  }

  const nDev = evalW.devWounds ? nCritWound : 0;
  const nSaveable = nAutoWounds + nNormWound + (evalW.devWounds ? 0 : nCritWound);
  const nUnsavedNormal = nSaveable > 0 ? sampleBinomial(nSaveable, evalW.pFailSave, rng) : 0;
  const totalUnsaved = nDev + nUnsavedNormal;

  if (atkTel) {
    atkTel.lethalWounds += nAutoWounds;
    atkTel.devWounds += nDev;
    atkTel.sustainedHits += nExtraHits;
    if (evalW.invBlocked) atkTel.invulnsBypassed += nSaveable;
  }
  if (defTel) {
    const savedCount = nSaveable - nUnsavedNormal;
    if (savedCount > 0) {
      const savedWounds = savedCount * evalW.evPreFnpDmgPerUnsaved;
      if (evalW.usedInvuln) defTel.invulnSoaked += savedWounds;
      else defTel.armorSoaked += savedWounds;
    }
  }

  if (totalUnsaved > 0) {
    applyDamageBatch(totalUnsaved, evalW, defState, defUnit, rng, atkTel, defTel);
  }
}

function hpRemaining(state, unit) {
  if (state.aliveModels <= 0) return 0;
  return (state.aliveModels - 1) * unit.wounds + state.woundedHp;
}

function fmtStat(v) {
  if (v >= 100) return String(Math.round(v));
  if (v >= 10) return v.toFixed(1).replace(/\.0$/, "");
  return v.toFixed(1).replace(/\.0$/, "");
}

function clipHeadline(str, maxLen = 78) {
  const s = String(str || "").trim();
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen - 1).trimEnd() + "…";
}

function buildInsights({
  winner,
  loser,
  winUnit,
  loseUnit,
  winStats,
  loseStats,
  totalWWin,
  totalWLose,
  firstTurnDelta,
  avgTurns,
  endedByTime,
  maxTurns,
}) {
  const avgRd = Math.max(1, Math.min(maxTurns, Math.round(avgTurns)));
  const factors = [];

  if (winStats.fnpSoaked >= 1.5 && winStats.fnpSoaked / Math.max(1, totalWWin) >= 0.14) {
    factors.push({
      score: winStats.fnpSoaked / Math.max(1, totalWWin) + 0.35,
      headline: `${winUnit.shortName} shrugged ${fmtStat(winStats.fnpSoaked)} wounds via ${winUnit.fnp}+ FNP`,
      bullet: `Feel No Pain (${winUnit.fnp}+) negated ${fmtStat(winStats.fnpSoaked)} wounds on ${winUnit.shortName}.`,
    });
  }
  if (winStats.invulnSoaked >= 2 && (winStats.invulnSoaked / Math.max(1, totalWWin) >= 0.25 || winStats.invulnSoaked > winStats.armorSoaked)) {
    factors.push({
      score: winStats.invulnSoaked / Math.max(1, totalWWin) + 0.22,
      headline: `${winUnit.shortName} blocked ${fmtStat(winStats.invulnSoaked)} wounds on invuln saves`,
      bullet: `Invulnerable saves soaked ${fmtStat(winStats.invulnSoaked)} wounds for ${winUnit.shortName}.`,
    });
  }
  if (loseStats.overkillWasted >= Math.max(2, loseStats.effectiveDmgDealt * 0.28)) {
    factors.push({
      score: (loseStats.overkillWasted / Math.max(1, loseStats.rawDmgDealt)) + 0.18,
      headline: `${loseUnit.shortName} wasted ${fmtStat(loseStats.overkillWasted)} dmg to overkill`,
      bullet: `Inefficient multi-damage: ${loseUnit.shortName} lost ${fmtStat(loseStats.overkillWasted)} dmg to overkill.`,
    });
  }
  if (winStats.invulnsBypassed >= 1.5) {
    factors.push({
      score: (winStats.invulnsBypassed / Math.max(1, totalWLose)) + 0.32,
      headline: `No invulns! ${winUnit.shortName} cracked ${fmtStat(winStats.invulnsBypassed)} shielded hits`,
      bullet: `Invulnerable saves disabled: ${winUnit.shortName} bypassed shields on ${fmtStat(winStats.invulnsBypassed)} hits.`,
    });
  }
  if (winStats.devWounds >= 1.0 && winStats.devWounds / Math.max(1, totalWLose) >= 0.08) {
    factors.push({
      score: (winStats.devWounds / Math.max(1, totalWLose)) + 0.25,
      headline: `${winUnit.shortName} bypassed saves with ${fmtStat(winStats.devWounds)} Dev Wounds`,
      bullet: `Devastating Wounds pushed ${fmtStat(winStats.devWounds)} save-ignoring wounds through.`,
    });
  }
  if (winStats.lethalWounds >= 1.5 && winStats.lethalWounds / Math.max(1, totalWLose) >= 0.12) {
    factors.push({
      score: (winStats.lethalWounds / Math.max(1, totalWLose)) + 0.16,
      headline: `${winUnit.shortName} auto-wounded ${fmtStat(winStats.lethalWounds)}× via Lethal Hits`,
      bullet: `Lethal Hits skipped Toughness ${loseUnit.t} with ${fmtStat(winStats.lethalWounds)} auto-wounds.`,
    });
  }
  if (winStats.sustainedHits >= 2.0 && winStats.sustainedHits / Math.max(1, totalWLose) >= 0.12) {
    factors.push({
      score: (winStats.sustainedHits / Math.max(1, totalWLose)) + 0.12,
      headline: `${winUnit.shortName} spiked ${fmtStat(winStats.sustainedHits)} bonus Sustained Hits`,
      bullet: `Sustained Hits generated ${fmtStat(winStats.sustainedHits)} extra hits per duel.`,
    });
  }
  if (winStats.blastAttacks >= 2.0) {
    factors.push({
      score: Math.min(0.65, winStats.blastAttacks / Math.max(4, totalWLose) + 0.1),
      headline: `${winUnit.shortName} farmed +${fmtStat(winStats.blastAttacks)} bonus Blast shots`,
      bullet: `Blast weapons added +${fmtStat(winStats.blastAttacks)} extra shots against the horde.`,
    });
  }
  if (winStats.armorSoaked >= 2.0 && winStats.armorSoaked / Math.max(1, totalWWin) >= 0.3) {
    factors.push({
      score: winStats.armorSoaked / Math.max(1, totalWWin) + 0.08,
      headline: `${winUnit.shortName}'s armor tanked ${fmtStat(winStats.armorSoaked)} wounds`,
      bullet: `Standard armor saves absorbed ${fmtStat(winStats.armorSoaked)} incoming wounds.`,
    });
  }
  const absFirst = Math.abs(firstTurnDelta);
  if (absFirst >= 0.14) {
    factors.push({
      score: absFirst + 0.2,
      headline: `Going first swung win odds by +${Math.round(absFirst * 100)}%!`,
      bullet: `Turn-1 alpha-strike swing: going first moved win odds by ${Math.round(absFirst * 100)} pts.`,
    });
  }

  factors.sort((x, y) => y.score - x.score);

  const fallbackHeadline = endedByTime
    ? `Stalemate past Rd ${maxTurns} — ${winUnit.shortName} led % HP`
    : avgTurns <= 1.6
      ? `${winUnit.shortName} alpha-struck out a Rd ${avgRd} wipeout`
      : `${winUnit.shortName} won the attrition grind by Rd ${avgRd}`;

  const headline = clipHeadline(factors.length > 0 ? factors[0].headline : fallbackHeadline, 78);
  const bullets = factors.slice(0, 3).map((f) => f.bullet);
  if (bullets.length < 3) {
    bullets.push(`${winUnit.shortName} dealt ${fmtStat(winStats.effectiveDmgDealt)} effective dmg (${fmtStat(winStats.overkillWasted)} overkill).`);
  }
  if (bullets.length < 3 && loseStats.effectiveDmgDealt > 0) {
    bullets.push(`${loseUnit.shortName} dealt ${fmtStat(loseStats.effectiveDmgDealt)} effective dmg (${fmtStat(loseStats.overkillWasted)} overkill).`);
  }

  return { winner, loser, headline, bullets };
}

export function simulateDuel(sideA, sideB, rules = {}, options = {}) {
  const unitA = sideA.unit;
  const countA = Math.max(1, Math.round(sideA.count));
  const unitB = sideB.unit;
  const countB = Math.max(1, Math.round(sideB.count));

  const engagement = rules.engagement || "clash"; // "clash" | "shootout" | "melee"
  const modsA = { ...defaultMods(), ...(rules.modsA || {}) };
  const modsB = { ...defaultMods(), ...(rules.modsB || {}) };
  const trials = options.trials ?? 1500;
  const maxTurns = options.maxTurns ?? 40;
  const rng = options.rng || mulberry32(options.seed ?? hashString(`${unitA.id}:${countA}:${unitB.id}:${countB}:${engagement}:${JSON.stringify(modsA)}:${JSON.stringify(modsB)}`));
  spareGauss = null;

  const totalWA = countA * unitA.wounds;
  const totalWB = countB * unitB.wounds;

  // Precompute weapon evaluators once per trial set!
  const aRanged = unitA.ranged.map((w) => evaluateWeapon(w, unitB, "ranged", modsA, countB));
  const bRanged = unitB.ranged.map((w) => evaluateWeapon(w, unitA, "ranged", modsB, countA));
  const aMelee = chooseBestMelee(unitA, unitB, modsA);
  const bMelee = chooseBestMelee(unitB, unitA, modsB);
  // Big Guns Never Tire: non-Blast guns firing in melee at -1 BS
  const aBgnt = unitA.isBig
    ? unitA.ranged.filter((w) => !w.blast).map((w) => evaluateWeapon(w, unitB, "ranged", { ...modsA, hitPenalty: (modsA.hitPenalty || 0) + 1 }, countB))
    : [];
  const bBgnt = unitB.isBig
    ? unitB.ranged.filter((w) => !w.blast).map((w) => evaluateWeapon(w, unitA, "ranged", { ...modsB, hitPenalty: (modsB.hitPenalty || 0) + 1 }, countA))
    : [];

  let winsA = 0;
  let winsB = 0;
  let winsAKo = 0;
  let winsATime = 0;
  let winsBKo = 0;
  let winsBTime = 0;
  let draws = 0;
  let winsAFirst = 0;
  let trialsAFirst = 0;
  let winsASecond = 0;
  let trialsASecond = 0;
  let sumTurns = 0;
  let sumSurvA = 0;
  let sumSurvB = 0;
  let sumSurvWinnerA = 0;
  let sumSurvWinnerB = 0;

  const telA = makeTelemetry();
  const telB = makeTelemetry();

  const winTurnHistA = new Int32Array(maxTurns + 1);
  const winTurnHistB = new Int32Array(maxTurns + 1);
  const hpSumByTurnA = new Float64Array(maxTurns + 1);
  const hpSumByTurnB = new Float64Array(maxTurns + 1);
  const mdlSumByTurnA = new Float64Array(maxTurns + 1);
  const mdlSumByTurnB = new Float64Array(maxTurns + 1);
  const winAKoHpSumA = new Float64Array(maxTurns + 1);
  const winAKoHpSumB = new Float64Array(maxTurns + 1);
  const winATimeHpSumA = new Float64Array(maxTurns + 1);
  const winATimeHpSumB = new Float64Array(maxTurns + 1);
  const winBKoHpSumA = new Float64Array(maxTurns + 1);
  const winBKoHpSumB = new Float64Array(maxTurns + 1);
  const winBTimeHpSumA = new Float64Array(maxTurns + 1);
  const winBTimeHpSumB = new Float64Array(maxTurns + 1);
  const winAKoMdlSumA = new Float64Array(maxTurns + 1);
  const winAKoMdlSumB = new Float64Array(maxTurns + 1);
  const winATimeMdlSumA = new Float64Array(maxTurns + 1);
  const winATimeMdlSumB = new Float64Array(maxTurns + 1);
  const winBKoMdlSumA = new Float64Array(maxTurns + 1);
  const winBKoMdlSumB = new Float64Array(maxTurns + 1);
  const winBTimeMdlSumA = new Float64Array(maxTurns + 1);
  const winBTimeMdlSumB = new Float64Array(maxTurns + 1);
  const trialHpA = new Float64Array(maxTurns + 1);
  const trialHpB = new Float64Array(maxTurns + 1);
  const trialMdlA = new Float64Array(maxTurns + 1);
  const trialMdlB = new Float64Array(maxTurns + 1);

  const actSide = (isA, turn, atkState, defState) => {
    const defUnit = isA ? unitB : unitA;
    const rangedList = isA ? aRanged : bRanged;
    const bgntList = isA ? aBgnt : bBgnt;
    const meleeEval = isA ? aMelee : bMelee;
    const atkTel = isA ? telA : telB;
    const defTel = isA ? telB : telA;
    const firing = atkState.aliveModels;
    if (firing <= 0 || defState.aliveModels <= 0) return;

    if (engagement === "shootout") {
      for (const ew of rangedList) fireWeaponEval(ew, firing, defState, defUnit, rng, atkTel, defTel);
    } else if (engagement === "melee") {
      fireWeaponEval(meleeEval, firing, defState, defUnit, rng, atkTel, defTel);
    } else {
      // Full battle ("clash"): Turn 1 ranged volley, Turn 2+ melee (+ BGNT for monsters/vehicles)
      if (turn === 1) {
        for (const ew of rangedList) fireWeaponEval(ew, firing, defState, defUnit, rng, atkTel, defTel);
      } else {
        for (const ew of bgntList) fireWeaponEval(ew, firing, defState, defUnit, rng, atkTel, defTel);
        fireWeaponEval(meleeEval, firing, defState, defUnit, rng, atkTel, defTel);
      }
    }
  };

  for (let t = 0; t < trials; t++) {
    const aFirst = (t & 1) === 0;
    const stA = { aliveModels: countA, woundedHp: unitA.wounds };
    const stB = { aliveModels: countB, woundedHp: unitB.wounds };

    hpSumByTurnA[0] += totalWA;
    hpSumByTurnB[0] += totalWB;
    mdlSumByTurnA[0] += countA;
    mdlSumByTurnB[0] += countB;
    trialHpA[0] = totalWA;
    trialHpB[0] = totalWB;
    trialMdlA[0] = countA;
    trialMdlB[0] = countB;

    let endedTurn = maxTurns;
    for (let turn = 1; turn <= maxTurns; turn++) {
      if (aFirst) {
        actSide(true, turn, stA, stB);
        if (stB.aliveModels > 0) actSide(false, turn, stB, stA);
      } else {
        actSide(false, turn, stB, stA);
        if (stA.aliveModels > 0) actSide(true, turn, stA, stB);
      }

      const remA = hpRemaining(stA, unitA);
      const remB = hpRemaining(stB, unitB);
      hpSumByTurnA[turn] += remA;
      hpSumByTurnB[turn] += remB;
      mdlSumByTurnA[turn] += stA.aliveModels;
      mdlSumByTurnB[turn] += stB.aliveModels;
      trialHpA[turn] = remA;
      trialHpB[turn] = remB;
      trialMdlA[turn] = stA.aliveModels;
      trialMdlB[turn] = stB.aliveModels;

      if (stA.aliveModels <= 0 || stB.aliveModels <= 0) {
        endedTurn = turn;
        for (let ft = turn + 1; ft <= maxTurns; ft++) {
          hpSumByTurnA[ft] += remA;
          hpSumByTurnB[ft] += remB;
          mdlSumByTurnA[ft] += stA.aliveModels;
          mdlSumByTurnB[ft] += stB.aliveModels;
          trialHpA[ft] = remA;
          trialHpB[ft] = remB;
          trialMdlA[ft] = stA.aliveModels;
          trialMdlB[ft] = stB.aliveModels;
        }
        break;
      }
    }

    sumTurns += endedTurn;
    sumSurvA += stA.aliveModels;
    sumSurvB += stB.aliveModels;

    if (aFirst) trialsAFirst++;
    else trialsASecond++;

    let trialWin = 0; // 1 = A, 2 = B
    let trialEndedByTime = false;
    if (stA.aliveModels > 0 && stB.aliveModels <= 0) {
      trialWin = 1;
      trialEndedByTime = false;
      winsA++;
      winsAKo++;
      sumSurvWinnerA += stA.aliveModels;
      winTurnHistA[endedTurn]++;
      if (aFirst) winsAFirst++;
      else winsASecond++;
    } else if (stB.aliveModels > 0 && stA.aliveModels <= 0) {
      trialWin = 2;
      trialEndedByTime = false;
      winsB++;
      winsBKo++;
      sumSurvWinnerB += stB.aliveModels;
      winTurnHistB[endedTurn]++;
    } else {
      // Emergency Cage Match stalemate tiebreak by % remaining wounds
      const fA = hpRemaining(stA, unitA) / totalWA;
      const fB = hpRemaining(stB, unitB) / totalWB;
      if (fA > fB + 1e-6) {
        trialWin = 1;
        trialEndedByTime = true;
        winsA++;
        winsATime++;
        sumSurvWinnerA += stA.aliveModels;
        winTurnHistA[endedTurn]++;
        if (aFirst) winsAFirst++;
        else winsASecond++;
      } else if (fB > fA + 1e-6) {
        trialWin = 2;
        trialEndedByTime = true;
        winsB++;
        winsBTime++;
        sumSurvWinnerB += stB.aliveModels;
        winTurnHistB[endedTurn]++;
      } else {
        draws++;
      }
    }

    if (trialWin === 1) {
      const sA = trialEndedByTime ? winATimeHpSumA : winAKoHpSumA;
      const sB = trialEndedByTime ? winATimeHpSumB : winAKoHpSumB;
      const mA = trialEndedByTime ? winATimeMdlSumA : winAKoMdlSumA;
      const mB = trialEndedByTime ? winATimeMdlSumB : winAKoMdlSumB;
      for (let ft = 0; ft <= maxTurns; ft++) {
        sA[ft] += trialHpA[ft];
        sB[ft] += trialHpB[ft];
        mA[ft] += trialMdlA[ft];
        mB[ft] += trialMdlB[ft];
      }
    } else if (trialWin === 2) {
      const sA = trialEndedByTime ? winBTimeHpSumA : winBKoHpSumA;
      const sB = trialEndedByTime ? winBTimeHpSumB : winBKoHpSumB;
      const mA = trialEndedByTime ? winBTimeMdlSumA : winBKoMdlSumA;
      const mB = trialEndedByTime ? winBTimeMdlSumB : winBKoMdlSumB;
      for (let ft = 0; ft <= maxTurns; ft++) {
        sA[ft] += trialHpA[ft];
        sB[ft] += trialHpB[ft];
        mA[ft] += trialMdlA[ft];
        mB[ft] += trialMdlB[ft];
      }
    }
  }

  const winRateA = winsA / trials;
  const winRateB = winsB / trials;
  const drawRate = draws / trials;
  const winner = winRateA >= winRateB ? "A" : "B";
  const loser = winner === "A" ? "B" : "A";
  const favoritePct = Math.max(winRateA, winRateB);
  const avgTurns = sumTurns / trials;
  const avgSurvivorsA = sumSurvA / trials;
  const avgSurvivorsB = sumSurvB / trials;
  const avgSurvivorsWinner = winner === "A"
    ? (winsA > 0 ? sumSurvWinnerA / winsA : 0)
    : (winsB > 0 ? sumSurvWinnerB / winsB : 0);

  const winCount = winner === "A" ? winsA : winsB;
  const winnerKoWins = winner === "A" ? winsAKo : winsBKo;
  const winnerTimeWins = winner === "A" ? winsATime : winsBTime;
  const endedByTime = winnerTimeWins > winnerKoWins;
  const decisionRate = (winsATime + winsBTime + draws) / trials;
  const winnerDecisionRate = winCount > 0 ? winnerTimeWins / winCount : 0;

  // Tighten timelineLen so we don't emit empty trailing flat turns in Cage Match.
  // Use endedShare or un-ended trials (> 4% still fighting) rather than carried-forward
  // overall HP averages (which stay > 2% for both sides forever in close matchups).
  let lastActiveTurn = 1;
  let cumEnded = 0;
  for (let turn = 1; turn <= maxTurns; turn++) {
    const endedNow = winTurnHistA[turn] + winTurnHistB[turn];
    const endedShare = endedNow / trials;
    const stillActiveBefore = (trials - cumEnded) / trials;
    cumEnded += endedNow;
    if (endedShare >= 0.015 || stillActiveBefore > 0.04) {
      lastActiveTurn = turn;
    }
  }
  const timelineLen = endedByTime
    ? maxTurns
    : Math.min(maxTurns, Math.max(2, lastActiveTurn + 1, Math.ceil(avgTurns)));

  const turnTimeline = [];
  for (let turn = 0; turn <= timelineLen; turn++) {
    turnTimeline.push({
      turn,
      pctA: hpSumByTurnA[turn] / (trials * totalWA),
      pctB: hpSumByTurnB[turn] / (trials * totalWB),
      modelsA: mdlSumByTurnA[turn] / trials,
      modelsB: mdlSumByTurnB[turn] / trials,
    });
  }

  // Conditional HP & model timeline averaged ONLY across the winner's dominant outcome mode
  // (KO-only vs maxTurns stalemate) so animated combat bars & sprites drain monotonically,
  // KO losers hit exactly 0 W & 0 models, and stalemate losers show surviving % HP.
  const useKoSums = !endedByTime && winnerKoWins > 0;
  const useTimeSums = endedByTime && winnerTimeWins > 0;
  const condDenom = useKoSums ? winnerKoWins : (useTimeSums ? winnerTimeWins : 0);
  const wSumA = useKoSums
    ? (winner === "A" ? winAKoHpSumA : winBKoHpSumA)
    : (winner === "A" ? winATimeHpSumA : winBTimeHpSumA);
  const wSumB = useKoSums
    ? (winner === "A" ? winAKoHpSumB : winBKoHpSumB)
    : (winner === "A" ? winATimeHpSumB : winBTimeHpSumB);
  const wMdlSumA = useKoSums
    ? (winner === "A" ? winAKoMdlSumA : winBKoMdlSumA)
    : (winner === "A" ? winATimeMdlSumA : winBTimeMdlSumA);
  const wMdlSumB = useKoSums
    ? (winner === "A" ? winAKoMdlSumB : winBKoMdlSumB)
    : (winner === "A" ? winATimeMdlSumB : winBTimeMdlSumB);

  const winnerTimeline = [];
  let prevPctA = 1;
  let prevPctB = 1;
  let prevMdlA = countA;
  let prevMdlB = countB;
  if (condDenom > 0) {
    for (let turn = 0; turn <= timelineLen; turn++) {
      const rawA = clamp(wSumA[turn] / (condDenom * totalWA), 0, 1);
      const rawB = clamp(wSumB[turn] / (condDenom * totalWB), 0, 1);
      const rawMA = clamp(wMdlSumA[turn] / condDenom, 0, countA);
      const rawMB = clamp(wMdlSumB[turn] / condDenom, 0, countB);
      prevPctA = turn === 0 ? 1 : Math.min(prevPctA, rawA);
      prevPctB = turn === 0 ? 1 : Math.min(prevPctB, rawB);
      prevMdlA = turn === 0 ? countA : Math.min(prevMdlA, rawMA);
      prevMdlB = turn === 0 ? countB : Math.min(prevMdlB, rawMB);
      winnerTimeline.push({ turn, pctA: prevPctA, pctB: prevPctB, modelsA: prevMdlA, modelsB: prevMdlB });
    }
    if (useKoSums) {
      const lastPt = winnerTimeline[winnerTimeline.length - 1];
      if (winner === "A") {
        lastPt.pctB = 0;
        lastPt.modelsB = 0;
      } else {
        lastPt.pctA = 0;
        lastPt.modelsA = 0;
      }
    }
  } else {
    for (const pt of turnTimeline) {
      prevPctA = pt.turn === 0 ? 1 : Math.min(prevPctA, clamp(pt.pctA, 0, 1));
      prevPctB = pt.turn === 0 ? 1 : Math.min(prevPctB, clamp(pt.pctB, 0, 1));
      prevMdlA = pt.turn === 0 ? countA : Math.min(prevMdlA, clamp(pt.modelsA, 0, countA));
      prevMdlB = pt.turn === 0 ? countB : Math.min(prevMdlB, clamp(pt.modelsB, 0, countB));
      winnerTimeline.push({ turn: pt.turn, pctA: prevPctA, pctB: prevPctB, modelsA: prevMdlA, modelsB: prevMdlB });
    }
  }
  const lastW = winnerTimeline[winnerTimeline.length - 1];
  const avgWinnerHpPct = winner === "A" ? lastW.pctA : lastW.pctB;

  const pickPrimaryEval = (rangedList, meleeEval) => {
    const bestRanged = (rangedList || []).reduce(
      (best, cur) => (!best || (cur.evEffDmgPerModel || 0) > (best.evEffDmgPerModel || 0) ? cur : best),
      null
    );
    if (engagement === "melee") return meleeEval || bestRanged;
    if (engagement === "shootout") return bestRanged || meleeEval;
    if (!bestRanged) return meleeEval;
    if (!meleeEval) return bestRanged;
    return (meleeEval.evEffDmgPerModel || 0) > (bestRanged.evEffDmgPerModel || 0) ? meleeEval : bestRanged;
  };
  const primaryA = pickPrimaryEval(aRanged, aMelee);
  const primaryB = pickPrimaryEval(bRanged, bMelee);

  const avgTel = (tel) => {
    const out = {};
    for (const k of Object.keys(tel)) out[k] = tel[k] / trials;
    return out;
  };
  const statsA = avgTel(telA);
  const statsB = avgTel(telB);
  const winRateAWhenFirst = trialsAFirst > 0 ? winsAFirst / trialsAFirst : 0;
  const winRateAWhenSecond = trialsASecond > 0 ? winsASecond / trialsASecond : 0;
  const firstTurnDelta = winRateAWhenFirst - winRateAWhenSecond;
  const insightMeta = buildInsights({
    winner,
    loser,
    winUnit: winner === "A" ? unitA : unitB,
    loseUnit: winner === "A" ? unitB : unitA,
    winStats: winner === "A" ? statsA : statsB,
    loseStats: winner === "A" ? statsB : statsA,
    totalWWin: winner === "A" ? totalWA : totalWB,
    totalWLose: winner === "A" ? totalWB : totalWA,
    firstTurnDelta,
    avgTurns,
    endedByTime,
    maxTurns,
  });
  const insights = {
    winner: insightMeta.winner,
    loser: insightMeta.loser,
    statsA,
    statsB,
    firstTurnDelta,
    headline: insightMeta.headline,
    bullets: insightMeta.bullets,
  };

  const economy = computeDuelEconomy(sideA, sideB, winner, "tabletop");

  return {
    sideA: { unit: unitA, count: countA },
    sideB: { unit: unitB, count: countB },
    engagement,
    modsA,
    modsB,
    trials,
    maxTurns,
    endedByTime,
    decisionRate,
    winnerDecisionRate,
    totalWA,
    totalWB,
    winRateA,
    winRateB,
    drawRate,
    winRateAWhenFirst,
    winRateAWhenSecond,
    winner,
    favoritePct,
    avgTurns,
    avgSurvivorsA,
    avgSurvivorsB,
    avgSurvivorsWinner,
    avgWinnerHpPct,
    finalPctA: lastW.pctA,
    finalPctB: lastW.pctB,
    turnTimeline,
    winnerTimeline,
    winTurnHistA: Array.from(winTurnHistA.slice(1, timelineLen + 1)).map((c) => c / trials),
    winTurnHistB: Array.from(winTurnHistB.slice(1, timelineLen + 1)).map((c) => c / trials),
    funnels: { a: primaryA, b: primaryB },
    activeWeapons: {
      aRanged,
      bRanged,
      aMelee,
      bMelee,
    },
    insights,
    economy,
  };
}

// =========================================================================
// ECONOMY & PLASTIC COST COMPARISON
// =========================================================================
function sideEconomy(side, paintPace = "tabletop") {
  const { unit, count } = side;
  const pts = Math.round(count * unit.pts);
  const boxes = Math.ceil(count / unit.boxSize);
  const usd = boxes * unit.boxPrice;
  const usdPer100Pts = pts > 0 ? (usd / pts) * 100 : 0;
  const paceHours = (PAINT_PACES[paintPace] || PAINT_PACES.tabletop).hours;
  const paintHours = count * paceHours * unit.paintFactor;
  const nulnPots = Math.max(1, Math.ceil((count * unit.paintFactor) / INFANTRY_PER_NULN_POT));
  const bestAttacks = Math.max(
    unit.ranged.reduce((s, w) => s + parseDiceSpec(w.attacks).mean, 0),
    unit.melee.reduce((m, w) => Math.max(m, parseDiceSpec(w.attacks).mean), 0)
  );
  const dicePerTurn = Math.round(count * bestAttacks);
  const buckets = dicePerTurn / DICE_PER_BUCKET;
  const diceLbs = (dicePerTurn * GRAMS_PER_DIE) / 453.592;
  return { pts, boxes, usd, usdPer100Pts, paintHours, nulnPots, dicePerTurn, buckets, diceLbs };
}

export function computeDuelEconomy(sideA, sideB, winner = "A", paintPace = "tabletop") {
  const a = sideEconomy(sideA, paintPace);
  const b = sideEconomy(sideB, paintPace);
  const usdDiff = Math.abs(a.usd - b.usd);
  const minUsd = Math.max(1, Math.min(a.usd, b.usd));
  const maxUsd = Math.max(a.usd, b.usd);
  const usdRatio = maxUsd / minUsd;
  const cheaperSide = a.usd < b.usd ? "A" : b.usd < a.usd ? "B" : "tie";
  const winnerUsd = winner === "A" ? a.usd : b.usd;
  const loserUsd = winner === "A" ? b.usd : a.usd;
  const winnerUnit = winner === "A" ? sideA.unit : sideB.unit;

  let walletVerdict;
  if (usdDiff < 5) {
    walletVerdict = `Practically identical damage to your wallet (${fmtUSD(a.usd)} vs ${fmtUSD(b.usd)}).`;
  } else if (winnerUsd < loserUsd) {
    const saveRatio = loserUsd / Math.max(1, winnerUsd);
    if (saveRatio >= 3) {
      walletVerdict = `Budget upset! ${winnerUnit.shortName} wins while costing ${saveRatio.toFixed(1)}× LESS plastic (${fmtUSD(usdDiff)} cheaper).`;
    } else {
      walletVerdict = `Smart money: the winner saves you ${fmtUSD(usdDiff)} in unpainted grey plastic.`;
    }
  } else {
    const overRatio = winnerUsd / Math.max(1, loserUsd);
    if (overRatio >= 4) {
      walletVerdict = `Peak pay-to-win plastic: the winner costs ${overRatio.toFixed(1)}× more real-world dollars (${fmtUSD(usdDiff)} extra)!`;
    } else if (usdDiff >= 1000) {
      walletVerdict = `Victory requires ${fmtUSD(usdDiff)} extra plastic — roughly one used hatchback.`;
    } else {
      walletVerdict = `Winning with plastic costs ${fmtUSD(usdDiff)} more (${overRatio.toFixed(1)}× the loser's retail price).`;
    }
  }

  return { a, b, usdDiff, usdRatio, cheaperSide, winnerUsd, loserUsd, walletVerdict };
}

// =========================================================================
// SCORING & RANKS
// =========================================================================
export function scoreDuelPick(pickedSide, duel, bounty = 1000) {
  const correct = pickedSide === duel.winner;
  const favPct = Math.round(duel.favoritePct * 100);
  const winUnit = duel.winner === "A" ? duel.sideA.unit : duel.sideB.unit;
  const maxT = duel.maxTurns || 40;
  const avgRd = Math.max(1, Math.min(maxT, Math.round(duel.avgTurns)));
  const isTime = Boolean(duel.endedByTime);
  const modeSub = isTime
    ? `⏱ RD ${maxT} STALEMATE · ${winUnit.shortName.toUpperCase()} (${favPct}%)`
    : `💀 KO RD ${avgRd} · ${winUnit.shortName.toUpperCase()} (${favPct}%)`;

  if (correct) {
    const isClose = duel.favoritePct <= 0.68;
    return {
      correct: true,
      pickedSide,
      winner: duel.winner,
      points: bounty,
      tier: isClose ? "close_call" : "victory",
      stamp: isClose ? "CLOSE CALL!" : "VICTORY!",
      subtext: modeSub,
      emoji: isClose ? "🔥" : "✅",
    };
  }
  return {
    correct: false,
    pickedSide,
    winner: duel.winner,
    points: 0,
    tier: "wiped",
    stamp: isTime ? "OUTSCORED!" : "WIPED OUT!",
    subtext: modeSub,
    emoji: isTime ? "❌" : "💀",
  };
}

export function getRankForScore(score, maxScore = 5000) {
  const pct = maxScore > 0 ? score / maxScore : 0;
  return RANKS.find((r) => pct >= r.minPct) || RANKS[RANKS.length - 1];
}

// =========================================================================
// MEME CAPTION ASSIGNMENT ("WHO WOULD WIN?" T-CHART FORMAT)
// =========================================================================
export function assignMemeCaptions(sideA, sideB, rng = Math.random) {
  const aIsBig =
    sideA.unit.pts > sideB.unit.pts ||
    (sideA.unit.pts === sideB.unit.pts && sideA.count < sideB.count) ||
    (sideA.unit.pts === sideB.unit.pts && sideA.count === sideB.count && rng() < 0.5);

  const boiText = (s) => `${fmtNum(s.count)} ${s.count === 1 ? s.unit.boiSingular : s.unit.boiPlural}`;
  return {
    a: aIsBig ? sideA.unit.epicTitle : boiText(sideA),
    b: aIsBig ? boiText(sideB) : sideB.unit.epicTitle,
    aStyle: aIsBig ? "epic" : "boi",
    bStyle: aIsBig ? "boi" : "epic",
  };
}

// =========================================================================
// SCENARIO CLASSIFICATION (DUEL / RAID / HORDE) & TERSE COMIC HOOKS
// =========================================================================
const LORE_RIVALRIES = {
  "guilliman::mortarion": { prefix: "Family Reunion on Iax:", labels: { guilliman: "Tax Ledger", mortarion: "Plague Scythe" } },
  "angron::lion": { prefix: "Arks of Omen:", labels: { angron: "Pure Rage", lion: "Dad Shield" } },
  "guilliman::magnus": { prefix: "Luna Rematch:", labels: { guilliman: "All the Paperwork", magnus: "Did Nothing Wrong" } },
  "abaddon::helbrecht": { prefix: "Crusade Clash:", labels: { abaddon: "Topknot Doom", helbrecht: "Eternal Shouting" } },
  "fulgrim::guilliman": { prefix: "Unfinished Business:", labels: { guilliman: "Imperial Tax Code", fulgrim: "Four-Armed Snake" } },
  "angron::ghaz": { prefix: "Zero Inside Voices:", labels: { angron: "Angriest Demon", ghaz: "Biggest Boss" } },
  "abaddon::lion": { prefix: "Old Guard:", labels: { lion: "Forest Primarch", abaddon: "Black Crusade" } },
  "magnus::mortarion": { prefix: "Brother Brawl:", labels: { magnus: "Warp Nerd", mortarion: "Plague Moth" } },
  "avatar::bloodthirster": { prefix: "Fire & Brass:", labels: { bloodthirster: "Khorne Axe", avatar: "Molten War-God" } },
  "guilliman::silent_king": { prefix: "Galactic CEOs:", labels: { silent_king: "60M-Year Pharaoh", guilliman: "Excel Primarch" } },
  "custodian::harlequin": { prefix: "Palace Break-In:", labels: { custodian: "Golden Guard", harlequin: "Murder Clowns" } },
  "banshee::lelith": { prefix: "Elf Knife Fight:", labels: { lelith: "Arena Queen", banshee: "Shriek Blades" } },
  "cawl::silent_king": { prefix: "Tech Hoarders:", labels: { cawl: "Toaster Centipede", silent_king: "Space Pharaoh" } },
  "gargant::warlord": { prefix: "Kaiju Stomp:", labels: { warlord: "Walking Cathedral", gargant: "Scrap God" } },
  "chaos_reaver::warlord": { prefix: "Titan Legio:", labels: { warlord: "Loyalist God-Engine", chaos_reaver: "Spiky Doom Church" } },
  "baneblade::castellan": { prefix: "Heavy Metal:", labels: { castellan: "Volcano Knight", baneblade: "11-Barrel Fortress" } },
  "eversor::patriarch": { prefix: "Sewer Ambush:", labels: { eversor: "90 mph Assassin", patriarch: "Four-Armed Cult Dad" } },
  "avatar::swarmlord": { prefix: "Jobber Bowl:", labels: { swarmlord: "Respawning Bug Boss", avatar: "Molten Statue" } },
};

function isSoloUnit(u) {
  return Boolean(
    u &&
    (u.pts >= 65 ||
      u.unique ||
      u.isBig ||
      ["hero", "monster", "primarch", "superheavy", "titan"].includes(u.tier))
  );
}

function isPeerPair(uA, uB) {
  if (!uA || !uB || uA.id === uB.id) return false;
  const hi = Math.max(uA.pts, uB.pts);
  const lo = Math.min(uA.pts, uB.pts);
  return lo > 0 && hi / lo <= 1.3;
}

export function classifyMatchupScenario(sideA, sideB) {
  const cA = Math.max(1, Math.round(sideA.count));
  const cB = Math.max(1, Math.round(sideB.count));
  if (cA === 1 && cB === 1) {
    return {
      key: "duel",
      label: "DUEL",
      icon: "⚔",
      chip: "1v1 DUEL",
      soloSide: null,
      swarmSide: null,
      countMany: 1,
      isLittleHorde: false,
      isArmoredColumn: false,
    };
  }
  if (cA === 1 || cB === 1) {
    const soloSide = cA === 1 ? "A" : "B";
    const swarmSide = cA === 1 ? "B" : "A";
    const n = Math.max(cA, cB);
    const manyUnit = swarmSide === "A" ? sideA.unit : sideB.unit;
    if (n <= 9) {
      return {
        key: "raid",
        label: "RAID",
        icon: "▸",
        chip: `1v${n} RAID`,
        soloSide,
        swarmSide,
        countMany: n,
        isLittleHorde: false,
        isArmoredColumn: false,
      };
    }
    const isLittleHorde = !manyUnit.isBig && (Number(manyUnit.baseMm) || 0) <= 40;
    const chip = n <= 999 ? `1v${n} HORDE` : `1v${fmtNum(n)}`;
    return {
      key: "horde",
      label: "HORDE",
      icon: "≈",
      chip,
      soloSide,
      swarmSide,
      countMany: n,
      isLittleHorde,
      isArmoredColumn: !isLittleHorde,
    };
  }
  return {
    key: "clash",
    label: "CLASH",
    icon: "⚔",
    chip: `${fmtNum(cA)}v${fmtNum(cB)}`,
    soloSide: null,
    swarmSide: null,
    countMany: Math.max(cA, cB),
    isLittleHorde: false,
    isArmoredColumn: false,
  };
}

export function buildMatchupHook(sideA, sideB) {
  const scenario = classifyMatchupScenario(sideA, sideB);
  const cA = Math.max(1, Math.round(sideA.count));
  const cB = Math.max(1, Math.round(sideB.count));
  const uA = sideA.unit;
  const uB = sideB.unit;

  const pairKey = [uA.id, uB.id].sort().join("::");
  const rivalry = LORE_RIVALRIES[pairKey] || null;
  if (rivalry) {
    const labelA = rivalry.labels[uA.id] || uA.hookSingular || uA.shortName;
    const labelB = rivalry.labels[uB.id] || uB.hookSingular || uB.shortName;
    const partA = scenario.key === "duel" ? labelA : `${fmtNum(cA)} ${labelA}`;
    const partB = scenario.key === "duel" ? labelB : `${fmtNum(cB)} ${labelB}`;
    return {
      scenario,
      isGrudge: true,
      prefix: rivalry.prefix,
      partA,
      partB,
      aIsBoi: false,
      bIsBoi: false,
      plainText: `${rivalry.prefix} ${partA} vs. ${partB}`,
    };
  }

  if (
    (uA.id === "sly_marbo" || uB.id === "sly_marbo") &&
    uA.id !== uB.id &&
    (scenario.key === "duel" || scenario.key === "raid" || scenario.key === "horde")
  ) {
    const formatOther = (side, count) => {
      if (scenario.key === "duel") return side.unit.hookSingular || side.unit.shortName;
      return `${fmtNum(count)} ${count === 1 ? (side.unit.hookSingular || side.unit.shortName) : (side.unit.hookPlural || side.unit.plural)}`;
    };
    const partA = uA.id === "sly_marbo" ? "AAAAAAAAAAAAAAAAAA" : formatOther(sideA, cA);
    const partB = uB.id === "sly_marbo" ? "AAAAAAAAAAAAAAAAAA" : formatOther(sideB, cB);
    return {
      scenario,
      isGrudge: true,
      prefix: "JUNGLE HORROR:",
      partA,
      partB,
      aIsBoi: false,
      bIsBoi: false,
      plainText: `JUNGLE HORROR: ${partA} vs. ${partB}`,
    };
  }

  if (scenario.key === "duel") {
    const partA = uA.hookSingular || uA.shortName;
    const partB = uB.hookSingular || uB.shortName;
    return {
      scenario,
      isGrudge: false,
      prefix: "",
      partA,
      partB,
      aIsBoi: false,
      bIsBoi: false,
      plainText: `${partA} vs. ${partB}`,
    };
  }

  const formatSide = (side, count, sideKey) => {
    const isBoi = scenario.key === "horde" && scenario.isLittleHorde && scenario.swarmSide === sideKey;
    if (isBoi) {
      return { text: `${fmtNum(count)} ${side.unit.boiPlural}`, isBoi: true };
    }
    if (count === 1) {
      return { text: `1 ${side.unit.hookSingular || side.unit.shortName}`, isBoi: false };
    }
    return { text: `${fmtNum(count)} ${side.unit.hookPlural || side.unit.plural}`, isBoi: false };
  };

  const fA = formatSide(sideA, cA, "A");
  const fB = formatSide(sideB, cB, "B");
  return {
    scenario,
    isGrudge: false,
    prefix: "",
    partA: fA.text,
    partB: fB.text,
    aIsBoi: fA.isBoi,
    bIsBoi: fB.isBoi,
    plainText: `${fA.text} vs. ${fB.text}`,
  };
}

// =========================================================================
// 5-STAGE ESCALATING DAILY DUNGEON & ENDLESS ARENAS (1v1 / 1vFew / 1vMany)
// =========================================================================
function pickFrom(pool, rng) {
  return pool[Math.floor(rng() * pool.length)];
}

function matchCount(targetPts, unit) {
  if (unit.unique) return 1;
  return Math.max(1, Math.round(targetPts / unit.pts));
}

function filterValidTwists(twistPool, uA, uB) {
  return twistPool.filter((tw) => !(tw.engagement === "shootout" && (uA.ranged.length === 0 || uB.ranged.length === 0)));
}

function buildFinalDuel(stageMeta, unitA, countA, unitB, countB, rules, twist, rng) {
  const swap = rng() < 0.5;
  const sA = swap ? { unit: unitB, count: countB } : { unit: unitA, count: countA };
  const sB = swap ? { unit: unitA, count: countA } : { unit: unitB, count: countB };
  const finalRules = swap
    ? { engagement: rules.engagement, modsA: rules.modsB || rules.mods || {}, modsB: rules.modsA || rules.mods || {} }
    : { engagement: rules.engagement, modsA: rules.modsA || rules.mods || {}, modsB: rules.modsB || rules.mods || {} };

  const duel = simulateDuel(sA, sB, finalRules, {
    trials: 1200,
    seed: hashString(`duel::${stageMeta.id}::${sA.unit.id}:${sA.count}::${sB.unit.id}:${sB.count}::${finalRules.engagement}::${twist?.id || "none"}`),
  });
  const captions = assignMemeCaptions(sA, sB, rng);
  const scenario = classifyMatchupScenario(sA, sB);
  const hook = buildMatchupHook(sA, sB);
  return {
    stage: stageMeta,
    sideA: sA,
    sideB: sB,
    rules: finalRules,
    twist: twist || null,
    duel,
    captions,
    scenario,
    hook,
  };
}

function pickBalancedMatchup(candidates, rng, seedTag, stageId) {
  const shuffled = [...candidates];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  let bestFallback = null;
  let bestDist = Infinity;

  const limit = Math.min(shuffled.length, 14);
  for (let i = 0; i < limit; i++) {
    const c = shuffled[i];
    // Skip pure melee in shootout
    if (c.rules.engagement === "shootout" && (c.uA.ranged.length === 0 || c.uB.ranged.length === 0)) {
      continue;
    }
    const quick = simulateDuel(
      { unit: c.uA, count: c.cA },
      { unit: c.uB, count: c.cB },
      c.rules,
      { trials: 140, seed: hashString(`${seedTag}::s${stageId}::${c.uA.id}:${c.cA}:${c.uB.id}:${c.cB}:${c.rules.engagement}:${c.twist?.id || ""}`) }
    );
    const fav = quick.favoritePct;
    if (fav >= 0.58 && fav <= 0.94) return c;
    if (fav >= 0.55 && fav <= 0.98 && !bestFallback) {
      bestFallback = c;
      bestDist = 0;
    } else if (bestDist > 0) {
      const dist = fav < 0.58 ? 0.58 - fav : fav - 0.94;
      if (dist < bestDist) {
        bestDist = dist;
        bestFallback = c;
      }
    }
  }
  return bestFallback || shuffled[0];
}

function stripDiceSpec(spec) {
  if (!spec || typeof spec !== "object") return spec;
  const { sample, ...plain } = spec;
  return plain;
}

function stripWeaponEval(ev) {
  if (!ev || typeof ev !== "object") return ev;
  return {
    ...ev,
    atkParsed: stripDiceSpec(ev.atkParsed),
    dmgParsed: stripDiceSpec(ev.dmgParsed),
  };
}

export function serializeDuelForTransfer(duel) {
  if (!duel || typeof duel !== "object") return duel;
  return {
    ...duel,
    funnels: duel.funnels
      ? {
          a: stripWeaponEval(duel.funnels.a),
          b: stripWeaponEval(duel.funnels.b),
        }
      : duel.funnels,
    activeWeapons: duel.activeWeapons
      ? {
          aRanged: (duel.activeWeapons.aRanged || []).map(stripWeaponEval),
          bRanged: (duel.activeWeapons.bRanged || []).map(stripWeaponEval),
          aMelee: stripWeaponEval(duel.activeWeapons.aMelee),
          bMelee: stripWeaponEval(duel.activeWeapons.bMelee),
        }
      : duel.activeWeapons,
  };
}

export function serializeMatchupForTransfer(matchup) {
  if (!matchup || typeof matchup !== "object") return matchup;
  return {
    ...matchup,
    duel: matchup.duel ? serializeDuelForTransfer(matchup.duel) : matchup.duel,
  };
}

export function createDailyDungeonGenerator(dateStr = getTodayDateStr()) {
  const seedTag = "tiow-dungeon-v4::" + dateStr;
  const rng = mulberry32(hashString(seedTag));
  const used = new Set();
  const availIds = (pred) => UNITS.filter((u) => pred(u) && !used.has(u.id)).map((u) => u.id);
  const twistPool = Object.values(TWISTS);

  // Pick Floor V Colossal Boss first so it's reserved from earlier floors
  const bossId = pickFrom(BOSS_IDS, rng);
  const boss = getUnitById(bossId);
  used.add(bossId);

  const stagesOut = [];

  const defaultEngFor = (uA, uB, allowShootout = true) => {
    const noRanged = uA.ranged.length === 0 || uB.ranged.length === 0;
    if (noRanged) return rng() < 0.35 ? "melee" : "clash";
    if (allowShootout && rng() < 0.35) return "shootout";
    return "clash";
  };

  const pushPeerDuels = (cands, pool, withTwistMode = "none") => {
    for (let i = 0; i < pool.length; i++) {
      for (let j = i + 1; j < pool.length; j++) {
        const uA = getUnitById(pool[i]);
        const uB = getUnitById(pool[j]);
        if (!isPeerPair(uA, uB)) continue;
        const useTwist =
          withTwistMode === "always" || (withTwistMode === "half" && rng() < 0.5);
        const valid = useTwist ? filterValidTwists(twistPool, uA, uB) : [];
        const twist = valid.length ? pickFrom(valid, rng) : null;
        const eng = twist ? twist.engagement : defaultEngFor(uA, uB, true);
        cands.push({
          uA,
          cA: 1,
          uB,
          cB: 1,
          rules: { engagement: eng, modsA: twist?.mods || {}, modsB: twist?.mods || {} },
          twist,
        });
      }
    }
  };

  const builders = [
    // Stage 1: SKIRMISH (~40–170 PTS) — 1v1 light hero/walker duel (~22%) or 1 vs horde/troop (cB >= 3)
    () => {
      const sMeta = DUNGEON_STAGES[0];
      const wantDuel = rng() < 0.22;
      const cands = [];
      if (wantDuel) {
        const duelPool = availIds((u) => isSoloUnit(u) && u.pts >= 65 && u.pts <= 170 && !BOSS_IDS.includes(u.id));
        pushPeerDuels(cands, duelPool, "none");
      }
      if (!cands.length) {
        const anchors = availIds((u) => u.pts >= 35 && u.pts <= 170 && !BOSS_IDS.includes(u.id));
        const challengers = availIds((u) => !u.unique && (u.tier === "horde" || u.tier === "troop"));
        for (const aId of anchors) {
          const uA = getUnitById(aId);
          for (const bId of challengers) {
            if (bId === aId) continue;
            const uB = getUnitById(bId);
            const cB = matchCount(uA.pts, uB);
            if (cB < 3) continue;
            const eng = defaultEngFor(uA, uB, true);
            cands.push({ uA, cA: 1, uB, cB, rules: { engagement: eng, modsA: {}, modsB: {} }, twist: null });
          }
        }
      }
      const chosen = pickBalancedMatchup(cands, rng, seedTag, 1);
      used.add(chosen.uA.id);
      used.add(chosen.uB.id);
      return buildFinalDuel(sMeta, chosen.uA, chosen.cA, chosen.uB, chosen.cB, chosen.rules, chosen.twist, rng);
    },

    // Stage 2: ELITE TRIAL (~170–315 PTS) — 1v1 peer duel (~25%) or 1 vs 2+ squad/horde
    () => {
      const sMeta = DUNGEON_STAGES[1];
      const wantDuel = rng() < 0.25;
      const soloPool = availIds((u) => isSoloUnit(u) && u.pts >= 170 && u.pts <= 315 && !BOSS_IDS.includes(u.id));
      const cands = [];
      if (wantDuel) {
        pushPeerDuels(cands, soloPool, "none");
      }
      if (!cands.length) {
        const challengers = availIds((u) => !u.unique && !BOSS_IDS.includes(u.id));
        for (const aId of soloPool) {
          const uA = getUnitById(aId);
          for (const bId of challengers) {
            if (bId === aId) continue;
            const uB = getUnitById(bId);
            const cB = matchCount(uA.pts, uB);
            if (cB < 2) continue;
            const eng = defaultEngFor(uA, uB, true);
            cands.push({ uA, cA: 1, uB, cB, rules: { engagement: eng, modsA: {}, modsB: {} }, twist: null });
          }
        }
      }
      const chosen = pickBalancedMatchup(cands, rng, seedTag, 2);
      used.add(chosen.uA.id);
      used.add(chosen.uB.id);
      return buildFinalDuel(sMeta, chosen.uA, chosen.cA, chosen.uB, chosen.cB, chosen.rules, chosen.twist, rng);
    },

    // Stage 3: WARP TWIST (~235–440 PTS) — guaranteed twist from all 12; 1v1 (~25%) or 1 vs 2+
    () => {
      const sMeta = DUNGEON_STAGES[2];
      const wantDuel = rng() < 0.25;
      const soloPool = availIds((u) => isSoloUnit(u) && u.pts >= 235 && u.pts <= 440 && !BOSS_IDS.includes(u.id));
      const cands = [];
      if (wantDuel) {
        pushPeerDuels(cands, soloPool, "always");
      }
      if (!cands.length) {
        const challengers = availIds((u) => !u.unique && !BOSS_IDS.includes(u.id));
        for (const aId of soloPool) {
          const uA = getUnitById(aId);
          for (const bId of challengers) {
            if (bId === aId) continue;
            const uB = getUnitById(bId);
            const cB = matchCount(uA.pts, uB);
            if (cB < 2) continue;
            const valid = filterValidTwists(twistPool, uA, uB);
            if (!valid.length) continue;
            const twist = pickFrom(valid, rng);
            cands.push({
              uA,
              cA: 1,
              uB,
              cB,
              rules: { engagement: twist.engagement, modsA: twist.mods, modsB: twist.mods },
              twist,
            });
          }
        }
      }
      const chosen = pickBalancedMatchup(cands, rng, seedTag, 3);
      used.add(chosen.uA.id);
      used.add(chosen.uB.id);
      return buildFinalDuel(sMeta, chosen.uA, chosen.cA, chosen.uB, chosen.cB, chosen.rules, chosen.twist, rng);
    },

    // Stage 4: SUPER-HEAVY (~400–800 PTS) — superheavy solo anchor; 1v1 (~22%) or 1 vs 2+, ~50% twist
    () => {
      const sMeta = DUNGEON_STAGES[3];
      const wantDuel = rng() < 0.22;
      const anchors = availIds((u) => u.tier === "superheavy" && !BOSS_IDS.includes(u.id));
      const cands = [];
      if (wantDuel) {
        const peerPool = availIds((u) => (u.tier === "superheavy" || (isSoloUnit(u) && u.pts >= 380)) && !BOSS_IDS.includes(u.id));
        for (const aId of anchors) {
          const uA = getUnitById(aId);
          for (const bId of peerPool) {
            if (bId === aId) continue;
            const uB = getUnitById(bId);
            if (!isPeerPair(uA, uB)) continue;
            const valid = rng() < 0.5 ? filterValidTwists(twistPool, uA, uB) : [];
            const twist = valid.length ? pickFrom(valid, rng) : null;
            const eng = twist ? twist.engagement : defaultEngFor(uA, uB, true);
            cands.push({
              uA,
              cA: 1,
              uB,
              cB: 1,
              rules: { engagement: eng, modsA: twist?.mods || {}, modsB: twist?.mods || {} },
              twist,
            });
          }
        }
      }
      if (!cands.length) {
        const challengers = availIds((u) => !u.unique && !BOSS_IDS.includes(u.id));
        for (const aId of anchors) {
          const uA = getUnitById(aId);
          for (const bId of challengers) {
            if (bId === aId) continue;
            const uB = getUnitById(bId);
            const cB = matchCount(uA.pts, uB);
            if (cB < 2) continue;
            const valid = rng() < 0.5 ? filterValidTwists(twistPool, uA, uB) : [];
            const twist = valid.length ? pickFrom(valid, rng) : null;
            const eng = twist ? twist.engagement : defaultEngFor(uA, uB, true);
            cands.push({
              uA,
              cA: 1,
              uB,
              cB,
              rules: { engagement: eng, modsA: twist?.mods || {}, modsB: twist?.mods || {} },
              twist,
            });
          }
        }
      }
      const chosen = pickBalancedMatchup(cands, rng, seedTag, 4);
      used.add(chosen.uA.id);
      used.add(chosen.uB.id);
      return buildFinalDuel(sMeta, chosen.uA, chosen.cA, chosen.uB, chosen.cB, chosen.rules, chosen.twist, rng);
    },

    // Stage 5: COLOSSAL BOSS — rotating BOSS_IDS vs 2+ non-unique forces (or 1v1 peer), optional twist (~35%)
    () => {
      const sMeta = {
        ...DUNGEON_STAGES[4],
        name: boss.shortName.toUpperCase(),
        ptsLabel: `${fmtNum(boss.pts)} PTS`,
      };
      const challengers = availIds((u) => !u.unique && u.id !== bossId && !BOSS_IDS.includes(u.id));
      const cands = [];
      for (const bId of challengers) {
        const uB = getUnitById(bId);
        const cB = matchCount(boss.pts, uB);
        if (cB < 2 && !(cB === 1 && isPeerPair(boss, uB))) continue;
        const twist = rng() < 0.35 ? pickFrom(filterValidTwists(twistPool, boss, uB), rng) : null;
        const eng = twist
          ? twist.engagement
          : pickFrom(uB.ranged.length === 0 ? ["melee", "clash"] : ["clash", "shootout", "melee"], rng);
        cands.push({
          uA: boss,
          cA: 1,
          uB,
          cB,
          rules: { engagement: eng, modsA: twist?.mods || {}, modsB: twist?.mods || {} },
          twist,
        });
      }
      const chosen = pickBalancedMatchup(cands, rng, seedTag, 5);
      return buildFinalDuel(sMeta, chosen.uA, chosen.cA, chosen.uB, chosen.cB, chosen.rules, chosen.twist, rng);
    },
  ];

  const computeStage = (idx) => {
    const target = clamp(Math.floor(idx), 0, builders.length - 1);
    while (stagesOut.length <= target) {
      stagesOut.push(builders[stagesOut.length]());
    }
    return stagesOut[target];
  };

  return {
    dateStr,
    dayNumber: dayNumberFromDate(dateStr),
    bossId,
    stages: stagesOut,
    computeStage,
  };
}

export function generateDailyDungeon(dateStr = getTodayDateStr()) {
  const gen = createDailyDungeonGenerator(dateStr);
  gen.computeStage(4);
  return {
    dateStr: gen.dateStr,
    dayNumber: gen.dayNumber,
    bossId: gen.bossId,
    stages: gen.stages,
  };
}

export function generateEndlessDuel(rng = Math.random, prevKey = "") {
  const twistPool = Object.values(TWISTS);
  const allNonBossSolos = UNITS.filter((u) => isSoloUnit(u) && !BOSS_IDS.includes(u.id));
  const nonUniqueNonBoss = UNITS.filter((u) => !u.unique && !BOSS_IDS.includes(u.id));
  const hordeTroop = nonUniqueNonBoss.filter((u) => u.tier === "horde" || u.tier === "troop");
  const cands = [];
  let bracketLabel = "SKIRMISH";
  let isBoss = false;

  const wantDuel = rng() < 0.22;
  if (wantDuel) {
    bracketLabel = "DUEL";
    const pairs = [];
    for (let i = 0; i < allNonBossSolos.length; i++) {
      for (let j = i + 1; j < allNonBossSolos.length; j++) {
        if (isPeerPair(allNonBossSolos[i], allNonBossSolos[j])) {
          pairs.push([allNonBossSolos[i], allNonBossSolos[j]]);
        }
      }
    }
    for (let tries = 0; tries < 24 && pairs.length; tries++) {
      const [uA, uB] = pickFrom(pairs, rng);
      const pairKey = [uA.id, uB.id].sort().join(":");
      if (pairKey === prevKey && tries < 10) continue;
      const validTwists = filterValidTwists(twistPool, uA, uB);
      const maybeTwist = rng() < 0.4 && validTwists.length ? pickFrom(validTwists, rng) : null;
      const eng = maybeTwist
        ? maybeTwist.engagement
        : (uA.ranged.length === 0 || uB.ranged.length === 0 ? (rng() < 0.35 ? "melee" : "clash") : (rng() < 0.3 ? "shootout" : "clash"));
      cands.push({
        uA,
        cA: 1,
        uB,
        cB: 1,
        rules: { engagement: eng, modsA: maybeTwist?.mods || {}, modsB: maybeTwist?.mods || {} },
        twist: maybeTwist,
      });
    }
  } else {
    const brackets = [
      {
        label: "SKIRMISH",
        anchors: UNITS.filter((u) => u.pts >= 35 && u.pts <= 170 && !BOSS_IDS.includes(u.id)),
        challengers: hordeTroop,
        minCount: 3,
        isBoss: false,
      },
      {
        label: "HERO BRAWL",
        anchors: UNITS.filter((u) => isSoloUnit(u) && u.pts >= 170 && u.pts <= 440 && !BOSS_IDS.includes(u.id)),
        challengers: nonUniqueNonBoss,
        minCount: 2,
        isBoss: false,
      },
      {
        label: "SUPER-HEAVY",
        anchors: UNITS.filter((u) => u.tier === "superheavy" && !BOSS_IDS.includes(u.id)),
        challengers: nonUniqueNonBoss,
        minCount: 2,
        isBoss: false,
      },
      {
        label: "COLOSSAL BOSS",
        anchors: BOSS_IDS.map((id) => getUnitById(id)).filter(Boolean),
        challengers: nonUniqueNonBoss,
        minCount: 2,
        isBoss: true,
      },
    ];
    const bracket = pickFrom(brackets, rng);
    bracketLabel = bracket.label;
    isBoss = bracket.isBoss;

    for (let tries = 0; tries < 40; tries++) {
      const uA = pickFrom(bracket.anchors, rng);
      const uB = pickFrom(bracket.challengers, rng);
      if (!uA || !uB || uA.id === uB.id) continue;
      const pairKey = [uA.id, uB.id].sort().join(":");
      if (pairKey === prevKey && tries < 12) continue;
      const cB = matchCount(uA.pts, uB);
      if (cB < bracket.minCount && !(bracket.isBoss && cB === 1 && isPeerPair(uA, uB))) continue;
      const validTwists = filterValidTwists(twistPool, uA, uB);
      const maybeTwist = rng() < 0.45 && validTwists.length ? pickFrom(validTwists, rng) : null;
      const eng = maybeTwist ? maybeTwist.engagement : (rng() < 0.35 ? "melee" : "clash");
      if (eng === "shootout" && (uA.ranged.length === 0 || uB.ranged.length === 0)) continue;
      cands.push({
        uA,
        cA: 1,
        uB,
        cB,
        rules: { engagement: eng, modsA: maybeTwist?.mods || {}, modsB: maybeTwist?.mods || {} },
        twist: maybeTwist,
      });
      if (cands.length >= 20) break;
    }
  }

  const chosen = pickBalancedMatchup(
    cands.length ? cands : [{ uA: getUnitById("custodian"), cA: 1, uB: getUnitById("cadian"), cB: 8, rules: { engagement: "clash", modsA: {}, modsB: {} }, twist: null }],
    rng,
    `endless::${Math.floor(rng() * 1e9)}`,
    99
  );
  const sMeta = {
    id: 0,
    roman: "∞",
    name: isBoss ? chosen.uA.shortName.toUpperCase() : bracketLabel,
    ptsLabel: `${fmtNum(chosen.cA * chosen.uA.pts)} PTS`,
    bounty: 1,
    icon: isBoss ? "👑" : "⚔️",
    isBoss,
  };
  return buildFinalDuel(sMeta, chosen.uA, chosen.cA, chosen.uB, chosen.cB, chosen.rules, chosen.twist, rng);
}

export function generateDollarDuel(budgetUsd = 150, rng = Math.random, prevKey = "") {
  const budget = Math.max(25, Math.round(budgetUsd));
  let pool = UNITS.filter((u) => u.boxPrice <= budget + 30);
  if (pool.length < 2) {
    pool = [...UNITS].sort((a, b) => a.boxPrice - b.boxPrice).slice(0, 2);
  }
  const boxCount = (u) => Math.max(1, Math.round(budget / u.boxPrice)) * u.boxSize;
  const twistPool = Object.values(TWISTS);
  const cands = [];

  for (let tries = 0; tries < 28; tries++) {
    const uA = pickFrom(pool, rng);
    const others = pool.filter((u) => u.id !== uA.id);
    const uB = pickFrom(others, rng);
    const pairKey = [uA.id, uB.id].sort().join(":");
    if (pairKey === prevKey && tries < 10) continue;

    const cA = boxCount(uA);
    const cB = boxCount(uB);
    const validTwists = filterValidTwists(twistPool, uA, uB);
    const maybeTwist = rng() < 0.35 && validTwists.length ? pickFrom(validTwists, rng) : null;
    const eng = maybeTwist ? maybeTwist.engagement : (rng() < 0.25 ? "melee" : "clash");
    if (eng === "shootout" && (uA.ranged.length === 0 || uB.ranged.length === 0)) continue;
    cands.push({
      uA,
      cA,
      uB,
      cB,
      rules: { engagement: eng, modsA: maybeTwist?.mods || {}, modsB: maybeTwist?.mods || {} },
      twist: maybeTwist,
    });
  }

  const chosen = pickBalancedMatchup(
    cands.length
      ? cands
      : [{ uA: pool[0], cA: boxCount(pool[0]), uB: pool[1], cB: boxCount(pool[1]), rules: { engagement: "clash", modsA: {}, modsB: {} }, twist: null }],
    rng,
    `dollar::${budget}::${Math.floor(rng() * 1e9)}`,
    88
  );
  const sMeta = {
    id: 0,
    roman: "$",
    name: `$${budget} ARENA`,
    ptsLabel: `$${budget} USD`,
    bounty: 1,
    icon: "💵",
    isBoss: false,
    isDollar: true,
  };
  return buildFinalDuel(sMeta, chosen.uA, chosen.cA, chosen.uB, chosen.cB, chosen.rules, chosen.twist, rng);
}

export function generateSliderChallenge(rng = Math.random, prevKey = "") {
  const bigPool = UNITS.filter((u) => u.isBig || u.pts >= 120);
  let chosen = null;

  for (let attempt = 0; attempt < 10; attempt++) {
    const uB = pickFrom(bigPool, rng);
    const swarmPool = UNITS.filter((u) => !u.unique && !u.isBig && u.id !== uB.id && u.pts <= uB.pts / 3);
    if (!swarmPool.length) continue;
    const uA = pickFrom(swarmPool, rng);
    const pairKey = `${uA.id}:${uB.id}`;
    if (pairKey === prevKey && attempt < 6) continue;

    const engRoll = rng();
    const canShoot = uA.ranged.length > 0 && uB.ranged.length > 0;
    const engagement = canShoot
      ? (engRoll < 0.7 ? "clash" : engRoll < 0.85 ? "shootout" : "melee")
      : (engRoll < 0.5 ? "melee" : "clash");
    const rules = { engagement, modsA: {}, modsB: {} };

    const winRateAt = (n) =>
      simulateDuel(
        { unit: uA, count: n },
        { unit: uB, count: 1 },
        rules,
        { trials: 160, maxTurns: 40, seed: hashString(`slider::${uA.id}:${n}:${uB.id}:1:${engagement}`) }
      ).winRateA;

    const wr1 = winRateAt(1);
    if (wr1 >= 0.55) continue;

    let lo = 1;
    let hi = Math.max(8, Math.round((uB.pts / uA.pts) * 1.4));
    while (hi < 4096 && winRateAt(hi) < 0.55) {
      lo = hi;
      hi *= 2;
    }
    if (hi >= 4096 && winRateAt(hi) < 0.45) continue;

    let bestN = hi;
    let bestDiff = Math.abs(winRateAt(hi) - 0.5);
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      const wr = winRateAt(mid);
      const diff = Math.abs(wr - 0.5);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestN = mid;
      }
      if (wr < 0.5) lo = mid + 1;
      else hi = mid;
    }
    for (const edge of [lo, hi]) {
      const wr = winRateAt(edge);
      const diff = Math.abs(wr - 0.5);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestN = edge;
      }
    }

    if ((bestN < 4 || bestN > 2500) && attempt < 8) continue;
    chosen = { uA, uB, engagement, rules, exactCount: Math.max(1, bestN) };
    break;
  }

  if (!chosen) {
    const uA = getUnitById("cadian");
    const uB = getUnitById("leman_russ");
    chosen = { uA, uB, engagement: "clash", rules: { engagement: "clash", modsA: {}, modsB: {} }, exactCount: 30 };
  }

  const exactCount = chosen.exactCount;
  const lowMult = 0.2 + rng() * 0.22;
  const highMult = 1.65 + rng() * 1.15;
  const minCount = Math.max(1, Math.floor(exactCount * lowMult));
  const maxCount = Math.max(minCount + 10, Math.ceil(exactCount * highMult));
  let startCount = Math.round((minCount + maxCount) / 2);
  if (Math.abs(startCount - exactCount) <= 1 && maxCount - minCount > 4) {
    startCount = Math.max(minCount, exactCount - Math.max(2, Math.round((maxCount - minCount) * 0.2)));
  }

  return {
    unitA: chosen.uA,
    unitB: chosen.uB,
    countB: 1,
    engagement: chosen.engagement,
    twist: null,
    exactCount,
    minCount,
    maxCount,
    startCount,
    rules: chosen.rules,
  };
}

export function scoreSliderGuess(guessCount, exactCount, duel) {
  const guess = Math.max(1, Math.round(guessCount));
  const exact = Math.max(1, Math.round(exactCount));
  const pctError = Math.abs(guess - exact) / exact;
  const errPct = Math.round(pctError * 100);
  const unitLabel = duel?.sideA?.unit ? duel.sideA.unit.plural.toUpperCase() : "UNITS";
  const dirText = guess === exact ? "EXACT MATCH" : guess > exact ? `${errPct}% HIGH` : `${errPct}% LOW`;
  const subtext = `50/50 LINE: ${fmtNum(exact)} ${unitLabel} (${dirText})`;

  if (pctError <= 0.05) {
    return { pctError, points: 1000, tier: "bullseye", stamp: "BULLSEYE!", subtext, emoji: "🎯" };
  }
  if (pctError <= 0.12) {
    return { pctError, points: 850, tier: "sharp", stamp: "SHARP READ!", subtext, emoji: "🔥" };
  }
  if (pctError <= 0.22) {
    return { pctError, points: 650, tier: "solid", stamp: "SOLID MATH!", subtext, emoji: "✅" };
  }
  if (pctError <= 0.35) {
    return { pctError, points: 400, tier: "close", stamp: "ROUGHLY RIGHT", subtext, emoji: "🤔" };
  }
  if (pctError <= 0.55) {
    return { pctError, points: 200, tier: "off", stamp: "WAY OFF!", subtext, emoji: "😬" };
  }
  return { pctError, points: 0, tier: "disastrous", stamp: "ORKEY MATH!", subtext, emoji: "💀" };
}

// =========================================================================
// FORMATTERS
// =========================================================================
export function fmtNum(n) {
  return Math.round(n).toLocaleString("en-US");
}

export function fmtUSD(n) {
  if (n >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
  if (n >= 1000) return "$" + Math.round(n).toLocaleString("en-US");
  return "$" + (Number.isInteger(n) ? n : n.toFixed(2));
}

export function fmtPct(p) {
  const val = p * 100;
  if (val >= 99.95) return "99.9+%";
  if (val >= 10) return val.toFixed(1) + "%";
  if (val >= 0.01) return val.toFixed(2) + "%";
  if (val === 0) return "0%";
  return val.toFixed(3) + "%";
}

export function fmtHours(h) {
  if (h >= 8760) return (h / 8760).toFixed(1) + " yrs";
  if (h >= 200) return fmtNum(h) + " hrs";
  return h.toFixed(1).replace(/\.0$/, "") + " hrs";
}

export function engagementInfo(engagementId) {
  return ENGAGEMENTS[engagementId] || ENGAGEMENTS.clash;
}
