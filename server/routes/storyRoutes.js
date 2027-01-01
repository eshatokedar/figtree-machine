import express from "express";
import Story from "../models/Story.js";
import Scene from "../models/Scene.js";
import Character from "../models/Character.js";
import {
  authenticate,
  optionalAuthenticate,
} from "../middleware/authenticate.js";

const router = express.Router();

function isOwner(story, user) {
  return user && String(story.creator) === String(user._id);
}

function handleError(res, error, message) {
  const badRequest =
    error.name === "CastError" || error.name === "ValidationError";
  res.status(badRequest ? 400 : 500).json({
    message: badRequest ? "Invalid story data" : message,
    error: error.message,
  });
}

router.post("/", authenticate, async (req, res) => {
  try {
    const { title, description, genre } = req.body || {};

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
      creator: req.user._id,
      title: title.trim(),
      description: description.trim(),
      genre: genre.trim(),
    });

    res.status(201).json({
      message: "Story created successfully",
      story,
    });
  } catch (error) {
    handleError(res, error, "Failed to create story");
  }
});

// Only published stories are visible in the public library.
router.get("/", async (req, res) => {
  try {
    const stories = await Story.find({ status: "published" }).sort({
      createdAt: -1,
    });
    res.json(stories);
  } catch (error) {
    handleError(res, error, "Failed to fetch stories");
  }
});

router.get("/mine", authenticate, async (req, res) => {
  try {
    const stories = await Story.find({ creator: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(stories);
  } catch (error) {
    handleError(res, error, "Failed to fetch your stories");
  }
});

router.get("/:id", optionalAuthenticate, async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story || (story.status !== "published" && !isOwner(story, req.user))) {
      return res.status(404).json({ message: "Story not found" });
    }
    res.json(story);
  } catch (error) {
    handleError(res, error, "Failed to fetch story");
  }
});

router.put("/:id", authenticate, async (req, res) => {
  try {
    const story = await Story.findOne({
      _id: req.params.id,
      creator: req.user._id,
    });
    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    const allowedFields = [
      "title",
      "description",
      "genre",
      "status",
      "coverImage",
    ];
    let changed = false;

    for (const field of allowedFields) {
      if (req.body?.[field] !== undefined) {
        if (
          typeof req.body[field] !== "string" ||
          !req.body[field].trim()
        ) {
          return res
            .status(400)
            .json({ message: `${field} must be a non-empty string` });
        }
        story[field] = req.body[field].trim();
        changed = true;
      }
    }

    if (!changed) {
      return res
        .status(400)
        .json({ message: "At least one story field is required" });
    }

    await story.save();
    res.json({ message: "Story updated successfully", story });
  } catch (error) {
    handleError(res, error, "Failed to update story");
  }
});

router.delete("/:id", authenticate, async (req, res) => {
  try {
    const story = await Story.findOne({
      _id: req.params.id,
      creator: req.user._id,
    });
    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    await Scene.deleteMany({ storyId: story._id });
    await Character.deleteMany({ storyId: story._id });
    await story.deleteOne();
    res.json({ message: "Story deleted successfully" });
  } catch (error) {
    handleError(res, error, "Failed to delete story");
  }
});

export default router;
