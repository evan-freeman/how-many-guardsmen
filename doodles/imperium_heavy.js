// Bespoke Napkin / Flork doodles for Imperium super-heavy units & Primarch.
// Zero external assets, zero embedded SVG markup labels (all words live in speech bubbles).

import { INK, PAPER, groundShadow, xEye, spiralEye, bandaid, star, dizzyOrbit, bump, sweatDrop } from "./core.js";

const guilliman = {
  idleBubble: "CELL B4!",
  koBubble: "CELL #REF!",
  idleDraw: () => `
    ${groundShadow(108, 232, 74, 7)}
    <!-- dramatic royal cape peeking behind -->
    <path d="M48,144 Q28,176 24,234 L64,234 L62,150 Z" fill="#B83227" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M36,192 Q32,212 34,232" fill="none" stroke="#8A2018" stroke-width="2" stroke-linecap="round"/>

    <!-- sparkle glints near crown (left side, clear of bubble zone) -->
    ${star(44, 96, 6.5, "#FFE066")}
    ${star(56, 76, 4.5, "#FFF08A")}

    <!-- regal blue shoulder trim -->
    <path d="M28,176 Q26,134 58,134 L64,182 Z" fill="#3B6294" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M33,144 Q44,136 58,138" fill="none" stroke="#E8C266" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M38,156 Q44,170 50,156" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>

    <!-- Primarch blue Flork body -->
    <path d="M48,236 Q50,118 90,112 Q130,118 132,236 Z" fill="#4E79A7" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M62,232 Q62,190 68,174" fill="none" stroke="#35577D" stroke-width="2.4" stroke-linecap="round"/>
    <!-- gold chest harness & brooch -->
    <path d="M56,194 L90,214 L124,194" fill="none" stroke="#E8C266" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M56,194 L90,214 L124,194" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="90" cy="212" r="7.5" fill="#F0C850" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="90" cy="212" r="3" fill="#B83227"/>

    <!-- gleaming golden laurel wreath -->
    <path d="M52,126 Q90,94 128,126" fill="none" stroke="#C6972C" stroke-width="4.5" stroke-linecap="round"/>
    <ellipse cx="56" cy="117" rx="8" ry="4" transform="rotate(-48 56 117)" fill="#F0C850" stroke="${INK}" stroke-width="1.8"/>
    <ellipse cx="66" cy="107" rx="8" ry="4" transform="rotate(-32 66 107)" fill="#F5D76E" stroke="${INK}" stroke-width="1.8"/>
    <ellipse cx="78" cy="100" rx="8" ry="4" transform="rotate(-16 78 100)" fill="#F0C850" stroke="${INK}" stroke-width="1.8"/>
    <ellipse cx="90" cy="96" rx="7.5" ry="4" fill="#FFE680" stroke="${INK}" stroke-width="1.8"/>
    <ellipse cx="102" cy="100" rx="8" ry="4" transform="rotate(16 102 100)" fill="#F0C850" stroke="${INK}" stroke-width="1.8"/>
    <ellipse cx="114" cy="107" rx="8" ry="4" transform="rotate(32 114 107)" fill="#F5D76E" stroke="${INK}" stroke-width="1.8"/>
    <ellipse cx="124" cy="117" rx="8" ry="4" transform="rotate(48 124 117)" fill="#F0C850" stroke="${INK}" stroke-width="1.8"/>

    <!-- exasperated Primarch face -->
    <path d="M66,134 L86,143 M114,134 L94,143" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="78" cy="150" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="102" cy="150" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="80" cy="150" r="2.5" fill="${INK}"/>
    <circle cx="104" cy="150" r="2.5" fill="${INK}"/>
    <!-- stressed under-eye bags -->
    <path d="M72,158 Q78,161 84,158 M96,158 Q102,161 108,158" fill="none" stroke="#304A6E" stroke-width="1.8" stroke-linecap="round"/>
    <!-- gritted teeth rectangle -->
    <rect x="76" y="166" width="28" height="10" rx="3" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"/>
    <path d="M83,166 V176 M90,166 V176 M97,166 V176 M76,171 H104" stroke="${INK}" stroke-width="1.4"/>
    ${sweatDrop(46, 128, 0.72)}

    <!-- crisp green-header spreadsheet clipboard -->
    <g transform="rotate(6 178 174)">
      <!-- tan backing board -->
      <rect x="136" y="126" width="84" height="96" rx="6" fill="#C69C6D" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <!-- silver clip -->
      <rect x="160" y="118" width="36" height="14" rx="3" fill="#C4CCD4" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="169" cy="125" r="1.8" fill="${INK}"/>
      <circle cx="187" cy="125" r="1.8" fill="${INK}"/>
      <!-- white sheet -->
      <rect x="142" y="134" width="72" height="82" rx="2" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4"/>
      <!-- crisp green header -->
      <rect x="142" y="134" width="72" height="16" fill="#2E7D32" stroke="${INK}" stroke-width="2"/>
      <line x1="149" y1="142" x2="180" y2="142" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <circle cx="203" cy="142" r="3" fill="#A5D6A7"/>
      <!-- highlighted row & active green cell -->
      <rect x="143" y="166" width="70" height="15" fill="#C8E6C9"/>
      <rect x="166" y="166" width="24" height="15" fill="#43A047" stroke="#1B5E20" stroke-width="2"/>
      <!-- grid lines -->
      <path d="M142,166 H214 M142,181 H214 M142,196 H214 M166,150 V216 M190,150 V216" stroke="#66BB6A" stroke-width="1.6"/>
      <!-- marker data bars (no glyphs) -->
      <line x1="147" y1="158" x2="160" y2="158" stroke="#8C939E" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="171" y1="158" x2="185" y2="158" stroke="#8C939E" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="195" y1="158" x2="207" y2="158" stroke="#8C939E" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="147" y1="188" x2="161" y2="188" stroke="#8C939E" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="171" y1="188" x2="182" y2="188" stroke="#2E7D32" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="195" y1="204" x2="208" y2="204" stroke="#8C939E" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="147" y1="204" x2="158" y2="204" stroke="#8C939E" stroke-width="2.2" stroke-linecap="round"/>
      <!-- highlighted cell white bar -->
      <line x1="171" y1="173.5" x2="185" y2="173.5" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
    </g>

    <!-- stick arm holding red marker stylus tapping the green cell -->
    <path d="M122,186 Q137,185 151,178" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    <g transform="rotate(-24 156 176)">
      <rect x="144" y="172" width="22" height="6" rx="1.5" fill="#D9382F" stroke="${INK}" stroke-width="1.8"/>
      <polygon points="166,172 173,175 166,178" fill="#F4D3A1" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(112, 232, 82, 8)}
    <!-- crumpled cape pile behind -->
    <path d="M22,234 Q18,200 44,186 L62,234 Z" fill="#A62B22" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>

    <!-- dizzy orbit kept cleanly below bubble zone -->
    ${dizzyOrbit(76, 82, 34, 8)}

    <!-- slumped tilted blue Flork -->
    <g transform="rotate(-8 86 226)">
      <path d="M44,236 Q42,126 84,118 Q126,124 128,236 Z" fill="#4E79A7" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- scuffed crooked gold harness -->
      <path d="M52,198 L86,214 L120,192" fill="none" stroke="#D4A843" stroke-width="4.6" stroke-linecap="round"/>
      <circle cx="86" cy="212" r="6.5" fill="#D4A843" stroke="${INK}" stroke-width="2"/>

      <!-- forehead bump peeking above slipped wreath -->
      ${bump(98, 108, 12, 9)}

      <!-- crooked golden laurel wreath slipped over brow -->
      <g transform="translate(82 132) rotate(-18)">
        <path d="M-36,8 Q0,-20 36,8" fill="none" stroke="#B78922" stroke-width="4.5" stroke-linecap="round"/>
        <ellipse cx="-30" cy="0" rx="8" ry="4" transform="rotate(-40 -30 0)" fill="#E8C266" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="-18" cy="-8" rx="8" ry="4" transform="rotate(-24 -18 -8)" fill="#F0C850" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="-4" cy="-12" rx="7.5" ry="4" fill="#E8C266" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="10" cy="-9" rx="8" ry="4" transform="rotate(20 10 -9)" fill="#F0C850" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="22" cy="-1" rx="8" ry="4" transform="rotate(36 22 -1)" fill="#E8C266" stroke="${INK}" stroke-width="1.8"/>
      </g>

      <!-- white/ink X_X eyes -->
      <circle cx="72" cy="155" r="9" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="98" cy="153" r="9" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4"/>
      ${xEye(72, 155, 5.2, INK)}
      ${xEye(98, 153, 5.2, INK)}

      <!-- wavy defeated mouth -->
      <path d="M72,175 Q80,168 88,175 Q96,168 104,175" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
      <!-- cheek band-aid -->
      ${bandaid(62, 174, 18)}
      <!-- floppy stick arm -->
      <path d="M118,186 Q134,198 138,214" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    </g>

    <!-- loose popped laurel leaf tumbling down -->
    <ellipse cx="128" cy="116" rx="7" ry="3.5" transform="rotate(52 128 116)" fill="#F0C850" stroke="${INK}" stroke-width="1.8"/>

    <!-- snapped pencil halves on the floor -->
    <g transform="rotate(14 132 228)">
      <rect x="112" y="225" width="16" height="6" rx="1" fill="#D9382F" stroke="${INK}" stroke-width="1.8"/>
      <polygon points="128,225 132,228 128,231" fill="#F4D3A1"/>
    </g>
    <g transform="rotate(-18 144 229)">
      <rect x="136" y="226" width="12" height="5" rx="1" fill="#D9382F" stroke="${INK}" stroke-width="1.8"/>
      <polygon points="148,226 154,228.5 148,231" fill="#F4D3A1" stroke="${INK}" stroke-width="1.4"/>
    </g>

    <!-- cracked tilted spreadsheet clipboard with red error header -->
    <g transform="translate(174 172) rotate(20)">
      <rect x="-40" y="-44" width="80" height="88" rx="5" fill="#B88B5D" stroke="${INK}" stroke-width="3.4"/>
      <rect x="-18" y="-51" width="36" height="12" rx="3" transform="rotate(-8 0 -45)" fill="#C4CCD4" stroke="${INK}" stroke-width="2.2"/>
      <!-- sheet -->
      <rect x="-34" y="-36" width="68" height="74" rx="2" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4"/>
      <!-- red error header -->
      <rect x="-34" y="-36" width="68" height="16" fill="#C8322B" stroke="${INK}" stroke-width="2"/>
      <line x1="-26" y1="-28" x2="4" y2="-28" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>
      ${xEye(22, -28, 3.8, "#FFFFFF")}
      <!-- red error cells -->
      <rect x="-33" y="-6" width="66" height="14" fill="#FFCDD2"/>
      <rect x="-11" y="-6" width="22" height="14" fill="#D9382F" stroke="#7D1B16" stroke-width="1.8"/>
      ${xEye(0, 1, 3.6, "#FFFFFF")}
      <!-- pink grid -->
      <path d="M-34,-6 H34 M-34,8 H34 M-34,22 H34 M-11,-20 V38 M11,-20 V38" stroke="#D98A87" stroke-width="1.6"/>
      <!-- jagged diagonal crack lines -->
      <path d="M-4,-36 L-12,-14 L4,-4 L-10,16 L10,38" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M-12,-14 L-34,-2 M4,-4 L34,-14 M-10,16 L-32,26" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    </g>

    <!-- torn paper corner fragment on ground -->
    <polygon points="204,226 226,214 222,232" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M210,224 L219,220" stroke="#D98A87" stroke-width="1.6"/>
  `,
};

