// "Dakkle" — Daily Dice Duels: doodle-first, single-click grimdark tabletop MathHammer Dungeon controller.
// Runs Cage Match simulations lazily via an ES module Web Worker (simClient.js / sim.worker.js).
import { UNITS, DUNGEON_STAGES, TWISTS } from "./data.js";
import {
  defaultMods,
  computeDuelEconomy,
  scoreDuelPick,
  assignMemeCaptions,
  classifyMatchupScenario,
  buildMatchupHook,
  getTodayDateStr,
  dayNumberFromDate,
  engagementInfo,
  fmtNum,
  fmtUSD,
  clamp,
} from "./engine.js";
import { renderDoodleSVG, computePairScale, ensureDoodlesLoaded, isDoodleLoaded } from "./doodles.js";
import { createDiceTray } from "./dicetray.js";
import { sound } from "./audio.js";
import { simClient } from "./simClient.js";
import {
  loadDailyRun,
  saveDailyProgress,
  recordDuelResult,
  recordDailyCompletion,
  loadBestEndless,
  saveBestEndless,
} from "./storage.js";
import { decodeChallengeParam } from "./share.js";
import { createBattleMap } from "./battlemap.js";
import { getRangedProfile, getMeleeProfile, drawBlastRing } from "./combatVfx.js";
import { $, escHtml } from "./ui/dom.js";
import { renderUnitBadges, getTwistVisual, renderCardImpact } from "./ui/badges.js";
import { isAboutModalOpen, closeAboutModal, bindAboutModalDelegation } from "./ui/aboutModal.js";
import { renderRoster } from "./ui/rosterView.js";
import { sizeClashCanvas, drawClashPhasePill, drawProjectile, buildCalloutPools } from "./ui/clashFx.js";
import { createScorecardController } from "./ui/scorecard.js";
import { createDrawerController, drawDuelChart } from "./ui/drawer.js";
import { createOnboarding } from "./ui/onboarding.js";

const DAILY_SEED_VER = 4;
const MATH_MODE_KEY = "tiow_math_mode_v1";

function loadMathMode() {
  try {
    return localStorage.getItem(MATH_MODE_KEY) === "1";
  } catch {
    return false;
  }
}

function saveMathMode(enabled) {
  try {
    localStorage.setItem(MATH_MODE_KEY, enabled ? "1" : "0");
  } catch {}
}

const onboarding = createOnboarding();

const state = {
  mode: "daily", // "daily" | "endless" | "challenge"
  todayStr: getTodayDateStr(),
  activeDateStr: getTodayDateStr(),
  isArchive: false,
  dungeonMeta: {
    dateStr: getTodayDateStr(),
    dayNumber: dayNumberFromDate(getTodayDateStr()),
    bossId: "warlord",
  },
  dailyStages: [], // lazily populated slots 0..4
  dailyResults: [], // { matchup, result }
  floorIdx: 0,

  endlessMatch: null,
  endlessStreak: 0,
  endlessBest: loadBestEndless(),
  endlessPrevKey: "",

  challengePayload: null,
  challengeMatch: null,

  loading: false,
  loadError: "",
  pickedSide: null, // null | "A" | "B"
  phase: "pick", // "pick" | "clashing" | "reveal" | "scorecard"
  lastResult: null,
  mathMode: loadMathMode(),
  stageView: "cards", // "cards" | "battle"

  nerdOpen: false,
  nerdTab: "round", // "round" | "map" | "stats" | "sandbox"
  nerdChartTab: "attrition", // "attrition" | "hist"
  paintPace: "tabletop",
  mapSource: "arena", // "arena" | "sandbox"

  // Sandbox Lab state
  lab: {
    unitAId: "hearthkyn",
    countA: 34,
    unitBId: "avatar",
    countB: 1,
    engagement: "clash",
    mods: defaultMods(),
    lastDuel: null,
    reqId: 0,
  },

  animId: null,
  clashTimers: [],
  clashStartMs: 0,
  clashSkipFn: null,
  particles: [],
  impacts: [],
  chargeLines: [],
  floatingTexts: [],
};

let diceTray = null;
let inlineBattleMap = null;
let inlineBigKillTimer = null;
let clashShakeCleanup = null;
let loadSeq = 0;

function syncStageViewUI(canBattle, showBattle) {
  const vsWrap = $("vs-stage-wrap");
  const trayPanel = $("dice-tray-panel");
  const inlineWrap = $("inline-battle-wrap");
  const watchBtn = $("btn-watch-battle");

  const activeBattle = Boolean(canBattle && showBattle);
  if (vsWrap) vsWrap.classList.toggle("hidden", activeBattle);
  if (inlineWrap) inlineWrap.classList.toggle("hidden", !activeBattle);

  const wantTray =
    !activeBattle &&
    (state.phase === "reveal"
      ? Boolean(diceTray)
      : state.phase === "clashing" && Boolean(diceTray?.isVisible()));
  if (trayPanel) trayPanel.classList.toggle("hidden", !wantTray);

  if (watchBtn) {
    watchBtn.classList.toggle("is-active", activeBattle);
    watchBtn.textContent = activeBattle ? "✏️ CARDS" : "🗺 BATTLE";
    watchBtn.setAttribute(
      "aria-label",
      activeBattle ? "Return to contender cards (W)" : "Watch top-down Mini-RTS battle replay (W)"
    );
  }
}

function destroyInlineBattleMap() {
  if (inlineBigKillTimer) {
    clearTimeout(inlineBigKillTimer);
    inlineBigKillTimer = null;
  }
  $("arena-frame")?.classList.remove("shake-sm");
  if (inlineBattleMap) {
    inlineBattleMap.destroy();
    inlineBattleMap = null;
  }
  state.stageView = "cards";
  $("vs-stage-wrap")?.classList.remove("hidden");
  $("inline-battle-wrap")?.classList.add("hidden");
  const watchBtn = $("btn-watch-battle");
  if (watchBtn) {
    watchBtn.classList.remove("is-active");
    watchBtn.textContent = "🗺 BATTLE";
    watchBtn.setAttribute("aria-label", "Watch top-down Mini-RTS battle replay (W)");
  }
}

function setStageView(view) {
  const canBattle = state.phase === "reveal" && Boolean(currentMatch()?.duel?.winnerTimeline);
  const next = view === "battle" && canBattle ? "battle" : "cards";
  state.stageView = next;

  const showBattle = next === "battle";
  const inlineWrap = $("inline-battle-wrap");

  if (showBattle && inlineWrap) {
    pauseDrawerBattleMap(); // Never allow dual simultaneous battleMap playback
    state.mapSource = "arena";
    if (!inlineBattleMap) {
      inlineBattleMap = createBattleMap(inlineWrap, {
        compact: true,
        sound,
        onBigKill: () => {
          const frame = $("arena-frame");
          if (!frame) return;
          if (inlineBigKillTimer) {
            clearTimeout(inlineBigKillTimer);
            inlineBigKillTimer = null;
          }
          frame.classList.remove("shake-sm");
          void frame.offsetWidth;
          frame.classList.add("shake-sm");
          inlineBigKillTimer = setTimeout(() => {
            inlineBigKillTimer = null;
            frame.classList.remove("shake-sm");
          }, 260);
        },
      });
    }
    syncStageViewUI(canBattle, true);
    inlineBattleMap.load(currentMatch());
    inlineBattleMap.play();
  } else {
    destroyInlineBattleMap();
    syncStageViewUI(canBattle, false);
    if (diceTray && state.phase === "reveal") {
      diceTray.sizeCanvas();
    }
  }
}

function applyMathModeUI() {
  document.body.classList.toggle("math-mode", state.mathMode);
  const btn = $("btn-math-mode");
  if (btn) {
    btn.classList.toggle("active", state.mathMode);
    btn.setAttribute("aria-pressed", String(state.mathMode));
  }
  if (diceTray && state.phase === "reveal" && state.stageView === "cards") {
    diceTray.sizeCanvas();
  }
  if (state.phase !== "clashing" && state.phase !== "scorecard") {
    renderMain();
  }
}

function toggleMathMode() {
  state.mathMode = !state.mathMode;
  saveMathMode(state.mathMode);
  applyMathModeUI();
}

function clearClashTimers() {
  for (const id of state.clashTimers) clearTimeout(id);
  state.clashTimers = [];
  state.clashStartMs = 0;
  state.clashSkipFn = null;
  if (state.animId) {
    cancelAnimationFrame(state.animId);
    state.animId = null;
  }
  if (inlineBigKillTimer) {
    clearTimeout(inlineBigKillTimer);
    inlineBigKillTimer = null;
  }
  if (clashShakeCleanup) {
    clashShakeCleanup();
  }
  state.particles = [];
  state.impacts = [];
  state.chargeLines = [];
  state.floatingTexts = [];
  $("card-a")?.classList.remove("atk-recoil-a", "atk-lunge-a", "hit-shake");
  $("card-b")?.classList.remove("atk-recoil-b", "atk-lunge-b", "hit-shake");
  const frame = $("arena-frame");
  if (frame) frame.classList.remove("shake-lg", "shake-sm");
}

function currentMatch() {
  if (state.mode === "daily") return state.dailyStages[state.floorIdx] || null;
  if (state.mode === "endless") return state.endlessMatch;
  if (state.mode === "challenge") return state.challengeMatch;
  return null;
}

function portraitIdFor(side) {
  return side.unit.id === "intercessor" && side.count === 1 ? "marine" : side.unit.id;
}

function renderFighterPortrait(slotEl, side, sideKey, salt, mood = "idle", scaleOpts = null) {
  if (!slotEl || !side) return;
  const pid = portraitIdFor(side);
  const scaleTag =
    scaleOpts && Number.isFinite(scaleOpts.scale)
      ? `${scaleOpts.scale.toFixed(3)}:${scaleOpts.heightIn}`
      : "1";
  const artKey = `doodle:${salt}:${sideKey}:${pid}:${mood}:${scaleTag}`;
  slotEl.classList.toggle("is-ko", mood === "ko");
  slotEl.classList.toggle("is-victory", mood === "victory");
  if (slotEl.dataset.artKey === artKey && slotEl.childElementCount > 0) return;
  slotEl.dataset.artKey = artKey;
  slotEl.innerHTML = renderDoodleSVG(pid, sideKey, mood, scaleOpts);
  if (!isDoodleLoaded(pid)) {
    ensureDoodlesLoaded([pid])
      .then(() => {
        if (slotEl.dataset.artKey === artKey) {
          slotEl.innerHTML = renderDoodleSVG(pid, sideKey, mood, scaleOpts);
        }
      })
      .catch(() => {});
  }
}

function bumpScorePlate() {
  const plate = $("score-plate");
  if (!plate) return;
  plate.classList.remove("score-bump");
  void plate.offsetWidth;
  plate.classList.add("score-bump");
}

