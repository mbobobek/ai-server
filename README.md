# HanDo AI backend (Groq)

Minimal Express server that proxies to Groq chat completions with a focused HanDo AI system prompt (Korean til/madaniyat only).

## Quick start

```bash
npm install
npm run dev   # or: npm start
```

Server listens on `http://localhost:3000` by default (or `PORT` if set).

Create `.env`:

```
GROQ_API_KEY=your_key_here
# optional:
# GROQ_MODEL=llama-3.3-70b-versatile
# GROQ_MAX_TOKENS=256
# GROQ_TEMPERATURE=0.25
# PORT=3000
```

## Endpoint

- `POST /api/chat`
  - Body: `{ message: string }`
  - Response: `{ reply: string }`

System prompt is fixed: HanDo AI — only Korean language/culture topics; out-of-scope queries get a polite short refusal; translations are direct and concise.

## Notes

- CORS is open for development; restrict origins for production.
- Keep this folder deployable as its own service (Railway/Render/etc.). Set env vars there.
