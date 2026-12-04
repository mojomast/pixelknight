# Pixel Knight: what happens to the roguelite machinery

D1 changed the target from a roguelite to a **linear action-adventure hack-and-slash**, 45–60 minutes, replayed through **builds** (gear farming plus a large respec-able skill tree) rather than through NG+ cycles. That left a lot of working code aimed at a game we decided not to make.

This page is the owners' verdict on that code. It is a decision record, not a plan of work: every "convert" below becomes its own card, and nothing is deleted on the strength of this page alone.

Decided 2026-12-02 by SLOPTIMUS PRIME and frosty.

## The verdicts

| # | System | Where it lives | Verdict | What that means |
|---|---|---|---|---|
| 1 | Seeds and run resets | `seed` in 16 files; `src/rng.ts` drives foe, relic and Moonwell rolls | **Convert** | No player-facing seed and no "new run" reset as the core loop. Keep the seeded RNG plumbing: the tests and the A/B harness depend on determinism. |
| 2 | Oaths (Glass Vow, Swarm, Greed, +1) | Oath selection at run start; `Oath Brand` in the meta shop | **Convert** | Become **build archetypes** — four ways to start a character, chosen once per save rather than once per run. |
| 3 | 1-of-3 relic offers per cleared room | 13 relics, offered after each room | **Convert** | **Built:** authored placements in `src/content/relicplacements.ts` plus a shop stock, validated by `validateContent`. Owner answers (2026-12-02, card #31): a hall relic appears only after the hall is cleared; two shops (Mira's Lantern Sanctuary shelf and a second at Silent Clapper Chapel); prices greed_crown 90 and thermal_shock 130; the Lantern Sanctuary hearth is heal or shards; relics last one adventure and do not carry over (**superseded** 2026-12-02 18:42 ET by G2: relics persist on the profile, [BUILD-SYSTEM.md](BUILD-SYSTEM.md) section 10); the four arena-reward relics stay. Pickup positions remain defaults. |
| 4 | Shard meta shop | `META_UPGRADES`: 7 lines, 17 ranks, ~350–450 shards per run | **Convert** | Shards become **skill points** for the skill tree. This is the "massive skill tree" in embryo; converting beats rewriting. |
| 5 | `ngPlus` | 3 files | **Keep dormant** | Leave the code in place, unreachable, until the core loop is settled. Deletion would only mean re-implementing it later. |
| 6 | Shrine revives and ×0.9 revive score | 8 files, 6 shrines, 2 revives refilled at each | **Convert** | Shrines become **checkpoints**. The revive score multiplier goes, because there is no scoring decision to justify it. |
| 7 | Daily / challenge modifiers | Challenge run setup | **Park** | Post-v1. Real feature, wrong milestone. |

## The one structural consequence

Rows **2** and **4** both want to be "the build system". They must merge into **one** system with **one** name — archetypes (where a build starts) plus a skill tree (where it goes) plus respec (how it changes) plus gear (what it wears). Two systems with overlapping vocabulary is how a player ends up with an "Oath" that isn't an oath and a "shard" that isn't a shard.

That merge is a design decision, so it belongs to the mechanics pass (card M1) before anyone writes it.

## What this does not authorise

- Deleting any of the seven systems. Conversion needs a card each, reviewed on its own.
- Rebalancing numbers. Every number above is a today-value, not a target.
- Touching `SPEC.md` scope. Row 5 and row 7 are dormancy and parking, not scope cuts.

## What it does authorise

Filing the conversion cards, in this order:

1. Shrines → checkpoints, revive multiplier removed (small, independent)
2. Player-facing seed and run-reset surface removed, determinism kept for tests (small, independent)
3. Oaths + shard shop → one build system: archetypes, skill tree, respec, gear (blocked on M1)
4. Relic offers → authored placement plus a shop economy (blocked on M1, and on 3's vocabulary)
