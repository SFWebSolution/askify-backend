import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const OPENAI_KEY = process.env.OPENAI_KEY;
const TAVILY_KEY = process.env.TAVILY_KEY;

// ===== Tavily Search =====
app.post("/api/search", async (req, res) => {
  try {
    const { query } = req.body;
    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${TAVILY_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ query, max_results: 5 })
    });

    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Tavily error" });
  }
});

// ===== OpenAI Chat =====
app.post("/api/chat", async (req, res) => {
  try {
    const { prompt, extraContext } = req.body;
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are Askify, an AI assistant." },
          {
            role: "user",
            content: extraContext
              ? `${prompt}\n\nUse this web search info:\n${extraContext}`
              : prompt
          }
        ],
        max_tokens: 400
      })
    });

    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "OpenAI error" });
  }
});

app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));
