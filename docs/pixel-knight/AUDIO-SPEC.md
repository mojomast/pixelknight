# Audio spec (card #166)

Owner gate for AUDIO-RENDER. Nothing here is built. Kyle's decisions of 2026-12-06 are folded in; his yes on this table is still needed before any audio work starts.

## Status / How this was measured

- Status: **post-decision spec**, drafted against `origin/main` 5977f74 on branch `claude/166-audio-spec`. No code and no assets. Kyle answered `1 c 2 b 3 c 4 b 5, 6 a` on 2026-12-06 (see [Decisions](#decisions-kyle-2026-12-06)). **Not approved for AUDIO-RENDER** until Kyle says yes to the revised table.
- Trigger sites come from `grep -rnE 'audio\??\.[a-zA-Z]+\(|stinger\(|\.duck\(' src --include=*.ts` run in this checkout, plus a 2-3 line read around each hit. Adjacent sites that fire the same moment share a row. Line numbers are valid at 5977f74 and will drift.
- The contract is `src/ports/audio.ts` (`AudioCues`). The implementation is `src/audio.ts` (`AudioBus`, `tone()` and `noise()` synth primitives, `scheduleMusic()`). `src/sound/cues.ts` is only `combatLevel()` (mood 0-3). `src/sound/mix.ts` is `IntensityTracker`, `layerGains`, `duckGain`. `src/sound/score.ts` holds `THEMES`, `themeFor`, `barEvents`.
- The repo has **zero** `.ogg/.wav/.mp3/.m4a/.flac` files. Baseline: whole `dist/` is about 2.4 MB, `public/px` is 580 KB. These were measured by the dispatcher, not re-measured here.
- `Priority`, `File`, `Variants`, `Length` and `Synth` are proposals. Mood and length are targets for the sound designer, not measurements. File sizes are estimates, not measured files.

### Gaps the code has today (no cue exists, so no hook)

1. **Footsteps.** No cue in `AudioCues`.
2. **Ambience beds** per area kind. Only the music bed exists.
3. **Level-up / progression stinger.** No such cue. `relic()` plus `stinger('grant')` is the nearest thing.
4. **Boss phase change.** The enemy sets `e.cue = 'addwave'` or `'roar'` on entering phase 2 (`src/enemy.ts:1050-1051`). The `roar` goes through `audio.roar()` (`src/game.ts:2438`), and the add wave through `src/systems/bosswave.ts:48`. There is no dedicated phase-change cue and no stinger.
5. **Hook (grapple), Phase Step, Rook Climb.** Casting the Hook lives at `src/systems/verbs-cast.ts:65` (`castGrapple`) and shows a `HOOK` float at `src/systems/verbs-cast.ts:117`, but it fires **no sound**. Only the gated exit afterwards fires `audio.door()` (`src/systems/verbs-cast.ts:85`). I did not find a Phase Step or Climb action site that makes sound.
6. **Foe windups.** Foes show telegraphs visually. Only the strike moment makes noise (`swing`, `javelin`, `bolt`, `hit`, `roar`). No windup cue exists.
7. **Pickups on the floor.** Shards and gear markers have no pickup cue of their own. Gear grants reuse `relic()` (`src/systems/gear-rewards.ts:53,74,105,129`).
8. **Dash strike, Gale Dash.** The Gale Dash dash strike (`isDashStrike`, `src/game.ts:1796`) only fires `hit`/`crit`/`bolt`. No dedicated cue.
9. **Hover.** Mouse hover has no cue. `uiMove` fires on keyboard/pad navigation only (`src/game.ts:640`, `2932-2935`, etc.).
10. **Title screen music.** `startDrone()` is only called when a run starts (`src/game.ts:1578`). The title screen is silent.

Every gap row that ships a file also needs a new `AudioCues` method and a call site. That is AUDIO-WIRE work, not this card.

## The event table

Columns: `Fires at` is the file:line of the call (or `none` for gaps). `Cue today` is the `AudioCues` method that fires there. `File` is the first file under the new audio folder (proposed: `audio/` inside `public/`; `_01`…`_NN` are the variants). `Files` is the file count the row adds to the budget; `Variants` equals it except on shared rows, which reuse another row's files and add none. `Synth` says what happens to the synth path for this cue: `fallback` (kept, used only when a file fails to decode) or `retire` (deleted once AUDIO-WIRE is green); `none` means no synth exists today. Length is the target length of the sound. Loop is yes/no. Priority is exactly one of must-have / polish / cut. Rows marked `cut — no file` are excluded from the budget.

### UI

| Event | Fires at (file:line) | Cue today | File | Files | Variants | Length | Loop | Mood | Priority | Synth |
|---|---|---|---|---|---|---|---|---|---|---|
| ui-move (keyboard/pad nav in settings, journal, shop, loadout, HUD) | `src/game.ts:640`, `2932-2935`, `2966-2969`, `2982-2985`, `3031-3034`, `3040-3041`; `src/systems/map-travel.ts:385` | `uiMove` | `sfx/ui_move_01.ogg` | 2 files | 2 | 0.05 s | no | tick, dry | must-have | retire |
| ui-confirm (menu press, pause open, shop buy) | `src/game.ts:639`, `2875`, `2886`, `2938`, `2970`, `2986`, `3035`, `3042`, `3060`; `src/systems/map-travel.ts:252`, `292` | `uiConfirm` | `sfx/ui_confirm_01.ogg` | 2 files | 2 | 0.12 s | no | bright, rising | must-have | retire |
| ui-back (Escape, close panel, unpause) | `src/game.ts:629`, `638`, `2942`, `2973`, `2989`, `3043`, `3064`, `3072`; `src/systems/map-travel.ts:249`, `280`, `285` | `uiBack` | `sfx/ui_back_01.ogg` | 1 file | 1 | 0.1 s | no | soft, falling | must-have | retire |
| ui-hover (mouse over a button) | none | none — gap | — | cut — no file | — | 0.03 s | no | tick | cut | none |
| ui-error (cannot buy, locked, on cooldown) | none | none — gap | `sfx/ui_error_01.ogg` | 1 file | 1 | 0.15 s | no | dull buzz | polish | none |
| pause filter (low-pass on pause) | `src/systems/api-setters.ts:61`, `src/game.ts:478`, `485` | `setPaused` | — (control call, not a sound) | 0 files | — | 0.1 s ramp | no | muffled | must-have (exists) | n/a (stays in `src/audio.ts`) |
| dialogue open | `src/game.ts:473` | `key` | `sfx/dialogue_open_01.ogg` | 1 file | 1 | 0.1 s | no | page turn | polish | retire |
| shop open / buy | `src/systems/shop-fns.ts:106`, `141` | `key` | `sfx/shop_coin_01.ogg` | 2 files | 2 | 0.1 s | no | coin tick | polish | retire |
| weapon swap | `src/game.ts:3132` | `key` | `sfx/weapon_swap_01.ogg` | 1 file | 1 | 0.1 s | no | metal click | polish | retire |
| meta skill purchase | `src/systems/api-setters.ts:104`, `src/systems/modals.ts:224` | `relic` | `sfx/meta_buy_01.ogg` | 1 file | 1 | 0.5 s | no | bright chime | polish | retire |

### Player

| Event | Fires at (file:line) | Cue today | File | Files | Variants | Length | Loop | Mood | Priority | Synth |
|---|---|---|---|---|---|---|---|---|---|---|
| footstep | none | none — gap | `sfx/foot_01.ogg` | 4 files | 4 | 0.08 s | no | soft, dry | polish | none |
| light swing | `src/game.ts:2115` | `swing(false)` | `sfx/swing_light_01.ogg` | 3 files | 3 | 0.15 s | no | whoosh | must-have | retire |
| heavy swing | `src/game.ts:2115` | `swing(true)` | `sfx/swing_heavy_01.ogg` | 2 files | 2 | 0.35 s | no | heavy whoosh | must-have | retire |
| spin | `src/game.ts:2121` | `spin` | `sfx/spin_01.ogg` | 1 file | 1 | 0.4 s | no | rotating whoosh | must-have | retire |
| dodge | `src/game.ts:2143` | `dodge` | `sfx/dodge_01.ogg` | 2 files | 2 | 0.18 s | no | airy dash | must-have | retire |
| perfect dodge | `src/game.ts:2013` | `perfectDodge` | `sfx/dodge_perfect_01.ogg` | 1 file | 1 | 0.3 s | no | bright, ringing | must-have | retire |
| javelin throw | `src/game.ts:2150` | `javelin` | `sfx/javelin_01.ogg` | 2 files | 2 | 0.25 s | no | throw | must-have | retire |
| riposte | `src/systems/verbs-cast.ts:133` | `riposte` | `sfx/riposte_01.ogg` | 2 files | 2 | 0.35 s | no | sharp ring | must-have | retire |
| deflect projectile | `src/game.ts:2254` | `deflect` | `sfx/deflect_01.ogg` | 2 files | 2 | 0.2 s | no | metallic ping | must-have | retire |
| hit on foe | `src/game.ts:1887` | `hit` | `sfx/hit_01.ogg` | 3 files | 3 | 0.15 s | no | crunch | must-have | retire |
| crit on foe | `src/game.ts:1881` | `crit` | `sfx/crit_01.ogg` | 2 files | 2 | 0.25 s | no | crunch plus ring | must-have | retire |
| chain-lightning bolt (relic) | `src/game.ts:1901` | `bolt` | `sfx/bolt_01.ogg` | 2 files | 2 | 0.3 s | no | zap | polish | retire |
| thermal shatter (relic) | `src/game.ts:1919` | `shatter` | `sfx/shatter_01.ogg` | 1 file | 1 | 0.3 s | no | glass | polish | retire |
| dash strike (Gale Dash) | none (`isDashStrike` at `src/game.ts:1796`) | none — gap (uses `hit`/`crit`) | — | cut — no file | — | 0.2 s | no | zip | cut | none |
| shield block (player) | `src/game.ts:2025` | `shieldBlock` | `sfx/block_01.ogg` | 2 files | 2 | 0.2 s | no | thud | must-have | retire |
| player hurt | `src/game.ts:2039` | `hurt` | `sfx/hurt_01.ogg` | 3 files | 3 | 0.3 s | no | grunt-less thump | must-have | retire |
| player death / run lost | `src/game.ts:1424`, `1391` | `die`, `stinger('death')` | `sting/death.ogg` (shared with Stingers) | 0 new files | 1 | 1.5 s | no | falling, heavy | must-have | retire |
| revive at shrine | `src/game.ts:1400` | `heal` | `sfx/revive_01.ogg` | 1 file | 1 | 0.6 s | no | warm swell | must-have | retire |
| crate push | `src/game.ts:1781` | `push` | `sfx/crate_push_01.ogg` | 2 files | 2 | 0.3 s | no | stone drag | polish | retire |
| Hook cast | none (`src/systems/verbs-cast.ts:65`, `117`) | none — gap | `sfx/hook_cast_01.ogg` | 1 file | 1 | 0.3 s | no | rope snap | must-have | none |
| Phase Step | none (action site not located) | none — gap | `sfx/phase_step_01.ogg` | 1 file | 1 | 0.3 s | no | glassy shimmer | polish | none |
| Rook Climb | none (gate at `src/systems/blocks.ts:53`) | none — gap | `sfx/rook_climb_01.ogg` | 1 file | 1 | 0.5 s | no | scrabble | polish | none |
| gated exit used | `src/systems/verbs-cast.ts:85` | `door` | `sfx/door_01.ogg` (shared with Stingers "door unlock") | 0 new files | 1 | 0.4 s | no | stone slide | must-have | retire |

### Foes

Foes share cues. The per-family column names which `enemy.cue` fires the sound. The 21 kinds in `EnemyKind` (`src/enemy.ts:14`) are grouped below by attack type. The kind-to-family grouping is my reading of the names, not checked against `src/content/foes.ts`; the trigger lines are the checked part. A dedicated windup is a gap for every family. Foe rows get their own files (not the player's `hit`/`swing` files) so a foe strike and the player's hit do not sound the same; AUDIO-WIRE routes by event id.

| Event | Fires at (file:line) | Cue today | File | Files | Variants | Length | Loop | Mood | Priority | Synth |
|---|---|---|---|---|---|---|---|---|---|---|
| melee strike (beetle, skeleton, golem, bulwark, lancer, sentinel, mite, charger) | `src/game.ts:2328` (`slashHit`), `2391` (`impact`) | `swing()`, `hit()` | `sfx/foe_melee_01.ogg` | 3 files | 3 | 0.2 s | no | crunch | must-have | retire |
| ranged shot (wisp, caster, hexer, gargoyle) | `src/game.ts:2334` (`firebolt`), `2354` (`hex`), `2364` (`beam`), `2423` (`mine`) | `javelin()`, `bolt()` | `sfx/foe_ranged_01.ogg` | 2 files | 2 | 0.3 s | no | zap | must-have | retire |
| chanter / summon (chanter, shade, moth) | `src/game.ts:2373` (`novaBolts`), `2432` (`summon`) | `roar()` | `sfx/foe_summon_01.ogg` | 2 files | 2 | 0.5 s | no | low drone | polish | retire |
| aerial / burrow (swooper, burrower, splitter, harrier) | `src/game.ts:2415` (`wallSlam`) and `2391` (`impact`) | `crit()`, `hit()` | `sfx/foe_aerial_01.ogg` | 2 files | 2 | 0.25 s | no | thump | polish | retire |
| foe windup (all families) | none | none — gap | `sfx/foe_windup_01.ogg` | 2 files | 2 | 0.3 s | no | rising tick | polish | none |
| foe block / deflect / interrupt | `src/game.ts:2440`, `2444`, `2448` | `shieldBlock()`, `deflect()` | `sfx/foe_block_01.ogg` | 2 files | 2 | 0.2 s | no | clang | must-have | retire |
| poise break | `src/game.ts:2459-2460` | `shatter()`, `duck()` | `sfx/poise_break_01.ogg` | 2 files | 2 | 0.4 s | no | glass crack | must-have | retire |
| foe death | `src/game.ts:1992` | `die` | `sfx/foe_death_01.ogg` | 2 files | 2 | 0.4 s | no | dissolve | must-have | retire |
| elite / second wave arrival | `src/game.ts:2500`, `src/systems/arena.ts:127` | `roar` | `sfx/elite_arrive_01.ogg` | 1 file | 1 | 0.5 s | no | horn | polish | retire |
| boss wake | `src/game.ts:1375` | `stinger('boss')` | `sting/boss.ogg` (shared with Stingers) | 0 new files | 1 | 2 s | no | dread | must-have | retire |
| boss impact slam | `src/game.ts:2401` | `duck()` | `sfx/boss_slam_01.ogg` | 1 file | 1 | 0.3 s | no | sub thud | polish | retire |
| boss phase 2 entry (Sovereign) | `src/enemy.ts:1050-1051` sets the cue; plays `roar` (`src/game.ts:2438`) | `roar` (no phase-specific cue) | `sting/boss_phase.ogg` (shared with Stingers) | 0 new files | 1 | 1.5 s | no | rising threat | must-have | retire |
| boss add wave | `src/systems/bosswave.ts:48` | `roar` | `sfx/boss_addwave_01.ogg` | 1 file | 1 | 0.5 s | no | call | polish | retire |
| boss death / run won | `src/game.ts:1421`, `1990` | `win` | `sting/win.ogg` (shared with Stingers) | 0 new files | 1 | 3 s | no | triumph | must-have | retire |

### Pickups and rewards

| Event | Fires at (file:line) | Cue today | File | Files | Variants | Length | Loop | Mood | Priority | Synth |
|---|---|---|---|---|---|---|---|---|---|---|
| relic / gear granted | `src/systems/gear-rewards.ts:53-54`, `74-75`, `105`, `129`; `src/systems/modals.ts:231` | `relic`, `stinger('grant')` | `sfx/relic_01.ogg` (stinger part is `sting/grant.ogg`) | 1 file | 1 | 0.8 s | no | bright | must-have | retire |
| shard pickup | none | none — gap | `sfx/shard_01.ogg` | 3 files (three pitches) | 3 | 0.1 s | no | coin tick | polish | none |
| heal (kill-heal, shrine, sanctuary) | `src/game.ts:1970`, `2565`; `src/systems/modals.ts:169` | `heal` | `sfx/heal_01.ogg` | 2 files | 2 | 0.5 s | no | warm | must-have | retire |
| puzzle chest opens | `src/game.ts:2489` | `key` | `sfx/chest_open_01.ogg` | 1 file | 1 | 0.4 s | no | click, chime | polish | retire |
| Moonwell boon / curse | `src/systems/modals.ts:224` | `relic` | `sfx/moonwell_01.ogg` | 1 file | 1 | 0.6 s | no | bright, eerie | polish | retire |
| secret found | `src/game.ts:2586-2587`, `src/systems/lore-npc.ts:57-58` | `relic`, `stinger('secret')` | `sting/secret.ogg` (shared with Stingers) | 0 new files | 1 | 1 s | no | mystery | must-have | retire |
| level-up | none | none — gap | — | cut — no file | — | 0.8 s | no | rising | cut (no level system) | none |

### Ambience (per area kind)

No ambience exists. `RoomKind` (`src/core/types.ts:1`) has 8 kinds: courtyard, crypt, forge, puzzle, sanctuary, elite, boss, well. A bed is a quiet loop under the music, so it does not need its own area table; the six beds below cover all eight kinds. One variant per bed: a 20 s loop under music is not repeated closely enough to need more.

| Event | Fires at (file:line) | Cue today | File | Files | Variants | Length | Loop | Mood | Priority | Synth |
|---|---|---|---|---|---|---|---|---|---|---|
| courtyard wind and birds | none (`src/game.ts:1256` `setArea` is the hook) | none — gap | `amb/courtyard_loop.ogg` | 1 file | 1 | 20 s | yes | open air | polish | none |
| crypt / well drip and reverb | same hook | none — gap | `amb/crypt_loop.ogg` | 1 file | 1 | 20 s | yes | cold, wet | polish | none |
| forge furnace hum | same hook | none — gap | `amb/forge_loop.ogg` | 1 file | 1 | 20 s | yes | low roar | polish | none |
| puzzle room (clockwork tick) | same hook | none — gap | — | cut — no file | — | 10 s | yes | dry | cut | none |
| sanctuary crackle | same hook | none — gap | `amb/sanctuary_loop.ogg` | 1 file | 1 | 20 s | yes | warm fire | polish | none |
| elite / boss room (low drone) | same hook | none — gap | — | cut — no file | — | n/a | yes | dread | cut (music covers it) | none |

### Stingers

| Event | Fires at (file:line) | Cue today | File | Files | Variants | Length | Loop | Mood | Priority | Synth |
|---|---|---|---|---|---|---|---|---|---|---|
| room clear | `src/game.ts:2537`, `src/systems/arena.ts:142` | `stinger('clear')` | `sting/clear.ogg` | 1 file | 1 | 0.5 s | no | relief | must-have | retire |
| door unlock | `src/game.ts:2538`, `2613` | `door` | `sfx/door_01.ogg` | 1 file | 1 | 0.4 s | no | stone | must-have | retire |
| secret | `src/game.ts:2587`, `src/systems/lore-npc.ts:58` | `stinger('secret')` | `sting/secret.ogg` | 1 file | 1 | 0.5 s | no | mystery | must-have | retire |
| grant | `src/systems/gear-rewards.ts:54`, `75`; `src/systems/modals.ts:231` | `stinger('grant')` | `sting/grant.ogg` | 1 file | 1 | 0.5 s | no | warm | must-have | retire |
| boss | `src/game.ts:1375` | `stinger('boss')` | `sting/boss.ogg` | 1 file | 1 | 2 s | no | dread | must-have | retire |
| death | `src/game.ts:1391` | `stinger('death')` | `sting/death.ogg` | 1 file | 1 | 1.5 s | no | falling | must-have | retire |
| win | `src/game.ts:1421` | `win` | `sting/win.ogg` | 1 file | 1 | 3 s | no | triumph | must-have | retire |
| boss phase change | none | none — gap | `sting/boss_phase.ogg` | 1 file | 1 | 1.5 s | no | rising | must-have (same row as boss phase 2 above) | none |

### Music (one file per theme)

Music is files now. `themeFor(areaId)` in `src/sound/score.ts` still picks the theme by area; it would pick a file instead of a generated bar. The 14 `THEMES` entries each become one loop. There is **no new boss music**: the boss plays the `sanctum` loop, as today. Title adds one loop. Game-over and win are the `death` and `win` stingers above, not extra tracks. Loops are 30-60 s, ogg q3, stereo, about 0.5 MB each (see the budget). Rows use `Fires at` = `src/game.ts:1256` (`setArea`) for the area themes and `src/game.ts:1578` (`startDrone`) for the run start.

| Event | Fires at (file:line) | Cue today | File | Files | Variants | Length | Loop | Mood | Priority | Synth |
|---|---|---|---|---|---|---|---|---|---|---|
| title screen | none (`startDrone` only runs at run start, `src/game.ts:1578`) | none — gap | `mus/title_loop.ogg` | 1 file | 1 | ~45 s | yes | wistful neon folk, low intensity | polish | none |
| theme `courtyard` (bpm 92) | `src/game.ts:1256` | `startDrone` / `setArea` | `mus/courtyard_loop.ogg` | 1 file | 1 | ~45 s | yes | wistful neon folk | must-have | fallback |
| theme `cloister` (bpm 76) | `src/game.ts:1256` | same | `mus/cloister_loop.ogg` | 1 file | 1 | ~45 s | yes | submerged phrygian choir | must-have | fallback |
| theme `forge` (bpm 112) | `src/game.ts:1256` | same | `mus/forge_loop.ogg` | 1 file | 1 | ~45 s | yes | driven industrial minor | must-have | fallback |
| theme `crypt` (bpm 68) | `src/game.ts:1256` | same | `mus/crypt_loop.ogg` | 1 file | 1 | ~45 s | yes | harmonic minor dread | must-have | fallback |
| theme `rookery` (bpm 104) | `src/game.ts:1256` | same | `mus/rookery_loop.ogg` | 1 file | 1 | ~45 s | yes | bright windborne major | must-have | fallback |
| theme `belfry` (bpm 128) | `src/game.ts:1256` | same | `mus/belfry_loop.ogg` | 1 file | 1 | ~45 s | yes | urgent dorian bells | must-have | fallback |
| theme `sanctum` (bpm 144, also the boss) | `src/game.ts:1256` | same | `mus/sanctum_loop.ogg` | 1 file | 1 | ~45 s | yes | relentless boss phrygian | must-have | fallback |
| theme `sanctuary` (bpm 72) | `src/game.ts:1256` | same | `mus/sanctuary_loop.ogg` | 1 file | 1 | ~45 s | yes | warm pentatonic respite | must-have | fallback |
| theme `vault` (bpm 96) | `src/game.ts:1256` | same | `mus/vault_loop.ogg` | 1 file | 1 | ~45 s | yes | clockwork minor puzzle | must-have | fallback |
| theme `well` (bpm 84) | `src/game.ts:1256` | same | `mus/well_loop.ogg` | 1 file | 1 | ~45 s | yes | weightless melodic minor | must-have | fallback |
| theme `gauntlet` (bpm 132) | `src/game.ts:1256` | same | `mus/gauntlet_loop.ogg` | 1 file | 1 | ~45 s | yes | unyielding aeolian assault | must-have | fallback |
| theme `gale-aerie` (bpm 118) | `src/game.ts:1256` | same | `mus/gale-aerie_loop.ogg` | 1 file | 1 | ~45 s | yes | windborne major gusts | must-have | fallback |
| theme `gale-loft` (bpm 78) | `src/game.ts:1256` | same | `mus/gale-loft_loop.ogg` | 1 file | 1 | ~45 s | yes | quiet loft pentatonic | must-have | fallback |
| theme `saltglass-cache` (bpm 88) | `src/game.ts:1256` | same | `mus/saltglass-cache_loop.ogg` | 1 file | 1 | ~45 s | yes | glassy minor cache | must-have | fallback |

Music `Synth` is `fallback`, not `retire`, on purpose: the generated score carries the intensity layers (`layerGains`, 0-3) that a single flat stereo loop cannot. See Decisions, open item A.

### Counts

| Table | Rows | Rows with files | Shared rows (no new file) | Cut rows | Files |
|---|---|---|---|---|---|
| UI | 10 | 8 | 0 | 1 (+1 control call) | 11 |
| Player | 23 | 22 | 2 | 1 | 38 |
| Foes | 14 | 14 | 3 | 0 | 20 |
| Pickups | 7 | 6 | 1 | 1 | 8 |
| Ambience | 6 | 4 | 0 | 2 | 4 |
| Stingers | 8 | 8 | 0 | 0 | 8 |
| Music | 15 | 15 | 0 | 0 | 15 |
| **Total** | **83** | **77** | **6** | **5** | **104** |

`<N>` = **77** cue rows resolve to a file (71 own a file, 6 reuse a file another row owns); `<M>` = **104** files including variants. One row (pause filter) is a control call and ships nothing. Five rows are cut.

**Must-have count:** about 33 rows of the table above (several rows share a cue), plus the 14 area themes, which are must-have under Q1. That is the list to finish first. Everything marked polish is added only after the must-haves are signed off. Cut rows are not built.

## Music needs

The score today is generated by `src/sound/score.ts`: 14 entries in `THEMES` (bpm 68-144, root, scale), `themeFor(areaId)` picks one by area, and the `AudioBus` scheduler (`scheduleMusic()`) plays 16-step bars with intensity layers from `src/sound/mix.ts`. Under Q1 every theme is rendered as a loop file (table above).

| Need | Covered today? | What the files change |
|---|---|---|
| Title screen | **No.** `startDrone()` only runs when a run starts (`src/game.ts:1578`) | One `mus/title_loop.ogg`, plus a call at title (AUDIO-WIRE). |
| Chapter gameplay loops | Yes, 14 generated themes through `setArea` (`src/game.ts:1256`) | 14 rendered loops. Repetition is now whatever the loop length is (30-60 s), so playtest it. Whether the Salt Road rooms map onto these themes was not checked in this pass. |
| Boss | Partly. `sanctum` theme (144 bpm phrygian) plus intensity 3 whenever a boss is active (`combatLevel`) | Same `sanctum` loop. One track for every boss, no phase change in the music. Out of scope (see below). |
| Game over | Partly. `stinger('death')` and `die()` | `sting/death.ogg`. Silence after it, not new music. |
| Win | `win()` | `sting/win.ogg`. |

## The palette

**One palette: soft analog pads + chiptune lead** (Kyle, Q6 a). A warm analog pad bed carries the harmony: detuned saw and triangle voices through a lowpass, slow attack, plate reverb. A chiptune lead voice sits on top: pulse or square with a short decay. The pads make the neon read as lit; the lead keeps the pixel-art character. Everything stays inside this palette.

Why it fits: the game is HD-2D pixel sprites in a lit 3D scene with a neon grade and bloom. The chip lead is the sonic version of a 32 px sprite; the lowpassed, reverberant pad is the sonic version of bloom. Together they sound lit instead of like a cabinet.

Rejected, on the record:

- **Pure chiptune** (square, triangle and noise only, dry): reads as an arcade machine, so the neon stops feeling lit and the scene sounds flatter than it looks.
- **Crunchy arcade** (hard square leads, bit-crushed noise, loud): harsh, and it fights the bloom and soft shadows. It also tires the ear over a 30-minute run.
- **Realistic or orchestral** (recorded swords, strings): clashes with 32 px sprites and costs the most bytes. Kept from the draft.

Rules for the rendered files (everything stays inside the palette):

1. Pads are analog sources: detuned saw/triangle through a lowpass, slow attack, plate reverb. Leads are pulse waves with a short decay. No bit-crushing on any file.
2. Impacts are filtered noise plus one low sine thump. No recorded foley. The existing dark stingers (`boss`, `death`) use a bare sawtooth (`src/audio.ts:151-`); their rendered versions follow rule 1 instead.
3. Every file plays under the existing `sfxBus` (cues, stingers, ambience) or `musicBus` (music loops), so volume, mute, duck and the pause filter keep working. No file connects to the destination directly.
4. Peak level -6 dBFS, so layered cues do not clip.

## Every cue is a file

Kyle's Q1 answer (c, replace everything with samples) removes the procedural branch. Every `AudioCues` method that makes a sound now resolves to a file: **77 cue rows** and **104 files** including variants (see Counts). Control calls (`setPaused`, volume and mute) stay code, because they are not sounds.

### Fallback policy (name: `synth-fallback`)

The loader on a fully-sampled build makes a missing file silence, so the policy is explicit:

- **During the AUDIO-WIRE card cycle** the synth in `src/audio.ts` stays as `fallback`. It is looked up only when a file fails to fetch or decode (network error, undecodable codec, 404 on a subpath base). Pause, mute, duck and volume still sit on the buses as today.
- **Once AUDIO-WIRE is green** the synth paths for every cue marked `retire` are deleted. The per-cue `Synth` column says which: `retire` for cues that ship a file and have a synth today, `fallback` for the 14 music themes only (kept, see Decisions A), `none` for gaps (no synth to keep).
- **A missing file on a build with no synth for that cue** plays silence and logs one dev-only console warning (`import.meta.env.DEV`), never a throw and never a crash. Production builds stay quiet.
- **The headless adapter is unaffected.** `createNullAudio()` (`src/ports/audio.ts`) never touches the loader, so `tests/*.test.mjs` stay silent and need no files.
- Browsers that cannot decode Ogg Vorbis hit the same path as a missing file. Support was not checked in this pass; AUDIO-WIRE should check it before the synth fallback is deleted.

### What this does to the repo

- **Loader:** decode files into `AudioBuffer` and play them through `sfxBus` (`musicBus` for `mus/`, looped). It sits behind the existing `AudioCues` port, so `game.ts` call sites do not change except for the gap rows above.
- **Lazy load** after the first user gesture (the same point the `AudioContext` resumes), music for the current area first, then the rest. First paint is unaffected. A cue that fires before its file has decoded uses the fallback if it still exists, else plays nothing.
- **One test** asserts that every file in the manifest exists in the audio folder and that every shipped file is in the manifest. Headless suites keep using the null adapter.
- **Variants:** the loader picks one of the row's variants at random, not the same twice in a row.
- **`dist/` delta:** about +11.5 MB (see the budget). The audio folder is served as static assets; `pxUrl`-style resolution through `import.meta.env.BASE_URL` is needed so the `/pixelknight/` subpath works.

### Audio manifest

A single manifest maps **cue id → file(s) → variants**. The loader reads it to resolve a cue; the test reads it to check the folder. One source, so the two cannot drift. Placeholder location: a pure data module in the content layer (proposed name: `audio-manifest`, in the content folder), which passes `check:boundaries` because it has no browser or three.js imports. The tables in this document are the manifest's first draft: AUDIO-WIRE generates the module from the tables rather than typing it a second time.

## Size budget

Every row is a file now, so every family is counted. Estimates are from typical Ogg Vorbis sizes, not from measured files. AUDIO-RENDER should replace them with measured numbers.

| Family | Files (rows × variants) | Format | Each | Total |
|---|---|---|---|---|
| UI | 11 (8 rows; 1-2 variants) | ogg, mono, 44.1 kHz, q3 | ~10 KB | ~0.11 MB |
| Player | 38 (22 rows incl. 2 shared; 1-4 variants) | ogg, mono, q3 | ~20 KB (8 KB footsteps, 25-30 KB swings) | ~0.76 MB |
| Foes | 20 (14 rows incl. 3 shared; 1-3 variants) | ogg, mono, q3 | ~25 KB | ~0.50 MB |
| Pickups | 8 (6 rows incl. 1 shared; 1-3 variants) | ogg, mono, q3 | ~20 KB | ~0.16 MB |
| Stingers | 8 (8 rows; 1 variant) | ogg, stereo, q3 | 30 KB (clear, door, secret, grant); 100-200 KB (boss, phase, death, win) | ~0.69 MB |
| Ambience | 4 (4 rows; 1 variant, 20 s loop) | ogg, stereo, q3 | 400-500 KB | ~1.8 MB |
| Music | 15 (14 themes + title; 1 variant, 30-60 s loop) | ogg, stereo, q3 | 0.4-0.6 MB (0.5 MB used) | ~7.5 MB |
| **Total audio to ship** | **104** | | | **~11.5 MB** |
| Current `dist/` | | | | ~2.4 MB |
| **Projected `dist/`** | | | | **~13.9 MB** |
| Owner cap | | | | ~30 MB |
| **Headroom** | | | | **~16.1 MB** |

Music is 65 percent of the total. Its range is 6.0 MB (15 × 0.4 MB) to 9.0 MB (15 × 0.6 MB), so the whole set lands between about 10 MB and 13 MB. Cutting the four ambience beds would save 1.8 MB; moving the music to 30 s loops would save about 2.5 MB.

**The total is above 8 MB, so the 8 MB sign-off rule is the gate, and it is already tripped.** Kyle's yes on this table is the sign-off for up to **12 MB** of audio (the 11.5 MB estimate plus about 4 percent). If a measured AUDIO-RENDER total exceeds 12 MB, the card stops and goes back to Kyle before anything else is committed. 12 MB is a placeholder number; Kyle can move it. It stays well under the ~30 MB owner cap.

## What this does not do

- No new boss music per boss. One boss theme (`sanctum`) stays.
- No adaptive layering beyond what `src/sound/mix.ts` already does (intensity 0-3, `layerGains`, `duckGain`). Rendered loops are flat, so the loader applies only `duckGain` and the bus gains to them; see open item A.
- No voice, no barks, no spoken lines.
- No spatial or 3D positional audio.
- No change to settings, to `AudioCues`' control calls, or to `SPEC.md`.
- No audio is rendered in this card.

## Decisions (Kyle, 2026-12-06)

Answers, verbatim: `1 c 2 b 3 c 4 b 5, 6 a` — six letters to the six questions put to him on 2026-12-06: the audio approach, music rendering, the `saltglass-cache` band, the loosened placement assertion, the Seneschal / rookery FL-1 fix, and the palette. Only **Q1, Q2 and Q6 are audio decisions**; Q3 and Q4 belong to `#116`, and Q5, which he skipped, belongs to `#98`.

1. **Q1 c, replace everything with samples.** Removed the "keep synthetic" branch. Every row is a rendered file, with a variant count per row, `File`/`Files`/`Variants`/`Synth` columns, a named fallback policy, a manifest, and a size budget over all 104 files.
2. **Q2 b, authorise the FluidSynth bootstrap.** Music is rendered on this host, not handed over as `.mid` plus render steps: the renderer sets `music_config` (FluidSynth) and #167 ships the finished OGG loops with the rest of the set. The music rows below are rendered files like any other row, and the budget counts them that way. If the bootstrap is refused or fails at render time, the same 15 rows degrade to `.mid` + render steps with no change to this table — a renderer problem, not a spec change.
3. **Q3 c, drop the band placement.** That is `#116`'s decision about `saltglass-cache` and has no audio consequence. No row moves; the four ambience beds stay files (1.8 MB).
4. **Q4 b, assert the exact room set.** Also `#116` — the placement test asserts the exact set instead of a `>= 3` bound. No audio consequence.
5. **Q5 not answered.** That question was `#98`'s Seneschal / rookery FL-1 fix, **not** the must-have list. The must-have list was never put to Kyle, so the ~33 must-have rows below are the drafter's proposals: the priority column is the open question for review, not a ratified list.
6. **Q6 a, soft analog pads with a chiptune lead.** Rewrote the palette section and its four rules; named the rejected options (pure chiptune, crunchy arcade, realistic or orchestral).

Open items for whoever owns the card (not Kyle's decisions, mine to flag):

- **A. Music layering.** A flat rendered loop cannot carry the intensity layers in `src/sound/mix.ts`. I kept the generated score as `fallback` for music and did not add stems (that would triple the music size and is adaptive layering beyond `mix.ts`). Whether to retire `score.ts` or ship stems is a design call for the owners.
- **B. Variant counts and the 12 MB sign-off number** are placeholders.
- **C. The must-have list is unratified** (see decision 5). If review wants it shorter, the clean cut is UI hover and the four ambience beds, about 1.9 MB.

Still gated: Kyle's yes on this table before AUDIO-RENDER starts.
