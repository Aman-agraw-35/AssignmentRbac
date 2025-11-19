export const rolePaths: Record<string, Array<"admin" | "manager" | "user">> = {
  "/dashboard": ["admin", "manager", "user"],
  "/profile": ["admin", "manager", "user"],
  "/admin": ["admin"],
  "/admin/users": ["admin"],
  "/admin/reports": ["admin"],
  "/manager": ["admin", "manager"],
  "/manager/projects": ["admin", "manager"],
  "/manager/team": ["admin", "manager"],
  "/tasks": ["user"],
};

export function canAccess(pathname: string, role?: "admin" | "manager" | "user") {
  if (!role) return false;
  const matchingEntry = Object.entries(rolePaths).find(([path]) =>
    pathname.startsWith(path)
  );
  if (!matchingEntry) return true;
  return matchingEntry[1].includes(role);
}

