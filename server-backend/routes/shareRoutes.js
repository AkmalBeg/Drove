import { Router } from "express";
import {
  createShare,
  getMyShares,
  getSharedWithMe,
  getSharedFolder,
  revokeShare,
  openLink,
  downloadFromLink,
} from "../controllers/shareController.js";
import { protect } from "../middlewares/auth.js";

const router = Router();

// Public links (no login needed)
router.get("/link/:token", openLink);
router.get("/link/:token/file/:fileId/download", downloadFromLink);

// Everything below needs a logged-in user
router.use(protect);

router.post("/", createShare);
router.get("/", getMyShares);
router.get("/with-me", getSharedWithMe);
router.get("/folder/:id", getSharedFolder);
router.delete("/:id", revokeShare);

export default router;