function setLoading(isLoading, msg = "⚙ COGITATING MATCHUP...") {
  state.loading = isLoading;
  document.body.dataset.loading = isLoading ? "true" : "false";
  const prompt = $("pick-prompt");
  const textEl = $("pick-prompt-text");
  const keysEl = $("pick-prompt-keys");
  if (isLoading && prompt && textEl) {
    prompt.classList.remove("hidden");
    prompt.classList.add("is-clashing");
    textEl.textContent = msg;
    if (keysEl) keysEl.classList.add("hidden");
  } else if (!isLoading) {
    updatePickPrompt();
  }
  const nextBtn = $("btn-next");
  if (nextBtn) nextBtn.disabled = isLoading;
  const cardA = $("card-a");
  const cardB = $("card-b");
  if (isLoading) {
    cardA?.classList.remove("selectable");
    cardB?.classList.remove("selectable");
  }
}

function serializeCompactPick(floorIdx, m, res) {
  const econ = m.duel.economy;
  return {
    floorIdx,
    pickedSide: res.pickedSide,
    correct: res.correct,
    points: res.points,
    tier: res.tier,
    stamp: res.stamp,
    subtext: res.subtext,
    emoji: res.emoji,
    winner: m.duel.winner,
    favPct: m.duel.favoritePct,
    aId: m.sideA.unit.id,
    cA: m.sideA.count,
    bId: m.sideB.unit.id,
    cB: m.sideB.count,
    twistId: m.twist?.id || null,
    engagement: m.rules.engagement,
    usdA: econ.a.usd,
    usdB: econ.b.usd,
  };
}

// =========================================================================
// INITIALIZATION (LAZY LIVE + WEB WORKER)
// =========================================================================
let initialized = false;

function init() {
  if (initialized) return;
  initialized = true;
  bindAboutModalDelegation();
  const params = new URLSearchParams(window.location.search);
  if (params.get("roster") === "1" || params.get("gallery") === "1") {
    renderRoster(params.get("unit") || null);
    return;
  }

  diceTray = createDiceTray({
    panel: $("dice-tray-panel"),
    canvas: $("dice-tray-canvas"),
    titleEl: $("tray-title"),
    phaseEl: $("tray-phase"),
    hitsEl: $("tray-hits"),
    woundsEl: $("tray-wounds"),
    savesEl: $("tray-saves"),
    dmgEl: $("tray-dmg"),
    btnReroll: $("btn-tray-reroll"),
    btnFlip: $("btn-tray-flip"),
  });

  bindEvents();
  updateMuteUI();
  document.body.classList.toggle("math-mode", state.mathMode);
  const mathBtn = $("btn-math-mode");
  if (mathBtn) {
    mathBtn.classList.toggle("active", state.mathMode);
    mathBtn.setAttribute("aria-pressed", String(state.mathMode));
  }

  const duelParam = params.get("duel");
  if (duelParam) {
    const decoded = decodeChallengeParam(duelParam);
    if (decoded) {
      loadIncomingChallenge(decoded);
      return;
    }
  }

  loadDailyDate(state.todayStr, false);
}

async function loadDailyDate(dateStr, isArchive = false) {
  const mySeq = ++loadSeq;
  clearClashTimers();
  destroyInlineBattleMap();
  destroyDrawerBattleMap();
  state.mapSource = "arena";
  if (diceTray) diceTray.hide();

  state.mode = "daily";
  state.activeDateStr = dateStr;
  state.isArchive = Boolean(isArchive);
  state.dailyStages = [];
  state.dailyResults = [];
  state.pickedSide = null;
  state.lastResult = null;
  state.phase = "pick";

  const rawSaved = isArchive ? null : loadDailyRun(dateStr);
  const saved = rawSaved && rawSaved.seedVer === DAILY_SEED_VER ? rawSaved : null;
  const completedSaved = Boolean(
    saved && saved.completed && Array.isArray(saved.picks) && saved.picks.length >= 5
  );
  const resumeFloor = completedSaved
    ? 4
    : saved && Array.isArray(saved.picks)
      ? clamp(saved.picks.filter(Boolean).length, 0, 4)
      : 0;

  state.floorIdx = resumeFloor;
  setLoading(true, isArchive ? `⚙ LOADING ARCHIVE ${dateStr}...` : "⚙ COGITATING FLOOR I...");
  renderChrome();
  renderDungeonTrack();

  try {
    if (completedSaved) {
      const full = await simClient.getDailyAll(dateStr);
      if (mySeq !== loadSeq) return;
      state.dungeonMeta = { dateStr: full.dateStr, dayNumber: full.dayNumber, bossId: full.bossId };
      state.dailyStages = full.stages;
      state.dailyResults = saved.picks.slice(0, 5).map((pk, idx) => ({
        matchup: full.stages[idx],
        result: {
          correct: pk.correct,
          pickedSide: pk.pickedSide,
          winner: pk.winner,
          points: pk.points,
          tier: pk.tier,
          stamp: pk.stamp,
          subtext: pk.subtext,
          emoji: pk.emoji,
        },
      }));
      state.phase = "scorecard";
      setLoading(false);
      renderMain();
      return;
    }

    // Lazy Live: compute ONLY up to the active floor off-thread!
    const res = await simClient.getDailyStage(dateStr, resumeFloor);
    if (mySeq !== loadSeq) return;
    state.dungeonMeta = { dateStr: res.dateStr, dayNumber: res.dayNumber, bossId: res.bossId };
    state.dailyStages[resumeFloor] = res.stage;

    // Hydrate prior floor results if resuming mid-run
    if (saved && Array.isArray(saved.picks) && resumeFloor > 0) {
      saved.picks.forEach((pk, idx) => {
        if (!pk || idx >= resumeFloor) return;
        state.dailyResults[idx] = {
          matchup: state.dailyStages[idx] || null,
          result: {
            correct: pk.correct,
            pickedSide: pk.pickedSide,
            winner: pk.winner,
            points: pk.points,
            tier: pk.tier,
            stamp: pk.stamp,
            subtext: pk.subtext,
            emoji: pk.emoji,
          },
        };
      });
      // Backfill earlier stage objects asynchronously for Scorecard receipt rows
      for (let i = 0; i < resumeFloor; i++) {
        simClient
          .getDailyStage(dateStr, i)
          .then((prev) => {
            if (mySeq !== loadSeq) return;
            state.dailyStages[i] = prev.stage;
            if (state.dailyResults[i]) state.dailyResults[i].matchup = prev.stage;
          })
          .catch(() => {});
      }
    }

    await ensureDoodlesLoaded([res.stage.sideA.unit.id, res.stage.sideB.unit.id]);
    if (mySeq !== loadSeq) return;
    setLoading(false);
    renderMain();
  } catch (err) {
    if (mySeq !== loadSeq) return;
    setLoading(false);
    state.loadError = String(err?.message || err);
    updatePickPrompt();
  }
}

async function loadIncomingChallenge(decoded) {
  const mySeq = ++loadSeq;
  clearClashTimers();
  destroyInlineBattleMap();
  destroyDrawerBattleMap();
  state.mapSource = "arena";
  if (diceTray) diceTray.hide();

  state.mode = "challenge";
  state.isArchive = false;
  state.challengePayload = decoded;
  state.pickedSide = null;
  state.lastResult = null;
  state.phase = "pick";
  setLoading(true, "⚙ LOADING FRIEND CHALLENGE...");
  renderChrome();
  renderDungeonTrack();

  try {
    const uA = UNITS.find((u) => u.id === decoded.unitAId);
    const uB = UNITS.find((u) => u.id === decoded.unitBId);
    if (!uA || !uB) {
      setLoading(false);
      loadDailyDate(state.todayStr, false);
      return;
    }
    const realTwist =
      decoded.twistId && Object.hasOwn(TWISTS, decoded.twistId) ? TWISTS[decoded.twistId] : null;
    const effectiveMods = { ...(realTwist?.mods || {}), ...(decoded.mods || {}) };
    const rules = {
      engagement: decoded.engagement,
      modsA: { ...defaultMods(), ...effectiveMods },
      modsB: { ...defaultMods(), ...effectiveMods },
    };
    const duel = await simClient.simulateDuelAsync(uA.id, decoded.countA, uB.id, decoded.countB, rules, {
      trials: 1200,
    });
    if (mySeq !== loadSeq) return;
    const sA = { unit: uA, count: decoded.countA };
    const sB = { unit: uB, count: decoded.countB };
    state.challengeMatch = {
      stage: {
        id: 0,
        roman: "VS",
        name: "CHALLENGE DUEL",
        ptsLabel: "CUSTOM",
        bounty: 1,
        icon: "🔗",
        isBoss: false,
      },
      sideA: sA,
      sideB: sB,
      rules,
      twist: realTwist ? { ...realTwist, engagement: decoded.engagement, mods: effectiveMods } : null,
      duel,
      captions: assignMemeCaptions(sA, sB, Math.random),
      scenario: classifyMatchupScenario(sA, sB),
      hook: buildMatchupHook(sA, sB),
    };
    await ensureDoodlesLoaded([uA.id, uB.id]);
    if (mySeq !== loadSeq) return;
    setLoading(false);
    renderMain();
  } catch {
    if (mySeq !== loadSeq) return;
    setLoading(false);
    loadDailyDate(state.todayStr, false);
  }
}

async function enterEndlessMode(forceNew = false) {
  const mySeq = ++loadSeq;
  clearClashTimers();
  destroyInlineBattleMap();
  destroyDrawerBattleMap();
  state.mapSource = "arena";
  if (diceTray) diceTray.hide();

  state.mode = "endless";
  state.isArchive = false;
  state.phase = "pick";
  state.pickedSide = null;
  state.lastResult = null;
  if (!state.endlessMatch || forceNew) {
    setLoading(true, "⚙ ROLLING ENDLESS DUEL...");
    renderChrome();
    renderDungeonTrack();
    const match = await simClient.getNextEndless(state.endlessPrevKey);
    if (mySeq !== loadSeq) return;
    state.endlessMatch = match;
    await ensureDoodlesLoaded([match.sideA.unit.id, match.sideB.unit.id]);
    if (mySeq !== loadSeq) return;
    setLoading(false);
  } else {
    await ensureDoodlesLoaded([state.endlessMatch.sideA.unit.id, state.endlessMatch.sideB.unit.id]);
    if (mySeq !== loadSeq) return;
  }
  renderMain();
}

function returnToToday() {
  if (window.location.search.includes("duel=")) {
    const cleanUrl = window.location.origin + window.location.pathname;
    window.history.replaceState({}, "", cleanUrl);
  }
  loadDailyDate(state.todayStr, false);
}

