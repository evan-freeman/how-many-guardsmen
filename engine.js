// Exact 40k weapon evaluator, Monte Carlo head-to-head duel simulator, economy calculator,
// and seeded 5-stage escalating Daily Dungeon / Endless Arena generator.
import { UNITS, DUNGEON_STAGES, ENGAGEMENTS, TWISTS, PAINT_PACES, RANKS, DAY_ONE_STR } from "./data.js";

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

  // Wound Roll (with Anti-Monster/Vehicle support)
  let woundReq = clamp(baseWoundReq(weapon.s, targetUnit.t), 2, 6);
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
  const invActive = targetUnit.invuln > 0 && !(targetUnit.invulnRangedOnly && phase === "melee");
  const effSv = invActive ? Math.min(modSv, targetUnit.invuln) : modSv;
  const usedInvuln = invActive && targetUnit.invuln <= modSv;
  const pFailSave = effSv > 6 ? 1 : (Math.max(2, effSv) - 1) / 6;

  // Damage + dmgMod + FNP PMF
  const dmgParsed = parseDiceSpec(weapon.dmg);
  const pPassFnp = targetUnit.fnp > 0 ? (7 - targetUnit.fnp) / 6 : 0;
  const pFailFnp = 1 - pPassFnp;

  let maxPostDmg = 0;
  let minPostDmg = Infinity;
  for (const [d] of dmgParsed.distPairs) {
    const md = modifyDamage(d, targetUnit.dmgMod);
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
    usedInvuln,
    pCritHit,
    pNormHit,
    pAnyHit,
    pCritWound,
    pNormWound,
    pAnyWound,
    pFailSave,
    pPassFnp,
    pFailFnp,
    minPostDmg,
    maxPostDmg,
    woundDmgPMF,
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
function applyDamageBatch(unsavedCount, evalW, defState, defUnit, rng) {
  if (unsavedCount <= 0 || defState.aliveModels <= 0) return;

  // Fast O(1) path: guaranteed one-shot kill with no FNP
  if (evalW.minPostDmg >= defUnit.wounds && evalW.pPassFnp === 0) {
    defState.aliveModels = Math.max(0, defState.aliveModels - unsavedCount);
    defState.woundedHp = defState.aliveModels > 0 ? defUnit.wounds : 0;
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
    return;
  }

  // Fast O(1) path: 1-wound model with FNP
  if (defUnit.wounds === 1) {
    if (evalW.dmgParsed.isFixed) {
      const md = modifyDamage(evalW.dmgParsed.bonus, defUnit.dmgMod);
      const pZero = Math.pow(evalW.pPassFnp, md);
      const kills = sampleBinomial(unsavedCount, 1 - pZero, rng);
      defState.aliveModels = Math.max(0, defState.aliveModels - kills);
      defState.woundedHp = defState.aliveModels > 0 ? 1 : 0;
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

  for (let i = 0; i < unsavedCount; i++) {
    if (defState.aliveModels <= 0) break;
    let d = dmgParsed.isFixed ? fixedDmg : modifyDamage(dmgParsed.sample(rng), dmgMod);
    if (hasFnp) {
      let post = 0;
      for (let j = 0; j < d; j++) {
        if (rng() < pFailFnp) post++;
      }
      d = post;
    }
    if (d <= 0) continue;
    defState.woundedHp -= d;
    if (defState.woundedHp <= 0) {
      defState.aliveModels -= 1;
      defState.woundedHp = defState.aliveModels > 0 ? maxW : 0;
    }
  }
}

function sampleWeaponAttacks(evalW, firingModels, defState, defUnit, rng) {
  if (firingModels <= 0) return 0;
  const bonusPerModel = (evalW.rfActive ? evalW.weapon.rf : 0) + (
    evalW.phase === "ranged" && evalW.weapon.blast
      ? Math.floor(Math.min(defState.aliveModels, defUnit.maxSquadSize || 1) / 5)
      : 0
  );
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
  return Math.max(0, total);
}

function fireWeaponEval(evalW, firingModels, defState, defUnit, rng) {
  if (firingModels <= 0 || defState.aliveModels <= 0) return;
  const totalAttacks = sampleWeaponAttacks(evalW, firingModels, defState, defUnit, rng);
  if (totalAttacks <= 0) return;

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

  if (totalUnsaved > 0) {
    applyDamageBatch(totalUnsaved, evalW, defState, defUnit, rng);
  }
}

function hpRemaining(state, unit) {
  if (state.aliveModels <= 0) return 0;
  return (state.aliveModels - 1) * unit.wounds + state.woundedHp;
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
  const maxTurns = options.maxTurns ?? 5;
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
  const trialHpA = new Float64Array(maxTurns + 1);
  const trialHpB = new Float64Array(maxTurns + 1);

  const actSide = (isA, turn, atkState, defState) => {
    const atkUnit = isA ? unitA : unitB;
    const defUnit = isA ? unitB : unitA;
    const rangedList = isA ? aRanged : bRanged;
    const bgntList = isA ? aBgnt : bBgnt;
    const meleeEval = isA ? aMelee : bMelee;
    const firing = atkState.aliveModels;
    if (firing <= 0 || defState.aliveModels <= 0) return;

    if (engagement === "shootout") {
      for (const ew of rangedList) fireWeaponEval(ew, firing, defState, defUnit, rng);
    } else if (engagement === "melee") {
      fireWeaponEval(meleeEval, firing, defState, defUnit, rng);
    } else {
      // Full battle ("clash"): Turn 1 ranged volley, Turn 2+ melee (+ BGNT for monsters/vehicles)
      if (turn === 1) {
        for (const ew of rangedList) fireWeaponEval(ew, firing, defState, defUnit, rng);
      } else {
        for (const ew of bgntList) fireWeaponEval(ew, firing, defState, defUnit, rng);
        fireWeaponEval(meleeEval, firing, defState, defUnit, rng);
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

      if (stA.aliveModels <= 0 || stB.aliveModels <= 0) {
        endedTurn = turn;
        for (let ft = turn + 1; ft <= maxTurns; ft++) {
          hpSumByTurnA[ft] += remA;
          hpSumByTurnB[ft] += remB;
          mdlSumByTurnA[ft] += stA.aliveModels;
          mdlSumByTurnB[ft] += stB.aliveModels;
          trialHpA[ft] = remA;
          trialHpB[ft] = remB;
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
      // Battle round limit tiebreak by % remaining wounds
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
      for (let ft = 0; ft <= maxTurns; ft++) {
        sA[ft] += trialHpA[ft];
        sB[ft] += trialHpB[ft];
      }
    } else if (trialWin === 2) {
      const sA = trialEndedByTime ? winBTimeHpSumA : winBKoHpSumA;
      const sB = trialEndedByTime ? winBTimeHpSumB : winBKoHpSumB;
      for (let ft = 0; ft <= maxTurns; ft++) {
        sA[ft] += trialHpA[ft];
        sB[ft] += trialHpB[ft];
      }
    }
  }

  const winRateA = winsA / trials;
  const winRateB = winsB / trials;
  const drawRate = draws / trials;
  const winner = winRateA >= winRateB ? "A" : "B";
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

  // Determine how many battle rounds are visually relevant for the timeline chart
  let lastActiveTurn = 1;
  for (let turn = 1; turn <= maxTurns; turn++) {
    const endedSoFar = (winTurnHistA[turn] + winTurnHistB[turn]);
    if (endedSoFar > 0 || (hpSumByTurnA[turn] / (trials * totalWA) > 0.01 && hpSumByTurnB[turn] / (trials * totalWB) > 0.01)) {
      lastActiveTurn = turn;
    }
  }
  const timelineLen = endedByTime ? maxTurns : Math.min(maxTurns, Math.max(2, lastActiveTurn + 1));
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

  // Conditional HP timeline averaged ONLY across the winner's dominant outcome mode
  // (KO-only vs 5-round Time-only) so animated combat bars drain monotonically,
  // KO losers hit exactly 0 W, and Time-decision losers honestly show surviving % HP.
  const useKoSums = !endedByTime && winnerKoWins > 0;
  const useTimeSums = endedByTime && winnerTimeWins > 0;
  const condDenom = useKoSums ? winnerKoWins : (useTimeSums ? winnerTimeWins : 0);
  const wSumA = useKoSums
    ? (winner === "A" ? winAKoHpSumA : winBKoHpSumA)
    : (winner === "A" ? winATimeHpSumA : winBTimeHpSumA);
  const wSumB = useKoSums
    ? (winner === "A" ? winAKoHpSumB : winBKoHpSumB)
    : (winner === "A" ? winATimeHpSumB : winBTimeHpSumB);

  const winnerTimeline = [];
  let prevPctA = 1;
  let prevPctB = 1;
  if (condDenom > 0) {
    for (let turn = 0; turn <= timelineLen; turn++) {
      const rawA = clamp(wSumA[turn] / (condDenom * totalWA), 0, 1);
      const rawB = clamp(wSumB[turn] / (condDenom * totalWB), 0, 1);
      prevPctA = turn === 0 ? 1 : Math.min(prevPctA, rawA);
      prevPctB = turn === 0 ? 1 : Math.min(prevPctB, rawB);
      winnerTimeline.push({ turn, pctA: prevPctA, pctB: prevPctB });
    }
    if (useKoSums) {
      const lastPt = winnerTimeline[winnerTimeline.length - 1];
      if (winner === "A") lastPt.pctB = 0;
      else lastPt.pctA = 0;
    }
  } else {
    for (const pt of turnTimeline) {
      prevPctA = pt.turn === 0 ? 1 : Math.min(prevPctA, clamp(pt.pctA, 0, 1));
      prevPctB = pt.turn === 0 ? 1 : Math.min(prevPctB, clamp(pt.pctB, 0, 1));
      winnerTimeline.push({ turn: pt.turn, pctA: prevPctA, pctB: prevPctB });
    }
  }
  const lastW = winnerTimeline[winnerTimeline.length - 1];
  const avgWinnerHpPct = winner === "A" ? lastW.pctA : lastW.pctB;

  const primaryA = engagement === "melee" ? aMelee : (aRanged[0] || aMelee);
  const primaryB = engagement === "melee" ? bMelee : (bRanged[0] || bMelee);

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
    winRateAWhenFirst: trialsAFirst > 0 ? winsAFirst / trialsAFirst : 0,
    winRateAWhenSecond: trialsASecond > 0 ? winsASecond / trialsASecond : 0,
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
  const avgRd = Math.max(1, Math.min(duel.maxTurns || 5, Math.round(duel.avgTurns)));
  const isTime = Boolean(duel.endedByTime);
  const modeSub = isTime
    ? `⏱ ${duel.maxTurns || 5}-RD TIME · ${winUnit.shortName.toUpperCase()} MORE % HP (${favPct}%)`
    : `💀 TABLED RD ${avgRd} · ${winUnit.shortName.toUpperCase()} (${favPct}%)`;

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
// 5-STAGE ESCALATING DAILY DUNGEON & ENDLESS ARENA
// =========================================================================
function pickFrom(pool, rng) {
  return pool[Math.floor(rng() * pool.length)];
}

function matchCount(targetPts, unit) {
  if (unit.unique) return 1;
  return Math.max(1, Math.round(targetPts / unit.pts));
}

function buildFinalDuel(stageMeta, unitA, countA, unitB, countB, rules, twist, rng) {
  const swap = rng() < 0.5;
  const sA = swap ? { unit: unitB, count: countB } : { unit: unitA, count: countA };
  const sB = swap ? { unit: unitA, count: countA } : { unit: unitB, count: countB };
  const finalRules = swap
    ? { engagement: rules.engagement, modsA: rules.modsB || rules.mods || {}, modsB: rules.modsA || rules.mods || {} }
    : { engagement: rules.engagement, modsA: rules.modsA || rules.mods || {}, modsB: rules.modsB || rules.mods || {} };

  const duel = simulateDuel(sA, sB, finalRules, {
    trials: 1500,
    seed: hashString(`duel::${stageMeta.id}::${sA.unit.id}:${sA.count}::${sB.unit.id}:${sB.count}::${finalRules.engagement}::${twist?.id || "none"}`),
  });
  const captions = assignMemeCaptions(sA, sB, rng);
  return {
    stage: stageMeta,
    sideA: sA,
    sideB: sB,
    rules: finalRules,
    twist: twist || null,
    duel,
    captions,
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

  const limit = Math.min(shuffled.length, 28);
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
      { trials: 300, seed: hashString(`${seedTag}::s${stageId}::${c.uA.id}:${c.cA}:${c.uB.id}:${c.cB}:${c.rules.engagement}:${c.twist?.id || ""}`) }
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

export function generateDailyDungeon(dateStr = getTodayDateStr()) {
  const seedTag = "www-40k-dungeon::" + dateStr;
  const rng = mulberry32(hashString(seedTag));
  const used = new Set();
  const avail = (ids) => ids.filter((id) => !used.has(id));

  const stagesOut = [];

  // Stage 1: SKIRMISH (~120–160 pts) — infantry vs infantry
  {
    const sMeta = DUNGEON_STAGES[0];
    const pool = avail(["cadian", "gretchin", "termagant", "krieg", "fire_warrior", "ork_boy", "necron_warrior", "intercessor"]);
    const cands = [];
    for (let i = 0; i < pool.length; i++) {
      for (let j = i + 1; j < pool.length; j++) {
        const uA = getUnitById(pool[i]);
        const uB = getUnitById(pool[j]);
        const targetPts = 120 + Math.floor(rng() * 5) * 10;
        const cA = matchCount(targetPts, uA);
        const cB = matchCount(targetPts, uB);
        const eng = rng() < 0.4 ? "shootout" : "clash";
        cands.push({ uA, cA, uB, cB, rules: { engagement: eng, modsA: {}, modsB: {} }, twist: null });
      }
    }
    const chosen = pickBalancedMatchup(cands, rng, seedTag, 1);
    used.add(chosen.uA.id);
    used.add(chosen.uB.id);
    stagesOut.push(buildFinalDuel(sMeta, chosen.uA, chosen.cA, chosen.uB, chosen.cB, chosen.rules, chosen.twist, rng));
  }

  // Stage 2: ELITE TRIAL (~240–320 pts) — elite/monster anchor vs horde or peer elite
  {
    const sMeta = DUNGEON_STAGES[1];
    const anchors = avail(["deathwing", "custodian", "guo", "nightbringer"]);
    const challengers = avail(["cadian", "gretchin", "termagant", "krieg", "fire_warrior", "ork_boy", "necron_warrior", "intercessor", "custodian", "deathwing"]);
    const cands = [];
    for (const aId of anchors) {
      const uA = getUnitById(aId);
      const targetPts = uA.unique ? uA.pts : (250 + Math.floor(rng() * 3) * 25);
      const cA = matchCount(targetPts, uA);
      const actualPts = cA * uA.pts;
      for (const bId of challengers) {
        if (bId === aId) continue;
        const uB = getUnitById(bId);
        const cB = matchCount(actualPts, uB);
        const eng = (uA.ranged.length === 0 || uB.ranged.length === 0) ? (rng() < 0.5 ? "melee" : "clash") : "clash";
        cands.push({ uA, cA, uB, cB, rules: { engagement: eng, modsA: {}, modsB: {} }, twist: null });
      }
    }
    const chosen = pickBalancedMatchup(cands, rng, seedTag, 2);
    used.add(chosen.uA.id);
    used.add(chosen.uB.id);
    stagesOut.push(buildFinalDuel(sMeta, chosen.uA, chosen.cA, chosen.uB, chosen.cB, chosen.rules, chosen.twist, rng));
  }

  // Stage 3: WARP TWIST (~340–420 pts) — Primarch/Hero anchor + active dungeon twist
  {
    const sMeta = DUNGEON_STAGES[2];
    const anchors = avail(["mortarion", "angron", "guilliman", "nightbringer", "guo"]);
    const challengers = avail(["cadian", "gretchin", "termagant", "krieg", "fire_warrior", "ork_boy", "necron_warrior", "intercessor", "custodian", "deathwing"]);
    const twistPool = Object.values(TWISTS);
    const cands = [];
    for (const aId of anchors) {
      const uA = getUnitById(aId);
      const actualPts = uA.pts;
      for (const bId of challengers) {
        if (bId === aId) continue;
        const uB = getUnitById(bId);
        const cB = matchCount(actualPts, uB);
        const twist = pickFrom(
          twistPool.filter((tw) => !(tw.engagement === "shootout" && (uA.ranged.length === 0 || uB.ranged.length === 0))),
          rng
        );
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
    const chosen = pickBalancedMatchup(cands, rng, seedTag, 3);
    used.add(chosen.uA.id);
    used.add(chosen.uB.id);
    stagesOut.push(buildFinalDuel(sMeta, chosen.uA, chosen.cA, chosen.uB, chosen.cB, chosen.rules, chosen.twist, rng));
  }

  // Stage 4: SUPER-HEAVY (~480–800 pts) — Baneblade / Castellan / Stompa vs challenger
  {
    const sMeta = DUNGEON_STAGES[3];
    const anchors = avail(["baneblade", "castellan", "stompa"]);
    const challengers = avail(["cadian", "gretchin", "termagant", "krieg", "fire_warrior", "ork_boy", "necron_warrior", "intercessor", "custodian", "deathwing", "baneblade", "castellan"]);
    const cands = [];
    for (const aId of anchors) {
      const uA = getUnitById(aId);
      const actualPts = uA.pts;
      for (const bId of challengers) {
        if (bId === aId) continue;
        const uB = getUnitById(bId);
        const cB = matchCount(actualPts, uB);
        const engPool = uB.ranged.length === 0 ? ["melee", "clash"] : ["clash", "shootout", "melee"];
        const eng = pickFrom(engPool, rng);
        const twist = eng === "melee" ? TWISTS.melee_pit : eng === "shootout" ? TWISTS.shootout_24 : null;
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
    const chosen = pickBalancedMatchup(cands, rng, seedTag, 4);
    used.add(chosen.uA.id);
    used.add(chosen.uB.id);
    stagesOut.push(buildFinalDuel(sMeta, chosen.uA, chosen.cA, chosen.uB, chosen.cB, chosen.rules, chosen.twist, rng));
  }

  // Stage 5: TITAN BOSS (3,500 pts) — Always 1x Warlord Titan vs 3,500 pts of non-unique forces
  {
    const sMeta = DUNGEON_STAGES[4];
    const titan = getUnitById("warlord");
    const challengers = avail(["baneblade", "castellan", "stompa", "custodian", "deathwing", "intercessor", "ork_boy", "necron_warrior", "cadian", "krieg", "fire_warrior", "termagant", "gretchin"]);
    const cands = [];
    for (const bId of challengers) {
      const uB = getUnitById(bId);
      const cB = matchCount(titan.pts, uB);
      const modes = uB.ranged.length === 0 ? ["melee", "clash"] : ["clash", "shootout", "melee"];
      for (const eng of modes) {
        const twist = eng === "melee" ? TWISTS.melee_pit : eng === "shootout" ? TWISTS.shootout_24 : null;
        cands.push({
          uA: titan,
          cA: 1,
          uB,
          cB,
          rules: { engagement: eng, modsA: twist?.mods || {}, modsB: twist?.mods || {} },
          twist,
        });
      }
    }
    const chosen = pickBalancedMatchup(cands, rng, seedTag, 5);
    stagesOut.push(buildFinalDuel(sMeta, chosen.uA, chosen.cA, chosen.uB, chosen.cB, chosen.rules, chosen.twist, rng));
  }

  return {
    dateStr,
    dayNumber: dayNumberFromDate(dateStr),
    stages: stagesOut,
  };
}

export function generateEndlessDuel(rng = Math.random, prevKey = "") {
  const weights = [
    { label: "SKIRMISH", pts: 150, pool: ["cadian", "gretchin", "termagant", "krieg", "fire_warrior", "ork_boy", "necron_warrior", "intercessor"], isBoss: false },
    { label: "HERO BRAWL", pts: 380, pool: ["guo", "nightbringer", "guilliman", "mortarion", "angron", "custodian", "deathwing", "cadian", "ork_boy", "intercessor", "necron_warrior"], isBoss: false },
    { label: "SUPER-HEAVY", pts: 510, pool: ["baneblade", "castellan", "stompa", "custodian", "deathwing", "intercessor", "ork_boy", "necron_warrior", "krieg", "fire_warrior", "termagant"], isBoss: false },
    { label: "TITAN ARENA", pts: 3500, pool: ["warlord", "baneblade", "castellan", "stompa", "custodian", "deathwing", "intercessor", "ork_boy", "necron_warrior", "cadian", "gretchin"], isBoss: true },
  ];
  const bracket = pickFrom(weights, rng);
  const cands = [];
  for (let tries = 0; tries < 24; tries++) {
    let uA, uB;
    if (bracket.isBoss) {
      uA = getUnitById("warlord");
      uB = getUnitById(pickFrom(bracket.pool.filter((id) => id !== "warlord"), rng));
    } else {
      const pA = pickFrom(bracket.pool, rng);
      const others = bracket.pool.filter((id) => id !== pA);
      uA = getUnitById(pA);
      uB = getUnitById(pickFrom(others, rng));
    }
    const pairKey = [uA.id, uB.id].sort().join(":");
    if (pairKey === prevKey && tries < 10) continue;

    const basePts = uA.unique ? uA.pts : uB.unique ? uB.pts : bracket.pts;
    const cA = matchCount(basePts, uA);
    const cB = matchCount(basePts, uB);
    const maybeTwist = rng() < 0.45 ? pickFrom(Object.values(TWISTS), rng) : null;
    const eng = maybeTwist ? maybeTwist.engagement : (rng() < 0.35 ? "melee" : "clash");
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
  const chosen = pickBalancedMatchup(cands.length ? cands : [{ uA: getUnitById("cadian"), cA: 25, uB: getUnitById("ork_boy"), cB: 19, rules: { engagement: "clash", modsA: {}, modsB: {} }, twist: null }], rng, `endless::${Math.floor(rng() * 1e9)}`, 99);
  const sMeta = {
    id: 0,
    roman: "∞",
    name: bracket.label,
    ptsLabel: `${fmtNum(chosen.cA * chosen.uA.pts)} PTS`,
    bounty: 1,
    icon: bracket.isBoss ? "👑" : "⚔️",
    isBoss: bracket.isBoss,
  };
  return buildFinalDuel(sMeta, chosen.uA, chosen.cA, chosen.uB, chosen.cB, chosen.rules, chosen.twist, rng);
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
