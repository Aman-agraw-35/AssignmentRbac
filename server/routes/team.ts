import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { User } from "../models/User";
import { Task } from "../models/Task";
import { asyncHandler } from "../utils/async-handler";

const router = Router();

router.get(
  "/",
  requireAuth(["admin", "manager"]),
  asyncHandler(async (_req, res) => {
    const members = await User.find().lean();
    const tasks = await Task.find().lean();
    const response = members.map((member: any) => {
      const personalTasks = tasks.filter(
        (task: any) => {
          // Defensive: handle potential missing assignee or member._id
          if (!task.assignee || !member._id) return false;
          return task.assignee.toString() === member._id.toString();
        }
      );
      const taskSummary = {
        total: personalTasks.length,
        done: personalTasks.filter((task: any) => task.status === "done").length,
        active: personalTasks.filter((task) => task.status !== "done").length,
      };
      return {
        id: member._id.toString(),
        name: member.name,
        role: member.role,
        email: member.email,
        team: member.team,
        taskSummary,
      };
    });
    console.log("Team overview fetched", { members: response.length });
    return res.json(response);
  })
);

export default router;