// =========================================================================
// EVENTS
// =========================================================================
function bindEvents() {
  // Dice tray post-reveal controls
  $("btn-tray-reroll").addEventListener("click", () => {
    if (state.phase !== "reveal" || !diceTray) return;
    sound.playDiceRoll();
    diceTray.setControlsLocked(true);
    diceTray.rollForSide(currentMatch(), diceTray.getActiveSideKey(), () => {
      diceTray.setControlsLocked(state.phase !== "reveal");
    });
  });
  $("btn-tray-flip").addEventListener("click", () => {
    if (state.phase !== "reveal" || !diceTray) return;
    sound.playDiceRoll();
    const other = diceTray.getActiveSideKey() === "A" ? "B" : "A";
    diceTray.setControlsLocked(true);
    diceTray.rollForSide(currentMatch(), other, () => {
      diceTray.setControlsLocked(state.phase !== "reveal");
    });
  });

  // 2 Mode pills (Daily & Endless)
  $("btn-mode-daily").addEventListener("click", () => {
    sound.playClick();
    if (state.mode === "daily" && !state.isArchive && state.phase !== "scorecard") return;
    returnToToday();
  });
  $("btn-mode-endless").addEventListener("click", () => {
    sound.playClick();
    enterEndlessMode(false);
  });

  $("btn-return-today").addEventListener("click", () => {
    sound.playClick();
    returnToToday();
  });

  // Mute, Stats quick button & 1-click Math Mode toggle
  $("btn-mute").addEventListener("click", () => {
    sound.toggleMute();
    updateMuteUI();
  });
  $("btn-stats-quick")?.addEventListener("click", () => {
    sound.playClick();
    openNerdDrawer("stats");
  });
  $("btn-math-mode")?.addEventListener("click", () => {
    sound.playClick();
    toggleMathMode();
  });

  // Slim Math Mode Quick-Nav Bar
  $("btn-math-open-round")?.addEventListener("click", () => {
    sound.playClick();
    openNerdDrawer("round");
  });
  $("btn-math-open-map")?.addEventListener("click", () => {
    sound.playClick();
    state.mapSource = "arena";
    openNerdDrawer("map");
  });
  $("btn-math-open-stats")?.addEventListener("click", () => {
    sound.playClick();
    openNerdDrawer("stats");
  });
  $("btn-math-open-sandbox")?.addEventListener("click", () => {
    sound.playClick();
    openNerdDrawer("sandbox");
  });

  // Prominent inline Mini-RTS Battle controls
  $("btn-watch-battle")?.addEventListener("click", () => {
    sound.playClick();
    setStageView(state.stageView === "battle" ? "cards" : "battle");
  });

  $("btn-challenge-link").addEventListener("click", () => {
    sound.playClick();
    copyCurrentChallengeLink($("btn-challenge-link"));
  });
  $("btn-nerd-close").addEventListener("click", closeNerdDrawer);
  $("drawer-backdrop").addEventListener("click", closeNerdDrawer);

  $("tab-round-math").addEventListener("click", () => {
    sound.playClick();
    switchNerdTab("round");
  });
  $("tab-battle-map").addEventListener("click", () => {
    sound.playClick();
    state.mapSource = "arena";
    switchNerdTab("map");
  });
  $("tab-stats").addEventListener("click", () => {
    sound.playClick();
    switchNerdTab("stats");
  });
  $("tab-sandbox").addEventListener("click", () => {
    sound.playClick();
    switchNerdTab("sandbox");
  });

  // Single-click pick & fight + click-to-skip during clashing (>250ms grace)
  $("card-a").addEventListener("click", () => pickAndFight("A"));
  $("card-b").addEventListener("click", () => pickAndFight("B"));
  $("arena-frame").addEventListener("click", () => {
    if (
      state.phase === "clashing" &&
      typeof state.clashSkipFn === "function" &&
      performance.now() - state.clashStartMs > 250
    ) {
      state.clashSkipFn();
    }
  });
  $("card-a").addEventListener("keydown", (e) => {
    if (state.phase === "pick" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      pickAndFight("A");
    }
  });
  $("card-b").addEventListener("keydown", (e) => {
    if (state.phase === "pick" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      pickAndFight("B");
    }
  });

  // Next floor / duel
  $("btn-next").addEventListener("click", () => {
    sound.playClick();
    advanceFloor();
  });

  // Scorecard buttons
  $("btn-copy-score").addEventListener("click", copyDailyScore);
  $("btn-share-png").addEventListener("click", exportScorecardPNG);
  $("btn-sc-endless").addEventListener("click", () => {
    sound.playClick();
    enterEndlessMode(true);
  });
  $("btn-sc-stats")?.addEventListener("click", () => {
    sound.playClick();
    openNerdDrawer("stats");
  });
  $("btn-replay-daily").addEventListener("click", () => {
    sound.playClick();
    replayCurrentDaily();
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (isAboutModalOpen()) {
      if (e.key === "Escape") closeAboutModal();
      return;
    }
    if (e.key === "Escape" && state.nerdOpen) {
      closeNerdDrawer();
      return;
    }
    if (state.nerdOpen || state.loading) return;
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") {
      return;
    }

    const k = e.key.toLowerCase();
    if (k === "m" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      sound.playClick();
      toggleMathMode();
      return;
    }

    if (state.phase === "clashing" && (e.key === "Enter" || e.key === " ")) {
      if (typeof state.clashSkipFn === "function" && performance.now() - state.clashStartMs > 250) {
        e.preventDefault();
        state.clashSkipFn();
      }
      return;
    }

    if (state.phase === "pick") {
      if (e.key === "ArrowLeft" || e.key === "1" || k === "a") {
        e.preventDefault();
        pickAndFight("A");
      } else if (e.key === "ArrowRight" || e.key === "2" || k === "b") {
        e.preventDefault();
        pickAndFight("B");
      }
    } else if (state.phase === "reveal") {
      if (k === "w" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        sound.playClick();
        setStageView(state.stageView === "battle" ? "cards" : "battle");
        return;
      }
      if (k === "r" && state.stageView === "cards" && diceTray && !$("btn-tray-reroll")?.disabled) {
        e.preventDefault();
        $("btn-tray-reroll").click();
        return;
      }
      if (k === "f" && state.stageView === "cards" && diceTray && !$("btn-tray-flip")?.disabled) {
        e.preventDefault();
        $("btn-tray-flip").click();
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        if (tag === "BUTTON") {
          if (e.key === " " && e.target?.id === "btn-next") {
            e.preventDefault();
            sound.playClick();
            advanceFloor();
          }
          return;
        }
        if (e.key === " ") e.preventDefault();
        sound.playClick();
        advanceFloor();
      }
    }
  });

  window.addEventListener("resize", () => {
    sizeClashCanvas();
    if (diceTray && state.stageView === "cards") diceTray.sizeCanvas();
    const m = currentMatch();
    if (
      state.nerdOpen &&
      state.nerdTab === "round" &&
      m?.duel?.turnTimeline &&
      state.phase !== "pick" &&
      state.phase !== "clashing"
    ) {
      drawDuelChart($("nerd-chart-canvas"), m.duel, state.nerdChartTab);
    }
    if (state.nerdOpen && state.nerdTab === "sandbox" && state.lab.lastDuel) {
      drawDuelChart($("lab-chart-canvas"), state.lab.lastDuel, "attrition");
    }
  });
}

function applyForceCountUI(sideKey, count, subLabel, scenario = null) {
  const k = sideKey.toLowerCase();
  const crest = $(`count-crest-${k}`);
  const stack = $(`stack-${k}`);
  const pill = $(`count-pill-${k}`);
  const n = Math.max(1, Math.round(count));
  const scenKey = scenario?.key || "clash";
  const isSoloSide = (scenKey === "raid" || scenKey === "horde") && scenario?.soloSide === sideKey;
  const isSwarmSide = (scenKey === "raid" || scenKey === "horde") && scenario?.swarmSide === sideKey;

  if (crest) {
    crest.classList.remove(
      "is-solo",
      "crest-solo-ring",
      "crest-boss",
      "crest-raid-tactical",
      "crest-horde-stamp"
    );
    if (scenKey === "duel") {
      crest.textContent = "SOLO";
      crest.classList.add("is-solo", "crest-solo-ring");
    } else if (isSoloSide) {
      crest.textContent = "👑 1×";
      crest.classList.add("is-solo", "crest-boss");
    } else if (scenKey === "raid" && isSwarmSide) {
      crest.textContent = `${fmtNum(n)}×`;
      crest.classList.add("crest-raid-tactical");
    } else if (scenKey === "horde" && isSwarmSide) {
      crest.textContent = `${fmtNum(n)}×`;
      crest.classList.add("crest-horde-stamp");
    } else {
      crest.textContent = `${fmtNum(n)}×`;
      crest.classList.toggle("is-solo", n === 1);
    }
    crest.setAttribute("aria-label", `${n} ${n === 1 ? "model" : "models"}`);
  }
  if (stack) {
    stack.classList.remove(
      "stack-squad",
      "stack-horde",
      "stack-swarm",
      "stack-raid-bold",
      "stack-horde-bold"
    );
    if (scenKey === "raid" && isSwarmSide) {
      stack.classList.add("stack-raid-bold");
    } else if (scenKey === "horde" && isSwarmSide) {
      stack.classList.add("stack-horde-bold");
    } else if (scenKey !== "duel") {
      if (n >= 100) stack.classList.add("stack-swarm");
      else if (n >= 20) stack.classList.add("stack-horde");
      else if (n >= 2) stack.classList.add("stack-squad");
    }
  }
  if (pill && typeof subLabel === "string") {
    pill.textContent = subLabel;
  }
}

function pickAndFight(side) {
  if (state.loading || state.phase !== "pick" || !currentMatch()) return;
  sound.playPickPop();
  state.pickedSide = side;
  updateSelectionUI();
  triggerDuelClash();
}

function updateSelectionUI() {
  const pickA = state.pickedSide === "A";
  const pickB = state.pickedSide === "B";
  $("card-a").classList.toggle("selected", pickA);
  $("card-b").classList.toggle("selected", pickB);
  $("card-a").setAttribute("aria-pressed", String(pickA));
  $("card-b").setAttribute("aria-pressed", String(pickB));
  const ribA = $("pick-ribbon-a");
  const ribB = $("pick-ribbon-b");
  ribA.textContent = "MY PICK ✓";
  ribB.textContent = "MY PICK ✓";
  ribA.classList.toggle("hidden", !pickA);
  ribB.classList.toggle("hidden", !pickB);
}

function updatePickPrompt() {
  const prompt = $("pick-prompt");
  const textEl = $("pick-prompt-text");
  const keysEl = $("pick-prompt-keys");
  if (!prompt || !textEl) return;

  const hasError = Boolean(state.loadError);
  const showPrompt = state.loading || hasError || state.phase === "clashing";
  prompt.classList.toggle("hidden", !showPrompt);
  if (!showPrompt) return;

  prompt.classList.remove("is-boss", "is-railgun", "is-shootout", "is-melee");
  prompt.classList.toggle("is-clashing", state.phase === "clashing" || state.loading);
  if (keysEl) keysEl.classList.add("hidden");

  if (state.loading) {
    if (!textEl.textContent) textEl.textContent = "⚙ COGITATING MATCHUP...";
  } else if (hasError) {
    textEl.textContent = "Simulation error — please reload.";
  } else if (state.phase === "clashing") {
    textEl.textContent = "🎲 ROLLING DICE… (TAP TO SKIP)";
  }
}

