// M4: Daily persistence, streaks, career stats, and past days archive.
// Pure ES module safe in both browsers and Node (guards localStorage access).

import { DAY_ONE_STR } from "./data.js";

export const DAILY_HISTORY_KEY = "www40k_daily_history_v1";
export const CAREER_STATS_KEY = "www40k_career_stats_v1";
export const BEST_STREAK_KEY = "www40k_best_streak_v1";
export const VAULT_DATES = [
  "2026-12-26",
  "2026-12-25",
  "2026-12-24",
  "2026-12-23",
  "2026-12-22",
];

const MAX_ARCHIVE_DAYS = 120;
const MS_PER_DAY = 86400000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const COMPACT_PICK_KEYS = [
  "floorIdx",
  "pickedSide",
  "correct",
  "points",
  "tier",
  "stamp",
  "subtext",
  "emoji",
  "winner",
  "favPct",
  "aId",
  "cA",
  "bId",
  "cB",
  "twistId",
  "engagement",
  "usdA",
  "usdB",
];

function getStorage() {
  try {
    if (typeof localStorage !== "undefined" && localStorage) {
      return localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function readJson(key, fallback) {
  const store = getStorage();
  if (!store) return fallback;
  try {
    const raw = store.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  const store = getStorage();
  if (!store) return false;
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function toNonNegInt(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.floor(n);
}

function toNonNegNum(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return n;
}

function parseUtcDateMs(dateStr) {
  if (typeof dateStr !== "string" || !DATE_RE.test(dateStr)) return NaN;
  const ms = Date.parse(`${dateStr}T00:00:00Z`);
  if (!Number.isFinite(ms)) return NaN;
  // Guard against rolled dates like 2026-02-31
  const normalized = new Date(ms).toISOString().slice(0, 10);
  return normalized === dateStr ? ms : NaN;
}

function isValidDateStr(dateStr) {
  return Number.isFinite(parseUtcDateMs(dateStr));
}

function formatUtcDate(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

function dayNumberForDate(dateStr) {
  const start = parseUtcDateMs(DAY_ONE_STR);
  const cur = parseUtcDateMs(dateStr);
  if (!Number.isFinite(start) || !Number.isFinite(cur)) return 1;
  return Math.round((cur - start) / MS_PER_DAY) + 1;
}

export function prevDateStr(dateStr) {
  const ms = parseUtcDateMs(dateStr);
  if (!Number.isFinite(ms)) return null;
  return formatUtcDate(ms - MS_PER_DAY);
}

function compactPickEntry(entry, idx) {
  if (!entry || typeof entry !== "object") return null;

  // Allow callers to pass either an already-compact entry or a full { matchup, result } object.
  if (entry.matchup && entry.result) {
    const m = entry.matchup;
    const r = entry.result;
    const econ = m.duel && m.duel.economy ? m.duel.economy : null;
    return {
      floorIdx: Number.isFinite(Number(m.stage?.idx)) ? Number(m.stage.idx) : idx,
      pickedSide: r.pickedSide === "A" || r.pickedSide === "B" ? r.pickedSide : null,
      correct: Boolean(r.correct),
      points: toNonNegInt(r.points),
      tier: typeof r.tier === "string" ? r.tier : "",
      stamp: typeof r.stamp === "string" ? r.stamp : "",
      subtext: typeof r.subtext === "string" ? r.subtext : "",
      emoji: typeof r.emoji === "string" ? r.emoji : "",
      winner: m.duel?.winner === "A" || m.duel?.winner === "B" ? m.duel.winner : null,
      favPct: Number.isFinite(Number(m.duel?.favoritePct)) ? Number(m.duel.favoritePct) : 0,
      aId: typeof m.sideA?.unit?.id === "string" ? m.sideA.unit.id : null,
      cA: toNonNegInt(m.sideA?.count),
      bId: typeof m.sideB?.unit?.id === "string" ? m.sideB.unit.id : null,
      cB: toNonNegInt(m.sideB?.count),
      twistId: typeof m.twist?.id === "string" ? m.twist.id : null,
      engagement: typeof m.rules?.engagement === "string" ? m.rules.engagement : "clash",
      usdA: toNonNegNum(econ?.a?.usd),
      usdB: toNonNegNum(econ?.b?.usd),
    };
  }

  const out = {};
  for (const key of COMPACT_PICK_KEYS) {
    if (entry[key] !== undefined) {
      out[key] = entry[key];
    }
  }
  if (out.floorIdx === undefined) out.floorIdx = idx;
  return out;
}

export function loadDailyHistory() {
  const raw = readJson(DAILY_HISTORY_KEY, {});
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return raw;
}

export function loadDailyRun(dateStr) {
  if (!dateStr) return null;
  const history = loadDailyHistory();
  const run = history[dateStr];
  return run && typeof run === "object" ? run : null;
}

export function saveDailyProgress(dateStr, patch = {}) {
  if (!dateStr || typeof dateStr !== "string") return null;
  const history = loadDailyHistory();
  const existing = history[dateStr] && typeof history[dateStr] === "object" ? history[dateStr] : {};
  const next = { ...existing };

  if (patch.floorIdx !== undefined) next.floorIdx = toNonNegInt(patch.floorIdx);
  if (patch.picks !== undefined) {
    next.picks = Array.isArray(patch.picks)
      ? patch.picks.map((p, idx) => compactPickEntry(p, idx))
      : [];
  }
  if (patch.completed !== undefined) next.completed = Boolean(patch.completed);
  if (patch.totalScore !== undefined) next.totalScore = toNonNegInt(patch.totalScore);
  if (patch.cleared !== undefined) next.cleared = toNonNegInt(patch.cleared);
  if (patch.bossId !== undefined) next.bossId = patch.bossId == null ? null : String(patch.bossId);
  if (patch.seedVer !== undefined) next.seedVer = toNonNegInt(patch.seedVer);
  next.updatedAt = Number.isFinite(Number(patch.updatedAt)) ? Number(patch.updatedAt) : Date.now();

  history[dateStr] = next;
  writeJson(DAILY_HISTORY_KEY, history);
  return next;
}

function defaultCareerStats() {
  return {
    duels: 0,
    correct: 0,
    upsetAttempts: 0,
    upsetHits: 0,
    bossAttempts: 0,
    bossClears: 0,
    totalUsd: 0,
    totalNuln: 0,
    dailyCompleted: 0,
    currentDailyStreak: 0,
    bestDailyStreak: 0,
    lastCompletedDate: null,
    completedDates: [],
  };
}

function normalizeCareerStats(raw) {
  const base = defaultCareerStats();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;

  const seen = new Set();
  const completedDates = [];
  if (Array.isArray(raw.completedDates)) {
    for (const d of raw.completedDates) {
      if (isValidDateStr(d) && !seen.has(d)) {
        seen.add(d);
        completedDates.push(d);
      }
    }
  }
  completedDates.sort();

  const currentDailyStreak = toNonNegInt(raw.currentDailyStreak);
  const bestDailyStreak = Math.max(toNonNegInt(raw.bestDailyStreak), currentDailyStreak);

  return {
    duels: toNonNegInt(raw.duels),
    correct: toNonNegInt(raw.correct),
    upsetAttempts: toNonNegInt(raw.upsetAttempts),
    upsetHits: toNonNegInt(raw.upsetHits),
    bossAttempts: toNonNegInt(raw.bossAttempts),
    bossClears: toNonNegInt(raw.bossClears),
    totalUsd: toNonNegNum(raw.totalUsd),
    totalNuln: toNonNegNum(raw.totalNuln),
    dailyCompleted: Math.max(toNonNegInt(raw.dailyCompleted), completedDates.length),
    currentDailyStreak,
    bestDailyStreak,
    lastCompletedDate: isValidDateStr(raw.lastCompletedDate) ? raw.lastCompletedDate : null,
    completedDates,
  };
}

export function loadCareerStats() {
  return normalizeCareerStats(readJson(CAREER_STATS_KEY, null));
}

export function recordDuelResult({
  mode = "daily",
  isArchive = false,
  correct = false,
  favoritePct,
  isBoss = false,
  usdTotal = 0,
  nulnTotal = 0,
} = {}) {
  const stats = loadCareerStats();
  if (isArchive || mode === "challenge") return stats;

  if (mode !== "slider") {
    stats.duels += 1;
    if (correct) stats.correct += 1;

    const fav = Number(favoritePct);
    if (Number.isFinite(fav) && fav < 0.65) {
      stats.upsetAttempts += 1;
      if (correct) stats.upsetHits += 1;
    }

    if (isBoss) {
      stats.bossAttempts += 1;
      if (correct) stats.bossClears += 1;
    }
  }

  stats.totalUsd += toNonNegNum(usdTotal);
  stats.totalNuln += toNonNegNum(nulnTotal);

  writeJson(CAREER_STATS_KEY, stats);
  return stats;
}

export function recordDailyCompletion(
  dateStr,
  { isArchive = false, todayStr } = {}
) {
  const stats = loadCareerStats();
  if (isArchive) return stats;

  if (isValidDateStr(dateStr)) {
    if (!stats.completedDates.includes(dateStr)) {
      stats.completedDates.push(dateStr);
      stats.completedDates.sort();
    }
    stats.dailyCompleted = stats.completedDates.length;
  }

  if (isValidDateStr(dateStr) && isValidDateStr(todayStr) && dateStr === todayStr) {
    const yesterday = prevDateStr(todayStr);
    if (stats.lastCompletedDate === yesterday) {
      stats.currentDailyStreak = (stats.currentDailyStreak || 0) + 1;
    } else if (stats.lastCompletedDate === todayStr) {
      // Same-day repeat completion keeps the existing streak unchanged.
    } else {
      stats.currentDailyStreak = 1;
    }
    stats.bestDailyStreak = Math.max(stats.bestDailyStreak || 0, stats.currentDailyStreak);
    stats.lastCompletedDate = todayStr;
  }

  writeJson(CAREER_STATS_KEY, stats);
  return stats;
}

export function getArchiveEntries(todayStr) {
  const history = loadDailyHistory();
  const entries = [];
  const added = new Set();

  const todayMs = parseUtcDateMs(todayStr);
  const dayOneMs = parseUtcDateMs(DAY_ONE_STR);

  if (Number.isFinite(todayMs) && Number.isFinite(dayOneMs) && todayMs >= dayOneMs) {
    const totalSpan = Math.round((todayMs - dayOneMs) / MS_PER_DAY) + 1;
    const count = Math.min(totalSpan, MAX_ARCHIVE_DAYS);
    for (let i = 0; i < count; i++) {
      const dateStr = formatUtcDate(todayMs - i * MS_PER_DAY);
      added.add(dateStr);
      entries.push({
        dateStr,
        dayNumber: dayNumberForDate(dateStr),
        isToday: dateStr === todayStr,
        isVault: false,
        run: history[dateStr] && typeof history[dateStr] === "object" ? history[dateStr] : null,
      });
    }
  }

  for (const dateStr of VAULT_DATES) {
    if (added.has(dateStr)) continue;
    added.add(dateStr);
    entries.push({
      dateStr,
      dayNumber: "VAULT",
      isToday: dateStr === todayStr,
      isVault: true,
      run: history[dateStr] && typeof history[dateStr] === "object" ? history[dateStr] : null,
    });
  }

  return entries;
}

export function loadBestEndless() {
  const store = getStorage();
  if (!store) return 0;
  try {
    return toNonNegInt(store.getItem(BEST_STREAK_KEY));
  } catch {
    return 0;
  }
}

export function saveBestEndless(n) {
  const val = toNonNegInt(n);
  const store = getStorage();
  if (store) {
    try {
      store.setItem(BEST_STREAK_KEY, String(val));
    } catch {
      // Ignore quota/security failures gracefully.
    }
  }
  return val;
}
