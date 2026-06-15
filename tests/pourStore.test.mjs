import test from 'node:test';
import assert from 'node:assert/strict';

import { createPour } from '../src/domain/pour.js';
import { createPourStore } from '../src/services/pourStore.js';

test('returns an empty list when storage has no pours', () => {
  const store = createPourStore({ storage: createMemoryStorage() });

  assert.deepEqual(store.listPours(), []);
});

test('falls back to an empty list when storage is corrupt', () => {
  const storage = createMemoryStorage();
  storage.setItem('latte-art-tutor:pours', '{bad json');
  const store = createPourStore({ storage });

  assert.deepEqual(store.listPours(), []);
});

test('saves pours and lists them newest first across store instances', () => {
  const storage = createMemoryStorage();
  const store = createPourStore({ storage });
  const older = createPour({
    imageDataUrl: 'data:image/png;base64,older',
    createdAt: '2026-06-13T09:00:00.000Z',
    idFactory: () => 'older',
  });
  const newer = createPour({
    imageDataUrl: 'data:image/png;base64,newer',
    createdAt: '2026-06-14T09:00:00.000Z',
    idFactory: () => 'newer',
  });

  store.savePour(older);
  store.savePour(newer);
  const refreshedStore = createPourStore({ storage });

  assert.deepEqual(refreshedStore.listPours().map((pour) => pour.id), ['newer', 'older']);
});

test('updates an existing pour without duplicating it', () => {
  const storage = createMemoryStorage();
  const store = createPourStore({ storage });
  const pour = createPour({
    imageDataUrl: 'data:image/png;base64,abc',
    idFactory: () => 'pour-1',
  });

  store.savePour(pour);
  store.updatePour({ ...pour, userNote: 'saved note' });

  assert.equal(store.listPours().length, 1);
  assert.equal(store.listPours()[0].userNote, 'saved note');
});

function createMemoryStorage() {
  const values = new Map();

  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
    removeItem(key) {
      values.delete(key);
    },
  };
}
