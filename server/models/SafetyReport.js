import mongoose from "mongoose";

const safetyReportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    reportType: {
      type: String,
      enum: [
        "Unsafe Location",
        "Suspicious Activity",
        "Accident",
        "Natural Disaster",
        "Harassment",
        "Other"
      ],
      required: true
    },

    country: {
      type: String,
      required: true,
      trim: true
    },

    city: {
      type: String,
      required: true,
      trim: true
    },

    location: {
      type: String,
      default: ""
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    severity: {
      type: String,
      enum: ["Low", "Moderate", "High", "Critical"],
      default: "Moderate"
    },

    status: {
      type: String,
      enum: ["Pending", "Under Review", "Resolved", "Rejected"],
      default: "Pending"
    },

    adminRemarks: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

const SafetyReport = mongoose.model(
  "SafetyReport",
  safetyReportSchema
);

export default SafetyReport;