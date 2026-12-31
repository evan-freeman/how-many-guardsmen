// 11th-edition (Core Rules v1.7) MathHammer live tumbling D6 felt dice tray.
// Uses actual weapon evaluation profiles (BS/WS, Wound req, Anti-, Lethal, Sustained,
// Twin-Linked, Devastating Wounds, armor/invuln save) from duel.funnels.
import { sound } from "./audio.js";

const PIPS = {
  1: [[0, 0]],
  2: [[-0.27, -0.27], [0.27, 0.27]],
  3: [[-0.27, -0.27], [0, 0], [0.27, 0.27]],
  4: [[-0.27, -0.27], [0.27, -0.27], [-0.27, 0.27], [0.27, 0.27]],
  5: [[-0.27, -0.27], [0.27, -0.27], [0, 0], [-0.27, 0.27], [0.27, 0.27]],
  6: [[-0.27, -0.29], [0.27, -0.29], [-0.27, 0], [0.27, 0], [-0.27, 0.29], [0.27, 0.29]],
};

function d6() {
  return Math.floor(Math.random() * 6) + 1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createDiceTray(els) {
  const {
    panel,
    canvas,
    titleEl,
    phaseEl,
    hitsEl,
    woundsEl,
    savesEl,
    dmgEl,
    btnReroll,
    btnFlip,
  } = els;

  const ctx = canvas.getContext("2d");
  let W = 680;
  let H = 74;
  let dice = [];
  let animId = null;
  let rollToken = 0;
  let currentMatch = null;
  let currentSideKey = "A";
  let currentEval = null;
  let rawDiceTotal = 0;
  let phase = "idle";
  let phaseWatermark = "";
  let buttonsLocked = false;

  function getInset(w = W) {
    return w < 460 ? 5 : 6;
  }

  function gridMetrics(count, w = W, h = H) {
    const safeCount = Math.max(1, count);
    const inset = getInset(w);
    const padX = inset + 8;
    const padY = inset + 4;
    const gap = w < 460 ? 4 : 6;
    const usableW = Math.max(22, w - padX * 2);
    const usableH = Math.max(22, h - padY * 2);
    const oneRowSize = Math.floor((usableW - (safeCount - 1) * gap) / safeCount);
    if (oneRowSize >= 22) {
      const s = Math.min(w < 460 ? 28 : 34, usableH, oneRowSize);
      return { inset, padX, padY, gap, s, cols: safeCount, rows: 1 };
    }
    const cols = Math.ceil(safeCount / 2);
    const s = Math.max(
      18,
      Math.min(
        24,
        Math.floor((usableH - gap) / 2),
        Math.floor((usableW - (cols - 1) * gap) / cols)
      )
    );
    return { inset, padX, padY, gap, s, cols, rows: Math.ceil(safeCount / cols) };
  }

  function sizeCanvas() {
    if (!panel || panel.classList.contains("hidden")) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    W = Math.max(260, Math.floor(rect.width));
    const mathOn = typeof document !== "undefined" && document.body?.classList.contains("math-mode");
    H = W < 460 ? (mathOn ? 62 : 58) : (mathOn && window.innerHeight > 780 ? 74 : 64);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (dice.length > 0 && phase === "done") {
      const targets = layoutGrid(dice.length);
      dice.forEach((d, i) => {
        d.x = targets[i].tx;
        d.y = targets[i].ty;
        d.tx = targets[i].tx;
        d.ty = targets[i].ty;
      });
    }
    draw();
  }

  function dieSize(count) {
    return gridMetrics(count, W, H).s;
  }

  function layoutGrid(count) {
    const { padX, padY, gap, s, cols, rows } = gridMetrics(count, W, H);
    const gridW = cols * s + (cols - 1) * gap;
    const gridH = rows * s + (rows - 1) * gap;
    const startX = (W - gridW) / 2 + s / 2;
    const startY = (H - gridH) / 2 + s / 2;
    const maxJitX = Math.max(0, Math.min(1, (W - padX * 2 - gridW) / 2));
    const maxJitY = Math.max(0, Math.min(1, (H - padY * 2 - gridH) / 2));

    const out = [];
    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      out.push({
        tx: startX + c * (s + gap) + (Math.random() - 0.5) * 2 * maxJitX,
        ty: startY + r * (s + gap) + (Math.random() - 0.5) * 2 * maxJitY,
      });
    }
    return out;
  }

  function clearAnim() {
    rollToken += 1;
    if (animId) {
      cancelAnimationFrame(animId);
      animId = null;
    }
  }

  function cancel() {
    clearAnim();
    if (phase !== "done") {
      phase = "idle";
      phaseWatermark = "";
      if (panel && !panel.classList.contains("hidden") && dice.length > 0) {
        draw();
      }
    }
  }

  function hide() {
    clearAnim();
    dice = [];
    phase = "idle";
    phaseWatermark = "";
    currentMatch = null;
    currentEval = null;
    panel.classList.add("hidden");
  }

  function setControlsLocked(locked) {
    buttonsLocked = locked;
    if (btnReroll) btnReroll.disabled = locked || !currentMatch;
    if (btnFlip) btnFlip.disabled = locked || !currentMatch;
  }

  function getActiveSideKey() {
    return currentSideKey;
  }

  function draw() {
    const { inset, s } = gridMetrics(dice.length || 1, W, H);
    // Wooden rail outer border
    ctx.fillStyle = "#3a2a1b";
    ctx.fillRect(0, 0, W, H);
    // Inner felt bed
    const g = ctx.createRadialGradient(W / 2, H / 2, 12, W / 2, H / 2, W * 0.62);
    g.addColorStop(0, "#1d382c");
    g.addColorStop(1, "#11221a");
    ctx.fillStyle = g;
    roundRect(ctx, inset, inset, W - inset * 2, H - inset * 2, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(212,168,67,0.28)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Subtle felt phase watermark while actively rolling/resolving (hidden once settled/cancelled for max pip contrast)
    if (phaseWatermark && phase !== "done" && phase !== "idle") {
      ctx.save();
      const wmAlpha = phase === "rolling" ? 0.055 : 0.04;
      ctx.fillStyle = `rgba(242,234,215,${wmAlpha})`;
      ctx.font = `800 ${Math.max(13, Math.min(20, Math.floor(H * 0.28)))}px 'Oswald', Impact, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(phaseWatermark, W / 2, H / 2);
      ctx.restore();
    }

    for (const d of dice) {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle);
      const sc = 1 + d.pop * 0.17;
      ctx.scale(sc, sc);

      let face = "#f2ead9";
      let pip = "#1a1714";
      let border = "rgba(0,0,0,0.4)";
      let alpha = 1;
      let glow = null;

      if (d.state === "miss") {
        alpha = 0.24;
        face = "#66686c";
        pip = "#222";
      } else if (d.state === "hit") {
        face = "#fdf4d7";
        border = "#eab349";
        glow = "rgba(234,179,73,0.45)";
      } else if (d.state === "lethal") {
        face = "#256436";
        pip = "#eaffef";
        border = "#58c472";
        glow = "rgba(88,196,114,0.75)";
      } else if (d.state === "wound") {
        face = "#ffe4df";
        pip = "#8c1d18";
        border = "#d9382f";
        glow = "rgba(217,56,47,0.45)";
      } else if (d.state === "crit") {
        face = "#b9221c";
        pip = "#fff7e6";
        border = "#ffd080";
        glow = "rgba(255,95,70,0.82)";
      } else if (d.state === "dev") {
        face = "#5b21b6";
        pip = "#fef3c7";
        border = "#ffd080";
        glow = "rgba(167,139,250,0.82)";
      } else if (d.state === "saved") {
        alpha = 0.56;
        face = "#d4e4f7";
        pip = "#1f426b";
        border = "#5ba0e8";
      } else if (d.state === "failed") {
        face = "#b9221c";
        pip = "#fff7e6";
        border = "#ffd080";
        glow = "rgba(255,70,55,0.85)";
      }

      ctx.globalAlpha = alpha;
      ctx.shadowColor = glow || "rgba(0,0,0,0.48)";
      ctx.shadowBlur = glow ? 12 : 5;
      ctx.shadowOffsetY = glow ? 0 : 2.5;

      roundRect(ctx, -s / 2, -s / 2, s, s, Math.max(3, s * 0.18));
      ctx.fillStyle = face;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.lineWidth = d.state === "miss" || d.state === "rolling" ? 1.2 : 1.8;
      ctx.strokeStyle = border;
      ctx.stroke();

      ctx.fillStyle = pip;
      const pr = Math.max(1.5, s * 0.092);
      const coords = PIPS[d.face] || PIPS[1];
      for (const [px, py] of coords) {
        ctx.beginPath();
        ctx.arc(px * s, py * s, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function escHtml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function rollForSide(matchup, sideKey = "A", onDone = null) {
    if (!matchup) return;
    clearAnim();
    const myToken = rollToken;

    currentMatch = matchup;
    currentSideKey = sideKey === "B" ? "B" : "A";
    const side = currentSideKey === "A" ? matchup.sideA : matchup.sideB;
    const evalW = currentSideKey === "A" ? matchup.duel.funnels.a : matchup.duel.funnels.b;
    currentEval = evalW;

    panel.classList.remove("hidden");
    rawDiceTotal = Math.max(1, Math.round(side.count * evalW.attacksPerModel));
    const visibleCount = Math.min(20, rawDiceTotal);
    const ratioTxt = rawDiceTotal > 20 ? `20/${rawDiceTotal} D6` : `${visibleCount} D6`;
    const sampleNote = ` · ${ratioTxt}`;

    titleEl.innerHTML = `<span class="tray-title-unit">${escHtml(side.unit.shortName.toUpperCase())}</span><span class="tray-title-weapon"> · ${escHtml(evalW.weapon.name.toUpperCase())}</span><span class="tray-title-ratio math-only"><span class="tray-ratio-sep"> · </span><span class="tray-ratio-side">${currentSideKey} · </span>${escHtml(ratioTxt)}</span>`;
    titleEl.title = `${side.unit.shortName} · ${evalW.weapon.name}${sampleNote}`;
    if (btnReroll) {
      btnReroll.textContent = "🎲 ROLL";
      btnReroll.setAttribute("aria-label", `Re-roll ${side.unit.shortName} dice`);
    }
    if (btnFlip) {
      const otherKey = currentSideKey === "A" ? "B" : "A";
      btnFlip.textContent = `⇄ ${otherKey}`;
      const otherName = otherKey === "A" ? matchup.sideA.unit.shortName : matchup.sideB.unit.shortName;
      btnFlip.setAttribute("aria-label", `Roll side ${otherKey}: ${otherName}`);
      btnFlip.title = `Roll ${otherName} (F)`;
    }
    phaseEl.textContent = evalW.hitReq === 0 ? "AUTO-HIT!" : `HITS ON ${evalW.hitReq}+`;
    hitsEl.textContent = "—";
    woundsEl.textContent = "—";
    savesEl.textContent = "—";
    dmgEl.textContent = "—";

    sizeCanvas();
    const targets = layoutGrid(visibleCount);
    const inset = getInset(W);
    const minSpawnY = inset + 12;
    const maxSpawnY = H - inset - 12;

    dice = targets.map((t, idx) => {
      const fromLeft = idx % 2 === 0;
      const hitRoll = evalW.hitReq === 0 ? 6 : d6();
      let wRoll = d6();
      if (evalW.twinLinked && wRoll < evalW.woundReq) wRoll = d6();
      const svRoll = d6();
      return {
        x: fromLeft ? -22 - Math.random() * 44 : W + 22 + Math.random() * 44,
        y: minSpawnY + Math.random() * Math.max(4, maxSpawnY - minSpawnY),
        vx: (fromLeft ? 1 : -1) * (560 + Math.random() * 260),
        vy: (Math.random() - 0.5) * 90,
        tx: t.tx,
        ty: t.ty,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 24,
        face: d6(),
        hitRoll,
        woundRoll: wRoll,
        saveRoll: svRoll,
        isLethal: false,
        isDev: false,
        state: "rolling",
        pop: 0,
      };
    });

    phase = "rolling";
    phaseWatermark = `ROLLING ${visibleCount}D6`;
    const tStart = performance.now();
    let hitDone = false;
    let woundDone = false;
    let saveDone = false;
    let sustainedExtra = 0;
    let sustainedWounds = [];

    // Timings synced to 1000ms total 3-beat clash animation
    const T_SETTLE = 220;
    const T_HIT = 340;
    const T_WOUND = 660;
    const T_SAVE = 980;

    let lastNow = tStart;
    const step = (now) => {
      if (myToken !== rollToken) return;
      const dt = Math.min(0.04, (now - lastNow) / 1000);
      lastNow = now;
      const elapsed = now - tStart;

      // Update motion
      if (!hitDone) {
        for (const d of dice) {
          const dx = d.tx - d.x;
          const dy = d.ty - d.y;
          d.vx = d.vx * 0.72 + dx * 22 * dt * 10;
          d.vy = d.vy * 0.72 + dy * 22 * dt * 10;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.vAngle *= 0.8;
          d.angle += d.vAngle * dt;
          if (elapsed < T_SETTLE && Math.random() < 0.45) {
            d.face = d6();
          } else if (elapsed >= T_SETTLE) {
            d.face = d.hitRoll;
            d.angle *= 0.72;
          }
        }
      } else {
        for (const d of dice) {
          d.pop = Math.max(0, d.pop - dt * 3.8);
          d.angle *= 0.82;
        }
      }

      // Beat 1: Resolve Hits
      if (!hitDone && elapsed >= T_HIT) {
        hitDone = true;
        phase = "hit";
        sound.playDiceTap();
        let hits = 0;
        let lethals = 0;
        sustainedExtra = 0;
        for (const d of dice) {
          d.x = d.tx;
          d.y = d.ty;
          d.angle = (Math.random() - 0.5) * 0.08;
          if (evalW.hitReq === 0) {
            d.state = "hit";
            d.face = 6;
            d.pop = 1.0;
            hits++;
          } else if (d.hitRoll >= evalW.hitReq) {
            hits++;
            if (evalW.sustained && d.hitRoll === 6) sustainedExtra++;
            if (evalW.lethal && d.hitRoll === 6) {
              d.state = "lethal";
              d.isLethal = true;
              lethals++;
            } else {
              d.state = "hit";
            }
            d.pop = 1.05;
          } else {
            d.state = "miss";
          }
        }
        hitsEl.textContent = `${hits}/${visibleCount}${sustainedExtra > 0 ? `+${sustainedExtra}S` : ""}${lethals > 0 ? ` (${lethals}L)` : ""}`;
        phaseEl.textContent = `WOUNDS ${evalW.woundReq}+${evalW.twinLinked ? " TL" : ""}`;
        phaseWatermark = `WOUNDING ${evalW.woundReq}+`;
      }

      // Beat 2: Resolve Wounds
      if (hitDone && !woundDone && elapsed >= T_WOUND) {
        woundDone = true;
        phase = "wound";
        sound.playDiceTap();
        let wounds = 0;
        let crits = 0;
        let devs = 0;
        sustainedWounds = [];
        for (const d of dice) {
          if (d.state === "lethal") {
            wounds++;
            d.pop = 1.1;
          } else if (d.state === "hit") {
            d.face = d.woundRoll;
            if (d.woundRoll >= evalW.woundReq) {
              wounds++;
              if (d.woundRoll >= evalW.critWoundReq) {
                crits++;
                if (evalW.devWounds) {
                  d.state = "dev";
                  d.isDev = true;
                  devs++;
                } else {
                  d.state = "crit";
                }
                d.pop = 1.25;
              } else {
                d.state = "wound";
                d.pop = 1.05;
              }
            } else {
              d.state = "miss";
            }
          }
        }
        // Track sustained bonus hit wounds so Beat 3 saves & DMG reconcile cleanly
        if (sustainedExtra > 0) {
          for (let k = 0; k < sustainedExtra; k++) {
            let wr = d6();
            if (evalW.twinLinked && wr < evalW.woundReq) wr = d6();
            if (wr >= evalW.woundReq) {
              wounds++;
              const isCrit = wr >= evalW.critWoundReq;
              const isDev = isCrit && Boolean(evalW.devWounds);
              if (isCrit) crits++;
              if (isDev) devs++;
              sustainedWounds.push({ isCrit, isDev, saveRoll: d6() });
            }
          }
        }
        const critReq = Number.isFinite(evalW.critWoundReq) ? evalW.critWoundReq : 6;
        woundsEl.textContent = `${wounds}${devs > 0 ? ` (${devs}D)` : crits > 0 ? ` (${crits}×${critReq}+)` : ""}`;
        phaseEl.textContent = evalW.effSv > 6
          ? "NO SAVE!"
          : `SAVES ${evalW.effSv}+${evalW.usedInvuln ? " INV" : ""}`;
        phaseWatermark = evalW.effSv > 6 ? "NO SAVE" : `SAVING ${evalW.effSv}+`;
      }

      // Beat 3: Resolve Armor / Invuln Saves
      if (woundDone && !saveDone && elapsed >= T_SAVE) {
        saveDone = true;
        phase = "done";
        sound.playDiceTap();
        let saved = 0;
        let failed = 0;
        for (const d of dice) {
          if (d.state === "dev") {
            failed++;
            d.pop = 1.3;
          } else if (d.state === "lethal" || d.state === "wound" || d.state === "crit") {
            if (evalW.effSv > 6) {
              d.state = "failed";
              failed++;
              d.pop = 1.2;
            } else {
              d.face = d.saveRoll;
              if (d.saveRoll >= evalW.effSv) {
                d.state = "saved";
                saved++;
              } else {
                d.state = "failed";
                failed++;
                d.pop = 1.25;
              }
            }
          }
        }
        for (const sw of sustainedWounds) {
          if (sw.isDev || evalW.effSv > 6) {
            failed++;
          } else if (sw.saveRoll >= evalW.effSv) {
            saved++;
          } else {
            failed++;
          }
        }
        const dmgVal = Math.round(failed * evalW.evDmgPerUnsaved);
        const scaled = rawDiceTotal > visibleCount
          ? Math.round((dmgVal / visibleCount) * rawDiceTotal)
          : dmgVal;
        savesEl.textContent = evalW.effSv > 6 ? "NONE" : `${saved} sv`;
        dmgEl.textContent = `${dmgVal}${rawDiceTotal > visibleCount ? ` (~${scaled})` : ""}`;
        phaseEl.textContent = `${visibleCount}D6 · ${failed} UNSAVED`;
        phaseWatermark = "";
        draw();
        animId = null;
        if (typeof onDone === "function") onDone();
        return;
      }

      draw();
      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
  }

  return {
    rollForSide,
    sizeCanvas,
    setControlsLocked,
    getActiveSideKey,
    hide,
    cancel,
    isVisible: () => !panel.classList.contains("hidden"),
  };
}
