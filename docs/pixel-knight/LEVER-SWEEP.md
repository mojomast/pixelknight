# M5 lever sweep: what the combat levers actually change

Card #35. Harness: `tests/harness/sweep-encounter.mjs` and `scripts/sweep/` (design, run, stats, report). Data: `lever-sweep/m5.jsonl.gz`. Full tables: [lever-sweep/report.md](lever-sweep/report.md). How bees work: [BEES.md](BEES.md).

## 20-second summary
- **Method.** The five M4 levers (windup, recovery, hit-stop, dodge i-frames, damage) were swept two ways:
  - one at a time over 5 values each;
  - a full 2^5 factorial between variant B and variant A.

  Each was run on 6 encounters (an elite, two small groups, two crowds and the Sovereign Beetle boss) with 2 scripted pilots and 5 seeds: 3,180 headless runs.
- **What matters.**
  - **Windup** sets responsiveness. Input-to-hit latency is about 55–70 ms in B, 75–90 ms today and 110–130 ms in A (238 ms in the forge crowd), and the effect is significant in 12 of 12 contexts.
  - **Damage** sets fight length (about 2 s shorter time-to-kill per room, B→A).
  - **Recovery and windup** set how often the knight gets hit.
  - **Hit-stop** stretches every fight (about +0.9 s) and the boss's longest stagger, but barely changes hits taken.
  - **Dodge i-frames had no measurable effect at all**: all 240 one-at-a-time cells are identical to the baseline. The scripted pilots dodge out of reach rather than through attacks, so this lever needs a human test.
