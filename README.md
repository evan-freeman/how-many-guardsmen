# Who Would Win? — 40k MathHammer Dungeon

A grimdark, zero-build Warhammer 40,000 **Head-to-Head Duel** game hosted on GitHub Pages. Click your champion to instantly fight across a **5-floor escalating Daily Dungeon** — ending in a **3,500-point Warlord Titan Boss Battle** — sized to fit cleanly on a single desktop or mobile screen with zero scrolling.

**Live app:** https://evan-freeman.github.io/how-many-guardsmen/

## How It Works
- **Daily 5-Floor Dungeon** (deterministic daily seed via Mulberry32 PRNG — same run for everyone each day, zero duplicate units):
  1. **Floor I — Skirmish** (`~120–160 pts`): Infantry vs. Infantry
  2. **Floor II — Elite Trial** (`~240–320 pts`): Elites or Monsters vs. Horde / Peers
  3. **Floor III — Warp Twist** (`~340–420 pts`): Primarch / Hero matchup with an active battlefield modifier (`MELEE PIT`, `RAPID FIRE AMBUSH`, `LETHAL HITS SURGE`, `FORTIFIED COVER`, `GUNLINE DUEL`, or `FISHING FOR 6s`)
  4. **Floor IV — Super-Heavy** (`~480–800 pts`): Baneblade, Knight Castellan, or Ork Stompa showdown
  5. **Floor V — Titan Boss** (`3,500 pts`): 1× **Warlord Battle Titan** vs. 3,500 points of challengers
- **Endless Arena:** Unlimited point-matched matchups across every weight class with streak tracking (`localStorage`).
- **One-Click Instant Fight:** No separate confirm button — click either champion card (or press `A`/`1`/`←` or `B`/`2`/`→`) to lock in your pick, fire dual projectile volleys, swap the loser into an expressive KO doodle, and slam the rubber verdict stamp in ~1.15s. Press `Enter`/`Space` to descend straight to the next floor.
- **Zero-Scroll Single-Screen Arena:** Unified compact header, slim 5-floor stepper, height-clamped contender cards, compact tumbling felt dice tray, and a sleek reveal bar fit comfortably inside `1280×720`, `1280×800`, and `375×812` viewports.
- **Dual-Sided MathHammer Engine (`engine.js`):** 19 dual-sided 10th-edition-inspired units with offensive & defensive stats, auto-selected optimal melee profiles (`Strike` vs. `Sweep`), *Big Guns Never Tire*, capped *Blast*, *Cover*, ranged-only invulnerable saves, *Feel No Pain*, damage modifiers (`-1D`, `½D`), and *Anti-Monster/Vehicle*. Every duel runs 1,500 Monte Carlo trials across authentic **5 Battle Rounds (10th Edition)** with exact discrete overkill tracking, clearly separating **Tabled (KO, `0 W`)** victories from **5-Round Time Decisions (`% HP remaining`)** via conditional `winnerTimeline` curves.
- **Modular Napkin Doodles (`doodles.js` & `doodles/`):** 19 original Flork-style sock-puppet doodle SVGs split across faction modules (`core.js`, `imperium_troops.js`, `imperium_heavy.js`, `chaos.js`, `xenos.js`) on lined notebook paper with non-mirrored speech bubbles and bespoke **idle** and **KO** expressions (replacing the center `K.O.` pill) — zero AI art and zero external image requests. Visit `?gallery=1` for the built-in dev contact sheet showing `idle (A)`, `ko (A)`, and `ko (B)` side by side.
- **Compact Live 10th-Ed Tumbling Felt Dice Tray (`dicetray.js`):** Pops open inside the arena the instant you click a champion, animating real D6 physics across **Hit → Wound → Save** in ~980ms using `duel.funnels` math (including *Torrent*, *Lethal Hits*, *Sustained Hits*, *Twin-Linked*, *Devastating Wounds*, and armor/invuln saves). Includes compact post-reveal re-roll (`🎲`) and side-flip (`⇄`) icon buttons.
- **`⚙ DETAILS` / Nerd Mode Drawer:**
  - **Pre-reveal:** Displays a non-spoiler **Contender Dossier** (exact 10th-ed `T`, `Sv/Invuln/FNP`, `W`, `DmgMod`, and weapon lines) above the Inquisitorial Wax Seal.
  - **Post-reveal:** Unlocks the torn-parchment **Munitorum Plastic Cost Comparison Receipt**, Monte Carlo split stats, Attrition Curve & Victory Turn Histogram charts, dual weapon survival funnels, plastic/hobby logistics (with Paint Pace switcher), and an unrestricted **Duel Sandbox** tab.

## Running Locally
Zero build step — pure ES modules, HTML, CSS, and Web Audio synth SFX:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` (or `http://localhost:8080/?gallery=1` for the doodle art contact sheet).

## Files
- `index.html` — Unified compact header, slim 5-floor stepper, doodle-first duel stage, compact felt dice tray, reveal deck, scorecard, and Details drawer
- `styles.css` — Zero-scroll grimdark Imperial propaganda × arcade UI theme (responsive down to `375×812`) plus `?gallery=1` contact sheet styles
- `data.js` — Unified 19-unit dual-sided catalog, captions, dungeon stages, twists, and ranks
- `engine.js` — Dice parser, exact weapon evaluator, fast Monte Carlo duel simulator (with conditional `winnerTimeline`), economy receipt, and dungeon generator
- `doodles.js` — Thin registry barrel over `doodles/*.js` exporting `DOODLE_IDS` and `renderDoodleSVG(unitId, side, state)` (`idle` / `ko`)
- `doodles/` — Modular faction doodle art (`core.js`, `imperium_troops.js`, `imperium_heavy.js`, `chaos.js`, `xenos.js`)
- `dicetray.js` — Compact physics-animated felt D6 dice tray synced to 10th-ed weapon math (~980ms)
- `audio.js` — Zero-dependency Web Audio synth (pick pop, dice rattle & tray taps, weapon volleys, explosions, stamp thunk, fanfare)
- `app.js` — Game controller, single-click combat loop, 2D canvas clash animation, expressive KO doodle swap climax, `?gallery=1` contact sheet, Contender Dossier, Plastic Cost Receipt, charts, scorecard, and sandbox lab

*Unofficial fan-made satirical MathHammer toy. Approximate 10th-edition tabletop profiles and rounded US retail prices for comedy.*
