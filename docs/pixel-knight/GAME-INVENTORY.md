# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 3624 |
| `createGame` span | 277-3624 |
| **Total rows** | **290** |
| Card's figure | 238 |
| Difference from card | +52 |
| Module-level rows | 17 |
| Inside `createGame` | 273 |
| Kind `const` | 181 |
| Kind `function` | 1 |
| Kind `let` | 104 |
| Kind `type` | 4 |
| Mutable `let` | 104 |
| `const` function expressions (approximate regex) | 60 |
| Nested (4+ space) `const`/`let` lines, excluded | 225 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 409 |

The total is **290, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 104. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (249 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 103 strong components exceeded 30 rows and were split: one of 187 rows (lowest line 197) split 30 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 18 non-loose clusters, largest 18 rows (cap 30, met), and 184 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (45 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 197 | 1 |
| `SETTINGS_KEY` | module | 203 | 1 |
| `Game` | module | 243-275 | 33 |
| `save` | createGame | 309 | 1 |
| `saveCodex` | createGame | 315-320 | 6 |
| `extra` | createGame | 321 | 1 |
| `saveExtra` | createGame | 327-332 | 6 |
| `saveSettings` | createGame | 346-352 | 7 |
| `dialogue` | createGame | 466-471 | 6 |
| `autoSave` | createGame | 569 | 1 |
| `saveIndicator` | createGame | 570 | 1 |
| `settingsMenu` | createGame | 617-630 | 14 |
| `hallEntry` | createGame | 654-655 | 2 |
| `runMods` | createGame | 706 | 1 |
| `run` | createGame | 722-737 | 16 |
| `codexView` | createGame | 768 | 1 |
| `syncRunStats` | createGame | 770-777 | 8 |
| `checkAchievements` | createGame | 778-789 | 12 |
| `noteCoach` | createGame | 929-934 | 6 |
| `applyQuality` | createGame | 940-954 | 15 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1090-1097 | 8 |
| `{openShop, buyFromMerchant}` | createGame | 1099-1121 | 23 |
| `{placeLorePages, collectLore}` | createGame | 1123-1128 | 6 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1130-1160 | 31 |
| `talkToNpc` | createGame | 1162-1213 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1215-1241 | 27 |
| `enterArea` | createGame | 1243-1384 | 142 |
| `finishRun` | createGame | 1404-1461 | 58 |
| `beginRun` | createGame | 1475-1653 | 179 |
| `loadoutPanel` | createGame | 1659-1665 | 7 |
| `clearRun` | createGame | 1673-1676 | 4 |
| `snapshotRun` | createGame | 1678-1719 | 42 |
| `lastRunSave` | createGame | 1720 | 1 |
| `saveFailureShown` | createGame | 1721 | 1 |
| `writeRun` | createGame | 1722-1741 | 20 |
| `hasSavedRun` | createGame | 1743 | 1 |
| `continueRun` | createGame | 1745-1754 | 10 |
| `saveOnLeave` | createGame | 1758-1760 | 3 |
| `handleEnemyDeath` | createGame | 1936-1992 | 57 |
| `sim` | createGame | 2050-2639 | 590 |
| `sync` | createGame | 2686-2884 | 199 |
| `openAchievements` | createGame | 2892-2895 | 4 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3233-3243 | 11 |
| `abandon` | createGame | 3261-3280 | 20 |
| `presentEnding` | createGame | 3282-3322 | 41 |

### room (40 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 214-231 | 18 |
| `room` | createGame | 642 | 1 |
| `roomCleared` | createGame | 646 | 1 |
| `roomRewardClaimed` | createGame | 647 | 1 |
| `roomTookDamage` | createGame | 648 | 1 |
| `roomsClearedCount` | createGame | 649 | 1 |
| `hallEntry` | createGame | 654-655 | 2 |
| `noHitRooms` | createGame | 675 | 1 |
| `areaId` | createGame | 677 | 1 |
| `tickAudio` | createGame | 805-825 | 21 |
| `syncBuild` | createGame | 883-894 | 12 |
| `rulesFor` | createGame | 896-906 | 11 |
| `foeScale` | createGame | 908-909 | 2 |
| `buildTitleRoom` | createGame | 966-1007 | 42 |
| `sideQuestAtMarker` | createGame | 1013-1015 | 3 |
| `paintChart` | createGame | 1017-1032 | 16 |
| `map` | createGame | 1039-1068 | 30 |
| `merchantHere` | createGame | 1071 | 1 |
| `merchantBark` | createGame | 1073-1088 | 16 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1090-1097 | 8 |
| `{placeLorePages, collectLore}` | createGame | 1123-1128 | 6 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1130-1160 | 31 |
| `talkToNpc` | createGame | 1162-1213 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1215-1241 | 27 |
| `enterArea` | createGame | 1243-1384 | 142 |
| `tryRevive` | createGame | 1386-1402 | 17 |
| `finishRun` | createGame | 1404-1461 | 58 |
| `beginRun` | createGame | 1475-1653 | 179 |
| `snapshotRun` | createGame | 1678-1719 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 1767-1781 | 15 |
| `damageEnemy` | createGame | 1782-1934 | 153 |
| `handleEnemyDeath` | createGame | 1936-1992 | 57 |
| `applyPlayerHurt` | createGame | 1994-2048 | 55 |
| `sim` | createGame | 2050-2639 | 590 |
| `aimPoint` | createGame | 2641-2671 | 31 |
| `sync` | createGame | 2686-2884 | 199 |
| `frame` | createGame | 2919-3213 | 295 |
| `{castGrapple, castRiposte}` | createGame | 3215-3231 | 17 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3245-3259 | 15 |
| `abandon` | createGame | 3261-3280 | 20 |

### modal (20 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 206 | 1 |
| `Game` | module | 243-275 | 33 |
| `wellPact` | createGame | 666 | 1 |
| `shrineCd` | createGame | 690 | 1 |
| `modalMode` | createGame | 745 | 1 |
| `sanctuaryOptions` | createGame | 746 | 1 |
| `modalSelected` | createGame | 747 | 1 |
| `map` | createGame | 1039-1068 | 30 |
| `{openShop, buyFromMerchant}` | createGame | 1099-1121 | 23 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1130-1160 | 31 |
| `talkToNpc` | createGame | 1162-1213 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1215-1241 | 27 |
| `enterArea` | createGame | 1243-1384 | 142 |
| `beginRun` | createGame | 1475-1653 | 179 |
| `sim` | createGame | 2050-2639 | 590 |
| `sync` | createGame | 2686-2884 | 199 |
| `frame` | createGame | 2919-3213 | 295 |
| `{castGrapple, castRiposte}` | createGame | 3215-3231 | 17 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3245-3259 | 15 |
| `abandon` | createGame | 3261-3280 | 20 |

### frame (28 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 243-275 | 33 |
| `createGame` | module | 277-3624 | 3348 |
| `renderer` | createGame | 293 | 1 |
| `isWebGPU` | createGame | 303 | 1 |
| `particles` | createGame | 416 | 1 |
| `post` | createGame | 556 | 1 |
| `paused` | createGame | 668-669 | 2 |
| `syncRunStats` | createGame | 770-777 | 8 |
| `checkAchievements` | createGame | 778-789 | 12 |
| `journalData` | createGame | 790-803 | 14 |
| `tickAudio` | createGame | 805-825 | 21 |
| `syncBuild` | createGame | 883-894 | 12 |
| `applyQuality` | createGame | 940-954 | 15 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1090-1097 | 8 |
| `{openShop, buyFromMerchant}` | createGame | 1099-1121 | 23 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1130-1160 | 31 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1215-1241 | 27 |
| `finishRun` | createGame | 1404-1461 | 58 |
| `coachGlyphs` | createGame | 1463-1473 | 11 |
| `beginRun` | createGame | 1475-1653 | 179 |
| `applyPlayerHurt` | createGame | 1994-2048 | 55 |
| `sim` | createGame | 2050-2639 | 590 |
| `aimPoint` | createGame | 2641-2671 | 31 |
| `sync` | createGame | 2686-2884 | 199 |
| `frame` | createGame | 2919-3213 | 295 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3233-3243 | 11 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3245-3259 | 15 |
| `presentEnding` | createGame | 3282-3322 | 41 |

## Clusters

23 clusters (18 non-loose, 5 loose); largest cluster 136 rows (largest non-loose 18); 290 of 290 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 11 | 197-2895 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `runMods`, `trackScreen`, `codexView`, `healAmount`, `openJournal`, `openAchievements` | `audio`, `journal`, `shop`, `meta`, `journalData`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-02 (settings-*) | 18 | 203-2916 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `journal`, `shopCloseGuard`, `shop`, `applySettingsLive`, `settingsMenu`, `started`, `runOver`, `paused`, `mapOpen`, `promptGlyph`, `continueRun`, `saveOnLeave`, `openSettingsMenu`, `openMapFromPause` | `audio`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}`, `input`, `dialogue`, `setMapOpen`, `opts`, `player`, `damageNumbers`, `damagePalette`, `run`, `{openShop, buyFromMerchant}`, `beginRun` +2 more |
| cluster-03 (fog-*) | 2 | 204-574 | `FOG_KEY`, `fog` | `map` |
| cluster-04 (marker-*) | 2 | 205-583 | `MARKER_KEY`, `markers` | `map` |
| cluster-05 (checkpoint-*) | 4 | 206-1402 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `run`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 12 | 214-2671 | `E2EState`, `loreMarkers`, `room`, `roomCleared`, `roomRewardClaimed`, `entryDir`, `runStats`, `arena`, `journalData`, `{placeLorePages, collectLore}`, `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}`, `aimPoint` | `player`, `input`, `audio`, `verbs`, `run`, `FOE_NAMES`, `saveCodex`, `camera`, `dusts`, `loreGeometry`, `loreMaterial`, `raycaster` +7 more |
| cluster-07 (camera-*) | 4 | 292-835 | `viewport`, `camera`, `minimap`, `projectToScreen` | `projVec` |
| cluster-08 (backend-*) | 2 | 303-304 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (last-*) | 13 | 321-1071 | `extra`, `saveExtra`, `chartDirty`, `lastChartArea`, `lastChartCount`, `lastChartTarget`, `lastChartHop`, `runShards`, `areaId`, `gainShards`, `sideQuestAtMarker`, `paintChart`, `merchantHere` | `ALL_AREA_IDS`, `input`, `audio`, `visited`, `verbs`, `shortcuts`, `questTarget`, `map` |
| cluster-10 (run-*) | 10 | 354-881 | `oathId`, `modifiers`, `ownedRelics`, `buildStats`, `player`, `riposteGauge`, `silenceT`, `runScoreMult`, `runShardMult`, `gainFocus` | `setup`, `meta`, `playerRig`, `FOCUS_MAX` |
| cluster-11 (elapsed-*) | 6 | 527-1741 | `npcMarkers`, `elapsed`, `merchantBark`, `lastRunSave`, `saveFailureShown`, `writeRun` | `FAILED_TEXT`, `meta`, `saveCodex`, `saveExtra`, `dialogue`, `run`, `projectToScreen`, `merchantHere`, `snapshotRun` |
| cluster-12 (dialogue-*) | 4 | 547-760 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-13 (apply-*) | 3 | 557-954 | `grade`, `quality`, `applyQuality` | `opts`, `renderer`, `sun`, `particles`, `post`, `map`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-14 (current-*) | 2 | 640-641 | `currentSeed`, `rng` | - |
| cluster-15 (quest-*) | 2 | 645-1012 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-16 (combo-*) | 7 | 652-876 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-17 (coach-*) | 2 | 671-934 | `coachStep`, `noteCoach` | - |
| cluster-18 (add-*) | 2 | 701-938 | `trauma`, `addShake` | - |
| cluster-19 (loose (save)) | 24 | 243-3322 | `Game`, `autoSave`, `saveIndicator`, `run`, `syncRunStats`, `checkAchievements`, `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}`, `{openShop, buyFromMerchant}`, `{tickQuest, addStoryToRoom, questGlyphs}`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun`, `loadoutPanel`, `clearRun`, `snapshotRun`, `hasSavedRun`, `handleEnemyDeath`, `sim` +4 more | `player`, `runOver`, `audio`, `room`, `saveCodex`, `meta`, `save`, `buildStats`, `started`, `areaId`, `modalMode`, `extra` +198 more |
| cluster-20 (loose (room)) | 14 | 648-3259 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `rulesFor`, `foeScale`, `buildTitleRoom`, `map`, `damageEnemy`, `applyPlayerHurt`, `frame`, `{castGrapple, castRiposte}`, `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | `player`, `room`, `audio`, `opts`, `particles`, `buildStats`, `floatAt`, `input`, `areaId`, `hitstop`, `meta`, `oathId` +110 more |
| cluster-21 (loose (modal)) | 5 | 666-747 | `wellPact`, `shrineCd`, `modalMode`, `sanctuaryOptions`, `modalSelected` | - |
| cluster-22 (loose (frame)) | 5 | 277-3624 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs` | `scene`, `Game`, `forceGl`, `isWebGPU`, `camera`, `input`, `promptGlyph` |
| cluster-23 (loose (none)) | 136 | 194-2918 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts`, `setup`, `scene`, `hemi`, `sun` +116 more | `map`, `player`, `E2EState`, `oathId`, `modifiers`, `camera`, `particles`, `started`, `revives`, `projectToScreen`, `beginRun`, `loadoutPanel` |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 194 | 1 | 1 | - | - |
| `QUALITIES` | module | 195 | 1 | 1 | - | - |
| `BLOCKED_TEXT` | module | 196 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 197 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 198 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 199-201 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 202 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 203 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 204 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 205 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 206 | 1 | 2 | modal | - |
| `NO_DAMAGE` | module | 207 | 1 | 1 | - | - |
| `GameOpts` | module | 209-212 | 4 | 1 | - | - |
| `E2EState` | module | 214-231 | 18 | 1 | room | - |
| `E2EHook` | module | 233-241 | 9 | 0 | - | - |
| `Game` | module | 243-275 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 277-3624 | 3348 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 278 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 279 | 1 | 0 | - | - |
| `weight` | createGame | 290 | 1 | 1 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 291 | 1 | 1 | - | - |
| `viewport` | createGame | 292 | 1 | 6 | - | pk-115-clock.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs |
| `renderer` | createGame | 293 | 1 | 4 | frame | pk-120-machine-class.test.mjs, pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 303 | 1 | 2 | frame | - |
| `backend` | createGame | 304 | 1 | 2 | - | pk-120-machine-class.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 307 | 1 | 16 | - | pk-127-sanctum-adds.test.mjs, pk-128-store-versions.test.mjs, pk-129-readback.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs, pk-146-save-opts.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 309 | 1 | 14 | save | pk-146-save-opts.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 315-320 | 6 | 11 | save | - |
| `extra` | createGame | 321 | 1 | 12 | save | pk-128-store-versions.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 327-332 | 6 | 8 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 333 | 1 | 1 | - | - |
| `opts` | createGame | 334-338 | 5 | 14 | - | pk-146-save-opts.test.mjs, pk-mod-projsim.test.mjs |
| `settings` | createGame | 339 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 346-352 | 7 | 1 | save | - |
| `setup` | createGame | 353 | 1 | 2 | - | pk-146-save-opts.test.mjs, pk-mod-storage.test.mjs |
| `oathId` | createGame | 354 | 1 | 11 | - | - |
| `modifiers` | createGame | 355 | 1 | 11 | - | pk-146-save-opts.test.mjs, pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 357 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 361 | 1 | 5 | - | pk-133-exit-indicator.test.mjs, pk-dress.test.mjs |
| `hemi` | createGame | 364 | 1 | 2 | - | - |
| `sun` | createGame | 367 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 378 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 382-388 | 7 | 2 | - | - |
| `ridge` | createGame | 389 | 1 | 1 | - | - |
| `moonMat` | createGame | 392-397 | 6 | 1 | - | - |
| `moon` | createGame | 398 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 401-408 | 8 | 2 | - | - |
| `mist` | createGame | 409 | 1 | 1 | - | - |
| `bank` | createGame | 414 | 1 | 15 | - | pk-d86-persistent-gear.test.mjs, pk-t111-systems.test.mjs |
| `particles` | createGame | 416 | 1 | 13 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 420 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 423 | 1 | 3 | - | - |
| `dusts` | createGame | 424 | 1 | 3 | - | - |
| `impacts` | createGame | 425 | 1 | 3 | - | - |
| `sparks` | createGame | 426 | 1 | 2 | - | - |
| `smokes` | createGame | 427 | 1 | 3 | - | - |
| `bolts` | createGame | 428 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 429 | 1 | 3 | - | - |
| `heals` | createGame | 430 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 431 | 1 | 2 | - | - |
| `bossRing` | createGame | 434 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 437 | 1 | 7 | - | pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs |
| `buildStats` | createGame | 438 | 1 | 17 | - | - |
| `playerRig` | createGame | 440-443 | 4 | 1 | - | - |
| `player` | createGame | 445 | 1 | 28 | - | pk-131-sanctum-len.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 448 | 1 | 14 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 451 | 1 | 2 | - | pk-146-save-opts.test.mjs, pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 455 | 1 | 29 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 460-465 | 6 | 1 | - | - |
| `dialogue` | createGame | 466-471 | 6 | 10 | save | pk-135-hud-caps.test.mjs, pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 472 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 473-475 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 476 | 1 | 2 | - | - |
| `shop` | createGame | 477-483 | 7 | 8 | - | pk-135-hud-caps.test.mjs, pk-143-hud-overlap.test.mjs, pk-c81-first-chapter.test.mjs, pk-d86-persistent-gear.test.mjs, pk-f43-chapel-markers.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 484 | 1 | 1 | - | - |
| `lastShopBuyAt` | createGame | 485 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 486 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 487 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 488-494 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 495-501 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 502-507 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 508 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 509 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 510 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 511 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 512 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 513-518 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 519 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 520-525 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 527 | 1 | 6 | - | - |
| `loreMarkers` | createGame | 528 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 529 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 530-537 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 544 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 545 | 1 | 3 | - | - |
| `dialogueJobs` | createGame | 546 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 547 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 548 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 549 | 1 | 1 | - | - |
| `activeScreen` | createGame | 550 | 1 | 6 | - | - |
| `raycaster` | createGame | 552 | 1 | 1 | - | - |
| `ndc` | createGame | 553 | 1 | 1 | - | - |
| `projVec` | createGame | 554 | 1 | 1 | - | - |
| `post` | createGame | 556 | 1 | 4 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 557 | 1 | 4 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 558 | 1 | 5 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 561 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 562 | 1 | 1 | - | - |
| `damagePalette` | createGame | 563-568 | 6 | 2 | - | - |
| `autoSave` | createGame | 569 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 570 | 1 | 1 | save | - |
| `minimap` | createGame | 573 | 1 | 1 | - | pk-143-hud-overlap.test.mjs, pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 574 | 1 | 4 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 583 | 1 | 2 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `chartDirty` | createGame | 589 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 590 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 591 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 592 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 593-594 | 2 | 1 | - | - |
| `applySettingsLive` | createGame | 595-615 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 617-630 | 14 | 3 | save | - |
| `currentSeed` | createGame | 640 | 1 | 4 | - | - |
| `rng` | createGame | 641 | 1 | 4 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `room` | createGame | 642 | 1 | 21 | room | pk-131-sanctum-len.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 643 | 1 | 17 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 644 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 645 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 646 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs |
| `roomRewardClaimed` | createGame | 647 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 648 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 649 | 1 | 5 | room | - |
| `killsCount` | createGame | 650 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 651 | 1 | 2 | - | - |
| `score` | createGame | 652 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 653 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 654-655 | 2 | 2 | save, room | - |
| `hallRng` | createGame | 656 | 1 | 2 | - | - |
| `combo` | createGame | 657 | 1 | 6 | - | - |
| `maxCombo` | createGame | 658 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 659 | 1 | 5 | - | - |
| `runElapsed` | createGame | 660 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 661 | 1 | 3 | - | - |
| `boon` | createGame | 662 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 663 | 1 | 4 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 664 | 1 | 4 | - | - |
| `curseName` | createGame | 665 | 1 | 4 | - | - |
| `wellPact` | createGame | 666 | 1 | 3 | modal | - |
| `riposteGauge` | createGame | 667 | 1 | 6 | - | - |
| `paused` | createGame | 668-669 | 2 | 13 | frame | - |
| `travelFade` | createGame | 670 | 1 | 2 | - | - |
| `coachStep` | createGame | 671 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 672 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 673 | 1 | 4 | - | - |
| `damageTaken` | createGame | 674 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 675 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 676 | 1 | 3 | - | - |
| `areaId` | createGame | 677 | 1 | 15 | room | pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 678 | 1 | 7 | - | - |
| `visited` | createGame | 679 | 1 | 8 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 680 | 1 | 9 | - | pk-131-sanctum-len.test.mjs, pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-g85-find-once.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 681 | 1 | 11 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 682 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 683 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 684 | 1 | 3 | - | - |
| `linkOpen` | createGame | 685 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 686 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 687 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 688 | 1 | 10 | - | pk-hook4.test.mjs |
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
| `elapsed` | createGame | 703 | 1 | 8 | - | pk-s36-save.test.mjs |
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
| `sideHudDirty` | createGame | 720 | 1 | 3 | - | - |
| `run` | createGame | 722-737 | 16 | 14 | save | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-127-sanctum-adds.test.mjs, pk-129-readback.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-145-harness-clock.test.mjs, pk-146-save-opts.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-runner.test.mjs, pk-mod-audioport.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-perf-stats.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `arena` | createGame | 738 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-g85-find-once.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 739 | 1 | 2 | - | - |
| `arenaPending` | createGame | 740 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 741 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 742 | 1 | 2 | - | - |
| `modalMode` | createGame | 745 | 1 | 11 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 746 | 1 | 2 | modal | - |
| `modalSelected` | createGame | 747 | 1 | 2 | modal | - |
| `focus` | createGame | 749 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 750 | 1 | 3 | - | pk-129-readback.test.mjs, pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 752-760 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 761-767 | 7 | 3 | - | - |
| `codexView` | createGame | 768 | 1 | 2 | save | - |
| `codexTotals` | createGame | 769 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 770-777 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 778-789 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 790-803 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 805-825 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 827-835 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 837-842 | 6 | 3 | - | - |
| `floatAt` | createGame | 844-860 | 17 | 10 | - | - |
| `comboMult` | createGame | 862 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 864 | 1 | 5 | - | - |
| `runShardMult` | createGame | 865 | 1 | 4 | - | - |
| `gainShards` | createGame | 866-869 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 871-876 | 6 | 3 | - | - |
| `gainFocus` | createGame | 878-881 | 4 | 4 | - | - |
| `syncBuild` | createGame | 883-894 | 12 | 5 | room, frame | - |
| `rulesFor` | createGame | 896-906 | 11 | 1 | room | - |
| `foeScale` | createGame | 908-909 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 910 | 1 | 3 | - | - |
| `pushTags` | createGame | 912-927 | 16 | 7 | - | - |
| `noteCoach` | createGame | 929-934 | 6 | 4 | save | - |
| `addShake` | createGame | 936-938 | 3 | 5 | - | - |
| `applyQuality` | createGame | 940-954 | 15 | 1 | save, frame | - |
| `resetBursts` | createGame | 956-964 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 966-1007 | 42 | 1 | room | - |
| `questTarget` | createGame | 1009-1012 | 4 | 2 | - | - |
| `sideQuestAtMarker` | createGame | 1013-1015 | 3 | 1 | room | - |
| `paintChart` | createGame | 1017-1032 | 16 | 4 | room | - |
| `mapTravelEl` | createGame | 1035 | 1 | 1 | - | - |
| `mapTravelList` | createGame | 1036 | 1 | 1 | - | - |
| `mapStatusEl` | createGame | 1037 | 1 | 1 | - | - |
| `map` | createGame | 1039-1068 | 30 | 20 | room, modal | pk-115-clock.test.mjs, pk-127-sanctum-adds.test.mjs, pk-128-store-versions.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-146-save-opts.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f43-chapel-markers.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-m5-stats.test.mjs, pk-map.test.mjs, pk-mix.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-projsim.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-scatter.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `setMapOpen` | createGame | 1069 | 1 | 5 | - | - |
| `merchantHere` | createGame | 1071 | 1 | 2 | room | - |
| `merchantBark` | createGame | 1073-1088 | 16 | 1 | room | - |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1090-1097 | 8 | 7 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `{openShop, buyFromMerchant}` | createGame | 1099-1121 | 23 | 2 | save, modal, frame | - |
| `{placeLorePages, collectLore}` | createGame | 1123-1128 | 6 | 2 | save, room | pk-hook.test.mjs, pk-wire.test.mjs |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1130-1160 | 31 | 3 | save, room, modal, frame | - |
| `talkToNpc` | createGame | 1162-1213 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1215-1241 | 27 | 4 | save, room, modal, frame | pk-g85-find-once.test.mjs, pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1243-1384 | 142 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1386-1402 | 17 | 1 | room | - |
| `finishRun` | createGame | 1404-1461 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 1463-1473 | 11 | 2 | frame | - |
| `beginRun` | createGame | 1475-1653 | 179 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 1655 | 1 | 4 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 1659-1665 | 7 | 2 | save | - |
| `requestStart` | createGame | 1666-1670 | 5 | 2 | - | - |
| `clearRun` | createGame | 1673-1676 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 1678-1719 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 1720 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 1721 | 1 | 1 | save | - |
| `writeRun` | createGame | 1722-1741 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 1743 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 1745-1754 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 1756 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 1758-1760 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 1767-1781 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 1782-1934 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 1936-1992 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 1994-2048 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2050-2639 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 2641-2671 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 2673-2684 | 12 | 1 | - | - |
| `sync` | createGame | 2686-2884 | 199 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 2886-2891 | 6 | 1 | - | - |
| `openAchievements` | createGame | 2892-2895 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 2896-2906 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 2907-2916 | 10 | 0 | - | - |
| `lastMs` | createGame | 2918 | 1 | 2 | - | - |
| `frame` | createGame | 2919-3213 | 295 | 2 | room, modal, frame | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-127-sanctum-adds.test.mjs, pk-129-readback.test.mjs, pk-145-harness-clock.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `{castGrapple, castRiposte}` | createGame | 3215-3231 | 17 | 1 | room, modal | - |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3233-3243 | 11 | 13 | save, frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3245-3259 | 15 | 3 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `abandon` | createGame | 3261-3280 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 3282-3322 | 41 | 1 | save, frame | - |
