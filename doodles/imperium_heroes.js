// Iconic Imperium hero napkin-doodle SVGs (idle + KO states).
// Zero <text> elements inside artwork so Side B horizontal flips stay crisp.

import { INK, PAPER, groundShadow, xEye, spiralEye, bandaid, star, dizzyOrbit, bump, sweatDrop } from "./core.js";

const sly_marbo = {
  idleBubble: "AAAAAAAAAAAA!!",
  koBubble: "AAAA... OW.",
  victoryBubble: "AAAH!! WIN!",
  idleDraw: () => `
    ${groundShadow(106, 232, 66, 8)}

    <!-- tiny exploding fern leaf behind Sly on the left (zero text) -->
    <g>
      <!-- little comic explosion starburst behind fern -->
      <polygon points="44,82 52,96 68,86 60,104 76,108 60,118 68,132 50,124 44,140 36,122 18,128 28,112 16,100 34,100 30,84 42,96"
        fill="#FF7A24" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="44,94 49,104 59,99 54,109 63,113 52,117 55,126 45,120 41,128 38,118 28,120 34,111 28,104 38,105"
        fill="#FFE066"/>
      <!-- flying smoke puff circles -->
      <circle cx="24" cy="84" r="6" fill="#C9C2B6" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="62" cy="76" r="4.5" fill="#DFD9CD" stroke="${INK}" stroke-width="1.5"/>
      <!-- cute exploding jungle fern stem + jagged fronds -->
      <path d="M40,226 Q34,186 42,146" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M40,226 Q34,186 42,146" fill="none" stroke="#4F9648" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M38,204 Q16,196 14,184 Q28,186 40,196 Z" fill="#58A352" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M39,184 Q18,174 16,160 Q32,164 41,176 Z" fill="#6BB85C" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M42,190 Q60,180 62,168 Q50,170 40,182 Z" fill="#4F9648" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- blasted airborne fern leaf fragment -->
      <path d="M22,138 Q12,130 10,120 Q22,122 28,132 Z" fill="#6BB85C" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M58,144 Q68,134 72,124 Q60,128 54,138 Z" fill="#58A352" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- tiny fern sprig on right floor -->
      <path d="M168,230 Q176,208 188,198 Q186,214 176,226 Z" fill="#58A352" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M168,230 Q162,212 152,204 Q162,208 168,220 Z" fill="#4F9648" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    </g>

    <!-- fluttering red headband tails streaming left -->
    <path d="M68,100 Q44,94 26,108 Q36,116 52,110 L68,108 Z" fill="#C8322B" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M68,106 Q46,114 34,128 Q46,130 58,120 L70,112 Z" fill="#A62520" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>

    <!-- chunky jungle fatigue legs and black combat boots -->
    <g>
      <path d="M74,196 L64,228 H94 L98,200 Z" fill="#5E6E46" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M112,200 L118,228 H146 L134,194 Z" fill="#5E6E46" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M56,220 H94 V233 H52 Q52,222 56,220 Z" fill="#2B2926" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M114,220 H150 Q154,222 154,233 H114 Z" fill="#2B2926" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- camo stripes -->
      <path d="M72,206 Q82,208 86,214 M124,206 Q134,204 138,212" fill="none" stroke="#3F4B2F" stroke-width="3.6" stroke-linecap="round"/>
    </g>

    <!-- ridiculously muscular tanned Flork biceps and shoulders -->
    <g>
      <!-- left flexing arm -->
      <path d="M66,154 Q40,148 38,166 Q36,184 56,186 L72,182 Z" fill="#E8B88C" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M44,158 Q48,150 58,152" fill="none" stroke="#F7D7B5" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="52" cy="176" r="11" fill="#E8B88C" stroke="${INK}" stroke-width="3"/>
      <path d="M46,178 Q52,172 58,176" fill="none" stroke="#C99265" stroke-width="1.8" stroke-linecap="round"/>
      <!-- right muscular arm gripping giant survival knife -->
      <path d="M136,152 Q158,144 168,162 Q166,178 148,180 L132,176 Z" fill="#E8B88C" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M142,154 Q152,148 160,154" fill="none" stroke="#F7D7B5" stroke-width="2.8" stroke-linecap="round"/>
    </g>

    <!-- olive tank-top muscular torso with crossed brass ammo bandolier -->
    <path d="M64,148 Q64,198 70,204 H136 Q142,198 140,148 Z" fill="#E8B88C" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M72,148 L74,200 H132 L134,148 L120,148 Q104,164 88,148 Z" fill="#4D5C3B" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M78,158 Q96,170 124,158" fill="none" stroke="#6B7D52" stroke-width="2.4" stroke-linecap="round"/>
    <!-- diagonal ammo bandolier strap + brass bullets -->
    <path d="M74,150 L134,194" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M74,150 L134,194" stroke="#3F362B" stroke-width="5.2" stroke-linecap="round"/>
    <g fill="#E6B84A" stroke="${INK}" stroke-width="1.2">
      <rect x="80" y="150" width="5" height="11" rx="1.5" transform="rotate(-36 82 155)"/>
      <rect x="92" y="159" width="5" height="11" rx="1.5" transform="rotate(-36 94 164)"/>
      <rect x="104" y="168" width="5" height="11" rx="1.5" transform="rotate(-36 106 173)"/>
      <rect x="116" y="177" width="5" height="11" rx="1.5" transform="rotate(-36 118 182)"/>
    </g>
    <!-- leather belt + pouch -->
    <rect x="68" y="194" width="70" height="10" rx="2" fill="#4A3828" stroke="${INK}" stroke-width="2.6"/>
    <rect x="96" y="193" width="14" height="12" rx="1.5" fill="#C9A045" stroke="${INK}" stroke-width="2"/>
    <rect x="66" y="192" width="14" height="16" rx="2" fill="#5D4834" stroke="${INK}" stroke-width="2"/>
    <!-- tiny shiny dog-tags -->
    <path d="M96,154 V166 M108,154 V164" stroke="#CFD6DC" stroke-width="1.5"/>
    <rect x="93" y="164" width="7" height="10" rx="2" fill="#CFD8E0" stroke="${INK}" stroke-width="1.3" transform="rotate(-10 96 169)"/>

    <!-- screaming Flork commando head with red headband -->
    <g>
      <path d="M70,152 Q66,86 102,82 Q138,86 136,152 Q104,162 70,152 Z" fill="#F0C49A" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <!-- dark spiky hair tuft poking over headband -->
      <path d="M70,96 L64,78 L80,86 L90,72 L100,84 L112,72 L120,86 L136,78 L132,96 Z" fill="#3B2E24" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- bright red commando headband -->
      <path d="M68,96 Q102,89 136,96 L135,110 Q102,103 69,110 Z" fill="#C8322B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M74,99 Q102,93 128,99" fill="none" stroke="#F0645B" stroke-width="2" stroke-linecap="round"/>
      <!-- manic fierce V-brows and tiny popped temple vein -->
      <path d="M78,113 L94,119 M126,113 L110,119" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <path d="M126,104 L122,107 L126,110 M130,104 L132,107 L130,110" fill="none" stroke="#A62520" stroke-width="1.6" stroke-linecap="round"/>
      <!-- wide screaming white eyes with pinpoint pupils -->
      <circle cx="88" cy="122" r="5.8" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
      <circle cx="116" cy="122" r="5.8" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
      <circle cx="89" cy="122" r="2.2" fill="${INK}"/>
      <circle cx="115" cy="122" r="2.2" fill="${INK}"/>
      <!-- gigantic screaming mouth with teeth and tongue -->
      <ellipse cx="102" cy="142" rx="18" ry="16" fill="#6E1813" stroke="${INK}" stroke-width="3"/>
      <path d="M88,132 H116 L114,138 H90 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M90,152 Q102,144 114,152 Q102,160 90,152 Z" fill="#F2798F"/>
      <!-- shout motion lines flanking jaw (NOT text) -->
      <path d="M138,138 L148,134 M139,146 L150,147 M136,154 L145,159" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    </g>

    <!-- hilariously GIANT serrated survival knife held proudly on right -->
    <g transform="translate(174 148) rotate(-26)">
      <!-- meaty clenched fist gripping handle -->
      <rect x="-12" y="20" width="24" height="32" rx="4" fill="#2A2825" stroke="${INK}" stroke-width="3"/>
      <path d="M-12,26 H12 M-12,34 H12 M-12,42 H12" stroke="#5D564E" stroke-width="2"/>
      <circle cx="0" cy="54" r="6" fill="#9AA3AD" stroke="${INK}" stroke-width="2.4"/>
      <rect x="-22" y="13" width="44" height="9" rx="3" fill="#C9A045" stroke="${INK}" stroke-width="2.8"/>
      <!-- enormous Bowie survival blade with sawtooth spine -->
      <path d="M-16,13 L-16,-62 L-8,-54 L-16,-46 L-8,-38 L-16,-30 L-8,-22 L-16,-14 L-8,-6 L-16,2 L-16,13 Z" fill="#BCC6D0" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-15,13 V-68 Q0,-86 14,-90 Q24,-46 18,13 Z" fill="#DCE4EC" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <!-- fuller groove and gleaming blade shine -->
      <line x1="-2" y1="2" x2="-2" y2="-56" stroke="#8C99A6" stroke-width="3" stroke-linecap="round"/>
      <path d="M8,-68 Q13,-34 10,4" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="-10" cy="36" r="10" fill="#E8B88C" stroke="${INK}" stroke-width="2.8"/>
      ${star(18, -76, 6.2, "#FFE066")}
    </g>
  `,
  koDraw: () => `
    ${groundShadow(110, 232, 82, 8)}
    ${dizzyOrbit(84, 70, 34, 7.5)}

    <!-- legs kicking straight up upside down out of jungle bush -->
    <g>
      <path d="M68,154 L54,96 L80,92 L92,152 Z" fill="#5E6E46" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M98,152 L98,90 L122,94 L118,152 Z" fill="#5E6E46" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M46,96 L80,90 L82,102 L48,108 Z" fill="#2B2926" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M96,86 L130,90 L128,102 L94,98 Z" fill="#2B2926" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M60,126 L78,120 M104,124 L118,128" stroke="#3F4B2F" stroke-width="3.4" stroke-linecap="round"/>
    </g>

    <!-- giant survival knife jammed blade-down into the ground on right -->
    <g transform="translate(198 166) rotate(12)">
      <path d="M-12,-4 H12 V54 L0,64 L-12,54 Z" fill="#DCE4EC" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-12,6 L-6,12 L-12,18 L-6,24 L-12,30" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="-19" y="-12" width="38" height="8" rx="2.5" fill="#C9A045" stroke="${INK}" stroke-width="2.6"/>
      <rect x="-8" y="-36" width="16" height="24" rx="3" fill="#2A2825" stroke="${INK}" stroke-width="2.8"/>
      <circle cx="0" cy="-40" r="5" fill="#9AA3AD" stroke="${INK}" stroke-width="2.2"/>
      <!-- sad singed fern leaf drooping on pommel -->
      <path d="M4,-36 Q20,-42 26,-28 Q16,-24 4,-32 Z" fill="#58A352" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    </g>

    <!-- big lush leafy jungle bush hiding Sly's torso -->
    <g>
      <path d="M26,228 Q14,200 32,182 Q24,154 54,148 Q72,126 102,136 Q130,124 150,148 Q182,152 178,184 Q194,202 180,228 Z"
        fill="#3F7D40" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M36,224 Q28,198 48,184 Q42,162 66,156 Q84,138 110,148 Q134,138 148,160 Q170,164 166,192 Q178,210 166,224 Z"
        fill="#58A352"/>
      <!-- crisp leaf lobe highlights -->
      <path d="M52,168 Q62,154 78,162" fill="none" stroke="#85CE72" stroke-width="3" stroke-linecap="round"/>
      <path d="M126,160 Q140,150 152,164" fill="none" stroke="#85CE72" stroke-width="3" stroke-linecap="round"/>
      <path d="M40,206 Q52,194 64,202" fill="none" stroke="#85CE72" stroke-width="2.6" stroke-linecap="round"/>
      <!-- scattered snapped twigs and loose leaves -->
      <path d="M24,138 Q12,130 14,118 Q26,122 30,134 Z" fill="#6BB85C" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M168,128 Q178,118 186,126 Q178,136 166,134 Z" fill="#58A352" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="152" cy="186" r="4" fill="#C8322B" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="56" cy="210" r="3.6" fill="#C8322B" stroke="${INK}" stroke-width="1.4"/>
    </g>

    <!-- Sly's upside-down screaming face poking out bottom-front of bush! -->
    <g transform="translate(106 196) rotate(174)">
      <!-- droopy red headband tail -->
      <path d="M28,-10 Q48,-16 56,-2" fill="none" stroke="#C8322B" stroke-width="6" stroke-linecap="round"/>
      <path d="M-28,24 Q-32,-26 0,-28 Q32,-26 28,24 Q0,32 -28,24 Z" fill="#F0C49A" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- red headband across upside-down forehead -->
      <path d="M-28,-10 Q0,-16 28,-10 L27,2 Q0,-4 -27,2 Z" fill="#C8322B" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- still screaming wide open upside-down mouth! -->
      <ellipse cx="0" cy="20" rx="14" ry="11" fill="#6E1813" stroke="${INK}" stroke-width="2.6"/>
      <path d="M-10,13 H10 L9,18 H-9 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/>
      <!-- dizzy X eyes + shout marks -->
      ${xEye(-12, 8, 4.2)}
      ${xEye(12, 8, 4.2)}
      ${bandaid(14, -14, -22)}
    </g>
    ${star(150, 148, 6.2, "#FFE066")}
    ${sweatDrop(56, 178, 0.72)}
    <path d="M68,184 L58,182 M68,194 L56,196" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `,
};

