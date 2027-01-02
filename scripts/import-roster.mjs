#!/usr/bin/env node
// Deterministic Dakkle v2 importer:
// Reads wn-mitch/40kdc-data (pinned SHA) + data/roster-spec.json + data/overrides.json
// + optional retail MSRP snapshot (set RETAIL_SUGGEST_URL to refresh)
// Outputs data/roster-11e.json (zero GW rules prose).

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { UNITS as V1_UNITS } from "../data.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const DEFAULT_40KDC_PATH = process.env.KDC_DATA_DIR || path.join(REPO_ROOT, ".cache", "40kdc-data");
const RETAIL_SUGGEST_URL = process.env.RETAIL_SUGGEST_URL || "";
const RETAIL_SNAPSHOT_PATH =
  process.env.RETAIL_SNAPSHOT_PATH || path.join(REPO_ROOT, ".cache", "retail-snapshot.json");
const ROSTER_SPEC_PATH = path.join(REPO_ROOT, "data", "roster-spec.json");
const OVERRIDES_PATH = path.join(REPO_ROOT, "data", "overrides.json");
const OUT_PATH = path.join(REPO_ROOT, "data", "roster-11e.json");

const args = process.argv.slice(2);
const refreshPrices = args.includes("--refresh-prices");
const sourceIdx = args.indexOf("--source");
const sourceDir = sourceIdx >= 0 && args[sourceIdx + 1] ? args[sourceIdx + 1] : DEFAULT_40KDC_PATH;

const V1_BY_ID = new Map(V1_UNITS.map((u) => [u.id, u]));

const KNOWN_BOX_SIZES = {
  // Exact 2026 GW kit model counts where 40kdc unit size differs from box count or needs certainty
  cadian: 10,
  gretchin: 11, // 10 Gretchin + 1 Runtherd kit; adjusted in MSRP note if needed
  termagant: 10,
  krieg: 10,
  fire_warrior: 10,
  ork_boy: 10,
  necron_warrior: 10,
  intercessor: 10,
  deathwing: 5,
  hearthkyn: 10,
  einhyr: 5,
  banshee: 5,
  kabalite: 10,
  sister: 10,
  skitarii: 10,
  paladin: 5,
  rubric: 10,
  carnifex: 2,
  crisis: 3,
  neophyte: 10,
  aberrant: 5,
  beserk: 5,
  harlequin: 6,
  incubi: 5,
  bullgryn: 3,
  thunderwolf: 3,
  sanguinary_guard: 3,
  noise_marine: 6,
  khorne_berzerker: 10,
  plague_marine: 7,
  squighog: 4, // 3 Squighog Boyz + 1 Nob on Smasha Squig
  kroot: 10,
};

