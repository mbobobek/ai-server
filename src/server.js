import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.post("/api/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;
    if (!userMessage) return res.status(400).json({ error: "message required" });

    const response = await axios.post(
      "https://api.deepseek.com/chat/completions",
      {
        model: "deepseek-chat",
        messages: [{ role: "user", content: userMessage }],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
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
    return res.status(500).json({ error: "AI Error" });
  }
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "HanDoAI (DeepSeek proxy)" });
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log("HanDo AI server running on port", port);
});
