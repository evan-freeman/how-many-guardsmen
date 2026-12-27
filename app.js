// "Guess How Many?" — Grimdark 40k arcade guessing game controller.
import { ATTACKERS, TARGETS, PAINT_PACES, CONF_MODES } from "./data.js";
import {
  buildEngine,
  computeHobbyStats,
  scoreGuess,
  generateDailyRun,
  generateEndlessRound,
  getTodayDateStr,
  getRankForScore,
  defaultMods,
  fmtNum,
  fmtUSD,
  fmtPct,
  fmtHours,
  clamp,
} from "./engine.js";
import { renderPortraitSVG } from "./portraits.js";
import { sound } from "./audio.js";

const BEST_STREAK_KEY = "hmg_best_streak_v1";
const $ = (id) => document.getElementById(id);

const state = {
  mode: "daily", // "daily" | "endless"
  daily: null,
  roundIdx: 0,
  dailyResults: [], // { round, result, hobby }
  endlessRound: null,
  endlessStreak: 0,
  endlessBest: (() => {
    try { return Number(localStorage.getItem(BEST_STREAK_KEY)) || 0; } catch { return 0; }
  })(),
  endlessPrevKey: "",

  guess: 100,
  phase: "guess", // "guess" | "clashing" | "reveal" | "scorecard"
  lastResult: null,
  lastHobby: null,
  lastSim: null,

  nerdOpen: false,
  nerdTab: "round", // "round" | "sandbox"
  nerdChartTab: "curve", // "curve" | "pmf"
  paintPace: "tabletop",

  // Sandbox Lab state
  lab: {
    atkId: "cadian",
    tgtId: "mortarion",
    mode: "ranged",
    conf: "mean",
    sortCol: "models",
    sortAsc: true,
    mods: { ...defaultMods(), rf: true },
  },

  animId: null,
  particles: [],
  floatingTexts: [],
};

function currentRound() {
  if (state.mode === "daily") {
    return state.daily.rounds[Math.min(state.roundIdx, state.daily.rounds.length - 1)];
  }
  return state.endlessRound;
}

function sliderFracFromValue(val, bounds) {
  const ratio = bounds.max / bounds.min;
  if (ratio <= 1) return 0.5;
  return clamp(Math.log(clamp(val, bounds.min, bounds.max) / bounds.min) / Math.log(ratio), 0, 1);
}

function valueFromSliderFrac(frac, bounds) {
  const raw = bounds.min * Math.pow(bounds.max / bounds.min, clamp(frac, 0, 1));
  return clamp(Math.round(raw), bounds.min, bounds.max);
}

// =========================================================================
// INITIALIZATION
// =========================================================================
function init() {
  state.daily = generateDailyRun(getTodayDateStr());
  state.endlessRound = generateEndlessRound(Math.random, "");
  state.guess = currentRound().sliderBounds.startValue;

  bindEvents();
  updateMuteUI();
  renderMain();
}

function bindEvents() {
  // Mode pills
  $("btn-mode-daily").addEventListener("click", () => {
    sound.playClick();
    if (state.mode === "daily" && state.phase !== "scorecard") return;
    state.mode = "daily";
    state.phase = state.dailyResults.length >= 5 ? "scorecard" : "guess";
    if (state.phase === "guess") {
      state.guess = currentRound().sliderBounds.startValue;
      state.lastResult = null;
    }
    renderMain();
  });

  $("btn-mode-endless").addEventListener("click", () => {
    sound.playClick();
    state.mode = "endless";
    if (!state.endlessRound) state.endlessRound = generateEndlessRound(Math.random, state.endlessPrevKey);
    state.phase = "guess";
    state.guess = state.endlessRound.sliderBounds.startValue;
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

  // Nudge buttons
  const nudge = (delta) => {
    if (state.phase !== "guess") return;
    sound.playClick();
    const b = currentRound().sliderBounds;
    setGuess(state.guess + delta, b);
  };
  $("nudge-neg-big").addEventListener("click", () => nudge(-currentRound().sliderBounds.bigStep));
  $("nudge-neg-small").addEventListener("click", () => nudge(-currentRound().sliderBounds.smallStep));
  $("nudge-pos-small").addEventListener("click", () => nudge(currentRound().sliderBounds.smallStep));
  $("nudge-pos-big").addEventListener("click", () => nudge(currentRound().sliderBounds.bigStep));

  // Click readout to type exact number
  $("guess-readout-btn").addEventListener("click", () => {
    if (state.phase !== "guess") return;
    $("guess-readout-btn").classList.add("hidden");
    const inp = $("guess-inline-input");
    inp.value = String(state.guess);
    inp.classList.remove("hidden");
    inp.focus();
    inp.select();
  });

  const commitInlineInput = () => {
    const inp = $("guess-inline-input");
    if (inp.classList.contains("hidden")) return;
    const v = Number(inp.value);
    inp.classList.add("hidden");
    $("guess-readout-btn").classList.remove("hidden");
    if (Number.isFinite(v) && v >= 1) {
      const b = currentRound().sliderBounds;
      setGuess(clamp(Math.round(v), 1, Math.max(b.max, 500000)), b);
    }
  };
  $("guess-inline-input").addEventListener("blur", commitInlineInput);
  $("guess-inline-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitInlineInput();
    } else if (e.key === "Escape") {
      $("guess-inline-input").classList.add("hidden");
      $("guess-readout-btn").classList.remove("hidden");
    }
  });

  // Slider
  $("guess-slider").addEventListener("input", (e) => {
    if (state.phase !== "guess") return;
    const b = currentRound().sliderBounds;
    const frac = Number(e.target.value) / 1000;
    state.guess = valueFromSliderFrac(frac, b);
    $("guess-readout-btn").textContent = fmtNum(state.guess);
  });

  // Fire!
  $("btn-send").addEventListener("click", triggerClash);

  // Next Round
  $("btn-next").addEventListener("click", () => {
    sound.playClick();
    advanceRound();
  });

  // Scorecard buttons
  $("btn-copy-score").addEventListener("click", copyDailyScore);
  $("btn-sc-endless").addEventListener("click", () => {
    sound.playClick();
    state.mode = "endless";
    state.endlessRound = generateEndlessRound(Math.random, state.endlessPrevKey);
    state.phase = "guess";
    state.guess = state.endlessRound.sliderBounds.startValue;
    renderMain();
  });
  $("btn-replay-daily").addEventListener("click", () => {
    sound.playClick();
    state.mode = "daily";
    state.dailyResults = [];
    state.roundIdx = 0;
    state.phase = "guess";
    state.guess = currentRound().sliderBounds.startValue;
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
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) return;
    if (e.key === "Enter") {
      if (state.phase === "guess") triggerClash();
      else if (state.phase === "reveal") advanceRound();
    }
  });

  window.addEventListener("resize", () => {
    sizeClashCanvas();
    if (state.nerdOpen && state.nerdTab === "round") drawNerdChart();
  });
}

