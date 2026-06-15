import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createPour,
  setHelpfulRating,
  updatePourNote,
  validateImageFile,
} from '../src/domain/pour.js';

test('accepts supported image files under the size limit', () => {
  const result = validateImageFile({
    name: 'morning-heart.jpg',
    size: 2_000_000,
    type: 'image/jpeg',
  });

  assert.equal(result.valid, true);
  assert.equal(result.message, '');
});

test('rejects unsupported image file types', () => {
  const result = validateImageFile({
    name: 'pour.pdf',
    size: 20_000,
    type: 'application/pdf',
  });

  assert.equal(result.valid, false);
  assert.match(result.message, /JPEG, PNG, or WebP/);
});

test('rejects oversized image files', () => {
  const result = validateImageFile({
    name: 'big-pour.png',
    size: 7_000_000,
    type: 'image/png',
  });

  assert.equal(result.valid, false);
  assert.match(result.message, /under 6 MB/);
});

test('creates a pour with heart as the beginner default and trims notes', () => {
  const pour = createPour({
    imageDataUrl: 'data:image/png;base64,abc',
    userNote: '  first try after steaming thinner milk  ',
    createdAt: '2026-06-14T12:00:00.000Z',
    idFactory: () => 'pour-1',
  });

  assert.equal(pour.id, 'pour-1');
  assert.equal(pour.targetPattern, 'heart');
  assert.equal(pour.userNote, 'first try after steaming thinner milk');
  assert.equal(pour.imageDataUrl, 'data:image/png;base64,abc');
  assert.deepEqual(pour.context, {
    milkType: '',
    cupSize: '',
    pitcherSize: '',
    machine: '',
    beans: '',
  });
});

test('updates notes without mutating the original pour', () => {
  const original = createPour({
    imageDataUrl: 'data:image/png;base64,abc',
    userNote: 'old',
    idFactory: () => 'pour-1',
  });

  const updated = updatePourNote(original, '  better contrast today ');

  assert.equal(original.userNote, 'old');
  assert.equal(updated.userNote, 'better contrast today');
  assert.equal(updated.updatedAt.length > 0, true);
});

test('sets helpful rating to helpful, not-helpful, or empty', () => {
  const pour = createPour({
    imageDataUrl: 'data:image/png;base64,abc',
    idFactory: () => 'pour-1',
  });

  assert.equal(setHelpfulRating(pour, 'helpful').helpfulRating, 'helpful');
  assert.equal(setHelpfulRating(pour, 'not-helpful').helpfulRating, 'not-helpful');
  assert.equal(setHelpfulRating(pour, null).helpfulRating, null);
  assert.throws(() => setHelpfulRating(pour, 'maybe'), /Unknown helpful rating/);
});
