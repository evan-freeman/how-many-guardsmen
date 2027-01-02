// Imperium War heavy-hitter napkin-doodle SVGs (idle + KO states).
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

const morvenn_vahl = {
  idleBubble: "SPEAR TIME!",
  koBubble: "NO MORE PRAY",
  victoryBubble: "HIGH LORD WIN",
  idleDraw: () => `
    ${groundShadow(104, 232, 76, 8)}

    <!-- tall gothic stained-glass banner pole on left (kept well left of bubble) -->
    <g>
      <line x1="32" y1="230" x2="32" y2="52" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/>
      <line x1="32" y1="230" x2="32" y2="52" stroke="#D9A83B" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="16" y1="62" x2="48" y2="62" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
      <!-- pointed golden fleur finial -->
      <path d="M32,40 L37,52 H27 Z" fill="#F0C95E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- stained-glass pennant with jewel-toned mosaic panes -->
      <path d="M16,62 H48 V126 L32,142 L16,126 Z" fill="#273242" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="32,68 44,86 32,102 20,86" fill="#44D4F5" stroke="${INK}" stroke-width="1.8"/>
      <polygon points="20,66 30,66 20,82" fill="#E04138" stroke="${INK}" stroke-width="1.4"/>
      <polygon points="44,66 34,66 44,82" fill="#F2C94C" stroke="${INK}" stroke-width="1.4"/>
      <polygon points="20,90 32,106 32,134 20,122" fill="#D93832" stroke="${INK}" stroke-width="1.5"/>
      <polygon points="44,90 32,106 32,134 44,122" fill="#F2C94C" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="32" cy="86" r="4.8" fill="#FFF3A1" stroke="${INK}" stroke-width="1.4"/>
    </g>

    <!-- golden gothic cathedral iron halo behind Abbess head (y >= 62) -->
    <g>
      <path d="M62,118 A38,44 0 0,1 138,118" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/>
      <path d="M62,118 A38,44 0 0,1 138,118" fill="none" stroke="#F0C95E" stroke-width="3.8" stroke-linecap="round"/>
      <path d="M72,118 A28,33 0 0,1 128,118" fill="none" stroke="#B88622" stroke-width="2.2" stroke-dasharray="4 3"/>
      <!-- spire rays -->
      <path d="M100,60 L104,74 H96 Z" fill="#F0C95E" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <line x1="76" y1="80" x2="68" y2="69" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
      <line x1="76" y1="80" x2="68" y2="69" stroke="#F0C95E" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="124" y1="80" x2="132" y2="69" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
      <line x1="124" y1="80" x2="132" y2="69" stroke="#F0C95E" stroke-width="2.2" stroke-linecap="round"/>
    </g>

    <!-- miniature shoulder candle shrine on left-upper warsuit rack -->
    <g>
      <rect x="44" y="100" width="22" height="10" rx="2" fill="#4B3B28" stroke="${INK}" stroke-width="2.2"/>
      <rect x="47" y="88" width="5" height="13" rx="1" fill="#F7EED7" stroke="${INK}" stroke-width="1.5"/>
      <rect x="56" y="84" width="6" height="17" rx="1" fill="#F7EED7" stroke="${INK}" stroke-width="1.5"/>
      <path d="M49.5,79 Q53,84 49.5,87 Q46,84 49.5,79 Z" fill="#FF9F2E" stroke="${INK}" stroke-width="1.2"/>
      <path d="M59,74 Q63,80 59,84 Q55,80 59,74 Z" fill="#FFE066" stroke="${INK}" stroke-width="1.2"/>
    </g>

    <!-- miniature gothic cathedral arch rack + candles on right shoulder -->
    <g>
      <path d="M134,114 V92 L144,78 L154,92 V114 Z" fill="#D9A83B" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M139,112 V95 L144,87 L149,95 V112 Z" fill="#3CCDF0" stroke="${INK}" stroke-width="1.6"/>
      <rect x="155" y="96" width="5.5" height="14" rx="1" fill="#F7EED7" stroke="${INK}" stroke-width="1.5"/>
      <path d="M157.8,86 Q162,92 157.8,95 Q153.5,92 157.8,86 Z" fill="#FFE066" stroke="${INK}" stroke-width="1.2"/>
    </g>

    <!-- crimson inner cape flowing behind warsuit -->
    <path d="M44,228 Q50,148 100,136 Q150,148 158,228 Z" fill="#8E1F1D" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>

    <!-- heavy golden Paragon warsuit legs and pointed gothic greaves -->
    <g>
      <path d="M58,180 H92 L94,232 H54 Z" fill="#C9962B" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M62,184 H74 L72,226 H58 Z" fill="#F0C95E"/>
      <path d="M58,184 L75,172 L92,184 L75,198 Z" fill="#B32624" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M48,222 H94 V233 H48 Z" fill="#E8BC4A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>

      <path d="M108,180 H142 L146,232 H106 Z" fill="#C9962B" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M112,184 H124 L126,226 H110 Z" fill="#F0C95E"/>
      <path d="M108,184 L125,172 L142,184 L125,198 Z" fill="#B32624" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M106,222 H152 V233 H106 Z" fill="#E8BC4A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    </g>

    <!-- towering golden-and-crimson warsuit torso -->
    <path d="M54,126 L100,118 L146,126 L138,186 H62 Z" fill="#E8BC4A" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M62,130 L96,124 L86,182 H66 Z" fill="#FFF0A8" opacity="0.65"/>
    <!-- recessed crimson chest panel and golden fleur-de-lis -->
    <path d="M74,132 H126 L118,176 H82 Z" fill="#B32624" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M100,136 C104,142 104,148 100,154 C96,148 96,142 100,136 Z" fill="#FFE066" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M100,149 Q89,143 89,151 Q94,155 100,152 Q106,155 111,151 Q111,143 100,149 Z" fill="#FFE066" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>

    <!-- flowing front crimson-and-gold Abbess tabard -->
    <path d="M84,174 H116 L122,232 H78 Z" fill="#B32624" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M86,222 H114" stroke="#FFE066" stroke-width="4"/>
    <path d="M100,180 V218" stroke="#FFE066" stroke-width="2.4"/>
    <rect x="64" y="170" width="72" height="10" rx="2" fill="#4A321F" stroke="${INK}" stroke-width="2.4"/>
    <rect x="92" y="168" width="16" height="14" rx="2" fill="#F0C95E" stroke="${INK}" stroke-width="2"/>

    <!-- massive church-themed Paragon pauldrons with rose-window panes -->
    <path d="M22,162 Q22,110 68,112 L74,166 Z" fill="#E8BC4A" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M26,158 Q28,118 67,118" fill="none" stroke="#FFF0A8" stroke-width="4.2" stroke-linecap="round"/>
    <circle cx="48" cy="140" r="13" fill="#2A3444" stroke="${INK}" stroke-width="2.4"/>
    <path d="M48,127 V153 M35,140 H61" stroke="#F0C95E" stroke-width="2"/>
    <circle cx="43" cy="135" r="4" fill="#3CCDF0"/>
    <circle cx="53" cy="135" r="4" fill="#E04138"/>
    <circle cx="43" cy="145" r="4" fill="#FFE066"/>
    <circle cx="53" cy="145" r="4" fill="#3CCDF0"/>

    <path d="M126,112 Q178,110 178,162 L126,166 Z" fill="#E8BC4A" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M132,118 Q170,118 174,158" fill="none" stroke="#B88622" stroke-width="4.2" stroke-linecap="round"/>
    <circle cx="152" cy="140" r="13" fill="#2A3444" stroke="${INK}" stroke-width="2.4"/>
    <path d="M152,127 V153 M139,140 H165" stroke="#F0C95E" stroke-width="2"/>
    <circle cx="147" cy="135" r="4" fill="#E04138"/>
    <circle cx="157" cy="135" r="4" fill="#3CCDF0"/>
    <circle cx="147" cy="145" r="4" fill="#3CCDF0"/>
    <circle cx="157" cy="145" r="4" fill="#FFE066"/>

    <!-- left warsuit arm + stubby golden heavy bolter -->
    <g>
      <rect x="14" y="164" width="46" height="24" rx="4" fill="#3B4048" stroke="${INK}" stroke-width="3"/>
      <rect x="18" y="169" width="38" height="10" fill="#B32624" stroke="${INK}" stroke-width="1.6"/>
      <rect x="8" y="169" width="10" height="12" rx="2" fill="#A6B0BA" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="44" cy="190" r="6" fill="#E8BC4A" stroke="${INK}" stroke-width="2"/>
    </g>

    <!-- fierce white-haired Abbess head in golden gothic collar -->
    <path d="M72,126 Q74,80 100,78 Q126,80 128,126 Z" fill="#F5F7FA" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M80,98 Q80,130 100,133 Q120,130 120,98 Z" fill="${PAPER}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- fierce angled brows, crisp eyes and battle shout -->
    <path d="M84,104 L95,110" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M116,104 L105,110" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="91" cy="113" r="3.2" fill="${INK}"/>
    <circle cx="109" cy="113" r="3.2" fill="${INK}"/>
    <circle cx="84" cy="119" r="3.4" fill="#F2ACA5" opacity="0.5"/>
    <circle cx="116" cy="119" r="3.4" fill="#F2ACA5" opacity="0.5"/>
    <path d="M92,123 Q100,119 108,123 Q100,130 92,123 Z" fill="#7D1B16" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- fierce swept white bangs + golden high-lord circlet -->
    <path d="M74,102 Q74,76 100,76 Q126,76 126,102 L119,116 Q116,96 112,92 L104,100 L98,90 L90,99 L84,92 Q80,104 80,116 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M76,90 Q100,82 124,90" fill="none" stroke="#F0C95E" stroke-width="4" stroke-linecap="round"/>
    <polygon points="100,72 105,84 95,84" fill="#F0C95E" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>

    <!-- gleaming golden Lance of Illumination spear (tip kept >= y=60) -->
    <g>
      <path d="M148,166 Q164,174 176,174" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M148,166 Q164,174 176,174" fill="none" stroke="#E8BC4A" stroke-width="3.6" stroke-linecap="round"/>
      <line x1="170" y1="232" x2="196" y2="96" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>
      <line x1="170" y1="232" x2="196" y2="96" stroke="#E8BC4A" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M180,106 L196,94 L212,106 L202,114 H188 Z" fill="#F0C95E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- blazing golden spearhead blade -->
      <polygon points="203,60 212,96 196,102 184,92" fill="#FFF08A" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <polygon points="203,63 200,98 187,91" fill="#FFFFFF"/>
      <circle cx="196" cy="99" r="4" fill="#47EAFF" stroke="${INK}" stroke-width="1.4"/>
      ${star(220, 76, 6, "#FFE066")}
      ${star(218, 108, 4.4, "#63F0FF")}
    </g>
  `,
  koDraw: () => `
    ${groundShadow(112, 232, 88, 8)}
    ${dizzyOrbit(86, 74, 34, 8)}

    <!-- toppled cracked stained-glass banner lying slanted on left -->
    <g transform="translate(36 164) rotate(-34)">
      <line x1="0" y1="62" x2="0" y2="-66" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <line x1="0" y1="62" x2="0" y2="-66" stroke="#C9962B" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M-15,-56 H15 V-4 L0,10 L-15,-4 Z" fill="#273242" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <polygon points="0,-50 11,-34 0,-20 -11,-34" fill="#3CCDF0" stroke="${INK}" stroke-width="1.4"/>
      <path d="M-9,-44 L4,-30 L-3,-22 L10,-12" fill="none" stroke="${PAPER}" stroke-width="1.8" stroke-linecap="round"/>
      <polygon points="-10,-28 0,-16 0,2 -10,-6" fill="#C9342E" stroke="${INK}" stroke-width="1.2"/>
    </g>

    <!-- crooked bent golden spear jammed nose-down on right -->
    <g>
      <path d="M180,226 L192,152 L212,102" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M180,226 L192,152 L212,102" fill="none" stroke="#D9A83B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="218,86 226,112 204,114 202,94" fill="#FFE87A" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M184,158 Q196,154 206,162" fill="none" stroke="#8C8375" stroke-width="2" stroke-dasharray="3 3"/>
      ${star(224, 134, 4.5, "#FFE066")}
    </g>

    <!-- splayed slumped golden mech legs -->
    <g>
      <path d="M56,192 H86 L82,232 H46 Z" fill="#B88622" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" transform="rotate(-14 66 212)"/>
      <path d="M122,190 H154 L164,230 H130 Z" fill="#B88622" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" transform="rotate(18 142 210)"/>
      <rect x="44" y="220" width="40" height="12" rx="2" fill="#E8BC4A" stroke="${INK}" stroke-width="2.8" transform="rotate(-10 64 226)"/>
      <rect x="130" y="218" width="40" height="12" rx="2" fill="#E8BC4A" stroke="${INK}" stroke-width="2.8" transform="rotate(16 150 224)"/>
    </g>

    <!-- tilted slumped church-mech body -->
    <g transform="rotate(18 106 164)">
      <!-- flickering crooked shoulder candles + curling smoke -->
      <path d="M52,96 Q44,80 52,68" fill="none" stroke="#8C8375" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="49" y="96" width="6" height="16" rx="1" fill="#F7EED7" stroke="${INK}" stroke-width="1.6"/>
      <rect x="148" y="98" width="6" height="16" rx="1" fill="#F7EED7" stroke="${INK}" stroke-width="1.6" transform="rotate(14 151 106)"/>
      <path d="M153,88 Q158,94 153,98 Q149,94 153,88 Z" fill="#FF9F2E" stroke="${INK}" stroke-width="1.2"/>
      <path d="M142,92 Q146,96 142,100 Q139,96 142,92 Z" fill="#FFE066" stroke="${INK}" stroke-width="1"/>
      <rect x="140" y="100" width="5" height="12" rx="1" fill="#F7EED7" stroke="${INK}" stroke-width="1.4"/>

      <!-- crooked golden iron halo -->
      <path d="M68,120 A34,36 0 0,1 132,120" fill="none" stroke="${INK}" stroke-width="6.6" stroke-linecap="round"/>
      <path d="M68,120 A34,36 0 0,1 132,120" fill="none" stroke="#D9A83B" stroke-width="3.2" stroke-linecap="round"/>

      <!-- golden torso + crimson panel -->
      <path d="M58,128 L100,122 L142,128 L136,192 H64 Z" fill="#D9A83B" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M76,136 H124 L118,180 H82 Z" fill="#A62522" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      ${bandaid(100, 162, -14)}

      <!-- slumped rose-window pauldrons -->
      <path d="M28,170 Q28,118 68,118 L72,174 Z" fill="#C9962B" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <circle cx="50" cy="146" r="11" fill="#2A3444" stroke="${INK}" stroke-width="2.2"/>
      <path d="M44,142 L56,150" stroke="#F0C95E" stroke-width="1.8"/>
      <path d="M128,118 Q170,118 172,172 L126,174 Z" fill="#C9962B" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <circle cx="150" cy="146" r="11" fill="#2A3444" stroke="${INK}" stroke-width="2.2"/>
      ${bandaid(152, 134, 24)}

      <!-- knocked-dizzy Abbess head with messy hair, bump and X eyes -->
      ${bump(114, 88, 12, 10)}
      <path d="M72,130 L68,104 L82,92 L98,84 L116,92 L130,106 L126,130 Z" fill="#EBECEF" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M80,104 Q80,136 100,138 Q120,136 120,104 Z" fill="${PAPER}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      ${xEye(90, 118, 4.8)}
      ${xEye(110, 118, 4.8)}
      <path d="M88,130 Q95,125 100,130 Q105,135 112,128" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M74,106 L86,98 L94,108 L104,96 L112,108 L124,98 L128,110 Q120,86 100,86 Q80,86 74,106 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M78,94 Q100,88 122,94" fill="none" stroke="#D9A83B" stroke-width="3.4" stroke-linecap="round"/>
    </g>
    ${sweatDrop(52, 126, 0.72)}
  `,
};

