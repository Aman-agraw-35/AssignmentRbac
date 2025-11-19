export type Role = "admin" | "manager" | "user";

export type UserSummary = {
  id: string;
  name: string;
  email: string;
  role: Role;
  title?: string;
  team?: string;
  createdAt?: string;
};

export type ReportOverview = {
  users: number;
  projects: number;
  tasks: number;
  activeTasks: number;
};

export type TaskStatus = "todo" | "in-progress" | "done";

export type TimelineEntry = {
  id: string;
  title: string;
  status: TaskStatus;
  updatedAt: string;
};

export type ProjectSummary = {
  id: string;
  name: string;
  description?: string;
  status: "planning" | "active" | "blocked" | "complete";
  ownerName?: string;
  owner?: string;
  members: number;
  taskCount: number;
};

export type TaskSummary = {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  projectName?: string;
  assigneeName?: string;
  updatedAt?: string;
};

export type TeamMember = {
  id: string;
  name: string;
  role: Role;
  email: string;
  team?: string;
  taskSummary: {
    total: number;
    done: number;
    active: number;
  };
};

