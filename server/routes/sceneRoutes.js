import express from "express";
import Scene from "../models/Scene.js";

const router = express.Router();

// Create a new scene
router.post("/", async (req, res) => {
  try {
    const { storyId, title, content } = req.body;

    if (!storyId || !title || !content) {
      return res.status(400).json({
        message: "Story ID, title and content are required",
      });
    }

    const scene = await Scene.create({
      storyId,
      title,
      content,
    });

    res.status(201).json({
      message: "Scene created successfully",
      scene,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create scene",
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

    scene.choices = choices;
    await scene.save();

    res.json({
      message: "Choices updated successfully",
      scene,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update choices",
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
    res.status(500).json({
      message: "Failed to fetch scenes",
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
    res.status(500).json({
      message: "Failed to fetch scene",
      error: error.message,
    });
  }
});

export default router;
