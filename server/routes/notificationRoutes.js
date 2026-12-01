import express from "express";

import {
  getNotifications,
  addNotification,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  updateAlertPreferences,
  getAlertPreferences
} from "../controllers/notificationController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Notification routes
router.get("/", protect, getNotifications);

router.post("/", protect, addNotification);

router.patch("/mark-all-read", protect, markAllNotificationsRead);

router.patch("/:id/read", protect, markNotificationRead);

router.delete("/:id", protect, deleteNotification);

// Alert subscription routes
router.get("/preferences", protect, getAlertPreferences);

router.patch("/preferences", protect, updateAlertPreferences);

export default router;