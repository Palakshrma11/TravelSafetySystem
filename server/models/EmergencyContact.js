import mongoose from "mongoose";

const emergencyContactSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    relationship: {
      type: String,
      default: "Other",
      trim: true
    },

    contactType: {
      type: String,
      enum: [
        "Personal",
        "Police",
        "Ambulance",
        "Fire Department",
        "Embassy",
        "Other"
      ],
      default: "Personal"
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      default: "",
      trim: true
    },

    country: {
      type: String,
      default: "",
      trim: true
    },

    isPrimary: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

const EmergencyContact = mongoose.model(
  "EmergencyContact",
  emergencyContactSchema
);

export default EmergencyContact;