const axios = require("axios");

async function generateSummary(diffText) {
  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content:
              "You summarize webpage diffs clearly and concisely. Ignore formatting-only changes."
          },
          {
            role: "user",
            content: `Summarize the meaningful changes in this diff in 3-5 bullet points:\n\n${diffText}`
          }
        ],
        temperature: 0.3
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`
        }
      }
    );

    return response.data.choices[0].message.content;

  } catch (error) {
    console.error("Groq error:", error.response?.data || error.message);
    return "Failed to generate summary.";
  }
}

module.exports = generateSummary;