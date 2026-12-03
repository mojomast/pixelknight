# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 4543 |
| `createGame` span | 262-4543 |
| **Total rows** | **348** |
| Card's figure | 238 |
| Difference from card | +110 |
| Module-level rows | 21 |
| Inside `createGame` | 327 |
| Kind `const` | 233 |
| Kind `function` | 1 |
| Kind `let` | 110 |
| Kind `type` | 4 |
| Mutable `let` | 110 |
| `const` function expressions (approximate regex) | 114 |
| Nested (4+ space) `const`/`let` lines, excluded | 370 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 403 |

The total is **348, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 110. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (245 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 123 strong components exceeded 30 rows and were split: one of 225 rows (lowest line 179) split 47 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 17 non-loose clusters, largest 28 rows (cap 30, met), and 219 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (65 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 179 | 1 |
| `SETTINGS_KEY` | module | 185 | 1 |
| `Game` | module | 228-260 | 33 |
| `save` | createGame | 285 | 1 |
| `saveCodex` | createGame | 291-296 | 6 |
| `extra` | createGame | 297 | 1 |
| `saveExtra` | createGame | 303-308 | 6 |
| `saveSettings` | createGame | 322-328 | 7 |
| `dialogue` | createGame | 442-447 | 6 |
| `autoSave` | createGame | 547 | 1 |
| `saveIndicator` | createGame | 548 | 1 |
| `lastFogSave` | createGame | 575 | 1 |
| `saveFog` | createGame | 586-592 | 7 |
| `saveMarkers` | createGame | 593-601 | 9 |
| `settingsMenu` | createGame | 624-637 | 14 |
| `runMods` | createGame | 709 | 1 |
| `codexView` | createGame | 754-764 | 11 |
| `syncRunStats` | createGame | 770-777 | 8 |
| `checkAchievements` | createGame | 778-789 | 12 |
| `noteCoach` | createGame | 930-935 | 6 |
| `applyQuality` | createGame | 941-955 | 15 |
| `rebuildMarkers` | createGame | 1052-1086 | 35 |
| `toggleCustomMarker` | createGame | 1217-1243 | 27 |
| `questGlyphs` | createGame | 1293-1298 | 6 |
| `tickQuest` | createGame | 1299-1419 | 121 |
| `addStoryToRoom` | createGame | 1421-1484 | 64 |
| `grantWorldGear` | createGame | 1516-1536 | 21 |
| `grantRewardItem` | createGame | 1569-1585 | 17 |
| `grantSideReward` | createGame | 1587-1595 | 9 |
| `advanceSide` | createGame | 1597-1609 | 13 |
| `shopData` | createGame | 1646-1655 | 10 |
| `buyFromMerchant` | createGame | 1665-1701 | 37 |
| `collectLore` | createGame | 1703-1715 | 13 |
| `talkToNpc` | createGame | 1717-1768 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1770-1796 | 27 |
| `enterArea` | createGame | 1798-1941 | 144 |
| `openShrineModal` | createGame | 1985-2011 | 27 |
| `finishRun` | createGame | 2127-2184 | 58 |
| `beginRun` | createGame | 2198-2377 | 180 |
| `loadoutPanel` | createGame | 2383-2389 | 7 |
| `clearRun` | createGame | 2397-2400 | 4 |
| `snapshotRun` | createGame | 2402-2442 | 41 |
| `lastRunSave` | createGame | 2443 | 1 |
| `saveFailureShown` | createGame | 2444 | 1 |
| `writeRun` | createGame | 2445-2464 | 20 |
| `hasSavedRun` | createGame | 2466 | 1 |
| `continueRun` | createGame | 2468-2477 | 10 |
| `saveOnLeave` | createGame | 2481-2483 | 3 |
| `handleEnemyDeath` | createGame | 2659-2715 | 57 |
| `sim` | createGame | 2773-3362 | 590 |
| `sync` | createGame | 3409-3612 | 204 |
| `openAchievements` | createGame | 3620-3623 | 4 |
| `setOath` | createGame | 4065-4069 | 5 |
| `toggleModifier` | createGame | 4071-4075 | 5 |
| `toggleOption` | createGame | 4108-4113 | 6 |
| `setDifficulty` | createGame | 4115-4119 | 5 |
| `setTextSpeed` | createGame | 4120-4125 | 6 |
| `setDeadzone` | createGame | 4127-4132 | 6 |
| `armRebind` | createGame | 4134-4142 | 9 |
| `resetBinds` | createGame | 4144-4149 | 6 |
| `setVolume` | createGame | 4156-4161 | 6 |
| `setMusicVolume` | createGame | 4163-4168 | 6 |
| `setSfxVolume` | createGame | 4170-4175 | 6 |
| `abandon` | createGame | 4177-4196 | 20 |
| `presentEnding` | createGame | 4198-4238 | 41 |

### room (49 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 200-217 | 18 |
| `room` | createGame | 649 | 1 |
| `roomCleared` | createGame | 653 | 1 |
| `roomRewardClaimed` | createGame | 654 | 1 |
| `roomTookDamage` | createGame | 655 | 1 |
| `roomsClearedCount` | createGame | 656 | 1 |
| `noHitRooms` | createGame | 678 | 1 |
| `areaId` | createGame | 680 | 1 |
| `tickAudio` | createGame | 805-825 | 21 |
| `syncBuild` | createGame | 884-895 | 12 |
| `rulesFor` | createGame | 897-907 | 11 |
| `foeScale` | createGame | 909-910 | 2 |
| `buildTitleRoom` | createGame | 967-1008 | 42 |
| `sideQuestAtMarker` | createGame | 1014-1016 | 3 |
| `paintChart` | createGame | 1018-1033 | 16 |
| `currentTravelNode` | createGame | 1131-1133 | 3 |
| `renderTravelPanel` | createGame | 1147-1170 | 24 |
| `travelTo` | createGame | 1172-1215 | 44 |
| `toggleCustomMarker` | createGame | 1217-1243 | 27 |
| `revealFog` | createGame | 1262-1275 | 14 |
| `drawMinimap` | createGame | 1277-1291 | 15 |
| `tickQuest` | createGame | 1299-1419 | 121 |
| `addStoryToRoom` | createGame | 1421-1484 | 64 |
| `merchantHere` | createGame | 1486 | 1 |
| `merchantBark` | createGame | 1488-1503 | 16 |
| `grantWorldGear` | createGame | 1516-1536 | 21 |
| `placeRelicPickup` | createGame | 1538-1548 | 11 |
| `grantPlacedRelic` | createGame | 1550-1567 | 18 |
| `grantRewardItem` | createGame | 1569-1585 | 17 |
| `applyShopEffect` | createGame | 1611-1644 | 34 |
| `talkToNpc` | createGame | 1717-1768 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1770-1796 | 27 |
| `enterArea` | createGame | 1798-1941 | 144 |
| `tryRevive` | createGame | 1943-1959 | 17 |
| `pickModal` | createGame | 2038-2125 | 88 |
| `finishRun` | createGame | 2127-2184 | 58 |
| `beginRun` | createGame | 2198-2377 | 180 |
| `snapshotRun` | createGame | 2402-2442 | 41 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2490-2504 | 15 |
| `damageEnemy` | createGame | 2505-2657 | 153 |
| `handleEnemyDeath` | createGame | 2659-2715 | 57 |
| `applyPlayerHurt` | createGame | 2717-2771 | 55 |
| `sim` | createGame | 2773-3362 | 590 |
| `aimPoint` | createGame | 3364-3394 | 31 |
| `sync` | createGame | 3409-3612 | 204 |
| `frame` | createGame | 3647-3942 | 296 |
| `castGrapple` | createGame | 3944-3995 | 52 |
| `castRiposte` | createGame | 3997-4033 | 37 |
| `abandon` | createGame | 4177-4196 | 20 |

### modal (25 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 188 | 1 |
| `Game` | module | 228-260 | 33 |
| `wellPact` | createGame | 671 | 1 |
| `shrineCd` | createGame | 693 | 1 |
| `modalMode` | createGame | 731 | 1 |
| `sanctuaryOptions` | createGame | 732 | 1 |
| `modalSelected` | createGame | 733 | 1 |
| `rebuildMarkers` | createGame | 1052-1086 | 35 |
| `renderTravelPanel` | createGame | 1147-1170 | 24 |
| `travelTo` | createGame | 1172-1215 | 44 |
| `tickQuest` | createGame | 1299-1419 | 121 |
| `openShop` | createGame | 1656-1664 | 9 |
| `talkToNpc` | createGame | 1717-1768 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1770-1796 | 27 |
| `enterArea` | createGame | 1798-1941 | 144 |
| `openSanctuaryModal` | createGame | 1961-1983 | 23 |
| `openShrineModal` | createGame | 1985-2011 | 27 |
| `openWellModal` | createGame | 2013-2036 | 24 |
| `pickModal` | createGame | 2038-2125 | 88 |
| `beginRun` | createGame | 2198-2377 | 180 |
| `sim` | createGame | 2773-3362 | 590 |
| `sync` | createGame | 3409-3612 | 204 |
| `frame` | createGame | 3647-3942 | 296 |
| `castGrapple` | createGame | 3944-3995 | 52 |
| `abandon` | createGame | 4177-4196 | 20 |

### frame (35 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 228-260 | 33 |
| `createGame` | module | 262-4543 | 4282 |
| `renderer` | createGame | 269 | 1 |
| `isWebGPU` | createGame | 279 | 1 |
| `particles` | createGame | 392 | 1 |
| `post` | createGame | 534 | 1 |
| `syncRunStats` | createGame | 770-777 | 8 |
| `checkAchievements` | createGame | 778-789 | 12 |
| `journalData` | createGame | 790-803 | 14 |
| `tickAudio` | createGame | 805-825 | 21 |
| `syncBuild` | createGame | 884-895 | 12 |
| `applyQuality` | createGame | 941-955 | 15 |
| `renderTravelPanel` | createGame | 1147-1170 | 24 |
| `setMapOpen` | createGame | 1245-1260 | 16 |
| `questGlyphs` | createGame | 1293-1298 | 6 |
| `tickQuest` | createGame | 1299-1419 | 121 |
| `grantWorldGear` | createGame | 1516-1536 | 21 |
| `grantPlacedRelic` | createGame | 1550-1567 | 18 |
| `grantRewardItem` | createGame | 1569-1585 | 17 |
| `applyShopEffect` | createGame | 1611-1644 | 34 |
| `buyFromMerchant` | createGame | 1665-1701 | 37 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1770-1796 | 27 |
| `pickModal` | createGame | 2038-2125 | 88 |
| `finishRun` | createGame | 2127-2184 | 58 |
| `coachGlyphs` | createGame | 2186-2196 | 11 |
| `beginRun` | createGame | 2198-2377 | 180 |
| `applyPlayerHurt` | createGame | 2717-2771 | 55 |
| `sim` | createGame | 2773-3362 | 590 |
| `aimPoint` | createGame | 3364-3394 | 31 |
| `sync` | createGame | 3409-3612 | 204 |
| `frame` | createGame | 3647-3942 | 296 |
| `castRiposte` | createGame | 3997-4033 | 37 |
| `buySkill` | createGame | 4077-4092 | 16 |
| `respecSkills` | createGame | 4094-4106 | 13 |
| `presentEnding` | createGame | 4198-4238 | 41 |

## Clusters

22 clusters (17 non-loose, 5 loose); largest cluster 157 rows (largest non-loose 28); 348 of 348 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 13 | 179-4125 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `trackScreen`, `codexView`, `questGlyphs`, `grantSideReward`, `openJournal`, `openAchievements`, `setDifficulty`, `setTextSpeed` | `audio`, `journal`, `shop`, `meta`, `journalData`, `promptGlyph`, `gainShards`, `grantRewardItem`, `setPaused` |
| cluster-02 (settings-*) | 8 | 185-4149 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `applySettingsLive`, `promptGlyph`, `armRebind`, `resetBinds` | `input`, `opts`, `player`, `audio`, `damageNumbers`, `damagePalette`, `setVolume`, `setMusicVolume`, `setSfxVolume` |
| cluster-03 (fog-*) | 6 | 186-1106 | `FOG_KEY`, `fog`, `mapCellViews`, `minimapState`, `saveFog`, `refreshMinimapCells` | `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `player`, `visited`, `questTarget` |
| cluster-04 (save-*) | 23 | 187-2464 | `MARKER_KEY`, `extra`, `saveExtra`, `npcMarkers`, `markers`, `lastMapDraw`, `saveMarkers`, `runShards`, `areaId`, `elapsed`, `sideHudDirty`, `gainShards`, `sideQuestAtMarker`, `refreshMinimapMarkers`, `currentTravelNode`, `toggleCustomMarker`, `drawMinimap`, `merchantHere`, `merchantBark`, `advanceSide` +3 more | `audio`, `minimap`, `FAILED_TEXT`, `ALL_AREA_IDS`, `meta`, `saveCodex`, `player`, `input`, `dialogue`, `minimapState`, `projectToScreen`, `showMapStatus` +1 more |
| cluster-05 (checkpoint-*) | 4 | 188-1959 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 28 | 200-4154 | `E2EState`, `ownedRelics`, `buildStats`, `player`, `gearMarkers`, `room`, `started`, `runOver`, `roomCleared`, `roomRewardClaimed`, `riposteGauge`, `paused`, `entryDir`, `mapOpen`, `silenceT`, `arena`, `gainFocus`, `travelTo`, `setMapOpen`, `grantWorldGear` +8 more | `audio`, `meta`, `opts`, `input`, `verbs`, `syncBuild`, `showMapStatus`, `camera`, `particles`, `dusts`, `playerRig`, `raycaster` +16 more |
| cluster-07 (backend-*) | 2 | 279-280 | `isWebGPU`, `backend` | `renderer` |
| cluster-08 (heal-*) | 8 | 330-4075 | `oathId`, `modifiers`, `runStats`, `journalData`, `rulesFor`, `healAmount`, `setOath`, `toggleModifier` | `setup`, `runMods`, `FOE_NAMES`, `codexView`, `codexTotals`, `syncRunStats` |
| cluster-09 (dialogue-*) | 4 | 525-746 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-10 (cycle-*) | 7 | 535-4063 | `grade`, `quality`, `applyQuality`, `cycleGrade`, `cycleQuality`, `setQuality`, `setGrade` | `post`, `GRADES`, `QUALITIES`, `opts`, `renderer`, `sun`, `particles` |
| cluster-11 (paint-*) | 2 | 584-1145 | `travelSelected`, `paintTravelSelection` | `mapTravelList` |
| cluster-12 (current-*) | 2 | 647-648 | `currentSeed`, `rng` | - |
| cluster-13 (quest-*) | 2 | 652-1013 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-14 (combo-*) | 7 | 659-877 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-15 (curse-*) | 9 | 668-2036 | `curse`, `boonName`, `curseName`, `wellPact`, `modalMode`, `sanctuaryOptions`, `modalSelected`, `openShrineModal`, `openWellModal` | `meta` |
| cluster-16 (coach-*) | 2 | 674-935 | `coachStep`, `noteCoach` | - |
| cluster-17 (add-*) | 2 | 704-939 | `trauma`, `addShake` | - |
| cluster-18 (loose (save)) | 34 | 228-4238 | `Game`, `autoSave`, `saveIndicator`, `lastFogSave`, `settingsMenu`, `runMods`, `syncRunStats`, `checkAchievements`, `rebuildMarkers`, `tickQuest`, `addStoryToRoom`, `grantRewardItem`, `shopData`, `buyFromMerchant`, `collectLore`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun` +14 more | `audio`, `meta`, `save`, `player`, `extra`, `opts`, `room`, `runOver`, `saveCodex`, `runStats`, `saveExtra`, `started` +225 more |
| cluster-19 (loose (room)) | 19 | 655-4033 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `foeScale`, `buildTitleRoom`, `paintChart`, `renderTravelPanel`, `revealFog`, `placeRelicPickup`, `grantPlacedRelic`, `applyShopEffect`, `pickModal`, `damageEnemy`, `applyPlayerHurt`, `frame`, `castGrapple`, `castRiposte` | `player`, `room`, `audio`, `floatAt`, `particles`, `buildStats`, `areaId`, `opts`, `extra`, `input`, `hitstop`, `meta` +129 more |
| cluster-20 (loose (modal)) | 3 | 693-1983 | `shrineCd`, `openShop`, `openSanctuaryModal` | `modalMode`, `extra`, `oathId`, `audio`, `shop`, `shopGreeting`, `started`, `runOver`, `runElapsed`, `sanctuaryOptions`, `modalSelected`, `runShardMult` +4 more |
| cluster-21 (loose (frame)) | 6 | 262-4543 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs`, `buySkill` | `scene`, `Game`, `forceGl`, `isWebGPU`, `meta`, `opts`, `oathId`, `camera`, `buildStats`, `player`, `input`, `audio` +3 more |
| cluster-22 (loose (none)) | 157 | 176-3646 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts` +137 more | `started`, `oathId`, `modifiers`, `player`, `paused`, `mapOpen`, `setPaused`, `particles`, `buildStats`, `dialogue`, `E2EState`, `settings` +9 more |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word.

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 176 | 1 | 2 | - | - |
| `QUALITIES` | module | 177 | 1 | 2 | - | - |
| `BLOCKED_TEXT` | module | 178 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 179 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 180 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 181-183 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 184 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 185 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 186 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 187 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 188 | 1 | 2 | modal | - |
| `MAP_MIN_X` | module | 189 | 1 | 1 | - | - |
| `MAP_MAX_X` | module | 190 | 1 | 1 | - | - |
| `MAP_MIN_Z` | module | 191 | 1 | 1 | - | - |
| `MAP_MAX_Z` | module | 192 | 1 | 1 | - | - |
| `NO_DAMAGE` | module | 193 | 1 | 1 | - | - |
| `GameOpts` | module | 195-198 | 4 | 1 | - | - |
| `E2EState` | module | 200-217 | 18 | 1 | room | - |
| `E2EHook` | module | 219-226 | 8 | 0 | - | - |
| `Game` | module | 228-260 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 262-4543 | 4282 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 263 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 264 | 1 | 0 | - | - |
| `weight` | createGame | 267 | 1 | 1 | - | pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 268 | 1 | 1 | - | - |
| `renderer` | createGame | 269 | 1 | 4 | frame | pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 279 | 1 | 2 | frame | - |
| `backend` | createGame | 280 | 1 | 2 | - | pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 283 | 1 | 25 | - | pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 285 | 1 | 22 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 291-296 | 6 | 12 | save | - |
| `extra` | createGame | 297 | 1 | 19 | save | pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 303-308 | 6 | 9 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 309 | 1 | 1 | - | - |
| `opts` | createGame | 310-314 | 5 | 21 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 315 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 322-328 | 7 | 1 | save | - |
| `setup` | createGame | 329 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 330 | 1 | 14 | - | - |
| `modifiers` | createGame | 331 | 1 | 12 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 333 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 337 | 1 | 5 | - | pk-dress.test.mjs |
| `hemi` | createGame | 340 | 1 | 2 | - | - |
| `sun` | createGame | 343 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 354 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 358-364 | 7 | 2 | - | - |
| `ridge` | createGame | 365 | 1 | 1 | - | - |
| `moonMat` | createGame | 368-373 | 6 | 1 | - | - |
| `moon` | createGame | 374 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 377-384 | 8 | 2 | - | - |
| `mist` | createGame | 385 | 1 | 1 | - | - |
| `bank` | createGame | 390 | 1 | 15 | - | pk-t111-systems.test.mjs |
| `particles` | createGame | 392 | 1 | 17 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 396 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 399 | 1 | 3 | - | - |
| `dusts` | createGame | 400 | 1 | 3 | - | - |
| `impacts` | createGame | 401 | 1 | 3 | - | - |
| `sparks` | createGame | 402 | 1 | 2 | - | - |
| `smokes` | createGame | 403 | 1 | 3 | - | - |
| `bolts` | createGame | 404 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 405 | 1 | 3 | - | - |
| `heals` | createGame | 406 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 407 | 1 | 2 | - | - |
| `bossRing` | createGame | 410 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 413 | 1 | 10 | - | pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs |
| `buildStats` | createGame | 414 | 1 | 20 | - | - |
| `playerRig` | createGame | 416-419 | 4 | 1 | - | - |
| `player` | createGame | 421 | 1 | 36 | - | pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 424 | 1 | 16 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 427 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 431 | 1 | 41 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 436-441 | 6 | 1 | - | - |
| `dialogue` | createGame | 442-447 | 6 | 10 | save | pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 448 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 449-451 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 452 | 1 | 2 | - | - |
| `shop` | createGame | 453-459 | 7 | 10 | - | pk-c81-first-chapter.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 460 | 1 | 3 | - | - |
| `lastShopBuyAt` | createGame | 461 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 462 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 463 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 464-470 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 471-477 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 478-483 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 484 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 485 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 486 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 487 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 488 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 489-494 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 495 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 496-501 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 504 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 505 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 506 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 507-514 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 522 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 523 | 1 | 4 | - | - |
| `dialogueJobs` | createGame | 524 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 525 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 526 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 527 | 1 | 1 | - | - |
| `activeScreen` | createGame | 528 | 1 | 6 | - | - |
| `raycaster` | createGame | 530 | 1 | 1 | - | - |
| `ndc` | createGame | 531 | 1 | 1 | - | - |
| `projVec` | createGame | 532 | 1 | 1 | - | - |
| `post` | createGame | 534 | 1 | 5 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 535 | 1 | 5 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 536 | 1 | 7 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 539 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 540 | 1 | 1 | - | - |
| `damagePalette` | createGame | 541-546 | 6 | 2 | - | - |
| `autoSave` | createGame | 547 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 548 | 1 | 1 | save | - |
| `minimap` | createGame | 549 | 1 | 4 | - | pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 550 | 1 | 6 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 559 | 1 | 5 | - | pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `mapCellViews` | createGame | 565 | 1 | 2 | - | - |
| `minimapState` | createGame | 566-571 | 6 | 2 | - | - |
| `lastFogArea` | createGame | 572 | 1 | 2 | - | - |
| `lastFogCX` | createGame | 573 | 1 | 1 | - | - |
| `lastFogCZ` | createGame | 574 | 1 | 1 | - | - |
| `lastFogSave` | createGame | 575 | 1 | 1 | save | - |
| `fogDirty` | createGame | 576 | 1 | 3 | - | - |
| `lastMapDraw` | createGame | 577 | 1 | 1 | - | - |
| `chartDirty` | createGame | 578 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 579 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 580 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 581 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 582 | 1 | 1 | - | - |
| `travelOptions` | createGame | 583 | 1 | 2 | - | - |
| `travelSelected` | createGame | 584 | 1 | 3 | - | - |
| `saveFog` | createGame | 586-592 | 7 | 1 | save | - |
| `saveMarkers` | createGame | 593-601 | 9 | 2 | save | - |
| `applySettingsLive` | createGame | 602-622 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 624-637 | 14 | 3 | save | - |
| `currentSeed` | createGame | 647 | 1 | 4 | - | - |
| `rng` | createGame | 648 | 1 | 3 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs |
| `room` | createGame | 649 | 1 | 25 | room | pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 650 | 1 | 19 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 651 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 652 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 653 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `roomRewardClaimed` | createGame | 654 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 655 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 656 | 1 | 5 | room | - |
| `killsCount` | createGame | 657 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 658 | 1 | 2 | - | - |
| `score` | createGame | 659 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 660 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 661 | 1 | 2 | - | - |
| `combo` | createGame | 662 | 1 | 6 | - | - |
| `maxCombo` | createGame | 663 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 664 | 1 | 5 | - | - |
| `runElapsed` | createGame | 665 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 666 | 1 | 3 | - | - |
| `boon` | createGame | 667 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 668 | 1 | 5 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 669 | 1 | 5 | - | - |
| `curseName` | createGame | 670 | 1 | 5 | - | - |
| `wellPact` | createGame | 671 | 1 | 4 | modal | - |
| `riposteGauge` | createGame | 672 | 1 | 6 | - | - |
| `paused` | createGame | 673 | 1 | 14 | - | - |
| `coachStep` | createGame | 674 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 675 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 676 | 1 | 4 | - | - |
| `damageTaken` | createGame | 677 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 678 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 679 | 1 | 3 | - | - |
| `areaId` | createGame | 680 | 1 | 18 | room | pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 681 | 1 | 7 | - | - |
| `visited` | createGame | 682 | 1 | 11 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 683 | 1 | 9 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 684 | 1 | 13 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 685 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 686 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 687 | 1 | 3 | - | - |
| `linkOpen` | createGame | 688 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 689 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 690 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 691 | 1 | 11 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 692 | 1 | 3 | - | - |
| `shrineCd` | createGame | 693 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 694 | 1 | 2 | - | - |
| `seenFoes` | createGame | 695 | 1 | 2 | - | - |
| `pendingTips` | createGame | 696 | 1 | 2 | - | - |
| `tipDelay` | createGame | 697 | 1 | 2 | - | - |
| `reachProblems` | createGame | 698 | 1 | 0 | - | - |
| `questShown` | createGame | 699 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 700 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 701 | 1 | 4 | - | - |
| `hitstop` | createGame | 702 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 703 | 1 | 5 | - | - |
| `trauma` | createGame | 704 | 1 | 3 | - | - |
| `acc` | createGame | 705 | 1 | 1 | - | - |
| `elapsed` | createGame | 706 | 1 | 9 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 707 | 1 | 1 | - | - |
| `runStats` | createGame | 708 | 1 | 11 | - | - |
| `runMods` | createGame | 709 | 1 | 6 | save | - |
| `damageFraction` | createGame | 710 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 711 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 712 | 1 | 3 | - | - |
| `endingRequested` | createGame | 713 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 714 | 1 | 3 | - | - |
| `endingReached` | createGame | 715 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 716 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 717 | 1 | 3 | - | - |
| `newAchievements` | createGame | 718 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 719 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 720 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 721 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 722 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 723 | 1 | 4 | - | - |
| `arena` | createGame | 724 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 725 | 1 | 2 | - | - |
| `arenaPending` | createGame | 726 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 727 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 728 | 1 | 2 | - | - |
| `modalMode` | createGame | 731 | 1 | 14 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 732 | 1 | 4 | modal | - |
| `modalSelected` | createGame | 733 | 1 | 4 | modal | - |
| `focus` | createGame | 735 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 736 | 1 | 3 | - | pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 738-746 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 747-753 | 7 | 3 | - | - |
| `codexView` | createGame | 754-764 | 11 | 2 | save | - |
| `codexTotals` | createGame | 765-769 | 5 | 2 | - | - |
| `syncRunStats` | createGame | 770-777 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 778-789 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 790-803 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 805-825 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 827-836 | 10 | 5 | - | - |
| `promptGlyph` | createGame | 838-843 | 6 | 3 | - | - |
| `floatAt` | createGame | 845-861 | 17 | 14 | - | - |
| `comboMult` | createGame | 863 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 865 | 1 | 5 | - | - |
| `runShardMult` | createGame | 866 | 1 | 5 | - | - |
| `gainShards` | createGame | 867-870 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 872-877 | 6 | 3 | - | - |
| `gainFocus` | createGame | 879-882 | 4 | 4 | - | - |
| `syncBuild` | createGame | 884-895 | 12 | 8 | room, frame | - |
| `rulesFor` | createGame | 897-907 | 11 | 1 | room | - |
| `foeScale` | createGame | 909-910 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 911 | 1 | 4 | - | - |
| `pushTags` | createGame | 913-928 | 16 | 8 | - | - |
| `noteCoach` | createGame | 930-935 | 6 | 4 | save | - |
| `addShake` | createGame | 937-939 | 3 | 5 | - | - |
| `applyQuality` | createGame | 941-955 | 15 | 2 | save, frame | - |
| `resetBursts` | createGame | 957-965 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 967-1008 | 42 | 1 | room | - |
| `questTarget` | createGame | 1010-1013 | 4 | 3 | - | - |
| `sideQuestAtMarker` | createGame | 1014-1016 | 3 | 1 | room | - |
| `paintChart` | createGame | 1018-1033 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1035 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1037 | 1 | 4 | - | - |
| `mapTravelList` | createGame | 1038 | 1 | 2 | - | - |
| `mapStatusEl` | createGame | 1039 | 1 | 1 | - | - |
| `refreshMinimapMarkers` | createGame | 1041-1050 | 10 | 2 | - | - |
| `rebuildMarkers` | createGame | 1052-1086 | 35 | 2 | save, modal | - |
| `refreshMinimapCells` | createGame | 1088-1106 | 19 | 1 | - | - |
| `collectHudRects` | createGame | 1108-1120 | 13 | 1 | - | - |
| `placeMapTravel` | createGame | 1122-1129 | 8 | 1 | - | - |
| `currentTravelNode` | createGame | 1131-1133 | 3 | 2 | room | - |
| `showMapStatus` | createGame | 1135-1137 | 3 | 4 | - | - |
| `paintTravelSelection` | createGame | 1139-1145 | 7 | 1 | - | - |
| `renderTravelPanel` | createGame | 1147-1170 | 24 | 1 | room, modal, frame | - |
| `travelTo` | createGame | 1172-1215 | 44 | 2 | room, modal | - |
| `toggleCustomMarker` | createGame | 1217-1243 | 27 | 1 | save, room | - |
| `setMapOpen` | createGame | 1245-1260 | 16 | 6 | frame | - |
| `revealFog` | createGame | 1262-1275 | 14 | 1 | room | - |
| `drawMinimap` | createGame | 1277-1291 | 15 | 1 | room | - |
| `questGlyphs` | createGame | 1293-1298 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1299-1419 | 121 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1421-1484 | 64 | 1 | save, room | - |
| `merchantHere` | createGame | 1486 | 1 | 4 | room | - |
| `merchantBark` | createGame | 1488-1503 | 16 | 1 | room | - |
| `grantVerb` | createGame | 1505-1514 | 10 | 1 | - | - |
| `grantWorldGear` | createGame | 1516-1536 | 21 | 1 | save, room, frame | - |
| `placeRelicPickup` | createGame | 1538-1548 | 11 | 2 | room | - |
| `grantPlacedRelic` | createGame | 1550-1567 | 18 | 2 | room, frame | - |
| `grantRewardItem` | createGame | 1569-1585 | 17 | 2 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `grantSideReward` | createGame | 1587-1595 | 9 | 1 | save | - |
| `advanceSide` | createGame | 1597-1609 | 13 | 5 | save | pk-t111-systems.test.mjs |
| `applyShopEffect` | createGame | 1611-1644 | 34 | 1 | room, frame | - |
| `shopData` | createGame | 1646-1655 | 10 | 2 | save | - |
| `openShop` | createGame | 1656-1664 | 9 | 1 | modal | - |
| `buyFromMerchant` | createGame | 1665-1701 | 37 | 1 | save, frame | - |
| `collectLore` | createGame | 1703-1715 | 13 | 1 | save | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1717-1768 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1770-1796 | 27 | 4 | save, room, modal, frame | pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1798-1941 | 144 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1943-1959 | 17 | 1 | room | - |
| `openSanctuaryModal` | createGame | 1961-1983 | 23 | 1 | modal | - |
| `openShrineModal` | createGame | 1985-2011 | 27 | 1 | save, modal | - |
| `openWellModal` | createGame | 2013-2036 | 24 | 1 | modal | - |
| `pickModal` | createGame | 2038-2125 | 88 | 2 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `finishRun` | createGame | 2127-2184 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 2186-2196 | 11 | 2 | frame | - |
| `beginRun` | createGame | 2198-2377 | 180 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 2379 | 1 | 4 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 2383-2389 | 7 | 2 | save | - |
| `requestStart` | createGame | 2390-2394 | 5 | 2 | - | - |
| `clearRun` | createGame | 2397-2400 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 2402-2442 | 41 | 1 | save, room | - |
| `lastRunSave` | createGame | 2443 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 2444 | 1 | 1 | save | - |
| `writeRun` | createGame | 2445-2464 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 2466 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 2468-2477 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs |
| `titleCase` | createGame | 2479 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 2481-2483 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2490-2504 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 2505-2657 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2659-2715 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2717-2771 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2773-3362 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 3364-3394 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 3396-3407 | 12 | 1 | - | - |
| `sync` | createGame | 3409-3612 | 204 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3614-3619 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3620-3623 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3624-3634 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3635-3644 | 10 | 0 | - | - |
| `lastMs` | createGame | 3646 | 1 | 1 | - | - |
| `frame` | createGame | 3647-3942 | 296 | 0 | room, modal, frame | pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `castGrapple` | createGame | 3944-3995 | 52 | 1 | room, modal | - |
| `castRiposte` | createGame | 3997-4033 | 37 | 1 | room, frame | - |
| `setPaused` | createGame | 4035-4040 | 6 | 12 | - | pk-wire.test.mjs |
| `cycleGrade` | createGame | 4042-4046 | 5 | 2 | - | - |
| `cycleQuality` | createGame | 4048-4051 | 4 | 2 | - | - |
| `setQuality` | createGame | 4053-4056 | 4 | 2 | - | - |
| `setGrade` | createGame | 4058-4063 | 6 | 1 | - | - |
| `setOath` | createGame | 4065-4069 | 5 | 2 | save | - |
| `toggleModifier` | createGame | 4071-4075 | 5 | 1 | save | - |
| `buySkill` | createGame | 4077-4092 | 16 | 1 | frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs |
| `respecSkills` | createGame | 4094-4106 | 13 | 2 | frame | pk-r3-wiring.test.mjs |
| `toggleOption` | createGame | 4108-4113 | 6 | 2 | save | - |
| `setDifficulty` | createGame | 4115-4119 | 5 | 0 | save | - |
| `setTextSpeed` | createGame | 4120-4125 | 6 | 0 | save | - |
| `setDeadzone` | createGame | 4127-4132 | 6 | 1 | save | - |
| `armRebind` | createGame | 4134-4142 | 9 | 1 | save | - |
| `resetBinds` | createGame | 4144-4149 | 6 | 1 | save | pk-settings.test.mjs |
| `closeMap` | createGame | 4151-4154 | 4 | 1 | - | - |
| `setVolume` | createGame | 4156-4161 | 6 | 2 | save | - |
| `setMusicVolume` | createGame | 4163-4168 | 6 | 2 | save | pk-wire.test.mjs |
| `setSfxVolume` | createGame | 4170-4175 | 6 | 2 | save | pk-wire.test.mjs |
| `abandon` | createGame | 4177-4196 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 4198-4238 | 41 | 1 | save, frame | - |
