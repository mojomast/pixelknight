# Audio spec (card #166)

Owner gate for AUDIO-RENDER. Nothing here is built. Kyle approves or edits it before any audio work starts.

## Status / How this was measured

- Status: draft, **not approved**. AUDIO-RENDER does not start until Kyle says yes.
- Branch `claude/166-audio-spec`, cut from `origin/main` 5977f74. No `src/` change, no asset, no code.
- Trigger sites come from `grep -rnE 'audio\??\.[a-zA-Z]+\(|stinger\(|\.duck\(' src --include=*.ts` run in this checkout, plus a 2-3 line read around each hit. Adjacent sites that fire the same moment share a row. Line numbers are valid at 5977f74 and will drift.
- The contract is `src/ports/audio.ts` (`AudioCues`). The implementation is `src/audio.ts` (`AudioBus`, `tone()` and `noise()` synth primitives, `scheduleMusic()`). `src/sound/cues.ts` is only `combatLevel()` (mood 0-3). `src/sound/mix.ts` is `IntensityTracker`, `layerGains`, `duckGain`. `src/sound/score.ts` holds `THEMES`, `themeFor`, `barEvents`.
- The repo has **zero** `.ogg/.wav/.mp3/.m4a/.flac` files. Baseline: whole `dist/` is about 2.4 MB, `public/px` is 580 KB. These were measured by the dispatcher, not re-measured here.
- `Ship as` and `Priority` are proposals. Mood and length are targets for the sound designer, not measurements.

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

## The event table

Columns: `Fires at` is the file:line of the call (or `none` for gaps). `Cue today` is the `AudioCues` method that fires there. Length is the target length of the sound. Loop is yes/no. Priority is exactly one of must-have / polish / cut.

### UI

| Event | Fires at (file:line) | Cue today | Ship as | Length | Loop | Mood | Priority |
|---|---|---|---|---|---|---|---|
| ui-move (keyboard/pad nav in settings, journal, shop, loadout, HUD) | `src/game.ts:640`, `2932-2935`, `2966-2969`, `2982-2985`, `3031-3034`, `3040-3041`; `src/systems/map-travel.ts:385` | `uiMove` | keep synth | 0.05 s | no | tick, dry | must-have |
| ui-confirm (menu press, pause open, shop buy) | `src/game.ts:639`, `2875`, `2886`, `2938`, `2970`, `2986`, `3035`, `3042`, `3060`; `src/systems/map-travel.ts:252`, `292` | `uiConfirm` | keep synth | 0.12 s | no | bright, rising | must-have |
| ui-back (Escape, close panel, unpause) | `src/game.ts:629`, `638`, `2942`, `2973`, `2989`, `3043`, `3064`, `3072`; `src/systems/map-travel.ts:249`, `280`, `285` | `uiBack` | keep synth | 0.1 s | no | soft, falling | must-have |
| ui-hover (mouse over a button) | none | none — gap | skip | 0.03 s | no | tick | cut |
| ui-error (cannot buy, locked, on cooldown) | none | none — gap | keep synth | 0.15 s | no | dull buzz | polish |
| pause filter (low-pass on pause) | `src/systems/api-setters.ts:61`, `src/game.ts:478`, `485` | `setPaused` | keep synth | 0.1 s ramp | no | muffled | must-have (exists) |
| dialogue open | `src/game.ts:473` | `key` | keep synth | 0.1 s | no | page turn | polish |
| shop open / buy | `src/systems/shop-fns.ts:106`, `141` | `key` | keep synth | 0.1 s | no | coin tick | polish |
| weapon swap | `src/game.ts:3132` | `key` | keep synth | 0.1 s | no | metal click | polish |
| meta skill purchase | `src/systems/api-setters.ts:104`, `src/systems/modals.ts:224` | `relic` | keep synth | 0.5 s | no | bright chime | polish |

### Player

