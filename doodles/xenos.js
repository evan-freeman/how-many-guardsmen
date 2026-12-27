// Bespoke Napkin / Flork sock-puppet doodles for Xenos factions.
// Zero <text> elements inside idleDraw/koDraw so Side B horizontal flips stay clean.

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

const gretchin = {
  idleBubble: "HEHE",
  koBubble: "EEK!",
  idleDraw: () => `
    ${groundShadow(116, 234, 62, 8)}
    <!-- cheeky motion lines near blasta -->
    <path d="M214,174 L226,166 M220,192 L232,190" stroke="#7A828A" stroke-width="2.2" stroke-linecap="round"/>
    <!-- tiny smoke puff at blasta nozzle -->
    <circle cx="220" cy="158" r="6" fill="#E8ECEF" stroke="#7A828A" stroke-width="1.8"/>
    <circle cx="228" cy="148" r="4" fill="#E8ECEF" stroke="#7A828A" stroke-width="1.6"/>
    <!-- huge floppy pointed ears -->
    <path d="M84,166 L24,132 Q36,166 56,182 Q70,192 84,190 Z" fill="#82C65E" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M40,148 Q56,168 74,178" fill="none" stroke="#5E9C40" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M138,166 L198,128 Q186,162 168,180 Q154,190 138,188 Z" fill="#82C65E" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M180,145 Q164,164 148,176" fill="none" stroke="#5E9C40" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M184,142 L176,144 L182,150" fill="${PAPER}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- squished green sock goblin body -->
    <path d="M72,235 Q72,146 111,142 Q150,146 150,235 Z" fill="#82C65E" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M80,228 Q82,158 106,150" fill="none" stroke="#A6DC84" stroke-width="3.2" stroke-linecap="round" opacity="0.7"/>
    <!-- crude loincloth rag belt -->
    <path d="M75,214 Q112,222 147,214" fill="none" stroke="#7A5636" stroke-width="6" stroke-linecap="round"/>
    <rect x="104" y="211" width="14" height="12" rx="2" fill="#E3BE59" stroke="${INK}" stroke-width="2.2"/>
    <!-- wide frog eyes -->
    <circle cx="96" cy="166" r="11" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>
    <circle cx="126" cy="165" r="11" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>
    <path d="M86,158 Q96,151 106,158 M116,157 Q126,150 136,157" fill="none" stroke="#58943A" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="100" cy="166" r="4" fill="${INK}"/>
    <circle cx="130" cy="165" r="4" fill="${INK}"/>
    <circle cx="101.5" cy="164" r="1.4" fill="#FFFFFF"/>
    <circle cx="131.5" cy="163" r="1.4" fill="#FFFFFF"/>
    <!-- pointy goblin nose -->
    <path d="M108,176 Q116,180 112,186 Q106,187 104,183" fill="#6BB049" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- toothy smirk -->
    <path d="M88,194 Q112,213 136,192 Q112,198 88,194 Z" fill="#4A1A18" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <polygon points="95,196 101,197 98,204" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <polygon points="108,198 115,198 111,205" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <polygon points="122,196 128,194 125,202" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <!-- oversized scrap blasta -->
    <g transform="rotate(-4 172 198)">
      <rect x="136" y="185" width="58" height="24" rx="4" fill="#6D6A63" stroke="${INK}" stroke-width="3.4"/>
      <rect x="148" y="185" width="12" height="24" fill="#9AA2A9" stroke="${INK}" stroke-width="2"/>
      <circle cx="174" cy="197" r="4.5" fill="#E04E3F" stroke="${INK}" stroke-width="1.8"/>
      <path d="M194,181 L216,174 L216,220 L194,213 Z" fill="#A5ABB2" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <line x1="199" y1="184" x2="199" y2="210" stroke="#6E747B" stroke-width="2"/>
      <path d="M144,209 L152,222 L162,219 L156,209" fill="#5B412C" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    </g>
    <!-- stick arm holding blasta -->
    <path d="M132,202 Q144,206 154,200" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    <circle cx="155" cy="199" r="5" fill="#82C65E" stroke="${INK}" stroke-width="2.4"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 76, 9)}
    <!-- wilted drooping pointed ears -->
    <path d="M80,174 Q42,188 30,226 Q54,218 76,198 Z" fill="#77B657" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M44,212 Q60,200 72,188" fill="none" stroke="#538A39" stroke-width="2" stroke-linecap="round"/>
    <path d="M142,174 Q174,188 184,220 Q162,214 144,196 Z" fill="#77B657" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M170,208 Q158,198 148,188" fill="none" stroke="#538A39" stroke-width="2" stroke-linecap="round"/>
    <!-- slumped green sock goblin body -->
    <g transform="rotate(-7 110 232)">
      <path d="M68,236 Q66,158 109,154 Q152,158 152,236 Z" fill="#82C65E" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- head bump + band-aid -->
      ${bump(108, 150, 16, 12)}
      ${bandaid(114, 147, 16)}
      <!-- belt crooked -->
      <path d="M72,219 Q110,226 149,218" fill="none" stroke="#7A5636" stroke-width="5.5" stroke-linecap="round"/>
      <rect x="103" y="216" width="13" height="11" rx="2" fill="#E3BE59" stroke="${INK}" stroke-width="2"/>
      <!-- X_X frog eyes -->
      <circle cx="95" cy="179" r="11" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>
      <circle cx="125" cy="178" r="11" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>
      ${xEye(95, 179, 5.2, INK)}
      ${xEye(125, 178, 5.2, INK)}
      <!-- little drooped nose -->
      <path d="M107,189 Q115,193 111,199 Q105,200 103,196" fill="#6BB049" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <!-- wobbly dazed mouth + tiny tooth -->
      <path d="M92,208 Q100,203 108,209 Q116,214 126,206" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
      <polygon points="103,207 108,209 105,215" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <!-- limp stick arm -->
      <path d="M140,204 Q152,218 148,228" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    </g>
    ${sweatDrop(148, 162, 0.85)}
    <!-- dizzy stars above head -->
    ${dizzyOrbit(110, 118, 38, 9)}
    <!-- dropped smoking blasta -->
    <g transform="translate(152 212) rotate(12)">
      <rect x="0" y="-6" width="52" height="20" rx="4" fill="#6D6A63" stroke="${INK}" stroke-width="3.2"/>
      <rect x="12" y="-6" width="10" height="20" fill="#9AA2A9" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="34" cy="4" r="3.5" fill="#8C4842" stroke="${INK}" stroke-width="1.6"/>
      <path d="M52,-9 L70,-14 L70,22 L52,17 Z" fill="#A5ABB2" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    </g>
    <!-- smoke curls drifting up from dropped blasta -->
    <path d="M214,200 Q206,184 218,172 Q226,162 218,150" fill="none" stroke="#8C8375" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="4 3"/>
    <circle cx="218" cy="182" r="7" fill="#E6E9EC" stroke="#8C8375" stroke-width="1.8"/>
    <circle cx="210" cy="166" r="5" fill="#E6E9EC" stroke="#8C8375" stroke-width="1.6"/>
  `,
};

