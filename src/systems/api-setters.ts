import type { QualityTier } from '../particles';
import { GRADE_LABEL, type Grade, type PostController } from '../post';
import { saveOpts, type AccessibilityOpts } from '../meta';
import { buyMetaSkill, respecMeta } from '../build.ts';
import { saveSetup, type ModifierId, type OathId } from '../runmods';
import { defaultBinds, saveBinds, type Action, type Binds } from '../pad';
import type { DifficultyId } from '../pacing';
import type { CodexSave } from '../storyflow';
import type { BuildStats } from '../relics';
import type { Hud } from '../hud';
import type { InputSource } from '../ports/input';
import type { DialoguePanel } from '../dialogue';
import type { AudioCues } from '../ports/audio';
import type { KeyValueStore } from '../ports/storage';
import type { RunState } from './runstate';

/** State the settings/setup/menu setters read and write (through `run` and getters), plus the effects they cause. */
export interface ApiSettersDeps {
  /** Shared state: meta (mutate in place) and save (reassign with `run.save = ...`). */
  run: RunState;
  hud: Hud;
  audio: AudioCues;
  post: PostController;
  localStore: KeyValueStore;
  input: InputSource;
  dialogue: DialoguePanel;
  /** Mutated in place. */
  opts: AccessibilityOpts & { musicVolume: number; sfxVolume: number };
  /** The player circle; mutated in place (hp, maxHp). */
  player: { hp: number; maxHp: number };
  GRADES: Grade[];
  QUALITIES: QualityTier[];
  getStarted: () => boolean;
  getRunOver: () => boolean;
  getPaused: () => boolean;
  setPausedState: (on: boolean) => void;
  getGrade: () => Grade;
  setGradeState: (next: Grade) => void;
  getQuality: () => QualityTier;
  applyQuality: (q: QualityTier) => void;
  getOathId: () => OathId;
  setOathState: (id: OathId) => void;
  getModifiers: () => ModifierId[];
  setModifiersState: (next: ModifierId[]) => void;
  getBinds: () => Binds;
  setBindsState: (next: Binds) => void;
  syncBuild: () => void;
  /** Read after `syncBuild()`: the closure reassigns it. */
  getBuildStats: () => BuildStats;
  saveCodex: () => void;
  setMapOpen: (open: boolean) => void;
}

