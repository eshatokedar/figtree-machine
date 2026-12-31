import mongoose from "mongoose";

const sceneSchema = new mongoose.Schema(
  {
    storyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Story",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    content: {
      type: String,
      required: true,
    },

    backgroundImage: {
      type: String,
      default: "",
      trim: true,
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      required: true,
    },

    choices: [
      {
        text: {
          type: String,
          required: true,
        },
        nextSceneId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Scene",
          default: null,
        },
      },
    ],

    isEnding: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Scene", sceneSchema);
