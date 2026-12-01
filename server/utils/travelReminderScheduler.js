import cron from "node-cron";
import TravelReminder from "../models/TravelReminder.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { sendEmail } from "./emailService.js";

const processTravelReminders = async () => {
  try {
    const now = new Date();

    // Find all pending reminders whose scheduled dates have arrived
    const reminders = await TravelReminder.find({
      isSent: false,
      reminderDate: { $lte: now }
    }).populate("travelPlan");

    for (const reminder of reminders) {
      try {
        const plan = reminder.travelPlan;

        if (!plan || plan.status !== "Planned") {
          reminder.isSent = true;
          reminder.sentAt = new Date();
          await reminder.save();
          continue;
        }

        const user = await User.findById(reminder.user);

        if (!user) {
          reminder.isSent = true;
          reminder.sentAt = new Date();
          await reminder.save();
          continue;
        }

        const reminderDays = {
          "7_DAYS": "7 days",
          "3_DAYS": "3 days",
          "1_DAY": "1 day"
        };

        const daysText = reminderDays[reminder.reminderType];

        const title = `Travel Reminder: ${daysText} left!`;

        const message = `
          Your trip to ${plan.destinationCity}, ${plan.destinationCountry}
          starts in ${daysText}. Please review your travel plans
          and check the latest safety information.
        `;

        // Always create an in-app notification
        await Notification.create({
          user: user._id,
          title,
          message,
          type: "General",
          severity: "Low"
        });

        // Send email only when email notifications are enabled
        if (user.email && user.alertPreferences?.emailEnabled === true) {
          await sendEmail(
            user.email,
            `TravelSafe: ${title}`,
            `
              <div style="font-family:Arial,sans-serif;padding:20px;color:#243b53;">
                <h2 style="color:#102a43;">✈️ TravelSafe Travel Reminder</h2>
                <h3>${title}</h3>
                <p>${message}</p>
                <p><strong>Destination:</strong> ${plan.destinationCity}, ${plan.destinationCountry}</p>
                <p><strong>Departure:</strong> ${new Date(plan.startDate).toDateString()}</p>
                <hr />
                <p>Stay safe and travel smart with TravelSafe.</p>
              </div>
            `
          );
        }

        // Mark reminder as processed
        reminder.isSent = true;
        reminder.sentAt = new Date();
        await reminder.save();

        console.log(`Travel reminder processed for ${user.email}`);
      } catch (reminderError) {
        console.error(
          "Travel reminder processing failed:",
          reminderError.message
        );
      }
    }

  } catch (error) {
    console.error("Travel reminder scheduler error:", error.message);
  }
};

// Run every day at 8:00 AM India time
export const startTravelReminderScheduler = () => {
  cron.schedule(
    "0 8 * * *",
    processTravelReminders,
    {
      timezone: "Asia/Kolkata"
    }
  );

  console.log("Travel reminder scheduler started (daily at 8:00 AM IST).");
};