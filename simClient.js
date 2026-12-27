// Lazy Live simulation RPC client backed by sim.worker.js (ES module Web Worker)
// with transparent synchronous fallback when Workers are unavailable (e.g. Node or file://).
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

function randomSeed() {
  return Math.floor(Math.random() * 0xffffffff) >>> 0;
}

export function createSimClient() {
  let worker = null;
  let workerReady = false;
  let reqSeq = 1;
  const pending = new Map();

  // Synchronous fallback generator cache
  const localDailyGens = new Map();

  // Client-side lazy stage cache & in-flight deduplication
  const dailyCache = new Map(); // dateStr -> { dayNumber, bossId, stages: Map(floorIdx -> matchup) }
  const dailyInFlight = new Map(); // `${dateStr}:${floorIdx}` -> Promise

  // Single-slot background pre-warm queues for instant Next progression
  let prewarmedEndless = null; // { prevKey, promise }
  let prewarmedDollar = null; // { budgetUsd, prevKey, promise }
  let prewarmedSlider = null; // { prevKey, promise }
  const prewarmTimers = new Set();

  const rejectAllPending = (reason) => {
    for (const [, entry] of pending) {
      entry.reject(reason);
    }
    pending.clear();
  };

  const canSpawnWorker =
    typeof Worker !== "undefined" &&
    typeof window !== "undefined" &&
    window.location?.protocol !== "file:";

  if (canSpawnWorker) {
    try {
      worker = new Worker(new URL("./sim.worker.js", import.meta.url), { type: "module" });
      workerReady = true;
      worker.addEventListener("message", (event) => {
        const { id, ok, result, error } = event.data || {};
        const entry = pending.get(id);
        if (!entry) return;
        pending.delete(id);
        if (ok) entry.resolve(result);
        else entry.reject(new Error(error || "Worker simulation failed"));
      });
      worker.addEventListener("error", (err) => {
        workerReady = false;
        const msg = err?.message || "Worker runtime error — falling back to main thread";
        rejectAllPending(new Error(msg));
        try { worker?.terminate(); } catch {}
        worker = null;
      });
    } catch {
      worker = null;
      workerReady = false;
    }
  }

  function getLocalDailyGen(dateStr) {
    if (!localDailyGens.has(dateStr)) {
      localDailyGens.set(dateStr, createDailyDungeonGenerator(dateStr));
      if (localDailyGens.size > 12) {
        const oldest = localDailyGens.keys().next().value;
        localDailyGens.delete(oldest);
      }
    }
    return localDailyGens.get(dateStr);
  }

  function runLocal(type, payload = {}) {
    switch (type) {
      case "ping":
        return { ready: true };
      case "daily_stage": {
        const gen = getLocalDailyGen(payload.dateStr);
        const stage = gen.computeStage(payload.floorIdx);
        return {
          dateStr: gen.dateStr,
          dayNumber: gen.dayNumber,
          bossId: gen.bossId,
          floorIdx: payload.floorIdx,
          stage: serializeMatchupForTransfer(stage),
        };
      }
      case "daily_all": {
        const gen = getLocalDailyGen(payload.dateStr);
        gen.computeStage(4);
        return {
          dateStr: gen.dateStr,
          dayNumber: gen.dayNumber,
          bossId: gen.bossId,
          stages: gen.stages.map(serializeMatchupForTransfer),
        };
      }
      case "endless": {
        const seed = Number.isFinite(payload.seed) ? payload.seed : randomSeed();
        return serializeMatchupForTransfer(generateEndlessDuel(mulberry32(seed >>> 0), payload.prevKey || ""));
      }
      case "dollar": {
        const seed = Number.isFinite(payload.seed) ? payload.seed : randomSeed();
        const budget = Number.isFinite(payload.budgetUsd) ? payload.budgetUsd : 150;
        return serializeMatchupForTransfer(generateDollarDuel(budget, mulberry32(seed >>> 0), payload.prevKey || ""));
      }
      case "slider": {
        const seed = Number.isFinite(payload.seed) ? payload.seed : randomSeed();
        return generateSliderChallenge(mulberry32(seed >>> 0), payload.prevKey || "");
      }
      case "simulate": {
        const { unitAId, countA, unitBId, countB, rules = {}, options = {} } = payload;
        const duel = simulateDuel(
          { unit: getUnitById(unitAId), count: countA },
          { unit: getUnitById(unitBId), count: countB },
          rules,
          options
        );
        return serializeDuelForTransfer(duel);
      }
      default:
        throw new Error(`Unknown simulation request: ${type}`);
    }
  }

  function call(type, payload = {}) {
    if (worker && workerReady) {
      const id = reqSeq++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        try {
          worker.postMessage({ id, type, payload });
        } catch (err) {
          pending.delete(id);
          workerReady = false;
          try {
            resolve(runLocal(type, payload));
          } catch (localErr) {
            reject(localErr);
          }
        }
      }).catch((err) => {
        // One transparent fallback if the worker crashed mid-flight
        if (!workerReady) return runLocal(type, payload);
        throw err;
      });
    }
    return Promise.resolve().then(() => runLocal(type, payload));
  }

  function scheduleTask(fn, delayMs = 40) {
    const id = setTimeout(() => {
      prewarmTimers.delete(id);
      fn();
    }, delayMs);
    prewarmTimers.add(id);
  }

  function storeStage(res) {
    let entry = dailyCache.get(res.dateStr);
    if (!entry) {
      entry = { dayNumber: res.dayNumber, bossId: res.bossId, stages: new Map() };
      dailyCache.set(res.dateStr, entry);
    }
    entry.dayNumber = res.dayNumber;
    entry.bossId = res.bossId;
    entry.stages.set(res.floorIdx, res.stage);
    return res;
  }

  function prewarmDailyStage(dateStr, floorIdx) {
    if (floorIdx < 0 || floorIdx > 4) return;
    const cached = dailyCache.get(dateStr);
    if (cached?.stages.has(floorIdx)) return;
    const key = `${dateStr}:${floorIdx}`;
    if (dailyInFlight.has(key)) return;
    scheduleTask(() => {
      if (dailyCache.get(dateStr)?.stages.has(floorIdx) || dailyInFlight.has(key)) return;
      const p = call("daily_stage", { dateStr, floorIdx })
        .then(storeStage)
        .catch(() => null)
        .finally(() => dailyInFlight.delete(key));
      dailyInFlight.set(key, p);
    }, 40);
  }

  async function getDailyStage(dateStr, floorIdx) {
    const idx = Math.max(0, Math.min(4, Math.floor(floorIdx)));
    const cached = dailyCache.get(dateStr);
    if (cached?.stages.has(idx)) {
      if (idx < 4) prewarmDailyStage(dateStr, idx + 1);
      return {
        dateStr,
        dayNumber: cached.dayNumber,
        bossId: cached.bossId,
        floorIdx: idx,
        stage: cached.stages.get(idx),
      };
    }
    const key = `${dateStr}:${idx}`;
    let p = dailyInFlight.get(key);
    if (!p) {
      p = call("daily_stage", { dateStr, floorIdx: idx })
        .then(storeStage)
        .finally(() => dailyInFlight.delete(key));
      dailyInFlight.set(key, p);
    }
    const res = await p;
    if (idx < 4) prewarmDailyStage(dateStr, idx + 1);
    return res;
  }

  async function getDailyAll(dateStr) {
    const cached = dailyCache.get(dateStr);
    if (cached && cached.stages.size === 5) {
      return {
        dateStr,
        dayNumber: cached.dayNumber,
        bossId: cached.bossId,
        stages: [0, 1, 2, 3, 4].map((i) => cached.stages.get(i)),
      };
    }
    const res = await call("daily_all", { dateStr });
    const entry = { dayNumber: res.dayNumber, bossId: res.bossId, stages: new Map() };
    res.stages.forEach((st, i) => entry.stages.set(i, st));
    dailyCache.set(dateStr, entry);
    return res;
  }

  function prewarmEndless(prevKey = "") {
    if (prewarmedEndless) return;
    scheduleTask(() => {
      if (prewarmedEndless) return;
      prewarmedEndless = {
        prevKey,
        promise: call("endless", { prevKey, seed: randomSeed() }).catch(() => null),
      };
    }, 60);
  }

  async function getNextEndless(prevKey = "") {
    if (prewarmedEndless && (!prevKey || prewarmedEndless.prevKey === prevKey)) {
      const slot = prewarmedEndless;
      prewarmedEndless = null;
      const val = await slot.promise;
      if (val) return val;
    }
    prewarmedEndless = null;
    return call("endless", { prevKey, seed: randomSeed() });
  }

  function prewarmDollar(budgetUsd = 150, prevKey = "") {
    if (prewarmedDollar) return;
    scheduleTask(() => {
      if (prewarmedDollar) return;
      prewarmedDollar = {
        budgetUsd,
        prevKey,
        promise: call("dollar", { budgetUsd, prevKey, seed: randomSeed() }).catch(() => null),
      };
    }, 60);
  }

  async function getNextDollar(budgetUsd = 150, prevKey = "") {
    if (
      prewarmedDollar &&
      prewarmedDollar.budgetUsd === budgetUsd &&
      (!prevKey || prewarmedDollar.prevKey === prevKey)
    ) {
      const slot = prewarmedDollar;
      prewarmedDollar = null;
      const val = await slot.promise;
      if (val) return val;
    }
    prewarmedDollar = null;
    return call("dollar", { budgetUsd, prevKey, seed: randomSeed() });
  }

  function prewarmSlider(prevKey = "") {
    if (prewarmedSlider) return;
    scheduleTask(() => {
      if (prewarmedSlider) return;
      prewarmedSlider = {
        prevKey,
        promise: call("slider", { prevKey, seed: randomSeed() }).catch(() => null),
      };
    }, 60);
  }

  async function getNextSlider(prevKey = "") {
    if (prewarmedSlider && (!prevKey || prewarmedSlider.prevKey === prevKey)) {
      const slot = prewarmedSlider;
      prewarmedSlider = null;
      const val = await slot.promise;
      if (val) return val;
    }
    prewarmedSlider = null;
    return call("slider", { prevKey, seed: randomSeed() });
  }

  function simulateDuelAsync(unitAId, countA, unitBId, countB, rules = {}, options = {}) {
    return call("simulate", { unitAId, countA, unitBId, countB, rules, options });
  }

  function destroy() {
    for (const id of prewarmTimers) clearTimeout(id);
    prewarmTimers.clear();
    rejectAllPending(new Error("Sim client destroyed"));
    if (worker) {
      try { worker.terminate(); } catch {}
      worker = null;
    }
    workerReady = false;
  }

  return {
    isWorkerActive: () => Boolean(worker && workerReady),
    getDailyStage,
    getDailyAll,
    prewarmDailyStage,
    getNextEndless,
    prewarmEndless,
    getNextDollar,
    prewarmDollar,
    getNextSlider,
    prewarmSlider,
    simulateDuelAsync,
    destroy,
  };
}

export const simClient = createSimClient();
