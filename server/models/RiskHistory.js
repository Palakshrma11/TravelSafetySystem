import mongoose from "mongoose";

const riskHistorySchema = new mongoose.Schema(
  {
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

    overallRisk: {
      type: String,
      enum: ["Low", "Moderate", "High", "Insufficient Data"],
      required: true
    },

    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },

    maximumPossibleScore: {
      type: Number,
      default: 100
    },

    assessedCategories: {
      type: Number,
      default: 0
    },

    assessedWeight: {
      type: Number,
      default: 0
    },

    breakdown: {
      type: mongoose.Schema.Types.Mixed,
      default: []
    },

    weatherDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },

    assessmentType: {
      type: String,
      default: "Weighted Rule-Based Risk Assessment"
    },

    recordedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

riskHistorySchema.index({
  country: 1,
  city: 1,
  recordedAt: -1
});

const RiskHistory = mongoose.model("RiskHistory", riskHistorySchema);

export default RiskHistory;