| Event | Fires at (file:line) | Cue today | Ship as | Length | Loop | Mood | Priority |
|---|---|---|---|---|---|---|---|
| footstep | none | none — gap | render | 0.08 s x 4 variants | no | soft, dry | polish |
| light swing | `src/game.ts:2115` | `swing(false)` | keep synth | 0.15 s | no | whoosh | must-have |
| heavy swing | `src/game.ts:2115` | `swing(true)` | render | 0.35 s | no | heavy whoosh | must-have |
| spin | `src/game.ts:2121` | `spin` | keep synth | 0.4 s | no | rotating whoosh | must-have |
| dodge | `src/game.ts:2143` | `dodge` | keep synth | 0.18 s | no | airy dash | must-have |
| perfect dodge | `src/game.ts:2013` | `perfectDodge` | keep synth | 0.3 s | no | bright, ringing | must-have |
| javelin throw | `src/game.ts:2150` | `javelin` | keep synth | 0.25 s | no | throw | must-have |
| riposte | `src/systems/verbs-cast.ts:133` | `riposte` | keep synth | 0.35 s | no | sharp ring | must-have |
| deflect projectile | `src/game.ts:2254` | `deflect` | keep synth | 0.2 s | no | metallic ping | must-have |
| hit on foe | `src/game.ts:1887` | `hit` | render | 0.15 s | no | crunch | must-have |
| crit on foe | `src/game.ts:1881` | `crit` | render | 0.25 s | no | crunch plus ring | must-have |
| chain-lightning bolt (relic) | `src/game.ts:1901` | `bolt` | keep synth | 0.3 s | no | zap | polish |
| thermal shatter (relic) | `src/game.ts:1919` | `shatter` | keep synth | 0.3 s | no | glass | polish |
| dash strike (Gale Dash) | none (`isDashStrike` at `src/game.ts:1796`) | none — gap (uses `hit`/`crit`) | skip | 0.2 s | no | zip | cut |
| shield block (player) | `src/game.ts:2025` | `shieldBlock` | keep synth | 0.2 s | no | thud | must-have |
| player hurt | `src/game.ts:2039` | `hurt` | render | 0.3 s | no | grunt-less thump | must-have |
| player death / run lost | `src/game.ts:1424`, `1391` | `die`, `stinger('death')` | keep synth | 1.5 s | no | falling, heavy | must-have |
| revive at shrine | `src/game.ts:1400` | `heal` | keep synth | 0.6 s | no | warm swell | must-have |
| crate push | `src/game.ts:1781` | `push` | keep synth | 0.3 s | no | stone drag | polish |
| Hook cast | none (`src/systems/verbs-cast.ts:65`, `117`) | none — gap | keep synth | 0.3 s | no | rope snap | must-have |
| Phase Step | none (action site not located) | none — gap | keep synth | 0.3 s | no | glassy shimmer | polish |
| Rook Climb | none (gate at `src/systems/blocks.ts:53`) | none — gap | keep synth | 0.5 s | no | scrabble | polish |
| gated exit used | `src/systems/verbs-cast.ts:85` | `door` | keep synth | 0.4 s | no | stone slide | must-have |

### Foes

Foes share cues. The per-family column names which `enemy.cue` fires the sound. The 21 kinds in `EnemyKind` (`src/enemy.ts:14`) are grouped below by attack type. The kind-to-family grouping is my reading of the names, not checked against `src/content/foes.ts`; the trigger lines are the checked part. A dedicated windup is a gap for every family.

