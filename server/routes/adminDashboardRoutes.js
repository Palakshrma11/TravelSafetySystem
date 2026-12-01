import express from "express";
import { getAdminDashboardStats } from "../controllers/adminDashboardController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin Dashboard Statistics
router.get("/stats", protect, adminOnly, getAdminDashboardStats);

export default router;