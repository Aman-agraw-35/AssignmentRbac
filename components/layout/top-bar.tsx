'use client';

import { useRouter } from "next/navigation";
import type { SessionUser } from "@/lib/session";
import ThemeToggle from "../ui/theme-toggle";

type Props = {
  user: SessionUser;
};

export default function TopBar({ user }: Props) {
  const router = useRouter();

  async function handleLogout() {
    console.log("Logging out");
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch (error) {
      console.error("Logout failed", error);
    }
    window.localStorage.removeItem("rbac-user");
    router.replace("/login");
    router.refresh();
  }

  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-muted text-xs uppercase">Welcome back</p>
        <p className="text-2xl font-semibold">{user.name}</p>
      </div>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <button
          onClick={handleLogout}
          className="rounded-full border border-[color:rgb(var(--border))] px-4 py-2 text-sm font-medium hover:border-blue-600 hover:text-blue-600"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

