# Dakkle — Daily Dice Duels

[![CI](https://github.com/evan-freeman/dakkle/actions/workflows/ci.yml/badge.svg)](https://github.com/evan-freeman/dakkle/actions/workflows/ci.yml)

**Play live:** https://dakkle.cloud.run/ &nbsp;·&nbsp; **Unit Roster:** https://dakkle.cloud.run/?roster=1

A fast, free, unofficial tabletop MathHammer daily duel game. Every day everyone gets the same 5 escalating point-matched **Cage Match** matchups—ending with a Colossal Boss. Tap who you think wins, watch 1,200 simulated 11th-Edition fights play out with tumbling felt dice and a top-down mini-RTS replay, and inspect the combat math if you want to dig deeper.

![Dakkle gameplay preview](assets/readme-hero.png)

## How It Works

- **Monte Carlo 11th-Ed Combat Engine ([`rules/engine-11e.js`](rules/engine-11e.js), [`engine.js`](engine.js)):** Pure ES module simulator implementing 11th Edition Core Rules v1.7 combat resolution—Hit → Wound (S vs. T) → Armor/Invuln Save → Damage → Feel No Pain—with weapon keywords (Rapid Fire, Blast, Cleave, Lethal/Sustained Hits, Devastating Wounds, Anti-X, Melta after damage modifiers, Lance, Heavy, Hazardous, Fights First, Close-Quarters). Duels run to 0 Wounds (40-round stalemate cap) with alternating activations.
- **Structured Data Pipeline ([`scripts/import-roster.mjs`](scripts/import-roster.mjs) → [`scripts/audit-rules.mjs`](scripts/audit-rules.mjs) → [`roster.js`](roster.js)):** Unit stats, weapon profiles, and points are generated from [40kdc-data](https://40kdc.alpacasoft.dev) (CC BY 4.0) and **frozen at the Dec 9, 2026 Munitorum Field Manual**. Only numbers and keyword names are included—zero copied rulebook prose. The audit script checks all 72 units for hygiene and runs 20 deterministic rules tests.
- **Lazy-Loaded Hand-Coded SVG Doodles ([`doodles.js`](doodles.js), [`doodles/`](doodles/)):** 72 unique napkin/Flork-style SVG units split across 15 faction modules (`idle`, `victory`, and `ko` poses, with unmirrored speech bubbles and proportional tabletop height rulers). Modules are dynamically imported on demand so Floor 1 only downloads what it renders.
- **Deterministic Daily Seeding & Web Worker ([`sim.worker.js`](sim.worker.js), [`simClient.js`](simClient.js)):** Daily runs are seeded by date (`tiow-dungeon-v4::YYYY-MM-DD`) so everyone gets identical matchups, win percentages, and outcomes. Simulations run off the main thread with lazy floor-by-floor pre-warming and transparent synchronous fallback.
- **Zero-Build, Hardened Static Server ([`server.js`](server.js)):** Zero runtime npm dependencies. Serves an explicit file allowlist with Brotli/gzip compression, ETag `304` revalidation, ES-module-safe caching, strict CSP/security headers, `/health`, and a tiny cookieless visit & completion log counter (`POST /api/event`, zero IPs/cookies/PII).

## Project Structure

| Path | Purpose |
| --- | --- |
| `index.html` / `styles/` | Responsive UI split across 7 cascade-ordered stylesheets |
| `app.js` / `ui/` | App coordinator plus `dom`, `badges`, `aboutModal`, `onboarding`, `rosterView`, `clashFx`, `drawer`, `scorecard` modules |
| `rules/engine-11e.js` | Standalone 11th-Ed Core Rules v1.7 volley & keyword evaluator |
| `engine.js` | Cage Match Monte Carlo simulator, economy calculator, seeded Daily & Endless generators |
| `data.js` / `roster.js` | Stage definitions, 12 twists, 8 bosses, and generated 72-unit roster |
| `doodles.js` / `doodles/` | Lazy-loaded hand-coded SVG doodles (15 faction modules, CC BY-NC 4.0) |
| `dicetray.js` / `battlemap.js` / `combatVfx.js` | Felt D6 dice tray, top-down mini-RTS battle map, Close-Quarters & melee VFX |
| `storage.js` / `share.js` / `audio.js` | Local persistence & archive, `?duel=` codec & PNG scorecard export, Web Audio SFX (muted by default) |
| `server.js` | Hardened zero-dependency Node static server & cookieless beacon endpoint |
| `scripts/` / `tests/` | Roster import/build/audit scripts, OG image generator, log stats reader, and `node:test` suites |

## How It Was Built (Human vs. AI Agents)

<!-- TODO(evan): edit this section into your own voice before flipping the repo public -->
This project was built collaboratively with AI coding agents under my direction. I set the product concept, visual style, rules parity targets, UX priorities, and scope decisions (including hallway-testing with a non-40k player and choosing full transparency over marketing). Coding agents implemented the simulation engine, modular refactors, SVG doodle code (no image generators were used), automated tests, and documentation under iterative review.

## Local Development, Testing & Stats

Requires Node.js 22+. No build step is needed to run the app:

```bash
npm start          # Serve locally at http://127.0.0.1:8080
npm run check      # ESLint + Prettier check
npm test           # Offline node:test suite (rules, hygiene, doodles, determinism, server)
npm run test:mfm   # Optional live check vs. Dec 9, 2026 Munitorum Field Manual
npm run build:og   # Regenerate assets/readme-hero.png (requires headless Chrome)
npm run stats      # Read cookieless view/completion counts from Cloud Run logs
```

## Licenses & Disclaimers

- **Code:** [MIT License](LICENSE)
- **Doodle Art (`doodles/`):** [CC BY-NC 4.0](doodles/LICENSE)
- **Unit Data:** Powered by [40kdc-data](https://40kdc.alpacasoft.dev) (CC BY 4.0), frozen at the Dec 9, 2026 Munitorum Field Manual.
- **Games Workshop:** Unofficial, free, non-commercial fan parody. Not affiliated with, sponsored, or endorsed by Games Workshop Ltd. All unit names, faction names, and trademarks remain the property of their respective owners.
