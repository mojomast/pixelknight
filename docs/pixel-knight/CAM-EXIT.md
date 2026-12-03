# Exit visibility at room entry (card #133 CAM-EXIT)

This page is the measurement slice for card #133 CAM-EXIT: before any fix, it records where each room exit lands on screen when the player has just entered, for every area and every viewport we measure. It measures only. It does not choose a camera fix, and no fix is chosen yet; the fix choice per area comes in a later slice.

## Method

The script builds a real three.js `PerspectiveCamera` for each entry and projects each door approach tile with it. The camera constants come from `TUNE` in `src/content/tune.ts` (`camFov`, `camHeight`, `camBack`, `camPitchLook`). On entry the game sets the focus to the player spawn (`src/game.ts:1860` and `src/game.ts:1861`), places the camera at `(focus.x, TUNE.camHeight, focus.z + TUNE.camBack)` and calls `lookAt(focus.x, TUNE.camPitchLook, focus.z)` (`src/game.ts:3410` and `src/game.ts:3411`). Camera creation mirrors `src/game.ts:342`. The spawn per entry direction mirrors `src/game.ts:1854`–`1858`; room bounds mirror `src/game.ts:365`; room extents come from `src/roomsize.ts`; and each door approach tile mirrors `src/rooms.ts:486`–`487`. The per-frame look-ahead easing at `src/game.ts:3395`–`3399` is not applied at the entry instant, because the focus is still the spawn point. A room can be entered from each side that has a link: travel calls `enterArea(link.to, opposite(link.dir))` at `src/game.ts:3324`, so the entry directions measured are the area's own link directions.

Two viewports are measured, `360x640` and `1280x800`. No supported-viewport list is documented in `docs/pixel-knight/`, so these are the two the card names; the page does not invent a support list. Screen fractions treat `(0, 0)` as the top-left and `(1, 1)` as the bottom-right. A point is on screen when both fractions are inside `[0, 1]`. The offset is how far past the nearest screen edge the point lies, in screen fractions. A door behind the camera cannot be projected and is reported as `behind` with no finite offset.

## How to rerun

```sh
node --experimental-strip-types scripts/exit-visibility-report.mjs
```

The script prints the table between the markers below, then the summary. The test `tests/pk-133-exit-visibility.test.mjs` checks this page against the script output, so the copied table cannot go stale.

