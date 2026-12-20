
import { useState } from "react";

import {
  Search,
  CloudFog,
  Eye,
  Droplets,
  Thermometer,
  AlertTriangle,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import useWeather from "../../hooks/useWeather";
import "../../styles/RiskChecker.css";

// ======================================
// FOG RISK ASSESSMENT FUNCTION
// ======================================

function assessFogRisk(weather) {
  const current = weather.current;

  // Visibility is already converted to kilometres
  // inside weatherService.js
  const visibilityKm = current.visibility;

  const humidity = current.humidity;

  const dewDifference =
    current.temperature - current.dewPoint;

  let score = 0;

  // Visibility assessment
  if (visibilityKm < 1) {
    score += 50;
  } else if (visibilityKm < 3) {
    score += 30;
  } else if (visibilityKm < 5) {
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

  // Low wind speed
  if (current.windSpeed <= 5) {
    score += 5;
  }

  // Determine risk level
  let level = "Low";

  let recommendation =
    "Visibility conditions appear relatively favorable. Continue checking official weather and road updates.";

  if (score >= 60) {
    level = "High";

    recommendation =
      "Potentially reduced visibility. Consider delaying non-essential travel and follow official road safety guidance.";
  } else if (score >= 30) {
    level = "Moderate";

    recommendation =
      "Some conditions may support fog formation. Stay alert and check local visibility updates before travelling.";
  }

  return {
    score: Math.min(score, 100),
    level,
    recommendation,
    visibilityKm,
    humidity,
    dewDifference,
  };
}

// ======================================
// MAIN RISK CHECKER COMPONENT
// ======================================

function RiskChecker() {
  const [city, setCity] = useState("Coimbatore");

  const [assessment, setAssessment] = useState(null);

  const [locationName, setLocationName] = useState("");

  const {
    locations,
    loading,
    error,
    searchCity,
    selectLocation,
  } = useWeather();

  // Search city
  async function handleSearch(event) {
    event.preventDefault();

    setAssessment(null);
    setLocationName("");

    await searchCity(city);
  }

  // Select location and calculate risk
  async function handleSelect(location) {
    const weather = await selectLocation(location);

    if (weather?.current) {
      setLocationName(
        `${location.name}, ${location.country}`
      );

      const result = assessFogRisk(weather);

      setAssessment(result);
    } else {
      setAssessment(null);
    }
  }

  // ======================================
  // UI
  // ======================================

  return (
    <div className="risk-page">

      {/* PAGE HEADER */}

      <div>
        <p className="eyebrow">
          WEATHER-BASED ANALYSIS
        </p>

        <h1>Fog Risk Checker</h1>

        <p className="page-subtitle">
          Assess potential fog risk using live weather-model data.
        </p>
      </div>

      {/* DISCLAIMER */}

      <div className="risk-notice">
        <AlertTriangle size={20} />

        <span>
          This is an experimental rule-based estimate,
          not a certified road-condition warning or
          trained AI prediction.
        </span>
      </div>

      {/* CITY SEARCH */}

      <form
        className="risk-search"
        onSubmit={handleSearch}
      >
        <input
          type="text"
          value={city}
          onChange={(event) =>
            setCity(event.target.value)
          }
          placeholder="Enter city name"
          aria-label="City name"
        />

        <button
          type="submit"
          disabled={loading}
        >
          {loading ? (
            <LoaderCircle
              className="risk-spin"
              size={18}
            />
          ) : (
            <Search size={18} />
          )}

          Check Risk
        </button>
      </form>

      {/* ERROR MESSAGE */}

      {error && (
        <p className="risk-error">
          {error}
        </p>
      )}

      {/* LOCATION RESULTS */}

      {locations.length > 0 && !assessment && (
        <div className="risk-locations">

          <h3>Select a Location</h3>

          {locations.map((location) => (
            <button
              key={location.id}
              type="button"
              onClick={() =>
                handleSelect(location)
              }
              disabled={loading}
            >
              {location.name}, {location.country}
            </button>
          ))}

        </div>
      )}

      {/* LOADING */}

      {loading && (
        <div className="risk-loading">
          <LoaderCircle
            className="risk-spin"
            size={28}
          />

          <span>
            Analyzing weather conditions...
          </span>
        </div>
      )}

      {/* RISK RESULT */}

      {assessment && !loading && (
        <>

          <section
            className={`risk-result ${assessment.level.toLowerCase()}`}
          >

            <div className="risk-result-heading">

              <CloudFog size={38} />

              <div>
                <p>Estimated Fog Risk</p>

                <h2>
                  {assessment.level} Risk
                </h2>

                <span>
                  {locationName}
                </span>
              </div>

            </div>

            {/* SCORE */}

            <div className="risk-score">

              <strong>
                {assessment.score}
              </strong>

              <span>
                / 100 assessment score
              </span>

            </div>

            {/* PROGRESS BAR */}

            <div className="risk-progress">
              <div
                style={{
                  width: `${assessment.score}%`,
                }}
              />
            </div>

            {/* RECOMMENDATION */}

            <p className="risk-recommendation">

              <ShieldCheck size={21} />

              {assessment.recommendation}

            </p>

          </section>

          {/* WEATHER METRICS */}

          <div className="risk-metrics">

            <div>
              <Eye size={23} />

              <span>Visibility</span>

              <strong>
                {assessment.visibilityKm != null
                  ? `${assessment.visibilityKm.toFixed(1)} km`
                  : "Unavailable"}
              </strong>
            </div>

            <div>
              <Droplets size={23} />

              <span>Humidity</span>

              <strong>
                {assessment.humidity != null
                  ? `${assessment.humidity}%`
                  : "Unavailable"}
              </strong>
            </div>

            <div>
              <Thermometer size={23} />

              <span>
                Temperature–Dew Point
              </span>

              <strong>
                {assessment.dewDifference != null
                  ? `${assessment.dewDifference.toFixed(1)}°C`
                  : "Unavailable"}
              </strong>
            </div>

          </div>

          {/* DISCLAIMER */}

          <p className="risk-disclaimer">
            Assessment uses weather-model estimates
            for the selected location. Actual roadside
            visibility can differ. Always follow official
            local alerts and traffic instructions.
          </p>

        </>
      )}

    </div>
  );
}

// ======================================
// DEFAULT EXPORT
// ======================================

export default RiskChecker;
