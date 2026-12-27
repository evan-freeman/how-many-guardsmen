// Bespoke Napkin / Flork doodles for Leagues of Votann, Aeldari & Drukhari.
// Zero <text> elements inside idleDraw/koDraw so Side B horizontal flips stay clean.
// Keep top-right (x: 92..232, y: 10..56) completely clear for the speech bubble.

import {
  INK,
  PAPER,
  groundShadow,
  xEye,
  spiralEye,
  bandaid,
  star,
  dizzyOrbit,
  bump,
  sweatDrop,
} from "./core.js";

// Small helper for a 3-braid Votann beard with brass beads.
function kinBeard(cx, topY, scale = 1, color = "#D97724", hi = "#F2A441") {
  return `
    <g transform="translate(${cx} ${topY}) scale(${scale})">
      <!-- left side braid -->
      <path d="M-26,0 Q-34,18 -24,38 Q-16,44 -12,34 Q-10,18 -14,0 Z" fill="${color}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-24,11 L-15,15 M-25,21 L-15,25" stroke="#8F4610" stroke-width="2" stroke-linecap="round"/>
      <rect x="-25" y="29" width="12" height="5" rx="2" fill="#2A9D8F" stroke="${INK}" stroke-width="1.8"/>
      <!-- right side braid -->
      <path d="M26,0 Q34,18 24,38 Q16,44 12,34 Q10,18 14,0 Z" fill="${color}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M24,11 L15,15 M25,21 L15,25" stroke="#8F4610" stroke-width="2" stroke-linecap="round"/>
      <rect x="13" y="29" width="12" height="5" rx="2" fill="#2A9D8F" stroke="${INK}" stroke-width="1.8"/>
      <!-- main thick center braid -->
      <path d="M-16,0 H16 Q18,22 10,44 L0,54 L-10,44 Q-18,22 -16,0 Z" fill="${hi}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-13,11 L0,18 L13,11 M-12,23 L0,30 L12,23" fill="none" stroke="#8F4610" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="-9" y="34" width="18" height="6" rx="2" fill="#E3B448" stroke="${INK}" stroke-width="2"/>
      <path d="M-6,40 L0,50 L6,40" fill="${color}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    </g>
  `;
}

// Stone Book of Grudges tablet — purely geometric rune marks & tallies, zero lettering.
function grudgeTablet(x, y, rot = -10) {
  return `
    <g transform="translate(${x} ${y}) rotate(${rot})">
      <!-- heavy carved stone slab -->
      <path d="M-21,-30 H14 L22,-22 V28 Q22,32 18,32 H-18 Q-22,32 -22,28 V-26 Q-22,-30 -18,-30 Z"
        fill="#9B968C" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-18,-25 H12 L17,-20 V26 H-18 Z" fill="#B5B0A6" stroke="#6E6A62" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- angry red seal strap -->
      <rect x="-24" y="-8" width="8" height="16" rx="2" fill="#2A9D8F" stroke="${INK}" stroke-width="2"/>
      <!-- drawn geometric rune lines & tally scratches -->
      <path d="M-11,-17 L-5,-12 L-11,-7 M-5,-17 V-7" fill="none" stroke="#3A352E" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M2,-16 H11 M6.5,-16 V-7 M2,-11 H10" fill="none" stroke="#3A352E" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M-11,2 H11" stroke="#3A352E" stroke-width="2" stroke-linecap="round"/>
      <!-- glowing angry red grudge tally marks -->
      <path d="M-10,10 V20 M-4,10 V20 M2,10 V20 M8,10 V20 M-12,18 L11,12" stroke="#C8322B" stroke-width="2.3" stroke-linecap="round"/>
      <!-- corner chip crack -->
      <path d="M10,-30 L7,-22 L13,-18" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  `;
}

