// Additional Imperium napkin-doodle SVGs (idle + KO states).
// Zero <text> elements inside artwork so Side B horizontal flips stay crisp.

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

const sister = {
  idleBubble: "FAITH & FIRE!",
  koBubble: "NEED MIRACLE",
  victoryBubble: "PURGED!",
  idleDraw: () => `
    ${groundShadow(106, 232, 62, 7)}

    <!-- golden fleur-de-lis iron halo behind head (kept cleanly below y=58) -->
    <g>
      <circle cx="98" cy="116" r="44" fill="none" stroke="${INK}" stroke-width="6.8"/>
      <circle cx="98" cy="116" r="44" fill="none" stroke="#E8BE54" stroke-width="3.6"/>
      <!-- sun-ray spikes -->
      <line x1="98" y1="72" x2="98" y2="62" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>
      <line x1="98" y1="72" x2="98" y2="62" stroke="#E8BE54" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="68" y1="84" x2="60" y2="75" stroke="${INK}" stroke-width="4.8" stroke-linecap="round"/>
      <line x1="68" y1="84" x2="60" y2="75" stroke="#E8BE54" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="128" y1="84" x2="136" y2="75" stroke="${INK}" stroke-width="4.8" stroke-linecap="round"/>
      <line x1="128" y1="84" x2="136" y2="75" stroke="#E8BE54" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="56" y1="108" x2="46" y2="105" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>
      <line x1="56" y1="108" x2="46" y2="105" stroke="#E8BE54" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="140" y1="108" x2="150" y2="105" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>
      <line x1="140" y1="108" x2="150" y2="105" stroke="#E8BE54" stroke-width="2.2" stroke-linecap="round"/>
      <!-- tiny symmetric fleur-de-lis crest atop halo -->
      <path d="M98,58 C102,64 103,68 98,74 C93,68 94,64 98,58 Z" fill="#F0C95E" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M98,71 Q89,64 88,71 Q92,75 98,72 Q104,75 108,71 Q107,64 98,71 Z" fill="#F0C95E" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    </g>

    <!-- backpack power-pack vents + mounting rod for flaming brazier -->
    <rect x="58" y="132" width="18" height="32" rx="4" fill="#2A2D33" stroke="${INK}" stroke-width="3.2"/>
    <rect x="122" y="132" width="18" height="32" rx="4" fill="#2A2D33" stroke="${INK}" stroke-width="3.2"/>
    <path d="M58,150 Q42,150 38,136" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M58,150 Q42,150 38,136" fill="none" stroke="#6B727D" stroke-width="3" stroke-linecap="round"/>

    <!-- tiny flaming iron brazier on left shoulder mount -->
    <g>
      <path d="M25,123 Q20,104 34,96 Q32,84 40,78 Q46,92 48,98 Q58,92 53,110 Q60,118 51,125 Z" fill="#FF7A24" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M31,123 Q29,110 38,104 Q41,94 43,106 Q50,108 46,123 Z" fill="#FFE066"/>
      <circle cx="28" cy="82" r="2.2" fill="#FF9F43" stroke="${INK}" stroke-width="1"/>
      <circle cx="54" cy="80" r="2" fill="#FFE066" stroke="${INK}" stroke-width="1"/>
      <path d="M18,124 H58 L52,140 Q38,144 24,140 Z" fill="#3C4048" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <line x1="22" y1="129" x2="54" y2="129" stroke="#E6B84C" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M28,138 L24,146 M48,138 L52,146" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    </g>

    <!-- black power armor body with crimson corset & tabard -->
    <path d="M62,233 Q64,146 98,140 Q134,146 138,233 Z" fill="#2F3238" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M68,229 Q70,174 82,158 Q78,190 80,229 Z" fill="#4B505A"/>
    <!-- crimson pauldrons with gold rim -->
    <path d="M48,184 Q50,148 76,148 L78,186 Z" fill="#B82B27" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M51,182 Q53,153 75,153" fill="none" stroke="#E6B84C" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M122,148 Q148,148 150,184 L120,186 Z" fill="#B82B27" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M123,153 Q145,153 147,182" fill="none" stroke="#E6B84C" stroke-width="4.5" stroke-linecap="round"/>
    <!-- dangling crimson purity seal on left pauldron -->
    <path d="M62,174 L56,198 L61,195 L65,200 L68,176 Z" fill="#EFE7D2" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="64" cy="173" r="4.5" fill="#C8322B" stroke="${INK}" stroke-width="1.8"/>

    <!-- crimson armored vest & front tabard -->
    <path d="M78,176 H120 L114,233 H84 Z" fill="#B82B27" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <line x1="99" y1="208" x2="99" y2="232" stroke="#E6B84C" stroke-width="2.2"/>
    <!-- symmetric golden fleur-de-lis chest emblem -->
    <path d="M99,176 C103,182 103,187 99,193 C95,187 95,182 99,176 Z" fill="#F0C95E" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M99,189 Q89,183 89,190 Q93,194 99,191 Q105,194 109,190 Q109,183 99,189 Z" fill="#F0C95E" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <!-- belt & rosary chain -->
    <rect x="64" y="204" width="72" height="9" rx="2" fill="#23252A" stroke="${INK}" stroke-width="2.4"/>
    <rect x="92" y="202" width="14" height="13" rx="2" fill="#E6B84C" stroke="${INK}" stroke-width="2"/>
    <path d="M74,212 Q78,224 88,222" fill="none" stroke="#E6B84C" stroke-width="2" stroke-dasharray="2 3"/>

    <!-- rear white bob haircut shell -->
    <path d="M62,148 Q56,88 98,84 Q140,88 134,148 L126,158 Q122,138 118,136 L78,136 Q74,138 70,158 Z" fill="#F5F7FA" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M66,144 Q64,104 82,92 Q74,116 74,148 Z" fill="#D8E0E8"/>

    <!-- earnest Flork face peeking from white bob -->
    <path d="M74,114 Q74,158 98,162 Q122,158 122,114 Z" fill="${PAPER}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="81" cy="144" r="4" fill="#F2ACA5" opacity="0.55"/>
    <circle cx="115" cy="144" r="4" fill="#F2ACA5" opacity="0.55"/>
    <!-- bold determined brows, dot eyes & zealous grin -->
    <path d="M84,126 L94,130" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M112,126 L102,130" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="90" cy="136" r="3.4" fill="${INK}"/>
    <circle cx="107" cy="136" r="3.4" fill="${INK}"/>
    <path d="M90,149 Q99,156 108,148" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>

    <!-- blunt white bob bangs & side locks framing face -->
    <path d="M64,128 Q62,86 98,84 Q134,86 132,128 L124,154 L118,150 Q120,126 116,115 L108,121 L102,112 L94,121 L86,114 L79,122 Q78,136 80,150 L72,154 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M76,99 Q98,92 118,98" fill="none" stroke="#D5DCE3" stroke-width="3" stroke-linecap="round"/>

    <!-- stick arm gripping chunky black & crimson boltgun -->
    <path d="M126,184 Q138,196 146,204" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <g>
      <path d="M148,205 L142,226 L158,226 L163,205 Z" fill="#2A2D33" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="128" y="176" width="76" height="30" rx="3.5" fill="#3B4048" stroke="${INK}" stroke-width="3.4"/>
      <rect x="131" y="185" width="70" height="14" fill="#B82B27" stroke="${INK}" stroke-width="2"/>
      <rect x="150" y="180" width="22" height="8" rx="1.5" fill="#9AA3AD" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="161" cy="192" r="3" fill="#F0C95E" stroke="${INK}" stroke-width="1.2"/>
      <rect x="204" y="184" width="12" height="13" rx="2" fill="#A6B0BA" stroke="${INK}" stroke-width="2.8"/>
      <circle cx="216" cy="190" r="2.2" fill="${INK}"/>
      <path d="M180,202 L175,222 L182,218 L186,223 L187,202 Z" fill="#EFE7D2" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="184" cy="201" r="3.6" fill="#C8322B" stroke="${INK}" stroke-width="1.4"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(108, 232, 74, 7)}
    ${dizzyOrbit(94, 78, 38, 8.5)}

    <!-- knocked-over smoking iron brazier on left ground -->
    <g>
      <path d="M48,200 Q54,182 44,168 Q34,154 46,138" fill="none" stroke="#8C8375" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M36,204 Q24,188 30,170 Q36,158 24,148" fill="none" stroke="#A69D8F" stroke-width="2.2" stroke-linecap="round"/>
      <g transform="translate(38 218) rotate(-72)">
        <path d="M-18,-6 H18 L12,10 Q0,14 -12,10 Z" fill="#3C4048" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <line x1="-14" y1="-1" x2="14" y2="-1" stroke="#E6B84C" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="-4" cy="-9" r="3.2" fill="#4A443E" stroke="${INK}" stroke-width="1.4"/>
        <circle cx="6" cy="-10" r="2.8" fill="#635B54" stroke="${INK}" stroke-width="1.4"/>
      </g>
      <circle cx="16" cy="224" r="3" fill="#4A443E" stroke="${INK}" stroke-width="1.2"/>
    </g>

    <!-- toppled crooked golden iron halo slipped askew off head -->
    <g transform="translate(74 114) rotate(-38)">
      <circle cx="0" cy="0" r="42" fill="none" stroke="${INK}" stroke-width="6.5"/>
      <circle cx="0" cy="0" r="42" fill="none" stroke="#D9AD42" stroke-width="3.4"/>
      <line x1="0" y1="-42" x2="0" y2="-52" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <line x1="0" y1="-42" x2="0" y2="-52" stroke="#D9AD42" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="-30" y1="-30" x2="-38" y2="-38" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
      <line x1="30" y1="-30" x2="38" y2="-38" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
    </g>

    <!-- slumped black-and-crimson power armor body -->
    <path d="M56,233 Q54,154 96,144 Q138,148 144,233 Z" fill="#2A2D33" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M46,192 Q48,158 74,158 L76,192 Z" fill="#A62522" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M122,158 Q148,158 150,192 L120,192 Z" fill="#A62522" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M74,186 H118 L112,233 H80 Z" fill="#A62522" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <rect x="58" y="210" width="80" height="9" rx="2" fill="#23252A" stroke="${INK}" stroke-width="2.4"/>
    <rect x="90" y="208" width="14" height="13" rx="2" fill="#D4A63B" stroke="${INK}" stroke-width="2"/>
    ${bandaid(134, 178, -24)}

    <!-- singed smoking white bob hair + dazed face -->
    <path d="M60,158 L64,132 L58,120 L70,114 L68,100 L84,104 L92,94 L106,102 L120,96 L124,110 L138,116 L130,130 L136,154 L124,162 L72,162 Z" fill="#EBECEF" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- dark soot singe patches & curling smoke -->
    <path d="M62,120 Q72,116 68,102 L82,106 Q72,118 64,128 Z" fill="#524C47"/>
    <path d="M122,100 Q130,112 136,118 L124,126 Q118,114 116,102 Z" fill="#524C47"/>
    <path d="M74,100 Q66,84 74,70 M116,96 Q126,80 120,66" fill="none" stroke="#7A7269" stroke-width="2.4" stroke-linecap="round"/>

    <!-- dazed X_X face + wiggly mouth + cheek bandaid -->
    <path d="M72,122 Q72,166 96,170 Q120,166 122,122 Z" fill="${PAPER}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    ${xEye(86, 142, 5)}
    ${xEye(108, 142, 5)}
    <path d="M84,158 Q92,152 98,158 Q104,164 112,156" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    ${bandaid(115, 158, -14)}
    ${sweatDrop(62, 148, 0.72)}

    <!-- singed jagged bangs drooping over forehead -->
    <path d="M66,126 L76,116 L84,128 L92,112 L100,126 L108,112 L116,126 L124,114 L130,128 Q128,102 98,100 Q68,102 66,126 Z" fill="#F2F4F7" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M86,124 L92,115 L98,124" fill="#524C47"/>
    <path d="M106,124 L112,114 L118,124" fill="#524C47"/>

    <!-- dropped smoking boltgun + loose magazine -->
    <path d="M214,198 Q224,186 218,172 M224,202 Q232,190 226,178" fill="none" stroke="#8C8375" stroke-width="2.4" stroke-linecap="round"/>
    <g transform="translate(178 214) rotate(14)">
      <rect x="-32" y="-12" width="64" height="24" rx="3" fill="#3B4048" stroke="${INK}" stroke-width="3.2"/>
      <rect x="-29" y="-4" width="58" height="11" fill="#A62522" stroke="${INK}" stroke-width="1.8"/>
      <rect x="32" y="-6" width="11" height="11" rx="1.5" fill="#A6B0BA" stroke="${INK}" stroke-width="2.4"/>
    </g>
    <rect x="136" y="218" width="15" height="9" rx="1.5" fill="#2A2D33" stroke="${INK}" stroke-width="2" transform="rotate(-18 143 222)"/>
  `,
};

