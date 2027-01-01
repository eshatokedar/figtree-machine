import express from "express";
import Character from "../models/Character.js";
import Scene from "../models/Scene.js";
import Story from "../models/Story.js";
import { authenticate } from "../middleware/authenticate.js";

const router = express.Router();
const expressionNames = ["neutral", "happy", "sad", "angry", "surprised"];

function handleError(res, error, message) {
  const badRequest =
    error.name === "CastError" || error.name === "ValidationError";
  res.status(badRequest ? 400 : 500).json({
    message: badRequest ? "Invalid character data" : message,
    error: error.message,
  });
}

function validateExpressions(expressions) {
  if (!expressions || typeof expressions !== "object" || Array.isArray(expressions)) {
    return false;
  }
  return Object.entries(expressions).every(
    ([name, value]) => expressionNames.includes(name) && typeof value === "string",
  );
}

router.post("/", authenticate, async (req, res) => {
  try {
    const { storyId, name, description, portrait, sprite, expressions } =
      req.body || {};
    if (!storyId || typeof name !== "string" || !name.trim()) {
      return res
        .status(400)
        .json({ message: "Story ID and character name are required" });
    }
    for (const [field, value] of Object.entries({
      description,
      portrait,
      sprite,
    })) {
      if (value !== undefined && typeof value !== "string") {
        return res.status(400).json({ message: `${field} must be a string` });
      }
    }
    if (expressions !== undefined && !validateExpressions(expressions)) {
      return res.status(400).json({ message: "Invalid character expressions" });
    }

    const story = await Story.findOne({
      _id: storyId,
      creator: req.user._id,
    });
    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    const character = await Character.create({
      storyId: story._id,
      name: name.trim(),
      description: description?.trim() || "",
      portrait: portrait?.trim() || "",
      sprite: sprite?.trim() || "",
      expressions,
    });
    res.status(201).json({ message: "Character created successfully", character });
  } catch (error) {
    handleError(res, error, "Failed to create character");
  }
});

router.get("/story/:storyId", authenticate, async (req, res) => {
  try {
    const story = await Story.findOne({
      _id: req.params.storyId,
      creator: req.user._id,
    });
    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }
    const characters = await Character.find({ storyId: story._id }).sort({
      createdAt: 1,
    });
    res.json(characters);
  } catch (error) {
    handleError(res, error, "Failed to fetch characters");
  }
});

router.put("/:id", authenticate, async (req, res) => {
  try {
    const character = await Character.findById(req.params.id);
    if (!character) {
      return res.status(404).json({ message: "Character not found" });
    }
    const story = await Story.findOne({
      _id: character.storyId,
      creator: req.user._id,
    });
    if (!story) {
      return res.status(404).json({ message: "Character not found" });
    }

    const { name, description, portrait, sprite, expressions } =
      req.body || {};
    const fields = { name, description, portrait, sprite };
    let changed = false;
    for (const [field, value] of Object.entries(fields)) {
      if (value === undefined) continue;
      if (typeof value !== "string" || (field === "name" && !value.trim())) {
        return res.status(400).json({
          message:
            field === "name"
              ? "Name must be a non-empty string"
              : `${field} must be a string`,
        });
      }
      character[field] = value.trim();
      changed = true;
    }
    if (expressions !== undefined) {
      if (!validateExpressions(expressions)) {
        return res.status(400).json({ message: "Invalid character expressions" });
      }
      for (const [expression, image] of Object.entries(expressions)) {
        character.expressions[expression] = image.trim();
      }
      changed = true;
    }
    if (!changed) {
      return res
        .status(400)
        .json({ message: "At least one character field is required" });
    }

    await character.save();
    res.json({ message: "Character updated successfully", character });
  } catch (error) {
    handleError(res, error, "Failed to update character");
  }
});

router.delete("/:id", authenticate, async (req, res) => {
  try {
    const character = await Character.findById(req.params.id);
    if (!character) {
      return res.status(404).json({ message: "Character not found" });
    }
    const story = await Story.findOne({
      _id: character.storyId,
      creator: req.user._id,
    });
    if (!story) {
      return res.status(404).json({ message: "Character not found" });
    }

    await Scene.updateMany(
      { storyId: story._id, "characters.characterId": character._id },
      { $pull: { characters: { characterId: character._id } } },
    );
    await character.deleteOne();
    res.json({ message: "Character deleted successfully" });
  } catch (error) {
    handleError(res, error, "Failed to delete character");
  }
});

export default router;
