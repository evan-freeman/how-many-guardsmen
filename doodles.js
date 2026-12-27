// Bespoke Napkin / Flork sock-puppet doodle SVGs on lined notebook paper.
// Zero AI, zero external assets, zero mirrored speech-bubble text.

const INK = "#22201D";
const PAPER = "#FBF8EE";

function notebookBg() {
  let lines = "";
  for (let y = 24; y < 240; y += 24) {
    lines += `<line x1="0" y1="${y}" x2="240" y2="${y}" stroke="rgba(92,132,190,0.22)" stroke-width="1"/>`;
  }
  return `
    <rect width="240" height="240" fill="${PAPER}"/>
    ${lines}
    <line x1="26" y1="0" x2="26" y2="240" stroke="rgba(205,78,78,0.36)" stroke-width="1.5"/>
  `;
}

function speechBubble(text, side = "A") {
  const len = text.length;
  const bw = Math.min(138, Math.max(66, Math.round(len * 8.2 + 22)));
  const bh = 30;
  const isB = side === "B";
  const bx = isB ? 12 : 228 - bw;
  const by = 14;
  const tailX = isB ? bx + bw - 22 : bx + 22;
  const tailTipX = isB ? tailX + 12 : tailX - 12;
  const cx = bx + bw / 2;
  const fontSize = len >= 11 ? 13 : 14;
  const rot = isB ? -2.5 : 2.5;
  return `
    <g transform="rotate(${rot} ${cx} ${by + bh / 2})">
      <path d="M${bx + 10},${by} H${bx + bw - 10} Q${bx + bw},${by} ${bx + bw},${by + 10} V${by + bh - 10} Q${bx + bw},${by + bh} ${bx + bw - 10},${by + bh} H${tailX + 8} L${tailTipX},${by + bh + 12} L${tailX - 6},${by + bh} H${bx + 10} Q${bx},${by + bh} ${bx},${by + bh - 10} V${by + 10} Q${bx},${by} ${bx + 10},${by} Z"
        fill="#FFFFFF" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <text x="${cx}" y="${by + 20}" text-anchor="middle" font-family="'Comic Sans MS', 'Chalkboard SE', 'Marker Felt', cursive" font-size="${fontSize}" font-weight="800" fill="${INK}">${text}</text>
    </g>
  `;
}

