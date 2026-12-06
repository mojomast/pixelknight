// Map regions: which rooms, start room and main quest line belong together. A run happens in one
// region; the game picks it from Settings → Display → Map when a new adventure begins, and a
// resumed adventure stays in the region its saved room belongs to.
//
// Pure data. src/region.ts keeps the active region and answers "which areas count right now".
import { AREAS, type AreaDef, type AreaId } from './areas.ts';
import { QUESTS, type QuestStep } from './quests.ts';
import { SALT_ROAD_AREAS, SALT_ROAD_QUESTS, SALT_ROAD_START } from './saltroad.ts';

export type RegionId = 'saltroad' | 'keep';

export type RegionDef = {
  id: RegionId;
  title: string;
  /** One line for the settings menu. */
  blurb: string;
  start: AreaId;
  areas: readonly AreaDef[];
  quests: readonly QuestStep[];
  /** True when every room has a hand-laid layout (src/content/saltroad.ts); false for the box rooms. */
  authored: boolean;
};

export const REGIONS: Readonly<Record<RegionId, RegionDef>> = {
  saltroad: {
    id: 'saltroad',
    title: 'The Salt Road',
    blurb: 'Gatehouse, abbey and mine: 19 hand-laid rooms',
    start: SALT_ROAD_START,
    areas: SALT_ROAD_AREAS,
    quests: SALT_ROAD_QUESTS,
    authored: true,
  },
  keep: {
    id: 'keep',
    title: 'The Sunlit Keep',
    blurb: 'The original 26-area region',
    start: 'courtyard',
    areas: AREAS,
    quests: QUESTS,
    authored: false,
  },
};

export const REGION_IDS: readonly RegionId[] = ['saltroad', 'keep'];

/** [Claude] The Salt Road is the default for new adventures; see the SPEC.md Open question. */
export const DEFAULT_REGION: RegionId = 'saltroad';

/** Every area in every region. Ids are unique across regions, so lookups by id need no region. */
export const ALL_AREAS: readonly AreaDef[] = REGION_IDS.flatMap((id) => REGIONS[id].areas);
