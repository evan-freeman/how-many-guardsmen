// Bespoke hand-coded SVG Imperial propaganda / woodcut comic-ink portraits.
// Zero AI art, zero external images, zero copyright issues — pure inline vector silhouettes.

const INK = "#171614";
const PARCH = "#F2EAD7";
const PARCH_DK = "#D8C9A9";
const CRIMSON = "#C8322B";
const CRIMSON_DK = "#7D1A15";
const BRASS = "#D4A843";
const BRASS_DK = "#8C6924";
const AUSPEX = "#58C472";
const AUSPEX_DK = "#2E733F";
const STEEL = "#5E646E";
const STEEL_DK = "#32363D";
const STEEL_LT = "#8B939F";
const OLIVE = "#646B50";
const OLIVE_DK = "#3E4332";
const ORK_GREEN = "#5E8C47";
const ORK_DK = "#375529";
const BONE = "#E4D8BE";
const BONE_DK = "#AFA080";
const BLUE = "#3B6294";
const BLUE_DK = "#233C5E";

function sunburst(cx, cy, color, rays = 14, r = 185, opacity = 0.22) {
  let d = "";
  const step = (Math.PI * 2) / rays;
  for (let i = 0; i < rays; i++) {
    const a1 = i * step;
    const a2 = a1 + step * 0.48;
    d += `M${cx},${cy} L${(cx + Math.cos(a1) * r).toFixed(1)},${(cy + Math.sin(a1) * r).toFixed(1)} L${(cx + Math.cos(a2) * r).toFixed(1)},${(cy + Math.sin(a2) * r).toFixed(1)} Z `;
  }
  return `<path d="${d}" fill="${color}" opacity="${opacity}"/>`;
}

function smokeClouds(fill = PARCH_DK, opacity = 0.7) {
  return `
    <g fill="${fill}" opacity="${opacity}">
      <circle cx="28" cy="205" r="34"/><circle cx="72" cy="218" r="28"/>
      <circle cx="195" cy="210" r="38"/><circle cx="222" cy="175" r="26"/>
      <circle cx="22" cy="162" r="22"/>
    </g>`;
}

function wrapSVG(uid, bg, rayEl, art, flip = false) {
  return `<svg class="portrait-svg" viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
    <defs>
      <pattern id="ht-${uid}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
        <circle cx="2.5" cy="2.5" r="1.35" fill="${INK}" opacity="0.11"/>
      </pattern>
      <pattern id="ht-red-${uid}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-22)">
        <circle cx="2" cy="2" r="1.25" fill="${CRIMSON_DK}" opacity="0.18"/>
      </pattern>
      <clipPath id="cp-${uid}">
        <rect x="0" y="0" width="240" height="240"/>
      </clipPath>
    </defs>
    <g clip-path="url(#cp-${uid})">
      <rect width="240" height="240" fill="${bg}"/>
      ${rayEl}
      <rect width="240" height="240" fill="url(#ht-${uid})"/>
      <g ${flip ? 'transform="translate(240 0) scale(-1 1)"' : ""}>
        ${art}
      </g>
      <rect x="3" y="3" width="234" height="234" fill="none" stroke="${INK}" stroke-width="5"/>
    </g>
  </svg>`;
}

