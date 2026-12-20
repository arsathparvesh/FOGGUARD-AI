
const tamilNaduDistricts = require("../config/tamilNaduDistricts");

// GET all Tamil Nadu districts
const getDistricts = (req, res) => {
  return res.status(200).json({
    success: true,
    totalDistricts: tamilNaduDistricts.length,
    districts: tamilNaduDistricts
  });
};

// Search Indian cities and locations
const searchLocations = async (req, res) => {
  try {
    const { city } = req.query;

    if (!city || !city.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a location name."
      });
    }

    const params = new URLSearchParams({
      name: city.trim(),
      count: "5",
      language: "en",
      format: "json",
      countryCode: "IN"
    });

    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?${params}`
    );

    if (!response.ok) {
      throw new Error("Location search service unavailable.");
    }

    const data = await response.json();

    const locations = (data.results || []).map((place) => ({
      id: place.id,
      name: place.name,
      country: place.country,
      admin1: place.admin1 || "",
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: place.timezone
    }));

    return res.status(200).json({
      success: true,
      locations
    });

  } catch (error) {
    console.error("Location Search Error:", error.message);

    return res.status(503).json({
      success: false,
      message: "Unable to search locations right now."
    });
  }
};

module.exports = {
  getDistricts,
  searchLocations
};
