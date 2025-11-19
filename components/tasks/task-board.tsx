'use client';

import { useMemo, useState } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import StatusPill from "../common/status-pill";
import type { TaskSummary } from "@/types/api";

const taskStatuses: TaskSummary["status"][] = ["todo", "in-progress", "done"];

dayjs.extend(relativeTime);

const apiBase =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

type Props = {
  initialTasks: TaskSummary[];
  token: string;
};

export default function TaskBoard({ initialTasks, token }: Props) {
  const [tasks, setTasks] = useState(initialTasks);
  const [filter, setFilter] = useState("");
  const [updating, setUpdating] = useState<string | null>(null);

  const grouped = useMemo(() => {
    return taskStatuses.map((status) => ({
      status,
      items: tasks.filter(
        (task) =>
          task.status === status &&
          task.title.toLowerCase().includes(filter.toLowerCase())
      ),
    }));
  }, [tasks, filter]);

  async function updateTask(id: string, status: TaskSummary["status"]) {
    setUpdating(id);
    try {
      const response = await fetch(`${apiBase}/tasks/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Unable to update task");
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? { ...task, status } : task))
      );
    } finally {
      setUpdating(null);
    }
  }

  return (
    <div className="mt-8 space-y-4">
      <input
        placeholder="Search tasks"
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
        className="w-full rounded-2xl border border-[color:rgb(var(--border))] bg-transparent px-4 py-2"
      />
      <div className="grid gap-4 md:grid-cols-3">
        {grouped.map((column) => (
          <div key={column.status} className="rounded-2xl bg-[rgb(var(--card))] p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold uppercase">
                {column.status.replace("-", " ")}
              </p>
              <span className="text-xs text-muted">{column.items.length}</span>
            </div>
            <div className="mt-4 space-y-3">
              {column.items.map((task) => (
                <div
                  key={task.id}
                  className="rounded-2xl border border-[color:rgb(var(--border))] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{task.title}</p>
                    <StatusPill label={task.status} tone={task.status} />
                  </div>
                  <p className="mt-2 text-sm text-muted">{task.projectName}</p>
                  <p className="mt-1 text-xs text-muted">
                    Updated {task.updatedAt ? dayjs(task.updatedAt).fromNow() : ""}
                  </p>
                  <select
                    className="mt-3 w-full rounded-xl border border-[color:rgb(var(--border))] bg-transparent px-3 py-2 text-sm"
                    value={task.status}
                    onChange={(event) =>
                      updateTask(
                        task.id,
                        event.target.value as TaskSummary["status"]
                      )
                    }
                    disabled={updating === task.id}
                  >
                    <option value="todo">To do</option>
                    <option value="in-progress">In progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              ))}
              {column.items.length === 0 && (
                <p className="rounded-2xl border border-dashed border-[color:rgb(var(--border))] p-4 text-center text-sm text-muted">
                  Nothing here
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

