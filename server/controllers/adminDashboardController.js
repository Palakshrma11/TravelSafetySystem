import User from "../models/User.js";
import HealthAlert from "../models/HealthAlert.js";
import Advisory from "../models/Advisory.js";
import PoliticalRisk from "../models/PoliticalRisk.js";
import DisasterRisk from "../models/DisasterRisk.js";
import TravelPlan from "../models/TravelPlan.js";
import Notification from "../models/Notification.js";
import RiskHistory from "../models/RiskHistory.js";
import SafetyReport from "../models/SafetyReport.js";

// GET: Admin Dashboard Statistics
export const getAdminDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalAdmins,
      totalTravelPlans,
      totalNotifications,
      totalHealthAlerts,
      totalAdvisories,
      totalPoliticalRisks,
      totalDisasterRisks,
      totalSafetyReports,
      pendingSafetyReports,
      underReviewSafetyReports,
      resolvedSafetyReports,
      rejectedSafetyReports,
      riskDistribution,
      recentRiskAssessments,
      recentSafetyReports
    ] = await Promise.all([

      User.countDocuments(),

      User.countDocuments({ role: "admin" }),

      TravelPlan.countDocuments(),

      Notification.countDocuments(),

      HealthAlert.countDocuments({ isActive: true }),

      Advisory.countDocuments({ isActive: true }),

      PoliticalRisk.countDocuments({ isActive: true }),

      DisasterRisk.countDocuments({ isActive: true }),

      SafetyReport.countDocuments(),

      SafetyReport.countDocuments({ status: "Pending" }),

      SafetyReport.countDocuments({ status: "Under Review" }),

      SafetyReport.countDocuments({ status: "Resolved" }),

      SafetyReport.countDocuments({ status: "Rejected" }),

      RiskHistory.aggregate([
        {
          $group: {
            _id: "$overallRisk",
            count: { $sum: 1 }
          }
        }
      ]),

      RiskHistory.find()
        .sort({ recordedAt: -1 })
        .limit(5)
        .select("country city overallRisk riskScore recordedAt"),

      SafetyReport.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(5)
        .select("title reportType country city severity status createdAt user")

    ]);

    const riskStats = {
      High: 0,
      Moderate: 0,
      Low: 0,
      "Insufficient Data": 0
    };

    riskDistribution.forEach((item) => {
      riskStats[item._id] = item.count;
    });

    return res.status(200).json({
      success: true,
      message: "Admin dashboard statistics fetched successfully.",

      statistics: {
        totalUsers,
        totalAdmins,
        totalTravelPlans,
        totalNotifications,
        totalHealthAlerts,
        totalAdvisories,
        totalPoliticalRisks,
        totalDisasterRisks,

        totalSafetyReports,
        pendingSafetyReports,
        underReviewSafetyReports,
        resolvedSafetyReports,
        rejectedSafetyReports,

        totalRiskAssessments: Object.values(riskStats).reduce(
          (total, count) => total + count,
          0
        ),

        riskDistribution: riskStats
      },

      recentRiskAssessments,
      recentSafetyReports
    });

  } catch (error) {
    console.error("ADMIN DASHBOARD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch admin dashboard statistics."
    });
  }
};