import test from 'node:test';
import assert from 'node:assert/strict';

import { calculateProgress } from '../src/services/progress.js';

test('counts total pours and unique practice days', () => {
  const progress = calculateProgress([
    pour('a', '2026-06-14T08:00:00.000Z'),
    pour('b', '2026-06-14T09:00:00.000Z'),
    pour('c', '2026-06-13T09:00:00.000Z'),
  ], '2026-06-14T12:00:00.000Z');

  assert.equal(progress.totalPours, 3);
  assert.equal(progress.practiceDays, 2);
});

test('calculates the current daily practice streak', () => {
  const progress = calculateProgress([
    pour('a', '2026-06-14T08:00:00.000Z'),
    pour('b', '2026-06-13T09:00:00.000Z'),
    pour('c', '2026-06-11T09:00:00.000Z'),
  ], '2026-06-14T12:00:00.000Z');

  assert.equal(progress.currentStreak, 2);
});

test('summarizes recurring primary issues by frequency', () => {
  const progress = calculateProgress([
    pour('a', '2026-06-14T08:00:00.000Z', 'started-too-late', 'The design started too late'),
    pour('b', '2026-06-13T09:00:00.000Z', 'milk-texture', 'Milk texture needs finer microfoam'),
    pour('c', '2026-06-12T09:00:00.000Z', 'started-too-late', 'The design started too late'),
  ], '2026-06-14T12:00:00.000Z');

  assert.deepEqual(progress.recurringIssues[0], {
    id: 'started-too-late',
    title: 'The design started too late',
    count: 2,
  });
});

function pour(id, createdAt, issueId = null, issueTitle = null) {
  return {
    id,
    createdAt,
    diagnosis: issueId
      ? {
          primaryIssue: {
            id: issueId,
            title: issueTitle,
          },
        }
      : null,
  };
}
