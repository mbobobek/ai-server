# HanDo AI backend (standalone)

Minimal Express server for the HanDo AI tutor. It is a placeholder so the web UI can integrate; replace the QA handler with your LLM/provider call.

## Quick start

```bash
npm install
npm run dev   # or: npm start
```

Server listens on `http://localhost:5050` by default.

Create `.env` (not committed):

```
OPENAI_API_KEY=sk-...
# optional:
# OPENAI_MODEL=gpt-4o-mini
```

## Endpoint

- `POST /api/qa`
  - Body: `{ prompt: string, book?: string, gwa?: string, history?: {role, content}[], words?: string[] }`
  - Response: `{ answer, historyEcho }` (demo text now; plug in model later).

## Notes

- Keep this folder in a separate git repo if you want independent deploys.
- Set `OPENAI_API_KEY` on your server (Railway/Render/etc).
- Model is set to `gpt-4o-mini` by default; override with `OPENAI_MODEL`.
- CORS is open for development; restrict origins for production.

## Deploy to Railway (one way)

1) Railway dashboard → New Project → Deploy from GitHub repo (this `han_do_ai` folder as its own repo).
2) Variables: add `OPENAI_API_KEY`, optionally `OPENAI_MODEL`. Railway auto-sets `PORT`; code already uses it.
3) Deploy. Get the service domain (e.g., `https://han-do-ai.up.railway.app`).
4) Frontend (`korean_web/index.html`) set `window.HANDO_AI_URL = "https://han-do-ai.up.railway.app"` (or use env-driven config in your bundler).
