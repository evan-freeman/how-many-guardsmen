#!/usr/bin/env node
// Dakkle v2 Verification & Audit Suite:
// 1. Hygiene, schema, and zero-GW-prose checks on data/roster-11e.json
// 2. Optional --verify-mfm: cross-checks all 72 units against official Dec 9, 2026 MFM v1.7
//    embedded on https://40k-rules.warhammer-community.com/en/<faction>
// 3. 18 deterministic unit tests covering every Dec 9, 2026 11th-Ed Core Rules v1.7 rule
// 4. Full 72-unit v1 -> v2 diff table
// 5. 12-matchup win-rate shift report comparing v1 engine.js vs rules/engine-11e.js

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { UNITS as V1_UNITS } from "../data.js";
import { simulateDuel } from "../engine.js";
import {
  evaluateWeaponV2,
  selectActiveWeaponsV2,
  simulateDuelV2,
  applyDamageV2,
} from "../rules/engine-11e.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const ROSTER_PATH = path.join(REPO_ROOT, "data", "roster-11e.json");
const SPEC_PATH = path.join(REPO_ROOT, "data", "roster-spec.json");

const verifyMfm = process.argv.includes("--verify-mfm");
const jsonOutIdx = process.argv.indexOf("--json-out");
const jsonOutPath = jsonOutIdx >= 0 ? process.argv[jsonOutIdx + 1] : null;

const roster = JSON.parse(fs.readFileSync(ROSTER_PATH, "utf8"));
const rosterSpec = JSON.parse(fs.readFileSync(SPEC_PATH, "utf8"));
const SPEC_BY_ID = new Map(rosterSpec.units.map((u) => [u.id, u]));
const V2_BY_ID = new Map(roster.units.map((u) => [u.id, u]));
const V1_BY_ID = new Map(V1_UNITS.map((u) => [u.id, u]));

const FACTION_TO_MFM_SLUG = {
  "adepta-sororitas": "adepta-sororitas",
  "adeptus-astartes": "space-marines",
  "adeptus-custodes": "adeptus-custodes",
  "adeptus-mechanicus": "adeptus-mechanicus",
  "adeptus-titanicus": "titan-legions",
  aeldari: "aeldari",
  "agents-of-the-imperium": "imperial-agents",
  "astra-militarum": "astra-militarum",
  "black-templars": "black-templars",
  "blood-angels": "blood-angels",
  "chaos-daemons": "chaos-daemons",
  "chaos-knights": "chaos-knights",
  "chaos-space-marines": "chaos-space-marines",
  "dark-angels": "dark-angels",
  "death-guard": "death-guard",
  drukhari: "drukhari",
  "emperors-children": "emperors-children",
  "genestealer-cults": "genestealer-cults",
  "grey-knights": "grey-knights",
  "imperial-knights": "imperial-knights",
  "leagues-of-votann": "leagues-of-votann",
  necrons: "necrons",
  orks: "orks",
  "space-wolves": "space-wolves",
  "tau-empire": "tau-empire",
  "thousand-sons": "thousand-sons",
  "titanicus-traitoris": "chaos-titan-legions",
  tyranids: "tyranids",
  "world-eaters": "world-eaters",
};

