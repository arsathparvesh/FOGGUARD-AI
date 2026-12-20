
const express = require("express");
const router = express.Router();

const weatherController = require("../controllers/weatherController");
const { authenticateToken } = require("../middleware/authMiddleware");
const { cedarAuthorization } = require("../authorization/cedarAuthorization");

// Preserve full API path for Cedar HTTP path matching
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

const authorizeWeather = withFullPath(cedarAuthorization.middleware);

// Protected Weather API with Cedar authorization
router.get(
  "/",
  authenticateToken,
  authorizeWeather,
  weatherController.getWeather
);

module.exports = router;