const ork_boy = {
  idleBubble: "WAAAGH!!",
  koBubble: "NOT ENUFF...",
  idleDraw: () => `
    ${groundShadow(106, 234, 74, 9)}
    <!-- motion lines behind raised cleaver -->
    <path d="M198,74 Q212,92 214,116 M210,80 Q224,96 226,118" fill="none" stroke="#8C8375" stroke-width="2.2" stroke-linecap="round"/>
    <!-- raised notched meat cleaver -->
    <g transform="rotate(14 168 134)">
      <rect x="158" y="132" width="13" height="52" rx="3" fill="#7D5432" stroke="${INK}" stroke-width="3.2"/>
      <line x1="158" y1="146" x2="171" y2="146" stroke="#4D331E" stroke-width="2.2"/>
      <line x1="158" y1="160" x2="171" y2="160" stroke="#4D331E" stroke-width="2.2"/>
      <path d="M148,72 L196,72 L194,96 L184,102 L194,108 L192,134 L150,134 Z" fill="#C4CCD4" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <line x1="156" y1="78" x2="156" y2="128" stroke="#E9EEF2" stroke-width="3" stroke-linecap="round"/>
      <circle cx="184" cy="83" r="4.5" fill="${PAPER}" stroke="${INK}" stroke-width="2.2"/>
      <path d="M170,118 L178,123 L172,128" fill="none" stroke="#6E7780" stroke-width="2"/>
    </g>
    <!-- pointy ork ears -->
    <path d="M54,152 L28,136 Q38,162 52,168 Z" fill="#68B049" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M148,152 L170,136 Q162,162 150,168 Z" fill="#68B049" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- buff green Flork body -->
    <path d="M40,235 Q36,122 100,116 Q160,120 158,235 Z" fill="#68B049" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M52,226 Q52,140 88,126" fill="none" stroke="#89C968" stroke-width="3.6" stroke-linecap="round" opacity="0.65"/>
    <!-- crude iron shoulder strap -->
    <path d="M48,196 L138,228" fill="none" stroke="#6B5036" stroke-width="9" stroke-linecap="round"/>
    <path d="M48,196 L138,228" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="14 14"/>
    <rect x="44" y="182" width="18" height="24" rx="4" fill="#6D747C" stroke="${INK}" stroke-width="2.8" transform="rotate(-12 52 194)"/>
    <!-- angry brows + glowing red dots -->
    <line x1="68" y1="136" x2="94" y2="148" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
    <line x1="130" y1="136" x2="106" y2="148" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
    <circle cx="84" cy="152" r="5.5" fill="#2A1110"/>
    <circle cx="114" cy="152" r="5.5" fill="#2A1110"/>
    <circle cx="85" cy="152" r="3.6" fill="#E6392E"/>
    <circle cx="113" cy="152" r="3.6" fill="#E6392E"/>
    <circle cx="86" cy="150.5" r="1.2" fill="#FFD1CD"/>
    <circle cx="114" cy="150.5" r="1.2" fill="#FFD1CD"/>
    <!-- giant roaring jaw & tusks -->
    <path d="M62,168 Q100,206 138,168 Z" fill="#4E1614" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <rect x="74" y="168" width="52" height="8" rx="1" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
    <path d="M87,168 V176 M100,168 V176 M113,168 V176" stroke="${INK}" stroke-width="1.8"/>
    <path d="M74,180 L82,155 L92,182 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M108,182 L118,155 L126,180 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- muscular stick arm holding cleaver -->
    <path d="M144,186 Q164,174 166,154" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="166" cy="153" r="6" fill="#68B049" stroke="${INK}" stroke-width="2.6"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 84, 10)}
    <!-- knocked-out loose tusk on ground -->
    <g transform="translate(24 226) rotate(-24)">
      <path d="M-12,5 L2,-9 L12,6 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    </g>
    <path d="M14,214 Q20,206 28,212" fill="none" stroke="#8C8375" stroke-width="1.8" stroke-linecap="round"/>
    <!-- slumped buff green Flork -->
    <g transform="rotate(-10 100 228)">
      <!-- wilted ears -->
      <path d="M52,156 L26,164 Q36,178 52,174 Z" fill="#5D9E41" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M148,154 L170,164 Q162,178 148,174 Z" fill="#5D9E41" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- body -->
      <path d="M40,236 Q38,128 100,122 Q158,126 158,236 Z" fill="#68B049" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <!-- crooked iron strap -->
      <path d="M46,204 L138,226" fill="none" stroke="#6B5036" stroke-width="8.5" stroke-linecap="round"/>
      <rect x="42" y="190" width="16" height="22" rx="4" fill="#6D747C" stroke="${INK}" stroke-width="2.6" transform="rotate(-24 50 201)"/>
      <!-- forehead bump + band-aid -->
      ${bump(100, 118, 19, 13)}
      ${bandaid(106, 114, -18)}
      <!-- softened dazed brows -->
      <path d="M72,140 L92,135 M128,140 L108,135" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
      <!-- dark red X_X eyes -->
      <circle cx="85" cy="153" r="9" fill="#E8F0DF" stroke="${INK}" stroke-width="2"/>
      <circle cx="115" cy="153" r="9" fill="#E8F0DF" stroke="${INK}" stroke-width="2"/>
      ${xEye(85, 153, 5.8, "#8C1C13")}
      ${xEye(115, 153, 5.8, "#8C1C13")}
      <!-- dazed open jaw with pink tongue + missing tusk gap -->
      <path d="M66,174 Q100,208 134,174 Q100,179 66,174 Z" fill="#4E1614" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M98,190 Q114,214 128,198 Q128,184 110,184 Z" fill="#F08090" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M111,188 Q116,196 121,196" fill="none" stroke="#B84B5B" stroke-width="1.8" stroke-linecap="round"/>
      <!-- remaining single tusk on right -->
      <path d="M112,182 L120,162 L128,180 Z" fill="#FFF9E6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- limp stick arm -->
      <path d="M148,194 Q162,212 158,228" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>
    </g>
    <!-- dizzy stars -->
    ${dizzyOrbit(104, 86, 40, 9)}
    <!-- dropped cleaver on right -->
    <g transform="translate(186 210) rotate(68)">
      <rect x="-6" y="16" width="12" height="38" rx="3" fill="#7D5432" stroke="${INK}" stroke-width="3"/>
      <path d="M-18,-28 L20,-28 L18,-8 L10,-2 L18,4 L16,18 L-16,18 Z" fill="#C4CCD4" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <circle cx="10" cy="-18" r="3.5" fill="${PAPER}" stroke="${INK}" stroke-width="1.8"/>
    </g>
    <circle cx="164" cy="228" r="6" fill="#E6E1D3" stroke="#8C8375" stroke-width="1.5"/>
  `,
};

