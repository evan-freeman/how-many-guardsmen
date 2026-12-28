// "There Is Only War" — Doodle-first, single-click 40k MathHammer Dungeon controller.
// Runs Cage Match simulations lazily via an ES module Web Worker (simClient.js / sim.worker.js).
import { UNITS, DUNGEON_STAGES, ENGAGEMENTS, PAINT_PACES } from "./data.js";
import {
  getUnitById,
  defaultMods,
  computeDuelEconomy,
  scoreDuelPick,
  scoreSliderGuess,
  assignMemeCaptions,
  getTodayDateStr,
  dayNumberFromDate,
  getRankForScore,
  engagementInfo,
  fmtNum,
  fmtUSD,
  fmtPct,
  fmtHours,
  clamp,
} from "./engine.js";
import { DOODLE_IDS, renderDoodleSVG } from "./doodles.js";
import { createDiceTray } from "./dicetray.js";
import { sound } from "./audio.js";
import { simClient } from "./simClient.js";
import {
  loadDailyRun,
  saveDailyProgress,
  loadCareerStats,
  recordDuelResult,
  recordDailyCompletion,
  getArchiveEntries,
  loadBestEndless,
  saveBestEndless,
} from "./storage.js";
import {
  encodeChallengeParam,
  buildChallengeUrl,
  decodeChallengeParam,
  shareOrDownloadScorecardPNG,
} from "./share.js";
import { createBattleMap } from "./battlemap.js";

const $ = (id) => document.getElementById(id);
const DAILY_SEED_VER = 3;

const state = {
  mode: "daily", // "daily" | "endless" | "dollar" | "slider" | "challenge"
  todayStr: getTodayDateStr(),
  activeDateStr: getTodayDateStr(),
  isArchive: false,
  dungeonMeta: { dateStr: getTodayDateStr(), dayNumber: dayNumberFromDate(getTodayDateStr()), bossId: "warlord" },
  dailyStages: [], // lazily populated slots 0..4
  dailyResults: [], // { matchup, result }
  floorIdx: 0,

  endlessMatch: null,
  endlessStreak: 0,
  endlessBest: loadBestEndless(),
  endlessPrevKey: "",

  dollarMatch: null,
  dollarStreak: 0,
  dollarPrevKey: "",

  sliderChallenge: null,
  sliderGuess: 10,
  sliderMatch: null,
  sliderPrevKey: "",
  sliderStreak: 0,

  challengePayload: null,
  challengeMatch: null,

  loading: false,
  loadError: "",
  pickedSide: null, // null | "A" | "B"
  phase: "pick", // "pick" | "clashing" | "reveal" | "scorecard"
  lastResult: null,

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
  particles: [],
  floatingTexts: [],
};

let diceTray = null;
let battleMap = null;
let loadSeq = 0;

function clearClashTimers() {
  for (const id of state.clashTimers) clearTimeout(id);
  state.clashTimers = [];
  if (state.animId) {
    cancelAnimationFrame(state.animId);
    state.animId = null;
  }
  const frame = $("arena-frame");
  if (frame) frame.classList.remove("shake-lg", "shake-sm");
}

function currentMatch() {
  if (state.mode === "daily") return state.dailyStages[state.floorIdx] || null;
  if (state.mode === "endless") return state.endlessMatch;
  if (state.mode === "dollar") return state.dollarMatch;
  if (state.mode === "slider") return state.sliderMatch;
  if (state.mode === "challenge") return state.challengeMatch;
  return null;
}

function portraitIdFor(side) {
  return side.unit.id === "intercessor" && side.count === 1 ? "marine" : side.unit.id;
}

function renderFighterPortrait(slotEl, side, sideKey, salt, mood = "idle") {
  if (!slotEl || !side) return;
  const pid = portraitIdFor(side);
  const artKey = `doodle:${salt}:${sideKey}:${pid}:${mood}`;
  slotEl.classList.toggle("is-ko", mood === "ko");
  slotEl.classList.toggle("is-victory", mood === "victory");
  if (slotEl.dataset.artKey === artKey && slotEl.childElementCount > 0) return;
  slotEl.dataset.artKey = artKey;
  slotEl.innerHTML = renderDoodleSVG(pid, sideKey, mood);
}

function extractBubble(svg) {
  const m = svg.match(/aria-label="([^"]*) doodle"/);
  return m ? m[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&apos;/g, "'") : "";
}

function renderGallery() {
  const shell = document.querySelector(".app-shell");
  if (!shell) return;
  document.title = "Doodle Gallery — There Is Only War";
  const cards = DOODLE_IDS.map((id) => {
    const unit = getUnitById(id);
    const name = unit?.name || id;
    const faction = unit?.faction || "";
    const idleA = renderDoodleSVG(id, "A", "idle");
    const victoryA = renderDoodleSVG(id, "A", "victory");
    const koA = renderDoodleSVG(id, "A", "ko");
    const koB = renderDoodleSVG(id, "B", "ko");
    return `
      <article class="gallery-card">
        <div style="display:flex; align-items:baseline; justify-content:space-between; gap:8px;">
          <strong class="font-display" style="font-size:0.95rem; color:var(--parchment);">${name}</strong>
          <span class="font-mono-num" style="font-size:0.62rem; color:var(--muted);">${id} &middot; ${faction}</span>
        </div>
        <div class="gallery-label" style="text-align:left;">idle: &ldquo;${extractBubble(idleA)}&rdquo; &middot; win: &ldquo;${extractBubble(victoryA)}&rdquo; &middot; ko: &ldquo;${extractBubble(koA)}&rdquo;</div>
        <div class="gallery-variants">
          <div class="gallery-cell">${idleA}<span class="gallery-label font-mono-num">idle (A)</span></div>
          <div class="gallery-cell">${victoryA}<span class="gallery-label font-mono-num">win (A)</span></div>
          <div class="gallery-cell">${koA}<span class="gallery-label font-mono-num">ko (A)</span></div>
          <div class="gallery-cell">${koB}<span class="gallery-label font-mono-num">ko (B)</span></div>
        </div>
      </article>`;
  }).join("");

  shell.innerHTML = `
    <section class="gallery-view" aria-label="Doodle art contact sheet">
      <header class="gallery-head">
        <div>
          <h1 class="app-title font-display">DOODLE GALLERY (${DOODLE_IDS.length} UNITS)</h1>
          <div class="font-mono-num" style="font-size:0.7rem; color:var(--muted); margin-top:3px;">idle (A) &middot; win (A) &middot; ko (A) &middot; ko (B) &mdash; zero flipped speech-bubble text</div>
        </div>
        <a href="./" class="icon-btn font-display" style="text-decoration:none; color:var(--brass); border-color:var(--brass-dim);">&larr; Back to Dungeon</a>
      </header>
      <div class="gallery-grid">${cards}</div>
    </section>`;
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
  const prompt = $("pick-prompt");
  const textEl = $("pick-prompt-text");
  const keysEl = $("pick-prompt-keys");
  if (isLoading && prompt && textEl) {
    prompt.classList.remove("hidden");
    prompt.classList.add("is-clashing");
    textEl.textContent = msg;
    if (keysEl) keysEl.classList.add("hidden");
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
function init() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("gallery") === "1") {
    renderGallery();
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
  if (diceTray) diceTray.hide();
  battleMap?.pause();

  state.mode = "daily";
  state.activeDateStr = dateStr;
  state.isArchive = isArchive;
  state.dailyStages = [];
  state.dailyResults = [];
  state.pickedSide = null;
  state.lastResult = null;
  state.phase = "pick";

  const rawSaved = isArchive ? null : loadDailyRun(dateStr);
  const saved = rawSaved && rawSaved.seedVer === DAILY_SEED_VER ? rawSaved : null;
  const completedSaved = Boolean(saved && saved.completed && Array.isArray(saved.picks) && saved.picks.length >= 5);
  const resumeFloor = completedSaved
    ? 4
    : saved && Array.isArray(saved.picks)
      ? clamp(saved.picks.filter(Boolean).length, 0, 4)
      : 0;

  state.floorIdx = resumeFloor;
  setLoading(true, isArchive ? `⚙ LOADING ARCHIVE ${dateStr}...` : "⚙ COGITATING FLOOR I...");
  renderChrome();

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
        simClient.getDailyStage(dateStr, i).then((prev) => {
          if (mySeq !== loadSeq) return;
          state.dailyStages[i] = prev.stage;
          if (state.dailyResults[i]) state.dailyResults[i].matchup = prev.stage;
        }).catch(() => {});
      }
    }

    setLoading(false);
    renderMain();
  } catch (err) {
    if (mySeq !== loadSeq) return;
    setLoading(false);
    state.loadError = String(err?.message || err);
    $("pick-prompt-text").textContent = "Simulation error — please reload.";
  }
}

