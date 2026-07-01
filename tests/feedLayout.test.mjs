import test from 'node:test';
import assert from 'node:assert/strict';

import { createCritiqueFeedLayout } from '../src/services/feedLayout.js';

test('uses the newest pour as the hero post', () => {
  const latest = { id: 'pour-latest' };
  const previous = { id: 'pour-previous' };

  const layout = createCritiqueFeedLayout([latest, previous]);

  assert.equal(layout.heroPour, latest);
  assert.deepEqual(layout.previousPours, [previous]);
  assert.deepEqual(layout.logPours, [latest, previous]);
});

test('returns an empty layout when there are no saved pours', () => {
  const layout = createCritiqueFeedLayout([]);

  assert.equal(layout.heroPour, null);
  assert.deepEqual(layout.previousPours, []);
  assert.deepEqual(layout.logPours, []);
});

test('does not mutate the ordered pour list', () => {
  const pours = [{ id: 'pour-1' }, { id: 'pour-2' }];

  createCritiqueFeedLayout(pours);

  assert.deepEqual(pours, [{ id: 'pour-1' }, { id: 'pour-2' }]);
});
