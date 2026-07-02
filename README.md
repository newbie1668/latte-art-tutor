# Pour Tutor

**A mobile-first latte art tutor. Add a pour photo, get one useful critique,
and come back to the exact cue you should practice next.**

![JavaScript](https://img.shields.io/badge/JavaScript-ESM-f7df1e)
![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-339933)
![OpenAI Vision](https://img.shields.io/badge/OpenAI-vision%20optional-111827)
![No runtime deps](https://img.shields.io/badge/runtime%20deps-0-2ea44f)

Pour Tutor is a small AI coaching app for beginners practicing hearts, monk's
heads, tulips, rosettas, and the messy early pours in between. It works like a
private r/latteart critique thread: upload a photo, get a structured tutor
reply, save the pour, and reopen the app later to see today's practice focus.

The app can use OpenAI image reasoning when an API key is configured. If not, it
still works with a local fallback tutor, so the product loop never disappears.

Live app: **https://latte-art-tutor.vercel.app**

<p>
  <img src="docs/verification/latte-art-tutor-mobile-verified.png" alt="Pour Tutor mobile app screenshot" width="300">
  <img src="docs/verification/latte-art-tutor-desktop-verified.png" alt="Pour Tutor desktop app screenshot" width="460">
</p>

---

## See it run in 30 seconds

No package install is required. You only need Node.js 20 or newer.

```bash
git clone https://github.com/newbie1668/latte-art-tutor.git
cd latte-art-tutor
npm run serve
```

Then open **http://localhost:5173**.

Without an OpenAI key, the app still runs and returns local fallback coaching.
With a key, it sends the image through a local server proxy so the browser never
stores or displays the key.

> **New to this?** A few words you'll see below:
> *fallback* = the app still works when AI is unavailable · *proxy* = the
> server keeps the API key away from the browser · *localStorage* = private
> browser storage on your own device.

---

## What's inside

| Piece | What it does |
| --- | --- |
| `index.html` | The app shell and upload surface. |
| `src/app.js` | Wires the product flow together. |
| `src/services/aiTutor.js` | Sends AI diagnosis requests through `/api/diagnose`. |
| `src/services/diagnosisEngine.js` | Local fallback tutor when AI is unavailable. |
| `src/services/practiceFocus.js` | Picks the next practice cue from saved diagnoses. |
| `src/services/pourStore.js` | Saves pour history privately in the browser. |
| `api/diagnose.js` | Vercel serverless endpoint for deployed AI diagnosis. |
| `scripts/serve.mjs` | Local dev server with `.env` loading. |
| `scripts/verify.mjs` | One command for tests and syntax checks. |
| `docs/product-requirements.md` | Product spec and rationale. |

---

## How it fits together

```text
Pour photo
   |
   v
Browser app  ---->  /api/diagnose  ---->  OpenAI image diagnosis
   |                     |
   |                     v
   |              local fallback tutor
   v
Saved pour history  ---->  today's practice focus
```

- The learner uploads or captures a photo.
- The app asks for an AI critique when `OPENAI_API_KEY` is available.
- If the request fails or no key exists, the local tutor returns structured
  beginner-safe coaching.
- Each diagnosis becomes a private feed card with the top issue, correction
  cue, and next drill.
- The next time the app opens, it brings back the last useful cue so practice
  starts with intent.

---

## Product read

- **Problem:** Beginner latte art learners often cannot tell whether a bad pour
  came from milk texture, flow rate, cup angle, timing, pitcher height, or weak
  contrast.
- **User:** Home espresso beginners who want critique but do not want to wait
  for a forum reply.
- **Product bet:** A single useful correction plus one next drill is more
  likely to change tomorrow's pour than a long generic lesson.
- **What shipped:** A working mobile web app with image upload, AI diagnosis,
  fallback diagnosis, saved history, recurring issue tracking, and return-loop
  coaching.
- **What it proves:** I can turn a community behavior into a focused product
  loop, then ship it in a way that is resilient when AI is unavailable.

---

## Quickstart

### Run without AI

```bash
npm run serve
```

Open **http://localhost:5173**. The app uses the local fallback tutor.

### Run with OpenAI diagnosis

Create a local `.env` file:

```bash
cp .env.example .env
```

Add your API key:

```bash
OPENAI_API_KEY=your_key_here
```

Start the app:

```bash
npm run serve
```

The browser calls `/api/diagnose`; the key stays on the server side.

### Change the port

```bash
PORT=3000 npm run serve
```

---

## Deploy on Vercel

1. Import the repo in Vercel.
2. Add `OPENAI_API_KEY` in **Settings -> Environment Variables**.
3. Deploy `main`.

The deployed app still works without the environment variable; it just uses the
local fallback critique.

---

## Verify

```bash
npm run verify
```

Useful subcommands:

```bash
npm test
npm run check
```

---

## Pick up in any CLI

- Product spec: `docs/product-requirements.md`
- Architecture and agent guide: `CLAUDE.md`
- Generic agent handoff: `AGENTS.md`
- GitHub and bundle setup: `docs/github-setup.md`

There are no third-party runtime dependencies, so the app works in ordinary
terminals, Claude Code, Codex, Cursor, or any CLI that can run Node.js.

---

## Who's behind this

Built by **Foo Ming Li**, a product manager in London. I built this as a
portfolio artifact for the kind of PM work I care about: taking a real user
loop, reducing it to the smallest useful product, and using AI tooling to ship
something people can try.

Reach out on [LinkedIn](https://www.linkedin.com/in/fooming/) if you want to
talk product, AI-assisted building, or why latte art is much harder than it
looks.
