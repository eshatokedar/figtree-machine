const express = require("express");
const Story = require("../models/Story");

const router = express.Router();

// Create a story
router.post("/", async (req, res) => {
  try {
    const { title, description, genre } = req.body;

    if (!title || !description || !genre) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const story = await Story.create({
      title,
      description,
      genre,
    });

    res.status(201).json({
      message: "Story created successfully",
      story,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create story",
    });
  }
});

// Get all stories
router.get("/", async (req, res) => {
  try {
    const stories = await Story.find().sort({ createdAt: -1 });
    res.json(stories);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch stories",
    });
  }
});

module.exports = router;
