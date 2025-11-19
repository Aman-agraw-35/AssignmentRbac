import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { Project } from "../models/Project";
import { Task } from "../models/Task";

const demoUsers = [
  {
    name: "Ari Admin",
    email: "admin@rbac.dev",
    role: "admin",
    title: "Head of Operations",
    team: "Executive",
  },
  {
    name: "Mia Manager",
    email: "manager@rbac.dev",
    role: "manager",
    title: "Delivery Lead",
    team: "Web Team",
  },
  {
    name: "Uri User",
    email: "user@rbac.dev",
    role: "user",
    title: "Product Engineer",
    team: "Core Squad",
  },
] as const;

export async function seedData() {
  console.log("Checking database for existing data...");
  const totalUsers = await User.countDocuments();
  if (totalUsers > 0) {
    console.log(`✓ Database already seeded (${totalUsers} users found)`);
    return;
  }
  console.log("Seeding database with demo data...");
  const hashed = await bcrypt.hash("welcome123", 10);
  const createdUsers = await User.create(
    demoUsers.map((user) => ({
      ...user,
      password: hashed,
    }))
  );
  const manager = createdUsers.find((user) => user.role === "manager")!;
  const user = createdUsers.find((value) => value.role === "user")!;
  const admin = createdUsers.find((value) => value.role === "admin")!;
  const projects = await Project.create([
    {
      name: "Next Platform Refresh",
      description: "Rebuild the dashboard experience with RBAC.",
      status: "active",
      owner: manager._id,
      members: [manager._id, user._id],
    },
    {
      name: "Insights API",
      description: "Deliver unified reporting endpoints.",
      status: "planning",
      owner: admin._id,
      members: [admin._id, manager._id],
    },
  ]);
  await Task.create([
    {
      title: "Design dashboards",
      description: "Wireframe admin and manager views.",
      status: "in-progress",
      assignee: manager._id,
      project: projects[0]._id,
    },
    {
      title: "Implement auth guard",
      description: "Protect routes with middleware.",
      status: "todo",
      assignee: user._id,
      project: projects[0]._id,
    },
    {
      title: "Compile adoption report",
      description: "Aggregate usage per role.",
      status: "todo",
      assignee: admin._id,
      project: projects[1]._id,
    },
  ]);
  console.log("✓ Database seeded successfully");
}

