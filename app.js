// "Who Would Win?" — 40k MathHammer Dungeon controller.
import { UNITS, DUNGEON_STAGES, ENGAGEMENTS, PAINT_PACES } from "./data.js";
import {
  getUnitById,
  defaultMods,
  simulateDuel,
  computeDuelEconomy,
  scoreDuelPick,
  generateDailyDungeon,
  generateEndlessDuel,
  getTodayDateStr,
  getRankForScore,
  engagementInfo,
  fmtNum,
  fmtUSD,
  fmtPct,
  fmtHours,
  clamp,
} from "./engine.js";
import { renderMemeHTML, MEME_ART } from "./memeArt.js";
import { renderDoodleSVG } from "./doodles.js";
import { createDiceTray } from "./dicetray.js";
import { sound } from "./audio.js";

const BEST_STREAK_KEY = "www40k_best_streak_v1";
const ART_STYLE_KEY = "www40k_art_style_v1";
const $ = (id) => document.getElementById(id);

const state = {
  mode: "daily", // "daily" | "endless"
  artStyle: (() => {
    try {
      const saved = localStorage.getItem(ART_STYLE_KEY);
      return saved === "doodles" ? "doodles" : "memes";
    } catch {
      return "memes";
    }
  })(),
  dungeon: null,
  floorIdx: 0,
  dailyResults: [], // { matchup, result }
  endlessMatch: null,
  endlessStreak: 0,
  endlessBest: (() => {
    try { return Number(localStorage.getItem(BEST_STREAK_KEY)) || 0; } catch { return 0; }
  })(),
  endlessPrevKey: "",

  pickedSide: null, // null | "A" | "B"
  phase: "pick", // "pick" | "clashing" | "reveal" | "scorecard"
  lastResult: null,

  nerdOpen: false,
  nerdTab: "round", // "round" | "sandbox"
  nerdChartTab: "attrition", // "attrition" | "hist"
  paintPace: "tabletop",

  // Sandbox Lab state
  lab: {
    unitAId: "cadian",
    countA: 63,
    unitBId: "mortarion",
    countB: 1,
    engagement: "clash",
    mods: defaultMods(),
    lastDuel: null,
    built: false,
  },

  animId: null,
  clashTimers: [],
  particles: [],
  floatingTexts: [],
};

let diceTray = null;

function clearClashTimers() {
  for (const id of state.clashTimers) clearTimeout(id);
  state.clashTimers = [];
  if (state.animId) {
    cancelAnimationFrame(state.animId);
    state.animId = null;
  }
}

function currentMatch() {
  if (state.mode === "daily") {
    return state.dungeon.stages[Math.min(state.floorIdx, state.dungeon.stages.length - 1)];
  }
  return state.endlessMatch;
}

function portraitIdFor(side) {
  return side.unit.id === "intercessor" && side.count === 1 ? "marine" : side.unit.id;
}

function renderFighterPortrait(slotEl, side, sideKey, salt) {
  if (!slotEl) return;
  const pid = portraitIdFor(side);
  const artKey = `${state.artStyle}:${salt}:${sideKey}:${pid}`;
  if (slotEl.dataset.artKey === artKey && slotEl.childElementCount > 0) return;
  slotEl.dataset.artKey = artKey;
  if (state.artStyle === "doodles") {
    slotEl.innerHTML = renderDoodleSVG(pid, sideKey, salt);
    return;
  }
  slotEl.innerHTML = renderMemeHTML(pid, sideKey);
  const img = slotEl.querySelector("img");
  if (img) {
    let triedFallback = false;
    img.addEventListener("error", () => {
      const fb = img.dataset.fallbackSrc;
      if (!triedFallback && fb) {
        triedFallback = true;
        img.src = fb;
        return;
      }
      slotEl.innerHTML = renderDoodleSVG(pid, sideKey, salt);
    });
  }
}

function renderPhotoCredits() {
  const host = $("photo-credits-list");
  if (!host) return;
  const items = Object.entries(MEME_ART).map(([id, m]) => {
    const unit = getUnitById(id);
    const name = unit ? unit.shortName : id;
    return `<div><strong>${name}:</strong> ${m.label} — ${m.author} (${m.license}) · <a href="${m.sourceUrl}" target="_blank" rel="noopener noreferrer">Wikimedia</a></div>`;
  });
  host.innerHTML = items.join("");
}

function setArtStyle(style) {
  const next = style === "doodles" ? "doodles" : "memes";
  state.artStyle = next;
  try { localStorage.setItem(ART_STYLE_KEY, next); } catch {}
  updateArtSwitcherUI();
  const m = currentMatch();
  if (m && state.phase !== "scorecard") {
    const salt = `${state.mode}-${state.floorIdx}-${m.sideA.unit.id}-${m.sideB.unit.id}`;
    renderFighterPortrait($("portrait-a"), m.sideA, "A", salt);
    renderFighterPortrait($("portrait-b"), m.sideB, "B", salt);
  }
}

function updateArtSwitcherUI() {
  const isDoodles = state.artStyle === "doodles";
  $("btn-art-memes").classList.toggle("active", !isDoodles);
  $("btn-art-doodles").classList.toggle("active", isDoodles);
  $("btn-art-memes").setAttribute("aria-selected", String(!isDoodles));
  $("btn-art-doodles").setAttribute("aria-selected", String(isDoodles));
  $("arena-frame").classList.toggle("art-mode-doodles", isDoodles);
}