- **No stunlock.** The boss never stunlocks: its average longest unbroken stagger is 0.26–0.37 s at every hit-stop value, and 0.47 s in the single worst run.
- **Choosing A or B.**
  - A is the heavier, slower-to-respond choice: hits land about 65 ms later than in B, rooms last about half a second longer on average because double damage cancels most of the slower swings, and the knight takes slightly more hits (1.8 vs 1.6 per room).
  - B is the snappier choice: shorter waits on every swing and the shortest time-to-kill in four of the six encounters (A wins the saltglass trio and, nominally, the belfry elite, where B's average leaves out 4 uncleared runs; the two are close on the boss).
- **Bug found.** The sweep found a latent game crash (projectile loop, `src/game.ts` sim). It showed up in the first run and not in the final one. See "Errors" below.

## Part 1: method, and why

### Design chosen: OAT response curves plus a 2^5 full factorial (rejected: OAT alone, fractional factorial, Sobol, Morris)
- **Why not one-factor-at-a-time alone.** OAT can't estimate interactions, and it uses only two runs per effect where a factorial uses all of them. Czitrom, "One-Factor-at-a-Time versus Designed Experiments", *The American Statistician* 53(2), 1999, https://doi.org/10.1080/00031305.1999.10474445.
  - The levers almost certainly interact (a short windup with short recovery, damage with hit-stop), so OAT is used here only for what it's good at: the **shape** of each lever's curve over 5 values, endpoints included.
- **2^5 full factorial (32 arms) between each lever's B value and A value.** With 5 levers, a full factorial is cheap: 32 arms × 12 contexts × 5 seeds = 1,920 runs at about 0.3 s each on the box. It gives every main effect and every two-factor interaction without aliasing.
  - A fractional 2^(5-1) design would have halved the cost but aliased two-factor interactions with three-factor ones. It was rejected because the runs are cheap.
  - The two archetypes are corners of the cube: `fac:AAAAA` is exactly A and `fac:BBBBB` is exactly B.
- **Sensitivity ranking: factorial main effects with a bootstrap over seeds.**
  - This was chosen over Sobol indices, which need about 10^4 model calls per index for 10% precision (Iooss & Lemaître, "A review on global sensitivity analysis methods", 2015, https://arxiv.org/abs/1404.2405; Saltelli et al., *Global Sensitivity Analysis: The Primer*, 2008).
  - It was chosen over Morris elementary effects (Morris, "Factorial Sampling Plans for Preliminary Computational Experiments", *Technometrics* 33(2), 1991), a screening method for many inputs. With only 5 inputs the full factorial is affordable and gives the same information more precisely.
  - The ranking is therefore |main effect| over the A–B range, which answers the owners' actual question ("what does going from B to A on this lever do?"). It doesn't answer the generic question ("what share of variance over an arbitrary range?").

### Variance and sample size
- The game is deterministic for a given seed, so "reproducible" isn't "representative". Each cell gets 5 seeds, and each seed changes three things:
  - the game seed;
  - the harness `Math.random` stream (foe AI and loot);
  - a ±0.75 m offset of the knight's start position.
- Spread is reported everywhere as **mean ± sd and a 95% t-interval** (n = 5 to 10 per row).
- Effects use a **cluster bootstrap over seeds**: 1,000 resamples of whole seeds, percentile 95% CI (Field & Welsh, "Bootstrapping clustered data", *JRSS-B* 69(3), 2007; Efron & Tibshirani, *An Introduction to the Bootstrap*, 1993).
- An effect counts as significant only when its CI excludes 0.
- **Limits.** With 5 seeds a CI is wide for noisy metrics (the elite and the forge crowd). Effects smaller than about half a hit, or a few hundred ms of time-to-kill, can't be told apart from noise there.
- **Reproducibility check.** Every 10th cell of the final battery (318 cells) was re-run from scratch in fresh processes: 318/318 identical results. The ranking is a deterministic function of those cells, so a re-run reproduces it exactly, which is tighter than "within the interval".
- **Replicate on a different tree.** A first full battery, run before main (with R2 #29) was merged into this branch, agrees on every headline: windup sets latency (12/12), damage sets time-to-kill (−2.00 s, 11/12), hit-stop sets the longest stagger (12/12) and not hits, and 239 of 240 one-at-a-time i-frame cells equal the baseline. Merging main shifted the harness's `Math.random` stream (probably because the game now draws a random seed at boot; not chased), so the individual cells differ (492 of 3,180 identical) and sizes moved a little (the windup latency effect went from +76 ms to +66 ms). The committed data is the final run, on the tree in this PR.

### What is measured, and why
- **Time-to-kill and encounter duration.** Pacing. Duration includes hit-stop frames, as a player experiences them.
- **Hits taken and damage taken.** Difficulty as the cost of a room.
- **Survival (time-to-die when the knight falls).** Difficulty as failure probability, following Aponte, Levieux & Natkin, "Measuring the level of difficulty in single player video games", *Entertainment Computing* 2, 2011, https://doi.org/10.1016/j.entcom.2011.04.001, and the simulated-player survival approach of Isaksen, Gopstein & Nealen, "Exploring Game Space Using Survival Analysis", FDG 2015.
- **Input-to-hit latency.** Responsiveness, the "streamlining" side of game feel (Pichlmair & Johansen, "Designing Game Feel: A Survey", *IEEE Transactions on Games*, 2021, https://doi.org/10.1109/TG.2021.3072241).
- **Hit-stop per hit.** The "impact freeze" that survey identifies as a staple of action-game impact feedback.
- **Longest unbroken stagger of any one foe (`maxHurtChainS`) and share of time foes spend staggered (`hurtShare`).** The stunlock signal O10 and O5 asked for.
- Of these, survival and difficulty probabilities have the strongest published link to player experience. Latency and hit-stop are feel proxies: they matter, but "lower is better" is a design opinion, not a finding.

### Traps, and how this sweep avoids them
- **Overfitting to one scripted encounter.** The sweep uses 6 encounters in 6 different areas and 2 pilots, instead of M4's one room.
- **Means without spread.** Every table cell carries sd and a CI.
- **Optimising a proxy.** Time-to-kill "forever down" isn't a goal. The report gives directions and sizes, not a winner.
- **Measuring the sim, not the game.** The harness steps the real game loop at a fixed 1/60 s. Real frame pacing, input-device latency and display latency aren't in these numbers (see "What these numbers cannot tell you").

## Part 2: the battery, and how to re-run it

| part | file | written by |
|---|---|---|
| encounter cell (6 encounters, 2 pilots, metrics) | `tests/harness/sweep-encounter.mjs` | Board Runner |
| harness `mathSeed` option | `tests/harness/game.mjs` | Board Runner |
| design (levers, OAT, factorial, cells) | `scripts/sweep/design.mjs` | bee M5D `att_abbdff47fd92d601` |
| resumable parallel runner + CLI | `scripts/sweep/run.mjs` | bee M5R `att_d55e475a978f6698` |
| statistics (t-CI, bootstrap, factorial effects) | `scripts/sweep/stats.mjs` | bee M5S2 `att_9b9ff5412791c05f` |
| markdown report | `scripts/sweep/report.mjs` | bee M5P `att_ac30287b8814c207`; one fix by Board Runner (it rounded every value to an integer) |

Approved tests (written first, red before the bees): `tests/pk-m5-encounter.test.mjs`, `tests/pk-m5-design.test.mjs`, `tests/pk-m5-stats.test.mjs`, `tests/pk-m5-runner.test.mjs` and `tests/pk-m5-report.test.mjs`.

**Encounters** are each area's own roster, unchanged:

| name | what it is |
|---|---|
| `single-belfry` | the Seneschal elite (it calls adds) |
| `trio-cloister` | 2 skeletons, a wisp and a hexer |
| `trio-saltglass` | burrower, charger and splitter |
| `crowd-courtyard` | 7 awake foes (the gargoyle sleeps) |
| `crowd-forge` | 9 awake foes, wisps included |
| `boss-sanctum` | the Sovereign Beetle |

**Pilots:**
- `press` is M4's pilot: walk to the nearest foe and press light attack every 6 frames. It never dodges.
- `dodger` is the same, plus one dodge away from any foe within 3 m that goes from its telegraph into an attack.

**Re-run** (about 21 minutes on 8 cores):

```
node --experimental-strip-types scripts/sweep/run.mjs --out sweep-results/m5.jsonl --seeds 5 --concurrency 7
node --experimental-strip-types scripts/sweep/report.mjs sweep-results/m5.jsonl sweep-results/report.md
```

`--limit 14` gives a smoke run. The runner resumes from the JSONL if it's stopped. To regenerate the committed report from the committed data, unzip it first with `gunzip -k docs/pixel-knight/lever-sweep/m5.jsonl.gz`.

## Part 3: results

### Ranking (B→A main effects from the factorial; contexts with a significant effect out of 12 encounter × pilot, with the median effect)

| metric | windup | recovery | hitstop | dodgeIFrame | damage |
|---|---|---|---|---|---|
| time-to-kill (s) | 9/12 (+0.75) | 9/12 (+0.61) | 11/12 (+0.91) | **0/12 (0.00)** | 11/12 (**−2.05**) |
| duration (s) | 9/12 (+0.75) | 8/12 (+0.47) | 10/12 (+0.91) | 0/12 (0.00) | 9/12 (−2.05) |
| hits taken | 9/12 (+0.63) | 10/12 (+0.50) | 2/12 (0.00) | 1/12 (0.00) | 8/12 (−0.50) |
| damage taken | 9/12 (+0.60) | 10/12 (+0.50) | 3/12 (0.00) | 1/12 (0.00) | 8/12 (−0.50) |
| survived (0/1) | 1/12 (0.00) | 1/12 (0.00) | 0/12 | 0/12 | 1/12 (0.00) |
| input-to-hit latency (ms) | **12/12 (+65.7)** | 3/12 (−2.2) | 5/12 (+2.2) | 0/12 (0.00) | 6/12 (+8.0) |
| longest stagger (s) | 5/12 (−0.01) | 5/12 (+0.01) | **12/12 (+0.07)** | 0/12 (0.00) | 8/12 (−0.01) |

Order by size of effect:
- **Responsiveness:** windup ≫ everything else (+66 ms B→A; the others move latency by under 10 ms).
- **Fight length:** damage (−2.05 s) > hit-stop (+0.91 s) > windup (+0.75 s) > recovery (+0.61 s).
- **Hits taken:** windup (+0.63) ≈ recovery (+0.50) ≈ damage (−0.50, negative because shorter fights mean fewer hits). Hit-stop does not change hits taken (2 of 12 contexts, median 0.00).
- **Dodge i-frames: nothing.** Of the 240 one-at-a-time i-frame cells (0.5×–2×), all 240 produced exactly the same run as today's value, despite 200 dodges in those cells. The pilots' dodges carry the knight out of reach, so invulnerability length never decides a hit. The factorial shows a significant i-frame effect in 3 of the 96 context × metric tests (hits taken, damage taken, staggered share; each median 0.00), which is about what chance alone gives at a 95% interval. That is a fact about these pilots, not proof the lever is useless (see "What these numbers cannot tell you").

### A, B and today, per encounter (both pilots, 10 runs: mean ± sd)

| encounter | time-to-kill: today / B / A (s) | hits: today / B / A | latency: today / B / A (ms) |
|---|---|---|---|
| single-belfry (elite) | 14.6 ± 2.4 / 14.0 ± 2.7 / 13.7 ± 1.8 (3/4/0 not cleared) | 3.1 / 2.8 / 3.5 | 85 / 55 / 119 |
| trio-cloister | 6.9 ± 0.6 / 5.7 ± 0.4 / 6.5 ± 1.1 | 1.2 / 1.0 / 0.6 | 84 / 61 / 120 |
| trio-saltglass | 8.2 ± 1.0 / 7.0 ± 1.2 / 5.1 ± 0.4 | 1.8 / 1.5 / 0.9 | 86 / 71 / 113 |
| crowd-courtyard | 3.5 ± 0.1 / 3.2 ± 0.2 / 3.5 ± 0.5 | 0.0 / 0.0 / 0.4 | 76 / 55 / 131 |
| crowd-forge | 8.9 ± 2.5 / 7.1 ± 1.1 / 8.2 ± 1.6 (3/1/2 not cleared) | 2.1 / 2.1 / 3.3 | 92 / 56 / 238 |
| boss-sanctum | 7.4 ± 0.9 / 6.0 ± 0.8 / 6.4 ± 1.0 | 1.9 / 2.0 / 2.0 | 74 / 56 / 112 |

"Not cleared" means the knight fell, or hit the cap with foes out of the pilot's reach (forge wisps, which hover). Those runs are missing from time-to-kill (so the belfry B figure is flattered: 4 of its 10 runs are excluded) and counted in duration and survival. See the per-lever tables in the full report.

### Interactions (pairs that are significantly non-additive, out of 12 contexts)
- **Time-to-kill:** hit-stop × damage 7/12 (sign varies, −0.4 to +1.0 s); windup × recovery 5/12 (−1.4 to +0.6 s); windup × damage 5/12; recovery × damage 4/12; recovery × hit-stop 4/12.
- **Hits taken:** windup × damage 6/12; windup × recovery 5/12; recovery × damage, hit-stop × damage and recovery × hit-stop 4/12 each. Signs vary by encounter.
- **Latency:** windup × damage 6/12 (−6 to +46 ms); hit-stop × damage 5/12; windup × recovery 5/12 (−28 to +4 ms). A long recovery hides part of the windup cost, because the next press often lands mid-recovery.
- **Takeaway:** pick windup and recovery **together**, never one alone. The same pairs (windup × recovery, windup × damage, recovery × damage) show up in both runs, but their signs and sizes move between runs (the first full run, before R2 was merged, listed hit-stop × damage as always negative). With 5 seeds, treat the interaction sizes as hints and the main effects above as the finding.

### The boss, measured separately
- **Hit-stop sweep on the Sovereign Beetle (press and dodger, 10 runs each):**

| hit-stop | time-to-kill | longest stagger | staggered share | hits taken |
|---|---|---|---|---|
| 0× | 6.91 s | 0.26 s | 7% | 1.9 |
| 0.5× | 6.90 s | 0.27 s | 7% | 2.0 |
| 1× (today) | 7.38 s | 0.31 s | 8% | 1.9 |
| 2× (A) | 8.04 s | 0.34 s | 8% | 1.9 |
| 3× | 8.69 s | 0.37 s | 8% | 1.9 |

- **No stunlock anywhere in the sweep.** Averaged over runs, the longest unbroken boss stagger is 0.26–0.37 s at every hit-stop setting. The single longest stagger in any of the 530 boss runs (all levers combined) is 0.47 s, and the most time the boss spent staggered in any one run is 14%. The O5 flinch gate holds even at 3× hit-stop and 2× damage.
- **A vs B on the boss:** A 6.4 s, B 6.0 s, today 7.4 s; 2 hits taken in both. The boss is the one place where A's double damage nearly cancels its slower swings.
- Per-lever boss tables are in the full report, under "Boss".

### Big-picture translation (a 45–60 minute linear playthrough over 26 areas)
These are extrapolations from per-room numbers. They assume about 18 combat rooms plus 3 bosses, and they are not measurements of a full playthrough.

| lever (B→A) | per room | whole run | feel |
|---|---|---|---|
| windup | every attack about 65 ms slower, +0.6 hits | over a full run, the largest change in how the controls feel; a few extra hits per area | slower controls |
| damage | −2 s of time-to-kill | about 45 seconds less fighting over a full run | biggest pacing lever; it also shortens boss fights |
| recovery | +0.5 hits | more hits taken | rooms hurt more |
| hit-stop | +0.9 s per room, boss +1.1 s at 2× vs 0× | about 20 s more over a full run | adds weight without changing difficulty (hits taken barely move) |
| dodge i-frames | unmeasured | — | needs players |

Difficulty slope: neither archetype changes survival in the four rooms the pilots reliably clear. Both move it only in the elite and forge rooms, where 5 seeds are too few to separate them.

### What these numbers cannot tell you
- **Whether A or B *feels* better.** Latency and hit-stop are proxies. Players can't be simulated.
- **Dodge i-frames.** The pilots dodge away from attacks instead of through them, and dodge on the frame after an attack starts. Real players dodge late and into attacks, which is exactly where i-frame length decides hits. Test this by hand.
- **Real-device latency.** The harness counts simulation frames at a fixed 60 Hz. Frame pacing, controller latency, display lag and frame drops on low-end machines add to these numbers, not replace them.
- **Learning.** Scripted pilots don't improve over 45 minutes. Humans do, and a heavier A may feel fair at hour one and slow by area 20.
- **Heavies, spins, javelins and the hook.** The pilots use light attacks only, so these numbers don't cover those moves.
- **Full-run pacing.** Every number is a single room teleported into on a fresh run (foe hp scales with depth). The big-picture rows above are extrapolations.
- **Narrow elite and forge intervals.** Not available: the elite and forge crowd rooms are high-variance, and 5 seeds leave wide intervals there.

## Errors (a latent game bug found by the sweep)
- **The crash.** In the first full run of the battery, 4 of 3,180 cells crashed the game, all in `crowd-forge` with the dodger pilot and seed s1, with A-level windup, recovery and damage: `TypeError: Cannot read properties of undefined (reading 'owner')` in `sim` at the projectile loop (`src/game.ts`, `for (let i = projectiles.list.length - 1; …)`).
- **It does not crash on this branch's final run.** That first run was on the tree before R2 (#29) was merged in. Merging main changed the harness's `Math.random` stream (only 492 of 3,180 cells came out identical on the two trees), the crowd played out differently, and the final run has 0 crashes. The loop itself is unchanged, so the bug is latent, not fixed.
- **Likely cause.** Something inside that loop (a kill or room clear in `damageEnemy`) removes more than one projectile from `projectiles.list` during iteration, so `projectiles.list[i]` is `undefined`. Not confirmed by a fix.
- **Reproduce** (check out commit `3afe384`, the tree before the R2 merge):

  ```
  git checkout 3afe384
  node --experimental-strip-types tests/harness/sweep-encounter.mjs '{"weight":{"windup":1.5,"recovery":1.25,"hitstop":2,"dodgeIFrame":0.7,"damage":2},"encounter":"crowd-forge","seed":"s1","pilot":"dodger"}'
  ```

- **Not fixed here.** M5 excludes game behaviour changes, so this needs its own card.