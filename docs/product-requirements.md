# Latte Art Tutor PRD

Status: Final v1 working spec
Date: 2026-06-15
Owner: Lead engineering planning pass

## Problem Statement

Beginner latte-art learners often do not know whether a poor pour comes from milk texture, canvas/base setup, pitcher position, flow rate, timing, symmetry, or pattern technique. They can post to communities like r/latteart for human critique, and those threads already show that photo-first feedback helps people improve, but community feedback is asynchronous, inconsistent, and hard to turn into a daily practice loop. This product gives a beginner a mobile-first AI tutor that accepts a photo of each pour, diagnoses what went wrong, explains how to correct it, and reminds the learner next time what mistake to focus on so they can see steady improvement.

## Product Inspiration

r/latteart works because it is photo-first, specific, and socially gentle. The feed shows many image/video posts, question-flaired critique requests, progress posts, community highlights, and repeated coaching around fundamentals like milk steaming, cup tilt, flow speed, and starting the design earlier. Its rules also make the tone explicit: latte art is frustrating, people describe similar concepts differently, and feedback should be civil and understanding.

The product premise is that the Reddit pattern already works: users post a pour, receive critique, apply a correction, post again, and gradually improve. This app takes inspiration from that proven community loop, but replaces waiting for the forum with an always-available AI tutor that gives immediate, structured, beginner-friendly guidance.

For this app, "feels like r/latteart" means:

- A camera/posting flow that feels like asking a community for critique.
- An AI tutor response that reads like a knowledgeable reply, not a sterile score.
- A daily history/feed of pours, progress, notes, and comments from the tutor.
- Supportive critique that names one primary issue first, then gives concrete correction steps.
- Beginner-safe language with short definitions for terms like crema, canvas, flow, integration, and microfoam.
- A return loop where the next app open reminds the learner of the last mistake and the one cue to practice next.

## Target Users

- Primary: Home espresso beginners practicing hearts, monks heads, tulips, and rosettas.
- Secondary: Intermediate learners who want structured tracking and pattern-specific drills.
- Out of scope for v1: Professional barista competition coaching, multi-user communities, cafe team training.

## Goals

- Help a beginner identify the most likely root cause from a latte-art photo in under 30 seconds using an AI tutor.
- Convert every diagnosis into one immediate next practice drill and one technique cue.
- On the next app open, remind the learner what went wrong last time and what to focus on next.
- Create a daily progress loop where users can compare recent pours and see recurring issues.
- Make critique feel encouraging and specific, similar to a helpful r/latteart comment thread.
- Help the learner see improvement over time so they keep returning to practice.

## Non-Goals

- Public social network: v1 will not include public posting, voting, or user-to-user comments because the core value is personal tutoring first.
- Guaranteed expert-grade computer vision: v1 should use AI image reasoning, but it must communicate uncertainty and ask for better photos or missing context instead of pretending certainty.
- Video stroke analysis: v1 focuses on still photos. Video capture and pour-timing analysis are future work.
- Equipment marketplace: the app may capture machine, pitcher, milk, and cup context, but will not recommend products as a commerce feature.
- Full coffee extraction coaching: espresso quality can affect contrast, but v1 stays focused on latte-art outcomes.

## User Stories

### Beginner Learner

- As a beginner, I want to take or upload a photo of my pour so that I can get feedback immediately after practice.
- As a beginner, I want the app to tell me the most likely cause of the issue so that I know what to change tomorrow.
- As a beginner, I want one small drill instead of a long lesson so that practice feels achievable.
- As a beginner, I want the app to remind me next time what went wrong last time so that I practice with a clear focus.
- As a beginner, I want encouraging critique so that I keep practicing after bad pours.
- As a beginner, I want to see my previous pours by day so that I can notice improvement over time.

### Returning Learner

- As a returning learner, I want the app to recognize repeated issues so that I stop practicing the same mistake.
- As a returning learner, I want to tag my target pattern so that feedback is relevant to hearts, tulips, rosettas, or free pours.
- As a returning learner, I want to add context like milk type and cup size so that the diagnosis can account for setup differences.

### Future Human Coach

- As a coach, I want the user history to be structured so that I can review progress and add higher-quality feedback later.

## Core User Flow

1. User opens the mobile app and sees an AI tutor prompt for today's practice.
2. If the user has prior pours, the tutor reminds them of the last key mistake, the correction cue, and what to focus on in the next pour.
3. User taps the camera action and takes or uploads a pour photo.
4. User optionally selects target pattern, milk type, cup size, and what they were trying to improve.
5. App creates a private critique post with the image, a short self-note, and a pending AI diagnosis state.
6. AI tutor analyzes the photo and returns a tutor response with:
   - Pattern guess or selected target.
   - Overall read of the pour.
   - Primary likely issue.
   - Evidence visible in the photo.
   - Technique correction.
   - One drill for the next pour.
   - A confidence level and any missing context.
7. User saves the diagnosis, marks whether it helped, and practices the recommended correction.
8. On the next app open, the tutor brings back the prior mistake and next cue so the learner can deliberately improve.
9. User sees a history of pours, recurring issues, and improvement signals, which encourages continued use.

## P0 Requirements

### Mobile-First Capture And Upload

Acceptance criteria:

- User can add a new pour from a phone camera or local image upload.
- User sees a preview before submitting.
- User can remove or replace the selected image before diagnosis.
- The app handles missing image, unsupported file type, and oversized image states with clear messages.
- The upload flow is usable on a 390px wide mobile viewport without overlapping controls.