function compactStatsLine(side, engagement) {
  const u = side.unit;
  const invActive = u.invuln > 0 && !(u.invulnRangedOnly && engagement === "melee");
  const invTxt = invActive ? `/${u.invuln}++` : "";
  const fnpTxt = u.fnp > 0 ? `/${u.fnp}+++` : "";
  const dmgTag = u.dmgMod === "halve" ? " ½D" : u.dmgMod === "minus1" ? " -1D" : "";
  const weapon = engagement === "melee"
    ? u.melee[0]?.name
    : (u.ranged[0]?.name || u.melee[0]?.name);
  return `T${u.t} · ${u.sv}+${invTxt}${fnpTxt} · ${u.wounds}W${dmgTag} · ${weapon || "Claws"}`;
}

// =========================================================================
// INITIALIZATION
// =========================================================================
function init() {
  state.dungeon = generateDailyDungeon(getTodayDateStr());
  state.endlessMatch = generateEndlessDuel(Math.random, "");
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
  renderPhotoCredits();
  updateArtSwitcherUI();
  bindEvents();
  updateMuteUI();
  renderMain();
}

function bindEvents() {
  // Art style switcher
  $("btn-art-memes").addEventListener("click", () => {
    sound.playClick();
    setArtStyle("memes");
  });
  $("btn-art-doodles").addEventListener("click", () => {
    sound.playClick();
    setArtStyle("doodles");
  });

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

  // Mode pills
  $("btn-mode-daily").addEventListener("click", () => {
    sound.playClick();
    if (state.mode === "daily" && state.phase !== "scorecard") return;
    clearClashTimers();
    if (diceTray) diceTray.hide();
    state.mode = "daily";
    state.phase = state.dailyResults.length >= 5 ? "scorecard" : "pick";
    if (state.phase === "pick") {
      state.pickedSide = null;
      state.lastResult = null;
    }
    renderMain();
  });

  $("btn-mode-endless").addEventListener("click", () => {
    sound.playClick();
    clearClashTimers();
    if (diceTray) diceTray.hide();
    state.mode = "endless";
    if (!state.endlessMatch) state.endlessMatch = generateEndlessDuel(Math.random, state.endlessPrevKey);
    state.phase = "pick";
    state.pickedSide = null;
    state.lastResult = null;
    renderMain();
  });

  // Mute
  $("btn-mute").addEventListener("click", () => {
    sound.toggleMute();
    updateMuteUI();
  });

  // Nerd Mode Drawer
  $("btn-nerd-open").addEventListener("click", () => {
    sound.playClick();
    openNerdDrawer(state.nerdTab);
  });
  $("btn-show-math").addEventListener("click", () => {
    sound.playClick();
    openNerdDrawer("round");
  });
  $("btn-nerd-close").addEventListener("click", closeNerdDrawer);
  $("drawer-backdrop").addEventListener("click", closeNerdDrawer);
  $("tab-round-math").addEventListener("click", () => {
    sound.playClick();
    state.nerdTab = "round";
    renderNerdDrawer();
  });
  $("tab-sandbox").addEventListener("click", () => {
    sound.playClick();
    state.nerdTab = "sandbox";
    renderNerdDrawer();
  });

  // Contender selection (Portrait Cards + A/B Buttons)
  const onPickA = () => selectSide("A");
  const onPickB = () => selectSide("B");
  $("card-a").addEventListener("click", onPickA);
  $("card-b").addEventListener("click", onPickB);
  $("btn-pick-a").addEventListener("click", onPickA);
  $("btn-pick-b").addEventListener("click", onPickB);

  $("card-a").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectSide("A");
    }
  });
  $("card-b").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectSide("B");
    }
  });

  // Primary battle trigger
  $("btn-roll").addEventListener("click", triggerDuelClash);

  // Next floor / duel
  $("btn-next").addEventListener("click", () => {
    sound.playClick();
    advanceFloor();
  });

  // Scorecard buttons
  $("btn-copy-score").addEventListener("click", copyDailyScore);
  $("btn-sc-endless").addEventListener("click", () => {
    sound.playClick();
    clearClashTimers();
    if (diceTray) diceTray.hide();
    state.mode = "endless";
    state.endlessMatch = generateEndlessDuel(Math.random, state.endlessPrevKey);
    state.phase = "pick";
    state.pickedSide = null;
    state.lastResult = null;
    renderMain();
  });
  $("btn-replay-daily").addEventListener("click", () => {
    sound.playClick();
    clearClashTimers();
    if (diceTray) diceTray.hide();
    state.mode = "daily";
    state.dailyResults = [];
    state.floorIdx = 0;
    state.phase = "pick";
    state.pickedSide = null;
    state.lastResult = null;
    renderMain();
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.nerdOpen) {
      closeNerdDrawer();
      return;
    }
    if (state.nerdOpen) return;
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

    if (state.phase === "pick") {
      if (e.key === "ArrowLeft" || e.key === "1" || e.key.toLowerCase() === "a") {
        selectSide("A");
      } else if (e.key === "ArrowRight" || e.key === "2" || e.key.toLowerCase() === "b") {
        selectSide("B");
      } else if ((e.key === "Enter" || e.key === " ") && state.pickedSide && tag !== "BUTTON" && e.target?.getAttribute?.("role") !== "button") {
        e.preventDefault();
        triggerDuelClash();
      }
    } else if (state.phase === "reveal" && e.key === "Enter" && tag !== "BUTTON") {
      advanceFloor();
    }
  });

  window.addEventListener("resize", () => {
    sizeClashCanvas();
    if (diceTray) diceTray.sizeCanvas();
    if (state.nerdOpen && state.nerdTab === "round") drawDuelChart($("nerd-chart-canvas"), currentMatch().duel, state.nerdChartTab);
    if (state.nerdOpen && state.nerdTab === "sandbox" && state.lab.lastDuel) drawDuelChart($("lab-chart-canvas"), state.lab.lastDuel, "attrition");
  });
}

