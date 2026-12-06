# Map series: the Salt Road

Status: **proposal in a PR** for the owners (Kyle, usr-frank) to play and accept, change or turn down.
It makes the Salt Road the default map for new adventures and keeps the Sunlit Keep selectable
(Settings → Display → Map). Nothing in [SPEC.md](../../SPEC.md) is decided by it; the Open questions
there list what is placeholder.

## Why

Every Keep room is one of three rectangles (22.8 × 19.6, 30 × 25.2 or 37 × 30.4 m), with a door gap
in the middle of each wall, a torch in each corner, the landmark in a top corner and props scattered
at random from a seed. The rooms differ by palette, a few kind-specific features (two pools, two lava
trenches, four pillars) and their foes. [LEVEL-PLAN.md](LEVEL-PLAN.md) measured what that costs: elements
"chosen to clear the spawn point and the exit, not because the room needs them", so the player walks
around them, and a 37 × 30.4 m nave "cannot be made unwalkable-around by a 2.4 m plate". The shape of
the room never asks anything of the player.

The Salt Road starts a series of hand-laid maps instead. Each room is a real place with a job (a
barbican, a guardroom, a refectory, a hoist), drawn on a tile grid. Its shape comes from that job,
and checks that run in `npm test` enforce the rules below.

## What the research says, and the rule it becomes here

| Source | Finding | Rule in this engine | Enforced by |
|---|---|---|---|
| Enter the Gungeon (Dodge Roll; analysis by Boris the Brave), Chasm | Rooms that are hand-designed and playtested are more fun and fairer than generated ones; variety comes from how authored rooms are assembled. | Every room is hand-laid (`SALT_ROAD_LAYOUTS`). Nothing is placed at random except dressing on tiles marked `,`. | `validateLayout`, `pk-map-series` |
| Boss Keys (Mark Brown), Boris the Brave on lock-and-key | A dungeon is shaped by its locks and keys. Draw the mission graph before the rooms. One item opens many locks, and the dungeon's own item is used inside it. | One verb per chapter (Phase Step, Rook Climb, the Hook). Each is granted in its chapter and used by a gate there. The graph is authored first and audited. | `auditReachability`, `auditQuests`, `test_structure_follows_the_research` |
| Hades (Ed Gorinstein, Blocktober 2020) | Smaller chambers early in a biome, larger ones later, matching the escalation. Each biome has its own rules: Tartarus is walled-in and forgiving; in Asphodel every foe has its own way across magma. | Mean fight-room area rises by chapter: 252 → 277 → 313 tiles. Each chapter has its own materials and hazards: the Gatehouse is walled stone, the Abbey water and arcades, the Works lava and bridges. Our foes cannot cross lava, so lava never cuts the floor in two. | `test_structure_follows_the_research`, rule 4 below |
| Hades | Traps support an encounter and are never its focus. | A hazard is never the only way through. Door lanes never cross lava. | rules 2 and 4 |
| The Door Problem of Combat Design (Andrew Yoder) | Players fight from the doorway unless the room pulls them in: a foothold of cover near the entrance, walls that partition the arena so no spot sees everything, keeping foes from rushing the door. | No foe or spare slot within 5 m of any arrival point. Low cover near entrances (the bailey's hay cart, the sally port's parapet). Partitioned sightlines (the armoury's rack aisles, the court's galleries). | rule 6 |
| Dark Souls (Boss Keys, *The World Design of Dark Souls*); Gungeon's loops | A world that branches and loops back on itself through shortcuts reads as one real place. | The Killing Court opens the barred door to the Sally Port from its side, a loop back to the Well Yard shrine. | `test_structure_follows_the_research` |
| This repo's pacing curve (`src/pacing.ts`, Left 4 Dead style) | Peaks need calm next to them, and intensity rises in a sawtooth. | A rest room in every chapter, and one right before the boss. Every room at 0.7 intensity or more has a neighbour at 0.4 or less. Quest-line intensity rises and ends on the climax. | `test_structure_follows_the_research` |
| The Level Design Book, *Metrics*; standard corridor metrics | Settle player-scale metrics first, then build every space from them. | 1.4 m tiles. A door is 2 tiles (2.8 m, the existing gate gap). No passage under 2 tiles. Walls are 2.75 m, screens 1.6 m and low walls 0.85 m. Spawn points have clear neighbours (below). | rules 2, 3, 6 |
| Deus Ex: Mankind Divided (Hantz, Morier), *An Architectural Approach to Level Design* (Totten), "form follows function" | A level should be grounded in real places, with nothing that exists for no reason. | Each room is a building type: the barbican's two bays, the cloister's four walks, the refectory's tables, the chapter house's eight walls, the mine's timber posts. The layout follows the use. Every room has a landmark for wayfinding. | rule 5, review |

## The layout format

