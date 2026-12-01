import axios from "axios";
import TravelPlan from "../models/TravelPlan.js";
import Notification from "../models/Notification.js";

export const getWeather = async (req, res) => {
  try {
    const { city } = req.query;

    if (!city) {
      return res.status(400).json({
        success: false,
        message: "Please provide a destination city."
      });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: "Weather API key is missing."
      });
    }

    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/weather",
      {
        params: {
          q: city,
          appid: apiKey,
          units: "metric"
        }
      }
    );

    const data = response.data;

    const temperature = data.main.temp;
    const windSpeed = data.wind.speed;
    const condition = data.weather[0].main;

    let riskLevel = "Low";
    let riskScore = 15;
    let recommendation =
      "Weather conditions appear relatively normal. Check updates before travelling.";

    if (
      condition === "Thunderstorm" ||
      condition === "Tornado" ||
      temperature >= 40 ||
      temperature <= -10 ||
      windSpeed >= 15
    ) {
      riskLevel = "High";
      riskScore = 85;
      recommendation =
        "Potentially hazardous weather conditions. Check official weather warnings before travelling.";
    } else if (
      ["Rain", "Drizzle", "Snow"].includes(condition) ||
      temperature >= 35 ||
      temperature <= 0 ||
      windSpeed >= 10
    ) {
      riskLevel = "Moderate";
      riskScore = 50;
      recommendation =
        "Some weather conditions may affect travel. Take precautions and monitor weather updates.";
    }

    // Automatically notify users with planned trips
    let notificationCount = 0;

    if (riskLevel === "High") {
      try {
        const countryName = new Intl.DisplayNames(
          ["en"],
          { type: "region" }
        ).of(data.sys.country);

        const currentDate = new Date();

        const travelPlans = await TravelPlan.find({
          destinationCity: {
            $regex: `^${data.name}$`,
            $options: "i"
          },
          destinationCountry: {
            $regex: `^${countryName}$`,
            $options: "i"
          },
          status: "Planned",
          endDate: { $gte: currentDate }
        });

        const notifiedUsers = new Set();

        const notificationMessage =
          `High weather risk detected in ${data.name}. ` +
          `Condition: ${condition}. Temperature: ${temperature}°C. ` +
          `Wind speed: ${windSpeed} m/s. Please check weather updates before travelling.`;

        for (const plan of travelPlans) {
          const userId = plan.user.toString();

          if (notifiedUsers.has(userId)) {
            continue;
          }

          notifiedUsers.add(userId);

          // Prevent duplicate notifications within 24 hours
          const existingNotification = await Notification.findOne({
            user: plan.user,
            type: "Weather",
            title: `High Weather Risk: ${data.name}`,
            message: notificationMessage,
            createdAt: {
              $gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
            }
          });

          if (!existingNotification) {
            await Notification.create({
              user: plan.user,
              title: `High Weather Risk: ${data.name}`,
              message: notificationMessage,
              type: "Weather",
              severity: "High",
              isRead: false
            });

            notificationCount++;
          }
        }

      } catch (notificationError) {
        console.error(
          "Weather Notification Error:",
          notificationError.message
        );
      }
    }

    res.json({
      success: true,
      city: data.name,
      country: data.sys.country,
      temperature,
      feelsLike: data.main.feels_like,
      humidity: data.main.humidity,
      windSpeed,
      condition,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      weatherRisk: {
        level: riskLevel,
        score: riskScore,
        recommendation
      },
      notificationCount,
      updatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error(
      "Weather API Error:",
      error.response?.data || error.message
    );

    res.status(error.response?.status || 500).json({
      success: false,
      message:
        error.response?.data?.message ||
        "Unable to fetch weather data."
    });
  }
};