const skitarii = {
  idleBubble: "01001000!",
  koBubble: "404 TOASTER",
  victoryBubble: "PRAISE THE COG",
  idleDraw: () => `
    ${groundShadow(106, 232, 60, 7)}

    <!-- backpack power unit & brass antenna poking left (clear of bubble) -->
    <rect x="52" y="108" width="22" height="44" rx="4" fill="#5B626A" stroke="${INK}" stroke-width="3.2"/>
    <circle cx="63" cy="122" r="5" fill="#C9A045" stroke="${INK}" stroke-width="1.8"/>
    <line x1="60" y1="108" x2="54" y2="66" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="54" cy="66" r="3" fill="#3BE8F5" stroke="${INK}" stroke-width="1.6"/>

    <!-- spindly stilt mech-legs with piston knees -->
    <g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">
      <line x1="88" y1="194" x2="76" y2="215" stroke-width="8"/>
      <line x1="88" y1="194" x2="76" y2="215" stroke="#B5BEC7" stroke-width="3.6"/>
      <line x1="76" y1="215" x2="82" y2="231" stroke-width="7"/>
      <line x1="76" y1="215" x2="82" y2="231" stroke="#C9A045" stroke-width="3"/>
      <path d="M72,232 H92" stroke-width="5"/>
      <circle cx="76" cy="215" r="4.8" fill="#C9A045" stroke-width="2.2"/>

      <line x1="112" y1="194" x2="122" y2="215" stroke-width="8"/>
      <line x1="112" y1="194" x2="122" y2="215" stroke="#B5BEC7" stroke-width="3.6"/>
      <line x1="122" y1="215" x2="116" y2="231" stroke-width="7"/>
      <line x1="122" y1="215" x2="116" y2="231" stroke="#C9A045" stroke-width="3"/>
      <path d="M108,232 H128" stroke-width="5"/>
      <circle cx="122" cy="215" r="4.8" fill="#C9A045" stroke-width="2.2"/>
    </g>

    <!-- flowing crimson AdMech hooded robe with cream cog-tooth hem -->
    <path d="M58,196 Q62,126 98,118 Q134,126 142,196 Z" fill="#BA322A" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M65,192 Q68,144 82,128 Q76,160 76,192 Z" fill="#D9584E"/>
    <path d="M126,136 Q134,162 136,192 L124,192 Z" fill="#8C211B"/>
    <!-- cream cog-tooth border strip along bottom hem -->
    <path d="M58,187 H68 V194 H78 V187 H88 V194 H98 V187 H108 V194 H118 V187 H128 V194 H141 L142,198 H58 Z" fill="#F2EAD5" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>

    <!-- chest cog medallion -->
    <g transform="translate(98 168)">
      <circle cx="0" cy="0" r="10.5" fill="#F2EAD5" stroke="${INK}" stroke-width="2.2"/>
      <path d="M0,-10.5 A10.5,10.5 0 0,1 0,10.5 Z" fill="#2A2825"/>
      <circle cx="0" cy="0" r="5" fill="#C9A045" stroke="${INK}" stroke-width="1.8"/>
    </g>

    <!-- pointed crimson cowl hood leaning left -->
    <path d="M60,136 Q66,78 96,74 Q128,74 134,136 Z" fill="#BA322A" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M76,82 Q60,68 48,74 Q58,86 64,104 Z" fill="#BA322A" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M70,126 Q74,88 94,82 Q82,102 78,126 Z" fill="#D9584E"/>

    <!-- shadowy hood opening with glowing cyan cyborg goggles & brass mask -->
    <path d="M74,106 Q100,92 126,106 L122,146 Q100,154 78,146 Z" fill="#1C1A19" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <circle cx="90" cy="122" r="13" fill="#3BE8F5" opacity="0.28"/>
    <circle cx="113" cy="122" r="11" fill="#3BE8F5" opacity="0.28"/>
    <circle cx="90" cy="122" r="9.5" fill="#3BE8F5" stroke="#C9A045" stroke-width="3.4"/>
    <circle cx="113" cy="122" r="8" fill="#3BE8F5" stroke="#C9A045" stroke-width="3.2"/>
    <path d="M84,118 L92,114 M85,125 L96,118" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
    <path d="M108,118 L115,115" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
    <!-- tiny brass rebreather grill -->
    <rect x="92" y="135" width="18" height="12" rx="3" fill="#7D868E" stroke="${INK}" stroke-width="2.4"/>
    <path d="M97,135 V147 M101,135 V147 M105,135 V147" stroke="${INK}" stroke-width="1.6"/>

    <!-- dangling little chrome toaster charm on chain under rifle -->
    <g>
      <path d="M180,158 V178" fill="none" stroke="${INK}" stroke-width="2.4" stroke-dasharray="3 2"/>
      <!-- cute toast peeking from chrome toaster slots -->
      <path d="M168,184 Q168,175 174,175 Q179,175 179,184 Z" fill="#E0A960" stroke="${INK}" stroke-width="2"/>
      <path d="M181,184 Q181,176 187,176 Q192,176 192,184 Z" fill="#D4984C" stroke="${INK}" stroke-width="2"/>
      <rect x="163" y="182" width="34" height="22" rx="5" fill="#CFD8E0" stroke="${INK}" stroke-width="2.8"/>
      <path d="M168,186 L178,186 L172,200 L166,200 Z" fill="#F4F8FA"/>
      <rect x="196" y="189" width="5" height="6" rx="1" fill="#3B4048" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="170" cy="205" r="2" fill="${INK}"/>
      <circle cx="190" cy="205" r="2" fill="${INK}"/>
    </g>

    <!-- absurdly long brass galvanic rifle reaching across canvas -->
    <g>
      <path d="M40,164 L78,156 L82,167 L44,177 Z" fill="#8A5633" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="78" y="150" width="52" height="15" rx="2.5" fill="#C9A045" stroke="${INK}" stroke-width="3"/>
      <rect x="130" y="152" width="94" height="9" rx="1.5" fill="#E0BE64" stroke="${INK}" stroke-width="2.8"/>
      <!-- glowing cyan capacitor band -->
      <rect x="138" y="151" width="16" height="11" rx="1.5" fill="#3BE8F5" stroke="${INK}" stroke-width="2"/>
      <line x1="170" y1="152" x2="170" y2="161" stroke="${INK}" stroke-width="2.4"/>
      <line x1="194" y1="152" x2="194" y2="161" stroke="${INK}" stroke-width="2.4"/>
      <!-- flared ornate muzzle tip -->
      <path d="M222,150 L232,147 V166 L222,163 Z" fill="#B08A32" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    </g>
    <!-- bionic claw hands gripping rifle -->
    <path d="M126,162 Q132,168 138,160" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M84,166 Q88,172 94,166" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(108, 232, 74, 7)}
    ${dizzyOrbit(94, 78, 38, 8.5)}

    <!-- popped burnt toast slices rocketing out of toaster on left! -->
    <g>
      <path d="M36,192 Q26,162 28,142" fill="none" stroke="#8C8375" stroke-width="2" stroke-dasharray="4 4"/>
      <path d="M46,192 Q48,168 54,154" fill="none" stroke="#8C8375" stroke-width="2" stroke-dasharray="4 4"/>
      <!-- flying charred burnt toast #1 -->
      <g transform="translate(26 132) rotate(-26)">
        <path d="M-11,10 V-4 Q-13,-12 -5,-12 Q0,-10 5,-12 Q13,-12 11,-4 V10 Z" fill="#3C3530" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M-6,2 L-2,-2 L4,4" fill="none" stroke="#1F1B18" stroke-width="1.8" stroke-linecap="round"/>
      </g>
      <!-- flying charred burnt toast #2 -->
      <g transform="translate(52 152) rotate(22)">
        <path d="M-10,9 V-3 Q-12,-11 -4,-11 Q0,-9 4,-11 Q12,-11 10,-3 V9 Z" fill="#4A413A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M-4,-3 L3,3" fill="none" stroke="#24201C" stroke-width="1.8" stroke-linecap="round"/>
      </g>
      <!-- little chrome toaster smoking on bottom-left -->
      <path d="M40,192 Q32,180 38,170" fill="none" stroke="#7A7269" stroke-width="2.2" stroke-linecap="round"/>
      <g transform="translate(38 214) rotate(-10)">
        <rect x="-18" y="-12" width="36" height="24" rx="5" fill="#CFD8E0" stroke="${INK}" stroke-width="2.8"/>
        <path d="M-13,-8 L-3,-8 L-9,8 L-15,8 Z" fill="#F4F8FA"/>
        <rect x="-12" y="-14" width="24" height="4" rx="1" fill="#2A2624"/>
        <rect x="18" y="-8" width="5" height="6" rx="1" fill="#C8322B" stroke="${INK}" stroke-width="1.5"/>
      </g>
    </g>

    <!-- bent splayed spindly mech-legs + popped loose spring -->
    <g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">
      <line x1="82" y1="196" x2="66" y2="214" stroke-width="8"/>
      <line x1="82" y1="196" x2="66" y2="214" stroke="#B5BEC7" stroke-width="3.6"/>
      <line x1="66" y1="214" x2="72" y2="232" stroke-width="7"/>
      <line x1="66" y1="214" x2="72" y2="232" stroke="#C9A045" stroke-width="3"/>
      <circle cx="66" cy="214" r="4.6" fill="#C9A045" stroke-width="2"/>

      <line x1="112" y1="194" x2="138" y2="212" stroke-width="8"/>
      <line x1="112" y1="194" x2="138" y2="212" stroke="#B5BEC7" stroke-width="3.6"/>
      <line x1="138" y1="212" x2="128" y2="231" stroke-width="7"/>
      <line x1="138" y1="212" x2="128" y2="231" stroke="#C9A045" stroke-width="3"/>
      <circle cx="138" cy="212" r="4.6" fill="#C9A045" stroke-width="2"/>
    </g>
    <path d="M98,224 Q102,214 106,224 Q110,214 114,224" fill="none" stroke="#6E7780" stroke-width="2.2" stroke-linecap="round"/>

    <!-- slumped crimson AdMech robe + crooked cog hem -->
    <path d="M56,204 Q56,136 96,126 Q134,132 142,202 Z" fill="#A62A22" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M56,195 H66 V202 H76 V195 H86 V202 H96 V195 H106 V202 H116 V195 H126 V202 H141 L142,206 H56 Z" fill="#E8DEC7" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    ${bandaid(118, 178, -22)}

    <!-- crooked hood & bent antenna -->
    <line x1="68" y1="108" x2="48" y2="88" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="48" cy="88" r="2.8" fill="#7D868E" stroke="${INK}" stroke-width="1.5"/>
    <g transform="rotate(-12 96 122)">
      <path d="M62,142 Q66,86 96,82 Q128,82 134,142 Z" fill="#BA322A" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M76,112 Q100,98 124,112 L120,150 Q100,158 80,150 Z" fill="#1C1A19" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- busted flickering cyan goggles: one cracked glitch lens, one X-eye! -->
      <circle cx="90" cy="128" r="9.5" fill="#1E4B54" stroke="#C9A045" stroke-width="3.2"/>
      <path d="M82,126 L88,128 L85,134 L94,124 L98,129" fill="none" stroke="#3BE8F5" stroke-width="2" stroke-linecap="round"/>
      <circle cx="112" cy="128" r="8.2" fill="#215B66" stroke="#C9A045" stroke-width="3"/>
      ${xEye(112, 128, 4.4, "#3BE8F5")}
      <rect x="93" y="140" width="16" height="10" rx="2" fill="#7D868E" stroke="${INK}" stroke-width="2"/>
    </g>
    <!-- tiny glitch spark squares -->
    <rect x="74" y="96" width="5" height="5" fill="#3BE8F5" stroke="${INK}" stroke-width="1.2"/>
    <rect x="128" y="108" width="4.5" height="4.5" fill="#3BE8F5" stroke="${INK}" stroke-width="1.2"/>

    <!-- dropped bent brass galvanic rifle + smoke curl -->
    <path d="M214,204 Q224,190 218,176" fill="none" stroke="#8C8375" stroke-width="2.4" stroke-linecap="round"/>
    <g transform="translate(182 204) rotate(22)">
      <path d="M-46,2 L-16,-2 L-14,8 L-44,12 Z" fill="#8A5633" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <rect x="-16" y="-6" width="38" height="13" rx="2" fill="#C9A045" stroke="${INK}" stroke-width="2.6"/>
      <path d="M22,-3 H42 L50,4" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M22,-3 H42 L50,4" fill="none" stroke="#E0BE64" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  `,
};

