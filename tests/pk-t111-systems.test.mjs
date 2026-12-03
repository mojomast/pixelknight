// Tests for the three game-loop regions moved out of game.ts in card #70:
// src/systems/blocks.ts, src/systems/arena.ts and src/systems/dialogue.ts.
//
//   node --experimental-strip-types --test tests/pk-t111-systems.test.mjs
//
// The harness resolver turns the src/ modules' extensionless relative imports into .ts
// (plain Node ESM does not), so the factories run with hand-made deps objects, no game loop.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { harnessImport } from './harness/game.mjs';

const { TUNE } = await harnessImport('../../src/tune.ts');
const { createBlocks } = await harnessImport('../../src/systems/blocks.ts');
const { createDialogue } = await harnessImport('../../src/systems/dialogue.ts');

// --- blocks -----------------------------------------------------------------

function makeBlock(init = {}) {
  const x = init.x ?? 0;
  const z = init.z ?? 0;
  return {
    id: 'vault',
    mesh: { position: { set() {} } },
    x,
    z,
    half: init.half ?? 0.5,
    sliding: false,
    fromX: x,
    fromZ: z,
    toX: x,
    toZ: z,
    slide: 0,
  };
}

function makeBlocksRoom(init = {}) {
  return {
    solids: [],
    blueprint: {}, // no areaId: exits stay shut unless cleared + reward claimed
    exits: [],
    blocks: [],
    plate: {},
    plateX: 10,
    plateZ: 0,
    ...init,
  };
}

function makeBlocksDeps(room, { cleared = true, rewardClaimed = true, arena = null } = {}) {
  const calls = { push: 0, dust: 0 };
  return {
    calls,
    deps: {
      getRoom: () => room,
      getRoomCleared: () => cleared,
      getRoomRewardClaimed: () => rewardClaimed,
      getEntryDir: () => null,
      getArena: () => arena,
      getVerbs: () => new Set(),
      linkOpen: () => false,
      getPlayer: () => ({ x: 0, z: 0, r: 0.4 }),
      getWish: () => ({ x: 0, z: 0 }),
      onPush: () => { calls.push += 1; },
      onPushDust: () => { calls.dust += 1; },
    },
  };
}

test('Systems::test_push_moves_crate', () => {
  const room = makeBlocksRoom();
  const block = makeBlock({ x: 0, z: 0 });
  room.blocks.push(block);
  const { deps, calls } = makeBlocksDeps(room);
  const blocks = createBlocks(deps);

  assert.equal(blocks.tryPush(block, 1, 0), true, 'a clear push succeeds');
  assert.equal(block.sliding, true);
  assert.equal(block.fromX, 0);
  assert.equal(block.toX, TUNE.pushStep, 'the target is one TUNE.pushStep away');
  assert.equal(block.toZ, 0);
  assert.equal(calls.push, 1);
  assert.equal(calls.dust, 1);

  blocks.slideBlocks(1);
  assert.ok(Math.abs(block.x - TUNE.pushStep) < 1e-9, 'the crate finishes one step along x');
  assert.equal(block.z, 0);
  assert.equal(block.sliding, false);

  // A push stops at the plate when it is closer than a full step.
  const nearRoom = makeBlocksRoom({ plateX: 1 });
  const nearBlock = makeBlock({ x: 0.4, z: 0 });
  nearRoom.blocks.push(nearBlock);
  const near = createBlocks(makeBlocksDeps(nearRoom).deps);
  assert.equal(near.tryPush(nearBlock, 1, 0), true);
  assert.ok(Math.abs(nearBlock.toX - 1) < 1e-9, 'the step clamps to the plate centre');
});

test('Systems::test_push_blocked_by_wall', () => {
  const room = makeBlocksRoom();
  const block = makeBlock({ x: 0, z: 0 });
  room.blocks.push(block);
  room.solids.push({ minX: 1.3, maxX: 3, minZ: -1, maxZ: 1 });
  const { deps, calls } = makeBlocksDeps(room);
  const blocks = createBlocks(deps);

  assert.equal(blocks.tryPush(block, 1, 0), false, 'the wall cancels the push');
  assert.equal(block.sliding, false);
  assert.equal(block.x, 0);
  assert.equal(block.toX, 0);
  assert.equal(calls.push, 0);
  assert.equal(calls.dust, 0);
});

test('Systems::test_plate_down_radius', () => {
  const room = makeBlocksRoom({ plateX: 0, plateZ: 0 });
  const block = makeBlock({ x: 0.719, z: 0 });
  room.blocks.push(block);
  const blocks = createBlocks(makeBlocksDeps(room).deps);

  assert.equal(blocks.plateDown(), true, 'just inside the 0.72 radius is down');
  block.x = 0.721;
  assert.equal(blocks.plateDown(), false, 'just outside the 0.72 radius is up');
});

// --- dialogue ---------------------------------------------------------------

