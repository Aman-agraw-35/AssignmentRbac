import { config as loadEnv } from "dotenv";

loadEnv();
loadEnv({ path: ".env.local", override: true });

export const config = {
  mongoUri:
    process.env.MONGODB_URI! ||
    "mongodb://127.0.0.1:27017/rbac_dashboard",
  jwtSecret: process.env.JWT_SECRET || "local-dev-secret",
  apiPort: Number(process.env.API_PORT || 4000),
  corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:3000")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean),
};

