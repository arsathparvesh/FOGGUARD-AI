
const express = require("express");
const router = express.Router();

const locationController = require("../controllers/locationController");
const { authenticateToken } = require("../middleware/authMiddleware");
const { cedarAuthorization } = require("../authorization/cedarAuthorization");

// Preserve full API path for Cedar matching
const withFullPath = (middleware) => {
  return (req, res, next) => {
    const originalUrl = req.url;
    req.url = req.originalUrl;

    middleware(req, res, (error) => {
      req.url = originalUrl;
      next(error);
    });
  };
};

const authorizeLocation = withFullPath(
  cedarAuthorization.middleware
);

// GET all Tamil Nadu districts
router.get(
  "/districts",
  authenticateToken,
  authorizeLocation,
  locationController.getDistricts
);

// Search locations
router.get(
  "/search",
  authenticateToken,
  authorizeLocation,
  locationController.searchLocations
);

module.exports = router;
