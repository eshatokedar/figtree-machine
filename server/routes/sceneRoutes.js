import express from "express";
import Scene from "../models/Scene.js";
import Story from "../models/Story.js";
import Character from "../models/Character.js";
import {
  authenticate,
  optionalAuthenticate,
} from "../middleware/authenticate.js";

const router = express.Router();
const expressions = ["neutral", "happy", "sad", "angry", "surprised"];
const positions = ["left", "center", "right"];

function isOwner(story, user) {
  return user && String(story.creator) === String(user._id);
}

function canReadStory(story, user) {
  return story.status === "published" || isOwner(story, user);
}

function handleError(res, error, message) {
  const badRequest =
    error.name === "CastError" || error.name === "ValidationError";
  res.status(badRequest ? 400 : 500).json({
    message: badRequest ? "Invalid scene data" : message,
    error: error.message,
  });
}

async function validateCharacters(characters, storyId) {
  if (!Array.isArray(characters)) return false;
  const characterIds = [];
  for (const appearance of characters) {
    if (
      !appearance ||
      typeof appearance.characterId !== "string" ||
      !appearance.characterId ||
      (appearance.expression !== undefined &&
        !expressions.includes(appearance.expression)) ||
      (appearance.position !== undefined &&
        !positions.includes(appearance.position))
    ) {
      return false;
    }
    characterIds.push(appearance.characterId);
  }
  if (new Set(characterIds).size !== characterIds.length) return false;
  if (characterIds.length === 0) return true;

  const matchingCharacters = await Character.find({
    _id: { $in: characterIds },
    storyId,
  }).select("_id");
  return matchingCharacters.length === characterIds.length;
}

function normalizeCharacters(characters) {
  return characters.map((appearance) => ({
    characterId: appearance.characterId,
    expression: appearance.expression || "neutral",
    position: appearance.position || "center",
  }));
}

async function populateCharacters(scene) {
  if (scene) await scene.populate("characters.characterId");
  return scene;
}

