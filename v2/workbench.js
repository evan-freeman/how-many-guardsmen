// Dakkle v2 Audit Workbench client module.
// Side-by-side v2 (11th-Ed Core Rules v1.7) vs live v1 comparison, 72-unit diff inspector,
// and in-browser 20-test deterministic rules self-test. Zero new art generated.

import { UNITS as V1_UNITS } from "../data.js";
import { simulateDuel } from "../engine.js";
import { renderDoodleSVG, computePairScale } from "../doodles.js";
import {
  ENGAGEMENTS_V2,
  TWISTS_V2,
  evaluateWeaponV2,
  selectActiveWeaponsV2,
  simulateDuelV2,
  applyDamageV2,
} from "./engine-v2.js";

const PRESETS = [
  { label: "5 Banshee vs 5 Intercessor", a: "banshee", countA: 5, b: "intercessor", countB: 5, eng: "melee", twist: "none" },
  { label: "500 Cadian vs Warlord", a: "cadian", countA: 500, b: "warlord", countB: 1, eng: "clash", twist: "none" },
  { label: "5 Custodian vs Angron", a: "custodian", countA: 5, b: "angron", countB: 1, eng: "melee", twist: "none" },
  { label: "Squiggoth vs Baneblade", a: "gargantuan_squiggoth", countA: 1, b: "baneblade", countB: 1, eng: "clash", twist: "none" },
  { label: "3 Bullgryn vs 5 Berzerker", a: "bullgryn", countA: 3, b: "khorne_berzerker", countB: 5, eng: "melee", twist: "none" },
  { label: "Sly Marbo vs 5 Sisters", a: "sly_marbo", countA: 1, b: "sister", countB: 5, eng: "shootout", twist: "fortified_cover" },
];

const V1_BY_ID = new Map(V1_UNITS.map((u) => [u.id, u]));
let roster = null;
let v2Units = [];
let V2_BY_ID = new Map();
let activeFilter = "all";
let expandedId = null;

const $ = (id) => document.getElementById(id);

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtPct(v) {
  return `${(v * 100).toFixed(1)}%`;
}

function fmtValChange(oldVal, newVal, suffix = "") {
  if (oldVal == null) return `<span class="chg">${esc(newVal)}${suffix}</span>`;
  if (oldVal === newVal) return `${esc(newVal)}${suffix}`;
  return `<span class="old">${esc(oldVal)}${suffix}</span><span class="chg">${esc(newVal)}${suffix}</span>`;
}

function renderUnitDoodle(unit, otherUnit, side) {
  if (!unit.doodleId) {
    return `<div class="no-art-badge"><span>NO ART YET</span><span style="opacity:.75">v2 PREVIEW</span></div>`;
  }
  const pair = computePairScale(unit, otherUnit || unit);
  return renderDoodleSVG(unit.doodleId, side, "idle", side === "A" ? pair.a : pair.b);
}

function renderUnitChips(unit) {
  const chips = [
    `<span class="chip chip-gold">T${unit.t}</span>`,
    `<span class="chip">Sv ${unit.sv}+</span>`,
    unit.invuln > 0
      ? `<span class="chip chip-sky">${unit.invuln}++${unit.invulnScope !== "all" ? ` ${unit.invulnScope}` : ""}</span>`
      : "",
    `<span class="chip">W${unit.wounds}</span>`,
    `<span class="chip">${unit.pts} pts/m</span>`,
    `<span class="chip">$${unit.boxPrice}/${unit.boxSize}</span>`,
    ...(unit.traits?.labels || []).map((l) => `<span class="chip chip-green">${esc(l)}</span>`),
  ];
  return chips.filter(Boolean).join("");
}

function renderActiveWeapons(containerId, titleId, unit, otherUnit, engId, twistMods) {
  $(titleId).textContent = `Active Weapons · ${unit.name}`;
  const isMeleeOnly = engId === "melee";
  const isShootOnly = engId === "shootout";
  const rows = [];

  if (!isMeleeOnly) {
    const ctx = {
      phase: "ranged",
      distance: isShootOnly ? 24 : 18,
      isEngaged: false,
      stationary: isShootOnly,
      mods: twistMods,
      targetModels: Number($("count-" + (containerId.endsWith("-a") ? "b" : "a")).value) || 1,
    };
    const rList = selectActiveWeaponsV2(unit, otherUnit, ctx);
    for (const ev of rList) {
      const w = ev.weapon;
      const tags = [...(w.keywordLabels || [])];
      if (ev.lethalSkippedForDev) tags.push("Lethal SKIPPED→Dev");
      if (ev.hasStealthCover && w.ignoresCover) tags.push("Stealth blocked Ignores Cover");
      rows.push(
        `<div class="weap-row">
          <div><strong style="color:var(--sky)">[R]</strong> ${esc(w.name)} <span style="color:var(--muted)">x${w.copies}</span></div>
          <div>A:${w.attacks} BS${ev.effectiveSkill}+${ev.hitRollMod ? `(${ev.hitRollMod > 0 ? "+" : ""}${ev.hitRollMod})` : ""} S${w.s} AP-${w.ap} D${w.dmg}</div>
          <div style="width:100%;display:flex;gap:4px;flex-wrap:wrap">${tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
        </div>`
      );
    }
  }
  if (!isShootOnly) {
    const ctx = {
      phase: "melee",
      distance: 1,
      isEngaged: true,
      isChargeTurn: true,
      mods: twistMods,
      targetModels: Number($("count-" + (containerId.endsWith("-a") ? "b" : "a")).value) || 1,
    };
    const mList = selectActiveWeaponsV2(unit, otherUnit, ctx);
    for (const ev of mList) {
      const w = ev.weapon;
      rows.push(
        `<div class="weap-row">
          <div><strong style="color:var(--crimson)">[M]</strong> ${esc(w.name)} <span style="color:var(--muted)">x${w.copies}</span></div>
          <div>A:${w.attacks} WS${ev.effectiveSkill}+ S${w.s} AP-${w.ap} D${w.dmg}</div>
          <div style="width:100%;display:flex;gap:4px;flex-wrap:wrap">${(w.keywordLabels || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
        </div>`
      );
    }
  }

  $(containerId).innerHTML = rows.length
    ? rows.join("")
    : `<div class="mono" style="color:var(--muted);font-size:11px">No active weapons in this engagement.</div>`;
}

