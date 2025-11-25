import "dotenv/config";
import express from "express";
import cors from "cors";
import OpenAI from "openai";

const app = express();
const port = process.env.PORT || 5050;
const openaiKey = process.env.OPENAI_API_KEY || "";
const openai =
  openaiKey &&
  new OpenAI({
    apiKey: openaiKey,
  });

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "HanDo AI" });
});

// Legacy path
app.post("/api/qa", (req, res) => {
  void handler(req, res);
});

// Recommended path
app.post("/api/chat", (req, res) => {
  void handler(req, res);
});

async function handler(req, res) {
  const { prompt, book, gwa, history = [], words = [] } = req.body || {};

  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "prompt required" });
  }

  if (!openai) {
    return res.status(500).json({ error: "OPENAI_API_KEY not set on server" });
  }

  const contextLines = [
    book ? `Book: ${book}` : "",
    gwa ? `Gwa: ${gwa}` : "",
    words?.length ? `Words: ${words.slice(0, 10).join(", ")}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const messages = [
    {
      role: "system",
      content:
        "You are HanDo AI, a concise Korean tutor. Reply in Korean first, then provide a short Uzbek explanation. Be brief and clear.",
    },
  ];
  if (contextLines) {
    messages.push({ role: "system", content: contextLines });
  }
  history
    .filter((h) => h?.role && h?.content)
    .slice(-10)
    .forEach((h) => messages.push({ role: h.role, content: h.content }));
  messages.push({ role: "user", content: prompt });

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages,
      temperature: 0.6,
    });

    const answer = completion?.choices?.[0]?.message?.content || "No answer";
    return res.json({ answer });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("OpenAI error", err);
    const code = err?.status || err?.response?.status || 500;
    return res.status(code).json({ error: "AI request failed", detail: err?.message || "unknown error" });
  }
}

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`HanDo AI server running on http://localhost:${port}`);
});
