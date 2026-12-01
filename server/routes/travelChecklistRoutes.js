import express from "express";

import {
  createChecklist,
  getChecklists,
  updateChecklistItem
} from "../controllers/travelChecklistController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All checklist routes require login
router.post("/", protect, createChecklist);

router.get("/", protect, getChecklists);

router.patch("/update-item", protect, updateChecklistItem);

export default router;