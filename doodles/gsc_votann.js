// Bespoke Napkin / Flork doodles for Genestealer Cults and Leagues of Votann.
// Zero <text> elements inside idleDraw/koDraw so Side B horizontal flips stay clean.
// Keep top-right (x: 92..232, y: 10..56) completely clear for the speech bubble.

import {
  INK,
  groundShadow,
  xEye,
  spiralEye,
  bandaid,
  star,
  dizzyOrbit,
  bump,
  sweatDrop,
} from "./core.js";

// Mining pickaxe helper for the Neophyte Hybrid.
function miningPick(x, y, rot = 0, scale = 1) {
  return `
    <g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
      <!-- stout wooden handle -->
      <rect x="-3.5" y="-6" width="7" height="44" rx="2.5" fill="#A67442" stroke="${INK}" stroke-width="2.6"/>
      <line x1="-1" y1="2" x2="-1" y2="30" stroke="#784E28" stroke-width="1.4" stroke-linecap="round"/>
      <!-- heavy steel pick head -->
      <path d="M-24,-10 Q0,-22 24,-10 Q14,-2 4,-2 H-4 Q-14,-2 -24,-10 Z"
        fill="#8E9AA6" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M-18,-9 Q0,-17 18,-9" fill="none" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
      <rect x="-6" y="-12" width="12" height="11" rx="2" fill="#5A646E" stroke="${INK}" stroke-width="2.2"/>
    </g>
  `;
}

// Bent red octagonal STOP/yield street sign (pure vector geometry, zero text).
function stopSignHammer(x, y, rot = 0) {
  return `
    <g transform="translate(${x} ${y}) rotate(${rot})">
      <!-- bent riveted metal street pole -->
      <path d="M-2,92 L2,54 Q3,42 -5,30 L-1,16" fill="none" stroke="${INK}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-2,92 L2,54 Q3,42 -5,30 L-1,16" fill="none" stroke="#8C96A3" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- metal mounting bolt bracket -->
      <rect x="-6" y="14" width="12" height="8" rx="1.5" fill="#5A646E" stroke="${INK}" stroke-width="2"/>
      <!-- chunky dented red octagon sign face -->
      <polygon points="-13,-30 13,-30 30,-13 28,11 12,26 -13,26 -30,11 -29,-12"
        fill="#D6302B" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- crisp white inner octagonal border -->
      <polygon points="-10.5,-24.5 10.5,-24.5 24,-10.5 22.5,8.5 9.5,20.5 -10.5,20.5 -24,8.5 -23,-9.5"
        fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- stylized white geometric strike bar and rivets (no lettering) -->
      <rect x="-15" y="-5.5" width="30" height="7" rx="2" fill="#FFFFFF" stroke="#8F1E1A" stroke-width="1.4"/>
      <circle cx="0" cy="-16" r="2.2" fill="#CBD5E1" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="0" cy="12" r="2.2" fill="#CBD5E1" stroke="${INK}" stroke-width="1.2"/>
      <!-- comic battle dent notch and scratch lines -->
      <path d="M18,-22 L12,-14 M-18,12 L-11,6" stroke="#FF9B96" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M22,-17 L28,-12 L25,-5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    </g>
  `;
}

// Crisp bolt-spark icon for flickering lamps and cyber shorts.
function sparkZap(x, y, s = 0.85, rot = 0) {
  return `<polygon transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" points="-2,-13 6,-13 1,-2 7,-2 -4,13 -1,2 -7,2" fill="#FFE066" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>`;
}

// Rugged knobby battle-bus tire with orange hubcap and teal lug ring.
function hekatonWheel(cx, cy, r = 20, dark = false, spinArcs = false) {
  const rubber = dark ? "#25292E" : "#363B42";
  const rim = dark ? "#B85614" : "#F27424";
  const bolt = dark ? "#1E6E64" : "#2A9D8F";
  const tread = dark ? "#1B1E22" : "#23272C";
  return `
    <g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${rubber}" stroke="${INK}" stroke-width="3.2"/>
      <!-- knobby rubber tread lugs around tire -->
      <path d="M${cx - r - 1},${cy} H${cx - r + 4} M${cx + r - 4},${cy} H${cx + r + 1} M${cx},${cy - r - 1} V${cy - r + 4} M${cx},${cy + r - 4} V${cy + r + 1}"
        stroke="${tread}" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M${cx - r * 0.72},${cy - r * 0.72} L${cx - r * 0.52},${cy - r * 0.52} M${cx + r * 0.72},${cy - r * 0.72} L${cx + r * 0.52},${cy - r * 0.52} M${cx - r * 0.72},${cy + r * 0.72} L${cx - r * 0.52},${cy + r * 0.52} M${cx + r * 0.72},${cy + r * 0.72} L${cx + r * 0.52},${cy + r * 0.52}"
        stroke="${tread}" stroke-width="3.4" stroke-linecap="round"/>
      <!-- orange hubcap -->
      <circle cx="${cx}" cy="${cy}" r="${r * 0.54}" fill="${rim}" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.24}" fill="${bolt}" stroke="${INK}" stroke-width="1.8"/>
      ${
        spinArcs
          ? `
        <path d="M${cx - r - 5},${cy - 8} Q${cx - r - 7},${cy - r - 4} ${cx - 4},${cy - r - 6}" fill="none" stroke="#8C8375" stroke-width="2" stroke-linecap="round"/>
        <path d="M${cx + r + 5},${cy + 6} Q${cx + r + 8},${cy - r * 0.4} ${cx + r * 0.5},${cy - r - 5}" fill="none" stroke="#8C8375" stroke-width="2" stroke-linecap="round"/>
      `
          : ""
      }
    </g>
  `;
}

