# Latte Art Tutor V1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a dependency-free mobile web app where a beginner can upload a latte-art photo, receive structured tutor feedback, and track daily progress.

**Architecture:** The app is a static web application with domain logic isolated from UI code. The diagnosis engine returns an AI-ready structured object, local storage persists pours, and UI components render a private Reddit-style critique feed.

**Tech Stack:** HTML, CSS, vanilla JavaScript modules, Node built-in test runner, localStorage.

---

## File Structure

- `index.html`: App entry point and root container.
- `package.json`: Scripts for tests and a local static server.
- `src/styles.css`: Mobile-first visual system and responsive layout.
- `src/app.js`: UI rendering, event handling, file upload flow, and app state orchestration.
- `src/domain/pour.js`: Pour creation, file validation, note updates, and helpful rating updates.
- `src/domain/diagnosis.js`: Diagnosis taxonomy, glossary, target patterns, and drill content.
- `src/services/diagnosisEngine.js`: Local v1 diagnosis engine.
- `src/services/pourStore.js`: localStorage-backed persistence.
- `src/services/progress.js`: Practice stats and recurring issue summaries.
- `tests/pour.test.mjs`: Pour creation and validation tests.
- `tests/diagnosisEngine.test.mjs`: Diagnosis behavior tests.
- `tests/pourStore.test.mjs`: Persistence tests with fake storage.
- `tests/progress.test.mjs`: Progress aggregation tests.

## Task 1: Scaffold Testable Domain Contracts

**Files:**
- Create: `package.json`
- Create: `src/domain/pour.js`
- Create: `tests/pour.test.mjs`

- [ ] **Step 1: Write failing pour domain tests**

Create `tests/pour.test.mjs` with tests for image validation, default heart target, note trimming, and helpful rating updates.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/pour.test.mjs`
Expected: FAIL because `src/domain/pour.js` does not exist.

- [ ] **Step 3: Implement minimal pour domain**

Create `src/domain/pour.js` with `validateImageFile`, `createPour`, `updatePourNote`, and `setHelpfulRating`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/pour.test.mjs`
Expected: PASS.

## Task 2: Build Diagnosis Taxonomy And Engine

**Files:**
- Create: `src/domain/diagnosis.js`
- Create: `src/services/diagnosisEngine.js`
- Create: `tests/diagnosisEngine.test.mjs`

- [ ] **Step 1: Write failing diagnosis tests**

Cover required output fields, invalid photo quality handling, issue selection from selected problem hints, target-specific drills, and glossary terms.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/diagnosisEngine.test.mjs`
Expected: FAIL because diagnosis modules do not exist.

- [ ] **Step 3: Implement taxonomy and local diagnosis engine**

Return structured diagnoses with primary issue, evidence, correction cue, next drill, confidence, follow-up question, glossary terms, and friendly summary.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/diagnosisEngine.test.mjs`
Expected: PASS.

## Task 3: Add Persistence And Progress Logic

**Files:**
- Create: `src/services/pourStore.js`
- Create: `src/services/progress.js`
- Create: `tests/pourStore.test.mjs`
- Create: `tests/progress.test.mjs`

- [ ] **Step 1: Write failing store and progress tests**

Cover newest-first listing, refresh-safe serialization, corrupt storage fallback, unique practice day counts, streaks, and recurring issues.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- tests/pourStore.test.mjs tests/progress.test.mjs`
Expected: FAIL because services do not exist.

- [ ] **Step 3: Implement store and progress services**

Use dependency injection for storage so tests do not need browser localStorage.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- tests/pourStore.test.mjs tests/progress.test.mjs`
Expected: PASS.

## Task 4: Build Mobile App UI

**Files:**
- Create: `index.html`
- Create: `src/app.js`
- Create: `src/styles.css`

- [ ] **Step 1: Create static app shell**

Render a root app with a header, progress strip, upload composer, feed, and glossary drawer.

- [ ] **Step 2: Wire capture and diagnosis flow**

Connect file selection, preview, validation, target pattern, problem hint, notes, diagnosis creation, saving, helpful rating, and note editing.

- [ ] **Step 3: Add empty, error, and populated states**

Show a first-pour empty state, unsupported file/oversize messages, and reverse-chronological critique cards.

- [ ] **Step 4: Add responsive visual polish**

Use a tactile coffee-craft visual direction with real image previews, thumb-friendly controls, stable card dimensions, and no overlapping mobile text.

## Task 5: Verify And Audit

**Files:**
- Modify as needed based on findings.

- [ ] **Step 1: Run full test suite**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 2: Run local app**

Run: `npm run serve`
Expected: static server starts and serves `index.html`.

- [ ] **Step 3: Browser-check mobile and desktop**

Open the local app, inspect a 390px mobile viewport and a desktop viewport, submit a sample image, refresh, and verify the pour persists.

- [ ] **Step 4: Requirement audit**

Check every P0 requirement in `docs/product-requirements.md` against tests, code, or browser evidence.
