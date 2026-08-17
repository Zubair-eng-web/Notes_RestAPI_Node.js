import express from "express";
import notesRouter from "./routes/notes.js";

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Built-in body parser middleware for JSON payloads
app.use(express.json());

// 2. Custom request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// 3. Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "DevSynt Week 3 - Notes REST API",
    uptime: process.uptime()
  });
});

// 4. Mount Notes Router
app.use("/api/notes", notesRouter);

// 5. 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    status: 404,
    error: "Not Found",
    message: `API endpoint ${req.method} ${req.originalUrl} does not exist.`
  });
});

// 6. Global error handling middleware
app.use((err, req, res, next) => {
  console.error("Global Error Handler:", err);
  res.status(500).json({
    success: false,
    status: 500,
    error: "Internal Server Error",
    message: err.message || "An unexpected error occurred on the server."
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Notes REST API server is running on http://localhost:${PORT}`);
  console.log(`📡 Endpoints available:`);
  console.log(`   GET    /api/notes       - Fetch all notes`);
  console.log(`   GET    /api/notes/:id   - Fetch note by ID`);
  console.log(`   POST   /api/notes       - Create new note`);
  console.log(`   PUT    /api/notes/:id   - Update note by ID`);
  console.log(`   DELETE /api/notes/:id   - Delete note by ID`);
});
