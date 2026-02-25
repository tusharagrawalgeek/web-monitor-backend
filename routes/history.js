const express = require("express");
const router = express.Router();
const Check = require("../models/Check");

// GET /api/history/:id
router.get("/:id", async (req, res) => {
  try {
    const linkId = req.params.id;

    const history = await Check.find({ linkId })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json(history);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

module.exports = router;