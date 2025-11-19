import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { getSessionUser } from "@/lib/session";
import StatCard from "@/components/common/stat-card";
import DataTable from "@/components/common/data-table";
import StatusPill from "@/components/common/status-pill";
import type { ProjectSummary, ReportOverview, TaskSummary } from "@/types/api";

export default async function DashboardPage() {
  const token = (await cookies()).get("token")?.value;
  if (!token) redirect("/login");
  const [user, tasks] = await Promise.all([
    getSessionUser(),
    apiRequest("/tasks", { token }) as Promise<TaskSummary[]>,
  ]);
  if (!user) redirect("/login");
  const canSeeProjects = user.role !== "user";
  const tasksSubset = tasks.slice(0, 5);
  let projects: ProjectSummary[] = [];
  let reports: ReportOverview | null = null;
  if (canSeeProjects) {
    projects = (await apiRequest("/projects", { token })) as ProjectSummary[];
  }
  if (user.role === "admin") {
    reports = (await apiRequest("/reports/overview", { token })) as ReportOverview;
  }
  return (
    <div className="grid-fill">
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Open tasks"
          value={reports ? reports.activeTasks : tasks.length}
          hint="Active work"
        />
        <StatCard
          label="Total tasks"
          value={reports ? reports.tasks : tasks.length}
          hint="Team focus"
          tone="success"
        />
        {canSeeProjects && (
          <StatCard
            label="Projects"
            value={projects.length}
            hint="Portfolio"
            tone="warning"
          />
        )}
        {user.role === "admin" && reports && (
          <StatCard label="Users" value={reports.users} hint="Active seats" />
        )}
      </section>
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="surface">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">My tasks</h3>
            <a className="text-sm font-medium text-blue-600" href="/tasks">
              View all
            </a>
          </div>
          <div className="mt-6">
            <DataTable
              columns={[
                { key: "title", label: "Title" },
                {
                  key: "status",
                  label: "Status",
                  render: (value) => (
                    <StatusPill
                      label={String(value)}
                      tone={value as TaskSummary["status"]}
                    />
                  ),
                },
                { key: "projectName", label: "Project" },
              ]}
              rows={tasksSubset}
              emptyLabel="No tasks yet"
            />
          </div>
        </div>
        {canSeeProjects && (
          <div className="surface">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Projects</h3>
              <a className="text-sm font-medium text-blue-600" href="/manager/projects">
                Manage
              </a>
            </div>
            <div className="mt-6">
              <DataTable
                columns={[
                  { key: "name", label: "Name" },
                {
                  key: "status",
                  label: "Status",
                  render: (value) => (
                    <StatusPill
                      label={String(value)}
                      tone={value as ProjectSummary["status"]}
                    />
                  ),
                },
                  { key: "taskCount", label: "Tasks" },
                ]}
                rows={projects.slice(0, 5)}
                emptyLabel="No projects tracked"
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

