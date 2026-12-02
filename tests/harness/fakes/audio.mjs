// Test-only: AudioBus stand-in. Every cue the game sends is recorded as { mod: 'audio', name, args }.
import { createNullAudio } from '../../../src/ports/audio.ts';
import { record } from '../spy.mjs';

export class AudioBus {
  constructor() {
    const sink = createNullAudio();
    return new Proxy(sink, {
      get(target, key) {
        if (typeof key !== 'string') return target[key];
        return (...args) => {
          record('audio', key, args);
          return typeof target[key] === 'function' ? target[key](...args) : undefined;
        };
      },
    });
  }
}
