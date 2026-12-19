import multer from "multer";
import path from "node:path";
import crypto from "node:crypto";
import { STORAGE_LIMIT, userDir } from "../config/storage.js";

const storage = multer.memoryStorage({
  destination: (req, file, cb) => cb(null, userDir(req.user._id)),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

// Must run after `protect` so req.user is available
const upload = multer({
  storage,
  limits: { fileSize: STORAGE_LIMIT },
});

export default upload;
