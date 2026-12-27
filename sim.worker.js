// Dedicated ES Module Web Worker for off-thread MathHammer simulation & lazy daily generation.
import {
  createDailyDungeonGenerator,
  generateEndlessDuel,
  generateDollarDuel,
  generateSliderChallenge,
  simulateDuel,
  getUnitById,
  mulberry32,
  serializeDuelForTransfer,
  serializeMatchupForTransfer,
} from "./engine.js";

const MAX_CACHED_DAYS = 12;
const dailyGens = new Map();

function getDailyGen(dateStr) {
  if (dailyGens.has(dateStr)) {
    const gen = dailyGens.get(dateStr);
    // Refresh insertion order for simple LRU eviction
    dailyGens.delete(dateStr);
    dailyGens.set(dateStr, gen);
    return gen;
  }
  const gen = createDailyDungeonGenerator(dateStr);
  dailyGens.set(dateStr, gen);
  if (dailyGens.size > MAX_CACHED_DAYS) {
    const oldestKey = dailyGens.keys().next().value;
    dailyGens.delete(oldestKey);
  }
  return gen;
}

self.addEventListener("message", (event) => {
  const { id, type, payload = {} } = event.data || {};
  try {
    let result;
    switch (type) {
      case "ping": {
        result = { ready: true };
        break;
      }
      case "daily_stage": {
        const { dateStr, floorIdx } = payload;
        const gen = getDailyGen(dateStr);
        const stage = gen.computeStage(floorIdx);
        result = {
          dateStr: gen.dateStr,
          dayNumber: gen.dayNumber,
          bossId: gen.bossId,
          floorIdx,
          stage: serializeMatchupForTransfer(stage),
        };
        break;
      }
      case "daily_all": {
        const { dateStr } = payload;
        const gen = getDailyGen(dateStr);
        gen.computeStage(4);
        result = {
          dateStr: gen.dateStr,
          dayNumber: gen.dayNumber,
          bossId: gen.bossId,
          stages: gen.stages.map(serializeMatchupForTransfer),
        };
        break;
      }
      case "endless": {
        const seed = Number.isFinite(payload.seed) ? payload.seed : Math.floor(Math.random() * 0xffffffff);
        const match = generateEndlessDuel(mulberry32(seed >>> 0), payload.prevKey || "");
        result = serializeMatchupForTransfer(match);
        break;
      }
      case "dollar": {
        const seed = Number.isFinite(payload.seed) ? payload.seed : Math.floor(Math.random() * 0xffffffff);
        const budget = Number.isFinite(payload.budgetUsd) ? payload.budgetUsd : 150;
        const match = generateDollarDuel(budget, mulberry32(seed >>> 0), payload.prevKey || "");
        result = serializeMatchupForTransfer(match);
        break;
      }
      case "slider": {
        const seed = Number.isFinite(payload.seed) ? payload.seed : Math.floor(Math.random() * 0xffffffff);
        const challenge = generateSliderChallenge(mulberry32(seed >>> 0), payload.prevKey || "");
        result = challenge;
        break;
      }
      case "simulate": {
        const { unitAId, countA, unitBId, countB, rules = {}, options = {} } = payload;
        const duel = simulateDuel(
          { unit: getUnitById(unitAId), count: countA },
          { unit: getUnitById(unitBId), count: countB },
          rules,
          options
        );
        result = serializeDuelForTransfer(duel);
        break;
      }
      default:
        throw new Error(`Unknown worker request type: ${type}`);
    }
    self.postMessage({ id, ok: true, result });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
});
