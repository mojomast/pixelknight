# M5 lever sweep: what the combat levers actually change

Card #35. Harness: `tests/harness/sweep-encounter.mjs` and `scripts/sweep/` (design, run, stats, report). Data: `lever-sweep/m5.jsonl.gz`. Full tables: [lever-sweep/report.md](lever-sweep/report.md). How bees work: [BEES.md](BEES.md).

## 20-second summary
- **Method.** The five M4 levers (windup, recovery, hit-stop, dodge i-frames, damage) were swept two ways:
  - one at a time over 5 values each;
  - a full 2^5 factorial between variant B and variant A.

  Each was run on 6 encounters (an elite, two small groups, two crowds and the Sovereign Beetle boss) with 2 scripted pilots and 5 seeds: 3,180 headless runs.
- **What matters.**
  - **Windup** sets responsiveness. Input-to-hit latency is about 55 ms in B, 78 ms today and 120 ms in A, and the effect is significant in 12 of 12 contexts.
  - **Damage** sets fight length (about 2 s shorter time-to-kill per room, B→A).
  - **Recovery and windup** set how often the knight gets hit.
  - **Hit-stop** stretches every fight and the boss's longest stagger, but never changes hits taken.
  - **Dodge i-frames had no measurable effect at all** (0 of 12 contexts, on every metric). The scripted pilots dodge out of reach rather than through attacks, so this lever needs a human test.
- **No stunlock.** The boss never stunlocks: its longest unbroken stagger is 0.25–0.38 s at every hit-stop value.
- **Choosing A or B.**
  - A is the heavier, slower-to-respond choice: hits land about 65 ms later than in B, rooms last about the same because double damage cancels the slower swings, and hits are bigger.
  - B is the snappier choice: shorter waits on every swing and the shortest fights in five of the six encounters (A wins the saltglass trio; the two are close on the boss).
- **Bug found.** The sweep found a reproducible game crash (projectile loop, `src/game.ts` sim). See "Errors" below.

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
- **Reproducibility check.** Every 10th cell of the battery (318 cells) was re-run from scratch: 318/318 identical results. The ranking is a deterministic function of those cells, so a re-run reproduces it exactly, which is tighter than "within the interval".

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
| time-to-kill (s) | 11/12 (+0.83) | 9/12 (+0.69) | 10/12 (+0.77) | **0/12 (0.00)** | 11/12 (**−2.00**) |
| duration (s) | 9/12 (+0.75) | 8/12 (+0.57) | 8/12 (+0.79) | 0/12 (0.00) | 9/12 (−1.09) |
| hits taken | 10/12 (+0.58) | 9/12 (+0.55) | 0/12 (−0.02) | 0/12 (0.00) | 9/12 (−0.50) |
| damage taken | 10/12 (+0.55) | 9/12 (+0.55) | 1/12 (−0.05) | 0/12 (0.00) | 9/12 (−0.50) |
| survived (0/1) | 2/12 (0.00) | 0/12 | 0/12 | 0/12 | 1/12 (0.00) |
| input-to-hit latency (ms) | **12/12 (+75.9)** | 6/12 (−0.1) | 7/12 (+4.7) | 0/12 (0.00) | 4/12 (−0.2) |
| longest stagger (s) | 4/12 (0.00) | 3/12 (0.00) | **12/12 (+0.08)** | 0/12 (0.00) | 6/12 (−0.01) |

Order by size of effect:
- **Responsiveness:** windup ≫ hit-stop > everything else.
- **Fight length:** damage > windup ≈ hit-stop ≈ recovery.
- **Hits taken:** windup ≈ recovery ≈ damage (negative, because shorter fights mean fewer hits). Hit-stop has no effect on hits taken.
- **Dodge i-frames: nothing.** Of the 240 one-at-a-time i-frame cells (0.5×–2×), 239 produced exactly the same run as today's value, despite 180 dodges in those cells. The pilots' dodges carry the knight out of reach, so invulnerability length never decides a hit. That is a fact about these pilots, not proof the lever is useless (see "What these numbers cannot tell you").

### A, B and today, per encounter (both pilots, 10 runs: mean ± sd)

