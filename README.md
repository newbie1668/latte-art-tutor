# Pour Tutor

Mobile-first latte art AI tutor for beginners. Add a pour photo, get a structured critique, return to the last practice cue, and track recurring issues in a private Reddit-style feed.

## What It Does

- Captures or uploads a latte art photo.
- Uses a local server proxy for OpenAI image-based tutor diagnosis when `OPENAI_API_KEY` is configured.
- Falls back to a local tutor diagnosis when the key is missing or the AI request fails.
- Gives one correction cue and one next-pour drill.
- Shows today's focus from the latest saved diagnosis when the app is reopened.
- Saves pour history locally in the browser.
- Tracks total pours, practice days, streak, and recurring issues.

## Run Locally

Requires Node.js 20 or newer. No package install is required.

Create a local `.env` file first:

```bash
cp .env.example .env
```

Open `.env`, replace `your_openai_api_key_here` with your real OpenAI API key, then start the app:

```bash
npm run serve
```

Then open `http://localhost:5173`.

You can change the port with:

```bash
PORT=3000 npm run serve
```

The browser does not store or display the key. `npm run serve` loads `.env` and sends AI diagnosis requests through `/api/diagnose`.

## Vercel Deployment

The deployed app uses `api/diagnose.js` for the same `/api/diagnose` endpoint. Add `OPENAI_API_KEY` to the Vercel project Environment Variables for Production, then redeploy `main` or run:

```bash
vercel deploy --prod
```

If the variable is missing, the deployed app still saves the pour and uses the local fallback critique.

## Verify

```bash
npm run verify
```

Useful subcommands:

```bash
npm test
npm run check
```

## Pick Up In Any CLI

- Product spec: `docs/product-requirements.md`
- Architecture and agent guide: `CLAUDE.md`
- Generic agent handoff: `AGENTS.md`
- GitHub and bundle setup: `docs/github-setup.md`

The app has no third-party runtime dependencies, so it works in ordinary terminals, Claude Code, Codex, Cursor, or any CLI that can run Node.js.
