import test from 'node:test';
import assert from 'node:assert/strict';

import { createTutorSession } from '../src/services/tutorSession.js';

test('blocks submission without a valid image file', async () => {
  const store = createRecordingStore();
  const session = createTutorSession({ store });

  const result = await session.submitPour({
    file: null,
    imageDataUrl: '',
  });

  assert.equal(result.ok, false);
  assert.match(result.message, /photo/i);
  assert.equal(store.saved.length, 0);
});

test('creates, diagnoses, and saves a valid pour with the local tutor fallback', async () => {
  const store = createRecordingStore();
  const session = createTutorSession({
    store,
    now: () => '2026-06-14T12:00:00.000Z',
    idFactory: () => 'pour-1',
    diagnosisIdFactory: () => 'diagnosis-1',
  });

  const result = await session.submitPour({
    file: {
      name: 'heart.webp',
      size: 100_000,
      type: 'image/webp',
    },
    imageDataUrl: 'data:image/webp;base64,abc',
    targetPattern: 'heart',
    problemHint: 'too narrow in the middle',
    userNote: '  morning practice ',
  });

  assert.equal(result.ok, true);
  assert.equal(result.pour.id, 'pour-1');
  assert.equal(result.pour.userNote, 'morning practice');
  assert.equal(result.pour.diagnosis.id, 'diagnosis-1');
  assert.equal(result.pour.diagnosis.source, 'local-fallback');
  assert.equal(result.pour.diagnosis.primaryIssue.id, 'started-too-late');
  assert.equal(result.aiUsed, false);
  assert.equal(store.saved[0].id, 'pour-1');
});

test('uses an AI tutor when one is configured and an API key is provided', async () => {
  const store = createRecordingStore();
  const session = createTutorSession({
    store,
    now: () => '2026-06-15T09:00:00.000Z',
    idFactory: () => 'pour-ai',
    aiTutor: async ({ pour, apiKey, createdAt }) => ({
      id: 'diagnosis-ai',
      pourId: pour.id,
      createdAt,
      source: 'ai',
      patternGuess: pour.targetPattern,
      primaryIssue: {
        id: 'milk-texture',
        title: 'Milk texture needs finer microfoam',
      },
      secondaryIssues: [],
      visibleEvidence: ['The white edges look bubbly and uneven.'],
      correctionCue: `Use ${apiKey.slice(0, 2)} to confirm the key was passed, then stretch less air.`,
      nextDrill: {
        title: 'Milk texture reset drill',
        steps: ['Steam glossy milk.', 'Pour one simple heart.'],
      },
      confidence: {
        level: 'medium',
        reason: 'The photo has enough visible texture to coach from.',
      },
      followUpQuestion: 'Did the milk look glossy before pouring?',
      glossaryTerms: [],
      summary: 'Focus on milk texture before changing the pattern.',
    }),
  });

  const result = await session.submitPour({
    file: {
      name: 'heart.png',
      size: 100_000,
      type: 'image/png',
    },
    imageDataUrl: 'data:image/png;base64,abc',
    targetPattern: 'heart',
    apiKey: 'sk-test',
  });

  assert.equal(result.ok, true);
  assert.equal(result.aiUsed, true);
  assert.equal(result.pour.diagnosis.source, 'ai');
  assert.equal(result.pour.diagnosis.primaryIssue.id, 'milk-texture');
  assert.equal(store.saved[0].diagnosis.id, 'diagnosis-ai');
});

test('uses a server-backed AI tutor without exposing a browser API key', async () => {
  const store = createRecordingStore();
  const session = createTutorSession({
    store,
    now: () => '2026-07-01T10:00:00.000Z',
    idFactory: () => 'pour-server-ai',
    aiTutorRequiresApiKey: false,
    aiTutor: async ({ pour, apiKey, createdAt }) => ({
      id: 'diagnosis-server-ai',
      pourId: pour.id,
      createdAt,
      source: 'ai',
      patternGuess: pour.targetPattern,
      primaryIssue: {
        id: 'started-too-late',
        title: 'The design started too late',
      },
      secondaryIssues: [],
      visibleEvidence: ['The design is narrow and centered.'],
      correctionCue: apiKey
        ? 'The browser should not pass a real key here.'
        : 'Start the visible design earlier.',
      nextDrill: {
        title: 'Heart reset drill',
        steps: ['Set the base.', 'Push a wider circle.'],
      },
      confidence: {
        level: 'medium',
        reason: 'The image has enough visible contrast.',
      },
      followUpQuestion: 'Did the heart spread wider?',
      glossaryTerms: [],
      summary: 'Start earlier so the shape has room to spread.',
    }),
  });

  const result = await session.submitPour({
    file: {
      name: 'heart.png',
      size: 100_000,
      type: 'image/png',
    },
    imageDataUrl: 'data:image/png;base64,abc',
    targetPattern: 'heart',
  });

  assert.equal(result.ok, true);
  assert.equal(result.aiUsed, true);
  assert.equal(result.pour.diagnosis.source, 'ai');
  assert.equal(result.pour.diagnosis.correctionCue, 'Start the visible design earlier.');
});

test('falls back to the local tutor when AI diagnosis fails', async () => {
  const store = createRecordingStore();
  const session = createTutorSession({
    store,
    now: () => '2026-06-15T09:00:00.000Z',
    idFactory: () => 'pour-fallback',
    diagnosisIdFactory: () => 'diagnosis-fallback',
    aiTutor: async () => {
      throw new Error('network unavailable');
    },
  });

  const result = await session.submitPour({
    file: {
      name: 'heart.png',
      size: 100_000,
      type: 'image/png',
    },
    imageDataUrl: 'data:image/png;base64,abc',
    targetPattern: 'heart',
    problemHint: 'blobby and heavy',
    apiKey: 'sk-test',
  });

  assert.equal(result.ok, true);
  assert.equal(result.aiUsed, false);
  assert.match(result.fallbackReason, /network unavailable/i);
  assert.equal(result.pour.diagnosis.source, 'local-fallback');
  assert.equal(result.pour.diagnosis.primaryIssue.id, 'flow-too-fast');
  assert.equal(store.saved[0].diagnosis.id, 'diagnosis-fallback');
});

test('can block silent fallback when server-backed OpenAI quota fails', async () => {
  const store = createRecordingStore();
  const session = createTutorSession({
    store,
    aiTutorRequiresApiKey: false,
    fallbackOnAiError: false,
    aiTutor: async () => {
      throw new Error('OpenAI diagnosis failed 429: You exceeded your current quota, please check your plan and billing details.');
    },
  });

  const result = await session.submitPour({
    file: {
      name: 'heart.png',
      size: 100_000,
      type: 'image/png',
    },
    imageDataUrl: 'data:image/png;base64,abc',
    targetPattern: 'heart',
  });

  assert.equal(result.ok, false);
  assert.match(result.message, /quota is exhausted/i);
  assert.equal(store.saved.length, 0);
});

test('updates helpful ratings through the store', () => {
  const store = createRecordingStore();
  const session = createTutorSession({ store });
  const pour = {
    id: 'pour-1',
    createdAt: '2026-06-14T12:00:00.000Z',
    helpfulRating: null,
  };

  const updated = session.ratePour(pour, 'helpful');

  assert.equal(updated.helpfulRating, 'helpful');
  assert.equal(store.updated[0].helpfulRating, 'helpful');
});

function createRecordingStore() {
  return {
    saved: [],
    updated: [],
    savePour(pour) {
      this.saved.push(pour);
      return pour;
    },
    updatePour(pour) {
      this.updated.push(pour);
      return pour;
    },
  };
}
