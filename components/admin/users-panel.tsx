'use client';

import { useMemo, useState } from "react";
import type { UserSummary, Role } from "@/types/api";

const apiBase =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

type FormState = {
  id?: string;
  name: string;
  email: string;
  password: string;
  role: Role;
};

type Props = {
  initialUsers: UserSummary[];
  token: string;
};

const defaultForm: FormState = {
  name: "",
  email: "",
  password: "welcome123",
  role: "user",
};

export default function UsersPanel({ initialUsers, token }: Props) {
  const [users, setUsers] = useState(initialUsers);
  const [filter, setFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "all">("all");
  const [form, setForm] = useState<FormState>(defaultForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const filtered = useMemo(() => {
    return users.filter((user) => {
      const matchesName = user.name
        .toLowerCase()
        .includes(filter.toLowerCase());
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      return matchesName && matchesRole;
    });
  }, [users, filter, roleFilter]);

  function startEditing(user: UserSummary) {
    setForm({
      id: user.id,
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
    });
  }

  function resetForm() {
    setForm(defaultForm);
    setMessage("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const payload = {
      name: form.name,
      email: form.email,
      role: form.role,
      ...(form.password ? { password: form.password } : {}),
    };
    const target = form.id
      ? `${apiBase}/users/${form.id}`
      : `${apiBase}/users`;
    const method = form.id ? "PATCH" : "POST";
    const response = await fetch(target, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      setMessage(error.message || "Unable to save");
      return;
    }
    const data = await response.json();
    if (form.id) {
      setUsers((prev) =>
        prev.map((user) => (user.id === form.id ? { ...user, ...data } : user))
      );
      setMessage("User updated");
    } else {
      setUsers((prev) => [...prev, data]);
      setMessage("User created");
    }
    resetForm();
  }

  async function deleteUser(id: string) {
    const response = await fetch(`${apiBase}/users/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) return;
    setUsers((prev) => prev.filter((user) => user.id !== id));
  }

  async function changeRole(id: string, role: Role) {
    const response = await fetch(`${apiBase}/users/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ role }),
    });
    if (!response.ok) return;
    setUsers((prev) =>
      prev.map((user) => (user.id === id ? { ...user, role } : user))
    );
  }

  function downloadCSV() {
    const headers = ["Name", "Email", "Role", "Team"];
    const rows = filtered.map((user) => [
      user.name,
      user.email,
      user.role,
      user.team || "",
    ]);
    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `users-${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <input
          placeholder="Search by name"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="flex-1 rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2"
        />
        <select
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value as Role | "all")}
          className="rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2"
        >
          <option value="all">All roles</option>
          <option value="admin">Admin</option>
          <option value="manager">Manager</option>
          <option value="user">User</option>
        </select>
        <button
          onClick={downloadCSV}
          type="button"
          className="rounded-2xl border border-[color:rgb(var(--border))] px-4 py-2 text-sm font-medium"
        >
          Export CSV
        </button>
      </div>
      <div className="overflow-hidden rounded-3xl border border-[color:rgb(var(--border))]">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-[rgb(var(--border))]/40 text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((user) => (
              <tr
                key={user.id}
                className="border-t border-[color:rgb(var(--border))]/60"
              >
                <td className="px-4 py-3 font-medium">{user.name}</td>
                <td className="px-4 py-3">{user.email}</td>
                <td className="px-4 py-3">
                  <select
                    value={user.role}
                    onChange={(event) =>
                      changeRole(user.id, event.target.value as Role)
                    }
                    className="rounded-xl border border-[color:rgb(var(--border))] bg-transparent px-3 py-1 text-sm"
                  >
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                    <option value="user">User</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => startEditing(user)}
                      className="text-blue-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteUser(user.id)}
                      className="text-rose-600"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-6 text-center text-sm text-muted"
                >
                  No users match your filters
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-dashed border-[color:rgb(var(--border))] p-6"
      >
        <div className="flex items-center justify-between">
          <p className="text-lg font-semibold">
            {form.id ? "Update user" : "Add user"}
          </p>
          <button
            type="button"
            onClick={resetForm}
            className="text-sm font-medium text-muted"
          >
            Reset
          </button>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <label className="text-sm font-medium">
            Full name
            <input
              value={form.name}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, name: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2"
              required
            />
          </label>
          <label className="text-sm font-medium">
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, email: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2"
              required
            />
          </label>
          <label className="text-sm font-medium">
            Role
            <select
              value={form.role}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, role: event.target.value as Role }))
              }
              className="mt-2 w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2"
            >
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="user">User</option>
            </select>
          </label>
          <label className="text-sm font-medium">
            Password
            <input
              type="password"
              value={form.password}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, password: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2"
              placeholder="Leave blank to keep current password"
            />
          </label>
        </div>
        {message && <p className="mt-4 text-sm text-blue-600">{message}</p>}
        <button
          type="submit"
          disabled={saving}
          className="mt-6 rounded-2xl bg-blue-600 px-6 py-3 text-white"
        >
          {saving ? "Saving..." : "Save user"}
        </button>
      </form>
    </div>
  );
}

