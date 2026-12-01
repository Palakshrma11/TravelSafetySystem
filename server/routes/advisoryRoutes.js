import express from "express";

import {
  getAdvisories,
  addAdvisory,
  updateAdvisory,
  deleteAdvisory
} from "../controllers/advisoryController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route: View travel advisories
router.get("/", getAdvisories);

// Admin-only routes
router.post("/", protect, adminOnly, addAdvisory);
router.put("/:id", protect, adminOnly, updateAdvisory);
router.delete("/:id", protect, adminOnly, deleteAdvisory);

export default router;