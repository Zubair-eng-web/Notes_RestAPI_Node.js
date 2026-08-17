import express from "express";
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
        message: `Note with ID ${id} was not found.`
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
        message: `Note with ID ${id} was not found.`
      });
    }

    res.status(200).json({
      success: true,
      status: 200,
      message: `Note with ID ${id} updated successfully.`,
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
        message: `Note with ID ${id} was not found.`
      });
    }

    res.status(200).json({
      success: true,
      status: 200,
      message: `Note with ID ${id} deleted successfully.`,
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

// POST /api/notes/reset - Reset notes to default seed data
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

export default router;
