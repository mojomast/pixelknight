# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 4234 |
| `createGame` span | 270-4234 |
| **Total rows** | **326** |
| Card's figure | 238 |
| Difference from card | +88 |
| Module-level rows | 21 |
| Inside `createGame` | 305 |
| Kind `const` | 208 |
| Kind `function` | 1 |
| Kind `let` | 113 |
| Kind `type` | 4 |
| Mutable `let` | 113 |
| `const` function expressions (approximate regex) | 85 |
| Nested (4+ space) `const`/`let` lines, excluded | 326 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 403 |

The total is **326, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 113. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (254 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 113 strong components exceeded 30 rows and were split: one of 213 rows (lowest line 187) split 41 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 18 non-loose clusters, largest 29 rows (cap 30, met), and 203 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (53 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 187 | 1 |
| `SETTINGS_KEY` | module | 193 | 1 |
| `Game` | module | 236-268 | 33 |
| `save` | createGame | 294 | 1 |
| `saveCodex` | createGame | 300-305 | 6 |
| `extra` | createGame | 306 | 1 |
| `saveExtra` | createGame | 312-317 | 6 |
| `saveSettings` | createGame | 331-337 | 7 |
| `dialogue` | createGame | 451-456 | 6 |
| `autoSave` | createGame | 554 | 1 |
| `saveIndicator` | createGame | 555 | 1 |
| `lastFogSave` | createGame | 582 | 1 |
| `saveFog` | createGame | 593-599 | 7 |
| `saveMarkers` | createGame | 600-608 | 9 |
| `settingsMenu` | createGame | 631-644 | 14 |
| `hallEntry` | createGame | 668-669 | 2 |
| `runMods` | createGame | 720 | 1 |
| `run` | createGame | 736-751 | 16 |
| `codexView` | createGame | 782 | 1 |
| `syncRunStats` | createGame | 784-791 | 8 |
| `checkAchievements` | createGame | 792-803 | 12 |
| `noteCoach` | createGame | 943-948 | 6 |
| `applyQuality` | createGame | 954-968 | 15 |
| `rebuildMarkers` | createGame | 1065-1099 | 35 |
| `toggleCustomMarker` | createGame | 1206-1232 | 27 |
| `questGlyphs` | createGame | 1282-1287 | 6 |
| `tickQuest` | createGame | 1288-1407 | 120 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1487-1494 | 8 |
| `shopData` | createGame | 1531-1540 | 10 |
| `buyFromMerchant` | createGame | 1550-1586 | 37 |
| `{placeLorePages, collectLore}` | createGame | 1588-1593 | 6 |
| `talkToNpc` | createGame | 1595-1646 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1648-1674 | 27 |
| `enterArea` | createGame | 1676-1820 | 145 |
| `openShrineModal` | createGame | 1864-1890 | 27 |
| `finishRun` | createGame | 2006-2063 | 58 |
| `beginRun` | createGame | 2077-2257 | 181 |
| `loadoutPanel` | createGame | 2263-2269 | 7 |
| `clearRun` | createGame | 2277-2280 | 4 |
| `snapshotRun` | createGame | 2282-2323 | 42 |
| `lastRunSave` | createGame | 2324 | 1 |
| `saveFailureShown` | createGame | 2325 | 1 |
| `writeRun` | createGame | 2326-2345 | 20 |
| `hasSavedRun` | createGame | 2347 | 1 |
| `continueRun` | createGame | 2349-2358 | 10 |
| `saveOnLeave` | createGame | 2362-2364 | 3 |
| `handleEnemyDeath` | createGame | 2540-2596 | 57 |
| `sim` | createGame | 2654-3243 | 590 |
| `sync` | createGame | 3290-3493 | 204 |
| `openAchievements` | createGame | 3501-3504 | 4 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3855-3865 | 11 |
| `abandon` | createGame | 3867-3886 | 20 |
| `presentEnding` | createGame | 3888-3928 | 41 |

### room (47 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 208-225 | 18 |
| `room` | createGame | 656 | 1 |
| `roomCleared` | createGame | 660 | 1 |
| `roomRewardClaimed` | createGame | 661 | 1 |
| `roomTookDamage` | createGame | 662 | 1 |
| `roomsClearedCount` | createGame | 663 | 1 |
| `hallEntry` | createGame | 668-669 | 2 |
| `noHitRooms` | createGame | 689 | 1 |
| `areaId` | createGame | 691 | 1 |
| `tickAudio` | createGame | 819-839 | 21 |
| `syncBuild` | createGame | 897-908 | 12 |
| `rulesFor` | createGame | 910-920 | 11 |
| `foeScale` | createGame | 922-923 | 2 |
| `buildTitleRoom` | createGame | 980-1021 | 42 |
| `sideQuestAtMarker` | createGame | 1027-1029 | 3 |
| `paintChart` | createGame | 1031-1046 | 16 |
| `currentTravelNode` | createGame | 1130-1132 | 3 |
| `renderTravelPanel` | createGame | 1146-1169 | 24 |
| `travelTo` | createGame | 1171-1204 | 34 |
| `toggleCustomMarker` | createGame | 1206-1232 | 27 |
| `revealFog` | createGame | 1251-1264 | 14 |
| `drawMinimap` | createGame | 1266-1280 | 15 |
| `tickQuest` | createGame | 1288-1407 | 120 |
| `addStoryToRoom` | createGame | 1409-1466 | 58 |
| `merchantHere` | createGame | 1468 | 1 |
| `merchantBark` | createGame | 1470-1485 | 16 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1487-1494 | 8 |
| `applyShopEffect` | createGame | 1496-1529 | 34 |
| `{placeLorePages, collectLore}` | createGame | 1588-1593 | 6 |
| `talkToNpc` | createGame | 1595-1646 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1648-1674 | 27 |
| `enterArea` | createGame | 1676-1820 | 145 |
| `tryRevive` | createGame | 1822-1838 | 17 |
| `pickModal` | createGame | 1917-2004 | 88 |
| `finishRun` | createGame | 2006-2063 | 58 |
| `beginRun` | createGame | 2077-2257 | 181 |
| `snapshotRun` | createGame | 2282-2323 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2371-2385 | 15 |
| `damageEnemy` | createGame | 2386-2538 | 153 |
| `handleEnemyDeath` | createGame | 2540-2596 | 57 |
| `applyPlayerHurt` | createGame | 2598-2652 | 55 |
| `sim` | createGame | 2654-3243 | 590 |
| `aimPoint` | createGame | 3245-3275 | 31 |
| `sync` | createGame | 3290-3493 | 204 |
| `frame` | createGame | 3528-3835 | 308 |
| `{castGrapple, castRiposte}` | createGame | 3837-3853 | 17 |
| `abandon` | createGame | 3867-3886 | 20 |

### modal (25 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 196 | 1 |
| `Game` | module | 236-268 | 33 |
| `wellPact` | createGame | 680 | 1 |
| `shrineCd` | createGame | 704 | 1 |
| `modalMode` | createGame | 759 | 1 |
| `sanctuaryOptions` | createGame | 760 | 1 |
| `modalSelected` | createGame | 761 | 1 |
| `rebuildMarkers` | createGame | 1065-1099 | 35 |
| `renderTravelPanel` | createGame | 1146-1169 | 24 |
| `travelTo` | createGame | 1171-1204 | 34 |
| `tickQuest` | createGame | 1288-1407 | 120 |
| `openShop` | createGame | 1541-1549 | 9 |
| `talkToNpc` | createGame | 1595-1646 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1648-1674 | 27 |
| `enterArea` | createGame | 1676-1820 | 145 |
| `openSanctuaryModal` | createGame | 1840-1862 | 23 |
| `openShrineModal` | createGame | 1864-1890 | 27 |
| `openWellModal` | createGame | 1892-1915 | 24 |
| `pickModal` | createGame | 1917-2004 | 88 |
| `beginRun` | createGame | 2077-2257 | 181 |
| `sim` | createGame | 2654-3243 | 590 |
| `sync` | createGame | 3290-3493 | 204 |
| `frame` | createGame | 3528-3835 | 308 |
| `{castGrapple, castRiposte}` | createGame | 3837-3853 | 17 |
| `abandon` | createGame | 3867-3886 | 20 |

### frame (32 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 236-268 | 33 |
| `createGame` | module | 270-4234 | 3965 |
| `renderer` | createGame | 278 | 1 |
| `isWebGPU` | createGame | 288 | 1 |
| `particles` | createGame | 401 | 1 |
| `post` | createGame | 541 | 1 |
| `paused` | createGame | 682-683 | 2 |
| `syncRunStats` | createGame | 784-791 | 8 |
| `checkAchievements` | createGame | 792-803 | 12 |
| `journalData` | createGame | 804-817 | 14 |
| `tickAudio` | createGame | 819-839 | 21 |
| `syncBuild` | createGame | 897-908 | 12 |
| `applyQuality` | createGame | 954-968 | 15 |
| `renderTravelPanel` | createGame | 1146-1169 | 24 |
| `setMapOpen` | createGame | 1234-1249 | 16 |
| `questGlyphs` | createGame | 1282-1287 | 6 |
| `tickQuest` | createGame | 1288-1407 | 120 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1487-1494 | 8 |
| `applyShopEffect` | createGame | 1496-1529 | 34 |
| `buyFromMerchant` | createGame | 1550-1586 | 37 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1648-1674 | 27 |
| `pickModal` | createGame | 1917-2004 | 88 |
| `finishRun` | createGame | 2006-2063 | 58 |
| `coachGlyphs` | createGame | 2065-2075 | 11 |
| `beginRun` | createGame | 2077-2257 | 181 |
| `applyPlayerHurt` | createGame | 2598-2652 | 55 |
| `sim` | createGame | 2654-3243 | 590 |
| `aimPoint` | createGame | 3245-3275 | 31 |
| `sync` | createGame | 3290-3493 | 204 |
| `frame` | createGame | 3528-3835 | 308 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3855-3865 | 11 |
| `presentEnding` | createGame | 3888-3928 | 41 |

## Clusters

23 clusters (18 non-loose, 5 loose); largest cluster 148 rows (largest non-loose 29); 326 of 326 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (save-*) | 8 | 187-1287 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `runMods`, `codexView`, `healAmount`, `questGlyphs` | `meta`, `audio`, `promptGlyph` |
| cluster-02 (settings-*) | 6 | 193-856 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `applySettingsLive`, `promptGlyph` | `input`, `opts`, `player`, `audio`, `damageNumbers`, `damagePalette`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-03 (fog-*) | 6 | 194-1119 | `FOG_KEY`, `fog`, `mapCellViews`, `minimapState`, `saveFog`, `refreshMinimapCells` | `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `player`, `visited`, `questTarget` |
| cluster-04 (marker-*) | 4 | 195-1063 | `MARKER_KEY`, `markers`, `saveMarkers`, `refreshMinimapMarkers` | `input`, `audio`, `minimap` |
| cluster-05 (checkpoint-*) | 4 | 196-1838 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `run`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 29 | 208-3275 | `E2EState`, `extra`, `saveExtra`, `npcMarkers`, `loreMarkers`, `lastMapDraw`, `room`, `roomCleared`, `roomRewardClaimed`, `runShards`, `areaId`, `entryDir`, `elapsed`, `runStats`, `arena`, `journalData`, `gainShards`, `sideQuestAtMarker`, `currentTravelNode`, `drawMinimap` +9 more | `player`, `run`, `saveCodex`, `input`, `audio`, `verbs`, `FAILED_TEXT`, `FOE_NAMES`, `meta`, `camera`, `dusts`, `dialogue` +24 more |
| cluster-07 (open-*) | 27 | 277-3525 | `viewport`, `camera`, `journal`, `shopCloseGuard`, `shop`, `shopGreeting`, `minimap`, `started`, `runOver`, `runElapsed`, `curse`, `boonName`, `curseName`, `wellPact`, `paused`, `mapOpen`, `modalMode`, `sanctuaryOptions`, `modalSelected`, `projectToScreen` +7 more | `audio`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}`, `dialogue`, `meta`, `projVec`, `run`, `mapTravelEl`, `rebuildMarkers`, `placeMapTravel`, `showMapStatus`, `renderTravelPanel`, `merchantHere` +5 more |
| cluster-08 (backend-*) | 2 | 288-289 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (run-*) | 10 | 339-895 | `oathId`, `modifiers`, `ownedRelics`, `buildStats`, `player`, `riposteGauge`, `silenceT`, `runScoreMult`, `runShardMult`, `gainFocus` | `setup`, `meta`, `playerRig`, `FOCUS_MAX` |
| cluster-10 (dialogue-*) | 4 | 532-774 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-11 (active-*) | 3 | 535-3500 | `activeScreen`, `trackScreen`, `openJournal` | `audio`, `dialogue`, `journal`, `shop`, `journalData`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-12 (apply-*) | 3 | 542-968 | `grade`, `quality`, `applyQuality` | `opts`, `renderer`, `sun`, `particles`, `post`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-13 (paint-*) | 2 | 591-1144 | `travelSelected`, `paintTravelSelection` | `mapTravelList` |
| cluster-14 (current-*) | 2 | 654-655 | `currentSeed`, `rng` | - |
| cluster-15 (quest-*) | 2 | 659-1026 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-16 (combo-*) | 7 | 666-890 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-17 (coach-*) | 2 | 685-948 | `coachStep`, `noteCoach` | - |
| cluster-18 (add-*) | 2 | 715-952 | `trauma`, `addShake` | - |
| cluster-19 (loose (save)) | 30 | 236-3928 | `Game`, `autoSave`, `saveIndicator`, `lastFogSave`, `settingsMenu`, `run`, `syncRunStats`, `checkAchievements`, `rebuildMarkers`, `toggleCustomMarker`, `tickQuest`, `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}`, `shopData`, `buyFromMerchant`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun`, `loadoutPanel` +10 more | `player`, `save`, `audio`, `runOver`, `extra`, `room`, `meta`, `saveCodex`, `areaId`, `started`, `saveExtra`, `buildStats` +206 more |
| cluster-20 (loose (room)) | 18 | 662-3853 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `rulesFor`, `foeScale`, `buildTitleRoom`, `paintChart`, `renderTravelPanel`, `travelTo`, `revealFog`, `applyShopEffect`, `pickModal`, `damageEnemy`, `applyPlayerHurt`, `frame`, `{castGrapple, castRiposte}` | `player`, `room`, `audio`, `buildStats`, `floatAt`, `opts`, `particles`, `areaId`, `input`, `hitstop`, `meta`, `oathId` +122 more |
| cluster-21 (loose (modal)) | 2 | 704-1862 | `shrineCd`, `openSanctuaryModal` | `extra`, `oathId`, `modalMode`, `sanctuaryOptions`, `modalSelected`, `runShardMult`, `healAmount` |
| cluster-22 (loose (frame)) | 5 | 270-4234 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs` | `scene`, `Game`, `forceGl`, `isWebGPU`, `camera`, `input`, `promptGlyph` |
| cluster-23 (loose (none)) | 148 | 184-3527 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts` +128 more | `player`, `started`, `E2EState`, `settings`, `oathId`, `modifiers`, `camera`, `particles`, `settingsMenu`, `runOver`, `boonName`, `curseName` +8 more |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 184 | 1 | 1 | - | - |
| `QUALITIES` | module | 185 | 1 | 1 | - | - |
| `BLOCKED_TEXT` | module | 186 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 187 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 188 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 189-191 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 192 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 193 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 194 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 195 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 196 | 1 | 2 | modal | - |
| `MAP_MIN_X` | module | 197 | 1 | 1 | - | - |
| `MAP_MAX_X` | module | 198 | 1 | 1 | - | - |
| `MAP_MIN_Z` | module | 199 | 1 | 1 | - | - |
| `MAP_MAX_Z` | module | 200 | 1 | 1 | - | - |
| `NO_DAMAGE` | module | 201 | 1 | 1 | - | - |
| `GameOpts` | module | 203-206 | 4 | 1 | - | - |
| `E2EState` | module | 208-225 | 18 | 1 | room | - |
| `E2EHook` | module | 227-234 | 8 | 0 | - | - |
| `Game` | module | 236-268 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 270-4234 | 3965 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 271 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 272 | 1 | 0 | - | - |
| `weight` | createGame | 275 | 1 | 1 | - | pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 276 | 1 | 1 | - | - |
| `viewport` | createGame | 277 | 1 | 6 | - | pk-115-clock.test.mjs |
| `renderer` | createGame | 278 | 1 | 4 | frame | pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 288 | 1 | 2 | frame | - |
| `backend` | createGame | 289 | 1 | 2 | - | pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 292 | 1 | 18 | - | pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 294 | 1 | 18 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 300-305 | 6 | 11 | save | - |
| `extra` | createGame | 306 | 1 | 16 | save | pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 312-317 | 6 | 8 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 318 | 1 | 1 | - | - |
| `opts` | createGame | 319-323 | 5 | 14 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 324 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 331-337 | 7 | 1 | save | - |
| `setup` | createGame | 338 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 339 | 1 | 12 | - | - |
| `modifiers` | createGame | 340 | 1 | 11 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 342 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 346 | 1 | 5 | - | pk-dress.test.mjs |
| `hemi` | createGame | 349 | 1 | 2 | - | - |
| `sun` | createGame | 352 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 363 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 367-373 | 7 | 2 | - | - |
| `ridge` | createGame | 374 | 1 | 1 | - | - |
| `moonMat` | createGame | 377-382 | 6 | 1 | - | - |
| `moon` | createGame | 383 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 386-393 | 8 | 2 | - | - |
| `mist` | createGame | 394 | 1 | 1 | - | - |
| `bank` | createGame | 399 | 1 | 15 | - | pk-t111-systems.test.mjs |
| `particles` | createGame | 401 | 1 | 13 | frame | pk-mod-types.test.mjs |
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
| `ownedRelics` | createGame | 422 | 1 | 8 | - | pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs |
| `buildStats` | createGame | 423 | 1 | 17 | - | - |
| `playerRig` | createGame | 425-428 | 4 | 1 | - | - |
| `player` | createGame | 430 | 1 | 31 | - | pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 433 | 1 | 14 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 436 | 1 | 2 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 440 | 1 | 31 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 445-450 | 6 | 1 | - | - |
| `dialogue` | createGame | 451-456 | 6 | 10 | save | pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 457 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 458-460 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 461 | 1 | 2 | - | - |
| `shop` | createGame | 462-468 | 7 | 10 | - | pk-c81-first-chapter.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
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
| `npcMarkers` | createGame | 512 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 513 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 514 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 515-522 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 529 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 530 | 1 | 3 | - | - |
| `dialogueJobs` | createGame | 531 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 532 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 533 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 534 | 1 | 1 | - | - |
| `activeScreen` | createGame | 535 | 1 | 6 | - | - |
| `raycaster` | createGame | 537 | 1 | 1 | - | - |
| `ndc` | createGame | 538 | 1 | 1 | - | - |
| `projVec` | createGame | 539 | 1 | 1 | - | - |
| `post` | createGame | 541 | 1 | 4 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 542 | 1 | 4 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 543 | 1 | 5 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 546 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 547 | 1 | 1 | - | - |
| `damagePalette` | createGame | 548-553 | 6 | 2 | - | - |
| `autoSave` | createGame | 554 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 555 | 1 | 1 | save | - |
| `minimap` | createGame | 556 | 1 | 4 | - | pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 557 | 1 | 6 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 566 | 1 | 5 | - | pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `mapCellViews` | createGame | 572 | 1 | 2 | - | - |
| `minimapState` | createGame | 573-578 | 6 | 2 | - | - |
| `lastFogArea` | createGame | 579 | 1 | 2 | - | - |
| `lastFogCX` | createGame | 580 | 1 | 1 | - | - |
| `lastFogCZ` | createGame | 581 | 1 | 1 | - | - |
| `lastFogSave` | createGame | 582 | 1 | 1 | save | - |
| `fogDirty` | createGame | 583 | 1 | 3 | - | - |
| `lastMapDraw` | createGame | 584 | 1 | 1 | - | - |
| `chartDirty` | createGame | 585 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 586 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 587 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 588 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 589 | 1 | 1 | - | - |
| `travelOptions` | createGame | 590 | 1 | 2 | - | - |
| `travelSelected` | createGame | 591 | 1 | 3 | - | - |
| `saveFog` | createGame | 593-599 | 7 | 1 | save | - |
| `saveMarkers` | createGame | 600-608 | 9 | 2 | save | - |
| `applySettingsLive` | createGame | 609-629 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 631-644 | 14 | 3 | save | - |
| `currentSeed` | createGame | 654 | 1 | 4 | - | - |
| `rng` | createGame | 655 | 1 | 4 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `room` | createGame | 656 | 1 | 24 | room | pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 657 | 1 | 17 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 658 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 659 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 660 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs |
| `roomRewardClaimed` | createGame | 661 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 662 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 663 | 1 | 5 | room | - |
| `killsCount` | createGame | 664 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 665 | 1 | 2 | - | - |
| `score` | createGame | 666 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 667 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 668-669 | 2 | 2 | save, room | - |
| `hallRng` | createGame | 670 | 1 | 2 | - | - |
| `combo` | createGame | 671 | 1 | 6 | - | - |
| `maxCombo` | createGame | 672 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 673 | 1 | 5 | - | - |
| `runElapsed` | createGame | 674 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 675 | 1 | 3 | - | - |
| `boon` | createGame | 676 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 677 | 1 | 5 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 678 | 1 | 5 | - | - |
| `curseName` | createGame | 679 | 1 | 5 | - | - |
| `wellPact` | createGame | 680 | 1 | 4 | modal | - |
| `riposteGauge` | createGame | 681 | 1 | 6 | - | - |
| `paused` | createGame | 682-683 | 2 | 13 | frame | - |
| `travelFade` | createGame | 684 | 1 | 2 | - | - |
| `coachStep` | createGame | 685 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 686 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 687 | 1 | 4 | - | - |
| `damageTaken` | createGame | 688 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 689 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 690 | 1 | 3 | - | - |
| `areaId` | createGame | 691 | 1 | 18 | room | pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 692 | 1 | 7 | - | - |
| `visited` | createGame | 693 | 1 | 11 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 694 | 1 | 9 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 695 | 1 | 12 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 696 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 697 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 698 | 1 | 3 | - | - |
| `linkOpen` | createGame | 699 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 700 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 701 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 702 | 1 | 11 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 703 | 1 | 3 | - | - |
| `shrineCd` | createGame | 704 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 705 | 1 | 2 | - | - |
| `seenFoes` | createGame | 706 | 1 | 2 | - | - |
| `pendingTips` | createGame | 707 | 1 | 2 | - | - |
| `tipDelay` | createGame | 708 | 1 | 2 | - | - |
| `reachProblems` | createGame | 709 | 1 | 0 | - | - |
| `questShown` | createGame | 710 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 711 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 712 | 1 | 4 | - | - |
| `hitstop` | createGame | 713 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 714 | 1 | 5 | - | - |
| `trauma` | createGame | 715 | 1 | 3 | - | - |
| `acc` | createGame | 716 | 1 | 1 | - | - |
| `elapsed` | createGame | 717 | 1 | 9 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 718 | 1 | 1 | - | - |
| `runStats` | createGame | 719 | 1 | 11 | - | - |
| `runMods` | createGame | 720 | 1 | 6 | save | - |
| `damageFraction` | createGame | 721 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 722 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 723 | 1 | 3 | - | - |
| `endingRequested` | createGame | 724 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 725 | 1 | 3 | - | - |
| `endingReached` | createGame | 726 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 727 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 728 | 1 | 3 | - | - |
| `newAchievements` | createGame | 729 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 730 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 731 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 732 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 733 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 734 | 1 | 4 | - | - |
| `run` | createGame | 736-751 | 16 | 12 | save | pk-115-clock.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-runner.test.mjs, pk-mod-audioport.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-perf-stats.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `arena` | createGame | 752 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 753 | 1 | 2 | - | - |
| `arenaPending` | createGame | 754 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 755 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 756 | 1 | 2 | - | - |
| `modalMode` | createGame | 759 | 1 | 14 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 760 | 1 | 4 | modal | - |
| `modalSelected` | createGame | 761 | 1 | 4 | modal | - |
| `focus` | createGame | 763 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 764 | 1 | 3 | - | pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 766-774 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 775-781 | 7 | 3 | - | - |
| `codexView` | createGame | 782 | 1 | 2 | save | - |
| `codexTotals` | createGame | 783 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 784-791 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 792-803 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 804-817 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 819-839 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 841-849 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 851-856 | 6 | 3 | - | - |
| `floatAt` | createGame | 858-874 | 17 | 10 | - | - |
| `comboMult` | createGame | 876 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 878 | 1 | 5 | - | - |
| `runShardMult` | createGame | 879 | 1 | 5 | - | - |
| `gainShards` | createGame | 880-883 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 885-890 | 6 | 3 | - | - |
| `gainFocus` | createGame | 892-895 | 4 | 4 | - | - |
| `syncBuild` | createGame | 897-908 | 12 | 5 | room, frame | - |
| `rulesFor` | createGame | 910-920 | 11 | 1 | room | - |
| `foeScale` | createGame | 922-923 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 924 | 1 | 4 | - | - |
| `pushTags` | createGame | 926-941 | 16 | 7 | - | - |
| `noteCoach` | createGame | 943-948 | 6 | 4 | save | - |
| `addShake` | createGame | 950-952 | 3 | 5 | - | - |
| `applyQuality` | createGame | 954-968 | 15 | 1 | save, frame | - |
| `resetBursts` | createGame | 970-978 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 980-1021 | 42 | 1 | room | - |
| `questTarget` | createGame | 1023-1026 | 4 | 3 | - | - |
| `sideQuestAtMarker` | createGame | 1027-1029 | 3 | 1 | room | - |
| `paintChart` | createGame | 1031-1046 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1048 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1050 | 1 | 4 | - | - |
| `mapTravelList` | createGame | 1051 | 1 | 2 | - | - |
| `mapStatusEl` | createGame | 1052 | 1 | 1 | - | - |
| `refreshMinimapMarkers` | createGame | 1054-1063 | 10 | 2 | - | - |
| `rebuildMarkers` | createGame | 1065-1099 | 35 | 2 | save, modal | - |
| `refreshMinimapCells` | createGame | 1101-1119 | 19 | 1 | - | - |
| `placeMapTravel` | createGame | 1121-1128 | 8 | 1 | - | - |
| `currentTravelNode` | createGame | 1130-1132 | 3 | 2 | room | - |
| `showMapStatus` | createGame | 1134-1136 | 3 | 4 | - | - |
| `paintTravelSelection` | createGame | 1138-1144 | 7 | 1 | - | - |
| `renderTravelPanel` | createGame | 1146-1169 | 24 | 1 | room, modal, frame | - |
| `travelTo` | createGame | 1171-1204 | 34 | 2 | room, modal | - |
| `toggleCustomMarker` | createGame | 1206-1232 | 27 | 1 | save, room | - |
| `setMapOpen` | createGame | 1234-1249 | 16 | 6 | frame | - |
| `revealFog` | createGame | 1251-1264 | 14 | 1 | room | - |
| `drawMinimap` | createGame | 1266-1280 | 15 | 1 | room | - |
| `questGlyphs` | createGame | 1282-1287 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1288-1407 | 120 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1409-1466 | 58 | 1 | room | - |
| `merchantHere` | createGame | 1468 | 1 | 4 | room | - |
| `merchantBark` | createGame | 1470-1485 | 16 | 1 | room | - |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1487-1494 | 8 | 7 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `applyShopEffect` | createGame | 1496-1529 | 34 | 1 | room, frame | - |
| `shopData` | createGame | 1531-1540 | 10 | 2 | save | - |
| `openShop` | createGame | 1541-1549 | 9 | 1 | modal | - |
| `buyFromMerchant` | createGame | 1550-1586 | 37 | 1 | save, frame | - |
| `{placeLorePages, collectLore}` | createGame | 1588-1593 | 6 | 2 | save, room | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1595-1646 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1648-1674 | 27 | 4 | save, room, modal, frame | pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1676-1820 | 145 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1822-1838 | 17 | 1 | room | - |
| `openSanctuaryModal` | createGame | 1840-1862 | 23 | 1 | modal | - |
| `openShrineModal` | createGame | 1864-1890 | 27 | 1 | save, modal | - |
| `openWellModal` | createGame | 1892-1915 | 24 | 1 | modal | - |
| `pickModal` | createGame | 1917-2004 | 88 | 2 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `finishRun` | createGame | 2006-2063 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 2065-2075 | 11 | 2 | frame | - |
| `beginRun` | createGame | 2077-2257 | 181 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 2259 | 1 | 4 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 2263-2269 | 7 | 2 | save | - |
| `requestStart` | createGame | 2270-2274 | 5 | 2 | - | - |
| `clearRun` | createGame | 2277-2280 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 2282-2323 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 2324 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 2325 | 1 | 1 | save | - |
| `writeRun` | createGame | 2326-2345 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 2347 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 2349-2358 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 2360 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 2362-2364 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2371-2385 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 2386-2538 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2540-2596 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2598-2652 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2654-3243 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 3245-3275 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 3277-3288 | 12 | 1 | - | - |
| `sync` | createGame | 3290-3493 | 204 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3495-3500 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3501-3504 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3505-3515 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3516-3525 | 10 | 0 | - | - |
| `lastMs` | createGame | 3527 | 1 | 2 | - | - |
| `frame` | createGame | 3528-3835 | 308 | 1 | room, modal, frame | pk-115-clock.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `{castGrapple, castRiposte}` | createGame | 3837-3853 | 17 | 1 | room, modal | - |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3855-3865 | 11 | 15 | save, frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `abandon` | createGame | 3867-3886 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 3888-3928 | 41 | 1 | save, frame | - |