function normName(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[’\u2019`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function approx(a, b, tol = 1e-6, msg = "") {
  if (Math.abs(a - b) > tol) {
    throw new Error(`${msg} (expected ${b}, got ${a}, tol ${tol})`);
  }
}

// =========================================================================
// 1. HYGIENE & SCHEMA CHECK
// =========================================================================
export function runHygieneChecks() {
  const issues = [];
  if (roster.units.length !== 72) issues.push(`Expected 72 units, got ${roster.units.length}`);
  if (V2_BY_ID.has("gargant"))
    issues.push("Retired homebrew unit 'gargant' must not exist in roster-v2.json");
  if (!V2_BY_ID.has("gargantuan_squiggoth")) issues.push("Replacement unit 'gargantuan_squiggoth' missing");
  if (roster.attribution?.label !== "Powered by 40kdc-data")
    issues.push("Missing 'Powered by 40kdc-data' attribution label");
  if (roster.attribution?.url !== "https://40kdc.alpacasoft.dev")
    issues.push("Missing 40kdc.alpacasoft.dev attribution URL");

  const forbiddenKeys = new Set([
    "description",
    "rules_text",
    "flavor",
    "lore",
    "ability_text",
    "text",
    "html",
  ]);
  let proseViolations = 0;
  const walk = (node, trail) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach((v, i) => walk(v, `${trail}[${i}]`));
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      if (forbiddenKeys.has(k)) {
        proseViolations++;
        issues.push(`Forbidden prose key: ${trail}.${k}`);
      }
      if (typeof v === "string" && v.length > 220) {
        proseViolations++;
        issues.push(`String >220 chars at ${trail}.${k} (${v.length})`);
      }
      walk(v, `${trail}.${k}`);
    }
  };
  walk(roster, "root");

  for (const u of roster.units) {
    if (!(u.pts > 0)) issues.push(`${u.id}: invalid pts ${u.pts}`);
    if (!(u.unitCost > 0)) issues.push(`${u.id}: invalid unitCost ${u.unitCost}`);
    if (!(u.boxPrice > 0)) issues.push(`${u.id}: invalid boxPrice ${u.boxPrice}`);
    if (!(u.wounds >= 1)) issues.push(`${u.id}: invalid wounds ${u.wounds}`);
    if (!(u.t >= 1)) issues.push(`${u.id}: invalid T ${u.t}`);
    if (!(u.sv >= 2 && u.sv <= 7)) issues.push(`${u.id}: invalid Sv ${u.sv}`);
    if (!u.melee?.length) issues.push(`${u.id}: missing melee weapon`);
    if (!u.doodleId) issues.push(`${u.id}: expected doodleId`);
    if (!u.provenance?.sourceSha) issues.push(`${u.id}: missing sourceSha`);
  }

  return { ok: issues.length === 0, proseViolations, issues };
}

// =========================================================================
// 2. OFFICIAL DEC 9, 2026 MFM v1.7 VERIFIER
// =========================================================================
function parseMfmPointsFromHtml(html) {
  const map = new Map();
  // Parse rendered HTML tags (main-army entries appear before Assigned Agents duplicates).
  const re =
    /(?:<div[^>]*dark:bg-slate-800[^>]*>|<span[^>]*keep-all text-xl[^>]*>)([^<]+)(?:<\/div>|<\/span>)[\s\S]{0,900}?<li><span>[^<]*<\/span><span[^>]*>(?:[▲▼]\s*\([+-]?\d+\)\s*)?([\d,]+)\s*pts<\/span><\/li>/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const rawName = m[1]
      .replace(/&#x27;/g, "'")
      .replace(/&rsquo;/g, "'")
      .replace(/&amp;/g, "&");
    const cost = Number(m[2].replace(/,/g, ""));
    const k = normName(rawName);
    if (!map.has(k)) map.set(k, cost);
  }
  return map;
}

async function runMfmVerification() {
  const slugsNeeded = new Set();
  for (const u of roster.units) {
    const s = FACTION_TO_MFM_SLUG[u.provenance?.factionId] || "space-marines";
    slugsNeeded.add(s);
    if (u.provenance?.factionId === "adeptus-astartes") {
      // Divergent chapter units can appear under chapter pages or space-marines
      slugsNeeded.add("dark-angels");
      slugsNeeded.add("blood-angels");
      slugsNeeded.add("space-wolves");
      slugsNeeded.add("black-templars");
    }
  }

  const pageMaps = new Map();
  for (const slug of [...slugsNeeded].sort()) {
    const url = `https://40k-rules.warhammer-community.com/en/${slug}`;
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Dakkle-v2-MFM-Verifier/1.0" },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) {
        pageMaps.set(slug, { ok: false, status: res.status, map: new Map() });
        continue;
      }
      const html = await res.text();
      pageMaps.set(slug, { ok: true, status: res.status, map: parseMfmPointsFromHtml(html) });
    } catch (err) {
      pageMaps.set(slug, { ok: false, error: String(err?.message || err), map: new Map() });
    }
  }

  let matched = 0;
  let mismatched = 0;
  let unverified = 0;
  const rows = [];

  for (const u of roster.units) {
    const slug = FACTION_TO_MFM_SLUG[u.provenance?.factionId];
    const searchSlugs = [slug];
    if (u.provenance?.factionId === "adeptus-astartes") {
      searchSlugs.push("dark-angels", "blood-angels", "space-wolves", "black-templars");
    }
    const specName = SPEC_BY_ID.get(u.id)?.["40kdcName"];
    const namesToTry = [...(specName ? [normName(specName)] : []), normName(u.plural), normName(u.name)];
    if (u.id === "fire_warrior") namesToTry.unshift("strike team");
    if (u.id === "ork_boy") namesToTry.unshift("boyz");
    if (u.id === "harlequin") namesToTry.unshift("troupe");
    if (u.id === "custodian") namesToTry.unshift("custodian guard sodality", "custodian guard");
    if (u.id === "intercessor") namesToTry.unshift("intercessor squad");
    if (u.id === "deathwing") namesToTry.unshift("deathwing knights");
    if (u.id === "baneblade") namesToTry.unshift("baneblade");
    if (u.id === "paladin") namesToTry.unshift("paladin squad");
    if (u.id === "carnifex") namesToTry.unshift("carnifexes");
    if (u.id === "crisis") namesToTry.unshift("crisis starscythe battlesuits");
    if (u.id === "bullgryn") namesToTry.unshift("bullgryn squad");
    if (u.id === "beserk") namesToTry.unshift("cthonian beserks");
    if (u.id === "squighog") namesToTry.unshift("squighog boyz");
    if (u.id === "nightbringer") namesToTry.unshift("c'tan shard of the nightbringer");
    if (u.id === "lion") namesToTry.unshift("lion el'jonson");
    if (u.id === "silent_king") namesToTry.unshift("the silent king");
    if (u.id === "swarmlord") namesToTry.unshift("the swarmlord");
    if (u.id === "lord_of_skulls") namesToTry.unshift("khorne lord of skulls");
    if (u.id === "sister") namesToTry.unshift("battle sisters squad");
    if (u.id === "termagant") namesToTry.unshift("termagants");
    if (u.id === "gretchin") namesToTry.unshift("gretchin");
    if (u.id === "krieg") namesToTry.unshift("death korps of krieg");
    if (u.id === "incubi") namesToTry.unshift("incubi");
    if (u.id === "aberrant") namesToTry.unshift("aberrants");
    if (u.id === "banshee") namesToTry.unshift("howling banshees");
    if (u.id === "redemptor") namesToTry.unshift("redemptor dreadnought");
    if (u.id === "leman_russ") namesToTry.unshift("leman russ battle tank");

    let mfmCost = null;
    let foundSlug = null;
    for (const s of searchSlugs) {
      const p = pageMaps.get(s);
      if (!p?.ok) continue;
      for (const n of namesToTry) {
        if (p.map.has(n)) {
          mfmCost = p.map.get(n);
          foundSlug = s;
          break;
        }
      }
      if (mfmCost != null) break;
    }

    if (mfmCost == null) {
      unverified++;
      rows.push({ id: u.id, status: "unverified", slug, v2UnitCost: u.unitCost, mfmCost: null });
    } else if (mfmCost === u.unitCost) {
      matched++;
      rows.push({ id: u.id, status: "match", slug: foundSlug, v2UnitCost: u.unitCost, mfmCost });
    } else {
      mismatched++;
      rows.push({ id: u.id, status: "mismatch", slug: foundSlug, v2UnitCost: u.unitCost, mfmCost });
    }
  }

  return { matched, mismatched, unverified, slugsFetched: pageMaps.size, rows };
}

