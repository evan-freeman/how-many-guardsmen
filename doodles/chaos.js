// Chaos faction Flork napkin doodles: Great Unclean One, Mortarion, Angron.
// Zero external assets, zero mirrored speech-bubble text, clear top-right bubble zone.

import { INK, PAPER, groundShadow, xEye, spiralEye, bandaid, star, dizzyOrbit, bump, sweatDrop } from "./core.js";

function tinyFly(x, y, flip = false) {
  const dir = flip ? -1 : 1;
  return `
    <g transform="translate(${x} ${y}) scale(${dir} 1)">
      <ellipse cx="-2.5" cy="-4.5" rx="4" ry="2.2" transform="rotate(-24 -2.5 -4.5)" fill="${PAPER}" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="2.5" cy="-4.5" rx="4" ry="2.2" transform="rotate(24 2.5 -4.5)" fill="${PAPER}" stroke="${INK}" stroke-width="1.3"/>
      <ellipse cx="0" cy="0" rx="4.2" ry="2.8" fill="${INK}"/>
      <circle cx="3.2" cy="-0.4" r="0.9" fill="#E0423A"/>
    </g>
  `;
}

function chainAxe(cx, cy, rot, mirrorBlade = false) {
  const bx = mirrorBlade ? 1 : -1;
  const bladePath = mirrorBlade
    ? "M0,-44 L30,-54 L38,-32 L36,-10 L26,4 L0,-6 Z"
    : "M0,-44 L-30,-54 L-38,-32 L-36,-10 L-26,4 L0,-6 Z";
  const teeth = mirrorBlade
    ? "M31,-50 L38,-46 L34,-41 L42,-36 L37,-31 L43,-24 L37,-19 L42,-12 L34,-8 L34,0 L27,1"
    : "M-31,-50 L-38,-46 L-34,-41 L-42,-36 L-37,-31 L-43,-24 L-37,-19 L-42,-12 L-34,-8 L-34,0 L-27,1";
  const housingX = mirrorBlade ? 2 : -18;
  return `
    <g transform="translate(${cx} ${cy}) rotate(${rot})">
      <!-- grip & haft -->
      <line x1="0" y1="44" x2="0" y2="-48" stroke="#5E4630" stroke-width="7" stroke-linecap="round"/>
      <line x1="0" y1="44" x2="0" y2="-48" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="10 6" opacity="0.45"/>
      <rect x="-5" y="34" width="10" height="10" rx="2" fill="#D4A843" stroke="${INK}" stroke-width="2.2"/>
      <!-- axe blade -->
      <path d="${bladePath}" fill="#C4CCD4" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- chain teeth along outer rim -->
      <path d="${teeth}" fill="#E8EDF2" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <!-- red motor housing -->
      <rect x="${housingX}" y="-38" width="16" height="22" rx="3" fill="#C8322B" stroke="${INK}" stroke-width="2.4"/>
      <line x1="${housingX + 4}" y1="-32" x2="${housingX + 12}" y2="-32" stroke="#D4A843" stroke-width="2" stroke-linecap="round"/>
      <line x1="${housingX + 4}" y1="-24" x2="${housingX + 12}" y2="-24" stroke="#D4A843" stroke-width="2" stroke-linecap="round"/>
      <circle cx="${bx * -2}" cy="-26" r="2.2" fill="#D4A843" stroke="${INK}" stroke-width="1.3"/>
    </g>
  `;
}

