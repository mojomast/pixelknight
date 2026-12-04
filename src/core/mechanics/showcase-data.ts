// Pure data for the showcase (showcase.html, card #148): caption text per element and the combined level's
// room order. No three.js, no DOM, no rules. The elements themselves stay in their own cores; this file only
// says which ones the demo level strings together, so a test can check the list against the registry.

/** Caption text per element. References are the ones in docs/pixel-knight/ROOM-MECHANICS.md. */
export interface Caption {
  /** The one-line "what you do". */
  does: string;
  /** Reference games, as the document names them. */
  reference: string;
}

export const CAPTIONS: Readonly<Record<string, Caption>> = {
  'spike-gate-dash-window': { does: 'Wait for the gate to open, then dash through the gap before it shuts.', reference: 'Celeste (2018), dash timing' },
  'saw-corridor-climb': { does: 'Hop ledge to ledge up the shaft between the saw passes.', reference: 'Hollow Knight (2017), White Palace' },
  'grapple-ring-chain': { does: 'Hook ring to ring to cross the lava gap.', reference: 'Sekiro (2019), grappling hook; Metroid Dread (2021), Grapple Beam' },
  'parry-volley-riposte': { does: 'Parry the crossbow bolts back, then riposte the shooter.', reference: 'Sekiro (2019), Deflection' },
  'spike-pit-lure': { does: 'Stand on the plate until the foe follows, then dash off before the spikes fire.', reference: 'Hades (2020), Tartarus spike pits' },
  'primed-egg-blast': { does: 'Throw the egg into the pack and keep clear of the blast ring.', reference: 'Hades (2020), Elysium phoenix eggs' },
  'crossbow-sentry-line': { does: 'Let the sentry shoot its own line of foes, then cross.', reference: 'Hades (2020), Elysium crossbow traps' },
  'barrel-on-plate': { does: 'Carry the barrel onto the pressure plate to open the way.', reference: 'The Legend of Zelda: Breath of the Wild (2017), Kah Yah Shrine' },
  'bash-launch-off-projectile': { does: 'Parry the slow orb while aiming at the ledge to be launched across the pit.', reference: 'Ori and the Blind Forest (2015), Bash' },
  'riposte-deathblow-duel': { does: 'Parry the elite\'s heavy swing, then riposte inside the opening, three times.', reference: 'Sekiro (2019), Deflection' },
  'grapple-pull-block-bridge': { does: 'Hook the wedged block and pull it into the slot to bridge the pit.', reference: 'The Legend of Zelda: Breath of the Wild (2017), Oman Au Shrine' },
  'rubble-pillar-drop': { does: 'Bring a pillar down on the patrolling foes from outside its shadow.', reference: 'Hades (2020), Tartarus destructible pillars' },
};

/** One room of the combined level. A room with two elements is a longer hall with one cell per element. */
export interface LevelRoom {
  name: string;
  /** Element ids in the order the actor meets them. */
  elements: readonly string[];
}

/** The `showcase.html?level=demo` cast: three rooms, five elements, in walking order. */
export const DEMO_LEVEL: readonly LevelRoom[] = [
  { name: 'Spike Gate', elements: ['spike-gate-dash-window'] },
  { name: 'Spike Pit and Egg', elements: ['spike-pit-lure', 'primed-egg-blast'] },
  { name: 'Sentry Line and Parry', elements: ['crossbow-sentry-line', 'parry-volley-riposte'] },
];

/** Flat walking order of the level's elements. */
export const DEMO_ORDER: readonly string[] = DEMO_LEVEL.flatMap((r) => r.elements);

/** Dressed-room footprint per element: centre and size of the floor the element draws, so walls sit just outside it. */
export interface RoomBox { cz: number; w: number; d: number }
export const ROOM_BOX: Readonly<Record<string, RoomBox>> = {
  'spike-gate-dash-window': { cz: 0, w: 24, d: 8 },
  'saw-corridor-climb': { cz: 0, w: 12, d: 18 },
  'grapple-ring-chain': { cz: 0, w: 22, d: 9 },
  'parry-volley-riposte': { cz: 0, w: 22, d: 10 },
  'spike-pit-lure': { cz: 0, w: 22, d: 14 },
  'primed-egg-blast': { cz: 0, w: 22, d: 18 },
  'crossbow-sentry-line': { cz: -1, w: 22, d: 15 },
  'barrel-on-plate': { cz: 0.5, w: 24, d: 10 },
  'bash-launch-off-projectile': { cz: 0, w: 22, d: 10 },
  'riposte-deathblow-duel': { cz: 0, w: 22, d: 10 },
  'grapple-pull-block-bridge': { cz: 0, w: 22, d: 10 },
  'rubble-pillar-drop': { cz: -1, w: 22, d: 12 },
};
