import { calculateDestinationRisk } from "../services/riskAssessmentService.js";

// Generate destination risk assessment
export const assessDestinationRisk = async (req, res) => {
  try {
    const { country, city } = req.query;

    if (!country || !country.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a destination country."
      });
    }

    const result = await calculateDestinationRisk(
      country,
      city,
      true
    );

    return res.status(200).json(result);

  } catch (error) {
    console.error("RISK ASSESSMENT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};