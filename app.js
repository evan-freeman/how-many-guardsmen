// "Dakkle" — Daily Dice Duels: doodle-first, single-click grimdark tabletop MathHammer Dungeon controller.
// Runs Cage Match simulations lazily via an ES module Web Worker (simClient.js / sim.worker.js).
import { UNITS, BOSS_IDS, DUNGEON_STAGES, ENGAGEMENTS, TWISTS, PAINT_PACES, ROSTER_ATTRIBUTION } from "./data.js";
import {
  getUnitById,
  defaultMods,
  computeDuelEconomy,
  scoreDuelPick,
  assignMemeCaptions,
  classifyMatchupScenario,
  buildMatchupHook,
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
import { DOODLE_IDS, renderDoodleSVG, computePairScale, getUnitHeightIn, ensureDoodlesLoaded, ensureAllDoodlesLoaded, isDoodleLoaded } from "./doodles.js";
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
import {
  getRangedProfile,
  getMeleeProfile,
  drawTorrentCone,
  drawBlastRing,
  drawMeleeAttack,
} from "./combatVfx.js";

const $ = (id) => document.getElementById(id);
const DAILY_SEED_VER = 4;
const MATH_MODE_KEY = "tiow_math_mode_v1";

const escHtml = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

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

const state = {
  mode: "daily", // "daily" | "endless" | "challenge"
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
let battleMap = null;
let battleMapDuelRef = null;
let battleMapSourceKey = "";
let inlineBattleMap = null;
let inlineBigKillTimer = null;
let clashShakeCleanup = null;
let labDebounceTimer = null;
let loadSeq = 0;

function syncStageViewUI(canBattle, showBattle) {
  const vsWrap = $("vs-stage-wrap");
  const trayPanel = $("dice-tray-panel");
  const inlineWrap = $("inline-battle-wrap");
  const watchBtn = $("btn-watch-battle");

  const activeBattle = Boolean(canBattle && showBattle);
  if (vsWrap) vsWrap.classList.toggle("hidden", activeBattle);
  if (inlineWrap) inlineWrap.classList.toggle("hidden", !activeBattle);

  const wantTray = !activeBattle && (
    state.phase === "reveal"
      ? Boolean(diceTray)
      : state.phase === "clashing" && Boolean(diceTray?.isVisible())
  );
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

function destroyDrawerBattleMap() {
  if (battleMap) {
    battleMap.destroy();
    battleMap = null;
  }
  battleMapDuelRef = null;
  battleMapSourceKey = "";
  const panel = $("panel-battle-map");
  if (panel) delete panel.dataset.mapBuilt;
}

function setStageView(view) {
  const canBattle = state.phase === "reveal" && Boolean(currentMatch()?.duel?.winnerTimeline);
  const next = view === "battle" && canBattle ? "battle" : "cards";
  state.stageView = next;

  const showBattle = next === "battle";
  const inlineWrap = $("inline-battle-wrap");

  if (showBattle && inlineWrap) {
    battleMap?.pause(); // Never allow dual simultaneous battleMap playback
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
  const scaleTag = scaleOpts && Number.isFinite(scaleOpts.scale)
    ? `${scaleOpts.scale.toFixed(3)}:${scaleOpts.heightIn}`
    : "1";
  const artKey = `doodle:${salt}:${sideKey}:${pid}:${mood}:${scaleTag}`;
  slotEl.classList.toggle("is-ko", mood === "ko");
  slotEl.classList.toggle("is-victory", mood === "victory");
  if (slotEl.dataset.artKey === artKey && slotEl.childElementCount > 0) return;
  slotEl.dataset.artKey = artKey;
  slotEl.innerHTML = renderDoodleSVG(pid, sideKey, mood, scaleOpts);
  if (!isDoodleLoaded(pid)) {
    ensureDoodlesLoaded([pid]).then(() => {
      if (slotEl.dataset.artKey === artKey) {
        slotEl.innerHTML = renderDoodleSVG(pid, sideKey, mood, scaleOpts);
      }
    }).catch(() => {});
  }
}

function extractBubble(svg) {
  const m = svg.match(/aria-label="([^"]*) doodle"/);
  return m ? m[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&apos;/g, "'") : "";
}

function formatHeightLabel(unit) {
  const h = getUnitHeightIn(unit);
  return Number.isInteger(h) ? String(h) : h.toFixed(1).replace(/\.0$/, "");
}

function unitMatchesRosterTier(u, tierFilter) {
  if (tierFilter === "all") return true;
  const isBoss = BOSS_IDS.includes(u.id);
  if (tierFilter === "boss") return isBoss;
  if (tierFilter === "big") return Boolean(u.isBig && !isBoss);
  if (tierFilter === "elite") return Boolean(!u.isBig && (u.tier === "elite" || u.tier === "hero" || u.unique));
  if (tierFilter === "troop") return Boolean(!u.isBig && (u.tier === "horde" || u.tier === "troop"));
  return true;
}

function unitSearchBlob(u) {
  const wNames = [...(u.ranged || []), ...(u.melee || [])].map((w) => w.name).join(" ");
  const badges = buildUnitBadges(u, "clash", null, true, 99).map((b) => `${b.label} ${b.title}`).join(" ");
  return `${u.name} ${u.shortName} ${u.plural} ${u.faction} ${u.epicTitle || ""} ${u.id} ${wNames} ${badges}`.toLowerCase();
}

async function renderRoster(initialUnitId = null) {
  await ensureAllDoodlesLoaded();
  const shell = document.querySelector(".app-shell");
  if (!shell) return;
  document.title = "Unit Roster — Dakkle";
  document.body.dataset.view = "roster";

  const factionCounts = new Map();
  for (const u of UNITS) {
    factionCounts.set(u.faction, (factionCounts.get(u.faction) || 0) + 1);
  }
  const factions = [...factionCounts.keys()].sort((a, b) => a.localeCompare(b));
  const searchCache = new Map(UNITS.map((u) => [u.id, unitSearchBlob(u)]));

  const tierCounts = {
    all: UNITS.length,
    boss: UNITS.filter((u) => unitMatchesRosterTier(u, "boss")).length,
    big: UNITS.filter((u) => unitMatchesRosterTier(u, "big")).length,
    elite: UNITS.filter((u) => unitMatchesRosterTier(u, "elite")).length,
    troop: UNITS.filter((u) => unitMatchesRosterTier(u, "troop")).length,
  };

  shell.innerHTML = `
    <section class="roster-view" aria-label="Unit roster">
      <header class="roster-head">
        <div class="roster-head-left">
          <h1 class="app-title font-display">UNIT ROSTER (${UNITS.length} UNITS)</h1>
          <div class="roster-sub font-mono-num">Tap any unit for 11th-ed stats, weapons, plastic receipt &amp; all doodle art</div>
        </div>
        <a href="./" class="icon-btn icon-link font-display" style="color:var(--brass); border-color:var(--brass-dim); padding:6px 12px;">&larr; Back to Dungeon</a>
      </header>

      <div class="roster-controls" role="region" aria-label="Filter and sort units">
        <div class="roster-control-row">
          <input id="roster-search" class="roster-search font-mono-num" type="search" placeholder="Search unit, faction, weapon, keyword..." aria-label="Search units" />
          <select id="roster-faction" class="roster-select" aria-label="Filter by faction">
            <option value="all">All Factions (${UNITS.length})</option>
            ${factions.map((f) => `<option value="${escHtml(f)}">${escHtml(f)} (${factionCounts.get(f)})</option>`).join("")}
          </select>
          <select id="roster-sort" class="roster-select" aria-label="Sort units">
            <option value="pts-asc">Points: Low &rarr; High</option>
            <option value="pts-desc">Points: High &rarr; Low</option>
            <option value="height-desc">Height: Tall &rarr; Short</option>
            <option value="name-asc">Name: A &rarr; Z</option>
            <option value="faction-asc">Faction: A &rarr; Z</option>
          </select>
        </div>
        <div class="roster-chip-row">
          <div class="roster-chips" role="group" aria-label="Filter by unit tier">
            <button type="button" class="roster-chip active font-display" data-tier="all">ALL <span class="font-mono-num">${tierCounts.all}</span></button>
            <button type="button" class="roster-chip font-display" data-tier="boss">👑 BOSS <span class="font-mono-num">${tierCounts.boss}</span></button>
            <button type="button" class="roster-chip font-display" data-tier="big">BIG <span class="font-mono-num">${tierCounts.big}</span></button>
            <button type="button" class="roster-chip font-display" data-tier="elite">ELITE <span class="font-mono-num">${tierCounts.elite}</span></button>
            <button type="button" class="roster-chip font-display" data-tier="troop">TROOP <span class="font-mono-num">${tierCounts.troop}</span></button>
          </div>
          <div id="roster-count" class="roster-count font-mono-num">${UNITS.length} / ${UNITS.length} units</div>
        </div>
      </div>

      <div id="roster-grid" class="roster-grid"></div>
      <div id="roster-empty" class="roster-empty hidden font-mono-num">No units match that filter. Try clearing search or tier.</div>

      <footer class="site-footer roster-footer">
        Unofficial fan parody &middot; Not affiliated with Games Workshop &middot; <button type="button" class="footer-link footer-btn" data-open-about="1">About &amp; Disclaimer</button>
      </footer>
    </section>

    <div id="roster-modal-backdrop" class="roster-modal-backdrop hidden" aria-hidden="true">
      <div id="roster-modal" class="roster-modal" role="dialog" aria-modal="true" aria-labelledby="rm-title"></div>
    </div>`;

  const searchEl = $("roster-search");
  const factionEl = $("roster-faction");
  const sortEl = $("roster-sort");
  const gridEl = $("roster-grid");
  const emptyEl = $("roster-empty");
  const countEl = $("roster-count");
  const backdropEl = $("roster-modal-backdrop");
  const modalEl = $("roster-modal");

  const rState = {
    query: "",
    faction: "all",
    tier: "all",
    sort: "pts-asc",
    filtered: [],
    selectedId: null,
    pose: "idle",
    side: "A",
  };

  function getFilteredUnits() {
    const q = rState.query.trim().toLowerCase();
    const list = UNITS.filter((u) => {
      if (rState.faction !== "all" && u.faction !== rState.faction) return false;
      if (!unitMatchesRosterTier(u, rState.tier)) return false;
      if (q && !searchCache.get(u.id).includes(q)) return false;
      return true;
    });
    const sorted = [...list];
    switch (rState.sort) {
      case "pts-desc":
        sorted.sort((a, b) => b.pts - a.pts || a.name.localeCompare(b.name));
        break;
      case "height-desc":
        sorted.sort((a, b) => getUnitHeightIn(b) - getUnitHeightIn(a) || b.pts - a.pts);
        break;
      case "name-asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "faction-asc":
        sorted.sort((a, b) => a.faction.localeCompare(b.faction) || a.pts - b.pts || a.name.localeCompare(b.name));
        break;
      case "pts-asc":
      default:
        sorted.sort((a, b) => a.pts - b.pts || a.name.localeCompare(b.name));
        break;
    }
    return sorted;
  }

  function renderGrid() {
    rState.filtered = getFilteredUnits();
    countEl.textContent = `${rState.filtered.length} / ${UNITS.length} units`;
    emptyEl.classList.toggle("hidden", rState.filtered.length > 0);
    gridEl.innerHTML = rState.filtered.map((u) => {
      const isBoss = BOSS_IDS.includes(u.id);
      const hStr = formatHeightLabel(u);
      const idleSvg = renderDoodleSVG(u.id, "A", "idle");
      const badges = buildUnitBadges(u, "clash", null, false, 3);
      const invShort = u.invuln ? `/${u.invuln}++` : "";
      return `
        <button type="button" class="roster-card ${isBoss ? "is-boss" : ""}" data-unit-id="${escHtml(u.id)}" style="--unit-accent:${escHtml(u.accent || "#D4A843")};" aria-label="View stats and art for ${escHtml(u.name)}">
          <div class="roster-card-top font-mono-num">
            <span class="roster-pts-pill">${fmtNum(u.pts)} PTS</span>
            ${isBoss ? `<span class="roster-boss-chip font-display">👑 BOSS</span>` : `<span class="roster-dim-pill">${hStr}&quot; · ${u.baseMm}mm</span>`}
          </div>
          <div class="roster-thumb">${idleSvg}</div>
          <div class="roster-card-body">
            <div class="roster-card-name font-display">${escHtml(u.name)}</div>
            <div class="roster-card-faction">${escHtml(u.faction)}</div>
            <div class="roster-card-badges">
              ${badges.map((b) => `<span class="kw-badge ${b.cls}" title="${escHtml(b.title)}">${escHtml(b.shortLabel)}</span>`).join("")}
            </div>
          </div>
          <div class="roster-card-foot font-mono-num">
            <span>T${u.t} · Sv${u.sv}+${invShort} · ${u.wounds}W</span>
            <span class="roster-cta-arrow font-display">STATS &rarr;</span>
          </div>
        </button>`;
    }).join("");
  }

  function updateModalUrl(unitId) {
    const url = new URL(window.location.href);
    url.searchParams.delete("gallery");
    url.searchParams.set("roster", "1");
    if (unitId) url.searchParams.set("unit", unitId);
    else url.searchParams.delete("unit");
    history.replaceState(null, "", url.pathname + url.search);
  }

  function renderModalContent() {
    const u = getUnitById(rState.selectedId);
    if (!u) return;
    const isBoss = BOSS_IDS.includes(u.id);
    const hStr = formatHeightLabel(u);
    const navList = rState.filtered.some((item) => item.id === u.id) ? rState.filtered : UNITS;
    const idx = navList.findIndex((item) => item.id === u.id);
    const prevUnit = navList[(idx - 1 + navList.length) % navList.length];
    const nextUnit = navList[(idx + 1) % navList.length];

    const mainSvg = renderDoodleSVG(u.id, rState.side, rState.pose, {
      scale: 0.96,
      heightIn: getUnitHeightIn(u),
    });
    const poseLabel = rState.pose === "victory" ? "VICTORY" : rState.pose === "ko" ? "KO" : "IDLE";
    const poseThumb = (poseKey, label) => {
      const svg = renderDoodleSVG(u.id, rState.side, poseKey);
      return `
        <button type="button" class="rm-thumb-btn ${rState.pose === poseKey ? "active" : ""}" data-rm-pose="${poseKey}" aria-label="Show ${label} art">
          ${svg}
          <span class="font-display">${label}</span>
        </button>`;
    };

    const allBadges = buildUnitBadges(u, "clash", null, true, 99);
    const invVal = u.invuln ? `${u.invuln}++` : "—";
    const invSub = u.invuln && u.invulnRangedOnly ? "Ranged" : u.invuln && u.invulnScope === "melee" ? "Melee" : "";
    const dmgModVal = u.dmgMod === "halve" ? "½ DMG" : u.dmgMod === "minus1" ? "-1 DMG" : "";
    const perModel = u.boxPrice / Math.max(1, u.boxSize);
    const ptsPerDollar = perModel > 0 ? u.pts / perModel : 0;
    const squadInfo = u.unique ? "Unique Hero" : `Max squad ${u.maxSquadSize}`;

    const rangedBlock = u.ranged?.length
      ? u.ranged.map((w) => renderDossierWeaponHTML(w, "BS")).join("")
      : `<div class="rm-none-note font-mono-num">None — Melee Only</div>`;
    const meleeBlock = u.melee?.length
      ? u.melee.map((w) => renderDossierWeaponHTML(w, "WS")).join("")
      : `<div class="rm-none-note font-mono-num">None</div>`;

    modalEl.style.setProperty("--unit-accent", u.accent || "#D4A843");
    modalEl.innerHTML = `
      <div class="rm-topbar">
        <div class="rm-nav-group">
          <button type="button" class="rm-nav-btn font-display" data-rm-jump="${escHtml(prevUnit.id)}" title="${escHtml(prevUnit.name)}">&larr; PREV</button>
          <span class="rm-pos font-mono-num">${idx + 1} / ${navList.length}</span>
          <button type="button" class="rm-nav-btn font-display" data-rm-jump="${escHtml(nextUnit.id)}" title="${escHtml(nextUnit.name)}">NEXT &rarr;</button>
        </div>
        <button type="button" id="rm-close" class="icon-btn font-display" aria-label="Close unit details">CLOSE ✕</button>
      </div>

      <div class="rm-layout">
        <div class="rm-art-col">
          <div class="rm-main-art">${mainSvg}</div>
          <div class="rm-quote font-mono-num">${poseLabel} (${rState.side}): &ldquo;${escHtml(extractBubble(mainSvg))}&rdquo;</div>
          <div class="rm-art-controls">
            <div class="rm-pose-tabs" role="tablist" aria-label="Doodle pose">
              <button type="button" class="rm-pose-tab font-display ${rState.pose === "idle" ? "active" : ""}" data-rm-pose="idle" role="tab" aria-selected="${rState.pose === "idle"}">IDLE</button>
              <button type="button" class="rm-pose-tab font-display ${rState.pose === "victory" ? "active" : ""}" data-rm-pose="victory" role="tab" aria-selected="${rState.pose === "victory"}">VICTORY</button>
              <button type="button" class="rm-pose-tab font-display ${rState.pose === "ko" ? "active" : ""}" data-rm-pose="ko" role="tab" aria-selected="${rState.pose === "ko"}">KO</button>
            </div>
            <button type="button" class="rm-flip-btn font-display" data-rm-flip="1" aria-label="Flip facing side">⇄ SIDE ${rState.side === "A" ? "B" : "A"}</button>
          </div>
          <div class="rm-thumbs">
            ${poseThumb("idle", "IDLE")}
            ${poseThumb("victory", "WIN")}
            ${poseThumb("ko", "KO")}
          </div>
        </div>

        <div class="rm-info-col">
          <div class="rm-title-block">
            <div class="rm-eyebrow font-mono-num">
              <span>${escHtml(u.faction)}</span>
              ${isBoss ? `<span class="roster-boss-chip font-display">👑 COLOSSAL BOSS</span>` : `<span class="rm-tier-tag">${escHtml(u.tier.toUpperCase())}</span>`}
            </div>
            <h2 id="rm-title" class="rm-title font-display">${escHtml(u.name)}</h2>
            ${u.epicTitle ? `<p class="rm-flavor">${escHtml(u.epicTitle)}</p>` : ""}
            <div class="rm-dims font-mono-num">${hStr}&quot; tall &middot; ${u.baseMm}mm base &middot; ${squadInfo}</div>
          </div>

          <div class="rm-statgrid font-mono-num" aria-label="Unit profile">
            <div class="rm-stat"><span class="rm-stat-lbl">PTS</span><strong>${fmtNum(u.pts)}</strong></div>
            <div class="rm-stat"><span class="rm-stat-lbl">T</span><strong>${u.t}</strong></div>
            <div class="rm-stat"><span class="rm-stat-lbl">SV</span><strong>${u.sv}+</strong></div>
            <div class="rm-stat"><span class="rm-stat-lbl">INV</span><strong>${invVal}</strong>${invSub ? `<small>${invSub}</small>` : ""}</div>
            <div class="rm-stat"><span class="rm-stat-lbl">W</span><strong>${u.wounds}</strong></div>
            ${u.fnp > 0 ? `<div class="rm-stat"><span class="rm-stat-lbl">FNP</span><strong>${u.fnp}+++</strong></div>` : ""}
            ${dmgModVal ? `<div class="rm-stat"><span class="rm-stat-lbl">MOD</span><strong>${dmgModVal}</strong></div>` : ""}
          </div>

          <div class="rm-keywords">
            ${allBadges.map((b) => `<span class="kw-badge ${b.cls}" title="${escHtml(b.title)}">${escHtml(b.label)}</span>`).join("")}
          </div>

          <div class="rm-section">
            <div class="dossier-sec-lbl">Ranged Weapons (${u.ranged?.length || 0})</div>
            ${rangedBlock}
          </div>

          <div class="rm-section">
            <div class="dossier-sec-lbl">Melee Weapons (${u.melee?.length || 0})</div>
            ${meleeBlock}
          </div>

          <div class="rm-wallet">
            <div class="dossier-sec-lbl">Plastic Wallet Receipt (Approx. US Retail)</div>
            <div class="rm-wallet-grid font-mono-num">
              <div><span class="rm-wallet-lbl">KIT</span><strong>$${u.boxPrice} / ${u.boxSize} model${u.boxSize === 1 ? "" : "s"}</strong></div>
              <div><span class="rm-wallet-lbl">PER MODEL</span><strong>$${perModel.toFixed(2)}</strong></div>
              <div><span class="rm-wallet-lbl">PTS / $</span><strong>${ptsPerDollar.toFixed(2)}</strong></div>
              <div><span class="rm-wallet-lbl">PAINT EFFORT</span><strong>${u.paintFactor}×</strong></div>
            </div>
          </div>
        </div>
      </div>`;
  }

  function openModal(unitId, resetPose = true) {
    const u = getUnitById(unitId);
    if (!u) return;
    rState.selectedId = u.id;
    if (resetPose) rState.pose = "idle";
    renderModalContent();
    backdropEl.classList.remove("hidden");
    backdropEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("roster-modal-open");
    updateModalUrl(u.id);
    const closeBtn = $("rm-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    rState.selectedId = null;
    backdropEl.classList.add("hidden");
    backdropEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("roster-modal-open");
    updateModalUrl(null);
  }

  searchEl.addEventListener("input", () => {
    rState.query = searchEl.value;
    renderGrid();
  });
  factionEl.addEventListener("change", () => {
    rState.faction = factionEl.value;
    renderGrid();
  });
  sortEl.addEventListener("change", () => {
    rState.sort = sortEl.value;
    renderGrid();
  });
  shell.querySelectorAll(".roster-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      shell.querySelectorAll(".roster-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      rState.tier = chip.dataset.tier || "all";
      renderGrid();
    });
  });

  gridEl.addEventListener("click", (e) => {
    const card = e.target.closest(".roster-card");
    if (!card) return;
    openModal(card.dataset.unitId, true);
  });

  modalEl.addEventListener("click", (e) => {
    if (e.target.closest("#rm-close")) {
      closeModal();
      return;
    }
    const poseBtn = e.target.closest("[data-rm-pose]");
    if (poseBtn) {
      rState.pose = poseBtn.dataset.rmPose;
      renderModalContent();
      return;
    }
    if (e.target.closest("[data-rm-flip]")) {
      rState.side = rState.side === "A" ? "B" : "A";
      renderModalContent();
      return;
    }
    const jumpBtn = e.target.closest("[data-rm-jump]");
    if (jumpBtn) {
      openModal(jumpBtn.dataset.rmJump, false);
    }
  });

  backdropEl.addEventListener("click", (e) => {
    if (e.target === backdropEl) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (isAboutModalOpen()) {
      if (e.key === "Escape") closeAboutModal();
      return;
    }
    if (!rState.selectedId) return;
    if (e.key === "Escape") {
      closeModal();
      return;
    }
    const tag = (document.activeElement?.tagName || "").toUpperCase();
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const navList = rState.filtered.some((item) => item.id === rState.selectedId) ? rState.filtered : UNITS;
      const idx = navList.findIndex((item) => item.id === rState.selectedId);
      const nextIdx = e.key === "ArrowRight"
        ? (idx + 1) % navList.length
        : (idx - 1 + navList.length) % navList.length;
      openModal(navList[nextIdx].id, false);
    }
  });

  renderGrid();
  if (initialUnitId && getUnitById(initialUnitId)) {
    openModal(initialUnitId, true);
  }
}