<!-- exit-visibility:start -->
| area id | viewport | entered from | exit | on screen? | offset |
|---|---|---|---|---|---|
| courtyard | 360x640 | n | e→cloister | no | 6.122 |
| courtyard | 360x640 | n | n→forge | yes | 0.000 |
| courtyard | 360x640 | n | w→crypt | no | 6.122 |
| courtyard | 360x640 | n | s→sanctuary | no | behind |
| courtyard | 360x640 | e | e→cloister | yes | 0.000 |
| courtyard | 360x640 | e | n→forge | no | 1.257 |
| courtyard | 360x640 | e | w→crypt | no | 5.471 |
| courtyard | 360x640 | e | s→sanctuary | no | 6.583 |
| courtyard | 360x640 | s | e→cloister | no | 1.572 |
| courtyard | 360x640 | s | n→forge | no | 0.438 |
| courtyard | 360x640 | s | w→crypt | no | 1.572 |
| courtyard | 360x640 | s | s→sanctuary | yes | 0.000 |
| courtyard | 360x640 | w | e→cloister | no | 5.471 |
| courtyard | 360x640 | w | n→forge | no | 1.257 |
| courtyard | 360x640 | w | w→crypt | yes | 0.000 |
| courtyard | 360x640 | w | s→sanctuary | no | 6.583 |
| courtyard | 1280x800 | n | e→cloister | no | 1.828 |
| courtyard | 1280x800 | n | n→forge | yes | 0.000 |
| courtyard | 1280x800 | n | w→crypt | no | 1.828 |
| courtyard | 1280x800 | n | s→sanctuary | no | behind |
| courtyard | 1280x800 | e | e→cloister | yes | 0.000 |
| courtyard | 1280x800 | e | n→forge | no | 0.147 |
| courtyard | 1280x800 | e | w→crypt | no | 1.599 |
| courtyard | 1280x800 | e | s→sanctuary | no | 2.435 |
| courtyard | 1280x800 | s | e→cloister | no | 0.228 |
| courtyard | 1280x800 | s | n→forge | no | 0.438 |
| courtyard | 1280x800 | s | w→crypt | no | 0.228 |
| courtyard | 1280x800 | s | s→sanctuary | yes | 0.000 |
| courtyard | 1280x800 | w | e→cloister | no | 1.599 |
| courtyard | 1280x800 | w | n→forge | no | 0.147 |
| courtyard | 1280x800 | w | w→crypt | yes | 0.000 |
| courtyard | 1280x800 | w | s→sanctuary | no | 2.435 |
| cloister | 360x640 | n | w→courtyard | no | 6.122 |
| cloister | 360x640 | n | e→well | no | 6.122 |
| cloister | 360x640 | n | n→belfry | yes | 0.000 |
| cloister | 360x640 | n | s→sunken-undercroft | no | behind |
| cloister | 360x640 | e | w→courtyard | no | 5.471 |
| cloister | 360x640 | e | e→well | yes | 0.000 |
| cloister | 360x640 | e | n→belfry | no | 1.257 |
| cloister | 360x640 | e | s→sunken-undercroft | no | 6.583 |
| cloister | 360x640 | s | w→courtyard | no | 1.572 |
| cloister | 360x640 | s | e→well | no | 1.572 |
| cloister | 360x640 | s | n→belfry | no | 0.438 |
| cloister | 360x640 | s | s→sunken-undercroft | yes | 0.000 |
| cloister | 360x640 | w | w→courtyard | yes | 0.000 |
| cloister | 360x640 | w | e→well | no | 5.471 |
| cloister | 360x640 | w | n→belfry | no | 1.257 |
| cloister | 360x640 | w | s→sunken-undercroft | no | 6.583 |
| cloister | 1280x800 | n | w→courtyard | no | 1.828 |
| cloister | 1280x800 | n | e→well | no | 1.828 |
| cloister | 1280x800 | n | n→belfry | yes | 0.000 |
| cloister | 1280x800 | n | s→sunken-undercroft | no | behind |
| cloister | 1280x800 | e | w→courtyard | no | 1.599 |
| cloister | 1280x800 | e | e→well | yes | 0.000 |
| cloister | 1280x800 | e | n→belfry | no | 0.147 |
| cloister | 1280x800 | e | s→sunken-undercroft | no | 2.435 |
| cloister | 1280x800 | s | w→courtyard | no | 0.228 |
| cloister | 1280x800 | s | e→well | no | 0.228 |
| cloister | 1280x800 | s | n→belfry | no | 0.438 |
| cloister | 1280x800 | s | s→sunken-undercroft | yes | 0.000 |
| cloister | 1280x800 | w | w→courtyard | yes | 0.000 |
| cloister | 1280x800 | w | e→well | no | 1.599 |
| cloister | 1280x800 | w | n→belfry | no | 0.147 |
| cloister | 1280x800 | w | s→sunken-undercroft | no | 2.435 |
| well | 360x640 | n | w→cloister | no | 3.173 |
| well | 360x640 | n | n→gauntlet | yes | 0.000 |
| well | 360x640 | w | w→cloister | yes | 0.000 |
| well | 360x640 | w | n→gauntlet | no | 0.859 |
| well | 1280x800 | n | w→cloister | no | 0.791 |
| well | 1280x800 | n | n→gauntlet | yes | 0.000 |
| well | 1280x800 | w | w→cloister | yes | 0.000 |
| well | 1280x800 | w | n→gauntlet | no | 0.023 |
| forge | 360x640 | n | s→courtyard | no | behind |
| forge | 360x640 | n | n→rookery | yes | 0.000 |
| forge | 360x640 | n | e→gauntlet | no | 6.122 |
| forge | 360x640 | n | w→cinder-foundry | no | 6.122 |
| forge | 360x640 | e | s→courtyard | no | 6.583 |
| forge | 360x640 | e | n→rookery | no | 1.257 |
| forge | 360x640 | e | e→gauntlet | yes | 0.000 |
| forge | 360x640 | e | w→cinder-foundry | no | 5.471 |
| forge | 360x640 | s | s→courtyard | yes | 0.000 |
| forge | 360x640 | s | n→rookery | no | 0.438 |
| forge | 360x640 | s | e→gauntlet | no | 1.572 |
| forge | 360x640 | s | w→cinder-foundry | no | 1.572 |
| forge | 360x640 | w | s→courtyard | no | 6.583 |
| forge | 360x640 | w | n→rookery | no | 1.257 |
| forge | 360x640 | w | e→gauntlet | no | 5.471 |
| forge | 360x640 | w | w→cinder-foundry | yes | 0.000 |
| forge | 1280x800 | n | s→courtyard | no | behind |
| forge | 1280x800 | n | n→rookery | yes | 0.000 |
| forge | 1280x800 | n | e→gauntlet | no | 1.828 |
| forge | 1280x800 | n | w→cinder-foundry | no | 1.828 |
| forge | 1280x800 | e | s→courtyard | no | 2.435 |
| forge | 1280x800 | e | n→rookery | no | 0.147 |
| forge | 1280x800 | e | e→gauntlet | yes | 0.000 |
| forge | 1280x800 | e | w→cinder-foundry | no | 1.599 |
| forge | 1280x800 | s | s→courtyard | yes | 0.000 |
| forge | 1280x800 | s | n→rookery | no | 0.438 |
| forge | 1280x800 | s | e→gauntlet | no | 0.228 |
| forge | 1280x800 | s | w→cinder-foundry | no | 0.228 |
| forge | 1280x800 | w | s→courtyard | no | 2.435 |
| forge | 1280x800 | w | n→rookery | no | 0.147 |
| forge | 1280x800 | w | e→gauntlet | no | 1.599 |
| forge | 1280x800 | w | w→cinder-foundry | yes | 0.000 |
| crypt | 360x640 | n | e→courtyard | no | 3.173 |
| crypt | 360x640 | n | n→sanctum | yes | 0.000 |
| crypt | 360x640 | n | s→ossuary-garden | no | 8.224 |
| crypt | 360x640 | e | e→courtyard | yes | 0.000 |
| crypt | 360x640 | e | n→sanctum | no | 0.859 |
| crypt | 360x640 | e | s→ossuary-garden | no | 3.082 |
| crypt | 360x640 | s | e→courtyard | no | 1.186 |
| crypt | 360x640 | s | n→sanctum | no | 0.289 |
| crypt | 360x640 | s | s→ossuary-garden | yes | 0.000 |
| crypt | 1280x800 | n | e→courtyard | no | 0.791 |
| crypt | 1280x800 | n | n→sanctum | yes | 0.000 |
| crypt | 1280x800 | n | s→ossuary-garden | no | 8.224 |
| crypt | 1280x800 | e | e→courtyard | yes | 0.000 |
| crypt | 1280x800 | e | n→sanctum | no | 0.023 |
| crypt | 1280x800 | e | s→ossuary-garden | no | 1.113 |
| crypt | 1280x800 | s | e→courtyard | no | 0.093 |
| crypt | 1280x800 | s | n→sanctum | no | 0.289 |
| crypt | 1280x800 | s | s→ossuary-garden | yes | 0.000 |
| rookery | 360x640 | e | s→forge | no | 6.583 |
| rookery | 360x640 | e | e→belfry | yes | 0.000 |
| rookery | 360x640 | s | s→forge | yes | 0.000 |
| rookery | 360x640 | s | e→belfry | no | 1.572 |
| rookery | 1280x800 | e | s→forge | no | 2.435 |
| rookery | 1280x800 | e | e→belfry | yes | 0.000 |
| rookery | 1280x800 | s | s→forge | yes | 0.000 |
| rookery | 1280x800 | s | e→belfry | no | 0.228 |
| belfry | 360x640 | e | w→rookery | no | 5.471 |
| belfry | 360x640 | e | s→cloister | no | 6.583 |
| belfry | 360x640 | e | e→bell-spire | yes | 0.000 |
| belfry | 360x640 | s | w→rookery | no | 1.572 |
| belfry | 360x640 | s | s→cloister | yes | 0.000 |
| belfry | 360x640 | s | e→bell-spire | no | 1.572 |
| belfry | 360x640 | w | w→rookery | yes | 0.000 |
| belfry | 360x640 | w | s→cloister | no | 6.583 |
| belfry | 360x640 | w | e→bell-spire | no | 5.471 |
| belfry | 1280x800 | e | w→rookery | no | 1.599 |
| belfry | 1280x800 | e | s→cloister | no | 2.435 |
| belfry | 1280x800 | e | e→bell-spire | yes | 0.000 |
| belfry | 1280x800 | s | w→rookery | no | 0.228 |
| belfry | 1280x800 | s | s→cloister | yes | 0.000 |
| belfry | 1280x800 | s | e→bell-spire | no | 0.228 |
| belfry | 1280x800 | w | w→rookery | yes | 0.000 |
| belfry | 1280x800 | w | s→cloister | no | 2.435 |
| belfry | 1280x800 | w | e→bell-spire | no | 1.599 |
| sanctum | 360x640 | s | s→crypt | yes | 0.000 |
| sanctum | 1280x800 | s | s→crypt | yes | 0.000 |
| sanctuary | 360x640 | n | n→courtyard | yes | 0.000 |
| sanctuary | 360x640 | n | w→vault | no | 3.173 |
| sanctuary | 360x640 | n | s→sunken-cache | no | 8.224 |
| sanctuary | 360x640 | s | n→courtyard | no | 0.289 |
| sanctuary | 360x640 | s | w→vault | no | 1.186 |
| sanctuary | 360x640 | s | s→sunken-cache | yes | 0.000 |
| sanctuary | 360x640 | w | n→courtyard | no | 0.859 |
| sanctuary | 360x640 | w | w→vault | yes | 0.000 |
| sanctuary | 360x640 | w | s→sunken-cache | no | 3.082 |
| sanctuary | 1280x800 | n | n→courtyard | yes | 0.000 |
| sanctuary | 1280x800 | n | w→vault | no | 0.791 |
| sanctuary | 1280x800 | n | s→sunken-cache | no | 8.224 |
| sanctuary | 1280x800 | s | n→courtyard | no | 0.289 |
| sanctuary | 1280x800 | s | w→vault | no | 0.093 |
| sanctuary | 1280x800 | s | s→sunken-cache | yes | 0.000 |
| sanctuary | 1280x800 | w | n→courtyard | no | 0.023 |
| sanctuary | 1280x800 | w | w→vault | yes | 0.000 |
| sanctuary | 1280x800 | w | s→sunken-cache | no | 1.113 |
| vault | 360x640 | n | e→sanctuary | no | 3.173 |
| vault | 360x640 | n | n→cinder-cache | yes | 0.000 |
| vault | 360x640 | n | s→ossuary-cache | no | 8.224 |
| vault | 360x640 | e | e→sanctuary | yes | 0.000 |
| vault | 360x640 | e | n→cinder-cache | no | 0.859 |
| vault | 360x640 | e | s→ossuary-cache | no | 3.082 |
| vault | 360x640 | s | e→sanctuary | no | 1.186 |
| vault | 360x640 | s | n→cinder-cache | no | 0.289 |
| vault | 360x640 | s | s→ossuary-cache | yes | 0.000 |
| vault | 1280x800 | n | e→sanctuary | no | 0.791 |
| vault | 1280x800 | n | n→cinder-cache | yes | 0.000 |
| vault | 1280x800 | n | s→ossuary-cache | no | 8.224 |
| vault | 1280x800 | e | e→sanctuary | yes | 0.000 |
| vault | 1280x800 | e | n→cinder-cache | no | 0.023 |
| vault | 1280x800 | e | s→ossuary-cache | no | 1.113 |
| vault | 1280x800 | s | e→sanctuary | no | 0.093 |
| vault | 1280x800 | s | n→cinder-cache | no | 0.289 |
| vault | 1280x800 | s | s→ossuary-cache | yes | 0.000 |
| gauntlet | 360x640 | e | s→well | no | 6.583 |
| gauntlet | 360x640 | e | w→forge | no | 5.471 |
| gauntlet | 360x640 | e | e→bell-cache | yes | 0.000 |
| gauntlet | 360x640 | s | s→well | yes | 0.000 |
| gauntlet | 360x640 | s | w→forge | no | 1.572 |
| gauntlet | 360x640 | s | e→bell-cache | no | 1.572 |
| gauntlet | 360x640 | w | s→well | no | 6.583 |
| gauntlet | 360x640 | w | w→forge | yes | 0.000 |
| gauntlet | 360x640 | w | e→bell-cache | no | 5.471 |
| gauntlet | 1280x800 | e | s→well | no | 2.435 |
| gauntlet | 1280x800 | e | w→forge | no | 1.599 |
| gauntlet | 1280x800 | e | e→bell-cache | yes | 0.000 |
| gauntlet | 1280x800 | s | s→well | yes | 0.000 |
| gauntlet | 1280x800 | s | w→forge | no | 0.228 |
| gauntlet | 1280x800 | s | e→bell-cache | no | 0.228 |
| gauntlet | 1280x800 | w | s→well | no | 2.435 |
| gauntlet | 1280x800 | w | w→forge | yes | 0.000 |
| gauntlet | 1280x800 | w | e→bell-cache | no | 1.599 |
| cinder-foundry | 360x640 | n | e→forge | no | 11.378 |
| cinder-foundry | 360x640 | n | n→cinder-cooling | yes | 0.000 |
| cinder-foundry | 360x640 | n | s→cinder-cache | no | behind |
| cinder-foundry | 360x640 | e | e→forge | yes | 0.000 |
| cinder-foundry | 360x640 | e | n→cinder-cooling | no | 1.585 |
| cinder-foundry | 360x640 | e | s→cinder-cache | no | 13.719 |
| cinder-foundry | 360x640 | s | e→forge | no | 1.888 |
| cinder-foundry | 360x640 | s | n→cinder-cooling | no | 0.543 |
| cinder-foundry | 360x640 | s | s→cinder-cache | yes | 0.000 |
| cinder-foundry | 1280x800 | n | e→forge | no | 3.676 |
| cinder-foundry | 1280x800 | n | n→cinder-cooling | yes | 0.000 |
| cinder-foundry | 1280x800 | n | s→cinder-cache | no | behind |
| cinder-foundry | 1280x800 | e | e→forge | yes | 0.000 |
| cinder-foundry | 1280x800 | e | n→cinder-cooling | no | 0.243 |
| cinder-foundry | 1280x800 | e | s→cinder-cache | no | 5.075 |
| cinder-foundry | 1280x800 | s | e→forge | no | 0.340 |
| cinder-foundry | 1280x800 | s | n→cinder-cooling | no | 0.543 |
| cinder-foundry | 1280x800 | s | s→cinder-cache | yes | 0.000 |
| cinder-cooling | 360x640 | s | s→cinder-foundry | yes | 0.000 |
| cinder-cooling | 1280x800 | s | s→cinder-foundry | yes | 0.000 |
| cinder-cache | 360x640 | n | n→cinder-foundry | yes | 0.000 |
| cinder-cache | 360x640 | n | s→vault | no | 8.224 |
| cinder-cache | 360x640 | s | n→cinder-foundry | no | 0.289 |
| cinder-cache | 360x640 | s | s→vault | yes | 0.000 |
| cinder-cache | 1280x800 | n | n→cinder-foundry | yes | 0.000 |
| cinder-cache | 1280x800 | n | s→vault | no | 8.224 |
| cinder-cache | 1280x800 | s | n→cinder-foundry | no | 0.289 |
| cinder-cache | 1280x800 | s | s→vault | yes | 0.000 |
| sunken-undercroft | 360x640 | n | n→cloister | yes | 0.000 |
| sunken-undercroft | 360x640 | n | s→sunken-mosaic | no | behind |
| sunken-undercroft | 360x640 | s | n→cloister | no | 0.543 |
| sunken-undercroft | 360x640 | s | s→sunken-mosaic | yes | 0.000 |
| sunken-undercroft | 1280x800 | n | n→cloister | yes | 0.000 |
| sunken-undercroft | 1280x800 | n | s→sunken-mosaic | no | behind |
| sunken-undercroft | 1280x800 | s | n→cloister | no | 0.543 |
| sunken-undercroft | 1280x800 | s | s→sunken-mosaic | yes | 0.000 |
| sunken-mosaic | 360x640 | n | n→sunken-undercroft | yes | 0.000 |
| sunken-mosaic | 360x640 | n | w→sunken-cache | no | 6.122 |
| sunken-mosaic | 360x640 | w | n→sunken-undercroft | no | 1.257 |
| sunken-mosaic | 360x640 | w | w→sunken-cache | yes | 0.000 |
| sunken-mosaic | 1280x800 | n | n→sunken-undercroft | yes | 0.000 |
| sunken-mosaic | 1280x800 | n | w→sunken-cache | no | 1.828 |
| sunken-mosaic | 1280x800 | w | n→sunken-undercroft | no | 0.147 |
| sunken-mosaic | 1280x800 | w | w→sunken-cache | yes | 0.000 |
| sunken-cache | 360x640 | n | e→sunken-mosaic | no | 3.173 |
| sunken-cache | 360x640 | n | n→sanctuary | yes | 0.000 |
| sunken-cache | 360x640 | n | s→gale-aerie | no | 8.224 |
| sunken-cache | 360x640 | e | e→sunken-mosaic | yes | 0.000 |
| sunken-cache | 360x640 | e | n→sanctuary | no | 0.859 |
| sunken-cache | 360x640 | e | s→gale-aerie | no | 3.082 |
| sunken-cache | 360x640 | s | e→sunken-mosaic | no | 1.186 |
| sunken-cache | 360x640 | s | n→sanctuary | no | 0.289 |
| sunken-cache | 360x640 | s | s→gale-aerie | yes | 0.000 |
| sunken-cache | 1280x800 | n | e→sunken-mosaic | no | 0.791 |
| sunken-cache | 1280x800 | n | n→sanctuary | yes | 0.000 |
| sunken-cache | 1280x800 | n | s→gale-aerie | no | 8.224 |
| sunken-cache | 1280x800 | e | e→sunken-mosaic | yes | 0.000 |
| sunken-cache | 1280x800 | e | n→sanctuary | no | 0.023 |
| sunken-cache | 1280x800 | e | s→gale-aerie | no | 1.113 |
| sunken-cache | 1280x800 | s | e→sunken-mosaic | no | 0.093 |
| sunken-cache | 1280x800 | s | n→sanctuary | no | 0.289 |
| sunken-cache | 1280x800 | s | s→gale-aerie | yes | 0.000 |
| bell-spire | 360x640 | e | w→belfry | no | 7.114 |
| bell-spire | 360x640 | e | e→bell-chapel | yes | 0.000 |
| bell-spire | 360x640 | w | w→belfry | yes | 0.000 |
| bell-spire | 360x640 | w | e→bell-chapel | no | 7.114 |
| bell-spire | 1280x800 | e | w→belfry | no | 2.177 |
| bell-spire | 1280x800 | e | e→bell-chapel | yes | 0.000 |
| bell-spire | 1280x800 | w | w→belfry | yes | 0.000 |
| bell-spire | 1280x800 | w | e→bell-chapel | no | 2.177 |
| bell-chapel | 360x640 | s | w→bell-spire | no | 1.186 |
| bell-chapel | 360x640 | s | s→bell-cache | yes | 0.000 |
| bell-chapel | 360x640 | w | w→bell-spire | yes | 0.000 |
| bell-chapel | 360x640 | w | s→bell-cache | no | 3.082 |
| bell-chapel | 1280x800 | s | w→bell-spire | no | 0.093 |
| bell-chapel | 1280x800 | s | s→bell-cache | yes | 0.000 |
| bell-chapel | 1280x800 | w | w→bell-spire | yes | 0.000 |
| bell-chapel | 1280x800 | w | s→bell-cache | no | 1.113 |
| bell-cache | 360x640 | n | n→bell-chapel | yes | 0.000 |
| bell-cache | 360x640 | n | w→gauntlet | no | 3.173 |
| bell-cache | 360x640 | w | n→bell-chapel | no | 0.859 |
| bell-cache | 360x640 | w | w→gauntlet | yes | 0.000 |
| bell-cache | 1280x800 | n | n→bell-chapel | yes | 0.000 |
| bell-cache | 1280x800 | n | w→gauntlet | no | 0.791 |
| bell-cache | 1280x800 | w | n→bell-chapel | no | 0.023 |
| bell-cache | 1280x800 | w | w→gauntlet | yes | 0.000 |
| ossuary-garden | 360x640 | n | n→crypt | yes | 0.000 |
| ossuary-garden | 360x640 | n | s→ossuary-memorial | no | behind |
| ossuary-garden | 360x640 | s | n→crypt | no | 0.543 |
| ossuary-garden | 360x640 | s | s→ossuary-memorial | yes | 0.000 |
| ossuary-garden | 1280x800 | n | n→crypt | yes | 0.000 |
| ossuary-garden | 1280x800 | n | s→ossuary-memorial | no | behind |
| ossuary-garden | 1280x800 | s | n→crypt | no | 0.543 |
| ossuary-garden | 1280x800 | s | s→ossuary-memorial | yes | 0.000 |
| ossuary-memorial | 360x640 | n | n→ossuary-garden | yes | 0.000 |
| ossuary-memorial | 360x640 | n | e→ossuary-cache | no | 6.122 |
| ossuary-memorial | 360x640 | e | n→ossuary-garden | no | 1.257 |
| ossuary-memorial | 360x640 | e | e→ossuary-cache | yes | 0.000 |
| ossuary-memorial | 1280x800 | n | n→ossuary-garden | yes | 0.000 |
| ossuary-memorial | 1280x800 | n | e→ossuary-cache | no | 1.828 |
| ossuary-memorial | 1280x800 | e | n→ossuary-garden | no | 0.147 |
| ossuary-memorial | 1280x800 | e | e→ossuary-cache | yes | 0.000 |
| ossuary-cache | 360x640 | n | w→ossuary-memorial | no | 3.173 |
| ossuary-cache | 360x640 | n | n→vault | yes | 0.000 |
| ossuary-cache | 360x640 | w | w→ossuary-memorial | yes | 0.000 |
| ossuary-cache | 360x640 | w | n→vault | no | 0.859 |
| ossuary-cache | 1280x800 | n | w→ossuary-memorial | no | 0.791 |
| ossuary-cache | 1280x800 | n | n→vault | yes | 0.000 |
| ossuary-cache | 1280x800 | w | w→ossuary-memorial | yes | 0.000 |
| ossuary-cache | 1280x800 | w | n→vault | no | 0.023 |
| gale-aerie | 360x640 | n | n→sunken-cache | yes | 0.000 |
| gale-aerie | 360x640 | n | e→gale-loft | no | 6.122 |
| gale-aerie | 360x640 | n | w→saltglass-cache | no | 6.122 |
| gale-aerie | 360x640 | e | n→sunken-cache | no | 1.257 |
| gale-aerie | 360x640 | e | e→gale-loft | yes | 0.000 |
| gale-aerie | 360x640 | e | w→saltglass-cache | no | 5.471 |
| gale-aerie | 360x640 | w | n→sunken-cache | no | 1.257 |
| gale-aerie | 360x640 | w | e→gale-loft | no | 5.471 |
| gale-aerie | 360x640 | w | w→saltglass-cache | yes | 0.000 |
| gale-aerie | 1280x800 | n | n→sunken-cache | yes | 0.000 |
| gale-aerie | 1280x800 | n | e→gale-loft | no | 1.828 |
| gale-aerie | 1280x800 | n | w→saltglass-cache | no | 1.828 |
| gale-aerie | 1280x800 | e | n→sunken-cache | no | 0.147 |
| gale-aerie | 1280x800 | e | e→gale-loft | yes | 0.000 |
| gale-aerie | 1280x800 | e | w→saltglass-cache | no | 1.599 |
| gale-aerie | 1280x800 | w | n→sunken-cache | no | 0.147 |
| gale-aerie | 1280x800 | w | e→gale-loft | no | 1.599 |
| gale-aerie | 1280x800 | w | w→saltglass-cache | yes | 0.000 |
| gale-loft | 360x640 | w | w→gale-aerie | yes | 0.000 |
| gale-loft | 1280x800 | w | w→gale-aerie | yes | 0.000 |
| saltglass-cache | 360x640 | e | e→gale-aerie | yes | 0.000 |
| saltglass-cache | 1280x800 | e | e→gale-aerie | yes | 0.000 |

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

No fix is chosen yet. The table is the baseline for the later fix slice, which can decide per area whether to widen the entry framing, lower the camera, move the spawn, or add an edge indicator. Until that choice is made, this page only records the measurement.
