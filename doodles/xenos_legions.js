// Bespoke Napkin / Flork sock-puppet doodles for Xenos Legions rosters.
// No text elements inside idleDraw/koDraw so Side B horizontal flips stay clean.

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

function checkerRect(x, y, cols, rows, size, dark = "#2A2A2E", light = "#F6F2E7") {
  let out = "";
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const fill = (r + c) % 2 === 0 ? dark : light;
      out += `<rect x="${x + c * size}" y="${y + r * size}" width="${size}" height="${size}" fill="${fill}"/>`;
    }
  }
  return out;
}

function gear(cx, cy, r = 9, teeth = 6, fill = "#9AA3AB") {
  const pts = [];
  const step = (Math.PI * 2) / (teeth * 2);
  for (let i = 0; i < teeth * 2; i += 1) {
    const a = i * step;
    const rad = i % 2 === 0 ? r : r * 0.68;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return `<g>
    <polygon points="${pts.join(" ")}" fill="${fill}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="${cx}" cy="${cy}" r="${(r * 0.3).toFixed(1)}" fill="#FBF8EE" stroke="${INK}" stroke-width="1.6"/>
  </g>`;
}

function hexBolt(cx, cy, rot = 0) {
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})">
    <rect x="2" y="-2.5" width="9" height="5" rx="1" fill="#7D868F" stroke="${INK}" stroke-width="1.8"/>
    <line x1="5" y1="-2.5" x2="5" y2="2.5" stroke="${INK}" stroke-width="1.2"/>
    <line x1="8" y1="-2.5" x2="8" y2="2.5" stroke="${INK}" stroke-width="1.2"/>
    <polygon points="-5,-4 0,-6 4,-3 4,3 0,6 -5,4" fill="#B8C0C8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  </g>`;
}

