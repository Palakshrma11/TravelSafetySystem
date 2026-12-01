import SafetyReport from "../models/SafetyReport.js";

// Submit Safety Report
export const createSafetyReport = async (req, res) => {
  try {
    const {
      title,
      reportType,
      country,
      city,
      location,
      description,
      severity
    } = req.body;

    if (!title || !reportType || !country || !city || !description) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields."
      });
    }

    const report = await SafetyReport.create({
      user: req.user.id,
      title,
      reportType,
      country,
      city,
      location,
      description,
      severity: severity || "Moderate"
    });

    res.status(201).json({
      success: true,
      message: "Safety report submitted successfully!",
      report
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get Logged-in User's Reports
export const getMySafetyReports = async (req, res) => {
  try {
    const reports = await SafetyReport.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      reports
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Admin: Get All Safety Reports
export const getAllSafetyReports = async (req, res) => {
  try {
    const reports = await SafetyReport.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      reports
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Admin: Update Report Status
export const updateSafetyReport = async (req, res) => {
  try {
    const { status, adminRemarks, severity } = req.body;

    const allowedStatuses = [
      "Pending",
      "Under Review",
      "Resolved",
      "Rejected"
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report status."
      });
    }

    const report = await SafetyReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Safety report not found."
      });
    }

    if (status) report.status = status;
    if (adminRemarks !== undefined) {
      report.adminRemarks = adminRemarks;
    }

    if (severity) {
      if (!["Low", "Moderate", "High", "Critical"].includes(severity)) {
        return res.status(400).json({
          success: false,
          message: "Invalid severity level."
        });
      }

      report.severity = severity;
    }

    await report.save();

    res.status(200).json({
      success: true,
      message: "Safety report updated successfully!",
      report
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Admin: Delete Safety Report
export const deleteSafetyReport = async (req, res) => {
  try {
    const report = await SafetyReport.findByIdAndDelete(
      req.params.id
    );

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Safety report not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Safety report deleted successfully!"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};