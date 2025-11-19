import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { config } from "./config";
import { connectDB } from "./db";
import { seedData } from "./utils/seed";
import authRoutes from "./routes/auth";
import userRoutes from "./routes/users";
import projectRoutes from "./routes/projects";
import taskRoutes from "./routes/tasks";
import reportRoutes from "./routes/reports";
import profileRoutes from "./routes/profile";
import teamRoutes from "./routes/team";

async function bootstrap() {
  console.log("Starting server...");
  console.log("MongoDB URI:", config.mongoUri.replace(/\/\/.*@/, "//***:***@"));
  console.log("API Port:", config.apiPort);
  
  try {
    await connectDB();
    await seedData();
  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  }
  
  const app = express();
  app.use(
    cors({
      origin: config.corsOrigins,
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(cookieParser());
  app.get("/api/health", (_req, res) =>
    res.json({ status: "ok", time: new Date().toISOString() })
  );
  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/profile", profileRoutes);
  app.use("/api/team", teamRoutes);
  app.use("/api/projects", projectRoutes);
  app.use("/api/tasks", taskRoutes);
  app.use("/api/reports", reportRoutes);
  app.use((_req, res) => res.status(404).json({ message: "Not found" }));
  app.use(
    (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Internal server error";
      console.error("Unhandled API error", err);
      if (res.headersSent) {
        _next(err);
        return;
      }
      res.status(500).json({ message });
    }
  );
  app.listen(config.apiPort, () => {
    console.log(`✓ Express server ready on http://localhost:${config.apiPort}`);
    console.log(`✓ Health check: http://localhost:${config.apiPort}/api/health`);
  });
}

bootstrap().catch((err) => {
  console.error("\n❌ Failed to start server");
  console.error("Error:", err.message || err);
  console.error("\n" + "=".repeat(60));
  process.exit(1);
});

