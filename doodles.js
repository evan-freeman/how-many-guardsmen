// Lazy-loading registry for all 15 modular faction doodle sets (72 unique units).
// Hand-coded SVG art (zero image generators, zero external assets, zero mirrored speech-bubble text).
import { notebookBg, speechBubble, victoryOverlay } from "./doodles/core.js";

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

const FACTION_MODULES = {
  imperium_troops: { path: "./doodles/imperium_troops.js", exportName: "IMPERIUM_TROOPS_DOODLES" },
  imperium_heavy: { path: "./doodles/imperium_heavy.js", exportName: "IMPERIUM_HEAVY_DOODLES" },
  imperium_new: { path: "./doodles/imperium_new.js", exportName: "IMPERIUM_NEW_DOODLES" },
  imperium_heroes: { path: "./doodles/imperium_heroes.js", exportName: "IMPERIUM_HEROES_DOODLES" },
  imperium_war: { path: "./doodles/imperium_war.js", exportName: "IMPERIUM_WAR_DOODLES" },
  chaos: { path: "./doodles/chaos.js", exportName: "CHAOS_DOODLES" },
  chaos_new: { path: "./doodles/chaos_new.js", exportName: "CHAOS_NEW_DOODLES" },
  chaos_legions: { path: "./doodles/chaos_legions.js", exportName: "CHAOS_LEGIONS_DOODLES" },
  xenos: { path: "./doodles/xenos.js", exportName: "XENOS_DOODLES" },
  xenos_new: { path: "./doodles/xenos_new.js", exportName: "XENOS_NEW_DOODLES" },
  xenos_legions: { path: "./doodles/xenos_legions.js", exportName: "XENOS_LEGIONS_DOODLES" },
  orks_beasts: { path: "./doodles/orks_beasts.js", exportName: "ORKS_BEASTS_DOODLES" },
  votann_aeldari: { path: "./doodles/votann_aeldari.js", exportName: "VOTANN_AELDARI_DOODLES" },
  gsc_votann: { path: "./doodles/gsc_votann.js", exportName: "GSC_VOTANN_DOODLES" },
  eldar_new: { path: "./doodles/eldar_new.js", exportName: "ELDAR_NEW_DOODLES" },
};

const UNIT_TO_MODULE = {
  cadian: "imperium_troops",
  krieg: "imperium_troops",
  intercessor: "imperium_troops",
  custodian: "imperium_troops",
  deathwing: "imperium_troops",
  guilliman: "imperium_heavy",
  baneblade: "imperium_heavy",
  castellan: "imperium_heavy",
  warlord: "imperium_heavy",
  sister: "imperium_new",
  skitarii: "imperium_new",
  paladin: "imperium_new",
  leman_russ: "imperium_new",
  redemptor: "imperium_new",
  lion: "imperium_new",
  sly_marbo: "imperium_heroes",
  bullgryn: "imperium_heroes",
  eversor: "imperium_heroes",
  thunderwolf: "imperium_heroes",
  sanguinary_guard: "imperium_heroes",
  cawl: "imperium_heroes",
  morvenn_vahl: "imperium_war",
  helbrecht: "imperium_war",
  land_raider: "imperium_war",
  canis_rex: "imperium_war",
  warhound: "imperium_war",
  guo: "chaos",
  mortarion: "chaos",
  angron: "chaos",
  abaddon: "chaos_new",
  rubric: "chaos_new",
  magnus: "chaos_new",
  chaos_reaver: "chaos_new",
  noise_marine: "chaos_legions",
  fulgrim: "chaos_legions",
  khorne_berzerker: "chaos_legions",
  plague_marine: "chaos_legions",
  bloodthirster: "chaos_legions",
  lord_of_skulls: "chaos_legions",
  gretchin: "xenos",
  ork_boy: "xenos",
  stompa: "xenos",
  termagant: "xenos",
  necron_warrior: "xenos",
  nightbringer: "xenos",
  fire_warrior: "xenos",
  ghaz: "xenos_new",
  carnifex: "xenos_new",
  hierophant: "xenos_new",
  crisis: "xenos_new",
  manta: "xenos_new",
  silent_king: "xenos_new",
  squighog: "xenos_legions",
  swarmlord: "xenos_legions",
  kroot: "xenos_legions",
  monolith: "xenos_legions",
  gargantuan_squiggoth: "orks_beasts",
  hearthkyn: "votann_aeldari",
  einhyr: "votann_aeldari",
  banshee: "votann_aeldari",
  avatar: "votann_aeldari",
  kabalite: "votann_aeldari",
  neophyte: "gsc_votann",
  aberrant: "gsc_votann",
  patriarch: "gsc_votann",
  beserk: "gsc_votann",
  hekaton: "gsc_votann",
  harlequin: "eldar_new",
  incubi: "eldar_new",
  lelith: "eldar_new",
  wraithknight: "eldar_new",
  phantom_titan: "eldar_new",
};

