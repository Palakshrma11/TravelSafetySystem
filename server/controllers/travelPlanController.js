import TravelPlan from "../models/TravelPlan.js";
import TravelReminder from "../models/TravelReminder.js";

// Create reminders for a travel plan
const createTravelReminders = async (plan) => {
  if (plan.status !== "Planned") return;

  const reminderDays = [
    { days: 7, type: "7_DAYS" },
    { days: 3, type: "3_DAYS" },
    { days: 1, type: "1_DAY" }
  ];

  const now = new Date();
  const startDate = new Date(plan.startDate);

  const reminders = reminderDays
    .map((item) => {
      const reminderDate = new Date(startDate);
      reminderDate.setDate(reminderDate.getDate() - item.days);

      return {
        user: plan.user,
        travelPlan: plan._id,
        reminderType: item.type,
        reminderDate
      };
    })
    // Do not create reminders whose scheduled date has already passed
    .filter((reminder) => reminder.reminderDate > now);

  if (reminders.length > 0) {
    await TravelReminder.insertMany(reminders);
  }
};

// Get logged-in user's travel plans
export const getTravelPlans = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const plans = await TravelPlan.find({ user: userId })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: plans.length,
      plans
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Add a new travel plan
export const addTravelPlan = async (req, res) => {
  try {
    const {
      destinationCity,
      destinationCountry,
      startDate,
      endDate,
      notes
    } = req.body;

    if (!destinationCity || !destinationCountry || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields."
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid travel dates."
      });
    }

    if (end < start) {
      return res.status(400).json({
        success: false,
        message: "End date cannot be before start date."
      });
    }

    const plan = await TravelPlan.create({
      user: req.user.id || req.user._id,
      destinationCity,
      destinationCountry,
      startDate,
      endDate,
      notes
    });

    await createTravelReminders(plan);

    res.status(201).json({
      success: true,
      message: "Travel plan and reminders created successfully!",
      plan
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update a travel plan
export const updateTravelPlan = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const plan = await TravelPlan.findOne({
      _id: req.params.id,
      user: userId
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Travel plan not found."
      });
    }

    const allowedFields = [
      "destinationCity",
      "destinationCountry",
      "startDate",
      "endDate",
      "notes",
      "status"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        plan[field] = req.body[field];
      }
    });

    if (
      isNaN(new Date(plan.startDate).getTime()) ||
      isNaN(new Date(plan.endDate).getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid travel dates."
      });
    }

    if (plan.endDate < plan.startDate) {
      return res.status(400).json({
        success: false,
        message: "End date cannot be before start date."
      });
    }

    await plan.save();

    // Refresh reminders after an update
    await TravelReminder.deleteMany({ travelPlan: plan._id });

    if (plan.status === "Planned") {
      await createTravelReminders(plan);
    }

    res.status(200).json({
      success: true,
      message: "Travel plan and reminders updated successfully!",
      plan
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete a travel plan
export const deleteTravelPlan = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const plan = await TravelPlan.findOneAndDelete({
      _id: req.params.id,
      user: userId
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Travel plan not found."
      });
    }

    await TravelReminder.deleteMany({ travelPlan: plan._id });

    res.status(200).json({
      success: true,
      message: "Travel plan and reminders deleted successfully!"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};