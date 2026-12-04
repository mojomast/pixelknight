/// <reference path="./globals.d.ts" />
// (the reference keeps programs rooted at main.ts, like tests/harness/typeprobe.mjs, aware of __PK_BUILD__)
import { createGame, type Game } from './game';
import { bindHud } from './hud';
import { mountBuildStamp } from './adapters/dom/buildstamp.ts';

async function main(): Promise<void> {
  let game: Game | null = null;
  const hud = bindHud({
    onStartRun: () => game?.requestStart(),
    onContinue: () => game?.continueRun(),
    onCycleGrade: () => game?.cycleGrade(),
    onCycleQuality: () => game?.cycleQuality(),
    onSetQuality: (tier) => game?.setQuality(tier),
    onSetGrade: (grade) => game?.setGrade(grade),
    onBuySkill: (id) => game?.buySkill(id),
    onToggleOpt: (key) => game?.toggleOption(key),
    onSetVolume: (volume) => game?.setVolume(volume),
    onSetDeadzone: (deadzone) => game?.setDeadzone(deadzone),
    onArmRebind: (action) => game?.armRebind(action),
    onResetBinds: () => game?.resetBinds(),
    onCloseMap: () => game?.closeMap(),
    onSetOath: (id) => game?.setOath(id),
    onToggleModifier: (id) => game?.toggleModifier(id),
    onPickModal: (idx) => game?.pickModal(idx),
    onRequestPause: () => game?.requestPause(),
    onResume: () => game?.resume(),
    onAbandon: () => game?.abandon(),
    onResetCoach: () => game?.resetCoach(),
    onStick: (x, z) => game?.setStick(x, z),
    onTouchAction: (action) => game?.touchAction(action),
  });

  mountBuildStamp(document, typeof __PK_BUILD__ === 'undefined' ? undefined : __PK_BUILD__);

  try {
    game = await createGame(hud);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'The dungeon failed to start.';
    hud.ready(message);
    hud.objective(message);
    console.error(err);
  }
}

void main();
