import React, { useState } from "react";

import {
  Search,
  CloudSun,
  Droplets,
  Eye,
  Wind,
  Thermometer,
  Cloud,
  MapPin,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  Clock,
} from "lucide-react";

import { useWeather } from "../../hooks/useWeather";
import "../../styles/WeatherMonitoring.css";

// Weather description
const getWeatherDescription = (code) => {
  if (code === 0) return "Clear Sky";
  if ([1, 2].includes(code)) return "Partly Cloudy";
  if (code === 3) return "Overcast";
  if ([45, 48].includes(code)) return "Foggy Conditions";
  if ([51, 53, 55].includes(code)) return "Drizzle";
  if ([61, 63, 65].includes(code)) return "Rain";
  if ([71, 73, 75].includes(code)) return "Snow";
  if ([80, 81, 82].includes(code)) return "Rain Showers";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";

  return "Weather Conditions";
};

// Format time
const formatHour = (time) => {
  if (!time) return "--";

  const date = new Date(time);

  if (Number.isNaN(date.getTime())) return "--";

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Format values
const formatValue = (value, suffix = "") => {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "--";
  }

  return `${Math.round(Number(value))}${suffix}`;
};

// Hourly forecast formatter
const getHourlyForecast = (hourly) => {
  if (!hourly) return [];

  if (Array.isArray(hourly)) {
    return hourly.slice(0, 8);
  }

  if (Array.isArray(hourly.time)) {
    return hourly.time.slice(0, 8).map((time, index) => ({
      time,
      temperature:
        hourly.temperature_2m?.[index] ??
        hourly.temperature?.[index],
      visibility: hourly.visibility?.[index],
      weatherCode:
        hourly.weather_code?.[index] ??
        hourly.weatherCode?.[index],
    }));
  }

  return [];
};

