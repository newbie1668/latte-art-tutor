import test from 'node:test';
import assert from 'node:assert/strict';

import diagnoseFunction from '../api/diagnose.js';

const originalApiKey = process.env.OPENAI_API_KEY;
const originalFetch = globalThis.fetch;

test.afterEach(() => {
  if (originalApiKey === undefined) {
    delete process.env.OPENAI_API_KEY;
  } else {
    process.env.OPENAI_API_KEY = originalApiKey;
  }

  globalThis.fetch = originalFetch;
});

test('rejects non-POST Vercel diagnosis requests', async () => {
  const response = await diagnoseFunction.fetch(new Request('https://example.com/api/diagnose'));
  const payload = await response.json();

  assert.equal(response.status, 405);
  assert.equal(response.headers.get('Allow'), 'POST');
  assert.match(payload.message, /post/i);
});

test('reports missing Vercel OpenAI key without calling OpenAI', async () => {
  delete process.env.OPENAI_API_KEY;

  const response = await diagnoseFunction.fetch(new Request('https://example.com/api/diagnose', {
    method: 'POST',
    body: JSON.stringify({
      pour: {
        id: 'pour-1',
        imageDataUrl: 'data:image/png;base64,abc',
      },
    }),
  }));
  const payload = await response.json();

  assert.equal(response.status, 503);
  assert.match(payload.message, /openai key/i);
});

test('returns an AI diagnosis through the Vercel function', async () => {
  process.env.OPENAI_API_KEY = 'sk-test';
  globalThis.fetch = async () => ({
    ok: true,
    async json() {
      return {
        output: [
          {
            type: 'message',
            content: [
              {
                type: 'output_text',
                text: JSON.stringify({
                  patternGuess: 'heart',
                  summary: 'The heart starts too late and stays narrow.',
                  primaryIssue: {
                    id: 'started-too-late',
                    title: 'The design started too late',
                  },
                  secondaryIssues: [],
                  visibleEvidence: [
                    'The white shape is clustered in the center.',
                  ],
                  correctionCue: 'Start the visible design earlier.',
                  nextDrill: {
                    title: 'Heart reset drill',
                    steps: [
                      'Set the base to half full.',
                      'Push one wide white circle.',
                    ],
                  },
                  confidence: {
                    level: 'medium',
                    reason: 'The image is clear enough for a first read.',
                  },
                  followUpQuestion: 'Did the next heart spread wider?',
                  glossaryTerms: [],
                }),
              },
            ],
          },
        ],
      };
    },
  });

  const response = await diagnoseFunction.fetch(new Request('https://example.com/api/diagnose', {
    method: 'POST',
    body: JSON.stringify({
      pour: {
        id: 'pour-1',
        imageDataUrl: 'data:image/png;base64,abc',
        targetPattern: 'heart',
      },
    }),
  }));
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.equal(payload.diagnosis.source, 'ai');
  assert.equal(payload.diagnosis.primaryIssue.id, 'started-too-late');
});
