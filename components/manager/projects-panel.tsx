'use client';

import { useRouter } from "next/navigation";
import { useState } from "react";
import StatusPill from "../common/status-pill";
import type { ProjectSummary, TaskSummary } from "@/types/api";

const apiBase =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

type Props = {
  initialProjects: ProjectSummary[];
  tasks: TaskSummary[];
  token: string;
};

const defaultForm = {
  name: "",
  description: "",
  owner: "",
};

const projectStatuses: ProjectSummary["status"][] = [
  "planning",
  "active",
  "blocked",
  "complete",
];

const taskStatuses: Array<TaskSummary["status"]> = ["todo", "in-progress", "done"];

export default function ProjectsPanel({
  initialProjects,
  tasks,
  token,
}: Props) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function refreshProjects(message?: string) {
    try {
      const response = await fetch(`${apiBase}/projects`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.message || "Unable to refresh projects");
      }
      const latest = (await response.json()) as ProjectSummary[];
      setProjects(latest);
      router.refresh();
      if (message) {
        setMessage(message);
      }
    } catch (err) {
      console.error("Failed to refresh projects", err);
      setError(
        err instanceof Error ? err.message : "Unable to refresh project list"
      );
    }
  }

  async function updateProject(id: string, updates: Partial<ProjectSummary>) {
    setError("");
    console.log("Updating project", { id, updates });
    const response = await fetch(`${apiBase}/projects/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updates),
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      setError(
        payload.message || "Unable to update project. Check console for details."
      );
      console.error("Failed to update project", { id, updates, payload });
      return;
    }
    console.log("Project updated");
    await refreshProjects("Project updated");
  }

  async function deleteProject(id: string) {
    setError("");
    console.log("Deleting project", { id });
    const response = await fetch(`${apiBase}/projects/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      setError(payload.message || "Unable to delete project");
      console.error("Failed to delete project", { id, payload });
      return;
    }
    console.log("Project deleted");
    await refreshProjects("Project deleted");
  }

  async function createProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    const payload: Record<string, unknown> = {
      name: form.name,
      description: form.description,
      members: [],
    };
    if (form.owner) {
      payload.owner = form.owner;
    }
    console.log("Creating project", payload);
    try {
      const response = await fetch(`${apiBase}/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const payloadError = await response.json().catch(() => ({}));
        const message =
          payloadError.message ||
          `Failed to create project (status ${response.status})`;
        console.error("Create project failed", { payload, payloadError });
        setError(message);
        alert(message);
        return;
      }
      const { id } = await response.json();
      console.log("Project created", { id });
      setForm(defaultForm);
      await refreshProjects("Project created");
    } catch (err) {
      console.error("Unexpected project creation error", err);
      setError("Unexpected error creating project");
      alert("Unexpected error creating project. Check console for details.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 space-y-6">
      <div className="overflow-hidden rounded-3xl border border-[color:rgb(var(--border))]">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-[rgb(var(--border))]/40 text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Tasks</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id} className="border-t border-[color:rgb(var(--border))]/60">
                <td className="px-4 py-3">
                  <p className="font-semibold">{project.name}</p>
                  <p className="text-sm text-muted">{project.description}</p>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={project.status}
                    onChange={(event) =>
                      updateProject(project.id, {
                        status: event.target.value as ProjectSummary["status"],
                      })
                    }
                    className="rounded-xl border border-[color:rgb(var(--border))] bg-transparent px-3 py-2 text-sm"
                  >
                    {projectStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">{project.taskCount ?? 0}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => deleteProject(project.id)}
                    className="text-rose-600"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {projects.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-sm text-muted" colSpan={4}>
                  No projects yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="rounded-3xl border border-dashed border-[color:rgb(var(--border))] p-6">
        <p className="text-lg font-semibold">Add project</p>
        <form onSubmit={createProject} className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium">
            Name
            <input
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              required
              className="mt-2 w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2"
            />
          </label>
          <label className="text-sm font-medium">
            Squad owner email
            <input
              value={form.owner}
              onChange={(event) => setForm((prev) => ({ ...prev, owner: event.target.value }))}
              placeholder="manager@rbac.dev"
              className="mt-2 w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2"
            />
          </label>
          <label className="text-sm font-medium md:col-span-2">
            Description
            <textarea
              value={form.description}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, description: event.target.value }))
              }
              rows={3}
              className="mt-2 w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="rounded-2xl bg-blue-600 px-6 py-3 text-white"
          >
            {saving ? "Saving..." : "Create project"}
          </button>
          {message && <p className="text-sm text-blue-600">{message}</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}
        </form>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {taskStatuses.map((status) => {
          const group = {
            status,
            items: tasks.filter((task) => task.status === status),
          };
          return (
            <div key={group.status} className="rounded-3xl border border-[color:rgb(var(--border))] p-4">
              <div className="flex items-center justify-between">
                <p className="font-semibold capitalize">{group.status}</p>
                <span className="text-xs text-muted">{group.items.length}</span>
              </div>
              <div className="mt-4 space-y-3">
                {group.items.map((task) => (
                  <div key={task.id} className="rounded-2xl border border-[color:rgb(var(--border))] p-3">
                    <p className="text-sm font-semibold">{task.title}</p>
                    <p className="text-xs text-muted">{task.projectName}</p>
                    <StatusPill
                      label={task.status}
                      tone={task.status as TaskSummary["status"]}
                    />
                  </div>
                ))}
                {group.items.length === 0 && (
                  <p className="text-sm text-muted">No tasks</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