function setGuess(val, bounds) {
  state.guess = clamp(Math.round(val), 1, Math.max(bounds.max, 500000));
  $("guess-readout-btn").textContent = fmtNum(state.guess);
  $("guess-slider").value = String(Math.round(sliderFracFromValue(state.guess, bounds) * 1000));
}

function updateMuteUI() {
  $("mute-icon").textContent = sound.isMuted() ? "🔇" : "🔊";
}

// =========================================================================
// MAIN STAGE RENDER
// =========================================================================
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
      : `ROUND ${state.roundIdx + 1} / 5`;
    $("score-plate").textContent = `SCORE: ${fmtNum(score)}`;
    $("day-subtitle").textContent = `DAILY #${state.daily.dayNumber} · ${state.daily.dateStr}`;
  } else {
    $("round-badge").textContent = `STREAK: ${state.endlessStreak}`;
    $("score-plate").textContent = `BEST: ${state.endlessBest}`;
    $("day-subtitle").textContent = "ENDLESS MUNITORUM DEPLOYMENT";
  }

  if (state.phase === "scorecard") {
    $("game-view").classList.add("hidden");
    $("scorecard-view").classList.remove("hidden");
    renderScorecard();
    return;
  }

  $("game-view").classList.remove("hidden");
  $("scorecard-view").classList.add("hidden");

  const r = currentRound();
  const atk = r.attacker;
  const tgt = r.target;
  const eng = r.engine;
  const w = eng.weapon;

  // Reset card animation classes cleanly
  const atkCard = $("attacker-card");
  const tgtCard = $("target-card");
  if (state.phase === "guess") {
    atkCard.className = "fighter-card";
    tgtCard.className = "fighter-card target-card";
  }

  // Render portraits
  $("attacker-portrait").innerHTML = renderPortraitSVG(atk.id, "L", `${state.mode}-${state.roundIdx}`);
  $("target-portrait").innerHTML = renderPortraitSVG(tgt.id, "R", `${state.mode}-${state.roundIdx}`);

  // Twist badge
  const tb = $("twist-badge");
  if (r.twistLabel) {
    tb.textContent = r.twistLabel;
    tb.classList.remove("hidden");
  } else {
    tb.classList.add("hidden");
  }

  // Minimal concise labels
  $("attacker-name").textContent = atk.name;
  const modeTxt = r.mode === "melee" ? "MELEE" : "RANGED";
  const shotsTxt = `${eng.attacksPerModel} ${eng.attacksPerModel === 1 ? (r.mode === "melee" ? "SWING" : "SHOT") : (r.mode === "melee" ? "SWINGS" : "SHOTS")}`;
  $("attacker-stats").textContent = `${modeTxt} · ${shotsTxt} · S${w.s}${w.ap > 0 ? ` AP-${w.ap}` : ""}${w.dmg !== "1" ? ` D${w.dmg}` : ""}`;

  $("target-name").textContent = tgt.name;
  const invTxt = tgt.invuln > 0 && !(tgt.invulnRangedOnly && r.mode === "melee") ? ` / ${tgt.invuln}++` : "";
  const fnpTxt = tgt.fnp > 0 ? ` · ${tgt.fnp}+++` : "";
  const dmgTag = tgt.dmgMod === "halve" ? " · ½D" : tgt.dmgMod === "minus1" ? " · -1D" : "";
  $("target-stats").textContent = `${eng.totalW} W · T${tgt.t} · ${tgt.sv}+${invTxt}${fnpTxt}${dmgTag}`;

  // Boss HP bar
  if (state.phase === "guess") {
    $("boss-hp-fill").style.width = "100%";
    $("boss-hp-text").textContent = `${eng.totalW} / ${eng.totalW} W`;
  }

  // Decks
  const isGuess = state.phase === "guess" || state.phase === "clashing";
  $("guess-deck").classList.toggle("hidden", !isGuess);
  $("reveal-deck").classList.toggle("hidden", state.phase !== "reveal");
  $("stamp-overlay").classList.toggle("hidden", state.phase !== "reveal");

  if (isGuess) {
    const b = r.sliderBounds;
    $("guess-prompt").textContent = tgt.models > 1
      ? `HOW MANY ${atk.plural.toUpperCase()} TO WIPE THEM OUT?`
      : `HOW MANY ${atk.plural.toUpperCase()} TO TAKE HIM DOWN?`;
    $("nudge-neg-big").textContent = `-${fmtNum(b.bigStep)}`;
    $("nudge-neg-small").textContent = `-${fmtNum(b.smallStep)}`;
    $("nudge-pos-small").textContent = `+${fmtNum(b.smallStep)}`;
    $("nudge-pos-big").textContent = `+${fmtNum(b.bigStep)}`;
    $("slider-min-label").textContent = fmtNum(b.min);
    $("slider-max-label").textContent = fmtNum(b.max);
    setGuess(state.guess, b);
    $("btn-send").disabled = state.phase === "clashing";
  }

  if (state.phase === "reveal" && state.lastResult) {
    renderReveal(r, state.lastResult, state.lastHobby);
  }

  if (state.nerdOpen) renderNerdDrawer();
}

