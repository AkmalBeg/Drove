
import { get } from "@vercel/blob";
import { Readable } from "node:stream";
import AppError from "./AppError.js";

// Read files from private Vercel Blob storage
export const sendFile = async (res, file, { inline = false } = {}) => {
  let result;

  try {
    result = await get(file.storedName, {
      access: "private",
    });
  } catch {
    throw new AppError("Unable to access file storage", 500);
  }

  if (!result) {
    throw new AppError("File is missing from storage", 404);
  }

  res.setHeader(
    "Content-Type",
    file.mimeType || "application/octet-stream"
  );

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "private, no-store");

  if (inline) {
    res.setHeader("Content-Security-Policy", "sandbox");
  }

  const disposition = inline ? "inline" : "attachment";

  res.setHeader(
    "Content-Disposition",
    `${disposition}; filename*=UTF-8''${encodeURIComponent(file.name)}`
  );

  Readable.fromWeb(result.stream).pipe(res);
};
