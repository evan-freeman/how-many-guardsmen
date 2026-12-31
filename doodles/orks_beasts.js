// Hand-coded napkin doodle for the Forge World Gargantuan Squiggoth (replaces the retired Great Gargant).
// Zero AI art. No text elements inside idleDraw/koDraw so Side B horizontal flips stay clean.
// Layout rules: figure faces right, base at y≈232; keep the top-right speech-bubble zone (x>120, y<60) clear.

import { INK, groundShadow, xEye, spiralEye, bandaid, dizzyOrbit, bump, sweatDrop } from "./core.js";

const HIDE = "#D9843F"; // ruddy squig hide
const HIDE_DARK = "#B4612C";
const BELLY = "#F0BC7E";
const TUSK = "#FFF6DE";
const WOOD = "#9B6B3F";
const WOOD_DARK = "#7A5230";
const SCRAP = "#7D868F";
const ORK = "#6FA83A";

function orkHead(cx, cy, r = 7, angry = true) {
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${ORK}" stroke="${INK}" stroke-width="2"/>
    <circle cx="${cx - r * 0.35}" cy="${cy - r * 0.1}" r="${r * 0.18}" fill="#FF3B30"/>
    <circle cx="${cx + r * 0.35}" cy="${cy - r * 0.1}" r="${r * 0.18}" fill="#FF3B30"/>
    ${angry ? `<path d="M${cx - r * 0.7},${cy - r * 0.45} L${cx - r * 0.1},${cy - r * 0.2} M${cx + r * 0.7},${cy - r * 0.45} L${cx + r * 0.1},${cy - r * 0.2}" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>` : ""}
    <path d="M${cx - r * 0.45},${cy + r * 0.4} L${cx - r * 0.3},${cy + r * 0.15} L${cx - r * 0.15},${cy + r * 0.4}" fill="${TUSK}" stroke="${INK}" stroke-width="1"/>
    <path d="M${cx + r * 0.15},${cy + r * 0.4} L${cx + r * 0.3},${cy + r * 0.15} L${cx + r * 0.45},${cy + r * 0.4}" fill="${TUSK}" stroke="${INK}" stroke-width="1"/>
  </g>`;
}

function stompyLeg(x, y, w = 24, h = 40) {
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${HIDE_DARK}" stroke="${INK}" stroke-width="3"/>
    <path d="M${x + 4},${y + h - 2} q3,-6 6,0 M${x + w / 2 - 3},${y + h - 2} q3,-6 6,0 M${x + w - 10},${y + h - 2} q3,-6 6,0" fill="${TUSK}" stroke="${INK}" stroke-width="1.6"/>
  </g>`;
}

function planks(x, y, w, h, n = 5) {
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${WOOD}" stroke="${INK}" stroke-width="2.6"/>`;
  for (let i = 1; i < n; i += 1) {
    const px = x + (w / n) * i;
    out += `<line x1="${px.toFixed(1)}" y1="${y + 2}" x2="${(px + 2).toFixed(1)}" y2="${y + h - 2}" stroke="${WOOD_DARK}" stroke-width="1.6"/>`;
  }
  return out;
}