let aboutLastFocus = null;
let aboutDelegatedBound = false;

function isAboutModalOpen() {
  const el = $("about-modal-backdrop");
  return Boolean(el && !el.classList.contains("hidden"));
}

function closeAboutModal() {
  const el = $("about-modal-backdrop");
  if (!el) return;
  el.classList.add("hidden");
  el.setAttribute("aria-hidden", "true");
  document.body.classList.remove("about-modal-open");
  if (aboutLastFocus && typeof aboutLastFocus.focus === "function") {
    aboutLastFocus.focus();
  }
  aboutLastFocus = null;
}

function openAboutModal(triggerEl = null) {
  aboutLastFocus = triggerEl || document.activeElement;
  let backdrop = $("about-modal-backdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = "about-modal-backdrop";
    backdrop.className = "about-modal-backdrop hidden";
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.innerHTML = `
      <div id="about-modal" class="about-modal" role="dialog" aria-modal="true" aria-labelledby="about-title">
        <div class="about-head">
          <div>
            <h2 id="about-title" class="about-title font-display">ABOUT DAKKLE</h2>
            <div class="about-sub font-display">DAILY DICE DUELS</div>
          </div>
          <button type="button" id="about-close" class="icon-btn font-display" aria-label="Close About and Disclaimer">CLOSE ✕</button>
        </div>
        <div class="about-body">
          <div class="about-section">
            <h3 class="font-display">WHAT IS DAKKLE?</h3>
            <p>A free, non-commercial, unofficial satirical fan toy for quick daily head-to-head tabletop matchups—inspired by the tabletop wargaming community&rsquo;s long-standing <strong>MathHammer</strong> probability tradition.</p>
          </div>
          <div class="about-section">
            <h3 class="font-display">HOW BATTLES WORK</h3>
            <p>An original Monte Carlo &ldquo;Cage Match&rdquo; simulator (1,200 trials per duel) applying <strong>11th Edition Core Rules v1.7</strong> combat math: Hit &rarr; Wound (Strength vs. Toughness) &rarr; Armor/Invuln Save &rarr; Damage &rarr; Feel No Pain, plus weapon keywords like Rapid Fire, Blast, Lethal/Sustained Hits, Devastating Wounds, Anti-X, Melta, Lance, Heavy, Hazardous and Close-Quarters. Duels fight to 0 Wounds (40-round stalemate cap). Stratagems, detachment rules, leader attachments, movement and objectives are left out for snappy duels.</p>
          </div>
          <div class="about-section about-data">
            <h3 class="font-display">DATA SOURCES</h3>
            <p>Unit stats, weapon profiles and points (Dec 9, 2026 Munitorum Field Manual): <a class="footer-link" href="${ROSTER_ATTRIBUTION?.url || "https://40kdc.alpacasoft.dev"}" target="_blank" rel="noopener noreferrer"><strong>${ROSTER_ATTRIBUTION?.label || "Powered by 40kdc-data"}</strong></a> (${ROSTER_ATTRIBUTION?.license || "CC BY 4.0"}). Only numbers and keyword names are used&mdash;no rules text. Plastic receipts use a US MSRP retail snapshot (Forge World prices estimated).</p>
          </div>
          <div class="about-section">
            <h3 class="font-display">ORIGINAL ART &amp; ENGINE</h3>
            <p>All 72 unit doodles, sound effects, and simulation logic are original&mdash;zero AI-generated art, zero scraped images, and zero copied rulebook prose.</p>
          </div>
          <div class="about-section about-legal">
            <h3 class="font-display">LEGAL &amp; TRADEMARKS</h3>
            <p>Dakkle is an independent fan parody and is <strong>not</strong> affiliated with, sponsored, or endorsed by Games Workshop Ltd. or any third-party calculator site. All referenced tabletop unit names, faction names, and trademarks (including Warhammer 40,000) remain the property of their respective owners.</p>
          </div>
        </div>
      </div>`;
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop || e.target.closest("#about-close")) {
        if (sound?.playClick) sound.playClick();
        closeAboutModal();
      }
    });
    document.body.appendChild(backdrop);
  }
  backdrop.classList.remove("hidden");
  backdrop.setAttribute("aria-hidden", "false");
  document.body.classList.add("about-modal-open");
  const closeBtn = $("about-close");
  if (closeBtn) closeBtn.focus();
}