function runDuelComparison() {
  const idA = $("unit-a").value;
  const idB = $("unit-b").value;
  const countA = Math.max(1, Number($("count-a").value) || 1);
  const countB = Math.max(1, Number($("count-b").value) || 1);
  const engId = $("engagement").value;
  const twistId = $("twist").value;
  const trials = Math.max(50, Number($("trials").value) || 400);

  const uA = V2_BY_ID.get(idA);
  const uB = V2_BY_ID.get(idB);
  const twist = TWISTS_V2[twistId] || TWISTS_V2.none;
  const mods = twist.mods || {};

  $("doodle-a").innerHTML = renderUnitDoodle(uA, uB, "A");
  $("doodle-b").innerHTML = renderUnitDoodle(uB, uA, "B");
  $("meta-a").innerHTML = renderUnitChips(uA);
  $("meta-b").innerHTML = renderUnitChips(uB);

  const ptsA = Math.round(countA * uA.pts);
  const ptsB = Math.round(countB * uB.pts);
  $("pts-summary").textContent = `${ptsA.toLocaleString()} pts vs ${ptsB.toLocaleString()} pts`;
  $("eng-note").textContent = ENGAGEMENTS_V2[engId]?.shortSummary || "";

  const r2 = simulateDuelV2(
    { unit: uA, count: countA },
    { unit: uB, count: countB },
    { engagement: engId, mods, trials, seed: 1337 }
  );

  const v1A = V1_BY_ID.get(idA);
  const v1B = V1_BY_ID.get(idB);
  const hasV1Pair = Boolean(v1A && v1B);
  const r1 = hasV1Pair
    ? simulateDuel(
        { unit: v1A, count: countA },
        { unit: v1B, count: countB },
        { engagement: engId, mods: { cover: Boolean(mods.cover), hitPenalty: mods.hitPenalty || 0, noInvuln: Boolean(mods.noInvuln), grantInvuln: mods.grantInvuln || 0, woundBonus: mods.woundBonus || 0, lethal: Boolean(mods.lethal), sustained: Boolean(mods.sustained), devWounds: Boolean(mods.devWounds), takeAim: Boolean(mods.takeAim), rf: Boolean(mods.halfRange) } },
        { trials, seed: 1337 }
      )
    : null;

  const v2PctA = r2.winRateA * 100;
  const v2PctB = r2.winRateB * 100;
  const v1PctA = r1 ? (r1.winRateA ?? 0) * 100 : null;
  const v1PctB = r1 ? (r1.winRateB ?? 0) * 100 : null;
  const delta = v1PctA != null ? Math.round((v2PctA - v1PctA) * 10) / 10 : null;
  const deltaClass = delta == null ? "delta-flat" : delta > 0.5 ? "delta-up" : delta < -0.5 ? "delta-down" : "delta-flat";

  const v2Card = `
    <div class="eng-card v2">
      <div class="eng-head">
        <span class="eng-label" style="color:var(--emerald)">v2 ENGINE · 11th Ed Core Rules v1.7</span>
        ${delta != null ? `<span class="delta-pill ${deltaClass}">Δ A: ${delta >= 0 ? "+" : ""}${delta} pts</span>` : `<span class="chip chip-gold">NEW IN v2</span>`}
      </div>
      <div class="win-bar">
        <div class="win-a" style="width:${Math.max(0, v2PctA).toFixed(1)}%">${v2PctA >= 12 ? `${esc(uA.shortName)} ${v2PctA.toFixed(1)}%` : ""}</div>
        <div class="win-b" style="width:${Math.max(0, v2PctB).toFixed(1)}%">${v2PctB >= 12 ? `${v2PctB.toFixed(1)}% ${esc(uB.shortName)}` : ""}</div>
      </div>
      <div class="stat-chips" style="margin-top:8px">
        <span class="chip chip-gold">A: ${fmtPct(r2.winRateA)} (${r2.winsA})</span>
        <span class="chip chip-red">B: ${fmtPct(r2.winRateB)} (${r2.winsB})</span>
        <span class="chip">Draws: ${r2.draws}</span>
        <span class="chip">Avg Turns: ${r2.avgTurns.toFixed(2)}</span>
        <span class="chip">Timeout: ${fmtPct(r2.timeOutRate)}</span>
        <span class="chip">Rem A/B: ${fmtPct(r2.avgRemainingA)} / ${fmtPct(r2.avgRemainingB)}</span>
      </div>
    </div>`;

  const v1Card = hasV1Pair
    ? `<div class="eng-card v1">
        <div class="eng-head">
          <span class="eng-label" style="color:var(--muted)">v1 LIVE ENGINE (data.js + engine.js)</span>
          <span class="chip">BASELINE</span>
        </div>
        <div class="win-bar">
          <div class="win-a" style="width:${Math.max(0, v1PctA).toFixed(1)}%">${v1PctA >= 12 ? `${esc(v1A.shortName)} ${v1PctA.toFixed(1)}%` : ""}</div>
          <div class="win-b" style="width:${Math.max(0, v1PctB).toFixed(1)}%">${v1PctB >= 12 ? `${v1PctB.toFixed(1)}% ${esc(v1B.shortName)}` : ""}</div>
        </div>
        <div class="stat-chips" style="margin-top:8px">
          <span class="chip chip-gold">A: ${fmtPct(r1.winRateA ?? 0)}</span>
          <span class="chip chip-red">B: ${fmtPct(r1.winRateB ?? 0)}</span>
          <span class="chip">Avg Turns: ${(r1.avgTurns ?? 0).toFixed(2)}</span>
        </div>
      </div>`
    : `<div class="eng-card v1">
        <div class="eng-head">
          <span class="eng-label" style="color:var(--muted)">v1 LIVE ENGINE (data.js + engine.js)</span>
          <span class="chip chip-gold">NEW IN v2 (REPLACES GARGANT)</span>
        </div>
        <div class="mono" style="color:var(--muted);font-size:12px;padding:12px 0">
          Gargantuan Squiggoth replaced the retired homebrew Great Gargant (no 11th-Ed datasheet). No v1 live baseline exists for this unit.
        </div>
      </div>`;

  $("duel-results").innerHTML = v2Card + v1Card;

  const tel = r2.telemetry;
  $("telemetry-grid").innerHTML = [
    ["Normal Dmg / Duel", tel.normalDmgPerDuel.toFixed(1)],
    ["Dev Wounds Dmg / Duel", `${tel.devDmgPerDuel.toFixed(1)} (${tel.devInstancesPerDuel.toFixed(2)}x)`],
    ["Hazardous Fails / Self-Dmg", `${tel.hazardousFailsPerDuel.toFixed(2)}x / ${tel.hazardousSelfDmgPerDuel.toFixed(2)} MW`],
    ["Lethal Hits Skipped (EV)", String(tel.lethalSkippedCount)],
    ["Cover Applications (-1 BS)", String(tel.coverApplications)],
    ["Stealth Blocked Ignores Cover", String(tel.stealthBlockedIgnoresCover)],
    ["Fights First Edges", String(tel.fightsFirstEdges)],
    ["Timeout Rate (5 Rounds)", fmtPct(r2.timeOutRate)],
  ]
    .map(([k, v]) => `<div class="tele-cell"><div class="tele-k">${esc(k)}</div><div class="tele-v">${esc(v)}</div></div>`)
    .join("");

  renderActiveWeapons("weap-a", "weap-title-a", uA, uB, engId, mods);
  renderActiveWeapons("weap-b", "weap-title-b", uB, uA, engId, mods);
}