### Critique Post Feed

Acceptance criteria:

- User sees a reverse-chronological list of saved pours.
- Each pour card includes image, date, target pattern, top issue, tutor summary, and next drill.
- Empty state invites the user to add their first pour without showing marketing copy.
- Feed supports at least local persistence in v1 so refreshes do not erase practice history.

### AI Tutor Diagnosis Output

Acceptance criteria:

- Every submitted photo is analyzed by the AI tutor and produces a structured diagnosis.
- Diagnosis includes primary issue, visible evidence, correction cue, next drill, confidence, and follow-up prompt.
- The system avoids shaming language and frames critique as practice guidance.
- If the photo is too blurry, too dark, or not latte art, the app says so and asks for a better capture.
- The AI response should feel like a concise, helpful r/latteart critique: specific, practical, and beginner-safe.
- The AI output must be stored in a structured shape so the app can recall mistakes and measure recurring issues.

### Return Coaching Loop

Acceptance criteria:

- When the user reopens the app after at least one saved diagnosis, the app shows the previous primary mistake and the next correction cue.
- The reminder is framed as today's practice focus, not as a warning or failure.
- User can jump from the reminder to the previous pour and diagnosis.
- If the user has no prior pours, the app shows a first-practice prompt instead.
- The reminder updates after each newly diagnosed pour.

### Practice Progress

Acceptance criteria:

- User can view a simple streak/count of practice days and total pours.
- User can see recurring issues across saved diagnoses.
- User can mark a diagnosis as useful or not useful.
- User can add a short note after a pour.

### Beginner-Friendly Glossary

Acceptance criteria:

- Diagnosis terms that may be unfamiliar expose short definitions.
- Definitions are short enough for mobile reading.
- The glossary supports core terms: microfoam, integration, crema, canvas, flow rate, drop height, pitcher position, cup tilt, start time, contrast, symmetry.

## P1 Requirements

- Side-by-side progress comparison between two pours.
- Pattern-specific drill library for heart, tulip, rosetta, swan, and rippled base.
- Better capture guide with camera framing overlay and lighting tips.
- Optional reminder to practice daily.
- Exportable progress summary.
- Manual "ask a follow-up" chat for each pour.
- AI-generated comparison summary explaining what improved between two pours.

## P2 / Future Considerations

- Video-based pour analysis for timing, flow, and pitcher motion.
- Community mode with private/public posts and human coach comments.
- Personalized curriculum that adapts after repeated issues.
- Integration with external storage or accounts for cross-device history.
- Dataset labeling pipeline for improving diagnosis accuracy.

## Diagnosis Taxonomy

Initial v1 issues should be modeled as structured categories:

- Milk texture too foamy or too thin.
- Poor contrast from weak crema or over-integrated base.
- Design started too late, causing narrow centered art.
- Pitcher too high during drawing, causing sinking or washed-out lines.
- Flow too slow, causing thin marks and lack of spread.
- Flow too fast, causing blobs or loss of definition.
- Cup not tilted enough, limiting surface proximity.
- Pattern off-center or asymmetrical.
- Pull-through too early, too late, or too aggressive.
- Photo quality prevents reliable assessment.

## Data Model Draft

Pour:

- id
- createdAt
- imageDataUrl or imageAssetId
- targetPattern
- userNote
- context: milk type, cup size, pitcher size, machine, beans optional
- diagnosisId

Diagnosis:

- id
- pourId
- patternGuess
- primaryIssue
- secondaryIssues
- visibleEvidence
- correctionCue
- nextDrill
- confidence
- followUpQuestion
- glossaryTerms
- helpfulRating

## Success Metrics

Leading indicators:

- 70% of first-time users submit a first pour within one session.
- Median time from image selection to diagnosis is under 30 seconds.
- 60% of users save at least two pours in the first week.
- 50% of diagnoses receive a helpful rating.

Lagging indicators:

- 30% of users return for practice in week two.
- Users reduce their top recurring issue frequency over four weeks.
- Users report increased confidence in identifying latte-art mistakes.

## Key Design Principles

- Camera first, feed second, settings last.
- Critique should be specific, kind, and actionable.
- Use coffee craft visuals, not generic productivity styling.
- Keep mobile controls thumb-friendly and avoid dense dashboards.
- Do not hide uncertainty; confidence and missing context are part of honest tutoring.

## Risks

- Photo-only diagnosis can overstate certainty. Mitigation: use confidence levels and ask for missing context.
- Static prototype API-key handling is not production safe. Mitigation: use local browser storage only for the prototype and move OpenAI calls behind a backend proxy before public release.
- Poor mobile capture can degrade diagnosis. Mitigation: add capture guidance and photo-quality checks.
- Beginner frustration may cause churn. Mitigation: supportive tone, one-drill focus, visible progress history.

## V1 Decisions

- V1 is an AI tutor experience: submit a picture, receive an AI diagnosis, correct the mistake, and see the last mistake/practice cue when the app is opened again.
- The product should use the r/latteart critique loop as proof of behavior: photo posts plus specific guidance help learners get better, and AI makes that loop immediate and personal.
- Practice history stays local-only in v1 through browser storage. Accounts and cloud sync are future work.
- The default beginner path is heart first, while the user can still select tulip, rosetta, monks head, swan, or free pour.
- The app should feel like a private Reddit-style critique feed with coach responses attached to each post.

## Implementation Gate

This PRD is now the v1 implementation gate. Engineering should proceed from the companion implementation plan and use test-first development for behavior changes.