const ART = {
  // ======================= ATTACKERS (9) =======================
  cadian: () => ({
    bg: PARCH,
    rays: sunburst(120, 128, BRASS, 12, 185, 0.28) + smokeClouds(PARCH_DK, 0.8),
    art: `
      <!-- Flak shoulders & torso -->
      <path d="M28,242 L44,166 Q68,148 120,148 Q166,148 188,166 L204,242 Z" fill="${OLIVE_DK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M56,158 L174,158 L166,240 L64,240 Z" fill="${OLIVE}" stroke="${INK}" stroke-width="3.5"/>
      <!-- Flak shoulder pads -->
      <path d="M36,174 Q58,142 90,154 L84,186 L40,192 Z" fill="${OLIVE}" stroke="${INK}" stroke-width="3.5"/>
      <path d="M150,154 Q182,142 198,174 L194,192 L152,186 Z" fill="${OLIVE}" stroke="${INK}" stroke-width="3.5"/>
      <!-- Webbing straps & brass buckle -->
      <path d="M84,156 L84,240 M144,156 L144,240 M60,206 L168,206" stroke="${BONE_DK}" stroke-width="6"/>
      <rect x="108" y="198" width="22" height="16" fill="${BRASS}" stroke="${INK}" stroke-width="3"/>
      <!-- Aquila chest badge -->
      <polygon points="100,174 118,170 136,174 118,184" fill="${BRASS}" stroke="${INK}" stroke-width="2"/>
      <!-- Face & determined brow -->
      <path d="M88,92 L152,92 L148,140 Q120,158 92,140 Z" fill="${BONE}" stroke="${INK}" stroke-width="3.5"/>
      <path d="M100,112 L116,115 M128,115 L146,110" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <rect x="104" y="118" width="9" height="6" fill="${INK}"/><rect x="131" y="118" width="9" height="6" fill="${INK}"/>
      <path d="M108,136 L136,133" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Chinstrap -->
      <path d="M90,118 L98,146 L142,146 L150,118" fill="none" stroke="${OLIVE_DK}" stroke-width="5"/>
      <!-- Iconic rounded Cadian Flak Helmet -->
      <path d="M62,102 Q66,38 122,40 Q176,42 178,100 L166,108 L74,108 Z" fill="${OLIVE}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M64,100 L178,98 L170,112 L72,112 Z" fill="${OLIVE_DK}" stroke="${INK}" stroke-width="3.5"/>
      <!-- Helmet shade highlight -->
      <path d="M82,58 Q112,46 144,54" fill="none" stroke="${STEEL_LT}" stroke-width="4" opacity="0.45" stroke-linecap="round"/>
      <!-- Helmet crest -->
      <polygon points="116,74 128,69 140,74 128,82" fill="${BRASS}" stroke="${INK}" stroke-width="2"/>
      <!-- Lasgun diagonally across chest with fixed bayonet -->
      <g transform="rotate(-14 148 168)">
        <rect x="52" y="158" width="144" height="22" rx="2" fill="${STEEL}" stroke="${INK}" stroke-width="3.5"/>
        <rect x="92" y="162" width="60" height="8" fill="${STEEL_DK}"/>
        <rect x="116" y="180" width="16" height="24" fill="${STEEL_DK}" stroke="${INK}" stroke-width="3"/>
        <rect x="194" y="161" width="18" height="10" fill="${BRASS}" stroke="${INK}" stroke-width="2.5"/>
        <!-- Bayonet blade -->
        <polygon points="204,174 248,174 236,184 204,184" fill="${STEEL_LT}" stroke="${INK}" stroke-width="2.8"/>
      </g>
    `,
  }),

  krieg: () => ({
    bg: PARCH,
    rays: sunburst(120, 118, CRIMSON, 14, 190, 0.2) + smokeClouds("#C9BDA3", 0.9),
    art: `
      <!-- Raised Entrenching Shovel behind right shoulder -->
      <g transform="rotate(-24 58 92)">
        <rect x="48" y="64" width="12" height="128" fill="${BRASS_DK}" stroke="${INK}" stroke-width="3.5"/>
        <path d="M28,20 L80,20 L76,66 Q54,84 32,66 Z" fill="${STEEL_LT}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M36,28 L72,28 L69,58 Q54,70 39,58 Z" fill="${STEEL}" stroke="${INK}" stroke-width="2"/>
        <line x1="54" y1="24" x2="54" y2="66" stroke="${INK}" stroke-width="2.5"/>
      </g>
      <!-- Trench greatcoat -->
      <path d="M34,242 L52,162 Q82,142 124,142 Q168,142 192,166 L208,242 Z" fill="${STEEL_DK}" stroke="${INK}" stroke-width="4"/>
      <path d="M72,150 L124,240 L170,150" fill="${STEEL}" stroke="${INK}" stroke-width="3.5"/>
      <!-- Heavy shoulder plates -->
      <path d="M40,168 Q62,140 94,154 L88,186 L46,192 Z" fill="${STEEL}" stroke="${INK}" stroke-width="3.5"/>
      <path d="M150,152 Q180,140 202,172 L196,194 L154,186 Z" fill="${STEEL}" stroke="${INK}" stroke-width="3.5"/>
      <!-- Gas mask respirator hose -->
      <path d="M126,156 Q134,190 112,214" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
      <path d="M126,156 Q134,190 112,214" fill="none" stroke="${STEEL_LT}" stroke-width="8" stroke-dasharray="5 5" stroke-linecap="round"/>
      <rect x="92" y="200" width="42" height="28" rx="4" fill="${BRASS_DK}" stroke="${INK}" stroke-width="3.5"/>
      <!-- Gas mask leather face -->
      <path d="M84,96 Q124,84 162,98 L156,144 L124,162 L90,144 Z" fill="${BONE_DK}" stroke="${INK}" stroke-width="3.5"/>
      <!-- Big goggle lenses -->
      <circle cx="108" cy="116" r="14" fill="${BRASS}" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="108" cy="116" r="9" fill="${INK}"/>
      <path d="M102,111 L109,111" stroke="${PARCH}" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="144" cy="116" r="14" fill="${BRASS}" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="144" cy="116" r="9" fill="${INK}"/>
      <path d="M138,111 L145,111" stroke="${PARCH}" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Mask snout -->
      <polygon points="116,134 136,134 140,162 112,162" fill="${STEEL_LT}" stroke="${INK}" stroke-width="3.5"/>
      <!-- Stahlhelm / Adrian ridged trench helmet -->
      <path d="M62,98 Q66,34 124,36 Q180,38 182,98 L194,106 L52,106 Z" fill="${STEEL}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <!-- Top ridge -->
      <path d="M116,32 L132,32 L134,82 L114,82 Z" fill="${STEEL_LT}" stroke="${INK}" stroke-width="3"/>
      <!-- Brass crest on helm -->
      <polygon points="112,78 126,71 140,78 126,87" fill="${BRASS}" stroke="${INK}" stroke-width="2.2"/>
      <!-- Diagonal rifle barrel -->
      <path d="M150,240 L216,120 L226,126 L168,240 Z" fill="${STEEL_DK}" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="222" cy="123" r="4" fill="${BRASS}" stroke="${INK}" stroke-width="2"/>
    `,
  }),

  gretchin: () => ({
    bg: PARCH,
    rays: sunburst(120, 122, AUSPEX, 12, 185, 0.25) + smokeClouds("#CFC3A8", 0.75),
    art: `
      <!-- Big pointy grot ears -->
      <polygon points="74,104 8,70 62,132" fill="${ORK_GREEN}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="62,110 24,84 58,124" fill="${ORK_DK}"/>
      <polygon points="164,102 232,66 176,130" fill="${ORK_GREEN}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="172,108 214,82 178,124" fill="${ORK_DK}"/>
      <!-- Scrawny shoulders & tattered vest -->
      <path d="M56,242 L68,176 Q118,162 172,176 L186,242 Z" fill="${BRASS_DK}" stroke="${INK}" stroke-width="4"/>
      <path d="M84,174 L120,224 L156,174" fill="${ORK_DK}" stroke="${INK}" stroke-width="3"/>
      <!-- Goblin head -->
      <ellipse cx="120" cy="118" rx="54" ry="58" fill="${ORK_GREEN}" stroke="${INK}" stroke-width="4"/>
      <!-- Big crooked nose -->
      <polygon points="118,116 146,136 112,144" fill="${ORK_DK}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <!-- Wicked toothy grin -->
      <path d="M84,146 Q122,182 158,144 Q122,158 84,146 Z" fill="${CRIMSON_DK}" stroke="${INK}" stroke-width="3.5"/>
      <polygon points="94,148 101,162 106,150" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
      <polygon points="114,152 121,167 126,152" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
      <polygon points="134,150 140,164 146,148" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
      <!-- Bandana / scrap goggles -->
      <rect x="64" y="80" width="112" height="16" fill="${CRIMSON}" stroke="${INK}" stroke-width="3"/>
      <circle cx="96" cy="96" r="20" fill="${STEEL}" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="96" cy="96" r="13" fill="${BRASS}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M89,89 L101,103 M96,84 L94,95" stroke="${INK}" stroke-width="2"/>
      <circle cx="144" cy="94" r="16" fill="${STEEL}" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="144" cy="94" r="10" fill="${CRIMSON}" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="147" cy="92" r="3" fill="${PARCH}"/>
      <!-- Oversized rusty Grot Blasta -->
      <g transform="rotate(-12 178 190)">
        <rect x="128" y="172" width="102" height="32" rx="3" fill="${STEEL}" stroke="${INK}" stroke-width="4"/>
        <rect x="144" y="160" width="26" height="12" fill="${BRASS}" stroke="${INK}" stroke-width="3"/>
        <ellipse cx="228" cy="188" rx="9" ry="18" fill="${STEEL_DK}" stroke="${INK}" stroke-width="3.5"/>
        <circle cx="228" cy="188" r="5" fill="${INK}"/>
      </g>
    `,
  }),

  termagant: () => ({
    bg: PARCH,
    rays: sunburst(120, 120, "#9E3B7D", 14, 190, 0.22) + smokeClouds("#D5C7B4", 0.7),
    art: `
      <!-- Spined tail / back ridge -->
      <path d="M18,240 Q28,154 78,120 L92,148 Q62,174 52,240 Z" fill="${BONE_DK}" stroke="${INK}" stroke-width="4"/>
      <!-- Chitin carapace crest sweeping back -->
      <path d="M150,86 Q106,18 16,56 Q44,78 30,96 Q68,94 64,116 Q108,108 130,130 Z" fill="#6E2854" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M138,72 Q94,38 36,62" fill="none" stroke="#B85C9E" stroke-width="6" stroke-linecap="round"/>
      <path d="M132,90 Q98,68 50,86" fill="none" stroke="#B85C9E" stroke-width="5" stroke-linecap="round"/>
      <!-- Segmented neck & body -->
      <path d="M62,242 Q80,174 114,148 L160,152 Q188,184 188,242 Z" fill="${BONE}" stroke="${INK}" stroke-width="4"/>
      <path d="M78,196 Q116,186 154,196 M86,216 Q116,206 152,216" fill="none" stroke="${BONE_DK}" stroke-width="4"/>
      <!-- Alien skull & jaw -->
      <path d="M98,92 Q146,72 198,102 L196,120 L144,132 L106,122 Z" fill="${BONE}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M114,126 L186,136 L176,158 L112,146 Z" fill="${BONE_DK}" stroke="${INK}" stroke-width="3.5"/>
      <!-- Rows of razor fangs -->
      <polygon points="130,124 136,138 142,126 148,140 154,128 160,141 168,128 176,140 184,126 192,136 194,120 128,120" fill="${PARCH}" stroke="${INK}" stroke-width="2"/>
      <!-- Glowing yellow xenos eye -->
      <polygon points="146,100 166,104 156,112" fill="${BRASS}" stroke="${INK}" stroke-width="2.5"/>
      <!-- Breathing vents -->
      <path d="M108,108 L118,118 M118,104 L128,114" stroke="${CRIMSON}" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Organic Fleshborer gun -->
      <path d="M112,188 Q168,154 224,182 Q218,214 164,214 L112,212 Z" fill="#6E2854" stroke="${INK}" stroke-width="4"/>
      <circle cx="212" cy="192" r="10" fill="${CRIMSON_DK}" stroke="${INK}" stroke-width="3"/>
      <circle cx="212" cy="192" r="4" fill="${BRASS}"/>
      <path d="M138,180 Q158,194 142,212" fill="none" stroke="${BONE_DK}" stroke-width="4"/>
    `,
  }),

  ork_boy: () => ({
    bg: PARCH,
    rays: sunburst(120, 125, ORK_GREEN, 12, 185, 0.25) + smokeClouds("#CFC3A8", 0.75),
    art: `
      <!-- Raised crude Choppa blade -->
      <g transform="rotate(14 48 92)">
        <rect x="44" y="102" width="14" height="90" fill="${BRASS_DK}" stroke="${INK}" stroke-width="3.5"/>
        <path d="M22,20 L68,26 L78,108 L26,108 Z" fill="${STEEL_LT}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <polygon points="22,20 34,42 24,60 32,78 26,108 16,64" fill="${STEEL_DK}" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="52" cy="86" r="4" fill="${INK}"/><circle cx="52" cy="52" r="4" fill="${INK}"/>
      </g>
      <!-- Massive hunched Ork shoulders -->
      <path d="M26,242 L40,148 Q78,118 128,124 Q182,124 210,162 L218,242 Z" fill="${ORK_GREEN}" stroke="${INK}" stroke-width="4"/>
      <!-- Metal shoulder pad with jagged spikes -->
      <path d="M148,136 L206,144 L218,196 L154,190 Z" fill="${STEEL}" stroke="${INK}" stroke-width="4"/>
      <polygon points="164,138 176,106 186,140" fill="${STEEL_LT}" stroke="${INK}" stroke-width="3"/>
      <polygon points="188,142 206,112 206,148" fill="${STEEL_LT}" stroke="${INK}" stroke-width="3"/>
      <!-- Checkered harness strap -->
      <rect x="52" y="176" width="112" height="22" fill="${CRIMSON}" stroke="${INK}" stroke-width="3.5"/>
      <rect x="64" y="178" width="16" height="18" fill="${INK}"/><rect x="96" y="178" width="16" height="18" fill="${INK}"/><rect x="128" y="178" width="16" height="18" fill="${INK}"/>
      <!-- Ork brutal skull head -->
      <path d="M84,74 Q126,48 166,76 L168,142 L126,162 L82,140 Z" fill="${ORK_GREEN}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <!-- Heavy brow & tiny angry red eyes -->
      <path d="M88,92 L124,104 L162,90" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="110" cy="108" r="5" fill="${CRIMSON}" stroke="${INK}" stroke-width="2"/>
      <circle cx="144" cy="106" r="5" fill="${CRIMSON}" stroke="${INK}" stroke-width="2"/>
      <!-- Iron Jaw plate -->
      <polygon points="80,130 172,130 164,168 90,168" fill="${STEEL}" stroke="${INK}" stroke-width="4"/>
      <line x1="100" y1="130" x2="100" y2="168" stroke="${INK}" stroke-width="3"/>
      <line x1="126" y1="130" x2="126" y2="168" stroke="${INK}" stroke-width="3"/>
      <line x1="152" y1="130" x2="152" y2="168" stroke="${INK}" stroke-width="3"/>
      <!-- Huge tusks bursting up -->
      <polygon points="94,142 106,104 114,142" fill="${BONE}" stroke="${INK}" stroke-width="3"/>
      <polygon points="138,142 150,104 158,142" fill="${BONE}" stroke="${INK}" stroke-width="3"/>
    `,
  }),

  intercessor: () => ({
    bg: PARCH,
    rays: sunburst(120, 118, BLUE, 12, 185, 0.25) + smokeClouds(PARCH_DK, 0.65),
    art: `
      <!-- Backpack vents -->
      <rect x="64" y="54" width="32" height="58" rx="6" fill="${BLUE_DK}" stroke="${INK}" stroke-width="4"/>
      <rect x="148" y="54" width="32" height="58" rx="6" fill="${BLUE_DK}" stroke="${INK}" stroke-width="4"/>
      <circle cx="78" cy="70" r="8" fill="${STEEL}" stroke="${INK}" stroke-width="3"/>
      <circle cx="164" cy="70" r="8" fill="${STEEL}" stroke="${INK}" stroke-width="3"/>
      <!-- Massive Space Marine torso & pauldrons -->
      <path d="M18,242 L24,158 Q48,124 88,132 L152,132 Q196,124 218,158 L224,242 Z" fill="${BLUE}" stroke="${INK}" stroke-width="4"/>
      <!-- Left & Right oversized Pauldrons with brass trim -->
      <path d="M14,200 Q12,126 78,126 Q98,126 98,188 Z" fill="${BLUE}" stroke="${INK}" stroke-width="4.5"/>
      <path d="M14,200 Q12,126 78,126 Q98,126 98,188" fill="none" stroke="${BRASS}" stroke-width="9"/>
      <path d="M226,200 Q228,126 162,126 Q142,126 142,188 Z" fill="${BLUE}" stroke="${INK}" stroke-width="4.5"/>
      <path d="M226,200 Q228,126 162,126 Q142,126 142,188" fill="none" stroke="${BRASS}" stroke-width="9"/>
      <!-- Chest gorget & brass Aquila -->
      <path d="M84,132 L156,132 L148,162 L92,162 Z" fill="${BLUE_DK}" stroke="${INK}" stroke-width="3.5"/>
      <polygon points="86,176 120,168 154,176 120,192" fill="${BRASS}" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="120" cy="178" r="7" fill="${BRASS}" stroke="${INK}" stroke-width="2.5"/>
      <!-- Mark X Helm -->
      <path d="M86,104 Q88,52 122,50 Q158,52 160,104 L152,146 L122,158 L92,146 Z" fill="${BLUE}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <!-- Helmet crest & angry visor lenses -->
      <rect x="114" y="48" width="16" height="32" rx="4" fill="${BLUE_DK}" stroke="${INK}" stroke-width="3"/>
      <polygon points="94,98 118,106 112,114 96,108" fill="${CRIMSON}" stroke="${INK}" stroke-width="2.5"/>
      <polygon points="150,98 126,106 132,114 148,108" fill="${CRIMSON}" stroke="${INK}" stroke-width="2.5"/>
      <!-- Vox grill faceplate -->
      <polygon points="104,122 140,122 146,144 122,154 98,144" fill="${BLUE_DK}" stroke="${INK}" stroke-width="3.5"/>
      <path d="M110,129 L134,129 M108,136 L136,136 M112,143 L132,143" stroke="${STEEL_LT}" stroke-width="2.5"/>
      <!-- Bolt Rifle foreground -->
      <rect x="130" y="186" width="96" height="30" rx="3" fill="${STEEL_DK}" stroke="${INK}" stroke-width="4"/>
      <rect x="148" y="192" width="44" height="10" fill="${STEEL}"/>
      <rect x="218" y="194" width="16" height="12" fill="${STEEL_LT}" stroke="${INK}" stroke-width="2.5"/>
    `,
  }),

  fire_warrior: () => ({
    bg: PARCH,
    rays: sunburst(120, 120, "#60A5FA", 12, 185, 0.24) + smokeClouds(PARCH_DK, 0.65),
    art: `
      <!-- Tall shoulder antenna -->
      <rect x="76" y="18" width="7" height="72" fill="${STEEL_LT}" stroke="${INK}" stroke-width="3"/>
      <rect x="72" y="16" width="15" height="10" fill="${CRIMSON}" stroke="${INK}" stroke-width="2.5"/>
      <!-- Layered ochre & crimson armor -->
      <path d="M36,242 L50,164 L120,148 L190,164 L204,242 Z" fill="#C49A52" stroke="${INK}" stroke-width="4"/>
      <!-- Iconic huge angled square shoulder shield -->
      <polygon points="18,142 84,132 90,224 24,232" fill="#C49A52" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <polygon points="34,158 72,152 75,186 38,192" fill="${CRIMSON}" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="54" cy="172" r="10" fill="${BONE}" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="54" cy="172" r="4" fill="${CRIMSON}"/>
      <!-- Angular Fire Warrior chestplate -->
      <polygon points="94,164 156,164 148,220 100,220" fill="${STEEL_DK}" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="126" cy="188" r="12" fill="${BONE}" stroke="${INK}" stroke-width="3"/>
      <line x1="126" y1="176" x2="126" y2="188" stroke="${INK}" stroke-width="3"/>
      <!-- Sleek domed T'au helmet -->
      <path d="M84,116 Q84,54 128,54 Q174,54 176,116 L160,152 L100,152 Z" fill="#D4AA5E" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <!-- Helmet seam lines & sensor lenses -->
      <path d="M128,54 L128,152" stroke="${INK}" stroke-width="3"/>
      <path d="M84,116 L176,116" stroke="${INK}" stroke-width="3"/>
      <circle cx="144" cy="96" r="10" fill="${STEEL_DK}" stroke="${INK}" stroke-width="3"/>
      <circle cx="144" cy="96" r="5" fill="#60A5FA"/>
      <circle cx="160" cy="108" r="5" fill="${CRIMSON}" stroke="${INK}" stroke-width="2"/>
      <!-- Long sleek Pulse Rifle -->
      <rect x="108" y="184" width="128" height="22" rx="3" fill="${STEEL}" stroke="${INK}" stroke-width="3.5"/>
      <rect x="128" y="189" width="76" height="6" fill="#60A5FA"/>
      <rect x="220" y="180" width="16" height="30" fill="${STEEL_DK}" stroke="${INK}" stroke-width="3"/>
    `,
  }),

  necron_warrior: () => ({
    bg: "#1F2421",
    rays: sunburst(120, 118, AUSPEX, 14, 190, 0.28) + smokeClouds("#2E3831", 0.75),
    art: `
      <!-- Ribcage shoulders -->
      <path d="M36,242 L56,158 L120,140 L184,158 L204,242 Z" fill="${STEEL_DK}" stroke="${INK}" stroke-width="4"/>
      <path d="M46,162 L92,148 L88,188 L42,196 Z" fill="${STEEL}" stroke="${INK}" stroke-width="3.5"/>
      <path d="M194,162 L148,148 L152,188 L198,196 Z" fill="${STEEL}" stroke="${INK}" stroke-width="3.5"/>
      <!-- Exposed glowing rib slits -->
      <polygon points="94,168 146,168 140,224 100,224" fill="${STEEL_LT}" stroke="${INK}" stroke-width="3.5"/>
      <path d="M104,180 L136,180 M106,192 L134,192 M108,204 L132,204" stroke="${AUSPEX}" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Skeletal neck cables -->
      <rect x="108" y="130" width="24" height="24" fill="${STEEL_DK}" stroke="${INK}" stroke-width="3"/>
      <!-- Iconic Necron death-mask skull -->
      <path d="M84,66 Q120,42 156,66 L158,108 L142,134 L136,152 L104,152 L98,134 L82,108 Z" fill="${STEEL_LT}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <!-- Brow crest line -->
      <path d="M120,52 L120,90" stroke="${INK}" stroke-width="3.5"/>
      <!-- Glowing auspex-green eye sockets -->
      <polygon points="92,92 114,98 112,110 92,106" fill="${INK}"/>
      <polygon points="96,96 111,100 110,107 96,104" fill="${AUSPEX}"/>
      <polygon points="148,92 126,98 128,110 148,106" fill="${INK}"/>
      <polygon points="144,96 129,100 130,107 144,104" fill="${AUSPEX}"/>
      <!-- Nasal slit & skeletal teeth -->
      <polygon points="120,108 114,122 126,122" fill="${INK}"/>
      <path d="M108,136 L108,150 M116,136 L116,150 M124,136 L124,150 M132,136 L132,150" stroke="${INK}" stroke-width="3"/>
      <!-- Gauss Flayer rod glowing green -->
      <g transform="rotate(-12 162 192)">
        <rect x="86" y="180" width="144" height="24" fill="${STEEL_DK}" stroke="${INK}" stroke-width="3.5"/>
        <rect x="136" y="186" width="66" height="10" rx="3" fill="${AUSPEX}" stroke="${INK}" stroke-width="2"/>
        <polygon points="222,204 246,204 232,226 218,204" fill="${STEEL_LT}" stroke="${INK}" stroke-width="3"/>
      </g>
    `,
  }),

  custodian: () => ({
    bg: PARCH,
    rays: sunburst(120, 118, BRASS, 16, 195, 0.35) + smokeClouds("#DDD0B4", 0.6),
    art: `
      <!-- Massive billowing crimson plume -->
      <path d="M116,42 Q64,-2 38,52 Q58,56 54,78 Q88,68 118,86 Z" fill="${CRIMSON}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <!-- Ornate Guardian Spear behind shoulder -->
      <line x1="186" y1="238" x2="218" y2="12" stroke="${BRASS_DK}" stroke-width="10"/>
      <polygon points="218,8 232,52 212,68 202,48" fill="${BRASS}" stroke="${INK}" stroke-width="3.5"/>
      <polygon points="218,16 226,48 214,60 208,46" fill="#60A5FA"/>
      <!-- Broad golden auramite armor -->
      <path d="M16,242 L28,150 Q78,124 124,128 Q172,124 212,150 L224,242 Z" fill="${BRASS}" stroke="${INK}" stroke-width="4.5"/>
      <path d="M20,192 Q24,128 84,132 L80,196 Z" fill="${BRASS_DK}" stroke="${INK}" stroke-width="4"/>
      <path d="M220,192 Q216,128 156,132 L160,196 Z" fill="${BRASS_DK}" stroke="${INK}" stroke-width="4"/>
      <!-- Crimson tabard & gem -->
      <polygon points="94,164 146,164 138,240 102,240" fill="${CRIMSON}" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="120" cy="182" r="10" fill="${CRIMSON_DK}" stroke="${BRASS}" stroke-width="3"/>
      <!-- Iconic tall pointed Custodian Helm -->
      <path d="M90,118 L100,44 L120,18 L140,44 L150,118 L144,154 L120,166 L96,154 Z" fill="${BRASS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M120,18 L120,164" stroke="${BRASS_DK}" stroke-width="4"/>
      <!-- Fierce narrow visor & filigree -->
      <polygon points="96,108 118,116 116,124 98,118" fill="${INK}"/>
      <polygon points="144,108 122,116 124,124 142,118" fill="${INK}"/>
      <line x1="100" y1="113" x2="115" y2="118" stroke="#60A5FA" stroke-width="2.5"/>
      <line x1="140" y1="113" x2="125" y2="118" stroke="#60A5FA" stroke-width="2.5"/>
      <polygon points="104,132 136,132 132,152 120,158 108,152" fill="${STEEL_DK}" stroke="${INK}" stroke-width="3"/>
    `,
  }),

  // ======================= TARGETS (11) =======================
  angron: () => ({
    bg: CRIMSON,
    rays: sunburst(120, 118, "#F29C38", 16, 200, 0.38) + smokeClouds(CRIMSON_DK, 0.85),
    art: `
      <!-- Huge bat-like daemonic wings -->
      <path d="M108,128 L12,30 L40,94 L8,116 L54,142 L26,178 L92,168 Z" fill="${CRIMSON_DK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M132,128 L228,30 L200,94 L232,116 L186,142 L214,178 L148,168 Z" fill="${CRIMSON_DK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <!-- Massive muscular Daemon Primarch torso -->
      <path d="M46,242 L58,154 Q120,126 182,154 L194,242 Z" fill="#B3241F" stroke="${INK}" stroke-width="4.5"/>
      <!-- Brass chainmail & Butcher's Nails collar -->
      <path d="M72,148 L120,184 L168,148" fill="none" stroke="${BRASS}" stroke-width="10"/>
      <polygon points="106,184 120,174 134,184 120,204" fill="${BONE}" stroke="${INK}" stroke-width="3"/>
      <!-- Sweeping curved daemon horns -->
      <path d="M90,82 Q52,58 46,16 Q72,38 98,64 Z" fill="${BONE_DK}" stroke="${INK}" stroke-width="4"/>
      <path d="M150,82 Q188,58 194,16 Q168,38 142,64 Z" fill="${BONE_DK}" stroke="${INK}" stroke-width="4"/>
      <!-- Butcher's Nails dreadlock cables -->
      <path d="M88,80 L66,136 M96,86 L76,144 M152,80 L174,136 M144,86 L164,144" stroke="${STEEL_DK}" stroke-width="6" stroke-linecap="round"/>
      <!-- Furious horned face -->
      <path d="M86,80 Q120,56 154,80 L152,138 L120,162 L88,138 Z" fill="#D93B34" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <!-- Blazing yellow eyes -->
      <polygon points="94,96 116,106 108,114 96,108" fill="#FFE066" stroke="${INK}" stroke-width="2"/>
      <polygon points="146,96 124,106 132,114 144,108" fill="#FFE066" stroke="${INK}" stroke-width="2"/>
      <!-- Roaring fanged maw -->
      <path d="M94,126 L146,126 L142,150 L98,150 Z" fill="${INK}"/>
      <polygon points="98,126 105,138 111,126 118,139 124,126 131,138 138,126 144,136" fill="${PARCH}"/>
      <polygon points="100,150 107,139 114,150 120,138 127,150 134,140 140,150" fill="${PARCH}"/>
      <!-- Giant flaming chain-greatsword edge -->
      <polygon points="18,240 42,118 60,126 42,240" fill="${STEEL_LT}" stroke="${INK}" stroke-width="3.5"/>
    `,
  }),

  mortarion: () => ({
    bg: "#2D3628",
    rays: sunburst(120, 118, "#8FA65E", 14, 195, 0.28) + smokeClouds("#1F261C", 0.9),
    art: `
      <!-- Tattered plague moth wings -->
      <path d="M108,126 L10,48 Q16,112 46,142 Q26,162 42,190 L106,168 Z" fill="#5A6347" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M132,126 L230,48 Q224,112 194,142 Q214,162 198,190 L134,168 Z" fill="#5A6347" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="48" cy="96" r="10" fill="#2D3628" opacity="0.6"/>
      <circle cx="192" cy="96" r="10" fill="#2D3628" opacity="0.6"/>
      <!-- Massive Scythe Silence blade arching overhead -->
      <path d="M22,236 L58,64 Q146,8 228,74 Q148,48 76,84 L38,236 Z" fill="${STEEL_LT}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M76,84 Q146,44 218,70" fill="none" stroke="#8FA65E" stroke-width="5"/>
      <!-- Cloaked hunched Primarch frame -->
      <path d="M40,242 L60,136 L120,104 L180,136 L200,242 Z" fill="#464E38" stroke="${INK}" stroke-width="4.5"/>
      <!-- Deep ominous hood -->
      <path d="M68,142 Q76,40 120,38 Q164,40 172,142 L152,164 L88,164 Z" fill="#3B422E" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M88,128 Q94,66 120,66 Q146,66 152,128 L138,154 L102,154 Z" fill="${INK}"/>
      <!-- Glowing sickly eyes in shadow -->
      <ellipse cx="108" cy="108" rx="7" ry="4" fill="#A5D15A"/>
      <ellipse cx="132" cy="108" rx="7" ry="4" fill="#A5D15A"/>
      <!-- Brass plague respirator & censer tubes -->
      <polygon points="100,124 140,124 146,154 120,168 94,154" fill="${BRASS_DK}" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="108" cy="144" r="6" fill="${STEEL_LT}" stroke="${INK}" stroke-width="2"/>
      <circle cx="132" cy="144" r="6" fill="${STEEL_LT}" stroke="${INK}" stroke-width="2"/>
      <!-- Brass triad icon -->
      <circle cx="120" cy="196" r="8" fill="none" stroke="${BRASS}" stroke-width="3.5"/>
      <circle cx="108" cy="212" r="8" fill="none" stroke="${BRASS}" stroke-width="3.5"/>
      <circle cx="132" cy="212" r="8" fill="none" stroke="${BRASS}" stroke-width="3.5"/>
    `,
  }),

  warlord: () => ({
    bg: "#26211E",
    rays: sunburst(120, 128, BRASS, 16, 200, 0.34) + smokeClouds("#181512", 0.85),
    art: `
      <!-- Cathedral spires on massive shoulder carapace -->
      <polygon points="34,76 48,18 62,76" fill="${STEEL}" stroke="${INK}" stroke-width="3.5"/>
      <polygon points="62,78 74,28 86,78" fill="${BRASS_DK}" stroke="${INK}" stroke-width="3.5"/>
      <polygon points="154,78 166,28 178,78" fill="${BRASS_DK}" stroke="${INK}" stroke-width="3.5"/>
      <polygon points="178,76 192,18 206,76" fill="${STEEL}" stroke="${INK}" stroke-width="3.5"/>
      <!-- Colossal shoulder carapace -->
      <path d="M10,206 L18,92 L92,68 L148,68 L222,92 L230,206 Z" fill="${BLUE_DK}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <!-- Brass trim stripes -->
      <path d="M18,92 L92,68 L148,68 L222,92" fill="none" stroke="${BRASS}" stroke-width="10"/>
      <!-- Huge Volcano Cannon & Gatling arm silhouettes -->
      <rect x="4" y="138" width="46" height="96" fill="${STEEL_DK}" stroke="${INK}" stroke-width="4"/>
      <circle cx="27" cy="202" r="14" fill="${CRIMSON}" stroke="${BRASS}" stroke-width="4"/>
      <rect x="190" y="138" width="46" height="96" fill="${STEEL_DK}" stroke="${INK}" stroke-width="4"/>
      <circle cx="213" cy="202" r="14" fill="${BRASS}" stroke="${INK}" stroke-width="4"/>
      <!-- Central armored reactor chest -->
      <path d="M62,130 L178,130 L166,242 L74,242 Z" fill="${BLUE}" stroke="${INK}" stroke-width="4.5"/>
      <polygon points="88,184 120,174 152,184 120,198" fill="${BRASS}" stroke="${INK}" stroke-width="2.5"/>
      <!-- Recessed armored Warlord head -->
      <polygon points="84,104 156,104 148,162 120,176 92,162" fill="${STEEL_LT}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <polygon points="94,126 146,126 142,144 98,144" fill="${INK}"/>
      <rect x="98" y="130" width="44" height="10" fill="${CRIMSON}"/>
      <rect x="102" y="132" width="16" height="5" fill="#FFE066"/>
      <rect x="122" y="132" width="16" height="5" fill="#FFE066"/>
      <!-- Gothic jaw vents -->
      <path d="M104,150 L104,164 M120,150 L120,168 M136,150 L136,164" stroke="${INK}" stroke-width="3.5"/>
      <!-- Scale comparison: tiny speck soldiers at feet! -->
      <circle cx="90" cy="236" r="3" fill="${PARCH}"/><circle cx="102" cy="236" r="3" fill="${PARCH}"/><circle cx="138" cy="236" r="3" fill="${PARCH}"/><circle cx="150" cy="236" r="3" fill="${PARCH}"/>
    `,
  }),

  castellan: () => ({
    bg: "#26282E",
    rays: sunburst(120, 120, CRIMSON, 14, 195, 0.28) + smokeClouds("#191B1F", 0.8),
    art: `
      <!-- Dorsal Siegebreaker cannons & missiles -->
      <rect x="44" y="28" width="24" height="72" fill="${STEEL}" stroke="${INK}" stroke-width="4"/>
      <rect x="172" y="28" width="24" height="72" fill="${STEEL}" stroke="${INK}" stroke-width="4"/>
      <!-- Wide sloped feudal Knight carapace -->
      <path d="M18,162 Q38,82 120,76 Q202,82 222,162 L212,242 L28,242 Z" fill="${CRIMSON}" stroke="${INK}" stroke-width="4.5"/>
      <path d="M18,162 Q38,82 120,76 Q202,82 222,162" fill="none" stroke="${BRASS}" stroke-width="11"/>
      <!-- Glowing plasma coil edge -->
      <rect x="190" y="176" width="38" height="54" rx="4" fill="#60A5FA" stroke="${INK}" stroke-width="4"/>
      <path d="M196,192 L222,192 M196,208 L222,208" stroke="${PARCH}" stroke-width="3"/>
      <!-- Knight banner shield -->
      <polygon points="104,174 136,174 132,232 120,242 108,232" fill="${PARCH}" stroke="${BRASS}" stroke-width="4"/>
      <polygon points="108,184 132,184 120,214" fill="${INK}"/>
      <!-- Feudal knight face mask -->
      <polygon points="88,108 152,108 144,162 120,180 96,162" fill="${STEEL_LT}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="94" y="126" width="52" height="12" fill="${INK}"/>
      <rect x="100" y="129" width="16" height="6" fill="#60A5FA"/>
      <rect x="124" y="129" width="16" height="6" fill="#60A5FA"/>
      <path d="M104,148 L104,162 M120,148 L120,170 M136,148 L136,162" stroke="${INK}" stroke-width="3.5"/>
    `,
  }),

  nightbringer: () => ({
    bg: "#12151C",
    rays: sunburst(120, 118, "#60A5FA", 16, 200, 0.25) + smokeClouds("#1F2633", 0.8),
    art: `
      <!-- Crescent Void Scythe -->
      <path d="M28,238 L86,52 Q178,4 226,86 Q162,48 98,74 L56,238 Z" fill="${STEEL_LT}" stroke="${INK}" stroke-width="4"/>
      <path d="M98,74 Q166,42 216,80" fill="none" stroke="${AUSPEX}" stroke-width="5"/>
      <!-- Swirling necrodermis cloak & hood -->
      <path d="M44,242 Q54,158 84,122 Q86,52 126,46 Q166,52 164,128 Q194,166 196,242 Z" fill="#1D222B" stroke="${INK}" stroke-width="4.5"/>
      <!-- Void face emptiness -->
      <path d="M98,118 Q100,68 126,68 Q152,68 152,118 L138,142 L112,142 Z" fill="#090B0E" stroke="${AUSPEX}" stroke-width="2.5"/>
      <!-- Star-god glowing eyes -->
      <polygon points="106,100 122,106 116,112" fill="${AUSPEX}"/>
      <polygon points="146,100 130,106 136,112" fill="${AUSPEX}"/>
      <!-- Spectral ribs -->
      <path d="M94,166 Q126,158 158,166 M90,188 Q126,178 162,188 M86,210 Q126,200 166,210" fill="none" stroke="${STEEL_LT}" stroke-width="4" opacity="0.65"/>
    `,
  }),

  guo: () => ({
    bg: "#283320",
    rays: sunburst(120, 128, "#94B352", 14, 195, 0.3) + smokeClouds("#1C2416", 0.85),
    art: `
      <!-- Single huge crooked horn -->
      <polygon points="120,56 138,12 152,58" fill="${BONE_DK}" stroke="${INK}" stroke-width="4"/>
      <!-- Massive round belly & shoulders -->
      <ellipse cx="120" cy="186" rx="108" ry="86" fill="#5A7542" stroke="${INK}" stroke-width="4.5"/>
      <!-- Cheerful disgusting grin belly scar -->
      <path d="M62,202 Q120,236 178,202" fill="none" stroke="${CRIMSON_DK}" stroke-width="10" stroke-linecap="round"/>
      <polygon points="84,208 92,222 100,210 112,224 120,210 132,224 140,210 152,220 158,206" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
      <!-- Fat smiling head -->
      <ellipse cx="120" cy="112" rx="68" ry="60" fill="#6F8C52" stroke="${INK}" stroke-width="4.5"/>
      <!-- Huge goofy wide smile -->
      <path d="M66,120 Q120,168 174,120 Q120,136 66,120 Z" fill="${CRIMSON_DK}" stroke="${INK}" stroke-width="4"/>
      <polygon points="78,124 88,140 96,127 110,142 120,126 132,142 146,126 156,138 164,123" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
      <!-- Three joyful glowing eyes / boils -->
      <circle cx="96" cy="96" r="10" fill="${BRASS}" stroke="${INK}" stroke-width="3"/>
      <circle cx="96" cy="96" r="4" fill="${INK}"/>
      <circle cx="144" cy="96" r="10" fill="${BRASS}" stroke="${INK}" stroke-width="3"/>
      <circle cx="144" cy="96" r="4" fill="${INK}"/>
      <circle cx="120" cy="76" r="8" fill="#A5D15A" stroke="${INK}" stroke-width="2.5"/>
    `,
  }),

  stompa: () => ({
    bg: "#262320",
    rays: sunburst(120, 128, BRASS, 14, 195, 0.3) + smokeClouds("#3D3732", 0.8),
    art: `
      <!-- Twin billowing scrap smokestacks -->
      <rect x="46" y="18" width="24" height="66" fill="${STEEL_DK}" stroke="${INK}" stroke-width="4"/>
      <rect x="170" y="18" width="24" height="66" fill="${STEEL_DK}" stroke="${INK}" stroke-width="4"/>
      <!-- Towering cone-skirt scrap body -->
      <path d="M18,242 L68,72 L172,72 L222,242 Z" fill="${STEEL}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <!-- Red & yellow patchwork armor plates -->
      <polygon points="36,192 98,178 106,238 22,238" fill="${CRIMSON}" stroke="${INK}" stroke-width="3.5"/>
      <polygon points="140,174 202,188 216,238 134,238" fill="${BRASS}" stroke="${INK}" stroke-width="3.5"/>
      <!-- Giant Ork effigy head -->
      <rect x="74" y="64" width="92" height="84" rx="14" fill="${BRASS_DK}" stroke="${INK}" stroke-width="4.5"/>
      <polygon points="84,84 116,96 86,108" fill="${CRIMSON}" stroke="${INK}" stroke-width="3"/>
      <polygon points="156,84 124,96 154,108" fill="${CRIMSON}" stroke="${INK}" stroke-width="3"/>
      <!-- Furnace jagged jaw -->
      <path d="M80,122 L160,122 L152,148 L88,148 Z" fill="${INK}"/>
      <polygon points="86,122 96,138 106,122 116,138 126,122 136,138 146,122 154,136" fill="${BONE}"/>
      <line x1="88" y1="142" x2="152" y2="142" stroke="#F29C38" stroke-width="5"/>
    `,
  }),

  baneblade: () => ({
    bg: "#262520",
    rays: sunburst(120, 134, BRASS, 14, 195, 0.25) + smokeClouds("#1B1A16", 0.85),
    art: `
      <!-- Massive main Baneblade turret cannon -->
      <rect x="116" y="74" width="120" height="22" fill="${OLIVE_DK}" stroke="${INK}" stroke-width="4"/>
      <rect x="218" y="70" width="18" height="30" fill="${STEEL_LT}" stroke="${INK}" stroke-width="3.5"/>
      <!-- Turret -->
      <path d="M56,118 L76,68 L164,68 L178,118 Z" fill="${OLIVE}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="92" y="54" width="24" height="14" fill="${BRASS}" stroke="${INK}" stroke-width="3"/>
      <!-- Huge blocky super-heavy hull -->
      <polygon points="12,188 38,118 202,118 232,188" fill="${OLIVE_DK}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <!-- Front Demolisher cannon -->
      <rect x="128" y="138" width="66" height="22" fill="${STEEL_DK}" stroke="${INK}" stroke-width="4"/>
      <circle cx="192" cy="149" r="9" fill="${INK}" stroke="${BRASS}" stroke-width="3"/>
      <!-- Side sponson guns -->
      <rect x="26" y="136" width="44" height="14" fill="${STEEL_LT}" stroke="${INK}" stroke-width="3"/>
      <rect x="26" y="156" width="44" height="14" fill="${STEEL_LT}" stroke="${INK}" stroke-width="3"/>
      <!-- Massive steel treads -->
      <rect x="10" y="188" width="220" height="42" rx="10" fill="${STEEL_DK}" stroke="${INK}" stroke-width="4.5"/>
      <path d="M36,188 L36,230 M64,188 L64,230 M92,188 L92,230 M120,188 L120,230 M148,188 L148,230 M176,188 L176,230 M204,188 L204,230" stroke="${STEEL_LT}" stroke-width="4"/>
      <!-- Painted eagle & stripe -->
      <rect x="78" y="128" width="24" height="48" fill="${CRIMSON}" stroke="${INK}" stroke-width="2.5"/>
    `,
  }),

  deathwing: () => ({
    bg: "#262823",
    rays: sunburst(120, 120, BONE, 12, 190, 0.25) + smokeClouds("#191A17", 0.75),
    art: `
      <!-- Bone Terminator pauldrons -->
      <path d="M12,242 L20,152 Q52,118 96,126 L144,126 Q188,118 220,152 L228,242 Z" fill="${BONE}" stroke="${INK}" stroke-width="4.5"/>
      <!-- Huge dark green hood & cloak over terminator armor -->
      <path d="M68,142 Q76,42 120,40 Q164,42 172,142 L152,174 L88,174 Z" fill="${OLIVE_DK}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <!-- Dark hood recess & white Terminator skull helm -->
      <path d="M90,126 Q96,68 120,68 Q144,68 150,126 L138,154 L102,154 Z" fill="${INK}"/>
      <path d="M98,100 Q120,82 142,100 L140,136 L120,148 L100,136 Z" fill="${BONE}" stroke="${INK}" stroke-width="3"/>
      <polygon points="103,110 116,115 112,120" fill="${CRIMSON}"/>
      <polygon points="137,110 124,115 128,120" fill="${CRIMSON}"/>
      <!-- Giant Storm Shield -->
      <polygon points="150,134 222,134 218,224 186,242 154,224" fill="${CRIMSON_DK}" stroke="${BRASS}" stroke-width="6"/>
      <path d="M186,154 L186,220 M166,184 L206,184" stroke="${BRASS}" stroke-width="6" stroke-linecap="round"/>
      <!-- Power mace top peeking left -->
      <rect x="28" y="88" width="12" height="106" fill="${STEEL}" stroke="${INK}" stroke-width="3"/>
      <polygon points="16,56 52,56 58,88 10,88" fill="${BRASS}" stroke="${INK}" stroke-width="3.5"/>
    `,
  }),

  guilliman: () => ({
    bg: BLUE_DK,
    rays: sunburst(120, 118, BRASS, 18, 200, 0.36) + smokeClouds("#192940", 0.75),
    art: `
      <!-- Massive Iron Halo sunburst crown behind head -->
      <circle cx="120" cy="100" r="64" fill="none" stroke="${BRASS}" stroke-width="7"/>
      <!-- Flaming Emperor's Sword rising left -->
      <polygon points="24,18 46,64 46,196 28,196 28,64" fill="#FFE066" stroke="${CRIMSON}" stroke-width="4"/>
      <line x1="37" y1="36" x2="37" y2="188" stroke="${PARCH}" stroke-width="4"/>
      <!-- Ultramarine blue & gold ornate Primarch armor -->
      <path d="M22,242 L34,152 Q76,120 120,126 Q164,120 206,152 L218,242 Z" fill="${BLUE}" stroke="${INK}" stroke-width="4.5"/>
      <path d="M26,188 Q28,128 84,132 L80,192 Z" fill="${BLUE}" stroke="${BRASS}" stroke-width="8"/>
      <path d="M214,188 Q212,128 156,132 L160,192 Z" fill="${BLUE}" stroke="${BRASS}" stroke-width="8"/>
      <!-- Laureled noble helmet -->
      <path d="M88,108 Q90,56 120,54 Q150,56 152,108 L146,148 L120,162 L94,148 Z" fill="${BLUE}" stroke="${INK}" stroke-width="4"/>
      <!-- Gold laurel wreath -->
      <path d="M84,96 Q94,64 114,56 M156,96 Q146,64 126,56" fill="none" stroke="${BRASS}" stroke-width="7" stroke-linecap="round"/>
      <polygon points="96,104 118,112 114,118 98,112" fill="#60A5FA" stroke="${INK}" stroke-width="2"/>
      <polygon points="144,104 122,112 126,118 142,112" fill="#60A5FA" stroke="${INK}" stroke-width="2"/>
      <polygon points="106,128 134,128 132,148 120,154 108,148" fill="${BRASS}" stroke="${INK}" stroke-width="3"/>
      <!-- Inverted Omega emblem -->
      <path d="M108,200 A12,12 0 1,1 132,200" fill="none" stroke="${PARCH}" stroke-width="5"/>
      <line x1="104" y1="200" x2="112" y2="200" stroke="${PARCH}" stroke-width="5"/>
      <line x1="128" y1="200" x2="136" y2="200" stroke="${PARCH}" stroke-width="5"/>
    `,
  }),

  marine: () => ({
    bg: PARCH,
    rays: sunburst(120, 122, BLUE, 12, 185, 0.25) + smokeClouds(PARCH_DK, 0.7),
    art: `
      <!-- Single brooding Space Marine silhouette -->
      <rect x="70" y="64" width="26" height="50" rx="5" fill="${BLUE_DK}" stroke="${INK}" stroke-width="4"/>
      <rect x="144" y="64" width="26" height="50" rx="5" fill="${BLUE_DK}" stroke="${INK}" stroke-width="4"/>
      <path d="M24,242 L32,158 Q60,128 92,134 L148,134 Q180,128 208,158 L216,242 Z" fill="${BLUE}" stroke="${INK}" stroke-width="4.5"/>
      <path d="M22,202 Q20,130 82,130 Q98,130 98,188 Z" fill="${BLUE}" stroke="${INK}" stroke-width="4.5"/>
      <path d="M218,202 Q220,130 158,130 Q142,130 142,188 Z" fill="${BLUE}" stroke="${INK}" stroke-width="4.5"/>
      <polygon points="90,174 120,166 150,174 120,188" fill="${BRASS}" stroke="${INK}" stroke-width="2.5"/>
      <!-- Helm with stern shadow -->
      <path d="M88,108 Q90,56 120,56 Q150,56 152,108 L146,146 L120,158 L94,146 Z" fill="${BLUE}" stroke="${INK}" stroke-width="4"/>
      <polygon points="94,102 116,108 112,114 96,108" fill="${CRIMSON}" stroke="${INK}" stroke-width="2"/>
      <polygon points="146,102 124,108 128,114 144,108" fill="${CRIMSON}" stroke="${INK}" stroke-width="2"/>
      <polygon points="104,124 136,124 140,144 120,152 100,144" fill="${BLUE_DK}" stroke="${INK}" stroke-width="3.5"/>
      <path d="M108,131 L132,131 M106,138 L134,138" stroke="${STEEL_LT}" stroke-width="2.5"/>
      <!-- Single dramatic numeral "1" badge -->
      <circle cx="192" cy="48" r="24" fill="${CRIMSON}" stroke="${INK}" stroke-width="4"/>
      <text x="192" y="57" text-anchor="middle" font-family="Impact, Arial Narrow, sans-serif" font-size="28" font-weight="900" fill="${PARCH}">1</text>
    `,
  }),
};

export function renderPortraitSVG(id, side = "left", salt = "") {
  const def = ART[id] || ART.cadian;
  const spec = def();
  const uid = `${side}-${id}${salt ? "-" + salt : ""}`;
  // Targets naturally face center if left-aligned; flip only if requested (most bosses face forward menacingly)
  return wrapSVG(uid, spec.bg, spec.rays, spec.art, false);
}
