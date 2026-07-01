import { requestAiDiagnosis } from '../src/services/aiTutor.js';

export default {
  async fetch(request) {
    if (request.method !== 'POST') {
      return respondJson({
        message: 'Use POST to ask the AI tutor for a diagnosis.',
      }, {
        status: 405,
        headers: {
          Allow: 'POST',
        },
      });
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey?.trim()) {
      return respondJson({
        message: 'OpenAI key is not configured. Add OPENAI_API_KEY in Vercel project settings.',
      }, {
        status: 503,
      });
    }

    let payload;

    try {
      payload = await request.json();
    } catch {
      return respondJson({
        message: 'The tutor request was not valid JSON.',
      }, {
        status: 400,
      });
    }

    if (!payload?.pour?.imageDataUrl) {
      return respondJson({
        message: 'The tutor needs a pour photo before it can diagnose.',
      }, {
        status: 400,
      });
    }

    try {
      const diagnosis = await requestAiDiagnosis({
        pour: payload.pour,
        apiKey,
        model: process.env.OPENAI_MODEL || undefined,
        createdAt: new Date().toISOString(),
      });

      return respondJson({ diagnosis });
    } catch (error) {
      console.error(error);
      return respondJson({
        message: error instanceof Error ? error.message : 'OpenAI tutor could not diagnose this pour.',
      }, {
        status: 502,
      });
    }
  },
};

function respondJson(payload, {
  status = 200,
  headers = {},
} = {}) {
  return Response.json(payload, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      ...headers,
    },
  });
}
