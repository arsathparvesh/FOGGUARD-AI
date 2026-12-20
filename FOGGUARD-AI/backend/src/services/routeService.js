
const { getCurrentWeather } = require("./weatherService");
const { calculateFogRisk } = require("./riskEngine");

async function getRouteLocationSafety(location) {
  if (
    !location ||
    !Number.isFinite(Number(location.latitude)) ||
    !Number.isFinite(Number(location.longitude))
  ) {
    throw new Error("Valid location coordinates are required.");
  }

  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);

  if (
    latitude < -90 || latitude > 90 ||
    longitude < -180 || longitude > 180
  ) {
    throw new Error("Location coordinates are out of range.");
  }

  const weatherData = await getCurrentWeather({
    latitude,
    longitude,
    name: location.name || "Unknown Location"
  });

  const risk = calculateFogRisk(weatherData.current);

  return {
    location: weatherData.location.name || "Unknown Location",
    coordinates: { latitude, longitude },
    weather: weatherData.current,
    fogRisk: risk
  };
}

module.exports = { getRouteLocationSafety };
