# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 3616 |
| `createGame` span | 273-3616 |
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
| Non-blank `createGame` lines outside any row (statements, listeners) | 405 |

The total is **290, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 104. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (244 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 103 strong components exceeded 30 rows and were split: one of 187 rows (lowest line 194) split 30 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 18 non-loose clusters, largest 18 rows (cap 30, met), and 184 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (45 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 194 | 1 |
| `SETTINGS_KEY` | module | 200 | 1 |
| `Game` | module | 239-271 | 33 |
| `save` | createGame | 302 | 1 |
| `saveCodex` | createGame | 308-313 | 6 |
| `extra` | createGame | 314 | 1 |
| `saveExtra` | createGame | 320-325 | 6 |
| `saveSettings` | createGame | 339-345 | 7 |
| `dialogue` | createGame | 459-464 | 6 |
| `autoSave` | createGame | 562 | 1 |
| `saveIndicator` | createGame | 563 | 1 |
| `settingsMenu` | createGame | 610-623 | 14 |
| `hallEntry` | createGame | 647-648 | 2 |
| `runMods` | createGame | 699 | 1 |
| `run` | createGame | 715-730 | 16 |
| `codexView` | createGame | 761 | 1 |
| `syncRunStats` | createGame | 763-770 | 8 |
| `checkAchievements` | createGame | 771-782 | 12 |
| `noteCoach` | createGame | 922-927 | 6 |
| `applyQuality` | createGame | 933-947 | 15 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1083-1090 | 8 |
| `{openShop, buyFromMerchant}` | createGame | 1092-1114 | 23 |
| `{placeLorePages, collectLore}` | createGame | 1116-1121 | 6 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1123-1153 | 31 |
| `talkToNpc` | createGame | 1155-1206 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1208-1234 | 27 |
| `enterArea` | createGame | 1236-1377 | 142 |
| `finishRun` | createGame | 1397-1454 | 58 |
| `beginRun` | createGame | 1468-1646 | 179 |
| `loadoutPanel` | createGame | 1652-1658 | 7 |
| `clearRun` | createGame | 1666-1669 | 4 |
| `snapshotRun` | createGame | 1671-1712 | 42 |
| `lastRunSave` | createGame | 1713 | 1 |
| `saveFailureShown` | createGame | 1714 | 1 |
| `writeRun` | createGame | 1715-1734 | 20 |
| `hasSavedRun` | createGame | 1736 | 1 |
| `continueRun` | createGame | 1738-1747 | 10 |
| `saveOnLeave` | createGame | 1751-1753 | 3 |
| `handleEnemyDeath` | createGame | 1929-1985 | 57 |
| `sim` | createGame | 2043-2632 | 590 |
| `sync` | createGame | 2679-2877 | 199 |
| `openAchievements` | createGame | 2885-2888 | 4 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3226-3236 | 11 |
| `abandon` | createGame | 3254-3273 | 20 |
| `presentEnding` | createGame | 3275-3315 | 41 |

### room (40 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 211-228 | 18 |
| `room` | createGame | 635 | 1 |
| `roomCleared` | createGame | 639 | 1 |
| `roomRewardClaimed` | createGame | 640 | 1 |
| `roomTookDamage` | createGame | 641 | 1 |
| `roomsClearedCount` | createGame | 642 | 1 |
| `hallEntry` | createGame | 647-648 | 2 |
| `noHitRooms` | createGame | 668 | 1 |
| `areaId` | createGame | 670 | 1 |
| `tickAudio` | createGame | 798-818 | 21 |
| `syncBuild` | createGame | 876-887 | 12 |
| `rulesFor` | createGame | 889-899 | 11 |
| `foeScale` | createGame | 901-902 | 2 |
| `buildTitleRoom` | createGame | 959-1000 | 42 |
| `sideQuestAtMarker` | createGame | 1006-1008 | 3 |
| `paintChart` | createGame | 1010-1025 | 16 |
| `map` | createGame | 1032-1061 | 30 |
| `merchantHere` | createGame | 1064 | 1 |
| `merchantBark` | createGame | 1066-1081 | 16 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1083-1090 | 8 |
| `{placeLorePages, collectLore}` | createGame | 1116-1121 | 6 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1123-1153 | 31 |
| `talkToNpc` | createGame | 1155-1206 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1208-1234 | 27 |
| `enterArea` | createGame | 1236-1377 | 142 |
| `tryRevive` | createGame | 1379-1395 | 17 |
| `finishRun` | createGame | 1397-1454 | 58 |
| `beginRun` | createGame | 1468-1646 | 179 |
| `snapshotRun` | createGame | 1671-1712 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 1760-1774 | 15 |
| `damageEnemy` | createGame | 1775-1927 | 153 |
| `handleEnemyDeath` | createGame | 1929-1985 | 57 |
| `applyPlayerHurt` | createGame | 1987-2041 | 55 |
| `sim` | createGame | 2043-2632 | 590 |
| `aimPoint` | createGame | 2634-2664 | 31 |
| `sync` | createGame | 2679-2877 | 199 |
| `frame` | createGame | 2912-3206 | 295 |
| `{castGrapple, castRiposte}` | createGame | 3208-3224 | 17 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3238-3252 | 15 |
| `abandon` | createGame | 3254-3273 | 20 |

### modal (20 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 203 | 1 |
| `Game` | module | 239-271 | 33 |
| `wellPact` | createGame | 659 | 1 |
| `shrineCd` | createGame | 683 | 1 |
| `modalMode` | createGame | 738 | 1 |
| `sanctuaryOptions` | createGame | 739 | 1 |
| `modalSelected` | createGame | 740 | 1 |
| `map` | createGame | 1032-1061 | 30 |
| `{openShop, buyFromMerchant}` | createGame | 1092-1114 | 23 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1123-1153 | 31 |
| `talkToNpc` | createGame | 1155-1206 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1208-1234 | 27 |
| `enterArea` | createGame | 1236-1377 | 142 |
| `beginRun` | createGame | 1468-1646 | 179 |
| `sim` | createGame | 2043-2632 | 590 |
| `sync` | createGame | 2679-2877 | 199 |
| `frame` | createGame | 2912-3206 | 295 |
| `{castGrapple, castRiposte}` | createGame | 3208-3224 | 17 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3238-3252 | 15 |
| `abandon` | createGame | 3254-3273 | 20 |

### frame (28 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 239-271 | 33 |
| `createGame` | module | 273-3616 | 3344 |
| `renderer` | createGame | 286 | 1 |
| `isWebGPU` | createGame | 296 | 1 |
| `particles` | createGame | 409 | 1 |
| `post` | createGame | 549 | 1 |
| `paused` | createGame | 661-662 | 2 |
| `syncRunStats` | createGame | 763-770 | 8 |
| `checkAchievements` | createGame | 771-782 | 12 |
| `journalData` | createGame | 783-796 | 14 |
| `tickAudio` | createGame | 798-818 | 21 |
| `syncBuild` | createGame | 876-887 | 12 |
| `applyQuality` | createGame | 933-947 | 15 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1083-1090 | 8 |
| `{openShop, buyFromMerchant}` | createGame | 1092-1114 | 23 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1123-1153 | 31 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1208-1234 | 27 |
| `finishRun` | createGame | 1397-1454 | 58 |
| `coachGlyphs` | createGame | 1456-1466 | 11 |
| `beginRun` | createGame | 1468-1646 | 179 |
| `applyPlayerHurt` | createGame | 1987-2041 | 55 |
| `sim` | createGame | 2043-2632 | 590 |
| `aimPoint` | createGame | 2634-2664 | 31 |
| `sync` | createGame | 2679-2877 | 199 |
| `frame` | createGame | 2912-3206 | 295 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3226-3236 | 11 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3238-3252 | 15 |
| `presentEnding` | createGame | 3275-3315 | 41 |

## Clusters

23 clusters (18 non-loose, 5 loose); largest cluster 136 rows (largest non-loose 18); 290 of 290 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 11 | 194-2888 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `runMods`, `trackScreen`, `codexView`, `healAmount`, `openJournal`, `openAchievements` | `audio`, `journal`, `shop`, `meta`, `journalData`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-02 (settings-*) | 18 | 200-2909 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `journal`, `shopCloseGuard`, `shop`, `applySettingsLive`, `settingsMenu`, `started`, `runOver`, `paused`, `mapOpen`, `promptGlyph`, `continueRun`, `saveOnLeave`, `openSettingsMenu`, `openMapFromPause` | `audio`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}`, `input`, `dialogue`, `setMapOpen`, `opts`, `player`, `damageNumbers`, `damagePalette`, `run`, `{openShop, buyFromMerchant}`, `beginRun` +2 more |
| cluster-03 (fog-*) | 2 | 201-567 | `FOG_KEY`, `fog` | `map` |
| cluster-04 (marker-*) | 2 | 202-576 | `MARKER_KEY`, `markers` | `map` |
| cluster-05 (checkpoint-*) | 4 | 203-1395 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `run`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 12 | 211-2664 | `E2EState`, `loreMarkers`, `room`, `roomCleared`, `roomRewardClaimed`, `entryDir`, `runStats`, `arena`, `journalData`, `{placeLorePages, collectLore}`, `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}`, `aimPoint` | `player`, `input`, `audio`, `verbs`, `run`, `FOE_NAMES`, `saveCodex`, `camera`, `dusts`, `loreGeometry`, `loreMaterial`, `raycaster` +7 more |
| cluster-07 (camera-*) | 4 | 285-828 | `viewport`, `camera`, `minimap`, `projectToScreen` | `projVec` |
| cluster-08 (backend-*) | 2 | 296-297 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (last-*) | 13 | 314-1064 | `extra`, `saveExtra`, `chartDirty`, `lastChartArea`, `lastChartCount`, `lastChartTarget`, `lastChartHop`, `runShards`, `areaId`, `gainShards`, `sideQuestAtMarker`, `paintChart`, `merchantHere` | `ALL_AREA_IDS`, `input`, `audio`, `visited`, `verbs`, `shortcuts`, `questTarget`, `map` |
| cluster-10 (run-*) | 10 | 347-874 | `oathId`, `modifiers`, `ownedRelics`, `buildStats`, `player`, `riposteGauge`, `silenceT`, `runScoreMult`, `runShardMult`, `gainFocus` | `setup`, `meta`, `playerRig`, `FOCUS_MAX` |
| cluster-11 (elapsed-*) | 6 | 520-1734 | `npcMarkers`, `elapsed`, `merchantBark`, `lastRunSave`, `saveFailureShown`, `writeRun` | `FAILED_TEXT`, `meta`, `saveCodex`, `saveExtra`, `dialogue`, `run`, `projectToScreen`, `merchantHere`, `snapshotRun` |
| cluster-12 (dialogue-*) | 4 | 540-753 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-13 (apply-*) | 3 | 550-947 | `grade`, `quality`, `applyQuality` | `opts`, `renderer`, `sun`, `particles`, `post`, `map`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-14 (current-*) | 2 | 633-634 | `currentSeed`, `rng` | - |
| cluster-15 (quest-*) | 2 | 638-1005 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-16 (combo-*) | 7 | 645-869 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-17 (coach-*) | 2 | 664-927 | `coachStep`, `noteCoach` | - |
| cluster-18 (add-*) | 2 | 694-931 | `trauma`, `addShake` | - |
| cluster-19 (loose (save)) | 24 | 239-3315 | `Game`, `autoSave`, `saveIndicator`, `run`, `syncRunStats`, `checkAchievements`, `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}`, `{openShop, buyFromMerchant}`, `{tickQuest, addStoryToRoom, questGlyphs}`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun`, `loadoutPanel`, `clearRun`, `snapshotRun`, `hasSavedRun`, `handleEnemyDeath`, `sim` +4 more | `player`, `runOver`, `audio`, `room`, `saveCodex`, `meta`, `save`, `buildStats`, `started`, `areaId`, `modalMode`, `extra` +198 more |
| cluster-20 (loose (room)) | 14 | 641-3252 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `rulesFor`, `foeScale`, `buildTitleRoom`, `map`, `damageEnemy`, `applyPlayerHurt`, `frame`, `{castGrapple, castRiposte}`, `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | `player`, `room`, `audio`, `opts`, `particles`, `buildStats`, `floatAt`, `input`, `areaId`, `hitstop`, `meta`, `oathId` +110 more |
| cluster-21 (loose (modal)) | 5 | 659-740 | `wellPact`, `shrineCd`, `modalMode`, `sanctuaryOptions`, `modalSelected` | - |
| cluster-22 (loose (frame)) | 5 | 273-3616 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs` | `scene`, `Game`, `forceGl`, `isWebGPU`, `camera`, `input`, `promptGlyph` |
| cluster-23 (loose (none)) | 136 | 191-2911 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts`, `setup`, `scene`, `hemi`, `sun` +116 more | `map`, `player`, `E2EState`, `oathId`, `modifiers`, `camera`, `particles`, `started`, `revives`, `projectToScreen`, `beginRun`, `loadoutPanel` |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 191 | 1 | 1 | - | - |
| `QUALITIES` | module | 192 | 1 | 1 | - | - |
| `BLOCKED_TEXT` | module | 193 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 194 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 195 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 196-198 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 199 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 200 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 201 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 202 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 203 | 1 | 2 | modal | - |
| `NO_DAMAGE` | module | 204 | 1 | 1 | - | - |
| `GameOpts` | module | 206-209 | 4 | 1 | - | - |
| `E2EState` | module | 211-228 | 18 | 1 | room | - |
| `E2EHook` | module | 230-237 | 8 | 0 | - | - |
| `Game` | module | 239-271 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 273-3616 | 3344 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 274 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 275 | 1 | 0 | - | - |
| `weight` | createGame | 283 | 1 | 1 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 284 | 1 | 1 | - | - |
| `viewport` | createGame | 285 | 1 | 6 | - | pk-115-clock.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs |
| `renderer` | createGame | 286 | 1 | 4 | frame | pk-120-machine-class.test.mjs, pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 296 | 1 | 2 | frame | - |
| `backend` | createGame | 297 | 1 | 2 | - | pk-120-machine-class.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 300 | 1 | 16 | - | pk-127-sanctum-adds.test.mjs, pk-128-store-versions.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 302 | 1 | 14 | save | pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 308-313 | 6 | 11 | save | - |
| `extra` | createGame | 314 | 1 | 12 | save | pk-128-store-versions.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 320-325 | 6 | 8 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 326 | 1 | 1 | - | - |
| `opts` | createGame | 327-331 | 5 | 14 | - | pk-mod-projsim.test.mjs |
| `settings` | createGame | 332 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 339-345 | 7 | 1 | save | - |
| `setup` | createGame | 346 | 1 | 2 | - | pk-mod-storage.test.mjs |
| `oathId` | createGame | 347 | 1 | 11 | - | - |
| `modifiers` | createGame | 348 | 1 | 11 | - | pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 350 | 1 | 9 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 354 | 1 | 5 | - | pk-133-exit-indicator.test.mjs, pk-dress.test.mjs |
| `hemi` | createGame | 357 | 1 | 2 | - | - |
| `sun` | createGame | 360 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 371 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 375-381 | 7 | 2 | - | - |
| `ridge` | createGame | 382 | 1 | 1 | - | - |
| `moonMat` | createGame | 385-390 | 6 | 1 | - | - |
| `moon` | createGame | 391 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 394-401 | 8 | 2 | - | - |
| `mist` | createGame | 402 | 1 | 1 | - | - |
| `bank` | createGame | 407 | 1 | 15 | - | pk-d86-persistent-gear.test.mjs, pk-t111-systems.test.mjs |
| `particles` | createGame | 409 | 1 | 13 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 413 | 1 | 2 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 416 | 1 | 3 | - | - |
| `dusts` | createGame | 417 | 1 | 3 | - | - |
| `impacts` | createGame | 418 | 1 | 3 | - | - |
| `sparks` | createGame | 419 | 1 | 2 | - | - |
| `smokes` | createGame | 420 | 1 | 3 | - | - |
| `bolts` | createGame | 421 | 1 | 3 | - | pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 422 | 1 | 3 | - | - |
| `heals` | createGame | 423 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 424 | 1 | 2 | - | - |
| `bossRing` | createGame | 427 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 430 | 1 | 7 | - | pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs |
| `buildStats` | createGame | 431 | 1 | 17 | - | - |
| `playerRig` | createGame | 433-436 | 4 | 1 | - | - |
| `player` | createGame | 438 | 1 | 28 | - | pk-131-sanctum-len.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 441 | 1 | 14 | - | pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 444 | 1 | 2 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 448 | 1 | 29 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 453-458 | 6 | 1 | - | - |
| `dialogue` | createGame | 459-464 | 6 | 10 | save | pk-135-hud-caps.test.mjs, pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 465 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 466-468 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 469 | 1 | 2 | - | - |
| `shop` | createGame | 470-476 | 7 | 8 | - | pk-135-hud-caps.test.mjs, pk-143-hud-overlap.test.mjs, pk-c81-first-chapter.test.mjs, pk-d86-persistent-gear.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 477 | 1 | 1 | - | - |
| `lastShopBuyAt` | createGame | 478 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 479 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 480 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 481-487 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 488-494 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 495-500 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 501 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 502 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 503 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 504 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 505 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 506-511 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 512 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 513-518 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 520 | 1 | 6 | - | - |
| `loreMarkers` | createGame | 521 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 522 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 523-530 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 537 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 538 | 1 | 3 | - | - |
| `dialogueJobs` | createGame | 539 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 540 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 541 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 542 | 1 | 1 | - | - |
| `activeScreen` | createGame | 543 | 1 | 6 | - | - |
| `raycaster` | createGame | 545 | 1 | 1 | - | - |
| `ndc` | createGame | 546 | 1 | 1 | - | - |
| `projVec` | createGame | 547 | 1 | 1 | - | - |
| `post` | createGame | 549 | 1 | 4 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 550 | 1 | 4 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 551 | 1 | 5 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 554 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 555 | 1 | 1 | - | - |
| `damagePalette` | createGame | 556-561 | 6 | 2 | - | - |
| `autoSave` | createGame | 562 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 563 | 1 | 1 | save | - |
| `minimap` | createGame | 566 | 1 | 1 | - | pk-143-hud-overlap.test.mjs, pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 567 | 1 | 4 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 576 | 1 | 2 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `chartDirty` | createGame | 582 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 583 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 584 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 585 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 586-587 | 2 | 1 | - | - |
| `applySettingsLive` | createGame | 588-608 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 610-623 | 14 | 3 | save | - |
| `currentSeed` | createGame | 633 | 1 | 4 | - | - |
| `rng` | createGame | 634 | 1 | 4 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `room` | createGame | 635 | 1 | 21 | room | pk-131-sanctum-len.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 636 | 1 | 17 | - | pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 637 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 638 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 639 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs |
| `roomRewardClaimed` | createGame | 640 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 641 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 642 | 1 | 5 | room | - |
| `killsCount` | createGame | 643 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 644 | 1 | 2 | - | - |
| `score` | createGame | 645 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 646 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 647-648 | 2 | 2 | save, room | - |
| `hallRng` | createGame | 649 | 1 | 2 | - | - |
| `combo` | createGame | 650 | 1 | 6 | - | - |
| `maxCombo` | createGame | 651 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 652 | 1 | 5 | - | - |
| `runElapsed` | createGame | 653 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 654 | 1 | 3 | - | - |
| `boon` | createGame | 655 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 656 | 1 | 4 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 657 | 1 | 4 | - | - |
| `curseName` | createGame | 658 | 1 | 4 | - | - |
| `wellPact` | createGame | 659 | 1 | 3 | modal | - |
| `riposteGauge` | createGame | 660 | 1 | 6 | - | - |
| `paused` | createGame | 661-662 | 2 | 13 | frame | - |
| `travelFade` | createGame | 663 | 1 | 2 | - | - |
| `coachStep` | createGame | 664 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 665 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 666 | 1 | 4 | - | - |
| `damageTaken` | createGame | 667 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 668 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 669 | 1 | 3 | - | - |
| `areaId` | createGame | 670 | 1 | 15 | room | pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 671 | 1 | 7 | - | - |
| `visited` | createGame | 672 | 1 | 8 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 673 | 1 | 9 | - | pk-131-sanctum-len.test.mjs, pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 674 | 1 | 11 | - | pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 675 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 676 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 677 | 1 | 3 | - | - |
| `linkOpen` | createGame | 678 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 679 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 680 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 681 | 1 | 10 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 682 | 1 | 3 | - | - |
| `shrineCd` | createGame | 683 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 684 | 1 | 2 | - | - |
| `seenFoes` | createGame | 685 | 1 | 2 | - | - |
| `pendingTips` | createGame | 686 | 1 | 2 | - | - |
| `tipDelay` | createGame | 687 | 1 | 2 | - | - |
| `reachProblems` | createGame | 688 | 1 | 0 | - | - |
| `questShown` | createGame | 689 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 690 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 691 | 1 | 4 | - | - |
| `hitstop` | createGame | 692 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 693 | 1 | 5 | - | - |
| `trauma` | createGame | 694 | 1 | 3 | - | - |
| `acc` | createGame | 695 | 1 | 1 | - | - |
| `elapsed` | createGame | 696 | 1 | 8 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 697 | 1 | 1 | - | - |
| `runStats` | createGame | 698 | 1 | 11 | - | - |
| `runMods` | createGame | 699 | 1 | 6 | save | - |
| `damageFraction` | createGame | 700 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 701 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 702 | 1 | 3 | - | - |
| `endingRequested` | createGame | 703 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 704 | 1 | 3 | - | - |
| `endingReached` | createGame | 705 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 706 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 707 | 1 | 3 | - | - |
| `newAchievements` | createGame | 708 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 709 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 710 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 711 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 712 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 713 | 1 | 3 | - | - |
| `run` | createGame | 715-730 | 16 | 14 | save | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-127-sanctum-adds.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-145-harness-clock.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-runner.test.mjs, pk-mod-audioport.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-perf-stats.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `arena` | createGame | 731 | 1 | 7 | - | pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 732 | 1 | 2 | - | - |
| `arenaPending` | createGame | 733 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 734 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 735 | 1 | 2 | - | - |
| `modalMode` | createGame | 738 | 1 | 11 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 739 | 1 | 2 | modal | - |
| `modalSelected` | createGame | 740 | 1 | 2 | modal | - |
| `focus` | createGame | 742 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 743 | 1 | 3 | - | pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 745-753 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 754-760 | 7 | 3 | - | - |
| `codexView` | createGame | 761 | 1 | 2 | save | - |
| `codexTotals` | createGame | 762 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 763-770 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 771-782 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 783-796 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 798-818 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 820-828 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 830-835 | 6 | 3 | - | - |
| `floatAt` | createGame | 837-853 | 17 | 10 | - | - |
| `comboMult` | createGame | 855 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 857 | 1 | 5 | - | - |
| `runShardMult` | createGame | 858 | 1 | 4 | - | - |
| `gainShards` | createGame | 859-862 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 864-869 | 6 | 3 | - | - |
| `gainFocus` | createGame | 871-874 | 4 | 4 | - | - |
| `syncBuild` | createGame | 876-887 | 12 | 5 | room, frame | - |
| `rulesFor` | createGame | 889-899 | 11 | 1 | room | - |
| `foeScale` | createGame | 901-902 | 2 | 4 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 903 | 1 | 3 | - | - |
| `pushTags` | createGame | 905-920 | 16 | 7 | - | - |
| `noteCoach` | createGame | 922-927 | 6 | 4 | save | - |
| `addShake` | createGame | 929-931 | 3 | 5 | - | - |
| `applyQuality` | createGame | 933-947 | 15 | 1 | save, frame | - |
| `resetBursts` | createGame | 949-957 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 959-1000 | 42 | 1 | room | - |
| `questTarget` | createGame | 1002-1005 | 4 | 2 | - | - |
| `sideQuestAtMarker` | createGame | 1006-1008 | 3 | 1 | room | - |
| `paintChart` | createGame | 1010-1025 | 16 | 4 | room | - |
| `mapTravelEl` | createGame | 1028 | 1 | 1 | - | - |
| `mapTravelList` | createGame | 1029 | 1 | 1 | - | - |
| `mapStatusEl` | createGame | 1030 | 1 | 1 | - | - |
| `map` | createGame | 1032-1061 | 30 | 20 | room, modal | pk-115-clock.test.mjs, pk-127-sanctum-adds.test.mjs, pk-128-store-versions.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f43-chapel-markers.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-m5-stats.test.mjs, pk-map.test.mjs, pk-mix.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-projsim.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-scatter.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `setMapOpen` | createGame | 1062 | 1 | 5 | - | - |
| `merchantHere` | createGame | 1064 | 1 | 2 | room | - |
| `merchantBark` | createGame | 1066-1081 | 16 | 1 | room | - |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1083-1090 | 8 | 7 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `{openShop, buyFromMerchant}` | createGame | 1092-1114 | 23 | 2 | save, modal, frame | - |
| `{placeLorePages, collectLore}` | createGame | 1116-1121 | 6 | 2 | save, room | pk-hook.test.mjs, pk-wire.test.mjs |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1123-1153 | 31 | 3 | save, room, modal, frame | - |
| `talkToNpc` | createGame | 1155-1206 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1208-1234 | 27 | 4 | save, room, modal, frame | pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1236-1377 | 142 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1379-1395 | 17 | 1 | room | - |
| `finishRun` | createGame | 1397-1454 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 1456-1466 | 11 | 2 | frame | - |
| `beginRun` | createGame | 1468-1646 | 179 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 1648 | 1 | 4 | - | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 1652-1658 | 7 | 2 | save | - |
| `requestStart` | createGame | 1659-1663 | 5 | 2 | - | - |
| `clearRun` | createGame | 1666-1669 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 1671-1712 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 1713 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 1714 | 1 | 1 | save | - |
| `writeRun` | createGame | 1715-1734 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 1736 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 1738-1747 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 1749 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 1751-1753 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 1760-1774 | 15 | 2 | room | pk-t111-systems.test.mjs |
| `damageEnemy` | createGame | 1775-1927 | 153 | 2 | room | - |
| `handleEnemyDeath` | createGame | 1929-1985 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 1987-2041 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2043-2632 | 590 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 2634-2664 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 2666-2677 | 12 | 1 | - | - |
| `sync` | createGame | 2679-2877 | 199 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 2879-2884 | 6 | 1 | - | - |
| `openAchievements` | createGame | 2885-2888 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 2889-2899 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 2900-2909 | 10 | 0 | - | - |
| `lastMs` | createGame | 2911 | 1 | 2 | - | - |
| `frame` | createGame | 2912-3206 | 295 | 2 | room, modal, frame | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-127-sanctum-adds.test.mjs, pk-145-harness-clock.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `{castGrapple, castRiposte}` | createGame | 3208-3224 | 17 | 1 | room, modal | - |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3226-3236 | 11 | 13 | save, frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3238-3252 | 15 | 3 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `abandon` | createGame | 3254-3273 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 3275-3315 | 41 | 1 | save, frame | - |