function selectSide(side) {
  if (state.phase !== "pick") return;
  sound.playClick();
  state.pickedSide = side;
  updateSelectionUI();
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
  $("btn-pick-a").classList.toggle("active", pickA);
  $("btn-pick-b").classList.toggle("active", pickB);
  $("btn-roll").disabled = !state.pickedSide || state.phase === "clashing";

  const m = currentMatch();
  if (!state.pickedSide) {
    $("pick-hint").textContent = "PICK YOUR CHAMPION, THEN ROLL FOR WOUNDS";
  } else {
    const chosen = state.pickedSide === "A" ? m.sideA : m.sideB;
    $("pick-hint").textContent = `LOCKED ON ${chosen.unit.shortName.toUpperCase()} — READY TO ROLL BUCKETS OF DICE!`;
  }
}

function updateMuteUI() {
  $("mute-icon").textContent = sound.isMuted() ? "🔇" : "🔊";
}

// =========================================================================
// MAIN STAGE RENDER
// =========================================================================
function renderDungeonTrack() {
  const track = $("dungeon-track");
  if (state.mode !== "daily") {
    track.classList.add("hidden");
    $("endless-strip").classList.remove("hidden");
    const m = currentMatch();
    $("endless-weight").textContent = `${m.stage.icon} ${m.stage.name} · ${m.stage.ptsLabel}`;
    $("endless-streak-text").textContent = `STREAK: ${state.endlessStreak} • BEST: ${state.endlessBest}`;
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
    return `
      <div class="${cls}" title="Floor ${st.roman}: ${st.name} (${st.ptsLabel})">
        <div class="dungeon-node-top">
          <span aria-hidden="true">${statusIcon}</span>
          <span>${st.roman}</span>
        </div>
        <div class="dungeon-node-name">${st.name}</div>
        <div class="dungeon-node-sub">${st.ptsLabel}</div>
      </div>`;
  }).join("");
}

