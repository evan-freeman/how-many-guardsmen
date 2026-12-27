// Bespoke Napkin / Flork sock-puppet doodles for expanded Xenos rosters.
// No text elements inside idleDraw/koDraw so Side B horizontal flips stay clean.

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

const ghaz = {
  idleBubble: "PROPA KRUMPIN",
  koBubble: "STILL GREEN",
  victoryBubble: "WAAAGH BOSS!",
  idleDraw: () => `
    ${groundShadow(116, 234, 86, 9)}
    <!-- billowing exhaust smoke tucked safely left of speech bubble -->
    <circle cx="38" cy="60" r="8" fill="#E4E8EC" stroke="#7A828A" stroke-width="1.8"/>
    <circle cx="28" cy="46" r="6" fill="#EDF0F3" stroke="#7A828A" stroke-width="1.6"/>
    <circle cx="52" cy="70" r="6.5" fill="#DCE1E6" stroke="#7A828A" stroke-width="1.6"/>
    <!-- twin iron exhaust pipes behind left shoulder -->
    <rect x="48" y="76" width="12" height="32" rx="2" fill="#5A6168" stroke="${INK}" stroke-width="3"/>
    <rect x="62" y="82" width="11" height="28" rx="2" fill="#6F7780" stroke="${INK}" stroke-width="2.8"/>
    <line x1="46" y1="80" x2="62" y2="80" stroke="${INK}" stroke-width="2.8"/>
    <line x1="60" y1="86" x2="75" y2="86" stroke="${INK}" stroke-width="2.6"/>
    <!-- stubby mega-armour boots -->
    <rect x="62" y="206" width="36" height="26" rx="5" fill="#3A3D42" stroke="${INK}" stroke-width="3.6"/>
    <rect x="112" y="206" width="36" height="26" rx="5" fill="#3A3D42" stroke="${INK}" stroke-width="3.6"/>
    <rect x="66" y="220" width="28" height="10" rx="2" fill="#9AA3AB" stroke="${INK}" stroke-width="2"/>
    <rect x="116" y="220" width="28" height="10" rx="2" fill="#9AA3AB" stroke="${INK}" stroke-width="2"/>
    <!-- smoking dakka gun arm sticking left (Mork's Roarer) -->
    <g transform="rotate(8 36 174)">
      <rect x="12" y="154" width="44" height="30" rx="4" fill="#B8352C" stroke="${INK}" stroke-width="3.4"/>
      <rect x="8" y="158" width="12" height="7" rx="2" fill="#464B52" stroke="${INK}" stroke-width="2.4"/>
      <rect x="8" y="167" width="12" height="7" rx="2" fill="#464B52" stroke="${INK}" stroke-width="2.4"/>
      <rect x="8" y="176" width="12" height="7" rx="2" fill="#464B52" stroke="${INK}" stroke-width="2.4"/>
      <!-- brass bullet belt -->
      <path d="M28,184 Q24,200 36,204 Q48,206 54,192" fill="none" stroke="#4D4A44" stroke-width="8" stroke-linecap="round"/>
      <path d="M28,184 Q24,200 36,204 Q48,206 54,192" fill="none" stroke="#E8BF4A" stroke-width="4.5" stroke-dasharray="4 4" stroke-linecap="round"/>
      <circle cx="4" cy="160" r="5" fill="#E6E9EC" stroke="#7A828A" stroke-width="1.6"/>
      <circle cx="6" cy="148" r="4" fill="#F0F2F4" stroke="#7A828A" stroke-width="1.4"/>
    </g>
    <!-- absurdly wide boxy mega-armour torso -->
    <path d="M46,104 L162,104 L154,212 L54,212 Z" fill="#2A2A2E" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <!-- crisp black & white Goff checkerboard chest plates -->
    ${checkerRect(58, 152, 8, 4, 11)}
    <rect x="58" y="152" width="88" height="44" fill="none" stroke="${INK}" stroke-width="2.6"/>
    <!-- red iron belt & Ork boss buckle -->
    <rect x="54" y="194" width="100" height="14" rx="2" fill="#C4322B" stroke="${INK}" stroke-width="2.8"/>
    <polygon points="104,191 116,201 104,211 92,201" fill="#F6F2E7" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="104" cy="201" r="2.6" fill="${INK}"/>
    <!-- left colossal pauldron with spikes & checkers -->
    <path d="M24,142 Q26,98 68,94 L72,154 L26,154 Z" fill="#3A3D42" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    ${checkerRect(34, 118, 3, 2, 10)}
    <rect x="34" y="118" width="30" height="20" fill="none" stroke="${INK}" stroke-width="2"/>
    <polygon points="34,102 22,82 46,96" fill="#D5DCE2" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <polygon points="48,96 46,72 60,94" fill="#D5DCE2" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- right colossal pauldron with bull horn -->
    <path d="M138,94 Q178,98 180,142 L176,154 L134,154 Z" fill="#3A3D42" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    ${checkerRect(142, 118, 3, 2, 10)}
    <rect x="142" y="118" width="30" height="20" fill="none" stroke="${INK}" stroke-width="2"/>
    <polygon points="154,96 158,74 166,98" fill="#D5DCE2" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <polygon points="168,104 182,86 176,112" fill="#D5DCE2" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- armored collar & angry Ork boss head -->
    <path d="M70,96 L136,96 L132,148 L74,148 Z" fill="#464B52" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- Ork face tucked deep in cowl -->
    <rect x="80" y="102" width="46" height="36" rx="6" fill="#5CA441" stroke="${INK}" stroke-width="2.8"/>
    <!-- riveted steel skull plate -->
    <path d="M80,104 L106,104 L100,116 L80,114 Z" fill="#B8C0C8" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="86" cy="109" r="1.4" fill="${INK}"/>
    <circle cx="96" cy="109" r="1.4" fill="${INK}"/>
    <!-- furious sloping brows + glowing red eyes -->
    <line x1="82" y1="115" x2="100" y2="122" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    <line x1="124" y1="115" x2="106" y2="122" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    <circle cx="92" cy="124" r="4.5" fill="#2A0F0E"/>
    <circle cx="92" cy="124" r="2.8" fill="#FF3B30"/>
    <circle cx="114" cy="124" r="5" fill="#8C949C" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="114" cy="124" r="2.6" fill="#FF3B30"/>
    <!-- giant bolted steel jaw-plate -->
    <path d="M72,130 L134,130 L128,158 L78,158 Z" fill="#A9B3BC" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <polygon points="82,130 90,116 95,130" fill="#FFF9E6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <polygon points="111,130 116,116 124,130" fill="#FFF9E6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M84,137 H122 M86,149 H120" stroke="#4D545C" stroke-width="2.2"/>
    <path d="M90,137 V149 M103,137 V149 M116,137 V149" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="78" cy="136" r="2" fill="${INK}"/>
    <circle cx="128" cy="136" r="2" fill="${INK}"/>
    <!-- colossal snapping Gork's Klaw raised high-right (below y=56) -->
    <path d="M162,140 Q174,130 176,118" fill="none" stroke="#C4322B" stroke-width="4" stroke-linecap="round"/>
    <rect x="160" y="114" width="22" height="24" rx="4" fill="#E6B43C" stroke="${INK}" stroke-width="3"/>
    <path d="M162,120 L180,132 M162,130 L172,138" stroke="${INK}" stroke-width="3"/>
    <!-- upper twin snapping blades -->
    <path d="M174,114 L182,76 L216,86 L194,96 L214,104 L186,118 Z" fill="#CBD3DA" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- lower opposing blade -->
    <path d="M180,130 L218,128 L204,146 L176,142 Z" fill="#B6C0C9" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <circle cx="180" cy="124" r="5" fill="#5A6168" stroke="${INK}" stroke-width="2.4"/>
    <!-- snappy motion arcs -->
    <path d="M214,76 Q226,88 224,106 M222,120 Q226,134 216,144" fill="none" stroke="#7A828A" stroke-width="2" stroke-linecap="round"/>
    <!-- tiny green Makari grot waving checkerboard banner -->
    <g>
      <line x1="220" y1="230" x2="220" y2="146" stroke="#6B4A2E" stroke-width="3.4" stroke-linecap="round"/>
      <polygon points="220,140 216,148 224,148" fill="#D5DCE2" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <g>
        <rect x="188" y="150" width="32" height="24" fill="#F6F2E7" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        ${checkerRect(188, 150, 4, 3, 8)}
        <rect x="188" y="150" width="32" height="24" fill="none" stroke="${INK}" stroke-width="2.6"/>
      </g>
      <!-- Makari ears + green body -->
      <path d="M184,200 L166,188 Q174,202 184,206 Z" fill="#82C65E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M206,200 L220,186 Q216,200 206,206 Z" fill="#82C65E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M182,233 Q182,190 195,188 Q208,190 208,233 Z" fill="#82C65E" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="190" cy="200" r="4.5" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="201" cy="200" r="4.5" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="191.5" cy="200" r="1.8" fill="${INK}"/>
      <circle cx="202.5" cy="200" r="1.8" fill="${INK}"/>
      <path d="M187,212 Q195,220 203,212" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M205,212 Q215,204 220,198" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 92, 10)}
    <!-- knocked-back tilted Ghazghkull -->
    <g transform="rotate(-14 96 226)">
      <!-- billowing smoke puffs from crooked stacks -->
      <circle cx="48" cy="74" r="9" fill="#E4E8EC" stroke="#7A828A" stroke-width="1.8"/>
      <circle cx="34" cy="64" r="6.5" fill="#EEF1F4" stroke="#7A828A" stroke-width="1.6"/>
      <rect x="46" y="84" width="12" height="30" rx="2" fill="#5A6168" stroke="${INK}" stroke-width="3" transform="rotate(-10 52 99)"/>
      <rect x="62" y="88" width="11" height="28" rx="2" fill="#6F7780" stroke="${INK}" stroke-width="2.8"/>
      <!-- splayed boots (left raised off ground) -->
      <rect x="54" y="200" width="36" height="24" rx="5" fill="#3A3D42" stroke="${INK}" stroke-width="3.6" transform="rotate(14 72 212)"/>
      <rect x="114" y="208" width="36" height="24" rx="5" fill="#3A3D42" stroke="${INK}" stroke-width="3.6"/>
      <!-- mega torso -->
      <path d="M46,108 L158,108 L150,214 L54,214 Z" fill="#2A2A2E" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      ${checkerRect(58, 154, 8, 4, 10.5)}
      <rect x="58" y="154" width="84" height="42" fill="none" stroke="${INK}" stroke-width="2.6"/>
      <rect x="54" y="196" width="96" height="13" rx="2" fill="#C4322B" stroke="${INK}" stroke-width="2.6"/>
      <!-- askew pauldrons -->
      <path d="M26,144 Q28,102 68,98 L72,156 L28,156 Z" fill="#3A3D42" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      ${checkerRect(34, 120, 3, 2, 10)}
      <path d="M136,100 Q174,104 176,146 L172,158 L132,158 Z" fill="#3A3D42" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      ${checkerRect(140, 122, 3, 2, 10)}
      <!-- head cowl + huge cartoon bump & bandaid -->
      <path d="M72,98 L134,98 L130,150 L76,150 Z" fill="#464B52" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      ${bump(104, 92, 17, 12)}
      ${bandaid(112, 88, 18)}
      <rect x="82" y="106" width="44" height="36" rx="6" fill="#5CA441" stroke="${INK}" stroke-width="2.8"/>
      <!-- dazed xEye + bionic spiralEye -->
      <circle cx="94" cy="122" r="7.5" fill="#F6F2E7" stroke="${INK}" stroke-width="2"/>
      ${xEye(94, 122, 4.4, "#A61E1E")}
      <circle cx="115" cy="122" r="7.5" fill="#B8C0C8" stroke="${INK}" stroke-width="2"/>
      ${spiralEye(115, 122, 5.2, "#8C1C13")}
      <!-- lolling tongue in open mouth -->
      <path d="M88,136 Q104,152 120,136 Z" fill="#4E1614" stroke="${INK}" stroke-width="2.4"/>
      <path d="M100,141 Q106,156 114,144 Z" fill="#F08090" stroke="${INK}" stroke-width="2"/>
      <!-- giant steel jaw-plate hanging crooked off one bolt -->
      <g transform="translate(78 142) rotate(24)">
        <path d="M0,-4 L58,-4 L52,22 L4,22 Z" fill="#A9B3BC" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M10,3 H48 M12,13 H46" stroke="#4D545C" stroke-width="2"/>
        <path d="M16,3 V13 M28,3 V13 M40,3 V13" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="4" cy="2" r="2.2" fill="${INK}"/>
      </g>
      <!-- limp drooping Gork's Klaw -->
      <g transform="translate(154 148) rotate(56)">
        <rect x="0" y="-10" width="20" height="22" rx="4" fill="#E6B43C" stroke="${INK}" stroke-width="2.8"/>
        <path d="M18,-10 L48,-20 L38,0 L50,8 L18,12 Z" fill="#CBD3DA" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      </g>
    </g>
    <!-- dropped bent dakka gun on left -->
    <g transform="translate(12 204) rotate(-12)">
      <rect x="0" y="0" width="40" height="22" rx="4" fill="#B8352C" stroke="${INK}" stroke-width="3.2"/>
      <rect x="-6" y="4" width="10" height="14" rx="2" fill="#464B52" stroke="${INK}" stroke-width="2.2"/>
      <path d="M-2,-4 Q-10,-16 -2,-26" fill="none" stroke="#8C8375" stroke-width="2.2" stroke-dasharray="3 3" stroke-linecap="round"/>
    </g>
    <!-- dizzy orbit strictly below y=56 -->
    ${dizzyOrbit(84, 70, 34, 8)}
    <!-- nervous Makari poking Ghaz with a twig -->
    <g>
      <line x1="224" y1="230" x2="212" y2="146" stroke="#6B4A2E" stroke-width="3.2" stroke-linecap="round"/>
      <g transform="rotate(-14 212 152)">
        <rect x="184" y="150" width="28" height="21" fill="#F6F2E7" stroke="${INK}" stroke-width="2.4"/>
        ${checkerRect(184, 150, 4, 3, 7)}
        <rect x="184" y="150" width="28" height="21" fill="none" stroke="${INK}" stroke-width="2.4"/>
      </g>
      <!-- Makari peeking anxiously -->
      <path d="M186,204 L170,210 Q176,220 186,216 Z" fill="#77B657" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M210,204 L224,208 Q218,218 210,216 Z" fill="#77B657" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M186,234 Q186,192 198,190 Q210,192 210,234 Z" fill="#82C65E" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="193" cy="204" r="5" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
      <circle cx="203" cy="204" r="5" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
      <circle cx="191.5" cy="204" r="1.8" fill="${INK}"/>
      <circle cx="201.5" cy="204" r="1.8" fill="${INK}"/>
      <path d="M192,217 Q198,213 204,217" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      ${sweatDrop(222, 184, 0.78)}
      <!-- nervous poke stick reaching toward Ghaz's rib -->
      <line x1="186" y1="208" x2="150" y2="196" stroke="#7A5636" stroke-width="3" stroke-linecap="round"/>
      <path d="M146,190 L141,185 M144,199 L138,200 M148,205 L144,211" stroke="#7A828A" stroke-width="1.8" stroke-linecap="round"/>
    </g>
  `,
};

