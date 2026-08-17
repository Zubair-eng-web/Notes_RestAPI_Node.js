// In-memory data store for notes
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
};
