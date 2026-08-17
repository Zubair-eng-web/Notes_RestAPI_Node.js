import express, { Request, Response, NextFunction } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import notesRouter from "./routes/notes.ts";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // 1. Built-in body parsing middleware for JSON
  app.use(express.json());

  // 2. Custom request logging middleware
  app.use((req: Request, _res: Response, next: NextFunction) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url}`);
    next();
  });

  // 3. API Health Check Route
  app.get("/api/health", (_req: Request, res: Response) => {
    res.status(200).json({
      status: "ok",
      timestamp: new Date().toISOString(),
      service: "DevSynt Week 3 - Notes REST API",
      uptime: process.uptime()
    });
  });

  // 4. Mount Notes CRUD Router under /api/notes
  app.use("/api/notes", notesRouter);

  // 5. Catch-all for undefined API routes
  app.all("/api/*", (req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      status: 404,
      error: "Not Found",
      message: `API endpoint ${req.method} ${req.originalUrl} does not exist.`
    });
  });

  // 6. Global Error Handling Middleware
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error("Global Error Handler:", err);
    res.status(500).json({
      success: false,
      status: 500,
      error: "Internal Server Error",
      message: err.message || "An unexpected error occurred on the server."
    });
  });

  // 7. Vite Integration: middleware in dev, static files in prod
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Notes REST API server is running on http://localhost:${PORT}`);
    console.log(`📡 Endpoints available:`);
    console.log(`   GET    /api/notes       - Fetch all notes`);
    console.log(`   GET    /api/notes/:id   - Fetch note by ID`);
    console.log(`   POST   /api/notes       - Create new note`);
    console.log(`   PUT    /api/notes/:id   - Update note by ID`);
    console.log(`   DELETE /api/notes/:id   - Delete note by ID`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