const carnifex = {
  idleBubble: "DISTRACTION!",
  koBubble: "BUG SPLAT...",
  victoryBubble: "CRUNCHED!",
  idleDraw: () => `
    ${groundShadow(116, 234, 82, 9)}
    <!-- sweeping spiked beetle tail -->
    <path d="M56,192 Q20,206 16,174 Q14,154 28,158 Q36,160 34,174 Q36,184 56,176" fill="#ECD8F5" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <polygon points="16,162 8,148 24,156" fill="#9B55BC" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <!-- back-left upper scything claw -->
    <path d="M108,108 L138,68 Q182,66 206,96 Q174,80 144,92 L122,120 Z" fill="#8E44AD" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M142,74 Q174,72 194,88" fill="none" stroke="#F6EEFA" stroke-width="2.6" stroke-linecap="round"/>
    <!-- dorsal bio-chimneys -->
    <path d="M62,110 L54,84 L68,90 Z M80,100 L76,72 L92,84 Z M100,98 L100,72 L114,88 Z" fill="#9B55BC" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- stout bone-lavender hind legs -->
    <path d="M58,186 L46,232 L78,232 L82,190 Z" fill="#E3CCF0" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M102,190 L98,232 L130,232 L126,190 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M46,232 L62,222 L78,232 Z M98,232 L114,222 L130,232 Z" fill="#7D3C98" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <!-- hulking bone-cream lower belly -->
    <path d="M48,154 Q88,214 148,194 Q158,152 132,124 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- layered purple armadillo carapace shell -->
    <path d="M40,168 Q46,96 118,92 Q156,96 168,144 L132,158 Q92,136 52,182 Z" fill="#8E44AD" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M68,108 Q84,132 76,162 M96,96 Q110,122 106,148 M124,96 Q134,118 134,142" fill="none" stroke="#5A2570" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M58,116 Q96,98 140,104" fill="none" stroke="#C992E6" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
    <!-- back lower scything claw -->
    <path d="M138,162 L172,172 Q204,186 218,214 Q188,196 162,188 L134,180 Z" fill="#A059C0" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M168,176 Q192,188 206,204" fill="none" stroke="#F6EEFA" stroke-width="2.2" stroke-linecap="round"/>
    <!-- hulking beetle-ram head -->
    <path d="M118,128 Q154,108 186,140 L176,178 Q144,186 122,166 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <!-- curved purple ram-horn crest -->
    <path d="M112,132 Q144,96 196,120 Q168,128 158,144 Q138,136 122,148 Z" fill="#8E44AD" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M132,120 Q158,110 180,118" fill="none" stroke="#D2A2EA" stroke-width="2.4" stroke-linecap="round"/>
    <!-- fierce yellow mantis eyes -->
    <circle cx="148" cy="146" r="8.5" fill="#FFE66D" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="169" cy="148" r="7.5" fill="#FFE66D" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="151" cy="146" r="3" fill="${INK}"/>
    <circle cx="171" cy="148" r="2.6" fill="${INK}"/>
    <!-- roaring jaw + bio-drool -->
    <path d="M134,164 L144,174 L152,164 L160,174 L168,162 L176,168" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M158,175 Q162,184 158,187 Q154,184 158,175 Z" fill="#B5E48C" stroke="${INK}" stroke-width="1.4"/>
    <!-- two huge sweeping curved ivory tusks -->
    <path d="M136,160 Q176,178 204,152 Q188,186 142,174 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M168,158 Q194,164 214,142 Q204,172 174,170 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- front upper oversized scything claw -->
    <path d="M116,138 L156,104 Q198,98 228,128 Q196,112 162,126 L128,152 Z" fill="#7D3C98" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M158,110 Q192,106 214,120" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
    <!-- front lower oversized scything claw -->
    <path d="M108,184 L154,196 Q196,208 226,232 Q188,220 150,214 L106,202 Z" fill="#7D3C98" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M152,201 Q186,210 208,222" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
    <!-- subtle slash arcs -->
    <path d="M214,88 Q224,98 222,110 M228,116 Q234,126 230,138" fill="none" stroke="#7A828A" stroke-width="1.8" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 92, 10)}
    <!-- broken tusk lying beside purple splat -->
    <ellipse cx="204" cy="228" rx="18" ry="5" fill="#C792E0" stroke="#763896" stroke-width="1.8"/>
    <g transform="translate(206 218) rotate(22)">
      <path d="M-12,4 Q2,-8 14,4 Q2,8 -12,4 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    </g>
    <!-- wiggle arcs showing helpless upside-down beetle flailing -->
    <path d="M58,92 Q50,104 54,116 M86,84 Q78,94 82,104 M142,84 Q152,94 148,104 M176,98 Q186,110 180,122" fill="none" stroke="#7A828A" stroke-width="2" stroke-linecap="round"/>
    <!-- 4 flailing scything claws + 2 stubby legs sticking straight UP -->
    <path d="M72,158 L54,104 Q66,86 80,102 L82,156 Z" fill="#8E44AD" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M98,154 L94,94 Q108,82 118,102 L112,156 Z" fill="#7D3C98" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M128,154 L138,94 Q156,88 158,108 L142,158 Z" fill="#8E44AD" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M150,164 L174,108 Q192,108 188,128 L162,168 Z" fill="#7D3C98" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- tiny stubby wiggling belly legs -->
    <path d="M84,162 L76,128 L90,126 M120,162 L126,128 L138,132" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- upside-down rounded purple carapace resting on the floor -->
    <path d="M36,184 Q42,232 118,234 Q188,232 194,186 L160,174 L68,174 Z" fill="#8E44AD" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M74,184 Q78,218 72,228 M116,186 Q116,220 116,232 M156,184 Q152,216 158,228" fill="none" stroke="#5A2570" stroke-width="2.6" stroke-linecap="round"/>
    <!-- cracked shell + bandaid -->
    <path d="M82,212 L94,206 L90,220" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    ${bandaid(132, 212, -16)}
    <!-- exposed pale ribbed belly facing UP -->
    <path d="M44,184 Q114,140 184,186 Q116,204 44,184 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M78,166 Q116,174 152,166 M66,178 Q116,188 164,178" fill="none" stroke="#C5A3D8" stroke-width="2.4" stroke-linecap="round"/>
    <!-- big shiny PURPLE cartoon bump popping straight up off its belly -->
    <path d="M98,158 Q96,126 116,124 Q136,126 134,158 Z" fill="#A855F7" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <ellipse cx="116" cy="136" rx="10" ry="6" fill="#C084FC" opacity="0.75"/>
    <path d="M108,136 Q114,130 122,134" fill="none" stroke="#F5E8FF" stroke-width="2.2" stroke-linecap="round"/>
    <!-- limp tail curled on left -->
    <path d="M46,198 Q18,214 22,188" fill="none" stroke="#ECD8F5" stroke-width="8" stroke-linecap="round"/>
    <path d="M46,198 Q18,214 22,188" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    <!-- upside-down beetle head flopped on right -->
    <g transform="translate(174 176) rotate(24)">
      <ellipse cx="0" cy="0" rx="28" ry="20" fill="#ECD8F5" stroke="${INK}" stroke-width="3.6"/>
      <path d="M-24,4 Q0,26 24,4" fill="#8E44AD" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <circle cx="-8" cy="-4" r="7.5" fill="#FFE66D" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="10" cy="-4" r="7" fill="#FFE66D" stroke="${INK}" stroke-width="2.4"/>
      ${xEye(-8, -4, 4, INK)}
      ${xEye(10, -4, 3.8, INK)}
      <!-- dangling tongue -->
      <path d="M2,-16 Q8,-28 16,-22 Q18,-14 6,-12" fill="#F08090" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- one surviving tusk -->
      <path d="M16,6 Q32,12 36,-4 Q32,16 14,14 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    </g>
    <!-- dizzy orbit strictly below y=56 -->
    ${dizzyOrbit(114, 72, 38, 8.5)}
  `,
};

