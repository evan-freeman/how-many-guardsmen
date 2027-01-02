// About, AI disclosure, data attribution, and legal disclaimer modal.
import { ROSTER_ATTRIBUTION } from "../data.js";
import { sound } from "../audio.js";
import { $ } from "./dom.js";

let aboutLastFocus = null;
let aboutDelegatedBound = false;

export function isAboutModalOpen() {
  const el = $("about-modal-backdrop");
  return Boolean(el && !el.classList.contains("hidden"));
}

export function closeAboutModal() {
  const el = $("about-modal-backdrop");
  if (!el) return;
  el.classList.add("hidden");
  el.setAttribute("aria-hidden", "true");
  document.body.classList.remove("about-modal-open");
  if (aboutLastFocus && typeof aboutLastFocus.focus === "function") {
    aboutLastFocus.focus();
  }
  aboutLastFocus = null;
}

export function openAboutModal(triggerEl = null) {
  aboutLastFocus = triggerEl || document.activeElement;
  let backdrop = $("about-modal-backdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = "about-modal-backdrop";
    backdrop.className = "about-modal-backdrop hidden";
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.innerHTML = `
      <div id="about-modal" class="about-modal" role="dialog" aria-modal="true" aria-labelledby="about-title">
        <div class="about-head">
          <div>
            <h2 id="about-title" class="about-title font-display">ABOUT DAKKLE</h2>
            <div class="about-sub font-display">DAILY DICE DUELS</div>
          </div>
          <button type="button" id="about-close" class="icon-btn font-display" aria-label="Close About and Disclaimer">CLOSE ✕</button>
        </div>
        <div class="about-body">
          <div class="about-section">
            <h3 class="font-display">WHAT IS DAKKLE?</h3>
            <p>A free, non-commercial, unofficial satirical fan toy for quick daily head-to-head tabletop matchups—inspired by the tabletop wargaming community&rsquo;s long-standing <strong>MathHammer</strong> probability tradition.</p>
          </div>
          <div class="about-section">
            <h3 class="font-display">HOW BATTLES WORK</h3>
            <p>An original Monte Carlo &ldquo;Cage Match&rdquo; simulator (1,200 trials per duel) applying <strong>11th Edition Core Rules v1.7</strong> combat math: Hit &rarr; Wound (Strength vs. Toughness) &rarr; Armor/Invuln Save &rarr; Damage &rarr; Feel No Pain, plus weapon keywords like Rapid Fire, Blast, Lethal/Sustained Hits, Devastating Wounds, Anti-X, Melta, Lance, Heavy, Hazardous and Close-Quarters. Duels fight to 0 Wounds (40-round stalemate cap). Stratagems, detachment rules, leader attachments, movement and objectives are left out for snappy duels.</p>
          </div>
          <div class="about-section about-data">
            <h3 class="font-display">DATA SOURCES</h3>
            <p>Data frozen at the <strong>Dec 9, 2026 Munitorum Field Manual</strong>: <a class="footer-link" href="${ROSTER_ATTRIBUTION?.url || "https://40kdc.alpacasoft.dev"}" target="_blank" rel="noopener noreferrer"><strong>${ROSTER_ATTRIBUTION?.label || "Powered by 40kdc-data"}</strong></a> (${ROSTER_ATTRIBUTION?.license || "CC BY 4.0"}). Only numbers and keyword names are used&mdash;no rules text. Plastic receipts use a US MSRP retail snapshot (Forge World prices estimated).</p>
          </div>
          <div class="about-section">
            <h3 class="font-display">HOW IT WAS BUILT</h3>
            <p>Built with AI coding agents under the author&rsquo;s direction. All 72 unit doodles are hand-written SVG code (no image generators), sound effects are synthesized via Web Audio, and unit numbers/keyword names come from 40kdc-data with zero copied rulebook prose. Source on <a class="footer-link" href="https://github.com/evan-freeman/dakkle" target="_blank" rel="noopener noreferrer">GitHub</a>.</p>
          </div>
          <div class="about-section about-legal">
            <h3 class="font-display">LEGAL &amp; TRADEMARKS</h3>
            <p>Dakkle is an independent fan parody and is <strong>not</strong> affiliated with, sponsored, or endorsed by Games Workshop Ltd. or any third-party calculator site. All referenced tabletop unit names, faction names, and trademarks (including Warhammer 40,000) remain the property of their respective owners.</p>
          </div>
        </div>
      </div>`;
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop || e.target.closest("#about-close")) {
        if (sound?.playClick) sound.playClick();
        closeAboutModal();
      }
    });
    document.body.appendChild(backdrop);
  }
  backdrop.classList.remove("hidden");
  backdrop.setAttribute("aria-hidden", "false");
  document.body.classList.add("about-modal-open");
  const closeBtn = $("about-close");
  if (closeBtn) closeBtn.focus();
}

export function bindAboutModalDelegation() {
  if (aboutDelegatedBound) return;
  aboutDelegatedBound = true;
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-open-about]");
    if (!trigger) return;
    e.preventDefault();
    if (sound?.playClick) sound.playClick();
    openAboutModal(trigger);
  });
}

