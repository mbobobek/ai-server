import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const GROQ_API_KEY = process.env.GROQ_API_KEY || "";
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.1-70b-versatile";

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
        messages: [{ role: "user", content: userMessage }],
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
