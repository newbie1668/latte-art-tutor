import test from 'node:test';
import assert from 'node:assert/strict';

import { createPour } from '../src/domain/pour.js';
import { diagnosePour } from '../src/services/diagnosisEngine.js';

test('returns the structured tutor fields required by the PRD', () => {
  const pour = createPour({
    imageDataUrl: 'data:image/png;base64,abc',
    targetPattern: 'heart',
    userNote: 'Trying to get a wider base',
    idFactory: () => 'pour-1',
  });

  const diagnosis = diagnosePour(pour, {
    createdAt: '2026-06-14T12:01:00.000Z',
    idFactory: () => 'diagnosis-1',
  });

  assert.equal(diagnosis.id, 'diagnosis-1');
  assert.equal(diagnosis.pourId, 'pour-1');
  assert.equal(diagnosis.patternGuess, 'heart');
  assert.equal(typeof diagnosis.summary, 'string');
  assert.equal(typeof diagnosis.primaryIssue.title, 'string');
  assert.ok(diagnosis.visibleEvidence.length > 0);
  assert.equal(typeof diagnosis.correctionCue, 'string');
  assert.equal(typeof diagnosis.nextDrill.title, 'string');
  assert.ok(diagnosis.nextDrill.steps.length > 0);
  assert.match(diagnosis.confidence.level, /low|medium|high/);
  assert.equal(typeof diagnosis.followUpQuestion, 'string');
  assert.ok(Array.isArray(diagnosis.glossaryTerms));
  assert.doesNotMatch(diagnosis.summary.toLowerCase(), /terrible|awful|failed/);
});

test('asks for a better capture when photo quality prevents critique', () => {
  const pour = createPour({
    imageDataUrl: 'data:image/png;base64,abc',
    idFactory: () => 'pour-1',
  });

  const diagnosis = diagnosePour(pour, {
    photoQuality: 'blurry',
    idFactory: () => 'diagnosis-1',
  });

  assert.equal(diagnosis.primaryIssue.id, 'photo-quality');
  assert.equal(diagnosis.confidence.level, 'low');
  assert.match(diagnosis.followUpQuestion, /retake/i);
  assert.match(diagnosis.correctionCue, /light/i);
});

test('maps a narrow-art hint to starting the design earlier', () => {
  const pour = createPour({
    imageDataUrl: 'data:image/png;base64,abc',
    problemHint: 'The art is too narrow and stuck in the middle',
    idFactory: () => 'pour-1',
  });

  const diagnosis = diagnosePour(pour, {
    idFactory: () => 'diagnosis-1',
  });

  assert.equal(diagnosis.primaryIssue.id, 'started-too-late');
  assert.match(diagnosis.visibleEvidence.join(' '), /narrow/i);
  assert.match(diagnosis.correctionCue, /start.*earlier/i);
});

test('returns target-specific drills for different beginner patterns', () => {
  const heartPour = createPour({
    imageDataUrl: 'data:image/png;base64,abc',
    targetPattern: 'heart',
    idFactory: () => 'pour-heart',
  });
  const rosettaPour = createPour({
    imageDataUrl: 'data:image/png;base64,abc',
    targetPattern: 'rosetta',
    idFactory: () => 'pour-rosetta',
  });

  assert.match(diagnosePour(heartPour).nextDrill.title, /heart/i);
  assert.match(diagnosePour(rosettaPour).nextDrill.title, /rosetta/i);
});

test('includes short glossary definitions for beginner technique terms', () => {
  const pour = createPour({
    imageDataUrl: 'data:image/png;base64,abc',
    problemHint: 'My flow is slow and the cup was flat',
    idFactory: () => 'pour-1',
  });

  const diagnosis = diagnosePour(pour, {
    idFactory: () => 'diagnosis-1',
  });

  const terms = diagnosis.glossaryTerms.map((entry) => entry.term);

  assert.ok(terms.includes('flow rate'));
  assert.ok(terms.includes('cup tilt'));
  assert.ok(diagnosis.glossaryTerms.every((entry) => entry.definition.length <= 130));
});