const helbrecht = {
  idleBubble: "WIPE FASTER!",
  koBubble: "SMUDGED IT...",
  victoryBubble: "DEUS CRUSADE!",
  idleDraw: () => `
    ${groundShadow(116, 232, 92, 8)}

    <!-- billowing crimson Templar cloak -->
    <path d="M22,226 Q28,144 82,122 Q132,140 144,224 Q106,216 80,228 Q50,216 22,226 Z" fill="#9E2220" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>

    <!-- black power-pack and golden iron halo spikes left of bubble -->
    <rect x="44" y="96" width="18" height="32" rx="3" fill="#2A2C30" stroke="${INK}" stroke-width="3"/>
    <path d="M52,96 V66 M44,74 H60" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>
    <path d="M52,96 V66 M44,74 H60" stroke="#E6B84A" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="108" y="96" width="16" height="28" rx="3" fill="#2A2C30" stroke="${INK}" stroke-width="2.8"/>

    <!-- Helbrecht chunky black-and-gold armored legs -->
    <g>
      <rect x="52" y="182" width="28" height="48" rx="4" fill="#2C2F35" stroke="${INK}" stroke-width="3.4"/>
      <rect x="46" y="220" width="38" height="12" rx="3" fill="#E6B84A" stroke="${INK}" stroke-width="3"/>
      <rect x="92" y="182" width="28" height="48" rx="4" fill="#2C2F35" stroke="${INK}" stroke-width="3.4"/>
      <rect x="88" y="220" width="38" height="12" rx="3" fill="#E6B84A" stroke="${INK}" stroke-width="3"/>
      <circle cx="66" cy="196" r="5" fill="#E6B84A" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="106" cy="196" r="5" fill="#E6B84A" stroke="${INK}" stroke-width="1.8"/>
    </g>

    <!-- black-and-gold Templar torso and white Maltese cross tabard -->
    <path d="M46,126 L86,118 L126,126 L120,188 H52 Z" fill="#2C2F35" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M52,130 L84,124 L76,184 H56 Z" fill="#4B5058"/>
    <path d="M68,162 H104 L108,226 H64 Z" fill="#F2EAD5" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <!-- crisp Maltese cross emblem on tabard -->
    <path d="M86,182 L80,174 H92 Z M86,182 L80,190 H92 Z M86,182 L76,176 V188 Z M86,182 L96,176 V188 Z" fill="#22201D"/>
    <rect x="50" y="160" width="72" height="9" rx="2" fill="#B32624" stroke="${INK}" stroke-width="2.2"/>
    <rect x="78" y="158" width="16" height="13" rx="2" fill="#E6B84A" stroke="${INK}" stroke-width="2"/>
    <!-- gold chain across chest -->
    <path d="M58,136 Q86,154 114,136" fill="none" stroke="#E6B84A" stroke-width="3.8" stroke-dasharray="4 3"/>

    <!-- broad black-and-gold pauldrons with white Maltese cross -->
    <path d="M18,168 Q20,114 60,114 L64,170 Z" fill="#2C2F35" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M22,166 Q24,120 59,120" fill="none" stroke="#E6B84A" stroke-width="5" stroke-linecap="round"/>
    <path d="M40,144 L34,134 H46 Z M40,144 L34,154 H46 Z M40,144 L30,138 V150 Z M40,144 L50,138 V150 Z" fill="#F7F2E4"/>

    <path d="M110,114 Q146,114 148,168 L108,170 Z" fill="#2C2F35" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M111,120 Q142,120 144,166" fill="none" stroke="#E6B84A" stroke-width="5" stroke-linecap="round"/>

    <!-- iconic gold-and-black crusader cross greathelm -->
    <g>
      <path d="M62,124 Q62,82 86,80 Q110,82 110,124 L86,136 Z" fill="#E6B84A" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M70,118 Q70,88 85,86 Q76,102 74,120 Z" fill="#FFF0A8"/>
      <!-- black crusader cross band across helm -->
      <rect x="81" y="81" width="10" height="53" fill="#22201D"/>
      <rect x="64" y="102" width="44" height="10" fill="#22201D"/>
      <!-- fierce glowing red eye slits -->
      <line x1="68" y1="107" x2="80" y2="107" stroke="#FF5247" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="92" y1="107" x2="104" y2="107" stroke="#FF5247" stroke-width="3.2" stroke-linecap="round"/>
      <!-- little golden laurel spikes above brow -->
      <path d="M68,84 L74,74 L82,82 M104,84 L98,74 L90,82" fill="none" stroke="#E6B84A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <!-- massive shining greatsword angled forward-right (y >= 68!) -->
    <g transform="translate(120 156) rotate(-28)">
      <rect x="-18" y="-5" width="24" height="10" rx="2" fill="#8C2222" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="-20" cy="0" r="5" fill="#E6B84A" stroke="${INK}" stroke-width="2"/>
      <!-- ornate winged crossguard -->
      <path d="M4,-18 L12,0 L4,18 L14,12 L16,0 L14,-12 Z" fill="#E6B84A" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- massive gleaming steel blade -->
      <polygon points="14,-12 102,-9 116,0 102,9 14,12" fill="#DFE7EF" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="16,-10 100,-7 112,0 16,0" fill="#FFFFFF"/>
      <line x1="18" y1="0" x2="102" y2="0" stroke="#8C99A6" stroke-width="1.8"/>
    </g>
    <!-- armored hand gripping sword hilt -->
    <circle cx="122" cy="155" r="7.5" fill="#2C2F35" stroke="${INK}" stroke-width="2.8"/>
    ${star(214, 78, 6.2, "#FFF3A1")}
    ${star(178, 92, 5, "#FFFFFF")}
    ${star(224, 114, 4.4, "#FFE066")}

    <!-- tiny goofy robed servitor furiously scrubbing the shiny blade! -->
    <g>
      <!-- metal soapy bucket on ground beside servitor -->
      <path d="M198,210 H226 L222,232 H202 Z" fill="#8D98A3" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <ellipse cx="212" cy="210" rx="14" ry="4" fill="#9EEAFF" stroke="${INK}" stroke-width="2"/>
      <path d="M200,210 Q212,196 224,210" fill="none" stroke="${INK}" stroke-width="2"/>

      <!-- servitor dingy-tan/crimson hood and tiny robe -->
      <path d="M158,232 Q160,180 182,176 Q204,180 206,232 Z" fill="#8C3A30" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M174,182 H190 L192,232 H172 Z" fill="#D5C8AC" stroke="${INK}" stroke-width="2"/>
      <!-- servitor goofy Flork head and pointed hood -->
      <path d="M162,184 Q166,148 184,148 Q202,148 202,184 Z" fill="#8C3A30" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="182" cy="170" r="14" fill="${PAPER}" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="177" cy="168" r="2.6" fill="${INK}"/>
      <circle cx="188" cy="168" r="3.6" fill="#47EAFF" stroke="#E6B84A" stroke-width="1.8"/>
      <path d="M177,177 Q183,181 189,176" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>

      <!-- furious scrubbing stick-arms reaching UP to sword blade -->
      <path d="M170,192 Q158,168 164,144" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M194,192 Q200,162 178,138" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <!-- yellow soapy sponge + scrub motion arcs + fluffy suds -->
      <rect x="160" y="128" width="22" height="14" rx="3" fill="#FFE066" stroke="${INK}" stroke-width="2.2" transform="rotate(-28 171 135)"/>
      <path d="M150,122 Q156,112 168,114 M186,144 Q196,138 196,126" fill="none" stroke="#6E7780" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="158" cy="142" r="4.5" fill="#FFFFFF" stroke="#63B3ED" stroke-width="1.4"/>
      <circle cx="188" cy="118" r="5" fill="#FFFFFF" stroke="#63B3ED" stroke-width="1.4"/>
      <circle cx="196" cy="126" r="3.2" fill="#FFFFFF" stroke="#63B3ED" stroke-width="1.2"/>
      ${sweatDrop(212, 156, 0.68)}
    </g>
  `,
  koDraw: () => `
    ${groundShadow(116, 232, 92, 8)}
    ${dizzyOrbit(86, 78, 32, 7.5)}

    <!-- angry cartoon puff of steam beside Helbrecht's head -->
    <path d="M36,124 Q24,116 32,106 Q38,98 46,106 Q54,104 52,116 Z" fill="#FFFFFF" stroke="#8C8375" stroke-width="2.2" stroke-linejoin="round"/>

    <!-- Helbrecht sitting grumpy flat on the ground -->
    <path d="M22,226 Q28,158 84,142 Q126,154 134,226 Z" fill="#8C1E1C" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- splayed sitting black armored legs -->
    <path d="M52,196 H94 L108,228 H44 Z" fill="#2C2F35" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <rect x="44" y="208" width="22" height="24" rx="4" fill="#E6B84A" stroke="${INK}" stroke-width="3" transform="rotate(-12 55 220)"/>
    <rect x="108" y="206" width="24" height="26" rx="4" fill="#E6B84A" stroke="${INK}" stroke-width="3" transform="rotate(14 120 219)"/>

    <!-- slumped black-and-gold torso -->
    <path d="M46,136 L86,130 L124,136 L120,198 H52 Z" fill="#2C2F35" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M68,166 H104 L106,204 H66 Z" fill="#E8DFC8" stroke="${INK}" stroke-width="2.2"/>
    <path d="M22,174 Q24,126 58,126 L62,176 Z" fill="#2C2F35" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M26,172 Q28,132 57,132" fill="none" stroke="#D4A63B" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M110,126 Q142,128 144,176 L108,176 Z" fill="#2C2F35" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M111,132 Q138,134 140,174" fill="none" stroke="#D4A63B" stroke-width="4.5" stroke-linecap="round"/>
    ${bandaid(128, 160, -18)}

    <!-- crooked greatsword lying flat across lap with big smudged soot blotch! -->
    <g transform="translate(88 198) rotate(8)">
      <path d="M-46,-4 L-38,-14 L-34,14 L-46,4 Z" fill="#E6B84A" stroke="${INK}" stroke-width="2.2"/>
      <polygon points="-36,-10 58,-8 68,0 58,8 -36,10" fill="#CFD9E2" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- big messy dark smudge right in the middle! -->
      <ellipse cx="14" cy="0" rx="16" ry="6.5" fill="#5C554E" opacity="0.82"/>
      <circle cx="30" cy="-3" r="4" fill="#46403B" opacity="0.75"/>
      <circle cx="-2" cy="3" r="3.5" fill="#46403B" opacity="0.75"/>
    </g>

    <!-- crooked golden crusader cross helm + grumpy squinting eyes + bump -->
    ${bump(102, 94, 12, 10)}
    <g transform="translate(86 122) rotate(-18)">
      <path d="M-24,18 Q-24,-24 0,-26 Q24,-24 24,18 L0,28 Z" fill="#E6B84A" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <rect x="-5" y="-25" width="10" height="51" fill="#22201D"/>
      <rect x="-22" y="-4" width="44" height="10" fill="#22201D"/>
      <!-- grumpy furrowed angry slits! -->
      <line x1="-18" y1="-2" x2="-7" y2="2" stroke="#FF5247" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="18" y1="-2" x2="7" y2="2" stroke="#FF5247" stroke-width="3.2" stroke-linecap="round"/>
    </g>

    <!-- nervous tiny robed servitor clutching tiny bucket and sponge! -->
    <g>
      <path d="M162,232 Q164,180 188,176 Q212,180 214,232 Z" fill="#8C3A30" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M180,182 H196 L198,232 H178 Z" fill="#D5C8AC" stroke="${INK}" stroke-width="2"/>
      <!-- hunched hood and wide-eyed nervous Flork face -->
      <path d="M166,184 Q170,146 188,146 Q206,146 208,184 Z" fill="#8C3A30" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="187" cy="170" r="14" fill="${PAPER}" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="181" cy="168" r="3.6" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="180" cy="168" r="1.4" fill="${INK}"/>
      <circle cx="193" cy="168" r="3.6" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="192" cy="168" r="1.4" fill="${INK}"/>
      <path d="M180,178 Q184,175 187,178 Q190,181 194,177" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>

      <!-- nervously clutching tiny bucket and dripping yellow sponge -->
      <path d="M174,196 Q164,200 160,206" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M148,204 H168 L165,222 H151 Z" fill="#8D98A3" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <ellipse cx="158" cy="204" rx="10" ry="3" fill="#9EEAFF" stroke="${INK}" stroke-width="1.6"/>
      <path d="M204,194 Q216,198 218,204" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
      <rect x="210" y="196" width="18" height="12" rx="3" fill="#FFE066" stroke="${INK}" stroke-width="2" transform="rotate(14 219 202)"/>
      <circle cx="222" cy="216" r="2.2" fill="#63B3ED"/>
      ${sweatDrop(164, 152, 0.72)}
      ${sweatDrop(216, 156, 0.62)}
    </g>
  `,
};

