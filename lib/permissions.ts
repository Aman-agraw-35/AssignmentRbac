import { redirect } from "next/navigation";
import type { SessionUser } from "./session";

export function ensureRoles(user: SessionUser | null, roles: SessionUser["role"][]) {
  if (!user) {
    redirect("/login");
  }
  if (!roles.includes(user.role)) {
    redirect("/dashboard");
  }
  return user;
}