router.post("/", authenticate, async (req, res) => {
  try {
    const {
      storyId,
      title,
      content,
      backgroundImage,
      characters,
      isEnding,
      status,
    } = req.body || {};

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
    if (
      backgroundImage !== undefined &&
      typeof backgroundImage !== "string"
    ) {
      return res
        .status(400)
        .json({ message: "backgroundImage must be a string" });
    }
    if (status !== undefined && !["draft", "published"].includes(status)) {
      return res
        .status(400)
        .json({ message: "Status must be draft or published" });
    }

    const story = await Story.findOne({
      _id: storyId,
      creator: req.user._id,
    });
    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }
    if (
      characters !== undefined &&
      !(await validateCharacters(characters, story._id))
    ) {
      return res.status(400).json({
        message:
          "Scene characters must be unique characters belonging to this story with valid expressions and positions",
      });
    }

    const scene = await Scene.create({
      storyId: story._id,
      title: title.trim(),
      content: content.trim(),
      backgroundImage: backgroundImage?.trim() || "",
      characters: normalizeCharacters(characters || []),
      isEnding: isEnding === true,
      status: status || "draft",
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
    handleError(res, error, "Failed to create scene");
  }
});

router.put("/:id/choices", authenticate, async (req, res) => {
  try {
    const { choices } = req.body || {};
    if (!Array.isArray(choices)) {
      return res.status(400).json({ message: "Choices must be an array" });
    }

    const scene = await Scene.findById(req.params.id);
    if (!scene) {
      return res.status(404).json({ message: "Scene not found" });
    }
    const story = await Story.findOne({
      _id: scene.storyId,
      creator: req.user._id,
    });
    if (!story) {
      return res.status(404).json({ message: "Scene not found" });
    }

    for (const choice of choices) {
      if (
        !choice ||
        typeof choice.text !== "string" ||
        !choice.text.trim() ||
        typeof choice.nextSceneId !== "string" ||
        !choice.nextSceneId
      ) {
        return res
          .status(400)
          .json({ message: "Each choice needs text and a valid destination" });
      }
    }

    const destinationIds = choices.map((choice) => choice.nextSceneId);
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

    res.json({ message: "Choices updated successfully", scene });
  } catch (error) {
    handleError(res, error, "Failed to update choices");
  }
});

router.put("/:id", authenticate, async (req, res) => {
  try {
    const scene = await Scene.findById(req.params.id);
    if (!scene) {
      return res.status(404).json({ message: "Scene not found" });
    }
    const story = await Story.findOne({
      _id: scene.storyId,
      creator: req.user._id,
    });
    if (!story) {
      return res.status(404).json({ message: "Scene not found" });
    }

    const { title, content, backgroundImage, characters, isEnding, status } =
      req.body || {};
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
    if (backgroundImage !== undefined) {
      if (typeof backgroundImage !== "string") {
        return res
          .status(400)
          .json({ message: "backgroundImage must be a string" });
      }
      scene.backgroundImage = backgroundImage.trim();
    }
    if (characters !== undefined) {
      if (!(await validateCharacters(characters, scene.storyId))) {
        return res.status(400).json({
          message:
            "Scene characters must be unique characters belonging to this story with valid expressions and positions",
        });
      }
      scene.characters = normalizeCharacters(characters);
    }
    if (isEnding !== undefined) {
      if (typeof isEnding !== "boolean") {
        return res.status(400).json({ message: "isEnding must be a boolean" });
      }
      scene.isEnding = isEnding;
    }
    if (status !== undefined) {
      if (!["draft", "published"].includes(status)) {
        return res
          .status(400)
          .json({ message: "Status must be draft or published" });
      }
      scene.status = status;
    }
    if (
      title === undefined &&
      content === undefined &&
      backgroundImage === undefined &&
      characters === undefined &&
      isEnding === undefined &&
      status === undefined
    ) {
      return res.status(400).json({ message: "At least one scene field is required" });
    }

    await scene.save();
    res.json({ message: "Scene updated successfully", scene });
  } catch (error) {
    handleError(res, error, "Failed to update scene");
  }
});

router.get("/story/:storyId/start", optionalAuthenticate, async (req, res) => {
  try {
    const story = await Story.findById(req.params.storyId);
    if (!story || !canReadStory(story, req.user)) {
      return res.status(404).json({ message: "Story not found" });
    }

    const sceneQuery = { storyId: story._id };
    if (!isOwner(story, req.user)) sceneQuery.status = "published";
    const startingScene = story.startingSceneId
      ? await Scene.findOne({
          ...sceneQuery,
          _id: story.startingSceneId,
        })
      : null;
    const scene =
      startingScene || (await Scene.findOne(sceneQuery).sort({ createdAt: 1 }));

    if (!scene) {
      return res.json(null);
    }
    await populateCharacters(scene);
    res.json(scene);
  } catch (error) {
    handleError(res, error, "Failed to fetch the starting scene");
  }
});

router.get("/:sceneId/next", optionalAuthenticate, async (req, res) => {
  try {
    const scene = await Scene.findById(req.params.sceneId);
    if (!scene) {
      return res.status(404).json({ message: "Scene not found" });
    }
    if (scene.isEnding || scene.choices.length > 0) {
      return res
        .status(409)
        .json({ message: "This scene must end or continue through a choice" });
    }

    const story = await Story.findById(scene.storyId);
    const owner = story && isOwner(story, req.user);
    if (
      !story ||
      !canReadStory(story, req.user) ||
      (!owner && scene.status !== "published")
    ) {
      return res.status(404).json({ message: "Scene not found" });
    }

    const nextSceneQuery = {
      storyId: story._id,
      $or: [
        { createdAt: { $gt: scene.createdAt } },
        { createdAt: scene.createdAt, _id: { $gt: scene._id } },
      ],
    };
    if (!owner) nextSceneQuery.status = "published";

    const nextScene = await Scene.findOne(nextSceneQuery).sort({
      createdAt: 1,
      _id: 1,
    });
    await populateCharacters(nextScene);
    res.json(nextScene);
  } catch (error) {
    handleError(res, error, "Failed to continue to the next scene");
  }
});

router.get("/:sceneId/after/:previousSceneId", optionalAuthenticate, async (req, res) => {
  try {
    const [scene, previousScene] = await Promise.all([
      Scene.findById(req.params.sceneId),
      Scene.findById(req.params.previousSceneId),
    ]);
    if (
      !scene ||
      !previousScene ||
      String(scene.storyId) !== String(previousScene.storyId) ||
      !previousScene.choices.some(
        (choice) => String(choice.nextSceneId) === String(scene._id),
      )
    ) {
      return res.status(404).json({ message: "Scene is not a choice from that scene" });
    }

    const story = await Story.findById(scene.storyId);
    if (
      !story ||
      !canReadStory(story, req.user) ||
      (!isOwner(story, req.user) &&
        (scene.status !== "published" || previousScene.status !== "published"))
    ) {
      return res.status(404).json({ message: "Scene not found" });
    }

    await populateCharacters(scene);
    res.json(scene);
  } catch (error) {
    handleError(res, error, "Failed to follow scene choice");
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

    const scenes = await Scene.find({ storyId: story._id }).sort({
      createdAt: 1,
    });
    res.json(scenes);
  } catch (error) {
    handleError(res, error, "Failed to fetch scenes");
  }
});

router.delete("/:id", authenticate, async (req, res) => {
  try {
    const scene = await Scene.findById(req.params.id);
    if (!scene) {
      return res.status(404).json({ message: "Scene not found" });
    }
    const story = await Story.findOne({
      _id: scene.storyId,
      creator: req.user._id,
    });
    if (!story) {
      return res.status(404).json({ message: "Scene not found" });
    }

    await Scene.updateMany(
      { storyId: scene.storyId },
      { $pull: { choices: { nextSceneId: scene._id } } },
    );
    await scene.deleteOne();

    if (String(story.startingSceneId) === String(scene._id)) {
      const nextScene = await Scene.findOne({ storyId: scene.storyId }).sort({
        createdAt: 1,
      });
      story.startingSceneId = nextScene?._id || null;
      await story.save();
    }

    res.json({ message: "Scene deleted successfully" });
  } catch (error) {
    handleError(res, error, "Failed to delete scene");
  }
});

router.get("/:id", authenticate, async (req, res) => {
  try {
    const scene = await Scene.findById(req.params.id);
    if (!scene) {
      return res.status(404).json({ message: "Scene not found" });
    }
    const story = await Story.findOne({
      _id: scene.storyId,
      creator: req.user._id,
    });
    if (!story) {
      return res.status(404).json({ message: "Scene not found" });
    }
    res.json(scene);
  } catch (error) {
    handleError(res, error, "Failed to fetch scene");
  }
});

export default router;
