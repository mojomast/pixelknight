# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 4449 |
| `createGame` span | 268-4449 |
| **Total rows** | **345** |
| Card's figure | 238 |
| Difference from card | +107 |
| Module-level rows | 21 |
| Inside `createGame` | 324 |
| Kind `const` | 227 |
| Kind `function` | 1 |
| Kind `let` | 113 |
| Kind `type` | 4 |
| Mutable `let` | 113 |
| `const` function expressions (approximate regex) | 106 |
| Nested (4+ space) `const`/`let` lines, excluded | 355 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 404 |

The total is **345, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 113. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (256 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 118 strong components exceeded 30 rows and were split: one of 227 rows (lowest line 185) split 46 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 18 non-loose clusters, largest 27 rows (cap 30, met), and 212 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (64 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 185 | 1 |
| `SETTINGS_KEY` | module | 191 | 1 |
| `Game` | module | 234-266 | 33 |
| `save` | createGame | 292 | 1 |
| `saveCodex` | createGame | 298-303 | 6 |
| `extra` | createGame | 304 | 1 |
| `saveExtra` | createGame | 310-315 | 6 |
| `saveSettings` | createGame | 329-335 | 7 |
| `dialogue` | createGame | 449-454 | 6 |
| `autoSave` | createGame | 553 | 1 |
| `saveIndicator` | createGame | 554 | 1 |
| `lastFogSave` | createGame | 581 | 1 |
| `saveFog` | createGame | 592-598 | 7 |
| `saveMarkers` | createGame | 599-607 | 9 |
| `settingsMenu` | createGame | 630-643 | 14 |
| `hallEntry` | createGame | 667-668 | 2 |
| `runMods` | createGame | 719 | 1 |
| `run` | createGame | 735-750 | 16 |
| `codexView` | createGame | 781 | 1 |
| `syncRunStats` | createGame | 783-790 | 8 |
| `checkAchievements` | createGame | 791-802 | 12 |
| `noteCoach` | createGame | 942-947 | 6 |
| `applyQuality` | createGame | 953-967 | 15 |
| `rebuildMarkers` | createGame | 1064-1098 | 35 |
| `toggleCustomMarker` | createGame | 1205-1231 | 27 |
| `questGlyphs` | createGame | 1281-1286 | 6 |
| `tickQuest` | createGame | 1287-1406 | 120 |
| `addStoryToRoom` | createGame | 1408-1471 | 64 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1492-1499 | 8 |
| `shopData` | createGame | 1536-1545 | 10 |
| `buyFromMerchant` | createGame | 1555-1591 | 37 |
| `collectLore` | createGame | 1593-1605 | 13 |
| `talkToNpc` | createGame | 1607-1658 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1660-1686 | 27 |
| `enterArea` | createGame | 1688-1832 | 145 |
| `openShrineModal` | createGame | 1876-1902 | 27 |
| `finishRun` | createGame | 2018-2075 | 58 |
| `beginRun` | createGame | 2089-2269 | 181 |
| `loadoutPanel` | createGame | 2275-2281 | 7 |
| `clearRun` | createGame | 2289-2292 | 4 |
| `snapshotRun` | createGame | 2294-2335 | 42 |
| `lastRunSave` | createGame | 2336 | 1 |
| `saveFailureShown` | createGame | 2337 | 1 |
| `writeRun` | createGame | 2338-2357 | 20 |
| `hasSavedRun` | createGame | 2359 | 1 |
| `continueRun` | createGame | 2361-2370 | 10 |
| `saveOnLeave` | createGame | 2374-2376 | 3 |
| `handleEnemyDeath` | createGame | 2552-2608 | 57 |
| `sim` | createGame | 2666-3255 | 590 |
| `sync` | createGame | 3302-3505 | 204 |
| `openAchievements` | createGame | 3513-3516 | 4 |
| `setOath` | createGame | 3970-3974 | 5 |
| `toggleModifier` | createGame | 3976-3980 | 5 |
| `toggleOption` | createGame | 4013-4018 | 6 |
| `setDifficulty` | createGame | 4020-4024 | 5 |
| `setTextSpeed` | createGame | 4025-4030 | 6 |
| `setDeadzone` | createGame | 4032-4037 | 6 |
| `armRebind` | createGame | 4039-4047 | 9 |
| `resetBinds` | createGame | 4049-4054 | 6 |
| `setVolume` | createGame | 4061-4066 | 6 |
| `setMusicVolume` | createGame | 4068-4073 | 6 |
| `setSfxVolume` | createGame | 4075-4080 | 6 |
| `abandon` | createGame | 4082-4101 | 20 |
| `presentEnding` | createGame | 4103-4143 | 41 |

### room (47 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 206-223 | 18 |
| `room` | createGame | 655 | 1 |
| `roomCleared` | createGame | 659 | 1 |
| `roomRewardClaimed` | createGame | 660 | 1 |
| `roomTookDamage` | createGame | 661 | 1 |
| `roomsClearedCount` | createGame | 662 | 1 |
| `hallEntry` | createGame | 667-668 | 2 |
| `noHitRooms` | createGame | 688 | 1 |
| `areaId` | createGame | 690 | 1 |
| `tickAudio` | createGame | 818-838 | 21 |
| `syncBuild` | createGame | 896-907 | 12 |
| `rulesFor` | createGame | 909-919 | 11 |
| `foeScale` | createGame | 921-922 | 2 |
| `buildTitleRoom` | createGame | 979-1020 | 42 |
| `sideQuestAtMarker` | createGame | 1026-1028 | 3 |
| `paintChart` | createGame | 1030-1045 | 16 |
| `currentTravelNode` | createGame | 1129-1131 | 3 |
| `renderTravelPanel` | createGame | 1145-1168 | 24 |
| `travelTo` | createGame | 1170-1203 | 34 |
| `toggleCustomMarker` | createGame | 1205-1231 | 27 |
| `revealFog` | createGame | 1250-1263 | 14 |
| `drawMinimap` | createGame | 1265-1279 | 15 |
| `tickQuest` | createGame | 1287-1406 | 120 |
| `addStoryToRoom` | createGame | 1408-1471 | 64 |
| `merchantHere` | createGame | 1473 | 1 |
| `merchantBark` | createGame | 1475-1490 | 16 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1492-1499 | 8 |
| `applyShopEffect` | createGame | 1501-1534 | 34 |
| `talkToNpc` | createGame | 1607-1658 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1660-1686 | 27 |
| `enterArea` | createGame | 1688-1832 | 145 |
| `tryRevive` | createGame | 1834-1850 | 17 |
| `pickModal` | createGame | 1929-2016 | 88 |
| `finishRun` | createGame | 2018-2075 | 58 |
| `beginRun` | createGame | 2089-2269 | 181 |
| `snapshotRun` | createGame | 2294-2335 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2383-2397 | 15 |
| `damageEnemy` | createGame | 2398-2550 | 153 |
| `handleEnemyDeath` | createGame | 2552-2608 | 57 |
| `applyPlayerHurt` | createGame | 2610-2664 | 55 |
| `sim` | createGame | 2666-3255 | 590 |
| `aimPoint` | createGame | 3257-3287 | 31 |
| `sync` | createGame | 3302-3505 | 204 |
| `frame` | createGame | 3540-3847 | 308 |
| `castGrapple` | createGame | 3849-3900 | 52 |
| `castRiposte` | createGame | 3902-3938 | 37 |
| `abandon` | createGame | 4082-4101 | 20 |

### modal (25 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 194 | 1 |
| `Game` | module | 234-266 | 33 |
| `wellPact` | createGame | 679 | 1 |
| `shrineCd` | createGame | 703 | 1 |
| `modalMode` | createGame | 758 | 1 |
| `sanctuaryOptions` | createGame | 759 | 1 |
| `modalSelected` | createGame | 760 | 1 |
| `rebuildMarkers` | createGame | 1064-1098 | 35 |
| `renderTravelPanel` | createGame | 1145-1168 | 24 |
| `travelTo` | createGame | 1170-1203 | 34 |
| `tickQuest` | createGame | 1287-1406 | 120 |
| `openShop` | createGame | 1546-1554 | 9 |
| `talkToNpc` | createGame | 1607-1658 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1660-1686 | 27 |
| `enterArea` | createGame | 1688-1832 | 145 |
| `openSanctuaryModal` | createGame | 1852-1874 | 23 |
| `openShrineModal` | createGame | 1876-1902 | 27 |
| `openWellModal` | createGame | 1904-1927 | 24 |
| `pickModal` | createGame | 1929-2016 | 88 |
| `beginRun` | createGame | 2089-2269 | 181 |
| `sim` | createGame | 2666-3255 | 590 |
| `sync` | createGame | 3302-3505 | 204 |
| `frame` | createGame | 3540-3847 | 308 |
| `castGrapple` | createGame | 3849-3900 | 52 |
| `abandon` | createGame | 4082-4101 | 20 |

### frame (34 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 234-266 | 33 |
| `createGame` | module | 268-4449 | 4182 |
| `renderer` | createGame | 276 | 1 |
| `isWebGPU` | createGame | 286 | 1 |
| `particles` | createGame | 399 | 1 |
| `post` | createGame | 540 | 1 |
| `paused` | createGame | 681-682 | 2 |
| `syncRunStats` | createGame | 783-790 | 8 |
| `checkAchievements` | createGame | 791-802 | 12 |
| `journalData` | createGame | 803-816 | 14 |
| `tickAudio` | createGame | 818-838 | 21 |
| `syncBuild` | createGame | 896-907 | 12 |
| `applyQuality` | createGame | 953-967 | 15 |
| `renderTravelPanel` | createGame | 1145-1168 | 24 |
| `setMapOpen` | createGame | 1233-1248 | 16 |
| `questGlyphs` | createGame | 1281-1286 | 6 |
| `tickQuest` | createGame | 1287-1406 | 120 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1492-1499 | 8 |
| `applyShopEffect` | createGame | 1501-1534 | 34 |
| `buyFromMerchant` | createGame | 1555-1591 | 37 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1660-1686 | 27 |
| `pickModal` | createGame | 1929-2016 | 88 |
| `finishRun` | createGame | 2018-2075 | 58 |
| `coachGlyphs` | createGame | 2077-2087 | 11 |
| `beginRun` | createGame | 2089-2269 | 181 |
| `applyPlayerHurt` | createGame | 2610-2664 | 55 |
| `sim` | createGame | 2666-3255 | 590 |
| `aimPoint` | createGame | 3257-3287 | 31 |
| `sync` | createGame | 3302-3505 | 204 |
| `frame` | createGame | 3540-3847 | 308 |
| `castRiposte` | createGame | 3902-3938 | 37 |
| `buySkill` | createGame | 3982-3997 | 16 |
| `respecSkills` | createGame | 3999-4011 | 13 |
| `presentEnding` | createGame | 4103-4143 | 41 |

## Clusters

23 clusters (18 non-loose, 5 loose); largest cluster 151 rows (largest non-loose 27); 345 of 345 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 12 | 185-4030 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `trackScreen`, `codexView`, `questGlyphs`, `openJournal`, `openAchievements`, `setDifficulty`, `setTextSpeed` | `audio`, `journal`, `shop`, `meta`, `journalData`, `promptGlyph`, `setPaused` |
| cluster-02 (settings-*) | 8 | 191-4054 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `applySettingsLive`, `promptGlyph`, `armRebind`, `resetBinds` | `input`, `opts`, `player`, `audio`, `damageNumbers`, `damagePalette`, `setVolume`, `setMusicVolume`, `setSfxVolume` |
| cluster-03 (fog-*) | 6 | 192-1118 | `FOG_KEY`, `fog`, `mapCellViews`, `minimapState`, `saveFog`, `refreshMinimapCells` | `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `player`, `visited`, `questTarget` |
| cluster-04 (last-*) | 27 | 193-2357 | `MARKER_KEY`, `extra`, `saveExtra`, `npcMarkers`, `markers`, `lastMapDraw`, `chartDirty`, `lastChartArea`, `lastChartCount`, `lastChartTarget`, `lastChartHop`, `saveMarkers`, `runShards`, `areaId`, `elapsed`, `gainShards`, `sideQuestAtMarker`, `paintChart`, `refreshMinimapMarkers`, `currentTravelNode` +7 more | `audio`, `minimap`, `FAILED_TEXT`, `ALL_AREA_IDS`, `meta`, `saveCodex`, `player`, `input`, `dialogue`, `minimapState`, `visited`, `verbs` +7 more |
| cluster-05 (checkpoint-*) | 4 | 194-1850 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `run`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 8 | 206-3287 | `E2EState`, `room`, `roomCleared`, `roomRewardClaimed`, `entryDir`, `arena`, `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}`, `aimPoint` | `player`, `input`, `verbs`, `camera`, `dusts`, `audio`, `raycaster`, `ndc`, `linkOpen`, `run` |
| cluster-07 (set-*) | 21 | 275-4059 | `viewport`, `camera`, `ownedRelics`, `buildStats`, `player`, `minimap`, `started`, `runOver`, `riposteGauge`, `paused`, `mapOpen`, `silenceT`, `projectToScreen`, `gainFocus`, `setMapOpen`, `continueRun`, `saveOnLeave`, `openMapFromPause`, `setPaused`, `respecSkills` +1 more | `audio`, `meta`, `opts`, `playerRig`, `projVec`, `FOCUS_MAX`, `run`, `syncBuild`, `mapTravelEl`, `rebuildMarkers`, `placeMapTravel`, `showMapStatus` +4 more |
| cluster-08 (backend-*) | 2 | 286-287 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (heal-*) | 8 | 337-3980 | `oathId`, `modifiers`, `runStats`, `journalData`, `rulesFor`, `healAmount`, `setOath`, `toggleModifier` | `setup`, `runMods`, `FOE_NAMES`, `codexView`, `codexTotals`, `syncRunStats` |
| cluster-10 (dialogue-*) | 4 | 531-773 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-11 (cycle-*) | 7 | 541-3968 | `grade`, `quality`, `applyQuality`, `cycleGrade`, `cycleQuality`, `setQuality`, `setGrade` | `post`, `GRADES`, `QUALITIES`, `opts`, `renderer`, `sun`, `particles` |
| cluster-12 (paint-*) | 2 | 590-1143 | `travelSelected`, `paintTravelSelection` | `mapTravelList` |
| cluster-13 (current-*) | 2 | 653-654 | `currentSeed`, `rng` | - |
| cluster-14 (quest-*) | 2 | 658-1025 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-15 (combo-*) | 7 | 665-889 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-16 (curse-*) | 9 | 676-1927 | `curse`, `boonName`, `curseName`, `wellPact`, `modalMode`, `sanctuaryOptions`, `modalSelected`, `openShrineModal`, `openWellModal` | `meta` |
| cluster-17 (coach-*) | 2 | 684-947 | `coachStep`, `noteCoach` | - |
| cluster-18 (add-*) | 2 | 714-951 | `trauma`, `addShake` | - |
| cluster-19 (loose (save)) | 35 | 234-4143 | `Game`, `autoSave`, `saveIndicator`, `lastFogSave`, `settingsMenu`, `runMods`, `run`, `syncRunStats`, `checkAchievements`, `rebuildMarkers`, `tickQuest`, `addStoryToRoom`, `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}`, `shopData`, `buyFromMerchant`, `collectLore`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun` +15 more | `audio`, `meta`, `save`, `player`, `room`, `extra`, `opts`, `runOver`, `saveCodex`, `areaId`, `runStats`, `saveExtra` +221 more |
| cluster-20 (loose (room)) | 17 | 661-3938 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `foeScale`, `buildTitleRoom`, `renderTravelPanel`, `travelTo`, `revealFog`, `applyShopEffect`, `pickModal`, `damageEnemy`, `applyPlayerHurt`, `frame`, `castGrapple`, `castRiposte` | `player`, `room`, `audio`, `floatAt`, `opts`, `particles`, `buildStats`, `input`, `areaId`, `hitstop`, `meta`, `roomCleared` +120 more |
| cluster-21 (loose (modal)) | 3 | 703-1874 | `shrineCd`, `openShop`, `openSanctuaryModal` | `modalMode`, `extra`, `oathId`, `audio`, `shop`, `shopGreeting`, `started`, `runOver`, `runElapsed`, `sanctuaryOptions`, `modalSelected`, `runShardMult` +4 more |
| cluster-22 (loose (frame)) | 6 | 268-4449 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs`, `buySkill` | `scene`, `Game`, `forceGl`, `isWebGPU`, `meta`, `opts`, `oathId`, `camera`, `buildStats`, `player`, `input`, `audio` +3 more |
| cluster-23 (loose (none)) | 151 | 182-3539 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts` +131 more | `started`, `oathId`, `modifiers`, `paused`, `mapOpen`, `setPaused`, `buildStats`, `player`, `dialogue`, `E2EState`, `settings`, `camera` +11 more |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 182 | 1 | 2 | - | - |
| `QUALITIES` | module | 183 | 1 | 2 | - | - |
| `BLOCKED_TEXT` | module | 184 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 185 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 186 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 187-189 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 190 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 191 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 192 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 193 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 194 | 1 | 2 | modal | - |
| `MAP_MIN_X` | module | 195 | 1 | 1 | - | - |
| `MAP_MAX_X` | module | 196 | 1 | 1 | - | - |
| `MAP_MIN_Z` | module | 197 | 1 | 1 | - | - |
| `MAP_MAX_Z` | module | 198 | 1 | 1 | - | - |
| `NO_DAMAGE` | module | 199 | 1 | 1 | - | - |
| `GameOpts` | module | 201-204 | 4 | 1 | - | - |
| `E2EState` | module | 206-223 | 18 | 1 | room | - |
| `E2EHook` | module | 225-232 | 8 | 0 | - | - |
| `Game` | module | 234-266 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 268-4449 | 4182 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 269 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 270 | 1 | 0 | - | - |
| `weight` | createGame | 273 | 1 | 1 | - | pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 274 | 1 | 1 | - | - |
| `viewport` | createGame | 275 | 1 | 6 | - | pk-115-clock.test.mjs |
| `renderer` | createGame | 276 | 1 | 4 | frame | pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 286 | 1 | 2 | frame | - |
| `backend` | createGame | 287 | 1 | 2 | - | pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 290 | 1 | 25 | - | pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 292 | 1 | 22 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 298-303 | 6 | 12 | save | - |
| `extra` | createGame | 304 | 1 | 16 | save | pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 310-315 | 6 | 8 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 316 | 1 | 1 | - | - |
| `opts` | createGame | 317-321 | 5 | 21 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 322 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 329-335 | 7 | 1 | save | - |
| `setup` | createGame | 336 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 337 | 1 | 14 | - | - |
| `modifiers` | createGame | 338 | 1 | 12 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 340 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 344 | 1 | 5 | - | pk-dress.test.mjs |
| `hemi` | createGame | 347 | 1 | 2 | - | - |
| `sun` | createGame | 350 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 361 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 365-371 | 7 | 2 | - | - |
| `ridge` | createGame | 372 | 1 | 1 | - | - |
| `moonMat` | createGame | 375-380 | 6 | 1 | - | - |
| `moon` | createGame | 381 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 384-391 | 8 | 2 | - | - |
| `mist` | createGame | 392 | 1 | 1 | - | - |
| `bank` | createGame | 397 | 1 | 15 | - | pk-t111-systems.test.mjs |
| `particles` | createGame | 399 | 1 | 14 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 403 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 406 | 1 | 3 | - | - |
| `dusts` | createGame | 407 | 1 | 3 | - | - |
| `impacts` | createGame | 408 | 1 | 3 | - | - |
| `sparks` | createGame | 409 | 1 | 2 | - | - |
| `smokes` | createGame | 410 | 1 | 3 | - | - |
| `bolts` | createGame | 411 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 412 | 1 | 3 | - | - |
| `heals` | createGame | 413 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 414 | 1 | 2 | - | - |
| `bossRing` | createGame | 417 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 420 | 1 | 8 | - | pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs |
| `buildStats` | createGame | 421 | 1 | 18 | - | - |
| `playerRig` | createGame | 423-426 | 4 | 1 | - | - |
| `player` | createGame | 428 | 1 | 33 | - | pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 431 | 1 | 16 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 434 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 438 | 1 | 38 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 443-448 | 6 | 1 | - | - |
| `dialogue` | createGame | 449-454 | 6 | 10 | save | pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 455 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 456-458 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 459 | 1 | 2 | - | - |
| `shop` | createGame | 460-466 | 7 | 10 | - | pk-c81-first-chapter.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 467 | 1 | 3 | - | - |
| `lastShopBuyAt` | createGame | 468 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 469 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 470 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 471-477 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 478-484 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 485-490 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 491 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 492 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 493 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 494 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 495 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 496-501 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 502 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 503-508 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 511 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 512 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 513 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 514-521 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 528 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 529 | 1 | 3 | - | - |
| `dialogueJobs` | createGame | 530 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 531 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 532 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 533 | 1 | 1 | - | - |
| `activeScreen` | createGame | 534 | 1 | 6 | - | - |
| `raycaster` | createGame | 536 | 1 | 1 | - | - |
| `ndc` | createGame | 537 | 1 | 1 | - | - |
| `projVec` | createGame | 538 | 1 | 1 | - | - |
| `post` | createGame | 540 | 1 | 5 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 541 | 1 | 5 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 542 | 1 | 7 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 545 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 546 | 1 | 1 | - | - |
| `damagePalette` | createGame | 547-552 | 6 | 2 | - | - |
| `autoSave` | createGame | 553 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 554 | 1 | 1 | save | - |
| `minimap` | createGame | 555 | 1 | 4 | - | pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 556 | 1 | 6 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 565 | 1 | 5 | - | pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `mapCellViews` | createGame | 571 | 1 | 2 | - | - |
| `minimapState` | createGame | 572-577 | 6 | 2 | - | - |
| `lastFogArea` | createGame | 578 | 1 | 2 | - | - |
| `lastFogCX` | createGame | 579 | 1 | 1 | - | - |
| `lastFogCZ` | createGame | 580 | 1 | 1 | - | - |
| `lastFogSave` | createGame | 581 | 1 | 1 | save | - |
| `fogDirty` | createGame | 582 | 1 | 3 | - | - |
| `lastMapDraw` | createGame | 583 | 1 | 1 | - | - |
| `chartDirty` | createGame | 584 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 585 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 586 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 587 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 588 | 1 | 1 | - | - |
| `travelOptions` | createGame | 589 | 1 | 2 | - | - |
| `travelSelected` | createGame | 590 | 1 | 3 | - | - |
| `saveFog` | createGame | 592-598 | 7 | 1 | save | - |
| `saveMarkers` | createGame | 599-607 | 9 | 2 | save | - |
| `applySettingsLive` | createGame | 608-628 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 630-643 | 14 | 3 | save | - |
| `currentSeed` | createGame | 653 | 1 | 4 | - | - |
| `rng` | createGame | 654 | 1 | 4 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `room` | createGame | 655 | 1 | 24 | room | pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 656 | 1 | 19 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 657 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 658 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 659 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs |
| `roomRewardClaimed` | createGame | 660 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 661 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 662 | 1 | 5 | room | - |
| `killsCount` | createGame | 663 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 664 | 1 | 2 | - | - |
| `score` | createGame | 665 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 666 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 667-668 | 2 | 2 | save, room | - |
| `hallRng` | createGame | 669 | 1 | 2 | - | - |
| `combo` | createGame | 670 | 1 | 6 | - | - |
| `maxCombo` | createGame | 671 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 672 | 1 | 5 | - | - |
| `runElapsed` | createGame | 673 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 674 | 1 | 3 | - | - |
| `boon` | createGame | 675 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 676 | 1 | 5 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 677 | 1 | 5 | - | - |
| `curseName` | createGame | 678 | 1 | 5 | - | - |
| `wellPact` | createGame | 679 | 1 | 4 | modal | - |
| `riposteGauge` | createGame | 680 | 1 | 6 | - | - |
| `paused` | createGame | 681-682 | 2 | 14 | frame | - |
| `travelFade` | createGame | 683 | 1 | 2 | - | - |
| `coachStep` | createGame | 684 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 685 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 686 | 1 | 4 | - | - |
| `damageTaken` | createGame | 687 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 688 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 689 | 1 | 3 | - | - |
| `areaId` | createGame | 690 | 1 | 18 | room | pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 691 | 1 | 7 | - | - |
| `visited` | createGame | 692 | 1 | 11 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 693 | 1 | 9 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 694 | 1 | 13 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 695 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 696 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 697 | 1 | 3 | - | - |
| `linkOpen` | createGame | 698 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 699 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 700 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 701 | 1 | 11 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 702 | 1 | 3 | - | - |
| `shrineCd` | createGame | 703 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 704 | 1 | 2 | - | - |
| `seenFoes` | createGame | 705 | 1 | 2 | - | - |
| `pendingTips` | createGame | 706 | 1 | 2 | - | - |
| `tipDelay` | createGame | 707 | 1 | 2 | - | - |
| `reachProblems` | createGame | 708 | 1 | 0 | - | - |
| `questShown` | createGame | 709 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 710 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 711 | 1 | 4 | - | - |
| `hitstop` | createGame | 712 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 713 | 1 | 5 | - | - |
| `trauma` | createGame | 714 | 1 | 3 | - | - |
| `acc` | createGame | 715 | 1 | 1 | - | - |
| `elapsed` | createGame | 716 | 1 | 9 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 717 | 1 | 1 | - | - |
| `runStats` | createGame | 718 | 1 | 11 | - | - |
| `runMods` | createGame | 719 | 1 | 6 | save | - |
| `damageFraction` | createGame | 720 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 721 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 722 | 1 | 3 | - | - |
| `endingRequested` | createGame | 723 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 724 | 1 | 3 | - | - |
| `endingReached` | createGame | 725 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 726 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 727 | 1 | 3 | - | - |
| `newAchievements` | createGame | 728 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 729 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 730 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 731 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 732 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 733 | 1 | 4 | - | - |
| `run` | createGame | 735-750 | 16 | 10 | save | pk-115-clock.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-runner.test.mjs, pk-mod-audioport.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-perf-stats.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `arena` | createGame | 751 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 752 | 1 | 2 | - | - |
| `arenaPending` | createGame | 753 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 754 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 755 | 1 | 2 | - | - |
| `modalMode` | createGame | 758 | 1 | 14 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 759 | 1 | 4 | modal | - |
| `modalSelected` | createGame | 760 | 1 | 4 | modal | - |
| `focus` | createGame | 762 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 763 | 1 | 3 | - | pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 765-773 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 774-780 | 7 | 3 | - | - |
| `codexView` | createGame | 781 | 1 | 2 | save | - |
| `codexTotals` | createGame | 782 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 783-790 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 791-802 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 803-816 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 818-838 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 840-848 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 850-855 | 6 | 3 | - | - |
| `floatAt` | createGame | 857-873 | 17 | 11 | - | - |
| `comboMult` | createGame | 875 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 877 | 1 | 5 | - | - |
| `runShardMult` | createGame | 878 | 1 | 5 | - | - |
| `gainShards` | createGame | 879-882 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 884-889 | 6 | 3 | - | - |
| `gainFocus` | createGame | 891-894 | 4 | 4 | - | - |
| `syncBuild` | createGame | 896-907 | 12 | 6 | room, frame | - |
| `rulesFor` | createGame | 909-919 | 11 | 1 | room | - |
| `foeScale` | createGame | 921-922 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 923 | 1 | 4 | - | - |
| `pushTags` | createGame | 925-940 | 16 | 7 | - | - |
| `noteCoach` | createGame | 942-947 | 6 | 4 | save | - |
| `addShake` | createGame | 949-951 | 3 | 5 | - | - |
| `applyQuality` | createGame | 953-967 | 15 | 2 | save, frame | - |
| `resetBursts` | createGame | 969-977 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 979-1020 | 42 | 1 | room | - |
| `questTarget` | createGame | 1022-1025 | 4 | 3 | - | - |
| `sideQuestAtMarker` | createGame | 1026-1028 | 3 | 1 | room | - |
| `paintChart` | createGame | 1030-1045 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1047 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1049 | 1 | 4 | - | - |
| `mapTravelList` | createGame | 1050 | 1 | 2 | - | - |
| `mapStatusEl` | createGame | 1051 | 1 | 1 | - | - |
| `refreshMinimapMarkers` | createGame | 1053-1062 | 10 | 2 | - | - |
| `rebuildMarkers` | createGame | 1064-1098 | 35 | 2 | save, modal | - |
| `refreshMinimapCells` | createGame | 1100-1118 | 19 | 1 | - | - |
| `placeMapTravel` | createGame | 1120-1127 | 8 | 1 | - | - |
| `currentTravelNode` | createGame | 1129-1131 | 3 | 2 | room | - |
| `showMapStatus` | createGame | 1133-1135 | 3 | 4 | - | - |
| `paintTravelSelection` | createGame | 1137-1143 | 7 | 1 | - | - |
| `renderTravelPanel` | createGame | 1145-1168 | 24 | 1 | room, modal, frame | - |
| `travelTo` | createGame | 1170-1203 | 34 | 2 | room, modal | - |
| `toggleCustomMarker` | createGame | 1205-1231 | 27 | 1 | save, room | - |
| `setMapOpen` | createGame | 1233-1248 | 16 | 6 | frame | - |
| `revealFog` | createGame | 1250-1263 | 14 | 1 | room | - |
| `drawMinimap` | createGame | 1265-1279 | 15 | 1 | room | - |
| `questGlyphs` | createGame | 1281-1286 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1287-1406 | 120 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1408-1471 | 64 | 1 | save, room | - |
| `merchantHere` | createGame | 1473 | 1 | 4 | room | - |
| `merchantBark` | createGame | 1475-1490 | 16 | 1 | room | - |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1492-1499 | 8 | 7 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `applyShopEffect` | createGame | 1501-1534 | 34 | 1 | room, frame | - |
| `shopData` | createGame | 1536-1545 | 10 | 2 | save | - |
| `openShop` | createGame | 1546-1554 | 9 | 1 | modal | - |
| `buyFromMerchant` | createGame | 1555-1591 | 37 | 1 | save, frame | - |
| `collectLore` | createGame | 1593-1605 | 13 | 1 | save | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1607-1658 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1660-1686 | 27 | 4 | save, room, modal, frame | pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1688-1832 | 145 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1834-1850 | 17 | 1 | room | - |
| `openSanctuaryModal` | createGame | 1852-1874 | 23 | 1 | modal | - |
| `openShrineModal` | createGame | 1876-1902 | 27 | 1 | save, modal | - |
| `openWellModal` | createGame | 1904-1927 | 24 | 1 | modal | - |
| `pickModal` | createGame | 1929-2016 | 88 | 2 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `finishRun` | createGame | 2018-2075 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 2077-2087 | 11 | 2 | frame | - |
| `beginRun` | createGame | 2089-2269 | 181 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 2271 | 1 | 4 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 2275-2281 | 7 | 2 | save | - |
| `requestStart` | createGame | 2282-2286 | 5 | 2 | - | - |
| `clearRun` | createGame | 2289-2292 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 2294-2335 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 2336 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 2337 | 1 | 1 | save | - |
| `writeRun` | createGame | 2338-2357 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 2359 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 2361-2370 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 2372 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 2374-2376 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2383-2397 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 2398-2550 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2552-2608 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2610-2664 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2666-3255 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 3257-3287 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 3289-3300 | 12 | 1 | - | - |
| `sync` | createGame | 3302-3505 | 204 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3507-3512 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3513-3516 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3517-3527 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3528-3537 | 10 | 0 | - | - |
| `lastMs` | createGame | 3539 | 1 | 2 | - | - |
| `frame` | createGame | 3540-3847 | 308 | 1 | room, modal, frame | pk-115-clock.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `castGrapple` | createGame | 3849-3900 | 52 | 1 | room, modal | - |
| `castRiposte` | createGame | 3902-3938 | 37 | 1 | room, frame | - |
| `setPaused` | createGame | 3940-3945 | 6 | 12 | - | pk-wire.test.mjs |
| `cycleGrade` | createGame | 3947-3951 | 5 | 2 | - | - |
| `cycleQuality` | createGame | 3953-3956 | 4 | 2 | - | - |
| `setQuality` | createGame | 3958-3961 | 4 | 2 | - | - |
| `setGrade` | createGame | 3963-3968 | 6 | 1 | - | - |
| `setOath` | createGame | 3970-3974 | 5 | 2 | save | - |
| `toggleModifier` | createGame | 3976-3980 | 5 | 1 | save | - |
| `buySkill` | createGame | 3982-3997 | 16 | 1 | frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs |
| `respecSkills` | createGame | 3999-4011 | 13 | 2 | frame | pk-r3-wiring.test.mjs |
| `toggleOption` | createGame | 4013-4018 | 6 | 2 | save | - |
| `setDifficulty` | createGame | 4020-4024 | 5 | 0 | save | - |
| `setTextSpeed` | createGame | 4025-4030 | 6 | 0 | save | - |
| `setDeadzone` | createGame | 4032-4037 | 6 | 1 | save | - |
| `armRebind` | createGame | 4039-4047 | 9 | 1 | save | - |
| `resetBinds` | createGame | 4049-4054 | 6 | 1 | save | pk-settings.test.mjs |
| `closeMap` | createGame | 4056-4059 | 4 | 1 | - | - |
| `setVolume` | createGame | 4061-4066 | 6 | 2 | save | - |
| `setMusicVolume` | createGame | 4068-4073 | 6 | 2 | save | pk-wire.test.mjs |
| `setSfxVolume` | createGame | 4075-4080 | 6 | 2 | save | pk-wire.test.mjs |
| `abandon` | createGame | 4082-4101 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 4103-4143 | 41 | 1 | save, frame | - |
