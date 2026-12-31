// Thin registry combining all 15 modular faction doodle sets (73 doodles).
// Zero AI, zero external assets, zero mirrored speech-bubble text.
import { notebookBg, speechBubble, victoryOverlay } from "./doodles/core.js";
import { IMPERIUM_TROOPS_DOODLES } from "./doodles/imperium_troops.js";
import { IMPERIUM_HEAVY_DOODLES } from "./doodles/imperium_heavy.js";
import { CHAOS_DOODLES } from "./doodles/chaos.js";
import { XENOS_DOODLES } from "./doodles/xenos.js";
import { VOTANN_AELDARI_DOODLES } from "./doodles/votann_aeldari.js";
import { IMPERIUM_NEW_DOODLES } from "./doodles/imperium_new.js";
import { CHAOS_NEW_DOODLES } from "./doodles/chaos_new.js";
import { XENOS_NEW_DOODLES } from "./doodles/xenos_new.js";
import { GSC_VOTANN_DOODLES } from "./doodles/gsc_votann.js";
import { ELDAR_NEW_DOODLES } from "./doodles/eldar_new.js";
import { IMPERIUM_HEROES_DOODLES } from "./doodles/imperium_heroes.js";
import { IMPERIUM_WAR_DOODLES } from "./doodles/imperium_war.js";
import { CHAOS_LEGIONS_DOODLES } from "./doodles/chaos_legions.js";
import { XENOS_LEGIONS_DOODLES } from "./doodles/xenos_legions.js";
import { ORKS_BEASTS_DOODLES } from "./doodles/orks_beasts.js";

const VICTORY_FALLBACKS = {
  cadian: "CADIA STANDS!",
  krieg: "SHOVEL DIFF!",
  intercessor: "CODEX APPROVED",
  custodian: "TOO GOLDEN",
  deathwing: "UNBROKEN!",
  guilliman: "AS CALCULATED",
  baneblade: "11 BARRELS!",
  castellan: "HONK OF DOOM",
  warlord: "ZIP CODE GONE",
  guo: "BIG HUG!",
  mortarion: "TOO STINKY",
  angron: "SKULLS TAKEN",
  gretchin: "GROT REVOLT!",
  ork_boy: "PROPA WAAAGH!",
  stompa: "ENUFF DAKKA!",
  termagant: "NOM NOM NOM!",
  necron_warrior: "STILL STANDING",
  nightbringer: "SOUL REAPED",
  fire_warrior: "FOR THE T'AU!",
  gargantuan_squiggoth: "BIGGA SQUIG!",
};

const DOODLES = {
  ...IMPERIUM_TROOPS_DOODLES,
  ...IMPERIUM_HEAVY_DOODLES,
  ...CHAOS_DOODLES,
  ...XENOS_DOODLES,
  ...VOTANN_AELDARI_DOODLES,
  ...IMPERIUM_NEW_DOODLES,
  ...CHAOS_NEW_DOODLES,
  ...XENOS_NEW_DOODLES,
  ...GSC_VOTANN_DOODLES,
  ...ELDAR_NEW_DOODLES,
  ...IMPERIUM_HEROES_DOODLES,
  ...IMPERIUM_WAR_DOODLES,
  ...CHAOS_LEGIONS_DOODLES,
  ...XENOS_LEGIONS_DOODLES,
  ...ORKS_BEASTS_DOODLES,
};

export const DOODLE_IDS = Object.keys(DOODLES);

export function getUnitHeightIn(unit) {
  if (Number(unit?.heightIn) > 0) return Number(unit.heightIn);
  return Math.max(0.9, Math.round(((Number(unit?.baseMm) || 32) / 25.4) * 10) / 10);
}