// =========================================================================
// 3. 18 DETERMINISTIC 11TH-ED CORE RULES v1.7 UNIT TESTS
// =========================================================================
function makeDummyUnit(overrides = {}) {
  return {
    id: overrides.id || "dummy",
    t: 4,
    sv: 3,
    invuln: 0,
    invulnScope: "all",
    wounds: 2,
    fnp: 0,
    fnpVsMortal: 0,
    dmgMod: "none",
    keywords: ["Infantry"],
    traits: {},
    ranged: [],
    melee: [],
    provenance: { stockModels: 1 },
    ...overrides,
  };
}

function makeDummyWeapon(overrides = {}) {
  return {
    id: "w",
    name: "Test Weapon",
    phase: "ranged",
    copies: 1,
    range: 24,
    attacks: 2,
    skill: 3,
    s: 4,
    ap: 0,
    dmg: "1",
    rf: 0,
    blast: 0,
    cleave: 0,
    melta: 0,
    sustainedHits: 0,
    lethalHits: false,
    devastatingWounds: false,
    twinLinked: false,
    torrent: false,
    heavy: false,
    assault: false,
    closeQuarters: false,
    ignoresCover: false,
    indirectFire: false,
    hazardous: false,
    lance: false,
    extraAttacks: false,
    oneShot: false,
    anti: [],
    ...overrides,
  };
}