const gargantuan_squiggoth = {
  idleBubble: "STOMP TIME!",
  koBubble: "IT FELL OVER",
  victoryBubble: "BIGGA SQUIG!",
  idleDraw: () => `
    ${groundShadow(122, 232, 100, 8)}
    <!-- dust puffs from heavy footfalls -->
    <circle cx="20" cy="224" r="6" fill="#EDE6D6" stroke="#9A907E" stroke-width="1.6"/>
    <circle cx="32" cy="228" r="4.5" fill="#F3EEE3" stroke="#9A907E" stroke-width="1.4"/>
    <path d="M10,206 H24 M14,214 H26" stroke="#8C8375" stroke-width="2" stroke-linecap="round"/>

    <!-- Ork glyph banner pole rising off the back fort (kept left of the bubble) -->
    <line x1="52" y1="100" x2="52" y2="26" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <path d="M52,28 L84,34 L76,44 L86,54 L52,52 Z" fill="#C4322B" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M62,36 L70,46 M70,36 L62,46" stroke="#FFF6DE" stroke-width="2.4" stroke-linecap="round"/>

    <!-- stubby back tail -->
    <path d="M38,150 Q18,146 14,164 Q24,160 36,166 Z" fill="${HIDE}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>

    <!-- four stompy legs (back pair first) -->
    ${stompyLeg(48, 188, 26, 42)}
    ${stompyLeg(140, 188, 26, 42)}

    <!-- huge lumpy squig body -->
    <path d="M36,160 Q34,112 92,108 Q150,102 182,128 Q200,150 190,184 Q176,212 112,210 Q46,212 36,160 Z" fill="${HIDE}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M52,188 Q110,206 176,186 Q166,204 112,206 Q62,206 52,188 Z" fill="${BELLY}"/>
    <!-- warty spots -->
    <circle cx="70" cy="140" r="6" fill="${HIDE_DARK}"/>
    <circle cx="88" cy="160" r="4" fill="${HIDE_DARK}"/>
    <circle cx="132" cy="146" r="5" fill="${HIDE_DARK}"/>
    <circle cx="56" cy="168" r="3.5" fill="${HIDE_DARK}"/>

    <!-- front legs overlap the belly -->
    ${stompyLeg(78, 194, 26, 36)}
    ${stompyLeg(164, 190, 26, 40)}

    <!-- rope harness lashing the fort on -->
    <path d="M60,116 Q64,170 74,206 M142,112 Q150,160 152,200" fill="none" stroke="#6B4A2A" stroke-width="3" stroke-dasharray="5 3" stroke-linecap="round"/>

    <!-- ramshackle wooden fort (howdah) strapped on top -->
    ${planks(46, 100, 104, 18, 6)}
    <path d="M54,100 V72 H64 V78 H74 V72 H84 V78 H94 V72 H104 V78 H114 V72 H124 V78 H134 V72 H142 V100 Z" fill="${SCRAP}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <rect x="96" y="84" width="22" height="12" rx="1.5" fill="#E8B931" stroke="${INK}" stroke-width="2"/>
    <circle cx="62" cy="92" r="1.8" fill="${INK}"/><circle cx="88" cy="92" r="1.8" fill="${INK}"/><circle cx="128" cy="92" r="1.8" fill="${INK}"/>

    <!-- yelling Ork crew peeking over the battlements -->
    ${orkHead(70, 68, 7)}
    ${orkHead(110, 66, 7.5)}

    <!-- big kannon poking out of the fort toward the enemy -->
    <rect x="138" y="80" width="38" height="12" rx="3" fill="#464B52" stroke="${INK}" stroke-width="2.6"/>
    <rect x="172" y="77" width="10" height="18" rx="2" fill="#5A6168" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="182" cy="86" r="3" fill="#1F2429"/>

    <!-- massive lumpy head -->
    <path d="M166,128 Q190,116 214,132 Q232,150 224,176 Q212,196 186,192 Q164,186 162,160 Z" fill="${HIDE}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- grumpy little eye + heavy brow -->
    <circle cx="198" cy="144" r="6" fill="#FFF9E6" stroke="${INK}" stroke-width="2"/>
    <circle cx="200" cy="145" r="3" fill="${INK}"/>
    <line x1="188" y1="134" x2="210" y2="140" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <!-- wide toothy grin -->
    <path d="M176,170 Q200,184 224,168 Q218,188 196,188 Q180,186 176,170 Z" fill="#4A1214" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M182,174 L186,180 L190,176 L194,182 L198,177 L202,183 L206,177 L210,181 L214,175" fill="none" stroke="${TUSK}" stroke-width="2.2" stroke-linejoin="round"/>

    <!-- colossal upswept tusks (back tusk first) -->
    <path d="M190,182 Q214,196 228,170 Q232,152 224,140 Q226,166 208,176 Q198,180 190,176 Z" fill="#EFE3C4" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M204,180 Q232,192 236,158 Q236,138 226,124 Q230,152 220,168 Q212,176 204,172 Z" fill="${TUSK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M228,150 l4,2 M226,160 l4,2" stroke="#C9B98E" stroke-width="1.6" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(122, 232, 106, 9)}

    <!-- toppled fort spilling planks & a dazed Ork crew -->
    <g transform="rotate(-16 50 210)">
      ${planks(18, 200, 64, 14, 4)}
      <path d="M22,200 V182 H30 V187 H38 V182 H46 V187 H54 V182 H62 V187 H70 V182 H78 V200 Z" fill="${SCRAP}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    </g>
    <rect x="86" y="222" width="30" height="7" rx="2" fill="${WOOD}" stroke="${INK}" stroke-width="2" transform="rotate(12 101 225)"/>
    <rect x="12" y="226" width="22" height="6" rx="2" fill="${WOOD}" stroke="${INK}" stroke-width="1.8" transform="rotate(-8 23 229)"/>
    <g>
      <circle cx="40" cy="168" r="8" fill="${ORK}" stroke="${INK}" stroke-width="2"/>
      ${spiralEye(37, 167, 2.6, INK)}
      ${spiralEye(44, 167, 2.6, INK)}
    </g>
    ${bump(40, 158, 6, 5)}

    <!-- bent banner pole -->
    <path d="M70,178 Q60,150 34,136" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <path d="M34,136 L18,150 L28,154 L20,164 L40,150 Z" fill="#C4322B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>

    <!-- squig flopped belly-up -->
    <path d="M44,196 Q44,152 112,150 Q180,150 196,186 Q198,222 122,224 Q46,224 44,196 Z" fill="${HIDE}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M60,172 Q118,152 182,176 Q170,160 118,158 Q72,158 60,172 Z" fill="${BELLY}"/>
    <circle cx="86" cy="206" r="5" fill="${HIDE_DARK}"/>
    <circle cx="150" cy="208" r="4" fill="${HIDE_DARK}"/>
    ${bandaid(118, 186, -14)}

    <!-- four legs sticking straight up -->
    <g>
      <rect x="66" y="122" width="22" height="34" rx="7" fill="${HIDE_DARK}" stroke="${INK}" stroke-width="3" transform="rotate(-10 77 139)"/>
      <rect x="96" y="114" width="22" height="38" rx="7" fill="${HIDE_DARK}" stroke="${INK}" stroke-width="3" transform="rotate(4 107 133)"/>
      <rect x="128" y="116" width="22" height="36" rx="7" fill="${HIDE_DARK}" stroke="${INK}" stroke-width="3" transform="rotate(-4 139 134)"/>
      <rect x="156" y="126" width="22" height="32" rx="7" fill="${HIDE_DARK}" stroke="${INK}" stroke-width="3" transform="rotate(12 167 142)"/>
      <path d="M68,124 q3,-5 6,0 M80,124 q3,-5 6,0 M98,116 q3,-5 6,0 M110,116 q3,-5 6,0 M130,118 q3,-5 6,0 M142,118 q3,-5 6,0 M160,128 q3,-5 6,0 M170,130 q3,-5 6,0" fill="${TUSK}" stroke="${INK}" stroke-width="1.4"/>
    </g>

    <!-- head slumped on the dirt, tongue out, X eye -->
    <path d="M178,186 Q196,170 218,182 Q232,198 222,216 Q208,230 186,224 Q172,216 178,186 Z" fill="${HIDE}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    ${xEye(204, 192, 5, INK)}
    <path d="M186,214 Q198,222 214,214" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M196,218 Q194,232 204,232 Q212,230 206,218 Z" fill="#E86A7A" stroke="${INK}" stroke-width="2"/>
    ${sweatDrop(222, 174, 0.9)}

    <!-- one tusk snapped off & lying in the foreground, the other drooping -->
    <path d="M214,212 Q232,214 236,196 Q228,206 214,206 Z" fill="${TUSK}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M150,226 Q170,232 184,222 Q172,224 156,220 Z" fill="${TUSK}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>

    <!-- kannon barrel rolled away -->
    <g transform="rotate(-24 150 98)">
      <rect x="132" y="92" width="34" height="11" rx="3" fill="#464B52" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="166" cy="97.5" r="3" fill="#1F2429"/>
    </g>

    <!-- dizzy stars strictly below y=56 -->
    ${dizzyOrbit(118, 92, 42, 9)}
  `,
};

export const ORKS_BEASTS_DOODLES = {
  gargantuan_squiggoth,
};
