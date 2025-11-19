import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { getSessionUser } from "@/lib/session";
import { ensureRoles } from "@/lib/permissions";
import ProjectsPanel from "@/components/manager/projects-panel";
import type { ProjectSummary, TaskSummary } from "@/types/api";

export default async function ProjectsPage() {
  const user = await getSessionUser();
  ensureRoles(user, ["admin", "manager"]);
  const token = (await cookies()).get("token")?.value;
  if (!token) redirect("/login");
  const [projects, tasks] = await Promise.all([
    apiRequest("/projects", { token }) as Promise<ProjectSummary[]>,
    apiRequest("/tasks", { token }) as Promise<TaskSummary[]>,
  ]);
  return (
    <div className="surface">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted">Portfolio</p>
          <h1 className="text-2xl font-semibold">Projects</h1>
        </div>
      </div>
      <ProjectsPanel initialProjects={projects} tasks={tasks} token={token} />
    </div>
  );
}

