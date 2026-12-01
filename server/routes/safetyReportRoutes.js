import express from "express";

import {
  createSafetyReport,
  getMySafetyReports,
  getAllSafetyReports,
  updateSafetyReport,
  deleteSafetyReport
} from "../controllers/safetyReportController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// User routes
router.post("/", protect, createSafetyReport);
router.get("/my-reports", protect, getMySafetyReports);

// Admin routes
router.get("/all", protect, adminOnly, getAllSafetyReports);
router.put("/:id", protect, adminOnly, updateSafetyReport);
router.delete("/:id", protect, adminOnly, deleteSafetyReport);

export default router;