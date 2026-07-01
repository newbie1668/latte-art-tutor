# Pour Tutor Project Guide

Use this file when working in Claude Code or any agentic CLI.

## Project

Pour Tutor is a dependency-free mobile web app for beginner latte art practice. The core loop is:

1. Open the app and see today's practice focus.
2. Add a latte art photo.
3. Receive an AI tutor diagnosis when `OPENAI_API_KEY` is configured in `.env`.
4. Fall back to the local diagnosis engine when AI is unavailable.
5. Save the critique, note whether it helped, and return next time to the last mistake/cue.

The product spec is `docs/product-requirements.md`; treat it as the implementation gate.

## Commands

- Run locally: `npm run serve`
- Run tests: `npm test`
- Run syntax checks: `npm run check`
- Run all verification: `npm run verify`

Requires Node.js 20 or newer. There is no install step and no third-party runtime dependency.

## Architecture

- `index.html`: app entry.
- `scripts/serve.mjs`: local static server plus `/api/diagnose` proxy that reads `OPENAI_API_KEY` from `.env`.
- `api/diagnose.js`: Vercel Function for production `/api/diagnose`, reading `OPENAI_API_KEY` from Vercel Environment Variables.
- `src/app.js`: browser UI and interaction wiring.
- `src/styles.css`: responsive mobile-first styling.
- `src/domain/pour.js`: pour validation and update helpers.
- `src/domain/diagnosis.js`: latte-art taxonomy, glossary, and drills.
- `src/services/aiTutor.js`: OpenAI Responses API request builder and structured output normalization.
- `src/services/serverTutor.js`: browser-side call to the local AI diagnosis proxy.
- `src/services/diagnosisEngine.js`: local tutor fallback.
- `src/services/tutorSession.js`: submit/rate orchestration with AI fallback.
- `src/services/practiceFocus.js`: next-open coaching cue from saved pours.
- `src/services/pourStore.js`: localStorage persistence.
- `src/services/progress.js`: streaks, counts, and recurring issues.
- `tests/*.test.mjs`: Node test suite.

## Working Rules

- Keep the app dependency-free unless there is a strong reason to add a dependency.
- Keep diagnosis output normalized to the shared `Diagnosis` shape.
- Do not put secrets in the client. Keep the OpenAI key in `.env`, which is ignored by Git.
- If changing behavior, add or update tests first.
- After changes, run `npm run verify`.
