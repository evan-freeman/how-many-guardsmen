// First-visit 3-step skippable onboarding hints (non-blocking, shown once).
const ONBOARDING_KEY = "dakkle_onboarding_v1";

const STEPS = [
  {
    idx: 0,
    label: "1 / 3",
    text: "Who wins this fight? Tap either fighter card to lock your pick.",
    nextLabel: null,
  },
  {
    idx: 1,
    label: "2 / 3",
    text: "1,200 simulated 11th-Ed fights decide the winner. Use the dice tray or 🗺 BATTLE to inspect.",
    nextLabel: "Next",
  },
  {
    idx: 2,
    label: "3 / 3",
    text: "Survive 5 escalating fights to clear today's dungeon. Everyone gets the same 5 duels.",
    nextLabel: "Got it",
  },
];

function isDone() {
  try {
    return localStorage.getItem(ONBOARDING_KEY) === "done";
  } catch {
    return true;
  }
}

function markDone() {
  try {
    localStorage.setItem(ONBOARDING_KEY, "done");
  } catch {
    // Ignore storage errors (private browsing)
  }
}

export function createOnboarding() {
  let stepIdx = isDone() ? -1 : 0;
  let bound = false;

  function ensureEl() {
    let el = document.getElementById("onboarding-bar");
    if (!el) {
      el = document.createElement("aside");
      el.id = "onboarding-bar";
      el.className = "onboarding-bar hidden";
      el.setAttribute("aria-live", "polite");
      const arena = document.getElementById("arena-frame");
      if (arena?.parentElement) {
        arena.parentElement.insertBefore(el, arena.nextSibling);
      } else {
        document.body.appendChild(el);
      }
    }
    if (!bound) {
      bound = true;
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-ob-skip]")) {
          stepIdx = -1;
          markDone();
          el.classList.add("hidden");
        } else if (e.target.closest("[data-ob-next]")) {
          if (stepIdx >= STEPS.length - 1) {
            stepIdx = -1;
            markDone();
            el.classList.add("hidden");
          } else {
            stepIdx += 1;
            renderCurrent();
          }
        }
      });
    }
    return el;
  }

  function renderCurrent() {
    const el = ensureEl();
    if (stepIdx < 0 || stepIdx >= STEPS.length) {
      el.classList.add("hidden");
      return;
    }
    const step = STEPS[stepIdx];
    const nextBtn = step.nextLabel
      ? `<button type="button" class="ob-btn ob-next font-display" data-ob-next="1">${step.nextLabel}</button>`
      : "";
    el.innerHTML = `
      <span class="ob-step font-mono-num">${step.label}</span>
      <span class="ob-text">${step.text}</span>
      <span class="ob-actions">
        ${nextBtn}
        <button type="button" class="ob-btn ob-skip font-display" data-ob-skip="1" aria-label="Skip hints">Skip</button>
      </span>`;
    el.classList.remove("hidden");
  }

  function sync(phase) {
    if (stepIdx < 0) {
      document.getElementById("onboarding-bar")?.classList.add("hidden");
      return;
    }
    if (phase === "scorecard") {
      stepIdx = -1;
      markDone();
      document.getElementById("onboarding-bar")?.classList.add("hidden");
      return;
    }
    if (phase === "pick" && stepIdx === 0) {
      renderCurrent();
      return;
    }
    if (phase === "reveal" && stepIdx === 0) {
      stepIdx = 1;
      renderCurrent();
      return;
    }
    if (phase === "reveal" && (stepIdx === 1 || stepIdx === 2)) {
      renderCurrent();
      return;
    }
    if (phase === "clashing") {
      document.getElementById("onboarding-bar")?.classList.add("hidden");
      return;
    }
    if (phase === "pick" && stepIdx >= 1) {
      // User already clicked Next Duel — dismiss tips gracefully
      stepIdx = -1;
      markDone();
      document.getElementById("onboarding-bar")?.classList.add("hidden");
    }
  }

  return { sync };
}
