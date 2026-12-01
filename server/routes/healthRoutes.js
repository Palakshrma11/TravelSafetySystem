import express from "express";

import {
  getHealthAlerts,
  addHealthAlert,
  updateHealthAlert,
  deleteHealthAlert
} from "../controllers/healthController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route: View health alerts
router.get("/", getHealthAlerts);

// Admin-only routes
router.post("/", protect, adminOnly, addHealthAlert);

router.put("/:id", protect, adminOnly, updateHealthAlert);

router.delete("/:id", protect, adminOnly, deleteHealthAlert);

export default router;