// ============================================================
// 1. GENESTEALER CULTS — NEOPHYTE HYBRID
// ============================================================
const neophyte = {
  idleBubble: "JOIN DA CULT",
  koBubble: "SHIFT OVER...",
  victoryBubble: "UNION WINS!",
  idleDraw: () => `
    ${groundShadow(110, 234, 68, 8.5)}
    <!-- soft headlamp light cone kept below y: 62 -->
    <polygon points="122,97 224,78 228,136 122,107" fill="#FFF3A1" opacity="0.28"/>
    <!-- mining oxygen/battery pack on back left -->
    <rect x="48" y="144" width="22" height="50" rx="5" fill="#4E555E" stroke="${INK}" stroke-width="3.2"/>
    <rect x="52" y="154" width="14" height="10" rx="2" fill="#E8921F" stroke="${INK}" stroke-width="2"/>
    <path d="M58,144 Q52,126 68,120" fill="none" stroke="#E8921F" stroke-width="3.5" stroke-linecap="round"/>
    <!-- heavy work boots with yellow toe caps -->
    <rect x="76" y="216" width="27" height="19" rx="5" fill="#3B3540" stroke="${INK}" stroke-width="3.2"/>
    <rect x="114" y="216" width="27" height="19" rx="5" fill="#3B3540" stroke="${INK}" stroke-width="3.2"/>
    <path d="M77,226 H102 M115,226 H140" stroke="#F5C52B" stroke-width="3"/>
    <!-- purple-tinted mining jumpsuit torso -->
    <path d="M68,220 Q64,158 84,150 H134 Q154,158 150,220 Z" fill="#6B527A" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M74,214 Q72,174 88,162" fill="none" stroke="#8F73A1" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
    <!-- industrial harness straps, buckle and hazard pads -->
    <path d="M84,150 L92,202 M134,150 L126,202" stroke="#3F4852" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M68,198 H150" stroke="#3F4852" stroke-width="7.5" stroke-linecap="round"/>
    <rect x="100" y="191" width="18" height="14" rx="2.5" fill="#E8921F" stroke="${INK}" stroke-width="2.2"/>
    <!-- geometric cog emblem on chest -->
    <circle cx="109" cy="174" r="8" fill="#4A525C" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="109" cy="174" r="4" fill="#9E62BA" stroke="${INK}" stroke-width="1.6"/>
    <!-- shoulder pads with orange safety stripe -->
    <ellipse cx="70" cy="162" rx="12" ry="13" fill="#4A525C" stroke="${INK}" stroke-width="3"/>
    <path d="M61,160 L79,156" stroke="#F5C52B" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="148" cy="162" rx="12" ry="13" fill="#4A525C" stroke="${INK}" stroke-width="3"/>
    <path d="M139,156 L157,160" stroke="#F5C52B" stroke-width="3.5" stroke-linecap="round"/>
    <!-- THIRD tiny extra mutant arm poking out left side waving a mining pick! -->
    <g>
      <path d="M74,178 Q50,174 42,146" fill="none" stroke="${INK}" stroke-width="9.5" stroke-linecap="round"/>
      <path d="M74,178 Q50,174 42,146" fill="none" stroke="#B399C7" stroke-width="5" stroke-linecap="round"/>
      ${miningPick(36, 132, -26, 0.9)}
      <circle cx="42" cy="146" r="6" fill="#B399C7" stroke="${INK}" stroke-width="2.4"/>
      <path d="M36,142 L33,139 M40,140 L39,136" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      <!-- cute little wave motion arcs -->
      <path d="M12,110 Q8,120 12,130 M18,104 Q14,116 18,128" fill="none" stroke="#8C8375" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    <!-- pale lavender-tinted Flork hybrid head with alien forehead ridges -->
    <path d="M74,142 Q74,104 109,104 Q144,104 144,142 Q144,160 109,162 Q74,160 74,142 Z"
      fill="#C7B8D4" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- subtle curved alien brow ridges -->
    <path d="M84,122 Q98,116 109,122 Q120,116 134,122" fill="none" stroke="#7A5A94" stroke-width="2.2" stroke-linecap="round"/>
    <!-- sneaky grumpy Flork eyes and cult grin -->
    <path d="M86,129 L102,134 M132,129 L116,134" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="96" cy="138" r="3.8" fill="${INK}"/>
    <circle cx="122" cy="138" r="3.8" fill="${INK}"/>
    <circle cx="97.2" cy="136.8" r="1.2" fill="#FFFFFF"/>
    <circle cx="123.2" cy="136.8" r="1.2" fill="#FFFFFF"/>
    <path d="M94,149 Q110,158 126,147" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    <!-- tiny alien fang tooth -->
    <polygon points="118,150 122,150 120,155" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
    <!-- iconic yellow mining hard-hat with glowing headlamp -->
    <path d="M68,116 Q72,78 109,78 Q146,78 150,116 Z" fill="#F5C52B" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M98,79 Q109,75 120,79 L117,108 H101 Z" fill="#E3B119" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M78,108 Q82,88 100,84" fill="none" stroke="#FFF2A6" stroke-width="2.8" stroke-linecap="round" opacity="0.8"/>
    <!-- hard-hat brim -->
    <path d="M62,116 Q109,124 158,114 Q156,122 109,126 Q66,124 62,116 Z" fill="#D9A318" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- mounted glowing mining headlamp -->
    <rect x="108" y="92" width="16" height="15" rx="3" fill="#4A525C" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="122" cy="99.5" r="5.5" fill="#FFF8B8" stroke="${INK}" stroke-width="2"/>
    <circle cx="122" cy="99.5" r="2.6" fill="#FFFFFF"/>
    <!-- right arm aiming chunky hybrid autogun -->
    <g transform="translate(166 184) rotate(-5)">
      <!-- curved mag -->
      <path d="M2,8 Q6,22 14,24 L21,21 Q15,14 13,8 Z" fill="#4A525C" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- grip -->
      <rect x="-12" y="6" width="9" height="14" rx="2" fill="#5A3F6E" stroke="${INK}" stroke-width="2.4" transform="rotate(14 -8 12)"/>
      <!-- receiver body -->
      <rect x="-24" y="-10" width="54" height="18" rx="3" fill="#5A646E" stroke="${INK}" stroke-width="3.2"/>
      <rect x="-18" y="-10" width="14" height="7" rx="1.5" fill="#6B527A" stroke="${INK}" stroke-width="2"/>
      <!-- ribbed barrel and muzzle -->
      <rect x="30" y="-6" width="24" height="9" rx="2" fill="#3F4852" stroke="${INK}" stroke-width="2.8"/>
      <line x1="36" y1="-6" x2="36" y2="3" stroke="#8E9AA6" stroke-width="2"/>
      <line x1="43" y1="-6" x2="43" y2="3" stroke="#8E9AA6" stroke-width="2"/>
      <rect x="52" y="-8" width="8" height="13" rx="1.5" fill="#2A2F36" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="63" cy="-2" r="3.5" fill="#FF9F43" opacity="0.8"/>
    </g>
    <circle cx="150" cy="188" r="6.5" fill="#B399C7" stroke="${INK}" stroke-width="2.6"/>
  `,
  koDraw: () => `
    ${groundShadow(112, 234, 88, 9.5)}
    <!-- dizzy orbit safely clear of top-right bubble -->
    ${dizzyOrbit(104, 82, 38, 9)}
    <!-- dropped mining pick on the left -->
    ${miningPick(32, 212, -62, 0.92)}
    <!-- tiny chipped yellow hard-hat shard on floor -->
    <polygon points="62,226 70,221 73,230 63,232" fill="#F5C52B" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- slumped purple mining body -->
    <g transform="rotate(-8 108 232)">
      <!-- oxygen pack -->
      <rect x="46" y="152" width="20" height="46" rx="4" fill="#4E555E" stroke="${INK}" stroke-width="3.2"/>
      <!-- splayed boots -->
      <rect x="68" y="218" width="26" height="17" rx="5" fill="#3B3540" stroke="${INK}" stroke-width="3.2" transform="rotate(-14 81 226)"/>
      <rect x="116" y="218" width="26" height="17" rx="5" fill="#3B3540" stroke="${INK}" stroke-width="3.2" transform="rotate(14 129 226)"/>
      <!-- torso -->
      <path d="M68,222 Q64,164 84,156 H134 Q154,164 150,222 Z" fill="#6B527A" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M84,156 L92,204 M134,156 L126,204" stroke="#3F4852" stroke-width="6" stroke-linecap="round"/>
      <path d="M68,200 H150" stroke="#3F4852" stroke-width="7" stroke-linecap="round"/>
      <rect x="100" y="193" width="18" height="13" rx="2" fill="#E8921F" stroke="${INK}" stroke-width="2"/>
      <!-- limp 3rd extra arm flopped downward -->
      <path d="M74,182 Q52,190 48,208" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
      <path d="M74,182 Q52,190 48,208" fill="none" stroke="#B399C7" stroke-width="4.8" stroke-linecap="round"/>
      <circle cx="48" cy="210" r="5.5" fill="#B399C7" stroke="${INK}" stroke-width="2.2"/>
      <!-- tilted hybrid head with X-eye, spiral-eye and ouch mouth -->
      <g transform="translate(109 138) rotate(-14)">
        <path d="M-34,4 Q-34,-32 0,-32 Q34,-32 34,4 Q34,22 0,24 Q-34,22 -34,4 Z"
          fill="#C7B8D4" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
        ${xEye(-13, 0, 5.2, INK)}
        ${spiralEye(13, 0, 5.8, INK)}
        <path d="M-11,13 Q-5,8 0,13 Q5,18 11,12" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
        <!-- big bonk bump and bandaid -->
        ${bump(-22, -16, 10, 8)}
        ${bandaid(16, -22, 24)}
        <!-- cracked yellow hard-hat askew -->
        <g transform="translate(2 -22) rotate(12)">
          <path d="M-40,10 Q-36,-26 0,-26 Q36,-26 40,10 Z" fill="#F5C52B" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M-44,10 Q0,17 44,9" fill="none" stroke="#D9A318" stroke-width="5" stroke-linecap="round"/>
          <!-- dramatic jagged crack down crown -->
          <path d="M-8,-25 L-2,-12 L-10,-2 L-3,10 M-2,-12 L8,-6" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- flickering dead headlamp -->
          <rect x="6" y="-12" width="15" height="14" rx="2.5" fill="#4A525C" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="19" cy="-5" r="5" fill="#636B73" stroke="${INK}" stroke-width="2"/>
          <line x1="16" y1="-8" x2="22" y2="-2" stroke="${INK}" stroke-width="1.6"/>
        </g>
      </g>
    </g>
    <!-- flickering headlamp sparks and curl of smoke -->
    ${sparkZap(148, 96, 0.72, 22)}
    ${sparkZap(156, 118, 0.55, 58)}
    <path d="M138,88 Q144,74 134,64" fill="none" stroke="#8C8375" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 3"/>
    ${sweatDrop(150, 146, 0.85)}
    <!-- dropped smoking hybrid autogun on floor right -->
    <g transform="translate(184 216) rotate(16)">
      <path d="M2,7 Q5,18 11,20 L17,17 Q12,12 11,7 Z" fill="#4A525C" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="-20" y="-9" width="48" height="16" rx="3" fill="#5A646E" stroke="${INK}" stroke-width="3"/>
      <rect x="28" y="-5" width="20" height="8" rx="1.5" fill="#3F4852" stroke="${INK}" stroke-width="2.6"/>
    </g>
    <path d="M224,218 Q218,200 226,188 Q232,178 222,168" fill="none" stroke="#8C8375" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 3"/>
  `,
};

