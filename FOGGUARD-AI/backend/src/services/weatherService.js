
const BASE_URL = "https://api.open-meteo.com/v1/forecast";
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

// Cache settings
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes
const STALE_CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

const weatherCache = new Map();
const pendingRequests = new Map();
const geocodingCache = new Map();

const metresToKm = (value) => {
  return Number.isFinite(value) ? value / 1000 : null;
};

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

async function fetchWithTimeout(url, timeout = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json"
      }
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Weather service request timed out.");
    }

    throw new Error("Unable to connect to weather service.");
  } finally {
    clearTimeout(timer);
  }
}

// Get city coordinates with caching
async function getCityCoordinates(city) {
  if (!city || typeof city !== "string" || !city.trim()) {
    throw new Error("City name is required.");
  }

  const cityName = city.trim().toLowerCase();

  if (geocodingCache.has(cityName)) {
    return geocodingCache.get(cityName);
  }

  const url = new URL(GEOCODING_URL);

  url.search = new URLSearchParams({
    name: city.trim(),
    count: "1",
    language: "en",
    format: "json",
    countryCode: "IN"
  }).toString();

  const response = await fetchWithTimeout(url.toString());

  if (!response.ok) {
    throw new Error("Unable to find the requested city.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Please enter a valid city name.");
  }

  const place = data.results[0];

  const location = {
    id: place.id,
    name: place.name,
    admin1: place.admin1 || "",
    country: place.country,
    latitude: place.latitude,
    longitude: place.longitude,
    timezone: place.timezone
  };

  geocodingCache.set(cityName, location);

  return location;
}

async function resolveLocation(cityOrCoordinates) {
  if (typeof cityOrCoordinates === "string") {
    return getCityCoordinates(cityOrCoordinates);
  }

  if (
    cityOrCoordinates &&
    typeof cityOrCoordinates === "object"
  ) {
    const latitude = Number(cityOrCoordinates.latitude);
    const longitude = Number(cityOrCoordinates.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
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
      longitude,
      name: cityOrCoordinates.name || "Selected Location",
      country: cityOrCoordinates.country || "India",
      admin1: cityOrCoordinates.admin1 || ""
    };
  }

  throw new Error("Please provide a valid city or location coordinates.");
}

function getCurrentHourlyValue(hourly, key, currentTime) {
  if (
    !hourly ||
    !Array.isArray(hourly.time) ||
    !Array.isArray(hourly[key])
  ) {
    return null;
  }

  const index = hourly.time.indexOf(currentTime);

  if (index === -1) {
    return null;
  }

  return hourly[key][index] ?? null;
}

function buildWeatherResponse(data, location) {
  if (!data.current || !data.hourly) {
    throw new Error("Weather information is unavailable.");
  }

  const weather = data.current;

  const dewPoint = getCurrentHourlyValue(
    data.hourly,
    "dew_point_2m",
    weather.time
  );

  const visibility = getCurrentHourlyValue(
    data.hourly,
    "visibility",
    weather.time
  );

  return {
    location: {
      ...location,
      timezone: data.timezone || location.timezone
    },

    current: {
      temperature: weather.temperature_2m,
      humidity: weather.relative_humidity_2m,
      dewPoint,
      feelsLike: weather.apparent_temperature,

      visibility: metresToKm(visibility),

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
      visibility: Array.isArray(data.hourly.visibility)
        ? data.hourly.visibility.map(metresToKm)
        : []
    },

    units: {
      ...data.current_units,
      visibility: "km"
    },

    source: "Open-Meteo",
    fetchedAt: new Date().toISOString()
  };
}

async function fetchWeather(location) {
  const url = new URL(BASE_URL);

  const params = {
    latitude: String(location.latitude),
    longitude: String(location.longitude),

    current: [
      "temperature_2m",
      "relative_humidity_2m",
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
  };

  url.search = new URLSearchParams(params).toString();

  const response = await fetchWithTimeout(url.toString());

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");

    console.error(
      "Open-Meteo API Error:",
      response.status,
      errorText
    );

    throw new Error(
      response.status === 429
        ? "Open-Meteo daily API request limit exceeded."
        : "Weather service is temporarily unavailable."
    );
  }

  const data = await response.json();

  return buildWeatherResponse(data, location);
}

async function getCurrentWeather(cityOrCoordinates) {
  const location = await resolveLocation(cityOrCoordinates);

  const cacheKey = [
    Number(location.latitude).toFixed(3),
    Number(location.longitude).toFixed(3)
  ].join(",");

  const cached = weatherCache.get(cacheKey);
  const now = Date.now();

  // Return fresh cached weather
  if (cached && now - cached.timestamp < CACHE_TTL) {
    console.log("Weather cache hit:", cacheKey);
    return cached.data;
  }

  // Prevent multiple simultaneous API requests for same location
  if (pendingRequests.has(cacheKey)) {
    return pendingRequests.get(cacheKey);
  }

  const request = (async () => {
    try {
      const weatherData = await fetchWeather(location);

      weatherCache.set(cacheKey, {
        data: weatherData,
        timestamp: Date.now()
      });

      console.log("Weather updated from Open-Meteo:", cacheKey);

      return weatherData;
    } catch (error) {
      console.error("Weather fetch failed:", error.message);

      // Use previous data if API limit or connection error occurs
      if (
        cached &&
        now - cached.timestamp < STALE_CACHE_TTL
      ) {
        console.warn("Using cached weather as fallback:", cacheKey);

        return {
          ...cached.data,
          cacheFallback: true
        };
      }

      throw new Error(
        "Weather service is temporarily unavailable. Please try again later."
      );
    } finally {
      pendingRequests.delete(cacheKey);
    }
  })();

  pendingRequests.set(cacheKey, request);

  return request;
}

module.exports = {
  getCurrentWeather,
  getCityCoordinates,
  getWeatherDescription
};