function renderMain() {
  const isDaily = state.mode === "daily";
  $("btn-mode-daily").classList.toggle("active", isDaily);
  $("btn-mode-endless").classList.toggle("active", !isDaily);
  $("btn-mode-daily").setAttribute("aria-selected", String(isDaily));
  $("btn-mode-endless").setAttribute("aria-selected", String(!isDaily));

  if (isDaily) {
    const score = state.dailyResults.reduce((s, r) => s + r.result.points, 0);
    $("round-badge").textContent = state.phase === "scorecard"
      ? "COMPLETE"
      : `FLOOR ${DUNGEON_STAGES[state.floorIdx].roman} / V`;
    $("score-plate").textContent = `SCORE: ${fmtNum(score)}`;
    $("day-subtitle").textContent = `DAILY #${state.dungeon.dayNumber} · ${state.dungeon.dateStr}`;
  } else {
    $("round-badge").textContent = `STREAK: ${state.endlessStreak}`;
    $("score-plate").textContent = `BEST: ${state.endlessBest}`;
    $("day-subtitle").textContent = "ENDLESS ARENA · ESCALATING MATCHUPS";
  }

  renderDungeonTrack();

  if (state.phase === "scorecard") {
    $("game-view").classList.add("hidden");
    $("scorecard-view").classList.remove("hidden");
    renderScorecard();
    return;
  }

  $("game-view").classList.remove("hidden");
  $("scorecard-view").classList.add("hidden");

  const m = currentMatch();
  const { sideA, sideB, rules, twist, duel, captions, stage } = m;

  // Boss stage styling
  $("arena-frame").classList.toggle("boss-stage", Boolean(stage.isBoss));

  // Encounter / Twist banner
  const eng = engagementInfo(rules.engagement);
  const pill = $("encounter-pill");
  if (twist) {
    pill.textContent = `🔥 TWIST: ${twist.label}`;
    pill.classList.add("is-twist");
    $("encounter-desc").textContent = twist.desc;
  } else {
    pill.textContent = `${eng.icon} ${eng.label}`;
    pill.classList.remove("is-twist");
    $("encounter-desc").textContent = eng.summary;
  }

  // Cards & animation state reset
  const cardA = $("card-a");
  const cardB = $("card-b");
  if (state.phase === "pick") {
    cardA.className = "fighter-card card-a selectable";
    cardB.className = "fighter-card card-b selectable";
  }

  // Portraits (Meme Photos or Napkin Doodles with fallback)
  const salt = `${state.mode}-${state.floorIdx}-${sideA.unit.id}-${sideB.unit.id}`;
  renderFighterPortrait($("portrait-a"), sideA, "A", salt);
  renderFighterPortrait($("portrait-b"), sideB, "B", salt);

  // Count + points pills (NO USD price pre-reveal!)
  const ptsA = Math.round(sideA.count * sideA.unit.pts);
  const ptsB = Math.round(sideB.count * sideB.unit.pts);
  $("count-pill-a").textContent = `${fmtNum(sideA.count)}× · ${fmtNum(ptsA)} PTS`;
  $("count-pill-b").textContent = `${fmtNum(sideB.count)}× · ${fmtNum(ptsB)} PTS`;

  // Names + "Who Would Win?" meme captions
  $("name-a").textContent = sideA.count === 1 ? sideA.unit.name : sideA.unit.plural;
  $("name-b").textContent = sideB.count === 1 ? sideB.unit.name : sideB.unit.plural;

  const capA = $("caption-a");
  const capB = $("caption-b");
  capA.textContent = captions.a;
  capB.textContent = captions.b;
  capA.className = `meme-caption is-${captions.aStyle}`;
  capB.className = `meme-caption is-${captions.bStyle}`;

  // Compact stats
  $("stats-a").textContent = compactStatsLine(sideA, rules.engagement);
  $("stats-b").textContent = compactStatsLine(sideB, rules.engagement);

  // Bounty chip
  $("vs-bounty").textContent = isDaily ? `+${fmtNum(stage.bounty)}` : "STREAK +1";

  // Pick button short labels
  $("btn-pick-a-label").textContent = `${fmtNum(sideA.count)}× ${sideA.unit.shortName}`;
  $("btn-pick-b-label").textContent = `${fmtNum(sideB.count)}× ${sideB.unit.shortName}`;

  // HP bars at full before clash
  if (state.phase === "pick") {
    $("hp-fill-a").style.width = "100%";
    $("hp-fill-b").style.width = "100%";
    $("hp-text-a").textContent = `${fmtNum(duel.totalWA)} / ${fmtNum(duel.totalWA)} W`;
    $("hp-text-b").textContent = `${fmtNum(duel.totalWB)} / ${fmtNum(duel.totalWB)} W`;
  }

  // Toggle decks
  const isPick = state.phase === "pick" || state.phase === "clashing";
  $("pick-deck").classList.toggle("hidden", !isPick);
  $("reveal-deck").classList.toggle("hidden", state.phase !== "reveal");
  $("stamp-overlay").classList.toggle("hidden", state.phase !== "reveal");

  if (isPick) updateSelectionUI();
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
  const turnNote = duel.avgTurns >= 11.5
    ? "12-TURN CAP · %HP TIEBREAK"
    : `AVG ${duel.avgTurns.toFixed(1)} TURNS`;
  $("winprob-summary").textContent = `${turnNote} · ~${fmtNum(avgSurv)} ${avgSurv === 1 ? winUnit.shortName : winUnit.plural} LEFT`;

  $("pts-badge").textContent = state.mode === "daily"
    ? (res.correct ? `+${fmtNum(res.points)} PTS` : "+0 PTS")
    : (res.correct ? `STREAK: ${state.endlessStreak}` : "STREAK LOST");

  // Torn Parchment Points & Real-World Plastic Cost Comparison Receipt
  const econ = computeDuelEconomy(sideA, sideB, duel.winner, state.paintPace);
  const renderCol = (side, eco, isWin) => `
    <div class="receipt-col ${isWin ? "is-winner" : ""}">
      <div class="receipt-col-title">${isWin ? "🏆 " : ""}${fmtNum(side.count)}× ${side.count === 1 ? side.unit.shortName : side.unit.plural}</div>
      <div class="receipt-col-nums">${fmtNum(eco.pts)} pts &bull; ${fmtUSD(eco.usd)}</div>
      <div class="receipt-col-sub">${fmtNum(eco.boxes)} ${eco.boxes === 1 ? "box" : "boxes"} &bull; ${fmtHours(eco.paintHours)} paint</div>
    </div>`;
  $("receipt-col-a").outerHTML = renderCol(sideA, econ.a, duel.winner === "A").replace('class="receipt-col', 'id="receipt-col-a" class="receipt-col');
  $("receipt-col-b").outerHTML = renderCol(sideB, econ.b, duel.winner === "B").replace('class="receipt-col', 'id="receipt-col-b" class="receipt-col');
  $("wallet-verdict").textContent = `"${econ.walletVerdict}"`;

  // Dynamic next button
  if (state.mode === "daily") {
    if (state.floorIdx >= 4) $("btn-next").textContent = "VIEW DUNGEON SCORECARD →";
    else if (state.floorIdx === 3) $("btn-next").textContent = "FACE THE TITAN BOSS →";
    else $("btn-next").textContent = `DESCEND TO FLOOR ${state.floorIdx + 2} →`;
  } else {
    $("btn-next").textContent = "NEXT ARENA DUEL →";
  }
}