const squighog = {
  idleBubble: "YEEHAW GIT!",
  koBubble: "BUCKED OFF!",
  victoryBubble: "CHOMP TIME!",
  idleDraw: () => `
    ${groundShadow(116, 232, 82, 8.5)}
    <!-- dust clouds kicked up behind charging squighog -->
    <circle cx="26" cy="222" r="8" fill="#E8E2D2" stroke="#9A907E" stroke-width="1.8"/>
    <circle cx="40" cy="226" r="6" fill="#F0EBE0" stroke="#9A907E" stroke-width="1.6"/>
    <path d="M12,188 H34 M8,200 H26" stroke="#8C8375" stroke-width="2" stroke-linecap="round"/>

    <!-- barbed stikka spear waved high-left (strictly left of speech bubble) -->
    <g>
      <line x1="86" y1="126" x2="26" y2="66" stroke="#7A5230" stroke-width="4.4" stroke-linecap="round"/>
      <line x1="86" y1="126" x2="26" y2="66" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity="0.28"/>
      <!-- ragged red Ork pennant tied under spearhead -->
      <path d="M40,80 L18,86 L28,96 L16,104 L46,90 Z" fill="#D9382E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- barbed steel stikka head -->
      <path d="M18,58 L38,66 L32,72 L40,78 L28,76 L26,82 L22,68 Z" fill="#CBD3DA" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M22,64 L32,68" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>
      <!-- Ork right arm gripping spear -->
      <path d="M84,112 Q66,118 58,100" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
      <path d="M84,112 Q66,118 58,100" fill="none" stroke="#5CA441" stroke-width="6" stroke-linecap="round"/>
      <circle cx="58" cy="100" r="6" fill="#68B54A" stroke="${INK}" stroke-width="2.4"/>
    </g>

    <!-- back-side stout red squighog legs -->
    <path d="M68,186 L54,224 L74,226 L86,192 Z" fill="#B92B24" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="52" y="218" width="22" height="9" rx="2" fill="#464B52" stroke="${INK}" stroke-width="2.2"/>
    <path d="M148,192 L162,226 L180,220 L166,184 Z" fill="#B92B24" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="162" y="214" width="20" height="9" rx="2" fill="#464B52" stroke="${INK}" stroke-width="2.2" transform="rotate(-18 172 218)"/>

    <!-- whippy shark-pig tail fin -->
    <path d="M48,166 Q24,158 18,144 L24,162 L14,174 Q28,176 48,178 Z" fill="#E03A2E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>

    <!-- chunky bright-red dorsal shark fin behind saddle -->
    <path d="M56,144 Q62,110 80,122 L76,144 Z" fill="#D13228" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M62,136 Q66,120 74,124" fill="none" stroke="#FF7A70" stroke-width="2" stroke-linecap="round"/>

    <!-- chubby bright-red toothy shark-pig body -->
    <path d="M46,166 Q44,132 96,130 L152,130 Q204,130 214,164 Q216,182 196,196 Q150,214 96,208 Q48,202 46,166 Z" fill="#E03A2E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- soft pale-pink chubby underbelly -->
    <path d="M60,186 Q116,210 176,194 Q152,210 98,206 Q68,202 60,186 Z" fill="#F4A399" stroke="${INK}" stroke-width="2"/>
    <!-- bright dorsal highlight stripe -->
    <path d="M78,136 Q130,132 178,138" fill="none" stroke="#FF786E" stroke-width="3" stroke-linecap="round" opacity="0.8"/>

    <!-- huge open shark-pig toothy maw -->
    <path d="M148,166 Q184,158 214,164 Q212,188 186,194 Q162,198 148,180 Z" fill="#4A1214" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- pink tongue -->
    <path d="M168,186 Q186,178 202,186 Q190,196 172,194 Z" fill="#F08090" stroke="${INK}" stroke-width="2"/>
    <!-- jagged upper and lower teeth -->
    <polygon points="154,166 160,178 166,164 174,178 182,163 190,177 198,164 206,175 212,165" fill="#FFF9E6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="156,182 164,176 170,188 178,177 186,190 194,178 204,187" fill="#FFF9E6" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>

    <!-- fierce squighog eye, brow plate, nostril, flying drool -->
    <path d="M146,138 L174,148" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="164" cy="148" r="6" fill="#FFE66D" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="166" cy="148" r="2.4" fill="${INK}"/>
    <circle cx="201" cy="150" r="2.4" fill="#6E1813"/>
    <path d="M192,152 Q196,154 198,150" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M214,176 Q224,180 222,186 Q216,186 214,176 Z" fill="#63B3ED" stroke="${INK}" stroke-width="1.6"/>
    <!-- riveted iron cybork patch on cheek -->
    <rect x="130" y="152" width="18" height="16" rx="2" fill="#8C949C" stroke="${INK}" stroke-width="2.2" transform="rotate(-8 139 160)"/>
    <circle cx="134" cy="156" r="1.4" fill="${INK}"/>
    <circle cx="144" cy="164" r="1.4" fill="${INK}"/>

    <!-- front-side stout red charging legs -->
    <path d="M78,188 L68,230 L90,230 L98,194 Z" fill="#E03A2E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="66" y="222" width="24" height="9" rx="2" fill="#464B52" stroke="${INK}" stroke-width="2.2"/>
    <path d="M132,190 L146,230 L166,226 L152,188 Z" fill="#E03A2E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="145" y="220" width="22" height="9" rx="2" fill="#464B52" stroke="${INK}" stroke-width="2.2" transform="rotate(-12 156 224)"/>

    <!-- leather saddle, snout bridle strap and reins -->
    <path d="M78,128 Q106,144 134,128 L138,154 Q108,166 74,154 Z" fill="#7A4E2D" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <rect x="102" y="146" width="12" height="10" rx="1" fill="#E6B43C" stroke="${INK}" stroke-width="2"/>
    <path d="M168,131 L180,164" stroke="#5C3A20" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M130,136 Q150,148 172,146" fill="none" stroke="#5C3A20" stroke-width="2.6" stroke-linecap="round"/>

    <!-- grinning green Beast-Snagga Ork rider (safely below y=64) -->
    <!-- braced leather Ork leg and boot -->
    <path d="M98,144 L118,166 L108,178" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M98,144 L118,166 L108,178" fill="none" stroke="#4D4A44" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="102" y="172" width="18" height="10" rx="2" fill="#323539" stroke="${INK}" stroke-width="2.2"/>
    <!-- chunky Ork torso + fur pelt shoulder -->
    <path d="M80,104 L122,102 L126,144 L78,144 Z" fill="#5CA441" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M76,104 Q94,94 114,104 L108,122 L76,118 Z" fill="#8C6239" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <!-- tiny white bone necklace teeth -->
    <polygon points="94,116 98,124 102,116 106,124 110,116" fill="#FFF9E6" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <!-- left green arm pulling reins -->
    <path d="M118,112 Q132,126 144,142" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <path d="M118,112 Q132,126 144,142" fill="none" stroke="#5CA441" stroke-width="5.5" stroke-linecap="round"/>
    <circle cx="144" cy="142" r="5.5" fill="#68B54A" stroke="${INK}" stroke-width="2.2"/>

    <!-- Ork head, pointy ears, iron horned cap and huge tusk grin -->
    <path d="M80,82 L64,74 Q70,88 80,92 Z" fill="#68B54A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M120,82 L134,74 Q128,88 120,92 Z" fill="#68B54A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <ellipse cx="100" cy="88" rx="22" ry="20" fill="#68B54A" stroke="${INK}" stroke-width="3.2"/>
    <!-- iron Beast-Snagga helmet cap + horn -->
    <path d="M78,84 Q80,66 100,66 Q120,66 122,84 Z" fill="#7D868F" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <polygon points="82,74 72,62 90,70" fill="#FFF9E6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="94" cy="76" r="1.6" fill="${INK}"/>
    <circle cx="108" cy="76" r="1.6" fill="${INK}"/>
    <!-- hyped angry eyes -->
    <line x1="86" y1="84" x2="98" y2="88" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <line x1="114" y1="84" x2="102" y2="88" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="92" cy="91" r="3" fill="#FF3B30" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="108" cy="91" r="3" fill="#FF3B30" stroke="${INK}" stroke-width="1.4"/>
    <!-- big grinning Ork mouth + tusks -->
    <path d="M84,96 Q100,114 116,96 Z" fill="#4A1214" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <polygon points="88,97 92,89 96,97" fill="#FFF9E6" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <polygon points="104,97 108,89 112,97" fill="#FFF9E6" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <rect x="97" y="96" width="6" height="5" fill="#FFF9E6" stroke="${INK}" stroke-width="1.2"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 232, 92, 9)}

    <!-- dropped barbed stikka spear stuck crookedly on far left -->
    <g>
      <line x1="22" y1="224" x2="40" y2="92" stroke="#7A5230" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M36,102 L16,112 L28,120 L38,110 Z" fill="#D9382E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M41,80 L50,98 L42,96 L46,106 L36,96 L32,102 L34,90 Z" fill="#CBD3DA" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M14,226 Q22,220 30,226" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    </g>

    <!-- bucked-off green Ork sprawled on his back on the left -->
    <g>
      <!-- Ork legs and boots kicked awkwardly in the air -->
      <path d="M52,196 L34,162 L24,174" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M52,196 L34,162 L24,174" fill="none" stroke="#4D4A44" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="14" y="168" width="18" height="10" rx="2" fill="#323539" stroke="${INK}" stroke-width="2.2" transform="rotate(-38 23 173)"/>
      <path d="M62,202 L50,170 L64,160" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M62,202 L50,170 L64,160" fill="none" stroke="#4D4A44" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="56" y="148" width="18" height="10" rx="2" fill="#323539" stroke="${INK}" stroke-width="2.2" transform="rotate(24 65 153)"/>

      <!-- slumped Ork torso on dirt -->
      <ellipse cx="78" cy="206" rx="26" ry="20" fill="#5CA441" stroke="${INK}" stroke-width="3.2" transform="rotate(-12 78 206)"/>
      <path d="M56,192 Q74,184 86,196 L78,214 L54,206 Z" fill="#8C6239" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- splayed green arms -->
      <path d="M62,202 L38,220" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <path d="M62,202 L38,220" stroke="#5CA441" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M96,196 L112,216" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <path d="M96,196 L112,216" stroke="#5CA441" stroke-width="5.5" stroke-linecap="round"/>

      <!-- dazed Ork head tilted slightly toward the licking squig -->
      <g transform="translate(100 178) rotate(-14)">
        <path d="M-20,-4 L-32,-12 Q-28,2 -20,6 Z" fill="#68B54A" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <ellipse cx="0" cy="0" rx="21" ry="19" fill="#68B54A" stroke="${INK}" stroke-width="3.2"/>
        <!-- iron helmet sitting askew (being licked!) -->
        <path d="M-21,-2 Q-18,-22 0,-22 Q18,-22 21,-2 Z" fill="#7D868F" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" transform="rotate(14 0 -4)"/>
        <polygon points="-14,-14 -24,-24 -6,-18" fill="#FFF9E6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        ${bandaid(-4, -14, -18)}
        <!-- dizzy xEye and spiralEye -->
        <circle cx="-8" cy="3" r="5" fill="#F6F2E7" stroke="${INK}" stroke-width="1.8"/>
        ${xEye(-8, 3, 2.8, "#A61E1E")}
        <circle cx="8" cy="3" r="5" fill="#F6F2E7" stroke="${INK}" stroke-width="1.8"/>
        ${spiralEye(8, 3, 3.4, INK)}
        <!-- stunned wavy mouth + tusk -->
        <path d="M-10,12 Q-3,8 3,12 Q9,16 14,10" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <polygon points="-6,11 -4,6 -2,11" fill="#FFF9E6" stroke="${INK}" stroke-width="1.4"/>
      </g>
      ${sweatDrop(72, 148, 0.8)}
    </g>

    <!-- dizzy stars orbiting above the bucked-off Ork (strictly below y=56) -->
    ${dizzyOrbit(86, 114, 34, 8)}

    <!-- confused bright-red squighog sitting like a chubby puppy licking his helmet -->
    <g>
      <!-- wagging shark tail -->
      <path d="M210,192 Q228,176 232,162 L222,178 L234,186 Q224,196 208,200 Z" fill="#E03A2E" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- dorsal shark fin -->
      <path d="M188,128 Q208,108 214,132 L198,144 Z" fill="#D13228" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- chubby seated red body -->
      <path d="M144,218 Q134,158 176,136 Q216,128 220,178 Q224,224 184,228 Q154,230 144,218 Z" fill="#E03A2E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M150,214 Q146,184 166,178 Q186,184 182,216 Z" fill="#F4A399" stroke="${INK}" stroke-width="1.8"/>
      <!-- stubby puppy-like front legs -->
      <path d="M154,196 L140,224 L158,226 L168,202 Z" fill="#E03A2E" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="138" y="218" width="20" height="8" rx="2" fill="#464B52" stroke="${INK}" stroke-width="2"/>
      <path d="M186,204 L178,228 L196,228 L200,206 Z" fill="#B92B24" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="176" y="220" width="20" height="8" rx="2" fill="#464B52" stroke="${INK}" stroke-width="2"/>

      <!-- tilted confused squig head looking down at helmet -->
      <g transform="translate(166 138) rotate(-18)">
        <ellipse cx="0" cy="0" rx="34" ry="26" fill="#E03A2E" stroke="${INK}" stroke-width="3.2"/>
        <!-- riveted patch -->
        <rect x="10" y="-14" width="14" height="12" rx="2" fill="#8C949C" stroke="${INK}" stroke-width="2"/>
        <!-- goofy confused eyes (one big, one small) -->
        <circle cx="-12" cy="-6" r="8" fill="#FFE66D" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="-15" cy="-5" r="3" fill="${INK}"/>
        <circle cx="5" cy="-7" r="5.5" fill="#FFE66D" stroke="${INK}" stroke-width="2"/>
        <circle cx="3" cy="-6" r="2.2" fill="${INK}"/>
        <!-- confused smile mouth -->
        <path d="M-28,6 Q-12,18 4,10" fill="#4A1214" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="-24,8 -20,14 -16,10 -10,15 -6,11" fill="#FFF9E6" stroke="${INK}" stroke-width="1.4"/>
      </g>

      <!-- giant wet pink tongue slurping right across Ork's helmet! -->
      <path d="M148,150 Q124,148 106,158 Q98,166 108,172 Q122,172 138,162 Q148,158 152,154 Z" fill="#F472B6" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M138,154 Q122,156 112,162" fill="none" stroke="#FBCFE8" stroke-width="2.2" stroke-linecap="round"/>
      <!-- shiny slobber drops -->
      <circle cx="116" cy="175" r="2.8" fill="#63B3ED" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="104" cy="150" r="2.2" fill="#63B3ED" stroke="${INK}" stroke-width="1.2"/>

      <!-- tiny pure-shape question mark hovering left of confused squig (zero text!) -->
      <g transform="translate(132 96)">
        <path d="M-5,-7 C-5,-14 6,-14 6,-7 C6,-2 0,-1 0,4" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="0" cy="11" r="2.4" fill="${INK}"/>
      </g>
    </g>
  `,
};