function renderReveal(r, res, hobby) {
  const stamp = $("rubber-stamp");
  stamp.className = `rubber-stamp tier-${res.tier}`;
  $("stamp-main").textContent = res.stamp;
  $("stamp-sub").textContent = res.subtext;

  // Accuracy bar positions
  const b = r.sliderBounds;
  const minBar = Math.min(b.min, res.guess, res.exact);
  const maxBar = Math.max(b.max, res.guess, res.exact);
  const frac = (v) => clamp(Math.log(Math.max(1, v) / Math.max(1, minBar)) / Math.max(0.01, Math.log(Math.max(2, maxBar) / Math.max(1, minBar))), 0.04, 0.96) * 100;
  const gPct = frac(res.guess);
  const ePct = frac(res.exact);

  const left = Math.min(gPct, ePct);
  const width = Math.max(1, Math.abs(ePct - gPct));
  $("accuracy-span").style.left = `${left}%`;
  $("accuracy-span").style.width = `${width}%`;

  const pinG = $("pin-guess");
  const pinE = $("pin-exact");
  pinG.style.left = `${gPct}%`;
  pinE.style.left = `${ePct}%`;
  $("pin-guess-label").textContent = `YOU: ${fmtNum(res.guess)}`;
  $("pin-exact-label").textContent = `EXACT: ${fmtNum(res.exact)}`;

  // Avoid pin label collision when very close by staggering vertically
  if (Math.abs(gPct - ePct) < 22) {
    pinG.style.top = "-50px";
    pinG.querySelector(".acc-pin-stem").style.height = "46px";
  } else {
    pinG.style.top = "-26px";
    pinG.querySelector(".acc-pin-stem").style.height = "22px";
  }

  $("pts-badge").textContent = `+${fmtNum(res.points)} PTS`;

  // Torn parchment 3-stat receipt
  const unitLbl = res.exact === 1 ? r.attacker.shortName.toUpperCase() : r.attacker.plural.toUpperCase();
  $("receipt-stats").innerHTML = `
    <span class="receipt-stat">${fmtNum(res.exact)} ${unitLbl}</span>
    <span class="receipt-dot">&bull;</span>
    <span class="receipt-stat">${fmtUSD(hobby.usd)} PLASTIC</span>
    <span class="receipt-dot">&bull;</span>
    <span class="receipt-stat">${fmtHours(hobby.paintHours).toUpperCase()} PAINTING</span>
  `;

  let quip;
  if (res.tier === "bullseye") {
    quip = `"Textbook requisition. The Commissar sheds one proud tear."`;
  } else if (res.tier === "close") {
    quip = `"Close enough for Munitorum paperwork. Expect a modest medal."`;
  } else if (res.tier === "too_few") {
    quip = `"${r.target.retaliation}"`;
  } else {
    const wastedUSD = Math.max(0, Math.round((res.guess - res.exact) / r.attacker.boxSize) * r.attacker.boxPrice);
    quip = wastedUSD > 0
      ? `"Glorious overkill — you just vaporized ${fmtUSD(wastedUSD)} of extra plastic!"`
      : `"Glorious overkill. Nothing remains but brass shells and tinnitus."`;
  }
  $("receipt-quip").textContent = quip;

  $("btn-next").textContent = state.mode === "daily" && state.roundIdx >= 4
    ? "VIEW SCORECARD →"
    : "NEXT ROUND →";
}

// =========================================================================
// 2D PORTRAIT CLASH ANIMATION
// =========================================================================
function sizeClashCanvas() {
  const canvas = $("clash-canvas");
  const frame = $("arena-frame");
  if (!canvas || !frame) return { w: 0, h: 0 };
  const rect = frame.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w: rect.width, h: rect.height };
}

