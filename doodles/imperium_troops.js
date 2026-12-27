// Imperium infantry & elite napkin-doodle SVGs (idle + KO states).
// Zero <text> elements inside artwork so Side B horizontal flips stay crisp.

import { INK, PAPER, groundShadow, xEye, spiralEye, bandaid, star, dizzyOrbit, bump, sweatDrop } from "./core.js";

const cadian = {
  idleBubble: "PEW?",
  koBubble: "PEW...",
  idleDraw: () => `
    ${groundShadow(100, 232, 54, 7)}
    <!-- glowing dashed flashlight light cone -->
    <polygon points="160,144 234,104 234,192" fill="#FFF08A" opacity="0.62" stroke="#D4B83A" stroke-width="1.8" stroke-dasharray="6 5" stroke-linejoin="round"/>
    <line x1="164" y1="146" x2="228" y2="128" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
    <line x1="164" y1="150" x2="228" y2="168" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>
    <circle cx="204" cy="138" r="2.2" fill="#FFFBE0"/>
    <circle cx="218" cy="158" r="1.8" fill="#FFFBE0"/>

    <!-- Flork body (soft cream shadow edge so white pops on notebook paper) -->
    <path d="M58,233 Q60,126 98,118 Q136,122 140,233 Z" fill="${PAPER}" stroke="${INK}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M62,229 Q64,148 80,128 Q74,158 76,229 Z" fill="#EAE3D0"/>

    <!-- olive flak armor vest, strap & belt pouch -->
    <path d="M61,182 Q99,192 138,180 L140,233 H58 Z" fill="#8A946C" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M62,188 Q99,197 136,186" fill="none" stroke="#B1BC91" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M60,210 H139" stroke="#5A5343" stroke-width="5.5"/>
    <rect x="92" y="205" width="16" height="10" rx="2" fill="#D9B450" stroke="${INK}" stroke-width="2"/>
    <rect x="68" y="207" width="14" height="12" rx="2" fill="#6F634F" stroke="${INK}" stroke-width="2"/>
    <line x1="78" y1="184" x2="86" y2="207" stroke="#5A5343" stroke-width="2.8"/>

    <!-- chin strap behind cheek + goofy earnest Flork face -->
    <path d="M66,130 Q70,168 94,174" fill="none" stroke="#4D4A3F" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M132,126 Q130,164 108,174" fill="none" stroke="#4D4A3F" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M88,139 Q94,136 99,139" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M108,138 Q114,135 120,138" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="94" cy="148" r="3.4" fill="${INK}"/>
    <circle cx="115" cy="147" r="3.4" fill="${INK}"/>
    <path d="M94,164 Q104,159 115,165" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    ${sweatDrop(68, 152, 0.72)}

    <!-- crisp flak pot helmet + eagle-ish squiggle -->
    <path d="M54,130 Q62,76 100,76 Q138,76 146,125 Z" fill="#8F9971" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M68,116 Q76,88 104,84 Q86,96 76,118 Z" fill="#B5C096"/>
    <path d="M52,130 Q100,122 148,125" fill="none" stroke="#646D4D" stroke-width="6" stroke-linecap="round"/>
    <path d="M52,130 Q100,122 148,125" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    <!-- tiny eagle-ish squiggle emblem (no text) -->
    <path d="M92,102 L100,108 L108,102 L114,104 L106,112 L100,109 L94,112 L86,104 Z" fill="#E6C25A" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>

    <!-- stick arm holding oversized yellow flashlight -->
    <path d="M126,184 Q142,174 148,158" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    <g transform="rotate(-6 148 150)">
      <rect x="116" y="142" width="38" height="17" rx="3.5" fill="#E6B83E" stroke="${INK}" stroke-width="3"/>
      <rect x="120" y="145" width="30" height="4.5" rx="2" fill="#F8E28A"/>
      <line x1="126" y1="143" x2="126" y2="158" stroke="#A67F1E" stroke-width="2"/>
      <line x1="133" y1="143" x2="133" y2="158" stroke="#A67F1E" stroke-width="2"/>
      <path d="M154,137 L169,130 L169,170 L154,163 Z" fill="#C9D0D8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <line x1="169" y1="133" x2="169" y2="167" stroke="#FFF49E" stroke-width="3" stroke-linecap="round"/>
      <circle cx="144" cy="146" r="2.2" fill="#C8322B" stroke="${INK}" stroke-width="1.2"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(106, 232, 68, 7)}
    ${dizzyOrbit(94, 84, 38, 8.5)}

    <!-- dying sputtering flashlight dropped on ground -->
    <polygon points="201,213 234,199 234,227" fill="#FFF08A" opacity="0.34" stroke="#D4B83A" stroke-width="1.4" stroke-dasharray="4 5"/>
    <path d="M202,197 Q210,185 204,175 M212,199 Q222,189 218,177" fill="none" stroke="#8C8375" stroke-width="2" stroke-linecap="round"/>
    <g transform="translate(176 209) rotate(12)">
      <rect x="-20" y="-8" width="36" height="16" rx="3.5" fill="#D4A632" stroke="${INK}" stroke-width="2.8"/>
      <path d="M16,-12 L29,-17 L29,17 L16,12 Z" fill="#B8C0C8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M22,-8 L27,0 L21,4 L26,10" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    </g>

    <!-- slumped C-curve Flork body -->
    <path d="M46,233 Q40,148 82,128 Q126,118 138,233 Z" fill="${PAPER}" stroke="${INK}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M51,229 Q47,164 72,140 Q64,174 68,229 Z" fill="#EAE3D0"/>

    <!-- crooked flak vest & belt -->
    <path d="M52,192 Q92,198 134,186 L138,233 H46 Z" fill="#7D8762" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M49,214 L136,208" stroke="#5A5343" stroke-width="5.5"/>
    <rect x="86" y="206" width="16" height="10" rx="2" fill="#C9A546" stroke="${INK}" stroke-width="2"/>
    <rect x="60" y="211" width="14" height="12" rx="2" fill="#6F634F" stroke="${INK}" stroke-width="2"/>

    <!-- limp flopped stick arm -->
    <path d="M124,196 Q142,208 152,224" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>

    <!-- dazed X_X face + wiggly mouth + cheek bandaid -->
    ${xEye(82, 157, 5.5)}
    ${xEye(106, 155, 5.5)}
    <path d="M82,175 Q90,170 96,176 Q102,182 110,174" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    ${bandaid(118, 171, -18)}

    <!-- knocked-askew pot helmet + dangling chin strap -->
    <g transform="translate(86 124) rotate(-26)">
      <path d="M-40,14 Q-36,42 -20,48" fill="none" stroke="#4D4A3F" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M36,12 Q30,36 42,46" fill="none" stroke="#4D4A3F" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M-46,14 Q-38,-36 0,-36 Q38,-36 46,12 Z" fill="#8F9971" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M-32,2 Q-24,-24 4,-28 Q-14,-16 -24,4 Z" fill="#B5C096"/>
      <path d="M-48,14 Q0,8 48,12" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M-8,-14 L0,-8 L8,-14 L14,-12 L6,-4 L0,-7 L-6,-4 L-14,-12 Z" fill="#E6C25A" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    </g>
    ${star(140, 114, 6, "#FFE066")}
  `,
};

