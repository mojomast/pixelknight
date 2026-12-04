# Save format: versions, migration and what may break a save (card #72)

Status: **proposal.** The code for the run save is in `src/runsave.ts`. The compatibility rule in section 3 is mine; the owners ratify it. Wording shown to the player is placeholder text.

## 1. What is stored today

Twelve browser `localStorage` keys, plus four stash slots, each described in its store's row: `pixel-knight-neon-run-unreadable`, `pixel-knight-neon-extra-v1-unreadable`, `pixel-knight-neon-codex-v1-unreadable` and `pixel_knight_neon_meta_v1_backup`. "Version handling" is what the loader does with a document it does not understand, read from the code on `main` at the time of writing.

| Key | Written by | Version handling | A newer or broken document is |
|---|---|---|---|
| `pixel-knight-neon-run-v1` | `src/runsave.ts` | `v` field, currently 1, migration chain | **kept**: copied to `pixel-knight-neon-run-unreadable` before it is replaced, and the player is told (this card) |
| `pixel-knight-neon-extra-v1` | `src/extrasave.ts` | `v` field, `v !== 1` falls back to empty | **kept**: copied to `pixel-knight-neon-extra-v1-unreadable` before the next save replaces it, and the player is told (section 6) |
| `pixel-knight-neon-codex-v1` | `src/storyflow.ts` | `v` field, `v !== 1` falls back to empty | **kept**: copied to `pixel-knight-neon-codex-v1-unreadable` before the next save replaces it, and the player is told (section 6) |
| `pixel_knight_neon_meta_v1` | `src/meta.ts` | `v` field, currently 2 (a missing `v` reads as 1), migration 1→2 | **kept**: a document that is not the current version is copied to `pixel_knight_neon_meta_v1_backup` before `saveMeta` replaces it, and the player is told (section 6) |
| `pixel_knight_neon_opts_v1` | `src/meta.ts` | none | replaced by defaults on a parse error |
| `pixel_knight_neon_setup_v1` | `src/runmods.ts` | none | replaced by defaults on a parse error |
| `pixel_knight_neon_binds_v2` | `src/pad.ts` | version in the key name | replaced by defaults on a parse error |
| `pixel_knight_neon_coach_v1` | `src/coach.ts` | none (a fixed step id; an unknown value reads as `move`) | reads as `move` again at the next load |
| `pixel_knight_neon_meta_v1_backup` | `src/meta.ts` (`META_BACKUP_KEY`) | not versioned: it is the kept copy of a meta document that is not the current version | kept as-is; the old meta is left in place if this slot cannot be written, and at most one backup exists |
| `pixel-knight-neon-settings-v1`, `-map-fog-v1`, `-map-markers-v1` | `src/game.ts` | not audited in this pass | not audited |

This card's code covers the run save. Card #128 extends the same keep-and-tell rule to `extra`, `codex` and `meta` (section 6). `opts`, `setup` and `binds` are still unprotected.

## 2. What changed in the run save

- `inspectRun(raw)` reports one of `none`, `ok` (with `migratedFrom`), `future` (a version newer than this build knows) or `corrupt`. `parseRun` is a thin wrapper that returns the run or `null`, so existing callers and tests behave the same.
- `RUN_MIGRATIONS[n]` turns a version-n document into version n+1; `migrateRunDocument` walks the chain. The table is empty because version 1 is the only shape that has shipped.
- `stashUnreadableRun(store)` copies an unreadable save to `pixel-knight-neon-run-unreadable` (one slot) and leaves a readable or missing save alone. It runs inside `src/runsave.ts`, called from `writeRunSave` (before an autosave replaces the key) and from `clearRunSave` (which deletes the key when a new adventure starts); `game.ts` only calls those two wrappers (`clearRunSave` at `src/game.ts:1670`, `writeRunSave` at `src/game.ts:1726`); the definitions are in `src/runsave.ts:201` and `src/runsave.ts:207`. The second place mattered: starting a new adventure was deleting a corrupt save before any autosave ran. Only the `clearRunSave` call site is pinned by a test: removing it turns two tests red, while removing the `writeRunSave` site leaves every test green, so that one is belt-and-braces on the reasoning above and not proven by anything. A test that stomps the save key mid-run and checks the backup would close that.
- At boot, a `future` or `corrupt` save shows a short notice instead of silently hiding Continue.