const bullgryn = {
  idleBubble: "HI MOMMA!",
  koBubble: "OWIE TIME...",
  victoryBubble: "RATIONS PLS!",
  idleDraw: () => `
    ${groundShadow(112, 232, 82, 8)}

    <!-- massive chonky ogre back-armor and stubby heavy boots -->
    <g>
      <rect x="78" y="196" width="32" height="30" rx="4" fill="#5D6B48" stroke="${INK}" stroke-width="3.4"/>
      <rect x="118" y="196" width="32" height="30" rx="4" fill="#5D6B48" stroke="${INK}" stroke-width="3.4"/>
      <path d="M68,220 H112 V233 H68 Z" fill="#2E2B27" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M116,220 H160 V233 H116 Z" fill="#2E2B27" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    </g>

    <!-- wide hulking ogre torso and olive flak breastplate -->
    <path d="M56,204 Q52,116 112,112 Q170,116 168,204 Z" fill="#E6B692" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <!-- heavy shoulder slabs -->
    <path d="M46,158 Q48,118 82,118 L84,160 Z" fill="#687852" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M140,118 Q174,118 178,158 L138,160 Z" fill="#687852" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- olive tank-plate chest armor with chunky yellow rivets -->
    <path d="M66,124 H158 L162,196 H64 Z" fill="#788860" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M72,130 H152 L150,142 H70 Z" fill="#96A87B"/>
    <circle cx="76" cy="134" r="2.8" fill="#E6B84A" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="148" cy="134" r="2.8" fill="#E6B84A" stroke="${INK}" stroke-width="1.2"/>
    <!-- skull-cog/ration buckle belt + hanging leather straps -->
    <rect x="64" y="180" width="98" height="14" rx="2" fill="#4A3828" stroke="${INK}" stroke-width="2.8"/>
    <rect x="104" y="178" width="22" height="18" rx="2" fill="#C9A045" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="115" cy="187" r="4" fill="#4A3828"/>
    <rect x="134" y="180" width="16" height="22" rx="2" fill="#5D4834" stroke="${INK}" stroke-width="2.2"/>

    <!-- big muscular right arm swinging chunky stubby power maul -->
    <g>
      <path d="M168,144 Q192,148 192,168" fill="none" stroke="#E6B692" stroke-width="16" stroke-linecap="round"/>
      <path d="M168,144 Q192,148 192,168" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <g transform="translate(194 146) rotate(18)">
        <!-- stubby thick maul shaft -->
        <rect x="-5" y="-12" width="10" height="48" rx="3" fill="#4A3828" stroke="${INK}" stroke-width="2.8"/>
        <!-- chunky riveted iron maul head + crackling blue power bands -->
        <rect x="-18" y="-50" width="36" height="40" rx="6" fill="#636D75" stroke="${INK}" stroke-width="3.4"/>
        <rect x="-15" y="-42" width="30" height="9" fill="#47E6FF" stroke="${INK}" stroke-width="1.8"/>
        <rect x="-15" y="-27" width="30" height="9" fill="#C9A045" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="-11" cy="-46" r="2.2" fill="#D5DFE8"/>
        <circle cx="11" cy="-46" r="2.2" fill="#D5DFE8"/>
        ${star(20, -40, 5.5, "#B8FAFF")}
      </g>
      <circle cx="192" cy="166" r="10" fill="#E6B692" stroke="${INK}" stroke-width="3"/>
    </g>

    <!-- goofy tiny ogre Flork head with boxy iron respirator mask -->
    <g>
      <path d="M84,126 Q82,78 112,76 Q142,78 140,126 Z" fill="#E6B692" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <!-- cute stubby iron bowl helmet -->
      <path d="M80,98 Q84,72 112,70 Q140,72 144,98 Z" fill="#687852" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M84,92 Q112,86 140,92" fill="none" stroke="#96A87B" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="112" cy="83" r="3" fill="#E6B84A" stroke="${INK}" stroke-width="1.2"/>
      <!-- wide sweet goofy dot eyes peeking above respirator -->
      <circle cx="101" cy="105" r="4.8" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="123" cy="105" r="4.8" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="102" cy="105" r="2.2" fill="${INK}"/>
      <circle cx="122" cy="105" r="2.2" fill="${INK}"/>
      <!-- chunky boxy iron respirator gas-mask -->
      <rect x="88" y="112" width="48" height="24" rx="4" fill="#5B646B" stroke="${INK}" stroke-width="3"/>
      <rect x="98" y="117" width="28" height="14" rx="2" fill="#3B4046" stroke="${INK}" stroke-width="1.8"/>
      <path d="M104,117 V131 M112,117 V131 M120,117 V131" stroke="#8C97A1" stroke-width="2"/>
      <!-- cheek filter canisters -->
      <circle cx="84" cy="124" r="7" fill="#7D878F" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="140" cy="124" r="7" fill="#7D878F" stroke="${INK}" stroke-width="2.4"/>
    </g>

    <!-- HILARIOUSLY OVERSIZED riveted iron slabshield on left -->
    <g transform="translate(52 152) rotate(-5)">
      <path d="M-38,-72 H38 L44,74 H-44 Z" fill="#5C646B" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <!-- beveled iron inner plate and glossy highlight streak -->
      <rect x="-29" y="-62" width="58" height="126" rx="4" fill="#76808A" stroke="${INK}" stroke-width="2.6"/>
      <path d="M-24,-56 L-6,-56 L-24,18 Z" fill="#9AA5B0" opacity="0.7"/>
      <!-- armored mail-slot visor peephole -->
      <rect x="-20" y="-44" width="40" height="12" rx="2" fill="#212426" stroke="${INK}" stroke-width="2.2"/>
      <line x1="0" y1="-44" x2="0" y2="-32" stroke="#5C646B" stroke-width="3"/>
      <!-- chunky warning hazard stripe bar along bottom rim -->
      <rect x="-32" y="46" width="64" height="14" fill="#E6B84A" stroke="${INK}" stroke-width="2.2"/>
      <path d="M-26,60 L-16,46 M-12,60 L-2,46 M2,60 L12,46 M16,60 L26,46" stroke="${INK}" stroke-width="3.6"/>
      <!-- bold X-rivets and tiny dings -->
      <g fill="#B8C2CC" stroke="${INK}" stroke-width="1.5">
        <circle cx="-29" cy="-62" r="3.6"/>
        <circle cx="29" cy="-62" r="3.6"/>
        <circle cx="-30" cy="-10" r="3.6"/>
        <circle cx="30" cy="-10" r="3.6"/>
        <circle cx="-32" cy="34" r="3.6"/>
        <circle cx="32" cy="34" r="3.6"/>
      </g>
      <!-- cute tiny red wax purity seal -->
      <path d="M22,-18 L18,6 L24,2 L29,8 L29,-18 Z" fill="#F2EAD5" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="25" cy="-18" r="4.8" fill="#C8322B" stroke="${INK}" stroke-width="1.6"/>
      <!-- dent cross-scratch -->
      <path d="M-16,6 L-4,16 M-8,4 L-14,18" stroke="#3F454A" stroke-width="2.2" stroke-linecap="round"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(116, 232, 86, 8)}
    ${dizzyOrbit(118, 73, 38, 7)}

    <!-- dropped stubby brute maul lying flat on right ground -->
    <g transform="translate(198 214) rotate(68)">
      <rect x="-4" y="-8" width="8" height="36" rx="2" fill="#4A3828" stroke="${INK}" stroke-width="2.6"/>
      <rect x="-15" y="-38" width="30" height="32" rx="5" fill="#636D75" stroke="${INK}" stroke-width="3"/>
      <rect x="-12" y="-30" width="24" height="7" fill="#5D9AA3" stroke="${INK}" stroke-width="1.5"/>
    </g>
    <!-- popped loose rivet bouncing left -->
    <circle cx="26" cy="222" r="4.5" fill="#B8C2CC" stroke="${INK}" stroke-width="2"/>
    <path d="M36,214 Q42,202 48,210" fill="none" stroke="#8C8375" stroke-width="1.8" stroke-dasharray="3 3"/>

    <!-- big pink cartoon bump popping right off Bullgryn's helmet! -->
    ${bump(118, 82, 14, 11)}
    <path d="M113,77 Q118,73 122,77" fill="none" stroke="#F7B7AC" stroke-width="2.2" stroke-linecap="round"/>

    <!-- tiny Bullgryn helmet and X-eyes peeking nervously OVER top rim of slabshield! -->
    <g>
      <path d="M88,128 Q86,88 118,86 Q150,88 148,128 Z" fill="#E6B692" stroke="${INK}" stroke-width="3.4"/>
      <path d="M84,104 Q88,82 118,80 Q148,82 152,104 Z" fill="#687852" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M88,98 Q118,92 148,98" fill="none" stroke="#96A87B" stroke-width="3" stroke-linecap="round"/>
      ${xEye(104, 112, 5.2)}
      ${xEye(132, 112, 5.2)}
      ${sweatDrop(164, 96, 0.78)}
    </g>

    <!-- massive flat riveted iron slabshield standing upright as hiding wall -->
    <g transform="translate(118 176) rotate(-2)">
      <path d="M-76,-56 H76 L80,54 H-80 Z" fill="#5C646B" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="-66" y="-46" width="132" height="90" rx="5" fill="#76808A" stroke="${INK}" stroke-width="2.8"/>
      <path d="M-60,-40 L-16,-40 L-58,34 Z" fill="#9AA5B0" opacity="0.55"/>
      <!-- dark soot scorch mark + dent lines -->
      <ellipse cx="-26" cy="-6" rx="22" ry="18" fill="#464B4F" opacity="0.72"/>
      <path d="M-38,-14 L-14,4 M-18,-18 L-34,6" stroke="#2F3336" stroke-width="2.4" stroke-linecap="round"/>
      <!-- armored peep-slit -->
      <rect x="-32" y="-34" width="64" height="10" rx="2" fill="#212426" stroke="${INK}" stroke-width="2.2"/>
      <!-- hazard stripe along bottom -->
      <rect x="-68" y="30" width="136" height="14" fill="#E6B84A" stroke="${INK}" stroke-width="2.2"/>
      <path d="M-56,44 L-44,30 M-32,44 L-20,30 M-8,44 L4,30 M16,44 L28,30 M40,44 L52,30" stroke="${INK}" stroke-width="3.8"/>
      <!-- chunky rivets -->
      <g fill="#B8C2CC" stroke="${INK}" stroke-width="1.6">
        <circle cx="-64" cy="-46" r="4"/>
        <circle cx="64" cy="-46" r="4"/>
        <circle cx="-66" cy="20" r="4"/>
        <circle cx="66" cy="20" r="4"/>
      </g>
      ${bandaid(34, -4, -18)}
      <!-- stubby big ogre fingers gripping top rim of shield! -->
      <g fill="#E6B692" stroke="${INK}" stroke-width="2.6">
        <rect x="-56" y="-62" width="12" height="16" rx="5"/>
        <rect x="-44" y="-62" width="12" height="16" rx="5"/>
        <rect x="32" y="-62" width="12" height="16" rx="5"/>
        <rect x="44" y="-62" width="12" height="16" rx="5"/>
      </g>
    </g>
    <!-- tiny stray white puff from impact -->
    <circle cx="52" cy="112" r="5" fill="#DFD9CD" stroke="${INK}" stroke-width="1.5"/>
  `,
};

