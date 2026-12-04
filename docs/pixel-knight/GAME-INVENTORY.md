# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 3760 |
| `createGame` span | 268-3760 |
| **Total rows** | **293** |
| Card's figure | 238 |
| Difference from card | +55 |
| Module-level rows | 17 |
| Inside `createGame` | 276 |
| Kind `const` | 184 |
| Kind `function` | 1 |
| Kind `let` | 104 |
| Kind `type` | 4 |
| Mutable `let` | 104 |
| `const` function expressions (approximate regex) | 63 |
| Nested (4+ space) `const`/`let` lines, excluded | 272 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 400 |

The total is **293, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 104. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (237 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 104 strong components exceeded 30 rows and were split: one of 189 rows (lowest line 189) split 31 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 18 non-loose clusters, largest 19 rows (cap 30, met), and 186 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (46 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 189 | 1 |
| `SETTINGS_KEY` | module | 195 | 1 |
| `Game` | module | 234-266 | 33 |
| `save` | createGame | 292 | 1 |
| `saveCodex` | createGame | 298-303 | 6 |
| `extra` | createGame | 304 | 1 |
| `saveExtra` | createGame | 310-315 | 6 |
| `saveSettings` | createGame | 329-335 | 7 |
| `dialogue` | createGame | 449-454 | 6 |
| `autoSave` | createGame | 552 | 1 |
| `saveIndicator` | createGame | 553 | 1 |
| `settingsMenu` | createGame | 600-613 | 14 |
| `hallEntry` | createGame | 637-638 | 2 |
| `runMods` | createGame | 689 | 1 |
| `run` | createGame | 705-720 | 16 |
| `codexView` | createGame | 751 | 1 |
| `syncRunStats` | createGame | 753-760 | 8 |
| `checkAchievements` | createGame | 761-772 | 12 |
| `noteCoach` | createGame | 912-917 | 6 |
| `applyQuality` | createGame | 923-937 | 15 |
| `questGlyphs` | createGame | 1055-1060 | 6 |
| `tickQuest` | createGame | 1061-1180 | 120 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1260-1267 | 8 |
| `{openShop, buyFromMerchant}` | createGame | 1269-1291 | 23 |
| `{placeLorePages, collectLore}` | createGame | 1293-1298 | 6 |
| `talkToNpc` | createGame | 1300-1351 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1353-1379 | 27 |
| `enterArea` | createGame | 1381-1522 | 142 |
| `finishRun` | createGame | 1542-1599 | 58 |
| `beginRun` | createGame | 1613-1791 | 179 |
| `loadoutPanel` | createGame | 1797-1803 | 7 |
| `clearRun` | createGame | 1811-1814 | 4 |
| `snapshotRun` | createGame | 1816-1857 | 42 |
| `lastRunSave` | createGame | 1858 | 1 |
| `saveFailureShown` | createGame | 1859 | 1 |
| `writeRun` | createGame | 1860-1879 | 20 |
| `hasSavedRun` | createGame | 1881 | 1 |
| `continueRun` | createGame | 1883-1892 | 10 |
| `saveOnLeave` | createGame | 1896-1898 | 3 |
| `handleEnemyDeath` | createGame | 2074-2130 | 57 |
| `sim` | createGame | 2188-2777 | 590 |
| `sync` | createGame | 2824-3021 | 198 |
| `openAchievements` | createGame | 3029-3032 | 4 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3370-3380 | 11 |
| `abandon` | createGame | 3398-3417 | 20 |
| `presentEnding` | createGame | 3419-3459 | 41 |

### room (41 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 206-223 | 18 |
| `room` | createGame | 625 | 1 |
| `roomCleared` | createGame | 629 | 1 |
| `roomRewardClaimed` | createGame | 630 | 1 |
| `roomTookDamage` | createGame | 631 | 1 |
| `roomsClearedCount` | createGame | 632 | 1 |
| `hallEntry` | createGame | 637-638 | 2 |
| `noHitRooms` | createGame | 658 | 1 |
| `areaId` | createGame | 660 | 1 |
| `tickAudio` | createGame | 788-808 | 21 |
| `syncBuild` | createGame | 866-877 | 12 |
| `rulesFor` | createGame | 879-889 | 11 |
| `foeScale` | createGame | 891-892 | 2 |
| `buildTitleRoom` | createGame | 949-990 | 42 |
| `sideQuestAtMarker` | createGame | 996-998 | 3 |
| `paintChart` | createGame | 1000-1015 | 16 |
| `map` | createGame | 1023-1052 | 30 |
| `tickQuest` | createGame | 1061-1180 | 120 |
| `addStoryToRoom` | createGame | 1182-1239 | 58 |
| `merchantHere` | createGame | 1241 | 1 |
| `merchantBark` | createGame | 1243-1258 | 16 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1260-1267 | 8 |
| `{placeLorePages, collectLore}` | createGame | 1293-1298 | 6 |
| `talkToNpc` | createGame | 1300-1351 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1353-1379 | 27 |
| `enterArea` | createGame | 1381-1522 | 142 |
| `tryRevive` | createGame | 1524-1540 | 17 |
| `finishRun` | createGame | 1542-1599 | 58 |
| `beginRun` | createGame | 1613-1791 | 179 |
| `snapshotRun` | createGame | 1816-1857 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 1905-1919 | 15 |
| `damageEnemy` | createGame | 1920-2072 | 153 |
| `handleEnemyDeath` | createGame | 2074-2130 | 57 |
| `applyPlayerHurt` | createGame | 2132-2186 | 55 |
| `sim` | createGame | 2188-2777 | 590 |
| `aimPoint` | createGame | 2779-2809 | 31 |
| `sync` | createGame | 2824-3021 | 198 |
| `frame` | createGame | 3056-3350 | 295 |
| `{castGrapple, castRiposte}` | createGame | 3352-3368 | 17 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3382-3396 | 15 |
| `abandon` | createGame | 3398-3417 | 20 |

### modal (20 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 198 | 1 |
| `Game` | module | 234-266 | 33 |
| `wellPact` | createGame | 649 | 1 |
| `shrineCd` | createGame | 673 | 1 |
| `modalMode` | createGame | 728 | 1 |
| `sanctuaryOptions` | createGame | 729 | 1 |
| `modalSelected` | createGame | 730 | 1 |
| `map` | createGame | 1023-1052 | 30 |
| `tickQuest` | createGame | 1061-1180 | 120 |
| `{openShop, buyFromMerchant}` | createGame | 1269-1291 | 23 |
| `talkToNpc` | createGame | 1300-1351 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1353-1379 | 27 |
| `enterArea` | createGame | 1381-1522 | 142 |
| `beginRun` | createGame | 1613-1791 | 179 |
| `sim` | createGame | 2188-2777 | 590 |
| `sync` | createGame | 2824-3021 | 198 |
| `frame` | createGame | 3056-3350 | 295 |
| `{castGrapple, castRiposte}` | createGame | 3352-3368 | 17 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3382-3396 | 15 |
| `abandon` | createGame | 3398-3417 | 20 |

### frame (29 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 234-266 | 33 |
| `createGame` | module | 268-3760 | 3493 |
| `renderer` | createGame | 276 | 1 |
| `isWebGPU` | createGame | 286 | 1 |
| `particles` | createGame | 399 | 1 |
| `post` | createGame | 539 | 1 |
| `paused` | createGame | 651-652 | 2 |
| `syncRunStats` | createGame | 753-760 | 8 |
| `checkAchievements` | createGame | 761-772 | 12 |
| `journalData` | createGame | 773-786 | 14 |
| `tickAudio` | createGame | 788-808 | 21 |
| `syncBuild` | createGame | 866-877 | 12 |
| `applyQuality` | createGame | 923-937 | 15 |
| `questGlyphs` | createGame | 1055-1060 | 6 |
| `tickQuest` | createGame | 1061-1180 | 120 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1260-1267 | 8 |
| `{openShop, buyFromMerchant}` | createGame | 1269-1291 | 23 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1353-1379 | 27 |
| `finishRun` | createGame | 1542-1599 | 58 |
| `coachGlyphs` | createGame | 1601-1611 | 11 |
| `beginRun` | createGame | 1613-1791 | 179 |
| `applyPlayerHurt` | createGame | 2132-2186 | 55 |
| `sim` | createGame | 2188-2777 | 590 |
| `aimPoint` | createGame | 2779-2809 | 31 |
| `sync` | createGame | 2824-3021 | 198 |
| `frame` | createGame | 3056-3350 | 295 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3370-3380 | 11 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3382-3396 | 15 |
| `presentEnding` | createGame | 3419-3459 | 41 |

## Clusters

23 clusters (18 non-loose, 5 loose); largest cluster 137 rows (largest non-loose 19); 293 of 293 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (save-*) | 8 | 189-1060 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `runMods`, `codexView`, `healAmount`, `questGlyphs` | `meta`, `audio`, `promptGlyph`, `map` |
| cluster-02 (settings-*) | 18 | 195-3053 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `journal`, `shopCloseGuard`, `shop`, `applySettingsLive`, `settingsMenu`, `started`, `runOver`, `paused`, `mapOpen`, `promptGlyph`, `continueRun`, `saveOnLeave`, `openSettingsMenu`, `openMapFromPause` | `audio`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}`, `input`, `dialogue`, `setMapOpen`, `opts`, `player`, `damageNumbers`, `damagePalette`, `run`, `{openShop, buyFromMerchant}`, `beginRun` +2 more |
| cluster-03 (fog-*) | 2 | 196-557 | `FOG_KEY`, `fog` | `map` |
| cluster-04 (marker-*) | 2 | 197-566 | `MARKER_KEY`, `markers` | `map` |
| cluster-05 (checkpoint-*) | 4 | 198-1540 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `run`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 19 | 206-2809 | `E2EState`, `npcMarkers`, `loreMarkers`, `room`, `roomCleared`, `roomRewardClaimed`, `entryDir`, `elapsed`, `runStats`, `arena`, `journalData`, `addStoryToRoom`, `merchantBark`, `{placeLorePages, collectLore}`, `lastRunSave`, `saveFailureShown`, `writeRun`, `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}`, `aimPoint` | `run`, `saveCodex`, `player`, `input`, `audio`, `verbs`, `FAILED_TEXT`, `FOE_NAMES`, `meta`, `saveExtra`, `camera`, `dusts` +25 more |
| cluster-07 (camera-*) | 4 | 275-818 | `viewport`, `camera`, `minimap`, `projectToScreen` | `projVec` |
| cluster-08 (backend-*) | 2 | 286-287 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (last-*) | 13 | 304-1241 | `extra`, `saveExtra`, `chartDirty`, `lastChartArea`, `lastChartCount`, `lastChartTarget`, `lastChartHop`, `runShards`, `areaId`, `gainShards`, `sideQuestAtMarker`, `paintChart`, `merchantHere` | `ALL_AREA_IDS`, `input`, `audio`, `visited`, `verbs`, `shortcuts`, `questTarget`, `map` |
| cluster-10 (run-*) | 10 | 337-864 | `oathId`, `modifiers`, `ownedRelics`, `buildStats`, `player`, `riposteGauge`, `silenceT`, `runScoreMult`, `runShardMult`, `gainFocus` | `setup`, `meta`, `playerRig`, `FOCUS_MAX` |
| cluster-11 (dialogue-*) | 4 | 530-743 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-12 (active-*) | 3 | 533-3028 | `activeScreen`, `trackScreen`, `openJournal` | `audio`, `dialogue`, `journal`, `shop`, `journalData`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-13 (apply-*) | 3 | 540-937 | `grade`, `quality`, `applyQuality` | `opts`, `renderer`, `sun`, `particles`, `post`, `map`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-14 (current-*) | 2 | 623-624 | `currentSeed`, `rng` | - |
| cluster-15 (quest-*) | 2 | 628-995 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-16 (combo-*) | 7 | 635-859 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-17 (coach-*) | 2 | 654-917 | `coachStep`, `noteCoach` | - |
| cluster-18 (add-*) | 2 | 684-921 | `trauma`, `addShake` | - |
| cluster-19 (loose (save)) | 25 | 234-3459 | `Game`, `autoSave`, `saveIndicator`, `run`, `syncRunStats`, `checkAchievements`, `tickQuest`, `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}`, `{openShop, buyFromMerchant}`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun`, `loadoutPanel`, `clearRun`, `snapshotRun`, `hasSavedRun`, `handleEnemyDeath`, `sim` +5 more | `player`, `runOver`, `audio`, `room`, `meta`, `save`, `saveCodex`, `extra`, `buildStats`, `started`, `areaId`, `modalMode` +191 more |
| cluster-20 (loose (room)) | 14 | 631-3396 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `rulesFor`, `foeScale`, `buildTitleRoom`, `map`, `damageEnemy`, `applyPlayerHurt`, `frame`, `{castGrapple, castRiposte}`, `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | `player`, `room`, `audio`, `opts`, `particles`, `buildStats`, `floatAt`, `input`, `areaId`, `hitstop`, `meta`, `oathId` +110 more |
| cluster-21 (loose (modal)) | 5 | 649-730 | `wellPact`, `shrineCd`, `modalMode`, `sanctuaryOptions`, `modalSelected` | - |
| cluster-22 (loose (frame)) | 5 | 268-3760 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs` | `scene`, `Game`, `forceGl`, `isWebGPU`, `camera`, `input`, `promptGlyph` |
| cluster-23 (loose (none)) | 137 | 186-3055 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts`, `setup`, `scene`, `hemi`, `sun` +117 more | `map`, `player`, `E2EState`, `oathId`, `modifiers`, `camera`, `particles`, `started`, `revives`, `projectToScreen`, `beginRun`, `loadoutPanel` |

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
| `NO_DAMAGE` | module | 199 | 1 | 1 | - | - |
| `GameOpts` | module | 201-204 | 4 | 1 | - | - |
| `E2EState` | module | 206-223 | 18 | 1 | room | - |
| `E2EHook` | module | 225-232 | 8 | 0 | - | - |
| `Game` | module | 234-266 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 268-3760 | 3493 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 269 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 270 | 1 | 0 | - | - |
| `weight` | createGame | 273 | 1 | 1 | - | pk-127-sanctum-adds.test.mjs, pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 274 | 1 | 1 | - | - |
| `viewport` | createGame | 275 | 1 | 6 | - | pk-115-clock.test.mjs |
| `renderer` | createGame | 276 | 1 | 4 | frame | pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 286 | 1 | 2 | frame | - |
| `backend` | createGame | 287 | 1 | 2 | - | pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 290 | 1 | 17 | - | pk-127-sanctum-adds.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 292 | 1 | 15 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 298-303 | 6 | 11 | save | - |
| `extra` | createGame | 304 | 1 | 13 | save | pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 310-315 | 6 | 8 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 316 | 1 | 1 | - | - |
| `opts` | createGame | 317-321 | 5 | 14 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 322 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 329-335 | 7 | 1 | save | - |
| `setup` | createGame | 336 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 337 | 1 | 11 | - | - |
| `modifiers` | createGame | 338 | 1 | 11 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 340 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 344 | 1 | 5 | - | pk-dress.test.mjs |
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
| `particles` | createGame | 399 | 1 | 13 | frame | pk-mod-types.test.mjs |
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
| `ownedRelics` | createGame | 420 | 1 | 7 | - | pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs |
| `buildStats` | createGame | 421 | 1 | 17 | - | - |
| `playerRig` | createGame | 423-426 | 4 | 1 | - | - |
| `player` | createGame | 428 | 1 | 28 | - | pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 431 | 1 | 14 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 434 | 1 | 2 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 438 | 1 | 29 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 443-448 | 6 | 1 | - | - |
| `dialogue` | createGame | 449-454 | 6 | 10 | save | pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 455 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 456-458 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 459 | 1 | 2 | - | - |
| `shop` | createGame | 460-466 | 7 | 8 | - | pk-c81-first-chapter.test.mjs, pk-d86-persistent-gear.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 467 | 1 | 1 | - | - |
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
| `npcMarkers` | createGame | 510 | 1 | 7 | - | - |
| `loreMarkers` | createGame | 511 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 512 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 513-520 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 527 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 528 | 1 | 3 | - | - |
| `dialogueJobs` | createGame | 529 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 530 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 531 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 532 | 1 | 1 | - | - |
| `activeScreen` | createGame | 533 | 1 | 6 | - | - |
| `raycaster` | createGame | 535 | 1 | 1 | - | - |
| `ndc` | createGame | 536 | 1 | 1 | - | - |
| `projVec` | createGame | 537 | 1 | 1 | - | - |
| `post` | createGame | 539 | 1 | 4 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 540 | 1 | 4 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 541 | 1 | 5 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 544 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 545 | 1 | 1 | - | - |
| `damagePalette` | createGame | 546-551 | 6 | 2 | - | - |
| `autoSave` | createGame | 552 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 553 | 1 | 1 | save | - |
| `minimap` | createGame | 556 | 1 | 1 | - | pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 557 | 1 | 4 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 566 | 1 | 2 | - | pk-127-sanctum-adds.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `chartDirty` | createGame | 572 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 573 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 574 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 575 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 576-577 | 2 | 1 | - | - |
| `applySettingsLive` | createGame | 578-598 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 600-613 | 14 | 3 | save | - |
| `currentSeed` | createGame | 623 | 1 | 4 | - | - |
| `rng` | createGame | 624 | 1 | 4 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `room` | createGame | 625 | 1 | 22 | room | pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 626 | 1 | 17 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 627 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 628 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 629 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs |
| `roomRewardClaimed` | createGame | 630 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 631 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 632 | 1 | 5 | room | - |
| `killsCount` | createGame | 633 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 634 | 1 | 2 | - | - |
| `score` | createGame | 635 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 636 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 637-638 | 2 | 2 | save, room | - |
| `hallRng` | createGame | 639 | 1 | 2 | - | - |
| `combo` | createGame | 640 | 1 | 6 | - | - |
| `maxCombo` | createGame | 641 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 642 | 1 | 5 | - | - |
| `runElapsed` | createGame | 643 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 644 | 1 | 3 | - | - |
| `boon` | createGame | 645 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 646 | 1 | 4 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 647 | 1 | 4 | - | - |
| `curseName` | createGame | 648 | 1 | 4 | - | - |
| `wellPact` | createGame | 649 | 1 | 3 | modal | - |
| `riposteGauge` | createGame | 650 | 1 | 6 | - | - |
| `paused` | createGame | 651-652 | 2 | 13 | frame | - |
| `travelFade` | createGame | 653 | 1 | 2 | - | - |
| `coachStep` | createGame | 654 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 655 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 656 | 1 | 4 | - | - |
| `damageTaken` | createGame | 657 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 658 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 659 | 1 | 3 | - | - |
| `areaId` | createGame | 660 | 1 | 15 | room | pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 661 | 1 | 7 | - | - |
| `visited` | createGame | 662 | 1 | 8 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 663 | 1 | 9 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 664 | 1 | 12 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 665 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 666 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 667 | 1 | 3 | - | - |
| `linkOpen` | createGame | 668 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 669 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 670 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 671 | 1 | 9 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 672 | 1 | 3 | - | - |
| `shrineCd` | createGame | 673 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 674 | 1 | 2 | - | - |
| `seenFoes` | createGame | 675 | 1 | 2 | - | - |
| `pendingTips` | createGame | 676 | 1 | 2 | - | - |
| `tipDelay` | createGame | 677 | 1 | 2 | - | - |
| `reachProblems` | createGame | 678 | 1 | 0 | - | - |
| `questShown` | createGame | 679 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 680 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 681 | 1 | 4 | - | - |
| `hitstop` | createGame | 682 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 683 | 1 | 5 | - | - |
| `trauma` | createGame | 684 | 1 | 3 | - | - |
| `acc` | createGame | 685 | 1 | 1 | - | - |
| `elapsed` | createGame | 686 | 1 | 8 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 687 | 1 | 1 | - | - |
| `runStats` | createGame | 688 | 1 | 11 | - | - |
| `runMods` | createGame | 689 | 1 | 6 | save | - |
| `damageFraction` | createGame | 690 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 691 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 692 | 1 | 3 | - | - |
| `endingRequested` | createGame | 693 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 694 | 1 | 3 | - | - |
| `endingReached` | createGame | 695 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 696 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 697 | 1 | 3 | - | - |
| `newAchievements` | createGame | 698 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 699 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 700 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 701 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 702 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 703 | 1 | 4 | - | - |
| `run` | createGame | 705-720 | 16 | 13 | save | pk-115-clock.test.mjs, pk-127-sanctum-adds.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-runner.test.mjs, pk-mod-audioport.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-perf-stats.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `arena` | createGame | 721 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 722 | 1 | 2 | - | - |
| `arenaPending` | createGame | 723 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 724 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 725 | 1 | 2 | - | - |
| `modalMode` | createGame | 728 | 1 | 11 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 729 | 1 | 2 | modal | - |
| `modalSelected` | createGame | 730 | 1 | 2 | modal | - |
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
| `projectToScreen` | createGame | 810-818 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 820-825 | 6 | 3 | - | - |
| `floatAt` | createGame | 827-843 | 17 | 10 | - | - |
| `comboMult` | createGame | 845 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 847 | 1 | 5 | - | - |
| `runShardMult` | createGame | 848 | 1 | 4 | - | - |
| `gainShards` | createGame | 849-852 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 854-859 | 6 | 3 | - | - |
| `gainFocus` | createGame | 861-864 | 4 | 4 | - | - |
| `syncBuild` | createGame | 866-877 | 12 | 5 | room, frame | - |
| `rulesFor` | createGame | 879-889 | 11 | 1 | room | - |
| `foeScale` | createGame | 891-892 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 893 | 1 | 3 | - | - |
| `pushTags` | createGame | 895-910 | 16 | 7 | - | - |
| `noteCoach` | createGame | 912-917 | 6 | 4 | save | - |
| `addShake` | createGame | 919-921 | 3 | 5 | - | - |
| `applyQuality` | createGame | 923-937 | 15 | 1 | save, frame | - |
| `resetBursts` | createGame | 939-947 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 949-990 | 42 | 1 | room | - |
| `questTarget` | createGame | 992-995 | 4 | 2 | - | - |
| `sideQuestAtMarker` | createGame | 996-998 | 3 | 1 | room | - |
| `paintChart` | createGame | 1000-1015 | 16 | 4 | room | - |
| `DIR_NAME` | createGame | 1017 | 1 | 1 | - | - |
| `mapTravelEl` | createGame | 1019 | 1 | 1 | - | - |
| `mapTravelList` | createGame | 1020 | 1 | 1 | - | - |
| `mapStatusEl` | createGame | 1021 | 1 | 1 | - | - |
| `map` | createGame | 1023-1052 | 30 | 22 | room, modal | pk-115-clock.test.mjs, pk-127-sanctum-adds.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f43-chapel-markers.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-m5-stats.test.mjs, pk-map.test.mjs, pk-mix.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-projsim.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-scatter.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `setMapOpen` | createGame | 1053 | 1 | 5 | - | - |
| `questGlyphs` | createGame | 1055-1060 | 6 | 2 | save, frame | - |
| `tickQuest` | createGame | 1061-1180 | 120 | 1 | save, room, modal, frame | - |
| `addStoryToRoom` | createGame | 1182-1239 | 58 | 1 | room | - |
| `merchantHere` | createGame | 1241 | 1 | 2 | room | - |
| `merchantBark` | createGame | 1243-1258 | 16 | 1 | room | - |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1260-1267 | 8 | 7 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `{openShop, buyFromMerchant}` | createGame | 1269-1291 | 23 | 2 | save, modal, frame | - |
| `{placeLorePages, collectLore}` | createGame | 1293-1298 | 6 | 2 | save, room | pk-hook.test.mjs, pk-wire.test.mjs |
| `talkToNpc` | createGame | 1300-1351 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1353-1379 | 27 | 4 | save, room, modal, frame | pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1381-1522 | 142 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1524-1540 | 17 | 1 | room | - |
| `finishRun` | createGame | 1542-1599 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 1601-1611 | 11 | 2 | frame | - |
| `beginRun` | createGame | 1613-1791 | 179 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 1793 | 1 | 4 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 1797-1803 | 7 | 2 | save | - |
| `requestStart` | createGame | 1804-1808 | 5 | 2 | - | - |
| `clearRun` | createGame | 1811-1814 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 1816-1857 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 1858 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 1859 | 1 | 1 | save | - |
| `writeRun` | createGame | 1860-1879 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 1881 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 1883-1892 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 1894 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 1896-1898 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 1905-1919 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 1920-2072 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 2074-2130 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 2132-2186 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2188-2777 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 2779-2809 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 2811-2822 | 12 | 1 | - | - |
| `sync` | createGame | 2824-3021 | 198 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 3023-3028 | 6 | 1 | - | - |
| `openAchievements` | createGame | 3029-3032 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 3033-3043 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 3044-3053 | 10 | 0 | - | - |
| `lastMs` | createGame | 3055 | 1 | 2 | - | - |
| `frame` | createGame | 3056-3350 | 295 | 2 | room, modal, frame | pk-115-clock.test.mjs, pk-127-sanctum-adds.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `{castGrapple, castRiposte}` | createGame | 3352-3368 | 17 | 1 | room, modal | - |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3370-3380 | 11 | 13 | save, frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3382-3396 | 15 | 3 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `abandon` | createGame | 3398-3417 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 3419-3459 | 41 | 1 | save, frame | - |
