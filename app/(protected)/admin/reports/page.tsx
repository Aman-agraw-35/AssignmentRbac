import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { getSessionUser } from "@/lib/session";
import { ensureRoles } from "@/lib/permissions";
import DataTable from "@/components/common/data-table";
import StatusPill from "@/components/common/status-pill";
import type { ReportOverview, TimelineEntry } from "@/types/api";

export default async function ReportsPage() {
  const user = await getSessionUser();
  ensureRoles(user, ["admin"]);
  const token = (await cookies()).get("token")?.value;
  if (!token) redirect("/login");
  const [overview, timeline] = await Promise.all([
    apiRequest("/reports/overview", { token }) as Promise<ReportOverview>,
    apiRequest("/reports/timeline", { token }) as Promise<TimelineEntry[]>,
  ]);
  return (
    <div className="grid gap-6">
      <div className="surface grid gap-4 md:grid-cols-4">
        {[
          { label: "Users", value: overview.users },
          { label: "Projects", value: overview.projects },
          { label: "Tasks", value: overview.tasks },
          { label: "Active", value: overview.activeTasks },
        ].map((stat) => (
          <div key={stat.label}>
            <p className="text-sm text-muted">{stat.label}</p>
            <p className="text-3xl font-semibold">{stat.value}</p>
          </div>
        ))}
      </div>
      <div className="surface">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted">Latest activity</p>
            <h2 className="text-xl font-semibold">Audit trail</h2>
          </div>
        </div>
        <div className="mt-6">
          <DataTable
            columns={[
              { key: "title", label: "Task" },
              {
                key: "status",
                label: "Status",
                  render: (value) => (
                    <StatusPill
                      label={String(value)}
                      tone={value as TimelineEntry["status"]}
                    />
                ),
              },
              {
                key: "updatedAt",
                label: "Updated",
                render: (value) =>
                  new Date(value as string).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }),
              },
            ]}
            rows={timeline}
            emptyLabel="No recent actions"
          />
        </div>
      </div>
    </div>
  );
}