async function loadIncomingChallenge(decoded) {
  const mySeq = ++loadSeq;
  clearClashTimers();
  if (diceTray) diceTray.hide();
  state.mode = "challenge";
  state.challengePayload = decoded;
  state.pickedSide = null;
  state.lastResult = null;
  state.phase = "pick";
  setLoading(true, "⚙ LOADING FRIEND CHALLENGE...");
  renderChrome();

  try {
    const uA = getUnitById(decoded.unitAId);
    const uB = getUnitById(decoded.unitBId);
    const rules = {
      engagement: decoded.engagement,
      modsA: { ...defaultMods(), ...(decoded.mods || {}) },
      modsB: { ...defaultMods(), ...(decoded.mods || {}) },
    };
    const duel = await simClient.simulateDuelAsync(uA.id, decoded.countA, uB.id, decoded.countB, rules, { trials: 1200 });
    if (mySeq !== loadSeq) return;
    const sA = { unit: uA, count: decoded.countA };
    const sB = { unit: uB, count: decoded.countB };
    state.challengeMatch = {
      stage: { id: 0, roman: "VS", name: "CHALLENGE DUEL", ptsLabel: "CUSTOM", bounty: 1, icon: "🔗", isBoss: false },
      sideA: sA,
      sideB: sB,
      rules,
      twist: decoded.twistId ? { id: decoded.twistId, label: decoded.twistId.replace(/_/g, " ").toUpperCase(), desc: "Shared challenge modifier", engagement: decoded.engagement, mods: decoded.mods || {} } : null,
      duel,
      captions: assignMemeCaptions(sA, sB, Math.random),
    };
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
  if (diceTray) diceTray.hide();
  state.mode = "endless";
  state.phase = "pick";
  state.pickedSide = null;
  state.lastResult = null;
  if (!state.endlessMatch || forceNew) {
    setLoading(true, "⚙ ROLLING ENDLESS DUEL...");
    renderChrome();
    const match = await simClient.getNextEndless(state.endlessPrevKey);
    if (mySeq !== loadSeq) return;
    state.endlessMatch = match;
    setLoading(false);
  }
  renderMain();
}

async function enterDollarMode(forceNew = false) {
  const mySeq = ++loadSeq;
  clearClashTimers();
  if (diceTray) diceTray.hide();
  state.mode = "dollar";
  state.phase = "pick";
  state.pickedSide = null;
  state.lastResult = null;
  if (!state.dollarMatch || forceNew) {
    setLoading(true, "⚙ PRICING $150 ARMIES...");
    renderChrome();
    const match = await simClient.getNextDollar(150, state.dollarPrevKey);
    if (mySeq !== loadSeq) return;
    state.dollarMatch = match;
    setLoading(false);
  }
  renderMain();
}

async function enterSliderMode(forceNew = false) {
  const mySeq = ++loadSeq;
  clearClashTimers();
  if (diceTray) diceTray.hide();
  state.mode = "slider";
  state.phase = "pick";
  state.pickedSide = null;
  state.lastResult = null;
  if (!state.sliderChallenge || forceNew) {
    setLoading(true, "⚙ CALIBRATING 50/50 LINE...");
    renderChrome();
    const ch = await simClient.getNextSlider(state.sliderPrevKey);
    if (mySeq !== loadSeq) return;
    state.sliderChallenge = ch;
    state.sliderGuess = ch.startCount;
    const sA = { unit: ch.unitA, count: ch.startCount };
    const sB = { unit: ch.unitB, count: ch.countB };
    state.sliderMatch = {
      stage: { id: 0, roman: "?", name: "HOW MANY?", ptsLabel: "50/50 TEST", bounty: 1000, icon: "🎚️", isBoss: false, isSlider: true },
      sideA: sA,
      sideB: sB,
      rules: ch.rules,
      twist: null,
      duel: {
        totalWA: sA.count * sA.unit.wounds,
        totalWB: sB.count * sB.unit.wounds,
        endedByTime: false,
        winner: "A",
      },
      captions: assignMemeCaptions(sA, sB, Math.random),
    };
    setLoading(false);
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

  // 4 Mode pills
  $("btn-mode-daily").addEventListener("click", () => {
    sound.playClick();
    if (state.mode === "daily" && !state.isArchive && state.phase !== "scorecard") return;
    returnToToday();
  });
  $("btn-mode-endless").addEventListener("click", () => {
    sound.playClick();
    enterEndlessMode(false);
  });
  $("btn-mode-dollar").addEventListener("click", () => {
    sound.playClick();
    enterDollarMode(false);
  });
  $("btn-mode-slider").addEventListener("click", () => {
    sound.playClick();
    enterSliderMode(false);
  });

  $("btn-return-today").addEventListener("click", () => {
    sound.playClick();
    returnToToday();
  });

  // Slider mode controls
  $("slider-input").addEventListener("input", (e) => {
    if (state.mode !== "slider" || state.phase !== "pick" || !state.sliderChallenge) return;
    const val = clamp(Math.round(Number(e.target.value) || 1), state.sliderChallenge.minCount, state.sliderChallenge.maxCount);
    state.sliderGuess = val;
    if (state.sliderMatch) {
      state.sliderMatch.sideA.count = val;
      state.sliderMatch.duel.totalWA = val * state.sliderMatch.sideA.unit.wounds;
      state.sliderMatch.captions = assignMemeCaptions(state.sliderMatch.sideA, state.sliderMatch.sideB, () => 0.5);
      updateSliderCardPreview();
    }
  });
  $("btn-slider-lock").addEventListener("click", () => {
    sound.playPickPop();
    submitSliderGuess();
  });

  // Mute & Details drawer
  $("btn-mute").addEventListener("click", () => {
    sound.toggleMute();
    updateMuteUI();
  });
  $("btn-nerd-open").addEventListener("click", () => {
    sound.playClick();
    openNerdDrawer(state.nerdTab);
  });
  $("btn-show-math").addEventListener("click", () => {
    sound.playClick();
    openNerdDrawer("round");
  });
  $("btn-challenge-link").addEventListener("click", () => {
    sound.playClick();
    copyCurrentChallengeLink($("btn-challenge-link"));
  });
  $("btn-nerd-close").addEventListener("click", closeNerdDrawer);
  $("drawer-backdrop").addEventListener("click", closeNerdDrawer);

  $("tab-round-math").addEventListener("click", () => { sound.playClick(); switchNerdTab("round"); });
  $("tab-battle-map").addEventListener("click", () => { sound.playClick(); state.mapSource = "arena"; switchNerdTab("map"); });
  $("tab-stats").addEventListener("click", () => { sound.playClick(); switchNerdTab("stats"); });
  $("tab-sandbox").addEventListener("click", () => { sound.playClick(); switchNerdTab("sandbox"); });

  // Single-click pick & fight
  $("card-a").addEventListener("click", () => pickAndFight("A"));
  $("card-b").addEventListener("click", () => pickAndFight("B"));
  $("card-a").addEventListener("keydown", (e) => {
    if (state.phase === "pick" && state.mode !== "slider" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      pickAndFight("A");
    }
  });
  $("card-b").addEventListener("keydown", (e) => {
    if (state.phase === "pick" && state.mode !== "slider" && (e.key === "Enter" || e.key === " ")) {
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
  $("btn-replay-daily").addEventListener("click", () => {
    sound.playClick();
    replayCurrentDaily();
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.nerdOpen) {
      closeNerdDrawer();
      return;
    }
    if (state.nerdOpen || state.loading) return;
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

    if (state.phase === "pick" && state.mode !== "slider") {
      const k = e.key.toLowerCase();
      if (e.key === "ArrowLeft" || e.key === "1" || k === "a") {
        e.preventDefault();
        pickAndFight("A");
      } else if (e.key === "ArrowRight" || e.key === "2" || k === "b") {
        e.preventDefault();
        pickAndFight("B");
      }
    } else if (state.phase === "reveal" && (e.key === "Enter" || e.key === " ")) {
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
  });

  window.addEventListener("resize", () => {
    sizeClashCanvas();
    if (diceTray) diceTray.sizeCanvas();
    const m = currentMatch();
    if (state.nerdOpen && state.nerdTab === "round" && m?.duel?.turnTimeline && state.phase !== "pick" && state.phase !== "clashing") {
      drawDuelChart($("nerd-chart-canvas"), m.duel, state.nerdChartTab);
    }
    if (state.nerdOpen && state.nerdTab === "sandbox" && state.lab.lastDuel) {
      drawDuelChart($("lab-chart-canvas"), state.lab.lastDuel, "attrition");
    }
  });
}

function applyForceCountUI(sideKey, count, subLabel) {
  const k = sideKey.toLowerCase();
  const crest = $(`count-crest-${k}`);
  const stack = $(`stack-${k}`);
  const pill = $(`count-pill-${k}`);
  const n = Math.max(1, Math.round(count));
  if (crest) {
    crest.textContent = `${fmtNum(n)}×`;
    crest.classList.toggle("is-solo", n === 1);
    crest.setAttribute("aria-label", `${n} ${n === 1 ? "model" : "models"}`);
  }
  if (stack) {
    stack.classList.remove("stack-squad", "stack-horde", "stack-swarm");
    if (n >= 100) stack.classList.add("stack-swarm");
    else if (n >= 20) stack.classList.add("stack-horde");
    else if (n >= 2) stack.classList.add("stack-squad");
  }
  if (pill && typeof subLabel === "string") {
    pill.textContent = subLabel;
  }
}

function updateSliderCardPreview() {
  const ch = state.sliderChallenge;
  const m = state.sliderMatch;
  if (!ch || !m) return;
  const sA = m.sideA;
  const ptsA = Math.round(sA.count * sA.unit.pts);
  $("slider-readout").textContent = `${fmtNum(sA.count)}× ${sA.unit.shortName}`;
  applyForceCountUI("A", sA.count, `${fmtNum(ptsA)} PTS`);
  $("name-a").textContent = sA.count === 1 ? sA.unit.name : sA.unit.plural;
  $("hp-text-a").textContent = `${fmtNum(m.duel.totalWA)} / ${fmtNum(m.duel.totalWA)} W`;
  $("caption-a").textContent = m.captions.a;
  $("caption-a").className = `meme-caption is-${m.captions.aStyle}`;
}

async function submitSliderGuess() {
  if (state.loading || state.phase !== "pick" || state.mode !== "slider" || !state.sliderChallenge) return;
  const ch = state.sliderChallenge;
  const guess = state.sliderGuess;
  setLoading(true, `🎲 SIMULATING ${fmtNum(guess)}× ${ch.unitA.shortName.toUpperCase()}...`);
  try {
    const duel = await simClient.simulateDuelAsync(ch.unitA.id, guess, ch.unitB.id, ch.countB, ch.rules, { trials: 1200 });
    state.sliderMatch.duel = duel;
    state.sliderPrevKey = `${ch.unitA.id}:${ch.unitB.id}`;
    setLoading(false);
    const res = scoreSliderGuess(guess, ch.exactCount, duel);
    state.pickedSide = "A";
    updateSelectionUI();
    triggerDuelClash(res);
  } catch {
    setLoading(false);
  }
}

function pickAndFight(side) {
  if (state.loading || state.phase !== "pick" || state.mode === "slider" || !currentMatch()) return;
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
  $("pick-ribbon-a").classList.toggle("hidden", !pickA);
  $("pick-ribbon-b").classList.toggle("hidden", !pickB);
}

function updatePickPrompt() {
  const prompt = $("pick-prompt");
  const sliderDeck = $("slider-deck");
  const textEl = $("pick-prompt-text");
  const keysEl = $("pick-prompt-keys");
  const m = currentMatch();
  const isBoss = Boolean(m?.stage?.isBoss);

  const showSlider = state.mode === "slider" && state.phase === "pick" && !state.loading;
  sliderDeck.classList.toggle("hidden", !showSlider);
  if (showSlider && state.sliderChallenge) {
    const sl = $("slider-input");
    sl.min = String(state.sliderChallenge.minCount);
    sl.max = String(state.sliderChallenge.maxCount);
    sl.value = String(state.sliderGuess);
    updateSliderCardPreview();
  }

  const showPrompt = !showSlider && (state.phase === "pick" || state.phase === "clashing");
  prompt.classList.toggle("hidden", !showPrompt);
  if (!showPrompt) return;

  prompt.classList.toggle("is-boss", isBoss && state.phase === "pick" && !state.loading);
  prompt.classList.toggle("is-clashing", state.phase === "clashing" || state.loading);
  if (state.loading) {
    keysEl.classList.add("hidden");
  } else if (state.phase === "clashing") {
    textEl.textContent = "🎲 ROLLING BUCKETS OF DICE…";
    keysEl.classList.add("hidden");
  } else if (state.mode === "challenge" && state.challengePayload?.senderPick) {
    textEl.textContent = "🔗 FRIEND SENT A DUEL — PICK TO COMPARE";
    keysEl.classList.remove("hidden");
  } else if (state.mode === "dollar") {
    textEl.textContent = "💵 $150 RETAIL PLASTIC — CLICK WHO WINS";
    keysEl.classList.remove("hidden");
  } else {
    textEl.textContent = isBoss
      ? `👑 ${m.stage.name} BOSS — CLICK A CHAMPION`
      : "⚔ CLICK A CHAMPION TO FIGHT";
    keysEl.classList.remove("hidden");
  }
}

function updateMuteUI() {
  $("mute-icon").textContent = sound.isMuted() ? "🔇" : "🔊";
}

function renderChrome() {
  const isDaily = state.mode === "daily";
  $("btn-mode-daily").classList.toggle("active", isDaily && !state.isArchive);
  $("btn-mode-endless").classList.toggle("active", state.mode === "endless");
  $("btn-mode-dollar").classList.toggle("active", state.mode === "dollar");
  $("btn-mode-slider").classList.toggle("active", state.mode === "slider");
  $("btn-mode-daily").setAttribute("aria-selected", String(isDaily && !state.isArchive));
  $("btn-mode-endless").setAttribute("aria-selected", String(state.mode === "endless"));
  $("btn-mode-dollar").setAttribute("aria-selected", String(state.mode === "dollar"));
  $("btn-mode-slider").setAttribute("aria-selected", String(state.mode === "slider"));

  const meta = state.dungeonMeta;
  if (isDaily) {
    const score = state.dailyResults.reduce((s, r) => s + (r?.result?.points || 0), 0);
    $("score-plate").textContent = `SCORE: ${fmtNum(score)}`;
    $("score-plate").title = `Daily #${meta.dayNumber} · ${meta.dateStr}`;
  } else if (state.mode === "endless") {
    $("score-plate").textContent = `STREAK: ${state.endlessStreak}`;
    $("score-plate").title = `Best streak: ${state.endlessBest}`;
  } else if (state.mode === "dollar") {
    $("score-plate").textContent = `$150: ${state.dollarStreak}`;
    $("score-plate").title = "Dollar-matched streak";
  } else if (state.mode === "slider") {
    $("score-plate").textContent = `PTS: ${fmtNum(state.sliderStreak)}`;
    $("score-plate").title = "Slider estimation points";
  } else {
    $("score-plate").textContent = "CHALLENGE";
  }

  // Special banner (Archive / Incoming Challenge)
  const spStrip = $("special-strip");
  if (state.mode === "daily" && state.isArchive) {
    spStrip.classList.remove("hidden");
    $("special-strip-text").textContent = `📅 ARCHIVE REPLAY · ${state.activeDateStr} (live streak untouched)`;
  } else if (state.mode === "challenge") {
    spStrip.classList.remove("hidden");
    const sp = state.challengePayload?.senderPick;
    $("special-strip-text").textContent = state.phase === "reveal" && sp
      ? `🔗 FRIEND PICKED: ${sp === "A" ? state.challengeMatch?.sideA.unit.shortName : state.challengeMatch?.sideB.unit.shortName}`
      : "🔗 FRIEND CHALLENGE DUEL";
  } else {
    spStrip.classList.add("hidden");
  }
}

function renderDungeonTrack() {
  const track = $("dungeon-track");
  if (state.mode !== "daily") {
    track.classList.add("hidden");
    const m = currentMatch();
    if (!m) {
      $("endless-strip").classList.add("hidden");
      return;
    }
    $("endless-strip").classList.remove("hidden");
    $("endless-weight").textContent = `${m.stage.icon} ${m.stage.name} · ${m.stage.ptsLabel}`;
    if (state.mode === "endless") {
      $("endless-streak-text").textContent = `STREAK: ${state.endlessStreak} • BEST: ${state.endlessBest}`;
    } else if (state.mode === "dollar") {
      $("endless-streak-text").textContent = `RETAIL BUDGET · STREAK: ${state.dollarStreak}`;
    } else if (state.mode === "slider") {
      $("endless-streak-text").textContent = `SLIDE TO 50/50 · ${state.sliderChallenge ? state.sliderChallenge.unitB.shortName.toUpperCase() : ""}`;
    } else {
      $("endless-streak-text").textContent = "SHARED LINK";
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
    const bossLabel = idx === 4 && state.dailyStages[4]?.stage?.name ? state.dailyStages[4].stage.name : st.name;
    return `
      <div class="${cls}" title="Floor ${st.roman}: ${bossLabel}">
        <span aria-hidden="true">${statusIcon}</span>
        <span>${st.roman}</span>
        <span class="dungeon-node-name">${bossLabel}</span>
      </div>`;
  }).join("");
}

function renderMain() {
  renderChrome();
  renderDungeonTrack();

  if (state.phase === "scorecard") {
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
  const { sideA, sideB, rules, twist, duel, captions, stage } = m;

  $("arena-frame").classList.toggle("boss-stage", Boolean(stage.isBoss));

  // Encounter / Twist banner
  const eng = engagementInfo(rules.engagement);
  const pill = $("encounter-pill");
  if (twist) {
    pill.textContent = `🔥 TWIST: ${twist.label}`;
    pill.classList.add("is-twist");
    $("encounter-desc").textContent = twist.desc;
    $("encounter-desc").title = twist.desc;
  } else {
    pill.textContent = `${eng.icon} ${eng.label}`;
    pill.classList.remove("is-twist");
    $("encounter-desc").textContent = eng.summary;
    $("encounter-desc").title = eng.summary;
  }

  // Cards & animation state reset
  const cardA = $("card-a");
  const cardB = $("card-b");
  if (state.phase === "pick") {
    const canPick = state.mode !== "slider";
    cardA.className = canPick ? "fighter-card card-a selectable" : "fighter-card card-a";
    cardB.className = canPick ? "fighter-card card-b selectable" : "fighter-card card-b";
  }

  // Bespoke Napkin / Flork Doodles: winner gets VICTORY crown/sparkles, KO loser gets KO doodle!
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
  renderFighterPortrait($("portrait-a"), sideA, "A", salt, moodA);
  renderFighterPortrait($("portrait-b"), sideB, "B", salt, moodB);

  // Count crest + stacked deck + points-only top strip (or USD in $150 mode)
  const ptsA = Math.round(sideA.count * sideA.unit.pts);
  const ptsB = Math.round(sideB.count * sideB.unit.pts);
  if (state.mode === "dollar" && duel.economy) {
    applyForceCountUI("A", sideA.count, fmtUSD(duel.economy.a.usd));
    applyForceCountUI("B", sideB.count, fmtUSD(duel.economy.b.usd));
  } else {
    applyForceCountUI("A", sideA.count, `${fmtNum(ptsA)} PTS`);
    applyForceCountUI("B", sideB.count, `${fmtNum(ptsB)} PTS`);
  }

  $("name-a").textContent = sideA.count === 1 ? sideA.unit.name : sideA.unit.plural;
  $("name-b").textContent = sideB.count === 1 ? sideB.unit.name : sideB.unit.plural;

  const capA = $("caption-a");
  const capB = $("caption-b");
  capA.textContent = captions.a;
  capB.textContent = captions.b;
  capA.className = `meme-caption is-${captions.aStyle}`;
  capB.className = `meme-caption is-${captions.bStyle}`;

  $("vs-bounty").textContent =
    state.mode === "daily" ? `+${fmtNum(stage.bounty)}` :
    state.mode === "dollar" ? "$150" :
    state.mode === "slider" ? "50/50" :
    state.mode === "challenge" ? "DUEL" : "STREAK +1";

  if (state.phase === "pick") {
    $("hp-fill-a").style.width = "100%";
    $("hp-fill-b").style.width = "100%";
    $("hp-text-a").textContent = `${fmtNum(duel.totalWA)} / ${fmtNum(duel.totalWA)} W`;
    $("hp-text-b").textContent = `${fmtNum(duel.totalWB)} / ${fmtNum(duel.totalWB)} W`;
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
  $("stamp-sub").textContent = res.subtext;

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
    $("winprob-summary").textContent = `⏱ RD ${duel.maxTurns || 40} STALEMATE · ${Math.max(pA, pB)}% vs ${Math.min(pA, pB)}%`;
  } else {
    $("winprob-summary").textContent = `💀 KO AVG ${duel.avgTurns.toFixed(1)} RDS · ~${fmtNum(avgSurv)} ${avgSurv === 1 ? winUnit.shortName : winUnit.plural} LEFT`;
  }

  if (state.mode === "daily") {
    $("pts-badge").textContent = res.correct ? `+${fmtNum(res.points)} PTS` : "+0 PTS";
  } else if (state.mode === "slider") {
    $("pts-badge").textContent = `+${fmtNum(res.points)} PTS`;
  } else if (state.mode === "dollar") {
    $("pts-badge").textContent = res.correct ? `$150 STREAK: ${state.dollarStreak}` : "STREAK LOST";
  } else if (state.mode === "challenge") {
    $("pts-badge").textContent = res.correct ? "YOU WON!" : "MATH WON";
  } else {
    $("pts-badge").textContent = res.correct ? `STREAK: ${state.endlessStreak}` : "STREAK LOST";
  }

  // M2 "Why They Won" 1-line insight
  const whyEl = $("why-verdict");
  const headline = duel.insights?.headline || "";
  whyEl.textContent = headline ? `💡 ${headline}` : "";
  whyEl.title = headline;

  // Concise 1-line plastic verdict
  const econ = computeDuelEconomy(sideA, sideB, duel.winner, state.paintPace);
  const diffTxt = econ.usdDiff < 5
    ? "Virtually tied in plastic"
    : (econ.winnerUsd < econ.loserUsd
        ? `Winner saves ${fmtUSD(econ.usdDiff)}`
        : `Winner costs +${fmtUSD(econ.usdDiff)} extra`);
  const verdictEl = $("wallet-verdict");
  verdictEl.textContent = `💸 ${fmtUSD(econ.a.usd)} vs ${fmtUSD(econ.b.usd)} · ${diffTxt}`;
  verdictEl.title = econ.walletVerdict;

  // Prominent Imperial Gold Next CTA
  const nextLabel = $("btn-next-label");
  if (state.mode === "daily") {
    if (state.floorIdx >= 4) nextLabel.textContent = "VIEW SCORECARD";
    else if (state.floorIdx === 3) nextLabel.textContent = "NEXT · BOSS FIGHT";
    else nextLabel.textContent = `NEXT · FLOOR ${state.floorIdx + 2}`;
  } else if (state.mode === "challenge") {
    nextLabel.textContent = "PLAY TODAY'S DAILY";
  } else if (state.mode === "slider") {
    nextLabel.textContent = "NEXT SLIDER";
  } else if (state.mode === "dollar") {
    nextLabel.textContent = "NEXT $150 DUEL";
  } else {
    nextLabel.textContent = "NEXT DUEL";
  }
  const nextBtn = $("btn-next");
  nextBtn.disabled = false;
  nextBtn.classList.remove("next-cta-pop");
  void nextBtn.offsetWidth;
  nextBtn.classList.add("next-cta-pop");
}

// =========================================================================
// 2D DUAL-SIDED PORTRAIT CLASH ANIMATION (SNAPPY 1000ms)
// =========================================================================
function sizeClashCanvas() {
  const canvas = $("clash-canvas");
  const wrap = $("vs-stage-wrap");
  if (!canvas || !wrap) return { w: 0, h: 0 };
  const rect = wrap.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w: rect.width, h: rect.height };
}

function drawProjectile(ctx, p, u) {
  const x = p.x0 + (p.x1 - p.x0) * u;
  const arc = p.kind === "shovel" ? -Math.sin(u * Math.PI) * 32 : p.kind === "cannon" ? -Math.sin(u * Math.PI) * 14 : 0;
  const y = p.y0 + (p.y1 - p.y0) * u + arc;

  ctx.save();
  const beamColors = {
    lasbeam: ["#ff4d42", 3],
    gauss: ["#58C472", 4],
    titan_beam: ["#ffe066", 8],
    plasma: ["#60A5FA", 3.5],
    ion: ["#38BDF8", 4],
    volkanite: ["#F59E0B", 4.2],
    railgun: ["#7DD3FC", 5.5],
    galvanic: ["#F87171", 2.5],
    melta: ["#FB923C", 5],
  };
  if (beamColors[p.kind]) {
    const [col, lw] = beamColors[p.kind];
    const tailX = p.x0 + (p.x1 - p.x0) * Math.max(0, u - 0.28);
    const tailY = p.y0 + (p.y1 - p.y0) * Math.max(0, u - 0.28);
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(x, y);
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineCap = "round";
    ctx.stroke();
  } else if (p.kind === "psychic") {
    ctx.strokeStyle = "#C084FC";
    ctx.lineWidth = 3;
    ctx.beginPath();
    const midX = (p.x0 + x) * 0.5;
    const wave = Math.sin(u * 18) * 10;
    ctx.moveTo(p.x0 + (x - p.x0) * 0.72, p.y0 + (y - p.y0) * 0.72);
    ctx.quadraticCurveTo(midX, y + wave, x, y);
    ctx.stroke();
    ctx.fillStyle = "#E9D5FF";
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === "shuriken") {
    ctx.translate(x, y);
    ctx.rotate(p.rot + u * 22);
    ctx.fillStyle = "#FDE68A";
    ctx.strokeStyle = "#171614";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -6); ctx.lineTo(2, -2); ctx.lineTo(6, 0); ctx.lineTo(2, 2);
    ctx.lineTo(0, 6); ctx.lineTo(-2, 2); ctx.lineTo(-6, 0); ctx.lineTo(-2, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (p.kind === "splinter") {
    ctx.translate(x, y);
    ctx.strokeStyle = "#4ADE80";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-7 * p.dir, 0);
    ctx.lineTo(7 * p.dir, 0);
    ctx.stroke();
  } else if (p.kind === "shovel") {
    ctx.translate(x, y);
    ctx.rotate(p.rot + u * 11 * p.dir);
    ctx.strokeStyle = "#D4A843";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-9, 0); ctx.lineTo(4, 0);
    ctx.stroke();
    ctx.fillStyle = "#B8C0CC";
    ctx.beginPath();
    ctx.moveTo(4, -5); ctx.lineTo(13, 0); ctx.lineTo(4, 5);
    ctx.closePath();
    ctx.fill();
  } else if (p.kind === "void_slash" || p.kind === "cleave") {
    ctx.translate(x, y);
    ctx.rotate(p.dir < 0 ? Math.PI : 0);
    ctx.strokeStyle = p.kind === "void_slash" ? "#58C472" : "#ff5f56";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 12, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
  } else if (p.kind === "rot") {
    ctx.fillStyle = "#88c456";
    ctx.strokeStyle = "#171614";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = p.kind === "bio" ? "#d672b6" : p.kind === "spear" ? "#e8c266" : p.kind === "cannon" ? "#ffae42" : "#f2e0a5";
    ctx.strokeStyle = "#171614";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, y, p.kind === "cannon" ? 9 : 7, p.kind === "cannon" ? 5 : 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function triggerDuelClash(overrideResult = null) {
  if (state.phase !== "pick" || !state.pickedSide) return;
  clearClashTimers();
  const m = currentMatch();
  const { sideA, sideB, duel, stage } = m;
  const bounty = state.mode === "daily" ? stage.bounty : 1;
  const res = overrideResult || scoreDuelPick(state.pickedSide, duel, bounty);

  state.phase = "clashing";
  state.lastResult = res;
  $("card-a").classList.remove("selectable");
  $("card-b").classList.remove("selectable");
  updatePickPrompt();
  sound.playDiceRoll();

  // Persist stats & progress + lazy background pre-warm for next fight!
  const econ = duel.economy || computeDuelEconomy(sideA, sideB, duel.winner, state.paintPace);
  recordDuelResult({
    mode: state.mode,
    dateStr: state.activeDateStr,
    isArchive: state.isArchive,
    correct: Boolean(res.correct || res.points >= 650),
    favoritePct: duel.favoritePct,
    isBoss: Boolean(stage.isBoss),
    usdTotal: (econ.a.usd || 0) + (econ.b.usd || 0),
    nulnTotal: (econ.a.nulnPots || 0) + (econ.b.nulnPots || 0),
  });

  if (state.mode === "daily") {
    state.dailyResults[state.floorIdx] = { matchup: m, result: res };
    if (!state.isArchive) {
      const compactPicks = state.dailyResults.slice(0, 5).map((item, idx) =>
        item ? serializeCompactPick(idx, item.matchup || m, item.result) : null
      );
      const completed = compactPicks.filter(Boolean).length >= 5;
      const totalScore = compactPicks.reduce((s, p) => s + (p?.points || 0), 0);
      const cleared = compactPicks.filter((p) => p?.correct).length;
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
      }
    } else {
      state.endlessStreak = 0;
    }
    simClient.prewarmEndless(state.endlessPrevKey);
  } else if (state.mode === "dollar") {
    state.dollarPrevKey = [sideA.unit.id, sideB.unit.id].sort().join(":");
    state.dollarStreak = res.correct ? state.dollarStreak + 1 : 0;
    simClient.prewarmDollar(150, state.dollarPrevKey);
  } else if (state.mode === "slider") {
    state.sliderStreak += res.points || 0;
    simClient.prewarmSlider(state.sliderPrevKey);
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

  const t0 = performance.now() + 30;
  const clashDur = 1000;
  const projA = sideA.unit.projectile || "bolt";
  const projB = sideB.unit.projectile || "bolt";
  const calloutPool = ["6s TO WOUND!", "LETHAL!", "SAVED!", "FNP!", "DEV WOUNDS!", "CRIT!"];

  const countProjA = clamp(Math.round(12 + Math.log10(Math.max(5, sideA.count)) * 8), 12, 26);
  const countProjB = clamp(Math.round(12 + Math.log10(Math.max(5, sideB.count)) * 8), 12, 26);

  state.particles = [];
  state.floatingTexts = [];

  for (let i = 0; i < countProjA; i++) {
    state.particles.push({
      dir: 1,
      kind: projA,
      x0: aOutX - Math.random() * 12,
      y0: aMidY + (Math.random() - 0.5) * (aRect.height * 0.5),
      x1: bMidX + (Math.random() - 0.5) * (bRect.width * 0.48),
      y1: bMidY + (Math.random() - 0.5) * (bRect.height * 0.44),
      start: t0 + Math.random() * (clashDur - 240),
      dur: 160 + Math.random() * 100,
      rot: Math.random() * Math.PI * 2,
      hitDone: false,
    });
  }
  for (let i = 0; i < countProjB; i++) {
    state.particles.push({
      dir: -1,
      kind: projB,
      x0: bOutX + Math.random() * 12,
      y0: bMidY + (Math.random() - 0.5) * (bRect.height * 0.5),
      x1: aMidX + (Math.random() - 0.5) * (aRect.width * 0.48),
      y1: aMidY + (Math.random() - 0.5) * (aRect.height * 0.44),
      start: t0 + 60 + Math.random() * (clashDur - 300),
      dur: 160 + Math.random() * 100,
      rot: Math.random() * Math.PI * 2,
      hitDone: false,
    });
  }

  state.clashTimers.push(setTimeout(() => {
    if (state.phase !== "clashing") return;
    $("card-a").classList.add("atk-lunge-a");
    sound.playVolley(projA, 4);
  }, 60));
  state.clashTimers.push(setTimeout(() => {
    if (state.phase !== "clashing") return;
    $("card-b").classList.add("atk-lunge-b");
    sound.playVolley(projB, 4);
  }, 320));
  state.clashTimers.push(setTimeout(() => {
    if (state.phase !== "clashing") return;
    $("card-a").classList.remove("atk-lunge-a");
    $("card-b").classList.remove("atk-lunge-b");
    $("card-a").classList.add("hit-shake");
    $("card-b").classList.add("hit-shake");
  }, 620));

  const tl = duel.winnerTimeline || duel.turnTimeline;
  const lastPt = tl[tl.length - 1];
  const finalPctA = lastPt.pctA;
  const finalPctB = lastPt.pctB;
  let minHpA = 1;
  let minHpB = 1;

  let climaxDone = false;
  const frame = $("arena-frame");
  const canvas = $("clash-canvas");
  const ctx = canvas.getContext("2d");

  const tick = (now) => {
    const elapsed = now - t0;
    ctx.clearRect(0, 0, w, h);

    for (const p of state.particles) {
      const u = (now - p.start) / p.dur;
      if (u < 0) continue;
      if (u <= 1) {
        drawProjectile(ctx, p, u);
      } else if (!p.hitDone) {
        p.hitDone = true;
        if (Math.random() < 0.28 && state.floatingTexts.length < 8) {
          const word = calloutPool[Math.floor(Math.random() * calloutPool.length)];
          state.floatingTexts.push({
            text: word,
            x: p.x1,
            y: p.y1 - 6,
            color: word === "SAVED!" || word === "FNP!" ? "#D4A843" : word === "LETHAL!" ? "#58C472" : "#ff6b63",
            start: now,
            dur: 520,
          });
        }
        ctx.beginPath();
        ctx.arc(p.x1, p.y1, 8, 0, Math.PI * 2);
        ctx.fillStyle = "#FFE066";
        ctx.fill();
      }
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
      $("hp-text-a").textContent = `${fmtNum(Math.round(pA * duel.totalWA))} / ${fmtNum(duel.totalWA)} W`;
      $("hp-text-b").textContent = `${fmtNum(Math.round(pB * duel.totalWB))} / ${fmtNum(duel.totalWB)} W`;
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
      $("card-a").classList.remove("atk-lunge-a", "hit-shake", "selectable", "selected");
      $("card-b").classList.remove("atk-lunge-b", "hit-shake", "selectable", "selected");

      const endWA = Math.round(finalPctA * duel.totalWA);
      const endWB = Math.round(finalPctB * duel.totalWB);
      $("hp-fill-a").style.width = `${finalPctA * 100}%`;
      $("hp-fill-b").style.width = `${finalPctB * 100}%`;
      $("hp-text-a").textContent = `${fmtNum(endWA)} / ${fmtNum(duel.totalWA)} W`;
      $("hp-text-b").textContent = `${fmtNum(endWB)} / ${fmtNum(duel.totalWB)} W`;

      const salt = `${state.mode}-${state.activeDateStr}-${state.floorIdx}-${sideA.unit.id}-${sideB.unit.id}`;
      if (duel.winner === "A") {
        $("card-a").classList.add("card-victor");
        renderFighterPortrait($("portrait-a"), sideA, "A", salt, "victory");
        if (duel.endedByTime) {
          $("card-b").classList.add("card-outscored");
        } else {
          $("card-b").classList.add("card-defeated");
          renderFighterPortrait($("portrait-b"), sideB, "B", salt, "ko");
        }
      } else {
        $("card-b").classList.add("card-victor");
        renderFighterPortrait($("portrait-b"), sideB, "B", salt, "victory");
        if (duel.endedByTime) {
          $("card-a").classList.add("card-outscored");
        } else {
          $("card-a").classList.add("card-defeated");
          renderFighterPortrait($("portrait-a"), sideA, "A", salt, "ko");
        }
      }

      frame.classList.add("shake-lg");
      sound.playExplosion();

      state.clashTimers.push(setTimeout(() => {
        frame.classList.remove("shake-lg");
        if (state.phase !== "clashing") return;
        state.phase = "reveal";
        if (diceTray) diceTray.setControlsLocked(false);
        sound.playStamp(res.tier);
        renderMain();
        if (res.correct || res.points >= 650) bumpScorePlate();
      }, 150));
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
  clearClashTimers();
  if (diceTray) diceTray.hide();
  battleMap?.pause();

  if (state.mode === "daily") {
    if (state.floorIdx >= 4) {
      // Ensure earlier stages hydrated before scorecard
      try {
        const full = await simClient.getDailyAll(state.activeDateStr);
        state.dailyStages = full.stages;
        state.dailyResults.forEach((r, i) => {
          if (r && !r.matchup) r.matchup = full.stages[i];
        });
      } catch {}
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
      setLoading(true, `⚙ LOADING FLOOR ${nextIdx + 1}...`);
      try {
        const res = await simClient.getDailyStage(state.activeDateStr, nextIdx);
        state.dailyStages[nextIdx] = res.stage;
      } catch {}
      setLoading(false);
    } else {
      // Ensure next floor pre-warm is scheduled
      if (nextIdx < 4) simClient.prewarmDailyStage(state.activeDateStr, nextIdx + 1);
    }
    renderMain();
  } else if (state.mode === "challenge") {
    returnToToday();
  } else if (state.mode === "endless") {
    await enterEndlessMode(true);
  } else if (state.mode === "dollar") {
    await enterDollarMode(true);
  } else if (state.mode === "slider") {
    await enterSliderMode(true);
  }
}

function replayCurrentDaily() {
  clearClashTimers();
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
function getScorecardSummary() {
  const results = state.dailyResults.slice(0, 5).filter(Boolean);
  const total = results.reduce((s, r) => s + r.result.points, 0);
  const cleared = results.filter((r) => r.result.correct).length;
  const rank = getRankForScore(total, 5000);
  const emojis = results.map((r, i) => (i === 4 && r.result.correct ? "👑" : r.result.emoji)).join("");
  const totalUsd = results.reduce((s, item) => {
    const econ = item.matchup?.duel?.economy;
    return s + (econ ? econ.a.usd + econ.b.usd : 0);
  }, 0);
  const bossItem = results[4];
  const bossUnit = getUnitById(state.dungeonMeta.bossId || "warlord");
  const bossCleared = Boolean(bossItem?.result?.correct);
  return { results, total, cleared, rank, emojis, totalUsd, bossUnit, bossCleared };
}

function renderScorecard() {
  const { results, total, cleared, rank, emojis } = getScorecardSummary();
  const meta = state.dungeonMeta;

  $("sc-header").textContent = `${state.isArchive ? "ARCHIVE " : ""}DAILY DUNGEON #${meta.dayNumber} COMPLETE · ${meta.dateStr}`;
  $("sc-total").textContent = `${fmtNum(total)} / 5,000`;
  $("sc-floors").textContent = `${cleared} / 5 FLOORS CLEARED`;
  $("sc-rank").textContent = rank.title;
  $("sc-rank-quip").textContent = `"${rank.quip}"`;
  $("sc-emojis").textContent = emojis;

  $("sc-list").innerHTML = results.map((item) => {
    const m = item.matchup;
    if (!m) return "";
    const econ = m.duel.economy;
    const favPct = Math.round(m.duel.favoritePct * 100);
    return `
      <div class="scorecard-row">
        <span style="font-size:1.1rem;">${m.stage.isBoss && item.result.correct ? "👑" : item.result.emoji}</span>
        <div>
          <strong>Floor ${m.stage.roman}: ${fmtNum(m.sideA.count)}× ${m.sideA.unit.shortName} vs ${fmtNum(m.sideB.count)}× ${m.sideB.unit.shortName}</strong>
          <div style="color:var(--muted); font-size:0.68rem;">${m.twist ? `Twist: ${m.twist.label} · ` : ""}Fav: ${(m.duel.winner === "A" ? m.sideA : m.sideB).unit.shortName} (${favPct}%)</div>
        </div>
        <span class="scorecard-cost-col font-mono-num" style="color:var(--muted); font-size:0.7rem;">${fmtUSD(econ.a.usd)} vs ${fmtUSD(econ.b.usd)}</span>
        <span class="font-mono-num" style="color:${item.result.correct ? "var(--auspex)" : "var(--crimson-bright)"}; font-weight:700;">+${fmtNum(item.result.points)}</span>
      </div>`;
  }).join("");
}

function copyText(text, btnEl, idleText, okText = "COPIED! ✓") {
  const done = () => {
    if (!btnEl) return;
    btnEl.textContent = okText;
    setTimeout(() => { btnEl.textContent = idleText; }, 1700);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}

function fallbackCopy(text, cb) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); } catch {}
  document.body.removeChild(ta);
  cb();
}

function copyDailyScore() {
  const { total, cleared, rank, emojis } = getScorecardSummary();
  const text = [
    `There Is Only War — Daily #${state.dungeonMeta.dayNumber}`,
    `${emojis}  ${cleared}/5 Cleared · ${fmtNum(total)} / 5,000`,
    `Rank: ${rank.title}`,
    `https://evan-freeman.github.io/there-is-only-war/`,
  ].join("\n");
  copyText(text, $("btn-copy-score"), "COPY SCORECARD");
}

function copyCurrentChallengeLink(btnEl) {
  const m = currentMatch();
  if (!m) return;
  const url = buildChallengeUrl({
    unitAId: m.sideA.unit.id,
    countA: m.sideA.count,
    unitBId: m.sideB.unit.id,
    countB: m.sideB.count,
    engagement: m.rules.engagement,
    mods: m.rules.modsA || {},
    twistId: m.twist?.id || null,
    senderPick: state.pickedSide,
  });
  copyText(url, btnEl, "🔗", "✓");
}

async function exportScorecardPNG() {
  const btn = $("btn-share-png");
  const prev = btn.textContent;
  btn.textContent = "⏳ RENDERING...";
  try {
    const { results, total, cleared, rank, totalUsd, bossUnit, bossCleared } = getScorecardSummary();
    const bossSvg = renderDoodleSVG(bossUnit.id, "B", bossCleared ? "ko" : "victory");
    const outcome = await shareOrDownloadScorecardPNG({
      dayNumber: state.dungeonMeta.dayNumber,
      dateStr: state.dungeonMeta.dateStr,
      total,
      cleared,
      rank,
      results,
      bossSvg,
      bossName: bossUnit.shortName,
      bossCleared,
      totalUsd,
    });
    btn.textContent = outcome === "shared" ? "SHARED! ✓" : "SAVED PNG! ✓";
    setTimeout(() => { btn.textContent = prev; }, 1900);
  } catch {
    btn.textContent = "TRY AGAIN";
    setTimeout(() => { btn.textContent = prev; }, 1700);
  }
}

// =========================================================================
// DETAILS / NERD MODE DRAWER (MATH, BATTLE MAP, STATS & ARCHIVE, SANDBOX)
// =========================================================================
function openNerdDrawer(tab = "round") {
  state.nerdOpen = true;
  state.nerdTab = tab;
  $("drawer-backdrop").classList.remove("hidden");
  $("nerd-drawer").classList.remove("hidden");
  renderNerdDrawer();
}

function closeNerdDrawer() {
  state.nerdOpen = false;
  battleMap?.pause();
  $("drawer-backdrop").classList.add("hidden");
  $("nerd-drawer").classList.add("hidden");
  if (state.phase === "reveal") {
    $("btn-next")?.focus({ preventScroll: true });
  } else if (document.activeElement && typeof document.activeElement.blur === "function") {
    document.activeElement.blur();
  }
}

function switchNerdTab(tab) {
  if (state.nerdTab === "map" && tab !== "map") battleMap?.pause();
  state.nerdTab = tab;
  renderNerdDrawer();
}

function renderNerdDrawer() {
  const tabs = [
    ["round", "tab-round-math", "panel-round-math"],
    ["map", "tab-battle-map", "panel-battle-map"],
    ["stats", "tab-stats", "panel-stats"],
    ["sandbox", "tab-sandbox", "panel-sandbox"],
  ];
  for (const [key, btnId, panelId] of tabs) {
    const active = state.nerdTab === key;
    $(btnId).classList.toggle("active", active);
    $(btnId).setAttribute("aria-selected", String(active));
    $(panelId).classList.toggle("hidden", !active);
  }

  if (state.nerdTab === "round") renderRoundMathTab();
  else if (state.nerdTab === "map") renderBattleMapTab();
  else if (state.nerdTab === "stats") renderStatsTab();
  else renderSandboxTab();
}

function formatWeaponKeywords(w) {
  const kw = [];
  if (w.rf > 0) kw.push(`Rapid Fire ${w.rf}`);
  if (w.torrent) kw.push("Torrent");
  if (w.blast) kw.push("Blast");
  if (w.antiBig > 0) kw.push(`Anti-Monster/Vehicle ${w.antiBig}+`);
  const innateMap = {
    lethal: "Lethal Hits",
    sustained: "Sustained Hits 1",
    twinLinked: "Twin-Linked",
    devWounds: "Devastating Wounds",
    dev: "Devastating Wounds",
    twin: "Twin-Linked",
  };
  for (const tag of w.innate || []) kw.push(innateMap[tag] || tag);
  return kw;
}

function renderDossierWeaponHTML(w, skillLabel) {
  const kws = formatWeaponKeywords(w);
  const atkTxt = `${w.attacks}${w.rf ? ` (+RF${w.rf})` : ""}`;
  const hitTxt = w.torrent ? "Auto" : `${skillLabel} ${w.skill}+`;
  const apTxt = w.ap > 0 ? `AP-${w.ap}` : "AP0";
  return `
    <div class="dossier-weapon">
      <div class="dossier-weapon-name">${w.name}</div>
      <div class="dossier-weapon-stats font-mono-num">A${atkTxt} · ${hitTxt} · S${w.s} · ${apTxt} · D${w.dmg}</div>
      ${kws.length ? `<div class="dossier-kw font-mono-num">${kws.join(" · ")}</div>` : ""}
    </div>`;
}

function renderDossierSideHTML(side, sideKey, engagement) {
  const u = side.unit;
  const invActive = u.invuln > 0 && !(u.invulnRangedOnly && engagement === "melee");
  const invTag = u.invuln > 0
    ? `${u.invuln}++${u.invulnRangedOnly ? (invActive ? " (Ranged)" : " (Off in melee)") : ""}`
    : "";
  const dmgTag = u.dmgMod === "halve" ? "½D" : u.dmgMod === "minus1" ? "-1D" : "";

  const rangedHTML = u.ranged.length > 0 && engagement !== "melee"
    ? `<div class="dossier-weapon-group">
         <div class="dossier-sec-lbl">Primary Ranged</div>
         ${u.ranged.slice(0, 2).map((w) => renderDossierWeaponHTML(w, "BS")).join("")}
       </div>`
    : "";
  const meleeHTML = u.melee.length > 0 && engagement !== "shootout"
    ? `<div class="dossier-weapon-group">
         <div class="dossier-sec-lbl">Primary Melee</div>
         ${u.melee.slice(0, 2).map((w) => renderDossierWeaponHTML(w, "WS")).join("")}
       </div>`
    : "";

  return `
    <div class="dossier-unit ${sideKey === "B" ? "is-b" : ""}">
      <div class="dossier-unit-title">${fmtNum(side.count)}× ${side.count === 1 ? u.name : u.plural}</div>
      <div class="dossier-defs font-mono-num">
        <span class="dossier-chip">T${u.t}</span>
        <span class="dossier-chip">Sv ${u.sv}+</span>
        ${invTag ? `<span class="dossier-chip">Inv ${invTag}</span>` : ""}
        ${u.fnp > 0 ? `<span class="dossier-chip">FNP ${u.fnp}+++</span>` : ""}
        <span class="dossier-chip">${u.wounds}W</span>
        ${dmgTag ? `<span class="dossier-chip">${dmgTag}</span>` : ""}
      </div>
      ${rangedHTML}
      ${meleeHTML}
    </div>`;
}

function renderWeaponFunnelHTML(label, evalW, targetUnit) {
  const steps = [
    { lbl: evalW.hitReq === 0 ? "Hits (Auto)" : `Hits (${evalW.hitReq}+)`, p: evalW.pAnyHit, color: "#D4A843" },
    { lbl: `Wounds (${evalW.woundReq}+${evalW.lethal ? " · Lethal" : ""})`, p: Math.min(1, evalW.evWoundsTotal), color: "#E07B2C" },
    { lbl: `Unsaved (${evalW.effSv > 6 ? "No sv" : evalW.effSv + "+" + (evalW.usedInvuln ? " inv" : "")})`, p: Math.min(1, evalW.evUnsaved), color: "#C8322B" },
    { lbl: `Past FNP (${targetUnit.fnp > 0 ? targetUnit.fnp + "+++" : "None"})`, p: Math.min(1, evalW.evDmgPerAttack), color: "#58C472" },
  ];
  return `
    <div class="funnel-col">
      <div style="font-size:0.74rem; font-weight:700; color:var(--parchment);">${label}</div>
      <div style="font-size:0.68rem; color:var(--muted); margin-bottom:2px;">${evalW.weapon.name} (S${evalW.weapon.s} AP-${evalW.weapon.ap} D${evalW.weapon.dmg})</div>
      ${steps.map((st, idx) => {
        const wPct = st.p <= 0 ? 0 : idx === 0 ? Math.min(100, st.p * 100) : Math.max(4, Math.min(100, st.p * 100));
        return `
          <div class="funnel-row">
            <div style="display:flex; justify-content:space-between;">
              <span style="color:var(--muted);">${st.lbl}</span>
              <span class="font-mono-num">${idx === 3 ? evalW.evDmgPerAttack.toFixed(3) + " D" : fmtPct(st.p)}</span>
            </div>
            <div class="funnel-bar"><div class="funnel-fill" style="width:${wPct}%; background:${st.color};"></div></div>
          </div>`;
      }).join("")}
    </div>`;
}

function renderReceiptColHTML(side, eco, isWin) {
  return `
    <div class="receipt-col ${isWin ? "is-winner" : ""}">
      <div class="receipt-col-title">${isWin ? "🏆 " : ""}${fmtNum(side.count)}× ${side.count === 1 ? side.unit.shortName : side.unit.plural}</div>
      <div class="receipt-col-nums">${fmtNum(eco.pts)} pts &bull; ${fmtUSD(eco.usd)}</div>
      <div class="receipt-col-sub">${fmtNum(eco.boxes)} ${eco.boxes === 1 ? "box" : "boxes"} &bull; ${fmtHours(eco.paintHours)} paint</div>
    </div>`;
}

function renderRoundMathTab() {
  const container = $("panel-round-math");
  const m = currentMatch();
  const workerActive = simClient.isWorkerActive();
  const workerBadge = `<span class="worker-badge font-mono-num ${workerActive ? "" : "is-fallback"}">${workerActive ? "⚡ Live Web Worker (Lazy)" : "⚙ Local Sync Fallback"}</span>`;

  if (!m) {
    container.innerHTML = `<div class="nerd-card"><h3>Cogitator Initializing</h3><p style="font-size:0.8rem; color:var(--muted); margin:0;">Waiting for matchup calculation…</p>${workerBadge}</div>`;
    return;
  }

  if (state.phase === "pick" || state.phase === "clashing") {
    const eng = m.rules.engagement || "clash";
    container.innerHTML = `
      <div class="nerd-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <h3>Contender Dossier — Exact 10th-Ed Profiles</h3>
          ${workerBadge}
        </div>
        <div class="dossier-grid">
          ${renderDossierSideHTML(m.sideA, "A", eng)}
          ${renderDossierSideHTML(m.sideB, "B", eng)}
        </div>
        <div style="font-size:0.68rem; color:var(--muted);">Rules: <strong>Cage Match (Fight to the Death)</strong> — battles run up to ${m.duel.maxTurns || 40} rounds until one army hits 0 wounds.</div>
        ${m.twist ? `<div style="font-size:0.7rem; color:var(--brass-bright); font-weight:600;">Active Twist: ${m.twist.label} — ${m.twist.desc}</div>` : ""}
      </div>
      <div class="sealed-card">
        <div class="wax-seal" aria-hidden="true">☠</div>
        <div class="font-display" style="font-size:1.25rem; color:var(--brass);">INQUISITORIAL SEAL ACTIVE</div>
        <p style="margin:0; font-size:0.84rem; color:var(--muted); max-width:360px;">
          Win probabilities, attrition curves, and retail plastic receipts are redacted until you fight! Open <strong>Sandbox</strong> anytime to test custom matchups.
        </p>
        <button id="btn-seal-to-lab" type="button" class="drawer-tab active">Open Sandbox</button>
      </div>`;
    $("btn-seal-to-lab").addEventListener("click", () => switchNerdTab("sandbox"));
    return;
  }

  const { sideA, sideB, duel } = m;
  const econ = computeDuelEconomy(sideA, sideB, duel.winner, state.paintPace);
  const maxRds = duel.maxTurns || 40;
  const ins = duel.insights || { headline: "", bullets: [] };
  const sA = ins.statsA || {};
  const sB = ins.statsB || {};

  container.innerHTML = `
    <div class="insight-card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <span class="font-display" style="font-size:0.82rem; color:var(--brass); letter-spacing:0.06em;">💡 WHY THEY WON</span>
        ${workerBadge}
      </div>
      <div class="insight-headline">${ins.headline || "Won the war of attrition."}</div>
      ${ins.bullets?.length ? `<ul class="insight-bullets">${ins.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>` : ""}
    </div>

    <div class="receipt-strip">
      <div class="receipt-head font-mono-num">MUNITORUM REQUISITION &amp; PLASTIC COST COMPARISON</div>
      <div class="receipt-cols">
        ${renderReceiptColHTML(sideA, econ.a, duel.winner === "A")}
        <div class="receipt-vs font-display">VS</div>
        ${renderReceiptColHTML(sideB, econ.b, duel.winner === "B")}
      </div>
      <p class="receipt-quip">"${econ.walletVerdict}"</p>
    </div>

    <div class="nerd-card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <h3>${fmtNum(duel.trials)}-Trial Monte Carlo · Cage Match</h3>
        <button id="btn-jump-map" type="button" class="pace-btn active">🗺 Watch Battle Map</button>
      </div>
      <div class="mc-grid font-mono-num">
        <div class="mc-cell"><div style="color:var(--muted);">${sideA.unit.shortName} Win</div><strong style="color:var(--brass-bright);">${fmtPct(duel.winRateA)}</strong></div>
        <div class="mc-cell"><div style="color:var(--muted);">${sideB.unit.shortName} Win</div><strong style="color:var(--crimson-bright);">${fmtPct(duel.winRateB)}</strong></div>
        <div class="mc-cell"><div style="color:var(--muted);">A First / Second</div><strong>${Math.round(duel.winRateAWhenFirst * 100)}% / ${Math.round(duel.winRateAWhenSecond * 100)}%</strong></div>
        <div class="mc-cell"><div style="color:var(--muted);">Avg KO Round</div><strong>${duel.avgTurns.toFixed(1)} (cap ${maxRds})</strong></div>
      </div>
    </div>

    <div class="nerd-card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <h3>Duel Dynamics Chart</h3>
        <div class="pace-btns">
          <button id="nc-attrition" type="button" class="pace-btn ${state.nerdChartTab === "attrition" ? "active" : ""}">Attrition Curve</button>
          <button id="nc-hist" type="button" class="pace-btn ${state.nerdChartTab === "hist" ? "active" : ""}">Victory Rounds</button>
        </div>
      </div>
      <div class="nerd-canvas-wrap"><canvas id="nerd-chart-canvas"></canvas></div>
      <div style="display:flex; gap:14px; font-size:0.7rem; color:var(--muted);">
        <span><span style="display:inline-block; width:10px; height:10px; background:#D4A843; border-radius:2px; vertical-align:middle;"></span> ${sideA.unit.shortName}</span>
        <span><span style="display:inline-block; width:10px; height:10px; background:#C8322B; border-radius:2px; vertical-align:middle;"></span> ${sideB.unit.shortName}</span>
      </div>
    </div>

    <div class="nerd-card">
      <h3>Primary Weapon Survival Funnels (Per Attack)</h3>
      <div class="dual-funnel-grid">
        ${renderWeaponFunnelHTML(sideA.unit.shortName, duel.funnels.a, sideB.unit)}
        ${renderWeaponFunnelHTML(sideB.unit.shortName, duel.funnels.b, sideA.unit)}
      </div>
    </div>

    <div class="nerd-card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <h3>Combat Telemetry &amp; Hobby Logistics</h3>
        <div class="pace-btns">
          ${Object.entries(PAINT_PACES).map(([k, v]) => `<button type="button" class="pace-btn ${state.paintPace === k ? "active" : ""}" data-pace="${k}">${v.label.split(" ")[0]}</button>`).join("")}
        </div>
      </div>
      <table class="cmp-table font-mono-num">
        <thead>
          <tr>
            <th>Metric</th>
            <th class="num" style="color:var(--brass-bright);">${sideA.unit.shortName}</th>
            <th class="num" style="color:var(--crimson-bright);">${sideB.unit.shortName}</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Armor / Invuln Soak</td><td class="num">${(sA.armorSoaked || 0).toFixed(1)} / ${(sA.invulnSoaked || 0).toFixed(1)} W</td><td class="num">${(sB.armorSoaked || 0).toFixed(1)} / ${(sB.invulnSoaked || 0).toFixed(1)} W</td></tr>
          <tr><td>FNP Soaked</td><td class="num">${(sA.fnpSoaked || 0).toFixed(1)} W</td><td class="num">${(sB.fnpSoaked || 0).toFixed(1)} W</td></tr>
          <tr><td>Overkill Wasted</td><td class="num">${(sA.overkillWasted || 0).toFixed(1)} W</td><td class="num">${(sB.overkillWasted || 0).toFixed(1)} W</td></tr>
          <tr><td>Boxes / Retail USD</td><td class="num">${fmtNum(econ.a.boxes)} (${fmtUSD(econ.a.usd)})</td><td class="num">${fmtNum(econ.b.boxes)} (${fmtUSD(econ.b.usd)})</td></tr>
          <tr><td>Painting Time</td><td class="num">${fmtHours(econ.a.paintHours)}</td><td class="num">${fmtHours(econ.b.paintHours)}</td></tr>
          <tr><td>Nuln Oil Pots</td><td class="num">${fmtNum(econ.a.nulnPots)}</td><td class="num">${fmtNum(econ.b.nulnPots)}</td></tr>
          <tr><td>Dice / Turn</td><td class="num">${fmtNum(econ.a.dicePerTurn)} D6</td><td class="num">${fmtNum(econ.b.dicePerTurn)} D6</td></tr>
        </tbody>
      </table>
    </div>`;

  $("btn-jump-map")?.addEventListener("click", () => {
    sound.playClick();
    state.mapSource = "arena";
    switchNerdTab("map");
  });
  container.querySelectorAll("[data-pace]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.paintPace = btn.dataset.pace;
      renderRoundMathTab();
      if (state.phase === "reveal" && state.lastResult) renderReveal(m, state.lastResult);
    });
  });
  $("nc-attrition").addEventListener("click", () => {
    state.nerdChartTab = "attrition";
    renderRoundMathTab();
  });
  $("nc-hist").addEventListener("click", () => {
    state.nerdChartTab = "hist";
    renderRoundMathTab();
  });

  drawDuelChart($("nerd-chart-canvas"), duel, state.nerdChartTab);
}

function renderBattleMapTab() {
  const panel = $("panel-battle-map");
  let target = null;
  if (state.mapSource === "sandbox" && state.lab.lastDuel) {
    target = {
      sideA: { unit: getUnitById(state.lab.unitAId), count: state.lab.countA },
      sideB: { unit: getUnitById(state.lab.unitBId), count: state.lab.countB },
      rules: { engagement: state.lab.engagement, modsA: state.lab.mods, modsB: state.lab.mods },
      twist: null,
      duel: state.lab.lastDuel,
    };
  } else {
    target = currentMatch();
  }

  if (!target?.duel?.winnerTimeline) {
    battleMap?.pause();
    panel.innerHTML = `
      <div class="sealed-card">
        <div class="wax-seal" aria-hidden="true">🗺</div>
        <div class="font-display" style="font-size:1.2rem; color:var(--brass);">BATTLE MAP SEALED</div>
        <p style="margin:0; font-size:0.82rem; color:var(--muted); max-width:340px;">
          Fight the duel first to unlock pre-baked top-down tabletop replay (with real <code>baseMm</code> scale &amp; squad clustering)!
        </p>
      </div>`;
    delete panel.dataset.mapBuilt;
    return;
  }

  if (!panel.dataset.mapBuilt) {
    panel.innerHTML = "";
    battleMap = createBattleMap(panel);
    panel.dataset.mapBuilt = "1";
  }
  battleMap.load(target);
  battleMap.play();
}

function renderStatsTab() {
  const panel = $("panel-stats");
  const stats = loadCareerStats();
  const acc = stats.duels > 0 ? Math.round((stats.correct / stats.duels) * 100) : 0;
  const upsetAcc = stats.upsetAttempts > 0 ? Math.round((stats.upsetHits / stats.upsetAttempts) * 100) : 0;
  const bossRate = stats.bossAttempts > 0 ? Math.round((stats.bossClears / stats.bossAttempts) * 100) : 0;
  const entries = getArchiveEntries(state.todayStr);

  panel.innerHTML = `
    <div class="nerd-card">
      <h3>Career Record &amp; Streaks</h3>
      <div class="stats-grid font-mono-num">
        <div class="stat-tile"><div class="stat-tile-lbl">Daily Streak</div><div class="stat-tile-val">🔥 ${stats.currentDailyStreak}</div></div>
        <div class="stat-tile"><div class="stat-tile-lbl">Best Streak</div><div class="stat-tile-val">🏆 ${stats.bestDailyStreak}</div></div>
        <div class="stat-tile"><div class="stat-tile-lbl">Days Cleared</div><div class="stat-tile-val">${stats.dailyCompleted}</div></div>
        <div class="stat-tile"><div class="stat-tile-lbl">Accuracy</div><div class="stat-tile-val">${acc}% <span style="font-size:0.65rem; color:var(--muted);">(${stats.correct}/${stats.duels})</span></div></div>
        <div class="stat-tile"><div class="stat-tile-lbl">Upset Calls</div><div class="stat-tile-val">${upsetAcc}%</div></div>
        <div class="stat-tile"><div class="stat-tile-lbl">Boss Clears</div><div class="stat-tile-val">${bossRate}%</div></div>
        <div class="stat-tile"><div class="stat-tile-lbl">Plastic Seen</div><div class="stat-tile-val">${fmtUSD(stats.totalUsd)}</div></div>
        <div class="stat-tile"><div class="stat-tile-lbl">Nuln Oil Pots</div><div class="stat-tile-val">${fmtNum(stats.totalNuln)}</div></div>
        <div class="stat-tile"><div class="stat-tile-lbl">Endless Best</div><div class="stat-tile-val">${state.endlessBest}</div></div>
      </div>
    </div>
    <div class="nerd-card">
      <h3>Past Days Archive (Live Streak Safe)</h3>
      <div class="archive-list">
        ${entries.map((ent) => {
          const isCurrent = state.mode === "daily" && state.activeDateStr === ent.dateStr;
          const status = ent.run?.completed
            ? `✅ ${ent.run.cleared}/5 · ${fmtNum(ent.run.totalScore)}`
            : ent.run?.picks?.filter(Boolean).length
              ? `In progress (${ent.run.picks.filter(Boolean).length}/5)`
              : ent.isVault ? "Vault Seed" : "Unplayed";
          const tag = ent.isToday ? "TODAY" : ent.isVault ? "VAULT" : `DAY #${ent.dayNumber}`;
          return `
            <div class="archive-row ${isCurrent ? "is-active" : ""}">
              <span class="archive-day-tag font-mono-num">${tag}</span>
              <div>
                <div style="font-weight:700; color:var(--parchment);">${ent.dateStr}</div>
                <div style="font-size:0.66rem; color:var(--muted);" class="font-mono-num">${status}</div>
              </div>
              <button type="button" class="archive-play-btn font-display" data-archive-date="${ent.dateStr}" data-archive-flag="${ent.isToday ? "0" : "1"}">${isCurrent ? "ACTIVE" : "PLAY"}</button>
            </div>`;
        }).join("")}
      </div>
    </div>`;

  panel.querySelectorAll("[data-archive-date]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sound.playClick();
      const dateStr = btn.dataset.archiveDate;
      const isArch = btn.dataset.archiveFlag === "1";
      closeNerdDrawer();
      loadDailyDate(dateStr, isArch);
    });
  });
}

function drawDuelChart(canvas, duel, mode = "attrition") {
  if (!canvas || !duel) return;
  const rect = canvas.parentElement.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);

  const pad = { l: 42, r: 16, t: 14, b: 26 };
  const plotW = Math.max(40, rect.width - pad.l - pad.r);
  const plotH = Math.max(40, rect.height - pad.t - pad.b);
  ctx.font = "10.5px 'JetBrains Mono', ui-monospace, monospace";

  if (mode === "attrition") {
    const tl = duel.turnTimeline;
    const maxT = Math.max(1, tl.length - 1);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const p of [0, 0.5, 1]) {
      const y = pad.t + plotH * (1 - p);
      ctx.strokeStyle = "#2d323c";
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + plotW, y); ctx.stroke();
      ctx.fillStyle = "#a6a094";
      ctx.fillText(Math.round(p * 100) + "%", pad.l - 6, y);
    }

    const drawLine = (key, color) => {
      ctx.beginPath();
      tl.forEach((pt, idx) => {
        const x = pad.l + (idx / maxT) * plotW;
        const y = pad.t + plotH * (1 - clamp(pt[key], 0, 1));
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    };
    drawLine("pctA", "#D4A843");
    drawLine("pctB", "#C8322B");

    ctx.fillStyle = "#a6a094";
    ctx.textBaseline = "top";
    const step = Math.max(1, Math.ceil(tl.length / 7));
    for (let i = 0; i < tl.length; i += step) {
      const x = pad.l + (i / maxT) * plotW;
      ctx.textAlign = i === 0 ? "left" : i === tl.length - 1 ? "right" : "center";
      ctx.fillText(`R${i}`, x, pad.t + plotH + 6);
    }
  } else {
    const hA = duel.winTurnHistA;
    const hB = duel.winTurnHistB;
    const len = Math.max(1, hA.length);
    const maxP = Math.max(0.08, ...hA, ...hB);
    const yMax = Math.min(1, maxP * 1.18);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const frac of [0, 0.5, 1]) {
      const y = pad.t + plotH * (1 - frac);
      ctx.strokeStyle = "#2d323c";
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + plotW, y); ctx.stroke();
      ctx.fillStyle = "#a6a094";
      ctx.fillText(Math.round(frac * yMax * 100) + "%", pad.l - 6, y);
    }
    const slot = plotW / len;
    const bw = Math.max(3, Math.min(18, slot * 0.36));
    ctx.textBaseline = "top";
    ctx.textAlign = "center";
    for (let i = 0; i < len; i++) {
      const cx = pad.l + i * slot + slot / 2;
      const ha = (hA[i] / yMax) * plotH;
      const hb = (hB[i] / yMax) * plotH;
      ctx.fillStyle = "#D4A843";
      ctx.fillRect(cx - bw - 1, pad.t + plotH - ha, bw, ha);
      ctx.fillStyle = "#C8322B";
      ctx.fillRect(cx + 1, pad.t + plotH - hb, bw, hb);
      if (len <= 8 || i % 2 === 0 || i === len - 1) {
        ctx.fillStyle = "#a6a094";
        ctx.fillText(`R${i + 1}`, cx, pad.t + plotH + 6);
      }
    }
  }
}

// =========================================================================
// SANDBOX LAB (Off-thread async Web Worker sim with monotonic reqId!)
// =========================================================================
function renderSandboxTab() {
  const panel = $("panel-sandbox");
  const lab = state.lab;

  if (!panel.dataset.built) {
    panel.dataset.built = "1";
    const escHtml = (s) =>
      String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const byFaction = new Map();
    for (const u of UNITS) {
      const fac = u.faction || "Other";
      if (!byFaction.has(fac)) byFaction.set(fac, []);
      byFaction.get(fac).push(u);
    }
    const opts = [...byFaction.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([fac, list]) => {
        const inner = [...list]
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((u) => `<option value="${escHtml(u.id)}">${escHtml(u.name)} (${u.pts} pts)</option>`)
          .join("");
        return `<optgroup label="${escHtml(fac)}">${inner}</optgroup>`;
      })
      .join("");
    const modDefs = [
      { key: "rf", label: "Rapid Fire" },
      { key: "lethal", label: "Lethal Hits" },
      { key: "sustained", label: "Sustained 1" },
      { key: "devWounds", label: "Dev Wounds" },
      { key: "takeAim", label: "+1 Hit" },
      { key: "cover", label: "Cover" },
      { key: "noInvuln", label: "No Invulns" },
      { key: "woundBonus", label: "+1 Wound" },
    ];
    panel.innerHTML = `
      <div class="nerd-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <h3>Custom Duel Simulator (${UNITS.length} Units)</h3>
          <div style="display:flex; gap:6px;">
            <button id="lab-match-pts" type="button" class="pace-btn active">⚖ Match Pts</button>
            <button id="lab-share-btn" type="button" class="pace-btn">🔗 Link</button>
          </div>
        </div>
        <div class="lab-sides">
          <div style="display:flex; flex-direction:column; gap:4px;">
            <span style="font-size:0.7rem; color:var(--brass-bright); font-weight:700;">SIDE A</span>
            <div class="lab-grid">
              <select id="lab-unit-a" class="nerd-select">${opts}</select>
              <input id="lab-count-a" type="number" min="1" max="5000" class="nerd-input font-mono-num" aria-label="Side A model count" />
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:4px;">
            <span style="font-size:0.7rem; color:var(--crimson-bright); font-weight:700;">SIDE B</span>
            <div class="lab-grid">
              <select id="lab-unit-b" class="nerd-select">${opts}</select>
              <input id="lab-count-b" type="number" min="1" max="5000" class="nerd-input font-mono-num" aria-label="Side B model count" />
            </div>
          </div>
        </div>
        <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; align-items:center;">
          <div class="pace-btns" id="lab-eng-btns">
            ${Object.values(ENGAGEMENTS).map((e) => `<button type="button" data-leng="${e.id}" class="pace-btn">${e.label.split(" ")[0]}</button>`).join("")}
          </div>
        </div>
        <div class="mod-pills" id="lab-mod-pills">
          ${modDefs.map((m) => `<button type="button" data-lmod="${m.key}" class="nerd-mod-pill">${m.label}</button>`).join("")}
        </div>
      </div>
      <div id="lab-results" style="display:flex; flex-direction:column; gap:12px;"></div>`;

    $("lab-unit-a").addEventListener("change", (e) => { lab.unitAId = e.target.value; updateSandboxResults(); });
    $("lab-unit-b").addEventListener("change", (e) => { lab.unitBId = e.target.value; updateSandboxResults(); });
    $("lab-count-a").addEventListener("input", (e) => {
      const v = Number(e.target.value);
      if (Number.isFinite(v) && v >= 1) {
        lab.countA = clamp(Math.round(v), 1, 5000);
        updateSandboxResults();
      }
    });
    $("lab-count-b").addEventListener("input", (e) => {
      const v = Number(e.target.value);
      if (Number.isFinite(v) && v >= 1) {
        lab.countB = clamp(Math.round(v), 1, 5000);
        updateSandboxResults();
      }
    });
    $("lab-match-pts").addEventListener("click", () => {
      sound.playClick();
      const uA = getUnitById(lab.unitAId);
      const uB = getUnitById(lab.unitBId);
      const anchorPts = uB.unique ? uB.pts : Math.max(uB.pts, lab.countB * uB.pts);
      lab.countA = Math.max(1, Math.round(anchorPts / uA.pts));
      $("lab-count-a").value = String(lab.countA);
      updateSandboxResults();
    });
    $("lab-share-btn").addEventListener("click", () => {
      sound.playClick();
      const url = buildChallengeUrl({
        unitAId: lab.unitAId,
        countA: lab.countA,
        unitBId: lab.unitBId,
        countB: lab.countB,
        engagement: lab.engagement,
        mods: lab.mods,
        twistId: null,
        senderPick: null,
      });
      copyText(url, $("lab-share-btn"), "🔗 Link", "COPIED ✓");
    });
    panel.querySelectorAll("[data-leng]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sound.playClick();
        lab.engagement = btn.dataset.leng;
        updateSandboxControls();
        updateSandboxResults();
      });
    });
    panel.querySelectorAll("[data-lmod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sound.playClick();
        const k = btn.dataset.lmod;
        lab.mods[k] = k === "woundBonus" ? (lab.mods[k] ? 0 : 1) : !lab.mods[k];
        updateSandboxControls();
        updateSandboxResults();
      });
    });
  }

  $("lab-unit-a").value = lab.unitAId;
  $("lab-unit-b").value = lab.unitBId;
  $("lab-count-a").value = String(lab.countA);
  $("lab-count-b").value = String(lab.countB);
  updateSandboxControls();
  updateSandboxResults();
}

function updateSandboxControls() {
  const panel = $("panel-sandbox");
  const lab = state.lab;
  panel.querySelectorAll("[data-leng]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.leng === lab.engagement);
  });
  panel.querySelectorAll("[data-lmod]").forEach((btn) => {
    btn.classList.toggle("active", Boolean(lab.mods[btn.dataset.lmod]));
  });
}

async function updateSandboxResults() {
  const lab = state.lab;
  const reqId = ++lab.reqId;
  const uA = getUnitById(lab.unitAId);
  const uB = getUnitById(lab.unitBId);
  const eng = lab.engagement === "shootout" && (uA.ranged.length === 0 || uB.ranged.length === 0)
    ? "clash"
    : lab.engagement;

  const duel = await simClient.simulateDuelAsync(
    uA.id,
    lab.countA,
    uB.id,
    lab.countB,
    { engagement: eng, modsA: { ...lab.mods }, modsB: { ...lab.mods } },
    { trials: 800, seed: 1337 }
  );
  if (reqId !== lab.reqId) return; // Discard stale out-of-order worker result!

  lab.lastDuel = duel;
  const econ = duel.economy;
  const pctA = Math.round(duel.winRateA * 100);
  const pctB = 100 - pctA;

  $("lab-results").innerHTML = `
    <div class="nerd-card">
      <div class="winprob-meta" style="margin-bottom:4px;">
        <span class="winprob-side side-a font-mono-num">${uA.shortName}: ${pctA}%</span>
        <span class="winprob-center font-mono-num">KO AVG ${duel.avgTurns.toFixed(1)} RDS</span>
        <span class="winprob-side side-b font-mono-num">${uB.shortName}: ${pctB}%</span>
      </div>
      <div class="winprob-track">
        <div class="win-bar-a" style="width:${clamp(duel.winRateA * 100, 2, 98)}%;"></div>
        <div class="win-bar-b" style="width:${clamp(duel.winRateB * 100, 2, 98)}%;"></div>
      </div>
      <div style="font-size:0.74rem; color:var(--brass-bright); text-align:center; font-weight:700;">💡 ${duel.insights?.headline || ""}</div>
      <div style="font-size:0.72rem; color:var(--muted); text-align:center;" class="font-mono-num">
        ${fmtNum(econ.a.pts)} pts (${fmtUSD(econ.a.usd)}) vs ${fmtNum(econ.b.pts)} pts (${fmtUSD(econ.b.usd)})
      </div>
      <div style="display:flex; justify-content:center;">
        <button id="lab-open-map" type="button" class="pace-btn active">🗺 Watch on Battle Map</button>
      </div>
    </div>
    <div class="nerd-card">
      <h3>Attrition Curve</h3>
      <div class="nerd-canvas-wrap mini"><canvas id="lab-chart-canvas"></canvas></div>
    </div>`;

  $("lab-open-map")?.addEventListener("click", () => {
    sound.playClick();
    state.mapSource = "sandbox";
    switchNerdTab("map");
  });
  drawDuelChart($("lab-chart-canvas"), duel, "attrition");
}

init();
