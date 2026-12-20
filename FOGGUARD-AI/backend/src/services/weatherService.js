
const BASE_URL = "https://api.open-meteo.com/v1/forecast";
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

// Convert visibility from metres to kilometres
const metresToKm = (value) => {
  return Number.isFinite(value) ? value / 1000 : null;
};

// Convert weather codes into readable conditions
function getWeatherDescription(code) {
  const conditions = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing Rime Fog",
    51: "Light Drizzle",
    53: "Moderate Drizzle",
    55: "Dense Drizzle",
    61: "Slight Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    71: "Slight Snow",
    73: "Moderate Snow",
    75: "Heavy Snow",
    80: "Rain Showers",
    81: "Moderate Rain Showers",
    82: "Violent Rain Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Thunderstorm with Heavy Hail"
  };

  return conditions[code] || "Unknown Conditions";
}

// Search city and get coordinates
async function getCityCoordinates(city) {
  if (!city || typeof city !== "string" || !city.trim()) {
    throw new Error("City name is required.");
  }

  const url = new URL(GEOCODING_URL);

  url.search = new URLSearchParams({
    name: city.trim(),
    count: "1",
    language: "en",
    format: "json",
    countryCode: "IN"
  });

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to find the requested city.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Please enter a valid city name.");
  }

  const place = data.results[0];

  return {
    id: place.id,
    name: place.name,
    admin1: place.admin1 || "",
    country: place.country,
    latitude: place.latitude,
    longitude: place.longitude,
    timezone: place.timezone
  };
}

// Validate and resolve location
async function resolveLocation(cityOrCoordinates) {
  if (typeof cityOrCoordinates === "string") {
    return getCityCoordinates(cityOrCoordinates);
  }

  if (
    cityOrCoordinates &&
    typeof cityOrCoordinates === "object" &&
    Number.isFinite(Number(cityOrCoordinates.latitude)) &&
    Number.isFinite(Number(cityOrCoordinates.longitude))
  ) {
    const latitude = Number(cityOrCoordinates.latitude);
    const longitude = Number(cityOrCoordinates.longitude);

    if (
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      throw new Error("Invalid location coordinates.");
    }

    return {
      ...cityOrCoordinates,
      latitude,
      longitude
    };
  }

  throw new Error("Please provide a valid city or location coordinates.");
}

// Fetch current weather and hourly forecast
async function getCurrentWeather(cityOrCoordinates) {
  const location = await resolveLocation(cityOrCoordinates);

  const url = new URL(BASE_URL);

  url.search = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),

    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "dew_point_2m",
      "apparent_temperature",
      "is_day",
      "precipitation",
      "weather_code",
      "cloud_cover",
      "pressure_msl",
      "wind_speed_10m",
      "wind_direction_10m",
      "wind_gusts_10m",
      "visibility"
    ].join(","),

    hourly: [
      "temperature_2m",
      "relative_humidity_2m",
      "dew_point_2m",
      "visibility",
      "cloud_cover",
      "wind_speed_10m",
      "precipitation_probability",
      "weather_code"
    ].join(","),

    forecast_days: "2",
    timezone: "auto"
  });

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Weather service is temporarily unavailable.");
  }

  const data = await response.json();

  if (!data.current || !data.hourly) {
    throw new Error("Weather information is unavailable.");
  }

  const weather = data.current;

  return {
    location,

    current: {
      temperature: weather.temperature_2m,
      humidity: weather.relative_humidity_2m,
      dewPoint: weather.dew_point_2m,
      feelsLike: weather.apparent_temperature,
      visibility: metresToKm(weather.visibility),
      windSpeed: weather.wind_speed_10m,
      windDirection: weather.wind_direction_10m,
      windGusts: weather.wind_gusts_10m,
      precipitation: weather.precipitation,
      cloudCover: weather.cloud_cover,
      pressure: weather.pressure_msl,
      weatherCode: weather.weather_code,
      condition: getWeatherDescription(weather.weather_code),
      isDay: weather.is_day === 1,
      time: weather.time
    },

    hourly: {
      ...data.hourly,
      visibility: data.hourly.visibility?.map(metresToKm)
    },

    units: {
      ...data.current_units,
      visibility: "km"
    },

    source: "Open-Meteo",
    fetchedAt: new Date().toISOString()
  };
}

module.exports = {
  getCurrentWeather,
  getCityCoordinates,
  getWeatherDescription
};
