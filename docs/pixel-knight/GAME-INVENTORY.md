# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 4557 |
| `createGame` span | 255-4557 |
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
| Nested (4+ space) `const`/`let` lines, excluded | 377 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 400 |

The total is **346, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 110. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (236 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 121 strong components exceeded 30 rows and were split: one of 225 rows (lowest line 174) split 47 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 17 non-loose clusters, largest 28 rows (cap 30, met), and 217 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (64 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 174 | 1 |
| `SETTINGS_KEY` | module | 180 | 1 |
| `Game` | module | 223-253 | 31 |
| `save` | createGame | 278 | 1 |
| `saveCodex` | createGame | 284-289 | 6 |
| `extra` | createGame | 290 | 1 |
| `saveExtra` | createGame | 296-301 | 6 |
| `saveSettings` | createGame | 315-321 | 7 |
| `dialogue` | createGame | 435-440 | 6 |
| `autoSave` | createGame | 540 | 1 |
| `saveIndicator` | createGame | 541 | 1 |
| `lastFogSave` | createGame | 568 | 1 |
| `saveFog` | createGame | 579-585 | 7 |
| `saveMarkers` | createGame | 586-594 | 9 |
| `settingsMenu` | createGame | 617-630 | 14 |
| `runMods` | createGame | 702 | 1 |
| `codexView` | createGame | 747-757 | 11 |
| `syncRunStats` | createGame | 763-770 | 8 |
| `checkAchievements` | createGame | 771-782 | 12 |
| `noteCoach` | createGame | 923-928 | 6 |
| `applyQuality` | createGame | 934-948 | 15 |
| `rebuildMarkers` | createGame | 1045-1079 | 35 |
| `toggleCustomMarker` | createGame | 1210-1236 | 27 |
| `questGlyphs` | createGame | 1286-1291 | 6 |
| `tickQuest` | createGame | 1292-1412 | 121 |
| `addStoryToRoom` | createGame | 1414-1477 | 64 |
| `grantWorldGear` | createGame | 1509-1529 | 21 |
| `grantRewardItem` | createGame | 1562-1578 | 17 |
| `grantSideReward` | createGame | 1580-1588 | 9 |
| `advanceSide` | createGame | 1590-1602 | 13 |
| `shopData` | createGame | 1639-1648 | 10 |
| `buyFromMerchant` | createGame | 1658-1694 | 37 |
| `collectLore` | createGame | 1696-1708 | 13 |
| `talkToNpc` | createGame | 1710-1761 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1763-1789 | 27 |
| `enterArea` | createGame | 1791-1941 | 151 |
| `openShrineModal` | createGame | 1985-2011 | 27 |
| `finishRun` | createGame | 2127-2184 | 58 |
| `beginRun` | createGame | 2198-2377 | 180 |
| `clearRun` | createGame | 2382-2385 | 4 |
| `snapshotRun` | createGame | 2387-2427 | 41 |
| `lastRunSave` | createGame | 2428 | 1 |
| `saveFailureShown` | createGame | 2429 | 1 |
| `writeRun` | createGame | 2430-2449 | 20 |
| `hasSavedRun` | createGame | 2451 | 1 |
| `continueRun` | createGame | 2453-2462 | 10 |
| `saveOnLeave` | createGame | 2466-2468 | 3 |
| `handleEnemyDeath` | createGame | 2644-2701 | 58 |
| `sim` | createGame | 2759-3348 | 590 |
| `sync` | createGame | 3395-3632 | 238 |
| `openAchievements` | createGame | 3640-3643 | 4 |
| `setOath` | createGame | 4080-4084 | 5 |
| `toggleModifier` | createGame | 4086-4090 | 5 |
| `toggleOption` | createGame | 4123-4128 | 6 |
| `setDifficulty` | createGame | 4130-4134 | 5 |
| `setTextSpeed` | createGame | 4135-4140 | 6 |
| `setDeadzone` | createGame | 4142-4147 | 6 |
| `armRebind` | createGame | 4149-4157 | 9 |
| `resetBinds` | createGame | 4159-4164 | 6 |
| `setVolume` | createGame | 4171-4176 | 6 |
| `setMusicVolume` | createGame | 4178-4183 | 6 |
| `setSfxVolume` | createGame | 4185-4190 | 6 |
| `abandon` | createGame | 4192-4211 | 20 |
| `presentEnding` | createGame | 4213-4253 | 41 |

### room (49 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 195-212 | 18 |
| `room` | createGame | 642 | 1 |
| `roomCleared` | createGame | 646 | 1 |
| `roomRewardClaimed` | createGame | 647 | 1 |
| `roomTookDamage` | createGame | 648 | 1 |
| `roomsClearedCount` | createGame | 649 | 1 |
| `noHitRooms` | createGame | 671 | 1 |
| `areaId` | createGame | 673 | 1 |
| `tickAudio` | createGame | 798-818 | 21 |
| `syncBuild` | createGame | 877-888 | 12 |
| `rulesFor` | createGame | 890-900 | 11 |
| `foeScale` | createGame | 902-903 | 2 |
| `buildTitleRoom` | createGame | 960-1001 | 42 |
| `sideQuestAtMarker` | createGame | 1007-1009 | 3 |
| `paintChart` | createGame | 1011-1026 | 16 |
| `currentTravelNode` | createGame | 1124-1126 | 3 |
| `renderTravelPanel` | createGame | 1140-1163 | 24 |
| `travelTo` | createGame | 1165-1208 | 44 |
| `toggleCustomMarker` | createGame | 1210-1236 | 27 |
| `revealFog` | createGame | 1255-1268 | 14 |
| `drawMinimap` | createGame | 1270-1284 | 15 |
| `tickQuest` | createGame | 1292-1412 | 121 |
| `addStoryToRoom` | createGame | 1414-1477 | 64 |
| `merchantHere` | createGame | 1479 | 1 |
| `merchantBark` | createGame | 1481-1496 | 16 |
| `grantWorldGear` | createGame | 1509-1529 | 21 |
| `placeRelicPickup` | createGame | 1531-1541 | 11 |
| `grantPlacedRelic` | createGame | 1543-1560 | 18 |
| `grantRewardItem` | createGame | 1562-1578 | 17 |
| `applyShopEffect` | createGame | 1604-1637 | 34 |
| `talkToNpc` | createGame | 1710-1761 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1763-1789 | 27 |
| `enterArea` | createGame | 1791-1941 | 151 |
| `tryRevive` | createGame | 1943-1959 | 17 |
| `pickModal` | createGame | 2038-2125 | 88 |
| `finishRun` | createGame | 2127-2184 | 58 |
| `beginRun` | createGame | 2198-2377 | 180 |
| `snapshotRun` | createGame | 2387-2427 | 41 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2475-2489 | 15 |
| `damageEnemy` | createGame | 2490-2642 | 153 |
| `handleEnemyDeath` | createGame | 2644-2701 | 58 |
| `applyPlayerHurt` | createGame | 2703-2757 | 55 |
| `sim` | createGame | 2759-3348 | 590 |
| `aimPoint` | createGame | 3350-3380 | 31 |
| `sync` | createGame | 3395-3632 | 238 |
| `frame` | createGame | 3667-3957 | 291 |
| `castGrapple` | createGame | 3959-4010 | 52 |
| `castRiposte` | createGame | 4012-4048 | 37 |
| `abandon` | createGame | 4192-4211 | 20 |

### modal (25 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 183 | 1 |
| `Game` | module | 223-253 | 31 |
| `wellPact` | createGame | 664 | 1 |
| `shrineCd` | createGame | 686 | 1 |
| `modalMode` | createGame | 724 | 1 |
| `sanctuaryOptions` | createGame | 725 | 1 |
| `modalSelected` | createGame | 726 | 1 |
| `rebuildMarkers` | createGame | 1045-1079 | 35 |
| `renderTravelPanel` | createGame | 1140-1163 | 24 |
| `travelTo` | createGame | 1165-1208 | 44 |
| `tickQuest` | createGame | 1292-1412 | 121 |
| `openShop` | createGame | 1649-1657 | 9 |
| `talkToNpc` | createGame | 1710-1761 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1763-1789 | 27 |
| `enterArea` | createGame | 1791-1941 | 151 |
| `openSanctuaryModal` | createGame | 1961-1983 | 23 |
| `openShrineModal` | createGame | 1985-2011 | 27 |
| `openWellModal` | createGame | 2013-2036 | 24 |
| `pickModal` | createGame | 2038-2125 | 88 |
| `beginRun` | createGame | 2198-2377 | 180 |
| `sim` | createGame | 2759-3348 | 590 |
| `sync` | createGame | 3395-3632 | 238 |
| `frame` | createGame | 3667-3957 | 291 |
| `castGrapple` | createGame | 3959-4010 | 52 |
| `abandon` | createGame | 4192-4211 | 20 |

### frame (35 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 223-253 | 31 |
| `createGame` | module | 255-4557 | 4303 |
| `renderer` | createGame | 262 | 1 |
| `isWebGPU` | createGame | 272 | 1 |
| `particles` | createGame | 385 | 1 |
| `post` | createGame | 527 | 1 |
| `syncRunStats` | createGame | 763-770 | 8 |
| `checkAchievements` | createGame | 771-782 | 12 |
| `journalData` | createGame | 783-796 | 14 |
| `tickAudio` | createGame | 798-818 | 21 |
| `syncBuild` | createGame | 877-888 | 12 |
| `applyQuality` | createGame | 934-948 | 15 |
| `renderTravelPanel` | createGame | 1140-1163 | 24 |
| `setMapOpen` | createGame | 1238-1253 | 16 |
| `questGlyphs` | createGame | 1286-1291 | 6 |
| `tickQuest` | createGame | 1292-1412 | 121 |
| `grantWorldGear` | createGame | 1509-1529 | 21 |
| `grantPlacedRelic` | createGame | 1543-1560 | 18 |
| `grantRewardItem` | createGame | 1562-1578 | 17 |
| `applyShopEffect` | createGame | 1604-1637 | 34 |
| `buyFromMerchant` | createGame | 1658-1694 | 37 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1763-1789 | 27 |
| `pickModal` | createGame | 2038-2125 | 88 |
| `finishRun` | createGame | 2127-2184 | 58 |
| `coachGlyphs` | createGame | 2186-2196 | 11 |
| `beginRun` | createGame | 2198-2377 | 180 |
| `applyPlayerHurt` | createGame | 2703-2757 | 55 |
| `sim` | createGame | 2759-3348 | 590 |
| `aimPoint` | createGame | 3350-3380 | 31 |
| `sync` | createGame | 3395-3632 | 238 |
| `frame` | createGame | 3667-3957 | 291 |
| `castRiposte` | createGame | 4012-4048 | 37 |
| `buySkill` | createGame | 4092-4107 | 16 |
| `respecSkills` | createGame | 4109-4121 | 13 |
| `presentEnding` | createGame | 4213-4253 | 41 |

## Clusters

22 clusters (17 non-loose, 5 loose); largest cluster 156 rows (largest non-loose 28); 346 of 346 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 13 | 174-4140 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `trackScreen`, `codexView`, `questGlyphs`, `grantSideReward`, `openJournal`, `openAchievements`, `setDifficulty`, `setTextSpeed` | `audio`, `journal`, `shop`, `meta`, `journalData`, `promptGlyph`, `gainShards`, `grantRewardItem`, `setPaused` |
| cluster-02 (settings-*) | 8 | 180-4164 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `applySettingsLive`, `promptGlyph`, `armRebind`, `resetBinds` | `input`, `opts`, `player`, `audio`, `damageNumbers`, `damagePalette`, `setVolume`, `setMusicVolume`, `setSfxVolume` |
| cluster-03 (fog-*) | 6 | 181-1099 | `FOG_KEY`, `fog`, `mapCellViews`, `minimapState`, `saveFog`, `refreshMinimapCells` | `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `player`, `visited`, `questTarget` |
| cluster-04 (save-*) | 23 | 182-2449 | `MARKER_KEY`, `extra`, `saveExtra`, `npcMarkers`, `markers`, `lastMapDraw`, `saveMarkers`, `runShards`, `areaId`, `elapsed`, `sideHudDirty`, `gainShards`, `sideQuestAtMarker`, `refreshMinimapMarkers`, `currentTravelNode`, `toggleCustomMarker`, `drawMinimap`, `merchantHere`, `merchantBark`, `advanceSide` +3 more | `audio`, `minimap`, `FAILED_TEXT`, `ALL_AREA_IDS`, `meta`, `saveCodex`, `player`, `input`, `dialogue`, `minimapState`, `projectToScreen`, `showMapStatus` +1 more |
| cluster-05 (checkpoint-*) | 4 | 183-1959 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 28 | 195-4169 | `E2EState`, `ownedRelics`, `buildStats`, `player`, `gearMarkers`, `room`, `started`, `runOver`, `roomCleared`, `roomRewardClaimed`, `riposteGauge`, `paused`, `entryDir`, `mapOpen`, `silenceT`, `arena`, `gainFocus`, `travelTo`, `setMapOpen`, `grantWorldGear` +8 more | `audio`, `meta`, `opts`, `input`, `verbs`, `syncBuild`, `showMapStatus`, `camera`, `particles`, `dusts`, `playerRig`, `raycaster` +16 more |
| cluster-07 (backend-*) | 2 | 272-273 | `isWebGPU`, `backend` | `renderer` |
| cluster-08 (heal-*) | 8 | 323-4090 | `oathId`, `modifiers`, `runStats`, `journalData`, `rulesFor`, `healAmount`, `setOath`, `toggleModifier` | `setup`, `runMods`, `FOE_NAMES`, `codexView`, `codexTotals`, `syncRunStats` |
| cluster-09 (dialogue-*) | 4 | 518-739 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-10 (cycle-*) | 7 | 528-4078 | `grade`, `quality`, `applyQuality`, `cycleGrade`, `cycleQuality`, `setQuality`, `setGrade` | `post`, `GRADES`, `QUALITIES`, `opts`, `renderer`, `sun`, `particles` |
| cluster-11 (paint-*) | 2 | 577-1138 | `travelSelected`, `paintTravelSelection` | `mapTravelList` |
| cluster-12 (current-*) | 2 | 640-641 | `currentSeed`, `rng` | - |
| cluster-13 (quest-*) | 2 | 645-1006 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-14 (combo-*) | 7 | 652-870 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-15 (curse-*) | 9 | 661-2036 | `curse`, `boonName`, `curseName`, `wellPact`, `modalMode`, `sanctuaryOptions`, `modalSelected`, `openShrineModal`, `openWellModal` | `meta` |
| cluster-16 (coach-*) | 2 | 667-928 | `coachStep`, `noteCoach` | - |
| cluster-17 (add-*) | 2 | 697-932 | `trauma`, `addShake` | - |
| cluster-18 (loose (save)) | 33 | 223-4253 | `Game`, `autoSave`, `saveIndicator`, `lastFogSave`, `settingsMenu`, `runMods`, `syncRunStats`, `checkAchievements`, `rebuildMarkers`, `tickQuest`, `addStoryToRoom`, `grantRewardItem`, `shopData`, `buyFromMerchant`, `collectLore`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun` +13 more | `audio`, `save`, `meta`, `player`, `extra`, `opts`, `room`, `runOver`, `saveCodex`, `runStats`, `saveExtra`, `started` +224 more |
| cluster-19 (loose (room)) | 19 | 648-4048 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `foeScale`, `buildTitleRoom`, `paintChart`, `renderTravelPanel`, `revealFog`, `placeRelicPickup`, `grantPlacedRelic`, `applyShopEffect`, `pickModal`, `damageEnemy`, `applyPlayerHurt`, `frame`, `castGrapple`, `castRiposte` | `player`, `room`, `audio`, `floatAt`, `particles`, `buildStats`, `areaId`, `opts`, `extra`, `input`, `hitstop`, `meta` +128 more |
| cluster-20 (loose (modal)) | 3 | 686-1983 | `shrineCd`, `openShop`, `openSanctuaryModal` | `modalMode`, `extra`, `oathId`, `audio`, `shop`, `shopGreeting`, `started`, `runOver`, `runElapsed`, `sanctuaryOptions`, `modalSelected`, `runShardMult` +4 more |
| cluster-21 (loose (frame)) | 6 | 255-4557 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs`, `buySkill` | `scene`, `Game`, `forceGl`, `isWebGPU`, `meta`, `opts`, `oathId`, `camera`, `buildStats`, `player`, `input`, `audio` +3 more |
| cluster-22 (loose (none)) | 156 | 171-3666 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts` +136 more | `started`, `oathId`, `modifiers`, `player`, `paused`, `mapOpen`, `setPaused`, `particles`, `buildStats`, `dialogue`, `E2EState`, `settings` +8 more |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word.

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 171 | 1 | 2 | - | - |
| `QUALITIES` | module | 172 | 1 | 2 | - | - |
| `BLOCKED_TEXT` | module | 173 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 174 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 175 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 176-178 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 179 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 180 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 181 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 182 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 183 | 1 | 2 | modal | - |
| `MAP_MIN_X` | module | 184 | 1 | 1 | - | - |
| `MAP_MAX_X` | module | 185 | 1 | 1 | - | - |
| `MAP_MIN_Z` | module | 186 | 1 | 1 | - | - |
| `MAP_MAX_Z` | module | 187 | 1 | 1 | - | - |
| `NO_DAMAGE` | module | 188 | 1 | 1 | - | - |
| `GameOpts` | module | 190-193 | 4 | 1 | - | - |
| `E2EState` | module | 195-212 | 18 | 1 | room | - |
| `E2EHook` | module | 214-221 | 8 | 0 | - | - |
| `Game` | module | 223-253 | 31 | 1 | save, modal, frame | - |
| `createGame` | module | 255-4557 | 4303 | 0 | frame | pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 256 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 257 | 1 | 0 | - | - |
| `weight` | createGame | 260 | 1 | 1 | - | pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 261 | 1 | 1 | - | - |
| `renderer` | createGame | 262 | 1 | 4 | frame | pk-map.test.mjs |
| `isWebGPU` | createGame | 272 | 1 | 2 | frame | - |
| `backend` | createGame | 273 | 1 | 2 | - | pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 276 | 1 | 23 | - | pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 278 | 1 | 22 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 284-289 | 6 | 12 | save | - |
| `extra` | createGame | 290 | 1 | 19 | save | pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 296-301 | 6 | 9 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 302 | 1 | 1 | - | - |
| `opts` | createGame | 303-307 | 5 | 21 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 308 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 315-321 | 7 | 1 | save | - |
| `setup` | createGame | 322 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 323 | 1 | 14 | - | - |
| `modifiers` | createGame | 324 | 1 | 12 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 326 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 330 | 1 | 5 | - | pk-dress.test.mjs |
| `hemi` | createGame | 333 | 1 | 2 | - | - |
| `sun` | createGame | 336 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 347 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 351-357 | 7 | 2 | - | - |
| `ridge` | createGame | 358 | 1 | 1 | - | - |
| `moonMat` | createGame | 361-366 | 6 | 1 | - | - |
| `moon` | createGame | 367 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 370-377 | 8 | 2 | - | - |
| `mist` | createGame | 378 | 1 | 1 | - | - |
| `bank` | createGame | 383 | 1 | 15 | - | pk-t111-systems.test.mjs |
| `particles` | createGame | 385 | 1 | 17 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 389 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 392 | 1 | 3 | - | - |
| `dusts` | createGame | 393 | 1 | 3 | - | - |
| `impacts` | createGame | 394 | 1 | 3 | - | - |
| `sparks` | createGame | 395 | 1 | 2 | - | - |
| `smokes` | createGame | 396 | 1 | 3 | - | - |
| `bolts` | createGame | 397 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 398 | 1 | 3 | - | - |
| `heals` | createGame | 399 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 400 | 1 | 2 | - | - |
| `bossRing` | createGame | 403 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 406 | 1 | 10 | - | pk-g83-owned-relics.test.mjs |
| `buildStats` | createGame | 407 | 1 | 20 | - | - |
| `playerRig` | createGame | 409-412 | 4 | 1 | - | - |
| `player` | createGame | 414 | 1 | 36 | - | pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 417 | 1 | 16 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 420 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 424 | 1 | 41 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 429-434 | 6 | 1 | - | - |
| `dialogue` | createGame | 435-440 | 6 | 10 | save | pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 441 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 442-444 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 445 | 1 | 2 | - | - |
| `shop` | createGame | 446-452 | 7 | 10 | - | pk-c81-first-chapter.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 453 | 1 | 3 | - | - |
| `lastShopBuyAt` | createGame | 454 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 455 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 456 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 457-463 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 464-470 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 471-476 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 477 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 478 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 479 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 480 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 481 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 482-487 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 488 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 489-494 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 497 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 498 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 499 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 500-507 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 515 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 516 | 1 | 4 | - | - |
| `dialogueJobs` | createGame | 517 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 518 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 519 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 520 | 1 | 1 | - | - |
| `activeScreen` | createGame | 521 | 1 | 6 | - | - |
| `raycaster` | createGame | 523 | 1 | 1 | - | - |
| `ndc` | createGame | 524 | 1 | 1 | - | - |
| `projVec` | createGame | 525 | 1 | 1 | - | - |
| `post` | createGame | 527 | 1 | 5 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 528 | 1 | 5 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 529 | 1 | 7 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 532 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 533 | 1 | 1 | - | - |
| `damagePalette` | createGame | 534-539 | 6 | 2 | - | - |
| `autoSave` | createGame | 540 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 541 | 1 | 1 | save | - |
| `minimap` | createGame | 542 | 1 | 4 | - | pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 543 | 1 | 6 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 552 | 1 | 5 | - | pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `mapCellViews` | createGame | 558 | 1 | 2 | - | - |
| `minimapState` | createGame | 559-564 | 6 | 2 | - | - |
| `lastFogArea` | createGame | 565 | 1 | 2 | - | - |
| `lastFogCX` | createGame | 566 | 1 | 1 | - | - |
| `lastFogCZ` | createGame | 567 | 1 | 1 | - | - |
| `lastFogSave` | createGame | 568 | 1 | 1 | save | - |
| `fogDirty` | createGame | 569 | 1 | 3 | - | - |
| `lastMapDraw` | createGame | 570 | 1 | 1 | - | - |
| `chartDirty` | createGame | 571 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 572 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 573 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 574 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 575 | 1 | 1 | - | - |
| `travelOptions` | createGame | 576 | 1 | 2 | - | - |
| `travelSelected` | createGame | 577 | 1 | 3 | - | - |
| `saveFog` | createGame | 579-585 | 7 | 1 | save | - |
| `saveMarkers` | createGame | 586-594 | 9 | 2 | save | - |
| `applySettingsLive` | createGame | 595-615 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 617-630 | 14 | 3 | save | - |
| `currentSeed` | createGame | 640 | 1 | 4 | - | - |
| `rng` | createGame | 641 | 1 | 3 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs |
| `room` | createGame | 642 | 1 | 25 | room | pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 643 | 1 | 19 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 644 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 645 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 646 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `roomRewardClaimed` | createGame | 647 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 648 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 649 | 1 | 5 | room | - |
| `killsCount` | createGame | 650 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 651 | 1 | 2 | - | - |
| `score` | createGame | 652 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 653 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 654 | 1 | 2 | - | - |
| `combo` | createGame | 655 | 1 | 6 | - | - |
| `maxCombo` | createGame | 656 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 657 | 1 | 5 | - | - |
| `runElapsed` | createGame | 658 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 659 | 1 | 3 | - | - |
| `boon` | createGame | 660 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 661 | 1 | 5 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 662 | 1 | 5 | - | - |
| `curseName` | createGame | 663 | 1 | 5 | - | - |
| `wellPact` | createGame | 664 | 1 | 4 | modal | - |
| `riposteGauge` | createGame | 665 | 1 | 6 | - | - |
| `paused` | createGame | 666 | 1 | 14 | - | - |
| `coachStep` | createGame | 667 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 668 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 669 | 1 | 4 | - | - |
| `damageTaken` | createGame | 670 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 671 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 672 | 1 | 3 | - | - |
| `areaId` | createGame | 673 | 1 | 18 | room | pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 674 | 1 | 7 | - | - |
| `visited` | createGame | 675 | 1 | 11 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 676 | 1 | 9 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 677 | 1 | 13 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 678 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 679 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 680 | 1 | 3 | - | - |
| `linkOpen` | createGame | 681 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 682 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 683 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 684 | 1 | 11 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 685 | 1 | 3 | - | - |
| `shrineCd` | createGame | 686 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 687 | 1 | 2 | - | - |
| `seenFoes` | createGame | 688 | 1 | 2 | - | - |
| `pendingTips` | createGame | 689 | 1 | 2 | - | - |
| `tipDelay` | createGame | 690 | 1 | 2 | - | - |
| `reachProblems` | createGame | 691 | 1 | 0 | - | - |
| `questShown` | createGame | 692 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 693 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 694 | 1 | 4 | - | - |
| `hitstop` | createGame | 695 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 696 | 1 | 5 | - | - |
| `trauma` | createGame | 697 | 1 | 3 | - | - |
| `acc` | createGame | 698 | 1 | 1 | - | - |
| `elapsed` | createGame | 699 | 1 | 9 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 700 | 1 | 1 | - | - |
| `runStats` | createGame | 701 | 1 | 11 | - | - |
| `runMods` | createGame | 702 | 1 | 6 | save | - |
| `damageFraction` | createGame | 703 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 704 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 705 | 1 | 3 | - | - |
| `endingRequested` | createGame | 706 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 707 | 1 | 3 | - | - |
| `endingReached` | createGame | 708 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 709 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 710 | 1 | 3 | - | - |
| `newAchievements` | createGame | 711 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 712 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 713 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 714 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 715 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 716 | 1 | 4 | - | - |
| `arena` | createGame | 717 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 718 | 1 | 2 | - | - |
| `arenaPending` | createGame | 719 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 720 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 721 | 1 | 2 | - | - |
| `modalMode` | createGame | 724 | 1 | 14 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 725 | 1 | 4 | modal | - |
| `modalSelected` | createGame | 726 | 1 | 4 | modal | - |
| `focus` | createGame | 728 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 729 | 1 | 3 | - | pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 731-739 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 740-746 | 7 | 3 | - | - |
| `codexView` | createGame | 747-757 | 11 | 2 | save | - |
| `codexTotals` | createGame | 758-762 | 5 | 2 | - | - |
| `syncRunStats` | createGame | 763-770 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 771-782 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 783-796 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 798-818 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 820-829 | 10 | 5 | - | - |
| `promptGlyph` | createGame | 831-836 | 6 | 3 | - | - |
| `floatAt` | createGame | 838-854 | 17 | 14 | - | - |
| `comboMult` | createGame | 856 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 858 | 1 | 5 | - | - |
| `runShardMult` | createGame | 859 | 1 | 5 | - | - |
| `gainShards` | createGame | 860-863 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 865-870 | 6 | 3 | - | - |
| `gainFocus` | createGame | 872-875 | 4 | 4 | - | - |
| `syncBuild` | createGame | 877-888 | 12 | 8 | room, frame | - |
| `rulesFor` | createGame | 890-900 | 11 | 1 | room | - |
| `foeScale` | createGame | 902-903 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 904 | 1 | 4 | - | - |
| `pushTags` | createGame | 906-921 | 16 | 8 | - | - |
| `noteCoach` | createGame | 923-928 | 6 | 4 | save | - |
| `addShake` | createGame | 930-932 | 3 | 5 | - | - |
| `applyQuality` | createGame | 934-948 | 15 | 2 | save, frame | - |
| `resetBursts` | createGame | 950-958 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 960-1001 | 42 | 1 | room | - |
| `questTarget` | createGame | 1003-1006 | 4 | 3 | - | - |
| `sideQuestAtMarker` | createGame | 1007-1009 | 3 | 1 | room | - |
| `paintChart` | createGame | 1011-1026 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1028 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1030 | 1 | 4 | - | - |
| `mapTravelList` | createGame | 1031 | 1 | 2 | - | - |
| `mapStatusEl` | createGame | 1032 | 1 | 1 | - | - |
| `refreshMinimapMarkers` | createGame | 1034-1043 | 10 | 2 | - | - |
| `rebuildMarkers` | createGame | 1045-1079 | 35 | 2 | save, modal | - |
| `refreshMinimapCells` | createGame | 1081-1099 | 19 | 1 | - | - |
| `collectHudRects` | createGame | 1101-1113 | 13 | 1 | - | - |
| `placeMapTravel` | createGame | 1115-1122 | 8 | 1 | - | - |
| `currentTravelNode` | createGame | 1124-1126 | 3 | 2 | room | - |
| `showMapStatus` | createGame | 1128-1130 | 3 | 4 | - | - |
| `paintTravelSelection` | createGame | 1132-1138 | 7 | 1 | - | - |
| `renderTravelPanel` | createGame | 1140-1163 | 24 | 1 | room, modal, frame | - |
| `travelTo` | createGame | 1165-1208 | 44 | 2 | room, modal | - |
| `toggleCustomMarker` | createGame | 1210-1236 | 27 | 1 | save, room | - |
| `setMapOpen` | createGame | 1238-1253 | 16 | 6 | frame | - |
| `revealFog` | createGame | 1255-1268 | 14 | 1 | room | - |
| `drawMinimap` | createGame | 1270-1284 | 15 | 1 | room | - |
| `questGlyphs` | createGame | 1286-1291 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1292-1412 | 121 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1414-1477 | 64 | 1 | save, room | - |
| `merchantHere` | createGame | 1479 | 1 | 4 | room | - |
| `merchantBark` | createGame | 1481-1496 | 16 | 1 | room | - |
| `grantVerb` | createGame | 1498-1507 | 10 | 1 | - | - |
| `grantWorldGear` | createGame | 1509-1529 | 21 | 1 | save, room, frame | - |
| `placeRelicPickup` | createGame | 1531-1541 | 11 | 2 | room | - |
| `grantPlacedRelic` | createGame | 1543-1560 | 18 | 2 | room, frame | - |
| `grantRewardItem` | createGame | 1562-1578 | 17 | 2 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `grantSideReward` | createGame | 1580-1588 | 9 | 1 | save | - |
| `advanceSide` | createGame | 1590-1602 | 13 | 5 | save | pk-t111-systems.test.mjs |
| `applyShopEffect` | createGame | 1604-1637 | 34 | 1 | room, frame | - |
| `shopData` | createGame | 1639-1648 | 10 | 2 | save | - |
| `openShop` | createGame | 1649-1657 | 9 | 1 | modal | - |
| `buyFromMerchant` | createGame | 1658-1694 | 37 | 1 | save, frame | - |
| `collectLore` | createGame | 1696-1708 | 13 | 1 | save | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1710-1761 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1763-1789 | 27 | 4 | save, room, modal, frame | pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1791-1941 | 151 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1943-1959 | 17 | 1 | room | - |
| `openSanctuaryModal` | createGame | 1961-1983 | 23 | 1 | modal | - |
| `openShrineModal` | createGame | 1985-2011 | 27 | 1 | save, modal | - |
| `openWellModal` | createGame | 2013-2036 | 24 | 1 | modal | - |
| `pickModal` | createGame | 2038-2125 | 88 | 2 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `finishRun` | createGame | 2127-2184 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 2186-2196 | 11 | 2 | frame | - |
| `beginRun` | createGame | 2198-2377 | 180 | 2 | save, room, modal, frame | - |
| `startRun` | createGame | 2379 | 1 | 3 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `clearRun` | createGame | 2382-2385 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 2387-2427 | 41 | 1 | save, room | - |
| `lastRunSave` | createGame | 2428 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 2429 | 1 | 1 | save | - |
| `writeRun` | createGame | 2430-2449 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 2451 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 2453-2462 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `titleCase` | createGame | 2464 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 2466-2468 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2475-2489 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 2490-2642 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2644-2701 | 58 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2703-2757 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2759-3348 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 3350-3380 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 3382-3393 | 12 | 1 | - | - |
| `sync` | createGame | 3395-3632 | 238 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3634-3639 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3640-3643 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3644-3654 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3655-3664 | 10 | 0 | - | - |
| `lastMs` | createGame | 3666 | 1 | 1 | - | - |
| `frame` | createGame | 3667-3957 | 291 | 0 | room, modal, frame | pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `castGrapple` | createGame | 3959-4010 | 52 | 1 | room, modal | - |
| `castRiposte` | createGame | 4012-4048 | 37 | 1 | room, frame | - |
| `setPaused` | createGame | 4050-4055 | 6 | 12 | - | pk-wire.test.mjs |
| `cycleGrade` | createGame | 4057-4061 | 5 | 2 | - | - |
| `cycleQuality` | createGame | 4063-4066 | 4 | 2 | - | - |
| `setQuality` | createGame | 4068-4071 | 4 | 2 | - | - |
| `setGrade` | createGame | 4073-4078 | 6 | 1 | - | - |
| `setOath` | createGame | 4080-4084 | 5 | 2 | save | - |
| `toggleModifier` | createGame | 4086-4090 | 5 | 1 | save | - |
| `buySkill` | createGame | 4092-4107 | 16 | 1 | frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs |
| `respecSkills` | createGame | 4109-4121 | 13 | 2 | frame | pk-r3-wiring.test.mjs |
| `toggleOption` | createGame | 4123-4128 | 6 | 2 | save | - |
| `setDifficulty` | createGame | 4130-4134 | 5 | 0 | save | - |
| `setTextSpeed` | createGame | 4135-4140 | 6 | 0 | save | - |
| `setDeadzone` | createGame | 4142-4147 | 6 | 1 | save | - |
| `armRebind` | createGame | 4149-4157 | 9 | 1 | save | - |
| `resetBinds` | createGame | 4159-4164 | 6 | 1 | save | pk-settings.test.mjs |
| `closeMap` | createGame | 4166-4169 | 4 | 1 | - | - |
| `setVolume` | createGame | 4171-4176 | 6 | 2 | save | - |
| `setMusicVolume` | createGame | 4178-4183 | 6 | 2 | save | pk-wire.test.mjs |
| `setSfxVolume` | createGame | 4185-4190 | 6 | 2 | save | pk-wire.test.mjs |
| `abandon` | createGame | 4192-4211 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 4213-4253 | 41 | 1 | save, frame | - |
