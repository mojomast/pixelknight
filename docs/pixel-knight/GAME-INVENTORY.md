# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 4516 |
| `createGame` span | 256-4516 |
| **Total rows** | **346** |
| Card's figure | 238 |
| Difference from card | +108 |
| Module-level rows | 21 |
| Inside `createGame` | 325 |
| Kind `const` | 231 |
| Kind `function` | 1 |
| Kind `let` | 110 |
| Kind `type` | 4 |
| Mutable `let` | 110 |
| `const` function expressions (approximate regex) | 113 |
| Nested (4+ space) `const`/`let` lines, excluded | 370 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 400 |

The total is **346, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 110. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (239 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 121 strong components exceeded 30 rows and were split: one of 225 rows (lowest line 175) split 47 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 17 non-loose clusters, largest 28 rows (cap 30, met), and 217 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (64 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 175 | 1 |
| `SETTINGS_KEY` | module | 181 | 1 |
| `Game` | module | 224-254 | 31 |
| `save` | createGame | 279 | 1 |
| `saveCodex` | createGame | 285-290 | 6 |
| `extra` | createGame | 291 | 1 |
| `saveExtra` | createGame | 297-302 | 6 |
| `saveSettings` | createGame | 316-322 | 7 |
| `dialogue` | createGame | 436-441 | 6 |
| `autoSave` | createGame | 541 | 1 |
| `saveIndicator` | createGame | 542 | 1 |
| `lastFogSave` | createGame | 569 | 1 |
| `saveFog` | createGame | 580-586 | 7 |
| `saveMarkers` | createGame | 587-595 | 9 |
| `settingsMenu` | createGame | 618-631 | 14 |
| `runMods` | createGame | 703 | 1 |
| `codexView` | createGame | 748-758 | 11 |
| `syncRunStats` | createGame | 764-771 | 8 |
| `checkAchievements` | createGame | 772-783 | 12 |
| `noteCoach` | createGame | 924-929 | 6 |
| `applyQuality` | createGame | 935-949 | 15 |
| `rebuildMarkers` | createGame | 1046-1080 | 35 |
| `toggleCustomMarker` | createGame | 1211-1237 | 27 |
| `questGlyphs` | createGame | 1287-1292 | 6 |
| `tickQuest` | createGame | 1293-1413 | 121 |
| `addStoryToRoom` | createGame | 1415-1478 | 64 |
| `grantWorldGear` | createGame | 1510-1530 | 21 |
| `grantRewardItem` | createGame | 1563-1579 | 17 |
| `grantSideReward` | createGame | 1581-1589 | 9 |
| `advanceSide` | createGame | 1591-1603 | 13 |
| `shopData` | createGame | 1640-1649 | 10 |
| `buyFromMerchant` | createGame | 1659-1695 | 37 |
| `collectLore` | createGame | 1697-1709 | 13 |
| `talkToNpc` | createGame | 1711-1762 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1764-1790 | 27 |
| `enterArea` | createGame | 1792-1935 | 144 |
| `openShrineModal` | createGame | 1979-2005 | 27 |
| `finishRun` | createGame | 2121-2178 | 58 |
| `beginRun` | createGame | 2192-2371 | 180 |
| `clearRun` | createGame | 2376-2379 | 4 |
| `snapshotRun` | createGame | 2381-2421 | 41 |
| `lastRunSave` | createGame | 2422 | 1 |
| `saveFailureShown` | createGame | 2423 | 1 |
| `writeRun` | createGame | 2424-2443 | 20 |
| `hasSavedRun` | createGame | 2445 | 1 |
| `continueRun` | createGame | 2447-2456 | 10 |
| `saveOnLeave` | createGame | 2460-2462 | 3 |
| `handleEnemyDeath` | createGame | 2638-2694 | 57 |
| `sim` | createGame | 2752-3341 | 590 |
| `sync` | createGame | 3388-3591 | 204 |
| `openAchievements` | createGame | 3599-3602 | 4 |
| `setOath` | createGame | 4039-4043 | 5 |
| `toggleModifier` | createGame | 4045-4049 | 5 |
| `toggleOption` | createGame | 4082-4087 | 6 |
| `setDifficulty` | createGame | 4089-4093 | 5 |
| `setTextSpeed` | createGame | 4094-4099 | 6 |
| `setDeadzone` | createGame | 4101-4106 | 6 |
| `armRebind` | createGame | 4108-4116 | 9 |
| `resetBinds` | createGame | 4118-4123 | 6 |
| `setVolume` | createGame | 4130-4135 | 6 |
| `setMusicVolume` | createGame | 4137-4142 | 6 |
| `setSfxVolume` | createGame | 4144-4149 | 6 |
| `abandon` | createGame | 4151-4170 | 20 |
| `presentEnding` | createGame | 4172-4212 | 41 |

### room (49 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 196-213 | 18 |
| `room` | createGame | 643 | 1 |
| `roomCleared` | createGame | 647 | 1 |
| `roomRewardClaimed` | createGame | 648 | 1 |
| `roomTookDamage` | createGame | 649 | 1 |
| `roomsClearedCount` | createGame | 650 | 1 |
| `noHitRooms` | createGame | 672 | 1 |
| `areaId` | createGame | 674 | 1 |
| `tickAudio` | createGame | 799-819 | 21 |
| `syncBuild` | createGame | 878-889 | 12 |
| `rulesFor` | createGame | 891-901 | 11 |
| `foeScale` | createGame | 903-904 | 2 |
| `buildTitleRoom` | createGame | 961-1002 | 42 |
| `sideQuestAtMarker` | createGame | 1008-1010 | 3 |
| `paintChart` | createGame | 1012-1027 | 16 |
| `currentTravelNode` | createGame | 1125-1127 | 3 |
| `renderTravelPanel` | createGame | 1141-1164 | 24 |
| `travelTo` | createGame | 1166-1209 | 44 |
| `toggleCustomMarker` | createGame | 1211-1237 | 27 |
| `revealFog` | createGame | 1256-1269 | 14 |
| `drawMinimap` | createGame | 1271-1285 | 15 |
| `tickQuest` | createGame | 1293-1413 | 121 |
| `addStoryToRoom` | createGame | 1415-1478 | 64 |
| `merchantHere` | createGame | 1480 | 1 |
| `merchantBark` | createGame | 1482-1497 | 16 |
| `grantWorldGear` | createGame | 1510-1530 | 21 |
| `placeRelicPickup` | createGame | 1532-1542 | 11 |
| `grantPlacedRelic` | createGame | 1544-1561 | 18 |
| `grantRewardItem` | createGame | 1563-1579 | 17 |
| `applyShopEffect` | createGame | 1605-1638 | 34 |
| `talkToNpc` | createGame | 1711-1762 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1764-1790 | 27 |
| `enterArea` | createGame | 1792-1935 | 144 |
| `tryRevive` | createGame | 1937-1953 | 17 |
| `pickModal` | createGame | 2032-2119 | 88 |
| `finishRun` | createGame | 2121-2178 | 58 |
| `beginRun` | createGame | 2192-2371 | 180 |
| `snapshotRun` | createGame | 2381-2421 | 41 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2469-2483 | 15 |
| `damageEnemy` | createGame | 2484-2636 | 153 |
| `handleEnemyDeath` | createGame | 2638-2694 | 57 |
| `applyPlayerHurt` | createGame | 2696-2750 | 55 |
| `sim` | createGame | 2752-3341 | 590 |
| `aimPoint` | createGame | 3343-3373 | 31 |
| `sync` | createGame | 3388-3591 | 204 |
| `frame` | createGame | 3626-3916 | 291 |
| `castGrapple` | createGame | 3918-3969 | 52 |
| `castRiposte` | createGame | 3971-4007 | 37 |
| `abandon` | createGame | 4151-4170 | 20 |

### modal (25 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 184 | 1 |
| `Game` | module | 224-254 | 31 |
| `wellPact` | createGame | 665 | 1 |
| `shrineCd` | createGame | 687 | 1 |
| `modalMode` | createGame | 725 | 1 |
| `sanctuaryOptions` | createGame | 726 | 1 |
| `modalSelected` | createGame | 727 | 1 |
| `rebuildMarkers` | createGame | 1046-1080 | 35 |
| `renderTravelPanel` | createGame | 1141-1164 | 24 |
| `travelTo` | createGame | 1166-1209 | 44 |
| `tickQuest` | createGame | 1293-1413 | 121 |
| `openShop` | createGame | 1650-1658 | 9 |
| `talkToNpc` | createGame | 1711-1762 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1764-1790 | 27 |
| `enterArea` | createGame | 1792-1935 | 144 |
| `openSanctuaryModal` | createGame | 1955-1977 | 23 |
| `openShrineModal` | createGame | 1979-2005 | 27 |
| `openWellModal` | createGame | 2007-2030 | 24 |
| `pickModal` | createGame | 2032-2119 | 88 |
| `beginRun` | createGame | 2192-2371 | 180 |
| `sim` | createGame | 2752-3341 | 590 |
| `sync` | createGame | 3388-3591 | 204 |
| `frame` | createGame | 3626-3916 | 291 |
| `castGrapple` | createGame | 3918-3969 | 52 |
| `abandon` | createGame | 4151-4170 | 20 |

### frame (35 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 224-254 | 31 |
| `createGame` | module | 256-4516 | 4261 |
| `renderer` | createGame | 263 | 1 |
| `isWebGPU` | createGame | 273 | 1 |
| `particles` | createGame | 386 | 1 |
| `post` | createGame | 528 | 1 |
| `syncRunStats` | createGame | 764-771 | 8 |
| `checkAchievements` | createGame | 772-783 | 12 |
| `journalData` | createGame | 784-797 | 14 |
| `tickAudio` | createGame | 799-819 | 21 |
| `syncBuild` | createGame | 878-889 | 12 |
| `applyQuality` | createGame | 935-949 | 15 |
| `renderTravelPanel` | createGame | 1141-1164 | 24 |
| `setMapOpen` | createGame | 1239-1254 | 16 |
| `questGlyphs` | createGame | 1287-1292 | 6 |
| `tickQuest` | createGame | 1293-1413 | 121 |
| `grantWorldGear` | createGame | 1510-1530 | 21 |
| `grantPlacedRelic` | createGame | 1544-1561 | 18 |
| `grantRewardItem` | createGame | 1563-1579 | 17 |
| `applyShopEffect` | createGame | 1605-1638 | 34 |
| `buyFromMerchant` | createGame | 1659-1695 | 37 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1764-1790 | 27 |
| `pickModal` | createGame | 2032-2119 | 88 |
| `finishRun` | createGame | 2121-2178 | 58 |
| `coachGlyphs` | createGame | 2180-2190 | 11 |
| `beginRun` | createGame | 2192-2371 | 180 |
| `applyPlayerHurt` | createGame | 2696-2750 | 55 |
| `sim` | createGame | 2752-3341 | 590 |
| `aimPoint` | createGame | 3343-3373 | 31 |
| `sync` | createGame | 3388-3591 | 204 |
| `frame` | createGame | 3626-3916 | 291 |
| `castRiposte` | createGame | 3971-4007 | 37 |
| `buySkill` | createGame | 4051-4066 | 16 |
| `respecSkills` | createGame | 4068-4080 | 13 |
| `presentEnding` | createGame | 4172-4212 | 41 |

## Clusters

22 clusters (17 non-loose, 5 loose); largest cluster 156 rows (largest non-loose 28); 346 of 346 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 13 | 175-4099 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `trackScreen`, `codexView`, `questGlyphs`, `grantSideReward`, `openJournal`, `openAchievements`, `setDifficulty`, `setTextSpeed` | `audio`, `journal`, `shop`, `meta`, `journalData`, `promptGlyph`, `gainShards`, `grantRewardItem`, `setPaused` |
| cluster-02 (settings-*) | 8 | 181-4123 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `applySettingsLive`, `promptGlyph`, `armRebind`, `resetBinds` | `input`, `opts`, `player`, `audio`, `damageNumbers`, `damagePalette`, `setVolume`, `setMusicVolume`, `setSfxVolume` |
| cluster-03 (fog-*) | 6 | 182-1100 | `FOG_KEY`, `fog`, `mapCellViews`, `minimapState`, `saveFog`, `refreshMinimapCells` | `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `player`, `visited`, `questTarget` |
| cluster-04 (save-*) | 23 | 183-2443 | `MARKER_KEY`, `extra`, `saveExtra`, `npcMarkers`, `markers`, `lastMapDraw`, `saveMarkers`, `runShards`, `areaId`, `elapsed`, `sideHudDirty`, `gainShards`, `sideQuestAtMarker`, `refreshMinimapMarkers`, `currentTravelNode`, `toggleCustomMarker`, `drawMinimap`, `merchantHere`, `merchantBark`, `advanceSide` +3 more | `audio`, `minimap`, `FAILED_TEXT`, `ALL_AREA_IDS`, `meta`, `saveCodex`, `player`, `input`, `dialogue`, `minimapState`, `projectToScreen`, `showMapStatus` +1 more |
| cluster-05 (checkpoint-*) | 4 | 184-1953 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 28 | 196-4128 | `E2EState`, `ownedRelics`, `buildStats`, `player`, `gearMarkers`, `room`, `started`, `runOver`, `roomCleared`, `roomRewardClaimed`, `riposteGauge`, `paused`, `entryDir`, `mapOpen`, `silenceT`, `arena`, `gainFocus`, `travelTo`, `setMapOpen`, `grantWorldGear` +8 more | `audio`, `meta`, `opts`, `input`, `verbs`, `syncBuild`, `showMapStatus`, `camera`, `particles`, `dusts`, `playerRig`, `raycaster` +16 more |
| cluster-07 (backend-*) | 2 | 273-274 | `isWebGPU`, `backend` | `renderer` |
| cluster-08 (heal-*) | 8 | 324-4049 | `oathId`, `modifiers`, `runStats`, `journalData`, `rulesFor`, `healAmount`, `setOath`, `toggleModifier` | `setup`, `runMods`, `FOE_NAMES`, `codexView`, `codexTotals`, `syncRunStats` |
| cluster-09 (dialogue-*) | 4 | 519-740 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-10 (cycle-*) | 7 | 529-4037 | `grade`, `quality`, `applyQuality`, `cycleGrade`, `cycleQuality`, `setQuality`, `setGrade` | `post`, `GRADES`, `QUALITIES`, `opts`, `renderer`, `sun`, `particles` |
| cluster-11 (paint-*) | 2 | 578-1139 | `travelSelected`, `paintTravelSelection` | `mapTravelList` |
| cluster-12 (current-*) | 2 | 641-642 | `currentSeed`, `rng` | - |
| cluster-13 (quest-*) | 2 | 646-1007 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-14 (combo-*) | 7 | 653-871 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-15 (curse-*) | 9 | 662-2030 | `curse`, `boonName`, `curseName`, `wellPact`, `modalMode`, `sanctuaryOptions`, `modalSelected`, `openShrineModal`, `openWellModal` | `meta` |
| cluster-16 (coach-*) | 2 | 668-929 | `coachStep`, `noteCoach` | - |
| cluster-17 (add-*) | 2 | 698-933 | `trauma`, `addShake` | - |
| cluster-18 (loose (save)) | 33 | 224-4212 | `Game`, `autoSave`, `saveIndicator`, `lastFogSave`, `settingsMenu`, `runMods`, `syncRunStats`, `checkAchievements`, `rebuildMarkers`, `tickQuest`, `addStoryToRoom`, `grantRewardItem`, `shopData`, `buyFromMerchant`, `collectLore`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun` +13 more | `audio`, `save`, `meta`, `player`, `extra`, `opts`, `room`, `runOver`, `saveCodex`, `runStats`, `saveExtra`, `started` +224 more |
| cluster-19 (loose (room)) | 19 | 649-4007 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `foeScale`, `buildTitleRoom`, `paintChart`, `renderTravelPanel`, `revealFog`, `placeRelicPickup`, `grantPlacedRelic`, `applyShopEffect`, `pickModal`, `damageEnemy`, `applyPlayerHurt`, `frame`, `castGrapple`, `castRiposte` | `player`, `room`, `audio`, `floatAt`, `particles`, `buildStats`, `areaId`, `opts`, `extra`, `input`, `hitstop`, `meta` +128 more |
| cluster-20 (loose (modal)) | 3 | 687-1977 | `shrineCd`, `openShop`, `openSanctuaryModal` | `modalMode`, `extra`, `oathId`, `audio`, `shop`, `shopGreeting`, `started`, `runOver`, `runElapsed`, `sanctuaryOptions`, `modalSelected`, `runShardMult` +4 more |
| cluster-21 (loose (frame)) | 6 | 256-4516 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs`, `buySkill` | `scene`, `Game`, `forceGl`, `isWebGPU`, `meta`, `opts`, `oathId`, `camera`, `buildStats`, `player`, `input`, `audio` +3 more |
| cluster-22 (loose (none)) | 156 | 172-3625 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts` +136 more | `started`, `oathId`, `modifiers`, `player`, `paused`, `mapOpen`, `setPaused`, `particles`, `buildStats`, `dialogue`, `E2EState`, `settings` +8 more |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word.

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 172 | 1 | 2 | - | - |
| `QUALITIES` | module | 173 | 1 | 2 | - | - |
| `BLOCKED_TEXT` | module | 174 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 175 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 176 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 177-179 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 180 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 181 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 182 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 183 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 184 | 1 | 2 | modal | - |
| `MAP_MIN_X` | module | 185 | 1 | 1 | - | - |
| `MAP_MAX_X` | module | 186 | 1 | 1 | - | - |
| `MAP_MIN_Z` | module | 187 | 1 | 1 | - | - |
| `MAP_MAX_Z` | module | 188 | 1 | 1 | - | - |
| `NO_DAMAGE` | module | 189 | 1 | 1 | - | - |
| `GameOpts` | module | 191-194 | 4 | 1 | - | - |
| `E2EState` | module | 196-213 | 18 | 1 | room | - |
| `E2EHook` | module | 215-222 | 8 | 0 | - | - |
| `Game` | module | 224-254 | 31 | 1 | save, modal, frame | - |
| `createGame` | module | 256-4516 | 4261 | 0 | frame | pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 257 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 258 | 1 | 0 | - | - |
| `weight` | createGame | 261 | 1 | 1 | - | pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 262 | 1 | 1 | - | - |
| `renderer` | createGame | 263 | 1 | 4 | frame | pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 273 | 1 | 2 | frame | - |
| `backend` | createGame | 274 | 1 | 2 | - | pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 277 | 1 | 23 | - | pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 279 | 1 | 22 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 285-290 | 6 | 12 | save | - |
| `extra` | createGame | 291 | 1 | 19 | save | pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 297-302 | 6 | 9 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 303 | 1 | 1 | - | - |
| `opts` | createGame | 304-308 | 5 | 21 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 309 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 316-322 | 7 | 1 | save | - |
| `setup` | createGame | 323 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 324 | 1 | 14 | - | - |
| `modifiers` | createGame | 325 | 1 | 12 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 327 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 331 | 1 | 5 | - | pk-dress.test.mjs |
| `hemi` | createGame | 334 | 1 | 2 | - | - |
| `sun` | createGame | 337 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 348 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 352-358 | 7 | 2 | - | - |
| `ridge` | createGame | 359 | 1 | 1 | - | - |
| `moonMat` | createGame | 362-367 | 6 | 1 | - | - |
| `moon` | createGame | 368 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 371-378 | 8 | 2 | - | - |
| `mist` | createGame | 379 | 1 | 1 | - | - |
| `bank` | createGame | 384 | 1 | 15 | - | pk-d86-persistent-gear.test.mjs, pk-t111-systems.test.mjs |
| `particles` | createGame | 386 | 1 | 17 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 390 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 393 | 1 | 3 | - | - |
| `dusts` | createGame | 394 | 1 | 3 | - | - |
| `impacts` | createGame | 395 | 1 | 3 | - | - |
| `sparks` | createGame | 396 | 1 | 2 | - | - |
| `smokes` | createGame | 397 | 1 | 3 | - | - |
| `bolts` | createGame | 398 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 399 | 1 | 3 | - | - |
| `heals` | createGame | 400 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 401 | 1 | 2 | - | - |
| `bossRing` | createGame | 404 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 407 | 1 | 10 | - | pk-g83-owned-relics.test.mjs |
| `buildStats` | createGame | 408 | 1 | 20 | - | - |
| `playerRig` | createGame | 410-413 | 4 | 1 | - | - |
| `player` | createGame | 415 | 1 | 36 | - | pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 418 | 1 | 16 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 421 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 425 | 1 | 41 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 430-435 | 6 | 1 | - | - |
| `dialogue` | createGame | 436-441 | 6 | 10 | save | pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 442 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 443-445 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 446 | 1 | 2 | - | - |
| `shop` | createGame | 447-453 | 7 | 10 | - | pk-c81-first-chapter.test.mjs, pk-d86-persistent-gear.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 454 | 1 | 3 | - | - |
| `lastShopBuyAt` | createGame | 455 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 456 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 457 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 458-464 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 465-471 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 472-477 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 478 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 479 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 480 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 481 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 482 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 483-488 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 489 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 490-495 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 498 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 499 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 500 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 501-508 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 516 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 517 | 1 | 4 | - | - |
| `dialogueJobs` | createGame | 518 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 519 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 520 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 521 | 1 | 1 | - | - |
| `activeScreen` | createGame | 522 | 1 | 6 | - | - |
| `raycaster` | createGame | 524 | 1 | 1 | - | - |
| `ndc` | createGame | 525 | 1 | 1 | - | - |
| `projVec` | createGame | 526 | 1 | 1 | - | - |
| `post` | createGame | 528 | 1 | 5 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 529 | 1 | 5 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 530 | 1 | 7 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 533 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 534 | 1 | 1 | - | - |
| `damagePalette` | createGame | 535-540 | 6 | 2 | - | - |
| `autoSave` | createGame | 541 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 542 | 1 | 1 | save | - |
| `minimap` | createGame | 543 | 1 | 4 | - | pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 544 | 1 | 6 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 553 | 1 | 5 | - | pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `mapCellViews` | createGame | 559 | 1 | 2 | - | - |
| `minimapState` | createGame | 560-565 | 6 | 2 | - | - |
| `lastFogArea` | createGame | 566 | 1 | 2 | - | - |
| `lastFogCX` | createGame | 567 | 1 | 1 | - | - |
| `lastFogCZ` | createGame | 568 | 1 | 1 | - | - |
| `lastFogSave` | createGame | 569 | 1 | 1 | save | - |
| `fogDirty` | createGame | 570 | 1 | 3 | - | - |
| `lastMapDraw` | createGame | 571 | 1 | 1 | - | - |
| `chartDirty` | createGame | 572 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 573 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 574 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 575 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 576 | 1 | 1 | - | - |
| `travelOptions` | createGame | 577 | 1 | 2 | - | - |
| `travelSelected` | createGame | 578 | 1 | 3 | - | - |
| `saveFog` | createGame | 580-586 | 7 | 1 | save | - |
| `saveMarkers` | createGame | 587-595 | 9 | 2 | save | - |
| `applySettingsLive` | createGame | 596-616 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 618-631 | 14 | 3 | save | - |
| `currentSeed` | createGame | 641 | 1 | 4 | - | - |
| `rng` | createGame | 642 | 1 | 3 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs |
| `room` | createGame | 643 | 1 | 25 | room | pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 644 | 1 | 19 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 645 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 646 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 647 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `roomRewardClaimed` | createGame | 648 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 649 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 650 | 1 | 5 | room | - |
| `killsCount` | createGame | 651 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 652 | 1 | 2 | - | - |
| `score` | createGame | 653 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 654 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 655 | 1 | 2 | - | - |
| `combo` | createGame | 656 | 1 | 6 | - | - |
| `maxCombo` | createGame | 657 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 658 | 1 | 5 | - | - |
| `runElapsed` | createGame | 659 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 660 | 1 | 3 | - | - |
| `boon` | createGame | 661 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 662 | 1 | 5 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 663 | 1 | 5 | - | - |
| `curseName` | createGame | 664 | 1 | 5 | - | - |
| `wellPact` | createGame | 665 | 1 | 4 | modal | - |
| `riposteGauge` | createGame | 666 | 1 | 6 | - | - |
| `paused` | createGame | 667 | 1 | 14 | - | - |
| `coachStep` | createGame | 668 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 669 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 670 | 1 | 4 | - | - |
| `damageTaken` | createGame | 671 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 672 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 673 | 1 | 3 | - | - |
| `areaId` | createGame | 674 | 1 | 18 | room | pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 675 | 1 | 7 | - | - |
| `visited` | createGame | 676 | 1 | 11 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 677 | 1 | 9 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 678 | 1 | 13 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 679 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 680 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 681 | 1 | 3 | - | - |
| `linkOpen` | createGame | 682 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 683 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 684 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 685 | 1 | 11 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 686 | 1 | 3 | - | - |
| `shrineCd` | createGame | 687 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 688 | 1 | 2 | - | - |
| `seenFoes` | createGame | 689 | 1 | 2 | - | - |
| `pendingTips` | createGame | 690 | 1 | 2 | - | - |
| `tipDelay` | createGame | 691 | 1 | 2 | - | - |
| `reachProblems` | createGame | 692 | 1 | 0 | - | - |
| `questShown` | createGame | 693 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 694 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 695 | 1 | 4 | - | - |
| `hitstop` | createGame | 696 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 697 | 1 | 5 | - | - |
| `trauma` | createGame | 698 | 1 | 3 | - | - |
| `acc` | createGame | 699 | 1 | 1 | - | - |
| `elapsed` | createGame | 700 | 1 | 9 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 701 | 1 | 1 | - | - |
| `runStats` | createGame | 702 | 1 | 11 | - | - |
| `runMods` | createGame | 703 | 1 | 6 | save | - |
| `damageFraction` | createGame | 704 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 705 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 706 | 1 | 3 | - | - |
| `endingRequested` | createGame | 707 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 708 | 1 | 3 | - | - |
| `endingReached` | createGame | 709 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 710 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 711 | 1 | 3 | - | - |
| `newAchievements` | createGame | 712 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 713 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 714 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 715 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 716 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 717 | 1 | 4 | - | - |
| `arena` | createGame | 718 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 719 | 1 | 2 | - | - |
| `arenaPending` | createGame | 720 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 721 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 722 | 1 | 2 | - | - |
| `modalMode` | createGame | 725 | 1 | 14 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 726 | 1 | 4 | modal | - |
| `modalSelected` | createGame | 727 | 1 | 4 | modal | - |
| `focus` | createGame | 729 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 730 | 1 | 3 | - | pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 732-740 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 741-747 | 7 | 3 | - | - |
| `codexView` | createGame | 748-758 | 11 | 2 | save | - |
| `codexTotals` | createGame | 759-763 | 5 | 2 | - | - |
| `syncRunStats` | createGame | 764-771 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 772-783 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 784-797 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 799-819 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 821-830 | 10 | 5 | - | - |
| `promptGlyph` | createGame | 832-837 | 6 | 3 | - | - |
| `floatAt` | createGame | 839-855 | 17 | 14 | - | - |
| `comboMult` | createGame | 857 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 859 | 1 | 5 | - | - |
| `runShardMult` | createGame | 860 | 1 | 5 | - | - |
| `gainShards` | createGame | 861-864 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 866-871 | 6 | 3 | - | - |
| `gainFocus` | createGame | 873-876 | 4 | 4 | - | - |
| `syncBuild` | createGame | 878-889 | 12 | 8 | room, frame | - |
| `rulesFor` | createGame | 891-901 | 11 | 1 | room | - |
| `foeScale` | createGame | 903-904 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 905 | 1 | 4 | - | - |
| `pushTags` | createGame | 907-922 | 16 | 8 | - | - |
| `noteCoach` | createGame | 924-929 | 6 | 4 | save | - |
| `addShake` | createGame | 931-933 | 3 | 5 | - | - |
| `applyQuality` | createGame | 935-949 | 15 | 2 | save, frame | - |
| `resetBursts` | createGame | 951-959 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 961-1002 | 42 | 1 | room | - |
| `questTarget` | createGame | 1004-1007 | 4 | 3 | - | - |
| `sideQuestAtMarker` | createGame | 1008-1010 | 3 | 1 | room | - |
| `paintChart` | createGame | 1012-1027 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1029 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1031 | 1 | 4 | - | - |
| `mapTravelList` | createGame | 1032 | 1 | 2 | - | - |
| `mapStatusEl` | createGame | 1033 | 1 | 1 | - | - |
| `refreshMinimapMarkers` | createGame | 1035-1044 | 10 | 2 | - | - |
| `rebuildMarkers` | createGame | 1046-1080 | 35 | 2 | save, modal | - |
| `refreshMinimapCells` | createGame | 1082-1100 | 19 | 1 | - | - |
| `collectHudRects` | createGame | 1102-1114 | 13 | 1 | - | - |
| `placeMapTravel` | createGame | 1116-1123 | 8 | 1 | - | - |
| `currentTravelNode` | createGame | 1125-1127 | 3 | 2 | room | - |
| `showMapStatus` | createGame | 1129-1131 | 3 | 4 | - | - |
| `paintTravelSelection` | createGame | 1133-1139 | 7 | 1 | - | - |
| `renderTravelPanel` | createGame | 1141-1164 | 24 | 1 | room, modal, frame | - |
| `travelTo` | createGame | 1166-1209 | 44 | 2 | room, modal | - |
| `toggleCustomMarker` | createGame | 1211-1237 | 27 | 1 | save, room | - |
| `setMapOpen` | createGame | 1239-1254 | 16 | 6 | frame | - |
| `revealFog` | createGame | 1256-1269 | 14 | 1 | room | - |
| `drawMinimap` | createGame | 1271-1285 | 15 | 1 | room | - |
| `questGlyphs` | createGame | 1287-1292 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1293-1413 | 121 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1415-1478 | 64 | 1 | save, room | - |
| `merchantHere` | createGame | 1480 | 1 | 4 | room | - |
| `merchantBark` | createGame | 1482-1497 | 16 | 1 | room | - |
| `grantVerb` | createGame | 1499-1508 | 10 | 1 | - | - |
| `grantWorldGear` | createGame | 1510-1530 | 21 | 1 | save, room, frame | - |
| `placeRelicPickup` | createGame | 1532-1542 | 11 | 2 | room | - |
| `grantPlacedRelic` | createGame | 1544-1561 | 18 | 2 | room, frame | - |
| `grantRewardItem` | createGame | 1563-1579 | 17 | 2 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `grantSideReward` | createGame | 1581-1589 | 9 | 1 | save | - |
| `advanceSide` | createGame | 1591-1603 | 13 | 5 | save | pk-t111-systems.test.mjs |
| `applyShopEffect` | createGame | 1605-1638 | 34 | 1 | room, frame | - |
| `shopData` | createGame | 1640-1649 | 10 | 2 | save | - |
| `openShop` | createGame | 1650-1658 | 9 | 1 | modal | - |
| `buyFromMerchant` | createGame | 1659-1695 | 37 | 1 | save, frame | - |
| `collectLore` | createGame | 1697-1709 | 13 | 1 | save | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1711-1762 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1764-1790 | 27 | 4 | save, room, modal, frame | pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1792-1935 | 144 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1937-1953 | 17 | 1 | room | - |
| `openSanctuaryModal` | createGame | 1955-1977 | 23 | 1 | modal | - |
| `openShrineModal` | createGame | 1979-2005 | 27 | 1 | save, modal | - |
| `openWellModal` | createGame | 2007-2030 | 24 | 1 | modal | - |
| `pickModal` | createGame | 2032-2119 | 88 | 2 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `finishRun` | createGame | 2121-2178 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 2180-2190 | 11 | 2 | frame | - |
| `beginRun` | createGame | 2192-2371 | 180 | 2 | save, room, modal, frame | - |
| `startRun` | createGame | 2373 | 1 | 3 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `clearRun` | createGame | 2376-2379 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 2381-2421 | 41 | 1 | save, room | - |
| `lastRunSave` | createGame | 2422 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 2423 | 1 | 1 | save | - |
| `writeRun` | createGame | 2424-2443 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 2445 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 2447-2456 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `titleCase` | createGame | 2458 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 2460-2462 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2469-2483 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 2484-2636 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2638-2694 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2696-2750 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2752-3341 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 3343-3373 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 3375-3386 | 12 | 1 | - | - |
| `sync` | createGame | 3388-3591 | 204 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3593-3598 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3599-3602 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3603-3613 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3614-3623 | 10 | 0 | - | - |
| `lastMs` | createGame | 3625 | 1 | 1 | - | - |
| `frame` | createGame | 3626-3916 | 291 | 0 | room, modal, frame | pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `castGrapple` | createGame | 3918-3969 | 52 | 1 | room, modal | - |
| `castRiposte` | createGame | 3971-4007 | 37 | 1 | room, frame | - |
| `setPaused` | createGame | 4009-4014 | 6 | 12 | - | pk-wire.test.mjs |
| `cycleGrade` | createGame | 4016-4020 | 5 | 2 | - | - |
| `cycleQuality` | createGame | 4022-4025 | 4 | 2 | - | - |
| `setQuality` | createGame | 4027-4030 | 4 | 2 | - | - |
| `setGrade` | createGame | 4032-4037 | 6 | 1 | - | - |
| `setOath` | createGame | 4039-4043 | 5 | 2 | save | - |
| `toggleModifier` | createGame | 4045-4049 | 5 | 1 | save | - |
| `buySkill` | createGame | 4051-4066 | 16 | 1 | frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs |
| `respecSkills` | createGame | 4068-4080 | 13 | 2 | frame | pk-r3-wiring.test.mjs |
| `toggleOption` | createGame | 4082-4087 | 6 | 2 | save | - |
| `setDifficulty` | createGame | 4089-4093 | 5 | 0 | save | - |
| `setTextSpeed` | createGame | 4094-4099 | 6 | 0 | save | - |
| `setDeadzone` | createGame | 4101-4106 | 6 | 1 | save | - |
| `armRebind` | createGame | 4108-4116 | 9 | 1 | save | - |
| `resetBinds` | createGame | 4118-4123 | 6 | 1 | save | pk-settings.test.mjs |
| `closeMap` | createGame | 4125-4128 | 4 | 1 | - | - |
| `setVolume` | createGame | 4130-4135 | 6 | 2 | save | - |
| `setMusicVolume` | createGame | 4137-4142 | 6 | 2 | save | pk-wire.test.mjs |
| `setSfxVolume` | createGame | 4144-4149 | 6 | 2 | save | pk-wire.test.mjs |
| `abandon` | createGame | 4151-4170 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 4172-4212 | 41 | 1 | save, frame | - |
