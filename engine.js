// Exact discrete Warhammer 40,000 MathHammer engine, scoring, and seeded Daily 5-Round generator.
import { ATTACKERS, TARGETS, PAINT_PACES, RANKS, DAY_ONE_STR } from "./data.js";

const GRAMS_PER_DIE = 4.2;
const ML_PER_DIE_LOOSE = 6.3;
const FIVE_GAL_ML = 18927;
const DICE_PER_BUCKET = Math.floor(FIVE_GAL_ML / ML_PER_DIE_LOOSE);
const TABLE_AREA_SQIN = 44 * 60;
const SQIN_PER_SQFT = 144;
const INFANTRY_PER_NULN_POT = 45;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function defaultMods() {
  return {
    rf: false,
    frfsrf: false,
    takeAim: false,
    lethal: false,
    sustained: false,
    rerollHit: "none", // "none" | "ones" | "all"
    twinLinked: false,
    devWounds: false,
    cover: false,
  };
}

function baseWoundReq(s, t) {
  if (s >= 2 * t) return 2;
  if (s > t) return 3;
  if (s === t) return 4;
  if (s * 2 <= t) return 6;
  return 5;
}

function parseDamageValues(dmgSpec) {
  const str = String(dmgSpec).trim().toUpperCase();
  if (str === "D3") return [[1, 1 / 3], [2, 1 / 3], [3, 1 / 3]];
  if (str === "D6") return [[1, 1 / 6], [2, 1 / 6], [3, 1 / 6], [4, 1 / 6], [5, 1 / 6], [6, 1 / 6]];
  const n = Math.max(1, Math.min(12, Math.round(Number(str) || 1)));
  return [[n, 1]];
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

function convolveCap(a, b, cap) {
  const out = new Float64Array(cap + 1);
  const aLen = a.length;
  const bLen = b.length;
  for (let i = 0; i < aLen; i++) {
    const ai = a[i];
    if (ai === 0) continue;
    for (let j = 0; j < bLen; j++) {
      const idx = i + j;
      if (idx >= cap) out[cap] += ai * b[j];
      else out[idx] += ai * b[j];
    }
  }
  return out;
}

function powConvolveCap(base, exp, cap) {
  let result = new Float64Array(cap + 1);
  result[0] = 1;
  if (exp <= 0) return result;
  let cur = base.length === cap + 1 ? base : convolveCap(base, new Float64Array([1]), cap);
  let e = exp;
  while (e > 0) {
    if (e & 1) result = convolveCap(result, cur, cap);
    e = Math.floor(e / 2);
    if (e > 0) cur = convolveCap(cur, cur, cap);
  }
  return result;
}

function scalePMF(pmf, scale) {
  const out = new Float64Array(pmf.length);
  for (let i = 0; i < pmf.length; i++) out[i] = pmf[i] * scale;
  return out;
}

function addPMFs(a, b) {
  const len = Math.max(a.length, b.length);
  const out = new Float64Array(len);
  for (let i = 0; i < a.length; i++) out[i] += a[i];
  for (let i = 0; i < b.length; i++) out[i] += b[i];
  return out;
}

function expectedPMF(pmf) {
  let ev = 0;
  for (let i = 0; i < pmf.length; i++) ev += i * pmf[i];
  return ev;
}

function matIdentity(n) {
  const m = new Float64Array(n * n);
  for (let i = 0; i < n; i++) m[i * n + i] = 1;
  return m;
}

function matMul(a, b, n) {
  const c = new Float64Array(n * n);
  for (let i = 0; i < n; i++) {
    const iOff = i * n;
    for (let k = 0; k < n; k++) {
      const aik = a[iOff + k];
      if (aik === 0) continue;
      const kOff = k * n;
      for (let j = 0; j < n; j++) c[iOff + j] += aik * b[kOff + j];
    }
  }
  return c;
}

function matPow(base, exp, n) {
  let res = matIdentity(n);
  let cur = base;
  let e = exp;
  while (e > 0) {
    if (e & 1) res = matMul(res, cur, n);
    e = Math.floor(e / 2);
    if (e > 0) cur = matMul(cur, cur, n);
  }
  return res;
}

export function buildEngine(attacker, target, mode, rawMods = {}) {
  const weapon = mode === "ranged" ? attacker.ranged : attacker.melee;
  const innateLethal = Boolean(weapon.innate && weapon.innate.includes("lethal"));
  const mods = { ...defaultMods(), ...rawMods, lethal: Boolean(rawMods.lethal) || innateLethal };

  const rfActive = mode === "ranged" && weapon.rf > 0 && mods.rf;
  const frfsrfActive = mode === "ranged" && weapon.rf > 0 && mods.frfsrf;
  const attacksPerModel = weapon.attacks + (rfActive ? weapon.rf : 0) + (frfsrfActive ? 1 : 0);
  const effectiveRange = mode === "ranged"
    ? (rfActive ? Math.max(1, Math.floor(weapon.range / 2)) : weapon.range)
    : 1;

  // Hit Roll
  const hitMod = mods.takeAim ? 1 : 0;
  const hitReq = clamp(weapon.skill - hitMod, 2, 6);
  let pCritHit = 1 / 6;
  let pNormHit = Math.max(0, (6 - hitReq) / 6);
  const pBaseMiss = 1 - pCritHit - pNormHit;
  if (mods.rerollHit === "ones") {
    const f = 7 / 6;
    pCritHit *= f;
    pNormHit *= f;
  } else if (mods.rerollHit === "all") {
    const f = 1 + pBaseMiss;
    pCritHit *= f;
    pNormHit *= f;
  }
  const pAnyHit = pCritHit + pNormHit;

  // Wound Roll
  const woundReq = clamp(baseWoundReq(weapon.s, target.t), 2, 6);
  let pCritWound = 1 / 6;
  let pNormWound = Math.max(0, (6 - woundReq) / 6);
  const pBaseWoundFail = 1 - pCritWound - pNormWound;
  if (mods.twinLinked) {
    const f = 1 + pBaseWoundFail;
    pCritWound *= f;
    pNormWound *= f;
  }
  const pAnyWound = pCritWound + pNormWound;

  // Save Roll (Cover cannot improve 3+ or better vs AP 0)
  const coverApplies = mode === "ranged" && mods.cover && !(weapon.ap === 0 && target.sv <= 3);
  const modSv = target.sv + weapon.ap - (coverApplies ? 1 : 0);
  const invActive = target.invuln > 0 && !(target.invulnRangedOnly && mode === "melee");
  const effSv = invActive ? Math.min(modSv, target.invuln) : modSv;
  const usedInvuln = invActive && target.invuln <= modSv;
  const pFailSave = effSv > 6 ? 1 : (Math.max(2, effSv) - 1) / 6;

  // Damage + Damage Mod + FNP PMF
  const baseDmgDist = parseDamageValues(weapon.dmg);
  const pPassFnp = target.fnp > 0 ? (7 - target.fnp) / 6 : 0;
  const pFailFnp = 1 - pPassFnp;
  let maxPostDmg = 0;
  for (const [d] of baseDmgDist) {
    const md = modifyDamage(d, target.dmgMod);
    if (md > maxPostDmg) maxPostDmg = md;
  }
  const woundDmgPMF = new Float64Array(maxPostDmg + 1);
  for (const [d, prob] of baseDmgDist) {
    const md = modifyDamage(d, target.dmgMod);
    const fnpDist = pPassFnp > 0
      ? binomialPMF(md, pFailFnp)
      : (() => { const a = new Float64Array(md + 1); a[md] = 1; return a; })();
    for (let k = 0; k <= md; k++) woundDmgPMF[k] += prob * fnpDist[k];
  }
  const evDmgPerUnsaved = expectedPMF(woundDmgPMF);

  const delta0 = new Float64Array([1]);
  const autoWoundPMF = addPMFs(scalePMF(delta0, 1 - pFailSave), scalePMF(woundDmgPMF, pFailSave));

  let normalHitPMF;
  if (mods.devWounds) {
    const pWoundFailFinal = 1 - pCritWound - pNormWound;
    normalHitPMF = addPMFs(
      scalePMF(delta0, pWoundFailFinal),
      addPMFs(scalePMF(woundDmgPMF, pCritWound), scalePMF(autoWoundPMF, pNormWound))
    );
  } else {
    const pWoundFailFinal = 1 - pAnyWound;
    normalHitPMF = addPMFs(scalePMF(delta0, pWoundFailFinal), scalePMF(autoWoundPMF, pAnyWound));
  }

  let critHitPMF;
  if (mods.lethal && mods.sustained) {
    critHitPMF = convolveCap(autoWoundPMF, normalHitPMF, maxPostDmg * 2);
  } else if (mods.lethal) {
    critHitPMF = autoWoundPMF;
  } else if (mods.sustained) {
    critHitPMF = convolveCap(normalHitPMF, normalHitPMF, maxPostDmg * 2);
  } else {
    critHitPMF = normalHitPMF;
  }

  const pTotalMiss = 1 - pCritHit - pNormHit;
  const attackPMF = addPMFs(
    scalePMF(delta0, pTotalMiss),
    addPMFs(scalePMF(normalHitPMF, pNormHit), scalePMF(critHitPMF, pCritHit))
  );

  // Survival funnel display stats
  const evAutoHitsPerShot = pCritHit * (mods.lethal ? 1 : 0);
  const evWoundRollsPerShot = pNormHit + pCritHit * (mods.lethal ? (mods.sustained ? 1 : 0) : (mods.sustained ? 2 : 1));
  const evWoundsTotal = evAutoHitsPerShot + evWoundRollsPerShot * pAnyWound;
  const evDevWounds = mods.devWounds ? evWoundRollsPerShot * pCritWound : 0;
  const evNormalWounds = evWoundsTotal - evDevWounds;
  const evUnsaved = evDevWounds + evNormalWounds * pFailSave;
  const evDmgPerShot = expectedPMF(attackPMF);
  const evDmgPerModel = evDmgPerShot * attacksPerModel;

  const totalW = target.models * target.wounds;
  const useOverkillDP = target.models > 1 && maxPostDmg > 1 && totalW + 1 <= 46;
  const useExactPMF = !useOverkillDP && totalW <= 250;

  let modelPMF = null;
  const powCache = [];
  let singleAttackMat = null;
  const matPowCache = [];
  const S = totalW + 1;

  if (useOverkillDP) {
    const applyDmgToState = (dmgArr) => {
      const m = new Float64Array(S * S);
      m[0] = 1;
      for (let k = 1; k <= totalW; k++) {
        const rem = ((k - 1) % target.wounds) + 1;
        const row = k * S;
        for (let d = 0; d < dmgArr.length; d++) {
          const p = dmgArr[d];
          if (p === 0) continue;
          const next = d >= rem ? k - rem : k - d;
          m[row + next] += p;
        }
      }
      return m;
    };

    const T_auto = applyDmgToState(autoWoundPMF);
    const T_dev = applyDmgToState(woundDmgPMF);
    const T_id = matIdentity(S);

    const T_norm = new Float64Array(S * S);
    if (mods.devWounds) {
      const pWF = 1 - pCritWound - pNormWound;
      for (let i = 0; i < S * S; i++) {
        T_norm[i] = pWF * T_id[i] + pCritWound * T_dev[i] + pNormWound * T_auto[i];
      }
    } else {
      const pWF = 1 - pAnyWound;
      for (let i = 0; i < S * S; i++) {
        T_norm[i] = pWF * T_id[i] + pAnyWound * T_auto[i];
      }
    }

    let T_crit;
    if (mods.lethal && mods.sustained) T_crit = matMul(T_auto, T_norm, S);
    else if (mods.lethal) T_crit = T_auto;
    else if (mods.sustained) T_crit = matMul(T_norm, T_norm, S);
    else T_crit = T_norm;

    singleAttackMat = new Float64Array(S * S);
    for (let i = 0; i < S * S; i++) {
      singleAttackMat[i] = pTotalMiss * T_id[i] + pNormHit * T_norm[i] + pCritHit * T_crit[i];
    }
    matPowCache[0] = matPow(singleAttackMat, attacksPerModel, S);
  } else if (useExactPMF) {
    modelPMF = powConvolveCap(attackPMF, attacksPerModel, totalW);
    powCache[0] = modelPMF;
  }

  function getPowPMF(bit) {
    if (!powCache[bit]) powCache[bit] = convolveCap(getPowPMF(bit - 1), getPowPMF(bit - 1), totalW);
    return powCache[bit];
  }

  function getMatPow(bit) {
    if (!matPowCache[bit]) matPowCache[bit] = matMul(getMatPow(bit - 1), getMatPow(bit - 1), S);
    return matPowCache[bit];
  }

  function dmgDistribution(numModels) {
    if (numModels <= 0) {
      const z = new Float64Array(totalW + 1);
      z[0] = 1;
      return z;
    }
    if (useOverkillDP) {
      let stateVec = new Float64Array(S);
      stateVec[totalW] = 1;
      let e = numModels;
      let bit = 0;
      while (e > 0) {
        if (e & 1) {
          const m = getMatPow(bit);
          const next = new Float64Array(S);
          for (let i = 0; i < S; i++) {
            const si = stateVec[i];
            if (si === 0) continue;
            const row = i * S;
            for (let j = 0; j < S; j++) next[j] += si * m[row + j];
          }
          stateVec = next;
        }
        e = Math.floor(e / 2);
        bit++;
      }
      const dist = new Float64Array(totalW + 1);
      for (let rem = 0; rem <= totalW; rem++) dist[totalW - rem] = stateVec[rem];
      return dist;
    }
    if (useExactPMF) {
      let res = new Float64Array(totalW + 1);
      res[0] = 1;
      let e = numModels;
      let bit = 0;
      while (e > 0) {
        if (e & 1) res = convolveCap(res, getPowPMF(bit), totalW);
        e = Math.floor(e / 2);
        bit++;
      }
      return res;
    }
    // Fallback for huge custom targets
    const mean = numModels * evDmgPerModel;
    const singleVar = Math.max(1e-9, attackPMF.reduce((acc, p, k) => acc + p * k * k, 0) - evDmgPerShot * evDmgPerShot);
    const sd = Math.sqrt(numModels * attacksPerModel * singleVar);
    const dist = new Float64Array(totalW + 1);
    const erf = (x) => {
      const t = 1 / (1 + 0.3275911 * Math.abs(x));
      const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
      return x >= 0 ? y : -y;
    };
    const cdf = (x) => 0.5 * (1 + erf((x - mean) / (sd * Math.SQRT2)));
    dist[0] = Math.max(0, cdf(0.5));
    for (let k = 1; k < totalW; k++) dist[k] = Math.max(0, cdf(k + 0.5) - cdf(k - 0.5));
    dist[totalW] = Math.max(0, 1 - cdf(totalW - 0.5));
    return dist;
  }

  function killProb(numModels) {
    if (numModels <= 0) return 0;
    if (useOverkillDP) {
      let stateVec = new Float64Array(S);
      stateVec[totalW] = 1;
      let e = numModels;
      let bit = 0;
      while (e > 0) {
        if (e & 1) {
          const m = getMatPow(bit);
          const next = new Float64Array(S);
          for (let i = 0; i < S; i++) {
            const si = stateVec[i];
            if (si === 0) continue;
            const row = i * S;
            for (let j = 0; j < S; j++) next[j] += si * m[row + j];
          }
          stateVec = next;
        }
        e = Math.floor(e / 2);
        bit++;
      }
      return stateVec[0];
    }
    return dmgDistribution(numModels)[totalW];
  }

  function solveConfidence(q) {
    if (evDmgPerModel <= 0) return 500000;
    let hi = 1;
    while (killProb(hi) < q && hi < 500000) hi *= 2;
    if (hi >= 500000) return 500000;
    let lo = Math.max(1, Math.floor(hi / 2));
    if (lo === 1 && killProb(1) >= q) return 1;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (killProb(mid) >= q) hi = mid;
      else lo = mid + 1;
    }
    return lo;
  }

  let meanModels;
  if (useOverkillDP && target.models > 1) {
    const n = totalW;
    const A = [];
    const rhs = new Float64Array(n);
    for (let i = 1; i <= n; i++) {
      const row = new Float64Array(n);
      for (let j = 1; j <= n; j++) row[j - 1] = (i === j ? 1 : 0) - singleAttackMat[i * S + j];
      A.push(row);
      rhs[i - 1] = 1;
    }
    for (let i = 0; i < n; i++) {
      const piv = A[i][i];
      if (piv > 0) {
        let sum = rhs[i];
        for (let j = 0; j < i; j++) sum -= A[i][j] * rhs[j];
        rhs[i] = sum / piv;
      }
    }
    meanModels = Math.ceil(rhs[n - 1] / attacksPerModel);
  } else {
    meanModels = evDmgPerModel > 0 ? Math.ceil(totalW / evDmgPerModel) : 500000;
  }

  return {
    weapon,
    mods,
    innateLethal,
    attacksPerModel,
    effectiveRange,
    rfActive,
    frfsrfActive,
    coverApplies,
    hitReq,
    woundReq,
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
    evDmgPerUnsaved,
    evWoundsTotal,
    evDevWounds,
    evUnsaved,
    evDmgPerShot,
    evDmgPerModel,
    shotsPerWound: evDmgPerShot > 0 ? 1 / evDmgPerShot : Infinity,
    totalW,
    useOverkillDP,
    meanModels,
    woundDmgPMF,
    killProb,
    dmgDistribution,
    solveConfidence,
  };
}