function norm(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[’\u2019`]/g, "'")
    .trim();
}

function round(n, digits = 2) {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function getGitSha(dir) {
  try {
    return execSync("git rev-parse HEAD", { cwd: dir, encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
}

function load40kdc(root) {
  const coreDir = path.join(root, "data", "core");
  const enrDir = path.join(root, "data", "enrichment");
  if (!fs.existsSync(coreDir)) {
    throw new Error(`40kdc-data core directory not found: ${coreDir}`);
  }
  const factions = fs
    .readdirSync(coreDir)
    .filter((f) => !f.startsWith("_") && fs.statSync(path.join(coreDir, f)).isDirectory())
    .sort();

  const units = [];
  const weapons = new Map();
  const comps = new Map();
  const abils = new Map();

  for (const f of factions) {
    const up = path.join(coreDir, f, "units.json");
    if (fs.existsSync(up)) {
      for (const u of JSON.parse(fs.readFileSync(up, "utf8"))) {
        units.push({ ...u, _faction: f });
      }
    }
    const wp = path.join(coreDir, f, "weapons.json");
    if (fs.existsSync(wp)) {
      for (const w of JSON.parse(fs.readFileSync(wp, "utf8"))) {
        weapons.set(w.id, w);
      }
    }
    const cp = path.join(coreDir, f, "unit-compositions.json");
    if (fs.existsSync(cp)) {
      for (const c of JSON.parse(fs.readFileSync(cp, "utf8"))) {
        comps.set(`${f}:${c.unit_id}`, c);
        if (!comps.has(c.unit_id)) comps.set(c.unit_id, c);
      }
    }
  }

  // Load ALL enrichment faction directories into a single map (divergent chapters store abilities separately).
  if (fs.existsSync(enrDir)) {
    for (const f of fs.readdirSync(enrDir).sort()) {
      const ap = path.join(enrDir, f, "abilities.json");
      if (!fs.existsSync(ap)) continue;
      const j = JSON.parse(fs.readFileSync(ap, "utf8"));
      for (const a of j.abilities || j) {
        if (a && a.ability_id) abils.set(a.ability_id, a);
      }
    }
  }

  return { units, weapons, comps, abils, factions, sha: getGitSha(root) };
}

function pickPrimaryProfile(unit, comp) {
  const profiles = unit.profiles || [];
  if (profiles.length === 0) throw new Error(`Unit ${unit.id} has no profiles`);
  if (profiles.length === 1) return { profile: profiles[0], note: null };

  // Composite named centerpiece: Szarekh carries the unit statline; Triarchal Menhirs are ablative companion models.
  if (unit.id === "the-silent-king") {
    const szarekh = profiles.find((p) => norm(p.name).includes("szarekh")) || profiles[0];
    return {
      profile: szarekh,
      note: "Primary Szarekh profile (unit includes 2x Triarchal Menhir, 5W each).",
    };
  }

  const stock = comp?.loadout?.stock || [];
  const counts = new Map();
  for (const s of stock) {
    counts.set(norm(s.model), (counts.get(norm(s.model)) || 0) + Number(s.models || 1));
  }

  // Prefer non-leader rank-and-file model with highest stock count.
  const ranked = profiles
    .map((p) => ({
      profile: p,
      isLeader:
        Boolean(p.is_leader_model) ||
        /exarch|sergeant|klaivex|sorcerer|nob|leader|alpha|champion|bone.?ead|lead player/i.test(
          p.name || ""
        ),
      count: counts.get(norm(p.name)) || 0,
    }))
    .sort((a, b) => {
      if (a.isLeader !== b.isLeader) return a.isLeader ? 1 : -1;
      if (a.count !== b.count) return b.count - a.count;
      return 0;
    });

  return {
    profile: ranked[0].profile,
    note: `Rank-and-file profile selected: ${ranked[0].profile.name} (from ${profiles.map((p) => p.name).join(" / ")})`,
  };
}

function parseKeywords(rawKeywords) {
  const out = {
    anti: [],
    assault: false,
    blast: 0,
    cleave: 0,
    closeQuarters: false,
    devastatingWounds: false,
    extraAttacks: false,
    hazardous: false,
    heavy: false,
    ignoresCover: false,
    indirectFire: false,
    lance: false,
    lethalHits: false,
    melta: 0,
    oneShot: false,
    precision: false,
    psychic: false,
    rf: 0,
    sustainedHits: 0,
    sustainedExcluded: null,
    sustainedRequired: null,
    torrent: false,
    twinLinked: false,
    labels: [],
  };

  for (const kw of rawKeywords || []) {
    const id = kw.keyword_id;
    const p = kw.parameters || {};
    switch (id) {
      case "anti":
        if (p.target_keyword && p.threshold) {
          out.anti.push({ keyword: String(p.target_keyword), threshold: Number(p.threshold) });
          out.labels.push(`Anti-${p.target_keyword} ${p.threshold}+`);
        }
        break;
      case "assault":
        out.assault = true;
        out.labels.push("Assault");
        break;
      case "blast": {
        const v = Number(p.value ?? 1);
        out.blast = Math.max(out.blast, v);
        out.labels.push(v > 1 ? `Blast ${v}` : "Blast");
        break;
      }
      case "cleave": {
        const v = Number(p.value ?? 1);
        out.cleave = Math.max(out.cleave, v);
        out.labels.push(`Cleave ${v}`);
        break;
      }
      case "close-quarters":
      case "pistol":
        if (!out.closeQuarters) out.labels.push("Close-Quarters");
        out.closeQuarters = true;
        break;
      case "devastating-wounds":
        out.devastatingWounds = true;
        out.labels.push("Dev Wounds");
        break;
      case "extra-attacks":
        out.extraAttacks = true;
        out.labels.push("Extra Attacks");
        break;
      case "hazardous":
        out.hazardous = true;
        out.labels.push("Hazardous");
        break;
      case "heavy":
        out.heavy = true;
        out.labels.push("Heavy");
        break;
      case "ignores-cover":
        out.ignoresCover = true;
        out.labels.push("Ignores Cover");
        break;
      case "indirect-fire":
        out.indirectFire = true;
        out.labels.push("Indirect Fire");
        break;
      case "lance":
        out.lance = true;
        out.labels.push("Lance");
        break;
      case "lethal-hits":
        out.lethalHits = true;
        out.labels.push("Lethal Hits");
        break;
      case "melta": {
        const v = Number(p.value ?? 2);
        out.melta = Math.max(out.melta, v);
        out.labels.push(`Melta ${v}`);
        break;
      }
      case "one-shot":
        out.oneShot = true;
        out.labels.push("One Shot");
        break;
      case "precision":
        out.precision = true;
        out.labels.push("Precision");
        break;
      case "psychic":
        out.psychic = true;
        out.labels.push("Psychic");
        break;
      case "rapid-fire": {
        const v = Number(p.value ?? 1);
        out.rf = Math.max(out.rf, v);
        out.labels.push(`Rapid Fire ${v}`);
        break;
      }
      case "sustained-hits": {
        const v = p.value ?? 1;
        out.sustainedHits = typeof v === "string" ? v : Number(v);
        if (Array.isArray(p.excluded_target_keywords) && p.excluded_target_keywords.length) {
          out.sustainedExcluded = p.excluded_target_keywords.map(String);
        }
        if (Array.isArray(p.required_target_keywords_any) && p.required_target_keywords_any.length) {
          out.sustainedRequired = p.required_target_keywords_any.map(String);
        }
        out.labels.push(`Sustained Hits ${v}`);
        break;
      }
      case "torrent":
        out.torrent = true;
        out.labels.push("Torrent");
        break;
      case "twin-linked":
        out.twinLinked = true;
        out.labels.push("Twin-Linked");
        break;
      default:
        out.labels.push(id);
        break;
    }
  }
  return out;
}

function aggregateStockWeapons(unit, comp, weaponsMap, isCompositeUnit) {
  const stock = comp?.loadout?.stock || [];
  const itemTotals = new Map();
  let totalStockModels = 0;

  if (stock.length > 0) {
    for (const group of stock) {
      totalStockModels += Number(group.models || 1);
      for (const it of group.items || []) {
        itemTotals.set(it.id, (itemTotals.get(it.id) || 0) + Number(it.count || 1));
      }
    }
  } else {
    totalStockModels = 1;
    for (const wid of unit.weapon_ids || []) {
      itemTotals.set(wid, (itemTotals.get(wid) || 0) + 1);
    }
  }

  const divisor = isCompositeUnit ? 1 : Math.max(1, totalStockModels);
  const ranged = [];
  const melee = [];
  const skippedWargear = [];

  for (const [itemId, totalCount] of itemTotals.entries()) {
    const w = weaponsMap.get(itemId);
    if (!w) {
      skippedWargear.push(itemId);
      continue;
    }
    const copies = round(totalCount / divisor, 4);
    const profiles = w.profiles || [];
    const rangedProfiles = [];
    const meleeProfiles = [];

    for (const p of profiles) {
      const stats = p.stats || {};
      const isMelee = p.range === "Melee" || (stats.WS != null && stats.BS == null);
      if (isMelee) meleeProfiles.push(p);
      else rangedProfiles.push(p);
    }

    const pushProfile = (targetArr, list, phase) => {
      const modeGroup = list.length > 1 ? w.id : null;
      for (const p of list) {
        const stats = p.stats || {};
        const kw = parseKeywords(p.keywords);
        const skillRaw = phase === "melee" ? stats.WS : stats.BS;
        const skill = kw.torrent && skillRaw == null ? 0 : Number(skillRaw ?? 4);
        const entry = {
          id: w.id,
          name: p.name || w.name,
          weaponName: w.name,
          phase,
          copies,
          stockCount: totalCount,
          stockModels: totalStockModels,
          modeGroup,
          range: phase === "melee" ? 1 : Number(p.range || 0),
          attacks: typeof stats.A === "string" ? stats.A : Number(stats.A ?? 1),
          skill,
          s: Number(stats.S ?? 1),
          ap: Math.abs(Number(stats.AP ?? 0)),
          dmg: String(stats.D ?? 1),
          rf: kw.rf,
          blast: kw.blast,
          cleave: kw.cleave,
          melta: kw.melta,
          sustainedHits: kw.sustainedHits,
          sustainedExcluded: kw.sustainedExcluded,
          sustainedRequired: kw.sustainedRequired,
          lethalHits: kw.lethalHits,
          devastatingWounds: kw.devastatingWounds,
          twinLinked: kw.twinLinked,
          torrent: kw.torrent,
          heavy: kw.heavy,
          assault: kw.assault,
          closeQuarters: kw.closeQuarters,
          ignoresCover: kw.ignoresCover,
          indirectFire: kw.indirectFire,
          hazardous: kw.hazardous,
          lance: kw.lance,
          extraAttacks: kw.extraAttacks,
          oneShot: kw.oneShot,
          precision: kw.precision,
          psychic: kw.psychic,
          anti: kw.anti,
          keywordLabels: kw.labels,
        };
        targetArr.push(entry);
      }
    };

    pushProfile(ranged, rangedProfiles, "ranged");
    pushProfile(melee, meleeProfiles, "melee");
  }

  return { ranged, melee, skippedWargear, totalStockModels, stockItemIds: new Set(itemTotals.keys()) };
}

function mergeReroll(cur, curScope, nextSubset, nextScope) {
  const rank = (r) => (r === "all" ? 2 : r === "ones" ? 1 : 0);
  if (!cur || rank(nextSubset) > rank(cur)) {
    return { subset: nextSubset, scope: nextScope };
  }
  if (rank(nextSubset) === rank(cur) && curScope !== "all" && nextScope !== curScope) {
    return { subset: cur, scope: "all" };
  }
  return { subset: cur, scope: curScope };
}

function applyDslNode(node, traits, contextScope = "all") {
  if (!node || typeof node !== "object") return;
  if (node.type === "sequence" && Array.isArray(node.steps)) {
    for (const s of node.steps) applyDslNode(s, traits, contextScope);
    return;
  }
  if (node.type === "conditional" && node.effect) {
    const cond = node.condition;
    // Skip leader/attachment/battle-shock/damaged/army-faction/charge-only conditional quirks here
    if (cond?.type === "attachment") return;
    if (cond?.type === "wounds") return;
    if (cond?.type === "army-faction") return;
    if (cond?.type === "happened") return;
    if (cond?.type === "strength") return;
    if (cond?.type === "closest") return;
    if (cond?.type === "matches") return;
    if (cond?.type === "attack-is") {
      const at = cond.parameters?.attack_type;
      if (at === "ranged" || at === "melee") {
        applyDslNode(node.effect, traits, at);
      }
      return;
    }
    if (cond?.type === "phase-is") {
      const ph = cond.parameters?.phase;
      if (ph === "shooting") applyDslNode(node.effect, traits, "ranged");
      else if (ph === "fight") applyDslNode(node.effect, traits, "melee");
      return;
    }
    if (cond?.type === "attack-compare") {
      const p = cond.parameters || {};
      if (p.left?.stat === "S" && p.comparison === "gt" && p.right?.stat === "T") {
        if (
          node.effect?.type === "roll-modifier" &&
          node.effect?.modifier?.roll === "wound" &&
          node.effect?.modifier?.operation === "subtract"
        ) {
          traits.minus1ToWoundIfSGtT = true;
        }
      }
      return;
    }
    return;
  }

  switch (node.type) {
    case "invulnerable-save": {
      const val = Number(node.modifier?.invuln_sv || 0);
      if (val > 0 && (!traits.wargearInvuln || val < traits.wargearInvuln)) {
        traits.wargearInvuln = val;
      }
      break;
    }
    case "feel-no-pain": {
      const val = Number(node.modifier?.threshold || 0);
      if (val <= 0) break;
      if (node.modifier?.against === "mortal") {
        if (!traits.fnpVsMortal || val < traits.fnpVsMortal) traits.fnpVsMortal = val;
      } else {
        if (!traits.fnp || val < traits.fnp) traits.fnp = val;
      }
      break;
    }
    case "damage-reduction": {
      if (node.modifier?.reduction === "half") traits.dmgMod = "halve";
      else if (node.modifier?.reduction === "minus1" && traits.dmgMod === "none") traits.dmgMod = "minus1";
      break;
    }
    case "stat-modifier": {
      const m = node.modifier || {};
      if (m.stat === "D" && m.operation === "subtract" && Number(m.value) === 1 && traits.dmgMod === "none") {
        traits.dmgMod = "minus1";
      } else if (m.stat === "W" && m.operation === "set" && node.target === "this-model") {
        const nextW = Number(m.value || 0);
        if (nextW > 0 && (!traits.wargearWounds || nextW > traits.wargearWounds)) {
          traits.wargearWounds = nextW;
        }
      }
      break;
    }
    case "roll-modifier": {
      const m = node.modifier || {};
      if (
        contextScope === "melee" &&
        m.roll === "hit" &&
        m.operation === "subtract" &&
        Number(m.value) >= 1 &&
        node.target === "attacker"
      ) {
        traits.minus1ToHitInMelee = true;
      }
      break;
    }
    case "re-roll": {
      const m = node.modifier || {};
      const subset =
        m.subset === "ones" ? "ones" : m.subset === "failed" || m.subset === "all" ? "all" : null;
      if (!subset) break;
      if (m.roll === "hit") {
        const merged = mergeReroll(traits.rerollHit, traits.rerollHitScope, subset, contextScope);
        traits.rerollHit = merged.subset;
        traits.rerollHitScope = merged.scope;
      } else if (m.roll === "wound") {
        const merged = mergeReroll(traits.rerollWound, traits.rerollWoundScope, subset, contextScope);
        traits.rerollWound = merged.subset;
        traits.rerollWoundScope = merged.scope;
      }
      break;
    }
    case "ignore-modifiers": {
      const m = node.modifier || {};
      if (m.what === "rolls" && Array.isArray(m.rolls) && m.rolls.includes("hit")) {
        traits.ignoreHitMods = true;
      }
      if (
        m.what === "characteristics" &&
        Array.isArray(m.stats) &&
        (m.stats.includes("WS") || m.stats.includes("BS"))
      ) {
        traits.ignoreSkillMods = true;
      }
      break;
    }
    default:
      break;
  }
}

function parsePassiveTraits(unit, abilsMap, stockItemIds) {
  const traits = {
    stealth: false,
    fightsFirst: false,
    fnp: 0,
    fnpVsMortal: 0,
    dmgMod: "none",
    minus1ToWoundIfSGtT: false,
    minus1ToHitInMelee: false,
    ignoreHitMods: false,
    ignoreSkillMods: false,
    rerollHit: null,
    rerollHitScope: "all",
    rerollWound: null,
    rerollWoundScope: "all",
    wargearInvuln: 0,
    wargearWounds: 0,
    traitLabels: [],
    parsedAbilityIds: [],
  };

  for (const raw of unit.ability_ids || []) {
    const aid = typeof raw === "string" ? raw : raw.id;
    const wargear = typeof raw === "object" ? raw.wargear : null;
    const value = typeof raw === "object" ? raw.value : null;

    if (wargear && !stockItemIds.has(wargear)) continue;

    if (aid === "stealth") {
      traits.stealth = true;
      traits.parsedAbilityIds.push(aid);
      continue;
    }
    if (aid === "fights-first") {
      traits.fightsFirst = true;
      traits.parsedAbilityIds.push(aid);
      continue;
    }
    if (aid === "feel-no-pain") {
      const v = Number(value || 0);
      if (v > 0 && (!traits.fnp || v < traits.fnp)) traits.fnp = v;
      traits.parsedAbilityIds.push(`feel-no-pain:${v}`);
      continue;
    }

    const a = abilsMap.get(aid);
    if (!a || a.behavior !== "passive" || !a.effect) continue;
    const before = JSON.stringify({
      fnp: traits.fnp,
      fnpM: traits.fnpVsMortal,
      dm: traits.dmgMod,
      m1w: traits.minus1ToWoundIfSGtT,
      m1h: traits.minus1ToHitInMelee,
      ih: traits.ignoreHitMods,
      is: traits.ignoreSkillMods,
      rh: traits.rerollHit,
      rw: traits.rerollWound,
      wi: traits.wargearInvuln,
      ww: traits.wargearWounds,
    });
    applyDslNode(a.effect, traits, "all");
    const after = JSON.stringify({
      fnp: traits.fnp,
      fnpM: traits.fnpVsMortal,
      dm: traits.dmgMod,
      m1w: traits.minus1ToWoundIfSGtT,
      m1h: traits.minus1ToHitInMelee,
      ih: traits.ignoreHitMods,
      is: traits.ignoreSkillMods,
      rh: traits.rerollHit,
      rw: traits.rerollWound,
      wi: traits.wargearInvuln,
      ww: traits.wargearWounds,
    });
    if (before !== after) traits.parsedAbilityIds.push(aid);
  }

  // Known core passive fallback check: Redemptor duty-eternal has -1 Damage in 11th? No, wait — we only set what DSL declares!
  if (traits.stealth) traits.traitLabels.push("Stealth");
  if (traits.fightsFirst) traits.traitLabels.push("Fights First");
  if (traits.fnp > 0) traits.traitLabels.push(`FNP ${traits.fnp}+`);
  if (traits.fnpVsMortal > 0) traits.traitLabels.push(`FNP ${traits.fnpVsMortal}+ vs MW`);
  if (traits.dmgMod === "halve") traits.traitLabels.push("Half Dmg");
  else if (traits.dmgMod === "minus1") traits.traitLabels.push("-1 Dmg");
  if (traits.minus1ToWoundIfSGtT) traits.traitLabels.push("-1 Wound (S>T)");
  if (traits.minus1ToHitInMelee) traits.traitLabels.push("-1 Hit (Melee)");
  if (traits.ignoreHitMods) traits.traitLabels.push("Ignore Hit Mods");
  if (traits.rerollHit)
    traits.traitLabels.push(`RR ${traits.rerollHit === "ones" ? "1s" : "Hit"} (${traits.rerollHitScope})`);
  if (traits.rerollWound)
    traits.traitLabels.push(
      `RR ${traits.rerollWound === "ones" ? "1s" : "Wound"} (${traits.rerollWoundScope})`
    );
  if (traits.wargearInvuln > 0) traits.traitLabels.push(`WG ${traits.wargearInvuln}++`);
  if (traits.wargearWounds > 0) traits.traitLabels.push(`WG W${traits.wargearWounds}`);

  return traits;
}

function selectBasePointsTier(unit, isCompositeUnit) {
  const tiers = unit.points || [];
  if (!tiers.length) return { unitCost: 0, unitModels: 1, pts: 0, tierNote: "missing-points" };

  const firstCopy = tiers.filter((t) => t.unit_count_min == null || Number(t.unit_count_min) <= 1);
  const pool = firstCopy.length ? firstCopy : tiers;
  const sorted = [...pool].sort((a, b) => Number(a.models || 1) - Number(b.models || 1));
  const best = sorted[0];
  const models = Number(best.models || 1);
  const cost = Number(best.cost || 0);
  const pts = isCompositeUnit ? cost : round(cost / Math.max(1, models), 2);
  return {
    unitCost: cost,
    unitModels: isCompositeUnit ? 1 : models,
    rawModels: models,
    pts,
    hasCopyScaling: tiers.some((t) => Number(t.unit_count_min || 1) > 1),
  };
}

function extractBaseMm(unit, override, v1Unit) {
  if (override?.baseMm) return { baseMm: override.baseMm, baseSource: "override" };
  const b = unit.base_size_mm;
  if (b?.shape === "round" && b.diameter > 0) {
    return { baseMm: Number(b.diameter), baseSource: "40kdc-round" };
  }
  if (b?.shape === "oval" && (b.width > 0 || b.length > 0)) {
    return { baseMm: Math.max(Number(b.width || 0), Number(b.length || 0)), baseSource: "40kdc-oval" };
  }
  if (v1Unit?.baseMm) {
    return {
      baseMm: v1Unit.baseMm,
      baseSource: b?.shape === "hull" ? "v1-hull-fallback" : "v1-missing-fallback",
    };
  }
  return { baseMm: 32, baseSource: "default" };
}

function scoreProductMatch(product, query) {
  const title = norm(product.title);
  const ptype = norm(product.product_type || "");
  if (
    /(paint|spray|brush|primer|book|codex|novel|datacards|dice|transfer|bag|foam|magazine|white dwarf|starter set|combat patrol|battleforce|boarding patrol|task force|kill team:.*starter|bundle|terrain|card sleeve|index:|upgrade|sprue|bits|sponsons|accessories|pre-owned|used\b|painted)/i.test(
      title
    )
  ) {
    return -100;
  }
  if (ptype && /paint|book|supply|accessor/i.test(ptype)) return -50;
  const qTokens = norm(query)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2);
  let score = 0;
  if (title.includes(norm(query))) score += 20;
  for (const t of qTokens) {
    if (title.includes(t)) score += 6;
  }
  if (/warhammer 40k|40,000|40k/i.test(title + " " + (product.tags || ""))) score += 4;
  // Prefer base kit over unrelated expansions
  score -= Math.max(0, title.length - 40) * 0.05;
  return score;
}

async function fetchRetailMsrp(query) {
  const url = `${RETAIL_SUGGEST_URL}?q=${encodeURIComponent(query)}&resources[type]=product&resources[limit]=8`;
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Dakkle-v2-Research-Importer/1.0 (+https://dakkle.cloud.run)",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return { query, status: `http-${res.status}`, msrp: null };
    const data = await res.json();
    const products = data?.resources?.results?.products || [];
    if (!products.length) return { query, status: "no-results", msrp: null };

    const ranked = products
      .map((p) => ({ p, score: scoreProductMatch(p, query) }))
      .sort((a, b) => b.score - a.score);
    const best = ranked[0];
    if (best.score < 8) {
      return {
        query,
        status: "low-confidence",
        topTitle: best.p.title,
        score: round(best.score, 2),
        msrp: null,
      };
    }
    const compareAt = parseFloat(best.p.compare_at_price || best.p.compare_at_price_max || "0");
    const sale = parseFloat(best.p.price || best.p.price_max || "0");
    let msrp = null;
    let method = null;
    if (compareAt > 0 && compareAt >= sale) {
      msrp = round(compareAt, 2);
      method = "compare_at_price";
    } else if (sale > 0) {
      msrp = round(sale / 0.85, 2);
      method = "sale_div_0.85_est";
    }
    return {
      query,
      status: msrp ? "ok" : "no-price",
      matchedTitle: best.p.title,
      handle: best.p.handle,
      url: best.p.url ? new URL(best.p.url, RETAIL_SUGGEST_URL).href : null,
      compareAtPrice: compareAt > 0 ? round(compareAt, 2) : null,
      salePrice: sale > 0 ? round(sale, 2) : null,
      msrp,
      method,
      score: round(best.score, 2),
    };
  } catch (err) {
    return { query, status: "error", error: String(err?.message || err), msrp: null };
  }
}

function assertZeroGwProse(roster) {
  const forbiddenKeys = new Set([
    "description",
    "rules_text",
    "flavor",
    "lore",
    "ability_text",
    "text",
    "html",
  ]);
  let violations = 0;
  const walk = (obj, trail) => {
    if (!obj || typeof obj !== "object") return;
    if (Array.isArray(obj)) {
      obj.forEach((v, i) => walk(v, `${trail}[${i}]`));
      return;
    }
    for (const [k, v] of Object.entries(obj)) {
      if (forbiddenKeys.has(k)) {
        console.error(`PROSE KEY VIOLATION at ${trail}.${k}`);
        violations++;
      }
      if (typeof v === "string" && v.length > 220) {
        console.error(`LONG STRING VIOLATION (${v.length} chars) at ${trail}.${k}`);
        violations++;
      }
      walk(v, `${trail}.${k}`);
    }
  };
  walk(roster, "root");
  if (violations > 0) {
    throw new Error(`Zero-GW-prose guard failed with ${violations} violations`);
  }
}

async function main() {
  const spec = JSON.parse(fs.readFileSync(ROSTER_SPEC_PATH, "utf8"));
  const overridesDoc = JSON.parse(fs.readFileSync(OVERRIDES_PATH, "utf8"));
  const overrides = overridesDoc.units || {};

  let retailSnapshot = { fetchedAt: null, source: RETAIL_SUGGEST_URL || "manual", entries: {} };
  if (fs.existsSync(RETAIL_SNAPSHOT_PATH)) {
    retailSnapshot = JSON.parse(fs.readFileSync(RETAIL_SNAPSHOT_PATH, "utf8"));
  }

  if (refreshPrices) {
    if (!RETAIL_SUGGEST_URL) {
      throw new Error("Set RETAIL_SUGGEST_URL to use --refresh-prices");
    }
    console.log(`Refreshing US MSRP snapshot via ${RETAIL_SUGGEST_URL} ...`);
    const entries = {};
    let hits = 0;
    let skippedManual = 0;
    let misses = 0;
    for (const s of spec.units) {
      const ov = overrides[s.id];
      if (ov?.boxPrice && ov?.priceSource?.startsWith("manual")) {
        entries[s.id] = { status: "manual-override", msrp: ov.boxPrice, method: ov.priceSource };
        skippedManual++;
        continue;
      }
      const query = s.retailQuery || s["40kdcName"];
      const res = await fetchRetailMsrp(query);
      entries[s.id] = res;
      if (res.status === "ok") hits++;
      else misses++;
      await sleep(250);
    }
    retailSnapshot = {
      fetchedAt: new Date().toISOString(),
      source: `${RETAIL_SUGGEST_URL} (compare_at_price = US MSRP)`,
      stats: { total: spec.units.length, hits, skippedManual, misses },
      entries,
    };
    fs.mkdirSync(path.dirname(RETAIL_SNAPSHOT_PATH), { recursive: true });
    fs.writeFileSync(RETAIL_SNAPSHOT_PATH, JSON.stringify(retailSnapshot, null, 2) + "\n");
    console.log(
      `Saved retail snapshot: ${hits} live MSRP hits, ${skippedManual} manual FW, ${misses} misses/fallback`
    );
  }

  const dc = load40kdc(sourceDir);
  console.log(
    `Loaded 40kdc-data (${dc.sha.slice(0, 7)}): ${dc.units.length} units, ${dc.weapons.size} weapons, ${dc.comps.size} comps, ${dc.abils.size} abilities`
  );

  const byName = new Map();
  for (const u of dc.units) {
    const k = norm(u.name);
    if (!byName.has(k)) byName.set(k, []);
    byName.get(k).push(u);
  }

  const outUnits = [];
  const summary = {
    matched: 0,
    invulnOverrides: 0,
    wargearInvulns: 0,
    wargearWounds: 0,
    priceSources: {},
    baseSources: {},
    heightSources: {},
    skippedWargearTotal: [],
  };

  for (const s of spec.units) {
    const candidates = byName.get(norm(s["40kdcName"])) || [];
    const dcUnit = s["40kdcFaction"]
      ? candidates.find((c) => c._faction === s["40kdcFaction"]) || candidates[0]
      : candidates[0];
    if (!dcUnit) throw new Error(`40kdc-data missing unit for ${s.id} ("${s["40kdcName"]}")`);

    const comp = dc.comps.get(`${dcUnit._faction}:${dcUnit.id}`) || dc.comps.get(dcUnit.id);
    const v1Unit = V1_BY_ID.get(s.id) || null;
    const ov = overrides[s.id] || {};
    const isCompositeUnit = dcUnit.id === "the-silent-king";

    const { profile, note: profileNote } = pickPrimaryProfile(dcUnit, comp);
    const { ranged, melee, skippedWargear, totalStockModels, stockItemIds } = aggregateStockWeapons(
      dcUnit,
      comp,
      dc.weapons,
      isCompositeUnit
    );
    const traits = parsePassiveTraits(dcUnit, dc.abils, stockItemIds);
    const ptsTier = selectBasePointsTier(dcUnit, isCompositeUnit);

    if (skippedWargear.length) {
      summary.skippedWargearTotal.push({ id: s.id, items: skippedWargear });
    }

    // Invuln resolution priority: explicit override > best(profile.invuln_sv, wargearInvuln)
    const rawProfileInvuln = Number(profile.invuln_sv || 0);
    let invuln = rawProfileInvuln;
    if (traits.wargearInvuln > 0 && (!invuln || traits.wargearInvuln < invuln)) {
      invuln = traits.wargearInvuln;
      summary.wargearInvulns++;
    }
    let invulnScope = "all";
    let invulnSource =
      traits.wargearInvuln > 0 && invuln === traits.wargearInvuln ? "40kdc-wargear-dsl" : "40kdc-profile";
    if (ov.invuln !== undefined) {
      invuln = ov.invuln;
      invulnScope = ov.invulnScope || "all";
      invulnSource = "override";
      summary.invulnOverrides++;
    }

    // Wounds resolution: slabshield / wargear W modifier overrides base model W
    let wounds = Number(profile.W || 1);
    let woundsSource = "40kdc-profile";
    if (traits.wargearWounds > 0 && traits.wargearWounds !== wounds) {
      wounds = traits.wargearWounds;
      woundsSource = "40kdc-wargear-dsl";
      summary.wargearWounds++;
    }

    // Box size
    const boxSize =
      ov.boxSize ??
      KNOWN_BOX_SIZES[s.id] ??
      (v1Unit?.boxSize ||
        (dcUnit.model_count?.min === 1 && dcUnit.model_count?.max === 1 ? 1 : ptsTier.rawModels));

    // MSRP resolution: manual override > live retail snapshot > v1 fallback
    const retailEntry = retailSnapshot.entries?.[s.id];
    let boxPrice = v1Unit?.boxPrice ?? 60;
    let priceSource = "v1-fallback";
    if (ov.boxPrice != null) {
      boxPrice = ov.boxPrice;
      priceSource = ov.priceSource || "override";
    } else if (retailEntry?.status === "ok" && retailEntry.msrp > 0) {
      boxPrice = retailEntry.msrp;
      priceSource = retailEntry.method === "compare_at_price" ? "retail-msrp-live" : "retail-sale-est";
    }

    // Height & base
    const { baseMm, baseSource } = extractBaseMm(dcUnit, ov, v1Unit);
    let heightIn = v1Unit?.heightIn ?? Math.max(1.0, round(baseMm / 25.4, 1));
    let heightSource = "v1-fallback";
    if (ov.heightIn != null) {
      heightIn = ov.heightIn;
      heightSource = "override-measured";
    } else if (!v1Unit?.heightIn) {
      heightSource = "base-estimate";
    }

    summary.priceSources[priceSource] = (summary.priceSources[priceSource] || 0) + 1;
    summary.baseSources[baseSource] = (summary.baseSources[baseSource] || 0) + 1;
    summary.heightSources[heightSource] = (summary.heightSources[heightSource] || 0) + 1;

    const unitKeywords = [...new Set([...(dcUnit.keywords || []), ...(dcUnit.faction_keywords || [])])];
    const maxSquadSize = isCompositeUnit
      ? 1
      : Math.max(1, Number(dcUnit.model_count?.max || ptsTier.rawModels || 1));

    const entry = {
      id: s.id,
      doodleId: s.doodleId,
      name: s.name,
      shortName: s.shortName,
      plural: s.plural,
      faction: s.faction,
      tier: s.tier,
      isBig: s.isBig,
      unique: s.unique,
      boss: s.boss,
      maxSquadSize,
      t: Number(profile.T || 3),
      sv: Number(profile.Sv || 6),
      invuln,
      invulnScope,
      invulnRangedOnly: invulnScope === "ranged",
      m: Number(profile.M || 6),
      ld: Number(profile.Ld || 7),
      oc: Number(profile.OC || 1),
      wounds,
      fnp: traits.fnp,
      fnpVsMortal: traits.fnpVsMortal,
      dmgMod: traits.dmgMod,
      pts: ptsTier.pts,
      unitCost: ptsTier.unitCost,
      unitModels: ptsTier.unitModels,
      hasCopyScaling: ptsTier.hasCopyScaling,
      boxSize,
      boxPrice,
      baseMm,
      heightIn,
      keywords: unitKeywords,
      factionKeywords: dcUnit.faction_keywords || [],
      traits: {
        stealth: traits.stealth,
        fightsFirst: traits.fightsFirst,
        fnp: traits.fnp,
        fnpVsMortal: traits.fnpVsMortal,
        dmgMod: traits.dmgMod,
        minus1ToWoundIfSGtT: traits.minus1ToWoundIfSGtT,
        minus1ToHitInMelee: traits.minus1ToHitInMelee,
        ignoreHitMods: traits.ignoreHitMods,
        ignoreSkillMods: traits.ignoreSkillMods,
        rerollHit: traits.rerollHit,
        rerollHitScope: traits.rerollHitScope,
        rerollWound: traits.rerollWound,
        rerollWoundScope: traits.rerollWoundScope,
        labels: traits.traitLabels,
      },
      hookSingular: s.hookSingular,
      hookPlural: s.hookPlural,
      paintFactor: s.paintFactor,
      projectile: s.projectile,
      accent: s.accent,
      epicTitle: s.epicTitle,
      boiSingular: s.boiSingular,
      boiPlural: s.boiPlural,
      ranged,
      melee,
      provenance: {
        source: "40kdc-data",
        sourceSha: dc.sha,
        dataslate: dcUnit.game_version?.dataslate || "unknown",
        edition: dcUnit.game_version?.edition || "11th",
        unitId: dcUnit.id,
        factionId: dcUnit._faction,
        primaryProfile: profile.name,
        profileNote,
        stockModels: totalStockModels,
        isCompositeUnit,
        skippedWargear,
        parsedAbilityIds: traits.parsedAbilityIds,
        raw40kdcInvuln: rawProfileInvuln,
        invulnSource,
        woundsSource,
        priceSource,
        retailMatchedTitle: retailEntry?.matchedTitle || null,
        baseSource,
        heightSource,
        overrideReason: ov.reason || null,
        mfmId: (dcUnit.external_refs || []).find((r) => r.namespace === "mfm")?.id || null,
      },
    };
    outUnits.push(entry);
    summary.matched++;
  }

  const output = {
    schemaVersion: "2.0.0",
    generatedAt: new Date().toISOString(),
    attribution: {
      label: "Powered by 40kdc-data",
      url: "https://40kdc.alpacasoft.dev",
      license: "CC BY 4.0",
      sourceSha: dc.sha,
      dataslate: "2026-12-09",
      edition: "11th",
      retailSource: retailSnapshot.source,
      retailFetchedAt: retailSnapshot.fetchedAt,
    },
    stats: {
      totalUnits: outUnits.length,
      replaced: spec.replacedUnits,
      ...summary,
    },
    units: outUnits,
  };

  assertZeroGwProse(output);
  fs.writeFileSync(OUT_PATH, JSON.stringify(output, null, 2) + "\n");
  console.log(`Wrote ${OUT_PATH} (${outUnits.length} units)`);
  console.log("Summary:", JSON.stringify(summary, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
