import type { DialoguePanel } from '../dialogue';
import { SCRIPTS, type Line } from '../story';

/** State the dialogue queue reads (getters) and writes (setters). */
export interface DialogueDeps {
  dialogue: DialoguePanel;
  /** Mutated in place (push/shift); never reassigned. */
  getJobs: () => { lines: readonly Line[]; done?: () => void }[];
  getPlaying: () => boolean;
  setPlaying: (value: boolean) => void;
  getDrain: () => (() => void) | null;
  setDrain: (value: (() => void) | null) => void;
  getE2eSkip: () => boolean;
}

export function createDialogue(deps: DialogueDeps) {
  const { dialogue } = deps;

  const pumpDialogue = (): void => {
    if (deps.getPlaying()) return;
    const job = deps.getJobs().shift();
    if (!job) {
      const drained = deps.getDrain();
      deps.setDrain(null);
      drained?.();
      return;
    }
    deps.setPlaying(true);
    dialogue.play(job.lines, () => {
      deps.setPlaying(false);
      job.done?.();
      pumpDialogue();
    });
    if (deps.getE2eSkip()) dialogue.skip();
  };
  const queueDialogue = (lines: readonly Line[], done?: () => void): void => {
    if (lines.length === 0) {
      done?.();
      return;
    }
    deps.getJobs().push({ lines, done });
    pumpDialogue();
  };
  const queueScript = (key: string): void => {
    if (key === 'ending') return;
    const script = SCRIPTS[key];
    if (script) queueDialogue(script);
  };
  const waitForDialogue = (): Promise<void> => {
    if (!deps.getPlaying() && !dialogue.isOpen() && deps.getJobs().length === 0) return Promise.resolve();
    return new Promise((resolve) => {
      deps.setDrain(resolve);
    });
  };

  return { pumpDialogue, queueDialogue, queueScript, waitForDialogue };
}
