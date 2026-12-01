import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { sendEmail } from "../utils/emailService.js";

// Get logged-in user's notifications
export const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const notifications = await Notification.find({ user: userId })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: notifications.length,
      notifications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create notification and send email according to user preferences
export const addNotification = async (req, res) => {
  try {
    const { title, message, type, severity } = req.body;
    const userId = req.user.id || req.user._id;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required."
      });
    }

    // Always save the in-app notification
    const notification = await Notification.create({
      user: userId,
      title,
      message,
      type: type || "General",
      severity: severity || "Low"
    });

    const user = await User.findById(userId);

    let emailSent = false;
    let emailSkippedReason = "";

    if (!user) {
      emailSkippedReason = "User not found.";
    } else {
      const preferences = user.alertPreferences || {};

      // Map notification categories to subscription preferences
      const categoryMap = {
        weather: "weatherAlerts",
        health: "healthAlerts",
        political: "politicalAlerts",
        disaster: "disasterAlerts",
        advisory: "advisoryAlerts"
      };

      const notificationType = (type || "General").toLowerCase();

      const matchingCategory = Object.keys(categoryMap).find(
        (category) => notificationType.includes(category)
      );

      const categoryPreference = matchingCategory
        ? categoryMap[matchingCategory]
        : null;

      if (!preferences.emailEnabled) {
        emailSkippedReason = "Email notifications are disabled.";
      } else if (
        categoryPreference &&
        preferences[categoryPreference] === false
      ) {
        emailSkippedReason = `${matchingCategory} alerts are disabled.`;
      } else if (!user.email) {
        emailSkippedReason = "User email address not found.";
      } else {
        const emailResult = await sendEmail(
          user.email,
          `TravelSafe Alert: ${title}`,
          `
            <div style="font-family:Arial,sans-serif;padding:20px;color:#243b53;">
              <h2 style="color:#102a43;">🌍 TravelSafe Notification</h2>
              <h3>${title}</h3>
              <p>${message}</p>
              <p><strong>Category:</strong> ${type || "General"}</p>
              <p><strong>Severity:</strong> ${severity || "Low"}</p>
              <hr />
              <p>Stay safe and travel smart with TravelSafe.</p>
            </div>
          `
        );

        emailSent = emailResult.success;

        if (!emailSent) {
          emailSkippedReason = emailResult.error || "Email delivery failed.";
        }
      }
    }

    res.status(201).json({
      success: true,
      message: "Notification created successfully!",
      emailSent,
      emailSkippedReason,
      notification
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Mark notification as read
export const markNotificationRead = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: userId },
      { isRead: true },
      { new: true, runValidators: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification marked as read!",
      notification
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Mark all notifications as read
export const markAllNotificationsRead = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    await Notification.updateMany(
      { user: userId, isRead: false },
      { isRead: true }
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read!"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete notification
export const deleteNotification = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      user: userId
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification deleted successfully!"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update alert subscription preferences
export const updateAlertPreferences = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const allowedFields = [
      "emailEnabled",
      "weatherAlerts",
      "healthAlerts",
      "politicalAlerts",
      "disasterAlerts",
      "advisoryAlerts"
    ];

    const preferences = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        if (typeof req.body[field] !== "boolean") {
          return res.status(400).json({
            success: false,
            message: `${field} must be true or false.`
          });
        }

        preferences[`alertPreferences.${field}`] = req.body[field];
      }
    }

    if (Object.keys(preferences).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one valid preference."
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: preferences },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Alert preferences updated successfully!",
      alertPreferences: user.alertPreferences
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get logged-in user's alert preferences
export const getAlertPreferences = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const user = await User.findById(userId).select("alertPreferences");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    res.status(200).json({
      success: true,
      alertPreferences: user.alertPreferences
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};