const hierophant = {
  idleBubble: "BIGGEST BUG",
  koBubble: "NEED RAID...",
  victoryBubble: "BIOMASS FULL",
  idleDraw: () => `
    <!-- low ground horizon line with tiny fleeing Guardsmen silhouette dots for absurd scale -->
    <line x1="12" y1="228" x2="228" y2="228" stroke="rgba(92,132,190,0.4)" stroke-width="1.5"/>
    ${groundShadow(110, 232, 84, 6)}
    <g fill="${INK}">
      <circle cx="54" cy="222" r="2.2"/><path d="M54,224 L54,230 M51,226 L57,225" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="96" cy="221" r="2.2"/><path d="M96,223 L96,230 M93,225 L99,224" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="118" cy="223" r="2"/><path d="M118,225 L118,231 M115,227 L121,226" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="164" cy="222" r="2.2"/><path d="M164,224 L164,230 M161,225 L167,226" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="204" cy="222" r="2.2"/><path d="M204,224 L204,230 M201,225 L207,223" stroke="${INK}" stroke-width="1.4"/>
    </g>
    <!-- 4 colossal spindly needle-legs arching high from body -->
    <!-- far-back left leg -->
    <path d="M78,128 L38,108 L18,230" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M78,128 L38,108 L18,230" fill="none" stroke="#8E44AD" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- mid-left leg -->
    <path d="M88,134 L62,126 L44,232" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M88,134 L62,126 L44,232" fill="none" stroke="#ECD8F5" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- far-back right leg -->
    <path d="M132,128 L174,114 L190,230" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M132,128 L174,114 L190,230" fill="none" stroke="#8E44AD" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- mid-right leg -->
    <path d="M122,136 L146,134 L158,232" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M122,136 L146,134 L158,232" fill="none" stroke="#ECD8F5" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- curved segmented tail arching left -->
    <path d="M68,120 Q28,136 16,102 Q12,86 24,88 Q32,90 28,102 Q34,114 66,106" fill="#ECD8F5" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- tall spore chimneys kept strictly left of speech bubble (x<84) -->
    <path d="M52,96 L44,58 L60,72 Z M68,90 L66,54 L80,76 Z" fill="#9B55BC" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- towering ribbed bone-lavender bio-titan torso -->
    <path d="M58,122 Q86,86 146,106 Q154,132 130,144 Q86,148 58,122 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <!-- spiky purple carapace armor crest -->
    <path d="M50,118 Q64,74 108,76 Q142,80 150,108 Q112,102 68,126 Z" fill="#8E44AD" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M74,84 L82,110 M98,78 L104,104 M124,82 L124,104" stroke="#5A2570" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M66,94 Q98,80 134,88" fill="none" stroke="#D1A1EB" stroke-width="2.6" stroke-linecap="round"/>
    <!-- twin massive fleshy bio-cannons -->
    <g>
      <!-- upper/back bio-cannon -->
      <path d="M132,126 L204,134 Q218,136 216,146 Q214,154 202,152 L128,142 Z" fill="#BA5FA8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <ellipse cx="212" cy="144" rx="5" ry="7" fill="#3E1736" stroke="${INK}" stroke-width="2"/>
      <circle cx="213" cy="144" r="2.8" fill="#B5E48C"/>
      <!-- lower/front bio-cannon -->
      <path d="M108,136 L194,154 Q212,158 208,170 Q204,180 190,176 L104,156 Z" fill="#C973B6" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M132,144 L128,162 M154,148 L150,166 M174,152 L170,172" stroke="#7A356B" stroke-width="2.2"/>
      <ellipse cx="204" cy="166" rx="6" ry="8" fill="#3E1736" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="205" cy="166" r="3.4" fill="#B5E48C"/>
      <!-- dripping lime acid -->
      <path d="M206,175 Q210,188 206,192 Q202,188 206,175 Z" fill="#B5E48C" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="202" cy="204" r="3" fill="#B5E48C" stroke="${INK}" stroke-width="1.4"/>
    </g>
    <!-- long sinuous ribbed neck into crested head -->
    <path d="M138,108 Q160,92 174,104 L164,122 Q150,118 138,122 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- crested head & drooling ribbed maw -->
    <path d="M164,98 Q186,74 222,94 L208,128 Q180,136 164,116 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M162,96 Q178,66 218,78 L206,94 Q182,88 164,104 Z" fill="#8E44AD" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <circle cx="186" cy="96" r="5.5" fill="#FFE66D" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="188" cy="96" r="2.2" fill="${INK}"/>
    <!-- wide-open ribbed drooling maw -->
    <path d="M178,108 L224,108 L216,130 Q192,134 178,118 Z" fill="#5A1C3C" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M188,110 V126 M200,110 V128 M212,110 V126" stroke="#8C3662" stroke-width="1.8"/>
    <path d="M184,108 L190,116 L196,108 L202,116 L208,108 L214,116 L220,108" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M198,129 Q202,144 198,148 Q194,144 198,129 Z" fill="#B5E48C" stroke="${INK}" stroke-width="1.4"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 96, 10)}
    <!-- lime bio-goo puddle leaking under dropped cannons -->
    <ellipse cx="192" cy="226" rx="28" ry="6" fill="#B5E48C" stroke="#5A8F32" stroke-width="1.8"/>
    <!-- tangled kinked spider-legs splayed out like a stepped-on giant bug -->
    <!-- top-left crumpled leg -->
    <path d="M76,158 L38,102 L16,138 L30,154" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M76,158 L38,102 L16,138 L30,154" fill="none" stroke="#8E44AD" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- mid-left curled leg -->
    <path d="M68,176 L26,174 L14,218 L40,214" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M68,176 L26,174 L14,218 L40,214" fill="none" stroke="#ECD8F5" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- top-right bent leg -->
    <path d="M136,156 L174,94 L214,116 L202,138" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M136,156 L174,94 L214,116 L202,138" fill="none" stroke="#8E44AD" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- bottom-right knotted leg -->
    <path d="M142,178 L194,154 L224,194 L198,204" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M142,178 L194,154 L224,194 L198,204" fill="none" stroke="#ECD8F5" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- squashed giant body sprawled flat on the paper -->
    <path d="M46,192 Q66,136 122,140 Q168,144 176,198 Q112,226 46,192 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M48,184 Q68,128 118,130 Q158,134 166,174 Q112,156 48,184 Z" fill="#8E44AD" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <!-- broken spore chimney + bandaid -->
    <path d="M62,142 L50,114 L70,122 Z" fill="#9B55BC" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="48" cy="100" r="6" fill="#E4E8EC" stroke="#7A828A" stroke-width="1.6"/>
    ${bandaid(104, 152, -14)}
    <!-- dropped limp bio-cannon -->
    <g transform="translate(114 202) rotate(12)">
      <path d="M0,-8 L72,-4 Q82,0 78,10 Q74,16 64,14 L0,10 Z" fill="#BA5FA8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <ellipse cx="75" cy="5" rx="4.5" ry="6.5" fill="#3E1736" stroke="${INK}" stroke-width="2"/>
    </g>
    <!-- squashed head with big cartoon X-eyes and coiled pink tongue -->
    <g transform="translate(174 174) rotate(16)">
      <ellipse cx="0" cy="0" rx="28" ry="22" fill="#ECD8F5" stroke="${INK}" stroke-width="3.6"/>
      <path d="M-24,-10 Q-4,-34 26,-16 L18,-2 Q-6,-10 -24,-2 Z" fill="#8E44AD" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <circle cx="-8" cy="-2" r="8" fill="#FFE66D" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="10" cy="0" r="7.5" fill="#FFE66D" stroke="${INK}" stroke-width="2.4"/>
      ${xEye(-8, -2, 4.6, INK)}
      ${xEye(10, 0, 4.3, INK)}
      <!-- open mouth + long comical coiled tongue -->
      <path d="M-10,12 Q6,26 20,12 Z" fill="#5A1C3C" stroke="${INK}" stroke-width="2.6"/>
      <path d="M8,16 Q24,18 28,28 Q32,40 18,40 Q8,40 12,30 Q16,24 22,28" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <path d="M8,16 Q24,18 28,28 Q32,40 18,40 Q8,40 12,30 Q16,24 22,28" fill="none" stroke="#F472B6" stroke-width="4.4" stroke-linecap="round"/>
    </g>
    <!-- tiny celebratory stick-dot standing victorious on ground -->
    <g transform="translate(22 222)">
      <circle cx="0" cy="-6" r="2.8" fill="${INK}"/>
      <path d="M0,-3 V6 M0,0 L-5,-5 M0,0 L5,-5 M0,6 L-3,12 M0,6 L3,12" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    <!-- dizzy orbit strictly below y=56 -->
    ${dizzyOrbit(108, 72, 36, 8)}
  `,
};

