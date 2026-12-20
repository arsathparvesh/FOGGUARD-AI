
import { API_BASE_URL } from "../config";

// Get authentication token
function getAuthHeaders() {
  const token = sessionStorage.getItem("fogguardToken");

  if (!token) {
    throw new Error("Please login first. Authentication token required.");
  }

  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  };
}

// Search locations
export async function searchLocation(city) {
  if (!city || !city.trim()) {
    throw new Error("Please enter a location name.");
  }

  const params = new URLSearchParams({
    city: city.trim()
  });

  const response = await fetch(
    `${API_BASE_URL}/locations/search?${params}`,
    {
      headers: getAuthHeaders()
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to search location.");
  }

  return result.locations || [];
}

// Fetch weather
export async function getWeather(latitude, longitude) {
  const lat = Number(latitude);
  const lon = Number(longitude);

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 || lat > 90 ||
    lon < -180 || lon > 180
  ) {
    throw new Error("Invalid location coordinates.");
  }

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon)
  });

  const response = await fetch(
    `${API_BASE_URL}/weather?${params}`,
    {
      headers: getAuthHeaders()
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to fetch weather.");
  }

  return result.data;
}

// Fetch Tamil Nadu districts
export async function getDistricts() {
  const response = await fetch(
    `${API_BASE_URL}/locations/districts`,
    {
      headers: getAuthHeaders()
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Unable to fetch districts.");
  }

  return result.districts || [];
}
