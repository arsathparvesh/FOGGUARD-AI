
function calculateFogRisk(weather) {
  if (!weather || typeof weather !== "object") {
    throw new Error("Valid weather data is required.");
  }

  const visibility = Number(weather.visibility);
  const humidity = Number(weather.humidity);
  const temperature = Number(weather.temperature);
  const windSpeed = Number(weather.windSpeed);

  if (
    !Number.isFinite(visibility) ||
    !Number.isFinite(humidity) ||
    !Number.isFinite(temperature) ||
    !Number.isFinite(windSpeed)
  ) {
    throw new Error("Weather data contains invalid values.");
  }

  let score = 0;
  const factors = [];

  // Visibility contribution
  if (visibility < 0.2) {
    score += 50;
    factors.push("Extremely low visibility");
  } else if (visibility < 0.5) {
    score += 40;
    factors.push("Very low visibility");
  } else if (visibility < 1) {
    score += 30;
    factors.push("Low visibility");
  } else if (visibility < 2) {
    score += 15;
    factors.push("Reduced visibility");
  }

  // Humidity contribution
  if (humidity >= 95) {
    score += 25;
    factors.push("Very high humidity");
  } else if (humidity >= 85) {
    score += 15;
    factors.push("High humidity");
  } else if (humidity >= 75) {
    score += 8;
    factors.push("Elevated humidity");
  }

  // Temperature and dew point proximity
  if (
    Number.isFinite(weather.dewPoint) &&
    Math.abs(temperature - Number(weather.dewPoint)) <= 2
  ) {
    score += 15;
    factors.push("Temperature is close to dew point");
  }

  // Low wind contribution
  if (windSpeed < 5) {
    score += 10;
    factors.push("Low wind speed");
  }

  score = Math.min(score, 100);

  let level;
  if (score >= 70) {
    level = "Critical";
  } else if (score >= 45) {
    level = "High";
  } else if (score >= 20) {
    level = "Moderate";
  } else {
    level = "Low";
  }

  const recommendations = [];

  if (visibility < 1) {
    recommendations.push("Avoid unnecessary travel in low-visibility conditions.");
  }

  if (visibility < 2) {
    recommendations.push("Reduce speed and maintain a safe following distance.");
  }

  if (level === "Critical" || level === "High") {
    recommendations.push("Check official weather and road safety alerts before travelling.");
  }

  if (recommendations.length === 0) {
    recommendations.push("Continue monitoring weather and official safety updates.");
  }

  return {
    score,
    level,
    factors,
    recommendations,
    calculatedAt: new Date().toISOString(),
    method: "Rule-based weather risk estimate"
  };
}

module.exports = { calculateFogRisk };
