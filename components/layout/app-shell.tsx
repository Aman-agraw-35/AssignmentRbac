import type { ReactNode } from "react";
import Sidebar from "./sidebar";
import TopBar from "./top-bar";
import type { SessionUser } from "@/lib/session";

type Props = {
  user: SessionUser;
  children: ReactNode;
};

export default function AppShell({ user, children }: Props) {
  return (
    <div className="min-h-screen bg-[rgb(var(--background))] px-4 py-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl gap-6">
        <Sidebar user={user} />
        <main className="flex-1">
          <TopBar user={user} />
          {children}
        </main>
      </div>
    </div>
  );
}

