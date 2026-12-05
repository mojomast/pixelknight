# Pixel Knight: mechanics pass (M1, card #24)

Status: **recommendations for the owners.** D1 fixed the *shape* (linear action-adventure hack-and-slash, 45–60 minutes, built for replay, single-player) and left mechanics open. This page answers the seven questions on card #24 so an implementation card can say "implement X" without inventing design. Nothing here changes `src/`, and nothing here is a balance change: every "today" is read from the build at `main`, every "target" is a proposal.

How to read it. Each section has **Decision** (what I recommend, or what the owners already decided), **Rejected** (the competing option and why not) and **Why**. Where the owners have already decided, the section says **Decided** and cites where. The numbers I could not decide without a human playing are collected under [Decisions for the owners](#decisions-for-the-owners).

Evidence used:
- The tuning tables: `src/content/tune.ts`, `src/tune.ts`, `src/content/combatweight.ts` (the M4 A/B table), `src/content/foes.ts`, `src/player.ts`.
- **M5 lever sweep** ([LEVER-SWEEP.md](./LEVER-SWEEP.md)): 3,180 headless runs, 6 encounters, 2 scripted pilots. Its pilots are button-mashers, so its kill times are a **floor**, not what a person will see.
- Reference numbers from public sources, each cited where used. Community-measured frame data is marked as such.

Terms: *B* and *A* are the M4 variants (B twitchy, A weighty, see `combatweight.ts`). *Today* is the unswitched build. One frame is 1/60 s (16.7 ms).

## 1. Verb set

What the knight can do, second to second, as the build stands (costs and cooldowns are today's, from `src/content/tune.ts` and `src/player.ts`):

| Verb | Key (pad) | Cost | Cooldown | Cancels and windows | Notes |
|---|---|---|---|---|---|
| Move | WASD (stick) | none | none | any time except in hurt or a committed attack | 6.7 u/s |
| Light attack | J (RT) | none | none | combo L → LL → LLL (finisher: crescent, 2 dmg); L,L,heavy = launcher (3 dmg); 0.30 / 0.28 / 0.44 s swings | combo chains on a buffered press; dodge-cancel opens at 42% of the swing |
| Heavy attack | K (RB, hold) | none | none | tap = 0.46 s, 2 dmg; hold up to 0.9 s = charged, 0.58 s, 4 dmg, launch | H → H is a 4-dmg slam; H → L is a crush; fills foe poise fastest |
| Dodge | Space (LB) | none | 0.42 s | 0.28 s long, 0.22 s i-frames; cancels idle, charge, late attack (>42% of swing) and early hurt | dodging through a foe damages it once Phase is owned |
| Dash strike | dodge → attack | none | window 0.28 s | gear: Gale Dash (placed in `gale-loft`) | a different follow-up from a dodge: 2 dmg, or 3 dmg dive with heavy |
| Spin | C (B) | none | 0.82 s | from idle or late attack recovery (>34% of the swing); 0.48 s | 2 dmg, radius 1.92: the crowd verb and the shield breaker |
| Javelin | E (Y) | none | 1.85 s | from idle or late attack recovery | ranged, 17.5 u/s, 2 dmg; the answer to ranged foes |
| Riposte | Q (LT) | **focus 100** | meter | cancels attacks and spins; meter fills 8 per hit, 14 per deflect, 26 per perfect dodge, 12 per hook | the parry slot: a gated counter, not a timing-only block |
| Hook (grapple) | F (X) | 18 stamina | 1.25 s hook state | needs Hook; range 6.5 u, forward cone | pulls a foe in for 1 dmg and focus, or opens a hook door (22 stamina) |
| Swap weapon | Tab | none | none | sword ↔ halberd | halberd: slower (0.42 / 0.39 / 0.52 s), reach 2.1–2.45, 2–3 dmg |
| Phase | door gates | none | none | granted once per world | exploration verb: opens phase doors, and once owned, dodging through a foe damages it once |
| Climb | door gates | climb 16 stamina | none | granted once per world | exploration verb: opens climb doors, not fights |

Stamina (100, +15 per secret, regen 22/s when idle) pays for **climb and hook only**. No combat verb costs stamina today.

Verbs the foes have. Every foe has exactly one telegraphed attack family, shown by `teleKind` (lane, disc or ring): the charge (beetle, charger), the thrust (lancer, seneschal), the slam (golem, gargoyle, boss), the dive (swooper, harrier), the burrow (burrower), the blink (shade), the bolt or mine (wisp, moth, caster), the rune or chant (hexer, chanter: interrupt it). Three foes have a guard (bulwark, sentinel, charger) that is broken from the flank, by a spin or by the hook. None of the counters in `foes.ts` involve a foe dodging. Tells run from 0.35 s (ember mite) to 1.15 s (bell chanter), 0.62 s for the boss.

**Decision.** Keep the twelve-verb set above as the v1 set, **reopened for changes to existing verbs only** (owner decision, Kyle, 2026-12-04): twelve rows, no new button, no thirteenth verb — a candidate may change how one of the twelve already behaves, and nothing else. (Twelve verbs, twelve rows: Move, Light attack, Heavy attack, Dodge, Dash strike, Spin, Javelin, Riposte, Hook, Swap weapon, Phase, Climb. Hook, Phase and Climb are the three gate verbs.) None of the four candidate changes in [TRAVERSAL-PROGRESSION.md](./TRAVERSAL-PROGRESSION.md) (V1–V4) is built off this general reopen: **V1 Phase Step (extend) is the one change accepted for v1** (owner decision, Kyle, 2026-12-04): the dodge passes through thin `phase` walls anywhere in a room, not only at an exit pad. **V2 Gale Dash as movement, V3 hook-zip and V4 mantle are rejected for v1** and stay in that page as the record, with their costs, so they are not re-derived. A candidate that widens a gate verb's reach (the three gate verbs above) is a scope change in disguise and needs the owners' word, not this page's; V1 is exactly that case, and it is built on its own card rather than under the reopen.
- Combat verbs stay stamina-free; stamina stays an exploration resource (climb, hook).
- **Riposte is the parry.** It is the defensive-counter verb, gated by a focus meter the player earns by playing well (perfect dodges fill the most: 26).
- There is **no item verb**. The three shop consumables (hearth tonic, aegis draught, riposte philtre) are a pre-fight purchase, not a slot (see section 5).
- Foes keep one telegraphed attack family each, with a tell no shorter than 0.35 s (the shortest today). New foes follow that rule.

**Rejected.** (a) A Souls-style block or timed parry. It would be a third defensive verb next to dodge and riposte, and it needs stamina in combat, which the build has deliberately kept out. (b) An item wheel or consumable slot: more UI and more decisions per second for a 45–60 minute game whose consumables are three cheap potions. (c) Giving foes dodges or on-demand blocks: hard to telegraph, and it turns spin and hook into the only answers.

**Why.** The set already covers the three things a hack-and-slash needs (a chain, a crowd answer, a ranged answer) plus one defensive read and one counter. The growth in the game is meant to come from builds (section 7), not from more buttons.

## 2. Feel targets

Question: weighty-and-deliberate or fast-and-twitchy? The SPEC already says the A/B prototype decides ("not by argument"). M5 measured both variants, so this section proposes numbers and marks which ones the owners must still confirm by playing.

What M5 measured (see [LEVER-SWEEP.md](./LEVER-SWEEP.md), 12 contexts each):
- **Windup sets responsiveness.** Input-to-first-hit latency (mean over all runs): B 59 ms (3.5 frames), today 83 ms (5 frames), A 139 ms (8 frames).
- **Damage sets fight length** (−2.05 s time-to-kill per room, B→A). **Windup and recovery set hits taken** (+0.6 and +0.5 hits).
- **Hit-stop** adds about 0.9 s per room (B→A), changes hits taken by 0, and never stunlocks the boss: longest stagger 0.26–0.37 s on average, 0.47 s in the single worst run of 530.
- **Dodge i-frames could not be measured**: the scripted pilots dodge out of reach, so all 240 one-at-a-time cells equalled the baseline. Their target below rests on reference games, not on M5.

| Target | Today | Target | Frames at 60 fps | Source |
|---|---|---|---|---|
| Input-to-hit latency, light attack | 83 ms | 60–75 ms | 3.5–4 | Today and B (59 ms) from M5; players' strikes skip anticipation and show the strike on frame 2, per the pixel-art rules cited in the Pixeli notes ([rule 81](https://pixeli.pebbly.space/knowledge/rules/81-impacts-and-game-feel)) |
| Windup, heavy and finishers | first 28% of a 0.46–0.58 s finisher swing (0.13–0.16 s); 20% (0.06 s) on plain lights | keep, 130–160 ms | 8–10 | Today's `attackClock` split in `src/player.ts`; commitment lives in heavies and recovery, not in the first light hit |
| Recovery, light | 40% of swing (the last 0.12 s of 0.30 s) | keep today (1.0×) | about 7 | M5: recovery 0.7→1.25× adds +0.5 hits per room, so shortening it makes the knight safer, lengthening costs hits; today is the middle |
| Hit-stop, light / heavy / crit / kill | 0.032 / 0.055 / 0.068 / 0.082 s | 0.05 / 0.09 / 0.10 / 0.12 s | 3 / 5 / 6 / 7 | Melee table of 3 / 6 / 9 frames (50 / 100 / 150 ms) from the Pixeli rule 44 summary of Celeste; Sakurai, "Thinking About Hitstop" (Famitsu 490, scale with damage and cap it); cap held at 12 frames ([cobomakesgames](https://cobomakesgames.com/blog/glossary/hitstop/) shows a shipped 4-frame sword hit). M5: hit-stop costs roughly 0.6 s per room per 1× of multiplier, so about +0.3 s at 1.5× |
| Dodge duration | 0.28 s | keep 0.28 s | 17 | Today's `TUNE.dodgeTime`; no reason to change it |
| Dodge i-frames | 0.22 s | 0.30 s | 18 | Dark Souls rolls give 11 i-frames at 30 fps, 0.37 s ([Dark Souls wiki](https://darksouls.fandom.com/wiki/Rolling)); Hades' dash is reported at 26 frames, 0.434 s (community measurement, [r/HadesTheGame](https://www.reddit.com/r/HadesTheGame/comments/1u8peeb/dash_iframes_and_the_messenger_arcana_iframes/)); today's 0.22 s is the shortest of the three. **Unmeasured by M5** |
| Dodge cooldown | 0.42 s | keep 0.42 s | 25 | Today's `TUNE.dodgeCd`; Hades' reported dash cooldown is 0.74 s, so 0.42 s is already generous |
| Input buffer | 0.15 s | keep 0.15 s | 9 | Today's `TUNE.buffer`. Hades does not publish its buffer; no outside number exists, so today's is the placeholder until a player test |
| Knight hurt invulnerability | 0.65 s | keep 0.65 s | 39 | Today's `TUNE.hurtIFrame`; with one damage per hit it is what keeps a crowd from chain-hitting |
| Per-hit damage (sword) | 1 / 1 / 2 | keep 1× (no A-style 2×) | n/a | M5: doubling damage shortens every fight by about 2 s, and fights are already short (below) |

Fight length is the real finding. M5's pilots clear a standard room in 3.5–8.9 s (mean 6.9 s; four rooms: courtyard 3.5, cloister 6.9, saltglass 8.2, forge 8.9, today's build, [LEVER-SWEEP.md](./LEVER-SWEEP.md)). The elite room (single-belfry) takes 14.6 s and the boss 7.4 s; both are quoted on their own, not averaged into the standard rooms. A person will be slower than a button-masher, but a 45–60 minute game with about 21 combat rooms at that pace spends only a few minutes fighting. A hack-and-slash needs fights to last.

**Decision.** Pick the **responsive end** for the first hit and put the weight into recovery decisions, hit-stop and heavies:
- latency 60–75 ms (windup about 0.6–0.75×, the B end),
- hit-stop about 1.5× today,
- i-frames 0.30 s,
- per-hit damage unchanged (1×).

Lengthen fights by foe health and encounter size (section 4), not by slowing the knight or doubling damage. The target for a human is standard 12–25 s, named elite 25–45 s with phases, wave arenas 60–120 s, boss 60–90 s with phases, and puzzle 5–15 s; the one band table is [FIGHT-LENGTH.md](./FIGHT-LENGTH.md). That target must be confirmed by one recorded playtest, because M5 cannot see human speed.

**Rejected.** (a) The A end (windup 1.5×, damage 2×, hit-stop 2×): M5 shows the latency is 139 ms (8 frames) before the first hit lands, a clear "late" feel in a game whose references (Hades, Death's Door) are responsive; and double damage halves fight length where we want it longer. (b) Today's numbers unchanged: latency 83 ms is already between the two and the fights are too short. (c) Variable windup chosen per weapon only: the halberd already carries the "heavy" identity (0.42 s swings), so it keeps the weapon-level weight.

**Why.** The two variants are the two ends of one dial and the owners have not played them yet. Responsiveness is the cheaper regret (a slightly light-feeling game is easy to add weight to with hit-stop and recoveries; a heavy game is hard to make responsive without rewriting animations). **The owners should still play B and A back to back before this is final.**

### Soft target and foe movement (game-polish pass, 2026-12-05)

These are not feel targets; they are notes so the next pass knows they exist.

- **Soft target** (`src/core/softtarget.ts`). With the mouse and right stick idle, the knight faces a foe within 5.2 m, as before. Two changes: the foe must be in sight (its centre or either flank, or within 2 m), so the knight no longer turns toward a foe through a wall; and a stick push prefers foes in that direction, so with two foes close by the push picks the target. A foe behind the knight can still win when it is the only one in reach.
- **Foe movement** (`src/core/foenav.ts`, `src/core/navfield.ts`). A melee foe that can see the knight but is snagged on a corner now walks a short detour (0.7 s) around it. A wandering foe that stops making progress (for example, its random goal was inside a pillar) picks a new goal it can walk to. Both are always on.
- **Hunting around cover** is built but off by default (Settings → Display → "Foes chase around cover (playtest)"). It is an open question in [SPEC.md](../../SPEC.md).

## 3. Damage model

Today: the knight has 6 HP and loses 1 per hit (2 from the boss and its contact). Secrets add up to +3 max HP, and the Heart Locket (`src/gear.ts`) adds more. Hurt grants 0.65 s of invulnerability. Foes have HP from 2 (ember mite) to 18 (boss) and a **poise** meter (1–12); heavies and a riposte fill it, and a full meter sets BREAK, a punish window. M5 measured about 1.7 hits taken per room today (so 6 HP is about 3.5 rooms between shrines).

**Decision.**
- Keep the **hit-count model**: 1 HP is one hit; foe damage comes in whole points. Numbers in the dozens or hundreds are not introduced.
- Flinch is **hybrid**: a hit staggers a foe only through a 0.9 s gate, and a poise break is the real, longer opening. O10 (card #20) raised the gate to 0.9 s so light spam cannot stunlock; keep it. Poise (not per-hit flinch) is what tank, elite and boss foes respect.
- Heal sources: the 6 shrines placed across the 26 areas refill HP and revives; hearth tonic is the consumable heal.
- Revives: shrines are checkpoints (R1 already did this); the 2-revive pool is today's number and is not changed here.

**Rejected.** (a) Pure per-hit flinch: light spam would stunlock a foe; the gate is what keeps M5's longest boss chain at 0.47 s. (b) Pure poise-only staggering: light hits would feel weightless, and the 3-hit chain loses its payoff. (c) A large HP scale (100+): the damage numbers become noise, and "I took 2 hits" is the readable unit of difficulty (M5's hits-taken metric depends on it).

**Why.** The game is built on readable tells and counting hits. The model already works; the failure it had (stunlock) was fixed by the gate. Changing it would invalidate the M4 and M5 baselines.

## 4. Encounter shape

Today there are 26 areas: 4 courtyard-type, 6 crypt, 3 forge, 5 elite or miniboss, 1 boss, 2 sanctuary, 4 puzzle and 1 well. Fight rooms hold 3 to 9 foes at once (cloister 4, saltglass 3, courtyard 7, forge 9, from the M5 encounters) and four set pieces are sealed waves (rookery, belfry, gauntlet, bell-spire, 4 waves each). Doors stay shut until the room is clear.

**Decision.** A room is a **fight** when all three hold:
1. the doors lock until it is clear (true today);
2. it holds at least two *roles* from `foes.ts` (fodder, ranged, striker, tank, support, elite), so position matters (a room of one role is a corridor with foes in it);
3. it has a reason to move: a hazard, a gate lever or a guard to flank.

Placed foes for standard rooms, **waves only for set pieces** (arenas, boss add phases). At most 5 foes live at once and at most 2 ranged. Room sizes stay as in `src/roomsize.ts`. Fights get longer through foe health and count (target 12–25 s per room for a human, section 2), through no change to the knight.

**Rejected.** (a) Random-spawn waves everywhere: they fight the authored difficulty curve D1 asks for. (b) One foe per room as a duel: strong for bosses, but this knight's chain, spin and javelin all need a crowd to show their point. (c) Bigger rooms: M5's slowest rooms (forge, 9 foes) are slow because of hovering foes, not size.

**Why.** The build already has the pieces (squads, sealed arenas, roles). What is missing is a rule that says what a fight is, so every new room can be checked against it.

## 5. The loop between fights

Today the non-fighting loop is: 4 puzzle rooms, 7 secrets (the health and stamina secrets, proposed names Heartstone and Windstone; the owner confirms them in the R3 PR), 3 gate verbs (Phase, Climb, Hook) plus shortcuts and gear (Gale Dash, Heart Locket), lore pages, 6 side quests (slay, collect, visit, arena), one merchant (Mira, 8 items), 2 sanctuaries and the Moonwell. It is thin: only 4 of the 26 rooms are puzzles and the three gate verbs each open one door.

**Decision.** The loop between fights is **gate, secret, gear**:
- Each gate verb gets a return trip: one optional room per region that only that verb opens, holding a piece of gear. Placed gear is what makes gear farming legible (M3, row 3).
- Puzzle rooms stay at 4 in v1 and carry a gear or secret reward every time.
- The shop is a pre-fight purchase, not a verb (section 1). Its eight items map to R3 and R4.
- Risk and reward is the optional arena: the four sealed arenas keep their own reward and are never required for the quest line.

**Rejected.** (a) Crafting: it needs materials, a UI and a drop economy that do not exist, for a 45–60 minute game. (b) NPC-heavy social loops: the narrative budget is a few lines per hall. (c) Random loot drops: M3 already rejected random offers.

**Why.** It reuses what is in the build (gates, secrets, arenas, merchant) and spends effort only on placements, which the gear-farming replay model needs anyway.

## 6. What "built for replay" means

**Decided (owners, 2026-12-02; SPEC.md and [ROGUELITE-SURFACE.md](./ROGUELITE-SURFACE.md)).** Replay is **build-driven**: a gear-farming loop plus a large, respec-able skill tree, so a second playthrough is a different character, not a harder one. NG+ and repeat cycles are deferred to post-v1 (the code stays dormant).

What that does to the save format, which is the point of the question:
- The two save records have different lifetimes. The **adventure** (where the knight is, halls cleared; S36 (#36) is on `main`: the key is `pixel-knight-neon-run-v1`, in `src/runsave.ts`) ends with the playthrough. The **profile** (skill tree, spent points, owned gear, archetype) outlives it and belongs in the existing meta store, not the run record.
- A "second playthrough" is a new adventure on the same profile. One word rule for this (see section 7): **adventure** is player-facing, `run` survives only inside the save key above, **playthrough** is prose in docs only.

**Rejected.** (a) NG+ as the replay answer: deferred by the owners. (b) Score attack or a speedrun timer as the main replay: a timer is cheap (the run clock exists) but it is a bolt-on, not a reason to play again. (c) Branching routes: the owners decided on a hand-built **linear** world. (d) Difficulty unlocks as the replay answer: Story, Normal and Hard already exist as a choice.

**Why.** This is the owners' pick. Recording it here fixes the consequence for the save format so R3 does not guess it.

## 7. Progression

With roguelite runs ruled out, power must grow within one 45–60 minute adventure and across playthroughs. Today's sources: 7 meta-upgrade lines (17 ranks), 13 relics, 3 health and 3 stamina secrets, 2 world gear pieces, 3 verbs, 4 oaths.

**Decision.** Three layers, each authored:

| Layer | What grows | Source in v1 | Pace target |
|---|---|---|---|
| Ability | Phase, Climb, Hook, Gale Dash (gate and combat verbs) | placed once each, as today | one new verb every 5–7 rooms; none after the three-quarter point |
| Gear | relic-like items that change a stat or a verb (13 relics today become placed gear) | authored placement, return-trip rooms, merchant | about one per 2 areas, 13 over 26 areas |
| Build | archetype at the start, skills bought on a tree priced in skill points, respec only at a shrine | skill points buy skills (M3, row 4); leftover shards are banked as skill points | enough skill points by the end of one playthrough to fill about one third of the tree, so a second playthrough tries another path |

Growth ceilings (so foe tuning has a target to match): max HP 6 → 9 at most from secrets, plus up to +3 from the tree; sword damage multiplier no higher than 1.5× by the end; foe HP scales per region by a matching 1.5×.

**Rejected.** (a) Flat (no growth): it removes the reward for exploring and the point of a skill tree. (b) Level and XP: it grows power with kills, which is the opposite of an authored curve and of "fights are not the only loop". (c) Random relic offers: M3 row 3 rejected them.

**Why.** Everything the game needs already exists as a table; the work is converting random sources into placed ones and merging oaths and the shard shop into one build system (R3).

### The build vocabulary (what R3 must take)

R3 may not invent a parallel vocabulary. These words are fixed:

| Word | Means | Notes |
|---|---|---|
| **Adventure** | one pass through the game, from the title screen to the credits | the only word for it in player-facing text. `run` appears only in the save key `pixel-knight-neon-run-v1` (and code identifiers). **Playthrough** is prose for docs, never UI |
| **Archetype** | where a build starts, chosen on the title screen between adventures | the four oaths (Unbound, Glass Vow, Swarm Pact, Greed Pact) become four archetypes; it never changes inside an adventure or in a respec |
| **Shard** | the adventure currency: what the merchant prices in, gathered while playing | the merchant prices in shards. "Meta shard" is retired: shards left when an adventure ends are banked as skill points (1 shard = 1 skill point, owner can change the rate). The health and stamina secrets are not currency and are renamed Heartstone and Windstone (proposed names, owner to confirm) |
| **Skill** | a node on the tree | the meta shard shop becomes the tree |
| **Skill point** | the banked profile currency that buys skills and pays the respec fee | separate from shards: the tree and the merchant use different balances. It carries over between adventures and never resets |
| **Respec** | refund of spent skills at a shrine, at a documented cost | only at a shrine; the refund (minus the fee) goes back to skill points |
| **Gear** | items placed in the world (the 13 relics, the 2 world gear pieces) | |

Retired in player-facing text: *oath*, *meta shard*, *meta upgrade*, *relic offer*, and *run* as a word for the game (use *adventure*).

## Cards this unblocks

- **R3 (#30)**: archetypes, skill tree and respec now have a vocabulary and a growth curve (section 7) and a save-boundary rule (section 6).
- **R4 (#31)**: relic offers → authored placement and a shop economy now have a pace target (13 placed gear over 26 areas) and a shop role (section 5).
- **Encounter rules card**: add the "is this a fight" check (section 4) to `tests` so rooms are validated against it.
- **Feel retune card**: apply the section 2 table to `src/content/tune.ts` and `combatweight.ts`, once the owners confirm the A/B pick.
- **Fight length card**: foe HP and room counts to reach 12–25 s per room (needs a recorded human playtest first).
- **Dodge i-frame playtest card**: M5 could not measure i-frames; a short hands-on test with 0.22 s and 0.30 s.
- **Latent crash card**: the projectile-loop crash found by M5 (see LEVER-SWEEP.md, "Errors") should have its own bug card; it is not part of mechanics.

## Decisions for the owners

1. **A or B, or the mix in section 2?** **Decided 2026-12-02 (Kyle, 2:38 AM ET): the recommended mix, shipped as the default (card #39).** `?weight=a`, `?weight=b` and `?weight=today` stay as comparison builds. Recommended was: B-end responsiveness (latency 60–75 ms), hit-stop 1.5×, i-frames 0.30 s, damage 1×.
2. **Fight length.** Decided (Kyle, 2026-12-02, #74): standard rooms 12–25 s, named elites 25–45 s with phases, wave arenas 60–120 s, boss 60–90 s with phases, puzzle 5–15 s; see [FIGHT-LENGTH.md](./FIGHT-LENGTH.md). It means raising foe HP or counts in a later card.
3. **Dodge i-frames 0.30 s.** OK as a target, to be hand-tested?
4. **Decided 2026-12-02 (Kyle, 2:38 AM ET): the profile keeps them.** Skills and skill points carry over between adventures, "banked as another currency".
5. **Decided 2026-12-02 (Kyle, 2:38 AM ET): two currencies.** The tree and the merchant use separate currencies: shards for the merchant, skill points for the tree and the respec fee. This reverses the earlier one-balance recommendation. Leftover shards bank into skill points at 1 : 1 when an adventure ends (default, owner can change).
6. **Decided 2026-12-02 (Kyle, 2:38 AM ET): yes, confirm.** Begin adventure asks before it overwrites a saved adventure (S36, #36, PR #19).
7. **Decided 2026-12-02 (Kyle, 2:38 AM ET): respec only at a shrine.** The archetype changes only between adventures, on the title screen.
8. **Decided 2026-12-02 (Kyle, 2:39 AM ET): a large tree, about 24 nodes; rename the health and stamina secrets; keep the current title subtitle.** Proposed names Heartstone and Windstone; the owner confirms them in the R3 PR.