const swarmlord = {
  idleBubble: "BACK AGAIN",
  koBubble: "RESPAWNING..",
  victoryBubble: "NOM COMPLETE",
  idleDraw: () => `
    ${groundShadow(116, 232, 72, 8)}

    <!-- sweeping segmented Tyranid tail curling low-left -->
    <path d="M88,186 Q44,218 22,190 Q12,174 28,174 Q36,174 34,186 Q44,200 84,174 Z" fill="#E3CCF0" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <polygon points="22,182 10,166 28,172" fill="#7D3C98" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>

    <!-- dorsal spore chimneys tucked below y=64 -->
    <path d="M80,118 L70,82 L88,94 Z M92,108 L88,74 L104,90 Z" fill="#7D3C98" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M138,108 L142,74 L126,90 Z M150,118 L160,82 L142,94 Z" fill="#7D3C98" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>

    <!-- towering bone-lavender digitigrade hind legs -->
    <path d="M92,172 L66,198 L78,230 L96,230 L88,200 L108,176 Z" fill="#E3CCF0" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M138,172 L164,198 L152,230 L134,230 L142,200 L122,176 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- purple carapace knee caps and hoof claws -->
    <polygon points="62,198 76,188 82,204 68,208" fill="#7D3C98" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <polygon points="168,198 154,188 148,204 162,208" fill="#7D3C98" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M74,230 L86,220 L98,230 Z M132,230 L144,220 L156,230 Z" fill="#5B2373" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>

    <!-- regal armored purple-and-bone torso -->
    <path d="M88,118 L144,118 L138,184 L94,184 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- ribbed crimson-pink chest vents -->
    <path d="M100,144 Q116,152 132,144 M102,158 Q116,166 130,158 M104,172 Q116,178 128,172" fill="none" stroke="#9B55BC" stroke-width="2.4" stroke-linecap="round"/>
    <!-- layered purple chest carapace mantle -->
    <path d="M78,116 Q116,102 154,116 L144,142 Q116,130 88,142 Z" fill="#7D3C98" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M90,118 Q116,110 142,118" fill="none" stroke="#C992E6" stroke-width="2.4" stroke-linecap="round"/>

    <!-- tall regal Swarmlord horn-crest head (peak at y=62, clear of speech bubble) -->
    <path d="M96,104 Q82,70 116,62 Q150,70 136,104 L124,96 L116,84 L108,96 Z" fill="#7D3C98" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M98,84 L116,68 L134,84" fill="none" stroke="#C992E6" stroke-width="2.2" stroke-linecap="round"/>
    <!-- fierce bone skull face -->
    <path d="M98,88 Q116,78 134,88 L128,114 Q116,120 104,114 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- slanted yellow predator eyes -->
    <polygon points="103,94 114,98 104,102" fill="#FFE66D" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="129,94 118,98 128,102" fill="#FFE66D" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="108" cy="98" r="1.6" fill="${INK}"/>
    <circle cx="124" cy="98" r="1.6" fill="${INK}"/>
    <!-- toothy grimace maw -->
    <path d="M106,109 L111,105 L116,110 L121,105 L126,109" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

    <!-- upper pair of arms crossing twin curved gleaming bone sabres above chest -->
    <path d="M88,124 L54,112 L48,136" fill="none" stroke="${INK}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M88,124 L54,112 L48,136" fill="none" stroke="#ECD8F5" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M144,124 L178,112 L184,136" fill="none" stroke="${INK}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M144,124 L178,112 L184,136" fill="none" stroke="#ECD8F5" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- upper-left gleaming curved bone sabre sweeping up-right -->
    <path d="M44,138 Q112,118 188,76 Q142,126 52,148 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M62,138 Q118,122 174,86" fill="none" stroke="#A7F3D0" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="48" cy="142" rx="8" ry="12" fill="#7D3C98" stroke="${INK}" stroke-width="2.2" transform="rotate(-18 48 142)"/>
    <!-- upper-right gleaming curved bone sabre sweeping up-left -->
    <path d="M188,138 Q120,118 44,76 Q90,126 180,148 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M170,138 Q114,122 58,86" fill="none" stroke="#A7F3D0" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="184" cy="142" rx="8" ry="12" fill="#7D3C98" stroke="${INK}" stroke-width="2.2" transform="rotate(18 184 142)"/>

    <!-- lower pair of arms crossing twin curved gleaming bone sabres across waist -->
    <path d="M92,150 L60,164 L54,186" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M92,150 L60,164 L54,186" fill="none" stroke="#E3CCF0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M140,150 L172,164 L178,186" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M140,150 L172,164 L178,186" fill="none" stroke="#E3CCF0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- lower-left gleaming curved bone sabre sweeping down-right -->
    <path d="M50,184 Q120,158 198,162 Q132,184 56,194 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M68,184 Q126,166 182,166" fill="none" stroke="#A7F3D0" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="52" cy="188" rx="7" ry="11" fill="#5B2373" stroke="${INK}" stroke-width="2.2" transform="rotate(-10 52 188)"/>
    <!-- lower-right gleaming curved bone sabre sweeping down-left -->
    <path d="M182,184 Q112,158 34,162 Q100,184 176,194 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M164,184 Q106,166 50,166" fill="none" stroke="#A7F3D0" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="180" cy="188" rx="7" ry="11" fill="#5B2373" stroke="${INK}" stroke-width="2.2" transform="rotate(10 180 188)"/>

    <!-- gleaming blade-crossing sparkles -->
    ${star(116, 118, 6.5, "#FFFFFF")}
    ${star(116, 166, 5.5, "#D1FAE5")}
    ${star(40, 74, 4.5, "#A7F3D0")}
    ${star(194, 74, 4.5, "#A7F3D0")}
  `,
  koDraw: () => `
    ${groundShadow(116, 232, 92, 9)}

    <!-- curled limp tail behind seated Swarmlord -->
    <path d="M74,202 Q36,204 28,182 Q24,168 38,170 Q44,174 42,184 Q50,192 78,190 Z" fill="#E3CCF0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>

    <!-- crooked seated Swarmlord torso and legs -->
    <g>
      <!-- splayed hind legs -->
      <path d="M88,188 L56,216 L76,228 L98,204 Z" fill="#E3CCF0" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M144,188 L176,216 L156,228 L134,204 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- spore chimneys crooked -->
      <path d="M84,132 L72,102 L90,112 Z" fill="#7D3C98" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M148,136 L160,104 L142,114 Z" fill="#7D3C98" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- slumped torso -->
      <path d="M88,134 L144,134 L148,206 L84,206 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M78,136 Q116,120 154,136 L144,158 Q116,148 88,158 Z" fill="#7D3C98" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M100,168 Q116,174 132,168 M98,182 Q116,188 134,182" fill="none" stroke="#9B55BC" stroke-width="2.2" stroke-linecap="round"/>

      <!-- all four empty arms dangling limply with open claws -->
      <path d="M86,142 L58,156 L50,174" fill="none" stroke="${INK}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M86,142 L58,156 L50,174" fill="none" stroke="#ECD8F5" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M146,142 L174,156 L182,174" fill="none" stroke="${INK}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M146,142 L174,156 L182,174" fill="none" stroke="#ECD8F5" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M90,164 L66,182 L68,196" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M90,164 L66,182 L68,196" fill="none" stroke="#E3CCF0" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M142,164 L166,182 L164,196" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M142,164 L166,182 L164,196" fill="none" stroke="#E3CCF0" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- tilted dazed head + giant cartoon bump + bandaid -->
      <g transform="translate(116 116) rotate(-8)">
        <path d="M-22,4 Q-32,-26 0,-32 Q32,-26 22,4 L10,-4 L0,-14 L-10,-4 Z" fill="#7D3C98" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        ${bump(10, -30, 14, 11)}
        ${bandaid(14, -32, 18)}
        <path d="M-18,-6 Q0,-16 18,-6 L12,18 Q0,24 -12,18 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <!-- big stunned X-eyes -->
        <circle cx="-7" cy="2" r="6" fill="#FFE66D" stroke="${INK}" stroke-width="2"/>
        <circle cx="8" cy="2" r="6" fill="#FFE66D" stroke="${INK}" stroke-width="2"/>
        ${xEye(-7, 2, 3.4, INK)}
        ${xEye(8, 2, 3.4, INK)}
        <!-- goofy wavy mouth and sticking-out tongue -->
        <path d="M-9,13 Q0,18 9,13" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M-1,15 Q3,24 8,17 Z" fill="#F472B6" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      </g>
      ${sweatDrop(148, 102, 0.85)}
    </g>

    <!-- dizzy stars strictly below y=56 -->
    ${dizzyOrbit(104, 72, 34, 8)}

    <!-- neat criss-cross heap of ALL 4 dropped gleaming bone sabres around his feet -->
    <!-- Sword 1: left-front sloping down-right -->
    <g transform="translate(56 210) rotate(14)">
      <path d="M-38,2 Q6,-12 50,-2 Q6,10 -38,6 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <ellipse cx="-38" cy="4" rx="6" ry="9" fill="#7D3C98" stroke="${INK}" stroke-width="2"/>
    </g>
    <!-- Sword 2: left-front crossing Sword 1 diagonally up-right -->
    <g transform="translate(68 206) rotate(-32)">
      <path d="M-34,2 Q6,-10 46,-2 Q6,10 -34,6 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <ellipse cx="-34" cy="4" rx="6" ry="9" fill="#5B2373" stroke="${INK}" stroke-width="2"/>
    </g>
    <!-- Sword 3: right-front sloping down-left -->
    <g transform="translate(174 210) rotate(-14)">
      <path d="M38,2 Q-6,-12 -50,-2 Q-6,10 38,6 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <ellipse cx="38" cy="4" rx="6" ry="9" fill="#7D3C98" stroke="${INK}" stroke-width="2"/>
    </g>
    <!-- Sword 4: right-front crossing Sword 3 diagonally up-left -->
    <g transform="translate(162 206) rotate(32)">
      <path d="M34,2 Q-6,-10 -46,-2 Q-6,10 34,6 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <ellipse cx="34" cy="4" rx="6" ry="9" fill="#5B2373" stroke="${INK}" stroke-width="2"/>
    </g>
    ${star(74, 198, 4.2, "#A7F3D0")}
    ${star(158, 198, 4.2, "#A7F3D0")}
  `,
};

