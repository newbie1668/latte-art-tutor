import test from 'node:test';
import assert from 'node:assert/strict';

import { requestServerDiagnosis } from '../src/services/serverTutor.js';

const diagnosis = {
  id: 'diagnosis-server',
  pourId: 'pour-1',
  createdAt: '2026-07-01T10:00:00.000Z',
  source: 'ai',
  patternGuess: 'heart',
  primaryIssue: {
    id: 'started-too-late',
    title: 'The design started too late',
  },
  secondaryIssues: [],
  visibleEvidence: ['The white shape stays narrow in the center.'],
  correctionCue: 'Start the visible design earlier.',
  nextDrill: {
    title: 'Heart reset drill',
    steps: ['Push a wide base.', 'Pull through once.'],
  },
  confidence: {
    level: 'medium',
    reason: 'The photo is clear enough for a first read.',
  },
  followUpQuestion: 'Did the base spread wider next time?',
  glossaryTerms: [],
  summary: 'Start the design earlier so the heart can spread.',
};

test('posts the pour to the local diagnosis proxy', async () => {
  const fetchCalls = [];
  const fetchImpl = async (url, options) => {
    fetchCalls.push({ url, options });

    return {
      ok: true,
      status: 200,
      async json() {
        return { diagnosis };
      },
    };
  };

  const result = await requestServerDiagnosis({
    pour: {
      id: 'pour-1',
      imageDataUrl: 'data:image/png;base64,abc',
    },
    fetchImpl,
  });

  assert.equal(fetchCalls[0].url, '/api/diagnose');
  assert.equal(fetchCalls[0].options.method, 'POST');
  assert.equal(fetchCalls[0].options.headers['Content-Type'], 'application/json');
  assert.deepEqual(JSON.parse(fetchCalls[0].options.body).pour.id, 'pour-1');
  assert.equal(result, diagnosis);
});

test('surfaces diagnosis proxy errors for session fallback', async () => {
  await assert.rejects(
    requestServerDiagnosis({
      pour: {
        id: 'pour-1',
        imageDataUrl: 'data:image/png;base64,abc',
      },
      fetchImpl: async () => ({
        ok: false,
        status: 503,
        async json() {
          return {
            message: 'OpenAI key is not configured.',
          };
        },
      }),
    }),
    /key is not configured/i,
  );
});
