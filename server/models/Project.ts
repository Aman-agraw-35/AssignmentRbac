import { Schema, Types, model, models } from "mongoose";

const projectSchema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["planning", "active", "blocked", "complete"],
      default: "planning",
    },
    owner: { type: Types.ObjectId, ref: "User", required: true },
    members: [{ type: Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export interface ProjectDocument {
  _id: string;
  name: string;
  description: string;
  status: "planning" | "active" | "blocked" | "complete";
  owner: string;
  members: string[];
  createdAt: Date;
  updatedAt: Date;
}

export const Project =
  models.Project || model<ProjectDocument>("Project", projectSchema);