const crisis = {
  idleBubble: "MECHA TIME",
  koBubble: "NO MELEE PLS",
  victoryBubble: "FOR THE T'AU!",
  idleDraw: () => `
    ${groundShadow(118, 232, 54, 7)}
    <!-- hovering cute tiny saucer shield drone buddy (top-left clear of bubble) -->
    <g transform="translate(42 114)">
      <path d="M24,-18 Q36,0 24,20" fill="none" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round" opacity="0.7"/>
      <path d="M28,-12 Q36,0 28,12" fill="none" stroke="#BAE6FD" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="-8" y1="-10" x2="-12" y2="-26" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="0" cy="4" rx="20" ry="7" fill="#D5E2EC" stroke="${INK}" stroke-width="2.6"/>
      <path d="M-22,2 Q0,-18 22,2 Z" fill="#F8FAFC" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <line x1="-18" y1="0" x2="18" y2="0" stroke="#06B6D4" stroke-width="3"/>
      <circle cx="11" cy="-5" r="3" fill="#22D3EE" stroke="${INK}" stroke-width="1.6"/>
      <line x1="-6" y1="11" x2="-8" y2="22" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="6" y1="11" x2="8" y2="22" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <!-- hover waves -->
      <path d="M-12,28 Q0,32 12,28 M-7,34 Q0,37 7,34" fill="none" stroke="#38BDF8" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    <!-- anime jetpack thruster flames -->
    <polygon points="72,140 60,174 78,158 84,180 94,148" fill="#FF9F43" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <polygon points="74,142 68,162 80,152 84,166 90,146" fill="#FFE066"/>
    <!-- sleek wing-fin jetpack behind torso -->
    <path d="M72,126 L56,80 L84,88 L94,126 Z" fill="#F1F5F9" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <line x1="66" y1="90" x2="82" y2="118" stroke="#06B6D4" stroke-width="3.2"/>
    <rect x="68" y="122" width="28" height="24" rx="4" fill="#CBD5E1" stroke="${INK}" stroke-width="3"/>
    <!-- anime-mecha dynamic hovering legs -->
    <g>
      <!-- back leg bent -->
      <path d="M100,158 L82,184 L96,214 L108,210 L96,184 L112,162 Z" fill="#E2E8F0" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <rect x="92" y="210" width="22" height="10" rx="2" fill="#475569" stroke="${INK}" stroke-width="2.4" transform="rotate(-14 103 215)"/>
      <!-- front leg tucked -->
      <path d="M126,158 L148,182 L134,216 L120,210 L134,182 L114,162 Z" fill="#F8FAFC" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M132,174 L146,182" stroke="#06B6D4" stroke-width="3.6" stroke-linecap="round"/>
      <rect x="118" y="210" width="24" height="10" rx="2" fill="#475569" stroke="${INK}" stroke-width="2.4" transform="rotate(14 130 215)"/>
    </g>
    <!-- left forearm plasma pod -->
    <g transform="rotate(8 74 148)">
      <rect x="48" y="138" width="44" height="16" rx="3" fill="#F8FAFC" stroke="${INK}" stroke-width="3"/>
      <rect x="52" y="142" width="16" height="8" rx="1" fill="#06B6D4" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="46" cy="146" r="4" fill="#67E8F9" stroke="${INK}" stroke-width="1.8"/>
    </g>
    <!-- broad angular battlesuit torso -->
    <path d="M88,108 L152,108 L142,160 L98,160 Z" fill="#F8FAFC" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M92,118 L148,118 L144,132 L96,132 Z" fill="#06B6D4" stroke="${INK}" stroke-width="2"/>
    <circle cx="120" cy="142" r="9" fill="#0891B2" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="120" cy="142" r="4" fill="#F8FAFC"/>
    <line x1="120" y1="133" x2="120" y2="142" stroke="#F8FAFC" stroke-width="2.4"/>
    <!-- bulky sleek shoulder pauldrons -->
    <path d="M72,102 L98,100 L96,134 L70,128 Z" fill="#F8FAFC" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <line x1="74" y1="118" x2="94" y2="120" stroke="#06B6D4" stroke-width="3.4"/>
    <path d="M140,100 L168,102 L166,130 L142,134 Z" fill="#F8FAFC" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <line x1="144" y1="118" x2="165" y2="116" stroke="#06B6D4" stroke-width="3.4"/>
    <!-- shoulder-mounted sleek twin missile/rail pod -->
    <rect x="66" y="78" width="22" height="22" rx="3" fill="#E2E8F0" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="73" cy="85" r="3" fill="#06B6D4" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="81" cy="85" r="3" fill="#06B6D4" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="73" cy="93" r="3" fill="#06B6D4" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="81" cy="93" r="3" fill="#06B6D4" stroke="${INK}" stroke-width="1.4"/>
    <!-- iconic boxy-sleek T'au head + tall antenna (below y=56) -->
    <line x1="108" y1="84" x2="98" y2="62" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <rect x="106" y="82" width="28" height="24" rx="5" fill="#F8FAFC" stroke="${INK}" stroke-width="3.4"/>
    <rect x="110" y="86" width="20" height="5" fill="#06B6D4"/>
    <!-- glowing cyan mono-eye lens -->
    <circle cx="122" cy="97" r="6.5" fill="#0E7490" stroke="${INK}" stroke-width="2"/>
    <circle cx="122" cy="97" r="4" fill="#22D3EE"/>
    <circle cx="120.5" cy="95.5" r="1.4" fill="#FFFFFF"/>
    <!-- right arm carrying sleek twin rail/plasma rifle -->
    <g transform="rotate(-6 178 134)">
      <rect x="138" y="122" width="84" height="22" rx="4" fill="#F8FAFC" stroke="${INK}" stroke-width="3.4"/>
      <rect x="150" y="126" width="54" height="5" rx="1" fill="#22D3EE" stroke="${INK}" stroke-width="1.4"/>
      <rect x="150" y="135" width="54" height="5" rx="1" fill="#22D3EE" stroke="${INK}" stroke-width="1.4"/>
      <rect x="208" y="120" width="16" height="26" rx="2" fill="#06B6D4" stroke="${INK}" stroke-width="2.6"/>
      <path d="M226,126 L234,122 M226,133 L236,133 M226,140 L234,144" stroke="#22D3EE" stroke-width="2.4" stroke-linecap="round"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(124, 234, 92, 9)}
    <!-- sputtering smoke puffs from dead jetpack -->
    <circle cx="138" cy="92" r="10" fill="#DDE2E8" stroke="#7A828A" stroke-width="1.8"/>
    <circle cx="152" cy="80" r="7.5" fill="#ECEFF3" stroke="#7A828A" stroke-width="1.6"/>
    <circle cx="124" cy="82" r="6" fill="#C9CFD6" stroke="#7A828A" stroke-width="1.6"/>
    <!-- dizzy shield drone buddy tilted left -->
    <g transform="translate(46 122) rotate(-26)">
      <line x1="-10" y1="-10" x2="-20" y2="-24" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="0" cy="4" rx="20" ry="7" fill="#D5E2EC" stroke="${INK}" stroke-width="2.6"/>
      <path d="M-22,2 Q0,-18 22,2 Z" fill="#F8FAFC" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <line x1="-18" y1="0" x2="18" y2="0" stroke="#06B6D4" stroke-width="2.8"/>
      <circle cx="10" cy="-5" r="5" fill="#E0F2FE" stroke="${INK}" stroke-width="1.8"/>
      ${spiralEye(10, -5, 3.6, INK)}
      <line x1="-6" y1="11" x2="-8" y2="20" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="6" y1="11" x2="8" y2="20" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    ${dizzyOrbit(42, 92, 22, 5.5)}
    <!-- back dirt crater lip -->
    <path d="M36,214 Q118,186 202,214 L212,232 L26,232 Z" fill="#A68966" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- crashed Crisis Battlesuit nose-down in dirt crater -->
    <g>
      <!-- legs sticking comically straight UP in the air -->
      <path d="M96,174 L84,122 L72,94 L88,88 L100,122 L114,168 Z" fill="#F8FAFC" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <rect x="64" y="84" width="24" height="10" rx="2" fill="#475569" stroke="${INK}" stroke-width="2.6" transform="rotate(-18 76 89)"/>
      <path d="M126,170 L132,126 L146,102 L160,110 L146,136 L138,176 Z" fill="#E2E8F0" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <rect x="142" y="96" width="22" height="10" rx="2" fill="#475569" stroke="${INK}" stroke-width="2.6" transform="rotate(28 153 101)"/>
      <!-- smoking jetpack sticking upside down -->
      <rect x="116" y="138" width="28" height="24" rx="4" fill="#CBD5E1" stroke="${INK}" stroke-width="3" transform="rotate(14 130 150)"/>
      <!-- buried tilted torso + bandaid -->
      <path d="M74,164 L148,154 L156,212 L84,218 Z" fill="#F8FAFC" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M78,178 L148,168 L150,180 L80,190 Z" fill="#06B6D4" stroke="${INK}" stroke-width="2"/>
      ${bandaid(96, 174, -22)}
      <!-- wedged bent railgun pod sticking out right -->
      <g transform="translate(150 182) rotate(18)">
        <rect x="0" y="-8" width="70" height="20" rx="4" fill="#F8FAFC" stroke="${INK}" stroke-width="3.2"/>
        <rect x="12" y="-4" width="44" height="4" fill="#64748B"/>
        <rect x="54" y="-10" width="16" height="24" rx="2" fill="#0891B2" stroke="${INK}" stroke-width="2.4"/>
      </g>
      <polygon points="154,174 162,164 160,175 168,171 158,183" fill="#FFE066" stroke="${INK}" stroke-width="1.4"/>
      <!-- head buried sideways with cracked lens & bent antenna -->
      <line x1="94" y1="208" x2="72" y2="200" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
      <line x1="72" y1="200" x2="62" y2="210" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="92" y="190" width="32" height="24" rx="5" fill="#F8FAFC" stroke="${INK}" stroke-width="3.2" transform="rotate(-14 108 202)"/>
      <circle cx="110" cy="202" r="7" fill="#0E4A5C" stroke="${INK}" stroke-width="2"/>
      <path d="M106,198 L111,203 L107,206 L114,209" fill="none" stroke="#67E8F9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <!-- front dirt crater rim chunks overlapping nose-dive -->
    <path d="M28,224 Q64,206 98,218 Q134,204 172,220 Q196,210 214,226 Q178,238 118,236 Q60,238 28,224 Z" fill="#8C6D4F" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="52" cy="196" r="4" fill="#A68966" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="192" cy="192" r="4.5" fill="#8C6D4F" stroke="${INK}" stroke-width="1.8"/>
    <!-- dizzy orbit strictly below y=56 -->
    ${dizzyOrbit(114, 70, 34, 8)}
  `,
};

