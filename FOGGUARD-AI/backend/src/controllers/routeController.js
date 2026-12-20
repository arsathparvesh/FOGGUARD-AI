
const { getRouteLocationSafety } = require("../services/routeService");

function isValidLocation(location) {
  if (!location || typeof location !== "object") {
    return false;
  }

  const latitude = location.latitude;
  const longitude = location.longitude;

  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

const checkRouteSafety = async (req, res) => {
  try {
    const { startLocation, destination } = req.body;

    if (!startLocation || !destination) {
      return res.status(400).json({
        success: false,
        message: "Start location and destination are required."
      });
    }

    if (
      !isValidLocation(startLocation) ||
      !isValidLocation(destination)
    ) {
      return res.status(400).json({
        success: false,
        message: "Both locations must contain valid latitude and longitude."
      });
    }

    const [startSafety, destinationSafety] = await Promise.all([
      getRouteLocationSafety(startLocation),
      getRouteLocationSafety(destination)
    ]);

    const highestRisk = [startSafety, destinationSafety].reduce(
      (highest, current) =>
        current.fogRisk.score > highest.fogRisk.score
          ? current
          : highest
    );

    return res.status(200).json({
      success: true,
      message: "Route safety analysis completed.",
      data: {
        startLocation: startSafety,
        destination: destinationSafety,
        overallRisk: highestRisk.fogRisk,
        checkedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error("Route Safety Error:", error.message);

    return res.status(502).json({
      success: false,
      message: "Weather data is temporarily unavailable. Please try again."
    });
  }
};

module.exports = { checkRouteSafety };
