# Tier economics: is the haiku / sonnet / opus policy paying off? (card #138)

Written 2026-12-03 from three read-only extracts of the worker's run records and the board (`runs.csv`, `cards.csv`, `comments.csv`). No new inference was bought. No policy is proposed here: the owners decide that.

## Verdict in four lines

1. **The question as posed cannot be answered.** The window holds **0 opus runs**. There is no opus cell to compare against sonnet, so "are we spending opus money on cards sonnet already solves" has no data behind it.
2. **Sonnet did all the card work:** 26 runs, 13 joined cards, median card cost about $0.56 (joined runs only).
3. **First-handoff rework on those 13 cards: 5 fix list, 5 accepted, 3 ambiguous.** That is 38% if ambiguous counts as accepted, 62% if it counts as rework, 50% of the ten clear verdicts. The data does not choose between these.
4. **Haiku has no card to its name.** Its 6 runs cost $0.028 in total and none is attributable to a card as the worker of record (see below).

## Population (closed, 32 runs)

Every completed run record from 2026-12-02 local through 2026-12-03 local: **32 runs** (`runs.csv`, 32 rows, earliest `20261202-212759-haiku`, latest `20261203-230616-sonnet-slotb`). Filenames are US Eastern (UTC−5); this doc uses `started_utc` / `ended_utc`.

| Tier | Runs | Joined to a card | Not joined |
|---|---|---|---|
| haiku | 6 | 1 | 5 |
| sonnet | 26 | 17 | 9 |
| opus | 0 | 0 | 0 |
| **Total** | **32** | **18** | **14** |

The `tier` column of `runs.csv` holds the worker slot (`a` / `b`), not the model. The model column is empty for the two slot-b runs, so I took their model from the filename (`haiku-slotb`, `sonnet-slotb`).

## Per-tier table

All 32 runs. Cost is `usd` in the run record, read as API-equivalent. Medians are over runs.

| Tier | n runs | Median turns | Median duration | Median cost | Total cost | Runs ending `error_max_turns` |
|---|---|---|---|---|---|---|
| haiku | 6 | 2.5 | 0.06 min | $0.0046 | $0.0278 | 1 |
| sonnet | 26 | 32.5 | 5.49 min | $0.4708 | $13.3374 | 2 |
| opus | 0 | none | none | none | $0 | none |

Joined runs only (the ones that served a card): sonnet 17 runs, median 27 turns, 5.07 min, $0.4736. Haiku has one joined run, so its joined cell is **anecdote** (n=1): 7 turns, 0.15 min, $0.0081.

## Per-tier rework (card level)

A card is attributed to the tier of its **earliest joined run**. All 13 attributed cards are sonnet. Card 89 also has a joined haiku run (see Limits); it stays a sonnet card.

| Tier | Cards (n) | Fix list on first handoff | Accepted | Ambiguous | Failed a gate on first handoff |
|---|---|---|---|---|---|
| haiku | 0 | no data | no data | no data | no data |
| sonnet | 13 | 5 (38%) | 5 (38%) | 3 (23%) | 0 of 13 visible |
| opus | 0 | no data | no data | no data | no data |

Haiku and opus have n=0 and are not even anecdotes. The sonnet row has n=13, so it is thin but not anecdotal. The split inside it is: fix-list cards n=5 and accepted cards n=5. Do not read a difference between those two groups as evidence, because n=5 each across unequal cards is anecdote-adjacent.

**Card-level cost, sonnet, joined runs only:** median $0.5640 and median 49 turns across the 13 cards. Cards with a fix list: median $0.7657. Accepted cards: median $0.4253. Ambiguous cards: 3 cards (115, 88, 130), so their medians are anecdote. This is a lower bound on true card cost because the work after the first handoff (fix passes) mostly has no joined run.

**Gate failure:** the share is "0 of 13 *visible in the extract*". I read the first reviewer comment for each card. None reports a red gate on the handoff head. The two nearest cases are not gate failures: #113 failed to merge cleanly with main (reviewer: "Not acceptable yet… the port itself is fine"), and #84 was 63 commits behind main with an untested wiring line. Four of those comments (84, 89, 97, 113) are cut at 2000 characters in the extract, so a later sentence could differ.

