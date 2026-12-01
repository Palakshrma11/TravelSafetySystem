import mongoose from "mongoose";

const travelChecklistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    travelPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TravelPlan",
      required: true,
      unique: true
    },

    items: [
      {
        title: {
          type: String,
          required: true
        },

        isCompleted: {
          type: Boolean,
          default: false
        }
      }
    ]
  },
  { timestamps: true }
);

const TravelChecklist = mongoose.model(
  "TravelChecklist",
  travelChecklistSchema
);

export default TravelChecklist;