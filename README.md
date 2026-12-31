# Dakkle — Daily Dice Duels

**Live app:** https://dakkle.cloud.run/  
**Unit Roster:** https://dakkle.cloud.run/?roster=1

A fast, punchy, zero-AI-art grimdark tabletop MathHammer **Cage Match** duel game — zero build step, zero database, served via a tiny allowlisted static Node.js server (`server.js`) on Google Cloud Run.

## What's Inside

- **Cage Match Rules (Fight to the Death):** Every battle fights until one army hits **0 Wounds** (safety stalemate cap at Round 40), with real **KO doodles** on the defeated force and golden crown/sparkle **Victory doodles** on the winner.
- **Lazy Live + ES Module Web Worker (`sim.worker.js` / `simClient.js`):** Simulations run off the main thread in a dedicated Web Worker with stage-by-stage lazy Daily generation (`Floor I` loads first in ~40ms), background pre-warming of the next floor/matchup, and transparent synchronous fallback when Workers are unavailable.
- **72 Units Across 30+ Factions & Sub-Factions:** Includes **Leagues of Votann** (`Hearthkyn Warriors`, `Einhyr Hearthguard`, `Cthonian Beserks`, `Hekaton Land Fortress`), **Genestealer Cults**, **Aeldari**, **Harlequins**, **Drukhari**, **Adepta Sororitas**, **Adeptus Mechanicus**, **Imperial Agents**, **Grey Knights**, **Space Wolves**, **Blood Angels**, **Dark Angels**, **Black Templars**, **Astra Militarum**, **Space Marines**, **Custodes**, **Imperial Knights**, **Thousand Sons**, **Emperor's Children**, **World Eaters**, **Death Guard**, **Chaos Daemons**, **Chaos Space Marines**, **Orks**, **Tyranids**, **T'au Empire**, **Necrons**, and **8 rotating Floor V Colossal Bosses** (`Warlord Titan`, `Chaos Reaver Titan`, `T'au Manta Dropship`, `Hierophant Bio-Titan`, `Phantom Titan`, `Warhound Scout Titan`, `Khorne Lord of Skulls`, `Ork Great Gargant`).
- **72 Bespoke Flork / Napkin Doodles (`doodles/*.js`):** 14 modular faction files rendering `idle`, `victory`, and `ko` states with zero mirrored speech-bubble text and XML-escaped bubbles.
- **4 Play Modes:**
  - **Daily Dungeon:** 5 escalating seeded Cage Match floors culminating in a rotating Colossal Boss (auto-saves/resumes mid-run under `tiow-dungeon-v3::`).
  - **Endless Arena:** Infinite streak-chasing duels across all brackets and 12 tabletop twists.
  - **`$150` Arena:** Real-world GW retail USD-matched forces.
  - **Slider ("How Many?"):** Slide to estimate the exact 50/50 model breakpoint, then watch your guess clash live!
- **Deep `⚙ DETAILS` Cogitator (4 Tabs):**
  - **Math:** Pre-reveal 11th-ed dossier; post-reveal **"Why They Won"** telemetry (`FNP`, `Invuln`, `Armor`, `Overkill`, `Lethal/Dev/Sustained`, `Blast`, first-turn delta), Munitorum Plastic Cost Receipt, attrition/victory charts, weapon survival funnels, and live Web Worker badge.
  - **🗺 Map:** Pre-baked top-down **Mini-RTS Battle Map** (`battlemap.js`) with scaled `baseMm` circular miniature bases, auto-clustered mega-hordes (`583` Termagants smooth at 60fps), terrain cover, tracers, smoke puffs, `1×/2×` speed, and round scrubber.
  - **📊 Stats:** Daily Streak, Best Streak, lifetime accuracy, upset calls, boss clear rate, total plastic USD & Nuln Oil pots witnessed, plus a replayable **Past Days Archive** (doesn't touch your live streak).
  - **Sandbox:** Custom 72-unit matchup builder grouped by faction with **Match Pts**, **`🔗 Link`** friend challenges, and direct Battle Map replay, running async in the Web Worker.
- **Static Social Sharing (`share.js`):**
  - **`🔗` Challenge Links (`?duel=`):** Send any duel + your pick to a friend via compact base64url link.
  - **`📸 SHARE CARD`:** Offscreen `<canvas>` Scorecard PNG generator featuring the Floor V Boss doodle, rank stamp, 5-floor summary, and grey plastic USD total.

## Files

| File | Purpose |
| --- | --- |
| `index.html` / `styles.css` | Zero-scroll responsive UI (`375×667`, `375×812`, `1280×720`) |
| `app.js` | Game controller, clash FX canvas, modes, drawer wiring |
| `data.js` | 72-unit catalog, 8 rotating `BOSS_IDS`, 12 `TWISTS`, stages & ranks |
| `roster.js` | Generated 11th-ed roster (`node scripts/build-live-roster.mjs` from `v2/roster-v2.json`) |
| `v2/engine-v2.js` | 11th-ed Core Rules v1.7 rules core (volley resolution, keywords); audited by `node scripts/v2-audit.mjs --verify-mfm` |
| `engine.js` | 11th-ed (Core Rules v1.7) weapon evaluator adapter, Cage Match Monte Carlo engine, telemetry insights, lazy generator & transfer serializers |
| `sim.worker.js` / `simClient.js` | Dedicated ES module Web Worker + lazy pre-warming RPC client |
| `doodles.js` + `doodles/*.js` | 73 bespoke napkin doodles across 15 faction modules (`idle`, `victory`, `ko`) |
| `dicetray.js` / `audio.js` | Compact tumbling felt D6 dice tray & Web Audio SFX |
| `battlemap.js` | Pre-baked top-down mini-RTS miniature tabletop visualizer |
| `storage.js` / `share.js` | `localStorage` persistence/archive + `?duel=` codec & PNG Scorecard export |

## Local Development

```bash
python3 -m http.server 8767 --bind 127.0.0.1
# Open http://127.0.0.1:8767/ or http://127.0.0.1:8767/?roster=1
```

*Unofficial satirical MathHammer toy. 11th-edition profiles Powered by [40kdc-data](https://40kdc.alpacasoft.dev) (CC BY 4.0); US MSRP retail snapshot.*
