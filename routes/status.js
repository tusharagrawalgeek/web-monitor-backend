const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const axios = require("axios");

router.get("/", async (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? "ok" : "down";

  let llmStatus = "ok";

  try {
    if (!process.env.GROQ_API_KEY) {
      throw new Error("No API key");
    }

    // Minimal test request to Groq
    await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "user", content: "ping" }
        ],
        max_tokens: 1
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`
        }
      }
    );

  } catch (error) {
    console.error("LLM health check failed:", error.response?.data || error.message);
    llmStatus = "down";
  }

  res.json({
    server: "ok",
    database: dbStatus,
    llm: llmStatus
  });
});

module.exports = router;