// =========================================================================
// 2D DUAL-SIDED PORTRAIT CLASH ANIMATION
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
  if (p.kind === "lasbeam" || p.kind === "gauss" || p.kind === "plasma" || p.kind === "titan_beam") {
    const tailX = p.x0 + (p.x1 - p.x0) * Math.max(0, u - 0.28);
    const tailY = p.y0 + (p.y1 - p.y0) * Math.max(0, u - 0.28);
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(x, y);
    ctx.strokeStyle =
      p.kind === "lasbeam" ? "#ff4d42" :
      p.kind === "gauss" ? "#58C472" :
      p.kind === "titan_beam" ? "#ffe066" : "#60A5FA";
    ctx.lineWidth = p.kind === "titan_beam" ? 8 : p.kind === "gauss" ? 4 : 3;
    ctx.lineCap = "round";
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

function triggerDuelClash() {
  if (state.phase !== "pick" || !state.pickedSide) return;
  clearClashTimers();
  const m = currentMatch();
  const { sideA, sideB, duel, stage } = m;
  const bounty = state.mode === "daily" ? stage.bounty : 1;
  const res = scoreDuelPick(state.pickedSide, duel, bounty);

  state.phase = "clashing";
  state.lastResult = res;
  $("btn-roll").disabled = true;
  sound.playDiceRoll();

  // Save result immediately
  if (state.mode === "daily") {
    state.dailyResults[state.floorIdx] = { matchup: m, result: res };
  } else {
    state.endlessPrevKey = [sideA.unit.id, sideB.unit.id].sort().join(":");
    if (res.correct) {
      state.endlessStreak += 1;
      if (state.endlessStreak > state.endlessBest) {
        state.endlessBest = state.endlessStreak;
        try { localStorage.setItem(BEST_STREAK_KEY, String(state.endlessBest)); } catch {}
      }
    } else {
      state.endlessStreak = 0;
    }
  }

  // Launch the real-math 3-beat felt dice tray below the VS stage
  if (diceTray) {
    diceTray.setControlsLocked(true);
    diceTray.rollForSide(m, state.pickedSide);
  }

  const { w, h } = sizeClashCanvas();
  const wrapRect = $("vs-stage-wrap").getBoundingClientRect();
  const aRect = $("card-a").getBoundingClientRect();
  const bRect = $("card-b").getBoundingClientRect();

  const aOutX = aRect.right - wrapRect.left - 14;
  const aMidX = aRect.left - wrapRect.left + aRect.width * 0.5;
  const aMidY = aRect.top - wrapRect.top + aRect.height * 0.44;
  const bOutX = bRect.left - wrapRect.left + 14;
  const bMidX = bRect.left - wrapRect.left + bRect.width * 0.5;
  const bMidY = bRect.top - wrapRect.top + bRect.height * 0.44;

  const t0 = performance.now() + 80;
  const clashDur = 1980; // synced with dicetray.js Hit -> Wound -> Save beats
  const projA = sideA.unit.projectile || "bolt";
  const projB = sideB.unit.projectile || "bolt";
  const calloutPool = ["6s TO WOUND!", "LETHAL!", "SAVED!", "FNP!", "DEV WOUNDS!", "BUCKETS OF DICE!"];

  const countProjA = clamp(Math.round(12 + Math.log10(Math.max(5, sideA.count)) * 8), 12, 28);
  const countProjB = clamp(Math.round(12 + Math.log10(Math.max(5, sideB.count)) * 8), 12, 28);

  state.particles = [];
  state.floatingTexts = [];

  for (let i = 0; i < countProjA; i++) {
    state.particles.push({
      dir: 1,
      kind: projA,
      x0: aOutX - Math.random() * 14,
      y0: aMidY + (Math.random() - 0.5) * (aRect.height * 0.52),
      x1: bMidX + (Math.random() - 0.5) * (bRect.width * 0.5),
      y1: bMidY + (Math.random() - 0.5) * (bRect.height * 0.45),
      start: t0 + Math.random() * (clashDur - 380),
      dur: 220 + Math.random() * 140,
      rot: Math.random() * Math.PI * 2,
      hitDone: false,
    });
  }
  for (let i = 0; i < countProjB; i++) {
    state.particles.push({
      dir: -1,
      kind: projB,
      x0: bOutX + Math.random() * 14,
      y0: bMidY + (Math.random() - 0.5) * (bRect.height * 0.52),
      x1: aMidX + (Math.random() - 0.5) * (aRect.width * 0.5),
      y1: aMidY + (Math.random() - 0.5) * (aRect.height * 0.45),
      start: t0 + 140 + Math.random() * (clashDur - 440),
      dur: 220 + Math.random() * 140,
      rot: Math.random() * Math.PI * 2,
      hitDone: false,
    });
  }

  // Trigger dual volleys & lunges
  state.clashTimers.push(setTimeout(() => {
    if (state.phase !== "clashing") return;
    $("card-a").classList.add("atk-lunge-a");
    sound.playVolley(projA, 5);
  }, 150));
  state.clashTimers.push(setTimeout(() => {
    if (state.phase !== "clashing") return;
    $("card-b").classList.add("atk-lunge-b");
    sound.playVolley(projB, 5);
  }, 560));
  state.clashTimers.push(setTimeout(() => {
    if (state.phase !== "clashing") return;
    $("card-a").classList.remove("atk-lunge-a");
    $("card-b").classList.remove("atk-lunge-b");
    $("card-a").classList.add("hit-shake");
    $("card-b").classList.add("hit-shake");
  }, 1150));

  // Conditional per-winner timeline guarantees HP bars drain monotonically (never heal!)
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
        if (Math.random() < 0.28 && state.floatingTexts.length < 10) {
          const word = calloutPool[Math.floor(Math.random() * calloutPool.length)];
          state.floatingTexts.push({
            text: word,
            x: p.x1,
            y: p.y1 - 6,
            color: word === "SAVED!" || word === "FNP!" ? "#D4A843" : word === "LETHAL!" ? "#58C472" : "#ff6b63",
            start: now,
            dur: 680,
          });
        }
        ctx.beginPath();
        ctx.arc(p.x1, p.y1, 9, 0, Math.PI * 2);
        ctx.fillStyle = "#FFE066";
        ctx.fill();
      }
    }

    // Drain BOTH HP bars strictly downward along winnerTimeline
    if (elapsed >= 0) {
      const prog = clamp(elapsed / clashDur, 0, 1);
      const segPos = prog * (tl.length - 1);
      const i0 = Math.min(tl.length - 1, Math.floor(segPos));
      const i1 = Math.min(tl.length - 1, i0 + 1);
      const frac = segPos - i0;
      const pA = Math.min(minHpA, tl[i0].pctA + (tl[i1].pctA - tl[i0].pctA) * frac);
      const pB = Math.min(minHpB, tl[i0].pctB + (tl[i1].pctB - tl[i0].pctB) * frac);
      minHpA = pA;
      minHpB = pB;
      const hpA = Math.round(pA * duel.totalWA);
      const hpB = Math.round(pB * duel.totalWB);
      $("hp-fill-a").style.width = `${pA * 100}%`;
      $("hp-fill-b").style.width = `${pB * 100}%`;
      $("hp-text-a").textContent = `${fmtNum(hpA)} / ${fmtNum(duel.totalWA)} W`;
      $("hp-text-b").textContent = `${fmtNum(hpB)} / ${fmtNum(duel.totalWB)} W`;
    }

    // Floating tabletop callouts
    ctx.font = "800 12px 'JetBrains Mono', ui-monospace, monospace";
    ctx.textAlign = "center";
    for (const ft of state.floatingTexts) {
      const fu = (now - ft.start) / ft.dur;
      if (fu < 0 || fu > 1) continue;
      ctx.globalAlpha = 1 - fu;
      ctx.fillStyle = "#171614";
      ctx.fillText(ft.text, ft.x + 1.5, ft.y - fu * 34 + 1.5);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y - fu * 34);
      ctx.globalAlpha = 1;
    }

    if (!climaxDone && elapsed >= clashDur) {
      climaxDone = true;
      $("card-a").classList.remove("atk-lunge-a", "hit-shake", "selectable", "selected");
      $("card-b").classList.remove("atk-lunge-b", "hit-shake", "selectable", "selected");

      $("hp-fill-a").style.width = `${finalPctA * 100}%`;
      $("hp-fill-b").style.width = `${finalPctB * 100}%`;
      $("hp-text-a").textContent = `${fmtNum(Math.round(finalPctA * duel.totalWA))} / ${fmtNum(duel.totalWA)} W`;
      $("hp-text-b").textContent = `${fmtNum(Math.round(finalPctB * duel.totalWB))} / ${fmtNum(duel.totalWB)} W`;

      if (duel.winner === "A") {
        $("card-a").classList.add("card-victor");
        $("card-b").classList.add("card-defeated");
      } else {
        $("card-b").classList.add("card-victor");
        $("card-a").classList.add("card-defeated");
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
      }, 360));
    }

    if (elapsed < clashDur + 430) {
      state.animId = requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, w, h);
      state.animId = null;
    }
  };

  state.animId = requestAnimationFrame(tick);
}