const SVG_SOUND_ON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>`;
const SVG_SOUND_OFF = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`;

function updateMuteUI() {
  const muted = sound.isMuted();
  $("mute-icon").innerHTML = muted ? SVG_SOUND_OFF : SVG_SOUND_ON;
  $("btn-mute")?.classList.toggle("is-muted", muted);
  const btn = $("btn-mute");
  if (btn) {
    btn.setAttribute("aria-pressed", String(muted));
    btn.title = muted ? "Sound off — click to unmute" : "Sound on — click to mute";
  }
}

function renderChrome() {
  const isDaily = state.mode === "daily";
  document.body.dataset.mode = state.mode;
  document.body.dataset.phase = state.phase;
  document.body.classList.toggle("math-mode", state.mathMode);

  const mathBtn = $("btn-math-mode");
  if (mathBtn) {
    mathBtn.classList.toggle("active", state.mathMode);
    mathBtn.setAttribute("aria-pressed", String(state.mathMode));
  }

  $("btn-mode-daily").classList.toggle("active", isDaily && !state.isArchive);
  $("btn-mode-endless").classList.toggle("active", state.mode === "endless");
  $("btn-mode-daily").setAttribute("aria-selected", String(isDaily && !state.isArchive));
  $("btn-mode-endless").setAttribute("aria-selected", String(state.mode === "endless"));

  const meta = state.dungeonMeta;
  if (isDaily) {
    const cleared = state.dailyResults.slice(0, 5).filter((r) => r?.result?.correct).length;
    $("score-plate").textContent = `SCORE: ${cleared} / 5`;
    $("score-plate").title = `Daily #${meta.dayNumber} · ${meta.dateStr}`;
  } else if (state.mode === "endless") {
    $("score-plate").textContent = `STREAK: ${state.endlessStreak}`;
    $("score-plate").title = `Best streak: ${state.endlessBest}`;
  } else {
    $("score-plate").textContent = "DUEL";
    $("score-plate").title = "Shared friend challenge";
  }

  // Special banner (Archive / Incoming Challenge)
  const spStrip = $("special-strip");
  if (state.mode === "daily" && state.isArchive) {
    spStrip.classList.remove("hidden");
    $("special-strip-text").textContent = `📅 ARCHIVE · ${state.activeDateStr}`;
  } else if (state.mode === "challenge") {
    spStrip.classList.remove("hidden");
    const sp = state.challengePayload?.senderPick;
    const pickedSide =
      sp === "A" ? state.challengeMatch?.sideA : sp === "B" ? state.challengeMatch?.sideB : null;
    const pickedLabel = pickedSide?.unit
      ? `${fmtNum(pickedSide.count)}× ${pickedSide.count === 1 ? pickedSide.unit.shortName : pickedSide.unit.plural || pickedSide.unit.shortName}`
      : "";
    const spText =
      state.phase === "reveal" && pickedLabel
        ? `🔗 FRIEND PICKED: ${pickedLabel}`
        : "🔗 FRIEND CHALLENGE DUEL";
    $("special-strip-text").textContent = spText;
    $("special-strip-text").title = spText;
  } else {
    spStrip.classList.add("hidden");
  }
}

function renderDungeonTrack() {
  const track = $("dungeon-track");
  if (state.mode !== "daily") {
    track.classList.add("hidden");
    const m = currentMatch();
    // Suppress duplicate #endless-strip in Challenge mode (fixes +8px desktop overflow!)
    if (!m || state.mode === "challenge") {
      $("endless-strip").classList.add("hidden");
      return;
    }
    $("endless-strip").classList.remove("hidden");
    if (state.mode === "endless") {
      $("endless-weight").textContent = `${m.stage.icon} ${m.stage.name}`;
      $("endless-streak-text").textContent = `BEST: ${state.endlessBest}`;
    }
    return;
  }

  track.classList.remove("hidden");
  $("endless-strip").classList.add("hidden");
  track.innerHTML = DUNGEON_STAGES.map((st, idx) => {
    const rec = state.dailyResults[idx];
    let cls = "dungeon-node";
    if (st.isBoss) cls += " is-boss";
    if (rec) cls += rec.result.correct ? " cleared" : " failed";
    else if (idx === state.floorIdx && state.phase !== "scorecard") cls += " active";

    const statusIcon = rec ? (rec.result.correct ? "✓" : "✕") : st.icon;
    const bossLabel =
      idx === 4 && state.dailyStages[4]?.stage?.name ? state.dailyStages[4].stage.name : st.name;
    return `
      <div class="${cls}" title="Floor ${st.roman}: ${bossLabel}">
        <span aria-hidden="true">${statusIcon}</span>
        <span>${st.roman}</span>
        <span class="dungeon-node-name">${bossLabel}</span>
      </div>`;
  }).join("");
}

function renderMain() {
  onboarding.sync(state.phase);
  renderChrome();
  renderDungeonTrack();

  if (state.phase === "scorecard") {
    destroyInlineBattleMap();
    if (diceTray) diceTray.hide();
    $("game-view").classList.add("hidden");
    $("scorecard-view").classList.remove("hidden");
    renderScorecard();
    if (state.nerdOpen) renderNerdDrawer();
    return;
  }

  $("game-view").classList.remove("hidden");
  $("scorecard-view").classList.add("hidden");

  const m = currentMatch();
  if (!m) {
    updatePickPrompt();
    return;
  }
  const { sideA, sideB, rules, twist, duel, stage } = m;
  const scenario = m.scenario || classifyMatchupScenario(sideA, sideB);
  const hook = m.hook || buildMatchupHook(sideA, sideB);
  const pairScale = computePairScale(sideA.unit, sideB.unit);

  const engagementId = rules.engagement || "clash";
  const hasRuleTwist = Boolean(twist && Object.keys(twist.mods || {}).length > 0);
  const twVis = getTwistVisual(twist);
  document.body.dataset.engagement = engagementId;
  document.body.dataset.twistTheme = twVis ? twVis.theme : "";
  document.body.dataset.scenario = scenario.key;
  const arenaFrame = $("arena-frame");
  arenaFrame.dataset.engagement = engagementId;
  arenaFrame.dataset.twist = hasRuleTwist ? twist.id : "";
  arenaFrame.dataset.twistTheme = twVis ? twVis.theme : "";
  arenaFrame.dataset.scenario = scenario.key;
  arenaFrame.classList.toggle("boss-stage", Boolean(stage.isBoss));

  // Option 5: Full-bleed Arena Marquee Band (Warp Twist overrides into hazard/themed band)
  const eng = engagementInfo(engagementId);
  const banner = $("encounter-banner");
  const pill = $("encounter-pill");
  const twistPill = $("twist-pill");
  const descEl = $("encounter-desc");
  const tagEl = $("encounter-tag");
  if (hasRuleTwist && twVis) {
    if (banner) banner.className = `encounter-banner is-marquee is-twist-marquee theme-${twVis.theme}`;
    pill.textContent = `${twVis.icon} ${twist.label}`;
    pill.className = "encounter-pill font-display is-marquee-head";
    pill.title = twist.desc || "";
    if (twistPill) {
      twistPill.textContent =
        engagementId === "shootout" ? "🎯 GUNS" : engagementId === "melee" ? "🪓 MELEE" : "⚔️ FULL";
      twistPill.title = eng.summary || "";
      twistPill.className = "encounter-pill is-base-mode font-display";
    }
    descEl.textContent = state.mathMode ? twist.desc || "" : "";
    descEl.title = twist.desc || "";
    if (tagEl) {
      tagEl.textContent = twVis.tag;
      tagEl.title = twist.desc || "";
    }
  } else {
    if (banner) banner.className = `encounter-banner is-marquee is-eng-${engagementId}`;
    const engLabel =
      twist && (twist.id === "shootout_24" || twist.id === "melee_pit") ? twist.label : eng.label;
    pill.textContent = `${eng.icon} ${engLabel}`;
    pill.className = "encounter-pill font-display is-marquee-head";
    pill.title = eng.summary || "";
    if (twistPill) twistPill.className = "encounter-pill is-base-mode hidden font-display";
    const fullSum = eng.summary || "";
    descEl.textContent = state.mathMode ? fullSum : eng.shortSummary || fullSum;
    descEl.title = fullSum;
    if (tagEl) {
      tagEl.textContent =
        engagementId === "shootout"
          ? "GUNS ONLY"
          : engagementId === "melee"
            ? "NO GUNS · BRAWL"
            : "T1 🎯 → T2+ ⚔️";
      tagEl.title = fullSum;
    }
  }

  // Stage 1: Borderless Color-Split Poster Headline (Proposal C)
  const hookEl = $("matchup-hook");
  if (hookEl) {
    const grudgeHtml = hook.isGrudge
      ? `<span class="hk-grudge">★ GRUDGE</span> ${hook.prefix ? `<span class="hk-pre">${escHtml(hook.prefix)}</span> ` : ""}`
      : "";
    const partAHtml = `<span class="${hook.aIsBoi ? "hk-boi" : "hk-a"}">${escHtml(hook.partA)}</span>`;
    const partBHtml = `<span class="${hook.bIsBoi ? "hk-boi" : "hk-b"}">${escHtml(hook.partB)}</span>`;
    hookEl.innerHTML = `${grudgeHtml}${partAHtml} <span class="hk-vs">vs.</span> ${partBHtml}`;
    hookEl.classList.toggle("is-grudge", Boolean(hook.isGrudge));
    hookEl.title = hook.plainText || "";
  }

  // Center VS scenario + mode chips + adaptive card PICK verbs
  const scenChip = $("vs-scenario-chip");
  if (scenChip) {
    scenChip.textContent = `${scenario.icon} ${scenario.chip}`;
    scenChip.className = `vs-scenario-chip font-display is-scen-${scenario.key}`;
  }
  const vsChip = $("vs-mode-chip");
  if (vsChip) {
    if (twVis) {
      vsChip.textContent = twVis.vsChip;
      vsChip.className = `vs-mode-chip font-display is-twist-${twVis.theme}`;
    } else if (engagementId === "shootout") {
      vsChip.textContent = '24" ⟰';
      vsChip.className = "vs-mode-chip font-display is-eng-shootout";
    } else if (engagementId === "melee") {
      vsChip.textContent = "CAGE";
      vsChip.className = "vs-mode-chip font-display is-eng-melee";
    } else {
      vsChip.textContent = "T1🎯→T2⚔";
      vsChip.className = "vs-mode-chip font-display is-eng-clash";
    }
  }
  const ctaVerb =
    twVis?.verb ||
    (engagementId === "shootout" ? "PICK 🎯" : engagementId === "melee" ? "PICK 🪓" : "PICK ⚔");
  const ctaModCls =
    twVis?.ctaCls ||
    (engagementId === "shootout" ? "cta-shoot" : engagementId === "melee" ? "cta-melee" : "");
  const ctaClass = ctaModCls ? `card-cta font-display ${ctaModCls}` : "card-cta font-display";
  if ($("cta-a")) $("cta-a").className = ctaClass;
  if ($("cta-b")) $("cta-b").className = ctaClass;
  if ($("cta-verb-a")) $("cta-verb-a").textContent = ctaVerb;
  if ($("cta-verb-b")) $("cta-verb-b").textContent = ctaVerb;

  // Unconditionally keep #vs-stage-wrap / #inline-battle-wrap / #dice-tray-panel in sync
  const canBattle = state.phase === "reveal" && Boolean(duel?.winnerTimeline);
  if (!canBattle) {
    destroyInlineBattleMap();
  }
  const showBattle = canBattle && state.stageView === "battle";
  syncStageViewUI(canBattle, showBattle);

  // Cards & animation state reset
  const cardA = $("card-a");
  const cardB = $("card-b");
  if (state.phase === "pick") {
    cardA.className = "fighter-card card-a selectable";
    cardB.className = "fighter-card card-b selectable";
  }
  const isDuelScen = scenario.key === "duel";
  const isSoloA = (scenario.key === "raid" || scenario.key === "horde") && scenario.soloSide === "A";
  const isSoloB = (scenario.key === "raid" || scenario.key === "horde") && scenario.soloSide === "B";
  cardA.classList.toggle("is-champ", isDuelScen);
  cardB.classList.toggle("is-champ", isDuelScen);
  cardA.classList.toggle("is-boss", isSoloA);
  cardB.classList.toggle("is-boss", isSoloB);

  // Bespoke Napkin / Flork Doodles with Option 1 true-scale zoom + margin ruler
  const salt = `${state.mode}-${state.activeDateStr}-${state.floorIdx}-${sideA.unit.id}-${sideB.unit.id}`;
  const isTimeDecision = Boolean(duel.endedByTime);
  let moodA = "idle";
  let moodB = "idle";
  if (state.phase === "reveal") {
    if (duel.winner === "A") {
      moodA = "victory";
      moodB = isTimeDecision ? "idle" : "ko";
    } else {
      moodB = "victory";
      moodA = isTimeDecision ? "idle" : "ko";
    }
  }
  renderFighterPortrait($("portrait-a"), sideA, "A", salt, moodA, pairScale.a);
  renderFighterPortrait($("portrait-b"), sideB, "B", salt, moodB, pairScale.b);

  // Count crest + stacked deck + points strip (PTS shown in Math Mode)
  const ptsA = Math.round(sideA.count * sideA.unit.pts);
  const ptsB = Math.round(sideB.count * sideB.unit.pts);
  applyForceCountUI("A", sideA.count, `${fmtNum(ptsA)} PTS`, scenario);
  applyForceCountUI("B", sideB.count, `${fmtNum(ptsB)} PTS`, scenario);

  $("name-a").textContent = sideA.count === 1 ? sideA.unit.name : sideA.unit.plural;
  $("name-b").textContent = sideB.count === 1 ? sideB.unit.name : sideB.unit.plural;
  renderUnitBadges($("badges-a"), sideA.unit, engagementId, twist, scenario, "A", sideA.count);
  renderUnitBadges($("badges-b"), sideB.unit, engagementId, twist, scenario, "B", sideB.count);
  renderCardImpact($("impact-a"), sideA.unit, engagementId, twist);
  renderCardImpact($("impact-b"), sideB.unit, engagementId, twist);

  const bountyEl = $("vs-bounty");
  if (bountyEl) {
    bountyEl.classList.remove("is-daily");
    bountyEl.classList.toggle("hidden", state.mode !== "challenge");
    if (state.mode === "challenge") bountyEl.textContent = "CUSTOM";
  }

  if (state.phase === "pick") {
    $("hp-fill-a").style.width = "100%";
    $("hp-fill-b").style.width = "100%";
    if ($("hp-ghost-a")) $("hp-ghost-a").style.width = "100%";
    if ($("hp-ghost-b")) $("hp-ghost-b").style.width = "100%";
    $("hp-text-a").textContent = state.mathMode
      ? `${fmtNum(duel.totalWA)} / ${fmtNum(duel.totalWA)} W`
      : `${fmtNum(duel.totalWA)} W`;
    $("hp-text-b").textContent = state.mathMode
      ? `${fmtNum(duel.totalWB)} / ${fmtNum(duel.totalWB)} W`
      : `${fmtNum(duel.totalWB)} W`;
  } else if (state.phase === "reveal" && duel.winnerTimeline?.length) {
    const lastPt = duel.winnerTimeline[duel.winnerTimeline.length - 1];
    const endWA = Math.round(lastPt.pctA * duel.totalWA);
    const endWB = Math.round(lastPt.pctB * duel.totalWB);
    $("hp-fill-a").style.width = `${lastPt.pctA * 100}%`;
    $("hp-fill-b").style.width = `${lastPt.pctB * 100}%`;
    if ($("hp-ghost-a")) $("hp-ghost-a").style.width = `${lastPt.pctA * 100}%`;
    if ($("hp-ghost-b")) $("hp-ghost-b").style.width = `${lastPt.pctB * 100}%`;
    $("hp-text-a").textContent = state.mathMode
      ? `${fmtNum(endWA)} / ${fmtNum(duel.totalWA)} W`
      : `${fmtNum(endWA)} W`;
    $("hp-text-b").textContent = state.mathMode
      ? `${fmtNum(endWB)} / ${fmtNum(duel.totalWB)} W`
      : `${fmtNum(endWB)} W`;
  }

  updateSelectionUI();
  updatePickPrompt();
  $("reveal-deck").classList.toggle("hidden", state.phase !== "reveal");
  $("stamp-overlay").classList.toggle("hidden", state.phase !== "reveal");

  if (state.phase === "reveal" && state.lastResult) {
    renderReveal(m, state.lastResult);
  }

  if (state.nerdOpen) renderNerdDrawer();
}

