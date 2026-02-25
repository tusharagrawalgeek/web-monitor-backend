const express = require("express");
const router = express.Router();
const Link = require("../models/Link");

// Add link
router.post("/", async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    const newLink = new Link({ url });
    await newLink.save();

    res.json(newLink);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Get all links
router.get("/", async (req, res) => {
  try {
    const links = await Link.find().sort({ createdAt: -1 });
    res.json(links);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE link
router.delete("/:id", async (req, res) => {
    try {
      const linkId = req.params.id;
      await Link.findByIdAndDelete(linkId);
      const Check = require("../models/Check");
      await Check.deleteMany({ linkId });
      res.json({ message: "Link deleted successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to delete link" });
    }
  });

module.exports = router;