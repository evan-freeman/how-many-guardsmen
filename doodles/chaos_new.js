// New Chaos faction Flork napkin doodles: Abaddon, Rubric Marine, Magnus the Red, Chaos Reaver Titan.
// Zero external assets, zero <text> elements inside idleDraw/koDraw, clear top-right bubble zone (x:92..232, y:10..56).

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

function looseBolt(x, y, rot = 0) {
  return `
    <g transform="translate(${x} ${y}) rotate(${rot})">
      <polygon points="-5,-3 0,-6 5,-3 5,3 0,6 -5,3" fill="#9AA3AD" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="2" fill="#4E5660" stroke="${INK}" stroke-width="1.1"/>
    </g>
  `;
}

function coilSpring(x, y, dir = 1) {
  const s = dir;
  return `
    <path d="M${x},${y} C${x + 6 * s},${y - 8} ${x + 12 * s},${y + 8} ${x + 16 * s},${y - 6} C${x + 20 * s},${y - 10} ${x + 22 * s},${y + 8} ${x + 26 * s},${y}"
      fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  `;
}

function doodleSkull(cx, cy, s = 1, rot = 0) {
  return `
    <g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})">
      <path d="M-7,1 Q-8,-8 0,-8 Q8,-8 7,1 L5,6 H-5 Z" fill="#EDE4CE" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="-2.8" cy="-1.2" r="1.6" fill="${INK}"/>
      <circle cx="2.8" cy="-1.2" r="1.6" fill="${INK}"/>
      <line x1="-2" y1="3.5" x2="-2" y2="5.8" stroke="${INK}" stroke-width="1.3"/>
      <line x1="2" y1="3.5" x2="2" y2="5.8" stroke="${INK}" stroke-width="1.3"/>
    </g>
  `;
}

