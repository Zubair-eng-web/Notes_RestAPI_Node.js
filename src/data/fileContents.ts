export interface ProjectFile {
  path: string;
  name: string;
  language: string;
  description: string;
  content: string;
}

export const projectFiles: ProjectFile[] = [
  {
    path: "server.js",
    name: "server.js",
    language: "javascript",
    description: "Main Express application entry point configuring middleware, logging, routers, 404 handler, and global error handling.",
    content: `import express from "express";
import notesRouter from "./routes/notes.js";

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Built-in body parser middleware for JSON payloads
app.use(express.json());

// 2. Custom request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(\`[\${timestamp}] \${req.method} \${req.url}\`);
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

// 4. Mount Notes Router under /api/notes
app.use("/api/notes", notesRouter);

// 5. 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    status: 404,
    error: "Not Found",
    message: \`API endpoint \${req.method} \${req.originalUrl} does not exist.\`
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
  console.log(\`🚀 Notes REST API server is running on http://localhost:\${PORT}\`);
  console.log(\`📡 Endpoints available:\`);
  console.log(\`   GET    /api/notes       - Fetch all notes\`);
  console.log(\`   GET    /api/notes/:id   - Fetch note by ID\`);
  console.log(\`   POST   /api/notes       - Create new note\`);
  console.log(\`   PUT    /api/notes/:id   - Update note by ID\`);
  console.log(\`   DELETE /api/notes/:id   - Delete note by ID\`);
});`
  },
  {
    path: "routes/notes.js",
    name: "notes.js (Router)",
    language: "javascript",
    description: "Express router implementing CRUD endpoints (GET all, GET one, POST, PUT, DELETE) with status codes & validation.",
    content: `import express from "express";
import {
  getAllNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
  resetNotes
} from "../data/notes.js";
import { validateNote } from "../middleware/validateNote.js";

const router = express.Router();

// GET /api/notes - Get all notes
router.get("/", (req, res) => {
  try {
    const search = req.query.search;
    const notes = getAllNotes(search);

    res.status(200).json({
      success: true,
      status: 200,
      count: notes.length,
      data: notes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 500,
      error: "Internal Server Error",
      message: "An unexpected error occurred while fetching notes."
    });
  }
});

// GET /api/notes/:id - Get a single note by ID
router.get("/:id", (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: "Bad Request",
        message: "Note ID must be a valid integer."
      });
    }

    const note = getNoteById(id);

    if (!note) {
      return res.status(404).json({
        success: false,
        status: 404,
        error: "Not Found",
        message: \`Note with ID \${id} was not found.\`
      });
    }

    res.status(200).json({
      success: true,
      status: 200,
      data: note
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 500,
      error: "Internal Server Error",
      message: "An unexpected error occurred while retrieving the note."
    });
  }
});

// POST /api/notes - Create a new note
router.post("/", validateNote, (req, res) => {
  try {
    const { title, content } = req.body;
    const newNote = createNote(title, content);

    res.status(201).json({
      success: true,
      status: 201,
      message: "Note created successfully.",
      data: newNote
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 500,
      error: "Internal Server Error",
      message: "An unexpected error occurred while creating the note."
    });
  }
});

// PUT /api/notes/:id - Update an existing note
router.put("/:id", validateNote, (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: "Bad Request",
        message: "Note ID must be a valid integer."
      });
    }

    const { title, content } = req.body;
    const updated = updateNote(id, title, content);

    if (!updated) {
      return res.status(404).json({
        success: false,
        status: 404,
        error: "Not Found",
        message: \`Note with ID \${id} was not found.\`
      });
    }

    res.status(200).json({
      success: true,
      status: 200,
      message: \`Note with ID \${id} updated successfully.\`,
      data: updated
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 500,
      error: "Internal Server Error",
      message: "An unexpected error occurred while updating the note."
    });
  }
});

// DELETE /api/notes/:id - Delete an existing note
router.delete("/:id", (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        status: 400,
        error: "Bad Request",
        message: "Note ID must be a valid integer."
      });
    }

    const deleted = deleteNote(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        status: 404,
        error: "Not Found",
        message: \`Note with ID \${id} was not found.\`
      });
    }

    res.status(200).json({
      success: true,
      status: 200,
      message: \`Note with ID \${id} deleted successfully.\`,
      data: deleted
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 500,
      error: "Internal Server Error",
      message: "An unexpected error occurred while deleting the note."
    });
  }
});

// POST /api/notes/reset - Reset seed notes
router.post("/reset", (req, res) => {
  const resetList = resetNotes();
  res.status(200).json({
    success: true,
    status: 200,
    message: "Notes store reset to default seed data.",
    count: resetList.length,
    data: resetList
  });
});

export default router;`
  },
  {
    path: "data/notes.js",
    name: "notes.js (Data Store)",
    language: "javascript",
    description: "In-memory JavaScript array store with helper functions for getAll, getById, create, update, and delete.",
    content: `// In-memory data store for notes
let notes = [
  {
    id: 1,
    title: "Welcome to Notes API",
    content: "This is your first note stored in the in-memory array. Explore the CRUD endpoints!",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 2,
    title: "REST API Principles",
    content: "RESTful APIs use HTTP verbs: GET for reading, POST for creating, PUT for updating, and DELETE for removing resources.",
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    updatedAt: new Date(Date.now() - 1800000).toISOString()
  },
  {
    id: 3,
    title: "Express.js Middleware",
    content: "Middleware functions have access to req, res, and next. They can run validation, authentication, and logging.",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

let nextId = 4;

const getAllNotes = (search) => {
  if (!search) return notes;
  const term = search.toLowerCase();
  return notes.filter(
    (n) => n.title.toLowerCase().includes(term) || n.content.toLowerCase().includes(term)
  );
};

const getNoteById = (id) => {
  return notes.find((n) => n.id === id);
};

const createNote = (title, content) => {
  const now = new Date().toISOString();
  const newNote = {
    id: nextId++,
    title: title.trim(),
    content: content.trim(),
    createdAt: now,
    updatedAt: now
  };
  notes.push(newNote);
  return newNote;
};

const updateNote = (id, title, content) => {
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) return null;

  const existing = notes[index];
  const now = new Date().toISOString();
  const updated = {
    ...existing,
    title: title !== undefined ? title.trim() : existing.title,
    content: content !== undefined ? content.trim() : existing.content,
    updatedAt: now
  };

  notes[index] = updated;
  return updated;
};

const deleteNote = (id) => {
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) return null;

  const [removed] = notes.splice(index, 1);
  return removed;
};

const resetNotes = () => {
  notes = [
    {
      id: 1,
      title: "Welcome to Notes API",
      content: "This is your first note stored in the in-memory array. Explore the CRUD endpoints!",
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 2,
      title: "REST API Principles",
      content: "RESTful APIs use HTTP verbs: GET for reading, POST for creating, PUT for updating, and DELETE for removing resources.",
      createdAt: new Date(Date.now() - 1800000).toISOString(),
      updatedAt: new Date(Date.now() - 1800000).toISOString()
    },
    {
      id: 3,
      title: "Express.js Middleware",
      content: "Middleware functions have access to req, res, and next. They can run validation, authentication, and logging.",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];
  nextId = 4;
  return notes;
};

export {
  notes,
  getAllNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
  resetNotes
};`
  },
  {
    path: "middleware/validateNote.js",
    name: "validateNote.js",
    language: "javascript",
    description: "Middleware to validate input fields. Checks that title and content exist and are non-empty strings.",
    content: `/**
 * Middleware to validate note title and content for POST and PUT requests.
 * Rejects empty or missing title/content with 400 Bad Request.
 */
export const validateNote = (req, res, next) => {
  const { title, content } = req.body;

  const errors = [];

  if (title === undefined || title === null) {
    errors.push("Field 'title' is required.");
  } else if (typeof title !== "string") {
    errors.push("Field 'title' must be a string.");
  } else if (title.trim().length === 0) {
    errors.push("Field 'title' cannot be empty or just whitespace.");
  }

  if (content === undefined || content === null) {
    errors.push("Field 'content' is required.");
  } else if (typeof content !== "string") {
    errors.push("Field 'content' must be a string.");
  } else if (content.trim().length === 0) {
    errors.push("Field 'content' cannot be empty or just whitespace.");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      status: 400,
      error: "Bad Request",
      message: "Input validation failed",
      errors
    });
  }

  next();
};`
  },
  {
    path: "package.json",
    name: "package.json",
    language: "json",
    description: "Standard NPM package configuration with dependencies and scripts.",
    content: `{
  "name": "notes-rest-api",
  "version": "1.0.0",
  "description": "DevSynt Rise Week 3: Build Your First API with Node.js and Express.js",
  "type": "module",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.21.2"
  },
  "devDependencies": {
    "nodemon": "^3.1.9"
  }
}`
  },
  {
    path: "README.md",
    name: "README.md",
    language: "markdown",
    description: "Full documentation with API endpoints, Postman testing examples, cURL commands, status codes, and GitHub submission instructions.",
    content: `# 📝 Notes REST API — DevSynt Rise Week 3 Internship Project

A complete, production-ready RESTful Notes API built with Node.js and Express.js following clean architecture, middleware validation, proper HTTP status codes, and REST conventions.

## 🚀 Features
- Full CRUD operations (GET all, GET by ID, POST create, PUT update, DELETE)
- Input validation middleware rejecting empty title/content
- Standard HTTP Status Codes (200, 201, 400, 404, 500)
- In-memory data store with timestamps (createdAt, updatedAt)
- Request logging middleware and global error handling

## 📡 API Endpoints
- GET    /api/notes       - Fetch all notes
- GET    /api/notes/:id   - Fetch single note by ID
- POST   /api/notes       - Create new note
- PUT    /api/notes/:id   - Update note by ID
- DELETE /api/notes/:id   - Delete note by ID`
  }
];

