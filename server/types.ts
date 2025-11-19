import { Request } from "express";

export type Role = "admin" | "manager" | "user";

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: Role;
  };
}