const paladin = {
  idleBubble: "NO DAEMONS",
  koBubble: "WARP PERILS!",
  victoryBubble: "BANISHED!",
  idleDraw: () => `
    ${groundShadow(106, 232, 68, 8)}

    <!-- floating open psychic book (lines only, NO text elements) -->
    <g transform="translate(40 116)">
      <ellipse cx="0" cy="24" rx="26" ry="6" fill="#47E6FF" opacity="0.28"/>
      <ellipse cx="0" cy="24" rx="24" ry="5" fill="none" stroke="#47E6FF" stroke-width="1.6" stroke-dasharray="4 3"/>
      <!-- crimson leather book covers -->
      <path d="M-24,-14 L0,-8 L24,-14 V14 L0,20 L-24,14 Z" fill="#8C2222" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- cream open parchment pages -->
      <path d="M-20,-12 L0,-6 L20,-12 V11 L0,17 L-20,11 Z" fill="#FCF6E3" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <line x1="0" y1="-6" x2="0" y2="17" stroke="${INK}" stroke-width="1.8"/>
      <!-- vector line squiggles & tiny cyan rune diamond on pages -->
      <path d="M-15,-4 L-4,-1 M-15,1 L-4,4 M-15,6 L-6,9" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      <polygon points="10,-3 14,2 10,7 6,2" fill="#47E6FF" stroke="${INK}" stroke-width="1.3"/>
      <path d="M5,10 L15,7" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      <!-- golden bookmark ribbon -->
      <path d="M2,16 L5,28 L1,25 L-3,28 L-1,16 Z" fill="#E6B84A" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    </g>

    <!-- towering glowing cyan Nemesis Force Halberd (tip kept >= y=62) -->
    <g>
      <line x1="176" y1="232" x2="180" y2="108" stroke="${INK}" stroke-width="9.5" stroke-linecap="round"/>
      <line x1="176" y1="232" x2="180" y2="108" stroke="#8C99A6" stroke-width="4.8" stroke-linecap="round"/>
      <path d="M164,114 L180,104 L196,114 L188,120 H172 Z" fill="#E6B84A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- glowing cyan halberd blade + top spike -->
      <path d="M180,62 L188,104 H172 Z" fill="#63F0FF" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M186,88 Q214,82 212,118 Q208,136 186,128 Z" fill="#63F0FF" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M192,94 Q205,94 205,114" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
      ${star(216, 102, 5.5, "#B8FAFF")}
    </g>

    <!-- raised hulking terminator hood collar -->
    <path d="M62,126 L68,78 H132 L138,126 Z" fill="#9FAAB5" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M74,84 H126" stroke="#E6B84A" stroke-width="4.5" stroke-linecap="round"/>

    <!-- massive silver-steel terminator shoulder pauldrons -->
    <path d="M22,188 Q24,114 72,114 L78,190 Z" fill="#B9C5D1" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M26,186 Q28,120 71,120" fill="none" stroke="#E6B84A" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M40,140 Q48,128 62,130" fill="none" stroke="#EDF3F8" stroke-width="3.2" stroke-linecap="round"/>
    <!-- tiny heraldic ecusson shield on left pauldron -->
    <path d="M62,114 H80 V132 L71,142 L62,132 Z" fill="#B82B27" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <line x1="71" y1="118" x2="71" y2="136" stroke="#F0C95E" stroke-width="2.6"/>

    <path d="M126,114 Q174,114 176,188 L120,190 Z" fill="#B9C5D1" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M127,120 Q170,120 172,186" fill="none" stroke="#E6B84A" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M138,130 Q152,128 160,140" fill="none" stroke="#EDF3F8" stroke-width="3.2" stroke-linecap="round"/>

    <!-- chunky silver-steel terminator torso & legs -->
    <path d="M58,233 Q62,126 100,122 Q138,126 142,233 Z" fill="#C7D3DE" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M68,186 Q70,148 88,134 Q78,160 78,186 Z" fill="#EBF1F6"/>
    <!-- gold chest chevron & belt -->
    <path d="M74,174 L100,186 L126,174" fill="none" stroke="#E6B84A" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="62" y="198" width="76" height="10" rx="2" fill="#7D8A96" stroke="${INK}" stroke-width="2.4"/>
    <rect x="92" y="196" width="16" height="14" rx="2" fill="#E6B84A" stroke="${INK}" stroke-width="2"/>
    <!-- cream loin tabard with vector bars -->
    <path d="M84,208 H116 L118,233 H82 Z" fill="#F2EAD5" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <line x1="90" y1="216" x2="110" y2="216" stroke="#B82B27" stroke-width="2.4"/>
    <line x1="94" y1="224" x2="106" y2="224" stroke="#E6B84A" stroke-width="2.2"/>
    <!-- purity seal dangling on chest -->
    <path d="M126,184 L122,202 L127,199 L131,203 L132,184 Z" fill="#F2EAD5" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="129" cy="183" r="4" fill="#C8322B" stroke="${INK}" stroke-width="1.6"/>

    <!-- medieval knight sallet/barbute helm -->
    <path d="M74,126 Q76,92 100,90 Q124,92 126,126 L100,152 Z" fill="#D5DFE8" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M84,120 Q86,98 99,96 Q92,106 90,122 Z" fill="#FFFFFF"/>
    <line x1="100" y1="90" x2="100" y2="152" stroke="#7A8794" stroke-width="2"/>
    <!-- glowing cyan eye slits -->
    <path d="M79,116 L96,121 L82,125 Z" fill="#47E6FF" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M121,116 L104,121 L118,125 Z" fill="#47E6FF" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <!-- vertical breather vents -->
    <path d="M90,132 V141 M95,134 V144 M105,134 V144 M110,132 V141" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>

    <!-- left arm levitating book + right arm gripping halberd -->
    <path d="M52,158 Q40,152 38,140" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M144,178 Q162,174 176,164" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(108, 232, 74, 8)}
    ${dizzyOrbit(98, 76, 40, 8.5)}

    <!-- Perils of the Warp crackling purple zaps! -->
    <path d="M52,108 L40,94 L48,86 L34,74" fill="none" stroke="#9B51E0" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M142,106 L156,94 L148,88 L160,76" fill="none" stroke="#9B51E0" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="44" cy="126" r="10" fill="#B56BFF" opacity="0.3"/>
    <circle cx="150" cy="124" r="9" fill="#B56BFF" opacity="0.3"/>

    <!-- tumbling fallen open psychic book + loose fluttering line pages -->
    <g transform="translate(36 196) rotate(-32)">
      <path d="M-22,-12 L0,-6 L22,-12 V12 L0,18 L-22,12 Z" fill="#7D1E1E" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M-18,-10 L0,-5 L18,-10 V9 L0,14 L-18,9 Z" fill="#F2EAD5" stroke="${INK}" stroke-width="1.8"/>
      <path d="M-14,-2 L-4,0 M-14,3 L-5,5 M4,-2 L14,-4 M4,3 L14,1" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
    </g>
    <g transform="translate(26 146) rotate(18)">
      <rect x="-10" y="-12" width="20" height="24" rx="1" fill="#FCF6E3" stroke="${INK}" stroke-width="1.8"/>
      <path d="M-6,-5 H6 M-6,0 H6 M-6,5 H3" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
    </g>
    ${bandaid(42, 186, 22)}

    <!-- jammed dimmed cracked Nemesis halberd leaning crooked right -->
    <g>
      <line x1="172" y1="230" x2="196" y2="140" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
      <line x1="172" y1="230" x2="196" y2="140" stroke="#7A8591" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M196,142 Q226,140 220,172 Q212,184 192,172 Z" fill="#7EA6B0" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M204,152 L210,160 L204,166" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M198,136 Q208,120 202,108" fill="none" stroke="#8C8375" stroke-width="2" stroke-linecap="round"/>
    </g>

    <!-- slumped silver-steel terminator chassis + crooked collar -->
    <path d="M62,138 L66,94 L128,96 L134,142 Z" fill="#929DA8" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M56,233 Q60,136 98,130 Q138,136 144,233 Z" fill="#B5C0CC" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M28,196 Q30,130 70,130 L74,196 Z" fill="#A6B3BF" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M32,194 Q34,136 69,136" fill="none" stroke="#D4A63B" stroke-width="5" stroke-linecap="round"/>
    <path d="M126,132 Q170,136 172,202 L120,198 Z" fill="#A6B3BF" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M127,138 Q166,142 168,200" fill="none" stroke="#D4A63B" stroke-width="5" stroke-linecap="round"/>
    <rect x="60" y="204" width="78" height="10" rx="2" fill="#74808C" stroke="${INK}" stroke-width="2.4"/>
    <path d="M84,214 H114 L112,233 H80 Z" fill="#E8DFC8" stroke="${INK}" stroke-width="2.4"/>
    ${bandaid(132, 186, -18)}

    <!-- cartoon bump peeking off top of twisted knight helm -->
    ${bump(114, 96, 13, 11)}
    <g transform="translate(96 128) rotate(-18)">
      <path d="M-26,4 Q-24,-28 0,-30 Q24,-28 26,4 L0,30 Z" fill="#CFD9E2" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <line x1="0" y1="-30" x2="0" y2="30" stroke="#7A8794" stroke-width="2"/>
      ${xEye(-12, -2, 5, "#47E6FF")}
      ${xEye(12, -2, 5, "#47E6FF")}
      <path d="M-10,12 V20 M-4,14 V22 M4,14 V22 M10,12 V20" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    ${star(144, 152, 5.5, "#FFE066")}
  `,
};

