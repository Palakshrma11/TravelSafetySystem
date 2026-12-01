import mongoose from "mongoose";

const advisorySchema = new mongoose.Schema(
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

    advisoryType: {
      type: String,
      enum: [
        "Political Instability",
        "Travel Restriction",
        "Security Warning",
        "Natural Disaster",
        "General Advisory"
      ],
      default: "General Advisory"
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

    instructions: {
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

const Advisory = mongoose.model("Advisory", advisorySchema);

export default Advisory;