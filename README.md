# Pixel Knight

A top-down, 2.5D action-adventure that runs in the browser. Built with three.js, TypeScript and Vite.

Design lives in the living spec: **[SPEC.md](SPEC.md)**. Edit it right here in the repo; it's the source of truth for what we're building.

AI agents (and humans catching up): current status and next steps are in [AGENTS.md](AGENTS.md).

## Getting started

Requires Node.js 22.6 or newer because `npm test` uses `--experimental-strip-types`.

```sh
npm install
npm run dev       # dev server with hot reload
npm run build     # typecheck + production build into dist/
npm run preview   # serve the production build locally
```

Controls: WASD or arrow keys to move.

Maps: new adventures start on **the Salt Road**, a hand-laid series of 19 rooms (gatehouse, abbey, mine). The original Sunlit Keep is still in Settings → Display → Map. Design rules and sources: [docs/pixel-knight/MAP-SERIES.md](docs/pixel-knight/MAP-SERIES.md).
Optional camera views: pick Top-down (default), First person or Third person (behind the knight) in Settings → Display → Camera, or press T in a run to cycle them. In first and third person, click the game to look with the mouse (Esc frees the cursor and pauses), or turn with U/O or the right stick. WASD walks and strafes relative to where you look.

The game is Pixel Knight (Pilot E2). Design notes are in [Pixel Knight 2.5D](docs/pilots/pixel-knight-neon.md); controls and systems are described there.

## Layout

```
index.html          page shell and the HUD
src/                game modules (loop, player, enemies, world, sprites, post)
public/px/          sprite sheets used by the game
assets-src/         source files (.blend etc.) that are not shipped
```

## Deploy

Pushing to `main` builds and deploys to GitHub Pages through `.github/workflows/deploy.yml`. The site is served at `/pixelknight/`.
One-time setup: in the GitHub repo, go to Settings → Pages → Source and pick **GitHub Actions**.