function makeDialoguePanel() {
  const calls = [];
  let open = false;
  let onDone = null;
  const panel = {
    calls,
    play(lines, done) {
      calls.push([...lines]);
      open = true;
      onDone = done ?? null;
    },
    isOpen() {
      return open;
    },
    skip() {
      panel.finish();
    },
    finish() {
      if (!open) return;
      open = false;
      const done = onDone;
      onDone = null;
      done?.();
    },
  };
  return panel;
}

function makeDialogueHarness(panel) {
  const jobs = [];
  const state = { playing: false, drain: null };
  const deps = {
    dialogue: panel,
    getJobs: () => jobs,
    getPlaying: () => state.playing,
    setPlaying: (value) => { state.playing = value; },
    getDrain: () => state.drain,
    setDrain: (value) => { state.drain = value; },
    getE2eSkip: () => false,
  };
  return { deps, jobs, state };
}

const line = (text) => ({ speaker: 'narrator', text });

test('Systems::test_dialogue_job_order', () => {
  const panel = makeDialoguePanel();
  const h = makeDialogueHarness(panel);
  const { queueDialogue } = createDialogue(h.deps);
  const done = [];

  queueDialogue([line('first')], () => done.push('A'));
  queueDialogue([line('second')], () => done.push('B'));

  assert.equal(panel.calls.length, 1, 'only the first job opens a panel');
  assert.deepEqual(panel.calls[0].map((entry) => entry.text), ['first']);
  assert.equal(h.jobs.length, 1, 'the second job waits in the queue');

  panel.finish(); // A finishes, pump starts B
  assert.deepEqual(panel.calls.map((job) => job.map((entry) => entry.text).join('')), ['first', 'second']);
  assert.deepEqual(done, ['A'], 'A is done before B has even run');
  assert.equal(h.jobs.length, 0);
  assert.equal(h.state.playing, true);

  panel.finish(); // B finishes
  assert.deepEqual(done, ['A', 'B'], 'done callbacks fire in queue order');
  assert.equal(h.state.playing, false);
});

test('Systems::test_dialogue_done_callbacks_order', () => {
  const panel = makeDialoguePanel();
  const h = makeDialogueHarness(panel);
  const { queueDialogue } = createDialogue(h.deps);
  const done = [];

  queueDialogue([line('one')], () => done.push(1));
  queueDialogue([line('two')], () => done.push(2));
  queueDialogue([line('three')], () => done.push(3));

  panel.finish();
  panel.finish();
  assert.deepEqual(done, [1, 2], 'callbacks land as each job closes');
  panel.finish();
  assert.deepEqual(done, [1, 2, 3], 'the last callback lands only when its job closes');
});

test('Systems::test_wait_for_dialogue_drains', async () => {
  const panel = makeDialoguePanel();
  const h = makeDialogueHarness(panel);
  const { queueDialogue, waitForDialogue } = createDialogue(h.deps);

  queueDialogue([line('first')]);
  queueDialogue([line('second')]);

  let settled = false;
  const wait = waitForDialogue().then(() => { settled = true; });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(settled, false, 'the promise waits while a panel is open');

  panel.finish(); // A done, B opens
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(settled, false, 'B is still open, so the queue has not drained');
  assert.equal(panel.calls.length, 2);

  panel.finish(); // B done, queue drains
  await wait;
  assert.equal(settled, true, 'the promise resolves once the queue is empty');
});

// --- arena ------------------------------------------------------------------

let arenaModules = null;

async function loadArenaModules() {
  if (!arenaModules) {
    const { createArena } = await harnessImport('../../src/systems/arena.ts');
    const { SET_PIECES, ArenaRun } = await harnessImport('../../src/setpieces.ts');
    const { Scene, Group } = await import('three/webgpu');
    const { loadBank } = await import('./harness/fakes/assets.mjs');
    const { installDom } = await import('./harness/dom.mjs');
    arenaModules = { createArena, SET_PIECES, ArenaRun, Scene, Group, loadBank, installDom };
  }
  return arenaModules;
}