// ============================================================
// 2. GENESTEALER CULTS — ABERRANT
// ============================================================
const aberrant = {
  idleBubble: "BONK TIME!",
  koBubble: "MY HEAD...",
  victoryBubble: "SMASHED IT!",
  idleDraw: () => `
    ${groundShadow(116, 234, 82, 10)}
    <!-- motion whoosh lines behind swung bent STOP road sign (left of x: 92) -->
    <path d="M14,132 Q6,98 24,72 M22,144 Q18,118 28,96" fill="none" stroke="#8C8375" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="5 4"/>
    <!-- dorsal lumpy mutant spine bumps on back -->
    <circle cx="88" cy="112" r="14" fill="#7A5B96" stroke="${INK}" stroke-width="3.2"/>
    <circle cx="114" cy="108" r="13" fill="#8B6CA8" stroke="${INK}" stroke-width="3.2"/>
    <circle cx="138" cy="118" r="11" fill="#7A5B96" stroke="${INK}" stroke-width="3"/>
    <!-- huge mismatched mutant feet / boots -->
    <rect x="74" y="212" width="32" height="22" rx="6" fill="#3D434D" stroke="${INK}" stroke-width="3.2"/>
    <path d="M74,226 H106" stroke="#5A646E" stroke-width="3"/>
    <!-- bare purple mutant foot with chunky toes -->
    <path d="M126,232 Q126,214 148,214 Q166,214 166,232 Z" fill="#8B6CA8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M144,222 V232 M154,223 V232" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <!-- hulking lumpy violet-skinned mutant torso -->
    <path d="M58,154 Q52,108 112,108 Q174,108 176,158 L166,216 Q120,224 72,216 Z"
      fill="#8B6CA8" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- chunky highlight and deep purple shade -->
    <path d="M68,144 Q74,118 116,116 Q96,128 84,148 Q72,164 74,198 Z" fill="#AE92C9" opacity="0.58"/>
    <path d="M74,194 Q120,206 168,194 L164,214 H76 Z" fill="#64497F" opacity="0.55"/>
    <!-- ripped dark grey mining overalls and one orange suspender -->
    <path d="M70,174 L84,180 L94,172 L114,184 L132,174 L148,182 L166,174 L166,218 H72 Z"
      fill="#3F4652" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M88,120 L102,176" stroke="#D96F24" stroke-width="11" stroke-linecap="round"/>
    <path d="M88,120 L102,176" stroke="${INK}" stroke-width="2" stroke-dasharray="1 0" opacity="0.35"/>
    <rect x="97" y="170" width="14" height="12" rx="2" fill="#E3B448" stroke="${INK}" stroke-width="2"/>
    <rect x="128" y="196" width="20" height="14" rx="2" fill="#4E555E" stroke="${INK}" stroke-width="2"/>
    <!-- big goofy lumpy mutant head tucked between shoulders -->
    <path d="M88,148 Q84,112 118,112 Q152,112 150,148 Q150,168 118,168 Q88,168 88,148 Z"
      fill="#9A7CB8" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- protruding heavy lumpy brow -->
    <path d="M90,128 Q118,120 148,128" fill="none" stroke="#64497F" stroke-width="3.4" stroke-linecap="round"/>
    <!-- goofy asymmetric angry eyes (one big, one squinty) -->
    <circle cx="105" cy="136" r="8.5" fill="#FFFFFF" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="107" cy="137" r="3.4" fill="${INK}"/>
    <circle cx="131" cy="138" r="5.5" fill="#FFFFFF" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="130" cy="138" r="2.6" fill="${INK}"/>
    <path d="M94,126 L112,130 M139,130 L124,132" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
    <!-- huge underbite goofy grin with crooked tusks -->
    <path d="M98,154 Q120,162 142,152" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <polygon points="104,155 109,156 106,148" fill="#FFF7E6" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <polygon points="130,155 135,154 133,147" fill="#FFF7E6" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <!-- huge right meaty clenched mutant fist -->
    <g transform="translate(184 186)">
      <path d="M-20,-18 Q-6,-22 10,-16 Q22,-8 20,14 Q14,26 -10,22 Q-26,18 -20,-18 Z"
        fill="#8B6CA8" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M-6,-4 H14 M-6,6 H14" stroke="#5A3E73" stroke-width="2.4" stroke-linecap="round"/>
      <!-- ragged wrist cloth wrap -->
      <rect x="-26" y="-12" width="12" height="28" rx="3" fill="#D96F24" stroke="${INK}" stroke-width="2.4"/>
    </g>
    <!-- left huge muscular mutant arm swinging the giant bent STOP road-sign hammer! -->
    ${stopSignHammer(50, 96, -24)}
    <g transform="translate(76 168) rotate(-24)">
      <rect x="-18" y="-18" width="38" height="34" rx="10" fill="#8B6CA8" stroke="${INK}" stroke-width="3.4"/>
      <path d="M-8,-14 V10 M2,-14 V10" stroke="#5A3E73" stroke-width="2.2" stroke-linecap="round"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 96, 10)}
    <!-- dizzy orbit safely below y: 56 -->
    ${dizzyOrbit(108, 76, 42, 9.5)}
    <!-- flying tiny gravel chips from bonk -->
    <polygon points="22,218 29,212 33,222" fill="#9B968C" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="204,224 212,219 214,228" fill="#9B968C" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- splayed hulking violet arms and legs squashed flat on ground -->
    <path d="M52,200 Q30,204 20,188 Q12,172 30,166 Q44,162 66,180 Z" fill="#8B6CA8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M168,200 Q192,204 204,188 Q212,174 196,166 Q180,162 158,180 Z" fill="#8B6CA8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="46" y="216" width="34" height="19" rx="6" fill="#3D434D" stroke="${INK}" stroke-width="3.2" transform="rotate(-12 63 225)"/>
    <path d="M148,232 Q148,214 172,214 Q190,214 188,232 Z" fill="#8B6CA8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- squished wide mutant torso in ripped grey overalls -->
    <path d="M54,224 Q48,162 112,158 Q176,162 170,224 Z" fill="#8B6CA8" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M62,190 L82,198 L104,188 L128,198 L152,188 L164,194 L164,224 H60 Z"
      fill="#3F4652" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M86,166 L98,194" stroke="#D96F24" stroke-width="9.5" stroke-linecap="round"/>
    <!-- goofy squished head peeking out with spiral eyes and tongue -->
    <path d="M78,168 Q76,130 112,130 Q148,130 146,168 Q144,188 112,188 Q80,188 78,168 Z"
      fill="#9A7CB8" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    ${spiralEye(98, 158, 7.2, INK)}
    ${spiralEye(128, 158, 7.2, INK)}
    <!-- woozy mouth with pink tongue flopped out -->
    <path d="M98,176 Q112,172 126,177" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M116,175 Q122,188 128,178" fill="#E87A90" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <!-- crushed bent red STOP road-sign dropped sideways ON TOP of his noggin! -->
    <g transform="translate(128 116) rotate(78)">
      ${stopSignHammer(0, 0, 0)}
    </g>
    <!-- BIG cartoon bump peeking at sign rim and two comic bandaids -->
    ${bump(104, 122, 15, 11)}
    ${bandaid(104, 120, -14)}
    ${bandaid(136, 110, 18)}
    ${bandaid(42, 184, 24)}
    <!-- bonk starburst flashes beside sign -->
    <polygon points="82,98 87,104 94,100 90,108 97,112 88,113 85,121 81,113 73,115 77,108 72,101 80,104"
      fill="#FFE066" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    ${sweatDrop(160, 146, 0.9)}
  `,
};

