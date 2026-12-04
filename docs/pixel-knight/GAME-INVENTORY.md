# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 4018 |
| `createGame` span | 272-4018 |
| **Total rows** | **320** |
| Card's figure | 238 |
| Difference from card | +82 |
| Module-level rows | 21 |
| Inside `createGame` | 299 |
| Kind `const` | 202 |
| Kind `function` | 1 |
| Kind `let` | 113 |
| Kind `type` | 4 |
| Mutable `let` | 113 |
| `const` function expressions (approximate regex) | 77 |
| Nested (4+ space) `const`/`let` lines, excluded | 309 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 403 |

The total is **320, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 113. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (250 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 113 strong components exceeded 30 rows and were split: one of 207 rows (lowest line 189) split 38 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 18 non-loose clusters, largest 29 rows (cap 30, met), and 209 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (51 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 189 | 1 |
| `SETTINGS_KEY` | module | 195 | 1 |
| `Game` | module | 238-270 | 33 |
| `save` | createGame | 296 | 1 |
| `saveCodex` | createGame | 302-307 | 6 |
| `extra` | createGame | 308 | 1 |
| `saveExtra` | createGame | 314-319 | 6 |
| `saveSettings` | createGame | 333-339 | 7 |
| `dialogue` | createGame | 453-458 | 6 |
| `autoSave` | createGame | 556 | 1 |
| `saveIndicator` | createGame | 557 | 1 |
| `lastFogSave` | createGame | 584 | 1 |
| `saveFog` | createGame | 595-601 | 7 |
| `saveMarkers` | createGame | 602-610 | 9 |
| `settingsMenu` | createGame | 633-646 | 14 |
| `hallEntry` | createGame | 670-671 | 2 |
| `runMods` | createGame | 722 | 1 |
| `run` | createGame | 738-753 | 16 |
| `codexView` | createGame | 784 | 1 |
| `syncRunStats` | createGame | 786-793 | 8 |
| `checkAchievements` | createGame | 794-805 | 12 |
| `noteCoach` | createGame | 945-950 | 6 |
| `applyQuality` | createGame | 956-970 | 15 |
| `rebuildMarkers` | createGame | 1067-1101 | 35 |
| `toggleCustomMarker` | createGame | 1208-1234 | 27 |
| `questGlyphs` | createGame | 1284-1289 | 6 |
| `tickQuest` | createGame | 1290-1409 | 120 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1489-1496 | 8 |
| `{openShop, buyFromMerchant}` | createGame | 1498-1520 | 23 |
| `{placeLorePages, collectLore}` | createGame | 1522-1527 | 6 |
| `talkToNpc` | createGame | 1529-1580 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1582-1608 | 27 |
| `enterArea` | createGame | 1610-1754 | 145 |
| `finishRun` | createGame | 1774-1831 | 58 |
| `beginRun` | createGame | 1845-2025 | 181 |
| `loadoutPanel` | createGame | 2031-2037 | 7 |
| `clearRun` | createGame | 2045-2048 | 4 |
| `snapshotRun` | createGame | 2050-2091 | 42 |
| `lastRunSave` | createGame | 2092 | 1 |
| `saveFailureShown` | createGame | 2093 | 1 |
| `writeRun` | createGame | 2094-2113 | 20 |
| `hasSavedRun` | createGame | 2115 | 1 |
| `continueRun` | createGame | 2117-2126 | 10 |
| `saveOnLeave` | createGame | 2130-2132 | 3 |
| `handleEnemyDeath` | createGame | 2308-2364 | 57 |
| `sim` | createGame | 2422-3011 | 590 |
| `sync` | createGame | 3058-3261 | 204 |
| `openAchievements` | createGame | 3269-3272 | 4 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3623-3633 | 11 |
| `abandon` | createGame | 3651-3670 | 20 |
| `presentEnding` | createGame | 3672-3712 | 41 |

### room (46 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 210-227 | 18 |
| `room` | createGame | 658 | 1 |
| `roomCleared` | createGame | 662 | 1 |
| `roomRewardClaimed` | createGame | 663 | 1 |
| `roomTookDamage` | createGame | 664 | 1 |
| `roomsClearedCount` | createGame | 665 | 1 |
| `hallEntry` | createGame | 670-671 | 2 |
| `noHitRooms` | createGame | 691 | 1 |
| `areaId` | createGame | 693 | 1 |
| `tickAudio` | createGame | 821-841 | 21 |
| `syncBuild` | createGame | 899-910 | 12 |
| `rulesFor` | createGame | 912-922 | 11 |
| `foeScale` | createGame | 924-925 | 2 |
| `buildTitleRoom` | createGame | 982-1023 | 42 |
| `sideQuestAtMarker` | createGame | 1029-1031 | 3 |
| `paintChart` | createGame | 1033-1048 | 16 |
| `currentTravelNode` | createGame | 1132-1134 | 3 |
| `renderTravelPanel` | createGame | 1148-1171 | 24 |
| `travelTo` | createGame | 1173-1206 | 34 |
| `toggleCustomMarker` | createGame | 1208-1234 | 27 |
| `revealFog` | createGame | 1253-1266 | 14 |
| `drawMinimap` | createGame | 1268-1282 | 15 |
| `tickQuest` | createGame | 1290-1409 | 120 |
| `addStoryToRoom` | createGame | 1411-1468 | 58 |
| `merchantHere` | createGame | 1470 | 1 |
| `merchantBark` | createGame | 1472-1487 | 16 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1489-1496 | 8 |
| `{placeLorePages, collectLore}` | createGame | 1522-1527 | 6 |
| `talkToNpc` | createGame | 1529-1580 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1582-1608 | 27 |
| `enterArea` | createGame | 1610-1754 | 145 |
| `tryRevive` | createGame | 1756-1772 | 17 |
| `finishRun` | createGame | 1774-1831 | 58 |
| `beginRun` | createGame | 1845-2025 | 181 |
| `snapshotRun` | createGame | 2050-2091 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2139-2153 | 15 |
| `damageEnemy` | createGame | 2154-2306 | 153 |
| `handleEnemyDeath` | createGame | 2308-2364 | 57 |
| `applyPlayerHurt` | createGame | 2366-2420 | 55 |
| `sim` | createGame | 2422-3011 | 590 |
| `aimPoint` | createGame | 3013-3043 | 31 |
| `sync` | createGame | 3058-3261 | 204 |
| `frame` | createGame | 3296-3603 | 308 |
| `{castGrapple, castRiposte}` | createGame | 3605-3621 | 17 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3635-3649 | 15 |
| `abandon` | createGame | 3651-3670 | 20 |

### modal (22 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 198 | 1 |
| `Game` | module | 238-270 | 33 |
| `wellPact` | createGame | 682 | 1 |
| `shrineCd` | createGame | 706 | 1 |
| `modalMode` | createGame | 761 | 1 |
| `sanctuaryOptions` | createGame | 762 | 1 |
| `modalSelected` | createGame | 763 | 1 |
| `rebuildMarkers` | createGame | 1067-1101 | 35 |
| `renderTravelPanel` | createGame | 1148-1171 | 24 |
| `travelTo` | createGame | 1173-1206 | 34 |
| `tickQuest` | createGame | 1290-1409 | 120 |
| `{openShop, buyFromMerchant}` | createGame | 1498-1520 | 23 |
| `talkToNpc` | createGame | 1529-1580 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1582-1608 | 27 |
| `enterArea` | createGame | 1610-1754 | 145 |
| `beginRun` | createGame | 1845-2025 | 181 |
| `sim` | createGame | 2422-3011 | 590 |
| `sync` | createGame | 3058-3261 | 204 |
| `frame` | createGame | 3296-3603 | 308 |
| `{castGrapple, castRiposte}` | createGame | 3605-3621 | 17 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3635-3649 | 15 |
| `abandon` | createGame | 3651-3670 | 20 |

### frame (31 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 238-270 | 33 |
| `createGame` | module | 272-4018 | 3747 |
| `renderer` | createGame | 280 | 1 |
| `isWebGPU` | createGame | 290 | 1 |
| `particles` | createGame | 403 | 1 |
| `post` | createGame | 543 | 1 |
| `paused` | createGame | 684-685 | 2 |
| `syncRunStats` | createGame | 786-793 | 8 |
| `checkAchievements` | createGame | 794-805 | 12 |
| `journalData` | createGame | 806-819 | 14 |
| `tickAudio` | createGame | 821-841 | 21 |
| `syncBuild` | createGame | 899-910 | 12 |
| `applyQuality` | createGame | 956-970 | 15 |
| `renderTravelPanel` | createGame | 1148-1171 | 24 |
| `setMapOpen` | createGame | 1236-1251 | 16 |
| `questGlyphs` | createGame | 1284-1289 | 6 |
| `tickQuest` | createGame | 1290-1409 | 120 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1489-1496 | 8 |
| `{openShop, buyFromMerchant}` | createGame | 1498-1520 | 23 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1582-1608 | 27 |
| `finishRun` | createGame | 1774-1831 | 58 |
| `coachGlyphs` | createGame | 1833-1843 | 11 |
| `beginRun` | createGame | 1845-2025 | 181 |
| `applyPlayerHurt` | createGame | 2366-2420 | 55 |
| `sim` | createGame | 2422-3011 | 590 |
| `aimPoint` | createGame | 3013-3043 | 31 |
| `sync` | createGame | 3058-3261 | 204 |
| `frame` | createGame | 3296-3603 | 308 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3623-3633 | 11 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3635-3649 | 15 |
| `presentEnding` | createGame | 3672-3712 | 41 |

## Clusters

23 clusters (18 non-loose, 5 loose); largest cluster 153 rows (largest non-loose 29); 320 of 320 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (save-*) | 8 | 189-1289 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `runMods`, `codexView`, `healAmount`, `questGlyphs` | `meta`, `audio`, `promptGlyph` |
| cluster-02 (settings-*) | 6 | 195-858 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `applySettingsLive`, `promptGlyph` | `input`, `opts`, `player`, `audio`, `damageNumbers`, `damagePalette`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-03 (fog-*) | 6 | 196-1121 | `FOG_KEY`, `fog`, `mapCellViews`, `minimapState`, `saveFog`, `refreshMinimapCells` | `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `player`, `visited`, `questTarget` |
| cluster-04 (marker-*) | 4 | 197-1065 | `MARKER_KEY`, `markers`, `saveMarkers`, `refreshMinimapMarkers` | `input`, `audio`, `minimap` |
| cluster-05 (checkpoint-*) | 4 | 198-1772 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `run`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 29 | 210-3043 | `E2EState`, `extra`, `saveExtra`, `npcMarkers`, `loreMarkers`, `lastMapDraw`, `room`, `roomCleared`, `roomRewardClaimed`, `runShards`, `areaId`, `entryDir`, `elapsed`, `runStats`, `arena`, `journalData`, `gainShards`, `sideQuestAtMarker`, `currentTravelNode`, `drawMinimap` +9 more | `player`, `run`, `saveCodex`, `input`, `audio`, `verbs`, `FAILED_TEXT`, `FOE_NAMES`, `meta`, `camera`, `dusts`, `dialogue` +24 more |
| cluster-07 (shop-*) | 15 | 279-3293 | `viewport`, `camera`, `journal`, `shopCloseGuard`, `shop`, `minimap`, `started`, `runOver`, `paused`, `mapOpen`, `projectToScreen`, `setMapOpen`, `continueRun`, `saveOnLeave`, `openMapFromPause` | `audio`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}`, `dialogue`, `projVec`, `run`, `mapTravelEl`, `rebuildMarkers`, `placeMapTravel`, `showMapStatus`, `renderTravelPanel`, `{openShop, buyFromMerchant}`, `beginRun` +2 more |
| cluster-08 (backend-*) | 2 | 290-291 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (run-*) | 10 | 341-897 | `oathId`, `modifiers`, `ownedRelics`, `buildStats`, `player`, `riposteGauge`, `silenceT`, `runScoreMult`, `runShardMult`, `gainFocus` | `setup`, `meta`, `playerRig`, `FOCUS_MAX` |
| cluster-10 (dialogue-*) | 4 | 534-776 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-11 (active-*) | 3 | 537-3268 | `activeScreen`, `trackScreen`, `openJournal` | `audio`, `dialogue`, `journal`, `shop`, `journalData`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-12 (apply-*) | 3 | 544-970 | `grade`, `quality`, `applyQuality` | `opts`, `renderer`, `sun`, `particles`, `post`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-13 (paint-*) | 2 | 593-1146 | `travelSelected`, `paintTravelSelection` | `mapTravelList` |
| cluster-14 (current-*) | 2 | 656-657 | `currentSeed`, `rng` | - |
| cluster-15 (quest-*) | 2 | 661-1028 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-16 (combo-*) | 7 | 668-892 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-17 (coach-*) | 2 | 687-950 | `coachStep`, `noteCoach` | - |
| cluster-18 (add-*) | 2 | 717-954 | `trauma`, `addShake` | - |
| cluster-19 (loose (save)) | 29 | 238-3712 | `Game`, `autoSave`, `saveIndicator`, `lastFogSave`, `settingsMenu`, `run`, `syncRunStats`, `checkAchievements`, `rebuildMarkers`, `toggleCustomMarker`, `tickQuest`, `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}`, `{openShop, buyFromMerchant}`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun`, `loadoutPanel`, `clearRun` +9 more | `player`, `audio`, `runOver`, `save`, `room`, `meta`, `saveCodex`, `started`, `areaId`, `extra`, `buildStats`, `modalMode` +202 more |
| cluster-20 (loose (room)) | 17 | 664-3649 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `rulesFor`, `foeScale`, `buildTitleRoom`, `paintChart`, `renderTravelPanel`, `travelTo`, `revealFog`, `damageEnemy`, `applyPlayerHurt`, `frame`, `{castGrapple, castRiposte}`, `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | `player`, `room`, `audio`, `opts`, `particles`, `buildStats`, `areaId`, `floatAt`, `input`, `hitstop`, `meta`, `oathId` +120 more |
| cluster-21 (loose (modal)) | 5 | 682-763 | `wellPact`, `shrineCd`, `modalMode`, `sanctuaryOptions`, `modalSelected` | - |
| cluster-22 (loose (frame)) | 5 | 272-4018 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs` | `scene`, `Game`, `forceGl`, `isWebGPU`, `camera`, `input`, `promptGlyph` |
| cluster-23 (loose (none)) | 153 | 186-3295 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts` +133 more | `player`, `started`, `E2EState`, `settings`, `oathId`, `modifiers`, `camera`, `particles`, `settingsMenu`, `runOver`, `paused`, `revives` +6 more |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 186 | 1 | 1 | - | - |
| `QUALITIES` | module | 187 | 1 | 1 | - | - |
| `BLOCKED_TEXT` | module | 188 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 189 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 190 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 191-193 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 194 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 195 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 196 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 197 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 198 | 1 | 2 | modal | - |
| `MAP_MIN_X` | module | 199 | 1 | 1 | - | - |
| `MAP_MAX_X` | module | 200 | 1 | 1 | - | - |
| `MAP_MIN_Z` | module | 201 | 1 | 1 | - | - |
| `MAP_MAX_Z` | module | 202 | 1 | 1 | - | - |
| `NO_DAMAGE` | module | 203 | 1 | 1 | - | - |
| `GameOpts` | module | 205-208 | 4 | 1 | - | - |
| `E2EState` | module | 210-227 | 18 | 1 | room | - |
| `E2EHook` | module | 229-236 | 8 | 0 | - | - |
| `Game` | module | 238-270 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 272-4018 | 3747 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 273 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 274 | 1 | 0 | - | - |
| `weight` | createGame | 277 | 1 | 1 | - | pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 278 | 1 | 1 | - | - |
| `viewport` | createGame | 279 | 1 | 6 | - | pk-115-clock.test.mjs |
| `renderer` | createGame | 280 | 1 | 4 | frame | pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 290 | 1 | 2 | frame | - |
| `backend` | createGame | 291 | 1 | 2 | - | pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 294 | 1 | 17 | - | pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 296 | 1 | 16 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 302-307 | 6 | 11 | save | - |
| `extra` | createGame | 308 | 1 | 13 | save | pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 314-319 | 6 | 8 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 320 | 1 | 1 | - | - |
| `opts` | createGame | 321-325 | 5 | 14 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 326 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 333-339 | 7 | 1 | save | - |
| `setup` | createGame | 340 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 341 | 1 | 11 | - | - |
| `modifiers` | createGame | 342 | 1 | 11 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 344 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 348 | 1 | 5 | - | pk-dress.test.mjs |
| `hemi` | createGame | 351 | 1 | 2 | - | - |
| `sun` | createGame | 354 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 365 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 369-375 | 7 | 2 | - | - |
| `ridge` | createGame | 376 | 1 | 1 | - | - |
| `moonMat` | createGame | 379-384 | 6 | 1 | - | - |
| `moon` | createGame | 385 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 388-395 | 8 | 2 | - | - |
| `mist` | createGame | 396 | 1 | 1 | - | - |
| `bank` | createGame | 401 | 1 | 15 | - | pk-d86-persistent-gear.test.mjs, pk-t111-systems.test.mjs |
| `particles` | createGame | 403 | 1 | 13 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 407 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 410 | 1 | 3 | - | - |
| `dusts` | createGame | 411 | 1 | 3 | - | - |
| `impacts` | createGame | 412 | 1 | 3 | - | - |
| `sparks` | createGame | 413 | 1 | 2 | - | - |
| `smokes` | createGame | 414 | 1 | 3 | - | - |
| `bolts` | createGame | 415 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 416 | 1 | 3 | - | - |
| `heals` | createGame | 417 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 418 | 1 | 2 | - | - |
| `bossRing` | createGame | 421 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 424 | 1 | 7 | - | pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs |
| `buildStats` | createGame | 425 | 1 | 17 | - | - |
| `playerRig` | createGame | 427-430 | 4 | 1 | - | - |
| `player` | createGame | 432 | 1 | 30 | - | pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 435 | 1 | 14 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 438 | 1 | 2 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 442 | 1 | 30 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 447-452 | 6 | 1 | - | - |
| `dialogue` | createGame | 453-458 | 6 | 10 | save | pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 459 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 460-462 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 463 | 1 | 2 | - | - |
| `shop` | createGame | 464-470 | 7 | 9 | - | pk-c81-first-chapter.test.mjs, pk-d86-persistent-gear.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 471 | 1 | 1 | - | - |
| `lastShopBuyAt` | createGame | 472 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 473 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 474 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 475-481 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 482-488 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 489-494 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 495 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 496 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 497 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 498 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 499 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 500-505 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 506 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 507-512 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 514 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 515 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 516 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 517-524 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 531 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 532 | 1 | 3 | - | - |
| `dialogueJobs` | createGame | 533 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 534 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 535 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 536 | 1 | 1 | - | - |
| `activeScreen` | createGame | 537 | 1 | 6 | - | - |
| `raycaster` | createGame | 539 | 1 | 1 | - | - |
| `ndc` | createGame | 540 | 1 | 1 | - | - |
| `projVec` | createGame | 541 | 1 | 1 | - | - |
| `post` | createGame | 543 | 1 | 4 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 544 | 1 | 4 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 545 | 1 | 5 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 548 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 549 | 1 | 1 | - | - |
| `damagePalette` | createGame | 550-555 | 6 | 2 | - | - |
| `autoSave` | createGame | 556 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 557 | 1 | 1 | save | - |
| `minimap` | createGame | 558 | 1 | 4 | - | pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 559 | 1 | 6 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 568 | 1 | 5 | - | pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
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
| `room` | createGame | 658 | 1 | 23 | room | pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 659 | 1 | 17 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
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
| `curse` | createGame | 679 | 1 | 4 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 680 | 1 | 4 | - | - |
| `curseName` | createGame | 681 | 1 | 4 | - | - |
| `wellPact` | createGame | 682 | 1 | 3 | modal | - |
| `riposteGauge` | createGame | 683 | 1 | 6 | - | - |
| `paused` | createGame | 684-685 | 2 | 13 | frame | - |
| `travelFade` | createGame | 686 | 1 | 2 | - | - |
| `coachStep` | createGame | 687 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 688 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 689 | 1 | 4 | - | - |
| `damageTaken` | createGame | 690 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 691 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 692 | 1 | 3 | - | - |
| `areaId` | createGame | 693 | 1 | 18 | room | pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 694 | 1 | 7 | - | - |
| `visited` | createGame | 695 | 1 | 11 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 696 | 1 | 9 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 697 | 1 | 12 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 698 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 699 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 700 | 1 | 3 | - | - |
| `linkOpen` | createGame | 701 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 702 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 703 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 704 | 1 | 11 | - | pk-hook4.test.mjs |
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
| `run` | createGame | 738-753 | 16 | 13 | save | pk-115-clock.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-runner.test.mjs, pk-mod-audioport.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-perf-stats.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `arena` | createGame | 754 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 755 | 1 | 2 | - | - |
| `arenaPending` | createGame | 756 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 757 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 758 | 1 | 2 | - | - |
| `modalMode` | createGame | 761 | 1 | 11 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 762 | 1 | 2 | modal | - |
| `modalSelected` | createGame | 763 | 1 | 2 | modal | - |
| `focus` | createGame | 765 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 766 | 1 | 3 | - | pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 768-776 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 777-783 | 7 | 3 | - | - |
| `codexView` | createGame | 784 | 1 | 2 | save | - |
| `codexTotals` | createGame | 785 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 786-793 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 794-805 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 806-819 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 821-841 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 843-851 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 853-858 | 6 | 3 | - | - |
| `floatAt` | createGame | 860-876 | 17 | 10 | - | - |
| `comboMult` | createGame | 878 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 880 | 1 | 5 | - | - |
| `runShardMult` | createGame | 881 | 1 | 4 | - | - |
| `gainShards` | createGame | 882-885 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 887-892 | 6 | 3 | - | - |
| `gainFocus` | createGame | 894-897 | 4 | 4 | - | - |
| `syncBuild` | createGame | 899-910 | 12 | 5 | room, frame | - |
| `rulesFor` | createGame | 912-922 | 11 | 1 | room | - |
| `foeScale` | createGame | 924-925 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 926 | 1 | 3 | - | - |
| `pushTags` | createGame | 928-943 | 16 | 7 | - | - |
| `noteCoach` | createGame | 945-950 | 6 | 4 | save | - |
| `addShake` | createGame | 952-954 | 3 | 5 | - | - |
| `applyQuality` | createGame | 956-970 | 15 | 1 | save, frame | - |
| `resetBursts` | createGame | 972-980 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 982-1023 | 42 | 1 | room | - |
| `questTarget` | createGame | 1025-1028 | 4 | 3 | - | - |
| `sideQuestAtMarker` | createGame | 1029-1031 | 3 | 1 | room | - |
| `paintChart` | createGame | 1033-1048 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1050 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1052 | 1 | 4 | - | - |
| `mapTravelList` | createGame | 1053 | 1 | 2 | - | - |
| `mapStatusEl` | createGame | 1054 | 1 | 1 | - | - |
| `refreshMinimapMarkers` | createGame | 1056-1065 | 10 | 2 | - | - |
| `rebuildMarkers` | createGame | 1067-1101 | 35 | 2 | save, modal | - |
| `refreshMinimapCells` | createGame | 1103-1121 | 19 | 1 | - | - |
| `placeMapTravel` | createGame | 1123-1130 | 8 | 1 | - | - |
| `currentTravelNode` | createGame | 1132-1134 | 3 | 2 | room | - |
| `showMapStatus` | createGame | 1136-1138 | 3 | 4 | - | - |
| `paintTravelSelection` | createGame | 1140-1146 | 7 | 1 | - | - |
| `renderTravelPanel` | createGame | 1148-1171 | 24 | 1 | room, modal, frame | - |
| `travelTo` | createGame | 1173-1206 | 34 | 2 | room, modal | - |
| `toggleCustomMarker` | createGame | 1208-1234 | 27 | 1 | save, room | - |
| `setMapOpen` | createGame | 1236-1251 | 16 | 6 | frame | - |
| `revealFog` | createGame | 1253-1266 | 14 | 1 | room | - |
| `drawMinimap` | createGame | 1268-1282 | 15 | 1 | room | - |
| `questGlyphs` | createGame | 1284-1289 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1290-1409 | 120 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1411-1468 | 58 | 1 | room | - |
| `merchantHere` | createGame | 1470 | 1 | 2 | room | - |
| `merchantBark` | createGame | 1472-1487 | 16 | 1 | room | - |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1489-1496 | 8 | 7 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `{openShop, buyFromMerchant}` | createGame | 1498-1520 | 23 | 2 | save, modal, frame | - |
| `{placeLorePages, collectLore}` | createGame | 1522-1527 | 6 | 2 | save, room | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1529-1580 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1582-1608 | 27 | 4 | save, room, modal, frame | pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1610-1754 | 145 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1756-1772 | 17 | 1 | room | - |
| `finishRun` | createGame | 1774-1831 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 1833-1843 | 11 | 2 | frame | - |
| `beginRun` | createGame | 1845-2025 | 181 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 2027 | 1 | 4 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 2031-2037 | 7 | 2 | save | - |
| `requestStart` | createGame | 2038-2042 | 5 | 2 | - | - |
| `clearRun` | createGame | 2045-2048 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 2050-2091 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 2092 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 2093 | 1 | 1 | save | - |
| `writeRun` | createGame | 2094-2113 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 2115 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 2117-2126 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 2128 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 2130-2132 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2139-2153 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 2154-2306 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2308-2364 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2366-2420 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2422-3011 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 3013-3043 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 3045-3056 | 12 | 1 | - | - |
| `sync` | createGame | 3058-3261 | 204 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3263-3268 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3269-3272 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3273-3283 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3284-3293 | 10 | 0 | - | - |
| `lastMs` | createGame | 3295 | 1 | 2 | - | - |
| `frame` | createGame | 3296-3603 | 308 | 1 | room, modal, frame | pk-115-clock.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `{castGrapple, castRiposte}` | createGame | 3605-3621 | 17 | 1 | room, modal | - |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3623-3633 | 11 | 14 | save, frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3635-3649 | 15 | 3 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `abandon` | createGame | 3651-3670 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 3672-3712 | 41 | 1 | save, frame | - |
