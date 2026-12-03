# Encounter verification harness

The encounter harness loads each of the 26 areas in the real game, records what spawned and when foes woke, and checks that against an authored plan. It is a report, not a fix: a finding names a foe and a position, and the game content stays as it is until someone decides to change it.

Run it with:

```sh
node --experimental-strip-types --test tests/pk-e79-encounters.test.mjs
```

The test prints the 26-area table and compares today's failures with `KNOWN_FAILURES` in `tests/harness/encounter.mjs`. A new failure, or a listed failure that no longer fails, turns the test red.

## What it records

`observeEncounter(areaId, { seed = 'ENC-A' })` boots a fresh game with `bootGame()`, starts a run with the seed, and uses the game's own e2e `teleport(area)` with no coordinates, so the knight stands at the real entry spawn. It records:

- `entry` — the knight's `{ x, z }` at the entry.
- `arena` — the room bounds as `rooms.ts` builds them: `roomExtent(def.size, def.kind)` half-width and half-depth minus `0.8`.
- `solids` and `lava` — the live room geometry from `e2e.state().roomGeometry`.
- `foes` — every foe at spawn with `kind`, `x`, `z`, `r`, `awakeAtSpawn`, and `wakeFrame`.
- `wakeFrame` — `0` when the foe was awake at spawn, the frame its `awake` flag turned true during up to 600 idle frames, or `null` if it never woke.
- `waves` — for an area with a `SET_PIECES` entry, one array per arena wave with `{ kind, count }` aggregated from the foes the arena actually spawned; `[]` for areas without a set piece.

The wave run triggers the arena the way the game does: the knight moves to the room centre (more than 3.2 from the entry), and each wave is cleared with `e2e.defeatAll()` so the next one can spawn. The observation is deterministic for the fixed seed.

## The five checks

`checkEncounter(observed, plan)` returns exactly five `{ check, pass, detail }` results:

| Check | Rule |
|---|---|
| `inside-arena` | Every foe centre is inside the arena box (`minX <= x <= maxX`, `minZ <= z <= maxZ`). |
| `not-in-solid` | No foe centre is inside any solid AABB from the live room. |
| `reachable` | Grid flood fill (cell `0.25`) from the entry across the arena box minus solids inflated by the knight radius (`PLAYER_RADIUS = TUNE.playerRadius`, today `0.42`). A foe is reachable when a free reachable cell is within `foe.r + 1.0` of its centre; a foe centre inside a solid is unreachable. |
| `wake-order` | For the plan's wake groups in order, every foe of an earlier group woke no later than every foe of a later group. An awake-at-spawn foe must have `wakeFrame` `0` (a `null` fails). A dormant foe may stay at `null` (it would wake later, e.g. by proximity) only for kinds the engine starts dormant (`gargoyle`, `boss`); any other foe recorded dormant with no wake frame fails. `null` counts as after every finite frame when groups are compared. |
| `wave-kinds` | The observed waves deep-equal the planned waves, both normalised to per-wave `{ kind, count }` sorted (and merged) by kind. An area with no set piece has `[]`. |

`detail` is `ok` on a pass. On a failure it names the failing foe kinds and positions, so the finding can be found in the room.

## Plans

```ts
export type WakeGroup = 'awake-at-spawn' | 'dormant';

export type EncounterPlan = {
  area: AreaId;
  wake: WakeGroup[];               // wake groups in order
  waves: { kind: string; count: number }[][];
  note?: string;
};

export const ENCOUNTER_PLANS: Partial<Record<AreaId, Partial<EncounterPlan>>> = {};
```

`planFor(area)` derives the defaults and merges `ENCOUNTER_PLANS[area]` over them:

- `wake` is `['awake-at-spawn', 'dormant']`. That is today's engine rule: gargoyle and boss start dormant, everything else starts awake.
- `waves` comes from the `SET_PIECES` entry whose `area` matches, mapped to `{ kind, count }` per wave; `[]` when there is no set piece.
- `note` is copied from an override when one is authored.

`ENCOUNTER_PLANS` is empty today: every area matches the derived defaults. Authored overrides exist for content that deliberately differs, not as a way to silence a check.

`AREAS` needs no new field. The plan is keyed by `AreaId` and the wave data already lives in `SET_PIECES`, so the area table stays a map of the world, not a second encounter table.

## 26-area table

This is the table the test prints today:

| Area | inside-arena | not-in-solid | reachable | wake-order | wave-kinds |
|---|---|---|---|---|---|
| courtyard | pass | pass | pass | pass | pass |
| cloister | pass | pass | pass | pass | pass |
| well | pass | pass | pass | pass | pass |
| forge | pass | pass | pass | pass | pass |
| crypt | pass | pass | pass | pass | pass |
| rookery | pass | pass | pass | pass | pass |
| belfry | pass | pass | pass | pass | pass |
| sanctum | pass | pass | pass | pass | pass |
| sanctuary | pass | pass | pass | pass | pass |
| vault | pass | pass | pass | pass | pass |
| gauntlet | pass | pass | pass | pass | pass |
| cinder-foundry | pass | FAIL | FAIL | pass | pass |
| cinder-cooling | pass | pass | pass | pass | pass |
| cinder-cache | pass | pass | pass | pass | pass |
| sunken-undercroft | pass | FAIL | FAIL | pass | pass |
| sunken-mosaic | pass | pass | pass | pass | pass |
| sunken-cache | pass | pass | pass | pass | pass |
| bell-spire | pass | pass | pass | pass | pass |
| bell-chapel | pass | pass | pass | pass | pass |
| bell-cache | pass | pass | pass | pass | pass |
| ossuary-garden | pass | pass | pass | pass | pass |
| ossuary-memorial | pass | pass | pass | pass | pass |
| ossuary-cache | pass | pass | pass | pass | pass |
| gale-aerie | pass | pass | pass | pass | pass |
| gale-loft | pass | pass | pass | pass | pass |
| saltglass-cache | pass | pass | pass | pass | pass |

## Known failures today

Four cells fail, two real content findings (`KNOWN_FAILURES` in `tests/harness/encounter.mjs`):

- `cinder-foundry:not-in-solid` — the fixed forge beetle spawn `(-1.8, -2.5)` is scaled for this grand room to about `(-2.9, -3.9)`, which lands inside the fixed pillar at `(-3.2, -4.4)`.
- `cinder-foundry:reachable` — that beetle starts inside the pillar, so it cannot be reached at spawn. It stays inside for over 2 s and has walked out by 10 s.
- `sunken-undercroft:not-in-solid` — the fixed crypt skeleton spawn `(5.6, -0.6)` is scaled for this grand room to about `(9.1, -0.9)`, which lands inside the crystal prop at `(9.4, -1.2)`.
- `sunken-undercroft:reachable` — that skeleton starts inside the prop and is still inside it 10 s later, so the knight cannot reach it with melee.

These are reported, not fixed. The harness does not change foe behaviour, `rooms.ts` spawns, or any content table.