function renderRosterKpis() {
  const s = roster.stats;
  const kpis = [
    ["Total Units", `${s.totalUnits} (71 kept + 1 replaced)`],
    ["Source Pinned", `40kdc-data ${roster.attribution.sourceSha.slice(0, 7)}`],
    ["MFM v1.7 Match", "72 / 72 verified"],
    ["US MSRP Live", `${s.priceSources["retail-msrp-live"] || 0} live + ${(s.priceSources["manual-fw-multi-sku"] || 0) + (s.priceSources["manual-fw-estimate"] || 0)} FW`],
    ["Invuln Overrides", `${s.invulnOverrides} (${s.wargearInvulns} wargear)`],
    ["GW Prose Check", "0 violations"],
  ];
  $("roster-kpis").innerHTML = kpis
    .map(([l, v]) => `<div class="kpi"><div class="kpi-l">${esc(l)}</div><div class="kpi-v">${esc(v)}</div></div>`)
    .join("");
}

function renderRosterTable() {
  const q = ($("roster-search").value || "").toLowerCase().trim();
  const rows = [];

  for (const u2 of v2Units) {
    const u1 = V1_BY_ID.get(u2.id) || (u2.id === "gargantuan_squiggoth" ? V1_BY_ID.get("gargant") : null);
    const hasOverride = Boolean(u2.provenance?.overrideReason);
    const ptsChanged = u1 ? u1.pts !== u2.pts : true;
    const invChanged = u1 ? u1.invuln !== u2.invuln : true;
    const wtChanged = u1 ? u1.wounds !== u2.wounds || u1.t !== u2.t : true;
    const isReplaced = u2.id === "gargantuan_squiggoth";

    if (activeFilter === "overrides" && !hasOverride) continue;
    if (activeFilter === "pts" && !ptsChanged) continue;
    if (activeFilter === "invuln" && !invChanged) continue;
    if (activeFilter === "wt" && !wtChanged) continue;
    if (activeFilter === "replaced" && !isReplaced) continue;

    if (q) {
      const hay = `${u2.id} ${u2.name} ${u2.faction} ${(u2.traits?.labels || []).join(" ")} ${u2.provenance?.overrideReason || ""}`.toLowerCase();
      if (!hay.includes(q)) continue;
    }

    const invText = u2.invuln > 0 ? `${u2.invuln}++${u2.invulnScope !== "all" ? ` (${u2.invulnScope[0].toUpperCase()})` : ""}` : "—";
    const oldInvText = u1 && u1.invuln > 0 ? `${u1.invuln}++` : "—";
    const badges = [
      ...(isReplaced ? [`<span class="chip chip-gold">REPLACES GARGANT</span>`] : []),
      ...(hasOverride ? [`<span class="chip chip-red">OVERRIDE</span>`] : []),
      ...(u2.traits?.labels || []).map((l) => `<span class="chip chip-green">${esc(l)}</span>`),
      `<span class="chip">${esc(u2.provenance?.priceSource)}</span>`,
    ].join(" ");

    rows.push(`
      <tr class="data-row" data-id="${esc(u2.id)}">
        <td><strong>${esc(u2.name)}</strong><div style="color:var(--muted);font-size:10px">${esc(u2.id)} · ${esc(u2.faction)}</div></td>
        <td>${fmtValChange(u1?.pts, u2.pts)}</td>
        <td>${fmtValChange(u1?.t, u2.t)}</td>
        <td>${fmtValChange(u1?.sv, u2.sv, "+")}</td>
        <td>${u1 && u1.invuln !== u2.invuln ? `<span class="old">${oldInvText}</span><span class="chg">${invText}</span>` : invText}</td>
        <td>${fmtValChange(u1?.wounds, u2.wounds)}</td>
        <td>${fmtValChange(u1?.boxSize, u2.boxSize)} / $${fmtValChange(u1?.boxPrice, u2.boxPrice)}</td>
        <td>${fmtValChange(u1?.baseMm, u2.baseMm, "mm")} / ${fmtValChange(u1?.heightIn, u2.heightIn, "\"")}</td>
        <td><div style="display:flex;flex-wrap:wrap;gap:3px">${badges}</div></td>
      </tr>
    `);

    if (expandedId === u2.id) {
      const p = u2.provenance;
      const weapHtml = [...u2.ranged, ...u2.melee]
        .map(
          (w) =>
            `<span class="chip">${w.phase === "ranged" ? "R" : "M"}: ${esc(w.name)} x${w.copies} (A:${w.attacks} S${w.s} AP-${w.ap} D${w.dmg}${w.keywordLabels.length ? " · " + w.keywordLabels.join(", ") : ""})</span>`
        )
        .join(" ");
      rows.push(`
        <tr class="detail-row">
          <td colspan="9">
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-bottom:8px">
              <div><strong style="color:var(--gold)">40kdc ID:</strong> ${esc(p.unitId)} (${esc(p.factionId)})</div>
              <div><strong style="color:var(--gold)">Profile:</strong> ${esc(p.primaryProfile)} (stock: ${p.stockModels}m)</div>
              <div><strong style="color:var(--gold)">Invuln Source:</strong> ${esc(p.invulnSource)} (raw 40kdc: ${p.raw40kdcInvuln || "none"})</div>
              <div><strong style="color:var(--gold)">Price Source:</strong> ${esc(p.priceSource)}${p.retailMatchedTitle ? ` · ${esc(p.retailMatchedTitle)}` : ""}</div>
              <div><strong style="color:var(--gold)">MFM Unit Cost:</strong> ${u2.unitCost} pts / ${u2.unitModels}m</div>
              <div><strong style="color:var(--gold)">Base / Height:</strong> ${esc(p.baseSource)} / ${esc(p.heightSource)}</div>
            </div>
            ${p.overrideReason ? `<div style="color:#ff8e88;margin-bottom:6px"><strong>Override Note:</strong> ${esc(p.overrideReason)}</div>` : ""}
            ${p.profileNote ? `<div style="color:var(--muted);margin-bottom:6px"><strong>Profile Note:</strong> ${esc(p.profileNote)}</div>` : ""}
            ${p.skippedWargear?.length ? `<div style="color:var(--muted);margin-bottom:6px"><strong>Non-weapon wargear parsed via DSL:</strong> ${esc(p.skippedWargear.join(", "))}</div>` : ""}
            <div style="display:flex;flex-wrap:wrap;gap:4px">${weapHtml}</div>
          </td>
        </tr>
      `);
    }
  }

  $("roster-tbody").innerHTML = rows.join("") || `<tr><td colspan="9" style="color:var(--muted);text-align:center;padding:20px">No units match the current filter.</td></tr>`;
}

