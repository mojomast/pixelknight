# game.ts inventory

Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).

## Scope

This inventory scans `src/game.ts` only; the 17 modules moved out of it into `src/systems/` are intentionally not inventoried, and are listed here so the map does not shrink silently.

| Not scanned | Lines | Top-level declarations |
|---|---|---|
| `src/systems/api-setters.ts` | 201 | 2 |
| `src/systems/arena.ts` | 185 | 3 |
| `src/systems/blocks.ts` | 138 | 2 |
| `src/systems/bosswave.ts` | 67 | 2 |
| `src/systems/camera-rig.ts` | 123 | 4 |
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
| `src/game.ts` lines | 3612 |
| `createGame` span | 281-3612 |
| **Total rows** | **292** |
| Card's figure | 238 |
| Difference from card | +54 |
| Module-level rows | 17 |
| Inside `createGame` | 275 |
| Kind `const` | 183 |
| Kind `function` | 1 |
| Kind `let` | 104 |
| Kind `type` | 4 |
| Mutable `let` | 104 |
| `const` function expressions (approximate regex) | 60 |
| Nested (4+ space) `const`/`let` lines, excluded | 218 |
| Non-blank `createGame` lines outside any row (statements, listeners) | 412 |

The total is **292, not 238**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 `let`); this inventory's `let` count is 104. Differences come from the counting rule (two-space only here), not from changed source.