const land_raider = {
  idleBubble: "ARKHAN BRICK",
  koBubble: "STUCK RAMP...",
  victoryBubble: "RAMMED EM!",
  idleDraw: () => `
    ${groundShadow(118, 232, 102, 9)}

    <!-- rear twin exhaust stacks + diesel smoke puffs (left of bubble) -->
    <g>
      <path d="M30,116 Q22,102 32,92" fill="none" stroke="#9AA3AD" stroke-width="3" stroke-linecap="round"/>
      <path d="M46,114 Q42,98 52,88" fill="none" stroke="#9AA3AD" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="24" y="114" width="11" height="32" rx="2" fill="#4B535D" stroke="${INK}" stroke-width="2.8"/>
      <rect x="40" y="110" width="11" height="32" rx="2" fill="#4B535D" stroke="${INK}" stroke-width="2.8"/>
    </g>

    <!-- far cobalt track pod peeking behind upper brick hull -->
    <path d="M98,108 H172 L202,134 H110 Z" fill="#204273" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M108,108 H168 L174,118 H108 Z" fill="#43474F" stroke="${INK}" stroke-width="2"/>

    <!-- top mini turret heavy bolter + smoke launcher (stays well below y=78) -->
    <g>
      <rect x="114" y="96" width="34" height="18" rx="3" fill="#3B6FB6" stroke="${INK}" stroke-width="3"/>
      <rect x="148" y="100" width="22" height="6" rx="1.5" fill="#4B535D" stroke="${INK}" stroke-width="2"/>
      <rect x="148" y="107" width="22" height="6" rx="1.5" fill="#4B535D" stroke="${INK}" stroke-width="2"/>
      <rect x="64" y="96" width="38" height="14" rx="3" fill="#2B5491" stroke="${INK}" stroke-width="2.8"/>
      <line x1="76" y1="96" x2="72" y2="76" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="72" cy="76" r="2.6" fill="#E6B84A" stroke="${INK}" stroke-width="1.2"/>
    </g>

    <!-- chonky iconic cobalt-blue brick central hull -->
    <path d="M22,126 L38,108 H164 L218,150 L206,222 H22 Z" fill="#3A6FB6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M40,112 H160 L166,126 H34 Z" fill="#649BE0"/>
    <!-- golden trim stripe along upper brick roof -->
    <rect x="34" y="122" width="128" height="6" fill="#E6B84A" stroke="${INK}" stroke-width="1.6"/>

    <!-- massive sloped front assault ramp door with warning chevrons -->
    <g>
      <polygon points="154,134 198,154 192,216 146,214" fill="#2D5894" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <rect x="152" y="198" width="38" height="11" fill="#E6B84A" stroke="${INK}" stroke-width="2"/>
      <path d="M156,209 L164,198 M168,209 L176,198 M180,209 L188,198" stroke="${INK}" stroke-width="2.4"/>
      <!-- prominent gleaming BRASS EAGLE (aquila) emblem across front assault ramp -->
      <g transform="translate(172 164)">
        <path d="M0,4 L-22,-10 L-18,-2 L-24,-1 L-16,4 L-20,7 L-8,8 L0,16 L8,8 L20,7 L16,4 L24,-1 L18,-2 L22,-10 Z" fill="#F0C95E" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="0" cy="4" r="4" fill="#E6B84A" stroke="${INK}" stroke-width="1.4"/>
      </g>
      <!-- glowing red viewport slit above ramp -->
      <rect x="156" y="136" width="22" height="7" rx="2" fill="#1E2024" stroke="${INK}" stroke-width="1.8"/>
      <rect x="159" y="138" width="16" height="3" fill="#FF5247"/>
    </g>

    <!-- huge iconic wrap-around near track pod (front-to-back brick silhouette) -->
    <g>
      <path d="M14,158 L32,124 H146 L168,162 L152,226 H24 Z" fill="#3B3E44" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- heavy tread cleat notches around entire wrap -->
      <path d="M40,124 V134 M68,124 V134 M96,124 V134 M124,124 V134 M154,142 L146,148 M162,172 L152,174 M156,204 L146,200 M44,226 V216 M74,226 V216 M104,226 V216 M134,226 V216 M22,188 L32,186" stroke="#7A808A" stroke-width="3.2" stroke-linecap="round"/>
      <!-- cobalt inner armored flank plate -->
      <path d="M28,164 L40,136 H138 L154,166 L142,212 H36 Z" fill="#3A6FB6" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M40,140 H136 L140,148 H36 Z" fill="#649BE0"/>
      <!-- golden mini eagle badge on side flank -->
      <path d="M52,150 L44,144 L48,154 H56 L60,144 Z" fill="#F0C95E" stroke="${INK}" stroke-width="1.2"/>
      <!-- side armored hatch door -->
      <rect x="40" y="160" width="26" height="38" rx="3" fill="#2A5188" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="60" cy="179" r="2.2" fill="#E6B84A"/>
      <!-- peeking armored roadwheels -->
      <circle cx="46" cy="204" r="6" fill="#24426D" stroke="${INK}" stroke-width="2"/>
      <circle cx="72" cy="204" r="6" fill="#24426D" stroke="${INK}" stroke-width="2"/>
      <circle cx="98" cy="204" r="6" fill="#24426D" stroke="${INK}" stroke-width="2"/>
      <circle cx="126" cy="204" r="6" fill="#24426D" stroke="${INK}" stroke-width="2"/>
    </g>

    <!-- chunky side twin-lascannon sponson pod -->
    <g>
      <rect x="78" y="150" width="46" height="44" rx="4" fill="#2D5894" stroke="${INK}" stroke-width="3.4"/>
      <rect x="82" y="154" width="38" height="7" fill="#649BE0"/>
      <rect x="116" y="156" width="12" height="32" rx="2" fill="#E6B84A" stroke="${INK}" stroke-width="2.2"/>
      <!-- twin chunky lascannon barrels pointing forward-right -->
      <rect x="128" y="158" width="54" height="9" rx="2" fill="#4B535D" stroke="${INK}" stroke-width="2.8"/>
      <rect x="128" y="175" width="54" height="9" rx="2" fill="#4B535D" stroke="${INK}" stroke-width="2.8"/>
      <!-- bright glowing laser muzzle tips -->
      <rect x="178" y="157" width="8" height="11" rx="1.5" fill="#FF584A" stroke="${INK}" stroke-width="2"/>
      <rect x="178" y="174" width="8" height="11" rx="1.5" fill="#FF584A" stroke="${INK}" stroke-width="2"/>
      ${star(194, 162, 4.4, "#FFE066")}
      ${star(194, 180, 4.4, "#FFE066")}
    </g>
  `,
  koDraw: () => `
    ${groundShadow(118, 232, 102, 9)}
    ${dizzyOrbit(86, 76, 30, 7)}

    <!-- billowing soot smoke from busted open hatch -->
    <circle cx="52" cy="108" r="11" fill="#7D7A72" stroke="${INK}" stroke-width="2"/>
    <circle cx="40" cy="96" r="8" fill="#9E9A90" stroke="${INK}" stroke-width="1.8"/>

    <!-- popped-open roof hatch and spiral-eyed marine driver! -->
    <g>
      <!-- flipped open cobalt hatch lid -->
      <rect x="98" y="96" width="26" height="8" rx="2" fill="#2D5894" stroke="${INK}" stroke-width="2.6" transform="rotate(-54 98 100)"/>
      <!-- goofy spiral-eyed Flork Space Marine poking out -->
      <rect x="70" y="90" width="26" height="30" rx="9" fill="#3A6FB6" stroke="${INK}" stroke-width="3"/>
      <rect x="74" y="100" width="18" height="14" rx="3" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>
      ${spiralEye(79, 107, 3.6)}
      ${spiralEye(88, 107, 3.6)}
      <line x1="74" y1="90" x2="66" y2="74" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      ${sweatDrop(58, 92, 0.7)}
    </g>

    <!-- slumped cobalt brick tank hull -->
    <g transform="rotate(4 98 176)">
      <!-- rear hull and far brick shoulder -->
      <path d="M18,128 L34,110 H156 L186,154 L172,222 H20 Z" fill="#3A6FB6" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <rect x="30" y="122" width="124" height="6" fill="#E6B84A" stroke="${INK}" stroke-width="1.6"/>
      <!-- dark gaping interior doorway behind dropped assault ramp -->
      <polygon points="146,144 176,162 172,216 142,214" fill="#1E2024" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>

      <!-- wrap-around track pod -->
      <path d="M12,160 L28,128 H134 L152,164 L138,224 H22 Z" fill="#3B3E44" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M26,166 L38,140 H126 L140,168 L130,210 H34 Z" fill="#2D5894" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="46" cy="202" r="5.5" fill="#24426D" stroke="${INK}" stroke-width="2"/>
      <circle cx="72" cy="202" r="5.5" fill="#24426D" stroke="${INK}" stroke-width="2"/>
      <circle cx="98" cy="202" r="5.5" fill="#24426D" stroke="${INK}" stroke-width="2"/>
      ${bandaid(44, 158, -16)}

      <!-- busted laser sponson with bent drooping + peeled smoking barrel! -->
      <g>
        <rect x="68" y="152" width="44" height="40" rx="4" fill="#2D5894" stroke="${INK}" stroke-width="3.2"/>
        <rect x="106" y="156" width="10" height="30" rx="2" fill="#D4A63B" stroke="${INK}" stroke-width="2"/>
        <!-- top barrel split/bent up puffing smoke -->
        <path d="M116,162 H144 L154,154" fill="none" stroke="${INK}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M116,162 H144 L154,154" fill="none" stroke="#4B535D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M158,150 Q168,140 162,128" fill="none" stroke="#8C8375" stroke-width="2.2" stroke-linecap="round"/>
        <!-- bottom barrel comically drooping limp downward -->
        <path d="M116,178 H138 L156,196" fill="none" stroke="${INK}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M116,178 H138 L156,196" fill="none" stroke="#4B535D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="158" cy="198" r="4" fill="#7D1B16" stroke="${INK}" stroke-width="1.6"/>
      </g>
    </g>

    <!-- dropped front assault ramp flopped flat right + tiny white surrender flag! -->
    <g>
      <!-- bent hydraulic chains -->
      <line x1="158" y1="164" x2="188" y2="218" stroke="#6E7780" stroke-width="2.2" stroke-dasharray="3 2"/>
      <!-- flattened ramp slab on ground -->
      <polygon points="154,218 228,220 222,230 148,228" fill="#2D5894" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <line x1="168" y1="223" x2="216" y2="224" stroke="#E6B84A" stroke-width="3.5" stroke-linecap="round"/>
      <!-- tiny white surrender flag flopping out from doorway -->
      <line x1="172" y1="202" x2="206" y2="152" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M206,152 Q220,154 232,166 Q220,174 202,174 L196,166 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M206,163 Q216,166 224,164" fill="none" stroke="#CFD6DC" stroke-width="1.6" stroke-linecap="round"/>
      <!-- bouncing cartoon impact sparks -->
      ${star(224, 210, 4.4, "#FF9F43")}
      <circle cx="186" cy="233" r="3" fill="#4B535D" stroke="${INK}" stroke-width="1.4"/>
    </g>
  `,
};

