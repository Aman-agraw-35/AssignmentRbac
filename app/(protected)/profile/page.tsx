import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiRequest } from "@/lib/api";
import ProfilePanel from "@/components/profile/profile-panel";
import type { SessionUser } from "@/lib/session";

export default async function ProfilePage() {
  const token = (await cookies()).get("token")?.value;
  if (!token) redirect("/login");
  const profile = (await apiRequest("/profile", {
    token,
  })) as SessionUser;
  return (
    <div className="surface">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted">Personal details</p>
          <h1 className="text-2xl font-semibold">Profile</h1>
        </div>
      </div>
      <ProfilePanel initialProfile={profile} token={token} />
    </div>
  );
}