| Event | Fires at (file:line) | Cue today | Ship as | Length | Loop | Mood | Priority |
|---|---|---|---|---|---|---|---|
| melee strike (beetle, skeleton, golem, bulwark, lancer, sentinel, mite, charger) | `src/game.ts:2328` (`slashHit`), `2391` (`impact`) | `swing()`, `hit()` | keep synth | 0.2 s | no | crunch | must-have |
| ranged shot (wisp, caster, hexer, gargoyle) | `src/game.ts:2334` (`firebolt`), `2354` (`hex`), `2364` (`beam`), `2423` (`mine`) | `javelin()`, `bolt()` | keep synth | 0.3 s | no | zap | must-have |
| chanter / summon (chanter, shade, moth) | `src/game.ts:2373` (`novaBolts`), `2432` (`summon`) | `roar()` | keep synth | 0.5 s | no | low drone | polish |
| aerial / burrow (swooper, burrower, splitter, harrier) | `src/game.ts:2415` (`wallSlam`) and `2391` (`impact`) | `crit()`, `hit()` | keep synth | 0.25 s | no | thump | polish |
| foe windup (all families) | none | none — gap | keep synth | 0.3 s | no | rising tick | polish |
| foe block / deflect / interrupt | `src/game.ts:2440`, `2444`, `2448` | `shieldBlock()`, `deflect()` | keep synth | 0.2 s | no | clang | must-have |
| poise break | `src/game.ts:2459-2460` | `shatter()`, `duck()` | keep synth | 0.4 s | no | glass crack | must-have |
| foe death | `src/game.ts:1992` | `die` | render | 0.4 s | no | dissolve | must-have |
| elite / second wave arrival | `src/game.ts:2500`, `src/systems/arena.ts:127` | `roar` | keep synth | 0.5 s | no | horn | polish |
| boss wake | `src/game.ts:1375` | `stinger('boss')` | render | 2 s | no | dread | must-have |
| boss impact slam | `src/game.ts:2401` | `duck()` | keep synth | 0.3 s | no | sub thud | polish |
| boss phase 2 entry (Sovereign) | `src/enemy.ts:1050-1051` sets the cue; plays `roar` (`src/game.ts:2438`) | `roar` (no phase-specific cue) | render | 1.5 s | no | rising threat | must-have |
| boss add wave | `src/systems/bosswave.ts:48` | `roar` | keep synth | 0.5 s | no | call | polish |
| boss death / run won | `src/game.ts:1421`, `1990` | `win` | render | 3 s | no | triumph | must-have |

### Pickups and rewards

| Event | Fires at (file:line) | Cue today | Ship as | Length | Loop | Mood | Priority |
|---|---|---|---|---|---|---|---|
| relic / gear granted | `src/systems/gear-rewards.ts:53-54`, `74-75`, `105`, `129`; `src/systems/modals.ts:231` | `relic`, `stinger('grant')` | keep synth | 0.8 s | no | bright | must-have |
| shard pickup | none | none — gap | keep synth | 0.1 s x 3 pitches | no | coin tick | polish |
| heal (kill-heal, shrine, sanctuary) | `src/game.ts:1970`, `2565`; `src/systems/modals.ts:169` | `heal` | keep synth | 0.5 s | no | warm | must-have |
| puzzle chest opens | `src/game.ts:2489` | `key` | keep synth | 0.4 s | no | click, chime | polish |
| Moonwell boon / curse | `src/systems/modals.ts:224` | `relic` | keep synth | 0.6 s | no | bright, eerie | polish |
| secret found | `src/game.ts:2586-2587`, `src/systems/lore-npc.ts:57-58` | `relic`, `stinger('secret')` | keep synth | 1 s | no | mystery | must-have |
| level-up | none | none — gap | skip | 0.8 s | no | rising | cut (no level system) |

### Ambience (per area kind)

No ambience exists. `RoomKind` (`src/core/types.ts:1`) has 8 kinds: courtyard, crypt, forge, puzzle, sanctuary, elite, boss, well. A bed is a quiet loop under the music, so it does not need its own area table; the six beds below cover all eight kinds.