const stompa = {
  idleBubble: "MORE DAKKA",
  koBubble: "OUTTA DAKKA",
  idleDraw: () => `
    ${groundShadow(112, 234, 78, 9)}
    <!-- tiny exhaust chimney + smoke on left -->
    <rect x="64" y="88" width="14" height="28" rx="2" fill="#6E767E" stroke="${INK}" stroke-width="3"/>
    <circle cx="54" cy="80" r="8" fill="#E6EAEE" stroke="#7A828A" stroke-width="1.8"/>
    <circle cx="40" cy="69" r="6" fill="#E6EAEE" stroke="#7A828A" stroke-width="1.6"/>
    <!-- stubby bolted feet -->
    <rect x="76" y="218" width="28" height="16" rx="4" fill="#687078" stroke="${INK}" stroke-width="3.2"/>
    <rect x="122" y="218" width="28" height="16" rx="4" fill="#687078" stroke="${INK}" stroke-width="3.2"/>
    <!-- taped-on left mega-cannon -->
    <rect x="20" y="148" width="48" height="18" rx="3" fill="#63944B" stroke="${INK}" stroke-width="3.2"/>
    <rect x="16" y="146" width="10" height="22" rx="2" fill="#466935" stroke="${INK}" stroke-width="2.4"/>
    <path d="M56,144 L66,170 M64,144 L54,170" stroke="#9AA3AB" stroke-width="3.2" stroke-linecap="round"/>
    <!-- galvanized corrugated trash-can body -->
    <path d="M60,118 L168,110 L154,224 L74,224 Z" fill="#B9C1C8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M68,124 L82,220 L98,220 L88,122 Z" fill="#D5DCE2" opacity="0.7"/>
    <!-- ridge lines -->
    <line x1="86" y1="118" x2="92" y2="222" stroke="#778088" stroke-width="2.4"/>
    <line x1="114" y1="116" x2="114" y2="222" stroke="#778088" stroke-width="2.4"/>
    <line x1="142" y1="114" x2="136" y2="222" stroke="#778088" stroke-width="2.4"/>
    <!-- scrap patch plate with rivets -->
    <rect x="74" y="198" width="24" height="16" rx="2" fill="#8C949C" stroke="${INK}" stroke-width="2" transform="rotate(-6 86 206)"/>
    <circle cx="78" cy="202" r="1.4" fill="${INK}"/>
    <circle cx="94" cy="201" r="1.4" fill="${INK}"/>
    <!-- lid hat with handle -->
    <path d="M54,106 L172,94 L168,112 L58,124 Z" fill="#8E969E" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M98,101 Q112,80 128,99" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
    <!-- taped-on right dakka guns -->
    <rect x="158" y="138" width="56" height="19" rx="3" fill="#E0B03D" stroke="${INK}" stroke-width="3.2"/>
    <rect x="206" y="136" width="12" height="23" rx="2" fill="#5A6168" stroke="${INK}" stroke-width="2.6"/>
    <line x1="176" y1="144" x2="204" y2="144" stroke="#8C6B1D" stroke-width="2"/>
    <line x1="176" y1="151" x2="204" y2="151" stroke="#8C6B1D" stroke-width="2"/>
    <path d="M156,134 L166,160 M166,134 L156,160" stroke="#8B949E" stroke-width="3" stroke-linecap="round"/>
    <rect x="154" y="168" width="44" height="16" rx="3" fill="#D13B32" stroke="${INK}" stroke-width="3.2"/>
    <polygon points="198,169 214,176 198,183" fill="#FFE066" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <!-- goofy painted Flork face on front -->
    <path d="M84,138 L104,143 M140,134 L120,141" stroke="#C8322B" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="96" cy="152" r="5.5" fill="${INK}"/>
    <circle cx="132" cy="149" r="5.5" fill="${INK}"/>
    <path d="M83,178 L143,174 L137,204 L89,206 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M98,177 V205 M114,176 V205 M129,175 V204" stroke="${INK}" stroke-width="2.2"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 84, 10)}
    <!-- trash lid blown flying askew on left (clear of right bubble) -->
    <g transform="translate(52 94) rotate(-32)">
      <path d="M-36,4 L36,-4 L34,10 L-34,18 Z" fill="#8E969E" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M-12,0 Q0,-18 14,-2" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    </g>
    <path d="M82,112 L72,102 M72,120 L62,112" stroke="#8C8375" stroke-width="2" stroke-linecap="round"/>
    <!-- smoke clouds pouring out of open can top -->
    <circle cx="102" cy="108" r="13" fill="#E6EAEE" stroke="#7A828A" stroke-width="2"/>
    <circle cx="122" cy="100" r="15" fill="#F2F4F7" stroke="#7A828A" stroke-width="2"/>
    <circle cx="140" cy="110" r="11" fill="#DCE1E6" stroke="#7A828A" stroke-width="1.8"/>
    <!-- splayed crooked feet -->
    <rect x="66" y="218" width="28" height="16" rx="4" fill="#687078" stroke="${INK}" stroke-width="3.2" transform="rotate(-10 80 226)"/>
    <rect x="128" y="218" width="28" height="16" rx="4" fill="#687078" stroke="${INK}" stroke-width="3.2" transform="rotate(12 142 226)"/>
    <!-- drooping left green gun -->
    <g transform="rotate(-24 66 158)">
      <rect x="20" y="152" width="46" height="18" rx="3" fill="#5B8246" stroke="${INK}" stroke-width="3.2"/>
      <rect x="15" y="150" width="9" height="22" rx="2" fill="#466935" stroke="${INK}" stroke-width="2.2"/>
    </g>
    <!-- dented corrugated trash-can body -->
    <path d="M62,124 Q114,116 168,120 Q158,154 166,174 Q158,200 154,224 L74,224 Q70,192 60,168 Q68,144 62,124 Z" fill="#B9C1C8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <!-- open hollow dark rim -->
    <ellipse cx="115" cy="122" rx="52" ry="9" fill="#3B3E42" stroke="${INK}" stroke-width="3.4"/>
    <!-- bent ridge lines -->
    <path d="M88,131 Q82,168 92,222" fill="none" stroke="#778088" stroke-width="2.2"/>
    <path d="M114,131 Q120,174 114,222" fill="none" stroke="#778088" stroke-width="2.2"/>
    <path d="M142,130 Q148,168 136,222" fill="none" stroke="#778088" stroke-width="2.2"/>
    <!-- dent crack + band-aid -->
    <path d="M68,168 L80,164 L76,178" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    ${bandaid(82, 184, -30)}
    <!-- painted X_X eyes -->
    ${xEye(98, 158, 6.8, INK)}
    ${xEye(134, 155, 6.8, INK)}
    <!-- crooked open jaw hatch + popped spring -->
    <path d="M88,184 L142,178 L138,206 L94,210 Z" fill="#464A4F" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M114,184 Q124,188 112,194 Q126,198 116,204" fill="none" stroke="#E0B03D" stroke-width="2.6" stroke-linecap="round"/>
    <!-- dangling taped yellow gun held by peeling tape strip -->
    <line x1="164" y1="142" x2="188" y2="154" stroke="#8B949E" stroke-width="4" stroke-linecap="round"/>
    <g transform="translate(186 154) rotate(68)">
      <rect x="0" y="-8" width="48" height="17" rx="3" fill="#E0B03D" stroke="${INK}" stroke-width="3.2"/>
      <rect x="40" y="-10" width="11" height="21" rx="2" fill="#5A6168" stroke="${INK}" stroke-width="2.4"/>
      <line x1="12" y1="-2" x2="38" y2="-2" stroke="#8C6B1D" stroke-width="1.8"/>
    </g>
    <!-- bent red gun tip -->
    <g transform="translate(158 182) rotate(32)">
      <rect x="0" y="-7" width="36" height="14" rx="3" fill="#D13B32" stroke="${INK}" stroke-width="3"/>
    </g>
    <!-- sad spent brass shell on floor -->
    <rect x="192" y="220" width="14" height="7" rx="1.5" fill="#E3BE59" stroke="${INK}" stroke-width="2" transform="rotate(-14 199 224)"/>
    <!-- dizzy stars -->
    ${dizzyOrbit(122, 84, 38, 9)}
  `,
};

