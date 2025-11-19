import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { User } from "../models/User";
import { Project } from "../models/Project";
import { Task } from "../models/Task";
import { asyncHandler } from "../utils/async-handler";

const router = Router();

router.get(
  "/overview",
  requireAuth(["admin"]),
  asyncHandler(async (_req, res) => {
    const [users, projects, tasks, activeTasks] = await Promise.all([
      User.countDocuments(),
      Project.countDocuments(),
      Task.countDocuments(),
      Task.countDocuments({ status: { $ne: "done" } }),
    ]);
    console.log("Reports overview fetched");
    return res.json({
      users,
      projects,
      tasks,
      activeTasks,
    });
  })
);

router.get(
  "/timeline",
  requireAuth(["admin"]),
  asyncHandler(async (_req, res) => {
    const latestTasks = await Task.find()
      .sort({ updatedAt: -1 })
      .limit(10)
      .lean();
    console.log("Reports timeline fetched", { count: latestTasks.length });
    return res.json(
      latestTasks.map((task) => ({
        id: String((task as { _id: unknown })._id),
        title: task.title,
        status: task.status,
        updatedAt: task.updatedAt,
      }))
    );
  })
);
export default router;