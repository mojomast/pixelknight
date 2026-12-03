# First chapter

Status: **decided.** Kyle decided the chapter on 2026-12-02 18:42 ET (card #74), recorded in [DECISION-PACK.md](./DECISION-PACK.md) and bounded by [SPEC.md](../../SPEC.md). The first chapter is the 10–15 min first-time-player slice of the 45–60 min adventure.

This page records the chapter contract only. It changes no room, foe or route data.

## Route

`Sunlit Courtyard → Flooded Cloister → Sunlit Courtyard → Ash Crypt`

1. Start in Sunlit Courtyard (shrine).
2. Go east through the open door to Flooded Cloister, which grants Phase Step.
3. Go back west to the Courtyard.
4. Go south through the open door to Lantern Sanctuary. Lantern Sanctuary is required: rest (heal or 30 shards) and shop (greed_crown for 90 shards).
5. Go back north.
6. Go west through the phase gate to Ash Crypt, which grants Rook Climb and ends the chapter.

The Crypt door is a `phase` gate, so it opens only after the Cloister. The Courtyard is visited more than once, and four rooms are on the path. The Cloister is a dead end for the route, so the player comes back through the Courtyard to reach the Crypt.

Lantern Sanctuary is required by the chapter plan, but the game does not enforce it: the Courtyard→Crypt door checks only Phase Step, so a player can skip the Sanctuary in practice. This is by decision (docs only, no enforcement). Playtesters record a skip, and a skip is not a defect; see [PLAYTEST.md](./PLAYTEST.md) for how skips are recorded.

## Length

The target is 10–15 min for a first-time player. Measured fighting is 17.1 s over the three combat rooms (scripted pilot: 2.9 + 5.8 + 8.4 s, [FIGHT-LENGTH.md](./FIGHT-LENGTH.md)). Traversal, dialogue and reading are the unmeasured part; the human number comes from the playtest (card #66, [PLAYTEST.md](./PLAYTEST.md)).

The three combat rooms are the Courtyard, the Cloister and the Crypt. The Sanctuary has no fight, so it adds rest, shop and walking time, not measured combat time.

## Rooms

| room | role on the path | foes | what the player learns | free relic after the hall is cleared |
|---|---|---|---|---|
| Sunlit Courtyard | start, hub, shrine | 6: beetle, skeleton, gargoyle (asleep), 3 mites | movement, spin against the mite pack, the shrine | cinder_edge |
| Flooded Cloister | Phase Step grant | 4: 2 skeletons, wisp, hexer | Phase Step; deflect or interrupt a ranged and a support foe | aegis_crest |
| Ash Crypt | Rook Climb grant, end | 5: 2 skeletons, wisp, hexer, bulwark | Rook Climb; flank a shielded tank | vampiric_chalice |
| Lantern Sanctuary | required rest and shop | none | rest: heal or 30 shards; shop: greed_crown for 90 shards | none (shop) |

The rows are the four rooms on the path. The free relic is awarded after the hall is cleared. The foe family will change when card #82 (new foe family) and #64 land; band retunes belong to the band cards.

## Out of scope

- No route change.
- No new rooms.
- No fight retuning.
- No [SPEC.md](../../SPEC.md) edits.

## Draft PR #40

This file supersedes draft PR #40's version of this page. #40 was a draft for the same file; the owners decided the route on #74, so #40's version is replaced, not merged.
