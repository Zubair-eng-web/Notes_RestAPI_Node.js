import { Router, Request, Response } from "express";
import {
  getAllNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
  resetNotes
} from "../data/notes.ts";
import { validateNote } from "../middleware/validateNote.ts";

const router = Router();

/**
 * @route   GET /api/notes
 * @desc    Get all notes (with optional search filter)
 * @access  Public
 */
router.get("/", (req: Request, res: Response) => {
  try {
    const search = req.query.search as string | undefined;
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

/**
 * @route   GET /api/notes/:id
 * @desc    Get a single note by ID
 * @access  Public
 */
router.get("/:id", (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        status: 400,
        error: "Bad Request",
        message: "Note ID must be a valid integer."
      });
      return;
    }

    const note = getNoteById(id);

    if (!note) {
      res.status(404).json({
        success: false,
        status: 404,
        error: "Not Found",
        message: `Note with ID ${id} was not found.`
      });
      return;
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

/**
 * @route   POST /api/notes
 * @desc    Create a new note
 * @access  Public
 */
router.post("/", validateNote, (req: Request, res: Response) => {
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

/**
 * @route   PUT /api/notes/:id
 * @desc    Update an existing note
 * @access  Public
 */
router.put("/:id", validateNote, (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        status: 400,
        error: "Bad Request",
        message: "Note ID must be a valid integer."
      });
      return;
    }

    const { title, content } = req.body;
    const updated = updateNote(id, title, content);

    if (!updated) {
      res.status(404).json({
        success: false,
        status: 404,
        error: "Not Found",
        message: `Note with ID ${id} was not found.`
      });
      return;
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

/**
 * @route   DELETE /api/notes/:id
 * @desc    Delete an existing note
 * @access  Public
 */
router.delete("/:id", (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        status: 400,
        error: "Bad Request",
        message: "Note ID must be a valid integer."
      });
      return;
    }

    const deleted = deleteNote(id);

    if (!deleted) {
      res.status(404).json({
        success: false,
        status: 404,
        error: "Not Found",
        message: `Note with ID ${id} was not found.`
      });
      return;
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

/**
 * @route   POST /api/notes/reset
 * @desc    Reset notes to default initial dataset
 * @access  Public
 */
router.post("/reset", (req: Request, res: Response) => {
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