function bindAboutModalDelegation() {
  if (aboutDelegatedBound) return;
  aboutDelegatedBound = true;
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-open-about]");
    if (!trigger) return;
    e.preventDefault();
    if (sound?.playClick) sound.playClick();
    openAboutModal(trigger);
  });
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
function init() {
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
  const completedSaved = Boolean(saved && saved.completed && Array.isArray(saved.picks) && saved.picks.length >= 5);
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
        simClient.getDailyStage(dateStr, i).then((prev) => {
          if (mySeq !== loadSeq) return;
          state.dailyStages[i] = prev.stage;
          if (state.dailyResults[i]) state.dailyResults[i].matchup = prev.stage;
        }).catch(() => {});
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
    const realTwist = decoded.twistId && Object.hasOwn(TWISTS, decoded.twistId)
      ? TWISTS[decoded.twistId]
      : null;
    const effectiveMods = { ...(realTwist?.mods || {}), ...(decoded.mods || {}) };
    const rules = {
      engagement: decoded.engagement,
      modsA: { ...defaultMods(), ...effectiveMods },
      modsB: { ...defaultMods(), ...effectiveMods },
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
      twist: realTwist
        ? { ...realTwist, engagement: decoded.engagement, mods: effectiveMods }
        : (decoded.twistId
          ? { id: decoded.twistId, label: decoded.twistId.replace(/_/g, " ").toUpperCase(), shortDesc: "Custom rule twist", desc: "Shared challenge modifier", engagement: decoded.engagement, mods: effectiveMods }
          : null),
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

  $("tab-round-math").addEventListener("click", () => { sound.playClick(); switchNerdTab("round"); });
  $("tab-battle-map").addEventListener("click", () => { sound.playClick(); state.mapSource = "arena"; switchNerdTab("map"); });
  $("tab-stats").addEventListener("click", () => { sound.playClick(); switchNerdTab("stats"); });
  $("tab-sandbox").addEventListener("click", () => { sound.playClick(); switchNerdTab("sandbox"); });

  // Single-click pick & fight + click-to-skip during clashing (>250ms grace)
  $("card-a").addEventListener("click", () => pickAndFight("A"));
  $("card-b").addEventListener("click", () => pickAndFight("B"));
  $("arena-frame").addEventListener("click", () => {
    if (state.phase === "clashing" && typeof state.clashSkipFn === "function" && performance.now() - state.clashStartMs > 250) {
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
    if (state.nerdOpen && state.nerdTab === "round" && m?.duel?.turnTimeline && state.phase !== "pick" && state.phase !== "clashing") {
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
    crest.classList.remove("is-solo", "crest-solo-ring", "crest-boss", "crest-raid-tactical", "crest-horde-stamp");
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
    stack.classList.remove("stack-squad", "stack-horde", "stack-swarm", "stack-raid-bold", "stack-horde-bold");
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

const PRIMARCH_IDS = new Set(["guilliman", "lion", "mortarion", "angron", "fulgrim", "magnus"]);
const VEHICLE_IDS = new Set([
  "leman_russ", "redemptor", "hekaton", "land_raider", "crisis",
  "baneblade", "castellan", "stompa", "wraithknight", "canis_rex",
  "monolith", "morvenn_vahl", "silent_king",
]);
const MONSTER_IDS = new Set([
  "guo", "nightbringer", "bloodthirster", "carnifex", "avatar", "swarmlord", "cawl",
]);
const MOUNTED_IDS = new Set(["thunderwolf", "squighog"]);

function getUnitTypeKeyword(u) {
  if (!u) return { label: "INFANTRY", shortLabel: "INFANTRY", cls: "kw-infantry", title: "Infantry — foot soldiers" };
  if (u.tier === "titan") return { label: "TITAN", shortLabel: "TITAN", cls: "kw-titan", title: "Titanic colossal war engine" };
  if (PRIMARCH_IDS.has(u.id)) return { label: "PRIMARCH", shortLabel: "PRIMARCH", cls: "kw-primarch", title: "Primarch — demigod commander" };
  if (VEHICLE_IDS.has(u.id)) return { label: "VEHICLE", shortLabel: "VEHICLE", cls: "kw-vehicle", title: "Vehicle — armored war machine (vulnerable to Anti-Big)" };
  if (MONSTER_IDS.has(u.id)) return { label: "MONSTER", shortLabel: "MONSTER", cls: "kw-monster", title: "Monster — towering beast/daemon (vulnerable to Anti-Big)" };
  if (MOUNTED_IDS.has(u.id)) return { label: "MOUNTED", shortLabel: "MOUNTED", cls: "kw-mounted", title: "Mounted — fast cavalry shock unit" };
  if (u.tier === "hero") return { label: "HERO", shortLabel: "HERO", cls: "kw-hero", title: "Character — elite hero" };
  return { label: "INFANTRY", shortLabel: "INFANTRY", cls: "kw-infantry", title: "Infantry — foot soldiers" };
}

function buildUnitBadges(u, engagement = "clash", twist = null, mathMode = false, maxCount = null) {
  if (!u) return [];
  const badges = [getUnitTypeKeyword(u)];
  const activeWeapons =
    engagement === "shootout"
      ? (u.ranged || [])
      : engagement === "melee"
        ? (u.melee || [])
        : [...(u.ranged || []), ...(u.melee || [])];

  const has = {
    devWounds: false,
    lethal: false,
    sustained: false,
    antiBig: false,
    torrent: false,
    blast: false,
    twinLinked: false,
    rf: false,
  };
  for (const w of activeWeapons) {
    if (w.antiBig) has.antiBig = true;
    if (w.torrent) has.torrent = true;
    if (w.blast && engagement !== "melee") has.blast = true;
    if (w.rf && engagement !== "melee") has.rf = true;
    for (const kw of w.innate || []) {
      if (kw in has) has[kw] = true;
    }
  }

  const invulnOff = Boolean(
    u.invuln && ((u.invulnRangedOnly && engagement === "melee") || (u.invulnScope === "melee" && engagement === "shootout") || twist?.mods?.noInvuln)
  );
  if (invulnOff) {
    const why =
      u.invulnRangedOnly && engagement === "melee"
        ? "Ranged-only Ion Shield is disabled in Melee Pit!"
        : u.invulnScope === "melee" && engagement === "shootout"
          ? "Melee-only invuln does nothing in a Gunline duel!"
        : "Invulnerable save disabled by Warp Twist!";
    badges.push({ shortLabel: `⚡ ${u.invuln}++ OFF`, label: `${u.invuln}++ SHIELD OFF`, cls: "kw-disabled", title: why });
  }
  if (engagement === "clash" && !(u.ranged?.length)) {
    badges.push({ shortLabel: "🪓 NO GUNS", label: "🪓 MELEE ONLY", cls: "kw-meleeonly", title: "No ranged weapons — must survive Turn 1 fire before reaching melee!" });
  }
  if (has.devWounds) badges.push({ shortLabel: "⚡ DEV", label: "⚡ DEV WOUNDS", cls: "kw-dev", title: "Devastating Wounds: Critical wounds of 6 bypass all saves" });
  if (has.lethal) badges.push({ shortLabel: "☠ LETHAL", label: "☠ LETHAL HITS", cls: "kw-lethal", title: "Lethal Hits: Critical hits of 6 auto-wound" });
  if (has.sustained) badges.push({ shortLabel: "✦ SUST", label: "✦ SUSTAINED", cls: "kw-sust", title: "Sustained Hits: Critical hits of 6 score bonus hits" });
  if (has.antiBig) badges.push({ shortLabel: "🎯 ANTI-BIG", label: "🎯 ANTI-BIG", cls: "kw-anti", title: "Anti-Monster/Vehicle: Wounds big targets easily" });
  if (has.torrent) badges.push({ shortLabel: "🔥 TORRENT", label: "🔥 TORRENT", cls: "kw-torrent", title: "Torrent: Automatically hits without rolling" });
  if (has.blast) badges.push({ shortLabel: "💥 BLAST", label: "💥 BLAST", cls: "kw-blast", title: "Blast: Extra shots against large squads" });
  if (has.twinLinked) badges.push({ shortLabel: "⚔ TWIN", label: "⚔ TWIN-LINKED", cls: "kw-twin", title: "Twin-Linked: Re-rolls failed wound rolls" });
  if (u.fnp) badges.push({ shortLabel: `✚ ${u.fnp}+++`, label: `✚ ${u.fnp}+++ FNP`, cls: "kw-fnp", title: `Feel No Pain ${u.fnp}+: Ignores unsaved wounds on ${u.fnp}+` });
  if (u.dmgMod === "halve") badges.push({ shortLabel: "🛡 ½ DMG", label: "🛡 HALVE DMG", cls: "kw-dmgmod", title: "Halves incoming damage" });
  else if (u.dmgMod === "minus1") badges.push({ shortLabel: "🛡 -1 DMG", label: "🛡 -1 DMG", cls: "kw-dmgmod", title: "Reduces incoming damage by 1" });
  if (u.invuln && !invulnOff) {
    badges.push({
      shortLabel: `🛡 ${u.invuln}++`,
      label: `🛡 ${u.invuln}++ INVULN`,
      cls: "kw-invuln",
      title: `${u.invuln}++ Invulnerable Save${u.invulnRangedOnly ? " (ranged only)" : u.invulnScope === "melee" ? " (melee only)" : ""}`,
    });
  }
  if (has.rf) badges.push({ shortLabel: "» RAPID", label: "» RAPID FIRE", cls: "kw-rf", title: "Rapid Fire: Extra shots at close range" });

  const limit = Number.isFinite(maxCount) ? maxCount : (mathMode ? 4 : 3);
  return badges.slice(0, limit);
}

function renderUnitBadges(el, unit, engagement, twist, scenario = null, sideKey = "", count = 1) {
  if (!el) return;
  const list = buildUnitBadges(unit, engagement, twist, state.mathMode);
  if (scenario?.key === "horde" && scenario.swarmSide === sideKey) {
    const waveLabel = scenario.isArmoredColumn ? "COLUMN" : `WAVE ×${fmtNum(count)}`;
    list.push({
      shortLabel: waveLabel,
      label: scenario.isArmoredColumn ? `ARMORED ${waveLabel}` : waveLabel,
      cls: "kw-wave",
      title: scenario.isArmoredColumn
        ? `Armored column of ${fmtNum(count)} heavy war machines`
        : `Horde swarm of ${fmtNum(count)} models`,
    });
  }
  el.innerHTML = list
    .map((b) => `<span class="kw-badge ${b.cls}" title="${escHtml(b.title)}">${escHtml(state.mathMode ? b.label : b.shortLabel)}</span>`)
    .join("");
}

const TWIST_VISUALS = {
  railgun_day: {
    theme: "railgun",
    icon: "⚡",
    tag: "🚫 ALL INVULNS OFF",
    vsChip: "NO INVULN",
    verb: "PICK ⚡",
    ctaCls: "cta-railgun",
    prompt: "⚡ ALL SHIELDS OFF — PICK WINNER",
    promptCls: "is-railgun",
  },
  warp_shield: {
    theme: "shield",
    icon: "🛡",
    tag: "BOTH GET 4++",
    vsChip: "+4++",
    verb: "PICK 🛡",
    ctaCls: "cta-shoot",
  },
  glass_cannon: {
    theme: "danger",
    icon: "💀",
    tag: "+1 TO ALL WOUNDS",
    vsChip: "+1 WND",
    verb: "PICK 💀",
    ctaCls: "cta-melee",
  },
  devastating_storm: {
    theme: "storm",
    icon: "💥",
    tag: "6s BYPASS SAVES",
    vsChip: "DEV 6s",
    verb: "PICK 💥",
    ctaCls: "cta-melee",
  },
  lethal_surge: {
    theme: "venom",
    icon: "☠",
    tag: "6s AUTO-WOUND",
    vsChip: "LETHAL",
    verb: "PICK ☠",
    ctaCls: "",
  },
  fishing_sixes: {
    theme: "surge",
    icon: "✦",
    tag: "6s BONUS HITS",
    vsChip: "SUST 6s",
    verb: "PICK ✦",
    ctaCls: "cta-shoot",
  },
  rf_ambush: {
    theme: "amber",
    icon: "»",
    tag: "RAPID FIRE T1",
    vsChip: "RF T1",
    verb: "PICK »",
    ctaCls: "",
  },
  take_aim_orders: {
    theme: "shootout",
    icon: "🎯",
    tag: "GUNS · +1 HIT",
    vsChip: '24" +1',
    verb: "PICK 🎯",
    ctaCls: "cta-shoot",
    prompt: "🎯 TAKE AIM — PICK YOUR SHOOTER",
    promptCls: "is-shootout",
  },
  fog_of_war: {
    theme: "fog",
    icon: "🌫",
    tag: "-1 HIT + COVER",
    vsChip: "FOG",
    verb: "PICK 🌫",
    ctaCls: "",
  },
  fortified_cover: {
    theme: "fog",
    icon: "🧱",
    tag: "+1 COVER SAVE",
    vsChip: "COVER",
    verb: "PICK ⚔",
    ctaCls: "",
  },
};

function getTwistVisual(twist) {
  const hasRuleTwist = Boolean(twist && Object.keys(twist.mods || {}).length > 0);
  if (!hasRuleTwist) return null;
  return TWIST_VISUALS[twist.id] || {
    theme: "storm",
    icon: "🔥",
    tag: String(twist.shortDesc || "WARP TWIST").toUpperCase(),
    vsChip: "TWIST",
    verb: "PICK ⚡",
    ctaCls: "cta-railgun",
  };
}

function getCardImpactAlert(unit, engagementId = "clash", twist = null) {
  if (!unit) return null;
  if (twist?.mods?.noInvuln && unit.invuln > 0) {
    return {
      text: `🚫 ${unit.invuln}++ SHATTERED!`,
      cls: "is-shatter",
      title: "Invulnerable save disabled by Warp Twist!",
    };
  }
  if (engagementId === "shootout" && unit.invuln > 0 && unit.invulnScope === "melee") {
    return {
      text: `🚫 ${unit.invuln}++ MELEE ONLY`,
      cls: "is-warn",
      title: "Melee-only invuln is off in a Gunline duel!",
    };
  }
  if (engagementId === "melee" && unit.invuln > 0 && unit.invulnRangedOnly) {
    return {
      text: `🚫 ${unit.invuln}++ SHIELD OFF`,
      cls: "is-warn",
      title: "Ranged-only shield disabled in Melee Pit!",
    };
  }
  if (engagementId === "shootout" && !(unit.ranged?.length)) {
    return {
      text: "🚫 NO GUNS!",
      cls: "is-warn",
      title: "Zero ranged weapons in a Shootout!",
    };
  }
  if (engagementId === "clash" && !(unit.ranged?.length)) {
    return {
      text: "🚫 T1 NO GUNS",
      cls: "is-warn",
      title: "No ranged weapons — must survive Turn 1 fire!",
    };
  }
  if (twist?.mods?.grantInvuln > 0 && (!unit.invuln || twist.mods.grantInvuln < unit.invuln)) {
    return {
      text: `🛡 +${twist.mods.grantInvuln}++ GAINED`,
      cls: "is-buff",
      title: `Warp Twist grants a ${twist.mods.grantInvuln}++ invulnerable save!`,
    };
  }
  return null;
}

function renderCardImpact(el, unit, engagementId, twist) {
  if (!el) return;
  const alert = getCardImpactAlert(unit, engagementId, twist);
  if (!alert) {
    el.className = "card-impact-strip hidden font-display";
    el.textContent = "";
    el.removeAttribute("title");
    return;
  }
  el.className = `card-impact-strip font-display ${alert.cls}`;
  el.textContent = alert.text;
  el.title = alert.title;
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
  $("btn-mute")?.setAttribute("aria-pressed", String(muted));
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
    const pickedSide = sp === "A" ? state.challengeMatch?.sideA : sp === "B" ? state.challengeMatch?.sideB : null;
    const pickedLabel = pickedSide?.unit
      ? `${fmtNum(pickedSide.count)}× ${pickedSide.count === 1 ? pickedSide.unit.shortName : (pickedSide.unit.plural || pickedSide.unit.shortName)}`
      : "";
    const spText = state.phase === "reveal" && pickedLabel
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
      twistPill.textContent = engagementId === "shootout" ? "🎯 GUNS" : engagementId === "melee" ? "🪓 MELEE" : "⚔️ FULL";
      twistPill.title = eng.summary || "";
      twistPill.className = "encounter-pill is-base-mode font-display";
    }
    descEl.textContent = state.mathMode ? (twist.desc || "") : "";
    descEl.title = twist.desc || "";
    if (tagEl) {
      tagEl.textContent = twVis.tag;
      tagEl.title = twist.desc || "";
    }
  } else {
    if (banner) banner.className = `encounter-banner is-marquee is-eng-${engagementId}`;
    const engLabel = twist && (twist.id === "shootout_24" || twist.id === "melee_pit") ? twist.label : eng.label;
    pill.textContent = `${eng.icon} ${engLabel}`;
    pill.className = "encounter-pill font-display is-marquee-head";
    pill.title = eng.summary || "";
    if (twistPill) twistPill.className = "encounter-pill is-base-mode hidden font-display";
    const fullSum = eng.summary || "";
    descEl.textContent = state.mathMode ? fullSum : (eng.shortSummary || fullSum);
    descEl.title = fullSum;
    if (tagEl) {
      tagEl.textContent = engagementId === "shootout" ? "GUNS ONLY" : engagementId === "melee" ? "NO GUNS · BRAWL" : "T1 🎯 → T2+ ⚔️";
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
  const ctaVerb = twVis?.verb || (engagementId === "shootout" ? "PICK 🎯" : engagementId === "melee" ? "PICK 🪓" : "PICK ⚔");
  const ctaModCls = twVis?.ctaCls || (engagementId === "shootout" ? "cta-shoot" : engagementId === "melee" ? "cta-melee" : "");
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
    $("winprob-summary").textContent = `⏱ RD ${duel.maxTurns || 40} · ${Math.max(pA, pB)}% vs ${Math.min(pA, pB)}%`;
  } else {
    $("winprob-summary").textContent = `💀 AVG ${duel.avgTurns.toFixed(1)} RDS · ~${fmtNum(avgSurv)} ${avgSurv === 1 ? winUnit.shortName : winUnit.plural} LEFT`;
  }

  if (state.mode === "daily") {
    $("pts-badge").textContent = res.correct ? "✓ +1" : "✕ MISS";
  } else if (state.mode === "endless") {
    $("pts-badge").textContent = res.correct ? "✓ +1" : "✕ RESET";
  } else {
    $("pts-badge").textContent = res.correct ? "YOU WON!" : "MATH WON";
  }

  // M2 "Why They Won" 1-line insight (shown in body.math-mode)
  const whyEl = $("why-verdict");
  const headline = duel.insights?.headline || "";
  whyEl.textContent = headline ? `💡 ${headline}` : "";
  whyEl.title = headline;

  // Concise 1-line plastic verdict (shown in body.math-mode)
  const econ = computeDuelEconomy(sideA, sideB, duel.winner, state.paintPace);
  const diffTxt = econ.usdDiff < 5
    ? "Virtually tied"
    : (econ.winnerUsd < econ.loserUsd
        ? `Winner saves ${fmtUSD(econ.usdDiff)}`
        : `Winner +${fmtUSD(econ.usdDiff)} extra`);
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
    if (state.floorIdx >= 4) nextLabel.textContent = "VIEW SCORECARD";
    else if (state.floorIdx === 3) nextLabel.textContent = "BOSS FIGHT";
    else nextLabel.textContent = `NEXT · FLOOR ${state.floorIdx + 2}`;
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

function drawClashPhasePill(ctx, w, h, pillY, label, accentColor, alpha) {
  if (!label || alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.font = "800 11px 'Oswald', 'Impact', 'Arial Narrow', sans-serif";
  const padX = 11;
  const tw = ctx.measureText(label).width;
  const bw = tw + padX * 2;
  const bh = 22;
  const bx = (w - bw) * 0.5;
  const by = clamp(pillY - bh * 0.5, 6, Math.max(6, h - bh - 6));

  ctx.fillStyle = "rgba(12, 14, 18, 0.92)";
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx + 5, by);
  ctx.lineTo(bx + bw - 5, by);
  ctx.lineTo(bx + bw, by + 5);
  ctx.lineTo(bx + bw, by + bh - 5);
  ctx.lineTo(bx + bw - 5, by + bh);
  ctx.lineTo(bx + 5, by + bh);
  ctx.lineTo(bx, by + bh - 5);
  ctx.lineTo(bx, by + 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, w * 0.5, by + bh * 0.5 + 0.5);
  ctx.restore();
}

function drawProjectile(ctx, p, u) {
  if (p.phase === "melee") {
    drawMeleeAttack(
      ctx,
      p.kind,
      p.x0,
      p.y0,
      p.x1,
      p.y1,
      u,
      p.dir,
      p.rot,
      p.color || "#e8c266",
      p.scale || 1,
      Boolean(p.isTitan)
    );
    return;
  }
  if (p.kind === "torrent") {
    drawTorrentCone(ctx, p.x0, p.y0, p.x1, p.y1, u, p.color || "#ff7b2c", p.scale || 1.0);
    return;
  }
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

function buildCalloutPools(m) {
  const eng = m.rules?.engagement || "clash";
  const allowRanged = eng !== "melee";
  const ranged = new Set(["ZAP!", "DAKKA!", "KABOOM!", "POW!"]);
  const melee = new Set(["CLANG!", "CHOP!", "SLASH!", "SMASH!", "BONK!", "CRUNCH!"]);
  const aw = m.duel?.activeWeapons || {};
  const rList = [
    ...(allowRanged && Array.isArray(aw.aRanged) ? aw.aRanged : []),
    ...(allowRanged && Array.isArray(aw.bRanged) ? aw.bRanged : []),
  ].filter(Boolean);
  const mList = [aw.aMelee, aw.bMelee].filter(Boolean);
  const sA = m.duel?.insights?.statsA || {};
  const sB = m.duel?.insights?.statsB || {};
  const hasLethal = (sA.lethalWounds || 0) + (sB.lethalWounds || 0) > 0.2;
  const hasSust = (sA.sustainedHits || 0) + (sB.sustainedHits || 0) > 0.2;
  const hasDev = (sA.devWounds || 0) + (sB.devWounds || 0) > 0.2;
  const hasFnp = m.sideA.unit.fnp > 0 || m.sideB.unit.fnp > 0 || (sA.fnpSoaked || 0) + (sB.fnpSoaked || 0) > 0.2;
  const hasInv = ((m.sideA.unit.invuln > 0 || m.sideB.unit.invuln > 0) && !m.rules?.modsA?.noInvuln) || (sA.invulnSoaked || 0) + (sB.invulnSoaked || 0) > 0.2;

  if (rList.some((e) => e.lethal) || hasLethal) ranged.add("LETHAL!");
  if (rList.some((e) => e.sustained) || hasSust) ranged.add("SUSTAINED!");
  if (rList.some((e) => e.devWounds) || hasDev) ranged.add("DEV WOUNDS!");
  if (allowRanged && (rList.some((e) => e.weapon?.blast) || (sA.blastAttacks || 0) + (sB.blastAttacks || 0) > 0.2)) ranged.add("BLAST!");
  if (allowRanged && rList.some((e) => e.weapon?.torrent)) ranged.add("AUTO-HIT!");
  if (hasFnp) ranged.add("FNP!");
  if (hasInv) ranged.add("SAVED!");

  if (mList.some((e) => e.lethal) || hasLethal) melee.add("LETHAL!");
  if (mList.some((e) => e.sustained) || hasSust) melee.add("SUSTAINED!");
  if (mList.some((e) => e.devWounds) || hasDev) melee.add("DEV WOUNDS!");
  if (hasFnp) melee.add("FNP!");
  if (hasInv) melee.add("SAVED!");

  return { ranged: [...ranged], melee: [...melee] };
}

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
      const compactPicks = state.dailyResults.slice(0, 5).map((item, idx) =>
        item ? serializeCompactPick(idx, item.matchup || m, item.result) : null
      );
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
  const burstsA = clamp(Math.round(4 + Math.log10(Math.max(1, sideA.count)) * 2 + (sideA.unit.isBig ? 2 : 0) + (stage.isBoss ? 1 : 0)), 4, 9);
  const burstsB = clamp(Math.round(4 + Math.log10(Math.max(1, sideB.count)) * 2 + (sideB.unit.isBig ? 2 : 0) + (stage.isBoss ? 1 : 0)), 4, 9);

  const countProjA = clamp(Math.round(12 + Math.log10(Math.max(5, sideA.count)) * 8), 12, 26);
  const countProjB = clamp(Math.round(12 + Math.log10(Math.max(5, sideB.count)) * 8), 12, 26);

  state.particles = [];
  state.impacts = [];
  state.chargeLines = [];
  state.floatingTexts = [];

  const pushRanged = (dir, rp, srcX, srcY, dstX, dstY, srcH, dstW, dstH, startMs, durMs, forceKind = null) => {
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
      pushRanged(1, rpA, aOutX, aMidY, bMidX, bMidY, aRect.height, bRect.width, bRect.height, t0 + Math.random() * 760, 150 + Math.random() * 90);
    }
    for (let i = 0; i < countProjB; i++) {
      pushRanged(-1, rpB, bOutX, bMidY, aMidX, aMidY, bRect.height, aRect.width, aRect.height, t0 + 40 + Math.random() * 720, 150 + Math.random() * 90);
    }
    state.clashTimers.push(setTimeout(() => {
      if (state.phase !== "clashing") return;
      $("card-a").classList.add("atk-recoil-a");
      sound.playVolley(rpA.rangedKind || "bolt", burstsA);
    }, 60));
    state.clashTimers.push(setTimeout(() => {
      if (state.phase !== "clashing") return;
      $("card-b").classList.add("atk-recoil-b");
      sound.playVolley(rpB.rangedKind || "bolt", burstsB);
    }, 260));
  } else if (eng === "melee") {
    const mCountA = clamp(Math.round(countProjA * 0.68), 8, 16);
    const mCountB = clamp(Math.round(countProjB * 0.68), 8, 16);
    for (let i = 0; i < mCountA; i++) {
      pushMelee(1, mpA, aOutX, aMidY, bMidX, bMidY, aRect.height, bRect.width, bRect.height, t0 + Math.random() * 760, 190 + Math.random() * 90);
    }
    for (let i = 0; i < mCountB; i++) {
      pushMelee(-1, mpB, bOutX, bMidY, aMidX, aMidY, bRect.height, aRect.width, aRect.height, t0 + 40 + Math.random() * 720, 190 + Math.random() * 90);
    }
    state.clashTimers.push(setTimeout(() => {
      if (state.phase !== "clashing") return;
      $("card-a").classList.add("atk-lunge-a");
    }, 60));
    state.clashTimers.push(setTimeout(() => {
      if (state.phase !== "clashing") return;
      sound.playCounterSwipe();
    }, 110));
    state.clashTimers.push(setTimeout(() => {
      if (state.phase !== "clashing") return;
      $("card-b").classList.add("atk-lunge-b");
    }, 250));
    state.clashTimers.push(setTimeout(() => {
      if (state.phase !== "clashing") return;
      sound.playCounterSwipe();
    }, 440));
  } else {
    // Full Battle ("clash"): Beat 1 (0–410ms) T1 Ranged, Beat 2 (430–840ms) T2+ Melee (+ Close-Quarters guns)
    const rCountA = Math.max(6, Math.round(countProjA * 0.55));
    const rCountB = Math.max(6, Math.round(countProjB * 0.55));
    const mCountA = Math.max(7, Math.round(countProjA * 0.52));
    const mCountB = Math.max(7, Math.round(countProjB * 0.52));

    if (rpA.hasRanged) {
      for (let i = 0; i < rCountA; i++) {
        pushRanged(1, rpA, aOutX, aMidY, bMidX, bMidY, aRect.height, bRect.width, bRect.height, t0 + Math.random() * 260, 140 + Math.random() * 70);
      }
      state.clashTimers.push(setTimeout(() => {
        if (state.phase !== "clashing") return;
        $("card-a").classList.add("atk-recoil-a");
        sound.playVolley(rpA.rangedKind || "bolt", Math.max(3, Math.round(burstsA * 0.7)));
      }, 45));
    } else {
      pushChargeLines(1, aOutX, aMidY, aRect.height);
    }

    if (rpB.hasRanged) {
      for (let i = 0; i < rCountB; i++) {
        pushRanged(-1, rpB, bOutX, bMidY, aMidX, aMidY, bRect.height, aRect.width, aRect.height, t0 + 30 + Math.random() * 230, 140 + Math.random() * 70);
      }
      state.clashTimers.push(setTimeout(() => {
        if (state.phase !== "clashing") return;
        $("card-b").classList.add("atk-recoil-b");
        sound.playVolley(rpB.rangedKind || "bolt", Math.max(3, Math.round(burstsB * 0.7)));
      }, 150));
    } else {
      pushChargeLines(-1, bOutX, bMidY, bRect.height);
    }

    for (let i = 0; i < mCountA; i++) {
      if (rpA.hasCloseQuarters && i % 4 === 0) {
        pushRanged(1, rpA, aOutX, aMidY, bMidX, bMidY, aRect.height, bRect.width, bRect.height, t0 + 430 + Math.random() * 250, 150 + Math.random() * 70, rpA.cqKind);
      } else {
        pushMelee(1, mpA, aOutX, aMidY, bMidX, bMidY, aRect.height, bRect.width, bRect.height, t0 + 430 + Math.random() * 250, 170 + Math.random() * 80);
      }
    }
    for (let i = 0; i < mCountB; i++) {
      if (rpB.hasCloseQuarters && i % 4 === 0) {
        pushRanged(-1, rpB, bOutX, bMidY, aMidX, aMidY, bRect.height, aRect.width, aRect.height, t0 + 450 + Math.random() * 230, 150 + Math.random() * 70, rpB.cqKind);
      } else {
        pushMelee(-1, mpB, bOutX, bMidY, aMidX, aMidY, bRect.height, aRect.width, aRect.height, t0 + 450 + Math.random() * 230, 170 + Math.random() * 80);
      }
    }

    state.clashTimers.push(setTimeout(() => {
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
    }, 430));
  }

  state.clashTimers.push(setTimeout(() => {
    if (state.phase !== "clashing") return;
    $("card-a").classList.remove("atk-recoil-a", "atk-lunge-a");
    $("card-b").classList.remove("atk-recoil-b", "atk-lunge-b");
    $("card-a").classList.add("hit-shake");
    $("card-b").classList.add("hit-shake");
  }, 660));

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

          const conflicts = (cx, cy) => active.some((ft) => {
            const fu = clamp((now - ft.start) / ft.dur, 0, 1);
            const curY = ft.y - fu * 28;
            const reqDx = Math.max(54, (ft.text.length + word.length) * 3.4 + 4);
            return Math.abs(cx - ft.x) < reqDx && Math.abs(cy - curY) < MIN_DY;
          });

          const offsets = [
            [0, 0], [0, -22], [0, 22], [-34, -18], [34, -18],
            [-34, 18], [34, 18], [0, -44], [0, 44],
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
              color: word === "SAVED!" || word === "FNP!" ? "#D4A843" : word === "LETHAL!" || word === "SUSTAINED!" ? "#58C472" : "#ff6b63",
              start: now,
              dur: 520,
            });
          }
        }
        const isBlastHit = p.phase === "ranged" && (p.isBlast || p.kind === "cannon" || p.kind === "titan_beam");
        const impX = p.phase === "melee" && p.kind !== "axe" && p.kind !== "shovel" ? p.x0 + (p.x1 - p.x0) * 0.72 : p.x1;
        const impY = p.phase === "melee" && p.kind !== "axe" && p.kind !== "shovel" ? p.y0 + (p.y1 - p.y0) * 0.72 : p.y1;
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
      let label = "";
      let accent = "#48c9e8";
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
function getScorecardSummary() {
  const results = state.dailyResults.slice(0, 5).filter(Boolean);
  const cleared = results.filter((r) => r.result.correct).length;
  const total = cleared;
  const rank = getRankForScore(cleared, 5);
  const emojis = results.map((r, i) => (i === 4 && r.result.correct ? "👑" : r.result.emoji)).join("");
  const totalUsd = results.reduce((s, item) => {
    const econ = item.matchup?.duel?.economy;
    return s + (econ ? econ.a.usd + econ.b.usd : 0);
  }, 0);
  const bossItem = results[4];
  const bossUnit = getUnitById(state.dungeonMeta.bossId || "warlord");
  const bossCleared = Boolean(bossItem?.result?.correct);
  const bossMatch = bossItem?.matchup;
  const bossSide = bossMatch?.sideA?.unit?.id === bossUnit?.id
    ? "A"
    : bossMatch?.sideB?.unit?.id === bossUnit?.id
      ? "B"
      : null;
  const bossWon = bossSide && bossMatch?.duel?.winner
    ? bossMatch.duel.winner === bossSide
    : !bossCleared;
  return { results, total, cleared, rank, emojis, totalUsd, bossUnit, bossCleared, bossWon };
}

function renderScorecard() {
  const { results, cleared, rank, emojis, totalUsd, bossUnit, bossCleared, bossWon } = getScorecardSummary();
  const meta = state.dungeonMeta;

  const scHeader = $("sc-header");
  scHeader.textContent = `${state.isArchive ? "ARCHIVE " : ""}DAILY DUNGEON #${meta.dayNumber} COMPLETE · `;
  const scDate = document.createElement("span");
  scDate.className = "sc-date";
  scDate.textContent = meta.dateStr;
  scHeader.appendChild(scDate);
  $("sc-total").textContent = `${cleared} / 5`;
  $("sc-floors").textContent = cleared === 5
    ? "PERFECT DUNGEON CLEAR!"
    : `${cleared} ${cleared === 1 ? "FLOOR" : "FLOORS"} CLEARED`;
  $("sc-rank").textContent = rank.title;
  $("sc-rank-quip").textContent = `"${rank.quip}"`;
  $("sc-emojis").textContent = emojis;

  const bossBox = $("sc-boss-showcase");
  if (bossBox && bossUnit) {
    const mood = bossWon ? "victory" : "ko";
    const bossLabel = bossWon && bossCleared
      ? "👑 BOSS VICTORY"
      : bossCleared
        ? "👑 BOSS SLAIN"
        : bossWon
          ? "☠ BOSS SURVIVED"
          : "☠ BOSS FALLEN";
    const renderBoss = () => {
      bossBox.innerHTML = `
      <div class="sc-boss-doodle ${bossCleared ? "is-ko" : "is-victory"}">${renderDoodleSVG(bossUnit.id, "B", mood)}</div>
      <div class="sc-boss-meta">
        <span class="sc-boss-pill font-display ${bossCleared ? "is-win" : "is-loss"}">${bossLabel}</span>
        <strong class="font-display">${bossUnit.shortName.toUpperCase()}</strong>
      </div>`;
    };
    renderBoss();
    if (!isDoodleLoaded(bossUnit.id)) {
      ensureDoodlesLoaded([bossUnit.id]).then(renderBoss).catch(() => {});
    }
  }

  const plasticEl = $("sc-plastic-bar");
  if (plasticEl) {
    plasticEl.textContent = `💸 TOTAL PLASTIC WITNESSED: ${fmtUSD(totalUsd)}`;
  }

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
        <span class="font-mono-num" style="color:${item.result.correct ? "var(--auspex)" : "var(--crimson-bright)"}; font-weight:700;">${item.result.correct ? "WIN" : "MISS"}</span>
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
  const { cleared, rank, emojis } = getScorecardSummary();
  const text = [
    `Dakkle — Daily #${state.dungeonMeta.dayNumber}`,
    `${emojis}  ${cleared}/5 Cleared`,
    `Rank: ${rank.title}`,
    `${window.location.origin}${window.location.pathname}`,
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
    await ensureDoodlesLoaded([bossUnit.id]);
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
  inlineBattleMap?.pause(); // Stop background animation & audio under drawer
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
  if (tab === "map") inlineBattleMap?.pause();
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
  if (Array.isArray(w.keywordLabels) && w.keywordLabels.length) return [...w.keywordLabels];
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
  const meleeOnlyInv = u.invulnScope === "melee";
  const invActive = u.invuln > 0 && !(u.invulnRangedOnly && engagement === "melee") && !(meleeOnlyInv && engagement === "shootout");
  const invTag = u.invuln > 0
    ? `${u.invuln}++${u.invulnRangedOnly ? (invActive ? " (Ranged)" : " (Off in melee)") : meleeOnlyInv ? (invActive ? " (Melee)" : " (Off at range)") : ""}`
    : "";
  const dmgTag = u.dmgMod === "halve" ? "½D" : u.dmgMod === "minus1" ? "-1D" : "";

  const rangedHTML = u.ranged.length > 0 && engagement !== "melee"
    ? `<div class="dossier-weapon-group">
         <div class="dossier-sec-lbl">Ranged Weapons (${u.ranged.length})</div>
         ${u.ranged.map((w) => renderDossierWeaponHTML(w, "BS")).join("")}
       </div>`
    : "";
  const meleeHTML = u.melee.length > 0 && engagement !== "shootout"
    ? `<div class="dossier-weapon-group">
         <div class="dossier-sec-lbl">Melee Weapons (${u.melee.length})</div>
         ${u.melee.map((w) => renderDossierWeaponHTML(w, "WS")).join("")}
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

function renderActiveWeaponsHTML(sideA, sideB, duel) {
  const aw = duel.activeWeapons;
  if (!aw) return "";
  const rowFor = (phase, ev) => {
    if (!ev?.weapon) return "";
    const spw = Number.isFinite(ev.shotsPerWound) && ev.shotsPerWound < 999 ? `${ev.shotsPerWound.toFixed(1)}` : "∞";
    const tags = [];
    if (ev.lethal) tags.push("Lethal");
    if (ev.sustained) tags.push("Sust");
    if (ev.devWounds) tags.push("Dev");
    if (ev.twinLinked) tags.push("TL");
    if (ev.invBlocked) tags.push("NoInv");
    return `
      <div class="aw-row font-mono-num">
        <span class="aw-phase">${phase}</span>
        <span class="aw-name">${ev.weapon.name}</span>
        <span class="aw-stat">${ev.evDmgPerAttack.toFixed(2)} D/atk</span>
        <span class="aw-stat">${spw} sh/W</span>
        ${tags.length ? `<span class="aw-tags">${tags.join("·")}</span>` : ""}
      </div>`;
  };
  const col = (title, isB, rangedArr, meleeObj) => {
    const rList = Array.isArray(rangedArr) ? rangedArr : [];
    const items = [
      ...rList.map((e) => rowFor("RNG", e)),
      meleeObj ? rowFor("MEL", meleeObj) : "",
    ].filter(Boolean);
    if (!items.length) return "";
    return `
      <div class="aw-col ${isB ? "is-b" : ""}">
        <div class="aw-col-title">${title}</div>
        ${items.join("")}
      </div>`;
  };
  return `
    <div class="nerd-card">
      <h3>Active Weapon Efficiency Breakdown</h3>
      <div class="aw-grid">
        ${col(sideA.unit.shortName, false, aw.aRanged, aw.aMelee)}
        ${col(sideB.unit.shortName, true, aw.bRanged, aw.bMelee)}
      </div>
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

  if (!m) {
    container.innerHTML = `<div class="nerd-card"><h3>Cogitator Initializing</h3><p style="font-size:0.8rem; color:var(--muted); margin:0;">Waiting for matchup calculation…</p></div>`;
    return;
  }

  if (state.phase === "pick" || state.phase === "clashing") {
    const eng = m.rules.engagement || "clash";
    container.innerHTML = `
      <div class="nerd-card">
        <h3>Contender Dossier — 11th-Ed Profiles</h3>
        <div class="dossier-grid">
          ${renderDossierSideHTML(m.sideA, "A", eng)}
          ${renderDossierSideHTML(m.sideB, "B", eng)}
        </div>
        <div style="font-size:0.68rem; color:var(--muted);">Rules: <strong>Cage Match (Fight to the Death)</strong> — 11th Ed Core Rules v1.7 combat, up to ${m.duel.maxTurns || 40} rounds until one army hits 0 wounds.</div>
        ${m.twist ? `<div style="font-size:0.7rem; color:var(--brass-bright); font-weight:600;">Active Twist: ${escHtml(m.twist.label)} — ${escHtml(m.twist.desc)}</div>` : ""}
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
  const rawDelta = Number(duel.insights?.firstTurnDelta);
  const delta = Number.isFinite(rawDelta) ? rawDelta : 0;
  const deltaPct = Math.round(Math.abs(delta) * 100);
  const deltaPill = deltaPct >= 14
    ? `<span class="delta-warn-pill font-mono-num">⚠️ First-turn swing: ${delta > 0 ? "+" : "-"}${deltaPct}%</span>`
    : "";

  container.innerHTML = `
    <div class="insight-card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <span class="font-display" style="font-size:0.82rem; color:var(--brass); letter-spacing:0.06em;">💡 WHY THEY WON</span>
        ${deltaPill}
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

    ${renderActiveWeaponsHTML(sideA, sideB, duel)}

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
          <tr><td>Lethal / Dev Wounds</td><td class="num">${(sA.lethalWounds || 0).toFixed(1)} / ${(sA.devWounds || 0).toFixed(1)}</td><td class="num">${(sB.lethalWounds || 0).toFixed(1)} / ${(sB.devWounds || 0).toFixed(1)}</td></tr>
          <tr><td>Sustained Hits</td><td class="num">${(sA.sustainedHits || 0).toFixed(1)}</td><td class="num">${(sB.sustainedHits || 0).toFixed(1)}</td></tr>
          <tr><td>Blast Attacks</td><td class="num">${(sA.blastAttacks || 0).toFixed(1)}</td><td class="num">${(sB.blastAttacks || 0).toFixed(1)}</td></tr>
          <tr><td>Invulns Bypassed</td><td class="num">${(sA.invulnsBypassed || 0).toFixed(1)}</td><td class="num">${(sB.invulnsBypassed || 0).toFixed(1)}</td></tr>
          <tr><td>Overkill Wasted</td><td class="num">${(sA.overkillWasted || 0).toFixed(1)} W</td><td class="num">${(sB.overkillWasted || 0).toFixed(1)} W</td></tr>
          <tr><td>Boxes / Retail USD</td><td class="num">${fmtNum(econ.a.boxes)} (${fmtUSD(econ.a.usd)})</td><td class="num">${fmtNum(econ.b.boxes)} (${fmtUSD(econ.b.usd)})</td></tr>
          <tr><td>USD per 100 Pts</td><td class="num">${fmtUSD(econ.a.usdPer100Pts || 0)}</td><td class="num">${fmtUSD(econ.b.usdPer100Pts || 0)}</td></tr>
          <tr><td>Painting Time</td><td class="num">${fmtHours(econ.a.paintHours)}</td><td class="num">${fmtHours(econ.b.paintHours)}</td></tr>
          <tr><td>Nuln Oil Pots</td><td class="num">${fmtNum(econ.a.nulnPots)}</td><td class="num">${fmtNum(econ.b.nulnPots)}</td></tr>
          <tr><td>Dice / Turn</td><td class="num">${fmtNum(econ.a.dicePerTurn)} D6</td><td class="num">${fmtNum(econ.b.dicePerTurn)} D6</td></tr>
          <tr><td>5-Gal Buckets / Lbs</td><td class="num">${(econ.a.buckets || 0).toFixed(2)} / ${(econ.a.diceLbs || 0).toFixed(2)} lb</td><td class="num">${(econ.b.buckets || 0).toFixed(2)} / ${(econ.b.diceLbs || 0).toFixed(2)} lb</td></tr>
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
  const isSandbox = state.mapSource === "sandbox" && Boolean(state.lab.lastDuel);

  // Prevent pre-pick Battle Map spoiler outside Sandbox!
  if (!isSandbox && (state.phase === "pick" || state.phase === "clashing")) {
    destroyDrawerBattleMap();
    panel.innerHTML = `
      <div class="sealed-card">
        <div class="wax-seal" aria-hidden="true">🗺</div>
        <div class="font-display" style="font-size:1.2rem; color:var(--brass);">BATTLE MAP SEALED</div>
        <p style="margin:0; font-size:0.82rem; color:var(--muted); max-width:340px;">
          Pick your winner first to unlock the pre-baked top-down Mini-RTS replay (with real <code>baseMm</code> scale &amp; squad clustering)! Or test any matchup in <strong>Sandbox</strong>.
        </p>
      </div>`;
    return;
  }

  const target = isSandbox
    ? {
        sideA: { unit: getUnitById(state.lab.unitAId), count: state.lab.countA },
        sideB: { unit: getUnitById(state.lab.unitBId), count: state.lab.countB },
        rules: { engagement: state.lab.engagement, modsA: state.lab.mods, modsB: state.lab.mods },
        twist: null,
        duel: state.lab.lastDuel,
      }
    : currentMatch();

  if (!target?.duel?.winnerTimeline) {
    destroyDrawerBattleMap();
    panel.innerHTML = `
      <div class="sealed-card">
        <div class="wax-seal" aria-hidden="true">🗺</div>
        <div class="font-display" style="font-size:1.2rem; color:var(--brass);">BATTLE MAP SEALED</div>
        <p style="margin:0; font-size:0.82rem; color:var(--muted); max-width:340px;">
          Fight the duel first to unlock pre-baked top-down tabletop replay (with real <code>baseMm</code> scale &amp; squad clustering)!
        </p>
      </div>`;
    return;
  }

  if (!panel.dataset.mapBuilt) {
    panel.innerHTML = `<div id="drawer-map-badge" class="battlemap-src-row hidden"></div><div id="drawer-map-mount"></div>`;
    battleMap = createBattleMap($("drawer-map-mount"), { sound });
    panel.dataset.mapBuilt = "1";
  }

  const srcKey = isSandbox ? "sandbox" : "arena";
  const sameTarget = Boolean(
    battleMap &&
    battleMapDuelRef === target.duel &&
    battleMapSourceKey === srcKey
  );
  if (sameTarget) return;

  const badgeEl = $("drawer-map-badge");
  if (badgeEl) {
    if (isSandbox) {
      badgeEl.classList.remove("hidden");
      badgeEl.innerHTML = `<span class="battlemap-src-badge font-mono-num">🧪 SANDBOX SIM</span><button id="btn-map-back-arena" type="button" class="pace-btn">Use Live Match</button>`;
      $("btn-map-back-arena")?.addEventListener("click", () => {
        state.mapSource = "arena";
        renderBattleMapTab();
      });
    } else {
      badgeEl.classList.add("hidden");
      badgeEl.innerHTML = "";
    }
  }

  battleMapDuelRef = target.duel;
  battleMapSourceKey = srcKey;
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
            ? `✅ ${ent.run.cleared}/5`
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
    </div>
    <div class="stats-gallery-foot">
      <a href="?roster=1" class="nerd-link">📖 Unit Roster (${DOODLE_IDS.length} units)</a>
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
    const scheduleLabUpdate = () => {
      if (labDebounceTimer) clearTimeout(labDebounceTimer);
      labDebounceTimer = setTimeout(() => {
        labDebounceTimer = null;
        updateSandboxResults();
      }, 100);
    };
    $("lab-count-a").addEventListener("input", (e) => {
      const v = Number(e.target.value);
      if (Number.isFinite(v) && v >= 1) {
        lab.countA = clamp(Math.round(v), 1, 5000);
        scheduleLabUpdate();
      }
    });
    $("lab-count-b").addEventListener("input", (e) => {
      const v = Number(e.target.value);
      if (Number.isFinite(v) && v >= 1) {
        lab.countB = clamp(Math.round(v), 1, 5000);
        scheduleLabUpdate();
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
