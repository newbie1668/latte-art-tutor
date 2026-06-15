const OPENAI_RESPONSES_URL = 'https://api.openai.com/v1/responses';
const DEFAULT_MODEL = 'gpt-5.5';

const DIAGNOSIS_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: [
    'patternGuess',
    'summary',
    'primaryIssue',
    'secondaryIssues',
    'visibleEvidence',
    'correctionCue',
    'nextDrill',
    'confidence',
    'followUpQuestion',
    'glossaryTerms',
  ],
  properties: {
    patternGuess: { type: 'string' },
    summary: { type: 'string' },
    primaryIssue: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'title'],
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
      },
    },
    secondaryIssues: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'title'],
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
        },
      },
    },
    visibleEvidence: {
      type: 'array',
      items: { type: 'string' },
    },
    correctionCue: { type: 'string' },
    nextDrill: {
      type: 'object',
      additionalProperties: false,
      required: ['title', 'steps'],
      properties: {
        title: { type: 'string' },
        steps: {
          type: 'array',
          items: { type: 'string' },
        },
      },
    },
    confidence: {
      type: 'object',
      additionalProperties: false,
      required: ['level', 'reason'],
      properties: {
        level: {
          type: 'string',
          enum: ['low', 'medium', 'high'],
        },
        reason: { type: 'string' },
      },
    },
    followUpQuestion: { type: 'string' },
    glossaryTerms: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['term', 'definition'],
        properties: {
          term: { type: 'string' },
          definition: { type: 'string' },
        },
      },
    },
  },
};

export function buildAiTutorRequest({
  pour,
  model = DEFAULT_MODEL,
} = {}) {
  return {
    model,
    input: [
      {
        role: 'user',
        content: [
          {
            type: 'input_text',
            text: buildTutorPrompt(pour),
          },
          {
            type: 'input_image',
            image_url: pour.imageDataUrl,
          },
        ],
      },
    ],
    text: {
      format: {
        type: 'json_schema',
        name: 'latte_art_diagnosis',
        strict: true,
        schema: DIAGNOSIS_SCHEMA,
      },
    },
  };
}

