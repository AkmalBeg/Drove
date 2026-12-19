
import { Router } from "express";
import {
  getTrash,
  restoreItem,
  deletePermanently,
  emptyTrash,
} from "../controllers/trashController.js";
import { protect } from "../middlewares/auth.js";

const router = Router();

router.use(protect);

router.get("/", getTrash);

// Empty trash
router.post("/empty", emptyTrash);
router.delete("/", emptyTrash);

// Restore item
router.post("/:type/:id/restore", restoreItem);

// Permanently delete item
router.delete("/:type/:id", deletePermanently);

export default router;