const kroot = {
  idleBubble: "SNACK TIME",
  koBubble: "TOO SPICY!",
  victoryBubble: "TASTES GOOD",
  idleDraw: () => `
    ${groundShadow(116, 232, 58, 7.5)}

    <!-- spiky Kroot head and back quills sweeping left (clear of speech bubble) -->
    <g>
      <path d="M98,84 L58,64 L82,88 Z" fill="#556B3A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M96,92 L46,78 L78,98 Z" fill="#9E8255" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M94,102 L44,98 L76,110 Z" fill="#556B3A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M92,112 L48,116 L78,122 Z" fill="#7A6542" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M92,126 L56,136 L82,136 Z" fill="#556B3A" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    </g>

    <!-- tall spindly digitigrade olive-green bird legs -->
    <path d="M98,168 L82,196 L94,230 L104,230 L96,198 L112,172 Z" fill="#5D7841" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M122,168 L138,196 L128,230 L118,230 L124,198 L110,172 Z" fill="#6E8B4F" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- splayed three-toed avian feet -->
    <path d="M84,230 L108,230 L112,224 L96,226 Z" fill="#4B6234" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M118,230 L144,230 L140,224 L126,226 Z" fill="#4B6234" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <!-- leather shin wraps -->
    <rect x="86" y="206" width="12" height="8" rx="1" fill="#7A5230" stroke="${INK}" stroke-width="1.8" transform="rotate(-14 92 210)"/>
    <rect x="124" y="206" width="12" height="8" rx="1" fill="#7A5230" stroke="${INK}" stroke-width="1.8" transform="rotate(14 130 210)"/>

    <!-- lean hunched olive-green mercenary torso -->
    <path d="M92,108 L128,108 L134,174 L86,174 Z" fill="#6E8B4F" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- chest rib markings and ragged tribal leather harness -->
    <path d="M92,110 L130,152" stroke="#5C3C24" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M92,110 L130,152" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <rect x="116" y="138" width="12" height="14" rx="2" fill="#8C6239" stroke="${INK}" stroke-width="2"/>
    <!-- ragged loincloth + bone charms -->
    <path d="M84,166 L136,166 L132,190 L118,180 L108,194 L98,180 L86,188 Z" fill="#7A5230" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <rect x="92" y="170" width="4" height="10" rx="1" fill="#FFF9E6" stroke="${INK}" stroke-width="1.4"/>
    <rect x="122" y="170" width="4" height="10" rx="1" fill="#FFF9E6" stroke="${INK}" stroke-width="1.4"/>

    <!-- fierce bird-alien head and hooked beak -->
    <ellipse cx="110" cy="92" rx="19" ry="18" fill="#6E8B4F" stroke="${INK}" stroke-width="3.2"/>
    <!-- sharp hooked horn beak -->
    <path d="M124,84 L156,96 L148,106 L124,104 Z" fill="#463E35" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M124,96 L144,100" stroke="#7A6D5E" stroke-width="1.8" stroke-linecap="round"/>
    <!-- fierce glowing yellow bird eye and brow ridge -->
    <line x1="112" y1="81" x2="128" y2="87" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="120" cy="90" r="4.5" fill="#FFE66D" stroke="${INK}" stroke-width="2"/>
    <circle cx="121.5" cy="90" r="1.8" fill="${INK}"/>
    <!-- lower jaw quill tufts -->
    <path d="M110,108 L104,118 L116,112 Z" fill="#9E8255" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>

    <!-- raised right arm holding a cute crispy tiny drumstick -->
    <path d="M126,118 Q144,128 162,124" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M126,118 Q144,128 162,124" fill="none" stroke="#6E8B4F" stroke-width="4.5" stroke-linecap="round"/>
    <g transform="translate(168 112) rotate(-22)">
      <!-- white drumstick bone handle -->
      <rect x="-4" y="6" width="8" height="16" rx="2" fill="#FFF9E6" stroke="${INK}" stroke-width="2"/>
      <circle cx="-3" cy="22" r="3.5" fill="#FFF9E6" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="3" cy="22" r="3.5" fill="#FFF9E6" stroke="${INK}" stroke-width="1.8"/>
      <!-- plump roasted meat bulb -->
      <path d="M-11,2 Q-12,-14 0,-15 Q12,-14 11,2 Q8,10 0,10 Q-8,10 -11,2 Z" fill="#C86D2D" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M-5,-8 Q0,-12 5,-8" fill="none" stroke="#F0A55C" stroke-width="2.2" stroke-linecap="round"/>
    </g>

    <!-- long flintlock-style Kroot rifle braced diagonally across body -->
    <g transform="rotate(-8 118 156)">
      <!-- wooden stock and long barrel -->
      <path d="M22,162 L68,150 L118,150 L118,160 L66,162 L28,176 Z" fill="#7A4E2D" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="64" y="148" width="136" height="8" rx="1.5" fill="#4E555C" stroke="${INK}" stroke-width="2.4"/>
      <!-- brass barrel bands and flintlock hammer -->
      <rect x="108" y="147" width="7" height="10" fill="#D4A843" stroke="${INK}" stroke-width="1.8"/>
      <rect x="150" y="147" width="7" height="10" fill="#D4A843" stroke="${INK}" stroke-width="1.8"/>
      <path d="M84,148 L78,136 L88,138" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- hooked front rifle bayonet blade -->
      <path d="M196,154 L228,148 L212,164 L196,158 Z" fill="#CBD3DA" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M202,154 L220,151" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>
    </g>
    <!-- left hand gripping rifle forearm -->
    <path d="M92,126 Q78,146 92,156" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M92,126 Q78,146 92,156" fill="none" stroke="#6E8B4F" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="94" cy="156" r="5" fill="#6E8B4F" stroke="${INK}" stroke-width="2"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 232, 86, 8.5)}

    <!-- loose ruffled quills flying everywhere (strictly below y=62 and clear of bubble) -->
    <path d="M36,92 Q28,76 42,70 Q38,82 40,92 Z" fill="#556B3A" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M62,78 Q50,64 66,60 Q64,70 66,78 Z" fill="#9E8255" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M24,136 Q12,124 24,116 Q26,126 28,136 Z" fill="#7A6542" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M56,144 Q42,138 48,128 Q56,136 60,142 Z" fill="#556B3A" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M180,104 Q192,90 202,98 Q190,104 182,110 Z" fill="#9E8255" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M198,136 Q216,126 222,138 Q210,140 200,142 Z" fill="#556B3A" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M168,154 Q182,146 186,156 Q176,158 170,158 Z" fill="#7A6542" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- little flutter motion arcs -->
    <path d="M28,104 Q38,100 44,108 M188,120 Q198,116 206,122 M28,152 Q36,158 44,152" fill="none" stroke="#8C8375" stroke-width="1.8" stroke-linecap="round"/>

    <!-- dropped Kroot flintlock rifle on bottom-left -->
    <g transform="translate(56 218) rotate(-8)">
      <path d="M-42,0 L-10,-6 L10,-6 L10,2 L-12,4 L-38,12 Z" fill="#7A4E2D" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="-12" y="-8" width="60" height="7" rx="1" fill="#4E555C" stroke="${INK}" stroke-width="2"/>
      <path d="M46,-5 L62,-8 L54,2 Z" fill="#CBD3DA" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="58" cy="-14" r="4.5" fill="#E4E8EC" stroke="#7A828A" stroke-width="1.4"/>
    </g>

    <!-- dizzy slumped Kroot sprawled on the ground -->
    <g>
      <!-- splayed spindly bird legs -->
      <path d="M98,196 L72,216 L84,228" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M98,196 L72,216 L84,228" fill="none" stroke="#5D7841" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M132,196 L158,214 L148,228" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M132,196 L158,214 L148,228" fill="none" stroke="#6E8B4F" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- tilted torso and harness -->
      <path d="M92,136 L132,132 L138,198 L94,202 Z" fill="#6E8B4F" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M94,142 L134,178" stroke="#5C3C24" stroke-width="6" stroke-linecap="round"/>
      <path d="M88,188 L140,186 L136,204 L118,196 L104,206 L90,200 Z" fill="#7A5230" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      ${bandaid(104, 158, -24)}

      <!-- wildly ruffled remaining quills sticking straight out -->
      <path d="M98,108 L66,86 L88,114 Z" fill="#556B3A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M96,118 L58,116 L88,126 Z" fill="#9E8255" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M108,100 L96,74 L114,98 Z" fill="#7A6542" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>

      <!-- tilted dizzy bird head with gaping spicy beak + red heat puffs -->
      <g transform="translate(114 114) rotate(-10)">
        <ellipse cx="0" cy="0" rx="20" ry="18" fill="#6E8B4F" stroke="${INK}" stroke-width="3.2"/>
        <!-- wide gaping coughing beak -->
        <path d="M12,-10 L46,-16 L36,-2 L14,0 Z" fill="#463E35" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M14,4 L42,16 L32,20 L12,12 Z" fill="#463E35" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <!-- spicy glowing red-pink tongue sticking straight out! -->
        <path d="M18,2 Q38,2 48,8 Q38,14 20,10 Z" fill="#F05252" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <!-- tiny cartoon spicy flame puff shooting from mouth -->
        <path d="M48,2 Q58,-8 58,4 Q68,-2 62,10 Q52,14 48,2 Z" fill="#FF7B29" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="56" cy="5" r="3" fill="#FFE066"/>
        <!-- huge dizzy spiral bird eyes -->
        <circle cx="-2" cy="-3" r="7" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
        ${spiralEye(-2, -3, 4.8, INK)}
        <circle cx="11" cy="-4" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
        ${spiralEye(11, -4, 4, INK)}
      </g>
      ${sweatDrop(82, 102, 0.85)}

      <!-- one hand fanning open spicy mouth, one flopped on ground -->
      <path d="M128,146 Q150,144 152,124" fill="none" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M128,146 Q150,144 152,124" fill="none" stroke="#6E8B4F" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M96,154 Q76,174 62,190" fill="none" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M96,154 Q76,174 62,190" fill="none" stroke="#6E8B4F" stroke-width="4.2" stroke-linecap="round"/>
    </g>

    <!-- dizzy stars orbiting above (strictly below y=56) -->
    ${dizzyOrbit(114, 72, 34, 8)}

    <!-- dropped spicy drumstick bottom-right with a bite taken out and heat waves -->
    <g transform="translate(188 214) rotate(18)">
      <!-- heat steam waves indicating too spicy! -->
      <path d="M-8,-18 Q-12,-26 -6,-34 M4,-20 Q0,-28 6,-36" fill="none" stroke="#E0433E" stroke-width="2" stroke-linecap="round"/>
      <rect x="-24" y="-4" width="16" height="7" rx="2" fill="#FFF9E6" stroke="${INK}" stroke-width="2"/>
      <circle cx="-25" cy="-3.5" r="3" fill="#FFF9E6" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="-25" cy="2.5" r="3" fill="#FFF9E6" stroke="${INK}" stroke-width="1.8"/>
      <path d="M-10,-8 Q6,-18 18,-6 Q12,-2 16,6 Q18,12 6,14 Q-10,12 -10,-8 Z" fill="#C86D2D" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- red chili-pepper flecks -->
      <circle cx="0" cy="-4" r="1.8" fill="#E03A2E"/>
      <circle cx="6" cy="4" r="1.6" fill="#E03A2E"/>
    </g>
  `,
};

