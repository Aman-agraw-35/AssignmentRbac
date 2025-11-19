import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { User } from "../models/User";
import { config } from "../config";
import { requireAuth } from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

const router = Router();

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const parsed = credentialsSchema.safeParse(req.body);
    if (!parsed.success) {
      console.warn("Login attempt failed validation");
      return res.status(400).json({ message: "Invalid credentials" });
    }
    const { email, password } = parsed.data;
    console.log("Login attempt", { email });
    const user = await User.findOne({ email });
    if (!user) {
      console.warn("Login failed, user not found", { email });
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      console.warn("Login failed, invalid password", { email });
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = jwt.sign({ role: user.role }, config.jwtSecret, {
      expiresIn: "8h",
      subject: user._id.toString(),
    });
    console.log("Login successful", { email });
    return res.json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        title: user.title,
        avatar: user.avatar,
        team: user.team,
        bio: user.bio,
      },
    });
  })
);

router.get(
  "/me",
  requireAuth(),
  asyncHandler(async (req: any, res) => {
    // Cast user return type to expected single user, not array
    const user = await User.findById(req.user?.id).lean() as any;
    if (!user) return res.status(404).json({ message: "Not found" });
    return res.json({
      id: user._id?.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      title: user.title,
      avatar: user.avatar,
      team: user.team,
      bio: user.bio,
      createdAt: user.createdAt,
    });
  })
);

export default router;

