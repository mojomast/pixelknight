# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Scope

This inventory scans `src/game.ts` only; the 16 modules moved out of it into `src/systems/` are intentionally not inventoried, and are listed here so the map does not shrink silently.

| Not scanned | Lines | Top-level declarations |
|---|---|---|
| `src/systems/api-setters.ts` | 201 | 2 |
| `src/systems/arena.ts` | 185 | 3 |
| `src/systems/blocks.ts` | 138 | 2 |
| `src/systems/bosswave.ts` | 67 | 2 |
| `src/systems/codex.ts` | 36 | 2 |
| `src/systems/dialogue.ts` | 57 | 2 |
| `src/systems/exitindicator.ts` | 86 | 7 |
| `src/systems/gear-rewards.ts` | 159 | 2 |
| `src/systems/lore-npc.ts` | 63 | 3 |
| `src/systems/map-travel.ts` | 395 | 3 |
| `src/systems/modals.ts` | 245 | 3 |
| `src/systems/quest-story.ts` | 293 | 5 |
| `src/systems/runstate.ts` | 29 | 3 |
| `src/systems/shop-fns.ts` | 146 | 2 |
| `src/systems/travelfade.ts` | 27 | 6 |
| `src/systems/verbs-cast.ts` | 161 | 2 |

## Reconciliation