const monolith = {
  idleBubble: "ENTER PORTAL",
  koBubble: "NO WIFI...",
  victoryBubble: "DISINTEGRATED",
  idleDraw: () => `
    <!-- distant emerald hover shadow on ground -->
    <ellipse cx="118" cy="228" rx="76" ry="8" fill="rgba(34,32,29,0.14)"/>
    <ellipse cx="118" cy="214" rx="58" ry="8" fill="#34D399" opacity="0.38"/>
    <ellipse cx="118" cy="214" rx="34" ry="4.5" fill="#A7F3D0" opacity="0.55"/>
    <path d="M84,196 L78,214 M118,196 L118,216 M152,196 L158,214" stroke="#34D399" stroke-width="2" stroke-dasharray="3 3" opacity="0.7"/>

    <!-- faint neon-emerald energy tether beams to all four floating corner spires -->
    <line x1="36" y1="118" x2="80" y2="118" stroke="#34D399" stroke-width="2" stroke-dasharray="4 4"/>
    <line x1="200" y1="118" x2="156" y2="118" stroke="#34D399" stroke-width="2" stroke-dasharray="4 4"/>
    <line x1="32" y1="176" x2="58" y2="176" stroke="#34D399" stroke-width="2.2" stroke-dasharray="4 4"/>
    <line x1="204" y1="176" x2="178" y2="176" stroke="#34D399" stroke-width="2.2" stroke-dasharray="4 4"/>

    <!-- back-left floating crystal corner spire -->
    <g>
      <polygon points="36,92 46,114 36,136 26,114" fill="#1F2930" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="36,98 42,114 36,130 30,114" fill="#10B981" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="36,104 39,114 36,124 33,114" fill="#A7F3D0"/>
    </g>
    <!-- back-right floating crystal corner spire -->
    <g>
      <polygon points="200,92 210,114 200,136 190,114" fill="#1F2930" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="200,98 206,114 200,130 194,114" fill="#10B981" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="200,104 203,114 200,124 197,114" fill="#A7F3D0"/>
    </g>

    <!-- imposing hovering dark-obsidian truncated pyramid -->
    <!-- glowing floating emerald crown crystal cavity (tip at y=62, clear of speech bubble) -->
    <polygon points="118,62 132,78 118,92 104,78" fill="#10B981" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <polygon points="118,67 125,78 118,86 111,78" fill="#A7F3D0"/>
    ${star(118, 64, 4.5, "#D1FAE5")}

    <!-- outer pyramid 3D faces -->
    <!-- left shadowed obsidian face -->
    <polygon points="94,84 44,196 76,202 106,88" fill="#1F2930" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- right lighter bevel obsidian face -->
    <polygon points="142,84 192,196 160,202 130,88" fill="#37474F" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- main front dark-obsidian face -->
    <polygon points="94,84 142,84 164,202 72,202" fill="#2A363D" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- flat top collar rim -->
    <polygon points="90,82 146,82 140,92 96,92" fill="#455A64" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>

    <!-- neon-emerald geometric energy circuit channels -->
    <path d="M98,94 L82,198 M138,94 L154,198" stroke="#10B981" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M98,94 L82,198 M138,94 L154,198" stroke="#A7F3D0" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M104,104 H132 M100,114 H136" stroke="#34D399" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M74,148 H88 M148,148 H162" stroke="#34D399" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M58,164 L74,164 M162,164 L178,164" stroke="#10B981" stroke-width="2.4" stroke-linecap="round"/>

    <!-- corner mini gauss orb turrets -->
    <circle cx="80" cy="186" r="5" fill="#13261E" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="80" cy="186" r="2.6" fill="#4ADE80"/>
    <circle cx="156" cy="186" r="5" fill="#13261E" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="156" cy="186" r="2.6" fill="#4ADE80"/>

    <!-- glowing neon-emerald energy portal door (Eternity Gate) -->
    <path d="M96,198 L100,130 L118,120 L136,130 L140,198 Z" fill="#064E3B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M100,198 L104,134 L118,126 L132,134 L136,198 Z" fill="#10B981"/>
    <!-- swirling concentric energy portal vortex -->
    <ellipse cx="118" cy="164" rx="14" ry="26" fill="#34D399"/>
    <ellipse cx="118" cy="164" rx="9.5" ry="18" fill="#A7F3D0"/>
    <ellipse cx="118" cy="164" rx="5" ry="10" fill="#ECFDF5"/>
    <path d="M108,146 Q128,154 108,170 Q128,178 112,190" fill="none" stroke="#065F46" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>

    <!-- front-left floating crystal corner spire (larger foreground) -->
    <g>
      <polygon points="24,142 38,174 24,206 10,174" fill="#1F2930" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="24,150 32,174 24,198 16,174" fill="#34D399" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="24,158 28,174 24,190 20,174" fill="#ECFDF5"/>
      <path d="M16,214 H32" stroke="#34D399" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    <!-- front-right floating crystal corner spire (larger foreground) -->
    <g>
      <polygon points="212,142 226,174 212,206 198,174" fill="#1F2930" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="212,150 220,174 212,198 204,174" fill="#34D399" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="212,158 216,174 212,190 208,174" fill="#ECFDF5"/>
      <path d="M204,214 H220" stroke="#34D399" stroke-width="2.2" stroke-linecap="round"/>
    </g>

    ${star(140, 130, 4.5, "#D1FAE5")}
    ${star(96, 138, 4, "#A7F3D0")}
  `,
  koDraw: () => `
    ${groundShadow(116, 232, 92, 9)}

    <!-- smoke puffs rising strictly left of speech bubble -->
    <circle cx="54" cy="92" r="10" fill="#DDE2E8" stroke="#7A828A" stroke-width="1.8"/>
    <circle cx="40" cy="76" r="7.5" fill="#ECEFF3" stroke="#7A828A" stroke-width="1.6"/>
    <circle cx="64" cy="72" r="6" fill="#C9CFD6" stroke="#7A828A" stroke-width="1.5"/>

    <!-- back dirt crater rim -->
    <path d="M24,216 Q116,182 216,216 L222,232 L20,232 Z" fill="#A68966" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>

    <!-- crooked floating crystal spires scattered around crater -->
    <!-- Spire 1: tilted drifting left-high -->
    <g transform="translate(36 132) rotate(-28)">
      <polygon points="0,-24 11,0 0,24 -11,0" fill="#1F2930" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="0,-16 6,0 0,16 -6,0" fill="#4D7A68" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    </g>
    <!-- Spire 2: knocked crooked top-right (strictly below y=74) -->
    <g transform="translate(194 114) rotate(54)">
      <polygon points="0,-22 10,0 0,22 -10,0" fill="#1F2930" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="0,-14 5,0 0,14 -5,0" fill="#4D7A68" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    </g>

    <!-- Monolith pyramid tilted sideways crashed into the crater! -->
    <g transform="translate(116 156) rotate(32)">
      <!-- cracked askew crown crystal -->
      <g transform="translate(-8 -72) rotate(-22)">
        <polygon points="0,-18 12,0 0,14 -12,0" fill="#4D7A68" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M-4,-6 L4,2" stroke="#D1FAE5" stroke-width="1.6"/>
      </g>
      <!-- pyramid faces -->
      <polygon points="-22,-60 -66,46 -36,52 -10,-56" fill="#1F2930" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="22,-60 66,46 36,52 10,-56" fill="#37474F" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="-22,-60 22,-60 40,52 -40,52" fill="#2A363D" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="-26,-62 26,-62 20,-52 -20,-52" fill="#455A64" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- dim cracked emerald channels -->
      <path d="M-18,-50 L-32,48 M18,-50 L32,48" stroke="#4D7A68" stroke-width="2.8" stroke-linecap="round"/>

      <!-- big jagged crack lines splitting across obsidian armor -->
      <path d="M-36,-16 L-18,-2 L-28,12 L-10,24" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M36,-22 L20,-10 L32,4 L18,16" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-34,-15 L-18,-1 L-27,12" fill="none" stroke="#4ADE80" stroke-width="1.2" opacity="0.7"/>
      ${bandaid(-24, -24, -18)}

      <!-- emerald portal door buzzing sideways with glitch static lines! -->
      <path d="M-18,48 L-14,-16 L0,-24 L14,-16 L18,48 Z" fill="#13261E" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-14,48 L-10,-12 L0,-18 L10,-12 L14,48 Z" fill="#2D6A54"/>
      <path d="M-12,-4 H12 M-10,8 H10 M-14,20 H8 M-8,32 H14" stroke="#4ADE80" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M-6,-10 L8,0 L-6,12 L10,24 L-4,36" fill="none" stroke="#D1FAE5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <!-- foreground dirt crater lip overlapping crashed corner -->
    <path d="M22,224 Q64,202 108,216 Q152,200 194,218 Q214,210 226,226 Q180,238 118,236 Q56,238 22,224 Z" fill="#8C6D4F" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="64" cy="202" r="4" fill="#2A363D" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="176" cy="200" r="4.5" fill="#A68966" stroke="${INK}" stroke-width="1.8"/>

    <!-- Spire 3: stuck nose-down crooked in dirt left -->
    <g transform="translate(38 208) rotate(-142)">
      <polygon points="0,-24 11,0 0,24 -11,0" fill="#1F2930" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="0,-16 6,0 0,16 -6,0" fill="#4B5563" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    </g>
    <!-- Spire 4: tipped flat on dirt mound right -->
    <g transform="translate(202 212) rotate(78)">
      <polygon points="0,-24 11,0 0,24 -11,0" fill="#1F2930" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="0,-16 6,0 0,16 -6,0" fill="#4D7A68" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    </g>

    <!-- comic electric zap sparks off buzzing portal and spire -->
    <polygon points="154,174 164,162 160,174 170,170 158,184" fill="#FFE066" stroke="${INK}" stroke-width="1.6"/>
    <polygon points="196,136 206,128 202,138 212,136 200,148" fill="#FFE066" stroke="${INK}" stroke-width="1.4"/>

    <!-- tiny pure-shape broken signal icon with X (zero text!) -->
    <g transform="translate(174 84)" stroke-linecap="round">
      <path d="M-12,-4 Q0,-14 12,-4" fill="none" stroke="#64748B" stroke-width="2.2"/>
      <path d="M-8,2 Q0,-6 8,2" fill="none" stroke="#64748B" stroke-width="2.2"/>
      <circle cx="0" cy="7" r="2.2" fill="#64748B"/>
      <line x1="-8" y1="-10" x2="8" y2="9" stroke="#C8322B" stroke-width="2.6"/>
    </g>

    <!-- dizzy stars strictly below y=56 -->
    ${dizzyOrbit(94, 72, 32, 7.5)}
  `,
};