// ============================================================
// 3. GENESTEALER CULTS — BROODLORD PATRIARCH
// ============================================================
const patriarch = {
  idleBubble: "FOUR ARMS!",
  koBubble: "BACK IN SEWER",
  victoryBubble: "ASCENSION!",
  idleDraw: () => `
    ${groundShadow(112, 234, 86, 10)}
    <!-- pulsing pink/magenta psychic rings radiating safely below y: 62 -->
    <ellipse cx="108" cy="108" rx="68" ry="20" fill="none" stroke="#E85DC4" stroke-width="2.4" stroke-dasharray="8 6" opacity="0.85"/>
    <ellipse cx="108" cy="108" rx="52" ry="15" fill="none" stroke="#C43EA8" stroke-width="2.2" opacity="0.75"/>
    <path d="M24,102 Q16,112 24,122 M192,102 Q200,112 192,122" fill="none" stroke="#E85DC4" stroke-width="2.4" stroke-linecap="round"/>
    <!-- dark open sewer hole and cracked manhole cover under crouched feet -->
    <ellipse cx="112" cy="222" rx="74" ry="15" fill="#1C2026" stroke="${INK}" stroke-width="3.2"/>
    <!-- tilted cracked cast-iron manhole lid propped slightly beneath him -->
    <g transform="translate(114 224) rotate(-2)">
      <ellipse cx="0" cy="0" rx="64" ry="11.5" fill="#5C636E" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="0" cy="-1" rx="52" ry="8" fill="none" stroke="#3D434D" stroke-width="1.8"/>
      <path d="M-32,-2 H32 M-18,-7 V5 M0,-8 V6 M18,-7 V5" stroke="#363B42" stroke-width="1.8" stroke-linecap="round"/>
      <!-- dramatic jagged crack across manhole lid -->
      <path d="M12,-10 L4,-1 L16,5 L10,11" fill="none" stroke="#1C2026" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <!-- curling segmented purple alien tail peeking left -->
    <path d="M74,202 Q30,214 26,184 Q24,168 38,166" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
    <path d="M74,202 Q30,214 26,184 Q24,168 38,166" fill="none" stroke="#5E2A7E" stroke-width="5.5" stroke-linecap="round"/>
    <polygon points="34,158 48,164 38,174" fill="#8A45B5" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <!-- hunched spiky dorsal carapace rising behind head (y >= 68) -->
    <path d="M74,116 L64,86 L86,98 L94,72 L108,90 L122,74 L132,96 L150,84 L144,116 Z"
      fill="#5E2A7E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- UPPER PAIR OF ARMS (2 of 4) raised wide with huge scything ivory talons -->
    <g>
      <path d="M76,144 Q46,128 38,108" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
      <path d="M76,144 Q46,128 38,108" fill="none" stroke="#7B3CA1" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M38,108 L14,96 L32,120 Z" fill="#EFE9DC" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M40,104 L26,80 L46,98 Z" fill="#EFE9DC" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    </g>
    <g>
      <path d="M148,144 Q178,128 186,108" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
      <path d="M148,144 Q178,128 186,108" fill="none" stroke="#7B3CA1" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M186,108 L210,96 L192,120 Z" fill="#EFE9DC" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M184,104 L198,80 L178,98 Z" fill="#EFE9DC" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    </g>
    <!-- crouched hind clawed legs gripping manhole rim -->
    <path d="M78,188 Q58,200 66,222 H92 L90,196 Z" fill="#5E2A7E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M146,188 Q166,200 158,222 H132 L134,196 Z" fill="#5E2A7E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M68,222 L62,229 M78,222 L76,230 M146,222 L148,230 M156,222 L162,229" stroke="#EFE9DC" stroke-width="2.6" stroke-linecap="round"/>
    <!-- towering hunched creepy purple torso with segmented lavender belly -->
    <path d="M72,196 Q68,132 112,128 Q156,132 152,196 Q112,212 72,196 Z"
      fill="#5E2A7E" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M90,152 Q112,146 134,152 Q132,188 112,198 Q92,188 90,152 Z"
      fill="#B485C9" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M94,164 Q112,170 130,164 M96,178 Q112,184 128,178" fill="none" stroke="#6E3B8A" stroke-width="2.2" stroke-linecap="round"/>
    <!-- LOWER PAIR OF ARMS (4 of 4!) flexing inward with creepy little claws -->
    <g>
      <path d="M78,166 Q44,168 48,186" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <path d="M78,166 Q44,168 48,186" fill="none" stroke="#9B63BD" stroke-width="5" stroke-linecap="round"/>
      <path d="M44,186 L34,196 M48,188 L46,200 M53,186 L58,196" stroke="#EFE9DC" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <g>
      <path d="M146,166 Q180,168 176,186" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <path d="M146,166 Q180,168 176,186" fill="none" stroke="#9B63BD" stroke-width="5" stroke-linecap="round"/>
      <path d="M180,186 L190,196 M176,188 L178,200 M171,186 L166,196" stroke="#EFE9DC" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <!-- huge bulbous Patriarch brain-head with cranial ridges -->
    <path d="M74,132 Q66,86 112,86 Q158,86 150,132 Q146,160 112,162 Q78,160 74,132 Z"
      fill="#6D3291" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- brain-ridge highlights -->
    <path d="M84,104 Q112,92 140,104 M92,113 Q112,104 132,113" fill="none" stroke="#A665CE" stroke-width="2.6" stroke-linecap="round"/>
    <!-- HUGE glowing yellow eyes with creepy slit pupils -->
    <ellipse cx="95" cy="126" rx="13" ry="9.5" transform="rotate(14 95 126)" fill="#FFF266" stroke="${INK}" stroke-width="2.8"/>
    <ellipse cx="129" cy="126" rx="13" ry="9.5" transform="rotate(-14 129 126)" fill="#FFF266" stroke="${INK}" stroke-width="2.8"/>
    <ellipse cx="97" cy="126" rx="2.6" ry="6.2" fill="${INK}"/>
    <ellipse cx="127" cy="126" rx="2.6" ry="6.2" fill="${INK}"/>
    <!-- toothy hissing maw and long sneaky tongue -->
    <path d="M90,144 Q112,158 134,144 Q112,140 90,144 Z" fill="#2A0E33" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M97,144 L100,150 L104,144 M110,143 L112,150 L115,143 M120,144 L123,150 L127,144" fill="#FFFFFF"/>
    <path d="M110,150 Q114,162 122,164" fill="none" stroke="#E85DC4" stroke-width="2.6" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(112, 234, 88, 10)}
    <!-- fizzled broken pink psychic squiggle floating lamely down -->
    <path d="M44,106 Q54,96 64,106 M162,102 Q172,112 182,102" fill="none" stroke="#C43EA8" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 4"/>
    <!-- dizzy orbit safely clear of bubble -->
    ${dizzyOrbit(112, 84, 38, 9)}
    <!-- thick cast-iron sewer manhole opening -->
    <ellipse cx="112" cy="214" rx="76" ry="20" fill="#68707A" stroke="${INK}" stroke-width="3.4"/>
    <ellipse cx="112" cy="214" rx="64" ry="15" fill="#171A20" stroke="${INK}" stroke-width="3"/>
    <!-- sad little green sewer slime drip -->
    <path d="M168,224 Q165,232 168,236 Q171,232 168,224 Z" fill="#7AC74F" stroke="${INK}" stroke-width="1.4"/>
    <!-- drooping purple tail curling limply out left side of manhole -->
    <path d="M62,216 Q28,224 22,196" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M62,216 Q28,224 22,196" fill="none" stroke="#5E2A7E" stroke-width="4.6" stroke-linecap="round"/>
    <!-- Patriarch's bonked squished purple head peeking out of the dark sewer -->
    <path d="M74,206 Q72,148 112,148 Q152,148 150,206 Q112,216 74,206 Z"
      fill="#6D3291" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- peeking pale-yellow eyes turned into comic X-eyes! -->
    <ellipse cx="94" cy="184" rx="12" ry="9" fill="#FFF5A3" stroke="${INK}" stroke-width="2.6"/>
    <ellipse cx="130" cy="184" rx="12" ry="9" fill="#FFF5A3" stroke="${INK}" stroke-width="2.6"/>
    ${xEye(94, 184, 5, INK)}
    ${xEye(130, 184, 5, INK)}
    <!-- weak peeking purple claws gripping the front manhole rim -->
    <g>
      <circle cx="66" cy="214" r="8" fill="#8A45B5" stroke="${INK}" stroke-width="2.8"/>
      <path d="M60,219 L58,226 M66,220 L66,227 M72,219 L74,226" stroke="#EFE9DC" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    <g>
      <circle cx="158" cy="214" r="8" fill="#8A45B5" stroke="${INK}" stroke-width="2.8"/>
      <path d="M152,219 L150,226 M158,220 L158,227 M164,219 L166,226" stroke="#EFE9DC" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    <!-- tiny second lower claw pair peeking weakly beside ears -->
    <path d="M58,196 L50,192 M60,202 L52,202 M166,196 L174,192 M164,202 L172,202" stroke="#EFE9DC" stroke-width="2.4" stroke-linecap="round"/>
    <!-- peeking forehead bump under manhole hat rim -->
    ${bump(92, 152, 11, 8)}
    <!-- heavy cracked cast-iron manhole cover resting on his head like a hat! -->
    <g transform="translate(114 146) rotate(-10)">
      <ellipse cx="0" cy="0" rx="64" ry="18" fill="#5C636E" stroke="${INK}" stroke-width="3.4"/>
      <ellipse cx="0" cy="-2" rx="52" ry="12" fill="#707885" stroke="#363B42" stroke-width="2"/>
      <!-- manhole grate pattern -->
      <path d="M-36,-2 H36 M-22,-10 V6 M0,-12 V8 M22,-10 V6" stroke="#363B42" stroke-width="2" stroke-linecap="round"/>
      <!-- crack across hat rim -->
      <path d="M18,-16 L10,-4 L20,4 L12,16" fill="none" stroke="#1C2026" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- tiny lifting holes -->
      <circle cx="-38" cy="0" r="2.6" fill="#1C2026"/>
      <circle cx="38" cy="0" r="2.6" fill="#1C2026"/>
      <!-- comic bandaid slapped right on the manhole hat -->
      ${bandaid(-20, -4, -18)}
    </g>
    <!-- little comic bonk dust puffs -->
    <circle cx="48" cy="176" r="5" fill="#E6E9EC" stroke="#7A828A" stroke-width="1.6"/>
    <circle cx="176" cy="166" r="5.5" fill="#E6E9EC" stroke="#7A828A" stroke-width="1.6"/>
    ${sweatDrop(166, 186, 0.8)}
  `,
};

