import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { getSessionUser } from "@/lib/session";
import { ensureRoles } from "@/lib/permissions";
import TaskBoard from "@/components/tasks/task-board";
import type { TaskSummary } from "@/types/api";

export default async function TasksPage() {
  const user = await getSessionUser();
  ensureRoles(user, ["user"]);
  const token = (await cookies()).get("token")?.value;
  if (!token) redirect("/login");
  const tasks = (await apiRequest("/tasks", { token })) as TaskSummary[];
  return (
    <div className="surface">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted">Stay on track</p>
          <h1 className="text-2xl font-semibold">My Tasks</h1>
        </div>
      </div>
      <TaskBoard initialTasks={tasks} token={token} />
    </div>
  );
}