export function runRulesUnitTests() {
  const tests = [];
  const add = (name, fn) => {
    try {
      const detail = fn() || "ok";
      tests.push({ name, pass: true, detail });
    } catch (err) {
      tests.push({ name, pass: false, detail: String(err?.message || err) });
    }
  };

  add("1. Benefit of Cover modifies BS (-1 BS), NOT armor save", () => {
    const att = makeDummyUnit();
    const def = makeDummyUnit({ sv: 5 });
    const w = makeDummyWeapon({ skill: 3, ap: 0 });
    const noCov = evaluateWeaponV2(w, att, def, { phase: "ranged", mods: { cover: false } });
    const cov = evaluateWeaponV2(w, att, def, { phase: "ranged", mods: { cover: true } });
    approx(noCov.effectiveSkill, 3, 1e-6, "no-cover BS");
    approx(cov.effectiveSkill, 4, 1e-6, "cover BS must be 4+");
    approx(noCov.saveReq, cov.saveReq, 1e-6, "cover must NOT alter save characteristic");
    return `BS 3+ -> 4+, Sv ${cov.saveReq}+ unchanged`;
  });

  add("2. Cover (-1 BS) STACKS with -1 Hit roll modifier (effective -2)", () => {
    const att = makeDummyUnit();
    const def = makeDummyUnit();
    const w = makeDummyWeapon({ skill: 3 });
    const r = evaluateWeaponV2(w, att, def, { phase: "ranged", mods: { cover: true, hitPenalty: 1 } });
    approx(r.effectiveSkill, 4, 1e-6, "BS penalized to 4+");
    approx(r.hitRollMod, -1, 1e-6, "Hit roll mod is -1");
    // Combined hit probability = hitting on 5+ (2/6)
    approx(r.pNormHit + r.pCritHit, 2 / 6, 1e-6, "Stacked hit prob must be 2/6 (5+)");
    return "BS 3+ -> 4+ with -1 hit roll = 5+ (33.3%)";
  });

  add("3. Stealth Cover is IMMUNE to Ignores Cover (Dec 9 v1.7)", () => {
    const att = makeDummyUnit();
    const def = makeDummyUnit({ traits: { stealth: true } });
    const w = makeDummyWeapon({ skill: 3, ignoresCover: true });
    const r = evaluateWeaponV2(w, att, def, { phase: "ranged", mods: { cover: true } });
    assert(r.coverApplies === true, "Stealth cover must still apply vs Ignores Cover");
    approx(r.effectiveSkill, 4, 1e-6, "BS must still worsen 3+ -> 4+");
    return "Ignores Cover blocked by Stealth -> BS 4+";
  });

  add("4. Terrain Cover (non-Stealth) IS bypassed by Ignores Cover", () => {
    const att = makeDummyUnit();
    const def = makeDummyUnit({ traits: { stealth: false } });
    const w = makeDummyWeapon({ skill: 3, ignoresCover: true });
    const r = evaluateWeaponV2(w, att, def, { phase: "ranged", mods: { cover: true } });
    assert(r.coverApplies === false, "Terrain cover must be ignored");
    approx(r.effectiveSkill, 3, 1e-6, "BS stays 3+");
    return "Terrain cover bypassed -> BS 3+";
  });

  add("5. Blast X adds attacks unengaged & is blocked when engaged", () => {
    const att = makeDummyUnit({ keywords: ["Vehicle"] });
    const def = makeDummyUnit();
    const w = makeDummyWeapon({ attacks: 2, blast: 2 });
    const open = evaluateWeaponV2(w, att, def, { phase: "ranged", isEngaged: false, targetModels: 11 });
    const eng = evaluateWeaponV2(w, att, def, { phase: "ranged", isEngaged: true, targetModels: 11 });
    approx(open.attacks, 6, 1e-6, "2 + 2*floor(11/5) = 6");
    assert(eng.eligible === false && eng.reason === "blast-engaged", "Blast must be blocked when engaged");
    return "11 models: 6 attacks open, blocked when engaged";
  });

  add("6. Cleave X adds melee attacks per 5 target models", () => {
    const att = makeDummyUnit({ keywords: ["Monster"] });
    const def = makeDummyUnit();
    const w = makeDummyWeapon({ phase: "melee", range: 1, attacks: 6, cleave: 2 });
    const r = evaluateWeaponV2(w, att, def, { phase: "melee", isEngaged: true, targetModels: 15 });
    approx(r.attacks, 12, 1e-6, "6 + 2*3 = 12");
    return "15 models: 6 base + 6 Cleave = 12 attacks";
  });

  add("7. No BGNT in 11th Ed: non-CQ blocked on engaged Vehicle, CQ fires at 0 penalty", () => {
    const tank = makeDummyUnit({
      keywords: ["Vehicle"],
      ranged: [
        makeDummyWeapon({ id: "cannon", skill: 3, attacks: 4, s: 10, ap: 2, dmg: "3", closeQuarters: false }),
        makeDummyWeapon({ id: "stubber", skill: 3, attacks: 2, s: 4, ap: 0, dmg: "1", closeQuarters: true }),
      ],
    });
    const def = makeDummyUnit();
    const active = selectActiveWeaponsV2(tank, def, { phase: "ranged", isEngaged: true });
    assert(active.length === 1 && active[0].weapon.id === "stubber", "Only CQ weapon may fire while engaged");
    approx(active[0].effectiveSkill, 3, 1e-6, "CQ fires at 0 penalty (BS 3+)");
    return "Cannon blocked while engaged; CQ stubber fires at BS 3+";
  });

  add("8. Unengaged non-Vehicle picks CQ OR non-CQ; Vehicle fires BOTH", () => {
    const rifle = makeDummyWeapon({ id: "rifle", closeQuarters: false, attacks: 2 });
    const pistol = makeDummyWeapon({ id: "pistol", closeQuarters: true, attacks: 1 });
    const inf = makeDummyUnit({ keywords: ["Infantry"], ranged: [rifle, pistol] });
    const veh = makeDummyUnit({ keywords: ["Vehicle"], ranged: [rifle, pistol] });
    const def = makeDummyUnit();
    const infSel = selectActiveWeaponsV2(inf, def, { phase: "ranged", isEngaged: false });
    const vehSel = selectActiveWeaponsV2(veh, def, { phase: "ranged", isEngaged: false });
    assert(infSel.length === 1 && infSel[0].weapon.id === "rifle", "Infantry must choose 1 group");
    assert(vehSel.length === 2, "Vehicle fires both CQ and non-CQ when unengaged");
    return "Infantry: 1 group; Vehicle: 2 weapons";
  });

  add("9. Hazardous fails on 1-2 (1/3): 1 MW Infantry vs 3 MW Monster/Vehicle", () => {
    const inf = makeDummyUnit({ keywords: ["Infantry"], fnp: 0 });
    const veh = makeDummyUnit({ keywords: ["Vehicle"], fnp: 0 });
    const def = makeDummyUnit();
    const w = makeDummyWeapon({ hazardous: true });
    const rInf = evaluateWeaponV2(w, inf, def, { phase: "ranged" });
    const rVeh = evaluateWeaponV2(w, veh, def, { phase: "ranged" });
    approx(rInf.expectedSelfMw, 1 / 3, 1e-6, "Infantry self MW = 1/3");
    approx(rVeh.expectedSelfMw, 1, 1e-6, "Vehicle self MW = 3/3 = 1.0");
    return "Infantry 0.333 MW/shot, Vehicle 1.000 MW/shot";
  });

  add("10. Dev Wounds 1-model cap & Custodes 5+ FNP vs Mortal Wounds", () => {
    const att = makeDummyUnit();
    const cust = V2_BY_ID.get("custodian");
    assert(cust.fnpVsMortal === 5, "Custodes must have fnpVsMortal = 5");
    const w = makeDummyWeapon({ attacks: 1, skill: 2, s: 10, ap: 4, dmg: "12", devastatingWounds: true });
    const r = evaluateWeaponV2(w, att, cust, { phase: "ranged" });
    // S10 vs T7 wounds on 3+: 3/6 normal wounds (3,4,5) hit 4++ invuln (3/6 fail), 1/6 crit Dev Wound (6) takes 5+++ MW FNP (4/6 keep).
    // Both normal and Dev Wound damage cap at target.wounds = 5 per hit.
    approx(r.keepMort, 4 / 6, 1e-6, "5+ FNP vs MW keeps 4/6");
    approx(r.saveReq, 4, 1e-6, "Custodian uses 4++ invuln vs AP4");
    approx(r.effNormDmg, 5, 1e-6, "Normal 12-dmg hit capped at 5W");
    const expectedExact = (5 / 6) * ((3 / 6) * (3 / 6) * 5 + (1 / 6) * 5 * (4 / 6));
    approx(r.expectedDamage, expectedExact, 1e-6, "Dev Wound capped at 5W * 4/6 FNP + capped normal wounds");
    return `EV=${r.expectedDamage.toFixed(3)} (effNorm=5W, Dev=5W*4/6 FNP)`;
  });

  add("11. Optional Lethal Hits auto-skips when Dev Wounds yields higher EV", () => {
    const att = makeDummyUnit();
    const def = makeDummyUnit({ t: 4, sv: 2, invuln: 2, wounds: 3 });
    const w = makeDummyWeapon({ s: 12, ap: 0, dmg: "3", lethalHits: true, devastatingWounds: true });
    const r = evaluateWeaponV2(w, att, def, { phase: "ranged" });
    assert(
      r.useLethal === false && r.lethalSkippedForDev === true,
      "Should skip Lethal Hits to fish for Dev Wounds"
    );
    return "Skipped Lethal Hits vs 2++ to fish for Dev Wounds (2+ to wound)";
  });

  add("12. Melta X added AFTER halve / -1 damage reduction (Dec 9 v1.7)", () => {
    assert(applyDamageV2(6, "halve", 2) === 5, "ceil(6/2)+2 must equal 5, not 4");
    assert(applyDamageV2(4, "minus1", 2) === 5, "max(1,4-1)+2 must equal 5");
    assert(applyDamageV2(1, "minus1", 2) === 3, "max(1,1-1)+2 must equal 3");
    return "Halve+Melta2: 6->5 (not 4); -1D+Melta2: 4->5";
  });

  add("13. Lance grants +1 to Wound on Charge turn only", () => {
    const att = makeDummyUnit();
    const def = makeDummyUnit({ t: 6 });
    const w = makeDummyWeapon({ phase: "melee", range: 1, s: 6, lance: true });
    const charge = evaluateWeaponV2(w, att, def, { phase: "melee", isChargeTurn: true });
    const grind = evaluateWeaponV2(w, att, def, { phase: "melee", isChargeTurn: false });
    approx(charge.effW, 3, 1e-6, "S6 vs T6 with Lance = 3+");
    approx(grind.effW, 4, 1e-6, "S6 vs T6 without Lance = 4+");
    return "Charge: 3+ to wound; subsequent: 4+";
  });

  add("14. Heavy grants +1 Hit in Shootout (stationary) & OFF on Clash T1", () => {
    const att = makeDummyUnit();
    const def = makeDummyUnit();
    const w = makeDummyWeapon({ skill: 4, heavy: true });
    const stat = evaluateWeaponV2(w, att, def, { phase: "ranged", stationary: true, isEngaged: false });
    const move = evaluateWeaponV2(w, att, def, { phase: "ranged", stationary: false, isEngaged: false });
    approx(stat.hitRollMod, 1, 1e-6, "Stationary Heavy = +1 Hit");
    approx(move.hitRollMod, 0, 1e-6, "Moved Heavy = 0 Hit");
    return "Stationary: +1 Hit (3+); Clash T1 move: 0 (4+)";
  });

  add("15. Anti-X Y+ lowers crit wound threshold only vs matching keyword", () => {
    const att = makeDummyUnit();
    const inf = makeDummyUnit({ keywords: ["Infantry"], t: 8 });
    const veh = makeDummyUnit({ keywords: ["Vehicle"], t: 8 });
    const w = makeDummyWeapon({
      s: 3,
      anti: [{ keyword: "Infantry", threshold: 4 }],
      devastatingWounds: true,
    });
    const rInf = evaluateWeaponV2(w, att, inf, { phase: "ranged" });
    const rVeh = evaluateWeaponV2(w, att, veh, { phase: "ranged" });
    approx(rInf.critW, 4, 1e-6, "Anti-Infantry 4+ lowers crit wound to 4+");
    approx(rVeh.critW, 6, 1e-6, "Non-matching target stays 6+");
    return "Vs Infantry: crit 4+; vs Vehicle: crit 6+";
  });

  add("16. Fights First strikes before non-FF melee contender", () => {
    const banshee = V2_BY_ID.get("banshee");
    const boy = V2_BY_ID.get("ork_boy");
    assert(banshee.traits.fightsFirst === true, "Banshee must have Fights First");
    const res = simulateDuelV2(
      { unit: banshee, count: 5 },
      { unit: boy, count: 5 },
      { engagement: "melee", trials: 300, seed: 42 }
    );
    assert(res.telemetry.fightsFirstEdges >= 300, "Every trial must trigger Fights First ordering on T1+");
    return `5 Banshees vs 5 Boyz (Melee Pit): ${(res.winRateA * 100).toFixed(1)}% win rate, ${res.telemetry.fightsFirstEdges} FF edges`;
  });

  add("17. invulnScope disables Void/Ion Shield in melee & Banshee 5++ at range", () => {
    const att = makeDummyUnit();
    const warlord = V2_BY_ID.get("warlord");
    const banshee = V2_BY_ID.get("banshee");
    const wRanged = makeDummyWeapon({ phase: "ranged", ap: 6 });
    const wMelee = makeDummyWeapon({ phase: "melee", range: 1, ap: 6 });
    const wlR = evaluateWeaponV2(wRanged, att, warlord, { phase: "ranged" });
    const wlM = evaluateWeaponV2(wMelee, att, warlord, { phase: "melee" });
    const baR = evaluateWeaponV2(wRanged, att, banshee, { phase: "ranged" });
    const baM = evaluateWeaponV2(wMelee, att, banshee, { phase: "melee" });
    approx(wlR.saveReq, 5, 1e-6, "Warlord 5++ vs ranged");
    assert(wlM.saveReq > 6, "Warlord loses 5++ in melee");
    assert(baR.saveReq > 6, "Banshee loses 5++ at range");
    approx(baM.saveReq, 5, 1e-6, "Banshee keeps 5++ in melee");
    return "Warlord 5++ R / none M; Banshee none R / 5++ M";
  });

  add("18. Gargantuan Squiggoth Walking Bastion ignores Cover BS & Hit roll penalties", () => {
    const sq = V2_BY_ID.get("gargantuan_squiggoth");
    const def = makeDummyUnit({ traits: { stealth: true } });
    const w = sq.ranged[0];
    const r = evaluateWeaponV2(w, sq, def, { phase: "ranged", mods: { cover: true, hitPenalty: 1 } });
    approx(r.bsPenalty, 0, 1e-6, "Walking Bastion ignores BS characteristic penalty");
    approx(r.hitRollMod, 0, 1e-6, "Walking Bastion ignores negative hit roll mod");
    return `Kannon ignores Stealth Cover & -1 Hit -> stays BS ${r.effectiveSkill}+`;
  });

  add("19. Hazardous self-damage hits live attacker pool & rerollHit returned", () => {
    const att = makeDummyUnit({
      id: "haz_test",
      keywords: ["Vehicle"],
      wounds: 6,
      traits: { rerollHit: "ones", rerollHitScope: "ranged" },
      ranged: [makeDummyWeapon({ id: "plasma", attacks: 4, skill: 4, hazardous: true })],
    });
    const pacifiedDef = makeDummyUnit({ id: "pacified", wounds: 10, t: 10, sv: 2, ranged: [], melee: [] });
    const ev = evaluateWeaponV2(att.ranged[0], att, pacifiedDef, { phase: "ranged" });
    assert(ev.rerollHit === "ones", `Expected rerollHit='ones', got ${ev.rerollHit}`);
    const sim = simulateDuelV2(
      { unit: att, count: 1 },
      { unit: pacifiedDef, count: 1 },
      { engagement: "shootout", trials: 200, maxTurns: 5, seed: 77 }
    );
    assert(sim.telemetry.hazardousFailsPerDuel > 0.5, "Hazardous should fail ~1.67 times across 5 turns");
    assert(sim.telemetry.hazardousSelfDmgPerDuel > 1.0, "Hazardous must damage live attacker pool");
    assert(
      sim.avgRemainingA < 0.85,
      `Attacker must lose wounds to Hazardous (remA=${sim.avgRemainingA.toFixed(3)})`
    );
    return `rerollHit=ones; selfDmg=${sim.telemetry.hazardousSelfDmgPerDuel.toFixed(2)} MW, remA=${(sim.avgRemainingA * 100).toFixed(1)}%`;
  });

  add("20. Melee Pit skips Close-Quarters ranged weapons completely", () => {
    const pShooter = makeDummyUnit({
      id: "p_a",
      wounds: 10,
      t: 4,
      sv: 6,
      ranged: [
        makeDummyWeapon({
          id: "uber_pistol",
          attacks: 20,
          skill: 2,
          s: 10,
          ap: 5,
          dmg: "5",
          closeQuarters: true,
        }),
      ],
      melee: [],
    });
    const pTarget = makeDummyUnit({ id: "p_b", wounds: 10, t: 4, sv: 6, ranged: [], melee: [] });
    const sim = simulateDuelV2(
      { unit: pShooter, count: 1 },
      { unit: pTarget, count: 1 },
      { engagement: "melee", trials: 100, maxTurns: 3, seed: 99 }
    );
    approx(sim.telemetry.normalDmgPerDuel, 0, 1e-6, "Melee Pit must deal 0 ranged CQ damage");
    approx(sim.avgRemainingB, 1, 1e-6, "Defender must take 0 damage from pistols in Melee Pit");
    return "0.00 ranged CQ damage in Melee Pit";
  });

  return tests;
}

