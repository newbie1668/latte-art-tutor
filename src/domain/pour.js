const MAX_IMAGE_BYTES = 6_000_000;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VALID_HELPFUL_RATINGS = new Set(['helpful', 'not-helpful']);

export function validateImageFile(file) {
  if (!file) {
    return {
      valid: false,
      message: 'Choose a latte art photo before asking for feedback.',
    };
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return {
      valid: false,
      message: 'Use a JPEG, PNG, or WebP photo of your pour.',
    };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      message: 'Use a photo under 6 MB so the tutor can respond quickly.',
    };
  }

  return { valid: true, message: '' };
}

export function createPour({
  imageDataUrl,
  targetPattern = 'heart',
  userNote = '',
  context = {},
  createdAt = new Date().toISOString(),
  problemHint = '',
  idFactory = createId,
}) {
  return {
    id: idFactory(),
    createdAt,
    updatedAt: createdAt,
    imageDataUrl,
    targetPattern,
    problemHint,
    userNote: userNote.trim(),
    context: {
      milkType: context.milkType ?? '',
      cupSize: context.cupSize ?? '',
      pitcherSize: context.pitcherSize ?? '',
      machine: context.machine ?? '',
      beans: context.beans ?? '',
    },
    diagnosis: null,
    helpfulRating: null,
  };
}

export function updatePourNote(pour, userNote, updatedAt = new Date().toISOString()) {
  return {
    ...pour,
    userNote: userNote.trim(),
    updatedAt,
  };
}

export function setHelpfulRating(pour, helpfulRating, updatedAt = new Date().toISOString()) {
  if (helpfulRating !== null && !VALID_HELPFUL_RATINGS.has(helpfulRating)) {
    throw new Error(`Unknown helpful rating: ${helpfulRating}`);
  }

  return {
    ...pour,
    helpfulRating,
    updatedAt,
  };
}

function createId() {
  return `pour-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
