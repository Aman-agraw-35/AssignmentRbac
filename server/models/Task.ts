import { Schema, Types, model, models } from "mongoose";

const taskSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["todo", "in-progress", "done"],
      default: "todo",
    },
    dueDate: { type: Date, default: null },
    assignee: { type: Types.ObjectId, ref: "User", required: true },
    project: { type: Types.ObjectId, ref: "Project", required: true },
  },
  { timestamps: true }
);

export interface TaskDocument {
  _id: string;
  title: string;
  description: string;
  status: "todo" | "in-progress" | "done";
  dueDate: Date | null;
  assignee: string;
  project: string;
  createdAt: Date;
  updatedAt: Date;
}

export const Task = models.Task || model<TaskDocument>("Task", taskSchema);