// =========================================================================
// 4. FULL 72-UNIT V1 -> V2 DIFF TABLE
// =========================================================================
function buildUnitDiffTable() {
  return roster.units.map((u2) => {
    const u1 = V1_BY_ID.get(u2.id) || (u2.id === "gargantuan_squiggoth" ? V1_BY_ID.get("gargant") : null);
    return {
      id: u2.id,
      name: u2.name,
      replaces: u2.id === "gargantuan_squiggoth" ? "gargant" : null,
      pts: [u1?.pts ?? null, u2.pts],
      t: [u1?.t ?? null, u2.t],
      sv: [u1?.sv ?? null, u2.sv],
      invuln: [u1?.invuln ?? null, u2.invuln],
      invulnScope: u2.invulnScope,
      wounds: [u1?.wounds ?? null, u2.wounds],
      boxSize: [u1?.boxSize ?? null, u2.boxSize],
      boxPrice: [u1?.boxPrice ?? null, u2.boxPrice],
      heightIn: [u1?.heightIn ?? null, u2.heightIn],
      baseMm: [u1?.baseMm ?? null, u2.baseMm],
      priceSource: u2.provenance?.priceSource,
      invulnSource: u2.provenance?.invulnSource,
      overrideReason: u2.provenance?.overrideReason,
      traits: u2.traits?.labels || [],
    };
  });
}

