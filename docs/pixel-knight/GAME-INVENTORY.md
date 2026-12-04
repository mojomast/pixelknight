# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 4546 |
| `createGame` span | 274-4546 |
| **Total rows** | **351** |
| Card's figure | 238 |
| Difference from card | +113 |
| Module-level rows | 21 |
| Inside `createGame` | 330 |
| Kind `const` | 233 |
| Kind `function` | 1 |
| Kind `let` | 113 |
| Kind `type` | 4 |
| Mutable `let` | 113 |
| `const` function expressions (approximate regex) | 113 |
| Nested (4+ space) `const`/`let` lines, excluded | 369 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 410 |

The total is **351, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 113. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (265 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 119 strong components exceeded 30 rows and were split: one of 232 rows (lowest line 190) split 48 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 17 non-loose clusters, largest 24 rows (cap 30, met), and 219 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (66 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 190 | 1 |
| `SETTINGS_KEY` | module | 196 | 1 |
| `Game` | module | 240-272 | 33 |
| `save` | createGame | 303 | 1 |
| `saveCodex` | createGame | 309-314 | 6 |
| `extra` | createGame | 315 | 1 |
| `saveExtra` | createGame | 321-326 | 6 |
| `saveSettings` | createGame | 340-346 | 7 |
| `dialogue` | createGame | 460-465 | 6 |
| `autoSave` | createGame | 565 | 1 |
| `saveIndicator` | createGame | 566 | 1 |
| `lastFogSave` | createGame | 593 | 1 |
| `saveFog` | createGame | 604-610 | 7 |
| `saveMarkers` | createGame | 611-619 | 9 |
| `settingsMenu` | createGame | 642-655 | 14 |
| `hallEntry` | createGame | 679-680 | 2 |
| `runMods` | createGame | 731 | 1 |
| `codexView` | createGame | 776 | 1 |
| `syncRunStats` | createGame | 778-785 | 8 |
| `checkAchievements` | createGame | 786-797 | 12 |
| `noteCoach` | createGame | 937-942 | 6 |
| `applyQuality` | createGame | 948-962 | 15 |
| `rebuildMarkers` | createGame | 1059-1093 | 35 |
| `toggleCustomMarker` | createGame | 1200-1226 | 27 |
| `questGlyphs` | createGame | 1276-1281 | 6 |
| `tickQuest` | createGame | 1282-1401 | 120 |
| `addStoryToRoom` | createGame | 1403-1466 | 64 |
| `grantWorldGear` | createGame | 1498-1518 | 21 |
| `grantRewardItem` | createGame | 1551-1567 | 17 |
| `grantSideReward` | createGame | 1569-1577 | 9 |
| `advanceSide` | createGame | 1579-1591 | 13 |
| `shopData` | createGame | 1628-1637 | 10 |
| `buyFromMerchant` | createGame | 1647-1683 | 37 |
| `collectLore` | createGame | 1685-1697 | 13 |
| `talkToNpc` | createGame | 1699-1750 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1752-1778 | 27 |
| `enterArea` | createGame | 1780-1924 | 145 |
| `openShrineModal` | createGame | 1968-1994 | 27 |
| `finishRun` | createGame | 2110-2167 | 58 |
| `beginRun` | createGame | 2181-2361 | 181 |
| `loadoutPanel` | createGame | 2367-2373 | 7 |
| `clearRun` | createGame | 2381-2384 | 4 |
| `snapshotRun` | createGame | 2386-2427 | 42 |
| `lastRunSave` | createGame | 2428 | 1 |
| `saveFailureShown` | createGame | 2429 | 1 |
| `writeRun` | createGame | 2430-2449 | 20 |
| `hasSavedRun` | createGame | 2451 | 1 |
| `continueRun` | createGame | 2453-2462 | 10 |
| `saveOnLeave` | createGame | 2466-2468 | 3 |
| `handleEnemyDeath` | createGame | 2644-2700 | 57 |
| `sim` | createGame | 2758-3348 | 591 |
| `sync` | createGame | 3395-3599 | 205 |
| `openAchievements` | createGame | 3607-3610 | 4 |
| `setOath` | createGame | 4066-4070 | 5 |
| `toggleModifier` | createGame | 4072-4076 | 5 |
| `toggleOption` | createGame | 4109-4114 | 6 |
| `setDifficulty` | createGame | 4116-4120 | 5 |
| `setTextSpeed` | createGame | 4121-4126 | 6 |
| `setDeadzone` | createGame | 4128-4133 | 6 |
| `armRebind` | createGame | 4135-4143 | 9 |
| `resetBinds` | createGame | 4145-4150 | 6 |
| `setVolume` | createGame | 4157-4162 | 6 |
| `setMusicVolume` | createGame | 4164-4169 | 6 |
| `setSfxVolume` | createGame | 4171-4176 | 6 |
| `abandon` | createGame | 4178-4197 | 20 |
| `presentEnding` | createGame | 4199-4239 | 41 |

### room (51 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 211-228 | 18 |
| `room` | createGame | 667 | 1 |
| `roomCleared` | createGame | 671 | 1 |
| `roomRewardClaimed` | createGame | 672 | 1 |
| `roomTookDamage` | createGame | 673 | 1 |
| `roomsClearedCount` | createGame | 674 | 1 |
| `hallEntry` | createGame | 679-680 | 2 |
| `noHitRooms` | createGame | 700 | 1 |
| `areaId` | createGame | 702 | 1 |
| `tickAudio` | createGame | 813-833 | 21 |
| `syncBuild` | createGame | 891-902 | 12 |
| `rulesFor` | createGame | 904-914 | 11 |
| `foeScale` | createGame | 916-917 | 2 |
| `buildTitleRoom` | createGame | 974-1015 | 42 |
| `sideQuestAtMarker` | createGame | 1021-1023 | 3 |
| `paintChart` | createGame | 1025-1040 | 16 |
| `currentTravelNode` | createGame | 1124-1126 | 3 |
| `renderTravelPanel` | createGame | 1140-1163 | 24 |
| `travelTo` | createGame | 1165-1198 | 34 |
| `toggleCustomMarker` | createGame | 1200-1226 | 27 |
| `revealFog` | createGame | 1245-1258 | 14 |
| `drawMinimap` | createGame | 1260-1274 | 15 |
| `tickQuest` | createGame | 1282-1401 | 120 |
| `addStoryToRoom` | createGame | 1403-1466 | 64 |
| `merchantHere` | createGame | 1468 | 1 |
| `merchantBark` | createGame | 1470-1485 | 16 |
| `grantWorldGear` | createGame | 1498-1518 | 21 |
| `placeRelicPickup` | createGame | 1520-1530 | 11 |
| `grantPlacedRelic` | createGame | 1532-1549 | 18 |
| `grantRewardItem` | createGame | 1551-1567 | 17 |
| `applyShopEffect` | createGame | 1593-1626 | 34 |
| `talkToNpc` | createGame | 1699-1750 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1752-1778 | 27 |
| `enterArea` | createGame | 1780-1924 | 145 |
| `tryRevive` | createGame | 1926-1942 | 17 |
| `pickModal` | createGame | 2021-2108 | 88 |
| `finishRun` | createGame | 2110-2167 | 58 |
| `beginRun` | createGame | 2181-2361 | 181 |
| `snapshotRun` | createGame | 2386-2427 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2475-2487 | 13 |
| `{onAddWave, isWarded, showWard}` | createGame | 2489-2491 | 3 |
| `damageEnemy` | createGame | 2492-2642 | 151 |
| `handleEnemyDeath` | createGame | 2644-2700 | 57 |
| `applyPlayerHurt` | createGame | 2702-2756 | 55 |
| `sim` | createGame | 2758-3348 | 591 |
| `aimPoint` | createGame | 3350-3380 | 31 |
| `sync` | createGame | 3395-3599 | 205 |
| `frame` | createGame | 3634-3941 | 308 |
| `castGrapple` | createGame | 3943-3994 | 52 |
| `castRiposte` | createGame | 3996-4034 | 39 |
| `abandon` | createGame | 4178-4197 | 20 |

### modal (25 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 199 | 1 |
| `Game` | module | 240-272 | 33 |
| `wellPact` | createGame | 691 | 1 |
| `shrineCd` | createGame | 715 | 1 |
| `modalMode` | createGame | 753 | 1 |
| `sanctuaryOptions` | createGame | 754 | 1 |
| `modalSelected` | createGame | 755 | 1 |
| `rebuildMarkers` | createGame | 1059-1093 | 35 |
| `renderTravelPanel` | createGame | 1140-1163 | 24 |
| `travelTo` | createGame | 1165-1198 | 34 |
| `tickQuest` | createGame | 1282-1401 | 120 |
| `openShop` | createGame | 1638-1646 | 9 |
| `talkToNpc` | createGame | 1699-1750 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1752-1778 | 27 |
| `enterArea` | createGame | 1780-1924 | 145 |
| `openSanctuaryModal` | createGame | 1944-1966 | 23 |
| `openShrineModal` | createGame | 1968-1994 | 27 |
| `openWellModal` | createGame | 1996-2019 | 24 |
| `pickModal` | createGame | 2021-2108 | 88 |
| `beginRun` | createGame | 2181-2361 | 181 |
| `sim` | createGame | 2758-3348 | 591 |
| `sync` | createGame | 3395-3599 | 205 |
| `frame` | createGame | 3634-3941 | 308 |
| `castGrapple` | createGame | 3943-3994 | 52 |
| `abandon` | createGame | 4178-4197 | 20 |

### frame (36 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 240-272 | 33 |
| `createGame` | module | 274-4546 | 4273 |
| `renderer` | createGame | 287 | 1 |
| `isWebGPU` | createGame | 297 | 1 |
| `particles` | createGame | 410 | 1 |
| `post` | createGame | 552 | 1 |
| `paused` | createGame | 693-694 | 2 |
| `syncRunStats` | createGame | 778-785 | 8 |
| `checkAchievements` | createGame | 786-797 | 12 |
| `journalData` | createGame | 798-811 | 14 |
| `tickAudio` | createGame | 813-833 | 21 |
| `syncBuild` | createGame | 891-902 | 12 |
| `applyQuality` | createGame | 948-962 | 15 |
| `renderTravelPanel` | createGame | 1140-1163 | 24 |
| `setMapOpen` | createGame | 1228-1243 | 16 |
| `questGlyphs` | createGame | 1276-1281 | 6 |
| `tickQuest` | createGame | 1282-1401 | 120 |
| `grantWorldGear` | createGame | 1498-1518 | 21 |
| `grantPlacedRelic` | createGame | 1532-1549 | 18 |
| `grantRewardItem` | createGame | 1551-1567 | 17 |
| `applyShopEffect` | createGame | 1593-1626 | 34 |
| `buyFromMerchant` | createGame | 1647-1683 | 37 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1752-1778 | 27 |
| `pickModal` | createGame | 2021-2108 | 88 |
| `finishRun` | createGame | 2110-2167 | 58 |
| `coachGlyphs` | createGame | 2169-2179 | 11 |
| `beginRun` | createGame | 2181-2361 | 181 |
| `applyPlayerHurt` | createGame | 2702-2756 | 55 |
| `sim` | createGame | 2758-3348 | 591 |
| `aimPoint` | createGame | 3350-3380 | 31 |
| `sync` | createGame | 3395-3599 | 205 |
| `frame` | createGame | 3634-3941 | 308 |
| `castRiposte` | createGame | 3996-4034 | 39 |
| `buySkill` | createGame | 4078-4093 | 16 |
| `respecSkills` | createGame | 4095-4107 | 13 |
| `presentEnding` | createGame | 4199-4239 | 41 |

## Clusters

22 clusters (17 non-loose, 5 loose); largest cluster 156 rows (largest non-loose 24); 351 of 351 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 13 | 190-4126 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `trackScreen`, `codexView`, `questGlyphs`, `grantSideReward`, `openJournal`, `openAchievements`, `setDifficulty`, `setTextSpeed` | `audio`, `journal`, `shop`, `meta`, `journalData`, `promptGlyph`, `gainShards`, `grantRewardItem`, `setPaused` |
| cluster-02 (settings-*) | 8 | 196-4150 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `applySettingsLive`, `promptGlyph`, `armRebind`, `resetBinds` | `input`, `opts`, `player`, `audio`, `damageNumbers`, `damagePalette`, `setVolume`, `setMusicVolume`, `setSfxVolume` |
| cluster-03 (fog-*) | 6 | 197-1113 | `FOG_KEY`, `fog`, `mapCellViews`, `minimapState`, `saveFog`, `refreshMinimapCells` | `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `player`, `visited`, `questTarget` |
| cluster-04 (save-*) | 15 | 198-1591 | `MARKER_KEY`, `extra`, `saveExtra`, `markers`, `saveMarkers`, `runShards`, `areaId`, `sideHudDirty`, `gainShards`, `sideQuestAtMarker`, `refreshMinimapMarkers`, `currentTravelNode`, `toggleCustomMarker`, `merchantHere`, `advanceSide` | `audio`, `ALL_AREA_IDS`, `input`, `minimap`, `showMapStatus` |
| cluster-05 (checkpoint-*) | 4 | 199-1942 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 24 | 211-4076 | `E2EState`, `oathId`, `modifiers`, `npcMarkers`, `room`, `roomCleared`, `roomRewardClaimed`, `entryDir`, `elapsed`, `runStats`, `arena`, `journalData`, `rulesFor`, `foeScale`, `healAmount`, `merchantBark`, `lastRunSave`, `saveFailureShown`, `writeRun`, `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` +4 more | `runMods`, `setup`, `player`, `input`, `audio`, `verbs`, `FAILED_TEXT`, `FOE_NAMES`, `meta`, `saveCodex`, `saveExtra`, `scene` +14 more |
| cluster-07 (set-*) | 23 | 286-4155 | `viewport`, `camera`, `ownedRelics`, `buildStats`, `player`, `gearMarkers`, `minimap`, `started`, `runOver`, `riposteGauge`, `paused`, `mapOpen`, `silenceT`, `projectToScreen`, `gainFocus`, `setMapOpen`, `grantWorldGear`, `continueRun`, `saveOnLeave`, `openMapFromPause` +3 more | `audio`, `meta`, `syncBuild`, `opts`, `particles`, `playerRig`, `projVec`, `FOCUS_MAX`, `floatAt`, `pushTags`, `mapTravelEl`, `rebuildMarkers` +6 more |
| cluster-08 (backend-*) | 2 | 297-298 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (dialogue-*) | 4 | 543-768 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-10 (cycle-*) | 7 | 553-4064 | `grade`, `quality`, `applyQuality`, `cycleGrade`, `cycleQuality`, `setQuality`, `setGrade` | `post`, `GRADES`, `QUALITIES`, `opts`, `renderer`, `sun`, `particles` |
| cluster-11 (paint-*) | 2 | 602-1138 | `travelSelected`, `paintTravelSelection` | `mapTravelList` |
| cluster-12 (current-*) | 2 | 665-666 | `currentSeed`, `rng` | - |
| cluster-13 (quest-*) | 2 | 670-1020 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-14 (combo-*) | 7 | 677-884 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-15 (curse-*) | 9 | 688-2019 | `curse`, `boonName`, `curseName`, `wellPact`, `modalMode`, `sanctuaryOptions`, `modalSelected`, `openShrineModal`, `openWellModal` | `meta` |
| cluster-16 (coach-*) | 2 | 696-942 | `coachStep`, `noteCoach` | - |
| cluster-17 (add-*) | 2 | 726-946 | `trauma`, `addShake` | - |
| cluster-18 (loose (save)) | 34 | 240-4239 | `Game`, `autoSave`, `saveIndicator`, `lastFogSave`, `settingsMenu`, `runMods`, `syncRunStats`, `checkAchievements`, `rebuildMarkers`, `tickQuest`, `addStoryToRoom`, `grantRewardItem`, `shopData`, `buyFromMerchant`, `collectLore`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun` +14 more | `audio`, `meta`, `save`, `player`, `extra`, `opts`, `room`, `runOver`, `saveCodex`, `runStats`, `saveExtra`, `started` +228 more |
| cluster-19 (loose (room)) | 20 | 673-4034 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `buildTitleRoom`, `paintChart`, `renderTravelPanel`, `travelTo`, `revealFog`, `drawMinimap`, `placeRelicPickup`, `grantPlacedRelic`, `applyShopEffect`, `pickModal`, `damageEnemy`, `applyPlayerHurt`, `frame`, `castGrapple`, `castRiposte` | `player`, `room`, `audio`, `floatAt`, `particles`, `buildStats`, `areaId`, `opts`, `extra`, `input`, `hitstop`, `meta` +134 more |
| cluster-20 (loose (modal)) | 3 | 715-1966 | `shrineCd`, `openShop`, `openSanctuaryModal` | `modalMode`, `extra`, `oathId`, `audio`, `shop`, `shopGreeting`, `started`, `runOver`, `runElapsed`, `sanctuaryOptions`, `modalSelected`, `runShardMult` +4 more |
| cluster-21 (loose (frame)) | 6 | 274-4546 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs`, `buySkill` | `scene`, `Game`, `forceGl`, `isWebGPU`, `meta`, `opts`, `oathId`, `camera`, `buildStats`, `player`, `input`, `audio` +3 more |
| cluster-22 (loose (none)) | 156 | 187-3633 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts` +136 more | `started`, `oathId`, `modifiers`, `player`, `paused`, `mapOpen`, `setPaused`, `particles`, `buildStats`, `dialogue`, `E2EState`, `settings` +11 more |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 187 | 1 | 2 | - | - |
| `QUALITIES` | module | 188 | 1 | 2 | - | - |
| `BLOCKED_TEXT` | module | 189 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 190 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 191 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 192-194 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 195 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 196 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 197 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 198 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 199 | 1 | 2 | modal | - |
| `MAP_MIN_X` | module | 200 | 1 | 1 | - | - |
| `MAP_MAX_X` | module | 201 | 1 | 1 | - | - |
| `MAP_MIN_Z` | module | 202 | 1 | 1 | - | - |
| `MAP_MAX_Z` | module | 203 | 1 | 1 | - | - |
| `NO_DAMAGE` | module | 204 | 1 | 1 | - | - |
| `GameOpts` | module | 206-209 | 4 | 1 | - | - |
| `E2EState` | module | 211-228 | 18 | 1 | room | - |
| `E2EHook` | module | 230-238 | 9 | 0 | - | - |
| `Game` | module | 240-272 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 274-4546 | 4273 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 275 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 276 | 1 | 0 | - | - |
| `weight` | createGame | 284 | 1 | 1 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 285 | 1 | 1 | - | - |
| `viewport` | createGame | 286 | 1 | 6 | - | pk-115-clock.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs |
| `renderer` | createGame | 287 | 1 | 4 | frame | pk-120-machine-class.test.mjs, pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 297 | 1 | 2 | frame | - |
| `backend` | createGame | 298 | 1 | 2 | - | pk-120-machine-class.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 301 | 1 | 25 | - | pk-127-sanctum-adds.test.mjs, pk-128-store-versions.test.mjs, pk-129-readback.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 303 | 1 | 22 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 309-314 | 6 | 12 | save | - |
| `extra` | createGame | 315 | 1 | 19 | save | pk-128-store-versions.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 321-326 | 6 | 9 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 327 | 1 | 1 | - | - |
| `opts` | createGame | 328-332 | 5 | 21 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 333 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 340-346 | 7 | 1 | save | - |
| `setup` | createGame | 347 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 348 | 1 | 14 | - | - |
| `modifiers` | createGame | 349 | 1 | 12 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 351 | 1 | 10 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 355 | 1 | 5 | - | pk-133-exit-indicator.test.mjs, pk-dress.test.mjs |
| `hemi` | createGame | 358 | 1 | 2 | - | - |
| `sun` | createGame | 361 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 372 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 376-382 | 7 | 2 | - | - |
| `ridge` | createGame | 383 | 1 | 1 | - | - |
| `moonMat` | createGame | 386-391 | 6 | 1 | - | - |
| `moon` | createGame | 392 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 395-402 | 8 | 2 | - | - |
| `mist` | createGame | 403 | 1 | 1 | - | - |
| `bank` | createGame | 408 | 1 | 16 | - | pk-d86-persistent-gear.test.mjs, pk-t111-systems.test.mjs |
| `particles` | createGame | 410 | 1 | 17 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 414 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 417 | 1 | 3 | - | - |
| `dusts` | createGame | 418 | 1 | 3 | - | - |
| `impacts` | createGame | 419 | 1 | 3 | - | - |
| `sparks` | createGame | 420 | 1 | 2 | - | - |
| `smokes` | createGame | 421 | 1 | 3 | - | - |
| `bolts` | createGame | 422 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 423 | 1 | 3 | - | - |
| `heals` | createGame | 424 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 425 | 1 | 2 | - | - |
| `bossRing` | createGame | 428 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 431 | 1 | 10 | - | pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs |
| `buildStats` | createGame | 432 | 1 | 20 | - | - |
| `playerRig` | createGame | 434-437 | 4 | 1 | - | - |
| `player` | createGame | 439 | 1 | 36 | - | pk-131-sanctum-len.test.mjs, pk-140-sanctum-phases.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 442 | 1 | 16 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 445 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 449 | 1 | 42 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 454-459 | 6 | 1 | - | - |
| `dialogue` | createGame | 460-465 | 6 | 10 | save | pk-135-hud-caps.test.mjs, pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 466 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 467-469 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 470 | 1 | 2 | - | - |
| `shop` | createGame | 471-477 | 7 | 10 | - | pk-135-hud-caps.test.mjs, pk-143-hud-overlap.test.mjs, pk-c81-first-chapter.test.mjs, pk-d86-persistent-gear.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 478 | 1 | 3 | - | - |
| `lastShopBuyAt` | createGame | 479 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 480 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 481 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 482-488 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 489-495 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 496-501 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 502 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 503 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 504 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 505 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 506 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 507-512 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 513 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 514-519 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 522 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 523 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 524 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 525-532 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 540 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 541 | 1 | 4 | - | - |
| `dialogueJobs` | createGame | 542 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 543 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 544 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 545 | 1 | 1 | - | - |
| `activeScreen` | createGame | 546 | 1 | 6 | - | - |
| `raycaster` | createGame | 548 | 1 | 1 | - | - |
| `ndc` | createGame | 549 | 1 | 1 | - | - |
| `projVec` | createGame | 550 | 1 | 1 | - | - |
| `post` | createGame | 552 | 1 | 5 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 553 | 1 | 5 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 554 | 1 | 7 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 557 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 558 | 1 | 1 | - | - |
| `damagePalette` | createGame | 559-564 | 6 | 2 | - | - |
| `autoSave` | createGame | 565 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 566 | 1 | 1 | save | - |
| `minimap` | createGame | 567 | 1 | 4 | - | pk-143-hud-overlap.test.mjs, pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 568 | 1 | 6 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 577 | 1 | 5 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `mapCellViews` | createGame | 583 | 1 | 2 | - | - |
| `minimapState` | createGame | 584-589 | 6 | 2 | - | - |
| `lastFogArea` | createGame | 590 | 1 | 2 | - | - |
| `lastFogCX` | createGame | 591 | 1 | 1 | - | - |
| `lastFogCZ` | createGame | 592 | 1 | 1 | - | - |
| `lastFogSave` | createGame | 593 | 1 | 1 | save | - |
| `fogDirty` | createGame | 594 | 1 | 3 | - | - |
| `lastMapDraw` | createGame | 595 | 1 | 1 | - | - |
| `chartDirty` | createGame | 596 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 597 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 598 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 599 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 600 | 1 | 1 | - | - |
| `travelOptions` | createGame | 601 | 1 | 2 | - | - |
| `travelSelected` | createGame | 602 | 1 | 3 | - | - |
| `saveFog` | createGame | 604-610 | 7 | 1 | save | - |
| `saveMarkers` | createGame | 611-619 | 9 | 2 | save | - |
| `applySettingsLive` | createGame | 620-640 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 642-655 | 14 | 3 | save | - |
| `currentSeed` | createGame | 665 | 1 | 4 | - | - |
| `rng` | createGame | 666 | 1 | 4 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `room` | createGame | 667 | 1 | 26 | room | pk-131-sanctum-len.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 668 | 1 | 19 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 669 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 670 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 671 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs |
| `roomRewardClaimed` | createGame | 672 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 673 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 674 | 1 | 5 | room | - |
| `killsCount` | createGame | 675 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 676 | 1 | 2 | - | - |
| `score` | createGame | 677 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 678 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 679-680 | 2 | 2 | save, room | - |
| `hallRng` | createGame | 681 | 1 | 2 | - | - |
| `combo` | createGame | 682 | 1 | 6 | - | - |
| `maxCombo` | createGame | 683 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 684 | 1 | 5 | - | - |
| `runElapsed` | createGame | 685 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 686 | 1 | 3 | - | - |
| `boon` | createGame | 687 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 688 | 1 | 5 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 689 | 1 | 5 | - | - |
| `curseName` | createGame | 690 | 1 | 5 | - | - |
| `wellPact` | createGame | 691 | 1 | 4 | modal | - |
| `riposteGauge` | createGame | 692 | 1 | 6 | - | - |
| `paused` | createGame | 693-694 | 2 | 14 | frame | - |
| `travelFade` | createGame | 695 | 1 | 2 | - | - |
| `coachStep` | createGame | 696 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 697 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 698 | 1 | 4 | - | - |
| `damageTaken` | createGame | 699 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 700 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 701 | 1 | 3 | - | - |
| `areaId` | createGame | 702 | 1 | 18 | room | pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 703 | 1 | 7 | - | - |
| `visited` | createGame | 704 | 1 | 11 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 705 | 1 | 9 | - | pk-131-sanctum-len.test.mjs, pk-140-sanctum-phases.test.mjs, pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 706 | 1 | 13 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 707 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 708 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 709 | 1 | 3 | - | - |
| `linkOpen` | createGame | 710 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 711 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 712 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 713 | 1 | 12 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 714 | 1 | 3 | - | - |
| `shrineCd` | createGame | 715 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 716 | 1 | 2 | - | - |
| `seenFoes` | createGame | 717 | 1 | 2 | - | - |
| `pendingTips` | createGame | 718 | 1 | 2 | - | - |
| `tipDelay` | createGame | 719 | 1 | 2 | - | - |
| `reachProblems` | createGame | 720 | 1 | 0 | - | - |
| `questShown` | createGame | 721 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 722 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 723 | 1 | 4 | - | - |
| `hitstop` | createGame | 724 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 725 | 1 | 5 | - | - |
| `trauma` | createGame | 726 | 1 | 3 | - | - |
| `acc` | createGame | 727 | 1 | 1 | - | - |
| `elapsed` | createGame | 728 | 1 | 10 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 729 | 1 | 1 | - | - |
| `runStats` | createGame | 730 | 1 | 11 | - | - |
| `runMods` | createGame | 731 | 1 | 6 | save | - |
| `damageFraction` | createGame | 732 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 733 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 734 | 1 | 3 | - | - |
| `endingRequested` | createGame | 735 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 736 | 1 | 3 | - | - |
| `endingReached` | createGame | 737 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 738 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 739 | 1 | 3 | - | - |
| `newAchievements` | createGame | 740 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 741 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 742 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 743 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 744 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 745 | 1 | 4 | - | - |
| `arena` | createGame | 746 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 747 | 1 | 2 | - | - |
| `arenaPending` | createGame | 748 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 749 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 750 | 1 | 2 | - | - |
| `modalMode` | createGame | 753 | 1 | 14 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 754 | 1 | 4 | modal | - |
| `modalSelected` | createGame | 755 | 1 | 4 | modal | - |
| `focus` | createGame | 757 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 758 | 1 | 3 | - | pk-129-readback.test.mjs, pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 760-768 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 769-775 | 7 | 3 | - | - |
| `codexView` | createGame | 776 | 1 | 2 | save | - |
| `codexTotals` | createGame | 777 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 778-785 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 786-797 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 798-811 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 813-833 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 835-843 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 845-850 | 6 | 3 | - | - |
| `floatAt` | createGame | 852-868 | 17 | 15 | - | - |
| `comboMult` | createGame | 870 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 872 | 1 | 5 | - | - |
| `runShardMult` | createGame | 873 | 1 | 5 | - | - |
| `gainShards` | createGame | 874-877 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 879-884 | 6 | 3 | - | - |
| `gainFocus` | createGame | 886-889 | 4 | 4 | - | - |
| `syncBuild` | createGame | 891-902 | 12 | 8 | room, frame | - |
| `rulesFor` | createGame | 904-914 | 11 | 1 | room | - |
| `foeScale` | createGame | 916-917 | 2 | 5 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 918 | 1 | 4 | - | - |
| `pushTags` | createGame | 920-935 | 16 | 8 | - | - |
| `noteCoach` | createGame | 937-942 | 6 | 4 | save | - |
| `addShake` | createGame | 944-946 | 3 | 5 | - | - |
| `applyQuality` | createGame | 948-962 | 15 | 2 | save, frame | - |
| `resetBursts` | createGame | 964-972 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 974-1015 | 42 | 1 | room | - |
| `questTarget` | createGame | 1017-1020 | 4 | 3 | - | - |
| `sideQuestAtMarker` | createGame | 1021-1023 | 3 | 1 | room | - |
| `paintChart` | createGame | 1025-1040 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1042 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1044 | 1 | 4 | - | - |
| `mapTravelList` | createGame | 1045 | 1 | 2 | - | - |
| `mapStatusEl` | createGame | 1046 | 1 | 1 | - | - |
| `refreshMinimapMarkers` | createGame | 1048-1057 | 10 | 2 | - | - |
| `rebuildMarkers` | createGame | 1059-1093 | 35 | 2 | save, modal | - |
| `refreshMinimapCells` | createGame | 1095-1113 | 19 | 1 | - | - |
| `placeMapTravel` | createGame | 1115-1122 | 8 | 1 | - | - |
| `currentTravelNode` | createGame | 1124-1126 | 3 | 2 | room | - |
| `showMapStatus` | createGame | 1128-1130 | 3 | 4 | - | - |
| `paintTravelSelection` | createGame | 1132-1138 | 7 | 1 | - | - |
| `renderTravelPanel` | createGame | 1140-1163 | 24 | 1 | room, modal, frame | - |
| `travelTo` | createGame | 1165-1198 | 34 | 2 | room, modal | - |
| `toggleCustomMarker` | createGame | 1200-1226 | 27 | 1 | save, room | - |
| `setMapOpen` | createGame | 1228-1243 | 16 | 6 | frame | - |
| `revealFog` | createGame | 1245-1258 | 14 | 1 | room | - |
| `drawMinimap` | createGame | 1260-1274 | 15 | 1 | room | - |
| `questGlyphs` | createGame | 1276-1281 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1282-1401 | 120 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1403-1466 | 64 | 1 | save, room | - |
| `merchantHere` | createGame | 1468 | 1 | 4 | room | - |
| `merchantBark` | createGame | 1470-1485 | 16 | 1 | room | - |
| `grantVerb` | createGame | 1487-1496 | 10 | 1 | - | - |
| `grantWorldGear` | createGame | 1498-1518 | 21 | 1 | save, room, frame | - |
| `placeRelicPickup` | createGame | 1520-1530 | 11 | 2 | room | - |
| `grantPlacedRelic` | createGame | 1532-1549 | 18 | 2 | room, frame | - |
| `grantRewardItem` | createGame | 1551-1567 | 17 | 2 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `grantSideReward` | createGame | 1569-1577 | 9 | 1 | save | - |
| `advanceSide` | createGame | 1579-1591 | 13 | 5 | save | pk-t111-systems.test.mjs |
| `applyShopEffect` | createGame | 1593-1626 | 34 | 1 | room, frame | - |
| `shopData` | createGame | 1628-1637 | 10 | 2 | save | - |
| `openShop` | createGame | 1638-1646 | 9 | 1 | modal | - |
| `buyFromMerchant` | createGame | 1647-1683 | 37 | 1 | save, frame | - |
| `collectLore` | createGame | 1685-1697 | 13 | 1 | save | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1699-1750 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1752-1778 | 27 | 4 | save, room, modal, frame | pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1780-1924 | 145 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1926-1942 | 17 | 1 | room | - |
| `openSanctuaryModal` | createGame | 1944-1966 | 23 | 1 | modal | - |
| `openShrineModal` | createGame | 1968-1994 | 27 | 1 | save, modal | - |
| `openWellModal` | createGame | 1996-2019 | 24 | 1 | modal | - |
| `pickModal` | createGame | 2021-2108 | 88 | 2 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `finishRun` | createGame | 2110-2167 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 2169-2179 | 11 | 2 | frame | - |
| `beginRun` | createGame | 2181-2361 | 181 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 2363 | 1 | 4 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 2367-2373 | 7 | 2 | save | - |
| `requestStart` | createGame | 2374-2378 | 5 | 2 | - | - |
| `clearRun` | createGame | 2381-2384 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 2386-2427 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 2428 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 2429 | 1 | 1 | save | - |
| `writeRun` | createGame | 2430-2449 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 2451 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 2453-2462 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 2464 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 2466-2468 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2475-2487 | 13 | 2 | room | pk-t111-systems.test.mjs |
| `{onAddWave, isWarded, showWard}` | createGame | 2489-2491 | 3 | 3 | room | - |
| `damageEnemy` | createGame | 2492-2642 | 151 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2644-2700 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2702-2756 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2758-3348 | 591 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 3350-3380 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 3382-3393 | 12 | 1 | - | - |
| `sync` | createGame | 3395-3599 | 205 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3601-3606 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3607-3610 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3611-3621 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3622-3631 | 10 | 0 | - | - |
| `lastMs` | createGame | 3633 | 1 | 2 | - | - |
| `frame` | createGame | 3634-3941 | 308 | 1 | room, modal, frame | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-127-sanctum-adds.test.mjs, pk-129-readback.test.mjs, pk-140-sanctum-phases.test.mjs, pk-145-harness-clock.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `castGrapple` | createGame | 3943-3994 | 52 | 1 | room, modal | - |
| `castRiposte` | createGame | 3996-4034 | 39 | 1 | room, frame | - |
| `setPaused` | createGame | 4036-4041 | 6 | 12 | - | pk-wire.test.mjs |
| `cycleGrade` | createGame | 4043-4047 | 5 | 2 | - | - |
| `cycleQuality` | createGame | 4049-4052 | 4 | 2 | - | - |
| `setQuality` | createGame | 4054-4057 | 4 | 2 | - | - |
| `setGrade` | createGame | 4059-4064 | 6 | 1 | - | - |
| `setOath` | createGame | 4066-4070 | 5 | 2 | save | - |
| `toggleModifier` | createGame | 4072-4076 | 5 | 1 | save | - |
| `buySkill` | createGame | 4078-4093 | 16 | 1 | frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs |
| `respecSkills` | createGame | 4095-4107 | 13 | 2 | frame | pk-r3-wiring.test.mjs |
| `toggleOption` | createGame | 4109-4114 | 6 | 2 | save | - |
| `setDifficulty` | createGame | 4116-4120 | 5 | 0 | save | - |
| `setTextSpeed` | createGame | 4121-4126 | 6 | 0 | save | - |
| `setDeadzone` | createGame | 4128-4133 | 6 | 1 | save | - |
| `armRebind` | createGame | 4135-4143 | 9 | 1 | save | - |
| `resetBinds` | createGame | 4145-4150 | 6 | 1 | save | pk-settings.test.mjs |
| `closeMap` | createGame | 4152-4155 | 4 | 1 | - | - |
| `setVolume` | createGame | 4157-4162 | 6 | 2 | save | - |
| `setMusicVolume` | createGame | 4164-4169 | 6 | 2 | save | pk-wire.test.mjs |
| `setSfxVolume` | createGame | 4171-4176 | 6 | 2 | save | pk-wire.test.mjs |
| `abandon` | createGame | 4178-4197 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 4199-4239 | 41 | 1 | save, frame | - |
