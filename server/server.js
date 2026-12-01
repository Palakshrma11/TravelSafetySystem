import dns from "dns";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import weatherRoutes from "./routes/weatherRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import advisoryRoutes from "./routes/advisoryRoutes.js";
import politicalRiskRoutes from "./routes/politicalRiskRoutes.js";
import disasterRiskRoutes from "./routes/disasterRiskRoutes.js";
import travelPlanRoutes from "./routes/travelPlanRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import riskAssessmentRoutes from "./routes/riskAssessmentRoutes.js";
import riskHistoryRoutes from "./routes/riskHistoryRoutes.js";
import adminDashboardRoutes from "./routes/adminDashboardRoutes.js";
import userManagementRoutes from "./routes/userManagementRoutes.js";
import travelChecklistRoutes from "./routes/travelChecklistRoutes.js";
import emergencyContactRoutes from "./routes/emergencyContactRoutes.js";
import safetyReportRoutes from "./routes/safetyReportRoutes.js";
import { startAutomaticRiskMonitor } from "./utils/automaticRiskMonitor.js";

// Travel Reminder Scheduler
import { startTravelReminderScheduler } from "./utils/travelReminderScheduler.js";

// DNS Configuration
dns.setServers(["8.8.8.8", "1.1.1.1"]);

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/advisories", advisoryRoutes);
app.use("/api/political-risks", politicalRiskRoutes);
app.use("/api/disaster-risks", disasterRiskRoutes);
app.use("/api/risk-assessment", riskAssessmentRoutes);
app.use("/api/travel-plans", travelPlanRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/risk-history", riskHistoryRoutes);
app.use("/api/admin-dashboard", adminDashboardRoutes);
app.use("/api/users", userManagementRoutes);
app.use("/api/travel-checklists", travelChecklistRoutes);
app.use("/api/emergency-contacts", emergencyContactRoutes);
app.use("/api/safety-reports", safetyReportRoutes);

// Home Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Travel Safety Risk Prediction System API is running!"
  });
});

const PORT = process.env.PORT || 5000;

// Start Server
const startServer = async () => {
  try {
  await connectDB();

startTravelReminderScheduler();
startAutomaticRiskMonitor();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

  } catch (error) {
    console.error("Server startup failed:", error.message);
  }
};

startServer();