const eversor = {
  idleBubble: "WRYYYYYYYY!",
  koBubble: "CRASHING...",
  victoryBubble: "NEED MORE!",
  idleDraw: () => `
    ${groundShadow(112, 232, 46, 6)}

    <!-- leaping speed lines and cartoon dust bursts underneath airborne boots -->
    <g stroke="#7D766A" stroke-width="2.4" stroke-linecap="round">
      <line x1="68" y1="224" x2="54" y2="208"/>
      <line x1="94" y1="228" x2="86" y2="212"/>
      <line x1="128" y1="226" x2="136" y2="210"/>
      <line x1="156" y1="218" x2="168" y2="202"/>
    </g>

    <!-- backpack glowing NEON green and red stim-injector tanks -->
    <g>
      <rect x="64" y="102" width="18" height="36" rx="5" fill="#2A2D33" stroke="${INK}" stroke-width="3"/>
      <rect x="68" y="108" width="10" height="24" rx="3" fill="#4DFF5B" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="73" cy="115" r="2.2" fill="#FFFFFF"/>
      <rect x="122" y="102" width="18" height="36" rx="5" fill="#2A2D33" stroke="${INK}" stroke-width="3"/>
      <rect x="126" y="108" width="10" height="24" rx="3" fill="#FF3B47" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="131" cy="116" r="2.2" fill="#FFFFFF"/>
      <!-- looping glowing stim-tubes shooting wildly around shoulders -->
      <path d="M68,104 Q40,78 66,76 Q82,74 88,92" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <path d="M68,104 Q40,78 66,76 Q82,74 88,92" fill="none" stroke="#4DFF5B" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M134,104 Q160,82 140,86 Q128,88 122,102" fill="none" stroke="${INK}" stroke-width="6.8" stroke-linecap="round"/>
      <path d="M134,104 Q160,82 140,86 Q128,88 122,102" fill="none" stroke="#FF3B47" stroke-width="3.2" stroke-linecap="round"/>
    </g>

    <!-- dynamic splayed leaping black synskin body and boots -->
    <g transform="rotate(-10 106 150)">
      <path d="M84,164 L54,202 L68,208 L98,176 Z" fill="#2B2E35" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M114,174 L148,198 L156,184 L126,162 Z" fill="#2B2E35" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M46,196 L68,204 L62,216 L40,208 Z" fill="#181A1F" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M148,178 L166,190 L158,202 L140,190 Z" fill="#181A1F" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- sleek torso -->
      <path d="M82,116 Q104,108 126,116 L122,174 H84 Z" fill="#2B2E35" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M90,122 Q100,118 104,158 L92,162 Z" fill="#49505C"/>
      <!-- glowing neon stim-tubes snaking across chest -->
      <path d="M84,132 Q104,150 124,128" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M84,132 Q104,150 124,128" fill="none" stroke="#4DFF5B" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M86,154 Q104,136 122,158" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M86,154 Q104,136 122,158" fill="none" stroke="#FF3B47" stroke-width="2.8" stroke-linecap="round"/>
      <rect x="82" y="164" width="42" height="9" rx="2" fill="#B82B27" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="103" cy="168" r="4" fill="#E6B84A" stroke="${INK}" stroke-width="1.4"/>
    </g>

    <!-- LEFT ARM: glowing toxic neuro-gauntlet claw slashing wildly -->
    <g>
      <path d="M84,130 Q54,124 44,142" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
      <path d="M84,130 Q54,124 44,142" fill="none" stroke="#2B2E35" stroke-width="5.6" stroke-linecap="round"/>
      <path d="M62,126 Q52,114 44,132" fill="none" stroke="#4DFF5B" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="44" cy="142" r="9.5" fill="#3B4048" stroke="${INK}" stroke-width="2.8"/>
      <!-- 4 curved glowing toxic talons -->
      <path d="M38,136 Q18,120 14,136" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M38,136 Q18,120 14,136" fill="none" stroke="#4DFF5B" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M36,143 Q14,138 14,154" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M36,143 Q14,138 14,154" fill="none" stroke="#4DFF5B" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M40,150 Q22,158 24,170" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round"/>
      <path d="M40,150 Q22,158 24,170" fill="none" stroke="#4DFF5B" stroke-width="2" stroke-linecap="round"/>
    </g>

    <!-- RIGHT ARM: crackling executioner power sword thrusting right -->
    <g>
      <path d="M126,126 Q150,118 164,126" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
      <path d="M126,126 Q150,118 164,126" fill="none" stroke="#2B2E35" stroke-width="5.6" stroke-linecap="round"/>
      <g transform="translate(174 114) rotate(56)">
        <rect x="-4" y="14" width="8" height="22" rx="2" fill="#B82B27" stroke="${INK}" stroke-width="2.4"/>
        <rect x="-14" y="8" width="28" height="7" rx="2" fill="#4DFF5B" stroke="${INK}" stroke-width="2"/>
        <polygon points="-8,8 8,8 4,-56 0,-68 -4,-56" fill="#B8F3FF" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
        <line x1="0" y1="6" x2="0" y2="-56" stroke="#FFFFFF" stroke-width="2.6"/>
        <path d="M-8,-12 L-14,-24 L-5,-34 M8,-20 L14,-34 L5,-44" fill="none" stroke="#47E6FF" stroke-width="2" stroke-linecap="round"/>
      </g>
      <circle cx="164" cy="126" r="8" fill="#3B4048" stroke="${INK}" stroke-width="2.6"/>
    </g>

    <!-- manic grimacing skull-mask head -->
    <g transform="translate(100 100) rotate(-6)">
      <path d="M-24,4 Q-26,-28 0,-30 Q26,-28 24,4 L18,22 Q0,28 -18,22 Z" fill="#F5F0E1" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M-18,-20 Q0,-26 18,-18" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>
      <!-- deep crazy eye sockets with glowing red manic pinpoint eyes -->
      <ellipse cx="-10" cy="-6" rx="8" ry="9" fill="#1A1817"/>
      <ellipse cx="10" cy="-6" rx="8" ry="9" fill="#1A1817"/>
      <circle cx="-9" cy="-6" r="3" fill="#FF3B47"/>
      <circle cx="9" cy="-6" r="3" fill="#FF3B47"/>
      <!-- tiny nose triangle -->
      <polygon points="0,0 -3,7 3,7" fill="#1A1817"/>
      <!-- huge toothy unhinged grin stretching ear-to-ear -->
      <path d="M-18,12 Q0,24 18,12 Q16,22 0,24 Q-16,22 -18,12 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
      <path d="M-12,15 V22 M-6,17 V24 M0,17 V24 M6,17 V24 M12,15 V22" stroke="${INK}" stroke-width="1.8"/>
    </g>

    <!-- neon green and red stim-droplets flying off in manic frenzy -->
    <circle cx="34" cy="96" r="3.5" fill="#4DFF5B" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="158" cy="74" r="3.2" fill="#FF3B47" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="52" cy="186" r="3" fill="#FF3B47" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="192" cy="158" r="3.6" fill="#4DFF5B" stroke="${INK}" stroke-width="1.3"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 232, 96, 8)}

    <!-- spilled glowing NEON green and red caffeine-crash puddle -->
    <path d="M18,224 Q14,202 52,198 Q88,186 138,196 Q190,192 220,210 Q230,228 186,232 Q112,238 42,232 Z"
      fill="#4DFF5B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M116,216 Q132,200 174,206 Q204,212 192,226 Q152,234 116,216 Z"
      fill="#FF3B47" opacity="0.88"/>
    <circle cx="48" cy="218" r="5" fill="#A8FFAE" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="182" cy="220" r="4" fill="#FF9AA0" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="144" cy="204" r="3.5" fill="#FFFFFF" opacity="0.7"/>

    <!-- shaky jittery caffeine-crash vibration brackets around puddle! -->
    <path d="M24,186 Q14,196 22,208 M218,184 Q228,196 220,206 M46,162 Q58,154 70,162 M136,154 Q146,144 156,152"
      fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>

    <!-- melted slumped black synskin puddle body + floppy noodle limbs -->
    <path d="M36,216 Q38,182 88,176 Q142,172 178,202 Q188,222 146,226 Q66,228 36,216 Z"
      fill="#2B2E35" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M52,196 Q74,186 112,186" fill="none" stroke="#49505C" stroke-width="3" stroke-linecap="round"/>
    <!-- snapped stim-tubes drooping limp over puddle -->
    <path d="M130,192 Q156,184 168,208" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M130,192 Q156,184 168,208" fill="none" stroke="#FF3B47" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M62,200 Q44,210 34,196" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M62,200 Q44,210 34,196" fill="none" stroke="#4DFF5B" stroke-width="2.6" stroke-linecap="round"/>
    <!-- limp flopped boot poking left -->
    <path d="M18,202 L40,196 L44,208 L22,216 Z" fill="#181A1F" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    ${bandaid(136, 198, -24)}

    <!-- snapped stim needle syringe broken cleanly in two on right! -->
    <g>
      <g transform="translate(178 168) rotate(-32)">
        <rect x="-26" y="-8" width="32" height="16" rx="3" fill="#EAF7EC" stroke="${INK}" stroke-width="2.6"/>
        <rect x="-22" y="-5" width="16" height="10" fill="#4DFF5B"/>
        <rect x="-38" y="-3" width="12" height="6" fill="#9AA3AD" stroke="${INK}" stroke-width="2"/>
        <line x1="-38" y1="-9" x2="-38" y2="9" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
        <!-- jagged snapped break edge -->
        <polygon points="6,-8 12,-2 6,2 11,8 6,8" fill="#EAF7EC" stroke="${INK}" stroke-width="2"/>
      </g>
      <!-- snapped-off bent steel needle tip falling down -->
      <path d="M196,174 L212,188 L226,184" fill="none" stroke="#9AA3AD" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M196,174 L212,188 L226,184" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="192" cy="186" r="3" fill="#4DFF5B" stroke="${INK}" stroke-width="1.2"/>
    </g>

    <!-- curling grey smoke rising from BOTH skull eye sockets! -->
    <path d="M84,158 Q70,136 82,114 Q92,96 76,76" fill="none" stroke="#7A736A" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M108,158 Q122,138 112,116 Q102,98 118,80" fill="none" stroke="#918A80" stroke-width="2.8" stroke-linecap="round"/>

    <!-- melted crashed skull-mask with smoking red X-eyes -->
    <g transform="translate(96 174) rotate(-8)">
      <path d="M-26,6 Q-28,-24 0,-26 Q28,-24 26,6 L20,20 Q0,26 -20,20 Z" fill="#EFEAD9" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <!-- hairline crack across skull forehead -->
      <path d="M2,-25 L-4,-15 L2,-9" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="-11" cy="-4" rx="8.5" ry="9" fill="#1A1817"/>
      <ellipse cx="11" cy="-4" rx="8.5" ry="9" fill="#1A1817"/>
      ${xEye(-11, -4, 4.4, "#FF3B47")}
      ${xEye(11, -4, 4.4, "#FF3B47")}
      <!-- wobbly exhausted jaw teeth -->
      <path d="M-15,12 Q-8,8 0,13 Q8,18 15,11" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    </g>
    ${star(58, 128, 6.2, "#FFE066")}
    ${star(140, 126, 5.2, "#FF9F43")}
  `,
};

