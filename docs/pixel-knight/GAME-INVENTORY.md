# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 4537 |
| `createGame` span | 266-4537 |
| **Total rows** | **349** |
| Card's figure | 238 |
| Difference from card | +111 |
| Module-level rows | 21 |
| Inside `createGame` | 328 |
| Kind `const` | 232 |
| Kind `function` | 1 |
| Kind `let` | 112 |
| Kind `type` | 4 |
| Mutable `let` | 112 |
| `const` function expressions (approximate regex) | 113 |
| Nested (4+ space) `const`/`let` lines, excluded | 366 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 404 |

The total is **349, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 112. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (255 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 119 strong components exceeded 30 rows and were split: one of 230 rows (lowest line 183) split 47 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 17 non-loose clusters, largest 23 rows (cap 30, met), and 216 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (65 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 183 | 1 |
| `SETTINGS_KEY` | module | 189 | 1 |
| `Game` | module | 232-264 | 33 |
| `save` | createGame | 290 | 1 |
| `saveCodex` | createGame | 296-301 | 6 |
| `extra` | createGame | 302 | 1 |
| `saveExtra` | createGame | 308-313 | 6 |
| `saveSettings` | createGame | 327-333 | 7 |
| `dialogue` | createGame | 447-452 | 6 |
| `autoSave` | createGame | 552 | 1 |
| `saveIndicator` | createGame | 553 | 1 |
| `lastFogSave` | createGame | 580 | 1 |
| `saveFog` | createGame | 591-597 | 7 |
| `saveMarkers` | createGame | 598-606 | 9 |
| `settingsMenu` | createGame | 629-642 | 14 |
| `runMods` | createGame | 716 | 1 |
| `codexView` | createGame | 761-771 | 11 |
| `syncRunStats` | createGame | 777-784 | 8 |
| `checkAchievements` | createGame | 785-796 | 12 |
| `noteCoach` | createGame | 936-941 | 6 |
| `applyQuality` | createGame | 947-961 | 15 |
| `rebuildMarkers` | createGame | 1058-1092 | 35 |
| `toggleCustomMarker` | createGame | 1199-1225 | 27 |
| `questGlyphs` | createGame | 1275-1280 | 6 |
| `tickQuest` | createGame | 1281-1400 | 120 |
| `addStoryToRoom` | createGame | 1402-1465 | 64 |
| `grantWorldGear` | createGame | 1497-1517 | 21 |
| `grantRewardItem` | createGame | 1550-1566 | 17 |
| `grantSideReward` | createGame | 1568-1576 | 9 |
| `advanceSide` | createGame | 1578-1590 | 13 |
| `shopData` | createGame | 1627-1636 | 10 |
| `buyFromMerchant` | createGame | 1646-1682 | 37 |
| `collectLore` | createGame | 1684-1696 | 13 |
| `talkToNpc` | createGame | 1698-1749 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1751-1777 | 27 |
| `enterArea` | createGame | 1779-1922 | 144 |
| `openShrineModal` | createGame | 1966-1992 | 27 |
| `finishRun` | createGame | 2108-2165 | 58 |
| `beginRun` | createGame | 2179-2358 | 180 |
| `loadoutPanel` | createGame | 2364-2370 | 7 |
| `clearRun` | createGame | 2378-2381 | 4 |
| `snapshotRun` | createGame | 2383-2423 | 41 |
| `lastRunSave` | createGame | 2424 | 1 |
| `saveFailureShown` | createGame | 2425 | 1 |
| `writeRun` | createGame | 2426-2445 | 20 |
| `hasSavedRun` | createGame | 2447 | 1 |
| `continueRun` | createGame | 2449-2458 | 10 |
| `saveOnLeave` | createGame | 2462-2464 | 3 |
| `handleEnemyDeath` | createGame | 2640-2696 | 57 |
| `sim` | createGame | 2754-3343 | 590 |
| `sync` | createGame | 3390-3593 | 204 |
| `openAchievements` | createGame | 3601-3604 | 4 |
| `setOath` | createGame | 4058-4062 | 5 |
| `toggleModifier` | createGame | 4064-4068 | 5 |
| `toggleOption` | createGame | 4101-4106 | 6 |
| `setDifficulty` | createGame | 4108-4112 | 5 |
| `setTextSpeed` | createGame | 4113-4118 | 6 |
| `setDeadzone` | createGame | 4120-4125 | 6 |
| `armRebind` | createGame | 4127-4135 | 9 |
| `resetBinds` | createGame | 4137-4142 | 6 |
| `setVolume` | createGame | 4149-4154 | 6 |
| `setMusicVolume` | createGame | 4156-4161 | 6 |
| `setSfxVolume` | createGame | 4163-4168 | 6 |
| `abandon` | createGame | 4170-4189 | 20 |
| `presentEnding` | createGame | 4191-4231 | 41 |

### room (49 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 204-221 | 18 |
| `room` | createGame | 654 | 1 |
| `roomCleared` | createGame | 658 | 1 |
| `roomRewardClaimed` | createGame | 659 | 1 |
| `roomTookDamage` | createGame | 660 | 1 |
| `roomsClearedCount` | createGame | 661 | 1 |
| `noHitRooms` | createGame | 685 | 1 |
| `areaId` | createGame | 687 | 1 |
| `tickAudio` | createGame | 812-832 | 21 |
| `syncBuild` | createGame | 890-901 | 12 |
| `rulesFor` | createGame | 903-913 | 11 |
| `foeScale` | createGame | 915-916 | 2 |
| `buildTitleRoom` | createGame | 973-1014 | 42 |
| `sideQuestAtMarker` | createGame | 1020-1022 | 3 |
| `paintChart` | createGame | 1024-1039 | 16 |
| `currentTravelNode` | createGame | 1123-1125 | 3 |
| `renderTravelPanel` | createGame | 1139-1162 | 24 |
| `travelTo` | createGame | 1164-1197 | 34 |
| `toggleCustomMarker` | createGame | 1199-1225 | 27 |
| `revealFog` | createGame | 1244-1257 | 14 |
| `drawMinimap` | createGame | 1259-1273 | 15 |
| `tickQuest` | createGame | 1281-1400 | 120 |
| `addStoryToRoom` | createGame | 1402-1465 | 64 |
| `merchantHere` | createGame | 1467 | 1 |
| `merchantBark` | createGame | 1469-1484 | 16 |
| `grantWorldGear` | createGame | 1497-1517 | 21 |
| `placeRelicPickup` | createGame | 1519-1529 | 11 |
| `grantPlacedRelic` | createGame | 1531-1548 | 18 |
| `grantRewardItem` | createGame | 1550-1566 | 17 |
| `applyShopEffect` | createGame | 1592-1625 | 34 |
| `talkToNpc` | createGame | 1698-1749 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1751-1777 | 27 |
| `enterArea` | createGame | 1779-1922 | 144 |
| `tryRevive` | createGame | 1924-1940 | 17 |
| `pickModal` | createGame | 2019-2106 | 88 |
| `finishRun` | createGame | 2108-2165 | 58 |
| `beginRun` | createGame | 2179-2358 | 180 |
| `snapshotRun` | createGame | 2383-2423 | 41 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2471-2485 | 15 |
| `damageEnemy` | createGame | 2486-2638 | 153 |
| `handleEnemyDeath` | createGame | 2640-2696 | 57 |
| `applyPlayerHurt` | createGame | 2698-2752 | 55 |
| `sim` | createGame | 2754-3343 | 590 |
| `aimPoint` | createGame | 3345-3375 | 31 |
| `sync` | createGame | 3390-3593 | 204 |
| `frame` | createGame | 3628-3935 | 308 |
| `castGrapple` | createGame | 3937-3988 | 52 |
| `castRiposte` | createGame | 3990-4026 | 37 |
| `abandon` | createGame | 4170-4189 | 20 |

### modal (25 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 192 | 1 |
| `Game` | module | 232-264 | 33 |
| `wellPact` | createGame | 676 | 1 |
| `shrineCd` | createGame | 700 | 1 |
| `modalMode` | createGame | 738 | 1 |
| `sanctuaryOptions` | createGame | 739 | 1 |
| `modalSelected` | createGame | 740 | 1 |
| `rebuildMarkers` | createGame | 1058-1092 | 35 |
| `renderTravelPanel` | createGame | 1139-1162 | 24 |
| `travelTo` | createGame | 1164-1197 | 34 |
| `tickQuest` | createGame | 1281-1400 | 120 |
| `openShop` | createGame | 1637-1645 | 9 |
| `talkToNpc` | createGame | 1698-1749 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1751-1777 | 27 |
| `enterArea` | createGame | 1779-1922 | 144 |
| `openSanctuaryModal` | createGame | 1942-1964 | 23 |
| `openShrineModal` | createGame | 1966-1992 | 27 |
| `openWellModal` | createGame | 1994-2017 | 24 |
| `pickModal` | createGame | 2019-2106 | 88 |
| `beginRun` | createGame | 2179-2358 | 180 |
| `sim` | createGame | 2754-3343 | 590 |
| `sync` | createGame | 3390-3593 | 204 |
| `frame` | createGame | 3628-3935 | 308 |
| `castGrapple` | createGame | 3937-3988 | 52 |
| `abandon` | createGame | 4170-4189 | 20 |

### frame (36 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 232-264 | 33 |
| `createGame` | module | 266-4537 | 4272 |
| `renderer` | createGame | 274 | 1 |
| `isWebGPU` | createGame | 284 | 1 |
| `particles` | createGame | 397 | 1 |
| `post` | createGame | 539 | 1 |
| `paused` | createGame | 678-679 | 2 |
| `syncRunStats` | createGame | 777-784 | 8 |
| `checkAchievements` | createGame | 785-796 | 12 |
| `journalData` | createGame | 797-810 | 14 |
| `tickAudio` | createGame | 812-832 | 21 |
| `syncBuild` | createGame | 890-901 | 12 |
| `applyQuality` | createGame | 947-961 | 15 |
| `renderTravelPanel` | createGame | 1139-1162 | 24 |
| `setMapOpen` | createGame | 1227-1242 | 16 |
| `questGlyphs` | createGame | 1275-1280 | 6 |
| `tickQuest` | createGame | 1281-1400 | 120 |
| `grantWorldGear` | createGame | 1497-1517 | 21 |
| `grantPlacedRelic` | createGame | 1531-1548 | 18 |
| `grantRewardItem` | createGame | 1550-1566 | 17 |
| `applyShopEffect` | createGame | 1592-1625 | 34 |
| `buyFromMerchant` | createGame | 1646-1682 | 37 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1751-1777 | 27 |
| `pickModal` | createGame | 2019-2106 | 88 |
| `finishRun` | createGame | 2108-2165 | 58 |
| `coachGlyphs` | createGame | 2167-2177 | 11 |
| `beginRun` | createGame | 2179-2358 | 180 |
| `applyPlayerHurt` | createGame | 2698-2752 | 55 |
| `sim` | createGame | 2754-3343 | 590 |
| `aimPoint` | createGame | 3345-3375 | 31 |
| `sync` | createGame | 3390-3593 | 204 |
| `frame` | createGame | 3628-3935 | 308 |
| `castRiposte` | createGame | 3990-4026 | 37 |
| `buySkill` | createGame | 4070-4085 | 16 |
| `respecSkills` | createGame | 4087-4099 | 13 |
| `presentEnding` | createGame | 4191-4231 | 41 |

## Clusters

22 clusters (17 non-loose, 5 loose); largest cluster 154 rows (largest non-loose 23); 349 of 349 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 13 | 183-4118 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `trackScreen`, `codexView`, `questGlyphs`, `grantSideReward`, `openJournal`, `openAchievements`, `setDifficulty`, `setTextSpeed` | `audio`, `journal`, `shop`, `meta`, `journalData`, `promptGlyph`, `gainShards`, `grantRewardItem`, `setPaused` |
| cluster-02 (settings-*) | 8 | 189-4142 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `applySettingsLive`, `promptGlyph`, `armRebind`, `resetBinds` | `input`, `opts`, `player`, `audio`, `damageNumbers`, `damagePalette`, `setVolume`, `setMusicVolume`, `setSfxVolume` |
| cluster-03 (fog-*) | 6 | 190-1112 | `FOG_KEY`, `fog`, `mapCellViews`, `minimapState`, `saveFog`, `refreshMinimapCells` | `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `player`, `visited`, `questTarget` |
| cluster-04 (save-*) | 23 | 191-2445 | `MARKER_KEY`, `extra`, `saveExtra`, `npcMarkers`, `markers`, `lastMapDraw`, `saveMarkers`, `runShards`, `areaId`, `elapsed`, `sideHudDirty`, `gainShards`, `sideQuestAtMarker`, `refreshMinimapMarkers`, `currentTravelNode`, `toggleCustomMarker`, `drawMinimap`, `merchantHere`, `merchantBark`, `advanceSide` +3 more | `audio`, `minimap`, `FAILED_TEXT`, `ALL_AREA_IDS`, `meta`, `saveCodex`, `player`, `input`, `dialogue`, `minimapState`, `projectToScreen`, `showMapStatus` +1 more |
| cluster-05 (checkpoint-*) | 4 | 192-1940 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 17 | 204-4068 | `E2EState`, `oathId`, `modifiers`, `room`, `roomCleared`, `roomRewardClaimed`, `entryDir`, `runStats`, `arena`, `journalData`, `rulesFor`, `foeScale`, `healAmount`, `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}`, `aimPoint`, `setOath`, `toggleModifier` | `runMods`, `setup`, `player`, `input`, `verbs`, `FOE_NAMES`, `camera`, `dusts`, `audio`, `raycaster`, `ndc`, `linkOpen` +3 more |
| cluster-07 (set-*) | 23 | 273-4147 | `viewport`, `camera`, `ownedRelics`, `buildStats`, `player`, `gearMarkers`, `minimap`, `started`, `runOver`, `riposteGauge`, `paused`, `mapOpen`, `silenceT`, `projectToScreen`, `gainFocus`, `setMapOpen`, `grantWorldGear`, `continueRun`, `saveOnLeave`, `openMapFromPause` +3 more | `audio`, `meta`, `syncBuild`, `opts`, `particles`, `playerRig`, `projVec`, `FOCUS_MAX`, `floatAt`, `pushTags`, `mapTravelEl`, `rebuildMarkers` +6 more |
| cluster-08 (backend-*) | 2 | 284-285 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (dialogue-*) | 4 | 530-753 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-10 (cycle-*) | 7 | 540-4056 | `grade`, `quality`, `applyQuality`, `cycleGrade`, `cycleQuality`, `setQuality`, `setGrade` | `post`, `GRADES`, `QUALITIES`, `opts`, `renderer`, `sun`, `particles` |
| cluster-11 (paint-*) | 2 | 589-1137 | `travelSelected`, `paintTravelSelection` | `mapTravelList` |
| cluster-12 (current-*) | 2 | 652-653 | `currentSeed`, `rng` | - |
| cluster-13 (quest-*) | 2 | 657-1019 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-14 (combo-*) | 7 | 664-883 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-15 (curse-*) | 9 | 673-2017 | `curse`, `boonName`, `curseName`, `wellPact`, `modalMode`, `sanctuaryOptions`, `modalSelected`, `openShrineModal`, `openWellModal` | `meta` |
| cluster-16 (coach-*) | 2 | 681-941 | `coachStep`, `noteCoach` | - |
| cluster-17 (add-*) | 2 | 711-945 | `trauma`, `addShake` | - |
| cluster-18 (loose (save)) | 34 | 232-4231 | `Game`, `autoSave`, `saveIndicator`, `lastFogSave`, `settingsMenu`, `runMods`, `syncRunStats`, `checkAchievements`, `rebuildMarkers`, `tickQuest`, `addStoryToRoom`, `grantRewardItem`, `shopData`, `buyFromMerchant`, `collectLore`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun` +14 more | `audio`, `meta`, `save`, `player`, `extra`, `opts`, `room`, `runOver`, `saveCodex`, `runStats`, `saveExtra`, `started` +226 more |
| cluster-19 (loose (room)) | 19 | 660-4026 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `buildTitleRoom`, `paintChart`, `renderTravelPanel`, `travelTo`, `revealFog`, `placeRelicPickup`, `grantPlacedRelic`, `applyShopEffect`, `pickModal`, `damageEnemy`, `applyPlayerHurt`, `frame`, `castGrapple`, `castRiposte` | `player`, `room`, `audio`, `floatAt`, `particles`, `buildStats`, `opts`, `areaId`, `extra`, `input`, `hitstop`, `meta` +130 more |
| cluster-20 (loose (modal)) | 3 | 700-1964 | `shrineCd`, `openShop`, `openSanctuaryModal` | `modalMode`, `extra`, `oathId`, `audio`, `shop`, `shopGreeting`, `started`, `runOver`, `runElapsed`, `sanctuaryOptions`, `modalSelected`, `runShardMult` +4 more |
| cluster-21 (loose (frame)) | 6 | 266-4537 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs`, `buySkill` | `scene`, `Game`, `forceGl`, `isWebGPU`, `meta`, `opts`, `oathId`, `camera`, `buildStats`, `player`, `input`, `audio` +3 more |
| cluster-22 (loose (none)) | 154 | 180-3627 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts` +134 more | `started`, `oathId`, `modifiers`, `player`, `paused`, `mapOpen`, `setPaused`, `particles`, `buildStats`, `dialogue`, `E2EState`, `settings` +11 more |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 180 | 1 | 2 | - | - |
| `QUALITIES` | module | 181 | 1 | 2 | - | - |
| `BLOCKED_TEXT` | module | 182 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 183 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 184 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 185-187 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 188 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 189 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 190 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 191 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 192 | 1 | 2 | modal | - |
| `MAP_MIN_X` | module | 193 | 1 | 1 | - | - |
| `MAP_MAX_X` | module | 194 | 1 | 1 | - | - |
| `MAP_MIN_Z` | module | 195 | 1 | 1 | - | - |
| `MAP_MAX_Z` | module | 196 | 1 | 1 | - | - |
| `NO_DAMAGE` | module | 197 | 1 | 1 | - | - |
| `GameOpts` | module | 199-202 | 4 | 1 | - | - |
| `E2EState` | module | 204-221 | 18 | 1 | room | - |
| `E2EHook` | module | 223-230 | 8 | 0 | - | - |
| `Game` | module | 232-264 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 266-4537 | 4272 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 267 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 268 | 1 | 0 | - | - |
| `weight` | createGame | 271 | 1 | 1 | - | pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 272 | 1 | 1 | - | - |
| `viewport` | createGame | 273 | 1 | 6 | - | pk-115-clock.test.mjs |
| `renderer` | createGame | 274 | 1 | 4 | frame | pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 284 | 1 | 2 | frame | - |
| `backend` | createGame | 285 | 1 | 2 | - | pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 288 | 1 | 25 | - | pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 290 | 1 | 22 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 296-301 | 6 | 12 | save | - |
| `extra` | createGame | 302 | 1 | 19 | save | pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 308-313 | 6 | 9 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 314 | 1 | 1 | - | - |
| `opts` | createGame | 315-319 | 5 | 21 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 320 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 327-333 | 7 | 1 | save | - |
| `setup` | createGame | 334 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 335 | 1 | 14 | - | - |
| `modifiers` | createGame | 336 | 1 | 12 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 338 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 342 | 1 | 5 | - | pk-dress.test.mjs |
| `hemi` | createGame | 345 | 1 | 2 | - | - |
| `sun` | createGame | 348 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 359 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 363-369 | 7 | 2 | - | - |
| `ridge` | createGame | 370 | 1 | 1 | - | - |
| `moonMat` | createGame | 373-378 | 6 | 1 | - | - |
| `moon` | createGame | 379 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 382-389 | 8 | 2 | - | - |
| `mist` | createGame | 390 | 1 | 1 | - | - |
| `bank` | createGame | 395 | 1 | 15 | - | pk-t111-systems.test.mjs |
| `particles` | createGame | 397 | 1 | 17 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 401 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 404 | 1 | 3 | - | - |
| `dusts` | createGame | 405 | 1 | 3 | - | - |
| `impacts` | createGame | 406 | 1 | 3 | - | - |
| `sparks` | createGame | 407 | 1 | 2 | - | - |
| `smokes` | createGame | 408 | 1 | 3 | - | - |
| `bolts` | createGame | 409 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 410 | 1 | 3 | - | - |
| `heals` | createGame | 411 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 412 | 1 | 2 | - | - |
| `bossRing` | createGame | 415 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 418 | 1 | 10 | - | pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs |
| `buildStats` | createGame | 419 | 1 | 20 | - | - |
| `playerRig` | createGame | 421-424 | 4 | 1 | - | - |
| `player` | createGame | 426 | 1 | 36 | - | pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 429 | 1 | 16 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 432 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 436 | 1 | 41 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 441-446 | 6 | 1 | - | - |
| `dialogue` | createGame | 447-452 | 6 | 10 | save | pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 453 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 454-456 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 457 | 1 | 2 | - | - |
| `shop` | createGame | 458-464 | 7 | 10 | - | pk-c81-first-chapter.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 465 | 1 | 3 | - | - |
| `lastShopBuyAt` | createGame | 466 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 467 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 468 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 469-475 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 476-482 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 483-488 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 489 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 490 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 491 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 492 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 493 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 494-499 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 500 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 501-506 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 509 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 510 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 511 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 512-519 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 527 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 528 | 1 | 4 | - | - |
| `dialogueJobs` | createGame | 529 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 530 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 531 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 532 | 1 | 1 | - | - |
| `activeScreen` | createGame | 533 | 1 | 6 | - | - |
| `raycaster` | createGame | 535 | 1 | 1 | - | - |
| `ndc` | createGame | 536 | 1 | 1 | - | - |
| `projVec` | createGame | 537 | 1 | 1 | - | - |
| `post` | createGame | 539 | 1 | 5 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 540 | 1 | 5 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 541 | 1 | 7 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 544 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 545 | 1 | 1 | - | - |
| `damagePalette` | createGame | 546-551 | 6 | 2 | - | - |
| `autoSave` | createGame | 552 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 553 | 1 | 1 | save | - |
| `minimap` | createGame | 554 | 1 | 4 | - | pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 555 | 1 | 6 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 564 | 1 | 5 | - | pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `mapCellViews` | createGame | 570 | 1 | 2 | - | - |
| `minimapState` | createGame | 571-576 | 6 | 2 | - | - |
| `lastFogArea` | createGame | 577 | 1 | 2 | - | - |
| `lastFogCX` | createGame | 578 | 1 | 1 | - | - |
| `lastFogCZ` | createGame | 579 | 1 | 1 | - | - |
| `lastFogSave` | createGame | 580 | 1 | 1 | save | - |
| `fogDirty` | createGame | 581 | 1 | 3 | - | - |
| `lastMapDraw` | createGame | 582 | 1 | 1 | - | - |
| `chartDirty` | createGame | 583 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 584 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 585 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 586 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 587 | 1 | 1 | - | - |
| `travelOptions` | createGame | 588 | 1 | 2 | - | - |
| `travelSelected` | createGame | 589 | 1 | 3 | - | - |
| `saveFog` | createGame | 591-597 | 7 | 1 | save | - |
| `saveMarkers` | createGame | 598-606 | 9 | 2 | save | - |
| `applySettingsLive` | createGame | 607-627 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 629-642 | 14 | 3 | save | - |
| `currentSeed` | createGame | 652 | 1 | 4 | - | - |
| `rng` | createGame | 653 | 1 | 3 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs |
| `room` | createGame | 654 | 1 | 25 | room | pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 655 | 1 | 19 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 656 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 657 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 658 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `roomRewardClaimed` | createGame | 659 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 660 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 661 | 1 | 5 | room | - |
| `killsCount` | createGame | 662 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 663 | 1 | 2 | - | - |
| `score` | createGame | 664 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 665 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 666 | 1 | 2 | - | - |
| `combo` | createGame | 667 | 1 | 6 | - | - |
| `maxCombo` | createGame | 668 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 669 | 1 | 5 | - | - |
| `runElapsed` | createGame | 670 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 671 | 1 | 3 | - | - |
| `boon` | createGame | 672 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 673 | 1 | 5 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 674 | 1 | 5 | - | - |
| `curseName` | createGame | 675 | 1 | 5 | - | - |
| `wellPact` | createGame | 676 | 1 | 4 | modal | - |
| `riposteGauge` | createGame | 677 | 1 | 6 | - | - |
| `paused` | createGame | 678-679 | 2 | 14 | frame | - |
| `travelFade` | createGame | 680 | 1 | 2 | - | - |
| `coachStep` | createGame | 681 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 682 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 683 | 1 | 4 | - | - |
| `damageTaken` | createGame | 684 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 685 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 686 | 1 | 3 | - | - |
| `areaId` | createGame | 687 | 1 | 18 | room | pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 688 | 1 | 7 | - | - |
| `visited` | createGame | 689 | 1 | 11 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 690 | 1 | 9 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 691 | 1 | 13 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 692 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 693 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 694 | 1 | 3 | - | - |
| `linkOpen` | createGame | 695 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 696 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 697 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 698 | 1 | 11 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 699 | 1 | 3 | - | - |
| `shrineCd` | createGame | 700 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 701 | 1 | 2 | - | - |
| `seenFoes` | createGame | 702 | 1 | 2 | - | - |
| `pendingTips` | createGame | 703 | 1 | 2 | - | - |
| `tipDelay` | createGame | 704 | 1 | 2 | - | - |
| `reachProblems` | createGame | 705 | 1 | 0 | - | - |
| `questShown` | createGame | 706 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 707 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 708 | 1 | 4 | - | - |
| `hitstop` | createGame | 709 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 710 | 1 | 5 | - | - |
| `trauma` | createGame | 711 | 1 | 3 | - | - |
| `acc` | createGame | 712 | 1 | 1 | - | - |
| `elapsed` | createGame | 713 | 1 | 9 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 714 | 1 | 1 | - | - |
| `runStats` | createGame | 715 | 1 | 11 | - | - |
| `runMods` | createGame | 716 | 1 | 6 | save | - |
| `damageFraction` | createGame | 717 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 718 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 719 | 1 | 3 | - | - |
| `endingRequested` | createGame | 720 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 721 | 1 | 3 | - | - |
| `endingReached` | createGame | 722 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 723 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 724 | 1 | 3 | - | - |
| `newAchievements` | createGame | 725 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 726 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 727 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 728 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 729 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 730 | 1 | 4 | - | - |
| `arena` | createGame | 731 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 732 | 1 | 2 | - | - |
| `arenaPending` | createGame | 733 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 734 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 735 | 1 | 2 | - | - |
| `modalMode` | createGame | 738 | 1 | 14 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 739 | 1 | 4 | modal | - |
| `modalSelected` | createGame | 740 | 1 | 4 | modal | - |
| `focus` | createGame | 742 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 743 | 1 | 3 | - | pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 745-753 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 754-760 | 7 | 3 | - | - |
| `codexView` | createGame | 761-771 | 11 | 2 | save | - |
| `codexTotals` | createGame | 772-776 | 5 | 2 | - | - |
| `syncRunStats` | createGame | 777-784 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 785-796 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 797-810 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 812-832 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 834-842 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 844-849 | 6 | 3 | - | - |
| `floatAt` | createGame | 851-867 | 17 | 14 | - | - |
| `comboMult` | createGame | 869 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 871 | 1 | 5 | - | - |
| `runShardMult` | createGame | 872 | 1 | 5 | - | - |
| `gainShards` | createGame | 873-876 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 878-883 | 6 | 3 | - | - |
| `gainFocus` | createGame | 885-888 | 4 | 4 | - | - |
| `syncBuild` | createGame | 890-901 | 12 | 8 | room, frame | - |
| `rulesFor` | createGame | 903-913 | 11 | 1 | room | - |
| `foeScale` | createGame | 915-916 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 917 | 1 | 4 | - | - |
| `pushTags` | createGame | 919-934 | 16 | 8 | - | - |
| `noteCoach` | createGame | 936-941 | 6 | 4 | save | - |
| `addShake` | createGame | 943-945 | 3 | 5 | - | - |
| `applyQuality` | createGame | 947-961 | 15 | 2 | save, frame | - |
| `resetBursts` | createGame | 963-971 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 973-1014 | 42 | 1 | room | - |
| `questTarget` | createGame | 1016-1019 | 4 | 3 | - | - |
| `sideQuestAtMarker` | createGame | 1020-1022 | 3 | 1 | room | - |
| `paintChart` | createGame | 1024-1039 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1041 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1043 | 1 | 4 | - | - |
| `mapTravelList` | createGame | 1044 | 1 | 2 | - | - |
| `mapStatusEl` | createGame | 1045 | 1 | 1 | - | - |
| `refreshMinimapMarkers` | createGame | 1047-1056 | 10 | 2 | - | - |
| `rebuildMarkers` | createGame | 1058-1092 | 35 | 2 | save, modal | - |
| `refreshMinimapCells` | createGame | 1094-1112 | 19 | 1 | - | - |
| `placeMapTravel` | createGame | 1114-1121 | 8 | 1 | - | - |
| `currentTravelNode` | createGame | 1123-1125 | 3 | 2 | room | - |
| `showMapStatus` | createGame | 1127-1129 | 3 | 4 | - | - |
| `paintTravelSelection` | createGame | 1131-1137 | 7 | 1 | - | - |
| `renderTravelPanel` | createGame | 1139-1162 | 24 | 1 | room, modal, frame | - |
| `travelTo` | createGame | 1164-1197 | 34 | 2 | room, modal | - |
| `toggleCustomMarker` | createGame | 1199-1225 | 27 | 1 | save, room | - |
| `setMapOpen` | createGame | 1227-1242 | 16 | 6 | frame | - |
| `revealFog` | createGame | 1244-1257 | 14 | 1 | room | - |
| `drawMinimap` | createGame | 1259-1273 | 15 | 1 | room | - |
| `questGlyphs` | createGame | 1275-1280 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1281-1400 | 120 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1402-1465 | 64 | 1 | save, room | - |
| `merchantHere` | createGame | 1467 | 1 | 4 | room | - |
| `merchantBark` | createGame | 1469-1484 | 16 | 1 | room | - |
| `grantVerb` | createGame | 1486-1495 | 10 | 1 | - | - |
| `grantWorldGear` | createGame | 1497-1517 | 21 | 1 | save, room, frame | - |
| `placeRelicPickup` | createGame | 1519-1529 | 11 | 2 | room | - |
| `grantPlacedRelic` | createGame | 1531-1548 | 18 | 2 | room, frame | - |
| `grantRewardItem` | createGame | 1550-1566 | 17 | 2 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `grantSideReward` | createGame | 1568-1576 | 9 | 1 | save | - |
| `advanceSide` | createGame | 1578-1590 | 13 | 5 | save | pk-t111-systems.test.mjs |
| `applyShopEffect` | createGame | 1592-1625 | 34 | 1 | room, frame | - |
| `shopData` | createGame | 1627-1636 | 10 | 2 | save | - |
| `openShop` | createGame | 1637-1645 | 9 | 1 | modal | - |
| `buyFromMerchant` | createGame | 1646-1682 | 37 | 1 | save, frame | - |
| `collectLore` | createGame | 1684-1696 | 13 | 1 | save | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1698-1749 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1751-1777 | 27 | 4 | save, room, modal, frame | pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1779-1922 | 144 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1924-1940 | 17 | 1 | room | - |
| `openSanctuaryModal` | createGame | 1942-1964 | 23 | 1 | modal | - |
| `openShrineModal` | createGame | 1966-1992 | 27 | 1 | save, modal | - |
| `openWellModal` | createGame | 1994-2017 | 24 | 1 | modal | - |
| `pickModal` | createGame | 2019-2106 | 88 | 2 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `finishRun` | createGame | 2108-2165 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 2167-2177 | 11 | 2 | frame | - |
| `beginRun` | createGame | 2179-2358 | 180 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 2360 | 1 | 4 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 2364-2370 | 7 | 2 | save | - |
| `requestStart` | createGame | 2371-2375 | 5 | 2 | - | - |
| `clearRun` | createGame | 2378-2381 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 2383-2423 | 41 | 1 | save, room | - |
| `lastRunSave` | createGame | 2424 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 2425 | 1 | 1 | save | - |
| `writeRun` | createGame | 2426-2445 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 2447 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 2449-2458 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs |
| `titleCase` | createGame | 2460 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 2462-2464 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2471-2485 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 2486-2638 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2640-2696 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2698-2752 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2754-3343 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 3345-3375 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 3377-3388 | 12 | 1 | - | - |
| `sync` | createGame | 3390-3593 | 204 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3595-3600 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3601-3604 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3605-3615 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3616-3625 | 10 | 0 | - | - |
| `lastMs` | createGame | 3627 | 1 | 2 | - | - |
| `frame` | createGame | 3628-3935 | 308 | 1 | room, modal, frame | pk-115-clock.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `castGrapple` | createGame | 3937-3988 | 52 | 1 | room, modal | - |
| `castRiposte` | createGame | 3990-4026 | 37 | 1 | room, frame | - |
| `setPaused` | createGame | 4028-4033 | 6 | 12 | - | pk-wire.test.mjs |
| `cycleGrade` | createGame | 4035-4039 | 5 | 2 | - | - |
| `cycleQuality` | createGame | 4041-4044 | 4 | 2 | - | - |
| `setQuality` | createGame | 4046-4049 | 4 | 2 | - | - |
| `setGrade` | createGame | 4051-4056 | 6 | 1 | - | - |
| `setOath` | createGame | 4058-4062 | 5 | 2 | save | - |
| `toggleModifier` | createGame | 4064-4068 | 5 | 1 | save | - |
| `buySkill` | createGame | 4070-4085 | 16 | 1 | frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs |
| `respecSkills` | createGame | 4087-4099 | 13 | 2 | frame | pk-r3-wiring.test.mjs |
| `toggleOption` | createGame | 4101-4106 | 6 | 2 | save | - |
| `setDifficulty` | createGame | 4108-4112 | 5 | 0 | save | - |
| `setTextSpeed` | createGame | 4113-4118 | 6 | 0 | save | - |
| `setDeadzone` | createGame | 4120-4125 | 6 | 1 | save | - |
| `armRebind` | createGame | 4127-4135 | 9 | 1 | save | - |
| `resetBinds` | createGame | 4137-4142 | 6 | 1 | save | pk-settings.test.mjs |
| `closeMap` | createGame | 4144-4147 | 4 | 1 | - | - |
| `setVolume` | createGame | 4149-4154 | 6 | 2 | save | - |
| `setMusicVolume` | createGame | 4156-4161 | 6 | 2 | save | pk-wire.test.mjs |
| `setSfxVolume` | createGame | 4163-4168 | 6 | 2 | save | pk-wire.test.mjs |
| `abandon` | createGame | 4170-4189 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 4191-4231 | 41 | 1 | save, frame | - |