const leman_russ = {
  idleBubble: "DRIVE CLOSER!",
  koBubble: "TRACKED!!",
  victoryBubble: "TANK SHOCK!",
  idleDraw: () => `
    ${groundShadow(112, 232, 92, 8)}

    <!-- tiny panicked commander peeking out hatch holding sword & binoculars! -->
    <g>
      <!-- sword raised forward-right (stays strictly below y=70, clear of bubble!) -->
      <line x1="88" y1="98" x2="122" y2="74" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
      <line x1="88" y1="98" x2="122" y2="74" stroke="#DCE5EE" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="88" y1="92" x2="96" y2="102" stroke="#E6B84A" stroke-width="3.4" stroke-linecap="round"/>
      <!-- panicked Flork commander body/head -->
      <rect x="64" y="76" width="24" height="32" rx="8" fill="${PAPER}" stroke="${INK}" stroke-width="3"/>
      <!-- tiny black commissar peaked cap -->
      <path d="M58,76 L76,66 L94,76 Z" fill="#2A2D33" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <rect x="62" y="75" width="28" height="4.5" fill="#B82B27" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="76" cy="72" r="2" fill="#F0C95E"/>
      <!-- wide panicked eyes + O-mouth -->
      <circle cx="71" cy="88" r="4" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="81" cy="88" r="4" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="72" cy="88" r="1.4" fill="${INK}"/>
      <circle cx="82" cy="88" r="1.4" fill="${INK}"/>
      <ellipse cx="76" cy="99" rx="3.4" ry="4.4" fill="${INK}"/>
      <!-- tiny black binoculars held up on left -->
      <rect x="48" y="88" width="16" height="8" rx="2" fill="#3B4048" stroke="${INK}" stroke-width="2"/>
      ${sweatDrop(46, 78, 0.7)}
    </g>

    <!-- exhaust stack + diesel puff behind tank left -->
    <path d="M24,132 Q16,118 26,108" fill="none" stroke="#9EA69A" stroke-width="3" stroke-linecap="round"/>
    <rect x="20" y="132" width="10" height="28" rx="2" fill="#4A4942" stroke="${INK}" stroke-width="2.6"/>

    <!-- boxy angular olive-drab turret & HUGE battle-cannon -->
    <g>
      <!-- huge battle-cannon barrel extending rightward -->
      <rect x="132" y="122" width="84" height="18" rx="2" fill="#6D7A50" stroke="${INK}" stroke-width="3.2"/>
      <rect x="136" y="125" width="76" height="5" fill="#A3B080"/>
      <rect x="214" y="118" width="16" height="26" rx="2.5" fill="#535D3E" stroke="${INK}" stroke-width="3"/>
      <line x1="220" y1="120" x2="220" y2="142" stroke="${INK}" stroke-width="2"/>
      <rect x="128" y="116" width="16" height="30" rx="3" fill="#5A6443" stroke="${INK}" stroke-width="3"/>
      <!-- main turret box -->
      <path d="M40,152 L48,108 H128 L138,152 Z" fill="#7F8C60" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M48,116 L124,116 L122,126 L46,126 Z" fill="#A3B080"/>
      <!-- hatch rim & tactical red/white stripe -->
      <ellipse cx="76" cy="108" rx="18" ry="4.5" fill="#535D3E" stroke="${INK}" stroke-width="2.4"/>
      <rect x="104" y="110" width="14" height="38" fill="#B82B27" stroke="${INK}" stroke-width="1.6"/>
      <rect x="109" y="110" width="4" height="38" fill="#FFFFFF"/>
      <circle cx="56" cy="140" r="2.2" fill="${INK}"/>
      <circle cx="92" cy="140" r="2.2" fill="${INK}"/>
    </g>

    <!-- boxy WWI-style rhomboid tank hull & clunky wrap-around treads -->
    <g>
      <path d="M16,204 L38,154 H164 L198,198 L174,228 H38 Z" fill="#4A4942" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- tread cleat notches -->
      <path d="M36,154 L46,162 M68,154 V162 M100,154 V162 M132,154 V162 M164,154 L158,162 M186,184 L178,190 M184,214 L174,210 M56,228 V218 M88,228 V218 M120,228 V218 M152,228 V218 M24,186 L34,190" stroke="#7A766B" stroke-width="3" stroke-linecap="round"/>
      <!-- inner armored hull flank -->
      <path d="M32,198 L46,164 H156 L180,196 L164,216 H46 Z" fill="#7F8C60" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M46,168 H154 L152,175 H44 Z" fill="#A3B080"/>
      <!-- roadwheels peeking along lower run -->
      <circle cx="56" cy="204" r="8" fill="#5D6843" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="84" cy="204" r="8" fill="#5D6843" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="112" cy="204" r="8" fill="#5D6843" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="140" cy="204" r="8" fill="#5D6843" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="164" cy="198" r="7" fill="#5D6843" stroke="${INK}" stroke-width="2.2"/>
      <!-- front hull heavy bolter nub -->
      <rect x="170" y="168" width="22" height="9" rx="2" fill="#3B4048" stroke="${INK}" stroke-width="2.4"/>
      <!-- boxy side sponson turret pod + stubby cannon -->
      <rect x="74" y="170" width="46" height="32" rx="4" fill="#6D7A50" stroke="${INK}" stroke-width="3.2"/>
      <rect x="120" y="180" width="28" height="10" rx="2" fill="#3B4048" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="82" cy="178" r="2" fill="${INK}"/>
      <circle cx="112" cy="178" r="2" fill="${INK}"/>
      <circle cx="82" cy="194" r="2" fill="${INK}"/>
      <circle cx="112" cy="194" r="2" fill="${INK}"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(110, 232, 94, 8)}
    ${dizzyOrbit(72, 98, 28, 7)}

    <!-- white surrender flag waving from open hatch (strictly left of x=68!) -->
    <g>
      <line x1="68" y1="152" x2="46" y2="66" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M46,66 Q30,62 12,72 Q22,82 40,86 L50,82 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M22,74 Q32,76 42,74" fill="none" stroke="#CFD6DC" stroke-width="1.8" stroke-linecap="round"/>
    </g>

    <!-- blast dashed arc trail to popped flying turret! -->
    <path d="M98,144 Q110,96 138,116" fill="none" stroke="#8C8375" stroke-width="2.2" stroke-dasharray="5 4"/>

    <!-- popped-off turret flying sideways downward-right (clears top-right bubble & right edge!) -->
    <g transform="translate(158 134) rotate(36)">
      <rect x="26" y="-9" width="42" height="16" rx="2" fill="#6D7A50" stroke="${INK}" stroke-width="3"/>
      <rect x="66" y="-12" width="12" height="22" rx="2" fill="#535D3E" stroke="${INK}" stroke-width="2.8"/>
      <path d="M-34,16 L-28,-20 H26 L32,16 Z" fill="#7F8C60" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <rect x="8" y="-18" width="10" height="32" fill="#B82B27" stroke="${INK}" stroke-width="1.4"/>
      ${bandaid(44, -4, -18)}
    </g>
    ${star(124, 102, 7, "#FF9F43")}

    <!-- slumped crooked tank hull + smoking empty turret ring -->
    <g transform="rotate(-4 96 196)">
      <!-- billowing grey soot smoke from blown turret hole -->
      <circle cx="88" cy="144" r="14" fill="#7D7A72" stroke="${INK}" stroke-width="2"/>
      <circle cx="108" cy="136" r="12" fill="#9E9A90" stroke="${INK}" stroke-width="2"/>
      <circle cx="72" cy="138" r="10" fill="#6B6861" stroke="${INK}" stroke-width="1.8"/>

      <!-- shell-shocked tiny commander slumped in hatch -->
      <rect x="58" y="132" width="22" height="22" rx="6" fill="${PAPER}" stroke="${INK}" stroke-width="2.6"/>
      ${xEye(65, 142, 3.6)}
      ${xEye(75, 142, 3.6)}
      <g transform="translate(68 128) rotate(-26)">
        <path d="M-14,4 L0,-5 L14,4 Z" fill="#2A2D33" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="-12" y="3" width="24" height="4" fill="#B82B27"/>
      </g>

      <!-- boxy hull shell -->
      <path d="M18,204 L38,156 H154 L182,194 L162,222 H36 Z" fill="#4A4942" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M32,198 L46,166 H146 L168,194 L154,212 H44 Z" fill="#707D54" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <circle cx="56" cy="204" r="7.5" fill="#5D6843" stroke="${INK}" stroke-width="2"/>
      <circle cx="84" cy="204" r="7.5" fill="#5D6843" stroke="${INK}" stroke-width="2"/>
      <circle cx="112" cy="204" r="7.5" fill="#5D6843" stroke="${INK}" stroke-width="2"/>
      <!-- bent side sponson -->
      <g transform="translate(88 188) rotate(12)">
        <rect x="-22" y="-14" width="44" height="28" rx="3" fill="#6D7A50" stroke="${INK}" stroke-width="3"/>
        <rect x="22" y="-4" width="24" height="9" rx="2" fill="#3B4048" stroke="${INK}" stroke-width="2.4"/>
      </g>
    </g>

    <!-- broken unspooled caterpillar tread ribbon & popped loose roadwheel! -->
    <path d="M132,228 H226" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M138,224 V232 M154,224 V232 M170,224 V232 M186,224 V232 M202,224 V232 M218,224 V232" stroke="#7A766B" stroke-width="3"/>
    <circle cx="182" cy="212" r="10" fill="#5D6843" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="182" cy="212" r="3" fill="${INK}"/>
  `,
};

