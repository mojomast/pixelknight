// Test-only harness: boot the real createGame() from src/game.ts in plain Node.
//
//   const h = await bootGame();          // title screen, the game's own ?e2e=1 hook on
//   h.game.startRun('SEED');             // public Game API, as src/main.ts calls it
//   h.step(60);                          // run 60 frames of the real loop at 60 fps
//   h.e2e.autoStep();                    // the game's e2e hook: teleport / grant / defeatAll
//   h.audio('stinger')                   // cues the game sent to the audio port
//   h.hud('quest')                       // calls the game made on the HUD it was given
//   h.called('showAreaCard')             // calls the game made into its own modules
//
// Real: src/game.ts and every module it imports (rules, rooms, enemies, quests, saves, the UI
// panels on a fake DOM) and three.js scene objects. Faked (tests/harness/fakes/): the GPU
// renderer, the post-processing graph, image loading and Web Audio (a recorder); the browser
// is tests/harness/dom.mjs. Timers are virtual and advance with frames.
import { register } from 'node:module';
import { FakeEvent, installDom } from './dom.mjs';
import { called, count, names, record, resetCalls } from './spy.mjs';

let registered = false;
const BLANK_PAD = () => ({ buttons: Array(17).fill(false), axes: [0, 0, 0, 0] });

/** A HUD recorder: every Hud method exists and is recorded as mod 'hud'; it returns undefined. */
export function recordingHud() {
  return new Proxy({}, {
    get(target, key) {
      if (typeof key !== 'string' || key === 'then') return undefined;
      if (!(key in target)) target[key] = (...args) => { record('hud', key, args); return undefined; };
      return target[key];
    },
  });
}

/** Import a src/ module with the harness resolver on (extensionless imports, import.meta.env). */
export async function harnessImport(rel) {
  if (!registered) {
    register(new URL('./hooks.mjs', import.meta.url));
    registered = true;
  }
  return import(new URL(rel, import.meta.url).href);
}

/** `query` adds URL parameters (for example 'weight=a') after the e2e flag. */
export async function bootGame({ e2e = true, storage, query = '', mathSeed, map = 'keep' } = {}) {
  const env = setup({ e2e, storage, query, mathSeed, map });
  const { createGame } = await import('../../src/game.ts');
  const game = await createGame(recordingHud());
  return driver(env, game);
}

/**
 * Boot the whole page the way the browser does: import src/main.ts, which binds the real HUD
 * (src/hud.ts) to the DOM built from index.html and then calls createGame. There is no Game
 * object here; drive it through the DOM (clicks, slider input) and the e2e hook.
 */
export async function bootApp({ e2e = true, storage, query = '', map = 'keep' } = {}) {
  const env = setup({ e2e, storage, query, map });
  await import('../../src/main.ts');
  for (let i = 0; i < 200 && !env.window.__pkE2E; i++) await new Promise((r) => setImmediate(r));
  if (!env.window.__pkE2E) throw new Error('harness: createGame did not finish');
  return driver(env, null);
}

const SETTINGS_KEY = 'pixel-knight-neon-settings-v1';

function setup({ e2e, storage, query = '', mathSeed = 0x9e3779b9, map = 'keep' }) {
  if (!registered) {
    register(new URL('./hooks.mjs', import.meta.url));
    registered = true;
  }
  const parts = [...(e2e ? ['e2e=1'] : []), ...(query ? [query] : [])];
  const env = installDom({ search: parts.length ? '?' + parts.join('&') : '' });
  // Seeded Math.random so a headless run (random seeds, loot, AI) plays the same every time.
  // `mathSeed` (M5 lever sweep) picks a different but still reproducible stream.
  let seed = mathSeed | 0;
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  if (storage) for (const [k, v] of Object.entries(storage)) env.storage.setItem(k, v);
  // The Salt Road is the game's default map. Suites written for the Sunlit Keep's rooms (the
  // sanctum, the rookery, the forge fodder) start there unless they pass `map` or their own
  // settings record: a stored record without a map field still loads the default.
  if (!storage || storage[SETTINGS_KEY] === undefined) {
    try {
      env.storage.setItem(SETTINGS_KEY, JSON.stringify({ map }));
    } catch {
      // Suites that block storage on purpose (pk-w77) get the game's default map.
    }
  }
  resetCalls();
  return env;
}

