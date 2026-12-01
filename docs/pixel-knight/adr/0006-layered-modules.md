# Layered modules with a boundary ratchet

- Status: Accepted for the Pixel Knight Neon pilot (2026-12-01)
- Not a SPEC.md decision

## Context

Rules, content, platform code and three.js had grown into one flat `src/` folder, so a rules change and a renderer change touched the same files and a Godot or Unity port had no clean seam. The plan, the layers and the porting guide are in [MODULARITY.md](../MODULARITY.md); this record is the decision to adopt them.

## Decision

Every file under `src/` belongs to one of eight layers: `content`, `core`, `ports`, `render`, `platform`, `ui`, `mixed` and `app`. New code lives in `src/core/`, `src/content/`, `src/ports/` or `src/adapters/`; the folder sets the layer. A layer may import only from the layers allowed in `scripts/check-boundaries.mjs`.

`npm run check:boundaries` (part of `npm test`, via `tests/pk-boundaries.test.mjs`) enforces the rules. It is a ratchet: a new violation fails the check, and a `DEBT` entry that no longer happens fails as `STALE DEBT`, so the list can only shrink. This pass leaves `DEBT` empty.

The older root modules stay where they are. The approved wiring tests import `src/game.ts` by path (`from './shop'`) and read it as text, so moving a root module would break the tests without changing behaviour. Instead each old module re-exports its table from the new home, and `LEGACY_LAYER` records its layer. Behaviour, numbers, text, save keys and save formats did not change.

## Consequences

- A new file has an obvious home, and the check rejects an unclassified file or a forbidden import.
- `core`, `content` and `ports` stay pure, so the `node --experimental-strip-types` tests can load them and a port can reuse the rules.
- The `mixed` layer is a holding pen: `enemy.ts` and `rooms.ts` still fuse simulation with their three.js view, and no new file may join it. `src/core/projectilesim.ts` (projectiles) and `src/ports/view.ts` (the player's `ActorView`) show the two ways out.
- When a slice lands, its `DEBT` line is deleted in the same change, and [ARCHITECTURE.md](../ARCHITECTURE.md) and [MODULARITY.md](../MODULARITY.md) are updated so the codemap stays true.