function advanceFloor() {
  clearClashTimers();
  if (diceTray) diceTray.hide();
  if (state.mode === "daily") {
    if (state.floorIdx >= 4) {
      state.phase = "scorecard";
    } else {
      state.floorIdx += 1;
      state.phase = "pick";
      state.pickedSide = null;
      state.lastResult = null;
    }
  } else {
    state.endlessMatch = generateEndlessDuel(Math.random, state.endlessPrevKey);
    state.phase = "pick";
    state.pickedSide = null;
    state.lastResult = null;
  }
  renderMain();
}

// =========================================================================
// SCORECARD
// =========================================================================
function renderScorecard() {
  const results = state.dailyResults.slice(0, 5);
  const total = results.reduce((s, r) => s + r.result.points, 0);
  const cleared = results.filter((r) => r.result.correct).length;
  const rank = getRankForScore(total, 5000);
  const emojis = results.map((r, i) => (i === 4 && r.result.correct ? "👑" : r.result.emoji)).join("");

  $("sc-header").textContent = `DAILY DUNGEON #${state.dungeon.dayNumber} COMPLETE · ${state.dungeon.dateStr}`;
  $("sc-total").textContent = `${fmtNum(total)} / 5,000`;
  $("sc-floors").textContent = `${cleared} / 5 FLOORS CLEARED`;
  $("sc-rank").textContent = rank.title;
  $("sc-rank-quip").textContent = `"${rank.quip}"`;
  $("sc-emojis").textContent = emojis;

  $("sc-list").innerHTML = results.map((item) => {
    const m = item.matchup;
    const econ = m.duel.economy;
    const favPct = Math.round(m.duel.favoritePct * 100);
    return `
      <div class="scorecard-row">
        <span style="font-size:1.15rem;">${item.matchup.stage.isBoss && item.result.correct ? "👑" : item.result.emoji}</span>
        <div>
          <strong>Floor ${m.stage.roman}: ${fmtNum(m.sideA.count)}× ${m.sideA.unit.shortName} vs ${fmtNum(m.sideB.count)}× ${m.sideB.unit.shortName}</strong>
          <div style="color:var(--muted); font-size:0.7rem;">${m.twist ? `Twist: ${m.twist.label} · ` : ""}Fav: ${(m.duel.winner === "A" ? m.sideA : m.sideB).unit.shortName} (${favPct}%)</div>
        </div>
        <span class="scorecard-cost-col font-mono-num" style="color:var(--muted); font-size:0.72rem;">${fmtUSD(econ.a.usd)} vs ${fmtUSD(econ.b.usd)}</span>
        <span class="font-mono-num" style="color:${item.result.correct ? "var(--auspex)" : "var(--crimson-bright)"}; font-weight:700;">+${fmtNum(item.result.points)}</span>
      </div>`;
  }).join("");
}

