import express from "express";
import Story from "../models/Story.js";
import Scene from "../models/Scene.js";

const router = express.Router();

// Create a story
router.post("/", async (req, res) => {
  try {
    const { title, description, genre } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof genre !== "string" ||
      !genre.trim()
    ) {
      return res.status(400).json({
        message: "Title, description and genre are required",
      });
    }

    const story = await Story.create({
      title: title.trim(),
      description: description.trim(),
      genre: genre.trim(),
    });

    res.status(201).json({
      message: "Story created successfully",
      story,
    });
  } catch (error) {
    res.status(error.name === "ValidationError" ? 400 : 500).json({
      message: "Failed to create story",
      error: error.message,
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
      error: error.message,
    });
  }
});

// Get one story by ID
router.get("/:id", async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }
    res.json(story);
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({
      message: error.name === "CastError" ? "Invalid story ID" : "Failed to fetch story",
      error: error.message,
    });
  }
});

// Update story details
router.put("/:id", async (req, res) => {
  try {
    const allowedFields = ["title", "description", "genre", "status", "coverImage"];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== "string" || !req.body[field].trim()) {
          return res.status(400).json({ message: `${field} must be a non-empty string` });
        }
        updates[field] = req.body[field].trim();
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "At least one story field is required" });
    }

    const story = await Story.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    res.json({ message: "Story updated successfully", story });
  } catch (error) {
    res.status(
      error.name === "CastError" || error.name === "ValidationError" ? 400 : 500,
    ).json({
      message:
        error.name === "CastError"
          ? "Invalid story ID"
          : error.name === "ValidationError"
            ? "Invalid story data"
            : "Failed to update story",
      error: error.message,
    });
  }
});

// Delete a story and its scenes
router.delete("/:id", async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    await Scene.deleteMany({ storyId: story._id });
    await story.deleteOne();
    res.json({ message: "Story deleted successfully" });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({
      message: error.name === "CastError" ? "Invalid story ID" : "Failed to delete story",
      error: error.message,
    });
  }
});

export default router;
