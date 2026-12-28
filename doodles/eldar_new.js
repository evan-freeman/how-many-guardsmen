// Bespoke Napkin / Flork doodles for Harlequins, Drukhari elites & Aeldari Titans.
// Zero <text> elements inside idleDraw/koDraw so Side B horizontal flips stay clean.
// Keep top-right (x: 92..232, y: 10..56) — and all geometry above y: 60 — clear for speech bubbles.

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

// Small helper for curled Harlequin jester shoe with gold bell.
function jesterShoe(x, y, rot = 0, color = "#E8368F") {
  return `
    <g transform="translate(${x} ${y}) rotate(${rot})">
      <path d="M-12,-4 Q0,-10 12,-4 Q22,-4 24,-14 Q28,-2 14,6 Q0,10 -12,6 Z"
        fill="${color}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="24" cy="-14" r="4" fill="#FFE066" stroke="${INK}" stroke-width="1.8"/>
    </g>
  `;
}

// Small helper for a bright diamond-checkerboard grid patch (no clipPath IDs).
function diamondPatch(cx, cy, cols, rows, dx, dy, c1, c2, rot = 0) {
  let out = `<g transform="translate(${cx} ${cy}) rotate(${rot})">`;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = (c - (cols - 1) / 2) * dx;
      const py = (r - (rows - 1) / 2) * dy;
      const fill = (r + c) % 2 === 0 ? c1 : c2;
      out += `<polygon points="${px},${py - dy / 2} ${px + dx / 2},${py} ${px},${py + dy / 2} ${px - dx / 2},${py}" fill="${fill}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
    }
  }
  out += `</g>`;
  return out;
}

const harlequin = {
  idleBubble: "HONK HONK!",
  koBubble: "TOUGH CROWD",
  victoryBubble: "ENCORE!!",
  idleDraw: () => `
    ${groundShadow(112, 234, 48, 6.5)}
    <!-- dynamic acrobatic flip motion trails kept below y: 60 -->
    <path d="M18,162 Q10,120 44,92" fill="none" stroke="#2CE0F5" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="6 5"/>
    <path d="M24,186 Q28,214 66,220" fill="none" stroke="#E8368F" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="6 5"/>
    <!-- billowing flip-belt ribbons behind -->
    <path d="M78,164 Q42,150 24,182 Q36,192 52,174 Q66,162 84,174 Z"
      fill="#2CE0F5" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M126,168 Q168,186 190,164 Q182,196 146,192 Z"
      fill="#E8368F" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M88,176 Q64,206 36,214 Q62,226 94,190 Z"
      fill="#FFE066" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <!-- bouncing smug mid-flip body -->
    <g transform="translate(110 156) rotate(-12)">
      <!-- nimble tucked legs with mismatched harlequin stockings -->
      <path d="M-12,26 L-28,48 L-10,60" fill="none" stroke="#2F194C" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-12,26 L-28,48 L-10,60" fill="none" stroke="#2CE0F5" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-12,26 L-28,48 L-10,60" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="5 5"/>
      ${jesterShoe(-6, 64, 22, "#E8368F")}
      <path d="M14,24 L36,34 L44,54" fill="none" stroke="#2F194C" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M14,24 L36,34 L44,54" fill="none" stroke="#E8368F" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M14,24 L36,34 L44,54" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="5 5"/>
      ${jesterShoe(50, 58, 54, "#2CE0F5")}
      <!-- diamond-checkerboard jester torso -->
      <path d="M-24,-10 Q-26,-20 0,-20 Q26,-20 24,-10 L20,30 Q0,38 -20,30 Z"
        fill="#2F194C" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      ${diamondPatch(0, 6, 3, 3, 12, 14, "#E8368F", "#2CE0F5")}
      <path d="M-24,-10 Q-26,-20 0,-20 Q26,-20 24,-10 L20,30 Q0,38 -20,30 Z"
        fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <!-- bright gold flip-belt buckle -->
      <rect x="-22" y="20" width="44" height="8" rx="3" fill="#2F194C" stroke="${INK}" stroke-width="2.2"/>
      <polygon points="0,17 9,24 0,31 -9,24" fill="#FFE066" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <!-- ruffled theater collar -->
      <path d="M-28,-14 L-16,-4 L-8,-14 L0,-2 L8,-14 L16,-4 L28,-14 L22,-24 L-22,-24 Z"
        fill="#FFFFFF" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- twin curving jester hat horns with gold bells -->
      <path d="M-18,-56 Q-54,-70 -62,-34 Q-42,-44 -24,-34 Z"
        fill="#E8368F" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <circle cx="-64" cy="-32" r="6" fill="#FFE066" stroke="${INK}" stroke-width="2.2"/>
      <path d="M16,-56 Q48,-72 62,-38 Q42,-46 24,-34 Z"
        fill="#2CE0F5" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <circle cx="64" cy="-36" r="6" fill="#FFE066" stroke="${INK}" stroke-width="2.2"/>
      <!-- smug Flork head -->
      <path d="M-25,-34 Q-25,-66 0,-66 Q25,-66 25,-34 Q24,-10 0,-8 Q-24,-10 -25,-34 Z"
        fill="#FFFFFF" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <!-- split bright magenta/cyan domino mask -->
      <path d="M-24,-40 Q-12,-50 0,-40 L0,-26 Q-12,-24 -24,-32 Z"
        fill="#E8368F" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M0,-40 Q12,-50 24,-40 L24,-32 Q12,-24 0,-26 Z"
        fill="#2CE0F5" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- smug winking theater eyes -->
      <path d="M-16,-36 Q-11,-39 -6,-35" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="12" cy="-35" rx="4.2" ry="3.2" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="13" cy="-35" r="1.6" fill="${INK}"/>
      <!-- huge cheeky grin -->
      <path d="M-13,-20 Q0,-10 15,-22" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M12,-24 L17,-20" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <!-- left arm twirling glowing Harlequin power blade -->
      <path d="M-24,-6 Q-40,-10 -46,-22" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <g transform="translate(-48 -24) rotate(-22)">
        <path d="M0,4 L-7,-46 L0,-58 L7,-46 L0,4 Z" fill="#2CE0F5" opacity="0.32"/>
        <rect x="-4" y="4" width="8" height="14" rx="2" fill="#2F194C" stroke="${INK}" stroke-width="2"/>
        <path d="M-9,4 H9 L6,-3 H-6 Z" fill="#FFE066" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M-4,-3 L-3,-40 L0,-52 L3,-40 L4,-3 Z" fill="#99F6FF" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      </g>
      <!-- right arm firing tiny shuriken pistol -->
      <path d="M24,-4 Q46,-8 58,-2" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <g transform="translate(62 -4) rotate(8)">
        <path d="M-10,-6 H22 L30,0 L22,6 H-10 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
        <line x1="-4" y1="-2" x2="18" y2="-2" stroke="#E8368F" stroke-width="2.4" stroke-linecap="round"/>
        <rect x="-6" y="4" width="9" height="10" rx="2" fill="#E8368F" stroke="${INK}" stroke-width="2"/>
        ${star(44, 0, 6.8, "#FFE066")}
      </g>
    </g>
    <!-- sparkling diamond confetti bits -->
    ${star(38, 128, 5.5, "#FFE066")}
    ${star(194, 108, 6, "#2CE0F5")}
    <polygon points="168,210 174,216 168,222 162,216" fill="#E8368F" stroke="${INK}" stroke-width="1.6"/>
  `,
  koDraw: () => `
    ${groundShadow(112, 234, 92, 9.5)}
    <!-- dizzy orbit below bubble zone -->
    ${dizzyOrbit(104, 82, 38, 9)}
    <!-- hilarious yellow banana peel slipped right under the jester -->
    <g transform="translate(172 224) rotate(6)">
      <path d="M-22,2 Q-10,-22 0,-18 Q10,-22 24,4 Q10,-4 0,-2 Q-10,-4 -22,2 Z"
        fill="#FFD43B" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M-22,2 Q-28,8 -16,10 Q-6,6 0,-2 Q6,8 20,10 Q32,8 24,4"
        fill="#FFF3A1" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="-3" y="-22" width="6" height="6" rx="1" fill="#5C4028" stroke="${INK}" stroke-width="1.6"/>
    </g>
    <!-- comic slip lines by banana peel -->
    <path d="M140,214 L132,206 M202,214 L212,204" stroke="#E8368F" stroke-width="2.4" stroke-linecap="round"/>
    <!-- dropped shuriken pistol left -->
    <g transform="translate(36 218) rotate(156)">
      <path d="M-10,-6 H20 L26,0 L20,6 H-10 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <rect x="-5" y="4" width="8" height="9" rx="2" fill="#E8368F" stroke="${INK}" stroke-width="1.8"/>
    </g>
    <!-- rolled-off gold jester bell -->
    <circle cx="52" cy="228" r="5.5" fill="#FFE066" stroke="${INK}" stroke-width="2"/>
    <!-- tumbled Harlequin slumped sideways -->
    <g transform="translate(108 178) rotate(18)">
      <!-- splayed tangled jester legs -->
      <path d="M-14,22 L-42,10 L-56,28" fill="none" stroke="#2CE0F5" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-14,22 L-42,10 L-56,28" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 4"/>
      ${jesterShoe(-62, 30, -110, "#E8368F")}
      <path d="M16,24 L42,20 L56,4" fill="none" stroke="#E8368F" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M16,24 L42,20 L56,4" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 4"/>
      ${jesterShoe(60, 0, -24, "#2CE0F5")}
      <!-- diamond-checkerboard torso -->
      <path d="M-24,-14 Q-26,-24 0,-24 Q26,-24 24,-14 L22,28 Q0,36 -22,28 Z"
        fill="#2F194C" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      ${diamondPatch(0, 4, 3, 3, 12, 14, "#E8368F", "#2CE0F5")}
      <path d="M-24,-14 Q-26,-24 0,-24 Q26,-24 24,-14 L22,28 Q0,36 -22,28 Z"
        fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <!-- ruffled collar crooked -->
      <path d="M-26,-16 L-14,-8 L-6,-18 L2,-6 L10,-18 L18,-8 L26,-16" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- tangled colorful flip-belt ribbons wrapped everywhere like spaghetti! -->
      <path d="M-38,-2 Q-12,26 30,-6 Q46,-16 26,18 Q0,38 -32,16 Q-46,4 -16,-14"
        fill="none" stroke="#2CE0F5" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-38,-2 Q-12,26 30,-6 Q46,-16 26,18 Q0,38 -32,16 Q-46,4 -16,-14"
        fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <path d="M-28,22 Q10,-20 38,16 Q16,38 -20,4 Q-44,-14 14,-20"
        fill="none" stroke="#E8368F" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-28,22 Q10,-20 38,16 Q16,38 -20,4 Q-44,-14 14,-20"
        fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <path d="M-40,12 Q-6,36 44,4 Q30,-28 -10,-6"
        fill="none" stroke="#FFE066" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-40,12 Q-6,36 44,4 Q30,-28 -10,-6"
        fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      <!-- crooked jester hat drooping askew -->
      <g transform="translate(-4 -44) rotate(-28)">
        <path d="M-20,-18 Q-54,-10 -52,24 Q-36,6 -22,-2 Z"
          fill="#E8368F" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M18,-18 Q48,-36 60,-4 Q40,-14 22,-4 Z"
          fill="#2CE0F5" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="62" cy="-2" r="5.5" fill="#FFE066" stroke="${INK}" stroke-width="2"/>
        <!-- round head -->
        <path d="M-25,0 Q-25,-30 0,-30 Q25,-30 25,0 Q24,22 0,24 Q-24,22 -25,0 Z"
          fill="#FFFFFF" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
        <!-- crooked domino mask -->
        <g transform="rotate(10 0 -4)">
          <path d="M-24,-10 Q-12,-18 0,-10 L0,4 Q-12,6 -24,-2 Z" fill="#E8368F" stroke="${INK}" stroke-width="2"/>
          <path d="M0,-10 Q12,-18 24,-10 L24,-2 Q12,6 0,4 Z" fill="#2CE0F5" stroke="${INK}" stroke-width="2"/>
        </g>
        <!-- bump + bandaid -->
        ${bump(-12, -26, 10, 8)}
        ${bandaid(14, -22, 22)}
        <!-- big dizzy spiral eyes -->
        ${spiralEye(-11, -3, 6.2, INK)}
        ${spiralEye(12, -2, 6.2, INK)}
        <!-- sad tongue-out wobble mouth -->
        <path d="M-10,13 Q0,8 10,13" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M2,12 Q6,22 10,13" fill="#FF63B1" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      </g>
    </g>
    <!-- tangled glowing blade stuck inside ribbon loop on right -->
    <g transform="translate(188 186) rotate(48)">
      <rect x="-4" y="4" width="8" height="14" rx="2" fill="#2F194C" stroke="${INK}" stroke-width="2"/>
      <path d="M-8,4 H8 L5,-2 H-5 Z" fill="#FFE066" stroke="${INK}" stroke-width="1.8"/>
      <path d="M-4,-2 L-3,-36 L0,-46 L3,-36 L4,-2 Z" fill="#99F6FF" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    </g>
    ${sweatDrop(148, 118, 0.85)}
    <polygon points="154,202 160,208 154,214 148,208" fill="#E8368F" stroke="${INK}" stroke-width="1.6"/>
  `,
};

// Helper for Incubus razor-sharp shoulder vane (sode style).
function incubusShoulder(x, y, side = 1, rot = 0) {
  return `
    <g transform="translate(${x} ${y}) scale(${side} 1) rotate(${rot})">
      <path d="M-14,-24 L6,-14 L12,26 L-12,22 Z" fill="#188A6B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-16,-10 L8,-4 M-14,6 L10,12" stroke="#1E2028" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M-14,-24 L-26,-38 L-2,-18 Z" fill="#CBD5E1" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    </g>
  `;
}

const incubi = {
  idleBubble: "BLADE TIME",
  koBubble: "DULL BLADE...",
  victoryBubble: "CLEAN SLICE!",
  idleDraw: () => `
    ${groundShadow(110, 234, 68, 8.5)}
    <!-- twin samurai back trophy-vanes kept below y: 60 -->
    <path d="M84,132 L54,84 L66,126 Z" fill="#1E2028" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M132,132 L162,84 L150,126 Z" fill="#1E2028" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <line x1="60" y1="96" x2="72" y2="128" stroke="#28C997" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="156" y1="96" x2="144" y2="128" stroke="#28C997" stroke-width="2.2" stroke-linecap="round"/>
    <!-- gleaming massive twin-bladed klaive sweeping up-left clear of speech bubble -->
    <g transform="translate(106 168) rotate(-38)">
      <!-- upper curved klaive blade glow -->
      <path d="M-6,-28 Q-14,-72 0,-112 Q14,-72 6,-28 Z" fill="#70FFBB" opacity="0.28"/>
      <!-- lower curved klaive blade -->
      <path d="M-5,34 L-8,68 L0,90 L8,68 L5,34 Z" fill="#CBD5E1" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <line x1="0" y1="38" x2="0" y2="80" stroke="#FFFFFF" stroke-width="2"/>
      <!-- long obsidian grip shaft -->
      <line x1="0" y1="38" x2="0" y2="-32" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
      <line x1="0" y1="38" x2="0" y2="-32" stroke="#188A6B" stroke-width="4.4" stroke-linecap="round"/>
      <!-- gold collar guard -->
      <path d="M-12,-28 H12 L8,-38 H-8 Z" fill="#E3B448" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- huge twin-edged upper blade -->
      <path d="M-8,-36 Q-18,-74 -2,-112 Q14,-74 8,-36 Z" fill="#CBD5E1" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M0,-42 L0,-102" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M-6,-48 L-10,-72" stroke="#28C997" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    ${star(26, 86, 7.5, "#B8FFE2")}
    <!-- tall armored samurai-elf legs -->
    <path d="M84,198 L76,232 H98 L104,200 Z" fill="#1E2028" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M114,198 L120,232 H142 L134,198 Z" fill="#1E2028" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <line x1="80" y1="216" x2="96" y2="216" stroke="#28C997" stroke-width="2.6"/>
    <line x1="122" y1="216" x2="138" y2="216" stroke="#28C997" stroke-width="2.6"/>
    <!-- sleek layered samurai skirt tassets -->
    <path d="M74,192 L66,216 L90,210 L109,224 L128,210 L152,216 L144,192 Z"
      fill="#188A6B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M78,200 H140" stroke="#E3B448" stroke-width="2.4"/>
    <!-- tall razor-sharp jade and obsidian torso -->
    <path d="M76,196 Q70,144 109,140 Q148,144 142,196 Z"
      fill="#1E2028" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- jade chest rib armor plates -->
    <path d="M82,154 L109,166 L136,154 L132,174 L109,184 L86,174 Z"
      fill="#188A6B" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M90,178 L109,188 L128,178" fill="none" stroke="#28C997" stroke-width="2.6" stroke-linecap="round"/>
    <polygon points="109,156 116,164 109,172 102,164" fill="#70FFBB" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- layered samurai shoulder sode plates -->
    ${incubusShoulder(68, 154, 1, -8)}
    ${incubusShoulder(150, 154, -1, -8)}
    <!-- horned samurai Incubus helmet (tips safely below y: 60) -->
    <path d="M86,104 Q60,82 72,62 Q82,82 96,98 Z" fill="#1E2028" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M132,104 Q158,82 146,62 Q136,82 122,98 Z" fill="#1E2028" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- center jade forehead blade crest -->
    <polygon points="109,70 116,100 109,106 102,100" fill="#28C997" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <!-- helmet dome -->
    <path d="M80,126 Q78,94 109,94 Q140,94 138,126 Q136,148 109,152 Q82,148 80,126 Z"
      fill="#1E2028" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M86,112 Q109,104 132,112" fill="none" stroke="#188A6B" stroke-width="3.2" stroke-linecap="round"/>
    <!-- razor glowing mint-jade visor slit -->
    <path d="M86,118 L106,125 L89,129 Z" fill="#70FFBB" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M132,118 L112,125 L129,129 Z" fill="#70FFBB" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- fierce ribbed samurai menpo mask grille -->
    <path d="M90,136 H128 L122,148 H96 Z" fill="#323746" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <line x1="98" y1="136" x2="100" y2="148" stroke="#CBD5E1" stroke-width="2"/>
    <line x1="109" y1="136" x2="109" y2="148" stroke="#CBD5E1" stroke-width="2"/>
    <line x1="120" y1="136" x2="118" y2="148" stroke="#CBD5E1" stroke-width="2"/>
    <!-- gauntlet hands gripping the klaive shaft -->
    <circle cx="88" cy="172" r="6" fill="#188A6B" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="136" cy="184" r="6" fill="#188A6B" stroke="${INK}" stroke-width="2.6"/>
  `,
  koDraw: () => `
    ${groundShadow(112, 234, 94, 9.5)}
    <!-- dizzy stars below bubble zone -->
    ${dizzyOrbit(104, 80, 38, 9)}
    <!-- snapped-off horn resting on left floor -->
    <g transform="translate(38 224) rotate(-68)">
      <path d="M-8,12 Q-10,-12 0,-26 Q8,-10 8,12 Z" fill="#1E2028" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M-7,11 L-2,7 L3,12 L7,8" fill="none" stroke="#CBD5E1" stroke-width="2"/>
    </g>
    <!-- shattered klaive blade piece stuck straight into the floor on right! -->
    <g transform="translate(196 196) rotate(12)">
      <path d="M-10,-28 Q-12,0 -8,36 L8,36 Q12,0 10,-28 L4,-20 L-2,-30 L-10,-28 Z"
        fill="#CBD5E1" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <line x1="0" y1="-22" x2="0" y2="28" stroke="#FFFFFF" stroke-width="2.2"/>
    </g>
    <!-- floor crack lines around stuck blade -->
    <path d="M174,232 L188,228 L198,234 L214,229 M194,232 L202,238" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <!-- little wobble arcs by stuck blade -->
    <path d="M174,168 Q168,180 172,190 M216,170 Q222,182 218,192" fill="none" stroke="#8C8375" stroke-width="2" stroke-linecap="round"/>
    <!-- tiny chipped steel shard -->
    <polygon points="154,224 166,220 162,231" fill="#CBD5E1" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- slumped Incubus kneeling defeatedly -->
    <g transform="translate(0 10)">
      <!-- bent back trophy-vanes crooked -->
      <path d="M84,138 L52,110 L66,144 Z" fill="#1E2028" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M134,138 L166,118 L148,148 Z" fill="#1E2028" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- splayed boots -->
      <rect x="68" y="206" width="24" height="18" rx="4" fill="#1E2028" stroke="${INK}" stroke-width="3" transform="rotate(-16 80 215)"/>
      <rect x="122" y="206" width="24" height="18" rx="4" fill="#1E2028" stroke="${INK}" stroke-width="3" transform="rotate(14 134 215)"/>
      <!-- slumped torso -->
      <path d="M74,212 Q70,152 109,148 Q148,152 144,212 Z"
        fill="#1E2028" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M84,164 L109,176 L134,164 L130,184 L109,192 L88,184 Z"
        fill="#188A6B" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- droopy crooked shoulder plates -->
      ${incubusShoulder(64, 168, 1, -24)}
      ${incubusShoulder(154, 168, -1, -22)}
      <!-- broken klaive handle lying across lap -->
      <g transform="translate(96 206) rotate(-78)">
        <line x1="0" y1="36" x2="0" y2="-28" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
        <line x1="0" y1="36" x2="0" y2="-28" stroke="#188A6B" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M-10,-28 H10 L7,-36 H-7 Z" fill="#E3B448" stroke="${INK}" stroke-width="2"/>
        <polygon points="-6,-36 0,-46 5,-38 8,-44 7,-36" fill="#CBD5E1" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      </g>
      <!-- askew horned helmet with one snapped horn and bandaid! -->
      <g transform="translate(109 124) rotate(-14)">
        <!-- intact right horn -->
        <path d="M22,-18 Q48,-36 38,-56 Q26,-38 14,-24 Z" fill="#1E2028" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <!-- snapped left horn stump with bandaid! -->
        <path d="M-22,-18 L-30,-30 L-22,-28 L-16,-34 L-12,-24 Z" fill="#1E2028" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        ${bandaid(-24, -30, -34)}
        <!-- helmet head -->
        <path d="M-29,2 Q-30,-30 0,-30 Q30,-30 29,2 Q26,24 0,26 Q-26,24 -29,2 Z"
          fill="#1E2028" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
        <!-- bump on dome -->
        ${bump(8, -28, 10, 8)}
        <!-- crooked glowing visor bar with bright mint X-eyes -->
        <g transform="rotate(9 0 -2)">
          <rect x="-24" y="-12" width="48" height="18" rx="4" fill="#12141A" stroke="#28C997" stroke-width="2.2"/>
          ${xEye(-11, -3, 5, "#70FFBB")}
          ${xEye(11, -3, 5, "#70FFBB")}
        </g>
        <!-- crooked dented menpo grille -->
        <path d="M-16,13 L0,10 L16,15 L12,23 H-12 Z" fill="#323746" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      </g>
    </g>
    ${sweatDrop(148, 128, 0.85)}
  `,
};

// Helper for curved Drukhari arena knife.
function arenaKnife(x, y, rot = 0, flip = 1) {
  return `
    <g transform="translate(${x} ${y}) scale(${flip} 1) rotate(${rot})">
      <line x1="0" y1="16" x2="0" y2="-2" stroke="#43284F" stroke-width="6" stroke-linecap="round"/>
      <path d="M-8,-2 H8 L5,-8 H-5 Z" fill="#E3B448" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-4,-8 Q-12,-34 10,-52 Q2,-28 8,-8 Z" fill="#D8E2EC" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M2,-12 Q-2,-28 6,-42" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
    </g>
  `;
}

const lelith = {
  idleBubble: "TOO EASY!",
  koBubble: "HAIR TANGLED",
  victoryBubble: "ARENA QUEEN!",
  idleDraw: () => `
    ${groundShadow(110, 234, 58, 7.5)}
    <!-- wild cascading crimson ponytail hooks sweeping left (kept below y: 60) -->
    <path d="M100,112 Q60,64 18,86 Q44,86 38,106 Q62,96 20,126 Q54,122 30,152 Q66,138 48,176 Q82,154 96,132 Z"
      fill="#D91F38" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M98,118 Q62,90 36,94 M92,126 Q58,116 36,132 M86,138 Q62,140 48,162"
      fill="none" stroke="#FF4D6A" stroke-width="2.6" stroke-linecap="round"/>
    <!-- sharp silver fishhooks glinting in her wild crimson ponytail -->
    <path d="M22,86 Q12,92 18,100 M22,126 Q12,134 20,142 M48,176 Q42,188 52,190"
      fill="none" stroke="#D8E2EC" stroke-width="3" stroke-linecap="round"/>
    <!-- sweeping silver slash swooshes -->
    <path d="M14,164 Q26,120 60,112" fill="none" stroke="#D8E2EC" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="6 4"/>
    <path d="M174,132 Q208,154 202,192" fill="none" stroke="#D8E2EC" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="6 4"/>
    <!-- agile lunging Drukhari gladiator legs -->
    <path d="M92,190 L66,228 L86,232 L106,198 Z" fill="#E6DAE2" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M66,228 L72,216 L90,222 L86,232 Z" fill="#24162B" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M114,190 L138,228 L158,224 L130,186 Z" fill="#E6DAE2" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M138,228 L134,214 L152,210 L158,224 Z" fill="#24162B" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <!-- fluttering crimson arena loin sash -->
    <path d="M96,190 L82,222 L100,214 L112,226 L124,194 Z"
      fill="#C8322B" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <!-- sleek acrobatic torso in dark-plum gladiator straps -->
    <path d="M88,194 Q84,152 110,148 Q136,152 132,194 Z"
      fill="#E6DAE2" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M88,162 H132 L130,174 H90 Z" fill="#24162B" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M88,184 Q110,194 132,184" fill="none" stroke="#24162B" stroke-width="8" stroke-linecap="round"/>
    <polygon points="110,178 118,186 110,194 102,186" fill="#E3B448" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <!-- single asymmetric spiked gladiator pauldron -->
    <path d="M128,154 Q146,144 150,164 Q138,174 128,166 Z" fill="#43284F" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M144,148 L160,136 L150,158 Z" fill="#D8E2EC" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <!-- high ponytail hair tie ring on crown -->
    <path d="M90,104 L106,94 L112,110 L96,118 Z" fill="#E3B448" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <!-- pointed elf ears -->
    <polygon points="84,124 68,118 82,134" fill="#E6DAE2" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <polygon points="136,124 152,118 138,134" fill="#E6DAE2" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <!-- cocky pale Flork face -->
    <path d="M84,126 Q84,96 110,96 Q136,96 136,126 Q134,152 110,154 Q86,152 84,126 Z"
      fill="#E6DAE2" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- swoopy crimson front bang -->
    <path d="M94,98 Q112,108 134,114 Q126,96 106,96 Z" fill="#D91F38" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <!-- fierce dark liner half-lidded eyes -->
    <path d="M90,120 L106,124 M130,120 L114,124" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="98" cy="126" r="3" fill="${INK}"/>
    <circle cx="122" cy="126" r="3" fill="${INK}"/>
    <circle cx="99" cy="125" r="1.1" fill="#FFFFFF"/>
    <circle cx="123" cy="125" r="1.1" fill="#FFFFFF"/>
    <!-- super confident gladiator smirk with tiny fang -->
    <path d="M98,140 Q114,149 126,136" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    <polygon points="118,141 122,147 124,139" fill="#FFFFFF" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <!-- agile arms wielding dual curved arena knives -->
    <path d="M86,164 Q64,162 52,150" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    ${arenaKnife(48, 148, -28, -1)}
    <path d="M134,164 Q158,170 176,174" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    ${arenaKnife(182, 174, 34, 1)}
    ${star(44, 96, 6.2, "#FFE066")}
    ${star(196, 134, 5.8, "#FFFFFF")}
  `,
  koDraw: () => `
    ${groundShadow(112, 234, 92, 9.5)}
    <!-- dizzy orbit below bubble zone -->
    ${dizzyOrbit(104, 80, 38, 9)}
    <!-- dropped gold hair-clasp on floor left -->
    <rect x="34" y="222" width="16" height="8" rx="2" fill="#E3B448" stroke="${INK}" stroke-width="2" transform="rotate(-24 42 226)"/>
    <!-- cute splayed gladiator boots poking straight out under giant hair knot -->
    <path d="M80,214 L62,228 L82,232 L96,216 Z" fill="#24162B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M126,214 L144,228 L164,224 L142,210 Z" fill="#24162B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- BOTH curved arena knives comically trapped sticking straight out of the giant hairball! -->
    ${arenaKnife(42, 152, -72, -1)}
    ${arenaKnife(178, 154, 72, 1)}
    <!-- GIANT comical knotted crimson hairball swallowing her whole body! -->
    <path d="M52,188 Q28,166 44,136 Q38,108 72,102 Q96,86 126,98 Q162,92 174,124 Q194,148 172,180 Q180,206 146,214 Q114,228 80,214 Q44,214 52,188 Z"
      fill="#D91F38" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- wild scribbled tangle loops all over the giant hair knot -->
    <path d="M54,158 Q74,114 114,122 Q156,112 168,164 Q142,208 86,204 Q48,186 78,136"
      fill="none" stroke="#8C1124" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M62,182 Q98,214 148,186 Q178,154 134,116 Q88,96 58,138"
      fill="none" stroke="#FF4D6A" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M46,166 Q66,196 102,196 M140,126 Q168,148 158,188"
      fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <!-- stray barbed hair-hooks poking out of the knot randomly -->
    <path d="M42,136 Q26,128 32,116 M174,124 Q192,118 188,106 M172,188 Q190,196 184,206"
      fill="none" stroke="#D91F38" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M42,136 Q26,128 32,116 M174,124 Q192,118 188,106 M172,188 Q190,196 184,206"
      fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M32,116 L24,112 M188,106 L196,102" stroke="#D8E2EC" stroke-width="2.6" stroke-linecap="round"/>
    <!-- red strand wrapping right across the trapped knives -->
    <path d="M48,162 Q60,148 56,174 M168,162 Q156,148 162,174" fill="none" stroke="#D91F38" stroke-width="5" stroke-linecap="round"/>
    <path d="M48,162 Q60,148 56,174 M168,162 Q156,148 162,174" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <!-- flustered pale Flork face peeking right out of the center of the knot -->
    <path d="M84,158 Q84,132 110,132 Q136,132 136,158 Q134,182 110,184 Q86,182 84,158 Z"
      fill="#E6DAE2" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    ${bump(94, 134, 10, 8)}
    ${bandaid(122, 138, 22)}
    ${spiralEye(98, 154, 5.8, INK)}
    ${xEye(122, 154, 5, INK)}
    <!-- embarrassed wavy frown -->
    <path d="M98,170 Q104,165 110,170 Q116,175 122,169" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    ${sweatDrop(148, 136, 0.85)}
    <!-- stray tiny red hair puff -->
    <path d="M168,94 Q174,88 182,94" fill="none" stroke="#D91F38" stroke-width="2.4" stroke-linecap="round"/>
  `,
};

// Small helper for a floating glowing Aeldari spirit stone gem.
function spiritStone(cx, cy, rx = 5, ry = 8, fill = "#38E4FF", rot = 0) {
  return `
    <g transform="translate(${cx} ${cy}) rotate(${rot})">
      <ellipse cx="0" cy="0" rx="${rx + 2}" ry="${ry + 2}" fill="#E3B448" stroke="${INK}" stroke-width="1.8"/>
      <ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="${fill}"/>
      <ellipse cx="${-rx * 0.3}" cy="${-ry * 0.3}" rx="${rx * 0.32}" ry="${ry * 0.35}" fill="#FFFFFF" opacity="0.85"/>
    </g>
  `;
}

const wraithknight = {
  idleBubble: "SPOOKY MECH",
  koBubble: "GHOST BUSTED",
  victoryBubble: "WARP RIFTED!",
  idleDraw: () => `
    ${groundShadow(106, 234, 66, 8)}
    <!-- tall slender sweeping back wing-fins (kept below y: 60) -->
    <path d="M90,126 L38,76 L58,128 L78,144 Z" fill="#F5EFE0" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M52,92 L78,124" stroke="#223B5E" stroke-width="4" stroke-linecap="round"/>
    <path d="M126,126 L168,84 L152,130 L136,144 Z" fill="#F5EFE0" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M158,96 L136,124" stroke="#223B5E" stroke-width="4" stroke-linecap="round"/>
    <!-- floating glowing spirit stone gems around ghost-pilot mech -->
    ${spiritStone(32, 134, 4.5, 7, "#38E4FF", -14)}
    ${spiritStone(178, 108, 4.2, 6.8, "#FF66B8", 18)}
    ${star(40, 114, 5, "#99F7FF")}
    <!-- long slender articulated ivory-and-gold mecha legs -->
    <path d="M88,162 L76,204 L70,232 H92 L96,202 L104,164 Z"
      fill="#F5EFE0" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M112,164 L120,202 L124,232 H146 L140,204 L128,162 Z"
      fill="#F5EFE0" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- dark blue shin vents and knee spirit gems -->
    <rect x="76" y="210" width="12" height="16" rx="3" fill="#223B5E" stroke="${INK}" stroke-width="2"/>
    <rect x="128" y="210" width="12" height="16" rx="3" fill="#223B5E" stroke="${INK}" stroke-width="2"/>
    ${spiritStone(86, 198, 3.6, 5.2, "#38E4FF", 0)}
    ${spiritStone(130, 198, 3.6, 5.2, "#38E4FF", 0)}
    <!-- narrow waist and graceful sash plate -->
    <path d="M96,154 H120 L114,174 H102 Z" fill="#223B5E" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <polygon points="108,164 118,164 112,192 108,198 104,192 98,164" fill="#E3B448" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <!-- sleek broad ivory-and-gold torso carapace -->
    <path d="M74,126 Q108,112 142,126 L128,158 H88 Z"
      fill="#F5EFE0" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M84,132 Q108,124 132,132 L122,150 H94 Z" fill="#223B5E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    ${spiritStone(108, 138, 5, 7.5, "#38E4FF", 0)}
    <!-- sleek rounded shoulder domes -->
    <ellipse cx="72" cy="134" rx="14" ry="18" transform="rotate(18 72 134)" fill="#F5EFE0" stroke="${INK}" stroke-width="3"/>
    <path d="M64,128 Q72,122 80,128" fill="none" stroke="#E3B448" stroke-width="3.4" stroke-linecap="round"/>
    <ellipse cx="144" cy="134" rx="14" ry="18" transform="rotate(-18 144 134)" fill="#F5EFE0" stroke="${INK}" stroke-width="3"/>
    <path d="M136,128 Q144,122 152,128" fill="none" stroke="#E3B448" stroke-width="3.4" stroke-linecap="round"/>
    <!-- iconic sweeping teardrop fin head (swept slightly left, tip at y: 62) -->
    <path d="M96,118 Q84,96 84,74 Q94,58 112,68 Q128,84 124,116 Q114,124 96,118 Z"
      fill="#FFFBF2" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- sleek midnight-blue teardrop face edge and gold trim -->
    <path d="M96,112 Q88,92 92,74 Q102,74 114,88 Q122,102 118,114 Z"
      fill="#223B5E" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="106" cy="96" r="4" fill="#38E4FF"/>
    <!-- subtle Flork smug squint across the smooth faceplate -->
    <path d="M96,104 Q108,108 118,103" fill="none" stroke="#99F7FF" stroke-width="2" stroke-linecap="round"/>
    <!-- left graceful arm cradling floating spirit stone orb -->
    <path d="M62,144 Q46,158 46,174" fill="none" stroke="#F5EFE0" stroke-width="8" stroke-linecap="round"/>
    <path d="M62,144 Q46,158 46,174" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="44" cy="176" r="5" fill="#E3B448" stroke="${INK}" stroke-width="2"/>
    ${spiritStone(32, 166, 4.8, 7.6, "#70FFBB", -12)}
    <!-- right arm wielding massive glowing cyan heavy wraithcannon -->
    <path d="M150,144 Q162,158 166,172" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
    <g transform="translate(178 168) rotate(-4)">
      <circle cx="38" cy="0" r="16" fill="#38E4FF" opacity="0.34"/>
      <!-- sleek curved ivory cannon shroud -->
      <path d="M-24,-10 Q4,-18 32,-12 L42,-8 L30,-4 H-18 V4 H30 L42,8 L32,12 Q4,18 -24,10 Z"
        fill="#F5EFE0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- glowing cyan core conduit -->
      <rect x="-10" y="-4.5" width="44" height="9" rx="3" fill="#38E4FF" stroke="${INK}" stroke-width="1.8"/>
      <line x1="-4" y1="0" x2="28" y2="0" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      <!-- gold stabilizer ring -->
      <rect x="10" y="-12" width="6" height="24" rx="2" fill="#E3B448" stroke="${INK}" stroke-width="1.8"/>
      <!-- crackling cyan muzzle sparks -->
      <path d="M44,-6 L52,-12 M46,0 L54,0 M44,6 L52,12" stroke="#38E4FF" stroke-width="2.6" stroke-linecap="round"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(112, 234, 96, 9.5)}
    <!-- dizzy orbit below bubble zone -->
    ${dizzyOrbit(108, 80, 38, 9)}
    <!-- loose rolled dimmed spirit stone left -->
    ${spiritStone(32, 224, 4.2, 6.6, "#608694", 76)}
    <!-- toppled lanky mecha legs splayed awkwardly like a baby giraffe! -->
    <g>
      <!-- left long lanky leg kicked straight out-left -->
      <path d="M96,192 L58,196 L32,214 L42,226 L66,210 L98,208 Z"
        fill="#F5EFE0" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <rect x="26" y="206" width="12" height="20" rx="3" fill="#223B5E" stroke="${INK}" stroke-width="2.6" transform="rotate(-24 32 216)"/>
      ${spiritStone(64, 203, 3.4, 4.8, "#608694", 0)}
      <!-- right long lanky leg bent awkwardly sideways -->
      <path d="M122,192 L158,200 L184,224 L170,232 L148,214 L118,208 Z"
        fill="#F5EFE0" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <rect x="172" y="214" width="18" height="12" rx="3" fill="#223B5E" stroke="${INK}" stroke-width="2.6" transform="rotate(14 181 220)"/>
      ${spiritStone(152, 208, 3.4, 4.8, "#608694", 0)}
    </g>
    <!-- slumped torso and crooked drooping wing-fins -->
    <path d="M88,158 L40,144 L54,174 L84,174 Z" fill="#E3DAC6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M132,162 L176,148 L162,178 L136,174 Z" fill="#E3DAC6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M82,158 Q112,146 142,158 L132,196 H92 Z"
      fill="#F5EFE0" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M92,164 Q112,156 132,164 L124,184 H100 Z" fill="#223B5E" stroke="${INK}" stroke-width="2.2"/>
    ${spiritStone(112, 174, 4.6, 6.8, "#608694", 0)}
    <!-- leaking cute wispy ghost swirl escaping right out of the cracked head! -->
    <path d="M86,120 Q60,126 48,108 Q36,92 54,84 Q66,80 68,94 Q68,108 82,110 Z"
      fill="#A8FFF4" stroke="#188A8A" stroke-width="2.4" stroke-linejoin="round" opacity="0.92"/>
    <circle cx="52" cy="94" r="2" fill="${INK}"/>
    <circle cx="60" cy="92" r="2" fill="${INK}"/>
    <ellipse cx="57" cy="99" rx="2.6" ry="3.2" fill="#188A8A"/>
    <!-- cracked teardrop fin head tilted sideways -->
    <g transform="translate(114 132) rotate(22)">
      <path d="M-16,16 Q-24,-8 -16,-32 Q-2,-46 14,-34 Q26,-16 18,14 Q2,24 -16,16 Z"
        fill="#FFFBF2" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M-12,10 Q-16,-10 -10,-26 Q2,-24 10,-10 Q14,4 10,12 Z"
        fill="#223B5E" stroke="${INK}" stroke-width="2"/>
      <!-- jagged crack line across teardrop faceplate -->
      <path d="M-2,-34 L-6,-18 L4,-8 L-4,6 L2,16 M-6,-18 L-16,-14"
        fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- chunky bandaid slapped across the crack -->
      ${bandaid(6, -24, 18)}
      <!-- dim faint X-eyes on faceplate -->
      ${xEye(-4, -2, 3.6, "#99F7FF")}
      ${xEye(8, 0, 3.6, "#99F7FF")}
    </g>
    <!-- dropped heavy wraithcannon sputtering sad puffs on right -->
    <g transform="translate(192 214) rotate(12)">
      <path d="M-20,-8 Q2,-14 26,-9 L32,-6 L24,-3 H-14 V3 H24 L32,6 L26,9 Q2,14 -20,8 Z"
        fill="#E3DAC6" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="-8" y="-3.5" width="32" height="7" rx="2" fill="#608694" stroke="${INK}" stroke-width="1.6"/>
    </g>
    <circle cx="222" cy="206" r="5" fill="#E6EAEE" stroke="#8C949C" stroke-width="1.6"/>
    <circle cx="228" cy="196" r="3.6" fill="#EEF2F5" stroke="#8C949C" stroke-width="1.4"/>
    ${sweatDrop(148, 134, 0.82)}
  `,
};

// Tiny stick-figure dot person for skyscraper Phantom Titan scale gag.
function tinyStick(x, y, panic = false) {
  const arms = panic
    ? `<path d="M${x - 4},${y - 8} L${x},${y - 5} L${x + 4},${y - 8}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`
    : `<path d="M${x - 3},${y - 3} L${x},${y - 6} L${x + 3},${y - 3}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
  return `
    <circle cx="${x}" cy="${y - 9.5}" r="2.2" fill="${INK}"/>
    <line x1="${x}" y1="${y - 7.5}" x2="${x}" y2="${y - 3}" stroke="${INK}" stroke-width="1.6"/>
    <path d="M${x - 2.5},${y} L${x},${y - 3} L${x + 2.5},${y}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    ${arms}
  `;
}

const phantom_titan = {
  idleBubble: "SO GRACEFUL",
  koBubble: "CRACKED CHINA",
  victoryBubble: "STAR ERASED!",
  idleDraw: () => `
    ${groundShadow(110, 234, 88, 8)}
    <!-- mid-thigh wispy clouds emphasizing ridiculous skyscraper height -->
    <ellipse cx="64" cy="176" rx="22" ry="6" fill="#FFFFFF" stroke="#B5C4D6" stroke-width="1.4" opacity="0.85"/>
    <ellipse cx="158" cy="182" rx="24" ry="6" fill="#FFFFFF" stroke="#B5C4D6" stroke-width="1.4" opacity="0.85"/>
    <!-- massive glowing twin porcelain-and-sapphire wing-fins (kept below y: 60) -->
    <path d="M90,118 L24,66 L44,126 L78,142 Z" fill="#FAFBFD" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M40,84 L78,122 M52,108 L78,132" stroke="#2E6FD8" stroke-width="4" stroke-linecap="round"/>
    <path d="M44,88 L64,108" stroke="#4BE3FF" stroke-width="2" stroke-linecap="round"/>
    <path d="M126,118 L186,74 L168,128 L138,142 Z" fill="#FAFBFD" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M172,88 L138,122 M162,110 L138,132" stroke="#2E6FD8" stroke-width="4" stroke-linecap="round"/>
    <path d="M168,92 L150,110" stroke="#4BE3FF" stroke-width="2" stroke-linecap="round"/>
    <!-- graceful skyscraper legs -->
    <path d="M92,154 L84,200 L78,230 H96 L100,198 L106,154 Z"
      fill="#FAFBFD" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M110,154 L116,198 L120,230 H138 L132,200 L124,154 Z"
      fill="#FAFBFD" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M84,202 H96 L94,224 H80 Z" fill="#1B4D9B" stroke="${INK}" stroke-width="2"/>
    <path d="M120,202 H132 L136,224 H122 Z" fill="#1B4D9B" stroke="${INK}" stroke-width="2"/>
    <!-- long sweeping porcelain tabard with sapphire diamond runes -->
    <path d="M98,150 H118 L114,204 L108,214 L102,204 Z" fill="#1B4D9B" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <polygon points="108,166 113,176 108,186 103,176" fill="#E3B448" stroke="${INK}" stroke-width="1.5"/>
    <!-- colossal graceful porcelain and sapphire torso -->
    <path d="M74,118 Q108,104 142,118 L126,156 H90 Z"
      fill="#FAFBFD" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M86,124 Q108,116 130,124 L120,148 H96 Z" fill="#1B4D9B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    ${spiritStone(108, 134, 4.8, 7.2, "#4BE3FF", 0)}
    <!-- sleek porcelain rounded pauldrons -->
    <ellipse cx="72" cy="126" rx="14" ry="17" transform="rotate(16 72 126)" fill="#FAFBFD" stroke="${INK}" stroke-width="3"/>
    <path d="M62,120 Q72,112 82,120" fill="none" stroke="#1B4D9B" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="144" cy="126" rx="14" ry="17" transform="rotate(-16 144 126)" fill="#FAFBFD" stroke="${INK}" stroke-width="3"/>
    <path d="M134,120 Q144,112 154,120" fill="none" stroke="#1B4D9B" stroke-width="4" stroke-linecap="round"/>
    <!-- tall elegant pointed porcelain titan helm (tip at y: 62, clear of bubble) -->
    <path d="M96,112 Q88,90 100,66 Q108,58 116,66 Q128,90 120,112 Z"
      fill="#FFFFFF" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M97,98 Q108,92 119,98 L116,108 Q108,112 100,108 Z" fill="#1B4D9B" stroke="${INK}" stroke-width="2"/>
    <line x1="100" y1="101" x2="116" y2="101" stroke="#4BE3FF" stroke-width="2.4" stroke-linecap="round"/>
    <polygon points="108,70 112,84 108,88 104,84" fill="#E3B448" stroke="${INK}" stroke-width="1.6"/>
    <!-- colossal curved wraithglaive sweeping along left side -->
    <g transform="translate(46 154) rotate(-8)">
      <path d="M-2,-72 Q-28,-38 -14,2" fill="#4BE3FF" opacity="0.28"/>
      <line x1="4" y1="74" x2="4" y2="-40" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
      <line x1="4" y1="74" x2="4" y2="-40" stroke="#E3B448" stroke-width="3" stroke-linecap="round"/>
      <path d="M4,-14 Q-26,-32 -12,-76 Q2,-48 6,-18 Z"
        fill="#4BE3FF" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M-4,-28 Q-14,-46 -8,-64" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
    </g>
    <!-- colossal twin-pronged sapphire pulsar lance on right -->
    <g transform="translate(174 162) rotate(-2)">
      <circle cx="42" cy="0" r="14" fill="#FF66B8" opacity="0.34"/>
      <path d="M-24,-9 H26 L44,-14 L32,-4 H-24 Z" fill="#FAFBFD" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M-24,9 H26 L44,14 L32,4 H-24 Z" fill="#FAFBFD" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="-14" y="-4" width="44" height="8" rx="3" fill="#1B4D9B" stroke="${INK}" stroke-width="1.8"/>
      <line x1="-6" y1="0" x2="30" y2="0" stroke="#4BE3FF" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="42" cy="0" r="5" fill="#FFFFFF" stroke="#FF66B8" stroke-width="2"/>
    </g>
    <!-- tiny stick-figure dots dwarfing at the bottom! -->
    ${tinyStick(54, 232)}
    ${tinyStick(68, 234)}
    ${tinyStick(154, 232)}
    ${tinyStick(168, 234)}
    ${tinyStick(182, 233)}
    ${star(194, 114, 5.5, "#FFE066")}
  `,
  koDraw: () => `
    ${groundShadow(112, 234, 102, 9)}
    <!-- dizzy orbit below bubble zone -->
    ${dizzyOrbit(104, 82, 38, 9)}
    <!-- crooked floating detached wing-fin hovering up-left -->
    <g transform="translate(46 116) rotate(-36)">
      <path d="M-6,-22 L-24,18 L4,32 L14,14 Z" fill="#FAFBFD" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-12,8 L8,18" stroke="#2E6FD8" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M-4,-12 L8,-4" stroke="#4BE3FF" stroke-width="2" stroke-linecap="round"/>
    </g>
    <!-- wiggly broken tether spark connecting floating wing-fin -->
    <path d="M64,132 Q74,126 78,136 Q84,142 90,136" fill="none" stroke="#4BE3FF" stroke-width="2.2" stroke-linecap="round"/>
    <!-- slumped tipped-over colossal porcelain titan -->
    <g transform="translate(110 174) rotate(12)">
      <!-- cracked right wing-fin slumped down -->
      <path d="M18,-28 L66,-50 L54,-6 L22,2 Z" fill="#E6ECF2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M52,-36 L26,-10" stroke="#2E6FD8" stroke-width="3.4" stroke-linecap="round"/>
      <!-- bent crumpled skyscraper legs -->
      <path d="M-18,16 L-44,32 L-30,52 L-4,36 Z" fill="#FAFBFD" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M14,16 L46,34 L34,54 L4,36 Z" fill="#FAFBFD" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- porcelain chassis with spiderweb china cracks -->
      <path d="M-32,-26 Q0,-40 32,-26 L20,18 H-20 Z"
        fill="#FAFBFD" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M-20,-20 Q0,-28 20,-20 L12,10 H-12 Z" fill="#1B4D9B" stroke="${INK}" stroke-width="2.2"/>
      ${spiritStone(0, -6, 4.4, 6.6, "#608694", 0)}
      <path d="M-20,-12 L-8,-2 L-16,12 M18,-18 L8,-8" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <!-- cracked porcelain titan helm with bandaid and dizzy spiral eyes -->
      <g transform="translate(-4 -44) rotate(-14)">
        <path d="M-16,16 Q-24,-10 -8,-34 Q0,-42 8,-34 Q24,-10 16,16 Z"
          fill="#FFFFFF" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
        <!-- shattered porcelain crack lines across helm -->
        <path d="M-2,-34 L-8,-16 L4,-6 L-4,12 M-8,-16 L-18,-10 M4,-6 L16,-14"
          fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        ${bandaid(8, -24, 22)}
        <!-- sapphire visor with spiral eyes -->
        <path d="M-16,-2 Q0,-8 16,-2 L14,12 Q0,16 -14,12 Z" fill="#1B4D9B" stroke="${INK}" stroke-width="2"/>
        ${spiralEye(-6, 5, 4.4, "#99F7FF")}
        ${spiralEye(7, 5, 4.4, "#99F7FF")}
      </g>
    </g>
    <!-- tipped-over curved wraithglaive lying flat on foreground floor -->
    <g transform="translate(88 220) rotate(82)">
      <line x1="0" y1="64" x2="0" y2="-36" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <line x1="0" y1="64" x2="0" y2="-36" stroke="#C9A248" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M0,-12 Q-24,-26 -10,-62 Q2,-40 4,-16 Z"
        fill="#A5B4C2" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    </g>
    <!-- dropped smoking pulsar lance right -->
    <g transform="translate(194 212) rotate(14)">
      <path d="M-20,-7 H20 L30,-10 L22,-3 H-20 Z" fill="#E6ECF2" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M-20,7 H20 L30,10 L22,3 H-20 Z" fill="#E6ECF2" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <rect x="-10" y="-3" width="32" height="6" rx="2" fill="#4E658C" stroke="${INK}" stroke-width="1.6"/>
    </g>
    <circle cx="222" cy="202" r="4.5" fill="#E6EAEE" stroke="#8C949C" stroke-width="1.5"/>
    <!-- fallen chipped porcelain shard -->
    <polygon points="140,224 152,218 156,230 144,232" fill="#FFFFFF" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <!-- tiny panicked stick dots scrambling away -->
    ${tinyStick(28, 232, true)}
    ${tinyStick(168, 233, true)}
    ${sweatDrop(144, 128, 0.85)}
  `,
};

export const ELDAR_NEW_DOODLES = {
  harlequin,
  incubi,
  lelith,
  wraithknight,
  phantom_titan,
};
