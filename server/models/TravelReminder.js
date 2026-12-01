import mongoose from "mongoose";

const travelReminderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    travelPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TravelPlan",
      required: true
    },

    reminderType: {
      type: String,
      enum: ["7_DAYS", "3_DAYS", "1_DAY"],
      required: true
    },

    reminderDate: {
      type: Date,
      required: true
    },

    isSent: {
      type: Boolean,
      default: false
    },

    sentAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// Prevent duplicate reminders for the same trip and reminder type
travelReminderSchema.index(
  { travelPlan: 1, reminderType: 1 },
  { unique: true }
);

const TravelReminder = mongoose.model(
  "TravelReminder",
  travelReminderSchema
);

export default TravelReminder;