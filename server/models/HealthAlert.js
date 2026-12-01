import mongoose from "mongoose";

const healthAlertSchema = new mongoose.Schema(
  {
    country: {
      type: String,
      required: true,
      trim: true
    },

    disease: {
      type: String,
      required: true,
      trim: true
    },

    riskLevel: {
      type: String,
      enum: ["Low", "Moderate", "High"],
      required: true
    },

    description: {
      type: String,
      required: true
    },

    symptoms: {
      type: [String],
      default: []
    },

    recommendations: {
      type: [String],
      default: []
    },

    sourceName: {
      type: String,
      default: ""
    },

    sourceUrl: {
      type: String,
      default: ""
    },

    publishedAt: {
      type: Date,
      default: Date.now
    },

    expiresAt: {
      type: Date,
      default: null
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const HealthAlert = mongoose.model("HealthAlert", healthAlertSchema);

export default HealthAlert;