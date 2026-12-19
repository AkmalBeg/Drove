import multer from "multer";

export const notFound = (req, res, next) => {
  const message = `Route not found: ${req.method} ${req.originalUrl}`;
  res.status(404).json({ error: message, message });
};

export const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || "Internal Server Error";

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  } else if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  } else if (err.code === 11000) {
    status = 409;
    message = "Already exists";
  } else if (err instanceof multer.MulterError) {
    status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "File is too large" : err.message;
  }

  if (status >= 500) console.error(err);

  const shown =
    status >= 500 && process.env.NODE_ENV === "production" ? "Internal Server Error" : message;

  // Both keys carry the same plain string: the frontend reads `message` in some
  // places and `error` in others.
  res.status(status).json({ error: shown, message: shown });
};