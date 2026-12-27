// Modular Napkin / Flork doodle registry.
// Zero AI, zero external assets, zero mirrored speech-bubble text.

import { INK, notebookBg, speechBubble } from "./doodles/core.js";
import { IMPERIUM_TROOPS_DOODLES } from "./doodles/imperium_troops.js";
import { IMPERIUM_HEAVY_DOODLES } from "./doodles/imperium_heavy.js";
import { CHAOS_DOODLES } from "./doodles/chaos.js";
import { XENOS_DOODLES } from "./doodles/xenos.js";

const DOODLES = {
  ...IMPERIUM_TROOPS_DOODLES,
  ...IMPERIUM_HEAVY_DOODLES,
  ...CHAOS_DOODLES,
  ...XENOS_DOODLES,
};

export const DOODLE_IDS = Object.keys(DOODLES);

export function renderDoodleSVG(unitId, side = "A", state = "idle") {
  const key = unitId === "marine" ? "intercessor" : unitId;
  const entry = DOODLES[key] || DOODLES.cadian;
  const mood = state === "ko" ? "ko" : "idle";
  const flipAttr = side === "B" ? ' transform="translate(240 0) scale(-1 1)"' : "";
  const art = mood === "ko" ? entry.koDraw() : entry.idleDraw();
  const bubble = mood === "ko" ? entry.koBubble : entry.idleBubble;

  return `<svg class="portrait-svg doodle-svg" viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${bubble} doodle">
    ${notebookBg()}
    <g${flipAttr}>${art}</g>
    ${speechBubble(bubble, side, mood)}
    <rect x="2" y="2" width="236" height="236" fill="none" stroke="${INK}" stroke-width="4" rx="4"/>
  </svg>`;
}
