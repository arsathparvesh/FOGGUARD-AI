import { useState, useCallback } from "react";

import {
  searchLocation,
  getWeather,
} from "../services/weatherService";

export function useWeather() {
  // Store searched locations
  const [locations, setLocations] = useState([]);

  // Store selected city
  const [selectedLocation, setSelectedLocation] = useState(null);

  // Store weather information
  const [weather, setWeather] = useState(null);

  // Loading state
  const [loading, setLoading] = useState(false);

  // Error message
  const [error, setError] = useState("");

  // Search city
  const searchCity = useCallback(async (city) => {
    if (!city || !city.trim()) {
      setError("Please enter a city name.");
      setLocations([]);
      return [];
    }

    setLoading(true);
    setError("");
    setLocations([]);

    try {
      const results = await searchLocation(city.trim());

      if (!Array.isArray(results) || results.length === 0) {
        setError("No locations found. Try another city.");
        return [];
      }

      setLocations(results);

      return results;
    } catch (err) {
      console.error("Location search failed:", err);

      setError(
        err.message || "Unable to search for this location."
      );

      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Select city and fetch weather
  const selectLocation = useCallback(async (location) => {
    if (
      !location ||
      !Number.isFinite(Number(location.latitude)) ||
      !Number.isFinite(Number(location.longitude))
    ) {
      setError("Invalid location selected.");
      return null;
    }

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      setSelectedLocation(location);

      const weatherData = await getWeather(
        Number(location.latitude),
        Number(location.longitude)
      );

      if (!weatherData) {
        throw new Error("Weather information is unavailable.");
      }

      setWeather(weatherData);

      return weatherData;
    } catch (err) {
      console.error("Weather fetching failed:", err);

      setError(
        err.message || "Unable to fetch weather information."
      );

      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Reset weather information
  const resetWeather = useCallback(() => {
    setLocations([]);
    setSelectedLocation(null);
    setWeather(null);
    setError("");
    setLoading(false);
  }, []);

  // Return all values and functions
  return {
    locations,
    selectedLocation,
    weather,
    loading,
    error,
    searchCity,
    selectLocation,
    resetWeather,
  };
}

export default useWeather;
