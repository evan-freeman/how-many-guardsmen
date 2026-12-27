# Who Would Win? — 40k MathHammer Dungeon

A grimdark, zero-build Warhammer 40,000 **Head-to-Head Duel** game hosted on GitHub Pages. Pick which side wins each point-matched MathHammer matchup across a **5-floor escalating Daily Dungeon** — ending in a **3,500-point Warlord Titan Boss Battle** — then see the real-world plastic cost comparison receipt.

**Live app:** https://evan-freeman.github.io/how-many-guardsmen/

## How It Works
- **Daily 5-Floor Dungeon** (deterministic daily seed via Mulberry32 PRNG — same run for everyone each day, zero duplicate units):
  1. **Floor I — Skirmish** (`~120–160 pts`): Infantry vs. Infantry
  2. **Floor II — Elite Trial** (`~240–320 pts`): Elites or Monsters vs. Horde / Peers
  3. **Floor III — Warp Twist** (`~340–420 pts`): Primarch / Hero matchup with an active battlefield modifier (`MELEE PIT`, `RAPID FIRE AMBUSH`, `LETHAL HITS SURGE`, `FORTIFIED COVER`, `GUNLINE DUEL`, or `FISHING FOR 6s`)
  4. **Floor IV — Super-Heavy** (`~480–800 pts`): Baneblade, Knight Castellan, or Ork Stompa showdown
  5. **Floor V — Titan Boss** (`3,500 pts`): 1× **Warlord Battle Titan** vs. 3,500 points of challengers
- **Endless Arena:** Unlimited point-matched matchups across every weight class with streak tracking (`localStorage`).
- **Dual-Sided MathHammer Engine (`engine.js`):** 19 dual-sided 10th-edition-inspired units with offensive & defensive stats, auto-selected optimal melee profiles (`Strike` vs. `Sweep`), *Big Guns Never Tire*, capped *Blast*, *Cover*, ranged-only invulnerable saves, *Feel No Pain*, damage modifiers (`-1D`, `½D`), and *Anti-Monster/Vehicle*. Every duel runs 1,500 Monte Carlo trials with exact discrete overkill tracking and conditional per-winner HP timelines (zero upward wound-healing artifacts).
- **Zero-AI Comedy Art Switcher (`📷 MEMES` | `✏️ DOODLES`):** Defaults to literal *"Who Would Win?"* Wikimedia Commons meme photography (`memeArt.js`, 6 bundled locally in `assets/memes/` + 13 verified CC/PD photos with offline fallback), with a one-click toggle to 19 bespoke Flork-style napkin doodles on lined notebook paper (`doodles.js` — zero mirrored speech bubbles).
- **Live 10th-Ed Tumbling Felt Dice Tray (`dicetray.js`):** Opens inside the arena whenever you **Roll for Wounds!**, animating real D6 physics across **Hit → Wound → Save** using `duel.funnels` math (including *Torrent*, *Lethal Hits*, *Sustained Hits*, *Twin-Linked*, *Devastating Wounds*, and armor/invuln saves). Re-rollable and side-flippable post-reveal!
- **Hidden `⚙ NERD MODE` Drawer:** Sealed behind an Inquisitorial wax seal until you pick and **Roll for Wounds!** Post-reveal unlocks Monte Carlo split stats, Attrition Curve & Victory Turn Histogram charts, dual weapon survival funnels, plastic/hobby logistics, and an unrestricted **Duel Sandbox** lab.

## Running Locally
Zero build step — pure ES modules, HTML, CSS, and Web Audio synth SFX:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Files
- `index.html` — Dungeon arena, art switcher, dual contender cards, live felt dice tray, Roll for Wounds deck, reveal receipt, scorecard, credits, and Nerd Mode drawer
- `styles.css` — Grimdark Imperial propaganda × arcade UI theme (responsive down to 375px mobile)
- `data.js` — Unified 19-unit dual-sided catalog, meme captions, dungeon stages, twists, and ranks
- `engine.js` — Dice parser, exact weapon evaluator, fast Monte Carlo duel simulator (with conditional `winnerTimeline`), economy receipt, and dungeon generator
- `memeArt.js` — Verified Wikimedia Commons meme photo registry with CC/PD credits & graceful fallback
- `assets/memes/` — 6 locally bundled 480×480 square-cropped CC/PD meme photographs
- `doodles.js` — 19 bespoke Flork/napkin doodle SVGs on lined notebook paper
- `dicetray.js` — Live physics-animated felt D6 dice tray synced to 10th-ed weapon math
- `audio.js` — Zero-dependency Web Audio synth (dice rattle & wooden tray taps, weapon volleys, explosions, stamp thunk, fanfare)
- `app.js` — Game controller, dual-sided 2D canvas clash animation, art switcher, charts, scorecard, and sandbox lab

*Unofficial fan-made satirical MathHammer toy. Approximate 10th-edition tabletop profiles and rounded US retail prices for comedy.*
