import fs from "node:fs";
import { filePathFor } from "../config/storage.js";
import AppError from "./AppError.js";

// inline: true shows the file in the browser (preview), otherwise it downloads
export const sendFile = async (res, file, { inline = false } = {}) => {
  const fullPath = filePathFor(file.owner, file.storedName);

  try {
    await fs.promises.access(fullPath);
  } catch {
    throw new AppError("File is missing from storage", 404);
  }

  if (!inline) return res.download(fullPath, file.name);

  // Uploaded files are untrusted: stop the browser from running them as a page
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Content-Security-Policy", "sandbox");
  res.setHeader(
    "Content-Disposition",
    `inline; filename*=UTF-8''${encodeURIComponent(file.name)}`
  );
  res.type(file.mimeType || "application/octet-stream");
  res.sendFile(fullPath);
};