const krieg = {
  idleBubble: "FIX SHOVELS",
  koBubble: "DIG... OWN...",
  idleDraw: () => `
    ${groundShadow(106, 232, 64, 7)}
    <!-- raised oversized gleaming entrenching shovel -->
    <g transform="rotate(15 156 158)">
      <line x1="164" y1="226" x2="164" y2="96" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <line x1="164" y1="226" x2="164" y2="96" stroke="#8C6239" stroke-width="5.5" stroke-linecap="round"/>
      <line x1="162" y1="138" x2="166" y2="148" stroke="#5E3E22" stroke-width="1.6"/>
      <path d="M142,74 H186 L181,110 Q164,128 147,110 Z" fill="#C4CCD4" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <polygon points="150,78 164,78 152,108 147,104" fill="#F0F5F9"/>
      <line x1="154" y1="86" x2="174" y2="86" stroke="#6E7780" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="164" cy="96" r="2.2" fill="${INK}"/>
      <circle cx="164" cy="108" r="2.2" fill="${INK}"/>
    </g>
    ${star(194, 96, 6.5, "#FFF3A1")}

    <!-- trench coat Flork body -->
    <path d="M54,233 Q58,128 98,120 Q138,122 144,233 Z" fill="#778994" stroke="${INK}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M60,228 Q62,150 78,130 Q72,162 74,228 Z" fill="#92A5B0"/>

    <!-- mud mound behind feet -->
    <path d="M30,234 Q48,214 70,224 Q94,218 118,228 Q144,212 172,234 Z" fill="#7D6248" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="52" cy="226" r="2.4" fill="#54402D"/>
    <circle cx="152" cy="226" r="2.2" fill="#54402D"/>

    <!-- trenchcoat lapels, brass buttons & belt -->
    <path d="M68,184 L98,200 L128,184" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <line x1="98" y1="194" x2="98" y2="232" stroke="#53616A" stroke-width="2.4"/>
    <circle cx="88" cy="202" r="2.8" fill="#D9B450" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="108" cy="202" r="2.8" fill="#D9B450" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="88" cy="216" r="2.8" fill="#D9B450" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="108" cy="216" r="2.8" fill="#D9B450" stroke="${INK}" stroke-width="1.2"/>
    <path d="M58,208 Q98,214 140,206" fill="none" stroke="#4D4238" stroke-width="5"/>
    <rect x="114" y="205" width="18" height="16" rx="3" fill="#5E4D3B" stroke="${INK}" stroke-width="2.2"/>

    <!-- breathing hose curving from snout into chest satchel -->
    <path d="M100,184 Q96,204 120,210" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <path d="M100,184 Q96,204 120,210" fill="none" stroke="#626A70" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M96,192 L103,190 M98,199 L106,196 M106,207 L111,202" stroke="${INK}" stroke-width="1.6"/>

    <!-- pickelhaube helmet + brass rim & spike (spike tip kept >= y=66) -->
    <line x1="98" y1="88" x2="98" y2="68" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <line x1="98" y1="88" x2="98" y2="68" stroke="#D1AB4E" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M56,132 Q64,82 98,82 Q132,82 140,132 Z" fill="#536069" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M68,120 Q74,94 96,90 Q82,102 76,120 Z" fill="#778590"/>
    <path d="M54,132 Q98,124 142,130" fill="none" stroke="#D1AB4E" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M54,132 Q98,124 142,130" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>

    <!-- gleaming gas mask goggles & snout -->
    <circle cx="84" cy="148" r="11" fill="#DDE8EC" stroke="${INK}" stroke-width="3.2"/>
    <circle cx="114" cy="148" r="11" fill="#DDE8EC" stroke="${INK}" stroke-width="3.2"/>
    <path d="M78,144 L86,139 M79,151 L91,142" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M108,144 L116,139 M109,151 L121,142" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M92,160 H106 L112,184 H86 Z" fill="#4B5358" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="88" y="177" width="22" height="7" rx="2" fill="#C9A546" stroke="${INK}" stroke-width="2"/>
    <line x1="93" y1="166" x2="105" y2="166" stroke="#7A848A" stroke-width="1.8"/>
    <line x1="91" y1="171" x2="107" y2="171" stroke="#7A848A" stroke-width="1.8"/>

    <!-- happy determined stick arm gripping shovel -->
    <path d="M132,184 Q154,174 162,158" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(110, 232, 74, 7)}
    ${dizzyOrbit(94, 82, 38, 8.5)}

    <!-- bent shovel stabbed into mud mound -->
    <g>
      <path d="M181,196 L172,162 L198,124" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M181,196 L172,162 L198,124" fill="none" stroke="#8C6239" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- clean bent T-grip handle -->
      <line x1="186" y1="117" x2="210" y2="131" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <line x1="186" y1="117" x2="210" y2="131" stroke="#8C6239" stroke-width="4" stroke-linecap="round"/>
      <!-- gleaming steel blade visibly stuck into mud -->
      <path d="M161,192 L201,185 L206,226 H166 Z" fill="#B8C2CA" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="166,195 178,193 175,216 168,216" fill="#E8EEF3"/>
      <line x1="168" y1="201" x2="195" y2="197" stroke="#6E7780" stroke-width="2" stroke-linecap="round"/>
      <!-- kink impact marks -->
      <path d="M158,158 L165,162 M158,168 L165,166" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    </g>

    <!-- slumped trenchcoat Flork sinking into mud -->
    <path d="M48,233 Q48,142 94,130 Q134,126 144,233 Z" fill="#6E7F89" stroke="${INK}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M54,228 Q56,162 72,144 Q66,178 68,228 Z" fill="#889BA6"/>
    <circle cx="88" cy="208" r="2.6" fill="#C9A546" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="108" cy="206" r="2.6" fill="#C9A546" stroke="${INK}" stroke-width="1.2"/>

    <!-- crooked drooping disconnected breathing hose -->
    <path d="M98,192 Q92,226 128,222 Q144,220 148,230" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round"/>
    <path d="M98,192 Q92,226 128,222 Q144,220 148,230" fill="none" stroke="#626A70" stroke-width="3.8" stroke-linecap="round"/>

    <!-- cracked gas mask goggles + X_X eyes + cheeky snout bandaid -->
    <circle cx="80" cy="158" r="11" fill="#C9D5D9" stroke="${INK}" stroke-width="3.2"/>
    <circle cx="110" cy="157" r="11" fill="#C9D5D9" stroke="${INK}" stroke-width="3.2"/>
    <path d="M72,152 L79,158 L74,166" fill="none" stroke="${INK}" stroke-width="1.6"/>
    <path d="M118,151 L111,158 L116,165" fill="none" stroke="${INK}" stroke-width="1.6"/>
    ${xEye(80, 158, 4.8)}
    ${xEye(110, 157, 4.8)}
    <path d="M88,169 H104 L110,192 H84 Z" fill="#4B5358" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="86" y="185" width="22" height="7" rx="2" fill="#B5923C" stroke="${INK}" stroke-width="2"/>
    ${bandaid(99, 180, 14)}

    <!-- crooked pickelhaube with bent spike -->
    <g transform="translate(92 132) rotate(-18)">
      <path d="M0,-44 Q6,-56 12,-62" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <path d="M0,-44 Q6,-56 12,-62" fill="none" stroke="#D1AB4E" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M-40,6 Q-34,-42 0,-42 Q34,-42 40,6 Z" fill="#536069" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M-42,6 Q0,0 42,6" fill="none" stroke="#D1AB4E" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M-42,6 Q0,0 42,6" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    </g>

    <!-- big messy mud mound around base & shovel -->
    <path d="M24,234 Q46,210 74,226 Q104,218 134,226 Q168,204 218,234 Z" fill="#7D6248" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="48" cy="224" r="3" fill="#54402D"/>
    <circle cx="152" cy="226" r="2.6" fill="#54402D"/>
    <circle cx="192" cy="226" r="2.8" fill="#54402D"/>
    ${sweatDrop(50, 166, 0.8)}
  `,
};