export function computeHobbyStats(models, attacker, target, engine, mode, paintPace = "tabletop") {
  const boxes = Math.ceil(models / attacker.boxSize);
  const usd = boxes * attacker.boxPrice;
  const pts = models * attacker.pts;
  const totalDice = models * engine.attacksPerModel;
  const diceLbs = (totalDice * GRAMS_PER_DIE) / 453.592;
  const chessexCubes = totalDice / 36;
  const buckets = totalDice / DICE_PER_BUCKET;

  const paceHours = (PAINT_PACES[paintPace] || PAINT_PACES.tabletop).hours;
  const paintHours = models * paceHours * attacker.paintFactor;
  const paintYearsAt5 = paintHours / (5 * 52);
  const nulnPots = Math.max(1, Math.ceil((models * attacker.paintFactor) / INFANTRY_PER_NULN_POT));

  const aDiaIn = attacker.baseMm / 25.4;
  const tDiaIn = target.baseMm / 25.4;
  const areaPerModelSqIn = 0.8660254 * aDiaIn * aDiaIn;
  const areaSqIn = models * areaPerModelSqIn;
  const areaSqFt = areaSqIn / SQIN_PER_SQFT;
  const tablePct = (areaSqIn / TABLE_AREA_SQIN) * 100;

  const rangeRingIn = mode === "melee" ? (1 + aDiaIn) : engine.effectiveRange;
  const innerR = tDiaIn / 2;
  const outerR = innerR + rangeRingIn + aDiaIn / 2;
  const ringArea = Math.PI * (outerR * outerR - innerR * innerR);
  const maxFitModels = Math.max(1, Math.floor(ringArea / areaPerModelSqIn));
  const fitsInRange = models <= maxFitModels;

  let usdJoke;
  if (usd < 100) usdJoke = "Cheaper than a Combat Patrol. Showoff.";
  else if (usd < 400) usdJoke = "About one unpainted centerpiece box.";
  else if (usd < 1200) usdJoke = "A nice couch, sacrificed for plastic.";
  else if (usd < 3000) usdJoke = "Honda Civic down payment, in miniature.";
  else if (usd < 8000) usdJoke = "Literally Warlord Titan money.";
  else if (usd < 25000) usdJoke = "A small wedding or used sedan.";
  else usdJoke = "Congrats, you're a GW regional distributor.";

  return {
    boxes, usd, pts, totalDice, diceLbs, chessexCubes, buckets,
    paintHours, paintYearsAt5, nulnPots,
    areaSqFt, tablePct, maxFitModels, fitsInRange, rangeRingIn,
    usdJoke,
  };
}

