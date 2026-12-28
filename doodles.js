// Thin registry combining all 14 modular faction doodle sets (72 unique units).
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
};

export const DOODLE_IDS = Object.keys(DOODLES);

export function renderDoodleSVG(unitId, side = "A", state = "idle") {
  const key = unitId === "marine" ? "intercessor" : unitId;
  const doodle = DOODLES[key] || DOODLES.cadian;
  const isB = side === "B";
  const isKO = state === "ko";
  const isVictory = state === "victory";
  const normalizedState = isKO ? "ko" : isVictory ? "victory" : "idle";

  const body = isKO
    ? doodle.koDraw()
    : isVictory
      ? `${doodle.idleDraw()}${victoryOverlay(side)}`
      : doodle.idleDraw();

  const scene = isB ? `<g transform="translate(240 0) scale(-1 1)">${body}</g>` : body;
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
    ${speechBubble(bubbleText, side, normalizedState)}
  </svg>`;
}
