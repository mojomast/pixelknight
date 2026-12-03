# First-player playtest protocol (card #66)

This is the gate on everything feel-related. Scripted pilots cannot say whether the game feels right, whether i-frames are fair, or where a first player gets lost. The players are friends the owners pick (decided by Kyle, 2026-12-02 18:50 ET, this weekend). The route and the 10-15 minute target were decided on 2026-12-02 18:42 ET (card #74).

## Before the session

Pin one build: a commit SHA, built once, served once, with the SHA and the exact command to reproduce the build recorded on card #66. The build comes from card #75, and nobody rebuilds it unless a deliberate decision is recorded on card #75. Do not use a build newer than the pinned SHA.

At least 3 first-time players, each on a fresh save. Players are friends of the owners. Each player gets their own copy of the [per-player notes template](./playtest/PLAYER-NOTES-TEMPLATE.md). Use a normal desktop browser window, no extensions needed, and a timer for the facilitator.

## Fresh save

Each player starts on a fresh save: a new private window, or clear the site data. The game keeps two save records: the adventure, key `pixel-knight-neon-run-v1`, and the profile, key `pixel_knight_neon_meta_v1`. Both must be absent at the start; on the title screen there is no Continue. Record "Fresh save confirmed" in the notes. Normal controls: keyboard or the pad the player prefers.

## The route

The target is 10-15 minutes for a first-time player. The route is Sunlit Courtyard, then Flooded Cloister (earn Phase Step), back through the Sunlit Courtyard, then west through the Phase gate to Ash Crypt (earn Rook Climb; the session ends there). The Lantern Sanctuary, south of the courtyard, has the rest and the shop. Lantern Sanctuary is required on this route. The game does not force the visit (the Crypt door checks only Phase Step), so the Sanctuary can be skipped in practice; the observer records a skip (whether they visited the Sanctuary before reaching Ash Crypt) as a result, not a defect.

1. Sunlit Courtyard
2. Flooded Cloister
3. Sunlit Courtyard
4. Ash Crypt

Do not tell the player where to go. If they have not visited the Lantern Sanctuary by the time they reach Ash Crypt, record that.

## Rules for the facilitator

- No design changes during the session.
- Do not coach: wait, watch and note.
- Do not coach a player through a stuck point without recording that they were stuck.
- No debug verbs: no `?e2e`, no `?weight`, no `?gl` flag in the address, and no teleport. Normal controls only.
- Never change the build between players.
- Record what you saw and heard, not what you think the player meant.

## The four questions

Answer each question per player, with detail, never a summary score.

1. Where do they get stuck?
2. Do they understand Phase Step when first needed?
3. Do they notice a meaningful gear choice?
4. What is their total time?

## Stuck log

The notes template has a stuck log. Every time the player stops making progress for about a minute, write the room, what happened, the minutes stuck, and whether you coached.

## Integration check

On the pinned build, run the route end to end, plus the five trivial-but-fatal checks: die once, revive, quit, continue, finish. The automated version of these five is card #76; this is the human pass on the same build. A check that fails is not fixed in the session: it becomes a card.

## After the session

Copy each player's raw notes to card #66. Write the four answers with per-player detail. Every failure becomes its own card; the board orchestrator files them. Do not summarise into a score.