const manta = {
  idleBubble: "WHO NEEDS LEG",
  koBubble: "COST $2,050!",
  victoryBubble: "RAILGUNNED!",
  idleDraw: () => `
    <!-- wide distant hover shadow -->
    <ellipse cx="118" cy="228" rx="88" ry="7" fill="rgba(34,32,29,0.1)"/>
    <!-- subtle hover-engine glow discs projected beneath -->
    <ellipse cx="88" cy="196" rx="22" ry="5" fill="#67E8F9" opacity="0.45"/>
    <ellipse cx="146" cy="196" rx="26" ry="5.5" fill="#67E8F9" opacity="0.45"/>
    <path d="M74,174 L68,194 M102,174 L108,194 M128,176 L122,194 M164,176 L170,194" stroke="#22D3EE" stroke-width="1.8" stroke-dasharray="3 3" opacity="0.65"/>
    <!-- engine exhaust glow at tail -->
    <ellipse cx="18" cy="144" rx="11" ry="6" fill="#22D3EE" opacity="0.6"/>
    <ellipse cx="22" cy="144" rx="6" ry="3.5" fill="#E0F7FF"/>
    <!-- rear vertical tail stabilizer fins (strictly y>=72) -->
    <path d="M40,118 L24,78 L58,108 Z" fill="#38A9DC" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M62,108 L52,74 L84,100 Z" fill="#F8FAFC" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- colossal sweeping manta-ray wing silhouette spanning the frame -->
    <path d="M12,140 Q48,88 122,94 Q174,98 206,120 L166,136 L202,158 Q154,186 82,174 Q32,166 12,140 Z" fill="#F8FAFC" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <!-- sky-blue aerodynamic leading-edge & wing panels -->
    <path d="M18,139 Q56,96 124,102 Q158,105 186,120 L152,130 Q98,118 44,142 Z" fill="#56BBE8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M44,142 Q98,158 158,154 L182,162 Q132,180 76,170 Q34,162 18,144 Z" fill="#D5E4EE" stroke="${INK}" stroke-width="2"/>
    <!-- crisp sci-fi panel seams -->
    <path d="M88,100 L72,168 M126,102 L114,174 M58,138 H148" fill="none" stroke="#8DA4B5" stroke-width="2" stroke-linecap="round"/>
    <!-- circular T'au emblem drawn purely with shapes -->
    <circle cx="96" cy="134" r="10" fill="#0B5F8A" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="96" cy="134" r="4.5" fill="#F8FAFC"/>
    <line x1="96" y1="124" x2="96" y2="134" stroke="#F8FAFC" stroke-width="2.2"/>
    <!-- sleek cockpit canopy bridge visor -->
    <path d="M132,108 Q158,108 172,120 L144,126 Q130,122 132,108 Z" fill="#0E4C63" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M138,112 L156,115" stroke="#6CE5F5" stroke-width="2.4" stroke-linecap="round"/>
    <!-- hovering belly engine pods -->
    <ellipse cx="88" cy="172" rx="14" ry="5" fill="#334155" stroke="${INK}" stroke-width="2.4"/>
    <ellipse cx="146" cy="174" rx="16" ry="5.5" fill="#334155" stroke="${INK}" stroke-width="2.4"/>
    <ellipse cx="88" cy="173" rx="8" ry="2.2" fill="#22D3EE"/>
    <ellipse cx="146" cy="175" rx="9" ry="2.4" fill="#22D3EE"/>
    <!-- twin MASSIVE glowing cyan heavy rail cannons protruding forward -->
    <g>
      <!-- back upper rail cannon -->
      <rect x="150" y="122" width="76" height="12" rx="2" fill="#E2E8F0" stroke="${INK}" stroke-width="3"/>
      <rect x="158" y="126" width="60" height="4" fill="#22D3EE"/>
      <line x1="184" y1="122" x2="184" y2="134" stroke="${INK}" stroke-width="2.2"/>
      <!-- front lower rail cannon -->
      <rect x="144" y="142" width="84" height="15" rx="2" fill="#F8FAFC" stroke="${INK}" stroke-width="3.2"/>
      <rect x="154" y="147" width="66" height="5" fill="#22D3EE"/>
      <line x1="178" y1="142" x2="178" y2="157" stroke="${INK}" stroke-width="2.4"/>
      <line x1="202" y1="142" x2="202" y2="157" stroke="${INK}" stroke-width="2.4"/>
      <!-- muzzle charge arcs -->
      <path d="M228,124 L235,120 M230,130 L236,133 M230,145 L236,141 M230,152 L236,156" stroke="#22D3EE" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <!-- sleek speed streaks -->
    <path d="M10,118 H34 M6,162 H28" stroke="#7A828A" stroke-width="2" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(130, 234, 96, 9)}
    <!-- billowing black smoke puffs rising strictly left of speech bubble (x<88) -->
    <circle cx="52" cy="86" r="13" fill="#464B52" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="38" cy="68" r="11" fill="#32363B" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="62" cy="62" r="9" fill="#5B626A" stroke="${INK}" stroke-width="2"/>
    <circle cx="30" cy="48" r="7" fill="#464B52" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="76" cy="96" r="10" fill="#5B626A" stroke="${INK}" stroke-width="2"/>
    <!-- back dirt trench rim -->
    <path d="M98,218 Q162,190 226,220 L230,234 L94,234 Z" fill="#A68966" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- nose-dived sideways crashing Manta super-ship -->
    <g transform="translate(116 156) rotate(36)">
      <!-- cracked rear tail fin -->
      <path d="M-76,-12 L-92,-48 L-58,-22 Z" fill="#38A9DC" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- main sweeping hull -->
      <path d="M-98,0 Q-58,-44 12,-38 Q62,-34 94,-12 L58,6 L90,26 Q42,50 -28,38 Q-76,30 -98,0 Z" fill="#F8FAFC" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M-92,0 Q-52,-36 14,-30 Q48,-27 76,-12 L42,-2 Q-12,-14 -66,6 Z" fill="#56BBE8" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- sharply bent/crumpled wingtip -->
      <path d="M-38,-36 L-18,-62 L8,-48 L-10,-30 Z" fill="#E2E8F0" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-36,-34 L-22,-22 L-14,-30" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- bandaid slapped on creased hull -->
      ${bandaid(-26, -8, -28)}
      <!-- cockpit visor with tiny Flork X_X eyes -->
      <path d="M18,-26 Q44,-26 56,-14 L30,-8 Q16,-12 18,-26 Z" fill="#0E4C63" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      ${xEye(30, -17, 3.8, "#E0F7FF")}
      ${xEye(42, -16, 3.4, "#E0F7FF")}
      <!-- jammed dead rail cannons bent sideways -->
      <rect x="38" y="-10" width="64" height="11" rx="2" fill="#CBD5E1" stroke="${INK}" stroke-width="3" transform="rotate(-12 40 -5)"/>
      <rect x="32" y="10" width="62" height="13" rx="2" fill="#E2E8F0" stroke="${INK}" stroke-width="3" transform="rotate(4 35 16)"/>
    </g>
    <!-- front dirt pile overlapping nose-dive -->
    <path d="M108,226 Q142,208 176,220 Q204,206 230,226 Q200,238 158,236 Q128,238 108,226 Z" fill="#8C6D4F" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- electrical zap sparks off jammed cannon -->
    <polygon points="154,192 162,182 159,193 168,189 156,202" fill="#FFE066" stroke="${INK}" stroke-width="1.5"/>
    <!-- tiny swaying price-tag ribbon hanging off the raised tail (PURE SHAPES, NO TEXT!) -->
    <g>
      <path d="M36,104 Q24,132 34,154" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <g transform="translate(34 156) rotate(-12)">
        <polygon points="-10,0 10,0 16,8 16,44 -16,44 -16,8" fill="#FFF7DF" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <circle cx="0" cy="8" r="3" fill="${PAPER}" stroke="${INK}" stroke-width="1.8"/>
        <!-- red accent stripe -->
        <rect x="-15" y="15" width="30" height="6" fill="#D13B32"/>
        <!-- hand-drawn squiggly price-symbol glyph + bar dashes (zero text!) -->
        <path d="M-8,28 C-12,28 -12,33 -8,33 C-4,33 -4,38 -8,38 M-8,26 V40" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M0,29 H10 M0,34 H8 M0,39 H11" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      </g>
    </g>
    <!-- dizzy orbit strictly below y=56 -->
    ${dizzyOrbit(128, 72, 30, 7.5)}
  `,
};