const baneblade = {
  idleBubble: "11 BARRELS",
  koBubble: "0 BARRELS",
  idleDraw: () => `
    ${groundShadow(112, 224, 96, 8)}

    <!-- exhaust puffs on left rear (clear of top-right bubble) -->
    <circle cx="30" cy="84" r="9" fill="#E6E9ED" stroke="#7A828A" stroke-width="2"/>
    <circle cx="20" cy="70" r="7" fill="#F0F2F5" stroke="#8C939E" stroke-width="1.8"/>
    <circle cx="42" cy="96" r="7" fill="#D9DEE4" stroke="#6E747C" stroke-width="2"/>
    <!-- rear smokestack -->
    <rect x="38" y="102" width="12" height="34" rx="2" fill="#5E646E" stroke="${INK}" stroke-width="2.8"/>

    <!-- whip radio antenna on rear-left turret -->
    <line x1="68" y1="90" x2="58" y2="52" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="58" cy="51" r="3" fill="#D9382F" stroke="${INK}" stroke-width="1.4"/>

    <!-- 11 BARRELS bristling everywhere! -->
    <!-- 1: main turret Battle Cannon -->
    <rect x="144" y="104" width="72" height="14" rx="2" fill="#68707A" stroke="${INK}" stroke-width="3.2"/>
    <rect x="210" y="101" width="14" height="20" rx="2" fill="#50565E" stroke="${INK}" stroke-width="2.8"/>
    <line x1="176" y1="104" x2="176" y2="118" stroke="${INK}" stroke-width="2"/>
    <!-- 2: coaxial turret gun -->
    <rect x="148" y="122" width="34" height="6" rx="1.5" fill="#68707A" stroke="${INK}" stroke-width="2.2"/>
    <!-- 3: stubby hull Demolisher cannon -->
    <rect x="166" y="142" width="46" height="14" rx="2" fill="#5E656E" stroke="${INK}" stroke-width="3"/>
    <line x1="204" y1="142" x2="204" y2="156" stroke="${INK}" stroke-width="2"/>
    <!-- 4 & 5: right sponson twin lascannons -->
    <rect x="172" y="160" width="46" height="6" rx="1.5" fill="#68707A" stroke="${INK}" stroke-width="2.2"/>
    <rect x="172" y="168" width="40" height="6" rx="1.5" fill="#68707A" stroke="${INK}" stroke-width="2.2"/>
    <!-- 6: front lower heavy bolter -->
    <rect x="168" y="177" width="26" height="5" rx="1" fill="#50565E" stroke="${INK}" stroke-width="2"/>
    <!-- 7: pintle turret top gun sticking boldly left off cupola -->
    <rect x="44" y="81" width="30" height="6.5" rx="1.5" fill="#68707A" stroke="${INK}" stroke-width="2.2"/>
    <!-- 8: rear turret backup barrel (left) -->
    <rect x="28" y="108" width="36" height="8" rx="2" fill="#68707A" stroke="${INK}" stroke-width="2.4"/>
    <!-- 9 & 10: left sponson twin barrels -->
    <rect x="14" y="144" width="30" height="7" rx="1.5" fill="#68707A" stroke="${INK}" stroke-width="2.4"/>
    <rect x="18" y="154" width="26" height="6" rx="1.5" fill="#68707A" stroke="${INK}" stroke-width="2.2"/>
    <!-- 11: cheeky rear low stubby gun -->
    <rect x="22" y="168" width="20" height="6" rx="1.5" fill="#50565E" stroke="${INK}" stroke-width="2.2"/>

    <!-- commander cupola hatch -->
    <path d="M72,92 V82 Q85,77 98,82 V92 Z" fill="#8C846E" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- boxy super-heavy turret -->
    <rect x="62" y="90" width="90" height="44" rx="7" fill="#A39A80" stroke="${INK}" stroke-width="3.8"/>
    <line x1="70" y1="98" x2="144" y2="98" stroke="#BFB69C" stroke-width="2.6" stroke-linecap="round"/>

    <!-- boxy armored hull -->
    <rect x="36" y="132" width="144" height="58" rx="8" fill="#8C846E" stroke="${INK}" stroke-width="3.8"/>
    <!-- armor panel plate & red/cream stripe -->
    <rect x="48" y="144" width="84" height="32" rx="4" fill="#7D7560" stroke="${INK}" stroke-width="2.2"/>
    <rect x="60" y="145" width="12" height="30" fill="#B83227"/>
    <rect x="72" y="145" width="6" height="30" fill="${PAPER}"/>
    <!-- glowing front headlight -->
    <rect x="172" y="137" width="8" height="8" rx="2" fill="#FFF08A" stroke="${INK}" stroke-width="2"/>
    <!-- sponson turret box -->
    <rect x="142" y="154" width="34" height="26" rx="4" fill="#9A9178" stroke="${INK}" stroke-width="2.6"/>
    <!-- hull rivets -->
    <circle cx="44" cy="140" r="2" fill="${INK}"/>
    <circle cx="136" cy="140" r="2" fill="${INK}"/>
    <circle cx="44" cy="180" r="2" fill="${INK}"/>
    <circle cx="136" cy="180" r="2" fill="${INK}"/>
    <circle cx="149" cy="160" r="1.8" fill="${INK}"/>
    <circle cx="169" cy="160" r="1.8" fill="${INK}"/>

    <!-- chunky treads with teeth ticks -->
    <rect x="24" y="182" width="168" height="38" rx="19" fill="#43474F" stroke="${INK}" stroke-width="3.8"/>
    <path d="M46,182 V188 M68,182 V188 M90,182 V188 M112,182 V188 M134,182 V188 M156,182 V188 M174,182 V188 M46,214 V220 M72,214 V220 M98,214 V220 M124,214 V220 M150,214 V220" stroke="#26292E" stroke-width="2.4"/>
    <!-- road wheels -->
    <circle cx="48" cy="201" r="10.5" fill="#8B939F" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="48" cy="201" r="4" fill="#525861"/>
    <circle cx="78" cy="201" r="10.5" fill="#8B939F" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="78" cy="201" r="4" fill="#525861"/>
    <circle cx="108" cy="201" r="10.5" fill="#8B939F" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="108" cy="201" r="4" fill="#525861"/>
    <circle cx="138" cy="201" r="10.5" fill="#8B939F" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="138" cy="201" r="4" fill="#525861"/>
    <circle cx="168" cy="201" r="10.5" fill="#8B939F" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="168" cy="201" r="4" fill="#525861"/>

    <!-- smug tank Flork eyes & smirk -->
    <circle cx="96" cy="112" r="4.2" fill="${INK}"/>
    <circle cx="122" cy="112" r="4.2" fill="${INK}"/>
    <circle cx="97.5" cy="110.5" r="1.3" fill="#FFFFFF"/>
    <circle cx="123.5" cy="110.5" r="1.3" fill="#FFFFFF"/>
    <line x1="88" y1="106" x2="104" y2="108" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    <line x1="114" y1="108" x2="130" y2="106" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M98,123 Q110,130 122,121" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(106, 224, 92, 8)}
    ${groundShadow(208, 224, 15, 4)}

    <!-- dizzy stars below bubble zone -->
    ${star(158, 72, 6.5, "#FFE066")}
    ${star(182, 88, 5, "#FF9F43")}

    <!-- tiny white surrender flag poking up from open hatch (left of bubble) -->
    <line x1="78" y1="98" x2="64" y2="62" stroke="#7D5636" stroke-width="3" stroke-linecap="round"/>
    <path d="M64,62 Q48,66 34,60 Q32,74 36,84 Q50,82 68,78 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M46,66 Q48,74 44,80" fill="none" stroke="#CBD5E0" stroke-width="1.8"/>

    <!-- tilted crashed tank group -->
    <g transform="rotate(4 106 186)">
      <!-- rear smoke puffs -->
      <circle cx="30" cy="110" r="10" fill="#DDE2E8" stroke="#6E747C" stroke-width="2"/>
      <circle cx="18" cy="126" r="8" fill="#E8ECEF" stroke="#7A828A" stroke-width="1.8"/>
      <rect x="38" y="120" width="12" height="22" rx="2" fill="#50565E" stroke="${INK}" stroke-width="2.6"/>

      <!-- popped crooked turret hatch lid -->
      <rect x="64" y="80" width="26" height="8" rx="2" transform="rotate(-38 77 84)" fill="#8C846E" stroke="${INK}" stroke-width="2.6"/>

      <!-- drooping bent barrels -->
      <!-- bent main cannon -->
      <path d="M144,108 Q186,108 198,156 L210,152 Q196,94 144,96 Z" fill="#68707A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="197" y="149" width="18" height="11" rx="2" transform="rotate(74 206 154.5)" fill="#50565E" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="212" cy="171" r="6" fill="#E2E6EA" stroke="#7A828A" stroke-width="1.8"/>
      <circle cx="222" cy="166" r="4.5" fill="#F0F2F5" stroke="#8C939E" stroke-width="1.6"/>
      <!-- bent demolisher & side barrels -->
      <path d="M164,148 Q188,148 190,174 L200,173 Q196,138 164,138 Z" fill="#5E656E" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M164,166 Q180,168 182,184" fill="none" stroke="#68707A" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M164,166 Q180,168 182,184" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M36,112 Q20,114 16,136" fill="none" stroke="#68707A" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M36,112 Q20,114 16,136" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <path d="M34,152 Q18,154 14,174" fill="none" stroke="#68707A" stroke-width="6" stroke-linecap="round"/>
      <path d="M34,152 Q18,154 14,174" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>

      <!-- dented turret -->
      <rect x="62" y="90" width="90" height="44" rx="7" fill="#988F77" stroke="${INK}" stroke-width="3.8"/>
      <!-- soot smudge & dent crack -->
      <ellipse cx="140" cy="100" rx="11" ry="7" fill="rgba(34,32,29,0.22)"/>
      <path d="M68,120 L78,114 L74,104" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>

      <!-- hull -->
      <rect x="36" y="132" width="144" height="58" rx="8" fill="#847B65" stroke="${INK}" stroke-width="3.8"/>
      <rect x="48" y="144" width="84" height="32" rx="4" fill="#756E59" stroke="${INK}" stroke-width="2.2"/>
      <rect x="60" y="145" width="12" height="30" fill="#9E2D24"/>
      <rect x="72" y="145" width="6" height="30" fill="#EAE5D8"/>
      <!-- broken dark sponson box -->
      <rect x="142" y="154" width="32" height="24" rx="4" fill="#8C836B" stroke="${INK}" stroke-width="2.6"/>

      <!-- chassis band-aid -->
      ${bandaid(104, 162, -12)}

      <!-- treads with missing wheel recess -->
      <rect x="24" y="182" width="166" height="38" rx="19" fill="#43474F" stroke="${INK}" stroke-width="3.8"/>
      <circle cx="48" cy="201" r="10.5" fill="#8B939F" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="48" cy="201" r="4" fill="#525861"/>
      <circle cx="78" cy="201" r="10.5" fill="#8B939F" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="78" cy="201" r="4" fill="#525861"/>
      <circle cx="108" cy="201" r="10.5" fill="#8B939F" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="108" cy="201" r="4" fill="#525861"/>
      <circle cx="138" cy="201" r="10.5" fill="#8B939F" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="138" cy="201" r="4" fill="#525861"/>
      <!-- empty dark socket where 5th wheel popped out -->
      <circle cx="168" cy="201" r="10.5" fill="#23262B" stroke="#181A1E" stroke-width="2.4" stroke-dasharray="4 3"/>

      <!-- X_X turret eyes & wobbly frown -->
      <circle cx="96" cy="112" r="8" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="122" cy="112" r="8" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"/>
      ${xEye(96, 112, 4.8, INK)}
      ${xEye(122, 112, 4.8, INK)}
      <path d="M98,127 Q110,120 122,127" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    </g>

    <!-- loose popped-off road wheel with bounce lines -->
    <path d="M188,200 Q196,192 204,196" fill="none" stroke="#8C8375" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/>
    <circle cx="208" cy="211" r="11" fill="#8B939F" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="208" cy="211" r="4.5" fill="#464A52" stroke="${INK}" stroke-width="1.6"/>
    <line x1="204" y1="204" x2="212" y2="218" stroke="#525861" stroke-width="1.6"/>
  `,
};