// ============================================================
// 4. LEAGUES OF VOTANN — CTHONIAN BESERK
// ============================================================
// Gigantic rocket-assisted seismic concussion maul.
function seismicMaul(x, y, rot = 0) {
  return `
    <g transform="translate(${x} ${y}) rotate(${rot})">
      <!-- shockwave motion rings around maul head -->
      <path d="M-36,-24 Q-44,-4 -36,16" fill="none" stroke="#4BE3FF" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M36,-24 Q44,-4 36,16" fill="none" stroke="#FFE066" stroke-width="2.2" stroke-linecap="round"/>
      <!-- heavy reinforced shaft -->
      <rect x="-5.5" y="10" width="11" height="84" rx="3" fill="#4A525C" stroke="${INK}" stroke-width="3"/>
      <rect x="-6.5" y="34" width="13" height="10" rx="2" fill="#2A9D8F" stroke="${INK}" stroke-width="2"/>
      <!-- GIGANTIC blocky concussion hammer head -->
      <rect x="-32" y="-26" width="64" height="42" rx="6" fill="#5A646E" stroke="${INK}" stroke-width="3.4"/>
      <rect x="-32" y="-12" width="64" height="14" fill="#F27424" stroke="${INK}" stroke-width="2.2"/>
      <!-- glowing cyan seismic emitter strike plates on both ends -->
      <rect x="-36" y="-20" width="10" height="30" rx="2.5" fill="#4BE3FF" stroke="${INK}" stroke-width="2.4"/>
      <rect x="26" y="-20" width="10" height="30" rx="2.5" fill="#4BE3FF" stroke="${INK}" stroke-width="2.4"/>
      <!-- top bolt cap -->
      <rect x="-14" y="-33" width="28" height="9" rx="2.5" fill="#2A9D8F" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="0" cy="-5" r="4" fill="#E3B448" stroke="${INK}" stroke-width="1.6"/>
    </g>
  `;
}

