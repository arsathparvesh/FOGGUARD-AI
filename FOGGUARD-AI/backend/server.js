
const express = require("express");
const cors = require("cors");
require("dotenv").config();

// ======================================
// IMPORT API ROUTES
// ======================================

const authRoutes = require("./src/routes/authRoutes");
const weatherRoutes = require("./src/routes/weatherRoutes");
const locationRoutes = require("./src/routes/locationRoutes");
const riskRoutes = require("./src/routes/riskRoutes");
const alertRoutes = require("./src/routes/alertRoutes");
const sensorRoutes = require("./src/routes/sensorRoutes");
const routeRoutes = require("./src/routes/routeRoutes");

// ======================================
// INITIALIZE EXPRESS
// ======================================

const app = express();

// ======================================
// CORS CONFIGURATION
// ======================================

const allowedOrigins = [
  process.env.CLIENT_URL,
  ...(process.env.ALLOWED_ORIGINS || "").split(",")
]
  .map((origin) => (origin || "").trim())
  .filter(Boolean);

// Any local development port (Vite may pick 5173, 5174, 5197 ...)
const localOriginPattern = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without Origin header
      // Example: PowerShell API testing

      if (
        !origin ||
        localOriginPattern.test(origin) ||
        allowedOrigins.includes(origin)
      ) {
        return callback(null, true);
      }

      console.error("CORS blocked origin:", origin);

      return callback(
        new Error("CORS: Origin not allowed - " + origin)
      );
    },

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS"
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization"
    ],

    credentials: true
  })
);

// ======================================
// GLOBAL MIDDLEWARE
// ======================================

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Request logging

app.use((req, res, next) => {
  console.log(
    `[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`
  );

  next();
});

// ======================================
// ROOT API
// ======================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    project: "FOGGUARD-AI",
    message: "FOGGUARD-AI Backend is running successfully!"
  });
});

// ======================================
// HEALTH CHECK API
// ======================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "Healthy",
    service: "FOGGUARD-AI Backend",
    timestamp: new Date().toISOString()
  });
});

// ======================================
// API ROUTES
// ======================================

app.use("/api/auth", authRoutes);

app.use("/api/weather", weatherRoutes);

app.use("/api/locations", locationRoutes);

app.use("/api/risk", riskRoutes);

app.use("/api/alerts", alertRoutes);

app.use("/api/sensors", sensorRoutes);

app.use("/api/routes", routeRoutes);

// ======================================
// 404 HANDLER
// ======================================

app.use((req, res) => {
  console.log(
    "[404] Route not found:",
    req.method,
    req.originalUrl
  );

  res.status(404).json({
    success: false,
    message: "API endpoint not found.",
    requestedPath: req.originalUrl
  });
});

// ======================================
// GLOBAL ERROR HANDLER
// ======================================

app.use((error, req, res, next) => {
  console.error("[SERVER ERROR]", error.message);

  // Handle CORS errors

  if (error.message.startsWith("CORS:")) {
    return res.status(403).json({
      success: false,
      message: "Cross-origin request not allowed."
    });
  }

  // Invalid JSON

  if (error instanceof SyntaxError && error.status === 400) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body."
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal server error."
  });
});

// ======================================
// START SERVER
// ======================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("------------------------------------");
  console.log("       FOGGUARD-AI BACKEND");
  console.log("------------------------------------");

  console.log(`Server running on port ${PORT}`);

  console.log("Authentication API : /api/auth");
  console.log("Weather API        : /api/weather");
  console.log("Locations API      : /api/locations");
  console.log("Fog Risk API       : /api/risk");
  console.log("Alerts API         : /api/alerts");
  console.log("Sensor API         : /api/sensors");
  console.log("Route Safety API   : /api/routes");
  console.log("Health Check       : /api/health");

  console.log("------------------------------------");
});
