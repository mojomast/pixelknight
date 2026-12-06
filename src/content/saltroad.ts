// The Salt Road: the first hand-laid map series (three chapters, 19 rooms), replacing the box rooms
// of the Sunlit Keep as the default map. The Keep stays selectable (Settings → Display → Map).
//
// Pure data. Every room is a real place with a job (a barbican, a guardroom, a refectory, a
// hoist), laid out on a 1.4 m tile grid (src/core/roomlayout.ts has the legend) and checked by
// tests/pk-map-series.test.mjs against the rules in docs/pixel-knight/MAP-SERIES.md.
//
// [Claude] Placeholder content for the owners to move: room names, foe picks, sizes and the quest
// text are first drafts. The structure (chapter keys, loops, rest-before-exam, small rooms early)
// is the part the research argues for; see the SPEC.md Open question on the Salt Road.
//
// Chapter I — Varn Gatehouse (rows 3–5). Key: Phase Step, from the Armoury.
// Chapter II — Saltmarsh Abbey (rows 0–2, west). Key: Rook Climb, from the Chapter House.
// Chapter III — Cinder Works (rows 0–3, east). Key: the Hook, from the Hoist. Ends at the Sovereign.
import type { AreaDef } from './areas.ts';
import type { QuestStep } from './quests.ts';

export type SaltRoadAreaId =
  | 'gate-passage'
  | 'outer-bailey'
  | 'guardroom'
  | 'armoury'
  | 'well-yard'
  | 'sally-port'
  | 'portcullis-court'
  | 'causeway'
  | 'cloister-garth'
  | 'refectory'
  | 'lavatorium'
  | 'chapter-house'
  | 'bell-tower'
  | 'adit'
  | 'ore-hall'
  | 'hoist'
  | 'slag-bridges'
  | 'bellows-room'
  | 'throne-furnace';

/** Which chapter a room belongs to (1 Gatehouse, 2 Abbey, 3 Works). */
export type Chapter = 1 | 2 | 3;

type Def = AreaDef & { id: SaltRoadAreaId };

const GATE = { fogNear: 16, fogFar: 46, fill: 0xffd2a0 } as const;
const ABBEY = { fogNear: 13, fogFar: 40, fill: 0xa8d8e8 } as const;
const WORKS = { fogNear: 11, fogFar: 36, fill: 0xff9e5c } as const;