// =========================================================================
// 5. 12-MATCHUP WIN-RATE SHIFT REPORT (v1 vs v2)
// =========================================================================
const BENCHMARK_MATCHUPS = [
  { id: "cadian_vs_intercessor", a: "cadian", countA: 20, b: "intercessor", countB: 5, eng: "clash" },
  { id: "cadian_vs_warlord", a: "cadian", countA: 500, b: "warlord", countB: 1, eng: "clash" },
  { id: "banshee_vs_intercessor", a: "banshee", countA: 5, b: "intercessor", countB: 5, eng: "melee" },
  { id: "avatar_vs_castellan", a: "avatar", countA: 1, b: "castellan", countB: 1, eng: "clash" },
  { id: "redemptor_vs_intercessor", a: "redemptor", countA: 1, b: "intercessor", countB: 10, eng: "clash" },
  { id: "stompa_vs_baneblade", a: "stompa", countA: 1, b: "baneblade", countB: 1, eng: "clash" },
  { id: "custodian_vs_angron", a: "custodian", countA: 5, b: "angron", countB: 1, eng: "melee" },
  { id: "hearthkyn_vs_ork_boy", a: "hearthkyn", countA: 10, b: "ork_boy", countB: 10, eng: "clash" },
  { id: "bullgryn_vs_berzerker", a: "bullgryn", countA: 3, b: "khorne_berzerker", countB: 5, eng: "melee" },
  { id: "sly_marbo_vs_sister", a: "sly_marbo", countA: 1, b: "sister", countB: 5, eng: "shootout" },
  {
    id: "wraithknight_vs_nightbringer",
    a: "wraithknight",
    countA: 1,
    b: "nightbringer",
    countB: 1,
    eng: "clash",
  },
  {
    id: "deathwing_vs_bloodthirster",
    a: "deathwing",
    countA: 5,
    b: "bloodthirster",
    countB: 1,
    eng: "melee",
  },
];