const guo = {
  idleBubble: "*GIGGLES*",
  koBubble: "SPILLED SOUP",
  idleDraw: () => `
    ${groundShadow(110, 234, 92, 9)}
    <!-- wiggly stink lines kept below top-right bubble zone -->
    <path d="M52,114 Q42,96 54,80 Q60,72 54,64" fill="none" stroke="#6F8C46" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M98,108 Q106,92 94,78 Q88,70 96,64" fill="none" stroke="#6F8C46" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M158,112 Q168,96 156,82" fill="none" stroke="#6F8C46" stroke-width="2.6" stroke-linecap="round"/>
    <!-- little buzzing flies + flight loops -->
    <path d="M14,84 Q20,98 34,82" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.55"/>
    ${tinyFly(24, 76, false)}
    <path d="M174,98 Q186,112 198,94" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.55"/>
    ${tinyFly(186, 88, true)}
    ${tinyFly(214, 118, true)}
    <!-- tiny joyful left nub arm -->
    <path d="M26,184 Q12,172 18,158" fill="none" stroke="#9BBF67" stroke-width="10" stroke-linecap="round"/>
    <path d="M26,184 Q12,172 18,158" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    <!-- goofy asymmetrical horns -->
    <path d="M68,128 Q42,106 32,90 Q52,98 66,120 Z" fill="#E6D8B8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M52,106 L58,118 M43,98 L49,109" stroke="#A69674" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M150,126 Q172,108 188,98 Q176,118 160,136 Z" fill="#E6D8B8" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M168,112 L162,124 M176,108 L170,118" stroke="#A69674" stroke-width="1.8" stroke-linecap="round"/>
    <!-- giant wobbling soup-blob Flork -->
    <path d="M20,236 Q12,138 108,118 Q204,132 198,236 Z" fill="#9BBF67" stroke="${INK}" stroke-width="3.9" stroke-linejoin="round"/>
    <!-- subtle marker belly highlight & shade -->
    <path d="M32,232 Q28,152 108,132 Q152,134 176,162 Q144,142 106,144 Q46,154 44,232 Z" fill="#B2D17E" opacity="0.65"/>
    <path d="M24,234 Q108,220 194,234 Z" fill="#7C9E4C" opacity="0.55"/>
    <!-- bubbly soup belly + chubby fold lines -->
    <path d="M46,216 Q106,228 168,214" fill="none" stroke="#617B3D" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="54" cy="196" r="11" fill="#BBD68E" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="50" cy="192" r="2.8" fill="${PAPER}"/>
    <circle cx="72" cy="218" r="6" fill="#BBD68E" stroke="${INK}" stroke-width="1.9"/>
    <circle cx="164" cy="188" r="13.5" fill="#BBD68E" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="159" cy="183" r="3.4" fill="${PAPER}"/>
    <circle cx="148" cy="216" r="7.5" fill="#BBD68E" stroke="${INK}" stroke-width="2"/>
    <circle cx="176" cy="214" r="5" fill="#BBD68E" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="42" cy="166" r="4.5" fill="#82A452" stroke="${INK}" stroke-width="1.6"/>
    <!-- joyful goofy brows, shiny eyes, rosy cheeks -->
    <path d="M74,144 Q86,136 96,143 M122,143 Q134,136 144,144" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="70" cy="172" rx="10" ry="5.5" fill="#82A452" opacity="0.55"/>
    <ellipse cx="148" cy="172" rx="10" ry="5.5" fill="#82A452" opacity="0.55"/>
    <circle cx="86" cy="156" r="5.2" fill="${INK}"/>
    <circle cx="84.5" cy="154.2" r="1.7" fill="${PAPER}"/>
    <circle cx="132" cy="156" r="5.2" fill="${INK}"/>
    <circle cx="130.5" cy="154.2" r="1.7" fill="${PAPER}"/>
    <!-- giant giggling mouth + tongue + goofy teeth -->
    <path d="M74,174 Q110,222 146,174 Z" fill="#465931" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M92,198 Q110,186 128,198 Q110,211 92,198 Z" fill="#E57A7A" stroke="${INK}" stroke-width="2"/>
    <rect x="92" y="174.5" width="9" height="7" rx="1.5" fill="${PAPER}" stroke="${INK}" stroke-width="1.8"/>
    <rect x="120" y="174.5" width="9" height="7" rx="1.5" fill="${PAPER}" stroke="${INK}" stroke-width="1.8"/>
    <!-- wooden soup ladle dripping soup -->
    <line x1="180" y1="202" x2="216" y2="146" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <line x1="180" y1="202" x2="216" y2="146" stroke="#8C6239" stroke-width="5.2" stroke-linecap="round"/>
    <ellipse cx="218" cy="144" rx="14" ry="8.5" fill="#9AA3AD" stroke="${INK}" stroke-width="2.8"/>
    <ellipse cx="218" cy="142.5" rx="9.5" ry="4.8" fill="#BBD68E" stroke="${INK}" stroke-width="1.6"/>
    <path d="M225,148 Q228,158 225,163 Q222,158 225,148 Z" fill="#BBD68E" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <!-- stubby right arm gripping ladle -->
    <path d="M174,196 Q188,192 194,180" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(120, 232, 108, 9)}
    <!-- dizzy orbit & confused flies above deflated blob -->
    ${dizzyOrbit(104, 114, 42, 10)}
    <path d="M36,138 Q48,120 56,136" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.55"/>
    ${tinyFly(42, 128, false)}
    <path d="M156,136 Q168,118 176,134" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.55"/>
    ${tinyFly(170, 128, true)}
    ${star(158, 102, 5.8, "#FFE066")}
    <!-- spilled soup puddle spreading across bottom -->
    <path d="M10,224 Q12,202 44,200 Q84,194 126,198 Q174,194 210,204 Q232,210 228,226 Q224,238 120,237 Q16,238 10,224 Z" fill="#B2D17E" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <ellipse cx="64" cy="218" rx="18" ry="4" fill="#CCE3A1" opacity="0.8"/>
    <ellipse cx="182" cy="222" rx="22" ry="4.5" fill="#CCE3A1" opacity="0.8"/>
    <!-- splash droplets -->
    <circle cx="20" cy="188" r="5" fill="#B2D17E" stroke="${INK}" stroke-width="2.1"/>
    <circle cx="218" cy="190" r="5.5" fill="#B2D17E" stroke="${INK}" stroke-width="2.1"/>
    <circle cx="202" cy="176" r="3.4" fill="#BBD68E" stroke="${INK}" stroke-width="1.8"/>
    <!-- broken horn tip bobbing in puddle -->
    <path d="M22,214 Q20,202 32,202 Q36,210 30,217 Z" fill="#E6D8B8" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/>
    <!-- crooked horns behind deflated dome -->
    <path d="M58,158 Q38,144 36,158 Q46,164 56,168 Z" fill="#E6D8B8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M148,158 Q166,142 178,152 Q168,164 152,168 Z" fill="#E6D8B8" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- deflated melted soup-blob body -->
    <path d="M32,216 Q28,176 58,158 Q86,142 110,146 Q142,146 164,168 Q186,184 180,216 Q140,224 106,222 Q68,226 32,216 Z" fill="#9BBF67" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <!-- melty fold creases -->
    <path d="M44,202 Q72,208 94,204 M130,208 Q154,206 172,198" fill="none" stroke="#617B3D" stroke-width="2.1" stroke-linecap="round"/>
    <circle cx="52" cy="190" r="7" fill="#BBD68E" stroke="${INK}" stroke-width="2"/>
    <circle cx="152" cy="196" r="8" fill="#BBD68E" stroke="${INK}" stroke-width="2"/>
    <!-- X_X eyes + sad wavy frown + dribble -->
    ${xEye(82, 178, 6.5, INK)}
    ${xEye(124, 178, 6.5, INK)}
    <path d="M84,200 Q94,193 104,200 Q114,207 124,198" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <path d="M114,203 Q116,214 112,220" fill="none" stroke="#BBD68E" stroke-width="4" stroke-linecap="round"/>
    <!-- big band-aid patched onto right side of blob -->
    ${bandaid(142, 166, 24)}
    <!-- spilled wooden soup ladle floating in right puddle -->
    <g transform="translate(184 206) rotate(-14)">
      <line x1="-22" y1="8" x2="26" y2="-16" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <line x1="-22" y1="8" x2="26" y2="-16" stroke="#8C6239" stroke-width="4.4" stroke-linecap="round"/>
      <ellipse cx="28" cy="-16" rx="12" ry="7" transform="rotate(24 28 -16)" fill="#9AA3AD" stroke="${INK}" stroke-width="2.6"/>
      <ellipse cx="28" cy="-15" rx="7.5" ry="3.5" transform="rotate(24 28 -15)" fill="#BBD68E" stroke="${INK}" stroke-width="1.4"/>
    </g>
    <!-- puddle surface bubbles -->
    <circle cx="58" cy="224" r="4.5" fill="#CCE3A1" stroke="${INK}" stroke-width="1.7"/>
    <circle cx="152" cy="224" r="5" fill="#CCE3A1" stroke="${INK}" stroke-width="1.7"/>
    <circle cx="206" cy="218" r="3.6" fill="#CCE3A1" stroke="${INK}" stroke-width="1.5"/>
  `,
};

