import { ReactNode } from "react";
import { getSessionUser } from "@/lib/session";
import AppShell from "@/components/layout/app-shell";
import { redirect } from "next/navigation";

export default async function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return <AppShell user={user}>{children}</AppShell>;
}

