import path from "node:path";
import fs from "node:fs";

export const STORAGE_LIMIT = Number(process.env.STORAGE_LIMIT) || 1024 * 1024 * 1024;

export const UPLOAD_DIR = path.resolve("uploads");

// Every user gets their own folder on disk: uploads/<userId>/
export const userDir = (userId) => {
  const dir = path.join(UPLOAD_DIR, String(userId));
  fs.mkdirSync(dir, { recursive: true });
  return dir;
};

export const filePathFor = (ownerId, storedName) =>
  path.join(UPLOAD_DIR, String(ownerId), storedName);
