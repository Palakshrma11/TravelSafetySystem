import DisasterRisk from "../models/DisasterRisk.js";
import TravelPlan from "../models/TravelPlan.js";
import Notification from "../models/Notification.js";

// Automatically notify travellers about high disaster risks
const sendDisasterNotifications = async (risk) => {
  try {
    if (risk.riskLevel !== "High") return 0;

    const today = new Date();

    const travelPlans = await TravelPlan.find({
      destinationCountry: {
        $regex: `^${risk.country.trim()}$`,
        $options: "i"
      },
      destinationCity: {
        $regex: `^${(risk.city || "").trim()}$`,
        $options: "i"
      },
      status: "Planned",
      endDate: { $gte: today }
    });

    const userIds = [
      ...new Set(travelPlans.map(plan => plan.user.toString()))
    ];

    const notifications = userIds.map(userId => ({
      user: userId,
      title: `High ${risk.disasterType} Risk Alert`,
      message: `${risk.title}: ${risk.description}`,
      type: "Disaster",
      severity: "High"
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    console.log("Disaster country:", risk.country);
    console.log("Disaster city:", risk.city);
    console.log("Matching travel plans:", travelPlans.length);
    console.log("Notifications created:", notifications.length);

    return notifications.length;

  } catch (error) {
    console.error("DISASTER NOTIFICATION ERROR:", error);
    return 0;
  }
};

// Get all active disaster risks
export const getDisasterRisks = async (req, res) => {
  try {
    const { country, city } = req.query;

    const filter = {
      isActive: true,
      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: new Date() } }
      ]
    };

    if (country && country.trim()) {
      filter.country = {
        $regex: `^${country.trim()}$`,
        $options: "i"
      };
    }

    if (city && city.trim()) {
      filter.city = {
        $regex: `^${city.trim()}$`,
        $options: "i"
      };
    }

    const risks = await DisasterRisk.find(filter).sort({
      publishedAt: -1
    });

    res.status(200).json({
      success: true,
      count: risks.length,
      risks
    });

  } catch (error) {
    console.error("GET DISASTER RISKS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch disaster risk records."
    });
  }
};

// Add a disaster risk
export const addDisasterRisk = async (req, res) => {
  try {
    const {
      country,
      city,
      disasterType,
      riskLevel,
      title,
      description,
      precautions,
      sourceName,
      sourceUrl,
      expiresAt
    } = req.body;

    if (!country || !disasterType || !riskLevel || !title || !description) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields."
      });
    }

    const risk = await DisasterRisk.create({
      country,
      city,
      disasterType,
      riskLevel,
      title,
      description,
      precautions,
      sourceName,
      sourceUrl,
      expiresAt: expiresAt || null
    });

    // IMPORTANT: Create notifications immediately after saving the risk
    const notificationCount = await sendDisasterNotifications(risk);

    res.status(201).json({
      success: true,
      message: "Disaster risk added successfully.",
      notificationCount,
      risk
    });

  } catch (error) {
    console.error("ADD DISASTER RISK ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Unable to add disaster risk."
    });
  }
};

// Update a disaster risk
export const updateDisasterRisk = async (req, res) => {
  try {
    const allowedFields = [
      "country",
      "city",
      "disasterType",
      "riskLevel",
      "title",
      "description",
      "precautions",
      "sourceName",
      "sourceUrl",
      "expiresAt",
      "isActive"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const risk = await DisasterRisk.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!risk) {
      return res.status(404).json({
        success: false,
        message: "Disaster risk record not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Disaster risk updated successfully.",
      risk
    });

  } catch (error) {
    console.error("UPDATE DISASTER RISK ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update disaster risk."
    });
  }
};

// Delete a disaster risk
export const deleteDisasterRisk = async (req, res) => {
  try {
    const risk = await DisasterRisk.findByIdAndDelete(req.params.id);

    if (!risk) {
      return res.status(404).json({
        success: false,
        message: "Disaster risk record not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Disaster risk deleted successfully."
    });

  } catch (error) {
    console.error("DELETE DISASTER RISK ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete disaster risk."
    });
  }
};