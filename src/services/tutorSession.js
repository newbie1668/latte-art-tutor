import { createPour, setHelpfulRating, validateImageFile } from '../domain/pour.js';
import { diagnosePour } from './diagnosisEngine.js';

export function createTutorSession({
  store,
  now = () => new Date().toISOString(),
  idFactory,
  diagnosisIdFactory,
  aiTutor = null,
  aiTutorRequiresApiKey = true,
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
    const diagnosis = await diagnoseWithTutor({
      pour,
      apiKey,
      aiTutor,
      aiTutorRequiresApiKey,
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
      onFallback(error instanceof Error ? error.message : 'AI tutor unavailable');
    }
  }

  return diagnosePour(pour, {
    photoQuality,
    createdAt,
    idFactory: diagnosisIdFactory,
    source: 'local-fallback',
  });
}