const castellan = {
  idleBubble: "PEW PEW",
  koBubble: "ION DOWN!",
  idleDraw: () => `
    ${groundShadow(110, 232, 62, 7)}

    <!-- gangly stick legs with joint bolts & boxy retro feet -->
    <line x1="88" y1="186" x2="82" y2="226" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
    <line x1="130" y1="186" x2="136" y2="226" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
    <circle cx="85" cy="206" r="5" fill="#8B939F" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="133" cy="206" r="5" fill="#8B939F" stroke="${INK}" stroke-width="2.2"/>
    <rect x="64" y="222" width="32" height="12" rx="4" fill="#68707A" stroke="${INK}" stroke-width="3"/>
    <rect x="122" y="222" width="32" height="12" rx="4" fill="#68707A" stroke="${INK}" stroke-width="3"/>

    <!-- little waist tabard banner -->
    <path d="M96,186 H122 L120,214 L109,204 L98,214 Z" fill="#C8322B" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <line x1="109" y1="188" x2="109" y2="200" stroke="#E8C266" stroke-width="3" stroke-linecap="round"/>

    <!-- left plasma stub arm -->
    <rect x="26" y="136" width="40" height="18" rx="4" fill="#CBD5E0" stroke="${INK}" stroke-width="3"/>
    <rect x="34" y="139" width="20" height="12" rx="2" fill="#63B3ED" stroke="#2B6CB0" stroke-width="1.6"/>
    <path d="M40,139 V151 M46,139 V151" stroke="#EBF8FF" stroke-width="1.6"/>

    <!-- shoulder siege cannons (right stays well below bubble zone) -->
    <rect x="40" y="72" width="28" height="42" rx="3" fill="#68707A" stroke="${INK}" stroke-width="3"/>
    <polygon points="46,72 50,64 54,72" fill="#D9382F" stroke="${INK}" stroke-width="1.6"/>
    <polygon points="56,72 60,64 64,72" fill="#D9382F" stroke="${INK}" stroke-width="1.6"/>

    <rect x="148" y="76" width="28" height="38" rx="3" fill="#68707A" stroke="${INK}" stroke-width="3"/>
    <line x1="154" y1="84" x2="170" y2="84" stroke="${INK}" stroke-width="2"/>
    <line x1="154" y1="92" x2="170" y2="92" stroke="${INK}" stroke-width="2"/>

    <!-- sloped knight shoulder pauldrons -->
    <path d="M44,132 Q48,98 76,104 L74,142 Z" fill="#3B6294" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M50,112 Q60,104 72,107" fill="none" stroke="#E8C266" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M174,132 Q170,98 142,104 L144,142 Z" fill="#3B6294" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M168,112 Q158,104 146,107" fill="none" stroke="#E8C266" stroke-width="3.2" stroke-linecap="round"/>

    <!-- boxy retro-robot torso -->
    <rect x="64" y="110" width="90" height="78" rx="10" fill="#5D84B0" stroke="${INK}" stroke-width="3.8"/>
    <rect x="70" y="116" width="78" height="66" rx="6" fill="none" stroke="#3F648C" stroke-width="1.8"/>
    <!-- corner rivets -->
    <circle cx="74" cy="122" r="2" fill="${INK}"/>
    <circle cx="144" cy="122" r="2" fill="${INK}"/>
    <circle cx="74" cy="176" r="2" fill="${INK}"/>
    <circle cx="144" cy="176" r="2" fill="${INK}"/>

    <!-- chest dials & retro lamps -->
    <circle cx="88" cy="146" r="11.5" fill="#FFFFFF" stroke="${INK}" stroke-width="2.6"/>
    <line x1="88" y1="146" x2="95" y2="139" stroke="#D9382F" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="88" cy="146" r="2.2" fill="${INK}"/>

    <circle cx="128" cy="146" r="11.5" fill="#FFE66D" stroke="${INK}" stroke-width="2.6"/>
    <line x1="128" y1="146" x2="122" y2="139" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="128" cy="146" r="2.2" fill="${INK}"/>

    <circle cx="96" cy="171" r="3.2" fill="#58C472" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="109" cy="171" r="3.2" fill="#FFE066" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="122" cy="171" r="3.2" fill="#D9382F" stroke="${INK}" stroke-width="1.6"/>

    <!-- golden visor head -->
    <rect x="90" y="76" width="38" height="34" rx="6" fill="#E8C266" stroke="${INK}" stroke-width="3.2"/>
    <path d="M98,76 Q109,65 120,76 Z" fill="#C8322B" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <rect x="94" y="86" width="30" height="14" rx="3" fill="#2A2E35" stroke="${INK}" stroke-width="2"/>
    <circle cx="102" cy="93" r="3.2" fill="#FFF08A"/>
    <circle cx="116" cy="93" r="3.2" fill="#FFF08A"/>
    <path d="M101,103 V109 M109,103 V109 M117,103 V109" stroke="${INK}" stroke-width="1.8"/>

    <!-- comically long glowing Volcano Lance arm -->
    <rect x="150" y="133" width="62" height="18" rx="4" fill="#CBD5E0" stroke="${INK}" stroke-width="3.2"/>
    <!-- glowing cooling coils -->
    <rect x="163" y="136" width="30" height="12" rx="2" fill="#FF6B4A" stroke="${INK}" stroke-width="1.6"/>
    <line x1="170" y1="136" x2="170" y2="148" stroke="#FFE66D" stroke-width="2.4"/>
    <line x1="178" y1="136" x2="178" y2="148" stroke="#FFE66D" stroke-width="2.4"/>
    <line x1="186" y1="136" x2="186" y2="148" stroke="#FFE66D" stroke-width="2.4"/>
    <!-- flared emitter nozzle & laser zap hint -->
    <path d="M209,129 L221,127 V157 L209,155 Z" fill="#68707A" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <line x1="221" y1="142" x2="229" y2="142" stroke="#E0423A" stroke-width="5" stroke-linecap="round"/>
    <line x1="221" y1="133" x2="227" y2="128" stroke="#FFE066" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="221" y1="151" x2="227" y2="156" stroke="#FFE066" stroke-width="2.2" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 232, 68, 8)}

    <!-- rising smoke clouds & dizzy stars (below y=58 bubble zone) -->
    <circle cx="50" cy="84" r="11" fill="#E2E6EA" stroke="#6E747C" stroke-width="2"/>
    <circle cx="64" cy="74" r="8" fill="#EEF1F4" stroke="#7A828A" stroke-width="1.8"/>
    ${star(194, 78, 7.5, "#FFE066")}
    ${star(38, 108, 6, "#FF9F43")}
    ${star(178, 108, 5, "#FFE066")}

    <!-- tilted smoking chassis -->
    <g transform="translate(106 184) rotate(11) translate(-106 -184)">
      <!-- buckled stick legs -->
      <path d="M88,186 L74,208 L82,228" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M130,186 L142,206 L132,228" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="75" cy="208" r="4.5" fill="#8B939F" stroke="${INK}" stroke-width="2"/>
      <circle cx="141" cy="206" r="4.5" fill="#8B939F" stroke="${INK}" stroke-width="2"/>
      <rect x="64" y="222" width="30" height="11" rx="4" transform="rotate(-12 79 227)" fill="#68707A" stroke="${INK}" stroke-width="2.8"/>
      <rect x="118" y="222" width="30" height="11" rx="4" transform="rotate(8 133 227)" fill="#68707A" stroke="${INK}" stroke-width="2.8"/>

      <!-- crooked waist banner -->
      <path d="M96,186 H122 L116,214 L107,204 L94,212 Z" fill="#A62B22" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>

      <!-- drooping left plasma arm -->
      <g transform="translate(58 140) rotate(56)">
        <rect x="-32" y="-8" width="36" height="16" rx="4" fill="#B5BDC4" stroke="${INK}" stroke-width="2.8"/>
        <rect x="-24" y="-5" width="18" height="10" rx="2" fill="#4A5568" stroke="${INK}" stroke-width="1.4"/>
      </g>

      <!-- tilted left shoulder pod -->
      <rect x="38" y="76" width="28" height="38" rx="3" transform="rotate(-14 52 95)" fill="#68707A" stroke="${INK}" stroke-width="3"/>
      <!-- tilted right shoulder pod with curly sparking wire -->
      <rect x="148" y="78" width="26" height="36" rx="3" transform="rotate(14 161 96)" fill="#68707A" stroke="${INK}" stroke-width="3"/>
      <path d="M164,82 Q178,72 172,92 Q188,80 184,100" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <polygon points="184,96 188,104 182,103 186,112 176,101 182,102" fill="#FFE066" stroke="#C8322B" stroke-width="1.2" stroke-linejoin="round"/>

      <!-- pauldrons -->
      <path d="M44,132 Q48,98 76,104 L74,142 Z" fill="#3B6294" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M174,132 Q170,98 142,104 L144,142 Z" fill="#3B6294" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>

      <!-- boxy torso with soot patch -->
      <rect x="64" y="110" width="90" height="78" rx="10" fill="#5377A0" stroke="${INK}" stroke-width="3.8"/>
      <ellipse cx="140" cy="126" rx="14" ry="10" fill="rgba(34,32,29,0.22)"/>

      <!-- cracked chest dials -->
      <circle cx="88" cy="146" r="11.5" fill="#E8E4D8" stroke="${INK}" stroke-width="2.6"/>
      <path d="M80,140 L89,146 L96,139 M89,146 L86,156" fill="none" stroke="${INK}" stroke-width="1.6"/>
      <line x1="88" y1="146" x2="88" y2="155" stroke="#D9382F" stroke-width="2.2" stroke-linecap="round"/>

      <circle cx="128" cy="146" r="11.5" fill="#787C82" stroke="${INK}" stroke-width="2.6"/>
      <path d="M121,140 L135,152 M134,140 L122,152" stroke="#36393D" stroke-width="1.8"/>

      <!-- chest band-aid -->
      ${bandaid(108, 168, -14)}

      <!-- crooked golden visor head with yellow X_X eyes -->
      <g transform="translate(109 94) rotate(-20) translate(-109 -94)">
        <rect x="90" y="76" width="38" height="34" rx="6" fill="#E8C266" stroke="${INK}" stroke-width="3.2"/>
        <path d="M98,76 Q109,66 120,76 Z" fill="#A62B22" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="94" y="86" width="30" height="14" rx="3" fill="#23272D" stroke="${INK}" stroke-width="2"/>
        ${xEye(102, 93, 4.2, "#FFE066")}
        ${xEye(116, 93, 4.2, "#FFE066")}
        <path d="M101,103 V109 M109,103 V109 M117,103 V109" stroke="${INK}" stroke-width="1.8"/>
      </g>

      <!-- drooping broken Volcano Lance arm -->
      <g transform="translate(154 142) rotate(54)">
        <rect x="0" y="-9" width="32" height="18" rx="3" fill="#CBD5E0" stroke="${INK}" stroke-width="3"/>
        <path d="M28,-8 L36,-2 L28,4 L35,9" fill="none" stroke="${INK}" stroke-width="2"/>
        <g transform="translate(34 4) rotate(14)">
          <rect x="0" y="-9" width="30" height="18" rx="3" fill="#B5BDC4" stroke="${INK}" stroke-width="3"/>
          <rect x="4" y="-6" width="16" height="12" rx="2" fill="#5A4B47" stroke="${INK}" stroke-width="1.4"/>
          <path d="M26,-12 L34,-14 V14 L26,12 Z" fill="#50565E" stroke="${INK}" stroke-width="2.4"/>
          <circle cx="38" cy="0" r="6" fill="#E2E6EA" stroke="#7A828A" stroke-width="1.6"/>
        </g>
      </g>
    </g>
  `,
};

