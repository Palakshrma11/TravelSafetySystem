import express from "express";

import {
  getDisasterRisks,
  addDisasterRisk,
  updateDisasterRisk,
  deleteDisasterRisk
} from "../controllers/DisasterRiskController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get disaster risks
router.get("/", getDisasterRisks);

// Add disaster risk
router.post("/", protect, adminOnly, addDisasterRisk);

// Update disaster risk
router.put("/:id", protect, adminOnly, updateDisasterRisk);

// Delete disaster risk
router.delete("/:id", protect, adminOnly, deleteDisasterRisk);

export default router;