import express from "express";
import Scene from "../models/Scene.js";
import Story from "../models/Story.js";

const router = express.Router();

// Create a new scene
router.post("/", async (req, res) => {
  try {
    const { storyId, title, content, isEnding } = req.body;

    if (
      !storyId ||
      typeof title !== "string" ||
      !title.trim() ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      return res.status(400).json({
        message: "Story ID, title and content are required",
      });
    }
    if (isEnding !== undefined && typeof isEnding !== "boolean") {
      return res.status(400).json({ message: "isEnding must be a boolean" });
    }

    const story = await Story.findById(storyId);
    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    const scene = await Scene.create({
      storyId,
      title: title.trim(),
      content: content.trim(),
      isEnding: isEnding === true,
    });

    if (!story.startingSceneId) {
      story.startingSceneId = scene._id;
      await story.save();
    }

    res.status(201).json({
      message: "Scene created successfully",
      scene,
    });
  } catch (error) {
    res.status(
      error.name === "CastError" || error.name === "ValidationError" ? 400 : 500,
    ).json({
      message:
        error.name === "CastError"
          ? "Invalid story ID"
          : error.name === "ValidationError"
            ? "Invalid scene data"
            : "Failed to create scene",
      error: error.message,
    });
  }
});

router.put("/:id/choices", async (req, res) => {
  try {
    const { choices } = req.body;

    if (!Array.isArray(choices)) {
      return res.status(400).json({
        message: "Choices must be an array",
      });
    }

    const scene = await Scene.findById(req.params.id);

    if (!scene) {
      return res.status(404).json({
        message: "Scene not found",
      });
    }

    for (const choice of choices) {
      if (
        !choice ||
        typeof choice.text !== "string" ||
        !choice.text.trim() ||
        typeof choice.nextSceneId !== "string" ||
        !choice.nextSceneId
      ) {
        return res.status(400).json({ message: "Each choice needs text and a valid destination" });
      }
    }

    const destinationIds = choices
      .map((choice) => choice.nextSceneId)
      .filter(Boolean);
    if (destinationIds.length) {
      const destinations = await Scene.find({
        _id: { $in: destinationIds },
        storyId: scene.storyId,
      }).select("_id");
      if (destinations.length !== new Set(destinationIds).size) {
        return res.status(400).json({
          message: "Choice destinations must be scenes in the same story",
        });
      }
    }

    scene.choices = choices.map((choice) => ({
      text: choice.text.trim(),
      nextSceneId: choice.nextSceneId,
    }));
    await scene.save();

    res.json({
      message: "Choices updated successfully",
      scene,
    });
  } catch (error) {
    res.status(
      error.name === "CastError" || error.name === "ValidationError" ? 400 : 500,
    ).json({
      message:
        error.name === "CastError"
          ? "Invalid scene or destination ID"
          : error.name === "ValidationError"
            ? "Invalid choices"
            : "Failed to update choices",
      error: error.message,
    });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { title, content, isEnding } = req.body;

    const scene = await Scene.findById(req.params.id);

    if (!scene) {
      return res.status(404).json({
        message: "Scene not found",
      });
    }

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({ message: "Title must be a non-empty string" });
      }
      scene.title = title.trim();
    }
    if (content !== undefined) {
      if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({ message: "Content must be a non-empty string" });
      }
      scene.content = content.trim();
    }
    if (isEnding !== undefined) {
      if (typeof isEnding !== "boolean") {
        return res.status(400).json({ message: "isEnding must be a boolean" });
      }
      scene.isEnding = isEnding;
    }

    if (
      title === undefined &&
      content === undefined &&
      isEnding === undefined
    ) {
      return res.status(400).json({ message: "At least one scene field is required" });
    }

    await scene.save();

    res.json({
      message: "Scene updated successfully",
      scene,
    });
  } catch (error) {
    res.status(
      error.name === "CastError" || error.name === "ValidationError" ? 400 : 500,
    ).json({
      message:
        error.name === "CastError"
          ? "Invalid scene ID"
          : error.name === "ValidationError"
            ? "Invalid scene data"
            : "Failed to update scene",
      error: error.message,
    });
  }
});

// Get all scenes belonging to a story
router.get("/story/:storyId", async (req, res) => {
  try {
    const scenes = await Scene.find({
      storyId: req.params.storyId,
    }).sort({ createdAt: 1 });

    res.json(scenes);
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({
      message: error.name === "CastError" ? "Invalid story ID" : "Failed to fetch scenes",
      error: error.message,
    });
  }
});

// Delete a scene, its incoming choices, and reset the start scene if needed
router.delete("/:id", async (req, res) => {
  try {
    const scene = await Scene.findById(req.params.id);
    if (!scene) {
      return res.status(404).json({ message: "Scene not found" });
    }

    await Scene.updateMany(
      { storyId: scene.storyId },
      { $pull: { choices: { nextSceneId: scene._id } } },
    );
    await scene.deleteOne();

    const story = await Story.findById(scene.storyId);
    if (story && String(story.startingSceneId) === String(scene._id)) {
      const nextScene = await Scene.findOne({ storyId: scene.storyId }).sort({ createdAt: 1 });
      story.startingSceneId = nextScene?._id || null;
      await story.save();
    }

    res.json({ message: "Scene deleted successfully" });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({
      message: error.name === "CastError" ? "Invalid scene ID" : "Failed to delete scene",
      error: error.message,
    });
  }
});

// Get one scene by ID
router.get("/:id", async (req, res) => {
  try {
    const scene = await Scene.findById(req.params.id);

    if (!scene) {
      return res.status(404).json({
        message: "Scene not found",
      });
    }

    res.json(scene);
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({
      message: error.name === "CastError" ? "Invalid scene ID" : "Failed to fetch scene",
      error: error.message,
    });
  }
});

export default router;
