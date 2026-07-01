# Latte Art Tutor Engineering Plan

Status: Final v1 execution strategy
Date: 2026-06-15

## Build Strategy

Start with a mobile-first single-user web app that proves the full learning loop: capture a pour, create a critique post, receive a structured AI tutor diagnosis, save progress, and review the last mistake on the next open. The first build keeps diagnosis logic modular so real multimodal AI and local fallback output both normalize into the same diagnosis shape.

## Recommended Stack

- Framework: Static HTML, CSS, and vanilla JavaScript modules.
- Styling: One scoped CSS file with responsive mobile-first layout.
- AI: Local and Vercel `/api/diagnose` proxies plus OpenAI Responses API adapter with strict structured output and dependency-injected fetch.
- State: JavaScript state plus localStorage for v1 practice history.
- Testing: Node's built-in test runner for AI request contracts, diagnosis, storage, progress, return focus, and validation logic.
- Browser verification: Rendered viewport checks for mobile and desktop, plus manual live-server pass before public deployment.

Rationale: a dependency-free static app is the fastest reliable route to a portable working mobile web app. The data model still stays shaped like a future backend or AI contract.

## Implementation Phases

### Phase 0: Spec Finalization

Deliverables:

- Final v1 PRD.
- Final engineering plan.
- Decision record for real AI later, local-only history now, heart-first default, and private Reddit-style feed.

Exit criteria:

- PRD open questions are resolved into explicit v1 assumptions.

### Phase 1: App Shell And Data Contracts

Deliverables:

- Static app scaffold.
- Mobile app shell with feed, capture action, diagnosis detail, and progress surfaces.
- Typed Pour and Diagnosis models.
- Local persistence adapter.

Tests first:

- Pour records can be created, listed newest-first, updated with diagnosis, and persisted.
- Empty and populated feed states render correctly.

### Phase 2: Capture And Critique Flow

Deliverables:

- Camera/file upload input.
- Image preview, replace/remove behavior, and validation states.
- New critique post composer with target pattern and note fields.

Tests first:

- Submitting without image blocks diagnosis.
- Replacing an image updates preview state.
- Valid submission creates a pour draft.

### Phase 3: AI Tutor And Diagnosis Fallback

Deliverables:

- OpenAI Responses API request builder for image-plus-text tutor critique.
- Strict structured output schema that returns a normalized `Diagnosis`.
- Local fallback diagnosis engine using input context and photo-quality placeholders.
- Diagnosis taxonomy from the PRD.
- Helpful, beginner-friendly tutor response formatting.
- Confidence and follow-up prompt.

Tests first:

- AI request includes the image input and strict diagnosis schema.
- AI response text is parsed and normalized into the app diagnosis shape.
- Submit flow uses AI when configured and falls back locally when unavailable.
- Engine always returns required diagnosis fields.
- Invalid/non-latte photo states return a capture-quality diagnosis.
- Each supported target pattern can produce a relevant drill.

### Phase 4: Return Focus, History, And Progress

Deliverables:

- Today's focus card based on the latest saved diagnosis.
- Reverse chronological pour feed.
- Recurring issue summary.
- Practice streak/count.
- Helpful/not helpful rating.
- Notes editing.

Tests first:

- Latest diagnosed pour produces the next-open practice focus.
- Progress counts unique practice days.
- Recurring issues aggregate from saved diagnoses.
- Helpful rating persists.

### Phase 5: Visual Polish And Mobile Verification

Deliverables:

- Production-grade mobile UI inspired by coffee craft and Reddit critique patterns.
- Thumb-friendly bottom action.
- Accessible labels, focus states, and color contrast checks.
- Responsive desktop fallback.

Verification:

- Unit and component tests pass.
- Build succeeds.
- In-app browser verifies the 390px mobile viewport and a desktop viewport.
- Capture flow, diagnosis flow, and persistence are manually checked.

## Architecture Notes

Keep the diagnosis boundary explicit:

- UI calls `createTutorSession().submitPour(input)`.
- The session tries the server-backed AI tutor adapter and falls back locally if it is unavailable.
- AI and local fallback both return a structured `Diagnosis`.
- The UI should not depend on how the diagnosis was generated.

Suggested module boundaries after implementation begins:

- `src/domain/pour.js`: data shape helpers and validation.
- `src/domain/diagnosis.js`: diagnosis taxonomy and result helpers.
- `api/diagnose.js`: Vercel production diagnosis endpoint.
- `src/services/aiTutor.js`: OpenAI Responses API request, response parsing, and diagnosis normalization.
- `src/services/serverTutor.js`: browser-side request to the local diagnosis proxy.
- `src/services/diagnosisEngine.js`: local v1 diagnosis logic.
- `src/services/tutorSession.js`: submit/rate orchestration with AI fallback.
- `src/services/practiceFocus.js`: next-open practice cue from saved diagnoses.
- `src/services/pourStore.js`: local persistence adapter.
- `src/services/progress.js`: streak, counts, and recurring issue calculations.
- `src/app.js`: mobile UI composition and interaction state.
- `src/styles.css`: responsive visual system.

## Design Direction

The app should feel like a private latte-art subreddit with a coach sitting beside it:

- Visual tone: warm cafe craft, tactile, image-led, not beige-only or generic AI-gradient.
- Layout: mobile feed with post cards, bottom camera action, and threaded tutor response blocks.
- Motion: light, purposeful transitions for image submission and diagnosis appearing.
- Controls: icon-led buttons with text only where it clarifies the action.
- Copy: direct, kind, and specific.

## Acceptance Gates

Before calling the implementation complete:

- Every P0 PRD requirement has direct evidence in code, tests, or browser verification.
- Core behavior has failing-then-passing tests where implementation changed behavior.
- The app runs locally and can be tried in a browser.
- No overlapping or clipped text appears on mobile viewport checks.
- Local persistence works across refresh.
- The diagnosis experience returns useful structured feedback for at least five representative sample states.

## Known Tradeoffs

- Local persistence is fast for v1 but not cross-device.
- Static browser clients cannot safely own production API keys, so the local server reads the key from ignored `.env`.
- The local fallback keeps the product usable when AI is unavailable but is not a substitute for real image reasoning.
- Production should replace the local proxy with a deployed backend before broader release.

## Immediate Next Step After Sign-Off

Run `npm run verify`, add `OPENAI_API_KEY` to `.env`, then preview with `npm run serve` in an unrestricted local environment.
