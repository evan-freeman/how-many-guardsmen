// Smoke test: live engine on the 11th-Ed roster — daily dungeons, endless, dollar, slider, sample duels.
import * as E from "../engine.js";
import { UNITS, BOSS_IDS } from "../data.js";

const t0 = Date.now();
const dates = process.argv[2] ? process.argv.slice(2) : ["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"];
let problems = 0;
for (const id of BOSS_IDS) if (!UNITS.find((u) => u.id === id)) { console.log("MISSING BOSS", id); problems++; }
for (const d of dates) {
  const s = Date.now();
  const gen = E.createDailyDungeonGenerator(d);
  gen.computeStage(4);
  const line = gen.stages.map((st, i) => {
    const m = st;
    if (!m?.duel) { problems++; return `S${i + 1}:MISSING`; }
    const dd = m.duel;
    const ok = Number.isFinite(dd.winRateA) && dd.insights?.headline && dd.winnerTimeline?.length && dd.funnels?.a && dd.funnels?.b;
    if (!ok) problems++;
    return `S${i + 1} ${m.sideA.count}x${m.sideA.unit.id} v ${m.sideB.count}x${m.sideB.unit.id} [${m.rules.engagement}${m.twist ? "/" + m.twist.id : ""}] fav=${Math.round(dd.favoritePct * 100)}% rd=${dd.avgTurns.toFixed(1)}${dd.endedByTime ? " TIME" : ""}`;
  });
  console.log(`${d} (${Date.now() - s}ms) boss=${gen.bossId}\n  ` + line.join("\n  "));
  const h = gen.stages[4].duel;
  console.log(`  headline: ${h.insights.headline}`);
}
// Serialization round-trip (worker transfer)
const g = E.createDailyDungeonGenerator("2026-12-31");
const ser = E.serializeMatchupForTransfer(g.computeStage(0));
structuredClone(ser);

// Endless / dollar / slider
const rng = E.mulberry32(42);
for (let i = 0; i < 5; i++) {
  const m = E.generateEndlessDuel(rng, "");
  structuredClone(E.serializeMatchupForTransfer(m));
}
try { const m = E.generateDollarDuel(150, rng, ""); structuredClone(E.serializeMatchupForTransfer(m)); } catch (e) { console.log("dollar fail", e.message); problems++; }
try { const m = E.generateSliderChallenge(rng, ""); structuredClone(E.serializeMatchupForTransfer(m)); } catch (e) { console.log("slider fail", e.message); problems++; }

// Sanity duels
const U = (id) => E.getUnitById(id);
const show = (a, ca, b, cb, eng = "clash", mods = {}) => {
  const d = E.simulateDuel({ unit: U(a), count: ca }, { unit: U(b), count: cb }, { engagement: eng, modsA: mods, modsB: mods }, { trials: 600 });
  console.log(`${ca}x${a} vs ${cb}x${b} [${eng}] A=${(d.winRateA * 100).toFixed(1)}% rd=${d.avgTurns.toFixed(1)} | ${d.insights.headline} | funnelA=${d.funnels.a?.weapon?.name} hit${d.funnels.a?.hitReq}+ wnd${d.funnels.a?.woundReq}+ sv${d.funnels.a?.effSv}+`);
};
show("gargantuan_squiggoth", 1, "baneblade", 1);
show("gargantuan_squiggoth", 1, "cadian", 80);
show("intercessor", 10, "ork_boy", 20);
show("custodian", 5, "angron", 1, "melee");
show("banshee", 5, "ork_boy", 5, "melee");
show("warlord", 1, "gretchin", 800);
console.log(`problems=${problems} total ${Date.now() - t0}ms`);
process.exit(problems ? 1 : 0);
