# Roadmap — Dakkle (Daily Dice Duels)

**Live app:** https://dakkle.cloud.run/  
**Current baseline:** commit `4a71fdf` (2027-01-01): 72 units from 40kdc-data (11th Ed Core Rules v1.7, Dec 9 2026 MFM), `rules/engine-11e.js` live, 72 lazy-loaded hand-coded SVG doodles, ESLint/Prettier + 19/19 offline tests + green GitHub Actions CI, Cloud Run (`doodlehammer-00007-t4w`, us-east1).

---

## ▶ Portfolio Launch Plan *(16 / 17 issues shipped — history scrubbed, awaiting final audit to flip public)*

**Goal:** a polished, public GitHub repo and the live app as a portfolio piece for developers and hiring managers. This is **not** a public launch campaign; the research below ruled out the main 40k subreddits.
**Done when:**

- A 30-second, no-40k-knowledge visitor gets it.
- The README tells the build story honestly.
- Lint, tests and CI are green.
- The repo is public.

### Tracked in GitHub Issues

Actionable tasks live in GitHub Issues grouped under 4 milestones:

**Phase 1: App Atlas** ([Milestone 1](https://github.com/evan-freeman/dakkle/milestone/1))

- [x] [#3](https://github.com/evan-freeman/dakkle/issues/3) Build interactive App Atlas review page (all screens, desktop + mobile)

**Phase 2: Clarity & Polish** ([Milestone 2](https://github.com/evan-freeman/dakkle/milestone/2))

- [x] [#4](https://github.com/evan-freeman/dakkle/issues/4) First-time UX clarity pass (pick prompt, coach marks, plain-English result, next/end states)
- [x] [#5](https://github.com/evan-freeman/dakkle/issues/5) Default sound to muted with a clear toggle
- [x] [#6](https://github.com/evan-freeman/dakkle/issues/6) Add Open Graph & Twitter link-preview card from hand-coded SVG doodles
- [x] [#7](https://github.com/evan-freeman/dakkle/issues/7) Harden server.js: gzip/brotli compression, ES-module-safe caching, security headers & /health
- [x] [#17](https://github.com/evan-freeman/dakkle/issues/17) Update clash and battle map VFX from 10th-Ed BGNT to 11th-Ed Close-Quarters
- [x] [#18](https://github.com/evan-freeman/dakkle/issues/18) Lazy-load faction doodle modules on demand in doodles.js

**Phase 3: Code Cleanup, Tests & CI** ([Milestone 3](https://github.com/evan-freeman/dakkle/milestone/3))

- [x] [#8](https://github.com/evan-freeman/dakkle/issues/8) Remove dead code, retired Gargant doodle, hardcoded devbox path, and stale comments
- [x] [#9](https://github.com/evan-freeman/dakkle/issues/9) Split app.js (158 KB) into focused native ES modules
- [x] [#10](https://github.com/evan-freeman/dakkle/issues/10) Fold v2/ directory and workbench naming into permanent project structure
- [x] [#11](https://github.com/evan-freeman/dakkle/issues/11) Add ESLint and Prettier with a single npm run check script
- [x] [#12](https://github.com/evan-freeman/dakkle/issues/12) Wire offline npm test suite and GitHub Actions CI
- [x] [#19](https://github.com/evan-freeman/dakkle/issues/19) Prune dead rules and modularize styles.css (6,142 lines / 132 KB)

**Phase 4: Go Public** ([Milestone 4](https://github.com/evan-freeman/dakkle/milestone/4))

- [x] [#13](https://github.com/evan-freeman/dakkle/issues/13) Add licenses, GW disclaimer, frozen data date, and honest AI disclosure
- [x] [#14](https://github.com/evan-freeman/dakkle/issues/14) Rewrite README.md as a portfolio case study
- [x] [#15](https://github.com/evan-freeman/dakkle/issues/15) Add tiny cookieless visit & daily-completion counter (server logs + npm run stats)
- [ ] [#16](https://github.com/evan-freeman/dakkle/issues/16) Pre-public security/data hygiene audit, GitHub metadata & flip repo public *(history scrubbed & stale branches deleted; awaiting final audit before flipping public)*

**Local-only note:** Rename the local checkout directory `how-many-guardsmen` → `dakkle` (not tracked on GitHub; the remote repo is already `evan-freeman/dakkle`).

**Dropped / someday:** analytics beyond the counter, error beacon, load testing and hosting changes, launch venues (Show HN, subreddits), accessibility audit, share grid, support plan, custom domain (dakkle.com is held by a domain reseller), Playwright E2E, stat tooltips, 40kdc maker courtesy note.

**Decisions:**
- Free, no ads or tip jar.
- Fully transparent about AI.
- Stay on Cloud Run Starter Tier (dakkle.cloud.run).
- Data **frozen at the Dec 9, 2026 points list**, with the date shown in the app.
- Sound muted by default.

**Launch-venue research (2026-12-31):**
- r/Warhammer40k Rule 7 bans "AI generated text or vibe coded apps" (7-day ban).
- r/WarhammerCompetitive bans AI-generated code (since 2026-06-30, post `1uk1zkv`), with reputation-based exemptions.
- Tool posts on 40k subs rarely get traction even without AI.
- If ever revisited, Show HN fits best: AI coding is fine there, but post text must be hand-written.

---

## Core Guardrails (Non-Negotiable Invariants)

1. **Zero build step on Cloud Run** — pure ES modules + `localStorage` + URL-encoded share links served by a tiny zero-dependency allowlisted Node.js server (`server.js`).
2. **Hand-coded SVG doodle identity** — no AI image generators; SVG napkin/Flork comedy art with zero mirrored `<text>` inside horizontally flipped Side B `<g>` transforms.
3. **Single-click pick & fight** — clicking a contender card (or pressing `A`/`B`/`1`/`2`/`←`/`→`) immediately locks in and runs the `~1.15s` clash cadence.
4. **Zero-scroll single-screen layout** — the entire active stage through `FLOOR N →` fits within a single viewport (`btnNext.bottom <= window.innerHeight`) on desktop (`1280×720`, `1280×800`) and mobile (`375×812`).
5. **Minimalistic default, deep detail on demand** — punchy arcade stage by default; profiles, full receipts, career stats, and archives live cleanly inside `⚙ DETAILS`.

---

## Milestone Flow

```mermaid
flowchart LR
  M1["M1: Swarm Doodle Art Pass & Reactions"] --> M2["M2: Why They Won & Richer Twists"]
  M2 --> M3["M3: Roster & Boss Expansion (36+ Units)"]
  M3 --> M4["M4: Daily Habit, Streaks & Archive"]
  M4 --> M5["M5: Static Social Sharing & Bonus Modes"]
  M5 --> M6["M6: Top-Down Mini-RTS Battle View"]
  M6 -.-> Opt["Optional Future: Live Backend Features"]
```

---

## Milestone 1 — Swarm Doodle Art Pass & Expressive KO Reactions (`P0 · Complete`)

**Goal:** Elevate the bespoke napkin doodles into a signature, hilariously expressive art style and split `doodles.js` so parallel `/swarm` art workers can polish existing units and add new factions with zero file collisions.

- **Swarm-Ready Modularization:**
  - Split monolithic `doodles.js` (503 lines) into:
    - `doodles/core.js` — shared lined notebook background, unmirrored speech-bubble renderer, shared ink/marker palette, and expression helpers (`xEye`, `spiralEye`, `bandaid`, `star`, `dizzyOrbit`, `bump`, `sweatDrop`, `groundShadow`).
    - `doodles/imperium_troops.js` — Cadian, Krieg, Intercessor, Custodian, Deathwing Knight.
    - `doodles/imperium_heavy.js` — Guilliman, Baneblade, Knight Castellan, Warlord Titan.
    - `doodles/chaos.js` — Great Unclean One, Mortarion, Angron.
    - `doodles/xenos.js` — Gretchin, Ork Boy, Ork Stompa, Termagant, Necron Warrior, Nightbringer, T'au Fire Warrior *(ready to split further as Aeldari, Drukhari, and Votann arrive in M3)*.
    - `doodles.js` — thin barrel/registry exporting `renderDoodleSVG` and `DOODLE_IDS` (preserving `marine` → `intercessor` alias).
- **Full Art Pass on All 19 Existing Doodles:**
  - Stronger silhouette separation, crisper ink weight hierarchy (`#22201D` heavy outer contour vs. fine interior details), subtle marker/highlighter color pops, and funnier faction sight-gags.
  - Verified legibility at both mobile (`132×132px`) and desktop (`200×200px`) card sizes.
- **Pure Expressive KO Doodles (Option A — No Center `K.O.` Pill):**
  - Upgrade signature to `renderDoodleSVG(unitId, side = "A", state = "idle")` supporting **`idle`** and **`ko`**.
  - On defeat, replace the old center crimson `K.O.` CSS pill with a bespoke **`ko`** doodle (`X_X` eyes, askew helmets/pauldrons/wings, band-aids, dizzy stars, tipsy KO speech bubbles like `"PEW..."`, `"CELL #REF!"`, `"NOT ENUFF..."`) with crisp light desaturation so the joke reads unobstructed.
- **Built-In Dev Art Gallery (`?gallery=1`):**
  - Lightweight contact sheet gated behind `?gallery=1` rendering all 19 units across `idle` (Side A), `ko` (Side A), and `ko` (Side B) for rapid visual QA during art swarms without affecting normal players.

### Additional Doodle States Exploration *(Queued Follow-Up)*
- **Victory pose:** smug grins, crowns/confetti/sparkle halos, celebratory poses & victory speech bubbles (e.g., `"AS CALCULATED"`, `"EZ"`, `"TOO MANY SHOVELS"`).
- **Attacking / firing clash frame:** brief dynamic mid-battle frame flashed during the `~1s` clash animation.
- **Nervous / sweating reaction:** subtle sweat drops & worried brows on coin-flip (`<60%`) odds or card hover.
- **Boss-phase hype poses:** dramatic glowing/charging idle variants for Floor V bosses.

---

## Milestone 2 — "Why They Won" Math Insights, Richer Twists & Combat Juice (`P1`)

**Goal:** Turn every reveal into an instant tabletop "aha!" moment with a crisp 1-line explanation of the decisive MathHammer factor, richer battlefield modifiers, and snappier faction-flavored combat FX.

- **1-Line "Why They Won" Takeaway (`engine.js`, `app.js`):**
  - Extend `simulateDuel()` to accumulate aggregate telemetry per side (wounds soaked by armor vs. invuln vs. FNP, Lethal/Devastating/Sustained wound shares, overkill damage wasted, Turn-1 first-mover win delta, and Blast bonus attacks).
  - Synthesize **one punchy takeaway line** for reveal / `⚙ DETAILS` (e.g., `"4+++ Feel No Pain soaked ~68 wounds"` or `"Overkill wasted 44% of D6+2 shots"`), keeping the reveal deck strictly zero-scroll.
- **Expanded Tabletop Twists (`data.js`, `engine.js`):**
  - Grow `TWISTS` from **6 → 12–14** memorable 10th-ed modifiers: e.g., *Overwatch Hell*, *Railgun Day (No Invulns)*, *4++ Warp Shield*, *Deadly Demise*, *Glass Cannon (+1 to Wound)*, *Turn-1 Alpha Strike*, *Trench Brawl (-1 to Hit Ranged)*, and *Close Quarters*.
  - Allow optional twist modifiers on Floor IV (Super-Heavy) and Floor V (Boss) for extra daily variety.
- **Faction-Flavored Clash FX (`app.js`, `audio.js`):**
  - Distinct projectile trails, impact bursts, and micro-shake profiles per weapon class (green gauss fizz, golden titan beam flare, arcing shovel clangs, Ork dakka scatter) while preserving the snappy `~1.15s` duel cadence.

---

## Milestone 3 — Roster & Boss Expansion: 19 → 36+ Units (`P1`)

**Goal:** Double unit diversity, represent every major 40k archetype, and turn Floor V into a rotating Colossal Boss Gauntlet.

- **Floor V Boss Rotation (1 → 4 Colossal Bosses):**
  - Keep **Warlord Titan** and add **Hierophant Bio-Titan** (Tyranids), **T'au Manta** (T'au Empire), and **Khorne Lord of Skulls** or **Reaver Battle Titan**, deterministically chosen per daily seed.
- **17+ New Iconic Units & Missing Factions** (with parallel `/swarm` doodles in `doodles/*.js`):
  - **Aeldari & Drukhari:** Howling Banshees, Avatar of Khaine, Kabalite Warriors.
  - **Imperium:** Battle Sisters, Skitarii Rangers, Grey Knight Paladins, Leman Russ Battle Tank, Redemptor Dreadnought, Lion El'Jonson.
  - **Chaos:** Chaos Legionaries, Abaddon the Despoiler, Rubric Marines, Magnus the Red.
  - **Xenos:** Ghazghkull Thraka, Carnifex, The Swarmlord, T'au Crisis Battlesuits, Hearthkyn Warriors (Leagues of Votann), The Silent King.
- **Seed Versioning & Roster Verification Harness:**
  - Version daily seeds (e.g., `www-40k-dungeon-v2::`) or date-gate expanded pools so archive days from Milestone 4 remain reproducible forever.
  - Add a repeatable Node verification script checking all unit stats, weapon parsing, all 3 doodle states (`idle` / `victory` / `ko`), zero flipped `<text>`, economy math, and strictly non-increasing `winnerTimeline`.

---

## Milestone 4 — Daily Habit, Persistence, Career Stats & Past Days Archive (`P2`)

**Goal:** Reward daily check-ins with persistent runs, streak tracking, lifetime accuracy telemetry, and a replayable Past Days archive — all stored locally with zero login or backend.

- **Full Run Persistence (`storage.js`):**
  - Save today's in-progress and completed Daily Dungeon picks, points, timestamps, and final rank in `localStorage` (`www40k_daily_history_v1`, alongside existing `www40k_best_streak_v1`).
  - Reloading mid-run seamlessly resumes on the current floor without resetting progress.
- **Daily Streak & Career Stats (`Stats` tab inside `⚙ DETAILS`):**
  - Current & best daily streak, dungeons completed, lifetime accuracy %, upset-call accuracy (`<65%` favorites), Floor V Boss clear rate, and cumulative grey plastic USD & Nuln Oil pots witnessed.
- **Past Days Archive:**
  - Compact day-number / date selector from `DAY_ONE_STR` (`2026-12-27`) through today so players can replay older Daily Dungeons without altering today's live streak.

---

## Milestone 5 — Static Social Sharing, Challenge Links & Bonus Modes (`P2 / P3`)

**Goal:** Make matchups effortlessly shareable in group chats/Discord and add fun side challenges while staying 100% static on GitHub Pages.

- **Shareable `?duel=` Challenge Links:**
  - Encode any revealed duel or Duel Sandbox setup + sender's pick into compact URL query/hash params (`?duel=...`).
  - Opening the link loads a focused single-fight **Challenge Card** where a friend picks first and immediately sees both picks vs. the MathHammer verdict.
- **Comic-Strip Scorecard PNG Export:**
  - One-click `📸 SHARE CARD` button on the Scorecard rendering a crisp canvas PNG (Boss doodle in victory/KO state, 5-floor badges, rank stamp, total plastic cost) with Web Share / clipboard / download support.
- **Bonus Modes (tucked cleanly into mode selector):**
  - **Dollar-Matched Arena ("Who Wins Per \$150?"):** Equalize forces by GW retail USD instead of tabletop points.
  - **Classic "How Many?" Slider Challenge:** Reintroduce the original Guardsmen-count estimation challenge as an optional mode.

---

## Milestone 6 — Top-Down Tabletop / Mini-RTS Battle Visualizer (`P2 / P3`)

**Goal:** Let players watch the matchup play out from a classic top-down tabletop / mini-RTS perspective using pre-baked turn-by-turn casualties straight from `engine.js` (zero extra simulation cost, 100% static `<canvas>`).

- **Built Directly on Existing Data:**
  - Every unit in `data.js` already carries `baseMm` (`25mm` Guardsmen up to `300mm` Warlord Titan bases), `side.count`, `engagement` (`shootout` / `clash` / `melee`), and `unit.projectile`.
  - Pre-baked per-turn `modelsA` / `modelsB` attrition comes straight from `winnerTimeline` / `turnTimeline` in `engine.js` (zero upward healing).
- **Pre-Baked Visual Battle Playback (`battlemap.js`):**
  - Deterministic tabletop `<canvas>` drawing scaled circular miniature bases in formation (horde firing lines & swarms vs. towering monster/vehicle/titan bases, with subtle grid/terrain cover overlays on twist floors).
  - Models advance/charge on `clash` & `melee` (or hold firing lanes on `shootout`), trade colored weapon tracers/beams/slashes, and pop into red `✕` markers / smoke puffs synced directly to the pre-baked turn timeline — clustered into squad tokens with count pips for mega-hordes (500+ models) so playback stays smooth at 60fps on mobile.
- **Placement Options (Preserving Zero-Scroll Default):**
  - **Primary (Zero default clutter):** Dedicated **`🗺️ BATTLE MAP`** tab/panel inside `⚙ DETAILS` post-reveal with `▶ Replay`, `1× / 2×` speed, and turn scrubber (`T1 → T5`).
  - **Optional toggle / inline stage mode:** Compact live top-down battle strip playing during the `~1.15s` clash or a lightweight stage toggle (`✏️ DOODLES` | `🗺️ RTS VIEW`) without adding vertical scroll.
- **Scheduling Note:** Independent of Milestones 4–5 — can be pulled forward anytime after Milestone 2.

---

## Ideas Backlog (Needs Workshopping)

- **Squad Gauntlet / Escalation Mode (`TBD`):** Take a fixed starting squad (e.g., `100× Cadians`) against progressively tougher opponents and see how deep it can go. Core loop still open for workshopping:
  - **Press Your Luck ("Hold the Line"):** Casualties carry over between fights; after each win, choose **Cash Out** or **Push** into the next tier (a wipe loses the pot).
  - **Call the Wall ("Where Do They Stop?"):** Preview an escalating 5-rung boss ladder upfront, predict which rung finally stops the squad, then watch the gauntlet resolve.
  - **Wave-by-Wave Pick / Survival:** Guess win/loss on each rung (or pick a tactical buff/reinforcement between waves) to see how far the squad survives.
- **Tighter Daily Gauntlet & Pacing:** Optimize number of daily rounds (e.g., 3 vs 5 floors), tighten difficulty/epicness escalation curve (closer win-rate margins on later floors, bigger visual/audio escalation toward the Boss). Daily scoring now uses clean **`X / 5`**.
- **Streak Scoring (`X / 25`):** Revisit adding optional streak-weighted scoring (e.g., consecutive wins / escalating bonuses up to 25) once core daily pacing is locked.
- **Tabletop 5-Round Toggle:** Live app keeps **Cage Match** (fight to the death, 40-round cap) for decisive daily outcomes; the v2 audit sim uses 5 tabletop battle rounds. Consider an optional "Tabletop (5 rounds)" mode.
- **Simultaneous vs Alternating Sequencing:** Live engine uses v2 per-volley 11th-Ed rules with alternating sequencing (first player resolves, casualties removed, survivors strike back; first player alternates per trial). The v2 audit sim resolves volleys simultaneously, so live win % can differ by a few points from the audit report.
- **Larger Roster (`72 → 100+`) & Duplicate Matchup Protection:** Add more affordable `60–160 pt` solo Characters and Light Walkers (e.g., Commissar, Chaplain, Callidus, Sentinel, Helbrute, Killa Kan, Wraithlord, Deff Dread) to enrich Stage 1 `1v1` / `1vFew` / `1vMany` variety, plus cross-day / cross-session duplicate-pair & recent-unit cooldown protection so consecutive daily runs stay fresh without repeats.
- **Shared Daily Determinism Guarantees:** Today's daily seed (`tiow-dungeon-v4::YYYY-MM-DD`) and Monte Carlo `simulateDuel` RNG are already deterministic per date (everyone on the same calendar date gets identical matchups, win %, and outcomes). Backlog items to harden further: decide local-midnight vs. global UTC rollover for cross-timezone friend comparisons, and pin/version daily decks (or serve daily seeds via Firestore) so future roster expansions never alter past/current day runs.
- **Audio Stingers (`DIY Original-Melody A Cappella`):** Best safe path is a user-recorded DIY a cappella Broadway stinger using an **original 4-note showtune cadence** (or pre-1929 public-domain cadence) so the creator owns both master and composition — avoid ripped GW audio or copying an existing melody.
- **Hook Visual Staging Revisit:** Shipped with Stage 1 (borderless Color-Split Poster Headline); revisit **Stage 3 (Medium-Shifting Strip)** (gold poster ribbon for DUEL · gunmetal stencil for RAID · tilted cream notebook slip for HORDE · steel plate for tanks) after live playtesting.
- **Tagline Ideation:** Updated from "Roll for Wounds" to **"Daily Dice Duels"** to pair with **Dakkle**; revisit if we want seasonal/event taglines later.

---

## Optional Future Tier — Sticky Community & Account Features *(Deferred)*

Now hosted on **Google Cloud Run** (`https://dakkle.cloud.run`), optional backend features can plug in via Firebase Auth / Firestore without disturbing the core fast duel loop:

- Optional **Google Sign-In** (Firebase Auth) for cross-device streaks & career stats
- **Daily & All-Time Leaderboards** and richer streak milestones/badges
- Live **"% of players who picked A vs B"** community split after reveal
- **Community Matchup Voting / Submissions**

If we choose to add these later, a thin `telemetry.js` adapter can plug into reveal and scorecard events without disturbing the local-first core.

---

## Progress Tracker

- [x] **v1.0 — Core Dungeon & UX Redesign (`416463e`):** 19 units, 19 doodles (memes cut), single-click fights, compact felt dice tray, zero-scroll desktop & mobile layout, `⚙ DETAILS` drawer (Dossier, Receipt, Charts, Sandbox)
- [x] **Milestone 1:** Swarm Doodle Art Pass & Expressive Reactions (`doodles/` split, 3 states: `idle` / `victory` / `ko`, `?gallery=1`)
- [x] **Cage Match + Lazy Live Web Worker:** Fight-to-the-death (`maxTurns = 40`), `sim.worker.js` + `simClient.js` stage-by-stage lazy generation, background pre-warming, structured-clone transfer safety & sync fallback
- [x] **Milestone 2:** "Why They Won" Takeaways, 12 Tabletop Twists (`railgun_day`, `warp_shield`, `glass_cannon`, `take_aim_orders`, `devastating_storm`, `fog_of_war`), & New Weapon FX
- [x] **Milestone 3:** Roster & Boss Expansion (19 → 40 → **72 units** across 30+ factions incl. **Leagues of Votann**, **Genestealer Cults**, **Emperor's Children**, **Space Wolves**, **Blood Angels**, **Black Templars**, **Imperial Agents**, **Harlequins**, **Drukhari**, **World Eaters**, **Death Guard**, **Chaos Daemons**; **8 rotating Colossal Bosses** incl. `Phantom Titan`, `Warhound Scout Titan`, `Khorne Lord of Skulls`, `Ork Great Gargant`; `tiow-dungeon-v3::` seed versioning)
- [x] **Milestone 4:** Daily Habit (`storage.js`, auto-resume, Daily Streak, Career Stats, Past Days Archive + Vault Seeds)
- [x] **Milestone 5:** Static Social Sharing (`share.js`, `?duel=` challenge links, PNG Scorecard export, `$150` Arena & `SLIDER` bonus modes)
- [x] **Milestone 6:** Top-Down Tabletop / Mini-RTS Battle Visualizer (`battlemap.js`, pre-baked `baseMm` scaled bases, mega-horde clustering, `1×/2×`, scrubber)
- [x] **11th-Ed Data Promotion:** Live roster & rules engine now built from **40kdc-data** (11th Ed Core Rules v1.7, Dec 9 2026 MFM; 72/72 points verified) via `scripts/import-roster.mjs` → `scripts/build-live-roster.mjs` → `roster.js`; `rules/engine-11e.js` powers per-volley resolution; homebrew Great Gargant retired for **Gargantuan Squiggoth** (new hand-drawn doodle); "Powered by 40kdc-data" credit in About
- [x] **Portfolio Polish & Release Prep (`#3`–`#15`, `#17`–`#19`):** Interactive App Atlas (`app_atlas.html`), 3-step onboarding & plain-English verdicts, muted-by-default sound, OG/Twitter preview card, hardened `server.js` (Brotli/gzip, ETag 304, CSP, `/health`, cookieless `POST /api/event` + `npm run stats`), Close-Quarters VFX, lazy-loaded faction doodles, modular `ui/` and `styles/`, ESLint/Prettier + 19/19 offline tests + GitHub Actions CI, MIT & CC BY-NC 4.0 licenses, honest AI disclosure, portfolio case-study `README.md`, QA bugfixes (`init()`, `DMG D6+1`, 720p footer fit), and git history scrub. `#16` awaiting final audit before flipping public.
- [ ] **Optional Future:** Live Backend Features *(deferred — preserves 100% static GitHub Pages)*