const thunderwolf = {
  idleBubble: "AWOOOOOOO!",
  koBubble: "BAD DOGGY!",
  victoryBubble: "GOOD BOY!",
  idleDraw: () => `
    ${groundShadow(116, 232, 92, 8)}

    <!-- fluffy shaggy blue-grey wolf tail curling behind left -->
    <path d="M46,164 Q16,144 20,120 Q36,128 42,146 Q46,136 56,148 Z" fill="#758594" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M22,126 Q30,132 36,144" fill="none" stroke="#D6DEE6" stroke-width="3.6" stroke-linecap="round"/>

    <!-- giant bounding armored wolf hind legs -->
    <path d="M46,184 L28,224 L46,230 L68,196 Z" fill="#52606E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M138,188 L156,228 L174,224 L158,182 Z" fill="#52606E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>

    <!-- chunky Space Viking rider perched in saddle! -->
    <g>
      <!-- fluffy brown wolf-pelt cloak draping back -->
      <path d="M68,128 Q46,138 42,164 Q58,158 72,158 Z" fill="#9E8B74" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- Viking round shield strapped to back -->
      <circle cx="62" cy="126" r="16" fill="#E6B84A" stroke="${INK}" stroke-width="2.8"/>
      <path d="M62,110 A16,16 0 0,1 62,142 Z" fill="#B82B27" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="62" cy="126" r="5" fill="#C4CFD9" stroke="${INK}" stroke-width="1.6"/>
      <!-- Fenrisian blue-grey Space Marine torso and pauldrons -->
      <path d="M74,116 Q104,110 128,118 L126,162 H74 Z" fill="#5E7F9E" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M62,144 Q64,116 88,118 L90,146 Z" fill="#5E7F9E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M65,142 Q67,121 86,122" fill="none" stroke="#E6B84A" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M114,118 Q138,116 142,144 L112,146 Z" fill="#5E7F9E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M116,122 Q135,121 138,142" fill="none" stroke="#E6B84A" stroke-width="4.2" stroke-linecap="round"/>
      <!-- bearded Viking head with braided ginger hair! -->
      <path d="M74,104 Q72,72 100,70 Q126,72 126,104 Z" fill="#F0C49A" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- bushy braided ginger Viking hair and browband -->
      <path d="M72,90 Q74,66 100,66 Q126,66 128,90 Z" fill="#D9822B" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M74,84 H126" stroke="#8C99A6" stroke-width="4.5" stroke-linecap="round"/>
      <!-- goofy flying Viking side-braid -->
      <path d="M76,88 Q62,92 56,108" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M76,88 Q62,92 56,108" fill="none" stroke="#D9822B" stroke-width="3.4" stroke-linecap="round"/>
      <!-- angry cheerful eyes -->
      <path d="M84,92 L95,95 M116,92 L105,95" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="91" cy="99" r="2.8" fill="${INK}"/>
      <circle cx="109" cy="99" r="2.8" fill="${INK}"/>
      <!-- majestic bushy orange beard with tiny brass beads -->
      <path d="M76,104 Q100,98 124,104 L120,128 Q108,136 100,144 Q92,136 80,128 Z" fill="#D9822B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M90,108 Q100,116 110,108" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="94" cy="134" r="3" fill="#E6B84A" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="106" cy="134" r="3" fill="#E6B84A" stroke="${INK}" stroke-width="1.2"/>
      <!-- right arm wielding big glowing FROST HAMMER (stays below y=62!) -->
      <path d="M134,132 Q156,126 164,116" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <path d="M134,132 Q156,126 164,116" fill="none" stroke="#5E7F9E" stroke-width="5" stroke-linecap="round"/>
      <g transform="translate(172 102) rotate(32)">
        <rect x="-4" y="-12" width="8" height="44" rx="2.5" fill="#8C2222" stroke="${INK}" stroke-width="2.6"/>
        <rect x="-20" y="-34" width="40" height="26" rx="5" fill="#7BF0FF" stroke="${INK}" stroke-width="3.2"/>
        <rect x="-15" y="-30" width="30" height="6" fill="#FFFFFF" opacity="0.8"/>
        <rect x="-20" y="-24" width="40" height="5" fill="#5E7F9E" opacity="0.5"/>
        ${star(22, -26, 5.2, "#E0FCFF")}
      </g>
      <circle cx="164" cy="116" r="7" fill="#5E7F9E" stroke="${INK}" stroke-width="2.4"/>
    </g>

    <!-- GIANT goofy armored blue-grey Thunderwolf body -->
    <g>
      <path d="M40,178 Q46,144 106,146 Q160,144 176,178 Q168,202 110,204 Q54,204 40,178 Z" fill="#758594" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <!-- saddle strap and rune barding plate -->
      <rect x="82" y="146" width="46" height="42" rx="4" fill="#4A3828" stroke="${INK}" stroke-width="2.8"/>
      <path d="M90,152 H120 L114,180 H96 Z" fill="#E6B84A" stroke="${INK}" stroke-width="2"/>
      <!-- front armored paw legs -->
      <path d="M62,190 L56,228 H78 L84,194 Z" fill="#758594" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M126,188 L134,228 H156 L146,188 Z" fill="#758594" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- iron chest armor barding + gold rim -->
      <path d="M132,148 Q168,144 182,174 L152,192 L128,176 Z" fill="#5E7F9E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M136,154 Q162,152 174,172" fill="none" stroke="#E6B84A" stroke-width="4" stroke-linecap="round"/>
      <!-- fluffy shaggy wolf neck ruff -->
      <path d="M142,144 L156,124 L172,138 L184,132 L182,156 L190,172 L166,188 L148,174 Z" fill="#D6DEE6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>

      <!-- goofy wide-eyed giant wolf head + happy panting tongue! -->
      <path d="M158,148 L156,118 L174,132 L192,118 L194,142 L222,154 Q226,170 202,174 L164,176 Z" fill="#758594" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <!-- goofy bright wide mismatched eyes -->
      <circle cx="174" cy="148" r="8" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="192" cy="146" r="6.5" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="176" cy="148" r="3" fill="${INK}"/>
      <circle cx="191" cy="147" r="2.2" fill="${INK}"/>
      <!-- big wet black wolf nose + goofy fang grin + pink lolling tongue -->
      <ellipse cx="220" cy="156" rx="6.5" ry="5" fill="#22201D"/>
      <path d="M180,172 Q204,186 218,166" fill="#6E1813" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="196,172 200,179 204,171" fill="#FFFFFF" stroke="${INK}" stroke-width="1"/>
      <polygon points="208,169 211,176 214,167" fill="#FFFFFF" stroke="${INK}" stroke-width="1"/>
      <path d="M198,176 Q208,194 216,184 Q218,176 206,174 Z" fill="#F2798F" stroke="${INK}" stroke-width="2"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(112, 232, 92, 8)}
    ${dizzyOrbit(94, 78, 38, 8)}

    <!-- dropped frost hammer and melting ice puddle on right -->
    <ellipse cx="198" cy="224" rx="28" ry="6" fill="#B8F3FF" opacity="0.65"/>
    <g transform="translate(198 206) rotate(74)">
      <rect x="-4" y="-8" width="8" height="36" rx="2" fill="#8C2222" stroke="${INK}" stroke-width="2.6"/>
      <rect x="-18" y="-30" width="36" height="22" rx="4" fill="#8FE8F5" stroke="${INK}" stroke-width="2.8"/>
    </g>

    <!-- Viking armored boots sticking out left of furry heap! -->
    <g transform="translate(36 186) rotate(-24)">
      <rect x="-14" y="-12" width="26" height="16" rx="4" fill="#5E7F9E" stroke="${INK}" stroke-width="3"/>
      <rect x="-24" y="-14" width="12" height="22" rx="3" fill="#3B5369" stroke="${INK}" stroke-width="2.8"/>
    </g>
    <g transform="translate(46 214) rotate(16)">
      <rect x="-14" y="-10" width="26" height="16" rx="4" fill="#5E7F9E" stroke="${INK}" stroke-width="3"/>
      <rect x="-24" y="-12" width="12" height="22" rx="3" fill="#3B5369" stroke="${INK}" stroke-width="2.8"/>
    </g>

    <!-- GIANT TANGLED FURRY HEAP (wolf rolled upside-down and Viking mixed inside!) -->
    <g>
      <path d="M46,210 Q32,164 66,138 Q88,108 134,126 Q180,122 188,166 Q198,214 156,226 Q90,236 46,210 Z"
        fill="#758594" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M62,158 Q74,142 98,150 M138,144 Q158,136 170,156 M66,204 Q92,216 118,206" fill="none" stroke="#D6DEE6" stroke-width="4.2" stroke-linecap="round"/>

      <!-- FOUR shaggy wolf paws sticking comically askew in the air! -->
      <path d="M56,144 L38,108 L54,104 L74,136 Z" fill="#52606E" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M128,128 L124,90 L142,92 L148,126 Z" fill="#758594" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M158,138 L182,108 L194,120 L170,148 Z" fill="#52606E" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>

      <!-- crooked Viking round shield wedged in the fur -->
      <g transform="translate(116 198) rotate(22)">
        <circle cx="0" cy="0" r="18" fill="#E6B84A" stroke="${INK}" stroke-width="2.8"/>
        <path d="M0,-18 A18,18 0 0,1 0,18 Z" fill="#B82B27" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="0" cy="0" r="5" fill="#C4CFD9" stroke="${INK}" stroke-width="1.6"/>
      </g>

      <!-- Viking dizzy face + crooked ginger braid poking right out the TOP of the heap! -->
      ${bump(102, 102, 13, 10)}
      <g transform="translate(96 146) rotate(-14)">
        <path d="M-24,6 Q-24,-24 0,-26 Q24,-24 24,6 Z" fill="#F0C49A" stroke="${INK}" stroke-width="3.2"/>
        <!-- ginger hair + hilariously crooked sticking-up braid with bandaid -->
        <path d="M-26,-6 Q-24,-28 0,-28 Q24,-28 26,-6 Z" fill="#D9822B" stroke="${INK}" stroke-width="2.6"/>
        <path d="M-22,-18 Q-44,-34 -50,-14" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M-22,-18 Q-44,-34 -50,-14" fill="none" stroke="#D9822B" stroke-width="4" stroke-linecap="round"/>
        ${bandaid(-36, -24, 18)}
        ${xEye(-9, -2, 4.4)}
        ${xEye(11, -2, 4.4)}
        <!-- squished tangled beard tuft -->
        <path d="M-22,8 Q0,4 22,8 Q16,24 0,28 Q-16,24 -22,8 Z" fill="#D9822B" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      </g>

      <!-- wolf upside-down goofy dizzy head peeking out right side + giant lolling pink tongue! -->
      <g transform="translate(154 182) rotate(16)">
        <path d="M-22,-18 L24,-10 L26,20 Q0,30 -24,18 Z" fill="#758594" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <ellipse cx="22" cy="10" rx="5.5" ry="4.5" fill="#22201D"/>
        ${spiralEye(-6, -2, 5.2)}
        ${spiralEye(10, 0, 4.8)}
        <!-- HUGE bright pink goofy tongue lolling right out onto the ground! -->
        <path d="M12,18 Q28,36 22,46 Q12,50 6,32 Z" fill="#F2798F" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <line x1="12" y1="24" x2="18" y2="38" stroke="#CC586F" stroke-width="1.6" stroke-linecap="round"/>
      </g>
    </g>

    <!-- stray floating fur tufts -->
    <path d="M40,164 L32,160 L38,154" fill="none" stroke="#758594" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M204,140 L214,134 L208,128" fill="none" stroke="#D6DEE6" stroke-width="2.6" stroke-linecap="round"/>
    ${star(158, 108, 5.5, "#FFE066")}
  `,
};

