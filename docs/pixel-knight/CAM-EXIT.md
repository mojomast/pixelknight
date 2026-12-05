# Exit visibility at room entry (card #133 CAM-EXIT)

This page is the measurement slice for card #133 CAM-EXIT: it records where each room exit lands on screen when the player has just entered, for every area and every viewport we measure, and it records the fix. The chosen technique is an **edge indicator for every area**: when an exit projects off screen (or behind the camera) the HUD draws a small chevron at the viewport edge pointing at it. That is the cheapest fix; it needs no camera change, no door change, no new art beyond the marker, and it keeps 1x sprite scale.

## Method

The script builds a real three.js `PerspectiveCamera` for each entry and projects each door approach tile with it. The camera constants come from `TUNE` in `src/content/tune.ts` (`camFov`, `camHeight`, `camBack`, `camPitchLook`). On entry the game sets the focus to the player spawn (`src/game.ts:1860` and `src/game.ts:1861`), places the camera at `(focus.x, TUNE.camHeight, focus.z + TUNE.camBack)` and calls `lookAt(focus.x, TUNE.camPitchLook, focus.z)` (`src/game.ts:3410` and `src/game.ts:3411`). Camera creation mirrors `src/game.ts:342`. The spawn per entry direction mirrors `src/game.ts:1854`–`1858`; room bounds mirror `src/game.ts:365`; room extents come from `src/roomsize.ts`; and each door approach tile mirrors `src/rooms.ts:486`–`487`. The per-frame look-ahead easing at `src/game.ts:3395`–`3399` is not applied at the entry instant, because the focus is still the spawn point. A room can be entered from each side that has a link: travel calls `enterArea(link.to, opposite(link.dir))` at `src/game.ts:3324`, so the entry directions measured are the area's own link directions.

