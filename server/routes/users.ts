import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import mongoose from "mongoose";
import { User } from "../models/User";
import { requireAuth } from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

const router = Router();

const userSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6).optional(),
  role: z.enum(["admin", "manager", "user"]),
  title: z.string().optional(),
  team: z.string().optional(),
  bio: z.string().optional(),
});

/**
 * Local request type that includes `user`. If you already augment Express.Request globally,
 * remove this and use the global type.
 */
type AuthedRequest = Request & {
  user?: {
    id: string;
    roles?: string[];
    [k: string]: any;
  };
};

/**
 * Type for a User returned by `.lean()`.
 * Adjust fields if your model has different fields.
 */
type LeanUser = {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  role: "admin" | "manager" | "user";
  title?: string;
  team?: string;
  bio?: string;
  createdAt?: Date;
};

router.get(
  "/",
  requireAuth(["admin"]),
  asyncHandler(async (_req: AuthedRequest, res: Response) => {
    const users = await User.find().sort({ createdAt: -1 }).lean<LeanUser[]>();
    return res.json(
      users.map((user) => ({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        title: user.title,
        team: user.team,
        createdAt: user.createdAt,
      }))
    );
  })
);

router.post(
  "/",
  requireAuth(["admin"]),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const parsed = userSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid data" });

    const data = parsed.data;
    const existing = await User.findOne({ email: data.email });
    if (existing) return res.status(409).json({ message: "Email in use" });

    // provide a default password if none provided (same behavior as your original code)
    const plain = data.password ?? "welcome123";
    const hashed = await bcrypt.hash(plain, 10);

    const created = await User.create({ ...data, password: hashed });
    console.log("User created", { id: created._id.toString(), email: created.email });

    return res.status(201).json({
      id: created._id.toString(),
      name: created.name,
      email: created.email,
      role: created.role,
    });
  })
);

router.patch(
  "/:id",
  requireAuth(["admin"]),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const parsed = userSchema.partial().safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid data" });

    // copy updates and hash password if present
    const updates: Record<string, unknown> = { ...parsed.data };
    if (typeof updates.password === "string" && updates.password.length > 0) {
      updates.password = await bcrypt.hash(updates.password as string, 10);
    } else {
      // remove undefined/empty password so we don't overwrite with empty value
      delete updates.password;
    }

    const updated = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    }).lean<LeanUser | null>();

    if (!updated) return res.status(404).json({ message: "Not found" });

    console.log("User updated", { id: updated._id.toString() });
    return res.json({
      id: updated._id.toString(),
      name: updated.name,
      email: updated.email,
      role: updated.role,
    });
  })
);

router.delete(
  "/:id",
  requireAuth(["admin"]),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    await User.findByIdAndDelete(req.params.id);
    console.log("User deleted", { id: req.params.id });
    return res.status(204).end();
  })
);

export default router;
