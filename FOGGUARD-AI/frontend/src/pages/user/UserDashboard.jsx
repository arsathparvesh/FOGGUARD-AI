
import React, { useEffect, useState } from "react";

import {
  CloudFog,
  Cloud,
  Eye,
  Wind,
  Droplets,
  ShieldCheck,
  MapPin,
  Search,
  LoaderCircle
} from "lucide-react";

import "../../styles/Dashboard.css";
import { useWeather } from "../../hooks/useWeather";

// Calculate experimental weather-based fog risk
function calculateFogRisk(current) {
  if (
    !current ||
    current.visibility == null ||
    current.humidity == null ||
    current.temperature == null ||
    current.dewPoint == null ||
    current.windSpeed == null
  ) {
    return null;
  }

  const visibility = Number(current.visibility);
  const humidity = Number(current.humidity);
  const temperature = Number(current.temperature);
  const dewPoint = Number(current.dewPoint);
  const windSpeed = Number(current.windSpeed);

  const dewDifference = temperature - dewPoint;

  let score = 0;

  // Visibility assessment
  if (visibility < 1) {
    score += 50;
  } else if (visibility < 3) {
    score += 30;
  } else if (visibility < 5) {
    score += 15;
  }

  // Humidity assessment
  if (humidity >= 95) {
    score += 25;
  } else if (humidity >= 85) {
    score += 18;
  } else if (humidity >= 75) {
    score += 10;
  }

  // Temperature and dew point difference
  if (dewDifference <= 2) {
    score += 20;
  } else if (dewDifference <= 4) {
    score += 10;
  }

  // Wind speed assessment
  if (windSpeed <= 5) {
    score += 5;
  }

  let level = "Low";

  let recommendation =
    "Conditions appear relatively favorable. Continue checking official weather updates.";

  if (score >= 60) {
    level = "High";
    recommendation =
      "Potentially reduced visibility conditions. Follow official road safety guidance.";
  } else if (score >= 30) {
    level = "Moderate";
    recommendation =
      "Some weather conditions may support fog formation. Stay alert and check visibility before travelling.";
  }

  return {
    score,
    level,
    recommendation,
    dewDifference
  };
}

