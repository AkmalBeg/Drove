import { Router } from "express";
import {
  createFolder,
  listFolders,
  getFolder,
  updateFolder,
  deleteFolder,
} from "../controllers/folderController.js";
import { protect } from "../middlewares/auth.js";

const router = Router();

router.use(protect);

router.post("/", createFolder);
router.get("/", listFolders);
router.get("/:id", getFolder);
router.patch("/:id", updateFolder);
router.delete("/:id", deleteFolder);

// Action routes used by the frontend (rename and move both go through updateFolder)
router.post("/:id/rename", updateFolder);
router.post("/:id/move", updateFolder);

export default router;