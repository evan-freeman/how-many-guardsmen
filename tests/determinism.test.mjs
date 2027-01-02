import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createDailyDungeonGenerator,
  generateEndlessDuel,
  mulberry32,
  serializeMatchupForTransfer,
} from "../engine.js";
import { encodeChallengeParam, decodeChallengeParam } from "../share.js";

describe("Daily dungeon determinism & worker transfer", () => {
  for (const dateStr of ["2026-12-27", "2026-12-31", "2027-01-01"]) {
    it(`generates identical 5-floor daily run for ${dateStr}`, () => {
      const g1 = createDailyDungeonGenerator(dateStr);
      g1.computeStage(4);
      const g2 = createDailyDungeonGenerator(dateStr);
      g2.computeStage(4);

      assert.equal(g1.bossId, g2.bossId);
      assert.equal(g1.dayNumber, g2.dayNumber);
      for (let i = 0; i < 5; i++) {
        const s1 = g1.stages[i];
        const s2 = g2.stages[i];
        assert.equal(s1.sideA.unit.id, s2.sideA.unit.id);
        assert.equal(s1.sideA.count, s2.sideA.count);
        assert.equal(s1.sideB.unit.id, s2.sideB.unit.id);
        assert.equal(s1.sideB.count, s2.sideB.count);
        assert.equal(s1.duel.winRateA, s2.duel.winRateA);
        assert.ok(s1.duel.insights?.headline);
      }
      const cloned = structuredClone(serializeMatchupForTransfer(g1.stages[0]));
      assert.equal(cloned.sideA.unit.id, g1.stages[0].sideA.unit.id);
    });
  }

  it("generates serializable Endless duels with seeded PRNG", () => {
    const rng = mulberry32(42);
    for (let i = 0; i < 4; i++) {
      const match = generateEndlessDuel(rng, "");
      const cloned = structuredClone(serializeMatchupForTransfer(match));
      assert.ok(Number.isFinite(cloned.duel.winRateA));
      assert.ok(cloned.duel.winnerTimeline.length > 0);
    }
  });
});

describe("Challenge link codec (?duel=)", () => {
  it("round-trips challenge payloads cleanly", () => {
    const token = encodeChallengeParam({
      unitAId: "cadian",
      countA: 20,
      unitBId: "gargantuan_squiggoth",
      countB: 1,
      engagement: "clash",
      mods: { cover: true, hitPenalty: 1 },
      twistId: "fog_of_war",
      senderPick: "A",
    });
    const decoded = decodeChallengeParam(token);
    assert.deepEqual(decoded, {
      unitAId: "cadian",
      countA: 20,
      unitBId: "gargantuan_squiggoth",
      countB: 1,
      engagement: "clash",
      mods: { cover: true, hitPenalty: 1 },
      twistId: "fog_of_war",
      senderPick: "A",
    });
  });

  it("strips prototype-pollution keys and rejects invalid inputs", () => {
    const evil = Buffer.from(
      JSON.stringify({
        a: "cadian",
        ca: 10,
        b: "ork_boy",
        cb: 10,
        e: "clash",
        m: { __proto__: { polluted: true }, constructor: "bad", cover: true },
      })
    ).toString("base64url");
    const decoded = decodeChallengeParam(evil);
    assert.equal(Object.hasOwn(decoded.mods, "__proto__"), false);
    assert.equal(Object.hasOwn(decoded.mods, "constructor"), false);
    assert.equal(decoded.mods.cover, true);
    assert.equal(decodeChallengeParam("!!!not-base64!!!"), null);
  });
});
