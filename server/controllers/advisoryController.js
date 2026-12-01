import Advisory from "../models/Advisory.js";
import TravelPlan from "../models/TravelPlan.js";
import Notification from "../models/Notification.js";

// GET all active advisories
export const getAdvisories = async (req, res) => {
  try {
    const { country } = req.query;

    const filter = {
      isActive: true,
      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: new Date() } }
      ]
    };

    if (country) {
      filter.country = {
        $regex: `^${country}$`,
        $options: "i"
      };
    }

    const advisories = await Advisory.find(filter).sort({
      publishedAt: -1
    });

    res.status(200).json({
      success: true,
      count: advisories.length,
      advisories
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ADD new advisory (Admin only)
export const addAdvisory = async (req, res) => {
  try {
    const {
      country,
      title,
      advisoryType,
      riskLevel,
      description,
      instructions,
      sourceName,
      sourceUrl,
      expiresAt
    } = req.body;

    if (!country || !title || !riskLevel || !description) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields."
      });
    }

    const advisory = await Advisory.create({
      country,
      title,
      advisoryType,
      riskLevel,
      description,
      instructions,
      sourceName,
      sourceUrl,
      expiresAt: expiresAt || null
    });

    const notificationCount = await sendAdvisoryNotifications(advisory);
    
res.status(201).json({
  success: true,
  message: "Travel advisory added successfully!",
  notificationCount,
  advisory
});

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Automatically notify travellers about high-risk government advisories
const sendAdvisoryNotifications = async (advisory) => {
  try {
    if (advisory.riskLevel !== "High") return 0;

    const today = new Date();

    // Find users with upcoming or ongoing trips to the affected country
    const travelPlans = await TravelPlan.find({
      destinationCountry: {
        $regex: `^${advisory.country.trim()}$`,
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
      title: `High Government Advisory: ${advisory.title}`,
      message: advisory.description,
      type: "Advisory",
      severity: "High"
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    console.log("Advisory country:", advisory.country);
    console.log("Matching travel plans:", travelPlans.length);
    console.log("Advisory notifications created:", notifications.length);

    return notifications.length;

  } catch (error) {
    console.error("ADVISORY NOTIFICATION ERROR:", error);
    return 0;
  }
};

// UPDATE advisory (Admin only)
export const updateAdvisory = async (req, res) => {
  try {
    const allowedFields = [
      "country",
      "title",
      "advisoryType",
      "riskLevel",
      "description",
      "instructions",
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

    const advisory = await Advisory.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!advisory) {
      return res.status(404).json({
        success: false,
        message: "Advisory not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Advisory updated successfully!",
      advisory
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// DELETE advisory (Admin only)
export const deleteAdvisory = async (req, res) => {
  try {
    const advisory = await Advisory.findByIdAndDelete(req.params.id);

    if (!advisory) {
      return res.status(404).json({
        success: false,
        message: "Advisory not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Advisory deleted successfully!"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};