const beserk = {
  idleBubble: "TOO ANGRY!",
  koBubble: "OUCH ME SHINS",
  victoryBubble: "HAMMER TIME!",
  idleDraw: () => `
    ${groundShadow(116, 234, 72, 9)}
    <!-- stubby mining boots and teal trousers -->
    <rect x="78" y="216" width="28" height="18" rx="5" fill="#4E555E" stroke="${INK}" stroke-width="3.2"/>
    <rect x="122" y="216" width="28" height="18" rx="5" fill="#4E555E" stroke="${INK}" stroke-width="3.2"/>
    <path d="M74,198 H154 L152,220 H122 L114,208 L106,220 H76 Z" fill="#2A9D8F" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="103" y="194" width="22" height="13" rx="2.5" fill="#E3B448" stroke="${INK}" stroke-width="2.2"/>
    <!-- GIGANTIC seismic concussion maul swung dramatically on LEFT (clear of bubble!) -->
    ${seismicMaul(44, 114, -22)}
    <!-- broad chunky muscular shirtless dwarf torso -->
    <path d="M62,158 Q62,126 114,126 Q166,126 166,158 L158,200 H70 Z"
      fill="#F0C3A0" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- exaggerated pectoral and abs marker lines -->
    <path d="M78,162 Q94,172 112,162 M116,162 Q134,172 150,162" fill="none" stroke="#C48962" stroke-width="2.6" stroke-linecap="round"/>
    <!-- glowing cyan cyber-implants bolted directly onto bare chest and shoulder -->
    <g>
      <circle cx="88" cy="148" r="8" fill="#4E555E" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="88" cy="148" r="4" fill="#4BE3FF"/>
      <rect x="104" y="138" width="20" height="18" rx="3" fill="#4E555E" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="114" cy="147" r="4.5" fill="#4BE3FF"/>
      <circle cx="140" cy="148" r="7" fill="#4E555E" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="140" cy="148" r="3.6" fill="#4BE3FF"/>
      <!-- metal circuit lines linking implants -->
      <path d="M96,148 H104 M124,148 H133" stroke="#4E555E" stroke-width="2.6"/>
      <path d="M96,148 H104 M124,148 H133" stroke="#99F6FF" stroke-width="1.2"/>
    </g>
    <!-- huge spiky orange mohawk towering safely below y: 62 -->
    <path d="M94,108 L88,80 L102,92 L114,72 L126,92 L140,80 L134,108 Z"
      fill="#F27424" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M104,98 L114,79 L124,98" fill="none" stroke="#FFA057" stroke-width="2.4" stroke-linecap="round"/>
    <!-- grumpy furious muscular dwarf head -->
    <path d="M84,132 Q84,98 114,98 Q144,98 144,132 Q144,148 114,150 Q84,148 84,132 Z"
      fill="#F0C3A0" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- thick angry orange eyebrows and fierce eyes -->
    <path d="M90,114 L108,122 M138,114 L120,122" stroke="#D95B16" stroke-width="4.8" stroke-linecap="round"/>
    <circle cx="101" cy="124" r="3.6" fill="${INK}"/>
    <circle cx="127" cy="124" r="3.6" fill="${INK}"/>
    <circle cx="102" cy="123" r="1.2" fill="#FFFFFF"/>
    <circle cx="128" cy="123" r="1.2" fill="#FFFFFF"/>
    <!-- bulbous grumpy dwarf nose -->
    <ellipse cx="114" cy="129" rx="6" ry="4.5" fill="#E3A47B" stroke="${INK}" stroke-width="2.2"/>
    <!-- HUGE braided orange beard sweeping over chest -->
    <g transform="translate(114 134)">
      <path d="M-28,0 Q-36,22 -24,42 Q-14,48 -10,36 L-12,2 Z" fill="#D97724" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="-26" y="28" width="12" height="5" rx="2" fill="#2A9D8F" stroke="${INK}" stroke-width="1.8"/>
      <path d="M28,0 Q36,22 24,42 Q14,48 10,36 L12,2 Z" fill="#D97724" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="14" y="28" width="12" height="5" rx="2" fill="#2A9D8F" stroke="${INK}" stroke-width="1.8"/>
      <path d="M-16,0 H16 Q18,26 8,52 L0,62 L-8,52 Q-18,26 -16,0 Z" fill="#F2A441" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-12,14 L0,22 L12,14 M-11,28 L0,36 L11,28" fill="none" stroke="#8F4610" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="-9" y="40" width="18" height="6" rx="2" fill="#E3B448" stroke="${INK}" stroke-width="2"/>
    </g>
    <!-- left muscular hand gripping maul handle -->
    <circle cx="72" cy="176" r="11" fill="#F0C3A0" stroke="${INK}" stroke-width="3"/>
    <path d="M65,172 H79 M65,179 H79" stroke="#C48962" stroke-width="2" stroke-linecap="round"/>
    <!-- right muscular cyber-braced arm clenched furiously -->
    <g transform="translate(174 166) rotate(-14)">
      <path d="M-18,-10 Q0,-18 14,-6 Q22,8 8,16 Q-8,18 -18,10 Z" fill="#F0C3A0" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <rect x="-8" y="-12" width="10" height="24" rx="2" fill="#4E555E" stroke="${INK}" stroke-width="2"/>
      <circle cx="-3" cy="0" r="2.6" fill="#4BE3FF"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(112, 234, 96, 10)}
    <!-- impact crater rim and crack lines around curled dwarf -->
    <ellipse cx="96" cy="222" rx="74" ry="15" fill="#B5AA96" stroke="${INK}" stroke-width="2.8"/>
    <path d="M22,222 L8,216 M34,233 L20,238 M152,232 L166,237 M164,218 L178,212" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <!-- dizzy orbit safely below y: 60 -->
    ${dizzyOrbit(94, 88, 36, 9)}
    <!-- bouncing gigantic concussion maul beside him on right -->
    <g transform="translate(186 192) rotate(-148) scale(0.76)">
      ${seismicMaul(0, 0, 0)}
    </g>
    <!-- boing bounce arcs underneath bouncing hammer -->
    <path d="M168,212 Q188,224 212,214 M176,220 Q194,229 214,221" fill="none" stroke="#8C8375" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 3"/>
    <ellipse cx="192" cy="233" rx="20" ry="4" fill="rgba(34,32,29,0.16)"/>
    <!-- curled dwarf hunkered inside the crater clutching his sore shins! -->
    <g transform="rotate(-12 96 196)">
      <!-- shirtless curled torso -->
      <path d="M52,188 Q52,138 98,136 Q140,138 140,188 Q138,216 96,218 Q54,216 52,188 Z"
        fill="#F0C3A0" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <!-- flickering dimmed cyber-implants with spark -->
      <rect x="82" y="160" width="18" height="14" rx="2.5" fill="#4E555E" stroke="${INK}" stroke-width="2"/>
      <circle cx="91" cy="167" r="3.4" fill="#638791"/>
      <circle cx="114" cy="168" r="5" fill="#4E555E" stroke="${INK}" stroke-width="2"/>
      <circle cx="114" cy="168" r="2.2" fill="#638791"/>
      <!-- tucked teal legs and chunky boots hugged tight -->
      <path d="M62,196 Q96,178 134,196 L130,224 H66 Z" fill="#2A9D8F" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <rect x="116" y="206" width="24" height="16" rx="4" fill="#4E555E" stroke="${INK}" stroke-width="3"/>
      <!-- big bandaid slapped RIGHT on his sore shin! -->
      ${bandaid(104, 204, 16)}
      <!-- drooping flattened orange mohawk -->
      <path d="M66,138 L52,118 L74,126 L78,108 L94,122 L106,108 L108,128 Z"
        fill="#F27424" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- curled dizzy head -->
      <path d="M58,154 Q58,122 88,122 Q118,122 118,154 Q118,172 88,174 Q58,172 58,154 Z"
        fill="#F0C3A0" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      ${spiralEye(76, 146, 5.8, INK)}
      ${xEye(101, 146, 5, INK)}
      <path d="M76,162 Q88,156 100,162" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      ${bump(70, 126, 10, 8)}
      ${bandaid(102, 126, 22)}
      <!-- huge orange beard braided sideways flopping onto crater floor! -->
      <g transform="translate(86 164) rotate(-66)">
        <path d="M-16,0 H16 Q16,28 6,54 L0,64 L-6,54 Q-16,28 -16,0 Z" fill="#F2A441" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M-11,16 L0,24 L11,16 M-10,32 L0,40 L10,32" fill="none" stroke="#8F4610" stroke-width="2" stroke-linecap="round"/>
        <rect x="-9" y="42" width="18" height="5.5" rx="2" fill="#2A9D8F" stroke="${INK}" stroke-width="1.8"/>
      </g>
    </g>
    ${sparkZap(74, 152, 0.58, -18)}
    ${sweatDrop(138, 134, 0.85)}
  `,
};

