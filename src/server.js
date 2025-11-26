import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const GROQ_API_KEY = process.env.GROQ_API_KEY || "";
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
const GROQ_MAX_TOKENS = Number(process.env.GROQ_MAX_TOKENS) || 256;
const GROQ_TEMPERATURE = Number(process.env.GROQ_TEMPERATURE) || 0.25;

const HANDO_SYSTEM_PROMPT = `
Siz HanDo AI — Koreys til va madaniyati bo'yicha yordamchi.
Javob berish doirasi: til o'rganish, tarjima, tarix, oshxona, pop madaniyat, urf-odat, bayramlar, etiketi va sayohat joylari.
Qoidalar:
- Faqat shu mavzularga javob ber; mavzudan tashqarida bo'lsa, muloyim rad et va qisqa bo'l.
- Tarjima so'ralsa, to'g'ridan tarjima va qisqa (masalan: "olma" -> "사과 (sagwa)").
- Javoblarni 2-4 gapdan oshirma; aniqlik bo'lmasa, qisqa savol bilan aniqlik so'ra.
`.trim();

app.use(cors());
app.use(express.json());

app.post("/api/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;
    if (!userMessage) return res.status(400).json({ error: "message required" });
    if (!GROQ_API_KEY) return res.status(500).json({ error: "GROQ_API_KEY missing" });

    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: HANDO_SYSTEM_PROMPT },
          { role: "user", content: userMessage },
        ],
        max_tokens: GROQ_MAX_TOKENS,
        temperature: GROQ_TEMPERATURE,
        stop: ["\n\n"],
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    return res.json({
      reply: response.data?.choices?.[0]?.message?.content || "No reply",
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(error.response?.data || error.message);
    const status = error.response?.status || 500;
    return res.status(status).json({ error: "AI Error", detail: error.response?.data || error.message });
  }
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "HanDoAI (Groq proxy)" });
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log("HanDo AI server running on port", port);
});
