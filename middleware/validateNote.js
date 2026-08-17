/**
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
};
