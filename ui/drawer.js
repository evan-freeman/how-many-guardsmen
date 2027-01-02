// MathHammer Cogitator drawer: Dossier/Math/Receipt, Battle Map, Stats/Archive, Sandbox.
import { UNITS, ENGAGEMENTS, PAINT_PACES } from "../data.js";
import {
  getUnitById, defaultMods, computeDuelEconomy, engagementInfo,
  fmtNum, fmtUSD, fmtPct, fmtHours, clamp,
} from "../engine.js";
import { DOODLE_IDS } from "../doodles.js";
import { sound } from "../audio.js";
import { simClient } from "../simClient.js";
import { loadCareerStats, getArchiveEntries } from "../storage.js";
import { createBattleMap } from "../battlemap.js";
import { $, escHtml } from "./dom.js";
import { formatWeaponKeywords } from "./badges.js";

export function createDrawerController({ state, currentMatch, loadDailyDate, renderReveal, getInlineBattleMap }) {
  let battleMap = null;
  let battleMapDuelRef = null;
  let battleMapSourceKey = "";
  let labDebounceTimer = null;

  function destroyDrawerBattleMap() {
    if (battleMap) {
      battleMap.destroy();
      battleMap = null;
      battleMapDuelRef = null;
      battleMapSourceKey = "";
    }
    const p = $("panel-battle-map");
    if (p) delete p.dataset.mapBuilt;
  }

  function openNerdDrawer(tab = "round") {
    getInlineBattleMap()?.pause();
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
    if (tab === "map") getInlineBattleMap()?.pause();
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

  return { openNerdDrawer, closeNerdDrawer, switchNerdTab, renderNerdDrawer, renderRoundMathTab, destroyDrawerBattleMap, pauseMap: () => battleMap?.pause() };
}
