const express = require("express");
const router = express.Router();
const axios = require("axios");
const cheerio = require("cheerio");
const diff = require("diff");

const Link = require("../models/Link");
const Check = require("../models/Check");
const generateSummary = require("../utils/llm");

// POST /api/check/:id
router.post("/:id", async (req, res) => {
  try {
    const linkId = req.params.id;

    const link = await Link.findById(linkId);
    if (!link) {
      return res.status(404).json({ error: "Link not found" });
    }

    // 1️⃣ Fetch webpage with timeout
    const response = await axios.get(link.url, {
      timeout: 5000,
      headers: {
        "User-Agent": "Mozilla/5.0"
      }
    });

    const html = response.data;

    // 2️⃣ Extract readable text
    const $ = cheerio.load(html);
    $("script, style, noscript").remove();
    const pageText = $("body").text().replace(/\s+/g, " ").trim();

    // 3️⃣ Get last check
    const lastCheck = await Check.findOne({ linkId }).sort({ createdAt: -1 });

    // First time → baseline
    if (!lastCheck) {
      const newCheck = new Check({
        linkId,
        rawContent: pageText,
        diff: "Initial snapshot stored.",
        summary: "Initial snapshot stored."
      });

      await newCheck.save();

      return res.json({
        message: "Initial snapshot stored.",
        diff: null,
        summary: null
      });
    }

    // 4️⃣ Generate diff
    const differences = diff.diffLines(lastCheck.rawContent, pageText);

    let diffText = "";
    differences.forEach(part => {
      if (part.added) {
        diffText += `+ ${part.value}\n`;
      } else if (part.removed) {
        diffText += `- ${part.value}\n`;
      }
    });

    // No changes
    if (!diffText.trim()) {
      return res.json({
        message: "No changes detected.",
        diff: null,
        summary: null
      });
    }

    // 5️⃣ Generate LLM summary via OpenRouter
    const summary = await generateSummary(diffText);

    // 6️⃣ Save check
    const newCheck = new Check({
      linkId,
      rawContent: pageText,
      diff: diffText,
      summary
    });

    await newCheck.save();

    // 7️⃣ Keep only last 5 checks
    const checks = await Check.find({ linkId })
      .sort({ createdAt: -1 });

    if (checks.length > 5) {
      const toDelete = checks.slice(5);
      await Check.deleteMany({ _id: { $in: toDelete.map(c => c._id) } });
    }

    res.json({
      message: "Changes detected.",
      diff: diffText,
      summary
    });

  } catch (error) {
    console.error(error.response?.data || error.message);

    if (error.code === "ECONNABORTED") {
      return res.status(408).json({ error: "Website timed out" });
    }

    if (error.response) {
      return res.status(error.response.status).json({ error: "Website returned error" });
    }

    res.status(500).json({ error: "Failed to check link" });
  }
});

module.exports = router;