// =========================================================================
// SCORING & VERDICT TIERS
// =========================================================================
export function scoreGuess(guess, exact) {
  const g = Math.max(1, Math.round(guess));
  const e = Math.max(1, Math.round(exact));
  const relErr = Math.abs(g - e) / e;
  const logErr = Math.abs(Math.log(g / e));
  const points = g === e ? 1000 : Math.round(1000 * Math.exp(-1.6 * logErr));
  const diff = g - e;

  let tier, stamp, emoji, subtext;
  if (relErr <= 0.08 || g === e) {
    tier = "bullseye";
    stamp = "BULLSEYE!";
    emoji = "🎯";
    subtext = g === e ? "DEAD ON THE NUMBER" : `WITHIN ${Math.max(1, Math.round(relErr * 100))}%`;
  } else if (relErr <= 0.25) {
    tier = "close";
    stamp = "DIRECT HIT!";
    emoji = "🟨";
    subtext = diff < 0 ? `SHORT BY ${fmtNum(-diff)}` : `OVER BY ${fmtNum(diff)}`;
  } else if (g < e) {
    tier = "too_few";
    stamp = "TOO FEW!";
    emoji = "🟥";
    subtext = `SHORT BY ${fmtNum(-diff)}`;
  } else {
    tier = "overkill";
    stamp = "OVERKILL!";
    emoji = "🟧";
    subtext = `OVER BY ${fmtNum(diff)}`;
  }

  return { guess: g, exact: e, diff, relErr, logErr, points, tier, stamp, emoji, subtext };
}

