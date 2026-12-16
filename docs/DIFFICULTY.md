# Difficulty curve & familiars

## The model

Every wave has a **pressure** target: enemy HP arriving per second. The spawner turns that into a
spawn interval from the wave's enemy mix and group size (`spawnIntervalMs` in `src/config/waves.ts`).
Changing the mix therefore never silently changes the difficulty.

- **Waves 1–10:** `pressure = 7 × 1.28^(wave − 1)`, a steady +28% per wave. One new spell per wave: Ice Nova at wave 2, Lightning at 3, Arcane at 4.
- **New monsters:** slimes only in waves 1–2, bats and skeletons from wave 3, golems from wave 6 (v1.9.0; bats used to arrive in wave 2).
  v1.10.0 adds one every couple of waves after that: Big Slime at 8, Fire Imp at 12, Bomb Beetle at 14,
  Shield Knight at 16; the introducing wave weights its monster 3 and opens with it, and from wave 17 each
  wave features one monster (weight x2.2). Pressure still counts HP, and a Big Slime counts with its three
  slimes, so a new monster changes the mix, not the HP arriving per second. v1.10.1: the Fire Imp takes
  half damage from Fire (was immune) and the Bomb Beetle's blast costs 1 heart (was 2): players quit in
  those two waves in the v1.10.0 test.
- **Endless (11+):** grows a gentler +15% per wave, with the Guardian boss every 10th wave.
- **Boss waves:** the adds run at 30% of normal pressure, so the Guardian is the real threat.

| Wave | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 (boss) |
|---|---|---|---|---|---|---|---|---|---|---|
| Pressure, HP/s (v1.6–1.7.8, v1.9) | 7 | 9 | 11.5 | 15 | 19 | 24 | 31 | 40 | 51 | boss + 19 |
| Pressure, HP/s (v1.8.2, dropped) | 9 | 11 | 14 | 17.5 | 22 | 27.5 | 34 | 43 | 54 | boss + 20 |
| Pressure, HP/s (v1.4–1.5, all runes from wave 1) | 9 | 12 | 16 | 21 | 28 | 38 | 50 | 66 | 88 | boss + 34 |
| Pressure, HP/s (v1.2 and earlier) | 12 | 20 | 29 | 46 | 79 + elite | 110 | 153 | 186 | 272 | |

Other tuning in this pass:
- Golems arrive at wave 6 with 140 HP (was wave 5, 170 HP).
- Elites have 2.5× HP (was 3.5×).
- Clearing a wave heals 1 heart (`GAME.healOnWaveClear`).

## Familiars

Reaching **level 2** of a spell summons its familiar. Pets sit beside the wizard and auto-cast a
weaker version of their spell, getting stronger as the spell levels up. Values are in
`src/systems/FamiliarSystem.ts`.

| Spell | Familiar | Auto-attack | Cooldown (spell Lv 2 → 5) | Share of the spell's damage |
|---|---|---|---|---|
| Fireball | Ember Wisp | small homing fireball | 2.0 → 1.55 s | 30 → 42% |
| Ice Nova | Frost Sprite | chill pulse around the wizard (slows; brief freeze from Lv 4) | 3.4 → 2.7 s | 22 → 34% |
| Lightning | Spark Imp | zap the nearest foe (chains once from Lv 4) | 2.3 → 1.8 s | 30 → 42% |
| Arcane | Arcane Owl | one homing missile | 2.0 → 1.55 s | 60 → 80% |

Pets add damage that doesn't depend on drawing speed. Drawing stays the main source of damage.

## Measured with `tools/qa/sim-run.mjs`

The simulated player casts through the real spell system and fumbles a share of its runes. "Smart"
bots pick the best spell for the situation; the casual bot draws a random known rune, as a new
player does. Runs are capped at 8 minutes.

| Player profile | v1.2.0 | v1.3.0 | v1.4.0 (all runes from wave 1) | v1.6.0 (one new spell per wave) |
|---|---|---|---|---|
| **Casual**: a random rune every 1.8 s, 35% fail | (smart bot) died in **wave 3** at 1:30 | (smart bot) died in wave 8 at ~5:00 | loses hearts in waves 2–3 while learning, recovers, dies at the **wave 10 boss at 6:42** | dies at the **wave 10 boss at 6:03**, losing only a heart or two before it |
| **Moderate**: smart, every 1.3 s, 25% fail | — | beat the wave 10 boss | wave 12+ untouched; endless keeps ramping | beats the boss; alive in wave 12 at 7:36 |

v1.6: spells unlock one per wave again (players found all four at once overwhelming). With v1.5's
pressure (9 × 1.33) and staged unlocks, the casual bot died in **wave 3 at 1:41**, matching the playtest
drop-off under 1:30. The curve was lowered to 7 × 1.28.

v1.5: early levels need less XP (3, 6, 11, 19, 28; was 8, 13, 19, 25, 32). The first upgrade and pet
arrive about 11 s into wave 1. The casual bot no longer loses hearts early, and still dies at the wave 10
boss (6:13). The bots never use the rewarded revive, which adds time for real players.

v1.4 balance notes:
- With all runes from wave 1, spell rotation kept the combo maxed, so the combo bonus is now +2.5% per stack (max +50%).
- Ice Nova level 1 freezes for 1.1 s on a 2.3 s cooldown (was 1.5 s on 2.0 s).

## v1.6.1: on-screen auto-aim and spawn sides

Auto-aim now ignores enemies outside the screen (the playtest saw bolts and explosions off screen).
In portrait that cost the casual bot defence, because 2/3 of spawns came from the close left/right
edges and used to be shot before they appeared. Spawns are now split evenly across the four edges.