function triggerClash() {
  if (state.phase !== "guess") return;
  const r = currentRound();
  const res = scoreGuess(state.guess, r.exact);
  const hobby = computeHobbyStats(r.exact, r.attacker, r.target, r.engine, r.mode, state.paintPace);

  // Expected damage fraction achieved by the user's guess
  const ratio = state.guess / r.exact;
  const killed = ratio >= 0.92; // bullseye or overkill visually finishes boss
  const remHP = killed ? 0 : Math.max(1, Math.round(r.engine.totalW * (1 - clamp(ratio, 0.04, 0.9))));

  state.phase = "clashing";
  state.lastResult = res;
  state.lastHobby = hobby;
  $("btn-send").disabled = true;

  // Record results
  if (state.mode === "daily") {
    state.dailyResults[state.roundIdx] = { round: r, result: res, hobby };
  } else {
    state.endlessPrevKey = `${r.attackerId}:${r.targetId}`;
    if (res.tier === "bullseye" || res.tier === "close") {
      state.endlessStreak += 1;
      if (state.endlessStreak > state.endlessBest) {
        state.endlessBest = state.endlessStreak;
        try { localStorage.setItem(BEST_STREAK_KEY, String(state.endlessBest)); } catch {}
      }
    } else {
      state.endlessStreak = 0;
    }
  }

  // Launch 2D projectile clash canvas
  const { w, h } = sizeClashCanvas();
  const frameRect = $("arena-frame").getBoundingClientRect();
  const aRect = $("attacker-card").getBoundingClientRect();
  const tRect = $("target-card").getBoundingClientRect();
  const startX = aRect.right - frameRect.left - 18;
  const startY = aRect.top - frameRect.top + aRect.height * 0.46;
  const endX = tRect.left - frameRect.left + 26;
  const endY = tRect.top - frameRect.top + tRect.height * 0.46;

  const projType = r.attacker.projectile || "lasbeam";
  const projCount = clamp(Math.round(14 + Math.log10(Math.max(10, state.guess)) * 12), 14, 52);
  const t0 = performance.now();
  const clashDur = 1150;

  state.particles = [];
  state.floatingTexts = [];
  for (let i = 0; i < projCount; i++) {
    const delay = Math.random() * 680;
    state.particles.push({
      kind: projType,
      x0: startX - Math.random() * 20,
      y0: startY + (Math.random() - 0.5) * (aRect.height * 0.62),
      x1: endX + Math.random() * (tRect.width * 0.55),
      y1: endY + (Math.random() - 0.5) * (tRect.height * 0.55),
      start: t0 + delay,
      dur: 220 + Math.random() * 140,
      color: r.attacker.accent || "#C8322B",
      rot: Math.random() * Math.PI * 2,
      hitDone: false,
    });
  }

  $("attacker-card").classList.add("atk-lunge");
  sound.playVolley(projType, Math.round(projCount / 3));

  const frame = $("arena-frame");
  let hpShown = r.engine.totalW;
  let climaxDone = false;

  if (state.animId) cancelAnimationFrame(state.animId);

  const canvas = $("clash-canvas");
  const ctx = canvas.getContext("2d");

  const tick = (now) => {
    const elapsed = now - t0;
    ctx.clearRect(0, 0, w, h);

    // Draw projectiles in flight
    for (const p of state.particles) {
      const u = (now - p.start) / p.dur;
      if (u < 0) continue;
      if (u <= 1) {
        const x = p.x0 + (p.x1 - p.x0) * u;
        const y = p.y0 + (p.y1 - p.y0) * u + (p.kind === "shovel" ? -Math.sin(u * Math.PI) * 34 : 0);

        ctx.save();
        if (p.kind === "lasbeam" || p.kind === "gauss" || p.kind === "plasma") {
          const tailX = p.x0 + (p.x1 - p.x0) * Math.max(0, u - 0.24);
          const tailY = p.y0 + (p.y1 - p.y0) * Math.max(0, u - 0.24);
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(x, y);
          ctx.strokeStyle = p.kind === "lasbeam" ? "#ff4d42" : p.kind === "gauss" ? "#58C472" : "#60A5FA";
          ctx.lineWidth = p.kind === "gauss" ? 4 : 3;
          ctx.lineCap = "round";
          ctx.stroke();
        } else if (p.kind === "shovel") {
          ctx.translate(x, y);
          ctx.rotate(p.rot + u * 11);
          ctx.strokeStyle = "#D4A843";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-10, 0);
          ctx.lineTo(4, 0);
          ctx.stroke();
          ctx.fillStyle = "#B8C0CC";
          ctx.beginPath();
          ctx.moveTo(4, -5);
          ctx.lineTo(13, 0);
          ctx.lineTo(4, 5);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = p.kind === "bio" ? "#d672b6" : p.kind === "spear" ? "#e8c266" : "#f2e0a5";
          ctx.strokeStyle = "#171614";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(x, y, 7, 3.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      } else if (!p.hitDone) {
        p.hitDone = true;
        // Impact flash particle + occasional floating text
        if (Math.random() < 0.22 && state.floatingTexts.length < 10) {
          const isSaved = !killed && Math.random() < 0.45;
          state.floatingTexts.push({
            text: isSaved ? (r.target.fnp > 0 && Math.random() < 0.4 ? "FNP!" : "PING!") : `-${Math.max(1, Math.round(r.engine.evDmgPerUnsaved))}`,
            x: p.x1,
            y: p.y1 - 8,
            color: isSaved ? "#D4A843" : "#ff5f56",
            start: now,
            dur: 620,
          });
        }
        // Burst ring
        ctx.beginPath();
        ctx.arc(p.x1, p.y1, 10, 0, Math.PI * 2);
        ctx.fillStyle = "#FFE066";
        ctx.fill();
      }
    }

    // Drain HP bar smoothly over clash duration
    const hpProgress = clamp(elapsed / clashDur, 0, 1);
    const curHp = Math.round(r.engine.totalW - (r.engine.totalW - remHP) * hpProgress);
    if (curHp !== hpShown) {
      hpShown = curHp;
      $("boss-hp-fill").style.width = `${(curHp / r.engine.totalW) * 100}%`;
      $("boss-hp-text").textContent = `${curHp} / ${r.engine.totalW} W`;
    }

    if (elapsed > 260 && !$("target-card").classList.contains("tgt-hit") && !climaxDone) {
      $("target-card").classList.add("tgt-hit");
    }

    // Floating damage/ping pops
    ctx.font = "800 14px 'JetBrains Mono', ui-monospace, monospace";
    ctx.textAlign = "center";
    for (const ft of state.floatingTexts) {
      const fu = (now - ft.start) / ft.dur;
      if (fu < 0 || fu > 1) continue;
      ctx.globalAlpha = 1 - fu;
      ctx.fillStyle = "#171614";
      ctx.fillText(ft.text, ft.x + 1.5, ft.y - fu * 36 + 1.5);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y - fu * 36);
      ctx.globalAlpha = 1;
    }

    // Climax effect!
    if (!climaxDone && elapsed >= clashDur) {
      climaxDone = true;
      $("target-card").classList.remove("tgt-hit");
      $("attacker-card").classList.remove("atk-lunge");
      $("boss-hp-fill").style.width = `${(remHP / r.engine.totalW) * 100}%`;
      $("boss-hp-text").textContent = `${remHP} / ${r.engine.totalW} W`;

      if (killed) {
        $("target-card").classList.add("tgt-dead");
        frame.classList.add("shake-lg");
        sound.playExplosion();
        // Raining dollar bills on overkill!
        if (res.tier === "overkill") {
          for (let i = 0; i < 20; i++) {
            state.floatingTexts.push({
              text: "$",
              x: w * 0.25 + Math.random() * w * 0.5,
              y: h * 0.15 + Math.random() * h * 0.3,
              color: "#58C472",
              start: now + i * 25,
              dur: 850,
            });
          }
        }
      } else {
        $("target-card").classList.add("tgt-swipe");
        $("attacker-card").classList.add("atk-knockback");
        frame.classList.add("shake-sm");
        sound.playCounterSwipe();
      }
      setTimeout(() => {
        frame.classList.remove("shake-sm", "shake-lg");
        state.phase = "reveal";
        sound.playStamp(res.tier);
        renderMain();
      }, 420);
    }

    if (elapsed < clashDur + 460) {
      state.animId = requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, w, h);
      state.animId = null;
    }
  };

  state.animId = requestAnimationFrame(tick);
}