const silent_king = {
  idleBubble: "KNEEL, MORTAL",
  koBubble: "BACK TO TOMB",
  victoryBubble: "DYNASTY WINS",
  idleDraw: () => `
    ${groundShadow(116, 232, 82, 7)}
    <!-- eerie emerald hover-glow under dais & menhirs -->
    <ellipse cx="29" cy="212" rx="14" ry="4" fill="#34D399" opacity="0.4"/>
    <ellipse cx="206" cy="212" rx="14" ry="4" fill="#34D399" opacity="0.4"/>
    <ellipse cx="116" cy="214" rx="64" ry="7" fill="#34D399" opacity="0.38"/>
    <!-- faint emerald energy tethers -->
    <line x1="40" y1="156" x2="64" y2="162" stroke="#34D399" stroke-width="2.2" stroke-dasharray="4 4"/>
    <line x1="168" y1="162" x2="194" y2="156" stroke="#34D399" stroke-width="2.2" stroke-dasharray="4 4"/>
    <!-- left hovering emerald Menhir obelisk -->
    <g>
      <path d="M18,196 L20,118 L29,98 L38,118 L40,196 Z" fill="#2A3338" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="20,118 29,98 38,118" fill="#E8C050" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="26" y="126" width="6" height="58" rx="1" fill="#34D399" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="29" cy="144" r="2.2" fill="#D1FAE5"/>
      <path d="M22,204 H36" stroke="#34D399" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <!-- right hovering emerald Menhir obelisk -->
    <g>
      <path d="M195,196 L197,118 L206,98 L215,118 L217,196 Z" fill="#2A3338" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="197,118 206,98 215,118" fill="#E8C050" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="203" y="126" width="6" height="58" rx="1" fill="#34D399" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="206" cy="144" r="2.2" fill="#D1FAE5"/>
      <path d="M199,204 H213" stroke="#34D399" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <!-- ornate floating dark-metal Dias throne back (peak strictly >=66) -->
    <path d="M68,180 L76,92 L116,66 L156,92 L164,180 Z" fill="#232B30" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M78,170 L86,102 L116,80 L146,102 L154,170 Z" fill="#344048" stroke="#E8C050" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- emerald solar halo behind Pharaoh -->
    <circle cx="116" cy="112" r="26" fill="#34D399" opacity="0.28"/>
    <circle cx="116" cy="112" r="20" fill="none" stroke="#E8C050" stroke-width="2.4"/>
    <!-- floating tiered Dias throne platform -->
    <path d="M52,182 L180,182 L170,204 L62,204 Z" fill="#2B353B" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <line x1="60" y1="190" x2="172" y2="190" stroke="#34D399" stroke-width="3.6"/>
    <line x1="64" y1="198" x2="168" y2="198" stroke="#E8C050" stroke-width="2.4"/>
    <!-- throne armrests -->
    <rect x="68" y="156" width="18" height="28" rx="2" fill="#2B353B" stroke="${INK}" stroke-width="3"/>
    <rect x="146" y="156" width="18" height="28" rx="2" fill="#2B353B" stroke="${INK}" stroke-width="3"/>
    <!-- regal golden & emerald Necron Pharaoh -->
    <!-- golden Nemes headdress crown -->
    <path d="M88,128 L94,86 Q116,72 138,86 L144,128 L128,128 L126,96 L106,96 L104,128 Z" fill="#E8C050" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M96,94 H136 M94,104 H138 M92,114 H140" stroke="#2B353B" stroke-width="2.2"/>
    <polygon points="116,78 122,88 116,96 110,88" fill="#34D399" stroke="${INK}" stroke-width="2"/>
    <!-- white-gold Pharaoh skull -->
    <path d="M100,96 Q116,90 132,96 L128,124 Q116,132 104,124 Z" fill="#F6E2A2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- glowing emerald eyes + tiny Pharaoh goatee -->
    <circle cx="109" cy="109" r="5" fill="#13261E" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="123" cy="109" r="5" fill="#13261E" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="109" cy="109" r="2.8" fill="#4ADE80"/>
    <circle cx="123" cy="109" r="2.8" fill="#4ADE80"/>
    <path d="M108,120 H124" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="113" y="127" width="6" height="10" rx="1" fill="#E8C050" stroke="${INK}" stroke-width="2"/>
    <!-- golden pauldrons + dark metal torso + emerald core -->
    <path d="M84,132 Q116,122 148,132 L144,148 Q116,154 88,148 Z" fill="#E8C050" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="98" y="146" width="36" height="36" rx="4" fill="#2B353B" stroke="${INK}" stroke-width="3"/>
    <path d="M102,158 H130 M102,168 H130" stroke="#9AA3AB" stroke-width="2.2"/>
    <circle cx="116" cy="154" r="5" fill="#34D399" stroke="${INK}" stroke-width="1.8"/>
    <!-- royal dark-emerald tabard draped over dais step -->
    <polygon points="104,178 128,178 124,202 108,202" fill="#1E293B" stroke="#E8C050" stroke-width="2.2" stroke-linejoin="round"/>
    <line x1="116" y1="180" x2="116" y2="200" stroke="#34D399" stroke-width="2.2"/>
    <!-- left stick arm resting + right arm holding glowing emerald scepter -->
    <path d="M90,148 L74,162" stroke="#D2D9DF" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M142,146 L160,136" stroke="#D2D9DF" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="164" y1="186" x2="176" y2="94" stroke="#E8C050" stroke-width="4.2" stroke-linecap="round"/>
    <polygon points="178,76 188,92 176,108 166,92" fill="#34D399" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <polygon points="178,83 182,92 177,100 172,92" fill="#D1FAE5"/>
    ${star(178, 72, 4.5, "#A7F3D0")}
  `,
  koDraw: () => `
    ${groundShadow(116, 232, 92, 8)}
    <!-- left Menhir flickering weakly -->
    <g transform="rotate(-6 28 190)">
      <path d="M18,198 L20,122 L29,102 L38,122 L40,198 Z" fill="#2A3338" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="20,122 29,102 38,122" fill="#D4AF48" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="26" y="130" width="6" height="56" rx="1" fill="#4D7A68" stroke="${INK}" stroke-width="1.4"/>
    </g>
    <!-- right Menhir tipped sideways like a broken lamp! -->
    <g transform="translate(168 214) rotate(68)">
      <path d="M-9,8 L-7,-50 L0,-66 L7,-50 L9,8 Z" fill="#2A3338" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="-7,-50 0,-66 7,-50" fill="#D4AF48" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="-2.5" y="-44" width="5" height="42" rx="1" fill="#4B5563" stroke="${INK}" stroke-width="1.4"/>
      <path d="M-7,-24 L7,-16" stroke="${INK}" stroke-width="2.2"/>
    </g>
    <polygon points="218,176 226,166 222,178 230,176 220,188" fill="#FFE066" stroke="${INK}" stroke-width="1.5"/>
    <!-- tilted sputtering Dias throne -->
    <g transform="rotate(-12 108 186)">
      <!-- smoke puff under crooked hover thruster -->
      <circle cx="58" cy="212" r="7" fill="#DDE2E8" stroke="#7A828A" stroke-width="1.6"/>
      <circle cx="48" cy="222" r="5" fill="#ECEFF3" stroke="#7A828A" stroke-width="1.4"/>
      <path d="M64,182 L72,96 L112,72 L152,96 L160,182 Z" fill="#232B30" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M74,172 L82,106 L112,86 L142,106 L150,172 Z" fill="#344048" stroke="#BFA043" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M48,184 L176,184 L166,206 L58,206 Z" fill="#2B353B" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <line x1="56" y1="192" x2="168" y2="192" stroke="#527868" stroke-width="3.4"/>
      <line x1="60" y1="200" x2="164" y2="200" stroke="#BFA043" stroke-width="2.2"/>
      ${bandaid(80, 196, 14)}
      <!-- dropped dimmed scepter resting across dais steps -->
      <g transform="translate(88 182) rotate(72)">
        <line x1="0" y1="-26" x2="0" y2="44" stroke="#E8C050" stroke-width="4" stroke-linecap="round"/>
        <polygon points="0,-42 9,-28 0,-14 -9,-28" fill="#527868" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      </g>
      <!-- slouching bored Necron Pharaoh draped sideways off throne -->
      <g transform="translate(10 10) rotate(18 112 156)">
        <!-- dangling bored skeletal leg -->
        <path d="M126,170 L146,184 L152,210" fill="none" stroke="#C4CCD3" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="94" y="144" width="36" height="36" rx="4" fill="#2B353B" stroke="${INK}" stroke-width="3"/>
        <circle cx="112" cy="154" r="4.5" fill="#4D7A68" stroke="${INK}" stroke-width="1.6"/>
        <path d="M80,130 Q112,120 144,130 L140,146 Q112,152 84,146 Z" fill="#E8C050" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <!-- slumped Pharaoh skull leaning on bored hand -->
        <path d="M96,96 Q112,90 128,96 L124,124 Q112,132 100,124 Z" fill="#F6E2A2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="105" cy="109" r="5" fill="#1E2924" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="119" cy="109" r="5" fill="#1E2924" stroke="${INK}" stroke-width="1.6"/>
        ${xEye(105, 109, 3.2, "#88B8A0")}
        ${spiralEye(119, 109, 3.6, "#88B8A0")}
        <path d="M104,120 Q112,116 120,120" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M88,144 L98,122" stroke="#D2D9DF" stroke-width="4.5" stroke-linecap="round"/>
        <!-- crooked slipping golden Pharaoh crown -->
        <g transform="translate(114 90) rotate(28)">
          <path d="M-24,18 L-18,-12 Q0,-26 18,-12 L24,18 L10,18 L8,-2 L-8,-2 L-10,18 Z" fill="#E8C050" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
          <polygon points="0,-16 5,-8 0,0 -5,-8" fill="#58C472" stroke="${INK}" stroke-width="1.8"/>
        </g>
      </g>
    </g>
    ${sweatDrop(156, 126, 0.85)}
    <!-- dizzy orbit strictly below y=56 -->
    ${dizzyOrbit(108, 68, 32, 7.5)}
  `,
};

export const XENOS_NEW_DOODLES = {
  ghaz,
  carnifex,
  hierophant,
  crisis,
  manta,
  silent_king,
};
