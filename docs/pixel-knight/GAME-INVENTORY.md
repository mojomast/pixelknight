# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 4508 |
| `createGame` span | 257-4508 |
| **Total rows** | **347** |
| Card's figure | 238 |
| Difference from card | +109 |
| Module-level rows | 21 |
| Inside `createGame` | 326 |
| Kind `const` | 231 |
| Kind `function` | 1 |
| Kind `let` | 111 |
| Kind `type` | 4 |
| Mutable `let` | 111 |
| `const` function expressions (approximate regex) | 113 |
| Nested (4+ space) `const`/`let` lines, excluded | 370 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 400 |

The total is **347, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 111. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (240 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 121 strong components exceeded 30 rows and were split: one of 226 rows (lowest line 176) split 47 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 17 non-loose clusters, largest 28 rows (cap 30, met), and 218 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (65 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 176 | 1 |
| `SETTINGS_KEY` | module | 182 | 1 |
| `Game` | module | 225-255 | 31 |
| `save` | createGame | 280 | 1 |
| `saveCodex` | createGame | 286-291 | 6 |
| `extra` | createGame | 292 | 1 |
| `saveExtra` | createGame | 298-303 | 6 |
| `saveSettings` | createGame | 317-323 | 7 |
| `dialogue` | createGame | 437-442 | 6 |
| `autoSave` | createGame | 542 | 1 |
| `saveIndicator` | createGame | 543 | 1 |
| `lastFogSave` | createGame | 570 | 1 |
| `saveFog` | createGame | 581-587 | 7 |
| `saveMarkers` | createGame | 588-596 | 9 |
| `settingsMenu` | createGame | 619-632 | 14 |
| `hallEntry` | createGame | 656-657 | 2 |
| `runMods` | createGame | 706 | 1 |
| `codexView` | createGame | 751 | 1 |
| `syncRunStats` | createGame | 753-760 | 8 |
| `checkAchievements` | createGame | 761-772 | 12 |
| `noteCoach` | createGame | 913-918 | 6 |
| `applyQuality` | createGame | 924-938 | 15 |
| `rebuildMarkers` | createGame | 1035-1069 | 35 |
| `toggleCustomMarker` | createGame | 1200-1226 | 27 |
| `questGlyphs` | createGame | 1276-1281 | 6 |
| `tickQuest` | createGame | 1282-1402 | 121 |
| `addStoryToRoom` | createGame | 1404-1467 | 64 |
| `grantWorldGear` | createGame | 1499-1519 | 21 |
| `grantRewardItem` | createGame | 1552-1568 | 17 |
| `grantSideReward` | createGame | 1570-1578 | 9 |
| `advanceSide` | createGame | 1580-1592 | 13 |
| `shopData` | createGame | 1629-1638 | 10 |
| `buyFromMerchant` | createGame | 1648-1684 | 37 |
| `collectLore` | createGame | 1686-1698 | 13 |
| `talkToNpc` | createGame | 1700-1751 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1753-1779 | 27 |
| `enterArea` | createGame | 1781-1925 | 145 |
| `openShrineModal` | createGame | 1969-1995 | 27 |
| `finishRun` | createGame | 2111-2168 | 58 |
| `beginRun` | createGame | 2182-2362 | 181 |
| `clearRun` | createGame | 2367-2370 | 4 |
| `snapshotRun` | createGame | 2372-2413 | 42 |
| `lastRunSave` | createGame | 2414 | 1 |
| `saveFailureShown` | createGame | 2415 | 1 |
| `writeRun` | createGame | 2416-2435 | 20 |
| `hasSavedRun` | createGame | 2437 | 1 |
| `continueRun` | createGame | 2439-2448 | 10 |
| `saveOnLeave` | createGame | 2452-2454 | 3 |
| `handleEnemyDeath` | createGame | 2630-2686 | 57 |
| `sim` | createGame | 2744-3333 | 590 |
| `sync` | createGame | 3380-3583 | 204 |
| `openAchievements` | createGame | 3591-3594 | 4 |
| `setOath` | createGame | 4031-4035 | 5 |
| `toggleModifier` | createGame | 4037-4041 | 5 |
| `toggleOption` | createGame | 4074-4079 | 6 |
| `setDifficulty` | createGame | 4081-4085 | 5 |
| `setTextSpeed` | createGame | 4086-4091 | 6 |
| `setDeadzone` | createGame | 4093-4098 | 6 |
| `armRebind` | createGame | 4100-4108 | 9 |
| `resetBinds` | createGame | 4110-4115 | 6 |
| `setVolume` | createGame | 4122-4127 | 6 |
| `setMusicVolume` | createGame | 4129-4134 | 6 |
| `setSfxVolume` | createGame | 4136-4141 | 6 |
| `abandon` | createGame | 4143-4162 | 20 |
| `presentEnding` | createGame | 4164-4204 | 41 |

### room (50 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 197-214 | 18 |
| `room` | createGame | 644 | 1 |
| `roomCleared` | createGame | 648 | 1 |
| `roomRewardClaimed` | createGame | 649 | 1 |
| `roomTookDamage` | createGame | 650 | 1 |
| `roomsClearedCount` | createGame | 651 | 1 |
| `hallEntry` | createGame | 656-657 | 2 |
| `noHitRooms` | createGame | 675 | 1 |
| `areaId` | createGame | 677 | 1 |
| `tickAudio` | createGame | 788-808 | 21 |
| `syncBuild` | createGame | 867-878 | 12 |
| `rulesFor` | createGame | 880-890 | 11 |
| `foeScale` | createGame | 892-893 | 2 |
| `buildTitleRoom` | createGame | 950-991 | 42 |
| `sideQuestAtMarker` | createGame | 997-999 | 3 |
| `paintChart` | createGame | 1001-1016 | 16 |
| `currentTravelNode` | createGame | 1114-1116 | 3 |
| `renderTravelPanel` | createGame | 1130-1153 | 24 |
| `travelTo` | createGame | 1155-1198 | 44 |
| `toggleCustomMarker` | createGame | 1200-1226 | 27 |
| `revealFog` | createGame | 1245-1258 | 14 |
| `drawMinimap` | createGame | 1260-1274 | 15 |
| `tickQuest` | createGame | 1282-1402 | 121 |
| `addStoryToRoom` | createGame | 1404-1467 | 64 |
| `merchantHere` | createGame | 1469 | 1 |
| `merchantBark` | createGame | 1471-1486 | 16 |
| `grantWorldGear` | createGame | 1499-1519 | 21 |
| `placeRelicPickup` | createGame | 1521-1531 | 11 |
| `grantPlacedRelic` | createGame | 1533-1550 | 18 |
| `grantRewardItem` | createGame | 1552-1568 | 17 |
| `applyShopEffect` | createGame | 1594-1627 | 34 |
| `talkToNpc` | createGame | 1700-1751 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1753-1779 | 27 |
| `enterArea` | createGame | 1781-1925 | 145 |
| `tryRevive` | createGame | 1927-1943 | 17 |
| `pickModal` | createGame | 2022-2109 | 88 |
| `finishRun` | createGame | 2111-2168 | 58 |
| `beginRun` | createGame | 2182-2362 | 181 |
| `snapshotRun` | createGame | 2372-2413 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2461-2475 | 15 |
| `damageEnemy` | createGame | 2476-2628 | 153 |
| `handleEnemyDeath` | createGame | 2630-2686 | 57 |
| `applyPlayerHurt` | createGame | 2688-2742 | 55 |
| `sim` | createGame | 2744-3333 | 590 |
| `aimPoint` | createGame | 3335-3365 | 31 |
| `sync` | createGame | 3380-3583 | 204 |
| `frame` | createGame | 3618-3908 | 291 |
| `castGrapple` | createGame | 3910-3961 | 52 |
| `castRiposte` | createGame | 3963-3999 | 37 |
| `abandon` | createGame | 4143-4162 | 20 |

### modal (25 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 185 | 1 |
| `Game` | module | 225-255 | 31 |
| `wellPact` | createGame | 668 | 1 |
| `shrineCd` | createGame | 690 | 1 |
| `modalMode` | createGame | 728 | 1 |
| `sanctuaryOptions` | createGame | 729 | 1 |
| `modalSelected` | createGame | 730 | 1 |
| `rebuildMarkers` | createGame | 1035-1069 | 35 |
| `renderTravelPanel` | createGame | 1130-1153 | 24 |
| `travelTo` | createGame | 1155-1198 | 44 |
| `tickQuest` | createGame | 1282-1402 | 121 |
| `openShop` | createGame | 1639-1647 | 9 |
| `talkToNpc` | createGame | 1700-1751 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1753-1779 | 27 |
| `enterArea` | createGame | 1781-1925 | 145 |
| `openSanctuaryModal` | createGame | 1945-1967 | 23 |
| `openShrineModal` | createGame | 1969-1995 | 27 |
| `openWellModal` | createGame | 1997-2020 | 24 |
| `pickModal` | createGame | 2022-2109 | 88 |
| `beginRun` | createGame | 2182-2362 | 181 |
| `sim` | createGame | 2744-3333 | 590 |
| `sync` | createGame | 3380-3583 | 204 |
| `frame` | createGame | 3618-3908 | 291 |
| `castGrapple` | createGame | 3910-3961 | 52 |
| `abandon` | createGame | 4143-4162 | 20 |

### frame (35 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 225-255 | 31 |
| `createGame` | module | 257-4508 | 4252 |
| `renderer` | createGame | 264 | 1 |
| `isWebGPU` | createGame | 274 | 1 |
| `particles` | createGame | 387 | 1 |
| `post` | createGame | 529 | 1 |
| `syncRunStats` | createGame | 753-760 | 8 |
| `checkAchievements` | createGame | 761-772 | 12 |
| `journalData` | createGame | 773-786 | 14 |
| `tickAudio` | createGame | 788-808 | 21 |
| `syncBuild` | createGame | 867-878 | 12 |
| `applyQuality` | createGame | 924-938 | 15 |
| `renderTravelPanel` | createGame | 1130-1153 | 24 |
| `setMapOpen` | createGame | 1228-1243 | 16 |
| `questGlyphs` | createGame | 1276-1281 | 6 |
| `tickQuest` | createGame | 1282-1402 | 121 |
| `grantWorldGear` | createGame | 1499-1519 | 21 |
| `grantPlacedRelic` | createGame | 1533-1550 | 18 |
| `grantRewardItem` | createGame | 1552-1568 | 17 |
| `applyShopEffect` | createGame | 1594-1627 | 34 |
| `buyFromMerchant` | createGame | 1648-1684 | 37 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1753-1779 | 27 |
| `pickModal` | createGame | 2022-2109 | 88 |
| `finishRun` | createGame | 2111-2168 | 58 |
| `coachGlyphs` | createGame | 2170-2180 | 11 |
| `beginRun` | createGame | 2182-2362 | 181 |
| `applyPlayerHurt` | createGame | 2688-2742 | 55 |
| `sim` | createGame | 2744-3333 | 590 |
| `aimPoint` | createGame | 3335-3365 | 31 |
| `sync` | createGame | 3380-3583 | 204 |
| `frame` | createGame | 3618-3908 | 291 |
| `castRiposte` | createGame | 3963-3999 | 37 |
| `buySkill` | createGame | 4043-4058 | 16 |
| `respecSkills` | createGame | 4060-4072 | 13 |
| `presentEnding` | createGame | 4164-4204 | 41 |

## Clusters

22 clusters (17 non-loose, 5 loose); largest cluster 157 rows (largest non-loose 28); 347 of 347 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 13 | 176-4091 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `trackScreen`, `codexView`, `questGlyphs`, `grantSideReward`, `openJournal`, `openAchievements`, `setDifficulty`, `setTextSpeed` | `audio`, `journal`, `shop`, `meta`, `journalData`, `promptGlyph`, `gainShards`, `grantRewardItem`, `setPaused` |
| cluster-02 (settings-*) | 8 | 182-4115 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `applySettingsLive`, `promptGlyph`, `armRebind`, `resetBinds` | `input`, `opts`, `player`, `audio`, `damageNumbers`, `damagePalette`, `setVolume`, `setMusicVolume`, `setSfxVolume` |
| cluster-03 (fog-*) | 6 | 183-1089 | `FOG_KEY`, `fog`, `mapCellViews`, `minimapState`, `saveFog`, `refreshMinimapCells` | `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `player`, `visited`, `questTarget` |
| cluster-04 (save-*) | 23 | 184-2435 | `MARKER_KEY`, `extra`, `saveExtra`, `npcMarkers`, `markers`, `lastMapDraw`, `saveMarkers`, `runShards`, `areaId`, `elapsed`, `sideHudDirty`, `gainShards`, `sideQuestAtMarker`, `refreshMinimapMarkers`, `currentTravelNode`, `toggleCustomMarker`, `drawMinimap`, `merchantHere`, `merchantBark`, `advanceSide` +3 more | `audio`, `minimap`, `FAILED_TEXT`, `ALL_AREA_IDS`, `meta`, `saveCodex`, `player`, `input`, `dialogue`, `minimapState`, `projectToScreen`, `showMapStatus` +1 more |
| cluster-05 (checkpoint-*) | 4 | 185-1943 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 28 | 197-4120 | `E2EState`, `ownedRelics`, `buildStats`, `player`, `gearMarkers`, `room`, `started`, `runOver`, `roomCleared`, `roomRewardClaimed`, `riposteGauge`, `paused`, `entryDir`, `mapOpen`, `silenceT`, `arena`, `gainFocus`, `travelTo`, `setMapOpen`, `grantWorldGear` +8 more | `audio`, `meta`, `opts`, `input`, `verbs`, `syncBuild`, `showMapStatus`, `camera`, `particles`, `dusts`, `playerRig`, `raycaster` +16 more |
| cluster-07 (backend-*) | 2 | 274-275 | `isWebGPU`, `backend` | `renderer` |
| cluster-08 (heal-*) | 8 | 325-4041 | `oathId`, `modifiers`, `runStats`, `journalData`, `rulesFor`, `healAmount`, `setOath`, `toggleModifier` | `setup`, `runMods`, `FOE_NAMES`, `codexView`, `codexTotals`, `syncRunStats` |
| cluster-09 (dialogue-*) | 4 | 520-743 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-10 (cycle-*) | 7 | 530-4029 | `grade`, `quality`, `applyQuality`, `cycleGrade`, `cycleQuality`, `setQuality`, `setGrade` | `post`, `GRADES`, `QUALITIES`, `opts`, `renderer`, `sun`, `particles` |
| cluster-11 (paint-*) | 2 | 579-1128 | `travelSelected`, `paintTravelSelection` | `mapTravelList` |
| cluster-12 (current-*) | 2 | 642-643 | `currentSeed`, `rng` | - |
| cluster-13 (quest-*) | 2 | 647-996 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-14 (combo-*) | 7 | 654-860 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-15 (curse-*) | 9 | 665-2020 | `curse`, `boonName`, `curseName`, `wellPact`, `modalMode`, `sanctuaryOptions`, `modalSelected`, `openShrineModal`, `openWellModal` | `meta` |
| cluster-16 (coach-*) | 2 | 671-918 | `coachStep`, `noteCoach` | - |
| cluster-17 (add-*) | 2 | 701-922 | `trauma`, `addShake` | - |
| cluster-18 (loose (save)) | 33 | 225-4204 | `Game`, `autoSave`, `saveIndicator`, `lastFogSave`, `settingsMenu`, `runMods`, `syncRunStats`, `checkAchievements`, `rebuildMarkers`, `tickQuest`, `addStoryToRoom`, `grantRewardItem`, `shopData`, `buyFromMerchant`, `collectLore`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun` +13 more | `audio`, `save`, `meta`, `player`, `extra`, `opts`, `room`, `runOver`, `saveCodex`, `runStats`, `saveExtra`, `started` +225 more |
| cluster-19 (loose (room)) | 19 | 650-3999 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `foeScale`, `buildTitleRoom`, `paintChart`, `renderTravelPanel`, `revealFog`, `placeRelicPickup`, `grantPlacedRelic`, `applyShopEffect`, `pickModal`, `damageEnemy`, `applyPlayerHurt`, `frame`, `castGrapple`, `castRiposte` | `player`, `room`, `audio`, `floatAt`, `particles`, `buildStats`, `areaId`, `opts`, `extra`, `input`, `hitstop`, `meta` +128 more |
| cluster-20 (loose (modal)) | 3 | 690-1967 | `shrineCd`, `openShop`, `openSanctuaryModal` | `modalMode`, `extra`, `oathId`, `audio`, `shop`, `shopGreeting`, `started`, `runOver`, `runElapsed`, `sanctuaryOptions`, `modalSelected`, `runShardMult` +4 more |
| cluster-21 (loose (frame)) | 6 | 257-4508 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs`, `buySkill` | `scene`, `Game`, `forceGl`, `isWebGPU`, `meta`, `opts`, `oathId`, `camera`, `buildStats`, `player`, `input`, `audio` +3 more |
| cluster-22 (loose (none)) | 157 | 173-3617 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `MAP_MIN_X`, `MAP_MAX_X`, `MAP_MIN_Z`, `MAP_MAX_Z`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts` +137 more | `started`, `oathId`, `modifiers`, `player`, `paused`, `mapOpen`, `setPaused`, `particles`, `buildStats`, `dialogue`, `E2EState`, `settings` +8 more |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word.

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 173 | 1 | 2 | - | - |
| `QUALITIES` | module | 174 | 1 | 2 | - | - |
| `BLOCKED_TEXT` | module | 175 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 176 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 177 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 178-180 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 181 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 182 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 183 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 184 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 185 | 1 | 2 | modal | - |
| `MAP_MIN_X` | module | 186 | 1 | 1 | - | - |
| `MAP_MAX_X` | module | 187 | 1 | 1 | - | - |
| `MAP_MIN_Z` | module | 188 | 1 | 1 | - | - |
| `MAP_MAX_Z` | module | 189 | 1 | 1 | - | - |
| `NO_DAMAGE` | module | 190 | 1 | 1 | - | - |
| `GameOpts` | module | 192-195 | 4 | 1 | - | - |
| `E2EState` | module | 197-214 | 18 | 1 | room | - |
| `E2EHook` | module | 216-223 | 8 | 0 | - | - |
| `Game` | module | 225-255 | 31 | 1 | save, modal, frame | - |
| `createGame` | module | 257-4508 | 4252 | 0 | frame | pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 258 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 259 | 1 | 0 | - | - |
| `weight` | createGame | 262 | 1 | 1 | - | pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 263 | 1 | 1 | - | - |
| `renderer` | createGame | 264 | 1 | 4 | frame | pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 274 | 1 | 2 | frame | - |
| `backend` | createGame | 275 | 1 | 2 | - | pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 278 | 1 | 23 | - | pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 280 | 1 | 22 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 286-291 | 6 | 12 | save | - |
| `extra` | createGame | 292 | 1 | 19 | save | pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 298-303 | 6 | 9 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 304 | 1 | 1 | - | - |
| `opts` | createGame | 305-309 | 5 | 21 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 310 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 317-323 | 7 | 1 | save | - |
| `setup` | createGame | 324 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 325 | 1 | 14 | - | - |
| `modifiers` | createGame | 326 | 1 | 12 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 328 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 332 | 1 | 5 | - | pk-dress.test.mjs |
| `hemi` | createGame | 335 | 1 | 2 | - | - |
| `sun` | createGame | 338 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 349 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 353-359 | 7 | 2 | - | - |
| `ridge` | createGame | 360 | 1 | 1 | - | - |
| `moonMat` | createGame | 363-368 | 6 | 1 | - | - |
| `moon` | createGame | 369 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 372-379 | 8 | 2 | - | - |
| `mist` | createGame | 380 | 1 | 1 | - | - |
| `bank` | createGame | 385 | 1 | 15 | - | pk-t111-systems.test.mjs |
| `particles` | createGame | 387 | 1 | 17 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 391 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 394 | 1 | 3 | - | - |
| `dusts` | createGame | 395 | 1 | 3 | - | - |
| `impacts` | createGame | 396 | 1 | 3 | - | - |
| `sparks` | createGame | 397 | 1 | 2 | - | - |
| `smokes` | createGame | 398 | 1 | 3 | - | - |
| `bolts` | createGame | 399 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 400 | 1 | 3 | - | - |
| `heals` | createGame | 401 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 402 | 1 | 2 | - | - |
| `bossRing` | createGame | 405 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 408 | 1 | 10 | - | pk-g83-owned-relics.test.mjs |
| `buildStats` | createGame | 409 | 1 | 20 | - | - |
| `playerRig` | createGame | 411-414 | 4 | 1 | - | - |
| `player` | createGame | 416 | 1 | 36 | - | pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 419 | 1 | 16 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 422 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 426 | 1 | 41 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 431-436 | 6 | 1 | - | - |
| `dialogue` | createGame | 437-442 | 6 | 10 | save | pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 443 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 444-446 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 447 | 1 | 2 | - | - |
| `shop` | createGame | 448-454 | 7 | 10 | - | pk-c81-first-chapter.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 455 | 1 | 3 | - | - |
| `lastShopBuyAt` | createGame | 456 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 457 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 458 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 459-465 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 466-472 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 473-478 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 479 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 480 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 481 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 482 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 483 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 484-489 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 490 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 491-496 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 499 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 500 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 501 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 502-509 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 517 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 518 | 1 | 4 | - | - |
| `dialogueJobs` | createGame | 519 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 520 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 521 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 522 | 1 | 1 | - | - |
| `activeScreen` | createGame | 523 | 1 | 6 | - | - |
| `raycaster` | createGame | 525 | 1 | 1 | - | - |
| `ndc` | createGame | 526 | 1 | 1 | - | - |
| `projVec` | createGame | 527 | 1 | 1 | - | - |
| `post` | createGame | 529 | 1 | 5 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 530 | 1 | 5 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 531 | 1 | 7 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 534 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 535 | 1 | 1 | - | - |
| `damagePalette` | createGame | 536-541 | 6 | 2 | - | - |
| `autoSave` | createGame | 542 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 543 | 1 | 1 | save | - |
| `minimap` | createGame | 544 | 1 | 4 | - | pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 545 | 1 | 6 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 554 | 1 | 5 | - | pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `mapCellViews` | createGame | 560 | 1 | 2 | - | - |
| `minimapState` | createGame | 561-566 | 6 | 2 | - | - |
| `lastFogArea` | createGame | 567 | 1 | 2 | - | - |
| `lastFogCX` | createGame | 568 | 1 | 1 | - | - |
| `lastFogCZ` | createGame | 569 | 1 | 1 | - | - |
| `lastFogSave` | createGame | 570 | 1 | 1 | save | - |
| `fogDirty` | createGame | 571 | 1 | 3 | - | - |
| `lastMapDraw` | createGame | 572 | 1 | 1 | - | - |
| `chartDirty` | createGame | 573 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 574 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 575 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 576 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 577 | 1 | 1 | - | - |
| `travelOptions` | createGame | 578 | 1 | 2 | - | - |
| `travelSelected` | createGame | 579 | 1 | 3 | - | - |
| `saveFog` | createGame | 581-587 | 7 | 1 | save | - |
| `saveMarkers` | createGame | 588-596 | 9 | 2 | save | - |
| `applySettingsLive` | createGame | 597-617 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 619-632 | 14 | 3 | save | - |
| `currentSeed` | createGame | 642 | 1 | 4 | - | - |
| `rng` | createGame | 643 | 1 | 4 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs |
| `room` | createGame | 644 | 1 | 25 | room | pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 645 | 1 | 19 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 646 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 647 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 648 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs |
| `roomRewardClaimed` | createGame | 649 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 650 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 651 | 1 | 5 | room | - |
| `killsCount` | createGame | 652 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 653 | 1 | 2 | - | - |
| `score` | createGame | 654 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 655 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 656-657 | 2 | 2 | save, room | - |
| `hallRng` | createGame | 658 | 1 | 2 | - | - |
| `combo` | createGame | 659 | 1 | 6 | - | - |
| `maxCombo` | createGame | 660 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 661 | 1 | 5 | - | - |
| `runElapsed` | createGame | 662 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 663 | 1 | 3 | - | - |
| `boon` | createGame | 664 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 665 | 1 | 5 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 666 | 1 | 5 | - | - |
| `curseName` | createGame | 667 | 1 | 5 | - | - |
| `wellPact` | createGame | 668 | 1 | 4 | modal | - |
| `riposteGauge` | createGame | 669 | 1 | 6 | - | - |
| `paused` | createGame | 670 | 1 | 14 | - | - |
| `coachStep` | createGame | 671 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 672 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 673 | 1 | 4 | - | - |
| `damageTaken` | createGame | 674 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 675 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 676 | 1 | 3 | - | - |
| `areaId` | createGame | 677 | 1 | 18 | room | pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 678 | 1 | 7 | - | - |
| `visited` | createGame | 679 | 1 | 11 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 680 | 1 | 9 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 681 | 1 | 13 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 682 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 683 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 684 | 1 | 3 | - | - |
| `linkOpen` | createGame | 685 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 686 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 687 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 688 | 1 | 11 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 689 | 1 | 3 | - | - |
| `shrineCd` | createGame | 690 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 691 | 1 | 2 | - | - |
| `seenFoes` | createGame | 692 | 1 | 2 | - | - |
| `pendingTips` | createGame | 693 | 1 | 2 | - | - |
| `tipDelay` | createGame | 694 | 1 | 2 | - | - |
| `reachProblems` | createGame | 695 | 1 | 0 | - | - |
| `questShown` | createGame | 696 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 697 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 698 | 1 | 4 | - | - |
| `hitstop` | createGame | 699 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 700 | 1 | 5 | - | - |
| `trauma` | createGame | 701 | 1 | 3 | - | - |
| `acc` | createGame | 702 | 1 | 1 | - | - |
| `elapsed` | createGame | 703 | 1 | 9 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 704 | 1 | 1 | - | - |
| `runStats` | createGame | 705 | 1 | 11 | - | - |
| `runMods` | createGame | 706 | 1 | 6 | save | - |
| `damageFraction` | createGame | 707 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 708 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 709 | 1 | 3 | - | - |
| `endingRequested` | createGame | 710 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 711 | 1 | 3 | - | - |
| `endingReached` | createGame | 712 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 713 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 714 | 1 | 3 | - | - |
| `newAchievements` | createGame | 715 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 716 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 717 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 718 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 719 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 720 | 1 | 4 | - | - |
| `arena` | createGame | 721 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 722 | 1 | 2 | - | - |
| `arenaPending` | createGame | 723 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 724 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 725 | 1 | 2 | - | - |
| `modalMode` | createGame | 728 | 1 | 14 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 729 | 1 | 4 | modal | - |
| `modalSelected` | createGame | 730 | 1 | 4 | modal | - |
| `focus` | createGame | 732 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 733 | 1 | 3 | - | pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 735-743 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 744-750 | 7 | 3 | - | - |
| `codexView` | createGame | 751 | 1 | 2 | save | - |
| `codexTotals` | createGame | 752 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 753-760 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 761-772 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 773-786 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 788-808 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 810-819 | 10 | 5 | - | - |
| `promptGlyph` | createGame | 821-826 | 6 | 3 | - | - |
| `floatAt` | createGame | 828-844 | 17 | 14 | - | - |
| `comboMult` | createGame | 846 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 848 | 1 | 5 | - | - |
| `runShardMult` | createGame | 849 | 1 | 5 | - | - |
| `gainShards` | createGame | 850-853 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 855-860 | 6 | 3 | - | - |
| `gainFocus` | createGame | 862-865 | 4 | 4 | - | - |
| `syncBuild` | createGame | 867-878 | 12 | 8 | room, frame | - |
| `rulesFor` | createGame | 880-890 | 11 | 1 | room | - |
| `foeScale` | createGame | 892-893 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 894 | 1 | 4 | - | - |
| `pushTags` | createGame | 896-911 | 16 | 8 | - | - |
| `noteCoach` | createGame | 913-918 | 6 | 4 | save | - |
| `addShake` | createGame | 920-922 | 3 | 5 | - | - |
| `applyQuality` | createGame | 924-938 | 15 | 2 | save, frame | - |
| `resetBursts` | createGame | 940-948 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 950-991 | 42 | 1 | room | - |
| `questTarget` | createGame | 993-996 | 4 | 3 | - | - |
| `sideQuestAtMarker` | createGame | 997-999 | 3 | 1 | room | - |
| `paintChart` | createGame | 1001-1016 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1018 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1020 | 1 | 4 | - | - |
| `mapTravelList` | createGame | 1021 | 1 | 2 | - | - |
| `mapStatusEl` | createGame | 1022 | 1 | 1 | - | - |
| `refreshMinimapMarkers` | createGame | 1024-1033 | 10 | 2 | - | - |
| `rebuildMarkers` | createGame | 1035-1069 | 35 | 2 | save, modal | - |
| `refreshMinimapCells` | createGame | 1071-1089 | 19 | 1 | - | - |
| `collectHudRects` | createGame | 1091-1103 | 13 | 1 | - | - |
| `placeMapTravel` | createGame | 1105-1112 | 8 | 1 | - | - |
| `currentTravelNode` | createGame | 1114-1116 | 3 | 2 | room | - |
| `showMapStatus` | createGame | 1118-1120 | 3 | 4 | - | - |
| `paintTravelSelection` | createGame | 1122-1128 | 7 | 1 | - | - |
| `renderTravelPanel` | createGame | 1130-1153 | 24 | 1 | room, modal, frame | - |
| `travelTo` | createGame | 1155-1198 | 44 | 2 | room, modal | - |
| `toggleCustomMarker` | createGame | 1200-1226 | 27 | 1 | save, room | - |
| `setMapOpen` | createGame | 1228-1243 | 16 | 6 | frame | - |
| `revealFog` | createGame | 1245-1258 | 14 | 1 | room | - |
| `drawMinimap` | createGame | 1260-1274 | 15 | 1 | room | - |
| `questGlyphs` | createGame | 1276-1281 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1282-1402 | 121 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1404-1467 | 64 | 1 | save, room | - |
| `merchantHere` | createGame | 1469 | 1 | 4 | room | - |
| `merchantBark` | createGame | 1471-1486 | 16 | 1 | room | - |
| `grantVerb` | createGame | 1488-1497 | 10 | 1 | - | - |
| `grantWorldGear` | createGame | 1499-1519 | 21 | 1 | save, room, frame | - |
| `placeRelicPickup` | createGame | 1521-1531 | 11 | 2 | room | - |
| `grantPlacedRelic` | createGame | 1533-1550 | 18 | 2 | room, frame | - |
| `grantRewardItem` | createGame | 1552-1568 | 17 | 2 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `grantSideReward` | createGame | 1570-1578 | 9 | 1 | save | - |
| `advanceSide` | createGame | 1580-1592 | 13 | 5 | save | pk-t111-systems.test.mjs |
| `applyShopEffect` | createGame | 1594-1627 | 34 | 1 | room, frame | - |
| `shopData` | createGame | 1629-1638 | 10 | 2 | save | - |
| `openShop` | createGame | 1639-1647 | 9 | 1 | modal | - |
| `buyFromMerchant` | createGame | 1648-1684 | 37 | 1 | save, frame | - |
| `collectLore` | createGame | 1686-1698 | 13 | 1 | save | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1700-1751 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1753-1779 | 27 | 4 | save, room, modal, frame | pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1781-1925 | 145 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1927-1943 | 17 | 1 | room | - |
| `openSanctuaryModal` | createGame | 1945-1967 | 23 | 1 | modal | - |
| `openShrineModal` | createGame | 1969-1995 | 27 | 1 | save, modal | - |
| `openWellModal` | createGame | 1997-2020 | 24 | 1 | modal | - |
| `pickModal` | createGame | 2022-2109 | 88 | 2 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `finishRun` | createGame | 2111-2168 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 2170-2180 | 11 | 2 | frame | - |
| `beginRun` | createGame | 2182-2362 | 181 | 2 | save, room, modal, frame | - |
| `startRun` | createGame | 2364 | 1 | 3 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `clearRun` | createGame | 2367-2370 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 2372-2413 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 2414 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 2415 | 1 | 1 | save | - |
| `writeRun` | createGame | 2416-2435 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 2437 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 2439-2448 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 2450 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 2452-2454 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 2461-2475 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 2476-2628 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2630-2686 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2688-2742 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2744-3333 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 3335-3365 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 3367-3378 | 12 | 1 | - | - |
| `sync` | createGame | 3380-3583 | 204 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3585-3590 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3591-3594 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3595-3605 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3606-3615 | 10 | 0 | - | - |
| `lastMs` | createGame | 3617 | 1 | 1 | - | - |
| `frame` | createGame | 3618-3908 | 291 | 0 | room, modal, frame | pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `castGrapple` | createGame | 3910-3961 | 52 | 1 | room, modal | - |
| `castRiposte` | createGame | 3963-3999 | 37 | 1 | room, frame | - |
| `setPaused` | createGame | 4001-4006 | 6 | 12 | - | pk-wire.test.mjs |
| `cycleGrade` | createGame | 4008-4012 | 5 | 2 | - | - |
| `cycleQuality` | createGame | 4014-4017 | 4 | 2 | - | - |
| `setQuality` | createGame | 4019-4022 | 4 | 2 | - | - |
| `setGrade` | createGame | 4024-4029 | 6 | 1 | - | - |
| `setOath` | createGame | 4031-4035 | 5 | 2 | save | - |
| `toggleModifier` | createGame | 4037-4041 | 5 | 1 | save | - |
| `buySkill` | createGame | 4043-4058 | 16 | 1 | frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs |
| `respecSkills` | createGame | 4060-4072 | 13 | 2 | frame | pk-r3-wiring.test.mjs |
| `toggleOption` | createGame | 4074-4079 | 6 | 2 | save | - |
| `setDifficulty` | createGame | 4081-4085 | 5 | 0 | save | - |
| `setTextSpeed` | createGame | 4086-4091 | 6 | 0 | save | - |
| `setDeadzone` | createGame | 4093-4098 | 6 | 1 | save | - |
| `armRebind` | createGame | 4100-4108 | 9 | 1 | save | - |
| `resetBinds` | createGame | 4110-4115 | 6 | 1 | save | pk-settings.test.mjs |
| `closeMap` | createGame | 4117-4120 | 4 | 1 | - | - |
| `setVolume` | createGame | 4122-4127 | 6 | 2 | save | - |
| `setMusicVolume` | createGame | 4129-4134 | 6 | 2 | save | pk-wire.test.mjs |
| `setSfxVolume` | createGame | 4136-4141 | 6 | 2 | save | pk-wire.test.mjs |
| `abandon` | createGame | 4143-4162 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 4164-4204 | 41 | 1 | save, frame | - |