function runMatchupShifts() {
  const rows = [];
  for (const m of BENCHMARK_MATCHUPS) {
    const v1A = V1_BY_ID.get(m.a);
    const v1B = V1_BY_ID.get(m.b);
    const v2A = V2_BY_ID.get(m.a);
    const v2B = V2_BY_ID.get(m.b);
    const r1 = simulateDuel(
      { unit: v1A, count: m.countA },
      { unit: v1B, count: m.countB },
      { engagement: m.eng, mods: {} },
      { trials: 400, seed: 1337 }
    );
    const r2 = simulateDuelV2(
      { unit: v2A, count: m.countA },
      { unit: v2B, count: m.countB },
      { engagement: m.eng, mods: {}, trials: 400, seed: 1337 }
    );
    const v1WinA = r1.winRateA ?? r1.sideAWinRate ?? 0;
    const v2WinA = r2.winRateA;
    rows.push({
      id: m.id,
      label: `${m.countA} ${v2A.shortName} vs ${m.countB} ${v2B.shortName} (${m.eng})`,
      v1WinA: Math.round(v1WinA * 1000) / 10,
      v2WinA: Math.round(v2WinA * 1000) / 10,
      deltaPts: Math.round((v2WinA - v1WinA) * 1000) / 10,
      v2AvgTurns: Math.round(r2.avgTurns * 100) / 100,
      v2TimeOutPct: Math.round(r2.timeOutRate * 1000) / 10,
      v2Telemetry: r2.telemetry,
    });
  }
  return rows;
}