export function getRankForScore(score, maxScore = 5000) {
  const pct = maxScore > 0 ? score / maxScore : 0;
  return RANKS.find((r) => pct >= r.minPct) || RANKS[RANKS.length - 1];
}

// =========================================================================
// SEEDED PRNG & DAILY / ENDLESS GENERATORS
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

function pickFrom(pool, rng) {
  return pool[Math.floor(rng() * pool.length)];
}

export function computeSliderBounds(exact, rng) {
  const span = exact < 15
    ? Math.log(14)
    : exact < 100
      ? Math.log(18)
      : Math.log(24 + rng() * 14);
  // Keep exact answer strictly away from dead center (0.50) and edges
  const u = rng() < 0.5 ? 0.21 + rng() * 0.2 : 0.59 + rng() * 0.2;
  const min = Math.max(1, Math.floor(exact * Math.exp(-u * span)));
  const max = Math.max(min + 12, Math.ceil(exact * Math.exp((1 - u) * span)));
  const startFrac = 0.5;
  const startValue = clamp(Math.round(min * Math.pow(max / min, startFrac)), min, max);

  let smallStep, bigStep;
  if (exact < 15) { smallStep = 1; bigStep = 5; }
  else if (exact < 120) { smallStep = 5; bigStep = 25; }
  else if (exact < 500) { smallStep = 10; bigStep = 100; }
  else if (exact < 2500) { smallStep = 25; bigStep = 250; }
  else if (exact < 10000) { smallStep = 100; bigStep = 1000; }
  else { smallStep = 500; bigStep = 5000; }

  return { min, max, startValue, smallStep, bigStep, exactFrac: Math.log(exact / min) / Math.log(max / min) };
}

