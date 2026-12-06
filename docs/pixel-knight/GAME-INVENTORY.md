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
| `src/game.ts` lines | 3621 |
| `createGame` span | 280-3621 |
| **Total rows** | **291** |
| Card's figure | 238 |
| Difference from card | +53 |
| Module-level rows | 17 |
| Inside `createGame` | 274 |
| Kind `const` | 182 |
| Kind `function` | 1 |
| Kind `let` | 104 |
| Kind `type` | 4 |
| Mutable `let` | 104 |
| `const` function expressions (approximate regex) | 60 |
| Nested (4+ space) `const`/`let` lines, excluded | 225 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 412 |

The total is **291, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 104. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (252 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 103 strong components exceeded 30 rows and were split: one of 188 rows (lowest line 200) split 30 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 17 non-loose clusters, largest 19 rows (cap 30, met), and 184 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (45 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 200 | 1 |
| `SETTINGS_KEY` | module | 206 | 1 |
| `Game` | module | 246-278 | 33 |
| `save` | createGame | 312 | 1 |
| `saveCodex` | createGame | 318-323 | 6 |
| `extra` | createGame | 324 | 1 |
| `saveExtra` | createGame | 330-335 | 6 |
| `saveSettings` | createGame | 349-355 | 7 |
| `dialogue` | createGame | 469-474 | 6 |
| `autoSave` | createGame | 572 | 1 |
| `saveIndicator` | createGame | 573 | 1 |
| `settingsMenu` | createGame | 620-633 | 14 |
| `hallEntry` | createGame | 657-658 | 2 |
| `runMods` | createGame | 709 | 1 |
| `run` | createGame | 725-740 | 16 |
| `codexView` | createGame | 771 | 1 |
| `syncRunStats` | createGame | 773-780 | 8 |
| `checkAchievements` | createGame | 781-792 | 12 |
| `noteCoach` | createGame | 932-937 | 6 |
| `applyQuality` | createGame | 943-957 | 15 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1093-1100 | 8 |
| `{openShop, buyFromMerchant}` | createGame | 1102-1124 | 23 |
| `{placeLorePages, collectLore}` | createGame | 1126-1131 | 6 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1133-1163 | 31 |
| `talkToNpc` | createGame | 1165-1216 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1218-1244 | 27 |
| `enterArea` | createGame | 1246-1387 | 142 |
| `finishRun` | createGame | 1407-1464 | 58 |
| `beginRun` | createGame | 1478-1656 | 179 |
| `loadoutPanel` | createGame | 1662-1668 | 7 |
| `clearRun` | createGame | 1676-1679 | 4 |
| `snapshotRun` | createGame | 1681-1722 | 42 |
| `lastRunSave` | createGame | 1723 | 1 |
| `saveFailureShown` | createGame | 1724 | 1 |
| `writeRun` | createGame | 1725-1744 | 20 |
| `hasSavedRun` | createGame | 1746 | 1 |
| `continueRun` | createGame | 1748-1757 | 10 |
| `saveOnLeave` | createGame | 1761-1763 | 3 |
| `handleEnemyDeath` | createGame | 1937-1993 | 57 |
| `sim` | createGame | 2051-2633 | 583 |
| `sync` | createGame | 2680-2878 | 199 |
| `openAchievements` | createGame | 2886-2889 | 4 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3227-3237 | 11 |
| `abandon` | createGame | 3255-3274 | 20 |
| `presentEnding` | createGame | 3276-3316 | 41 |

### room (41 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 217-234 | 18 |
| `room` | createGame | 645 | 1 |
| `roomCleared` | createGame | 649 | 1 |
| `roomRewardClaimed` | createGame | 650 | 1 |
| `roomTookDamage` | createGame | 651 | 1 |
| `roomsClearedCount` | createGame | 652 | 1 |
| `hallEntry` | createGame | 657-658 | 2 |
| `noHitRooms` | createGame | 678 | 1 |
| `areaId` | createGame | 680 | 1 |
| `tickAudio` | createGame | 808-828 | 21 |
| `syncBuild` | createGame | 886-897 | 12 |
| `rulesFor` | createGame | 899-909 | 11 |
| `foeScale` | createGame | 911-912 | 2 |
| `buildTitleRoom` | createGame | 969-1010 | 42 |
| `sideQuestAtMarker` | createGame | 1016-1018 | 3 |
| `paintChart` | createGame | 1020-1035 | 16 |
| `map` | createGame | 1042-1071 | 30 |
| `merchantHere` | createGame | 1074 | 1 |
| `merchantBark` | createGame | 1076-1091 | 16 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1093-1100 | 8 |
| `{placeLorePages, collectLore}` | createGame | 1126-1131 | 6 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1133-1163 | 31 |
| `talkToNpc` | createGame | 1165-1216 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1218-1244 | 27 |
| `enterArea` | createGame | 1246-1387 | 142 |
| `tryRevive` | createGame | 1389-1405 | 17 |
| `finishRun` | createGame | 1407-1464 | 58 |
| `beginRun` | createGame | 1478-1656 | 179 |
| `snapshotRun` | createGame | 1681-1722 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 1770-1782 | 13 |
| `{onAddWave, isWarded, showWard}` | createGame | 1784-1786 | 3 |
| `damageEnemy` | createGame | 1787-1935 | 149 |
| `handleEnemyDeath` | createGame | 1937-1993 | 57 |
| `applyPlayerHurt` | createGame | 1995-2049 | 55 |
| `sim` | createGame | 2051-2633 | 583 |
| `aimPoint` | createGame | 2635-2665 | 31 |
| `sync` | createGame | 2680-2878 | 199 |
| `frame` | createGame | 2913-3207 | 295 |
| `{castGrapple, castRiposte}` | createGame | 3209-3225 | 17 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3239-3253 | 15 |
| `abandon` | createGame | 3255-3274 | 20 |

### modal (20 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 209 | 1 |
| `Game` | module | 246-278 | 33 |
| `wellPact` | createGame | 669 | 1 |
| `shrineCd` | createGame | 693 | 1 |
| `modalMode` | createGame | 748 | 1 |
| `sanctuaryOptions` | createGame | 749 | 1 |
| `modalSelected` | createGame | 750 | 1 |
| `map` | createGame | 1042-1071 | 30 |
| `{openShop, buyFromMerchant}` | createGame | 1102-1124 | 23 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1133-1163 | 31 |
| `talkToNpc` | createGame | 1165-1216 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1218-1244 | 27 |
| `enterArea` | createGame | 1246-1387 | 142 |
| `beginRun` | createGame | 1478-1656 | 179 |
| `sim` | createGame | 2051-2633 | 583 |
| `sync` | createGame | 2680-2878 | 199 |
| `frame` | createGame | 2913-3207 | 295 |
| `{castGrapple, castRiposte}` | createGame | 3209-3225 | 17 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3239-3253 | 15 |
| `abandon` | createGame | 3255-3274 | 20 |

### frame (28 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 246-278 | 33 |
| `createGame` | module | 280-3621 | 3342 |
| `renderer` | createGame | 296 | 1 |
| `isWebGPU` | createGame | 306 | 1 |
| `particles` | createGame | 419 | 1 |
| `post` | createGame | 559 | 1 |
| `paused` | createGame | 671-672 | 2 |
| `syncRunStats` | createGame | 773-780 | 8 |
| `checkAchievements` | createGame | 781-792 | 12 |
| `journalData` | createGame | 793-806 | 14 |
| `tickAudio` | createGame | 808-828 | 21 |
| `syncBuild` | createGame | 886-897 | 12 |
| `applyQuality` | createGame | 943-957 | 15 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1093-1100 | 8 |
| `{openShop, buyFromMerchant}` | createGame | 1102-1124 | 23 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1133-1163 | 31 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1218-1244 | 27 |
| `finishRun` | createGame | 1407-1464 | 58 |
| `coachGlyphs` | createGame | 1466-1476 | 11 |
| `beginRun` | createGame | 1478-1656 | 179 |
| `applyPlayerHurt` | createGame | 1995-2049 | 55 |
| `sim` | createGame | 2051-2633 | 583 |
| `aimPoint` | createGame | 2635-2665 | 31 |
| `sync` | createGame | 2680-2878 | 199 |
| `frame` | createGame | 2913-3207 | 295 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3227-3237 | 11 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3239-3253 | 15 |
| `presentEnding` | createGame | 3276-3316 | 41 |

## Clusters

22 clusters (17 non-loose, 5 loose); largest cluster 136 rows (largest non-loose 19); 291 of 291 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 11 | 200-2889 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `runMods`, `trackScreen`, `codexView`, `healAmount`, `openJournal`, `openAchievements` | `audio`, `journal`, `shop`, `meta`, `journalData`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-02 (settings-*) | 18 | 206-2910 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `journal`, `shopCloseGuard`, `shop`, `applySettingsLive`, `settingsMenu`, `started`, `runOver`, `paused`, `mapOpen`, `promptGlyph`, `continueRun`, `saveOnLeave`, `openSettingsMenu`, `openMapFromPause` | `audio`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}`, `input`, `dialogue`, `setMapOpen`, `opts`, `player`, `damageNumbers`, `damagePalette`, `run`, `{openShop, buyFromMerchant}`, `beginRun` +2 more |
| cluster-03 (fog-*) | 2 | 207-577 | `FOG_KEY`, `fog` | `map` |
| cluster-04 (marker-*) | 2 | 208-586 | `MARKER_KEY`, `markers` | `map` |
| cluster-05 (checkpoint-*) | 4 | 209-1405 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `run`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 19 | 217-2665 | `E2EState`, `npcMarkers`, `loreMarkers`, `room`, `roomCleared`, `roomRewardClaimed`, `entryDir`, `elapsed`, `runStats`, `arena`, `journalData`, `merchantBark`, `{placeLorePages, collectLore}`, `lastRunSave`, `saveFailureShown`, `writeRun`, `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}`, `{onAddWave, isWarded, showWard}`, `aimPoint` | `audio`, `run`, `saveCodex`, `player`, `input`, `verbs`, `FAILED_TEXT`, `FOE_NAMES`, `meta`, `saveExtra`, `scene`, `camera` +18 more |
| cluster-07 (camera-*) | 4 | 295-838 | `viewport`, `camera`, `minimap`, `projectToScreen` | `projVec` |
| cluster-08 (backend-*) | 2 | 306-307 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (last-*) | 13 | 324-1074 | `extra`, `saveExtra`, `chartDirty`, `lastChartArea`, `lastChartCount`, `lastChartTarget`, `lastChartHop`, `runShards`, `areaId`, `gainShards`, `sideQuestAtMarker`, `paintChart`, `merchantHere` | `ALL_AREA_IDS`, `input`, `audio`, `visited`, `verbs`, `shortcuts`, `questTarget`, `map` |
| cluster-10 (run-*) | 10 | 357-884 | `oathId`, `modifiers`, `ownedRelics`, `buildStats`, `player`, `riposteGauge`, `silenceT`, `runScoreMult`, `runShardMult`, `gainFocus` | `setup`, `meta`, `playerRig`, `FOCUS_MAX` |
| cluster-11 (dialogue-*) | 4 | 550-763 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-12 (apply-*) | 3 | 560-957 | `grade`, `quality`, `applyQuality` | `opts`, `renderer`, `sun`, `particles`, `post`, `map`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-13 (current-*) | 2 | 643-644 | `currentSeed`, `rng` | - |
| cluster-14 (quest-*) | 2 | 648-1015 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-15 (combo-*) | 7 | 655-879 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-16 (coach-*) | 2 | 674-937 | `coachStep`, `noteCoach` | - |
| cluster-17 (add-*) | 2 | 704-941 | `trauma`, `addShake` | - |
| cluster-18 (loose (save)) | 24 | 246-3316 | `Game`, `autoSave`, `saveIndicator`, `run`, `syncRunStats`, `checkAchievements`, `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}`, `{openShop, buyFromMerchant}`, `{tickQuest, addStoryToRoom, questGlyphs}`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun`, `loadoutPanel`, `clearRun`, `snapshotRun`, `hasSavedRun`, `handleEnemyDeath`, `sim` +4 more | `player`, `runOver`, `audio`, `room`, `saveCodex`, `meta`, `save`, `buildStats`, `started`, `areaId`, `modalMode`, `extra` +199 more |
| cluster-19 (loose (room)) | 14 | 651-3253 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `rulesFor`, `foeScale`, `buildTitleRoom`, `map`, `damageEnemy`, `applyPlayerHurt`, `frame`, `{castGrapple, castRiposte}`, `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | `player`, `room`, `audio`, `opts`, `particles`, `buildStats`, `floatAt`, `input`, `areaId`, `hitstop`, `meta`, `oathId` +111 more |
| cluster-20 (loose (modal)) | 5 | 669-750 | `wellPact`, `shrineCd`, `modalMode`, `sanctuaryOptions`, `modalSelected` | - |
| cluster-21 (loose (frame)) | 5 | 280-3621 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs` | `scene`, `Game`, `forceGl`, `isWebGPU`, `camera`, `input`, `promptGlyph` |
| cluster-22 (loose (none)) | 136 | 197-2912 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts`, `setup`, `scene`, `hemi`, `sun` +116 more | `map`, `player`, `E2EState`, `oathId`, `modifiers`, `camera`, `particles`, `started`, `revives`, `projectToScreen`, `beginRun`, `loadoutPanel` |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 197 | 1 | 1 | - | - |
| `QUALITIES` | module | 198 | 1 | 1 | - | - |
| `BLOCKED_TEXT` | module | 199 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 200 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 201 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 202-204 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 205 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 206 | 1 | 1 | save | pk-hook4.test.mjs |
| `FOG_KEY` | module | 207 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 208 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 209 | 1 | 2 | modal | - |
| `NO_DAMAGE` | module | 210 | 1 | 1 | - | - |
| `GameOpts` | module | 212-215 | 4 | 1 | - | - |
| `E2EState` | module | 217-234 | 18 | 1 | room | - |
| `E2EHook` | module | 236-244 | 9 | 0 | - | - |
| `Game` | module | 246-278 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 280-3621 | 3342 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 281 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 282 | 1 | 0 | - | - |
| `weight` | createGame | 293 | 1 | 1 | - | pk-124-gale-aerie-reach.test.mjs, pk-124-gale-aerie-wave.test.mjs, pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-148-room-mechanics.test.mjs, pk-93-band-retune.test.mjs, pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-mod-audioport-default.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 294 | 1 | 1 | - | - |
| `viewport` | createGame | 295 | 1 | 6 | - | pk-115-clock.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs |
| `renderer` | createGame | 296 | 1 | 4 | frame | pk-120-machine-class.test.mjs, pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 306 | 1 | 2 | frame | - |
| `backend` | createGame | 307 | 1 | 2 | - | pk-120-machine-class.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 310 | 1 | 16 | - | pk-124-roomwaves.test.mjs, pk-127-sanctum-adds.test.mjs, pk-128-store-versions.test.mjs, pk-129-readback.test.mjs, pk-131-sanctum-len.test.mjs, pk-132-meta-recover.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-139-build-stamp.test.mjs, pk-143-hud-overlap.test.mjs, pk-144-render-hw.test.mjs, pk-146-save-opts.test.mjs, pk-148-mechanics.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-fight-targets.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-phase-panel.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 312 | 1 | 14 | save | pk-146-save-opts.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 318-323 | 6 | 11 | save | - |
| `extra` | createGame | 324 | 1 | 12 | save | pk-124-roomwaves.test.mjs, pk-128-store-versions.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 330-335 | 6 | 8 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 336 | 1 | 1 | - | - |
| `opts` | createGame | 337-341 | 5 | 14 | - | pk-146-save-opts.test.mjs, pk-mod-projsim.test.mjs |
| `settings` | createGame | 342 | 1 | 10 | - | pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 349-355 | 7 | 1 | save | - |
| `setup` | createGame | 356 | 1 | 2 | - | pk-146-save-opts.test.mjs, pk-148-room-mechanics.test.mjs, pk-mod-storage.test.mjs |
| `oathId` | createGame | 357 | 1 | 11 | - | - |
| `modifiers` | createGame | 358 | 1 | 11 | - | pk-146-save-opts.test.mjs, pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 360 | 1 | 10 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 364 | 1 | 5 | - | pk-133-exit-indicator.test.mjs, pk-dress.test.mjs |
| `hemi` | createGame | 367 | 1 | 2 | - | - |
| `sun` | createGame | 370 | 1 | 4 | - | pk-areas-table.test.mjs |
| `heroFill` | createGame | 381 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 385-391 | 7 | 2 | - | - |
| `ridge` | createGame | 392 | 1 | 1 | - | - |
| `moonMat` | createGame | 395-400 | 6 | 1 | - | - |
| `moon` | createGame | 401 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 404-411 | 8 | 2 | - | - |
| `mist` | createGame | 412 | 1 | 1 | - | - |
| `bank` | createGame | 417 | 1 | 16 | - | pk-148-room-mechanics.test.mjs, pk-d86-persistent-gear.test.mjs, pk-t111-systems.test.mjs |
| `particles` | createGame | 419 | 1 | 13 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 423 | 1 | 3 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 426 | 1 | 3 | - | - |
| `dusts` | createGame | 427 | 1 | 3 | - | - |
| `impacts` | createGame | 428 | 1 | 3 | - | - |
| `sparks` | createGame | 429 | 1 | 2 | - | - |
| `smokes` | createGame | 430 | 1 | 3 | - | - |
| `bolts` | createGame | 431 | 1 | 3 | - | pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 432 | 1 | 3 | - | - |
| `heals` | createGame | 433 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 434 | 1 | 2 | - | - |
| `bossRing` | createGame | 437 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 440 | 1 | 7 | - | pk-132-meta-recover.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs |
| `buildStats` | createGame | 441 | 1 | 17 | - | - |
| `playerRig` | createGame | 443-446 | 4 | 1 | - | - |
| `player` | createGame | 448 | 1 | 28 | - | pk-124-gale-aerie-reach.test.mjs, pk-131-sanctum-len.test.mjs, pk-132-meta-recover.test.mjs, pk-140-sanctum-phases.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-audioport-default.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-phase-panel.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 451 | 1 | 14 | - | pk-124-roomwaves.test.mjs, pk-139-build-stamp.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-combat-weight.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 454 | 1 | 2 | - | pk-146-save-opts.test.mjs, pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 458 | 1 | 30 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport-default.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 463-468 | 6 | 1 | - | - |
| `dialogue` | createGame | 469-474 | 6 | 10 | save | pk-135-hud-caps.test.mjs, pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 475 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 476-478 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 479 | 1 | 2 | - | - |
| `shop` | createGame | 480-486 | 7 | 8 | - | pk-135-hud-caps.test.mjs, pk-143-hud-overlap.test.mjs, pk-c81-first-chapter.test.mjs, pk-d86-persistent-gear.test.mjs, pk-f43-chapel-markers.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 487 | 1 | 1 | - | - |
| `lastShopBuyAt` | createGame | 488 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 489 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 490 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 491-497 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 498-504 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 505-510 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 511 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 512 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 513 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 514 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 515 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 516-521 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 522 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 523-528 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 530 | 1 | 6 | - | - |
| `loreMarkers` | createGame | 531 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 532 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 533-540 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 547 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 548 | 1 | 3 | - | - |
| `dialogueJobs` | createGame | 549 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 550 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 551 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 552 | 1 | 1 | - | - |
| `activeScreen` | createGame | 553 | 1 | 6 | - | - |
| `raycaster` | createGame | 555 | 1 | 1 | - | - |
| `ndc` | createGame | 556 | 1 | 1 | - | - |
| `projVec` | createGame | 557 | 1 | 1 | - | - |
| `post` | createGame | 559 | 1 | 4 | frame | pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 560 | 1 | 4 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 561 | 1 | 5 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 564 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 565 | 1 | 1 | - | - |
| `damagePalette` | createGame | 566-571 | 6 | 2 | - | - |
| `autoSave` | createGame | 572 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 573 | 1 | 1 | save | - |
| `minimap` | createGame | 576 | 1 | 1 | - | pk-143-hud-overlap.test.mjs, pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 577 | 1 | 4 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 586 | 1 | 2 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `chartDirty` | createGame | 592 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 593 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 594 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 595 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 596-597 | 2 | 1 | - | - |
| `applySettingsLive` | createGame | 598-618 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 620-633 | 14 | 3 | save | - |
| `currentSeed` | createGame | 643 | 1 | 4 | - | - |
| `rng` | createGame | 644 | 1 | 4 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `room` | createGame | 645 | 1 | 22 | room | pk-124-gale-aerie-reach.test.mjs, pk-124-gale-aerie-wave.test.mjs, pk-124-roomwaves.test.mjs, pk-131-sanctum-len.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-93-band-retune.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-fight-targets.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-mod-audioport-default.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-phase-panel.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 646 | 1 | 17 | - | pk-148-room-mechanics.test.mjs, pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 647 | 1 | 16 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 648 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 649 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs |
| `roomRewardClaimed` | createGame | 650 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 651 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 652 | 1 | 5 | room | - |
| `killsCount` | createGame | 653 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 654 | 1 | 2 | - | - |
| `score` | createGame | 655 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 656 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 657-658 | 2 | 2 | save, room | - |
| `hallRng` | createGame | 659 | 1 | 2 | - | - |
| `combo` | createGame | 660 | 1 | 6 | - | - |
| `maxCombo` | createGame | 661 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 662 | 1 | 5 | - | - |
| `runElapsed` | createGame | 663 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 664 | 1 | 3 | - | - |
| `boon` | createGame | 665 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 666 | 1 | 4 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 667 | 1 | 4 | - | - |
| `curseName` | createGame | 668 | 1 | 4 | - | - |
| `wellPact` | createGame | 669 | 1 | 3 | modal | - |
| `riposteGauge` | createGame | 670 | 1 | 6 | - | - |
| `paused` | createGame | 671-672 | 2 | 13 | frame | pk-mod-audioport-default.test.mjs |
| `travelFade` | createGame | 673 | 1 | 2 | - | - |
| `coachStep` | createGame | 674 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 675 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 676 | 1 | 4 | - | - |
| `damageTaken` | createGame | 677 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 678 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 679 | 1 | 3 | - | - |
| `areaId` | createGame | 680 | 1 | 15 | room | pk-124-roomwaves.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 681 | 1 | 7 | - | - |
| `visited` | createGame | 682 | 1 | 8 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 683 | 1 | 9 | - | pk-124-roomwaves.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-sanctum-phases.test.mjs, pk-148-mechanics.test.mjs, pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-g85-find-once.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 684 | 1 | 12 | - | pk-148-room-mechanics.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 685 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 686 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 687 | 1 | 3 | - | - |
| `linkOpen` | createGame | 688 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 689 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 690 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 691 | 1 | 10 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 692 | 1 | 3 | - | - |
| `shrineCd` | createGame | 693 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 694 | 1 | 2 | - | - |
| `seenFoes` | createGame | 695 | 1 | 2 | - | - |
| `pendingTips` | createGame | 696 | 1 | 2 | - | - |
| `tipDelay` | createGame | 697 | 1 | 2 | - | - |
| `reachProblems` | createGame | 698 | 1 | 0 | - | - |
| `questShown` | createGame | 699 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 700 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 701 | 1 | 4 | - | - |
| `hitstop` | createGame | 702 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 703 | 1 | 5 | - | - |
| `trauma` | createGame | 704 | 1 | 3 | - | - |
| `acc` | createGame | 705 | 1 | 1 | - | - |
| `elapsed` | createGame | 706 | 1 | 9 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 707 | 1 | 1 | - | - |
| `runStats` | createGame | 708 | 1 | 11 | - | - |
| `runMods` | createGame | 709 | 1 | 6 | save | - |
| `damageFraction` | createGame | 710 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 711 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 712 | 1 | 3 | - | - |
| `endingRequested` | createGame | 713 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 714 | 1 | 3 | - | - |
| `endingReached` | createGame | 715 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 716 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 717 | 1 | 3 | - | - |
| `newAchievements` | createGame | 718 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 719 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 720 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 721 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 722 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 723 | 1 | 3 | - | - |
| `run` | createGame | 725-740 | 16 | 14 | save | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-129-readback.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-144-render-hw.test.mjs, pk-145-harness-clock.test.mjs, pk-146-save-opts.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-93-band-retune.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-runner.test.mjs, pk-mod-audioport-default.test.mjs, pk-mod-audioport.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-perf-stats.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `arena` | createGame | 741 | 1 | 7 | - | pk-148-room-mechanics.test.mjs, pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-g85-find-once.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 742 | 1 | 2 | - | - |
| `arenaPending` | createGame | 743 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 744 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 745 | 1 | 2 | - | - |
| `modalMode` | createGame | 748 | 1 | 11 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 749 | 1 | 2 | modal | - |
| `modalSelected` | createGame | 750 | 1 | 2 | modal | - |
| `focus` | createGame | 752 | 1 | 5 | - | pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 753 | 1 | 3 | - | pk-129-readback.test.mjs, pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 755-763 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 764-770 | 7 | 3 | - | - |
| `codexView` | createGame | 771 | 1 | 2 | save | - |
| `codexTotals` | createGame | 772 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 773-780 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 781-792 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 793-806 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 808-828 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 830-838 | 9 | 5 | - | - |
| `promptGlyph` | createGame | 840-845 | 6 | 3 | - | - |
| `floatAt` | createGame | 847-863 | 17 | 11 | - | - |
| `comboMult` | createGame | 865 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 867 | 1 | 5 | - | - |
| `runShardMult` | createGame | 868 | 1 | 4 | - | - |
| `gainShards` | createGame | 869-872 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 874-879 | 6 | 3 | - | - |
| `gainFocus` | createGame | 881-884 | 4 | 4 | - | - |
| `syncBuild` | createGame | 886-897 | 12 | 5 | room, frame | - |
| `rulesFor` | createGame | 899-909 | 11 | 1 | room | - |
| `foeScale` | createGame | 911-912 | 2 | 5 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 913 | 1 | 3 | - | - |
| `pushTags` | createGame | 915-930 | 16 | 7 | - | - |
| `noteCoach` | createGame | 932-937 | 6 | 4 | save | - |
| `addShake` | createGame | 939-941 | 3 | 5 | - | - |
| `applyQuality` | createGame | 943-957 | 15 | 1 | save, frame | - |
| `resetBursts` | createGame | 959-967 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 969-1010 | 42 | 1 | room | - |
| `questTarget` | createGame | 1012-1015 | 4 | 2 | - | - |
| `sideQuestAtMarker` | createGame | 1016-1018 | 3 | 1 | room | - |
| `paintChart` | createGame | 1020-1035 | 16 | 4 | room | - |
| `mapTravelEl` | createGame | 1038 | 1 | 1 | - | - |
| `mapTravelList` | createGame | 1039 | 1 | 1 | - | - |
| `mapStatusEl` | createGame | 1040 | 1 | 1 | - | - |
| `map` | createGame | 1042-1071 | 30 | 20 | room, modal | pk-115-clock.test.mjs, pk-124-gale-aerie-wave.test.mjs, pk-124-roomwaves.test.mjs, pk-127-sanctum-adds.test.mjs, pk-128-store-versions.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-140-sanctum-phases.test.mjs, pk-146-save-opts.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-93-band-retune.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f43-chapel-markers.test.mjs, pk-fight-targets.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-m5-stats.test.mjs, pk-map.test.mjs, pk-mix.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-projsim.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-phase-panel.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-scatter.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `setMapOpen` | createGame | 1072 | 1 | 5 | - | - |
| `merchantHere` | createGame | 1074 | 1 | 2 | room | - |
| `merchantBark` | createGame | 1076-1091 | 16 | 1 | room | - |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1093-1100 | 8 | 7 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `{openShop, buyFromMerchant}` | createGame | 1102-1124 | 23 | 2 | save, modal, frame | - |
| `{placeLorePages, collectLore}` | createGame | 1126-1131 | 6 | 2 | save, room | pk-hook.test.mjs, pk-mod-audioport-default.test.mjs, pk-wire.test.mjs |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1133-1163 | 31 | 3 | save, room, modal, frame | - |
| `talkToNpc` | createGame | 1165-1216 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1218-1244 | 27 | 4 | save, room, modal, frame | pk-g85-find-once.test.mjs, pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1246-1387 | 142 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1389-1405 | 17 | 1 | room | - |
| `finishRun` | createGame | 1407-1464 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 1466-1476 | 11 | 2 | frame | - |
| `beginRun` | createGame | 1478-1656 | 179 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 1658 | 1 | 4 | - | pk-148-room-mechanics.test.mjs, pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-phase-panel.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 1662-1668 | 7 | 2 | save | - |
| `requestStart` | createGame | 1669-1673 | 5 | 2 | - | - |
| `clearRun` | createGame | 1676-1679 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 1681-1722 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 1723 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 1724 | 1 | 1 | save | - |
| `writeRun` | createGame | 1725-1744 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 1746 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 1748-1757 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 1759 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 1761-1763 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 1770-1782 | 13 | 2 | room | pk-t111-systems.test.mjs |
| `{onAddWave, isWarded, showWard}` | createGame | 1784-1786 | 3 | 2 | room | - |
| `damageEnemy` | createGame | 1787-1935 | 149 | 2 | room | - |
| `handleEnemyDeath` | createGame | 1937-1993 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 1995-2049 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2051-2633 | 583 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 2635-2665 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 2667-2678 | 12 | 1 | - | - |
| `sync` | createGame | 2680-2878 | 199 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 2880-2885 | 6 | 1 | - | - |
| `openAchievements` | createGame | 2886-2889 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 2890-2900 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 2901-2910 | 10 | 0 | - | - |
| `lastMs` | createGame | 2912 | 1 | 2 | - | - |
| `frame` | createGame | 2913-3207 | 295 | 2 | room, modal, frame | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-127-sanctum-adds.test.mjs, pk-129-readback.test.mjs, pk-140-sanctum-phases.test.mjs, pk-145-harness-clock.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `{castGrapple, castRiposte}` | createGame | 3209-3225 | 17 | 1 | room, modal | pk-148-room-mechanics.test.mjs |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3227-3237 | 11 | 13 | save, frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3239-3253 | 15 | 3 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `abandon` | createGame | 3255-3274 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 3276-3316 | 41 | 1 | save, frame | - |
