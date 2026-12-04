# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 4541 |
| `createGame` span | 270-4541 |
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
| Nested (4+ space) `const`/`let` lines, excluded | 367 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 412 |

The total is **350, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 113. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (258 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 119 strong components exceeded 30 rows and were split: one of 231 rows (lowest line 186) split 47 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 17 non-loose clusters, largest 23 rows (cap 30, met), and 217 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (66 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 186 | 1 |
| `SETTINGS_KEY` | module | 192 | 1 |
| `Game` | module | 236-268 | 33 |
| `save` | createGame | 294 | 1 |
| `saveCodex` | createGame | 300-305 | 6 |
| `extra` | createGame | 306 | 1 |
| `saveExtra` | createGame | 312-317 | 6 |
| `saveSettings` | createGame | 331-337 | 7 |
| `dialogue` | createGame | 451-456 | 6 |
| `autoSave` | createGame | 556 | 1 |
| `saveIndicator` | createGame | 557 | 1 |
| `lastFogSave` | createGame | 584 | 1 |
| `saveFog` | createGame | 595-601 | 7 |
| `saveMarkers` | createGame | 602-610 | 9 |
| `settingsMenu` | createGame | 633-646 | 14 |
| `hallEntry` | createGame | 670-671 | 2 |
| `runMods` | createGame | 722 | 1 |
| `codexView` | createGame | 767 | 1 |
| `syncRunStats` | createGame | 769-776 | 8 |
| `checkAchievements` | createGame | 777-788 | 12 |
| `noteCoach` | createGame | 928-933 | 6 |
| `applyQuality` | createGame | 939-953 | 15 |
| `rebuildMarkers` | createGame | 1050-1084 | 35 |
| `toggleCustomMarker` | createGame | 1191-1217 | 27 |
| `questGlyphs` | createGame | 1267-1272 | 6 |
| `tickQuest` | createGame | 1273-1392 | 120 |
| `addStoryToRoom` | createGame | 1394-1457 | 64 |
| `grantWorldGear` | createGame | 1489-1509 | 21 |
| `grantRewardItem` | createGame | 1542-1558 | 17 |
| `grantSideReward` | createGame | 1560-1568 | 9 |
| `advanceSide` | createGame | 1570-1582 | 13 |
| `shopData` | createGame | 1619-1628 | 10 |
| `buyFromMerchant` | createGame | 1638-1674 | 37 |
| `collectLore` | createGame | 1676-1688 | 13 |
| `talkToNpc` | createGame | 1690-1741 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1743-1769 | 27 |
| `enterArea` | createGame | 1771-1915 | 145 |
| `openShrineModal` | createGame | 1959-1985 | 27 |
| `finishRun` | createGame | 2101-2158 | 58 |
| `beginRun` | createGame | 2172-2352 | 181 |
| `loadoutPanel` | createGame | 2358-2364 | 7 |
| `clearRun` | createGame | 2372-2375 | 4 |
| `snapshotRun` | createGame | 2377-2418 | 42 |
| `lastRunSave` | createGame | 2419 | 1 |
| `saveFailureShown` | createGame | 2420 | 1 |
| `writeRun` | createGame | 2421-2440 | 20 |
| `hasSavedRun` | createGame | 2442 | 1 |
| `continueRun` | createGame | 2444-2453 | 10 |
| `saveOnLeave` | createGame | 2457-2459 | 3 |
| `handleEnemyDeath` | createGame | 2635-2691 | 57 |
| `sim` | createGame | 2749-3338 | 590 |
| `sync` | createGame | 3385-3589 | 205 |
| `openAchievements` | createGame | 3597-3600 | 4 |
| `setOath` | createGame | 4054-4058 | 5 |
| `toggleModifier` | createGame | 4060-4064 | 5 |
| `toggleOption` | createGame | 4097-4102 | 6 |
| `setDifficulty` | createGame | 4104-4108 | 5 |
| `setTextSpeed` | createGame | 4109-4114 | 6 |
| `setDeadzone` | createGame | 4116-4121 | 6 |
| `armRebind` | createGame | 4123-4131 | 9 |
| `resetBinds` | createGame | 4133-4138 | 6 |
| `setVolume` | createGame | 4145-4150 | 6 |
| `setMusicVolume` | createGame | 4152-4157 | 6 |
| `setSfxVolume` | createGame | 4159-4164 | 6 |
| `abandon` | createGame | 4166-4185 | 20 |
| `presentEnding` | createGame | 4187-4227 | 41 |

### room (50 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 207-224 | 18 |
| `room` | createGame | 658 | 1 |
| `roomCleared` | createGame | 662 | 1 |
| `roomRewardClaimed` | createGame | 663 | 1 |
| `roomTookDamage` | createGame | 664 | 1 |
| `roomsClearedCount` | createGame | 665 | 1 |
| `hallEntry` | createGame | 670-671 | 2 |
| `noHitRooms` | createGame | 691 | 1 |
| `areaId` | createGame | 693 | 1 |
| `tickAudio` | createGame | 804-824 | 21 |
| `syncBuild` | createGame | 882-893 | 12 |
| `rulesFor` | createGame | 895-905 | 11 |
| `foeScale` | createGame | 907-908 | 2 |
| `buildTitleRoom` | createGame | 965-1006 | 42 |
| `sideQuestAtMarker` | createGame | 1012-1014 | 3 |
| `paintChart` | createGame | 1016-1031 | 16 |
| `currentTravelNode` | createGame | 1115-1117 | 3 |
| `renderTravelPanel` | createGame | 1131-1154 | 24 |
| `travelTo` | createGame | 1156-1189 | 34 |
| `toggleCustomMarker` | createGame | 1191-1217 | 27 |
| `revealFog` | createGame | 1236-1249 | 14 |
| `drawMinimap` | createGame | 1251-1265 | 15 |
| `tickQuest` | createGame | 1273-1392 | 120 |
| `addStoryToRoom` | createGame | 1394-1457 | 64 |
| `merchantHere` | createGame | 1459 | 1 |
| `merchantBark` | createGame | 1461-1476 | 16 |
| `grantWorldGear` | createGame | 1489-1509 | 21 |
| `placeRelicPickup` | createGame | 1511-1521 | 11 |
| `grantPlacedRelic` | createGame | 1523-1540 | 18 |
| `grantRewardItem` | createGame | 1542-1558 | 17 |
| `applyShopEffect` | createGame | 1584-1617 | 34 |
| `talkToNpc` | createGame | 1690-1741 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1743-1769 | 27 |
| `enterArea` | createGame | 1771-1915 | 145 |
| `tryRevive` | createGame | 1917-1933 | 17 |
| `pickModal` | createGame | 2012-2099 | 88 |
| `finishRun` | createGame | 2101-2158 | 58 |
| `beginRun` | createGame | 2172-2352 | 181 |
| `snapshotRun` | createGame | 2377-2418 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2466-2480 | 15 |
| `damageEnemy` | createGame | 2481-2633 | 153 |
| `handleEnemyDeath` | createGame | 2635-2691 | 57 |
| `applyPlayerHurt` | createGame | 2693-2747 | 55 |
| `sim` | createGame | 2749-3338 | 590 |
| `aimPoint` | createGame | 3340-3370 | 31 |
| `sync` | createGame | 3385-3589 | 205 |
| `frame` | createGame | 3624-3931 | 308 |
| `castGrapple` | createGame | 3933-3984 | 52 |
| `castRiposte` | createGame | 3986-4022 | 37 |
| `abandon` | createGame | 4166-4185 | 20 |

### modal (25 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 195 | 1 |
| `Game` | module | 236-268 | 33 |
| `wellPact` | createGame | 682 | 1 |
| `shrineCd` | createGame | 706 | 1 |
| `modalMode` | createGame | 744 | 1 |
| `sanctuaryOptions` | createGame | 745 | 1 |
| `modalSelected` | createGame | 746 | 1 |
| `rebuildMarkers` | createGame | 1050-1084 | 35 |
| `renderTravelPanel` | createGame | 1131-1154 | 24 |
| `travelTo` | createGame | 1156-1189 | 34 |
| `tickQuest` | createGame | 1273-1392 | 120 |
| `openShop` | createGame | 1629-1637 | 9 |
| `talkToNpc` | createGame | 1690-1741 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1743-1769 | 27 |
| `enterArea` | createGame | 1771-1915 | 145 |
| `openSanctuaryModal` | createGame | 1935-1957 | 23 |
| `openShrineModal` | createGame | 1959-1985 | 27 |
| `openWellModal` | createGame | 1987-2010 | 24 |
| `pickModal` | createGame | 2012-2099 | 88 |
| `beginRun` | createGame | 2172-2352 | 181 |
| `sim` | createGame | 2749-3338 | 590 |
| `sync` | createGame | 3385-3589 | 205 |
| `frame` | createGame | 3624-3931 | 308 |
| `castGrapple` | createGame | 3933-3984 | 52 |
| `abandon` | createGame | 4166-4185 | 20 |

### frame (36 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 236-268 | 33 |
| `createGame` | module | 270-4541 | 4272 |
| `renderer` | createGame | 278 | 1 |
| `isWebGPU` | createGame | 288 | 1 |
| `particles` | createGame | 401 | 1 |
| `post` | createGame | 543 | 1 |
| `paused` | createGame | 684-685 | 2 |
| `syncRunStats` | createGame | 769-776 | 8 |
| `checkAchievements` | createGame | 777-788 | 12 |
| `journalData` | createGame | 789-802 | 14 |
| `tickAudio` | createGame | 804-824 | 21 |
| `syncBuild` | createGame | 882-893 | 12 |
| `applyQuality` | createGame | 939-953 | 15 |
| `renderTravelPanel` | createGame | 1131-1154 | 24 |
| `setMapOpen` | createGame | 1219-1234 | 16 |
| `questGlyphs` | createGame | 1267-1272 | 6 |
| `tickQuest` | createGame | 1273-1392 | 120 |
| `grantWorldGear` | createGame | 1489-1509 | 21 |
| `grantPlacedRelic` | createGame | 1523-1540 | 18 |
| `grantRewardItem` | createGame | 1542-1558 | 17 |
| `applyShopEffect` | createGame | 1584-1617 | 34 |
| `buyFromMerchant` | createGame | 1638-1674 | 37 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1743-1769 | 27 |
| `pickModal` | createGame | 2012-2099 | 88 |
| `finishRun` | createGame | 2101-2158 | 58 |
| `coachGlyphs` | createGame | 2160-2170 | 11 |
| `beginRun` | createGame | 2172-2352 | 181 |
| `applyPlayerHurt` | createGame | 2693-2747 | 55 |
| `sim` | createGame | 2749-3338 | 590 |
| `aimPoint` | createGame | 3340-3370 | 31 |
| `sync` | createGame | 3385-3589 | 205 |
| `frame` | createGame | 3624-3931 | 308 |
| `castRiposte` | createGame | 3986-4022 | 37 |
| `buySkill` | createGame | 4066-4081 | 16 |
| `respecSkills` | createGame | 4083-4095 | 13 |
| `presentEnding` | createGame | 4187-4227 | 41 |

## Clusters

22 clusters (17 non-loose, 5 loose); largest cluster 155 rows (largest non-loose 23); 350 of 350 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 13 | 186-4114 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `trackScreen`, `codexView`, `questGlyphs`, `grantSideReward`, `openJournal`, `openAchievements`, `setDifficulty`, `setTextSpeed` | `audio`, `journal`, `shop`, `meta`, `journalData`, `promptGlyph`, `gainShards`, `grantRewardItem`, `setPaused` |
| cluster-02 (settings-*) | 8 | 192-4138 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `applySettingsLive`, `promptGlyph`, `armRebind`, `resetBinds` | `input`, `opts`, `player`, `audio`, `damageNumbers`, `damagePalette`, `setVolume`, `setMusicVolume`, `setSfxVolume` |
| cluster-03 (fog-*) | 6 | 193-1104 | `FOG_KEY`, `fog`, `mapCellViews`, `minimapState`, `saveFog`, `refreshMinimapCells` | `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `player`, `visited`, `questTarget` |
| cluster-04 (save-*) | 23 | 194-2440 | `MARKER_KEY`, `extra`, `saveExtra`, `npcMarkers`, `markers`, `lastMapDraw`, `saveMarkers`, `runShards`, `areaId`, `elapsed`, `sideHudDirty`, `gainShards`, `sideQuestAtMarker`, `refreshMinimapMarkers`, `currentTravelNode`, `toggleCustomMarker`, `drawMinimap`, `merchantHere`, `merchantBark`, `advanceSide` +3 more | `audio`, `minimap`, `FAILED_TEXT`, `ALL_AREA_IDS`, `meta`, `saveCodex`, `player`, `input`, `dialogue`, `minimapState`, `projectToScreen`, `showMapStatus` +1 more |
| cluster-05 (checkpoint-*) | 4 | 195-1933 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 17 | 207-4064 | `E2EState`, `oathId`, `modifiers`, `room`, `roomCleared`, `roomRewardClaimed`, `entryDir`, `runStats`, `arena`, `journalData`, `rulesFor`, `foeScale`, `healAmount`, `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}`, `aimPoint`, `setOath`, `toggleModifier` | `runMods`, `setup`, `player`, `input`, `verbs`, `FOE_NAMES`, `camera`, `dusts`, `audio`, `raycaster`, `ndc`, `linkOpen` +3 more |
| cluster-07 (set-*) | 23 | 277-4143 | `viewport`, `camera`, `ownedRelics`, `buildStats`, `player`, `gearMarkers`, `minimap`, `started`, `runOver`, `riposteGauge`, `paused`, `mapOpen`, `silenceT`, `projectToScreen`, `gainFocus`, `setMapOpen`, `grantWorldGear`, `continueRun`, `saveOnLeave`, `openMapFromPause` +3 more | `audio`, `meta`, `syncBuild`, `opts`, `particles`, `playerRig`, `projVec`, `FOCUS_MAX`, `floatAt`, `pushTags`, `mapTravelEl`, `rebuildMarkers` +6 more |
| cluster-08 (backend-*) | 2 | 288-289 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (dialogue-*) | 4 | 534-759 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-10 (cycle-*) | 7 | 544-4052 | `grade`, `quality`, `applyQuality`, `cycleGrade`, `cycleQuality`, `setQuality`, `setGrade` | `post`, `GRADES`, `QUALITIES`, `opts`, `renderer`, `sun`, `particles` |
| cluster-11 (paint-*) | 2 | 593-1129 | `travelSelected`, `paintTravelSelection` | `mapTravelList` |
| cluster-12 (current-*) | 2 | 656-657 | `currentSeed`, `rng` | - |
| cluster-13 (quest-*) | 2 | 661-1011 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-14 (combo-*) | 7 | 668-875 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-15 (curse-*) | 9 | 679-2010 | `curse`, `boonName`, `curseName`, `wellPact`, `modalMode`, `sanctuaryOptions`, `modalSelected`, `openShrineModal`, `openWellModal` | `meta` |
| cluster-16 (coach-*) | 2 | 687-933 | `coachStep`, `noteCoach` | - |
| cluster-17 (add-*) | 2 | 717-937 | `trauma`, `addShake` | - |
| cluster-18 (loose (save)) | 34 | 236-4227 | `Game`, `autoSave`, `saveIndicator`, `lastFogSave`, `settingsMenu`, `runMods`, `syncRunStats`, `checkAchievements`, `rebuildMarkers`, `tickQuest`, `addStoryToRoom`, `grantRewardItem`, `shopData`, `buyFromMerchant`, `collectLore`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun` +14 more | `audio`, `meta`, `save`, `player`, `extra`, `opts`, `room`, `runOver`, `saveCodex`, `runStats`, `saveExtra`, `started` +227 more |
| cluster-19 (loose (room)) | 19 | 664-4022 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `buildTitleRoom`, `paintChart`, `renderTravelPanel`, `travelTo`, `revealFog`, `placeRelicPickup`, `grantPlacedRelic`, `applyShopEffect`, `pickModal`, `damageEnemy`, `applyPlayerHurt`, `frame`, `castGrapple`, `castRiposte` | `player`, `room`, `audio`, `floatAt`, `particles`, `buildStats`, `opts`, `areaId`, `extra`, `input`, `hitstop`, `meta` +130 more |
| cluster-20 (loose (modal)) | 3 | 706-1957 | `shrineCd`, `openShop`, `openSanctuaryModal` | `modalMode`, `extra`, `oathId`, `audio`, `shop`, `shopGreeting`, `started`, `runOver`, `runElapsed`, `sanctuaryOptions`, `modalSelected`, `runShardMult` +4 more |
| cluster-21 (loose (frame)) | 6 | 270-4541 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs`, `buySkill` | `scene`, `Game`, `forceGl`, `isWebGPU`, `meta`, `opts`, `oathId`, `camera`, `buildStats`, `player`, `input`, `audio` +3 more |
| cluster-22 (loose (none)) | 155 | 183-3623 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts` +135 more | `started`, `oathId`, `modifiers`, `player`, `paused`, `mapOpen`, `setPaused`, `particles`, `buildStats`, `dialogue`, `E2EState`, `settings` +11 more |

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
| `E2EHook` | module | 226-234 | 9 | 0 | - | - |
| `Game` | module | 236-268 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 270-4541 | 4272 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 271 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 272 | 1 | 0 | - | - |
| `weight` | createGame | 275 | 1 | 1 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 276 | 1 | 1 | - | - |
| `viewport` | createGame | 277 | 1 | 6 | - | pk-115-clock.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs |
| `renderer` | createGame | 278 | 1 | 4 | frame | pk-120-machine-class.test.mjs, pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 288 | 1 | 2 | frame | - |
| `backend` | createGame | 289 | 1 | 2 | - | pk-120-machine-class.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 292 | 1 | 25 | - | pk-127-sanctum-adds.test.mjs, pk-129-readback.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 294 | 1 | 22 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 300-305 | 6 | 12 | save | - |
| `extra` | createGame | 306 | 1 | 19 | save | pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 312-317 | 6 | 9 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 318 | 1 | 1 | - | - |
| `opts` | createGame | 319-323 | 5 | 21 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 324 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 331-337 | 7 | 1 | save | - |
| `setup` | createGame | 338 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 339 | 1 | 14 | - | - |
| `modifiers` | createGame | 340 | 1 | 12 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 342 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 346 | 1 | 5 | - | pk-133-exit-indicator.test.mjs, pk-dress.test.mjs |
| `hemi` | createGame | 349 | 1 | 2 | - | - |
| `sun` | createGame | 352 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 363 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 367-373 | 7 | 2 | - | - |
| `ridge` | createGame | 374 | 1 | 1 | - | - |
| `moonMat` | createGame | 377-382 | 6 | 1 | - | - |
| `moon` | createGame | 383 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 386-393 | 8 | 2 | - | - |
| `mist` | createGame | 394 | 1 | 1 | - | - |
| `bank` | createGame | 399 | 1 | 15 | - | pk-d86-persistent-gear.test.mjs, pk-t111-systems.test.mjs |
| `particles` | createGame | 401 | 1 | 17 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 405 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 408 | 1 | 3 | - | - |
| `dusts` | createGame | 409 | 1 | 3 | - | - |
| `impacts` | createGame | 410 | 1 | 3 | - | - |
| `sparks` | createGame | 411 | 1 | 2 | - | - |
| `smokes` | createGame | 412 | 1 | 3 | - | - |
| `bolts` | createGame | 413 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 414 | 1 | 3 | - | - |
| `heals` | createGame | 415 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 416 | 1 | 2 | - | - |
| `bossRing` | createGame | 419 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 422 | 1 | 10 | - | pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs |
| `buildStats` | createGame | 423 | 1 | 20 | - | - |
| `playerRig` | createGame | 425-428 | 4 | 1 | - | - |
| `player` | createGame | 430 | 1 | 36 | - | pk-131-sanctum-len.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 433 | 1 | 16 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 436 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 440 | 1 | 41 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 445-450 | 6 | 1 | - | - |
| `dialogue` | createGame | 451-456 | 6 | 10 | save | pk-135-hud-caps.test.mjs, pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 457 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 458-460 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 461 | 1 | 2 | - | - |
| `shop` | createGame | 462-468 | 7 | 10 | - | pk-135-hud-caps.test.mjs, pk-c81-first-chapter.test.mjs, pk-d86-persistent-gear.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 469 | 1 | 3 | - | - |
| `lastShopBuyAt` | createGame | 470 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 471 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 472 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 473-479 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 480-486 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 487-492 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 493 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 494 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 495 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 496 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 497 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 498-503 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 504 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 505-510 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 513 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 514 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 515 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 516-523 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 531 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 532 | 1 | 4 | - | - |
| `dialogueJobs` | createGame | 533 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 534 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 535 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 536 | 1 | 1 | - | - |
| `activeScreen` | createGame | 537 | 1 | 6 | - | - |
| `raycaster` | createGame | 539 | 1 | 1 | - | - |
| `ndc` | createGame | 540 | 1 | 1 | - | - |
| `projVec` | createGame | 541 | 1 | 1 | - | - |
| `post` | createGame | 543 | 1 | 5 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 544 | 1 | 5 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 545 | 1 | 7 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 548 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 549 | 1 | 1 | - | - |
| `damagePalette` | createGame | 550-555 | 6 | 2 | - | - |
| `autoSave` | createGame | 556 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 557 | 1 | 1 | save | - |
| `minimap` | createGame | 558 | 1 | 4 | - | pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 559 | 1 | 6 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 568 | 1 | 5 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-coverage.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `mapCellViews` | createGame | 574 | 1 | 2 | - | - |
| `minimapState` | createGame | 575-580 | 6 | 2 | - | - |
| `lastFogArea` | createGame | 581 | 1 | 2 | - | - |
| `lastFogCX` | createGame | 582 | 1 | 1 | - | - |
| `lastFogCZ` | createGame | 583 | 1 | 1 | - | - |
| `lastFogSave` | createGame | 584 | 1 | 1 | save | - |
| `fogDirty` | createGame | 585 | 1 | 3 | - | - |
| `lastMapDraw` | createGame | 586 | 1 | 1 | - | - |
| `chartDirty` | createGame | 587 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 588 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 589 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 590 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 591 | 1 | 1 | - | - |
| `travelOptions` | createGame | 592 | 1 | 2 | - | - |
| `travelSelected` | createGame | 593 | 1 | 3 | - | - |
| `saveFog` | createGame | 595-601 | 7 | 1 | save | - |
| `saveMarkers` | createGame | 602-610 | 9 | 2 | save | - |
| `applySettingsLive` | createGame | 611-631 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 633-646 | 14 | 3 | save | - |
| `currentSeed` | createGame | 656 | 1 | 4 | - | - |
| `rng` | createGame | 657 | 1 | 4 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `room` | createGame | 658 | 1 | 25 | room | pk-131-sanctum-len.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 659 | 1 | 19 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 660 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 661 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 662 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs |
| `roomRewardClaimed` | createGame | 663 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 664 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 665 | 1 | 5 | room | - |
| `killsCount` | createGame | 666 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 667 | 1 | 2 | - | - |
| `score` | createGame | 668 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 669 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 670-671 | 2 | 2 | save, room | - |
| `hallRng` | createGame | 672 | 1 | 2 | - | - |
| `combo` | createGame | 673 | 1 | 6 | - | - |
| `maxCombo` | createGame | 674 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 675 | 1 | 5 | - | - |
| `runElapsed` | createGame | 676 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 677 | 1 | 3 | - | - |
| `boon` | createGame | 678 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 679 | 1 | 5 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 680 | 1 | 5 | - | - |
| `curseName` | createGame | 681 | 1 | 5 | - | - |
| `wellPact` | createGame | 682 | 1 | 4 | modal | - |
| `riposteGauge` | createGame | 683 | 1 | 6 | - | - |
| `paused` | createGame | 684-685 | 2 | 14 | frame | - |
| `travelFade` | createGame | 686 | 1 | 2 | - | - |
| `coachStep` | createGame | 687 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 688 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 689 | 1 | 4 | - | - |
| `damageTaken` | createGame | 690 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 691 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 692 | 1 | 3 | - | - |
| `areaId` | createGame | 693 | 1 | 18 | room | pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 694 | 1 | 7 | - | - |
| `visited` | createGame | 695 | 1 | 11 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 696 | 1 | 9 | - | pk-131-sanctum-len.test.mjs, pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 697 | 1 | 13 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 698 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 699 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 700 | 1 | 3 | - | - |
| `linkOpen` | createGame | 701 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 702 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 703 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 704 | 1 | 12 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 705 | 1 | 3 | - | - |
| `shrineCd` | createGame | 706 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 707 | 1 | 2 | - | - |
| `seenFoes` | createGame | 708 | 1 | 2 | - | - |
| `pendingTips` | createGame | 709 | 1 | 2 | - | - |
| `tipDelay` | createGame | 710 | 1 | 2 | - | - |
| `reachProblems` | createGame | 711 | 1 | 0 | - | - |
| `questShown` | createGame | 712 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 713 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 714 | 1 | 4 | - | - |
| `hitstop` | createGame | 715 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 716 | 1 | 5 | - | - |
| `trauma` | createGame | 717 | 1 | 3 | - | - |
| `acc` | createGame | 718 | 1 | 1 | - | - |
| `elapsed` | createGame | 719 | 1 | 9 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 720 | 1 | 1 | - | - |
| `runStats` | createGame | 721 | 1 | 11 | - | - |
| `runMods` | createGame | 722 | 1 | 6 | save | - |
| `damageFraction` | createGame | 723 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 724 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 725 | 1 | 3 | - | - |
| `endingRequested` | createGame | 726 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 727 | 1 | 3 | - | - |
| `endingReached` | createGame | 728 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 729 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 730 | 1 | 3 | - | - |
| `newAchievements` | createGame | 731 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 732 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 733 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 734 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 735 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 736 | 1 | 4 | - | - |
| `arena` | createGame | 737 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 738 | 1 | 2 | - | - |
| `arenaPending` | createGame | 739 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 740 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 741 | 1 | 2 | - | - |
| `modalMode` | createGame | 744 | 1 | 14 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 745 | 1 | 4 | modal | - |
| `modalSelected` | createGame | 746 | 1 | 4 | modal | - |
| `focus` | createGame | 748 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 749 | 1 | 3 | - | pk-129-readback.test.mjs, pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 751-759 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 760-766 | 7 | 3 | - | - |
| `codexView` | createGame | 767 | 1 | 2 | save | - |
| `codexTotals` | createGame | 768 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 769-776 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 777-788 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 789-802 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 804-824 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 826-834 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 836-841 | 6 | 3 | - | - |
| `floatAt` | createGame | 843-859 | 17 | 14 | - | - |
| `comboMult` | createGame | 861 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 863 | 1 | 5 | - | - |
| `runShardMult` | createGame | 864 | 1 | 5 | - | - |
| `gainShards` | createGame | 865-868 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 870-875 | 6 | 3 | - | - |
| `gainFocus` | createGame | 877-880 | 4 | 4 | - | - |
| `syncBuild` | createGame | 882-893 | 12 | 8 | room, frame | - |
| `rulesFor` | createGame | 895-905 | 11 | 1 | room | - |
| `foeScale` | createGame | 907-908 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 909 | 1 | 4 | - | - |
| `pushTags` | createGame | 911-926 | 16 | 8 | - | - |
| `noteCoach` | createGame | 928-933 | 6 | 4 | save | - |
| `addShake` | createGame | 935-937 | 3 | 5 | - | - |
| `applyQuality` | createGame | 939-953 | 15 | 2 | save, frame | - |
| `resetBursts` | createGame | 955-963 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 965-1006 | 42 | 1 | room | - |
| `questTarget` | createGame | 1008-1011 | 4 | 3 | - | - |
| `sideQuestAtMarker` | createGame | 1012-1014 | 3 | 1 | room | - |
| `paintChart` | createGame | 1016-1031 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1033 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1035 | 1 | 4 | - | - |
| `mapTravelList` | createGame | 1036 | 1 | 2 | - | - |
| `mapStatusEl` | createGame | 1037 | 1 | 1 | - | - |
| `refreshMinimapMarkers` | createGame | 1039-1048 | 10 | 2 | - | - |
| `rebuildMarkers` | createGame | 1050-1084 | 35 | 2 | save, modal | - |
| `refreshMinimapCells` | createGame | 1086-1104 | 19 | 1 | - | - |
| `placeMapTravel` | createGame | 1106-1113 | 8 | 1 | - | - |
| `currentTravelNode` | createGame | 1115-1117 | 3 | 2 | room | - |
| `showMapStatus` | createGame | 1119-1121 | 3 | 4 | - | - |
| `paintTravelSelection` | createGame | 1123-1129 | 7 | 1 | - | - |
| `renderTravelPanel` | createGame | 1131-1154 | 24 | 1 | room, modal, frame | - |
| `travelTo` | createGame | 1156-1189 | 34 | 2 | room, modal | - |
| `toggleCustomMarker` | createGame | 1191-1217 | 27 | 1 | save, room | - |
| `setMapOpen` | createGame | 1219-1234 | 16 | 6 | frame | - |
| `revealFog` | createGame | 1236-1249 | 14 | 1 | room | - |
| `drawMinimap` | createGame | 1251-1265 | 15 | 1 | room | - |
| `questGlyphs` | createGame | 1267-1272 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1273-1392 | 120 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1394-1457 | 64 | 1 | save, room | - |
| `merchantHere` | createGame | 1459 | 1 | 4 | room | - |
| `merchantBark` | createGame | 1461-1476 | 16 | 1 | room | - |
| `grantVerb` | createGame | 1478-1487 | 10 | 1 | - | - |
| `grantWorldGear` | createGame | 1489-1509 | 21 | 1 | save, room, frame | - |
| `placeRelicPickup` | createGame | 1511-1521 | 11 | 2 | room | - |
| `grantPlacedRelic` | createGame | 1523-1540 | 18 | 2 | room, frame | - |
| `grantRewardItem` | createGame | 1542-1558 | 17 | 2 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `grantSideReward` | createGame | 1560-1568 | 9 | 1 | save | - |
| `advanceSide` | createGame | 1570-1582 | 13 | 5 | save | pk-t111-systems.test.mjs |
| `applyShopEffect` | createGame | 1584-1617 | 34 | 1 | room, frame | - |
| `shopData` | createGame | 1619-1628 | 10 | 2 | save | - |
| `openShop` | createGame | 1629-1637 | 9 | 1 | modal | - |
| `buyFromMerchant` | createGame | 1638-1674 | 37 | 1 | save, frame | - |
| `collectLore` | createGame | 1676-1688 | 13 | 1 | save | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1690-1741 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1743-1769 | 27 | 4 | save, room, modal, frame | pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1771-1915 | 145 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1917-1933 | 17 | 1 | room | - |
| `openSanctuaryModal` | createGame | 1935-1957 | 23 | 1 | modal | - |
| `openShrineModal` | createGame | 1959-1985 | 27 | 1 | save, modal | - |
| `openWellModal` | createGame | 1987-2010 | 24 | 1 | modal | - |
| `pickModal` | createGame | 2012-2099 | 88 | 2 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `finishRun` | createGame | 2101-2158 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 2160-2170 | 11 | 2 | frame | - |
| `beginRun` | createGame | 2172-2352 | 181 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 2354 | 1 | 4 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 2358-2364 | 7 | 2 | save | - |
| `requestStart` | createGame | 2365-2369 | 5 | 2 | - | - |
| `clearRun` | createGame | 2372-2375 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 2377-2418 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 2419 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 2420 | 1 | 1 | save | - |
| `writeRun` | createGame | 2421-2440 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 2442 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 2444-2453 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 2455 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 2457-2459 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2466-2480 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 2481-2633 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2635-2691 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2693-2747 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2749-3338 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 3340-3370 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 3372-3383 | 12 | 1 | - | - |
| `sync` | createGame | 3385-3589 | 205 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3591-3596 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3597-3600 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3601-3611 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3612-3621 | 10 | 0 | - | - |
| `lastMs` | createGame | 3623 | 1 | 2 | - | - |
| `frame` | createGame | 3624-3931 | 308 | 1 | room, modal, frame | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-127-sanctum-adds.test.mjs, pk-129-readback.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `castGrapple` | createGame | 3933-3984 | 52 | 1 | room, modal | - |
| `castRiposte` | createGame | 3986-4022 | 37 | 1 | room, frame | - |
| `setPaused` | createGame | 4024-4029 | 6 | 12 | - | pk-wire.test.mjs |
| `cycleGrade` | createGame | 4031-4035 | 5 | 2 | - | - |
| `cycleQuality` | createGame | 4037-4040 | 4 | 2 | - | - |
| `setQuality` | createGame | 4042-4045 | 4 | 2 | - | - |
| `setGrade` | createGame | 4047-4052 | 6 | 1 | - | - |
| `setOath` | createGame | 4054-4058 | 5 | 2 | save | - |
| `toggleModifier` | createGame | 4060-4064 | 5 | 1 | save | - |
| `buySkill` | createGame | 4066-4081 | 16 | 1 | frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs |
| `respecSkills` | createGame | 4083-4095 | 13 | 2 | frame | pk-r3-wiring.test.mjs |
| `toggleOption` | createGame | 4097-4102 | 6 | 2 | save | - |
| `setDifficulty` | createGame | 4104-4108 | 5 | 0 | save | - |
| `setTextSpeed` | createGame | 4109-4114 | 6 | 0 | save | - |
| `setDeadzone` | createGame | 4116-4121 | 6 | 1 | save | - |
| `armRebind` | createGame | 4123-4131 | 9 | 1 | save | - |
| `resetBinds` | createGame | 4133-4138 | 6 | 1 | save | pk-settings.test.mjs |
| `closeMap` | createGame | 4140-4143 | 4 | 1 | - | - |
| `setVolume` | createGame | 4145-4150 | 6 | 2 | save | - |
| `setMusicVolume` | createGame | 4152-4157 | 6 | 2 | save | pk-wire.test.mjs |
| `setSfxVolume` | createGame | 4159-4164 | 6 | 2 | save | pk-wire.test.mjs |
| `abandon` | createGame | 4166-4185 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 4187-4227 | 41 | 1 | save, frame | - |
