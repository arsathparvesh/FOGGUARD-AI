
import { useState, useEffect, useRef } from "react";

import {
  MapPin,
  Navigation,
  Search,
  ShieldCheck,
  AlertTriangle,
  Route,
  CloudFog,
  Clock,
  Map,
  LoaderCircle,
  Thermometer,
  Droplets,
  Eye,
  Wind,
} from "lucide-react";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { calculateRoute } from "../../services/routeService";

import {
  getRouteWeather,
  assessRouteFogRisk,
} from "../../services/routeWeatherService";

import "../../styles/RouteSafety.css";

// ======================================
// CUSTOM MAP MARKERS
// ======================================

function createMarkerIcon(type) {
  return L.divIcon({
    className: "fogguard-map-marker-wrapper",
    html: `<div class="fogguard-map-marker ${type}"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -12],
  });
}

const startIcon = createMarkerIcon("start");
const destinationIcon = createMarkerIcon("destination");

function getRiskMarkerIcon(weather) {
  if (!weather) {
    return createMarkerIcon("checkpoint");
  }

  const risk = assessRouteFogRisk(weather);

  return createMarkerIcon(
    `risk-${risk.level.toLowerCase()}`
  );
}

// ======================================
// INTERACTIVE ROUTE MAP
// ======================================

function RouteMap({ weatherPoints }) {
  const mapElementRef = useRef(null);

  useEffect(() => {
    const container = mapElementRef.current;

    if (!container || !weatherPoints.length) {
      return;
    }

    const validPoints = weatherPoints.filter((point) =>
      Number.isFinite(Number(point.latitude)) &&
      Number.isFinite(Number(point.longitude)) &&
      point.latitude != null &&
      point.longitude != null
    );

    if (!validPoints.length) {
      return;
    }

    const map = L.map(container, {
      scrollWheelZoom: true,
    });

    L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }
    ).addTo(map);

    const positions = validPoints.map((point) => [
      Number(point.latitude),
      Number(point.longitude),
    ]);

    if (positions.length > 1) {
      L.polyline(positions, {
        color: "#1677e8",
        weight: 4,
        opacity: 0.85,
        dashArray: "8 8",
      }).addTo(map);

      map.fitBounds(positions, {
        padding: [40, 40],
      });
    } else {
      map.setView(positions[0], 12);
    }

    const escapeHtml = (value) =>
      String(value ?? "").replace(
        /[&<>"']/g,
        (character) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;",
          })[character]
      );

    validPoints.forEach((point, index) => {
      const isStart = index === 0;
      const isDestination =
        index === validPoints.length - 1;

      const icon = isStart
        ? startIcon
        : isDestination
        ? destinationIcon
        : getRiskMarkerIcon(point.weather);

      const marker = L.marker(positions[index], {
        icon,
      }).addTo(map);

      const risk = point.weather
        ? assessRouteFogRisk(point.weather)
        : null;

      const popupContent = `
        <strong>${escapeHtml(
          point.label || point.name
        )}</strong>
        <br />
        ${escapeHtml(point.name)}
        <br />
        ${
          point.weather
            ? `
              Visibility:
              ${Number(point.weather.visibility).toFixed(2)} km
              <br />
              Risk:
              ${escapeHtml(risk.level)}
              (${escapeHtml(risk.score)}/100)
            `
            : "Weather unavailable"
        }
      `;

      marker.bindPopup(popupContent);
    });

    return () => {
      map.remove();
    };
  }, [weatherPoints]);

  const hasValidPoints = weatherPoints.some(
    (point) =>
      point.latitude != null &&
      point.longitude != null &&
      Number.isFinite(Number(point.latitude)) &&
      Number.isFinite(Number(point.longitude))
  );

  if (!hasValidPoints) {
    return <p>Route coordinates are unavailable.</p>;
  }

  return (
    <div
      ref={mapElementRef}
      style={{
        height: "430px",
        width: "100%",
        borderRadius: "16px",
        overflow: "hidden",
      }}
    />
  );
}

// ======================================
// SAFE WEATHER VALIDATION
// ======================================

function isValidWeather(weather) {
  if (!weather) return false;

  return [
    weather.visibility,
    weather.humidity,
    weather.temperature,
    weather.dewPoint,
    weather.windSpeed,
  ].every(
    (value) =>
      value !== null &&
      value !== undefined &&
      Number.isFinite(Number(value))
  );
}

// ======================================
// ROUTE RISK SUMMARY
// ======================================

function getRouteSummary(weatherPoints) {
  const validPoints = weatherPoints.filter(
    (point) => isValidWeather(point.weather)
  );

  if (validPoints.length === 0) {
    return null;
  }

  const assessedPoints = validPoints.map((point) => {
    const weather = {
      ...point.weather,
      visibility: Number(point.weather.visibility),
      humidity: Number(point.weather.humidity),
      temperature: Number(point.weather.temperature),
      dewPoint: Number(point.weather.dewPoint),
      windSpeed: Number(point.weather.windSpeed),
    };

    const risk = assessRouteFogRisk(weather);

    return {
      ...point,
      risk: {
        score: Number(risk.score),
        level: risk.level,
      },
    };
  });

  const averageScore = Math.round(
    assessedPoints.reduce(
      (total, point) => total + point.risk.score,
      0
    ) / assessedPoints.length
  );

  const highestRisk = assessedPoints.reduce(
    (highest, point) =>
      point.risk.score > highest.risk.score
        ? point
        : highest,
    assessedPoints[0]
  );

  const lowestVisibility = validPoints.reduce(
    (lowest, point) =>
      Number(point.weather.visibility) <
      Number(lowest.weather.visibility)
        ? point
        : lowest,
    validPoints[0]
  );

  let level = "Low";

  let recommendation =
    "Current model estimates indicate relatively low fog risk at the checked locations. Continue checking official weather and traffic updates.";

  if (averageScore >= 60) {
    level = "High";

    recommendation =
      "The checked locations show elevated fog-risk indicators. Check official weather and road advisories before making travel decisions.";
  } else if (averageScore >= 30) {
    level = "Moderate";

    recommendation =
      "Some fog-risk indicators are present. Check updated visibility information and official travel advisories.";
  }

  return {
    averageScore,
    level,
    highestRisk,
    lowestVisibility,
    recommendation,
    checkedCount: validPoints.length,
  };
}

// ======================================
// MAIN ROUTE SAFETY COMPONENT
// ======================================

export default function RouteSafety() {
  const [start, setStart] = useState("");
  const [destination, setDestination] = useState("");

  const [route, setRoute] = useState(null);
  const [weatherPoints, setWeatherPoints] = useState([]);

  const [error, setError] = useState("");
  const [weatherError, setWeatherError] = useState("");

  const [loading, setLoading] = useState(false);

  // ======================================
  // HANDLE ROUTE SEARCH
  // ======================================

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setWeatherError("");
    setRoute(null);
    setWeatherPoints([]);

    if (!start.trim() || !destination.trim()) {
      setError(
        "Please enter both starting point and destination."
      );
      return;
    }

    if (
      start.trim().toLowerCase() ===
      destination.trim().toLowerCase()
    ) {
      setError(
        "Starting location and destination must be different."
      );
      return;
    }

    setLoading(true);

    try {
      const result = await calculateRoute(
        start.trim(),
        destination.trim()
      );

      if (
        !result ||
        !result.start ||
        !result.destination
      ) {
        throw new Error(
          "Invalid route information received."
        );
      }

      setRoute(result);

      const locations = [
        {
          ...result.start,
          label: "Starting Point",
        },

        ...(result.checkpoints || []).map((point) => ({
          ...point,
          label: `Route Checkpoint ${point.percentage}%`,
        })),

        {
          ...result.destination,
          label: "Destination",
        },
      ];

      const results = await Promise.allSettled(
        locations.map((location) =>
          getRouteWeather(
            Number(location.latitude),
            Number(location.longitude)
          )
        )
      );

      const combinedResults = locations.map(
        (location, index) => ({
          ...location,
          weather:
            results[index].status === "fulfilled"
              ? results[index].value
              : null,
        })
      );

      setWeatherPoints(combinedResults);

      const failedCount = combinedResults.filter(
        (point) => !isValidWeather(point.weather)
      ).length;

      if (failedCount > 0) {
        setWeatherError(
          `Weather data unavailable for ${failedCount} location(s). Other available results are displayed.`
        );
      }
    } catch (err) {
      console.error("Route calculation error:", err);

      setRoute(null);
      setWeatherPoints([]);

      setError(
        err.message || "Unable to calculate the route."
      );
    } finally {
      setLoading(false);
    }
  }

  // ======================================
  // WEATHER CARD
  // ======================================

  function WeatherCard({ point }) {
    const weather = point.weather;

    if (!isValidWeather(weather)) {
      return (
        <div className="route-weather-card">
          <p className="eyebrow">{point.label}</p>
          <h3>{point.name}</h3>
          <p>Weather information unavailable.</p>
        </div>
      );
    }

    const risk = assessRouteFogRisk(weather);

    return (
      <div className="route-weather-card">
        <div className="route-weather-heading">
          <div>
            <p className="eyebrow">{point.label}</p>
            <h3>{point.name}</h3>
          </div>

          <span
            className={`route-risk-badge ${risk.level.toLowerCase()}`}
          >
            {risk.level} Risk
          </span>
        </div>

        <div className="route-weather-score">
          <CloudFog size={22} />

          <div>
            <strong>{risk.score}/100</strong>
            <small>Experimental fog-risk score</small>
          </div>
        </div>

        <div className="route-weather-metrics">
          <div>
            <Thermometer size={19} />
            <span>Temperature</span>
            <strong>{weather.temperature} °C</strong>
          </div>

          <div>
            <Droplets size={19} />
            <span>Humidity</span>
            <strong>{weather.humidity}%</strong>
          </div>

          <div>
            <Eye size={19} />
            <span>Visibility</span>
            <strong>
              {Number(weather.visibility).toFixed(2)} km
            </strong>
          </div>

          <div>
            <Wind size={19} />
            <span>Wind Speed</span>
            <strong>{weather.windSpeed} km/h</strong>
          </div>
        </div>

        <p className="route-weather-time">
          Weather time: {weather.time} ({weather.timezone})
        </p>
      </div>
    );
  }

  // ======================================
  // MAIN UI
  // ======================================

  return (
    <div className="route-page">
      <div>
        <p className="eyebrow">
          SMART JOURNEY PLANNING
        </p>

        <h1>Route Safety</h1>

        <p className="page-subtitle">
          Explore driving routes and weather-based fog-risk estimates.
        </p>
      </div>

      <div className="route-notice">
        <AlertTriangle size={20} />

        <span>
          Route distance and duration are estimates.
          Weather data represents selected points along the route,
          not every location on the road. Always follow official
          traffic advisories.
        </span>
      </div>

      {/* ROUTE SEARCH */}

      <section className="route-search-card">
        <div className="route-card-heading">
          <div className="route-icon">
            <Navigation size={24} />
          </div>

          <div>
            <h2>Plan Your Journey</h2>
            <p>
              Enter your starting point and destination.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="route-input-group">
            <label htmlFor="route-start">
              Starting Location
            </label>

            <div className="route-input">
              <MapPin size={19} />

              <input
                id="route-start"
                value={start}
                onChange={(event) =>
                  setStart(event.target.value)
                }
                placeholder="Example: Coimbatore"
                disabled={loading}
              />
            </div>
          </div>

          <div className="route-input-group">
            <label htmlFor="route-destination">
              Destination
            </label>

            <div className="route-input">
              <Navigation size={19} />

              <input
                id="route-destination"
                value={destination}
                onChange={(event) =>
                  setDestination(event.target.value)
                }
                placeholder="Example: Erode"
                disabled={loading}
              />
            </div>
          </div>

          <button
            className="route-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle size={18} />
                Checking Route & Weather...
              </>
            ) : (
              <>
                <Search size={18} />
                Check Route
              </>
            )}
          </button>
        </form>

        {error && (
          <div
            className="route-message route-error"
            role="alert"
          >
            <AlertTriangle size={18} />
            {error}
          </div>
        )}
      </section>

      {/* ROUTE RESULTS */}

      {route && (
        <>
          <section className="route-result-card">
            <div className="route-result-heading">
              <div>
                <p className="eyebrow">
                  ROUTE CALCULATION RESULT
                </p>

                <h2>Your Journey Details</h2>
              </div>

              <div className="route-result-icon">
                <Route size={25} />
              </div>
            </div>

            <div className="route-location-details">
              <div>
                <span className="route-point-dot start-dot"></span>

                <div>
                  <small>STARTING POINT</small>
                  <h3>{route.start.name}</h3>
                  <p>
                    {route.start.region}, {route.start.country}
                  </p>
                </div>
              </div>

              <div className="route-connector"></div>

              <div>
                <span className="route-point-dot destination-dot"></span>

                <div>
                  <small>DESTINATION</small>
                  <h3>{route.destination.name}</h3>
                  <p>
                    {route.destination.region},{" "}
                    {route.destination.country}
                  </p>
                </div>
              </div>
            </div>

            <div className="route-result-grid">
              <div className="route-result-metric">
                <div>
                  <Map size={21} />
                </div>

                <p>Route Distance</p>
                <h2>{route.distanceKm} km</h2>
              </div>

              <div className="route-result-metric">
                <div>
                  <Clock size={21} />
                </div>

                <p>Estimated Duration</p>

                <h2>
                  {Math.floor(route.durationMinutes / 60)} hr{" "}
                  {Math.round(route.durationMinutes % 60)} min
                </h2>
              </div>
            </div>

            <p className="route-source">
              Route data source: {route.source}
            </p>

            <p className="route-disclaimer">
              This is an estimated driving route, not a live
              navigation service. Travel time may differ from
              actual conditions.
            </p>
          </section>

          {/* INTERACTIVE MAP */}

          {weatherPoints.length > 0 && (
            <section className="route-map-section">
              <div className="route-weather-section-heading">
                <p className="eyebrow">
                  ROUTE VISUALIZATION
                </p>

                <h2>Interactive Route Map</h2>

                <p>
                  Explore the start, intermediate checkpoints
                  and destination.
                </p>
              </div>

              <div className="route-map-container">
                <RouteMap weatherPoints={weatherPoints} />
              </div>

              <div className="route-map-legend">
                <span>
                  <i className="legend-start"></i> Start
                </span>

                <span>
                  <i className="legend-low"></i> Low Risk
                </span>

                <span>
                  <i className="legend-moderate"></i> Moderate Risk
                </span>

                <span>
                  <i className="legend-high"></i> High Risk
                </span>

                <span>
                  <i className="legend-destination"></i> Destination
                </span>
              </div>

              <p className="route-disclaimer">
                The dashed line connects selected checkpoints
                schematically. It is not the actual road geometry
                or a turn-by-turn navigation path.
              </p>
            </section>
          )}

          {/* WEATHER ANALYSIS */}

          <section className="route-weather-section">
            <div className="route-weather-section-heading">
              <p className="eyebrow">
                WEATHER INTELLIGENCE
              </p>

              <h2>Route-wise Weather Analysis</h2>

              <p>
                Weather-model information at the start, intermediate
                checkpoints and destination.
              </p>
            </div>

            {weatherError && (
              <div
                className="route-message route-error"
                role="alert"
              >
                <AlertTriangle size={18} />
                {weatherError}
              </div>
            )}

            <div className="route-weather-grid">
              {weatherPoints.map((point, index) => (
                <WeatherCard
                  key={`${point.label}-${index}`}
                  point={point}
                />
              ))}
            </div>

            {/* ROUTE SUMMARY */}

            {(() => {
              const summary =
                getRouteSummary(weatherPoints);

              if (!summary) {
                return (
                  <div className="route-summary-card">
                    <h2>Overall Route Risk Summary</h2>
                    <p>
                      Weather data is not available to calculate
                      the route summary yet.
                    </p>
                  </div>
                );
              }

              return (
                <div className="route-summary-card">
                  <div className="route-summary-heading">
                    <div>
                      <p className="eyebrow">
                        ROUTE INTELLIGENCE
                      </p>

                      <h2>
                        Overall Route Risk Summary
                      </h2>
                    </div>

                    <div className="route-summary-icon">
                      <ShieldCheck size={25} />
                    </div>
                  </div>

                  <div className="route-summary-score">
                    <div>
                      <span>Average Risk Score</span>
                      <h2>
                        {summary.averageScore}/100
                      </h2>
                    </div>

                    <span
                      className={`route-risk-badge ${summary.level.toLowerCase()}`}
                    >
                      {summary.level} Risk
                    </span>
                  </div>

                  <div className="route-summary-details">
                    <div>
                      <p>Highest-risk checkpoint</p>
                      <h3>
                        {summary.highestRisk.name}
                      </h3>
                      <strong>
                        {summary.highestRisk.risk.score}/100
                      </strong>
                    </div>

                    <div>
                      <p>Lowest visibility</p>
                      <h3>
                        {summary.lowestVisibility.name}
                      </h3>
                      <strong>
                        {Number(
                          summary.lowestVisibility.weather.visibility
                        ).toFixed(2)} km
                      </strong>
                    </div>

                    <div>
                      <p>Locations successfully checked</p>
                      <h3>
                        {summary.checkedCount} / {weatherPoints.length}
                      </h3>
                      <strong>Weather data points</strong>
                    </div>
                  </div>

                  <div className="route-summary-recommendation">
                    <ShieldCheck size={21} />

                    <div>
                      <strong>
                        Safety Recommendation
                      </strong>

                      <p>{summary.recommendation}</p>
                    </div>
                  </div>

                  <p className="route-disclaimer">
                    The average score is calculated from available
                    checkpoint scores. It is an experimental
                    indicator, not a certified route-wide safety rating.
                  </p>
                </div>
              );
            })()}

            <p className="route-disclaimer">
              Checkpoints are approximate positions selected from
              the returned road geometry. Weather is model-based,
              not measured by roadside sensors. These estimates are
              not certified warnings or trained AI predictions.
              Conditions between checkpoints may differ.
            </p>
          </section>
        </>
      )}

      {/* FEATURE CARDS */}

      <div className="route-feature-grid">
        <div className="route-feature-card">
          <div>
            <Route size={24} />
          </div>

          <h3>Route Information</h3>

          <p>
            Driving distance and estimated duration from a routing service.
          </p>
        </div>

        <div className="route-feature-card">
          <div>
            <CloudFog size={24} />
          </div>

          <h3>Weather Intelligence</h3>

          <p>
            Weather-based visibility and experimental fog-risk estimates.
          </p>
        </div>

        <div className="route-feature-card">
          <div>
            <ShieldCheck size={24} />
          </div>

          <h3>Safety Guidance</h3>

          <p>
            Check official weather and traffic advisories before travelling.
          </p>
        </div>
      </div>
    </div>
  );
}
