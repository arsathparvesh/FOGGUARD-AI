
const weatherService = require("../services/weatherService");

// GET weather using city name OR coordinates
const getWeather = async (req, res) => {
  try {
    const { city, latitude, longitude } = req.query;

    let locationInput;

    // Coordinate-based request
    if (latitude !== undefined && longitude !== undefined) {
      const lat = Number(latitude);
      const lon = Number(longitude);

      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lon) ||
        lat < -90 ||
        lat > 90 ||
        lon < -180 ||
        lon > 180
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid latitude or longitude."
        });
      }

      locationInput = {
        latitude: lat,
        longitude: lon,
        name: req.query.name || "Selected Location",
        admin1: req.query.admin1 || "",
        country: req.query.country || "India"
      };
    }

    // City-based request
    else if (city && city.trim()) {
      locationInput = city.trim();
    }

    // Missing parameters
    else {
      return res.status(400).json({
        success: false,
        message: "Please provide a city name or valid coordinates.",
        examples: [
          "/api/weather?city=Coimbatore",
          "/api/weather?latitude=11.0168&longitude=76.9558"
        ]
      });
    }

    const weatherData =
      await weatherService.getCurrentWeather(locationInput);

    return res.status(200).json({
      success: true,
      message: "Weather information fetched successfully.",
      data: weatherData
    });

  } catch (error) {
    console.error("Weather Controller Error:", error.message);

    const statusCode = error.message.includes("not found")
      ? 404
      : 503;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Unable to fetch weather information."
    });
  }
};

module.exports = {
  getWeather
};
