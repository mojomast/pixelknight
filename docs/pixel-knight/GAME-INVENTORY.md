# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 4529 |
| `createGame` span | 267-4529 |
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
| Non-blank `createGame` lines outside any row (statements, listeners) | 404 |

The total is **350, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 113. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (256 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 119 strong components exceeded 30 rows and were split: one of 231 rows (lowest line 184) split 47 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 17 non-loose clusters, largest 23 rows (cap 30, met), and 217 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (66 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 184 | 1 |
| `SETTINGS_KEY` | module | 190 | 1 |
| `Game` | module | 233-265 | 33 |
| `save` | createGame | 291 | 1 |
| `saveCodex` | createGame | 297-302 | 6 |
| `extra` | createGame | 303 | 1 |
| `saveExtra` | createGame | 309-314 | 6 |
| `saveSettings` | createGame | 328-334 | 7 |
| `dialogue` | createGame | 448-453 | 6 |
| `autoSave` | createGame | 553 | 1 |
| `saveIndicator` | createGame | 554 | 1 |
| `lastFogSave` | createGame | 581 | 1 |
| `saveFog` | createGame | 592-598 | 7 |
| `saveMarkers` | createGame | 599-607 | 9 |
| `settingsMenu` | createGame | 630-643 | 14 |
| `hallEntry` | createGame | 667-668 | 2 |
| `runMods` | createGame | 719 | 1 |
| `codexView` | createGame | 764 | 1 |
| `syncRunStats` | createGame | 766-773 | 8 |
| `checkAchievements` | createGame | 774-785 | 12 |
| `noteCoach` | createGame | 925-930 | 6 |
| `applyQuality` | createGame | 936-950 | 15 |
| `rebuildMarkers` | createGame | 1047-1081 | 35 |
| `toggleCustomMarker` | createGame | 1188-1214 | 27 |
| `questGlyphs` | createGame | 1264-1269 | 6 |
| `tickQuest` | createGame | 1270-1389 | 120 |
| `addStoryToRoom` | createGame | 1391-1454 | 64 |
| `grantWorldGear` | createGame | 1486-1506 | 21 |
| `grantRewardItem` | createGame | 1539-1555 | 17 |
| `grantSideReward` | createGame | 1557-1565 | 9 |
| `advanceSide` | createGame | 1567-1579 | 13 |
| `shopData` | createGame | 1616-1625 | 10 |
| `buyFromMerchant` | createGame | 1635-1671 | 37 |
| `collectLore` | createGame | 1673-1685 | 13 |
| `talkToNpc` | createGame | 1687-1738 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1740-1766 | 27 |
| `enterArea` | createGame | 1768-1912 | 145 |
| `openShrineModal` | createGame | 1956-1982 | 27 |
| `finishRun` | createGame | 2098-2155 | 58 |
| `beginRun` | createGame | 2169-2349 | 181 |
| `loadoutPanel` | createGame | 2355-2361 | 7 |
| `clearRun` | createGame | 2369-2372 | 4 |
| `snapshotRun` | createGame | 2374-2415 | 42 |
| `lastRunSave` | createGame | 2416 | 1 |
| `saveFailureShown` | createGame | 2417 | 1 |
| `writeRun` | createGame | 2418-2437 | 20 |
| `hasSavedRun` | createGame | 2439 | 1 |
| `continueRun` | createGame | 2441-2450 | 10 |
| `saveOnLeave` | createGame | 2454-2456 | 3 |
| `handleEnemyDeath` | createGame | 2632-2688 | 57 |
| `sim` | createGame | 2746-3335 | 590 |
| `sync` | createGame | 3382-3585 | 204 |
| `openAchievements` | createGame | 3593-3596 | 4 |
| `setOath` | createGame | 4050-4054 | 5 |
| `toggleModifier` | createGame | 4056-4060 | 5 |
| `toggleOption` | createGame | 4093-4098 | 6 |
| `setDifficulty` | createGame | 4100-4104 | 5 |
| `setTextSpeed` | createGame | 4105-4110 | 6 |
| `setDeadzone` | createGame | 4112-4117 | 6 |
| `armRebind` | createGame | 4119-4127 | 9 |
| `resetBinds` | createGame | 4129-4134 | 6 |
| `setVolume` | createGame | 4141-4146 | 6 |
| `setMusicVolume` | createGame | 4148-4153 | 6 |
| `setSfxVolume` | createGame | 4155-4160 | 6 |
| `abandon` | createGame | 4162-4181 | 20 |
| `presentEnding` | createGame | 4183-4223 | 41 |

### room (50 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 205-222 | 18 |
| `room` | createGame | 655 | 1 |
| `roomCleared` | createGame | 659 | 1 |
| `roomRewardClaimed` | createGame | 660 | 1 |
| `roomTookDamage` | createGame | 661 | 1 |
| `roomsClearedCount` | createGame | 662 | 1 |
| `hallEntry` | createGame | 667-668 | 2 |
| `noHitRooms` | createGame | 688 | 1 |
| `areaId` | createGame | 690 | 1 |
| `tickAudio` | createGame | 801-821 | 21 |
| `syncBuild` | createGame | 879-890 | 12 |
| `rulesFor` | createGame | 892-902 | 11 |
| `foeScale` | createGame | 904-905 | 2 |
| `buildTitleRoom` | createGame | 962-1003 | 42 |
| `sideQuestAtMarker` | createGame | 1009-1011 | 3 |
| `paintChart` | createGame | 1013-1028 | 16 |
| `currentTravelNode` | createGame | 1112-1114 | 3 |
| `renderTravelPanel` | createGame | 1128-1151 | 24 |
| `travelTo` | createGame | 1153-1186 | 34 |
| `toggleCustomMarker` | createGame | 1188-1214 | 27 |
| `revealFog` | createGame | 1233-1246 | 14 |
| `drawMinimap` | createGame | 1248-1262 | 15 |
| `tickQuest` | createGame | 1270-1389 | 120 |
| `addStoryToRoom` | createGame | 1391-1454 | 64 |
| `merchantHere` | createGame | 1456 | 1 |
| `merchantBark` | createGame | 1458-1473 | 16 |
| `grantWorldGear` | createGame | 1486-1506 | 21 |
| `placeRelicPickup` | createGame | 1508-1518 | 11 |
| `grantPlacedRelic` | createGame | 1520-1537 | 18 |
| `grantRewardItem` | createGame | 1539-1555 | 17 |
| `applyShopEffect` | createGame | 1581-1614 | 34 |
| `talkToNpc` | createGame | 1687-1738 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1740-1766 | 27 |
| `enterArea` | createGame | 1768-1912 | 145 |
| `tryRevive` | createGame | 1914-1930 | 17 |
| `pickModal` | createGame | 2009-2096 | 88 |
| `finishRun` | createGame | 2098-2155 | 58 |
| `beginRun` | createGame | 2169-2349 | 181 |
| `snapshotRun` | createGame | 2374-2415 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2463-2477 | 15 |
| `damageEnemy` | createGame | 2478-2630 | 153 |
| `handleEnemyDeath` | createGame | 2632-2688 | 57 |
| `applyPlayerHurt` | createGame | 2690-2744 | 55 |
| `sim` | createGame | 2746-3335 | 590 |
| `aimPoint` | createGame | 3337-3367 | 31 |
| `sync` | createGame | 3382-3585 | 204 |
| `frame` | createGame | 3620-3927 | 308 |
| `castGrapple` | createGame | 3929-3980 | 52 |
| `castRiposte` | createGame | 3982-4018 | 37 |
| `abandon` | createGame | 4162-4181 | 20 |

### modal (25 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 193 | 1 |
| `Game` | module | 233-265 | 33 |
| `wellPact` | createGame | 679 | 1 |
| `shrineCd` | createGame | 703 | 1 |
| `modalMode` | createGame | 741 | 1 |
| `sanctuaryOptions` | createGame | 742 | 1 |
| `modalSelected` | createGame | 743 | 1 |
| `rebuildMarkers` | createGame | 1047-1081 | 35 |
| `renderTravelPanel` | createGame | 1128-1151 | 24 |
| `travelTo` | createGame | 1153-1186 | 34 |
| `tickQuest` | createGame | 1270-1389 | 120 |
| `openShop` | createGame | 1626-1634 | 9 |
| `talkToNpc` | createGame | 1687-1738 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1740-1766 | 27 |
| `enterArea` | createGame | 1768-1912 | 145 |
| `openSanctuaryModal` | createGame | 1932-1954 | 23 |
| `openShrineModal` | createGame | 1956-1982 | 27 |
| `openWellModal` | createGame | 1984-2007 | 24 |
| `pickModal` | createGame | 2009-2096 | 88 |
| `beginRun` | createGame | 2169-2349 | 181 |
| `sim` | createGame | 2746-3335 | 590 |
| `sync` | createGame | 3382-3585 | 204 |
| `frame` | createGame | 3620-3927 | 308 |
| `castGrapple` | createGame | 3929-3980 | 52 |
| `abandon` | createGame | 4162-4181 | 20 |

### frame (36 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 233-265 | 33 |
| `createGame` | module | 267-4529 | 4263 |
| `renderer` | createGame | 275 | 1 |
| `isWebGPU` | createGame | 285 | 1 |
| `particles` | createGame | 398 | 1 |
| `post` | createGame | 540 | 1 |
| `paused` | createGame | 681-682 | 2 |
| `syncRunStats` | createGame | 766-773 | 8 |
| `checkAchievements` | createGame | 774-785 | 12 |
| `journalData` | createGame | 786-799 | 14 |
| `tickAudio` | createGame | 801-821 | 21 |
| `syncBuild` | createGame | 879-890 | 12 |
| `applyQuality` | createGame | 936-950 | 15 |
| `renderTravelPanel` | createGame | 1128-1151 | 24 |
| `setMapOpen` | createGame | 1216-1231 | 16 |
| `questGlyphs` | createGame | 1264-1269 | 6 |
| `tickQuest` | createGame | 1270-1389 | 120 |
| `grantWorldGear` | createGame | 1486-1506 | 21 |
| `grantPlacedRelic` | createGame | 1520-1537 | 18 |
| `grantRewardItem` | createGame | 1539-1555 | 17 |
| `applyShopEffect` | createGame | 1581-1614 | 34 |
| `buyFromMerchant` | createGame | 1635-1671 | 37 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1740-1766 | 27 |
| `pickModal` | createGame | 2009-2096 | 88 |
| `finishRun` | createGame | 2098-2155 | 58 |
| `coachGlyphs` | createGame | 2157-2167 | 11 |
| `beginRun` | createGame | 2169-2349 | 181 |
| `applyPlayerHurt` | createGame | 2690-2744 | 55 |
| `sim` | createGame | 2746-3335 | 590 |
| `aimPoint` | createGame | 3337-3367 | 31 |
| `sync` | createGame | 3382-3585 | 204 |
| `frame` | createGame | 3620-3927 | 308 |
| `castRiposte` | createGame | 3982-4018 | 37 |
| `buySkill` | createGame | 4062-4077 | 16 |
| `respecSkills` | createGame | 4079-4091 | 13 |
| `presentEnding` | createGame | 4183-4223 | 41 |

## Clusters

22 clusters (17 non-loose, 5 loose); largest cluster 155 rows (largest non-loose 23); 350 of 350 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 13 | 184-4110 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `trackScreen`, `codexView`, `questGlyphs`, `grantSideReward`, `openJournal`, `openAchievements`, `setDifficulty`, `setTextSpeed` | `audio`, `journal`, `shop`, `meta`, `journalData`, `promptGlyph`, `gainShards`, `grantRewardItem`, `setPaused` |
| cluster-02 (settings-*) | 8 | 190-4134 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `applySettingsLive`, `promptGlyph`, `armRebind`, `resetBinds` | `input`, `opts`, `player`, `audio`, `damageNumbers`, `damagePalette`, `setVolume`, `setMusicVolume`, `setSfxVolume` |
| cluster-03 (fog-*) | 6 | 191-1101 | `FOG_KEY`, `fog`, `mapCellViews`, `minimapState`, `saveFog`, `refreshMinimapCells` | `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `player`, `visited`, `questTarget` |
| cluster-04 (save-*) | 23 | 192-2437 | `MARKER_KEY`, `extra`, `saveExtra`, `npcMarkers`, `markers`, `lastMapDraw`, `saveMarkers`, `runShards`, `areaId`, `elapsed`, `sideHudDirty`, `gainShards`, `sideQuestAtMarker`, `refreshMinimapMarkers`, `currentTravelNode`, `toggleCustomMarker`, `drawMinimap`, `merchantHere`, `merchantBark`, `advanceSide` +3 more | `audio`, `minimap`, `FAILED_TEXT`, `ALL_AREA_IDS`, `meta`, `saveCodex`, `player`, `input`, `dialogue`, `minimapState`, `projectToScreen`, `showMapStatus` +1 more |
| cluster-05 (checkpoint-*) | 4 | 193-1930 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 17 | 205-4060 | `E2EState`, `oathId`, `modifiers`, `room`, `roomCleared`, `roomRewardClaimed`, `entryDir`, `runStats`, `arena`, `journalData`, `rulesFor`, `foeScale`, `healAmount`, `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}`, `aimPoint`, `setOath`, `toggleModifier` | `runMods`, `setup`, `player`, `input`, `verbs`, `FOE_NAMES`, `camera`, `dusts`, `audio`, `raycaster`, `ndc`, `linkOpen` +3 more |
| cluster-07 (set-*) | 23 | 274-4139 | `viewport`, `camera`, `ownedRelics`, `buildStats`, `player`, `gearMarkers`, `minimap`, `started`, `runOver`, `riposteGauge`, `paused`, `mapOpen`, `silenceT`, `projectToScreen`, `gainFocus`, `setMapOpen`, `grantWorldGear`, `continueRun`, `saveOnLeave`, `openMapFromPause` +3 more | `audio`, `meta`, `syncBuild`, `opts`, `particles`, `playerRig`, `projVec`, `FOCUS_MAX`, `floatAt`, `pushTags`, `mapTravelEl`, `rebuildMarkers` +6 more |
| cluster-08 (backend-*) | 2 | 285-286 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (dialogue-*) | 4 | 531-756 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-10 (cycle-*) | 7 | 541-4048 | `grade`, `quality`, `applyQuality`, `cycleGrade`, `cycleQuality`, `setQuality`, `setGrade` | `post`, `GRADES`, `QUALITIES`, `opts`, `renderer`, `sun`, `particles` |
| cluster-11 (paint-*) | 2 | 590-1126 | `travelSelected`, `paintTravelSelection` | `mapTravelList` |
| cluster-12 (current-*) | 2 | 653-654 | `currentSeed`, `rng` | - |
| cluster-13 (quest-*) | 2 | 658-1008 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-14 (combo-*) | 7 | 665-872 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-15 (curse-*) | 9 | 676-2007 | `curse`, `boonName`, `curseName`, `wellPact`, `modalMode`, `sanctuaryOptions`, `modalSelected`, `openShrineModal`, `openWellModal` | `meta` |
| cluster-16 (coach-*) | 2 | 684-930 | `coachStep`, `noteCoach` | - |
| cluster-17 (add-*) | 2 | 714-934 | `trauma`, `addShake` | - |
| cluster-18 (loose (save)) | 34 | 233-4223 | `Game`, `autoSave`, `saveIndicator`, `lastFogSave`, `settingsMenu`, `runMods`, `syncRunStats`, `checkAchievements`, `rebuildMarkers`, `tickQuest`, `addStoryToRoom`, `grantRewardItem`, `shopData`, `buyFromMerchant`, `collectLore`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun` +14 more | `audio`, `meta`, `save`, `player`, `extra`, `opts`, `room`, `runOver`, `saveCodex`, `runStats`, `saveExtra`, `started` +227 more |
| cluster-19 (loose (room)) | 19 | 661-4018 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `buildTitleRoom`, `paintChart`, `renderTravelPanel`, `travelTo`, `revealFog`, `placeRelicPickup`, `grantPlacedRelic`, `applyShopEffect`, `pickModal`, `damageEnemy`, `applyPlayerHurt`, `frame`, `castGrapple`, `castRiposte` | `player`, `room`, `audio`, `floatAt`, `particles`, `buildStats`, `opts`, `areaId`, `extra`, `input`, `hitstop`, `meta` +130 more |
| cluster-20 (loose (modal)) | 3 | 703-1954 | `shrineCd`, `openShop`, `openSanctuaryModal` | `modalMode`, `extra`, `oathId`, `audio`, `shop`, `shopGreeting`, `started`, `runOver`, `runElapsed`, `sanctuaryOptions`, `modalSelected`, `runShardMult` +4 more |
| cluster-21 (loose (frame)) | 6 | 267-4529 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs`, `buySkill` | `scene`, `Game`, `forceGl`, `isWebGPU`, `meta`, `opts`, `oathId`, `camera`, `buildStats`, `player`, `input`, `audio` +3 more |
| cluster-22 (loose (none)) | 155 | 181-3619 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts` +135 more | `started`, `oathId`, `modifiers`, `player`, `paused`, `mapOpen`, `setPaused`, `particles`, `buildStats`, `dialogue`, `E2EState`, `settings` +11 more |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 181 | 1 | 2 | - | - |
| `QUALITIES` | module | 182 | 1 | 2 | - | - |
| `BLOCKED_TEXT` | module | 183 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 184 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 185 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 186-188 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 189 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 190 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 191 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 192 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 193 | 1 | 2 | modal | - |
| `MAP_MIN_X` | module | 194 | 1 | 1 | - | - |
| `MAP_MAX_X` | module | 195 | 1 | 1 | - | - |
| `MAP_MIN_Z` | module | 196 | 1 | 1 | - | - |
| `MAP_MAX_Z` | module | 197 | 1 | 1 | - | - |
| `NO_DAMAGE` | module | 198 | 1 | 1 | - | - |
| `GameOpts` | module | 200-203 | 4 | 1 | - | - |
| `E2EState` | module | 205-222 | 18 | 1 | room | - |
| `E2EHook` | module | 224-231 | 8 | 0 | - | - |
| `Game` | module | 233-265 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 267-4529 | 4263 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 268 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 269 | 1 | 0 | - | - |
| `weight` | createGame | 272 | 1 | 1 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 273 | 1 | 1 | - | - |
| `viewport` | createGame | 274 | 1 | 6 | - | pk-115-clock.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs |
| `renderer` | createGame | 275 | 1 | 4 | frame | pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 285 | 1 | 2 | frame | - |
| `backend` | createGame | 286 | 1 | 2 | - | pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 289 | 1 | 25 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 291 | 1 | 22 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 297-302 | 6 | 12 | save | - |
| `extra` | createGame | 303 | 1 | 19 | save | pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 309-314 | 6 | 9 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 315 | 1 | 1 | - | - |
| `opts` | createGame | 316-320 | 5 | 21 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 321 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 328-334 | 7 | 1 | save | - |
| `setup` | createGame | 335 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 336 | 1 | 14 | - | - |
| `modifiers` | createGame | 337 | 1 | 12 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 339 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 343 | 1 | 5 | - | pk-dress.test.mjs |
| `hemi` | createGame | 346 | 1 | 2 | - | - |
| `sun` | createGame | 349 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 360 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 364-370 | 7 | 2 | - | - |
| `ridge` | createGame | 371 | 1 | 1 | - | - |
| `moonMat` | createGame | 374-379 | 6 | 1 | - | - |
| `moon` | createGame | 380 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 383-390 | 8 | 2 | - | - |
| `mist` | createGame | 391 | 1 | 1 | - | - |
| `bank` | createGame | 396 | 1 | 15 | - | pk-d86-persistent-gear.test.mjs, pk-t111-systems.test.mjs |
| `particles` | createGame | 398 | 1 | 17 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 402 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 405 | 1 | 3 | - | - |
| `dusts` | createGame | 406 | 1 | 3 | - | - |
| `impacts` | createGame | 407 | 1 | 3 | - | - |
| `sparks` | createGame | 408 | 1 | 2 | - | - |
| `smokes` | createGame | 409 | 1 | 3 | - | - |
| `bolts` | createGame | 410 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 411 | 1 | 3 | - | - |
| `heals` | createGame | 412 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 413 | 1 | 2 | - | - |
| `bossRing` | createGame | 416 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 419 | 1 | 10 | - | pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs |
| `buildStats` | createGame | 420 | 1 | 20 | - | - |
| `playerRig` | createGame | 422-425 | 4 | 1 | - | - |
| `player` | createGame | 427 | 1 | 36 | - | pk-131-sanctum-len.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 430 | 1 | 16 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 433 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 437 | 1 | 41 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 442-447 | 6 | 1 | - | - |
| `dialogue` | createGame | 448-453 | 6 | 10 | save | pk-135-hud-caps.test.mjs, pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 454 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 455-457 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 458 | 1 | 2 | - | - |
| `shop` | createGame | 459-465 | 7 | 10 | - | pk-135-hud-caps.test.mjs, pk-c81-first-chapter.test.mjs, pk-d86-persistent-gear.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 466 | 1 | 3 | - | - |
| `lastShopBuyAt` | createGame | 467 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 468 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 469 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 470-476 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 477-483 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 484-489 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 490 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 491 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 492 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 493 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 494 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 495-500 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 501 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 502-507 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 510 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 511 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 512 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 513-520 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 528 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 529 | 1 | 4 | - | - |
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
| `markers` | createGame | 565 | 1 | 5 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-135-hud-coverage.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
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
| `room` | createGame | 655 | 1 | 25 | room | pk-131-sanctum-len.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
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
| `cleared` | createGame | 693 | 1 | 9 | - | pk-131-sanctum-len.test.mjs, pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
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
| `arena` | createGame | 734 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 735 | 1 | 2 | - | - |
| `arenaPending` | createGame | 736 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 737 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 738 | 1 | 2 | - | - |
| `modalMode` | createGame | 741 | 1 | 14 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 742 | 1 | 4 | modal | - |
| `modalSelected` | createGame | 743 | 1 | 4 | modal | - |
| `focus` | createGame | 745 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 746 | 1 | 3 | - | pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 748-756 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 757-763 | 7 | 3 | - | - |
| `codexView` | createGame | 764 | 1 | 2 | save | - |
| `codexTotals` | createGame | 765 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 766-773 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 774-785 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 786-799 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 801-821 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 823-831 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 833-838 | 6 | 3 | - | - |
| `floatAt` | createGame | 840-856 | 17 | 14 | - | - |
| `comboMult` | createGame | 858 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 860 | 1 | 5 | - | - |
| `runShardMult` | createGame | 861 | 1 | 5 | - | - |
| `gainShards` | createGame | 862-865 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 867-872 | 6 | 3 | - | - |
| `gainFocus` | createGame | 874-877 | 4 | 4 | - | - |
| `syncBuild` | createGame | 879-890 | 12 | 8 | room, frame | - |
| `rulesFor` | createGame | 892-902 | 11 | 1 | room | - |
| `foeScale` | createGame | 904-905 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 906 | 1 | 4 | - | - |
| `pushTags` | createGame | 908-923 | 16 | 8 | - | - |
| `noteCoach` | createGame | 925-930 | 6 | 4 | save | - |
| `addShake` | createGame | 932-934 | 3 | 5 | - | - |
| `applyQuality` | createGame | 936-950 | 15 | 2 | save, frame | - |
| `resetBursts` | createGame | 952-960 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 962-1003 | 42 | 1 | room | - |
| `questTarget` | createGame | 1005-1008 | 4 | 3 | - | - |
| `sideQuestAtMarker` | createGame | 1009-1011 | 3 | 1 | room | - |
| `paintChart` | createGame | 1013-1028 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1030 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1032 | 1 | 4 | - | - |
| `mapTravelList` | createGame | 1033 | 1 | 2 | - | - |
| `mapStatusEl` | createGame | 1034 | 1 | 1 | - | - |
| `refreshMinimapMarkers` | createGame | 1036-1045 | 10 | 2 | - | - |
| `rebuildMarkers` | createGame | 1047-1081 | 35 | 2 | save, modal | - |
| `refreshMinimapCells` | createGame | 1083-1101 | 19 | 1 | - | - |
| `placeMapTravel` | createGame | 1103-1110 | 8 | 1 | - | - |
| `currentTravelNode` | createGame | 1112-1114 | 3 | 2 | room | - |
| `showMapStatus` | createGame | 1116-1118 | 3 | 4 | - | - |
| `paintTravelSelection` | createGame | 1120-1126 | 7 | 1 | - | - |
| `renderTravelPanel` | createGame | 1128-1151 | 24 | 1 | room, modal, frame | - |
| `travelTo` | createGame | 1153-1186 | 34 | 2 | room, modal | - |
| `toggleCustomMarker` | createGame | 1188-1214 | 27 | 1 | save, room | - |
| `setMapOpen` | createGame | 1216-1231 | 16 | 6 | frame | - |
| `revealFog` | createGame | 1233-1246 | 14 | 1 | room | - |
| `drawMinimap` | createGame | 1248-1262 | 15 | 1 | room | - |
| `questGlyphs` | createGame | 1264-1269 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1270-1389 | 120 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1391-1454 | 64 | 1 | save, room | - |
| `merchantHere` | createGame | 1456 | 1 | 4 | room | - |
| `merchantBark` | createGame | 1458-1473 | 16 | 1 | room | - |
| `grantVerb` | createGame | 1475-1484 | 10 | 1 | - | - |
| `grantWorldGear` | createGame | 1486-1506 | 21 | 1 | save, room, frame | - |
| `placeRelicPickup` | createGame | 1508-1518 | 11 | 2 | room | - |
| `grantPlacedRelic` | createGame | 1520-1537 | 18 | 2 | room, frame | - |
| `grantRewardItem` | createGame | 1539-1555 | 17 | 2 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `grantSideReward` | createGame | 1557-1565 | 9 | 1 | save | - |
| `advanceSide` | createGame | 1567-1579 | 13 | 5 | save | pk-t111-systems.test.mjs |
| `applyShopEffect` | createGame | 1581-1614 | 34 | 1 | room, frame | - |
| `shopData` | createGame | 1616-1625 | 10 | 2 | save | - |
| `openShop` | createGame | 1626-1634 | 9 | 1 | modal | - |
| `buyFromMerchant` | createGame | 1635-1671 | 37 | 1 | save, frame | - |
| `collectLore` | createGame | 1673-1685 | 13 | 1 | save | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1687-1738 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1740-1766 | 27 | 4 | save, room, modal, frame | pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1768-1912 | 145 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1914-1930 | 17 | 1 | room | - |
| `openSanctuaryModal` | createGame | 1932-1954 | 23 | 1 | modal | - |
| `openShrineModal` | createGame | 1956-1982 | 27 | 1 | save, modal | - |
| `openWellModal` | createGame | 1984-2007 | 24 | 1 | modal | - |
| `pickModal` | createGame | 2009-2096 | 88 | 2 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `finishRun` | createGame | 2098-2155 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 2157-2167 | 11 | 2 | frame | - |
| `beginRun` | createGame | 2169-2349 | 181 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 2351 | 1 | 4 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 2355-2361 | 7 | 2 | save | - |
| `requestStart` | createGame | 2362-2366 | 5 | 2 | - | - |
| `clearRun` | createGame | 2369-2372 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 2374-2415 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 2416 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 2417 | 1 | 1 | save | - |
| `writeRun` | createGame | 2418-2437 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 2439 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 2441-2450 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 2452 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 2454-2456 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2463-2477 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 2478-2630 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2632-2688 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2690-2744 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2746-3335 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 3337-3367 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 3369-3380 | 12 | 1 | - | - |
| `sync` | createGame | 3382-3585 | 204 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3587-3592 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3593-3596 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3597-3607 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3608-3617 | 10 | 0 | - | - |
| `lastMs` | createGame | 3619 | 1 | 2 | - | - |
| `frame` | createGame | 3620-3927 | 308 | 1 | room, modal, frame | pk-115-clock.test.mjs, pk-127-sanctum-adds.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `castGrapple` | createGame | 3929-3980 | 52 | 1 | room, modal | - |
| `castRiposte` | createGame | 3982-4018 | 37 | 1 | room, frame | - |
| `setPaused` | createGame | 4020-4025 | 6 | 12 | - | pk-wire.test.mjs |
| `cycleGrade` | createGame | 4027-4031 | 5 | 2 | - | - |
| `cycleQuality` | createGame | 4033-4036 | 4 | 2 | - | - |
| `setQuality` | createGame | 4038-4041 | 4 | 2 | - | - |
| `setGrade` | createGame | 4043-4048 | 6 | 1 | - | - |
| `setOath` | createGame | 4050-4054 | 5 | 2 | save | - |
| `toggleModifier` | createGame | 4056-4060 | 5 | 1 | save | - |
| `buySkill` | createGame | 4062-4077 | 16 | 1 | frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs |
| `respecSkills` | createGame | 4079-4091 | 13 | 2 | frame | pk-r3-wiring.test.mjs |
| `toggleOption` | createGame | 4093-4098 | 6 | 2 | save | - |
| `setDifficulty` | createGame | 4100-4104 | 5 | 0 | save | - |
| `setTextSpeed` | createGame | 4105-4110 | 6 | 0 | save | - |
| `setDeadzone` | createGame | 4112-4117 | 6 | 1 | save | - |
| `armRebind` | createGame | 4119-4127 | 9 | 1 | save | - |
| `resetBinds` | createGame | 4129-4134 | 6 | 1 | save | pk-settings.test.mjs |
| `closeMap` | createGame | 4136-4139 | 4 | 1 | - | - |
| `setVolume` | createGame | 4141-4146 | 6 | 2 | save | - |
| `setMusicVolume` | createGame | 4148-4153 | 6 | 2 | save | pk-wire.test.mjs |
| `setSfxVolume` | createGame | 4155-4160 | 6 | 2 | save | pk-wire.test.mjs |
| `abandon` | createGame | 4162-4181 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 4183-4223 | 41 | 1 | save, frame | - |