## Derivation

Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other `src/` modules (253 imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as `edges`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same `let` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared `let`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to 30 rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most 30 rows. 1 of 103 strong components exceeded 30 rows and were split: one of 189 rows (lowest line 201) split 31 times. Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of `loose` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and `loose (none)` for rows with no tag. Result: 17 non-loose clusters, largest 19 rows (cap 30, met), and 185 rows in loose clusters. Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled `<most frequent leading identifier token of members>-*` (camelCase/snake split, ties alphabetical), with the lowest line number appended (`-*@line`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.

Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.

## Hard boundaries

### save (46 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `FAILED_TEXT` | module | 201 | 1 |
| `SETTINGS_KEY` | module | 207 | 1 |
| `Game` | module | 247-279 | 33 |
| `save` | createGame | 313 | 1 |
| `saveCodex` | createGame | 319-324 | 6 |
| `extra` | createGame | 325 | 1 |
| `saveExtra` | createGame | 331-336 | 6 |
| `saveSettings` | createGame | 350-356 | 7 |
| `dialogue` | createGame | 470-475 | 6 |
| `autoSave` | createGame | 573 | 1 |
| `saveIndicator` | createGame | 574 | 1 |
| `settingsMenu` | createGame | 621-634 | 14 |
| `hallEntry` | createGame | 658-659 | 2 |
| `runMods` | createGame | 710 | 1 |
| `run` | createGame | 726-741 | 16 |
| `codexView` | createGame | 772 | 1 |
| `syncRunStats` | createGame | 774-781 | 8 |
| `checkAchievements` | createGame | 782-793 | 12 |
| `cameraRig` | createGame | 840-842 | 3 |
| `noteCoach` | createGame | 936-941 | 6 |
| `applyQuality` | createGame | 947-961 | 15 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1097-1104 | 8 |
| `{openShop, buyFromMerchant}` | createGame | 1106-1128 | 23 |
| `{placeLorePages, collectLore}` | createGame | 1130-1135 | 6 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1137-1167 | 31 |
| `talkToNpc` | createGame | 1169-1220 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1222-1248 | 27 |
| `enterArea` | createGame | 1250-1391 | 142 |
| `finishRun` | createGame | 1411-1468 | 58 |
| `beginRun` | createGame | 1482-1660 | 179 |
| `loadoutPanel` | createGame | 1666-1672 | 7 |
| `clearRun` | createGame | 1680-1683 | 4 |
| `snapshotRun` | createGame | 1685-1726 | 42 |
| `lastRunSave` | createGame | 1727 | 1 |
| `saveFailureShown` | createGame | 1728 | 1 |
| `writeRun` | createGame | 1729-1748 | 20 |
| `hasSavedRun` | createGame | 1750 | 1 |
| `continueRun` | createGame | 1752-1761 | 10 |
| `saveOnLeave` | createGame | 1765-1767 | 3 |
| `handleEnemyDeath` | createGame | 1941-1997 | 57 |
| `sim` | createGame | 2055-2637 | 583 |
| `sync` | createGame | 2684-2867 | 184 |
| `openAchievements` | createGame | 2875-2878 | 4 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3218-3228 | 11 |
| `abandon` | createGame | 3246-3265 | 20 |
| `presentEnding` | createGame | 3267-3307 | 41 |

### room (42 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `E2EState` | module | 218-235 | 18 |
| `room` | createGame | 646 | 1 |
| `roomCleared` | createGame | 650 | 1 |
| `roomRewardClaimed` | createGame | 651 | 1 |
| `roomTookDamage` | createGame | 652 | 1 |
| `roomsClearedCount` | createGame | 653 | 1 |
| `hallEntry` | createGame | 658-659 | 2 |
| `noHitRooms` | createGame | 679 | 1 |
| `areaId` | createGame | 681 | 1 |
| `tickAudio` | createGame | 809-829 | 21 |
| `cameraRig` | createGame | 840-842 | 3 |
| `syncBuild` | createGame | 890-901 | 12 |
| `rulesFor` | createGame | 903-913 | 11 |
| `foeScale` | createGame | 915-916 | 2 |
| `buildTitleRoom` | createGame | 973-1014 | 42 |
| `sideQuestAtMarker` | createGame | 1020-1022 | 3 |
| `paintChart` | createGame | 1024-1039 | 16 |
| `map` | createGame | 1046-1075 | 30 |
| `merchantHere` | createGame | 1078 | 1 |
| `merchantBark` | createGame | 1080-1095 | 16 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1097-1104 | 8 |
| `{placeLorePages, collectLore}` | createGame | 1130-1135 | 6 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1137-1167 | 31 |
| `talkToNpc` | createGame | 1169-1220 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1222-1248 | 27 |
| `enterArea` | createGame | 1250-1391 | 142 |
| `tryRevive` | createGame | 1393-1409 | 17 |
| `finishRun` | createGame | 1411-1468 | 58 |
| `beginRun` | createGame | 1482-1660 | 179 |
| `snapshotRun` | createGame | 1685-1726 | 42 |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 1774-1786 | 13 |
| `{onAddWave, isWarded, showWard}` | createGame | 1788-1790 | 3 |
| `damageEnemy` | createGame | 1791-1939 | 149 |
| `handleEnemyDeath` | createGame | 1941-1997 | 57 |
| `applyPlayerHurt` | createGame | 1999-2053 | 55 |
| `sim` | createGame | 2055-2637 | 583 |
| `aimPoint` | createGame | 2639-2669 | 31 |
| `sync` | createGame | 2684-2867 | 184 |
| `frame` | createGame | 2902-3198 | 297 |
| `{castGrapple, castRiposte}` | createGame | 3200-3216 | 17 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3230-3244 | 15 |
| `abandon` | createGame | 3246-3265 | 20 |

### modal (20 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `SHRINE_REVIVES` | module | 210 | 1 |
| `Game` | module | 247-279 | 33 |
| `wellPact` | createGame | 670 | 1 |
| `shrineCd` | createGame | 694 | 1 |
| `modalMode` | createGame | 749 | 1 |
| `sanctuaryOptions` | createGame | 750 | 1 |
| `modalSelected` | createGame | 751 | 1 |
| `map` | createGame | 1046-1075 | 30 |
| `{openShop, buyFromMerchant}` | createGame | 1106-1128 | 23 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1137-1167 | 31 |
| `talkToNpc` | createGame | 1169-1220 | 52 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1222-1248 | 27 |
| `enterArea` | createGame | 1250-1391 | 142 |
| `beginRun` | createGame | 1482-1660 | 179 |
| `sim` | createGame | 2055-2637 | 583 |
| `sync` | createGame | 2684-2867 | 184 |
| `frame` | createGame | 2902-3198 | 297 |
| `{castGrapple, castRiposte}` | createGame | 3200-3216 | 17 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3230-3244 | 15 |
| `abandon` | createGame | 3246-3265 | 20 |

### frame (28 rows)

| Name | Scope | Lines | LOC |
|---|---|---|---|
| `Game` | module | 247-279 | 33 |
| `createGame` | module | 281-3612 | 3332 |
| `renderer` | createGame | 297 | 1 |
| `isWebGPU` | createGame | 307 | 1 |
| `particles` | createGame | 420 | 1 |
| `post` | createGame | 560 | 1 |
| `paused` | createGame | 672-673 | 2 |
| `syncRunStats` | createGame | 774-781 | 8 |
| `checkAchievements` | createGame | 782-793 | 12 |
| `journalData` | createGame | 794-807 | 14 |
| `tickAudio` | createGame | 809-829 | 21 |
| `syncBuild` | createGame | 890-901 | 12 |
| `applyQuality` | createGame | 947-961 | 15 |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1097-1104 | 8 |
| `{openShop, buyFromMerchant}` | createGame | 1106-1128 | 23 |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1137-1167 | 31 |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1222-1248 | 27 |
| `finishRun` | createGame | 1411-1468 | 58 |
| `coachGlyphs` | createGame | 1470-1480 | 11 |
| `beginRun` | createGame | 1482-1660 | 179 |
| `applyPlayerHurt` | createGame | 1999-2053 | 55 |
| `sim` | createGame | 2055-2637 | 583 |
| `aimPoint` | createGame | 2639-2669 | 31 |
| `sync` | createGame | 2684-2867 | 184 |
| `frame` | createGame | 2902-3198 | 297 |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3218-3228 | 11 |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3230-3244 | 15 |
| `presentEnding` | createGame | 3267-3307 | 41 |

## Clusters

22 clusters (17 non-loose, 5 loose); largest cluster 136 rows (largest non-loose 19); 292 of 292 rows covered. Member names truncated at 20, foreign rows at 12; the JSON has everything.

| Cluster | Members | Lines | Member names | Foreign rows referenced |
|---|---|---|---|---|
| cluster-01 (open-*) | 11 | 201-2878 | `FAILED_TEXT`, `save`, `saveCodex`, `dialogue`, `activeScreen`, `runMods`, `trackScreen`, `codexView`, `healAmount`, `openJournal`, `openAchievements` | `audio`, `journal`, `shop`, `meta`, `journalData`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-02 (settings-*) | 18 | 207-2899 | `SETTINGS_KEY`, `settings`, `saveSettings`, `binds`, `journal`, `shopCloseGuard`, `shop`, `applySettingsLive`, `settingsMenu`, `started`, `runOver`, `paused`, `mapOpen`, `promptGlyph`, `continueRun`, `saveOnLeave`, `openSettingsMenu`, `openMapFromPause` | `audio`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}`, `input`, `dialogue`, `setMapOpen`, `opts`, `player`, `damageNumbers`, `damagePalette`, `run`, `{openShop, buyFromMerchant}`, `beginRun` +2 more |
| cluster-03 (fog-*) | 2 | 208-578 | `FOG_KEY`, `fog` | `map` |
| cluster-04 (marker-*) | 2 | 209-587 | `MARKER_KEY`, `markers` | `map` |
| cluster-05 (checkpoint-*) | 4 | 210-1409 | `SHRINE_REVIVES`, `checkpoint`, `revives`, `tryRevive` | `player`, `audio`, `run`, `floatAt`, `pushTags`, `enterArea`, `finishRun` |
| cluster-06 (room-*) | 19 | 218-2669 | `E2EState`, `npcMarkers`, `loreMarkers`, `room`, `roomCleared`, `roomRewardClaimed`, `entryDir`, `elapsed`, `runStats`, `arena`, `journalData`, `merchantBark`, `{placeLorePages, collectLore}`, `lastRunSave`, `saveFailureShown`, `writeRun`, `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}`, `{onAddWave, isWarded, showWard}`, `aimPoint` | `audio`, `run`, `saveCodex`, `player`, `input`, `verbs`, `FAILED_TEXT`, `FOE_NAMES`, `meta`, `saveExtra`, `scene`, `camera` +18 more |
| cluster-07 (camera-*) | 4 | 296-839 | `viewport`, `camera`, `minimap`, `projectToScreen` | `projVec` |
| cluster-08 (backend-*) | 2 | 307-308 | `isWebGPU`, `backend` | `renderer` |
| cluster-09 (last-*) | 13 | 325-1078 | `extra`, `saveExtra`, `chartDirty`, `lastChartArea`, `lastChartCount`, `lastChartTarget`, `lastChartHop`, `runShards`, `areaId`, `gainShards`, `sideQuestAtMarker`, `paintChart`, `merchantHere` | `ALL_AREA_IDS`, `input`, `audio`, `visited`, `verbs`, `shortcuts`, `questTarget`, `map` |
| cluster-10 (run-*) | 10 | 358-888 | `oathId`, `modifiers`, `ownedRelics`, `buildStats`, `player`, `riposteGauge`, `silenceT`, `runScoreMult`, `runShardMult`, `gainFocus` | `setup`, `meta`, `playerRig`, `FOCUS_MAX` |
| cluster-11 (dialogue-*) | 4 | 551-764 | `dialoguePlaying`, `dialogueDrain`, `e2eSkipDialogue`, `{queueDialogue, queueScript, waitForDialogue}` | `dialogue`, `dialogueJobs` |
| cluster-12 (apply-*) | 3 | 561-961 | `grade`, `quality`, `applyQuality` | `opts`, `renderer`, `sun`, `particles`, `post`, `map`, `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` |
| cluster-13 (current-*) | 2 | 644-645 | `currentSeed`, `rng` | - |
| cluster-14 (quest-*) | 2 | 649-1019 | `won`, `questTarget` | `visited`, `cleared`, `verbs` |
| cluster-15 (combo-*) | 7 | 656-883 | `score`, `hallEntry`, `combo`, `maxCombo`, `comboTimer`, `comboMult`, `addComboHit` | `runScoreMult` |
| cluster-16 (coach-*) | 2 | 675-941 | `coachStep`, `noteCoach` | - |
| cluster-17 (add-*) | 2 | 705-945 | `trauma`, `addShake` | - |
| cluster-18 (loose (save)) | 25 | 247-3307 | `Game`, `autoSave`, `saveIndicator`, `run`, `syncRunStats`, `checkAchievements`, `cameraRig`, `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}`, `{openShop, buyFromMerchant}`, `{tickQuest, addStoryToRoom, questGlyphs}`, `talkToNpc`, `{resetArena, currentSetPiece, updateArena}`, `enterArea`, `finishRun`, `beginRun`, `loadoutPanel`, `clearRun`, `snapshotRun`, `hasSavedRun`, `handleEnemyDeath` +5 more | `player`, `runOver`, `room`, `audio`, `saveCodex`, `started`, `meta`, `save`, `buildStats`, `areaId`, `modalMode`, `extra` +200 more |
| cluster-19 (loose (room)) | 14 | 652-3244 | `roomTookDamage`, `roomsClearedCount`, `noHitRooms`, `tickAudio`, `syncBuild`, `rulesFor`, `foeScale`, `buildTitleRoom`, `map`, `damageEnemy`, `applyPlayerHurt`, `frame`, `{castGrapple, castRiposte}`, `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | `player`, `room`, `audio`, `opts`, `particles`, `buildStats`, `floatAt`, `input`, `areaId`, `hitstop`, `meta`, `oathId` +112 more |
| cluster-20 (loose (modal)) | 5 | 670-751 | `wellPact`, `shrineCd`, `modalMode`, `sanctuaryOptions`, `modalSelected` | - |
| cluster-21 (loose (frame)) | 5 | 281-3612 | `createGame`, `renderer`, `particles`, `post`, `coachGlyphs` | `scene`, `Game`, `forceGl`, `isWebGPU`, `camera`, `input`, `promptGlyph` |
| cluster-22 (loose (none)) | 136 | 198-2901 | `GRADES`, `QUALITIES`, `BLOCKED_TEXT`, `QUEST_IDS`, `FOE_NAMES`, `ALL_AREA_IDS`, `NO_DAMAGE`, `GameOpts`, `E2EHook`, `params`, `storageAtBoot`, `weight`, `forceGl`, `meta`, `storedOpts`, `opts`, `setup`, `scene`, `hemi`, `sun` +116 more | `map`, `player`, `E2EState`, `oathId`, `modifiers`, `camera`, `particles`, `started`, `revives`, `projectToScreen`, `beginRun`, `loadoutPanel` |