export async function requestAiDiagnosis({
  pour,
  apiKey,
  fetchImpl = globalThis.fetch,
  createdAt = new Date().toISOString(),
  idFactory = createDiagnosisId,
  model = DEFAULT_MODEL,
} = {}) {
  if (!apiKey?.trim()) {
    throw new Error('OpenAI API key is required for AI tutor diagnosis.');
  }

  if (typeof fetchImpl !== 'function') {
    throw new Error('A fetch implementation is required for AI tutor diagnosis.');
  }

  const response = await fetchImpl(OPENAI_RESPONSES_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey.trim()}`,
    },
    body: JSON.stringify(buildAiTutorRequest({ pour, model })),
  });

  if (!response.ok) {
    throw new Error(await formatResponseError(response));
  }

  const payload = await response.json();
  const outputText = extractResponseText(payload);

  if (!outputText) {
    throw new Error('OpenAI response did not include diagnosis text.');
  }

  return normalizeAiDiagnosis({
    pour,
    aiPayload: JSON.parse(outputText),
    createdAt,
    idFactory,
  });
}

export function extractResponseText(responsePayload) {
  for (const output of responsePayload?.output ?? []) {
    if (output.type !== 'message') {
      continue;
    }

    for (const content of output.content ?? []) {
      if (content.type === 'output_text' && typeof content.text === 'string') {
        return content.text;
      }
    }
  }

  return '';
}

export function normalizeAiDiagnosis({
  pour,
  aiPayload,
  createdAt = new Date().toISOString(),
  idFactory = createDiagnosisId,
}) {
  const primaryIssue = normalizeIssue(aiPayload.primaryIssue, {
    id: 'uncertain-photo-read',
    title: 'The tutor needs a clearer read',
  });
  const nextDrill = normalizeDrill(aiPayload.nextDrill);

  return {
    id: idFactory(),
    pourId: pour.id,
    createdAt,
    source: 'ai',
    patternGuess: safeString(aiPayload.patternGuess, pour.targetPattern || 'heart'),
    primaryIssue,
    secondaryIssues: normalizeIssues(aiPayload.secondaryIssues),
    visibleEvidence: normalizeStringArray(
      aiPayload.visibleEvidence,
      ['The tutor could not find enough visible evidence in the response.'],
    ),
    correctionCue: safeString(
      aiPayload.correctionCue,
      'Retake a clear overhead photo and focus on one simple pour cue.',
    ),
    nextDrill,
    confidence: normalizeConfidence(aiPayload.confidence),
    followUpQuestion: safeString(
      aiPayload.followUpQuestion,
      'What changed in the next pour?',
    ),
    glossaryTerms: normalizeGlossaryTerms(aiPayload.glossaryTerms),
    summary: safeString(
      aiPayload.summary,
      `${primaryIssue.title}. Try ${nextDrill.title.toLowerCase()} next.`,
    ),
  };
}

function buildTutorPrompt(pour) {
  return [
    'You are a supportive latte art AI tutor inspired by the useful critique style of r/latteart.',
    'Diagnose the submitted latte art photo for a beginner and give one practical correction for the next pour.',
    'Be specific about visible evidence, but communicate uncertainty when a still photo cannot prove the cause.',
    'Avoid shaming language. Keep the response concise, warm, and actionable.',
    '',
    `Target pattern: ${pour.targetPattern || 'heart'}`,
    `Learner note: ${pour.userNote || 'None'}`,
    `Learner-selected issue hint: ${pour.problemHint || 'None'}`,
    `Context: ${formatContext(pour.context)}`,
  ].join('\n');
}

function formatContext(context = {}) {
  const entries = Object.entries(context)
    .filter(([, value]) => String(value ?? '').trim())
    .map(([key, value]) => `${key}: ${value}`);

  return entries.length ? entries.join(', ') : 'None provided';
}

function normalizeIssue(issue, fallback) {
  const safeFallback = fallback ?? {
    id: '',
    title: '',
  };

  return {
    id: slugify(safeString(issue?.id, safeFallback.id)),
    title: safeString(issue?.title, safeFallback.title),
  };
}

function normalizeIssues(issues) {
  if (!Array.isArray(issues)) {
    return [];
  }

  return issues
    .map((issue) => normalizeIssue(issue, null))
    .filter((issue) => issue.id && issue.title);
}

function normalizeDrill(drill) {
  return {
    title: safeString(drill?.title, 'Next pour reset drill'),
    steps: normalizeStringArray(drill?.steps, [
      'Take one clear overhead photo after the pour.',
      'Practice the single correction cue before adding complexity.',
    ]).slice(0, 4),
  };
}

function normalizeConfidence(confidence) {
  const level = String(confidence?.level ?? '').toLowerCase();

  return {
    level: ['low', 'medium', 'high'].includes(level) ? level : 'medium',
    reason: safeString(
      confidence?.reason,
      'Photo-only critique is a best estimate.',
    ),
  };
}

function normalizeGlossaryTerms(terms) {
  if (!Array.isArray(terms)) {
    return [];
  }

  return terms
    .map((entry) => ({
      term: safeString(entry?.term, ''),
      definition: safeString(entry?.definition, ''),
    }))
    .filter((entry) => entry.term && entry.definition);
}

function normalizeStringArray(values, fallback) {
  if (!Array.isArray(values)) {
    return fallback;
  }

  const normalized = values
    .map((value) => String(value ?? '').trim())
    .filter(Boolean);

  return normalized.length ? normalized : fallback;
}

function safeString(value, fallback) {
  const normalized = String(value ?? '').trim();
  return normalized || fallback;
}

function slugify(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function formatResponseError(response) {
  let body = '';

  if (typeof response.text === 'function') {
    body = await response.text();
  }

  const status = response.status ? ` ${response.status}` : '';
  const detail = body ? `: ${body.slice(0, 180)}` : '';
  return `OpenAI diagnosis failed${status}${detail}`;
}

function createDiagnosisId() {
  return `diagnosis-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
