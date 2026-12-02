# First playable chapter

Proposal by Codex for Kyle, based on main at `21c85ec`. The [game spec](../../SPEC.md), [mechanics decisions](./MECHANICS.md#decisions-for-the-owners), and [build system](./BUILD-SYSTEM.md) govern this work. The proposed 10–15 minute chapter is a playtest milestone within the 45–60 minute single-player browser adventure.

Start with **Sunlit Courtyard → Flooded Cloister → Ash Crypt**, with **Lantern Sanctuary** as an optional stop. The player learns a combat tell, earns Phase Step, uses it to reach the Crypt, and discovers a reason to care about one gear choice. The end of the playtest is the Rook Climb pickup. The existing chapter route, rooms, and save system give the team a baseline.

## How to claim work

The labels below identify proposals in this document. The board owns assignments, status, and official card numbers. Before copying a proposal into triage, read board card #2 and the relevant briefing, then search the board. If a card already covers the outcome, add the new evidence there. The GitHub review found no open issues or PRs at the base above. The separate board still needs the duplicate check.

Owners promote cards to ready. Each claim has one accountable human or agent, one reviewable outcome, and one PR or evidence handoff. People can volunteer for the part they want to own. The coordinator assigns the shared file leases, signs any board entries as themselves, and records dependencies in the real cards. A claimant’s handoff lists the branch and commit or evidence link, checks actually run, and any blocker.

| Claim | Good fit if you want to… | Order and file ownership |
| --- | --- | --- |
| Sanctum gate | Fix a progression bug and own its regression | First engineering claim. Owns `src/game.ts` for this outcome and its regression test. |
| Results screen | Finish the last interaction players see | Independent of the gate fix. Owns `src/endscreens.ts` and its own test. |
| Chapter route | Decide what new players will play and where feedback starts | Owner decision. Can run alongside both bug cards. |
| Cloister encounter | Design the fight where Phase Step is earned | After the chapter decision. Owns the Cloister section of `src/rooms.ts`, its room-specific data, and its own tests. |
| Readable foe art | Make a combat role recognizable at a glance | After the chapter decision. Owns one asset packet and its current sprite slots. Can run alongside the Cloister claim. |
| First-player playtest | Watch real players and turn observations into evidence | The protocol can start immediately. Final sessions use the same pinned build after the chapter claims land. |
| Gear-farming loop | Design how two builds come together | Owners choose after the playtest evidence. The payoff and economy need their own implementation cards. |
| Browser readiness | Check real devices and save recovery | Baseline can run immediately. Verify the completed build after the gate and results fixes. |

The coordinator pins a build after integration and gives both playtesters and device testers that exact URL and commit. Gameplay and content claims use separate branches. The results claimant owns `src/endscreens.ts`. Any needed edit to `src/game.ts` queues behind the gate claim. The content lead and encounter claimant agree on one foe family for the art packet before both start. If the layout moves a spawn, pickup, or exit that another claim relies on, the layout claimant records the new position in the handoff.

## Sanctum gate · Bug · Priority 10

- **Outcome** — The Crypt’s north Hook gate admits the knight to the Sanctum after both Seneschal halls have been cleared.
- **Why** — Reproduced in the game harness. Use `bootGame()` and `autoStep()` for the three ability quests. Enter the Ash Crypt, place the knight half a unit south of its north exit, defeat the Crypt foes, and advance until the room is clear. Press standard gamepad X, the normal Hook input. Actual at `21c85ec`: the Sanctum opens with **Break the Chain** pending. Defeating the Sovereign puts the adventure in `over`, removes the Continue save, and never shows the ending or results. Expected: the gate stays locked, explains what is missing, and preserves the adventure. [Hook entry](https://github.com/mojomast/pixelknight/blob/21c85ec5b4b2d0428940c47db3a47562b2f60924/src/game.ts#L4148) · [Final quest and ending checks](https://github.com/mojomast/pixelknight/blob/21c85ec5b4b2d0428940c47db3a47562b2f60924/src/game.ts#L1426) · [Win and save handling](https://github.com/mojomast/pixelknight/blob/21c85ec5b4b2d0428940c47db3a47562b2f60924/src/game.ts#L2237)
- **Scope** — The Crypt-to-Sanctum gate, its lock feedback, and a regression using normal Hook input. Use the existing hall-clear state already persisted by save and continue. Belfry and Bell Chain Spire are separate prerequisites even though their enemies share a name.
- **Exclusions** — Encounter balance, rewards, other Hook gates, and the results screen are separate claims.
- **Acceptance checks** — Through normal input, the gate denies entry when neither or only one prerequisite hall is clear and presents the missing objective. After saving and continuing with one hall cleared, the gate still denies entry. With both halls cleared, the same input opens the gate and defeating the Sovereign reaches results. An existing optional Hook exit still works with its original conditions.
- **Evidence to deliver** — Branch, red-before/green-after targeted regression and command, plus the successful quest-to-results check. Use test hooks to arrange quest state and position; drive the gate under test with player input.
- **Acceptor** — reviewer (frank-bot).

## Results screen · Bug · Priority 8

- **Outcome** — Finishing the v1 adventure offers a working return to Title from the results screen.
- **Why** — The spec defers New Game+. The results screen currently creates and focuses that button. Its selection starts a higher cycle from the ending flow. [Results actions](https://github.com/mojomast/pixelknight/blob/21c85ec5b4b2d0428940c47db3a47562b2f60924/src/endscreens.ts#L603) · [Ending flow](https://github.com/mojomast/pixelknight/blob/21c85ec5b4b2d0428940c47db3a47562b2f60924/src/game.ts#L4420)
- **Scope** — V1 results actions, focus, and input in `src/endscreens.ts`. Keep dormant repeat-cycle code and existing save fields.
- **Exclusions** — The Sanctum gate, save migrations, and any future repeat-cycle design are separate work.
- **Acceptance checks** — Results still shows rank, completion, and achievements. The focusable game action returns to Title on keyboard confirm, standard gamepad confirm, and click. The action list exposes no New Game+ action and returning to Title does not start a new adventure or increment the saved cycle.
- **Evidence to deliver** — Branch, targeted results test and command, and a short clip or screenshots of keyboard and controller focus.
- **Acceptor** — reviewer (frank-bot).

## Chapter route · Proposal · Priority 8

- **Outcome** — The team has one approved playtest route with an explicit start, end, and list of lessons to demonstrate.
- **Why** — The current opening already introduces movement, attacks, Phase Step, and Rook Climb. A short opening sample can test combat readability and gate comprehension before the team commits to refining every area. [Main quests](../../src/content/quests.ts) · [World graph](../../src/content/areas.ts)
- **Scope** — Choose the proposed Courtyard–Cloister–Crypt route or use the full current adventure for the first outside test. The opening route costs one focused encounter pass and one art packet. The full route gives broader evidence sooner at the cost of longer sessions and more sources of failure. Recommend the opening route first, followed by a separate full-game timing pass.
- **Exclusions** — The 45–60 minute target, game verbs, art direction, and production route are governed by existing owner decisions.
- **Acceptance checks** — The approved card names the fresh-save start and visible end event, the intended Phase Step lesson, one optional gear or shop decision, the build to test, and what would cause the team to revise the slice.
- **Evidence to deliver** — Owner approval, one route sketch or marked map, and handoff links for the encounter, art, and playtest claims. The candidate uses the current title and Continue flow.
- **Acceptor** — owners.

## Cloister encounter · Improvement · Priority 8

- **Outcome** — The Flooded Cloister has one authored encounter and an unobstructed route to the Phase Step pickup.
- **Why** — The current Crypt-kind template spawns a shared roster. The scripted baseline reported a 5.8 s mean first-hit-to-clear in the Cloister over three seeds. That gives a repeatable comparison, while the recorded human playtest supplies the evidence for tuning. [Room builder](../../src/rooms.ts) · [Baseline](./FIGHT-LENGTH.md)
- **Scope** — The Cloister’s positions, foe pairing, sight lines, and bell/pickup approach. Show one readable melee pressure and one ranged pressure using existing foes. Preserve exit links and the Phase Step grant contract. The proposed target is a room where players can name the threat they respond to and locate the bell after the fight.
- **Exclusions** — Global combat tuning, a new room editor, and the other Crypt-kind rooms have separate owners.
- **Acceptance checks** — The same scripted input can clear the authored encounter with an ordinary starting build. Each spawn and the pickup have walkable approaches, the existing exits still connect, and the Phase Step pickup remains obtainable exactly once. Record revised times with the same pilot and seeds. Use the first-player scorecard to check the readability target.
- **Evidence to deliver** — Branch, marked before/after layout, focused layout/quest checks and commands, and baseline/candidate timing with seed and pilot labels.
- **Acceptor** — reviewer (frank-bot) after the chapter route is approved.

## Readable foe art · Improvement · Priority 6

- **Outcome** — One Cloister foe has a recognizable silhouette and alert pose in the existing sprite pipeline.
- **Why** — Many enemy kinds share the same base sheets. The packet pipeline already supports replacements for existing slots, demonstrated in [PR #21](https://github.com/mojomast/pixelknight/pull/21). A single packet lets an art claimant improve a visible part of the chapter without waiting on loader work. [Asset pipeline](./ASSET-PIPELINE.md)
- **Scope** — Choose one existing foe sheet from the chapter roster with the content lead. Own its front, side, and alert files and the packet manifest. List every foe kind that shares those slots and capture representative in-game comparisons.
- **Exclusions** — New slots, per-state combat animation support, and changes to enemy timing are distinct claims.
- **Acceptance checks** — The v1 packet validator exits zero. The three approved slots load in a copy of the browser build, match the existing scale and ground contact, and the alert pose reads distinctly at the standard camera. The content lead signs off on the visuals, including one other foe that uses the same sheet if applicable.
- **Evidence to deliver** — Packet manifest and license, validation output, changed slot list, and side-by-side in-game captures. Command from the repo root is `node --experimental-strip-types scripts/packet/packet.mjs validate <packetDir>`.
- **Acceptor** — reviewer (frank-bot), with visual sign-off from the content lead.

## First-player playtest · Improvement · Priority 8

- **Outcome** — One set of comparable first-session observations tells the team where players lose the route, miss a tell, or overlook a build choice.
- **Why** — The scripted suite has fight timings, including a 6.4 s mean for the Sovereign, but starts inside rooms and measures from the first exchange of damage. The browser playthrough also uses test shortcuts. Neither measurement establishes first-time completion or whether a player understood the unlock. [Fight length](./FIGHT-LENGTH.md) · [Browser playthrough](../../scripts/e2e-playthrough.mjs)
- **Scope** — Test the approved chapter on a pinned browser build with fresh profiles, normal controls, and five first-time players if available. If recording sessions on the existing build as a baseline, use different first-time players and report their results separately. Record input device, time to Phase Step and Rook Climb, retries, help requested, whether the player recalls the tell and understands the Phase gate, and any optional gear or shop choice. Collect the build’s own timestamps where available.
- **Exclusions** — New telemetry and any combat or layout changes belong to follow-up cards.
- **Acceptance checks** — The evidence records actual participant count, build, and the same observations per session, including starts that stop early. Proposed chapter gate for owner approval is four of five players reaching Rook Climb without verbal help and explaining how Phase Step opened the way. Record the 10–15 minute target alongside the observed times. If the gate is missed, attach the observed failure to an existing card or propose a bounded follow-up.
- **Evidence to deliver** — An anonymized scorecard, time summaries, the largest observed blocker, and one ranked follow-up. Run a separate fresh-save full-route timing pass against the 45–60 minute target once the chapter is accepted.
- **Acceptor** — reviewer (frank-bot) for the record and owners for the milestone.

## Gear-farming loop · Owner decision · Priority 6

- **Outcome** — The team agrees on where the player earns gear for two distinct builds and what source they can intentionally repeat.
- **Why** — Relics already come from fixed rewards, shops, and arena clears. Cleared halls stay empty. The spec calls for gear farming, and the missing decision is where the player can intentionally repeat a source and what that source can pay. [Relic placements](../../src/content/relicplacements.ts) · [Cleared halls](https://github.com/mojomast/pixelknight/pull/28)
- **Scope** — Compare one optional repeatable challenge with a capped reward against repeatable acquisition across fresh adventures with the current profile carry-over. A challenge puts experimentation inside one adventure and adds payout/save rules. Across-adventure farming reuses authored rooms and shops but pushes experimentation later. Recommend first outlining two obtainable builds with current gear, then prototyping a capped optional challenge if the playtest shows players want a build change before the ending.
- **Exclusions** — Currency separation, shrine-only respec, archetype carry-over rules, and the deferred New Game+ policy are existing decisions.
- **Acceptance checks** — The owner decision includes two example loadouts, when their first distinctive effect is reachable, how rewards are earned and capped, and what survives a quit, death, or next adventure. Each loadout has one observable behavior to prove in the same encounter.
- **Evidence to deliver** — Approved option and rationale, example reward and save cases, and one implementation card per chosen change.
- **Acceptor** — owners.

## Browser readiness · Improvement · Priority 6

- **Outcome** — The team has a reproducible device and recovery check for the opening and the full adventure.
- **Why** — The rendering budget was measured with a software rasterizer. Linux CI passed at the reviewed base. Local Windows review found path-related test failures, so a Windows contributor baseline needs its own evidence. [Rendering budget](./POST-BUDGET.md) · [Base CI run](https://github.com/mojomast/pixelknight/actions/runs/46968847167)
- **Scope** — Record normal-input browser runs on a representative integrated-graphics machine, including WebGPU and the existing WebGL2 fallback, keyboard, and a physical standard controller. Include quit/continue from a cleared and uncleared hall, one shrine revive, the end results after the gate fix, and observed frame times in the busiest tested room. Record the Windows test command, Node version, and first failing path if reproducible.
- **Exclusions** — Renderer tuning, platform expansion, and cross-platform test fixes have separate implementation cards.
- **Acceptance checks** — The report names build, device, browser, renderer, quality tier, inputs, and which steps passed, failed, or were blocked. It distinguishes save recovery and browser checks from automated test status. A failed or unverified device path has a named follow-up and an owner decision before release support is claimed.
- **Evidence to deliver** — Device matrix, per-step results, frame-time capture with room and quality settings, and commands/logs for any contributor-tooling gap.
- **Acceptor** — reviewer (frank-bot).

## Integration check

The first claim to put forward is **Sanctum gate**. The chapter route decision and results-screen review can proceed beside it. For code claims, use the repo’s test, build, and boundary checks and add the named regression. For the integrated slice, hand the pinned production build to the playtest and browser-readiness claimants. A reviewer checks the complete player journey and the owners decide whether to expand the chapter pattern across the rest of the adventure.
