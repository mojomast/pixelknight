// Approved test (coordinator, wave 2 wiring). Run:
//   node --experimental-strip-types --test tests/pk-hook.test.mjs
// O2: the wiring tests run the real game headless (tests/harness/) instead of reading the game source.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootApp, bootGame } from './harness/game.mjs';

const F = await import('../src/storyflow.ts');
const QUESTS = (await import('../src/quest.ts')).QUESTS;
const ST = await import('../src/story.ts');
const ids = QUESTS.map((q) => q.id);

test('Flow::test_save_parse_is_tolerant', () => {
  const e = F.emptySave();
  assert.deepEqual(e, { v: 1, lore: [], kills: {}, areas: [], achievements: [], difficulty: 'normal', cycle: 0, seenIntro: false, textSpeed: 'normal', bestTime: null, finished: 0 });
  assert.equal(F.SAVE_KEY, 'pixel-knight-neon-codex-v1');
  for (const bad of [null, '', 'nope', '[]', '{"v":2}', '{"v":1,"lore":"x","kills":[1],"difficulty":"insane","cycle":-3,"textSpeed":"warp"}'])
    assert.deepEqual(F.parseSave(bad).v, 1, 'tolerates ' + bad);
  const odd = F.parseSave('{"v":1,"lore":["a",3,"a"],"kills":{"slime":2,"x":"y"},"difficulty":"insane","cycle":-3,"textSpeed":"warp","bestTime":-5}');
  assert.deepEqual(odd.lore, ['a']); assert.deepEqual(odd.kills, { slime: 2 });
  assert.equal(odd.difficulty, 'normal'); assert.equal(odd.cycle, 0); assert.equal(odd.textSpeed, 'normal'); assert.equal(odd.bestTime, null);
  const s = F.addArea(F.addLore(F.addKill(F.addKill(e, 'beetle'), 'beetle'), 'p1'), 'a1');
  assert.equal(s.kills.beetle, 2); assert.deepEqual(s.lore, ['p1']); assert.deepEqual(s.areas, ['a1']);
  assert.deepEqual(F.addLore(s, 'p1').lore, ['p1'], 'dedupe');
  assert.deepEqual(e.kills, {}, 'pure: inputs are not mutated');
  assert.deepEqual(F.parseSave(F.serialize(s)), s, 'round trip');
});

test('Flow::test_quest_beats_line_up_with_story', () => {
  assert.deepEqual(F.questBeats(-1, 0, ids), [ids[0] + ':start']);
  assert.deepEqual(F.questBeats(0, 1, ids), [ids[0] + ':done', ids[1] + ':start']);
  assert.deepEqual(F.questBeats(1, 3, ids), [ids[1] + ':done', ids[2] + ':done', ids[3] + ':start']);
  assert.deepEqual(F.questBeats(ids.length - 1, ids.length, ids), [ids[ids.length - 1] + ':done', 'ending']);
  assert.deepEqual(F.questBeats(2, 2, ids), []);
  for (let i = -1; i < ids.length; i++) for (const k of F.questBeats(i, i + 1, ids)) assert.ok(k in ST.SCRIPTS, 'script exists for ' + k);
});

