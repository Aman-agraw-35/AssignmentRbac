import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { getSessionUser } from "@/lib/session";
import { ensureRoles } from "@/lib/permissions";
import UsersPanel from "@/components/admin/users-panel";
import type { UserSummary } from "@/types/api";

export default async function AdminUsersPage() {
  const user = await getSessionUser();
  ensureRoles(user, ["admin"]);
  const token = (await cookies()).get("token")?.value;
  if (!token) redirect("/login");
  const users = (await apiRequest("/users", { token })) as UserSummary[];
  return (
    <div className="grid-fill">
      <div className="surface">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted">Admin control</p>
            <h1 className="text-2xl font-semibold">Users</h1>
          </div>
        </div>
        <UsersPanel initialUsers={users} token={token} />
      </div>
    </div>
  );
}

