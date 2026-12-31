import bcrypt from "bcryptjs";
import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { authenticate } from "../middleware/authenticate.js";

const router = express.Router();
const COOKIE_NAME = "storyMachineToken";
const TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
    maxAge: TOKEN_MAX_AGE,
  };
}

function publicUser(user) {
  return { _id: user._id, email: user.email };
}

function issueToken(res, user) {
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    subject: String(user._id),
    expiresIn: "7d",
    algorithm: "HS256",
  });
  res.cookie(COOKIE_NAME, token, cookieOptions());
}

function validEmail(email) {
  return (
    typeof email === "string" &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  );
}

function validPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    Buffer.byteLength(password, "utf8") <= 72
  );
}

router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!validEmail(email) || !validPassword(password)) {
      return res.status(400).json({
        message: "Enter a valid email and a password of 8 to 72 bytes",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      email: normalizedEmail,
      passwordHash,
    });
    issueToken(res, user);
    res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with that email already exists" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Invalid registration details" });
    }
    res.status(500).json({
      message: "Could not create account",
      error: error.message,
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    issueToken(res, user);
    res.json({ user: publicUser(user) });
  } catch (error) {
    res.status(500).json({
      message: "Could not log in",
      error: error.message,
    });
  }
});

router.get("/me", authenticate, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.post("/logout", (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
  });
  res.json({ message: "Logged out successfully" });
});

export default router;