`src/core/roomlayout.ts` holds the legend, the parser and the validator. A room is a grid of
characters with north at the top. The outer ring is the room's shell: wall, void (`_`, outside the
building) or a two-tile door letter on its own edge. Inside are floor (`.`, or `,` where loose dressing
may go), walls at three heights (`#` 2.75 m, `=` 1.6 m screen, `:` 0.85 m low wall), pillars, crates,
shallow and deep water, lava, and markers: start `@`, grant `G`, shrine `H`, secret `?`, landmark `L`,
torches `t`, light shafts `r`, rest-room fire and altar, the moonwell, the crate-and-plate puzzle,
spare foe slots `*`, and one letter per foe kind.

The parser produces the same collision boxes, lava zones, exits and spawn points the box rooms have.
`src/rooms/authored.ts` draws them; `buildRoom` in `src/rooms.ts` spawns the foes and places the
landmark, as it does for the box rooms. A Keep room has no layout and is built exactly as before.

## The rules every room is checked against

1. **Shell.** The outer ring is wall, void or door. Void never touches floor.
2. **Doors.** The doors match the area's links exactly. Each has a clear lane two tiles wide and three
   deep, and the lane never crosses lava.
3. **Width.** Every walkable tile is part of some 2 × 2 walkable square, so there are no one-tile squeezes.
4. **One floor.** Every walkable tile can be reached from the first door without crossing lava.
5. **Spots.** The room has every spot its area needs (grant, shrine, secret, fire and altar, moonwell, puzzle)
   and none it cannot use. It has a landmark with a clear 3 × 3 footprint. A crate sits west of its plate,
   because the push system only slides crates east.
6. **Who is in the room.** Rest rooms hold nobody. A fight holds at least two foes and four spare slots
   (for oath extras and swarm adds, which in a box room spawn at fixed coordinates that could be wall
   here). The boss room holds the one boss, and a Seneschal appears exactly when the squad says so. No foe
   or slot is within 5 m of an arrival point. Every foe and slot has all eight neighbouring tiles clear
   and off the lava: bodies run 0.46–1.05 m and collide as boxes, so a big body beside any solid,
   diagonals included, would start inside it. Every foe and slot is three tiles from the landmark on
   some axis, because the landmark's box reaches 2.0 m.
7. **Light.** 2–8 torches.

## How foes move, and what the test checks

Foes do not pathfind. With a clear line to the knight (`lineClear` in `game.ts`) they steer straight
at them and slide along walls one axis at a time (`moveCircle`). Without one, they wander to random
points inside their room. So cover cannot trap a chasing foe against it: once the line is blocked, it
stops chasing.

What remains is a graze. A foe can see the knight past the end of a table while its body clips the
corner, and then it stops until the knight moves. The pillars and pools of the Keep's rooms behave
the same way. `test_foes_that_chase_on_sight_never_pin_on_the_way_to_a_door` replays the game's own
chase from every foe and slot:

- toward every door entry and the start spot: **0 pins** in 194 sighted chases, asserted at zero;
- toward every walkable tile: **1.9 %** of about 15,100 sighted chases graze-pin. The test holds this
  under 2 % and the limit only goes down.

The build test enters every room in the real game and checks that every foe it spawned stands clear of
every solid. That test found one real bug while this was written: a skeleton inside the Killing
Court's landmark. Rule 6's landmark distance comes from it.

## The series

Chapter I is the Varn Gatehouse, rows 3–5 of the map. Chapter II is the Saltmarsh Abbey, rows 0–2 on
the west. Chapter III is the Cinder Works, rows 0–3 on the east. The Salt Road shares the Keep's 6 × 6
map grid, so the minimap and fog of war need no changes.

| Ch | Area | Title | Kind | Grid (metres) | Foes / slots | Intensity |
|---|---|---|---|---|---|---|
| 1 | `gate-passage` | Varn Barbican | courtyard (start) | 14×16 (19.6 × 22.4 m) | 3 / 4 | 0.12 |
| 1 | `outer-bailey` | Outer Bailey | courtyard (hub) | 20×16 (28.0 × 22.4 m) | 3 / 4 | 0.22 |
| 1 | `well-yard` | Well Yard | sanctuary (rest, shrine) | 14×12 (19.6 × 16.8 m) | 0 / 0 | 0.05 |
| 1 | `sally-port` | Sally Port | puzzle (secret) | 16×12 (22.4 × 16.8 m) | 2 / 4 | 0.2 |
| 1 | `guardroom` | Guardroom | crypt | 14×12 (19.6 × 16.8 m) | 3 / 4 | 0.3 |
| 1 | `armoury` | Armoury | elite · grants Phase Step | 18×16 (25.2 × 22.4 m) | 4 / 5 | 0.5 |
| 1 | `portcullis-court` | Killing Court | elite (chapter exam) | 20×16 (28.0 × 22.4 m) | 5 / 4 | 0.62 |
| 2 | `causeway` | Tidal Causeway | crypt | 12×20 (16.8 × 28.0 m) | 3 / 4 | 0.3 |
| 2 | `cloister-garth` | Cloister Garth | courtyard (hub) | 22×18 (30.8 × 25.2 m) | 4 / 4 | 0.36 |
| 2 | `refectory` | Refectory | crypt | 18×14 (25.2 × 19.6 m) | 3 / 4 | 0.38 |
| 2 | `lavatorium` | Lavatorium | well (rest) | 14×12 (19.6 × 16.8 m) | 0 / 0 | 0.05 |
| 2 | `chapter-house` | Chapter House | elite · grants Rook Climb | 16×15 (22.4 × 21.0 m) | 4 / 4 | 0.55 |
| 2 | `bell-tower` | Bell Tower | elite · Chain Seneschal | 16×16 (22.4 × 22.4 m) | 3 / 4 | 0.76 |
| 3 | `adit` | Adit | crypt | 20×12 (28.0 × 16.8 m) | 3 / 4 | 0.45 |
| 3 | `ore-hall` | Ore Hall | forge | 22×16 (30.8 × 22.4 m) | 4 / 4 | 0.55 |
| 3 | `hoist` | Hoist | elite · grants the Hook | 16×14 (22.4 × 19.6 m) | 3 / 4 | 0.6 |
| 3 | `slag-bridges` | Slag Bridges | forge | 22×16 (30.8 × 22.4 m) | 5 / 4 | 0.68 |
| 3 | `bellows-room` | Bellows Room | sanctuary (rest, shrine) | 14×12 (19.6 × 16.8 m) | 0 / 0 | 0.05 |
| 3 | `throne-furnace` | Throne Furnace | boss (Sovereign) | 22×18 (30.8 × 25.2 m) | 3 / 4 | 1 |

