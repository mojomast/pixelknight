# Foe family: Ashbound Squire (card #82)

Kyle chose a **new** foe family for the first chapter (Sunlit Courtyard, Flooded Cloister, Ash Crypt): card #74 decision 2 in [DECISION-PACK.md](./DECISION-PACK.md), made 2026-12-02 18:42 ET. This note records the data row, the tell and counter, where the foe belongs on the route, and what stays out of this card.

## Data row

The row is the last entry of `BESTIARY` in `src/content/foes.ts`. It is data only; no behaviour code reads it yet.

| Field | Value |
| --- | --- |
| Kind | `ashbound` |
| Name | Ashbound Squire |
| Role | striker |
| HP | 5 |
| Poise | 4 |
| Tell | 0.65 s (`teleSeconds`) |
| Radius | 0.5 m |
| Tint | `0xc98a5a` |

## Falsifiable tell and counter

The pair is written so a later behaviour card can check it against the numbers, not against an opinion.

| Element | Value |
| --- | --- |
| Attack | straight lantern lunge, about 3 m |
| Tell | lantern flare while the blade is raised, 0.65 s (`teleSeconds`) |
| Window | 0.8 s recovery after the lunge (a target for the behaviour card, not yet in code) |
| Counter verbs | move (step off the line), deflect, Phase Step through the lunge |

If the lunge does not travel about 3 m along one straight line, or the flare does not precede it by 0.65 s, or the recovery is not 0.8 s, the tell/counter pair is wrong and the behaviour card should say so.

## How it differs from the existing supports

- `skeleton`: a short slash arc with a 0.42 s tell and the fodder role; the squire lunges on a line instead of sweeping an arc.
- `wisp`: a ranged bolt with no body to flank; the squire closes the distance along the ground.
- `hexer`: a support rune that buffs or hexes; the squire is a direct striker with its own attack.

## Where it appears on the route

- Sunlit Courtyard: teach the first counter, step off the lunge line.
- Flooded Cloister: deflect the lunge, then Phase Step through it once Phase Step is granted.
- Ash Crypt: mixed with the bulwark, so the line attack and the shield share the room.

## Placement recommendation for #64

Two Ashbound Squires replace the two skeletons in the Flooded Cloister, which keeps the room at four foes and teaches the deflect-then-Phase-Step counter where the verb is granted.

## Art

The kind currently shares the beetle sheet, the inventory fallback, so it has no unique sprite. Its own sprite packet is card #65; nothing here commissions or stages art.

## Out of scope

No art, no room or set-piece placement, no retune of existing foes, and no behaviour code. The lunge and the 0.8 s recovery are a follow-up behaviour card, not part of card #82.