function makeRound(roundNum, title, attackerId, targetId, mode, mods, twistLabel, rng) {
  const attacker = ATTACKERS.find((a) => a.id === attackerId);
  const target = TARGETS.find((t) => t.id === targetId);
  const engine = buildEngine(attacker, target, mode, mods);
  const exact = engine.meanModels;
  const sliderBounds = computeSliderBounds(exact, rng);
  return {
    roundNum,
    title,
    attackerId,
    targetId,
    attacker,
    target,
    mode,
    mods: { ...engine.mods },
    twistLabel,
    exact,
    sliderBounds,
    engine,
  };
}

export function generateDailyRun(dateStr = getTodayDateStr()) {
  const rng = mulberry32(hashString("how-many-guardsmen::" + dateStr));
  const usedAtk = new Set();
  const usedTgt = new Set();

  const pickAtk = (ids) => {
    const avail = ids.filter((id) => !usedAtk.has(id));
    const choice = pickFrom(avail.length ? avail : ATTACKERS.map((a) => a.id).filter((id) => !usedAtk.has(id)), rng);
    usedAtk.add(choice);
    return choice;
  };
  const pickTgt = (ids) => {
    const avail = ids.filter((id) => !usedTgt.has(id));
    const choice = pickFrom(avail.length ? avail : TARGETS.map((t) => t.id).filter((id) => !usedTgt.has(id)), rng);
    usedTgt.add(choice);
    return choice;
  };

  // Round 1: Warm-up
  const r1Atk = pickAtk(["cadian", "termagant", "intercessor", "ork_boy", "fire_warrior"]);
  const r1Tgt = pickTgt(["marine", "guilliman", "deathwing"]);
  const r1Mode = r1Atk === "ork_boy" && rng() < 0.5 ? "melee" : "ranged";
  const r1Mods = defaultMods();
  const r1 = makeRound(1, "Warm-Up Skirmish", r1Atk, r1Tgt, r1Mode, r1Mods, r1Mode === "melee" ? "BAYONETS!" : null, rng);

  // Round 2: Classic Horde vs Boss
  const r2Atk = pickAtk(["cadian", "gretchin", "krieg", "termagant"]);
  const r2Tgt = pickTgt(["angron", "guo", "nightbringer", "mortarion"]);
  const r2Mods = defaultMods();
  const r2 = makeRound(2, "Horde vs. Boss", r2Atk, r2Tgt, "ranged", r2Mods, null, rng);

  // Round 3: Twist Round
  const twistTypes = ["bayonets", "rf", "lethal", "frfsrf"];
  const twist = pickFrom(twistTypes, rng);
  let r3Atk, r3Tgt, r3Mode = "ranged", r3Mods = defaultMods(), r3Label = null;
  if (twist === "bayonets") {
    r3Atk = pickAtk(["krieg", "cadian", "ork_boy", "custodian"]);
    r3Mode = "melee";
    r3Label = "FIX BAYONETS!";
  } else if (twist === "rf") {
    r3Atk = pickAtk(["cadian", "fire_warrior", "krieg", "necron_warrior", "ork_boy"]);
    r3Mods.rf = true;
    r3Label = "RAPID FIRE";
  } else if (twist === "frfsrf") {
    r3Atk = pickAtk(["cadian", "fire_warrior", "krieg", "necron_warrior", "ork_boy"]);
    r3Mods.rf = true;
    r3Mods.frfsrf = true;
    r3Label = "FIRST RANK, FIRE!";
  } else {
    r3Atk = pickAtk(["cadian", "gretchin", "termagant", "intercessor", "ork_boy"]);
    r3Mods.lethal = true;
    r3Label = "LETHAL HITS";
  }
  r3Tgt = pickTgt(["angron", "mortarion", "deathwing", "nightbringer", "guo", "guilliman", "castellan"]);
  const r3 = makeRound(3, "Twist Round", r3Atk, r3Tgt, r3Mode, r3Mods, r3Label, rng);

  // Round 4: Cross-Faction Wildcard
  const r4Atk = pickAtk(ATTACKERS.map((a) => a.id));
  const r4Tgt = pickTgt(["baneblade", "castellan", "stompa", "guo", "nightbringer", "deathwing", "angron"]);
  const r4Mode = rng() < 0.45 ? "melee" : "ranged";
  const r4Mods = defaultMods();
  let r4Label = r4Mode === "melee" ? "BAYONETS!" : null;
  if (r4Mode === "ranged" && ATTACKERS.find((a) => a.id === r4Atk).ranged.rf > 0 && rng() < 0.5) {
    r4Mods.rf = true;
    r4Label = "RAPID FIRE";
  }
  const r4 = makeRound(4, "Wildcard Brawl", r4Atk, r4Tgt, r4Mode, r4Mods, r4Label, rng);

  // Round 5: Colossal Finale
  const r5Atk = pickAtk(["cadian", "gretchin", "krieg", "termagant", "ork_boy", "fire_warrior", "necron_warrior"]);
  const r5Tgt = pickTgt(["warlord", "stompa", "baneblade", "castellan", "mortarion"]);
  const r5Mods = defaultMods();
  const r5Mode = r5Atk === "ork_boy" && rng() < 0.5 ? "melee" : "ranged";
  let r5Label = r5Mode === "melee" ? "BAYONETS!" : null;
  if (r5Mode === "ranged" && rng() < 0.45) {
    if (ATTACKERS.find((a) => a.id === r5Atk).ranged.rf > 0) {
      r5Mods.rf = true;
      r5Label = "RAPID FIRE";
    } else {
      r5Mods.lethal = true;
      r5Label = "LETHAL HITS";
    }
  }
  const r5 = makeRound(5, "Colossal Finale", r5Atk, r5Tgt, r5Mode, r5Mods, r5Label, rng);

  return {
    dateStr,
    dayNumber: dayNumberFromDate(dateStr),
    rounds: [r1, r2, r3, r4, r5],
  };
}

export function generateEndlessRound(rng = Math.random, prevKey = "") {
  let atk, tgt, key;
  for (let i = 0; i < 8; i++) {
    atk = pickFrom(ATTACKERS, rng);
    tgt = pickFrom(TARGETS, rng);
    key = `${atk.id}:${tgt.id}`;
    if (key !== prevKey) break;
  }
  const mode = rng() < 0.35 ? "melee" : "ranged";
  const mods = defaultMods();
  let twistLabel = mode === "melee" ? "BAYONETS!" : null;
  if (mode === "ranged" && rng() < 0.45) {
    if (atk.ranged.rf > 0 && rng() < 0.65) {
      mods.rf = true;
      twistLabel = "RAPID FIRE";
      if (rng() < 0.35) {
        mods.frfsrf = true;
        twistLabel = "FIRST RANK, FIRE!";
      }
    } else {
      mods.lethal = true;
      twistLabel = "LETHAL HITS";
    }
  } else if (rng() < 0.2) {
    mods.takeAim = true;
    twistLabel = (twistLabel ? twistLabel + " · " : "") + "+1 HIT";
  }
  return makeRound(0, "Endless Brawl", atk.id, tgt.id, mode, mods, twistLabel, rng);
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