const DOODLES = {
  cadian: {
    bubble: "PEW?",
    draw: () => `
      <!-- flashlight light cone -->
      <polygon points="154,142 238,108 238,188" fill="#FFF08A" opacity="0.72" stroke="#D4B83A" stroke-width="1.5" stroke-dasharray="5 4"/>
      <!-- Flork body -->
      <path d="M62,238 Q64,126 98,118 Q132,118 136,238" fill="${PAPER}" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- goofy eyes + determined mouth -->
      <circle cx="94" cy="146" r="3" fill="${INK}"/>
      <circle cx="114" cy="145" r="3" fill="${INK}"/>
      <path d="M96,162 Q106,158 116,163" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
      <!-- pot flak helmet -->
      <path d="M58,128 Q98,66 144,124 Z" fill="#9AA17A" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <line x1="56" y1="128" x2="146" y2="124" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <!-- stick arm holding oversized yellow flashlight -->
      <path d="M126,174 Q146,162 152,150" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
      <g transform="rotate(-4 148 148)">
        <rect x="118" y="140" width="34" height="16" rx="3" fill="#E6B83E" stroke="${INK}" stroke-width="2.8"/>
        <path d="M152,136 L166,130 L166,166 L152,160 Z" fill="#C9D0D8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      </g>
    `,
  },

  gretchin: {
    bubble: "HEHE",
    draw: () => `
      <!-- tiny squished green sock -->
      <path d="M74,238 Q78,162 110,158 Q144,158 148,238" fill="#89C968" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <!-- huge floppy pointy ears -->
      <path d="M84,174 L30,144 Q54,186 80,192 Z" fill="#89C968" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M136,174 L182,138 Q166,184 142,190 Z" fill="#89C968" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- wide frog eyes -->
      <circle cx="96" cy="176" r="10" fill="#FFF" stroke="${INK}" stroke-width="2.8"/>
      <circle cx="124" cy="174" r="10" fill="#FFF" stroke="${INK}" stroke-width="2.8"/>
      <circle cx="98" cy="176" r="3.5" fill="${INK}"/>
      <circle cx="127" cy="174" r="3.5" fill="${INK}"/>
      <!-- toothy smirk -->
      <path d="M92,198 Q112,216 134,196" fill="#FFFFFF" stroke="${INK}" stroke-width="2.8"/>
      <!-- giant oversized blaster -->
      <rect x="136" y="188" width="58" height="22" rx="4" fill="#6E6B64" stroke="${INK}" stroke-width="3"/>
      <path d="M194,184 L214,178 L214,220 L194,214 Z" fill="#9FA3A8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <line x1="128" y1="208" x2="152" y2="200" stroke="${INK}" stroke-width="3.2"/>
    `,
  },

  termagant: {
    bubble: "CHOMP",
    draw: () => `
      <!-- hunched bug sock -->
      <path d="M58,238 Q56,144 96,128 Q138,118 148,170 L144,238" fill="#E9D6F2" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <!-- purple crest shell -->
      <path d="M62,146 Q92,90 156,108 L138,136 Q98,128 72,158 Z" fill="#9B59B6" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M108,108 L116,130 M132,110 L132,132" stroke="${INK}" stroke-width="2.2"/>
      <!-- derpy mantis eyes -->
      <circle cx="122" cy="148" r="8" fill="#FFE66D" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="142" cy="148" r="7" fill="#FFE66D" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="124" cy="148" r="2.8" fill="${INK}"/>
      <circle cx="144" cy="148" r="2.6" fill="${INK}"/>
      <!-- jagged jaw -->
      <path d="M116,170 L126,176 L132,168 L142,176 L152,168" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- wriggling beetle gun -->
      <ellipse cx="176" cy="184" rx="34" ry="15" fill="#B565A7" stroke="${INK}" stroke-width="3"/>
      <circle cx="198" cy="180" r="2.5" fill="#FFF"/>
      <path d="M164,199 L158,214 M176,199 L174,215 M188,198 L192,213" stroke="${INK}" stroke-width="2.5"/>
    `,
  },

  krieg: {
    bubble: "FIX SHOVELS",
    draw: () => `
      <!-- raised giant shovel behind -->
      <g transform="rotate(14 148 158)">
        <line x1="158" y1="210" x2="158" y2="96" stroke="#8C6239" stroke-width="6" stroke-linecap="round"/>
        <path d="M138,72 H178 L174,108 Q158,124 142,108 Z" fill="#C4CCD4" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <line x1="150" y1="84" x2="166" y2="84" stroke="${INK}" stroke-width="2"/>
      </g>
      <!-- trench coat Flork -->
      <path d="M58,238 Q62,126 100,118 Q138,120 142,238" fill="#7C8D96" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <!-- pickle-helmet -->
      <path d="M62,130 Q100,72 138,130 Z" fill="#5A666E" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <line x1="100" y1="86" x2="100" y2="70" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <!-- gas mask goggles & snout -->
      <circle cx="88" cy="146" r="10" fill="#DDE6E8" stroke="${INK}" stroke-width="3"/>
      <circle cx="116" cy="146" r="10" fill="#DDE6E8" stroke="${INK}" stroke-width="3"/>
      <path d="M96,158 L108,158 L112,184 L92,184 Z" fill="#4D5459" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M102,184 Q102,216 126,222" fill="none" stroke="${INK}" stroke-width="5"/>
      <!-- happy stick arm -->
      <path d="M134,182 Q156,176 162,162" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    `,
  },

  fire_warrior: {
    bubble: "NO MELEE",
    draw: () => `
      <!-- bubbles -->
      <circle cx="62" cy="112" r="7" fill="#BEE3F8" stroke="#3182CE" stroke-width="2"/>
      <circle cx="48" cy="90" r="4.5" fill="#BEE3F8" stroke="#3182CE" stroke-width="1.8"/>
      <!-- tiny blue fish-sock -->
      <path d="M60,238 Q64,132 100,126 Q134,126 138,238" fill="#E6D5B3" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <!-- flat saucer helmet -->
      <ellipse cx="100" cy="122" rx="44" ry="18" fill="#F2E7CE" stroke="${INK}" stroke-width="3.2"/>
      <circle cx="100" cy="108" r="9" fill="#63B3ED" stroke="${INK}" stroke-width="2.5"/>
      <!-- peeking blue face -->
      <rect x="78" y="138" width="44" height="20" rx="8" fill="#63B3ED" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="92" cy="148" r="2.8" fill="${INK}"/>
      <circle cx="108" cy="148" r="2.8" fill="${INK}"/>
      <!-- comically long pulse rifle -->
      <rect x="96" y="176" width="128" height="14" rx="3" fill="#E6D5B3" stroke="${INK}" stroke-width="2.8"/>
      <rect x="196" y="174" width="28" height="18" rx="2" fill="#4299E1" stroke="${INK}" stroke-width="2.6"/>
      <line x1="126" y1="176" x2="126" y2="190" stroke="${INK}" stroke-width="2.2"/>
      <line x1="156" y1="176" x2="156" y2="190" stroke="${INK}" stroke-width="2.2"/>
    `,
  },

  ork_boy: {
    bubble: "WAAAGH!!",
    draw: () => `
      <!-- raised notched meat cleaver -->
      <g transform="rotate(18 168 134)">
        <rect x="158" y="128" width="12" height="54" rx="3" fill="#7D5636" stroke="${INK}" stroke-width="3"/>
        <path d="M150,74 L196,74 L192,132 L152,132 Z" fill="#C4CCD4" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
        <circle cx="186" cy="84" r="4" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>
        <path d="M192,98 L182,104 L192,110" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>
      </g>
      <!-- buff green Flork -->
      <path d="M44,238 Q40,126 100,118 Q154,120 156,238" fill="#6BB04C" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- angry brows + red dots -->
      <line x1="72" y1="138" x2="94" y2="148" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <line x1="128" y1="138" x2="106" y2="148" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="86" cy="152" r="4" fill="#D9382F"/>
      <circle cx="114" cy="152" r="4" fill="#D9382F"/>
      <!-- giant grinning jaw & tusks -->
      <path d="M68,170 Q100,196 132,170 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>
      <path d="M78,174 L84,158 L92,176 M112,176 L120,158 L126,174" fill="#FFFFFF" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- stick arm -->
      <path d="M144,186 Q162,172 164,154" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    `,
  },

  necron_warrior: {
    bubble: "OFF MY LAWN",
    draw: () => `
      <!-- glowing green ruler beam -->
      <line x1="184" y1="168" x2="238" y2="156" stroke="#58C472" stroke-width="7" stroke-linecap="round"/>
      <line x1="184" y1="168" x2="238" y2="156" stroke="#D9FFE0" stroke-width="2.5" stroke-linecap="round"/>
      <!-- skinny grey skeleton-Flork -->
      <path d="M74,238 Q78,128 106,120 Q134,126 136,238" fill="#CFD6DC" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <!-- rib lines -->
      <path d="M84,196 Q106,204 128,196 M84,212 Q106,220 128,212" fill="none" stroke="${INK}" stroke-width="2.6"/>
      <!-- spooky skull eyes -->
      <circle cx="94" cy="146" r="8" fill="#18201B" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="118" cy="146" r="8" fill="#18201B" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="94" cy="146" r="3.5" fill="#58C472"/>
      <circle cx="118" cy="146" r="3.5" fill="#58C472"/>
      <!-- skeleton teeth grin -->
      <rect x="92" y="164" width="28" height="12" rx="3" fill="#FFF" stroke="${INK}" stroke-width="2.2"/>
      <path d="M99,164 V176 M106,164 V176 M113,164 V176" stroke="${INK}" stroke-width="2"/>
      <!-- gauss rod gun -->
      <rect x="116" y="162" width="68" height="12" rx="2" fill="#464E54" stroke="${INK}" stroke-width="2.6"/>
      <rect x="128" y="165" width="42" height="6" fill="#58C472"/>
    `,
  },

  intercessor: {
    bubble: "CODEX YES",
    draw: () => `
      <!-- ABSURD giant pauldrons -->
      <path d="M24,186 Q24,116 74,116 L84,190 Z" fill="#3B6294" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M138,116 Q188,116 188,186 L128,190 Z" fill="#3B6294" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- U-ish decal -->
      <path d="M44,144 Q52,166 60,144" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
      <!-- blue Flork body -->
      <path d="M68,238 Q70,114 106,108 Q142,114 144,238" fill="#4E79A7" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <!-- grumpy marine visor -->
      <path d="M84,132 L102,138 L86,144 Z" fill="#D9382F" stroke="${INK}" stroke-width="1.8"/>
      <path d="M128,132 L110,138 L126,144 Z" fill="#D9382F" stroke="${INK}" stroke-width="1.8"/>
      <!-- grill vent mouth -->
      <path d="M92,158 H120 L114,174 H98 Z" fill="#304A6E" stroke="${INK}" stroke-width="2.4"/>
      <path d="M100,158 V174 M106,158 V174 M112,158 V174" stroke="${INK}" stroke-width="1.8"/>
      <!-- blocky cereal-box bolter -->
      <rect x="122" y="182" width="76" height="28" rx="3" fill="#464B54" stroke="${INK}" stroke-width="3.2"/>
      <rect x="148" y="210" width="14" height="18" fill="#2F3338" stroke="${INK}" stroke-width="2.6"/>
      <rect x="198" y="189" width="12" height="12" fill="#8B939F" stroke="${INK}" stroke-width="2.6"/>
    `,
  },

  custodian: {
    bubble: "10,000 YRS",
    draw: () => `
      <!-- spear -->
      <line x1="170" y1="238" x2="170" y2="54" stroke="#8C6924" stroke-width="5.5" stroke-linecap="round"/>
      <polygon points="158,64 170,22 182,64" fill="#CBD5E0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- absurdly tall golden banana-cone helmet -->
      <path d="M72,156 Q80,44 106,30 Q132,44 140,156 Z" fill="#E8C266" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <!-- fluffy red plume -->
      <path d="M106,34 Q138,14 156,56 Q134,54 122,74" fill="#C8322B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- golden Flork torso -->
      <path d="M56,238 Q60,152 106,148 Q152,152 156,238" fill="#D4A843" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <!-- tiny shiny eyes -->
      <circle cx="94" cy="144" r="3" fill="${INK}"/>
      <circle cx="118" cy="144" r="3" fill="${INK}"/>
      <path d="M98,162 H114" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <!-- sparkle marks -->
      <path d="M46,96 L50,86 L54,96 L64,100 L54,104 L50,114 L46,104 L36,100 Z" fill="#FFE66D" stroke="${INK}" stroke-width="1.6"/>
      <path d="M148,184 Q162,178 170,168" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    `,
  },

  deathwing: {
    bubble: "BONK",
    draw: () => `
      <!-- massive cartoon flanged mace -->
      <g transform="rotate(24 158 144)">
        <line x1="164" y1="210" x2="164" y2="108" stroke="#6E5238" stroke-width="6.5" stroke-linecap="round"/>
        <circle cx="164" cy="96" r="22" fill="#9AA3AD" stroke="${INK}" stroke-width="3.4"/>
        <polygon points="164,62 172,78 156,78" fill="#CBD5E0" stroke="${INK}" stroke-width="2.4"/>
        <polygon points="196,96 180,104 180,88" fill="#CBD5E0" stroke="${INK}" stroke-width="2.4"/>
        <polygon points="132,96 148,88 148,104" fill="#CBD5E0" stroke="${INK}" stroke-width="2.4"/>
      </g>
      <!-- bone hooded robe Flork -->
      <path d="M52,238 Q56,118 104,108 Q152,118 156,238" fill="#E8DFC8" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <!-- spooky dark hood void -->
      <path d="M74,132 Q104,106 134,132 L126,174 Q104,186 82,174 Z" fill="#1F1D1B" stroke="${INK}" stroke-width="3"/>
      <!-- two tiny annoyed glowing eyes -->
      <circle cx="94" cy="148" r="3.6" fill="#FFE66D"/>
      <circle cx="114" cy="148" r="3.6" fill="#FFE66D"/>
      <path d="M144,184 Q160,174 168,160" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    `,
  },

  guo: {
    bubble: "*GIGGLES*",
    draw: () => `
      <!-- stink lines -->
      <path d="M68,108 Q60,92 70,76 M112,96 Q120,82 110,66 M158,112 Q166,96 156,82" fill="none" stroke="#6F8C46" stroke-width="3" stroke-linecap="round"/>
      <!-- giant wobbling soup-blob Flork -->
      <path d="M22,238 Q12,138 112,118 Q210,132 204,238 Z" fill="#9BBF67" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- soup bubbles -->
      <circle cx="64" cy="196" r="10" fill="#BBD68E" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="164" cy="184" r="14" fill="#BBD68E" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="152" cy="212" r="7" fill="#BBD68E" stroke="${INK}" stroke-width="2"/>
      <!-- giant joyful giggling face -->
      <circle cx="88" cy="156" r="4" fill="${INK}"/>
      <circle cx="136" cy="156" r="4" fill="${INK}"/>
      <path d="M76,174 Q112,216 148,174 Z" fill="#465931" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- tiny goofy horns -->
      <path d="M68,128 Q54,104 42,112 Q52,126 62,136" fill="#E6D8B8" stroke="${INK}" stroke-width="2.8"/>
      <path d="M156,128 Q170,104 182,112 Q172,126 162,136" fill="#E6D8B8" stroke="${INK}" stroke-width="2.8"/>
      <!-- wooden soup ladle -->
      <line x1="184" y1="202" x2="218" y2="148" stroke="#8C6239" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="218" cy="144" rx="12" ry="7" fill="#9AA3AD" stroke="${INK}" stroke-width="2.6"/>
    `,
  },

  nightbringer: {
    bubble: "BOO",
    draw: () => `
      <!-- tiny spooky scythe -->
      <line x1="176" y1="216" x2="176" y2="92" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M176,92 Q216,88 220,126 Q198,108 176,110 Z" fill="#90F1A6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- wavy Halloween bedsheet Flork -->
      <path d="M52,226 Q54,102 108,96 Q162,102 166,226 Q150,210 136,228 Q122,208 108,228 Q94,208 80,228 Q66,210 52,226 Z"
        fill="#FFFFFF" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <!-- cut-out oval eye holes -->
      <ellipse cx="94" cy="138" rx="9" ry="12" fill="${INK}"/>
      <ellipse cx="122" cy="138" rx="9" ry="12" fill="${INK}"/>
      <ellipse cx="108" cy="166" rx="7" ry="10" fill="${INK}"/>
      <!-- little ghostly stick hand -->
      <path d="M152,166 Q168,162 176,154" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    `,
  },

  guilliman: {
    bubble: "CELL B4!",
    draw: () => `
      <!-- giant glowing green spreadsheet clipboard -->
      <g transform="rotate(6 172 178)">
        <rect x="134" y="138" width="76" height="84" rx="4" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>
        <rect x="134" y="138" width="76" height="16" fill="#2E7D32" stroke="${INK}" stroke-width="2.4"/>
        <path d="M134,170 H210 M134,186 H210 M134,202 H210 M158,154 V222 M184,154 V222" stroke="#4CAF50" stroke-width="1.6"/>
        <line x1="144" y1="146" x2="188" y2="146" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      </g>
      <!-- blue Flork with giant laurel wreath -->
      <path d="M46,238 Q50,122 92,114 Q134,122 138,238" fill="#4E79A7" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <!-- golden laurel wreath -->
      <path d="M56,122 Q92,98 128,122" fill="none" stroke="#D4A843" stroke-width="6" stroke-linecap="round"/>
      <path d="M62,116 L54,106 M76,110 L70,98 M108,110 L114,98 M122,116 L130,106" stroke="#D4A843" stroke-width="4" stroke-linecap="round"/>
      <!-- exasperated eyebrows -->
      <path d="M72,140 L88,146 M112,146 L128,140" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="82" cy="152" r="2.8" fill="${INK}"/>
      <circle cx="104" cy="152" r="2.8" fill="${INK}"/>
      <rect x="86" y="164" width="16" height="8" rx="1" fill="#FFF" stroke="${INK}" stroke-width="2"/>
    `,
  },

  mortarion: {
    bubble: "*COUGH*",
    draw: () => `
      <!-- stink squiggles -->
      <path d="M76,94 Q68,82 78,68 M112,86 Q120,74 110,60 M144,96 Q152,84 142,72" fill="none" stroke="#6F7D52" stroke-width="2.6" stroke-linecap="round"/>
      <!-- moth wings -->
      <path d="M84,142 Q12,92 14,174 Q44,202 86,184 Z" fill="#DFE4D2" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M136,142 Q206,92 204,174 Q174,202 134,184 Z" fill="#DFE4D2" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <circle cx="48" cy="152" r="8" fill="#8E9C72" stroke="${INK}" stroke-width="2"/>
      <circle cx="170" cy="152" r="8" fill="#8E9C72" stroke="${INK}" stroke-width="2"/>
      <!-- chonky grumpy moth-Flork -->
      <path d="M68,238 Q62,118 110,112 Q158,118 152,238" fill="#C7D1B2" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- grumpy brows & frown -->
      <path d="M86,138 L104,148 M134,138 L116,148" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
      <circle cx="96" cy="156" r="3" fill="${INK}"/>
      <circle cx="124" cy="156" r="3" fill="${INK}"/>
      <path d="M90,180 Q110,168 130,180" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <!-- stick scythe -->
      <line x1="158" y1="216" x2="196" y2="118" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M196,118 Q228,122 222,158 Q208,136 188,134 Z" fill="#C4CCD4" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    `,
  },

  angron: {
    bubble: "AAAAHHH!!",
    draw: () => `
      <!-- rage steam clouds -->
      <circle cx="52" cy="96" r="12" fill="#FFFFFF" stroke="#C8322B" stroke-width="2.5"/>
      <circle cx="176" cy="92" r="14" fill="#FFFFFF" stroke="#C8322B" stroke-width="2.5"/>
      <!-- twin shaking axes -->
      <g transform="rotate(-22 48 164)">
        <line x1="48" y1="210" x2="48" y2="116" stroke="#5E4630" stroke-width="5"/>
        <path d="M48,120 L18,108 L26,154 L48,142 Z" fill="#C4CCD4" stroke="${INK}" stroke-width="3"/>
      </g>
      <g transform="rotate(22 174 164)">
        <line x1="174" y1="210" x2="174" y2="116" stroke="#5E4630" stroke-width="5"/>
        <path d="M174,120 L204,108 L196,154 L174,142 Z" fill="#C4CCD4" stroke="${INK}" stroke-width="3"/>
      </g>
      <!-- screaming bright red Flork -->
      <path d="M62,238 Q56,116 112,110 Q168,116 162,238" fill="#E0423A" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <!-- anger vein mark -->
      <path d="M134,122 L140,130 M144,120 L138,130" stroke="#7D1A15" stroke-width="3" stroke-linecap="round"/>
      <!-- wide screaming eyes -->
      <circle cx="94" cy="146" r="9" fill="#FFF" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="130" cy="146" r="9" fill="#FFF" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="94" cy="146" r="2.6" fill="${INK}"/>
      <circle cx="130" cy="146" r="2.6" fill="${INK}"/>
      <!-- giant screaming mouth -->
      <ellipse cx="112" cy="184" rx="28" ry="20" fill="#59110E" stroke="${INK}" stroke-width="3.2"/>
      <path d="M90,174 H134 M92,196 H132" stroke="#FFF" stroke-width="4" stroke-dasharray="6 4"/>
    `,
  },

  baneblade: {
    bubble: "11 BARRELS",
    draw: () => `
      <!-- barrels poking EVERYWHERE -->
      <rect x="148" y="102" width="76" height="14" rx="2" fill="#68707A" stroke="${INK}" stroke-width="3"/>
      <rect x="166" y="140" width="58" height="10" rx="2" fill="#68707A" stroke="${INK}" stroke-width="2.6"/>
      <rect x="164" y="160" width="44" height="8" rx="2" fill="#68707A" stroke="${INK}" stroke-width="2.4"/>
      <rect x="18" y="146" width="34" height="8" rx="2" fill="#68707A" stroke="${INK}" stroke-width="2.4"/>
      <rect x="28" y="114" width="32" height="7" rx="2" fill="#68707A" stroke="${INK}" stroke-width="2.4"/>
      <!-- boxy tank body -->
      <rect x="64" y="92" width="88" height="44" rx="6" fill="#9C947C" stroke="${INK}" stroke-width="3.6"/>
      <rect x="36" y="132" width="144" height="58" rx="8" fill="#8C846E" stroke="${INK}" stroke-width="3.8"/>
      <!-- chunky treads -->
      <rect x="28" y="182" width="160" height="36" rx="18" fill="#464A52" stroke="${INK}" stroke-width="3.8"/>
      <circle cx="52" cy="200" r="10" fill="#8B939F" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="88" cy="200" r="10" fill="#8B939F" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="124" cy="200" r="10" fill="#8B939F" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="160" cy="200" r="10" fill="#8B939F" stroke="${INK}" stroke-width="2.6"/>
      <!-- smug tank Flork eyes -->
      <circle cx="96" cy="112" r="3" fill="${INK}"/>
      <circle cx="118" cy="112" r="3" fill="${INK}"/>
      <path d="M98,124 Q107,130 116,124" fill="none" stroke="${INK}" stroke-width="2.4"/>
    `,
  },

  castellan: {
    bubble: "PEW PEW",
    draw: () => `
      <!-- shoulder cannons -->
      <rect x="44" y="84" width="24" height="34" rx="3" fill="#68707A" stroke="${INK}" stroke-width="3"/>
      <rect x="148" y="76" width="26" height="42" rx="3" fill="#68707A" stroke="${INK}" stroke-width="3"/>
      <!-- giant boxy retro robot torso -->
      <rect x="64" y="112" width="90" height="78" rx="10" fill="#5D84B0" stroke="${INK}" stroke-width="3.8"/>
      <!-- tiny head visor -->
      <rect x="92" y="84" width="34" height="28" rx="5" fill="#E8C266" stroke="${INK}" stroke-width="3"/>
      <circle cx="102" cy="98" r="3.5" fill="${INK}"/>
      <circle cx="116" cy="98" r="3.5" fill="${INK}"/>
      <!-- comically long volcano arm -->
      <rect x="154" y="134" width="66" height="18" rx="4" fill="#CBD5E0" stroke="${INK}" stroke-width="3"/>
      <line x1="220" y1="143" x2="236" y2="143" stroke="#E0423A" stroke-width="5" stroke-linecap="round"/>
      <!-- tiny gangly stick legs -->
      <line x1="88" y1="190" x2="82" y2="232" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <line x1="130" y1="190" x2="136" y2="232" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <!-- chest dials -->
      <circle cx="88" cy="148" r="9" fill="#FFF" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="122" cy="148" r="9" fill="#FFE66D" stroke="${INK}" stroke-width="2.4"/>
    `,
  },

  stompa: {
    bubble: "MORE DAKKA",
    draw: () => `
      <!-- lid hat -->
      <path d="M58,108 L170,96 L166,112 L62,124 Z" fill="#8E969E" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M100,104 Q112,86 126,102" fill="none" stroke="${INK}" stroke-width="4"/>
      <!-- galvanized corrugated trash can body -->
      <path d="M62,120 L166,112 L152,226 L74,226 Z" fill="#B5BDC4" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- ridge lines -->
      <line x1="86" y1="120" x2="92" y2="224" stroke="#7A828A" stroke-width="2.2"/>
      <line x1="114" y1="118" x2="114" y2="224" stroke="#7A828A" stroke-width="2.2"/>
      <line x1="142" y1="116" x2="136" y2="224" stroke="#7A828A" stroke-width="2.2"/>
      <!-- taped-on dakka guns -->
      <rect x="160" y="142" width="54" height="16" rx="2" fill="#D4A843" stroke="${INK}" stroke-width="2.8"/>
      <rect x="156" y="168" width="44" height="14" rx="2" fill="#C8322B" stroke="${INK}" stroke-width="2.8"/>
      <rect x="26" y="150" width="42" height="16" rx="2" fill="#5E8C47" stroke="${INK}" stroke-width="2.8"/>
      <!-- goofy Flork face painted on front -->
      <circle cx="96" cy="152" r="5" fill="${INK}"/>
      <circle cx="132" cy="149" r="5" fill="${INK}"/>
      <path d="M84,180 L142,176 L136,204 L90,206 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.8"/>
      <path d="M98,180 V204 M114,178 V204 M128,178 V204" stroke="${INK}" stroke-width="2"/>
    `,
  },

  warlord: {
    bubble: "HONK!",
    draw: () => `
      <!-- towering Gothic cathedral body -->
      <rect x="58" y="96" width="110" height="100" fill="#8C939E" stroke="${INK}" stroke-width="3.6"/>
      <!-- twin spires -->
      <polygon points="58,96 78,24 98,96" fill="#707782" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <polygon points="128,96 148,24 168,96" fill="#707782" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <rect x="98" y="76" width="30" height="22" fill="#D4A843" stroke="${INK}" stroke-width="3"/>
      <!-- rose window -->
      <circle cx="113" cy="136" r="20" fill="#FFE66D" stroke="${INK}" stroke-width="3.2"/>
      <path d="M113,116 V156 M93,136 H133 M99,122 L127,150 M127,122 L99,150" stroke="#C8322B" stroke-width="2.2"/>
      <!-- arm cannons -->
      <rect x="168" y="138" width="54" height="22" rx="3" fill="#464B54" stroke="${INK}" stroke-width="3"/>
      <rect x="16" y="142" width="42" height="18" rx="3" fill="#464B54" stroke="${INK}" stroke-width="3"/>
      <!-- stick legs -->
      <line x1="88" y1="196" x2="80" y2="236" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <line x1="138" y1="196" x2="146" y2="236" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <!-- tiny panicking Flork for scale -->
      <path d="M20,236 Q22,210 30,210 Q38,210 40,236" fill="${PAPER}" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="27" cy="218" r="1.4" fill="${INK}"/>
      <circle cx="33" cy="218" r="1.4" fill="${INK}"/>
    `,
  },
};

export const DOODLE_IDS = Object.keys(DOODLES);

export function renderDoodleSVG(unitId, side = "A", _uidSalt = "") {
  const key = unitId === "marine" ? "intercessor" : unitId;
  const entry = DOODLES[key] || DOODLES.cadian;
  const isB = side === "B";
  const flipAttr = isB ? ' transform="translate(240 0) scale(-1 1)"' : "";
  return `<svg class="portrait-svg doodle-svg" viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${entry.bubble} doodle">
    ${notebookBg()}
    <g${flipAttr}>
      ${entry.draw()}
    </g>
    ${speechBubble(entry.bubble, side)}
    <rect x="2" y="2" width="236" height="236" fill="none" stroke="${INK}" stroke-width="4" rx="4"/>
  </svg>`;
}
