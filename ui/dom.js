// Small DOM & formatting helpers shared across UI modules.

export const $ = (id) => document.getElementById(id);

export const escHtml = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export function extractBubble(svg) {
  const m = svg.match(/aria-label="([^"]*) doodle"/);
  return m
    ? m[1]
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
    : "";
}

export function formatHeightLabel(unit, getUnitHeightIn) {
  const h = getUnitHeightIn(unit);
  return Number.isInteger(h) ? String(h) : h.toFixed(1).replace(/\.0$/, "");
}

export function copyText(text, btnEl, idleText, okText = "COPIED! ✓") {
  const done = () => {
    if (!btnEl) return;
    btnEl.textContent = okText;
    setTimeout(() => {
      btnEl.textContent = idleText;
    }, 1700);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(done)
      .catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}

export function fallbackCopy(text, cb) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
  } catch {}
  document.body.removeChild(ta);
  if (cb) cb();
}