const sanguinary_guard = {
  idleBubble: "LOOK AT ABS",
  koBubble: "NOT THE WINGS",
  victoryBubble: "SO FABULOUS!",
  idleDraw: () => `
    ${groundShadow(106, 232, 68, 8)}

    <!-- HUGE sweeping crisp white feathered angelic wings (top-right kept clear below y=62!) -->
    <g>
      <!-- left angelic wing -->
      <path d="M84,128 Q48,74 14,72 Q26,96 14,114 Q36,118 20,136 Q42,138 28,156 Q52,156 42,174 Q68,166 86,154 Z"
        fill="#FFFFFF" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M24,84 Q50,96 76,128 M26,118 Q52,126 76,140 M36,142 Q58,144 78,150"
        fill="none" stroke="#CFD9E2" stroke-width="2.6" stroke-linecap="round"/>
      <!-- right angelic wing (sweeping outward safely below y=66!) -->
      <path d="M122,128 Q162,72 204,70 Q190,94 206,110 Q182,118 198,136 Q174,138 186,156 Q160,154 166,174 Q140,164 120,152 Z"
        fill="#FFFFFF" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M192,82 Q164,96 132,128 M192,116 Q164,126 132,140 M180,142 Q156,144 130,150"
        fill="none" stroke="#CFD9E2" stroke-width="2.6" stroke-linecap="round"/>
    </g>

    <!-- ornate golden spiky iron halo crown behind head (kept y >= 64) -->
    <g>
      <circle cx="102" cy="96" r="28" fill="none" stroke="${INK}" stroke-width="5.6"/>
      <circle cx="102" cy="96" r="28" fill="none" stroke="#F0C654" stroke-width="2.8"/>
      <path d="M102,68 V61 M82,76 L76,70 M122,76 L128,70 M74,94 H67 M130,94 H137"
        stroke="#F0C654" stroke-width="3.4" stroke-linecap="round"/>
    </g>

    <!-- gleaming golden greaves and heroic boots -->
    <g>
      <rect x="74" y="188" width="24" height="40" rx="4" fill="#E0B136" stroke="${INK}" stroke-width="3.2"/>
      <rect x="66" y="220" width="34" height="13" rx="3" fill="#B8861B" stroke="${INK}" stroke-width="3"/>
      <rect x="108" y="188" width="24" height="40" rx="4" fill="#E0B136" stroke="${INK}" stroke-width="3.2"/>
      <rect x="106" y="220" width="34" height="13" rx="3" fill="#B8861B" stroke="${INK}" stroke-width="3"/>
      <path d="M86,198 Q82,208 86,214 Q90,208 86,198 Z" fill="#C8322B" stroke="${INK}" stroke-width="1.2"/>
      <path d="M120,198 Q116,208 120,214 Q124,208 120,198 Z" fill="#C8322B" stroke="${INK}" stroke-width="1.2"/>
    </g>

    <!-- gleaming golden pauldrons + SCULPTED ABS BREASTPLATE! -->
    <g>
      <path d="M46,164 Q48,124 80,124 L82,166 Z" fill="#F0C654" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M52,158 Q54,132 76,130" fill="none" stroke="#FFF4B8" stroke-width="4" stroke-linecap="round"/>
      <path d="M126,124 Q158,124 160,164 L124,166 Z" fill="#F0C654" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M130,130 Q152,132 154,158" fill="none" stroke="#FFF4B8" stroke-width="4" stroke-linecap="round"/>

      <!-- sculpted golden torso shell -->
      <path d="M72,126 H134 L132,196 H74 Z" fill="#E8B93D" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <!-- shiny sculpted pecs -->
      <path d="M76,134 Q90,148 103,144 Q116,148 130,134" fill="#FFF0A6" opacity="0.55"/>
      <path d="M78,144 Q90,152 103,145 Q116,152 128,144" fill="none" stroke="#8C620D" stroke-width="2.4" stroke-linecap="round"/>
      <!-- hilariously crisp SCULPTED GOLDEN 6-PACK ABS! -->
      <line x1="103" y1="145" x2="103" y2="184" stroke="#8C620D" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M88,154 Q96,158 103,154 Q110,158 118,154" fill="none" stroke="#8C620D" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M88,166 Q96,170 103,166 Q110,170 118,166" fill="none" stroke="#8C620D" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M90,178 Q96,182 103,178 Q110,182 116,178" fill="none" stroke="#8C620D" stroke-width="2.2" stroke-linecap="round"/>
      <!-- crimson loin tabard with tiny gold blood drop -->
      <path d="M90,192 H116 L118,224 L103,230 L88,224 Z" fill="#B82B27" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M103,202 Q98,212 103,218 Q108,212 103,202 Z" fill="#F0C654" stroke="${INK}" stroke-width="1.4"/>
      <rect x="74" y="186" width="58" height="9" rx="2" fill="#B8861B" stroke="${INK}" stroke-width="2.2"/>
      <!-- blinding sparkles twinkling straight off those golden abs! -->
      ${star(86, 160, 5.2, "#FFFFFF")}
      ${star(120, 174, 4.4, "#FFF7B8")}
    </g>

    <!-- glowing sky-blue Encarmine power sword wielded dramatically right -->
    <g>
      <path d="M148,148 Q168,152 176,142" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <path d="M148,148 Q168,152 176,142" fill="none" stroke="#E8B93D" stroke-width="5" stroke-linecap="round"/>
      <g transform="translate(188 124) rotate(24)">
        <rect x="-4" y="14" width="8" height="22" rx="2" fill="#8C2222" stroke="${INK}" stroke-width="2.4"/>
        <path d="M-18,12 L0,4 L18,12 L10,16 H-10 Z" fill="#F0C654" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="-7,10 7,10 4,-54 0,-66 -4,-54" fill="#4FE3FF" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
        <line x1="0" y1="8" x2="0" y2="-52" stroke="#FFFFFF" stroke-width="2.8"/>
        ${star(12, -40, 5, "#FFFFFF")}
      </g>
      <circle cx="176" cy="142" r="7.5" fill="#F0C654" stroke="${INK}" stroke-width="2.4"/>
    </g>

    <!-- serene smug golden angelic vampire death-mask helm -->
    <g>
      <path d="M80,124 Q80,78 103,76 Q126,78 126,124 Q103,134 80,124 Z" fill="#F0C654" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M86,102 Q88,82 102,80 Q96,92 94,112 Z" fill="#FFF4B8"/>
      <!-- crimson teardrop forehead gem -->
      <path d="M103,80 Q99,88 103,92 Q107,88 103,80 Z" fill="#C8322B" stroke="${INK}" stroke-width="1.4"/>
      <!-- proud smug angular lenses + subtle vampire fang smirk -->
      <path d="M86,101 L99,105 L88,108 Z" fill="#181A1C"/>
      <path d="M120,101 L107,105 L118,108 Z" fill="#181A1C"/>
      <path d="M94,118 Q103,124 114,117" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <polygon points="97,120 99,124 101,120" fill="#FFFFFF" stroke="${INK}" stroke-width="0.9"/>
      <polygon points="107,119 109,123 111,118" fill="#FFFFFF" stroke="${INK}" stroke-width="0.9"/>
    </g>
  `,
  koDraw: () => `
    ${groundShadow(110, 232, 82, 8)}
    ${dizzyOrbit(94, 78, 36, 7.5)}

    <!-- pathetic molted half-bald wing stubs drooping unevenly behind him -->
    <g>
      <path d="M80,148 Q50,118 28,128 Q42,140 34,152 Q58,154 78,162 Z" fill="#F0F4F7" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M132,150 Q162,130 182,148 Q166,156 172,168 Q150,164 130,166 Z" fill="#F0F4F7" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- bare tiny plucked stubs -->
      <path d="M46,128 L34,114 M160,136 L174,124" stroke="#B5BEC7" stroke-width="3.6" stroke-linecap="round"/>
    </g>

    <!-- crooked golden spiky halo slipped wildly sideways off head -->
    <g transform="translate(80 98) rotate(-28)">
      <circle cx="0" cy="0" r="27" fill="none" stroke="${INK}" stroke-width="5.2"/>
      <circle cx="0" cy="0" r="27" fill="none" stroke="#E0B136" stroke-width="2.6"/>
      <path d="M0,-27 V-34 M-19,-19 L-25,-25 M19,-19 L25,-25" stroke="#E0B136" stroke-width="3.2" stroke-linecap="round"/>
    </g>

    <!-- slumped snapped Encarmine sword jammed sideways into floor right -->
    <g transform="translate(194 188) rotate(28)">
      <polygon points="-6,-10 6,-10 4,40 -4,40" fill="#70A8B5" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M-16,-12 L0,-18 L16,-12 L8,-8 H-8 Z" fill="#D4A63B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="-4" y="-34" width="8" height="18" rx="2" fill="#8C2222" stroke="${INK}" stroke-width="2.4"/>
      <path d="M-2,12 L4,20 L-2,28" fill="none" stroke="#22201D" stroke-width="1.8" stroke-linecap="round"/>
    </g>

    <!-- slumped golden Space Marine body + CHIPPED GOLDEN ABS WITH BANDAID! -->
    <g transform="rotate(6 106 186)">
      <rect x="74" y="192" width="24" height="36" rx="4" fill="#D4A63B" stroke="${INK}" stroke-width="3.2"/>
      <rect x="108" y="192" width="24" height="36" rx="4" fill="#D4A63B" stroke="${INK}" stroke-width="3.2"/>
      <path d="M68,136 H138 L134,198 H72 Z" fill="#E0B136" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M46,176 Q48,136 80,136 L82,176 Z" fill="#D4A63B" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M126,136 Q158,136 160,176 L124,176 Z" fill="#D4A63B" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- sculpted abs contour lines -->
      <line x1="103" y1="154" x2="103" y2="188" stroke="#8C620D" stroke-width="2.2"/>
      <path d="M88,164 Q103,170 118,164 M88,176 Q103,182 118,176" fill="none" stroke="#8C620D" stroke-width="2"/>
      <!-- chipped jagged dent showing bare grey steel underneath the golden abs! -->
      <polygon points="88,160 98,158 108,166 102,176 90,174 86,166" fill="#6E7780" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M98,158 L106,152 M86,166 L78,168" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
      ${bandaid(104, 174, -18)}
      <path d="M92,196 H114 L116,226 L103,232 L90,226 Z" fill="#A62522" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    </g>

    <!-- sad dazed golden vampire death-mask head -->
    <g transform="translate(102 126) rotate(-10)">
      <path d="M-23,12 Q-23,-30 0,-32 Q23,-30 23,12 Q0,20 -23,12 Z" fill="#E8B93D" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M0,-28 Q-4,-20 0,-16 Q4,-20 0,-28 Z" fill="#C8322B" stroke="${INK}" stroke-width="1.4"/>
      ${xEye(-9, -4, 4.6)}
      ${xEye(10, -4, 4.6)}
      <path d="M-10,10 Q-4,5 2,10 Q8,14 13,9" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <polygon points="7,12 9,16 11,11" fill="#FFFFFF" stroke="${INK}" stroke-width="0.9"/>
    </g>
    ${sweatDrop(68, 128, 0.78)}

    <!-- loose white feathers scattered EVERYWHERE (drifting and on floor)! -->
    <g stroke="${INK}" stroke-width="1.7" stroke-linejoin="round">
      <g transform="translate(24 90) rotate(-32)">
        <path d="M-12,0 Q0,-8 12,0 Q0,8 -12,0 Z" fill="#FFFFFF"/>
        <line x1="-11" y1="0" x2="10" y2="0" stroke="#B5BEC7" stroke-width="1.2"/>
      </g>
      <g transform="translate(56 76) rotate(24)">
        <path d="M-11,0 Q0,-7 11,0 Q0,7 -11,0 Z" fill="#FFFFFF"/>
        <line x1="-10" y1="0" x2="9" y2="0" stroke="#B5BEC7" stroke-width="1.2"/>
      </g>
      <g transform="translate(154 96) rotate(-18)">
        <path d="M-12,0 Q0,-8 12,0 Q0,8 -12,0 Z" fill="#FFFFFF"/>
        <line x1="-11" y1="0" x2="10" y2="0" stroke="#B5BEC7" stroke-width="1.2"/>
      </g>
      <g transform="translate(208 112) rotate(36)">
        <path d="M-11,0 Q0,-7 11,0 Q0,7 -11,0 Z" fill="#FFFFFF"/>
        <line x1="-10" y1="0" x2="9" y2="0" stroke="#B5BEC7" stroke-width="1.2"/>
      </g>
      <g transform="translate(30 198) rotate(14)">
        <path d="M-13,0 Q0,-8 13,0 Q0,8 -13,0 Z" fill="#FFFFFF"/>
        <line x1="-11" y1="0" x2="11" y2="0" stroke="#B5BEC7" stroke-width="1.2"/>
      </g>
      <g transform="translate(60 222) rotate(-10)">
        <path d="M-12,0 Q0,-7 12,0 Q0,7 -12,0 Z" fill="#FFFFFF"/>
      </g>
      <g transform="translate(158 220) rotate(8)">
        <path d="M-13,0 Q0,-8 13,0 Q0,8 -13,0 Z" fill="#FFFFFF"/>
      </g>
      <g transform="translate(216 218) rotate(-24)">
        <path d="M-11,0 Q0,-7 11,0 Q0,7 -11,0 Z" fill="#FFFFFF"/>
      </g>
    </g>
    ${star(140, 148, 5, "#FFE066")}
  `,
};

