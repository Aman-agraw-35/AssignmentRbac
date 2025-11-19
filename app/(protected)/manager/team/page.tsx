import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { getSessionUser } from "@/lib/session";
import { ensureRoles } from "@/lib/permissions";
import TeamPanel from "@/components/manager/team-panel";
import type { TeamMember } from "@/types/api";

export default async function TeamPage() {
  const user = await getSessionUser();
  ensureRoles(user, ["admin", "manager"]);
  const token = (await cookies()).get("token")?.value;
  if (!token) redirect("/login");
  const team = (await apiRequest("/team", { token })) as TeamMember[];
  return (
    <div className="surface">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted">People</p>
          <h1 className="text-2xl font-semibold">Team view</h1>
        </div>
      </div>
      <TeamPanel members={team} />
    </div>
  );
}

