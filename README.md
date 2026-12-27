# Guess How Many? — 40k MathHammer Arcade

A grimdark, satirical Warhammer 40,000 guessing game: **how many expendable soldiers does it take to bring down a Primarch, Knight, or Warlord Titan?**

**Live App (GitHub Pages):** https://evan-freeman.github.io/how-many-guardsmen/

## Features

- **Daily 5-Round Challenge & Endless Mode** — Seeded daily matchups (same 5 rounds for everyone each day) with a Wordle-style spoiler-free scorecard, plus infinite random rounds.
- **20 Hand-Coded SVG Propaganda Portraits** — Woodcut/comic-ink vector art for every attacker and target. No AI art, no copyrighted wiki scraping, zero external image dependencies.
- **Animated 2D Portrait Clashes + Web Audio SFX** — Weapon-specific projectiles (lasbeams, flying Krieg shovels, gauss rods, bolt rounds, bio-spores), screen shake, boss counter-swipes, raining `$` bills on overkill, and slammed rubber verdict stamps (`TOO FEW!`, `OVERKILL!`, `DIRECT HIT!`, `BULLSEYE!`).
- **Hidden `⚙ NERD MODE` Drawer** — Exact discrete 40k MathHammer stays out of sight until you click in:
  - **Round Math** (sealed until you guess!): Single-shot survival funnel, 50/80/95/99% confidence table, dice buckets, painting time & Nuln Oil pots, physical range fit check, and exact Kill Curve / Damage PMF charts.
  - **Sandbox Lab**: Unrestricted calculator with all Orders, keywords, cover/invuln rules, and a sortable all-attackers comparison table.

## Run Locally

Zero build step required — just serve the folder over HTTP:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Math & Rules Notes

- Uses exact discrete probability convolution with binary exponentiation (no normal approximation) and exact Markov matrix exponentiation for multi-model multi-damage overkill (e.g., `5x Deathwing Knights`).
- Models 10th/11th-ed style cover rules (no improvement to `3+` or better vs `AP 0`), ranged-only invulnerable saves ignored in melee, `-1D` / `Halve Damage`, Feel No Pain, Lethal Hits, Sustained Hits 1, and Devastating Wounds.
- Unit stats and US retail prices are approximate estimates rounded for comedy and hobby budgeting.

*Unofficial fan-made project. Not affiliated with Games Workshop.*
