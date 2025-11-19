'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@rbac.dev");
  const [password, setPassword] = useState("welcome123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    console.log("Submitting login form", { email });
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });
      console.log("Login response received", {
        status: response.status,
        ok: response.ok,
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.message || "Unable to login");
      }
      const result = await response.json();
      console.log("Login successful", {
        email: result.user?.email,
        role: result.user?.role,
      });
      if (!result.token) {
        console.warn("Login response missing token");
        throw new Error("Session token missing");
      }
      try {
        await fetch("/api/auth/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: result.token }),
          credentials: "include",
        });
      } catch (syncError) {
        console.error("Failed to sync session cookie", syncError);
      }
      document.cookie = `token=${result.token}; path=/; Max-Age=${60 * 60 * 8}`;
      window.localStorage.setItem("rbac-user", JSON.stringify(result.user));
      console.log("Redirecting to dashboard");
      router.replace("/dashboard");
      router.refresh();
      window.location.href = "/dashboard";
    } catch (err) {
      console.error("Login failed", err);
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="surface shadow-xl">
      <p className="text-sm font-semibold text-blue-600">Next.js + Express</p>
      <h2 className="mt-2 text-3xl font-semibold">Sign in to continue</h2>
      <p className="text-muted mt-2">
        Use the seeded accounts: admin@rbac.dev, manager@rbac.dev,
        user@rbac.dev. Password is welcome123 for all users.
      </p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <label className="block text-sm font-medium">
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-3 focus:border-blue-500 focus:outline-none"
            required
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-3 focus:border-blue-500 focus:outline-none"
            required
          />
        </label>
        {error && (
          <p className="rounded-xl bg-red-500/10 px-4 py-2 text-sm text-red-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-blue-600 px-4 py-3 text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <div className="mt-8 space-y-2 rounded-2xl border border-dashed border-[color:rgb(var(--border))] p-4 text-sm">
        <p className="font-semibold text-muted uppercase tracking-wide text-xs">
          Role recap
        </p>
        <ul className="space-y-1">
          <li>
            <span className="font-semibold text-blue-600">Admin</span> can manage
            everything.
          </li>
          <li>
            <span className="font-semibold text-green-600">Manager</span> owns
            projects and teams.
          </li>
          <li>
            <span className="font-semibold text-purple-600">User</span> focuses on
            personal tasks.
          </li>
        </ul>
      </div>
    </div>
  );
}