| Event | Fires at (file:line) | Cue today | Ship as | Length | Loop | Mood | Priority |
|---|---|---|---|---|---|---|---|
| courtyard wind and birds | none (`src/game.ts:1256` `setArea` is the hook) | none — gap | render | 20 s | yes | open air | polish |
| crypt / well drip and reverb | same hook | none — gap | render | 20 s | yes | cold, wet | polish |
| forge furnace hum | same hook | none — gap | render | 20 s | yes | low roar | polish |
| puzzle room (clockwork tick) | same hook | none — gap | keep synth | 10 s | yes | dry | cut |
| sanctuary crackle | same hook | none — gap | render | 20 s | yes | warm fire | polish |
| elite / boss room (low drone) | same hook | none — gap | keep synth | n/a | yes | dread | cut (music covers it) |

### Stingers

| Event | Fires at (file:line) | Cue today | Ship as | Length | Loop | Mood | Priority |
|---|---|---|---|---|---|---|---|
| room clear | `src/game.ts:2537`, `src/systems/arena.ts:142` | `stinger('clear')` | keep synth | 0.5 s | no | relief | must-have |
| door unlock | `src/game.ts:2538`, `2613` | `door` | keep synth | 0.4 s | no | stone | must-have |
| secret | `src/game.ts:2587`, `src/systems/lore-npc.ts:58` | `stinger('secret')` | keep synth | 0.5 s | no | mystery | must-have |
| grant | `src/systems/gear-rewards.ts:54`, `75`; `src/systems/modals.ts:231` | `stinger('grant')` | keep synth | 0.5 s | no | warm | must-have |
| boss | `src/game.ts:1375` | `stinger('boss')` | render | 2 s | no | dread | must-have |
| death | `src/game.ts:1391` | `stinger('death')` | keep synth | 1.5 s | no | falling | must-have |
| win | `src/game.ts:1421` | `win` | render | 3 s | no | triumph | must-have |
| boss phase change | none | none — gap | render | 1.5 s | no | rising | must-have (same row as boss phase 2 above) |

**Must-have count:** about 33 rows (several rows share a cue). That is the list to finish in a week. Everything marked polish is added only after the must-haves are signed off. Cut rows are not built.

## Music needs

The score is generated by `src/sound/score.ts`: 14 entries in `THEMES` (bpm 68-144, root, scale), `themeFor(areaId)` picks one by area, and the `AudioBus` scheduler (`scheduleMusic()`) plays 16-step bars with intensity layers from `src/sound/mix.ts`.

| Need | Covered today? | Where it falls short |
|---|---|---|
| Title screen | **No.** `startDrone()` only runs when a run starts (`src/game.ts:1578`) | The title is silent. Needs the courtyard theme at low intensity, or one short loop. |
| Chapter gameplay loops | Yes. 14 themes cover every area through `setArea` (`src/game.ts:1256`) | Generated, so repetition is audible. Playtest, not assumed. Whether the Salt Road rooms map onto these themes was not checked in this pass. |
| Boss | Partly. `sanctum` theme (144 bpm phrygian) plus intensity 3 whenever a boss is active (`combatLevel`) | One track for every boss. No phase change in the music. Out of scope to fix (see below). |
| Game over | Partly. `stinger('death')` and `die()` | A 4-note falling stinger and nothing after it. Needs silence or a short outro, not new music. |
| Win | `win()` | One cue. Covered. |

## The palette

**One palette: soft analog chiptune.** Triangle and filtered square voices for pitched material, short filtered noise for percussion and impacts, lowpass and a small plate reverb to take the edge off. Warm, a bit lo-fi, never harsh.

Why it fits: the game is HD-2D pixel sprites in a lit 3D scene with a neon grade and bloom. A soft chip palette matches the sprites (chip tones are the sonic version of a 32 px sprite) and the glow (reverb and lowpass tails are the sonic version of bloom). It is also what `AudioBus` already makes, because `tone()` and `noise()` are triangle/square/saw plus filtered noise.

Rejected:

- **Crunchy arcade** (hard square leads, bit-crushed noise, loud): fights the neon grade. It reads as harsh next to bloom and soft shadows, and it tires the ear over a 30-minute run.
- **Realistic or orchestral** (recorded swords, strings): clashes with 32 px sprites and costs the most bytes.

Rules (everything stays inside the palette):

