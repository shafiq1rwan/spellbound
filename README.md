# Spellbound Arena

Portrait-first pixel-art survival shooter for Poki. You draw runes with a finger or the mouse to cast
spells at monsters closing in from every side.

| Rune | Spell | Role |
|---|---|---|
| Triangle | **Fireball** | Single-target projectile with splash. At level 3 it splits into 3; at level 5 it becomes a meteor. |
| Circle | **Ice Nova** | Big ring centred on the wizard: damages, freezes and pushes foes back from level 1 (shards from level 3, a double pulse at 5). |
| Zigzag | **Lightning Chain** | Instant bolt that jumps between enemies. Stuns from level 3; every bolt forks at level 5. |
| V (or ✓) | **Arcane Barrage** | A homing missile for each nearby enemy, with knockback. Pierce from level 3; summons a vortex at level 5. |

**One new spell per wave:** Fireball from the start, then Ice Nova (wave 2), Lightning (wave 3) and
Arcane (wave 4). The HUD shows only the spells you have, and each unlock plays a short ghost demo.
**The wizard is rooted:** you can't move. The menu says so on its goal card, a binding circle sits under
the wizard, and a chain hint appears on the first hit (or when a player keeps tapping to move).
**Guided first run, world paused:** a frozen slime with a dashed triangle to trace (a ghost hand shows
how), then a second slime to aim at, then "SURVIVE!" and wave 1. Nothing attacks until both casts land.
**Swipe:** a straight line through monsters is a light slash, a basic attack that needs no rune (off
during the guided tutorial).
**Onboarding is wordless** (pictograms, ghost hand, ✓/✗) so it works in any language.
**Revive:** once per run, the game-over screen offers 🎬 REVIVE through a Poki rewarded ad. It restores
3 hearts, throws nearby enemies back, and the run continues. It only appears when an ad can be offered.
**Familiars:** a spell's first upgrade (level 2) summons an elemental
pet (Ember Wisp, Frost Sprite, Spark Imp, Arcane Owl) that auto-casts a weaker version of the spell.
Difficulty rises a steady ~28% per wave, and wave 2 (the first new rune) is slimes only (see `docs/DIFFICULTY.md`). **Spell combination:** freeze enemies with Ice Nova, then hit them with any other spell to
*shatter* them for double damage. Switching elements also builds the combo meter 3× faster than
repeating one spell. **Aiming:** draw the rune on top of a monster to target it.
Otherwise the spell goes for the nearest enemy.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # type-check + production build to dist/
npm run preview      # serve dist/
npm test             # rune recognizer tests (node --test)
npm run art          # re-bake every sprite sheet into public/assets/gfx
```

Requires Node 22.18+ (the art tools and tests use Node's native TypeScript stripping).

**Poki SDK.** The SDK loads by default. Set `VITE_POKI=off` (for example
`VITE_POKI=off npm run dev`) to skip it during local QA.

**Upload to Poki.** Run `npm run release`. It builds with the Poki SDK and writes
`release/spellbound-arena-v<version>.zip` (version from `package.json`, `index.html` at the zip root).
All paths are relative (`base: "./"`).

**Upload to CrazyGames.** Run `npm run release:crazygames`. It builds with `--mode crazygames`
(`.env.crazygames`) and writes `release/spellbound-arena-v<version>-crazygames.zip`. The game calls
`Platform.*` (`src/core/Platform.ts`), which is the Poki adapter (`src/core/Poki.ts`) or the CrazyGames one
(`src/core/CrazyGames.ts`, HTML5 SDK v3); the other platform's code is left out of the bundle. CrazyGames
differences:
- The SDK is a script tag at the top of `index.html` (added by `vite.config.ts`), as CrazyGames asks.
- Progress is saved in the SDK's data module (a browser save is copied in the first time). Turn on
  **Progress Save** when submitting, or the game falls back to the browser save.
- New players (tutorial not finished) skip the menu and land straight in the tutorial run, as CrazyGames
  asks; returning players open on the menu (`PreloadScene`).
- The platform's mute setting mutes the game; beating the Guardian calls `happytime()`.
- A game-over screen that offers the rewarded REVIVE doesn't also show a midgame ad on TRY AGAIN
  (CrazyGames: a rewarded continue or a midgame ad, not both). Ads are off during Basic Launch: the first
  REVIVE then gets no video and the button is hidden for the rest of the session.
- No Poki corner button, so the top bar uses the full width on phones. No custom analytics: CrazyGames'
  dashboard has playtime, conversion and retention.
- Local test: `npm run dev:crazygames` (on localhost the SDK shows placeholder ads), and
  `node tools/qa/crazygames.mjs` against a preview of the build.
- Store covers (landscape, portrait, square) and preview videos are in `output/crazygames/`.

## Controls

- **Mobile:** touch, drag and release anywhere on the arena. Tap a rune slot to see how to draw it.
- **Desktop:** left mouse button, drag and release.
- **Keyboard (optional):** Enter/Space starts a run from the menu, Esc/P closes the pause menu,
  1, 2 and 3 pick upgrade cards, and Enter retries from the game-over screen.

## Project layout

```
src/
  main.ts                  game bootstrap, resize/orientation handling, audio unlock
  config/                  ALL balancing data: game.ts, spells.ts, enemies.ts, waves.ts, upgrades.ts, palette.ts
  core/                    Layout (responsive pixel scale), Audio + synth, Save, Poki adapter, assets, event bus
  rune/                    RuneRecognizer ($1 + feature gates), RuneInput (pointer capture), RuneDrawingRenderer
  entities/                Wizard, Enemy (slime/bat/skeleton/golem, v1.10 big slime/imp/beetle/knight, orbs), Boss, Projectile
  systems/                 SpellManager, CombatSystem, VFXManager, EnemySpawnManager, XPSystem, UpgradeManager, Ambience
  scenes/                  Boot, Preload, Menu, Game, HUD, Tutorial, Upgrade, Pause, Settings, GameOver
  ui/                      pixel widgets (buttons, 9-slice panels, text), segment stroker
