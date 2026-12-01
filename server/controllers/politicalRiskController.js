import PoliticalRisk from "../models/PoliticalRisk.js";
import TravelPlan from "../models/TravelPlan.js";
import Notification from "../models/Notification.js";

// GET: Fetch political risks by country (Public)
export const getPoliticalRisks = async (req, res) => {
  try {
    const { country } = req.query;

    const filter = {
      isActive: true,
      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: new Date() } }
      ]
    };

    // Filter by country only when a country is provided
    if (country && country.trim()) {
      filter.country = {
        $regex: `^${country.trim()}$`,
        $options: "i"
      };
    }

    const risks = await PoliticalRisk.find(filter)
      .sort({ publishedAt: -1 });

    res.status(200).json({
      success: true,
      country: country || "All Countries",
      count: risks.length,
      risks
    });

  } catch (error) {
    console.error("GET POLITICAL RISKS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch political risk records."
    });
  }
};

// POST: Add political risk (Admin)
export const addPoliticalRisk = async (req, res) => {
  try {
    const {
      country,
      title,
      riskLevel,
      description,
      factors,
      recommendations,
      sourceName,
      sourceUrl,
      expiresAt
    } = req.body;

    if (!country || !title || !riskLevel || !description) {
      return res.status(400).json({
        success: false,
        message: "Country, title, risk level and description are required."
      });
    }

    const risk = await PoliticalRisk.create({
      country,
      title,
      riskLevel,
      description,
      factors,
      recommendations,
      sourceName,
      sourceUrl,
      expiresAt: expiresAt || null
    });

    const notificationCount = await sendPoliticalRiskNotifications(risk);
   
    return res.status(201).json({
  success: true,
  message: "Political risk added successfully.",
  notificationCount,
  risk
});

  } catch (error) {
    console.error("ADD POLITICAL RISK ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Automatically notify travellers about high political risks
const sendPoliticalRiskNotifications = async (risk) => {
  try {
    if (risk.riskLevel !== "High") return 0;

    const today = new Date();

    // Find users with upcoming or ongoing trips to the affected country
    const travelPlans = await TravelPlan.find({
      destinationCountry: {
        $regex: `^${risk.country.trim()}$`,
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
      title: `High Political Risk Alert: ${risk.title}`,
      message: risk.description,
      type: "Political",
      severity: "High"
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    console.log("Political risk country:", risk.country);
    console.log("Matching travel plans:", travelPlans.length);
    console.log("Political notifications created:", notifications.length);

    return notifications.length;

  } catch (error) {
    console.error("POLITICAL NOTIFICATION ERROR:", error);
    return 0;
  }
};

// PUT: Update political risk (Admin)
export const updatePoliticalRisk = async (req, res) => {
  try {
    const allowedFields = [
      "country",
      "title",
      "riskLevel",
      "description",
      "factors",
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

    const risk = await PoliticalRisk.findByIdAndUpdate(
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
        message: "Political risk record not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Political risk updated successfully.",
      risk
    });

  } catch (error) {
    console.error("UPDATE POLITICAL RISK ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// DELETE: Delete political risk (Admin)
export const deletePoliticalRisk = async (req, res) => {
  try {
    const risk = await PoliticalRisk.findByIdAndDelete(req.params.id);

    if (!risk) {
      return res.status(404).json({
        success: false,
        message: "Political risk record not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Political risk deleted successfully."
    });

  } catch (error) {
    console.error("DELETE POLITICAL RISK ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};