const termagant = {
  idleBubble: "CHOMP",
  koBubble: "SPLAT",
  idleDraw: () => `
    ${groundShadow(114, 234, 72, 8)}
    <!-- segmented bug tail curving behind -->
    <path d="M62,216 Q30,224 24,196 Q20,180 34,180 Q44,180 42,194 Q40,204 58,202" fill="#E5D0F0" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- little clawed hind foot -->
    <path d="M70,228 L56,235 L78,235 Z" fill="#9B55BC" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <!-- hunched bug sock Flork -->
    <path d="M58,235 Q54,140 96,124 Q142,116 150,174 L144,235 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M68,226 Q66,154 96,138" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
    <!-- layered purple crest shell -->
    <path d="M56,150 Q88,88 164,102 L140,136 Q96,126 68,162 Z" fill="#9B55BC" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M88,112 L98,136 M114,102 L120,130 M138,101 L136,128" stroke="#6E358A" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M76,124 Q108,98 148,106" fill="none" stroke="#C792E0" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>
    <!-- derpy yellow mantis eyes -->
    <circle cx="121" cy="148" r="9" fill="#FFE66D" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="143" cy="148" r="8" fill="#FFE66D" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="124" cy="148" r="3" fill="${INK}"/>
    <circle cx="146" cy="148" r="2.8" fill="${INK}"/>
    <circle cx="125" cy="146.5" r="1.1" fill="#FFFFFF"/>
    <circle cx="147" cy="146.5" r="1.1" fill="#FFFFFF"/>
    <!-- jagged jaw + tiny bio-drool -->
    <path d="M112,172 L122,180 L130,170 L138,180 L146,170 L154,176" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M138,181 Q141,188 138,191 Q135,188 138,181 Z" fill="#B5E48C" stroke="${INK}" stroke-width="1.4"/>
    <!-- stick claw arm -->
    <path d="M134,194 Q152,192 162,184" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    <!-- wriggling beetle gun -->
    <g transform="rotate(-4 186 184)">
      <ellipse cx="187" cy="184" rx="34" ry="15" fill="#BA5FA8" stroke="${INK}" stroke-width="3.4"/>
      <path d="M174,170 Q180,184 174,198 M192,169 Q198,184 192,199" fill="none" stroke="#853D77" stroke-width="2.2"/>
      <ellipse cx="182" cy="176" rx="13" ry="3.8" fill="#DC94CC" opacity="0.65"/>
      <circle cx="208" cy="179" r="4.5" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
      <circle cx="209.5" cy="179" r="1.8" fill="${INK}"/>
      <ellipse cx="221" cy="186" rx="4" ry="5" fill="#4E1F44" stroke="${INK}" stroke-width="2"/>
      <!-- wriggling tiny legs -->
      <path d="M166,198 L160,213 M178,199 L175,215 M190,199 L192,215 M202,197 L208,212" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(114, 234, 86, 10)}
    <!-- little purple splat puddle under head -->
    <ellipse cx="144" cy="228" rx="22" ry="6" fill="#C792E0" stroke="#763896" stroke-width="1.8"/>
    <!-- slumped sideways bug body -->
    <g transform="translate(4 16) rotate(20 106 198)">
      <!-- limp tail -->
      <path d="M52,214 Q26,228 24,206" fill="none" stroke="#E5D0F0" stroke-width="8" stroke-linecap="round"/>
      <path d="M52,214 Q26,228 24,206" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
      <!-- body -->
      <path d="M56,226 Q54,144 96,134 Q142,128 148,178 L142,226 Z" fill="#ECD8F5" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- cracked purple crest shell + band-aid -->
      <path d="M54,158 Q88,100 160,114 L138,144 Q96,134 66,168 Z" fill="#9B55BC" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M108,112 L114,126 L106,132 L114,142" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      ${bandaid(100, 126, -16)}
      <!-- yellow mantis eyes with X_X -->
      <circle cx="120" cy="158" r="9" fill="#FFE66D" stroke="${INK}" stroke-width="2.8"/>
      <circle cx="141" cy="159" r="8" fill="#FFE66D" stroke="${INK}" stroke-width="2.8"/>
      ${xEye(120, 158, 4.6, INK)}
      ${xEye(141, 159, 4.2, INK)}
      <!-- sagging dazed jaw -->
      <path d="M112,184 Q132,196 150,180" fill="#5A254F" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    </g>
    ${sweatDrop(176, 150, 0.85)}
    <!-- dizzy stars -->
    ${dizzyOrbit(124, 96, 38, 9)}
    <!-- fainted upside-down beetle gun with legs up in the air -->
    <g transform="translate(190 214) rotate(172)">
      <ellipse cx="0" cy="0" rx="33" ry="14" fill="#BA5FA8" stroke="${INK}" stroke-width="3.2"/>
      <path d="M-14,-13 Q-8,0 -14,13 M6,-13 Q12,0 6,13" fill="none" stroke="#853D77" stroke-width="2"/>
      <circle cx="19" cy="-4" r="4.5" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8"/>
      ${xEye(19, -4, 2.6, INK)}
      <path d="M-20,13 L-26,26 M-8,14 L-10,27 M4,14 L6,27 M16,12 L22,24" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    </g>
  `,
};