| Casual bot, 3 runs each | Results |
|---|---|
| v1.6.0 | 3:45, 6:03, alive at 7:44 |
| On-screen aim only | 2:20, 2:46, 6:44 |
| v1.6.2: nothing off screen can be hit | 6:24 (wave 10 boss), alive at 7:42 |
| v1.8.0: enemies spawn on screen (first try: 115 px minimum, 0.7 s portal) | 1:34 (wave 3), 6:29 (wave 10 boss) |
| v1.8.0: tuned (140 px minimum so portrait spawns are top/bottom, 0.9 s portal) | 4:10 (wave 7), 7:20 (beat the boss, wave 11) |
| v1.8.2: busier early waves, spawns from several directions at once | 5:00 (wave 8), alive at 7:39 (wave 12) |
| v1.9.0: wave 2 slimes only, bats from wave 3 | alive at 7:40 (wave 12), full hearts at every wave start |
| v1.7.3: XP flies straight in | 5:14 (wave 9), level 11; within the usual spread |
| On-screen aim + even spawn sides (v1.6.1) | 4:20, 6:29 (wave 10 boss, run alone), alive at 7:44; plus 1:26 in a run that shared the CPU with two other browsers |

The casual bot's spread is wide (it tends to get surrounded and collapse), so compare medians over
several runs.

## v1.8.0: on-screen spawns (dropped in v1.9.0)

v1.8.0–1.8.2 were tested together against v1.7.8 and lost (4:50 against 5:17 average, wave 1 deaths
19 → 58); v1.9.0 is built on v1.7.8 without them. Kept here as a record of what was tried.


Enemies used to appear just outside the screen and walk in; with the v1.6.2 rule that nothing off screen
can be hit, up to 25 of ~27 late-game enemies were invisible and untouchable at any moment, and the spawn
portal played where nobody saw it. They now appear inside the screen. A portrait screen is small around
the wizard (~95 art px to the sides, ~150 px to the farthest on-screen spot at the top/bottom after the HUD),
so the median spawn distance dropped from 226 to ~150 px at 390×844, which removes 2–4 s of approach per
enemy. Compensated with a 140 px minimum (top/bottom spawns in portrait) and a 0.9 s portal warning
(was 0.52 s). Measured with `tools/qa/spawns.mjs`.

## v1.8.2: more monsters at a time, from several directions (dropped in v1.9.0)

Playtesting v1.8.1 felt too empty: in wave 1 a single slime appeared about every 3 s (every 4–5 s while
drawing, since spawns slow down then), always from one spot, and a fireball kills a slime in one hit.

- **Spawn patterns.** Each spawn event comes from 1–4 directions at once, and its group is split between
  them: one spot, a pincer (opposite sides: left + right, top-left + bottom-right), three-way, or from
  wave 5 all four sides (`directionWeights` in `src/config/waves.ts`). Each point is the on-screen spot
  closest to that direction that's still at least 140 px from the wizard.
- **Bigger groups** (wave 1: 2–3 instead of 1; wave 9: 4–6 instead of 2–4) and +2 on each wave's cap of
  enemies alive at once.
- **Busier early waves:** pressure starts at 9 HP/s instead of 7 and grows 25% a wave instead of 28%, so
  wave 1 has ~29% more enemies, wave 5 ~17% more, and by wave 10 it's back to the old curve.

The casual bot is no worse than v1.8.0 (5:00 and alive at 7:39, against 4:10 and 7:20), and kept full or
nearly full hearts through wave 4. Late game with everything maxed: 82–86 fps at 6× CPU throttle
(90–94 before).

## v1.9.0: no bats in wave 2

Both 500-player tests lost the most players in wave 2 (v1.6.2: 80% completion, 41 deaths; v1.7.8: 75%
completion, 46 deaths, the lowest of any wave). Wave 2 is where the first new rune (Ice Nova) arrives with
its sample drawing, and it was also where bats arrived: 2.2× a slime's speed, coming in from the close side
edges in portrait. Bats were the second biggest killer (46 runs) after slimes (56).

- **Wave 2:** slimes only (was slime 3 : bat 1). Same pressure, so it spawns slightly fewer, slower enemies.
- **Wave 3:** bats debut at half their old weight (slime 3 : bat 1 : skeleton 1, was 3 : 2 : 1). Fewer
  enemies at the same pressure (the average enemy is tougher), so wave 3 doesn't become the new wall.

Everything else is v1.7.8's curve. If wave 2 completion rises to 85%+ and wave 3 doesn't drop below its
84%, keep it.

## Late game

All 29 regular upgrades (4 spells × 4 levels, plus haste, vitality, power and wisdom; Soul Magnet was removed in v1.7.3 when XP started flying straight to the wizard) run out
around level 33. After that every level-up applies **Mastery** automatically: +6% spell damage and
1 heart, with no pause. Before v1.6.1 the level-up screen opened empty and the game froze.

`tools/qa/endgame.mjs [wave] [seconds] [cpuThrottle]` loads that state and logs frame rate, live
particles, tweens, on/off-screen enemies and projectiles.

Re-run after balance changes, for example:

```
QA_URL=http://localhost:5173/ node tools/qa/sim-run.mjs 480 1800 0.35 0   # casual (random runes)
QA_URL=http://localhost:5173/ node tools/qa/sim-run.mjs 480 1300 0.25 1   # moderate (smart)
```

These are simulations, not people. Confirm with the `wave` start/complete/fail funnel in Poki's
analytics (see `docs/ANALYTICS.md`).
