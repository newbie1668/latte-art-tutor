import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildAiTutorRequest,
  extractResponseText,
  requestAiDiagnosis,
} from '../src/services/aiTutor.js';

const pour = {
  id: 'pour-1',
  createdAt: '2026-06-15T08:30:00.000Z',
  imageDataUrl: 'data:image/png;base64,abc',
  targetPattern: 'heart',
  problemHint: 'too narrow in the middle',
  userNote: 'Trying to get the base wider',
  context: {
    milkType: 'whole milk',
    cupSize: '6 oz',
    pitcherSize: '',
    machine: '',
    beans: '',
  },
};

test('builds a Responses API request with image input and a strict diagnosis schema', () => {
  const request = buildAiTutorRequest({
    pour,
    model: 'gpt-test',
  });

  assert.equal(request.model, 'gpt-test');
  assert.equal(request.input[0].role, 'user');
  assert.equal(request.input[0].content[0].type, 'input_text');
  assert.match(request.input[0].content[0].text, /r\/latteart/i);
  assert.doesNotMatch(request.input[0].content[0].text, /Learner-selected issue hint/i);
  assert.equal(request.input[0].content[1].type, 'input_image');
  assert.equal(request.input[0].content[1].image_url, pour.imageDataUrl);
  assert.equal(request.text.format.type, 'json_schema');
  assert.equal(request.text.format.strict, true);
  assert.equal(request.text.format.schema.required.includes('primaryIssue'), true);
});

test('extracts text from the Responses API message output shape', () => {
  const text = extractResponseText({
    output: [
      {
        type: 'message',
        content: [
          {
            type: 'output_text',
            text: '{"summary":"Looks narrow."}',
          },
        ],
      },
    ],
  });

  assert.equal(text, '{"summary":"Looks narrow."}');
});

test('posts to the OpenAI Responses API and normalizes AI diagnosis output', async () => {
  const fetchCalls = [];
  const fetchImpl = async (url, options) => {
    fetchCalls.push({ url, options });

    return {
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
                    summary: 'The base is readable, but the heart starts too late and stays tight.',
                    primaryIssue: {
                      id: 'started-too-late',
                      title: 'The design started too late',
                    },
                    secondaryIssues: [
                      {
                        id: 'flow-too-slow',
                        title: 'Flow is too slow to spread the shape',
                      },
                    ],
                    visibleEvidence: [
                      'The white shape is clustered in the center instead of spreading while the cup is tilted.',
                    ],
                    correctionCue: 'Start the visible pour earlier and push a wider white base before pulling through.',
                    nextDrill: {
                      title: 'Earlier heart start drill',
                      steps: [
                        'Set the base to half full.',
                        'Lower the spout early and push one wide circle.',
                        'Lift slightly and pull through once.',
                      ],
                    },
                    confidence: {
                      level: 'high',
                      reason: 'The photo and learner note point to the same issue.',
                    },
                    followUpQuestion: 'Did the white base spread wider on the next pour?',
                    glossaryTerms: [
                      {
                        term: 'cup tilt',
                        definition: 'Tilting the cup brings the surface closer to the spout.',
                      },
                    ],
                  }),
                },
              ],
            },
          ],
        };
      },
    };
  };

  const diagnosis = await requestAiDiagnosis({
    pour,
    apiKey: 'sk-test',
    fetchImpl,
    createdAt: '2026-06-15T08:31:00.000Z',
    idFactory: () => 'diagnosis-ai-1',
    model: 'gpt-test',
  });

  assert.equal(fetchCalls[0].url, 'https://api.openai.com/v1/responses');
  assert.equal(fetchCalls[0].options.method, 'POST');
  assert.equal(fetchCalls[0].options.headers.Authorization, 'Bearer sk-test');
  assert.equal(diagnosis.id, 'diagnosis-ai-1');
  assert.equal(diagnosis.pourId, 'pour-1');
  assert.equal(diagnosis.source, 'ai');
  assert.equal(diagnosis.primaryIssue.id, 'started-too-late');
  assert.equal(diagnosis.nextDrill.steps.length, 3);
  assert.equal(diagnosis.confidence.level, 'high');
});

test('fails fast when an API key is not available', async () => {
  await assert.rejects(
    requestAiDiagnosis({
      pour,
      apiKey: '',
      fetchImpl: async () => {
        throw new Error('should not call fetch');
      },
    }),
    /OpenAI API key/i,
  );
});