function renderReveal(m, res) {
  const { sideA, sideB, duel } = m;
  const stamp = $("rubber-stamp");
  stamp.className = `rubber-stamp tier-${res.tier}`;
  $("stamp-main").textContent = res.stamp;

  // Short crisp stamp subtext in Arcade (removes duplicate winner name already crowned!)
  const maxT = duel.maxTurns || 40;
  const avgRd = Math.max(1, Math.min(maxT, Math.round(duel.avgTurns)));
  if (state.mathMode) {
    $("stamp-sub").textContent = res.subtext;
  } else if (duel.endedByTime) {
    $("stamp-sub").textContent = `RD ${maxT} · CLOSEST ${Math.round(duel.favoritePct * 100)}%`;
  } else {
    $("stamp-sub").textContent = `KO RD ${avgRd}`;
  }

  // Win probability split bar
  const pctA = Math.round(duel.winRateA * 100);
  const pctB = 100 - pctA;
  $("win-bar-a").style.width = `${clamp(duel.winRateA * 100, 2, 98)}%`;
  $("win-bar-b").style.width = `${clamp(duel.winRateB * 100, 2, 98)}%`;
  $("winprob-label-a").textContent = `${sideA.unit.shortName.toUpperCase()}: ${pctA}%`;
  $("winprob-label-b").textContent = `${sideB.unit.shortName.toUpperCase()}: ${pctB}%`;

  const avgSurv = Math.max(1, Math.round(duel.avgSurvivorsWinner));
  const winUnit = duel.winner === "A" ? sideA.unit : sideB.unit;
  if (duel.endedByTime) {
    const pA = Math.round((duel.finalPctA ?? 0) * 100);
    const pB = Math.round((duel.finalPctB ?? 0) * 100);
    $("winprob-summary").textContent =
      `⏱ RD ${duel.maxTurns || 40} · ${Math.max(pA, pB)}% vs ${Math.min(pA, pB)}%`;
  } else {
    $("winprob-summary").textContent =
      `💀 AVG ${duel.avgTurns.toFixed(1)} RDS · ~${fmtNum(avgSurv)} ${avgSurv === 1 ? winUnit.shortName : winUnit.plural} LEFT`;
  }

  if (state.mode === "daily") {
    $("pts-badge").textContent = res.correct ? "✓ +1" : "✕ MISS";
  } else if (state.mode === "endless") {
    $("pts-badge").textContent = res.correct ? "✓ +1" : "✕ RESET";
  } else {
    $("pts-badge").textContent = res.correct ? "YOU WON!" : "MATH WON";
  }

  // Plain-English result line (always visible for zero-context visitors)
  const plainEl = $("plain-verdict");
  if (plainEl) {
    const pickedPct = state.pickedSide === "B" ? pctB : pctA;
    const winPct = Math.max(pctA, pctB);
    const trials = duel.trials || 1200;
    if (res.correct) {
      plainEl.textContent =
        pickedPct < 60
          ? `Close call! Your pick won ${pickedPct}% of ${fmtNum(trials)} simulated fights.`
          : `Your pick won ${pickedPct}% of ${fmtNum(trials)} simulated fights.`;
    } else {
      plainEl.textContent = `Your pick lost — the opponent won ${winPct}% of ${fmtNum(trials)} simulated fights.`;
    }
  }

  // M2 "Why They Won" 1-line insight (shown in body.math-mode)
  const whyEl = $("why-verdict");
  const headline = duel.insights?.headline || "";
  whyEl.textContent = headline ? `💡 ${headline}` : "";
  whyEl.title = headline;

  // Concise 1-line plastic verdict (shown in body.math-mode)
  const econ = computeDuelEconomy(sideA, sideB, duel.winner, state.paintPace);
  const diffTxt =
    econ.usdDiff < 5
      ? "Virtually tied"
      : econ.winnerUsd < econ.loserUsd
        ? `Winner saves ${fmtUSD(econ.usdDiff)}`
        : `Winner +${fmtUSD(econ.usdDiff)} extra`;
  const verdictEl = $("wallet-verdict");
  verdictEl.textContent = `💸 ${fmtUSD(econ.a.usd)} vs ${fmtUSD(econ.b.usd)} · ${diffTxt}`;
  verdictEl.title = econ.walletVerdict;

  // Hide pointless challenge link button while playing an incoming challenge
  const shareBtn = $("btn-challenge-link");
  if (shareBtn) shareBtn.classList.toggle("hidden", state.mode === "challenge");

  const watchBtn = $("btn-watch-battle");
  if (watchBtn) {
    const showBattle = state.stageView === "battle";
    watchBtn.classList.toggle("is-active", showBattle);
    watchBtn.textContent = showBattle ? "✏️ CARDS" : "🗺 BATTLE";
    watchBtn.disabled = !duel?.winnerTimeline;
  }

  // Prominent Imperial Gold Next CTA
  const nextLabel = $("btn-next-label");
  if (state.mode === "daily") {
    if (state.floorIdx >= 4) nextLabel.textContent = "VIEW FINAL SCORE";
    else if (state.floorIdx === 3) nextLabel.textContent = "BOSS FIGHT";
    else nextLabel.textContent = `NEXT DUEL · FLOOR ${state.floorIdx + 2}`;
  } else if (state.mode === "challenge") {
    nextLabel.textContent = "PLAY DAILY";
  } else {
    nextLabel.textContent = "NEXT DUEL";
  }
  const nextBtn = $("btn-next");
  nextBtn.disabled = false;
  nextBtn.classList.remove("next-cta-pop");
  void nextBtn.offsetWidth;
  nextBtn.classList.add("next-cta-pop");
  onboarding.sync(state.phase);
}