// Crisp bolt-spark icon for short-circuit / electric gags.
function zapBolt(x, y, s = 1, rot = 0) {
  return `<polygon transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" points="-2,-14 7,-14 1,-2 8,-2 -4,14 -1,2 -8,2" fill="#FFE066" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
}

const hearthkyn = {
  idleBubble: "IN THE BOOK!",
  koBubble: "SHORT CIRCUIT",
  victoryBubble: "ROCK & STONE!",
  idleDraw: () => `
    ${groundShadow(110, 234, 68, 8.5)}
    <!-- stubby backpack & comms antenna on back left -->
    <rect x="46" y="138" width="24" height="54" rx="5" fill="#2A9D8F" stroke="${INK}" stroke-width="3.2"/>
    <line x1="56" y1="138" x2="50" y2="92" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="50" cy="88" r="4.5" fill="#4BE3FF" stroke="${INK}" stroke-width="2.2"/>
    <path d="M40,80 Q44,72 52,70 M60,80 Q58,74 52,70" fill="none" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
    <!-- squat armored boots -->
    <rect x="74" y="216" width="28" height="19" rx="5" fill="#2A9D8F" stroke="${INK}" stroke-width="3.2"/>
    <rect x="116" y="216" width="28" height="19" rx="5" fill="#2A9D8F" stroke="${INK}" stroke-width="3.2"/>
    <line x1="76" y1="227" x2="100" y2="227" stroke="#5A646E" stroke-width="2.4"/>
    <line x1="118" y1="227" x2="142" y2="227" stroke="#5A646E" stroke-width="2.4"/>
    <!-- chonky orange void-armor torso -->
    <path d="M62,222 Q56,160 80,152 H138 Q162,160 156,222 Z" fill="#F27424" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M68,216 Q66,172 86,162" fill="none" stroke="#FFA057" stroke-width="3.2" stroke-linecap="round" opacity="0.7"/>
    <!-- teal chest harness & belt -->
    <path d="M64,198 Q109,208 154,198" fill="none" stroke="#2A9D8F" stroke-width="9" stroke-linecap="round"/>
    <path d="M64,198 Q109,208 154,198" fill="none" stroke="${INK}" stroke-width="2" opacity="0.55"/>
    <rect x="99" y="196" width="20" height="15" rx="3" fill="#E3B448" stroke="${INK}" stroke-width="2.4"/>
    <!-- broad rounded orange pauldrons -->
    <path d="M52,182 Q52,150 78,150 Q86,166 78,190 Q60,192 52,182 Z" fill="#F27424" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M57,172 Q68,166 78,172" fill="none" stroke="#2A9D8F" stroke-width="4" stroke-linecap="round"/>
    <path d="M166,182 Q166,150 140,150 Q132,166 140,190 Q158,192 166,182 Z" fill="#F27424" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M161,172 Q150,166 140,172" fill="none" stroke="#2A9D8F" stroke-width="4" stroke-linecap="round"/>
    <!-- round dome visor helmet -->
    <path d="M66,152 Q66,104 109,104 Q152,104 152,152 Q152,168 109,168 Q66,168 66,152 Z" fill="#F27424" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M98,105 H120 L118,120 H100 Z" fill="#2A9D8F" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <!-- dome headlamp crest -->
    <circle cx="109" cy="113" r="4.5" fill="#FFF2A6" stroke="${INK}" stroke-width="1.8"/>
    <!-- curved cyan dome visor window -->
    <path d="M77,140 Q77,120 109,120 Q141,120 141,140 Q141,156 109,156 Q77,156 77,140 Z" fill="#263B47" stroke="${INK}" stroke-width="3.2"/>
    <path d="M81,139 Q82,124 109,124 Q136,124 137,139 Q136,152 109,152 Q82,152 81,139 Z" fill="#63DDFB"/>
    <path d="M87,132 Q98,126 112,127" fill="none" stroke="#E0FAFF" stroke-width="2.6" stroke-linecap="round"/>
    <!-- fierce grumpy Flork eyes inside visor -->
    <path d="M86,134 L103,140 M132,134 L115,140" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="96" cy="144" r="3.8" fill="${INK}"/>
    <circle cx="122" cy="144" r="3.8" fill="${INK}"/>
    <circle cx="97.2" cy="142.8" r="1.3" fill="#FFFFFF"/>
    <circle cx="123.2" cy="142.8" r="1.3" fill="#FFFFFF"/>
    <!-- magnificent braided beard poking right out under dome visor -->
    ${kinBeard(109, 158, 1.0)}
    <!-- left arm holding stone Book of Grudges tablet -->
    ${grudgeTablet(36, 174, -12)}
    <circle cx="56" cy="182" r="6.5" fill="#F27424" stroke="${INK}" stroke-width="2.6"/>
    <!-- right arm aiming chunky cyan ion blaster -->
    <g transform="translate(174 182) rotate(-5)">
      <circle cx="28" cy="0" r="12" fill="#4BE3FF" opacity="0.32"/>
      <rect x="-18" y="-11" width="52" height="22" rx="4" fill="#5A646E" stroke="${INK}" stroke-width="3.2"/>
      <rect x="-12" y="-11" width="16" height="10" rx="2" fill="#F27424" stroke="${INK}" stroke-width="2.2"/>
      <!-- glowing cyan ion coils -->
      <rect x="6" y="-8" width="18" height="16" rx="2" fill="#2A9D8F" stroke="${INK}" stroke-width="2"/>
      <line x1="11" y1="-8" x2="11" y2="8" stroke="#99F6FF" stroke-width="2.6"/>
      <line x1="18" y1="-8" x2="18" y2="8" stroke="#99F6FF" stroke-width="2.6"/>
      <!-- flared nozzle -->
      <polygon points="34,-12 46,-15 46,15 34,12" fill="#3F4852" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <line x1="48" y1="-10" x2="54" y2="-15" stroke="#4BE3FF" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="50" y1="0" x2="56" y2="0" stroke="#4BE3FF" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="48" y1="10" x2="54" y2="15" stroke="#4BE3FF" stroke-width="2.6" stroke-linecap="round"/>
    </g>
    <circle cx="156" cy="186" r="6.5" fill="#F27424" stroke="${INK}" stroke-width="2.6"/>
  `,
  koDraw: () => `
    ${groundShadow(112, 234, 86, 9.5)}
    <!-- dizzy orbit kept clear of top-right bubble -->
    ${dizzyOrbit(104, 82, 38, 9)}
    <!-- cracked Book of Grudges dropped on left -->
    <g transform="translate(38 214) rotate(-66)">
      ${grudgeTablet(0, 0, 0)}
      <path d="M-16,-16 L0,0 L-6,14 L12,24" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <!-- tiny chipped pebble debris -->
    <polygon points="12,226 19,221 24,229 14,232" fill="#9B968C" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- slumped orange & teal Kin body -->
    <g transform="rotate(-7 108 232)">
      <!-- bent sparking backpack antenna -->
      <rect x="48" y="148" width="22" height="50" rx="5" fill="#2A9D8F" stroke="${INK}" stroke-width="3.2"/>
      <path d="M56,148 L50,124 L38,116" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="36" cy="114" r="4.5" fill="#5D6B70" stroke="${INK}" stroke-width="2"/>
      <!-- stubby splayed boots -->
      <rect x="66" y="218" width="28" height="17" rx="5" fill="#2A9D8F" stroke="${INK}" stroke-width="3.2" transform="rotate(-12 80 226)"/>
      <rect x="118" y="218" width="28" height="17" rx="5" fill="#2A9D8F" stroke="${INK}" stroke-width="3.2" transform="rotate(14 132 226)"/>
      <!-- torso -->
      <path d="M62,224 Q58,166 80,158 H138 Q162,166 156,224 Z" fill="#F27424" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M64,204 Q109,214 154,204" fill="none" stroke="#2A9D8F" stroke-width="8.5" stroke-linecap="round"/>
      <rect x="100" y="202" width="18" height="14" rx="2.5" fill="#E3B448" stroke="${INK}" stroke-width="2.2"/>
      <!-- frizzed splayed beard -->
      <g transform="rotate(10 109 168)">
        ${kinBeard(109, 166, 0.96)}
      </g>
      <!-- askew dome helmet -->
      <g transform="translate(109 140) rotate(-14)">
        <path d="M-43,12 Q-43,-36 0,-36 Q43,-36 43,12 Q43,26 0,26 Q-43,26 -43,12 Z" fill="#F27424" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M-11,-35 H11 L9,-20 H-9 Z" fill="#2A9D8F" stroke="${INK}" stroke-width="2.2"/>
        <!-- cracked dome bump + band-aid -->
        ${bump(-22, -26, 13, 10)}
        ${bandaid(16, -24, 22)}
        <!-- shattered visor -->
        <path d="M-32,0 Q-32,-20 0,-20 Q32,-20 32,0 Q32,16 0,16 Q-32,16 -32,0 Z" fill="#32404A" stroke="${INK}" stroke-width="3.2"/>
        <path d="M-28,-1 Q-27,-16 0,-16 Q27,-16 28,-1 Q27,12 0,12 Q-27,12 -28,-1 Z" fill="#81A6B0"/>
        <!-- visor cracks -->
        <path d="M-2,-16 L-7,-4 L1,4 L-4,12 M-7,-4 L-16,-7" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- X and spiral short-circuited eyes -->
        ${xEye(-14, -2, 5.4, INK)}
        ${spiralEye(14, -2, 6, INK)}
      </g>
    </g>
    <!-- short-circuit lightning bolts & smoke puffs -->
    ${zapBolt(54, 118, 0.9, -24)}
    ${zapBolt(158, 126, 0.85, 22)}
    ${zapBolt(154, 168, 0.65, 50)}
    <circle cx="94" cy="100" r="6" fill="#E6E9EC" stroke="#7A828A" stroke-width="1.8"/>
    <circle cx="82" cy="90" r="4.5" fill="#DCE1E6" stroke="#7A828A" stroke-width="1.6"/>
    ${sweatDrop(148, 148, 0.85)}
    <!-- loose popped beard bead on floor -->
    <rect x="138" y="226" width="12" height="5" rx="2" fill="#E3B448" stroke="${INK}" stroke-width="1.8" transform="rotate(-18 144 228)"/>
    <!-- dropped smoking unlit ion blaster -->
    <g transform="translate(182 214) rotate(14)">
      <rect x="-16" y="-10" width="46" height="20" rx="4" fill="#5A646E" stroke="${INK}" stroke-width="3.2"/>
      <rect x="4" y="-7" width="16" height="14" rx="2" fill="#3B6163" stroke="${INK}" stroke-width="1.8"/>
      <polygon points="30,-11 41,-14 41,14 30,11" fill="#3F4852" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    </g>
    <path d="M222,208 Q214,192 224,180 Q230,170 220,160" fill="none" stroke="#8C8375" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="4 3"/>
  `,
};

// Helper for Einhyr shoulder grenade rack.
function grenadeRack(cx, cy, rot = 0) {
  return `
    <g transform="translate(${cx} ${cy}) rotate(${rot})">
      <rect x="-24" y="-12" width="48" height="22" rx="4" fill="#4E555E" stroke="${INK}" stroke-width="3.2"/>
      <circle cx="-13" cy="-1" r="6" fill="#E0423A" stroke="${INK}" stroke-width="2"/>
      <circle cx="-14.5" cy="-2.5" r="1.8" fill="#FFD1CD"/>
      <circle cx="0" cy="-1" r="6" fill="#FFE066" stroke="${INK}" stroke-width="2"/>
      <circle cx="-1.5" cy="-2.5" r="1.8" fill="#FFFFFF"/>
      <circle cx="13" cy="-1" r="6" fill="#E0423A" stroke="${INK}" stroke-width="2"/>
      <circle cx="11.5" cy="-2.5" r="1.8" fill="#FFD1CD"/>
    </g>
  `;
}

const einhyr = {
  idleBubble: "ANCESTORS SEE",
  koBubble: "MY KNEEZ...",
  victoryBubble: "GRUDGE PAID!",
  idleDraw: () => `
    ${groundShadow(110, 234, 80, 9.5)}
    <!-- twin shoulder grenade racks perched atop broad terminator armor -->
    ${grenadeRack(62, 102, -8)}
    ${grenadeRack(158, 102, 8)}
    <!-- super chonky stubby block feet -->
    <rect x="64" y="212" width="34" height="22" rx="5" fill="#2B6770" stroke="${INK}" stroke-width="3.2"/>
    <rect x="122" y="212" width="34" height="22" rx="5" fill="#2B6770" stroke="${INK}" stroke-width="3.2"/>
    <path d="M68,220 H94 M126,220 H152" stroke="#E8921F" stroke-width="4" stroke-linecap="round"/>
    <!-- massive golden-orange Exo-Armour chassis -->
    <path d="M36,134 Q36,104 72,104 H148 Q184,104 184,134 L176,204 Q174,218 158,218 H62 Q46,218 44,204 Z"
      fill="#E8921F" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- marker highlight & deep bronze shadow -->
    <path d="M46,128 Q48,112 78,110 H142 Q122,118 82,120 Q56,124 54,196 Z" fill="#FFD275" opacity="0.55"/>
    <path d="M48,200 Q110,214 172,200 L168,214 H52 Z" fill="#B86614" opacity="0.55"/>
    <!-- thick teal vertical Exo stripes & knee plates -->
    <rect x="68" y="190" width="28" height="26" rx="4" fill="#F5B038" stroke="${INK}" stroke-width="2.8"/>
    <rect x="124" y="190" width="28" height="26" rx="4" fill="#F5B038" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="82" cy="203" r="4" fill="#2B6770" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="138" cy="203" r="4" fill="#2B6770" stroke="${INK}" stroke-width="1.8"/>
    <!-- central ancestor diamond chest emblem (pure geometric) -->
    <polygon points="110,164 128,178 110,192 92,178" fill="#2B6770" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <polygon points="110,170 119,178 110,186 101,178" fill="#FFE066" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- huge recessed terminator collar arch -->
    <path d="M74,148 Q74,112 110,112 Q146,112 146,148 Q146,162 110,162 Q74,162 74,148 Z" fill="#3B2B1E" stroke="${INK}" stroke-width="3.2"/>
    <!-- tiny sunk-in helmet dome -->
    <path d="M84,144 Q84,120 110,120 Q136,120 136,144 Z" fill="#F5B038" stroke="${INK}" stroke-width="3"/>
    <!-- glowing angry amber visor slit -->
    <rect x="90" y="131" width="40" height="11" rx="4" fill="#1F2428" stroke="${INK}" stroke-width="2.2"/>
    <path d="M94,134 L106,138 M126,134 L114,138" stroke="#FFE066" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="101" cy="138" r="2.6" fill="#FFAE24"/>
    <circle cx="119" cy="138" r="2.6" fill="#FFAE24"/>
    <!-- tiny stubborn beard peek sticking right over the giant collar rim -->
    <path d="M98,144 H122 Q122,158 110,163 Q98,158 98,144 Z" fill="#B8531E" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M104,148 L110,154 L116,148" fill="none" stroke="#6E2C0B" stroke-width="2" stroke-linecap="round"/>
    <rect x="106" y="156" width="8" height="4" rx="1.5" fill="#E3B448" stroke="${INK}" stroke-width="1.4"/>
    <!-- shoulder rivets -->
    <circle cx="48" cy="126" r="2.4" fill="#4E555E"/>
    <circle cx="172" cy="126" r="2.4" fill="#4E555E"/>
    <!-- LEFT: massive glowing concussion gauntlet power fist -->
    <g transform="translate(32 178)">
      <circle cx="-4" cy="0" r="26" fill="#FFBC2E" opacity="0.28"/>
      <path d="M-24,-10 Q-30,0 -24,10 M24,-16 L30,-22" fill="none" stroke="#FFBC2E" stroke-width="3" stroke-linecap="round"/>
      <rect x="-20" y="-18" width="38" height="36" rx="8" fill="#F5B038" stroke="${INK}" stroke-width="3.2"/>
      <rect x="-18" y="-14" width="14" height="28" rx="4" fill="#FFE88A" stroke="${INK}" stroke-width="2.2"/>
      <line x1="-18" y1="-5" x2="-4" y2="-5" stroke="#B86614" stroke-width="2"/>
      <line x1="-18" y1="5" x2="-4" y2="5" stroke="#B86614" stroke-width="2"/>
      <circle cx="6" cy="0" r="5" fill="#479BA3" stroke="${INK}" stroke-width="2"/>
    </g>
    <!-- RIGHT: blazing amber volkanite disintegrator gun -->
    <g transform="translate(184 172) rotate(-4)">
      <circle cx="28" cy="0" r="15" fill="#FF7A18" opacity="0.34"/>
      <rect x="-22" y="-13" width="54" height="26" rx="4" fill="#5C4D42" stroke="${INK}" stroke-width="3.2"/>
      <rect x="-16" y="-13" width="16" height="9" rx="2" fill="#E8921F" stroke="${INK}" stroke-width="2"/>
      <!-- glowing molten amber coils -->
      <rect x="2" y="-9" width="22" height="18" rx="2" fill="#FF7A18" stroke="${INK}" stroke-width="2.2"/>
      <line x1="8" y1="-9" x2="8" y2="9" stroke="#FFF0B3" stroke-width="2.6"/>
      <line x1="16" y1="-9" x2="16" y2="9" stroke="#FFF0B3" stroke-width="2.6"/>
      <rect x="28" y="-8" width="10" height="16" rx="2" fill="#3F3630" stroke="${INK}" stroke-width="2.4"/>
      <!-- fiery muzzle blast sparks -->
      <path d="M40,-6 L47,-12 M41,0 L48,0 M40,6 L47,12" stroke="#FFAE24" stroke-width="2.6" stroke-linecap="round"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(110, 234, 92, 10)}
    <!-- dizzy stars below bubble zone -->
    ${dizzyOrbit(110, 78, 40, 9)}
    <!-- loose rolled-off rocket on floor left -->
    <g transform="translate(24 224) rotate(-26)">
      <rect x="-10" y="-5" width="16" height="10" rx="2" fill="#6E747B" stroke="${INK}" stroke-width="2.2"/>
      <path d="M6,-6 L15,0 L6,6 Z" fill="#E0423A" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    </g>
    <!-- popped metallic knee spring -->
    <path d="M46,204 Q40,198 48,194 Q38,188 46,184" fill="none" stroke="#8C949C" stroke-width="2.4" stroke-linecap="round"/>
    <!-- slumped heavy top-heavy chassis resting on buckled knees -->
    <g transform="translate(0 8)">
      <!-- tilted shoulder grenade racks -->
      ${grenadeRack(54, 106, -24)}
      ${grenadeRack(164, 108, 18)}
      <!-- golden-orange Exo-Armour torso slumped down -->
      <path d="M38,136 Q38,106 74,106 H146 Q182,106 182,136 L176,198 Q174,210 156,210 H64 Q46,210 44,198 Z"
        fill="#E8921F" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M48,194 Q110,206 172,194 L168,208 H52 Z" fill="#B86614" opacity="0.55"/>
      <!-- chest diamond cracked -->
      <polygon points="110,162 126,174 110,186 94,174" fill="#2B6770" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M104,166 L112,174 L106,182" fill="none" stroke="${INK}" stroke-width="2"/>
      <!-- recessed collar with X_X glowing visor -->
      <path d="M74,146 Q74,114 110,114 Q146,114 146,146 Q146,160 110,160 Q74,160 74,146 Z" fill="#3B2B1E" stroke="${INK}" stroke-width="3.2"/>
      <path d="M84,144 Q84,122 110,122 Q136,122 136,144 Z" fill="#F5B038" stroke="${INK}" stroke-width="3"/>
      <rect x="89" y="130" width="42" height="14" rx="4" fill="#1F2428" stroke="${INK}" stroke-width="2.2"/>
      ${xEye(100, 137, 4.2, "#FFE066")}
      ${xEye(120, 137, 4.2, "#FFE066")}
      <!-- crooked tiny beard squished sideways -->
      <path d="M98,145 H122 Q126,158 115,163 Q100,158 98,145 Z" fill="#B8531E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" transform="rotate(14 110 152)"/>
      <!-- band-aid slapped on forehead rim -->
      ${bandaid(122, 118, 22)}
      <!-- buckled splayed legs with BIG comic bandaids on BOTH knees! -->
      <g transform="translate(76 208) rotate(-26)">
        <rect x="-18" y="-10" width="32" height="24" rx="5" fill="#F5B038" stroke="${INK}" stroke-width="3"/>
        <rect x="-26" y="10" width="30" height="16" rx="4" fill="#2B6770" stroke="${INK}" stroke-width="3"/>
        ${bandaid(-2, 2, -16)}
      </g>
      <g transform="translate(144 208) rotate(26)">
        <rect x="-14" y="-10" width="32" height="24" rx="5" fill="#F5B038" stroke="${INK}" stroke-width="3"/>
        <rect x="-4" y="10" width="30" height="16" rx="4" fill="#2B6770" stroke="${INK}" stroke-width="3"/>
        ${bandaid(2, 2, 18)}
      </g>
    </g>
    <!-- ouch-rays off buckled knees -->
    <path d="M46,204 L36,198 M174,204 L184,198" stroke="#E0423A" stroke-width="2.4" stroke-linecap="round"/>
    ${sweatDrop(154, 146, 0.85)}
    <!-- limp dropped concussion gauntlet left -->
    <g transform="translate(30 184) rotate(-24)">
      <rect x="-18" y="-16" width="34" height="32" rx="7" fill="#D9982E" stroke="${INK}" stroke-width="3"/>
      <rect x="-16" y="-12" width="12" height="24" rx="3" fill="#B89B58" stroke="${INK}" stroke-width="2"/>
    </g>
    <!-- dropped unlit smoking volkanite gun right -->
    <g transform="translate(194 214) rotate(18)">
      <rect x="-18" y="-11" width="46" height="22" rx="4" fill="#5C4D42" stroke="${INK}" stroke-width="3"/>
      <rect x="2" y="-7" width="18" height="14" rx="2" fill="#8C5930" stroke="${INK}" stroke-width="1.8"/>
      <rect x="24" y="-7" width="9" height="14" rx="2" fill="#3F3630" stroke="${INK}" stroke-width="2"/>
    </g>
    <path d="M224,210 Q218,194 226,184" fill="none" stroke="#8C8375" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="3 3"/>
  `,
};

const banshee = {
  idleBubble: "REEEEEEEE!!",
  koBubble: "LOST MY VOICE",
  victoryBubble: "TOO SLOW!!",
  idleDraw: () => `
    ${groundShadow(110, 234, 62, 8)}
    <!-- wildly flowing crimson hair mane sweeping left (kept below y: 60) -->
    <path d="M98,118 Q62,74 16,86 Q44,98 32,116 Q58,108 18,136 Q52,132 34,158 Q74,142 98,144 Z"
      fill="#D92638" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M92,120 Q56,92 30,96 M86,128 Q54,116 32,132 M86,136 Q60,136 44,150"
      fill="none" stroke="#FF5E6C" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M92,114 Q62,82 28,88" fill="none" stroke="#9B1424" stroke-width="2" stroke-linecap="round"/>
    <!-- raised glowing cyan power sword angled safely below bubble zone -->
    <g transform="translate(174 148) rotate(32)">
      <path d="M0,-6 L8,-84 L0,-98 L-8,-84 L0,-6 Z" fill="#4BE3FF" opacity="0.32"/>
      <line x1="0" y1="22" x2="0" y2="-4" stroke="#4A525C" stroke-width="6" stroke-linecap="round"/>
      <path d="M-11,-4 H11 L8,-11 H-8 Z" fill="#E3B448" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M-6,-11 L-5,-78 L0,-92 L5,-78 L6,-11 Z" fill="#5CE6FF" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <line x1="0" y1="-15" x2="0" y2="-82" stroke="#E0FCFF" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <!-- fluttering teal waist sash behind -->
    <path d="M92,196 Q56,204 38,224 Q60,218 82,226 Q90,212 98,204 Z" fill="#2EC4B6" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- lithe bone-cream lunging legs -->
    <path d="M88,202 L68,232 H88 L104,206 Z" fill="#F3EBD8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M114,202 L134,232 H152 L128,198 Z" fill="#F3EBD8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- slender bone-cream Flork elf body -->
    <path d="M84,206 Q78,154 110,146 Q142,154 136,206 Z" fill="#F3EBD8" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M90,200 Q88,164 106,154" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
    <!-- crimson & gold shoulder pads -->
    <ellipse cx="80" cy="170" rx="11" ry="15" transform="rotate(14 80 170)" fill="#F3EBD8" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="140" cy="170" rx="11" ry="15" transform="rotate(-14 140 170)" fill="#F3EBD8" stroke="${INK}" stroke-width="3"/>
    <!-- waist belt & teal spirit-stone gem -->
    <path d="M86,194 Q110,202 134,194" fill="none" stroke="#9B1424" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="110" cy="178" rx="6.5" ry="9" fill="#E3B448" stroke="${INK}" stroke-width="2.2"/>
    <ellipse cx="110" cy="178" rx="4" ry="6" fill="#2EC4B6"/>
    <!-- tall pointed Howling Banshee crest helmet -->
    <path d="M84,128 Q78,86 106,76 Q116,96 132,126 Z" fill="#F3EBD8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M94,116 Q92,90 105,81" fill="none" stroke="#D92638" stroke-width="3" stroke-linecap="round"/>
    <!-- screaming skull mask face -->
    <path d="M86,136 Q84,108 112,108 Q140,108 138,136 Q136,162 112,164 Q88,162 86,136 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- sharp slanted mask brows + glowing cyan slit eyes -->
    <path d="M92,124 L108,132 M132,124 L116,132" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
    <ellipse cx="101" cy="133" rx="6" ry="3.8" transform="rotate(14 101 133)" fill="#1D2228"/>
    <ellipse cx="123" cy="133" rx="6" ry="3.8" transform="rotate(-14 123 133)" fill="#1D2228"/>
    <circle cx="102" cy="133" r="1.8" fill="#5CE6FF"/>
    <circle cx="122" cy="133" r="1.8" fill="#5CE6FF"/>
    <!-- huge open vertical screaming mouth -->
    <ellipse cx="112" cy="150" rx="11" ry="12" fill="#2B1418" stroke="${INK}" stroke-width="3"/>
    <path d="M106,143 H118 M107,156 H117" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
    <!-- comic shriek sound arcs clear of bubble zone -->
    <path d="M142,140 Q152,148 142,158 M152,134 Q166,148 152,164 M162,128 Q180,148 162,170"
      fill="none" stroke="#D92638" stroke-width="2.4" stroke-linecap="round"/>
    <!-- stick arm gripping power sword + lower hand firing shuriken pistol -->
    <path d="M142,168 Q158,164 170,154" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    <g transform="translate(158 192) rotate(8)">
      <path d="M-12,-7 H26 L34,0 L26,7 H-12 Z" fill="#F3EBD8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="-8" y="4" width="12" height="10" rx="2" fill="#4A525C" stroke="${INK}" stroke-width="2.2"/>
      <!-- tiny spinning shuriken ninja star flying out -->
      ${star(48, 0, 7, "#CBD5E1")}
    </g>
    <circle cx="144" cy="192" r="5" fill="#F3EBD8" stroke="${INK}" stroke-width="2.4"/>
  `,
  koDraw: () => `
    ${groundShadow(112, 234, 86, 9.5)}
    <!-- dizzy stars below bubble zone -->
    ${dizzyOrbit(108, 86, 38, 9)}
    <!-- wilted wet-mop crimson hair draped over floor -->
    <path d="M98,128 Q44,126 36,204 Q32,226 52,226 Q66,220 72,196 Q78,164 100,152 Z"
      fill="#B81D2B" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M124,132 Q166,136 172,202 Q174,220 156,220 Q144,210 140,188 Z"
      fill="#B81D2B" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- dropped shuriken pistol left + tiny stuck star -->
    <g transform="translate(36 218) rotate(168)">
      <path d="M-12,-7 H24 L30,0 L24,7 H-12 Z" fill="#E3DAC6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    </g>
    ${star(22, 200, 6.2, "#CBD5E1")}
    <!-- slumped bone-cream elf body -->
    <path d="M78,228 Q74,174 110,168 Q146,174 142,228 Z" fill="#F3EBD8" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- cozy knitted blue scarf wrapped around sore throat! -->
    <path d="M84,164 Q110,178 136,164 Q142,178 132,188 Q110,196 88,188 Q78,178 84,164 Z" fill="#63B3ED" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M98,186 L92,216 L108,214 L112,188 Z" fill="#4299E1" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <line x1="94" y1="208" x2="108" y2="207" stroke="#E0FCFF" stroke-width="2.4"/>
    <line x1="95" y1="199" x2="110" y2="198" stroke="#E0FCFF" stroke-width="2.2"/>
    <!-- teal gem dimmed -->
    <ellipse cx="110" cy="204" rx="5.5" ry="7.5" fill="#E3B448" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="110" cy="204" rx="3.2" ry="4.8" fill="#5A8C87"/>
    <!-- tilted askew crest helmet + skull mask -->
    <g transform="translate(110 138) rotate(-18)">
      <path d="M-24,-10 Q-30,-48 -4,-54 Q6,-36 22,-8 Z" fill="#F3EBD8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-16,-18 Q-16,-40 -6,-48" fill="none" stroke="#B81D2B" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M-26,-2 Q-26,-28 0,-28 Q26,-28 26,-2 Q24,22 0,24 Q-24,22 -26,-2 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <!-- sad X_X mask eyes -->
      ${xEye(-10, -4, 4.8, INK)}
      ${xEye(11, -4, 4.8, INK)}
      <!-- mouth covered by a big comic band-aid so she can't scream! -->
      <ellipse cx="0" cy="12" rx="9" ry="7" fill="#2B1418" stroke="${INK}" stroke-width="2.4"/>
      ${bandaid(0, 12, -10)}
    </g>
    <!-- tiny pathetic cough/squeak puff -->
    <circle cx="144" cy="158" r="4.5" fill="#FFFFFF" stroke="#8C8375" stroke-width="1.6"/>
    <circle cx="154" cy="150" r="3" fill="#FFFFFF" stroke="#8C8375" stroke-width="1.4"/>
    ${sweatDrop(148, 124, 0.85)}
    <!-- dropped unpowered grey power sword right -->
    <g transform="translate(184 218) rotate(82)">
      <line x1="0" y1="22" x2="0" y2="-4" stroke="#4A525C" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M-10,-4 H10 L7,-10 H-7 Z" fill="#C99A48" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-5,-10 L-4,-62 L0,-74 L4,-62 L5,-10 Z" fill="#A5B4C2" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    </g>
  `,
};

const avatar = {
  idleBubble: "BLOOD & ASH!",
  koBubble: "EXTINGUISHED",
  victoryBubble: "BURN IT ALL!",
  idleDraw: () => `
    ${groundShadow(110, 234, 76, 9)}
    <!-- ambient floating ember sparks kept clear of bubble -->
    <circle cx="38" cy="108" r="3.5" fill="#FF7A18"/>
    <circle cx="28" cy="144" r="2.8" fill="#FFE047"/>
    <circle cx="170" cy="116" r="3.2" fill="#FF7A18"/>
    <!-- blazing fire hair / war crown (kept below y: 60) -->
    <path d="M68,128 Q52,86 72,72 Q76,94 86,66 Q94,90 106,62 Q116,92 128,68 Q134,94 148,76 Q152,102 146,128 Z"
      fill="#E6321E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M78,126 Q72,96 86,80 Q96,102 106,76 Q116,102 126,84 Q134,104 138,126 Z"
      fill="#FF7A18"/>
    <path d="M90,126 Q94,102 106,90 Q116,104 124,126 Z" fill="#FFE047"/>
    <!-- towering Wailing Doom molten spear (tip at y: 66, clear of bubble!) -->
    <g transform="translate(194 152) rotate(6)">
      <path d="M-12,-46 L0,-92 L12,-46 L0,-34 Z" fill="#FF7A18" opacity="0.34"/>
      <line x1="0" y1="82" x2="0" y2="-38" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>
      <line x1="0" y1="82" x2="0" y2="-38" stroke="#473F42" stroke-width="4.6" stroke-linecap="round"/>
      <!-- bronze collar ring -->
      <rect x="-8" y="-38" width="16" height="8" rx="2" fill="#C99A48" stroke="${INK}" stroke-width="2.2"/>
      <!-- blazing molten spearhead -->
      <path d="M-11,-38 L-15,-56 L0,-86 L15,-56 L11,-38 Z" fill="#FF4514" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-5,-44 L-6,-58 L0,-76 L6,-58 L5,-44 Z" fill="#FFB82E"/>
      <line x1="0" y1="-46" x2="0" y2="-70" stroke="#FFF6B8" stroke-width="2.6" stroke-linecap="round"/>
      <!-- molten drip hanging off spear blade -->
      <path d="M-12,-42 Q-14,-30 -11,-26 Q-8,-30 -12,-42 Z" fill="#FF7A18" stroke="${INK}" stroke-width="1.6"/>
    </g>
    <!-- heroic dark iron legs & crimson war tabard -->
    <rect x="74" y="212" width="26" height="22" rx="4" fill="#302C2E" stroke="${INK}" stroke-width="3.2"/>
    <rect x="116" y="212" width="26" height="22" rx="4" fill="#302C2E" stroke="${INK}" stroke-width="3.2"/>
    <!-- broad dark molten-iron War God torso -->
    <path d="M52,158 Q54,126 108,126 Q162,126 164,158 L152,216 H64 Z"
      fill="#302C2E" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- soot shoulder plates -->
    <path d="M40,174 Q36,144 64,142 Q76,158 68,184 Q48,186 40,174 Z" fill="#3E383B" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M176,174 Q180,144 152,142 Q140,158 148,184 Q168,186 176,174 Z" fill="#3E383B" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- dripping glowing magma cracks across dark iron chest -->
    <path d="M108,156 L104,174 L114,186 L106,208 M104,174 L82,168 L74,178 M114,186 L136,174 L144,184 M78,194 L94,188 M136,196 L122,190"
      fill="none" stroke="#FF5A1F" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M108,156 L104,174 L114,186 L106,208 M104,174 L82,168 L74,178 M114,186 L136,174 L144,184"
      fill="none" stroke="#FFF3A1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- hanging lava drips -->
    <path d="M56,184 Q53,194 56,199 Q59,194 56,184 Z" fill="#FF7A18" stroke="${INK}" stroke-width="1.5"/>
    <!-- crimson loincloth sash -->
    <path d="M62,204 Q108,214 154,204 L148,220 Q108,226 68,220 Z" fill="#B81D24" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <polygon points="108,205 122,205 118,232 108,226 98,232 94,205" fill="#B81D24" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <!-- armored bronze horned brow war-helm -->
    <path d="M74,144 Q74,104 108,104 Q142,104 142,144 Q142,160 108,162 Q74,160 74,144 Z" fill="#302C2E" stroke="${INK}" stroke-width="3.4"/>
    <path d="M76,120 L66,94 L90,114 M140,120 L150,94 L126,114" fill="#C99A48" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- blazing triangular molten eyes & furnace grin -->
    <polygon points="84,128 102,135 88,140" fill="#FFF3A1" stroke="#FF5A1F" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="132,128 114,135 128,140" fill="#FFF3A1" stroke="#FF5A1F" stroke-width="2" stroke-linejoin="round"/>
    <path d="M88,148 Q108,162 128,148 Q108,154 88,148 Z" fill="#FF7A18" stroke="#FFF3A1" stroke-width="1.6"/>
    <!-- left clenched fiery iron fist -->
    <g transform="translate(36 184)">
      <rect x="-14" y="-12" width="26" height="24" rx="6" fill="#3E383B" stroke="${INK}" stroke-width="3"/>
      <path d="M-8,-6 H6 M-8,4 H6" stroke="#FF7A18" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <!-- right arm gripping spear -->
    <path d="M164,174 Q176,170 190,164" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 96, 9)}
    <!-- blue water splash puddle spreading under extinguished War God -->
    <path d="M16,226 Q22,210 66,210 Q114,206 168,210 Q218,212 224,226 Q218,238 118,237 Q22,238 16,226 Z"
      fill="#76C7F0" stroke="#2B729E" stroke-width="2.6" stroke-linejoin="round"/>
    <ellipse cx="64" cy="222" rx="18" ry="4" fill="#CBEFFF" opacity="0.8"/>
    <ellipse cx="176" cy="226" rx="20" ry="4" fill="#CBEFFF" opacity="0.8"/>
    <!-- dizzy orbit below bubble zone -->
    ${dizzyOrbit(108, 86, 38, 9)}
    <!-- tipped-over empty tin water bucket (hilarious sight gag!) -->
    <g transform="translate(38 206) rotate(-72)">
      <path d="M-18,-20 H18 L14,18 H-14 Z" fill="#9AA3AD" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-20" rx="18" ry="6" fill="#5A636E" stroke="${INK}" stroke-width="2.6"/>
      <path d="M-16,-14 Q-12,6 10,8" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="-14" y1="-6" x2="14" y2="-6" stroke="#C4CCD4" stroke-width="2"/>
    </g>
    <!-- rising white hiss steam plumes where fire crown used to be -->
    <path d="M84,116 Q76,98 88,84 M110,112 Q118,94 106,80 M132,118 Q142,102 132,88"
      fill="none" stroke="#9AA3AD" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 4"/>
    <circle cx="88" cy="108" r="9" fill="#EEF2F5" stroke="#8C949C" stroke-width="1.8"/>
    <circle cx="110" cy="100" r="11" fill="#F5F7F9" stroke="#8C949C" stroke-width="1.8"/>
    <circle cx="132" cy="110" r="8" fill="#E6EAEE" stroke="#8C949C" stroke-width="1.8"/>
    <!-- wilted soggy soot ash hair spikes -->
    <path d="M72,128 L66,112 L84,120 L92,106 L108,118 L122,106 L132,120 L146,112 L140,130 Z"
      fill="#4A494D" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- slumped cooled dull-grey iron body -->
    <path d="M56,224 Q54,142 108,136 Q162,142 160,224 Z" fill="#5E5B61" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M44,182 Q44,154 68,154 Q76,170 68,192 Q50,192 44,182 Z" fill="#4E4C52" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M172,182 Q172,154 148,154 Q140,170 148,192 Q166,192 172,182 Z" fill="#4E4C52" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- cooled dead charcoal cracks (just one tiny sad ember dot!) -->
    <path d="M108,164 L104,182 L114,194 L106,214 M104,182 L82,176 M114,194 L136,184"
      fill="none" stroke="#2D2B2E" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="104" cy="182" r="2.8" fill="#FF7A18"/>
    <!-- damp crimson sash -->
    <path d="M62,212 Q108,220 154,212 L150,224 H66 Z" fill="#8C262B" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <!-- cooled iron head with bump, band-aid, chalk X_X eyes & water droplets -->
    <path d="M74,150 Q74,116 108,116 Q142,116 142,150 Q142,164 108,166 Q74,164 74,150 Z" fill="#5E5B61" stroke="${INK}" stroke-width="3.4"/>
    <path d="M76,128 L66,112 L88,122 M140,128 L150,112 L128,122" fill="#8C7752" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    ${bump(92, 118, 13, 10)}
    ${bandaid(122, 122, 20)}
    ${xEye(94, 140, 5.5, "#EEF2F5")}
    ${xEye(122, 140, 5.5, "#EEF2F5")}
    <!-- shivering sad mouth -->
    <path d="M96,154 Q102,149 108,154 Q114,159 120,154" fill="none" stroke="#EEF2F5" stroke-width="2.6" stroke-linecap="round"/>
    <!-- wet dripping water drops off chin -->
    ${sweatDrop(82, 160, 0.8)}
    ${sweatDrop(134, 162, 0.72)}
    <!-- dropped sizzling blackened spear lying in right puddle -->
    <g transform="translate(184 218) rotate(84)">
      <line x1="0" y1="48" x2="0" y2="-28" stroke="${INK}" stroke-width="7.8" stroke-linecap="round"/>
      <line x1="0" y1="48" x2="0" y2="-28" stroke="#473F42" stroke-width="4" stroke-linecap="round"/>
      <path d="M-9,-28 L-12,-42 L0,-66 L12,-42 L9,-28 Z" fill="#46454A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    </g>
    <path d="M214,206 Q208,194 216,184 M224,208 Q228,198 222,190" fill="none" stroke="#9AA3AD" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 2"/>
  `,
};

// Absurdly oversized spiky Drukhari pauldron.
function spikyPauldron(x, y, side = 1, rot = 0) {
  return `
    <g transform="translate(${x} ${y}) scale(${side} 1) rotate(${rot})">
      <!-- 3 absurdly long metallic razor spikes jutting outward -->
      <path d="M-8,-14 L-38,-56 L6,-22 Z" fill="#9AA4B2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-14,-4 L-56,-22 L-10,6 Z" fill="#CBD5E1" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-12,8 L-48,18 L-6,18 Z" fill="#9AA4B2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- oversized dark-violet shoulder dome with jade rim -->
      <path d="M-18,16 Q-22,-22 10,-22 Q24,-8 18,22 Q0,28 -18,16 Z" fill="#3B2452" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-13,12 Q-14,-14 10,-16" fill="none" stroke="#2EDB9C" stroke-width="3" stroke-linecap="round"/>
    </g>
  `;
}

const kabalite = {
  idleBubble: "SO EDGY",
  koBubble: "MY OWN SPIKE",
  victoryBubble: "FREE PAIN!",
  idleDraw: () => `
    ${groundShadow(108, 234, 68, 8.5)}
    <!-- dramatic spiky purple cape fluttering behind -->
    <path d="M74,174 Q42,190 28,228 L56,216 L66,232 L88,214 Z" fill="#2A163D" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- sparkle star on edgy spike tip -->
    ${star(24, 96, 6.5, "#B8FFE2")}
    <!-- armored boots -->
    <rect x="82" y="214" width="22" height="20" rx="4" fill="#221233" stroke="${INK}" stroke-width="3.2"/>
    <rect x="114" y="214" width="22" height="20" rx="4" fill="#221233" stroke="${INK}" stroke-width="3.2"/>
    <!-- sleek dark-violet torso -->
    <path d="M76,220 Q72,158 109,154 Q146,158 142,220 Z" fill="#3B2452" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- neon jade armor rib trim -->
    <path d="M84,180 L109,192 L134,180 M86,196 L109,206 L132,196" fill="none" stroke="#2EDB9C" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <polygon points="109,206 118,214 109,222 100,214" fill="#CBD5E1" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <!-- absurdly oversized spiky pauldrons! -->
    ${spikyPauldron(68, 160, 1, -8)}
    ${spikyPauldron(150, 160, -1, -8)}
    <!-- sharp pointed Drukhari helmet with side blade-fins -->
    <path d="M80,140 L72,88 L96,112 L109,90 L122,112 L146,88 L138,140 Q136,162 109,164 Q82,162 80,140 Z"
      fill="#3B2452" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M90,122 Q109,116 128,122" fill="none" stroke="#633D87" stroke-width="3" stroke-linecap="round"/>
    <!-- fierce glowing jade slit eyes -->
    <polygon points="88,129 105,134 91,139" fill="#2EDB9C" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="130,129 113,134 127,139" fill="#2EDB9C" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- wicked smug Flork smirk -->
    <path d="M92,148 Q112,160 128,144" fill="none" stroke="#B8FFE2" stroke-width="3" stroke-linecap="round"/>
    <path d="M124,142 L130,146" fill="none" stroke="#B8FFE2" stroke-width="2.4" stroke-linecap="round"/>
    <!-- long splinter rifle with nasty bayonet blade -->
    <g transform="translate(154 190) rotate(-6)">
      <!-- venom crystal ammo drum underneath -->
      <rect x="-8" y="6" width="22" height="10" rx="3" fill="#70FF7D" stroke="${INK}" stroke-width="2.2"/>
      <!-- main jagged rifle body -->
      <path d="M-40,-6 H52 L58,-2 L52,5 H-40 L-46,2 Z" fill="#2A163D" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <line x1="-26" y1="-2" x2="36" y2="-2" stroke="#2EDB9C" stroke-width="2.2" stroke-linecap="round"/>
      <!-- oversized jagged bayonet blade -->
      <path d="M40,4 L78,12 L48,-3 Z" fill="#CBD5E1" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- venom drop off bayonet tip -->
      <path d="M76,13 Q79,22 76,26 Q73,22 76,13 Z" fill="#70FF7D" stroke="${INK}" stroke-width="1.5"/>
    </g>
    <circle cx="136" cy="192" r="5" fill="#3B2452" stroke="${INK}" stroke-width="2.4"/>
  `,
  koDraw: () => `
    ${groundShadow(112, 234, 88, 9.5)}
    <!-- puddle of glowing toxic splinter juice where bayonet lawn-darted floor -->
    <ellipse cx="204" cy="231" rx="22" ry="5.5" fill="#70FF7D" stroke="#18996B" stroke-width="2"/>
    <!-- splinter rifle stuck point-first in the floor like a lawn dart! -->
    <g transform="translate(198 168) rotate(76)">
      <path d="M-40,-6 H42 L48,-2 L42,5 H-40 Z" fill="#2A163D" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="-6" y="5" width="18" height="9" rx="2.5" fill="#70FF7D" stroke="${INK}" stroke-width="2"/>
      <path d="M32,4 L64,10 L40,-3 Z" fill="#CBD5E1" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    </g>
    <!-- wobble arcs next to lawn-darted rifle -->
    <path d="M178,132 Q172,144 176,156 M212,130 Q218,142 214,154" fill="none" stroke="#8C8375" stroke-width="2" stroke-linecap="round"/>
    <!-- dizzy stars below bubble zone -->
    ${dizzyOrbit(104, 78, 38, 9)}
    <!-- slumped Drukhari body leaning into his OWN giant spike! -->
    <g transform="rotate(-8 106 230)">
      <!-- snagged torn cape -->
      <path d="M72,180 Q38,194 24,226 L56,218 L66,232 L86,218 Z" fill="#2A163D" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- splayed boots -->
      <rect x="74" y="216" width="22" height="19" rx="4" fill="#221233" stroke="${INK}" stroke-width="3.2" transform="rotate(-14 85 225)"/>
      <rect x="114" y="216" width="22" height="19" rx="4" fill="#221233" stroke="${INK}" stroke-width="3.2" transform="rotate(14 125 225)"/>
      <!-- torso -->
      <path d="M74,222 Q72,162 109,158 Q146,162 142,222 Z" fill="#3B2452" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M84,186 L109,198 L134,186" fill="none" stroke="#2EDB9C" stroke-width="2.4" stroke-linecap="round"/>
      <!-- right oversized spiky pauldron flopped low -->
      ${spikyPauldron(150, 174, -1, 20)}
      <!-- crooked helmet with bonk bump, X & spiral eyes, shocked grimace -->
      <g transform="translate(109 138) rotate(-14)">
        <path d="M-29,2 L-36,-46 L-12,-24 L0,-44 L12,-24 L36,-46 L29,2 Q26,24 0,26 Q-26,24 -29,2 Z"
          fill="#3B2452" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
        ${bump(0, -28, 12, 9)}
        ${xEye(-12, -4, 5, "#70FFBB")}
        ${spiralEye(12, -4, 5.5, "#70FFBB")}
        <!-- shocked wavy ouch-mouth -->
        <path d="M-12,13 Q-6,8 0,13 Q6,18 12,12" fill="none" stroke="#B8FFE2" stroke-width="2.6" stroke-linecap="round"/>
        ${bandaid(14, -16, 20)}
      </g>
      <!-- SIGHT GAG: left oversized pauldron rotated UP so its HUGE spike pokes RIGHT into his own helmet! -->
      <g transform="translate(64 164) rotate(80)">
        ${spikyPauldron(0, 0, 1, 0)}
      </g>
    </g>
    <!-- bright comic BONK starburst right where his own spike poked his helmet! -->
    <polygon points="88,108 93,115 101,110 97,119 105,125 96,127 94,135 88,127 79,129 84,121 78,113 87,116"
      fill="#FFE066" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    ${sweatDrop(148, 126, 0.85)}
  `,
};

export const VOTANN_AELDARI_DOODLES = {
  hearthkyn,
  einhyr,
  banshee,
  avatar,
  kabalite,
};