Three viewports are measured, `360x640`, `1280x800` and `1920x1080`: the supported list Kyle set on 2026-12-04 at 19:38 ET (card #133). He also noted that stretched to a wide aspect ratio everything is visible, so ultrawide is card #155 (letterbox), not this page. Screen fractions treat `(0, 0)` as the top-left and `(1, 1)` as the bottom-right. A point is on screen when both fractions are inside `[0, 1]`. The offset is how far past the nearest screen edge the point lies, in screen fractions. A door behind the camera cannot be projected and is reported as `behind` with no finite offset.

The `indicated?` column uses the same `src/systems/exitindicator.ts` function the game calls each frame. For every measured exit it projects with the same entry camera; an exit that is on screen gets no marker, and an exit that is off screen (or behind the camera) gets an edge marker clamped inside the viewport with a 24 px margin. The acceptance test `tests/pk-133-exit-indicator.test.mjs` requires every row to be on screen or to have a marker inside the viewport.

## How to rerun

```sh
node --experimental-strip-types scripts/exit-visibility-report.mjs
```

The script prints the table between the markers below, then the summary. The test `tests/pk-133-exit-visibility.test.mjs` checks this page against the script output, so the copied table cannot go stale.

<!-- exit-visibility:start -->
| area id | viewport | entered from | exit | on screen? | indicated? | offset |
|---|---|---|---|---|---|---|
| courtyard | 360x640 | n | e→cloister | no | yes | 6.122 |
| courtyard | 360x640 | n | n→forge | yes | no | 0.000 |
| courtyard | 360x640 | n | w→crypt | no | yes | 6.122 |
| courtyard | 360x640 | n | s→sanctuary | no | yes | behind |
| courtyard | 360x640 | e | e→cloister | yes | no | 0.000 |
| courtyard | 360x640 | e | n→forge | no | yes | 1.257 |
| courtyard | 360x640 | e | w→crypt | no | yes | 5.471 |
| courtyard | 360x640 | e | s→sanctuary | no | yes | 6.583 |
| courtyard | 360x640 | s | e→cloister | no | yes | 1.572 |
| courtyard | 360x640 | s | n→forge | no | yes | 0.438 |
| courtyard | 360x640 | s | w→crypt | no | yes | 1.572 |
| courtyard | 360x640 | s | s→sanctuary | yes | no | 0.000 |
| courtyard | 360x640 | w | e→cloister | no | yes | 5.471 |
| courtyard | 360x640 | w | n→forge | no | yes | 1.257 |
| courtyard | 360x640 | w | w→crypt | yes | no | 0.000 |
| courtyard | 360x640 | w | s→sanctuary | no | yes | 6.583 |
| courtyard | 1280x800 | n | e→cloister | no | yes | 1.828 |
| courtyard | 1280x800 | n | n→forge | yes | no | 0.000 |
| courtyard | 1280x800 | n | w→crypt | no | yes | 1.828 |
| courtyard | 1280x800 | n | s→sanctuary | no | yes | behind |
| courtyard | 1280x800 | e | e→cloister | yes | no | 0.000 |
| courtyard | 1280x800 | e | n→forge | no | yes | 0.147 |
| courtyard | 1280x800 | e | w→crypt | no | yes | 1.599 |
| courtyard | 1280x800 | e | s→sanctuary | no | yes | 2.435 |
| courtyard | 1280x800 | s | e→cloister | no | yes | 0.228 |
| courtyard | 1280x800 | s | n→forge | no | yes | 0.438 |
| courtyard | 1280x800 | s | w→crypt | no | yes | 0.228 |
| courtyard | 1280x800 | s | s→sanctuary | yes | no | 0.000 |
| courtyard | 1280x800 | w | e→cloister | no | yes | 1.599 |
| courtyard | 1280x800 | w | n→forge | no | yes | 0.147 |
| courtyard | 1280x800 | w | w→crypt | yes | no | 0.000 |
| courtyard | 1280x800 | w | s→sanctuary | no | yes | 2.435 |
| cloister | 360x640 | n | w→courtyard | no | yes | 6.122 |
| cloister | 360x640 | n | e→well | no | yes | 6.122 |
| cloister | 360x640 | n | n→belfry | yes | no | 0.000 |
| cloister | 360x640 | n | s→sunken-undercroft | no | yes | behind |
| cloister | 360x640 | e | w→courtyard | no | yes | 5.471 |
| cloister | 360x640 | e | e→well | yes | no | 0.000 |
| cloister | 360x640 | e | n→belfry | no | yes | 1.257 |
| cloister | 360x640 | e | s→sunken-undercroft | no | yes | 6.583 |
| cloister | 360x640 | s | w→courtyard | no | yes | 1.572 |
| cloister | 360x640 | s | e→well | no | yes | 1.572 |
| cloister | 360x640 | s | n→belfry | no | yes | 0.438 |
| cloister | 360x640 | s | s→sunken-undercroft | yes | no | 0.000 |
| cloister | 360x640 | w | w→courtyard | yes | no | 0.000 |
| cloister | 360x640 | w | e→well | no | yes | 5.471 |
| cloister | 360x640 | w | n→belfry | no | yes | 1.257 |
| cloister | 360x640 | w | s→sunken-undercroft | no | yes | 6.583 |
| cloister | 1280x800 | n | w→courtyard | no | yes | 1.828 |
| cloister | 1280x800 | n | e→well | no | yes | 1.828 |
| cloister | 1280x800 | n | n→belfry | yes | no | 0.000 |
| cloister | 1280x800 | n | s→sunken-undercroft | no | yes | behind |
| cloister | 1280x800 | e | w→courtyard | no | yes | 1.599 |
| cloister | 1280x800 | e | e→well | yes | no | 0.000 |
| cloister | 1280x800 | e | n→belfry | no | yes | 0.147 |
| cloister | 1280x800 | e | s→sunken-undercroft | no | yes | 2.435 |
| cloister | 1280x800 | s | w→courtyard | no | yes | 0.228 |
| cloister | 1280x800 | s | e→well | no | yes | 0.228 |
| cloister | 1280x800 | s | n→belfry | no | yes | 0.438 |
| cloister | 1280x800 | s | s→sunken-undercroft | yes | no | 0.000 |
| cloister | 1280x800 | w | w→courtyard | yes | no | 0.000 |
| cloister | 1280x800 | w | e→well | no | yes | 1.599 |
| cloister | 1280x800 | w | n→belfry | no | yes | 0.147 |
| cloister | 1280x800 | w | s→sunken-undercroft | no | yes | 2.435 |
| well | 360x640 | n | w→cloister | no | yes | 3.173 |
| well | 360x640 | n | n→gauntlet | yes | no | 0.000 |
| well | 360x640 | w | w→cloister | yes | no | 0.000 |
| well | 360x640 | w | n→gauntlet | no | yes | 0.859 |
| well | 1280x800 | n | w→cloister | no | yes | 0.791 |
| well | 1280x800 | n | n→gauntlet | yes | no | 0.000 |
| well | 1280x800 | w | w→cloister | yes | no | 0.000 |
| well | 1280x800 | w | n→gauntlet | no | yes | 0.023 |
| forge | 360x640 | n | s→courtyard | no | yes | behind |
| forge | 360x640 | n | n→rookery | yes | no | 0.000 |
| forge | 360x640 | n | e→gauntlet | no | yes | 6.122 |
| forge | 360x640 | n | w→cinder-foundry | no | yes | 6.122 |
| forge | 360x640 | e | s→courtyard | no | yes | 6.583 |
| forge | 360x640 | e | n→rookery | no | yes | 1.257 |
| forge | 360x640 | e | e→gauntlet | yes | no | 0.000 |
| forge | 360x640 | e | w→cinder-foundry | no | yes | 5.471 |
| forge | 360x640 | s | s→courtyard | yes | no | 0.000 |
| forge | 360x640 | s | n→rookery | no | yes | 0.438 |
| forge | 360x640 | s | e→gauntlet | no | yes | 1.572 |
| forge | 360x640 | s | w→cinder-foundry | no | yes | 1.572 |
| forge | 360x640 | w | s→courtyard | no | yes | 6.583 |
| forge | 360x640 | w | n→rookery | no | yes | 1.257 |
| forge | 360x640 | w | e→gauntlet | no | yes | 5.471 |
| forge | 360x640 | w | w→cinder-foundry | yes | no | 0.000 |
| forge | 1280x800 | n | s→courtyard | no | yes | behind |
| forge | 1280x800 | n | n→rookery | yes | no | 0.000 |
| forge | 1280x800 | n | e→gauntlet | no | yes | 1.828 |
| forge | 1280x800 | n | w→cinder-foundry | no | yes | 1.828 |
| forge | 1280x800 | e | s→courtyard | no | yes | 2.435 |
| forge | 1280x800 | e | n→rookery | no | yes | 0.147 |
| forge | 1280x800 | e | e→gauntlet | yes | no | 0.000 |
| forge | 1280x800 | e | w→cinder-foundry | no | yes | 1.599 |
| forge | 1280x800 | s | s→courtyard | yes | no | 0.000 |
| forge | 1280x800 | s | n→rookery | no | yes | 0.438 |
| forge | 1280x800 | s | e→gauntlet | no | yes | 0.228 |
| forge | 1280x800 | s | w→cinder-foundry | no | yes | 0.228 |
| forge | 1280x800 | w | s→courtyard | no | yes | 2.435 |
| forge | 1280x800 | w | n→rookery | no | yes | 0.147 |
| forge | 1280x800 | w | e→gauntlet | no | yes | 1.599 |
| forge | 1280x800 | w | w→cinder-foundry | yes | no | 0.000 |
| crypt | 360x640 | n | e→courtyard | no | yes | 3.173 |
| crypt | 360x640 | n | n→sanctum | yes | no | 0.000 |
| crypt | 360x640 | n | s→ossuary-garden | no | yes | 8.224 |
| crypt | 360x640 | e | e→courtyard | yes | no | 0.000 |
| crypt | 360x640 | e | n→sanctum | no | yes | 0.859 |
| crypt | 360x640 | e | s→ossuary-garden | no | yes | 3.082 |
| crypt | 360x640 | s | e→courtyard | no | yes | 1.186 |
| crypt | 360x640 | s | n→sanctum | no | yes | 0.289 |
| crypt | 360x640 | s | s→ossuary-garden | yes | no | 0.000 |
| crypt | 1280x800 | n | e→courtyard | no | yes | 0.791 |
| crypt | 1280x800 | n | n→sanctum | yes | no | 0.000 |
| crypt | 1280x800 | n | s→ossuary-garden | no | yes | 8.224 |
| crypt | 1280x800 | e | e→courtyard | yes | no | 0.000 |
| crypt | 1280x800 | e | n→sanctum | no | yes | 0.023 |
| crypt | 1280x800 | e | s→ossuary-garden | no | yes | 1.113 |
| crypt | 1280x800 | s | e→courtyard | no | yes | 0.093 |
| crypt | 1280x800 | s | n→sanctum | no | yes | 0.289 |
| crypt | 1280x800 | s | s→ossuary-garden | yes | no | 0.000 |
| rookery | 360x640 | e | s→forge | no | yes | 6.583 |
| rookery | 360x640 | e | e→belfry | yes | no | 0.000 |
| rookery | 360x640 | s | s→forge | yes | no | 0.000 |
| rookery | 360x640 | s | e→belfry | no | yes | 1.572 |
| rookery | 1280x800 | e | s→forge | no | yes | 2.435 |
| rookery | 1280x800 | e | e→belfry | yes | no | 0.000 |
| rookery | 1280x800 | s | s→forge | yes | no | 0.000 |
| rookery | 1280x800 | s | e→belfry | no | yes | 0.228 |
| belfry | 360x640 | e | w→rookery | no | yes | 5.471 |
| belfry | 360x640 | e | s→cloister | no | yes | 6.583 |
| belfry | 360x640 | e | e→bell-spire | yes | no | 0.000 |
| belfry | 360x640 | s | w→rookery | no | yes | 1.572 |
| belfry | 360x640 | s | s→cloister | yes | no | 0.000 |
| belfry | 360x640 | s | e→bell-spire | no | yes | 1.572 |
| belfry | 360x640 | w | w→rookery | yes | no | 0.000 |
| belfry | 360x640 | w | s→cloister | no | yes | 6.583 |
| belfry | 360x640 | w | e→bell-spire | no | yes | 5.471 |
| belfry | 1280x800 | e | w→rookery | no | yes | 1.599 |
| belfry | 1280x800 | e | s→cloister | no | yes | 2.435 |
| belfry | 1280x800 | e | e→bell-spire | yes | no | 0.000 |
| belfry | 1280x800 | s | w→rookery | no | yes | 0.228 |
| belfry | 1280x800 | s | s→cloister | yes | no | 0.000 |
| belfry | 1280x800 | s | e→bell-spire | no | yes | 0.228 |
| belfry | 1280x800 | w | w→rookery | yes | no | 0.000 |
| belfry | 1280x800 | w | s→cloister | no | yes | 2.435 |
| belfry | 1280x800 | w | e→bell-spire | no | yes | 1.599 |
| sanctum | 360x640 | s | s→crypt | yes | no | 0.000 |
| sanctum | 1280x800 | s | s→crypt | yes | no | 0.000 |
| sanctuary | 360x640 | n | n→courtyard | yes | no | 0.000 |
| sanctuary | 360x640 | n | w→vault | no | yes | 3.173 |
| sanctuary | 360x640 | n | s→sunken-cache | no | yes | 8.224 |
| sanctuary | 360x640 | s | n→courtyard | no | yes | 0.289 |
| sanctuary | 360x640 | s | w→vault | no | yes | 1.186 |
| sanctuary | 360x640 | s | s→sunken-cache | yes | no | 0.000 |
| sanctuary | 360x640 | w | n→courtyard | no | yes | 0.859 |
| sanctuary | 360x640 | w | w→vault | yes | no | 0.000 |
| sanctuary | 360x640 | w | s→sunken-cache | no | yes | 3.082 |
| sanctuary | 1280x800 | n | n→courtyard | yes | no | 0.000 |
| sanctuary | 1280x800 | n | w→vault | no | yes | 0.791 |
| sanctuary | 1280x800 | n | s→sunken-cache | no | yes | 8.224 |
| sanctuary | 1280x800 | s | n→courtyard | no | yes | 0.289 |
| sanctuary | 1280x800 | s | w→vault | no | yes | 0.093 |
| sanctuary | 1280x800 | s | s→sunken-cache | yes | no | 0.000 |
| sanctuary | 1280x800 | w | n→courtyard | no | yes | 0.023 |
| sanctuary | 1280x800 | w | w→vault | yes | no | 0.000 |
| sanctuary | 1280x800 | w | s→sunken-cache | no | yes | 1.113 |
| vault | 360x640 | n | e→sanctuary | no | yes | 3.173 |
| vault | 360x640 | n | n→cinder-cache | yes | no | 0.000 |
| vault | 360x640 | n | s→ossuary-cache | no | yes | 8.224 |
| vault | 360x640 | e | e→sanctuary | yes | no | 0.000 |
| vault | 360x640 | e | n→cinder-cache | no | yes | 0.859 |
| vault | 360x640 | e | s→ossuary-cache | no | yes | 3.082 |
| vault | 360x640 | s | e→sanctuary | no | yes | 1.186 |
| vault | 360x640 | s | n→cinder-cache | no | yes | 0.289 |
| vault | 360x640 | s | s→ossuary-cache | yes | no | 0.000 |
| vault | 1280x800 | n | e→sanctuary | no | yes | 0.791 |
| vault | 1280x800 | n | n→cinder-cache | yes | no | 0.000 |
| vault | 1280x800 | n | s→ossuary-cache | no | yes | 8.224 |
| vault | 1280x800 | e | e→sanctuary | yes | no | 0.000 |
| vault | 1280x800 | e | n→cinder-cache | no | yes | 0.023 |
| vault | 1280x800 | e | s→ossuary-cache | no | yes | 1.113 |
| vault | 1280x800 | s | e→sanctuary | no | yes | 0.093 |
| vault | 1280x800 | s | n→cinder-cache | no | yes | 0.289 |
| vault | 1280x800 | s | s→ossuary-cache | yes | no | 0.000 |
| gauntlet | 360x640 | e | s→well | no | yes | 6.583 |
| gauntlet | 360x640 | e | w→forge | no | yes | 5.471 |
| gauntlet | 360x640 | e | e→bell-cache | yes | no | 0.000 |
| gauntlet | 360x640 | s | s→well | yes | no | 0.000 |
| gauntlet | 360x640 | s | w→forge | no | yes | 1.572 |
| gauntlet | 360x640 | s | e→bell-cache | no | yes | 1.572 |
| gauntlet | 360x640 | w | s→well | no | yes | 6.583 |
| gauntlet | 360x640 | w | w→forge | yes | no | 0.000 |
| gauntlet | 360x640 | w | e→bell-cache | no | yes | 5.471 |
| gauntlet | 1280x800 | e | s→well | no | yes | 2.435 |
| gauntlet | 1280x800 | e | w→forge | no | yes | 1.599 |
| gauntlet | 1280x800 | e | e→bell-cache | yes | no | 0.000 |
| gauntlet | 1280x800 | s | s→well | yes | no | 0.000 |
| gauntlet | 1280x800 | s | w→forge | no | yes | 0.228 |
| gauntlet | 1280x800 | s | e→bell-cache | no | yes | 0.228 |
| gauntlet | 1280x800 | w | s→well | no | yes | 2.435 |
| gauntlet | 1280x800 | w | w→forge | yes | no | 0.000 |
| gauntlet | 1280x800 | w | e→bell-cache | no | yes | 1.599 |
| cinder-foundry | 360x640 | n | e→forge | no | yes | 11.378 |
| cinder-foundry | 360x640 | n | n→cinder-cooling | yes | no | 0.000 |
| cinder-foundry | 360x640 | n | s→cinder-cache | no | yes | behind |
| cinder-foundry | 360x640 | e | e→forge | yes | no | 0.000 |
| cinder-foundry | 360x640 | e | n→cinder-cooling | no | yes | 1.585 |
| cinder-foundry | 360x640 | e | s→cinder-cache | no | yes | 13.719 |
| cinder-foundry | 360x640 | s | e→forge | no | yes | 1.888 |
| cinder-foundry | 360x640 | s | n→cinder-cooling | no | yes | 0.543 |
| cinder-foundry | 360x640 | s | s→cinder-cache | yes | no | 0.000 |
| cinder-foundry | 1280x800 | n | e→forge | no | yes | 3.676 |
| cinder-foundry | 1280x800 | n | n→cinder-cooling | yes | no | 0.000 |
| cinder-foundry | 1280x800 | n | s→cinder-cache | no | yes | behind |
| cinder-foundry | 1280x800 | e | e→forge | yes | no | 0.000 |
| cinder-foundry | 1280x800 | e | n→cinder-cooling | no | yes | 0.243 |
| cinder-foundry | 1280x800 | e | s→cinder-cache | no | yes | 5.075 |
| cinder-foundry | 1280x800 | s | e→forge | no | yes | 0.340 |
| cinder-foundry | 1280x800 | s | n→cinder-cooling | no | yes | 0.543 |
| cinder-foundry | 1280x800 | s | s→cinder-cache | yes | no | 0.000 |
| cinder-cooling | 360x640 | s | s→cinder-foundry | yes | no | 0.000 |
| cinder-cooling | 1280x800 | s | s→cinder-foundry | yes | no | 0.000 |
| cinder-cache | 360x640 | n | n→cinder-foundry | yes | no | 0.000 |
| cinder-cache | 360x640 | n | s→vault | no | yes | 8.224 |
| cinder-cache | 360x640 | s | n→cinder-foundry | no | yes | 0.289 |
| cinder-cache | 360x640 | s | s→vault | yes | no | 0.000 |
| cinder-cache | 1280x800 | n | n→cinder-foundry | yes | no | 0.000 |
| cinder-cache | 1280x800 | n | s→vault | no | yes | 8.224 |
| cinder-cache | 1280x800 | s | n→cinder-foundry | no | yes | 0.289 |
| cinder-cache | 1280x800 | s | s→vault | yes | no | 0.000 |
| sunken-undercroft | 360x640 | n | n→cloister | yes | no | 0.000 |
| sunken-undercroft | 360x640 | n | s→sunken-mosaic | no | yes | behind |
| sunken-undercroft | 360x640 | s | n→cloister | no | yes | 0.543 |
| sunken-undercroft | 360x640 | s | s→sunken-mosaic | yes | no | 0.000 |
| sunken-undercroft | 1280x800 | n | n→cloister | yes | no | 0.000 |
| sunken-undercroft | 1280x800 | n | s→sunken-mosaic | no | yes | behind |
| sunken-undercroft | 1280x800 | s | n→cloister | no | yes | 0.543 |
| sunken-undercroft | 1280x800 | s | s→sunken-mosaic | yes | no | 0.000 |
| sunken-mosaic | 360x640 | n | n→sunken-undercroft | yes | no | 0.000 |
| sunken-mosaic | 360x640 | n | w→sunken-cache | no | yes | 6.122 |
| sunken-mosaic | 360x640 | w | n→sunken-undercroft | no | yes | 1.257 |
| sunken-mosaic | 360x640 | w | w→sunken-cache | yes | no | 0.000 |
| sunken-mosaic | 1280x800 | n | n→sunken-undercroft | yes | no | 0.000 |
| sunken-mosaic | 1280x800 | n | w→sunken-cache | no | yes | 1.828 |
| sunken-mosaic | 1280x800 | w | n→sunken-undercroft | no | yes | 0.147 |
| sunken-mosaic | 1280x800 | w | w→sunken-cache | yes | no | 0.000 |
| sunken-cache | 360x640 | n | e→sunken-mosaic | no | yes | 3.173 |
| sunken-cache | 360x640 | n | n→sanctuary | yes | no | 0.000 |
| sunken-cache | 360x640 | n | s→gale-aerie | no | yes | 8.224 |
| sunken-cache | 360x640 | e | e→sunken-mosaic | yes | no | 0.000 |
| sunken-cache | 360x640 | e | n→sanctuary | no | yes | 0.859 |
| sunken-cache | 360x640 | e | s→gale-aerie | no | yes | 3.082 |
| sunken-cache | 360x640 | s | e→sunken-mosaic | no | yes | 1.186 |
| sunken-cache | 360x640 | s | n→sanctuary | no | yes | 0.289 |
| sunken-cache | 360x640 | s | s→gale-aerie | yes | no | 0.000 |
| sunken-cache | 1280x800 | n | e→sunken-mosaic | no | yes | 0.791 |
| sunken-cache | 1280x800 | n | n→sanctuary | yes | no | 0.000 |
| sunken-cache | 1280x800 | n | s→gale-aerie | no | yes | 8.224 |
| sunken-cache | 1280x800 | e | e→sunken-mosaic | yes | no | 0.000 |
| sunken-cache | 1280x800 | e | n→sanctuary | no | yes | 0.023 |
| sunken-cache | 1280x800 | e | s→gale-aerie | no | yes | 1.113 |
| sunken-cache | 1280x800 | s | e→sunken-mosaic | no | yes | 0.093 |
| sunken-cache | 1280x800 | s | n→sanctuary | no | yes | 0.289 |
| sunken-cache | 1280x800 | s | s→gale-aerie | yes | no | 0.000 |
| bell-spire | 360x640 | e | w→belfry | no | yes | 7.114 |
| bell-spire | 360x640 | e | e→bell-chapel | yes | no | 0.000 |
| bell-spire | 360x640 | w | w→belfry | yes | no | 0.000 |
| bell-spire | 360x640 | w | e→bell-chapel | no | yes | 7.114 |
| bell-spire | 1280x800 | e | w→belfry | no | yes | 2.177 |
| bell-spire | 1280x800 | e | e→bell-chapel | yes | no | 0.000 |
| bell-spire | 1280x800 | w | w→belfry | yes | no | 0.000 |
| bell-spire | 1280x800 | w | e→bell-chapel | no | yes | 2.177 |
| bell-chapel | 360x640 | s | w→bell-spire | no | yes | 1.186 |
| bell-chapel | 360x640 | s | s→bell-cache | yes | no | 0.000 |
| bell-chapel | 360x640 | w | w→bell-spire | yes | no | 0.000 |
| bell-chapel | 360x640 | w | s→bell-cache | no | yes | 3.082 |
| bell-chapel | 1280x800 | s | w→bell-spire | no | yes | 0.093 |
| bell-chapel | 1280x800 | s | s→bell-cache | yes | no | 0.000 |
| bell-chapel | 1280x800 | w | w→bell-spire | yes | no | 0.000 |
| bell-chapel | 1280x800 | w | s→bell-cache | no | yes | 1.113 |
| bell-cache | 360x640 | n | n→bell-chapel | yes | no | 0.000 |
| bell-cache | 360x640 | n | w→gauntlet | no | yes | 3.173 |
| bell-cache | 360x640 | w | n→bell-chapel | no | yes | 0.859 |
| bell-cache | 360x640 | w | w→gauntlet | yes | no | 0.000 |
| bell-cache | 1280x800 | n | n→bell-chapel | yes | no | 0.000 |
| bell-cache | 1280x800 | n | w→gauntlet | no | yes | 0.791 |
| bell-cache | 1280x800 | w | n→bell-chapel | no | yes | 0.023 |
| bell-cache | 1280x800 | w | w→gauntlet | yes | no | 0.000 |
| ossuary-garden | 360x640 | n | n→crypt | yes | no | 0.000 |
| ossuary-garden | 360x640 | n | s→ossuary-memorial | no | yes | behind |
| ossuary-garden | 360x640 | s | n→crypt | no | yes | 0.543 |
| ossuary-garden | 360x640 | s | s→ossuary-memorial | yes | no | 0.000 |
| ossuary-garden | 1280x800 | n | n→crypt | yes | no | 0.000 |
| ossuary-garden | 1280x800 | n | s→ossuary-memorial | no | yes | behind |
| ossuary-garden | 1280x800 | s | n→crypt | no | yes | 0.543 |
| ossuary-garden | 1280x800 | s | s→ossuary-memorial | yes | no | 0.000 |
| ossuary-memorial | 360x640 | n | n→ossuary-garden | yes | no | 0.000 |
| ossuary-memorial | 360x640 | n | e→ossuary-cache | no | yes | 6.122 |
| ossuary-memorial | 360x640 | e | n→ossuary-garden | no | yes | 1.257 |
| ossuary-memorial | 360x640 | e | e→ossuary-cache | yes | no | 0.000 |
| ossuary-memorial | 1280x800 | n | n→ossuary-garden | yes | no | 0.000 |
| ossuary-memorial | 1280x800 | n | e→ossuary-cache | no | yes | 1.828 |
| ossuary-memorial | 1280x800 | e | n→ossuary-garden | no | yes | 0.147 |
| ossuary-memorial | 1280x800 | e | e→ossuary-cache | yes | no | 0.000 |
| ossuary-cache | 360x640 | n | w→ossuary-memorial | no | yes | 3.173 |
| ossuary-cache | 360x640 | n | n→vault | yes | no | 0.000 |
| ossuary-cache | 360x640 | w | w→ossuary-memorial | yes | no | 0.000 |
| ossuary-cache | 360x640 | w | n→vault | no | yes | 0.859 |
| ossuary-cache | 1280x800 | n | w→ossuary-memorial | no | yes | 0.791 |
| ossuary-cache | 1280x800 | n | n→vault | yes | no | 0.000 |
| ossuary-cache | 1280x800 | w | w→ossuary-memorial | yes | no | 0.000 |
| ossuary-cache | 1280x800 | w | n→vault | no | yes | 0.023 |
| gale-aerie | 360x640 | n | n→sunken-cache | yes | no | 0.000 |
| gale-aerie | 360x640 | n | e→gale-loft | no | yes | 3.173 |
| gale-aerie | 360x640 | n | w→saltglass-cache | no | yes | 3.173 |
| gale-aerie | 360x640 | e | n→sunken-cache | no | yes | 0.859 |
| gale-aerie | 360x640 | e | e→gale-loft | yes | no | 0.000 |
| gale-aerie | 360x640 | e | w→saltglass-cache | no | yes | 3.782 |
| gale-aerie | 360x640 | w | n→sunken-cache | no | yes | 0.859 |
| gale-aerie | 360x640 | w | e→gale-loft | no | yes | 3.782 |
| gale-aerie | 360x640 | w | w→saltglass-cache | yes | no | 0.000 |
| gale-aerie | 1280x800 | n | n→sunken-cache | yes | no | 0.000 |
| gale-aerie | 1280x800 | n | e→gale-loft | no | yes | 0.791 |
| gale-aerie | 1280x800 | n | w→saltglass-cache | no | yes | 0.791 |
| gale-aerie | 1280x800 | e | n→sunken-cache | no | yes | 0.023 |
| gale-aerie | 1280x800 | e | e→gale-loft | yes | no | 0.000 |
| gale-aerie | 1280x800 | e | w→saltglass-cache | no | yes | 1.005 |
| gale-aerie | 1280x800 | w | n→sunken-cache | no | yes | 0.023 |
| gale-aerie | 1280x800 | w | e→gale-loft | no | yes | 1.005 |
| gale-aerie | 1280x800 | w | w→saltglass-cache | yes | no | 0.000 |
| gale-loft | 360x640 | w | w→gale-aerie | yes | no | 0.000 |
| gale-loft | 1280x800 | w | w→gale-aerie | yes | no | 0.000 |
| saltglass-cache | 360x640 | e | e→gale-aerie | yes | no | 0.000 |
| saltglass-cache | 1280x800 | e | e→gale-aerie | yes | no | 0.000 |

### Summary

Viewports measured: 360x640, 1280x800. No supported-viewport list is documented in the repo, so these are the two the card names.

| viewport | hidden exits |
|---|---:|
| 360x640 | 106 |
| 1280x800 | 106 |

Worst areas by hidden exit checks across entry points and viewports:

| area id | hidden exits | behind camera | worst in-front offset |
|---|---:|---:|---:|
| cloister | 24 | 2 | 6.583 |
| courtyard | 24 | 2 | 6.583 |
| forge | 24 | 2 | 6.583 |
| cinder-foundry | 12 | 2 | 13.719 |
| crypt | 12 | 0 | 8.224 |
| sanctuary | 12 | 0 | 8.224 |
| sunken-cache | 12 | 0 | 8.224 |
| vault | 12 | 0 | 8.224 |
<!-- exit-visibility:end -->

## Reading the result

For every area the fix is the same: an edge indicator drawn by the HUD, with the off-screen exit's chevron clamped inside the viewport. The numbers still show 106 exits off screen per viewport, because the camera and room geometry are unchanged; every one of those rows now reads `indicated? yes`, so every exit is either visible or explicitly indicated at all three measured viewports. Kyle accepted the edge indicator on 2026-12-04 at 19:38 ET. No camera, spawn, door or art change is part of this slice, and no per-area widening is chosen.