Counting rule: one row per column-0 `const`/`type`/`interface`/`class`/`function` in `src/game.ts`, plus one row per declaration at exactly two-space indent inside `createGame` (`const`, `let`, `function`, `class`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The `createGame` function itself is a module row (its references are measured from its signature only).

| Measure | Value |
|---|---|
| `src/game.ts` lines | 3614 |
| `createGame` span | 278-3614 |
| **Total rows** | **290** |
| Card's figure | 238 |
| Difference from card | +52 |
| Module-level rows | 16 |
| Inside `createGame` | 274 |
| Kind `const` | 181 |
| Kind `function` | 1 |
| Kind `let` | 104 |
| Kind `type` | 4 |
| Mutable `let` | 104 |
| `const` function expressions (approximate regex) | 60 |
| Nested (4+ space) `const`/`let` lines, excluded | 224 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 412 |

The total is **290, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 104. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (257 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 102 strong components exceeded 30 rows and were split: one of 188 rows (lowest line 199) split 30 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 17 non-loose clusters, largest 19 rows (cap 30, met), and 183 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (45 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 199 | 1 |
| `SETTINGS_KEY` | module | 204 | 1 |
| `Game` | module | 244-276 | 33 |
| `save` | createGame | 310 | 1 |
| `saveCodex` | createGame | 316-321 | 6 |
| `extra` | createGame | 322 | 1 |
| `saveExtra` | createGame | 328-333 | 6 |
| `saveSettings` | createGame | 347-353 | 7 |
| `dialogue` | createGame | 467-472 | 6 |
| `autoSave` | createGame | 570 | 1 |
| `saveIndicator` | createGame | 571 | 1 |
| `settingsMenu` | createGame | 618-631 | 14 |
| `hallEntry` | createGame | 655-656 | 2 |
| `runMods` | createGame | 707 | 1 |
| `run` | createGame | 723-738 | 16 |
| `codexView` | createGame | 769 | 1 |
| `syncRunStats` | createGame | 771-778 | 8 |
| `checkAchievements` | createGame | 779-790 | 12 |
| `noteCoach` | createGame | 930-935 | 6 |
| `applyQuality` | createGame | 941-955 | 15 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1091-1098 | 8 |
| `{openShop, buyFromMerchant}` | createGame | 1100-1122 | 23 |
| `{placeLorePages, collectLore}` | createGame | 1124-1129 | 6 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1131-1161 | 31 |
| `talkToNpc` | createGame | 1163-1214 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1216-1242 | 27 |
| `enterArea` | createGame | 1244-1380 | 137 |
| `finishRun` | createGame | 1400-1457 | 58 |
| `beginRun` | createGame | 1471-1649 | 179 |
| `loadoutPanel` | createGame | 1655-1661 | 7 |
| `clearRun` | createGame | 1669-1672 | 4 |
| `snapshotRun` | createGame | 1674-1715 | 42 |
| `lastRunSave` | createGame | 1716 | 1 |
| `saveFailureShown` | createGame | 1717 | 1 |
| `writeRun` | createGame | 1718-1737 | 20 |
| `hasSavedRun` | createGame | 1739 | 1 |
| `continueRun` | createGame | 1741-1750 | 10 |
| `saveOnLeave` | createGame | 1754-1756 | 3 |
| `handleEnemyDeath` | createGame | 1930-1986 | 57 |
| `sim` | createGame | 2044-2626 | 583 |
| `sync` | createGame | 2673-2871 | 199 |
| `openAchievements` | createGame | 2879-2882 | 4 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3220-3230 | 11 |
| `abandon` | createGame | 3248-3267 | 20 |
| `presentEnding` | createGame | 3269-3309 | 41 |

### room (41 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 215-232 | 18 |
| `room` | createGame | 643 | 1 |
| `roomCleared` | createGame | 647 | 1 |
| `roomRewardClaimed` | createGame | 648 | 1 |
| `roomTookDamage` | createGame | 649 | 1 |
| `roomsClearedCount` | createGame | 650 | 1 |
| `hallEntry` | createGame | 655-656 | 2 |
| `noHitRooms` | createGame | 676 | 1 |
| `areaId` | createGame | 678 | 1 |
| `tickAudio` | createGame | 806-826 | 21 |
| `syncBuild` | createGame | 884-895 | 12 |
| `rulesFor` | createGame | 897-907 | 11 |
| `foeScale` | createGame | 909-910 | 2 |
| `buildTitleRoom` | createGame | 967-1008 | 42 |
| `sideQuestAtMarker` | createGame | 1014-1016 | 3 |
| `paintChart` | createGame | 1018-1033 | 16 |
| `map` | createGame | 1040-1069 | 30 |
| `merchantHere` | createGame | 1072 | 1 |
| `merchantBark` | createGame | 1074-1089 | 16 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1091-1098 | 8 |
| `{placeLorePages, collectLore}` | createGame | 1124-1129 | 6 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1131-1161 | 31 |
| `talkToNpc` | createGame | 1163-1214 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1216-1242 | 27 |
| `enterArea` | createGame | 1244-1380 | 137 |
| `tryRevive` | createGame | 1382-1398 | 17 |
| `finishRun` | createGame | 1400-1457 | 58 |
| `beginRun` | createGame | 1471-1649 | 179 |
| `snapshotRun` | createGame | 1674-1715 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 1763-1775 | 13 |
| `{onAddWave, isWarded, showWard}` | createGame | 1777-1779 | 3 |
| `damageEnemy` | createGame | 1780-1928 | 149 |
| `handleEnemyDeath` | createGame | 1930-1986 | 57 |
| `applyPlayerHurt` | createGame | 1988-2042 | 55 |
| `sim` | createGame | 2044-2626 | 583 |
| `aimPoint` | createGame | 2628-2658 | 31 |
| `sync` | createGame | 2673-2871 | 199 |
| `frame` | createGame | 2906-3200 | 295 |
| `{castGrapple, castRiposte}` | createGame | 3202-3218 | 17 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3232-3246 | 15 |
| `abandon` | createGame | 3248-3267 | 20 |

### modal (20 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 207 | 1 |
| `Game` | module | 244-276 | 33 |
| `wellPact` | createGame | 667 | 1 |
| `shrineCd` | createGame | 691 | 1 |
| `modalMode` | createGame | 746 | 1 |
| `sanctuaryOptions` | createGame | 747 | 1 |
| `modalSelected` | createGame | 748 | 1 |
| `map` | createGame | 1040-1069 | 30 |
| `{openShop, buyFromMerchant}` | createGame | 1100-1122 | 23 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1131-1161 | 31 |
| `talkToNpc` | createGame | 1163-1214 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1216-1242 | 27 |
| `enterArea` | createGame | 1244-1380 | 137 |
| `beginRun` | createGame | 1471-1649 | 179 |
| `sim` | createGame | 2044-2626 | 583 |
| `sync` | createGame | 2673-2871 | 199 |
| `frame` | createGame | 2906-3200 | 295 |
| `{castGrapple, castRiposte}` | createGame | 3202-3218 | 17 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3232-3246 | 15 |
| `abandon` | createGame | 3248-3267 | 20 |

### frame (28 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 244-276 | 33 |
| `createGame` | module | 278-3614 | 3337 |
| `renderer` | createGame | 294 | 1 |
| `isWebGPU` | createGame | 304 | 1 |
| `particles` | createGame | 417 | 1 |
| `post` | createGame | 557 | 1 |
| `paused` | createGame | 669-670 | 2 |
| `syncRunStats` | createGame | 771-778 | 8 |
| `checkAchievements` | createGame | 779-790 | 12 |
| `journalData` | createGame | 791-804 | 14 |
| `tickAudio` | createGame | 806-826 | 21 |
| `syncBuild` | createGame | 884-895 | 12 |
| `applyQuality` | createGame | 941-955 | 15 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1091-1098 | 8 |
| `{openShop, buyFromMerchant}` | createGame | 1100-1122 | 23 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1131-1161 | 31 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1216-1242 | 27 |
| `finishRun` | createGame | 1400-1457 | 58 |
| `coachGlyphs` | createGame | 1459-1469 | 11 |
| `beginRun` | createGame | 1471-1649 | 179 |
| `applyPlayerHurt` | createGame | 1988-2042 | 55 |
| `sim` | createGame | 2044-2626 | 583 |
| `aimPoint` | createGame | 2628-2658 | 31 |
| `sync` | createGame | 2673-2871 | 199 |
| `frame` | createGame | 2906-3200 | 295 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3220-3230 | 11 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3232-3246 | 15 |
| `presentEnding` | createGame | 3269-3309 | 41 |

## Clusters

22 clusters (17 non-loose, 5 loose); largest cluster 135 rows (largest non-loose 19); 290 of 290 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 11 | 199-2882 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `runMods`, `trackScreen`, `codexView`, `healAmount`, `openJournal`, `openAchievements` | `audio`, `journal`, `shop`, `meta`, `journalData`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-02 (settings-*) | 18 | 204-2903 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `journal`, `shopCloseGuard`, `shop`, `applySettingsLive`, `settingsMenu`, `started`, `runOver`, `paused`, `mapOpen`, `promptGlyph`, `continueRun`, `saveOnLeave`, `openSettingsMenu`, `openMapFromPause` | `audio`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}`, `input`, `dialogue`, `setMapOpen`, `opts`, `player`, `damageNumbers`, `damagePalette`, `run`, `{openShop, buyFromMerchant}`, `beginRun` +2 more |
| cluster-03 (fog-*) | 2 | 205-575 | `FOG_KEY`, `fog` | `map` |
| cluster-04 (marker-*) | 2 | 206-584 | `MARKER_KEY`, `markers` | `map` |
| cluster-05 (checkpoint-*) | 4 | 207-1398 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `run`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 19 | 215-2658 | `E2EState`, `npcMarkers`, `loreMarkers`, `room`, `roomCleared`, `roomRewardClaimed`, `entryDir`, `elapsed`, `runStats`, `arena`, `journalData`, `merchantBark`, `{placeLorePages, collectLore}`, `lastRunSave`, `saveFailureShown`, `writeRun`, `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}`, `{onAddWave, isWarded, showWard}`, `aimPoint` | `audio`, `run`, `saveCodex`, `player`, `input`, `verbs`, `FAILED_TEXT`, `FOE_NAMES`, `meta`, `saveExtra`, `scene`, `camera` +18 more |
| cluster-07 (camera-*) | 4 | 293-836 | `viewport`, `camera`, `minimap`, `projectToScreen` | `projVec` |
| cluster-08 (backend-*) | 2 | 304-305 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (last-*) | 13 | 322-1072 | `extra`, `saveExtra`, `chartDirty`, `lastChartArea`, `lastChartCount`, `lastChartTarget`, `lastChartHop`, `runShards`, `areaId`, `gainShards`, `sideQuestAtMarker`, `paintChart`, `merchantHere` | `ALL_AREA_IDS`, `input`, `audio`, `visited`, `verbs`, `shortcuts`, `questTarget`, `map` |
| cluster-10 (run-*) | 10 | 355-882 | `oathId`, `modifiers`, `ownedRelics`, `buildStats`, `player`, `riposteGauge`, `silenceT`, `runScoreMult`, `runShardMult`, `gainFocus` | `setup`, `meta`, `playerRig`, `FOCUS_MAX` |
| cluster-11 (dialogue-*) | 4 | 548-761 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-12 (apply-*) | 3 | 558-955 | `grade`, `quality`, `applyQuality` | `opts`, `renderer`, `sun`, `particles`, `post`, `map`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-13 (current-*) | 2 | 641-642 | `currentSeed`, `rng` | - |
| cluster-14 (quest-*) | 2 | 646-1013 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-15 (combo-*) | 7 | 653-877 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-16 (coach-*) | 2 | 672-935 | `coachStep`, `noteCoach` | - |
| cluster-17 (add-*) | 2 | 702-939 | `trauma`, `addShake` | - |
| cluster-18 (loose (save)) | 24 | 244-3309 | `Game`, `autoSave`, `saveIndicator`, `run`, `syncRunStats`, `checkAchievements`, `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}`, `{openShop, buyFromMerchant}`, `{tickQuest, addStoryToRoom, questGlyphs}`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun`, `loadoutPanel`, `clearRun`, `snapshotRun`, `hasSavedRun`, `handleEnemyDeath`, `sim` +4 more | `player`, `runOver`, `audio`, `room`, `saveCodex`, `meta`, `save`, `buildStats`, `started`, `areaId`, `modalMode`, `extra` +198 more |
| cluster-19 (loose (room)) | 14 | 649-3246 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `rulesFor`, `foeScale`, `buildTitleRoom`, `map`, `damageEnemy`, `applyPlayerHurt`, `frame`, `{castGrapple, castRiposte}`, `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | `player`, `room`, `audio`, `opts`, `particles`, `buildStats`, `floatAt`, `input`, `areaId`, `hitstop`, `meta`, `oathId` +111 more |
| cluster-20 (loose (modal)) | 5 | 667-748 | `wellPact`, `shrineCd`, `modalMode`, `sanctuaryOptions`, `modalSelected` | - |
| cluster-21 (loose (frame)) | 5 | 278-3614 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs` | `scene`, `Game`, `forceGl`, `isWebGPU`, `camera`, `input`, `promptGlyph` |
| cluster-22 (loose (none)) | 135 | 196-2905 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `FOE_NAMES`, `ALL_AREA_IDS`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts`, `setup`, `scene`, `hemi`, `sun`, `heroFill` +115 more | `map`, `player`, `E2EState`, `oathId`, `modifiers`, `camera`, `particles`, `started`, `revives`, `projectToScreen`, `beginRun`, `loadoutPanel` |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 196 | 1 | 1 | - | - |
| `QUALITIES` | module | 197 | 1 | 1 | - | - |
| `BLOCKED_TEXT` | module | 198 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 199 | 1 | 1 | save | - |
| `FOE_NAMES` | module | 200-202 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 203 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 204 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 205 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 206 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 207 | 1 | 2 | modal | - |
| `NO_DAMAGE` | module | 208 | 1 | 1 | - | - |
| `GameOpts` | module | 210-213 | 4 | 1 | - | - |
| `E2EState` | module | 215-232 | 18 | 1 | room | - |
| `E2EHook` | module | 234-242 | 9 | 0 | - | - |
| `Game` | module | 244-276 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 278-3614 | 3337 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 279 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 280 | 1 | 0 | - | - |
| `weight` | createGame | 291 | 1 | 1 | - | pk-124-gale-aerie-reach.test.mjs, pk-124-gale-aerie-wave.test.mjs, pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-148-room-mechanics.test.mjs, pk-93-band-retune.test.mjs, pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 292 | 1 | 1 | - | - |
| `viewport` | createGame | 293 | 1 | 6 | - | pk-115-clock.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs |
| `renderer` | createGame | 294 | 1 | 4 | frame | pk-120-machine-class.test.mjs, pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 304 | 1 | 2 | frame | - |
| `backend` | createGame | 305 | 1 | 2 | - | pk-120-machine-class.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 308 | 1 | 16 | - | pk-124-roomwaves.test.mjs, pk-127-sanctum-adds.test.mjs, pk-128-store-versions.test.mjs, pk-129-readback.test.mjs, pk-131-sanctum-len.test.mjs, pk-132-meta-recover.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-139-build-stamp.test.mjs, pk-143-hud-overlap.test.mjs, pk-144-render-hw.test.mjs, pk-146-save-opts.test.mjs, pk-148-mechanics.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 310 | 1 | 14 | save | pk-146-save-opts.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 316-321 | 6 | 11 | save | - |
| `extra` | createGame | 322 | 1 | 12 | save | pk-124-roomwaves.test.mjs, pk-128-store-versions.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 328-333 | 6 | 8 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 334 | 1 | 1 | - | - |
| `opts` | createGame | 335-339 | 5 | 14 | - | pk-146-save-opts.test.mjs, pk-mod-projsim.test.mjs |
| `settings` | createGame | 340 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-map-series.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 347-353 | 7 | 1 | save | - |
| `setup` | createGame | 354 | 1 | 2 | - | pk-146-save-opts.test.mjs, pk-148-room-mechanics.test.mjs, pk-mod-storage.test.mjs |
| `oathId` | createGame | 355 | 1 | 11 | - | - |
| `modifiers` | createGame | 356 | 1 | 11 | - | pk-146-save-opts.test.mjs, pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 358 | 1 | 10 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 362 | 1 | 5 | - | pk-133-exit-indicator.test.mjs, pk-dress.test.mjs |
| `hemi` | createGame | 365 | 1 | 2 | - | - |
| `sun` | createGame | 368 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 379 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 383-389 | 7 | 2 | - | - |
| `ridge` | createGame | 390 | 1 | 1 | - | - |
| `moonMat` | createGame | 393-398 | 6 | 1 | - | - |
| `moon` | createGame | 399 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 402-409 | 8 | 2 | - | - |
| `mist` | createGame | 410 | 1 | 1 | - | - |
| `bank` | createGame | 415 | 1 | 16 | - | pk-148-room-mechanics.test.mjs, pk-d86-persistent-gear.test.mjs, pk-t111-systems.test.mjs |
| `particles` | createGame | 417 | 1 | 13 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 421 | 1 | 3 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 424 | 1 | 3 | - | - |
| `dusts` | createGame | 425 | 1 | 3 | - | - |
| `impacts` | createGame | 426 | 1 | 3 | - | - |
| `sparks` | createGame | 427 | 1 | 2 | - | - |
| `smokes` | createGame | 428 | 1 | 3 | - | - |
| `bolts` | createGame | 429 | 1 | 3 | - | pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 430 | 1 | 3 | - | - |
| `heals` | createGame | 431 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 432 | 1 | 2 | - | - |
| `bossRing` | createGame | 435 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 438 | 1 | 7 | - | pk-132-meta-recover.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs |
| `buildStats` | createGame | 439 | 1 | 17 | - | - |
| `playerRig` | createGame | 441-444 | 4 | 1 | - | - |
| `player` | createGame | 446 | 1 | 28 | - | pk-124-gale-aerie-reach.test.mjs, pk-131-sanctum-len.test.mjs, pk-132-meta-recover.test.mjs, pk-140-sanctum-phases.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 449 | 1 | 14 | - | pk-124-roomwaves.test.mjs, pk-139-build-stamp.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 452 | 1 | 2 | - | pk-146-save-opts.test.mjs, pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 456 | 1 | 30 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 461-466 | 6 | 1 | - | - |
| `dialogue` | createGame | 467-472 | 6 | 10 | save | pk-135-hud-caps.test.mjs, pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 473 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 474-476 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 477 | 1 | 2 | - | - |
| `shop` | createGame | 478-484 | 7 | 8 | - | pk-135-hud-caps.test.mjs, pk-143-hud-overlap.test.mjs, pk-c81-first-chapter.test.mjs, pk-d86-persistent-gear.test.mjs, pk-f43-chapel-markers.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 485 | 1 | 1 | - | - |
| `lastShopBuyAt` | createGame | 486 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 487 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 488 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 489-495 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 496-502 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 503-508 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 509 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 510 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 511 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 512 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 513 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 514-519 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 520 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 521-526 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 528 | 1 | 6 | - | - |
| `loreMarkers` | createGame | 529 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 530 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 531-538 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 545 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 546 | 1 | 3 | - | - |
| `dialogueJobs` | createGame | 547 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 548 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 549 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 550 | 1 | 1 | - | - |
| `activeScreen` | createGame | 551 | 1 | 6 | - | - |
| `raycaster` | createGame | 553 | 1 | 1 | - | - |
| `ndc` | createGame | 554 | 1 | 1 | - | - |
| `projVec` | createGame | 555 | 1 | 1 | - | - |
| `post` | createGame | 557 | 1 | 4 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 558 | 1 | 4 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 559 | 1 | 5 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 562 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 563 | 1 | 1 | - | - |
| `damagePalette` | createGame | 564-569 | 6 | 2 | - | - |
| `autoSave` | createGame | 570 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 571 | 1 | 1 | save | - |
| `minimap` | createGame | 574 | 1 | 1 | - | pk-143-hud-overlap.test.mjs, pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 575 | 1 | 4 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-map-series.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 584 | 1 | 2 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `chartDirty` | createGame | 590 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 591 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 592 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 593 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 594-595 | 2 | 1 | - | - |
| `applySettingsLive` | createGame | 596-616 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 618-631 | 14 | 3 | save | - |
| `currentSeed` | createGame | 641 | 1 | 4 | - | - |
| `rng` | createGame | 642 | 1 | 4 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `room` | createGame | 643 | 1 | 22 | room | pk-124-gale-aerie-reach.test.mjs, pk-124-gale-aerie-wave.test.mjs, pk-124-roomwaves.test.mjs, pk-131-sanctum-len.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-93-band-retune.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-map-series.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 644 | 1 | 17 | - | pk-148-room-mechanics.test.mjs, pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 645 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 646 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 647 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs |
| `roomRewardClaimed` | createGame | 648 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 649 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 650 | 1 | 5 | room | - |
| `killsCount` | createGame | 651 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 652 | 1 | 2 | - | - |
| `score` | createGame | 653 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 654 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 655-656 | 2 | 2 | save, room | - |
| `hallRng` | createGame | 657 | 1 | 2 | - | - |
| `combo` | createGame | 658 | 1 | 6 | - | - |
| `maxCombo` | createGame | 659 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 660 | 1 | 5 | - | - |
| `runElapsed` | createGame | 661 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 662 | 1 | 3 | - | - |
| `boon` | createGame | 663 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 664 | 1 | 4 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 665 | 1 | 4 | - | - |
| `curseName` | createGame | 666 | 1 | 4 | - | - |
| `wellPact` | createGame | 667 | 1 | 3 | modal | - |
| `riposteGauge` | createGame | 668 | 1 | 6 | - | - |
| `paused` | createGame | 669-670 | 2 | 13 | frame | - |
| `travelFade` | createGame | 671 | 1 | 2 | - | - |
| `coachStep` | createGame | 672 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 673 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 674 | 1 | 4 | - | - |
| `damageTaken` | createGame | 675 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 676 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 677 | 1 | 3 | - | - |
| `areaId` | createGame | 678 | 1 | 15 | room | pk-124-roomwaves.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 679 | 1 | 7 | - | - |
| `visited` | createGame | 680 | 1 | 8 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 681 | 1 | 9 | - | pk-124-roomwaves.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-sanctum-phases.test.mjs, pk-148-mechanics.test.mjs, pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-g85-find-once.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 682 | 1 | 12 | - | pk-148-room-mechanics.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-map-series.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 683 | 1 | 6 | - | pk-map-series.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 684 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 685 | 1 | 3 | - | - |
| `linkOpen` | createGame | 686 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 687 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 688 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 689 | 1 | 10 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 690 | 1 | 3 | - | - |
| `shrineCd` | createGame | 691 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 692 | 1 | 2 | - | - |
| `seenFoes` | createGame | 693 | 1 | 2 | - | - |
| `pendingTips` | createGame | 694 | 1 | 2 | - | - |
| `tipDelay` | createGame | 695 | 1 | 2 | - | - |
| `reachProblems` | createGame | 696 | 1 | 0 | - | - |
| `questShown` | createGame | 697 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 698 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 699 | 1 | 4 | - | - |
| `hitstop` | createGame | 700 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 701 | 1 | 5 | - | - |
| `trauma` | createGame | 702 | 1 | 3 | - | - |
| `acc` | createGame | 703 | 1 | 1 | - | - |
| `elapsed` | createGame | 704 | 1 | 9 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 705 | 1 | 1 | - | - |
| `runStats` | createGame | 706 | 1 | 11 | - | - |
| `runMods` | createGame | 707 | 1 | 6 | save | - |
| `damageFraction` | createGame | 708 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 709 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 710 | 1 | 3 | - | - |
| `endingRequested` | createGame | 711 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 712 | 1 | 3 | - | - |
| `endingReached` | createGame | 713 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 714 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 715 | 1 | 3 | - | - |
| `newAchievements` | createGame | 716 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 717 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 718 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 719 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 720 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 721 | 1 | 3 | - | - |
| `run` | createGame | 723-738 | 16 | 14 | save | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-129-readback.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-144-render-hw.test.mjs, pk-145-harness-clock.test.mjs, pk-146-save-opts.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-93-band-retune.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-runner.test.mjs, pk-map-series.test.mjs, pk-mod-audioport.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-perf-stats.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `arena` | createGame | 739 | 1 | 7 | - | pk-148-room-mechanics.test.mjs, pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-g85-find-once.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 740 | 1 | 2 | - | - |
| `arenaPending` | createGame | 741 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 742 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 743 | 1 | 2 | - | - |
| `modalMode` | createGame | 746 | 1 | 11 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 747 | 1 | 2 | modal | - |
| `modalSelected` | createGame | 748 | 1 | 2 | modal | - |
| `focus` | createGame | 750 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 751 | 1 | 3 | - | pk-129-readback.test.mjs, pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 753-761 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 762-768 | 7 | 3 | - | - |
| `codexView` | createGame | 769 | 1 | 2 | save | - |
| `codexTotals` | createGame | 770 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 771-778 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 779-790 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 791-804 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 806-826 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 828-836 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 838-843 | 6 | 3 | - | - |
| `floatAt` | createGame | 845-861 | 17 | 11 | - | - |
| `comboMult` | createGame | 863 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 865 | 1 | 5 | - | - |
| `runShardMult` | createGame | 866 | 1 | 4 | - | - |
| `gainShards` | createGame | 867-870 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 872-877 | 6 | 3 | - | - |
| `gainFocus` | createGame | 879-882 | 4 | 4 | - | - |
| `syncBuild` | createGame | 884-895 | 12 | 5 | room, frame | - |
| `rulesFor` | createGame | 897-907 | 11 | 1 | room | - |
| `foeScale` | createGame | 909-910 | 2 | 5 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 911 | 1 | 3 | - | - |
| `pushTags` | createGame | 913-928 | 16 | 7 | - | - |
| `noteCoach` | createGame | 930-935 | 6 | 4 | save | - |
| `addShake` | createGame | 937-939 | 3 | 5 | - | - |
| `applyQuality` | createGame | 941-955 | 15 | 1 | save, frame | - |
| `resetBursts` | createGame | 957-965 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 967-1008 | 42 | 1 | room | - |
| `questTarget` | createGame | 1010-1013 | 4 | 2 | - | - |
| `sideQuestAtMarker` | createGame | 1014-1016 | 3 | 1 | room | - |
| `paintChart` | createGame | 1018-1033 | 16 | 4 | room | - |
| `mapTravelEl` | createGame | 1036 | 1 | 1 | - | - |
| `mapTravelList` | createGame | 1037 | 1 | 1 | - | - |
| `mapStatusEl` | createGame | 1038 | 1 | 1 | - | - |
| `map` | createGame | 1040-1069 | 30 | 19 | room, modal | pk-115-clock.test.mjs, pk-124-gale-aerie-wave.test.mjs, pk-124-roomwaves.test.mjs, pk-127-sanctum-adds.test.mjs, pk-128-store-versions.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-140-sanctum-phases.test.mjs, pk-146-save-opts.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-93-band-retune.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f43-chapel-markers.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-m5-stats.test.mjs, pk-map-series.test.mjs, pk-map.test.mjs, pk-mix.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-projsim.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-scatter.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `setMapOpen` | createGame | 1070 | 1 | 5 | - | - |
| `merchantHere` | createGame | 1072 | 1 | 2 | room | - |
| `merchantBark` | createGame | 1074-1089 | 16 | 1 | room | - |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1091-1098 | 8 | 7 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `{openShop, buyFromMerchant}` | createGame | 1100-1122 | 23 | 2 | save, modal, frame | - |
| `{placeLorePages, collectLore}` | createGame | 1124-1129 | 6 | 2 | save, room | pk-hook.test.mjs, pk-wire.test.mjs |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1131-1161 | 31 | 3 | save, room, modal, frame | - |
| `talkToNpc` | createGame | 1163-1214 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1216-1242 | 27 | 4 | save, room, modal, frame | pk-g85-find-once.test.mjs, pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1244-1380 | 137 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1382-1398 | 17 | 1 | room | - |
| `finishRun` | createGame | 1400-1457 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 1459-1469 | 11 | 2 | frame | - |
| `beginRun` | createGame | 1471-1649 | 179 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 1651 | 1 | 4 | - | pk-148-room-mechanics.test.mjs, pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-map-series.test.mjs, pk-p50-room-dispose.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 1655-1661 | 7 | 2 | save | - |
| `requestStart` | createGame | 1662-1666 | 5 | 2 | - | - |
| `clearRun` | createGame | 1669-1672 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 1674-1715 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 1716 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 1717 | 1 | 1 | save | - |
| `writeRun` | createGame | 1718-1737 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 1739 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 1741-1750 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-map-series.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 1752 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 1754-1756 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 1763-1775 | 13 | 2 | room | pk-t111-systems.test.mjs |
| `{onAddWave, isWarded, showWard}` | createGame | 1777-1779 | 3 | 2 | room | - |
| `damageEnemy` | createGame | 1780-1928 | 149 | 2 | room | - |
| `handleEnemyDeath` | createGame | 1930-1986 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 1988-2042 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2044-2626 | 583 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 2628-2658 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 2660-2671 | 12 | 1 | - | - |
| `sync` | createGame | 2673-2871 | 199 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 2873-2878 | 6 | 1 | - | - |
| `openAchievements` | createGame | 2879-2882 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 2883-2893 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 2894-2903 | 10 | 0 | - | - |
| `lastMs` | createGame | 2905 | 1 | 2 | - | - |
| `frame` | createGame | 2906-3200 | 295 | 2 | room, modal, frame | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-127-sanctum-adds.test.mjs, pk-129-readback.test.mjs, pk-140-sanctum-phases.test.mjs, pk-145-harness-clock.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `{castGrapple, castRiposte}` | createGame | 3202-3218 | 17 | 1 | room, modal | pk-148-room-mechanics.test.mjs |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3220-3230 | 11 | 13 | save, frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3232-3246 | 15 | 3 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `abandon` | createGame | 3248-3267 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 3269-3309 | 41 | 1 | save, frame | - |
