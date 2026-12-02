# Pixel Knight: mechanics spec (M1)

Card #24. Status: **draft for review by frank-bot, then the owners**. Decisions here are recommendations until the owners accept them. Nothing in this file changes `SPEC.md` scope. It is a document, not a change: no `src/` file was touched.

Fixed inputs, not reopened here: linear action-adventure hack-and-slash, 45–60 minutes to first completion, replay through builds (gear farming plus a large respec-able skill tree), single-player, NG+ and co-op deferred, playtest deferred ([SPEC.md](../../SPEC.md), [ROGUELITE-SURFACE.md](./ROGUELITE-SURFACE.md)).

## How to read this

- **Today** = a number or behaviour in the current build, with the file it comes from.
- **Target** = what we recommend. A target is only a number if a source sits next to it.
- **Rejected** = the option we considered and why it lost.
- **Pending M4** = depends on the combat-weight A/B (card #27). Section 2 defines the protocol, not the verdict.

## 0. Vocabulary (each idea named once)

| Word | Means | Replaces |
|---|---|---|
| **Archetype** | Where a build starts. Chosen once per save, not per run. | Oath |
| **Skill point** | The currency the skill tree spends. | Shard (the meta kind) |
| **Skill tree** | Where a build goes. Large, respec-able. | `META_UPGRADES` |
| **Respec** | How a build changes: refund every point at a shrine, free, any time you are at one. | n/a |
| **Gear** | What a build wears. Weapons, trinkets and relics, found at fixed places. | Relic offers |
| **Checkpoint** | A shrine you can return to after death. | Shrine revive |
| **Fight room** | A room that locks until its foes are down. | n/a |
| **Verb** | Something the knight can do. | n/a |

Rule: a second word for any of these is a defect in whatever card introduced it.

## 1. Verb set

### Decision

| Verb | Cost | Cooldown / limit | Cancel windows | Source |
|---|---|---|---|---|
| Move | free | none | n/a | `TUNE.playerSpeed` 6.7 (`src/content/tune.ts`) |
| Light | 0 stamina | chain of three (L, LL, LLL) | next press buffered 0.15 s; dodge cancels after 42 % of the swing (`canCancelToDodge`) | `TUNE.buffer`, `profileFor` in `src/player.ts` |
| Heavy | 0 stamina | hold up to 0.9 s; charged at 0.28 s | dodge cancels the charge (`canCancelToDodge`) | `p.chargeT` in `src/player.ts` |
| Dodge | 0 stamina | 0.42 s | cancels idle, charge, a swing after 42 % of its length, and hurt after 0.08 s (`canCancelToDodge`) | `dodgeCd` 0.42 |
| Spin | focus meter | 0.82 s | none | `spinCd` |
| Javelin | focus meter | 1.85 s | from idle or late light recovery | `javelinCd` |
| Riposte | focus meter | meter-gated | after a perfect counter | `castRiposte` in `src/game.ts` |
| Block / parry | **cut** | n/a | n/a | see below |
| Grapple | free | gate verb, not a combat verb | n/a | `castGrapple` |
| Dash | free | gate verb (Phase Step), also a dash-strike opener | n/a | `dashStrikeWindow` 0.28 |
| Item | **cut for v1** | n/a | n/a | see below |

**Enemy verbs** (what foes also have): charge, slash, slam, cast, nova, blink, mine, bash, chant, thrust, yank, hex, dive, beam, burrow (`teleKind` in `src/enemy.ts`). Every one has a telegraph. Foes do **not** dodge, block or grapple, except the Bulwark's frontal shield (`flank the shield or break it with a spin`, `src/content/foes.ts`).

### Why these, and what lost

- **Keep dodge as the defensive verb; cut block/parry.** Reference: Hades and Death's Door both give one primary defensive verb with i-frames. The build already has Riposte as the reward for reading an attack, so a second defensive verb splits the same decision in two. *Rejected: add a held block.* It would need a stamina cost, a guard-break rule and a new animation set for every foe, and nothing in the 45–60 minute length needs it.
- **Cut the consumable item verb for v1.** Reference: Tunic needs item slots because its verbs live there; ours live in the gate verbs. *Rejected: a potion or bomb slot.* A fourth input competes for the same thumb as dodge (see the open gamepad-layout question in SPEC.md) and adds a UI surface the owners have not asked for. Revisit once gear exists.
- **Keep Spin and Javelin as focus-meter spenders,** not stamina spenders. They already run on `riposteGauge` / `focusDrill`. *Rejected: a second stamina bar for them.* The player already tracks `stamina` (22/s regen, `src/player.ts`); two bars of the same kind would be one too many.
- **Grapple and Phase Step stay gate verbs that also have one combat use each** (hook pulls, dash-strike), rather than becoming free-use combat tools. Each is already tied to a lock-and-key door (`src/content/areas.ts`).

## 2. Feel targets

### Protocol (this card's job; the verdict is M4's)

M4 (card #27) ships two variants behind `?weight=a|b` and a measurement script (`npm run measure:weight`, `scripts/measure-weight.mjs`).

- **Two variants:** A (weighty) and B (twitchy), both defined as multipliers on today's numbers in `src/content/combatweight.ts`.
  - A: windup ×1.5, recovery ×1.25, hit-stop ×2, i-frames ×0.7, damage ×2.
  - B: windup ×0.6, recovery ×0.7, hit-stop ×0.5, i-frames ×1.4, damage ×1.
- **Held constant:** the room, the foe set, the seed, the knight's HP (`playerHp` 6), the foes' telegraph lengths, move speed, and the input cadence (the scripted light press every N frames, `ENCOUNTER` in `tests/harness/weight-encounter.mjs`).
- **What settles it** (all three, in this order of weight):
  1. **Survivability under the same encounter:** hearts lost to clear the fixed room, measured by `measure-weight.mjs`.
  2. **Time to clear:** seconds from first contact to last foe down, same script.
  3. **A recorded verdict** from at least two human players per variant, back to back, one sentence each ("weighty / twitchy / neither"). Per the owners' D1 decision the measurements inform the verdict but a person decides it.
- **Tie-break:** the variant with fewer hearts lost wins if time to clear differs by under 15 %. The 15 % is a placeholder threshold, to be replaced by M4's measured run-to-run spread.
- **The winner is recorded once**, as the new defaults in `src/content/combatweight.ts` and in the table below.

### Today (the numbers every target is measured against)

| Quantity | Today | Source |
|---|---|---|
| Light strike duration | 0.30 / 0.28 / 0.44 s (L, LL, LLL) | `profileFor` in `src/player.ts` |
| Heavy strike duration | 0.46 s (H), 0.56 s (HH), 0.58 s charged | same |
| Active frames | 20–60 % of the swing (30–70 % for finishers) | `startFrac` / `endFrac` in `src/player.ts` |
| Hit-stop | light 0.032, heavy 0.055, crit 0.068, kill 0.082, hurt 0.06 s | `TUNE` |
| Dodge | 0.28 s long, 0.22 s invulnerable, 0.42 s cooldown | `TUNE.dodgeTime`, `dodgeIFrame`, `dodgeCd` |
| Input buffer | 0.15 s | `TUNE.buffer` |
| Hurt invulnerability | 0.65 s | `TUNE.hurtIFrame` |
| Foe telegraph | 0.35 s (mite) to 1.15 s (chanter); 0.42–0.7 s for the common foes | `teleSeconds` in `src/content/foes.ts` |

### Targets (provisional, **pending M4**)

These hold whichever variant wins. They are limits, not the final numbers.

| Target | Value | Source |
|---|---|---|
| Hit-stop, ordinary hit | 2–4 frames at 60 fps (0.033–0.067 s) | the existing comment in `src/content/tune.ts` cites Dead Cells and Hades at 1–4 frames; today's light value (0.032 s ≈ 2 frames) already sits there |
| Dodge i-frames | at least 0.15 s | the shortest value either variant reaches: A is 0.22 × 0.7 = 0.154 s (derived from `combatweight.ts`) |
| Input buffer | 0.15 s | keep today's value; no variant changes it |
| Foe telegraph floor | 0.35 s | the shortest tell in the bestiary today (Ember Mite); nothing should be shorter |
| Light attack windup + active + recovery | pending M4 | A and B give 0.45× to 1.5× windups: variants span the answer |

**Rejected: choosing the weight by argument.** The owners already decided this in SPEC.md ("not by argument"). This document does not pick a side.

## 3. Damage model

### Decision

- **HP scale: 6 hearts at the start; foe hits cost 1** (slams cost 2). Today: `playerHp: 6` in `src/content/tune.ts`; damage 1 at `src/game.ts:3001` and `:3037`, damage 2 for the slam at `src/game.ts:2792`. Heart pickups and the Heart Locket raise the cap.
- **Why hearts and not a bar:** the HUD already draws hearts and the art reads as Zelda-like (Link's Awakening is on the reference list). *Rejected: a percentage health bar,* because it hides the "one hit is one decision" rule that makes telegraphs fair.
- **Contact damage: foes deal damage only on their attack frames, never by touching.** Source: the bestiary's counters all describe reading an attack (`src/content/foes.ts`). *Rejected: touch damage,* because it punishes standing still next to a fodder foe and the fodder foes (skeleton, mite) already attack.
- **Stagger: per-poise-break, not per-hit.** Today foes have a `poise` pool; heavies and a riposte fill it; a full meter sets `broken` for a punish window (`strikeEnemy`, `src/enemy.ts`). O10 added a 0.9 s flinch gate as a fix. Keep poise as the model. *Rejected: per-hit flinch,* because without a gate it stun-locks (the bug O10 fixed) and the flinch gate is a patch, not a model.
- **Foe HP scale:** fodder 2–3 HP, strikers 4–5, tanks 7–8, elites 14–16, boss 18 (`BESTIARY`, `src/content/foes.ts`). A light does 1 damage and a finisher 2–4, so fodder die in 2–3 light hits. These stay as today's values; rebalancing belongs to the cards after M4.

## 4. Encounter shape

### Decision

- **How many foes at once: 3–5 in an ordinary fight, 1 elite plus 2 support in a set piece.** Source: the existing squads, for example one crystal room spawns two skeletons, a wisp and a hexer (`src/rooms.ts` lines 733–737), and mite packs are 3–5 (`spawnMitePack`). Peak simultaneous threat is bounded by the telegraph floor: five foes with 0.5 s tells can overlap.
- **Placed, not wave-based,** for ordinary rooms; **waves only for sealed arena set pieces** (`src/setpieces.ts`). Reference: Death's Door places foes; Hades uses waves because it is a roguelite, which D1 ruled out. *Rejected: waves everywhere,* because they turn exploration rooms into score arenas.
- **Arena size:** keep `normal` / `large` / `grand` (`AreaDef.size`). A fight room must be at least `large` once it holds an elite. No new number here: this is a rule, not a measurement.
- **What makes a room a fight, not a corridor with foes in it:** a fight room (1) locks its doors until the foes are down, (2) mixes at least two roles from `FoeRole` (for example a tank plus a ranged), and (3) has one landmark to fight around (a pillar, a brazier, a hazard). A room that fails the three is a corridor.
- **Elite and boss rooms follow the same rule with one change:** one big foe and its adds, with the telegraph tell never below 0.55 s for the big foe (`seneschal` 0.62, `harrier` 0.72, `boss` 0.62 today).

## 5. The loop between fights

### Decision

The loop has four non-combat beats. All four already exist; this card names the order.

1. **Lock and key:** three gate verbs (Phase Step, Rook Climb, Hook) open doors on the critical path and optional wings (`src/content/areas.ts`).
2. **Secrets:** each optional wing has a secret that gives a health or stamina shard (`AreaDef.secret`).
3. **People:** a merchant and six side quests (`src/sidequests.ts`, `src/shop.ts`). Their rewards are skill points and gear, with no new currency (see section 7).
4. **Rest:** shrines as checkpoints, and a campfire sanctuary that heals (`src/content/areas.ts`).

*Rejected: adding crafting.* It would add an inventory and recipe system with no owner decision behind it, and gear farming already gives the loop a reason to revisit rooms.

Currently 8 layouts deep and thin, as the card says. The fix is not more beats; it is **one non-combat beat per region guaranteed** (a key, a secret or a person), checked by the same audit that checks reachability (`auditReachability()` in `tests/pk-region.test.mjs`).

## 6. What "built for replay" means

### Decision: **unlockable difficulty tiers**

Pick one. Source of the option: `DIFFICULTIES` in `src/content/difficulties.ts` already has `story` / `normal` / `hard`, each scaling foe HP, foe damage, telegraph length and healing, and `Difficulty.teleScale` is already honoured by `updateEnemy`.

Plan: completing the game once unlocks a harder tier that is applied to the **same authored world** with the player's **existing build intact**. A second run is then a different build against harder foes, which is what the owners' replay definition asks for ("a different character rather than a harder one" is satisfied by the build; the tier gives the build something to be tested against).

Save-format consequence: **one new field**, the highest tier unlocked, added to the save that holds `difficulty` today (`CodexSave`, `src/storyflow.ts`). Nothing else changes.

Rejected, with reasons:

- **NG+ / repeat cycles.** Deferred by the owners (2026-12-02).
- **Score attack.** The score system leans on the combo multiplier and the revive score the owners are removing, so it would have to be rebuilt first.
- **Speedrun timer.** `bestTime` already exists in the codex, so a timer is free; but it does not make a second run a different character, so it is a bonus, not the answer.
- **Branching routes.** The area graph is a hand-built lock-and-key chain; a branch is a new region of content, which belongs to the content lead and not to a mechanics card.

## 7. Progression

### Decision: **a skill tree with gear, flat otherwise**

Power grows over 45–60 minutes through three sources, in this order of impact:

1. **Skill points** from fights and secrets, spent on a skill tree at shrines. This is the converted shard shop (`META_UPGRADES`: 7 lines, 17 ranks today, [ROGUELITE-SURFACE.md](./ROGUELITE-SURFACE.md) row 4).
2. **Gear** placed by hand: the Gale Dash and Heart Locket pattern in `src/gear.ts` (`GEAR_PLACEMENTS`) generalised to weapons, trinkets and relics. This is the converted relic-offer system (row 3).
3. **Ability unlocks** from the three gate verbs. These are the only progression that opens *space*, not just power.

Archetypes (the converted oaths) decide the **starting** point only: four ways to begin a build, chosen at save creation, each a different first set of skill-tree nodes plus a starting weapon stance (`sword` or `halberd`, `src/tune.ts`).

Respec is free at a shrine. *Rejected: a paid respec,* because the owners' replay definition depends on trying a different build, and a fee turns that into a grind.

*Rejected: flat progression with no tree.* It fails the owners' decision that replay is build-driven. *Rejected: unlimited ability unlocks,* because three gate verbs is already the lock-and-key budget the 26-area region is built on.

## 8. Cards this unblocks

| Card | Why it was waiting |
|---|---|
| **R3** (#30) | Needs the build-system vocabulary in section 0 (archetype, skill point, skill tree, respec, gear) and the progression order in section 7. |
| **R1** (#28), **R2** (#29) | Not blocked by this document. R1 uses the "checkpoint" word defined here. |
| A future skill-tree card | Needs the three sources and the free-respec rule in section 7. |
| A future gear-placement card | Needs the section 7 sources and the "one non-combat beat per region" rule in section 5. |
| A future difficulty-unlock card | Needs section 6 (one save field, same world). |
| A future encounter-audit card | Needs the three-part "what is a fight room" rule in section 4. |
| Combat-number cards | **Still blocked by M4.** Section 2 only gives the protocol and the limits. |

## 9. What this document does not decide

- The winning combat weight (M4).
- Anything about art, audio, or the title.
- Co-op, NG+ and the playtest: deferred by the owners.
- Item or consumable verbs (cut for v1, revisit once gear exists).

## 10. Open questions for the owners

- **Hearts versus a bar** (section 3) is a recommendation, not an owner decision.
- **The 15 % tie-break threshold** (section 2) needs M4's measured spread.
- **Difficulty unlock (section 6):** should finishing the game unlock `hard` only, or add a tier above `hard`? This card assumes `hard` only, because a new tier needs tuning numbers nobody has measured.
