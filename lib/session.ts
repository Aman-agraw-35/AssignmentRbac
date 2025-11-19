import { cookies } from "next/headers";
import { apiRequest } from "./api";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "manager" | "user";
  title?: string;
  team?: string;
  bio?: string;
  createdAt?: string;
}

export async function getSessionUser() {
  const token = (await cookies()).get("token")?.value;
  if (!token) return null;
  try {
    const user = await apiRequest("/auth/me", { token });
    return user as SessionUser;
  } catch {
    return null;
  }
}