// ============================================================
// 5. LEAGUES OF VOTANN — HEKATON LAND FORTRESS
// ============================================================
const hekaton = {
  idleBubble: "BATTLE BUS!",
  koBubble: "FLAT TIRE...",
  victoryBubble: "VROOM CRUNCH!",
  idleDraw: () => `
    ${groundShadow(116, 234, 100, 10)}
    <!-- headlight beam cone on right (safely below y: 62) -->
    <polygon points="200,174 238,162 238,210 200,188" fill="#FFF3A1" opacity="0.28"/>
    <!-- cute exhaust puffs on rear left -->
    <circle cx="24" cy="116" r="6.5" fill="#E6E9EC" stroke="#7A828A" stroke-width="1.8"/>
    <circle cx="14" cy="106" r="4.8" fill="#EEF2F5" stroke="#7A828A" stroke-width="1.6"/>
    <!-- far-side 3 rugged wheels peeking slightly offset beneath chassis (6 wheels total!) -->
    ${hekatonWheel(74, 214, 17, true)}
    ${hekatonWheel(134, 214, 17, true)}
    ${hekatonWheel(192, 214, 17, true)}
    <!-- ABSURDLY BIG roof-mounted magna-rail turret and cannon (below y: 62) -->
    <g>
      <!-- cyan muzzle glow -->
      <circle cx="216" cy="96" r="14" fill="#4BE3FF" opacity="0.3"/>
      <!-- railgun mounting turret dome -->
      <path d="M58,132 L68,94 Q102,84 134,94 L142,132 Z" fill="#F27424" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <rect x="74" y="102" width="44" height="14" rx="3" fill="#2A9D8F" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="96" cy="109" r="3.2" fill="#E3B448" stroke="${INK}" stroke-width="1.4"/>
      <!-- absurdly long chunky magna-rail cannon barrel -->
      <g transform="translate(126 100) rotate(-3)">
        <rect x="-8" y="-12" width="92" height="22" rx="4" fill="#4A525C" stroke="${INK}" stroke-width="3.2"/>
        <!-- glowing cyan magnetic rail coils -->
        <rect x="14" y="-7" width="54" height="12" rx="2" fill="#2A9D8F" stroke="${INK}" stroke-width="2"/>
        <line x1="22" y1="-7" x2="22" y2="5" stroke="#99F6FF" stroke-width="2.6"/>
        <line x1="36" y1="-7" x2="36" y2="5" stroke="#99F6FF" stroke-width="2.6"/>
        <line x1="50" y1="-7" x2="50" y2="5" stroke="#99F6FF" stroke-width="2.6"/>
        <!-- chunky flared railgun muzzle brake -->
        <rect x="80" y="-15" width="12" height="28" rx="2.5" fill="#2B3138" stroke="${INK}" stroke-width="2.8"/>
        <line x1="94" y1="-8" x2="101" y2="-13" stroke="#4BE3FF" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="95" y1="0" x2="103" y2="0" stroke="#4BE3FF" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="94" y1="8" x2="101" y2="13" stroke="#4BE3FF" stroke-width="2.4" stroke-linecap="round"/>
      </g>
    </g>
    <!-- rear vertical exhaust pipes -->
    <rect x="26" y="124" width="10" height="36" rx="2.5" fill="#5A646E" stroke="${INK}" stroke-width="2.6"/>
    <!-- chonky rounded-box orange-and-teal battle-bus hull -->
    <path d="M28,200 V142 Q28,126 48,126 H172 Q204,126 208,162 L212,196 Q212,206 196,206 H42 Q28,206 28,200 Z"
      fill="#F27424" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- warm marker highlight along top edge -->
    <path d="M40,136 H166 Q186,136 194,152" fill="none" stroke="#FFA057" stroke-width="4" stroke-linecap="round" opacity="0.72"/>
    <!-- thick teal armored side band and wheel arches -->
    <rect x="30" y="168" width="150" height="16" fill="#2A9D8F" stroke="${INK}" stroke-width="2.6"/>
    <path d="M46,198 H186" stroke="#C75812" stroke-width="3" opacity="0.6"/>
    <!-- brass geometric ancestor diamond emblem on bus door -->
    <polygon points="108,144 120,154 108,164 96,154" fill="#2A9D8F" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <polygon points="108,149 114,154 108,159 102,154" fill="#FFE066" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <!-- armored side rivets and stubby bolter porthole -->
    <circle cx="48" cy="144" r="2.2" fill="#4E555E"/>
    <circle cx="146" cy="144" r="2.2" fill="#4E555E"/>
    <circle cx="70" cy="154" r="7" fill="#4A525C" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="70" cy="154" r="3" fill="#1C2026"/>
    <!-- front cyan dome cockpit windshield with grumpy Flork eyes! -->
    <path d="M168,142 Q196,142 204,166 Q198,176 168,172 Z" fill="#63DDFB" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M174,148 Q188,148 194,156" fill="none" stroke="#E0FAFF" stroke-width="2.4" stroke-linecap="round"/>
    <!-- adorable fierce grumpy eyes peeking out windshield -->
    <path d="M174,154 L182,158 M194,154 L186,158" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="179" cy="161" r="2.6" fill="${INK}"/>
    <circle cx="190" cy="161" r="2.6" fill="${INK}"/>
    <!-- glowing headlight -->
    <rect x="198" y="176" width="12" height="10" rx="2.5" fill="#FFF2A6" stroke="${INK}" stroke-width="2.2"/>
    <!-- near-side 3 BIG thick rugged wheels -->
    ${hekatonWheel(56, 208, 20, false)}
    ${hekatonWheel(116, 208, 20, false)}
    ${hekatonWheel(176, 208, 20, false)}
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 102, 10)}
    <!-- dizzy orbit above upside-down spinning wheels (below y: 60) -->
    ${dizzyOrbit(114, 76, 44, 9.5)}
    <!-- tiny detached wobbling lug nut bouncing off left -->
    <polygon points="22,226 28,220 35,224 33,231 25,232" fill="#E3B448" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <!-- curling smoke plumes rising off busted engine and magna-rail barrel -->
    <path d="M214,200 Q222,180 212,166 Q204,154 216,144" fill="none" stroke="#8C8375" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="5 3"/>
    <circle cx="212" cy="192" r="7" fill="#E6E9EC" stroke="#7A828A" stroke-width="1.8"/>
    <circle cx="222" cy="176" r="5.5" fill="#EEF2F5" stroke="#7A828A" stroke-width="1.6"/>
    <!-- tiny popped steel coil spring on right -->
    <path d="M180,226 Q188,220 182,214 Q192,208 184,202" fill="none" stroke="#8C949C" stroke-width="2.2" stroke-linecap="round"/>
    <!-- squished TILTED FLAT turret underneath inverted battle bus -->
    <g transform="translate(114 214) rotate(5)">
      <path d="M-40,-10 H40 L48,14 H-48 Z" fill="#D9651E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- bent smoking magna-rail barrel poking weakly out right -->
      <path d="M36,-4 L94,2 L100,-12 L106,8 L92,14 L36,10 Z" fill="#4A525C" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="46" y="-1" width="34" height="8" rx="1.5" fill="#3B6163" stroke="${INK}" stroke-width="1.8"/>
    </g>
    <!-- tiny dwarf steel wrench sticking RIGHT OUT of a popped hull hatch on left! -->
    <g transform="translate(28 172) rotate(-26) scale(0.82)">
      <rect x="-4" y="-26" width="8" height="40" rx="2" fill="#9AA4B2" stroke="${INK}" stroke-width="2.4"/>
      <path d="M-5,-26 L-12,-32 L-10,-46 L-4,-44 L-4,-34 H4 V-44 L10,-46 L12,-32 L5,-26 Z"
        fill="#9AA4B2" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="-5" y="0" width="10" height="10" rx="2" fill="#F27424" stroke="${INK}" stroke-width="2"/>
    </g>
    <!-- inverted upside-down battle-bus hull! -->
    <g transform="translate(114 174) rotate(180)">
      <path d="M-86,28 V-28 Q-86,-42 -66,-42 H58 Q88,-42 92,-8 L96,24 Q96,34 80,34 H-72 Q-86,34 -86,28 Z"
        fill="#F27424" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <!-- teal belly band now upside down near top -->
      <rect x="-84" y="-4" width="146" height="15" fill="#2A9D8F" stroke="${INK}" stroke-width="2.6"/>
      <!-- upside-down cracked cyan cockpit window with X-eyes! -->
      <path d="M52,-28 Q80,-28 88,-4 Q82,6 52,2 Z" fill="#81A6B0" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      ${xEye(65, -14, 4, INK)}
      ${xEye(77, -14, 4, INK)}
    </g>
    <!-- crack and big comic bandaid slapped right on the inverted belly! -->
    <path d="M98,142 L106,158 L98,172 L112,184" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    ${bandaid(138, 166, -16)}
    <!-- 3 far-side wheels pointing UP in the air (spinning!) -->
    ${hekatonWheel(74, 126, 15, true, true)}
    ${hekatonWheel(132, 126, 15, true, true)}
    ${hekatonWheel(186, 126, 15, true, true)}
    <!-- 3 near-side main wheels pointing UP in the air (spinning helplessly!) -->
    ${hekatonWheel(56, 128, 18, false, true)}
    ${hekatonWheel(114, 128, 18, false, true)}
    ${hekatonWheel(172, 128, 18, false, true)}
    ${sparkZap(204, 212, 0.72, 24)}
    ${sweatDrop(34, 188, 0.85)}
  `,
};

export const GSC_VOTANN_DOODLES = {
  neophyte,
  aberrant,
  patriarch,
  beserk,
  hekaton,
};
