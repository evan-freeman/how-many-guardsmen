// Chaos Legions Flork napkin doodles: Noise Marine, Fulgrim, Khorne Berzerker,
// Plague Marine, Bloodthirster, Khorne Lord of Skulls.
// Zero external assets, zero text elements inside idleDraw/koDraw, zero bare ampersands,
// clear top-right bubble zone (x:92..232, y:10..56).

import { INK, PAPER, groundShadow, xEye, spiralEye, bandaid, star, dizzyOrbit, bump, sweatDrop } from "./core.js";

function looseBolt(x, y, rot = 0) {
  return `
    <g transform="translate(${x} ${y}) rotate(${rot})">
      <polygon points="-5,-3 0,-6 5,-3 5,3 0,6 -5,3" fill="#9AA3AD" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="2" fill="#4E5660" stroke="${INK}" stroke-width="1.1"/>
    </g>
  `;
}

function doodleSkull(cx, cy, s = 1, rot = 0, ko = false) {
  return `
    <g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})">
      <path d="M-7,1 Q-8,-8 0,-8 Q8,-8 7,1 L5,6 H-5 Z" fill="#EDE4CE" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      ${ko
        ? `<line x1="-4.5" y1="-3" x2="-1" y2="0.5" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
           <line x1="-1" y1="-3" x2="-4.5" y2="0.5" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
           <line x1="1" y1="-3" x2="4.5" y2="0.5" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
           <line x1="4.5" y1="-3" x2="1" y2="0.5" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`
        : `<circle cx="-2.8" cy="-1.2" r="1.6" fill="${INK}"/>
           <circle cx="2.8" cy="-1.2" r="1.6" fill="${INK}"/>`
      }
      <line x1="-2" y1="3.5" x2="-2" y2="5.8" stroke="${INK}" stroke-width="1.3"/>
      <line x1="2" y1="3.5" x2="2" y2="5.8" stroke="${INK}" stroke-width="1.3"/>
    </g>
  `;
}

function smokePuff(cx, cy, s = 1, fill = "#B8B4AC") {
  return `
    <g transform="translate(${cx} ${cy}) scale(${s})">
      <path d="M-14,6 Q-18,-4 -8,-8 Q-4,-16 8,-12 Q18,-14 18,-2 Q24,4 16,10 Q6,15 -6,12 Q-12,12 -14,6 Z"
        fill="${fill}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-6,-4 Q0,-10 8,-6" fill="none" stroke="#E8E4DC" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
    </g>
  `;
}

function smokeRing(cx, cy, rx = 12, ry = 5.5, rot = 0) {
  return `
    <g transform="translate(${cx} ${cy}) rotate(${rot})">
      <ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="none" stroke="${INK}" stroke-width="4.4"/>
      <ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="none" stroke="#D8D4CC" stroke-width="2.2"/>
    </g>
  `;
}

function chaosStar8(cx, cy, r = 10, fill = "#E8B73D") {
  let paths = "";
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const x2 = cx + Math.cos(a) * r;
    const y2 = cy + Math.sin(a) * r;
    paths += `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${fill}" stroke-width="2.1" stroke-linecap="round"/>`;
  }
  return `
    <g>
      ${paths}
      <circle cx="${cx}" cy="${cy}" r="${r * 0.48}" fill="none" stroke="${fill}" stroke-width="2"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.22}" fill="#C8322B" stroke="${INK}" stroke-width="1"/>
    </g>
  `;
}