// =========================================================================
// 2D DUAL-SIDED PORTRAIT CLASH ANIMATION (SNAPPY 1000ms)
// =========================================================================
function triggerDuelClash(overrideResult = null) {
  if (state.phase !== "pick" || !state.pickedSide) return;
  clearClashTimers();
  destroyInlineBattleMap();

  const m = currentMatch();
  const { sideA, sideB, duel, stage, rules } = m;
  const bounty = 1;
  const res = overrideResult || scoreDuelPick(state.pickedSide, duel, bounty);

  state.phase = "clashing";
  state.lastResult = res;
  document.body.dataset.phase = "clashing";
  onboarding.sync("clashing");
  $("card-a").classList.remove("selectable");
  $("card-b").classList.remove("selectable");
  updatePickPrompt();
  sound.playDiceRoll();

  // Persist stats & progress + lazy background pre-warm for next fight!
  const econ = duel.economy || computeDuelEconomy(sideA, sideB, duel.winner, state.paintPace);
  recordDuelResult({
    mode: state.mode,
    dateStr: state.activeDateStr,
    isArchive: state.mode === "daily" && state.isArchive,
    correct: Boolean(res.correct),
    favoritePct: duel.favoritePct,
    isBoss: Boolean(stage.isBoss),
    usdTotal: (econ.a.usd || 0) + (econ.b.usd || 0),
    nulnTotal: (econ.a.nulnPots || 0) + (econ.b.nulnPots || 0),
  });

  let newEndlessBest = false;
  let dailyFiveOfFive = false;

  if (state.mode === "daily") {
    state.dailyResults[state.floorIdx] = { matchup: m, result: res };
    const completedNow = state.dailyResults.slice(0, 5).filter(Boolean).length >= 5;
    const clearedNow = state.dailyResults.slice(0, 5).filter((r) => r?.result?.correct).length;
    if (completedNow && clearedNow === 5) dailyFiveOfFive = true;
    if (!state.isArchive) {
      const compactPicks = state.dailyResults
        .slice(0, 5)
        .map((item, idx) => (item ? serializeCompactPick(idx, item.matchup || m, item.result) : null));
      const completed = compactPicks.filter(Boolean).length >= 5;
      const cleared = compactPicks.filter((p) => p?.correct).length;
      const totalScore = cleared;
      saveDailyProgress(state.activeDateStr, {
        floorIdx: state.floorIdx,
        picks: compactPicks,
        completed,
        totalScore,
        cleared,
        bossId: state.dungeonMeta.bossId,
        seedVer: DAILY_SEED_VER,
      });
      if (completed) {
        recordDailyCompletion(state.activeDateStr, {
          totalScore,
          cleared,
          isArchive: false,
          todayStr: state.todayStr,
        });
        try {
          if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
            navigator.sendBeacon(
              "/api/event",
              new Blob([JSON.stringify({ event: "daily_complete", score: cleared })], {
                type: "application/json",
              })
            );
          }
        } catch {}
      }
    }
    if (state.floorIdx < 4) simClient.prewarmDailyStage(state.activeDateStr, state.floorIdx + 1);
  } else if (state.mode === "endless") {
    state.endlessPrevKey = [sideA.unit.id, sideB.unit.id].sort().join(":");
    if (res.correct) {
      state.endlessStreak += 1;
      if (state.endlessStreak > state.endlessBest) {
        state.endlessBest = state.endlessStreak;
        saveBestEndless(state.endlessBest);
        newEndlessBest = state.endlessBest >= 2;
      }
    } else {
      state.endlessStreak = 0;
    }
    simClient.prewarmEndless(state.endlessPrevKey);
  }

  // Launch tumbling felt dice tray
  if (diceTray) {
    diceTray.setControlsLocked(true);
    diceTray.rollForSide(m, state.pickedSide);
  }

  const { w, h } = sizeClashCanvas();
  const wrapRect = $("vs-stage-wrap").getBoundingClientRect();
  const aRect = $("card-a").getBoundingClientRect();
  const bRect = $("card-b").getBoundingClientRect();

  const aOutX = aRect.right - wrapRect.left - 12;
  const aMidX = aRect.left - wrapRect.left + aRect.width * 0.5;
  const aMidY = aRect.top - wrapRect.top + aRect.height * 0.44;
  const bOutX = bRect.left - wrapRect.left + 12;
  const bMidX = bRect.left - wrapRect.left + bRect.width * 0.5;
  const bMidY = bRect.top - wrapRect.top + bRect.height * 0.44;

  const vsRect = document.querySelector(".vs-emblem-wrap")?.getBoundingClientRect();
  const phasePillY = vsRect ? Math.max(20, vsRect.top - wrapRect.top - 18) : Math.max(20, h * 0.14);

  const t0 = performance.now() + 30;
  state.clashStartMs = performance.now();
  const clashDur = 1000;
  const eng = rules?.engagement || "clash";
  const rpA = getRangedProfile(sideA.unit);
  const rpB = getRangedProfile(sideB.unit);
  const mpA = getMeleeProfile(sideA.unit);
  const mpB = getMeleeProfile(sideB.unit);
  const calloutPools = buildCalloutPools(m);
  const burstsA = clamp(
    Math.round(
      4 + Math.log10(Math.max(1, sideA.count)) * 2 + (sideA.unit.isBig ? 2 : 0) + (stage.isBoss ? 1 : 0)
    ),
    4,
    9
  );
  const burstsB = clamp(
    Math.round(
      4 + Math.log10(Math.max(1, sideB.count)) * 2 + (sideB.unit.isBig ? 2 : 0) + (stage.isBoss ? 1 : 0)
    ),
    4,
    9
  );

  const countProjA = clamp(Math.round(12 + Math.log10(Math.max(5, sideA.count)) * 8), 12, 26);
  const countProjB = clamp(Math.round(12 + Math.log10(Math.max(5, sideB.count)) * 8), 12, 26);

  state.particles = [];
  state.impacts = [];
  state.chargeLines = [];
  state.floatingTexts = [];

  const pushRanged = (
    dir,
    rp,
    srcX,
    srcY,
    dstX,
    dstY,
    srcH,
    dstW,
    dstH,
    startMs,
    durMs,
    forceKind = null
  ) => {
    let kind = forceKind || rp.rangedKind || "bolt";
    if (!forceKind && rp.hasTorrent && kind !== "torrent" && Math.random() < 0.5) {
      kind = "torrent";
    }
    const isTorrent = kind === "torrent";
    const isBlast = Boolean(rp.hasBlast && !isTorrent);
    state.particles.push({
      phase: "ranged",
      dir,
      kind,
      color: isTorrent ? rp.torrentColor : kind === "cannon" ? "#ffae42" : "#ffe066",
      isBlast,
      scale: isTorrent ? 0.95 : 1,
      x0: srcX - dir * Math.random() * 10,
      y0: srcY + (Math.random() - 0.5) * (srcH * 0.48),
      x1: dstX + (Math.random() - 0.5) * (dstW * 0.46),
      y1: dstY + (Math.random() - 0.5) * (dstH * 0.42),
      start: startMs,
      dur: isTorrent ? Math.max(210, durMs + 50) : durMs,
      rot: Math.random() * Math.PI * 2,
      hitDone: false,
    });
  };

  const pushMelee = (dir, mp, srcX, srcY, dstX, dstY, srcH, dstW, dstH, startMs, durMs) => {
    state.particles.push({
      phase: "melee",
      dir,
      kind: mp.kind,
      color: mp.color,
      isBlast: false,
      isTitan: mp.isTitan,
      scale: mp.isBig ? 1.25 : 1.0,
      x0: srcX - dir * Math.random() * 8,
      y0: srcY + (Math.random() - 0.5) * (srcH * 0.46),
      x1: dstX + (Math.random() - 0.5) * (dstW * 0.42),
      y1: dstY + (Math.random() - 0.5) * (dstH * 0.4),
      start: startMs,
      dur: durMs,
      rot: Math.random() * Math.PI * 2,
      hitDone: false,
    });
  };

  const pushChargeLines = (dir, edgeX, midY, cardH) => {
    for (let i = 0; i < 6; i++) {
      state.chargeLines.push({
        dir,
        x: edgeX + dir * (6 + Math.random() * 26),
        y: midY + (Math.random() - 0.5) * (cardH * 0.62),
        len: 18 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
      });
    }
  };

  if (eng === "shootout") {
    for (let i = 0; i < countProjA; i++) {
      pushRanged(
        1,
        rpA,
        aOutX,
        aMidY,
        bMidX,
        bMidY,
        aRect.height,
        bRect.width,
        bRect.height,
        t0 + Math.random() * 760,
        150 + Math.random() * 90
      );
    }
    for (let i = 0; i < countProjB; i++) {
      pushRanged(
        -1,
        rpB,
        bOutX,
        bMidY,
        aMidX,
        aMidY,
        bRect.height,
        aRect.width,
        aRect.height,
        t0 + 40 + Math.random() * 720,
        150 + Math.random() * 90
      );
    }
    state.clashTimers.push(
      setTimeout(() => {
        if (state.phase !== "clashing") return;
        $("card-a").classList.add("atk-recoil-a");
        sound.playVolley(rpA.rangedKind || "bolt", burstsA);
      }, 60)
    );
    state.clashTimers.push(
      setTimeout(() => {
        if (state.phase !== "clashing") return;
        $("card-b").classList.add("atk-recoil-b");
        sound.playVolley(rpB.rangedKind || "bolt", burstsB);
      }, 260)
    );
  } else if (eng === "melee") {
    const mCountA = clamp(Math.round(countProjA * 0.68), 8, 16);
    const mCountB = clamp(Math.round(countProjB * 0.68), 8, 16);
    for (let i = 0; i < mCountA; i++) {
      pushMelee(
        1,
        mpA,
        aOutX,
        aMidY,
        bMidX,
        bMidY,
        aRect.height,
        bRect.width,
        bRect.height,
        t0 + Math.random() * 760,
        190 + Math.random() * 90
      );
    }
    for (let i = 0; i < mCountB; i++) {
      pushMelee(
        -1,
        mpB,
        bOutX,
        bMidY,
        aMidX,
        aMidY,
        bRect.height,
        aRect.width,
        aRect.height,
        t0 + 40 + Math.random() * 720,
        190 + Math.random() * 90
      );
    }
    state.clashTimers.push(
      setTimeout(() => {
        if (state.phase !== "clashing") return;
        $("card-a").classList.add("atk-lunge-a");
      }, 60)
    );
    state.clashTimers.push(
      setTimeout(() => {
        if (state.phase !== "clashing") return;
        sound.playCounterSwipe();
      }, 110)
    );
    state.clashTimers.push(
      setTimeout(() => {
        if (state.phase !== "clashing") return;
        $("card-b").classList.add("atk-lunge-b");
      }, 250)
    );
    state.clashTimers.push(
      setTimeout(() => {
        if (state.phase !== "clashing") return;
        sound.playCounterSwipe();
      }, 440)
    );
  } else {
    // Full Battle ("clash"): Beat 1 (0–410ms) T1 Ranged, Beat 2 (430–840ms) T2+ Melee (+ Close-Quarters guns)
    const rCountA = Math.max(6, Math.round(countProjA * 0.55));
    const rCountB = Math.max(6, Math.round(countProjB * 0.55));
    const mCountA = Math.max(7, Math.round(countProjA * 0.52));
    const mCountB = Math.max(7, Math.round(countProjB * 0.52));

    if (rpA.hasRanged) {
      for (let i = 0; i < rCountA; i++) {
        pushRanged(
          1,
          rpA,
          aOutX,
          aMidY,
          bMidX,
          bMidY,
          aRect.height,
          bRect.width,
          bRect.height,
          t0 + Math.random() * 260,
          140 + Math.random() * 70
        );
      }
      state.clashTimers.push(
        setTimeout(() => {
          if (state.phase !== "clashing") return;
          $("card-a").classList.add("atk-recoil-a");
          sound.playVolley(rpA.rangedKind || "bolt", Math.max(3, Math.round(burstsA * 0.7)));
        }, 45)
      );
    } else {
      pushChargeLines(1, aOutX, aMidY, aRect.height);
    }

    if (rpB.hasRanged) {
      for (let i = 0; i < rCountB; i++) {
        pushRanged(
          -1,
          rpB,
          bOutX,
          bMidY,
          aMidX,
          aMidY,
          bRect.height,
          aRect.width,
          aRect.height,
          t0 + 30 + Math.random() * 230,
          140 + Math.random() * 70
        );
      }
      state.clashTimers.push(
        setTimeout(() => {
          if (state.phase !== "clashing") return;
          $("card-b").classList.add("atk-recoil-b");
          sound.playVolley(rpB.rangedKind || "bolt", Math.max(3, Math.round(burstsB * 0.7)));
        }, 150)
      );
    } else {
      pushChargeLines(-1, bOutX, bMidY, bRect.height);
    }

    for (let i = 0; i < mCountA; i++) {
      if (rpA.hasCloseQuarters && i % 4 === 0) {
        pushRanged(
          1,
          rpA,
          aOutX,
          aMidY,
          bMidX,
          bMidY,
          aRect.height,
          bRect.width,
          bRect.height,
          t0 + 430 + Math.random() * 250,
          150 + Math.random() * 70,
          rpA.cqKind
        );
      } else {
        pushMelee(
          1,
          mpA,
          aOutX,
          aMidY,
          bMidX,
          bMidY,
          aRect.height,
          bRect.width,
          bRect.height,
          t0 + 430 + Math.random() * 250,
          170 + Math.random() * 80
        );
      }
    }
    for (let i = 0; i < mCountB; i++) {
      if (rpB.hasCloseQuarters && i % 4 === 0) {
        pushRanged(
          -1,
          rpB,
          bOutX,
          bMidY,
          aMidX,
          aMidY,
          bRect.height,
          aRect.width,
          aRect.height,
          t0 + 450 + Math.random() * 230,
          150 + Math.random() * 70,
          rpB.cqKind
        );
      } else {
        pushMelee(
          -1,
          mpB,
          bOutX,
          bMidY,
          aMidX,
          aMidY,
          bRect.height,
          aRect.width,
          aRect.height,
          t0 + 450 + Math.random() * 230,
          170 + Math.random() * 80
        );
      }
    }

    state.clashTimers.push(
      setTimeout(() => {
        if (state.phase !== "clashing") return;
        $("card-a").classList.remove("atk-recoil-a");
        $("card-b").classList.remove("atk-recoil-b");
        $("card-a").classList.add("atk-lunge-a");
        $("card-b").classList.add("atk-lunge-b");
        sound.playCounterSwipe();
        if (rpA.hasCloseQuarters || rpB.hasCloseQuarters) {
          const bp = rpA.hasCloseQuarters ? rpA.cqKind : rpB.cqKind;
          sound.playVolley(bp || "bolt", 3);
        }
      }, 430)
    );
  }

  state.clashTimers.push(
    setTimeout(() => {
      if (state.phase !== "clashing") return;
      $("card-a").classList.remove("atk-recoil-a", "atk-lunge-a");
      $("card-b").classList.remove("atk-recoil-b", "atk-lunge-b");
      $("card-a").classList.add("hit-shake");
      $("card-b").classList.add("hit-shake");
    }, 660)
  );

  const tl = duel.winnerTimeline || duel.turnTimeline;
  const lastPt = tl[tl.length - 1];
  const finalPctA = lastPt.pctA;
  const finalPctB = lastPt.pctB;
  let minHpA = 1;
  let minHpB = 1;

  let climaxDone = false;
  let revealEntered = false;
  const frame = $("arena-frame");
  const canvas = $("clash-canvas");
  const ctx = canvas.getContext("2d");

  const applyFinalCardsAndHP = () => {
    $("card-a").classList.remove("atk-recoil-a", "atk-lunge-a", "hit-shake", "selectable", "selected");
    $("card-b").classList.remove("atk-recoil-b", "atk-lunge-b", "hit-shake", "selectable", "selected");

    const endWA = Math.round(finalPctA * duel.totalWA);
    const endWB = Math.round(finalPctB * duel.totalWB);
    $("hp-fill-a").style.width = `${finalPctA * 100}%`;
    $("hp-fill-b").style.width = `${finalPctB * 100}%`;
    if ($("hp-ghost-a")) $("hp-ghost-a").style.width = `${finalPctA * 100}%`;
    if ($("hp-ghost-b")) $("hp-ghost-b").style.width = `${finalPctB * 100}%`;
    $("hp-text-a").textContent = state.mathMode
      ? `${fmtNum(endWA)} / ${fmtNum(duel.totalWA)} W`
      : `${fmtNum(endWA)} W`;
    $("hp-text-b").textContent = state.mathMode
      ? `${fmtNum(endWB)} / ${fmtNum(duel.totalWB)} W`
      : `${fmtNum(endWB)} W`;

    const salt = `${state.mode}-${state.activeDateStr}-${state.floorIdx}-${sideA.unit.id}-${sideB.unit.id}`;
    const pairScale = computePairScale(sideA.unit, sideB.unit);
    if (duel.winner === "A") {
      $("card-a").classList.add("card-victor");
      renderFighterPortrait($("portrait-a"), sideA, "A", salt, "victory", pairScale.a);
      if (duel.endedByTime) {
        $("card-b").classList.add("card-outscored");
      } else {
        $("card-b").classList.add("card-defeated");
        renderFighterPortrait($("portrait-b"), sideB, "B", salt, "ko", pairScale.b);
      }
    } else {
      $("card-b").classList.add("card-victor");
      renderFighterPortrait($("portrait-b"), sideB, "B", salt, "victory", pairScale.b);
      if (duel.endedByTime) {
        $("card-a").classList.add("card-outscored");
      } else {
        $("card-a").classList.add("card-defeated");
        renderFighterPortrait($("portrait-a"), sideA, "A", salt, "ko", pairScale.a);
      }
    }
  };

  const enterRevealState = () => {
    if (revealEntered || state.phase !== "clashing") return;
    revealEntered = true;
    state.clashSkipFn = null;
    state.phase = "reveal";
    if (diceTray) diceTray.setControlsLocked(false);
    const hasBonusFanfare = dailyFiveOfFive || newEndlessBest;
    sound.playStamp(res.tier, { skipFanfare: hasBonusFanfare });
    if (hasBonusFanfare) {
      sound.playBullseyeFanfare(0.07);
    }
    renderMain();
    if (res.correct) bumpScorePlate();
  };

  const runShakeAndReveal = () => {
    if (clashShakeCleanup) clashShakeCleanup();
    frame.classList.remove("shake-lg");
    void frame.offsetWidth;
    frame.classList.add("shake-lg");
    let shakeCleared = false;
    const clearShake = (e) => {
      if (e && e.target !== frame) return;
      if (shakeCleared) return;
      shakeCleared = true;
      frame.removeEventListener("animationend", clearShake);
      if (clashShakeCleanup === clearShake) clashShakeCleanup = null;
      frame.classList.remove("shake-lg");
    };
    clashShakeCleanup = clearShake;
    frame.addEventListener("animationend", clearShake);
    state.clashTimers.push(setTimeout(clearShake, 340));
    sound.playExplosion();
    // Reveal deck pops in at +180ms while shake-lg finishes its full 300ms CSS cycle!
    state.clashTimers.push(setTimeout(enterRevealState, 180));
  };

  state.clashSkipFn = () => {
    if (state.phase !== "clashing") return;
    for (const id of state.clashTimers) clearTimeout(id);
    state.clashTimers = [];
    if (state.animId) {
      cancelAnimationFrame(state.animId);
      state.animId = null;
    }
    ctx.clearRect(0, 0, w, h);
    state.particles = [];
    state.impacts = [];
    state.chargeLines = [];
    if (!climaxDone) {
      climaxDone = true;
      applyFinalCardsAndHP();
    }
    if (clashShakeCleanup) clashShakeCleanup();
    else frame.classList.remove("shake-lg");
    if (diceTray) diceTray.cancel();
    enterRevealState();
  };

  const tick = (now) => {
    const elapsed = now - t0;
    ctx.clearRect(0, 0, w, h);

    // Beat 1 rush/charge speed-lines for melee-only units in Full Battle
    if (eng === "clash" && elapsed >= 0 && elapsed < 420 && state.chargeLines.length > 0) {
      const ca = 1 - Math.abs(elapsed - 210) / 230;
      ctx.save();
      ctx.globalAlpha = clamp(ca * 0.72, 0, 0.72);
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      for (const cl of state.chargeLines) {
        const shift = ((elapsed * 0.11 + cl.phase * 12) % 30) * cl.dir;
        ctx.strokeStyle = cl.dir > 0 ? "#e8c266" : "#ff7b72";
        ctx.beginPath();
        ctx.moveTo(cl.x + shift, cl.y);
        ctx.lineTo(cl.x + shift + cl.len * cl.dir, cl.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const p of state.particles) {
      const u = (now - p.start) / p.dur;
      if (u < 0) continue;
      if (u <= 1) {
        drawProjectile(ctx, p, u);
      } else if (!p.hitDone) {
        p.hitDone = true;
        const pool = p.phase === "melee" ? calloutPools.melee : calloutPools.ranged;
        if (Math.random() < 0.28 && state.floatingTexts.length < 8 && pool.length > 0) {
          const word = pool[Math.floor(Math.random() * pool.length)];
          const active = state.floatingTexts.filter((ft) => now - ft.start < ft.dur);
          const MIN_DY = 20;
          const padX = Math.max(38, word.length * 3.6 + 6);
          const baseX = clamp(p.x1, padX, Math.max(padX, w - padX));
          const baseY = clamp(p.y1 - 6, 22, Math.max(22, h - 14));

          const conflicts = (cx, cy) =>
            active.some((ft) => {
              const fu = clamp((now - ft.start) / ft.dur, 0, 1);
              const curY = ft.y - fu * 28;
              const reqDx = Math.max(54, (ft.text.length + word.length) * 3.4 + 4);
              return Math.abs(cx - ft.x) < reqDx && Math.abs(cy - curY) < MIN_DY;
            });

          const offsets = [
            [0, 0],
            [0, -22],
            [0, 22],
            [-34, -18],
            [34, -18],
            [-34, 18],
            [34, 18],
            [0, -44],
            [0, 44],
          ];
          let chosen = null;
          for (const [ox, oy] of offsets) {
            const cx = clamp(baseX + ox, padX, Math.max(padX, w - padX));
            const cy = clamp(baseY + oy, 22, Math.max(22, h - 14));
            if (!conflicts(cx, cy)) {
              chosen = { x: cx, y: cy };
              break;
            }
          }

          if (chosen) {
            state.floatingTexts.push({
              text: word,
              x: chosen.x,
              y: chosen.y,
              color:
                word === "SAVED!" || word === "FNP!"
                  ? "#D4A843"
                  : word === "LETHAL!" || word === "SUSTAINED!"
                    ? "#58C472"
                    : "#ff6b63",
              start: now,
              dur: 520,
            });
          }
        }
        const isBlastHit =
          p.phase === "ranged" && (p.isBlast || p.kind === "cannon" || p.kind === "titan_beam");
        const impX =
          p.phase === "melee" && p.kind !== "axe" && p.kind !== "shovel" ? p.x0 + (p.x1 - p.x0) * 0.72 : p.x1;
        const impY =
          p.phase === "melee" && p.kind !== "axe" && p.kind !== "shovel" ? p.y0 + (p.y1 - p.y0) * 0.72 : p.y1;
        state.impacts.push({
          kind: isBlastHit ? "blast" : p.phase === "melee" ? "melee" : "hit",
          x: impX,
          y: impY,
          color: p.kind === "titan_beam" ? "#ffe066" : p.color || "#ffae42",
          scale: p.kind === "titan_beam" ? 1.2 : 0.9,
          start: now,
          dur: 180,
        });
      }
    }

    // Active impact effects (AOE blast rings, melee clash sparks, hit flashes)
    for (let i = state.impacts.length - 1; i >= 0; i--) {
      const imp = state.impacts[i];
      const iu = (now - imp.start) / imp.dur;
      if (iu < 0) continue;
      if (iu > 1) {
        state.impacts.splice(i, 1);
        continue;
      }
      if (imp.kind === "blast") {
        drawBlastRing(ctx, imp.x, imp.y, iu, imp.color, imp.scale || 1);
      } else if (imp.kind === "melee") {
        ctx.save();
        ctx.globalAlpha = 1 - iu;
        ctx.translate(imp.x, imp.y);
        ctx.strokeStyle = "#fff8d6";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        for (let k = 0; k < 4; k++) {
          const a = k * (Math.PI / 2) + 0.35;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (3 + iu * 4), Math.sin(a) * (3 + iu * 4));
          ctx.lineTo(Math.cos(a) * (9 + iu * 10), Math.sin(a) * (9 + iu * 10));
          ctx.stroke();
        }
        ctx.fillStyle = "#ffe066";
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1, 5 * (1 - iu)), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = 1 - iu;
        ctx.beginPath();
        ctx.arc(imp.x, imp.y, 7 + iu * 4, 0, Math.PI * 2);
        ctx.fillStyle = "#FFE066";
        ctx.fill();
        ctx.restore();
      }
    }

    // Live phase indicator pill right above the VS emblem
    if (elapsed >= 0 && elapsed < 860) {
      let label;
      let accent;
      if (eng === "shootout") {
        label = "🎯 SHOOTOUT";
        accent = "#48c9e8";
      } else if (eng === "melee") {
        label = "🪓 MELEE PIT";
        accent = "#ff6b63";
      } else if (elapsed < 420) {
        label = "🎯 T1 SHOOTING";
        accent = "#48c9e8";
      } else {
        label = "⚔️ T2+ MELEE!";
        accent = "#ff6b63";
      }
      const alpha = elapsed < 60 ? elapsed / 60 : elapsed > 720 ? (860 - elapsed) / 140 : 1;
      drawClashPhasePill(ctx, w, h, phasePillY, label, accent, alpha);
    }

    if (!climaxDone && elapsed >= 0) {
      const prog = clamp(elapsed / clashDur, 0, 1);
      const segPos = prog * (tl.length - 1);
      const i0 = Math.min(tl.length - 1, Math.floor(segPos));
      const i1 = Math.min(tl.length - 1, i0 + 1);
      const frac = segPos - i0;
      const pA = Math.min(minHpA, tl[i0].pctA + (tl[i1].pctA - tl[i0].pctA) * frac);
      const pB = Math.min(minHpB, tl[i0].pctB + (tl[i1].pctB - tl[i0].pctB) * frac);
      minHpA = pA;
      minHpB = pB;
      $("hp-fill-a").style.width = `${pA * 100}%`;
      $("hp-fill-b").style.width = `${pB * 100}%`;
      if ($("hp-ghost-a")) $("hp-ghost-a").style.width = `${pA * 100}%`;
      if ($("hp-ghost-b")) $("hp-ghost-b").style.width = `${pB * 100}%`;
      const curWA = Math.round(pA * duel.totalWA);
      const curWB = Math.round(pB * duel.totalWB);
      $("hp-text-a").textContent = state.mathMode
        ? `${fmtNum(curWA)} / ${fmtNum(duel.totalWA)} W`
        : `${fmtNum(curWA)} W`;
      $("hp-text-b").textContent = state.mathMode
        ? `${fmtNum(curWB)} / ${fmtNum(duel.totalWB)} W`
        : `${fmtNum(curWB)} W`;
    }

    ctx.font = "800 11px 'JetBrains Mono', ui-monospace, monospace";
    ctx.textAlign = "center";
    for (const ft of state.floatingTexts) {
      const fu = (now - ft.start) / ft.dur;
      if (fu < 0 || fu > 1) continue;
      ctx.globalAlpha = 1 - fu;
      ctx.fillStyle = "#171614";
      ctx.fillText(ft.text, ft.x + 1.5, ft.y - fu * 28 + 1.5);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y - fu * 28);
      ctx.globalAlpha = 1;
    }

    if (!climaxDone && elapsed >= clashDur) {
      climaxDone = true;
      applyFinalCardsAndHP();
      runShakeAndReveal();
    }

    if (elapsed < clashDur + 260) {
      state.animId = requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, w, h);
      state.animId = null;
    }
  };

  state.animId = requestAnimationFrame(tick);
}