The quest line is `SALT_ROAD_QUESTS`: the Armoury key, through the portcullis, the Chapter House,
silence the Bell Tower, the Hoist, the Throne Furnace.

## What this does not do (follow-ups for a card)

- **Placeholder content.** Room names, foe picks, sizes and the quest text are first drafts. The final
  boss is the existing Sovereign in a new arena. The Salt Road has no NPCs, side quests, lore pages,
  relic placements, set-piece waves or story beats yet, and no LEVEL-PLAN room mechanics.
- **The Keep's tables are untouched.** `INTENSITY`, `REST_AREAS`, `AREA_CARDS`, `AREA_DRESS` and the
  fast-travel nodes are still the Keep's own, because approved tests pin them. The Salt Road reads its
  values through `intensityOf`/`isRestArea` in `pacing.ts`, `paletteFor` in `areadress.ts`, and each
  area row's title and subtitle. No Salt Road room is a fast-travel node yet.
- **Choosing the map** happens in Settings → Display. A picker on the title screen's Venture panel
  needs new wiring through `hud.ts`.
- **No fight-length measurements.** `measure:fights` and the encounter sweeps run on the Keep. The
  Salt Road's fights have not been timed against the bands in [FIGHT-LENGTH.md](FIGHT-LENGTH.md).
- **Foes still do not pathfind.** A small grid-based navigation helper for hand-laid rooms would take
  the 1.9 % graze rate to zero. It belongs in `enemy.ts`, which is at its line cap.
- **Fog of war** shares its saved grid cells between maps.

## Sources

- Boris the Brave, [Dungeon Generation in Enter The Gungeon](https://www.boristhebrave.com/2019/07/28/dungeon-generation-in-enter-the-gungeon)
- Game Developer, [Q&A: The guns and dungeons of Enter the Gungeon](https://gamedeveloper.com/design/q-a-the-guns-and-dungeons-of-i-enter-the-gungeon-i-)
- Game Developer, [Designing Chasm, a procedurally generated metroidvania](https://gamedeveloper.com/design/designing-i-chasm-i-a-procedurally-generated-metroidvania)
- Boris the Brave, [Lock and Key Dungeons](https://www.boristhebrave.com/2021/02/27/lock-and-key-dungeons)
- Game Developer, [Take a close look at the level design of some exceptional Zelda games](https://gamedeveloper.com/design/take-a-close-look-at-the-level-design-of-some-exceptional-i-zelda-i-games) (Boss Keys)
- Mark Brown, *The World Design of Dark Souls*, Boss Keys ([transcript](https://amara.org/subtitles/4zZSGmv4Qxsz/en/1/download/The%20World%20Design%20of%20Dark%20Souls%20%20Boss%20Keys.en.txt))
- Ed Gorinstein, [Hades level design thread](https://threadreaderapp.com/thread/1311777010239193088), Blocktober 2020; Kotaku, [Hades' Level Design Is Less Random Than It Seems](https://kotaku.com/hades-level-design-is-less-random-than-it-seems-1845254545)
- Andrew Yoder, [The Door Problem of Combat Design](https://gamedeveloper.com/design/the-door-problem-of-combat-design)
- The Level Design Book, [Metrics](https://book.leveldesignbook.com/process/blockout/metrics)
- PC Gamer, [The principles guiding Deus Ex: Mankind Divided's level design](https://www.pcgamer.com/the-principles-guiding-deus-ex-mankind-divideds-level-design)
- Christopher Totten, [Excerpts from An Architectural Approach to Level Design](https://gamedeveloper.com/design/excerpts-from-an-architectural-approach-to-level-design)
