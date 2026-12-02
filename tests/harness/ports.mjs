// Test-only: stand-ins that declare the game's devices as exactly their engine ports, for
// typecheck({ replace }). If the game used any member the port does not declare, the
// compiler reports it at the use site in the game module.
export const AUDIO_AS_PORT = {
  'src/audio.ts': "import type { AudioCues } from './ports/audio.ts';\nexport declare const AudioBus: { new (): AudioCues };\n",
};
export const INPUT_AS_PORT = {
  'src/input.ts': [
    "import type { InputSource } from './ports/input.ts';",
    "export type { Buttons } from './ports/input.ts';",
    "export type { TouchAction } from './core/types.ts';",
    'export declare const Input: { new (): InputSource };',
    '',
  ].join('\n'),
};