const redemptor = {
  idleBubble: "STILL SERVING",
  koBubble: "NAP TIME...",
  victoryBubble: "EVEN IN DEATH",
  idleDraw: () => `
    ${groundShadow(106, 232, 76, 8)}

    <!-- exhaust stacks peeking behind boxy sarcophagus shoulders (y >= 68) -->
    <rect x="64" y="68" width="16" height="22" rx="3" fill="#254570" stroke="${INK}" stroke-width="3.2"/>
    <rect x="122" y="68" width="16" height="22" rx="3" fill="#254570" stroke="${INK}" stroke-width="3.2"/>
    <circle cx="72" cy="76" r="3" fill="#182C47"/>
    <circle cx="130" cy="76" r="3" fill="#182C47"/>

    <!-- chunky boxy Dreadnought legs & wide stompy hydraulic toes -->
    <g>
      <rect x="60" y="176" width="32" height="52" rx="4" fill="#2F558A" stroke="${INK}" stroke-width="3.4"/>
      <rect x="52" y="220" width="44" height="13" rx="3" fill="#3A66A3" stroke="${INK}" stroke-width="3.2"/>
      <rect x="110" y="176" width="32" height="52" rx="4" fill="#2F558A" stroke="${INK}" stroke-width="3.4"/>
      <rect x="106" y="220" width="44" height="13" rx="3" fill="#3A66A3" stroke="${INK}" stroke-width="3.2"/>
      <circle cx="76" cy="196" r="7" fill="#8C99A6" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="126" cy="196" r="7" fill="#8C99A6" stroke="${INK}" stroke-width="2.4"/>
      <!-- cute hazard stripes on groin armor -->
      <rect x="88" y="178" width="26" height="22" rx="3" fill="#E6B84A" stroke="${INK}" stroke-width="2.6"/>
      <path d="M90,196 L102,178 M98,200 L114,178" stroke="${INK}" stroke-width="2.6"/>
    </g>

    <!-- hulking cobalt-blue boxy sarcophagus chassis -->
    <path d="M46,96 L60,82 H142 L156,96 V178 H46 Z" fill="#3A66A3" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M52,96 L64,86 H102 L92,174 H52 Z" fill="#5282C2"/>
    <path d="M48,170 H154" stroke="#E6B84A" stroke-width="5.5"/>
    <!-- recessed coffin block & cranky viewing slit -->
    <rect x="72" y="92" width="58" height="72" rx="4" fill="#2A4D7D" stroke="${INK}" stroke-width="3.2"/>
    <rect x="78" y="96" width="46" height="64" rx="2" fill="#3A66A3" stroke="#E6B84A" stroke-width="2.6"/>
    <rect x="84" y="108" width="34" height="14" rx="2" fill="#181A1C" stroke="${INK}" stroke-width="2"/>
    <!-- tiny grumpy glowing red grandpa eyes peeking out metal box! -->
    <circle cx="94" cy="115" r="3" fill="#FF5247"/>
    <circle cx="108" cy="115" r="3" fill="#FF5247"/>
    <!-- gold symmetric chest chevron emblem -->
    <path d="M84,138 L101,148 L118,138 L112,152 L101,146 L90,152 Z" fill="#E6B84A" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <!-- purity seal dangling off chest -->
    <path d="M138,142 L134,162 L139,159 L144,164 L144,142 Z" fill="#F2EAD5" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="141" cy="141" r="4.2" fill="#C8322B" stroke="${INK}" stroke-width="1.6"/>

    <!-- LEFT ARM: COLOSSAL crushing hydraulic power-fist! -->
    <g>
      <rect x="20" y="106" width="28" height="32" rx="4" fill="#2F558A" stroke="${INK}" stroke-width="3.4"/>
      <rect x="10" y="132" width="44" height="68" rx="6" fill="#3A66A3" stroke="${INK}" stroke-width="3.8"/>
      <path d="M14,138 H50" stroke="#E6B84A" stroke-width="4.5" stroke-linecap="round"/>
      <!-- 4 chunky yellow/steel crushing fingers -->
      <rect x="12" y="182" width="9" height="22" rx="3" fill="#E6B84A" stroke="${INK}" stroke-width="2.4"/>
      <rect x="22" y="184" width="9" height="22" rx="3" fill="#B9C5D1" stroke="${INK}" stroke-width="2.4"/>
      <rect x="32" y="184" width="9" height="22" rx="3" fill="#B9C5D1" stroke="${INK}" stroke-width="2.4"/>
      <rect x="42" y="182" width="10" height="20" rx="3" fill="#E6B84A" stroke="${INK}" stroke-width="2.4"/>
    </g>

    <!-- RIGHT ARM: Giant glowing heavy Plasma Incinerator! -->
    <g>
      <rect x="148" y="128" width="76" height="44" rx="5" fill="#2F558A" stroke="${INK}" stroke-width="3.8"/>
      <!-- glowing cyan plasma coil ribs -->
      <rect x="160" y="134" width="46" height="20" rx="3" fill="#47EAFF" stroke="${INK}" stroke-width="2.4"/>
      <line x1="168" y1="135" x2="168" y2="153" stroke="#196D7D" stroke-width="2.2"/>
      <line x1="178" y1="135" x2="178" y2="153" stroke="#196D7D" stroke-width="2.2"/>
      <line x1="188" y1="135" x2="188" y2="153" stroke="#196D7D" stroke-width="2.2"/>
      <line x1="198" y1="135" x2="198" y2="153" stroke="#196D7D" stroke-width="2.2"/>
      <line x1="162" y1="142" x2="204" y2="142" stroke="#FFFFFF" stroke-width="2.4" opacity="0.8"/>
      <rect x="156" y="158" width="60" height="8" rx="2" fill="#E6B84A" stroke="${INK}" stroke-width="1.8"/>
      <rect x="224" y="136" width="12" height="28" rx="2" fill="#7D8A96" stroke="${INK}" stroke-width="3"/>
      ${star(184, 120, 5.5, "#A8F7FF")}
    </g>
  `,
  koDraw: () => `
    ${groundShadow(110, 232, 82, 8)}
    ${dizzyOrbit(94, 78, 38, 8.5)}

    <!-- crisp vector Z-snore zigzags floating up-left (ZERO text elements!) -->
    <path d="M52,118 H64 L52,130 H64" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M36,96 H46 L36,106 H46" fill="none" stroke="#6E7780" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>

    <!-- flopped helpless crushing fist lying open flat bottom-left -->
    <g transform="translate(34 210) rotate(-62)">
      <rect x="-18" y="-26" width="36" height="52" rx="5" fill="#3A66A3" stroke="${INK}" stroke-width="3.6"/>
      <rect x="-16" y="18" width="7" height="16" rx="2" fill="#D4A63B" stroke="${INK}" stroke-width="2.2"/>
      <rect x="-6" y="20" width="7" height="16" rx="2" fill="#B9C5D1" stroke="${INK}" stroke-width="2.2"/>
      <rect x="4" y="20" width="7" height="16" rx="2" fill="#B9C5D1" stroke="${INK}" stroke-width="2.2"/>
      <rect x="13" y="18" width="7" height="14" rx="2" fill="#D4A63B" stroke="${INK}" stroke-width="2.2"/>
    </g>

    <!-- tipped-over slumped chunky legs -->
    <rect x="64" y="188" width="28" height="44" rx="4" fill="#2A4D7D" stroke="${INK}" stroke-width="3.4" transform="rotate(-12 78 210)"/>
    <rect x="116" y="186" width="28" height="44" rx="4" fill="#2A4D7D" stroke="${INK}" stroke-width="3.4" transform="rotate(24 130 208)"/>
    <rect x="118" y="218" width="40" height="13" rx="3" fill="#3A66A3" stroke="${INK}" stroke-width="3.2" transform="rotate(14 138 224)"/>

    <!-- smoking burnt-out plasma incinerator lowered on right -->
    <path d="M188,162 Q178,144 188,128 Q198,116 186,102" fill="none" stroke="#8C8375" stroke-width="3" stroke-linecap="round"/>
    <path d="M206,166 Q216,148 208,132 Q202,120 214,108" fill="none" stroke="#A69D8F" stroke-width="2.4" stroke-linecap="round"/>
    <g transform="translate(186 182) rotate(22)">
      <rect x="-34" y="-20" width="68" height="40" rx="5" fill="#2F558A" stroke="${INK}" stroke-width="3.6"/>
      <!-- burnt-out soot-grey plasma coils -->
      <rect x="-24" y="-14" width="42" height="18" rx="3" fill="#4E5864" stroke="${INK}" stroke-width="2.2"/>
      <path d="M-16,-14 V4 M-6,-14 V4 M4,-14 V4" stroke="#2D333B" stroke-width="2"/>
      <path d="M-12,-6 L-4,-10 L2,-2" fill="none" stroke="#7CEBFF" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="34" y="-12" width="11" height="24" rx="2" fill="#7D8A96" stroke="${INK}" stroke-width="2.8"/>
    </g>

    <!-- tipped-over slumped cobalt coffin chassis -->
    <g transform="rotate(16 102 152)">
      ${bump(108, 94, 14, 12)}
      <path d="M52,102 L64,90 H140 L152,102 V180 H52 Z" fill="#3A66A3" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M56,102 L68,94 H102 L94,174 H56 Z" fill="#5282C2"/>
      <rect x="74" y="100" width="56" height="68" rx="4" fill="#2A4D7D" stroke="${INK}" stroke-width="3"/>
      <rect x="80" y="104" width="44" height="60" rx="2" fill="#3A66A3" stroke="#D4A63B" stroke-width="2.4"/>
      <!-- crooked visor slot with dizzy snoring spiral eyes -->
      <g transform="rotate(-8 102 122)">
        <rect x="84" y="114" width="36" height="16" rx="2" fill="#181A1C" stroke="${INK}" stroke-width="2"/>
        ${spiralEye(93, 122, 5, "#FFD24C")}
        ${spiralEye(111, 122, 5, "#FFD24C")}
      </g>
      ${bandaid(104, 152, -16)}
    </g>
  `,
};

