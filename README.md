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
- **Dual-Sided MathHammer Engine (`engine.js`):** 19 dual-sided 10th-edition-inspired units with offensive & defensive stats, auto-selected optimal melee profiles (`Strike` vs. `Sweep`), *Big Guns Never Tire*, capped *Blast*, *Cover*, ranged-only invulnerable saves, *Feel No Pain*, damage modifiers (`-1D`, `½D`), and *Anti-Monster/Vehicle*. Every duel runs 1,500 Monte Carlo trials with exact discrete overkill tracking.
- **Classic "Who Would Win?" Meme Framing:** Pairs grandiose lore descriptions against deadpan `"N [adjective] bois"` captions beneath 20 custom hand-coded SVG propaganda portraits (`portraits.js` — zero AI art, zero copyrighted images).
- **Hidden `⚙ NERD MODE` Drawer:** Sealed behind an Inquisitorial wax seal until you pick and **Roll for Wounds!** Post-reveal unlocks Monte Carlo split stats, Attrition Curve & Victory Turn Histogram charts, dual weapon survival funnels, plastic/hobby logistics, and an unrestricted **Duel Sandbox** lab.

## Running Locally
Zero build step — pure ES modules, HTML, CSS, and Web Audio synth SFX:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Files
- `index.html` — Dungeon arena, dual contender cards, Roll for Wounds deck, reveal receipt, scorecard, and Nerd Mode drawer
- `styles.css` — Grimdark Imperial propaganda × arcade UI theme (responsive down to 375px mobile)
- `data.js` — Unified 19-unit dual-sided catalog, meme captions, dungeon stages, twists, and ranks
- `engine.js` — Dice parser, exact weapon evaluator, fast Monte Carlo duel simulator, economy receipt, and dungeon generator
- `portraits.js` — 20 bespoke hand-coded inline SVG propaganda portraits
- `audio.js` — Zero-dependency Web Audio synth (dice rattle, weapon volleys, explosions, stamp thunk, fanfare)
- `app.js` — Game controller, dual-sided 2D canvas clash animation, charts, scorecard, and sandbox lab

*Unofficial fan-made satirical MathHammer toy. Approximate 10th-edition tabletop profiles and rounded US retail prices for comedy.*