1. Pitched sounds use triangle, sine or filtered square, with a short attack. No sawtooth leads. The existing dark stingers (`boss`, `death`) use sawtooth at `src/audio.ts:151-` and should be softened to a filtered square during AUDIO-RENDER.
2. Impacts are filtered noise plus one low sine thump. No recorded foley.
3. Every sound sits under the bus gains and lowpass in `src/audio.ts`. A rendered file goes through the same `sfxBus` or `musicBus` so volume, mute, duck and the pause filter keep working.
4. Peak level -6 dBFS, so layered cues do not clip.

## Keep synthetic vs render

**The first decision: stay procedural, or start shipping files?** Recommendation: **stay procedural by default, and render a small set.**

- **Keep procedural:** all music (14 themes), all UI cues, stingers except boss and win, and most player action cues. These are short tones. A synth costs 0 bytes, loads instantly and already follows volume, ducking, pause and mute. A file would add a loader, decode time and a test harness for no audible gain.
- **Render:** only what a tone generator does badly. **Impacts** (hit, crit, hurt, foe death, heavy swing), **boss stinger, boss phase change and win**, and **ambience beds** (wind, drip, furnace, fire). Noise-shaped textures sound thin when synthesised in real time.

What this does to the repo:

- New: a small loader that decodes files into `AudioBuffer` and plays them through `sfxBus`. It sits behind the existing `AudioCues` port, so tests keep using `createNullAudio()` and nothing in `game.ts` changes.
- New setting: none. Existing master/music/SFX volumes already cover it.
- New test: one that asserts every shipped file is referenced and every referenced file exists. The null adapter keeps headless tests silent.
- Bundle: **+about 3 MB** of audio, one-time, lazy-loaded after the first user gesture, so first paint is unaffected. `dist/` goes from about 2.4 MB to about 5.4 MB.

### Size budget

| Item | Count | Format | Each | Total |
|---|---|---|---|---|
| Impact and action SFX | 12 | ogg, mono, 44.1 kHz | 15-40 KB | ~0.4 MB |
| Stingers (boss, phase change, win) | 3 | ogg, stereo | 100-250 KB | ~0.6 MB |
| Footsteps (if polish is done) | 4 | ogg, mono | 8 KB | ~0.03 MB |
| Ambience beds | 4 | ogg, stereo, 20 s loop | 400-500 KB | ~1.8 MB |
| Title loop (optional) | 1 | ogg, stereo | 0.5 MB | ~0.5 MB |
| **Total audio to ship** | | | | **~3.3 MB** |
| Current `dist/` | | | | ~2.4 MB |
| **Projected total** | | | | **~5.7 MB** |
| Owner cap | | | | ~30 MB |
| **Headroom** | | | | **~24 MB** |

The estimates are from typical Ogg Vorbis sizes at quality 3-4, not from measured files. AUDIO-RENDER should replace them with measured numbers.

Hard rule for the card that renders: **a total audio folder over 8 MB needs Kyle's sign-off**, well under the 30 MB cap, so there is room to spare and no reason to spend it.

## What this does not do

- No new boss music per boss. One boss theme (`sanctum`) stays.
- No adaptive layering beyond what `src/sound/mix.ts` already does (intensity 0-3, `layerGains`, `duckGain`).
- No voice, no barks, no spoken lines.
- No spatial or 3D positional audio.
- No change to settings, to `AudioCues`' control calls, or to `SPEC.md`.
- No audio is rendered in this card.

## Open questions for Kyle

1. **Procedural by default, render about 20 files (~3 MB)?** Yes, or all-procedural and drop the render set?
2. **Palette: soft analog chiptune.** Confirm, or name a different one from the rejected list.
3. **Title screen music:** play the courtyard theme on the title (small code change in AUDIO-RENDER), or keep it silent?
4. **Ambience beds:** worth 1.8 MB and four rendered files, or cut to synth-only?
5. **Must-have list:** the ~33 rows above. Anything that should move to polish or cut?
