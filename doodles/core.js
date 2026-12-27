// Shared Napkin / Flork doodle art helpers for all faction modules.
// Zero AI, zero external assets, zero mirrored speech-bubble text.

export const INK = "#22201D";
export const PAPER = "#FBF8EE";

export function notebookBg() {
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

export function speechBubble(text, side = "A", state = "idle") {
  const len = text.length;
  const bw = Math.min(148, Math.max(66, Math.round(len * 8.2 + 22)));
  const bh = 30;
  const isB = side === "B";
  const isKO = state === "ko";
  const isVictory = state === "victory";
  const bx = isB ? 12 : 228 - bw;
  const by = 14;
  const tailX = isB ? bx + bw - 22 : bx + 22;
  const tailTipX = isB ? tailX + 12 : tailX - 12;
  const cx = bx + bw / 2;
  const fontSize = len >= 12 ? 12.5 : len >= 10 ? 13 : 14;
  const rot = isKO ? (isB ? -4.5 : 4.5) : isVictory ? (isB ? -3.5 : 3.5) : (isB ? -2.5 : 2.5);
  const fill = isKO ? "#FFF7F5" : isVictory ? "#FFFBEB" : "#FFFFFF";
  const stroke = isKO ? "#7D1B16" : isVictory ? "#B7861B" : INK;
  const textColor = isKO ? "#6E1813" : isVictory ? "#3A2804" : INK;
  const safeText = String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
  return `
    <g transform="rotate(${rot} ${cx} ${by + bh / 2})">
      <path d="M${bx + 10},${by} H${bx + bw - 10} Q${bx + bw},${by} ${bx + bw},${by + 10} V${by + bh - 10} Q${bx + bw},${by + bh} ${bx + bw - 10},${by + bh} H${tailX + 8} L${tailTipX},${by + bh + 12} L${tailX - 6},${by + bh} H${bx + 10} Q${bx},${by + bh} ${bx},${by + bh - 10} V${by + 10} Q${bx},${by} ${bx + 10},${by} Z"
        fill="${fill}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
      <text x="${cx}" y="${by + 20}" text-anchor="middle" font-family="'Comic Sans MS', 'Chalkboard SE', 'Marker Felt', cursive" font-size="${fontSize}" font-weight="800" fill="${textColor}">${safeText}</text>
    </g>
  `;
}

export function groundShadow(cx = 108, cy = 234, rx = 62, ry = 8) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="rgba(34,32,29,0.12)"/>`;
}

export function xEye(cx, cy, r = 6, color = INK) {
  return `
    <line x1="${cx - r}" y1="${cy - r}" x2="${cx + r}" y2="${cy + r}" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="${cx + r}" y1="${cy - r}" x2="${cx - r}" y2="${cy + r}" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/>
  `;
}

export function spiralEye(cx, cy, r = 7, color = INK) {
  const s = r / 7;
  return `<path d="M${cx},${cy} m${-1 * s},0 a${1.5 * s},${1.5 * s} 0 1,1 ${3 * s},0 a${3.5 * s},${3.5 * s} 0 1,1 ${-7 * s},0 a${5.5 * s},${5.5 * s} 0 1,1 ${11 * s},0 a${7 * s},${7 * s} 0 1,1 ${-14 * s},0" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`;
}

export function bandaid(x, y, rot = -18) {
  return `
    <g transform="translate(${x} ${y}) rotate(${rot})">
      <rect x="-15" y="-6" width="30" height="12" rx="4" fill="#F4D3A1" stroke="${INK}" stroke-width="2"/>
      <rect x="-6" y="-6" width="12" height="12" fill="#FFF7E6" stroke="${INK}" stroke-width="1.5"/>
      <line x1="-3" y1="0" x2="3" y2="0" stroke="#C8322B" stroke-width="2" stroke-linecap="round"/>
      <line x1="0" y1="-3" x2="0" y2="3" stroke="#C8322B" stroke-width="2" stroke-linecap="round"/>
    </g>
  `;
}

export function star(cx, cy, s = 8, fill = "#FFE066") {
  return `<polygon points="${cx},${cy - s} ${cx + s * 0.3},${cy - s * 0.3} ${cx + s},${cy} ${cx + s * 0.3},${cy + s * 0.3} ${cx},${cy + s} ${cx - s * 0.3},${cy + s * 0.3} ${cx - s},${cy} ${cx - s * 0.3},${cy - s * 0.3}" fill="${fill}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
}

