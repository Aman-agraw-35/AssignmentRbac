import { Router } from "express";
import { z } from "zod";
import { User } from "../models/User";
import { requireAuth } from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

const router = Router();

const profileSchema = z.object({
  name: z.string().min(2).optional(),
  title: z.string().optional(),
  team: z.string().optional(),
  bio: z.string().optional(),
});

router.get(
  "/",
  requireAuth(),
  asyncHandler(async (req: any, res) => {
    const user = await User.findById(req.user?.id).lean();
    if (!user) return res.status(404).json({ message: "Not found" });
    return res.json({
      id: (user as any)._id?.toString?.() ?? "",
      name: (user as any).name,
      email: (user as any).email,
      role: (user as any).role,
      title: (user as any).title,
      team: (user as any).team,
      bio: (user as any).bio,
      createdAt: (user as any).createdAt,
    });
  })
);

router.patch(
  "/",
  requireAuth(),
  asyncHandler(async (req, res) => {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ message: "Invalid data" });

    const userId = (req as any).user?.id;
    const updated = await User.findByIdAndUpdate(userId, parsed.data, {
      new: true,
    }).lean();

    if (!updated || Array.isArray(updated) || !updated._id)
      return res.status(404).json({ message: "Not found" });

    console.log("Profile updated", { id: updated._id.toString() });
    return res.json({
      id: updated._id.toString(),
      name: updated.name,
      email: updated.email,
      role: updated.role,
      title: updated.title,
      team: updated.team,
      bio: updated.bio,
    });
  })
);

export default router;

