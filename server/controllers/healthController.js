import HealthAlert from "../models/HealthAlert.js";
import TravelPlan from "../models/TravelPlan.js";
import Notification from "../models/Notification.js";

// GET: Fetch all health alerts for Admin or country-specific alerts for users
export const getHealthAlerts = async (req, res) => {
  try {
    const { country } = req.query;

    const filter = {
      isActive: true,
      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: new Date() } }
      ]
    };

    // Apply country filter only when a country is provided
    if (country) {
      filter.country = {
        $regex: `^${country.trim()}$`,
        $options: "i"
      };
    }

    const alerts = await HealthAlert.find(filter)
      .sort({ publishedAt: -1 });

    return res.status(200).json({
      success: true,
      country: country || "All",
      count: alerts.length,
      alerts
    });

  } catch (error) {
    console.error("GET HEALTH ALERTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Automatically notify travellers about high health risks
const sendHealthNotifications = async (alert) => {
  try {
    if (alert.riskLevel !== "High") return 0;

    const today = new Date();

    // Find users with upcoming or ongoing trips to the affected country
    const travelPlans = await TravelPlan.find({
      destinationCountry: {
        $regex: `^${alert.country.trim()}$`,
        $options: "i"
      },
      status: "Planned",
      endDate: { $gte: today }
    });

    // Avoid duplicate notifications for the same user
    const userIds = [
      ...new Set(travelPlans.map(plan => plan.user.toString()))
    ];

    const notifications = userIds.map(userId => ({
      user: userId,
      title: `High Health Risk Alert: ${alert.disease}`,
      message: alert.description,
      type: "Health",
      severity: "High"
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    console.log("Health country:", alert.country);
    console.log("Matching travel plans:", travelPlans.length);
    console.log("Health notifications created:", notifications.length);

    return notifications.length;

  } catch (error) {
    console.error("HEALTH NOTIFICATION ERROR:", error);
    return 0;
  }
};

// POST: Add a new health alert (Admin)
export const addHealthAlert = async (req, res) => {
  try {
    const {
      country,
      disease,
      riskLevel,
      description,
      symptoms,
      recommendations,
      sourceName,
      sourceUrl,
      expiresAt
    } = req.body;

    if (!country || !disease || !riskLevel || !description) {
      return res.status(400).json({
        success: false,
        message: "Country, disease, risk level and description are required."
      });
    }

    const alert = await HealthAlert.create({
      country,
      disease,
      riskLevel,
      description,
      symptoms,
      recommendations,
      sourceName,
      sourceUrl,
      expiresAt: expiresAt || null
    });

    const notificationCount = await sendHealthNotifications(alert);

  return res.status(201).json({
  success: true,
  message: "Health alert added successfully.",
  notificationCount,
  alert
});
  } catch (error) {
    console.error("ADD HEALTH ALERT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// PUT: Update an existing health alert (Admin)
export const updateHealthAlert = async (req, res) => {
  try {
    const allowedFields = [
      "country",
      "disease",
      "riskLevel",
      "description",
      "symptoms",
      "recommendations",
      "sourceName",
      "sourceUrl",
      "publishedAt",
      "expiresAt",
      "isActive"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const alert = await HealthAlert.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Health alert not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Health alert updated successfully.",
      alert
    });

  } catch (error) {
    console.error("UPDATE HEALTH ALERT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// DELETE: Remove a health alert (Admin)
export const deleteHealthAlert = async (req, res) => {
  try {
    const alert = await HealthAlert.findByIdAndDelete(req.params.id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Health alert not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Health alert deleted successfully."
    });

  } catch (error) {
    console.error("DELETE HEALTH ALERT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};