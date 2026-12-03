# Save inventory (what the save contains today)

Card 97 sub-3. Inventory only: no format change, no migration, no code. It is the input to SAVE (#72), which decides what is guaranteed across a patch and what is dropped. It supersedes the key list in [ADR 0002](./adr/0002-separate-save-keys.md) as the detailed map; the ADR is unchanged.

Everything below was read from `src/` on branch `claude/97-sub3-save-inventory`. Where the code does not name the card that introduced a field, the value came from `git log --reverse -S"<key>" -- src`, which finds the first commit that added the key string; the commit subject is quoted and a card number appears only when the commit message carries one. Nothing is guessed.

## How storage works

- All persistence goes through the `KeyValueStore` port (`src/ports/storage.ts`: `getItem`, `setItem`, `removeItem`) and the `localStore` adapter (`src/adapters/storage-local.ts`, which wraps `window.localStorage` and swallows errors). `createMemoryStore` in `src/ports/storage.ts` is the test double.
- No key string is written as a literal at a call site. Each key is a constant next to its parser (list in section 1).
- There are two naming styles, both live: hyphen (`pixel-knight-neon-*-v1`) and underscore (`pixel_knight_neon_*_v1|v2`).
- Every `createGame` read goes through a parser that is meant never to throw, but the parsers differ a lot in how strict they are (section 5).

## 1. Key table (11 keys)

"Default" is what the reader returns when the key is absent or unparseable.

| # | Key string | Holds | Shape | Default when absent/invalid | Writer | Reader(s) | Introduced by |
|---|---|---|---|---|---|---|---|
| 1 | `pixel-knight-neon-codex-v1` (`SAVE_KEY`, `src/storyflow.ts:1`) | Codex: lore, kill counts, visited areas, achievements, difficulty, NG+ cycle, intro flag, text speed, best time, wins | JSON `CodexSave` (`v:1`) | `emptySave()` | `game.ts:saveCodex` (`serialize`); called from autosave, `writeRun`, `finishRun`, lore/area/achievement hooks, `story` setters, ending | `game.ts:createGame` (`parseSave`) at boot | commit `ae153ac` (2026-12-01), "Wire story, lore, journal, difficulty, achievements and the ending into the game"; the message names no card (ADR 0002 lists the key; `pk-hook.test.mjs` pins it) |
| 2 | `pixel-knight-neon-run-v1` (`RUN_KEY`, `src/runsave.ts:19`) | The in-progress adventure (Continue) | JSON `RunSave` (`v:1`, `RUN_VERSION = 1`) | `parseRun` returns `null`, so no Continue | `game.ts:writeRun` (`serializeRun(snapshotRun())`); removed by `game.ts:clearRun` | `game.ts:hasSavedRun`, `game.ts:continueRun` (`parseRun`) | card #36 (named in `src/runsave.ts` header); commit `b976d1f` (2026-12-02) |
| 3 | `pixel-knight-neon-extra-v1` (`EXTRA_KEY`, `src/extrasave.ts:7`) | Shop wallet and purchases, side quests, cleared set-piece arenas, permanent items | JSON `ExtraSave` (`v:1`) | `emptyExtra()` | `game.ts:saveExtra` (`serializeExtra`); called from purchases, side-quest accept/turn-in, arena clear, `finishRun`, `beginRun`, autosave, `writeRun` | `game.ts:createGame` (`parseExtra`) at boot | commit `c09b040` (2026-12-01), "Wire the merchant, side quests and set-piece arenas into the game"; the message names no card (`pk-hook3.test.mjs` pins it) |
| 4 | `pixel-knight-neon-settings-v1` (`SETTINGS_KEY`, `src/game.ts:176`) | Menu settings: volumes, palette, text size, glyphs, key binds (string arrays per action) | JSON `Settings` (`v:1`, `src/settings.ts`) | `defaultSettings()` | `game.ts:saveSettings` (`serializeSettings`), via `SettingsMenu.onChange` | `game.ts:createGame` (`parseSettings`) at boot | commit `3a70955` (2026-12-01), "Wire settings, minimap, fast travel and QOL into the game"; the message names no card (`pk-hook4`, `pk-mod-storage` assert get and set) |
| 5 | `pixel-knight-neon-map-fog-v1` (`FOG_KEY`, `src/game.ts:177`) | Revealed map cells | **Plain string**, not JSON: `"v1." + base64(bitset)` (`FogGrid.serialize`) | empty `FogGrid` for the 20x20-ish map bounds | `game.ts:saveFog` (every 6 s while dirty, from the frame loop) | `game.ts:createGame` (`FogGrid.parse`) | commit `3a70955` (2026-12-01), settings/minimap/fast-travel pass |
| 6 | `pixel-knight-neon-map-markers-v1` (`MARKER_KEY`, `src/game.ts:178`) | Map pins | JSON `{ v:1, n:number, p: MapMarker[] }` (`MarkerSet.serialize`) | empty `MarkerSet` | `game.ts:saveMarkers` | `game.ts:createGame` (`MarkerSet.parse(... ?? '')`) | commit `3a70955` (2026-12-01), settings/minimap/fast-travel pass |
| 7 | `pixel_knight_neon_meta_v1` (`META_KEY`, `src/meta.ts:5`) | Sanctuary meta: banked skill points, skills, stats, shards, secrets, quest progress, gear | JSON `MetaState`, **no `v` field** | `defaultMeta()` | `meta.ts:saveMeta`; callers `buyUpgrade`, `recordRunResult`, `build.ts:buyMetaSkill`, `build.ts:respecMeta`, `game.ts` (quest, secrets, gear, autosave, `writeRun`) | `meta.ts:loadMeta` via `game.ts:createGame`; then `build.ts:ensureSkills` rewrites `skills` and `upgrades` in memory | commit `1c824f5` (2026-12-01), "Add seeded multi-room roguelite loop, relics, stances, meta-progression, and gamepad support"; no card in the message (`dailyBest` drop comment says R2; `skills` is R3 per the card brief) |
| 8 | `pixel_knight_neon_opts_v1` (`OPTS_KEY`, `src/meta.ts:6`) | Accessibility and device options | JSON `AccessibilityOpts` plus two extras (see section 3.7), **no `v`** | `defaultOpts()` | `meta.ts:saveOpts`; callers in `game.ts` (autosave, `toggleOption`, quality, deadzone, volumes) | `meta.ts:loadOpts` via `game.ts:createGame` | commit `1c824f5` (2026-12-01), roguelite/meta-progression pass |
| 9 | `pixel_knight_neon_binds_v2` (`BIND_KEY`, `src/pad.ts:13`) | Keyboard and gamepad binds (core `Binds`, 11 actions) | JSON `{ keys: Record<Action,string>, pads: Record<Action,number> }`, **no `v`** (the `v2` is in the key) | `defaultBinds()` from `src/core/actions.ts` | `pad.ts:saveBinds`, called from `game.ts` rebind and reset handlers | `pad.ts:loadBinds` via `game.ts:createGame` | commit `f77d294` (2026-12-01), "Add light and heavy strings with a poise break"; `v2` in the key is the only version marker |
| 10 | `pixel_knight_neon_setup_v1` (`SETUP_KEY`, `src/runmods.ts:8`) | Chosen oath and challenge modifiers for the next adventure | JSON `RunSetup` `{ oath, modifiers[] }`, no `v` | `{ oath:'unbound', modifiers:[] }` | `runmods.ts:saveSetup`, called from `game.ts` oath/modifier handlers and `beginRun` | `runmods.ts:loadSetup` via `game.ts:createGame` | commit `9dab49c` (2026-12-01), "Add oaths, Moonwell, Riposte, and a pause-ready HUD" |
| 11 | `pixel_knight_neon_coach_v1` (`KEY`, `src/coach.ts:5`) | Current hint step | **Plain string**: one `CoachStep` word, not JSON | `'move'` | `coach.ts:saveCoach` | `coach.ts:loadCoach` via `game.ts:createGame` | commit `9dab49c` (2026-12-01), oaths/Moonwell/Riposte pass |

Versioning summary: keys 1, 2, 3, 4 carry a `v: 1` field and their parsers reject any other `v` (except `parseSettings`, see risks). Key 6 writes `v:1` but its parser ignores it. Key 5 carries a `v1.` string prefix that the parser checks. Keys 7, 8, 9, 10, 11 have no version inside the value; 9 has `v2` in the key name only.

## 2. The in-progress adventure blob (`RunSave`, `src/runsave.ts`)

Writer: `game.ts:snapshotRun` builds it, `game.ts:writeRun` stores it. Triggers: autosave tick, every 15 s while a run is live, `pagehide`, `visibilitychange` to hidden (`saveOnLeave`), and Quit to title via the same path. `writeRun` also saves meta, codex and extra first (in that order, then the run record).
Reader: `game.ts:continueRun` (and `hasSavedRun`, which only checks that `parseRun` is non-null) calls `beginRun(undefined, run)`; the `if (resume)` block at `game.ts` (~2448-2490) applies the fields.
`snapshotRun` returns `null` (nothing written) unless `started && !runOver && player.alive && areaId && room`.
`clearRun` removes the key on a lost run (`finishRun(false)`, `game.ts:2248`), on every fresh (non-resume) `beginRun` (`game.ts:2319`), and in the ending menu's non-NG+ branch (`game.ts:4442`). `finishRun(true)` does not clear it itself; the NG+ branch reaches `beginRun`, which does.

`parseRun` refuses (returns `null` for the whole save) on: not JSON, not an object, `v !== 1`, unknown `area`, `seed` not a 1-64 char string, `maxHp` not a finite number >= 1, `hp` not a finite number. Everything else is repaired field by field.

| Field | Type | Meaning | Written from | Read at (`beginRun` resume) | `parseRun` when missing/invalid | Derivable? |
|---|---|---|---|---|---|---|
| `v` | `1` | Version | literal `1` | not read after parse | whole save rejected | no |
| `seed` | string | Internal adventure seed | `currentSeed` | `beginRun`: `currentSeed = resume.seed` (`game.ts:2346`) | whole save rejected (empty or over 64) | no |
| `oath` | `OathId` | Active oath | `oathId` | resume: restored as the run oath | `'unbound'` | no. **Also stored in key 10 (`RunSetup.oath`)**, which is the next-run choice, not the current-run state |
| `modifiers` | `ModifierId[]` | Active challenge modifiers | `modifiers.slice()` | resume | `[]`; unknown ids dropped, deduped, max 200 | no. Also in key 10 |
| `area` | `AreaId` | Current hall | `areaId` | `enterArea(resume.area, resume.entry)` | whole save rejected if unknown | no |
| `entry` | `Dir \| null` | Direction the knight came in | `entryDir` | `enterArea(..., resume.entry)` | `null` if not n/e/s/w | partly: derivable from the previous hall, which is not saved |
| `x`, `z` | number | Knight position | `player.x/z` | applied only when `room && roomCleared`, clamped to room bounds | `0` | yes in effect: ignored for an uncleared hall (knight starts at the entry) |
| `hp` | number | Current HP | `player.hp` | `player.hp = Math.min(maxHp, resume.hp)` | clamped to `[1, maxHp]`; non-finite rejects the save | no |
| `maxHp` | number | Max HP | `player.maxHp` | `player.maxHp = resume.maxHp` | clamped to 99; < 1 or non-finite rejects the save | partly derivable: base + `meta.healthShards` + Vitality skill + relics + boon/curse + shop; stored because those effects are not replayed |
| `visited` | `AreaId[]` | Halls seen this adventure | `[...visited]` | resume adds all except current area | `[]`; unknown ids dropped, deduped, max 200 | partly: superset of `cleared`; also feeds the map. Overlaps codex `areas` (key 1), which is the cross-run lifetime list |
| `cleared` | `AreaId[]` | Halls cleared | `[...cleared]` | resume | same repair | no |
| `verbs` | `Verb[]` | Unlocked traversal verbs (phase, climb, grapple) | `[...verbs]` | resume | `[]`; only `phase`, `climb`, `grapple` kept | partly derivable from `relics`/`bosses` if the unlock rules are replayed; the code stores it |
| `shortcuts` | `string[]` | Opened shortcut ids | `[...shortcuts]` | resume | `[]`; strings of length 1-64, deduped | no (ids are not checked against `AREAS` links) |
| `checkpoint` | `AreaId \| null` | Last sanctuary checkpoint | `checkpoint` | `resume.checkpoint ?? 'courtyard'` | `null` | no |
| `revives` | number | Revives used | `revives` | resume | `0`; floor, cap 9 | no |
| `score` | number | Score | `savedScore`: `score` if hall cleared, else `min(score, hallEntry.score)` | resume | `0`; floor, cap 1,000,000 | no. Snapshot rule: an unfinished hall resumes at its entry totals because foes are rebuilt in full |
| `shards` | number | Run shards (the in-run currency) | `savedShards`, same entry-total rule | `runShards = resume.shards` | `0`; floor, cap 1,000,000 | **stored twice while a run is live**: mirrored into `extra.wallet.shards` by `game.ts:gainShards` |
| `kills` | number | Kills this adventure | `savedKills`, same rule | `killsCount` | `0` | no. Lifetime per-kind counts live in codex `kills` (key 1) |
| `elapsed` | number (s) | Adventure clock | `runElapsed` | `runElapsed` | `0`; floored at 0, no upper cap | no |
| `maxCombo` | number | Best combo this adventure | `maxCombo` | resume | `0` | no |
| `relics` | `string[]` | Owned relic ids | `ownedRelics.slice()` | `beginRun` (`game.ts:2349-2350`): `RELICS.filter(...resume.relics.includes...)`, then `syncBuild` | `[]`; ids not in `RELICS` dropped | no. Relic placements (R4, `src/content/relicplacements.ts`) are authored static data and are not persisted; only found relics are |
| `boon` | `BoonId \| null` | Moonwell boon | `boon` | resume (also sets display name via `titleCase`) | `null` unless one of three ids | no |
| `curse` | `CurseId \| null` | Moonwell curse | `curse` | resume | `null` unless one of three ids | yes if boon is set (each boon has one fixed curse in `runmods.ts:PACTS`); stored separately |
| `noHitRooms` | number | Rooms cleared without a hit | `noHitRooms` | resume | `0` | no (feeds grade only) |
| `damageTaken` | number | Damage taken | `damageTaken` | resume | `0` | no (grade only) |
| `perfectDodges` | number | Perfect dodges | `perfectDodges` | resume | `0` | no (grade/stats only) |
| `ripostes` | number | Riposte casts | `riposteCasts` | resume | `0` | no (grade/stats only) |
| `shop` | `{dmg, crit, speed, shield}` | Shop effects bought this adventure | `{ dmg: shopDamageMult - 1, crit: shopCritBonus, speed: shopSpeedMult - 1, shield: shopShieldBonus }` | resume converts back: `1 + dmg`, `crit`, `1 + speed`, `shield` | `{}` treated as zeros; each field `finite()` (no clamp, can be negative); `shield` floor, cap 99 | partly derivable from `extra.wallet.bought` and the stock table, but `bought` is reset at run start, so not reliably |
| `bosses` | `string[]` | Bosses defeated | `[...defeatedBosses]` | resume | `[]`; strings 1-64 chars | partly: related to `cleared` for boss halls |

Fields read on resume that are **not** in the blob, so they are re-derived or taken from other keys: current `combo`/`comboTimer`, the hall's foes (rebuilt), `hallEntry`, arena state, push-block positions, `ownedRelics` offers already shown, minimap (comes from key 5). `meta.healthShards` and `meta.staminaShards` are re-applied on top at the start of `beginRun`; `maxHp` is then overwritten by `resume.maxHp`.

## 3. The other stores, field by field

### 3.1 Codex (key 1, `src/storyflow.ts`, `CodexSave`)

| Field | Type | Default | Repair in `parseSave` |
|---|---|---|---|
| `v` | `1` | `1` | whole save replaced by `emptySave()` if `!== 1` |
| `lore` | `string[]` | `[]` | deduped strings, no known-id check |
| `kills` | `Record<string, number>` | `{}` | drops `__proto__`/`prototype`/`constructor`, keeps finite numbers >= 0 (floats allowed) |
| `areas` | `string[]` | `[]` | deduped strings, no known-id check |
| `achievements` | `string[]` | `[]` | deduped strings, no known-id check |
| `difficulty` | `'story'\|'normal'\|'hard'` | `'normal'` | enum check |
| `cycle` | number | `0` | non-negative integer, else `0` (NG+ count) |
| `seenIntro` | boolean | `false` | boolean check |
| `textSpeed` | `'slow'\|'normal'\|'fast'\|'instant'` | `'normal'` | enum check |
| `bestTime` | `number \| null` | `null` | finite and > 0, else `null` |
| `finished` | number | `0` | non-negative integer |

Writers: `storyflow.ts` helpers `addKill`, `addLore`, `addArea`, `addAchievements` produce new objects; `game.ts` assigns `save = ...` and calls `saveCodex`. `difficulty`/`textSpeed` are set by the story setters (`game.ts` ~4325-4331); `bestTime`/`finished`/`cycle` at the ending (~4426-4438); `seenIntro` at ~2441. Readers: `game.ts` for stats (770-795), difficulty/NG+ (696, 2341), `hud.story`, achievements list, shop price cycle (1665, 1694).

### 3.2 Extra (key 3, `src/extrasave.ts`, `ExtraSave`)

| Field | Type | Default | Repair in `parseExtra` |
|---|---|---|---|
| `v` | `1` | `1` | anything else gives `emptyExtra()` |
| `wallet.shards` | number | `0` | non-negative integer, else `0` |
| `wallet.bought` | `Record<string, number>` | `{}` | keys must be in `STOCK` ids, not `__proto__`-style; values non-negative integers |
| `side.accepted` | `string[]` | `[]` | `parseSide`: known `SIDE_QUESTS` ids only, deduped |
| `side.done` | `string[]` | `[]` | same |
| `side.progress` | `Record<string, number>` | `{}` | known quest ids, finite, floored, clamped to `[0, quest.count]` |
| `arenas` | `string[]` | `[]` | deduped, only ids in `SET_PIECES` |
| `items` | `string[]` | `[]` | deduped strings, **no known-id check** (a `known` set is not passed); `KNOWN_ITEMS` exists but is not used by the parser |

`side` is stored as an object, but `parseExtra` hands it to `parseSide`, which expects a string, via `JSON.stringify(record.side ?? null)`; a round trip is correct, it is just indirect. Writers: `game.ts:saveExtra` after every mutation; `extra = {...}` assignments at 1588, 1618, 1707, 1754-1766, 1862. Readers: `game.ts` (1030, 1037, 1324-1332, 1694, 1748-1812, 3670, 4486, 4672-4675).

### 3.3 Settings (key 4, `src/settings.ts`, `Settings`)

`v:1`, `master` (0.85), `music` (0.8), `sfx` (0.8) (all clamped to 0-1, NaN gets the default), `shake` (true), `palette` (`default|deuteranopia|protanopia|tritanopia`), `textSize` (`small|normal|large|xl`), `damageNumbers` (true), `questTracker` (true), `glyphs` (`auto|keyboard|xbox|playstation`), `holdToSkip` (true), `reducedMotion` (false), `binds: Record<Action, string[]>` for 29 actions (`ACTIONS` in `settings.ts`). `parseSettings` takes a string or object, never throws, repairs each field to its default, keeps only non-empty string codes for each action, drops `Escape` from every action and force-sets `pause` to `['Escape']`. It does **not** check `v`. Writers: `SettingsMenu.onChange` -> `saveSettings`. Readers: `createGame` boot, then `applySettingsLive` and individual consumers (`settings.glyphs`, `settings.holdToSkip`, `settings.reducedMotion`, `settings.questTracker`, `settings.damageNumbers`, `settings.shake`).

### 3.4 Map fog (key 5, `src/mapfog.ts`, `FogGrid`)

String `v1.<base64>`; length depends on grid size (`cols * rows` bits). `FogGrid.parse` returns an **empty grid** when the prefix is wrong, base64 is bad, or the decoded byte length is shorter than the current grid needs (so changing the map bounds, `MAP_MIN_X..MAP_MAX_Z`, silently discards all fog; a longer string is truncated). Writer `game.ts:saveFog` (throttled to 6 s, plus not tied to `writeRun`). Reader `createGame`. The grid is not reset between adventures (fog is lifetime, not per run).

### 3.5 Map markers (key 6, `src/mapfog.ts`, `MarkerSet`)

`{ v:1, n: nextId, p: [{ id:'m<N>', kind: MarkerKind, x, z, label }] }`. `parse` keeps pins with a string `id`, known `kind` (a key of `MARKER_ICONS`), finite `x`/`z`; `label` defaults to `''`; `nextId` is recomputed to exceed every stored numeric id. `v` is ignored on read. Custom pins are capped at 12 (`CUSTOM_CAP`); the evicted-id set is **not** persisted. Writer `game.ts:saveMarkers` (1099, 1242, 1254). Reader `createGame`.

### 3.6 Meta (key 7, `src/meta.ts`, `MetaState`)

| Field | Type | Default | `loadMeta` handling |
|---|---|---|---|
| `shards` | number | `0` | spread from parsed JSON, **no type check**. This is the **banked skill points** (R3 "two currencies": `meta.shards`, shown as "skill points" in `hud.ts:570`; the in-run currency is `runShards`/`extra.wallet.shards`). Spent by `buyMetaSkill`/`buyUpgrade`, topped up by `recordRunResult` |
| `bestScore`, `runs`, `wins`, `bestCombo` | number | `0` | spread, no type check |
| `upgrades` | `Record<MetaUpgradeKey, number>` (7 keys) | all `0` | merged over defaults, values not type-checked |
| `skills?` | `string[] \| undefined` | `undefined` | kept only if an array of strings; `ensureSkills` then migrates from `upgrades` via `migrateLegacy` if absent, or prunes unknown ids and ids whose `requires` is missing, and reorders to `SKILL_TREE` order |
| `healthShards`, `staminaShards` | number (cap 3 on write) | `0` | `?? 0` only; no type check, no cap on read |
| `foundSecrets` | `string[]` | `[]` | `?? []` only; no `Array.isArray` check |
| `questBest` | number | `0` | `typeof === 'number'` |
| `questHeard` | `string[]` | `[]` | `Array.isArray` only (elements unchecked) |
| `gear` | `{ dashStrike, charmSlot }` booleans | both `false` | `readGear` (`=== true` per flag) |

Any other key in the stored JSON is carried through by `...parsed` and written back (unknown fields survive a load/save). The one deliberate drop is `dailyBest` (comment cites R2). `ensureSkills` runs at boot, so `meta.upgrades` is always rewritten from `meta.skills` (see risks: stored twice). Writers: see key 7 row. Readers: `game.ts` (`healthShards`/`staminaShards` at ~2436-2438, `foundSecrets` 773/1954/3479, `gear` 776/939/1532/1960/4461/4515, `questBest`/`questHeard` 1341-1421, `bestScore` 2278), `hud.ts` (570-598, 995), `relics.ts:55-56` (skills, gear), `build.ts`.

### 3.7 Options (key 8, `src/meta.ts`, `AccessibilityOpts`)

`softShake` false, `assistMode` false, `highContrastTelegraphs` false, `muted` false, `quality: QualityTier` `'high'`, `volume` 0.85, `reducedMotion` false, `hudLarge` false, `touchAlways` false, `deadzone` 0.18, `rumble` true. `loadOpts` is `{ ...defaultOpts(), ...parsed }`: **no field validation at all**, and unknown fields pass through. `game.ts` widens this at runtime to `GameOpts` with `musicVolume` and `sfxVolume` (defaults 0.8, clamped on load at `game.ts:299-300`); `saveOpts(opts, ...)` writes the whole object, so those two fields are persisted in key 8 although they are not in `AccessibilityOpts`. Writers: `saveOpts` at `game.ts` 959, 3817, 4318, 4338, 4366, 4373, 4380. Readers: `createGame` boot, and the consumers listed in the `opts.*` grep (`game.ts:380-422`, 2777-3103, 3589-3866, `hud.ts`).

### 3.8 Binds (key 9, `src/pad.ts` + `src/core/actions.ts`)

`Binds = { keys: Record<Action,string>, pads: Record<Action,number> }` over 11 core actions (`attack, heavy, dodge, spin, javelin, swap, riposte, grapple, map, pause, confirm`). `loadBinds` merges stored `keys` and `pads` over `defaultBinds()` per key; unknown actions pass through, values are not type-checked.

### 3.9 Run setup (key 10, `src/runmods.ts`, `RunSetup`)

`{ oath: OathId, modifiers: ModifierId[] }`. `loadSetup` validates `oath` against `OATHS` (else `'unbound'`) and filters `modifiers` by `MODIFIERS`. A stored non-array `modifiers` makes `.filter` throw, caught by the outer `catch`, which returns the full default (oath is lost too).

### 3.10 Coach (key 11, `src/coach.ts`)

One of `move | dodge | strike | riposte | gate | done` as a bare string. Anything else gives `'move'`.

## 4. Schema sketch for #72

Current shape only. `?` marks fields with no default repair in the parser.

```ts
// Versioned inside the value: 1,2,3,4 (field `v`), 5 (string prefix "v1."). 6 writes v but ignores it.
// Not versioned inside the value: 7,8,9,10,11. Only 9 has a version (v2) and only in the key name.

type Key1_Codex   = { v:1; lore:string[]; kills:Record<string,number>; areas:string[]; achievements:string[];
                      difficulty:'story'|'normal'|'hard'; cycle:number; seenIntro:boolean;
                      textSpeed:'slow'|'normal'|'fast'|'instant'; bestTime:number|null; finished:number };

type Key2_Run     = RunSave; // src/runsave.ts, 30 fields, section 2. RUN_VERSION = 1. Reject-whole on mismatch.

type Key3_Extra   = { v:1; wallet:{ shards:number; bought:Record<string,number> };
                      side:{ accepted:string[]; done:string[]; progress:Record<string,number> };
                      arenas:string[]; items:string[] };

type Key4_Settings= Settings; // v:1; master,music,sfx:number; shake,damageNumbers,questTracker,holdToSkip,reducedMotion:boolean;
                              // palette; textSize; glyphs; binds:Record<Action(29), string[]>

type Key5_Fog     = string;   // "v1." + base64(bitset of cols*rows), grid-size dependent
type Key6_Markers = { v:1; n:number; p:{ id:string; kind:MarkerKind; x:number; z:number; label:string }[] };

type Key7_Meta    = { shards:number; bestScore:number; runs:number; wins:number; bestCombo:number;
                      upgrades:Record<'vitality'|'keenEdge'|'swiftBoots'|'arcaneQuiver'|'aegisWard'|'focusDrill'|'oathBrand', number>;
                      skills?:string[]; healthShards:number; staminaShards:number; foundSecrets:string[];
                      questBest:number; questHeard:string[]; gear:{ dashStrike:boolean; charmSlot:boolean } };

type Key8_Opts    = { softShake:boolean; assistMode:boolean; highContrastTelegraphs:boolean; muted:boolean;
                      quality:QualityTier; volume:number; reducedMotion:boolean; hudLarge:boolean;
                      touchAlways:boolean; deadzone:number; rumble:boolean;
                      musicVolume?:number; sfxVolume?:number /* written by game.ts, absent from the type */ };

type Key9_Binds   = { keys:Record<CoreAction(11), string>; pads:Record<CoreAction(11), number> };
type Key10_Setup  = { oath:'unbound'|'glass'|'swarm'|'greed'; modifiers:('thickShell'|'keenHunt'|'bloodPrice')[] };
type Key11_Coach  = 'move'|'dodge'|'strike'|'riposte'|'gate'|'done'; // bare string, not JSON
```

Group by lifetime, which is what the guarantee question turns on:

| Lifetime | Keys |
|---|---|
| Per adventure (dropped when the run ends, and rejected whole on a version bump) | 2 |
| Cross-run progress | 1, 3, 7, 5 (fog), 6 (pins) |
| Preferences | 4, 8, 9, 10 (next-run choice), 11 |

## 5. Orphan and risk list

Each entry names the site. "Written, never read" means no reader found by grep over `src/`; nothing here was changed.

**Written but never read (or read only to be overwritten)**

1. `RunSave.x` / `RunSave.z` for any hall that is not cleared: written every time, applied only when `room && roomCleared` (`game.ts` ~2482). Not orphaned, but dead for the common mid-fight save.
2. Key 9 `Binds` vs key 4 `Settings.binds`: `createGame` loads key 9 (`game.ts:414-415`) then immediately calls `input.setBinds({ ...settings.binds })` (`game.ts:416`), so the stored key 9 binds are overridden at boot by key 4 and only come back after the next rebind in the pad menu (`game.ts:4344-4348`). Two independent bind stores with different action sets (11 vs 29). Whether key 9 is effectively orphaned at boot is an open question for the owners.
3. `MarkerSet.evicted` is not serialized; `v` in key 6 is written and never checked.
4. `ExtraSave.items` accepts any string, while `KNOWN_ITEMS` (`extrasave.ts:110`) is not used by `parseExtra`. Grep over `src/` and `tests/` finds it only in its definition and in `tests/pk-hook3.test.mjs:35`.

**Read with no (or a weak) default / no validation**

5. `loadMeta` (`meta.ts:107-130`): `shards`, `bestScore`, `runs`, `wins`, `bestCombo`, `healthShards`, `staminaShards`, `foundSecrets` are taken from the parsed object with `??` or not at all. A stored string where a number is expected is passed straight into arithmetic (`meta.shards -= cost`), and a non-array `foundSecrets` would throw at `.includes` in `game.ts:1954`. `JSON.parse` of a non-object (e.g. `null`) throws inside the `try`, so that case is safe.
6. `loadOpts` (`meta.ts:173-182`): no validation of any field.
7. `loadBinds` (`pad.ts:15-28`): no validation of any value.
8. `loadSetup` (`runmods.ts:177-188`): non-array `modifiers` resets the whole record to default.
9. `parseSettings` does not check `v` (`settings.ts:131`), unlike keys 1, 2, 3.
10. `MetaState.skills` is optional in the type; every reader writes `meta.skills ?? []` (`game.ts:775, 2100, 2187`, `hud.ts:575`, `build.ts:265`) even though `ensureSkills` always sets it at boot.
11. Default disagreement: `AccessibilityOpts.volume` default 0.85 (`meta.ts:defaultOpts`) and `Settings.master` default 0.85 (`settings.ts`) agree, but `musicVolume`/`sfxVolume` default **0.8** at the call site (`game.ts:299-300`) while `audio.ts` field initialisers are 0.72 and 0.9 (`audio.ts:74-75`). The call site wins because it calls `setMusicVolume`/`setSfxVolume` at boot (`game.ts:420-421`).
12. Default disagreement: `RunSave.checkpoint` is `null` in `parseRun`, but the reader substitutes `'courtyard'` (`game.ts:2454`).

**Stored twice (candidates for dropping)**

13. Volume: `Settings.master` (key 4) and `AccessibilityOpts.volume` (key 8). Both are applied to audio; `applySettingsLive` uses `settings.master` (`game.ts:591`), the volume handler at `game.ts:4365-4367` uses `opts.volume`. Last write wins.
14. Reduced motion: `Settings.reducedMotion` (key 4) and `AccessibilityOpts.reducedMotion` (key 8). `applySettingsLive` copies settings to opts (`game.ts:608`), while `toggleOption('reducedMotion')` flips opts only (`game.ts:4316`). Screen shake: `Settings.shake` vs `AccessibilityOpts.softShake` are combined at `game.ts:3589-3591`.
15. Key binds: key 4 `binds` vs key 9 (item 2 above).
16. `MetaState.upgrades` is derived from `MetaState.skills` (`build.ts:legacyUpgradesOf`) and rewritten at boot and after every buy/respec (`build.ts:255, 269, 279`). `upgrades` is the legacy form that `migrateLegacy` converts from if `skills` is absent.
17. Run shards: `RunSave.shards` and `ExtraSave.wallet.shards` (mirrored by `game.ts:gainShards`, reset to 0 in `finishRun`, `game.ts:2261`). On a fresh run `beginRun` replaces the wallet (`game.ts:2392`) but on resume it leaves the saved wallet in place.
18. `RunSave.oath` / `modifiers` and key 10 `RunSetup`: the run copy is the current adventure, the setup copy is the next choice. On Continue, `beginRun` copies the run's oath and modifiers into key 10 (`saveSetup`, `game.ts:2316`), so the setup key is overwritten from the run; the title-screen handlers also write it (`game.ts:4275, 4281`).
19. Visited areas: `RunSave.visited` (this adventure), codex `areas` (lifetime), and the fog grid (key 5) all describe exploration. Per-kind kills: codex `kills` (lifetime) vs `RunSave.kills` (this adventure total).
20. Gear unlocks are stored once, in `meta.gear` (`game.ts:1533`). The merge of `extra.items` with gear ids at `game.ts:4486` is only the read-only e2e `state()` view, not a second persisted copy.

**Derivable rather than stored**

21. `RunSave.curse` (from `boon` via `runmods.ts:PACTS`), `RunSave.maxHp` (partly), `RunSave.x/z` for uncleared halls, `RunSave.entry`, `MetaState.upgrades`, `CodexSave.cycle` vs `finished` (not proven).

**Other**

22. `FogGrid.parse` discards the saved fog if the map bounds change (needs `bytes.length >= ceil(cols*rows/8)`); a larger map grows the requirement and the old string is silently dropped.
23. The `v` of `RunSave` is typed as the literal `1` and `parseRun` rejects every other value, so any change to `RunSave` that bumps `RUN_VERSION` makes Continue vanish. #72 decides whether that is acceptable.
24. `writeRun` writes meta, codex, extra, then the run record in a single `try`; there is no transaction, so an interrupted write can leave the run record older than the other three.
25. Card attribution is missing from the source for 10 of 11 keys: only key 2 states a card (#36, in the `src/runsave.ts` header) and only key 7 carries an era comment (R2). The `Introduced by` column is therefore filled from git history (`git log -S<key>`), and those commit messages carry no card number — so the mapping key→card is only firm for #36. R3 (banked skill points, the `skills` field) and R4 (placements) are described in the card text; the code does not name them next to the fields, except `src/content/relicplacements.ts` which names R4 (#31) and holds static data only, nothing persisted.

No key was found beyond the 11 given.

## 6. Coverage proof

Run from the repo root:

```sh
# every localStorage access outside the port/adapter definitions (24 call sites)
grep -rnE "\.(getItem|setItem|removeItem)\(" src --include=*.ts | grep -v adapters/storage-local | wc -l
# per file: game.ts 14, meta.ts 4, coach.ts 2, pad.ts 2, runmods.ts 2
grep -rnE "\.(getItem|setItem|removeItem)\(" src --include=*.ts | cut -d: -f1 | sort | uniq -c
# every key string (11 hits, one per key)
grep -rnE "['\"]pixel[-_]knight" src --include=*.ts
# any literal use of the key strings at a call site (expect none)
grep -rnE "(get|set|remove)Item\(['\"]" src --include=*.ts
```

Counts found: 11 key constants; 24 `getItem`/`setItem`/`removeItem` call sites outside the adapter, plus 3 inside `src/adapters/storage-local.ts` (27 in total); 36 lines mention the three method names at all, including the interface and memory store in `src/ports/storage.ts`. The dispatch note said 31 call sites; I could not reproduce 31 with any of these patterns, so the count here is mine. The 11 keys match the dispatch list exactly, and none was added.

Tests that exercise stores: `tests/pk-mod-storage.test.mjs` (keys 7-11 and the memory store, plus keys 4-6 via the game harness), `tests/pk-hook.test.mjs` (key 1), `tests/pk-hook3.test.mjs` (key 3), `tests/pk-hook4.test.mjs` (keys 4-6), `tests/pk-s36-save.test.mjs` (key 2). Only the first three were read in full detail for this card; the other two were located by grep and not opened.
