
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

export async function getRouteWeather(latitude, longitude) {
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    throw new Error("Invalid route coordinates.");
  }

  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "dew_point_2m",
      "wind_speed_10m",
      "weather_code",
      "cloud_cover",
    ].join(","),
    hourly: [
      "visibility",
      "temperature_2m",
      "relative_humidity_2m",
      "dew_point_2m",
      "wind_speed_10m",
    ].join(","),
    forecast_days: "1",
    timezone: "auto",
  });

  const response = await fetch(`${WEATHER_API}?${params}`);

  if (!response.ok) {
    throw new Error("Unable to fetch route weather data.");
  }

  const data = await response.json();

  if (!data.current || !data.hourly?.time?.length) {
    throw new Error("Weather information is unavailable.");
  }

  const currentTimestamp = new Date(data.current.time).getTime();

  let nearestIndex = -1;
  let smallestDifference = Infinity;

  data.hourly.time.forEach((time, index) => {
    const difference = Math.abs(
      new Date(time).getTime() - currentTimestamp
    );

    if (difference < smallestDifference) {
      smallestDifference = difference;
      nearestIndex = index;
    }
  });

  const visibility = data.hourly.visibility?.[nearestIndex];

  if (visibility == null) {
    throw new Error("Visibility information is unavailable.");
  }

  return {
    temperature: data.current.temperature_2m,
    humidity: data.current.relative_humidity_2m,
    dewPoint: data.current.dew_point_2m,
    windSpeed: data.current.wind_speed_10m,
    visibility: visibility / 1000,
    cloudCover: data.current.cloud_cover,
    weatherCode: data.current.weather_code,
    time: data.current.time,
    timezone: data.timezone,
  };
}

export function assessRouteFogRisk(weather) {
  if (!weather) {
    throw new Error("Weather data is required.");
  }

  let score = 0;

  if (weather.visibility < 1) {
    score += 50;
  } else if (weather.visibility < 3) {
    score += 30;
  } else if (weather.visibility < 5) {
    score += 15;
  }

  if (weather.humidity >= 95) {
    score += 25;
  } else if (weather.humidity >= 85) {
    score += 18;
  } else if (weather.humidity >= 75) {
    score += 10;
  }

  const difference = weather.temperature - weather.dewPoint;

  if (difference <= 2) {
    score += 20;
  } else if (difference <= 4) {
    score += 10;
  }

  if (weather.windSpeed <= 5) {
    score += 5;
  }

  score = Math.min(score, 100);

  let level = "Low";

  if (score >= 60) {
    level = "High";
  } else if (score >= 30) {
    level = "Moderate";
  }

  return { score, level };
}