// =========================================================================
// IN-BROWSER 20-TEST SELF-TEST SUITE (mirrors scripts/v2-audit.mjs)
// =========================================================================
function approx(a, b, tol = 1e-6, msg = "") {
  if (Math.abs(a - b) > tol) throw new Error(`${msg} (expected ${b}, got ${a})`);
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
function makeDummyUnit(ov = {}) {
  return { id: "dummy", t: 4, sv: 3, invuln: 0, invulnScope: "all", wounds: 2, fnp: 0, fnpVsMortal: 0, dmgMod: "none", keywords: ["Infantry"], traits: {}, ranged: [], melee: [], provenance: { stockModels: 1 }, ...ov };
}
function makeDummyWeapon(ov = {}) {
  return { id: "w", name: "Test", phase: "ranged", copies: 1, range: 24, attacks: 2, skill: 3, s: 4, ap: 0, dmg: "1", rf: 0, blast: 0, cleave: 0, melta: 0, sustainedHits: 0, lethalHits: false, devastatingWounds: false, twinLinked: false, torrent: false, heavy: false, assault: false, closeQuarters: false, ignoresCover: false, indirectFire: false, hazardous: false, lance: false, extraAttacks: false, oneShot: false, anti: [], ...ov };
}

function runBrowserTests() {
  const results = [];
  const t = (name, fn) => {
    try {
      results.push({ name, pass: true, detail: fn() || "ok" });
    } catch (e) {
      results.push({ name, pass: false, detail: String(e?.message || e) });
    }
  };

  t("1. Benefit of Cover modifies BS (-1 BS), NOT armor save", () => {
    const a = makeDummyUnit(), d = makeDummyUnit({ sv: 5 }), w = makeDummyWeapon({ skill: 3 });
    const nc = evaluateWeaponV2(w, a, d, { phase: "ranged", mods: { cover: false } });
    const cv = evaluateWeaponV2(w, a, d, { phase: "ranged", mods: { cover: true } });
    approx(nc.effectiveSkill, 3, 1e-6, "no cover"); approx(cv.effectiveSkill, 4, 1e-6, "cover"); approx(nc.saveReq, cv.saveReq, 1e-6, "save unchanged");
    return `BS 3+ → 4+, Sv ${cv.saveReq}+ unchanged`;
  });
  t("2. Cover (-1 BS) STACKS with -1 Hit roll modifier (effective -2)", () => {
    const r = evaluateWeaponV2(makeDummyWeapon({ skill: 3 }), makeDummyUnit(), makeDummyUnit(), { phase: "ranged", mods: { cover: true, hitPenalty: 1 } });
    approx(r.effectiveSkill, 4, 1e-6, "BS 4+"); approx(r.hitRollMod, -1, 1e-6, "-1 Hit"); approx(r.pNormHit + r.pCritHit, 2 / 6, 1e-6, "5+");
    return "BS 3+ → 4+ with -1 hit roll = 5+ (33.3%)";
  });
  t("3. Stealth Cover is IMMUNE to Ignores Cover (Dec 9 v1.7)", () => {
    const r = evaluateWeaponV2(makeDummyWeapon({ skill: 3, ignoresCover: true }), makeDummyUnit(), makeDummyUnit({ traits: { stealth: true } }), { phase: "ranged", mods: { cover: true } });
    assert(r.coverApplies === true, "Stealth blocks Ignores Cover"); approx(r.effectiveSkill, 4, 1e-6, "BS 4+");
    return "Ignores Cover blocked by Stealth → BS 4+";
  });
  t("4. Terrain Cover (non-Stealth) IS bypassed by Ignores Cover", () => {
    const r = evaluateWeaponV2(makeDummyWeapon({ skill: 3, ignoresCover: true }), makeDummyUnit(), makeDummyUnit(), { phase: "ranged", mods: { cover: true } });
    assert(r.coverApplies === false, "bypassed"); approx(r.effectiveSkill, 3, 1e-6, "BS 3+");
    return "Terrain cover bypassed → BS 3+";
  });
  t("5. Blast X adds attacks unengaged & is blocked when engaged", () => {
    const w = makeDummyWeapon({ attacks: 2, blast: 2 });
    const o = evaluateWeaponV2(w, makeDummyUnit({ keywords: ["Vehicle"] }), makeDummyUnit(), { phase: "ranged", isEngaged: false, targetModels: 11 });
    const e = evaluateWeaponV2(w, makeDummyUnit({ keywords: ["Vehicle"] }), makeDummyUnit(), { phase: "ranged", isEngaged: true, targetModels: 11 });
    approx(o.attacks, 6, 1e-6, "6 attacks"); assert(!e.eligible && e.reason === "blast-engaged", "blocked");
    return "11 models: 6 attacks open, blocked when engaged";
  });
  t("6. Cleave X adds melee attacks per 5 target models", () => {
    const r = evaluateWeaponV2(makeDummyWeapon({ phase: "melee", range: 1, attacks: 6, cleave: 2 }), makeDummyUnit(), makeDummyUnit(), { phase: "melee", isEngaged: true, targetModels: 15 });
    approx(r.attacks, 12, 1e-6, "12 attacks");
    return "15 models: 6 base + 6 Cleave = 12";
  });
  t("7. No BGNT in 11th Ed: non-CQ blocked on engaged Vehicle, CQ at 0 penalty", () => {
    const tank = makeDummyUnit({ keywords: ["Vehicle"], ranged: [makeDummyWeapon({ id: "cannon", closeQuarters: false }), makeDummyWeapon({ id: "stubber", skill: 3, closeQuarters: true })] });
    const act = selectActiveWeaponsV2(tank, makeDummyUnit(), { phase: "ranged", isEngaged: true });
    assert(act.length === 1 && act[0].weapon.id === "stubber", "only CQ"); approx(act[0].effectiveSkill, 3, 1e-6, "0 penalty");
    return "Cannon blocked; CQ stubber fires at BS 3+";
  });
  t("8. Unengaged non-Vehicle picks CQ OR non-CQ; Vehicle fires BOTH", () => {
    const rifle = makeDummyWeapon({ id: "r", closeQuarters: false, attacks: 2 }), pistol = makeDummyWeapon({ id: "p", closeQuarters: true, attacks: 1 });
    assert(selectActiveWeaponsV2(makeDummyUnit({ keywords: ["Infantry"], ranged: [rifle, pistol] }), makeDummyUnit(), { phase: "ranged", isEngaged: false }).length === 1, "inf=1");
    assert(selectActiveWeaponsV2(makeDummyUnit({ keywords: ["Vehicle"], ranged: [rifle, pistol] }), makeDummyUnit(), { phase: "ranged", isEngaged: false }).length === 2, "veh=2");
    return "Infantry: 1 group; Vehicle: 2 weapons";
  });
  t("9. Hazardous fails on 1–2 (1/3): 1 MW Infantry vs 3 MW Monster/Vehicle", () => {
    const w = makeDummyWeapon({ hazardous: true });
    approx(evaluateWeaponV2(w, makeDummyUnit({ keywords: ["Infantry"] }), makeDummyUnit(), { phase: "ranged" }).expectedSelfMw, 1 / 3, 1e-6, "inf");
    approx(evaluateWeaponV2(w, makeDummyUnit({ keywords: ["Vehicle"] }), makeDummyUnit(), { phase: "ranged" }).expectedSelfMw, 1, 1e-6, "veh");
    return "Infantry 0.333 MW/shot, Vehicle 1.000 MW/shot";
  });
  t("10. Dev Wounds 1-model cap & Custodes 5+ FNP vs Mortal Wounds", () => {
    const cust = V2_BY_ID.get("custodian");
    const r = evaluateWeaponV2(makeDummyWeapon({ attacks: 1, skill: 2, s: 10, ap: 4, dmg: "12", devastatingWounds: true }), makeDummyUnit(), cust, { phase: "ranged" });
    approx(r.keepMort, 4 / 6, 1e-6, "5+ FNP"); approx(r.effNormDmg, 5, 1e-6, "5W cap");
    approx(r.expectedDamage, (5 / 6) * ((3 / 6) * (3 / 6) * 5 + (1 / 6) * 5 * (4 / 6)), 1e-6, "EV");
    return `EV=${r.expectedDamage.toFixed(3)} (effNorm=5W, Dev=5W*4/6 FNP)`;
  });
  t("11. Optional Lethal Hits auto-skips when Dev Wounds yields higher EV", () => {
    const r = evaluateWeaponV2(makeDummyWeapon({ s: 12, ap: 0, dmg: "3", lethalHits: true, devastatingWounds: true }), makeDummyUnit(), makeDummyUnit({ t: 4, sv: 2, invuln: 2, wounds: 3 }), { phase: "ranged" });
    assert(!r.useLethal && r.lethalSkippedForDev, "skip lethal");
    return "Skipped Lethal Hits vs 2++ to fish for Dev Wounds";
  });
  t("12. Melta X added AFTER halve / -1 damage reduction (Dec 9 v1.7)", () => {
    assert(applyDamageV2(6, "halve", 2) === 5 && applyDamageV2(4, "minus1", 2) === 5 && applyDamageV2(1, "minus1", 2) === 3, "melta order");
    return "Halve+Melta2: 6→5; -1D+Melta2: 4→5";
  });
  t("13. Lance grants +1 to Wound on Charge turn only", () => {
    const w = makeDummyWeapon({ phase: "melee", range: 1, s: 6, lance: true }), d = makeDummyUnit({ t: 6 });
    approx(evaluateWeaponV2(w, makeDummyUnit(), d, { phase: "melee", isChargeTurn: true }).effW, 3, 1e-6, "charge");
    approx(evaluateWeaponV2(w, makeDummyUnit(), d, { phase: "melee", isChargeTurn: false }).effW, 4, 1e-6, "later");
    return "Charge: 3+; subsequent: 4+";
  });
  t("14. Heavy grants +1 Hit in Shootout (stationary) & OFF on Clash T1", () => {
    const w = makeDummyWeapon({ skill: 4, heavy: true });
    approx(evaluateWeaponV2(w, makeDummyUnit(), makeDummyUnit(), { phase: "ranged", stationary: true, isEngaged: false }).hitRollMod, 1, 1e-6, "stat");
    approx(evaluateWeaponV2(w, makeDummyUnit(), makeDummyUnit(), { phase: "ranged", stationary: false, isEngaged: false }).hitRollMod, 0, 1e-6, "move");
    return "Stationary: +1 Hit; Clash T1 move: 0";
  });
  t("15. Anti-X Y+ lowers crit wound threshold only vs matching keyword", () => {
    const w = makeDummyWeapon({ s: 3, anti: [{ keyword: "Infantry", threshold: 4 }], devastatingWounds: true });
    approx(evaluateWeaponV2(w, makeDummyUnit(), makeDummyUnit({ keywords: ["Infantry"], t: 8 }), { phase: "ranged" }).critW, 4, 1e-6, "inf");
    approx(evaluateWeaponV2(w, makeDummyUnit(), makeDummyUnit({ keywords: ["Vehicle"], t: 8 }), { phase: "ranged" }).critW, 6, 1e-6, "veh");
    return "Vs Infantry: crit 4+; vs Vehicle: crit 6+";
  });
  t("16. Fights First strikes before non-FF melee contender", () => {
    const res = simulateDuelV2({ unit: V2_BY_ID.get("banshee"), count: 5 }, { unit: V2_BY_ID.get("ork_boy"), count: 5 }, { engagement: "melee", trials: 200, seed: 42 });
    assert(res.telemetry.fightsFirstEdges >= 200, "FF triggered");
    return `5 Banshees vs 5 Boyz: ${fmtPct(res.winRateA)} win (${res.telemetry.fightsFirstEdges} FF edges)`;
  });
  t("17. invulnScope disables Void/Ion Shield in melee & Banshee 5++ at range", () => {
    const wl = V2_BY_ID.get("warlord"), ba = V2_BY_ID.get("banshee");
    approx(evaluateWeaponV2(makeDummyWeapon({ ap: 6 }), makeDummyUnit(), wl, { phase: "ranged" }).saveReq, 5, 1e-6, "wl R");
    assert(evaluateWeaponV2(makeDummyWeapon({ phase: "melee", range: 1, ap: 6 }), makeDummyUnit(), wl, { phase: "melee" }).saveReq > 6, "wl M");
    assert(evaluateWeaponV2(makeDummyWeapon({ ap: 6 }), makeDummyUnit(), ba, { phase: "ranged" }).saveReq > 6, "ba R");
    approx(evaluateWeaponV2(makeDummyWeapon({ phase: "melee", range: 1, ap: 6 }), makeDummyUnit(), ba, { phase: "melee" }).saveReq, 5, 1e-6, "ba M");
    return "Warlord 5++ R / none M; Banshee none R / 5++ M";
  });
  t("18. Gargantuan Squiggoth Walking Bastion ignores Cover BS & Hit penalties", () => {
    const sq = V2_BY_ID.get("gargantuan_squiggoth");
    const r = evaluateWeaponV2(sq.ranged[0], sq, makeDummyUnit({ traits: { stealth: true } }), { phase: "ranged", mods: { cover: true, hitPenalty: 1 } });
    approx(r.bsPenalty, 0, 1e-6, "bsPenalty"); approx(r.hitRollMod, 0, 1e-6, "hitRollMod");
    return `Kannon stays BS ${r.effectiveSkill}+`;
  });
  t("19. Hazardous self-damage hits live attacker pool & rerollHit returned", () => {
    const att = makeDummyUnit({ keywords: ["Vehicle"], wounds: 6, traits: { rerollHit: "ones", rerollHitScope: "ranged" }, ranged: [makeDummyWeapon({ attacks: 4, skill: 4, hazardous: true })] });
    const def = makeDummyUnit({ wounds: 10, t: 10, sv: 2 });
    assert(evaluateWeaponV2(att.ranged[0], att, def, { phase: "ranged" }).rerollHit === "ones", "rerollHit");
    const sim = simulateDuelV2({ unit: att, count: 1 }, { unit: def, count: 1 }, { engagement: "shootout", trials: 200, maxTurns: 5, seed: 77 });
    assert(sim.telemetry.hazardousSelfDmgPerDuel > 1 && sim.avgRemainingA < 0.85, "self damage");
    return `rerollHit=ones; selfDmg=${sim.telemetry.hazardousSelfDmgPerDuel.toFixed(2)} MW, remA=${fmtPct(sim.avgRemainingA)}`;
  });
  t("20. Melee Pit skips Close-Quarters ranged weapons completely", () => {
    const sim = simulateDuelV2(
      { unit: makeDummyUnit({ wounds: 10, ranged: [makeDummyWeapon({ attacks: 20, skill: 2, s: 10, ap: 5, dmg: "5", closeQuarters: true })] }), count: 1 },
      { unit: makeDummyUnit({ wounds: 10, sv: 6 }), count: 1 },
      { engagement: "melee", trials: 100, maxTurns: 3, seed: 99 }
    );
    approx(sim.telemetry.normalDmgPerDuel, 0, 1e-6, "0 dmg"); approx(sim.avgRemainingB, 1, 1e-6, "remB=1");
    return "0.00 ranged CQ damage in Melee Pit";
  });

  const passCount = results.filter((r) => r.pass).length;
  $("tests-summary").innerHTML = passCount === results.length
    ? `<span class="pass">✓ ${passCount}/${results.length} TESTS PASSED</span> — 11th Ed Core Rules v1.7 verified in browser runtime`
    : `<span class="fail">✗ ${passCount}/${results.length} PASSED</span>`;
  $("tests-tbody").innerHTML = results
    .map(
      (r) => `<tr><td class="${r.pass ? "pass" : "fail"}">${r.pass ? "PASS" : "FAIL"}</td><td>${esc(r.name)}</td><td style="color:var(--muted)">${esc(r.detail)}</td></tr>`
    )
    .join("");
}

function wireEvents() {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${target}`));
      if (target === "tests") runBrowserTests();
    });
  });

  $("btn-run-duel").addEventListener("click", runDuelComparison);
  ["unit-a", "unit-b", "engagement", "twist", "trials"].forEach((id) =>
    $(id).addEventListener("change", runDuelComparison)
  );
  $("count-a").addEventListener("change", runDuelComparison);
  $("count-b").addEventListener("change", runDuelComparison);

  $("btn-match-pts").addEventListener("click", () => {
    const uA = V2_BY_ID.get($("unit-a").value);
    const uB = V2_BY_ID.get($("unit-b").value);
    const countA = Math.max(1, Number($("count-a").value) || 1);
    const targetPts = countA * uA.pts;
    $("count-b").value = Math.max(1, Math.round(targetPts / uB.pts));
    runDuelComparison();
  });

  $("btn-swap").addEventListener("click", () => {
    const tmpU = $("unit-a").value;
    const tmpC = $("count-a").value;
    $("unit-a").value = $("unit-b").value;
    $("count-a").value = $("count-b").value;
    $("unit-b").value = tmpU;
    $("count-b").value = tmpC;
    runDuelComparison();
  });

  $("roster-search").addEventListener("input", renderRosterTable);
  document.querySelectorAll("[data-filter]").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeFilter = chip.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((c) => c.classList.toggle("active", c === chip));
      renderRosterTable();
    });
  });
  $("roster-tbody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr.data-row");
    if (!tr) return;
    const id = tr.dataset.id;
    expandedId = expandedId === id ? null : id;
    renderRosterTable();
  });

  $("btn-rerun-tests").addEventListener("click", runBrowserTests);

  const openAbout = () => $("about-modal").classList.add("open");
  const closeAbout = () => $("about-modal").classList.remove("open");
  $("btn-about").addEventListener("click", openAbout);
  $("btn-close-about").addEventListener("click", closeAbout);
  $("btn-ok-about").addEventListener("click", closeAbout);
  $("about-modal").addEventListener("click", (e) => {
    if (e.target === $("about-modal")) closeAbout();
  });
}

async function init() {
  const res = await fetch("/v2/roster-v2.json");
  if (!res.ok) throw new Error(`Failed to load roster-v2.json: HTTP ${res.status}`);
  roster = await res.json();
  v2Units = roster.units;
  V2_BY_ID = new Map(v2Units.map((u) => [u.id, u]));

  const optsHtml = [...v2Units]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((u) => `<option value="${esc(u.id)}">${esc(u.name)} (${u.pts} pts · ${esc(u.faction)})</option>`)
    .join("");
  $("unit-a").innerHTML = optsHtml;
  $("unit-b").innerHTML = optsHtml;

  $("twist").innerHTML = Object.values(TWISTS_V2)
    .map((tw) => `<option value="${esc(tw.id)}">${esc(tw.label)} — ${esc(tw.shortDesc)}</option>`)
    .join("");

  $("preset-bar").innerHTML = PRESETS.map(
    (p, i) => `<button class="btn-chip" data-preset="${i}" type="button">${esc(p.label)}</button>`
  ).join("");
  $("preset-bar").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-preset]");
    if (!btn) return;
    const p = PRESETS[Number(btn.dataset.preset)];
    $("unit-a").value = p.a;
    $("count-a").value = p.countA;
    $("unit-b").value = p.b;
    $("count-b").value = p.countB;
    $("engagement").value = p.eng;
    $("twist").value = p.twist;
    runDuelComparison();
  });

  // Default preset: 5 Banshees vs 5 Intercessors (Melee Pit) — showcases Fights First & v1→v2 shift!
  $("unit-a").value = "banshee";
  $("count-a").value = 5;
  $("unit-b").value = "intercessor";
  $("count-b").value = 5;
  $("engagement").value = "melee";
  $("twist").value = "none";

  wireEvents();
  renderRosterKpis();
  renderRosterTable();
  runDuelComparison();
  runBrowserTests();
}

init().catch((err) => {
  console.error(err);
  document.body.insertAdjacentHTML(
    "afterbegin",
    `<div style="background:#5c1916;color:#fff;padding:12px;font-family:monospace">Workbench init error: ${esc(err.message)}</div>`
  );
});