const intercessor = {
  idleBubble: "CODEX YES",
  koBubble: "NOT CODEX!",
  idleDraw: () => `
    ${groundShadow(106, 232, 66, 8)}
    <!-- backpack power-pack vents peeking above shoulders -->
    <rect x="64" y="102" width="20" height="26" rx="4" fill="#325480" stroke="${INK}" stroke-width="3.2"/>
    <rect x="128" y="102" width="20" height="26" rx="4" fill="#325480" stroke="${INK}" stroke-width="3.2"/>
    <circle cx="74" cy="112" r="4" fill="#233B59" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="138" cy="112" r="4" fill="#233B59" stroke="${INK}" stroke-width="1.6"/>

    <!-- ABSURDLY massive Ultramarine pauldrons with gleaming gold trim -->
    <g>
      <path d="M18,186 Q18,112 76,112 L86,188 Z" fill="#3B6294" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M22,184 Q24,118 76,118" fill="none" stroke="#E0B44A" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M22,184 Q24,118 76,118" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <path d="M36,136 Q46,124 62,126" fill="none" stroke="#7BA4D4" stroke-width="3.5" stroke-linecap="round"/>
      <!-- U-ish decal (horizontally symmetric so Side B flip stays accurate!) -->
      <path d="M40,148 H46 V160 Q52,170 58,160 V148 H64" fill="none" stroke="#FFFFFF" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g>
      <path d="M136,112 Q194,112 194,186 L126,188 Z" fill="#3B6294" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M136,118 Q188,118 190,184" fill="none" stroke="#E0B44A" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M136,118 Q188,118 190,184" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <path d="M150,126 Q166,124 176,136" fill="none" stroke="#7BA4D4" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M150,148 H156 V160 Q162,170 168,160 V148 H174" fill="none" stroke="#FFFFFF" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <!-- chunky blue Flork body -->
    <path d="M64,233 Q68,112 106,106 Q144,112 148,233 Z" fill="#4E79A7" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M72,158 Q74,122 100,114 Q86,126 84,158 Z" fill="#76A1CF"/>
    <!-- chest Aquila-ish squiggle & belt -->
    <path d="M76,184 L96,192 L106,186 L116,192 L136,184 L126,198 L106,194 L86,198 Z" fill="#E0B44A" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <rect x="66" y="212" width="80" height="10" rx="2" fill="#325480" stroke="${INK}" stroke-width="2.4"/>
    <rect x="98" y="210" width="16" height="14" rx="2" fill="#E0B44A" stroke="${INK}" stroke-width="2"/>

    <!-- helmet crest ridge, fierce red visor lenses & grill vent -->
    <line x1="106" y1="108" x2="106" y2="128" stroke="#325480" stroke-width="6" stroke-linecap="round"/>
    <path d="M80,131 L102,139 L84,146 Z" fill="#E03A32" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M132,131 L110,139 L128,146 Z" fill="#E03A32" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="88" cy="137" r="1.8" fill="#FFF"/>
    <circle cx="124" cy="137" r="1.8" fill="#FFF"/>
    <path d="M90,156 H122 L115,175 H97 Z" fill="#2A4263" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M99,156 V175 M106,156 V175 M113,156 V175" stroke="${INK}" stroke-width="2"/>

    <!-- chunky cereal-box bolter -->
    <g>
      <path d="M148,208 L142,229 L160,229 L164,208 Z" fill="#2F3338" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="122" y="180" width="80" height="30" rx="3.5" fill="#464B54" stroke="${INK}" stroke-width="3.4"/>
      <rect x="125" y="190" width="74" height="14" fill="#B83832" stroke="${INK}" stroke-width="2"/>
      <rect x="148" y="184" width="24" height="8" rx="1.5" fill="#8B939F" stroke="${INK}" stroke-width="1.6"/>
      <rect x="132" y="176" width="12" height="5" fill="#2F3338" stroke="${INK}" stroke-width="1.8"/>
      <rect x="202" y="188" width="13" height="13" rx="2" fill="#9AA3AD" stroke="${INK}" stroke-width="2.8"/>
      <circle cx="215" cy="194" r="2.2" fill="${INK}"/>
      <path d="M126,204 Q138,214 148,216" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(106, 232, 74, 8)}
    ${dizzyOrbit(102, 82, 40, 9)}

    <!-- comic pop trail where left pauldron flew off -->
    <path d="M68,128 Q44,126 36,162" fill="none" stroke="#8C8375" stroke-width="2" stroke-dasharray="4 4"/>

    <!-- remaining right pauldron tilted askew -->
    <g transform="rotate(14 146 148)">
      <path d="M132,120 Q186,120 186,192 L124,194 Z" fill="#3B6294" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M132,126 Q180,126 182,190" fill="none" stroke="#E0B44A" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M146,154 H152 V164 Q158,174 164,164 V154 H170" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <!-- slumped blue Flork body with exposed tiny left shoulder -->
    <path d="M62,233 Q64,120 102,114 Q142,120 144,233 Z" fill="#4E79A7" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <!-- tiny exposed scrawny arm stub where giant pauldron popped off -->
    <path d="M68,150 Q52,162 46,174" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="67" cy="148" r="5" fill="#2A4263" stroke="${INK}" stroke-width="2"/>

    <!-- Aquila squiggle & belt -->
    <path d="M74,192 L94,198 L104,193 L114,198 L134,192" fill="none" stroke="#D9AE48" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="64" y="216" width="78" height="10" rx="2" fill="#325480" stroke="${INK}" stroke-width="2.4"/>

    <!-- glowing X_X red visor eyes + helmet bandaid + dented grill -->
    <path d="M78,136 Q90,132 100,142 Q88,152 78,146 Z" fill="#1C2838"/>
    <path d="M128,136 Q116,132 106,142 Q118,152 128,146 Z" fill="#1C2838"/>
    ${xEye(89, 142, 5.2, "#F2443E")}
    ${xEye(117, 142, 5.2, "#F2443E")}
    <path d="M88,162 H118 L112,180 H94 Z" fill="#2A4263" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M97,162 V180 M103,162 L105,180 M111,162 V180" stroke="${INK}" stroke-width="2"/>
    ${bandaid(114, 122, 22)}

    <!-- popped-loose giant left pauldron tumbled onto ground -->
    <g transform="translate(42 194) rotate(-32)">
      <path d="M-22,22 Q-22,-22 18,-22 L22,22 Z" fill="#3B6294" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M-18,20 Q-16,-16 17,-16" fill="none" stroke="#E0B44A" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M-8,0 H-3 V8 Q2,16 7,8 V0 H12" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    ${star(30, 146, 6, "#FFE066")}

    <!-- smoking dropped cereal-box bolter + loose magazine -->
    <path d="M214,196 Q224,184 218,172 M222,202 Q232,190 228,178" fill="none" stroke="#8C8375" stroke-width="2.4" stroke-linecap="round"/>
    <g transform="translate(174 212) rotate(14)">
      <rect x="-32" y="-12" width="64" height="24" rx="3" fill="#464B54" stroke="${INK}" stroke-width="3.2"/>
      <rect x="-29" y="-4" width="58" height="11" fill="#A6322D" stroke="${INK}" stroke-width="1.8"/>
      <rect x="32" y="-6" width="11" height="11" rx="1.5" fill="#9AA3AD" stroke="${INK}" stroke-width="2.4"/>
    </g>
    <rect x="134" y="218" width="16" height="10" rx="1.5" fill="#2F3338" stroke="${INK}" stroke-width="2" transform="rotate(-18 142 223)"/>
  `,
};

