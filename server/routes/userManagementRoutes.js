import express from "express";

import {
  getAllUsers,
  updateUserStatus
} from "../controllers/userManagementController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all users (Admin only)
router.get("/", protect, adminOnly, getAllUsers);

// Activate or deactivate a user (Admin only)
router.patch("/:id/status", protect, adminOnly, updateUserStatus);

export default router;