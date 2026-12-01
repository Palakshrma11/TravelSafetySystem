import express from "express";

import {
  getPoliticalRisks,
  addPoliticalRisk,
  updatePoliticalRisk,
  deletePoliticalRisk
} from "../controllers/politicalRiskController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.get("/", getPoliticalRisks);

// Admin-only routes
router.post("/", protect, adminOnly, addPoliticalRisk);
router.put("/:id", protect, adminOnly, updatePoliticalRisk);
router.delete("/:id", protect, adminOnly, deletePoliticalRisk);

export default router;