function copyDailyScore() {
  const results = state.dailyResults.slice(0, 5);
  const total = results.reduce((s, r) => s + r.result.points, 0);
  const cleared = results.filter((r) => r.result.correct).length;
  const rank = getRankForScore(total, 5000);
  const emojis = results.map((r, i) => (i === 4 && r.result.correct ? "👑" : r.result.emoji)).join("");
  const text = [
    `Who Would Win? (40k Dungeon) — Daily #${state.dungeon.dayNumber}`,
    `${emojis}  ${cleared}/5 Cleared · ${fmtNum(total)} / 5,000`,
    `Rank: ${rank.title}`,
    `https://evan-freeman.github.io/how-many-guardsmen/`,
  ].join("\n");

  const done = () => {
    $("btn-copy-score").textContent = "COPIED! ✓";
    setTimeout(() => { $("btn-copy-score").textContent = "COPY SCORECARD"; }, 1800);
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

// =========================================================================
// HIDDEN NERD MODE DRAWER (DUEL MATH + DUEL SANDBOX)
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
  $("drawer-backdrop").classList.add("hidden");
  $("nerd-drawer").classList.add("hidden");
}

function renderNerdDrawer() {
  const isRound = state.nerdTab === "round";
  $("tab-round-math").classList.toggle("active", isRound);
  $("tab-sandbox").classList.toggle("active", !isRound);
  $("tab-round-math").setAttribute("aria-selected", String(isRound));
  $("tab-sandbox").setAttribute("aria-selected", String(!isRound));
  $("panel-round-math").classList.toggle("hidden", !isRound);
  $("panel-sandbox").classList.toggle("hidden", isRound);

  if (isRound) renderRoundMathTab();
  else renderSandboxTab();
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

function renderRoundMathTab() {
  const container = $("panel-round-math");
  const m = currentMatch();
  if (state.phase === "pick" || state.phase === "clashing") {
    container.innerHTML = `
      <div class="sealed-card">
        <div class="wax-seal" aria-hidden="true">☠</div>
        <div class="font-display" style="font-size:1.35rem; color:var(--brass);">INQUISITORIAL SEAL ACTIVE</div>
        <p style="margin:0; font-size:0.86rem; color:var(--muted); max-width:340px;">
          Exact win probabilities and attrition curves for this duel are redacted until you pick a champion and roll for wounds! Open <strong>Duel Sandbox</strong> anytime to test custom matchups.
        </p>
        <button id="btn-seal-to-lab" type="button" class="drawer-tab active">Open Duel Sandbox</button>
      </div>`;
    $("btn-seal-to-lab").addEventListener("click", () => {
      state.nerdTab = "sandbox";
      renderNerdDrawer();
    });
    return;
  }

  const { sideA, sideB, duel } = m;
  const econ = computeDuelEconomy(sideA, sideB, duel.winner, state.paintPace);

  container.innerHTML = `
    <div class="nerd-card">
      <h3>${fmtNum(duel.trials)}-Trial Monte Carlo Verdict</h3>
      <div class="mc-grid font-mono-num">
        <div class="mc-cell"><div style="color:var(--muted);">${sideA.unit.shortName} Win</div><strong style="color:var(--brass-bright);">${fmtPct(duel.winRateA)}</strong></div>
        <div class="mc-cell"><div style="color:var(--muted);">${sideB.unit.shortName} Win</div><strong style="color:var(--crimson-bright);">${fmtPct(duel.winRateB)}</strong></div>
        <div class="mc-cell"><div style="color:var(--muted);">A First / Second</div><strong>${Math.round(duel.winRateAWhenFirst * 100)}% / ${Math.round(duel.winRateAWhenSecond * 100)}%</strong></div>
        <div class="mc-cell"><div style="color:var(--muted);">Avg Turns</div><strong>${duel.avgTurns.toFixed(1)}${duel.avgTurns >= 11.5 ? " (cap)" : ""}</strong></div>
      </div>
    </div>

    <div class="nerd-card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <h3>Duel Dynamics Chart</h3>
        <div class="pace-btns">
          <button id="nc-attrition" type="button" class="pace-btn ${state.nerdChartTab === "attrition" ? "active" : ""}">Attrition Curve</button>
          <button id="nc-hist" type="button" class="pace-btn ${state.nerdChartTab === "hist" ? "active" : ""}">Victory Turns</button>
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
        <h3>Plastic &amp; Hobby Logistics</h3>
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
          <tr><td>Models</td><td class="num">${fmtNum(sideA.count)}</td><td class="num">${fmtNum(sideB.count)}</td></tr>
          <tr><td>Points</td><td class="num">${fmtNum(econ.a.pts)}</td><td class="num">${fmtNum(econ.b.pts)}</td></tr>
          <tr><td>Boxes Needed</td><td class="num">${fmtNum(econ.a.boxes)}</td><td class="num">${fmtNum(econ.b.boxes)}</td></tr>
          <tr><td>Retail USD</td><td class="num">${fmtUSD(econ.a.usd)}</td><td class="num">${fmtUSD(econ.b.usd)}</td></tr>
          <tr><td>$ / 100 pts</td><td class="num">${fmtUSD(econ.a.usdPer100Pts)}</td><td class="num">${fmtUSD(econ.b.usdPer100Pts)}</td></tr>
          <tr><td>Painting Time</td><td class="num">${fmtHours(econ.a.paintHours)}</td><td class="num">${fmtHours(econ.b.paintHours)}</td></tr>
          <tr><td>Nuln Oil Pots</td><td class="num">${fmtNum(econ.a.nulnPots)}</td><td class="num">${fmtNum(econ.b.nulnPots)}</td></tr>
          <tr><td>Dice / Turn</td><td class="num">${fmtNum(econ.a.dicePerTurn)} D6</td><td class="num">${fmtNum(econ.b.dicePerTurn)} D6</td></tr>
        </tbody>
      </table>
    </div>`;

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
      tl.forEach((pt, idx) => {
        const x = pad.l + (idx / maxT) * plotW;
        const y = pad.t + plotH * (1 - clamp(pt[key], 0, 1));
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
      });
    };
    drawLine("pctA", "#D4A843");
    drawLine("pctB", "#C8322B");

    ctx.fillStyle = "#a6a094";
    ctx.textBaseline = "top";
    const step = Math.max(1, Math.ceil(tl.length / 7));
    for (let i = 0; i < tl.length; i += step) {
      const x = pad.l + (i / maxT) * plotW;
      ctx.textAlign = i === 0 ? "left" : i === tl.length - 1 ? "right" : "center";
      ctx.fillText(`T${i}`, x, pad.t + plotH + 6);
    }
    if ((tl.length - 1) % step !== 0) {
      ctx.textAlign = "right";
      ctx.fillText(`T${tl.length - 1}`, pad.l + plotW, pad.t + plotH + 6);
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
        ctx.fillText(`T${i + 1}`, cx, pad.t + plotH + 6);
      }
    }
  }
}