function sparkleDot(cx, cy, r = 2.6, fill = "#FFE066") {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="1.1"/>`;
}

function slimeBubble(cx, cy, r = 6, fill = "#9EF03C") {
  return `
    <g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="1.9"/>
      <path d="M${(cx - r * 0.45).toFixed(1)},${(cy - r * 0.15).toFixed(1)} Q${(cx - r * 0.25).toFixed(1)},${(cy - r * 0.55).toFixed(1)} ${(cx + r * 0.15).toFixed(1)},${(cy - r * 0.45).toFixed(1)}"
        fill="none" stroke="#F4FFCC" stroke-width="1.8" stroke-linecap="round"/>
    </g>
  `;
}

function musicNote(cx, cy, s = 1, rot = 0, fill = "#FF3EB5") {
  return `
    <g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})">
      <line x1="3" y1="6" x2="3" y2="-10" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M3,-10 Q11,-8 10,-2" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="0" cy="7" rx="4.6" ry="3.4" transform="rotate(-18 0 7)" fill="${fill}" stroke="${INK}" stroke-width="1.9"/>
    </g>
  `;
}

function glamSword(x, y, rot = 0, len = 62, blade = "#E2E8F0") {
  return `
    <g transform="translate(${x} ${y}) rotate(${rot})">
      <path d="M-4,-6 L-5,${-len + 14} L0,${-len} L5,${-len + 14} L4,-6 Z" fill="${blade}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <line x1="0" y1="-10" x2="0" y2="${-len + 10}" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>
      <path d="M-12,-4 Q-6,-10 0,-5 Q6,-10 12,-4 L8,1 H-8 Z" fill="#ECC046" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      <rect x="-2.8" y="1" width="5.6" height="12" rx="2" fill="#8B46C8" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="0" cy="14" r="3.4" fill="#ECC046" stroke="${INK}" stroke-width="1.6"/>
    </g>
  `;
}

const noise_marine = {
  idleBubble: "SHRED EM!!",
  koBubble: "OUT OF TUNE",
  victoryBubble: "ENCORE LOUD!",
  idleDraw: () => `
    ${groundShadow(106, 234, 78, 9)}

    <!-- fluttering leopard-zebra glam cape behind marine -->
    <path d="M52,140 Q24,174 16,222 Q46,214 68,224 L82,190 Z"
      fill="#FF3EB5" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M36,166 L52,174 M28,186 L46,192 M24,204 L42,210" stroke="#242029" stroke-width="4" stroke-linecap="round"/>

    <!-- doom siren speaker horns behind shoulders (kept left/below bubble zone) -->
    <g transform="translate(66 96) rotate(-22)">
      <rect x="-8" y="-12" width="16" height="24" rx="3" fill="#2A2630" stroke="${INK}" stroke-width="2.6"/>
      <path d="M-8,-12 L-16,-22 L16,-22 L8,-12 Z" fill="#ECC046" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-22" rx="14" ry="4" fill="#463E4E" stroke="${INK}" stroke-width="2"/>
    </g>
    <g transform="translate(136 106) rotate(26)">
      <rect x="-7" y="-10" width="14" height="20" rx="3" fill="#2A2630" stroke="${INK}" stroke-width="2.6"/>
      <path d="M-7,-10 L-13,-18 L13,-18 L7,-10 Z" fill="#ECC046" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-18" rx="11.5" ry="3.5" fill="#463E4E" stroke="${INK}" stroke-width="2"/>
    </g>

    <!-- wide rock-star power stance boots -->
    <path d="M58,194 H88 L82,226 Q78,234 64,234 H46 Q40,234 46,223 Z" fill="#2A2630" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M54,202 H84 L82,210 H52 Z" fill="#FF3EB5" stroke="${INK}" stroke-width="2"/>
    <path d="M114,194 H144 L156,223 Q162,234 148,234 H128 Q116,234 114,225 Z" fill="#2A2630" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M116,202 H146 L148,210 H116 Z" fill="#FF3EB5" stroke="${INK}" stroke-width="2"/>
    <path d="M122,215 L148,215" stroke="#FFE066" stroke-width="3" stroke-linecap="round"/>

    <!-- chunky neon-pink and black glam Chaos torso -->
    <path d="M62,126 Q100,112 138,126 L144,198 Q100,212 58,198 Z" fill="#2A2630" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- neon pink half armor plate -->
    <path d="M64,128 Q82,120 100,119 L98,200 Q76,200 60,194 Z" fill="#FF3EB5"/>
    <path d="M62,126 Q100,112 138,126 L144,198 Q100,212 58,198 Z" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- glam lightning bolt sash -->
    <polygon points="82,126 104,154 94,156 120,194 90,164 100,160 72,130" fill="#FFE066" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="122" cy="144" r="5" fill="#FF85D0" stroke="${INK}" stroke-width="1.6"/>
    <!-- studs belt -->
    <rect x="64" y="190" width="74" height="9" rx="3" fill="#ECC046" stroke="${INK}" stroke-width="2.2"/>

    <!-- absurdly asymmetric spiked glam pauldrons -->
    <path d="M36,142 Q38,108 68,112 Q80,136 68,158 Q44,158 36,142 Z" fill="#FF3EB5" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M40,140 Q42,116 68,118" fill="none" stroke="#ECC046" stroke-width="3.8" stroke-linecap="round"/>
    <polygon points="40,118 28,106 48,112" fill="#ECC046" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M164,142 Q162,108 132,112 Q120,136 132,158 Q156,158 164,142 Z" fill="#2A2630" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M140,122 L156,128 M136,134 L158,140 M134,146 L154,150" stroke="#FBF8EE" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M160,140 Q158,116 132,118" fill="none" stroke="#FF3EB5" stroke-width="3.8" stroke-linecap="round"/>

    <!-- wild spiked neon-pink glam-metal hair sweeping LEFT (clear of bubble!) -->
    <path d="M100,86 L86,58 L72,78 L52,54 L56,82 L28,72 L46,96 L24,104 L52,112 L78,104 Z"
      fill="#FF3EB5" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M90,82 L76,66 M66,84 L54,66 M56,96 L38,84" fill="none" stroke="#FFA3DC" stroke-width="2.6" stroke-linecap="round"/>

    <!-- screaming Noise Marine Flork head with star-glam shades -->
    <ellipse cx="98" cy="108" rx="23" ry="22" fill="#F2E4EB" stroke="${INK}" stroke-width="3.2"/>
    <!-- punk ear plug tube -->
    <rect x="70" y="102" width="10" height="12" rx="3" fill="#2A2630" stroke="${INK}" stroke-width="2"/>
    <!-- wild black zig-zag glam glasses -->
    <polygon points="78,100 94,94 98,104 94,114 82,112" fill="#4DF0FF" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <polygon points="100,104 106,94 122,100 116,112 102,114" fill="#FFE066" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <line x1="94" y1="104" x2="104" y2="104" stroke="${INK}" stroke-width="2.6"/>
    <!-- wide screaming rock-and-roll mouth with tongue -->
    <path d="M84,117 Q100,113 116,117 Q114,132 100,132 Q86,132 84,117 Z" fill="#4A0E2E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M92,127 Q100,121 108,127 Q100,133 92,127 Z" fill="#FF6B9E"/>
    <rect x="90" y="116" width="20" height="4" rx="1" fill="${PAPER}" stroke="${INK}" stroke-width="1"/>

    <!-- zig-zag cyan and magenta soundwaves blasting right (all below y=64!) -->
    <path d="M188,126 L198,110 L204,120 L216,96 L220,108 L234,82"
      fill="none" stroke="#4DF0FF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M190,136 L204,132 L208,144 L222,134 L226,148 L236,138"
      fill="none" stroke="#FF3EB5" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M184,148 L194,158 L206,154 L214,170 L226,164"
      fill="none" stroke="#FFE066" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    ${musicNote(214, 78, 0.85, 16, "#FF3EB5")}
    ${musicNote(222, 118, 0.75, -14, "#4DF0FF")}
    ${musicNote(198, 178, 0.7, 22, "#FFE066")}

    <!-- absurdly spiky sonic electric guitar cannon -->
    <g transform="translate(106 168) rotate(-22)">
      <!-- jagged flying-V warlock body -->
      <path d="M-78,-22 L-54,-8 L-34,-26 L-28,-8 L12,-8 L12,10 L-28,10 L-38,28 L-58,10 L-82,24 L-66,0 Z"
        fill="#FF3EB5" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- black zebra lightning stripe on body -->
      <path d="M-58,-6 L-34,4 L-20,-4 L4,4" fill="none" stroke="#242029" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- chrome pickups and neck -->
      <rect x="-24" y="-5" width="9" height="12" rx="1" fill="#4DF0FF" stroke="${INK}" stroke-width="1.6"/>
      <rect x="6" y="-4" width="60" height="8" rx="1" fill="#2A2630" stroke="${INK}" stroke-width="2.4"/>
      <!-- frets -->
      <line x1="18" y1="-4" x2="18" y2="4" stroke="#E5E7EB" stroke-width="1.4"/>
      <line x1="30" y1="-4" x2="30" y2="4" stroke="#E5E7EB" stroke-width="1.4"/>
      <line x1="42" y1="-4" x2="42" y2="4" stroke="#E5E7EB" stroke-width="1.4"/>
      <line x1="54" y1="-4" x2="54" y2="4" stroke="#E5E7EB" stroke-width="1.4"/>
      <!-- speaker horn cannon muzzle -->
      <path d="M64,-10 L88,-20 L84,0 L88,20 L64,10 Z" fill="#ECC046" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <ellipse cx="86" cy="0" rx="5" ry="16" fill="#2A2630" stroke="${INK}" stroke-width="2"/>
      <circle cx="86" cy="0" r="4" fill="#4DF0FF"/>
    </g>

    <!-- shredding stubby marine hands -->
    <circle cx="72" cy="180" r="8.5" fill="#FF3EB5" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="136" cy="158" r="8.5" fill="#2A2630" stroke="${INK}" stroke-width="2.6"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 102, 9)}
    ${dizzyOrbit(96, 74, 34, 8)}

    <!-- sad busted speaker horn smoking on the right -->
    ${smokePuff(204, 152, 0.52, "#C4C0B8")}
    ${smokePuff(192, 134, 0.36, "#DFDCD6")}
    <g transform="translate(198 196) rotate(32)">
      <path d="M-16,-10 L14,-22 L10,0 L14,22 L-16,10 Z" fill="#ECC046" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <ellipse cx="12" cy="0" rx="6" ry="18" fill="#2A2630" stroke="${INK}" stroke-width="2.2"/>
      <!-- jagged crack splitting horn -->
      <path d="M-10,-4 L-2,2 L4,-8 L10,6" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <!-- slumped defeated glam marine sitting flat -->
    <path d="M52,158 Q28,186 24,220 L74,218 Z" fill="#FF3EB5" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- boots flopped limp -->
    <path d="M62,196 H88 L76,226 Q72,234 58,234 H46 Q40,234 46,222 Z" fill="#2A2630" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M110,196 H138 L150,222 Q154,234 140,234 H124 Q112,234 110,224 Z" fill="#2A2630" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>

    <!-- slumped black and pink torso -->
    <path d="M62,132 Q98,118 134,132 L138,198 Q98,210 58,198 Z" fill="#2A2630" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M64,134 Q82,126 98,125 L96,200 Q74,200 60,194 Z" fill="#FF3EB5"/>
    <path d="M62,132 Q98,118 134,132 L138,198 Q98,210 58,198 Z" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <polygon points="82,134 102,158 92,160 114,192 88,166 96,162 72,138" fill="#FFE066" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>

    <!-- drooping pauldrons -->
    <ellipse cx="52" cy="148" rx="16" ry="18" transform="rotate(-18 52 148)" fill="#FF3EB5" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="144" cy="150" rx="16" ry="18" transform="rotate(20 144 150)" fill="#2A2630" stroke="${INK}" stroke-width="3"/>

    <!-- dazed head with X-eyes partly peeking beneath wild flopped hair -->
    <ellipse cx="98" cy="112" rx="23" ry="22" fill="#F2E4EB" stroke="${INK}" stroke-width="3.2"/>
    ${xEye(89, 114, 5.2, INK)}
    ${xEye(109, 114, 5.2, INK)}
    <path d="M90,127 Q98,122 106,127" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    ${sweatDrop(126, 108, 0.85)}

    <!-- wild neon-pink hair flopped RIGHT across brow and covering X-eyes -->
    <path d="M74,104 Q76,80 100,80 Q126,80 124,108 L118,126 L111,106 L104,128 L98,104 L91,126 L84,106 L74,122 L70,104 Z"
      fill="#FF3EB5" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" opacity="0.78"/>
    <path d="M62,92 L46,84 L62,102 L44,114 L72,110 Z" fill="#FF3EB5" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    ${bandaid(104, 88, 16)}

    <!-- SNAPPED guitar cannon body left half with boingy strings -->
    <g transform="translate(56 210) rotate(14)">
      <path d="M-36,-14 L-18,-4 L-2,-16 L2,-5 L22,-5 L24,-1 L18,3 L24,7 L2,7 L-4,18 L-20,6 L-38,16 L-26,0 Z"
        fill="#FF3EB5" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- curly snapped guitar strings -->
      <path d="M22,-3 C32,-12 36,6 44,-6 C50,-14 54,4 60,-2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M22,4 C30,14 38,-4 46,10 C52,16 56,2 64,6" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    </g>

    <!-- detached broken neck lying on ground right-center -->
    <g transform="translate(152 218) rotate(-14)">
      <path d="M-24,-4 L26,-4 L26,4 L-24,4 L-20,0 Z" fill="#2A2630" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <line x1="-10" y1="-4" x2="-10" y2="4" stroke="#E5E7EB" stroke-width="1.3"/>
      <line x1="2" y1="-4" x2="2" y2="4" stroke="#E5E7EB" stroke-width="1.3"/>
      <line x1="14" y1="-4" x2="14" y2="4" stroke="#E5E7EB" stroke-width="1.3"/>
    </g>
    ${looseBolt(112, 224, 18)}
    ${looseBolt(174, 228, -28)}
    ${sparkleDot(178, 174, 2.2, "#4DF0FF")}
  `,
};

const fulgrim = {
  idleBubble: "SO PERFECT!",
  koBubble: "RUINED HAIR",
  victoryBubble: "FLAWLESS WIN!",
  idleDraw: () => `
    ${groundShadow(110, 234, 84, 9)}

    <!-- glorious shimmering feathered wings (right wing safely below y=56!) -->
    <path d="M88,136 Q52,72 12,68 Q18,92 26,102 Q14,116 30,126 Q24,142 42,150 Q52,164 84,158 Z"
      fill="#F3E8FF" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M82,134 Q54,88 26,82 M80,144 Q48,116 32,124 M78,152 Q56,140 44,150"
      fill="none" stroke="#C084FC" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M126,136 Q164,78 214,76 Q208,98 198,108 Q212,122 194,132 Q200,146 182,154 Q170,166 132,158 Z"
      fill="#F3E8FF" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M134,134 Q162,92 196,88 M136,144 Q166,118 188,126 M138,152 Q158,142 172,150"
      fill="none" stroke="#C084FC" stroke-width="2.8" stroke-linecap="round"/>

    <!-- fabulous coiled violet and gold serpentine tail -->
    <path d="M52,188 Q26,178 22,156 Q26,170 40,174 Q58,176 74,186 Z"
      fill="#8B46C8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- back coil loop -->
    <path d="M84,174 Q146,162 172,184 Q188,200 166,216 Q132,232 76,226 Q38,220 42,198 Q46,178 84,174 Z"
      fill="#7C3AED" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- front glossy coil with golden belly plates -->
    <path d="M62,202 Q108,186 154,200 Q176,208 164,224 Q142,236 92,234 Q54,232 52,216 Q50,206 62,202 Z"
      fill="#9F5FE0" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M72,218 Q112,206 150,218 Q138,230 96,230 Q74,228 72,218 Z"
      fill="#ECC046" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <line x1="88" y1="214" x2="88" y2="229" stroke="#B7861B" stroke-width="1.8"/>
    <line x1="108" y1="211" x2="108" y2="230" stroke="#B7861B" stroke-width="1.8"/>
    <line x1="128" y1="213" x2="128" y2="229" stroke="#B7861B" stroke-width="1.8"/>

    <!-- slender violet and gold daemon torso -->
    <path d="M82,126 Q108,116 134,126 L128,186 Q108,194 88,186 Z"
      fill="#8B46C8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- ornate golden breastplate and sash -->
    <path d="M86,128 Q108,136 130,128 L124,166 Q108,176 92,166 Z"
      fill="#ECC046" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="108" cy="148" r="5" fill="#D946EF" stroke="${INK}" stroke-width="1.6"/>
    <path d="M86,166 H130 L128,180 H88 Z" fill="#D946EF" stroke="${INK}" stroke-width="2.2"/>

    <!-- FOUR FABULOUS ARMS waving gleaming swords -->
    <!-- upper-left arm and sword -->
    <path d="M84,132 Q62,118 46,116" fill="none" stroke="#8B46C8" stroke-width="9" stroke-linecap="round"/>
    <path d="M84,132 Q62,118 46,116" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    ${glamSword(42, 114, -24, 58, "#E2E8F0")}
    <!-- lower-left arm and sword -->
    <path d="M86,154 Q58,158 38,162" fill="none" stroke="#A855F7" stroke-width="8.5" stroke-linecap="round"/>
    <path d="M86,154 Q58,158 38,162" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    ${glamSword(36, 160, -58, 50, "#F5D0FE")}
    <!-- upper-right arm and sword (blade tip stays below y=62!) -->
    <path d="M132,132 Q156,122 178,120" fill="none" stroke="#8B46C8" stroke-width="9" stroke-linecap="round"/>
    <path d="M132,132 Q156,122 178,120" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    ${glamSword(182, 120, 26, 56, "#E2E8F0")}
    <!-- lower-right arm and sword -->
    <path d="M130,154 Q158,158 182,162" fill="none" stroke="#A855F7" stroke-width="8.5" stroke-linecap="round"/>
    <path d="M130,154 Q158,158 182,162" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    ${glamSword(186, 162, 62, 52, "#FDE68A")}

    <!-- opulent flowing platinum-white hair sweeping LEFT -->
    <path d="M98,84 Q72,62 46,84 Q60,82 66,92 Q48,96 42,114 Q64,104 78,108 L96,94 Z"
      fill="#F8FAFC" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M88,82 Q70,74 56,84 M78,94 Q60,94 52,106" fill="none" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>

    <!-- gorgeous smug Fulgrim Flork head -->
    <ellipse cx="108" cy="100" rx="20" ry="21" fill="#F2E2F5" stroke="${INK}" stroke-width="3.2"/>
    <!-- golden jeweled tiara -->
    <path d="M90,86 L96,74 L108,82 L120,74 L126,86 Z" fill="#ECC046" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="108" cy="79" r="3" fill="#D946EF" stroke="${INK}" stroke-width="1.2"/>
    <!-- half-lidded smug fabulous eyes -->
    <path d="M94,98 Q100,94 106,98" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="100" cy="100" r="2.6" fill="#7C3AED"/>
    <path d="M112,98 Q118,94 124,98" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="118" cy="100" r="2.6" fill="#7C3AED"/>
    <!-- smug smirk -->
    <path d="M100,111 Q110,116 118,108" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>

    <!-- shimmering vanity sparkles -->
    ${star(26, 78, 5, "#FFE066")}
    ${star(210, 102, 5.2, "#F5D0FE")}
    ${star(140, 102, 3.8, "#FFE066")}
    ${sparkleDot(78, 174, 2.2, "#FFE066")}
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 98, 9)}
    ${dizzyOrbit(104, 72, 34, 8)}

    <!-- drooping ruffled feathered wings + loose fallen feathers -->
    <path d="M84,132 Q42,126 18,168 Q26,184 40,180 Q44,196 62,188 Q74,198 88,180 Z"
      fill="#F3E8FF" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M128,132 Q170,130 190,170 Q182,184 166,180 Q158,196 140,186 Z"
      fill="#F3E8FF" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <ellipse cx="24" cy="212" rx="10" ry="3.5" transform="rotate(-16 24 212)" fill="#F3E8FF" stroke="${INK}" stroke-width="1.8"/>
    <ellipse cx="148" cy="112" rx="8" ry="3" transform="rotate(34 148 112)" fill="#C084FC" stroke="${INK}" stroke-width="1.6"/>
    <ellipse cx="164" cy="222" rx="9" ry="3.2" transform="rotate(-22 164 222)" fill="#F3E8FF" stroke="${INK}" stroke-width="1.7"/>

    <!-- CRACKED ornate golden hand mirror beside him -->
    <g transform="translate(194 202) rotate(22)">
      <rect x="-4" y="14" width="8" height="24" rx="3" fill="#ECC046" stroke="${INK}" stroke-width="2.4"/>
      <ellipse cx="0" cy="-2" rx="18" ry="22" fill="#ECC046" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="0" cy="-2" rx="12.5" ry="16.5" fill="#BFDBFE" stroke="${INK}" stroke-width="2"/>
      <!-- jagged mirror cracks -->
      <path d="M-8,-10 L2,0 L-6,10 M2,0 L10,-6 M2,0 L8,10" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    </g>

    <!-- frizzy exploded platinum hair -->
    <path d="M84,96 L64,78 L78,94 L56,96 L76,106 L58,120 L84,114 L92,82 Z"
      fill="#F8FAFC" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M126,96 L144,80 L132,96 L150,104 L126,112 Z"
      fill="#F8FAFC" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>

    <!-- slumped arms tangled awkwardly around the pretzel knot -->
    <path d="M82,138 Q54,132 42,148" fill="none" stroke="#8B46C8" stroke-width="8" stroke-linecap="round"/>
    <path d="M82,138 Q54,132 42,148" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M130,136 Q156,126 168,144" fill="none" stroke="#8B46C8" stroke-width="8" stroke-linecap="round"/>
    <path d="M130,136 Q156,126 168,144" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M84,162 Q62,190 48,198" fill="none" stroke="#A855F7" stroke-width="7.5" stroke-linecap="round"/>
    <path d="M84,162 Q62,190 48,198" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M130,162 Q154,174 166,192" fill="none" stroke="#A855F7" stroke-width="7.5" stroke-linecap="round"/>
    <path d="M130,162 Q154,174 166,192" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>

    <!-- literally tied into a hilarious PRETZEL KNOT with his own snake tail! -->
    <!-- outer pretzel back loop left -->
    <path d="M104,168 C62,142 36,184 62,216 C82,238 116,222 108,194"
      fill="none" stroke="${INK}" stroke-width="23" stroke-linecap="round"/>
    <path d="M104,168 C62,142 36,184 62,216 C82,238 116,222 108,194"
      fill="none" stroke="#7C3AED" stroke-width="17" stroke-linecap="round"/>
    <!-- outer pretzel loop right -->
    <path d="M104,168 C146,142 174,184 148,216 C126,238 92,218 106,190"
      fill="none" stroke="${INK}" stroke-width="23" stroke-linecap="round"/>
    <path d="M104,168 C146,142 174,184 148,216 C126,238 92,218 106,190"
      fill="none" stroke="#9F5FE0" stroke-width="17" stroke-linecap="round"/>
    <!-- golden belly cross-over strand right across front center -->
    <path d="M62,210 C82,192 128,192 150,210"
      fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>
    <path d="M62,210 C82,192 128,192 150,210"
      fill="none" stroke="#8B46C8" stroke-width="14" stroke-linecap="round"/>
    <path d="M72,208 C88,196 122,196 140,208"
      fill="none" stroke="#ECC046" stroke-width="5.5" stroke-linecap="round"/>
    <!-- awkward little tail tip poking out bottom-left with bandaid! -->
    <path d="M46,198 Q26,192 22,174 Q32,182 48,188 Z" fill="#8B46C8" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <g transform="scale(0.68)">
      ${bandaid(56, 272, -24)}
    </g>

    <!-- torso peeking out top of pretzel -->
    <path d="M84,126 Q106,118 128,126 L124,162 Q106,168 88,162 Z" fill="#8B46C8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M88,130 Q106,136 124,130 L120,154 Q106,160 92,154 Z" fill="#ECC046" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>

    <!-- head with bump, crooked tiara, X-eyes -->
    ${bump(120, 86, 10, 8)}
    <ellipse cx="106" cy="102" rx="20" ry="20" fill="#F2E2F5" stroke="${INK}" stroke-width="3.2"/>
    <g transform="translate(96 84) rotate(-22)">
      <path d="M-16,4 L-10,-8 L0,0 L10,-8 L16,4 Z" fill="#ECC046" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    </g>
    ${xEye(98, 102, 4.8, INK)}
    ${xEye(114, 102, 4.8, INK)}
    <path d="M98,113 Q106,109 114,114" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
    ${sweatDrop(134, 96, 0.85)}
  `,
};

const khorne_berzerker = {
  idleBubble: "CARDIO TIME!",
  koBubble: "TOO ANGRY...",
  victoryBubble: "SKULLS YES!",
  idleDraw: () => `
    ${groundShadow(112, 234, 80, 9)}

    <!-- cartoon sprint dust clouds behind back boot -->
    ${smokePuff(26, 214, 0.44, "#E2DDD2")}
    <line x1="16" y1="184" x2="36" y2="184" stroke="#8C8375" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="12" y1="196" x2="30" y2="196" stroke="#8C8375" stroke-width="2.2" stroke-linecap="round"/>

    <!-- aggressive lunging legs -->
    <path d="M74,186 L54,218 L40,224 Q34,232 48,232 H70 L90,192 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="46" y="216" width="26" height="6" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="1.8"/>
    <path d="M112,186 L128,220 L144,232 H164 Q170,224 156,216 L132,184 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="128" y="214" width="26" height="6" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="1.8"/>

    <!-- roaring forward-tilted Berzerker torso -->
    <g transform="translate(104 152) rotate(12)">
      <path d="M-34,-26 Q0,-36 34,-26 L30,36 Q0,44 -30,36 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-28,-18 L28,22 M28,-18 L-28,22" stroke="#DCA73E" stroke-width="4.5" opacity="0.9"/>
      <circle cx="0" cy="4" r="7" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>
      ${doodleSkull(0, 32, 0.8, 0)}
      <!-- crimson brass-trimmed pauldrons -->
      <path d="M-56,-8 Q-54,-38 -24,-34 Q-16,-14 -26,8 Q-50,8 -56,-8 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-54,-8 Q-52,-32 -26,-28" fill="none" stroke="#DCA73E" stroke-width="4" stroke-linecap="round"/>
      <path d="M56,-8 Q54,-38 24,-34 Q16,-14 26,8 Q50,8 56,-8 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M54,-8 Q52,-32 26,-28" fill="none" stroke="#DCA73E" stroke-width="4" stroke-linecap="round"/>
    </g>

    <!-- iconic bunny-eared Khorne helmet (kept LEFT of top-right bubble!) -->
    <g transform="translate(92 114) rotate(8)">
      <!-- left tall rabbit-ear blade -->
      <path d="M-16,-16 L-30,-62 Q-18,-66 -12,-50 L-4,-18 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-18,-22 L-26,-54" fill="none" stroke="#DCA73E" stroke-width="3.6" stroke-linecap="round"/>
      <!-- right tall rabbit-ear blade (angled slightly left-center, clear of bubble x:92..232, y:10..56) -->
      <path d="M6,-16 L2,-52 Q14,-54 18,-38 L16,-16 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M8,-20 L6,-46" fill="none" stroke="#DCA73E" stroke-width="3.2" stroke-linecap="round"/>
      <!-- helmet dome -->
      <path d="M-22,8 Q-24,-22 0,-24 Q24,-22 22,8 Q20,22 0,24 Q-20,22 -22,8 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-18,-10 Q0,-18 18,-10" fill="none" stroke="#DCA73E" stroke-width="3.6"/>
      <!-- furious glowing slit eyes -->
      <polygon points="-16,-4 -2,2 -12,7" fill="#FFE066" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="16,-4 2,2 12,7" fill="#FFE066" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- snarling toothy grille mouth -->
      <rect x="-12" y="9" width="24" height="11" rx="3" fill="#4A0D0C" stroke="${INK}" stroke-width="2"/>
      <path d="M-10,11 L-6,17 L-2,11 L2,17 L6,11 L10,17" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <!-- comic rage vein pop near temple -->
      <path d="M-30,-4 L-26,0 L-30,4 M-22,-4 L-26,0 L-22,4" fill="none" stroke="#FF4500" stroke-width="2" stroke-linecap="round"/>
    </g>

    <!-- left stubby arm holding smoking bolt pistol -->
    <g transform="translate(52 152) rotate(-18)">
      <rect x="-26" y="-8" width="28" height="15" rx="3" fill="#4B5159" stroke="${INK}" stroke-width="2.6"/>
      <rect x="-28" y="-5" width="6" height="9" fill="#DCA73E" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="2" cy="0" r="8" fill="#C82222" stroke="${INK}" stroke-width="2.4"/>
    </g>
    ${smokePuff(20, 146, 0.34, "#D6D3CB")}

    <!-- wildly swinging colossal roaring chainaxe on the right! -->
    <path d="M168,78 Q214,96 226,144" fill="none" stroke="#FFE066" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round"/>
    <g transform="translate(174 146) rotate(32)">
      <!-- shaft -->
      <line x1="-22" y1="36" x2="10" y2="-48" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
      <line x1="-22" y1="36" x2="10" y2="-48" stroke="#6E4627" stroke-width="4.5" stroke-linecap="round"/>
      <!-- chunky chainaxe head -->
      <path d="M-4,-52 H26 Q42,-36 32,-12 H-2 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M2,-46 H22 Q30,-32 24,-18 H4 Z" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>
      <!-- roaring jagged chain teeth -->
      <path d="M28,-50 L38,-46 L32,-38 L42,-32 L34,-24 L42,-18 L30,-12"
        fill="#CBD5E1" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- fist gripping handle -->
      <circle cx="-10" cy="10" r="9.5" fill="#C82222" stroke="${INK}" stroke-width="2.6"/>
    </g>
    ${star(216, 118, 5, "#FFE066")}
    ${star(224, 152, 4.2, "#FF8A1A")}
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 104, 9)}
    ${dizzyOrbit(94, 78, 36, 9)}

    <!-- snapped-off bunny ear tip lying on the left ground -->
    <g transform="translate(36 218) rotate(-62)">
      <path d="M-8,12 L-10,-16 Q0,-22 8,-10 L8,12 L2,6 L-4,12 Z" fill="#C82222" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <line x1="0" y1="4" x2="0" y2="-12" stroke="#DCA73E" stroke-width="2.8" stroke-linecap="round"/>
    </g>

    <!-- colossal chainaxe stuck blade-deep right into the ground! -->
    <path d="M168,230 L176,222 M194,230 L206,224 M210,232 L222,226" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <g transform="translate(190 198) rotate(12)">
      <line x1="0" y1="16" x2="10" y2="-66" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
      <line x1="0" y1="16" x2="10" y2="-66" stroke="#6E4627" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="10" cy="-67" r="4.5" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>
      <!-- jammed blade buried into paper -->
      <path d="M-24,6 H14 L18,30 H-28 Z" fill="#C82222" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-28,8 L-34,14 L-28,20 L-34,26 L-26,30" fill="#CBD5E1" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="-18" y="10" width="26" height="12" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="1.8"/>
    </g>

    <!-- splayed sitting legs -->
    <path d="M62,196 H90 L82,226 Q78,234 62,234 H50 Q44,234 50,222 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M110,196 H138 L152,222 Q156,234 140,234 H126 Q114,234 110,224 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>

    <!-- slumped Berzerker torso -->
    <path d="M62,138 Q98,124 134,138 L136,202 Q98,214 60,202 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M68,146 L128,186 M128,146 L68,186" stroke="#DCA73E" stroke-width="4.2"/>
    ${doodleSkull(98, 198, 0.85, 0, true)}

    <!-- drooping pauldrons and limp hands -->
    <ellipse cx="52" cy="156" rx="16" ry="17" transform="rotate(-16 52 156)" fill="#C82222" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="144" cy="156" rx="16" ry="17" transform="rotate(18 144 156)" fill="#C82222" stroke="${INK}" stroke-width="3"/>
    <circle cx="44" cy="186" r="8.5" fill="#C82222" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="154" cy="186" r="8.5" fill="#C82222" stroke="${INK}" stroke-width="2.6"/>

    <!-- crooked bunny-eared helmet with snapped ear and bandaid! -->
    <g transform="translate(96 116) rotate(-10)">
      <!-- bent left ear -->
      <path d="M-16,-14 Q-40,-24 -44,-6 Q-32,-8 -18,0 Z" fill="#C82222" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- snapped right ear stump -->
      <path d="M6,-16 L8,-34 L14,-28 L20,-34 L18,-14 Z" fill="#C82222" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- helmet dome -->
      <path d="M-22,8 Q-24,-22 0,-24 Q24,-22 22,8 Q20,22 0,24 Q-20,22 -22,8 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      ${xEye(-9, 1, 4.6, "#FFE066")}
      ${xEye(9, 1, 4.6, "#FFE066")}
      <!-- crooked mouth grille -->
      <path d="M-10,14 Q0,10 10,15" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
      <!-- bandaid slapped right onto snapped ear! -->
      <g transform="scale(0.76)">
        ${bandaid(17, -29, -18)}
      </g>
    </g>
    ${sweatDrop(130, 110, 0.85)}
    ${smokePuff(62, 102, 0.36, "#DCD8D0")}
    ${looseBolt(154, 224, 22)}
  `,
};

const plague_marine = {
  idleBubble: "ACHOO!!",
  koBubble: "BLESS YOU...",
  victoryBubble: "SOOO SICK!",
  idleDraw: () => `
    ${groundShadow(106, 234, 78, 9)}

    <!-- floating cheerful toxic green slime bubbles (below y=68!) -->
    ${slimeBubble(26, 132, 7)}
    ${slimeBubble(40, 102, 5.2)}
    ${slimeBubble(22, 168, 4.5)}
    ${slimeBubble(166, 98, 5.8)}
    ${slimeBubble(184, 126, 4.2)}

    <!-- rusty exhaust chimney pack puffing green smoke left -->
    ${smokePuff(38, 86, 0.44, "#BEF264")}
    <rect x="46" y="96" width="12" height="32" rx="3" fill="#A66335" stroke="${INK}" stroke-width="2.6"/>
    <rect x="62" y="102" width="10" height="24" rx="2" fill="#8C522B" stroke="${INK}" stroke-width="2.4"/>

    <!-- stubby rusty boots wading in slime -->
    <ellipse cx="98" cy="230" rx="68" ry="8" fill="#84E33A" stroke="${INK}" stroke-width="2.4"/>
    <path d="M68,194 H98 V224 Q98,232 82,232 H64 Q58,232 62,222 Z" fill="#6F8748" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M110,194 H140 L144,222 Q146,232 134,232 H120 Q110,232 110,224 Z" fill="#6F8748" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>

    <!-- round bloated olive-green bowling-ball armor torso -->
    <ellipse cx="104" cy="166" rx="52" ry="44" fill="#6F8748" stroke="${INK}" stroke-width="3.2"/>
    <path d="M68,144 Q104,128 140,144" fill="none" stroke="#A66335" stroke-width="5.2" stroke-linecap="round"/>
    <!-- subtle Nurgle 3-circle mark on rotund belly -->
    <circle cx="104" cy="176" r="8" fill="none" stroke="#A66335" stroke-width="2.8"/>
    <circle cx="94" cy="188" r="8" fill="none" stroke="#A66335" stroke-width="2.8"/>
    <circle cx="114" cy="188" r="8" fill="none" stroke="#A66335" stroke-width="2.8"/>
    <!-- oozing green slime drips -->
    <path d="M76,184 Q74,204 80,206 Q86,204 84,184 Z" fill="#9EF03C" stroke="${INK}" stroke-width="2"/>
    <path d="M126,182 Q124,200 130,202 Q136,200 134,182 Z" fill="#9EF03C" stroke="${INK}" stroke-width="2"/>

    <!-- chunky rusty pauldrons with little bone spikes -->
    <path d="M36,154 Q38,122 68,126 Q78,148 66,170 Q44,170 36,154 Z" fill="#6F8748" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <polygon points="44,128 32,114 52,122" fill="#E5D9BE" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M172,154 Q170,122 140,126 Q130,148 142,170 Q164,170 172,154 Z" fill="#6F8748" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <polygon points="164,128 176,114 156,122" fill="#E5D9BE" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>

    <!-- spiked horn helmet with goofy HAPPY grin! -->
    <!-- big single horn curving UP-LEFT (safe from bubble!) -->
    <path d="M90,94 Q68,78 58,52 Q78,64 102,86 Z" fill="#E5D9BE" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M74,76 L80,82 M66,64 L72,68" stroke="#A89B82" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="104" cy="112" rx="28" ry="26" fill="#6F8748" stroke="${INK}" stroke-width="3.2"/>
    <path d="M80,104 Q104,94 128,104" fill="none" stroke="#A66335" stroke-width="4.5" stroke-linecap="round"/>
    <!-- goofy mismatched happy eyes -->
    <circle cx="94" cy="111" r="5.5" fill="#FFF9DB" stroke="${INK}" stroke-width="2"/>
    <circle cx="95" cy="111" r="2.2" fill="${INK}"/>
    <circle cx="115" cy="110" r="7" fill="#FFF9DB" stroke="${INK}" stroke-width="2"/>
    <circle cx="114" cy="110" r="2.6" fill="${INK}"/>
    <!-- big cheerful toothy grin with slime drool -->
    <path d="M88,122 Q104,138 120,122 Z" fill="#46542B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <rect x="94" y="122" width="6" height="5" fill="#EDE4CE" stroke="${INK}" stroke-width="1"/>
    <rect x="108" y="122" width="6" height="5" fill="#EDE4CE" stroke="${INK}" stroke-width="1"/>
    <path d="M114,126 Q116,138 119,140 Q122,138 120,126 Z" fill="#9EF03C" stroke="${INK}" stroke-width="1.6"/>

    <!-- chunky rusty plague bolter dripping lime slime -->
    <g transform="translate(152 170) rotate(8)">
      <rect x="-24" y="-12" width="56" height="22" rx="4" fill="#A66335" stroke="${INK}" stroke-width="3"/>
      <rect x="-14" y="-6" width="32" height="10" rx="2" fill="#4B5159" stroke="${INK}" stroke-width="1.8"/>
      <rect x="32" y="-7" width="12" height="12" rx="2" fill="#5E6470" stroke="${INK}" stroke-width="2.4"/>
      <path d="M36,4 Q38,20 42,22 Q46,20 44,4 Z" fill="#9EF03C" stroke="${INK}" stroke-width="1.8"/>
      <rect x="-2" y="10" width="12" height="14" rx="2" fill="#6F8748" stroke="${INK}" stroke-width="2"/>
    </g>
    ${slimeBubble(204, 178, 5)}
    ${slimeBubble(218, 166, 3.6)}
    <circle cx="130" cy="176" r="8.5" fill="#6F8748" stroke="${INK}" stroke-width="2.6"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 106, 9)}

    <!-- cheerful big glowing neon-green slime puddle underneath -->
    <path d="M22,226 Q28,204 82,204 Q138,198 188,206 Q224,210 226,224 Q224,238 122,238 Q26,238 22,226 Z"
      fill="#84E33A" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <ellipse cx="78" cy="222" rx="24" ry="5" fill="#D9F99D" opacity="0.85"/>
    <ellipse cx="164" cy="224" rx="28" ry="5.5" fill="#D9F99D" opacity="0.85"/>
    ${slimeBubble(54, 214, 5)}
    ${slimeBubble(148, 216, 6)}
    ${slimeBubble(196, 222, 4.2)}

    <!-- tiny adorable housefly swirling in a loop above! -->
    <path d="M62,124 C74,80 124,78 136,102 C146,120 118,128 110,110 C102,94 128,84 150,92"
      fill="none" stroke="#6E6A60" stroke-width="1.8" stroke-dasharray="4 4" stroke-linecap="round"/>
    <g transform="translate(152 92) rotate(18)">
      <ellipse cx="-4" cy="-6" rx="6" ry="3.6" transform="rotate(-24 -4 -6)" fill="#E2E8F0" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="4" cy="-6" rx="6" ry="3.6" transform="rotate(24 4 -6)" fill="#E2E8F0" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="0" cy="0" rx="6" ry="4.4" fill="#2A2630" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="5" cy="-1" r="1.5" fill="#FF3B30"/>
    </g>

    <!-- tipped over like a bowling pin resting flat in slime! -->
    <g transform="translate(106 184) rotate(-80)">
      <!-- stubby boots sticking out left (rotated!) -->
      <path d="M-26,34 H-4 V60 Q-4,66 -16,66 H-28 Z" fill="#6F8748" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M6,34 H28 V60 Q28,66 16,66 H4 Z" fill="#6F8748" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>

      <!-- rotund olive-green bowling-ball belly -->
      <ellipse cx="0" cy="4" rx="42" ry="46" fill="#6F8748" stroke="${INK}" stroke-width="3.2"/>
      <circle cx="0" cy="14" r="7" fill="none" stroke="#A66335" stroke-width="2.5"/>
      <circle cx="-9" cy="24" r="7" fill="none" stroke="#A66335" stroke-width="2.5"/>
      <circle cx="9" cy="24" r="7" fill="none" stroke="#A66335" stroke-width="2.5"/>

      <!-- pauldrons -->
      <ellipse cx="-38" cy="-16" rx="14" ry="16" fill="#6F8748" stroke="${INK}" stroke-width="2.8"/>
      <ellipse cx="38" cy="-16" rx="14" ry="16" fill="#6F8748" stroke="${INK}" stroke-width="2.8"/>

      <!-- spiked helmet tilted sideways with cheerful derpy KO face -->
      <path d="M-14,-66 Q-32,-82 -34,-100 Q-16,-88 -4,-66 Z" fill="#E5D9BE" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-46" rx="26" ry="24" fill="#6F8748" stroke="${INK}" stroke-width="3.2"/>
      ${xEye(-9, -47, 4.6, INK)}
      ${xEye(10, -47, 4.6, INK)}
      <path d="M-12,-34 Q0,-26 12,-34" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M2,-31 Q6,-22 11,-30 Z" fill="#FF85A1" stroke="${INK}" stroke-width="1.4"/>
    </g>

    <!-- slime oozing happily out of his helmet grille -->
    <path d="M58,194 Q56,216 64,218 Q72,216 70,194 Z" fill="#9EF03C" stroke="${INK}" stroke-width="2"/>

    <!-- tossed rusty plague bolter resting right -->
    <g transform="translate(184 206) rotate(24)">
      <rect x="-20" y="-10" width="44" height="18" rx="3" fill="#A66335" stroke="${INK}" stroke-width="2.6"/>
      <rect x="-10" y="-5" width="24" height="8" rx="2" fill="#4B5159" stroke="${INK}" stroke-width="1.5"/>
    </g>
    ${bandaid(104, 152, -16)}
  `,
};

const bloodthirster = {
  idleBubble: "RAAAAARGH!",
  koBubble: "TIME OUT...",
  victoryBubble: "BLOOD FOR ME",
  idleDraw: () => `
    ${groundShadow(112, 234, 88, 10)}

    <!-- massive crimson and obsidian bat wings (right wing safely below y=56!) -->
    <path d="M84,132 Q42,64 10,62 Q22,94 14,120 Q34,116 32,144 Q52,138 56,164 Q74,154 88,166 Z"
      fill="#4D1519" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M82,132 Q46,84 18,78 M80,142 Q46,112 24,120 M78,150 Q56,134 40,146"
      fill="none" stroke="#B91C1C" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M134,132 Q176,72 222,74 Q210,104 216,128 Q196,124 198,150 Q178,144 172,168 Q154,156 136,166 Z"
      fill="#4D1519" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M136,132 Q172,90 208,88 M138,142 Q172,118 202,126 M140,150 Q164,138 184,148"
      fill="none" stroke="#B91C1C" stroke-width="2.8" stroke-linecap="round"/>

    <!-- barbed crimson whip tail curling left -->
    <path d="M74,186 Q28,184 22,216 Q42,202 58,200 Q72,198 84,196 Z"
      fill="#C82222" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="22,216 10,206 16,226" fill="#DCA73E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>

    <!-- digitigrade cloven legs with brass greaves -->
    <path d="M72,178 L58,214 L52,232 H92 L92,216 L94,178 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M52,232 L62,222 H84 L92,232 Z" fill="#2A2630" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M124,178 L126,216 L128,232 H166 L158,212 L146,178 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M128,232 L136,222 H158 L166,232 Z" fill="#2A2630" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>

    <!-- hulking muscular crimson demon torso -->
    <path d="M64,126 Q108,108 152,126 L146,188 Q108,200 70,188 Z" fill="#C82222" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- crossed brass chest harness and skull buckle -->
    <path d="M72,130 L144,180 M144,130 L72,180" stroke="#DCA73E" stroke-width="5" stroke-linecap="round"/>
    <path d="M76,180 H140 L136,192 H80 Z" fill="#DCA73E" stroke="${INK}" stroke-width="2.4"/>
    ${doodleSkull(108, 186, 0.85)}

    <!-- heavy spiked brass collar of Khorne -->
    <path d="M76,126 Q108,136 140,126 L136,112 Q108,120 80,112 Z" fill="#DCA73E" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <polygon points="82,120 74,110 88,116" fill="#EDE3CE" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="134,120 142,110 128,116" fill="#EDE3CE" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>

    <!-- snarling horned skull-muzzle demon head -->
    <g transform="translate(108 102)">
      <!-- sweeping curved bull horns (left safe above, right clear of bubble!) -->
      <path d="M-16,-12 Q-46,-28 -54,-46 Q-34,-26 -24,-2 Z" fill="#EDE3CE" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M16,-12 Q40,-20 50,-28 Q36,-8 22,0 Z" fill="#EDE3CE" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- skull face -->
      <path d="M-22,-10 Q-22,-26 0,-26 Q22,-26 22,-10 L18,12 L12,24 H-12 L-18,12 Z" fill="#B91C1C" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="-14,-4 -3,0 -11,5" fill="#FFE066" stroke="${INK}" stroke-width="1.6"/>
      <polygon points="14,-4 3,0 11,5" fill="#FFE066" stroke="${INK}" stroke-width="1.6"/>
      <!-- roaring jagged snout and tusks -->
      <ellipse cx="0" cy="12" rx="12" ry="7" fill="#3B0B0B" stroke="${INK}" stroke-width="2"/>
      <polygon points="-10,16 -7,8 -4,16" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/>
      <polygon points="4,16 7,8 10,16" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="0" cy="6" r="3" fill="none" stroke="#DCA73E" stroke-width="2"/>
    </g>

    <!-- flexing left fist -->
    <path d="M68,142 Q42,150 38,166" fill="none" stroke="#C82222" stroke-width="13" stroke-linecap="round"/>
    <path d="M68,142 Q42,150 38,166" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="38" cy="168" r="11" fill="#C82222" stroke="${INK}" stroke-width="2.8"/>
    <rect x="28" y="160" width="10" height="5" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="1.4"/>

    <!-- colossal FLAMING great axe right (kept safely below y=66!) -->
    <g transform="translate(178 148) rotate(22)">
      <!-- roaring orange-yellow flames licking off blade -->
      <path d="M-2,-78 Q-20,-64 -10,-46 Q-28,-38 -14,-18 H32 Q44,-36 30,-52 Q36,-72 18,-62 Q14,-84 -2,-78 Z"
        fill="#FF6B1A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M4,-66 Q-6,-54 2,-38 Q-8,-28 2,-22 H24 Q30,-38 20,-48 Q22,-62 12,-54 Z" fill="#FFE066"/>
      <!-- axe haft -->
      <line x1="-10" y1="68" x2="6" y2="-48" stroke="${INK}" stroke-width="9.5" stroke-linecap="round"/>
      <line x1="-10" y1="68" x2="6" y2="-48" stroke="#DCA73E" stroke-width="4.8" stroke-linecap="round"/>
      <!-- double-headed iron crescent blades -->
      <path d="M-4,-52 Q-28,-36 -10,-16 L24,-18 Q42,-36 18,-54 Z" fill="#4B5159" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-1,-46 H16 L18,-22 H-1 Z" fill="#DCA73E" stroke="${INK}" stroke-width="1.8"/>
      <!-- right gripping claw -->
      <circle cx="-4" cy="18" r="10.5" fill="#C82222" stroke="${INK}" stroke-width="2.6"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(118, 234, 110, 9)}
    ${dizzyOrbit(104, 82, 38, 9)}

    <!-- droopy deflated bat wings flopped flat on the floor -->
    <path d="M78,168 Q34,158 14,198 Q18,216 34,212 Q42,226 62,216 Q76,222 86,204 Z"
      fill="#4D1519" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M76,184 Q42,192 26,208" fill="none" stroke="#B91C1C" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M138,168 Q184,162 214,200 Q210,218 192,214 Q182,228 162,216 Z"
      fill="#4D1519" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>

    <!-- crimson whip tail looping right UNDER his own stuck great axe! -->
    <path d="M124,206 Q162,202 186,222 Q206,228 216,214"
      fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M124,206 Q162,202 186,222 Q206,228 216,214"
      fill="none" stroke="#C82222" stroke-width="8.5" stroke-linecap="round"/>
    <polygon points="214,214 226,204 224,224" fill="#DCA73E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>

    <!-- colossal great axe bonked straight down PINNING his own tail! -->
    <g transform="translate(186 196) rotate(-14)">
      <line x1="0" y1="12" x2="-4" y2="-66" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
      <line x1="0" y1="12" x2="-4" y2="-66" stroke="#DCA73E" stroke-width="4.4" stroke-linecap="round"/>
      <!-- jammed blade pinching the tail -->
      <path d="M-24,4 Q-28,20 -8,28 H14 Q28,20 20,4 Z" fill="#4B5159" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="-10" y="8" width="18" height="14" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="1.8"/>
    </g>
    <!-- goofy cartoon ouch starburst at pinned tail -->
    ${star(194, 218, 6.2, "#FFE066")}
    ${smokePuff(180, 124, 0.36, "#DFDCD6")}

    <!-- bonked flat squished pancake Bloodthirster body -->
    <ellipse cx="104" cy="206" rx="56" ry="26" fill="#C82222" stroke="${INK}" stroke-width="3.2"/>
    <path d="M64,198 L142,216 M142,198 L64,216" stroke="#DCA73E" stroke-width="4.5"/>
    <!-- squished hooves poking out left -->
    <rect x="34" y="216" width="22" height="14" rx="4" transform="rotate(-12 45 223)" fill="#2A2630" stroke="${INK}" stroke-width="2.6"/>

    <!-- big bump on skull head + crooked slipped brass crown/collar -->
    ${bump(118, 124, 13, 11)}
    <g transform="translate(104 166) rotate(-8)">
      <!-- bull horns -->
      <path d="M-20,-16 Q-46,-26 -54,-10 Q-38,-6 -22,-2 Z" fill="#EDE3CE" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M20,-16 Q42,-26 48,-8 Q36,-4 22,0 Z" fill="#EDE3CE" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- flattened head -->
      <ellipse cx="0" cy="-2" rx="30" ry="24" fill="#B91C1C" stroke="${INK}" stroke-width="3.2"/>
      ${xEye(-12, -2, 5.4, "#FFE066")}
      ${xEye(12, -2, 5.4, "#FFE066")}
      <!-- panting tongue out of jagged tusks -->
      <ellipse cx="0" cy="14" rx="12" ry="6" fill="#3B0B0B" stroke="${INK}" stroke-width="2"/>
      <path d="M-2,14 Q2,26 8,24 Q10,16 6,14 Z" fill="#FF6B9E" stroke="${INK}" stroke-width="1.5"/>
      <!-- crooked slipped brass collar/crown -->
      <path d="M-24,-22 L-16,-36 L-4,-24 L6,-36 L16,-24 L24,-34 L22,-18 Z"
        transform="rotate(-16 0 -26)" fill="#DCA73E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <g transform="scale(0.8)">
        ${bandaid(-10, -20, -20)}
      </g>
    </g>
    ${sweatDrop(148, 152, 0.9)}
  `,
};

const lord_of_skulls = {
  idleBubble: "CHOO CHOO!",
  koBubble: "DERAILED...",
  victoryBubble: "SKULL TRAIN!",
  idleDraw: () => `
    ${groundShadow(116, 234, 102, 9)}

    <!-- cheerful locomotive steam puffs drifting UP-LEFT (safely left of x=92!) -->
    ${smokePuff(58, 66, 0.56, "#A6A29A")}
    ${smokePuff(38, 44, 0.44, "#CBC7C0")}
    ${smokePuff(72, 48, 0.34, "#DFDCD6")}

    <!-- chugging skull smokestacks behind left deck -->
    <rect x="44" y="74" width="16" height="46" rx="2" fill="#3C3F45" stroke="${INK}" stroke-width="2.8"/>
    <rect x="40" y="70" width="24" height="8" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="2.2"/>
    ${doodleSkull(52, 96, 0.72)}
    <rect x="68" y="84" width="14" height="36" rx="2" fill="#3C3F45" stroke="${INK}" stroke-width="2.8"/>
    <rect x="64" y="80" width="22" height="7" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>

    <!-- armored centaur-tank / steam-train lower chassis -->
    <rect x="36" y="168" width="148" height="46" rx="8" fill="#B91C1C" stroke="${INK}" stroke-width="3.2"/>
    <rect x="42" y="174" width="136" height="10" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>
    <!-- heavy flanged train wheels + tank treads + coupling rod -->
    <rect x="34" y="204" width="150" height="28" rx="14" fill="#3C3F45" stroke="${INK}" stroke-width="3.2"/>
    <circle cx="56" cy="218" r="10.5" fill="#B91C1C" stroke="#DCA73E" stroke-width="2.6"/>
    <circle cx="88" cy="218" r="10.5" fill="#B91C1C" stroke="#DCA73E" stroke-width="2.6"/>
    <circle cx="120" cy="218" r="10.5" fill="#B91C1C" stroke="#DCA73E" stroke-width="2.6"/>
    <circle cx="152" cy="218" r="10.5" fill="#B91C1C" stroke="#DCA73E" stroke-width="2.6"/>
    <line x1="56" y1="218" x2="152" y2="218" stroke="#E5E7EB" stroke-width="4" stroke-linecap="round"/>
    <!-- spiky brass locomotive cowcatcher plow jutting right -->
    <polygon points="184,188 214,228 184,228" fill="#DCA73E" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <line x1="184" y1="202" x2="196" y2="228" stroke="${INK}" stroke-width="2.2"/>
    <line x1="184" y1="214" x2="205" y2="228" stroke="${INK}" stroke-width="2.2"/>

    <!-- upper crimson and brass engine-centaur torso -->
    <path d="M74,114 Q118,98 162,114 L168,176 H68 Z" fill="#B91C1C" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M78,120 H158 V170 H78 Z" fill="none" stroke="#DCA73E" stroke-width="3.6" stroke-linejoin="round"/>

    <!-- iconic BELLY SKULL CANNON front-and-center -->
    <g transform="translate(120 156)">
      <path d="M-20,6 Q-22,-18 0,-18 Q22,-18 20,6 L14,18 H-14 Z" fill="#EDE3CE" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="-8" cy="-4" r="3.4" fill="#FF6B1A" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="8" cy="-4" r="3.4" fill="#FF6B1A" stroke="${INK}" stroke-width="1.4"/>
      <!-- roaring cannon muzzle inside open jaw -->
      <ellipse cx="0" cy="10" rx="10" ry="7" fill="#2A2630" stroke="#DCA73E" stroke-width="2.6"/>
      <ellipse cx="0" cy="10" rx="5.5" ry="3.5" fill="#FF6B1A"/>
      <circle cx="0" cy="10" r="2" fill="#FFE066"/>
    </g>

    <!-- left short boiler gatling arm -->
    <g transform="translate(52 146) rotate(-6)">
      <rect x="-18" y="-14" width="38" height="28" rx="4" fill="#B91C1C" stroke="${INK}" stroke-width="3"/>
      <rect x="-28" y="-8" width="14" height="16" rx="2" fill="#5E6470" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="-28" cy="-3" r="2" fill="#FF6B1A"/>
      <circle cx="-28" cy="3" r="2" fill="#FFE066"/>
    </g>

    <!-- angry horned brass and crimson engine helm (below y=64!) -->
    <g transform="translate(118 100)">
      <path d="M-16,-10 Q-36,-22 -38,-4 Q-26,-4 -18,2 Z" fill="#DCA73E" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M16,-10 Q36,-22 38,-4 Q26,-4 18,2 Z" fill="#DCA73E" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M-22,12 V-8 Q-22,-22 0,-22 Q22,-22 22,-8 V12 Q12,18 0,18 Q-12,18 -22,12 Z" fill="#B91C1C" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-18,-6 Q0,-12 18,-6" fill="none" stroke="#DCA73E" stroke-width="3"/>
      <polygon points="-14,0 -4,3 -10,7" fill="#FFE066" stroke="${INK}" stroke-width="1.4"/>
      <polygon points="14,0 4,3 10,7" fill="#FFE066" stroke="${INK}" stroke-width="1.4"/>
      <rect x="-10" y="9" width="20" height="6" rx="2" fill="#4B5159" stroke="${INK}" stroke-width="1.5"/>
    </g>

    <!-- right arm swinging colossal giant cleaver blade! -->
    <g transform="translate(184 146) rotate(12)">
      <rect x="-16" y="-12" width="24" height="24" rx="4" fill="#DCA73E" stroke="${INK}" stroke-width="2.6"/>
      <rect x="4" y="-56" width="30" height="68" rx="4" fill="#9AA3AD" stroke="${INK}" stroke-width="3.2"/>
      <line x1="28" y1="-50" x2="28" y2="8" stroke="#F8FAFC" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="14" cy="-42" r="4" fill="#B91C1C" stroke="${INK}" stroke-width="1.6"/>
      <rect x="-2" y="10" width="12" height="22" rx="2" fill="#6E4627" stroke="${INK}" stroke-width="2.4"/>
    </g>
    ${star(224, 108, 4.4, "#FFE066")}
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 108, 9)}
    ${dizzyOrbit(84, 84, 32, 8)}

    <!-- funny hollow SMOKE RINGS popping left from derailed smokestacks -->
    ${smokeRing(48, 78, 12, 5.5, -18)}
    ${smokeRing(32, 56, 15, 6.5, -28)}
    ${smokeRing(58, 50, 9, 4.2, -10)}

    <!-- wooden toy train tracks bent sideways at bottom -->
    <g>
      <rect x="18" y="218" width="14" height="16" rx="2" transform="rotate(-12 25 226)" fill="#8C5B32" stroke="${INK}" stroke-width="2"/>
      <rect x="48" y="220" width="14" height="16" rx="2" transform="rotate(8 55 228)" fill="#8C5B32" stroke="${INK}" stroke-width="2"/>
      <rect x="82" y="218" width="14" height="16" rx="2" transform="rotate(-16 89 226)" fill="#8C5B32" stroke="${INK}" stroke-width="2"/>
      <rect x="116" y="220" width="14" height="16" rx="2" transform="rotate(14 123 228)" fill="#8C5B32" stroke="${INK}" stroke-width="2"/>
      <rect x="150" y="218" width="14" height="16" rx="2" transform="rotate(-10 157 226)" fill="#8C5B32" stroke="${INK}" stroke-width="2"/>
      <rect x="184" y="216" width="14" height="16" rx="2" transform="rotate(18 191 224)" fill="#8C5B32" stroke="${INK}" stroke-width="2"/>
      <path d="M12,224 Q90,236 154,222 Q196,214 226,226" fill="none" stroke="#9AA3AD" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M12,230 Q90,240 154,228 Q196,220 226,232" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    </g>

    <!-- derailed entire engine-centaur tipped hilariously sideways! -->
    <g transform="translate(104 166) rotate(-26)">
      <!-- crooked smokestacks -->
      <rect x="-56" y="-76" width="14" height="36" rx="2" fill="#3C3F45" stroke="${INK}" stroke-width="2.6"/>
      <rect x="-60" y="-80" width="22" height="7" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>

      <!-- tilted tank-train chassis + treads hanging in air -->
      <rect x="-68" y="4" width="136" height="40" rx="7" fill="#B91C1C" stroke="${INK}" stroke-width="3.2"/>
      <rect x="-64" y="8" width="128" height="8" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="1.8"/>
      <rect x="-68" y="34" width="132" height="24" rx="12" fill="#3C3F45" stroke="${INK}" stroke-width="3"/>
      <circle cx="-46" cy="46" r="8.5" fill="#B91C1C" stroke="#DCA73E" stroke-width="2.2"/>
      <circle cx="-16" cy="46" r="8.5" fill="#B91C1C" stroke="#DCA73E" stroke-width="2.2"/>
      <circle cx="14" cy="46" r="8.5" fill="#B91C1C" stroke="#DCA73E" stroke-width="2.2"/>
      <!-- empty front axle where wheel popped off! -->
      <circle cx="44" cy="46" r="4" fill="#18161B" stroke="#DCA73E" stroke-width="1.6"/>
      <!-- crooked cowcatcher -->
      <polygon points="68,18 92,48 68,48" fill="#DCA73E" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>

      <!-- upper crimson torso -->
      <path d="M-38,-44 Q0,-56 38,-44 L42,10 H-42 Z" fill="#B91C1C" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- sprung-open belly skull cannon hatch! -->
      <circle cx="0" cy="-14" r="16" fill="#2A2630" stroke="#DCA73E" stroke-width="2.6"/>
      <path d="M16,-14 L32,-26 L36,-6 L18,-2 Z" fill="#EDE3CE" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>

      <!-- helm with X-eyes -->
      <path d="M-18,-48 V-66 Q-18,-78 0,-78 Q18,-78 18,-66 V-48 Z" fill="#B91C1C" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      ${xEye(-7, -60, 4.2, "#FFE066")}
      ${xEye(7, -60, 4.2, "#FFE066")}
      <g transform="scale(0.75)">
        ${bandaid(-26, -34, 18)}
      </g>
    </g>

    <!-- popped-off wheel rolling away right -->
    <g transform="translate(198 214) rotate(22)">
      <circle cx="0" cy="0" r="11.5" fill="#B91C1C" stroke="${INK}" stroke-width="3"/>
      <circle cx="0" cy="0" r="8" fill="none" stroke="#DCA73E" stroke-width="2.2"/>
      <circle cx="0" cy="0" r="2.8" fill="#4B5159" stroke="${INK}" stroke-width="1.4"/>
    </g>

    <!-- giant cleaver jammed sideways right -->
    <g transform="translate(196 172) rotate(68)">
      <rect x="-12" y="-32" width="24" height="50" rx="3" fill="#9AA3AD" stroke="${INK}" stroke-width="2.8"/>
      <rect x="-4" y="16" width="10" height="18" rx="2" fill="#6E4627" stroke="${INK}" stroke-width="2.2"/>
    </g>

    <!-- loose skulls tumbling out of the open belly onto the tracks! -->
    ${doodleSkull(146, 198, 1.05, 24, true)}
    ${doodleSkull(166, 214, 0.95, -34, true)}
    ${doodleSkull(128, 224, 0.88, 48, true)}
    ${looseBolt(78, 226, 12)}
    ${looseBolt(180, 228, -26)}
    ${sweatDrop(124, 108, 0.85)}
  `,
};

export const CHAOS_LEGIONS_DOODLES = {
  noise_marine,
  fulgrim,
  khorne_berzerker,
  plague_marine,
  bloodthirster,
  lord_of_skulls,
};