const mortarion = {
  idleBubble: "*COUGH*",
  koBubble: "COUGH... X",
  idleDraw: () => `
    ${groundShadow(110, 234, 72, 8)}
    <!-- stink squiggles & spores below top-right bubble zone -->
    <path d="M56,108 Q46,92 58,76 Q64,68 58,62" fill="none" stroke="#6F7D52" stroke-width="2.9" stroke-linecap="round"/>
    <path d="M98,100 Q108,84 96,68" fill="none" stroke="#6F7D52" stroke-width="2.9" stroke-linecap="round"/>
    <path d="M138,104 Q146,90 136,78" fill="none" stroke="#6F7D52" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="44" cy="100" r="2.8" fill="#8E9C72" opacity="0.85"/>
    <circle cx="76" cy="84" r="2.4" fill="#8E9C72" opacity="0.85"/>
    <!-- tattered patterned moth wings -->
    <path d="M84,138 Q12,86 12,158 Q22,172 16,184 Q34,180 42,194 Q58,182 86,188 Z" fill="#DFE4D2" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M136,138 Q208,86 208,158 Q198,172 204,184 Q186,180 178,194 Q162,182 134,188 Z" fill="#DFE4D2" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- wing veins & eye spots -->
    <path d="M74,144 L26,126 M74,156 L22,158 M72,168 L34,180" fill="none" stroke="#9AA684" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M146,144 L194,126 M146,156 L198,158 M148,168 L186,180" fill="none" stroke="#9AA684" stroke-width="1.9" stroke-linecap="round"/>
    <circle cx="46" cy="148" r="10.5" fill="#8E9C72" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="46" cy="148" r="4.5" fill="#465234"/>
    <circle cx="44" cy="146" r="1.6" fill="${PAPER}"/>
    <circle cx="174" cy="148" r="10.5" fill="#8E9C72" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="174" cy="148" r="4.5" fill="#465234"/>
    <circle cx="172" cy="146" r="1.6" fill="${PAPER}"/>
    <!-- chonky grumpy moth-Flork body -->
    <path d="M64,236 Q58,118 110,110 Q162,118 156,236 L142,228 L128,236 L110,229 L92,236 L78,228 Z" fill="#C7D1B2" stroke="${INK}" stroke-width="3.9" stroke-linejoin="round"/>
    <!-- subtle cloak fold shadow -->
    <path d="M68,232 Q66,146 84,126 Q78,168 84,228 Z" fill="#ABB893" opacity="0.65"/>
    <!-- brass shoulder bumps under cowl -->
    <ellipse cx="70" cy="174" rx="11" ry="13" fill="#9C8656" stroke="${INK}" stroke-width="2.8"/>
    <ellipse cx="150" cy="174" rx="11" ry="13" fill="#9C8656" stroke="${INK}" stroke-width="2.8"/>
    <!-- cowl hood rim -->
    <path d="M74,142 Q110,108 146,142 Q144,120 110,110 Q76,120 74,142 Z" fill="#8F9E75" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- grumpy brows & tired squinting eyes -->
    <path d="M84,140 L104,150 M136,140 L116,150" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="95" cy="157" r="3.4" fill="${INK}"/>
    <circle cx="125" cy="157" r="3.4" fill="${INK}"/>
    <path d="M88,163 Q95,166 102,163 M118,163 Q125,166 132,163" fill="none" stroke="#6F7D52" stroke-width="1.8" stroke-linecap="round"/>
    <!-- rebreather mask + corrugated breathing tube -->
    <path d="M98,168 H122 L120,192 Q110,196 100,192 Z" fill="#5B6353" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <line x1="103" y1="175" x2="117" y2="175" stroke="#9AA684" stroke-width="2" stroke-linecap="round"/>
    <line x1="104" y1="181" x2="116" y2="181" stroke="#9AA684" stroke-width="2" stroke-linecap="round"/>
    <path d="M120,184 Q142,190 138,216 Q134,226 120,224" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M120,184 Q142,190 138,216 Q134,226 120,224" fill="none" stroke="#6E7866" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="3 3"/>
    <!-- small cough puff cloud -->
    <circle cx="82" cy="182" r="5" fill="#EBF0E1" stroke="#6F7D52" stroke-width="1.6"/>
    <circle cx="72" cy="188" r="3.8" fill="#EBF0E1" stroke="#6F7D52" stroke-width="1.5"/>
    <!-- big grim scythe -->
    <line x1="156" y1="232" x2="194" y2="92" stroke="${INK}" stroke-width="7.2" stroke-linecap="round"/>
    <line x1="156" y1="232" x2="194" y2="92" stroke="#6E5238" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M192,92 Q232,100 226,154 Q212,124 186,116 Z" fill="#C4CCD4" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M198,98 Q222,106 221,134" fill="none" stroke="${PAPER}" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
    <!-- toxic green drip off scythe tip -->
    <path d="M225,154 Q228,164 225,169 Q222,164 225,154 Z" fill="#9BBF67" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <!-- stubby stick arm gripping scythe -->
    <path d="M148,186 Q160,182 169,180" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(116, 234, 92, 8)}
    <!-- dizzy orbit safely below bubble zone -->
    ${dizzyOrbit(108, 98, 38, 9)}
    <!-- drooping tattered moth wings -->
    <path d="M84,158 Q28,144 14,196 Q24,208 26,218 Q44,208 56,220 Q72,208 88,210 Z" fill="#DFE4D2" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M138,158 Q192,146 204,198 Q194,208 190,218 Q174,206 164,218 Q150,208 134,210 Z" fill="#DFE4D2" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- droop veins & sad eye spots -->
    <path d="M74,168 L28,186 M72,182 L38,204" fill="none" stroke="#9AA684" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M146,168 L192,186 M148,182 L182,204" fill="none" stroke="#9AA684" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="58" cy="196" r="8.5" fill="#8E9C72" stroke="${INK}" stroke-width="2"/>
    <circle cx="58" cy="196" r="3.5" fill="#465234"/>
    <circle cx="164" cy="196" r="8.5" fill="#8E9C72" stroke="${INK}" stroke-width="2"/>
    <circle cx="164" cy="196" r="3.5" fill="#465234"/>
    <!-- tear seam + band-aid patched right onto the left moth wing -->
    <path d="M32,172 L40,180 L34,186 L42,194" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    ${bandaid(40, 178, -26)}
    <!-- slumped deflated moth-Flork body -->
    <path d="M62,226 Q56,144 92,126 Q116,120 138,136 Q164,154 158,226 Z" fill="#C7D1B2" stroke="${INK}" stroke-width="3.9" stroke-linejoin="round"/>
    <!-- crooked cowl hood -->
    <path d="M74,150 Q106,118 142,146 Q134,124 106,124 Q80,128 74,150 Z" fill="#8F9E75" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- tired shoulder bumps -->
    <ellipse cx="68" cy="186" rx="10" ry="11" fill="#9C8656" stroke="${INK}" stroke-width="2.6"/>
    <ellipse cx="152" cy="186" rx="10" ry="11" fill="#9C8656" stroke="${INK}" stroke-width="2.6"/>
    <!-- X_X eyes + weary droop brows + sweat drop -->
    <path d="M84,152 L100,146 M134,150 L118,144" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    ${xEye(94, 162, 6, INK)}
    ${xEye(124, 160, 6, INK)}
    ${sweatDrop(142, 152, 0.85)}
    <!-- crooked rebreather + limp dangling hose -->
    <g transform="translate(108 186) rotate(-14)">
      <path d="M-12,-10 H12 L10,12 Q0,16 -10,12 Z" fill="#5B6353" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <line x1="-6" y1="-2" x2="6" y2="-2" stroke="#9AA684" stroke-width="1.9" stroke-linecap="round"/>
      <line x1="-5" y1="4" x2="5" y2="4" stroke="#9AA684" stroke-width="1.9" stroke-linecap="round"/>
    </g>
    <path d="M118,194 Q138,208 128,224" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M118,194 Q138,208 128,224" fill="none" stroke="#6E7866" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="3 3"/>
    <!-- little cough puff floating off crooked mask -->
    <circle cx="80" cy="176" r="5.5" fill="#EBF0E1" stroke="#6F7D52" stroke-width="1.8"/>
    <circle cx="67" cy="166" r="4.2" fill="#EBF0E1" stroke="#6F7D52" stroke-width="1.6"/>
    <circle cx="58" cy="158" r="2.6" fill="#9BBF67" stroke="#6F7D52" stroke-width="1.2"/>
    <!-- dropped grim scythe resting across the ground -->
    <line x1="20" y1="224" x2="188" y2="218" stroke="${INK}" stroke-width="7.2" stroke-linecap="round"/>
    <line x1="20" y1="224" x2="188" y2="218" stroke="#6E5238" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M182,218 Q212,166 230,198 Q208,198 192,226 Z" fill="#C4CCD4" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <ellipse cx="224" cy="224" rx="8.5" ry="3.2" fill="#9BBF67" stroke="${INK}" stroke-width="1.5"/>
  `,
};

