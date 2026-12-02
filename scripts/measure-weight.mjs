#!/usr/bin/env node
// M4 (card #27): run the scripted combat-weight encounter for variant A, variant B and today's
// numbers, and print the measurement table. Each run is a fresh headless game (see
// tests/harness/weight-encounter.mjs). Run: npm run measure:weight
import { runEncounter, formatTable, ENCOUNTER } from '../tests/harness/weight-encounter.mjs';

const rows = [
  ['A (weighty, ?weight=a)', await runEncounter({ query: 'weight=a' })],
  ['B (twitchy, ?weight=b)', await runEncounter({ query: 'weight=b' })],
  ['today (no switch)', await runEncounter({})],
];
console.log(`Encounter: area ${ENCOUNTER.area}, start (${ENCOUNTER.start.x}, ${ENCOUNTER.start.z}), seed ${ENCOUNTER.seed}, foes ${rows[0][1].foes.join(', ')}; light press every ${ENCOUNTER.cadence} frames (${ENCOUNTER.held} held) once in reach; default camera.`);
console.log(formatTable(rows));