const gargant = {
  idleBubble: "BIGGEST BOSS",
  koBubble: "NEEDS TAPE!",
  victoryBubble: "DAKKA GOD!",
  idleDraw: () => `
    <!-- subtle horizon and fleeing stick-dots showing mountain-sized scale -->
    <line x1="12" y1="228" x2="228" y2="228" stroke="rgba(92,132,190,0.4)" stroke-width="1.5"/>
    ${groundShadow(116, 232, 84, 7)}
    <g fill="${INK}">
      <circle cx="24" cy="222" r="2"/><path d="M24,224 L24,230 M21,226 L27,225" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="212" cy="222" r="2"/><path d="M212,224 L212,230 M209,225 L215,224" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="224" cy="223" r="1.8"/><path d="M224,225 L224,230 M221,227 L227,226" stroke="${INK}" stroke-width="1.2"/>
    </g>

    <!-- billowing chimney smoke tucked strictly left of speech bubble (x<84) -->
    <circle cx="48" cy="54" r="9" fill="#E4E8EC" stroke="#7A828A" stroke-width="1.8"/>
    <circle cx="34" cy="40" r="7" fill="#EEF1F4" stroke="#7A828A" stroke-width="1.6"/>
    <circle cx="64" cy="64" r="7.5" fill="#DCE1E6" stroke="#7A828A" stroke-width="1.6"/>
    <circle cx="76" cy="56" r="6" fill="#E4E8EC" stroke="#7A828A" stroke-width="1.5"/>

    <!-- smoking chimney crown pipes rising behind head ridge -->
    <rect x="64" y="68" width="12" height="32" rx="2" fill="#5A6168" stroke="${INK}" stroke-width="2.6"/>
    <rect x="78" y="64" width="10" height="30" rx="2" fill="#6F7780" stroke="${INK}" stroke-width="2.4"/>
    <line x1="62" y1="73" x2="78" y2="73" stroke="${INK}" stroke-width="2.4"/>
    <line x1="76" y1="68" x2="90" y2="68" stroke="${INK}" stroke-width="2.2"/>

    <!-- massive stubby scrap-metal boots -->
    <rect x="58" y="206" width="42" height="24" rx="4" fill="#5A6168" stroke="${INK}" stroke-width="3.2"/>
    <rect x="62" y="214" width="34" height="14" rx="2" fill="#E8B931" stroke="${INK}" stroke-width="2.2"/>
    <rect x="130" y="206" width="42" height="24" rx="4" fill="#5A6168" stroke="${INK}" stroke-width="3.2"/>
    <rect x="134" y="214" width="34" height="14" rx="2" fill="#E8B931" stroke="${INK}" stroke-width="2.2"/>

    <!-- left multi-barrel Deffgun arm sticking left -->
    <g>
      <rect x="16" y="138" width="42" height="30" rx="4" fill="#C4322B" stroke="${INK}" stroke-width="3.2"/>
      <rect x="8" y="142" width="12" height="6" rx="1.5" fill="#464B52" stroke="${INK}" stroke-width="2"/>
      <rect x="8" y="150" width="12" height="6" rx="1.5" fill="#464B52" stroke="${INK}" stroke-width="2"/>
      <rect x="8" y="158" width="12" height="6" rx="1.5" fill="#464B52" stroke="${INK}" stroke-width="2"/>
      <path d="M28,168 Q26,184 40,188" fill="none" stroke="#4D4A44" stroke-width="6" stroke-linecap="round"/>
      <path d="M28,168 Q26,184 40,188" fill="none" stroke="#E8BF4A" stroke-width="3.2" stroke-dasharray="3.5 3.5" stroke-linecap="round"/>
    </g>

    <!-- absurdly chunky golden-yellow mountain-shaped scrap idol body -->
    <path d="M74,94 L156,94 L182,210 L48,210 Z" fill="#F0C42D" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- golden shading and highlight scrap panels -->
    <polygon points="146,96 156,96 180,208 158,208" fill="#D9A11E"/>
    <path d="M78,100 H148" stroke="#FFE68A" stroke-width="3" stroke-linecap="round"/>
    <!-- riveted red accent patch and Ork iron seam -->
    <rect x="148" y="114" width="18" height="22" rx="2" fill="#C4322B" stroke="${INK}" stroke-width="2.2" transform="rotate(10 157 125)"/>
    <path d="M56,192 H174" stroke="${INK}" stroke-width="2.2"/>
    <!-- crisp black and white Ork checkerboard waist strip -->
    ${checkerRect(56, 192, 12, 2, 9.5)}
    <rect x="56" y="192" width="114" height="19" fill="none" stroke="${INK}" stroke-width="2.4"/>

    <!-- grinning tusked face-belly gun built into the giant golden belly -->
    <!-- furious riveted brow plates and glowing red eyes -->
    <line x1="76" y1="126" x2="108" y2="136" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <line x1="154" y1="126" x2="122" y2="136" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="94" cy="138" r="6" fill="#2A0F0E" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="94" cy="138" r="3.4" fill="#FF3B30"/>
    <circle cx="136" cy="138" r="6" fill="#2A0F0E" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="136" cy="138" r="3.4" fill="#FF3B30"/>
    <!-- wide grinning iron tusked belly mouth -->
    <path d="M68,148 L162,148 L154,186 L76,186 Z" fill="#4A1214" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="74,184 82,164 90,184" fill="#FFF9E6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="140,184 148,164 156,184" fill="#FFF9E6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="80,148 88,160 96,148 134,148 142,160 150,148" fill="#FFF9E6" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- colossal belly-gun cannon barrel protruding from middle of grin! -->
    <rect x="98" y="156" width="34" height="22" rx="4" fill="#464B52" stroke="${INK}" stroke-width="3"/>
    <circle cx="115" cy="167" r="7.5" fill="#1F2429" stroke="#C4322B" stroke-width="2.4"/>
    <circle cx="115" cy="167" r="2.6" fill="#FF6B35"/>

    <!-- domed idol head atop mountain body + spiked crown (kept below y=66) -->
    <path d="M88,96 Q90,72 115,72 Q140,72 142,96 Z" fill="#7D868F" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M90,82 L94,68 L104,78 L115,64 L126,78 L136,68 L140,82 Z" fill="#F0C42D" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <rect x="98" y="84" width="12" height="6" fill="#FF3B30" stroke="${INK}" stroke-width="1.6"/>
    <rect x="120" y="84" width="12" height="6" fill="#FF3B30" stroke="${INK}" stroke-width="1.6"/>

    <!-- colossal snapping Mega-Klaw jutting right (below y=68) -->
    <rect x="164" y="128" width="24" height="26" rx="4" fill="#F0C42D" stroke="${INK}" stroke-width="3"/>
    ${checkerRect(166, 132, 2, 2, 9)}
    <rect x="166" y="132" width="18" height="18" fill="none" stroke="${INK}" stroke-width="2"/>
    <!-- upper and lower giant pincer blades -->
    <path d="M182,126 L194,86 L224,96 L204,108 L222,118 L192,130 Z" fill="#CBD3DA" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M186,144 L224,142 L208,162 L182,154 Z" fill="#B6C0C9" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <circle cx="188" cy="138" r="5" fill="#5A6168" stroke="${INK}" stroke-width="2.2"/>
    <path d="M220,84 Q232,96 230,114 M228,132 Q232,148 222,158" fill="none" stroke="#7A828A" stroke-width="2" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 232, 98, 9.5)}

    <!-- billowing smoke puffs from crooked chimneys (strictly left of speech bubble) -->
    <circle cx="44" cy="96" r="10" fill="#DDE2E8" stroke="#7A828A" stroke-width="1.8"/>
    <circle cx="28" cy="80" r="8" fill="#ECEFF3" stroke="#7A828A" stroke-width="1.6"/>
    <circle cx="58" cy="76" r="7" fill="#C9CFD6" stroke="#7A828A" stroke-width="1.6"/>
    <circle cx="40" cy="60" r="5.5" fill="#EEF1F4" stroke="#7A828A" stroke-width="1.4"/>

    <!-- crooked smoking iron chimneys poking left -->
    <g transform="translate(64 134) rotate(-52)">
      <rect x="-8" y="-34" width="12" height="32" rx="2" fill="#5A6168" stroke="${INK}" stroke-width="2.6"/>
      <rect x="6" y="-28" width="10" height="28" rx="2" fill="#6F7780" stroke="${INK}" stroke-width="2.4"/>
      <line x1="-10" y1="-28" x2="6" y2="-28" stroke="${INK}" stroke-width="2.2"/>
    </g>

    <!-- limp Mega-Klaw flopped backward on top right (strictly below y=78) -->
    <g transform="translate(154 114) rotate(-32)">
      <rect x="-8" y="-12" width="22" height="24" rx="4" fill="#F0C42D" stroke="${INK}" stroke-width="2.8"/>
      <path d="M12,-14 L44,-22 L32,-2 L46,8 L14,12 Z" fill="#CBD3DA" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    </g>

    <!-- giant oil splat underneath tipped-over scrap belly -->
    <ellipse cx="118" cy="222" rx="68" ry="11" fill="#3B3935" stroke="${INK}" stroke-width="2"/>

    <!-- tipped-over chunky golden Gargant rolled onto its round scrap belly -->
    <g>
      <!-- massive rounded golden body resting heavily across floor -->
      <path d="M52,188 Q52,118 118,116 Q182,118 188,186 Q186,216 118,218 Q54,216 52,188 Z" fill="#F0C42D" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- checkerboard panel strip warped across side -->
      ${checkerRect(142, 148, 3, 4, 9.5)}
      <rect x="142" y="148" width="28.5" height="38" fill="none" stroke="${INK}" stroke-width="2.2"/>
      <!-- riveted red patch + bandaid slapped across dented belly -->
      <rect x="64" y="138" width="18" height="16" rx="2" fill="#C4322B" stroke="${INK}" stroke-width="2" transform="rotate(-16 73 146)"/>
      ${bandaid(152, 128, 22)}

      <!-- sideways stubby scrap boots poking helplessly up-right -->
      <rect x="184" y="136" width="32" height="22" rx="4" fill="#5A6168" stroke="${INK}" stroke-width="3" transform="rotate(-24 200 147)"/>
      <rect x="188" y="166" width="34" height="22" rx="4" fill="#5A6168" stroke="${INK}" stroke-width="3" transform="rotate(14 205 177)"/>

      <!-- grinning tusked face-belly gun knocked sideways with X-eyes! -->
      <circle cx="96" cy="150" r="8" fill="#2A0F0E" stroke="${INK}" stroke-width="2"/>
      ${xEye(96, 150, 4.4, "#FF6B5E")}
      <circle cx="128" cy="152" r="8" fill="#2A0F0E" stroke="${INK}" stroke-width="2"/>
      ${xEye(128, 152, 4.4, "#FF6B5E")}
      <!-- crooked mouth with bent belly gun drooping onto dirt -->
      <path d="M78,166 L142,172 L134,198 L80,192 Z" fill="#4A1214" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <polygon points="84,192 90,178 96,193" fill="#FFF9E6" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="122,196 128,182 134,197" fill="#FFF9E6" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- droopy bent belly-gun barrel -->
      <g transform="translate(106 184) rotate(22)">
        <rect x="-12" y="-8" width="26" height="18" rx="3" fill="#464B52" stroke="${INK}" stroke-width="2.6"/>
        <circle cx="2" cy="1" r="5" fill="#1F2429" stroke="#C4322B" stroke-width="2"/>
      </g>

      <!-- crooked cracked idol head dome + slipped crown + bump -->
      <g transform="translate(66 130) rotate(-36)">
        <path d="M-24,14 Q-22,-10 0,-10 Q22,-10 24,14 Z" fill="#7D868F" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
        ${xEye(-8, 2, 3.2, "#FF6B5E")}
        ${xEye(8, 2, 3.2, "#FF6B5E")}
        <!-- slipped crooked crown -->
        <path d="M-22,-4 L-18,-18 L-8,-8 L0,-22 L8,-8 L18,-18 L22,-4 Z" fill="#F0C42D" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" transform="rotate(-14 0 -10)"/>
      </g>
      ${bump(98, 114, 13, 10)}

      <!-- belly-crack seam leaking coil spring, gears, and hex bolts -->
      <path d="M74,202 L92,208 L112,200 L132,210 L152,204" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M104,206 Q98,216 108,216 Q116,216 110,224 Q104,228 116,228" fill="none" stroke="#8C949C" stroke-width="2.4" stroke-linecap="round"/>
    </g>

    <!-- spilled gears and hex bolts scattered across foreground -->
    ${gear(64, 218, 9.5, 6, "#9AA3AB")}
    ${gear(168, 220, 8.5, 6, "#B8C0C8")}
    ${hexBolt(42, 226, -16)}
    ${hexBolt(140, 226, 22)}
    ${hexBolt(198, 222, -32)}
    <circle cx="86" cy="224" r="3" fill="#B8C0C8" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="122" cy="226" r="2.6" fill="#7D868F" stroke="${INK}" stroke-width="1.4"/>

    <!-- dizzy stars strictly below y=56 -->
    ${dizzyOrbit(114, 72, 34, 8)}
  `,
};

export const XENOS_LEGIONS_DOODLES = {
  squighog,
  swarmlord,
  kroot,
  monolith,
  gargant,
};