| encounter | time-to-kill: today / B / A (s) | hits: today / B / A | latency: today / B / A (ms) |
|---|---|---|---|
| single-belfry (elite) | 14.3 ± 2.1 / 12.5 ± 1.7 / 14.5 ± 2.4 (2/4/1 not cleared) | 2.7 / 2.9 / 3.5 | 79 / 54 / 116 |
| trio-cloister | 6.7 ± 0.5 / 5.8 ± 0.3 / 6.9 ± 0.9 | 1.2 / 1.0 / 1.0 | 87 / 61 / 119 |
| trio-saltglass | 8.2 ± 0.9 / 6.6 ± 1.4 / 5.1 ± 0.4 | 1.8 / 1.4 / 0.9 | 85 / 71 / 113 |
| crowd-courtyard | 3.5 ± 0.0 / 3.3 ± 0.2 / 3.6 ± 0.5 | 0.0 / 0.0 / 0.5 | 71 / 54 / 126 |
| crowd-forge | 8.2 ± 0.9 / 7.5 ± 1.9 / 8.4 ± 1.2 (2/3/3 not cleared) | 2.7 / 1.9 / 3.2 | 81 / 59 / 248 |
| boss-sanctum | 7.4 ± 0.9 / 6.0 ± 0.8 / 6.4 ± 1.1 | 1.9 / 2.0 / 2.0 | 75 / 55 / 120 |

"Not cleared" means the knight fell, or hit the cap with foes out of the pilot's reach (forge wisps, which hover). Those runs are missing from time-to-kill and counted in duration and survival. See the per-lever tables in the full report.

### Interactions (pairs that are significantly non-additive, out of 12 contexts)
- **Time-to-kill:**
  - hit-stop × damage, 6/12, always negative (−0.1 to −0.2 s): hit-stop costs less time when hits are bigger, because fewer hits each freeze.
  - windup × recovery, 6/12, sign depends on the encounter (−1.4 to +0.6 s): the swing cycle is their sum, and the cadence pilot drops presses differently per foe.
  - windup × damage, 4/12, and windup × hit-stop, 4/12.
- **Hits taken:** windup × recovery, 6/12; recovery × damage, 5/12; windup × damage, 5/12. Signs vary by encounter.
- **Latency:** recovery × hit-stop, 5/12; recovery × damage, 5/12; up to −32 ms. A long recovery hides part of the windup cost, because the next press often lands mid-recovery.
- **Takeaway:** pick windup and recovery **together**, never one alone. Hit-stop and damage are close to additive except for the small, consistent offset above.

### The boss, measured separately
- **Hit-stop sweep on the Sovereign Beetle (press and dodger, 10 runs each):**

| hit-stop | time-to-kill | longest stagger | staggered share | hits taken |
|---|---|---|---|---|
| 0× | 6.91 s | 0.25 s | 7% | 1.9 |
| 0.5× | 7.11 s | 0.27 s | 7% | 1.9 |
| 1× (today) | 7.39 s | 0.29 s | 7% | 1.9 |
| 2× (A) | 8.02 s | 0.34 s | 8% | 1.9 |
| 3× | 8.64 s | 0.38 s | 8% | 1.9 |

- **No stunlock anywhere in the sweep.** The longest unbroken boss stagger is under 0.4 s at every setting, and the boss is staggered at most 8% of the fight. The O5 flinch gate holds even at 3× hit-stop and 2× damage.
- **A vs B on the boss:** A 6.4 s, B 6.0 s, today 7.4 s; 2 hits taken in both. The boss is the one place where A's double damage nearly cancels its slower swings.
- Per-lever boss tables are in the full report, under "Boss".

### Big-picture translation (a 45–60 minute linear playthrough over 26 areas)
These are extrapolations from per-room numbers. They assume about 18 combat rooms plus 3 bosses, and they are not measurements of a full playthrough.

| lever (B→A) | per room | whole run | feel |
|---|---|---|---|
| windup | every attack about 65 ms slower, +0.5 hits | over a full run, the largest change in how the controls feel; a few extra hits per area | slower controls |
| damage | −2 s of time-to-kill | about 1 minute less fighting over a full run | biggest pacing lever; it also shortens boss fights |
| recovery | +0.5 hits | more hits taken | rooms hurt more |
| hit-stop | +0.8 s per room, boss +1.2 s at 2× | about 15–20 s more over a full run | adds weight without changing difficulty (hits taken don't move) |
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

## Errors (a game bug found by the sweep)
- **The crash.** 4 of 3,180 cells crashed the game, all in `crowd-forge` with the dodger pilot and seed s1, with A-level windup, recovery and damage: `TypeError: Cannot read properties of undefined (reading 'owner')` in `sim` at the projectile loop (`src/game.ts`, `for (let i = projectiles.list.length - 1; …)`).
- **Likely cause.** Something inside that loop (a kill or room clear) removes more than one projectile from `projectiles.list` during iteration, so `projectiles.list[i]` is `undefined`.
- **Reproduce:**

  ```
  node --experimental-strip-types tests/harness/sweep-encounter.mjs '{"weight":{"windup":1.5,"recovery":1.25,"hitstop":2,"dodgeIFrame":0.7,"damage":2},"encounter":"crowd-forge","seed":"s1","pilot":"dodger"}'
  ```

- **Not fixed here.** M5 excludes game behaviour changes, so this needs its own card.
