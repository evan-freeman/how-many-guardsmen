// Unified 72-unit dual-sided catalog, Dungeon stages, twists, engagements, ranks, and meme captions.
// Unit profiles: 11th Edition (Core Rules v1.7, Dec 9 2026 MFM) via 40kdc-data; US MSRP retail snapshot.
import { ROSTER_UNITS, ROSTER_ATTRIBUTION } from "./roster.js";

export const DAY_ONE_STR = "2026-12-27";

// Live roster: 72 units generated from 40kdc-data (11th Ed Core Rules v1.7 / Dec 9, 2026 MFM).
// v2 fields (keywords, traits, invulnScope, weapon keyword flags) are kept; v1 aliases are derived
// (innate[], antiBig, invulnRangedOnly) so badges, dossiers and VFX keep working unchanged.
function antiBigOf(wp) {
  let best = 0;
  for (const a of wp.anti || []) {
    if (/^(monster|vehicle)$/i.test(String(a?.keyword || "")) && Number(a.threshold) > 0) {
      best = best ? Math.min(best, Number(a.threshold)) : Number(a.threshold);
    }
  }
  return best;
}

function liveWeapon(wp, phase) {
  const innate = [];
  if (wp.lethalHits) innate.push("lethal");
  if (wp.sustainedHits) innate.push("sustained");
  if (wp.twinLinked) innate.push("twinLinked");
  if (wp.devastatingWounds) innate.push("devWounds");
  const label =
    wp.weaponName && wp.name && wp.weaponName.toLowerCase() !== wp.name.toLowerCase()
      ? `${wp.weaponName} (${wp.name})`
      : wp.weaponName || wp.name;
  return {
    ...wp,
    phase,
    profileName: wp.name,
    name: label,
    attacks: wp.attacks ?? 1,
    skill: wp.skill ?? 0,
    s: wp.s ?? 1,
    ap: Math.abs(Number(wp.ap || 0)),
    dmg: String(wp.dmg ?? "1"),
    rf: Number(wp.rf || 0),
    blast: Number(wp.blast || 0),
    cleave: Number(wp.cleave || 0),
    copies: Number(wp.copies ?? 1),
    range: phase === "melee" ? 1 : Number(wp.range || 0),
    torrent: Boolean(wp.torrent),
    innate,
    antiBig: antiBigOf(wp),
  };
}

function liveUnit(u) {
  return {
    ...u,
    invuln: Number(u.invuln || 0),
    invulnScope: u.invulnScope || "all",
    invulnRangedOnly: u.invulnScope === "ranged",
    fnp: Number(u.fnp || 0),
    fnpVsMortal: Number(u.fnpVsMortal || 0),
    dmgMod: u.dmgMod || "none",
    isBig: Boolean(u.isBig),
    unique: Boolean(u.unique),
    boss: Boolean(u.boss),
    keywords: u.keywords || [],
    traits: u.traits || {},
    ranged: (u.ranged || []).map((wp) => liveWeapon(wp, "ranged")),
    melee: (u.melee || []).map((wp) => liveWeapon(wp, "melee")),
  };
}

export { ROSTER_ATTRIBUTION };
export const UNITS = ROSTER_UNITS.map(liveUnit);

export const BOSS_IDS = [
  "warlord",
  "chaos_reaver",
  "manta",
  "hierophant",
  "phantom_titan",
  "warhound",
  "lord_of_skulls",
  "gargantuan_squiggoth",
];

export const DUNGEON_STAGES = [
  { id: 1, roman: "I", name: "SKIRMISH", ptsLabel: "~40–170 PTS", bounty: 1, icon: "⚔️", isBoss: false },
  { id: 2, roman: "II", name: "ELITE TRIAL", ptsLabel: "~170–315 PTS", bounty: 1, icon: "🛡️", isBoss: false },
  { id: 3, roman: "III", name: "WARP TWIST", ptsLabel: "~235–440 PTS", bounty: 1, icon: "🔥", isBoss: false },
  { id: 4, roman: "IV", name: "SUPER-HEAVY", ptsLabel: "~400–800 PTS", bounty: 1, icon: "⚙️", isBoss: false },
  { id: 5, roman: "V", name: "COLOSSAL BOSS", ptsLabel: "BOSS PTS", bounty: 1, icon: "👑", isBoss: true },
];

export const ENGAGEMENTS = {
  clash: {
    id: "clash",
    label: "FULL BATTLE",
    icon: "⚔️",
    shortSummary: "Shoot T1 → Brawl T2+",
    summary:
      "Shoot Turn 1, then charge & brawl Turn 2+. Once engaged, only Close-Quarters guns can fire (11th Ed: no Big Guns Never Tire).",
  },
  shootout: {
    id: "shootout",
    label: 'SHOOTOUT AT 24"',
    icon: "🎯",
    shortSummary: "Guns only, no melee",
    summary: "Pure ranged gunline every turn — zero bayonets, zero melee charges.",
  },
  melee: {
    id: "melee",
    label: "MELEE PIT",
    icon: "🪓",
    shortSummary: "Melee brawl only",
    summary: "No guns, no ranged-only invulnerable shields — straight into the grinder!",
  },
};

