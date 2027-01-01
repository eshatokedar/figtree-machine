import mongoose from "mongoose";

const characterSchema = new mongoose.Schema(
  {
    storyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Story",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    portrait: {
      type: String,
      default: "",
      trim: true,
    },

    sprite: {
      type: String,
      default: "",
      trim: true,
    },

    expressions: {
      neutral: { type: String, default: "", trim: true },
      happy: { type: String, default: "", trim: true },
      sad: { type: String, default: "", trim: true },
      angry: { type: String, default: "", trim: true },
      surprised: { type: String, default: "", trim: true },
    },
  },
  { timestamps: true },
);

export default mongoose.model("Character", characterSchema);
