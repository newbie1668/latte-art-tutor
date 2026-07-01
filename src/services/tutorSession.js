import { createPour, setHelpfulRating, validateImageFile } from '../domain/pour.js';
import { diagnosePour } from './diagnosisEngine.js';

export function createTutorSession({
  store,
  now = () => new Date().toISOString(),
  idFactory,
  diagnosisIdFactory,
  aiTutor = null,
  aiTutorRequiresApiKey = true,
  fallbackOnAiError = true,
} = {}) {
  async function submitPour({
    file,
    imageDataUrl,
    targetPattern = 'heart',
    problemHint = '',
    userNote = '',
    context = {},
    photoQuality = 'good',
    apiKey = '',
  }) {
    const validation = validateImageFile(file);

    if (!validation.valid) {
      return {
        ok: false,
        message: validation.message,
      };
    }

    const createdAt = now();
    let aiUsed = false;
    let fallbackReason = '';
    const pour = createPour({
      imageDataUrl,
      targetPattern,
      problemHint,
      userNote,
      context,
      createdAt,
      idFactory,
    });
    let diagnosis;

    try {
      diagnosis = await diagnoseWithTutor({
        pour,
        apiKey,
        aiTutor,
        aiTutorRequiresApiKey,
        fallbackOnAiError,
        photoQuality,
        createdAt,
        diagnosisIdFactory,
        onAiUsed() {
          aiUsed = true;
        },
        onFallback(reason) {
          fallbackReason = reason;
        },
      });
    } catch (error) {
      return {
        ok: false,
        message: formatAiFailureMessage(error),
      };
    }
    const diagnosedPour = {
      ...pour,
      diagnosis,
    };

    store.savePour(diagnosedPour);

    return {
      ok: true,
      pour: diagnosedPour,
      aiUsed,
      fallbackReason: fallbackReason || undefined,
    };
  }

  function ratePour(pour, helpfulRating) {
    const updated = setHelpfulRating(pour, helpfulRating, now());
    store.updatePour(updated);
    return updated;
  }

  return {
    submitPour,
    ratePour,
  };
}

async function diagnoseWithTutor({
  pour,
  apiKey,
  aiTutor,
  aiTutorRequiresApiKey,
  fallbackOnAiError,
  photoQuality,
  createdAt,
  diagnosisIdFactory,
  onAiUsed,
  onFallback,
}) {
  if (typeof aiTutor === 'function' && (!aiTutorRequiresApiKey || apiKey)) {
    try {
      const diagnosis = await aiTutor({
        pour,
        apiKey,
        createdAt,
        idFactory: diagnosisIdFactory,
        photoQuality,
      });
      onAiUsed();
      return diagnosis;
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'AI tutor unavailable';
      onFallback(reason);

      if (!fallbackOnAiError) {
        throw new Error(reason);
      }
    }
  }

  return diagnosePour(pour, {
    photoQuality,
    createdAt,
    idFactory: diagnosisIdFactory,
    source: 'local-fallback',
  });
}

function formatAiFailureMessage(error) {
  const reason = error instanceof Error ? error.message : String(error ?? '');
  const normalized = reason.toLowerCase();

  if (normalized.includes('quota') || normalized.includes('billing') || normalized.includes(' 429')) {
    return 'OpenAI quota is exhausted. Add billing or credits in OpenAI, then try this photo again.';
  }

  if (normalized.includes('openai key') || normalized.includes('api key')) {
    return 'OpenAI is not configured for this deployment. Add OPENAI_API_KEY in Vercel, then redeploy.';
  }

  if (normalized.includes('valid image') || normalized.includes('could not read')) {
    return 'OpenAI could not read that photo. Try a clearer JPEG, PNG, or WebP image.';
  }

  return 'AI tutor is unavailable right now. Try again in a moment.';
}
