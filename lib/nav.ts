import { SessionUser } from "./session";

export type NavItem = {
  label: string;
  href: string;
  roles: Array<SessionUser["role"]>;
};

export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", roles: ["admin", "manager", "user"] },
  { label: "Profile", href: "/profile", roles: ["admin", "manager", "user"] },
  { label: "Users", href: "/admin/users", roles: ["admin"] },
  { label: "Reports", href: "/admin/reports", roles: ["admin"] },
  { label: "Projects", href: "/manager/projects", roles: ["admin", "manager"] },
  { label: "Team", href: "/manager/team", roles: ["admin", "manager"] },
{ label: "My Tasks", href: "/tasks", roles: ["user"] },
];

export function filteredNav(user: SessionUser | null) {
  if (!user) return [];
  return navItems.filter((item) => item.roles.includes(user.role));
}