async function advanceFloor() {
  if (state.phase !== "reveal") return;
  const mySeq = ++loadSeq;
  clearClashTimers();
  destroyInlineBattleMap();
  destroyDrawerBattleMap();
  state.mapSource = "arena";
  if (diceTray) diceTray.hide();

  if (state.mode === "daily") {
    if (state.floorIdx >= 4) {
      setLoading(true, "⚙ COMPILING SCORECARD...");
      try {
        const full = await simClient.getDailyAll(state.activeDateStr);
        if (mySeq !== loadSeq) return;
        state.dailyStages = full.stages;
        state.dailyResults.forEach((r, i) => {
          if (r && !r.matchup) r.matchup = full.stages[i];
        });
      } catch {}
      if (mySeq !== loadSeq) return;
      const bossId = state.dailyStages[4]?.sideA?.unit?.id || state.dailyStages[4]?.sideB?.unit?.id;
      if (bossId) await ensureDoodlesLoaded([bossId]);
      if (mySeq !== loadSeq) return;
      setLoading(false);
      state.phase = "scorecard";
      renderMain();
      return;
    }
    const nextIdx = state.floorIdx + 1;
    state.floorIdx = nextIdx;
    state.phase = "pick";
    state.pickedSide = null;
    state.lastResult = null;
    if (!state.dailyStages[nextIdx]) {
      $("reveal-deck").classList.add("hidden");
      $("stamp-overlay").classList.add("hidden");
      renderChrome();
      renderDungeonTrack();
      setLoading(true, `⚙ LOADING FLOOR ${nextIdx + 1}...`);
      try {
        const res = await simClient.getDailyStage(state.activeDateStr, nextIdx);
        if (mySeq !== loadSeq) return;
        state.dailyStages[nextIdx] = res.stage;
      } catch {}
      if (mySeq !== loadSeq) return;
      const nm = state.dailyStages[nextIdx];
      if (nm) await ensureDoodlesLoaded([nm.sideA.unit.id, nm.sideB.unit.id]);
      if (mySeq !== loadSeq) return;
      setLoading(false);
    } else {
      const nm = state.dailyStages[nextIdx];
      if (nm) await ensureDoodlesLoaded([nm.sideA.unit.id, nm.sideB.unit.id]);
      if (mySeq !== loadSeq) return;
      if (nextIdx < 4) simClient.prewarmDailyStage(state.activeDateStr, nextIdx + 1);
    }
    renderMain();
  } else if (state.mode === "challenge") {
    returnToToday();
  } else if (state.mode === "endless") {
    await enterEndlessMode(true);
  }
}