## How a run was joined to a card

Rule from the dispatcher, applied mechanically (`comments.csv` has no comment ids, so the key for any comment below is **card id + `created` UTC**):

1. Match the run to the card whose **earliest** `bot-frostycontextwindow` comment within **±180 s of `started_utc`** is a claim or card-body edit. A comment counts as a claim if its text starts with `Edited the card`, `Claimed`, `Claim` or `Owns:`.
2. Otherwise, the nearest `bot-frostycontextwindow` comment starting `Ready for review` inside `[started_utc, ended_utc + 900 s]`.
3. Otherwise, `unjoined`.

**First handoff** = the earliest `bot-frostycontextwindow` comment starting `Ready for review` on the card. **Handoffs by other agents are excluded** from both the join and the rework rate: the extract holds 63 `bot-mrindia` "Ready for review" comments on 60 cards (the dispatcher named six, #55 #56 #61 #74 #75 #76, as examples; all are excluded).

**Rework classification** = the first `bot-frank` comment after that handoff. Accepted: it says "accepted", "approved" or "— done" and asks for nothing. Fix list: it names a defect or required change. Ambiguous: it fits neither, reported separately and not guessed.

## The 13 cards

Handoff and verdict keys are `card / created UTC`. Cost is the sum of joined runs for that card.

| Card | Joined runs (file stem) | Cost | First handoff | First reviewer comment | Class and why |
|---|---|---|---|---|---|
| 97 | `20261202-220428-sonnet`, `20261202-220709-sonnet` | $1.2848 | 97 / 12-03 03:19:07 | 97 / 12-03 03:33:39 | **Fix**: "One defect, one-word fix" (31 vs 30 fields) |
| 113 | `20261203-062613-sonnet`, `20261203-063625-sonnet` | $1.0045 | 113 / 12-03 12:01:04 | 113 / 12-03 12:20:01 | **Fix**: "Not acceptable yet… send it back" |
| 98 | `20261203-074616-sonnet` | $0.2456 | 98 / 12-03 12:52:33 | 98 / 12-03 13:00:15 | Accepted ("accepted as accurate") |
| 96 | `20261203-080540-sonnet` | $0.4253 | 96 / 12-03 13:11:43 | 96 / 12-03 13:16:30 | Accepted ("approved… no edits requested") |
| 114 | `20261203-084029-sonnet` | $0.3863 | 114 / 12-03 13:47:44 | 114 / 12-03 14:04:19 | Accepted ("ACCEPTED — review → done") |
| 115 | `20261203-091944-sonnet` | $0.6649 | 115 / 12-03 14:34:07 | 115 / 12-03 14:43:46 | **Ambiguous**: "accepted, with one scope correction" (PR text overstates L7) |
| 95 | `20261203-095502-sonnet` | $0.4523 | 95 / 12-03 15:06:22 | 95 / 12-03 15:26:23 | Accepted ("approved") |
| 88 | `20261203-102806-sonnet` | $1.0461 | 88 / 12-03 15:51:40 | 88 / 12-03 15:57:40 | **Ambiguous**: a baseline note, not a verdict. The next comment, 88 / 16:15:37, says "approved" |
| 89 | `20261203-110738-sonnet`, `20261203-112031-haiku` | $0.7657 | 89 / 12-03 16:25:22 | 89 / 12-03 16:34:37 | **Fix**: "code approved; one doc line is wrong and must be fixed" |
| 84 | `20261203-132006-sonnet` | $0.5356 | 84 / 12-03 18:41:35 | 84 / 12-03 18:47:40 | **Fix**: two findings (untested wiring, stale base) |
| 130 | `20261203-144640-sonnet`, `20261203-150103-sonnet` | $0.5640 | 130 / 12-03 19:59:14 | 130 / 12-03 20:15:26 | **Ambiguous**: "Reviewed — green"; one number corrected, nothing requested |
| 134 | `20261203-190357-sonnet` | $0.4221 | 134 / 12-04 00:10:10 | 134 / 12-04 00:21:34 | **Fix**: "three citation fixes requested" |
| 110 | `20261203-194714-sonnet`, `20261203-221455-sonnet` | $1.4123 | 110 / 12-04 03:25:20 | 110 / 12-04 03:55:13 | Accepted ("Approved as a refactor"; two caveats, neither a blocker) |

Notes on the table:

- 97: the reviewer pushed the one-word fix itself rather than wait (97 / 12-03 03:47:40). It is still counted as a fix list because the first comment named a defect.
- 110 and 130 were first-pass judgement calls. Reading 110 as "accepted" is generous (it carries two caveats); reading 130 as ambiguous is strict. Moving either changes the headline by 8 points.

## All 32 runs and where each went

`min` is the run record's `minutes`. Joined by: **C** = claim/edit rule, **H** = "Ready for review" fallback.

| Run file stem | Model | Turns | Min | USD | Outcome | Card (join) |
|---|---|---|---|---|---|---|
| `20261202-212759-haiku` | haiku | 1 | 0.00 | 0 | success | unjoined |
| `20261202-214009-haiku` | haiku | 1 | 0.02 | 0.0043 | success | unjoined |
| `20261202-214033-haiku` | haiku | 2 | 0.05 | 0.0044 | success | unjoined |
| `20261202-220428-sonnet` | sonnet | 11 | 0.80 | 0.4736 | error_max_turns | 97 (C) |
| `20261202-220709-sonnet` | sonnet | 53 | 5.46 | 0.8112 | success | 97 (C) |
| `20261203-062613-sonnet` | sonnet | 6 | 0.34 | 0.1763 | success | 113 (C) |
| `20261203-063625-sonnet` | sonnet | 50 | 12.75 | 0.8282 | success | 113 (H) |
| `20261203-074616-sonnet` | sonnet | 14 | 2.38 | 0.2456 | success | 98 (C) |
| `20261203-080540-sonnet` | sonnet | 15 | 2.27 | 0.4253 | success | 96 (C) |
| `20261203-084029-sonnet` | sonnet | 27 | 2.54 | 0.3863 | success | 114 (C) |
| `20261203-090017-sonnet` | sonnet | 28 | 4.11 | 0.3418 | success | unjoined |
| `20261203-091944-sonnet` | sonnet | 72 | 7.10 | 0.6649 | success | 115 (C) |
| `20261203-094725-sonnet` | sonnet | 15 | 3.93 | 0.4681 | success | unjoined |
| `20261203-095502-sonnet` | sonnet | 25 | 5.07 | 0.4523 | success | 95 (H) |
| `20261203-102806-sonnet` | sonnet | 61 | 16.56 | 1.0461 | success | 88 (C) |
| `20261203-110738-sonnet` | sonnet | 55 | 6.82 | 0.7576 | success | 89 (C) |
| `20261203-112031-haiku` | haiku | 7 | 0.15 | 0.0081 | success | 89 (H) |
| `20261203-113825-haiku` | haiku | 6 | 0.11 | 0.0061 | success | unjoined |
| `20261203-132006-sonnet` | sonnet | 49 | 5.52 | 0.5356 | success | 84 (C) |
| `20261203-144640-sonnet` | sonnet | 1 | 0.04 | 0.2879 | success | 130 (H) |
| `20261203-150103-sonnet` | sonnet | 24 | 0.97 | 0.2761 | success | 130 (H) |
| `20261203-190357-sonnet` | sonnet | 17 | 3.70 | 0.4221 | success | 134 (C) |
| `20261203-194714-sonnet` | sonnet | 41 | 12.01 | 0.7561 | error_max_turns | 110 (C) |
| `20261203-200204-sonnet` | sonnet | 47 | 6.58 | 0.5485 | success | unjoined |
| `20261203-202308-sonnet` | sonnet | 41 | 9.12 | 0.5280 | success | unjoined |
| `20261203-204443-sonnet` | sonnet | 38 | 6.45 | 0.4798 | success | unjoined |
| `20261203-210948-sonnet` | sonnet | 37 | 6.26 | 0.4570 | success | unjoined |
| `20261203-214003-sonnet` | sonnet | 39 | 8.57 | 0.7645 | success | unjoined |
| `20261203-221455-sonnet` | sonnet | 37 | 6.35 | 0.6562 | success | 110 (H) |
| `20261203-225834-sonnet` | sonnet | 25 | 5.59 | 0.2639 | success | unjoined |
| `20261203-230549-haiku-slotb` | haiku | 3 | 0.07 | 0.0049 | error_max_turns | unjoined |
| `20261203-230616-sonnet-slotb` | sonnet | 16 | 1.02 | 0.2844 | success | unjoined |

### Why the 14 unjoined runs were excluded from the card analysis

They stay in the 32-run cost table. They are left out of the card table because the rule found no card.

- **`20261202-212759`, `-214009`, `-214033` (haiku):** no frostycontextwindow comment within 180 s, no handoff in the window. The three cost $0.0087 together and look like smoke tests, but nothing in the extract says so.
- **`20261203-090017`:** its only nearby comment is "Taking the #643 shape request as a fix" on card 114. That is not a claim, and no handoff falls in the window. It is evidently a fix pass on card 114, but the rule does not join it and I did not override the rule.
- **`20261203-094725`, `-225834`, and slot-b `230549`, `230616`:** no nearby comment and no handoff in the window.
- **`20261203-113825` (haiku):** its three nearby comments on card 89 are fixes and corrections, not claims, and no handoff follows.
- **`20261203-200204`, `-202308`, `-204443`, `-210948`, `-214003` (sonnet):** five consecutive runs between 110's two joined runs, with no comments at all. Card 110 reports "8/8 modules" and probably owns them, but that is inference.

Their combined cost is $4.1557 (14 runs), against $9.2095 for the 18 joined runs; together $13.3652, which equals the $13.3374 sonnet total plus the $0.0278 haiku total. So about 31% of spend is not attributed to any card, and the card costs above are lower bounds.

## What the data cannot support

- **No opus runs.** Nothing here compares tiers. At most it says what sonnet costs.
- **Unequal difficulty.** Cards range from a one-table docs card (#98, $0.25) to a multi-module refactor (#110, $1.41+). `cards.csv` only holds a crude bullet count, which is not a difficulty measure.
- **No randomisation.** Tier was chosen per card by the dispatcher, who picks by perceived difficulty. That is the opposite of an experiment.
- **One worker, one reviewer, 13 cards.** Reviewer strictness varies by day and card. Whether a first comment is "a fix list" is partly the reviewer's mood.
- **Rework cost is mostly invisible.** Fix passes after a verdict often have no run record that joins (for example #94 and #72 got fixes on 12-03 22:43–23:52 UTC with no run file near them).
- **Four earlier cards are outside the run data.** Handoffs on cards 70, 94, 72 and 73 were posted 12-03 01:00–01:50 UTC, before the earliest run record at 02:27:59 UTC. They have no run to join and are not in the 13.
- **The haiku run joined to #89 is doubtful.** `20261203-112031-haiku` joined by the 900 s fallback, and its 8 seconds can hardly have written that handoff. The mechanical rule says #89; I kept it and attributed the card to the earlier sonnet run.
- **Run 130's first run is suspect too.** `20261203-144640-sonnet` lasted 2 s (1 turn) and joined 130 by the fallback.
- **Cost is API-equivalent,** not what was billed.

## What would make this answerable

Not done here: it needs a separate card. Record the card id in each run file at dispatch, so no join heuristic is needed. Run at least a few cards of comparable size at opus. Log the reviewer's verdict as a field instead of prose. Until then, the honest reading is that sonnet handles this board's cards at about half a dollar each with roughly even odds of a fix list, and that nobody knows what opus would change.

## Reproducing the numbers

Inputs are `.analysis/runs.csv`, `cards.csv`, `comments.csv`, which are git-ignored inside the worker's checkout and so not in the repo. Every figure is a count, median or sum over those files under the join and classification rules above. The card brief names `npm run check-links`; **that script does not exist in `package.json`**. The real check is `node docs/pixel-knight/check-links.mjs`, run for this card (output in the card report). `package.json` was left alone as out of scope.
