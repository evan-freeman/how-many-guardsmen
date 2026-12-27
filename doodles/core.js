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
  const bx = isB ? 12 : 228 - bw;
  const by = 14;
  const tailX = isB ? bx + bw - 22 : bx + 22;
  const tailTipX = isB ? tailX + 12 : tailX - 12;
  const cx = bx + bw / 2;
  const fontSize = len >= 12 ? 12.5 : len >= 10 ? 13 : 14;
  const rot = isKO ? (isB ? -4.5 : 4.5) : (isB ? -2.5 : 2.5);
  const fill = isKO ? "#FFF7F5" : "#FFFFFF";
  const stroke = isKO ? "#7D1B16" : INK;
  const textColor = isKO ? "#6E1813" : INK;
  return `
    <g transform="rotate(${rot} ${cx} ${by + bh / 2})">
      <path d="M${bx + 10},${by} H${bx + bw - 10} Q${bx + bw},${by} ${bx + bw},${by + 10} V${by + bh - 10} Q${bx + bw},${by + bh} ${bx + bw - 10},${by + bh} H${tailX + 8} L${tailTipX},${by + bh + 12} L${tailX - 6},${by + bh} H${bx + 10} Q${bx},${by + bh} ${bx},${by + bh - 10} V${by + 10} Q${bx},${by} ${bx + 10},${by} Z"
        fill="${fill}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
      <text x="${cx}" y="${by + 20}" text-anchor="middle" font-family="'Comic Sans MS', 'Chalkboard SE', 'Marker Felt', cursive" font-size="${fontSize}" font-weight="800" fill="${textColor}">${text}</text>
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