function advanceRound() {
  if (state.mode === "daily") {
    if (state.roundIdx >= 4) {
      state.phase = "scorecard";
    } else {
      state.roundIdx += 1;
      state.phase = "guess";
      state.guess = currentRound().sliderBounds.startValue;
      state.lastResult = null;
    }
  } else {
    state.endlessRound = generateEndlessRound(Math.random, state.endlessPrevKey);
    state.phase = "guess";
    state.guess = state.endlessRound.sliderBounds.startValue;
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
  const rank = getRankForScore(total, 5000);
  const emojis = results.map((r) => r.result.emoji).join("");

  $("sc-header").textContent = `DAILY #${state.daily.dayNumber} COMPLETE · ${state.daily.dateStr}`;
  $("sc-total").textContent = `${fmtNum(total)} / 5,000`;
  $("sc-rank").textContent = rank.title;
  $("sc-rank-quip").textContent = `"${rank.quip}"`;
  $("sc-emojis").textContent = emojis;

  $("sc-list").innerHTML = results.map((item, idx) => `
    <div class="scorecard-row">
      <span style="font-size:1.15rem;">${item.result.emoji}</span>
      <div>
        <strong>R${idx + 1}: ${item.round.attacker.shortName} vs ${item.round.target.shortName}</strong>
        <span style="color:var(--muted); font-size:0.75rem;">${item.round.twistLabel ? ` [${item.round.twistLabel}]` : ""}</span>
      </div>
      <span class="font-mono-num" style="color:var(--muted);">${fmtNum(item.result.guess)} / ${fmtNum(item.result.exact)}</span>
      <span class="font-mono-num" style="color:var(--brass-bright); font-weight:700;">+${item.result.points}</span>
    </div>
  `).join("");
}

function copyDailyScore() {
  const results = state.dailyResults.slice(0, 5);
  const total = results.reduce((s, r) => s + r.result.points, 0);
  const rank = getRankForScore(total, 5000);
  const emojis = results.map((r) => r.result.emoji).join("");
  const text = [
    `Guess How Many? (40k) — Daily #${state.daily.dayNumber}`,
    `${emojis}  ${fmtNum(total)} / 5,000`,
    `Rank: ${rank.title}`,
    `https://evan-freeman.github.io/how-many-guardsmen/`,
  ].join("\n");

  const done = () => {
    $("btn-copy-score").textContent = "COPIED! ✓";
    setTimeout(() => { $("btn-copy-score").textContent = "COPY SCORE"; }, 1800);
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
// HIDDEN NERD MODE DRAWER (ROUND MATH + SANDBOX LAB)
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

function renderRoundMathTab() {
  const container = $("panel-round-math");
  const r = currentRound();
  if (state.phase === "guess" || state.phase === "clashing") {
    container.innerHTML = `
      <div class="sealed-card">
        <div class="wax-seal" aria-hidden="true">☠</div>
        <div class="font-display" style="font-size:1.35rem; color:var(--brass);">INQUISITORIAL SEAL ACTIVE</div>
        <p style="margin:0; font-size:0.86rem; color:var(--muted); max-width:340px;">
          Exact MathHammer for this round is redacted until you lock in your guess! Switch to <strong>Sandbox Lab</strong> anytime to experiment freely.
        </p>
        <button id="btn-seal-to-lab" type="button" class="drawer-tab active">Open Sandbox Lab</button>
      </div>
    `;
    $("btn-seal-to-lab").addEventListener("click", () => {
      state.nerdTab = "sandbox";
      renderNerdDrawer();
    });
    return;
  }

  const eng = r.engine;
  const atk = r.attacker;
  const tgt = r.target;
  const hobby = computeHobbyStats(r.exact, atk, tgt, eng, r.mode, state.paintPace);
  const n50 = eng.solveConfidence(0.5);
  const n80 = eng.solveConfidence(0.8);
  const n95 = eng.solveConfidence(0.95);
  const n99 = eng.solveConfidence(0.99);

  const funnel = [
    { label: `Hits (${eng.hitReq}+)`, p: eng.pAnyHit, color: "#D4A843" },
    { label: `Wounds (${eng.woundReq}+)`, p: eng.evWoundsTotal, color: "#E07B2C" },
    { label: `Unsaved (${eng.effSv > 6 ? "No sv" : eng.effSv + "+" + (eng.usedInvuln ? " inv" : "")})`, p: eng.evUnsaved, color: "#C8322B" },
    { label: `Past FNP (${tgt.fnp > 0 ? tgt.fnp + "+++" : "None"})`, p: eng.evDmgPerShot, color: "#58C472" },
  ];

  container.innerHTML = `
    <div class="nerd-card">
      <h3>Single-Shot Survival Funnel &bull; ${Number.isFinite(eng.shotsPerWound) ? eng.shotsPerWound.toFixed(1) : "∞"} shots/wound</h3>
      ${funnel.map((st, idx) => {
        const base = Math.max(0.01, eng.pAnyHit);
        const wPct = st.p <= 0 ? 0 : idx === 0 ? Math.min(100, st.p * 100) : Math.max(3, Math.min(100, Math.sqrt(st.p / base) * (eng.pAnyHit * 100)));
        return `
          <div class="funnel-row">
            <div style="display:flex; justify-content:space-between;">
              <span style="color:var(--muted);">${st.label}</span>
              <span class="font-mono-num">${idx === 3 ? (st.p * 100).toFixed(2) + "% D" : fmtPct(st.p)}</span>
            </div>
            <div class="funnel-bar"><div class="funnel-fill" style="width:${wPct}%; background:${st.color};"></div></div>
          </div>`;
      }).join("")}
    </div>

    <div class="nerd-card">
      <h3>Exact Kill Confidence Thresholds</h3>
      <div class="conf-grid font-mono-num">
        <div class="conf-cell"><div style="color:var(--muted);">Mean</div><strong>${fmtNum(eng.meanModels)}</strong></div>
        <div class="conf-cell"><div style="color:var(--muted);">50%</div><strong>${fmtNum(n50)}</strong></div>
        <div class="conf-cell"><div style="color:var(--muted);">80%</div><strong style="color:var(--brass-bright);">${fmtNum(n80)}</strong></div>
        <div class="conf-cell"><div style="color:var(--muted);">95%</div><strong style="color:var(--auspex);">${fmtNum(n95)}</strong></div>
        <div class="conf-cell"><div style="color:var(--muted);">99%</div><strong style="color:var(--crimson-bright);">${fmtNum(n99)}</strong></div>
      </div>
    </div>

    <div class="nerd-card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <h3>Absurd Hobby Logistics</h3>
        <div class="pace-btns">
          ${Object.entries(PAINT_PACES).map(([k, v]) => `<button type="button" class="pace-btn ${state.paintPace === k ? "active" : ""}" data-pace="${k}">${v.label.split(" ")[0]}</button>`).join("")}
        </div>
      </div>
      <div class="hobby-grid font-mono-num">
        <div class="hobby-box"><div style="color:var(--muted);">Plastic Cost</div><strong>${fmtUSD(hobby.usd)}</strong> (${fmtNum(hobby.boxes)} boxes)</div>
        <div class="hobby-box"><div style="color:var(--muted);">Dice Buckets</div><strong>${fmtNum(hobby.totalDice)} D6</strong> (${hobby.buckets.toFixed(2)}× 5-gal)</div>
        <div class="hobby-box"><div style="color:var(--muted);">Painting &amp; Wash</div><strong>${fmtHours(hobby.paintHours)}</strong> · ${fmtNum(hobby.nulnPots)} Nuln Oil</div>
        <div class="hobby-box"><div style="color:var(--muted);">Range Fit (${hobby.rangeRingIn.toFixed(0)}")</div><strong style="color:${hobby.fitsInRange ? "var(--auspex)" : "var(--crimson-bright)"};">${hobby.fitsInRange ? "FITS" : "NO FIT"}</strong> (max ${fmtNum(hobby.maxFitModels)})</div>
      </div>
    </div>

    <div class="nerd-card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <h3>Exact Probability Chart</h3>
        <div class="pace-btns">
          <button id="nc-curve" type="button" class="pace-btn ${state.nerdChartTab === "curve" ? "active" : ""}">Kill Curve</button>
          <button id="nc-pmf" type="button" class="pace-btn ${state.nerdChartTab === "pmf" ? "active" : ""}">Damage PMF</button>
        </div>
      </div>
      <div class="nerd-canvas-wrap"><canvas id="nerd-chart-canvas"></canvas></div>
    </div>
  `;

  container.querySelectorAll("[data-pace]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.paintPace = btn.dataset.pace;
      renderRoundMathTab();
    });
  });
  $("nc-curve").addEventListener("click", () => {
    state.nerdChartTab = "curve";
    renderRoundMathTab();
  });
  $("nc-pmf").addEventListener("click", () => {
    state.nerdChartTab = "pmf";
    renderRoundMathTab();
  });

  drawNerdChart();
}