export const TWISTS = {
  melee_pit: {
    id: "melee_pit",
    label: "MELEE PIT",
    shortDesc: "Melee brawl only!",
    desc: "No guns, no ranged-only invulns — straight into close combat!",
    engagement: "melee",
    mods: {},
  },
  rf_ambush: {
    id: "rf_ambush",
    label: "RAPID FIRE AMBUSH",
    shortDesc: "Rapid Fire from T1!",
    desc: "Rapid Fire weapons double-tap at half range from Turn 1!",
    engagement: "clash",
    mods: { rf: true },
  },
  lethal_surge: {
    id: "lethal_surge",
    label: "LETHAL HITS SURGE",
    shortDesc: "6s to hit auto-wound!",
    desc: "Natural 6s to hit auto-wound for BOTH contenders!",
    engagement: "clash",
    mods: { lethal: true },
  },
  fortified_cover: {
    id: "fortified_cover",
    label: "FORTIFIED COVER",
    shortDesc: "-1 BS vs guns!",
    desc: "Both forces gain Benefit of Cover: ranged attacks against them suffer -1 Ballistic Skill.",
    engagement: "clash",
    mods: { cover: true },
  },
  shootout_24: {
    id: "shootout_24",
    label: "GUNLINE DUEL",
    shortDesc: "Guns only, no melee",
    desc: "Pure ranged shootout — guns blazing every single turn!",
    engagement: "shootout",
    mods: {},
  },
  fishing_sixes: {
    id: "fishing_sixes",
    label: "FISHING FOR 6s",
    shortDesc: "6s spawn bonus hits!",
    desc: "Both sides get Sustained Hits 1 — every 6 spawns a bonus hit!",
    engagement: "clash",
    mods: { sustained: true },
  },
  railgun_day: {
    id: "railgun_day",
    label: "RAILGUN DAY",
    shortDesc: "No invulns!",
    desc: "Invulnerable saves are OFF! Pure armor & toughness only.",
    engagement: "clash",
    mods: { noInvuln: true },
  },
  warp_shield: {
    id: "warp_shield",
    label: "4++ WARP SHIELD",
    shortDesc: "Both get 4++ shield!",
    desc: "Warp interference grants BOTH forces a 4+ invulnerable save!",
    engagement: "clash",
    mods: { grantInvuln: 4 },
  },
  glass_cannon: {
    id: "glass_cannon",
    label: "GLASS CANNON",
    shortDesc: "+1 to ALL wounds!",
    desc: "+1 to ALL Wound rolls for both sides — pure lethality!",
    engagement: "clash",
    mods: { woundBonus: 1 },
  },
  take_aim_orders: {
    id: "take_aim_orders",
    label: "TAKE AIM! ORDERS",
    shortDesc: "Guns only, +1 Hit!",
    desc: "Pure gunline shootout with +1 to Hit for both forces!",
    engagement: "shootout",
    mods: { takeAim: true },
  },
  devastating_storm: {
    id: "devastating_storm",
    label: "DEVASTATING STORM",
    shortDesc: "6s to wound skip saves!",
    desc: "Critical 6s to wound become mortal wounds (no saves, one model max each) for both contenders!",
    engagement: "clash",
    mods: { devWounds: true },
  },
  fog_of_war: {
    id: "fog_of_war",
    label: "TRENCH FOG",
    shortDesc: "-1 Hit + Cover!",
    desc: "-1 to Hit plus Cover (-1 BS) for both sides — they stack, brutal for gunlines!",
    engagement: "clash",
    mods: { hitPenalty: 1, cover: true },
  },
};

export const PAINT_PACES = {
  slapchop: { label: "15m Slapchop", hours: 0.25 },
  tabletop: { label: "45m Tabletop", hours: 0.75 },
  eavy: { label: "4h 'Eavy Metal", hours: 4.0 },
};

export const RANKS = [
  {
    minPct: 1.0,
    title: "Warmaster of the Spreadsheet",
    quip: "Five floors cleared. High Command insists you hid a loaded D6 under the cogitator.",
  },
  {
    minPct: 0.72,
    title: "High Lord of MathHammer",
    quip: "Even Guilliman is squinting approvingly at your win-probability instincts.",
  },
  {
    minPct: 0.48,
    title: "Seasoned Chapter Tactician",
    quip: "Solid battlefield reads — only one or two tragic bayonet charges.",
  },
  {
    minPct: 0.24,
    title: "Optimistic Ork Mek",
    quip: "You mostly picked whichever model had the biggest hat. Honestly, respectable.",
  },
  {
    minPct: 0.0,
    title: "Conscripted Grot Intern",
    quip: "The Dice Gods laughed. Even the Commissar ran out of stern looks.",
  },
];
