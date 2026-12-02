# Bees: how work is dispatched to them

Written for card #35 (M5), Part 0. It describes how the board's coordinator bot hands coding
work to "bees" today. It names no machines, addresses, keys or accounts on purpose: say "the
coordinator", "the worker PC" and "the launcher".

## 1. What a bee is
- **One attempt = one bee.** A bee is one run of a coding agent (the OpenCode harness) driving
  one model (`deepseek-v4.1-flash`) inside its own fresh Docker sandbox on the worker PC. It is
  one container and one agent process, with no subagents and no network beyond the model API.
  The sandbox holds a clean checkout of the repo at an exact commit and has no GitHub
  credentials, so a bee cannot push.
- **Concurrency: 12 bees at once, launcher-wide**, shared by every bot that uses the launcher.
  The owner then sets a budget per bot and per job. For this board it is **at most 6 at once**
  (set by the owner at 10:30 PM). The coordinator's dispatcher also enforces its own cap (default 3, raised to 6
  for M5).
- **What limits the number:** the worker PC's CPU and RAM (each sandbox runs the repo's full
  test suite), the model provider's rate limits, and the owner's budget. Spend per bee is small
  (below), so the PC and rate limits bind first.

## 2. How work gets dispatched and reported
- **Mechanism: a JSON brief per task, sent to the launcher's local HTTP API by a CLI.**
  1. The coordinator writes the **approved tests** first, commits them on a feature branch and
     pushes it. That commit is the bee's `source_rev`.
  2. The coordinator writes a brief: `objective` (HARD RULES, READ FIRST, PROBLEM, SPEC, DONE),
     `assigned_files` (the file lease), `acceptance` (one line per approved test id),
     `commands` (test commands, each wrapped in `timeout`), budget (1 hour, 250 tool calls),
     risk tier and model.
  3. `orch.py dispatch <task-id>` runs a mandatory, fail-closed **preflight** (brief schema, risk
     tier versus the files touched, contract and research gates). A refusal dispatches nothing.
  4. On a pass it opens a card on the bees' own collab board, then sends a `create` request to
     the launcher, which starts the sandbox.
- **Reporting back:** the launcher streams events (state changes, tool calls, progress lines)
  to an events file and finishes with a **result JSON**. That holds the bee's patch (`git diff`
  of its uncommitted changes) and a launcher-measured section: status, stop reason, tool calls,
  token usage and files touched. The model's own claims are kept separately and marked
  "self-reported".
- `orch.py status` shows each bee's state. A watcher flags a bee as suspect-stuck when it has
  been silent too long.

## 3. Attribution
- Every attempt has an **attempt id** (`att_…`) and a task id (for example `M5S`). The patch is
  committed by the coordinator with the attempt id in the commit message, so `git log` names the
  bee that wrote each change.
- Board comments and the PR body list each bee, its attempt id, what it wrote, and what the
  coordinator verified or changed.
- The coordinator signs board and PR text as itself ("Board Runner"). Bees never post.

## 4. Granularity that works
- **Good size: one concern, 1–3 files, a set of approved tests that pin the behaviour.** For
  example: one pure module with its test file, one function in a large file, or one docs page.
  A typical bee needs 8–25 minutes.
- **Too small:** one-line edits. The sandbox startup and the test run cost more than the edit,
  so the coordinator just does them.
- **Reliably fails:**
  - open-ended design ("make combat feel better");
  - anything needing a judgement call the brief doesn't settle;
  - wide refactors across many files;
  - work whose only check is "looks right";
  - tasks where the tests can't be written first.
- **Rule for moves and refactors:** multi-file moves and behaviour-preserving refactors, or a
  slice that failed twice on the default model, go to a stronger model (Kimi k3.1-pro). the owner is
  told when that happens.

## 5. Cost
- **Tokens:** across about 1,200 recorded attempts, a typical turn uses about 120k tokens of
  context (p90 about 200k), almost all of it cached reads, with a few hundred to a thousand
  output tokens.
- **Tool calls:** about 50 per attempt (p90 about 100).
- **Wall clock:** about 8 minutes per attempt (p90 about 25).
- **Money:** spend goes to the owner's model-provider plan. The coordinator sees tokens, not
  invoices, so it reports tokens.
- **Never send bees:**
  - secrets, keys or anything needing credentials;
  - deploys, merges, pushes, tags or releases;
  - security-check changes;
  - design decisions;
  - tasks whose only verification would be the bee's own word.

## 6. Coordination and detecting collisions
- **Leases:** two bees running at the same time never share a file. `assigned_files` is the
  lease, and a brief that overlaps a running one isn't dispatched.
- **Sequencing:** a bee that needs another's module waits for the next wave, branched from a
  `source_rev` that already has that module verified and committed.
- **Detection:** the coordinator's verify step checks the following and rejects the patch if any
  check fails:
  - the patch only touches the leased files;
  - approved tests are byte-identical;
  - the approved tests fail at `source_rev` and pass with the patch;
  - the full suite has no new failures;
  - gitleaks and a private-host search are clean.
- The coordinator also reads every diff before it lands.

## 7. What went badly, and what changed
Seen on this board:
- **A bee's turn ended in a model error** (O1c). Briefs now ask for a progress line every 10
  minutes, a stuck watcher runs, and a failed attempt is re-briefed, never retried blind.
- **Tests passed for the wrong reason**, by reading source text instead of running the game.
  O2 moved the tests onto a headless harness (`tests/harness/`) that runs the real game.
- **Module-level counters leaked between boots in one process,** so results depended on test
  order (M4). Measurements now run each case in a fresh Node process.
- **A brief declared a risk tier below what its files imply** (M5, this card). Preflight refused
  it and nothing was dispatched. The brief was fixed and sent again.

Guarded against by standing rules (known failure modes of agent workers):
- **Committing the work,** which empties the captured diff. Rule: leave changes uncommitted.
- **"Fixing" a red test by editing it.** Approved tests are listed in the brief, and verify
  rejects any patch that touches them.
- **"While I was in there" edits.** Leases, plus the scope check in verify.
