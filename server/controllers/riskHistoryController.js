import RiskHistory from "../models/RiskHistory.js";

// GET: Fetch risk history by country and optional city
export const getRiskHistory = async (req, res) => {
  try {
    const { country, city } = req.query;

    if (!country) {
      return res.status(400).json({
        success: false,
        message: "Please provide a destination country."
      });
    }

    const filter = {
      country: {
        $regex: `^${country.trim()}$`,
        $options: "i"
      }
    };

    if (city) {
      filter.city = {
        $regex: `^${city.trim()}$`,
        $options: "i"
      };
    }

    const history = await RiskHistory.find(filter)
      .sort({ recordedAt: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      country,
      city: city || null,
      count: history.length,
      history
    });

  } catch (error) {
    console.error("RISK HISTORY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch risk history."
    });
  }
};