export const SALT_ROAD_AREAS: readonly Def[] = [
  // ── Chapter I: Varn Gatehouse ────────────────────────────────────────────────
  {
    id: 'gate-passage', kind: 'courtyard', col: 2, row: 5, size: 'normal', title: 'Varn Barbican', squad: 'default',
    intensity: 0.12, subtitle: 'The outer gate drops shut behind you', theme: 'courtyard',
    landmark: 'Portcullis winch obelisk', ...GATE,
    links: [{ dir: 'n', to: 'outer-bailey', gate: 'open' }],
  },
  {
    id: 'outer-bailey', kind: 'courtyard', col: 2, row: 4, size: 'large', title: 'Outer Bailey', squad: 'default',
    intensity: 0.22, subtitle: 'Stables, a market cross, and a portcullis that will not lift', theme: 'courtyard',
    landmark: 'Bailey market cross statue', ...GATE,
    links: [
      { dir: 's', to: 'gate-passage', gate: 'open' },
      { dir: 'w', to: 'well-yard', gate: 'open' },
      { dir: 'e', to: 'guardroom', gate: 'open' },
      { dir: 'n', to: 'portcullis-court', gate: 'phase' },
    ],
  },
  {
    id: 'well-yard', kind: 'sanctuary', col: 1, row: 4, size: 'normal', title: 'Well Yard', squad: 'default',
    intensity: 0.05, rest: true, shrine: true, subtitle: 'A trough, a fire, and the gate-wardens’ shrine', theme: 'sanctuary',
    landmark: 'Gate-wardens’ obelisk', ...GATE,
    links: [
      { dir: 'e', to: 'outer-bailey', gate: 'open' },
      { dir: 'n', to: 'sally-port', gate: 'phase' },
    ],
  },
  {
    id: 'sally-port', kind: 'puzzle', col: 1, row: 3, size: 'normal', title: 'Sally Port', squad: 'default',
    intensity: 0.2, secret: 'health', subtitle: 'A postern passage the garrison forgot to wall up', theme: 'vault',
    landmark: 'Postern statue of a sentry', ...GATE,
    links: [
      { dir: 's', to: 'well-yard', gate: 'phase' },
      { dir: 'e', to: 'portcullis-court', gate: 'shortcut', shortcut: 'sally-court' },
    ],
  },
  {
    id: 'guardroom', kind: 'crypt', col: 3, row: 4, size: 'normal', title: 'Guardroom', squad: 'default',
    intensity: 0.3, subtitle: 'Dice still on the tables, and the guard still on duty', theme: 'crypt',
    landmark: 'Guard captain statue', ...GATE,
    links: [
      { dir: 'w', to: 'outer-bailey', gate: 'open' },
      { dir: 'n', to: 'armoury', gate: 'open' },
    ],
  },
  {
    id: 'armoury', kind: 'elite', col: 3, row: 3, size: 'large', title: 'Armoury', squad: 'default',
    intensity: 0.5, grant: 'phase', subtitle: 'Lance racks in long rows, and something kept for the worthy', theme: 'gauntlet',
    landmark: 'Racked lance obelisk', ...GATE,
    links: [{ dir: 's', to: 'guardroom', gate: 'open' }],
  },
  {
    id: 'portcullis-court', kind: 'elite', col: 2, row: 3, size: 'large', title: 'Killing Court', squad: 'default',
    intensity: 0.62, subtitle: 'Between two gates, under the murder galleries', theme: 'gauntlet',
    landmark: 'Inner gatehouse tower', ...GATE,
    links: [
      { dir: 's', to: 'outer-bailey', gate: 'phase' },
      { dir: 'w', to: 'sally-port', gate: 'shortcut', shortcut: 'sally-court', opens: true },
      { dir: 'n', to: 'causeway', gate: 'open' },
    ],
  },
  // ── Chapter II: Saltmarsh Abbey ──────────────────────────────────────────────
  {
    id: 'causeway', kind: 'crypt', col: 2, row: 2, size: 'large', title: 'Tidal Causeway', squad: 'default',
    intensity: 0.3, subtitle: 'The road to the abbey floods twice a day', theme: 'cloister',
    landmark: 'Wayside cross obelisk', ...ABBEY,
    links: [
      { dir: 's', to: 'portcullis-court', gate: 'open' },
      { dir: 'n', to: 'cloister-garth', gate: 'open' },
    ],
  },
  {
    id: 'cloister-garth', kind: 'courtyard', col: 2, row: 1, size: 'grand', title: 'Cloister Garth', squad: 'default',
    intensity: 0.36, subtitle: 'Four walks around a salt-burnt garden', theme: 'cloister',
    landmark: 'Garth yew tree', ...ABBEY,
    links: [
      { dir: 's', to: 'causeway', gate: 'open' },
      { dir: 'w', to: 'refectory', gate: 'open' },
      { dir: 'e', to: 'chapter-house', gate: 'open' },
      { dir: 'n', to: 'bell-tower', gate: 'climb' },
    ],
  },
  {
    id: 'refectory', kind: 'crypt', col: 1, row: 1, size: 'large', title: 'Refectory', squad: 'default',
    intensity: 0.38, subtitle: 'Long tables, laid for brothers who never came back', theme: 'crypt',
    landmark: 'Reader’s pulpit obelisk', ...ABBEY,
    links: [
      { dir: 'e', to: 'cloister-garth', gate: 'open' },
      { dir: 's', to: 'lavatorium', gate: 'open' },
    ],
  },
  {
    id: 'lavatorium', kind: 'well', col: 1, row: 2, size: 'normal', title: 'Lavatorium', squad: 'default',
    intensity: 0.05, rest: true, subtitle: 'The washing trough still fills with moonlight', theme: 'well',
    landmark: 'Lead cistern obelisk', ...ABBEY,
    links: [{ dir: 'n', to: 'refectory', gate: 'open' }],
  },
  {
    id: 'chapter-house', kind: 'elite', col: 3, row: 1, size: 'large', title: 'Chapter House', squad: 'default',
    intensity: 0.55, grant: 'climb', subtitle: 'Eight walls of stone benches, and the abbot’s chair', theme: 'cloister',
    landmark: 'Abbot’s chair statue', ...ABBEY,
    links: [{ dir: 'w', to: 'cloister-garth', gate: 'open' }],
  },
  {
    id: 'bell-tower', kind: 'elite', col: 2, row: 0, size: 'large', title: 'Bell Tower', squad: 'seneschal',
    intensity: 0.76, miniboss: true, subtitle: 'The fallen bell, and the chain that brought it down', theme: 'belfry',
    landmark: 'Fallen bell tower', ...ABBEY,
    links: [
      { dir: 's', to: 'cloister-garth', gate: 'climb' },
      { dir: 'e', to: 'adit', gate: 'open' },
    ],
  },
  // ── Chapter III: Cinder Works ────────────────────────────────────────────────
  {
    id: 'adit', kind: 'crypt', col: 3, row: 0, size: 'large', title: 'Adit', squad: 'default',
    intensity: 0.45, subtitle: 'The mine mouth, propped with ship timber', theme: 'forge',
    landmark: 'Pithead winding obelisk', ...WORKS,
    links: [
      { dir: 'w', to: 'bell-tower', gate: 'open' },
      { dir: 'e', to: 'ore-hall', gate: 'open' },
    ],
  },
  {
    id: 'ore-hall', kind: 'forge', col: 4, row: 0, size: 'grand', title: 'Ore Hall', squad: 'default',
    intensity: 0.55, subtitle: 'Ore piles, a slag gutter, and the road down to the furnace', theme: 'forge',
    landmark: 'Crushing anvil', ...WORKS,
    links: [
      { dir: 'w', to: 'adit', gate: 'open' },
      { dir: 'e', to: 'hoist', gate: 'open' },
      { dir: 's', to: 'slag-bridges', gate: 'grapple' },
    ],
  },
  {
    id: 'hoist', kind: 'elite', col: 5, row: 0, size: 'large', title: 'Hoist', squad: 'default',
    intensity: 0.6, grant: 'grapple', subtitle: 'A shaft, a winch, and a hook that still bites', theme: 'gauntlet',
    landmark: 'Hoist headframe tower', ...WORKS,
    links: [{ dir: 'w', to: 'ore-hall', gate: 'open' }],
  },
  {
    id: 'slag-bridges', kind: 'forge', col: 4, row: 1, size: 'grand', title: 'Slag Bridges', squad: 'default',
    intensity: 0.68, subtitle: 'Two stone bridges over the slag run', theme: 'forge',
    landmark: 'Slag ladle obelisk', ...WORKS,
    links: [
      { dir: 'n', to: 'ore-hall', gate: 'grapple' },
      { dir: 's', to: 'bellows-room', gate: 'open' },
    ],
  },
  {
    id: 'bellows-room', kind: 'sanctuary', col: 4, row: 2, size: 'normal', title: 'Bellows Room', squad: 'default',
    intensity: 0.05, rest: true, shrine: true, subtitle: 'The bellows breathe; nothing else does', theme: 'sanctuary',
    landmark: 'Bellows-keeper statue', ...WORKS,
    links: [
      { dir: 'n', to: 'slag-bridges', gate: 'open' },
      { dir: 's', to: 'throne-furnace', gate: 'open' },
    ],
  },
  {
    id: 'throne-furnace', kind: 'boss', col: 4, row: 3, size: 'grand', title: 'Throne Furnace', squad: 'default',
    intensity: 1, boss: true, subtitle: 'The Sovereign sits where the iron is poured', theme: 'sanctum',
    landmark: 'Sovereign’s pouring throne obelisk', ...WORKS,
    links: [{ dir: 'n', to: 'bellows-room', gate: 'open' }],
  },
];