const warlord = {
  idleBubble: "HONK!",
  koBubble: "TIMBERRR!",
  idleDraw: () => `
    ${groundShadow(99, 232, 68, 7)}

    <!-- giant warhorn sound-waves on left side -->
    <path d="M26,76 Q18,90 26,104 M16,70 Q6,90 16,110" fill="none" stroke="#E8C266" stroke-width="3" stroke-linecap="round"/>

    <!-- stick legs with clunky church-pillar boots -->
    <line x1="76" y1="196" x2="68" y2="228" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <line x1="122" y1="196" x2="130" y2="228" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <rect x="52" y="216" width="30" height="18" rx="3" fill="#707782" stroke="${INK}" stroke-width="3.2"/>
    <rect x="116" y="216" width="30" height="18" rx="3" fill="#707782" stroke="${INK}" stroke-width="3.2"/>
    <line x1="60" y1="222" x2="74" y2="222" stroke="#D4A843" stroke-width="2.4"/>
    <line x1="124" y1="222" x2="138" y2="222" stroke="#D4A843" stroke-width="2.4"/>

    <!-- flying buttresses -->
    <path d="M46,162 Q34,168 34,192 H46 Z" fill="#707782" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M150,162 Q162,168 162,192 H150 Z" fill="#707782" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>

    <!-- twin giant arm cannons -->
    <rect x="12" y="138" width="36" height="20" rx="3" fill="#464B54" stroke="${INK}" stroke-width="3"/>
    <line x1="16" y1="145" x2="34" y2="145" stroke="#8B939F" stroke-width="2"/>
    <line x1="16" y1="152" x2="34" y2="152" stroke="#8B939F" stroke-width="2"/>

    <rect x="150" y="134" width="60" height="24" rx="3" fill="#464B54" stroke="${INK}" stroke-width="3.2"/>
    <rect x="164" y="138" width="26" height="16" rx="2" fill="#FF9F43" stroke="${INK}" stroke-width="1.6"/>
    <path d="M172,138 V154 M181,138 V154" stroke="#FFE66D" stroke-width="2.2"/>
    <path d="M208,131 L218,129 V163 L208,161 Z" fill="#2E3238" stroke="${INK}" stroke-width="2.6"/>

    <!-- left tall Gothic spire (strictly x < 90 so top-right bubble corner stays wide open) -->
    <polygon points="48,104 66,24 84,104" fill="#6F7782" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <line x1="66" y1="14" x2="66" y2="26" stroke="#D4A843" stroke-width="3.4" stroke-linecap="round"/>
    <line x1="60" y1="19" x2="72" y2="19" stroke="#D4A843" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M60,82 Q66,70 72,82 V94 H60 Z" fill="#FFE66D" stroke="${INK}" stroke-width="2"/>

    <!-- low central Gothic gable & brass warhorn roof (below y=58) -->
    <rect x="84" y="84" width="30" height="20" fill="#D4A843" stroke="${INK}" stroke-width="3"/>
    <polygon points="82,84 99,66 116,84" fill="#B83227" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- brass warhorn trumpet poking left -->
    <path d="M48,90 L30,80 V102 L48,96 Z" fill="#E8C266" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>

    <!-- shorter right bell-tower spire (kept below y=58 bubble zone) -->
    <polygon points="114,104 132,64 150,104" fill="#6F7782" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M126,90 Q132,78 138,90 V100 H126 Z" fill="#2A2E35" stroke="${INK}" stroke-width="2"/>
    <path d="M129,94 Q132,87 135,94 Z" fill="#E8C266"/>

    <!-- towering Gothic cathedral torso -->
    <rect x="46" y="104" width="104" height="92" fill="#8C939E" stroke="${INK}" stroke-width="3.8"/>
    <!-- parapet battlements -->
    <path d="M46,104 V96 H56 V104 H66 V96 H76 V104 H122 V96 H132 V104 H140 V96 H150 V104" fill="#8C939E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <!-- Gothic lancet side windows -->
    <path d="M54,142 Q61,124 68,142 V166 H54 Z" fill="#FFE66D" stroke="${INK}" stroke-width="2.4"/>
    <path d="M130,142 Q137,124 144,142 V166 H130 Z" fill="#FFE66D" stroke="${INK}" stroke-width="2.4"/>
    <!-- arched lower cathedral door -->
    <path d="M88,196 V180 Q99,166 110,180 V196 Z" fill="#5A4636" stroke="${INK}" stroke-width="2.6"/>

    <!-- glowing stained-glass rose window -->
    <circle cx="99" cy="138" r="22" fill="#FFE66D" stroke="${INK}" stroke-width="3.4"/>
    <path d="M99,116 L114,123 L99,138 Z" fill="#D9382F"/>
    <path d="M99,160 L84,153 L99,138 Z" fill="#D9382F"/>
    <path d="M77,138 L84,123 L99,138 Z" fill="#4E79A7"/>
    <path d="M121,138 L114,153 L99,138 Z" fill="#4E79A7"/>
    <path d="M99,116 V160 M77,138 H121 M83,122 L115,154 M115,122 L83,154" stroke="${INK}" stroke-width="2"/>
    <circle cx="99" cy="138" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>

    <!-- tiny panicking Flork for scale -->
    <path d="M18,236 Q20,208 28,208 Q36,208 38,236 Z" fill="${PAPER}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="26" cy="216" r="1.6" fill="${INK}"/>
    <circle cx="32" cy="216" r="1.6" fill="${INK}"/>
    <ellipse cx="29" cy="222" rx="2.4" ry="3" fill="${INK}"/>
    <path d="M19,224 L11,210 M37,224 L45,212" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    ${sweatDrop(12, 198, 0.52)}
  `,
  koDraw: () => `
    ${groundShadow(124, 232, 74, 8)}

    <!-- comic fall motion arcs on the left -->
    <path d="M36,104 Q24,132 32,162 M24,116 Q14,138 20,160" fill="none" stroke="#8C8375" stroke-width="2.4" stroke-dasharray="5 4" stroke-linecap="round"/>

    <!-- falling broken golden bell & rubble bricks -->
    <path d="M196,120 Q204,110 212,120 L216,130 H192 Z" fill="#E8C266" stroke="${INK}" stroke-width="2.2" transform="rotate(34 204 122)"/>
    <rect x="192" y="146" width="9" height="6" rx="1" transform="rotate(42 196 149)" fill="#707782" stroke="${INK}" stroke-width="1.8"/>
    <rect x="178" y="218" width="11" height="7" rx="1" transform="rotate(-14 183 221)" fill="#8C939E" stroke="${INK}" stroke-width="1.8"/>
    <rect x="202" y="222" width="8" height="6" rx="1" transform="rotate(26 206 225)" fill="#707782" stroke="${INK}" stroke-width="1.8"/>

    <!-- tipping cathedral pivoted cleanly so it clears top-right bubble zone -->
    <g transform="rotate(26 92 222)">
      <!-- left leg lifted off the ground -->
      <line x1="68" y1="196" x2="54" y2="222" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <rect x="38" y="214" width="28" height="16" rx="3" transform="rotate(-24 52 222)" fill="#707782" stroke="${INK}" stroke-width="3"/>
      <!-- right leg buckling under the weight -->
      <path d="M118,196 L126,214 L118,230" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="104" y="218" width="28" height="16" rx="3" transform="rotate(-24 118 226)" fill="#707782" stroke="${INK}" stroke-width="3"/>

      <!-- buttresses -->
      <path d="M44,162 Q32,168 32,192 H44 Z" fill="#707782" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M142,162 Q154,168 154,192 H142 Z" fill="#707782" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>

      <!-- arm cannons -->
      <rect x="14" y="142" width="32" height="18" rx="3" fill="#464B54" stroke="${INK}" stroke-width="2.8"/>
      <rect x="142" y="140" width="46" height="22" rx="3" transform="rotate(14 142 150)" fill="#464B54" stroke="${INK}" stroke-width="3"/>
      <circle cx="192" cy="158" r="7" fill="#DDE2E8" stroke="#6E747C" stroke-width="1.8"/>

      <!-- cracked bent left spire (top snaps leftward, staying well clear of bubble) -->
      <polygon points="46,106 80,106 72,72 54,72" fill="#6F7782" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <g transform="translate(63 72) rotate(-102)">
        <polygon points="-9,0 9,0 0,-32" fill="#6F7782" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <line x1="0" y1="-32" x2="0" y2="-40" stroke="#D4A843" stroke-width="3" stroke-linecap="round"/>
      </g>

      <!-- tilted central gable & bent warhorn -->
      <rect x="80" y="88" width="28" height="18" fill="#C49C3D" stroke="${INK}" stroke-width="2.8"/>
      <polygon points="78,88 94,72 110,88" fill="#9E2D24" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M46,94 L28,88 L30,104 L46,100 Z" fill="#D4A843" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>

      <!-- right spire roof crooked -->
      <polygon points="108,106 124,70 142,106" fill="#6F7782" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M119,92 Q125,82 131,92 V102 H119 Z" fill="#23262B" stroke="${INK}" stroke-width="2"/>

      <!-- cathedral body with jagged masonry crack -->
      <rect x="44" y="106" width="98" height="90" fill="#828994" stroke="${INK}" stroke-width="3.8"/>
      <path d="M52,142 Q59,126 66,142 V164 H52 Z" fill="#4B525C" stroke="${INK}" stroke-width="2.2"/>
      <path d="M122,142 Q129,126 136,142 V164 H122 Z" fill="#4B525C" stroke="${INK}" stroke-width="2.2"/>
      <path d="M44,116 L60,122 L54,132 M142,120 L124,126 L132,140" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M84,196 V180 Q93,168 102,180 V196 Z" fill="#3D3127" stroke="${INK}" stroke-width="2.4"/>

      <!-- darkened X-cracked rose window -->
      <circle cx="93" cy="140" r="21" fill="#474E59" stroke="${INK}" stroke-width="3.4"/>
      <path d="M93,119 L107,125 L93,140 Z" fill="#702823"/>
      <path d="M72,140 L79,125 L93,140 Z" fill="#354A63"/>
      <path d="M93,119 V161 M72,140 H114" stroke="#282C33" stroke-width="2"/>
      <!-- dramatic X-crack slashing across rose window -->
      <path d="M76,123 L89,136 L93,140 L102,146 L110,157" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M110,123 L99,133 L93,140 L84,148 L76,157" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M78,125 L108,155 M108,125 L78,155" fill="none" stroke="#DDE2E8" stroke-width="1.2" opacity="0.7"/>
    </g>

    <!-- billowing smoke clouds rising from cracked spire & right foot -->
    <circle cx="152" cy="84" r="10" fill="#DDE2E8" stroke="#6E747C" stroke-width="2"/>
    <circle cx="166" cy="96" r="8" fill="#E8ECEF" stroke="#7A828A" stroke-width="1.8"/>
    <circle cx="132" cy="222" r="12" fill="#E6E4DC" stroke="#7A756A" stroke-width="2"/>
    <circle cx="150" cy="226" r="9" fill="#F0EEE6" stroke="#8A8478" stroke-width="1.8"/>
    <circle cx="112" cy="226" r="8" fill="#EAE7DF" stroke="#7A756A" stroke-width="1.8"/>

    <!-- tiny scale-Flork fleeing left in pure panic -->
    <path d="M52,226 L64,226 M54,232 L62,232" stroke="#8C8375" stroke-width="1.8" stroke-linecap="round"/>
    <g transform="rotate(-14 34 226)">
      <path d="M24,232 Q26,202 35,202 Q44,202 46,232 Z" fill="${PAPER}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- wide panic eyes & screaming O mouth -->
      <circle cx="30" cy="211" r="2.2" fill="${INK}"/>
      <circle cx="37" cy="211" r="2.2" fill="${INK}"/>
      <ellipse cx="32" cy="219" rx="3" ry="3.8" fill="${INK}"/>
      <!-- frantic waving stick arms -->
      <path d="M25,220 L15,204 M45,218 L55,202" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <!-- running stick legs -->
      <path d="M30,232 L20,236 M40,232 L48,236" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    ${sweatDrop(18, 192, 0.72)}
  `,
};

export const IMPERIUM_HEAVY_DOODLES = { guilliman, baneblade, castellan, warlord };