// =========================================================================
// SANDBOX LAB (built once to preserve input focus!)
// =========================================================================
function renderSandboxTab() {
  const panel = $("panel-sandbox");
  const lab = state.lab;

  if (!panel.dataset.built) {
    panel.dataset.built = "1";
    const opts = UNITS.map((u) => `<option value="${u.id}">${u.name} (${u.pts} pts)</option>`).join("");
    const modDefs = [
      { key: "rf", label: "Rapid Fire" },
      { key: "lethal", label: "Lethal Hits" },
      { key: "sustained", label: "Sustained 1" },
      { key: "devWounds", label: "Dev Wounds" },
      { key: "takeAim", label: "+1 Hit" },
      { key: "cover", label: "Cover" },
    ];
    panel.innerHTML = `
      <div class="nerd-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <h3>Custom Duel Simulator</h3>
          <button id="lab-match-pts" type="button" class="pace-btn active">⚖ Match Points</button>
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

    $("lab-unit-a").addEventListener("change", (e) => {
      lab.unitAId = e.target.value;
      updateSandboxResults();
    });
    $("lab-unit-b").addEventListener("change", (e) => {
      lab.unitBId = e.target.value;
      updateSandboxResults();
    });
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
        lab.mods[k] = !lab.mods[k];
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

function updateSandboxResults() {
  const lab = state.lab;
  const uA = getUnitById(lab.unitAId);
  const uB = getUnitById(lab.unitBId);
  const eng = lab.engagement === "shootout" && (uA.ranged.length === 0 || uB.ranged.length === 0)
    ? "clash"
    : lab.engagement;
  const duel = simulateDuel(
    { unit: uA, count: lab.countA },
    { unit: uB, count: lab.countB },
    { engagement: eng, modsA: lab.mods, modsB: lab.mods },
    { trials: 800, seed: 1337 }
  );
  lab.lastDuel = duel;
  const econ = duel.economy;
  const pctA = Math.round(duel.winRateA * 100);
  const pctB = 100 - pctA;

  $("lab-results").innerHTML = `
    <div class="nerd-card">
      <div class="winprob-meta" style="margin-bottom:4px;">
        <span class="winprob-side side-a font-mono-num">${uA.shortName}: ${pctA}%</span>
        <span class="winprob-center font-mono-num">AVG ${duel.avgTurns.toFixed(1)} TURNS</span>
        <span class="winprob-side side-b font-mono-num">${uB.shortName}: ${pctB}%</span>
      </div>
      <div class="winprob-track">
        <div class="win-bar-a" style="width:${clamp(duel.winRateA * 100, 2, 98)}%;"></div>
        <div class="win-bar-b" style="width:${clamp(duel.winRateB * 100, 2, 98)}%;"></div>
      </div>
      <div style="font-size:0.75rem; color:var(--muted); text-align:center;" class="font-mono-num">
        ${fmtNum(econ.a.pts)} pts (${fmtUSD(econ.a.usd)}) vs ${fmtNum(econ.b.pts)} pts (${fmtUSD(econ.b.usd)})
      </div>
      <div style="font-size:0.74rem; color:var(--parchment-dark); font-style:italic; text-align:center;">"${econ.walletVerdict}"</div>
    </div>
    <div class="nerd-card">
      <h3>Attrition Curve</h3>
      <div class="nerd-canvas-wrap mini"><canvas id="lab-chart-canvas"></canvas></div>
    </div>`;

  drawDuelChart($("lab-chart-canvas"), duel, "attrition");
}

init();