function WeatherMonitoring() {
  const [city, setCity] = useState("");

  const {
    locations = [],
    selectedLocation,
    weather,
    loading,
    error,
    searchCity,
    selectLocation,
    resetWeather,
  } = useWeather();

  // Search city
  const handleSearch = async (event) => {
    event.preventDefault();

    const searchValue = city.trim();

    if (!searchValue || loading) return;

    try {
      await searchCity(searchValue);
    } catch (err) {
      console.error("City search error:", err);
    }
  };

  // Select location
  const handleLocationSelect = async (location) => {
    try {
      await selectLocation(location);
    } catch (err) {
      console.error("Weather loading error:", err);
    }
  };

  // Reset weather
  const handleReset = () => {
    resetWeather();
    setCity("");
  };

  const current = weather?.current;

  const hourlyForecast = getHourlyForecast(weather?.hourly);

  const locationName =
    selectedLocation?.name || "Selected Location";

  const locationDetails = [
    selectedLocation?.admin1,
    selectedLocation?.country,
  ]
    .filter(Boolean)
    .join(", ");

  // Weather metrics
  const weatherMetrics = [
    {
      label: "Humidity",
      value: formatValue(current?.humidity, "%"),
      icon: Droplets,
    },
    {
      label: "Visibility",
      value: formatValue(current?.visibility, " km"),
      icon: Eye,
    },
    {
      label: "Wind Speed",
      value: formatValue(current?.windSpeed, " km/h"),
      icon: Wind,
    },
    {
      label: "Feels Like",
      value: formatValue(current?.feelsLike, "°C"),
      icon: Thermometer,
    },
    {
      label: "Cloud Cover",
      value: formatValue(current?.cloudCover, "%"),
      icon: Cloud,
    },
    {
      label: "Dew Point",
      value: formatValue(current?.dewPoint, "°C"),
      icon: Droplets,
    },
  ];

  return (
    <div className="weather-page">

      {/* PAGE HEADER */}
      <div className="weather-page-header">
        <div>
          <p className="eyebrow">FOGGUARD AI / WEATHER</p>

          <h1>Weather Monitoring</h1>

          <p className="page-subtitle">
            Monitor weather conditions and environmental
            factors that may affect road visibility.
          </p>
        </div>
      </div>

      {/* DATA NOTICE */}
      <div className="weather-data-notice">
        <AlertCircle size={20} />

        <p>
          Weather information is retrieved from Open-Meteo.
          These are weather-model estimates, not measurements
          from physical roadside sensors.
        </p>
      </div>

      {/* SEARCH FORM */}
      <form
        className="weather-search-form"
        onSubmit={handleSearch}
      >
        <input
          type="text"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Enter city name (e.g. Coimbatore)"
          aria-label="Enter city name"
        />

        <button
          type="submit"
          disabled={loading || !city.trim()}
        >
          {loading ? (
            <LoaderCircle
              size={18}
              className="weather-spin"
            />
          ) : (
            <Search size={18} />
          )}

          {loading ? "Searching..." : "Search Weather"}
        </button>
      </form>

      {/* ERROR */}
      {error && (
        <div className="weather-error">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {/* LOCATION RESULTS */}
      {locations.length > 0 && (
        <div className="location-results-section">

          <div className="section-heading">
            <div>
              <h2>Select a Location</h2>
              <p className="page-subtitle">
                Choose the correct city from the results.
              </p>
            </div>
          </div>

          <div className="location-results">
            {locations.map((location) => (
              <button
                type="button"
                className="location-result"
                key={location.id}
                onClick={() => handleLocationSelect(location)}
                disabled={loading}
              >
                <MapPin size={20} />

                <div>
                  <strong>{location.name}</strong>

                  <p>
                    {[
                      location.admin1,
                      location.country,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="weather-loading">
          <LoaderCircle
            size={30}
            className="weather-spin"
          />

          <p>Fetching weather information...</p>
        </div>
      )}

      {/* EMPTY STATE */}
      {!weather && !loading && (
        <div className="weather-empty-state">
          <CloudSun size={48} />

          <div>
            <h2>Weather Information</h2>

            <p>
              Search for a city to view its current weather
              conditions and hourly forecast.
            </p>
          </div>
        </div>
      )}

      {/* CURRENT WEATHER */}
      {weather && current && (
        <>

          <section className="weather-current-card">

            <div className="weather-current-header">
              <div>
                <div className="weather-location">
                  <MapPin size={17} />
                  <span>{locationName}</span>
                </div>

                {locationDetails && (
                  <p className="page-subtitle">
                    {locationDetails}
                  </p>
                )}

                <h2>Current Weather</h2>
              </div>

              <button
                type="button"
                className="weather-reset-button"
                onClick={handleReset}
              >
                <RefreshCw size={17} />
                Change City
              </button>
            </div>

            <div className="weather-main-display">

              <CloudSun
                size={76}
                className="weather-main-icon"
              />

              <div>
                <div className="weather-temperature">
                  {formatValue(
                    current.temperature,
                    "°C"
                  )}
                </div>

                <p className="weather-description">
                  {getWeatherDescription(
                    current.weatherCode
                  )}
                </p>
              </div>

            </div>

            <p className="weather-description">
              Last updated:{" "}
              {current.time
                ? new Date(current.time).toLocaleString()
                : "Time unavailable"}
            </p>

          </section>

          {/* WEATHER METRICS */}
          <section>

            <div className="section-heading">
              <div>
                <h2>Weather Parameters</h2>

                <p className="page-subtitle">
                  Important environmental measurements.
                </p>
              </div>
            </div>

            <div className="weather-metrics-grid">

              {weatherMetrics.map((metric) => {
                const MetricIcon = metric.icon;

                return (
                  <div
                    className="weather-metric"
                    key={metric.label}
                  >
                    <div className="weather-metric-icon">
                      <MetricIcon size={22} />
                    </div>

                    <div>
                      <p className="weather-metric-label">
                        {metric.label}
                      </p>

                      <p className="weather-metric-value">
                        {metric.value}
                      </p>
                    </div>
                  </div>
                );
              })}

            </div>

          </section>

          {/* HOURLY FORECAST */}
          <section className="weather-hourly-card">

            <h2>
              <Clock size={21} />
              Hourly Forecast
            </h2>

            {hourlyForecast.length > 0 ? (

              <div className="weather-hourly-list">

                {hourlyForecast.map((hour, index) => (

                  <div
                    className="weather-hour-item"
                    key={`${hour.time || "hour"}-${index}`}
                  >

                    <p className="weather-hour-time">
                      {formatHour(hour.time)}
                    </p>

                    <CloudSun
                      size={25}
                      className="weather-main-icon"
                    />

                    <p className="weather-hour-temperature">
                      {formatValue(
                        hour.temperature ??
                        hour.temperature_2m,
                        "°C"
                      )}
                    </p>

                    <p className="weather-hour-time">
                      Visibility:{" "}
                      {formatValue(
                        hour.visibility,
                        " km"
                      )}
                    </p>

                  </div>

                ))}

              </div>

            ) : (

              <p className="page-subtitle">
                Hourly forecast is currently unavailable.
              </p>

            )}

          </section>

        </>
      )}

    </div>
  );
}

export default WeatherMonitoring;
