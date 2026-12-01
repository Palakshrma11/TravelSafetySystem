import mongoose from "mongoose";

const disasterRiskSchema = new mongoose.Schema(
  {
    country: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      default: "",
      trim: true
    },
    disasterType: {
      type: String,
      enum: [
        "Earthquake",
        "Flood",
        "Cyclone",
        "Wildfire",
        "Landslide",
        "Tsunami",
        "Drought",
        "Other"
      ],
      required: true
    },
    riskLevel: {
      type: String,
      enum: ["Low", "Moderate", "High"],
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    precautions: {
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
  { timestamps: true }
);

const DisasterRisk = mongoose.model("DisasterRisk", disasterRiskSchema);

export default DisasterRisk;