const angron = {
  idleBubble: "AAAAHHH!!",
  koBubble: "aaaah...",
  idleDraw: () => `
    ${groundShadow(112, 234, 74, 8)}
    <!-- rage steam clouds kept cleanly below bubble zone -->
    <g>
      <circle cx="46" cy="92" r="12" fill="#FFFFFF" stroke="#C8322B" stroke-width="2.6"/>
      <circle cx="60" cy="84" r="9" fill="#FFFFFF" stroke="#C8322B" stroke-width="2.4"/>
      <circle cx="50" cy="92" r="8" fill="#FFFFFF"/>
    </g>
    <g>
      <circle cx="176" cy="92" r="12" fill="#FFFFFF" stroke="#C8322B" stroke-width="2.6"/>
      <circle cx="192" cy="86" r="8.5" fill="#FFFFFF" stroke="#C8322B" stroke-width="2.4"/>
      <circle cx="180" cy="92" r="8" fill="#FFFFFF"/>
    </g>
    <!-- shaking vibrato lines around axes -->
    <path d="M16,108 Q25,99 36,103 M22,114 Q29,108 37,110 M190,103 Q201,99 210,108 M189,110 Q197,108 204,114" fill="none" stroke="#C8322B" stroke-width="2.1" stroke-linecap="round"/>
    <!-- twin raised shaking chain-axes -->
    ${chainAxe(56, 166, -14, false)}
    ${chainAxe(172, 166, 14, true)}
    <!-- tiny Butcher's Nails stubs poking from skull -->
    <path d="M84,116 L76,102 M94,112 L90,96 M106,110 L106,94 M120,111 L124,96" stroke="#464B54" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M84,116 L76,102 M94,112 L90,96 M106,110 L106,94 M120,111 L124,96" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    <!-- raging bright-red Flork body -->
    <path d="M58,236 Q52,116 112,108 Q172,116 166,236 Z" fill="#E0423A" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <!-- marker shade & subtle brass strap -->
    <path d="M64,232 Q62,140 82,122 Q76,166 84,232 Z" fill="#B82D26" opacity="0.5"/>
    <path d="M64,218 L158,230 M158,218 L64,230" stroke="#D4A843" stroke-width="5.5" opacity="0.85"/>
    <path d="M64,218 L158,230 M158,218 L64,230" stroke="${INK}" stroke-width="1.8" opacity="0.7"/>
    <!-- pulsing anger vein mark -->
    <g transform="translate(138 130)">
      <path d="M-9,-3 Q-3,-3 -3,-9 M3,-9 Q3,-3 9,-3 M9,3 Q3,3 3,9 M-3,9 Q-3,3 -9,3" fill="none" stroke="${PAPER}" stroke-width="4.8" stroke-linecap="round"/>
      <path d="M-9,-3 Q-3,-3 -3,-9 M3,-9 Q3,-3 9,-3 M9,3 Q3,3 3,9 M-3,9 Q-3,3 -9,3" fill="none" stroke="#7D1A15" stroke-width="2.6" stroke-linecap="round"/>
    </g>
    <!-- angry furrowed brows + wide unhinged screaming eyes -->
    <circle cx="92" cy="148" r="10.5" fill="${PAPER}" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="132" cy="148" r="10.5" fill="${PAPER}" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="93" cy="149" r="3" fill="${INK}"/>
    <circle cx="131" cy="149" r="3" fill="${INK}"/>
    <path d="M74,132 L106,144 M150,132 L118,144" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
    <!-- huge toothy screaming mouth -->
    <ellipse cx="112" cy="188" rx="30" ry="22" fill="#4D0F0C" stroke="${INK}" stroke-width="3.4"/>
    <path d="M96,201 Q112,188 128,201 Q112,211 96,201 Z" fill="#E57A7A" stroke="${INK}" stroke-width="1.8"/>
    <!-- jagged upper & lower teeth -->
    <path d="M88,176 L94,183 L100,175 L106,182 L112,174 L118,182 L124,175 L130,183 L136,176" fill="${PAPER}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M90,198 L97,192 L104,199 L112,191 L120,199 L127,192 L134,198" fill="${PAPER}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- tiny flying rage flecks -->
    <line x1="74" y1="184" x2="66" y2="180" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="150" y1="184" x2="158" y2="180" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
    <!-- stubby stick arms gripping axe handles -->
    <path d="M64,190 Q54,184 48,178" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M160,190 Q170,184 176,178" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  `,
  koDraw: () => `
    ${groundShadow(114, 234, 92, 9)}
    <!-- dizzy orbit & extra twinkle star cleanly below bubble zone -->
    ${dizzyOrbit(110, 86, 40, 10)}
    ${star(160, 108, 6, "#FFE066")}
    <!-- tiny curling steam wisp clear of dizzyOrbit -->
    <path d="M58,120 Q48,108 56,96 Q62,88 52,80" fill="none" stroke="#C8322B" stroke-width="2.1" stroke-linecap="round" opacity="0.72"/>
    <circle cx="48" cy="72" r="3.2" fill="#FFFFFF" stroke="#C8322B" stroke-width="1.6"/>
    <!-- drooping Butcher's Nails stubs -->
    <path d="M76,142 L62,134 M148,142 L162,134 M88,136 L78,124" stroke="#464B54" stroke-width="4.2" stroke-linecap="round"/>
    <!-- giant cartoon forehead bump -->
    ${bump(104, 126, 20, 16)}
    <ellipse cx="97" cy="119" rx="5.5" ry="3.2" transform="rotate(-22 97 119)" fill="#F7B7AD" opacity="0.8"/>
    <!-- slumped deflated red Flork -->
    <path d="M46,228 Q42,148 92,132 Q114,126 140,136 Q180,152 178,228 Z" fill="#D8564E" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M52,224 Q112,212 172,224 Z" fill="#B83932" opacity="0.5"/>
    <!-- brass strap drooping low -->
    <path d="M56,214 Q112,228 168,214" fill="none" stroke="#D4A843" stroke-width="5" opacity="0.8"/>
    <!-- band-aid plastered across the giant forehead bump -->
    ${bandaid(116, 124, 24)}
    <!-- tired white eye backing + bold X_X eyes -->
    <circle cx="92" cy="168" r="10" fill="${PAPER}" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="132" cy="168" r="10" fill="${PAPER}" stroke="${INK}" stroke-width="2.4"/>
    ${xEye(92, 168, 5.8, INK)}
    ${xEye(132, 168, 5.8, INK)}
    <!-- tiny defeated frown (comedic contrast to screaming mouth) -->
    <path d="M103,194 Q112,186 121,194" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    ${sweatDrop(156, 164, 0.9)}
    <!-- limp flopped arms -->
    <path d="M54,198 Q38,204 34,218" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    <path d="M170,198 Q186,204 190,218" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    <!-- dropped twin chain-axes lying blade-up on ground -->
    <g transform="translate(46 222) scale(0.70)">
      ${chainAxe(0, 0, -82, true)}
    </g>
    <g transform="translate(192 222) scale(0.70)">
      ${chainAxe(0, 0, 82, false)}
    </g>
  `,
};

export const CHAOS_DOODLES = { guo, mortarion, angron };