## 3. The compatibility rule (proposal)

1. **Additive change: no bump.** An additive change is a new optional field whose absence is either a fixed default or a one-time degradation that loses no progress, and whose presence changes nothing for a save that has it. A missing field is read as that default. Old saves load unchanged. The room-RNG field (#94) is the second kind: a save written before it loads fine, and the only cost is that the hall it was saved in re-rolls its squad from the start of the run's seed sequence instead of continuing it. Nothing is lost, so it needs no bump.
2. **Anything else bumps the version.** Changing the meaning or shape of a field, renaming one, or removing one needs a new `RUN_VERSION`, a migration from the previous version in `RUN_MIGRATIONS`, and a fixture of the old shape (step 4 below).
3. **Never erase progress silently.** A save that cannot be read is copied aside, and the player is told. A save from a newer version is refused, kept, and never overwritten without that copy. At most one backup is kept.
4. **Best effort, not a guarantee.** A save may be dropped, with the notice, only when no migration can map it (for example a removed area). Everything else is carried forward.

## 4. Bump procedure (for the next person who changes the run save)

1. Decide with rule 1 and 2 whether this is a bump. If not, add the optional field to `RunSave`, make `readRunDocument` keep it only when valid, and stop.
2. Raise `RUN_VERSION` in `src/runsave.ts` and widen the `v` field of `RunSave` to the new number.
3. Add `RUN_MIGRATIONS[<old version>]`: a function from the old document to the new one. Keep it pure.
4. Copy a real save of the old shape into `tests/fixtures/` (see `run-v1-s36.json`) and add a test that loads it and asserts the result field by field, as `pk-s72-save-format.test.mjs` does for version 1.
5. **Update the tests that pin the version on purpose.** `tests/pk-s36-save.test.mjs` asserts `RUN_VERSION === 1` and that a `v: 2` save is rejected. Both are correct today and both must change in the same commit as the bump, with the owners' sign-off. Do not loosen them any other way.
6. Run `npm test`, `npm run typecheck`, `npm run build` and `npm run check:boundaries`.

## 5. What is not done

- No export or import path (the card says "if cheap"; it is not).
- `extra`, `codex` and `meta` have no migration chain but keep a one-slot stash (section 6). `opts`, `setup` and `binds` have neither. Section 1 shows which can lose data.
- The player-facing notice text is a placeholder, and I have not checked where it appears on the title screen in a real browser.
- There is no version bump in this pass: version 1 is the only shipped shape. Card #94 added an optional `rng` field inside version 1 on purpose (rule 1). It is in version 1 on `main` since `d7b12b5` (PR #46). No bump was needed. A save written before the field loads with the hall it was saved in re-rolled from the start of the run's seed sequence.

## 6. Other stores (#128)

`src/savestore.ts` applies the same keep-and-tell rule to the long-lived stores. Before a write, it inspects the stored document and, only when it is from a newer version or cannot be read, copies the exact text to a one-slot backup.

| Store | Live key | Backup slot |
|---|---|---|
| Arena and shop progress (`extra`) | `pixel-knight-neon-extra-v1` | `pixel-knight-neon-extra-v1-unreadable` |
| Codex, lore and achievements (`codex`) | `pixel-knight-neon-codex-v1` | `pixel-knight-neon-codex-v1-unreadable` |
| Upgrades and relics (`meta`) | `pixel_knight_neon_meta_v1` | `pixel_knight_neon_meta_v1_backup` |

A readable or missing document is left alone and nothing is copied. At boot the title notice shows the first problem found among the run save, the extra store, the codex and the meta store (or the blocked-storage notice).