const cawl = {
  idleBubble: "MORE TOAST!",
  koBubble: "SHORTED OUT",
  victoryBubble: "PATENTED!",
  idleDraw: () => `
    ${groundShadow(106, 232, 86, 8)}

    <!-- flying toaster servo-skull #1 (top-left, clear of bubble!) -->
    <g transform="translate(40 88) rotate(-8)">
      <!-- hovering thruster flame and tiny brass wing -->
      <path d="M-6,14 Q0,24 6,14 Z" fill="#4DFF5B" stroke="${INK}" stroke-width="1.4"/>
      <path d="M-14,-4 Q-28,-16 -24,-2 Q-20,6 -12,4 Z" fill="#E0BE64" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- cute toast popping out top slots! -->
      <path d="M-9,-10 V-18 Q-9,-22 -3,-22 Q2,-22 2,-18 V-10 Z" fill="#E0A960" stroke="${INK}" stroke-width="1.8"/>
      <path d="M1,-10 V-16 Q1,-20 6,-20 Q11,-20 11,-16 V-10 Z" fill="#D4984C" stroke="${INK}" stroke-width="1.8"/>
      <!-- mini chrome toaster chassis + green skull optic eye -->
      <rect x="-14" y="-12" width="28" height="24" rx="5" fill="#CFD8E0" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="0" cy="0" r="6" fill="#F4EFE2" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="2" cy="0" r="2.6" fill="#4DFF5B" stroke="${INK}" stroke-width="1"/>
      <rect x="14" y="-4" width="4" height="5" rx="1" fill="#3B4048" stroke="${INK}" stroke-width="1.2"/>
    </g>

    <!-- towering glowing green Omnissian power axe-staff on right (tip kept y >= 68!) -->
    <g>
      <line x1="176" y1="232" x2="180" y2="70" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
      <line x1="176" y1="232" x2="180" y2="70" stroke="#C9A045" stroke-width="4.4" stroke-linecap="round"/>
      <!-- glowing green half-cog power axe blade -->
      <path d="M178,72 Q216,74 218,110 Q204,132 178,124 Z" fill="#4DFF5B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M188,82 Q208,86 208,112" fill="none" stroke="#E0FFE3" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="179" cy="100" r="10" fill="#F2EAD5" stroke="${INK}" stroke-width="2.4"/>
      <path d="M179,90 A10,10 0 0,1 179,110 Z" fill="#2A2825"/>
      <circle cx="179" cy="100" r="4" fill="#C9A045"/>
      ${star(220, 86, 5.2, "#B8FFBE")}
    </g>

    <!-- flying toaster servo-skull #2 (lower-right near axe, safely below bubble!) -->
    <g transform="translate(208 158) rotate(10)">
      <path d="M-5,12 Q0,21 5,12 Z" fill="#4DFF5B" stroke="${INK}" stroke-width="1.3"/>
      <path d="M12,-4 Q26,-16 24,-2 Q20,6 12,4 Z" fill="#E0BE64" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M-8,-10 V-17 Q-8,-20 -2,-20 Q3,-20 3,-17 V-10 Z" fill="#E0A960" stroke="${INK}" stroke-width="1.7"/>
      <rect x="-13" y="-11" width="26" height="22" rx="5" fill="#CFD8E0" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="-2" cy="0" r="5.5" fill="#F4EFE2" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="-4" cy="0" r="2.4" fill="#FF3B47" stroke="${INK}" stroke-width="1"/>
    </g>

    <!-- brass back mechadendrite cables and golden cog halo behind hood (y >= 64) -->
    <g fill="none" stroke-linecap="round">
      <path d="M68,128 Q42,118 36,144" stroke="${INK}" stroke-width="6.5"/>
      <path d="M68,128 Q42,118 36,144" stroke="#8A6B27" stroke-width="3"/>
      <path d="M78,96 Q62,68 48,74" stroke="${INK}" stroke-width="5.5"/>
      <path d="M78,96 Q62,68 48,74" stroke="#C9A045" stroke-width="2.6"/>
      <circle cx="96" cy="112" r="38" stroke="${INK}" stroke-width="6"/>
      <circle cx="96" cy="112" r="38" stroke="#C9A045" stroke-width="3"/>
    </g>

    <!-- skittering jointed BRASS spider-legs underneath centipede robe! -->
    <g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">
      <!-- left spider legs -->
      <path d="M56,198 L28,194 L18,230" fill="none" stroke-width="7"/>
      <path d="M56,198 L28,194 L18,230" fill="none" stroke="#C9A045" stroke-width="3"/>
      <path d="M72,202 L48,208 L42,232" fill="none" stroke-width="7"/>
      <path d="M72,202 L48,208 L42,232" fill="none" stroke="#E0BE64" stroke-width="3"/>
      <path d="M90,206 L74,216 L70,232" fill="none" stroke-width="6.5"/>
      <path d="M90,206 L74,216 L70,232" fill="none" stroke="#C9A045" stroke-width="2.8"/>
      <!-- right spider legs -->
      <path d="M114,206 L128,216 L132,232" fill="none" stroke-width="6.5"/>
      <path d="M114,206 L128,216 L132,232" fill="none" stroke="#C9A045" stroke-width="2.8"/>
      <path d="M134,202 L154,208 L160,232" fill="none" stroke-width="7"/>
      <path d="M134,202 L154,208 L160,232" fill="none" stroke="#E0BE64" stroke-width="3"/>
    </g>

    <!-- huge crimson-robed cyborg centipede Archmagos body and cog-tooth hem -->
    <path d="M36,204 Q44,154 70,132 Q100,118 134,132 Q160,154 166,204 Z" fill="#B82B27" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M52,196 Q58,154 84,138 Q72,168 68,196 Z" fill="#D9584E"/>
    <path d="M36,194 H48 V202 H60 V194 H72 V202 H84 V194 H96 V202 H108 V194 H120 V202 H132 V194 H144 V202 H156 V194 H165 L166,206 H36 Z"
      fill="#F2EAD5" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <!-- chest cog emblem and glowing green dial -->
    <circle cx="102" cy="172" r="10" fill="#F2EAD5" stroke="${INK}" stroke-width="2"/>
    <path d="M102,162 A10,10 0 0,1 102,182 Z" fill="#2A2825"/>
    <circle cx="102" cy="172" r="4.2" fill="#4DFF5B"/>
    <!-- right mechanical claw gripping axe shaft -->
    <path d="M138,160 Q162,158 176,154" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M138,160 Q162,158 176,154" fill="none" stroke="#9AA3AD" stroke-width="4.2" stroke-linecap="round"/>

    <!-- hulking crimson pointed cowl hood and glowing green multi-optic face -->
    <path d="M62,140 Q66,82 98,78 Q132,80 136,140 Z" fill="#B82B27" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M74,110 Q100,96 126,110 L122,148 Q100,156 78,148 Z" fill="#1C1A19" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- asymmetrical glowing green optic lenses! -->
    <circle cx="88" cy="126" r="10" fill="#4DFF5B" stroke="#C9A045" stroke-width="3.2"/>
    <circle cx="86" cy="123" r="3" fill="#FFFFFF"/>
    <circle cx="110" cy="122" r="6" fill="#4DFF5B" stroke="#C9A045" stroke-width="2.4"/>
    <circle cx="118" cy="132" r="4.2" fill="#4DFF5B" stroke="#C9A045" stroke-width="2"/>
    <!-- brass mandible grill + dangling cable beard -->
    <rect x="92" y="138" width="18" height="12" rx="2" fill="#7D868E" stroke="${INK}" stroke-width="2"/>
    <path d="M97,138 V150 M102,138 V150 M107,138 V150" stroke="${INK}" stroke-width="1.6"/>
    <path d="M94,150 Q92,164 88,168 M104,150 Q106,166 112,168" fill="none" stroke="#C9A045" stroke-width="2.6" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(112, 232, 92, 8)}

    <!-- burnt charred toast slices rocketing out in arcs with smoke trails! -->
    <g>
      <path d="M40,148 Q30,104 38,76" fill="none" stroke="#8C8375" stroke-width="2" stroke-dasharray="4 4"/>
      <path d="M180,152 Q166,118 156,94" fill="none" stroke="#8C8375" stroke-width="2" stroke-dasharray="4 4"/>
      <!-- burnt toast #1 top-left -->
      <g transform="translate(36 74) rotate(-26)">
        <path d="M-11,10 V-4 Q-13,-12 -5,-12 Q0,-10 5,-12 Q13,-12 11,-4 V10 Z" fill="#3B332D" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M-5,-2 L3,4" stroke="#1E1916" stroke-width="1.8" stroke-linecap="round"/>
      </g>
      <!-- burnt toast #2 mid-right -->
      <g transform="translate(154 92) rotate(22)">
        <path d="M-10,9 V-3 Q-12,-11 -4,-11 Q0,-9 4,-11 Q12,-11 10,-3 V9 Z" fill="#4A4038" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      </g>
      <!-- burnt toast #3 flying low right -->
      <g transform="translate(216 118) rotate(-32)">
        <path d="M-9,8 V-3 Q-11,-9 -4,-9 Q0,-8 4,-9 Q11,-9 9,-3 V8 Z" fill="#3B332D" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      </g>
    </g>

    <!-- crashed smoking toaster servo-skulls! -->
    <g transform="translate(42 138) rotate(-132)">
      <rect x="-13" y="-11" width="26" height="22" rx="5" fill="#CFD8E0" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="0" cy="0" r="5" fill="#F4EFE2" stroke="${INK}" stroke-width="1.4"/>
      ${xEye(0, 0, 2.8, "#4DFF5B")}
    </g>
    <g transform="translate(196 156) rotate(42)">
      <rect x="-12" y="-10" width="24" height="20" rx="5" fill="#CFD8E0" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="0" cy="0" r="4.8" fill="#F4EFE2" stroke="${INK}" stroke-width="1.4"/>
      ${xEye(0, 0, 2.6, "#FF3B47")}
    </g>

    <!-- tangled upside-down brass spider-legs waving wildly in the air! -->
    <g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">
      <path d="M74,174 L56,120 L40,98" fill="none" stroke-width="7"/>
      <path d="M74,174 L56,120 L40,98" fill="none" stroke="#C9A045" stroke-width="3"/>
      <path d="M90,170 L108,118 L82,94" fill="none" stroke-width="7"/>
      <path d="M90,170 L108,118 L82,94" fill="none" stroke="#E0BE64" stroke-width="3"/>
      <path d="M108,170 L88,124 L126,104" fill="none" stroke-width="7"/>
      <path d="M108,170 L88,124 L126,104" fill="none" stroke="#C9A045" stroke-width="3"/>
      <path d="M126,174 L148,136 L132,118" fill="none" stroke-width="7"/>
      <path d="M126,174 L148,136 L132,118" fill="none" stroke="#E0BE64" stroke-width="3"/>
      <path d="M142,178 L166,144 L156,128" fill="none" stroke-width="6.5"/>
      <path d="M142,178 L166,144 L156,128" fill="none" stroke="#C9A045" stroke-width="2.8"/>
    </g>
    <!-- popped loose spring -->
    <path d="M116,96 Q124,84 132,96 Q140,84 146,96" fill="none" stroke="#7D868E" stroke-width="2.4" stroke-linecap="round"/>

    <!-- flipped upside-down crimson robe and brass belly with bandaid -->
    <path d="M36,192 Q50,228 106,230 Q158,228 168,186 Q152,168 106,170 Q62,168 36,192 Z"
      fill="#A62A22" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M40,188 H52 V196 H64 V188 H76 V196 H88 V188 H100 V196 H112 V188 H124 V196 H136 V188 H148 V196 H162 L166,184 H38 Z"
      fill="#E8DEC7" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    ${bandaid(110, 208, -14)}

    <!-- upside-down hood peeking out left with green X-eye optics! -->
    <g transform="translate(64 202) rotate(168)">
      <path d="M-24,18 Q-20,-24 0,-26 Q22,-24 24,18 Z" fill="#B82B27" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-18,12 Q0,-16 18,12 Z" fill="#1C1A19" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="-8" cy="4" r="6" fill="#1A4220" stroke="#C9A045" stroke-width="2"/>
      ${xEye(-8, 4, 3.2, "#4DFF5B")}
      <circle cx="8" cy="6" r="4.8" fill="#1A4220" stroke="#C9A045" stroke-width="1.8"/>
      ${xEye(8, 6, 2.5, "#4DFF5B")}
    </g>

    <!-- snapped downed Omnissian axe-staff on bottom right -->
    <g transform="translate(188 216) rotate(78)">
      <line x1="-6" y1="-26" x2="-6" y2="28" stroke="${INK}" stroke-width="7.5" stroke-linecap="round"/>
      <line x1="-6" y1="-26" x2="-6" y2="28" stroke="#C9A045" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M-6,-22 Q18,-20 18,4 Q8,14 -6,10 Z" fill="#6BB870" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    </g>

    <!-- electric short-circuit sparks and smoke wisps! -->
    <path d="M74,104 L66,94 L76,90 L68,78" fill="none" stroke="#FFE066" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M138,142 L150,136 L146,126 L158,122" fill="none" stroke="#FFE066" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M26,174 Q16,158 26,144" fill="none" stroke="#7A7269" stroke-width="2.2" stroke-linecap="round"/>
    ${star(96, 86, 6.2, "#FFE066")}
    ${star(150, 174, 5.2, "#FF9F43")}
  `,
};

export const IMPERIUM_HEROES_DOODLES = {
  sly_marbo,
  bullgryn,
  eversor,
  thunderwolf,
  sanguinary_guard,
  cawl,
};
