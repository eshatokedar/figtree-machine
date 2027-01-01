import sceneRoutes from "./routes/sceneRoutes.js";
import storyRoutes from "./routes/storyRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import characterRoutes from "./routes/characterRoutes.js";
import Scene from "./models/Scene.js";
import Story from "./models/Story.js";

import dotenv from "dotenv";
dotenv.config();

import express, { json } from "express";
import { connect } from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";

if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32) {
  throw new Error("JWT_SECRET must be set to a random value of at least 32 bytes");
}

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/stories", storyRoutes);
app.use("/api/scenes", sceneRoutes);
app.use("/api/characters", characterRoutes);
app.get("/", (req, res) => {
  res.send("Story Machine API is running");
});

connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB connected");

    const publishedStoryIds = await Story.find({ status: "published" }).distinct(
      "_id",
    );
    // Preserve visibility for legacy scenes; scenes in old drafts stay private.
    await Scene.updateMany(
      { status: { $exists: false }, storyId: { $in: publishedStoryIds } },
      { $set: { status: "published" } },
    );
    await Scene.updateMany(
      { status: { $exists: false } },
      { $set: { status: "draft" } },
    );

    app.listen(process.env.PORT || 5000, () => {
      console.log("Server running on port 5000");
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
