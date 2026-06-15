import { getDrill, getIssue, glossaryEntries } from '../domain/diagnosis.js';

const PHOTO_QUALITY_PROBLEMS = new Set(['blurry', 'dark', 'not-latte-art']);

export function diagnosePour(pour, {
  photoQuality = 'good',
  createdAt = new Date().toISOString(),
  idFactory = createDiagnosisId,
  source = 'local-fallback',
} = {}) {
  const issue = PHOTO_QUALITY_PROBLEMS.has(photoQuality)
    ? getIssue('photo-quality')
    : getIssue(selectIssueId(pour.problemHint || pour.userNote || ''));
  const drill = getDrill(pour.targetPattern);
  const confidenceLevel = issue.id === 'photo-quality' ? 'low' : confidenceForHint(pour.problemHint || pour.userNote || '');

  return {
    id: idFactory(),
    pourId: pour.id,
    createdAt,
    source,
    patternGuess: pour.targetPattern || 'heart',
    primaryIssue: {
      id: issue.id,
      title: issue.title,
    },
    secondaryIssues: issue.id === 'photo-quality' ? [] : buildSecondaryIssues(issue.id),
    visibleEvidence: issue.evidence,
    correctionCue: issue.cue,
    nextDrill: drill,
    confidence: {
      level: confidenceLevel,
      reason: confidenceLevel === 'high'
        ? 'Matched from the issue you described and the selected practice target.'
        : 'Photo-only critique is a best estimate; a short pour video would improve certainty.',
    },
    followUpQuestion: issue.id === 'photo-quality'
      ? 'Can you retake it from directly above the cup with brighter light?'
      : 'What changed in your milk texture or flow on the next pour?',
    glossaryTerms: glossaryEntries(issue.terms),
    summary: issue.summary,
  };
}

function selectIssueId(text) {
  const normalized = text.toLowerCase();

  if (matchesAny(normalized, ['blurry', 'dark', 'not latte', 'not coffee'])) {
    return 'photo-quality';
  }

  if (matchesAny(normalized, ['foam', 'bubbly', 'thin milk', 'stiff milk', 'texture'])) {
    return 'milk-texture';
  }

  if (matchesAny(normalized, ['contrast', 'washed', 'crema', 'muddy'])) {
    return 'low-contrast';
  }

  if (matchesAny(normalized, ['narrow', 'middle', 'center', 'small', 'not wide'])) {
    return 'started-too-late';
  }

  if (matchesAny(normalized, ['high', 'sink', 'sinking', 'submerged'])) {
    return 'pitcher-too-high';
  }

  if (matchesAny(normalized, ['slow', 'thin line', 'flat'])) {
    return 'flow-too-slow';
  }

  if (matchesAny(normalized, ['fast', 'blob', 'blobby', 'heavy'])) {
    return 'flow-too-fast';
  }

  if (matchesAny(normalized, ['off center', 'off-center', 'crooked', 'side'])) {
    return 'symmetry';
  }

  if (matchesAny(normalized, ['pull', 'drag', 'finish'])) {
    return 'pull-through';
  }

  return 'started-too-late';
}

function confidenceForHint(text) {
  return text.trim().length > 8 ? 'high' : 'medium';
}

function buildSecondaryIssues(primaryIssueId) {
  if (primaryIssueId === 'started-too-late') {
    return [getIssue('flow-too-slow')].map(toIssueSummary);
  }

  if (primaryIssueId === 'milk-texture') {
    return [getIssue('low-contrast')].map(toIssueSummary);
  }

  return [];
}

function toIssueSummary(issue) {
  return {
    id: issue.id,
    title: issue.title,
  };
}

function matchesAny(text, needles) {
  return needles.some((needle) => text.includes(needle));
}

function createDiagnosisId() {
  return `diagnosis-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