function replayCurrentDaily() {
  clearClashTimers();
  destroyInlineBattleMap();
  destroyDrawerBattleMap();
  state.mapSource = "arena";
  if (diceTray) diceTray.hide();
  state.mode = "daily";
  state.dailyResults = [];
  state.floorIdx = 0;
  state.phase = "pick";
  state.pickedSide = null;
  state.lastResult = null;
  if (!state.isArchive) {
    saveDailyProgress(state.activeDateStr, {
      floorIdx: 0,
      picks: [],
      completed: false,
      totalScore: 0,
      cleared: 0,
      bossId: state.dungeonMeta.bossId,
      seedVer: DAILY_SEED_VER,
    });
  }
  renderMain();
}

// =========================================================================
// SCORECARD & SHARE LINKS / PNG EXPORT
// =========================================================================

const { renderScorecard, copyDailyScore, copyCurrentChallengeLink, exportScorecardPNG } =
  createScorecardController({ state, currentMatch });

const {
  openNerdDrawer,
  closeNerdDrawer,
  switchNerdTab,
  renderNerdDrawer,
  destroyDrawerBattleMap,
  pauseMap: pauseDrawerBattleMap,
} = createDrawerController({
  state,
  currentMatch,
  loadDailyDate,
  renderReveal,
  getInlineBattleMap: () => inlineBattleMap,
});

init();