function drawNerdChart() {
  const canvas = $("nerd-chart-canvas");
  if (!canvas) return;
  const r = currentRound();
  const eng = r.engine;
  const rect = canvas.parentElement.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);

  const pad = { l: 42, r: 18, t: 14, b: 28 };
  const plotW = Math.max(40, rect.width - pad.l - pad.r);
  const plotH = Math.max(40, rect.height - pad.t - pad.b);

  ctx.font = "11px 'JetBrains Mono', ui-monospace, monospace";
  if (state.nerdChartTab === "curve") {
    const n95 = eng.solveConfidence(0.95);
    const xMax = Math.max(5, Math.ceil(Math.max(n95 * 1.15, (state.lastResult?.guess || r.exact) * 1.1)));
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const p of [0, 0.5, 1]) {
      const y = pad.t + plotH * (1 - p);
      ctx.strokeStyle = "#2d323c";
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + plotW, y); ctx.stroke();
      ctx.fillStyle = "#a6a094";
      ctx.fillText(Math.round(p * 100) + "%", pad.l - 6, y);
    }
    const steps = 60;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t + plotH);
    for (let i = 0; i <= steps; i++) {
      const n = Math.round((i / steps) * xMax);
      ctx.lineTo(pad.l + (n / xMax) * plotW, pad.t + plotH * (1 - eng.killProb(n)));
    }
    ctx.lineTo(pad.l + plotW, pad.t + plotH);
    ctx.closePath();
    ctx.fillStyle = "rgba(212, 168, 67, 0.16)";
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const n = Math.round((i / steps) * xMax);
      const x = pad.l + (n / xMax) * plotW;
      const y = pad.t + plotH * (1 - eng.killProb(n));
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#D4A843";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Mark exact mean
    const ex = pad.l + clamp(r.exact / xMax, 0, 1) * plotW;
    const ey = pad.t + plotH * (1 - eng.killProb(r.exact));
    ctx.fillStyle = "#58C472";
    ctx.beginPath(); ctx.arc(ex, ey, 4.5, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#a6a094";
    ctx.textBaseline = "top";
    for (let i = 0; i <= 4; i++) {
      const v = Math.round((i / 4) * xMax);
      ctx.textAlign = i === 0 ? "left" : i === 4 ? "right" : "center";
      ctx.fillText(fmtNum(v), pad.l + (i / 4) * plotW, pad.t + plotH + 6);
    }
  } else {
    const dist = eng.dmgDistribution(r.exact);
    const totalW = eng.totalW;
    const bins = [];
    if (totalW <= 26) {
      for (let k = 0; k <= totalW; k++) bins.push({ lbl: k === totalW ? `${k}+` : `${k}`, p: dist[k], kill: k === totalW });
    } else {
      const step = Math.ceil(totalW / 20);
      for (let s = 0; s < totalW; s += step) {
        let sum = 0;
        for (let k = s; k < Math.min(totalW, s + step); k++) sum += dist[k];
        bins.push({ lbl: `${s}`, p: sum, kill: false });
      }
      bins.push({ lbl: `${totalW}+`, p: dist[totalW], kill: true });
    }
    const maxP = Math.max(0.05, ...bins.map((b) => b.p));
    const yMax = Math.min(1, maxP * 1.15);
    const slot = plotW / bins.length;
    const bw = Math.max(2, slot * 0.78);
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    for (const frac of [0, 0.5, 1]) {
      const y = pad.t + plotH * (1 - frac);
      ctx.strokeStyle = "#2d323c";
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + plotW, y); ctx.stroke();
      ctx.fillStyle = "#a6a094";
      ctx.fillText(Math.round(frac * yMax * 100) + "%", pad.l - 6, y);
    }
    const every = Math.max(1, Math.ceil(bins.length / 5));
    ctx.textBaseline = "top";
    bins.forEach((b, i) => {
      const x = pad.l + i * slot + (slot - bw) / 2;
      const h = (b.p / yMax) * plotH;
      ctx.fillStyle = b.kill ? "#58C472" : "#C8322B";
      ctx.fillRect(x, pad.t + plotH - h, bw, h);
      const nearEnd = !b.kill && (bins.length - 1 - i) < Math.max(2, Math.ceil(every * 0.75));
      if ((i % every === 0 && !nearEnd) || b.kill) {
        ctx.fillStyle = b.kill ? "#58C472" : "#a6a094";
        ctx.textAlign = b.kill ? "right" : i === 0 ? "left" : "center";
        ctx.fillText(b.lbl, b.kill ? x + bw : i === 0 ? x : x + bw / 2, pad.t + plotH + 6);
      }
    });
  }
}