export function computePairScale(unitA, unitB) {
  const hA = getUnitHeightIn(unitA);
  const hB = getUnitHeightIn(unitB);
  const maxH = Math.max(hA, hB);
  const tallScale = maxH >= 14 ? 1.04 : maxH >= 5 ? 1.0 : maxH >= 2.5 ? 0.96 : 0.92;
  const scaleFor = (h) => {
    const ratio = Math.max(0.01, h / maxH);
    if (ratio >= 0.999) return tallScale;
    return Math.max(0.44, Math.min(tallScale, tallScale * Math.pow(ratio, 0.38)));
  };
  return {
    a: { scale: scaleFor(hA), heightIn: hA },
    b: { scale: scaleFor(hB), heightIn: hB },
  };
}

function renderMarginRuler(clampedScale, heightIn, isB, isKO) {
  const heightPx = Math.round(166 * clampedScale);
  const topY = Math.max(68, 232 - heightPx);
  const span = 232 - topY;
  const pillY = topY - 19; // >= 49, clear of speech bubble (y=14..44) and above topY cap
  const tickColor = isB ? "#B83227" : "#9E6B12";
  const rulerOpacity = isKO ? "0.65" : "0.92";
  const hLabel = Number.isInteger(heightIn)
    ? String(heightIn)
    : Number(heightIn).toFixed(1).replace(/\.0$/, "");
  const midTicks = [0.25, 0.5, 0.75]
    .map((f) => {
      const y = Math.round(topY + span * f);
      return `<line x1="13" y1="${y}" x2="19" y2="${y}" stroke="${tickColor}" stroke-width="1.3" opacity="0.72"/>`;
    })
    .join("");

  return `<g class="scale-ruler" opacity="${rulerOpacity}" aria-hidden="true">
      <line x1="16" y1="232" x2="16" y2="${topY}" stroke="${tickColor}" stroke-width="2" stroke-linecap="round"/>
      <line x1="10" y1="232" x2="22" y2="232" stroke="${tickColor}" stroke-width="2"/>
      <line x1="10" y1="${topY}" x2="22" y2="${topY}" stroke="${tickColor}" stroke-width="2"/>
      ${midTicks}
      <rect x="2" y="${pillY}" width="36" height="15" rx="2.5" fill="#FFFFFF" stroke="${tickColor}" stroke-width="1.4"/>
      <text x="20" y="${pillY + 11}" text-anchor="middle" font-family="ui-monospace, 'SFMono-Regular', Menlo, monospace" font-size="9.5" font-weight="800" fill="${tickColor}">${hLabel}&quot;</text>
    </g>`;
}

export function renderDoodleSVG(unitId, side = "A", state = "idle", scaleOpts = null) {
  const key = unitId === "marine" ? "intercessor" : unitId;
  const doodle = DOODLES[key] || DOODLES.cadian;
  const isB = side === "B";
  const isKO = state === "ko";
  const isVictory = state === "victory";
  const normalizedState = isKO ? "ko" : isVictory ? "victory" : "idle";

  const rawBody = isKO
    ? doodle.koDraw()
    : isVictory
      ? `${doodle.idleDraw()}${victoryOverlay(side)}`
      : doodle.idleDraw();

  const useScale = Boolean(scaleOpts && Number.isFinite(scaleOpts.scale));
  const clampedScale = useScale ? Math.max(0.42, Math.min(1.1, scaleOpts.scale)) : 1;
  const scaledBody = useScale
    ? `<g class="doodle-scale-body" transform="translate(120 234) scale(${clampedScale.toFixed(3)}) translate(-120 -234)">${rawBody}</g>`
    : rawBody;

  const scene = isB ? `<g transform="translate(240 0) scale(-1 1)">${scaledBody}</g>` : scaledBody;
  const ruler = useScale && Number.isFinite(scaleOpts.heightIn)
    ? renderMarginRuler(clampedScale, scaleOpts.heightIn, isB, isKO)
    : "";

  const bubbleText = isKO
    ? doodle.koBubble
    : isVictory
      ? (doodle.victoryBubble || VICTORY_FALLBACKS[key] || "VICTORY!")
      : doodle.idleBubble;

  const safeAria = String(bubbleText)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240" class="doodle-svg" role="img" aria-label="${safeAria} doodle">
    ${notebookBg()}
    ${scene}
    ${ruler}
    ${speechBubble(bubbleText, side, normalizedState)}
  </svg>`;
}