export const SALT_ROAD_CHAPTER: Readonly<Record<SaltRoadAreaId, Chapter>> = {
  'gate-passage': 1, 'outer-bailey': 1, 'well-yard': 1, 'sally-port': 1, guardroom: 1, armoury: 1, 'portcullis-court': 1,
  causeway: 2, 'cloister-garth': 2, refectory: 2, lavatorium: 2, 'chapter-house': 2, 'bell-tower': 2,
  adit: 3, 'ore-hall': 3, hoist: 3, 'slag-bridges': 3, 'bellows-room': 3, 'throne-furnace': 3,
};

export const SALT_ROAD_START: SaltRoadAreaId = 'gate-passage';

/** Lighting per chapter, in the shape of RoomPalette (src/areadress.ts). Dusk stone, cold salt, ember. */
export const SALT_ROAD_PALETTES: Readonly<Record<Chapter, {
  bg: number; fog: number; sun: number; sunInt: number; hemiSky: number; hemiGround: number;
  ember: number; shaftHex: number; floor: number; outer: number;
}>> = {
  1: { bg: 0x1a1d26, fog: 0x222533, sun: 0xffd9a8, sunInt: 2.6, hemiSky: 0xa8b4d0, hemiGround: 0x2e2822, ember: 0xffa04a, shaftHex: 0xffe0b0, floor: 0xd8d0c4, outer: 0x3a4232 },
  2: { bg: 0x0f1c22, fog: 0x15282f, sun: 0xcfe8f0, sunInt: 2.3, hemiSky: 0x8cc4d4, hemiGround: 0x1c2a2c, ember: 0x7fd8e8, shaftHex: 0xc8f0ff, floor: 0xc4d2d4, outer: 0x2a3a3c },
  3: { bg: 0x1e0f0a, fog: 0x2a150e, sun: 0xffb27a, sunInt: 2.2, hemiSky: 0xc88864, hemiGround: 0x34160e, ember: 0xff6a24, shaftHex: 0xffb070, floor: 0xc8a898, outer: 0x2c1e18 },
};