const necron_warrior = {
  idleBubble: "OFF MY LAWN",
  koBubble: "REBOOTING...",
  idleDraw: () => `
    ${groundShadow(108, 234, 60, 8)}
    <!-- glowing emerald gauss beam -->
    <line x1="184" y1="168" x2="234" y2="156" stroke="#58C472" stroke-width="12" stroke-linecap="round" opacity="0.32"/>
    <line x1="184" y1="168" x2="234" y2="156" stroke="#58C472" stroke-width="6.5" stroke-linecap="round"/>
    <line x1="184" y1="168" x2="234" y2="156" stroke="#E4FFEA" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M188,154 L194,162 M186,180 L195,174" stroke="#90F1A6" stroke-width="2.2" stroke-linecap="round"/>
    <!-- skinny grey metallic skeleton-Flork -->
    <path d="M72,235 Q74,124 106,116 Q138,124 138,235 Z" fill="#D2D9DF" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M82,226 Q84,138 102,124" fill="none" stroke="#EDF1F4" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
    <!-- segmented metal shoulders -->
    <path d="M62,184 Q72,172 86,178 L84,196 L64,194 Z" fill="#9DA6AE" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M124,178 Q138,172 148,184 L144,194 L126,196 Z" fill="#9DA6AE" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- chest core + rib lines -->
    <line x1="106" y1="184" x2="106" y2="226" stroke="#5D666E" stroke-width="2.4"/>
    <path d="M84,196 Q106,204 128,196 M84,210 Q106,218 128,210 M88,224 Q106,230 124,224" fill="none" stroke="#5D666E" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="106" cy="190" r="4" fill="#58C472" stroke="${INK}" stroke-width="1.8"/>
    <!-- spooky skull face -->
    <path d="M82,135 L98,142 M130,135 L114,142" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="94" cy="147" r="8.5" fill="#161E19" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="118" cy="147" r="8.5" fill="#161E19" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="94" cy="147" r="4" fill="#58C472"/>
    <circle cx="118" cy="147" r="4" fill="#58C472"/>
    <circle cx="94" cy="147" r="1.6" fill="#E4FFEA"/>
    <circle cx="118" cy="147" r="1.6" fill="#E4FFEA"/>
    <polygon points="106,154 103,160 109,160" fill="${INK}"/>
    <!-- skeleton teeth grin -->
    <rect x="91" y="164" width="30" height="12" rx="3" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4"/>
    <path d="M98,164 V176 M106,164 V176 M114,164 V176" stroke="${INK}" stroke-width="2"/>
    <!-- gauss rod gun -->
    <rect x="116" y="162" width="70" height="13" rx="2" fill="#464E54" stroke="${INK}" stroke-width="3"/>
    <rect x="128" y="165" width="44" height="7" rx="1" fill="#58C472" stroke="${INK}" stroke-width="1.4"/>
    <line x1="132" y1="167.5" x2="168" y2="167.5" stroke="#D9FFE0" stroke-width="1.5"/>
    <polygon points="172,175 186,175 180,188 168,182" fill="#8B949E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
  `,
  koDraw: () => `
    ${groundShadow(110, 234, 68, 9)}
    <!-- metallic torso slumped backward -->
    <path d="M74,235 Q76,178 106,174 Q136,178 136,235 Z" fill="#C4CCD3" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <!-- droopy shoulders -->
    <path d="M58,196 Q68,186 82,190 L78,204 L60,202 Z" fill="#9DA6AE" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M128,192 Q142,188 152,202 L146,210 L130,206 Z" fill="#9DA6AE" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <!-- ribs + dimmed chest gem -->
    <line x1="106" y1="190" x2="106" y2="228" stroke="#5D666E" stroke-width="2.2"/>
    <path d="M84,202 Q106,209 128,202 M84,216 Q106,223 128,216" fill="none" stroke="#5D666E" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="106" cy="194" r="3.8" fill="#525C57" stroke="${INK}" stroke-width="1.8"/>
    <!-- zig-zag neck joint -->
    <path d="M100,178 L112,172 L98,166 L108,160" fill="none" stroke="#5D666E" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- crooked tilted skull -->
    <g transform="translate(104 140) rotate(-18)">
      <path d="M-28,24 Q-26,-26 0,-28 Q26,-26 28,24 Q14,32 -14,32 Z" fill="#D2D9DF" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- dimmed unlit eye sockets + X_X -->
      <circle cx="-12" cy="4" r="8.5" fill="#2A302E" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="12" cy="4" r="8.5" fill="#2A302E" stroke="${INK}" stroke-width="2.2"/>
      ${xEye(-12, 4, 4.6, "#889A91")}
      ${xEye(12, 4, 4.6, "#889A91")}
      <polygon points="0,12 -3,17 3,17" fill="${INK}"/>
      <!-- skewed teeth bar -->
      <g transform="rotate(6 0 24)">
        <rect x="-14" y="19" width="28" height="10" rx="2" fill="#E6EAEF" stroke="${INK}" stroke-width="2.2"/>
        <path d="M-7,19 V29 M0,19 V29 M7,19 V29" stroke="${INK}" stroke-width="1.8"/>
      </g>
    </g>
    <!-- electric spark zaps popping off crooked skull -->
    <polygon points="62,126 70,118 68,128 76,124 66,136 68,129" fill="#FFE066" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <polygon points="140,124 149,112 146,124 156,120 144,136 146,127" fill="#FFE066" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M122,166 L130,172 L124,176 L134,182" fill="none" stroke="#FFE066" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- dizzy orbit -->
    ${dizzyOrbit(101, 86, 40, 9)}
    <!-- unlit dropped gauss gun -->
    <g transform="translate(152 214) rotate(14)">
      <rect x="0" y="-6" width="68" height="13" rx="2" fill="#464E54" stroke="${INK}" stroke-width="3"/>
      <rect x="12" y="-3" width="42" height="7" rx="1" fill="#646C70" stroke="${INK}" stroke-width="1.2"/>
      <polygon points="56,7 68,7 62,19 52,13" fill="#7D868E" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    </g>
    <!-- little puff of dead smoke -->
    <path d="M214,206 Q224,194 214,182" fill="none" stroke="#8C8375" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="3 3"/>
  `,
};

