# Save and Continue across a browser restart (card #77 WEB-A)

Two checks cover the card. Both are headless and need no network.

| Check | What it proves | Run |
|---|---|---|
| `tests/pk-w77-storage-warning.test.mjs` (in `npm test`) | When storage is blocked or full, the player is told (`#save-warning`); healthy storage shows nothing | `node --experimental-strip-types --test tests/pk-w77-storage-warning.test.mjs` |
| `scripts/e2e-restart.mjs` (real Chrome) | A save survives killing and relaunching the browser on the same profile, and the warning appears in a real page | `npm run build` then `xvfb-run -a node scripts/e2e-restart.mjs` |

## The warning

`probeStorage()` and `storageHealth()` in `src/adapters/storage-local.ts` report `ok`, `blocked` (private mode, storage disabled) or `write-failed` (quota full). `createGame` probes at boot; the autosave path re-reads the health after every write and clears the warning when a write succeeds again. `Hud.saveWarning(text | null)` fills `#save-warning` (dark panel, top centre, hidden when healthy).

## The browser check

`scripts/e2e-restart.mjs` starts the built game with `vite preview` on a fixed local port and drives a normal Chrome process (persistent `--user-data-dir`, not an incognito context) over the DevTools protocol with `scripts/cdp.mjs`, which has no dependencies. `PK_CHROME` overrides the Chrome path. Cases, each its own PASS/FAIL line:

- `restart-killed`: play to a distinctive state (Forge cleared, Phase Step granted, off-centre), wait for the autosave to be stored and settle, `SIGKILL` Chrome, relaunch on the same profile: Continue is offered and the loaded run has the same area, score, shards, hp, verbs and position as the stored save.
- `other-origin`: the same profile on another port offers no save. Expected: localStorage belongs to the origin, so the port is part of where a save lives.
- `restart-quit`: quit to title, close Chrome the way a user does, relaunch: same checks.
- `storage-blocked`: `localStorage` throws `SecurityError`: the warning shows and the game still starts.
- `quota-full`: `setItem` throws `QuotaExceededError` for the adventure key: nothing is stored and the warning says "Could not save".

## Finding: the newest autosave can be lost if the browser is killed

Chrome does not write localStorage to disk at once. It batches commits (about 5 s after a write) and rate-limits them per origin, so while the game keeps saving, the newest save can sit in memory for a minute or more. A clean close flushes it; a `SIGKILL` or crash inside that window loses it. Measured with the game's own saves in Chrome 158: the newest save was **lost** when the browser was killed 15 s and 30 s after the save, **kept** at 150 s, and kept on every clean close. The game already saves on `pagehide` and when the tab is hidden, which covers a normal close. It cannot cover a crash, a kill, or a power loss inside the window. `restart-killed` therefore waits `--settle` ms (default 150 000) so it tests persistence, not that window. **Decision: accepted for v1, documented and not shrunk.** The reviewer accepted this window for v1 (card #118, comment 1415). The game keeps localStorage as its only save store. The bound is up to roughly one autosave interval, about a minute under Chrome's rate limiting. It applies only on a hard crash, a `SIGKILL` or power loss. The result is a rewind to the last committed save, never a corrupt save. The autosave throttle is `AutoSave` in `src/qol.ts`, which defaults to `minInterval = 20` seconds and is constructed with no argument at `src/game.ts:572`.

A write-through IndexedDB mirror is deferred, for three reasons. First, "load prefers the newest of the two" needs an async read before the title screen offers Continue (`src/game.ts`, `hasSavedRun`), which is an async boot-ordering change in the composition root. Second, a timestamp or mirror store has to live outside the record, because the serialized shape is fixed by SAVE #72. Third, the mirror would need clearing on quit and on new adventure (`clearRun` in `src/game.ts`), or an abandoned run would resurrect.