export function dizzyOrbit(cx = 100, cy = 74, rx = 40, ry = 10) {
  return `
    <g>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#8C8375" stroke-width="1.6" stroke-dasharray="4 4"/>
      ${star(cx - rx + 2, cy + 2, 7.5, "#FFE066")}
      ${star(cx + rx - 4, cy - 4, 6.5, "#FF9F43")}
      ${star(cx + 2, cy - ry, 5.5, "#FFE066")}
    </g>
  `;
}

export function bump(cx, cy, rx = 16, ry = 13) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#E07B6C" stroke="${INK}" stroke-width="2.8"/>`;
}

export function sweatDrop(x, y, scale = 1) {
  return `<path transform="translate(${x} ${y}) scale(${scale})" d="M0,-9 Q6,0 5,5 A5,5 0 1,1 -5,5 Q-6,0 0,-9 Z" fill="#63B3ED" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
}

// Celebratory crown, starburst halo, sparkles, and confetti drawn inside the flipped scene <g>.
export function victoryOverlay(side = "A") {
  const s = side === "B" ? "B" : "A";
  return `
    <g class="victory-overlay" data-side="${s}" pointer-events="none">
      <!-- subtle golden starburst halo behind the crown -->
      <g stroke="#F0B429" stroke-width="2.1" stroke-linecap="round" opacity="0.72">
        <line x1="54" y1="9" x2="54" y2="16"/>
        <line x1="30" y1="14" x2="35" y2="19"/>
        <line x1="76" y1="13" x2="72" y2="18"/>
        <line x1="18" y1="32" x2="25" y2="33"/>
        <line x1="79" y1="35" x2="84" y2="34"/>
      </g>

      <!-- jaunty tilted comic crown kept clear of top-right speech bubble -->
      <g transform="translate(54 36) rotate(-14)">
        <path d="M-19,10 L-21,-7 L-9,0 L0,-14 L9,0 L21,-7 L19,10 Z"
          fill="#FFD84D" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M-18,4 H18 V10 H-18 Z" fill="#E6A81E" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M-16,-3 L-9,2 L-1,-9" fill="none" stroke="#FFF4B8" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>
        <circle cx="-21" cy="-8" r="2.6" fill="#FFE873" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="0" cy="-15" r="3" fill="#FFE873" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="21" cy="-8" r="2.6" fill="#FFE873" stroke="${INK}" stroke-width="1.5"/>
        <circle cx="0" cy="7" r="2.2" fill="#C8322B" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="-10" cy="7" r="1.8" fill="#58C472" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="10" cy="7" r="1.8" fill="#58C472" stroke="${INK}" stroke-width="1.1"/>
      </g>

      <!-- four-point gold sparkles -->
      ${star(20, 56, 6.2, "#FFE066")}
      ${star(30, 92, 5.2, "#FFD24C")}
      ${star(44, 118, 4.2, "#FFF2A6")}
      ${star(204, 78, 6.8, "#FFE066")}
      ${star(194, 128, 5.4, "#FFCA3A")}
      ${star(216, 104, 4.1, "#FFF2A6")}

      <!-- fluttering confetti bits -->
      <rect x="16" y="76" width="8" height="3.6" rx="1" fill="#C8322B" stroke="${INK}" stroke-width="1.1" transform="rotate(-28 20 77.8)"/>
      <rect x="52" y="72" width="7" height="3.4" rx="1" fill="#FFD24C" stroke="${INK}" stroke-width="1.1" transform="rotate(34 55.5 73.7)"/>
      <rect x="20" y="109" width="7.5" height="3.4" rx="1" fill="#E8A838" stroke="${INK}" stroke-width="1.1" transform="rotate(20 23.7 110.7)"/>
      <rect x="64" y="60" width="6.5" height="3" rx="1" fill="#58C472" stroke="${INK}" stroke-width="1.1" transform="rotate(-40 67.2 61.5)"/>
      <rect x="180" y="72" width="7.5" height="3.4" rx="1" fill="#C8322B" stroke="${INK}" stroke-width="1.1" transform="rotate(24 183.7 73.7)"/>
      <rect x="212" y="64" width="6.5" height="3.2" rx="1" fill="#FFD24C" stroke="${INK}" stroke-width="1.1" transform="rotate(-32 215.2 65.6)"/>
      <rect x="182" y="104" width="8" height="3.4" rx="1" fill="#E8A838" stroke="${INK}" stroke-width="1.1" transform="rotate(-18 186 105.7)"/>
      <rect x="208" y="140" width="7.5" height="3.5" rx="1" fill="#C8322B" stroke="${INK}" stroke-width="1.1" transform="rotate(38 211.7 141.7)"/>
      <rect x="174" y="144" width="6.5" height="3" rx="1" fill="#FFD24C" stroke="${INK}" stroke-width="1.1" transform="rotate(-26 177.2 145.5)"/>
    </g>
  `;
}

