import fs from "node:fs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { runHygieneChecks, runRulesUnitTests } from "../scripts/audit-rules.mjs";
import { UNITS } from "../data.js";
import { DOODLE_IDS, ensureAllDoodlesLoaded, renderDoodleSVG } from "../doodles.js";
import { getRangedProfile } from "../combatVfx.js";
import { getUnitTypeKeyword, renderDossierWeaponHTML } from "../ui/badges.js";

describe("Roster hygiene & 11th-Ed Core Rules v1.7", () => {
  it("passes hygiene and zero-GW-prose checks for all 72 units", () => {
    const res = runHygieneChecks();
    assert.equal(res.ok, true, `Hygiene violations: ${(res.issues || []).join("; ")}`);
    assert.equal(UNITS.length, 72);
  });

  it("passes all 20 deterministic 11th-Ed Core Rules v1.7 unit tests", () => {
    const results = runRulesUnitTests();
    assert.equal(results.length, 20);
    const failed = results.filter((t) => !t.pass);
    assert.equal(
      failed.length,
      0,
      `Failed rules tests: ${failed.map((f) => `${f.name} (${f.detail})`).join("; ")}`
    );
  });
});

describe("Lazy-loaded hand-coded SVG doodles", () => {
  it("loads all 72 unit doodles and renders idle/victory/ko for both sides", async () => {
    await ensureAllDoodlesLoaded();
    assert.equal(DOODLE_IDS.length, 72);
    for (const id of DOODLE_IDS) {
      for (const state of ["idle", "victory", "ko"]) {
        for (const side of ["A", "B"]) {
          const svg = renderDoodleSVG(id, side, state);
          assert.ok(svg.includes("<svg"), `${id} ${side} ${state} missing <svg`);
          assert.ok(!svg.includes("doodle-loading"), `${id} ${side} ${state} still placeholder`);
        }
      }
    }
  });
});

describe("Close-Quarters VFX & authoritative unit type badges", () => {
  it("uses Close-Quarters/Pistol weapons rather than 10th-Ed isBig BGNT in getRangedProfile", () => {
    const bigNoCq = {
      id: "test_tank",
      isBig: true,
      ranged: [{ name: "Battle cannon", blast: false, closeQuarters: false, pistol: false }],
    };
    const smallCq = {
      id: "test_troop",
      isBig: false,
      ranged: [{ name: "Bolt pistol", blast: false, closeQuarters: true, pistol: true }],
    };
    assert.equal(getRangedProfile(bigNoCq).hasCloseQuarters, false);
    assert.equal(getRangedProfile(smallCq).hasCloseQuarters, true);
    assert.ok(getRangedProfile(smallCq).cqKind);
  });

  it("reads unit type badges from roster keywords (wraithknight=MONSTER, squiggoth=TITAN)", () => {
    const wraithknight = UNITS.find((u) => u.id === "wraithknight");
    const squiggoth = UNITS.find((u) => u.id === "gargantuan_squiggoth");
    const baneblade = UNITS.find((u) => u.id === "baneblade");
    assert.equal(getUnitTypeKeyword(wraithknight).label, "MONSTER");
    assert.equal(getUnitTypeKeyword(squiggoth).label, "TITAN");
    assert.equal(getUnitTypeKeyword(baneblade).label, "VEHICLE");
  });

  it("formats dice-notation weapon attacks and damage without DD6/AD6 prefixes", () => {
    const html = renderDossierWeaponHTML(
      { name: "Kannon (Shell)", attacks: "D6", skill: 4, s: 9, ap: 2, dmg: "D6+1" },
      "BS"
    );
    assert.ok(html.includes("A D6"), `Expected 'A D6' in: ${html}`);
    assert.ok(html.includes("BS 4+"), `Expected 'BS 4+' in: ${html}`);
    assert.ok(html.includes("DMG D6+1"), `Expected 'DMG D6+1' in: ${html}`);
    assert.ok(!html.includes("DD6"), `Unexpected 'DD6' in: ${html}`);
    assert.ok(!html.includes("AD6"), `Unexpected 'AD6' in: ${html}`);
  });

  it("invokes init() only once at top level in app.js", () => {
    const appSrc = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
    const calls = appSrc.match(/^init\(\);$/gm) || [];
    assert.equal(calls.length, 1, `Expected 1 top-level init() call, found ${calls.length}`);
  });
});