function sparkleDot(cx, cy, r = 2.6, fill = "#67E8F9") {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="1.1"/>`;
}

function smokePuff(cx, cy, s = 1, fill = "#B8B4AC") {
  return `
    <g transform="translate(${cx} ${cy}) scale(${s})">
      <path d="M-14,6 Q-18,-4 -8,-8 Q-4,-16 8,-12 Q18,-14 18,-2 Q24,4 16,10 Q6,15 -6,12 Q-12,12 -14,6 Z"
        fill="${fill}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-6,-4 Q0,-10 8,-6" fill="none" stroke="#E2DFD8" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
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

function daemonSword(x, y, rot = 0, ko = false) {
  return `
    <g transform="translate(${x} ${y}) rotate(${rot})">
      <!-- warped daemon blade -->
      <path d="M-7,-8 L-10,-46 L-3,-64 L-9,-86 L3,-102 L12,-84 L6,-62 L13,-42 L8,-8 Z"
        fill="#7A1C46" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-3,-16 L-5,-44 L1,-62 L-3,-82 L3,-94 L7,-80 L2,-60 L7,-42 L3,-16 Z"
        fill="#E0528A" opacity="0.85"/>
      <!-- wailing spirit shapes (zero text) -->
      <ellipse cx="-1" cy="-36" rx="2.6" ry="4" fill="#FFD1E6" opacity="0.7"/>
      <ellipse cx="3" cy="-58" rx="2.2" ry="3.8" fill="#FFD1E6" opacity="0.7"/>
      <circle cx="-1" cy="-76" r="2.2" fill="#FFF0F6" opacity="0.8"/>
      <!-- screaming brass daemon crossguard -->
      <path d="M-20,-6 Q-14,-18 -4,-10 L4,-10 Q14,-18 20,-6 L14,4 L-14,4 Z"
        fill="#DCA73E" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cx="-6" cy="-5" r="2.2" fill="${ko ? "#4E4638" : "#FFE066"}" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="6" cy="-5" r="2.2" fill="${ko ? "#4E4638" : "#FFE066"}" stroke="${INK}" stroke-width="1.2"/>
      ${
        ko
          ? `<line x1="-8" y1="-7" x2="-4" y2="-3" stroke="${INK}" stroke-width="1.5"/>
           <line x1="-4" y1="-7" x2="-8" y2="-3" stroke="${INK}" stroke-width="1.5"/>
           <line x1="4" y1="-7" x2="8" y2="-3" stroke="${INK}" stroke-width="1.5"/>
           <line x1="8" y1="-7" x2="4" y2="-3" stroke="${INK}" stroke-width="1.5"/>
           <path d="M-4,1 Q0,-2 4,1" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`
          : `<ellipse cx="0" cy="0.5" rx="4.5" ry="2.8" fill="#4D0F0C" stroke="${INK}" stroke-width="1.2"/>`
      }
      <!-- grip & pommel -->
      <rect x="-4" y="4" width="8" height="16" rx="2" fill="#4D1A18" stroke="${INK}" stroke-width="2"/>
      <circle cx="0" cy="23" r="4.8" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>
    </g>
  `;
}

const abaddon = {
  idleBubble: "13TH TIME!",
  koBubble: "ARMS FELL OFF",
  victoryBubble: "CADIA WHO?",
  idleDraw: () => `
    ${groundShadow(112, 234, 80, 9)}
    <!-- dramatic crimson Warmaster cloak -->
    <path d="M58,136 Q26,184 20,228 Q62,220 96,226 L128,226 Q162,220 198,228 Q190,180 162,134 Z"
      fill="#8E1E1A" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M40,222 Q54,178 72,148 L80,220 Z" fill="#B52C26" opacity="0.6"/>
    <path d="M180,222 Q166,178 148,148 L142,220 Z" fill="#631310" opacity="0.55"/>

    <!-- trophy rack spikes & skulls kept well clear of top-right bubble -->
    <line x1="68" y1="114" x2="54" y2="76" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
    <line x1="80" y1="108" x2="72" y2="72" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    ${doodleSkull(53, 74, 0.92, -14)}
    ${doodleSkull(72, 72, 0.85, 8)}
    <line x1="146" y1="110" x2="154" y2="78" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    <line x1="158" y1="114" x2="170" y2="82" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
    ${doodleSkull(155, 76, 0.88, 12)}

    <!-- absurdly towering black topknot arching LEFT (clear of bubble x:92..232 & victory crown) -->
    <path d="M104,88 Q96,64 68,58 Q30,52 14,96 Q24,84 36,78 Q28,98 28,118 Q44,88 64,74 Q82,72 114,88 Z"
      fill="#26242B" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M98,80 Q76,62 42,66 Q30,70 22,82" fill="none" stroke="#5A5666" stroke-width="2.6" stroke-linecap="round"/>

    <!-- chunky Terminator boots -->
    <path d="M72,196 H104 V226 Q104,235 90,235 H68 Q62,235 66,225 Z" fill="#343238" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="74" y="202" width="28" height="7" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>
    <path d="M120,196 H152 L156,225 Q158,235 150,235 H132 Q120,235 120,226 Z" fill="#343238" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="122" y="202" width="28" height="7" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>

    <!-- massive black-and-gold Terminator torso -->
    <path d="M64,122 Q112,106 160,122 L162,198 Q112,214 62,198 Z" fill="#343238" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M74,128 Q94,120 112,120 L110,198 Q88,198 72,192 Z" fill="#4B4854" opacity="0.5"/>
    <!-- brass shoulder trim & chest harness -->
    <path d="M68,142 L156,142 L154,196 L70,196 Z" fill="none" stroke="#DCA73E" stroke-width="3" stroke-linejoin="round"/>
    <path d="M70,152 L154,186 M154,152 L70,186" stroke="#9F711E" stroke-width="4.5" opacity="0.75"/>
    ${chaosStar8(112, 168, 12, "#E8B73D")}

    <!-- giant Terminator gorget/collar -->
    <path d="M74,132 Q72,88 112,84 Q152,88 150,132 L134,136 Q112,124 90,136 Z"
      fill="#343238" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M80,128 Q80,94 112,90 Q144,94 144,128" fill="none" stroke="#DCA73E" stroke-width="2.8" stroke-linecap="round"/>

    <!-- grumpy Warmaster Flork head -->
    <ellipse cx="112" cy="114" rx="23" ry="22" fill="#EDE2D3" stroke="${INK}" stroke-width="3.2"/>
    <path d="M90,104 L108,112 M134,104 L116,112" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    <circle cx="101" cy="114" r="3.4" fill="#C8322B" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="123" cy="114" r="3.4" fill="#C8322B" stroke="${INK}" stroke-width="1.3"/>
    <path d="M98,125 Q112,120 126,125 L123,132 Q112,135 101,132 Z" fill="#4D0F0C" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
    <line x1="104" y1="125" x2="104" y2="130" stroke="${PAPER}" stroke-width="2.5"/>
    <line x1="112" y1="124" x2="112" y2="130" stroke="${PAPER}" stroke-width="2.5"/>
    <line x1="120" y1="125" x2="120" y2="130" stroke="${PAPER}" stroke-width="2.5"/>
    <!-- brass hair-tie band at crown -->
    <rect x="102" y="84" width="20" height="9" rx="3" fill="#DCA73E" stroke="${INK}" stroke-width="2.2"/>
    <line x1="102" y1="88.5" x2="122" y2="88.5" stroke="#9F711E" stroke-width="1.6"/>

    <!-- oversized black-and-gold pauldrons -->
    <path d="M36,144 Q40,104 78,108 Q90,136 74,162 Q44,162 36,144 Z" fill="#343238" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M40,144 Q44,112 76,114" fill="none" stroke="#DCA73E" stroke-width="4" stroke-linecap="round"/>
    <path d="M188,144 Q184,104 146,108 Q134,136 150,162 Q180,162 188,144 Z" fill="#343238" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M184,144 Q180,112 148,114" fill="none" stroke="#DCA73E" stroke-width="4" stroke-linecap="round"/>

    <!-- LEFT ARM: Talon of Horus with twin bolters & glowing crimson claws -->
    <path d="M44,154 L28,178 L54,186 L68,162 Z" fill="#343238" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- twin storm-bolter barrels -->
    <rect x="12" y="156" width="18" height="8" rx="2" transform="rotate(-18 21 160)" fill="#6C737F" stroke="${INK}" stroke-width="2"/>
    <line x1="12" y1="162" x2="29" y2="156" stroke="${INK}" stroke-width="1.6"/>
    <!-- claw gauntlet -->
    <path d="M22,172 L52,178 L46,202 L18,194 Z" fill="#DCA73E" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- glowing crimson lightning claws -->
    <path d="M22,188 L6,208 L18,194" fill="#FF3B30" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
    <path d="M29,194 L16,216 L28,198" fill="#FF3B30" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
    <path d="M37,197 L28,220 L38,200" fill="#FF3B30" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
    <path d="M45,198 L41,218 L48,199" fill="#FF3B30" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
    <!-- crackling red lightning arcs -->
    <path d="M8,202 L15,198 L14,208 L22,206" fill="none" stroke="#FFE5E0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M18,214 L26,208 L28,216 L36,210" fill="none" stroke="#FF6B63" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>

    <!-- RIGHT ARM: gauntlet gripping Drach'nyen -->
    <path d="M174,154 L190,174 L166,184 L154,162 Z" fill="#343238" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    ${daemonSword(190, 166, 20, false)}
    <circle cx="182" cy="176" r="11" fill="#DCA73E" stroke="${INK}" stroke-width="2.6"/>
    <line x1="175" y1="174" x2="188" y2="178" stroke="${INK}" stroke-width="2"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 98, 8)}
    ${dizzyOrbit(111, 74, 34, 8)}

    <!-- slumped crimson cape behind armless Warmaster -->
    <path d="M68,142 Q40,188 38,224 Q74,218 100,224 L124,224 Q152,218 184,224 Q182,186 154,142 Z"
      fill="#8E1E1A" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>

    <!-- crooked trophy rack spikes -->
    <line x1="74" y1="118" x2="54" y2="90" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    ${doodleSkull(52, 88, 0.85, -36)}
    <line x1="148" y1="118" x2="168" y2="92" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    ${doodleSkull(169, 91, 0.82, 34)}

    <!-- sadly flopped limp topknot -->
    <path d="M104,92 Q78,86 58,108 Q46,120 42,140 Q56,126 68,118 Q84,104 114,92 Z"
      fill="#26242B" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>

    <!-- boots planted helplessly -->
    <path d="M76,198 H106 V226 Q106,234 92,234 H72 Q66,234 70,224 Z" fill="#343238" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="78" y="204" width="26" height="6" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="1.9"/>
    <path d="M118,198 H148 L152,224 Q154,234 146,234 H130 Q118,234 118,226 Z" fill="#343238" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="120" y="204" width="26" height="6" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="1.9"/>

    <!-- boingy springs & dangling wires popping out of empty shoulder sockets -->
    ${coilSpring(68, 148, -1)}
    ${coilSpring(156, 148, 1)}
    <path d="M70,156 Q56,164 52,174" fill="none" stroke="#C8322B" stroke-width="2" stroke-linecap="round"/>
    <path d="M154,156 Q168,166 172,176" fill="none" stroke="#E8B73D" stroke-width="2" stroke-linecap="round"/>

    <!-- armless Terminator torso -->
    <path d="M70,126 Q112,110 154,126 L156,198 Q112,212 68,198 Z" fill="#343238" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M74,144 L150,144 L148,196 L76,196 Z" fill="none" stroke="#DCA73E" stroke-width="2.8" stroke-linejoin="round"/>
    ${chaosStar8(112, 170, 11, "#E8B73D")}

    <!-- hollow dark empty arm sockets! -->
    <ellipse cx="70" cy="148" rx="9" ry="13" fill="#18161B" stroke="#DCA73E" stroke-width="2.8"/>
    <ellipse cx="70" cy="148" rx="4" ry="6" fill="#4B4854" stroke="${INK}" stroke-width="1.4"/>
    <ellipse cx="154" cy="148" rx="9" ry="13" fill="#18161B" stroke="#DCA73E" stroke-width="2.8"/>
    <ellipse cx="154" cy="148" rx="4" ry="6" fill="#4B4854" stroke="${INK}" stroke-width="1.4"/>

    <!-- collar & bewildered spiral-eyed Warmaster head -->
    <path d="M78,132 Q76,92 112,88 Q148,92 146,132 Z" fill="#343238" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <ellipse cx="112" cy="116" rx="23" ry="22" fill="#EDE2D3" stroke="${INK}" stroke-width="3.2"/>
    <path d="M90,104 Q98,98 106,104 M118,104 Q126,98 134,104" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    ${spiralEye(100, 115, 6.2, INK)}
    ${spiralEye(124, 115, 6.2, INK)}
    <ellipse cx="112" cy="130" rx="6" ry="5.2" fill="#4D0F0C" stroke="${INK}" stroke-width="2.1"/>
    ${sweatDrop(142, 106, 0.85)}
    ${bandaid(122, 98, 22)}
    <rect x="102" y="88" width="20" height="8" rx="3" transform="rotate(-12 112 92)" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>

    <!-- classic meme: detached LEFT ARM (Talon of Horus) lying cleanly on ground -->
    <g transform="translate(34 210) rotate(-18)">
      <path d="M18,-10 Q30,-2 26,12 L10,16 L8,-10 Z" fill="#343238" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <ellipse cx="24" cy="2" rx="5" ry="7" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>
      <path d="M10,-10 L-12,-6 L-14,14 L10,14 Z" fill="#DCA73E" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- limp fading claws pointing weakly up-left -->
      <path d="M-12,-4 L-26,-16 L-14,0" fill="#E88D88" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-14,3 L-28,-4 L-14,7" fill="#E88D88" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-14,10 L-26,10 L-12,14" fill="#E88D88" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    </g>

    <!-- classic meme: detached RIGHT ARM still gripping Drach'nyen flat on ground -->
    <g transform="translate(182 212) rotate(8)">
      <path d="M-20,-8 L4,-12 L6,12 L-18,12 Z" fill="#343238" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <ellipse cx="-20" cy="2" rx="5" ry="7" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>
      <g transform="translate(4 0) scale(0.62)">
        ${daemonSword(0, 0, 38, true)}
      </g>
      <circle cx="4" cy="2" r="9.5" fill="#DCA73E" stroke="${INK}" stroke-width="2.4"/>
    </g>

    <!-- tiny comic dust puffs & popped-off nuts/bolts -->
    <circle cx="52" cy="182" r="5" fill="#EFEBE0" stroke="#A69D8D" stroke-width="1.5"/>
    <circle cx="174" cy="184" r="4.8" fill="#EFEBE0" stroke="#A69D8D" stroke-width="1.5"/>
    ${looseBolt(62, 224, 18)}
    ${looseBolt(160, 226, -24)}
    ${looseBolt(112, 228, 8)}
  `,
};

const rubric = {
  idleBubble: "ALL IS DUST",
  koBubble: "GOT VACUUMED",
  victoryBubble: "DUSTED!",
  idleDraw: () => `
    ${groundShadow(108, 234, 66, 8)}
    <!-- gentle floating mystical dust sparkles -->
    ${star(26, 128, 5.2, "#67E8F9")}
    ${star(40, 178, 4.4, "#C084FC")}
    ${sparkleDot(32, 154, 2.4, "#E8C97E")}
    ${sparkleDot(18, 198, 2.2, "#67E8F9")}
    ${sparkleDot(182, 92, 2.3, "#E8C97E")}

    <!-- ornate cobalt & gold Egyptian-striped headdress (nemes crest) -->
    <path d="M74,114 L56,76 Q108,60 160,76 L142,114 Z" fill="#2758A8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- vector Egyptian gold stripe bands (zero text) -->
    <path d="M62,84 Q108,69 154,84" fill="none" stroke="#ECC046" stroke-width="5.2" stroke-linecap="butt"/>
    <path d="M66,94 Q108,80 150,94" fill="none" stroke="#ECC046" stroke-width="4.8" stroke-linecap="butt"/>
    <path d="M71,104 Q108,92 145,104" fill="none" stroke="#ECC046" stroke-width="4.4" stroke-linecap="butt"/>
    <!-- side headdress flaps draping beside jaw -->
    <path d="M76,108 L64,110 L50,152 L72,148 Z" fill="#2758A8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <line x1="60" y1="122" x2="74" y2="120" stroke="#ECC046" stroke-width="4.2"/>
    <line x1="56" y1="134" x2="72" y2="132" stroke="#ECC046" stroke-width="4.2"/>
    <line x1="53" y1="145" x2="71" y2="142" stroke="#ECC046" stroke-width="3.6"/>
    <path d="M140,108 L152,110 L166,152 L144,148 Z" fill="#2758A8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <line x1="142" y1="120" x2="156" y2="122" stroke="#ECC046" stroke-width="4.2"/>
    <line x1="144" y1="132" x2="160" y2="134" stroke="#ECC046" stroke-width="4.2"/>
    <line x1="145" y1="142" x2="163" y2="145" stroke="#ECC046" stroke-width="3.6"/>
    <!-- crest rim outline back on top -->
    <path d="M74,114 L56,76 Q108,60 160,76 L142,114 Z" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- vertical golden Egyptian cobra/uraeus crest -->
    <path d="M104,96 L108,68 L112,96 Z" fill="#ECC046" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>

    <!-- chunky cobalt armored boots & greaves -->
    <path d="M74,198 H102 V226 Q102,234 88,234 H70 Q64,234 68,225 Z" fill="#2758A8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="75" y="204" width="26" height="6" rx="2" fill="#ECC046" stroke="${INK}" stroke-width="1.9"/>
    <path d="M114,198 H142 L146,225 Q148,234 140,234 H126 Q114,234 114,226 Z" fill="#2758A8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="115" y="204" width="26" height="6" rx="2" fill="#ECC046" stroke="${INK}" stroke-width="1.9"/>

    <!-- cobalt torso armor + gold Egyptian trim + cream tabard -->
    <path d="M68,136 Q108,124 148,136 L146,202 Q108,214 70,202 Z" fill="#2758A8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M74,142 Q108,154 142,142" fill="none" stroke="#ECC046" stroke-width="5.5"/>
    <path d="M76,149 Q108,162 140,149" fill="none" stroke="#1B3F7A" stroke-width="2.4"/>
    <!-- cream tabard with gold band -->
    <path d="M96,178 H120 L122,222 L108,214 L94,222 Z" fill="#F2EAD2" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <line x1="96" y1="204" x2="120" y2="204" stroke="#ECC046" stroke-width="4"/>
    <circle cx="108" cy="192" r="4" fill="#2758A8" stroke="#ECC046" stroke-width="1.6"/>

    <!-- ornate pauldrons -->
    <path d="M46,158 Q48,128 76,132 Q84,154 74,174 Q50,174 46,158 Z" fill="#2758A8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M48,158 Q50,134 75,137" fill="none" stroke="#ECC046" stroke-width="3.8" stroke-linecap="round"/>
    <circle cx="62" cy="154" r="5" fill="#ECC046" stroke="${INK}" stroke-width="1.5"/>
    <path d="M170,158 Q168,128 140,132 Q132,154 142,174 Q166,174 170,158 Z" fill="#2758A8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M168,158 Q166,134 141,137" fill="none" stroke="#ECC046" stroke-width="3.8" stroke-linecap="round"/>
    <circle cx="154" cy="154" r="5" fill="#ECC046" stroke="${INK}" stroke-width="1.5"/>

    <!-- Rubric Flork helmet -->
    <path d="M84,126 Q82,92 108,88 Q134,92 132,126 Q130,144 108,146 Q86,144 84,126 Z" fill="#2758A8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M86,110 Q108,104 130,110" fill="none" stroke="#ECC046" stroke-width="3.4"/>
    <!-- glowing cyan lenses -->
    <path d="M90,118 L104,121 L94,126 Z" fill="#4DF0FF" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M126,118 L112,121 L122,126 Z" fill="#4DF0FF" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <!-- gold Egyptian vox grille snout -->
    <path d="M98,130 H118 L116,144 Q108,147 100,144 Z" fill="#ECC046" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <line x1="104" y1="133" x2="104" y2="142" stroke="${INK}" stroke-width="1.8"/>
    <line x1="108" y1="133" x2="108" y2="143" stroke="${INK}" stroke-width="1.8"/>
    <line x1="112" y1="133" x2="112" y2="142" stroke="${INK}" stroke-width="1.8"/>

    <!-- swirling cyan-magenta warp flame blasting from warpflamer (below y=56!) -->
    <path d="M188,158 Q210,146 218,124 Q226,104 206,96 Q220,112 204,126 Q200,108 188,104 Q198,122 186,138 Q198,146 184,156 Z"
      fill="#C084FC" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M186,158 Q206,144 208,122 Q196,130 192,144 Z" fill="#4DF0FF" opacity="0.9"/>
    <circle cx="204" cy="138" r="4" fill="#FFFFFF" opacity="0.9"/>
    ${star(224, 98, 4.8, "#67E8F9")}
    ${star(188, 114, 3.8, "#E879F9")}

    <!-- ornate Warpflamer across front -->
    <g transform="translate(138 174) rotate(-14)">
      <!-- fuel tank with glowing warp window -->
      <rect x="-8" y="8" width="24" height="12" rx="5" fill="#B88A1E" stroke="${INK}" stroke-width="2.2"/>
      <rect x="-2" y="11" width="12" height="6" rx="2" fill="#C084FC" stroke="${INK}" stroke-width="1.3"/>
      <!-- main gun casing -->
      <rect x="-24" y="-8" width="60" height="17" rx="3" fill="#2758A8" stroke="${INK}" stroke-width="2.8"/>
      <line x1="-18" y1="-2" x2="28" y2="-2" stroke="#ECC046" stroke-width="3.2"/>
      <!-- ornate brass dragon nozzle -->
      <path d="M36,-9 L52,-12 L48,0 L52,11 L36,9 Z" fill="#ECC046" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="42" cy="-3" r="1.8" fill="${INK}"/>
    </g>
    <!-- stubby gripping hands -->
    <circle cx="118" cy="182" r="8" fill="#2758A8" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="152" cy="176" r="8" fill="#2758A8" stroke="${INK}" stroke-width="2.4"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 102, 9)}
    ${dizzyOrbit(94, 108, 34, 8)}

    <!-- faint swirling sparkle-dust ghost puff drifting out of hollow chest -->
    <path d="M92,158 Q74,138 88,124 Q102,114 96,138 Q106,128 112,140 Q106,154 98,162 Z"
      fill="#E9D5FF" stroke="#8B5CF6" stroke-width="1.8" stroke-linejoin="round" opacity="0.72"/>
    ${star(74, 130, 4.6, "#67E8F9")}
    ${star(114, 126, 4.2, "#E8C97E")}
    ${sparkleDot(98, 120, 2.2, "#C084FC")}

    <!-- hollow slumped empty armor shell leaning left -->
    <g transform="translate(94 176) rotate(-14)">
      <!-- left & right pauldrons -->
      <ellipse cx="-32" cy="-4" rx="14" ry="15" fill="#2758A8" stroke="${INK}" stroke-width="3"/>
      <path d="M-40,-12 Q-28,-22 -22,-6" fill="none" stroke="#ECC046" stroke-width="3.2" stroke-linecap="round"/>
      <ellipse cx="32" cy="-4" rx="14" ry="15" fill="#2758A8" stroke="${INK}" stroke-width="3"/>
      <path d="M22,-6 Q28,-22 40,-12" fill="none" stroke="#ECC046" stroke-width="3.2" stroke-linecap="round"/>
      <!-- empty cobalt torso -->
      <path d="M-28,-18 Q0,-26 28,-18 L24,24 Q0,30 -24,24 Z" fill="#2758A8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-22,-10 Q0,-2 22,-10" fill="none" stroke="#ECC046" stroke-width="4.4"/>
      <!-- unmistakable DARK HOLLOW NECK HOLE showing it's completely empty! -->
      <ellipse cx="0" cy="-18" rx="17" ry="7.5" fill="#182236" stroke="#ECC046" stroke-width="2.8"/>
      <!-- sand pouring out of the neck hole -->
      <path d="M-6,-18 Q-2,2 8,16 L-4,18 Q-12,2 -10,-16 Z" fill="#E8C97E" opacity="0.92"/>
    </g>

    <!-- tipped-over empty boot at left edge -->
    <g transform="translate(28 214) rotate(-68)">
      <path d="M-10,-14 H10 V12 Q10,18 0,18 H-12 Z" fill="#2758A8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="-10" y="-6" width="20" height="5" fill="#ECC046" stroke="${INK}" stroke-width="1.6"/>
      <ellipse cx="0" cy="-14" rx="9" ry="4" fill="#182236" stroke="${INK}" stroke-width="2"/>
    </g>

    <!-- neat conical mound of glowing sparkles / sand dust -->
    <path d="M26,233 Q54,188 98,182 Q142,188 168,233 Z" fill="#E8C97E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M44,228 Q70,196 100,190 Q114,202 88,228 Z" fill="#F5DFA4" opacity="0.8"/>
    <path d="M104,190 Q132,196 156,228 L120,228 Z" fill="#D1AE60" opacity="0.55"/>
    <!-- glittering sand & magic sparkle dust speckles -->
    ${star(86, 200, 5.2, "#67E8F9")}
    ${star(124, 212, 5.4, "#C084FC")}
    ${star(68, 220, 4.4, "#FFF4B8")}
    ${star(106, 224, 4.2, "#67E8F9")}
    ${sparkleDot(76, 206, 2.2, "#C084FC")}
    ${sparkleDot(100, 210, 2.4, "#FFFFFF")}
    ${sparkleDot(136, 222, 2.2, "#67E8F9")}
    ${sparkleDot(56, 224, 2.1, "#D97706")}
    ${sparkleDot(116, 198, 2.2, "#FFF4B8")}
    ${sparkleDot(144, 228, 2, "#C084FC")}

    <!-- cracked empty Egyptian headdress helmet resting crookedly in the dust -->
    <g transform="translate(56 202) rotate(-28)">
      <!-- striped crest -->
      <path d="M-20,-2 L-30,-22 Q0,-30 30,-22 L20,-2 Z" fill="#2758A8" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M-26,-16 Q0,-24 26,-16" fill="none" stroke="#ECC046" stroke-width="3.6"/>
      <path d="M-22,-8 Q0,-16 22,-8" fill="none" stroke="#ECC046" stroke-width="3.2"/>
      <!-- dome -->
      <path d="M-16,4 Q-16,-16 0,-18 Q16,-16 16,4 Q14,16 0,18 Q-14,16 -16,4 Z" fill="#2758A8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- dark dead left eye & comical X-eye right lens -->
      <path d="M-12,-2 L-3,0 L-9,4 Z" fill="#182236" stroke="${INK}" stroke-width="1.5"/>
      ${xEye(7, 1, 3.8, "#4DF0FF")}
      <!-- vox grille -->
      <rect x="-6" y="7" width="12" height="9" rx="2" fill="#ECC046" stroke="${INK}" stroke-width="1.7"/>
      <!-- jagged crack splitting helmet + bandaid over it! -->
      <path d="M-4,-18 L2,-9 L-5,-2 L2,5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <g transform="scale(0.68)">
        ${bandaid(0, -14, 18)}
      </g>
    </g>

    <!-- silly little dustpan angled toward the dust pile -->
    <g transform="translate(182 222) rotate(-8)">
      <!-- pan handle -->
      <path d="M18,-2 L42,-10 L44,-4 L20,5 Z" fill="#D94A4A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- pan scoop tray -->
      <path d="M-24,8 L18,6 L22,-6 L-12,-8 Z" fill="#E05252" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <line x1="-24" y1="8" x2="18" y2="6" stroke="#9E2420" stroke-width="3.2" stroke-linecap="round"/>
      <!-- tiny scoop of dust already swept into pan -->
      <path d="M-14,4 Q-4,-4 10,2 Z" fill="#E8C97E" stroke="${INK}" stroke-width="1.4"/>
      ${sparkleDot(-2, 0, 1.8, "#67E8F9")}
    </g>

    <!-- silly little wooden broom leaning beside the pile -->
    <g transform="translate(194 176) rotate(22)">
      <!-- handle -->
      <line x1="0" y1="-56" x2="0" y2="20" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>
      <line x1="0" y1="-56" x2="0" y2="20" stroke="#A67446" stroke-width="4.6" stroke-linecap="round"/>
      <circle cx="0" cy="-57" r="4" fill="#D94A4A" stroke="${INK}" stroke-width="2"/>
      <!-- flared straw bristles -->
      <path d="M-8,18 H8 L16,52 Q0,58 -16,52 Z" fill="#E8C35A" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- red binding twine -->
      <rect x="-9" y="18" width="18" height="7" rx="2" fill="#D94A4A" stroke="${INK}" stroke-width="2"/>
      <!-- bristle lines -->
      <line x1="-7" y1="28" x2="-10" y2="51" stroke="#B58E2B" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="0" y1="28" x2="0" y2="54" stroke="#B58E2B" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="7" y1="28" x2="10" y2="51" stroke="#B58E2B" stroke-width="1.8" stroke-linecap="round"/>
    </g>
  `,
};

const magnus = {
  idleBubble: "NO MISTAKES!",
  koBubble: "OK MAYBE ONE",
  victoryBubble: "ALL PLANNED!",
  idleDraw: () => `
    ${groundShadow(112, 234, 80, 9)}
    <!-- huge feathered violet wings (right wing comfortably below y=56!) -->
    <!-- LEFT WING -->
    <path d="M90,148 Q52,80 12,74 Q16,100 22,110 Q10,122 24,134 Q18,148 34,158 Q28,172 46,178 Q58,194 86,184 Z"
      fill="#6B3D96" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M84,148 Q56,100 24,90 M84,158 Q48,124 28,132 M82,168 Q56,148 40,162 M82,176 Q64,170 52,182"
      fill="none" stroke="#B980E8" stroke-width="3" stroke-linecap="round"/>
    <!-- RIGHT WING -->
    <path d="M134,148 Q170,84 218,78 Q212,102 206,112 Q218,124 204,136 Q210,150 194,160 Q200,174 182,180 Q170,196 138,184 Z"
      fill="#6B3D96" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M140,148 Q168,104 202,94 M140,158 Q174,126 196,134 M142,168 Q168,150 184,164 M142,176 Q160,170 172,182"
      fill="none" stroke="#B980E8" stroke-width="3" stroke-linecap="round"/>

    <!-- wild scarlet mane tufts behind head -->
    <path d="M84,116 L66,104 L78,94 L72,76 L92,88 L108,68 L118,86 L138,72 L134,92 L150,96 L136,116 Z"
      fill="#E0483A" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>

    <!-- crimson Daemon Primarch Flork body & legs -->
    <path d="M82,196 H106 V226 Q106,234 94,234 H78 Q74,234 76,225 Z" fill="#C82E2E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M118,196 H142 L146,225 Q148,234 140,234 H128 Q118,234 118,226 Z" fill="#C82E2E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M74,142 Q112,92 150,142 L152,202 Q112,216 72,202 Z" fill="#C82E2E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M78,198 Q82,140 100,118 Q94,160 100,198 Z" fill="#961F1F" opacity="0.5"/>

    <!-- cobalt & gold Egyptian loincloth -->
    <path d="M92,190 H132 L136,228 L112,220 L88,228 Z" fill="#2758A8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M92,190 H132 L133,200 H91 Z" fill="#ECC046" stroke="${INK}" stroke-width="2"/>
    <line x1="94" y1="214" x2="130" y2="214" stroke="#ECC046" stroke-width="3.5"/>

    <!-- golden Egyptian breastplate -->
    <path d="M78,144 Q112,134 146,144 L142,188 Q112,198 82,188 Z" fill="#ECC046" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M84,148 Q112,162 140,148" fill="none" stroke="#2758A8" stroke-width="4.5"/>
    <circle cx="112" cy="172" r="6" fill="#C8322B" stroke="${INK}" stroke-width="2"/>

    <!-- HILARIOUSLY OVERSIZED curved golden chest-horns! -->
    <path d="M94,164 Q56,154 44,124 Q38,108 50,92 Q54,116 68,132 Q80,146 98,150 Z"
      fill="#ECC046" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M62,132 L70,144 M50,118 L60,126" stroke="#A67A1B" stroke-width="2" stroke-linecap="round"/>
    <path d="M130,164 Q168,154 180,124 Q186,108 174,92 Q170,116 156,132 Q144,146 126,150 Z"
      fill="#ECC046" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M162,132 L154,144 M174,118 L164,126" stroke="#A67A1B" stroke-width="2" stroke-linecap="round"/>

    <!-- crimson Flork head + ONE GIANT CYCLOPS EYE -->
    <ellipse cx="112" cy="116" rx="26" ry="25" fill="#C82E2E" stroke="${INK}" stroke-width="3.2"/>
    <!-- golden Egyptian forehead circlet -->
    <path d="M88,100 Q112,88 136,100 L134,107 Q112,96 90,107 Z" fill="#ECC046" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <polygon points="112,86 117,96 112,102 107,96" fill="#4DF0FF" stroke="${INK}" stroke-width="1.6"/>
    <!-- big confident single cyclops eye -->
    <ellipse cx="112" cy="118" rx="13.5" ry="10.5" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>
    <circle cx="112" cy="118" r="6.8" fill="#FFE066" stroke="${INK}" stroke-width="1.8"/>
    <ellipse cx="112" cy="118" rx="2.4" ry="5" fill="${INK}"/>
    <circle cx="109.5" cy="114.5" r="1.9" fill="#FFFFFF"/>
    <!-- cocky V-brow & grin -->
    <path d="M92,106 Q112,114 132,106" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M100,134 Q112,140 124,132" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>

    <!-- left crimson arm conjuring warp orb -->
    <path d="M74,160 Q54,174 44,182" fill="none" stroke="#C82E2E" stroke-width="11" stroke-linecap="round"/>
    <path d="M74,160 Q54,174 44,182" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="34" cy="182" r="12" fill="#B366FF" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="32" cy="179" r="6" fill="#67E8F9" opacity="0.9"/>
    ${star(22, 168, 4.4, "#FFE066")}
    ${star(44, 198, 3.8, "#67E8F9")}

    <!-- floating psychic staff hovering on right (headpiece below y=56!) -->
    <g transform="translate(204 150) rotate(6)">
      <!-- hovering orbit aura & runes (pure vector diamonds) -->
      <ellipse cx="0" cy="-46" rx="20" ry="7" fill="none" stroke="#B366FF" stroke-width="2" stroke-dasharray="4 3"/>
      <polygon points="-24,-34 -20,-40 -16,-34 -20,-28" fill="#67E8F9" stroke="${INK}" stroke-width="1.3"/>
      <polygon points="18,-26 22,-31 26,-26 22,-21" fill="#E879F9" stroke="${INK}" stroke-width="1.3"/>
      <!-- staff shaft -->
      <line x1="0" y1="68" x2="0" y2="-36" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>
      <line x1="0" y1="68" x2="0" y2="-36" stroke="#ECC046" stroke-width="4.5" stroke-linecap="round"/>
      <!-- ornate crescent blade headpiece -->
      <path d="M-16,-38 Q-12,-66 0,-60 Q12,-66 16,-38 Q6,-44 0,-36 Q-6,-44 -16,-38 Z"
        fill="#2758A8" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="0,-60 6,-48 0,-38 -6,-48" fill="#67E8F9" stroke="${INK}" stroke-width="2"/>
      ${star(0, -49, 4, "#FFFFFF")}
    </g>
    <!-- right arm gesturing toward floating staff -->
    <path d="M150,162 Q170,174 182,168" fill="none" stroke="#C82E2E" stroke-width="10" stroke-linecap="round"/>
    <path d="M150,162 Q170,174 182,168" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 98, 9)}
    ${dizzyOrbit(110, 74, 34, 8)}

    <!-- tangled drooping violet wings slumped down heavily -->
    <path d="M84,148 Q42,134 20,176 Q14,194 26,202 Q30,214 48,208 Q58,218 76,206 Q86,214 94,196 Z"
      fill="#6B3D96" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M78,162 Q42,174 28,196 M76,178 Q52,188 42,208" fill="none" stroke="#B980E8" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M140,148 Q186,138 206,184 Q212,200 198,206 Q190,220 172,210 Q158,220 144,204 Z"
      fill="#6B3D96" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M146,162 Q180,176 196,198 M148,178 Q170,192 180,210" fill="none" stroke="#B980E8" stroke-width="2.8" stroke-linecap="round"/>
    <!-- loose fallen feathers -->
    <ellipse cx="22" cy="218" rx="10" ry="3.6" transform="rotate(-18 22 218)" fill="#B980E8" stroke="${INK}" stroke-width="1.8"/>
    <ellipse cx="198" cy="216" rx="9" ry="3.5" transform="rotate(24 198 216)" fill="#8452B3" stroke="${INK}" stroke-width="1.8"/>
    <ellipse cx="164" cy="112" rx="8" ry="3" transform="rotate(42 164 112)" fill="#B980E8" stroke="${INK}" stroke-width="1.6"/>

    <!-- messy slumped scarlet mane -->
    <path d="M84,126 L68,122 L76,112 L74,98 L94,106 L112,92 L124,106 L142,102 L140,120 Z"
      fill="#D84A3E" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>

    <!-- slumped crimson Primarch torso -->
    <path d="M72,226 Q68,142 96,116 Q116,104 138,118 Q160,144 154,226 Z" fill="#C82E2E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- crooked cobalt loincloth -->
    <path d="M90,202 H134 L138,228 L112,222 L86,228 Z" fill="#2758A8" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <line x1="90" y1="208" x2="134" y2="208" stroke="#ECC046" stroke-width="4.5"/>

    <!-- crooked breastplate -->
    <path d="M78,158 Q112,148 146,158 L142,196 Q112,204 82,196 Z" fill="#ECC046" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <circle cx="112" cy="178" r="5.5" fill="#C8322B" stroke="${INK}" stroke-width="1.8"/>

    <!-- LEFT CHEST-HORN intact, tilted slightly sideways -->
    <path d="M94,172 Q58,168 42,144 Q32,126 42,114 Q50,136 64,148 Q78,158 96,160 Z"
      fill="#ECC046" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- RIGHT CHEST-HORN HILARIOUSLY BENT 90 DEGREES WITH BANDAID! -->
    <path d="M130,164 Q152,158 166,162 L176,204 Q166,202 160,192 L154,172 Q140,170 128,176 Z"
      fill="#ECC046" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- jagged crack crease at the bend -->
    <path d="M154,160 L160,168 L153,174" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    ${bandaid(163, 166, 36)}

    <!-- cartoon bump on forehead & crooked slipping circlet -->
    ${bump(128, 102, 13, 10)}
    <g transform="translate(106 104) rotate(-18)">
      <path d="M-20,0 Q0,-8 20,0 L18,6 Q0,-2 -18,6 Z" fill="#ECC046" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      <polygon points="0,-10 4,-2 0,3 -4,-2" fill="#4DF0FF" stroke="${INK}" stroke-width="1.4"/>
    </g>

    <!-- big single X-eye cyclops face -->
    <ellipse cx="112" cy="128" rx="14.5" ry="11.5" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>
    ${xEye(112, 128, 7.2, INK)}
    <path d="M92,116 Q104,110 112,114 Q122,110 132,116" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    <!-- awkward sheepish "ok maybe one" mouth -->
    <path d="M100,147 Q108,142 114,148 Q120,152 125,145" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    ${sweatDrop(142, 122, 0.9)}

    <!-- dropped cracked psychic staff lying across the ground -->
    <g transform="translate(110 222) rotate(-4)">
      <line x1="-88" y1="2" x2="72" y2="-2" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <line x1="-88" y1="2" x2="72" y2="-2" stroke="#ECC046" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M68,-14 Q92,-10 88,2 Q92,14 68,12 Q76,4 68,-2 Q76,-8 68,-14 Z"
        fill="#2758A8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="88,2 78,6 70,0 78,-6" fill="#9AA3AD" stroke="${INK}" stroke-width="1.8"/>
      <!-- tiny crack & fizzled smoke puff -->
      <line x1="74" y1="-2" x2="82" y2="2" stroke="${INK}" stroke-width="1.5"/>
    </g>
    <circle cx="204" cy="204" r="4.5" fill="#E9D5FF" stroke="#8C8375" stroke-width="1.4"/>
    <circle cx="212" cy="194" r="3.2" fill="#E9D5FF" stroke="#8C8375" stroke-width="1.3"/>
  `,
};

const chaos_reaver = {
  idleBubble: "BURN GALAXY!",
  koBubble: "WARP LEAK...",
  victoryBubble: "TITANIC WIN!",
  idleDraw: () => `
    ${groundShadow(114, 234, 92, 9)}
    <!-- exhaust smoke wisps kept safely LEFT of top-right bubble zone -->
    ${smokePuff(76, 68, 0.56, "#9B968E")}
    ${smokePuff(58, 62, 0.42, "#BDB8B0")}

    <!-- exhaust stacks behind carapace -->
    <rect x="86" y="70" width="12" height="22" rx="2" fill="#5B5D63" stroke="${INK}" stroke-width="2.6"/>
    <rect x="130" y="70" width="12" height="22" rx="2" fill="#5B5D63" stroke="${INK}" stroke-width="2.6"/>

    <!-- Apocalypse missile shoulder pods -->
    <g transform="translate(56 98) rotate(-10)">
      <rect x="-24" y="-16" width="48" height="32" rx="4" fill="#B82528" stroke="${INK}" stroke-width="3.2"/>
      <rect x="-20" y="-12" width="40" height="24" rx="2" fill="#3C393D" stroke="#DCA73E" stroke-width="2.2"/>
      <circle cx="-11" cy="-4" r="4.8" fill="#E0423A" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="0" cy="-4" r="4.8" fill="#E0423A" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="11" cy="-4" r="4.8" fill="#E0423A" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="-6" cy="5" r="4.5" fill="#9AA3AD" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="6" cy="5" r="4.5" fill="#9AA3AD" stroke="${INK}" stroke-width="1.6"/>
    </g>
    <g transform="translate(172 98) rotate(10)">
      <rect x="-24" y="-16" width="48" height="32" rx="4" fill="#B82528" stroke="${INK}" stroke-width="3.2"/>
      <rect x="-20" y="-12" width="40" height="24" rx="2" fill="#3C393D" stroke="#DCA73E" stroke-width="2.2"/>
      <circle cx="-11" cy="-4" r="4.8" fill="#E0423A" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="0" cy="-4" r="4.8" fill="#E0423A" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="11" cy="-4" r="4.8" fill="#E0423A" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="-6" cy="5" r="4.5" fill="#9AA3AD" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="6" cy="5" r="4.5" fill="#9AA3AD" stroke="${INK}" stroke-width="1.6"/>
    </g>

    <!-- chunky Titan stomp legs -->
    <path d="M70,174 L60,214 L52,232 H102 L100,216 L96,174 Z" fill="#B82528" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M64,196 L98,196 L96,214 L62,214 Z" fill="#DCA73E" stroke="${INK}" stroke-width="2.2"/>
    <path d="M52,232 L62,222 H92 L102,232 Z" fill="#4E5158" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M132,174 L128,216 L126,232 H176 L168,214 L158,174 Z" fill="#B82528" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M130,196 L164,196 L166,214 L132,214 Z" fill="#DCA73E" stroke="${INK}" stroke-width="2.2"/>
    <path d="M126,232 L136,222 H166 L176,232 Z" fill="#4E5158" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>

    <!-- armored pelvis & Chaos banner -->
    <rect x="86" y="164" width="56" height="28" rx="4" fill="#4E5158" stroke="${INK}" stroke-width="3"/>
    <path d="M104,180 H124 L126,216 L114,205 L102,216 Z" fill="#8E1E1A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M114,186 L114,200 M108,193 L120,193" stroke="#DCA73E" stroke-width="2.2" stroke-linecap="round"/>

    <!-- spiky curved crimson-and-brass carapace -->
    <path d="M46,154 Q46,88 114,82 Q182,88 182,154 L164,174 H64 Z" fill="#B82528" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M54,148 Q58,98 114,92 Q132,92 146,98 Q112,98 84,116 Q66,132 62,154 Z" fill="#DA3E40" opacity="0.55"/>
    <path d="M48,150 Q52,92 114,86 Q176,92 180,150" fill="none" stroke="#DCA73E" stroke-width="5.2" stroke-linecap="round"/>
    <!-- carapace spikes -->
    <polygon points="78,92 84,66 94,88" fill="#DCA73E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <polygon points="108,84 114,60 120,84" fill="#DCA73E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <polygon points="134,88 144,66 150,92" fill="#DCA73E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    ${chaosStar8(114, 108, 9.5, "#DCA73E")}

    <!-- LEFT ARM: Molten Volcano Cannon -->
    <g transform="translate(54 152) rotate(12)">
      <path d="M8,-20 L26,-16 L24,18 L6,20 Z" fill="#4E5158" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- main cannon chassis -->
      <rect x="-32" y="-18" width="44" height="36" rx="5" fill="#B82528" stroke="${INK}" stroke-width="3.2"/>
      <rect x="-26" y="-12" width="32" height="24" rx="3" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>
      <!-- ribbed heat barrel & glowing molten vents -->
      <rect x="-46" y="-12" width="22" height="24" rx="3" fill="#4E5158" stroke="${INK}" stroke-width="2.8"/>
      <line x1="-42" y1="-6" x2="-28" y2="-6" stroke="#FF6B1A" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="-42" y1="0" x2="-28" y2="0" stroke="#FFE066" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="-42" y1="6" x2="-28" y2="6" stroke="#FF6B1A" stroke-width="3.2" stroke-linecap="round"/>
      <!-- glowing muzzle opening -->
      <ellipse cx="-46" cy="0" rx="5.5" ry="9" fill="#FF6B1A" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="-46" cy="0" rx="2.6" ry="5" fill="#FFE066"/>
    </g>
    ${star(12, 126, 4.8, "#FF8A1A")}
    <circle cx="14" cy="116" r="2.4" fill="#FFE066" stroke="${INK}" stroke-width="1"/>

    <!-- RIGHT ARM: Spiked Chaos Power Fist -->
    <g transform="translate(186 154) rotate(-8)">
      <path d="M-24,-18 L-6,-22 L-4,20 L-24,16 Z" fill="#4E5158" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- giant fist block -->
      <path d="M-8,-20 H22 Q32,-20 32,-6 V12 Q32,24 18,24 H-8 Z" fill="#B82528" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-4,-14 H18 V16 H-4 Z" fill="none" stroke="#DCA73E" stroke-width="3"/>
      <!-- knuckle spikes -->
      <polygon points="28,-16 44,-22 30,-6" fill="#C4CCD4" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="31,-2 48,-2 31,8" fill="#C4CCD4" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="28,12 43,20 22,22" fill="#C4CCD4" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- articulated claw fingers -->
      <rect x="6" y="18" width="8" height="14" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="2.1"/>
      <rect x="16" y="18" width="8" height="14" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="2.1"/>
    </g>

    <!-- snarling horned wolf-skull carapace head projecting front-center -->
    <g transform="translate(114 146)">
      <!-- sweeping curved wolf-ram horns -->
      <path d="M-18,-10 Q-44,-26 -46,-2 Q-36,-10 -22,2 Z" fill="#E5D9BE" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M18,-10 Q44,-26 46,-2 Q36,-10 22,2 Z" fill="#E5D9BE" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- skull cranium & snout -->
      <path d="M-24,-12 Q-24,-28 0,-28 Q24,-28 24,-12 L20,8 L14,24 H-14 L-20,8 Z"
        fill="#EDE3CE" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-14,-22 Q0,-26 14,-22" fill="none" stroke="#C7B89B" stroke-width="2.6"/>
      <!-- blazing amber-red eyes -->
      <polygon points="-16,-6 -4,-2 -12,4" fill="#FF4500" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="-11" cy="-1" r="1.8" fill="#FFE066"/>
      <polygon points="16,-6 4,-2 12,4" fill="#FF4500" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="11" cy="-1" r="1.8" fill="#FFE066"/>
      <!-- snarling wolf nose cavity & jagged teeth -->
      <polygon points="-5,6 5,6 0,12" fill="${INK}"/>
      <path d="M-14,16 L-10,24 L-5,16 L0,25 L5,16 L10,24 L14,16" fill="#FFFFFF" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(118, 234, 108, 9)}
    ${dizzyOrbit(104, 74, 36, 8)}

    <!-- billowing smoke plumes from busted stacks (kept clear of bubble zone!) -->
    ${smokePuff(58, 98, 0.72, "#9B968E")}
    ${smokePuff(42, 76, 0.56, "#C7C3BC")}
    ${smokePuff(164, 104, 0.64, "#9B968E")}
    ${smokePuff(180, 84, 0.48, "#C7C3BC")}

    <!-- glowing purple warp-fluid puddle leaking across the ground -->
    <path d="M12,226 Q16,202 58,200 Q106,192 154,200 Q206,200 226,214 Q234,228 214,236 Q120,240 28,236 Q12,234 12,226 Z"
      fill="#9B51E0" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <ellipse cx="64" cy="222" rx="26" ry="5.5" fill="#C084FC" opacity="0.85"/>
    <ellipse cx="164" cy="224" rx="30" ry="6" fill="#C084FC" opacity="0.85"/>
    <circle cx="48" cy="218" r="4.5" fill="#F3E8FF" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="146" cy="218" r="5" fill="#F3E8FF" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="198" cy="224" r="3.8" fill="#F3E8FF" stroke="${INK}" stroke-width="1.5"/>

    <!-- collapsed buckled legs kneeling straight into the purple warp goo -->
    <path d="M74,174 L58,216 H96 L102,190 Z" fill="#B82528" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M132,174 L126,216 H172 L156,184 Z" fill="#B82528" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M62,202 H96 V214 H62 Z" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>
    <path d="M128,202 H166 V214 H128 Z" fill="#DCA73E" stroke="${INK}" stroke-width="2"/>
    <!-- dripping purple warp leak oozing from cracked belly pipe -->
    <path d="M108,180 Q104,196 112,216 H124 Q122,198 122,180 Z" fill="#C084FC" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>

    <!-- hunched tilted carapace collapsing forward -->
    <g transform="translate(114 138) rotate(-12)">
      <!-- crooked left missile pod -->
      <g transform="translate(-54 -22) rotate(-18)">
        <rect x="-20" y="-14" width="40" height="28" rx="4" fill="#B82528" stroke="${INK}" stroke-width="3"/>
        <rect x="-16" y="-10" width="32" height="20" rx="2" fill="#3C393D" stroke="#DCA73E" stroke-width="2"/>
        <circle cx="-8" cy="-3" r="4" fill="#E0423A" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="4" cy="-3" r="4" fill="#E0423A" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="10" cy="4" r="3.8" fill="#9AA3AD" stroke="${INK}" stroke-width="1.4"/>
      </g>
      <!-- cracked right missile pod drooping open -->
      <g transform="translate(54 -22) rotate(24)">
        <rect x="-20" y="-14" width="40" height="28" rx="4" fill="#B82528" stroke="${INK}" stroke-width="3"/>
        <rect x="-16" y="-10" width="32" height="20" rx="2" fill="#3C393D" stroke="#DCA73E" stroke-width="2"/>
        <circle cx="-8" cy="2" r="4" fill="#9AA3AD" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="6" cy="-2" r="4" fill="#E0423A" stroke="${INK}" stroke-width="1.4"/>
      </g>
      <!-- carapace dome -->
      <path d="M-64,16 Q-62,-44 0,-48 Q62,-44 64,16 L46,36 H-46 Z" fill="#B82528" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-62,12 Q-56,-40 0,-44 Q56,-40 62,12" fill="none" stroke="#DCA73E" stroke-width="4.8" stroke-linecap="round"/>
      <!-- bent & intact carapace spikes -->
      <polygon points="-32,-38 -26,-62 -16,-42" fill="#DCA73E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="-4,-48 10,-66 8,-46" fill="#DCA73E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="24,-42 42,-54 38,-36" fill="#DCA73E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    </g>

    <!-- drooping molten volcano cannon dunked straight into the warp puddle (with sizzle!) -->
    <g transform="translate(46 168) rotate(-52)">
      <rect x="-26" y="-16" width="42" height="32" rx="4" fill="#B82528" stroke="${INK}" stroke-width="3"/>
      <rect x="-20" y="-10" width="30" height="20" rx="2" fill="#DCA73E" stroke="${INK}" stroke-width="1.8"/>
      <rect x="-40" y="-10" width="20" height="20" rx="2" fill="#4E5158" stroke="${INK}" stroke-width="2.6"/>
      <line x1="-36" y1="0" x2="-24" y2="0" stroke="#9E4A24" stroke-width="3" stroke-linecap="round"/>
    </g>
    <!-- sizzling steam puff where hot barrel meets purple warp goo -->
    ${smokePuff(26, 200, 0.45, "#F3E8FF")}

    <!-- slumped open spiked power fist flopped onto the right ground -->
    <g transform="translate(192 192) rotate(36)">
      <path d="M-8,-18 H22 Q30,-18 30,-4 V12 Q30,22 18,22 H-8 Z" fill="#B82528" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="28,-14 42,-18 28,-4" fill="#C4CCD4" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="28,0 44,4 28,10" fill="#C4CCD4" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    </g>
    ${looseBolt(174, 224, -22)}
    ${looseBolt(88, 226, 16)}

    <!-- tilted snarling wolf-skull head with X-eyes & bandaid! -->
    <g transform="translate(106 164) rotate(22)">
      <!-- intact left horn & bent/chipped right horn -->
      <path d="M-18,-10 Q-42,-24 -44,0 Q-34,-8 -22,2 Z" fill="#E5D9BE" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M18,-10 Q36,-18 38,-4 Q28,-4 22,2 Z" fill="#E5D9BE" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- skull -->
      <path d="M-24,-12 Q-24,-28 0,-28 Q24,-28 24,-12 L20,8 L14,24 H-14 L-20,8 Z"
        fill="#EDE3CE" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- big X-eyes inside skull sockets -->
      ${xEye(-10, -2, 5.2, INK)}
      ${xEye(10, -2, 5.2, INK)}
      <!-- crooked jaw + nose -->
      <polygon points="-5,6 5,6 0,12" fill="${INK}"/>
      <path d="M-13,16 Q0,22 13,18" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
      <!-- bandaid slapped right on the wolf skull brow! -->
      <g transform="scale(0.8)">
        ${bandaid(-4, -20, -24)}
      </g>
    </g>
  `,
};

export const CHAOS_NEW_DOODLES = { abaddon, rubric, magnus, chaos_reaver };
