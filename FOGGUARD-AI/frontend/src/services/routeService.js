
const GEOCODING_URL =
  "https://geocoding-api.open-meteo.com/v1/search";

const PHOTON_URL =
  "https://photon.komoot.io/api/";

const ROUTING_URL =
  "https://router.project-osrm.org/route/v1/driving";

const TARGET_STATE = "tamil nadu";

// ======================================
// TEXT NORMALIZATION
// ======================================

function normalizeText(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

// ======================================
// CHECK TAMIL NADU LOCATION
// ======================================

function isTamilNaduLocation(location) {
  return (
    normalizeText(location.country_code) === "in" &&
    normalizeText(location.admin1) === TARGET_STATE &&
    Number.isFinite(Number(location.latitude)) &&
    Number.isFinite(Number(location.longitude))
  );
}

// ======================================
// OPEN-METEO GEOCODING
// ======================================

async function searchOpenMeteo(place) {
  const params = new URLSearchParams({
    name: place,
    count: "100",
    language: "en",
    format: "json",
    countryCode: "IN",
  });

  const response = await fetch(
    `${GEOCODING_URL}?${params}`
  );

  if (!response.ok) {
    throw new Error("Open-Meteo search failed.");
  }

  const data = await response.json();

  return (data.results || [])
    .filter(isTamilNaduLocation)
    .map((location) => ({
      name: location.name,
      latitude: Number(location.latitude),
      longitude: Number(location.longitude),
      region: location.admin1 || "Tamil Nadu",
      country: location.country || "India",
    }));
}

// ======================================
// PHOTON FALLBACK GEOCODING
// ======================================

async function searchPhoton(place) {
  const params = new URLSearchParams({
    q: `${place}, Tamil Nadu, India`,
    limit: "20",
    lat: "11.1271",
    lon: "78.6569",
  });

  const response = await fetch(
    `${PHOTON_URL}?${params}`
  );

  if (!response.ok) {
    throw new Error("Photon search failed.");
  }

  const data = await response.json();

  return (data.features || [])
    .filter((feature) => {
      const properties = feature.properties || {};

      return (
        normalizeText(properties.state) === TARGET_STATE &&
        normalizeText(properties.country) === "india"
      );
    })
    .map((feature) => {
      const properties = feature.properties || {};

      const coordinates = feature.geometry?.coordinates;

      if (!coordinates || coordinates.length < 2) {
        return null;
      }

      const [longitude, latitude] = coordinates;

      return {
        name:
          properties.name ||
          properties.city ||
          properties.town ||
          properties.village ||
          place,

        latitude: Number(latitude),
        longitude: Number(longitude),

        region: properties.state || "Tamil Nadu",
        country: properties.country || "India",
      };
    })
    .filter(
      (location) =>
        location &&
        Number.isFinite(location.latitude) &&
        Number.isFinite(location.longitude)
    );
}

// ======================================
// FIND LOCATION
// ======================================

async function findCoordinates(place) {
  const searchName = place.trim();

  if (searchName.length < 2) {
    throw new Error(
      "Please enter at least 2 characters."
    );
  }

  let locations = [];

  // First provider
  try {
    locations = await searchOpenMeteo(searchName);
  } catch (error) {
    console.warn("Open-Meteo error:", error);
  }

  // Second provider if first has no result
  if (locations.length === 0) {
    try {
      locations = await searchPhoton(searchName);
    } catch (error) {
      console.warn("Photon error:", error);
    }
  }

  if (locations.length === 0) {
    throw new Error(
      `Location "${searchName}" was not found in Tamil Nadu. Check spelling or try a nearby town.`
    );
  }

  // Prefer exact name
  const exactMatch = locations.find(
    (location) =>
      normalizeText(location.name) ===
      normalizeText(searchName)
  );

  return exactMatch || locations[0];
}

// ======================================
// DISTANCE CALCULATION
// ======================================

function calculateDistance(point1, point2) {
  const toRadians = (degrees) =>
    (degrees * Math.PI) / 180;

  const earthRadius = 6371;

  const lat1 = toRadians(point1[1]);
  const lat2 = toRadians(point2[1]);

  const latDifference = toRadians(
    point2[1] - point1[1]
  );

  const lonDifference = toRadians(
    point2[0] - point1[0]
  );

  const a =
    Math.sin(latDifference / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(lonDifference / 2) ** 2;

  return (
    2 *
    earthRadius *
    Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a)
    )
  );
}

// ======================================
// ROUTE CHECKPOINTS
// ======================================

function getIntermediatePoints(coordinates) {
  if (!coordinates || coordinates.length < 2) {
    return [];
  }

  const distances = [0];

  let totalDistance = 0;

  for (let i = 1; i < coordinates.length; i++) {
    totalDistance += calculateDistance(
      coordinates[i - 1],
      coordinates[i]
    );

    distances.push(totalDistance);
  }

  if (totalDistance === 0) {
    return [];
  }

  const percentages = [0.25, 0.5, 0.75];

  return percentages.map((percentage, index) => {
    const targetDistance =
      totalDistance * percentage;

    let nearestIndex = 0;

    let smallestDifference = Infinity;

    distances.forEach((distance, pointIndex) => {
      const difference = Math.abs(
        distance - targetDistance
      );

      if (difference < smallestDifference) {
        smallestDifference = difference;
        nearestIndex = pointIndex;
      }
    });

    const [longitude, latitude] =
      coordinates[nearestIndex];

    return {
      name: `Route Checkpoint ${index + 1}`,
      percentage: percentage * 100,
      latitude,
      longitude,
    };
  });
}

// ======================================
// MAIN ROUTE CALCULATION
// ======================================

export async function calculateRoute(
  start,
  destination
) {
  if (
    typeof start !== "string" ||
    typeof destination !== "string" ||
    !start.trim() ||
    !destination.trim()
  ) {
    throw new Error(
      "Please enter both starting point and destination."
    );
  }

  if (
    normalizeText(start) ===
    normalizeText(destination)
  ) {
    throw new Error(
      "Starting point and destination must be different."
    );
  }

  // Search both Tamil Nadu locations
  const [startLocation, destinationLocation] =
    await Promise.all([
      findCoordinates(start),
      findCoordinates(destination),
    ]);

  // OSRM routing coordinates
  const coordinates = [
    `${startLocation.longitude},${startLocation.latitude}`,
    `${destinationLocation.longitude},${destinationLocation.latitude}`,
  ].join(";");

  const routeUrl =
    `${ROUTING_URL}/${coordinates}` +
    "?overview=full&steps=false&geometries=geojson";

  const response = await fetch(routeUrl);

  if (!response.ok) {
    throw new Error(
      "Route service is unavailable. Please try again."
    );
  }

  const data = await response.json();

  if (
    data.code !== "Ok" ||
    !data.routes ||
    data.routes.length === 0
  ) {
    throw new Error(
      "No driving route was found between these locations."
    );
  }

  const route = data.routes[0];

  const routeCoordinates =
    route.geometry?.coordinates || [];

  const checkpoints =
    getIntermediatePoints(routeCoordinates);

  return {
    start: startLocation,

    destination: destinationLocation,

    distanceKm: Number(
      (route.distance / 1000).toFixed(2)
    ),

    durationMinutes: Math.round(
      route.duration / 60
    ),

    source: "OpenStreetMap / OSRM",

    checkpoints,
  };
}
