import mongoose from "mongoose";

const politicalRiskSchema = new mongoose.Schema(
  {
    country: {
      type: String,
      required: true,
      trim: true
    },

    title: {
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

    factors: {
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

const PoliticalRisk = mongoose.model(
  "PoliticalRisk",
  politicalRiskSchema
);

export default PoliticalRisk;