import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user"
    },

    isActive: {
      type: Boolean,
      default: true
    },

    // Email notification preferences
    alertPreferences: {
      emailEnabled: {
        type: Boolean,
        default: false
      },

      weatherAlerts: {
        type: Boolean,
        default: true
      },

      healthAlerts: {
        type: Boolean,
        default: true
      },

      politicalAlerts: {
        type: Boolean,
        default: true
      },

      disasterAlerts: {
        type: Boolean,
        default: true
      },

      advisoryAlerts: {
        type: Boolean,
        default: true
      }
    }
  },
  {
    timestamps: true
  }
);

const User = mongoose.model("User", userSchema);

export default User;