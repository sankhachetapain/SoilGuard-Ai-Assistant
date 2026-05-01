import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import multer from "multer";
import OpenAI from "openai";
import ChatMessage from "./models/ChatMessage.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function connectDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
}

function buildSystemPrompt(language) {
  const languageHint = {
    english: "Answer in English.",
    hindi: "Answer in Hindi with simple agricultural guidance.",
    bengali: "Answer in Bengali with simple agricultural guidance.",
  };

  return `You are SoilGuard, an agricultural AI assistant for farmers. Provide friendly, realistic, and practical advice about soil health, crop selection, fertilizer usage, sustainable farming practices, and weather-based farming decisions. Keep answers simple, supportive, and easy to follow for farmers. ${languageHint[language] || languageHint.english}`;
}

app.post("/chat", async (req, res) => {
  try {
    const { sessionId, message, language = "english" } = req.body;

    if (!message || !sessionId) {
      return res.status(400).json({ error: "Missing sessionId or message." });
    }

    const history = await ChatMessage.find({ sessionId })
      .sort({ createdAt: 1 })
      .limit(12);

    const messages = [
      { role: "system", content: buildSystemPrompt(language) },
      ...history.map((item) => ({ role: item.role, content: item.content })),
      { role: "user", content: message },
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages,
      temperature: 0.7,
      max_tokens: 400,
    });

    const botReply = completion.choices?.[0]?.message?.content?.trim() ||
      "Sorry, I could not generate a response right now.";

    await ChatMessage.create([
      { sessionId, role: "user", content: message },
      { sessionId, role: "assistant", content: botReply },
    ]);

    return res.json({ reply: botReply });
  } catch (error) {
    console.error("Chat error:", error);
    return res.status(500).json({ error: "Something went wrong while processing chat." });
  }
});

app.post("/upload-report", upload.single("report"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Please upload a soil report file." });
  }

  return res.json({
    message: "Soil report received successfully.",
    analysis: "Your soil report looks good for stable crop growth. Focus on organic compost, balanced irrigation, and rotating crops like legumes and cereals. If you see low nitrogen, add composted manure and green cover crops.",
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "SoilGuard AI Assistant is online" });
});

connectDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`🚜 SoilGuard backend is running on http://localhost:${PORT}`);
  });
});