const custodian = {
  idleBubble: "10,000 YRS",
  koBubble: "MY PLUME!",
  idleDraw: () => `
    ${groundShadow(106, 232, 66, 7)}

    <!-- tall gleaming Guardian Spear (blade tip kept cleanly >= y=62) -->
    <line x1="176" y1="232" x2="176" y2="96" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <line x1="176" y1="232" x2="176" y2="96" stroke="#B5892D" stroke-width="5.2" stroke-linecap="round"/>
    <path d="M160,104 L176,94 L192,104 L182,110 H170 Z" fill="#E8C266" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <polygon points="163,98 176,62 189,98" fill="#CFD8E3" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <polygon points="170,96 176,68 176,96" fill="#F2F6FA"/>
    <rect x="166" y="108" width="20" height="16" rx="2" fill="#464C56" stroke="${INK}" stroke-width="2.2"/>

    <!-- lush crimson horsehair plume sweeping LEFT (completely clears bubble zone!) -->
    <path d="M98,66 Q60,52 34,94 Q28,118 46,134 Q46,104 68,88 Q80,78 96,76 Z" fill="#C8322B" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M90,68 Q62,62 44,96 Q40,106 42,118" fill="none" stroke="#EA6B63" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M78,76 Q58,78 52,100" fill="none" stroke="#8F1D18" stroke-width="2.4" stroke-linecap="round"/>

    <!-- absurdly tall gleaming golden banana-cone helmet (y=62..164) -->
    <path d="M68,166 Q76,78 98,62 Q120,78 128,166 Z" fill="#EAC360" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M80,152 Q86,90 98,70 Q92,104 88,152 Z" fill="#FFF0A8"/>
    <path d="M114,158 Q116,108 106,76" fill="none" stroke="#B48422" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M70,136 Q98,130 126,136" fill="none" stroke="#B48422" stroke-width="2.6"/>
    <circle cx="98" cy="118" r="5" fill="#C8322B" stroke="${INK}" stroke-width="1.8"/>

    <!-- golden Flork torso, pauldrons & crimson tabard -->
    <path d="M44,233 Q48,162 98,158 Q148,162 152,233 Z" fill="#D4A843" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M44,196 Q46,160 72,160 L74,198 Z" fill="#E8C266" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M122,160 Q148,160 150,196 L120,198 Z" fill="#E8C266" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M86,192 H110 L114,233 H82 Z" fill="#B82E28" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <line x1="98" y1="194" x2="98" y2="232" stroke="#EAC360" stroke-width="2.4"/>
    <path d="M56,224 Q64,190 76,184" fill="none" stroke="#FFF0A8" stroke-width="3" stroke-linecap="round"/>

    <!-- tiny stoic shiny face peeking beneath banana helmet -->
    <rect x="78" y="144" width="40" height="16" rx="5" fill="#2A241A" stroke="${INK}" stroke-width="2"/>
    <circle cx="88" cy="152" r="3" fill="#FFF2A6"/>
    <circle cx="108" cy="152" r="3" fill="#FFF2A6"/>
    <path d="M90,174 H106" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>

    <!-- stick gauntlet holding spear -->
    <path d="M142,190 Q162,184 174,172" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>

    <!-- gleaming golden sparkles (left & low right, away from bubble) -->
    ${star(38, 152, 8.5, "#FFE66D")}
    ${star(58, 74, 5.5, "#FFF3A1")}
    ${star(204, 146, 7, "#FFE66D")}
  `,
  koDraw: () => `
    ${groundShadow(108, 232, 74, 7)}
    ${dizzyOrbit(96, 82, 36, 8.5)}

    <!-- snapped Guardian Spear in two jagged pieces -->
    <g>
      <!-- lower haft leaning crooked -->
      <line x1="164" y1="230" x2="180" y2="152" stroke="${INK}" stroke-width="9.5" stroke-linecap="round"/>
      <line x1="164" y1="230" x2="180" y2="152" stroke="#B5892D" stroke-width="5" stroke-linecap="round"/>
      <polygon points="175,154 180,142 184,152 188,146 184,156" fill="#F2D794" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- snapped top blade lying flat on ground -->
      <g transform="translate(192 214) rotate(78)">
        <line x1="0" y1="22" x2="0" y2="-10" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
        <line x1="0" y1="22" x2="0" y2="-10" stroke="#B5892D" stroke-width="4" stroke-linecap="round"/>
        <polygon points="-11,-8 0,-36 11,-8" fill="#CFD8E3" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      </g>
    </g>

    <!-- sadly deflated drooping red plume + loose feathers -->
    <path d="M84,96 Q44,116 38,166 Q36,192 50,204 Q56,184 54,160 Q58,128 84,110 Z" fill="#B52B25" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M72,108 Q50,126 48,168" fill="none" stroke="#801A16" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M26,184 Q34,192 30,202 Q22,194 26,184 Z" fill="#D13830" stroke="${INK}" stroke-width="1.8"/>
    <path d="M22,150 Q30,152 32,162 Q22,158 22,150 Z" fill="#D13830" stroke="${INK}" stroke-width="1.6"/>

    <!-- hilariously bent/crumpled golden banana-cone helmet -->
    <path d="M66,170 Q68,126 78,108 L68,94 Q92,82 110,80 L102,106 Q116,120 126,170 Z" fill="#E3BC58" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M78,108 L102,106 M76,122 L112,118" stroke="#A6781E" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M78,154 Q82,128 88,118" fill="none" stroke="#FFF0A8" stroke-width="3" stroke-linecap="round"/>
    <circle cx="96" cy="134" r="4.5" fill="#C8322B" stroke="${INK}" stroke-width="1.8" transform="rotate(24 96 134)"/>

    <!-- slumped golden Flork torso + crooked crimson tabard + chest bandaid -->
    <path d="M46,233 Q48,166 96,162 Q144,166 150,233 Z" fill="#C99E3D" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M84,196 H108 L104,233 H76 Z" fill="#A82A24" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M46,202 Q48,168 72,168 L74,202 Z" fill="#DCBA60" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M122,172 Q148,176 150,210 L120,206 Z" fill="#DCBA60" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    ${bandaid(122, 198, -18)}

    <!-- X_X visor eyes + mournful quivering frown -->
    <rect x="76" y="148" width="40" height="17" rx="5" fill="#2A241A" stroke="${INK}" stroke-width="2"/>
    ${xEye(86, 156, 4.6, "#FFF2A6")}
    ${xEye(106, 157, 4.6, "#FFF2A6")}
    <path d="M88,178 Q96,170 105,178" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    ${sweatDrop(134, 152, 0.78)}
  `,
};