const lion = {
  idleBubble: "SLEPT 10K YRS",
  koBubble: "BACK TO BED",
  victoryBubble: "FOR CALIBAN!",
  idleDraw: () => `
    ${groundShadow(106, 232, 72, 8)}

    <!-- billowing crimson inner cloak -->
    <path d="M40,224 Q42,144 98,128 Q154,144 166,226 Q134,218 100,228 Q68,218 40,224 Z" fill="#8C2222" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>

    <!-- mighty Fealty greatsword raised right (blade tip kept cleanly >= y=62) -->
    <g transform="rotate(8 176 150)">
      <polygon points="172,62 184,84 182,172 162,172 160,84" fill="#CFD9E2" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="172,66 172,170 163,170 163,86" fill="#F2F7FB"/>
      <line x1="172" y1="78" x2="172" y2="168" stroke="#7A8794" stroke-width="1.8"/>
      <!-- ornate winged golden crossguard -->
      <path d="M144,174 L172,166 L200,174 L190,182 H154 Z" fill="#E6B84A" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="167" y="182" width="10" height="30" rx="2" fill="#8C2222" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="172" cy="216" r="6" fill="#E6B84A" stroke="${INK}" stroke-width="2.4"/>
    </g>

    <!-- dramatic winged lion-crest knight helm (y >= 64, clear of bubble!) -->
    <g>
      <!-- sweeping ivory-gold feathered helm wings -->
      <path d="M74,98 Q44,62 28,74 Q42,84 36,96 Q50,96 48,108 Q64,106 72,116 Z" fill="#F7F0DE" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M126,98 Q154,68 166,78 Q154,88 158,98 Q144,98 144,110 Q132,108 126,116 Z" fill="#F7F0DE" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M40,78 L68,100 M156,82 L130,102" stroke="#E6B84A" stroke-width="3" stroke-linecap="round"/>

      <!-- dark forest-green knight helm & gold lion crest crown -->
      <path d="M72,126 Q74,80 100,76 Q126,80 128,126 L100,144 Z" fill="#1F5238" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M84,114 Q86,88 99,86 Q92,98 90,116 Z" fill="#387D59"/>
      <!-- golden lion crest brow -->
      <path d="M74,96 L88,82 L100,88 L112,82 L126,96 L114,98 L100,92 L86,98 Z" fill="#E8BE54" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <!-- fierce glowing visor slits & knight vents -->
      <path d="M78,108 L96,113 L82,117 Z" fill="#FFE66D" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M122,108 L104,113 L118,117 Z" fill="#FFE66D" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M90,124 V134 M95,126 V136 M105,126 V136 M110,124 V134" stroke="#E8BE54" stroke-width="2" stroke-linecap="round"/>
    </g>

    <!-- dark-green armored shoulders & sweeping bone-cream outer tabard -->
    <path d="M48,184 Q52,130 82,128 L84,186 Z" fill="#1F5238" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M52,182 Q55,134 81,134" fill="none" stroke="#E6B84A" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M118,128 Q148,130 152,184 L116,186 Z" fill="#1F5238" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M119,134 Q145,134 148,182" fill="none" stroke="#E6B84A" stroke-width="4.5" stroke-linecap="round"/>

    <path d="M62,233 Q64,132 100,130 Q136,132 138,233 Z" fill="#EBE1C8" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M68,229 Q70,156 84,138 Q76,178 78,229 Z" fill="#D4C7A7"/>
    <!-- symmetric dark-green winged-sword diamond motif on tabard -->
    <path d="M100,148 L108,168 L100,192 L92,168 Z" fill="#1F5238" stroke="${INK}" stroke-width="2"/>
    <path d="M84,166 H116" stroke="#E6B84A" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="64" y="196" width="72" height="10" rx="2" fill="#2A241A" stroke="${INK}" stroke-width="2.4"/>
    <rect x="92" y="194" width="16" height="14" rx="2" fill="#E6B84A" stroke="${INK}" stroke-width="2"/>
    <!-- green armored gauntlet gripping Fealty hilt -->
    <path d="M142,182 Q156,190 166,192" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>

    <!-- gleaming Emperor's Shield held forward-left -->
    <g transform="translate(46 174)">
      <path d="M-30,-42 H30 V6 Q26,34 0,46 Q-26,34 -30,6 Z" fill="#E6B84A" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M-23,-35 H23 V4 Q20,26 0,36 Q-20,26 -23,4 Z" fill="#1F5238" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-17,-29 H17 V2 Q15,20 0,28 Q-15,20 -17,2 Z" fill="#F7F2E4"/>
      <!-- gleaming symmetric starburst & sword emblem on shield -->
      <path d="M0,-22 V20 M-11,-6 H11" stroke="#E6B84A" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M0,-22 V20 M-11,-6 H11" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
      ${star(-14, -22, 6, "#FFF3A1")}
    </g>
  `,
  koDraw: () => `
    ${groundShadow(110, 232, 86, 8)}
    ${dizzyOrbit(56, 126, 30, 7.5)}

    <!-- crisp vector Z-snore zigzags rising above sleepy Lion (ZERO text elements!) -->
    <path d="M22,92 H34 L22,104 H34" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M40,74 H50 L40,84 H50" fill="none" stroke="#6E7780" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

    <!-- mighty Fealty greatsword discarded diagonally on right -->
    <g>
      <polygon points="214,132 222,146 184,200 172,192" fill="#C4CFD9" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M164,186 L190,206" stroke="#E6B84A" stroke-width="5.5" stroke-linecap="round"/>
      <line x1="176" y1="196" x2="160" y2="218" stroke="#8C2222" stroke-width="6" stroke-linecap="round"/>
    </g>

    <!-- popped-off winged lion helm tumbled on right ground with bandaid -->
    <g transform="translate(198 206) rotate(32)">
      <path d="M-20,6 Q-34,-14 -40,-6 Q-30,6 -20,12 Z" fill="#F7F0DE" stroke="${INK}" stroke-width="2.2"/>
      <path d="M20,6 Q34,-14 40,-6 Q30,6 20,12 Z" fill="#F7F0DE" stroke="${INK}" stroke-width="2.2"/>
      <path d="M-20,14 Q-18,-20 0,-22 Q18,-20 20,14 Z" fill="#1F5238" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-14,-8 H14" stroke="#E8BE54" stroke-width="3" stroke-linecap="round"/>
      ${bandaid(0, -8, -14)}
    </g>

    <!-- fluffy cream pillow under Lion's head -->
    <path d="M16,178 Q22,160 56,162 Q82,164 80,192 Q78,220 48,218 Q18,216 16,178 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M26,184 Q42,178 58,186" fill="none" stroke="#D8D1C5" stroke-width="2.2" stroke-linecap="round"/>

    <!-- knocked-flat horizontal armored Primarch body & cream blanket tabard -->
    <g>
      <!-- dark green armored boots poking out right side -->
      <rect x="150" y="196" width="28" height="22" rx="6" fill="#1F5238" stroke="${INK}" stroke-width="3.2"/>
      <rect x="166" y="208" width="16" height="18" rx="4" fill="#123021" stroke="${INK}" stroke-width="2.8"/>
      <!-- cream tabard draped across sleeping body like cozy blanket -->
      <path d="M62,174 Q112,166 164,178 L162,228 Q112,234 62,224 Z" fill="#EBE1C8" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M66,214 Q114,222 158,216" fill="none" stroke="#E6B84A" stroke-width="4" stroke-linecap="round"/>
    </g>

    <!-- clutching/hugging the gleaming Emperor's Shield like a plushie! -->
    <g transform="translate(114 190) rotate(-18)">
      <path d="M-24,-30 H24 V4 Q20,24 0,34 Q-20,24 -24,4 Z" fill="#E6B84A" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M-18,-24 H18 V2 Q15,18 0,26 Q-15,18 -18,2 Z" fill="#1F5238" stroke="${INK}" stroke-width="2"/>
      <path d="M-13,-19 H13 V1 Q11,13 0,20 Q-11,13 -13,1 Z" fill="#F7F2E4"/>
      <path d="M0,-14 V14 M-8,-3 H8" stroke="#E6B84A" stroke-width="3.4" stroke-linecap="round"/>
    </g>
    <!-- armored green gauntlet arm wrapped affectionately around shield -->
    <path d="M74,196 Q98,212 126,198" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <path d="M74,196 Q98,212 126,198" fill="none" stroke="#1F5238" stroke-width="5" stroke-linecap="round"/>

    <!-- snoozing knocked-flat Flork Lion head on pillow + goofy nightcap & sleep mask! -->
    <g>
      <circle cx="54" cy="186" r="22" fill="${PAPER}" stroke="${INK}" stroke-width="3.4"/>
      <!-- noble little trimmed beard tuft -->
      <path d="M40,202 Q54,212 68,202 L60,208 H48 Z" fill="#E8BE54" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- dizzy groggy spiral eyes peeking under crooked sleep mask -->
      ${spiralEye(46, 189, 4.4)}
      ${spiralEye(62, 188, 4.4)}
      <path d="M50,198 Q54,194 58,198" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <!-- goofy dark-green sleep mask pushed up askew on forehead -->
      <g transform="translate(52 174) rotate(-14)">
        <rect x="-18" y="-6" width="36" height="12" rx="6" fill="#1F5238" stroke="${INK}" stroke-width="2.4"/>
        <path d="M-11,0 Q-7,3 -3,0 M3,0 Q7,3 11,0" fill="none" stroke="#E8BE54" stroke-width="1.8" stroke-linecap="round"/>
      </g>
      <!-- goofy striped knitted nightcap with fluffy pom-pom! -->
      <path d="M32,174 Q22,126 56,128 Q74,132 72,166 Z" fill="#1F5238" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M36,158 Q52,150 68,154 M38,142 Q50,136 64,140" fill="none" stroke="#EBE1C8" stroke-width="4" stroke-linecap="round"/>
      <circle cx="28" cy="128" r="7.5" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4"/>
    </g>
  `,
};

export const IMPERIUM_NEW_DOODLES = { sister, skitarii, paladin, leman_russ, redemptor, lion };