## Rows

Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".

| Name | Scope | Lines | LOC | Inbound | Tags | Tests |
|---|---|---|---|---|---|---|
| `GRADES` | module | 198 | 1 | 1 | - | - |
| `QUALITIES` | module | 199 | 1 | 1 | - | - |
| `BLOCKED_TEXT` | module | 200 | 1 | 0 | - | - |
| `FAILED_TEXT` | module | 201 | 1 | 1 | save | - |
| `QUEST_IDS` | module | 202 | 1 | 1 | - | - |
| `FOE_NAMES` | module | 203-205 | 3 | 2 | - | - |
| `ALL_AREA_IDS` | module | 206 | 1 | 3 | - | - |
| `SETTINGS_KEY` | module | 207 | 1 | 1 | save | pk-first-person.test.mjs, pk-hook4.test.mjs |
| `FOG_KEY` | module | 208 | 1 | 1 | - | pk-hook4.test.mjs |
| `MARKER_KEY` | module | 209 | 1 | 1 | - | pk-hook4.test.mjs |
| `SHRINE_REVIVES` | module | 210 | 1 | 2 | modal | - |
| `NO_DAMAGE` | module | 211 | 1 | 1 | - | - |
| `GameOpts` | module | 213-216 | 4 | 1 | - | - |
| `E2EState` | module | 218-235 | 18 | 1 | room | - |
| `E2EHook` | module | 237-245 | 9 | 0 | - | - |
| `Game` | module | 247-279 | 33 | 1 | save, modal, frame | - |
| `createGame` | module | 281-3612 | 3332 | 0 | frame | pk-g84-runstart.test.mjs, pk-game-inventory.test.mjs, pk-play-b-session.test.mjs |
| `params` | createGame | 282 | 1 | 2 | - | pk-w68-browser-matrix.test.mjs |
| `storageAtBoot` | createGame | 283 | 1 | 0 | - | - |
| `weight` | createGame | 294 | 1 | 1 | - | pk-124-gale-aerie-reach.test.mjs, pk-124-gale-aerie-wave.test.mjs, pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-148-room-mechanics.test.mjs, pk-93-band-retune.test.mjs, pk-combat-weight.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-m112-build.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-t66-playtest.test.mjs |
| `forceGl` | createGame | 295 | 1 | 1 | - | - |
| `viewport` | createGame | 296 | 1 | 7 | - | pk-115-clock.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs |
| `renderer` | createGame | 297 | 1 | 4 | frame | pk-120-machine-class.test.mjs, pk-foestep.test.mjs, pk-map.test.mjs |
| `isWebGPU` | createGame | 307 | 1 | 2 | frame | - |
| `backend` | createGame | 308 | 1 | 2 | - | pk-120-machine-class.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs |
| `meta` | createGame | 311 | 1 | 16 | - | pk-124-roomwaves.test.mjs, pk-127-sanctum-adds.test.mjs, pk-128-store-versions.test.mjs, pk-129-readback.test.mjs, pk-131-sanctum-len.test.mjs, pk-132-meta-recover.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-139-build-stamp.test.mjs, pk-143-hud-overlap.test.mjs, pk-144-render-hw.test.mjs, pk-146-save-opts.test.mjs, pk-148-mechanics.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-boundaries.test.mjs, pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f82-foe-family.test.mjs, pk-fight-targets.test.mjs, pk-first-person.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-map.test.mjs, pk-mod-audioport.test.mjs, pk-mod-content-areas.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-content-foes.test.mjs, pk-mod-content-quests.test.mjs, pk-mod-content-tables.test.mjs, pk-mod-content.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-phase-panel.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-treeui.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-wave5.test.mjs |
| `save` | createGame | 313 | 1 | 14 | save | pk-146-save-opts.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-g83-meta-backup.test.mjs, pk-g83-owned-relics.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-m1-mechanics.test.mjs, pk-mod-storage.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm-nosave.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s36-title.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w77-storage-warning.test.mjs |
| `saveCodex` | createGame | 319-324 | 6 | 11 | save | - |
| `extra` | createGame | 325 | 1 | 12 | save | pk-124-roomwaves.test.mjs, pk-128-store-versions.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-hook3.test.mjs, pk-mod-audioport.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-r4-route.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `saveExtra` | createGame | 331-336 | 6 | 8 | save | pk-t111-systems.test.mjs |
| `storedOpts` | createGame | 337 | 1 | 1 | - | - |
| `opts` | createGame | 338-342 | 5 | 14 | - | pk-146-save-opts.test.mjs, pk-mod-projsim.test.mjs |
| `settings` | createGame | 343 | 1 | 11 | - | pk-first-person.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-qol.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `saveSettings` | createGame | 350-356 | 7 | 2 | save | - |
| `setup` | createGame | 357 | 1 | 2 | - | pk-146-save-opts.test.mjs, pk-148-room-mechanics.test.mjs, pk-mod-storage.test.mjs |
| `oathId` | createGame | 358 | 1 | 11 | - | - |
| `modifiers` | createGame | 359 | 1 | 11 | - | pk-146-save-opts.test.mjs, pk-r3-shrine.test.mjs, pk-s36-save.test.mjs |
| `scene` | createGame | 361 | 1 | 10 | - | pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-perf-stats.test.mjs, pk-t111-systems.test.mjs |
| `camera` | createGame | 365 | 1 | 6 | - | pk-133-exit-indicator.test.mjs, pk-dress.test.mjs, pk-first-person.test.mjs |
| `hemi` | createGame | 368 | 1 | 2 | - | - |
| `sun` | createGame | 371 | 1 | 5 | - | pk-areas-table.test.mjs, pk-first-person.test.mjs |
| `heroFill` | createGame | 382 | 1 | 2 | - | - |
| `ridgeMat` | createGame | 386-392 | 7 | 2 | - | - |
| `ridge` | createGame | 393 | 1 | 1 | - | - |
| `moonMat` | createGame | 396-401 | 6 | 1 | - | - |
| `moon` | createGame | 402 | 1 | 1 | - | pk-mod-content.test.mjs, pk-r4-placement.test.mjs |
| `mistMat` | createGame | 405-412 | 8 | 2 | - | - |
| `mist` | createGame | 413 | 1 | 1 | - | - |
| `bank` | createGame | 418 | 1 | 16 | - | pk-148-room-mechanics.test.mjs, pk-d86-persistent-gear.test.mjs, pk-t111-systems.test.mjs |
| `particles` | createGame | 420 | 1 | 13 | frame | pk-mod-types.test.mjs |
| `projectiles` | createGame | 424 | 1 | 3 | - | pk-mod-projsim.test.mjs, pk-projectile-multiremove.test.mjs |
| `slashes` | createGame | 427 | 1 | 3 | - | - |
| `dusts` | createGame | 428 | 1 | 3 | - | - |
| `impacts` | createGame | 429 | 1 | 3 | - | - |
| `sparks` | createGame | 430 | 1 | 2 | - | - |
| `smokes` | createGame | 431 | 1 | 3 | - | - |
| `bolts` | createGame | 432 | 1 | 3 | - | pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-projectile-multiremove.test.mjs |
| `ices` | createGame | 433 | 1 | 3 | - | - |
| `heals` | createGame | 434 | 1 | 5 | - | pk-shrine-checkpoint.test.mjs |
| `bursts` | createGame | 435 | 1 | 2 | - | - |
| `bossRing` | createGame | 438 | 1 | 2 | - | - |
| `ownedRelics` | createGame | 441 | 1 | 7 | - | pk-132-meta-recover.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-loadout.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs |
| `buildStats` | createGame | 442 | 1 | 17 | - | - |
| `playerRig` | createGame | 444-447 | 4 | 1 | - | - |
| `player` | createGame | 449 | 1 | 29 | - | pk-124-gale-aerie-reach.test.mjs, pk-131-sanctum-len.test.mjs, pk-132-meta-recover.test.mjs, pk-140-sanctum-phases.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-c52-content-text.test.mjs, pk-c81-first-chapter.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-content.test.mjs, pk-first-person.test.mjs, pk-foestep.test.mjs, pk-g83-owned-relics.test.mjs, pk-m1-mechanics.test.mjs, pk-m2-packet.test.mjs, pk-m4-mix.test.mjs, pk-mod-player.test.mjs, pk-mod-projsim.test.mjs, pk-p50-room-dispose.test.mjs, pk-phase-panel.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-names.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w77-storage-warning.test.mjs |
| `input` | createGame | 452 | 1 | 15 | - | pk-124-roomwaves.test.mjs, pk-139-build-stamp.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-combat-weight.test.mjs, pk-first-person.test.mjs, pk-g83-owned-relics.test.mjs, pk-hook.test.mjs, pk-hook4.test.mjs, pk-m4-mix.test.mjs, pk-m5-stats.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-types.test.mjs, pk-play-b-session.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-shop.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `binds` | createGame | 455 | 1 | 2 | - | pk-146-save-opts.test.mjs, pk-first-person.test.mjs, pk-hook4.test.mjs, pk-settings.test.mjs |
| `audio` | createGame | 459 | 1 | 30 | - | pk-hook4.test.mjs, pk-mix.test.mjs, pk-mod-audioport.test.mjs, pk-play-b-session.test.mjs, pk-t111-systems.test.mjs, pk-wire.test.mjs |
| `combatInput` | createGame | 464-469 | 6 | 1 | - | - |
| `dialogue` | createGame | 470-475 | 6 | 10 | save | pk-135-hud-caps.test.mjs, pk-hook.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs |
| `barks` | createGame | 476 | 1 | 2 | - | pk-c52-content-text.test.mjs, pk-c58-issues-once.test.mjs, pk-hook.test.mjs, pk-story.test.mjs |
| `journal` | createGame | 477-479 | 3 | 6 | - | pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-f82-foe-family.test.mjs, pk-hook.test.mjs, pk-r2-adventure.test.mjs, pk-settings.test.mjs |
| `shopCloseGuard` | createGame | 480 | 1 | 2 | - | - |
| `shop` | createGame | 481-487 | 7 | 8 | - | pk-135-hud-caps.test.mjs, pk-143-hud-overlap.test.mjs, pk-c81-first-chapter.test.mjs, pk-d86-persistent-gear.test.mjs, pk-f43-chapel-markers.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-map.test.mjs, pk-mod-content-economy.test.mjs, pk-mod-docs.test.mjs, pk-r2-adventure.test.mjs, pk-r3-treeui.test.mjs, pk-r4-placement.test.mjs, pk-s36-save.test.mjs, pk-shop.test.mjs, pk-side.test.mjs |
| `shopGreeting` | createGame | 488 | 1 | 1 | - | - |
| `lastShopBuyAt` | createGame | 489 | 1 | 1 | - | - |
| `lastShopBuyId` | createGame | 490 | 1 | 1 | - | - |
| `npcGeometry` | createGame | 491 | 1 | 1 | - | - |
| `npcMaterial` | createGame | 492-498 | 7 | 1 | - | - |
| `merchantMaterial` | createGame | 499-505 | 7 | 1 | - | - |
| `questAlertMaterial` | createGame | 506-511 | 6 | 1 | - | - |
| `questAlertStemGeometry` | createGame | 512 | 1 | 1 | - | - |
| `questAlertDotGeometry` | createGame | 513 | 1 | 1 | - | - |
| `merchantStallGeometry` | createGame | 514 | 1 | 1 | - | - |
| `merchantStallMaterial` | createGame | 515 | 1 | 1 | - | - |
| `merchantLanternGeometry` | createGame | 516 | 1 | 1 | - | - |
| `merchantLanternMaterial` | createGame | 517-522 | 6 | 1 | - | - |
| `loreGeometry` | createGame | 523 | 1 | 1 | - | - |
| `loreMaterial` | createGame | 524-529 | 6 | 2 | - | - |
| `npcMarkers` | createGame | 531 | 1 | 6 | - | - |
| `loreMarkers` | createGame | 532 | 1 | 5 | - | - |
| `gearGeometry` | createGame | 533 | 1 | 2 | - | - |
| `gearMaterial` | createGame | 534-541 | 8 | 2 | - | - |
| `gearMarkers` | createGame | 548 | 1 | 3 | - | - |
| `relicMarkers` | createGame | 549 | 1 | 3 | - | - |
| `dialogueJobs` | createGame | 550 | 1 | 2 | - | - |
| `dialoguePlaying` | createGame | 551 | 1 | 2 | - | - |
| `dialogueDrain` | createGame | 552 | 1 | 2 | - | - |
| `e2eSkipDialogue` | createGame | 553 | 1 | 1 | - | - |
| `activeScreen` | createGame | 554 | 1 | 6 | - | - |
| `raycaster` | createGame | 556 | 1 | 1 | - | - |
| `ndc` | createGame | 557 | 1 | 1 | - | - |
| `projVec` | createGame | 558 | 1 | 1 | - | - |
| `post` | createGame | 560 | 1 | 4 | frame | pk-first-person.test.mjs, pk-mod-types.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p51-perf-stats.test.mjs |
| `grade` | createGame | 561 | 1 | 4 | - | pk-w78-render-matrix.test.mjs |
| `quality` | createGame | 562 | 1 | 5 | - | pk-hook4.test.mjs, pk-p51-dof-kernel.test.mjs, pk-scatter.test.mjs, pk-w68-browser-matrix.test.mjs |
| `damageNumbers` | createGame | 565 | 1 | 3 | - | pk-hook4.test.mjs, pk-settings.test.mjs |
| `damageLayer` | createGame | 566 | 1 | 1 | - | - |
| `damagePalette` | createGame | 567-572 | 6 | 2 | - | - |
| `autoSave` | createGame | 573 | 1 | 5 | save | - |
| `saveIndicator` | createGame | 574 | 1 | 1 | save | - |
| `minimap` | createGame | 577 | 1 | 1 | - | pk-143-hud-overlap.test.mjs, pk-hook4.test.mjs, pk-map.test.mjs |
| `fog` | createGame | 578 | 1 | 4 | - | pk-dress.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs |
| `markers` | createGame | 587 | 1 | 2 | - | pk-127-sanctum-adds.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-coverage.test.mjs, pk-143-hud-overlap.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-f43-chapel-markers.test.mjs, pk-hook4.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p56-remeasure.test.mjs |
| `chartDirty` | createGame | 593 | 1 | 3 | - | - |
| `lastChartArea` | createGame | 594 | 1 | 1 | - | - |
| `lastChartCount` | createGame | 595 | 1 | 1 | - | - |
| `lastChartTarget` | createGame | 596 | 1 | 1 | - | - |
| `lastChartHop` | createGame | 597-598 | 2 | 1 | - | - |
| `applySettingsLive` | createGame | 599-619 | 21 | 1 | - | - |
| `settingsMenu` | createGame | 621-634 | 14 | 3 | save | - |
| `currentSeed` | createGame | 644 | 1 | 4 | - | - |
| `rng` | createGame | 645 | 1 | 4 | - | pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `room` | createGame | 646 | 1 | 23 | room | pk-124-gale-aerie-reach.test.mjs, pk-124-gale-aerie-wave.test.mjs, pk-124-roomwaves.test.mjs, pk-131-sanctum-len.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-93-band-retune.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b40-stays-empty.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c81-first-chapter.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d116-sanctuary-skip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-dress.test.mjs, pk-e79-encounters.test.mjs, pk-enemies-hook.test.mjs, pk-f82-foe-family.test.mjs, pk-fight-targets.test.mjs, pk-first-person.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-hook4.test.mjs, pk-m112-build.test.mjs, pk-mix.test.mjs, pk-p50-room-dispose.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-phase-panel.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-roomrolls.test.mjs, pk-s94-room-rng.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `started` | createGame | 647 | 1 | 18 | - | pk-148-room-mechanics.test.mjs, pk-e79-encounters.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs |
| `runOver` | createGame | 648 | 1 | 17 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs |
| `won` | createGame | 649 | 1 | 6 | - | pk-quest.test.mjs |
| `roomCleared` | createGame | 650 | 1 | 11 | room | pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s94-room-rng.test.mjs |
| `roomRewardClaimed` | createGame | 651 | 1 | 6 | room | pk-r4-route.test.mjs |
| `roomTookDamage` | createGame | 652 | 1 | 4 | room | - |
| `roomsClearedCount` | createGame | 653 | 1 | 5 | room | - |
| `killsCount` | createGame | 654 | 1 | 6 | - | - |
| `killHealCounter` | createGame | 655 | 1 | 2 | - | - |
| `score` | createGame | 656 | 1 | 10 | - | pk-areas-table.test.mjs, pk-b40-stays-empty.test.mjs, pk-combatmath.test.mjs, pk-mix.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t66-playtest.test.mjs |
| `runShards` | createGame | 657 | 1 | 7 | - | pk-b40-stays-empty.test.mjs, pk-play-b-session.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs |
| `hallEntry` | createGame | 658-659 | 2 | 2 | save, room | - |
| `hallRng` | createGame | 660 | 1 | 2 | - | - |
| `combo` | createGame | 661 | 1 | 6 | - | - |
| `maxCombo` | createGame | 662 | 1 | 5 | - | pk-ends.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `comboTimer` | createGame | 663 | 1 | 5 | - | - |
| `runElapsed` | createGame | 664 | 1 | 6 | - | - |
| `lavaBurnCd` | createGame | 665 | 1 | 3 | - | - |
| `boon` | createGame | 666 | 1 | 5 | - | pk-s36-save.test.mjs, pk-shop.test.mjs |
| `curse` | createGame | 667 | 1 | 4 | - | pk-s36-save.test.mjs |
| `boonName` | createGame | 668 | 1 | 4 | - | - |
| `curseName` | createGame | 669 | 1 | 4 | - | - |
| `wellPact` | createGame | 670 | 1 | 3 | modal | - |
| `riposteGauge` | createGame | 671 | 1 | 6 | - | - |
| `paused` | createGame | 672-673 | 2 | 13 | frame | - |
| `travelFade` | createGame | 674 | 1 | 2 | - | - |
| `coachStep` | createGame | 675 | 1 | 3 | - | - |
| `perfectDodges` | createGame | 676 | 1 | 4 | - | pk-s36-save.test.mjs |
| `riposteCasts` | createGame | 677 | 1 | 4 | - | - |
| `damageTaken` | createGame | 678 | 1 | 5 | - | pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs |
| `noHitRooms` | createGame | 679 | 1 | 4 | room | pk-s36-save.test.mjs |
| `bossName` | createGame | 680 | 1 | 3 | - | - |
| `areaId` | createGame | 681 | 1 | 15 | room | pk-124-roomwaves.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-c117-spawn-nudge.test.mjs, pk-t111-systems.test.mjs |
| `entryDir` | createGame | 682 | 1 | 7 | - | - |
| `visited` | createGame | 683 | 1 | 8 | - | pk-hook4.test.mjs, pk-map.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-s36-save.test.mjs, pk-wire.test.mjs |
| `cleared` | createGame | 684 | 1 | 9 | - | pk-124-roomwaves.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-sanctum-phases.test.mjs, pk-148-mechanics.test.mjs, pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-g85-find-once.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-r4-route.test.mjs, pk-s36-save.test.mjs, pk-t111-systems.test.mjs |
| `verbs` | createGame | 685 | 1 | 12 | - | pk-148-room-mechanics.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-f82-foe-family.test.mjs, pk-play-b-session.test.mjs, pk-quest.test.mjs, pk-region.test.mjs, pk-s36-save.test.mjs, pk-t66-playtest.test.mjs, pk-wave5.test.mjs |
| `shortcuts` | createGame | 686 | 1 | 6 | - | pk-region.test.mjs, pk-s36-save.test.mjs |
| `SANCTUM_HALLS` | createGame | 687 | 1 | 1 | - | - |
| `sanctumOpen` | createGame | 688 | 1 | 3 | - | - |
| `linkOpen` | createGame | 689 | 1 | 3 | - | pk-t111-systems.test.mjs |
| `checkpoint` | createGame | 690 | 1 | 6 | - | pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `revives` | createGame | 691 | 1 | 6 | - | pk-d54-fight-length-rest.test.mjs, pk-p55-puzzle-band.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-s36-save.test.mjs, pk-shrine-checkpoint.test.mjs |
| `mapOpen` | createGame | 692 | 1 | 10 | - | pk-hook4.test.mjs |
| `silenceT` | createGame | 693 | 1 | 3 | - | - |
| `shrineCd` | createGame | 694 | 1 | 1 | modal | - |
| `phaseHits` | createGame | 695 | 1 | 2 | - | - |
| `seenFoes` | createGame | 696 | 1 | 2 | - | - |
| `pendingTips` | createGame | 697 | 1 | 2 | - | - |
| `tipDelay` | createGame | 698 | 1 | 2 | - | - |
| `reachProblems` | createGame | 699 | 1 | 0 | - | - |
| `questShown` | createGame | 700 | 1 | 2 | - | - |
| `settledDeaths` | createGame | 701 | 1 | 2 | - | - |
| `FOCUS_MAX` | createGame | 702 | 1 | 4 | - | - |
| `hitstop` | createGame | 703 | 1 | 7 | - | pk-combat-weight.test.mjs, pk-m4-mix.test.mjs, pk-m5-design.test.mjs, pk-m5-report.test.mjs |
| `slowmoT` | createGame | 704 | 1 | 5 | - | - |
| `trauma` | createGame | 705 | 1 | 3 | - | - |
| `acc` | createGame | 706 | 1 | 1 | - | - |
| `elapsed` | createGame | 707 | 1 | 9 | - | pk-s36-save.test.mjs |
| `attackTrail` | createGame | 708 | 1 | 1 | - | - |
| `runStats` | createGame | 709 | 1 | 11 | - | - |
| `runMods` | createGame | 710 | 1 | 6 | save | - |
| `damageFraction` | createGame | 711 | 1 | 2 | - | pk-combatmath.test.mjs |
| `bossTookDamage` | createGame | 712 | 1 | 4 | - | - |
| `calmRemaining` | createGame | 713 | 1 | 3 | - | - |
| `endingRequested` | createGame | 714 | 1 | 3 | - | - |
| `presentingEnding` | createGame | 715 | 1 | 3 | - | - |
| `endingReached` | createGame | 716 | 1 | 2 | - | - |
| `storyGeneration` | createGame | 717 | 1 | 2 | - | - |
| `defeatedBosses` | createGame | 718 | 1 | 3 | - | - |
| `newAchievements` | createGame | 719 | 1 | 3 | - | - |
| `shopDamageMult` | createGame | 720 | 1 | 4 | - | pk-combatmath.test.mjs |
| `shopCritBonus` | createGame | 721 | 1 | 4 | - | - |
| `shopSpeedMult` | createGame | 722 | 1 | 4 | - | - |
| `shopShieldBonus` | createGame | 723 | 1 | 4 | - | - |
| `sideHudDirty` | createGame | 724 | 1 | 3 | - | - |
| `run` | createGame | 726-741 | 16 | 14 | save | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-129-readback.test.mjs, pk-131-sanctum-len.test.mjs, pk-140-pilot-sidestep.test.mjs, pk-144-render-hw.test.mjs, pk-145-harness-clock.test.mjs, pk-146-save-opts.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-93-band-retune.test.mjs, pk-a80-check-packet.test.mjs, pk-arena.test.mjs, pk-combat-weight.test.mjs, pk-combatmath.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-first-person.test.mjs, pk-g83-owned-relics.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-runner.test.mjs, pk-mod-audioport.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-player.test.mjs, pk-mod-storage.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-perf-stats.test.mjs, pk-p56-remeasure.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-t111-systems.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `arena` | createGame | 742 | 1 | 7 | - | pk-148-room-mechanics.test.mjs, pk-arena.test.mjs, pk-b87-band-targets.test.mjs, pk-c53-validator-coverage.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-d86-persistent-gear.test.mjs, pk-e79-encounters.test.mjs, pk-g85-find-once.test.mjs, pk-hook3.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-r4-placement.test.mjs, pk-side.test.mjs, pk-t111-systems.test.mjs |
| `arenaFoes` | createGame | 743 | 1 | 2 | - | - |
| `arenaPending` | createGame | 744 | 1 | 1 | - | - |
| `arenaEntryX` | createGame | 745 | 1 | 2 | - | - |
| `arenaEntryZ` | createGame | 746 | 1 | 2 | - | - |
| `modalMode` | createGame | 749 | 1 | 11 | modal | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs |
| `sanctuaryOptions` | createGame | 750 | 1 | 2 | modal | - |
| `modalSelected` | createGame | 751 | 1 | 2 | modal | - |
| `focus` | createGame | 753 | 1 | 5 | - | pk-first-person.test.mjs, pk-p51-budget-doc.test.mjs, pk-p51-dof-kernel.test.mjs |
| `buffers` | createGame | 754 | 1 | 3 | - | pk-129-readback.test.mjs, pk-combat-weight.test.mjs, pk-mod-player.test.mjs |
| `{queueDialogue, queueScript, waitForDialogue}` | createGame | 756-764 | 9 | 3 | - | pk-t111-systems.test.mjs |
| `trackScreen` | createGame | 765-771 | 7 | 3 | - | - |
| `codexView` | createGame | 772 | 1 | 2 | save | - |
| `codexTotals` | createGame | 773 | 1 | 2 | - | - |
| `syncRunStats` | createGame | 774-781 | 8 | 4 | save, frame | - |
| `checkAchievements` | createGame | 782-793 | 12 | 5 | save, frame | - |
| `journalData` | createGame | 794-807 | 14 | 1 | frame | - |
| `tickAudio` | createGame | 809-829 | 21 | 1 | room, frame | - |
| `projectToScreen` | createGame | 831-839 | 9 | 6 | - | pk-first-person.test.mjs |
| `cameraRig` | createGame | 840-842 | 3 | 2 | save, room | - |
| `promptGlyph` | createGame | 844-849 | 6 | 3 | - | - |
| `floatAt` | createGame | 851-867 | 17 | 11 | - | - |
| `comboMult` | createGame | 869 | 1 | 3 | - | pk-combatmath.test.mjs |
| `runScoreMult` | createGame | 871 | 1 | 5 | - | - |
| `runShardMult` | createGame | 872 | 1 | 4 | - | - |
| `gainShards` | createGame | 873-876 | 4 | 6 | - | pk-t111-systems.test.mjs |
| `addComboHit` | createGame | 878-883 | 6 | 3 | - | - |
| `gainFocus` | createGame | 885-888 | 4 | 4 | - | - |
| `syncBuild` | createGame | 890-901 | 12 | 5 | room, frame | - |
| `rulesFor` | createGame | 903-913 | 11 | 1 | room | - |
| `foeScale` | createGame | 915-916 | 2 | 5 | room | pk-t111-systems.test.mjs |
| `healAmount` | createGame | 917 | 1 | 3 | - | - |
| `pushTags` | createGame | 919-934 | 16 | 7 | - | - |
| `noteCoach` | createGame | 936-941 | 6 | 4 | save | - |
| `addShake` | createGame | 943-945 | 3 | 5 | - | - |
| `applyQuality` | createGame | 947-961 | 15 | 1 | save, frame | - |
| `resetBursts` | createGame | 963-971 | 9 | 2 | - | pk-projectile-multiremove.test.mjs |
| `buildTitleRoom` | createGame | 973-1014 | 42 | 1 | room | - |
| `questTarget` | createGame | 1016-1019 | 4 | 2 | - | - |
| `sideQuestAtMarker` | createGame | 1020-1022 | 3 | 1 | room | - |
| `paintChart` | createGame | 1024-1039 | 16 | 4 | room | - |
| `mapTravelEl` | createGame | 1042 | 1 | 1 | - | - |
| `mapTravelList` | createGame | 1043 | 1 | 1 | - | - |
| `mapStatusEl` | createGame | 1044 | 1 | 1 | - | - |
| `map` | createGame | 1046-1075 | 30 | 20 | room, modal | pk-115-clock.test.mjs, pk-124-gale-aerie-wave.test.mjs, pk-124-roomwaves.test.mjs, pk-127-sanctum-adds.test.mjs, pk-128-store-versions.test.mjs, pk-131-sanctum-len.test.mjs, pk-133-exit-indicator.test.mjs, pk-133-exit-visibility.test.mjs, pk-135-hud-caps.test.mjs, pk-135-hud-coverage.test.mjs, pk-140-sanctum-phases.test.mjs, pk-146-save-opts.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-93-band-retune.test.mjs, pk-areas-table.test.mjs, pk-arena.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-b87-band-targets.test.mjs, pk-bestiary.test.mjs, pk-c52-content-text.test.mjs, pk-c53-validator-coverage.test.mjs, pk-c58-issues-once.test.mjs, pk-codex.test.mjs, pk-content.test.mjs, pk-counter-tip.test.mjs, pk-d47-fight-length.test.mjs, pk-d54-fight-length-rest.test.mjs, pk-e79-encounters.test.mjs, pk-ends.test.mjs, pk-f43-chapel-markers.test.mjs, pk-fight-targets.test.mjs, pk-first-person.test.mjs, pk-g85-find-once.test.mjs, pk-game-inventory.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-m1-mechanics.test.mjs, pk-m112-build.test.mjs, pk-m2-packet.test.mjs, pk-m5-design.test.mjs, pk-m5-encounter.test.mjs, pk-m5-report.test.mjs, pk-m5-runner.test.mjs, pk-m5-stats.test.mjs, pk-map.test.mjs, pk-mix.test.mjs, pk-mod-docs.test.mjs, pk-mod-inputport.test.mjs, pk-mod-projsim.test.mjs, pk-mod-storage.test.mjs, pk-mod-types.test.mjs, pk-p50-room-dispose.test.mjs, pk-p51-dof-kernel.test.mjs, pk-p55-puzzle-band.test.mjs, pk-p56-remeasure.test.mjs, pk-pace.test.mjs, pk-phase-panel.test.mjs, pk-play-b-session.test.mjs, pk-qol.test.mjs, pk-quest.test.mjs, pk-r2-adventure.test.mjs, pk-r3-build.test.mjs, pk-r3-wiring.test.mjs, pk-r4-placement.test.mjs, pk-r4-route.test.mjs, pk-region.test.mjs, pk-roomplan.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-scatter.test.mjs, pk-settings.test.mjs, pk-shop.test.mjs, pk-side.test.mjs, pk-story.test.mjs, pk-t111-systems.test.mjs, pk-t66-playtest.test.mjs, pk-w68-browser-matrix.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `setMapOpen` | createGame | 1076 | 1 | 5 | - | - |
| `merchantHere` | createGame | 1078 | 1 | 2 | room | - |
| `merchantBark` | createGame | 1080-1095 | 16 | 1 | room | - |
| `{grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide}` | createGame | 1097-1104 | 8 | 7 | save, room, frame | pk-r4-placement.test.mjs, pk-t111-systems.test.mjs |
| `{openShop, buyFromMerchant}` | createGame | 1106-1128 | 23 | 2 | save, modal, frame | - |
| `{placeLorePages, collectLore}` | createGame | 1130-1135 | 6 | 2 | save, room | pk-hook.test.mjs, pk-wire.test.mjs |
| `{tickQuest, addStoryToRoom, questGlyphs}` | createGame | 1137-1167 | 31 | 3 | save, room, modal, frame | - |
| `talkToNpc` | createGame | 1169-1220 | 52 | 1 | save, room, modal | - |
| `{resetArena, currentSetPiece, updateArena}` | createGame | 1222-1248 | 27 | 4 | save, room, modal, frame | pk-g85-find-once.test.mjs, pk-t111-systems.test.mjs |
| `enterArea` | createGame | 1250-1391 | 142 | 5 | save, room, modal | pk-projectile-multiremove.test.mjs |
| `tryRevive` | createGame | 1393-1409 | 17 | 1 | room | - |
| `finishRun` | createGame | 1411-1468 | 58 | 2 | save, room, frame | - |
| `coachGlyphs` | createGame | 1470-1480 | 11 | 2 | frame | - |
| `beginRun` | createGame | 1482-1660 | 179 | 2 | save, room, modal, frame | pk-g84-runstart.test.mjs |
| `startRun` | createGame | 1662 | 1 | 4 | - | pk-148-room-mechanics.test.mjs, pk-b40-stays-empty.test.mjs, pk-b61-sanctum-gate.test.mjs, pk-bestiary.test.mjs, pk-content.test.mjs, pk-dress.test.mjs, pk-enemies-hook.test.mjs, pk-f43-chapel-markers.test.mjs, pk-first-person.test.mjs, pk-flinch-cd.test.mjs, pk-g84-runstart.test.mjs, pk-g85-find-once.test.mjs, pk-hook.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p50-room-dispose.test.mjs, pk-phase-panel.test.mjs, pk-play-b-session.test.mjs, pk-projectile-multiremove.test.mjs, pk-r2-adventure.test.mjs, pk-r3-shrine.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-shrine-checkpoint.test.mjs, pk-w77-storage-warning.test.mjs, pk-wave5.test.mjs, pk-wire.test.mjs |
| `loadoutPanel` | createGame | 1666-1672 | 7 | 2 | save | - |
| `requestStart` | createGame | 1673-1677 | 5 | 2 | - | - |
| `clearRun` | createGame | 1680-1683 | 4 | 3 | save | - |
| `snapshotRun` | createGame | 1685-1726 | 42 | 1 | save, room | - |
| `lastRunSave` | createGame | 1727 | 1 | 2 | save | - |
| `saveFailureShown` | createGame | 1728 | 1 | 1 | save | - |
| `writeRun` | createGame | 1729-1748 | 20 | 2 | save | - |
| `hasSavedRun` | createGame | 1750 | 1 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `continueRun` | createGame | 1752-1761 | 10 | 2 | save | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs |
| `titleCase` | createGame | 1763 | 1 | 1 | - | - |
| `saveOnLeave` | createGame | 1765-1767 | 3 | 1 | save | - |
| `{activeSolids, blockBoxes, plateDown, slideBlocks, resolveBlocks}` | createGame | 1774-1786 | 13 | 2 | room | pk-t111-systems.test.mjs |
| `{onAddWave, isWarded, showWard}` | createGame | 1788-1790 | 3 | 2 | room | - |
| `damageEnemy` | createGame | 1791-1939 | 149 | 2 | room | - |
| `handleEnemyDeath` | createGame | 1941-1997 | 57 | 3 | save, room | - |
| `applyPlayerHurt` | createGame | 1999-2053 | 55 | 1 | room, frame | - |
| `sim` | createGame | 2055-2637 | 583 | 1 | save, room, modal, frame | pk-mod-projsim.test.mjs |
| `aimPoint` | createGame | 2639-2669 | 31 | 1 | room, frame | - |
| `placeRig` | createGame | 2671-2682 | 12 | 1 | - | - |
| `sync` | createGame | 2684-2867 | 184 | 1 | save, room, modal, frame | pk-mod-docs.test.mjs |
| `openJournal` | createGame | 2869-2874 | 6 | 1 | - | - |
| `openAchievements` | createGame | 2875-2878 | 4 | 0 | save | - |
| `openSettingsMenu` | createGame | 2879-2889 | 11 | 0 | - | - |
| `openMapFromPause` | createGame | 2890-2899 | 10 | 0 | - | - |
| `lastMs` | createGame | 2901 | 1 | 2 | - | - |
| `frame` | createGame | 2902-3198 | 297 | 2 | room, modal, frame | pk-115-clock.test.mjs, pk-120-machine-class.test.mjs, pk-127-sanctum-adds.test.mjs, pk-129-readback.test.mjs, pk-140-sanctum-phases.test.mjs, pk-145-harness-clock.test.mjs, pk-148-mechanics.test.mjs, pk-148-room-mechanics.test.mjs, pk-boss-phases.test.mjs, pk-combatmath.test.mjs, pk-e79-encounters.test.mjs, pk-elite-phases.test.mjs, pk-enemies-hook.test.mjs, pk-first-person.test.mjs, pk-flinch-cd.test.mjs, pk-game-inventory.test.mjs, pk-hook3.test.mjs, pk-hook4.test.mjs, pk-p51-perf-stats.test.mjs, pk-w78-render-matrix.test.mjs, pk-wire.test.mjs |
| `{castGrapple, castRiposte}` | createGame | 3200-3216 | 17 | 1 | room, modal | pk-148-room-mechanics.test.mjs |
| `{setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume}` | createGame | 3218-3228 | 11 | 13 | save, frame | pk-r3-build.test.mjs, pk-r3-wiring.test.mjs, pk-settings.test.mjs, pk-wire.test.mjs |
| `{openSanctuaryModal, openShrineModal, openWellModal, pickModal}` | createGame | 3230-3244 | 15 | 3 | room, modal, frame | pk-play-b-session.test.mjs, pk-r3-shrine.test.mjs, pk-r4-route.test.mjs |
| `abandon` | createGame | 3246-3265 | 20 | 2 | save, room, modal | pk-b61-sanctum-gate.test.mjs, pk-play-b-session.test.mjs, pk-r3-wiring.test.mjs, pk-r4-route.test.mjs, pk-s36-confirm.test.mjs, pk-s36-save.test.mjs, pk-s38-nodouble.test.mjs, pk-s72-save-format.test.mjs, pk-s94-room-rng.test.mjs, pk-w77-storage-warning.test.mjs |
| `presentEnding` | createGame | 3267-3307 | 41 | 1 | save, frame | - |
