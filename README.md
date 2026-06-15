# Pour Tutor

Mobile-first latte art AI tutor for beginners. Add a pour photo, get a structured critique, return to the last practice cue, and track recurring issues in a private Reddit-style feed.

## What It Does

- Captures or uploads a latte art photo.
- Uses an OpenAI Responses API adapter for image-based tutor diagnosis when an API key is provided.
- Falls back to a local tutor diagnosis when no key is available or the AI request fails.
- Gives one correction cue and one next-pour drill.
- Shows today's focus from the latest saved diagnosis when the app is reopened.
- Saves pour history locally in the browser.
- Tracks total pours, practice days, streak, and recurring issues.

## Run Locally

Requires Node.js 20 or newer. No package install is required.

```bash
npm run serve
```

Then open `http://localhost:5173`.

You can change the port with:

```bash
PORT=3000 npm run serve
```

Open the "AI tutor" panel in the composer and add an OpenAI API key to use the AI image diagnosis path. The key is stored only in this browser for the local prototype. A production version should move that call behind a backend proxy.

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
