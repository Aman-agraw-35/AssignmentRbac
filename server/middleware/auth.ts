import { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { AuthRequest, Role } from "../types";

export function requireAuth(allowed?: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const header = req.headers.authorization;
      const token =
        header?.startsWith("Bearer ") && header.split(" ")[1]
          ? header.split(" ")[1]
          : req.cookies?.token;
      if (!token) {
        return res.status(401).json({ message: "Missing token" });
      }
      const payload = jwt.verify(token, config.jwtSecret) as {
        sub: string;
        role: Role;
      };
      if (allowed && !allowed.includes(payload.role)) {
        return res.status(403).json({ message: "Forbidden" });
      }
      req.user = { id: payload.sub, role: payload.role };
      next();
    } catch {
      return res.status(401).json({ message: "Invalid token" });
    }
  };
}

