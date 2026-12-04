# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 4540 |
| `createGame` span | 271-4540 |
| **Total rows** | **350** |
| Card's figure | 238 |
| Difference from card | +112 |
| Module-level rows | 21 |
| Inside `createGame` | 329 |
| Kind `const` | 232 |
| Kind `function` | 1 |
| Kind `let` | 113 |
| Kind `type` | 4 |
| Mutable `let` | 113 |
| `const` function expressions (approximate regex) | 113 |
| Nested (4+ space) `const`/`let` lines, excluded | 366 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 409 |

The total is **350, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 113. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (263 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 119 strong components exceeded 30 rows and were split: one of 231 rows (lowest line 188) split 47 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 17 non-loose clusters, largest 23 rows (cap 30, met), and 217 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (66 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 188 | 1 |
| `SETTINGS_KEY` | module | 194 | 1 |
| `Game` | module | 237-269 | 33 |
| `save` | createGame | 300 | 1 |
| `saveCodex` | createGame | 306-311 | 6 |
| `extra` | createGame | 312 | 1 |
| `saveExtra` | createGame | 318-323 | 6 |
| `saveSettings` | createGame | 337-343 | 7 |
| `dialogue` | createGame | 457-462 | 6 |
| `autoSave` | createGame | 562 | 1 |
| `saveIndicator` | createGame | 563 | 1 |
| `lastFogSave` | createGame | 590 | 1 |
| `saveFog` | createGame | 601-607 | 7 |
| `saveMarkers` | createGame | 608-616 | 9 |
| `settingsMenu` | createGame | 639-652 | 14 |
| `hallEntry` | createGame | 676-677 | 2 |
| `runMods` | createGame | 728 | 1 |
| `codexView` | createGame | 773 | 1 |
| `syncRunStats` | createGame | 775-782 | 8 |
| `checkAchievements` | createGame | 783-794 | 12 |
| `noteCoach` | createGame | 934-939 | 6 |
| `applyQuality` | createGame | 945-959 | 15 |
| `rebuildMarkers` | createGame | 1056-1090 | 35 |
| `toggleCustomMarker` | createGame | 1197-1223 | 27 |
| `questGlyphs` | createGame | 1273-1278 | 6 |
| `tickQuest` | createGame | 1279-1398 | 120 |
| `addStoryToRoom` | createGame | 1400-1463 | 64 |
| `grantWorldGear` | createGame | 1495-1515 | 21 |
| `grantRewardItem` | createGame | 1548-1564 | 17 |
| `grantSideReward` | createGame | 1566-1574 | 9 |
| `advanceSide` | createGame | 1576-1588 | 13 |
| `shopData` | createGame | 1625-1635 | 11 |
| `buyFromMerchant` | createGame | 1645-1681 | 37 |
| `collectLore` | createGame | 1683-1695 | 13 |
| `talkToNpc` | createGame | 1697-1748 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1750-1776 | 27 |
| `enterArea` | createGame | 1778-1922 | 145 |
| `openShrineModal` | createGame | 1966-1992 | 27 |
| `finishRun` | createGame | 2108-2165 | 58 |
| `beginRun` | createGame | 2179-2359 | 181 |
| `loadoutPanel` | createGame | 2365-2371 | 7 |
| `clearRun` | createGame | 2379-2382 | 4 |
| `snapshotRun` | createGame | 2384-2425 | 42 |
| `lastRunSave` | createGame | 2426 | 1 |
| `saveFailureShown` | createGame | 2427 | 1 |
| `writeRun` | createGame | 2428-2447 | 20 |
| `hasSavedRun` | createGame | 2449 | 1 |
| `continueRun` | createGame | 2451-2460 | 10 |
| `saveOnLeave` | createGame | 2464-2466 | 3 |
| `handleEnemyDeath` | createGame | 2642-2698 | 57 |
| `sim` | createGame | 2756-3345 | 590 |
| `sync` | createGame | 3392-3596 | 205 |
| `openAchievements` | createGame | 3604-3607 | 4 |
| `setOath` | createGame | 4061-4065 | 5 |
| `toggleModifier` | createGame | 4067-4071 | 5 |
| `toggleOption` | createGame | 4104-4109 | 6 |
| `setDifficulty` | createGame | 4111-4115 | 5 |
| `setTextSpeed` | createGame | 4116-4121 | 6 |
| `setDeadzone` | createGame | 4123-4128 | 6 |
| `armRebind` | createGame | 4130-4138 | 9 |
| `resetBinds` | createGame | 4140-4145 | 6 |
| `setVolume` | createGame | 4152-4157 | 6 |
| `setMusicVolume` | createGame | 4159-4164 | 6 |
| `setSfxVolume` | createGame | 4166-4171 | 6 |
| `abandon` | createGame | 4173-4192 | 20 |
| `presentEnding` | createGame | 4194-4234 | 41 |

### room (50 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 209-226 | 18 |
| `room` | createGame | 664 | 1 |
| `roomCleared` | createGame | 668 | 1 |
| `roomRewardClaimed` | createGame | 669 | 1 |
| `roomTookDamage` | createGame | 670 | 1 |
| `roomsClearedCount` | createGame | 671 | 1 |
| `hallEntry` | createGame | 676-677 | 2 |
| `noHitRooms` | createGame | 697 | 1 |
| `areaId` | createGame | 699 | 1 |
| `tickAudio` | createGame | 810-830 | 21 |
| `syncBuild` | createGame | 888-899 | 12 |
| `rulesFor` | createGame | 901-911 | 11 |
| `foeScale` | createGame | 913-914 | 2 |
| `buildTitleRoom` | createGame | 971-1012 | 42 |
| `sideQuestAtMarker` | createGame | 1018-1020 | 3 |
| `paintChart` | createGame | 1022-1037 | 16 |
| `currentTravelNode` | createGame | 1121-1123 | 3 |
| `renderTravelPanel` | createGame | 1137-1160 | 24 |
| `travelTo` | createGame | 1162-1195 | 34 |
| `toggleCustomMarker` | createGame | 1197-1223 | 27 |
| `revealFog` | createGame | 1242-1255 | 14 |
| `drawMinimap` | createGame | 1257-1271 | 15 |
| `tickQuest` | createGame | 1279-1398 | 120 |
| `addStoryToRoom` | createGame | 1400-1463 | 64 |
| `merchantHere` | createGame | 1465 | 1 |
| `merchantBark` | createGame | 1467-1482 | 16 |
| `grantWorldGear` | createGame | 1495-1515 | 21 |
| `placeRelicPickup` | createGame | 1517-1527 | 11 |
| `grantPlacedRelic` | createGame | 1529-1546 | 18 |
| `grantRewardItem` | createGame | 1548-1564 | 17 |
| `applyShopEffect` | createGame | 1590-1623 | 34 |
| `talkToNpc` | createGame | 1697-1748 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1750-1776 | 27 |
| `enterArea` | createGame | 1778-1922 | 145 |
| `tryRevive` | createGame | 1924-1940 | 17 |
| `pickModal` | createGame | 2019-2106 | 88 |
| `finishRun` | createGame | 2108-2165 | 58 |
| `beginRun` | createGame | 2179-2359 | 181 |
| `snapshotRun` | createGame | 2384-2425 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2473-2487 | 15 |
| `damageEnemy` | createGame | 2488-2640 | 153 |
| `handleEnemyDeath` | createGame | 2642-2698 | 57 |
| `applyPlayerHurt` | createGame | 2700-2754 | 55 |
| `sim` | createGame | 2756-3345 | 590 |
| `aimPoint` | createGame | 3347-3377 | 31 |
| `sync` | createGame | 3392-3596 | 205 |
| `frame` | createGame | 3631-3938 | 308 |
| `castGrapple` | createGame | 3940-3991 | 52 |
| `castRiposte` | createGame | 3993-4029 | 37 |
| `abandon` | createGame | 4173-4192 | 20 |

### modal (25 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 197 | 1 |
| `Game` | module | 237-269 | 33 |
| `wellPact` | createGame | 688 | 1 |
| `shrineCd` | createGame | 712 | 1 |
| `modalMode` | createGame | 750 | 1 |
| `sanctuaryOptions` | createGame | 751 | 1 |
| `modalSelected` | createGame | 752 | 1 |
| `rebuildMarkers` | createGame | 1056-1090 | 35 |
| `renderTravelPanel` | createGame | 1137-1160 | 24 |
| `travelTo` | createGame | 1162-1195 | 34 |
| `tickQuest` | createGame | 1279-1398 | 120 |
| `openShop` | createGame | 1636-1644 | 9 |
| `talkToNpc` | createGame | 1697-1748 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1750-1776 | 27 |
| `enterArea` | createGame | 1778-1922 | 145 |
| `openSanctuaryModal` | createGame | 1942-1964 | 23 |
| `openShrineModal` | createGame | 1966-1992 | 27 |
| `openWellModal` | createGame | 1994-2017 | 24 |
| `pickModal` | createGame | 2019-2106 | 88 |
| `beginRun` | createGame | 2179-2359 | 181 |
| `sim` | createGame | 2756-3345 | 590 |
| `sync` | createGame | 3392-3596 | 205 |
| `frame` | createGame | 3631-3938 | 308 |
| `castGrapple` | createGame | 3940-3991 | 52 |
| `abandon` | createGame | 4173-4192 | 20 |

### frame (36 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 237-269 | 33 |
| `createGame` | module | 271-4540 | 4270 |
| `renderer` | createGame | 284 | 1 |
| `isWebGPU` | createGame | 294 | 1 |
| `particles` | createGame | 407 | 1 |
| `post` | createGame | 549 | 1 |
| `paused` | createGame | 690-691 | 2 |
| `syncRunStats` | createGame | 775-782 | 8 |
| `checkAchievements` | createGame | 783-794 | 12 |
| `journalData` | createGame | 795-808 | 14 |
| `tickAudio` | createGame | 810-830 | 21 |
| `syncBuild` | createGame | 888-899 | 12 |
| `applyQuality` | createGame | 945-959 | 15 |
| `renderTravelPanel` | createGame | 1137-1160 | 24 |
| `setMapOpen` | createGame | 1225-1240 | 16 |
| `questGlyphs` | createGame | 1273-1278 | 6 |
| `tickQuest` | createGame | 1279-1398 | 120 |
| `grantWorldGear` | createGame | 1495-1515 | 21 |
| `grantPlacedRelic` | createGame | 1529-1546 | 18 |
| `grantRewardItem` | createGame | 1548-1564 | 17 |
| `applyShopEffect` | createGame | 1590-1623 | 34 |
| `buyFromMerchant` | createGame | 1645-1681 | 37 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1750-1776 | 27 |
| `pickModal` | createGame | 2019-2106 | 88 |
| `finishRun` | createGame | 2108-2165 | 58 |
| `coachGlyphs` | createGame | 2167-2177 | 11 |
| `beginRun` | createGame | 2179-2359 | 181 |
| `applyPlayerHurt` | createGame | 2700-2754 | 55 |
| `sim` | createGame | 2756-3345 | 590 |
| `aimPoint` | createGame | 3347-3377 | 31 |
| `sync` | createGame | 3392-3596 | 205 |
| `frame` | createGame | 3631-3938 | 308 |
| `castRiposte` | createGame | 3993-4029 | 37 |
| `buySkill` | createGame | 4073-4088 | 16 |
| `respecSkills` | createGame | 4090-4102 | 13 |
| `presentEnding` | createGame | 4194-4234 | 41 |

## Clusters

22 clusters (17 non-loose, 5 loose); largest cluster 155 rows (largest non-loose 23); 350 of 350 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 13 | 188-4121 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `trackScreen`, `codexView`, `questGlyphs`, `grantSideReward`, `openJournal`, `openAchievements`, `setDifficulty`, `setTextSpeed` | `audio`, `journal`, `shop`, `meta`, `journalData`, `promptGlyph`, `gainShards`, `grantRewardItem`, `setPaused` |
| cluster-02 (settings-*) | 8 | 194-4145 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `applySettingsLive`, `promptGlyph`, `armRebind`, `resetBinds` | `input`, `opts`, `player`, `audio`, `damageNumbers`, `damagePalette`, `setVolume`, `setMusicVolume`, `setSfxVolume` |
| cluster-03 (fog-*) | 6 | 195-1110 | `FOG_KEY`, `fog`, `mapCellViews`, `minimapState`, `saveFog`, `refreshMinimapCells` | `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `player`, `visited`, `questTarget` |
| cluster-04 (save-*) | 23 | 196-2447 | `MARKER_KEY`, `extra`, `saveExtra`, `npcMarkers`, `markers`, `lastMapDraw`, `saveMarkers`, `runShards`, `areaId`, `elapsed`, `sideHudDirty`, `gainShards`, `sideQuestAtMarker`, `refreshMinimapMarkers`, `currentTravelNode`, `toggleCustomMarker`, `drawMinimap`, `merchantHere`, `merchantBark`, `advanceSide` +3 more | `audio`, `minimap`, `FAILED_TEXT`, `ALL_AREA_IDS`, `meta`, `saveCodex`, `player`, `input`, `dialogue`, `minimapState`, `projectToScreen`, `showMapStatus` +1 more |
| cluster-05 (checkpoint-*) | 4 | 197-1940 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 17 | 209-4071 | `E2EState`, `oathId`, `modifiers`, `room`, `roomCleared`, `roomRewardClaimed`, `entryDir`, `runStats`, `arena`, `journalData`, `rulesFor`, `foeScale`, `healAmount`, `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}`, `aimPoint`, `setOath`, `toggleModifier` | `runMods`, `setup`, `player`, `input`, `verbs`, `FOE_NAMES`, `camera`, `dusts`, `audio`, `raycaster`, `ndc`, `linkOpen` +3 more |
| cluster-07 (set-*) | 23 | 283-4150 | `viewport`, `camera`, `ownedRelics`, `buildStats`, `player`, `gearMarkers`, `minimap`, `started`, `runOver`, `riposteGauge`, `paused`, `mapOpen`, `silenceT`, `projectToScreen`, `gainFocus`, `setMapOpen`, `grantWorldGear`, `continueRun`, `saveOnLeave`, `openMapFromPause` +3 more | `audio`, `meta`, `syncBuild`, `opts`, `particles`, `playerRig`, `projVec`, `FOCUS_MAX`, `floatAt`, `pushTags`, `mapTravelEl`, `rebuildMarkers` +6 more |
| cluster-08 (backend-*) | 2 | 294-295 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (dialogue-*) | 4 | 540-765 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-10 (cycle-*) | 7 | 550-4059 | `grade`, `quality`, `applyQuality`, `cycleGrade`, `cycleQuality`, `setQuality`, `setGrade` | `post`, `GRADES`, `QUALITIES`, `opts`, `renderer`, `sun`, `particles` |
| cluster-11 (paint-*) | 2 | 599-1135 | `travelSelected`, `paintTravelSelection` | `mapTravelList` |
| cluster-12 (current-*) | 2 | 662-663 | `currentSeed`, `rng` | - |
| cluster-13 (quest-*) | 2 | 667-1017 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-14 (combo-*) | 7 | 674-881 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-15 (curse-*) | 9 | 685-2017 | `curse`, `boonName`, `curseName`, `wellPact`, `modalMode`, `sanctuaryOptions`, `modalSelected`, `openShrineModal`, `openWellModal` | `meta` |
| cluster-16 (coach-*) | 2 | 693-939 | `coachStep`, `noteCoach` | - |
| cluster-17 (add-*) | 2 | 723-943 | `trauma`, `addShake` | - |
| cluster-18 (loose (save)) | 34 | 237-4234 | `Game`, `autoSave`, `saveIndicator`, `lastFogSave`, `settingsMenu`, `runMods`, `syncRunStats`, `checkAchievements`, `rebuildMarkers`, `tickQuest`, `addStoryToRoom`, `grantRewardItem`, `shopData`, `buyFromMerchant`, `collectLore`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun` +14 more | `audio`, `meta`, `save`, `player`, `extra`, `opts`, `room`, `runOver`, `saveCodex`, `runStats`, `saveExtra`, `ownedRelics` +227 more |
| cluster-19 (loose (room)) | 19 | 670-4029 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `buildTitleRoom`, `paintChart`, `renderTravelPanel`, `travelTo`, `revealFog`, `placeRelicPickup`, `grantPlacedRelic`, `applyShopEffect`, `pickModal`, `damageEnemy`, `applyPlayerHurt`, `frame`, `castGrapple`, `castRiposte` | `player`, `room`, `audio`, `floatAt`, `particles`, `buildStats`, `opts`, `areaId`, `extra`, `input`, `hitstop`, `meta` +130 more |
| cluster-20 (loose (modal)) | 3 | 712-1964 | `shrineCd`, `openShop`, `openSanctuaryModal` | `modalMode`, `extra`, `oathId`, `audio`, `shop`, `shopGreeting`, `started`, `runOver`, `runElapsed`, `sanctuaryOptions`, `modalSelected`, `runShardMult` +4 more |
| cluster-21 (loose (frame)) | 6 | 271-4540 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs`, `buySkill` | `scene`, `Game`, `forceGl`, `isWebGPU`, `meta`, `opts`, `oathId`, `camera`, `buildStats`, `player`, `input`, `audio` +3 more |
| cluster-22 (loose (none)) | 155 | 185-3630 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts` +135 more | `started`, `oathId`, `modifiers`, `player`, `paused`, `mapOpen`, `setPaused`, `particles`, `buildStats`, `dialogue`, `E2EState`, `settings` +11 more |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 185 | 1 | 2 | - | - |
| `QUALITIES` | module | 186 | 1 | 2 | - | - |
| `BLOCKED_TEXT` | module | 187 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 188 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 189 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 190-192 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 193 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 194 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 195 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 196 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 197 | 1 | 2 | modal | - |
| `MAP_MIN_X` | module | 198 | 1 | 1 | - | - |
| `MAP_MAX_X` | module | 199 | 1 | 1 | - | - |
| `MAP_MIN_Z` | module | 200 | 1 | 1 | - | - |
| `MAP_MAX_Z` | module | 201 | 1 | 1 | - | - |
| `NO_DAMAGE` | module | 202 | 1 | 1 | - | - |
| `GameOpts` | module | 204-207 | 4 | 1 | - | - |
| `E2EState` | module | 209-226 | 18 | 1 | room | - |
| `E2EHook` | module | 228-235 | 8 | 0 | - | - |
| `Game` | module | 237-269 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 271-4540 | 4270 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 272 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 273 | 1 | 0 | - | - |
| `weight` | createGame | 281 | 1 | 1 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 282 | 1 | 1 | - | - |
| `viewport` | createGame | 283 | 1 | 6 | - | pk-115-clock.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs |
| `renderer` | createGame | 284 | 1 | 4 | frame | pk-120-machine-class.test.mjs, pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 294 | 1 | 2 | frame | - |
| `backend` | createGame | 295 | 1 | 2 | - | pk-120-machine-class.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 298 | 1 | 25 | - | pk-127-sanctum-adds.test.mjs, pk-128-store-versions.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 300 | 1 | 22 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 306-311 | 6 | 12 | save | - |
| `extra` | createGame | 312 | 1 | 19 | save | pk-128-store-versions.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 318-323 | 6 | 9 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 324 | 1 | 1 | - | - |
| `opts` | createGame | 325-329 | 5 | 21 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 330 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 337-343 | 7 | 1 | save | - |
| `setup` | createGame | 344 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 345 | 1 | 14 | - | - |
| `modifiers` | createGame | 346 | 1 | 12 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 348 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 352 | 1 | 5 | - | pk-133-exit-indicator.test.mjs, pk-dress.test.mjs |
| `hemi` | createGame | 355 | 1 | 2 | - | - |
| `sun` | createGame | 358 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 369 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 373-379 | 7 | 2 | - | - |
| `ridge` | createGame | 380 | 1 | 1 | - | - |
| `moonMat` | createGame | 383-388 | 6 | 1 | - | - |
| `moon` | createGame | 389 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 392-399 | 8 | 2 | - | - |
| `mist` | createGame | 400 | 1 | 1 | - | - |
| `bank` | createGame | 405 | 1 | 15 | - | pk-d86-persistent-gear.test.mjs, pk-t111-systems.test.mjs |
| `particles` | createGame | 407 | 1 | 17 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 411 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 414 | 1 | 3 | - | - |
| `dusts` | createGame | 415 | 1 | 3 | - | - |
| `impacts` | createGame | 416 | 1 | 3 | - | - |
| `sparks` | createGame | 417 | 1 | 2 | - | - |
| `smokes` | createGame | 418 | 1 | 3 | - | - |
| `bolts` | createGame | 419 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 420 | 1 | 3 | - | - |
| `heals` | createGame | 421 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 422 | 1 | 2 | - | - |
| `bossRing` | createGame | 425 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 428 | 1 | 11 | - | pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs |
| `buildStats` | createGame | 429 | 1 | 20 | - | - |
| `playerRig` | createGame | 431-434 | 4 | 1 | - | - |
| `player` | createGame | 436 | 1 | 36 | - | pk-131-sanctum-len.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 439 | 1 | 16 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 442 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 446 | 1 | 41 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 451-456 | 6 | 1 | - | - |
| `dialogue` | createGame | 457-462 | 6 | 10 | save | pk-135-hud-caps.test.mjs, pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 463 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 464-466 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 467 | 1 | 2 | - | - |
| `shop` | createGame | 468-474 | 7 | 10 | - | pk-135-hud-caps.test.mjs, pk-143-hud-overlap.test.mjs, pk-c81-first-chapter.test.mjs, pk-d86-persistent-gear.test.mjs, pk-f43-chapel-markers.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 475 | 1 | 3 | - | - |
| `lastShopBuyAt` | createGame | 476 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 477 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 478 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 479-485 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 486-492 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 493-498 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 499 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 500 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 501 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 502 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 503 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 504-509 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 510 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 511-516 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 519 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 520 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 521 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 522-529 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 537 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 538 | 1 | 4 | - | - |
| `dialogueJobs` | createGame | 539 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 540 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 541 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 542 | 1 | 1 | - | - |
| `activeScreen` | createGame | 543 | 1 | 6 | - | - |
| `raycaster` | createGame | 545 | 1 | 1 | - | - |
| `ndc` | createGame | 546 | 1 | 1 | - | - |
| `projVec` | createGame | 547 | 1 | 1 | - | - |
| `post` | createGame | 549 | 1 | 5 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 550 | 1 | 5 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 551 | 1 | 7 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 554 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 555 | 1 | 1 | - | - |
| `damagePalette` | createGame | 556-561 | 6 | 2 | - | - |
| `autoSave` | createGame | 562 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 563 | 1 | 1 | save | - |
| `minimap` | createGame | 564 | 1 | 4 | - | pk-143-hud-overlap.test.mjs, pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 565 | 1 | 6 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 574 | 1 | 5 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `mapCellViews` | createGame | 580 | 1 | 2 | - | - |
| `minimapState` | createGame | 581-586 | 6 | 2 | - | - |
| `lastFogArea` | createGame | 587 | 1 | 2 | - | - |
| `lastFogCX` | createGame | 588 | 1 | 1 | - | - |
| `lastFogCZ` | createGame | 589 | 1 | 1 | - | - |
| `lastFogSave` | createGame | 590 | 1 | 1 | save | - |
| `fogDirty` | createGame | 591 | 1 | 3 | - | - |
| `lastMapDraw` | createGame | 592 | 1 | 1 | - | - |
| `chartDirty` | createGame | 593 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 594 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 595 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 596 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 597 | 1 | 1 | - | - |
| `travelOptions` | createGame | 598 | 1 | 2 | - | - |
| `travelSelected` | createGame | 599 | 1 | 3 | - | - |
| `saveFog` | createGame | 601-607 | 7 | 1 | save | - |
| `saveMarkers` | createGame | 608-616 | 9 | 2 | save | - |
| `applySettingsLive` | createGame | 617-637 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 639-652 | 14 | 3 | save | - |
| `currentSeed` | createGame | 662 | 1 | 4 | - | - |
| `rng` | createGame | 663 | 1 | 4 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `room` | createGame | 664 | 1 | 25 | room | pk-131-sanctum-len.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 665 | 1 | 19 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 666 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 667 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 668 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs |
| `roomRewardClaimed` | createGame | 669 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 670 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 671 | 1 | 5 | room | - |
| `killsCount` | createGame | 672 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 673 | 1 | 2 | - | - |
| `score` | createGame | 674 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 675 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 676-677 | 2 | 2 | save, room | - |
| `hallRng` | createGame | 678 | 1 | 2 | - | - |
| `combo` | createGame | 679 | 1 | 6 | - | - |
| `maxCombo` | createGame | 680 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 681 | 1 | 5 | - | - |
| `runElapsed` | createGame | 682 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 683 | 1 | 3 | - | - |
| `boon` | createGame | 684 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 685 | 1 | 5 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 686 | 1 | 5 | - | - |
| `curseName` | createGame | 687 | 1 | 5 | - | - |
| `wellPact` | createGame | 688 | 1 | 4 | modal | - |
| `riposteGauge` | createGame | 689 | 1 | 6 | - | - |
| `paused` | createGame | 690-691 | 2 | 14 | frame | - |
| `travelFade` | createGame | 692 | 1 | 2 | - | - |
| `coachStep` | createGame | 693 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 694 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 695 | 1 | 4 | - | - |
| `damageTaken` | createGame | 696 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 697 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 698 | 1 | 3 | - | - |
| `areaId` | createGame | 699 | 1 | 18 | room | pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 700 | 1 | 7 | - | - |
| `visited` | createGame | 701 | 1 | 11 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 702 | 1 | 9 | - | pk-131-sanctum-len.test.mjs, pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-g85-find-once.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 703 | 1 | 13 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 704 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 705 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 706 | 1 | 3 | - | - |
| `linkOpen` | createGame | 707 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 708 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 709 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 710 | 1 | 12 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 711 | 1 | 3 | - | - |
| `shrineCd` | createGame | 712 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 713 | 1 | 2 | - | - |
| `seenFoes` | createGame | 714 | 1 | 2 | - | - |
| `pendingTips` | createGame | 715 | 1 | 2 | - | - |
| `tipDelay` | createGame | 716 | 1 | 2 | - | - |
| `reachProblems` | createGame | 717 | 1 | 0 | - | - |
| `questShown` | createGame | 718 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 719 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 720 | 1 | 4 | - | - |
| `hitstop` | createGame | 721 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 722 | 1 | 5 | - | - |
| `trauma` | createGame | 723 | 1 | 3 | - | - |
| `acc` | createGame | 724 | 1 | 1 | - | - |
| `elapsed` | createGame | 725 | 1 | 9 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 726 | 1 | 1 | - | - |
| `runStats` | createGame | 727 | 1 | 11 | - | - |
| `runMods` | createGame | 728 | 1 | 6 | save | - |
| `damageFraction` | createGame | 729 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 730 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 731 | 1 | 3 | - | - |
| `endingRequested` | createGame | 732 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 733 | 1 | 3 | - | - |
| `endingReached` | createGame | 734 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 735 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 736 | 1 | 3 | - | - |
| `newAchievements` | createGame | 737 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 738 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 739 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 740 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 741 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 742 | 1 | 4 | - | - |
| `arena` | createGame | 743 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-g85-find-once.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 744 | 1 | 2 | - | - |
| `arenaPending` | createGame | 745 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 746 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 747 | 1 | 2 | - | - |
| `modalMode` | createGame | 750 | 1 | 14 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 751 | 1 | 4 | modal | - |
| `modalSelected` | createGame | 752 | 1 | 4 | modal | - |
| `focus` | createGame | 754 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 755 | 1 | 3 | - | pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 757-765 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 766-772 | 7 | 3 | - | - |
| `codexView` | createGame | 773 | 1 | 2 | save | - |
| `codexTotals` | createGame | 774 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 775-782 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 783-794 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 795-808 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 810-830 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 832-840 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 842-847 | 6 | 3 | - | - |
| `floatAt` | createGame | 849-865 | 17 | 14 | - | - |
| `comboMult` | createGame | 867 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 869 | 1 | 5 | - | - |
| `runShardMult` | createGame | 870 | 1 | 5 | - | - |
| `gainShards` | createGame | 871-874 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 876-881 | 6 | 3 | - | - |
| `gainFocus` | createGame | 883-886 | 4 | 4 | - | - |
| `syncBuild` | createGame | 888-899 | 12 | 8 | room, frame | - |
| `rulesFor` | createGame | 901-911 | 11 | 1 | room | - |
| `foeScale` | createGame | 913-914 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 915 | 1 | 4 | - | - |
| `pushTags` | createGame | 917-932 | 16 | 8 | - | - |
| `noteCoach` | createGame | 934-939 | 6 | 4 | save | - |
| `addShake` | createGame | 941-943 | 3 | 5 | - | - |
| `applyQuality` | createGame | 945-959 | 15 | 2 | save, frame | - |
| `resetBursts` | createGame | 961-969 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 971-1012 | 42 | 1 | room | - |
| `questTarget` | createGame | 1014-1017 | 4 | 3 | - | - |
| `sideQuestAtMarker` | createGame | 1018-1020 | 3 | 1 | room | - |
| `paintChart` | createGame | 1022-1037 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1039 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1041 | 1 | 4 | - | - |
| `mapTravelList` | createGame | 1042 | 1 | 2 | - | - |
| `mapStatusEl` | createGame | 1043 | 1 | 1 | - | - |
| `refreshMinimapMarkers` | createGame | 1045-1054 | 10 | 2 | - | - |
| `rebuildMarkers` | createGame | 1056-1090 | 35 | 2 | save, modal | - |
| `refreshMinimapCells` | createGame | 1092-1110 | 19 | 1 | - | - |
| `placeMapTravel` | createGame | 1112-1119 | 8 | 1 | - | - |
| `currentTravelNode` | createGame | 1121-1123 | 3 | 2 | room | - |
| `showMapStatus` | createGame | 1125-1127 | 3 | 4 | - | - |
| `paintTravelSelection` | createGame | 1129-1135 | 7 | 1 | - | - |
| `renderTravelPanel` | createGame | 1137-1160 | 24 | 1 | room, modal, frame | - |
| `travelTo` | createGame | 1162-1195 | 34 | 2 | room, modal | - |
| `toggleCustomMarker` | createGame | 1197-1223 | 27 | 1 | save, room | - |
| `setMapOpen` | createGame | 1225-1240 | 16 | 6 | frame | - |
| `revealFog` | createGame | 1242-1255 | 14 | 1 | room | - |
| `drawMinimap` | createGame | 1257-1271 | 15 | 1 | room | - |
| `questGlyphs` | createGame | 1273-1278 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1279-1398 | 120 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1400-1463 | 64 | 1 | save, room | - |
| `merchantHere` | createGame | 1465 | 1 | 4 | room | - |
| `merchantBark` | createGame | 1467-1482 | 16 | 1 | room | - |
| `grantVerb` | createGame | 1484-1493 | 10 | 1 | - | - |
| `grantWorldGear` | createGame | 1495-1515 | 21 | 1 | save, room, frame | - |
| `placeRelicPickup` | createGame | 1517-1527 | 11 | 2 | room | - |
| `grantPlacedRelic` | createGame | 1529-1546 | 18 | 2 | room, frame | - |
| `grantRewardItem` | createGame | 1548-1564 | 17 | 2 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `grantSideReward` | createGame | 1566-1574 | 9 | 1 | save | - |
| `advanceSide` | createGame | 1576-1588 | 13 | 5 | save | pk-t111-systems.test.mjs |
| `applyShopEffect` | createGame | 1590-1623 | 34 | 1 | room, frame | - |
| `shopData` | createGame | 1625-1635 | 11 | 2 | save | - |
| `openShop` | createGame | 1636-1644 | 9 | 1 | modal | - |
| `buyFromMerchant` | createGame | 1645-1681 | 37 | 1 | save, frame | - |
| `collectLore` | createGame | 1683-1695 | 13 | 1 | save | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1697-1748 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1750-1776 | 27 | 4 | save, room, modal, frame | pk-g85-find-once.test.mjs, pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1778-1922 | 145 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1924-1940 | 17 | 1 | room | - |
| `openSanctuaryModal` | createGame | 1942-1964 | 23 | 1 | modal | - |
| `openShrineModal` | createGame | 1966-1992 | 27 | 1 | save, modal | - |
| `openWellModal` | createGame | 1994-2017 | 24 | 1 | modal | - |
| `pickModal` | createGame | 2019-2106 | 88 | 2 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `finishRun` | createGame | 2108-2165 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 2167-2177 | 11 | 2 | frame | - |
| `beginRun` | createGame | 2179-2359 | 181 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 2361 | 1 | 4 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 2365-2371 | 7 | 2 | save | - |
| `requestStart` | createGame | 2372-2376 | 5 | 2 | - | - |
| `clearRun` | createGame | 2379-2382 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 2384-2425 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 2426 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 2427 | 1 | 1 | save | - |
| `writeRun` | createGame | 2428-2447 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 2449 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 2451-2460 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 2462 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 2464-2466 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2473-2487 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 2488-2640 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2642-2698 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2700-2754 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2756-3345 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 3347-3377 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 3379-3390 | 12 | 1 | - | - |
| `sync` | createGame | 3392-3596 | 205 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3598-3603 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3604-3607 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3608-3618 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3619-3628 | 10 | 0 | - | - |
| `lastMs` | createGame | 3630 | 1 | 2 | - | - |
| `frame` | createGame | 3631-3938 | 308 | 1 | room, modal, frame | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-127-sanctum-adds.test.mjs, pk-145-harness-clock.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `castGrapple` | createGame | 3940-3991 | 52 | 1 | room, modal | - |
| `castRiposte` | createGame | 3993-4029 | 37 | 1 | room, frame | - |
| `setPaused` | createGame | 4031-4036 | 6 | 12 | - | pk-wire.test.mjs |
| `cycleGrade` | createGame | 4038-4042 | 5 | 2 | - | - |
| `cycleQuality` | createGame | 4044-4047 | 4 | 2 | - | - |
| `setQuality` | createGame | 4049-4052 | 4 | 2 | - | - |
| `setGrade` | createGame | 4054-4059 | 6 | 1 | - | - |
| `setOath` | createGame | 4061-4065 | 5 | 2 | save | - |
| `toggleModifier` | createGame | 4067-4071 | 5 | 1 | save | - |
| `buySkill` | createGame | 4073-4088 | 16 | 1 | frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs |
| `respecSkills` | createGame | 4090-4102 | 13 | 2 | frame | pk-r3-wiring.test.mjs |
| `toggleOption` | createGame | 4104-4109 | 6 | 2 | save | - |
| `setDifficulty` | createGame | 4111-4115 | 5 | 0 | save | - |
| `setTextSpeed` | createGame | 4116-4121 | 6 | 0 | save | - |
| `setDeadzone` | createGame | 4123-4128 | 6 | 1 | save | - |
| `armRebind` | createGame | 4130-4138 | 9 | 1 | save | - |
| `resetBinds` | createGame | 4140-4145 | 6 | 1 | save | pk-settings.test.mjs |
| `closeMap` | createGame | 4147-4150 | 4 | 1 | - | - |
| `setVolume` | createGame | 4152-4157 | 6 | 2 | save | - |
| `setMusicVolume` | createGame | 4159-4164 | 6 | 2 | save | pk-wire.test.mjs |
| `setSfxVolume` | createGame | 4166-4171 | 6 | 2 | save | pk-wire.test.mjs |
| `abandon` | createGame | 4173-4192 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 4194-4234 | 41 | 1 | save, frame | - |