export function createApiSetters(deps: ApiSettersDeps) {
  const { run, hud, audio, post, localStore, input, dialogue, opts, player, GRADES, QUALITIES, applyQuality, syncBuild, saveCodex, setMapOpen } = deps;
  const meta = run.meta;

  const setPaused = (on: boolean) => {
    if (!deps.getStarted() || deps.getRunOver()) return;
    deps.setPausedState(on);
    audio.setPaused(on);
    hud.paused(on);
  };

  const cycleGrade = () => {
    deps.setGradeState(GRADES[(GRADES.indexOf(deps.getGrade()) + 1) % GRADES.length]);
    post.apply(deps.getGrade(), deps.getQuality());
    hud.grade(GRADE_LABEL[deps.getGrade()], deps.getGrade());
  };

  const cycleQuality = () => {
    const next = QUALITIES[(QUALITIES.indexOf(deps.getQuality()) + 1) % QUALITIES.length];
    applyQuality(next);
  };

  const setQuality = (tier: QualityTier) => {
    if (!QUALITIES.includes(tier)) return;
    applyQuality(tier);
  };

  const setGrade = (next: Grade) => {
    if (!GRADES.includes(next)) return;
    deps.setGradeState(next);
    post.apply(deps.getGrade(), deps.getQuality());
    hud.grade(GRADE_LABEL[deps.getGrade()], deps.getGrade());
  };

  const setOath = (id: OathId) => {
    deps.setOathState(id);
    saveSetup({ oath: deps.getOathId(), modifiers: deps.getModifiers() }, localStore);
    hud.refreshSetup(deps.getOathId(), deps.getModifiers());
  };

  const toggleModifier = (id: ModifierId) => {
    deps.setModifiersState(deps.getModifiers().includes(id) ? deps.getModifiers().filter((m) => m !== id) : [...deps.getModifiers(), id]);
    saveSetup({ oath: deps.getOathId(), modifiers: deps.getModifiers() }, localStore);
    hud.refreshSetup(deps.getOathId(), deps.getModifiers());
  };

  const buySkill = (id: string): boolean => {
    const before = deps.getBuildStats().maxHpBonus;
    const result = buyMetaSkill(meta, deps.getOathId(), id, localStore);
    if (result.ok) {
      audio.relic();
      syncBuild();
      if (deps.getStarted()) {
        const after = deps.getBuildStats().maxHpBonus;
        const delta = after - before;
        player.maxHp = Math.max(1, player.maxHp + delta);
        player.hp = Math.min(player.hp + Math.max(0, delta), player.maxHp);
      }
      hud.refreshMeta(meta, opts);
    }
    return result.ok;
  };

  const respecSkills = (): { refund: number; fee: number } => {
    const before = deps.getBuildStats().maxHpBonus;
    const result = respecMeta(meta, localStore);
    syncBuild();
    if (deps.getStarted()) {
      const after = deps.getBuildStats().maxHpBonus;
      const delta = after - before;
      player.maxHp = Math.max(1, player.maxHp + delta);
      player.hp = Math.min(player.hp + Math.max(0, delta), player.maxHp);
    }
    hud.refreshMeta(meta, opts);
    return result;
  };

  const toggleOption = (key: keyof Pick<AccessibilityOpts, 'softShake' | 'assistMode' | 'highContrastTelegraphs' | 'muted' | 'reducedMotion' | 'hudLarge' | 'touchAlways' | 'rumble'>) => {
    opts[key] = !opts[key];
    saveOpts(opts, localStore);
    if (key === 'muted') audio.setMuted(opts.muted);
    hud.refreshMeta(meta, opts);
  };

  const setDifficulty = (id: DifficultyId): void => {
    run.save = { ...run.save, difficulty: id };
    saveCodex();
    hud.story(run.save.difficulty, run.save.textSpeed, run.save.cycle);
  };
  const setTextSpeed = (speed: CodexSave['textSpeed']): void => {
    run.save = { ...run.save, textSpeed: speed };
    dialogue.setSpeed(speed);
    saveCodex();
    hud.story(run.save.difficulty, run.save.textSpeed, run.save.cycle);
  };

  const setDeadzone = (deadzone: number) => {
    opts.deadzone = Math.max(0.05, Math.min(0.45, deadzone));
    input.setDeadzone(opts.deadzone);
    saveOpts(opts, localStore);
    hud.refreshMeta(meta, opts);
  };

  const armRebind = (action: Action) => {
    input.armCapture((event) => {
      if (event.kind === 'key') deps.setBindsState({ ...deps.getBinds(), keys: { ...deps.getBinds().keys, [action]: event.code } });
      else deps.setBindsState({ ...deps.getBinds(), pads: { ...deps.getBinds().pads, [action]: event.index } });
      saveBinds(deps.getBinds(), localStore);
      input.setBinds(deps.getBinds());
      hud.refreshBinds(deps.getBinds(), input.device, input.mappingStandard);
    });
  };

  const resetBinds = () => {
    deps.setBindsState(defaultBinds());
    saveBinds(deps.getBinds(), localStore);
    input.setBinds(deps.getBinds());
    hud.refreshBinds(deps.getBinds(), input.device, input.mappingStandard);
  };

  const closeMap = () => {
    setMapOpen(false);
    audio.setPaused(deps.getPaused());
  };

  const setVolume = (volume: number) => {
    opts.volume = Math.max(0, Math.min(1, volume));
    saveOpts(opts, localStore);
    audio.setVolume(opts.volume);
    hud.refreshMeta(meta, opts);
  };

  const setMusicVolume = (volume: number) => {
    opts.musicVolume = Math.max(0, Math.min(1, volume));
    saveOpts(opts, localStore);
    audio.setMusicVolume(opts.musicVolume);
    hud.refreshMeta(meta, opts);
  };

  const setSfxVolume = (volume: number) => {
    opts.sfxVolume = Math.max(0, Math.min(1, volume));
    saveOpts(opts, localStore);
    audio.setSfxVolume(opts.sfxVolume);
    hud.refreshMeta(meta, opts);
  };

  return { setPaused, cycleGrade, cycleQuality, setQuality, setGrade, setOath, toggleModifier, buySkill, respecSkills, toggleOption, setDifficulty, setTextSpeed, setDeadzone, armRebind, resetBinds, closeMap, setVolume, setMusicVolume, setSfxVolume };
}
