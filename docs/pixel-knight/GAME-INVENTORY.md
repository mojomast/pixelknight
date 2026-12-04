# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 4535 |
| `createGame` span | 269-4535 |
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
| Non-blank `createGame` lines outside any row (statements, listeners) | 404 |

The total is **351, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 113. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (258 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 119 strong components exceeded 30 rows and were split: one of 232 rows (lowest line 186) split 48 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 17 non-loose clusters, largest 24 rows (cap 30, met), and 219 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (66 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 186 | 1 |
| `SETTINGS_KEY` | module | 192 | 1 |
| `Game` | module | 235-267 | 33 |
| `save` | createGame | 293 | 1 |
| `saveCodex` | createGame | 299-304 | 6 |
| `extra` | createGame | 305 | 1 |
| `saveExtra` | createGame | 311-316 | 6 |
| `saveSettings` | createGame | 330-336 | 7 |
| `dialogue` | createGame | 450-455 | 6 |
| `autoSave` | createGame | 555 | 1 |
| `saveIndicator` | createGame | 556 | 1 |
| `lastFogSave` | createGame | 583 | 1 |
| `saveFog` | createGame | 594-600 | 7 |
| `saveMarkers` | createGame | 601-609 | 9 |
| `settingsMenu` | createGame | 632-645 | 14 |
| `hallEntry` | createGame | 669-670 | 2 |
| `runMods` | createGame | 721 | 1 |
| `codexView` | createGame | 766 | 1 |
| `syncRunStats` | createGame | 768-775 | 8 |
| `checkAchievements` | createGame | 776-787 | 12 |
| `noteCoach` | createGame | 927-932 | 6 |
| `applyQuality` | createGame | 938-952 | 15 |
| `rebuildMarkers` | createGame | 1049-1083 | 35 |
| `toggleCustomMarker` | createGame | 1190-1216 | 27 |
| `questGlyphs` | createGame | 1266-1271 | 6 |
| `tickQuest` | createGame | 1272-1391 | 120 |
| `addStoryToRoom` | createGame | 1393-1456 | 64 |
| `grantWorldGear` | createGame | 1488-1508 | 21 |
| `grantRewardItem` | createGame | 1541-1557 | 17 |
| `grantSideReward` | createGame | 1559-1567 | 9 |
| `advanceSide` | createGame | 1569-1581 | 13 |
| `shopData` | createGame | 1618-1627 | 10 |
| `buyFromMerchant` | createGame | 1637-1673 | 37 |
| `collectLore` | createGame | 1675-1687 | 13 |
| `talkToNpc` | createGame | 1689-1740 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1742-1768 | 27 |
| `enterArea` | createGame | 1770-1914 | 145 |
| `openShrineModal` | createGame | 1958-1984 | 27 |
| `finishRun` | createGame | 2100-2157 | 58 |
| `beginRun` | createGame | 2171-2351 | 181 |
| `loadoutPanel` | createGame | 2357-2363 | 7 |
| `clearRun` | createGame | 2371-2374 | 4 |
| `snapshotRun` | createGame | 2376-2417 | 42 |
| `lastRunSave` | createGame | 2418 | 1 |
| `saveFailureShown` | createGame | 2419 | 1 |
| `writeRun` | createGame | 2420-2439 | 20 |
| `hasSavedRun` | createGame | 2441 | 1 |
| `continueRun` | createGame | 2443-2452 | 10 |
| `saveOnLeave` | createGame | 2456-2458 | 3 |
| `handleEnemyDeath` | createGame | 2634-2690 | 57 |
| `sim` | createGame | 2748-3338 | 591 |
| `sync` | createGame | 3385-3589 | 205 |
| `openAchievements` | createGame | 3597-3600 | 4 |
| `setOath` | createGame | 4056-4060 | 5 |
| `toggleModifier` | createGame | 4062-4066 | 5 |
| `toggleOption` | createGame | 4099-4104 | 6 |
| `setDifficulty` | createGame | 4106-4110 | 5 |
| `setTextSpeed` | createGame | 4111-4116 | 6 |
| `setDeadzone` | createGame | 4118-4123 | 6 |
| `armRebind` | createGame | 4125-4133 | 9 |
| `resetBinds` | createGame | 4135-4140 | 6 |
| `setVolume` | createGame | 4147-4152 | 6 |
| `setMusicVolume` | createGame | 4154-4159 | 6 |
| `setSfxVolume` | createGame | 4161-4166 | 6 |
| `abandon` | createGame | 4168-4187 | 20 |
| `presentEnding` | createGame | 4189-4229 | 41 |

### room (51 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 207-224 | 18 |
| `room` | createGame | 657 | 1 |
| `roomCleared` | createGame | 661 | 1 |
| `roomRewardClaimed` | createGame | 662 | 1 |
| `roomTookDamage` | createGame | 663 | 1 |
| `roomsClearedCount` | createGame | 664 | 1 |
| `hallEntry` | createGame | 669-670 | 2 |
| `noHitRooms` | createGame | 690 | 1 |
| `areaId` | createGame | 692 | 1 |
| `tickAudio` | createGame | 803-823 | 21 |
| `syncBuild` | createGame | 881-892 | 12 |
| `rulesFor` | createGame | 894-904 | 11 |
| `foeScale` | createGame | 906-907 | 2 |
| `buildTitleRoom` | createGame | 964-1005 | 42 |
| `sideQuestAtMarker` | createGame | 1011-1013 | 3 |
| `paintChart` | createGame | 1015-1030 | 16 |
| `currentTravelNode` | createGame | 1114-1116 | 3 |
| `renderTravelPanel` | createGame | 1130-1153 | 24 |
| `travelTo` | createGame | 1155-1188 | 34 |
| `toggleCustomMarker` | createGame | 1190-1216 | 27 |
| `revealFog` | createGame | 1235-1248 | 14 |
| `drawMinimap` | createGame | 1250-1264 | 15 |
| `tickQuest` | createGame | 1272-1391 | 120 |
| `addStoryToRoom` | createGame | 1393-1456 | 64 |
| `merchantHere` | createGame | 1458 | 1 |
| `merchantBark` | createGame | 1460-1475 | 16 |
| `grantWorldGear` | createGame | 1488-1508 | 21 |
| `placeRelicPickup` | createGame | 1510-1520 | 11 |
| `grantPlacedRelic` | createGame | 1522-1539 | 18 |
| `grantRewardItem` | createGame | 1541-1557 | 17 |
| `applyShopEffect` | createGame | 1583-1616 | 34 |
| `talkToNpc` | createGame | 1689-1740 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1742-1768 | 27 |
| `enterArea` | createGame | 1770-1914 | 145 |
| `tryRevive` | createGame | 1916-1932 | 17 |
| `pickModal` | createGame | 2011-2098 | 88 |
| `finishRun` | createGame | 2100-2157 | 58 |
| `beginRun` | createGame | 2171-2351 | 181 |
| `snapshotRun` | createGame | 2376-2417 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2465-2477 | 13 |
| `{onAddWave, isWarded, showWard}` | createGame | 2479-2481 | 3 |
| `damageEnemy` | createGame | 2482-2632 | 151 |
| `handleEnemyDeath` | createGame | 2634-2690 | 57 |
| `applyPlayerHurt` | createGame | 2692-2746 | 55 |
| `sim` | createGame | 2748-3338 | 591 |
| `aimPoint` | createGame | 3340-3370 | 31 |
| `sync` | createGame | 3385-3589 | 205 |
| `frame` | createGame | 3624-3931 | 308 |
| `castGrapple` | createGame | 3933-3984 | 52 |
| `castRiposte` | createGame | 3986-4024 | 39 |
| `abandon` | createGame | 4168-4187 | 20 |

### modal (25 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 195 | 1 |
| `Game` | module | 235-267 | 33 |
| `wellPact` | createGame | 681 | 1 |
| `shrineCd` | createGame | 705 | 1 |
| `modalMode` | createGame | 743 | 1 |
| `sanctuaryOptions` | createGame | 744 | 1 |
| `modalSelected` | createGame | 745 | 1 |
| `rebuildMarkers` | createGame | 1049-1083 | 35 |
| `renderTravelPanel` | createGame | 1130-1153 | 24 |
| `travelTo` | createGame | 1155-1188 | 34 |
| `tickQuest` | createGame | 1272-1391 | 120 |
| `openShop` | createGame | 1628-1636 | 9 |
| `talkToNpc` | createGame | 1689-1740 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1742-1768 | 27 |
| `enterArea` | createGame | 1770-1914 | 145 |
| `openSanctuaryModal` | createGame | 1934-1956 | 23 |
| `openShrineModal` | createGame | 1958-1984 | 27 |
| `openWellModal` | createGame | 1986-2009 | 24 |
| `pickModal` | createGame | 2011-2098 | 88 |
| `beginRun` | createGame | 2171-2351 | 181 |
| `sim` | createGame | 2748-3338 | 591 |
| `sync` | createGame | 3385-3589 | 205 |
| `frame` | createGame | 3624-3931 | 308 |
| `castGrapple` | createGame | 3933-3984 | 52 |
| `abandon` | createGame | 4168-4187 | 20 |

### frame (36 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 235-267 | 33 |
| `createGame` | module | 269-4535 | 4267 |
| `renderer` | createGame | 277 | 1 |
| `isWebGPU` | createGame | 287 | 1 |
| `particles` | createGame | 400 | 1 |
| `post` | createGame | 542 | 1 |
| `paused` | createGame | 683-684 | 2 |
| `syncRunStats` | createGame | 768-775 | 8 |
| `checkAchievements` | createGame | 776-787 | 12 |
| `journalData` | createGame | 788-801 | 14 |
| `tickAudio` | createGame | 803-823 | 21 |
| `syncBuild` | createGame | 881-892 | 12 |
| `applyQuality` | createGame | 938-952 | 15 |
| `renderTravelPanel` | createGame | 1130-1153 | 24 |
| `setMapOpen` | createGame | 1218-1233 | 16 |
| `questGlyphs` | createGame | 1266-1271 | 6 |
| `tickQuest` | createGame | 1272-1391 | 120 |
| `grantWorldGear` | createGame | 1488-1508 | 21 |
| `grantPlacedRelic` | createGame | 1522-1539 | 18 |
| `grantRewardItem` | createGame | 1541-1557 | 17 |
| `applyShopEffect` | createGame | 1583-1616 | 34 |
| `buyFromMerchant` | createGame | 1637-1673 | 37 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1742-1768 | 27 |
| `pickModal` | createGame | 2011-2098 | 88 |
| `finishRun` | createGame | 2100-2157 | 58 |
| `coachGlyphs` | createGame | 2159-2169 | 11 |
| `beginRun` | createGame | 2171-2351 | 181 |
| `applyPlayerHurt` | createGame | 2692-2746 | 55 |
| `sim` | createGame | 2748-3338 | 591 |
| `aimPoint` | createGame | 3340-3370 | 31 |
| `sync` | createGame | 3385-3589 | 205 |
| `frame` | createGame | 3624-3931 | 308 |
| `castRiposte` | createGame | 3986-4024 | 39 |
| `buySkill` | createGame | 4068-4083 | 16 |
| `respecSkills` | createGame | 4085-4097 | 13 |
| `presentEnding` | createGame | 4189-4229 | 41 |

## Clusters

22 clusters (17 non-loose, 5 loose); largest cluster 156 rows (largest non-loose 24); 351 of 351 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 13 | 186-4116 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `trackScreen`, `codexView`, `questGlyphs`, `grantSideReward`, `openJournal`, `openAchievements`, `setDifficulty`, `setTextSpeed` | `audio`, `journal`, `shop`, `meta`, `journalData`, `promptGlyph`, `gainShards`, `grantRewardItem`, `setPaused` |
| cluster-02 (settings-*) | 8 | 192-4140 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `applySettingsLive`, `promptGlyph`, `armRebind`, `resetBinds` | `input`, `opts`, `player`, `audio`, `damageNumbers`, `damagePalette`, `setVolume`, `setMusicVolume`, `setSfxVolume` |
| cluster-03 (fog-*) | 6 | 193-1103 | `FOG_KEY`, `fog`, `mapCellViews`, `minimapState`, `saveFog`, `refreshMinimapCells` | `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `player`, `visited`, `questTarget` |
| cluster-04 (save-*) | 15 | 194-1581 | `MARKER_KEY`, `extra`, `saveExtra`, `markers`, `saveMarkers`, `runShards`, `areaId`, `sideHudDirty`, `gainShards`, `sideQuestAtMarker`, `refreshMinimapMarkers`, `currentTravelNode`, `toggleCustomMarker`, `merchantHere`, `advanceSide` | `audio`, `ALL_AREA_IDS`, `input`, `minimap`, `showMapStatus` |
| cluster-05 (checkpoint-*) | 4 | 195-1932 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 24 | 207-4066 | `E2EState`, `oathId`, `modifiers`, `npcMarkers`, `room`, `roomCleared`, `roomRewardClaimed`, `entryDir`, `elapsed`, `runStats`, `arena`, `journalData`, `rulesFor`, `foeScale`, `healAmount`, `merchantBark`, `lastRunSave`, `saveFailureShown`, `writeRun`, `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` +4 more | `runMods`, `setup`, `player`, `input`, `audio`, `verbs`, `FAILED_TEXT`, `FOE_NAMES`, `meta`, `saveCodex`, `saveExtra`, `scene` +14 more |
| cluster-07 (set-*) | 23 | 276-4145 | `viewport`, `camera`, `ownedRelics`, `buildStats`, `player`, `gearMarkers`, `minimap`, `started`, `runOver`, `riposteGauge`, `paused`, `mapOpen`, `silenceT`, `projectToScreen`, `gainFocus`, `setMapOpen`, `grantWorldGear`, `continueRun`, `saveOnLeave`, `openMapFromPause` +3 more | `audio`, `meta`, `syncBuild`, `opts`, `particles`, `playerRig`, `projVec`, `FOCUS_MAX`, `floatAt`, `pushTags`, `mapTravelEl`, `rebuildMarkers` +6 more |
| cluster-08 (backend-*) | 2 | 287-288 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (dialogue-*) | 4 | 533-758 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-10 (cycle-*) | 7 | 543-4054 | `grade`, `quality`, `applyQuality`, `cycleGrade`, `cycleQuality`, `setQuality`, `setGrade` | `post`, `GRADES`, `QUALITIES`, `opts`, `renderer`, `sun`, `particles` |
| cluster-11 (paint-*) | 2 | 592-1128 | `travelSelected`, `paintTravelSelection` | `mapTravelList` |
| cluster-12 (current-*) | 2 | 655-656 | `currentSeed`, `rng` | - |
| cluster-13 (quest-*) | 2 | 660-1010 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-14 (combo-*) | 7 | 667-874 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-15 (curse-*) | 9 | 678-2009 | `curse`, `boonName`, `curseName`, `wellPact`, `modalMode`, `sanctuaryOptions`, `modalSelected`, `openShrineModal`, `openWellModal` | `meta` |
| cluster-16 (coach-*) | 2 | 686-932 | `coachStep`, `noteCoach` | - |
| cluster-17 (add-*) | 2 | 716-936 | `trauma`, `addShake` | - |
| cluster-18 (loose (save)) | 34 | 235-4229 | `Game`, `autoSave`, `saveIndicator`, `lastFogSave`, `settingsMenu`, `runMods`, `syncRunStats`, `checkAchievements`, `rebuildMarkers`, `tickQuest`, `addStoryToRoom`, `grantRewardItem`, `shopData`, `buyFromMerchant`, `collectLore`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun` +14 more | `audio`, `meta`, `save`, `player`, `extra`, `opts`, `room`, `runOver`, `saveCodex`, `runStats`, `saveExtra`, `started` +228 more |
| cluster-19 (loose (room)) | 20 | 663-4024 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `buildTitleRoom`, `paintChart`, `renderTravelPanel`, `travelTo`, `revealFog`, `drawMinimap`, `placeRelicPickup`, `grantPlacedRelic`, `applyShopEffect`, `pickModal`, `damageEnemy`, `applyPlayerHurt`, `frame`, `castGrapple`, `castRiposte` | `player`, `room`, `audio`, `floatAt`, `particles`, `buildStats`, `areaId`, `opts`, `extra`, `input`, `hitstop`, `meta` +134 more |
| cluster-20 (loose (modal)) | 3 | 705-1956 | `shrineCd`, `openShop`, `openSanctuaryModal` | `modalMode`, `extra`, `oathId`, `audio`, `shop`, `shopGreeting`, `started`, `runOver`, `runElapsed`, `sanctuaryOptions`, `modalSelected`, `runShardMult` +4 more |
| cluster-21 (loose (frame)) | 6 | 269-4535 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs`, `buySkill` | `scene`, `Game`, `forceGl`, `isWebGPU`, `meta`, `opts`, `oathId`, `camera`, `buildStats`, `player`, `input`, `audio` +3 more |
| cluster-22 (loose (none)) | 156 | 183-3623 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts` +136 more | `started`, `oathId`, `modifiers`, `player`, `paused`, `mapOpen`, `setPaused`, `particles`, `buildStats`, `dialogue`, `E2EState`, `settings` +11 more |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 183 | 1 | 2 | - | - |
| `QUALITIES` | module | 184 | 1 | 2 | - | - |
| `BLOCKED_TEXT` | module | 185 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 186 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 187 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 188-190 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 191 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 192 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 193 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 194 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 195 | 1 | 2 | modal | - |
| `MAP_MIN_X` | module | 196 | 1 | 1 | - | - |
| `MAP_MAX_X` | module | 197 | 1 | 1 | - | - |
| `MAP_MIN_Z` | module | 198 | 1 | 1 | - | - |
| `MAP_MAX_Z` | module | 199 | 1 | 1 | - | - |
| `NO_DAMAGE` | module | 200 | 1 | 1 | - | - |
| `GameOpts` | module | 202-205 | 4 | 1 | - | - |
| `E2EState` | module | 207-224 | 18 | 1 | room | - |
| `E2EHook` | module | 226-233 | 8 | 0 | - | - |
| `Game` | module | 235-267 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 269-4535 | 4267 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 270 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 271 | 1 | 0 | - | - |
| `weight` | createGame | 274 | 1 | 1 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 275 | 1 | 1 | - | - |
| `viewport` | createGame | 276 | 1 | 6 | - | pk-115-clock.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs |
| `renderer` | createGame | 277 | 1 | 4 | frame | pk-120-machine-class.test.mjs, pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 287 | 1 | 2 | frame | - |
| `backend` | createGame | 288 | 1 | 2 | - | pk-120-machine-class.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 291 | 1 | 25 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 293 | 1 | 22 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 299-304 | 6 | 12 | save | - |
| `extra` | createGame | 305 | 1 | 19 | save | pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 311-316 | 6 | 9 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 317 | 1 | 1 | - | - |
| `opts` | createGame | 318-322 | 5 | 21 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 323 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 330-336 | 7 | 1 | save | - |
| `setup` | createGame | 337 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 338 | 1 | 14 | - | - |
| `modifiers` | createGame | 339 | 1 | 12 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 341 | 1 | 10 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 345 | 1 | 5 | - | pk-133-exit-indicator.test.mjs, pk-dress.test.mjs |
| `hemi` | createGame | 348 | 1 | 2 | - | - |
| `sun` | createGame | 351 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 362 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 366-372 | 7 | 2 | - | - |
| `ridge` | createGame | 373 | 1 | 1 | - | - |
| `moonMat` | createGame | 376-381 | 6 | 1 | - | - |
| `moon` | createGame | 382 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 385-392 | 8 | 2 | - | - |
| `mist` | createGame | 393 | 1 | 1 | - | - |
| `bank` | createGame | 398 | 1 | 16 | - | pk-d86-persistent-gear.test.mjs, pk-t111-systems.test.mjs |
| `particles` | createGame | 400 | 1 | 17 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 404 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 407 | 1 | 3 | - | - |
| `dusts` | createGame | 408 | 1 | 3 | - | - |
| `impacts` | createGame | 409 | 1 | 3 | - | - |
| `sparks` | createGame | 410 | 1 | 2 | - | - |
| `smokes` | createGame | 411 | 1 | 3 | - | - |
| `bolts` | createGame | 412 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 413 | 1 | 3 | - | - |
| `heals` | createGame | 414 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 415 | 1 | 2 | - | - |
| `bossRing` | createGame | 418 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 421 | 1 | 10 | - | pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs |
| `buildStats` | createGame | 422 | 1 | 20 | - | - |
| `playerRig` | createGame | 424-427 | 4 | 1 | - | - |
| `player` | createGame | 429 | 1 | 36 | - | pk-131-sanctum-len.test.mjs, pk-140-sanctum-phases.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 432 | 1 | 16 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 435 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 439 | 1 | 42 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 444-449 | 6 | 1 | - | - |
| `dialogue` | createGame | 450-455 | 6 | 10 | save | pk-135-hud-caps.test.mjs, pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 456 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 457-459 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 460 | 1 | 2 | - | - |
| `shop` | createGame | 461-467 | 7 | 10 | - | pk-135-hud-caps.test.mjs, pk-c81-first-chapter.test.mjs, pk-d86-persistent-gear.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 468 | 1 | 3 | - | - |
| `lastShopBuyAt` | createGame | 469 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 470 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 471 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 472-478 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 479-485 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 486-491 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 492 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 493 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 494 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 495 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 496 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 497-502 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 503 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 504-509 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 512 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 513 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 514 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 515-522 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 530 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 531 | 1 | 4 | - | - |
| `dialogueJobs` | createGame | 532 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 533 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 534 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 535 | 1 | 1 | - | - |
| `activeScreen` | createGame | 536 | 1 | 6 | - | - |
| `raycaster` | createGame | 538 | 1 | 1 | - | - |
| `ndc` | createGame | 539 | 1 | 1 | - | - |
| `projVec` | createGame | 540 | 1 | 1 | - | - |
| `post` | createGame | 542 | 1 | 5 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 543 | 1 | 5 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 544 | 1 | 7 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 547 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 548 | 1 | 1 | - | - |
| `damagePalette` | createGame | 549-554 | 6 | 2 | - | - |
| `autoSave` | createGame | 555 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 556 | 1 | 1 | save | - |
| `minimap` | createGame | 557 | 1 | 4 | - | pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 558 | 1 | 6 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 567 | 1 | 5 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-coverage.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `mapCellViews` | createGame | 573 | 1 | 2 | - | - |
| `minimapState` | createGame | 574-579 | 6 | 2 | - | - |
| `lastFogArea` | createGame | 580 | 1 | 2 | - | - |
| `lastFogCX` | createGame | 581 | 1 | 1 | - | - |
| `lastFogCZ` | createGame | 582 | 1 | 1 | - | - |
| `lastFogSave` | createGame | 583 | 1 | 1 | save | - |
| `fogDirty` | createGame | 584 | 1 | 3 | - | - |
| `lastMapDraw` | createGame | 585 | 1 | 1 | - | - |
| `chartDirty` | createGame | 586 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 587 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 588 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 589 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 590 | 1 | 1 | - | - |
| `travelOptions` | createGame | 591 | 1 | 2 | - | - |
| `travelSelected` | createGame | 592 | 1 | 3 | - | - |
| `saveFog` | createGame | 594-600 | 7 | 1 | save | - |
| `saveMarkers` | createGame | 601-609 | 9 | 2 | save | - |
| `applySettingsLive` | createGame | 610-630 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 632-645 | 14 | 3 | save | - |
| `currentSeed` | createGame | 655 | 1 | 4 | - | - |
| `rng` | createGame | 656 | 1 | 4 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `room` | createGame | 657 | 1 | 26 | room | pk-131-sanctum-len.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 658 | 1 | 19 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 659 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 660 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 661 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs |
| `roomRewardClaimed` | createGame | 662 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 663 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 664 | 1 | 5 | room | - |
| `killsCount` | createGame | 665 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 666 | 1 | 2 | - | - |
| `score` | createGame | 667 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 668 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 669-670 | 2 | 2 | save, room | - |
| `hallRng` | createGame | 671 | 1 | 2 | - | - |
| `combo` | createGame | 672 | 1 | 6 | - | - |
| `maxCombo` | createGame | 673 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 674 | 1 | 5 | - | - |
| `runElapsed` | createGame | 675 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 676 | 1 | 3 | - | - |
| `boon` | createGame | 677 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 678 | 1 | 5 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 679 | 1 | 5 | - | - |
| `curseName` | createGame | 680 | 1 | 5 | - | - |
| `wellPact` | createGame | 681 | 1 | 4 | modal | - |
| `riposteGauge` | createGame | 682 | 1 | 6 | - | - |
| `paused` | createGame | 683-684 | 2 | 14 | frame | - |
| `travelFade` | createGame | 685 | 1 | 2 | - | - |
| `coachStep` | createGame | 686 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 687 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 688 | 1 | 4 | - | - |
| `damageTaken` | createGame | 689 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 690 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 691 | 1 | 3 | - | - |
| `areaId` | createGame | 692 | 1 | 18 | room | pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 693 | 1 | 7 | - | - |
| `visited` | createGame | 694 | 1 | 11 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 695 | 1 | 9 | - | pk-131-sanctum-len.test.mjs, pk-140-sanctum-phases.test.mjs, pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 696 | 1 | 13 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 697 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 698 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 699 | 1 | 3 | - | - |
| `linkOpen` | createGame | 700 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 701 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 702 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 703 | 1 | 12 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 704 | 1 | 3 | - | - |
| `shrineCd` | createGame | 705 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 706 | 1 | 2 | - | - |
| `seenFoes` | createGame | 707 | 1 | 2 | - | - |
| `pendingTips` | createGame | 708 | 1 | 2 | - | - |
| `tipDelay` | createGame | 709 | 1 | 2 | - | - |
| `reachProblems` | createGame | 710 | 1 | 0 | - | - |
| `questShown` | createGame | 711 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 712 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 713 | 1 | 4 | - | - |
| `hitstop` | createGame | 714 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 715 | 1 | 5 | - | - |
| `trauma` | createGame | 716 | 1 | 3 | - | - |
| `acc` | createGame | 717 | 1 | 1 | - | - |
| `elapsed` | createGame | 718 | 1 | 10 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 719 | 1 | 1 | - | - |
| `runStats` | createGame | 720 | 1 | 11 | - | - |
| `runMods` | createGame | 721 | 1 | 6 | save | - |
| `damageFraction` | createGame | 722 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 723 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 724 | 1 | 3 | - | - |
| `endingRequested` | createGame | 725 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 726 | 1 | 3 | - | - |
| `endingReached` | createGame | 727 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 728 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 729 | 1 | 3 | - | - |
| `newAchievements` | createGame | 730 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 731 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 732 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 733 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 734 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 735 | 1 | 4 | - | - |
| `arena` | createGame | 736 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 737 | 1 | 2 | - | - |
| `arenaPending` | createGame | 738 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 739 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 740 | 1 | 2 | - | - |
| `modalMode` | createGame | 743 | 1 | 14 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 744 | 1 | 4 | modal | - |
| `modalSelected` | createGame | 745 | 1 | 4 | modal | - |
| `focus` | createGame | 747 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 748 | 1 | 3 | - | pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 750-758 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 759-765 | 7 | 3 | - | - |
| `codexView` | createGame | 766 | 1 | 2 | save | - |
| `codexTotals` | createGame | 767 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 768-775 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 776-787 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 788-801 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 803-823 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 825-833 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 835-840 | 6 | 3 | - | - |
| `floatAt` | createGame | 842-858 | 17 | 15 | - | - |
| `comboMult` | createGame | 860 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 862 | 1 | 5 | - | - |
| `runShardMult` | createGame | 863 | 1 | 5 | - | - |
| `gainShards` | createGame | 864-867 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 869-874 | 6 | 3 | - | - |
| `gainFocus` | createGame | 876-879 | 4 | 4 | - | - |
| `syncBuild` | createGame | 881-892 | 12 | 8 | room, frame | - |
| `rulesFor` | createGame | 894-904 | 11 | 1 | room | - |
| `foeScale` | createGame | 906-907 | 2 | 5 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 908 | 1 | 4 | - | - |
| `pushTags` | createGame | 910-925 | 16 | 8 | - | - |
| `noteCoach` | createGame | 927-932 | 6 | 4 | save | - |
| `addShake` | createGame | 934-936 | 3 | 5 | - | - |
| `applyQuality` | createGame | 938-952 | 15 | 2 | save, frame | - |
| `resetBursts` | createGame | 954-962 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 964-1005 | 42 | 1 | room | - |
| `questTarget` | createGame | 1007-1010 | 4 | 3 | - | - |
| `sideQuestAtMarker` | createGame | 1011-1013 | 3 | 1 | room | - |
| `paintChart` | createGame | 1015-1030 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1032 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1034 | 1 | 4 | - | - |
| `mapTravelList` | createGame | 1035 | 1 | 2 | - | - |
| `mapStatusEl` | createGame | 1036 | 1 | 1 | - | - |
| `refreshMinimapMarkers` | createGame | 1038-1047 | 10 | 2 | - | - |
| `rebuildMarkers` | createGame | 1049-1083 | 35 | 2 | save, modal | - |
| `refreshMinimapCells` | createGame | 1085-1103 | 19 | 1 | - | - |
| `placeMapTravel` | createGame | 1105-1112 | 8 | 1 | - | - |
| `currentTravelNode` | createGame | 1114-1116 | 3 | 2 | room | - |
| `showMapStatus` | createGame | 1118-1120 | 3 | 4 | - | - |
| `paintTravelSelection` | createGame | 1122-1128 | 7 | 1 | - | - |
| `renderTravelPanel` | createGame | 1130-1153 | 24 | 1 | room, modal, frame | - |
| `travelTo` | createGame | 1155-1188 | 34 | 2 | room, modal | - |
| `toggleCustomMarker` | createGame | 1190-1216 | 27 | 1 | save, room | - |
| `setMapOpen` | createGame | 1218-1233 | 16 | 6 | frame | - |
| `revealFog` | createGame | 1235-1248 | 14 | 1 | room | - |
| `drawMinimap` | createGame | 1250-1264 | 15 | 1 | room | - |
| `questGlyphs` | createGame | 1266-1271 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1272-1391 | 120 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1393-1456 | 64 | 1 | save, room | - |
| `merchantHere` | createGame | 1458 | 1 | 4 | room | - |
| `merchantBark` | createGame | 1460-1475 | 16 | 1 | room | - |
| `grantVerb` | createGame | 1477-1486 | 10 | 1 | - | - |
| `grantWorldGear` | createGame | 1488-1508 | 21 | 1 | save, room, frame | - |
| `placeRelicPickup` | createGame | 1510-1520 | 11 | 2 | room | - |
| `grantPlacedRelic` | createGame | 1522-1539 | 18 | 2 | room, frame | - |
| `grantRewardItem` | createGame | 1541-1557 | 17 | 2 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `grantSideReward` | createGame | 1559-1567 | 9 | 1 | save | - |
| `advanceSide` | createGame | 1569-1581 | 13 | 5 | save | pk-t111-systems.test.mjs |
| `applyShopEffect` | createGame | 1583-1616 | 34 | 1 | room, frame | - |
| `shopData` | createGame | 1618-1627 | 10 | 2 | save | - |
| `openShop` | createGame | 1628-1636 | 9 | 1 | modal | - |
| `buyFromMerchant` | createGame | 1637-1673 | 37 | 1 | save, frame | - |
| `collectLore` | createGame | 1675-1687 | 13 | 1 | save | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1689-1740 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1742-1768 | 27 | 4 | save, room, modal, frame | pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1770-1914 | 145 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1916-1932 | 17 | 1 | room | - |
| `openSanctuaryModal` | createGame | 1934-1956 | 23 | 1 | modal | - |
| `openShrineModal` | createGame | 1958-1984 | 27 | 1 | save, modal | - |
| `openWellModal` | createGame | 1986-2009 | 24 | 1 | modal | - |
| `pickModal` | createGame | 2011-2098 | 88 | 2 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `finishRun` | createGame | 2100-2157 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 2159-2169 | 11 | 2 | frame | - |
| `beginRun` | createGame | 2171-2351 | 181 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 2353 | 1 | 4 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 2357-2363 | 7 | 2 | save | - |
| `requestStart` | createGame | 2364-2368 | 5 | 2 | - | - |
| `clearRun` | createGame | 2371-2374 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 2376-2417 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 2418 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 2419 | 1 | 1 | save | - |
| `writeRun` | createGame | 2420-2439 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 2441 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 2443-2452 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 2454 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 2456-2458 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2465-2477 | 13 | 2 | room | pk-t111-systems.test.mjs |
| `{onAddWave, isWarded, showWard}` | createGame | 2479-2481 | 3 | 3 | room | - |
| `damageEnemy` | createGame | 2482-2632 | 151 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2634-2690 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2692-2746 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2748-3338 | 591 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 3340-3370 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 3372-3383 | 12 | 1 | - | - |
| `sync` | createGame | 3385-3589 | 205 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3591-3596 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3597-3600 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3601-3611 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3612-3621 | 10 | 0 | - | - |
| `lastMs` | createGame | 3623 | 1 | 2 | - | - |
| `frame` | createGame | 3624-3931 | 308 | 1 | room, modal, frame | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-127-sanctum-adds.test.mjs, pk-140-sanctum-phases.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `castGrapple` | createGame | 3933-3984 | 52 | 1 | room, modal | - |
| `castRiposte` | createGame | 3986-4024 | 39 | 1 | room, frame | - |
| `setPaused` | createGame | 4026-4031 | 6 | 12 | - | pk-wire.test.mjs |
| `cycleGrade` | createGame | 4033-4037 | 5 | 2 | - | - |
| `cycleQuality` | createGame | 4039-4042 | 4 | 2 | - | - |
| `setQuality` | createGame | 4044-4047 | 4 | 2 | - | - |
| `setGrade` | createGame | 4049-4054 | 6 | 1 | - | - |
| `setOath` | createGame | 4056-4060 | 5 | 2 | save | - |
| `toggleModifier` | createGame | 4062-4066 | 5 | 1 | save | - |
| `buySkill` | createGame | 4068-4083 | 16 | 1 | frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs |
| `respecSkills` | createGame | 4085-4097 | 13 | 2 | frame | pk-r3-wiring.test.mjs |
| `toggleOption` | createGame | 4099-4104 | 6 | 2 | save | - |
| `setDifficulty` | createGame | 4106-4110 | 5 | 0 | save | - |
| `setTextSpeed` | createGame | 4111-4116 | 6 | 0 | save | - |
| `setDeadzone` | createGame | 4118-4123 | 6 | 1 | save | - |
| `armRebind` | createGame | 4125-4133 | 9 | 1 | save | - |
| `resetBinds` | createGame | 4135-4140 | 6 | 1 | save | pk-settings.test.mjs |
| `closeMap` | createGame | 4142-4145 | 4 | 1 | - | - |
| `setVolume` | createGame | 4147-4152 | 6 | 2 | save | - |
| `setMusicVolume` | createGame | 4154-4159 | 6 | 2 | save | pk-wire.test.mjs |
| `setSfxVolume` | createGame | 4161-4166 | 6 | 2 | save | pk-wire.test.mjs |
| `abandon` | createGame | 4168-4187 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 4189-4229 | 41 | 1 | save, frame | - |
