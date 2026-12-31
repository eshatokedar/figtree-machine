import sceneRoutes from "./routes/sceneRoutes.js";
import storyRoutes from "./routes/storyRoutes.js";

import dotenv from "dotenv";
dotenv.config();

import express, { json } from "express";
import { connect } from "mongoose";
import cors from "cors";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(json());

app.use("/api/stories", storyRoutes);
app.use("/api/scenes", sceneRoutes);
app.get("/", (req, res) => {
  res.send("Story Machine API is running");
});

connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");

    app.listen(process.env.PORT || 5000, () => {
      console.log("Server running on port 5000");
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