const nightbringer = {
  idleBubble: "BOO",
  koBubble: "UN-BOO",
  idleDraw: () => `
    ${groundShadow(108, 234, 52, 7)}
    <!-- spooky floating wisps on left -->
    <circle cx="38" cy="118" r="6" fill="#C9F7D3" stroke="#58C472" stroke-width="1.8" opacity="0.8"/>
    <circle cx="28" cy="142" r="4" fill="#C9F7D3" stroke="#58C472" stroke-width="1.6" opacity="0.7"/>
    <!-- glowing emerald scythe aura -->
    <path d="M174,86 Q224,80 226,130 Q198,108 174,114 Z" fill="#90F1A6" opacity="0.35"/>
    <!-- emerald scythe -->
    <line x1="174" y1="216" x2="174" y2="86" stroke="${INK}" stroke-width="4.8" stroke-linecap="round"/>
    <path d="M174,88 Q218,82 222,126 Q198,106 174,110 Z" fill="#7FF09E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M180,93 Q210,91 215,115" fill="none" stroke="#E0FFE7" stroke-width="2.2" stroke-linecap="round"/>
    <!-- wavy floating Halloween bedsheet Flork -->
    <path d="M48,220 Q50,96 108,92 Q166,96 168,220 Q152,204 138,224 Q124,202 108,224 Q92,202 78,224 Q64,204 48,220 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <!-- soft cloth fold shading -->
    <path d="M62,210 Q66,144 74,118 M152,210 Q148,144 140,120" fill="none" stroke="#DCE2E8" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M90,204 Q92,188 94,180 M126,204 Q124,188 122,180" fill="none" stroke="#D2DAE2" stroke-width="2.4" stroke-linecap="round"/>
    <!-- cut-out oval eyes + O mouth -->
    <ellipse cx="94" cy="136" rx="9" ry="12" fill="${INK}"/>
    <ellipse cx="122" cy="136" rx="9" ry="12" fill="${INK}"/>
    <ellipse cx="108" cy="166" rx="7.5" ry="11" fill="${INK}"/>
    <!-- ghostly stick hand holding scythe + tiny waving left sleeve -->
    <path d="M52,162 Q38,154 32,146" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M154,162 Q168,156 174,148" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(110, 234, 86, 10)}
    <!-- dropped emerald scythe lying flat beside laundry pile -->
    <line x1="130" y1="220" x2="216" y2="202" stroke="${INK}" stroke-width="4.8" stroke-linecap="round"/>
    <path d="M214,202 Q232,168 192,158 Q208,180 198,206 Z" fill="#88C99A" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- crumpled pile of laundry bedsheet slumped on ground -->
    <path d="M36,228 Q30,208 56,198 Q50,164 96,154 Q138,148 158,176 Q186,184 182,216 Q168,234 142,226 Q116,238 88,226 Q58,238 36,228 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <!-- rumpled fabric folds -->
    <path d="M56,198 Q84,186 112,202 M138,184 Q158,196 168,214 M72,216 Q98,210 124,220" fill="none" stroke="#CFD7DF" stroke-width="3" stroke-linecap="round"/>
    <path d="M56,198 Q74,200 84,210" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <!-- tilted X_X cut-out eye holes -->
    ${xEye(89, 184, 6.2, INK)}
    ${xEye(119, 188, 6.2, INK)}
    <!-- deflated flattened oval mouth hole -->
    <ellipse cx="103" cy="208" rx="9" ry="4.5" fill="${INK}" transform="rotate(8 103 208)"/>
    <!-- band-aid patched onto bedsheet -->
    ${bandaid(136, 166, 24)}
    <!-- dizzy stars -->
    ${dizzyOrbit(108, 126, 42, 9.5)}
  `,
};

