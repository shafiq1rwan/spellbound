# Playtests and releases

What each Poki test measured, what changed because of it, and what to compare next. The goal is an
average session of **5 minutes or more** (Poki's own Player Fit exit criterion is over 3 minutes).

## Where things stand (16 December 2026)

| Build | State |
|---|---|
| **v1.9.1** | Player-fit done: **500 gameplays, average 6:21**, the best so far (v1.7.8: 5:17). ****Web Fit Test: not passed** (see below) |
| **v1.10.1** | **Next to upload** (Poki and CrazyGames): v1.10.0 with the two monsters players quit on made fairer: the **Fire Imp takes half damage from Fire** (was immune; shows RESIST) and the **Bomb Beetle's blast costs 1 heart** (was 2). The imp's tip now reads "Fire Imps resist Fire. Ice, Lightning and Arcane hit them hard!". Zips: `release/spellbound-arena-v1.10.1.zip` (Poki), `release/spellbound-arena-v1.10.1-crazygames.zip` |
| **v1.10.0** | **Player-fit done: 500 gameplays, average 4:34** (v1.9.3: 5:36). Most of the drop was before wave 8, in code that didn't change (a weaker batch of players); the rest was players quitting, not dying, in the Fire Imp and Bomb Beetle waves (see below). Commit `2a2788a`: v1.9.3 plus **four late-wave monsters**: Big Slime (wave 8, splits into 3), Fire Imp (12, ranged, immune to Fire), Bomb Beetle (14, explodes beside the wizard for 2; popped early it blasts its neighbours), Shield Knight (16, shield blocks one hit), each with `NEW: <NAME>` and a tip; from wave 17 each wave features a different monster |
| **v1.9.3** | **Player-fit done: 500 gameplays, average 5:36** (v1.9.1: 6:21); no errors, early game unchanged, fewer long sessions (see below). v1.9.2 plus the fix for a **freeze on the first level-up after TRY AGAIN** (in every build since v1.7.6, including v1.7.8 and v1.9.1 tested on Poki: any player who retried froze at their next level-up, which may have cut second runs and playtime short), a safety net so an error can never freeze the game again (reported as an `error` event), and the Settings TUTORIAL button removed. Zip: `release/spellbound-arena-v1.9.3.zip` |
| **v1.9.2** | Merged into `main` (16 November 2026): v1.9.1 plus the HUD kept clear of the phone camera and Poki's top-left button (seen in fullscreen on a Pixel 7a); top bar is now the WAVE | timer plate centred with the hearts under it, pause at the right. Also: the menu skull matches the other icons. Zip: `release/spellbound-arena-v1.9.2.zip`. Superseded by v1.9.3 |
| **v1.7.8** | Player-fit done: 500 players, average 5:17. v1.9.x is built on it |
| **v1.8.2** | Player-fit done: 500 players, average 4:50. Lost to v1.7.8, so v1.8.0–1.8.2 are **dropped** |
| CrazyGames | **v1.10.1 submitted (16 December 2026)**, uploaded as the unzipped folder, with Progress Save set to the SDK's Data Module, three covers and two preview videos (`output/crazygames/`). Next: CrazyGames' review, then Basic Launch (no ads; 7–21 days, ending after at least 7 days and 500 plays). Their dashboard shows playtime, conversion and retention; there are no custom events. Build: `npm run release:crazygames` |
| GitHub | `main` is at v1.10.1; each push to `main` redeploys the GitHub Pages site (Poki build) |

**Web Fit Test (Poki):** about 10,000 players on poki.com over several days. Passing leads to the Final
Poki Review; failing means back to playtesting and Player Fit, and the test can be requested again with a
new version. The thumbnail can't change while it runs (`output/poki/`).

**Web Fit Test result, v1.9.1 (received 25 November 2026): not passed.** About 3,000 plays in the first
week (Poki's "Plays" also counts resumes).

| Metric | v1.9.1 | Poki minimum (depends on genre) |
|---|---|---|
| Conversion to play | **62.6%** | about 59.7%: **passed** |
| Average playtime | **6:32** | about 6:43: **11 seconds short** |
| CTR from categories | 0.11% | not given |

Poki's reply: "not able to move forward with this game at this time". Only playtime missed. The build had
the freeze on the first level-up after TRY AGAIN (fixed in v1.9.3), which ended second runs early. The
low number of plays fits a thumbnail that few people click (CTR has no benchmark yet); a brighter
thumbnail with a big wizard and a horde is drafted in `output/poki/thumbnail-prompt-v2.txt`.

**Next, if Web Fit passes** (one batch per test, as before):
- **Retry hooks** (roadmap step A): coins, the Spellbook shop, a goal on the game-over screen. Second runs
  are flat at 23%, and TRY AGAIN fell to 58% of game overs.
- **Or a drawing pass:** join a triangle drawn in two or three strokes, and add events that say why each
  miss failed. Half of new players still fail the tutorial triangle once.

## Results so far

### Before v1.6 (small playtests)

- Median about 3:00, average about 2:50 without the one outlier; 1 of 5 played longer than 5 minutes.
- An earlier batch of 10 sessions had a median of about 1:45: desktop sessions were all short (drawing with
  a mouse is harder, and desktop players expect to move); two mobile sessions ran 12–13 minutes.
- Poki's "Plays" column is unreliable for counting runs (see `docs/ANALYTICS.md`).

### v1.6.0 playtest (11 players)

- Average **4:16**, median **3:48**; 5 of 11 played longer than 5 minutes.
- An **early-bounce group** left between 0:55 and 2:10.
- One player reached **wave 34** after about 15 minutes. The game **froze** there (all upgrades maxed, so
  the level-up screen opened empty), **lagged** with maxed spells and pets, and effects went off screen.
  Fixed in v1.6.1–v1.6.2.
- The long sessions said the arena **all looks the same**: this is why `ROADMAP.md` plans chapters and
  new bosses.

### v1.6.2 player-fit (500 players, average 4:33)

| Stage | Players | Kept |
|---|---|---|
| Loaded → started a run | 506 → 484 | 96% (the menu loses almost no one) |
| Tutorial: trace the triangle | 469 → 426 | 91% |
| Tutorial: aim at the second slime | 425 → 402 | 95% |
| **Wave 1** | 414 → 311 | **75%**, the biggest loss |
| **Wave 2** | 302 → 241 | **80%**, the most deaths of any wave (41) |
| Waves 3–9 | | 84–94% each |
| Wave 10 boss | 97 → 81 | 84% |
| Waves 11–20 | | about 90–95% each |
| Started a second run | 100 of 484 | **21%** |

- `drawing` `not-learned` fired in **440 runs**: beginners' triangles were being read as runes they hadn't
  unlocked yet, so nothing was cast.
- `miss-vee` (387) was the most common miss, ahead of `miss-triangle` (235).
- 60% failed at least one tutorial attempt; 50 players failed five or more times.
- REVIVE was used only 5 times. Playtests may run without ads, so it's unknown whether players saw it.

**Response:** v1.6.3 fixed recognition (sloppy wave-1 triangles cast 99% of the time, up from about
70%). The simpler menu and more readable font from the same review came in v1.7.0–v1.7.2.

### v1.7.8 player-fit (500 players, average 5:17)

| Stage | Players | Kept |
|---|---|---|
| Loaded → started a run | 509 → 492 | 97% |
| Tutorial: trace the triangle | 466 → 435 | 93% |
| Tutorial: aim at the second slime | 434 → 419 | 97% |
| Wave 1 | 442 → 361 | **82%** (v1.6.2: 75%), 19 deaths |
| **Wave 2** | 354 → 265 | **75%**, the biggest loss and the most deaths of any wave (46) |
| Wave 3 | 259 → 218 | 84% |
| Waves 4–9 | | 88–93% each |
| Wave 10 boss | 109 → 97 | 89% |
| Started a second run | 109 of 492 | 22% |

Playtime: 0–1 min 90, 1–2 min **127**, 2–3 min 63, 3–4 min 35, 4–5 min 27, 5 min+ 158. The 1–2 minute
group is the tutorial plus waves 1–2.

- The v1.6.3 fix worked for what it targeted: `not-learned` no longer fires, and wave 1 rose from 75% to 82%.
- **Drawing still fails a lot:** 58% of runs missed 10+ times and 31% missed 20+. 65% of tutorial runs
  failed the traced triangle at least once (v1.6.2: 60%), 10% five or more times.
- The most common miss labels were **`miss-vee` (85% of runs)** and **`miss-circle` (83%)**, mostly before
  either rune is unlocked. A probe of the recognizer (v1.9.0 tests) found the cause: triangles left open after
  two or two-and-a-half sides read as a V and failed 70–100% of the time; triangles drawn past the start
  corner, or traced twice round as the looping ghost hand shows, read as a circle and failed 55–100%. The
  test suite had never covered either.
- `recharging` in 55% of runs, mostly Ice Nova (2.3 s; Fireball is 0.45 s). A correct circle drawn too
  early fizzled, turned red and reset the combo, like a wrong drawing.
- Many runs end mid-wave without a death: of 442 who started wave 1, 361 cleared it, 19 died, 24 were
  counted as leaving, and about 38 more just stopped (no complete, fail or leave). Waves 2 and 3: about 43
  and 28 more.
- Deaths: slime 56, bat 46, skeleton 11, boss beam 11, golem 7.
- 26% tapped twice as if to move (`cant-move-tap`). REVIVE: 2 taps in 120 game overs. TRY AGAIN: 66% of
  game overs.

### v1.8.2 player-fit (500 players, average 4:50)

v1.8.2 bundled v1.8.0 (spawns on screen behind a portal), v1.8.1 (new spawn and level-up effects) and
v1.8.2 (more monsters, from several directions at once, busier early waves). Against v1.7.8:

| Metric | v1.7.8 | v1.8.2 |
|---|---|---|
| Average playtime | 5:17 | **4:50** |
| Played under 1 minute | 90 | 108 |
| Played 5+ minutes | 158 | 142 |
| Wave 1 completion | 82%, 19 deaths | **76%, 58 deaths** |
| Wave 2 completion | 75%, 46 deaths | 80%, 26 deaths |
| Wave 3 completion | 84%, 12 deaths | 79%, 39 deaths |
| Killed by slime / bat | 56 / 46 | 90 / 74 |
| "Can't move" hint on first hit | 224 | 277 |
| Second run started | 22% | 26% (more deaths, so more retries) |

More pressure in the first waves cost more players than the extra action gained. **Decision:** drop
v1.8.0–1.8.2 and build on v1.7.8. Early-game difficulty is a strong lever, and it works in the
direction of *easier*.

### v1.10.0 player-fit (500 gameplays, average 4:34)

v1.9.3 plus the four late-wave monsters. The tutorial and waves 1–7 are the same code as v1.9.3.

| Metric | v1.9.3 | v1.10.0 | |
|---|---|---|---|
| Average playtime | 5:36 | **4:34** | ❌ |
| `tutorial` `fail-1` | 50% | **60%** (292 of 486) | ⚠️ same tutorial |
| Wave 1 completion | 85%, 22 deaths | **80%** (362 of 453), 28 deaths | ⚠️ same wave |
| Wave 2 / 3 / 4 completion | 86% / 85% / 89% | 82% / 82% / 84% | ⚠️ same waves |
| Survived 30 s / 60 s / 3 min | 80% / 70% / 45% | **73% / 60% / 33%** | ⚠️ before any new monster |
| Survived 5 / 10 minutes | 31% / 13% | 22% / 7% | ❌ |
| Wave 8, Big Slime intro | 83% (142 of 172), 7 deaths | **90%** (112 of 124), 0 deaths | ✅ |
| Wave 12, Fire Imp intro | 94% (84 of 89) | **83%** (58 of 70), 1 death | ❌ |
| Wave 14, Bomb Beetle intro | 96% (69 of 72) | **77%** (40 of 52), 1 death | ❌ |
| Wave 16, Shield Knight intro | 90% (56 of 62) | 91% (31 of 34) | ➖ |
| Waves 17–20 | 92–97% | 97–100% | ✅ |
| Reached wave 16, of those at wave 11 | 60% | **40%** | ❌ |
| Second run started | 19% | 20% (102 of 499) | ➖ |
| TRY AGAIN, share of game overs | 60% | 71% (82 of 115) | ✅ |

- **Most of the drop (roughly 50 of the 62 s) comes before wave 8**, in code that didn't change: more
  tutorial fails, more wave-1 deaths, fewer players past 3 minutes. That's this batch of players, not the
  build (v1.6.2's batch looked similar: 66% / 52% / 32% at 30 s / 60 s / 3 min).
- **The rest (roughly 10 s) is the Fire Imp and Bomb Beetle waves.** They kill almost no one (`death`:
  imp-fireball 1, beetle 0, big slime 0) but players **stop** there: 11 of 70 vanished in wave 12 and 9
  of 52 in wave 14 without dying. Likely frustration: Fire is the most-upgraded spell (318 picks) and the
  imp shrugged it off ("IMMUNE"), and the beetle's 2-heart blast. No `error` events, so not a crash.
  **v1.10.1** makes both fairer.
- The Big Slime and Shield Knight are fine; runs past wave 16 hold better than before.
- Deaths: slime 59, bat 29, skeleton 25, boss beam 19, golem 3. REVIVE 12 of 115 game overs.

### v1.9.3 player-fit (500 gameplays, average 5:36)

v1.9.1 plus the v1.9.2 HUD (plate centred, hearts under it, HUD clear of the camera on phones) and the
v1.9.3 freeze fix. Nothing that changes how the game plays.

| Metric | v1.9.1 | v1.9.3 | |
|---|---|---|---|
| Average playtime | 6:21 | **5:36** | ❌ |
| `error` events | (not tracked) | **none** | ✅ no hidden bug |
| Tutorial completed | 95% | 92% (415 of 452) | ➖ |
| `tutorial` `fail-1` | 52% | 50% (228 of 452) | ➖ |
| Wave 1 completion | 85%, 18 deaths | 85% (382 of 449), 22 deaths | ➖ |
| Wave 2 completion | 82%, 26 deaths | **86%** (328 of 381), 22 deaths | ✅ |
| Wave 3 / 4 completion | 86% / 87% | 85% / 89% | ➖ |
| Reached wave 4 | 55% (283 of 516) | 56% (271 of 486) | ➖ |
| Reached wave 10 | 28% | 25% (122 of 486) | ⚠️ |
| Survived 5 / 10 minutes | 33% / 17% | 31% / **13%** (149, 61 of 486) | ⚠️ |
| Game overs | 24% of runs (125) | 22% (109) | ➖ |
| TRY AGAIN, share of game overs | 58% | 60% (65 of 109) | ➖ |
| Second run started | 23% | **19%** (90 of 486) | ⚠️ |
| Third run / 4th / 5th+ | (not recorded) | 29 / 14 / 9 | runs after a retry now go on |

- **The first four waves are the same or better**; the drop is all in the long tail: about 27 fewer
  players reached 10 minutes, and the few dozen long sessions make much of the average (27 players x
  10+ minutes / 500 is about 30–35 s of the 45 s).
- **Possible causes, unresolved:** (1) chance in the long tail (each difference is under 2 standard
  errors), though v1.9.1 scored 6:21 and 6:32 in two separate tests; (2) v1.9.1's time may have been
  inflated by frozen games left open (every second run froze at its first level-up; ask Poki whether an
  open, frozen tab counts as playtime); (3) the HUD, least likely: it only moved the hearts and timer.
- Deaths: slime 53, skeleton 28, bat 21, golem 12, boss beam 9. REVIVE: 4 of 109 game overs.
- Pause pressed in 67 of 486 runs (14%), quit to menu 23.

### v1.9.1 player-fit (500 gameplays, average 6:21)

Built on v1.7.8 with drawing rescues, no fizzle on cooldown, slimes-only wave 2 (v1.9.0) and screen shake
off by default (v1.9.1). The playtime-by-minute chart wasn't collected for this test.

| Metric | v1.7.8 | v1.9.1 | Target | |
|---|---|---|---|---|
| Average playtime | 5:17 | **6:21** | 5:45+ | ✅ (and the roadmap's 6:00) |
| Tutorial completed | 90% (418 of 466) | **95%** (456 of 480) | | ✅ |
| `tutorial` `fail-1` | 65% | **52%** (250 of 480); 5+ fails 10% → 5% | under 40% | ⚠️ |
| Wave 1 completion | 82%, 19 deaths | **85%** (417 of 490), 18 deaths | 85%+ | ✅ |
| Wave 2 completion | 75%, 46 deaths | **82%** (338 of 410), 26 deaths | 85%+ | ⚠️ |
| Wave 3 completion | 84% | **86%** (286 of 334) | no lower | ✅ |
| Wave 4 completion | 93% | 87% (247 of 283), 7 deaths | | ⚠️ watch |
| Reached wave 10 | 22% | **28%** (147 of 516) | | ✅ |
| Survived 5 / 10 minutes | 27% / 12% | **33% / 17%** | | ✅ |
| Second run started | 22% | 23% (117 of 516) | no lower | ➖ |
| TRY AGAIN, share of game overs | 66% | 58% (73 of 125) | | ⚠️ |

- **The rescues fire in most runs:** `rescue-lap` in **83%** of runs, `rescue-close` in **67%**. Most
  players overdraw or leave their triangles open, and those strokes used to fizzle.
- **Misses are still common:** `misses-10` in 56% of runs (58% before), `miss-vee` 84%, `miss-circle` 78%.
  Runs are ~20% longer, so per minute it's probably a little better, but drawing is still the main friction.
  A likely remaining cause: triangles drawn in several strokes (each piece is read alone).
- **Wave 2 without bats:** bat deaths 46 → 21 even though more players reached later waves; wave 2 deaths
  46 → 26. Most of wave 2's remaining loss is players who stop without dying (about 45 runs, 11%).
- **No fizzle on cooldown:** combo x10 in 57% of runs (47% before), Shatter 40% (30%).
- **Screen shake off by default:** only 4 players turned it back on.
- Deaths: slime 59, skeleton 22, bat 21, boss beam 20, golem 9 (more players reach skeletons and the boss).
- `cant-move-tap` 37% (26% before) and `cant-move-hit` 187 runs (224): the hint fires once on whichever
  comes first, and with fewer early hits the tap comes first more often. It showed in about the same share
  of runs overall. REVIVE: 7 taps in 125 game overs.

## Release log

| Version | What changed | Tested on Poki |
|---|---|---|
| 1.6.0 | Guided, paused tutorial; one new spell per wave; "you can't move" hints | Playtest, 11 players |
| 1.6.1 | Late-game freeze fixed (Mastery bonus once everything is maxed), effect budgets, effects stay on screen | |
| 1.6.2 | Smoother late game; only on-screen enemies can be hit, and projectiles vanish at the screen edge | Player-fit, 500 players |
| 1.6.3 | Beginners' triangles cast reliably (only unlocked runes are considered) | |
| 1.7.0 | Readable font, cleaner upgrade cards and menu, animated loading screen | |
| 1.7.1 | Font switched to Jersey 10 (Pixelify's 5 looked like S) | |
| 1.7.2 | Evenly spaced upgrade cards | |
| 1.7.3 | Instant XP pickup, a working Screen Shake toggle, rounder icons | |
| 1.7.4 | Third-party licence notices shipped | |
| 1.7.5 | Visible screen shake, bouncing XP | |
| 1.7.6 | Level-up effect from pixelfx (replaced in 1.8.1) | |
| 1.7.7 | Rune unlock text no longer overlaps the sample drawing or a level-up | |
| 1.7.8 | Rune unlock fits small and notched phones | **Player-fit, 500 players: 5:17** |
| ~~1.8.0~~ | Enemies spawn on screen behind a 0.9 s portal, at least 140 px away (dropped) | in v1.8.2 |
| ~~1.8.1~~ | Own spawn rift and level-up pillar (dropped) | in v1.8.2 |
| ~~1.8.2~~ | More monsters at a time, from several directions at once (dropped) | Player-fit, 500 players: 4:50 |
| 1.10.1 | Fire Imp takes half damage from Fire (was immune), Bomb Beetle's blast 1 heart (was 2). Also the first CrazyGames build | Next to upload |
| 1.10.0 | New monsters every couple of waves after wave 6: Big Slime (8), Fire Imp (12), Bomb Beetle (14), Shield Knight (16), each introduced with a banner and a tip (`enemy` `new-*` events); endless waves feature a different monster each | **Player-fit, 500 gameplays: 4:34** |
| 1.9.3 | Fix: freeze on the first level-up after TRY AGAIN (since v1.7.6). Errors inside a frame no longer freeze the game and are reported (`error` event). Settings TUTORIAL button removed | **Player-fit, 500 gameplays: 5:36** |
| 1.9.2 | Phones: HUD clear of the camera cut-out and Poki's top-left button; top bar: WAVE | timer plate centred, hearts under it, pause at the right (all devices) | On `main` |
| 1.9.1 | Screen shake off by default (also full-screen flashes and hit-stop; Settings → SCREEN SHAKE turns it on). `settings` `screen-shake-on` shows how many turn it back on | **Player-fit, 500 gameplays: 6:21. Web Fit: C2P 62.6%, playtime 6:32 (minimum about 6:43), not passed** |
| 1.9.0 | **Built on v1.7.8.** Overdrawn triangles read as their first lap and open ones closed (`rescue-lap`/`rescue-close` events); a rune drawn on cooldown no longer fizzles or resets the combo; wave 2 is slimes only, bats debut in wave 3 at half weight | in v1.9.1 |

## Next lever: the retry rate

Still about 1 in 5 (22% in v1.7.8, 23% in v1.9.1), and TRY AGAIN fell from 66% to 58% of game overs in v1.9.1. Most sessions end at the first death, and many end mid-wave without one. Each retry adds a
whole run, so this may matter as much as the drawing fix. Wait for the interaction events before
building. Cheapest ideas first:

- **A goal on the game-over screen:** "2 waves to beat your best!" or "Reach wave 3 to unlock Lightning".
- **TRY AGAIN biggest and first**, with the stats smaller.