function driver(env, game) {
  const renderer = globalThis.__harnessRenderer;
  const hook = env.window.__pkE2E;
  const pk = env.window.__pk;
  // Story dialogue is skipped as it opens (the e2e hook's switch); tests that read it turn it off.
  if (hook) hook.skipDialogue = true;
  let t = 1000;

  /** Run `frames` frames of the game's real animation loop, advancing virtual timers with them. */
  const step = (frames = 1, dtMs = 1000 / 60) => {
    for (let i = 0; i < frames; i++) {
      t += dtMs;
      env.advanceTimers(dtMs);
      renderer.loop(t);
    }
  };
  /** Hold gamepad buttons (by standard index) for some frames, then release. */
  const press = (buttons, frames = 2) => {
    const pad = BLANK_PAD();
    for (const b of [].concat(buttons)) pad.buttons[b] = true;
    pk.injectPad(pad);
    step(frames);
    pk.injectPad(BLANK_PAD());
    step(1);
  };
  /** Push the left stick for some frames. */
  const stick = (x, z, frames = 10) => {
    const pad = BLANK_PAD();
    pad.axes = [x, z, 0, 0];
    pk.injectPad(pad);
    step(frames);
    pk.injectPad(BLANK_PAD());
    step(1);
  };
  const mode = () => hook.state().mode;
  /** Let promise callbacks run (screen.done, dialogue drains); frames themselves are synchronous. */
  const flush = async () => { for (let i = 0; i < 3; i++) await new Promise((r) => setImmediate(r)); };
  /** Hold confirm on every cutscene/results screen until play (or the ending) resumes. */
  const clearScreens = async (maxFrames = 3000) => {
    await flush();
    if (mode() !== 'screen') return mode();
    const pad = BLANK_PAD();
    pad.buttons[0] = true;
    let n = 0;
    while (mode() === 'screen' && n < maxFrames) {
      pk.injectPad(pad);
      step(10);
      await flush();
      n += 10;
      // Results screens are dismissed by a press, cutscenes by a hold: release now and then.
      if (n % 120 === 0) { pk.injectPad(BLANK_PAD()); step(2); }
    }
    pk.injectPad(BLANK_PAD());
    step(1);
    await flush();
    return mode();
  };
  /** Play the quest line with the game's own e2e autoStep until the ending or `maxSteps`. */
  const playToEnd = async (maxSteps = 80) => {
    hook.skipDialogue = true;
    for (let i = 0; i < maxSteps && !hook.state().ended; i++) {
      await clearScreens();
      const { before, after } = hook.autoStep();
      step(90);
      await flush();
      // Sealed arenas spawn in waves: keep clearing in place (no re-teleport) until the step lands.
      for (let k = 0; k < 40 && after === before && hook.state().questIndex === before && !hook.state().ended; k++) {
        await clearScreens();
        hook.defeatAll();
        step(60);
        await flush();
      }
    }
    return hook.state();
  };
  const byId = (id) => env.document.getElementById(id);
  /** Click an element by id, as a user would. */
  const click = (id) => { const el = byId(id); if (!el) throw new Error('no #' + id); el.click(); return el; };
  /** Set an input's value and fire 'input' then 'change'. */
  const input = (id, value) => {
    const el = byId(id);
    if (!el) throw new Error('no #' + id);
    el.value = String(value);
    el.dispatchEvent(new FakeEvent('input', { bubbles: true }));
    el.dispatchEvent(new FakeEvent('change', { bubbles: true }));
    return el;
  };
  const extentOf = async (area) => {
    const [{ roomExtent }, { areaById }] = await Promise.all([import('../../src/roomsize.ts'), import('../../src/region.ts')]);
    const def = areaById(area);
    return roomExtent(def.size, def.kind);
  };
  /**
   * Walk the knight over a grid of spots in an area and press interact at each, until `done()`
   * holds (for example a shop opened). NPC spots are not exposed, so this searches like a player.
   */
  const talkIn = async (area, done, { stepSize = 1.2 } = {}) => {
    const { halfW, halfD } = await extentOf(area);
    hook.skipDialogue = true;
    for (let x = -halfW + 1; x <= halfW - 1; x += stepSize) {
      for (let z = -halfD + 1; z <= halfD - 1; z += stepSize) {
        if (hook.state().area !== area || mode() !== 'playing') { await clearScreens(); hook.teleport(area); }
        hook.teleport(area, x, z);
        step(2);
        press(0, 2);
        step(4);
        await flush();
        if (done()) return { x, z };
      }
    }
    return null;
  };
  /** Stand on an area's lore page (placed at dx/dz of the room extent, as the game places it). */
  const collectLore = async (area) => {
    const { LORE } = await import('../../src/codex.ts');
    const page = LORE.find((p) => p.area === area);
    const { halfW, halfD } = await extentOf(area);
    await clearScreens();
    hook.teleport(area, page.dx * halfW, page.dz * halfD);
    step(10);
    await flush();
    return page;
  };
  /** Stand still among awake foes until the knight falls once (the game revives at a shrine). */
  const waitForDeath = async (maxFrames = 20000) => {
    const deaths = () => called('stinger', 'audio').filter((c) => c.args[0] === 'death').length;
    const before = deaths();
    for (let n = 0; n < maxFrames; n += 60) {
      if (deaths() > before) return true;
      step(60);
      await clearScreens();
    }
    return deaths() > before;
  };
  /** After the ending: hold confirm through the ending and credits until the results card is up. */
  const finishEnding = async (maxFrames = 6000) => {
    const pad = BLANK_PAD();
    pad.buttons[0] = true;
    for (let n = 0; n < maxFrames && count('showStats') === 0; n += 10) {
      pk.injectPad(pad);
      step(10);
      await flush();
      if (n % 100 === 90) { pk.injectPad(BLANK_PAD()); step(2); }
    }
    pk.injectPad(BLANK_PAD());
    step(1);
    await flush();
    return count('showStats') > 0;
  };
  return {
    game,
    finishEnding,
    talkIn,
    collectLore,
    waitForDeath,
    byId,
    click,
    input,
    env,
    e2e: hook,
    pk,
    renderer,
    step,
    press,
    stick,
    mode,
    clearScreens,
    flush,
    playToEnd,
    hud: (name) => called(name, 'hud'),
    audio: (name) => called(name, 'audio'),
    audioCues: () => names('audio'),
    called,
    count,
    names,
    record,
  };
}