const deathwing = {
  idleBubble: "BONK",
  koBubble: "GOT BONKED",
  idleDraw: () => `
    ${groundShadow(104, 232, 64, 7)}
    <!-- massive cartoon spiked flanged mace (kept below y=60) -->
    <g transform="rotate(24 162 150)">
      <line x1="168" y1="226" x2="168" y2="112" stroke="${INK}" stroke-width="10.5" stroke-linecap="round"/>
      <line x1="168" y1="226" x2="168" y2="112" stroke="#6E5238" stroke-width="6" stroke-linecap="round"/>
      <line x1="164" y1="186" x2="172" y2="184" stroke="#4D3723" stroke-width="2"/>
      <line x1="164" y1="194" x2="172" y2="192" stroke="#4D3723" stroke-width="2"/>
      <polygon points="168,66 176,84 160,84" fill="#CBD5E0" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="204,102 186,110 186,94" fill="#CBD5E0" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="132,102 150,94 150,110" fill="#CBD5E0" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="193,77 185,93 177,85" fill="#B5C0CC" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="143,77 159,85 151,93" fill="#B5C0CC" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="168" cy="102" r="23" fill="#9AA3AD" stroke="${INK}" stroke-width="3.6"/>
      <path d="M154,96 Q160,84 176,86 Q164,92 160,104 Z" fill="#DCE4EC"/>
      <path d="M168,80 V124 M146,102 H190" stroke="#5A626B" stroke-width="2.2"/>
    </g>
    ${star(206, 98, 6, "#FFF3A1")}

    <!-- bulky bone hooded robe Flork -->
    <path d="M44,233 Q48,116 96,104 Q146,112 156,233 Z" fill="#E8DFC8" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <!-- pointed monk cowl peak tucked left -->
    <path d="M74,114 Q62,84 48,88 Q56,104 60,126 Z" fill="#E8DFC8" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- robe shading & fold lines -->
    <path d="M52,229 Q54,158 70,136 Q66,180 68,229 Z" fill="#CFC4A8"/>
    <path d="M68,200 Q72,216 70,231 M132,196 Q136,214 134,231" fill="none" stroke="#B3A585" stroke-width="2.4" stroke-linecap="round"/>

    <!-- forest-green rope belt & hanging tassel + red collar clasp -->
    <path d="M50,204 Q102,212 150,202" fill="none" stroke="#3B6943" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M104,209 Q100,224 106,232" fill="none" stroke="#3B6943" stroke-width="4" stroke-linecap="round"/>
    <circle cx="104" cy="208" r="4" fill="#3B6943" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="102" cy="182" r="4.5" fill="#B8322C" stroke="${INK}" stroke-width="1.8"/>

    <!-- spooky shadowy void hood + fierce glowing yellow eyes -->
    <path d="M68,134 Q102,108 136,134 L128,176 Q102,188 76,176 Z" fill="#1C1A18" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M76,136 Q102,118 128,136" fill="none" stroke="#36322E" stroke-width="2.2"/>
    <circle cx="91" cy="151" r="6.5" fill="#FFE66D" opacity="0.28"/>
    <circle cx="115" cy="151" r="6.5" fill="#FFE66D" opacity="0.28"/>
    <circle cx="91" cy="151" r="4" fill="#FFE66D"/>
    <circle cx="115" cy="151" r="4" fill="#FFE66D"/>

    <!-- stick arm gripping mace -->
    <path d="M140,188 Q158,178 166,162" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(106, 232, 74, 7)}
    ${dizzyOrbit(98, 79, 40, 8.5)}

    <!-- dropped cartoon spiked flanged mace on ground -->
    <g transform="translate(182 198) rotate(82)">
      <line x1="0" y1="54" x2="0" y2="-10" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <line x1="0" y1="54" x2="0" y2="-10" stroke="#6E5238" stroke-width="5.5" stroke-linecap="round"/>
      <polygon points="0,-46 8,-28 -8,-28" fill="#CBD5E0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="34,-12 16,-4 16,-20" fill="#CBD5E0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="-34,-12 -16,-20 -16,-4" fill="#CBD5E0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="0" cy="-12" r="21" fill="#9AA3AD" stroke="${INK}" stroke-width="3.4"/>
      <path d="M-12,-18 Q-6,-28 8,-26" fill="none" stroke="#DCE4EC" stroke-width="2.6" stroke-linecap="round"/>
    </g>
    <path d="M168,166 L176,160 M186,164 L194,158" stroke="#8C8375" stroke-width="2" stroke-linecap="round"/>

    <!-- slumped bone robe Flork -->
    <path d="M40,233 Q42,130 94,116 Q142,122 152,233 Z" fill="#DDD3B9" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <!-- cowl peak drooping way over left side -->
    <path d="M62,128 Q32,120 26,144 Q42,144 54,152 Z" fill="#DDD3B9" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M52,229 Q54,166 72,148 Q64,186 68,229 Z" fill="#C4B89B"/>

    <!-- loose tilted green rope belt & crooked red clasp -->
    <path d="M44,212 Q96,220 148,208" fill="none" stroke="#3B6943" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M92,216 Q88,228 96,233" fill="none" stroke="#3B6943" stroke-width="3.8" stroke-linecap="round"/>
    <circle cx="96" cy="189" r="4.2" fill="#B8322C" stroke="${INK}" stroke-width="1.8"/>

    <!-- giant cartoon bump + bandaid poking out top of slipped hood -->
    ${bump(108, 108, 16, 14)}
    ${bandaid(110, 105, 18)}

    <!-- slipped crooked void hood + glowing yellow X_X eyes -->
    <g transform="rotate(-10 98 152)">
      <path d="M64,136 Q98,112 132,136 L124,178 Q98,189 72,178 Z" fill="#1C1A18" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      ${xEye(86, 152, 5.5, "#FFE66D")}
      ${xEye(111, 152, 5.5, "#FFE66D")}
    </g>

    ${star(44, 106, 6, "#FFE066")}
  `,
};

export const IMPERIUM_TROOPS_DOODLES = { cadian, krieg, intercessor, custodian, deathwing };