const fire_warrior = {
  idleBubble: "NO MELEE",
  koBubble: "THEY CHARGED",
  idleDraw: () => `
    ${groundShadow(106, 234, 62, 8)}
    <!-- floating bubbles on left side -->
    <circle cx="56" cy="108" r="8" fill="#BEE3F8" stroke="#3182CE" stroke-width="2"/>
    <circle cx="53" cy="105" r="2.2" fill="#FFFFFF"/>
    <circle cx="40" cy="88" r="5" fill="#BEE3F8" stroke="#3182CE" stroke-width="1.8"/>
    <circle cx="32" cy="126" r="4" fill="#BEE3F8" stroke="#3182CE" stroke-width="1.6"/>
    <!-- tiny helmet antenna sticking up left -->
    <line x1="64" y1="112" x2="58" y2="78" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="58" cy="76" r="3.5" fill="#63B3ED" stroke="${INK}" stroke-width="2"/>
    <!-- tan armored fish-sock body -->
    <path d="M58,235 Q62,126 100,122 Q138,126 142,235 Z" fill="#E7D6B5" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <!-- layered shoulder guard with blue stripe -->
    <path d="M48,176 Q58,158 76,164 L76,196 L52,194 Z" fill="#F3E8D0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <line x1="52" y1="178" x2="75" y2="178" stroke="#4299E1" stroke-width="3.5"/>
    <!-- tiny chest circle emblem -->
    <circle cx="100" cy="204" r="6" fill="#2B4C7E" stroke="${INK}" stroke-width="2"/>
    <line x1="100" y1="198" x2="100" y2="204" stroke="#E7D6B5" stroke-width="2"/>
    <!-- flat saucer helmet -->
    <ellipse cx="100" cy="122" rx="46" ry="18" fill="#F3E8D0" stroke="${INK}" stroke-width="3.6"/>
    <path d="M62,128 Q100,140 138,128" fill="none" stroke="#CDBE9F" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="100" cy="107" r="9.5" fill="#63B3ED" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="97" cy="104" r="2.6" fill="#BEE3F8"/>
    <!-- peeking nervous blue face -->
    <rect x="76" y="138" width="48" height="22" rx="9" fill="#63B3ED" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="91" cy="148" r="3" fill="${INK}"/>
    <circle cx="109" cy="148" r="3" fill="${INK}"/>
    <path d="M95,155 Q100,153 105,155" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <!-- comically long pulse rifle -->
    <rect x="86" y="176" width="138" height="14" rx="3" fill="#E7D6B5" stroke="${INK}" stroke-width="3"/>
    <rect x="196" y="173" width="30" height="20" rx="2" fill="#4299E1" stroke="${INK}" stroke-width="2.8"/>
    <line x1="202" y1="179" x2="220" y2="179" stroke="#C6EAFF" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="116" y1="176" x2="116" y2="190" stroke="${INK}" stroke-width="2.2"/>
    <line x1="144" y1="176" x2="144" y2="190" stroke="${INK}" stroke-width="2.2"/>
    <line x1="172" y1="176" x2="172" y2="190" stroke="${INK}" stroke-width="2.2"/>
    <!-- little hands holding rifle -->
    <circle cx="102" cy="184" r="4.5" fill="#63B3ED" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="136" cy="186" r="4.5" fill="#63B3ED" stroke="${INK}" stroke-width="2.2"/>
  `,
  koDraw: () => `
    ${groundShadow(110, 234, 72, 9)}
    <!-- popped bubble arcs on left -->
    <path d="M40,108 L34,102 M48,104 L48,96 M56,110 L62,106 M44,120 L38,126" stroke="#3182CE" stroke-width="2" stroke-linecap="round"/>
    <!-- slumped tan armored body -->
    <g transform="rotate(-6 100 232)">
      <path d="M58,235 Q62,134 100,130 Q138,134 142,235 Z" fill="#E7D6B5" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- skewed shoulder guard -->
      <path d="M44,182 Q54,164 72,170 L72,202 L48,200 Z" fill="#F3E8D0" stroke="${INK}" stroke-width="3" stroke-linejoin="round" transform="rotate(-14 58 186)"/>
      <circle cx="100" cy="206" r="6" fill="#2B4C7E" stroke="${INK}" stroke-width="2"/>
      <!-- peeking blue face with X_X eyes -->
      <rect x="76" y="142" width="48" height="22" rx="9" fill="#63B3ED" stroke="${INK}" stroke-width="2.8"/>
      ${xEye(90, 152, 4.6, INK)}
      ${xEye(110, 152, 4.6, INK)}
      <path d="M93,159 Q100,156 107,159" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <!-- crooked saucer helmet + bent antenna -->
      <g transform="translate(98 122) rotate(-20)">
        <line x1="-34" y1="-4" x2="-48" y2="-28" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
        <circle cx="-49" cy="-30" r="3" fill="#63B3ED" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="0" cy="0" rx="46" ry="17" fill="#F3E8D0" stroke="${INK}" stroke-width="3.6"/>
        <circle cx="0" cy="-14" r="9" fill="#63B3ED" stroke="${INK}" stroke-width="2.6"/>
      </g>
    </g>
    ${sweatDrop(142, 136, 0.9)}
    <!-- dizzy orbit -->
    ${dizzyOrbit(104, 88, 36, 8.5)}
    <!-- snapped-in-half comically long pulse rifle -->
    <!-- back half drooping from hands -->
    <g transform="translate(76 184) rotate(22)">
      <path d="M0,0 H56 L51,5 L58,10 L50,14 H0 Z" fill="#E7D6B5" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <line x1="28" y1="0" x2="28" y2="14" stroke="${INK}" stroke-width="2"/>
    </g>
    <circle cx="96" cy="194" r="4.5" fill="#63B3ED" stroke="${INK}" stroke-width="2.2"/>
    <!-- snap spark burst between broken halves -->
    <path d="M137,196 L141,182 M145,199 L154,189 M134,207 L141,217" stroke="#FFE066" stroke-width="2.8" stroke-linecap="round"/>
    <!-- front barrel half tilted on ground -->
    <g transform="translate(148 206) rotate(11)">
      <path d="M6,0 H76 V14 H4 L10,9 L2,4 Z" fill="#E7D6B5" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="48" y="-3" width="28" height="20" rx="2" fill="#4299E1" stroke="${INK}" stroke-width="2.6"/>
      <line x1="28" y1="0" x2="28" y2="14" stroke="${INK}" stroke-width="2"/>
    </g>
  `,
};

export const XENOS_DOODLES = {
  gretchin,
  ork_boy,
  stompa,
  termagant,
  necron_warrior,
  nightbringer,
  fire_warrior,
};
