import test from 'node:test';
import assert from 'node:assert/strict';

import { getPracticeFocus } from '../src/services/practiceFocus.js';

test('returns null when there is no previous diagnosed pour', () => {
  assert.equal(getPracticeFocus([]), null);
  assert.equal(getPracticeFocus([{ id: 'pour-1', createdAt: '2026-06-15T08:00:00.000Z' }]), null);
});

test('uses the newest diagnosed pour as the next-open practice focus', () => {
  const focus = getPracticeFocus([
    diagnosedPour({
      id: 'older',
      createdAt: '2026-06-14T08:00:00.000Z',
      issueTitle: 'Milk texture needs finer microfoam',
      cue: 'Stretch less and keep the milk glossy.',
      drillTitle: 'Milk texture drill',
    }),
    diagnosedPour({
      id: 'newer',
      createdAt: '2026-06-15T08:00:00.000Z',
      issueTitle: 'The design started too late',
      cue: 'Start drawing while the cup is still tilted.',
      drillTitle: 'Earlier heart start drill',
    }),
  ]);

  assert.deepEqual(focus, {
    pourId: 'newer',
    issueTitle: 'The design started too late',
    correctionCue: 'Start drawing while the cup is still tilted.',
    nextDrillTitle: 'Earlier heart start drill',
    createdAt: '2026-06-15T08:00:00.000Z',
  });
});

function diagnosedPour({
  id,
  createdAt,
  issueTitle,
  cue,
  drillTitle,
}) {
  return {
    id,
    createdAt,
    diagnosis: {
      primaryIssue: {
        id: issueTitle.toLowerCase().replaceAll(' ', '-'),
        title: issueTitle,
      },
      correctionCue: cue,
      nextDrill: {
        title: drillTitle,
        steps: [],
      },
    },
  };
}
