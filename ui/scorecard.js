// End-of-day Scorecard view, share links, and PNG export.
import { getUnitById, getRankForScore, fmtNum, fmtUSD } from "../engine.js";
import { renderDoodleSVG, ensureDoodlesLoaded, isDoodleLoaded } from "../doodles.js";
import { buildChallengeUrl, shareOrDownloadScorecardPNG } from "../share.js";
import { $, copyText } from "./dom.js";

export function createScorecardController({ state, currentMatch }) {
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
    const bossSide =
      bossMatch?.sideA?.unit?.id === bossUnit?.id
        ? "A"
        : bossMatch?.sideB?.unit?.id === bossUnit?.id
          ? "B"
          : null;
    const bossWon = bossSide && bossMatch?.duel?.winner ? bossMatch.duel.winner === bossSide : !bossCleared;
    return { results, total, cleared, rank, emojis, totalUsd, bossUnit, bossCleared, bossWon };
  }

  function renderScorecard() {
    const { results, cleared, rank, emojis, totalUsd, bossUnit, bossCleared, bossWon } =
      getScorecardSummary();
    const meta = state.dungeonMeta;

    const scHeader = $("sc-header");
    scHeader.textContent = `${state.isArchive ? "ARCHIVE " : "DONE FOR TODAY · "}DAILY #${meta.dayNumber} · `;
    const scDate = document.createElement("span");
    scDate.className = "sc-date";
    scDate.textContent = meta.dateStr;
    scHeader.appendChild(scDate);
    $("sc-total").textContent = `${cleared} / 5`;
    $("sc-floors").textContent =
      cleared === 5 ? "PERFECT DUNGEON CLEAR!" : `${cleared} ${cleared === 1 ? "FLOOR" : "FLOORS"} CLEARED`;
    $("sc-rank").textContent = rank.title;
    $("sc-rank-quip").textContent = `"${rank.quip}"`;
    const subEl = $("sc-subnote");
    if (subEl)
      subEl.textContent = state.isArchive
        ? "Archive run complete — does not affect today's streak."
        : "Everyone gets the same 5 duels today — come back tomorrow for a fresh set, or keep playing Endless below.";
    $("sc-emojis").textContent = emojis;

    const bossBox = $("sc-boss-showcase");
    if (bossBox && bossUnit) {
      const mood = bossWon ? "victory" : "ko";
      const bossLabel =
        bossWon && bossCleared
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
        ensureDoodlesLoaded([bossUnit.id])
          .then(renderBoss)
          .catch(() => {});
      }
    }

    const plasticEl = $("sc-plastic-bar");
    if (plasticEl) {
      plasticEl.textContent = `💸 TOTAL PLASTIC WITNESSED: ${fmtUSD(totalUsd)}`;
    }

    $("sc-list").innerHTML = results
      .map((item) => {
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
      })
      .join("");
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
      setTimeout(() => {
        btn.textContent = prev;
      }, 1900);
    } catch {
      btn.textContent = "TRY AGAIN";
      setTimeout(() => {
        btn.textContent = prev;
      }, 1700);
    }
  }

  // =========================================================================
  // DETAILS / NERD MODE DRAWER (MATH, BATTLE MAP, STATS & ARCHIVE, SANDBOX)
  // =========================================================================

  return {
    getScorecardSummary,
    renderScorecard,
    copyDailyScore,
    copyCurrentChallengeLink,
    exportScorecardPNG,
  };
}
