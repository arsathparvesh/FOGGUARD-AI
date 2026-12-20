
const BASE_URL = "https://api.open-meteo.com/v1/forecast";
const GEOCODING_URL =
  "https://geocoding-api.open-meteo.com/v1/search";

const metresToKm = (value) =>
  Number.isFinite(value) ? value / 1000 : null;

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

  return conditions[code] ?? "Unknown Conditions";
}

async function fetchJSON(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(15000)
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("Open-Meteo API error:", data);

    throw new Error(
      data.reason || "Weather service is temporarily unavailable."
    );
  }

  return data;
}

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
  }).toString();

  const data = await fetchJSON(url);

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

async function resolveLocation(input) {
  if (typeof input === "string") {
    return getCityCoordinates(input);
  }

  if (
    input &&
    typeof input === "object" &&
    Number.isFinite(Number(input.latitude)) &&
    Number.isFinite(Number(input.longitude))
  ) {
    const latitude = Number(input.latitude);
    const longitude = Number(input.longitude);

    if (
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      throw new Error("Invalid location coordinates.");
    }

    return {
      ...input,
      latitude,
      longitude
    };
  }

  throw new Error("Please provide a valid city or coordinates.");
}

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
      "wind_gusts_10m"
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
  }).toString();

  const data = await fetchJSON(url);

  if (!data.current || !data.hourly) {
    throw new Error("Weather information is unavailable.");
  }

  const weather = data.current;

  // Find hourly visibility corresponding to current time.
  const hourlyIndex = data.hourly.time.indexOf(weather.time);

  const visibility =
    hourlyIndex >= 0
      ? metresToKm(data.hourly.visibility?.[hourlyIndex])
      : null;

  return {
    location,

    current: {
      temperature: weather.temperature_2m,
      humidity: weather.relative_humidity_2m,
      dewPoint: weather.dew_point_2m,
      feelsLike: weather.apparent_temperature,
      visibility,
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
