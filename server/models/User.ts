import { Schema, model, models } from "mongoose";
import { Role } from "../types";

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "manager", "user"], required: true },
    title: { type: String, default: "" },
    avatar: { type: String, default: "" },
    team: { type: String, default: "" },
    bio: { type: String, default: "" },
  },
  { timestamps: true }
);

export interface UserDocument {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  title?: string;
  avatar?: string;
  team?: string;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const User = models.User || model<UserDocument>("User", userSchema);

