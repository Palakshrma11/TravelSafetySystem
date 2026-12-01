import TravelChecklist from "../models/TravelChecklist.js";
import TravelPlan from "../models/TravelPlan.js";

const defaultItems = [
  "Check destination weather conditions",
  "Review health and disease alerts",
  "Check government travel advisories",
  "Review political and safety risks",
  "Check natural disaster alerts",
  "Save emergency contact information",
  "Carry passport or valid ID documents",
  "Keep travel tickets and hotel bookings",
  "Pack necessary medicines",
  "Share travel itinerary with family"
];

// Create checklist
export const createChecklist = async (req, res) => {
  try {
    const { travelPlanId } = req.body;

    if (!travelPlanId) {
      return res.status(400).json({
        success: false,
        message: "Travel plan ID is required."
      });
    }

    const plan = await TravelPlan.findOne({
      _id: travelPlanId,
      user: req.user.id
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Travel plan not found."
      });
    }

    let checklist = await TravelChecklist.findOne({
      travelPlan: travelPlanId,
      user: req.user.id
    });

    if (checklist) {
      return res.status(200).json({
        success: true,
        message: "Checklist already exists.",
        checklist
      });
    }

    checklist = await TravelChecklist.create({
      user: req.user.id,
      travelPlan: travelPlanId,
      items: defaultItems.map(title => ({
        title,
        isCompleted: false
      }))
    });

    res.status(201).json({
      success: true,
      message: "Safety checklist created successfully!",
      checklist
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get user's checklists
export const getChecklists = async (req, res) => {
  try {
    const checklists = await TravelChecklist.find({
      user: req.user.id
    }).populate("travelPlan");

    res.status(200).json({
      success: true,
      count: checklists.length,
      checklists
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update checklist item
export const updateChecklistItem = async (req, res) => {
  try {
    const { checklistId, itemId, isCompleted } = req.body;

    if (
      !checklistId ||
      !itemId ||
      typeof isCompleted !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Checklist ID, item ID and completion status are required."
      });
    }

    const checklist = await TravelChecklist.findOne({
      _id: checklistId,
      user: req.user.id
    });

    if (!checklist) {
      return res.status(404).json({
        success: false,
        message: "Checklist not found."
      });
    }

    const item = checklist.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Checklist item not found."
      });
    }

    item.isCompleted = isCompleted;

    await checklist.save();

    res.status(200).json({
      success: true,
      message: "Checklist updated successfully!",
      checklist
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};