function renderSandboxTab() {
  const lab = state.lab;
  const atk = ATTACKERS.find((a) => a.id === lab.atkId) || ATTACKERS[0];
  const tgt = TARGETS.find((t) => t.id === lab.tgtId) || TARGETS[0];
  const eng = buildEngine(atk, tgt, lab.mode, lab.mods);
  const confObj = CONF_MODES.find((c) => c.key === lab.conf) || CONF_MODES[0];
  const models = confObj.q === null ? eng.meanModels : eng.solveConfidence(confObj.q);
  const hobby = computeHobbyStats(models, atk, tgt, eng, lab.mode, state.paintPace);

  const w = lab.mode === "ranged" ? atk.ranged : atk.melee;
  const hasRf = lab.mode === "ranged" && w.rf > 0;
  const modList = [
    { key: "rf", label: `Rapid Fire (+${w.rf}A)`, active: lab.mods.rf && hasRf, disabled: !hasRf },
    { key: "frfsrf", label: "FRFSRF (+1A)", active: lab.mods.frfsrf && hasRf, disabled: !hasRf },
    { key: "takeAim", label: "Take Aim (+1 Hit)", active: lab.mods.takeAim, disabled: false },
    { key: "lethal", label: "Lethal Hits", active: lab.mods.lethal || eng.innateLethal, disabled: eng.innateLethal },
    { key: "sustained", label: "Sustained 1", active: lab.mods.sustained, disabled: false },
    { key: "rr1", label: "RR 1s Hit", active: lab.mods.rerollHit === "ones", disabled: false },
    { key: "rrAll", label: "Full RR Hit", active: lab.mods.rerollHit === "all", disabled: false },
    { key: "twinLinked", label: "Twin-Linked", active: lab.mods.twinLinked, disabled: false },
    { key: "devWounds", label: "Dev Wounds", active: lab.mods.devWounds, disabled: false },
    { key: "cover", label: "Cover", active: lab.mods.cover && lab.mode === "ranged", disabled: lab.mode !== "ranged" },
  ];

  const rows = ATTACKERS.map((a) => {
    const e = buildEngine(a, tgt, lab.mode, lab.mods);
    const m = confObj.q === null ? e.meanModels : e.solveConfidence(confObj.q);
    const h = computeHobbyStats(m, a, tgt, e, lab.mode, state.paintPace);
    return { id: a.id, name: a.shortName, models: m, usd: h.usd, paint: h.paintHours };
  }).sort((x, y) => {
    const d = lab.sortAsc ? 1 : -1;
    if (lab.sortCol === "name") return x.name.localeCompare(y.name) * d;
    return (x[lab.sortCol] - y[lab.sortCol]) * d;
  });

  const panel = $("panel-sandbox");
  panel.innerHTML = `
    <div class="nerd-card">
      <h3>Unrestricted MathHammer Lab</h3>
      <div class="lab-row">
        <select id="lab-atk" class="nerd-select">${ATTACKERS.map((a) => `<option value="${a.id}" ${a.id === lab.atkId ? "selected" : ""}>${a.name}</option>`).join("")}</select>
        <select id="lab-tgt" class="nerd-select">${TARGETS.map((t) => `<option value="${t.id}" ${t.id === lab.tgtId ? "selected" : ""}>${t.name}</option>`).join("")}</select>
      </div>
      <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; align-items:center;">
        <div class="pace-btns">
          <button id="lab-ranged" type="button" class="pace-btn ${lab.mode === "ranged" ? "active" : ""}">Shooting</button>
          <button id="lab-melee" type="button" class="pace-btn ${lab.mode === "melee" ? "active" : ""}">Bayonets!</button>
        </div>
        <div class="pace-btns">
          ${CONF_MODES.map((c) => `<button type="button" data-lconf="${c.key}" class="pace-btn ${lab.conf === c.key ? "active" : ""}">${c.label}</button>`).join("")}
        </div>
      </div>
      <div class="mod-pills">
        ${modList.map((m) => `<button type="button" data-lmod="${m.key}" ${m.disabled ? "disabled" : ""} class="nerd-mod-pill ${m.active ? "active" : ""}">${m.label}</button>`).join("")}
      </div>
    </div>

    <div class="nerd-card font-mono-num" style="text-align:center;">
      <div class="font-display" style="font-size:2.1rem; color:var(--brass-bright); line-height:1;">${fmtNum(models)} ${models === 1 ? atk.shortName : atk.plural}</div>
      <div style="font-size:0.78rem; color:var(--muted);">
        ${fmtUSD(hobby.usd)} &bull; ${fmtNum(hobby.totalDice)} D6 &bull; ${fmtHours(hobby.paintHours)} &bull; ${fmtPct(eng.killProb(models))} kill
      </div>
    </div>

    <div class="nerd-card">
      <h3>All Attackers vs. ${tgt.shortName}</h3>
      <table class="cmp-table font-mono-num">
        <thead>
          <tr>
            <th data-lsort="name">Unit</th>
            <th class="num" data-lsort="models">Models</th>
            <th class="num" data-lsort="usd">USD</th>
            <th class="num" data-lsort="paint">Paint</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((r) => `
            <tr data-pick="${r.id}" style="cursor:pointer; ${r.id === lab.atkId ? "color:var(--brass-bright); font-weight:700;" : ""}">
              <td style="font-family:Inter, sans-serif;">${r.name}</td>
              <td class="num">${fmtNum(r.models)}</td>
              <td class="num">${fmtUSD(r.usd)}</td>
              <td class="num">${fmtHours(r.paint)}</td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>
  `;

  $("lab-atk").addEventListener("change", (e) => { lab.atkId = e.target.value; renderSandboxTab(); });
  $("lab-tgt").addEventListener("change", (e) => { lab.tgtId = e.target.value; renderSandboxTab(); });
  $("lab-ranged").addEventListener("click", () => { lab.mode = "ranged"; renderSandboxTab(); });
  $("lab-melee").addEventListener("click", () => { lab.mode = "melee"; lab.mods.rf = false; lab.mods.frfsrf = false; lab.mods.cover = false; renderSandboxTab(); });
  panel.querySelectorAll("[data-lconf]").forEach((b) => b.addEventListener("click", () => { lab.conf = b.dataset.lconf; renderSandboxTab(); }));
  panel.querySelectorAll("[data-lmod]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.lmod;
    if (k === "rr1") lab.mods.rerollHit = lab.mods.rerollHit === "ones" ? "none" : "ones";
    else if (k === "rrAll") lab.mods.rerollHit = lab.mods.rerollHit === "all" ? "none" : "all";
    else lab.mods[k] = !lab.mods[k];
    renderSandboxTab();
  }));
  panel.querySelectorAll("[data-lsort]").forEach((th) => th.addEventListener("click", () => {
    const c = th.dataset.lsort;
    if (lab.sortCol === c) lab.sortAsc = !lab.sortAsc;
    else { lab.sortCol = c; lab.sortAsc = true; }
    renderSandboxTab();
  }));
  panel.querySelectorAll("[data-pick]").forEach((tr) => tr.addEventListener("click", () => {
    lab.atkId = tr.dataset.pick;
    renderSandboxTab();
  }));
}

init();
