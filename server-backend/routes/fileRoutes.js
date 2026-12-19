
import { Router } from "express";
import {
  uploadFiles,
  getFiles,
  downloadFile,
  previewFile,
  updateFile,
  deleteFile,
} from "../controllers/fileController.js";
import { protect } from "../middlewares/auth.js";
import upload from "../middlewares/upload.js";

const router = Router();

router.use(protect);

router.post("/upload", upload.array("files", 20), uploadFiles);
router.get("/", getFiles);
router.get("/:id/download", downloadFile);
router.get("/:id/preview", previewFile);

// Rename file
router.post("/:id/rename", updateFile);
router.post("/:id/move", updateFile);

// Update and delete
router.patch("/:id", updateFile);
router.delete("/:id", deleteFile);

export default router;
