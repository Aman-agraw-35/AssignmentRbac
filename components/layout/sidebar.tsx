'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SessionUser } from "@/lib/session";
import { filteredNav } from "@/lib/nav";

type Props = {
  user: SessionUser;
};

export default function Sidebar({ user }: Props) {
  const pathname = usePathname();
  const items = filteredNav(user);
  return (
    <aside className="hidden w-72 flex-shrink-0 flex-col justify-between rounded-3xl border border-[color:rgb(var(--border))] bg-[rgb(var(--card))] p-6 lg:flex">
      <div>
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase text-muted">Control</p>
          <p className="text-2xl font-semibold">RBAC</p>
        </div>
        <nav className="space-y-1">
          {items.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-blue-600 text-white shadow-lg"
                    : "text-muted hover:bg-[rgb(var(--border))]/40"
                }`}
              >
                {item.label}
                {active && (
                  <span className="text-xs uppercase tracking-wide">active</span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="rounded-2xl border border-dashed border-[color:rgb(var(--border))] p-4">
        <p className="text-sm font-semibold">{user.name}</p>
        <p className="text-xs uppercase tracking-wide text-muted">{user.role}</p>
        <p className="mt-2 text-xs text-muted">{user.email}</p>
      </div>
    </aside>
  );
}