tools/art/                 build-time pixel-art generator (see docs/ART_PIPELINE.md)
tools/qa/                  headless-Edge QA scripts: shoot (driver), sim-run (balance bot), guided, endgame,
                           spawns, unlock, cardcheck and more; usage is in each file's header
tests/                     recognizer test suite
public/assets/gfx/         baked PNG sheets + manifest.json (+ bitmap font)
public/assets/fonts/       Jersey 10 (readable text) + its OFL licence
```

## Tuning

- **Recognizer:** `GAME.rune.threshold` and `strongThreshold` in `src/config/game.ts`. When a stroke fails,
  two rescues run (`RuneRecognizer.recognize`): an overdrawn stroke is read again as its first lap, and an
  open stroke with a corner is read again with its last side closed (as a triangle only). Turn on
  Settings → **Rune Debug** to see live scores, closure, turning and corner counts for every stroke.
- **Spells:** each level's stats and description live in `src/config/spells.ts`.
- **Enemies and waves:** `src/config/enemies.ts` and `src/config/waves.ts`. Waves 1 to 10 are authored
  (boss on wave 10). After that, waves scale endlessly with a boss every 10th wave. Waves are timed
  (30–42 s), not kill counts; boss waves last until the Guardian dies. Each wave sets its pressure
  (`PRESSURE_BASE`/`PRESSURE_GROWTH`, enemy HP arriving per second), its enemy mix, its group size per
  spawn and its cap on enemies alive at once.
- **Late-wave monsters (v1.10.0):** one new monster every couple of waves after the golem, so long runs
  keep changing: Big Slime (wave 8, splits into 3 slimes), Fire Imp (12, hovers at range and throws a slow
  fireball that can be shot down; Fire does half damage to it, `resist` in `ENEMIES`; at most 3 alive, `maxAlive`), Bomb Beetle (14, lights its fuse beside the wizard for 1
  damage; popped early it blasts the monsters around it), Shield Knight (16, its shield blocks one hit). The
  wave that brings one in opens with it, shows `NEW: <NAME>` and a one-line tip (`NEW_MONSTERS` and
  `MONSTER_INFO` in `src/config/waves.ts`). From wave 17 each wave features a different monster. Resistance and
  shields are handled in `CombatSystem.damage`; the split and the beetle's blast in `CombatSystem.kill`.
- **Game feel:** hit-stop and shake values are in `GAME.feel` (small hits 2 art px, heavy 3; each shake
  lasts at least 120 ms, holds full strength for its first ~40% and alternates direction). XP orbs pop
  out and bounce for `GAME.xp.popMs` (1 s, `bounce`/`bounceFriction`), then fly straight to the wizard
  (`pullSpeed`/`pullAccel`/`pullMax`, ~0.3 s).
- **SCREEN SHAKE: OFF** is the default since v1.9.1 (Settings, `reducedMotion` in the save). It turns off screen shake, full-screen
  flashes and hit-stop freezes, and softens the hurt flash. It's read live, so it applies mid-run.
- **Effect budgets** (`src/systems/VFXManager.ts`): at most 420 live particles (× quality), 16 big
  glows (each at most 96 art px across), 24 lightning bolts and 32 sprites per effect type; 60 XP orbs
  (`XPSystem`). The full-screen flash fires at most once every 1.2 s (meteor, boss, level-up, getting
  hurt). If the frame rate drops under 45, effect density steps down automatically (to 35%) and
  recovers above 56. Bolts and rune trails use square joints (`src/ui/stroke.ts`) because Phaser
  re-triangulates every `fillCircle` each frame.
- **Only what's on screen gets hit** (like Survivor.io): auto-aim, chains, homing and pets pick on-screen
  enemies (`GameScene.visibleTargets`), projectiles vanish at the screen edge, and `CombatSystem`
  ignores damage to anything whose centre is off screen.
- **Spawns** come from the four screen edges with equal odds (`EnemySpawnManager.edgePoint`). In
  portrait the side edges are close to the wizard, so spawning by edge length sent most enemies in
  from the sides with little warning. (v1.8.0–1.8.2 spawned on screen and from several directions at once;
  that tested worse and was dropped, see `docs/PLAYTESTS.md`.)
- **Errors never freeze the game** (`src/main.ts`): Phaser schedules the next frame only after the current one
  returns, so one uncaught error used to freeze everything on its last image. Each frame now runs inside a
  try/catch; the error is logged and reported once per message as the `error` analytics event.
- **Phones inside Poki** (`GAME.mobile`, `Layout.compute`): Poki's iframe reports no camera cut-out, so on
  touch screens the game assumes a 32 CSS px one at the top (portrait) or both sides (landscape). Poki
  also draws its own button over the top-left corner on mobile, so the top bar leaves the left empty and
  is symmetric (`HUDScene.placeTopBar`): the `WAVE n | m:ss` plate centred at the top, the hearts centred
  in one row just under it (8 hearts fit on the narrowest phone), and pause alone at the right on the
  plate's centre line. The timer shares the plate, 5 px either side of the divider; its slot is the width
  of the widest time with that many digits ("0:00", then "00:00"), so the plate only widens at 10:00 (the
  font's "1" is narrower than other digits). The plate's width is kept even so it sits on whole pixels.
  The boss name and bar sit below the hearts.
  `node tools/qa/pokiframe.mjs [w h dpr]` screenshots the menu, HUD (8 hearts and a hint), a rune unlock and
  a boss wave on an emulated touch phone, with stand-ins for Poki's button and the camera.

- **Text:** two fonts. The in-house 5×7 bitmap font (`txt()` in `src/ui/widgets.ts`) is for titles,
  buttons and numbers. Sentences (upgrade descriptions, hints, the menu line) use **Jersey 10** in
  sentence case (`rtxt()`), drawn at device resolution so it stays sharp. (Pixelify Sans was tried
  first, but its 5, 2 and 8 look like S, Z and B.) `rtxt()` also breaks "fi"/"fl" ligatures with a
  zero-width non-joiner.

Gameplay analytics (Poki `measure` events): see `docs/ANALYTICS.md`.

See `docs/ART_PIPELINE.md` for how the art is made and `docs/QA_REPORT.md` for what was verified.
Playtest results, the release log and what's being tested on Poki are in `docs/PLAYTESTS.md`; plans and
ideas on hold are in `ROADMAP.md`.

## Credits

- **Jersey 10** © 2023 The Soft Type Project Authors (https://github.com/scfried/soft-type-jersey),
  SIL Open Font License 1.1. The licence ships next to the font in `public/assets/fonts/OFL.txt`.
- **Phaser 3.90** (game engine) © Richard Davey, Phaser Studio Inc., MIT License.
- **Level-up effect:** pixelfx `ui/level-up` (https://github.com/patch-gg/pixelfx) © 2026 Patch and Hugo
  Duprez, MIT License; it adapts Sprite Fusion's open-source holy-light and power-up VFX (Hugo Duprez, MIT).
  Exported as a sprite sheet and cleaned by `tools/art/import-pixelfx.mjs` (see `docs/ART_PIPELINE.md`).
- Everything else (art, sound, code) is made for this project; see `docs/ART_PIPELINE.md`.
- `public/THIRD_PARTY_LICENSES.txt` ships in the build with both licence notices (the minified engine
  bundle drops Phaser's own copyright comment), plus the pixelfx licence.

### External requests at runtime

The build loads only its own files. The single external dependency is the **Poki SDK**
(`https://game-cdn.poki.com/scripts/v2/poki-sdk.js`, `src/core/Poki.ts`), which Poki requires; it in turn
loads Poki's ad and measurement services (Google ad and IMA domains, poki.io/poki-cdn.com). Building
with `VITE_POKI=off` skips it, and then nothing external is requested. The CrazyGames build loads the
**CrazyGames SDK** (`https://sdk.crazygames.com/crazygames-sdk-v3.js`) instead, and through it CrazyGames' ad
services.
