import { Router } from "express";
import { z } from "zod";
import { Task } from "../models/Task";
import { requireAuth } from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

const router = Router();

const taskSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
  status: z.enum(["todo", "in-progress", "done"]).optional(),
  dueDate: z.string().datetime().optional(),
  assignee: z.string().min(1),
  project: z.string().min(1),
});

router.get(
  "/",
  requireAuth(),
  asyncHandler(async (req, res) => {
    const filter: Record<string, unknown> = {};
    if ((req as any).user?.role === "user") {
      filter.assignee = (req as any).user.id;
    }
    const tasks = await Task.find(filter)
      .populate("project", "name")
      .populate("assignee", "name")
      .lean();
    console.log("Tasks fetched", { count: tasks.length });
    return res.json(
      tasks.map((task) => {
        const project = task.project as { name?: string } | null;
        const assignee = task.assignee as { name?: string } | null;
        return {
          id: typeof task._id === "object" && task._id !== null && "toString" in task._id
            ? (task._id as { toString: () => string }).toString()
            : String(task._id),
          title: task.title,
          description: task.description,
          status: task.status,
          projectName: project?.name,
          assigneeName: assignee?.name,
          updatedAt: task.updatedAt,
        };
      })
    );
  })
);

router.post(
  "/",
  requireAuth(["admin", "manager"]),
  asyncHandler(async (req, res) => {
    const parsed = taskSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ message: "Invalid data" });
    const created = await Task.create(parsed.data);
    console.log("Task created", { id: created._id.toString() });
    return res.status(201).json({ id: created._id });
  })
);

router.patch(
  "/:id",
  requireAuth(),
  asyncHandler(async (req, res) => {
    const parsed = taskSchema.partial().safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ message: "Invalid data" });
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Not found" });
    if ((req as any).user?.role === "user" && task.assignee.toString() !== (req as any).user.id) {
      console.warn("Unauthorized task update attempt", {
        user: (req as any).user?.id,
        task: req.params.id,
      });
      return res.status(403).json({ message: "Forbidden" });
    }
    Object.assign(task, parsed.data);
    await task.save();
    console.log("Task updated", { id: task._id.toString() });
    return res.json({ id: task._id });
  })
);

export default router;

