# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 4532 |
| `createGame` span | 268-4532 |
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

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (258 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 119 strong components exceeded 30 rows and were split: one of 231 rows (lowest line 185) split 47 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 17 non-loose clusters, largest 23 rows (cap 30, met), and 217 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (66 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 185 | 1 |
| `SETTINGS_KEY` | module | 191 | 1 |
| `Game` | module | 234-266 | 33 |
| `save` | createGame | 292 | 1 |
| `saveCodex` | createGame | 298-303 | 6 |
| `extra` | createGame | 304 | 1 |
| `saveExtra` | createGame | 310-315 | 6 |
| `saveSettings` | createGame | 329-335 | 7 |
| `dialogue` | createGame | 449-454 | 6 |
| `autoSave` | createGame | 554 | 1 |
| `saveIndicator` | createGame | 555 | 1 |
| `lastFogSave` | createGame | 582 | 1 |
| `saveFog` | createGame | 593-599 | 7 |
| `saveMarkers` | createGame | 600-608 | 9 |
| `settingsMenu` | createGame | 631-644 | 14 |
| `hallEntry` | createGame | 668-669 | 2 |
| `runMods` | createGame | 720 | 1 |
| `codexView` | createGame | 765 | 1 |
| `syncRunStats` | createGame | 767-774 | 8 |
| `checkAchievements` | createGame | 775-786 | 12 |
| `noteCoach` | createGame | 926-931 | 6 |
| `applyQuality` | createGame | 937-951 | 15 |
| `rebuildMarkers` | createGame | 1048-1082 | 35 |
| `toggleCustomMarker` | createGame | 1189-1215 | 27 |
| `questGlyphs` | createGame | 1265-1270 | 6 |
| `tickQuest` | createGame | 1271-1390 | 120 |
| `addStoryToRoom` | createGame | 1392-1455 | 64 |
| `grantWorldGear` | createGame | 1487-1507 | 21 |
| `grantRewardItem` | createGame | 1540-1556 | 17 |
| `grantSideReward` | createGame | 1558-1566 | 9 |
| `advanceSide` | createGame | 1568-1580 | 13 |
| `shopData` | createGame | 1617-1627 | 11 |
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
| `sim` | createGame | 2748-3337 | 590 |
| `sync` | createGame | 3384-3588 | 205 |
| `openAchievements` | createGame | 3596-3599 | 4 |
| `setOath` | createGame | 4053-4057 | 5 |
| `toggleModifier` | createGame | 4059-4063 | 5 |
| `toggleOption` | createGame | 4096-4101 | 6 |
| `setDifficulty` | createGame | 4103-4107 | 5 |
| `setTextSpeed` | createGame | 4108-4113 | 6 |
| `setDeadzone` | createGame | 4115-4120 | 6 |
| `armRebind` | createGame | 4122-4130 | 9 |
| `resetBinds` | createGame | 4132-4137 | 6 |
| `setVolume` | createGame | 4144-4149 | 6 |
| `setMusicVolume` | createGame | 4151-4156 | 6 |
| `setSfxVolume` | createGame | 4158-4163 | 6 |
| `abandon` | createGame | 4165-4184 | 20 |
| `presentEnding` | createGame | 4186-4226 | 41 |

### room (50 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 206-223 | 18 |
| `room` | createGame | 656 | 1 |
| `roomCleared` | createGame | 660 | 1 |
| `roomRewardClaimed` | createGame | 661 | 1 |
| `roomTookDamage` | createGame | 662 | 1 |
| `roomsClearedCount` | createGame | 663 | 1 |
| `hallEntry` | createGame | 668-669 | 2 |
| `noHitRooms` | createGame | 689 | 1 |
| `areaId` | createGame | 691 | 1 |
| `tickAudio` | createGame | 802-822 | 21 |
| `syncBuild` | createGame | 880-891 | 12 |
| `rulesFor` | createGame | 893-903 | 11 |
| `foeScale` | createGame | 905-906 | 2 |
| `buildTitleRoom` | createGame | 963-1004 | 42 |
| `sideQuestAtMarker` | createGame | 1010-1012 | 3 |
| `paintChart` | createGame | 1014-1029 | 16 |
| `currentTravelNode` | createGame | 1113-1115 | 3 |
| `renderTravelPanel` | createGame | 1129-1152 | 24 |
| `travelTo` | createGame | 1154-1187 | 34 |
| `toggleCustomMarker` | createGame | 1189-1215 | 27 |
| `revealFog` | createGame | 1234-1247 | 14 |
| `drawMinimap` | createGame | 1249-1263 | 15 |
| `tickQuest` | createGame | 1271-1390 | 120 |
| `addStoryToRoom` | createGame | 1392-1455 | 64 |
| `merchantHere` | createGame | 1457 | 1 |
| `merchantBark` | createGame | 1459-1474 | 16 |
| `grantWorldGear` | createGame | 1487-1507 | 21 |
| `placeRelicPickup` | createGame | 1509-1519 | 11 |
| `grantPlacedRelic` | createGame | 1521-1538 | 18 |
| `grantRewardItem` | createGame | 1540-1556 | 17 |
| `applyShopEffect` | createGame | 1582-1615 | 34 |
| `talkToNpc` | createGame | 1689-1740 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1742-1768 | 27 |
| `enterArea` | createGame | 1770-1914 | 145 |
| `tryRevive` | createGame | 1916-1932 | 17 |
| `pickModal` | createGame | 2011-2098 | 88 |
| `finishRun` | createGame | 2100-2157 | 58 |
| `beginRun` | createGame | 2171-2351 | 181 |
| `snapshotRun` | createGame | 2376-2417 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2465-2479 | 15 |
| `damageEnemy` | createGame | 2480-2632 | 153 |
| `handleEnemyDeath` | createGame | 2634-2690 | 57 |
| `applyPlayerHurt` | createGame | 2692-2746 | 55 |
| `sim` | createGame | 2748-3337 | 590 |
| `aimPoint` | createGame | 3339-3369 | 31 |
| `sync` | createGame | 3384-3588 | 205 |
| `frame` | createGame | 3623-3930 | 308 |
| `castGrapple` | createGame | 3932-3983 | 52 |
| `castRiposte` | createGame | 3985-4021 | 37 |
| `abandon` | createGame | 4165-4184 | 20 |

### modal (25 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 194 | 1 |
| `Game` | module | 234-266 | 33 |
| `wellPact` | createGame | 680 | 1 |
| `shrineCd` | createGame | 704 | 1 |
| `modalMode` | createGame | 742 | 1 |
| `sanctuaryOptions` | createGame | 743 | 1 |
| `modalSelected` | createGame | 744 | 1 |
| `rebuildMarkers` | createGame | 1048-1082 | 35 |
| `renderTravelPanel` | createGame | 1129-1152 | 24 |
| `travelTo` | createGame | 1154-1187 | 34 |
| `tickQuest` | createGame | 1271-1390 | 120 |
| `openShop` | createGame | 1628-1636 | 9 |
| `talkToNpc` | createGame | 1689-1740 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1742-1768 | 27 |
| `enterArea` | createGame | 1770-1914 | 145 |
| `openSanctuaryModal` | createGame | 1934-1956 | 23 |
| `openShrineModal` | createGame | 1958-1984 | 27 |
| `openWellModal` | createGame | 1986-2009 | 24 |
| `pickModal` | createGame | 2011-2098 | 88 |
| `beginRun` | createGame | 2171-2351 | 181 |
| `sim` | createGame | 2748-3337 | 590 |
| `sync` | createGame | 3384-3588 | 205 |
| `frame` | createGame | 3623-3930 | 308 |
| `castGrapple` | createGame | 3932-3983 | 52 |
| `abandon` | createGame | 4165-4184 | 20 |

### frame (36 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 234-266 | 33 |
| `createGame` | module | 268-4532 | 4265 |
| `renderer` | createGame | 276 | 1 |
| `isWebGPU` | createGame | 286 | 1 |
| `particles` | createGame | 399 | 1 |
| `post` | createGame | 541 | 1 |
| `paused` | createGame | 682-683 | 2 |
| `syncRunStats` | createGame | 767-774 | 8 |
| `checkAchievements` | createGame | 775-786 | 12 |
| `journalData` | createGame | 787-800 | 14 |
| `tickAudio` | createGame | 802-822 | 21 |
| `syncBuild` | createGame | 880-891 | 12 |
| `applyQuality` | createGame | 937-951 | 15 |
| `renderTravelPanel` | createGame | 1129-1152 | 24 |
| `setMapOpen` | createGame | 1217-1232 | 16 |
| `questGlyphs` | createGame | 1265-1270 | 6 |
| `tickQuest` | createGame | 1271-1390 | 120 |
| `grantWorldGear` | createGame | 1487-1507 | 21 |
| `grantPlacedRelic` | createGame | 1521-1538 | 18 |
| `grantRewardItem` | createGame | 1540-1556 | 17 |
| `applyShopEffect` | createGame | 1582-1615 | 34 |
| `buyFromMerchant` | createGame | 1637-1673 | 37 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1742-1768 | 27 |
| `pickModal` | createGame | 2011-2098 | 88 |
| `finishRun` | createGame | 2100-2157 | 58 |
| `coachGlyphs` | createGame | 2159-2169 | 11 |
| `beginRun` | createGame | 2171-2351 | 181 |
| `applyPlayerHurt` | createGame | 2692-2746 | 55 |
| `sim` | createGame | 2748-3337 | 590 |
| `aimPoint` | createGame | 3339-3369 | 31 |
| `sync` | createGame | 3384-3588 | 205 |
| `frame` | createGame | 3623-3930 | 308 |
| `castRiposte` | createGame | 3985-4021 | 37 |
| `buySkill` | createGame | 4065-4080 | 16 |
| `respecSkills` | createGame | 4082-4094 | 13 |
| `presentEnding` | createGame | 4186-4226 | 41 |

## Clusters

22 clusters (17 non-loose, 5 loose); largest cluster 155 rows (largest non-loose 23); 350 of 350 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 13 | 185-4113 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `trackScreen`, `codexView`, `questGlyphs`, `grantSideReward`, `openJournal`, `openAchievements`, `setDifficulty`, `setTextSpeed` | `audio`, `journal`, `shop`, `meta`, `journalData`, `promptGlyph`, `gainShards`, `grantRewardItem`, `setPaused` |
| cluster-02 (settings-*) | 8 | 191-4137 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `applySettingsLive`, `promptGlyph`, `armRebind`, `resetBinds` | `input`, `opts`, `player`, `audio`, `damageNumbers`, `damagePalette`, `setVolume`, `setMusicVolume`, `setSfxVolume` |
| cluster-03 (fog-*) | 6 | 192-1102 | `FOG_KEY`, `fog`, `mapCellViews`, `minimapState`, `saveFog`, `refreshMinimapCells` | `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `player`, `visited`, `questTarget` |
| cluster-04 (save-*) | 23 | 193-2439 | `MARKER_KEY`, `extra`, `saveExtra`, `npcMarkers`, `markers`, `lastMapDraw`, `saveMarkers`, `runShards`, `areaId`, `elapsed`, `sideHudDirty`, `gainShards`, `sideQuestAtMarker`, `refreshMinimapMarkers`, `currentTravelNode`, `toggleCustomMarker`, `drawMinimap`, `merchantHere`, `merchantBark`, `advanceSide` +3 more | `audio`, `minimap`, `FAILED_TEXT`, `ALL_AREA_IDS`, `meta`, `saveCodex`, `player`, `input`, `dialogue`, `minimapState`, `projectToScreen`, `showMapStatus` +1 more |
| cluster-05 (checkpoint-*) | 4 | 194-1932 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 17 | 206-4063 | `E2EState`, `oathId`, `modifiers`, `room`, `roomCleared`, `roomRewardClaimed`, `entryDir`, `runStats`, `arena`, `journalData`, `rulesFor`, `foeScale`, `healAmount`, `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}`, `aimPoint`, `setOath`, `toggleModifier` | `runMods`, `setup`, `player`, `input`, `verbs`, `FOE_NAMES`, `camera`, `dusts`, `audio`, `raycaster`, `ndc`, `linkOpen` +3 more |
| cluster-07 (set-*) | 23 | 275-4142 | `viewport`, `camera`, `ownedRelics`, `buildStats`, `player`, `gearMarkers`, `minimap`, `started`, `runOver`, `riposteGauge`, `paused`, `mapOpen`, `silenceT`, `projectToScreen`, `gainFocus`, `setMapOpen`, `grantWorldGear`, `continueRun`, `saveOnLeave`, `openMapFromPause` +3 more | `audio`, `meta`, `syncBuild`, `opts`, `particles`, `playerRig`, `projVec`, `FOCUS_MAX`, `floatAt`, `pushTags`, `mapTravelEl`, `rebuildMarkers` +6 more |
| cluster-08 (backend-*) | 2 | 286-287 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (dialogue-*) | 4 | 532-757 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-10 (cycle-*) | 7 | 542-4051 | `grade`, `quality`, `applyQuality`, `cycleGrade`, `cycleQuality`, `setQuality`, `setGrade` | `post`, `GRADES`, `QUALITIES`, `opts`, `renderer`, `sun`, `particles` |
| cluster-11 (paint-*) | 2 | 591-1127 | `travelSelected`, `paintTravelSelection` | `mapTravelList` |
| cluster-12 (current-*) | 2 | 654-655 | `currentSeed`, `rng` | - |
| cluster-13 (quest-*) | 2 | 659-1009 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-14 (combo-*) | 7 | 666-873 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-15 (curse-*) | 9 | 677-2009 | `curse`, `boonName`, `curseName`, `wellPact`, `modalMode`, `sanctuaryOptions`, `modalSelected`, `openShrineModal`, `openWellModal` | `meta` |
| cluster-16 (coach-*) | 2 | 685-931 | `coachStep`, `noteCoach` | - |
| cluster-17 (add-*) | 2 | 715-935 | `trauma`, `addShake` | - |
| cluster-18 (loose (save)) | 34 | 234-4226 | `Game`, `autoSave`, `saveIndicator`, `lastFogSave`, `settingsMenu`, `runMods`, `syncRunStats`, `checkAchievements`, `rebuildMarkers`, `tickQuest`, `addStoryToRoom`, `grantRewardItem`, `shopData`, `buyFromMerchant`, `collectLore`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun` +14 more | `audio`, `meta`, `save`, `player`, `extra`, `opts`, `room`, `runOver`, `saveCodex`, `runStats`, `saveExtra`, `ownedRelics` +227 more |
| cluster-19 (loose (room)) | 19 | 662-4021 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `buildTitleRoom`, `paintChart`, `renderTravelPanel`, `travelTo`, `revealFog`, `placeRelicPickup`, `grantPlacedRelic`, `applyShopEffect`, `pickModal`, `damageEnemy`, `applyPlayerHurt`, `frame`, `castGrapple`, `castRiposte` | `player`, `room`, `audio`, `floatAt`, `particles`, `buildStats`, `opts`, `areaId`, `extra`, `input`, `hitstop`, `meta` +130 more |
| cluster-20 (loose (modal)) | 3 | 704-1956 | `shrineCd`, `openShop`, `openSanctuaryModal` | `modalMode`, `extra`, `oathId`, `audio`, `shop`, `shopGreeting`, `started`, `runOver`, `runElapsed`, `sanctuaryOptions`, `modalSelected`, `runShardMult` +4 more |
| cluster-21 (loose (frame)) | 6 | 268-4532 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs`, `buySkill` | `scene`, `Game`, `forceGl`, `isWebGPU`, `meta`, `opts`, `oathId`, `camera`, `buildStats`, `player`, `input`, `audio` +3 more |
| cluster-22 (loose (none)) | 155 | 182-3622 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts` +135 more | `started`, `oathId`, `modifiers`, `player`, `paused`, `mapOpen`, `setPaused`, `particles`, `buildStats`, `dialogue`, `E2EState`, `settings` +11 more |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 182 | 1 | 2 | - | - |
| `QUALITIES` | module | 183 | 1 | 2 | - | - |
| `BLOCKED_TEXT` | module | 184 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 185 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 186 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 187-189 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 190 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 191 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 192 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 193 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 194 | 1 | 2 | modal | - |
| `MAP_MIN_X` | module | 195 | 1 | 1 | - | - |
| `MAP_MAX_X` | module | 196 | 1 | 1 | - | - |
| `MAP_MIN_Z` | module | 197 | 1 | 1 | - | - |
| `MAP_MAX_Z` | module | 198 | 1 | 1 | - | - |
| `NO_DAMAGE` | module | 199 | 1 | 1 | - | - |
| `GameOpts` | module | 201-204 | 4 | 1 | - | - |
| `E2EState` | module | 206-223 | 18 | 1 | room | - |
| `E2EHook` | module | 225-232 | 8 | 0 | - | - |
| `Game` | module | 234-266 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 268-4532 | 4265 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 269 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 270 | 1 | 0 | - | - |
| `weight` | createGame | 273 | 1 | 1 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 274 | 1 | 1 | - | - |
| `viewport` | createGame | 275 | 1 | 6 | - | pk-115-clock.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs |
| `renderer` | createGame | 276 | 1 | 4 | frame | pk-120-machine-class.test.mjs, pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 286 | 1 | 2 | frame | - |
| `backend` | createGame | 287 | 1 | 2 | - | pk-120-machine-class.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 290 | 1 | 25 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 292 | 1 | 22 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 298-303 | 6 | 12 | save | - |
| `extra` | createGame | 304 | 1 | 19 | save | pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 310-315 | 6 | 9 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 316 | 1 | 1 | - | - |
| `opts` | createGame | 317-321 | 5 | 21 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 322 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 329-335 | 7 | 1 | save | - |
| `setup` | createGame | 336 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 337 | 1 | 14 | - | - |
| `modifiers` | createGame | 338 | 1 | 12 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 340 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 344 | 1 | 5 | - | pk-133-exit-indicator.test.mjs, pk-dress.test.mjs |
| `hemi` | createGame | 347 | 1 | 2 | - | - |
| `sun` | createGame | 350 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 361 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 365-371 | 7 | 2 | - | - |
| `ridge` | createGame | 372 | 1 | 1 | - | - |
| `moonMat` | createGame | 375-380 | 6 | 1 | - | - |
| `moon` | createGame | 381 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 384-391 | 8 | 2 | - | - |
| `mist` | createGame | 392 | 1 | 1 | - | - |
| `bank` | createGame | 397 | 1 | 15 | - | pk-d86-persistent-gear.test.mjs, pk-t111-systems.test.mjs |
| `particles` | createGame | 399 | 1 | 17 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 403 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 406 | 1 | 3 | - | - |
| `dusts` | createGame | 407 | 1 | 3 | - | - |
| `impacts` | createGame | 408 | 1 | 3 | - | - |
| `sparks` | createGame | 409 | 1 | 2 | - | - |
| `smokes` | createGame | 410 | 1 | 3 | - | - |
| `bolts` | createGame | 411 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 412 | 1 | 3 | - | - |
| `heals` | createGame | 413 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 414 | 1 | 2 | - | - |
| `bossRing` | createGame | 417 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 420 | 1 | 11 | - | pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs |
| `buildStats` | createGame | 421 | 1 | 20 | - | - |
| `playerRig` | createGame | 423-426 | 4 | 1 | - | - |
| `player` | createGame | 428 | 1 | 36 | - | pk-131-sanctum-len.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 431 | 1 | 16 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 434 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 438 | 1 | 41 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 443-448 | 6 | 1 | - | - |
| `dialogue` | createGame | 449-454 | 6 | 10 | save | pk-135-hud-caps.test.mjs, pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 455 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 456-458 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 459 | 1 | 2 | - | - |
| `shop` | createGame | 460-466 | 7 | 10 | - | pk-135-hud-caps.test.mjs, pk-c81-first-chapter.test.mjs, pk-d86-persistent-gear.test.mjs, pk-f43-chapel-markers.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 467 | 1 | 3 | - | - |
| `lastShopBuyAt` | createGame | 468 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 469 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 470 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 471-477 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 478-484 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 485-490 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 491 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 492 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 493 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 494 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 495 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 496-501 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 502 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 503-508 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 511 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 512 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 513 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 514-521 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 529 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 530 | 1 | 4 | - | - |
| `dialogueJobs` | createGame | 531 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 532 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 533 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 534 | 1 | 1 | - | - |
| `activeScreen` | createGame | 535 | 1 | 6 | - | - |
| `raycaster` | createGame | 537 | 1 | 1 | - | - |
| `ndc` | createGame | 538 | 1 | 1 | - | - |
| `projVec` | createGame | 539 | 1 | 1 | - | - |
| `post` | createGame | 541 | 1 | 5 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 542 | 1 | 5 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 543 | 1 | 7 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 546 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 547 | 1 | 1 | - | - |
| `damagePalette` | createGame | 548-553 | 6 | 2 | - | - |
| `autoSave` | createGame | 554 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 555 | 1 | 1 | save | - |
| `minimap` | createGame | 556 | 1 | 4 | - | pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 557 | 1 | 6 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 566 | 1 | 5 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-coverage.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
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
| `room` | createGame | 656 | 1 | 25 | room | pk-131-sanctum-len.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 657 | 1 | 19 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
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
| `paused` | createGame | 682-683 | 2 | 14 | frame | - |
| `travelFade` | createGame | 684 | 1 | 2 | - | - |
| `coachStep` | createGame | 685 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 686 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 687 | 1 | 4 | - | - |
| `damageTaken` | createGame | 688 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 689 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 690 | 1 | 3 | - | - |
| `areaId` | createGame | 691 | 1 | 18 | room | pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 692 | 1 | 7 | - | - |
| `visited` | createGame | 693 | 1 | 11 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 694 | 1 | 9 | - | pk-131-sanctum-len.test.mjs, pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-g85-find-once.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 695 | 1 | 13 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 696 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 697 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 698 | 1 | 3 | - | - |
| `linkOpen` | createGame | 699 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 700 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 701 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 702 | 1 | 12 | - | pk-hook4.test.mjs |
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
| `arena` | createGame | 735 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-g85-find-once.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 736 | 1 | 2 | - | - |
| `arenaPending` | createGame | 737 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 738 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 739 | 1 | 2 | - | - |
| `modalMode` | createGame | 742 | 1 | 14 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 743 | 1 | 4 | modal | - |
| `modalSelected` | createGame | 744 | 1 | 4 | modal | - |
| `focus` | createGame | 746 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 747 | 1 | 3 | - | pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 749-757 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 758-764 | 7 | 3 | - | - |
| `codexView` | createGame | 765 | 1 | 2 | save | - |
| `codexTotals` | createGame | 766 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 767-774 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 775-786 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 787-800 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 802-822 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 824-832 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 834-839 | 6 | 3 | - | - |
| `floatAt` | createGame | 841-857 | 17 | 14 | - | - |
| `comboMult` | createGame | 859 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 861 | 1 | 5 | - | - |
| `runShardMult` | createGame | 862 | 1 | 5 | - | - |
| `gainShards` | createGame | 863-866 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 868-873 | 6 | 3 | - | - |
| `gainFocus` | createGame | 875-878 | 4 | 4 | - | - |
| `syncBuild` | createGame | 880-891 | 12 | 8 | room, frame | - |
| `rulesFor` | createGame | 893-903 | 11 | 1 | room | - |
| `foeScale` | createGame | 905-906 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 907 | 1 | 4 | - | - |
| `pushTags` | createGame | 909-924 | 16 | 8 | - | - |
| `noteCoach` | createGame | 926-931 | 6 | 4 | save | - |
| `addShake` | createGame | 933-935 | 3 | 5 | - | - |
| `applyQuality` | createGame | 937-951 | 15 | 2 | save, frame | - |
| `resetBursts` | createGame | 953-961 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 963-1004 | 42 | 1 | room | - |
| `questTarget` | createGame | 1006-1009 | 4 | 3 | - | - |
| `sideQuestAtMarker` | createGame | 1010-1012 | 3 | 1 | room | - |
| `paintChart` | createGame | 1014-1029 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1031 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1033 | 1 | 4 | - | - |
| `mapTravelList` | createGame | 1034 | 1 | 2 | - | - |
| `mapStatusEl` | createGame | 1035 | 1 | 1 | - | - |
| `refreshMinimapMarkers` | createGame | 1037-1046 | 10 | 2 | - | - |
| `rebuildMarkers` | createGame | 1048-1082 | 35 | 2 | save, modal | - |
| `refreshMinimapCells` | createGame | 1084-1102 | 19 | 1 | - | - |
| `placeMapTravel` | createGame | 1104-1111 | 8 | 1 | - | - |
| `currentTravelNode` | createGame | 1113-1115 | 3 | 2 | room | - |
| `showMapStatus` | createGame | 1117-1119 | 3 | 4 | - | - |
| `paintTravelSelection` | createGame | 1121-1127 | 7 | 1 | - | - |
| `renderTravelPanel` | createGame | 1129-1152 | 24 | 1 | room, modal, frame | - |
| `travelTo` | createGame | 1154-1187 | 34 | 2 | room, modal | - |
| `toggleCustomMarker` | createGame | 1189-1215 | 27 | 1 | save, room | - |
| `setMapOpen` | createGame | 1217-1232 | 16 | 6 | frame | - |
| `revealFog` | createGame | 1234-1247 | 14 | 1 | room | - |
| `drawMinimap` | createGame | 1249-1263 | 15 | 1 | room | - |
| `questGlyphs` | createGame | 1265-1270 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1271-1390 | 120 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1392-1455 | 64 | 1 | save, room | - |
| `merchantHere` | createGame | 1457 | 1 | 4 | room | - |
| `merchantBark` | createGame | 1459-1474 | 16 | 1 | room | - |
| `grantVerb` | createGame | 1476-1485 | 10 | 1 | - | - |
| `grantWorldGear` | createGame | 1487-1507 | 21 | 1 | save, room, frame | - |
| `placeRelicPickup` | createGame | 1509-1519 | 11 | 2 | room | - |
| `grantPlacedRelic` | createGame | 1521-1538 | 18 | 2 | room, frame | - |
| `grantRewardItem` | createGame | 1540-1556 | 17 | 2 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `grantSideReward` | createGame | 1558-1566 | 9 | 1 | save | - |
| `advanceSide` | createGame | 1568-1580 | 13 | 5 | save | pk-t111-systems.test.mjs |
| `applyShopEffect` | createGame | 1582-1615 | 34 | 1 | room, frame | - |
| `shopData` | createGame | 1617-1627 | 11 | 2 | save | - |
| `openShop` | createGame | 1628-1636 | 9 | 1 | modal | - |
| `buyFromMerchant` | createGame | 1637-1673 | 37 | 1 | save, frame | - |
| `collectLore` | createGame | 1675-1687 | 13 | 1 | save | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1689-1740 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1742-1768 | 27 | 4 | save, room, modal, frame | pk-g85-find-once.test.mjs, pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1770-1914 | 145 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1916-1932 | 17 | 1 | room | - |
| `openSanctuaryModal` | createGame | 1934-1956 | 23 | 1 | modal | - |
| `openShrineModal` | createGame | 1958-1984 | 27 | 1 | save, modal | - |
| `openWellModal` | createGame | 1986-2009 | 24 | 1 | modal | - |
| `pickModal` | createGame | 2011-2098 | 88 | 2 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `finishRun` | createGame | 2100-2157 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 2159-2169 | 11 | 2 | frame | - |
| `beginRun` | createGame | 2171-2351 | 181 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 2353 | 1 | 4 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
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
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2465-2479 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 2480-2632 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2634-2690 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2692-2746 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2748-3337 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 3339-3369 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 3371-3382 | 12 | 1 | - | - |
| `sync` | createGame | 3384-3588 | 205 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3590-3595 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3596-3599 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3600-3610 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3611-3620 | 10 | 0 | - | - |
| `lastMs` | createGame | 3622 | 1 | 2 | - | - |
| `frame` | createGame | 3623-3930 | 308 | 1 | room, modal, frame | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-127-sanctum-adds.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `castGrapple` | createGame | 3932-3983 | 52 | 1 | room, modal | - |
| `castRiposte` | createGame | 3985-4021 | 37 | 1 | room, frame | - |
| `setPaused` | createGame | 4023-4028 | 6 | 12 | - | pk-wire.test.mjs |
| `cycleGrade` | createGame | 4030-4034 | 5 | 2 | - | - |
| `cycleQuality` | createGame | 4036-4039 | 4 | 2 | - | - |
| `setQuality` | createGame | 4041-4044 | 4 | 2 | - | - |
| `setGrade` | createGame | 4046-4051 | 6 | 1 | - | - |
| `setOath` | createGame | 4053-4057 | 5 | 2 | save | - |
| `toggleModifier` | createGame | 4059-4063 | 5 | 1 | save | - |
| `buySkill` | createGame | 4065-4080 | 16 | 1 | frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs |
| `respecSkills` | createGame | 4082-4094 | 13 | 2 | frame | pk-r3-wiring.test.mjs |
| `toggleOption` | createGame | 4096-4101 | 6 | 2 | save | - |
| `setDifficulty` | createGame | 4103-4107 | 5 | 0 | save | - |
| `setTextSpeed` | createGame | 4108-4113 | 6 | 0 | save | - |
| `setDeadzone` | createGame | 4115-4120 | 6 | 1 | save | - |
| `armRebind` | createGame | 4122-4130 | 9 | 1 | save | - |
| `resetBinds` | createGame | 4132-4137 | 6 | 1 | save | pk-settings.test.mjs |
| `closeMap` | createGame | 4139-4142 | 4 | 1 | - | - |
| `setVolume` | createGame | 4144-4149 | 6 | 2 | save | - |
| `setMusicVolume` | createGame | 4151-4156 | 6 | 2 | save | pk-wire.test.mjs |
| `setSfxVolume` | createGame | 4158-4163 | 6 | 2 | save | pk-wire.test.mjs |
| `abandon` | createGame | 4165-4184 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 4186-4226 | 41 | 1 | save, frame | - |