async function makeArenaHarness() {
  const mods = await loadArenaModules();
  if (!globalThis.document) mods.installDom();
  const piece = mods.SET_PIECES[0];
  let extra = { arenas: [] };
  let pending = [];
  let arena = null;
  let runOver = false;
  let modal = 'none';
  const player = { x: 0, z: 0, alive: true };
  const foes = new Set();
  const counters = { shards: 0, items: [], saves: 0, cleared: 0, side: 0, banners: 0 };
  const room = {
    bounds: { minX: -10, maxX: 10, minZ: -8, maxZ: 8 },
    solids: [],
    blueprint: { index: 0 },
    group: new mods.Group(),
    exits: [],
    enemies: [],
    eliteChance: 0,
    foeRandom: () => 0,
  };
  const deps = {
    scene: new mods.Scene(),
    bank: await mods.loadBank(),
    audio: { roar() {}, stinger() {} },
    hud: { flashRoomBanner() { counters.banners += 1; } },
    getRoom: () => room,
    getAreaId: () => piece.area,
    getRunOver: () => runOver,
    getModalMode: () => modal,
    getPlayer: () => player,
    getExtra: () => extra,
    setExtra: (value) => { extra = value; },
    getArena: () => arena,
    setArena: (value) => { arena = value; },
    getArenaFoes: () => foes,
    getArenaPending: () => pending,
    setArenaPending: (value) => { pending = value; },
    getArenaEntryX: () => -9,
    getArenaEntryZ: () => -9,
    createRun: () => new mods.ArenaRun(piece),
    foeScale: () => 1,
    gainShards: (amount) => { counters.shards += amount; },
    grantRewardItem: (item) => { counters.items.push(item); },
    saveExtra: () => { counters.saves += 1; },
    onArenaCleared: () => { counters.cleared += 1; },
    advanceSide: () => { counters.side += 1; },
  };
  const api = mods.createArena(deps);
  return {
    mods,
    piece,
    room,
    player,
    foes,
    counters,
    api,
    deps,
    getArena: () => arena,
    setArena: (value) => { arena = value; },
    getExtra: () => extra,
    getPending: () => pending,
    setModal: (value) => { modal = value; },
  };
}

test('Systems::test_wave_telegraph_per_foe', async () => {
  const h = await makeArenaHarness();
  h.api.queueArenaWave([{ kind: 'moth', count: 2 }, { kind: 'lancer', count: 1 }]);

  const pending = h.getPending();
  assert.equal(pending.length, 3, 'one telegraph per foe');
  assert.deepEqual(pending.map((entry) => entry.kind), ['moth', 'moth', 'lancer']);
  for (const entry of pending) {
    assert.equal(entry.remaining, 0.6, 'every telegraph starts on the 0.6 s fuse');
    assert.equal(entry.ring.mesh.parent, h.room.group, 'the telegraph is mounted in the room');
    assert.equal(entry.ring.mesh.position.x, entry.x);
    assert.equal(entry.ring.mesh.position.z, entry.z);
  }
});

test('Systems::test_telegraph_spawn_delay', async () => {
  const h = await makeArenaHarness();
  h.setArena({ piece: h.piece, run: new h.mods.ArenaRun(h.piece) });
  h.api.queueArenaWave([{ kind: 'moth', count: 1 }]);

  h.api.updateArena(0.5);
  assert.equal(h.getPending().length, 1, 'no foe while the fuse burns');
  assert.equal(h.foes.size, 0, 'no foe spawned early');

  h.api.updateArena(0.09);
  assert.equal(h.getPending().length, 1, 'still waiting just before 0.6 s');
  assert.equal(h.foes.size, 0);

  h.api.updateArena(0.02);
  assert.equal(h.getPending().length, 0, 'the telegraph is consumed at 0.6 s');
  assert.equal(h.foes.size, 1, 'the foe exists after the fuse');
  assert.equal([...h.foes][0].alive, true);
});

test('Systems::test_exits_sealed_while_live', async () => {
  const h = await makeArenaHarness();
  const exits = [
    { pad: { visible: true }, gateMesh: { position: { y: 0 } } },
    { pad: { visible: true }, gateMesh: { position: { y: 0 } } },
  ];
  h.room.exits = exits;
  h.player.x = 0;
  h.player.z = 0;

  h.api.updateArena(0);
  assert.ok(h.getArena(), 'stepping into the centre starts the set piece');
  assert.equal(h.getArena().run.sealed, true, 'the run is sealed');
  for (const exit of exits) {
    assert.equal(exit.pad.visible, false, 'the exit pad is hidden');
    assert.equal(exit.gateMesh.position.y, 1.18, 'the gate drops into place');
  }
});

test('Systems::test_clear_reward_once', async () => {
  const h = await makeArenaHarness();
  const clear = {
    type: 'clear',
    text: h.piece.outro,
    reward: { shards: 7, item: 'test_reward' },
  };

  h.setArena({ piece: h.piece, run: new h.mods.ArenaRun(h.piece) });
  h.api.handleArenaEvents([clear]);
  assert.equal(h.counters.shards, 7);
  assert.deepEqual(h.counters.items, ['test_reward']);
  assert.equal(h.counters.saves, 1);
  assert.equal(h.counters.cleared, 1);
  assert.equal(h.counters.side, 1);

  h.setArena({ piece: h.piece, run: new h.mods.ArenaRun(h.piece) });
  h.api.handleArenaEvents([clear]);
  assert.equal(h.counters.shards, 7, 'a second clear does not pay shards again');
  assert.deepEqual(h.counters.items, ['test_reward'], 'the item is granted once');
  assert.equal(h.counters.saves, 1, 'the save is written once');
  assert.equal(h.counters.cleared, 1, 'the clear hook fires once');
  assert.equal(h.counters.side, 1, 'the side quest advances once');
  assert.equal(h.getExtra().arenas.filter((id) => id === h.piece.id).length, 1);
});