const canis_rex = {
  idleBubble: "CRIT ON 5S!",
  koBubble: "PILOT EJECTED",
  victoryBubble: "FREEBLADE WIN",
  idleDraw: () => `
    ${groundShadow(108, 232, 82, 8)}

    <!-- twin stubby dorsal exhaust stacks (kept cleanly below y=64) -->
    <rect x="64" y="64" width="14" height="22" rx="3" fill="#4B535D" stroke="${INK}" stroke-width="3"/>
    <rect x="132" y="64" width="14" height="22" rx="3" fill="#4B535D" stroke="${INK}" stroke-width="3"/>

    <!-- chunky silver-and-crimson reverse-joint Imperial Knight legs -->
    <g>
      <path d="M62,166 L54,202 L68,228 H88 L90,196 L84,166 Z" fill="#9AA6B2" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M56,192 H88 L84,218 H56 Z" fill="#B32624" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M46,220 H92 V233 H46 Z" fill="#C4CFD9" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <line x1="60" y1="220" x2="60" y2="233" stroke="${INK}" stroke-width="2"/>
      <line x1="76" y1="220" x2="76" y2="233" stroke="${INK}" stroke-width="2"/>

      <path d="M126,166 L134,202 L120,228 H140 L152,196 L146,166 Z" fill="#9AA6B2" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M122,192 H154 L152,218 H124 Z" fill="#B32624" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M118,220 H164 V233 H118 Z" fill="#C4CFD9" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <line x1="132" y1="220" x2="132" y2="233" stroke="${INK}" stroke-width="2"/>
      <line x1="148" y1="220" x2="148" y2="233" stroke="${INK}" stroke-width="2"/>
    </g>

    <!-- dangling crimson-and-silver Freeblade loin banner -->
    <path d="M90,164 H120 V214 L105,228 L90,214 Z" fill="#B32624" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M90,208 L105,222 L120,208" fill="none" stroke="#E6B84A" stroke-width="3.4"/>
    <!-- geometric silver wolf-head crest on banner -->
    <polygon points="105,176 112,184 110,196 105,202 100,196 98,184" fill="#EFF5FA" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <polygon points="99,184 98,174 103,180" fill="#EFF5FA" stroke="${INK}" stroke-width="1.3"/>
    <polygon points="111,184 112,174 107,180" fill="#EFF5FA" stroke="${INK}" stroke-width="1.3"/>

    <!-- wide hunched silver-and-crimson Knight carapace -->
    <path d="M36,118 Q48,74 105,74 Q162,74 174,118 L158,158 H52 Z" fill="#C4CFD9" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M44,116 Q56,82 104,80 L94,152 H56 Z" fill="#EFF5FA"/>
    <!-- bold crimson carapace racing stripes + gold rim -->
    <path d="M52,118 Q62,82 82,78 L80,148 H56 Z" fill="#B32624" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M128,78 Q148,82 158,118 L154,148 H130 Z" fill="#B32624" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M38,116 Q105,104 172,116" fill="none" stroke="#E6B84A" stroke-width="5.2" stroke-linecap="round"/>

    <!-- wolf-head crest mounted proudly above noble Knight cowl! -->
    <g transform="translate(105 84)">
      <polygon points="-18,-6 -22,-20 -8,-12 0,-18 8,-12 22,-20 18,-6 14,10 0,16 -14,10" fill="#EFF5FA" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <polygon points="-12,-6 -4,-2 -10,2" fill="#3FE8FF" stroke="${INK}" stroke-width="1.2"/>
      <polygon points="12,-6 4,-2 10,2" fill="#3FE8FF" stroke="${INK}" stroke-width="1.2"/>
      <polygon points="-4,6 4,6 0,11" fill="${INK}"/>
    </g>

    <!-- small checkered tilting shield on chest-left -->
    <g transform="translate(66 138)">
      <path d="M-12,-14 H12 V4 Q8,14 0,18 Q-8,14 -12,4 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="-10" y="-12" width="10" height="10" fill="#22201D"/>
      <rect x="0" y="-2" width="10" height="10" fill="#22201D"/>
    </g>

    <!-- noble silver knight helm tucked under carapace -->
    <g>
      <path d="M84,116 H126 L122,148 L105,158 L88,148 Z" fill="#D5DFE8" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M88,128 L102,132 L90,136 Z" fill="#3FE8FF" stroke="${INK}" stroke-width="1.8"/>
      <path d="M122,128 L108,132 L120,136 Z" fill="#3FE8FF" stroke="${INK}" stroke-width="1.8"/>
      <path d="M96,140 V148 M101,141 V150 M109,141 V150 M114,140 V148" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    </g>

    <!-- LEFT ARM: Huge crackling Freedom's Hand gauntlet! -->
    <g>
      <rect x="20" y="114" width="32" height="28" rx="4" fill="#4B535D" stroke="${INK}" stroke-width="3.2"/>
      <rect x="8" y="136" width="48" height="58" rx="6" fill="#C4CFD9" stroke="${INK}" stroke-width="3.8"/>
      <rect x="12" y="142" width="40" height="8" fill="#E6B84A" stroke="${INK}" stroke-width="1.8"/>
      <!-- chunky crackling fingers -->
      <rect x="10" y="182" width="10" height="20" rx="3" fill="#B32624" stroke="${INK}" stroke-width="2.4"/>
      <rect x="21" y="184" width="10" height="22" rx="3" fill="#EFF5FA" stroke="${INK}" stroke-width="2.4"/>
      <rect x="32" y="184" width="10" height="22" rx="3" fill="#EFF5FA" stroke="${INK}" stroke-width="2.4"/>
      <rect x="43" y="182" width="10" height="19" rx="3" fill="#B32624" stroke="${INK}" stroke-width="2.4"/>
      <!-- crackling cyan lightning arcs -->
      <path d="M8,164 L2,174 L12,182 L4,196" fill="none" stroke="#3FE8FF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M54,158 L62,168 L54,178 L60,190" fill="none" stroke="#3FE8FF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      ${star(6, 152, 4.5, "#B0FAFF")}
    </g>

    <!-- RIGHT ARM: Glowing cyan Las-Impulsor cannon! -->
    <g>
      <rect x="148" y="124" width="70" height="36" rx="5" fill="#B32624" stroke="${INK}" stroke-width="3.6"/>
      <rect x="152" y="128" width="60" height="8" fill="#D9534F"/>
      <rect x="160" y="136" width="42" height="16" rx="3" fill="#3FE8FF" stroke="${INK}" stroke-width="2.2"/>
      <path d="M170,136 V152 M180,136 V152 M190,136 V152" stroke="#186D7D" stroke-width="2.2"/>
      <line x1="162" y1="144" x2="200" y2="144" stroke="#FFFFFF" stroke-width="2" opacity="0.85"/>
      <!-- flared silver/gold cannon muzzle -->
      <path d="M218,128 L230,124 V160 L218,156 Z" fill="#E6B84A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="230" cy="142" r="5" fill="#3FE8FF" stroke="${INK}" stroke-width="1.6"/>
      ${star(224, 114, 5.4, "#A8F8FF")}
    </g>
  `,
  koDraw: () => `
    ${groundShadow(112, 232, 92, 8)}
    ${dizzyOrbit(86, 78, 34, 8)}

    <!-- dark oil puddle and tiny oil smoke puffs under slumped knees -->
    <ellipse cx="98" cy="230" rx="54" ry="6" fill="#2A2825" opacity="0.65"/>
    <path d="M132,226 Q138,214 132,202" fill="none" stroke="#6E6A63" stroke-width="2.4" stroke-linecap="round"/>

    <!-- popped-open ejection hatch flap + tiny upward dashed trail! -->
    <g>
      <path d="M74,88 Q62,72 52,58" fill="none" stroke="#8C8375" stroke-width="2" stroke-dasharray="4 3"/>
      <rect x="64" y="84" width="22" height="7" rx="2" fill="#EFF5FA" stroke="${INK}" stroke-width="2.4" transform="rotate(-48 75 87)"/>
      <circle cx="48" cy="54" r="3" fill="#B32624" stroke="${INK}" stroke-width="1.4"/>
    </g>

    <!-- popped-off wolf shoulder plate lying on left ground -->
    <g transform="translate(34 204) rotate(-36)">
      <path d="M-24,14 Q-20,-18 4,-18 Q24,-18 24,14 Z" fill="#B32624" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-20,12 Q-16,-12 4,-12 Q20,-12 20,12" fill="none" stroke="#E6B84A" stroke-width="4"/>
      <polygon points="0,-6 8,2 5,10 0,14 -5,10 -8,2" fill="#EFF5FA" stroke="${INK}" stroke-width="1.6"/>
      <polygon points="-7,2 -8,-6 -3,-2" fill="#EFF5FA" stroke="${INK}" stroke-width="1.1"/>
      <polygon points="7,2 8,-6 3,-2" fill="#EFF5FA" stroke="${INK}" stroke-width="1.1"/>
    </g>
    <path d="M44,174 Q54,146 68,142" fill="none" stroke="#8C8375" stroke-width="2" stroke-dasharray="4 4"/>

    <!-- kneeling slumped Knight legs -->
    <g>
      <path d="M58,196 H94 L88,228 H48 Z" fill="#8C97A3" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M116,192 H158 L162,228 H120 Z" fill="#8C97A3" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <rect x="46" y="216" width="38" height="14" rx="2" fill="#B32624" stroke="${INK}" stroke-width="2.8"/>
      <rect x="128" y="216" width="40" height="14" rx="2" fill="#B32624" stroke="${INK}" stroke-width="2.8"/>
    </g>

    <!-- drooping smoking Las-Impulsor cannon lowered on right -->
    <path d="M196,162 Q208,142 198,126" fill="none" stroke="#8C8375" stroke-width="2.6" stroke-linecap="round"/>
    <g transform="translate(182 178) rotate(24)">
      <rect x="-32" y="-16" width="64" height="32" rx="4" fill="#9E2220" stroke="${INK}" stroke-width="3.4"/>
      <rect x="-22" y="-8" width="38" height="14" rx="2" fill="#466B75" stroke="${INK}" stroke-width="2"/>
      <path d="M-12,-4 L-2,-8 L6,2" fill="none" stroke="#3FE8FF" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M32,-12 L42,-15 V15 L32,12 Z" fill="#D4A63B" stroke="${INK}" stroke-width="2.6"/>
    </g>

    <!-- hunched slumped Knight carapace -->
    <g transform="rotate(12 104 146)">
      ${bump(120, 88, 12, 10)}
      <path d="M40,124 Q52,82 105,82 Q158,82 170,124 L154,162 H56 Z" fill="#B5C0CC" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M56,124 Q66,86 84,84 L82,152 H58 Z" fill="#9E2220" stroke="${INK}" stroke-width="2.2"/>
      <path d="M126,84 Q144,86 154,124 L150,152 H128 Z" fill="#9E2220" stroke="${INK}" stroke-width="2.2"/>
      <path d="M42,122 Q105,112 168,122" fill="none" stroke="#D4A63B" stroke-width="4.8"/>
      ${bandaid(104, 100, -18)}

      <!-- slumped limp crackling gauntlet resting forward-left -->
      <rect x="20" y="136" width="38" height="46" rx="5" fill="#C4CFD9" stroke="${INK}" stroke-width="3.4" transform="rotate(-18 39 159)"/>
      <path d="M22,184 L16,192 L24,196" fill="none" stroke="#3FE8FF" stroke-width="2.2" stroke-linecap="round"/>

      <!-- tilted knight helm with CRACKED glowing visor! -->
      <g transform="translate(105 140) rotate(-10)">
        <path d="M-21,-18 H21 L17,12 L0,22 L-17,12 Z" fill="#D5DFE8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <!-- left eye cracked dim cyan + right eye glowing X -->
        <path d="M-16,-6 L-3,-2 L-14,2 Z" fill="#215B66" stroke="${INK}" stroke-width="1.6"/>
        <path d="M-12,-4 L-7,2" stroke="#3FE8FF" stroke-width="1.4"/>
        ${xEye(10, -2, 4.2, "#3FE8FF")}
        <path d="M-6,8 V14 M0,9 V16 M6,8 V14" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      </g>
      ${bandaid(140, 146, 22)}
    </g>
    ${sweatDrop(52, 118, 0.7)}
  `,
};