// Behaviour: one full run uses every story system. The intro plays, quest beats open dialogue,
// new areas show their card, lore pickups toast, achievements toast, pacing and NG+ shape the
// run, the ending, credits and results (with codex completion) play, the merchant barks, the
// journal opens, and the codex save is written and parses back.
test('Wire::test_game_uses_story_codex_pacing_and_endings', async () => {
  const h = await bootGame();
  h.game.startRun('STORY');
  h.step(10);
  await h.clearScreens();
  assert.equal(h.count('showIntro'), 1, 'a new run plays the intro');
  await h.collectLore('courtyard');
  const lore = F.parseSave(h.env.storage.getItem(F.SAVE_KEY));
  assert.ok(lore.lore.includes('courtyard-vow'), 'codex save persisted with the page');
  assert.ok(h.called('showPickup').some((c) => c.args[0] === 'The Sundial Vow'), 'lore pickup toast');
  const opened = h.count('JournalPanel.open');
  h.hud('bindStorySettings').at(-1).args[2]();
  assert.equal(h.count('JournalPanel.open'), opened + 1, 'the HUD journal hook opens the journal');
  h.env.document.dispatchEvent(new globalThis.KeyboardEvent('keydown', { key: 'Escape', code: 'Escape' }));
  h.step(2);
  assert.equal(h.count('JournalPanel.close') > 0, true, 'Escape closes the journal');
  // Broke at the merchant: the merchant barks over the shop.
  await h.talkIn('sanctuary', () => h.count('ShopPanel.open') > 0);
  h.env.document.querySelector('.shopui-item').click();
  assert.ok(h.count('showBark') > 0, 'merchant bark');
  h.env.document.querySelector('.shopui-close, [aria-label="Close"]')?.click();
  h.step(5);
  await h.playToEnd();
  assert.ok(h.e2e.state().ended, 'the quest line reaches the ending');
  assert.ok(await h.finishEnding(), 'ending and credits lead to the results card');

  for (const m of ['story', 'dialogue', 'codex', 'journal', 'pacing', 'achievements', 'endscreens', 'storyflow'])
    assert.ok(h.names(m).length > 0, 'game uses ' + m);
  for (const call of ['new DialoguePanel', 'DialoguePanel.play', 'questBeats', 'showAreaCard', 'new BarkScheduler', 'new JournalPanel',
                      'completion', 'ngPlus', 'foeBudget', 'evaluate', 'showAchievementToast', 'showEnding', 'showCredits', 'showStats', 'parseSave', 'serialize'])
    assert.ok(h.count(call) > 0, 'game calls ' + call);
  assert.ok(h.called('questBeats').some((c) => c.args[0] === -1 && c.args[1] === 0), 'quest beats start with step 1');
  assert.ok(h.called('showAreaCard').some((c) => c.args[0] === ST.AREA_CARDS.cloister.title), 'entering a new area shows its card');

  const saved = F.parseSave(h.env.storage.getItem(F.SAVE_KEY));
  assert.ok(saved.areas.includes('sanctum') && saved.finished >= 1, 'codex save persisted through the ending');
});

// Behaviour: the page's story settings and journal are live. Each difficulty option in
// #opt-difficulty and a #opt-textspeed choice are saved by the game; #journal-btn opens the
// journal; the gamepad journal button (an input edge) opens it during play.
test('Wire::test_ui_and_input', async () => {
  const h = await bootApp();
  for (const id of ['opt-difficulty', 'opt-textspeed', 'journal-btn']) assert.ok(h.byId(id), 'index.html has #' + id);
  const values = h.byId('opt-difficulty').options.map((o) => o.getAttribute('value'));
  for (const d of ['story', 'normal', 'hard']) {
    assert.ok(values.includes(d), 'difficulty option ' + d);
    h.input('opt-difficulty', d);
    assert.equal(F.parseSave(h.env.storage.getItem(F.SAVE_KEY)).difficulty, d, 'difficulty ' + d + ' is saved');
  }
  h.input('opt-textspeed', 'fast');
  assert.equal(F.parseSave(h.env.storage.getItem(F.SAVE_KEY)).textSpeed, 'fast', 'text speed is saved');

  const before = h.count('JournalPanel.open');
  h.click('journal-btn');
  assert.equal(h.count('JournalPanel.open'), before + 1, '#journal-btn opens the journal');

  h.click('play-btn');
  h.step(10);
  await h.clearScreens();
  h.step(10);
  h.called('JournalPanel.open');
  const inPlay = h.count('JournalPanel.open');
  h.press(11, 2);
  assert.equal(h.count('JournalPanel.open'), inPlay + 1, 'input exposes a journal edge (pad button 11)');
});
