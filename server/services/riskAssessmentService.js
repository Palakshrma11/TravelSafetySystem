import axios from "axios";

import HealthAlert from "../models/HealthAlert.js";
import Advisory from "../models/Advisory.js";
import PoliticalRisk from "../models/PoliticalRisk.js";
import DisasterRisk from "../models/DisasterRisk.js";
import RiskHistory from "../models/RiskHistory.js";

// Convert severity into points
const getSeverityPoints = (level) => {
  switch (level) {
    case "High":
      return 3;
    case "Moderate":
      return 2;
    case "Low":
      return 1;
    default:
      return 0;
  }
};

// Get live weather risk
const getWeatherRisk = async (city) => {
  try {
    if (!city || !process.env.OPENWEATHER_API_KEY) {
      return null;
    }

    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/weather",
      {
        params: {
          q: city,
          appid: process.env.OPENWEATHER_API_KEY,
          units: "metric"
        },
        timeout: 10000
      }
    );

    const data = response.data;

    const temperature = data.main.temp;
    const windSpeed = data.wind.speed;
    const condition = data.weather[0].main;

    let riskLevel = "Low";

    if (
      condition === "Thunderstorm" ||
      condition === "Tornado" ||
      temperature >= 40 ||
      temperature <= -10 ||
      windSpeed >= 15
    ) {
      riskLevel = "High";
    } else if (
      ["Rain", "Drizzle", "Snow"].includes(condition) ||
      temperature >= 35 ||
      temperature <= 0 ||
      windSpeed >= 10
    ) {
      riskLevel = "Moderate";
    }

    return {
      riskLevel,
      temperature,
      windSpeed,
      condition
    };

  } catch (error) {
    console.error(
      "Weather Risk Error:",
      error.response?.data || error.message
    );

    return null;
  }
};

// Reusable destination risk assessment
export const calculateDestinationRisk = async (
  country,
  city,
  saveHistory = true
) => {
  if (!country) {
    throw new Error("Destination country is required.");
  }

  const activeFilter = {
    country: {
      $regex: `^${country.trim()}$`,
      $options: "i"
    },
    isActive: true,
    $or: [
      { expiresAt: null },
      { expiresAt: { $gt: new Date() } }
    ]
  };

  const disasterFilter = { ...activeFilter };

  if (city) {
    disasterFilter.$and = [
      {
        $or: [
          { city: "" },
          {
            city: {
              $regex: `^${city.trim()}$`,
              $options: "i"
            }
          }
        ]
      }
    ];
  }

  const [
    healthAlerts,
    advisories,
    politicalRisks,
    disasterRisks,
    weatherData
  ] = await Promise.all([
    HealthAlert.find(activeFilter),
    Advisory.find(activeFilter),
    PoliticalRisk.find(activeFilter),
    DisasterRisk.find(disasterFilter),
    getWeatherRisk(city)
  ]);

  const categories = [
    {
      name: "Health",
      records: healthAlerts,
      weight: 20
    },
    {
      name: "Government Advisory",
      records: advisories,
      weight: 25
    },
    {
      name: "Political",
      records: politicalRisks,
      weight: 20
    },
    {
      name: "Natural Disaster",
      records: disasterRisks,
      weight: 15
    },
    {
      name: "Weather",
      records: weatherData
        ? [{ riskLevel: weatherData.riskLevel }]
        : [],
      weight: 20
    }
  ];

  let totalWeightedScore = 0;
  let assessedWeight = 0;
  let assessedCategories = 0;

  const breakdown = categories.map((category) => {
    if (category.records.length === 0) {
      return {
        category: category.name,
        riskLevel: "No Data",
        recordsCount: 0,
        weight: category.weight,
        categoryScore: null
      };
    }

    assessedCategories++;

    const highestPoints = Math.max(
      ...category.records.map((record) =>
        getSeverityPoints(record.riskLevel)
      )
    );

    const categoryScore = (highestPoints / 3) * 100;

    totalWeightedScore += categoryScore * category.weight;
    assessedWeight += category.weight;

    const riskLevel =
      highestPoints === 3
        ? "High"
        : highestPoints === 2
        ? "Moderate"
        : "Low";

    return {
      category: category.name,
      riskLevel,
      recordsCount: category.records.length,
      weight: category.weight,
      categoryScore: Math.round(categoryScore)
    };
  });

  // Insufficient data
  if (assessedCategories === 0) {
    return {
      success: true,
      country,
      city: city || null,
      overallRisk: "Insufficient Data",
      riskScore: null,
      maximumPossibleScore: 100,
      assessedCategories: 0,
      assessedWeight: 0,
      breakdown,
      weatherDetails: null,
      historySaved: false,
      message: "No active risk records or weather data are available.",
      assessmentType: "Weighted Rule-Based Risk Assessment"
    };
  }

  // Calculate overall score
  const riskScore = Math.round(
    totalWeightedScore / assessedWeight
  );

  let overallRisk;

  if (riskScore >= 67) {
    overallRisk = "High";
  } else if (riskScore >= 34) {
    overallRisk = "Moderate";
  } else {
    overallRisk = "Low";
  }

  // Save risk history when requested
  let historySaved = false;

  if (saveHistory) {
    try {
      await RiskHistory.create({
        country: country.trim(),
        city: city?.trim() || "Not specified",
        overallRisk,
        riskScore,
        maximumPossibleScore: 100,
        assessedCategories,
        assessedWeight,
        breakdown,
        weatherDetails: weatherData,
        assessmentType: "Weighted Rule-Based Risk Assessment",
        recordedAt: new Date()
      });

      historySaved = true;

    } catch (error) {
      console.error("Risk History Save Error:", error.message);
    }
  }

  return {
    success: true,
    country,
    city: city || null,
    overallRisk,
    riskScore,
    maximumPossibleScore: 100,
    assessedCategories,
    assessedWeight,
    breakdown,
    weatherDetails: weatherData,
    historySaved,
    assessmentType: "Weighted Rule-Based Risk Assessment"
  };
};