const warhound = {
  idleBubble: "BORK BORK!",
  koBubble: "BAD PUPPY...",
  victoryBubble: "GOOD TITAN!",
  idleDraw: () => `
    ${groundShadow(112, 232, 86, 8)}

    <!-- tiny wagging antenna tail nub behind rear carapace -->
    <g>
      <path d="M24,116 L12,102" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="12" cy="102" r="3" fill="#E0AE3B" stroke="${INK}" stroke-width="1.6"/>
      <path d="M10,94 Q6,100 8,108" fill="none" stroke="#8C8375" stroke-width="1.6" stroke-linecap="round"/>
    </g>

    <!-- dorsal exhaust vents (kept clear of speech bubble!) -->
    <rect x="34" y="68" width="12" height="18" rx="2" fill="#4A515A" stroke="${INK}" stroke-width="2.8"/>
    <rect x="52" y="66" width="12" height="18" rx="2" fill="#4A515A" stroke="${INK}" stroke-width="2.8"/>

    <!-- far digitigrade fast scout leg (darker shaded bone-cream) -->
    <g>
      <path d="M78,144 L98,176 L86,216 L104,218 L120,174 L100,140 Z" fill="#C4B38A" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M78,218 H128 L134,231 H74 Z" fill="#4A515A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="92" y="218" width="22" height="12" fill="#C4B38A" stroke="${INK}" stroke-width="2"/>
    </g>

    <!-- far arm: chunky ROTARY VULCAN MEGA-BOLTER poking forward-right -->
    <g>
      <rect x="138" y="132" width="46" height="24" rx="4" fill="#4A515A" stroke="${INK}" stroke-width="3"/>
      <rect x="144" y="150" width="20" height="12" rx="2" fill="#D9A83B" stroke="${INK}" stroke-width="2"/>
      <!-- quad rotary barrels -->
      <rect x="184" y="133" width="42" height="5" rx="1" fill="#8C97A3" stroke="${INK}" stroke-width="2"/>
      <rect x="184" y="140" width="44" height="5" rx="1" fill="#C4CFD9" stroke="${INK}" stroke-width="2"/>
      <rect x="184" y="147" width="42" height="5" rx="1" fill="#8C97A3" stroke="${INK}" stroke-width="2"/>
      <rect x="210" y="132" width="6" height="21" rx="1" fill="#E0AE3B" stroke="${INK}" stroke-width="1.8"/>
    </g>

    <!-- hunched fast turtle-like cream-and-gold scout Titan carapace -->
    <path d="M22,126 Q28,74 88,74 Q138,76 150,118 L128,154 H42 Z" fill="#F0E4C4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M32,122 Q38,82 88,80 L80,144 H44 Z" fill="#FFF8E4"/>
    <!-- crisp Legio cobalt stripe + burnished gold trim -->
    <path d="M52,78 Q88,72 118,86 L112,110 Q80,98 48,106 Z" fill="#2C5A96" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M24,126 Q84,116 144,124" fill="none" stroke="#E0AE3B" stroke-width="5.5" stroke-linecap="round"/>
    <!-- little gold hip-cog joint -->
    <circle cx="72" cy="142" r="10" fill="#4A515A" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="72" cy="142" r="4" fill="#E0AE3B"/>

    <!-- near digitigrade reverse-knee scout leg -->
    <g>
      <path d="M62,148 L36,184 L56,222 L76,220 L58,184 L82,150 Z" fill="#F0E4C4" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <polygon points="44,178 62,174 68,194 46,198" fill="#2C5A96" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="48" cy="186" r="5" fill="#E0AE3B" stroke="${INK}" stroke-width="1.6"/>
      <!-- splayed wide 3-toed claw foot -->
      <path d="M36,220 H84 L92,232 H28 Z" fill="#F0E4C4" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <line x1="48" y1="220" x2="46" y2="232" stroke="${INK}" stroke-width="2.2"/>
      <line x1="68" y1="220" x2="70" y2="232" stroke="${INK}" stroke-width="2.2"/>
    </g>

    <!-- iconic forward-jutting WOLF-HOUND cockpit head! -->
    <g>
      <!-- mechanical neck collar -->
      <rect x="116" y="102" width="18" height="24" rx="3" fill="#4A515A" stroke="${INK}" stroke-width="2.8"/>
      <!-- pointy wolf-ear sensor fins -->
      <polygon points="122,98 118,80 136,92" fill="#E0AE3B" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="136,96 142,80 150,96" fill="#F0E4C4" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- elongated sloped wolf snout -->
      <path d="M124,96 H156 L192,118 L184,132 H126 Z" fill="#F0E4C4" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M128,99 H156 L186,118 L148,112 Z" fill="#2C5A96"/>
      <path d="M126,126 H184" stroke="#E0AE3B" stroke-width="3.2"/>
      <!-- glowing cyan viewport eye + happy wolf jaw vent teeth -->
      <polygon points="146,108 164,112 158,120 144,118" fill="#45ECFF" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M168,124 V130 M174,124 V130 M180,124 V130" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="190" cy="120" r="3" fill="#22201D"/>
    </g>

    <!-- near arm: HUGE forward-swept PLASMA BLASTGUN! -->
    <g>
      <rect x="86" y="156" width="84" height="34" rx="6" fill="#F0E4C4" stroke="${INK}" stroke-width="3.8"/>
      <rect x="92" y="182" width="72" height="6" fill="#E0AE3B" stroke="${INK}" stroke-width="1.6"/>
      <!-- glowing cyan ribbed plasma coils -->
      <rect x="102" y="162" width="52" height="18" rx="3" fill="#45ECFF" stroke="${INK}" stroke-width="2.4"/>
      <path d="M112,162 V180 M122,162 V180 M132,162 V180 M142,162 V180" stroke="#186D7D" stroke-width="2.2"/>
      <line x1="104" y1="170" x2="152" y2="170" stroke="#FFFFFF" stroke-width="2.2" opacity="0.85"/>
      <!-- forward-swept heavy muzzle cowling -->
      <path d="M170,158 L194,162 L188,188 L170,188 Z" fill="#2C5A96" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="190" y="166" width="8" height="18" rx="2" fill="#45ECFF" stroke="${INK}" stroke-width="2"/>
      ${star(206, 174, 5.2, "#B0FAFF")}
    </g>
  `,
  koDraw: () => `
    ${groundShadow(116, 232, 98, 9)}
    ${dizzyOrbit(168, 128, 28, 7)}

    <!-- dramatic billowing cartoon steam vents shooting up left of bubble! -->
    <g>
      <path d="M40,114 Q28,96 38,80 Q32,66 48,60 Q64,58 68,74 Q80,72 78,88 Q68,104 54,112 Z" fill="#FFFFFF" stroke="#8C8375" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M62,126 Q72,110 86,112 Q96,104 100,118 Q90,130 74,132 Z" fill="#F2F6FA" stroke="#8C8375" stroke-width="2" stroke-linejoin="round"/>
      <path d="M46,114 L38,100 M58,112 L64,98" stroke="#8C8375" stroke-width="2" stroke-linecap="round"/>
    </g>

    <!-- awkwardly sprawled back scout legs -->
    <g>
      <path d="M36,158 L16,192 L24,226 H44 L36,194 L56,162 Z" fill="#C4B38A" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M62,174 L48,208 L68,228 H84 L68,202 L82,174 Z" fill="#F0E4C4" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M12,220 H50 V232 H12 Z" fill="#4A515A" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M62,220 H94 V232 H62 Z" fill="#F0E4C4" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    </g>

    <!-- flopped-down smoking plasma blastgun pinned under torso -->
    <g transform="translate(104 206) rotate(12)">
      <rect x="-32" y="-12" width="64" height="24" rx="4" fill="#F0E4C4" stroke="${INK}" stroke-width="3.2"/>
      <rect x="-22" y="-7" width="38" height="12" rx="2" fill="#4D6E78" stroke="${INK}" stroke-width="2"/>
      <path d="M32,-10 L44,-6 L40,12 L32,10 Z" fill="#2C5A96" stroke="${INK}" stroke-width="2.6"/>
    </g>

    <!-- tilted slumped Warhound rear carapace pitching nose-down! -->
    <g transform="rotate(24 88 142)">
      <rect x="44" y="96" width="12" height="18" rx="2" fill="#4A515A" stroke="${INK}" stroke-width="2.6"/>
      <rect x="62" y="94" width="12" height="18" rx="2" fill="#4A515A" stroke="${INK}" stroke-width="2.6"/>
      <path d="M26,156 Q34,106 90,106 Q138,108 148,148 L128,178 H42 Z" fill="#F0E4C4" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M54,110 Q90,104 118,118 L112,140 Q82,128 50,136 Z" fill="#2C5A96" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M28,154 Q88,144 144,152" fill="none" stroke="#E0AE3B" stroke-width="5" stroke-linecap="round"/>
      ${bandaid(82, 134, -18)}
      <!-- crooked rotary mega-bolter jammed downward -->
      <rect x="118" y="156" width="36" height="18" rx="3" fill="#4A515A" stroke="${INK}" stroke-width="2.8"/>
      <rect x="154" y="158" width="28" height="5" fill="#8C97A3" stroke="${INK}" stroke-width="1.8"/>
      <rect x="154" y="165" width="28" height="5" fill="#C4CFD9" stroke="${INK}" stroke-width="1.8"/>
    </g>

    <!-- clumsy bonked puppy wolf-hound head faceplanted crooked onto ground! -->
    <g transform="translate(174 198) rotate(20)">
      <!-- crooked wolf-ear fins -->
      <polygon points="-28,-16 -38,-32 -16,-22" fill="#E0AE3B" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="-14,-18 -14,-36 -2,-18" fill="#F0E4C4" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- elongated hound snout squished nose-first -->
      <path d="M-32,-18 H4 L36,6 L28,22 H-30 Z" fill="#F0E4C4" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M-28,-15 H4 L30,6 L-8,0 Z" fill="#2C5A96"/>
      <path d="M-30,16 H28" stroke="#E0AE3B" stroke-width="3"/>
      <!-- silly floppy red hydraulic ribbon tongue sticking out jaw! -->
      <path d="M22,20 Q34,26 28,36 Q18,38 14,22 Z" fill="#E86A78" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <!-- X-eye on viewport + bandaid on snout! -->
      <rect x="-18" y="-8" width="20" height="14" rx="3" fill="#215B66" stroke="${INK}" stroke-width="2"/>
      ${xEye(-8, -1, 4.4, "#45ECFF")}
      ${bandaid(10, -2, -26)}
      <circle cx="34" cy="10" r="3" fill="#22201D"/>
    </g>

    <!-- cute floor-bonk lines beside snout -->
    <path d="M214,206 L228,198 M218,218 L232,216" stroke="#8C8375" stroke-width="2.4" stroke-linecap="round"/>
    ${star(216, 186, 4.8, "#FFE066")}
    ${sweatDrop(128, 178, 0.72)}
  `,
};

export const IMPERIUM_WAR_DOODLES = { morvenn_vahl, helbrecht, land_raider, canis_rex, warhound };
