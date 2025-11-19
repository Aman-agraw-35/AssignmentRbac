import { Router, Request, Response } from "express";
import { z } from "zod";
import mongoose from "mongoose";
import { Project } from "../models/Project";
import { Task } from "../models/Task";
import { requireAuth } from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";
import { User } from "../models/User";

const router = Router();

const projectSchema = z.object({
  name: z.string().min(3),
  description: z.string().optional(),
  status: z.enum(["planning", "active", "blocked", "complete"]).optional(),
  owner: z.string().min(1).optional(),
  members: z.array(z.string()).default([]),
});


type AuthedRequest = Request & {
  user?: {
    id: string;
    roles?: string[];
    [k: string]: any;
  };
};

/**
 * Type for a Project returned by .lean() after optionally populating owner.
 * owner can be:
 *  - a string (ObjectId hex)
 *  - an ObjectId
 *  - a populated object with `name` and `_id`
 */
type LeanProject = {
  _id: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  status?: "planning" | "active" | "blocked" | "complete";
  owner?: string | mongoose.Types.ObjectId | { name?: string; _id?: mongoose.Types.ObjectId };
  members: string[]; // assuming members are stored as array of user ids (strings)
};

router.get(
  "/",
  requireAuth(["admin", "manager"]),
  asyncHandler(async (_req: AuthedRequest, res: Response) => {
    const projects = await Project.find()
      .populate("owner", "name")
      .lean<LeanProject[]>();

    const response = await Promise.all(
      projects.map(async (project) => {
        const taskCount = await Task.countDocuments({ project: project._id });

        const owner = project.owner;
        // ownerName: if owner is populated object with name
        const ownerName =
          typeof owner === "object" && owner !== null && "name" in owner
            ? (owner as { name?: string }).name
            : undefined;

        // ownerId: either hex string, ObjectId -> toString(), or undefined
        let ownerId: string | undefined;
        if (typeof owner === "string") ownerId = owner;
        else if (owner && typeof owner === "object" && "_id" in owner && owner._id) {
          ownerId = owner._id.toString();
        } else if (owner && typeof owner === "object" && (owner as mongoose.Types.ObjectId).toString) {
          // cover case where owner is an ObjectId
          try {
            ownerId = (owner as mongoose.Types.ObjectId).toString();
          } catch {
            ownerId = undefined;
          }
        }

        return {
          id: project._id.toString(),
          name: project.name,
          description: project.description,
          status: project.status,
          ownerName,
          owner: ownerId,
          members: project.members?.length ?? 0,
          taskCount,
        };
      })
    );

    console.log("Projects fetched", { count: response.length });
    return res.json(response);
  })
);

router.post(
  "/",
  requireAuth(["admin", "manager"]),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid data" });

    const ownerInput = parsed.data.owner || req.user?.id;
    if (!ownerInput) return res.status(400).json({ message: "Missing owner" });

    let ownerId = ownerInput;

    // if an email was provided, look up user by email and set ownerId to that user's id
    if (ownerInput.includes("@")) {
      const ownerUser = await User.findOne({ email: ownerInput });
      if (!ownerUser) {
        return res.status(404).json({ message: "Owner email not found" });
      }
      ownerId = ownerUser._id.toString();
    } else if (!mongoose.Types.ObjectId.isValid(ownerInput)) {
      // if not an email and not a valid ObjectId
      return res.status(400).json({ message: "Invalid owner id" });
    }

    const created = await Project.create({ ...parsed.data, owner: ownerId });
    console.log("Project created", { id: created._id.toString() });
    return res.status(201).json({ id: created._id.toString() });
  })
);

router.patch(
  "/:id",
  requireAuth(["admin", "manager"]),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const parsed = projectSchema.partial().safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid data" });

    const updated = await Project.findByIdAndUpdate(req.params.id, parsed.data, {
      new: true,
    }).lean();

    if (!updated) return res.status(404).json({ message: "Not found" });

    console.log("Project updated", { id: (updated as any)._id?.toString?.() ?? req.params.id });
    return res.json({
      id: (updated as any)._id.toString(),
      name: (updated as any).name,
      status: (updated as any).status,
    });
  })
);

router.delete(
  "/:id",
  requireAuth(["admin", "manager"]),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    await Project.findByIdAndDelete(req.params.id);
    await Task.deleteMany({ project: req.params.id });
    console.log("Project deleted", { id: req.params.id });
    return res.status(204).end();
  })
);

export default router;