export const postmanCollectionJson = {
  info: {
    name: "DevSynt Week 3 - Notes REST API",
    description: "Complete Postman collection for DevSynt Rise Week 3 Notes REST API.",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  item: [
    {
      name: "1. Get All Notes",
      request: {
        method: "GET",
        header: [],
        url: {
          raw: "http://localhost:3000/api/notes",
          protocol: "http",
          host: ["localhost"],
          port: "3000",
          path: ["api", "notes"]
        }
      }
    },
    {
      name: "2. Get Single Note (ID 1)",
      request: {
        method: "GET",
        header: [],
        url: {
          raw: "http://localhost:3000/api/notes/1",
          protocol: "http",
          host: ["localhost"],
          port: "3000",
          path: ["api", "notes", "1"]
        }
      }
    },
    {
      name: "3. Create Note (201 Created)",
      request: {
        method: "POST",
        header: [
          {
            key: "Content-Type",
            value: "application/json"
          }
        ],
        body: {
          mode: "raw",
          raw: JSON.stringify({
            title: "Learn Express Middleware",
            content: "Middleware functions in Express execute during the request-response cycle."
          }, null, 2)
        },
        url: {
          raw: "http://localhost:3000/api/notes",
          protocol: "http",
          host: ["localhost"],
          port: "3000",
          path: ["api", "notes"]
        }
      }
    },
    {
      name: "4. Update Note (200 OK)",
      request: {
        method: "PUT",
        header: [
          {
            key: "Content-Type",
            value: "application/json"
          }
        ],
        body: {
          mode: "raw",
          raw: JSON.stringify({
            title: "Mastering Express REST APIs",
            content: "Updated note with comprehensive API structure and error handling."
          }, null, 2)
        },
        url: {
          raw: "http://localhost:3000/api/notes/1",
          protocol: "http",
          host: ["localhost"],
          port: "3000",
          path: ["api", "notes", "1"]
        }
      }
    },
    {
      name: "5. Delete Note (200 OK)",
      request: {
        method: "DELETE",
        header: [],
        url: {
          raw: "http://localhost:3000/api/notes/2",
          protocol: "http",
          host: ["localhost"],
          port: "3000",
          path: ["api", "notes", "2"]
        }
      }
    },
    {
      name: "6. Validation Error Test (400 Bad Request)",
      request: {
        method: "POST",
        header: [
          {
            key: "Content-Type",
            value: "application/json"
          }
        ],
        body: {
          mode: "raw",
          raw: JSON.stringify({
            title: "",
            content: "   "
          }, null, 2)
        },
        url: {
          raw: "http://localhost:3000/api/notes",
          protocol: "http",
          host: ["localhost"],
          port: "3000",
          path: ["api", "notes"]
        }
      }
    },
    {
      name: "7. Non-Existent Note Test (404 Not Found)",
      request: {
        method: "GET",
        header: [],
        url: {
          raw: "http://localhost:3000/api/notes/999",
          protocol: "http",
          host: ["localhost"],
          port: "3000",
          path: ["api", "notes", "999"]
        }
      }
    }
  ]
};