export const DOODLE_IDS = Object.keys(UNIT_TO_MODULE);

const LOADED_DOODLES = Object.create(null);
const loadedModules = new Set();
const inflightModules = new Map();

function normalizeId(unitId) {
  return unitId === "marine" ? "intercessor" : unitId;
}

function loadModule(modKey) {
  if (loadedModules.has(modKey)) return Promise.resolve();
  if (inflightModules.has(modKey)) return inflightModules.get(modKey);
  const meta = FACTION_MODULES[modKey];
  if (!meta) return Promise.resolve();
  const p = import(meta.path)
    .then((mod) => {
      const entries = mod[meta.exportName];
      if (entries && typeof entries === "object") {
        Object.assign(LOADED_DOODLES, entries);
      }
      loadedModules.add(modKey);
    })
    .finally(() => {
      inflightModules.delete(modKey);
    });
  inflightModules.set(modKey, p);
  return p;
}

export function ensureDoodlesLoaded(unitIds = []) {
  const needed = new Set();
  for (const id of unitIds) {
    const key = normalizeId(id);
    const modKey = UNIT_TO_MODULE[key] || "imperium_troops";
    if (!loadedModules.has(modKey)) needed.add(modKey);
  }
  if (needed.size === 0) return Promise.resolve();
  return Promise.all([...needed].map(loadModule)).then(() => undefined);
}

export function ensureAllDoodlesLoaded() {
  return Promise.all(Object.keys(FACTION_MODULES).map(loadModule)).then(() => undefined);
}

export function isDoodleLoaded(unitId) {
  const key = normalizeId(unitId);
  return Boolean(LOADED_DOODLES[key]);
}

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

function renderLoadingPlaceholder(side) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240" class="doodle-svg doodle-loading" role="img" aria-label="Loading doodle">
    ${notebookBg()}
    <ellipse cx="120" cy="228" rx="46" ry="8" fill="rgba(40,36,30,0.16)"/>
    <circle cx="120" cy="126" r="28" fill="none" stroke="#6E6659" stroke-width="3" stroke-dasharray="10 8" opacity="0.55"/>
    ${speechBubble("...", side, "idle")}
  </svg>`;
}

export function renderDoodleSVG(unitId, side = "A", state = "idle", scaleOpts = null) {
  const key = normalizeId(unitId);
  const doodle = LOADED_DOODLES[key] || LOADED_DOODLES.cadian;
  if (!doodle) return renderLoadingPlaceholder(side);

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
  const ruler =
    useScale && Number.isFinite(scaleOpts.heightIn)
      ? renderMarginRuler(clampedScale, scaleOpts.heightIn, isB, isKO)
      : "";

  const bubbleText = isKO
    ? doodle.koBubble
    : isVictory
      ? doodle.victoryBubble || VICTORY_FALLBACKS[key] || "VICTORY!"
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

export async function renderDoodleSVGAsync(unitId, side = "A", state = "idle", scaleOpts = null) {
  await ensureDoodlesLoaded([unitId]);
  return renderDoodleSVG(unitId, side, state, scaleOpts);
}
