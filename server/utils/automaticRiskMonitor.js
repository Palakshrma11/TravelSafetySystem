import cron from "node-cron";

import TravelPlan from "../models/TravelPlan.js";
import RiskHistory from "../models/RiskHistory.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";

import { sendEmail } from "./emailService.js";
import { calculateDestinationRisk } from "../services/riskAssessmentService.js";

// Map risk categories to user email preferences
const categoryPreferences = {
  Health: "healthAlerts",
  Weather: "weatherAlerts",
  Political: "politicalAlerts",
  "Natural Disaster": "disasterAlerts",
  "Government Advisory": "advisoryAlerts"
};

// Detect which categories have increased in risk
const getIncreasedCategories = (previous, current) => {
  const increased = [];

  for (const currentCategory of current.breakdown) {
    const previousCategory = previous.breakdown.find(
      (item) => item.category === currentCategory.category
    );

    if (!previousCategory || currentCategory.categoryScore === null) {
      continue;
    }

    if (
      previousCategory.categoryScore !== null &&
      currentCategory.categoryScore > previousCategory.categoryScore
    ) {
      increased.push(currentCategory.category);
    }
  }

  return increased;
};

const processAutomaticRiskMonitoring = async () => {
  try {
    console.log("Starting automatic risk monitoring...");

    const today = new Date();

    const travelPlans = await TravelPlan.find({
      status: "Planned",
      endDate: { $gte: today }
    });

    const destinations = new Map();

    for (const plan of travelPlans) {
      const country = plan.destinationCountry.trim();
      const city = plan.destinationCity.trim();

      const key = `${country.toLowerCase()}-${city.toLowerCase()}`;

      if (!destinations.has(key)) {
        destinations.set(key, { country, city });
      }
    }

    console.log(`Destinations to monitor: ${destinations.size}`);

    for (const destination of destinations.values()) {
      try {
        const { country, city } = destination;

        const previousAssessment = await RiskHistory.findOne({
          country: { $regex: `^${country}$`, $options: "i" },
          city: { $regex: `^${city}$`, $options: "i" }
        }).sort({ recordedAt: -1 });

        const currentAssessment = await calculateDestinationRisk(
          country,
          city,
          false
        );

        if (
          !currentAssessment.success ||
          currentAssessment.overallRisk === "Insufficient Data"
        ) {
          console.log(`Insufficient risk data for ${city}, ${country}`);
          continue;
        }

        // Save monitoring history
        await RiskHistory.create({
          country,
          city,
          overallRisk: currentAssessment.overallRisk,
          riskScore: currentAssessment.riskScore,
          maximumPossibleScore: 100,
          assessedCategories: currentAssessment.assessedCategories,
          assessedWeight: currentAssessment.assessedWeight,
          breakdown: currentAssessment.breakdown,
          weatherDetails: currentAssessment.weatherDetails,
          assessmentType: "Automatic Risk Monitoring",
          recordedAt: new Date()
        });

        if (!previousAssessment) {
          console.log(`Initial baseline saved for ${city}, ${country}`);
          continue;
        }

        const previousScore = previousAssessment.riskScore;
        const currentScore = currentAssessment.riskScore;

        if (currentScore <= previousScore) {
          console.log(`No risk increase for ${city}, ${country}`);
          continue;
        }

        const increasedCategories = getIncreasedCategories(
          previousAssessment,
          currentAssessment
        );

        const title = `Risk Increased: ${city}, ${country}`;

        const message =
          `The safety risk for ${city}, ${country} has increased ` +
          `from ${previousScore}/100 (${previousAssessment.overallRisk}) ` +
          `to ${currentScore}/100 (${currentAssessment.overallRisk}). ` +
          `Increased categories: ${increasedCategories.join(", ") || "Overall risk"}. ` +
          "Please review the latest destination safety information.";

        const matchingPlans = await TravelPlan.find({
          status: "Planned",
          endDate: { $gte: today },
          destinationCountry: { $regex: `^${country}$`, $options: "i" },
          destinationCity: { $regex: `^${city}$`, $options: "i" }
        });

        const notifiedUsers = new Set();

        for (const plan of matchingPlans) {
          const userId = plan.user.toString();

          if (notifiedUsers.has(userId)) {
            continue;
          }

          notifiedUsers.add(userId);

          const existingNotification = await Notification.findOne({
            user: plan.user,
            title,
            message,
            createdAt: {
              $gte: new Date(today.getTime() - 24 * 60 * 60 * 1000)
            }
          });

          if (existingNotification) {
            continue;
          }

          // Always create an in-app notification
          await Notification.create({
            user: plan.user,
            title,
            message,
            type: "General",
            severity: currentAssessment.overallRisk
          });

          const user = await User.findById(plan.user);

          const preferences = user?.alertPreferences || {};

          // Email requires global email setting and at least one
          // increased category's individual preference enabled.
          const emailAllowed = increasedCategories.some((category) => {
            const preference = categoryPreferences[category];

            return preference && preferences[preference] !== false;
          });

          if (
            user?.email &&
            preferences.emailEnabled === true &&
            emailAllowed
          ) {
            const emailResult = await sendEmail(
              user.email,
              `TravelSafe Alert: ${title}`,
              `
                <div style="font-family:Arial,sans-serif;padding:20px;color:#243b53;">
                  <h2 style="color:#102a43;">🌍 TravelSafe Risk Alert</h2>
                  <h3>${title}</h3>
                  <p>${message}</p>
                  <p><strong>Previous Risk:</strong> ${previousScore}/100</p>
                  <p><strong>Current Risk:</strong> ${currentScore}/100</p>
                  <p><strong>Current Risk Level:</strong> ${currentAssessment.overallRisk}</p>
                  <p><strong>Increased Categories:</strong> ${increasedCategories.join(", ")}</p>
                  <hr />
                  <p>Please review your travel plans and stay informed.</p>
                  <p>TravelSafe - Stay Safe, Travel Smart.</p>
                </div>
              `
            );

            console.log(
              `Risk alert email result for ${user.email}:`,
              emailResult.success
            );
          } else {
            console.log(
              `Email skipped for user ${userId}: preferences disabled or no matching category enabled.`
            );
          }

          console.log(`Risk notification created for user ${userId}`);
        }

        console.log(
          `Monitoring completed: ${city}, ${country} | Score: ${currentScore}/100`
        );

      } catch (destinationError) {
        console.error(
          `Monitoring failed for ${destination.city}, ${destination.country}:`,
          destinationError.message
        );
      }
    }

    console.log("Automatic risk monitoring completed.");

  } catch (error) {
    console.error("Automatic risk monitoring error:", error.message);
  }
};

// Run every day at 9:00 AM India time
export const startAutomaticRiskMonitor = () => {
  cron.schedule(
    "0 9 * * *",
    processAutomaticRiskMonitoring,
    {
      timezone: "Asia/Kolkata"
    }
  );

  console.log(
    "Automatic risk monitor started (daily at 9:00 AM IST)."
  );
};