/**
 * Room layouts. 1.4 m tiles; the legend is at the top of src/core/roomlayout.ts. Read them as a
 * floor plan with north at the top.
 */
export const SALT_ROAD_LAYOUTS: Readonly<Record<SaltRoadAreaId, string>> = {
  // A barbican: a walled passage between the outer gate (behind you) and the inner gate (north).
  // Two bays, each with murder-slit galleries behind low walls; the first fight is in the middle bay.
  'gate-passage': `
    ######NN######
    #t..........t#
    #............#
    #.L..........#
    #............#
    ####=....=####
    #............#
    #....s..s....#
    #..o..**..o..#
    #....*b.*....#
    #............#
    ####=....=####
    #............#
    #.....@......#
    #t..........t#
    ##############
  `,
  // The ward inside the walls: stable stalls along the west, a hay cart as cover by the south gate,
  // training posts in the east yard, the market cross west of the main road.
  'outer-bailey': `
    #########NN#########
    #t.=..=..r........t#
    #..=..=............#
    #..=..=....,,.s.*..#
    #..................#
    #.......L......+...#
    #..................#
    W..................E
    W......b....i......E
    #..................#
    #............*.....#
    #...*........*.....#
    #..,,.:::......+...#
    #..................#
    #t................t#
    #########SS#########
  `,
  // A gatehouse guardroom: two long dice tables, a hearth wall, weapon racks. Tight, and the tables
  // are the cover. Exits west to the bailey and north up the stair to the armoury.
  guardroom: `
    ######NN######
    #t..........t#
    #.L........*.#
    #............#
    #.....::::...#
    W..........s.#
    W.........*..#
    #....::::.h..#
    #.........*..#
    #...s......*.#
    #t....+..+..t#
    ##############
  `,
  // Long lance racks (screen walls) make three aisles; nothing in one aisle sees the next. The
  // Phase Step relic sits at the far end of the middle aisle, behind the hardest pack.
  armoury: `
    ##################
    #t.......G......t#
    #..L...*...*.....#
    #................#
    #..==========..==#
    #................#
    #...l...*...u....#
    #................#
    #==..==========..#
    #................#
    #.*s.........g.*.#
    #................#
    #..====....====..#
    #................#
    #t..............t#
    ########SS########
  `,
  // Rest: a horse trough, the warden shrine, and a fire. The north door is a phase curtain into
  // the sally port; the east door goes back to the bailey.
  'well-yard': `
    #####NN#######
    #t...........#
    #.....~~~~...#
    #.L...~~~~...#
    #............#
    #...C....A...E
    #............E
    #............#
    #,,......,,..#
    #............#
    #t..........t#
    ##############
  `,
  // A postern: a narrow vaulted passage. Push the crate east onto the plate to open the strongbox.
  // Its east door is barred from the court side until the court is held.
  'sally-port': `
    ################
    #t....?.......t#
    #..L..**...$...#
    #..............E
    #..X.......P...E
    #.b............#
    #...s..........#
    #......::......#
    #..*........*..#
    #..............#
    #t............t#
    #######SS#######
  `,
  // The killing court between the two gates: an open floor ringed by galleries behind low walls.
  // You come in through the portcullis (south). West is the sally port (opens once the court is
  // held), north is the causeway to the abbey.
  'portcullis-court': `
    #########NN#########
    #t................t#
    #..................#
    #..::::::..::::::..#
    #..:............:..#
    W...............:..#
    W.......o....o..:..#
    #..:..n...*y....:..#
    #..:....*s.g....:..#
    #..:.........l..:..#
    #..:.L.......**.:..#
    #..:............:..#
    #..::::::..::::::..#
    #..................#
    #t................t#
    #########SS#########
  `,
  // A raised road over the salt flats: deep water both sides, a low parapet, one wider passing
  // place with the wayside cross. Foes come along the road at you; there is nowhere to go round.
  causeway: `
    #####NN#####
    #%%t....t%%#
    #%%......%%#
    #%%:....:%%#
    #%%:....:%%#
    #%%:....:%%#
    #%%:....:%%#
    #%........%#
    #%..L..b*.%#
    #%........%#
    #%......m.%#
    #%.**s..*.%#
    #%........%#
    #%%:....:%%#
    #%%:....:%%#
    #%%:....:%%#
    #%%:....:%%#
    #%%......%%#
    #%%t....t%%#
    #####SS#####
  `,
  // An abbey cloister: four covered walks (pillared arcades) around a garth bounded by a low wall
  // with four gaps. Four doors: causeway (S), refectory (W), chapter house (E), bell tower (N,
  // climb the wall).
  'cloister-garth': `
    ##########NN##########
    #t........r.........t#
    #....................#
    #....................#
    #...o:o:o:..:o:o:o...#
    #...:,,,,,..,,,,,:...#
    #...o,.d.......*,o...#
    #...:,..........,:...#
    W......i..L..........E
    W....................E
    #...:,..........,:...#
    #...o,.*s.....h.,o...#
    #...:,,,,,..,,,,,:...#
    #...o:o:o:..:o:o:o...#
    #....................#
    #.*................*.#
    #t........r.........t#
    ##########SS##########
  `,
  // The refectory: three long tables in rows, benches implied, the reader's pulpit at the high
  // (north) end. The tables make lanes; foes come down them.
  refectory: `
    ##################
    #t..............t#
    #..L........*....#
    #................#
    #..::::::::::....#
    #................E
    #..s.............E
    #..s.::::::::::..#
    #.**.............#
    #................#
    #..:::....:::.i..#
    #.............*..#
    #t..............t#
    #######SS#########
  `,
  // Rest: the monks' washing trough runs down the middle under moonlight. One door, north.
  lavatorium: `
    #####NN#######
    #t..........t#
    #............#
    #.L..........#
    #............#
    #..~~~~~~~~..#
    #..~~~K~~~~..#
    #..~~~~~~~~..#
    #............#
    #,,........,,#
    #t..........t#
    ##############
  `,
  // An octagonal chapter house: stone benches line every wall, the abbot's chair faces the door.
  // Rook Climb waits behind the chair. One door, west, back to the cloister.
  'chapter-house': `
    ___##########___
    ___#::::::::#___
    _###t......t###_
    _#.......*..G.#_
    _#....d.......#_
    #.............:#
    W........u....:#
    W...........L.:#
    #........c....:#
    #.............:#
    _#..*.d...**..#_
    _#............#_
    _###t......t###_
    ___#::::::::#___
    ___##########___
  `,
  // The tower base: the fallen bell lies at the centre, four corner piers hold the floor above.
  // The Chain Seneschal waits by the bell. South is the drop to the cloister, east the mine road.
  'bell-tower': `
    ################
    #t............t#
    #..............#
    #..o.....*..o..#
    #....*.........#
    #......M.......#
    #...*..........E
    #..............E
    #..m...L.......#
    #..............#
    #.*........m...#
    #..............#
    #..o........o..#
    #..............#
    #t............t#
    #######SS#######
  `,
  // The mine mouth: a wide, low gallery propped with timber posts, ore carts on the rails, rubble.
  'adit': `
    ####################
    #t.......r........t#
    #........L.........#
    #..o..o......o..o..#
    #.....+......+.....#
    W.......b*g*.......E
    W...........x......E
    #......+...........#
    #..o..o......o..o..#
    #.......**.........#
    #t................t#
    ####################
  `,
  // The ore hall: ore piles and a crushing anvil, a slag gutter (lava) down the east side. South
  // is the hook gate to the slag bridges; east is the hoist.
  'ore-hall': `
    ######################
    #t.++++...........t^^#
    #..++++.......*....^^#
    #.......*..L.......^^#
    #..................^^#
    #......g.......j...^^#
    W....................E
    W....................E
    #.......:::::......^^#
    #.....x............^^#
    #...*l.............^^#
    #+..............*..^^#
    #++................^^#
    #..................^^#
    #t................t^^#
    ###########SS#########
  `,
  // The hoist: a shaft (deep, fenced) with the headframe beside it. The Hook hangs on the winch.
  hoist: `
    ################
    #t......G.....t#
    #...........*..#
    #..L...........#
    #..........n...#
    #.....::::.....#
    W.....:%%:..y..#
    W.....:%%:.....#
    #.....::::.....#
    #..........j...#
    #..........*...#
    #.*.....*......#
    #t............t#
    ################
  `,
  // The slag run crosses the hall west to east; two stone bridges are the only dry crossings.
  // North is the hook gate from the ore hall; south is the bellows room before the furnace.
  'slag-bridges': `
    ##########NN##########
    #t..................t#
    #.i..L...........*...#
    #.*..................#
    #..............g.....#
    #....................#
    #^^^^^..^^^^^^^^..^^^#
    #^^^^^..^^^^^^^^..^^^#
    #^^^^^..^^^^^^^^..^^^#
    #....................#
    #..i.l........j......#
    #.*..................#
    #....................#
    #...*................#
    #t..................t#
    ##########SS##########
  `,
  // Rest before the Sovereign: the bellows keeper's fire and altar, between the slag and the furnace.
  'bellows-room': `
    ######NN######
    #t..++......t#
    #........L...#
    #............#
    #............#
    #...C....A...#
    #............#
    #............#
    #,,.......,,.#
    #............#
    #t..........t#
    ######SS######
  `,
  // The throne furnace: the pouring floor, lava in the corner casting pits, four piers. The
  // Sovereign sits at the north end.
  'throne-furnace': `
    ##########NN##########
    #t..................t#
    #^^^..............^^^#
    #^^^......L.......^^^#
    #....................#
    #....o..........o....#
    #.......x....x.......#
    #....................#
    #.*.......B........*.#
    #....................#
    #....o..........o....#
    #.*...............*..#
    #....................#
    #^^^..............^^^#
    #^^^..............^^^#
    #....................#
    #t..................t#
    ######################
  `,
};