async function main() {
  const hygiene = runHygieneChecks();
  console.log("=== 1. HYGIENE & ZERO-GW-PROSE CHECK ===");
  console.log(hygiene.ok ? "PASS: 72 units, 0 GW prose violations" : `FAIL: ${hygiene.issues.join("; ")}`);

  const tests = runRulesUnitTests();
  const passed = tests.filter((t) => t.pass).length;
  console.log(`\n=== 2. 11TH-ED CORE RULES v1.7 UNIT TESTS (${passed}/${tests.length}) ===`);
  for (const t of tests) {
    console.log(`${t.pass ? "PASS" : "FAIL"}  ${t.name} -> ${t.detail}`);
  }

  let mfm = null;
  if (verifyMfm) {
    console.log("\n=== 3. OFFICIAL DEC 9, 2026 MFM v1.7 VERIFICATION ===");
    mfm = await runMfmVerification();
    console.log(
      `Slugs fetched: ${mfm.slugsFetched} | Match: ${mfm.matched} | Mismatch: ${mfm.mismatched} | Unverified: ${mfm.unverified}`
    );
    for (const r of mfm.rows.filter((x) => x.status !== "match")) {
      console.log(
        `  ${r.status.toUpperCase().padEnd(10)} ${r.id.padEnd(22)} slug=${r.slug} v2=${r.v2UnitCost} mfm=${r.mfmCost}`
      );
    }
  }

  const diff = buildUnitDiffTable();
  const changedPts = diff.filter((d) => d.pts[0] !== d.pts[1]).length;
  const changedInv = diff.filter((d) => d.invuln[0] !== d.invuln[1]).length;
  const changedW = diff.filter((d) => d.wounds[0] !== d.wounds[1]).length;
  const changedT = diff.filter((d) => d.t[0] !== d.t[1]).length;
  const changedPrice = diff.filter((d) => d.boxPrice[0] !== d.boxPrice[1]).length;
  console.log(`\n=== 4. 72-UNIT V1 -> V2 DIFF SUMMARY ===`);
  console.log(
    `Changed: pts=${changedPts}, T=${changedT}, W=${changedW}, invuln=${changedInv}, MSRP=${changedPrice}`
  );

  console.log(`\n=== 5. 12-MATCHUP WIN-RATE SHIFT (v1 engine.js -> v2 engine-v2.js) ===`);
  const shifts = runMatchupShifts();
  for (const s of shifts) {
    console.log(
      `  ${s.label.padEnd(48)} v1:${String(s.v1WinA).padStart(5)}% -> v2:${String(s.v2WinA).padStart(5)}% (${s.deltaPts >= 0 ? "+" : ""}${s.deltaPts} pts)`
    );
  }

  if (jsonOutPath) {
    fs.writeFileSync(
      jsonOutPath,
      JSON.stringify(
        {
          hygiene,
          tests,
          mfm,
          diffSummary: { changedPts, changedT, changedW, changedInv, changedPrice },
          diff,
          shifts,
        },
        null,
        2
      ) + "\n"
    );
    console.log(`\nWrote audit JSON to ${jsonOutPath}`);
  }

  if (!hygiene.ok || passed < tests.length) {
    process.exit(1);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