function UserDashboard() {
  const {
    weather,
    loading,
    error,
    searchCity,
    selectLocation
  } = useWeather();

  const [city, setCity] = useState("Coimbatore");
  const [locations, setLocations] = useState([]);
  const [searchError, setSearchError] = useState("");

  // Load default city
  useEffect(() => {
    const loadDefaultWeather = async () => {
      try {
        const results = await searchCity("Coimbatore");

        if (results.length > 0) {
          await selectLocation(results[0]);
        }
      } catch (err) {
        console.error("Default weather loading error:", err);
      }
    };

    loadDefaultWeather();
  }, [searchCity, selectLocation]);

  // Search city
  const handleSearch = async (event) => {
    event.preventDefault();

    setSearchError("");
    setLocations([]);

    if (!city.trim()) {
      setSearchError("Please enter a city name.");
      return;
    }

    try {
      const results = await searchCity(city.trim());

      if (!results || results.length === 0) {
        setSearchError("No locations found. Try another city.");
        return;
      }

      setLocations(results);
    } catch (err) {
      setSearchError(err.message || "Location search failed.");
    }
  };

  // Select location
  const handleSelectLocation = async (location) => {
    setLocations([]);
    setSearchError("");

    try {
      await selectLocation(location);
    } catch (err) {
      setSearchError(err.message || "Unable to load weather.");
    }
  };

  const current = weather?.current;

  // Automatically calculate risk whenever weather changes
  const risk = calculateFogRisk(current);

  return (
    <div className="dashboard-page">

      {/* DASHBOARD HEADER */}
      <header className="dashboard-header">
        <div>
          <p>WELCOME TO FOGGUARD AI</p>
          <h1>Weather & Road Safety Dashboard</h1>
          <span>
            Monitor weather conditions and understand fog-related risks.
          </span>
        </div>

        <div className="dashboard-location">
          <MapPin size={18} />
          <span>
            {weather?.location?.name || "Select Location"}, India
          </span>
        </div>
      </header>

      {/* MAIN BANNER */}
      <section className="dashboard-banner">
        <div>
          <p>SMART WEATHER MONITORING</p>
          <h2>Stay Aware. Travel Safer.</h2>
          <span>
            Check weather conditions and make informed travel decisions.
          </span>
        </div>

        <CloudFog size={85} />
      </section>

      {/* CITY SEARCH */}
      <section className="dashboard-search">
        <h2>Check Weather by Location</h2>

        <form onSubmit={handleSearch}>
          <input
            type="text"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder="Enter your city name..."
            aria-label="Enter city name"
          />

          <button type="submit" disabled={loading}>
            {loading ? (
              <LoaderCircle size={18} className="risk-spin" />
            ) : (
              <Search size={18} />
            )}
            Search Weather
          </button>
        </form>

        {searchError && (
          <p role="alert">{searchError}</p>
        )}

        {locations.length > 0 && (
          <div className="dashboard-location-results">
            <h3>Select your location</h3>

            {locations.map((location) => (
              <button
                key={location.id}
                type="button"
                disabled={loading}
                onClick={() => handleSelectLocation(location)}
              >
                <MapPin size={16} />
                {location.name}, {location.country}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* WEATHER OVERVIEW */}
      <h2 className="section-heading">
        Weather Overview
      </h2>

      {error && (
        <p role="alert">
          Unable to load weather: {error}
        </p>
      )}

      <section className="dashboard-cards">

        <div className="dashboard-card">
          <Cloud size={30} />
          <p>Weather</p>
          <h3>
            {loading
              ? "Loading..."
              : current
                ? `${current.condition} · ${current.temperature}°C`
                : "Data unavailable"}
          </h3>
        </div>

        <div className="dashboard-card">
          <Eye size={30} />
          <p>Visibility</p>
          <h3>
            {loading
              ? "Loading..."
              : current?.visibility != null
                ? `${current.visibility} km`
                : "Data unavailable"}
          </h3>
        </div>

        <div className="dashboard-card">
          <Droplets size={30} />
          <p>Humidity</p>
          <h3>
            {loading
              ? "Loading..."
              : current?.humidity != null
                ? `${current.humidity}%`
                : "Data unavailable"}
          </h3>
        </div>

        <div className="dashboard-card">
          <Wind size={30} />
          <p>Wind Speed</p>
          <h3>
            {loading
              ? "Loading..."
              : current?.windSpeed != null
                ? `${current.windSpeed} km/h`
                : "Data unavailable"}
          </h3>
        </div>

      </section>

      {/* AUTOMATIC SAFETY STATUS */}
      <h2 className="section-heading">
        Safety Status
      </h2>

      <section className="dashboard-safety-card">
        <ShieldCheck size={35} />

        <div>
          {loading ? (
            <>
              <h3>Calculating weather risk...</h3>
              <p>Please wait while weather data is loading.</p>
            </>
          ) : risk ? (
            <>
              <h3>{risk.level} Weather Risk</h3>

              <p>
                Risk Assessment Score: {risk.score}/100
              </p>

              <p>{risk.recommendation}</p>
            </>
          ) : (
            <>
              <h3>Weather Risk Unavailable</h3>
              <p>
                Required weather measurements are not available
                to calculate the risk estimate.
              </p>
            </>
          )}
        </div>
      </section>

      {/* DATA SOURCE */}
      <p className="weather-source-note">
        Weather information is provided by Open-Meteo model data.
        Fog risk is an experimental rule-based estimate, not a
        certified prediction or actual roadside sensor reading.
        Always follow official weather and road safety advisories.
      </p>

    </div>
  );
}

export default UserDashboard;
