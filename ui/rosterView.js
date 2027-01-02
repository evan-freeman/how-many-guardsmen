// Interactive 72-unit Roster & Dossier modal (?roster=1).
import { UNITS, BOSS_IDS } from "../data.js";
import { getUnitById, fmtNum } from "../engine.js";
import { renderDoodleSVG, getUnitHeightIn, ensureAllDoodlesLoaded } from "../doodles.js";
import { $, escHtml, extractBubble, formatHeightLabel } from "./dom.js";
import { buildUnitBadges, renderDossierWeaponHTML } from "./badges.js";
import { isAboutModalOpen, closeAboutModal } from "./aboutModal.js";

function unitMatchesRosterTier(u, tierFilter) {
  if (tierFilter === "all") return true;
  const isBoss = BOSS_IDS.includes(u.id);
  if (tierFilter === "boss") return isBoss;
  if (tierFilter === "big") return Boolean(u.isBig && !isBoss);
  if (tierFilter === "elite")
    return Boolean(!u.isBig && (u.tier === "elite" || u.tier === "hero" || u.unique));
  if (tierFilter === "troop") return Boolean(!u.isBig && (u.tier === "horde" || u.tier === "troop"));
  return true;
}

function unitSearchBlob(u) {
  const wNames = [...(u.ranged || []), ...(u.melee || [])].map((w) => w.name).join(" ");
  const badges = buildUnitBadges(u, "clash", null, true, 99)
    .map((b) => `${b.label} ${b.title}`)
    .join(" ");
  return `${u.name} ${u.shortName} ${u.plural} ${u.faction} ${u.epicTitle || ""} ${u.id} ${wNames} ${badges}`.toLowerCase();
}

export async function renderRoster(initialUnitId = null) {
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
        sorted.sort(
          (a, b) => a.faction.localeCompare(b.faction) || a.pts - b.pts || a.name.localeCompare(b.name)
        );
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
    gridEl.innerHTML = rState.filtered
      .map((u) => {
        const isBoss = BOSS_IDS.includes(u.id);
        const hStr = formatHeightLabel(u, getUnitHeightIn);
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
      })
      .join("");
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
    const hStr = formatHeightLabel(u, getUnitHeightIn);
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
    const invSub =
      u.invuln && u.invulnRangedOnly ? "Ranged" : u.invuln && u.invulnScope === "melee" ? "Melee" : "";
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
      const nextIdx =
        e.key === "ArrowRight" ? (idx + 1) % navList.length : (idx - 1 + navList.length) % navList.length;
      openModal(navList[nextIdx].id, false);
    }
  });

  renderGrid();
  if (initialUnitId && getUnitById(initialUnitId)) {
    openModal(initialUnitId, true);
  }
}