/** The Salt Road's main quest line, checked like the Keep's by auditQuests(). */
export const SALT_ROAD_QUESTS: readonly QuestStep[] = [
  {
    id: 'varn-armoury',
    title: 'The Armoury Key',
    hint: 'East through the Guardroom and up to the Armoury. Take Phase Step from the lance racks.',
    voice: 'The portcullis will not lift for you. The armoury keeps a way through it.',
    speaker: 'Gate Warden',
    target: 'armoury',
    done: { kind: 'verb', verb: 'phase' },
  },
  {
    id: 'varn-portcullis',
    title: 'Through the Portcullis',
    hint: 'Back in the Outer Bailey, dash ({dodge}) through the north portcullis into the Killing Court.',
    voice: 'Bars are only bars. Go through them, and hold the court beyond.',
    speaker: 'Gate Warden',
    target: 'portcullis-court',
    done: { kind: 'enter', area: 'portcullis-court' },
  },
  {
    id: 'abbey-chapter',
    title: 'The Chapter House',
    hint: 'North over the Tidal Causeway to the Cloister Garth, then east to the Chapter House. Take Rook Climb.',
    voice: 'The brothers climbed to ring the bell. Their abbot kept the way of it.',
    speaker: 'Salt Pilgrim',
    target: 'chapter-house',
    done: { kind: 'verb', verb: 'climb' },
  },
  {
    id: 'abbey-bell',
    title: 'Silence the Bell',
    hint: 'Climb the Cloister Garth’s north wall to the Bell Tower and defeat the Chain Seneschal.',
    voice: 'A warden in chains pulled the bell down. It still guards the road east.',
    speaker: 'Salt Pilgrim',
    target: 'bell-tower',
    done: { kind: 'clear', area: 'bell-tower' },
  },
  {
    id: 'works-hoist',
    title: 'The Hoist',
    hint: 'East through the Adit and the Ore Hall to the Hoist. Take the Hook from the winch.',
    voice: 'The furnace road is down past the slag. Nothing walks it; things are hooked across.',
    speaker: 'Pit Foreman',
    target: 'hoist',
    done: { kind: 'verb', verb: 'grapple' },
  },
  {
    id: 'works-furnace',
    title: 'The Throne Furnace',
    hint: 'Hook ({grapple}) south from the Ore Hall over the slag. Rest at the Bellows Room, then face the Sovereign.',
    voice: 'The Sovereign sits where the iron is poured. End it there.',
    speaker: 'Pit Foreman',
    target: 'throne-furnace',
    done: { kind: 'boss' },
  },
];
