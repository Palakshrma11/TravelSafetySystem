import mongoose from "mongoose";

const travelPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    destinationCity: {
      type: String,
      required: true,
      trim: true
    },

    destinationCountry: {
      type: String,
      required: true,
      trim: true
    },

    startDate: {
      type: Date,
      required: true
    },

    endDate: {
      type: Date,
      required: true
    },

    notes: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["Planned", "Completed", "Cancelled"],
      default: "Planned"
    }
  },
  { timestamps: true }
);

const TravelPlan = mongoose.model("TravelPlan", travelPlanSchema);

export default TravelPlan;